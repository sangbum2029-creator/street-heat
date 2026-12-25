// 서버 시험: wrangler dev를 상황마다 새로 켜고 차례로 확인한다. 먼저 저장소 폴더에서 python3 build.py를 실행해 둔다
import { spawn } from 'child_process'; import { fileURLToPath } from 'url'; import path from 'path';
const D = path.dirname(fileURLToPath(import.meta.url)), PORT = 8791, MOCK = 8792, B = `http://127.0.0.1:${PORT}`, M = `http://127.0.0.1:${MOCK}`, S = ms => new Promise(r => setTimeout(r, ms));
const env = { ...process.env, B, M, MOCK: String(MOCK), NO_PROXY: '127.0.0.1,localhost', WRANGLER_SEND_METRICS: 'false', CI: '1' };
const up = (cmd, args, e) => spawn(cmd, args, { cwd: path.join(D, '..'), env: { ...env, ...e }, stdio: 'ignore', detached: true }), down = async p => { try { process.kill(-p.pid, 'SIGTERM'); } catch (e){} await S(900); };
const run = f => new Promise(r => spawn('node', [path.join(D, f[0]), ...f.slice(1)], { env, stdio: 'inherit' }).on('exit', c => r(c || 0)));
async function at(name, vars, file, sk){
  console.log(`\n[${name}]`); const mock = sk ? up('node', [path.join(D, 'mock_toss.mjs')], { SK: sk }) : null, w = up('npx', ['wrangler', 'dev', '--port', String(PORT), '--ip', '127.0.0.1', '--persist-to', `.wrangler/test-${Date.now()}`, ...Object.entries(vars).flatMap(([k, v]) => ['--var', `${k}:${v}`])]);
  for (let i = 0; i < 80; i++){ try { if ((await fetch(B + '/api/count')).ok) break; } catch (e){} await S(400); } const c = await run(file); await down(w); if (mock) await down(mock); return c;
}
const SELL = { SELLER_NAME: '연습 상점 (홍길동)', SELLER_EMAIL: 'help@example.com', SELLER_PHONE: '070-0000-0000', SELLER_ADDRESS: '경기도', SELLER_BIZNO: '123-45-67890', GAME_RATING: '15세이용가', GAME_RATING_NO: 'CC-OM-000000-000' }, K = k => ({ TOSS_CLIENT_KEY: k + '_gck_mock', TOSS_SECRET_KEY: k + '_gsk_mock', TOSS_API: M });
// 방식마다 막 시작한 때로 시계를 맞춘다
const shift = m => { const t = Date.now(); let n = Math.floor(t / 260000); while (n % 6 !== m) n++; return { CLOCK_SHIFT: n * 260000 + 5000 - t }; };
let bad = 0; bad += await at('연습 상점', {}, ['demo.mjs']); bad += await at('시험 결제', K('test'), ['toss.mjs', 'test'], 'test_gsk_mock'); bad += await at('실제 판매', { ...K('live'), ...SELL, PAY_ON: '1' }, ['toss.mjs', 'live'], 'live_gsk_mock');
for (const [m, n] of [[0, '개인전'], [1, '팀전'], [2, '협동전'], [3, '총 사다리'], [4, '얼음땡 눈싸움'], [5, '마지막 한 명']]) bad += await at(n, shift(m), ['rooms.mjs']);
// 쉬는 시간이 막 시작된 때로 맞추고 투표를 시험한다. 다음 차례는 개인전이다
bad += await at('다음 판 투표', (() => { const t = Date.now(); let n = Math.floor(t / 260000); while (n % 6 !== 5) n++; return { CLOCK_SHIFT: n * 260000 + 241000 - t }; })(), ['vote.mjs']);
bad += await at('세계의 열기와 전설', {}, ['world.mjs']); bad += await at('끊겼다 돌아오기와 같이 타기', {}, ['resume.mjs']);
console.log(bad ? '\n실패한 시험이 있어요' : '\n모두 통과했어요'); process.exit(bad ? 1 : 0);
