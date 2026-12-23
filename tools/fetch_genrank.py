#!/usr/bin/env python3
"""GenRank.com API v2에서 '추천 거리'에 쓸 순위를 받아 data/genrank.json에 저장해요.

  GENRANK_API_KEY=grk_... python3 tools/fetch_genrank.py           새 측정이 나온 나라만 다시 받기
  GENRANK_API_KEY=grk_... python3 tools/fetch_genrank.py --force   모두 다시 받기

쓰는 경로
  GET /runs                          새 측정이 끝났는지 확인
  GET /categories                    세 나라에 모두 있는 카테고리 고르기
  GET /categories/{key}/rankings     나라별 순위와 지난 측정 순위
  GET /categories/{key}/matrix       AI마다 답 몇 개에 나왔는지 (근거)
  GET /categories/{key}/questions    AI에게 실제로 물은 질문
  GET /entities/{id}                 다른 이름과 웹사이트 (나라끼리 같은 브랜드 맞추기)

키는 환경 변수로만 읽고 파일이나 기록에 남기지 않아요.
"""
import argparse
import datetime
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from names import NAMES, WORDS  # noqa: E402

BASE = os.environ.get('GENRANK_BASE', 'https://www.genrank.com/api/v2').rstrip('/')
LANGS = ('ko', 'en', 'ja')
SHOPS = 8        # 거리의 가게 수
DEPTH = 8        # 카테고리마다 저장하는 순위 수

# 여행 전에 궁금한 것부터. '이름/*'은 그 아래 카테고리 가운데 정규식에 맞는 것을 먼저 골라요.
SLOTS = [
    ('services-restaurant-brands', ''),
    ('services-financial-payments', ''),
    ('places-travel-attractions', ''),
    ('services-food/*', r'delivery|배달'),
    ('services-travel/*', r'booking|hotel|accommodation|예약|숙박|호텔|airline|항공|ride|taxi|택시|rental|렌터카'),
    ('software-ecommerce-platforms', ''),
    ('places-shopping', ''),
    ('services-telecom/*', r'mobile|carrier|esim|통신사|이동통신|알뜰폰'),
    ('products-beauty/*', r'skincare|sunscreen|cosmetic|스킨케어|화장품|선크림'),
    ('products-food/*', r'snack|beverage|drink|과자|간식|음료'),
    ('places-cafes', ''),
    ('products-fashion/*', r'shoe|sneaker|신발|운동화|bag|가방'),
    ('services-financial-creditcards', ''),
    ('products-baby-toys', ''),
    ('software-entertainment-live', ''),
]


class ApiError(Exception):
    pass


class QuotaError(ApiError):
    """하루 또는 한 달 한도를 다 썼을 때. 받은 데까지 저장하고 다음번에 이어서 받아요."""


