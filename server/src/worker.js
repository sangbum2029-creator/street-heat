// Street Heat 서버: 채널마다 Durable Object 하나로 위치, 총격, 채팅을 이어 주고, 기록판과 이용권 확인을 맡는다
import { payRoute, verifyPass } from './pay.js';
import { termsPage, statsPage } from './pages.js';
export { Ledger } from './ledger.js';

const MAX = 16;
export const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Number(v) || 0));
// 서버에서 꾸미기를 확인할 때 쓰는 목록: 서포터 묶음에만 있는 옷
const PAID_FIT = new Set(['neon', 'gold', 'astro', 'chef']);
const COUNTRY = new Set(['us', 'mx', 'pe', 'br', 'uk', 'eu', 'it', 'ru', 'cn', 'jp', 'in', 'eg', 'ke', 'au', 'isl', 'aq', 'home']);

export class Room {
  constructor(ctx, env){ this.ctx = ctx; this.env = env; this.last = new Map(); this.rate = new Map(); }
  async fetch(req){
    const url = new URL(req.url);
    if (url.pathname.endsWith('/count')) return json({ n: this.ctx.getWebSockets().length });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
    const pair = new WebSocketPair(), [client, server] = Object.values(pair), others = this.ctx.getWebSockets();
    this.ctx.acceptWebSocket(server);
    if (others.length >= MAX){ server.send(JSON.stringify({ t: 'full' })); server.close(4000, 'full'); return new Response(null, { status: 101, webSocket: client }); }
    const id = crypto.randomUUID().slice(0, 8), name = clean(url.searchParams.get('name'), 12) || '플레이어', o = num(url.searchParams.get('o'), 0, 7) | 0;
    server.serializeAttachment({ id, name, o, k: 0, sd: '', sup: 0, fit: '' });
    const players = [];
    for (const w of others){ const a = w.deserializeAttachment(); if (a && a.id) players.push({ id: a.id, name: a.name, o: a.o, k: a.k || 0, sd: a.sd || '', fit: a.fit || '', s: this.last.get(a.id) || null }); }
    server.send(JSON.stringify({ t: 'welcome', id, name, players }));
    this.send({ t: 'join', id, name, o, k: 0 }, server);
    return new Response(null, { status: 101, webSocket: client });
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
    if (!this.ok(a.id, '*', 60)) return;
    m.id = a.id;
    switch (m.t){
      case 's': if (!this.ok(a.id, 's', 20)) return; this.last.set(a.id, m); return this.send(m, ws);
      case 'pi': try { ws.send(JSON.stringify({ t: 'po', c: m.c })); } catch (e){} return;
      case 'chat': { const text = clean(m.m, 120); if (!text || !this.ok(a.id, 'chat', 1, 700)) return; return this.send({ t: 'chat', id: a.id, name: a.name, m: text }, null); }
      case 'dead': return this.dead(a, m);
      case 'outfit': a.o = num(m.o, 0, 7) | 0; a.fit = ''; ws.serializeAttachment(a); return this.send({ t: 'outfit', id: a.id, o: a.o }, ws);
      case 'fit': { const f = clean(m.f, 12); if (PAID_FIT.has(f) && !a.sup) return; a.fit = f; ws.serializeAttachment(a); return this.send({ t: 'fit', id: a.id, f }, ws); }
      // 이용권은 주소에 붙이지 않고 연결된 뒤에 한 번 보내 확인한다
      case 'pass': { if (!this.ok(a.id, 'pass', 2, 10000)) return; const ok = !!(await verifyPass(this.env, m.p)), b = ws.deserializeAttachment(); b.sup = ok ? 1 : 0; ws.serializeAttachment(b); try { ws.send(JSON.stringify({ t: 'sup', ok })); } catch (e){} return; }
      case 'side': a.sd = m.sd === 'cop' ? 'cop' : ''; ws.serializeAttachment(a); return this.send({ t: 'side', id: a.id, sd: a.sd }, ws);
      case 'nab': { if (!this.ok(a.id, 'nab', 1, 8000)) return; const by = this.find(m.by); if (!by || by.sd !== 'cop' || !this.near(a.id, by.id, 12)) return; return this.send({ t: 'nab', id: a.id, name: a.name, by: by.id, byName: by.name, st: num(m.st, 1, 5) | 0 }, null); }
      // 맞았다는 신고는 거리, 피해량, 횟수, 안전지대를 확인한 것만 전한다
      case 'hit': { if (!this.ok(a.id, 'hit', 24)) return; const to = this.last.get(m.to); if (!to || ((to.f | 0) & 8) || !this.near(a.id, m.to, 460)) return; return this.send({ t: 'hit', id: a.id, to: m.to, dmg: num(m.dmg, 0, 160), head: m.head ? 1 : 0, w: clean(m.w, 12) }, ws); }
      case 'wash': return this.wash(a, m);
    }
    if (['shot', 'rocket', 'gren', 'horn', 'ping'].includes(m.t) && this.ok(a.id, m.t, m.t === 'shot' ? 30 : 4)) return this.send(m, ws);
  }
  find(id){ for (const w of this.ctx.getWebSockets()){ const b = w.deserializeAttachment(); if (b && b.id === id) return b; } return null; }
  near(p, q, d){ const a = this.last.get(p), b = this.last.get(q); return !!a && !!b && Array.isArray(a.p) && Array.isArray(b.p) && Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) < d; }
  dead(a, m){
    let k = 0, byName = ''; if (!this.ok(a.id, 'dead', 1, 2000)) return;
    if (m.by) for (const w of this.ctx.getWebSockets()){ const b = w.deserializeAttachment(); if (b && b.id === m.by && b.id !== a.id){ b.k = (b.k || 0) + 1; k = b.k; byName = b.name; w.serializeAttachment(b); } }
    return this.send({ t: 'dead', id: a.id, name: a.name, by: byName ? m.by : null, byName, k }, null);
  }
  // 기록판: 한 번에 넣을 수 있는 돈과 간격을 넘으면 받지 않는다
  async wash(a, m){
    if (!COUNTRY.has(m.k) || !this.ok(a.id, 'wash', 1, 60000)) return; const v = Math.round(Number(m.v)); if (!(v >= 100 && v <= 130000)) return;
    try { await ledger(this.env).fetch('https://ledger/top', { method: 'POST', body: JSON.stringify({ k: m.k, n: a.name, v }) }); } catch (e){}
  }
  webSocketClose(ws){ this.gone(ws); }
  webSocketError(ws){ this.gone(ws); }
  gone(ws){ const a = ws.deserializeAttachment(); if (a && a.id && !a.left){ a.left = true; try { ws.serializeAttachment(a); } catch (e){} this.last.delete(a.id); for (const k of this.rate.keys()) if (k.startsWith(a.id)) this.rate.delete(k); this.send({ t: 'leave', id: a.id }, ws); } }
  send(m, except){ const s = JSON.stringify(m); for (const w of this.ctx.getWebSockets()){ if (w === except) continue; try { w.send(s); } catch (e){} } }
}

