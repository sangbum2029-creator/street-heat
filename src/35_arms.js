// =================== 무기 탑재 탈것 · 탱크 · 순찰정 · 전함 · 우주선 · 레이저 발사기 ===================
// ---------- 빔(레이저) 효과 ----------
const BEAMS = [], BEAM_GEO = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true); BEAM_GEO.rotateX(Math.PI / 2); BEAM_GEO.translate(0, 0, .5);
function beam(a, b, color, w = .06, life = .08){
  let m = BEAMS.find(q => !q.visible);
  if (!m){ if (BEAMS.length >= 30) m = BEAMS[0]; else { m = new THREE.Mesh(BEAM_GEO, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.frustumCulled = false; scene.add(m); BEAMS.push(m); } }
  m.material.color.setHex(color); m.material.opacity = 1; m.visible = true; m.life = m.life0 = life; m.position.copy(a); m.lookAt(b); m.scale.set(w, w, Math.max(.1, a.distanceTo(b)));
  FXA.emit(b.x, b.y, b.z, RR(-1, 1), RR(.5, 2), RR(-1, 1), .12, .5, .1, C_SPARK, 1);
}
function beamFrame(dt){ for (const m of BEAMS) if (m.visible){ m.life -= dt; m.material.opacity = Math.max(0, m.life / m.life0); if (m.life <= 0) m.visible = false; } }
const zap = f => noiseHitSafe(.22, f, 'bandpass', .35);

// ---------- 탈것 무기 ----------
const VWD = {
  mg: { n: '기관총', rate: .075, dmg: 22, car: .5, spread: .012, range: 260, snd: 'smg' },
  rocket: { n: '로켓', rate: .75, rocket: true, speed: 1.7 },
  laser: { n: '레이저', rate: .06, dmg: 16, car: .8, spread: .002, range: 340, beam: 0xff3b30 },
  cannon: { n: '대포', rate: 1.1, rocket: true, speed: 2.5, big: true },
  plasma: { n: '플라스마포', rate: .2, rocket: true, speed: 3.2, plasma: true },
  blaster: { n: '우주 레이저', rate: .05, dmg: 20, car: 1, spread: .002, range: 420, beam: 0x39ff7a },
};
const PLASMA_MAT = new THREE.MeshBasicMaterial({ color: 0x5cffb0, fog: false });
const _vwd = V3(), _vws = V3(), _vwm = V3();
function vehMuzzle(c){ if (c.mz){ c.group.updateMatrixWorld(true); return c.mz.getWorldPosition(V3()); } return V3(c.x, c.y + c.t.h2 + .2, c.z); }
function vehShoot(c, w){
  camera.getWorldDirection(_vwd);
  const origin = camera.position.clone(), skip = origin.distanceTo(_vwm.set(c.x, c.y, c.z)) + Math.min(c.t.L * .5, 8);
  const o = origin.clone().addScaledVector(_vwd, skip), r = raycastWorld(o, _vwd, w.range || 420, player), muzzle = vehMuzzle(c);
  const dir = r.point.clone().sub(muzzle).normalize();
  if (w.rocket){
    fireRocket(muzzle.clone().addScaledVector(dir, 1.2), dir, 'player'); const pj = projs[projs.length - 1]; pj.vel.multiplyScalar(w.speed || 1);
    if (w.plasma){ pj.mesh.material = PLASMA_MAT; pj.mesh.scale.setScalar(2.2); zap(900); }
    if (w.big){ sfx('shotgun', c.x, c.z); shake = Math.max(shake, .25); cam.kick += .06; for (let k = 0; k < 6; k++) FXN.emit(muzzle.x, muzzle.y, muzzle.z, dir.x * 6 + RR(-1, 1), dir.y * 6 + RR(0, 1), dir.z * 6 + RR(-1, 1), RR(.6, 1.2), .8, 3, C_SMOKE, .6, -.3, 1.4); }
    fxMuzzle(muzzle, true); gunshotHeard(c.x, c.z); return;
  }
  _vws.copy(dir).add(V3(RR(-1, 1), RR(-1, 1), RR(-1, 1)).multiplyScalar(w.spread)).normalize();
  const h = raycastWorld(muzzle.clone().addScaledVector(_vws, .8), _vws, w.range, player);
  if (w.beam){ beam(muzzle, h.point, w.beam, .07); zap(w.beam === 0xff3b30 ? 2400 : 3200); } else { fxTracer(muzzle, h.point); fxMuzzle(muzzle, false); sfx(w.snd, c.x, c.z); }
  let hit = false, killed = false;
  if (h.type === 'human'){ const q = h.obj, was = q.dead; damageHuman(q, w.dmg * (h.head ? 2 : 1), 'player', _vws, h.head); fxImpact(h.point.x, h.point.y, h.point.z, 'flesh'); hit = true; killed = !was && q.dead; }
  else if (h.type === 'car'){ carDamage(h.obj, w.dmg * w.car, 'player'); fxImpact(h.point.x, h.point.y, h.point.z, 'metal'); hit = true; if (h.obj.ai && h.obj.ai.mode === 'traffic') h.obj.ai.fast = 6; if (h.obj.police && h.obj.occupants) addHeat(.4, 1); }
  else if (h.type === 'heli'){ heliDamage(h.obj, w.dmg, 'player'); fxImpact(h.point.x, h.point.y, h.point.z, 'metal'); hit = true; }
  else if (h.type === 'bld') fxImpact(h.point.x, h.point.y, h.point.z, 'bld');
  if (hit) sfx(killed ? 'kill' : 'hit');
  cam.kick += .004; gunshotHeard(c.x, c.z);
}
const vweapEl = (() => { const e = document.createElement('div'); e.id = 'vweap'; e.className = 'hidden'; $('hud').append(e); return e; })();
function vehWeapons(dt, c){
  const arms = c.t.arms; if (!arms || c.dead) return;
  const V = c.vw || (c.vw = { i: 0, t: 0, kx: false });
  V.t -= dt;
  const sw = inp.horn || (keys.KeyX && !V.kx); V.kx = !!keys.KeyX;
  if (sw){ inp.horn = false; V.i = (V.i + 1) % arms.length; sfx('reload'); notify(`무기: ${VWD[arms[V.i]].n}`, 1.2); }
  const w = VWD[arms[V.i]];
  const s = `${w.n} · ${IS_TOUCH ? '무기 버튼' : 'X'}로 바꾸기`; if (vweapEl.textContent !== s) vweapEl.textContent = s;
  if (inp.fire && V.t <= 0 && !paused){ V.t = w.rate; vehShoot(c, w); }
}
function aimTurret(c, dt){
  if (!c.turret) return;
  const ty = angDiff(0, cam.yaw - c.yaw); c.turret.rotation.y += angDiff(c.turret.rotation.y, ty) * (1 - Math.exp(-5 * dt));
  if (c.barrel) c.barrel.rotation.x = damp(c.barrel.rotation.x, -clamp(cam.pitch + .2, -.08, .45), 5, dt);
  if (c.turret2) c.turret2.rotation.y = c.turret.rotation.y + Math.PI;
}
const updatePlayerCarW0 = updatePlayerCar;
updatePlayerCar = function(dt){
  const c = player.car;
  if (c.t.arms){ vehWeapons(dt, c); aimTurret(c, dt); }
  updatePlayerCarW0(dt);
};
const weaponTickW0 = weaponTick;
weaponTick = function(dt){ const P = player; if (P.inCar && P.car && P.car.t.arms) return; return weaponTickW0(dt); };
const updateHUDW0 = updateHUD;
updateHUD = function(force){
  updateHUDW0(force); const P = player; if (!P) return;
  const armed = P.inCar && P.car && P.car.t.arms && !P.dead;
  vweapEl.classList.toggle('hidden', !armed);
  if (armed){ hud.cross.style.display = ''; if (IS_TOUCH && tb.aim.textContent !== '무기') tb.aim.textContent = '무기'; }
};

// ---------- 새 탈것 ----------
Object.assign(CAR_T, {
  tank: { L: 7.4, W: 3.6, h1: 1.6, h2: 2.7, cabL: 2.2, cabO: -.4, wr: .45, vmax: 17, acc: 5.5, hp: 1600, name: '탱크', eng: .5, nowheel: true, arms: ['cannon', 'mg'] },
  patrol: { L: 9.6, W: 3.1, h1: 1.4, h2: 2.6, cabL: 2.4, cabO: -.6, wr: .3, vmax: 30, acc: 10, hp: 500, name: '무장 순찰정', eng: .9, boat: true, nowheel: true, dz: -1.4, dy: .1, arms: ['mg', 'rocket'] },
  warship: { L: 64, W: 11, h1: 4, h2: 9, cabL: 8, cabO: -2, wr: .3, vmax: 15, acc: 2.6, hp: 6000, name: '대형 전함', eng: .3, boat: true, nowheel: true, arms: ['cannon', 'rocket', 'mg'] },
  spaceship: { L: 14, W: 9, h1: 2.2, h2: 3.2, cabL: 3, cabO: 2.2, wr: .3, vmax: 140, acc: 30, hp: 900, name: '우주선', eng: .25, fly: true, space: true, nowheel: true, dz: 2.6, dy: .6, arms: ['blaster', 'plasma', 'rocket'] },
});
CAR_T.heli.arms = ['mg', 'rocket', 'laser'];
CAR_KEYS.push('tank', 'patrol', 'warship', 'spaceship');
function hullTo(g, w, z0, z1, bow, y0, h, c){
  const s = new THREE.Shape(), pts = [[-w / 2, z0], [w / 2, z0], [w / 2, z1 - bow], [w * .3, z1 - bow * .3], [0, z1], [-w * .3, z1 - bow * .3], [-w / 2, z1 - bow]];
  s.moveTo(pts[0][0], -pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], -pts[i][1]);
  const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 1 }); geo.rotateX(-Math.PI / 2); geo.translate(0, y0, 0); g.add(geo, new THREE.Matrix4(), c);
}
function armsGeo(type, paint){
  const key = type + paint; if (carGeoCache.has(key)) return carGeoCache.get(key);
  const g = new GeoBuilder(), gl = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder(), P = col(paint), D = col(0x1d1f22), Gy = col(0x7c838b), Lg = col(0xb9bec4), W = col(0xeef1f5);
  if (type === 'tank'){
    const O2 = col(0x46532c);
    for (const s of [-1, 1]){ g.add(new THREE.BoxGeometry(.95, .9, 7.1), M4(s * 1.35, .45, 0), D); g.add(new THREE.BoxGeometry(1.05, .12, 7.3), M4(s * 1.35, .96, 0), P);
      for (let k = -3; k <= 3; k++) g.add(new THREE.CylinderGeometry(.36, .36, .2, 10), M4(s * 1.86, .42, k * .95, 0, 0, Math.PI / 2), col(0x2a2c2f)); }
    g.add(new THREE.BoxGeometry(2.5, .8, 6.3), M4(0, 1.2, 0), P); g.add(new THREE.BoxGeometry(2.5, .55, 1.3), M4(0, 1.28, 3.25, -.55, 0, 0), P); g.add(new THREE.BoxGeometry(2.3, .3, 1.5), M4(0, 1.66, -2.4), O2);
    for (const s of [-1, 1]) lg.add(new THREE.BoxGeometry(.22, .14, .08), M4(s * .95, 1.35, 3.72), col(0xfff3d0));
    gl.add(new THREE.BoxGeometry(.5, .12, .12), M4(-.6, 1.62, 2.6), W); bg.add(new THREE.BoxGeometry(.2, .12, .05), M4(.9, 1.3, -3.18), col(0xff2020));
  } else if (type === 'patrol'){
    hullTo(g, 2.9, -4.7, 4.8, 3.2, -.5, .25, D); hullTo(g, 3.1, -4.8, 4.9, 3.3, -.3, .75, P); hullTo(g, 3.12, -4.8, 4.85, 3.2, .45, .3, Lg);
    g.add(new THREE.BoxGeometry(2.4, .06, 6), M4(0, .76, -1), Gy); g.add(new THREE.BoxGeometry(2.0, 1.3, 2.4), M4(0, 1.4, -.8), Lg); g.add(new THREE.BoxGeometry(2.1, .12, 2.6), M4(0, 2.1, -.8), Gy);
    g.add(new THREE.CylinderGeometry(.06, .06, 2.4, 5), M4(0, 3.2, -1.4), D); g.add(new THREE.BoxGeometry(1, .08, .2), M4(0, 4.2, -1.4), D);
    g.add(new THREE.CylinderGeometry(.35, .45, .5, 10), M4(0, 1.05, 2.2), D); g.add(new THREE.BoxGeometry(.5, .35, .7), M4(0, 1.45, 2.2), Gy); g.add(new THREE.CylinderGeometry(.06, .07, 1.4, 8), M4(0, 1.5, 2.9, Math.PI / 2, 0, 0), D);
    g.add(new THREE.BoxGeometry(.7, .8, .6), M4(0, .4, -4.95), D);
    gl.add(new THREE.BoxGeometry(1.8, .5, .06), M4(0, 1.7, .41), W);
    lg.add(new THREE.SphereGeometry(.08, 6, 4), M4(1.1, .9, 3), col(0xff2a2a)); lg.add(new THREE.SphereGeometry(.08, 6, 4), M4(-1.1, .9, 3), col(0x2aff6a)); bg.add(new THREE.BoxGeometry(.05, .05, .05), M4(0, .5, -4.6), col(0xff2020));
  } else if (type === 'warship'){
    hullTo(g, 10.4, -32, 32, 15, -2.2, 1.6, col(0x7a2a24)); hullTo(g, 11, -32, 32.5, 15, -.6, 3.6, P); hullTo(g, 11.04, -32.1, 32.2, 15, 2.9, .25, col(0x3d434a));
    g.add(new THREE.BoxGeometry(9.6, .1, 50), M4(0, 3.0, -5), Gy);
    g.add(new THREE.BoxGeometry(7, 4, 15), M4(0, 5, -4), Lg); g.add(new THREE.BoxGeometry(6, 2.4, 5), M4(0, 8.2, 0), Lg); g.add(new THREE.BoxGeometry(7.4, .25, 6.4), M4(0, 9.5, 0), Gy);
    g.add(new THREE.CylinderGeometry(.25, .4, 10, 8), M4(0, 14, -3), Gy); g.add(new THREE.BoxGeometry(3.4, .3, .6), M4(0, 17, -3), D); g.add(new THREE.BoxGeometry(2.2, 1.4, .3), M4(0, 15.5, -2.6), Lg);
    g.add(new THREE.BoxGeometry(2.6, 4.6, 3.6), M4(0, 9, -9.5), Gy); g.add(new THREE.BoxGeometry(2.7, .5, 3.7), M4(0, 11.4, -9.5), D);
    for (const s of [-1, 1]){ g.add(new THREE.BoxGeometry(1.4, 1.2, 4), M4(s * 4.2, 4.4, -12), col(0xe86a2a)); g.add(new THREE.BoxGeometry(.5, .5, 2.2), M4(s * 3.6, 4.0, 6), D); }
    g.add(new THREE.CylinderGeometry(.04, .04, 8, 4), M4(0, 7, 24, .9, 0, 0), D);
    gl.add(new THREE.BoxGeometry(5.6, .9, .1), M4(0, 8.5, 2.52), W);
    lg.add(new THREE.SphereGeometry(.2, 6, 4), M4(3.8, 9.6, 0), col(0xff2a2a)); lg.add(new THREE.SphereGeometry(.2, 6, 4), M4(-3.8, 9.6, 0), col(0x2aff6a)); lg.add(new THREE.SphereGeometry(.25, 6, 4), M4(0, 18.6, -3), col(0xfff6d8));
    bg.add(new THREE.BoxGeometry(.1, .1, .1), M4(0, 3, -31), col(0xff2020));
  } else {
    const Bl = col(0x2f7dff), Sl = col(0xc9ced6);
    g.add(new THREE.SphereGeometry(1, 20, 12), M4(0, 1.7, 0, 0, 0, 0, 1.35, .95, 6.6), W);
    g.add(new THREE.SphereGeometry(1, 14, 8), M4(0, 1.35, -.6, 0, 0, 0, 1.5, .6, 4.4), Sl);
    for (const s of [-1, 1]){ g.add(new THREE.BoxGeometry(4.6, .2, 3.8), M4(s * 2.7, 1.35, -1.8, 0, s * .55, 0), Sl); g.add(new THREE.BoxGeometry(3.4, .22, .5), M4(s * 2.9, 1.47, -2.6, 0, s * .55, 0), Bl);
      g.add(new THREE.BoxGeometry(.16, 2.2, 2.4), M4(s * 1.25, 2.7, -5.1, 0, 0, s * .32), W); g.add(new THREE.CylinderGeometry(.72, .82, 2.6, 12), M4(s * 1.35, 1.45, -6.1, Math.PI / 2, 0, 0), D);
      g.add(new THREE.BoxGeometry(.4, .5, .6), M4(s * 1.2, .25, 1.6), D); g.add(new THREE.BoxGeometry(.4, .5, .6), M4(s * 1.6, .25, -3.6), D);
      lg.add(new THREE.CylinderGeometry(.6, .6, .22, 12), M4(s * 1.35, 1.45, -7.45, Math.PI / 2, 0, 0), col(0x55e8ff)); lg.add(new THREE.SphereGeometry(.1, 6, 4), M4(s * 5.2, 1.4, -3.6), s > 0 ? col(0xff2a2a) : col(0x2aff6a)); }
    g.add(new THREE.BoxGeometry(.4, .5, .6), M4(0, .25, 4.4), D);
    gl.add(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI * .55), M4(0, 2.05, 2.7, -.1, 0, 0, .9, .75, 2.3), W);
    bg.add(new THREE.BoxGeometry(.1, .1, .1), M4(0, 1.6, -6.7), col(0xff2020));
  }
  const r = { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build() }; carGeoCache.set(key, r); return r;
}
const ARMS_TYPES = new Set(['tank', 'patrol', 'warship', 'spaceship']);
const carGeoW0 = carGeo;
carGeo = function(type, paint){ if (ARMS_TYPES.has(type)) return armsGeo(type, paint); return carGeoW0(type, paint); };
const TANK_TUR = (() => { const g = new GeoBuilder(), P = col(0x5b6b3a), D = col(0x1d1f22);
  g.add(new THREE.BoxGeometry(2.0, .75, 2.7), M4(0, 0, -.1), P); g.add(new THREE.BoxGeometry(1.7, .6, .8), M4(0, -.05, 1.25, -.3, 0, 0), P);
  g.add(new THREE.CylinderGeometry(.34, .34, .2, 10), M4(-.45, .45, -.3), D); g.add(new THREE.BoxGeometry(.2, .2, .7), M4(.55, .5, .1), D); g.add(new THREE.BoxGeometry(.06, 1.2, .06), M4(-.8, .9, -1), D); return g.build(); })();