class Api:
    """한도(분당 횟수)를 지키면서 부르고, 429와 503은 서버가 알려 준 시간만큼 기다렸다 다시 불러요."""

    def __init__(self, key):
        self.key, self.calls, self.gap, self.last = key, 0, float(os.environ.get('GENRANK_GAP', '6.2')), 0.0
        self.left = None  # 오늘과 이번 달에 남은 횟수 가운데 적은 쪽

    def note_quota(self, headers):
        left = [int(headers[h]) for h in ('X-Quota-Remaining', 'X-Quota-Month-Remaining') if (headers.get(h) or '').isdigit()]
        self.left = min(left) if left else self.left

    def get(self, path, **params):
        if self.left == 0:
            raise QuotaError('오늘 또는 이번 달 한도를 다 썼어요')
        url = f'{BASE}{path}?{urllib.parse.urlencode(params)}'
        for attempt in range(5):
            wait = self.last + self.gap - time.time()
            if wait > 0:
                time.sleep(wait)
            self.last = time.time()
            self.calls += 1
            req = urllib.request.Request(url, headers={
                'Authorization': f'Bearer {self.key}', 'Accept': 'application/json',
                'User-Agent': 'street-heat-site (+https://github.com/sangbum2029-creator/street-heat)'})
            try:
                with urllib.request.urlopen(req, timeout=30) as r:
                    self.note_quota(r.headers)
                    limit = r.headers.get('X-RateLimit-Limit', '')
                    if limit.isdigit() and int(limit) > 0 and 'GENRANK_GAP' not in os.environ:
                        self.gap = 60 / int(limit) * 1.08
                    return json.load(r)
            except urllib.error.HTTPError as e:
                try:
                    code = json.load(e).get('code', '')
                except ValueError:
                    code = ''
                if e.code in (404, 410):  # 없거나 지수에서 빠진 이름
                    return None
                if e.code in (401, 403):
                    raise ApiError(f'키를 확인해 주세요 ({e.code} {code})') from None
                if code == 'QUOTA_EXCEEDED':
                    raise QuotaError('오늘 또는 이번 달 한도를 다 썼어요') from None
                if e.code in (429, 500, 502, 503, 504) and attempt < 4:
                    after = e.headers.get('Retry-After', '')
                    time.sleep(min(90, float(after)) if after.replace('.', '', 1).isdigit() else 5 * (attempt + 1))
                    continue
                raise ApiError(f'{path} {e.code} {code}') from None
            except (urllib.error.URLError, TimeoutError, ValueError) as e:
                if attempt < 4:
                    time.sleep(5 * (attempt + 1))
                    continue
                raise ApiError(f'{path} {type(e).__name__}') from None
        raise ApiError(path)


# ---------- 이름 다루기 ----------
def norm(s):
    return ''.join(ch for ch in unicodedata.normalize('NFKC', s or '').lower() if ch.isalnum())


SHARED_HOSTS = {'instagram', 'facebook', 'naver', 'kakao', 'google', 'apple', 'youtube', 'twitter', 'tistory', 'blogspot', 'wordpress', 'github', 'notion'}


def site_label(url):
    """웹사이트 주소에서 브랜드를 가리키는 부분만: www.example.co.jp → example"""
    p = urllib.parse.urlparse(url if '//' in (url or '') else f'//{url or ""}')
    parts = [q for q in (p.hostname or '').split('.') if q and q != 'www']
    if len(parts) < 2:
        return ''
    second = len(parts) > 2 and len(parts[-1]) == 2 and parts[-2] in {'co', 'or', 'ne', 'go', 'ac', 'com', 'net', 'gr', 'lg', 're'}
    label = parts[-3] if second else parts[-2]
    extra = len(parts) - (3 if second else 2)
    if label in SHARED_HOSTS and (extra or p.path.strip('/')):
        return ''
    return norm(label) if len(norm(label)) >= 3 else ''


# 브랜드를 가리키지 않는 꼬리말은 떼고도 견줘요: Example Coffee Japan → example
_TAIL = re.compile(r'\b(inc|co|ltd|llc|corp|corporation|company|group|holdings|japan|korea|usa|us|global|app|coffee|restaurants?|stores?|kk)\b\.?|株式会社|ジャパン|코리아|재팬|주식회사|\(주\)', re.I)


def tokens(name, aliases, website):
    """같은 브랜드인지 견줄 때 쓰는 열쇠말. 라틴 글자는 세 글자부터 써요."""
    out = set()
    for s in [name, *(aliases or [])]:
        s = s if isinstance(s, str) else ''
        for n in {norm(s), norm(_TAIL.sub(' ', s))}:
            if len(n) >= (3 if n.isascii() else 2):
                out.add(n)
    label = site_label(website)
    if label:
        out.add('site:' + label)
        out.add(label)
    return sorted(out)


