// Street Heat 멀티플레이 서버: 채널마다 Durable Object 하나, 웹소켓으로 위치·총격·채팅을 중계
const MAX = 16;
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
export class Room {
  constructor(ctx, env){ this.ctx = ctx; this.env = env; this.last = new Map(); this.chatT = new Map(); }
  async fetch(req){
    if (new URL(req.url).pathname.endsWith('/count')) return new Response(JSON.stringify({ n: this.ctx.getWebSockets().length }), { headers: { 'content-type': 'application/json' } });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
    const url = new URL(req.url), pair = new WebSocketPair(), [client, server] = Object.values(pair);
    const others = this.ctx.getWebSockets();
    this.ctx.acceptWebSocket(server);
    if (others.length >= MAX){ server.send(JSON.stringify({ t: 'full' })); server.close(4000, 'full'); return new Response(null, { status: 101, webSocket: client }); }
    const id = crypto.randomUUID().slice(0, 8), name = clean(url.searchParams.get('name'), 12) || '플레이어', o = Math.max(0, Math.min(7, parseInt(url.searchParams.get('o') || '0', 10) || 0));
    server.serializeAttachment({ id, name, o, k: 0 });
    const players = [];
    for (const w of others){ const a = w.deserializeAttachment(); if (a && a.id) players.push({ id: a.id, name: a.name, o: a.o, k: a.k || 0, s: this.last.get(a.id) || null }); }
    server.send(JSON.stringify({ t: 'welcome', id, name, players }));
    this.send({ t: 'join', id, name, o, k: 0 }, server);
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, msg){
    if (typeof msg !== 'string' || msg.length > 2000) return;
    let m; try { m = JSON.parse(msg); } catch (e){ return; }
    const a = ws.deserializeAttachment(); if (!a || !a.id || !m || typeof m.t !== 'string') return;
    m.id = a.id;
    if (m.t === 's'){ this.last.set(a.id, m); return this.send(m, ws); }
    if (m.t === 'pi'){ try { ws.send(JSON.stringify({ t: 'po', c: m.c })); } catch (e){} return; }
    if (m.t === 'chat'){ const text = clean(m.m, 120), now = Date.now(); if (!text || now - (this.chatT.get(a.id) || 0) < 700) return; this.chatT.set(a.id, now); return this.send({ t: 'chat', id: a.id, name: a.name, m: text }, null); }
    if (m.t === 'dead'){
      let k = 0, byName = '';
      if (m.by){ for (const w of this.ctx.getWebSockets()){ const b = w.deserializeAttachment(); if (b && b.id === m.by && b.id !== a.id){ b.k = (b.k || 0) + 1; k = b.k; byName = b.name; w.serializeAttachment(b); } } }
      return this.send({ t: 'dead', id: a.id, name: a.name, by: byName ? m.by : null, byName, k }, null);
    }
    if (m.t === 'outfit'){ a.o = Math.max(0, Math.min(7, m.o | 0)); ws.serializeAttachment(a); return this.send({ t: 'outfit', id: a.id, o: a.o }, ws); }
    if (['shot', 'hit', 'rocket', 'gren', 'horn', 'ping'].includes(m.t)) return this.send(m, ws);
  }
  webSocketClose(ws){ this.gone(ws); }
  webSocketError(ws){ this.gone(ws); }
  gone(ws){ const a = ws.deserializeAttachment(); if (a && a.id && !a.left){ a.left = true; try { ws.serializeAttachment(a); } catch (e){} this.last.delete(a.id); this.send({ t: 'leave', id: a.id }, ws); } }
  send(m, except){ const s = JSON.stringify(m); for (const w of this.ctx.getWebSockets()){ if (w === except) continue; try { w.send(s); } catch (e){} } }
}
export default {
  async fetch(req, env){
    const url = new URL(req.url);
    if (url.pathname === '/api/count'){
      const out = []; for (let ch = 1; ch <= 5; ch++){ try { const r = await env.ROOMS.get(env.ROOMS.idFromName('ch' + ch)).fetch('https://room/count'); out.push((await r.json()).n | 0); } catch (e){ out.push(0); } }
      return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
    }
    if (url.pathname === '/ws'){
      const ch = Math.max(1, Math.min(9, parseInt(url.searchParams.get('ch') || '1', 10) || 1));
      return env.ROOMS.get(env.ROOMS.idFromName('ch' + ch)).fetch(req);
    }
    return env.ASSETS.fetch(req);
  }
};