const TANK_BAR = (() => { const g = new GeoBuilder(), D = col(0x2a2d24);
  g.add(new THREE.CylinderGeometry(.12, .15, 3.8, 10), M4(0, 0, 1.9, Math.PI / 2, 0, 0), col(0x4e5a33)); g.add(new THREE.CylinderGeometry(.19, .19, .45, 10), M4(0, 0, 3.85, Math.PI / 2, 0, 0), D); return g.build(); })();
const SHIP_TUR = (() => { const g = new GeoBuilder(), Gy = col(0x8a9199), D = col(0x2a2d30);
  g.add(new THREE.CylinderGeometry(2.2, 2.4, 1.1, 14), M4(0, .55, 0), Gy); g.add(new THREE.BoxGeometry(3.4, 1.6, 4.2), M4(0, 1.6, 0), Gy);
  for (const s of [-1, 1]) g.add(new THREE.CylinderGeometry(.17, .22, 7, 8), M4(s * .7, 1.6, 5.4, Math.PI / 2, 0, 0), D); return g.build(); })();
const createCarW0 = createCar;
createCar = function(type, x, z, yaw, opts = {}){
  const c = createCarW0(type, x, z, yaw, ARMS_TYPES.has(type) ? { ...opts, special: true } : opts);
  const mz = (parent, x0, y0, z0) => { const o = new THREE.Object3D(); o.position.set(x0, y0, z0); parent.add(o); c.mz = o; };
  if (type === 'tank'){ c.drv.visible = false; c.turret = new THREE.Group(); c.turret.position.set(0, 1.95, -.35); c.chassis.add(c.turret); c.turret.add(new THREE.Mesh(TANK_TUR, CAR_MAT));
    c.barrel = new THREE.Group(); c.barrel.position.set(0, .05, 1.4); c.turret.add(c.barrel); c.barrel.add(new THREE.Mesh(TANK_BAR, CAR_MAT)); mz(c.barrel, 0, 0, 4.2); }
  else if (type === 'warship'){ c.drv.visible = false; c.turret = new THREE.Group(); c.turret.position.set(0, 3.0, 17); c.chassis.add(c.turret); c.turret.add(new THREE.Mesh(SHIP_TUR, CAR_MAT));
    c.turret2 = new THREE.Group(); c.turret2.position.set(0, 3.0, -22); c.turret2.rotation.y = Math.PI; c.chassis.add(c.turret2); c.turret2.add(new THREE.Mesh(SHIP_TUR, CAR_MAT)); mz(c.turret, 0, 1.6, 9.2);
    c.y = SEA_Y + .12; syncCar(c); }
  else if (type === 'patrol'){ mz(c.chassis, 0, 1.5, 3.7); c.y = SEA_Y + .12; syncCar(c); }
  else if (type === 'spaceship'){ mz(c.chassis, 0, 1.2, 7.2); c.hr = { vy: 0, spool: 0, crashed: false }; }
  else if (type === 'heli'){ mz(c.chassis, 0, .7, 2.9); }
  return c;
};

