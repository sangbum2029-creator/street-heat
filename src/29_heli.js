// =================== 업데이트 ①② 헬기 조종 · 낙하산 ===================
const SEA_Y = -1.2;
// ---------- 산(원뿔) 위치 기록: 헬기·보트·낙하산이 산을 뚫지 않게 ----------
const MOUNTS = [];
const addMountainsH0 = addMountains;
addMountains = function(hb){
  const rec = { add(g, m, c){ const p = new THREE.Vector3().setFromMatrixPosition(m), q = g.parameters || {}; MOUNTS.push({ x: p.x, z: p.z, r: (q.radius || 100) * .92, h: q.height || 100 }); return hb.add(g, m, c); } };
  return addMountainsH0(rec);
};
function mountY(x, z){ let y = -99; for (const M of MOUNTS){ const dx = x - M.x, dz = z - M.z; if (dx > M.r || dx < -M.r || dz > M.r || dz < -M.r) continue; const d = Math.sqrt(dx * dx + dz * dz); if (d < M.r) y = Math.max(y, -6 + M.h * (1 - d / M.r)); } return y; }
const surfY = (x, z) => onLand(x, z) ? groundY(x, z) : SEA_Y + .2;

// ---------- 새 탈것 종류 ----------
Object.assign(CAR_T, {
  heli: { L: 10.4, W: 2.6, h1: 1.6, h2: 3.0, cabL: 2.4, cabO: 1.5, wr: .3, vmax: 46, acc: 10, hp: 240, name: '헬기', eng: .36, fly: true, nowheel: true, dz: 1.35, dy: .42 },
});
CAR_KEYS.push('heli');
const HELI_PAINT = ['#c0392b', '#f2f2ef', '#1f6fb2', '#1a1a1a', '#e8a317', '#138a72'];
function heliGeo(paint){
  const key = 'heli' + paint; if (carGeoCache.has(key)) return carGeoCache.get(key);
  const g = new GeoBuilder(), gl = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder();
  const P = col(paint), Wt = col(0xf1f1ee), D = col(0x1c1e21), S = col(0x9aa1a8), St = col(0xd0d4d8);
  g.add(new THREE.SphereGeometry(1, 22, 14), M4(0, 1.78, .3, 0, 0, 0, 1.25, 1.1, 2.35), P);
  g.add(new THREE.SphereGeometry(1, 18, 10), M4(0, 1.32, .15, 0, 0, 0, 1.2, .62, 2.05), Wt);
  g.add(new THREE.BoxGeometry(2.3, .08, 1.6), M4(0, 1.55, -.6), Wt);
  g.add(new THREE.CylinderGeometry(.2, .52, 4.8, 12), M4(0, 2.02, -3.6, -Math.PI / 2, 0, 0), P);
  g.add(new THREE.BoxGeometry(.12, 1.55, 1.05), M4(0, 2.72, -5.75, -.32, 0, 0), P);
  g.add(new THREE.BoxGeometry(2.1, .08, .58), M4(0, 2.06, -4.9), Wt);
  g.add(new THREE.BoxGeometry(1.15, .55, 2.1), M4(0, 2.86, -.4), St);
  g.add(new THREE.BoxGeometry(.5, .32, .5), M4(0, 2.9, -1.6), D);
  g.add(new THREE.CylinderGeometry(.11, .14, .6, 8), M4(0, 3.2, 0), D);
  for (const s of [-1, 1]){
    g.add(new THREE.CylinderGeometry(.075, .075, 3.9, 8), M4(s * 1.08, .08, .3, Math.PI / 2, 0, 0), S);
    g.add(new THREE.CylinderGeometry(.075, .075, .55, 8), M4(s * 1.08, .23, 2.38, Math.PI / 2 - .7, 0, 0), S);
    for (const zz of [1.15, -.7]) g.add(new THREE.CylinderGeometry(.05, .05, 1.0, 6), M4(s * .98, .55, zz, 0, 0, s * .22), S);
    g.add(new THREE.BoxGeometry(.06, .5, 1.1), M4(s * 1.24, 1.78, -.15), D);
  }
  g.add(new THREE.BoxGeometry(.3, .2, .5), M4(0, .82, 2.05), D);
  gl.add(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * .62), M4(0, 1.62, 1.32, -.25, 0, 0, 1.1, 1.05, 1.32), Wt);
  lg.add(new THREE.SphereGeometry(.09, 6, 4), M4(1.27, 1.6, .5), col(0xff2a2a));
  lg.add(new THREE.SphereGeometry(.09, 6, 4), M4(-1.27, 1.6, .5), col(0x2aff6a));
  lg.add(new THREE.SphereGeometry(.12, 8, 6), M4(0, .9, 2.3), col(0xfff6d8));
  bg.add(new THREE.SphereGeometry(.12, 6, 4), M4(0, 3.52, -5.95), col(0xff2020));
  const r = { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build() }; carGeoCache.set(key, r); return r;
}
const carGeoH0 = carGeo;
carGeo = function(type, paint){ if (type === 'heli') return heliGeo(paint); return carGeoH0(type, paint); };
const ROTOR_GEO = (() => { const g = new GeoBuilder(), D = col(0x16181b);
  g.add(new THREE.BoxGeometry(11.6, .05, .34), M4(0, 0, 0), D); g.add(new THREE.BoxGeometry(.34, .05, 11.6), M4(0, 0, 0), D);
  g.add(new THREE.CylinderGeometry(.3, .3, .18, 10), M4(0, 0, 0), col(0x2c2e32)); return g.build(); })();
