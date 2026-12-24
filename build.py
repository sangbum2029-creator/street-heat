#!/usr/bin/env python3
"""Street Heat 웹사이트 만들기: python3 build.py

src/의 모듈을 이어 붙여 site/index.html(게임)을 만들고, 받아 둔 순위(data/genrank.json)가 있으면
시작 화면의 비교 목록과 카테고리마다 따로 열리는 페이지(site/rec/...)를 미리 채워요.
"""
import glob
import html
import json
import os
import re
import shutil
import sys
import urllib.parse
import zipfile

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import i18n  # noqa: E402
import names  # noqa: E402

OUT = os.path.join(ROOT, 'site')
# --game: 첫 화면에서 한탕을 앞세우는 게임판 (기본은 추천 거리를 앞세우는 공모전판)
GAME = '--game' in sys.argv or '--portal' in sys.argv
# --portal: itch.io, CrazyGames 같은 게임 사이트에 올릴 묶음(portal/street-heat-web.zip)도 만들어요
PORTAL = '--portal' in sys.argv
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
BASE = (ARGS[0] if ARGS else 'https://street-heat.lizard-trader-7e5.workers.dev/').rstrip('/') + '/'
LANG = {'ko': ('ko-kr', '한국', '한국어'), 'ja': ('ja-jp', '일본', '일본어'), 'en': ('en-us', '북미', '영어')}
GO = {'ja': ('jp', '일본'), 'en': ('us', '미국')}
NOTE = 'AI 답에 자주, 앞쪽에 나온 이름일수록 순위가 높아요. 품질을 보증하는 순위는 아니에요. 나라끼리 같은 브랜드인지는 이름, 별칭, 웹사이트 주소로 이 게임이 맞춰 본 결과예요. 브랜드 이름은 데이터를 설명하려고 글자로만 적었고, 이 게임은 브랜드나 GenRank.com과 제휴하지 않았어요.'
esc = lambda s: html.escape(str(s), quote=True)


def week(w):
    return f'{int(w[:4])}년 {int(w[5:7])}월 {int(w[8:10])}일 주' if w else ''


def link(lang, kind, slug):
    return f'https://www.genrank.com/{LANG[lang][0]}/{kind}/{urllib.parse.quote(urllib.parse.unquote(str(slug)), safe="")}'


def a(href, text, cls=''):
    out = href.startswith('http')
    return f'<a{f" class={cls}" if cls else ""} href="{esc(href)}"{" target=_blank rel=noopener" if out else ""}>{esc(text)}</a>'


def read(x):
    return f' ({x["read"]})' if x.get('read') else ''


def head(title, desc, url, image, robots='', lang='ko', both=False):
    alt = f'\n<link rel="alternate" hreflang="ko" href="{esc(BASE)}">\n<link rel="alternate" hreflang="en" href="{esc(BASE)}en/">\n<link rel="alternate" hreflang="x-default" href="{esc(BASE)}">' if both else ''
    return f'''<meta name="description" content="{esc(desc)}">{robots}
<link rel="canonical" href="{esc(url)}">{alt}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Street Heat">
<meta property="og:locale" content="{"en_US" if lang == "en" else "ko_KR"}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{esc(url)}">
<meta property="og:image" content="{esc(image)}">
<meta name="twitter:card" content="summary_large_image">'''


def differ(d):
    """견줄 수 있는 카테고리 가운데 세 나라 1위가 모두 다른 곳"""
    cats = [c for c in d['cats'] if c['cmp'] and all(o in c[l]['top'][0]['same'] for l in LANG for o in LANG if o != l)]
    return [c for c in cats if not any(c[l]['top'][0]['same'].get(o) == 1 for l in LANG for o in LANG if o != l)], cats


def split_line(diff, cats):
    if not cats:
        return '나라끼리 같은 이름인지 아직 확인하는 중이에요.'
    return f'나라끼리 견줄 수 있는 {len(cats)}가지 가운데 {len(diff)}가지는 세 나라의 1위가 모두 달라요.' if diff else f'나라끼리 견줄 수 있는 {len(cats)}가지는 모두 두 나라 이상에서 1위가 같아요.'