// ---------- 우주선 비행 ----------
function spaceStep(c, dt, thr, st, lift, driven){
  const H = c.hr || (c.hr = { vy: 0, spool: 0, crashed: false });
  H.spool = damp(H.spool, driven && !c.dead ? 1 : 0, driven ? 1.6 : .5, dt);
  let fl = heliFloor(c.x, c.z, c.y + .2);
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
  let vF = c.vx * fx + c.vz * fz, vR = -c.vx * fz + c.vz * fx;
  const air = c.y > fl + .3;
  if (c.dead){ if (!H.crashed){ H.vy -= 16 * dt; c.yaw += dt * 1.8; if (rand() < .7) FXN.emit(c.x, c.y + 2, c.z, RR(-1, 1), 2, RR(-1, 1), 2, 1.5, 5, C_SMOKE, .7, -.3, 1); } else { vF = vR = 0; H.vy = 0; } }
  else if (H.spool > .6 && driven){
    vF = damp(vF, air ? thr * c.t.vmax * (thr < 0 ? .3 : 1) : clamp(thr * 4, -2, 4), air ? .55 : 2, dt); vR = damp(vR, 0, 1.4, dt);
    c.yaw -= st * (air ? 1.2 : .6) / (1 + Math.abs(vF) * .006) * dt; H.vy = damp(H.vy, lift * (c.y > 300 ? 55 : 36), 1.8, dt);
  } else if (!driven && air){ H.spool = Math.max(H.spool, .65); vF = damp(vF, 0, .8, dt); vR = damp(vR, 0, 1.2, dt); H.vy = damp(H.vy, -8, 1.2, dt); }
  else { vF = damp(vF, 0, 1.4, dt); vR = damp(vR, 0, 2, dt); H.vy = air ? H.vy - 14 * dt : 0; }
  const nfx = Math.sin(c.yaw), nfz = Math.cos(c.yaw); c.vx = nfx * vF - nfz * vR; c.vz = nfz * vF + nfx * vR;
  const ox = c.x, oz = c.z, oy = c.y; c.x += c.vx * dt; c.z += c.vz * dt; c.y += H.vy * dt;
  heliWalls(c, oy, 4.5);
  if (mountY(c.x, c.z) > oy + 2.5){ c.x = ox; c.z = oz; const sp = Math.hypot(c.vx, c.vz); if (sp > 8) carDamage(c, (sp - 8) * 6, null); c.vx *= -.3; c.vz *= -.3; }
  fl = heliFloor(c.x, c.z, oy + .2);
  if (c.y < fl){ const imp = -H.vy; if (c.dead){ if (!H.crashed){ H.crashed = true; fxExplosion(c.x, fl + 1, c.z); sfx('boom', c.x, c.z); explosionDamage(c.x, c.z, 11, c.lastHit || null, c); scorchMark(c.x, c.z); } } else if (imp > 12) carDamage(c, (imp - 12) * 10, null); c.y = fl; H.vy = Math.max(0, H.vy); }
  c.y = Math.min(c.y, 3200); c.x = clamp(c.x, -24800, 21300); c.z = clamp(c.z, -18800, 23300);
  c.vF = vF; const a2 = c.y > fl + .3 && !c.dead;
  c.pitch = damp(c.pitch, a2 ? clamp(-lift * .22 + vF / c.t.vmax * .08, -.3, .2) : 0, 3, dt); c.roll = damp(c.roll, a2 ? clamp(st * .5 * Math.min(1, Math.abs(vF) / 20), -.6, .6) : 0, 3, dt);
  c.slope = 0; c.steer = st;
  if (driven && H.spool > .5 && rand() < .8){ const bx = c.x - nfx * 7.6, bz = c.z - nfz * 7.6; for (const s of [-1, 1]) FXA.emit(bx - nfz * s * 1.35, c.y + 1.45, bz + nfx * s * 1.35, -nfx * 4, 0, -nfz * 4, .12, .7, .2, C_SPARK, 1); }
  syncCar(c);
}
const heliStepW0 = heliStep;
heliStep = function(c, dt, thr, st, lift, driven){ if (c.t.space) return spaceStep(c, dt, thr, st, lift, driven); return heliStepW0(c, dt, thr, st, lift, driven); };
const spaceEl = (() => { const e = document.createElement('div'); e.id = 'space'; renderer.domElement.after(e); return e; })();
let spaceTold = false;

