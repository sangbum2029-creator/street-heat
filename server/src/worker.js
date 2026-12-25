// Street Heat 서버: 방마다 Durable Object 하나로 위치, 총격, 채팅, 대전 점수를 이어 주고, 기록판과 유료 상점을 맡는다
import { payRoute, verifyPass, expand, SKU, ITEMS } from './pay.js';
import { termsPage, statsPage, payPage, payDone } from './pages.js';
export { Ledger } from './ledger.js';

const MAX = { city: 16, arena: 12 }, PUBLIC = { city: 9, arena: 9 };
// 방을 둘 곳: 서버는 처음 연 사람 가까이에 방을 두고 옮기지 않으므로, 동북아시아에 두라고 미리 일러 둔다. GRACE: 잠깐 끊긴 사람을 기다려 주는 시간, QUIET: 아무 말이 없는 선을 끊는 시간, AWAY: 화면을 내려 둔 사람은 그만큼 더 기다린다
const NEAR = 'apac-ne', GRACE = 15000, QUIET = 20000, AWAY = 180000;
export const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Number(v) || 0));
// 나라별 Heat: 한 사람이 한 번에 올릴 수 있는 만큼만 받는다. 전설: 어제 크게 달아난 기록에서 정해 둔 칸만, 정해 둔 크기로 받는다
const COUNTRY = new Set(['us', 'mx', 'pe', 'br', 'uk', 'eu', 'it', 'ru', 'cn', 'jp', 'in', 'eg', 'ke', 'au', 'isl', 'aq', 'home']);
// 유료 차 색은 색 값으로 오가므로 색에서 상품을 찾는다
const PAINT = new Map(ITEMS.filter(i => i.v).map(i => [i.v, i.sku]));
// 대전: 4분 싸우고 20초 쉰다. 모든 방의 시계가 같아서 언제 들어와도 바로 낄 수 있다. src/64_arena.js의 값과 같아야 한다
const ROUND = 260e3, PLAY = 240e3, MODES = ['ffa', 'team', 'coop', 'gun', 'snow', 'last'], MN = MODES.length, teamy = m => m === 'team' || m === 'snow';
// 함께하는 놀이: 폭탄 돌리기, 거래, 경주, 부활, 스프레이, 튕기기, 깃발, 속보. [횟수, 밀리초, 받는 사람과의 거리]
const XK = { bt: [5, 2000, 0], tr: [5, 8000, 16], rc: [5, 6000, 90], rv: [2, 3000, 6], sp: [3, 4000, 0], bo: [12, 2000, 80], fl: [3, 5000, 0], nw: [2, 12000, 0], sm: [2, 6000, 0], cd: [8, 4000, 0], ch: [14, 1000, 90] }, XF = ['q', 'h', 'x', 'y', 'z', 'n', 'm', 'u', 'g', 'v', 'w', 'i', 'c', 'e', 'a'];
const xval = v => typeof v === 'number' ? (Number.isFinite(v) ? num(v, -1e13, 1e13) : 0) : typeof v === 'string' ? clean(v, 24) : Array.isArray(v) ? v.slice(0, 6).map(q => Array.isArray(q) ? 0 : xval(q)) : undefined;
const lgIn = (r, n) => {
  if (!r || typeof r !== 'object' || !Array.isArray(r.q)) return null; const q = r.q.slice(0, 16).filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])).map(p => [Math.round(num(p[0], -3e4, 3e4)), Math.round(num(p[1], -3e4, 3e4))]);
  if (q.length < 5 || q.some((p, i) => i && Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) > 300)) return null; const st = num(r.st, 3, 5) | 0, run = Math.min(4000, q.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0), 0)), lo = num(r.lo, 0, 400000) | 0;
  return { n, sc: Math.round(Math.min(num(r.sc, 0, 99999), st * 1000 + 1000 + run * 1.2 + 200 + Math.min(5000, lo * .1))), st, lo, c: clean(r.c, 12), p: /^#[0-9a-f]{6}$/i.test(r.p) ? r.p : '#23262b', w: clean(r.w, 12), o: num(r.o, 0, 7) | 0, f: clean(r.f, 12), q };
};
const roundAt = t => Math.floor(t / ROUND), modeAt = n => MODES[((n % MN) + MN) % MN], inPlay = t => t % ROUND < PLAY, isBot = id => /^b\d$/.test(id);
// 다음 판 투표: 가장 많이 고른 방식. 표가 같으면 돌아올 차례이던 방식이 먼저고, 아무도 고르지 않았으면 -1. src/87_vote.js와 같아야 한다
const voteWin = (V, n) => { const hi = Math.max(...V), d = ((n % MN) + MN) % MN; return hi > 0 ? V[d] === hi ? d : V.indexOf(hi) : -1; };

