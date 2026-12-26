// =================== 차량 ===================
const CAR_T = {
  sedan: { L: 4.5, W: 1.86, h1: .92, h2: 1.42, cabL: 2.3, cabO: -.2, wr: .34, vmax: 34, acc: 9, hp: 100, name: '세단' },
  taxi: { L: 4.5, W: 1.86, h1: .92, h2: 1.42, cabL: 2.3, cabO: -.2, wr: .34, vmax: 33, acc: 9, hp: 100, name: '택시' },
  police: { L: 4.7, W: 1.9, h1: .92, h2: 1.44, cabL: 2.3, cabO: -.2, wr: .35, vmax: 41, acc: 12, hp: 140, name: '경찰차' },
  suv: { L: 4.8, W: 2.0, h1: 1.08, h2: 1.8, cabL: 2.9, cabO: -.3, wr: .4, vmax: 31, acc: 8.5, hp: 150, name: 'SUV' },
  sports: { L: 4.4, W: 1.96, h1: .72, h2: 1.12, cabL: 1.9, cabO: -.3, wr: .33, vmax: 47, acc: 14, hp: 90, name: '스포츠카' },
  van: { L: 5.2, W: 2.0, h1: 1.0, h2: 2.2, cabL: 4.3, cabO: -.35, wr: .38, vmax: 28, acc: 7, hp: 170, name: '밴', eng: .85 },
  muscle: { L: 4.75, W: 1.96, h1: .86, h2: 1.3, cabL: 2.0, cabO: -.4, wr: .36, vmax: 42, acc: 13, hp: 120, name: '머슬카', eng: .75 },
  super: { L: 4.5, W: 2.02, h1: .64, h2: 1.0, cabL: 1.7, cabO: -.15, wr: .34, vmax: 56, acc: 17, hp: 85, name: '슈퍼카', eng: 1.4 },
  pickup: { L: 5.1, W: 2.0, h1: 1.02, h2: 1.78, cabL: 1.6, cabO: .55, wr: .4, vmax: 31, acc: 8.5, hp: 160, name: '픽업트럭', eng: .8 },
  bike: { L: 2.15, W: .8, h1: .95, h2: 1.25, cabL: .2, cabO: 0, wr: .33, vmax: 52, acc: 16, hp: 70, name: '오토바이', eng: 1.6, bike: true },
  swat: { L: 5.4, W: 2.1, h1: 1.05, h2: 2.3, cabL: 4.5, cabO: -.35, wr: .4, vmax: 33, acc: 9.5, hp: 280, name: '특공대 장갑차', eng: .8 },
};
const PAINT = ['#b8261b', '#22313f', '#e8ecee', '#7f8c8d', '#1f6fb2', '#138a72', '#6c2f8e', '#c75a10', '#141414', '#d9b310', '#5d4037', '#a7b4bc', '#0d3b66', '#8b0000'];
const CAR_MAT = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .4, metalness: .18, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.25 });
const GLASS_MAT = new THREE.MeshStandardMaterial({ color: 0x101820, roughness: .03, metalness: .55, transparent: true, opacity: .74, envMapIntensity: 1.7 });
const DRIVER_GEO = (() => { const g = new GeoBuilder(); for (const x of [.4, -.4]){ g.add(sphG(.13, 10, 8), M4(x, 1.2, 0), col(x > 0 ? 0xd9a066 : 0xe8b88f)); g.add(boxG(.42, .5, .3), M4(x, .9, -.05), col(x > 0 ? 0x3a3f4a : 0x22324f)); } return g.build(); })();
const BURNT_MAT = new THREE.MeshStandardMaterial({ color: 0x24201d, roughness: .95 }), BURNT_RIM = col(0x1c1a18);
const LIGHT_MAT = new THREE.MeshBasicMaterial({ vertexColors: true });
const BRAKE_MAT = new THREE.MeshBasicMaterial({ color: 0xff2020 });
const BAR_R = new THREE.MeshBasicMaterial({ color: 0xff1a1a }), BAR_B = new THREE.MeshBasicMaterial({ color: 0x1a4dff }), BAR_OFF = new THREE.MeshBasicMaterial({ color: 0x222233 });
const carGeoCache = new Map();
function carGeo(type, paint){
  const key = type + paint; if (carGeoCache.has(key)) return carGeoCache.get(key);
  const t = CAR_T[type], g = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder(), gl = new GeoBuilder();
  const P = col(paint), G = col(0x1a2430), D = col(0x1c1c1e), Ch = col(0xb9bec4);
  const B = (w, h, d, x, y, z, c, b = g, rx = 0) => b.add(boxG(w, h, d), M4(x, y, z, rx), c);
  if (t.bike){
    B(.09, .09, 1.3, 0, .55, .05, D, g, -.12); B(.3, .24, .55, 0, .82, .22, P); B(.26, .1, .62, 0, .84, -.3, col(0x141414)); B(.28, .28, .42, 0, .45, .02, col(0x6d7278));
    g.add(cylG(.04, .05, .8, 8), M4(.18, .38, -.45, Math.PI / 2 - .15), Ch); B(.06, .5, .06, 0, .7, .78, Ch, g, -.4); B(.7, .04, .04, 0, 1.02, .7, D); B(.22, .12, .5, 0, .62, -.72, P, g, .2);
    B(.16, .12, .06, 0, .9, .86, col(0xfff6d8), lg); B(.14, .07, .04, 0, .78, -.98, col(0x8a1010), lg); B(.14, .07, .02, 0, .78, -1.0, col(0xff0000), bg); B(.02, .02, .02, 0, .5, 0, D, gl);
    const r = { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build() }; carGeoCache.set(key, r); return r;
  }
  const { L, W, h1, h2, cabL, cabO } = t, y0 = .32;
  B(W, h1 - y0, L, 0, (h1 + y0) / 2, 0, P);
  B(W - .06, .08, L * .96, 0, h1 + .01, 0, P);
  B(W * .99, .24, .28, 0, y0 + .12, L / 2 - .1, D); B(W * .99, .24, .28, 0, y0 + .12, -L / 2 + .1, D);
  B(W + .02, .1, L * .7, 0, y0 + .08, 0, D);
  B(W * .5, .14, .05, 0, h1 - .2, L / 2 + .005, D);
  const cw = W - .2, ch = h2 - h1;
  if (type === 'van' || type === 'swat'){ B(cw + .1, ch, cabL, 0, h1 + ch / 2, cabO, P); B(cw + .12, ch * .5, .7, 0, h1 + ch * .62, cabO + cabL / 2 - .45, G, gl); B(cw + .03, ch * .5, .05, 0, h1 + ch * .6, cabO + cabL / 2 + .01, G, gl); if (type === 'swat') B(W + .02, .22, L * .6, 0, h1 + .5, -.3, col(0xd0d4d8)); }
  else {
    B(cw, ch, cabL, 0, h1 + ch / 2, cabO, G, gl);
    B(cw + .04, .07, cabL - .25, 0, h2 + .02, cabO, P);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(.07, ch, .12, sx * (cw / 2 + .005), h1 + ch / 2, cabO + sz * (cabL / 2 - .06), P);
    B(.07, ch, .1, cw / 2 + .005, h1 + ch / 2, cabO, P); B(.07, ch, .1, -cw / 2 - .005, h1 + ch / 2, cabO, P);
  }
  B(.08, .08, .16, W / 2 + .04, h1 + .05, cabO + cabL / 2 - .1, P); B(.08, .08, .16, -W / 2 - .04, h1 + .05, cabO + cabL / 2 - .1, P);
  if (type === 'police'){ B(W + .015, .14, L * .8, 0, h1 - .25, 0, col(0x1847b8)); B(W + .016, .04, L * .8, 0, h1 - .14, 0, col(0xf0c419)); }
  if (type === 'taxi'){ B(.55, .18, .3, 0, h2 + .14, cabO, col(0xfff3c4)); B(W + .015, .1, L * .8, 0, h1 - .28, 0, col(0x222222)); }
  if (type === 'muscle'){ B(.5, .14, .9, 0, h1 + .07, L / 2 - 1.0, D); B(W + .015, .06, L * .9, .45, h1 + .005, 0, col(0xf2f2f2)); B(W + .015, .06, L * .9, -.45, h1 + .005, 0, col(0xf2f2f2)); }
  if (type === 'super'){ B(W * .95, .05, .4, 0, h1 + .34, -L / 2 + .3, D); B(.06, .3, .06, .55, h1 + .17, -L / 2 + .3, D); B(.06, .3, .06, -.55, h1 + .17, -L / 2 + .3, D); B(.1, .2, .9, W / 2 + .01, h1 - .2, -.4, D); B(.1, .2, .9, -W / 2 - .01, h1 - .2, -.4, D); }
  if (type === 'pickup'){ B(W - .1, .5, L * .42, 0, h1 + .1, -L * .27, col(0x202020)); B(.08, .5, L * .42, W / 2 - .06, h1 + .25, -L * .27, P); B(.08, .5, L * .42, -W / 2 + .06, h1 + .25, -L * .27, P); B(W - .1, .5, .08, 0, h1 + .25, -L / 2 + .05, P); }
  if (type === 'sports'){ B(W * .9, .05, .35, 0, h1 + .28, -L / 2 + .25, D); B(.06, .25, .06, .6, h1 + .14, -L / 2 + .25, D); B(.06, .25, .06, -.6, h1 + .14, -L / 2 + .25, D); }
  for (const sx of [-1, 1]){
    B(.36, .13, .05, sx * (W / 2 - .28), h1 - .17, L / 2 + .01, col(0xfff6d8), lg);
    B(.34, .12, .05, sx * (W / 2 - .26), h1 - .17, -L / 2 - .01, col(0x8a1010), lg);
    B(.34, .12, .02, sx * (W / 2 - .26), h1 - .17, -L / 2 - .04, col(0xff0000), bg);
  }
  const r = { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build() };
  carGeoCache.set(key, r); return r;
}
const WHEEL_MAX = 200;
const wheelGeo = (() => { const g = new GeoBuilder(); g.add(cylG(1, 1, .25, 14), M4(0, 0, 0, 0, 0, Math.PI / 2), col(0x161616));
  g.add(cylG(.6, .6, .27, 10), M4(0, 0, 0, 0, 0, Math.PI / 2), col(0x9aa0a6));
  g.add(boxG(.28, .15, 1.0), M4(0, 0, 0), col(0x5a5e63)); return g.build(); })();