const TROTOR_GEO = (() => { const g = new GeoBuilder(), D = col(0x16181b); g.add(new THREE.BoxGeometry(.05, 1.8, .16), M4(0, 0, 0), D); g.add(new THREE.BoxGeometry(.05, .16, 1.8), M4(0, 0, 0), D); return g.build(); })();
const DISC_MAT = new THREE.MeshBasicMaterial({ color: 0x1d1f23, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide });
const DISC_GEO = new THREE.RingGeometry(.4, 5.8, 40).rotateX(-Math.PI / 2);
const createCarH0 = createCar;
createCar = function(type, x, z, yaw, opts = {}){
  const c = createCarH0(type, x, z, yaw, type === 'heli' ? { ...opts, special: true } : opts);
  if (type === 'heli'){
    c.rotor = new THREE.Mesh(ROTOR_GEO, CAR_MAT); c.rotor.position.set(0, 3.5, 0); c.chassis.add(c.rotor);
    c.disc = new THREE.Mesh(DISC_GEO, DISC_MAT); c.disc.position.set(0, 3.5, 0); c.disc.visible = false; c.chassis.add(c.disc);
    c.trotor = new THREE.Mesh(TROTOR_GEO, CAR_MAT); c.trotor.position.set(.17, 2.75, -5.85); c.chassis.add(c.trotor);
    c.hr = { vy: 0, spool: 0, crashed: false };
  }
  return c;
};
// 바퀴 없는 탈것은 바퀴 그리기에서 뺀다
const updateWheelsH0 = updateWheels;
updateWheels = function(){ const hid = []; for (const c of cars) if (c.t.nowheel && c.group.visible){ c.group.visible = false; hid.push(c); } updateWheelsH0(); for (const c of hid) c.group.visible = true; };
const carHitsHumansH0 = carHitsHumans;
carHitsHumans = function(c){ if (c.t.boat) return; if (c.t.fly && (c.y > surfY(c.x, c.z) + 1.2 || !c.hr || c.hr.spool < .1)) return; return carHitsHumansH0(c); };
const carPhysicsH0 = carPhysics;
carPhysics = function(c, dt, thr, st, hb, boost){ if (c.t.fly) return; return carPhysicsH0(c, dt, thr, st, hb, boost); };