export class Room {
  constructor(ctx, env){ this.ctx = ctx; this.env = env; this.last = new Map(); this.rate = new Map(); this.drops = new Set(); this.fl = {}; this.n = -1; this.h = ''; this.wait = new Map(); this.heard = new Map(); this.swept = 0; }
  // 시험할 때만 시계를 옮긴다 (CLOCK_SHIFT, 밀리초)
  now(){ return Date.now() + (Number(this.env.CLOCK_SHIFT) || 0); }
  list(){ const L = []; for (const w of this.ctx.getWebSockets()){ const a = w.deserializeAttachment(); if (a && a.id && !a.left) L.push([w, a]); } return L; }
  async fetch(req){
    const url = new URL(req.url), q = url.searchParams, md = q.get('m') === 'arena' ? 'arena' : 'city';
    if (url.pathname.endsWith('/count')) return json({ n: this.list().length });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
    const pair = new WebSocketPair(), [client, server] = Object.values(pair), all = this.list(), key = q.get('k') || '', sid = /^[a-z0-9]{10,24}$/.test(q.get('s') || '') ? q.get('s') : '', dup = sid ? all.find(([, a]) => a.sid === sid) : null, held = sid ? this.wait.get(sid) : null, was = dup ? dup[1] : held ? held.a : null, others = dup ? all.filter(x => x !== dup) : all;
    this.ctx.acceptWebSocket(server); this.md = md; this.k = key; const say = o => server.send(JSON.stringify(o)), seen = () => this.list().filter(([w]) => w !== server).map(([, a]) => ({ id: a.id, name: a.name, o: a.o, k: a.k || 0, sd: a.sd || '', fit: a.fit || '', tg: a.tg || '', lv: a.lv || 0, gs: a.gs || '', kf: a.kf || '', tt: a.tt || '', cr: a.cr || 0, tm: a.tm, rk: a.rk, rd: a.rd, s: this.last.get(a.id) || null }));
    // 잠깐 끊겼던 사람이 돌아오면 번호와 점수를 그대로 돌려준다. 다른 사람은 나갔다 온 줄 모른다
    if (was){
      if (held){ clearTimeout(held.tm); this.wait.delete(sid); } if (dup){ dup[1].left = true; dup[0].serializeAttachment(dup[1]); try { dup[0].close(4001, 'replaced'); } catch (e){} }
      server.serializeAttachment({ ...was, left: undefined, aw: 0 }); if (md === 'arena') this.turn(); const me = server.deserializeAttachment(), h = this.host(); say({ t: 'back', id: me.id, players: seen(), now: this.now(), md, host: h, tm: me.tm, rk: me.rk, rd: me.rd, mn: MN }); this.send({ t: 'join', id: me.id, name: me.name, o: me.o, k: me.k, tm: me.tm, re: 1 }, server); return new Response(null, { status: 101, webSocket: client });
    }
    if (others.length + this.wait.size >= MAX[md]){ say({ t: 'full' }); server.close(4000, 'full'); return new Response(null, { status: 101, webSocket: client }); }
    const id = crypto.randomUUID().slice(0, 8), name = clean(q.get('name'), 12) || '플레이어', o = num(q.get('o'), 0, 7) | 0, now = Date.now();
    const tm = others.filter(([, a]) => a.tm === 0).length > others.filter(([, a]) => a.tm === 1).length ? 1 : 0;
    server.serializeAttachment({ id, sid, name, o, k: 0, sd: '', fit: '', tg: '', lv: 0, gs: '', kf: '', tt: '', cr: 0, it: [], md, room: key, j: now, aw: 0, n: roundAt(this.now()), rk: 0, rd: 0, tm });
    if (md === 'arena') this.turn();
    const me = server.deserializeAttachment(), players = seen(), h = this.host();
    say({ t: 'welcome', id, name, players, now: this.now(), md, host: h, tm: me.tm, dr: [...this.drops], fl: this.fl, gm: md === 'arena' ? this.pick() : -1, mn: MN }); if (md === 'arena' && !inPlay(this.now())) say({ t: 'vt', n: this.n + 1, V: this.votes(this.n + 1) }); this.send({ t: 'join', id, name, o, k: 0, tm: me.tm }, server); this.report(others.length + 1); if (md === 'city') this.ctx.waitUntil(this.world(server));
    return new Response(null, { status: 101, webSocket: client });
  }
  // 세계의 열기와 어제의 전설: 들어올 때 한 번 알려 주고, 열기는 방에서 모은 것을 몇 초에 한 번씩만 기록판에 더한다
  async world(ws){ try { const [h, L] = await Promise.all(['heat', 'legend'].map(async p => (await ledger(this.env).fetch('https://ledger/' + p)).json())); ws.send(JSON.stringify({ t: 'hw', h })); ws.send(JSON.stringify({ t: 'lgs', L })); } catch (e){} }
  async heat(a, m){
    if (!m.d || typeof m.d !== 'object' || !this.ok(a.id, 'ht', 2, 8000)) return; const Q = this.hq = this.hq || {}; let left = 24; for (const k of Object.keys(m.d).slice(0, 6)){ const v = Math.min(left, num(m.d[k], 0, 14)); if (COUNTRY.has(k) && v > 0){ Q[k] = Math.min(60, (Q[k] || 0) + v); left -= v; } }
    const now = Date.now(); if (now - (this.ht || 0) < 4000 || !Object.keys(Q).length) return; this.ht = now; this.hq = {}; try { this.send({ t: 'hw', h: await (await ledger(this.env).fetch('https://ledger/heat', { method: 'POST', body: JSON.stringify(Q) })).json() }, null); } catch (e){}
  }
  async legend(a, m){ if (!COUNTRY.has(m.k) || !this.ok(a.id, 'lg', 2, 30000)) return; const r = lgIn(m.r, a.name); if (r && !(r.f && SKU.has('fit:' + r.f) && !(a.it || []).includes('fit:' + r.f))) try { await ledger(this.env).fetch('https://ledger/legend', { method: 'POST', body: JSON.stringify({ k: m.k, r }) }); } catch (e){} }
  // 누구나 들어오는 방만 몇 명인지 알린다. 친구 방은 알리지 않는다
  report(n){ if (!/^(city|arena):\d$/.test(this.k || '')) return; this.seq = Math.max((this.seq || 0) + 1, Date.now()); this.ctx.waitUntil(ledger(this.env).fetch('https://ledger/rooms', { method: 'POST', body: JSON.stringify({ k: this.k, n, q: this.seq }) }).catch(() => {})); }
  // 방장: 가장 먼저 들어온 사람. 봇을 움직이는 일을 맡는다. 화면을 내리거나 나가면 다음 사람이 이어받는다
  host(){ const L = this.list().filter(([, a]) => !a.aw).sort((p, q) => p[1].j - q[1].j || (p[1].id < q[1].id ? -1 : 1)), h = L.length ? L[0][1].id : ''; if (h !== this.h){ this.h = h; this.send({ t: 'host', id: h }, null); } return h; }
  // 이번 판의 방식: 투표로 정했으면 그것, 아니면 차례대로. 정한 것은 접속마다 적어 두어서 방이 잠들었다 깨어나도 남는다
  pick(){ if (this.gm === undefined){ const q = this.list().find(([, a]) => a.n === this.n && a.gm >= 0); this.gm = q ? q[1].gm : -1; } return this.gm; }
  mode(){ const g = this.pick(); return g >= 0 ? MODES[g] : modeAt(this.n); }
  votes(n){ const V = Array(MN).fill(0); for (const [, a] of this.list()) if (a.vt && a.vt[0] === n) V[a.vt[1]]++; return V; }
  // 새 판: 점수를 지우고 편을 다시 나눈다
  turn(){
    const n = roundAt(this.now()); if (n === this.n) return; const L = this.list(); this.n = n; this.gm = undefined; if (L.every(([, a]) => a.n === n)) return; this.gm = voteWin(this.votes(n), n);
    L.sort((p, q) => (q[1].rk || 0) - (p[1].rk || 0)); L.forEach(([w, a], i) => { a.n = n; a.rk = a.rd = 0; a.gm = this.gm; a.tm = [0, 1, 1, 0][i % 4]; w.serializeAttachment(a); }); this.send({ t: 'round', n, P: L.map(([, a]) => [a.id, a.tm]), gm: this.gm }, null);
  }
  // 신호 없이 사라진 사람(배터리가 나갔거나 전파가 끊긴 휴대폰)이 멈춘 채 서 있지 않게, 오래 조용한 선을 정리한다. 켜 둔 화면은 1초에 두 번 넘게 소식을 보낸다
  sweep(now){
    if (now - this.swept < 5000) return; this.swept = now; for (const [w, a] of this.list()){ const t = this.heard.get(a.id); if (!t){ this.heard.set(a.id, now); continue; } if (now - t < (a.aw ? AWAY : QUIET)) continue; a.left = true; try { w.serializeAttachment(a); w.close(4002, 'quiet'); } catch (e){} this.bye(a, w); }
  }
  // 한 사람이 1초에 보낼 수 있는 양을 종류별로 막는다
  ok(id, kind, max, ms = 1000){
    const k = id + kind, now = Date.now(), q = this.rate.get(k); if (!q || now - q.t > ms){ this.rate.set(k, { t: now, n: 1 }); return true; }
    return ++q.n <= max;
  }
  async webSocketMessage(ws, msg){
    if (typeof msg !== 'string' || msg.length > 2000) return;
    let m; try { m = JSON.parse(msg); } catch (e){ return; }
    const a = ws.deserializeAttachment(); if (!a || !a.id || !m || typeof m.t !== 'string') return;
    const at = Date.now(); this.heard.set(a.id, at); this.sweep(at); if (a.left || !this.ok(a.id, '*', 90)) return; this.md = a.md; this.k = a.room || ''; const arena = a.md === 'arena'; if (arena) this.turn();
    m.id = a.id; const save = () => ws.serializeAttachment(a), has = sku => !SKU.has(sku) || (a.it || []).includes(sku), tell = o => { try { ws.send(JSON.stringify(o)); } catch (e){} };
    switch (m.t){
      case 's': if (!this.ok(a.id, 's', 24)) return; if (Array.isArray(m.c) && PAINT.has(m.c[1]) && !has(PAINT.get(m.c[1]))) m.c[1] = '#b8301a'; this.last.set(a.id, m); return this.send(m, ws);
      case 'pi': return tell({ t: 'po', c: m.c, now: this.now() });
      case 'chat': { const text = clean(m.m, 120); if (!text || !this.ok(a.id, 'chat', 1, 700)) return; return this.send({ t: 'chat', id: a.id, name: a.name, m: text }, null); }
      case 'dead': return this.dead(ws, a, m);
      case 'outfit': a.o = num(m.o, 0, 7) | 0; a.fit = ''; save(); return this.send({ t: 'outfit', id: a.id, o: a.o }, ws);
      // 유료 꾸미기는 이용권을 확인한 사람 것만 다른 사람에게 보여 준다
      case 'fit': { const f = clean(m.f, 12); if (!has('fit:' + f)) return; a.fit = f; save(); return this.send({ t: 'fit', id: a.id, f }, ws); }
      case 'tag': { const g = clean(m.g, 12); if (!has('tag:' + g)) return; a.tg = g; save(); return this.send({ t: 'tag', id: a.id, g }, ws); }
      // 이름표의 레벨, 총 무늬, 처치 효과
      case 'card': { if (!this.ok(a.id, 'card', 4, 5000)) return; const g = clean(m.gs, 12), k = clean(m.kf, 12); a.lv = num(m.lv, 0, 99) | 0; a.gs = has('gun:' + g) ? g : ''; a.kf = has('kfx:' + k) ? k : ''; a.tt = clean(m.tt, 12); a.cr = num(m.cr, 0, 3) | 0; save(); return this.send({ t: 'card', id: a.id, lv: a.lv, gs: a.gs, kf: a.kf, tt: a.tt, cr: a.cr }, ws); }
      case 'x': return this.play(ws, a, m, arena);
      // 운전하는 사람 화면의 둘레 차: 그 차에 같이 탄 사람에게만 보낸다
      case 'tf': { if (arena || !Array.isArray(m.L) || !this.ok(a.id, 'tf', 9)) return; const s = JSON.stringify({ t: 'tf', id: a.id, T: num(m.T, 0, 1e13), L: m.L.slice(0, 20).filter(Array.isArray).map(r => r.slice(0, 9).map((v, i) => i === 2 ? clean(v, 9) : num(v, -1e6, 1e6))) }); for (const [w, b] of this.list()){ const r = b.id !== a.id && (this.last.get(b.id) || {}).r; if (Array.isArray(r) && r[0] === a.id) try { w.send(s); } catch (e){} } return; }
      case 'em': { const e = clean(m.e, 12); if (!this.ok(a.id, 'em', 2) || !has('emote:' + e)) return; return this.send({ t: 'em', id: a.id, e }, ws); }
      case 'pass': { if (!this.ok(a.id, 'pass', 3, 10000)) return; const d = await verifyPass(this.env, m.p), b = ws.deserializeAttachment(); if (!b) return; b.it = d ? expand(d.i) : []; ws.serializeAttachment(b); return tell({ t: 'sup', ok: !!d }); }
      case 'vote': { if (!arena || inPlay(this.now()) || !this.ok(a.id, 'vote', 8, 6000)) return; a.vt = [this.n + 1, num(m.v, 0, MN - 1) | 0]; save(); return this.send({ t: 'vt', n: this.n + 1, V: this.votes(this.n + 1) }, null); }
      case 'side': a.sd = m.sd === 'cop' && !arena ? 'cop' : ''; save(); return this.send({ t: 'side', id: a.id, sd: a.sd }, ws);
      case 'nab': { if (arena || !this.ok(a.id, 'nab', 1, 8000)) return; const by = this.find(m.by); if (!by || by.sd !== 'cop' || !this.near(a.id, by.id, 12)) return; return this.send({ t: 'nab', id: a.id, name: a.name, by: by.id, byName: by.name, st: num(m.st, 1, 5) | 0 }, null); }
      case 'away': a.aw = m.v ? 1 : 0; save(); this.host(); return;
      case 'hit': return this.hit(ws, a, m, arena);
      case 'wash': return this.wash(a, m);
      case 'ht': return arena ? undefined : this.heat(a, m);
      case 'lg': return arena ? undefined : this.legend(a, m);
      case 'loot': if (arena || !this.ok(a.id, 'loot', 1, 20000)) return; return this.send({ t: 'loot', id: a.id, name: a.name, v: num(m.v, 0, 20000) | 0, x: num(m.x, -1e5, 1e5), z: num(m.z, -1e5, 1e5) }, ws);
      // 아래는 방장이 봇을 움직일 때만 받는다
      // 보급 상자: 먼저 연 사람 한 명만 알린다
      case 'drop': { if (arena || !this.ok(a.id, 'drop', 2, 20000)) return; const n = num(m.n, 0, 1e9) | 0, k = clean(m.k, 12), q = n + ':' + k; if (this.drops.has(q) || Math.abs(n - Math.floor(this.now() / 300e3)) > 1) return; if (this.drops.size > 20) this.drops.clear(); this.drops.add(q); return this.send({ t: 'drop', id: a.id, n, k }, ws); }
      case 'bs': if (!arena || a.id !== this.host() || !Array.isArray(m.b) || !this.ok(a.id, 'bs', 14)) return; return this.send({ t: 'bs', b: m.b.slice(0, 10), T: Number.isFinite(m.T) ? m.T : undefined }, ws);
      // 마지막 한 명: 방장이 센 점수와 순위. [번호, 점수, 이번 라운드 순위]
      case 'pt': { if (!arena || a.id !== this.host() || !Array.isArray(m.L) || !this.ok(a.id, 'pt', 12, 3000)) return; return this.send({ t: 'pt', n: num(m.n, 0, 1e9) | 0, w: num(m.w, 0, 3) | 0, L: m.L.slice(0, 22).filter(Array.isArray).map(q => [clean(q[0], 8), num(q[1], 0, 999) | 0, num(q[2], 0, 22) | 0]) }, ws); }
      case 'bdead': { if (!arena || a.id !== this.host() || !isBot(m.b)) return; const w = !isBot(m.by) && this.sock(m.by); let rk = 0, byName = ''; if (w){ const [s, b] = w; if (inPlay(this.now())){ b.rk = (b.rk || 0) + 1; s.serializeAttachment(b); } rk = b.rk; byName = b.name; } return this.send({ t: 'dead', id: m.b, name: '', by: w || isBot(m.by) ? m.by : null, byName, k: 0, rk, rd: num(m.rd, 0, 999) | 0 }, null); }
    }
    if (m.t === 'shot' && m.tc && !has('tracer:' + clean(m.tc, 12))) delete m.tc;
    if (['shot', 'rocket', 'gren', 'horn', 'ping', 'pk'].includes(m.t) && this.ok(a.id, m.t, m.t === 'shot' ? 30 : 4)){ if (m.as !== undefined && !(arena && isBot(m.as) && a.id === this.host())) delete m.as; return this.send(m, ws); }
  }
  sock(id){ return this.list().find(([, b]) => b.id === id) || null; }
  find(id){ const q = this.sock(id); return q ? q[1] : null; }
  near(p, q, d){ const a = this.last.get(p), b = this.last.get(q); return !!a && !!b && Array.isArray(a.p) && Array.isArray(b.p) && Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) < d; }
  // 놀이 알림: 정해 둔 종류와 칸만, 짧게, 정해 둔 횟수까지만 전한다. 거래와 부활은 가까이 있는 사람에게만 간다
  play(ws, a, m, arena){
    const k = clean(m.k, 3), L = XK[k]; if (!L || arena || !this.ok(a.id, 'x' + k, L[0], L[1])) return; const out = { t: 'x', k, id: a.id, name: a.name }; for (const f of XF) if (m[f] !== undefined){ const v = xval(m[f]); if (v !== undefined) out[f] = v; }
    if (m.to !== undefined){ const q = this.sock(m.to); if (!q || q[0] === ws || (L[2] && !this.near(a.id, m.to, L[2]))) return; out.to = q[1].id; try { q[0].send(JSON.stringify(out)); } catch (e){} return; }
    if (['tr', 'rc', 'rv', 'bo', 'ch'].includes(k)) return; if (k === 'fl'){ const i = num(m.i, 0, 7) | 0, c = num(m.c, 0, 3) | 0; if (!c || c !== a.cr) return; this.fl[i] = [c, this.now()]; out.i = i; out.c = c; } return this.send(out, ws);
  }
  // 맞았다는 신고는 거리, 피해량, 횟수, 안전지대, 같은 편인지를 확인한 것만 전한다
  hit(ws, a, m, arena){
    const bot = arena && isBot(m.as) && a.id === this.host(); if (!this.ok(a.id, bot ? 'bhit' : 'hit', bot ? 60 : 24)) return; const mode = this.mode(), dmg = num(m.dmg, 0, bot ? 60 : mode === 'snow' ? 50 : 160), out = { t: 'hit', id: bot ? m.as : a.id, to: m.to, dmg, head: m.head ? 1 : 0, w: clean(m.w, 12) };
    // 맞은 사람(봇이면 방장)에게만 보낸다
    const give = q => { if (q && q[0] !== ws) try { q[0].send(JSON.stringify(out)); } catch (e){} }; if (arena && isBot(m.to)) return give(this.sock(this.host()));
    const to = this.last.get(m.to), q = this.sock(m.to); if (!to || !q || ((to.f | 0) & 8)) return; const b = q[1];
    if (!bot){ if (!this.near(a.id, m.to, 460)) return; if (arena && (mode === 'coop' || (teamy(mode) && a.tm === b.tm))) return; } return give(q);
  }
  dead(ws, a, m){
    if (!this.ok(a.id, 'dead', 1, 1500)) return; const arena = a.md === 'arena', mode = this.mode(), play = inPlay(this.now()), q = m.by && m.by !== a.id && !isBot(m.by) ? this.sock(m.by) : null; let k = 0, rk = 0, byName = '';
    if (arena && play){ a.rd = (a.rd || 0) + 1; ws.serializeAttachment(a); }
    if (q){ const [s, b] = q; b.k = (b.k || 0) + 1; if (arena && play && mode !== 'coop' && !(teamy(mode) && a.tm === b.tm)) b.rk = (b.rk || 0) + 1; s.serializeAttachment(b); k = b.k; rk = b.rk || 0; byName = b.name; }
    return this.send({ t: 'dead', id: a.id, name: a.name, by: byName || (arena && isBot(m.by)) ? m.by : null, byName, k, rk, rd: a.rd || 0 }, null);
  }
  // 기록판: 한 번에 넣을 수 있는 돈과 간격을 넘으면 받지 않는다
  async wash(a, m){
    if (!COUNTRY.has(m.k) || !this.ok(a.id, 'wash', 1, 60000)) return; const v = Math.round(Number(m.v)); if (!(v >= 100 && v <= 400000)) return;
    try { await ledger(this.env).fetch('https://ledger/top', { method: 'POST', body: JSON.stringify({ k: m.k, n: a.name, v }) }); } catch (e){}
  }
  webSocketClose(ws, code){ this.gone(ws, code); try { ws.close(code === 1000 || (code >= 3000 && code < 5000) ? code : 1000); } catch (e){} }
  webSocketError(ws){ this.gone(ws, 1006); }
  // 스스로 나갔으면(1000, 1001) 바로 알리고, 신호가 끊긴 것이면 잠깐 기다린다. 방장 일은 그사이 다음 사람이 맡는다
  gone(ws, code){
    const a = ws.deserializeAttachment(); if (!a || !a.id || a.left) return; a.left = true; try { ws.serializeAttachment(a); } catch (e){} this.k = a.room || ''; this.md = a.md;
    if (a.sid && code !== 1000 && code !== 1001){ this.wait.set(a.sid, { a, tm: setTimeout(() => this.bye(a), GRACE) }); this.host(); return; } this.bye(a, ws);
  }
  bye(a, ws){ this.wait.delete(a.sid); this.k = a.room || ''; this.last.delete(a.id); this.heard.delete(a.id); for (const k of this.rate.keys()) if (k.startsWith(a.id)) this.rate.delete(k); this.send({ t: 'leave', id: a.id }, ws); this.host(); this.report(this.list().filter(([w]) => w !== ws).length); }
  send(m, except){ const s = JSON.stringify(m); for (const w of this.ctx.getWebSockets()){ if (w === except) continue; try { w.send(s); } catch (e){} } }
}

