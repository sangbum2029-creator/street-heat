// =================== 업데이트 ③⑧ 보트 · 스턴트 점프 ===================
Object.assign(CAR_T, {
  boat: { L: 6.6, W: 2.4, h1: 1.0, h2: 1.7, cabL: 1.6, cabO: .3, wr: .3, vmax: 34, acc: 13, hp: 150, name: '스피드보트', eng: 1.05, boat: true, nowheel: true, dz: -.55, dy: -.05 },
});
CAR_KEYS.push('boat');
const BOAT_PAINT = ['#1f6fb2', '#c0392b', '#138a72', '#1a1a1a', '#e8a317', '#6c2f8e'];
function boatGeoV(paint){
  const key = 'boat' + paint; if (carGeoCache.has(key)) return carGeoCache.get(key);
  const g = new GeoBuilder(), gl = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder();
  const P = col(paint), Wt = col(0xf3f3ef), D = col(0x1d1f22), Wd = col(0xa07a52), Gy = col(0xb9bec4);
  const hull = (w, z0, z1, bow, y0, h, c) => {
    const s = new THREE.Shape(), pts = [[-w / 2, z0], [w / 2, z0], [w / 2, z1 - bow], [w * .3, z1 - bow * .3], [0, z1], [-w * .3, z1 - bow * .3], [-w / 2, z1 - bow]];
    s.moveTo(pts[0][0], -pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], -pts[i][1]);
    const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 1 }); geo.rotateX(-Math.PI / 2); geo.translate(0, y0, 0); g.add(geo, new THREE.Matrix4(), c);
  };
  hull(2.2, -3.3, 3.3, 2.4, -.42, .2, col(0x2a2c30));
  hull(2.4, -3.3, 3.35, 2.4, -.24, .5, P);
  hull(2.42, -3.32, 3.3, 2.3, .26, .3, Wt);
  g.add(new THREE.BoxGeometry(1.95, .06, 3.9), M4(0, .5, -.85), Wd);
  g.add(new THREE.BoxGeometry(.95, .72, .62), M4(0, .86, .35), D);
  g.add(new THREE.BoxGeometry(.24, .06, .24), M4(0, 1.25, .25), Gy);
  for (const sx of [-.45, .45]){ g.add(new THREE.BoxGeometry(.55, .32, .55), M4(sx, .7, -.55), Wt); g.add(new THREE.BoxGeometry(.55, .45, .12), M4(sx, .98, -.85), Wt); }
  g.add(new THREE.BoxGeometry(1.9, .34, .55), M4(0, .7, -2.35), Wt); g.add(new THREE.BoxGeometry(1.9, .45, .12), M4(0, .96, -2.65), Wt);
  g.add(new THREE.BoxGeometry(.5, .85, .48), M4(0, .4, -3.55), D); g.add(new THREE.BoxGeometry(.6, .38, .66), M4(0, .95, -3.55), col(0x30333a));
  g.add(new THREE.BoxGeometry(.06, .5, .25), M4(0, -.2, -3.75), D);
  for (const sx of [-1, 1]) g.add(new THREE.CylinderGeometry(.03, .03, 3.6, 5), M4(sx * 1.08, .82, .8, Math.PI / 2, 0, 0), Gy);
  gl.add(new THREE.BoxGeometry(1.55, .48, .05), M4(0, 1.25, .72, -.55, 0, 0), Wt);
  lg.add(new THREE.SphereGeometry(.07, 6, 4), M4(.85, .66, 2.1), col(0xff2a2a)); lg.add(new THREE.SphereGeometry(.07, 6, 4), M4(-.85, .66, 2.1), col(0x2aff6a));
  lg.add(new THREE.SphereGeometry(.08, 6, 4), M4(0, 1.3, -3.5), col(0xfff6d8));
  bg.add(new THREE.BoxGeometry(.05, .05, .05), M4(0, .4, -3.3), col(0xff2020));
  const r = { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build() }; carGeoCache.set(key, r); return r;
}
const carGeoB0 = carGeo;
carGeo = function(type, paint){ if (type === 'boat') return boatGeoV(paint); return carGeoB0(type, paint); };
const createCarB0 = createCar;
createCar = function(type, x, z, yaw, opts = {}){ const c = createCarB0(type, x, z, yaw, type === 'boat' ? { ...opts, special: true } : opts); if (type === 'boat'){ c.y = SEA_Y + .12; syncCar(c); } return c; };

