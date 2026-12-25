// =================== 친구 차에 같이 타기: 옆자리와 뒷자리, 창밖으로 쏘기, 운전대 넘겨받기, 세워 둔 차 함께 쓰기 ===================
// 타는 사람은 '버스에 몰래 타기'(72_roof.js의 HID)처럼 차에 붙어 다닌다. 차를 움직이는 것은 언제나 운전하는 사람의 화면이다
const MATE = { id: '', seat: 1, c: null, yaw: 0, cy: 0, look: 0, k: 0, tm: 0, mute: false, safe: false, rt: 0, nx: 0 };
const _plV = V3(), _plQ = new THREE.Quaternion(), _plE = new THREE.Euler(), palOn = () => HID.k === 'pal';
// 목록에 빠져 있던 차도 친구 화면에 제 모습으로 나오게 한다 (경차가 세단으로 보였다)
for (const k of Object.keys(CAR_T)) if (!CAR_KEYS.includes(k)) CAR_KEYS.push(k);
// 자리: 옆(x), 높이(y), 앞뒤(z), 어떻게 앉는지(p), 밖으로 내미는 쪽(o). 0번이 운전석이고, 차 안이 보이지 않는 차는 몸을 감춘다
const SEATV = new Map();
function palSeats(c){
  const t = c.t, was = SEATV.get(c.type); if (was) return was; const y = t.sy ?? Math.min(t.h1 - .9 + (t.dy || 0), t.h2 - 1.46), z = t.dz ?? t.cabO + .1, L = [], car = (x, zz, o) => L.push({ x, y, z: zz, p: 'car', o });
  if (t.rail || t.barr || t.plane || c.type === 'jet' || c.type === 'fork' || t.stand) return [];
  if (c.type === 'sleigh') L.push({ x: 0, y: .1, z: .1, p: 'hide' }, { x: -.4, y: .65, z: -.75, p: 'sit' }, { x: .4, y: .65, z: -.75, p: 'sit' }); else if (c.type === 'tractor') L.push({ x: 0, y: .1, z: 0, p: 'bike' }, { x: -.94, y: 1.38, z: -1.12, p: 'sit' }); else if (c.type === 'amph') L.push({ x: 0, y: .6, z: 1.95, p: 'bike' }, { x: .6, y: 1.7, z: -1.75, p: 'sit' }, { x: -.6, y: 1.7, z: -1.75, p: 'sit' }, { x: .74, y: 1.7, z: .72, p: 'sit' });
  else if (c.type === 'dinghy') L.push({ x: 0, y: -.33, z: -.62, p: 'bike' }, { x: .42, y: .02, z: .5, p: 'sit' }, { x: -.42, y: .02, z: .5, p: 'sit' }); else if (c.type === 'rick') L.push({ x: 0, y: .1, z: -.75, p: 'bike' }, { x: 0, y: .34, z: -.98, p: 'sit' });
  else if (t.bike || t.open){ const b = -(t.rz ?? .18), s = t.animal ? .44 : .5; L.push({ x: 0, y: -.04 + (t.ry || 0), z: b, p: 'bike' }, { x: 0, y: .02 + (t.ry || 0), z: b - s, p: 'pal' }); }
  else if (c.type === 'boat') L.push({ x: 0, y: 0, z: 0, p: 'hide' }, { x: -.45, y: .44, z: -.52, p: 'sit' }, { x: .44, y: .44, z: -2.3, p: 'sit' }, { x: -.44, y: .44, z: -2.3, p: 'sit' }); else if (t.fly || t.boat || t.tank || t.space) for (let i = 0; i < (t.tank ? 2 : 4); i++) L.push({ x: 0, y: .5, z: z - .4 * i, p: 'hide' });
  else { car(t.tri ? 0 : .4, z, 1); if (t.tri){ car(.3, z - 1.05, 1); car(-.3, z - 1.05, -1); } else { car(-.4, z, -1); if (t.cabL >= 2.1){ const r = z - Math.min(1.05, t.cabL * .4); car(-.42, r, -1); car(.42, r, 1); } } }
  SEATV.set(c.type, L); return L;
}
const palVis = (c, s) => s.p !== 'hide' && (s.p !== 'car' || seatable(c));
// 사람을 자리에 앉힌다. aim이 있으면 창밖으로 몸을 내밀어 바라보는 쪽을 겨눈다
function palPut(h, c, s, dt, k, yaw){
  const G = h.group; c.group.updateMatrixWorld(true); const M = (c.chassis || c.group).matrixWorld, out = s.p === 'car' ? k : 0; _plV.set(s.x + (s.o || 0) * .42 * out, s.y + .5 * out, s.z + .1 * out).applyMatrix4(M); G.position.copy(_plV);
  _plQ.setFromRotationMatrix(M); G.quaternion.copy(_plQ); if (k > .02){ _plE.set(0, yaw, 0); G.quaternion.slerp(_plQ.setFromEuler(_plE), k); } G.updateMatrixWorld(); const a = h.anim; a.pal = s.p; a.palK = k; a.ride = s.p === 'bike' || k < .02; a.drive = s.p === 'bike' || s.p === 'pal' ? 0 : 1; a.steer = a.gas = 0; a.fwd = a.side = 0; a.twist = 0; a.em = '';
}
const animHumanPL = animHuman;
animHuman = function(h, dt){
  animHumanPL(h, dt); const a = h.anim; if (!a.pal || a.dead) return; const B = h.bones, R = (i, x, y = 0, z = 0) => B[i].rotation.set(x, y, z), k = a.palK || 0, low = a.pal === 'pal' ? .95 : .53;
  if (k < .02){ if (a.pal === 'car' || a.pal === 'sit'){ const s = Math.sin(performance.now() * .0013 + (h.seed || 0)) * .02; R(HB.armL, -.5 + s, 0, .1); R(HB.armR, -.5 - s, 0, -.1); R(HB.foreL, -.86, 0, -.12); R(HB.foreR, -.86, 0, .12); R(HB.head, .03, Math.sin(performance.now() * .0004 + (h.seed || 0)) * .5, 0); } else if (a.pal === 'pal'){ R(HB.armL, -.82, -.34, .2); R(HB.armR, -.82, .34, -.2); R(HB.foreL, -.95, 0, -.45); R(HB.foreR, -.95, 0, .45); } return; }
  // 앉은 채로 겨눈다: 허리 아래만 앉은 자세로 바꾸고, 총도 낮아진 만큼 함께 내린다
  const d = B[HB.hips].position.y - low; B[HB.hips].position.y = low; h.gun.position.y -= d; if (h.gun2) h.gun2.position.y -= d; R(HB.thighL, -1.45, 0, .16); R(HB.thighR, -1.45, 0, -.16); R(HB.shinL, 1.2); R(HB.shinR, 1.2); R(HB.footL, .1); R(HB.footR, .1);
};
function palFree(h){ const a = h.anim; if (!a.pal) return; a.pal = ''; a.palK = 0; a.ride = false; a.drive = 0; h.group.rotation.set(0, h.yaw || 0, 0); }
// ---------- 누가 어디에 앉았나 ----------
const ridersOf = id => { const L = []; for (const q of NET.peers.values()) if (q.st && q.st.r && q.st.r[0] === id && !(q.flags & 1)) L.push(q); return L; };
function seatFor(c, id){ const S = palSeats(c), T = new Set(ridersOf(id).map(q => q.st.r[1] | 0)); for (let i = 1; i < S.length; i++) if (!T.has(i)) return i; return 0; }
function palNear(){
  const P = player; if (!NET.on || NET.md !== 'city' || P.dead || P.inCar || HID.k || ROOM.cur) return null; let b = null, bd = 1e9; for (const c of cars){ if (!c.remote || !c.peer || c.dead || Math.abs(c.y - P.pos.y) > c.t.h2 + 1.2 || Math.hypot(c.vx, c.vz) > 8 || palSeats(c).length < 2) continue;
    const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), dx = P.pos.x - c.x, dz = P.pos.z - c.z, lx = Math.abs(dx * -fz + dz * fx), lz = Math.abs(dx * fx + dz * fz); if (lx < c.t.W / 2 + 2.1 && lz < c.t.L / 2 + 1.5){ const d = lx + lz; if (d < bd){ bd = d; b = c; } } } return b;
}
const palHint = c => seatFor(c, c.peer.id) ? `${c.peer.name}님 차에 같이 타기` : `${c.peer.name}님 차 (자리가 없어요)`;
// ---------- 타기와 내리기 ----------
function palIn(c){
  const P = player, p = c.peer, n = seatFor(c, p.id); if (!n) return notify('자리가 없어요', 2); endGlide(); RS.c = null; Object.assign(HID, { k: 'pal', c, x: 0, z: 0, y: P.pos.y, t: 0, n: c.t.name, seen: true, stars: W.stars, bx: P.pos.x, bz: P.pos.z }); Object.assign(MATE, { id: p.id, seat: n, c, yaw: c.yaw, cy: cam.yaw, look: 0, k: 0, rt: 0 });
  P.vx = P.vz = P.vy = 0; P.onGround = true; P.anim.aim = 0; NET.pal = true; camSm = null; sfx('door'); inp.fire = inp.jump = false; if (!WEAPONS[P.cur] || WEAPONS[P.cur].melee || WEAPONS[P.cur].rocket) swapWeapon(P.weapons.smg ? 'smg' : 'pistol'); notify(`${p.name}님 차에 탔어요. 창밖으로 쏠 수도 있어요`, 3); hintOnce('pal1', '친구가 내리면 운전대를 이어받아요');
}
function palClear(){ const P = player; HID.k = ''; HID.c = null; MATE.id = ''; MATE.c = null; MATE.nx = 0; NET.pal = false; palFree(P); P.group.visible = true; P.anim.aim = 0; SEE.t = 0; camSm = null; }
function palOut(eject, msg){
  const P = player, c = MATE.c; palClear(); if (c && cars.includes(c)){ const d = c.driver, v = Math.hypot(c.vx, c.vz); P.inCar = true; P.car = c; playerExitCar(!!eject); c.driver = d; if (v > 13 && !c.t.fly && P.onGround){ P.vx = c.vx * .55; P.vz = c.vz * .55; P.vy = 3; P.onGround = false; RF.top = P.pos.y; } } P.group.rotation.set(0, P.yaw, 0); if (msg) notify(msg, 2.5);
}
// 운전하던 친구가 내리거나 나가면 남은 사람이 운전대를 잡는다
function palTake(c, name){ const P = player; palClear(); c.ai = null; c.occupants = 0; c.driver = 'player'; c.everPlayer = true; P.inCar = true; P.car = c; P.vx = P.vz = 0; cam.carLook = 0; cam.carLookT = 0; notify(name ? `${J(name, '이')} 내려서 이제 내가 운전해요` : '이제 내가 운전해요', 3); sfx('door'); updateHUD(true); }
function palStep(dt){
  const P = player, p = NET.peers.get(MATE.id), c = p && p.car; HID.t += dt; HID.seen = true; HID.seenT = 1; if (P.dead) return palClear(); if (!c || c.dead || !cars.includes(c)){ const w = MATE.c; MATE.lost = (MATE.lost || 0) + dt; if (MATE.lost > (MATE.nx || .5)) MATE.nx && w && !w.dead && !w.remote && cars.includes(w) ? palTake(w, '') : palOut(false, '차에서 내렸어요'); return; } MATE.lost = MATE.nx = 0; if (MATE.c !== c){ MATE.c = HID.c = c; MATE.yaw = c.yaw; }
  // 두 사람이 같은 자리를 고르면 번호가 뒤인 사람이 옮겨 앉는다
  MATE.rt -= dt; if (MATE.rt <= 0){ MATE.rt = .6; if (ridersOf(MATE.id).some(q => (q.st.r[1] | 0) === MATE.seat && q.id < NET.id)){ const n = seatFor(c, MATE.id); if (!n) return palOut(false, '자리가 없어요'); MATE.seat = n; NET.sendT = 0; } }
  const S = palSeats(c), s = S[MATE.seat] || S[1]; if (!s) return palOut(false); const w = curW(), gun = !!w && !w.melee && !w.rocket, want = gun && (inp.fire || isAiming() || P.aimHold > 0);
  // 차가 돌면 눈길도 함께 돈다. 한동안 가만히 있으면 앞을 본다
  const da = angDiff(MATE.yaw, c.yaw); MATE.yaw = c.yaw; if (Math.abs(angDiff(MATE.cy, cam.yaw)) > .004 || Math.abs(cam.pitch - (MATE.cp || 0)) > .004 || want) MATE.look = 2.2; else MATE.look -= dt; cam.yaw += da; if (MATE.look <= 0 && Math.hypot(c.vx, c.vz) > 3){ cam.yaw += angDiff(cam.yaw, c.yaw) * (1 - Math.exp(-1.6 * dt)); cam.pitch = damp(cam.pitch, -.16, 1.6, dt); } MATE.cy = cam.yaw; MATE.cp = cam.pitch;
  MATE.k = damp(MATE.k, want ? 1 : 0, want ? 11 : 6, dt); if (MATE.k < .02) MATE.k = 0; P.vx = P.vz = P.vy = 0; P.onGround = true; P.anim.air = false; P.anim.hold = w ? w.hold : null; P.anim.aim = want ? damp(P.anim.aim, 1, 14, dt) : damp(P.anim.aim, 0, 10, dt); P.anim.pitch = cam.pitch + .05; P.yaw = MATE.k > .3 ? cam.yaw : c.yaw;
  palPut(P, c, s, dt, MATE.k, cam.yaw); P.group.visible = palVis(c, s); animHuman(P, dt); RF.top = RF.y = P.pos.y;
  if (inp.swapPress){ swapWeapon(inp.swapPress); inp.swapPress = 0; } if (inp.reloadPress){ inp.reloadPress = false; startReload(); } if (inp.camPress){ inp.camPress = false; cam.mode = ((cam.mode || 0) + 1) % 3; } inp.jump = inp.grenPress = false; if (!gun && inp.fire){ inp.fire = false; notify('차 안에서는 쏘는 총만 쓸 수 있어요', 2); } P.group.updateMatrixWorld(true); weaponTick(dt);
  if (inp.carPress){ inp.carPress = false; if (HID.t > .4) return palOut(false); } if (p.buf.length && performance.now() - p.off - p.buf[p.buf.length - 1].t > 3200) hintNow(`${p.name}님을 다시 잇는 중이에요`); else if (HID.t < 5) hintNow(IS_TOUCH ? '하차를 누르면 내려요' : '<kbd>F</kbd> 내리기');
}
const hideStepPL = hideStep, hideOutPL = hideOut, netFlagsPL = netFlags, peerMatePL = peerMate, damagePlayerPL = damagePlayer, tryEnterCarPL = tryEnterCar, nearCarPL = nearCar, updateHUDPL = updateHUD, updatePeersPL = updatePeers, removePeerPL = removePeer, explodeCarPL = explodeCar;
hideStep = function(dt){ return palOn() ? palStep(dt) : hideStepPL(dt); };
hideOut = function(msg){ return palOn() ? palOut(false, msg) : hideOutPL(msg); };
netFlags = () => palOn() ? netFlagsPL() & ~64 : netFlagsPL();
// 같은 차에 탄 사람끼리는 맞지 않는다
peerMate = p => peerMatePL(p) || (palOn() && (p.id === MATE.id || (p.st && p.st.r && p.st.r[0] === MATE.id))) || !!(player.inCar && p.st && p.st.r && p.st.r[0] === NET.id);
damagePlayer = function(dmg, from){ if (MATE.safe) return; if (!palOn()) return damagePlayerPL(dmg, from); HID.k = ''; try { return damagePlayerPL(dmg * .55, from); } finally { if (player.dead) palClear(); else HID.k = 'pal'; } };
tryEnterCar = function(){ const c = palNear(), n = c && nearCar(); return c && n === c ? palIn(c) : tryEnterCarPL(); };
// 가까운 차: 친구 차와 내 앞의 차 가운데 더 가까운 쪽
nearCar = function(){
  if (HID.k) return null; const P = player, q = palNear(), hid = []; for (const c of cars) if (c.remote && !c.dead){ c.dead = true; hid.push(c); } let n = null; try { n = nearCarPL(); } finally { for (const c of hid) c.dead = false; } if (!q || !n) return q || n; const d = c => { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), dx = P.pos.x - c.x, dz = P.pos.z - c.z; return Math.max(0, Math.abs(dx * -fz + dz * fx) - c.t.W / 2) + Math.max(0, Math.abs(dx * fx + dz * fz) - c.t.L / 2); }; return d(q) <= d(n) + .3 ? q : n;
};
updateHUD = function(force){ updateHUDPL(force); if (!palOn() || !MATE.c) return; hud.speedo.classList.remove('hidden'); hud.speedo.firstChild.nodeValue = Math.round(Math.abs(MATE.c.vF) * 3.6); if (IS_TOUCH){ tbSet(tb.car, '하차'); tb.car.classList.add('lit'); } };
// ---------- 세워 둔 차 함께 쓰기: 친구가 내린 차는 내 화면에도 남고, 누가 타면 모두에게서 그 차가 움직인다 ----------
peerCarOff = (p, gone) => {
  const c = p.car, me = palOn() && MATE.c === c && !c.dead; p.car = null; c.peer = null;
  // 색만 바꾼 같은 차면 새로 그리고 그대로 타고 간다
  if (!gone && c.nid && p.st && (p.st.f & 4) && p.st.c && p.st.c[5] === c.nid){ p.swap = false; if (me) MATE.c = HID.c = null; return removeCar(c); }
  // 이 차를 벌써 다른 사람이 몰고 있으면 그 사람 차에 이어서 탄다. 여럿이 타고 있었으면 앞자리에 앉은 사람부터 운전대를 잡는다
  const o = c.nid && [...NET.peers.values()].find(q => q !== p && q.car && q.car.nid === c.nid); if (me){
    if (o){ MATE.id = o.id; MATE.c = HID.c = o.car; NET.sendT = 0; return removeCar(c); } c.remote = false; const q = ridersOf(p.id).filter(q => (q.st.r[1] | 0) < MATE.seat).sort((a, b) => a.st.r[1] - b.st.r[1])[0]; if (!q) return palTake(c, p.name);
    c.ai = c.driver = null; c.occupants = 0; Object.assign(MATE, { id: q.id, nx: 3, lost: 0 }); NET.sendT = 0; return;
  }
  if (o || gone || p.swap || NET.md !== 'city' || !c.nid || c.dead || Math.hypot(c.x - nowPos().x, c.z - nowPos().z) > 260 || (c.t.fly && c.y > surfY(c.x, c.z) + 3)){ p.swap = false; return removeCar(c); }
  c.remote = false; c.driver = null; c.occupants = 0; c.left = gameT; if (c.rider) c.rider.group.visible = false;
  // 세워 둔 차가 너무 많아지면 멀리 있는 것 가운데 오래된 것부터 치운다
  const w = nowPos(), L = cars.filter(q => q.nid && !q.remote && !q.driver && q !== c && q !== player.car && Math.hypot(q.x - w.x, q.z - w.z) > 45); if (L.length > 7) removeCar(L.sort((a, b) => (a.left || 0) - (b.left || 0))[0]);
};
peerCarOk = (p, st, type) => { const c = p.car, n = st.c[5], paint = typeof st.c[1] === 'string' ? st.c[1].slice(0, 9) : ''; if (c.type !== type || (n && c.nid && c.nid !== n)) return false; if (paint && c.paint0 && paint !== c.paint0){ p.swap = true; return false; } return true; };
const peerCarNewPL = peerCarNew;
peerCarNew = (p, st, type, x, z, yaw) => {
  const n = typeof st.c[5] === 'string' ? st.c[5].slice(0, 8) : ''; let c = n && cars.find(q => q.nid === n && !q.remote && q.type === type && !q.dead); if (c && c === player.car){ if (p.id < NET.id) c.nid = newKey(6); c = null; }
  if (c){ c.occupants = 1; c.driver = null; c.held = false; if (RS.c === c) RS.c = null; } else c = peerCarNewPL(p, st, type, x, z, yaw); c.nid = n; c.paint0 = typeof st.c[1] === 'string' ? st.c[1].slice(0, 9) : ''; return c;
};
netMore = (m, c) => { if (NET.md !== 'city') return; if (c){ if (!c.nid) c.nid = newKey(6); m.c.push(c.nid, clamp(Math.round(c.hp / c.maxHp * 100), 1, 100)); } else if (palOn()) m.r = [MATE.id, MATE.seat]; };
removePeer = function(p){ if (p.car){ const c = p.car; if (palOn() && MATE.c === c) peerCarOff(p, true); } palFree(p.h); return removePeerPL(p); };
// 터지거나 없어진 차는 모두에게서 함께 없어진다
explodeCar = function(c, src){ const was = c.dead, r = explodeCarPL(c, src); if (!was && c.dead && c.nid && !MATE.mute) netX('cd', { n: c.nid, e: 1 }); return r; };
XIN.cd = (p, m) => { const c = cars.find(q => q.nid && q.nid === m.n && q !== player.car); if (!c) return; const o = c.peer; if (o){ o.goneN = m.n; o.goneT = gameT; } const in1 = palOn() && MATE.c === c; if (in1) palOut(true); if (o){ o.car = null; c.peer = null; c.remote = false; } if (!m.e) return removeCar(c); MATE.mute = true; MATE.safe = in1; try { explodeCar(c, 'net'); } finally { MATE.mute = MATE.safe = false; } };
// ---------- 다른 사람이 앉은 모습 ----------
updatePeers = function(dt){
  updatePeersPL(dt); let mine = 0; for (const p of NET.peers.values()){
    const r = p.st && !(p.flags & 1) && NET.md === 'city' ? p.st.r : null, own = r && r[0] === NET.id, c = r ? own ? (player.inCar ? player.car : null) : palOn() && r[0] === MATE.id ? MATE.c : (NET.peers.get(r[0]) || {}).car : null, on = r && r[0] !== p.id ? String(r[0]) : ''; if (own) mine++;
    if (on !== (p.on || '')){ if (on === NET.id) { notify(`${J(p.name, '이')} 내 차에 탔어요`, 2.5); sfx('door'); } else if (p.on === NET.id && NET.on) notify(`${J(p.name, '이')} 차에서 내렸어요`, 2); p.on = on; }
    if (c && !c.dead && !p.car){ const S = palSeats(c), s = S[r[1] | 0] || S[1]; if (s){ const h = p.h, aim = (p.flags & 2) ? 1 : 0; p.pk = damp(p.pk || 0, aim, 9, dt); if (p.pk < .02) p.pk = 0; palPut(h, c, s, dt, p.pk, p.yaw); h.group.visible = palVis(c, s); h.vx = h.vz = 0; h.anim.air = false; h.anim.aim = aim; p.x = h.group.position.x; p.z = h.group.position.z; p.y = c.y + .3 + (r[1] | 0) * .34; animHuman(h, dt); continue; } }
    if (p.h.anim.pal && !p.car) palFree(p.h);
    // 친구가 모는 차에는 친구가 보인다
    if (p.car && !p.car.t.bike && !p.car.t.open && !p.car.dead && seatable(p.car) && Math.hypot(p.x - camera.position.x, p.z - camera.position.z) < (LOW ? 24 : 45)){ const h = p.h, q = p.car, s = palSeats(q)[0]; if (s && s.p === 'car'){ palPut(h, q, s, dt, 0, 0); h.anim.pal = ''; h.anim.steer = clamp(q.steer * 2.2, -1, 1); h.anim.gas = clamp(q.vF * .1, 0, 1); const near = camera.position.distanceTo(h.group.position) < 1.6; h.group.visible = !near; q.seated = !near; animHuman(h, dt); continue; } } if (p.car && p.car.seated) p.car.seated = false; if (p.h.anim.drive && !p.h.anim.pal){ p.h.anim.drive = 0; p.h.anim.ride = false; }
  }
  // 차가 이번 화면에서 움직인 만큼 나도 다시 앉힌다
  if (palOn() && MATE.c && !player.dead){ const q = palSeats(MATE.c)[MATE.seat]; if (q){ palPut(player, MATE.c, q, 0, MATE.k, cam.yaw); player.group.visible = palVis(MATE.c, q); } }
  NET.fast = mine > 0; MATE.mine = mine; if (mine) hintOnce('pal2', '친구가 탔어요. 내가 내리면 친구가 운전대를 이어받아요');
};
