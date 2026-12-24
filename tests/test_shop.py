"""상점과 대전: 게임과 서버가 같은 상품, 같은 규칙을 쓰는지, 결제 키가 저장소에 섞이지 않았는지 확인해요."""
import json
import os
import re
import subprocess
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def text(*p):
    with open(os.path.join(ROOT, *p), encoding='utf-8') as f:
        return f.read()


CAT = json.loads(text('server', 'src', 'catalog.json'))
GAME = text('src', '60_shop.js') + text('src', '63_online.js') + text('src', '67_show.js')
EN = json.loads(text('i18n', 'en.json'))
# 게임에 적힌 유료 물건: 이름과 상품 번호
SOLD = {sku: name for name, sku in re.findall(r"n: '([^']+)', (?:c: 0x\w+, |t: \d+, )?sku: '([a-z]+:[a-z]+)'", GAME)}


class Shop(unittest.TestCase):
    def test_game_and_server_sell_the_same_items(self):
        self.assertEqual({i['sku'] for i in CAT['items']}, set(SOLD))
        for i in CAT['items']:
            self.assertEqual(i['n'], SOLD[i['sku']])
            self.assertEqual(i['en'], EN[i['n']], '영어판 상점과 주문서의 이름이 달라요')

    def test_prices_are_whole_won_and_packs_are_cheaper(self):
        price = {i['sku']: i['p'] for i in CAT['items']}
        self.assertEqual(len(price), len(CAT['items']))
        for p in [*price.values(), *(k['p'] for k in CAT['packs'])]:
            self.assertIsInstance(p, int)
            self.assertTrue(100 <= p <= 70000 and p % 100 == 0)
        for k in CAT['packs']:
            has = list(price) if k['has'] == '*' else k['has']
            self.assertLess(k['p'], sum(price[s] for s in has))

    def test_paid_items_only_change_looks(self):
        self.assertEqual({s.split(':')[0] for s in SOLD}, {'fit', 'gun', 'kfx', 'paint', 'tracer', 'emote', 'tag', 'frame', 'chute', 'flame'})

    def test_match_clock_is_the_same_on_both_sides(self):
        game, server = text('src', '64_arena.js'), text('server', 'src', 'worker.js')
        a = re.search(r"AR_ROUND = (\w+), AR_PLAY = (\w+), AR_MODES = (\[[^\]]+\])", game).groups()
        b = re.search(r"ROUND = (\w+), PLAY = (\w+), MODES = (\[[^\]]+\])", server).groups()
        self.assertEqual(a, b)

    def test_no_payment_keys_in_the_repository(self):
        files = subprocess.run(['git', 'ls-files', '-co', '--exclude-standard'], cwd=ROOT, capture_output=True, text=True).stdout.split('\n')
        key = re.compile(r'\b(?:live|test)_g?[cs]k_(?!mock)[A-Za-z0-9]{12,}')
        for f in files:
            if f.endswith(('.js', '.mjs', '.json', '.jsonc', '.py', '.md', '.html', '.yml')) and os.path.exists(os.path.join(ROOT, f)):
                self.assertIsNone(key.search(text(f)), f)


if __name__ == '__main__':
    unittest.main()
