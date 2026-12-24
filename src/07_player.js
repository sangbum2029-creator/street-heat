// =================== 플레이어 ===================
let player = null;
const cam = { yaw: Math.PI, pitch: -.12, dist: 4.4, sh: .55, fov: 66, carLook: 0, carLookT: 0, kick: 0 };
function makePlayer(x, z){
  const m = createHumanModel(randomOutfit('player'));
  const p = Object.assign(m, { kind: 'player', anim: newAnim(), pos: m.group.position, vx: 0, vz: 0, vy: 0, onGround: true, hp: 100, armor: 0, money: 300,
    weapons: { fists: { clip: 0, ammo: 0 }, pistol: { clip: 12, ammo: 60 } }, cur: 'pistol', grenades: 2, nitro: 1, inCar: false, car: null, dead: false, deadT: 0, yaw: 0, fireT: 0, reloadT: 0, hitT: 0,
    lastDmg: -99, aimHold: 0, scale: 1, seed: 1, hidden: false });
  m.group.position.set(x, groundY(x, z), z); scene.add(m.group);
  m.gun.geometry = GUN_GEO.pistol; p.pos.rf = true;   // 지붕 위를 걸을 수 있다
  return p;
}
function moveInput(){
  let x = 0, y = 0;
  if (keys.KeyW || keys.ArrowUp) y += 1; if (keys.KeyS || keys.ArrowDown) y -= 1;
  if (keys.KeyD || keys.ArrowRight) x += 1; if (keys.KeyA || keys.ArrowLeft) x -= 1;
  x += inp.mx; y += inp.my;
  const m = Math.hypot(x, y); if (m > 1){ x /= m; y /= m; }
  return { x, y, m: Math.min(m, 1) };
}
const isAiming = () => inp.aim || inp.aimToggle;
let ricochet = () => {};   // 쇠나 벽에 맞은 총알이 튕기는 일 (73_combat.js)
let carStep = () => false;   // 차 지붕에 올라선 상태인지 (72_roof.js)
let footing = function(P){ const gy = groundY(P.pos.x, P.pos.z); if (P.pos.y <= gy){ P.pos.y = gy; P.vy = 0; P.onGround = true; } return gy; };
function updatePlayer(dt){
  const P = player;
  if (performance.now() < FLY.until) inp.carPress = inp.jump = inp.fire = false;
  P.hitT -= dt;
  if (P.dead){ P.deadT += dt; if (P.anim.deadT < 1.2) animHuman(P, dt); const pr = inp.fire || inp.jump || inp.carPress; if (!pr) P.deadUp = true; if (P.deadT > 1.8 || (P.deadT > .36 && P.deadUp && pr)){ inp.jump = inp.carPress = inp.fire = false; respawnPlayer(); } return; }
  if (performance.now() / 1000 - P.lastDmg > 6 && P.hp < 60) P.hp = Math.min(60, P.hp + dt * 4);
  if (inp.carPress){ inp.carPress = false; if (P.inCar) playerExitCar(false); else if (nearShop()) openUI('shop'); else if (nearClothes()) openUI('clothes'); else if (nearInter()) doInter(); else tryEnterCar(); }
  if (inp.swapPress){ if (!P.inCar) swapWeapon(inp.swapPress); inp.swapPress = 0; }
  if (inp.reloadPress){ inp.reloadPress = false; if (P.inCar) nextRadio(); else startReload(); }
  if (inp.grenPress){ inp.grenPress = false; throwGrenade(); }
  if (inp.camPress){ inp.camPress = false; cam.mode = ((cam.mode || 0) + 1) % 3; notify(['기본 시점', '먼 시점', P.inCar ? '보닛 시점' : '가까운 시점'][cam.mode], 1.5); }
  weaponTick(dt);
  if (P.inCar){ updatePlayerCar(dt); return; }
  const mv = moveInput(), fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), rx = -fz, rz = fx;
  const wx = fx * mv.y + rx * mv.x, wz = fz * mv.y + rz * mv.x, aiming = isAiming();
  let speed = aiming ? 2.4 : (inp.sprint || keys.ShiftLeft || keys.ShiftRight) ? 7 : 4.4;
  if (IS_TOUCH && !aiming && mv.m < .55) speed = 1.9;
  if (IS_TOUCH && !aiming && mv.m > .95) speed = 5.6;
  const tvx = wx * speed, tvz = wz * speed, k = P.onGround ? 12 : P.padT > 0 ? .3 : 2;
  P.vx = damp(P.vx, tvx, k, dt); P.vz = damp(P.vz, tvz, k, dt);
  if (inp.jump && P.onGround){ P.vy = 5.4; P.onGround = false; }
  inp.jump = false;
  P.vy -= 17 * dt;
  P.pos.x += P.vx * dt; P.pos.z += P.vz * dt; P.pos.y += P.vy * dt;
  const gy = footing(P, dt);
  collideCircle(P.pos, .32);
  for (const c of cars){ const rr = Math.max(4, c.t.L / 2 + 1); if (Math.abs(c.x - P.pos.x) < rr && Math.abs(c.z - P.pos.z) < rr){ if (carStep(P, c, dt)) continue;
    if (pushOutOfCar(P.pos, c, .32) && P.pos.y < c.y + c.t.h1 - .2 && P.vy < 0 && P.pos.y > c.y + .5){ P.pos.y = c.y + c.t.h1; P.vy = 0; P.onGround = true; } } }
  const firing = P.aimHold > 0;
  if (aiming || firing) P.yaw += angDiff(P.yaw, cam.yaw) * (1 - Math.exp(-22 * dt));
  else if (mv.m > .1) P.yaw += angDiff(P.yaw, Math.atan2(wx, wz)) * (1 - Math.exp(-10 * dt));
  P.group.rotation.y = P.yaw;
  const sp = Math.hypot(P.vx, P.vz);
  if (sp > .1){ const f2x = Math.sin(P.yaw), f2z = Math.cos(P.yaw); P.anim.fwd = (P.vx * f2x + P.vz * f2z) / sp; P.anim.side = (P.vx * -f2z + P.vz * f2x) / sp; }
  P.anim.air = !P.onGround && P.vy > -6 && P.pos.y > gy + .25;
  P.anim.hold = P.cur ? WEAPONS[P.cur].hold : null;
  P.anim.aim = damp(P.anim.aim, aiming || firing ? 1 : 0, 14, dt);
  P.anim.pitch = cam.pitch + .05;
  P.anim.twist = 0;
  P.group.visible = true;
  animHuman(P, dt);
  if (P.pos.y < -1.4){ damagePlayer(999, null); }
}
function updatePlayerCar(dt){
  const P = player, c = P.car, mv = moveInput();
  const hb = !!(keys.Space || inp.brake);
  const boost = !!(keys.ShiftLeft || keys.ShiftRight || inp.nitro) && P.nitro > .02 && mv.y > .1 && !c.dead;
  if (boost){ if (!P.boosting) sfx('nitro'); P.nitro = Math.max(0, P.nitro - dt * .32); const bx = c.x - Math.sin(c.yaw) * c.t.L * .5, bz = c.z - Math.cos(c.yaw) * c.t.L * .5;
    for (let k = 0; k < 3; k++) FXA.emit(bx + RR(-.3, .3), c.y + .4, bz + RR(-.3, .3), -Math.sin(c.yaw) * 6 + RR(-1, 1), RR(0, 1), -Math.cos(c.yaw) * 6 + RR(-1, 1), RR(.12, .25), .55, .1, rand() < .5 ? C_FIRE : col(0x5ab4ff), 1); }
  else P.nitro = Math.min(1, P.nitro + dt * .07);
  P.boosting = boost;
  const tq = touchDrive(mv); carPhysics(c, dt, tq.y, tq.x, hb, boost);
  carHitsHumans(c);
  P.pos.set(c.x, c.y + .5, c.z);
  hornTick(c, dt);
  if (c.t.bike || c.t.open){ P.group.visible = true; P.group.position.set(c.x - Math.sin(c.yaw) * (c.t.rz ?? .18), c.y - .04 + (c.t.ry || 0) + (c.hop || 0), c.z - Math.cos(c.yaw) * (c.t.rz ?? .18)); P.group.rotation.set(c.pitch, c.yaw, c.roll); P.yaw = c.yaw; P.anim.ride = true; P.anim.twist = 0; animHuman(P, dt); return; }
  P.group.visible = false;
}
// 경적: 동물에게는 없다
function hornTick(c, dt){
  if (c.t.animal) inp.horn = false;
  if ((keys.KeyH || inp.horn) && !(c.honkT > 0) && !c.t.animal){ inp.horn = false; if (c.police || c.type === 'ambul'){ c.siren = !c.siren; notify(c.siren ? '사이렌 켬' : '사이렌 끔', 1.2); c.honkT = .5; } else { sfx('horn'); c.honkT = .35; netSend({ t: 'horn' }); honked(c); } scareAround(c.x, c.z, 14); } c.honkT = (c.honkT || 0) - dt;
}
function tryEnterCar(){
  const P = player; let best = null, bd = 1e9;
  for (const c of cars){ if (c.dead || c.remote || Math.abs(c.y - P.pos.y) > c.t.h2 + 1) continue;
    const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), dx = P.pos.x - c.x, dz = P.pos.z - c.z, lx = dx * -fz + dz * fx, lz = dx * fx + dz * fz;
    if (Math.abs(lx) < c.t.W / 2 + 1.6 && Math.abs(lz) < c.t.L / 2 + .9){ const dd = dx * dx + dz * dz; if (dd < bd){ bd = dd; best = c; } } }
  if (!best) return;
  const c = best;
  if (c.ai || c.occupants > 0){
    onEvent('steal');
    const lx = Math.cos(c.yaw), lz = -Math.sin(c.yaw);
    const ex = c.x + lx * (c.t.W / 2 + .7), ez = c.z + lz * (c.t.W / 2 + .7);
    if (c.police){
      for (let i = 0; i < Math.max(1, c.occupants); i++){ const cop = spawnHuman('cop', ex + i * .8 * Math.sin(c.yaw), ez + i * .8 * Math.cos(c.yaw), { route: false }); setHostile(cop); }
      addHeat(3, 2); notify('경찰차를 빼앗았어요! 수배 단계가 올라요');
    } else {
      const d = spawnHuman('civ', ex, ez, { route: false }); d.state = 'flee'; d.fleeT = 12; d.threat = { x: c.x, z: c.z }; d.anim.panic = true;
      if (copsNear(c, 35)){ addHeat(1.2, 1); notify('경찰이 차를 빼앗는 걸 봤어요'); }
    }
  }
  else if (!c.everPlayer && !c.special && !c.police && !c.t.bike && rand() < .45) startAlarm(c);
  if (c.rider) c.rider.group.visible = false;
  c.ai = null; c.occupants = 0; c.driver = 'player'; c.everPlayer = true;
  P.inCar = true; P.car = c; P.vx = P.vz = 0; P.anim.aim = 0;
  sfx('door'); cam.carLook = 0;
  if (c.special) missionEvent('enter', c);
  notify(`${c.t.name}에 탔어요`);
}
function playerExitCar(eject){
  const P = player, c = P.car; if (!c) return;
  P.inCar = false; P.car = null; c.driver = null;
  const lx = Math.cos(c.yaw), lz = -Math.sin(c.yaw);
  for (const s of [1, -1, 0]){
    const off = s === 0 ? c.t.L / 2 + 1 : c.t.W / 2 + .7;
    const x = s === 0 ? c.x - Math.sin(c.yaw) * off : c.x + lx * off * s, z = s === 0 ? c.z - Math.cos(c.yaw) * off : c.z + lz * off * s;
    const p = { x, z }; const ox = x, oz = z; collideCircle(p, .35);
    if (Math.abs(p.x - ox) < .05 && Math.abs(p.z - oz) < .05 || s === 0){ P.pos.set(p.x, groundY(p.x, p.z), p.z); break; }
  }
  P.yaw = c.yaw; P.group.rotation.set(0, P.yaw, 0); P.anim.ride = false; P.vx = c.vx * .3; P.vz = c.vz * .3;
  P.group.visible = true; sfx('door');
  if (eject){ P.vy = 4; P.onGround = false; }
}