const wheels = new THREE.InstancedMesh(wheelGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: .3 }), WHEEL_MAX);
wheels.count = 0; wheels.castShadow = true; wheels.frustumCulled = false; scene.add(wheels);
const barGeo = new THREE.BoxGeometry(.5, .12, .25);

const cars = [];
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const rightOf = (d, g) => { const [dx, dz] = DIRS[d]; return g && g.left ? [dz, -dx] : [-dz, dx]; };   // 달리는 쪽 차선. 영국, 일본처럼 왼쪽으로 달리는 나라는 반대다
function createCar(type, x, z, yaw, opts = {}){
  const t = CAR_T[type], paint = opts.paint || (type === 'police' ? '#f2f4f5' : type === 'swat' ? '#17191d' : type === 'taxi' ? '#ef8a1a' : pick(PAINT));
  const geo = carGeo(type, paint);
  const group = new THREE.Group(), chassis = new THREE.Group(); group.add(chassis);
  const body = new THREE.Mesh(geo.body, CAR_MAT); body.castShadow = true; body.receiveShadow = true;
  const glass = new THREE.Mesh(geo.glass, GLASS_MAT);
  const lights = new THREE.Mesh(geo.lights, LIGHT_MAT), brake = new THREE.Mesh(geo.brake, BRAKE_MAT); brake.visible = false;
  const drv = new THREE.Mesh(t.bike ? new THREE.BufferGeometry() : DRIVER_GEO, HUMAN_MAT); drv.position.set(0, t.h1 - .9, t.cabO + (type === 'van' || type === 'swat' ? t.cabL / 2 - 1.1 : .1)); drv.visible = false;
  chassis.add(body, glass, lights, brake, drv);
  const head = new THREE.Mesh(HEAD_GEO, t.bike ? HEAD_MAT1 : HEAD_MAT); head.position.set(0, .1, t.L / 2 + (t.bike ? 9.2 : 13.2)); head.renderOrder = 3; if (t.bike) head.scale.set(.62, 1, .7); head.visible = false; group.add(head);
  let bars = null;
  if (type === 'police' || type === 'swat'){ bars = [new THREE.Mesh(barGeo, BAR_R), new THREE.Mesh(barGeo, BAR_B)]; bars[0].position.set(.28, t.h2 + .1, t.cabO + (type === 'swat' ? 1.6 : 0)); bars[1].position.set(-.28, t.h2 + .1, t.cabO + (type === 'swat' ? 1.6 : 0)); chassis.add(...bars); }
  scene.add(group);
  const c = { paint, chassis, glass, drv, head, roll: 0, pitch: 0, pvF: 0, skidT: 0, type, t, group, body, lights, brake, bars, x, z, y: 0, yaw, vx: 0, vz: 0, vF: 0, steer: 0, spin: 0, hp: t.hp, maxHp: t.hp, dead: false, driver: null,
    ai: null, siren: false, fireT: -1, smokeT: 0, deadT: 0, special: !!opts.special, owner: opts.owner || null, honkT: 0, crashT: 0, police: type === 'police' || type === 'swat', occupants: opts.occupants ?? 0, lastHit: 0, id: Math.random() };
  cars.push(c);
  if (t.bike) attachRider(c);
  syncCar(c);
  return c;
}
function syncCar(c){ c.group.position.set(c.x, c.y, c.z); c.group.rotation.set(c.slope || 0, c.yaw, 0, 'YXZ'); if (c.chassis) c.chassis.rotation.set(c.pitch, 0, c.roll); }
function removeCar(c){ scene.remove(c.group); const i = cars.indexOf(c); if (i >= 0) cars.splice(i, 1); }