# 외래어 표기법의 일본어 가나 표를 따라요. (낱말 첫머리, 그 밖)
_K = {'ア': '아', 'イ': '이', 'ウ': '우', 'エ': '에', 'オ': '오', 'カ': '가카', 'キ': '기키', 'ク': '구쿠', 'ケ': '게케', 'コ': '고코',
      'サ': '사', 'シ': '시', 'ス': '스', 'セ': '세', 'ソ': '소', 'タ': '다타', 'チ': '지치', 'ツ': '쓰', 'テ': '데테', 'ト': '도토',
      'ナ': '나', 'ニ': '니', 'ヌ': '누', 'ネ': '네', 'ノ': '노', 'ハ': '하', 'ヒ': '히', 'フ': '후', 'ヘ': '헤', 'ホ': '호',
      'マ': '마', 'ミ': '미', 'ム': '무', 'メ': '메', 'モ': '모', 'ヤ': '야', 'ユ': '유', 'ヨ': '요',
      'ラ': '라', 'リ': '리', 'ル': '루', 'レ': '레', 'ロ': '로', 'ワ': '와', 'ヲ': '오',
      'ガ': '가', 'ギ': '기', 'グ': '구', 'ゲ': '게', 'ゴ': '고', 'ザ': '자', 'ジ': '지', 'ズ': '즈', 'ゼ': '제', 'ゾ': '조',
      'ダ': '다', 'ヂ': '지', 'ヅ': '즈', 'デ': '데', 'ド': '도', 'バ': '바', 'ビ': '비', 'ブ': '부', 'ベ': '베', 'ボ': '보',
      'パ': '파', 'ピ': '피', 'プ': '푸', 'ペ': '페', 'ポ': '포', 'ヴ': '부',
      'キャ': '갸캬', 'キュ': '규큐', 'キョ': '교쿄', 'ギャ': '갸', 'ギュ': '규', 'ギョ': '교', 'シャ': '샤', 'シュ': '슈', 'ショ': '쇼',
      'ジャ': '자', 'ジュ': '주', 'ジョ': '조', 'チャ': '자차', 'チュ': '주추', 'チョ': '조초', 'ニャ': '냐', 'ニュ': '뉴', 'ニョ': '뇨',
      'ヒャ': '햐', 'ヒュ': '휴', 'ヒョ': '효', 'ビャ': '뱌', 'ビュ': '뷰', 'ビョ': '뵤', 'ピャ': '퍄', 'ピュ': '퓨', 'ピョ': '표',
      'ミャ': '먀', 'ミュ': '뮤', 'ミョ': '묘', 'リャ': '랴', 'リュ': '류', 'リョ': '료',
      'ファ': '파', 'フィ': '피', 'フェ': '페', 'フォ': '포', 'ティ': '티', 'ディ': '디', 'トゥ': '투', 'ドゥ': '두', 'デュ': '듀',
      'ウィ': '위', 'ウェ': '웨', 'ウォ': '워', 'ヴァ': '바', 'ヴィ': '비', 'ヴェ': '베', 'ヴォ': '보',
      'シェ': '셰', 'ジェ': '제', 'チェ': '체', 'ツァ': '차', 'ツェ': '체', 'ツォ': '초', 'クォ': '쿼', 'クァ': '콰', 'グァ': '과', 'イェ': '예'}


def _final(ch, jong):
    code = ord(ch) - 0xAC00
    return chr(0xAC00 + code + jong) if 0 <= code < 11172 and code % 28 == 0 else ch


def _long(ch, kana):
    """긴소리(도우, 유우, 오오)는 표기법대로 적지 않아요."""
    code = ord(ch) - 0xAC00
    if not 0 <= code < 11172 or code % 28:
        return False
    vowel = code // 28 % 21
    return vowel in {'ウ': (8, 12, 13, 17), 'オ': (8, 12)}.get(kana, ())


