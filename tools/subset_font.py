#!/usr/bin/env python3
"""글꼴 줄이기: python3 tools/subset_font.py NotoSansKR[wght].ttf

게임 사이트에 올리는 묶음(build.py --portal)에 넣을 Noto Sans KR을 만들어요.
화면에 나오는 글자와 자주 쓰는 한글 2,350자만 남겨요. fonttools와 brotli가 있어야 해요.
"""
import glob
import os
import sys

from fontTools import subset

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    text = set(chr(c) for c in range(0x20, 0x250)) | set('–—‘’“”•…₩€£¥°·×÷→←↑↓✓★☆♪')
    for a in range(0xB0, 0xC9):
        for b in range(0xA1, 0xFF):
            text.add(bytes((a, b)).decode('euc-kr'))
    for p in glob.glob(os.path.join(ROOT, 'src', '*')) + [os.path.join(ROOT, 'i18n', 'en.json')]:
        text |= set(open(p, encoding='utf-8').read())
    o = subset.Options(flavor='woff2', layout_features=['kern', 'ccmp', 'liga', 'mark'], name_IDs=['*'], notdef_outline=True)
    f = subset.load_font(sys.argv[1], o)
    s = subset.Subsetter(o)
    s.populate(text=''.join(c for c in text if c >= ' '))
    s.subset(f)
    out = os.path.join(ROOT, 'tools', 'vendor', 'NotoSansKR.woff2')
    subset.save_font(f, out, o)
    print(f'{out} {os.path.getsize(out) / 1024:.0f}KB')


if __name__ == '__main__':
    main()