const _cp = { x: 0, z: 0 };
function carPhysics(c, dt, thr, st, hb, boost){
  const t = c.t, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), rx = -fz, rz = fx;
  let vF = c.vx * fx + c.vz * fz, vR = c.vx * rx + c.vz * rz;
  if (c.dead){ thr = 0; st = 0; hb = true; }
  const braking = (thr < -.05 && vF > .5) || (thr > .05 && vF < -.5);
  if (thr > .05){ if (vF < -.5) vF = Math.min(0, vF + 22 * thr * dt); else { const vm = t.vmax * (boost ? 1.35 : 1); vF += t.acc * (boost ? 2.4 : 1) * thr * dt * Math.max(0, 1 - vF / vm); if (boost) vF += 5 * dt; } }
  else if (thr < -.05){ if (vF > .5) vF = Math.max(0, vF + 24 * thr * dt); else vF = Math.max(-t.vmax * .3, vF + t.acc * .6 * thr * dt); }
  else vF *= Math.exp(-.35 * dt);
  vF -= vF * Math.abs(vF) * .002 * dt;
  if (hb){ vF *= Math.exp(-1.1 * dt); }
  const grip = hb ? 1.4 : 9;
  vR *= Math.exp(-grip * dt);
  c.steer = damp(c.steer, st, 8, dt);
  const sa = c.steer * .62 / (1 + Math.abs(vF) * .045);
  let yr = vF * Math.tan(sa) / 2.7; if (hb) yr *= 1.35;
  c.yaw -= yr * dt;
  c.roll = damp(c.roll, t.bike ? clamp(-yr * vF * .035, -.55, .55) : clamp(-yr * vF * .011, -.085, .085), 7, dt); c.pitch = damp(c.pitch, clamp(-(vF - c.pvF) / Math.max(dt, 1e-3) * .0045, -.06, .06), 7, dt); c.pvF = vF;
  if ((Math.abs(vR) > 2.6 || (hb && Math.abs(vF) > 6)) && c.y < .08 && !c.dead){ c.skidT -= dt; if (c.skidT <= 0){ c.skidT = .035; const bx = c.x - Math.sin(c.yaw) * (t.wzR ?? t.L / 2 - .85), bz = c.z - Math.cos(c.yaw) * (t.wzR ?? t.L / 2 - .85), ox = Math.cos(c.yaw) * (t.W / 2 - .1), oz = -Math.sin(c.yaw) * (t.W / 2 - .1), sp = Math.hypot(c.vx, c.vz), ln = Math.max(.5, sp * .05), vy = Math.atan2(c.vx, c.vz);
    skidMark(bx + ox, bz + oz, vy, ln); skidMark(bx - ox, bz - oz, vy, ln); if (c.driver === 'player'){ FXN.emit(bx, .3, bz, RR(-.5, .5), RR(.3, .8), RR(-.5, .5), RR(.6, 1.1), .5, 2, C_WSMOKE, .35, -.2, 1.5); if (rand() < .12) sfx('screech', c.x, c.z, .8); } } }
  const nfx = Math.sin(c.yaw), nfz = Math.cos(c.yaw), nrx = -nfz, nrz = nfx;
  c.vx = nfx * vF + nrx * vR; c.vz = nfz * vF + nrz * vR;
  c.x += c.vx * dt; c.z += c.vz * dt;
  c.vF = vF; c.braking = braking || (hb && Math.abs(vF) > 1);
  c.spin += vF / t.wr * dt;
  // 건물 충돌 (차체 앞·뒤 원)
  const rad = t.W * .55;
  for (const o of [t.L * .3, -t.L * .3, 0]){
    _cp.x = c.x + nfx * o; _cp.z = c.z + nfz * o;
    const ox = _cp.x, oz = _cp.z, n = collideCircle(_cp, rad);
    if (n){
      c.x += _cp.x - ox; c.z += _cp.z - oz;
      const vn = c.vx * n.x + c.vz * n.z;
      if (vn < 0){ c.vx -= n.x * vn * 1.35; c.vz -= n.z * vn * 1.35; carDamage(c, Math.max(0, -vn - 4) * 3.5, null); if (t.bike && -vn > 9 && c.driver === 'player'){ playerExitCar(true); damagePlayer(14 + -vn, { x: c.x, z: c.z }); notify('오토바이에서 떨어졌어요!'); } if (-vn > 5 && c.crashT <= 0){ sfx('crash', c.x, c.z, clamp(-vn / 15, .3, 1)); c.crashT = .4; if (c.driver === 'player') shake = Math.max(shake, clamp(-vn / 30, .1, .6)); } }
    }
  }
  c.crashT -= dt;
  c.y = damp(c.y, groundY(c.x, c.z), 12, dt);
  { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), hl = c.t.L * .45; c.slope = damp(c.slope || 0, -Math.atan2(groundY(c.x + fx * hl, c.z + fz * hl) - groundY(c.x - fx * hl, c.z - fz * hl), hl * 2), 10, dt); }
  syncCar(c);
}
function carDamage(c, dmg, src){
  if (c.dead || c.remote || dmg <= 0) return;
  c.hp -= dmg; c.lastHit = src;
  if (c.hp <= 0) explodeCar(c, src);
  else if (c.hp < c.maxHp * .12 && c.fireT < 0) c.fireT = 4.5;
}
function explodeCar(c, src){
  if (c.dead || c.remote) return;
  c.dead = true; c.hp = 0; c.fireT = -1; c.deadT = 0;
  c.body.material = BURNT_MAT; c._rimC = BURNT_RIM; c.lights.visible = false; c.brake.visible = false; if (c.bars) for (const b of c.bars) b.visible = false;
  c.vx += RR(-2, 2); c.vz += RR(-2, 2);
  fxExplosion(c.x, c.y, c.z); sfx('boom', c.x, c.z); scorchMark(c.x, c.z); c.glass.visible = false; c.drv.visible = false; c.head.visible = false; if (src === 'player') onEvent('boom');
  explosionDamage(c.x, c.z, c.t.ev ? 5.5 : 10, src, c);   // 전기차는 덜 터지고, 기름을 싣고 다니는 차는 더 크게 터진다
  if (c.driver === 'player') playerExitCar(true);
  else if (c.driver && c.driver !== 'player') { c.driver = null; c.ai = null; }
}
function updateWheels(){
  let k = 0;
  for (const c of cars){
    if (!c.group.visible) continue;
    const t = c.t, wx = t.bike ? 0 : t.W / 2 - .03, wz = t.bike ? t.L / 2 - .38 : t.L / 2 - .85, s = t.wr;
    for (let i = 0; i < 4 && k < WHEEL_MAX; i++){
      if (t.bike && i % 2) continue;
      const front = i < 2, sx = i % 2 ? -1 : 1;
      _v1.set(sx * wx, s, front ? wz : -wz);
      _q1.setFromEuler(new THREE.Euler(c.spin, front ? -c.steer * .5 : 0, 0, 'YXZ'));
      _m1.compose(_v1, _q1, _v2.set(s, s, s));
      _m1.premultiply(c.group.matrixWorld);
      wheels.setMatrixAt(k++, _m1);
    }
  }
  wheels.count = k; wheels.instanceMatrix.needsUpdate = true;
}