// ---------- 비행 ----------
const _hn = [];
const HFLOORS = [];   // 옥상 헬기장 갑판
function heliFloor(x, z, y){
  let f = surfY(x, z);
  bldNear(x, z, _hn);
  for (const B of _hn) if (x > B.x0 - 1 && x < B.x1 + 1 && z > B.z0 - 1 && z < B.z1 + 1 && y > B.h - 1.6) f = Math.max(f, B.h);
  for (const F of HFLOORS) if (x > F.x0 && x < F.x1 && z > F.z0 && z < F.z1 && y > F.h - 1.6) f = Math.max(f, F.h);
  return Math.max(f, mountY(x, z));
}
function roofBld(x, z, y){ bldNear(x, z, _hn); let best = null; for (const B of _hn) if (x > B.x0 - 1.5 && x < B.x1 + 1.5 && z > B.z0 - 1.5 && z < B.z1 + 1.5 && Math.abs(B.h - y) < 3 && (!best || B.h > best.h)) best = B; return best; }
function heliWalls(c, oy, r){
  bldNear(c.x, c.z, _hn);
  for (const B of _hn){
    if (c.y >= B.h - .3 || oy >= B.h - .3 || c.y + 3.2 < (B.y0 || 0)) continue;
    const cx = clamp(c.x, B.x0, B.x1), cz = clamp(c.z, B.z0, B.z1); let nx = c.x - cx, nz = c.z - cz; const dd = nx * nx + nz * nz;
    if (dd >= r * r) continue;
    if (dd > 1e-8){ const d = Math.sqrt(dd); nx /= d; nz /= d; c.x = cx + nx * r; c.z = cz + nz * r; }
    else { const l = c.x - B.x0, rr = B.x1 - c.x, t = c.z - B.z0, bb = B.z1 - c.z, m = Math.min(l, rr, t, bb);
      if (m === l){ nx = -1; nz = 0; c.x = B.x0 - r; } else if (m === rr){ nx = 1; nz = 0; c.x = B.x1 + r; } else if (m === t){ nx = 0; nz = -1; c.z = B.z0 - r; } else { nx = 0; nz = 1; c.z = B.z1 + r; } }
    const vn = c.vx * nx + c.vz * nz;
    if (vn < 0){ c.vx -= nx * vn * 1.5; c.vz -= nz * vn * 1.5; if (-vn > 6){ carDamage(c, (-vn - 6) * 9, null); sfx('crash', c.x, c.z, clamp(-vn / 25, .3, 1)); if (c.driver === 'player') shake = Math.max(shake, .35); } }
  }
}
function heliStep(c, dt, thr, st, lift, driven){
  const H = c.hr || (c.hr = { vy: 0, spool: 0, crashed: false });
  H.spool = damp(H.spool, driven && !c.dead ? 1 : 0, driven ? .9 : .45, dt);
  let fl = heliFloor(c.x, c.z, c.y + .2);
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
  let vF = c.vx * fx + c.vz * fz, vR = -c.vx * fz + c.vz * fx;
  const air = c.y > fl + .25;
  if (c.dead){
    if (!H.crashed){ H.vy -= 16 * dt; c.yaw += dt * 2.4; vF *= Math.exp(-.3 * dt); vR *= Math.exp(-.3 * dt);
      if (rand() < .7) FXN.emit(c.x, c.y + 2.4, c.z, RR(-1, 1), 2, RR(-1, 1), 2, 1.5, 5, C_SMOKE, .7, -.3, 1); }
    else { vF = vR = 0; H.vy = 0; }
  } else if (H.spool > .7 && driven){
    const tgt = thr * c.t.vmax * (thr < 0 ? .45 : 1);
    vF = damp(vF, air ? tgt : clamp(tgt, -2, 3), air ? .85 : 2, dt);
    vR = damp(vR, 0, air ? 1.2 : 6, dt);
    c.yaw -= st * (air ? 1.35 : .7) / (1 + Math.abs(vF) * .012) * dt;
    H.vy = damp(H.vy, lift * (lift > 0 ? 10 : 9), 2.4, dt);
  } else if (!driven && air && H.spool > .3){
    // 아무도 없으면 천천히 내려앉는다 (추락하지 않게)
    H.spool = Math.max(H.spool, .76); vF = damp(vF, 0, 1, dt); vR = damp(vR, 0, 1.5, dt); H.vy = damp(H.vy, -5, 1.5, dt);
  } else {
    vF = damp(vF, 0, 1.4, dt); vR = damp(vR, 0, 2, dt);
    H.vy = air ? H.vy - 14 * dt : 0;
  }
  const nfx = Math.sin(c.yaw), nfz = Math.cos(c.yaw);
  c.vx = nfx * vF - nfz * vR; c.vz = nfz * vF + nfx * vR;
  const ox = c.x, oz = c.z, oy = c.y;
  c.x += c.vx * dt; c.z += c.vz * dt; c.y += H.vy * dt;
  heliWalls(c, oy, 2.9);
  // 산 옆구리에 박으면 튕겨 나온다
  const my = mountY(c.x, c.z); if (my > oy + 2.5){ c.x = ox; c.z = oz; const sp = Math.hypot(c.vx, c.vz); if (sp > 6) carDamage(c, (sp - 6) * 8, null); c.vx *= -.3; c.vz *= -.3; }
  fl = heliFloor(c.x, c.z, oy + .2);
  if (c.y < fl){
    const imp = -H.vy;
    if (c.dead){ if (!H.crashed){ H.crashed = true; fxExplosion(c.x, fl + 1, c.z); sfx('boom', c.x, c.z); explosionDamage(c.x, c.z, 10, c.lastHit || null, c); scorchMark(c.x, c.z); } }
    else if (imp > 9){ carDamage(c, (imp - 9) * 14, null); sfx('crash', c.x, c.z, clamp(imp / 20, .3, 1)); if (c.driver === 'player') shake = Math.max(shake, .45); }
    if (!onLand(c.x, c.z) && fl < 0 && imp > 2) for (let k = 0; k < 10; k++) FXN.emit(c.x + RR(-2, 2), SEA_Y + .3, c.z + RR(-2, 2), RR(-3, 3), RR(2, 5), RR(-3, 3), RR(.6, 1.1), .8, 2.4, C_WSMOKE, .6, 6, .5);
    c.y = fl; H.vy = Math.max(0, H.vy);
  }
  c.y = Math.min(c.y, 330);
  c.x = clamp(c.x, -24800, 21300); c.z = clamp(c.z, -18800, 23300);
  const acc = (vF - (c.pvF || 0)) / Math.max(dt, 1e-3); c.pvF = vF; c.vF = vF;
  const air2 = c.y > fl + .25;
  c.pitch = damp(c.pitch, air2 && !c.dead ? clamp(vF / c.t.vmax * .2 + thr * .06 + acc * .004, -.18, .26) : 0, 3, dt);
  c.roll = damp(c.roll, air2 && !c.dead ? clamp(st * .32 * Math.min(1, Math.abs(vF) / 18) - vR * .01, -.42, .42) : 0, 3, dt);
  c.slope = 0; c.steer = st;
  heliRotor(c, dt);
  if (driven && H.spool > .6){ const ag = c.y - surfY(c.x, c.z); if (ag < 16 && rand() < .55){ const a = rand() * 6.28, w = onLand(c.x, c.z), sy = surfY(c.x, c.z); FXN.emit(c.x + Math.cos(a) * 3, sy + .3, c.z + Math.sin(a) * 3, Math.cos(a) * 7, .6, Math.sin(a) * 7, .9, 1, 3.6, w ? C_DUST : C_WSMOKE, .32, 0, 1.2); } }
  syncCar(c);
}
function heliRotor(c, dt){ if (!c.rotor) return; const s = c.remote ? 1 : c.hr ? c.hr.spool : 0; c.rotor.rotation.y += dt * 34 * s; c.trotor.rotation.x += dt * 52 * s; c.disc.visible = s > .55; c.rotor.visible = s < .92; }