def kana_to_hangul(s):
    s = unicodedata.normalize('NFKC', s)
    for w in sorted(WORDS, key=len, reverse=True):
        s = s.replace(w, WORDS[w])
    s = ''.join(chr(ord(c) + 0x60) if 'ぁ' <= c <= 'ゖ' else c for c in s)
    out, first, i = [], True, 0
    while i < len(s):
        two, one = s[i:i + 2], s[i]
        if len(two) == 2 and two in _K:
            v, i = _K[two], i + 2
        elif one in _K:
            i += 1
            if out and not first and _long(out[-1], one):
                continue
            v = _K[one]
        else:
            i += 1
            if one == 'ー':
                continue
            if one in 'ッン' and out and '가' <= out[-1] <= '힣':
                out[-1] = _final(out[-1], 19 if one == 'ッ' else 4)
                continue
            if one in '・-‐ 　':
                out.append(' ')
                first = True
                continue
            if not one.isascii() and not '가' <= one <= '힣':
                return ''
            out.append(one)
            first = False
            continue
        out.append(v[0] if first else v[-1])
        first = False
    return re.sub(r'\s+', ' ', ''.join(out)).strip()


def reading(name, aliases):
    """한글로 읽는 법. 가나로 된 이름이나 별칭이 있을 때만 적고, 한자뿐이면 라틴 표기를 써요."""
    if re.search(r'[가-힣]', name) or not re.search(r'[ぁ-ヿ㐀-鿿]', name):
        return ''
    if name in NAMES['ja']:
        return NAMES['ja'][name][0]
    if re.search(r'[ぁ-ヿ]', name):
        r = kana_to_hangul(name)
        if r:
            return r
    for a in aliases or []:
        if re.search(r'[ぁ-ヿ]', a):
            r = kana_to_hangul(a)
            if r:
                return r
    return next((a for a in aliases or [] if a.isascii() and len(a) > 1), '')


# ---------- 받기 ----------
def latest_run(api, lang):
    d = api.get('/runs', language=lang, weeks=12) or {}
    weeks = [r['week_start'] for r in d.get('runs', []) if r.get('status') == 'completed' and r.get('language') in (lang, None) and r.get('scope', 'national') == 'national']
    return max(weeks) if weeks else None


def candidates(trees):
    """세 나라에 모두 순위가 있을 만한 카테고리를 여행자에게 쓸모 있는 순서로."""
    common = [k for k in trees['ko'] if all(k in trees[l] and trees[l][k].get('questions', 0) > 0 and trees[l][k].get('brands', 0) >= 4 for l in LANGS)]
    parents = {c.get('parent_key') for c in trees['ko'].values()}
    size = lambda k: min(trees[l][k].get('brands', 0) for l in LANGS)

    def under(k, root):
        while k:
            if k == root:
                return True
            k = (trees['ko'].get(k) or {}).get('parent_key')
        return False

    out = []
    for slot, want in SLOTS:
        if slot.endswith('/*'):
            root = slot[:-2]
            kids = [k for k in common if under(k, root) and k != root and k not in parents]
            text = lambda k: ' '.join(str(trees['ko'][k].get(f) or '') for f in ('key', 'name_ko', 'name_en')).lower()
            kids.sort(key=lambda k: (not re.search(want, text(k)), -size(k)))
            picks = kids[:3] + ([root] if root in common else [])
        else:
            picks = [slot] if slot in common else []
        out.append(picks)
    rest = sorted((k for k in common if k not in parents and trees['ko'][k].get('geo_mode') == 'country'), key=lambda k: -size(k))
    return out, rest


def path_of(key, what):
    return f'/categories/{urllib.parse.quote(key)}/{what}'


def fetch_rank(api, key, lang):
    """순위만. 네 이름 가운데 1위를 맞히는 문제라서 네 곳은 있어야 해요."""
    r = api.get(path_of(key, 'rankings'), language=lang, limit=DEPTH) or {}
    rows = r.get('rankings') or []
    if len(rows) < 4:
        return None
    return {'week': r.get('week_start'), 'prev': r.get('previous_week'),
            'top': [{'id': x['id'], 'slug': x['slug'], 'name': x['name'], 'rank': x['rank'], 'was': x.get('previous_rank'),
                     'k': tokens(x['name'], [], ''), 'read': reading(x['name'], [])} for x in rows]}