// ---------- 물 위 움직임 ----------
const inWater = (x, z) => !onLand(x, z, -.6) && mountY(x, z) < SEA_Y - .2;
function seaObstacle(x, z){
  for (const b of UPW.boats){ const p = b.m.position, big = b.m.geometry === UPW.boats[0].m.geometry; if (Math.hypot(x - p.x, z - p.z) < (big ? 15 : 4.8)) return true; }
  return false;
}
function boatStep(c, dt, thr, st, hb, boost){
  if (c.remote) return;
  const t = c.t, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
  let vF = c.vx * fx + c.vz * fz, vR = -c.vx * fz + c.vz * fx;
  if (c.dead){ thr = 0; st = 0; }
  const vm = t.vmax * (boost ? 1.32 : 1);
  if (thr > .05) vF += t.acc * thr * (boost ? 1.9 : 1) * dt * Math.max(0, 1 - vF / vm);
  else if (thr < -.05) vF = Math.max(-7, vF + (vF > 0 ? 15 : 5) * thr * dt);
  vF *= Math.exp(-(.16 + (hb ? 1.1 : 0)) * dt);
  vR *= Math.exp(-(hb ? .8 : 2.3) * dt);
  c.steer = damp(c.steer, st, 6, dt);
  const auth = clamp(Math.abs(vF) / 6, .3, 1) * (vF < -.3 ? -1 : 1);
  c.yaw -= c.steer * 1.3 * auth * dt / (1 + Math.abs(vF) * .014);
  const nfx = Math.sin(c.yaw), nfz = Math.cos(c.yaw);
  c.vx = nfx * vF - nfz * vR; c.vz = nfz * vF + nfx * vR;
  const ox = c.x, oz = c.z; c.x += c.vx * dt; c.z += c.vz * dt;
  let hit = false;
  if (inWater(ox, oz)){
    for (const [lx, lz] of [[0, t.L * .46], [0, -t.L * .46], [t.W * .45, .8], [-t.W * .45, .8], [t.W * .45, -1.6], [-t.W * .45, -1.6]]){
      const wx = c.x + nfx * lz - nfz * lx, wz = c.z + nfz * lz + nfx * lx; if (!inWater(wx, wz) || seaObstacle(wx, wz)){ hit = true; break; } }
  } else { c.x = ox; c.z = oz; c.vx = c.vz = 0; vF = 0; }
  if (hit){ const sp = Math.hypot(c.vx, c.vz); c.x = ox; c.z = oz; if (sp > 7){ carDamage(c, (sp - 7) * 4, null); sfx('crash', c.x, c.z, clamp(sp / 25, .3, 1)); if (c.driver === 'player') shake = Math.max(shake, .3); } c.vx *= -.35; c.vz *= -.35; vF = c.vx * nfx + c.vz * nfz; }
  const tt = gameT, plane = clamp(Math.abs(vF) / t.vmax, 0, 1), bob = Math.sin(tt * 1.6 + c.x * .07) * .07 + Math.sin(tt * 2.3 + c.z * .05) * .05;
  c.y = damp(c.y, c.dead ? SEA_Y - .9 : SEA_Y + .12 + plane * .2 + bob, c.dead ? .5 : 6, dt);
  const acc = (vF - (c.pvF || 0)) / Math.max(dt, 1e-3);
  c.pitch = damp(c.pitch, -plane * .1 + Math.sin(tt * 1.9 + c.x * .1) * .025 - clamp(acc * .004, -.05, .05), 4, dt);
  c.roll = damp(c.roll, clamp(c.steer * plane * .17, -.2, .2) + Math.sin(tt * 1.4 + c.z * .1) * .03, 4, dt);
  c.pvF = vF; c.vF = vF; c.slope = 0; c.braking = false; c.spin = 0;
  if (Math.abs(vF) > 3 && c.group.visible){
    const bx = c.x - nfx * t.L * .5, bz = c.z - nfz * t.L * .5, k = Math.min(3, Math.abs(vF) / 8);
    for (let i = 0; i < k; i++) FXN.emit(bx + RR(-.5, .5), SEA_Y + .3, bz + RR(-.5, .5), -nfx * 2 + RR(-1, 1), RR(.5, 1.6), -nfz * 2 + RR(-1, 1), RR(.5, 1), .5, 1.8, C_WSMOKE, .5, 3, .6);
    if (Math.abs(vF) > 14 && rand() < .5) for (const s of [-1, 1]){ const sx = c.x + nfx * 1.5 - nfz * s * 1.3, sz = c.z + nfz * 1.5 + nfx * s * 1.3; FXN.emit(sx, SEA_Y + .4, sz, -nfz * s * 3, RR(1, 2.5), nfx * s * 3, .45, .35, 1.1, C_WSMOKE, .55, 7, .4); }
  }
  syncCar(c);
}

