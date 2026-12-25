// =================== 온라인 멀티플레이 ===================
const NET = { md: 'city', code: '', host: '', off: 0, tm: 0, full: 0, peace: false, protT: 0, rtt: 0, pingT: 0, pings: [], ws: null, on: false, want: false, id: null, ch: 1, name: '', outfit: 0, k: 0, peers: new Map(), sendT: 0, retryT: 0, tries: 0, lastBy: null, lastBoom: null, wasDead: false, typing: false, status: '' };
const NET_DMG = .55, CAR_KEYS = Object.keys(CAR_T);
// 온라인이 되는 곳: 웹사이트에서는 게임 서버로 잇고, Claude 안에서는 이 게임을 함께 열어 둔 사람끼리 잇는다 (63_online.js)
const LINK = { room: null, solo: false, alone: false, old: false, shift: 0 };   // solo: 서버에 닿지 않아서 잠깐 봇과 혼자 하는 중, alone: 봇과 연습하는 중, old: 서버가 아직 새 놀이를 모르는 옛 판(63_online.js의 OLDROOM으로 잇는다), shift: 연습하는 판의 시계 (87_vote.js)
const PAGE_SOLO = !!document.querySelector('meta[name="game:offline"]');
const netWeb = () => !PAGE_SOLO && /^https?:$/.test(location.protocol) && !window.claude && location.hostname !== 'game.local' && !location.hostname.endsWith('github.io');
const netAvail = () => !(LINK.alone && NET.md === 'arena') && ((netWeb() && !(NET.md === 'arena' && LINK.solo)) || (!!LINK.room && !LINK.old)), netNow = () => Date.now() + NET.off, locNow = () => Date.now() + LINK.shift + (TEST ? window.__shift | 0 : 0), isBot = id => /^b\d$/.test(id);
const nclean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
const BADW = ['씨발', '시발', 'ㅅㅂ', 'ㅆㅂ', '병신', 'ㅂㅅ', '존나', 'ㅈㄴ', '좆', '개새', '새끼', '지랄', '미친놈', '닥쳐', 'fuck', 'shit', 'bitch', 'asshole'];
const nfilter = t => { let s = String(t || ''); for (const w of BADW){ const re = new RegExp(w, 'gi'); s = s.replace(re, '♡♡'); } return s; };
const nameColor = id => { let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 360; return `hsl(${h},85%,72%)`; };
try { NET.name = nclean(localStorage.getItem('streetheat.name'), 12); NET.ch = +localStorage.getItem('streetheat.ch') || 1; } catch (e){}
if (!NET.name) NET.name = '플레이어' + Math.floor(100 + Math.random() * 900);

