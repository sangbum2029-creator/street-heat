// =================== 온라인 둘째: 바로 시작, 친구 방, Claude 안에서 함께하기, 이모트, 이름표, 함께 보는 하늘 ===================
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', cleanCode = s => { const c = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); return c.length >= 4 ? c : ''; };
const ON = { md: 'arena', cnt: null, sky: -1, skyT: 0, heists: 0, emo: false, wait: false };

// ---------- 잘 끊기지 않는 선: 살아 있는지 스스로 살피고, 끊기면 게임에는 알리지 않고 바로 다시 잇는다 ----------
const newKey = n => [...crypto.getRandomValues(new Uint8Array(n))].map(v => 'abcdefghjkmnpqrstuvwxyz23456789'[v % 31]).join(''), WIRES = new Set();
const NET_KEY = newKey(18), NET_PID = newKey(8);   // NET_KEY: 새 서버가 돌아온 사람을 알아보는 열쇠(남에게 알리지 않는다), NET_PID: 옛 서버에서 쓰는 내 번호
class Wire {
  constructor(url, on){ this.url = url; this.on = on; this.live = this.ever = this.shut = false; this.n = 0; this.rtt = 0; this.pt = 0; this.since = performance.now(); WIRES.add(this); this.dial(); this.iv = setInterval(() => this.beat(), 500); }
  dial(){
    clearTimeout(this.tm); if (this.shut || (this.ever && document.hidden)) return; /* 내려 둔 화면은 다시 볼 때 잇는다 */ let ws; this.at = this.heard = performance.now(); try { ws = this.ws = new WebSocket(this.url); } catch (e){ this.ws = null; return this.lost(); }
    ws.onmessage = e => { if (ws !== this.ws) return; this.heard = performance.now(); let m; try { m = JSON.parse(e.data); } catch (er){ return; } if (m.t === 'po' && Number.isFinite(m.c)) this.rtt = Math.round(this.heard - m.c); this.on.msg(m); };
    ws.onclose = () => { if (ws === this.ws) this.lost(); };
  }
  up(){ this.live = this.ever = true; this.n = 0; }
  // 답이 없는 선은 닫힐 때까지 기다리지 않고 버린다. 오래 이어지지 않으면 그때 게임에 알린다
  lost(){ this.drop(); if (this.shut) return; const now = performance.now(); if (this.live){ this.live = false; this.since = now; if (this.on.down) this.on.down(); } if (now - this.since > (this.ever ? 25000 : 9000)) return this.end(); this.tm = setTimeout(() => this.dial(), Math.min(2500, 120 + 380 * this.n++)); }
  drop(code){ const ws = this.ws; this.ws = null; if (ws){ ws.onmessage = ws.onclose = null; try { code ? ws.close(code) : ws.close(); } catch (e){} } }
  end(){ if (this.shut) return; this.close(); if (this.on.end) this.on.end(); }
  close(){ this.shut = true; this.live = false; WIRES.delete(this); clearInterval(this.iv); clearTimeout(this.tm); this.drop(1000); }
  raw(m){ if (this.ws && this.ws.readyState === 1) try { this.ws.send(typeof m === 'string' ? m : JSON.stringify(m)); return true; } catch (e){} return false; }
  beat(){
    const now = performance.now(), ws = this.ws; if (!ws) return; if (ws.readyState > 1) return this.lost(); /* 닫히는 중인 선은 끝까지 기다리지 않는다 */ if (ws.readyState === 0 || !this.live){ if (now - this.at > 7000) this.lost(); return; } if (document.hidden){ this.heard = now; return; }
    if (now - this.pt > (now - this.heard > 1400 ? 1400 : 4000)){ this.pt = now; this.raw({ t: 'pi', c: Math.round(now) }); } if (now - this.heard > 5000) this.lost();
  }
  poke(){ const now = performance.now(); if (!this.ws){ this.n = 0; return this.dial(); } this.pt = 0; this.heard = Math.min(this.heard, now - 2200); this.beat(); }
}
const wiresUp = () => { for (const w of [...WIRES]) w.poke(); if (NET.want && !NET.ws) NET.retryT = 0; };
addEventListener('pagehide', () => { netClose(); NET.retryT = 0; }); addEventListener('online', wiresUp); document.addEventListener('visibilitychange', () => { if (!document.hidden) wiresUp(); });
// 새 서버로 가는 길: WebSocket처럼 생겼지만 끊겨도 같은 사람으로 돌아온다. 끊긴 동안의 채팅과 처치 소식은 모아 두었다가 보낸다
class LiveSock {
  constructor(url){ this.readyState = 0; this.q = []; this.w = new Wire(url + '&s=' + NET_KEY, { msg: m => this.msg(m), down: () => { NET.status = '다시 잇는 중…'; updateNetUI(); }, end: () => { this.readyState = 3; if (this.onclose) this.onclose(); } }); }
  msg(m){ const hi = m.t === 'welcome' || m.t === 'back'; if (m.t === 'full') this.w.close(); if (hi){ this.w.up(); this.readyState = 1; if (this.onopen) this.onopen(); } if (this.onmessage) this.onmessage({ m }); if (hi) for (const s of this.q.splice(0)) this.w.raw(s); }
  send(s){ if (this.w.live) return this.w.raw(s); if (!/^\{"t":"(s|pi|bs|shot|away)"/.test(s) && this.q.length < 40) this.q.push(s); }
  close(){ this.readyState = 3; this.w.close(); }
}
// ---------- 서버 없이 잇기: 같은 방을 연 사람끼리 자기 상태와 최근 일을 서로 보여 준다. 방에 아무도 없으면 혼자서도 돌아간다 ----------
// WebSocket처럼 생겨서 나머지 코드는 어디에 이어졌는지 몰라도 된다. 서버가 하던 일(방장, 편, 점수)은 모두가 같은 규칙으로 각자 계산한다
const ROOM_V = 'v6-', byteLen = s => { let n = s.length; for (let i = 0; i < s.length; i++) if (s.charCodeAt(i) > 127) n += 2; return n; };
class RoomSock {
  constructor(room, name, o){
    this.readyState = 0; this.room = ROOM_V + room.toLowerCase(); /* 규칙이 바뀐 옛 화면과 섞이지 않게 */ this.K = new Map(); this.ev = []; this.sq = 0; this.id = 'me'; this.h = ''; this.arena = room.startsWith('arena'); this.me = { n: name, o, f: '', g: '', d: '', c: [0, '', ''], a: 0, j: Date.now(), r: [arRound(locNow()), 0, 0], m: 0, k: 0 }; this.last = {}; this.vs = ''; this.hw = ''; this.lw = '';
    const go = R => { if (this.shut) return R && R.leave && R.leave(); this.R = R; this.readyState = 1; if (R && ROOM_OPEN.test(this.room)) roomAt(this.room); if (this.onopen) this.onopen(); if (R){ this.un = R.onPeers(c => this.peers(c), () => this.close()); this.put(this.me); } const t0 = Date.now(), wait = () => { if (this.shut) return; const me = R && R.peers().find(p => p.sameTab); if (me) this.id = me.peer; const w = Date.now() - t0; if (!R || (me && w > 900) || w > 6000) this.hello(); else setTimeout(wait, 150); }; setTimeout(wait, 60); this.iv = setInterval(() => this.tick(), 250); };
    // 여러 방으로 나눌 수 없는 곳에서는 모두가 모이는 방 하나를 쓰고, 방 이름이 같은 사람만 본다
    if (!LINK.room || LINK.alone || (LINK.old && LINK.solo && this.arena)) setTimeout(() => go(null), 30); else LINK.room.join(this.room).then(go, e => { if (e && e.sock) return e.full ? this.emit({ t: 'full' }) : this.close(); if (roomGone(e)) return go(null); this.me.x = this.room; go({ presence: p => LINK.room.presence(p), onPeers: (f, e) => LINK.room.onPeers(f, e), peers: () => LINK.room.peers(), leave: () => LINK.room.presence({ x: null, n: null }) }); });
  }
  emit(m){ if (this.onmessage && !this.shut) this.onmessage({ data: JSON.stringify(m) }); }
  put(p){ if (this.R) try { const q = this.R.presence(p); if (q && q.catch) q.catch(() => {}); } catch (e){} }
  score(){ this.me.r = this.me.r.slice(); this.put({ r: this.me.r, k: this.me.k }); }
  hello(){
    if (this.shut || this.said) return; if (LINK.alone) LINK.shift += arRound(locNow()) * AR_ROUND - locNow(); /* 연습은 늘 처음부터 */ if (this.R) this.peers({ joined: this.R.peers(), updated: [], left: [] }); this.said = true; if (this.arena){ let a = 0, b = 0; for (const q of this.K.values()) q.m ? b++ : a++; this.me.m = a > b ? 1 : 0; this.put({ m: this.me.m }); }
    this.emit({ t: 'welcome', id: this.id, name: this.me.n, now: locNow(), md: this.arena ? 'arena' : 'city', host: this.host(), tm: this.me.m, dr: [...this.K.values()].map(q => q.p).filter(Boolean), fl: this.flags(), gm: this.arena ? this.pickOf(arRound(locNow())) : -1, players: [...this.K].map(([id, q]) => ({ id, name: q.n, o: q.o, k: q.k, tm: q.m, rk: q.r[1], rd: q.r[2], sd: q.d, fit: q.f, tg: q.g, lv: q.c[0], gs: q.c[1], kf: q.c[2], tt: q.c[3], cr: q.c[4], s: q.s })) }); this.tally();
  }
  // 다음 판 투표: 저마다 고른 것을 보여 주고, 방장이 시작하기 조금 전에 정한다. 정한 것은 모두가 따라 적어 두어서 방장이 나가도 남는다
  pickOf(n){ const h = this.K.get(this.h), L = [h && h.z, this.me.z, ...[...this.K.values()].map(q => q.z)]; for (const z of L) if (z && z[0] === n) return z[1]; return -1; }
  tally(){ if (!this.arena || !this.said) return; const n = arRound(locNow()) + 1, V = Array(AR_MN).fill(0); for (const v of [this.me.v, ...[...this.K.values()].map(q => q.v)]) if (v && v[0] === n) V[v[1]]++; const k = n + ':' + V; if (k === this.vs) return; this.vs = k; this.emit({ t: 'vt', n, V }); }
  settle(){ const now = locNow(), n = arRound(now) + 1; if (n * AR_ROUND - now > 1500) return; const got = this.pickOf(n); if (got < 0 && this.h === this.id && !(this.me.z && this.me.z[0] === n)){ const V = Array(AR_MN).fill(0); for (const v of [this.me.v, ...[...this.K.values()].map(q => q.v)]) if (v && v[0] === n) V[v[1]]++; this.me.z = [n, voteWin(V, n)]; this.put({ z: this.me.z }); } else if (got >= 0 && !(this.me.z && this.me.z[0] === n)){ this.me.z = [n, got]; this.put({ z: this.me.z }); } }
  // 깃발: 저마다 자기가 꽂은 것을 보여 주고, 가장 늦게 꽂은 것이 맞다
  flags(){ const F = {}; for (const w of [this.me.w, ...[...this.K.values()].map(q => q.w)]) if (w) for (const i in w){ const v = w[i]; if (/^[0-7]$/.test(i) && Array.isArray(v) && v[0] >= 1 && v[0] <= 3 && Number.isFinite(v[1]) && (!F[i] || v[1] > F[i][1])) F[i] = [v[0] | 0, v[1]]; } return F; }
  host(){ let b = this.me.a ? null : [this.me.j, this.id]; for (const [id, q] of this.K) if (!q.a && (!b || q.j < b[0] || (q.j === b[0] && id < b[1]))) b = [q.j, id]; const h = b ? b[1] : ''; if (h !== this.h){ this.h = h; if (this.said) this.emit({ t: 'host', id: h }); } return h; }
  peers(c){
    for (const p of [...c.joined, ...c.updated]) try { this.upd(p); } catch (e){} for (const p of c.left) this.drop(p.peer); if (this.said) this.host();
  }
  drop(id){ if (this.K.delete(id) && this.said){ this.emit({ t: 'leave', id }); this.world(); } }
  upd(p){
    if (p.sameTab){ this.id = p.peer; return; } if (p.kind !== 'viewer') return; const q = p.presence, id = p.peer; if (!q || typeof q.n !== 'string' || (this.me.x && q.x !== this.me.x)) return this.drop(id); let k = this.K.get(id); const num = v => Number.isFinite(+v) ? +v : 0, r = Array.isArray(q.r) ? q.r.map(num) : [0, 0, 0];
    const n = { n: nclean(q.n, 12) || '플레이어', o: clamp(num(q.o) | 0, 0, 7), f: nclean(q.f, 12), g: nclean(q.g, 12), d: q.d === 'cop' ? 'cop' : '', c: Array.isArray(q.c) ? [clamp(num(q.c[0]) | 0, 0, 99), nclean(q.c[1], 12), nclean(q.c[2], 12), nclean(q.c[3], 12), clamp(num(q.c[4]) | 0, 0, 3)] : [0, '', '', '', 0], w: q.w && typeof q.w === 'object' ? q.w : null, a: q.a ? 1 : 0, j: num(q.j), m: num(q.m) ? 1 : 0, k: num(q.k) | 0, r, p: typeof q.p === 'string' && /^\d{1,9}:[a-z]{2,8}$/.test(q.p) ? q.p : '', v: voteIn(q.v, 0), z: voteIn(q.z, -1) }, tell = () => { const [a, b] = n.p.split(':'); this.emit({ t: 'drop', id, n: +a, k: b }); }, ev = Array.isArray(q.e) ? q.e : [], top = ev.length ? num(ev[ev.length - 1][0]) : 0;
    if (!k){ k = { ...n, sq: -1, e: top, bq: -1 }; this.K.set(id, k); if (this.said){ this.emit({ t: 'join', id, name: n.n, o: n.o, k: n.k, tm: n.m, rk: r[1], rd: r[2] }); if (n.f) this.emit({ t: 'fit', id, f: n.f }); if (n.g) this.emit({ t: 'tag', id, g: n.g }); if (n.d) this.emit({ t: 'side', id, sd: n.d }); this.emit({ t: 'card', id, lv: n.c[0], gs: n.c[1], kf: n.c[2], tt: n.c[3], cr: n.c[4] }); if (n.p) tell(); } }
    else { const was = { ...k }; Object.assign(k, n); if (this.said){ if (was.o !== n.o && !n.f) this.emit({ t: 'outfit', id, o: n.o }); if (was.f !== n.f) this.emit({ t: 'fit', id, f: n.f }); if (was.g !== n.g) this.emit({ t: 'tag', id, g: n.g }); if (was.d !== n.d) this.emit({ t: 'side', id, sd: n.d }); if (String(was.c) !== String(n.c)) this.emit({ t: 'card', id, lv: n.c[0], gs: n.c[1], kf: n.c[2], tt: n.c[3], cr: n.c[4] }); if (n.p && was.p !== n.p) tell(); if (was.m !== n.m || was.r[1] !== r[1] || was.r[2] !== r[2] || was.r[0] !== r[0]) this.emit({ t: 'sc', id, tm: n.m, n: r[0], rk: r[1], rd: r[2] }); } }
    if (!this.arena){ const hk = JSON.stringify([q.h, q.l]); if (hk.length < 1400 && hk !== k.hk){ k.hk = hk; k.h = q.h; k.l = q.l; k.ha = Date.now(); this.world(); } }
    const s = q.s; if (s && typeof s === 'object' && s.q !== k.sq){ k.sq = s.q; k.s = { ...s, t: 's', id }; if (this.said) this.emit(k.s); }
    if (this.arena){ this.tally(); const c = arRound(locNow()); if (k.z && k.z[0] === c && k.z[1] >= 0 && this.h === id && this.said && this.gmTold !== c + ':' + k.z[1]){ this.gmTold = c + ':' + k.z[1]; if (!this.me.z || this.me.z[0] !== c || this.me.z[1] !== k.z[1]){ this.me.z = k.z; this.put({ z: k.z }); } this.emit({ t: 'gm', n: c, m: k.z[1] }); } }
    for (const x of ev) if (Array.isArray(x) && x[0] > k.e){ k.e = x[0]; if (this.said && x[1] && typeof x[1].t === 'string') this.hear(id, k, x[1]); }
    if (this.said && q.b && Array.isArray(q.b[1]) && q.b[0] !== k.bq){ k.bq = q.b[0]; if (this.host() === id) this.emit({ t: 'bs', b: q.b[1], T: q.b[2] }); }
  }
  // 다른 사람이 알린 일: 서버 대신 여기서 고른다
  hear(id, k, m){
    const boss = this.host() === id, play = this.arena && arPlay(locNow());
    if (m.t === 'hit'){ const as = isBot(m.as) && boss ? m.as : id; if (m.to === this.id || (isBot(m.to) && this.host() === this.id)) this.emit({ ...m, id: as, as: undefined }); return; }
    if (m.t === 'chat') return this.emit({ t: 'chat', id, name: k.n, m: nclean(m.m, 120) });
    if (m.t === 'dead' || (m.t === 'bdead' && boss)){ const who = m.t === 'dead' ? id : m.b, mine = m.by === this.id, q = this.K.get(m.by); if (mine){ if (m.t === 'dead') this.me.k++; if (play && !(m.t === 'dead' && arMates(this.me.m, k.m))) this.me.r[1]++; this.score(); } return this.emit({ t: 'dead', id: who, name: m.t === 'dead' ? k.n : '', by: m.by, byName: mine ? this.me.n : q ? q.n : '', k: mine ? this.me.k : q ? q.k + 1 : 0, rk: mine ? this.me.r[1] : q ? q.r[1] + (play ? 1 : 0) : 0, rd: m.t === 'dead' ? k.r[2] : m.rd | 0 }); }
    if (m.t === 'pt') return boss && this.arena && this.emit({ ...m, id });
    if (m.t === 'x'){ if (this.arena || typeof m.k !== 'string' || (m.to !== undefined && m.to !== this.id)) return; return this.emit({ ...m, id, name: k.n }); }
    if (['shot', 'rocket', 'gren', 'horn', 'ping', 'em', 'pk', 'loot', 'nab'].includes(m.t)) this.emit({ ...m, id, name: k.n, as: undefined });
  }
  send(str){
    let m; try { m = JSON.parse(str); } catch (e){ return; } const M = this.me;
    switch (m.t){
      case 's': m.q = ++this.sq; delete m.t; M.s = m; return this.put({ s: m });
      case 'pi': return setTimeout(() => this.emit({ t: 'po', c: m.c, now: locNow(), loc: 1, rtt: this.R && this.R.rtt }), 0);
      case 'outfit': M.o = m.o; M.f = ''; return this.put({ o: M.o, f: '' });
      case 'fit': M.f = m.f; return this.put({ f: m.f }); case 'tag': M.g = m.g; return this.put({ g: m.g }); case 'side': M.d = m.sd; return this.put({ d: m.sd }); case 'card': M.c = [m.lv, m.gs, m.kf, m.tt || '', m.cr | 0]; return this.put({ c: M.c }); case 'pass': return;
      case 'away': M.a = m.v ? 1 : 0; this.put({ a: M.a }); this.host(); return;
      case 'bs': return this.put({ b: [++this.sq, m.b, m.T] }); case 'wash': return this.R && this.R.raw && this.R.raw(m);
      case 'chat': this.say(m); return this.emit({ t: 'chat', id: this.id, name: M.n, m: nclean(m.m, 120) });
      case 'dead': { if (this.arena && arPlay(locNow())){ M.r[2]++; this.score(); } this.say(m); const q = this.K.get(m.by); return this.emit({ t: 'dead', id: this.id, name: M.n, by: m.by, byName: q ? q.n : '', k: q ? q.k + 1 : 0, rk: q ? q.r[1] + 1 : 0, rd: M.r[2] }); }
      case 'bdead': { this.say(m); const mine = m.by === this.id, q = this.K.get(m.by); if (mine && arPlay(locNow())){ M.r[1]++; this.score(); } return this.emit({ t: 'dead', id: m.b, name: '', by: m.by, byName: mine ? M.n : q ? q.n : '', k: 0, rk: mine ? M.r[1] : q ? q.r[1] + 1 : 0, rd: m.rd | 0 }); }
      case 'vote': if (!this.arena || arPlay(locNow()) || AR_ROUND - locNow() % AR_ROUND < 1600) return; M.v = [arRound(locNow()) + 1, clamp(m.v | 0, 0, AR_MN - 1)]; this.put({ v: M.v }); return this.tally();
      case 'drop': return this.put({ p: m.n + ':' + m.k });   // 나중에 들어온 사람도 이미 연 상자인지 안다
      case 'x': if (this.arena) return; if (m.k === 'fl'){ M.w = { ...(M.w || {}), [m.i]: [m.c, locNow()] }; this.put({ w: M.w }); } return this.say(m);
      // 세계의 열기와 어제의 전설: 저마다 자기 몫을 보여 주고, 모두의 것을 각자 더한다
      case 'ht': M.h = m.m && typeof m.m === 'object' ? m.m : {}; M.ha = Date.now(); this.put({ h: M.h }); return this.world();
      case 'lo': M.l = [m.k, m.r]; return this.put({ l: M.l });
      case 'nab': case 'loot': case 'shot': case 'rocket': case 'gren': case 'horn': case 'ping': case 'em': case 'pk': case 'hit': case 'pt': return this.say(m);
    }
  }
  world(){
    if (this.arena || !this.said) return; const H = {}, L = {}, now = Date.now(); for (const q of [this.me, ...this.K.values()]){ if (q.h && typeof q.h === 'object') for (const k of WKEY){ const v = Math.min(100, +q.h[k] || 0) - (now - (q.ha || now)) * .00006; if (v >= 1) H[k] = Math.min(80, Math.round((H[k] || 0) + v)); } if (q !== this.me && Array.isArray(q.l) && WKEY.includes(q.l[0])){ const r = lgClean(q.l[1]); if (r && (!L[q.l[0]] || L[q.l[0]].sc < r.sc)) L[q.l[0]] = r; } }
    const a = JSON.stringify(H), b = JSON.stringify(L); if (a !== this.hw){ this.hw = a; this.emit({ t: 'hw', h: H }); } if (b !== this.lw){ this.lw = b; this.emit({ t: 'lgs', L }); }
  }
  // 최근 1.6초 동안의 일을 번호와 함께 보여 준다. 몇 번 놓쳐도 다음에 한꺼번에 받는다
  say(m){ const now = Date.now(); this.ev.push([++this.sq, m, now]); this.trim(now); this.put({ e: this.ev.map(x => [x[0], x[1]]) }); }
  trim(now){ while (this.ev.length && (now - this.ev[0][2] > 1600 || this.ev.length > 22 || byteLen(JSON.stringify(this.ev)) > 2300)) this.ev.shift(); }
  tick(){
    const now = Date.now(); if (LINK.alone){ const g = now - (this.tk || now); if (paused || g > 1500){ LINK.shift -= g; NET.off -= g; } } /* 연습은 멈추면 시계도 멈춘다 */ this.tk = now; if (this.ev.length && now - this.ev[0][2] > 1600){ this.trim(now); this.put({ e: this.ev.map(x => [x[0], x[1]]) }); } if (!this.said) return; this.host(); if (!this.arena){ if (now - (this.wt || 0) > 5000){ this.wt = now; this.world(); } return; } const n = arRound(locNow()); this.settle(); if (n === this.me.r[0]) return; this.tally();
    const L = [[this.me.j, this.id], ...[...this.K].map(([id, q]) => [q.j, id])].sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)), i = L.findIndex(x => x[1] === this.id); this.me.r = [n, 0, 0]; this.me.m = [0, 1, 1, 0][i % 4]; this.put({ r: this.me.r, m: this.me.m }); const gm = this.pickOf(n); this.emit({ t: 'round', n, P: [[this.id, this.me.m]], gm: gm >= 0 ? gm : undefined });
  }
  close(){ if (this.shut) return; this.shut = true; roomAt(null); this.readyState = 3; clearInterval(this.iv); if (this.un) this.un(); if (this.R) try { const q = this.R.leave(); if (q && q.catch) q.catch(() => {}); } catch (e){} if (this.onclose) setTimeout(() => this.onclose && this.onclose(), 0); }
}
// ---------- 서버가 아직 옛 판일 때: 옛 서버는 새 놀이를 모르지만 받은 글은 그대로 전해 준다. 그 위에서 위의 RoomSock을 돌려서 사람끼리 만난다 ----------
// 도시는 1~5번, 친구 방은 6~7번, 대전은 8~9번 채널에 모이고 방 이름(rm)이 같은 사람만 본다. 한 번에 2000자, 1초에 위치 20번과 다른 글 30번까지 받아 준다
// 서버는 처음 연 사람 가까이에 방을 두고 옮기지 않는다. 9번과 7번은 먼 나라에 열려 있어서 8번과 6번을 먼저 쓴다
const OLD_CH = r => { const m = ROOM_OPEN.exec(r); return !m ? [6, 7] : m[1] === 'arena' ? [8, 9] : [Math.min(5, +m[2])]; };
const OLDROOM = {
  presence(){}, onPeers: () => () => {}, peers: () => [],
  join(room){ const L = OLD_CH(room), next = i => OLDROOM.dial(room, L[i]).catch(e => e.full && i + 1 < L.length ? next(i + 1) : Promise.reject(e)); return next(0); },
  // 사람은 서버가 준 번호가 아니라 저마다 정한 번호(y)로 알아본다. 그래서 잠깐 끊겼다 돌아와도 같은 사람이다
  dial: (room, ch) => new Promise((ok, no) => {
    const K = new Map(), S = new Map(), me = {}, D = new Set(), sent = []; let cb = null, bad = null, last = 0, tm = 0, evs = [], top = 0, said = false;
    const say = (t, u) => W.raw({ t, rm: room, y: NET_PID, u }), soon = () => { if (!tm) tm = setTimeout(flush, Math.max(0, 50 - (Date.now() - last))); }, whole = () => { for (const k in me) D.add(k); soon(); }, tell = (q, gone) => { if (cb && q.presence.n) cb(gone ? { joined: [], updated: [], left: [q] } : { joined: [], updated: [q], left: [] }); };
    function flush(){
      tm = 0; if (!W.live || (!D.size && !evs.length)) return; const now = Date.now(); while (sent.length && now - sent[0] > 1050) sent.shift(); if (sent.length > 24){ tm = setTimeout(flush, 80); return; } last = now; if (D.delete('s')) say('s', { s: me.s });
      let u = {}, n = 0; const out = () => { if (n){ say('shot', u); sent.push(now); } u = {}; n = 0; }, room4 = z => { if (n + z > 1700) out(); n += z; };
      for (const k of D){ const v = me[k] === undefined ? null : me[k]; room4(JSON.stringify(v).length + k.length + 4); u[k] = v; } for (const x of evs){ const z = JSON.stringify(x).length + 1; if (z > 1650) continue; room4(z); (u.e = u.e || []).push(x); } D.clear(); evs = []; out();
    }
    // 나갔다는 소식이 와도 잠깐 기다린다. 그동안은 자리를 비운 것으로 본다
    const away = q => { if (q.t) return; q.presence.a = 1; tell(q); q.t = setTimeout(() => { if (K.get(q.peer) === q){ K.delete(q.peer); tell(q, true); } }, 12000); }, here = q => { if (q.t){ clearTimeout(q.t); q.t = 0; q.presence.a = 0; } };
    const R = { raw: m => W.raw(m), get rtt(){ return W.rtt; }, leave: () => { clearTimeout(tm); for (const q of K.values()) clearTimeout(q.t); W.raw({ t: 'shot', rm: room, y: NET_PID, u: {}, bye: 1 }); W.close(); }, peers: () => [{ peer: NET_PID, kind: 'viewer', sameTab: true, presence: me }, ...K.values()], onPeers(f, e){ cb = f; bad = e; return () => { cb = bad = null; }; },
      presence(p){ for (const k in p) if (k !== 'e'){ if (p[k] === null) delete me[k]; else me[k] = p[k]; D.add(k); } else for (const x of p.e) if (x[0] > top){ top = x[0]; evs.push(x); } soon(); } };
    const W = new Wire(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?ch=${ch}&name=${encodeURIComponent(NET.name)}&o=${NET.outfit | 0}`, { msg(m){
      if (m.t === 'full'){ if (said) return; W.close(); return no({ sock: true, full: true }); }
      if (m.t === 'welcome'){
        if (m.md){ oldServer(false); W.close(); if (said){ if (bad) bad(); } else no({ sock: true }); return; } W.up(); evs = evs.slice(-20); if (!said){ said = true; return ok(R); }
        const L = new Set((m.players || []).map(q => q.id)); NET.status = ''; updateNetUI(); S.clear(); for (const q of K.values()) if (!L.has(q.srv)) away(q); else S.set(q.srv, q.peer); return whole();
      }
      if (m.t === 'join') return whole();   // 새로 온 사람에게 내 것을 통째로 보여 준다
      if (m.t === 'leave'){ const q = K.get(S.get(m.id)); S.delete(m.id); if (q && q.srv === m.id) away(q); return; }
      if (m.rm !== room || !m.u || typeof m.u !== 'object') return; const y = /^[a-z0-9]{8}$/.test(m.y) ? m.y : m.id; if (y === NET_PID) return; let q = K.get(y); if (m.bye){ if (q){ clearTimeout(q.t); K.delete(y); tell(q, true); } return; } if (!q) K.set(y, q = { peer: y, srv: m.id, t: 0, kind: 'viewer', sameTab: false, presence: {} }); if (q.srv !== m.id || !S.has(m.id)){ q.srv = m.id; S.set(m.id, y); } here(q); for (const k in m.u) if (/^[a-z]{1,2}$/.test(k)) q.presence[k] = m.u[k]; tell(q);
    }, down(){ NET.status = '다시 잇는 중…'; updateNetUI(); }, end(){ clearTimeout(tm); if (!said) no({ sock: true }); else if (bad) bad(); } });
  }),
};
const oldServer = v => { if (LINK.old !== v){ LINK.old = v; LINK.room = v ? OLDROOM : null; lobbyLabel(); } };
// Claude 안에서 열었을 때: 함께 열어 둔 사람과 이어지는 길이 있으면 켠다. 공개 링크로 온 사람처럼 이어질 수 없으면 혼자 하는 게임으로 남는다
// 첫 화면에 지금 몇 명이 있는지 보여 주려고, 누구나 들어오는 방에 있는 사람만 어디 있는지 알린다. 친구 방은 알리지 않는다
const ROOM_OPEN = new RegExp('^' + ROOM_V + '(city|arena)-([1-9])$'), roomAt = at => { if (LINK.room) try { const q = LINK.room.presence({ at }); if (q && q.catch) q.catch(() => {}); } catch (e){} };
function roomCount(L){ const C = { city: Array(9).fill(0), arena: Array(9).fill(0) }; for (const p of L){ const m = p.kind === 'viewer' && !p.sameTab && p.presence && ROOM_OPEN.exec(p.presence.at); if (m) C[m[1]][m[2] - 1]++; } const k = JSON.stringify(C); if (k === ON.cntK) return; ON.cntK = k; ON.cnt = C; if (!started) lobbyLabel(); }
const roomGone = e => { if (!e || !['not_granted', 'revoked', 'capability_disabled', 'capability_removed', 'transform_error'].includes(e.code)) return false; LINK.room = null; lobbyLabel(); return true; };
if (window.claude && typeof window.claude.use === 'function') window.claude.use('room').then(r => { LINK.room = r || null; if (r && r.onConnection) r.onConnection(() => {}, roomGone); if (r && r.onPeers) r.onPeers(c => roomCount(c.peers), () => {}); lobbyLabel(); }, () => {});

// ---------- 첫 화면의 로비: 바로 시작, 친구 방 만들기, 방 코드로 들어가기 ----------
function lobbyLabel(){
  const net = netAvail(), bots = !net, a = $('arN'), c = $('ciN'); if (!a) return; $('bCity').classList.toggle('hidden', !net); $('bNet').classList.toggle('hidden', !net); const C = ON.cnt, n = m => C ? C[m].reduce((s, v) => s + v, 0) : 0, na = n('arena'), nc = n('city');
  a.textContent = na ? `지금 ${na}명이 겨루는 중` : bots ? '봇과 겨루기' : '4분마다 새 판'; c.textContent = nc ? `지금 ${nc}명이 누비는 중` : '다 같이 누비기'; const L = $('lobN'), k = ON.md === 'arena' ? na : nc;
  L.textContent = !net ? '이 주소에서는 온라인이 꺼져 있어서 봇과 겨뤄요.' : LINK.old && ON.md === 'arena' ? '먼저 시작하면 다른 사람이 들어와요. 자리가 비면 봇이 채워요.' : ON.md === 'arena' ? (k ? `지금 ${k}명이 겨루고 있어요. 자리가 비면 봇이 채워요.` : '지금은 아무도 없어요. 봇과 먼저 시작하면 다른 사람이 들어와요.') : k ? `지금 ${k}명이 도시에 있어요.` : '지금은 아무도 없어요. 친구를 불러 보세요.'; $('lobFr').classList.toggle('hidden', bots);
}
function lobbyOpen(md){ ON.md = md; $('menu').classList.add('lobby'); $('lob').classList.remove('hidden'); $('lobT').textContent = md === 'arena' ? '실시간 대전' : '온라인 도시'; $('lobP').textContent = md === 'arena' ? '4분짜리 판이 쉬지 않고 열려요. 쉬는 동안 다음 판을 투표로 정해요.' : '열여섯 나라를 다른 사람과 함께 다녀요. 친구 차에 같이 타고, 은행을 같이 털고, 이야기할 수 있어요.'; $('mpName').value = NET.name; $('lobE').textContent = ''; lobbyLabel(); if (ON.load) ON.load(); if (!IS_TOUCH) $('bOnline').focus(); }
function lobbyClose(){ $('menu').classList.remove('lobby'); $('lob').classList.add('hidden'); }
function lobbyName(){ NET.name = nclean($('mpName').value, 12) || NET.name; try { localStorage.setItem('streetheat.name', NET.name); } catch (e){} }
async function onlineGo(md, o = {}){
  if (ON.wait || !player) return; LINK.solo = false; if (!o.prac){ arFree(); if (md === 'arena' && !netAvail() && !(TEST && window.__shift !== undefined)) return pracGo(-1); } ON.wait = true; try {
    NET.tries = 0; NET.md = md; NET.code = netAvail() ? o.code || '' : ''; NET.full = 0; if (o.ch) NET.ch = clamp(o.ch | 0, 1, 9); else if (!NET.code){ NET.ch = 1; if (LINK.old){ const C = md === 'city' && ON.cnt ? ON.cnt.city : []; for (let i = 0, b = -1; i < 5; i++) if ((C[i] | 0) < 14 && (C[i] | 0) > b){ b = C[i] | 0; NET.ch = i + 1; } } else if (netWeb() && !LINK.alone) try { const r = await fetch('/api/quick?m=' + md, { signal: AbortSignal.timeout(4000) }); NET.ch = clamp((await r.json()).ch | 0, 1, 9); } catch (e){} }
  } finally { ON.wait = false; }
  lobbyClose(); if (!COS.fit) wearOutfit(OUTFITS[NET.outfit] || OUTFITS[0]); if (md === 'arena') return arEnter(); if (AR.on) arLeave(true); NET.want = true; if (!started) $('bPlay').click(); netConnect();
}
// 첫 화면에서 창을 닫을 때는 마우스를 붙잡지 않는다
const tryLockON = tryLock;
tryLock = function(){ if (started) tryLockON(); };
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement && !started) document.exitPointerLock(); });
const newRoom = () => [...crypto.getRandomValues(new Uint8Array(4))].map(v => CODE_ABC[v & 31]).join('');
function lobbyInit(){
  $('bArena').addEventListener('click', () => lobbyOpen('arena')); $('bCity').addEventListener('click', () => lobbyOpen('city')); $('lobX').addEventListener('click', lobbyClose);
  $('bOnline').addEventListener('click', () => { lobbyName(); onlineGo(ON.md); }); $('bRoomNew').addEventListener('click', () => { lobbyName(); onlineGo(ON.md, { code: newRoom() }).then(() => setTimeout(inviteCard, 1800)); });
  $('lobF').addEventListener('submit', e => { e.preventDefault(); const c = cleanCode($('lobC').value); if (!c){ $('lobE').textContent = '방 코드는 4글자예요. 친구 화면 위쪽에 있어요.'; return; } lobbyName(); onlineGo(ON.md, { code: c }); });
  const load = () => { if (started || !netWeb()) return; if (LINK.old) return fetch('/api/count').then(r => r.json()).then(d => { if (Array.isArray(d)){ ON.cnt = { city: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => d[i] | 0), arena: Array(9).fill(0) }; lobbyLabel(); } }).catch(() => {}); fetch('/api/online').then(r => { if (r.status === 404){ oldServer(true); load(); } return r.ok ? r.json() : null; }).then(d => { if (d && Array.isArray(d.city)){ ON.cnt = d; lobbyLabel(); } }).catch(() => {}); }; ON.load = load; load(); setInterval(load, 10000); lobbyLabel(); for (const b of ['bArena', 'bCity', 'bShop']) $(b).disabled = false; $('bShop').addEventListener('click', () => { if (player) openCos(); });
}
// ---------- 초대 ----------
const inviteUrl = () => window.claude ? siteUrl() : linkTo({ m: NET.md === 'arena' ? 'arena' : '', r: NET.code, room: NET.code ? '' : NET.ch, with: NET.name, country: NET.md === 'arena' ? '' : LOOT.here || 'home' });
const inviteText = () => window.claude ? `${NET.name}님이 Street Heat에서 기다려요. 게임을 열고 ${NET.md === 'arena' ? '실시간 대전' : '온라인 도시'}에서 ${NET.code ? `방 코드 ${NET.code}를 넣으세요` : '바로 시작을 누르세요'}` : NET.md === 'arena' ? `${NET.name}님이 대전을 신청했어요` : `${NET.name}님이 기다려요`;
function inviteCard(){
  if (!NET.code || !started) return; const L = uiSheet('svc', `친구 방 ${NET.code}`); $('shopMoney').textContent = window.claude ? '친구도 이 게임을 열 수 있게 공유해 주세요' : '링크를 누르면 친구가 이 방으로 바로 와요'; L.append(uiEl('p', 'code', NET.code)); const b = uiEl('button', 'rp-go', '친구에게 보내기'); b.addEventListener('click', () => shareLink('Street Heat', inviteText(), inviteUrl())); L.append(b); if (!window.claude){ const q = uiEl('p', 'lk', inviteUrl()); L.append(q); }
  L.append(uiRow('게임 시작하기', '친구는 언제 들어와도 돼요', '', false, closeUI));
}
const renderNetListON = renderNetList;
renderNetList = function(){
  renderNetListON(); const L = $('netlist'); if (NET.md === 'arena'){ L.innerHTML = ''; arBoard(L); } if (!netAvail()) return; const b = uiEl('button', 'nlb go', NET.code ? `친구 초대 (방 코드 ${NET.code})` : '친구 초대 링크'); b.addEventListener('click', e => { e.stopPropagation(); NET.code ? (L.classList.add('hidden'), inviteCard()) : shareLink('Street Heat', inviteText(), inviteUrl()); });
  for (const q of [...L.querySelectorAll('.nlb')]) if (!q.classList.contains('go') && q.textContent.startsWith('친구 초대')) q.remove(); L.prepend(b);
};
// ---------- 이모트: 가까운 사람에게도 보이는 몸짓 ----------
const EMOTES = [{ id: 'wave', n: '손 흔들기', t: 2.6 }, { id: 'clap', n: '박수', t: 3 }, { id: 'cheer', n: '만세', t: 3, how: ['win', 1] }, { id: 'salute', n: '경례', t: 2.8, how: ['lv', 2] }, { id: 'flex', n: '힘자랑', t: 4, how: ['lv', 18] }, { id: 'groove', n: '둠칫 춤', t: 9, sku: 'emote:groove' }, { id: 'robot', n: '로봇 춤', t: 9, sku: 'emote:robot' }, { id: 'twirl', n: '빙글 회전', t: 6, sku: 'emote:twirl' }];
const EM_POSE = {
  wave: (R, L, B, t) => { R(HB.armR, -2.7, 0, -.25); R(HB.foreR, -.35, 0, Math.sin(t * 9) * .55); R(HB.head, 0, .12, 0); },
  clap: (R, L, B, t) => { const c = Math.abs(Math.sin(t * 8)) * .34; R(HB.armL, -1.05, -.35 - c, 0); R(HB.armR, -1.05, .35 + c, 0); R(HB.foreL, -1.15); R(HB.foreR, -1.15); },
  cheer: (R, L, B, t) => { const j = Math.abs(Math.sin(t * 5)); B[HB.hips].position.y += j * .16; R(HB.armL, -2.8, 0, .3 + j * .15); R(HB.armR, -2.8, 0, -.3 - j * .15); R(HB.foreL, -.2); R(HB.foreR, -.2); R(HB.shinL, j * .5); R(HB.shinR, j * .5); },
  salute: (R, L, B, t) => { const k = Math.min(1, t * 5); R(HB.armR, -.62 * k, 0, -1.12 * k); R(HB.foreR, -2.25 * k, 0, 0); R(HB.armL, .02, 0, .1); R(HB.foreL, -.05); R(HB.chest, -.06 * k, 0, 0); R(HB.head, -.04 * k, 0, 0); },
  flex: (R, L, B, t) => { const s = Math.sin(t * 3.2), k = .5 + s * .5; R(HB.armL, 0, 0, 1.45); R(HB.armR, 0, 0, -1.45); R(HB.foreL, 0, 0, 1.7 + k * .35); R(HB.foreR, 0, 0, -1.7 - k * .35); R(HB.chest, -.08 - k * .06, s * .12, 0); R(HB.head, .02, s * .5, 0); R(HB.thighL, 0, 0, .16); R(HB.thighR, 0, 0, -.16); },
  twirl: (R, L, B, t) => { const y = t * 6.2, b = Math.sin(t * 6.2) * .04; B[HB.hips].position.y += .03 + b; R(HB.hips, 0, y, 0); R(HB.armL, -2.75, 0, .42); R(HB.armR, -2.75, 0, -.42); R(HB.foreL, -.55); R(HB.foreR, -.55); R(HB.thighR, -.95, 0, -.5); R(HB.shinR, 1.75); R(HB.thighL, 0); R(HB.shinL, .04); R(HB.footL, .42); R(HB.head, -.1, 0, 0); },
  groove: (R, L, B, t) => { const b = t * 7.2, s = Math.sin(b), h = Math.sin(b / 2), d = Math.abs(s); B[HB.hips].position.y -= .05 + d * .06; B[HB.hips].position.x = h * .09; R(HB.hips, 0, h * .32, h * .08); R(HB.chest, d * .1, -h * .4, 0); R(HB.head, d * .16, h * .25, 0); R(HB.armL, -.95 - s * .3, -.2, .35); R(HB.armR, -.95 + s * .3, .2, -.35); R(HB.foreL, -1.5 + s * .25); R(HB.foreR, -1.5 - s * .25); R(HB.thighL, -.22 - d * .16, 0, .1 + Math.max(0, h) * .12); R(HB.thighR, -.22 - d * .16, 0, -.1 - Math.max(0, -h) * .12); R(HB.shinL, .44 + d * .26); R(HB.shinR, .44 + d * .26); },
  robot: (R, L, B, t) => { const k = Math.floor(t * 2.4), e = Math.min(1, (t * 2.4 - k) * 5), at = (a, i) => { const q = a[(k + i) % a.length], p = a[(k + i + a.length - 1) % a.length]; return p + (q - p) * e; }; R(HB.hips, 0, at([0, .5, 0, -.5], 0), 0); R(HB.chest, at([0, .22, 0, .22], 1), at([0, -.3, 0, .3], 0), 0); R(HB.head, 0, at([.6, 0, -.6, 0], 1), 0); R(HB.armL, at([-1.57, 0, -1.57, -.6], 0), 0, at([.1, .3, .1, 1.4], 1)); R(HB.armR, at([0, -1.57, -.6, -1.57], 0), 0, -at([.3, .1, 1.4, .1], 1)); R(HB.foreL, at([0, -1.57, 0, -1.57], 1)); R(HB.foreR, at([-1.57, 0, -1.57, 0], 1)); },
};
const animHumanON = animHuman;
animHuman = function(h, dt){
  animHumanON(h, dt); const a = h.anim; if (!a.em) return; const E = EMOTES.find(e => e.id === a.em); a.emT += dt; if (!E || a.dead || a.ride || a.emT > E.t || a.spd > .9 || a.aim > .3){ a.em = ''; h.bones[HB.hips].position.x = 0; return; }
  const B = h.bones, R = (i, x, y = 0, z = 0) => B[i].rotation.set(x, y, z); h.gun.visible = false; EM_POSE[a.em](R, null, B, a.emT);
};
const emOpen = E => E.sku ? hasSku(E.sku) : !E.how || howMuch(E.how[0]) >= E.how[1];
function emote(id){ const E = EMOTES.find(e => e.id === id), P = player; if (!E || P.dead || P.inCar || !P.onGround) return; emoShow(false); if (!emOpen(E)) return E.sku ? openItem(E.sku) : notify(lockMsg(E.how), 3); if (performance.now() - (ON.emAt || 0) < 700) return; ON.emAt = performance.now(); P.vx = P.vz = 0; P.anim.em = id; P.anim.emT = 0; netSend({ t: 'em', e: id }); }
const emoEl = uiEl('div'); emoEl.id = 'emo'; $('hud').append(emoEl);
function emoShow(v){ ON.emo = v; document.body.classList.toggle('emoting', v); if (v) emoDraw(); }
function emoDraw(){ emoEl.innerHTML = ''; EMOTES.forEach((E, i) => { const b = uiEl('button', emOpen(E) ? '' : 'lock'); if (!IS_TOUCH) b.append(uiEl('kbd', '', i + 1)); b.append(uiEl('span', '', E.n)); const go = e => { e.preventDefault(); e.stopPropagation(); if (NET.typing) closeChat(); emote(E.id); }; b.addEventListener('pointerdown', go); emoEl.append(b); }); }
const openChatON = openChat;
openChat = function(){ emoShow(false); openChatON(); };
addEventListener('keydown', e => { if (!started || paused || NET.typing || uiOpen || (e.target && e.target.tagName === 'INPUT')) return; if (e.code === 'KeyZ' && !e.repeat){ emoShow(!ON.emo); return; } const n = /^Digit([1-9])$/.exec(e.code); if (ON.emo && n){ e.stopImmediatePropagation(); e.preventDefault(); const E = EMOTES[n[1] - 1]; if (E) emote(E.id); } }, true);
// ---------- 이름표와 총알 빛 ----------
const TAGS = [{ id: '', n: '기본' }, { id: 'ribbon', n: '파란 리본', how: ['akill', 30] }, { id: 'mint', n: '민트 이름표', how: ['lv', 7] }, { id: 'gold', n: '금박 이름표', sku: 'tag:gold' }, { id: 'flame', n: '불꽃 이름표', sku: 'tag:flame' }];
const TRACERS = [{ id: '', n: '기본', c: 0xffe2a0 }, { id: 'mint', n: '민트 빛', c: 0x5fe0b0, how: ['win', 3] }, { id: 'dawn', n: '새벽 빛', c: 0xb79cff, how: ['lv', 13] }, { id: 'blossom', n: '벚꽃 빛', c: 0xff8fc0, sku: 'tracer:blossom' }, { id: 'bolt', n: '푸른 번개', c: 0x4fb4ff, sku: 'tracer:bolt' }, { id: 'sun', n: '금빛 줄기', c: 0xffc23a, sku: 'tracer:sun' }];
const TRC = { c: 0 }, trcOf = id => { const q = TRACERS.find(x => x.id === id && id); return q ? q.c : 0; };
const fxTracerON = fxTracer, playerShootON = playerShoot;
fxTracer = function(a, b){ if (!TRC.c || BF.shot) return fxTracerON(a, b); beam(a, b, TRC.c, .034, .11); };
playerShoot = function(w){ TRC.c = trcOf(COS.tracer); try { playerShootON(w); } finally { TRC.c = 0; } };
function setPeerTag(p, g){ p.tg = g; p.tag.className = 'ntag' + (g ? ' tg-' + g : ''); }
// ---------- 새 소식 받기 ----------
const netMsgON = netMsg;
netMsg = function(m){
  switch (m.t){
    case 'em': { const p = NET.peers.get(m.id); if (p && EM_POSE[m.e]){ p.h.anim.em = m.e; p.h.anim.emT = 0; } return; }
    case 'tag': { const p = NET.peers.get(m.id); if (p) setPeerTag(p, TAGS.some(t => t.id === m.g) ? m.g : ''); return; }
    case 'loot': { const P = player, d = Math.hypot(m.x - nowPos().x, m.z - nowPos().z); if (NET.md !== 'city' || P.dead || !(d < 60) || STORY.on || REC.on) return; const n = Math.round(clamp(+m.v || 0, 0, 20000) * .5); if (n < 100) return; lootAdd(n, LOOT.here || 'home', `${nfilter(m.name)}님과 함께 턴 금고`); showBanner('함께 털기 성공', `${nfilter(m.name)}님과 나눠서 +${won(n)}`, 'win'); return; }
    case 'shot': TRC.c = trcOf(m.tc); try { return netMsgON(m); } finally { TRC.c = 0; }
  }
  netMsgON(m); if (m.t === 'welcome'){ for (const q of m.players || []){ const p = NET.peers.get(q.id); if (p && q.tg) setPeerTag(p, q.tg); } NET.tries = 0; if (COS.tag) sendTag(); }
};
const sendTag = () => netSend({ t: 'tag', g: COS.tag });
// ---------- 함께 보는 하늘: 온라인 도시에서는 시계와 날씨가 모두에게 같다 ----------
function skySync(dt){
  if (!NET.on || NET.md !== 'city' || STORY.on || REC.on || ROOM.cur || LUNA.on || $('fade').className === 'on'){ ON.sky = -1; return; } const t = netNow() / 1000, want = (t * ENV.rate + tzGap('home', CLK.k || 'home') + 48) % 24; let d = want - ENV.tod; if (d > 12) d -= 24; if (d < -12) d += 24; ENV.tod = (ENV.tod + (ON.sky < 0 ? d : d * Math.min(1, dt * 2)) + 24) % 24;
  ENV.wT = 60; ON.skyT -= dt; const slot = Math.floor(t / 150); if (ON.skyT > 0 && slot === ON.sky) return; ON.skyT = 3; const first = ON.sky < 0; ON.sky = slot; const r = mulberry32(slot * 97 + 5)(); let k = slot % 2 ? 'clear' : r < .3 ? 'rain' : r < .5 ? 'snow' : r < .7 ? 'fog' : r < .82 ? 'storm' : 'clear'; if (k !== 'clear' && DUSTY.has(SKY.key)) k = 'sand'; else if (k !== 'clear' && (SKY.key === 'ru' || SKY.key === 'aq')) k = r < .6 ? 'snow' : 'fog';
  if (UPW.kind !== k){ setWeather(k, !first); ENV.wT = 60; }
}
// 은행을 털면 60m 안의 사람도 절반을 받는다
function coopFrame(){ const n = stats.heists || 0; if (n > ON.heists && NET.on && NET.md === 'city') netSend({ t: 'loot', v: HEIST.cash, x: r2(nowPos().x), z: r2(nowPos().z) }); ON.heists = n; }
const extrasInitON = extrasInit;
extrasInit = function(d){ extrasInitON(d); ON.heists = stats.heists || 0; };
const updateExtrasON = updateExtras;
updateExtras = function(dt){ updateExtrasON(dt); guard('함께', () => { skySync(dt); coopFrame(); }); };
const phoneAppsON = phoneApps;
phoneApps = function(){ return [...phoneAppsON(), ['추천', '실시간 대전', () => { closeUI(); setTimeout(() => arAsk(), 60); }], ['수첩', '이모트', () => { closeUI(); setTimeout(() => emoShow(true), 60); }]]; };
KEYS.splice(KEYS.length - 1, 0, ...(IS_TOUCH ? [['말풍선 단추', '온라인에서 빠른 말, 몸짓, 글 쓰기']] : [['휠 누르기', '보고 있는 곳을 다른 사람에게 알리기'], ['Z', '이모트 고르기']]));
GUIDE.splice(1, 0, ['온라인', '첫 화면의 온라인 도시와 실시간 대전에서 바로 시작을 누르면 사람이 가장 많은 방으로 가요. 친구 방을 만들면 네 글자 코드와 초대 링크가 나와요. 온라인 도시에서는 친구 차 옆에서 탑승을 누르면 같이 타요. 창밖으로 쏠 수 있고, 친구가 내리면 운전대를 이어받아요. 시계와 날씨는 모두에게 같고, 은행을 함께 털면 60m 안의 사람도 절반을 받아요. 말풍선 단추로 보내는 빠른 말은 받는 사람의 언어로 보여요.']);
