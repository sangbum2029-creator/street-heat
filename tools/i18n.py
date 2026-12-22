#!/usr/bin/env python3
"""영어판 만들기: 소스에 적힌 한국어 글을 i18n/en.json의 영어로 바꿔요. build.py가 불러 써요.

  python3 tools/i18n.py            아직 번역이 없는 글을 보여 주기
  python3 tools/i18n.py --unused   소스에서 사라진 번역을 보여 주기

자바스크립트의 문자열과 템플릿을 통째로 바꾸므로 낱말 순서를 영어에 맞게 옮길 수 있어요.
템플릿 안의 식은 {0}, {1}로 적어요. 예: `${won(n)} 확보` → "{0} 확보" → "Got {0}"
"""
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KO = re.compile('[ㄱ-ㆎ가-힣]')
# 이 표시 사이는 영어판에서도 한국어로 둬요 (우리나라 간판)
KEEP = re.compile(r'(/\*ko<\*/.*?/\*>ko\*/)', re.S)
CSS = re.compile(r'(?<=content:")[^"]*[가-힣][^"]*(?=")')
# 나눗셈이 아니라 정규식이 시작되는 자리
_BEFORE_RE = set('(,=:[!&|?{};+-*%~^<>\n')
_WORD_RE = {'return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'else', 'do', 'await', 'yield'}


def _regex_ok(src, i):
    j = i - 1
    while j >= 0 and src[j] in ' \t\r\n':
        j -= 1
    if j < 0:
        return True
    if src[j] in _BEFORE_RE:
        return True
    if src[j].isalnum() or src[j] in '_$':
        k = j
        while k >= 0 and (src[k].isalnum() or src[k] in '_$'):
            k -= 1
        return src[k + 1:j + 1] in _WORD_RE
    return False


def scan(src, i=0, stop=None):
    """(시작, 끝, 따옴표, 조각들)을 차례로 내놓아요. 조각은 글이거나 (식의 시작, 끝)이에요."""
    depth, n = 0, len(src)
    while i < n:
        c = src[i]
        if c == '/' and src[i + 1:i + 2] == '/':
            i = src.find('\n', i)
            if i < 0:
                return n
            continue
        if c == '/' and src[i + 1:i + 2] == '*':
            i = src.index('*/', i) + 2
            continue
        if c in '\'"':
            j = i + 1
            while src[j] != c:
                j += 2 if src[j] == '\\' else 1
            yield (i, j + 1, c, [src[i + 1:j]])
            i = j + 1
            continue
        if c == '`':
            j, parts, t = i + 1, [], i + 1
            while src[j] != '`':
                if src[j] == '\\':
                    j += 2
                elif src[j] == '$' and src[j + 1] == '{':
                    parts.append(src[t:j])
                    e = _close(src, j + 2)
                    parts.append((j + 2, e))
                    j = t = e + 1
                else:
                    j += 1
            parts.append(src[t:j])
            yield (i, j + 1, c, parts)
            i = j + 1
            continue
        if c == '/' and _regex_ok(src, i):
            j, cls = i + 1, False
            while src[j] != '/' or cls:
                if src[j] == '\\':
                    j += 1
                elif src[j] == '[':
                    cls = True
                elif src[j] == ']':
                    cls = False
                j += 1
            i = j + 1
            while i < n and src[i].isalpha():
                i += 1
            continue
        i += 1


def _close(src, i):
    """템플릿 안의 식이 끝나는 중괄호 자리"""
    depth = 0
    skip = {}
    j = i
    while True:
        c = src[j]
        if c == '{':
            depth += 1
        elif c == '}':
            if not depth:
                return j
            depth -= 1
        elif c in '\'"':
            j += 1
            while src[j] != c:
                j += 2 if src[j] == '\\' else 1
        elif c == '`':
            j += 1
            while src[j] != '`':
                if src[j] == '\\':
                    j += 2
                elif src[j] == '$' and src[j + 1] == '{':
                    j = _close(src, j + 2) + 1
                else:
                    j += 1
        elif c == '/' and src[j + 1] not in '/*' and _regex_ok(src, j):
            j += 1
            cls = False
            while src[j] != '/' or cls:
                if src[j] == '\\':
                    j += 1
                elif src[j] == '[':
                    cls = True
                elif src[j] == ']':
                    cls = False
                j += 1
        j += 1


def key_of(parts):
    out, k = '', 0
    for p in parts:
        if isinstance(p, str):
            out += p
        else:
            out += '{%d}' % k
            k += 1
    return out


def js_keys(src):
    if KEEP.search(src):
        for t in KEEP.split(src):
            if not t.startswith('/*ko<*/'):
                yield from js_keys(t)
        return
    for s, e, q, parts in scan(src):
        if any(isinstance(p, str) and KO.search(p) for p in parts):
            yield key_of(parts)
        for p in parts:
            if not isinstance(p, str):
                yield from js_keys(src[p[0]:p[1]])


def _esc(t, q):
    return re.sub(r'(?<!\\)' + re.escape(q), '\\\\' + q, t)


def js(src, table, miss):
    if KEEP.search(src):
        return ''.join(t if t.startswith('/*ko<*/') else js(t, table, miss) for t in KEEP.split(src))
    out, at = [], 0
    for s, e, q, parts in scan(src):
        out.append(src[at:s])
        at = e
        ex = [js(src[p[0]:p[1]], table, miss) for p in parts if not isinstance(p, str)]
        t = key_of(parts)
        if any(isinstance(p, str) and KO.search(p) for p in parts):
            v = table.get(t)
            if v is None:
                miss.add(t)
            elif v != '=':
                t = v
            t = _esc(t, q)
        out.append(q + (re.sub(r'\{(\d+)\}', lambda m: '${' + ex[int(m.group(1))] + '}' if int(m.group(1)) < len(ex) else m.group(0), t) if ex else t) + q)
    out.append(src[at:])
    return ''.join(out)


_CUT = re.compile(r'<script\b.*?</script>|<style\b.*?</style>|<!--.*?-->', re.S)
_TXT = re.compile(r'>([^<>]*[ㄱ-ㆎ가-힣][^<>]*)<|\b(?:aria-label|placeholder|title|alt|content)="([^"]*[ㄱ-ㆎ가-힣][^"]*)"')


def _html_parts(doc):
    at = 0
    for m in _CUT.finditer(doc):
        yield doc[at:m.start()], True
        yield m.group(0), False
        at = m.end()
    yield doc[at:], True


def html_keys(doc):
    for t, ok in _html_parts(doc):
        if ok:
            for m in _TXT.finditer(t):
                yield (m.group(1) or m.group(2)).strip()
        else:
            yield from CSS.findall(t)


def html(doc, table, miss):
    def sub(m):
        raw = m.group(1) or m.group(2)
        k = raw.strip()
        v = table.get(k)
        if v is None:
            miss.add(k)
            return m.group(0)
        return m.group(0) if v == '=' else m.group(0).replace(k, v)
    def css(m):
        if m.group(0) not in table:
            miss.add(m.group(0))
        return table.get(m.group(0), m.group(0))
    return ''.join(_TXT.sub(sub, t) if ok else CSS.sub(css, t) for t, ok in _html_parts(doc))


def table(lang='en'):
    with open(os.path.join(ROOT, 'i18n', lang + '.json'), encoding='utf-8') as f:
        return json.load(f)


def source_keys():
    seen = {}
    with open(os.path.join(ROOT, 'src', 'shell.html'), encoding='utf-8') as f:
        for k in html_keys(f.read()):
            seen.setdefault(k, 'shell.html')
    for p in sorted(glob.glob(os.path.join(ROOT, 'src', '[0-9][0-9]*.js'))):
        with open(p, encoding='utf-8') as f:
            for k in js_keys(f.read()):
                seen.setdefault(k, os.path.basename(p))
    return seen


if __name__ == '__main__':
    keys = source_keys()
    try:
        T = table()
    except OSError:
        T = {}
    if '--unused' in sys.argv:
        for k in T:
            if k not in keys:
                print(k)
    else:
        left = [(k, f) for k, f in keys.items() if k not in T]
        for k, f in left:
            print(f'{f}\t{k}')
        print(f'글 {len(keys)}개 가운데 {len(left)}개가 남았어요.', file=sys.stderr)