def overlap(c, lang):
    return sum(1 for x in c[lang]['top'][:5] if x['same'].get('ko'))


def summary(d):
    """시작 화면 오른쪽 목록. 문제의 정답(일본·북미 1위)은 여기서 미리 알려 주지 않아요."""
    if not d:
        return '<h2>한국에서 늘 듣던 이름, 그 나라에서도 나올까요?</h2><p>아직 받아 둔 순위가 없어요. GenRank.com에서 새 측정을 받으면 카테고리마다 나라별 추천이 여기에 나와요.</p><p class="src">출처: <a href="https://www.genrank.com" target="_blank" rel="noopener">GenRank.com</a></p>'
    diff, cats = differ(d)
    rows = ''.join(f'<li><span>{esc(c["name"])}</span><b>{esc(c["ko"]["top"][0]["name"])}</b><br>'
                   + ''.join(a(f'rec/{c["key"]}/#{l}', f'{LANG[l][1]}에서는?') for l in ('ja', 'en')) + '</li>' for c in d['cats'])
    late = '<p class="ex">새 측정을 아직 받지 못해서 지난 순위를 보여 줘요.</p>' if d.get('late') else ''
    ex = '<p class="ex">연습용 예시 데이터예요. 실제 순위가 아니에요.</p>' if d.get('sample') else ''
    k, j = d['cats'][0]['ko']['week'], d['cats'][0]['ja']['week']
    return (f'<h2>한국어로 물었을 때 1위, 그 나라에서도 1위일까요?</h2>{ex}{late}<p>{split_line(diff, cats)}</p><ul>{rows}</ul>'
            f'<p class="src">출처: {a("https://www.genrank.com/ko-kr", "GenRank.com")}. 한국은 {week(k)}, 일본과 북미는 {week(j)}에 측정했어요. {a("rec/", "모든 비교 보기")}</p>')


def summary_en(d):
    if not d:
        return '<h2>Does AI give the same answer everywhere?</h2><p>No rankings saved yet. They appear here once new results arrive from GenRank.com.</p><p class="src">Source: ' + a('https://www.genrank.com/en-us', 'GenRank.com') + '</p>'
    rows = ''.join(f'<li><span>{esc(c.get("en_name") or c["name"])}</span><b>{esc(c["ko"]["top"][0]["name"])}</b></li>' for c in d['cats'])
    late = '<p class="ex">The new results haven\'t arrived yet, so this is the previous ranking.</p>' if d.get('late') else ''
    ex = '<p class="ex">This is sample data for practice, not a real ranking.</p>' if d.get('sample') else ''
    return (f'<h2>Ask in another language. Does No. 1 change?</h2>{ex}{late}<p>These are the names AI puts first when asked in Korean. Walk the streets in Japan and the US to find out who comes first there.</p><ul>{rows}</ul>'
            f'<p class="src">Source: {a("https://www.genrank.com/en-us", "GenRank.com")}. Korea was measured in the week of {d["cats"][0]["ko"]["week"]}, Japan and North America in the week of {d["cats"][0]["ja"]["week"]}.</p>')


# 게임판의 제목과 소개. 공모전판은 shell.html에 적힌 것을 써요
META = {
    'ko': ('Street Heat: 훔치고, 국경을 넘고, 내 돈으로 만드는 3D 한탕 게임', '설치 없이 브라우저에서 바로 하는 무료 3D 액션 게임이에요. 사람들과 실시간으로 겨루고, 열여섯 나라를 돌며 은행을 털고, 국경 심사를 뚫어요. 휴대폰에서도 돼요.'),
    'en': ('Street Heat: steal it, cross the border, make it yours', 'A free 3D action game that runs in your browser with nothing to install. Fight other players live, rob banks in sixteen countries and get past the border. Works on phones too.'),
}


