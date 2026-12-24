"""연습용 서버로 순위 받는 도구를 시험해요: python3 -m unittest discover -s tests"""
import contextlib
import io
import json
import os
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(os.path.dirname(HERE), 'tools')]
import mock_genrank as mock  # noqa: E402

SRV, os.environ['GENRANK_BASE'] = mock.serve()
os.environ['GENRANK_GAP'] = '0'
import fetch_genrank as f  # noqa: E402
import names  # noqa: E402


def run(path, key='grk_test', *extra):
    os.environ['GENRANK_API_KEY'] = key
    argv, sys.argv = sys.argv, ['fetch', '--out', path, '--prev', path, *extra]
    out, err = io.StringIO(), io.StringIO()
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            f.main()
    finally:
        sys.argv = argv
    return out.getvalue() + err.getvalue()


class Fetch(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.path = os.path.join(self.dir.name, 'genrank.json')
        mock.State.calls, mock.State.faults, mock.State.down, mock.State.quota = [], True, False, None
        mock.State.runs = {'ko': '2026-12-20', 'en': '2026-11-29', 'ja': '2026-11-29'}

    def tearDown(self):
        self.dir.cleanup()

    def load(self):
        with open(self.path, encoding='utf-8') as fh:
            return json.load(fh)

    def test_first_fetch_survives_429_and_503(self):
        log = run(self.path)
        d = self.load()
        self.assertEqual(len(d['cats']), f.SHOPS)
        self.assertFalse(d['late'])
        self.assertNotIn('grk_test', log + json.dumps(d))
        for c in d['cats']:
            for l in f.LANGS:
                self.assertEqual([x['rank'] for x in c[l]['top']], list(range(1, 9)))
                self.assertEqual(c[l]['top'][0]['of'], 96, '점수에 들어가는 AI만 세야 해요')
        pay = next(c for c in d['cats'] if c['key'] == 'services-financial-payments')
        self.assertTrue(any(x['same']['ko'] for x in pay['ja']['top']), '별칭으로 같은 브랜드를 찾아야 해요')
        self.assertTrue(any(x['same']['ko'] == 0 for x in pay['ja']['top']))
        self.assertEqual(next(c for c in d['cats'] if c['key'].startswith('places-'))['ja']['top'][0]['same'], {})

    def test_only_changed_country_is_read_again(self):
        run(self.path)
        mock.State.calls = []
        self.assertIn('새 측정이 없어서', run(self.path))
        self.assertEqual(mock.State.calls, ['/runs'] * 3)
        mock.State.runs = {**mock.State.runs, 'ko': '2026-12-27'}
        mock.State.calls = []
        run(self.path)
        d = self.load()
        self.assertEqual((d['cats'][0]['ko']['week'], d['cats'][0]['ja']['week']), ('2026-12-27', '2026-11-29'))
        self.assertNotIn('/categories', mock.State.calls)

    def test_keeps_last_ranking_when_api_fails(self):
        run(self.path)
        before = self.load()
        mock.State.down = True
        f.time.sleep, keep = (lambda s: None), f.time.sleep
        try:
            self.assertIn('받지 못했어요', run(self.path))
        finally:
            f.time.sleep = keep
        self.assertEqual({**before, 'late': True}, self.load())

    def test_small_daily_quota_continues_next_day(self):
        run(self.path)
        whole, total = self.load(), len(mock.State.calls) - 2  # 429와 503으로 다시 부른 두 번은 뺀다
        os.remove(self.path)
        mock.State.calls, mock.State.faults, days = [], False, 0
        while days < 9:
            mock.State.quota, days = 100, days + 1
            log = run(self.path)
            d = self.load()
            self.assertEqual(len(d['cats']), f.SHOPS, '첫날에도 가게 여덟 곳의 순위는 있어야 해요')
            self.assertFalse(d['late'])
            if days == 1:
                self.assertIn('다음에 이어서', log)
                pay = next(c for c in d['cats'] if c['key'] == 'services-financial-payments')
                self.assertNotIn(0, [x['same'].get('ko') for x in pay['ja']['top']], '다 확인하기 전에는 없다고 말하지 않아요')
                self.assertTrue(all('from' in c[l] and 'q' in c[l] for c in d['cats'] for l in f.LANGS))
            if not d['left']:
                break
        self.assertEqual(d['cats'], whole['cats'])
        self.assertEqual(len(mock.State.calls), total + 3 * (days - 1), '받은 것을 다시 받으면 안 돼요')
        self.assertLessEqual(days, 4)

    def test_without_key_or_with_wrong_key_nothing_is_written(self):
        self.assertIn('GENRANK_API_KEY', run(self.path, ''))
        self.assertIn('키를 확인', run(self.path, 'grk_wrong'))
        self.assertFalse(os.path.exists(self.path))

    def test_same_brand_across_countries(self):
        ko = f.tokens('예시커피', ['Example Coffee'], 'https://www.example-cafe.co.kr')
        ja = f.tokens('エグザンプル', ['Example Coffee Japan'], '')
        en = f.tokens('Example', [], 'https://example-cafe.com/')
        other = f.tokens('Exam', ['Examples'], 'https://exam.com')
        self.assertTrue(set(ko) & set(ja) and set(ko) & set(en))
        self.assertFalse(set(ko) & set(other))

    def test_names(self):
        for kana, hangul in [('スターバックス', '스타밧쿠스'), ('カレー', '가레'), ('ラーメン', '라멘'), ('とんかつ', '돈카쓰'), ('ショクドウ', '쇼쿠도'), ('オオサカ', '오사카'), ('アオイ', '아오이'), ('ニッポン・ペイ', '닛폰 페이'), ('東京', '')]:
            self.assertEqual(f.kana_to_hangul(kana), hangul)
        for url, label in [('https://www.example.co.jp/', 'example'), ('shop.example.com', 'example'), ('https://www.instagram.com/abc', ''), ('', ''), ('https://ab.kr', '')]:
            self.assertEqual(f.site_label(url), label)


class Names(unittest.TestCase):
    def test_table_and_words(self):
        """한국에서 부르는 이름이 있으면 그 이름을, 없으면 외래어를 우리말 표기로 바꿔 읽어요."""
        self.assertEqual(f.reading('東横イン', []), '토요코인')
        self.assertEqual(f.reading('ミナミホテル', []), '미나미호텔')
        d = names.apply({'cats': [{'ja': {'top': [{'name': '吉野家', 'read': ''}, {'name': 'なぞの店', 'read': '나조노미세'}]}, 'ko': {'top': [{'name': '맘스터치', 'read': ''}]}}]})
        a, b = d['cats'][0]['ja']['top']
        self.assertEqual((a['read'], a['en'], b['read']), ('요시노야', 'Yoshinoya', '나조노미세'))
        self.assertEqual(d['cats'][0]['ko']['top'][0]['en'], "Mom's Touch")


if __name__ == '__main__':
    unittest.main()