def add_matrix(api, key, lang, lst):
    """근거: AI마다 답 몇 개에 나왔는지"""
    m = api.get(path_of(key, 'matrix'), language=lang, limit=DEPTH) or {}
    names = {q['model_id']: q.get('name') or q['model_id'] for q in m.get('surfaces', []) if q.get('role') == 'scored'}
    for row in m.get('rows', []):
        x = next((q for q in lst['top'] if q['id'] == row['id']), None)
        cells = [c for c in row.get('cells', []) if c.get('model_id') in names]
        if x and cells:
            x.update(n=sum(c['mentions'] for c in cells), of=sum(c['trials'] for c in cells), by=[[names[c['model_id']], c['mentions'], c['trials']] for c in cells])
    win = m.get('window') or {}
    lst['from'], lst['to'] = win.get('from_week'), win.get('to_week')


def fetch_question(api, key, lang):
    q = api.get(path_of(key, 'questions'), language=lang, limit=3) or {}
    qs = [x for x in q.get('questions', []) if x.get('status', 'active') == 'active' and x.get('text')]
    return {'slug': qs[0]['slug'], 'text': qs[0]['text']} if qs else None


def add_detail(api, x, lang, seen):
    """다른 이름과 웹사이트: 나라끼리 같은 브랜드를 맞추고 읽는 법을 적는 데 써요. 한 번 받은 것은 다시 받지 않아요."""
    if x.get('full'):
        return
    c = seen.get(f"{lang}:{x['id']}")
    if not c:
        e = (api.get(f"/entities/{urllib.parse.quote(str(x['id']))}", language=lang) or {}).get('entity') or {}
        al = [a for a in e.get('aliases') or [] if isinstance(a, str)]
        c = seen[f"{lang}:{x['id']}"] = {'k': tokens(x['name'], al, e.get('website')), 'read': reading(x['name'], al)}
    x.update(c, full=1)


def match(cats):
    """나라끼리 같은 브랜드를 이름, 별칭, 웹사이트로 맞춰요. 장소 카테고리는 나라마다 다른 곳을 재니 견주지 않아요."""
    for c in cats:
        c['cmp'] = not c['key'].startswith('places-')
        for l in LANGS:
            for x in c[l]['top']:
                x['same'] = {}
                if not c['cmp']:
                    continue
                for o in LANGS:
                    if o != l:
                        hit = next((y for y in c[o]['top'] if set(x['k']) & set(y['k'])), None)
                        if hit:
                            x['same'][o] = hit['rank']
                        elif x.get('full') and all(y.get('full') for y in c[o]['top']):  # 다른 이름까지 다 본 뒤에만 '없음'
                            x['same'][o] = 0


def choose(api, runs):
    """거리의 가게로 쓸 카테고리를 고르고 세 나라의 순위를 받아요."""
    trees = {l: {c['key']: c for c in (api.get('/categories', language=l) or {}).get('categories', [])} for l in LANGS}
    slots, rest = candidates(trees)
    cats = []
    for picks in [*slots, *([k] for k in rest[:12])]:
        if len(cats) >= SHOPS:
            break
        for key in picks:
            if any(c['key'] == key for c in cats):
                continue
            got = {}
            for l in LANGS:
                got[l] = fetch_rank(api, key, l)
                if not got[l]:
                    break
                got[l]['run'] = runs[l]
            if all(got.get(l) for l in LANGS):
                t = trees['ko'][key]
                cats.append({'key': key, 'name': t['name_ko'], 'en_name': t.get('name_en') or '', 'ja_name': t.get('name_ja') or '', **got})
                print(f'  가게 {len(cats)}: {t["name_ko"]} ({key})')
                break
    if len(cats) < 4:
        raise ApiError(f'세 나라에 모두 순위가 있는 카테고리가 {len(cats)}곳뿐이에요')
    return cats


