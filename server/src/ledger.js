// 오래 남는 기록: 나라별 최고 기록, 재미 지표(날짜별 합계만), 이용권 서명에 쓰는 비밀 값
const json = o => new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
const day = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

export class Ledger {
  constructor(ctx){ this.ctx = ctx; }
  async fetch(req){
    const p = new URL(req.url).pathname, S = this.ctx.storage;
    if (p === '/top'){
      const T = (await S.get('top')) || {}; if (req.method !== 'POST') return json(T);
      const { k, n, v } = await req.json(), L = (T[k] || []).filter(r => r.n !== clean(n, 12) || r.v > v); if (!L.some(r => r.n === clean(n, 12))) L.push({ n: clean(n, 12), v }); T[k] = L.sort((a, b) => b.v - a.v).slice(0, 5); await S.put('top', T); return json({ ok: true });
    }
    if (p === '/metric'){
      const M = (await S.get('metric')) || {}; if (req.method !== 'POST') return json(M);
      let m; try { m = await req.json(); } catch (e){ return json({ ok: false }); } const d = (M[day()] = M[day()] || { n: 0, act: 0, left: 0, down: 0, back: 0 }), c = (v, hi) => Math.max(0, Math.min(hi, Math.round(Number(v) || 0)));
      d.n++; d.act += c(m.act, 1); d.left += c(m.left, 1); const dn = c(m.down, 99); d.down += dn; d.back += Math.min(dn, c(m.back, 99)); const keys = Object.keys(M).sort(); while (keys.length > 90) delete M[keys.shift()]; await S.put('metric', M); return json({ ok: true });
    }
    // 이용권 번호마다 새로 연 기기 수
    if (p === '/seat' && req.method === 'POST'){ const k = 'seat:' + clean((await req.json()).h, 24), now = Date.now(); let q = await S.get(k); if (!q || now - q.t > 365 * 86400e3) q = { n: 0, t: now }; if (q.n >= 10) return json({ ok: false }); q.n++; await S.put(k, q); return json({ ok: true }); }
    // 서명용 비밀 값은 처음 쓸 때 만들어 서버 안에만 둔다
    if (p === '/secret'){ let s = await S.get('secret'); if (!s){ s = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))); await S.put('secret', s); } return new Response(s); }
    return new Response('not found', { status: 404 });
  }
}