// ---------- 공중 (스턴트 점프) ----------
const RAMPS = [];
function rampAt(x, z){
  for (const R of RAMPS){ const dx = x - R.x, dz = z - R.z; if (dx * dx + dz * dz > 120) continue;
    const u = dx * R.dx + dz * R.dz, v = -dx * R.dz + dz * R.dx; if (u >= 0 && u <= R.L && Math.abs(v) <= R.W / 2) return { R, h: R.H * u / R.L, u }; }
  return null;
}
const carPhysicsB0 = carPhysics;
carPhysics = function(c, dt, thr, st, hb, boost){
  if (c.t.boat) return boatStep(c, dt, thr, st, hb, boost);
  if (c.t.fly) return;
  const A = c.air;
  if (A){
    A.t += dt; carPhysicsB0(c, dt, 0, 0, false, false);
    A.vy -= 19 * dt; A.y += A.vy * dt;
    const gy = groundY(c.x, c.z), rr = rampAt(c.x, c.z), floor = gy + (rr ? rr.h : 0);
    if (A.y <= floor){ c.air = null; c.y = floor; const imp = -A.vy; if (imp > 14){ carDamage(c, (imp - 14) * 4, null); sfx('crash', c.x, c.z, clamp(imp / 25, .3, 1)); if (c.driver === 'player') shake = Math.max(shake, .5); } c.pitch = .05; if (A.player) stuntLand(c, A); }
    else { c.y = A.y; c.slope = 0; c.pitch = damp(c.pitch, clamp(-A.vy * .022, -.32, .38), 3, dt); }
    syncCar(c); return;
  }
  const px = c.x, pz = c.z;
  carPhysicsB0(c, dt, thr, st, hb, boost);
  if (!RAMPS.length) return;
  const rr = rampAt(c.x, c.z);
  if (rr){
    if (!c.onRamp && rr.h > .45){ c.x = px; c.z = pz; c.vx *= -.3; c.vz *= -.3; syncCar(c); return; }   // 옆이나 뒤에서는 벽
    const along = c.vx * rr.R.dx + c.vz * rr.R.dz;
    c.y = groundY(c.x, c.z) + rr.h; c.slope = 0; c.pitch = -Math.atan2(rr.R.H, rr.R.L) * Math.sign(along || 1); c.onRamp = rr; syncCar(c);
  } else if (c.onRamp){
    const R = c.onRamp.R, along = c.vx * R.dx + c.vz * R.dz;
    if (c.onRamp.u > R.L * .8 && along > 7){
      const y0 = groundY(c.x, c.z) + R.H;
      c.air = { y: y0, vy: along * Math.sin(Math.atan2(R.H, R.L)) * 1.1 + 1, t: 0, x0: c.x, z0: c.z, R, player: c.driver === 'player' }; c.y = y0; syncCar(c);
      if (c.air.player) stuntStart(c, R, along);
    }
    c.onRamp = null;
  }
};