function netSend(m){ if (NET.ws && NET.ws.readyState === 1) try { NET.ws.send(JSON.stringify(m)); } catch (e){} }
function netConnect(){
  if (!netAvail() && NET.md !== 'arena'){ notify('온라인은 웹사이트 주소로 열었을 때만 할 수 있어요', 4); NET.want = false; return; }
  netClose(); NET.want = true; NET.status = '접속 중…'; updateNetUI();
  const url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws?m=' + NET.md + (NET.code ? '&r=' + NET.code : '&ch=' + NET.ch) + '&name=' + encodeURIComponent(NET.name) + '&o=' + (NET.outfit | 0);
  let ws; try { ws = netWeb() && netAvail() && !LINK.old ? new LiveSock(url) : new RoomSock(NET.md + '-' + (NET.code ? 'r-' + NET.code.toLowerCase() : NET.ch), NET.name, NET.outfit | 0); } catch (e){ netRetry(); return; }
  NET.ws = ws;
  ws.onopen = () => { NET.tries = 0; };
  ws.onmessage = e => { let m = e.m; if (!m) try { m = JSON.parse(e.data); } catch (er){ return; } if (NET.ws !== ws) return; if (m.t === 'welcome' && !m.md && !(ws instanceof RoomSock)){ oldServer(true); return netConnect(); } netMsg(m); };
  ws.onclose = () => { if (NET.ws !== ws) return; NET.ws = null; NET.on = false; NET.id = null; clearPeers(); if (NET.want) netRetry(); updateNetUI(); };
}
function netRetry(){ NET.tries++; NET.retryT = Math.min(5, .5 + NET.tries * .7); NET.status = '연결이 끊겨 다시 접속하는 중…'; updateNetUI(); }
function netClose(){ const ws = NET.ws; NET.ws = null; NET.on = false; NET.id = null; if (ws) try { ws.close(); } catch (e){} clearPeers(); }
function netLeave(){ NET.want = false; netClose(); NET.status = ''; updateNetUI(); notify('혼자 하기로 바꿨어요', 2.5); }
function netMsg(m){
  const P = NET.peers;
  switch (m.t){
    case 'welcome': clearPeers(); NET.on = true; NET.id = m.id; NET.status = ''; NET.k = NET.full = 0; if (m.now) NET.off = m.now - Date.now(); NET.host = m.host || NET.host; NET.tm = m.tm | 0; for (const p of m.players || []) addPeer(p); if (netAvail()) notify(`${netRoom()}에 들어왔어요 · ${(m.players || []).length + 1}명`, 3.5); updateNetUI(); break;
    case 'full': if (NET.md === 'arena' && !NET.code && NET.full >= 9){ NET.full = 0; LINK.solo = true; notify('대전방이 모두 꽉 차서 봇과 먼저 겨뤄요', 4); setTimeout(netConnect, 300); break; } if (NET.code || ++NET.full > 9){ NET.want = false; netClose(); NET.status = ''; notify(NET.code ? '친구 방이 꽉 찼어요. 자리가 나면 다시 들어와 주세요' : '지금은 모든 채널이 꽉 찼어요. 잠시 뒤에 다시 와 주세요', 5); updateNetUI(); break; } NET.ch = NET.ch % 9 + 1; notify(`채널이 꽉 차서 채널 ${NET.ch}로 옮길게요`, 3); setTimeout(netConnect, 300); break;
    // 잠깐 끊겼다가 같은 사람으로 돌아왔다: 그사이 나간 사람만 지우고 온 사람만 더한다
    case 'back': { const S = new Set((m.players || []).map(q => q.id)); for (const p of [...P.values()]) if (!p.bot && !S.has(p.id)) removePeer(p); for (const q of m.players || []) addPeer(q); NET.status = ''; NET.host = m.host || NET.host; NET.farT = NET.sendT = 0; updateNetUI(); break; }
    case 'host': NET.host = m.id; break;
    case 'join': if (P.has(m.id)) break; addPeer(m); NET.farT = NET.sendT = 0; if (!m.re) notify(`${nfilter(m.name)}님이 들어왔어요`, 2.5); tone(660, 880, .12, .05, 'sine'); tone(880, 1100, .12, .04, 'sine', .12); updateNetUI(); break;
    case 'leave': { const p = P.get(m.id); if (p){ notify(`${p.name}님이 나갔어요`, 2.5); tone(660, 440, .14, .04, 'sine'); removePeer(p); } updateNetUI(); break; }
    case 's': { const p = P.get(m.id); if (p) pushState(p, m); break; }
    case 'shot': { if (!P.get(m.id) || !Array.isArray(m.f) || !Array.isArray(m.to)) break; const f = V3(+m.f[0], +m.f[1], +m.f[2]), to = V3(+m.to[0], +m.to[1], +m.to[2]); fxTracer(f, to); fxMuzzle(f, false); const w = WEAPONS[m.w]; if (w) sfx(w.snd, f.x, f.z, .8); if (m.k === 'bld') fxImpact(to.x, to.y, to.z, 'bld'); else if (m.k === 'flesh') fxImpact(to.x, to.y, to.z, 'flesh'); break; }
    case 'hit': if (m.to === NET.id && !player.dead && !NET.peace && !SZ.in && gameT >= NET.protT){ const p = P.get(m.id); NET.lastBy = { id: m.id, t: gameT }; damagePlayer(clamp(+m.dmg || 0, 0, 160), p ? { x: p.x, z: p.z } : null); } break;
    case 'rocket': if (Array.isArray(m.f) && Array.isArray(m.d)){ NET.lastBoom = { id: m.id, t: gameT }; fireRocket(V3(+m.f[0], +m.f[1], +m.f[2]), V3(+m.d[0], +m.d[1], +m.d[2]).normalize(), 'net'); } break;
    case 'gren': if (Array.isArray(m.p) && Array.isArray(m.v)){ NET.lastBoom = { id: m.id, t: gameT }; const mesh = new THREE.Mesh(GREN_GEO, GREN_MAT); mesh.castShadow = true; scene.add(mesh); projs.push({ type: 'gren', mesh, pos: V3(+m.p[0], +m.p[1], +m.p[2]), vel: V3(+m.v[0], +m.v[1], +m.v[2]), t: 0, fuse: 2.3, src: 'net' }); } break;
    case 'dead': { if (isBot(m.id) || NET.md === 'arena') break; const byMe = m.by && m.by === NET.id, me = m.id === NET.id, kp = P.get(m.by); if (kp && m.k) kp.k = m.k; if (byMe){ NET.k = m.k; if (!me){ stats.pvp++; achieve('pvp1'); } }
      addFeed(m.byName ? `${m.byName} ▸ ${m.name}` : `${m.name}님이 쓰러졌어요`, byMe || me); if (byMe && !me){ notify(`${m.name}님을 쓰러뜨렸어요!`, 2.5); sfx('kill'); } updateNetUI(); break; }
    case 'chat': addFeed(null, nfilter(m.m), m.id === NET.id, nfilter(m.name)); break;
    case 'po': NET.rtt = m.loc ? m.rtt | 0 : Math.round(performance.now() - (+m.c || 0)); if (m.now) NET.off += (m.now + NET.rtt / 2 - Date.now() - NET.off) * .5; updateNetUI(); break;
    case 'ping': { const p = P.get(m.id); if (!p || !isFinite(m.x) || !isFinite(m.z)) break; addPing(+m.x, +m.z, p.name, !!m.q); break; }
    case 'horn': { const p = P.get(m.id); if (p) sfx('horn', p.x, p.z, .8); break; }
    case 'outfit': { const p = P.get(m.id); if (p) setPeerOutfit(p, m.o | 0); break; }
  }
}
// ---------- 다른 플레이어 ----------
function peerOutfit(o){ const full = { skin: '#d9a066', top: '#5b3a22', sleeve: 'long', pants: '#2f4a6d', shoes: '#f2f2f2', hair: '#1b1410', hairStyle: 'short', ...(OUTFITS[o] || OUTFITS[0]) }; delete full.n; full.key = 'player:' + JSON.stringify(full); return full; }
const netRoom = () => !netAvail() ? '혼자 하는 대전' : NET.code ? `친구 방 ${NET.code}` : NET.md === 'arena' ? `대전방 ${NET.ch}` : `온라인 채널 ${NET.ch}`;
function addPeer(d){
  if (!d || !d.id || d.id === NET.id || NET.peers.has(d.id)) return;
  const m = createHumanModel(peerOutfit(d.o | 0)), h = Object.assign(m, { kind: 'peer', anim: newAnim(), yaw: 0, vx: 0, vz: 0, scale: 1, seed: 1, hidden: false, dead: false });
  scene.add(m.group); m.group.visible = false;
  const tag = document.createElement('div'); tag.className = 'ntag'; tag.innerHTML = '<b></b><i><s></s></i>'; tag.querySelector('b').textContent = nfilter(d.name); tag.querySelector('b').style.color = nameColor(d.id); $('tags').appendChild(tag);
  const p = { nameEl: tag.querySelector('b'), ws: 0, id: d.id, name: nfilter(nclean(d.name, 12)), o: d.o | 0, k: d.k | 0, h, tag, hpEl: tag.querySelector('s'), buf: [], off: undefined, jit: 0, gap: 100, dl: 150, ox: 0, oy: 0, oz: 0, xp: false, snap: false, vyaw: 0, x: 0, y: 0, z: 0, yaw: 0, hp: 100, car: null, w: 2, flags: 0, tm: d.tm | 0, rk: d.rk | 0, rd: d.rd | 0, tg: '', bot: !!d.bot };
  NET.peers.set(d.id, p); if (d.s) pushState(p, d.s); return p;
}
function removePeer(p){ scene.remove(p.h.group); p.tag.remove(); if (p.car) peerCarOff(p, true); NET.peers.delete(p.id); }
function clearPeers(){ for (const p of [...NET.peers.values()]) removePeer(p); }
function setPeerOutfit(p, o){ p.o = o; const full = peerOutfit(o); let geo = GEO_CACHE.get(full.key); if (!geo){ geo = makeHumanGeo(full); GEO_CACHE.set(full.key, geo); } p.h.mesh.geometry = geo; }
// 보낸 사람의 시계(T)로 자리를 적어 두고, 신호가 들쭉날쭉한 만큼만 늦춰서 그린다. 소식이 잠깐 늦거나 몰려서 와도 튀지 않는다
function pushState(p, m){
  if (!Array.isArray(m.p)) return; const now = performance.now(), T = Number.isFinite(m.T) ? m.T : now, d = now - T, L = p.buf[p.buf.length - 1];
  p.ws = clamp(m.ws | 0, 0, 5); if (L && T === L.t){ L.f = m.f | 0; return; }
  if (p.off === undefined || Math.abs(d - p.off) > 4000 || (L && T < L.t)){ p.off = d; p.jit = 0; p.buf.length = 0; } else p.off += (d - p.off) * (d < p.off ? .35 : .003);
  p.jit = Math.max(d - p.off, p.jit * .97); if (L && p.buf.length) p.gap += (clamp(T - L.t, 45, 130) - p.gap) * .2; if (p.xp) p.snap = true;
  p.buf.push({ t: T, x: +m.p[0] || 0, y: +m.p[1] || 0, z: +m.p[2] || 0, yaw: +m.y || 0, w: m.w | 0, f: m.f | 0, hp: +m.hp, pi: +m.pi || 0, c: Array.isArray(m.c) ? m.c : null, r: Array.isArray(m.r) ? m.r : null });
  if (p.buf.length > 40) p.buf.shift();
}
// 받은 자리 두 개 사이를 잇는다. 차는 달리던 쪽을 살려 곡선으로 잇고, 다음 소식이 늦으면 가던 쪽으로 조금만 더 가 본다
const _ps = { x: 0, y: 0, z: 0, yaw: 0, a: null, b: null, k: 0 };
function peerAt(p, rt){
  const B = p.buf; while (B.length > 2 && B[1].t <= rt) B.shift(); const s = B[0], e = B[1] || s, h = e.t - s.t, car = !!(s.c && e.c), dx = e.x - s.x, dz = e.z - s.z, d = Math.hypot(dx, dz), dy = angDiff(s.yaw, e.yaw), o = _ps; let k = h > 0 ? (rt - s.t) / h : 1; o.a = s; o.b = e; p.xp = k > 1;
  if (h <= 0 || d > 12 + h * .09){ const q = k < 1 ? s : e; o.x = q.x; o.y = q.y; o.z = q.z; o.yaw = q.yaw; o.k = k < 1 ? 0 : 1; return o; }   // 순간 이동은 잇지 않는다
  if (k <= 1){
    k = Math.max(0, k); o.y = lerp(s.y, e.y, k); o.yaw = s.yaw + dy * k; o.x = s.x + dx * k; o.z = s.z + dz * k;
    if (car){ const q = h / 1000, m = d * .35 + .4, k2 = k * k, k3 = k2 * k; let ax = Math.sin(s.yaw) * s.c[2] * q, az = Math.cos(s.yaw) * s.c[2] * q, bx = Math.sin(e.yaw) * e.c[2] * q, bz = Math.cos(e.yaw) * e.c[2] * q; if (!(Math.hypot(ax - dx, az - dz) < m)){ ax = dx; az = dz; } if (!(Math.hypot(bx - dx, bz - dz) < m)){ bx = dx; bz = dz; } const u = k3 - 2 * k2 + k, v = 3 * k2 - 2 * k3, w = k3 - k2; o.x = s.x + u * ax + v * dx + w * bx; o.z = s.z + u * az + v * dz + w * bz; }
  } else {
    const L = car ? .35 : .2, t = Math.min(L, (rt - e.t) / 1000), q = t - t * t / (2 * L), v = h < 260 ? 1000 / h : 0; o.x = e.x + (car ? Math.sin(e.yaw) * (+e.c[2] || 0) : dx * v) * q; o.z = e.z + (car ? Math.cos(e.yaw) * (+e.c[2] || 0) : dz * v) * q; o.y = e.y; o.yaw = e.yaw + clamp(dy * v, -2.5, 2.5) * q * .6; k = 1;
  }
  o.k = k; return o;
}
let peerCarNew = (p, st, type, x, z, yaw) => createCar(type, x, z, yaw, { paint: typeof st.c[1] === 'string' ? st.c[1].slice(0, 9) : undefined, occupants: 1 }), peerCarOff = p => { removeCar(p.car); p.car = null; }, peerCarOk = (p, st, type) => p.car.type === type;   // 친구 차를 만들고 치우는 일 (98e_pal.js)
function updatePeers(dt){
  const now = performance.now();
  for (const p of NET.peers.values()){
    if (!p.buf.length) continue; p.dl += clamp(clamp(p.gap * 1.15 + p.jit * 1.1 + 12, 90, 450) - p.dl, -60 * dt, 260 * dt);
    const o = peerAt(p, now - p.off - p.dl), s0 = o.a, s1 = o.b, k = o.k, yaw = o.yaw; if (p.snap){ p.snap = false; if (Math.hypot(p.x - o.x, p.z - o.z) < 9){ p.ox = p.x - o.x; p.oy = p.y - o.y; p.oz = p.z - o.z; } } const q = Math.exp(-9 * dt); p.ox *= q; p.oy *= q; p.oz *= q;
    const x = o.x + p.ox, y = o.y + p.oy, z = o.z + p.oz, vx = (x - p.x) / Math.max(dt, 1e-3), vz = (z - p.z) / Math.max(dt, 1e-3), st = k < .5 ? s0 : s1; p.vyaw = damp(p.vyaw, clamp(angDiff(p.yaw, yaw) / Math.max(dt, 1e-3), -4, 4), 10, dt); p.x = x; p.y = y; p.z = z; p.yaw = yaw; p.flags = st.f; if (isFinite(st.hp)) p.hp = st.hp; p.w = st.w; p.st = st;
    const dead = !!(st.f & 1);
    if ((st.f & 4) && st.c && !(p.goneN && st.c[5] === p.goneN)){
      const type = CAR_KEYS[st.c[0]] || 'sedan', g = (i, v) => { const a = s0.c ? +s0.c[i] || 0 : v, b = s1.c ? +s1.c[i] || 0 : v; return lerp(a, b, k); }; if (p.car && !peerCarOk(p, st, type)) peerCarOff(p);
      if (!p.car){ p.car = peerCarNew(p, st, type, x, z, yaw); p.car.remote = true; p.car.ai = null; p.car.everPlayer = true; p.car.peer = p; }
      const c = p.car, v0 = +st.c[2] || 0; c.x = x; c.z = z; c.y = y; c.yaw = yaw; c.vF = g(2, v0); c.steer = g(3, +st.c[3] || 0); c.slope = g(4, +st.c[4] || 0); c.vx = Math.sin(yaw) * c.vF; c.vz = Math.cos(yaw) * c.vF; c.spin += c.vF * dt / .35; c.braking = !!(s0.c && s1.c && Math.abs(s1.c[2]) < Math.abs(s0.c[2]) - .35);
      if (!c.t.fly) c.roll = damp(c.roll || 0, c.t.bike ? clamp(p.vyaw * c.vF * .035, -.55, .55) : clamp(p.vyaw * c.vF * .011, -.085, .085), 7, dt); if (Number.isFinite(st.c[6])) c.hp = clamp(st.c[6], 1, 100) / 100 * c.maxHp; syncCar(c);
      p.h.group.visible = false;
    } else {
      if (p.car) peerCarOff(p);
      const h = p.h, sp = Math.hypot(vx, vz); h.group.visible = true; h.group.position.set(x, y, z); h.group.rotation.set(0, yaw, 0); h.yaw = yaw;
      h.vx = sp > 25 ? 0 : damp(h.vx || 0, vx, 14, dt); h.vz = sp > 25 ? 0 : damp(h.vz || 0, vz, 14, dt); h.anim.fwd = 1; h.anim.aim = (st.f & 2) ? 1 : 0; h.anim.pitch = lerp(s0.pi, s1.pi, k);
      if (dead && !h.anim.dead){ h.anim.dead = true; h.anim.deadT = 0; h.anim.fallDir = -1; } else if (!dead && h.anim.dead){ h.anim.dead = false; h.anim.deadT = 0; h.group.rotation.x = 0; }
      if (h.anim.dead) h.anim.deadT += dt;
      const wn = WORDER[p.w] || 'fists'; if (h.curW !== wn){ h.curW = wn; h.gun.geometry = GUN_GEO[wn] || GUN_GEO.pistol; h.anim.hold = WEAPONS[wn] ? WEAPONS[wn].hold : null; }
      animHuman(h, dt);
    }
  }
  updateTags();
}
const _tv = V3();
function updateTags(){
  if (!NET.peers.size) return;
  const W2 = innerWidth / 2, H2 = innerHeight / 2;
  for (const p of NET.peers.values()){
    const t = p.tag; if (!p.buf.length){ t.style.display = 'none'; continue; }
    _tv.set(p.x, p.y + (p.car ? 2.7 : 2.15), p.z); const d = _tv.distanceTo(camera.position); _tv.project(camera);
    if (_tv.z > 1 || d > 170 || Math.abs(_tv.x) > 1.1 || Math.abs(_tv.y) > 1.1){ t.style.display = 'none'; continue; }
    t.style.display = ''; t.style.transform = `translate(${(_tv.x * W2 + W2).toFixed(1)}px,${(-_tv.y * H2 + H2).toFixed(1)}px) translate(-50%,-100%) scale(${clamp(1.25 - d / 160, .62, 1.1).toFixed(2)})`;
    p.hpEl.style.width = clamp(p.hp, 0, 100) + '%';
    const lbl = (p.crown ? '1등 ' : '') + (p.flags & 8 ? NET.md === 'arena' ? '보호 ' : '평화 ' : '') + p.name + (p.ws ? ' ' + '★'.repeat(p.ws) : '') + (d > 60 ? ` · ${Math.round(d)}m` : '');
    if (p.nameEl.textContent !== lbl) p.nameEl.textContent = lbl;
  }
}
let netFlags = () => 0;   // 슬라이딩, 숨기, 활공 (72_roof.js)
let peerMate = () => false;   // 같은 편인지 (64_arena.js가 정한다)
function rayPeers(o, d, maxT){
  let best = null;
  for (const p of NET.peers.values()){
    if (peerMate(p) || !p.buf.length || (p.flags & 1) || (p.flags & 8)) continue;
    if (p.car){ const t = rayCar(o, d, p.car); if (t > 0 && t < maxT && (!best || t < best.t)) best = { t, p, head: false, car: true }; continue; }
    const r = rayHuman(o, d, p.h); if (r.t > 0 && r.t < maxT && (!best || r.t < best.t)) best = { t: r.t, p, head: r.head };
  }
  if (best){ best.x = o.x + d.x * best.t; best.y = o.y + d.y * best.t; best.z = o.z + d.z * best.t; }
  return best;
}
// 내 총알이 다른 플레이어에게 맞았는지 (맞으면 true)
function netTryHit(o, d, r, w, wname, muzzle, first){
  if (!NET.on || !NET.peers.size || NET.peace) return false;
  const pr = rayPeers(o, d, r && r.point ? o.distanceTo(r.point) : w.range); if (!pr) return false;
  const dmg = Math.round(w.dmg * (pr.head ? 2.6 : 1) * NET_DMG * (pr.car ? .35 : 1));
  if (isBot(pr.p.id) && NET.host === NET.id) botHurt(pr.p.id, dmg, NET.id); else netSend({ t: 'hit', to: pr.p.id, dmg, head: pr.head ? 1 : 0, w: wname }); fxImpact(pr.x, pr.y, pr.z, pr.car ? 'metal' : 'flesh');
  const pt = V3(pr.x, pr.y, pr.z); fxTracer(muzzle, pt); if (first) netShot(muzzle, pt, wname, pr.car ? 'metal' : 'flesh');
  hitMarker(false); popText(pr.x + .3, pr.y + .6, pr.z, String(dmg), '#ffe08a');
  if (pr.head && !pr.car) popText(pr.x, pr.y + .4, pr.z, '헤드샷!', '#ff5a3c');
  return true;
}
function netShot(muzzle, pt, wname, kind){ if (NET.on && !netAlone()) netSend({ t: 'shot', f: [r2(muzzle.x), r2(muzzle.y), r2(muzzle.z)], to: [r2(pt.x), r2(pt.y), r2(pt.z)], w: wname, k: kind, tc: COS.tracer || undefined }); }
function netOutfit(o){ const i = OUTFITS.indexOf(o); if (i < 0) return; NET.outfit = i; try { localStorage.setItem('streetheat.outfit', i); } catch (e){} netSend({ t: 'outfit', o: i }); }
// 서버가 하루에 받아 주는 글에는 한도가 있다. 볼 사람이 없으면 2초에 한 번, 보이지 않을 만큼 멀면 1초에 세 번만 알린다
const netFar = () => { let d = 1e9; const w = nowPos(); for (const p of NET.peers.values()) if (!p.bot) d = Math.min(d, p.buf.length ? Math.hypot(p.x - w.x, p.z - w.z) : 0); return d; }, netAlone = () => { for (const p of NET.peers.values()) if (!p.bot) return false; return true; };
let netMore = () => {};   // 같이 탄 차에 관한 소식 (98e_pal.js)
function netTick(dt){
  updatePings(dt);
  if (NET.want && !NET.ws){ NET.retryT -= dt; if (NET.retryT <= 0) netConnect(); }
  updatePeers(dt);
  if (!NET.on) return;
  const P = player, dead = P.dead;
  if (dead && !NET.wasDead){ const lb = NET.lastBy && gameT - NET.lastBy.t < 6 ? NET.lastBy.id : NET.lastBoom && gameT - NET.lastBoom.t < 6 ? NET.lastBoom.id : null; netSend({ t: 'dead', by: lb }); NET.lastBy = NET.lastBoom = null; }
  if (NET.wasDead && !dead) NET.protT = gameT + 3;
  NET.wasDead = dead;
  NET.pingT -= dt; if (NET.pingT <= 0){ NET.pingT = 4; netSend({ t: 'pi', c: Math.round(performance.now()) }); }
  const c = P.inCar ? P.car : null, aim = typeof isAiming === 'function' && isAiming(), moving = c ? Math.abs(c.vF) > .3 : Math.hypot(P.vx, P.vz) > .2, sig = (dead ? 1 : 0) | (aim ? 2 : 0) | (c ? 4 : 0) | (moving ? 8 : 0) | (NET.pal ? 16 : 0);
  // 움직이기 시작하거나 멈추거나 차에 타고 내리는 순간은 기다리지 않고 바로 알린다
  NET.sendT -= dt; NET.gapT = (NET.gapT || 0) + dt; NET.farT = (NET.farT || 0) - dt; if (NET.farT <= 0){ NET.farT = .4; const f = netFar(); if (f < 320 && NET.far >= 320) NET.sendT = 0; NET.far = f; } if (sig !== NET.sig && NET.gapT > .045 && NET.far < 1e9) NET.sendT = 0; if (NET.sendT > 0) return; NET.sig = sig; NET.gapT = 0; NET.sendT = NET.far >= 1e9 ? 2 : NET.far > 320 ? .35 : c && moving ? NET.fast ? .062 : .08 : moving || aim ? .095 : .4;
  const m = { t: 's', T: Math.round(performance.now()), p: c ? [r2(c.x), r2(c.y), r2(c.z)] : [r2(P.pos.x), r2(P.pos.y), r2(P.pos.z)], y: r3(c ? c.yaw : P.yaw), w: Math.max(0, WORDER.indexOf(P.cur || 'fists')), f: (dead ? 1 : 0) | (aim ? 2 : 0) | (c ? 4 : 0) | (NET.peace || SZ.in || (AR.on && gameT < NET.protT) ? 8 : 0) | netFlags(), hp: Math.round(P.hp), pi: r3(cam.pitch), ws: W.stars };
  if (c) m.c = [CAR_KEYS.indexOf(c.type), c.paint, r2(c.vF), r3(c.steer), r3(c.slope || 0)]; netMore(m, c);
  NET.ls = m; netSend(m);
}
// ---------- 화면: 접속 표시·채팅·처치 알림·접속자 목록 ----------
function updateNetUI(){
  const pill = $('netpill'), on = NET.on, n = NET.peers.size + 1;
  pill.classList.toggle('hidden', !NET.want && !on);
  let top = NET.k, topP = null; for (const p of NET.peers.values()){ p.crown = false; if (p.k > top){ top = p.k; topP = p; } } if (topP && top > 0) topP.crown = true; NET.crown = !topP && NET.k > 0;
  const hum = [...NET.peers.values()].filter(p => !p.bot).length + 1; pill.textContent = on && !NET.status ? !netAvail() ? '혼자 하는 대전' : NET.md === 'arena' ? `${netRoom()} · 사람 ${hum}명${NET.rtt ? ` · ${NET.rtt}ms` : ''}` : `${netRoom()} · ${n}명 · 처치 ${NET.k}${NET.crown ? ' (1등)' : ''}${NET.peace ? ' · 평화' : ''}${NET.rtt ? ` · ${NET.rtt}ms` : ''}` : NET.status || '오프라인';
  pill.classList.toggle('off', !on);
  $('bChat').classList.toggle('hidden', !on);
  const b = $('bNet'); if (b) b.textContent = AR.on ? '대전 나가기' : NET.want ? '온라인 나가기' : '온라인 접속';
  const L = $('netlist'); if (L && !L.classList.contains('hidden')) renderNetList();
}
function renderNetList(){
  const L = $('netlist'); L.innerHTML = '';
  const pb = document.createElement('button'); pb.className = 'nlb'; pb.textContent = NET.peace ? '평화 모드 끄기 (PvP 켜기)' : '평화 모드 켜기 (총격 안 받음)'; pb.addEventListener('click', e => { e.stopPropagation(); NET.peace = !NET.peace; notify(NET.peace ? '평화 모드: 다른 플레이어와 서로 맞지 않아요' : '평화 모드를 껐어요', 2.5); updateNetUI(); renderNetList(); }); L.appendChild(pb);
  const rows = [{ name: NET.name + ' (나)', k: NET.k }, ...[...NET.peers.values()].map(p => ({ name: p.name, k: p.k, p }))].sort((a, b) => b.k - a.k);
  for (const r of rows){ const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = (r.p ? r.p.crown : NET.crown) ? `1등 ${r.name}` : r.name; if (r.p) b.style.color = nameColor(r.p.id); s.textContent = '처치 ' + r.k; d.append(b, s);
    if (r.p){ const tb = document.createElement('button'); tb.className = 'nlt'; tb.textContent = '이동'; tb.addEventListener('click', e => { e.stopPropagation(); netTeleport(r.p); }); d.appendChild(tb); } L.appendChild(d); }
}
function addFeed(kf, text, me, name){
  const box = $('chatlog'), d = document.createElement('div'); d.className = 'cl' + (me ? ' me' : '') + (kf ? ' kf' : '');
  if (kf) d.textContent = kf; else { const b = document.createElement('b'); b.textContent = name + ' '; d.append(b, document.createTextNode(text)); }
  box.appendChild(d); while (box.children.length > 7) box.firstChild.remove(); setTimeout(() => d.classList.add('old'), 14000);
}
function openChat(){ if (!NET.on) return; for (const k in keys) keys[k] = false; inp.fire = inp.aim = false; document.body.classList.add('chatting'); $('chatF').classList.remove('hidden'); const i = $('chatI'); i.value = ''; i.focus(); NET.typing = true; if (document.pointerLockElement) document.exitPointerLock(); }
function closeChat(){ document.body.classList.remove('chatting'); $('chatF').classList.add('hidden'); NET.typing = false; $('chatI').blur(); if (started && !paused && !IS_TOUCH) tryLock(); }
function netInit(){
  try { NET.outfit = clamp(+localStorage.getItem('streetheat.outfit') || 0, 0, OUTFITS.length - 1); } catch (e){}
  lobbyInit();
  for (const b of document.querySelectorAll('#qchat button')) b.addEventListener('click', e => { e.preventDefault(); netSend({ t: 'chat', m: b.textContent }); closeChat(); });
  $('chatF').addEventListener('submit', e => { e.preventDefault(); const v = nclean($('chatI').value, 120); if (v) netSend({ t: 'chat', m: v }); closeChat(); });
  $('chatI').addEventListener('keydown', e => { if (e.key === 'Escape'){ e.preventDefault(); closeChat(); } e.stopPropagation(); });
  $('bChat').addEventListener('click', e => { e.stopPropagation(); openChat(); });
  $('netpill').addEventListener('click', e => { e.stopPropagation(); const L = $('netlist'); L.classList.toggle('hidden'); if (!L.classList.contains('hidden')) renderNetList(); });
  $('bNet').addEventListener('click', () => { if (NET.want) netLeave(); else { NET.md = 'city'; NET.code = ''; netConnect(); } });
  addEventListener('keydown', e => {
    if (NET.typing || (e.target && e.target.tagName === 'INPUT')) return;
    if ((e.key === 'Enter' || e.code === 'KeyT') && NET.on && started && !paused){ e.preventDefault(); openChat(); }
    if (e.code === 'Tab' && NET.on){ e.preventDefault(); const L = $('netlist'); if (L.classList.contains('hidden')){ L.classList.remove('hidden'); renderNetList(); } }
  });
  addEventListener('keyup', e => { if (e.code === 'Tab' && NET.on) $('netlist').classList.add('hidden'); });
  updateNetUI();
}
function netRadar(dot){ for (const p of NET.peers.values()) if (p.buf.length) dot(p.x, p.z, '#39d0ff', 4.4, true); for (const q of NET.pings) dot(q.x, q.z, '#39d0ff', 6, true); }