export const ledger = env => env.LEDGER.get(env.LEDGER.idFromName('main'), { locationHint: NEAR });
const rooms = async env => (await ledger(env).fetch('https://ledger/rooms')).json().catch(() => ({}));
// 이름 앞의 n1은 방을 새 자리에 다시 두려고 붙인 것이다. 친구 방은 아시아 밖에서 열면 연 사람 가까이에 둔다
const room = (env, md, key, far) => env.ROOMS.get(env.ROOMS.idFromName('n1:' + md + ':' + key), far ? {} : { locationHint: NEAR });

// 두 번째 주소: MIRROR에 적은 사이트(GitHub Pages)의 최신 판을 그대로 보여 준다. 순위가 날마다 바뀌어도 다시 올릴 필요가 없다.
// 그 사이트가 답하지 않으면 함께 올려 둔 화면으로 대신한다
const PASS = ['accept', 'if-none-match', 'if-modified-since', 'range'], DROP = ['x-github-request-id', 'x-served-by', 'x-cache', 'x-cache-hits', 'x-timer', 'x-fastly-request-id', 'x-origin-cache', 'x-proxy-cache', 'via'];
export async function mirror(req, env, url){
  const base = String(env.MIRROR || '').replace(/\/+$/, ''); if (!base || (req.method !== 'GET' && req.method !== 'HEAD')) return null;
  try {
    const h = new Headers(); for (const k of PASS) if (req.headers.get(k)) h.set(k, req.headers.get(k));
    const r = await fetch(base + url.pathname, { method: req.method, headers: h, redirect: 'manual', cf: { cacheTtl: 60, cacheEverything: true } });
    if (r.status >= 300 && r.status < 400 && r.status !== 304){ const to = new URL(r.headers.get('location') || '/', base + '/').href.replace(/^http:/, base.startsWith('https:') ? 'https:' : 'http:'); return to.startsWith(base) ? Response.redirect(url.origin + (to.slice(base.length) || '/') + url.search, 302) : null; }
    if (r.status >= 500) return null;
    const out = new Response(r.body, r); for (const k of DROP) out.headers.delete(k); return out;
  } catch (e){ return null; }
}