// ---------- 스턴트 보상 ----------
const STUNT = { done: new Set(), slowT: 0 };
function stuntStart(c, R, sp){ if (sp > 18){ SLOW.t = Math.max(SLOW.t, .8); } showBanner('스턴트 점프!', `시속 ${Math.round(sp * 3.6)}km`, 'speed'); }
function stuntLand(c, A){
  if (c.dead) return;
  const dist = Math.hypot(c.x - A.x0, c.z - A.z0), first = !STUNT.done.has(A.R.id), cash = Math.round(80 + dist * 9 + A.t * 90 + (first ? 500 : 0));
  player.money += cash; sfx('cash'); popText(c.x, c.y + 3, c.z, `스턴트 ${Math.round(dist)}m · ${A.t.toFixed(1)}초 · +$${cash}`, '#7cf2ff');
  if (first){ STUNT.done.add(A.R.id); notify(`새 점프대 성공! (${STUNT.done.size}/${RAMPS.length}) · 첫 성공 보너스 $500`, 3); if (STUNT.done.size >= 5) achieve('stunt5'); if (STUNT.done.size >= RAMPS.length) achieve('stuntall'); }
  stats.stunts = (stats.stunts || 0) + 1; stats.bestJump = Math.max(stats.bestJump || 0, Math.round(dist));
  if (typeof dailyEvent === 'function') dailyEvent('stunt', 1);
}
ACH.push(['stunt5', '스턴트맨', '서로 다른 점프대 5곳 성공'], ['stuntall', '하늘을 나는 차', '모든 점프대 성공'], ['boat', '바다 사나이', '스피드보트로 바다를 달렸다'], ['pilot', '하늘의 왕', '헬기를 몰았다']);

function buildRamps(){
  const ok = (x, z) => onLand(x, z, 4) && !gridAt(x, z, 25) && roadNearest(x, z).d > 21 && hwNearest(x, z).d > 21 && !XB.some(B => x > B.x0 - 14 && x < B.x1 + 14 && z > B.z0 - 14 && z < B.z1 + 14) && !treeNear(x, z, 8);
  let id = 0;
  for (const R of ROADS) for (const f of [.5]){
    const i = Math.floor(R.n * f), p = R.pts[i], tx = p.tx, tz = p.tz, nx = -tz, nz = tx;
    for (const side of [1, -1]){
      const x = p.x + nx * side * 30, z = p.z + nz * side * 30;
      let good = true; for (let k = -1; k <= 7; k++) if (!ok(x + tx * k * 8, z + tz * k * 8)){ good = false; break; }
      if (!good) continue;
      RAMPS.push({ id: id++, x, z, dx: tx, dz: tz, L: 9, W: 4.2, H: 2.3, road: R.name }); break;
    }
  }
  // 하버시티 남쪽 해변에도 하나
  if (!XB.some(B => B.x0 < -360 && B.x1 > -430 && B.z0 < EDGE + 20 && B.z1 > EDGE) && !treeNear(-400, EDGE + 8, 10)) RAMPS.push({ id: id++, x: -420, z: EDGE + 8, dx: 1, dz: 0, L: 9, W: 4.2, H: 2.1, road: '해변' });
  const g = new GeoBuilder(), Y = col(0xf2c230), K = col(0x1d1d1f), Gr = col(0x6b6f75);
  for (const R of RAMPS){
    const yaw = Math.atan2(R.dx, R.dz), m = new THREE.Matrix4().compose(V3(R.x, groundY(R.x, R.z), R.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), V3(1, 1, 1));
    const n = 6, ang = Math.atan2(R.H, R.L), sl = Math.hypot(R.H, R.L) / n;
    for (let k = 0; k < n; k++){ const u = (k + .5) / n; g.add(new THREE.BoxGeometry(R.W, .12, sl), new THREE.Matrix4().multiplyMatrices(m, M4(0, R.H * u - .02, R.L * u, -ang, 0, 0)), k % 2 ? K : Y); }
    for (const s of [-1, 1]){ const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(R.L, 0); sh.lineTo(R.L, R.H); sh.closePath();
      const sg = new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false }); sg.rotateY(-Math.PI / 2); sg.translate(s * R.W / 2 + (s > 0 ? .14 : 0), 0, 0); g.add(sg, m, Gr); }
    g.add(new THREE.BoxGeometry(R.W, R.H, .2), new THREE.Matrix4().multiplyMatrices(m, M4(0, R.H / 2, R.L)), Gr);
    for (const s of [-1, 1]){ g.add(new THREE.CylinderGeometry(.06, .06, 3.4, 5), new THREE.Matrix4().multiplyMatrices(m, M4(s * (R.W / 2 + .8), 1.7, -2)), Gr); g.add(new THREE.BoxGeometry(.04, .55, .8), new THREE.Matrix4().multiplyMatrices(m, M4(s * (R.W / 2 + .8), 3.2, -1.6)), s > 0 ? Y : col(0xd93a2b)); }
  }
  const mesh = new THREE.Mesh(g.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 })); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
}
function treeNear(x, z, r){
  for (const ch of chunks){ if (x < ch.x0 - r || x > ch.x1 + r || z < ch.z0 - r || z > ch.z1 + r) continue;
    for (const L of [ch.trees, ch.conifers, ch.bushes]) if (L) for (const t of L) if (Math.abs(t[0] - x) < r && Math.abs(t[1] - z) < r) return true; }
  return false;
}