// ---------- 레이저 발사기 (걸어 다닐 때) ----------
WEAPONS.laser = { name: '레이저 발사기', dmg: 58, rate: .09, clip: 40, start: 80, spread: .0015, range: 300, auto: true, hold: 'rifle', len: .85, snd: null, laser: true, muzzle: .74 };
WORDER.push('laser');
GUN_GEO.laser = (() => { const g = new GeoBuilder(), W = col(0xe9eef4), D = col(0x1b1d22), C = col(0x39c6ff);
  g.add(new THREE.BoxGeometry(.065, .1, .5), M4(0, .03, .12), W); g.add(new THREE.CylinderGeometry(.03, .045, .34, 10), M4(0, .045, .5, Math.PI / 2, 0, 0), D);
  for (const z of [.36, .52, .64]) g.add(new THREE.CylinderGeometry(.05, .05, .025, 10), M4(0, .045, z, Math.PI / 2, 0, 0), C);
  g.add(new THREE.BoxGeometry(.035, .11, .045), M4(0, -.04, 0, .25, 0, 0), D); g.add(new THREE.BoxGeometry(.05, .08, .2), M4(0, .01, -.2), D); g.add(new THREE.BoxGeometry(.03, .04, .14), M4(0, .1, .1), C); return g.build(); })();