// ---------- 조종 ----------
const updatePlayerCarH0 = updatePlayerCar;
updatePlayerCar = function(dt){
  const P = player, c = P.car;
  if (!c.t.fly) return updatePlayerCarH0(dt);
  const mv = moveInput();
  const up = keys.Space || inp.nitro, dn = keys.ShiftLeft || keys.ShiftRight || keys.ControlLeft || keys.KeyC || inp.brake;
  heliStep(c, dt, mv.y, mv.x, (up ? 1 : 0) - (dn ? 1 : 0), true);
  P.pos.set(c.x, c.y + .5, c.z); P.group.visible = false;
  if (!c.hr.told){ c.hr.told = true; notify(IS_TOUCH ? '헬기: 왼쪽 엄지로 앞뒤·회전, 상승·하강 버튼' : '헬기: Space 상승 · Shift 하강 · W/S 앞뒤 · A/D 회전', 5); }
};
const altEl = (() => { const e = document.createElement('div'); e.id = 'alt'; e.className = 'disp hidden'; $('hud').append(e); return e; })();
const updateHUDH0 = updateHUD;
updateHUD = function(force){
  updateHUDH0(force); const P = player; if (!P) return;
  const fly = P.inCar && P.car && P.car.t.fly;
  if (IS_TOUCH){ if (fly){ if (tb.jump.textContent !== '상승') tb.jump.textContent = '상승'; if (tb.brake.textContent !== '하강') tb.brake.textContent = '하강'; } else if (tb.brake.textContent === '하강') tb.brake.textContent = '제동'; }
  altEl.classList.toggle('hidden', !fly);
  if (fly){ const a = Math.max(0, Math.round(P.car.y - surfY(P.car.x, P.car.z))), s = `고도 ${a}m`; if (altEl.textContent !== s) altEl.textContent = s; }
};