// ---------- 친구에게 이동 · 지도 핑 ----------
function netTeleport(p){
  const P = player; if (W.stars > 0) return notify('수배 중에는 이동할 수 없어요', 2); if (P.dead) return;
  if (gameT - (NET.tpT ?? -99) < 20) return notify(`${Math.ceil(20 - (gameT - NET.tpT))}초 뒤에 다시 이동할 수 있어요`, 2);
  NET.tpT = gameT; if (P.inCar) playerExitCar(false);
  const q = { x: p.x + 3, z: p.z + 2 }; landClamp(q, .5); collideCircle(q, .4); P.pos.set(q.x, groundY(q.x, q.z), q.z); P.vx = P.vz = 0; camSm = null; $('netlist').classList.add('hidden'); notify(`${p.name}님 곁으로 이동했어요`, 2.5);
}
function netPing(w){ if (NET.on && w) netSend({ t: 'ping', x: r2(w.x), z: r2(w.z) }); }
const PING_BEAM = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 70, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0x39d0ff, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); PING_BEAM.geometry.translate(0, 35, 0);
function addPing(x, z, name, quiet){ NET.pings = NET.pings.filter(q => { if (q.name === name) scene.remove(q.b); return q.name !== name; }); const b = PING_BEAM.clone(); b.position.set(x, groundY(x, z), z); scene.add(b); NET.pings.push({ x, z, name, t: 20, b }); if (!quiet) addFeed(null, '지도에 위치를 표시했어요 ', false, name); tone(990, 1320, .1, .04, 'sine'); }
function updatePings(dt){ for (let i = NET.pings.length - 1; i >= 0; i--){ const q = NET.pings[i]; q.t -= dt; if (q.t <= 0){ scene.remove(q.b); NET.pings.splice(i, 1); } } }