// ---------- 무기 ----------
function curW(){ return player.cur ? WEAPONS[player.cur] : null; }
function swapWeapon(dir){
  const owned = WORDER.filter(k => player.weapons[k]);
  if (typeof dir === 'string'){ if (player.weapons[dir]) player.cur = dir; }
  else { let i = owned.indexOf(player.cur); i = (i + dir + owned.length) % owned.length; player.cur = owned[i]; }
  player.reloadT = 0; player.gun.geometry = GUN_GEO[player.cur]; updateHUD(true);
}
function startReload(){
  const w = curW(), s = player.weapons[player.cur]; if (!w || !s) return;
  if (player.reloadT > 0 || s.clip >= w.clip || s.ammo <= 0) return;
  player.reloadT = player.cur === 'shotgun' ? 1.9 : 1.3; sfx('reload');
  notify('재장전 중…', 1);
}
function weaponTick(dt){
  const P = player, w = curW(), s = P.weapons[P.cur];
  P.fireT -= dt; P.aimHold -= dt;
  if (P.reloadT > 0){ P.reloadT -= dt; if (P.reloadT <= 0){ const n = Math.min(w.clip - s.clip, s.ammo); s.clip += n; s.ammo -= n; updateHUD(true); } return; }
  if (!inp.fire || !w) return;
  if (P.inCar && !(P.cur === 'pistol' || P.cur === 'smg')) return;
  if (w.melee){ if (P.fireT <= 0 && !P.inCar){ punch(); P.fireT = w.rate; } if (!IS_TOUCH) inp.fire = false; return; }
  P.aimHold = .7;
  if (P.fireT > 0) return;
  if (!P.inCar && P.anim.aim < .55) return;
  if (s.clip <= 0){ if (s.ammo > 0) startReload(); else { sfx('empty'); notify('탄약이 없어요', 1); } P.fireT = .3; if (!w.auto) inp.fire = false; return; }
  s.clip--; P.fireT = w.rate;
  playerShoot(w);
  if (!w.auto && !IS_TOUCH) inp.fire = false;
  updateHUD(true);
}
function punch(){
  const P = player; P.anim.punch = 1; lastPlayerShotT = gameT; sfx('punch', P.pos.x, P.pos.z, .6);
  const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
  for (const h of humans){ if (h.dead) continue; const q = h.group.position, dx = q.x - P.pos.x, dz = q.z - P.pos.z, d = Math.hypot(dx, dz);
    const w = curW(); if (d < w.range && (dx * fx + dz * fz) / (d || 1) > .4){ const dir = { x: dx / (d || 1), z: dz / (d || 1) }; damageHuman(h, w.dmg, 'player', dir); h.vx += dir.x * 4; h.vz += dir.z * 4; sfx('thud', q.x, q.z, .7); if (h.dead && w.hold === 'bat') h.fly = { x: dir.x * 4, y: 2.5, z: dir.z * 4 }; break; } }
  gunshotHeard(P.pos.x, P.pos.z, true);
}
const _cf = V3(), _sd = V3();
function playerShoot(w){
  const P = player; lastPlayerShotT = gameT;
  camera.getWorldDirection(_cf);
  const moving = Math.hypot(P.vx, P.vz) > 3 || P.inCar;
  const spread = w.spread * (isAiming() ? .55 : 1) * (moving ? 1.6 : 1);
  let muzzle;
  if (P.inCar){ const c = P.car; muzzle = V3(c.x, c.y + c.t.h2 + .1, c.z).addScaledVector(_cf, 1.2); }
  else { P.group.updateMatrixWorld(true); muzzle = V3(0, .03, w.muzzle); P.gun.localToWorld(muzzle); }
  const origin = camera.position.clone();
  const skip = cam.scope ? .2 : origin.distanceTo(P.pos) * .9;
  if (w.rocket){ _sd.copy(_cf).add(V3(RR(-1, 1), RR(-1, 1), RR(-1, 1)).multiplyScalar(spread)).normalize(); const o = origin.clone().addScaledVector(_sd, skip);
    const r = raycastWorld(o, _sd, 300, P); const dir = r.point.clone().sub(muzzle).normalize(); fireRocket(muzzle.clone().addScaledVector(dir, .6), dir, 'player'); if (NET.on){ const f = muzzle.clone().addScaledVector(dir, .6); netSend({ t: 'rocket', f: [r2(f.x), r2(f.y), r2(f.z)], d: [r3(dir.x), r3(dir.y), r3(dir.z)] }); }
    fxMuzzle(muzzle, true); P.anim.recoil = 1; cam.kick += .06; gunshotHeard(P.pos.x, P.pos.z); return; }
  let killed = false, hitAny = false;
  for (let i = 0; i < (w.pellets || 1); i++){
    _sd.copy(_cf).add(V3(RR(-1, 1), RR(-1, 1), RR(-1, 1)).multiplyScalar(spread)).normalize();
    const o = origin.clone().addScaledVector(_sd, skip);
    const r = raycastWorld(o, _sd, w.range, P);
    if (netTryHit(o, _sd, r, w, P.cur, muzzle, i === 0)){ hitAny = true; continue; }
    if (barrelTryHit(o, _sd, r, w)){ hitAny = true; continue; }
    if (i < 3) fxTracer(muzzle, r.point);
    if (i === 0) netShot(muzzle, r.point, P.cur, r.type === 'bld' ? 'bld' : '');
    if (r.type === 'human'){ const h = r.obj, was = h.dead; damageHuman(h, w.dmg * (r.head ? 2.6 : 1), 'player', _sd, r.head); fxImpact(r.point.x, r.point.y, r.point.z, 'flesh'); hitAny = true; if (!was && h.dead){ killed = true; if (r.head){ onEvent('head'); SLOW.t = Math.max(SLOW.t, .5); popText(r.point.x, r.point.y + .4, r.point.z, '헤드샷!', '#ffb347'); } } }
    else if (r.type === 'car'){ carDamage(r.obj, w.dmg * .45, 'player'); fxImpact(r.point.x, r.point.y, r.point.z, 'metal'); ricochet(r.point, _sd, w, r.obj); if (r.obj.ai && r.obj.ai.mode === 'traffic') r.obj.ai.fast = 6; if (r.obj.police && r.obj.occupants) addHeat(.6, 1); }
    else if (r.type === 'heli'){ heliDamage(r.obj, w.dmg, 'player'); fxImpact(r.point.x, r.point.y, r.point.z, 'metal'); hitAny = true; }
    else if (r.type === 'bld'){ fxImpact(r.point.x, r.point.y, r.point.z, 'bld'); ricochet(r.point, _sd, w, null); }
  }
  if (hitAny) sfx(killed ? 'kill' : 'hit');
  fxMuzzle(muzzle, w.pellets || P.cur === 'rifle'); sfx(w.snd, P.pos.x, P.pos.z);
  P.anim.recoil = 1; cam.kick += w.pellets ? .05 : P.cur === 'pistol' ? .018 : .012;
  gunshotHeard(P.pos.x, P.pos.z);
}
let lastShotHeat = 0;
function gunshotHeard(x, z, quiet){
  if (!quiet) player.bangT = gameT;
  scareAround(x, z, quiet ? 8 : 38);
  for (const h of humans){ if (h.dead) continue; const p = h.group.position, dd = d2(p.x, p.z, x, z);
    if ((h.kind === 'gang' || h.kind === 'boss') && dd < 30 * 30 && !h.hostile) setHostile(h); }
  const now = performance.now();
  if (!quiet && now - lastShotHeat > 2500 && copsNear({ x, z }, 40)){ lastShotHeat = now; addHeat(.7, 1); }
}
function damagePlayer(dmg, from){
  const P = player; if (P.dead || dmg <= 0) return;
  if (P.armor > 0){ const a = Math.min(P.armor, dmg * .75); P.armor -= a; dmg -= a; }
  P.hp -= dmg; P.lastDmg = performance.now() / 1000; if (IS_TOUCH && navigator.vibrate) try { navigator.vibrate(Math.min(140, 20 + dmg * 3)); } catch (e){} dmgFlash = Math.min(1, dmgFlash + .35 + dmg / 60);
  if (from) showDamageDir(from.x, from.z);
  if (P.hp <= 0){ P.hp = 0; killPlayer(); }
  updateHUD(true);
}
function killPlayer(){
  const P = player; if (P.inCar) playerExitCar(true);
  P.dead = true; P.deadT = 0; P.anim.dead = true; P.anim.deadT = 0; P.anim.fallDir = -1; P.vx = P.vz = 0; P.deadUp = false;
  showCenter('쓰러졌어요', IS_TOUCH ? '발사 버튼을 누르면 병원에서 바로 일어나요' : '클릭하면 병원에서 바로 일어나요', 'dead', 4); sfx('fail'); lootDrop();
  if (MS.active) missionFail('사망해서 미션 실패');
}
function respawnPlayer(){
  const P = player, lost = Math.min(P.money, Math.round(P.money * .1));
  P.money -= lost; P.dead = false; P.anim.dead = false; P.anim.deadT = 0; P.group.rotation.x = 0;
  P.hp = 100; P.armor = 0; { const H = nearestHosp(P.pos.x, P.pos.z); P.pos.set(H.x, .15, H.z); } P.yaw = 0; cam.yaw = 0;
  clearWanted(true);
  for (const h of humans) if (h.hostile){ h.hostile = false; h.state = h.kind === 'cop' ? 'walk' : 'loiter'; h.anim.aim = 0; if (h.kind === 'cop'){ h.anim.hold = null; assignRoute(h); } }
  for (const c of cars) if (c.ai && c.ai.mode === 'chase') removeCar(c);
  notify(`병원비 $${lost}`); updateHUD(true);
}