// ---------- 내리기: 공중이면 뛰어내리고, 옥상이면 엘리베이터로 ----------
const playerExitCarH0 = playerExitCar;
playerExitCar = function(eject){
  const P = player, c = P.car;
  if (c && c.t.fly){
    const H = c.hr || {}, fl = heliFloor(c.x, c.z, c.y + .2), alt = c.y - fl;
    if (alt > 5){
      playerExitCarH0(eject);
      P.pos.set(c.x + Math.cos(c.yaw) * 2.4, c.y + .4, c.z - Math.sin(c.yaw) * 2.4); P.vx = c.vx * .8; P.vz = c.vz * .8; P.vy = (H.vy || 0) * .5; P.onGround = false;
      startSkydive(); return;
    }
    if (c.y - surfY(c.x, c.z) > 4){
      playerExitCarH0(eject); roofExit(c.x, c.z, c.y, '엘리베이터를 타고 1층으로 내려왔어요'); return;
    }
  }
  playerExitCarH0(eject);
};
function roofExit(x, z, y, msg){
  const P = player, B = roofBld(x, z, y);
  const p = B ? { x: (B.x0 + B.x1) / 2, z: B.z1 + 2.6 } : { x, z }; collideCircle(p, .4);
  P.pos.set(p.x, groundY(p.x, p.z), p.z); P.vx = P.vz = P.vy = 0; P.onGround = true; P.group.rotation.x = 0; camSm = null;
  const f = $('fade'); f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 350); notify(msg, 2.5);
}