// ---------- 부두 ----------
const PIERS = [];
const PIER_DEF = [
  { name: '하버시티 북쪽 부두', x: -260, z: -EDGE - 1, dx: 0, dz: -1 },
  { name: '하버시티 동쪽 부두', x: EDGE + 1, z: 150, dx: 1, dz: 0 },
  { name: '남쪽 해변 부두', x: -330, z: EDGE + 34, dx: 0, dz: 1 },
  { name: '대륙 남동 부두', x: 1400, z: ML2.z1 - 3, dx: 0, dz: 1 },
  { name: '대륙 남서 부두', x: -1500, z: ML2.z1 - 3, dx: 0, dz: 1 },
];
function buildPiers(){
  const g = new GeoBuilder(), Wd = col(0x8a6a4a), Wd2 = col(0x6e5238), Po = col(0x4a3a2c), len = 32, w = 3.2;
  for (const d of PIER_DEF){
    const ex = d.x + d.dx * len, ez = d.z + d.dz * len, cx = (d.x + ex) / 2, cz = (d.z + ez) / 2, along = d.dx !== 0;
    LAND.push({ x0: Math.min(d.x, ex) - (along ? 0 : w / 2), x1: Math.max(d.x, ex) + (along ? 0 : w / 2), z0: Math.min(d.z, ez) - (along ? w / 2 : 0), z1: Math.max(d.z, ez) + (along ? w / 2 : 0) });
    const gy = groundY(cx, cz);
    g.add(new THREE.BoxGeometry(along ? len : w, .3, along ? w : len), M4(cx, gy - .13, cz), Wd);
    for (let k = 0; k <= len; k += 1.2) g.add(new THREE.BoxGeometry(along ? .06 : w, .02, along ? w : .06), M4(d.x + d.dx * k, gy + .03, d.z + d.dz * k), Wd2);
    for (let k = 2; k <= len; k += 5) for (const s of [-1, 1]){ const px = d.x + d.dx * k + (along ? 0 : s * (w / 2 + .1)), pz = d.z + d.dz * k + (along ? s * (w / 2 + .1) : 0); g.add(new THREE.CylinderGeometry(.16, .18, 3.2, 6), M4(px, gy - 1.1, pz), Po); }
    const side = 1, bx = d.x + d.dx * (len - 6) + (along ? 0 : side * (w / 2 + 1.75)), bz = d.z + d.dz * (len - 6) + (along ? side * (w / 2 + 1.75) : 0);
    PIERS.push({ ...d, bx, bz, yaw: Math.atan2(d.dx, d.dz), boat: null });
    poleSign(d.x - d.dx * 4 + (along ? 0 : -(w / 2 + 1)), d.z - d.dz * 4 + (along ? -(w / 2 + 1) : 0), '보트 대여 · 무료', '#0f3d5e', '#bfe8ff', Math.atan2(d.dx, d.dz));
  }
  const m = new THREE.Mesh(g.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 })); m.castShadow = m.receiveShadow = true; scene.add(m);
}
function pierBoat(P){
  let c = P.boat;
  if (!c || c.dead || !cars.includes(c) || Math.hypot(c.x - P.bx, c.z - P.bz) > 8 || c.driver){ c = createCar('boat', P.bx, P.bz, P.yaw, { paint: BOAT_PAINT[PIERS.indexOf(P) % BOAT_PAINT.length] }); P.boat = c; }
  return c;
}
// 보트에서 내리면 가까운 땅(부두·해변)으로 헤엄쳐 나간다
const playerExitCarB0 = playerExitCar;
playerExitCar = function(eject){
  const P = player, c = P.car;
  playerExitCarB0(eject);
  if (c && c.t.boat && !P.inCar){
    const p = { x: P.pos.x, z: P.pos.z }; landClamp(p, .6); const d = Math.hypot(p.x - P.pos.x, p.z - P.pos.z);
    if (d > .05){ P.pos.set(p.x, groundY(p.x, p.z), p.z); P.vx = P.vz = 0; if (d > 10){ camSm = null; const f = $('fade'); f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 350); notify('헤엄쳐서 가까운 땅으로 나왔어요', 2.5); } }
  }
};
let pierT = 0, boatDist = 0;
function boatFrame(dt){
  const P = player;
  for (const c of cars){ if (!c.t.boat || c === P.car || c.remote) continue; if (c.group.visible && Math.abs(c.vx) + Math.abs(c.vz) < .05 && !c.dead) boatStep(c, dt, 0, 0, false, false); }
  if (P.inCar && P.car.t.boat){ const sp = Math.abs(P.car.vF); boatDist += sp * dt; if (sp > 5){ achieve('boat'); if (typeof dailyEvent === 'function') dailyEvent('boat', sp * dt); } }
  if (P.inCar && P.car.t.fly && P.car.hr && P.car.hr.spool > .8 && P.car.y > heliFloor(P.car.x, P.car.z, P.car.y) + 3){ achieve('pilot'); if (typeof dailyEvent === 'function') dailyEvent('heli', Math.abs(P.car.vF) * dt); }
  pierT -= dt; if (pierT > 0) return; pierT = 1;
  const px = P.inCar ? P.car.x : P.pos.x, pz = P.inCar ? P.car.z : P.pos.z;
  for (const pr of PIERS){ const d = Math.hypot(pr.bx - px, pr.bz - pz); if (d < 200 && (!pr.boat || !cars.includes(pr.boat) || pr.boat.dead || Math.hypot(pr.boat.x - pr.bx, pr.boat.z - pr.bz) > 8)) pierBoat(pr); }
}
const updateExtrasB0 = updateExtras;
updateExtras = function(dt){ updateExtrasB0(dt); boatFrame(dt); };
const extrasInitB0 = extrasInit;
extrasInit = function(d){ extrasInitB0(d); buildPiers(); buildRamps(); if (d && Array.isArray(d.stj)) for (const k of d.stj) if (RAMPS.some(R => R.id === k)) STUNT.done.add(k); };
const extraSnapB0 = extraSnap;
extraSnap = function(){ return { ...extraSnapB0(), stj: [...STUNT.done] }; };