SHOP.splice(6, 0, { n: '레이저 발사기', w: 'laser', p: 9000, ap: 400, an: 40 });
const _lz = V3(), _lzf = V3();
const playerShootW0 = playerShoot;
playerShoot = function(w){
  if (!w.laser) return playerShootW0(w);
  const P = player; lastPlayerShotT = gameT; camera.getWorldDirection(_lzf);
  let muzzle; if (P.inCar){ const c = P.car; muzzle = V3(c.x, c.y + c.t.h2 + .1, c.z).addScaledVector(_lzf, 1.2); } else { P.group.updateMatrixWorld(true); muzzle = V3(0, .045, w.muzzle); P.gun.localToWorld(muzzle); }
  const origin = camera.position.clone(), skip = cam.scope ? .2 : origin.distanceTo(P.pos) * .9;
  _lz.copy(_lzf).add(V3(RR(-1, 1), RR(-1, 1), RR(-1, 1)).multiplyScalar(w.spread)).normalize();
  const r = raycastWorld(origin.clone().addScaledVector(_lz, skip), _lz, w.range, P);
  beam(muzzle, r.point, 0x39c6ff, .045, .07); zap(3000);
  let hit = false, killed = false;
  if (r.type === 'human'){ const h = r.obj, was = h.dead; damageHuman(h, w.dmg * (r.head ? 2.4 : 1), 'player', _lz, r.head); fxImpact(r.point.x, r.point.y, r.point.z, 'flesh'); hit = true; killed = !was && h.dead; }
  else if (r.type === 'car'){ carDamage(r.obj, w.dmg * .7, 'player'); fxImpact(r.point.x, r.point.y, r.point.z, 'metal'); hit = true; if (r.obj.police && r.obj.occupants) addHeat(.6, 1); }
  else if (r.type === 'heli'){ heliDamage(r.obj, w.dmg, 'player'); hit = true; }
  else if (r.type === 'bld') fxImpact(r.point.x, r.point.y, r.point.z, 'bld');
  if (hit) sfx(killed ? 'kill' : 'hit');
  P.anim.recoil = .5; cam.kick += .006; gunshotHeard(P.pos.x, P.pos.z);
};