// ---------- 낙하산 ----------
const CHUTE = { on: false, open: false, t: 0, ot: 0, grp: null, used: false };
function chuteMesh(){
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(1, 20, 6, 0, Math.PI * 2, 0, Math.PI * .4); geo.scale(4.3, 1.7, 2.7);
  const pos = geo.attributes.position, cl = []; for (let i = 0; i < pos.count; i++){ const a = Math.atan2(pos.getX(i), pos.getZ(i) * 1.6), k = Math.floor((a + Math.PI) / (Math.PI / 5)) % 2; const c = k ? [.86, .18, .14] : [.96, .94, .9]; cl.push(...c); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  const can = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide })); can.position.y = 5.6; can.castShadow = true; g.add(can);
  const lp = []; for (const [x, z] of [[-3.9, -1.2], [3.9, -1.2], [-3.9, 1.2], [3.9, 1.2], [-2, -2.3], [2, -2.3], [-2, 2.3], [2, 2.3]]) lp.push(x, 5.6, z, x > 0 ? .25 : -.25, 1.45, 0);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x2a2a2a })));
  g.visible = false; scene.add(g); return g;
}
function startSkydive(){ CHUTE.on = true; CHUTE.open = false; CHUTE.t = 0; CHUTE.used = false; notify(IS_TOUCH ? '점프 버튼으로 낙하산을 펼쳐요' : 'Space로 낙하산을 펼쳐요', 3.5); }
function endChute(){ CHUTE.on = false; CHUTE.open = false; if (CHUTE.grp) CHUTE.grp.visible = false; if (player) player.group.rotation.x = 0; }
function skyFloor(x, z, y){
  let f = onLand(x, z) ? groundY(x, z) : SEA_Y;
  bldNear(x, z, _hn); for (const B of _hn) if (x > B.x0 - .3 && x < B.x1 + .3 && z > B.z0 - .3 && z < B.z1 + .3 && y > B.h - .6) f = Math.max(f, B.h);
  for (const F of HFLOORS) if (x > F.x0 && x < F.x1 && z > F.z0 && z < F.z1 && y > F.h - .6) f = Math.max(f, F.h);
  return Math.max(f, mountY(x, z));
}
const updatePlayerH0 = updatePlayer;
updatePlayer = function(dt){
  const P = player;
  if (CHUTE.on && (P.dead || P.inCar)) endChute();
  if (CHUTE.on){ updateSkydive(dt); return; }
  updatePlayerH0(dt);
};
function updateSkydive(dt){
  const P = player; CHUTE.t += dt;
  if (inp.camPress){ inp.camPress = false; cam.mode = ((cam.mode || 0) + 1) % 3; }
  inp.carPress = false; inp.swapPress = 0; inp.reloadPress = false; inp.grenPress = false;
  const oy = P.pos.y, f0 = skyFloor(P.pos.x, P.pos.z, oy), alt = oy - f0;
  const want = inp.jump || keys.Space; inp.jump = false;
  if (!CHUTE.open && CHUTE.t > .35 && (want || alt < 36)){ CHUTE.open = true; CHUTE.used = true; CHUTE.ot = 0; sfx('door'); if (!want) notify('낙하산이 자동으로 펼쳐졌어요', 1.6); }
  const mv = moveInput(), fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
  const wx = fx * mv.y - fz * mv.x, wz = fz * mv.y + fx * mv.x;
  if (CHUTE.open){
    CHUTE.ot += dt;
    if (mv.m > .15) P.yaw += angDiff(P.yaw, Math.atan2(wx, wz)) * (1 - Math.exp(-1.8 * dt));
    const sp = 6 + (mv.m > .15 ? 4.5 * mv.m : 0), hx = Math.sin(P.yaw), hz = Math.cos(P.yaw);
    P.vx = damp(P.vx, hx * sp, 1.1, dt); P.vz = damp(P.vz, hz * sp, 1.1, dt);
    P.vy = damp(P.vy, (keys.ShiftLeft || keys.ShiftRight || inp.brake) ? -7 : -4, 2, dt);
  } else {
    P.vx = damp(P.vx, wx * 15, .5, dt); P.vz = damp(P.vz, wz * 15, .5, dt);
    P.vy = Math.max(P.vy - 17 * dt, -48);
    if (mv.m > .1) P.yaw += angDiff(P.yaw, Math.atan2(wx, wz)) * (1 - Math.exp(-3 * dt));
  }
  P.pos.x += P.vx * dt; P.pos.z += P.vz * dt; P.pos.y += P.vy * dt;
  // 건물 옆면: 지붕보다 낮게 있을 때만 밀어낸다
  bldNear(P.pos.x, P.pos.z, _hn);
  for (const B of _hn){ if (oy >= B.h - .5 || P.pos.y > B.h) continue; const cx = clamp(P.pos.x, B.x0, B.x1), cz = clamp(P.pos.z, B.z0, B.z1), dx = P.pos.x - cx, dz = P.pos.z - cz, dd = Math.hypot(dx, dz);
    if (dd < .45){ if (dd > 1e-4){ P.pos.x = cx + dx / dd * .45; P.pos.z = cz + dz / dd * .45; } else { P.pos.x = B.x1 + .45; } P.vx *= .3; P.vz *= .3; } }
  const f = skyFloor(P.pos.x, P.pos.z, oy);
  if (P.pos.y <= f){ landSkydive(f, P.vy); return; }
  P.group.rotation.set(CHUTE.open ? clamp(P.vy * -.01, 0, .1) : 1.15, P.yaw, 0);
  P.anim.air = true; P.anim.hold = null; P.anim.aim = 0; P.anim.fwd = CHUTE.open ? .4 : 0; P.anim.side = 0; P.anim.pitch = 0; P.anim.twist = 0;
  P.group.visible = true; animHuman(P, dt);
  if (!CHUTE.grp) CHUTE.grp = chuteMesh();
  const G = CHUTE.grp; G.visible = CHUTE.open;
  if (CHUTE.open){ const s = Math.min(1, .15 + CHUTE.ot * 2.2); G.scale.set(s, Math.min(1, .3 + CHUTE.ot * 2), s); G.position.copy(P.pos); G.rotation.set(0, P.yaw, clamp((P.vx * Math.cos(P.yaw) - P.vz * Math.sin(P.yaw)) * -.02, -.2, .2)); }
  hud.hint.innerHTML = CHUTE.open ? `고도 ${Math.max(0, Math.round(alt))}m` : `고도 ${Math.max(0, Math.round(alt))}m · ${IS_TOUCH ? '점프' : 'Space'}로 낙하산`;
}
function landSkydive(f, vy){
  const P = player, open = CHUTE.open;
  endChute(); hud.hint.innerHTML = '';
  const water = !onLand(P.pos.x, P.pos.z) && f <= SEA_Y + .3;
  if (water){
    for (let k = 0; k < 14; k++) FXN.emit(P.pos.x + RR(-1, 1), SEA_Y + .3, P.pos.z + RR(-1, 1), RR(-2, 2), RR(2, 5), RR(-2, 2), RR(.6, 1.1), .6, 2, C_WSMOKE, .6, 6, .5);
    const p = { x: P.pos.x, z: P.pos.z }; landClamp(p, 1.2); const d = Math.hypot(p.x - P.pos.x, p.z - P.pos.z);
    P.pos.set(p.x, groundY(p.x, p.z), p.z); P.vx = P.vz = P.vy = 0; P.onGround = true; camSm = null;
    notify(d > 20 ? '바다에 떨어져 헤엄쳐 나왔어요' : '물에 빠졌다가 나왔어요', 2.5); return;
  }
  P.pos.y = f; P.vy = 0; P.onGround = true; P.vx *= .3; P.vz *= .3;
  const imp = -vy; if (!open && imp > 15) damagePlayer((imp - 15) * 7, null);
  else if (open) sfx('step', P.pos.x, P.pos.z);
  if (!P.dead && f > groundY(P.pos.x, P.pos.z) + 3) roofExit(P.pos.x, P.pos.z, f, '옥상에 내려서 계단으로 내려왔어요');
}
const respawnPlayerH0 = respawnPlayer;
respawnPlayer = function(){ endChute(); return respawnPlayerH0(); };