CSS = '''@font-face{font-family:"Black Han Sans";font-display:swap;src:url(FONT) format("woff2")}
:root{--paper:#f5eedd;--ink:#1c1a17;--mut:#645c4e;--line:#cdbf9f;--red:#b8301a;--green:#1e6b57;--mark:#ffdf8a}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.65 "Noto Sans KR",system-ui,sans-serif;word-break:keep-all}
main,header,footer{max-width:1080px;margin:0 auto;padding:0 22px}header{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding-top:22px;font-size:15px}
.logo{font:400 26px/1 "Black Han Sans",sans-serif;color:var(--ink);text-decoration:none}.logo span{color:var(--red)}a{color:var(--red);text-underline-offset:4px}
h1{margin:44px 0 14px;font:400 clamp(32px,5vw,54px)/1.14 "Black Han Sans",sans-serif;max-width:17em;text-wrap:balance}.lead{max-width:41em;margin:0 0 20px;font-size:19px}
mark{background:var(--mark);color:inherit;padding:1px 5px}.go{display:flex;flex-wrap:wrap;gap:10px;margin:24px 0 44px}
.go a{background:var(--red);color:#fff8ea;font-weight:800;text-decoration:none;padding:13px 20px;border-radius:4px}.go a:hover{background:#9d2612}
.cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 34px;margin-bottom:40px}section h2{margin:0;padding-bottom:8px;border-bottom:2px solid;font:400 28px/1.2 "Black Han Sans",sans-serif}
.w{margin:8px 0 2px;font-size:14px;color:var(--mut)}ol{list-style:none;margin:0;padding:0}ol li{display:grid;grid-template-columns:32px minmax(0,1fr);gap:2px 10px;padding:12px 0;border-bottom:1px solid var(--line)}
ol i{font:400 24px/1.25 "Black Han Sans",sans-serif;text-align:center}ol li:first-child i{color:var(--red);font-size:34px;line-height:1}ol li:first-child a{font-size:22px}ol a{color:var(--ink);font-size:18px;font-weight:800;overflow-wrap:anywhere}
ol span{display:block;font-size:14px;line-height:1.5;color:var(--mut)}button{font:700 14px/1.2 inherit;font-family:inherit;margin-top:7px;padding:10px 12px;border:1px solid var(--mut);border-radius:4px;background:none;color:var(--ink);cursor:pointer}button[aria-pressed=true]{background:var(--green);border-color:var(--green);color:#fff}
.q{font-size:14px;margin:12px 0 0}.list{list-style:none;margin:0 0 44px;padding:0;border-top:2px solid}.list li{display:grid;grid-template-columns:1.1fr repeat(3,1fr);gap:4px 20px;padding:14px 0;border-bottom:1px solid var(--line);align-items:baseline}
.list li>a{font-weight:800;color:var(--ink)}.list span{font-size:14px;color:var(--mut)}.list b{display:block;font-size:17px;color:var(--ink);overflow-wrap:anywhere}nav ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:4px 20px}
.ex{background:var(--ink);color:var(--mark);font-weight:700;padding:10px 14px}footer{padding-top:18px;padding-bottom:44px;font-size:14px;color:var(--mut);border-top:2px solid var(--ink)}a:focus-visible,button:focus-visible{outline:3px solid var(--red);outline-offset:3px}
@media(max-width:820px){.cols{grid-template-columns:1fr;gap:34px}h1{margin-top:32px}.list li{grid-template-columns:1fr}}'''
MEMO_JS = '''const M="streetheat.memo",get=()=>{try{return JSON.parse(localStorage.getItem(M)||"[]")}catch(e){return[]}};
for(const b of document.querySelectorAll("button[data-m]")){const m=JSON.parse(b.dataset.m),has=()=>get().some(q=>q.k===m.k&&q.id===m.id),lab=()=>{b.textContent=has()?"담음":"메모에 담기";b.setAttribute("aria-pressed",has())};lab();
b.onclick=()=>{const L=get();try{localStorage.setItem(M,JSON.stringify(has()?L.filter(q=>!(q.k===m.k&&q.id===m.id)):[...L,m]))}catch(e){}lab()}}'''


