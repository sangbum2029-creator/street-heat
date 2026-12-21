# Street Heat 빌드: src/의 모듈을 순서대로 이어 붙여 한 파일짜리 게임을 만들어요.
#   dist/index.html  : 파일 하나로 열리는 게임
#   docs/index.html  : 웹사이트용 (GitHub Pages·Cloudflare). 아이콘·매니페스트·미리보기 태그 포함
import glob, os, re, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
# 미리보기 이미지(og:image)에 쓸 웹사이트 주소. 다른 곳에 올리면 python3 build.py https://새주소/ 처럼 바꿔요.
BASE = (sys.argv[1] if len(sys.argv) > 1 else 'https://sangbum2029-creator.github.io/street-heat/').rstrip('/') + '/'
parts = sorted(glob.glob(os.path.join(ROOT, 'src', '[0-9][0-9]*.js')))
js = '\n'.join(open(p, encoding='utf-8').read() for p in parts)
shell = open(os.path.join(ROOT, 'src', 'shell.html'), encoding='utf-8').read()
html = shell.replace('/*__GAME_JS__*/', js)
os.makedirs(os.path.join(ROOT, 'dist'), exist_ok=True)
open(os.path.join(ROOT, 'dist', 'index.html'), 'w', encoding='utf-8').write(html)

m = re.search(r'<meta name="claude:search" content="([^"]*)">', html)
desc = m.group(1) if m else 'Street Heat'
head = f'''<meta name="description" content="{desc}">
<meta name="theme-color" content="#120c12">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Street Heat">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Street Heat">
<meta property="og:title" content="Street Heat · 브라우저 3D 오픈월드 액션">
<meta property="og:description" content="설치 없이 PC와 휴대폰 브라우저에서 바로 하는 3D 오픈월드 액션 게임. 도시를 달리고 비행기로 7개 대륙 16개 나라를 여행해요.">
<meta property="og:image" content="{BASE}og.png">
<meta property="og:url" content="{BASE}">
<meta name="twitter:card" content="summary_large_image">'''
site = html.replace(m.group(0), head, 1) if m else html
open(os.path.join(ROOT, 'docs', 'index.html'), 'w', encoding='utf-8').write(site)
print(f'built {len(parts)} modules → dist/index.html, docs/index.html ({len(site.encode()):,} bytes)')
