"""영어판 도구 시험: 빠진 번역이 없고, 바꾼 뒤에도 코드가 그대로인지 봐요."""
import glob
import os
import re
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import i18n  # noqa: E402


class I18n(unittest.TestCase):
    def test_nothing_is_missing(self):
        words = i18n.table()
        self.assertEqual([k for k in i18n.source_keys() if k not in words], [])

    def test_placeholders_survive(self):
        find = lambda s: sorted(set(re.findall(r'\{\d+\}', s)))
        self.assertEqual([k for k, v in i18n.table().items() if v != '=' and find(k) != find(v)], [])

    def test_untranslated_source_is_unchanged(self):
        for p in glob.glob(os.path.join(ROOT, 'src', '[0-9][0-9]*.js')):
            with open(p, encoding='utf-8') as f:
                s = f.read()
            self.assertEqual(i18n.js(s, {}, set()), s, os.path.basename(p))

    def test_strings_templates_and_regex(self):
        words = {'안녕': "It's me", '{0} 확보': 'Got {0}', '금고': 'vault'}
        src = "a('안녕'); b(`${n > 1 ? '금고' : `${x} 확보`} 확보`); c = s.replace(/[가-힣'`]+/g, ''); // 안녕 '금고'"
        self.assertEqual(i18n.js(src, words, set()), "a('It\\'s me'); b(`Got ${n > 1 ? 'vault' : `Got ${x}`}`); c = s.replace(/[가-힣'`]+/g, ''); // 안녕 '금고'")

    def test_kept_signs_stay_korean(self):
        self.assertEqual(i18n.js("x = [/*ko<*/'금고',/*>ko*/ '금고']", {'금고': 'vault'}, set()), "x = [/*ko<*/'금고',/*>ko*/ 'vault']")


if __name__ == '__main__':
    unittest.main()