def page(d, title, desc, path, body, image, depth):
    up = '../' * depth
    robots = '\n<meta name="robots" content="noindex">' if d.get('sample') else ''
    ex = '<p class="ex">연습용 예시 데이터예요. 실제 순위가 아니에요.</p>' if d.get('sample') else ''
    doc = f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title>
{head(title, desc, BASE + path, BASE + image, robots)}
<link rel="icon" type="image/png" sizes="192x192" href="{up}icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@500;700;800&display=swap" rel="stylesheet">
<style>{CSS.replace('FONT', up + 'fonts/BlackHanSans.woff2')}</style></head>
<body><header><a class="logo" href="{up}">STREET <span>HEAT</span></a><a href="{up}rec/">모든 비교</a></header>
<main>{ex}{body}</main>
<footer>출처: {a('https://www.genrank.com', 'GenRank.com')}. {esc(NOTE)} {a('https://www.genrank.com/methodology', '측정 방법')}</footer>
<script>{MEMO_JS}</script></body></html>'''
    full = os.path.join(OUT, path, 'index.html')
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, 'w', encoding='utf-8') as f:
        f.write(doc)


def category(d, c, image):
    one = {l: c[l]['top'][0] for l in LANG}
    lead = f'물어본 말에 따라 1위가 이래요. 한국어: <b>{esc(one["ko"]["name"])}</b>, 일본어: <b>{esc(one["ja"]["name"] + read(one["ja"]))}</b>, 영어: <b>{esc(one["en"]["name"])}</b>.'
    if c['cmp'] and any('ko' not in x['same'] for l in ('ja', 'en') for x in c[l]['top'][:5]):
        lead += ' 한국 순위와 같은 이름인지 아직 확인하는 중이에요.'
    elif c['cmp']:
        n, m = overlap(c, 'ja'), overlap(c, 'en')
        lead += f' <mark>상위 5곳 가운데 한국 상위 {len(c["ko"]["top"])}곳에도 있는 이름은 일본 {n}곳, 북미 {m}곳이에요.</mark>'
    else:
        lead += ' 장소는 나라마다 다른 곳을 재는 순위라서 나라끼리 겹치는 이름은 세지 않았어요.'
    cols = ''
    for l in LANG:
        t, rows = c[l], ''
        for x in t['top'][:5]:
            bits = [x['read']] if x.get('read') else []
            if x.get('of'):
                bits.append(f'답 {x["of"]}개 중 {x["n"]}개에 나옴')
            if x.get('was') is None:
                if any(y.get('was') is not None for y in t['top']):   # 첫 측정이면 모두 비어 있어요
                    bits.append('새로 들어옴')
            elif x['was'] != x['rank']:
                bits.append(f'지난 측정 {x["was"]}위')
            if l != 'ko' and c['cmp'] and 'ko' in x['same']:
                bits.append(f'한국 {x["same"]["ko"]}위' if x['same'].get('ko') else f'한국 {len(c["ko"]["top"])}위 안에 없음')
            m = {'k': {'ko': 'home', 'ja': 'jp', 'en': 'us'}[l], 'id': x['id'], 'key': c['key'], 'cat': c['name'], 'name': x['name'], 'read': x.get('read', ''), 'rank': x['rank'], 'w': t['week'], 'sample': bool(d.get('sample'))}
            rows += f'<li><i>{x["rank"]}</i><div>{a(link(l, "e", x["slug"]), x["name"])}<span>{esc(" · ".join(bits))}</span><button data-m="{esc(json.dumps(m, ensure_ascii=False))}">담기</button></div></li>'
        by = t['top'][0].get('by') or []
        why = f'<p class="q">1위 이름이 나온 답: {esc(", ".join(f"{n} {k}/{of}" for n, k, of in by))}</p>' if by else ''
        ask = f'<p class="q">AI에게 물은 말 가운데 하나: {a(link(l, "q", t["q"]["slug"]), t["q"]["text"])}</p>' if t.get('q') else ''
        cols += f'<section id="{l}"><h2>{LANG[l][1]}</h2><p class="w">{LANG[l][2]}로 물은 답 · {week(t["week"])} 측정 · {a(link(l, "c", c["key"]), "GenRank.com 원본")}</p><ol>{rows}</ol>{why}{ask}</section>'
    go = ''.join(a(f'../../?go={k}&c={c["key"]}', f'{nm} 거리에서 걸어 보기') for k, nm in GO.values())
    nav = ''.join(f'<li>{a(f"../{o["key"]}/", o["name"])}</li>' for o in d['cats'] if o is not c)
    split = c in differ(d)[0]
    head1 = f'{c["name"]}, 나라마다 AI가 추천하는 이름이 달라요' if split else f'{c["name"]}, 세 나라의 AI는 무엇을 추천할까요'
    title = f'{c["name"]}: 한국, 일본, 북미 AI가 추천하는 이름 비교 | Street Heat'
    desc = f'{c["name"]} 추천을 한국어, 일본어, 영어로 물었을 때 AI가 추천한 이름을 나라별로 견줬어요. 1위는 한국 {one["ko"]["name"]}, 일본 {one["ja"]["name"]}, 북미 {one["en"]["name"]}. 출처 GenRank.com, {week(c["ko"]["week"])} 측정.'
    page(d, title, desc, f'rec/{c["key"]}/', f'<h1>{esc(head1)}</h1><p class="lead">{lead}</p><div class="go">{go}</div><div class="cols">{cols}</div><nav aria-label="다른 카테고리"><h2 class="w">다른 가게도 보기</h2><ul>{nav}</ul></nav>', image, 2)


def listing(d):
    diff, cats = differ(d)
    rows = ''.join(f'<li>{a(c["key"] + "/", c["name"])}' + ''.join(f'<span>{LANG[l][1]}<b>{esc(c[l]["top"][0]["name"])}</b></span>' for l in LANG) + '</li>' for c in d['cats'])
    body = (f'<h1>{"같은 걸 찾아도 AI의 1위는 나라마다 달라요" if len(diff) * 2 > len(cats) else "같은 걸 찾으면 세 나라의 AI는 무엇을 1위로 꼽을까요"}</h1><p class="lead">한국어, 일본어, 영어로 물었을 때 AI 추천 1위에 오른 이름이에요. <mark>{split_line(diff, cats)}</mark> '
            f'한국은 {week(d["cats"][0]["ko"]["week"])}, 일본과 북미는 {week(d["cats"][0]["ja"]["week"])} 측정이에요.</p><div class="go">{a("../?go=jp", "일본 거리에서 맞혀 보기")}{a("../?go=us", "미국 거리에서 맞혀 보기")}</div><ul class="list">{rows}</ul>')
    page(d, '한국, 일본, 북미 AI의 1위 추천 비교 | Street Heat', f'여행 전에 볼 {len(d["cats"])}가지를 한국어, 일본어, 영어로 물었을 때 AI가 1위로 추천한 이름을 견줬어요. 출처 GenRank.com.', 'rec/', body, 'og.png', 1)


def og_image(path, top, main):
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        return False
    f = lambda s: ImageFont.truetype(os.path.join(ROOT, 'tools', 'fonts', 'BlackHanSans-Regular.ttf'), s)
    im = Image.new('RGB', (1200, 630), '#f5eedd')
    g = ImageDraw.Draw(im)
    size = 128
    while size > 50 and g.textlength(main, font=f(size)) > 1060:
        size -= 4
    g.rectangle((0, 0, 1200, 118), fill='#b8301a')
    g.text((70, 34), 'STREET HEAT', font=f(48), fill='#fff8ea')
    g.text((70, 190), top, font=f(46), fill='#645c4e')
    g.text((66, 262), main, font=f(size), fill='#1c1a17')
    for i, t in enumerate(('한국', '일본', '북미')):
        x = 70 + i * 250
        g.rectangle((x, 476, x + 220, 560), outline='#1c1a17', width=5)
        w = g.textlength(t, font=f(46))
        g.text((x + 110 - w / 2, 490), t, font=f(46), fill='#1c1a17')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path)
    return True


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    shutil.copytree(os.path.join(ROOT, 'static'), OUT)
    d = None
    try:
        with open(os.path.join(ROOT, 'data', 'genrank.json'), encoding='utf-8') as f:
            d = names.apply(json.load(f))
        os.makedirs(os.path.join(OUT, 'data'), exist_ok=True)
        with open(os.path.join(OUT, 'data', 'genrank.json'), 'w', encoding='utf-8') as f:
            json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
    except (OSError, ValueError):
        print('받아 둔 순위가 없어서 비교 페이지 없이 만들어요.')
    parts = sorted(glob.glob(os.path.join(ROOT, 'src', '[0-9][0-9]*.js')))
    js = '\n'.join(open(p, encoding='utf-8').read() for p in parts)
    with open(os.path.join(ROOT, 'server', 'src', 'catalog.json'), encoding='utf-8') as f:
        shop = json.load(f)
    shell = open(os.path.join(ROOT, 'src', 'shell.html'), encoding='utf-8').read()
    for lang in ('ko', 'en'):
        game_page(d, shell, js.replace(CATALOG, catalog(shop, lang)), lang)
    if PORTAL:
        portal(shell, js, shop)
    urls = ['', 'en/']
    if d:
        listing(d)
        urls.append('rec/')
        for c in d['cats']:
            image = f'rec/{c["key"]}/og.png'
            category(d, c, image if og_image(os.path.join(OUT, image), '나라마다 AI가 추천하는 이름', c['name']) else 'og.png')
            urls.append(f'rec/{c["key"]}/')
    if not (d and d.get('sample')):
        with open(os.path.join(OUT, 'sitemap.xml'), 'w', encoding='utf-8') as f:
            f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join(f'<url><loc>{BASE}{u}</loc></url>' for u in urls) + '</urlset>\n')
    print(f'모듈 {len(parts)}개와 페이지 {len(urls)}개를 site/에 만들었어요.')


CATALOG = '/*__CATALOG__*/{ items: [], packs: [] }/*__END__*/'


def catalog(shop, lang):
    """서버와 같은 상품 목록을 게임 안에 넣어요. 영어판에는 영어 이름만 넣어요."""
    pick = lambda q: {'sku': q['sku'], **({'en': q['en']} if lang == 'en' else {'n': q['n']}), 'p': q['p'], **({'has': q['has']} if 'has' in q else {})}
    return json.dumps({k: [pick(q) for q in shop[k]] for k in ('items', 'packs')}, ensure_ascii=False, separators=(',', ':'))


def game_page(d, shell, js, lang, out=OUT):
    """게임 화면 한 장. 영어판은 같은 소스의 글만 바꿔 en/에 만들어요."""
    up = ''
    if lang == 'en':
        words, miss, up = i18n.table(), set(), '../'
        js, shell = i18n.js(js, words, miss), i18n.html(shell, words, miss)
        shell = shell.replace('<html lang="ko">', '<html lang="en">').replace('"fonts/', '"../fonts/').replace('(fonts/', '(../fonts/')
        if miss:
            print(f'영어판에 번역이 없는 글이 {len(miss)}개 있어요. python3 tools/i18n.py로 볼 수 있어요.')
    doc = shell.replace('/*__GAME_JS__*/', js).replace('<!--REC_SUMMARY-->', summary_en(d) if lang == 'en' else summary(d))
    doc = doc.replace('<!--LANG-->', '<a class="mn-lang" id="bLang" href="../" hreflang="ko" lang="ko">한국어</a>' if lang == 'en' else '<a class="mn-lang" id="bLang" href="en/" hreflang="en" lang="en">English</a>')
    m = re.search(r'<meta name="claude:search" content="([^"]*)">', doc)
    title, desc = html.unescape(re.search(r'<title>(.*?)</title>', doc).group(1)), html.unescape(m.group(1))
    if GAME:
        doc = doc.replace('data-ed="contest"', 'data-ed="game"').replace(f'<title>{html.escape(title, quote=False)}</title>', f'<title>{esc(META[lang][0])}</title>')
        title, desc = META[lang]
    app = f'''