// ---------- 병원 옥상 헬기장 ----------
const HPADS = [];
const PAD_TEX = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#3a3d42'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#f2c230'; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke();
  g.fillStyle = '#f4f4f0'; g.font = '900 150px "Noto Sans KR",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', 128, 138);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
function buildHelipads(){
  const deck = new GeoBuilder(), top = [], list = [POI.hosp, POI.hosp2, ...(POI.hospX || [])];
  for (const h of list){
    if (!h || !h.b) continue; const B = h.b.bld[0]; if (!B) continue;
    const x = (B.x0 + B.x1) / 2, z = (B.z0 + B.z1) / 2, y = B.h + 1.1, s = 8.5;
    deck.add(new THREE.BoxGeometry(s * 2, .5, s * 2), M4(x, y - .25, z), col(0x4a4d52));
    for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) deck.add(new THREE.BoxGeometry(.35, 1.1, .35), M4(x + lx * (s - 1), y - 1.05, z + lz * (s - 1)), col(0x55585d));
    for (let k = 0; k < 12; k++){ const a = k / 12 * Math.PI * 2; deck.add(new THREE.BoxGeometry(.3, .18, .3), M4(x + Math.cos(a) * (s - .6), y + .09, z + Math.sin(a) * (s - .6)), col(0xffb020)); }
    top.push([x, y + .02, z]);
    HFLOORS.push({ x0: x - s, x1: x + s, z0: z - s, z1: z + s, h: y });
    const pad = { x, z, y, B, h, heli: null, g: gridAt(x, z, 30) }; HPADS.push(pad);
    addInter(h.x + 5, h.z, '옥상 헬기장 가기 (엘리베이터)', () => goHelipad(pad), 0x5ab4ff);
  }
  const dm = new THREE.Mesh(deck.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 })); dm.castShadow = dm.receiveShadow = true; scene.add(dm);
  const pg = new THREE.CircleGeometry(7.4, 40).rotateX(-Math.PI / 2), parts = top.map(([x, y, z]) => pg.clone().translate(x, y, z));
  const merged = mergeGeos(parts); scene.add(new THREE.Mesh(merged, new THREE.MeshStandardMaterial({ map: PAD_TEX, roughness: .7 })));
}
function mergeGeos(list){
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), I = []; let o = 0;
  for (const g of list){ P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); U.set(g.attributes.uv.array, o * 2); const ix = g.index.array; for (let k = 0; k < ix.length; k++) I.push(ix[k] + o); o += g.attributes.position.count; }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(P, 3)); m.setAttribute('normal', new THREE.BufferAttribute(N, 3)); m.setAttribute('uv', new THREE.BufferAttribute(U, 2)); m.setIndex(I); return m;
}
function enterVehicle(c){
  const P = player; if (P.inCar || P.dead) return;
  c.ai = null; c.occupants = 0; c.driver = 'player'; c.everPlayer = true;
  P.inCar = true; P.car = c; P.vx = P.vz = 0; P.anim.aim = 0; sfx('door'); cam.carLook = 0; notify(`${c.t.name}에 탔어요`);
}
function padHeli(pad){
  let c = pad.heli;
  if (!c || c.dead || !cars.includes(c) || Math.hypot(c.x - pad.x, c.z - pad.z) > 7 || Math.abs(c.y - pad.y) > 1.5 || c.driver){ c = createCar('heli', pad.x, pad.z, (pad.x * 7 + pad.z) % 6.28, { paint: HELI_PAINT[(Math.abs(Math.round(pad.x + pad.z)) >> 2) % HELI_PAINT.length] }); c.y = pad.y; syncCar(c); pad.heli = c; }
  return c;
}
function goHelipad(pad){
  if (W.stars > 0) return notify('수배 중에는 헬기장 문이 잠겨 있어요', 2.2);
  const c = padHeli(pad), f = $('fade'); f.classList.add('on');
  setTimeout(() => { enterVehicle(c); cam.yaw = c.yaw; camSm = null; updateChunks(true); setTimeout(() => f.classList.remove('on'), 250); showBanner('옥상 헬기장', pad.g ? pad.g.name + ' 병원' : '병원'); updateHUD(true); }, 450);
}
let padT = 0;
function heliFrame(dt){
  const P = player;
  for (const c of cars){
    if (!c.t.fly) continue;
    if (c !== P.car && !c.remote && c.hr){ const fl = heliFloor(c.x, c.z, c.y + .2); if (c.hr.spool > .01 || c.y > fl + .3 || c.dead && !c.hr.crashed || Math.abs(c.vx) + Math.abs(c.vz) > .05) heliStep(c, dt, 0, 0, 0, false); }
    if (c.remote) heliRotor(c, dt);
    c.brake.visible = !c.dead && Math.floor(gameT * 1.4 + c.id * 9) % 2 === 0;
  }
  padT -= dt; if (padT > 0) return; padT = 1;
  const px = P.inCar ? P.car.x : P.pos.x, pz = P.inCar ? P.car.z : P.pos.z;
  for (const pad of HPADS){ const d = Math.hypot(pad.x - px, pad.z - pz); if (d < 210 && d > 12 && (!pad.heli || !cars.includes(pad.heli) || pad.heli.dead || Math.hypot(pad.heli.x - pad.x, pad.heli.z - pad.z) > 7)) padHeli(pad); }
}
// ---------- 카메라: 헬기는 조금 멀리·높이, 낙하산은 천까지 보이게 ----------
const updateCameraH0 = updateCamera;
updateCamera = function(dt){
  const P = player;
  const fly = P && !P.dead && P.inCar && P.car.t.fly && cam.mode !== 2, sky = P && !P.dead && CHUTE.on;
  if (!fly && !sky){ updateCameraH0(dt); return; }
  cam.pitch = clamp(cam.pitch + cam.kick * .8, -1.05, .75); cam.kick = Math.max(0, cam.kick - dt * .6) * Math.exp(-14 * dt);
  let px, py, pz, dist, fov;
  if (fly){ const c = P.car; cam.carLookT -= dt; if (cam.carLookT <= 0) cam.carLook = damp(cam.carLook, 0, 2.2, dt);
    cam.yaw += angDiff(cam.yaw, c.yaw + cam.carLook) * (1 - Math.exp(-(cam.carLookT > 0 ? 18 : 3.2) * dt)); if (cam.carLookT <= 0) cam.pitch = damp(cam.pitch, -.27, 2, dt);
    px = c.x; py = c.y + (c.t.plane ? 7 : 2.6); pz = c.z; dist = (c.t.plane ? 40 : 10) + (cam.mode === 1 ? 8 : 0) + Math.min(Math.abs(c.vF), 50) * .04; fov = 64 + Math.abs(c.vF) * .12; }
  else { px = P.pos.x; py = P.pos.y + (CHUTE.open ? 3.4 : 1.3); pz = P.pos.z; dist = CHUTE.open ? 10.5 : 6.5; fov = CHUTE.open ? 64 : 72; }
  const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  _piv.set(px, py, pz); _cpos.set(px - fx * dist * cp, py - sp * dist + 1.2, pz - fz * dist * cp);
  _cdir.copy(_cpos).sub(_piv); const L = _cdir.length(); _cdir.divideScalar(L);
  const t = rayBuildings(_piv, _cdir, L); if (t < L) _cpos.copy(_piv).addScaledVector(_cdir, Math.max(1.5, t - .4));
  if (!camSm) camSm = _cpos.clone(); camSm.lerp(_cpos, 1 - Math.exp(-10 * dt));
  camera.position.copy(camSm); camera.lookAt(_look.set(px + fx * 3, py + .2, pz + fz * 3));
  camera.fov = damp(camera.fov, fov, 3, dt); camera.updateProjectionMatrix();
};
const updateExtrasH0 = updateExtras;
updateExtras = function(dt){ updateExtrasH0(dt); heliFrame(dt); };
const extrasInitH0 = extrasInit;
extrasInit = function(d){ extrasInitH0(d); buildHelipads(); };