// ---------- 기지: 군사 기지(탱크) · 해군 부두(순찰정·전함) · 우주 기지(우주선) ----------
const BASES = [];
function freeSpot(cx, cz, need){
  for (let r = 0; r < 1000; r += 40){ const n = Math.max(1, Math.floor(r / 20));
    for (let k = 0; k < n; k++){ const a = k / n * 6.28, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      if (!onLand(x, z, need + 6) || gridAt(x, z, need + 25) || roadNearest(x, z).d < need + 16 || hwNearest(x, z).d < need + 16 || mountY(x, z) > -1 || treeNear(x, z, need + 4)) continue;
      if (XB.some(B => x > B.x0 - need - 10 && x < B.x1 + need + 10 && z > B.z0 - need - 10 && z < B.z1 + need + 10) || RAMPS.some(R => Math.hypot(R.x - x, R.z - z) < need + 40)) continue;
      return { x, z }; } }
  return null;
}
function baseVehicle(b){
  let c = b.veh;
  if (!c || c.dead || !cars.includes(c) || Math.hypot(c.x - b.vx, c.z - b.vz) > 15 || c.driver){ c = createCar(b.type, b.vx, b.vz, b.yaw, { paint: b.paint }); b.veh = c; }
  return c;
}
function boardBase(b){
  const c = baseVehicle(b), f = $('fade'); f.classList.add('on');
  setTimeout(() => { enterVehicle(c); cam.yaw = c.yaw; camSm = null; setTimeout(() => f.classList.remove('on'), 250); showBanner(b.title, `${c.t.name} · 무기 ${c.t.arms.map(k => VWD[k].n).join(' · ')}`); updateHUD(true); }, 450);
}
function buildBases(){
  const g = new GeoBuilder(), Cn = col(0x8d9096), Cd = col(0x6c6f75), O = col(0x5b6b3a), Y = col(0xf2c230);
  // 군사 기지
  const a = freeSpot(900, -2950, 26);
  if (a){ g.add(new THREE.BoxGeometry(52, .12, 52), M4(a.x, .06, a.z), Cn); for (let k = -24; k <= 24; k += 6){ for (const s of [-1, 1]){ g.add(new THREE.BoxGeometry(.12, 2.2, .12), M4(a.x + k, 1.1, a.z + s * 26), Cd); g.add(new THREE.BoxGeometry(.12, 2.2, .12), M4(a.x + s * 26, 1.1, a.z + k), Cd); } }
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) g.add(new THREE.BoxGeometry(1.2, .5, .7), M4(a.x + s * 8 + k * .3, .25 + (k % 2) * .5, a.z - 20), O);
    g.add(new THREE.BoxGeometry(10, 4, 8), M4(a.x - 14, 2, a.z + 14), O); g.add(new THREE.BoxGeometry(10.4, .3, 8.4), M4(a.x - 14, 4.1, a.z + 14), Cd);
    XB.push({ x0: a.x - 19, x1: a.x - 9, z0: a.z + 10, z1: a.z + 18, h: 4 });
    poleSign(a.x + 4, a.z - 27.5, '군사 기지', '#3b4a2a', '#e6f2c4', 0);
    const b = { title: '군사 기지', type: 'tank', x: a.x, z: a.z, vx: a.x + 6, vz: a.z, yaw: 0, paint: '#5b6b3a', veh: null, icon: '탱' }; BASES.push(b);
    addInter(a.x + 1, a.z - 6, '탱크 타기', () => boardBase(b), 0x7cb342); }
  // 해군 부두 (하버시티 남쪽 바다)
  { const px = 300, z0 = EDGE + 1, len = 76, w = 6;
    LAND.push({ x0: px - w / 2, x1: px + w / 2, z0, z1: z0 + len });
    g.add(new THREE.BoxGeometry(w, .5, len), M4(px, groundY(px, z0 + len / 2) - .23, z0 + len / 2), Cn);
    for (let k = 4; k < len; k += 6) for (const s of [-1, 1]) g.add(new THREE.CylinderGeometry(.3, .3, 3.4, 8), M4(px + s * (w / 2 + .1), -1.2, z0 + k), Cd);
    for (let k = 6; k < len; k += 10) for (const s of [-1, 1]) g.add(new THREE.CylinderGeometry(.18, .22, .6, 8), M4(px + s * (w / 2 - .4), .4, z0 + k), Y);
    poleSign(px - 4.5, z0 - 3, '해군 부두', '#1d3557', '#cfe3ff', 0);
    const ws = { title: '해군 부두', type: 'warship', x: px, z: z0 + 40, vx: px + w / 2 + 6.4, vz: z0 + 42, yaw: 0, paint: '#5c636b', veh: null, icon: '함' };
    const pb = { title: '해군 부두', type: 'patrol', x: px, z: z0 + 55, vx: px - w / 2 - 2.4, vz: z0 + 52, yaw: 0, paint: '#6f7880', veh: null, icon: '정' };
    BASES.push(ws, pb);
    addInter(px + w / 2 - 1.2, z0 + 40, '대형 전함 타기', () => boardBase(ws), 0x5ab4ff); addInter(px - w / 2 + 1.2, z0 + 55, '무장 순찰정 타기', () => boardBase(pb), 0x5ab4ff); }
  // 우주 기지
  const s = freeSpot(-1800, -7000, 22);
  if (s){ g.add(new THREE.CylinderGeometry(20, 20, .14, 40), M4(s.x, .07, s.z), Cn); g.add(new THREE.CylinderGeometry(9, 9, .16, 32), M4(s.x, .08, s.z), col(0x2b2f36));
    for (let k = 0; k < 16; k++){ const an = k / 16 * Math.PI * 2; g.add(new THREE.BoxGeometry(.5, .2, .5), M4(s.x + Math.cos(an) * 18.5, .2, s.z + Math.sin(an) * 18.5), col(0x55e8ff)); }
    g.add(new THREE.BoxGeometry(2.4, 26, 2.4), M4(s.x + 15, 13, s.z - 8), col(0xd0d4da)); g.add(new THREE.BoxGeometry(6, .4, .6), M4(s.x + 12.5, 20, s.z - 8), col(0xd0d4da));
    XB.push({ x0: s.x + 13.8, x1: s.x + 16.2, z0: s.z - 9.2, z1: s.z - 6.8, h: 26 });
    poleSign(s.x - 6, s.z - 21, '우주 기지', '#14123a', '#d8d4ff', 0);
    const b = { title: '우주 기지', type: 'spaceship', x: s.x, z: s.z, vx: s.x, vz: s.z, yaw: 0, paint: '#eef1f5', veh: null, icon: '우' }; BASES.push(b);
    addInter(s.x - 4, s.z - 12, '우주선 타기', () => boardBase(b), 0xa78bff); }
  const m = new THREE.Mesh(g.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 })); m.castShadow = m.receiveShadow = true; scene.add(m);
}
let baseT = 0;
function armsFrame(dt){
  beamFrame(dt);
  const P = player, alt = camera.position.y;
  const o = (P.inCar && P.car.t.space) || CHUTE.on ? clamp((alt - 350) / 1100, 0, .92) : 0; spaceEl.style.opacity = o.toFixed(3);
  if (alt > 1500 && !spaceTold && started){ spaceTold = true; showBanner('우주 진입!', '아래로 10개의 도시가 보여요', 'win'); achieve('space'); }
  baseT -= dt; if (baseT > 0) return; baseT = 1;
  const px = P.inCar ? P.car.x : P.pos.x, pz = P.inCar ? P.car.z : P.pos.z;
  for (const b of BASES){ const d = Math.hypot(b.vx - px, b.vz - pz); if (d < 200 && (!b.veh || !cars.includes(b.veh) || b.veh.dead || (Math.hypot(b.veh.x - b.vx, b.veh.z - b.vz) > 15 && !b.veh.driver))) baseVehicle(b); }
}
ACH.push(['space', '우주 비행사', '우주선으로 고도 1500m'], ['tankd', '전차 지휘관', '탱크 몰아 보기'], ['navy', '제독', '대형 전함 몰아 보기']);
const updateExtrasW0 = updateExtras;
updateExtras = function(dt){ updateExtrasW0(dt); try { armsFrame(dt); const P = player; if (P.inCar){ if (P.car.type === 'tank') achieve('tankd'); if (P.car.type === 'warship' && Math.abs(P.car.vF) > 2) achieve('navy'); } } catch (e){ if (!BASES.err){ BASES.err = 1; console.warn('armsFrame', e); } } };
const extrasInitW0 = extrasInit;
extrasInit = function(d){ extrasInitW0(d); buildBases(); };
const storyMapIconW0 = storyMapIcon;
storyMapIcon = function(icon){ storyMapIconW0(icon); for (const b of BASES) icon(b.x, b.z, b.icon, '#5a2d82', 13); };
CARS_MINA.push(['tank', '탱크', 8000], ['spaceship', '우주선', 25000]);
const phoneAppsW0 = phoneApps;
phoneApps = function(){ const p = nowPos(); const go = (type, msg) => () => { const b = nearestOf(BASES.filter(q => q.type === type), p.x, p.z); if (b){ setGps({ x: b.x, z: b.z }); phoneMsg('지도', msg); } else phoneMsg('지도', '찾지 못했어요'); closeUI(); };
  return [...phoneAppsW0(), ['가기', '군사 기지', go('tank', '군사 기지를 표시했어요')], ['가기', '해군 부두', go('warship', '해군 부두를 표시했어요')], ['가기', '우주 기지', go('spaceship', '우주 기지를 표시했어요')]]; };
const phoneContactsW0 = phoneContacts;
phoneContacts = function(){ const P = player; return [...phoneContactsW0(), ['비밀 연구소', '레이저 발사기 $12,000', () => { if (P.weapons.laser) return phoneMsg('연구소', '이미 갖고 있잖아요. 탄약은 무기상에게!'); if (P.money < 12000) return phoneMsg('연구소', '$12,000이 필요해요');
  P.money -= 12000; P.weapons.laser = { clip: 40, ammo: 80 }; swapWeapon('laser'); sfx('cash'); phoneMsg('연구소', '레이저 발사기를 보냈어요. 조심해서 쓰세요!'); closeUI(); updateHUD(true); }]]; };
TIPS.push('병원 옥상 헬기에는 기관총·로켓·레이저가 달려 있어요. X키나 무기 버튼으로 바꿔요.', '군사 기지에서 탱크를, 해군 부두에서 전함을 탈 수 있어요.', '우주 기지의 우주선으로 아주 높이 올라가면 우주에 닿아요.', '레이저 발사기는 총포상이나 휴대폰 비밀 연구소에서 구해요.');