<meta name="theme-color" content="#f5eedd">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Street Heat">
<link rel="manifest" href="{up}manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="{up}icon-192.png">
<link rel="apple-touch-icon" href="{up}apple-touch-icon.png">'''
    folder = os.path.join(out, lang) if lang != 'ko' else out
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(doc.replace(m.group(0), head(title, desc, BASE + ('en/' if lang == 'en' else ''), BASE + 'og.png', lang=lang, both=True) + app, 1))


def portal(shell, js, shop):
    """게임 사이트용 묶음: 바깥 서버를 부르지 않고, 처음 여는 화면은 영어예요. 순위 데이터와 유료 결제는 넣지 않아요."""
    root, tmp = os.path.join(ROOT, 'portal'), os.path.join(ROOT, 'portal', 'web')
    shutil.rmtree(root, ignore_errors=True)
    os.makedirs(os.path.join(tmp, 'ko'))
    for sub, files in (('fonts', ['static/fonts/BlackHanSans.woff2', 'static/fonts/OFL.txt', 'tools/vendor/NotoSansKR.woff2', 'tools/vendor/NotoSansKR-OFL.txt']), ('lib', ['tools/vendor/three.module.min.js'])):
        os.makedirs(os.path.join(tmp, sub))
        for f in files:
            shutil.copy(os.path.join(ROOT, f), os.path.join(tmp, sub))
    drop = re.compile(r'<(?:link rel="(?:canonical|alternate|manifest|icon|apple-touch-icon|preconnect)"|link href="https://fonts\.googleapis|meta property="og:|meta name="(?:twitter:card|description)")[^>]*>\n?')
    for lang, folder, up in (('en', tmp, ''), ('ko', os.path.join(tmp, 'ko'), '../')):
        game_page(None, shell, js.replace(CATALOG, catalog(shop, lang)), lang, os.path.join(root, 'raw'))
        s = open(os.path.join(root, 'raw', *(['en'] if lang == 'en' else []), 'index.html'), encoding='utf-8').read()
        s = drop.sub('', s).replace('"../fonts/', '"fonts/').replace('(../fonts/', '(fonts/').replace('"fonts/', f'"{up}fonts/').replace('(fonts/', f'({up}fonts/')
        s = re.sub(r'https://cdnjs\.cloudflare\.com/ajax/libs/three\.js/[^"]+', f'{up or "./"}lib/three.module.min.js', s)
        s = s.replace('<style>', f'<meta name="game:home" content="{esc(BASE)}{"en/" if lang == "en" else ""}">\n<meta name="game:offline" content="1">\n<style>\n@font-face{{font-family:"Noto Sans KR";font-weight:100 900;font-display:swap;src:url({up}fonts/NotoSansKR.woff2) format("woff2")}}', 1)
        s = re.sub(r'(<aside class="mn-r" id="recSum">).*?(</aside>)', r'\1\2', s, flags=re.S)
        s = s.replace('id="bLang" href="../"', 'id="bLang" href="ko/index.html"') if lang == 'en' else s.replace('id="bLang" href="en/"', 'id="bLang" href="../index.html?en"')
        if lang == 'en':  # 한국어 브라우저로 열면 한국어 화면으로 보내요
            s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<script>if(/^ko/i.test(navigator.language)&&!/[?&]en/.test(location.search))location.replace("ko/index.html"+location.search)</script>', 1)
        left = [u for u in re.findall(r'(?:src|href)="(https?://[^"]+)', s) if 'github.io' not in u]
        if left:
            print('게임 사이트용 묶음에 바깥 주소가 남아 있어요:', left[:4])
        with open(os.path.join(folder, 'index.html'), 'w', encoding='utf-8') as f:
            f.write(s)
    shutil.rmtree(os.path.join(root, 'raw'))
    out, n = os.path.join(root, 'street-heat-web.zip'), 0
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for d, _, files in os.walk(tmp):
            for f in sorted(files):
                full = os.path.join(d, f)
                z.write(full, os.path.relpath(full, tmp))
                n += 1
    print(f'portal/street-heat-web.zip: 파일 {n}개, {os.path.getsize(out) / 1048576:.1f}MB')


if __name__ == '__main__':
    main()
