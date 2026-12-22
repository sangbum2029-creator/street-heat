#!/usr/bin/env python3
"""GenRank.com API v2와 같은 형식으로 답하는 연습용 서버예요. 이름과 순위는 모두 지어낸 예시예요.

  python3 tests/mock_genrank.py data/genrank.json    키 없이 게임을 돌려 볼 예시 데이터 만들기

만든 파일에는 sample 표시가 있어서 게임과 페이지에 '예시 데이터'라고 크게 나와요.
"""
import http.server
import json
import os
import random
import sys
import threading
import urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))

COLORS = {'ko': ['파랑', '노랑', '초록', '빨강', '하양', '보라', '주황', '검정', '은빛', '금빛'],
          'ja': ['アオ', 'キイロ', 'ミドリ', 'アカ', 'シロ', 'ムラサキ', 'オレンジ', 'クロ', 'ギン', 'キン'],
          'en': ['Blue', 'Yellow', 'Green', 'Red', 'White', 'Purple', 'Orange', 'Black', 'Silver', 'Gold']}
CATS = [  # key, 부모, 한국어, 영어, 일본어, 이름 끝말
    ('services-restaurant-brands', 'services', '외식 프랜차이즈', 'Restaurant Chains', '外食チェーン', ('식당', 'Kitchen', 'ショクドウ')),
    ('services-financial-payments', 'services-financial', '결제 서비스', 'Payment Services', '決済サービス', ('페이', 'Pay', 'ペイ')),
    ('places-travel-attractions', 'places-travel', '관광 명소', 'Attractions', '観光名所', ('언덕', 'Hill', 'オカ')),
    ('services-food-delivery', 'services-food', '음식 배달 앱', 'Food Delivery Apps', 'フードデリバリー', ('배달', 'Delivery', 'デリバリー')),
    ('services-travel-booking', 'services-travel', '숙박 예약', 'Hotel Booking', 'ホテル予約', ('숙소', 'Stay', 'ステイ')),
    ('software-ecommerce-platforms', 'software-ecommerce', '이커머스 플랫폼', 'E-commerce Platforms', 'ECプラットフォーム', ('장터', 'Market', 'マーケット')),
    ('places-shopping', 'places', '쇼핑 거리 및 쇼핑 명소', 'Shopping Streets', 'ショッピング街', ('거리', 'Street', 'ドオリ')),
    ('services-telecom-mobile', 'services-telecom', '이동통신사', 'Mobile Carriers', '携帯キャリア', ('통신', 'Mobile', 'モバイル')),
    ('products-beauty-skincare', 'products-beauty', '스킨케어', 'Skincare', 'スキンケア', ('화장품', 'Cosmetics', 'コスメ')),
]
PARENTS = [('services', None), ('services-financial', 'services'), ('services-food', 'services'), ('services-travel', 'services'), ('services-telecom', 'services'),
           ('places', None), ('places-travel', 'places'), ('software', None), ('software-ecommerce', 'software'), ('products', None), ('products-beauty', 'products')]
MODELS = [('m1', '예시 AI 가'), ('m2', '예시 AI 나'), ('m3', '예시 AI 다'), ('m4', '예시 AI 라')]


class State:
    runs = {'ko': '2026-12-20', 'en': '2026-11-29', 'ja': '2026-11-29'}
    calls, faults, down = [], True, False
    quota = None  # 하루에 남은 횟수. None이면 한도 없음


def ranking(key, lang):
    """나라마다 다르게 섞은 예시 순위. 일부 이름은 그 나라에만 있어요."""
    c = next(q for q in CATS if q[0] == key)
    rng = random.Random(f'{key}|{lang}|{State.runs[lang]}')
    order = list(range(10))
    rng.shuffle(order)
    stem = c[5][{'ko': 0, 'en': 1, 'ja': 2}[lang]]
    out = []
    for r, i in enumerate(order[:9]):
        nm = f"{COLORS[lang][i]}{'' if lang == 'ja' else ' '}{stem}"
        only = (i + len(key) + len(lang) * 3) % 3 == 0 if lang != 'ko' else False
        out.append({'id': f'{lang}-{key}-{i}', 'slug': urllib.parse.quote(nm.lower().replace(' ', '-')), 'name': nm, 'rank': r + 1, 'score': round(100 / (r + 1), 2),
                    'previous_rank': None if r == 6 else max(1, r + 1 + rng.choice([-1, 0, 0, 1])),
                    '_aliases': [f'{COLORS["en"][i]} {c[5][1]}'] if not only else [f'{nm} {lang}'], '_i': i})
    return out