def fill(api, cats, runs, seen):
    """먼저 필요한 것부터 채워요: 새 순위, 근거, 질문, 다른 이름. 한도에 걸리면 거기서 멈춰요."""
    lists = [(c, l) for c in cats for l in LANGS]
    for c, l in lists:
        if runs[l] and c[l].get('run') != runs[l]:
            got = fetch_rank(api, c['key'], l)
            c[l] = {**(got or c[l]), 'run': runs[l], **({'q': c[l]['q']} if 'q' in c[l] else {})}
    for c, l in lists:
        if 'from' not in c[l]:
            add_matrix(api, c['key'], l, c[l])
    for c, l in lists:
        if 'q' not in c[l]:
            c[l]['q'] = fetch_question(api, c['key'], l)
    for r in range(DEPTH):
        for c, l in lists:
            if r < len(c[l]['top']):
                add_detail(api, c[l]['top'][r], l, seen)


def missing(cats, runs):
    return sum((bool(runs[l]) and c[l].get('run') != runs[l]) + ('from' not in c[l]) + ('q' not in c[l]) + sum(not x.get('full') for x in c[l]['top']) for c in cats for l in LANGS)


def collect(api, prev, force):
    """새로 받을 것이 없으면 None. 한도에 걸리면 받은 데까지 돌려주고, 다음번에 남은 것부터 이어서 받아요."""
    runs = {l: latest_run(api, l) for l in LANGS}
    if prev and not force:
        cats = json.loads(json.dumps(prev['cats']))
        if not missing(cats, runs):
            return None
    else:
        cats = choose(api, runs)
    seen = {} if force else {f"{l}:{x['id']}": {'k': x['k'], 'read': x.get('read', '')} for c in (prev or {}).get('cats', []) for l in LANGS for x in c[l]['top'] if x.get('full')}
    stop = ''
    try:
        fill(api, cats, runs, seen)
    except ApiError as e:
        stop = str(e)
    match(cats)
    return {'source': 'GenRank.com', 'url': 'https://www.genrank.com', 'fetched': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
            'runs': runs, 'late': any(runs[l] and c[l].get('run') != runs[l] for c in cats for l in LANGS), 'left': missing(cats, runs), 'stop': stop, 'cats': cats}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='data/genrank.json')
    ap.add_argument('--prev', default='data/genrank.json', help='지난번에 저장한 파일')
    ap.add_argument('--force', action='store_true', help='새 측정이 없어도 다시 받기')
    a = ap.parse_args()
    prev = None
    try:
        with open(a.prev, encoding='utf-8') as f:
            prev = json.load(f)
        if prev.get('sample') or not prev.get('cats'):
            prev = None
    except (OSError, ValueError):
        pass
    key, out, note = os.environ.get('GENRANK_API_KEY', '').strip(), None, ''
    if not key:
        note = 'GENRANK_API_KEY가 없어서 새 순위를 받지 못했어요'
    else:
        api = Api(key)
        try:
            out = collect(api, prev, a.force)
            print(f'API를 {api.calls}번 불렀어요.', '새 측정을 저장해요.' if out else '새 측정이 없어서 지난 순위를 그대로 써요.', '' if api.left is None else f'남은 횟수 {api.left}번.')
            if out and out['left']:
                print(f"아직 {out['left']}가지가 남았어요. 다음에 이어서 받아요. ({out['stop']})")
        except ApiError as e:
            note = f'GenRank API에서 새 순위를 받지 못했어요: {e}'
    if note:
        print('::warning::' + note if os.environ.get('GITHUB_ACTIONS') else note, file=sys.stderr)
    data = out or prev
    if not data:
        print('저장할 순위가 아직 없어요.')
        return 0
    data = {k: v for k, v in data.items() if k != 'stop'}
    data['late'] = bool(note) or bool(out and out['late'])
    os.makedirs(os.path.dirname(a.out) or '.', exist_ok=True)
    with open(a.out, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    print('저장:', a.out, f"({len(data['cats'])}곳, 측정 주 " + ', '.join(f"{l} {data['cats'][0][l]['week']}" for l in LANGS) + ')')
    return 0


if __name__ == '__main__':
    sys.exit(main())
