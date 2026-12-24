// 오래 남는 기록: 나라별 최고 기록, 재미 지표(날짜별 합계만), 방마다 접속자 수, 주문과 산 물건, 서명에 쓰는 비밀 값
import { expand } from './pay.js';
const json = o => new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
const day = (n = 0) => new Date(Date.now() + 9 * 3600e3 + n * 864e5).toISOString().slice(0, 10), month = t => new Date(t + 9 * 3600e3).toISOString().slice(0, 7);
const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', newCode = () => [...crypto.getRandomValues(new Uint8Array(12))].map(v => ABC[v & 31]).join('');

export class Ledger {
  constructor(ctx){ this.ctx = ctx; }
  hot(h){ return Object.fromEntries(Object.entries(h).filter(e => e[1] >= 1).map(([k, v]) => [k, Math.round(v)])); }
  async fetch(req){
    const p = new URL(req.url).pathname, S = this.ctx.storage;
    if (p.startsWith('/pay/') && req.method === 'POST') return json(await this.pay(p.slice(5), await req.json(), S));
    if (p === '/top'){
      const T = (await S.get('top')) || {}; if (req.method !== 'POST') return json(T);
      const { k, n, v } = await req.json(), L = (T[k] || []).filter(r => r.n !== clean(n, 12) || r.v > v); if (!L.some(r => r.n === clean(n, 12))) L.push({ n: clean(n, 12), v }); T[k] = L.sort((a, b) => b.v - a.v).slice(0, 5); await S.put('top', T); return json({ ok: true });
    }
    if (p === '/metric'){
      const M = (await S.get('metric')) || {}; if (req.method !== 'POST') return json(M);
      let m; try { m = await req.json(); } catch (e){ return json({ ok: false }); } const d = (M[day()] = M[day()] || { n: 0, act: 0, left: 0, down: 0, back: 0 }), c = (v, hi) => Math.max(0, Math.min(hi, Math.round(Number(v) || 0)));
      d.n++; d.act += c(m.act, 1); d.left += c(m.left, 1); const dn = c(m.down, 99); d.down += dn; d.back += Math.min(dn, c(m.back, 99)); const keys = Object.keys(M).sort(); while (keys.length > 90) delete M[keys.shift()]; await S.put('metric', M); return json({ ok: true });
    }
    // 나라별 Heat: 모두가 함께 올리고 1초에 0.09씩 식는다. 자주 바뀌는 값이라 30초에 한 번만 저장한다
    if (p === '/heat'){
      const now = Date.now(), H = this.heat = this.heat || (await S.get('heat')) || { t: now, h: {} }, c = (now - H.t) * .00009; H.t = now; for (const k in H.h) if ((H.h[k] -= c) <= 0) delete H.h[k]; if (req.method !== 'POST') return json(this.hot(H.h));
      const d = await req.json(); for (const k in d) H.h[k] = Math.min(80, (H.h[k] || 0) + Math.max(0, +d[k] || 0)); if (now - (this.hs || 0) > 30000){ this.hs = now; await S.put('heat', H); } return json(this.hot(H.h));
    }
    // 어제의 전설: 나라마다 그날 가장 크게 달아난 기록 하나. 오늘 것은 내일 보여 준다
    if (p === '/legend'){
      if (req.method !== 'POST') return json((await S.get('lg:' + day(-1))) || {}); const { k, r } = await req.json(), D = 'lg:' + day(), L = (await S.get(D)) || {}; if (L[k] && L[k].sc >= r.sc) return json({ ok: false }); const first = !Object.keys(L).length; L[k] = { ...r, d: day() }; await S.put(D, L); if (first) await S.delete([2, 3, 4, 5].map(n => 'lg:' + day(-n))); return json({ ok: true });
    }
    // 방마다 몇 명인지: 들어오고 나갈 때 방이 알려 준다. 여섯 시간 넘게 소식이 없는 방은 지운다
    if (p === '/rooms'){
      const m = req.method === 'POST' ? await req.json() : null, R = (await S.get('rooms')) || {}, now = Date.now(); if (!m){ const o = {}; for (const k in R) if (R[k][0] > 0 && now - R[k][1] < 6 * 3600e3) o[k] = R[k][0]; return json(o); }
      // 한꺼번에 나가면 소식의 순서가 바뀔 수 있어서, 방에서 매긴 번호(q)가 더 늦은 것만 받는다
      const was = R[m.k]; if (was && was[2] > m.q) return json({ ok: true }); R[m.k] = [m.n, now, m.q]; for (const q in R) if (now - R[q][1] > 6 * 3600e3) delete R[q]; await S.put('rooms', R); return json({ ok: true });
    }
    // 서명용 비밀 값은 처음 쓸 때 만들어 서버 안에만 둔다
    if (p === '/secret'){ let s = await S.get('secret'); if (!s){ s = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))); await S.put('secret', s); } return new Response(s); }
    return new Response('not found', { status: 404 });
  }
  // ---------- 주문과 지갑 ----------
  // w:지갑 지문 → 계정, a:계정 → 주문 목록과 옮기기 번호, o:주문 번호 → 주문, c:옮기기 번호 → 계정
  // 한 번에 하나씩만 처리되므로 같은 주문을 두 번 승인하거나 두 번 돌려주지 않는다
  async acct(S, w, make){ const l = await S.get('w:' + w); if (l) return [l.a, await S.get('a:' + l.a)]; if (!make) return [null, null]; const code = newCode(), A = { code, keys: {}, orders: [], dev: 1, t: Date.now() }; await S.put({ ['w:' + w]: { a: make }, ['a:' + make]: A, ['c:' + code]: make }); return [make, A]; }
  async many(S, ids){ const out = []; for (let i = 0; i < ids.length; i += 100) out.push(...(await S.get(ids.slice(i, i + 100).map(o => 'o:' + o))).values()); return out; }
  // 가진 물건: 돈을 낸 주문과 이용권 번호로 연 묶음. 실제 판매 중에는 연습으로 산 것은 빼고 센다
  own(A, O, live){ return [...new Set([...O.filter(o => o.st === 'paid' && (!live || o.mode === 'live')).map(o => o.sku), ...Object.keys(A.keys || {})])]; }
  async pay(op, b, S){
    const now = Date.now(), no = (why, x) => ({ ok: false, why, ...x });
    if (op === 'mine'){
      const [, A] = await this.acct(S, b.w); if (!A) return { ok: true, items: [], orders: [], code: '' }; const O = await this.many(S, A.orders), items = this.own(A, O, b.live);
      // 결제 서비스에 다시 물어볼 주문: 산 것은 하루에 한 번, 어중간하게 멈춘 것은 1분 뒤에
      const stale = O.filter(o => o.mode !== 'demo' && ['paid', 'wait', 'checking', 'back'].includes(o.st) && now - Math.max(o.ck || 0, o.tc || 0, o.tb || 0, o.t) > (o.st === 'paid' ? 86400e3 : 60000)).slice(0, 3); for (const o of stale){ o.ck = now; await S.put('o:' + o.id, o); }
      const shown = O.filter(o => ['paid', 'wait', 'back', 'refunded'].includes(o.st) && (!b.live || o.mode === 'live')).sort((p, q) => (q.at || q.t) - (p.at || p.t)).slice(0, 60);
      return { ok: true, items, code: items.length ? 'SH' + A.code : '', orders: shown.map(o => ({ id: o.id, sku: o.sku, amt: o.amt, st: o.st, t: o.at || o.t, mode: o.mode, rc: o.rc || '' })), stale: stale.map(o => [o.id, o.amt]) };
    }
    if (op === 'new'){
      const [a, A] = await this.acct(S, b.w, b.code); let O = await this.many(S, A.orders); const have = new Set(expand(this.own(A, O, b.mode === 'live'))); if (b.has.every(k => have.has(k))) return no('own');
      if (b.mode !== 'demo'){ const sum = O.filter(o => o.mode === b.mode && ['paid', 'wait', 'checking'].includes(o.st) && month(o.t) === month(now)).reduce((n, o) => n + o.amt, 0); if (sum + b.amt > b.max) return no('max', { max: b.max }); }
      // 아직 내지 않은 오래된 주문은 지우고 새로 만든다
      const old = O.filter(o => (o.st === 'new' || o.st === 'failed') && now - o.t > 86400e3).slice(0, 100); if (old.length){ await S.delete(old.map(o => 'o:' + o.id)); const gone = new Set(old.map(o => o.id)); A.orders = A.orders.filter(q => !gone.has(q)); } if (A.orders.length > 400) return no('slow');
      A.orders.push(b.o); await S.put({ ['a:' + a]: A, ['o:' + b.o]: { id: b.o, a, sku: b.sku, amt: b.amt, st: 'new', t: now, mode: b.mode } }); return { ok: true, o: b.o, dup: b.has.filter(k => have.has(k)).length };
    }
    if (op === 'peek'){ const o = await S.get('o:' + b.o); return o ? { ok: true, amt: o.amt, st: o.st, mode: o.mode } : no('order'); }
    if (op === 'take'){
      const o = await S.get('o:' + b.o), [a] = await this.acct(S, b.w); if (!o || o.a !== a) return no('order'); if (o.st === 'paid') return { ok: true, done: true, sku: o.sku, rc: o.rc || '' }; if (o.mode !== b.mode || !['new', 'failed', 'checking'].includes(o.st)) return no('order');
      if (o.amt !== b.amt) return no('amount'); if (o.st === 'checking' && now - o.tc < 20000) return no('busy'); o.st = 'checking'; o.tc = now; if (b.pk) o.pk = b.pk; await S.put('o:' + o.id, o); return { ok: true, sku: o.sku, amt: o.amt };
    }
    if (op === 'set'){
      const o = await S.get('o:' + b.o); if (!o) return no('order'); if (o.st === 'refunded') return { ok: true, st: o.st }; o.st = b.st; if (!b.keep) for (const k of ['pk', 'm', 'at', 'rc']) if (b[k] !== undefined) o[k] = b[k]; if (b.st === 'refunded') o.bk = now; await S.put('o:' + o.id, o); return { ok: true, st: o.st, rc: o.rc || '' };
    }
    if (op === 'back'){
      const o = await S.get('o:' + b.o), [a, A] = await this.acct(S, b.w); if (!o || o.a !== a) return no('order'); if (o.st === 'refunded') return no('done'); if (o.st === 'back' && now - o.tb < 20000) return no('busy'); if (o.st !== 'paid' && o.st !== 'back') return no('order'); if (now - (o.at || o.t) > b.days * 86400e3) return no('late');
      if (o.mode !== 'demo' && (await this.many(S, A.orders)).filter(q => q.st === 'refunded' && q.mode === o.mode && now - (q.bk || 0) < 30 * 86400e3).length >= 5) return no('many'); o.st = 'back'; o.tb = now; await S.put('o:' + o.id, o); return { ok: true, pk: o.pk, mode: o.mode };
    }
    // 다른 기기로 옮기기: 두 기기가 같은 계정을 함께 쓴다. 한 계정에 기기는 1년에 열 대까지
    if (op === 'move'){
      const a = await S.get('c:' + b.code); if (!a) return no('code'); const [m, M] = await this.acct(S, b.w); if (m === a) return { ok: true }; const A = await S.get('a:' + a); if (now - (A.dt || A.t) > 365 * 86400e3){ A.dt = now; A.dev = 1; } if (A.dev >= 10) return no('many'); A.dev++;
      if (M){ for (const o of await this.many(S, M.orders)){ o.a = a; await S.put('o:' + o.id, o); A.orders.push(o.id); } A.keys = { ...M.keys, ...A.keys }; await S.delete('a:' + m); await S.put('c:' + M.code, a); }
      await S.put({ ['a:' + a]: A, ['w:' + b.w]: { a } }); return { ok: true };
    }
    if (op === 'key'){ const k = 'k:' + b.h, q = (await S.get(k)) || { n: 0, t: now, a: [] }, [a, A] = await this.acct(S, b.w, b.code); if (!q.a.includes(a)){ if (now - q.t > 365 * 86400e3) Object.assign(q, { n: 0, t: now, a: [] }); if (q.n >= 10) return no('many'); q.n++; q.a.push(a); await S.put(k, q); } (A.keys = A.keys || {})['pack:all'] = 1; await S.put('a:' + a, A); return { ok: true }; }
    return no('op');
  }
}