class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def reply(self, code, body, **headers):
        raw = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('X-RateLimit-Limit', '30')
        if State.quota is not None:
            self.send_header('X-Quota-Limit', '100')
            self.send_header('X-Quota-Remaining', str(State.quota))
        for k, v in headers.items():
            self.send_header(k.replace('_', '-'), v)
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        q = {k: v[0] for k, v in urllib.parse.parse_qs(u.query).items()}
        path = u.path.removeprefix('/api/v2')
        State.calls.append(path)
        if self.headers.get('Authorization') != 'Bearer grk_test':
            return self.reply(401, {'error': 'no key', 'code': 'UNAUTHORIZED'})
        if State.down:
            return self.reply(503, {'error': 'down', 'code': 'UNAVAILABLE'}, Retry_After='0')
        if State.faults and len(State.calls) == 5:
            return self.reply(429, {'error': 'slow down', 'code': 'RATE_LIMITED'}, Retry_After='0')
        if State.faults and len(State.calls) == 9:
            return self.reply(503, {'error': 'busy', 'code': 'UNAVAILABLE'}, Retry_After='0')
        if State.quota == 0:
            return self.reply(429, {'error': 'quota', 'code': 'QUOTA_EXCEEDED'}, Retry_After='3600')
        if State.quota is not None:
            State.quota -= 1
        lang = q.get('language')
        if lang not in ('ko', 'en', 'ja'):
            return self.reply(400, {'error': 'language', 'code': 'VALIDATION_ERROR'})
        meta, limit = {'methodology_version': '4.1'}, int(q.get('limit', 50))
        if path == '/runs':
            return self.reply(200, {'meta': meta, 'runs': [
                {'id': 'r2', 'week_start': '2027-01-03', 'scope': 'national', 'language': lang, 'status': 'running'},
                {'id': 'r1', 'week_start': State.runs[lang], 'scope': 'national', 'language': lang, 'status': 'completed'}]})
        if path == '/categories':
            row = lambda k, p, ko, en, ja, n: {'key': k, 'name_ko': ko, 'name_en': en, 'name_ja': ja, 'level': 1, 'geo_mode': 'country', 'parent_key': p, 'questions': n, 'regional_questions': 0, 'brands': n * 3, 'leaders': []}
            return self.reply(200, {'meta': meta, 'total': 20, 'categories': [row(k, p, k, k, None, 0) for k, p in PARENTS] + [row(c[0], c[1], c[2], c[3], c[4], 8) for c in CATS]})
        part = [urllib.parse.unquote(p) for p in path.strip('/').split('/')]
        if part[0] == 'categories' and len(part) == 3 and any(c[0] == part[1] for c in CATS):
            rows = ranking(part[1], lang)
            if part[2] == 'rankings':
                return self.reply(200, {'meta': meta, 'category': {'key': part[1]}, 'week_start': State.runs[lang], 'previous_week': '2026-12-13', 'methodology_version': '4.1', 'total': 9, 'offset': 0,
                                        'rankings': [{k: v for k, v in r.items() if k[0] != '_'} for r in rows[:limit]]})
            if part[2] == 'matrix':
                return self.reply(200, {'meta': meta, 'window': {'from_week': '2026-11-29', 'to_week': State.runs[lang]},
                                        'surfaces': [{'model_id': a, 'name': b, 'role': 'scored', 'weight': 1} for a, b in MODELS] + [{'model_id': 'x', 'name': '관찰용', 'role': 'observed', 'weight': 0}],
                                        'rows': [{'id': r['id'], 'slug': r['slug'], 'name': r['name'], 'rank': r['rank'], 'pinned': False,
                                                  'cells': [{'model_id': a, 'trials': 24, 'mentions': max(0, 24 - r['rank'] * 2 - k * 2)} for k, (a, _) in enumerate(MODELS)] + [{'model_id': 'x', 'trials': 24, 'mentions': 24}],
                                                  'total': {'trials': 96, 'mentions': 60}} for r in rows[:limit]]})
            if part[2] == 'questions':
                text = {'ko': '(예시 질문) 추천할 만한 곳 알려 줘', 'en': '(Sample) Which one do you recommend?', 'ja': '(サンプル) おすすめを教えて'}[lang]
                return self.reply(200, {'meta': meta, 'questions': [{'id': 'q', 'slug': f'{part[1]}-best', 'text': text, 'status': 'active'}], 'total': 1})
        if part[0] == 'entities' and len(part) == 2:
            for c in CATS:
                for r in ranking(c[0], lang):
                    if r['id'] == part[1]:
                        return self.reply(200, {'meta': meta, 'entity': {'id': r['id'], 'slug': r['slug'], 'name': r['name'], 'aliases': r['_aliases'], 'website': ''}, 'questions': [], 'peers': []})
        return self.reply(404, {'error': 'none', 'code': 'NOT_FOUND'})


def serve():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/api/v2'


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'data', 'genrank.json')
    srv, base = serve()
    os.environ['GENRANK_BASE'], os.environ['GENRANK_GAP'] = base, '0'
    import fetch_genrank as f
    data = {**f.collect(f.Api('grk_test'), None, True), 'sample': True}
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with open(out, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, separators=(',', ':'))
    srv.shutdown()
    print('예시 데이터를 만들었어요:', out)


if __name__ == '__main__':
    main()