// ---------- 수배 ----------
const W = { heat: 0, stars: 0, escT: 0, seenT: 0, blink: false };
const STAR_T = [1, 5, 12, 22, 36];
function addHeat(n, minStars = 1){
  if (player.dead) return;
  W.heat = Math.min(60, W.heat + n);
  let s = 0; for (const t of STAR_T) if (W.heat >= t) s++;
  s = Math.max(s, minStars, W.stars);
  if (W.heat < STAR_T[s - 1]) W.heat = STAR_T[s - 1];
  if (s > W.stars){ sfx('star'); notify('경찰 무전: ' + pick(['용의자 발견, 추적 개시', '총소리 신고가 들어왔어요. 출동합니다', '지원 병력 요청', '용의자 위험 인물로 분류', '전 차량 해당 지역으로 집결']), 3); }
  W.stars = Math.min(5, s); W.escT = 0;
  updateHUD(true);
}
function clearWanted(silent){ const had = W.stars > 0; W.heat = 0; W.stars = 0; W.escT = 0; if (had && !silent){ notify('경찰을 따돌렸어요! 수배가 풀렸어요'); sfx('pick'); } updateHUD(true); }
function updateWanted(dt){
  if (W.stars === 0){ W.blink = false; return; }
  W.seenT -= dt;
  if (W.seenT <= 0){
    W.seenT = .4; let seen = false; const ey = (player.inCar ? player.car.y : player.pos.y) + 1.4;
    const px = player.inCar ? player.car.x : player.pos.x, pz = player.inCar ? player.car.z : player.pos.z;
    for (const h of humans){ if (h.kind !== 'cop' || h.dead) continue; const p = h.group.position; if (d2(p.x, p.z, px, pz) < 4900 * SEE.k * SEE.k && (h.los || hasLOS(p.x, p.y + 1.6, p.z, px, ey, pz))){ seen = true; break; } }
    if (!seen) for (const c of cars){ if (!c.police || c.dead || !c.ai) continue; if (d2(c.x, c.z, px, pz) < 3600 * SEE.k * SEE.k && hasLOS(c.x, 1.5, c.z, px, ey, pz)){ seen = true; break; } }
    if (!seen) for (const hc of helis) if (!hc.dead && hc.pos.distanceTo(_v1.set(px, 0, pz)) < 90 * Math.min(1, SEE.k * 1.7) * (hc.blind ? .35 : 1)){ seen = true; break; }
    W.seen = seen;
  }
  const px2 = player.inCar ? player.car.x : player.pos.x, pz2 = player.inCar ? player.car.z : player.pos.z;
  if (W.seen){ W.escT = 0; W.lastSeen = { x: px2, z: pz2 }; } else { const out = W.lastSeen && Math.hypot(px2 - W.lastSeen.x, pz2 - W.lastSeen.z) > 60; W.escT += dt * (out ? 2 : 1); if (W.escT > .5 && !W.toldLost){ W.toldLost = true; notify('경찰 무전: 용의자를 놓쳤다, 수색 구역 설정'); } }
  if (W.seen) W.toldLost = false;
  W.blink = W.escT > .5;
  if (W.escT > 7 + W.stars * 2.5) clearWanted(false);
}