export default {
  async fetch(req, env, ctx){
    const url = new URL(req.url), p = url.pathname, q = url.searchParams, md = q.get('m') === 'arena' ? 'arena' : 'city';
    if (p === '/ws'){
      const code = clean(q.get('r'), 6).toUpperCase(), key = /^[A-Z0-9]{4,6}$/.test(code) ? 'r-' + code : String(num(parseInt(q.get('ch') || '1', 10) || 1, 1, PUBLIC[md]));
      const u = new URL(req.url); u.searchParams.set('m', md); u.searchParams.set('k', md + ':' + key); return room(env, md, key, key.startsWith('r-') && !['AS', 'OC', undefined].includes(req.cf && req.cf.continent)).fetch(new Request(u, req));
    }
    // 채널마다 몇 명인지 (예전 화면은 도시 채널 다섯 개의 숫자만 읽는다)
    if (p === '/api/count'){ const R = await rooms(env); return json([1, 2, 3, 4, 5].map(ch => R['city:' + ch] || 0)); }
    if (p === '/api/online'){ const R = await rooms(env), out = { city: [], arena: [], n: 0 }; for (const m of ['city', 'arena']) for (let ch = 1; ch <= PUBLIC[m]; ch++){ const n = R[m + ':' + ch] || 0; out[m].push(n); out.n += n; } return json(out); }
    // 바로 시작: 사람이 가장 많으면서 자리가 남은 방으로 보낸다
    if (p === '/api/quick'){ const R = await rooms(env); let best = 1, bn = -1; for (let ch = 1; ch <= PUBLIC[md]; ch++){ const n = R[md + ':' + ch] || 0; if (n < MAX[md] - 1 && n > bn){ bn = n; best = ch; } } return json({ ch: best, n: Math.max(0, bn) }); }
    if (p === '/api/top') return ledger(env).fetch('https://ledger/top');
    if (p === '/api/metric' && req.method === 'POST'){ const b = await req.text(); if (b.length > 200) return json({ ok: false }, 413); return ledger(env).fetch('https://ledger/metric', { method: 'POST', body: b }); }
    if (p === '/stats') return statsPage(await (await ledger(env).fetch('https://ledger/metric')).json());
    if (p.startsWith('/api/pay/')) return payRoute(req, env, p.slice(9), ctx);
    if (p === '/pay') return payPage(env, q.get('sku'), q.get('lang'));
    if (p === '/pay/ok' || p === '/pay/fail') return payDone(p === '/pay/ok', q.get('lang'));
    if (p === '/terms') return termsPage(env, q.get('lang'));
    return (await mirror(req, env, url)) || env.ASSETS.fetch(req);
  }
};