// ---------- 교통 AI ----------
function startTrafficAI(c, ni, nj, dir, g){ c.ai = { mode: 'traffic', wps: [], ni, nj, dir, g: g || GA, stuck: 0, rev: 0, fast: 0 }; }
function planNext(c){
  const a = c.ai, g = a.g || GA, d = a.dir, [dx, dz] = DIRS[d], nx = g.RX[a.ni], nz = g.RZ[a.nj], n = g.N, gw = g.gw, atGw = gw && a.ni === gw.i && a.nj === gw.j;
  const opts = [];
  for (let k = 0; k < 4; k++){ if (k === (d + 2) % 4) continue; const [ex, ez] = DIRS[k], ti = a.ni + ex, tj = a.nj + ez; if (ti < 0 || tj < 0 || ti > n || tj > n){ if (atGw && k === gw.out){ opts.push(k); if (rand() < .6) opts.push(k); } continue; } opts.push(k); if (k === d){ opts.push(k); opts.push(k); } }
  const d2 = opts.length ? pick(opts) : (d + 2) % 4;
  const [r1x, r1z] = rightOf(d, g), [r2x, r2z] = rightOf(d2, g), [ex, ez] = DIRS[d2];
  if (atGw && d2 === gw.out){ a.wps.push({ x: nx - dx * 11 + r1x * LANE, z: nz - dz * 11 + r1z * LANE, s: d2 === d ? 14 : 8, stop: true, ti: a.ni, tj: a.nj, axis: d % 2, g }); pushHighway(c, gw.s, gw.s > 0 ? 1 : HW.n - 2); return; }
  const turn = d2 !== d, sp = turn ? 7 : 14;
  const P0 = [nx - dx * 11 + r1x * LANE, nz - dz * 11 + r1z * LANE];
  const P2 = [nx + ex * 11 + r2x * LANE, nz + ez * 11 + r2z * LANE];
  const P1 = turn ? [nx + r1x * LANE + r2x * LANE, nz + r1z * LANE + r2z * LANE] : [(P0[0] + P2[0]) / 2, (P0[1] + P2[1]) / 2];
  a.wps.push({ x: P0[0], z: P0[1], s: turn ? 8 : 14, stop: true, ti: a.ni, tj: a.nj, axis: d % 2, g });
  for (const u of [.35, .7, 1]){ const k = 1 - u; a.wps.push({ x: k * k * P0[0] + 2 * k * u * P1[0] + u * u * P2[0], z: k * k * P0[1] + 2 * k * u * P1[1] + u * u * P2[1], s: sp }); }
  a.dir = d2; a.ni += ex; a.nj += ez;
}
// 앞에 장애물이 있는지 (거리 반환)
function obstacleAhead(c, range){
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
  let best = range;
  const test = (x, z, w) => { const dx = x - c.x, dz = z - c.z, lz = dx * fx + dz * fz; if (lz < 0 || lz > best) return; const lx = Math.abs(dx * -fz + dz * fx); if (lx < 1.6 + w) best = lz; };
  for (const o of cars) if (o !== c && Math.abs(o.y - c.y) < 3) test(o.x, o.z, 1);
  for (const h of humans) if (!h.dead && !h.hidden) test(h.group.position.x, h.group.position.z, .2);
  if (!player.inCar && !player.dead && !HID.k && player.pos.y < c.y + c.t.h1 - .2) test(player.pos.x, player.pos.z, .3);
  return best;
}
function driveToward(c, tx, tz, desired, dt, avoid = true){
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
  const dx = tx - c.x, dz = tz - c.z, lx = dx * -fz + dz * fx, lz = dx * fx + dz * fz;
  let st = clamp(Math.atan2(lx, lz) * 1.6, -1, 1);
  if (avoid){ const ob = obstacleAhead(c, 5 + Math.abs(c.vF) * 1.4 + c.t.L / 2); if (ob < 30) desired = Math.min(desired, Math.max(0, (ob - c.t.L / 2 - 3.5) * .9)); }
  let thr = clamp((desired - c.vF) * .45, -1, 1);
  if (desired < .5 && c.vF < .6) thr = 0;
  return [thr, st, desired];
}
function trafficAI(c, dt){
  const a = c.ai;
  if (a.wps.length < 3) planNext(c);
  let w = a.wps[0];
  const red = w.stop && a.fast <= 0 && tlState(w.ti, w.tj, w.axis, w.g) !== 'g';
  const dw = Math.sqrt(d2(c.x, c.z, w.x, w.z));
  if (dw < 4 && !(red && !w.go)){ a.wps.shift(); if (a.wps.length < 3) planNext(c); w = a.wps[0]; }
  else if (w.stop && !red && dw < 12) w.go = true;
  const fast = a.fast > 0 ? 1.7 : 1; a.fast -= dt;
  let tgtS = w.s * fast; if (red && !w.go) tgtS = Math.min(tgtS, Math.max(0, (dw - 2.2) * .85));
  let [thr, st, des] = driveToward(c, w.x, w.z, tgtS, dt);
  if (des < .5 && Math.abs(c.vF) < .5 && !(red && !w.go)){ c.honkT += dt; if (c.honkT > 2.5){ c.honkT = -RR(2, 5); sfx('horn', c.x, c.z, .7); } }
  carPhysics(c, dt, thr, st, false);
}
// 격자 BFS (경찰 추격)
function nearestNode(x, z, g = GA){ return [clamp(Math.round((x - g.RX[0]) / CELL), 0, g.N), clamp(Math.round((z - g.RZ[0]) / CELL), 0, g.N)]; }
function bfsNext(si, sj, ti, tj){
  if (si === ti && sj === tj) return [ti, tj];
  const W = N + 1, prev = new Int16Array(W * W).fill(-1), q = [si * W + sj]; prev[si * W + sj] = si * W + sj;
  while (q.length){ const cur = q.shift(), ci = Math.floor(cur / W), cj = cur % W; if (ci === ti && cj === tj) break;
    for (const [dx, dz] of DIRS){ const ni = ci + dx, nj = cj + dz; if (ni < 0 || nj < 0 || ni > N || nj > N) continue; const k = ni * W + nj; if (prev[k] >= 0) continue; prev[k] = cur; q.push(k); } }
  let k = ti * W + tj; if (prev[k] < 0) return [ti, tj];
  while (prev[k] !== si * W + sj) k = prev[k];
  return [Math.floor(k / W), k % W];
}
// 지금 달리는 도로에서 들어갈 교차로 고르기
function entryNode(c, ti, tj, g = GA){
  const RX = g.RX, RZ = g.RZ, n = g.N, fi = (c.x - RX[0]) / CELL, fj = (c.z - RZ[0]) / CELL, ir = Math.round(fi), jr = Math.round(fj);
  const onV = Math.abs(c.x - RX[clamp(ir, 0, n)]) < HR + 3, onH = Math.abs(c.z - RZ[clamp(jr, 0, n)]) < HR + 3;
  let cand = [];
  if (onV && onH) cand = [[ir, jr]];
  else if (onH) cand = [[Math.floor(fi), jr], [Math.ceil(fi), jr]];
  else if (onV) cand = [[ir, Math.floor(fj)], [ir, Math.ceil(fj)]];
  else cand = [nearestNode(c.x, c.z, g)];
  cand = cand.map(([i, j]) => [clamp(i, 0, n), clamp(j, 0, n)]);
  let best = cand[0], bs = 1e9;
  for (const [i, j] of cand){ const sc = (Math.abs(ti - i) + Math.abs(tj - j)) * CELL + Math.hypot(RX[i] - c.x, RZ[j] - c.z); if (sc < bs){ bs = sc; best = [i, j]; } }
  return best;
}
function chaseAI(c, dt){
  const a = c.ai, tx = player.inCar ? player.car.x : player.pos.x, tz = player.inCar ? player.car.z : player.pos.z;
  const dist = Math.hypot(tx - c.x, tz - c.z);
  a.los = (a.losT = (a.losT || 0) - dt) > 0 ? a.los : (a.losT = .3, dist < 70 && hasLOS(c.x, 1.2, c.z, tx, 1.2, tz));
  let gx = tx, gz = tz;
  if (!a.los || dist > 45){
    const gc = gridAt(c.x, c.z, 14), gt = gridAt(tx, tz, 14);
    if (gc){
      if (a.nodeG !== gc){ a.node = null; a.nodeG = gc; }
      const toGw = gt !== gc, gwx = toGw ? chaseGateway(gc, tx, tz) : null, [ti, tj] = toGw ? [gwx.i, gwx.j] : nearestNode(tx, tz, gc), RX = gc.RX, RZ = gc.RZ;
      if (!a.node || Math.hypot(RX[a.node[0]] - c.x, RZ[a.node[1]] - c.z) < 10){
        if (!a.node) a.node = entryNode(c, ti, tj, gc);
        else { const [i, j] = a.node, di = ti - i, dj = tj - j;
          if (di || dj) a.node = (Math.abs(di) > Math.abs(dj) || (Math.abs(di) === Math.abs(dj) && rand() < .5)) ? [i + Math.sign(di), j] : [i, j + Math.sign(dj)]; }
      }
      if (a.node[0] === ti && a.node[1] === tj && Math.hypot(RX[ti] - c.x, RZ[tj] - c.z) < 10){ if (toGw){ const p = gwx.p; gx = p.x; gz = p.z; } else { gx = tx; gz = tz; } }
      else { gx = RX[a.node[0]]; gz = RZ[a.node[1]]; }
    } else {
      a.node = null; a.nodeG = null;
      const rg = chaseRoadGoal(c, tx, tz);
      if (rg){ gx = rg.x; gz = rg.z; }
      else { const hc = hwNearest(c.x, c.z, a), ht = gt ? (gt === GA ? 0 : HW.n - 1) : hwNearest(tx, tz).i;
      if (hc.d < 45 && Math.abs(hc.i - ht) > 5 && (!gt || gt === GA || gt === GB)){ const p = HW.pts[clamp(hc.i + Math.sign(ht - hc.i) * 7, 0, HW.n - 1)]; gx = p.x; gz = p.z; } }
    }
  } else a.node = null;
  let des = dist > 30 ? 30 : Math.max(0, dist - 6) * 1.1;
  if (!player.inCar && dist < 14) des = 0;
  let [thr, st] = driveToward(c, gx, gz, des, dt, !(player.inCar && dist < 25));
  if (a.rev > 0){ a.rev -= dt; thr = -1; st = -st; }
  else if (thr > .4 && Math.abs(c.vF) < 1){ a.stuck += dt; if (a.stuck > 1.2){ a.rev = 1.1; a.stuck = 0; } } else a.stuck = 0;
  carPhysics(c, dt, thr, st, false);
  if (!player.inCar && dist < 16 && Math.abs(c.vF) < 1.5 && c.occupants > 0) deployCops(c);
}