export const ledger = env => env.LEDGER.get(env.LEDGER.idFromName('main'));

// 두 번째 주소: MIRROR에 적은 사이트(GitHub Pages)의 최신 판을 그대로 보여 준다. 순위가 날마다 바뀌어도 다시 올릴 필요가 없다.
// 그 사이트가 답하지 않으면 함께 올려 둔 화면으로 대신한다
const PASS = ['accept', 'if-none-match', 'if-modified-since', 'range'], DROP = ['x-github-request-id', 'x-served-by', 'x-cache', 'x-cache-hits', 'x-timer', 'x-fastly-request-id', 'x-origin-cache', 'x-proxy-cache', 'via'];
export async function mirror(req, env, url){
  const base = String(env.MIRROR || '').replace(/\/+$/, ''); if (!base || (req.method !== 'GET' && req.method !== 'HEAD')) return null;
  try {
    const h = new Headers(); for (const k of PASS) if (req.headers.get(k)) h.set(k, req.headers.get(k));
    const r = await fetch(base + url.pathname, { method: req.method, headers: h, redirect: 'manual', cf: { cacheTtl: 60, cacheEverything: true } });
    if (r.status >= 300 && r.status < 400 && r.status !== 304){ const to = new URL(r.headers.get('location') || '/', base + '/').href.replace(/^http:/, base.startsWith('https:') ? 'https:' : 'http:'); return to.startsWith(base) ? Response.redirect(url.origin + (to.slice(base.length) || '/') + url.search, 302) : null; }
    if (!r.ok && r.status !== 304) return null;
    const out = new Response(r.body, r); for (const k of DROP) out.headers.delete(k); return out;
  } catch (e){ return null; }
}

export default {
  async fetch(req, env){
    const url = new URL(req.url), p = url.pathname;
    if (p === '/api/count'){
      const out = []; for (let ch = 1; ch <= 5; ch++){ try { const r = await env.ROOMS.get(env.ROOMS.idFromName('ch' + ch)).fetch('https://room/count'); out.push((await r.json()).n | 0); } catch (e){ out.push(0); } }
      return json(out);
    }
    if (p === '/ws'){
      const ch = num(parseInt(url.searchParams.get('ch') || '1', 10) || 1, 1, 9);
      return env.ROOMS.get(env.ROOMS.idFromName('ch' + ch)).fetch(req);
    }
    if (p === '/api/top') return ledger(env).fetch('https://ledger/top');
    if (p === '/api/metric' && req.method === 'POST'){ const b = await req.text(); if (b.length > 200) return json({ ok: false }, 413); return ledger(env).fetch('https://ledger/metric', { method: 'POST', body: b }); }
    if (p === '/stats') return statsPage(await (await ledger(env).fetch('https://ledger/metric')).json());
    if (p.startsWith('/api/pay/')) return payRoute(req, env, p.slice(9));
    if (p === '/terms') return termsPage(env, url.searchParams.get('lang'));
    return (await mirror(req, env, url)) || env.ASSETS.fetch(req);
  }
};
