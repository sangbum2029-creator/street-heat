// 끊겼다 돌아오기와 같이 타기: 같은 사람으로 돌아오는지, 둘레 차는 탄 사람에게만 가는지
const B = process.env.B.replace('http://', ''), S = ms => new Promise(r => setTimeout(r, ms)); let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
const join = (q, name, s) => new Promise((res, rej) => { const w = new WebSocket(`ws://${B}/ws?${q}&name=${encodeURIComponent(name)}&o=1${s ? '&s=' + s : ''}`), c = { w, got: [], send: m => w.send(JSON.stringify(m)), last: t => c.got.filter(m => m.t === t).at(-1), n: t => c.got.filter(m => m.t === t).length }; w.onmessage = e => { const m = JSON.parse(e.data); c.got.push(m); if (m.t === 'welcome' || m.t === 'back'){ c.id = m.id; c.by = m.t; c.host = m.host; res(c); } if (m.t === 'full'){ c.full = true; res(c); } }; w.onerror = () => rej(new Error('ws')); });
const st = (c, x, z, e) => c.send({ t: 's', T: 5, p: [x, .15, z], y: 0, w: 2, f: 0, hp: 100, pi: 0, ...e }), K = ['aaaaabbbbbccccc111', 'dddddeeeeefffff222', 'ggggghhhhhjjjjj333'];
const a = await join('m=city&ch=6', '운전', K[0]), b = await join('m=city&ch=6', '옆자리', K[1]), c = await join('m=city&ch=6', '구경', K[2]); st(a, 0, 0); st(b, 1, 0, { r: [a.id, 1] }); st(c, 40, 0); a.send({ t: 'card', lv: 12 }); await S(200);
// 둘레 차와 맞힌 차
a.send({ t: 'tf', T: 1234, L: [...Array(26)].map((_, i) => [i + 1, 0, '#1f6fb2<b>', i, 0, 5, .5, 9.5, 1, 'x']) }); c.send({ t: 'tf', T: 1, L: [[1, 0, '#000000', 0, 0, 0, 0, 0, 0]] }); await S(200); let d = b.last('tf');
ok('둘레 차는 같이 탄 사람에게만, 스무 대까지', b.n('tf') === 1 && c.n('tf') === 0 && a.n('tf') === 0 && d.id === a.id && d.T === 1234 && d.L.length === 20 && d.L[0].length === 9 && d.L[3][3] === 3 && d.L[0][2] === '#1f6fb2b', [b.n('tf'), c.n('tf'), d && d.L[0]]);
b.send({ t: 'x', k: 'ch', to: a.id, n: 3, v: 40 }); b.send({ t: 'x', k: 'ch', n: 3, v: 40 }); await S(150); d = a.last('x'); ok('맞힌 차는 운전하는 사람에게만 알린다', a.n('x') === 1 && c.n('x') === 0 && d.k === 'ch' && d.n === 3 && d.v === 40 && d.id === b.id, a.got.slice(-2));
a.send({ t: 'x', k: 'cd', n: 'k3x9ab', e: 1 }); await S(150); ok('터진 차는 모두에게 알린다', b.last('x')?.k === 'cd' && c.last('x')?.k === 'cd' && c.last('x').n === 'k3x9ab', c.last('x'));
// 신호가 끊겼다가 돌아온다
const n0 = [b.n('leave'), b.n('join')]; a.w.close(4100); await S(600); ok('잠깐 끊긴 것은 나갔다고 하지 않는다', b.n('leave') === n0[0], b.got.slice(-3)); ok('그동안 방장은 다음 사람', b.last('host')?.id === b.id, b.last('host'));
const a2 = await join('m=city&ch=6', '운전', K[0]); await S(250); d = b.last('join'); ok('같은 번호로 돌아온다', a2.by === 'back' && a2.id === a.id && a2.last('back').players.length === 2 && b.n('join') === n0[1] + 1 && d.re === 1 && d.id === a.id, [a2.by, a2.id, a.id, d]); const z = await join('m=city&ch=6', '새로'); ok('레벨도 그대로', z.last('welcome').players.find(q => q.id === a.id)?.lv === 12, z.last('welcome').players);
// 앞의 선이 아직 살아 있는데 새 선이 온다
const a3 = await join('m=city&ch=6', '운전', K[0]); await S(400); ok('같은 사람이 새 선으로 오면 앞의 선을 닫는다', a3.by === 'back' && a3.id === a.id && a2.w.readyState > 1 && b.n('leave') === n0[0], [a3.by, a3.id, a2.w.readyState]); const o = await join('m=city&ch=6', '남', 'zzzzzyyyyyxxxxx999'); ok('열쇠가 다르면 다른 사람', o.by === 'welcome' && o.id !== a.id, o.by);
a3.w.close(1000); await S(400); ok('스스로 나가면 바로 알린다', b.last('leave')?.id === a.id, b.got.slice(-2));
// 오래 안 돌아오면 나간 것으로 한다
c.w.close(4100); await S(16500); ok('15초가 지나면 나간 것으로 알린다', b.last('leave')?.id === c.id, b.got.slice(-2)); const c2 = await join('m=city&ch=6', '구경', K[2]); ok('그 뒤에는 새 사람으로 들어온다', c2.by === 'welcome' && c2.id !== c.id, c2.by);
// 소리 없이 사라진 사람
const e1 = b.n('leave'); z.send({ t: 'away', v: 1 }); const tk = setInterval(() => { st(b, 1, 0); st(c2, 2, 0); }, 1000); await S(27000); clearInterval(tk); ok('오래 조용한 사람은 정리하고, 화면을 내려 둔 사람은 기다린다', b.last('leave')?.id === o.id && b.got.filter(m => m.t === 'leave').slice(e1).every(m => m.id !== z.id) && o.w.readyState > 1 && z.w.readyState === 1, [e1, b.n('leave'), o.w.readyState, z.w.readyState]);
for (const q of [b, z, o, c2]) try { q.w.close(); } catch (e){} console.log(bad ? bad + ' failed' : 'all ok'); process.exit(bad ? 1 : 0);
