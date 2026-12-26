// =================== 몸놀림: 옥상 걷기, 사다리, 활공, 내려찍기, 슬라이딩, 차 지붕 타기, 숨기, 상황 단추 ===================
const RF = { up: false, y: 0, top: 0, slam: false, gl: null, cl: null, lad: [], ladT: 0, told: false }, RS = { c: null, n: null, x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, no: 0 }, SL = { t: 0, cd: 0, x: 0, z: 0, v: 0 }, HID = { k: '', c: null, x: 0, z: 0, t: 0, n: '', seen: false }, INV = { shield: 0, wing: 0, pick: 0, gog: 0 };
const padFloor = (x, z, y) => { let f = -1e9; for (const F of HFLOORS) if (x > F.x0 && x < F.x1 && z > F.z0 && z < F.z1 && y > F.h - .6 && F.h > f) f = F.h; return f; };
// ---------- 발밑: 지붕, 헬기장, 낮은 상자 위도 땅이다 ----------
const footYRF = footY, footingRF = footing;
footY = (x, z, y) => AR.on || y < .9 ? footYRF(x, z, y) : Math.max(footYRF(x, z, y), roofFloor(x, z, y + .05, .35), padFloor(x, z, y));
footing = function(P, dt){
  if (AR.on) return footingRF(P, dt); const x = P.pos.x, z = P.pos.z, base = groundY(x, z), y0 = P.pos.y - Math.min(0, P.vy) * dt, gy = Math.max(base, roofFloor(x, z, y0, P.onGround ? .5 : .45), padFloor(x, z, y0)); RF.up = gy > base + 2.2; RF.y = gy;
  if (P.pos.y <= gy){ const hard = -P.vy, air = !P.onGround; P.pos.y = !air && gy - P.pos.y > .16 ? Math.min(gy, P.pos.y + 6 * dt) : gy; P.vy = 0; P.onGround = true; if (air) landed(P, hard); }
  else if (P.onGround && !RS.c){ if (P.pos.y - gy < .5 && P.vy <= 0){ P.pos.y = gy; P.vy = 0; } else if (P.pos.y - gy >= .5){ P.onGround = false; RF.top = P.pos.y; } }
  if (!P.onGround) RF.top = Math.max(RF.top, P.pos.y); return gy;
};
function landed(P, v){
  const from = RF.top; RF.top = P.pos.y; if (RF.slam){ RF.slam = false; return shockwave(P.pos.x, P.pos.y, P.pos.z, clamp(from - P.pos.y, 3, 200)); }
  if (v > 15){ damagePlayer((v - 15) * 7, null); cam.kick -= .05; } if (v > 7){ sfx('thud', P.pos.x, P.pos.z, clamp(v / 16, .3, 1)); for (let k = 0; k < 8; k++){ const a = k * .785; FXN.emit(P.pos.x, P.pos.y + .1, P.pos.z, Math.cos(a) * 2.4, .5, Math.sin(a) * 2.4, .5, .3, .9, C_DUST, .4, 0, 3); } }
  if (RF.up && !RF.told){ RF.told = true; hintOnce('roof', IS_TOUCH ? '옥상이에요. 뛰어내리다가 점프를 한 번 더 누르면 천천히 내려가요' : '옥상이에요. 뛰어내리다가 Space를 한 번 더 누르면 천천히 내려가요'); }
}
// ---------- 사람을 날려 보내기: 고무탄, 충격파, 지게차가 함께 쓴다 ----------
function knock(h, vx, vy, vz, stun = 1.4){ if (h.dead || h.president) return; if (h.stun > 0) wake(h); h.air = { x: vx, y: vy, z: vz, n: 0, stun }; h.anim.aim = 0; h.anim.panic = true; }
function wake(h){ h.stun = 0; if (!h.dead){ h.anim.dead = false; h.anim.deadT = 0; h.group.rotation.x = 0; } }
// 기절: 쓰러져 있다가 일어난다
function stunHuman(h, t){ if (h.dead || h.president) return; h.stun = Math.max(h.stun || 0, t); h.anim.dead = true; h.anim.deadT = 0; h.anim.fallDir = -1; h.anim.aim = 0; h.vx = h.vz = 0; }
function humanFx(h, dt){
  const p = h.group.position, A = h.air;
  if (A){ A.y -= 15 * dt; p.x += A.x * dt; p.y += A.y * dt; p.z += A.z * dt; const f = footY(p.x, p.z, p.y); _gp.x = p.x; _gp.y = p.y; _gp.z = p.z; const n = collideCircle(_gp, .3); if (n){ p.x = _gp.x; p.z = _gp.z; const vn = A.x * n.x + A.z * n.z; if (vn < 0){ A.x -= n.x * vn * 1.7; A.z -= n.z * vn * 1.7; if (A.boing) sfxBoing(p.x, p.z); } }
    h.group.rotation.y = h.yaw += dt * 7; h.group.rotation.x = Math.sin(gameT * 9 + h.seed) * .5;
    if (p.y <= f && A.y < 0){ p.y = f; A.n++; if (A.boing && A.n < 4 && A.y < -3){ A.y *= -.62; A.x *= .8; A.z *= .8; sfxBoing(p.x, p.z); } else { h.air = null; h.group.rotation.x = 0; h.anim.panic = false; stunHuman(h, A.stun); sfx('thud', p.x, p.z, .5); } }
    h.vx = h.vz = 0; animHuman(h, dt); return true; }
  if (h.stun > 0){ h.stun -= dt; p.y = damp(p.y, footY(p.x, p.z, p.y), 12, dt); if (h.anim.deadT < 1.2) animHuman(h, dt); if (h.stun <= 0){ wake(h); if (h.kind === 'civ'){ h.state = 'flee'; h.fleeT = 8; h.threat = { x: player.pos.x, z: player.pos.z }; } else if (h.wokeFn) h.wokeFn(h); } return true; }
  return false;
}
const updateHumanRF = updateHuman, moveHumanRF = moveHuman;
updateHuman = function(h, dt, i){ if (!h.dead && (h.air || h.stun > 0) && humanFx(h, dt)) return; if (h.dead && (h.air || h.stun > 0)){ h.air = null; h.stun = 0; h.group.rotation.x = 0; } return updateHumanRF(h, dt, i); };
// 옥상에 있는 사람은 그 지붕 안에서만 움직인다
moveHuman = function(h, dt){
  const p = h.group.position; if (!p.rf) return moveHumanRF(h, dt); p.x += h.vx * dt; p.z += h.vz * dt; const B = h.roofB; if (B){ p.x = clamp(p.x, B.x0 + .7, B.x1 - .7); p.z = clamp(p.z, B.z0 + .7, B.z1 - .7); } collideCircle(p, .3);
  const f = Math.max(groundY(p.x, p.z), roofFloor(p.x, p.z, p.y + .1, .6)); if (p.y > f + .05){ h.vyy = (h.vyy || 0) - 17 * dt; p.y = Math.max(f, p.y + h.vyy * dt); } else { p.y = f; h.vyy = 0; }
};
const sfxBoing = (x, z) => { const v = clamp(1 - Math.hypot(x - camera.position.x, z - camera.position.z) / 45, 0, 1); if (v > .02){ tone(190, 620, .13, .09 * v, 'triangle'); tone(620, 260, .16, .07 * v, 'triangle', .12); } };
// ---------- 내려찍기: 높은 데서 떨어지는 동안 누르면 충격파를 일으킨다 ----------
const SHOCK = (() => { const m = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.visible = false; scene.add(m); return { m, t: 1, r: 8 }; })();
function shockwave(x, y, z, h){
  const r = clamp(4.5 + h * .16, 5, 15), P = player; SHOCK.t = 0; SHOCK.r = r; SHOCK.m.position.set(x, y + .12, z); shake = Math.max(shake, clamp(.4 + h * .012, .4, 1)); vib([40, 30, 90]); sfx('boom', x, z, .7); noiseHit(.5, 220, 'lowpass', .5); scorchMark(x, z); let n = 0;
  for (let k = 0; k < 26; k++){ const a = k / 26 * 6.283; FXN.emit(x + Math.cos(a), y + .2, z + Math.sin(a), Math.cos(a) * r * 1.5, RR(.6, 2), Math.sin(a) * r * 1.5, RR(.5, .9), .5, 2.2, C_DUST, .5, 0, 2.2); }
  for (const q of humans){ if (q.dead || q.ally) continue; const p = q.group.position, d = Math.hypot(p.x - x, p.z - z); if (d > r || Math.abs(p.y - y) > 2.6) continue; const k = 1 - d / r, ux = (p.x - x) / (d || 1), uz = (p.z - z) / (d || 1); if (q.kind !== 'civ' || k > .5) damageHuman(q, 18 + Math.min(70, h * .9) * k, 'player', { x: ux, z: uz }); n++; if (q.dead) q.fly = { x: ux * 7 * k, y: 4 + 3 * k, z: uz * 7 * k }; else knock(q, ux * (4 + 7 * k), 4 + 4 * k, uz * (4 + 7 * k), 2); }
  for (const c of cars){ if (c.dead || c.driver === 'player' || c.remote) continue; const d = Math.hypot(c.x - x, c.z - z); if (d > r || c.y > y + 3) continue; const k = 1 - d / r; c.vx += (c.x - x) / (d || 1) * 9 * k; c.vz += (c.z - z) / (d || 1) * 9 * k; carDamage(c, 40 * k, 'player'); }
  if (NET.on && !NET.peace) for (const p of NET.peers.values()){ const d = Math.hypot(p.x - x, p.z - z); if (d < r * .7 && Math.abs(p.y - y) < 2.6 && !(p.flags & 9)) netSend({ t: 'hit', to: p.id, dmg: Math.round(34 * (1 - d / r)), head: 0, w: 'fists' }); }
  scareAround(x, z, 30); stats.slam = (stats.slam || 0) + 1; achieve('slam'); popText(x, y + 2, z, n ? `충격파! ${n}명` : '쿵!', '#ffdf8a'); P.anim.crouch = 1;
}
function shockFrame(dt){ if (SHOCK.t >= 1){ SHOCK.m.visible = false; return; } SHOCK.t = Math.min(1, SHOCK.t + dt * 2.4); const e = 1 - (1 - SHOCK.t) ** 3; SHOCK.m.visible = true; SHOCK.m.scale.setScalar(Math.max(.1, SHOCK.r * e)); SHOCK.m.material.opacity = .75 * (1 - SHOCK.t); }
ACH.push(['slam', '하늘에서 쿵', '높은 곳에서 떨어지며 내려찍기'], ['glide', '파라솔 여행자', '파라솔이나 방패로 200m 활공하기'], ['surf', '지붕 서핑', '달리는 차 지붕 위에서 300m 가기'], ['hide', '숨바꼭질 고수', '숨어서 수배를 풀기 3번']);
// ---------- 활공: 떨어지는 동안 점프를 누르면 파라솔, 방패, 접이식 글라이더가 펴진다 ----------
const GLIDE = { para: { n: '파라솔', sp: 8, fall: 2.8 }, shield: { n: '방패', sp: 10, fall: 4 }, wing: { n: '접이식 글라이더', sp: 15, fall: 2.3 } }, GL_MESH = {}, glideKind = () => INV.wing ? 'wing' : INV.shield ? 'shield' : 'para';
function glideMesh(k){
  const g = new GeoBuilder(); if (k === 'para'){ for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4, b = a + Math.PI / 4, c = col(i % 2 ? 0xf4efe2 : 0xc8402a), P = (q, r, y) => [Math.cos(q) * r, y, Math.sin(q) * r]; for (const s of [1, -1]){ const A = P(a, 1.55, 2.3), B = P(b, 1.55, 2.3), T = [0, 2.95, 0], n = [Math.cos((a + b) / 2) * .4 * s, .9 * s, Math.sin((a + b) / 2) * .4 * s]; pushTri(g, ...(s > 0 ? [A, T, B] : [A, B, T]), n, c); } } gCyl(g, .035, .035, 1.5, 0, 2.2, 0, 0xd8d0c0, 6); }
  else if (k === 'shield'){ gBox(g, 1, .06, 1.7, 0, 2.3, 0, 0x23272e); gBox(g, .7, .07, .4, 0, 2.31, .45, 0x7fa8c8); gBox(g, .6, .04, .18, 0, 2.34, -.35, 0xf4f1ea); }
  else { for (const s of [-1, 1]) for (const u of [1, -1]) pushTri(g, ...(u > 0 ? [[0, 2.5, 1.2], [s * 2.6, 2.35, -.7], [0, 2.5, -.6]] : [[0, 2.5, 1.2], [0, 2.5, -.6], [s * 2.6, 2.35, -.7]]), [0, u, 0], col(s > 0 ? 0xc8402a : 0xf2c230)); gBeam(g, -1, 2, .1, 1, 2, .1, .05, 0x2a2c30); gBeam(g, 0, 2.5, .3, -.6, 2, .1, .04, 0x2a2c30); gBeam(g, 0, 2.5, .3, .6, 2, .1, .04, 0x2a2c30); }
  const m = new THREE.Mesh(g.build(), LM_MAT); m.castShadow = true; return m;
}
function glideOn(grp, k){ let m = grp.glm; if (m && m.gk !== k){ grp.remove(m); m = grp.glm = null; } if (!m && k){ if (!GL_MESH[k]) GL_MESH[k] = glideMesh(k).geometry; m = grp.glm = new THREE.Mesh(GL_MESH[k], LM_MAT); m.gk = k; m.castShadow = true; grp.add(m); } }
function startGlide(){ const k = glideKind(); RF.gl = { k, t: 0, d: 0 }; RF.slam = false; inp.jump = false; player.anim.glide = 1; glideOn(player.group, k); sfx('whoosh'); notify(`${GLIDE[k].n} 활공`, 1.6); }
function endGlide(){ if (!RF.gl) return; if (RF.gl.d > 200) achieve('glide'); RF.gl = null; player.anim.glide = 0; glideOn(player.group, ''); }
function glideStep(dt){
  const P = player, G = RF.gl, K = GLIDE[G.k], mv = moveInput(); G.t += dt; if (inp.jump && G.t > .3 || inp.carPress){ inp.jump = inp.carPress = false; endGlide(); return; } inp.jump = false;
  const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), wx = fx * mv.y - fz * mv.x, wz = fz * mv.y + fx * mv.x, up = Math.min(1, G.t * 3); if (mv.m > .15) P.yaw += angDiff(P.yaw, Math.atan2(wx, wz)) * (1 - Math.exp(-2.6 * dt));
  const sp = K.sp * (mv.m > .15 ? .45 + .55 * mv.m : .35), hx = Math.sin(P.yaw), hz = Math.cos(P.yaw); P.vx = damp(P.vx, hx * sp, 1.8, dt); P.vz = damp(P.vz, hz * sp, 1.8, dt); P.vy = damp(P.vy, -K.fall, 3.2 * up, dt); P.pos.x += P.vx * dt; P.pos.y += P.vy * dt; P.pos.z += P.vz * dt; G.d += Math.hypot(P.vx, P.vz) * dt; P.onGround = false; weaponTick(dt);
  footing(P, dt); collideCircle(P.pos, .32); P.group.rotation.set(clamp(P.vy * -.02, 0, .12), P.yaw, clamp(angDiff(P.yaw, Math.atan2(P.vx, P.vz)) * .5, -.3, .3)); P.anim.air = true; P.anim.hold = null; P.anim.fwd = .3; P.anim.side = 0; P.group.visible = true; animHuman(P, dt);
  if (P.onGround || !onLand(P.pos.x, P.pos.z) && P.pos.y < SEA_Y + .4){ P.group.rotation.x = P.group.rotation.z = 0; endGlide(); }
}
// ---------- 사다리와 비상계단: 낮은 건물은 사다리를 타고, 높은 건물은 문으로 들어가 엘리베이터로 오른다 ----------
const LADG = (() => { const b = new GeoBuilder(); for (const s of [-1, 1]) gBox(b, .06, 3, .06, s * .28, 1.5, 0, 0x8a9098); for (let k = 0; k < 8; k++) gBox(b, .56, .045, .045, 0, .2 + k * .375, 0, 0xa8aeb6); gBox(b, .05, .05, .24, -.28, 1.5, -.12, 0x6b7078); gBox(b, .05, .05, .24, .28, 1.5, -.12, 0x6b7078); return b.build(); })();
const DORG = (() => { const b = new GeoBuilder(); gBox(b, 1.7, 2.6, .16, 0, 1.3, 0, 0x5a6068); gBox(b, .72, 2.2, .08, -.38, 1.15, .07, 0xb8bec6); gBox(b, .72, 2.2, .08, .38, 1.15, .07, 0xb8bec6); gBox(b, 1.1, .3, .1, 0, 2.42, .08, 0x1f8a4c); gBox(b, .1, .24, .06, .98, 1.2, .04, 0xf2c230); return b.build(); })();
const LADM = new THREE.InstancedMesh(LADG, LM_MAT, 150), DORM = new THREE.InstancedMesh(DORG, LM_MAT, 14); for (const m of [LADM, DORM]){ m.count = 0; m.frustumCulled = false; m.castShadow = true; scene.add(m); }
// 건물마다 사다리를 놓을 자리: 앞이 트인 쪽 벽
function ladSpot(B){
  if (B.lad !== undefined) return B.lad; B.lad = null; const h = B.gab ? B.gab.y : B.rt || B.h; if (h < 5 || h > 240 || B.x1 - B.x0 < 5 || B.z1 - B.z0 < 5) return null; const s0 = Math.abs(Math.floor(B.x0 * 7 + B.z0 * 3)) % 4, u = .24;
  for (let q = 0; q < 8; q++){ const s = (s0 + q) % 4, f = q < 4 ? u : 1 - u, nx = s === 0 ? 1 : s === 1 ? -1 : 0, nz = s === 2 ? 1 : s === 3 ? -1 : 0, x = nx > 0 ? B.x1 : nx < 0 ? B.x0 : lerp(B.x0, B.x1, f), z = nz > 0 ? B.z1 : nz < 0 ? B.z0 : lerp(B.z0, B.z1, f), px = x + nx * 1.1, pz = z + nz * 1.1;
    if (!onLand(px, pz, .5) || inWater(px, pz) || bldNear(px, pz, _nf).some(C => C !== B && px > C.x0 - .5 && px < C.x1 + .5 && pz > C.z0 - .5 && pz < C.z1 + .5) || UPI.inter.some(i => Math.abs(i.x - px) < 3 && Math.abs(i.z - pz) < 3)) continue; B.lad = { B, x, z, nx, nz, px, pz, h, lift: h > 40 }; break; }
  return B.lad;
}
function ladFrame(dt){
  RF.ladT -= dt; if (RF.ladT > 0) return; RF.ladT = .5; const p = nowPos(), g = gridAt(p.x, p.z, 40), L = RF.lad = []; if (g && !AR.on && !ROOM.cur){ const bi = g.bix(p.x), bj = g.biz(p.z); for (let i = bi - 1; i <= bi + 1; i++) for (let j = bj - 1; j <= bj + 1; j++){ const b = g.blockAt(i, j); if (b) for (const B of b.bld){ const l = ladSpot(B); if (l){ l.d = Math.hypot(l.px - p.x, l.pz - p.z); if (l.d < 95) L.push(l); } } } L.sort((a, b) => a.d - b.d); }
  let n = 0, m = 0; for (const l of L){ const ry = Math.atan2(l.nx, l.nz); if (l.lift){ if (m < 14){ _m1.makeRotationY(ry); _m1.setPosition(l.x + l.nx * .06, groundY(l.px, l.pz), l.z + l.nz * .06); DORM.setMatrixAt(m++, _m1); } continue; } const k = Math.ceil((l.h + .9) / 3); if (n + k > 150) continue; for (let i = 0; i < k; i++){ _m1.makeRotationY(ry); _m1.setPosition(l.x + l.nx * .3, (l.h + .9) / k * i, l.z + l.nz * .3); LADM.setMatrixAt(n++, _m1); } }
  LADM.count = n; DORM.count = m; LADM.instanceMatrix.needsUpdate = DORM.instanceMatrix.needsUpdate = true;
}
function climb(l){
  const P = player; if (l.lift){ const f = $('fade'); f.classList.add('on'); sfx('door'); setTimeout(() => { if (P.dead || P.inCar) return f.classList.remove('on'); roofPut(l.B, l.x - l.nx * 1.4, l.z - l.nz * 1.4); setTimeout(() => f.classList.remove('on'), 150); showBanner('옥상', `높이 ${Math.round(l.h)}m`, 'win'); }, 420); return; }
  RF.cl = { l, y: P.pos.y }; P.vx = P.vz = P.vy = 0; P.yaw = Math.atan2(-l.nx, -l.nz);
}
function roofPut(B, x, z){ const P = player; P.pos.set(clamp(x, B.x0 + .8, B.x1 - .8), 0, clamp(z, B.z0 + .8, B.z1 - .8)); P.pos.y = Math.max(roofTop(B, P.pos.x, P.pos.z), roofFloor(P.pos.x, P.pos.z, B.h + 1, 1)); P.vx = P.vz = P.vy = 0; P.onGround = true; RF.top = P.pos.y; camSm = null; landed(P, 0); }
function climbStep(dt){
  const P = player, l = RF.cl.l, up = 5.4; if (inp.jump){ inp.jump = false; RF.cl = null; P.vx = l.nx * 4; P.vz = l.nz * 4; P.vy = 4; P.onGround = false; RF.top = P.pos.y; P.anim.climb = 0; return; } inp.carPress = false; P.pos.set(l.x + l.nx * .62, P.pos.y + up * dt, l.z + l.nz * .62); P.yaw = Math.atan2(-l.nx, -l.nz); P.group.rotation.set(0, P.yaw, 0); P.vx = P.vz = P.vy = 0; P.anim.climb = 1; P.anim.hold = null; P.anim.aim = 0; P.anim.air = false; P.group.visible = true; animHuman(P, dt); if (frameNo % 14 === 0) sfx('step', P.pos.x, P.pos.z);
  if (P.pos.y >= l.h + .1){ RF.cl = null; P.anim.climb = 0; roofPut(l.B, l.x - l.nx * 1, l.z - l.nz * 1); }
}
// ---------- 차 지붕: 올라서면 차와 함께 움직인다 ----------
const carTop = (c, lx, lz) => { const t = c.t; return t.cabL / t.L > .62 || t.bus || (Math.abs(lz - t.cabO) < t.cabL / 2 + .12 && Math.abs(lx) < t.W / 2) ? t.h2 : t.h1; }, canRoof = c => !c.t.bike && !c.t.fly && !c.t.plane && !c.t.boat && !c.dead;
carStep = function(P, c, dt){
  if (RS.no > 0 || !canRoof(c) || P.pos.y < c.y + .6) return false; const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), dx = P.pos.x - c.x, dz = P.pos.z - c.z, lx = dx * -fz + dz * fx, lz = dx * fx + dz * fz, m = P.pos.y > c.y + c.t.h1 - .3 ? .3 : .1; if (Math.abs(lx) > c.t.W / 2 + m || Math.abs(lz) > c.t.L / 2 + m) return false;
  const top = c.y + carTop(c, lx, lz); if (P.pos.y < top - .72) return false; if (P.vy <= 0 && P.pos.y <= top + .05){ if (!P.onGround || !RS.c){ const v = -P.vy; if (!RS.c && v > 1){ RF.top = P.pos.y; if (v > 15 && !RF.slam) damagePlayer((v - 15) * 7, null); if (RF.slam){ RF.slam = false; shockwave(P.pos.x, P.pos.y, P.pos.z, 12); } sfx('thud', c.x, c.z, .5); } } P.pos.y = top; P.vy = 0; P.onGround = true; RS.n = c; }
  return true;
};
function carryRide(){
  const c = RS.c, P = player; if (!c) return; if (c.dead || !cars.includes(c) || P.dead || P.inCar){ RS.c = null; return; } const dv = Math.hypot(c.vx - RS.vx, c.vz - RS.vz); if (dv > 7.5 && !c.remote){ RS.c = null; RS.no = .6; P.vx = RS.vx; P.vz = RS.vz; P.vy = 4.2; P.onGround = false; RF.top = P.pos.y; notify('차가 부딪혀서 튕겨 나갔어요', 2); return; }
  const da = angDiff(RS.yaw, c.yaw), cs = Math.cos(da), sn = Math.sin(da), ox = P.pos.x - RS.x, oz = P.pos.z - RS.z; P.pos.x = c.x + ox * cs + oz * sn; P.pos.z = c.z - ox * sn + oz * cs; P.pos.y += c.y - RS.y; P.yaw += da; cam.yaw += da * .5; const d = Math.hypot(c.x - RS.x, c.z - RS.z); if (d < 6){ RS.d = (RS.d || 0) + d; if (camSm){ camSm.x += c.x - RS.x; camSm.z += c.z - RS.z; } } if (RS.d > 300){ RS.d = -1e9; achieve('surf'); } rideMark(c);
}
const rideMark = c => { RS.x = c.x; RS.y = c.y; RS.z = c.z; RS.yaw = c.yaw; RS.vx = c.vx; RS.vz = c.vz; };
function onRoofOf(c){ const P = player; P.pos.set(c.x, c.y + carTop(c, 0, c.t.cabO) + .02, c.z); P.pos.x += Math.sin(c.yaw) * (c.t.cabO || 0); P.pos.z += Math.cos(c.yaw) * (c.t.cabO || 0); P.vx = P.vz = P.vy = 0; P.onGround = true; RS.c = c; RS.no = 0; RS.d = 0; rideMark(c); sfx('step', c.x, c.z); hintOnce('surf', '차가 급하게 부딪히면 튕겨 나가요. 지붕에서도 쏠 수 있어요'); }
// ---------- 숨기: 쓰레기통, 트렁크, 버스 ----------
const SEEN_BY = r => { const x = player.pos.x, z = player.pos.z; return humans.some(h => h.kind === 'cop' && h.hostile && !h.dead && !(h.stun > 0) && Math.hypot(h.group.position.x - x, h.group.position.z - z) < r && hasLOS(h.group.position.x, h.group.position.y + 1.6, h.group.position.z, x, player.pos.y + 1.2, z)); };
function hideIn(k, o){
  const P = player; if (HID.k || P.dead || P.inCar) return; if (W.stars > 0 && SEEN_BY(26)) return notify('경찰이 보고 있어서 숨을 수 없어요. 먼저 시야에서 벗어나요', 2.5); endGlide(); RS.c = null; Object.assign(HID, { k, c: o.c || null, x: o.x ?? 0, z: o.z ?? 0, y: o.y ?? P.pos.y, t: 0, n: o.n, seen: false, stars: W.stars, bx: P.pos.x, bz: P.pos.z }); P.vx = P.vz = 0; P.group.visible = false; SEE.t = 0; sfx('door'); inp.fire = inp.jump = false;
  notify(o.rail ? '기차에 탔어요. 창밖으로 쏠 수도 있어요' : k === 'bus' ? '버스에 몰래 탔어요. 창밖으로 쏠 수도 있어요' : k === 'trunk' ? '트렁크에 숨었어요. 검문소도 그냥 지나가요' : '숨었어요. 수배가 빨리 식어요', 3); if (W.stars > 0 && !W.lastSeen) W.lastSeen = { x: P.pos.x, z: P.pos.z };
  if (W.stars > 0 && W.lastSeen) for (const h of humans) if (h.kind === 'cop' && h.hostile && !h.dead){ h.hostile = false; h.wasCop = false; h.state = 'loiter'; h.lure = RR(6, 11); h.home = { x: W.lastSeen.x + RR(-7, 7), z: W.lastSeen.z + RR(-7, 7) }; h.goal = { ...h.home }; h.idleT = 6; h.anim.aim = 0; }
}
function hideOut(msg){
  if (!HID.k) return; const P = player, c = HID.c, k = HID.k; HID.k = ''; SEE.t = 0; P.group.visible = true; if (c && cars.includes(c)){ const p = { x: c.x - Math.sin(c.yaw) * (c.t.L / 2 + .9), z: c.z - Math.cos(c.yaw) * (c.t.L / 2 + .9) }; if (c.t.rail){ p.x = c.x + Math.cos(c.yaw) * 2.9; p.z = c.z - Math.sin(c.yaw) * 2.9; } else collideCircle(p, .4); P.pos.set(p.x, c.t.rail ? footY(p.x, p.z, 1.4) : groundY(p.x, p.z), p.z); P.vx = c.vx * .4; P.vz = c.vz * .4; } else if (k === 'bin') P.pos.set(HID.bx, HID.y, HID.bz); P.onGround = true; RF.top = P.pos.y; sfx('door'); if (msg) notify(msg, 2.5); HID.c = null;
}
function hideStep(dt){
  const P = player, c = HID.c; HID.t += dt; if (c && (c.dead || !cars.includes(c))) return hideOut('숨어 있던 차가 망가져서 튕겨 나왔어요'); if (P.dead) return hideOut(); P.vx = P.vz = 0; P.group.visible = false; P.anim.aim = 0;
  if (c) P.pos.set(c.x, c.y + .3, c.z); else P.pos.set(HID.x, HID.y, HID.z); P.group.rotation.set(0, P.yaw = cam.yaw, 0);
  if (HID.k === 'bus' && inp.fire){ P.anim.aim = 1; P.aimHold = .5; P.group.updateMatrixWorld(true); weaponTick(dt); if (gameT - lastPlayerShotT < .1){ HID.seen = true; HID.seenT = 5; } } HID.seenT = (HID.seenT || 0) - dt; if (HID.seenT <= 0) HID.seen = false;
  if (HID.stars > 0 && !W.stars){ HID.stars = 0; stats.hides = (stats.hides || 0) + 1; if (stats.hides >= 3) achieve('hide'); }
  if (HID.t > .4 && (inp.jump || inp.carPress || (HID.k !== 'bus' && inp.fire))){ inp.jump = inp.carPress = inp.fire = false; hideOut('밖으로 나왔어요'); }
  hintNow(IS_TOUCH ? '점프를 누르면 나와요' : '<kbd>Space</kbd> 나오기');
}
SEE_MUL.push(() => HID.k ? HID.seen ? 1 : .05 : 1);
// 버스나 기차 안에 있을 때는 차체 바깥에서 본다
const updateCameraRF = updateCamera;
updateCamera = function(dt){ updateCameraRF(dt); const c = HID.k && HID.c; if (!c || player.dead) return; const big = c.t.L > 14, r = big ? 6.6 + c.t.L * .35 : Math.min(9.5, c.t.L * .42 + 3.4), y = c.y + c.t.h2 * (big ? .75 : .62) + (big ? 1.6 : .7); camera.getWorldDirection(_v2); _v1.set(c.x, y, c.z); _v3.copy(_v2).negate(); const t = rayBuildings(_v1, _v3, r); camera.position.copy(_v1).addScaledVector(_v3, Math.max(2.4, Math.min(r, t - .4))); camera.position.y = Math.max(camera.position.y, groundY(camera.position.x, camera.position.z) + .5); camSm = null; camera.updateMatrixWorld(); };
const updateWantedRF = updateWanted, damagePlayerRF = damagePlayer, chaseAIRF = chaseAI, npcTargetRF = npcTarget;
updateWanted = function(dt){ if (HID.k && W.stars > 0 && !W.seen) W.escT += dt * 2; updateWantedRF(dt); };
damagePlayer = function(dmg, from){ if (HID.k && HID.k !== 'bus' && dmg < 60) return; if (HID.k === 'bus') dmg *= .25; if (SL.t > 0) dmg *= .6; if (HID.k && dmg > 0) hideOut(); return damagePlayerRF(dmg, from); };
// 숨은 동안 경찰은 마지막으로 본 곳을 뒤진다
npcTarget = function(h){ if (HID.k && !HID.seen){ if (h.kind === 'cop'){ const g = nearestFoe(h, 40); return g ? { x: g.group.position.x, y: g.group.position.y + 1.3, z: g.group.position.z, h: g } : null; } return null; } return npcTargetRF(h); };
chaseAI = function(c, dt){ if (HID.k && !HID.seen && W.lastSeen){ const L = W.lastSeen, d = Math.hypot(L.x - c.x, L.z - c.z), [thr, st] = driveToward(c, L.x, L.z, d > 16 ? 13 : 0, dt); return carPhysics(c, dt, thr, st, false); } return chaseAIRF(c, dt); };
// ---------- 슬라이딩: 달리다가 누르면 미끄러지며 쏜다 ----------
function startSlide(){ const P = player, v = Math.hypot(P.vx, P.vz) || 1; SL.t = .78; SL.cd = 1.35; SL.x = P.vx / v; SL.z = P.vz / v; SL.v = clamp(v * 1.55, 8.4, 11.5); P.anim.em = ''; noiseHit(.45, 900, 'bandpass', .35, .8); vib(18); stats.slides = (stats.slides || 0) + 1; }
function slideStep(dt){ const P = player; SL.cd -= dt; if (SL.t <= 0) return; SL.t -= dt; if (!P.onGround || P.inCar || inp.jump){ SL.t = 0; return; } const v = lerp(4.6, SL.v, clamp(SL.t / .78, 0, 1)); P.vx = SL.x * v; P.vz = SL.z * v; if (rand() < .7) FXN.emit(P.pos.x, P.pos.y + .1, P.pos.z, RR(-.6, .6), RR(.3, .9), RR(-.6, .6), RR(.4, .7), .25, .9, C_DUST, .4, 0, 2); }
// ---------- 한 프레임 ----------
const updatePlayerRF = updatePlayer;
updatePlayer = function(dt){
  const P = player; RS.no -= dt; if (inp.actPress){ inp.actPress = false; actPress(); } if (inp.gadNext){ inp.gadNext = false; gadCycle(); } if (HID.k && (P.dead || JAIL.on || AR.on)) hideOut(); if (AR.on || P.dead || P.inCar || CHUTE.on || JAIL.on || ROOM.cur){ endGlide(); RF.cl = null; P.anim.climb = 0; if (P.inCar || P.dead) RF.slam = false; if (!AR.on && !ROOM.cur) RS.c = null; }
  if (HID.k) return hideStep(dt); carryRide(); if (ZIPS.on) return zipStep(dt); if (RF.cl) return climbStep(dt); if (RF.gl) return glideStep(dt);
  if (!P.inCar && !P.dead && !CHUTE.on && !AR.on){ if (inp.jump && !P.onGround && !RF.slam && P.pos.y - RF.y > 3.6 && P.vy < 3){ startGlide(); return glideStep(dt); } if (RF.slam) P.vy = Math.min(P.vy, -30); }
  slideStep(dt); const was = RS.c; RS.n = null; updatePlayerRF(dt); if (SL.t > 0 && !P.inCar){ const v = Math.hypot(P.vx, P.vz), w = lerp(4.6, SL.v, clamp(SL.t / .78, 0, 1)); if (v < w){ P.pos.x += SL.x * (w - v) * dt; P.pos.z += SL.z * (w - v) * dt; } }
  P.anim.slide = damp(P.anim.slide || 0, SL.t > .08 ? 1 : 0, 14, dt); if (P.inCar || P.dead) RS.n = null; if (RS.n){ if (RS.c !== RS.n) RS.d = 0; RS.c = RS.n; rideMark(RS.c); } else if (was){ RS.c = null; if (!P.inCar && !P.dead){ P.vx += was.vx; P.vz += was.vz; RF.top = P.pos.y; } }
};
const updateCarsRF = updateCars;
updateCars = function(dt, t){ updateCarsRF(dt, t); carryRide(); };
const updateExtrasRF = updateExtras;
// 멀리 있는 작은 것은 그리지 않는다
const FARV = [], farOff = (o, x, z, r) => { FARV.push({ o, x, z, r }); return o; }; let farT = 0;
function farFrame(dt){ farT -= dt; if (farT > 0) return; farT = .4; const c = camera.position, k = LOW ? .6 : 1; for (const f of FARV) f.o.visible = Math.hypot(f.x - c.x, f.z - c.z) < f.r * k; }
updateExtras = function(dt){ updateExtrasRF(dt); farFrame(dt); guard('사다리', () => ladFrame(dt)); shockFrame(dt); guard('상황 단추', () => ctxFrame(dt)); };
// ---------- 자세: 슬라이딩, 활공, 사다리 ----------
const animHumanRF = animHuman;
// 자세를 바꾼 뒤에는 총을 손에 다시 맞춘다
function gunToHand(h){ const a = h.anim, g = h.gun; if (!g.visible || !a.hold) return; h.group.updateMatrixWorld(true); const b = h.bones[HB.handR]; b.getWorldPosition(_hv); h.group.worldToLocal(_hv); b.getWorldQuaternion(_hq); h.group.getWorldQuaternion(_hq2); _hq2.invert().multiply(_hq).multiply(GUN_OFF); _gq.setFromEuler(_eA.set(-(a.pitch || 0), 0, 0)); g.quaternion.copy(_hq2).slerp(_gq, a.hold === 'pistol' || a.hold === 'rifle' ? clamp((a.aim || 0) * 1.4, 0, 1) : 0); g.position.copy(_hv); }
animHuman = function(h, dt){
  animHumanRF(h, dt); const a = h.anim; if (a.dead || a.ride || a.sit) return; const B = h.bones, k = a.slide || 0, L = (i, x, y = 0, z = 0, q = 1) => { const r = B[i].rotation; r.x = lerp(r.x, x, q); r.y = lerp(r.y, y, q); r.z = lerp(r.z, z, q); };
  if (k > .02){ B[HB.hips].position.y = lerp(B[HB.hips].position.y, .36, k); L(HB.hips, -.55, 0, 0, k); L(HB.spine, .1, 0, 0, k); L(HB.thighL, -1.05, 0, .08, k); L(HB.shinL, .18, 0, 0, k); L(HB.thighR, -.55, 0, -.2, k); L(HB.shinR, 1.5, 0, 0, k); L(HB.footL, -.3, 0, 0, k); if (a.aim < .3){ L(HB.armL, .7, 0, .5, k); L(HB.foreL, -.5, 0, 0, k); } else { B[HB.armR].rotation.x += .45 * k; B[HB.armL].rotation.x += .45 * k; } gunToHand(h); }
  if (a.glide){ const s = Math.sin(performance.now() * .004) * .08; L(HB.armL, -2.75, 0, .3); L(HB.armR, -2.75, 0, -.3); L(HB.foreL, -.25); L(HB.foreR, -.25); L(HB.thighL, .15 + s); L(HB.thighR, .3 - s); L(HB.shinL, .5); L(HB.shinR, .7); h.gun.visible = false; }
  if (a.climb){ const t = performance.now() * .009, s = Math.sin(t); L(HB.armL, -2.2 - s * .5, 0, .12); L(HB.armR, -2.2 + s * .5, 0, -.12); L(HB.foreL, -.6 + s * .4); L(HB.foreR, -.6 - s * .4); L(HB.thighL, -.75 + s * .55); L(HB.thighR, -.75 - s * .55); L(HB.shinL, 1.1 - s * .5); L(HB.shinR, 1.1 + s * .5); h.gun.visible = false; }
};
// 다른 플레이어의 몸놀림도 보인다
netFlags = () => (SL.t > .08 ? 32 : 0) | (HID.k ? 64 : 0) | (RF.gl ? 128 : 0);
const updatePeersRF = updatePeers;
updatePeers = function(dt){ updatePeersRF(dt); for (const p of NET.peers.values()){ const f = p.flags | 0, h = p.h; if (p.buf.length && p.car && p.car.rider){ const r = p.car.rider; r.group.visible = !p.car.dead; if (r.mesh.geometry !== h.mesh.geometry) r.mesh.geometry = h.mesh.geometry; } if (!p.buf.length || p.car) continue; h.anim.slide = damp(h.anim.slide || 0, f & 32 ? 1 : 0, 12, dt); const gl = !!(f & 128); if (gl !== !!h.anim.glide){ h.anim.glide = gl ? 1 : 0; glideOn(h.group, gl ? 'para' : ''); } if (f & 64){ h.group.visible = false; p.tag.style.display = 'none'; } } };
// ---------- 상호작용: 옥상에 있을 때 아래층 가게가 눌리지 않게 높이도 본다 ----------
nearInter = function(){
  const P = player; if (P.inCar || P.dead || performance.now() < FLY.until || HID.k || ZIPS.on || RF.cl) return null; for (const it of UPI.inter) if (Math.abs(it.x - P.pos.x) < 9 && Math.hypot(P.pos.x - it.x, P.pos.z - it.z) < it.r && Math.abs(P.pos.y - (it.y ?? it.ring.position.y - .08)) < 2.2 && (!it.when || it.when())) return it;
  if (AR.on || ROOM.cur) return null; if (P.pos.y < 3) for (const l of RF.lad) if (l.d < 40 && Math.hypot(P.pos.x - l.px, P.pos.z - l.pz) < 1.35) return l.it || (l.it = { label: l.lift ? '엘리베이터로 옥상 가기' : '사다리 타고 옥상 가기', act: () => climb(l) });
  if (RF.up && P.onGround && !RS.c && !nearCar()) return RF_DOWN; return null;
};
const RF_DOWN = { label: '계단으로 내려가기', act: () => { const P = player; roofExit(P.pos.x, P.pos.z, P.pos.y, '계단으로 내려왔어요'); RF.top = P.pos.y; } };
doInter = function(){ const it = nearInter(); if (it) it.act(); };
function addInterY(x, y, z, label, act, color, r){ const it = addInter(x, z, label, act, color, r); it.y = y; it.ring.position.y = y + .08; return it; }
// ---------- 상황 단추: 지금 할 수 있는 동작 하나를 보여 준다. 앞에 있을수록 먼저다 ----------
const ACTS = [], CX = { a: null, l: '', t: 0, el: null };
const addAct = (rank, n, when, act, quiet) => { ACTS.push({ rank, n, when, act, quiet }); ACTS.sort((a, b) => a.rank - b.rank); };
function actFind(){ if (!player || player.dead || JAIL.on || uiOpen) return null; for (const a of ACTS){ const v = a.when(); if (v){ CX.l = typeof v === 'string' ? v : a.n; return a; } } return null; }
function actPress(){ const a = actFind(); if (a) a.act(); }
const actEl = uiEl('div', 'hidden'); actEl.id = 'actk'; $('hud').append(actEl);
function ctxFrame(dt){
  CX.t -= dt; if (CX.t > 0) return; CX.t = .1; const a = CX.a = started && !paused ? actFind() : null; if (IS_TOUCH && tb.act){ tb.act.classList.toggle('hidden', !a); if (a) tbSet(tb.act, CX.l); } else { const on = !!a && !a.quiet; actEl.classList.toggle('hidden', !on); if (on && actEl.lastText !== CX.l){ actEl.lastText = CX.l; actEl.innerHTML = '<kbd>C</kbd> '; actEl.append(CX.l); } }
}
addAct(10, '내려찍기', () => !AR.on && !player.inCar && !RF.slam && !HID.k && !ZIPS.on && !RF.cl && (CHUTE.on ? !CHUTE.open : !player.onGround && player.pos.y - RF.y > 3.4), () => { const P = player; if (CHUTE.on) endChute(); endGlide(); RF.slam = true; RF.top = Math.max(RF.top, P.pos.y); P.vy = Math.min(P.vy, -30); P.onGround = false; sfx('whoosh'); });
addAct(20, '슬라이딩', () => !player.inCar && player.onGround && SL.t <= 0 && SL.cd <= 0 && !HID.k && !RF.cl && !P_AIMSTILL() && Math.hypot(player.vx, player.vz) > 4.7, startSlide, true);
const P_AIMSTILL = () => cam.scope;
const freeFoot = () => { const P = player; return !AR.on && !P.inCar && P.onGround && !HID.k && !RF.cl && !RF.gl && !CHUTE.on && !ZIPS.on && !ROOM.cur; };
// 가까운 차: 수배 중이면 트렁크에 숨고, 아니면 지붕에 올라탄다. 버스는 뒷문으로 몰래 탄다
const besideCar = () => { const P = player; if (RS.c) return null; let b = null, bd = 9; for (const c of cars){ if (c.dead || c.t.fly || c.t.boat || c.t.plane || c.t.bike || Math.hypot(c.vx, c.vz) > 6.5) continue; const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), dx = P.pos.x - c.x, dz = P.pos.z - c.z, lx = Math.abs(dx * -fz + dz * fx), lz = Math.abs(dx * fx + dz * fz); if (lx < c.t.W / 2 + 1.7 && lz < c.t.L / 2 + 1.6 && Math.abs(P.pos.y - c.y) < 1.6){ const d = lx + lz; if (d < bd){ bd = d; b = c; } } } return b; };
const isBus = c => ['bus', 'dbus', 'loco', 'rcar'].includes(c.type);
addAct(50, '숨기', () => { if (!freeFoot()) return ''; const c = besideCar(); if (!c || c.police || c.t.tank) return ''; if (c.t.rail) return ''; if (isBus(c)) return '버스에 몰래 타기'; if (c.bq) return '트렁크에 숨어 국경 넘기'; return W.stars > 0 && c.t.cabL && !c.t.nowheel ? '트렁크에 숨기' : ''; }, () => { const c = besideCar(); if (c) hideIn(isBus(c) ? 'bus' : 'trunk', { c, n: c.t.name }); });
addAct(60, '지붕에 타기', () => freeFoot() && !!besideCar() && Math.hypot(player.vx, player.vz) < 3 && canRoof(besideCar()), () => { const c = besideCar(); if (c) onRoofOf(c); });
addEventListener('keydown', e => { if (e.repeat || !started || paused || uiOpen || NET.typing || (e.target && e.target.tagName === 'INPUT')) return; if (e.code === 'KeyC' && !(player.inCar && player.car.t.fly)) inp.actPress = true; if (e.code === 'KeyY') inp.gadNext = true; });
KEYS.push(...(IS_TOUCH ? [['동작', '노란 단추: 슬라이딩, 내려찍기, J턴, 숨기, 지붕 타기'], ['수류탄 길게', '던지는 장비 바꾸기'], ['경적 길게', '노래하는 경적']] : [['C', '상황 동작: 슬라이딩, 내려찍기, J턴, 숨기, 지붕 타기'], ['Y', '던지는 장비 바꾸기'], ['Z', '몸짓'], ['N', '야간 고글'], ['L', '방금 장면 저장'], ['H 길게', '노래하는 경적']]));
GUIDE.splice(1, 0, ['옥상과 몸놀림', '건물 옆 사다리나 초록 문으로 옥상에 올라가요. 뛰어내리다가 점프를 누르면 파라솔이 펴지고, 동작 단추를 누르면 바닥을 내려찍어 주변을 날려요. 달리다가 동작 단추를 누르면 미끄러지면서 쏴요.'], ['숨기', '경찰 눈에 안 띌 때 쓰레기통, 차 트렁크, 버스에 숨으면 수배가 세 배 빨리 식어요. 트렁크에 숨으면 검문소도 그냥 지나가요.']);
