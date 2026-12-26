// =================== NPC (시민·갱단·경찰) ===================
const humans = [];
const HP_BY = { civ: 60, cop: 110, gang: 90, boss: 320 };
function spawnHuman(kind, x, z, opts = {}){
  const outfit = randomOutfit(opts.swat ? 'swat' : kind), m = createHumanModel(outfit);
  const h = Object.assign(m, { outfit, jog: !!outfit.jog }, { kind, anim: newAnim(), hp: HP_BY[kind], maxHp: HP_BY[kind], dead: false, deadT: 0, vx: 0, vz: 0, yaw: opts.yaw ?? rand() * 6.28,
    state: kind === 'gang' || kind === 'boss' ? 'loiter' : 'walk', seed: rand() * 100, weapon: null, fireT: RR(.5, 1.5), hostile: false, fleeT: 0, threat: null,
    route: null, home: { x, z }, strafe: rand() < .5 ? 1 : -1, strafeT: 0, idleT: 0, losT: 0, los: false, burst: 0, fly: null, hidden: false, mission: opts.mission || null, sawCrimeT: 0 });
  const s = RR(.93, 1.07); m.group.scale.setScalar(kind === 'boss' ? 1.08 : s); h.scale = m.group.scale.x;
  m.group.position.set(x, groundY(x, z), z);
  if (kind === 'cop') h.weapon = 'pistol';
  if (opts.swat){ h.swat = true; h.hp = h.maxHp = 170; h.weapon = 'rifle'; }
  if (kind === 'gang') h.weapon = rand() < .6 ? 'pistol' : 'smg';
  if (kind === 'boss') h.weapon = 'rifle';
  if (h.weapon) h.gun.geometry = GUN_GEO[h.weapon];
  if (kind === 'gang' || kind === 'boss') h.anim.hold = h.weapon;
  if (opts.route !== false && (kind === 'civ' || kind === 'cop')) assignRoute(h);
  scene.add(m.group); humans.push(h);
  if (kind === 'civ') decorateCiv(h);
  return h;
}
function removeHuman(h){ scene.remove(h.group); if (h.mesh && h.mesh.skeleton) h.mesh.skeleton.dispose(); const i = humans.indexOf(h); if (i >= 0) humans.splice(i, 1); }
function assignRoute(h){
  const p = h.group.position, g = gridAt(p.x, p.z, 60) || GA, b = g.blockAt(clamp(g.bix(p.x), 0, g.N - 1), clamp(g.biz(p.z), 0, g.N - 1));
  let best = 0, bd = 1e9; for (let c = 0; c < 4; c++){ const [cx, cz] = corner(b, c), dd = d2(cx, cz, p.x, p.z); if (dd < bd){ bd = dd; best = c; } }
  h.route = { b, c: best, pb: null, pc: -1 };
}
// 인도 위 임의 지점
function sidewalkPoint(minD, maxD, cx, cz){
  const near = blocks.filter(b => Math.hypot((b.x0 + b.x1) / 2 - cx, (b.z0 + b.z1) / 2 - cz) < maxD + 50); if (!near.length) return null;
  for (let k = 0; k < 30; k++){
    const b = near[Math.floor(rand() * near.length)], c = Math.floor(rand() * 4), [ax, az] = corner(b, c), [bx, bz] = corner(b, (c + 1) % 4), t = rand();
    const x = lerp(ax, bx, t), z = lerp(az, bz, t), dd = Math.hypot(x - cx, z - cz);
    if (dd >= minD && dd <= maxD) return { x, z, b, c: (c + 1) % 4 };
  }
  return null;
}

// ---------- 광선 판정 ----------
const _ro = V3(), _rd = V3(), _tmp = V3();
function raySphere(o, d, cx, cy, cz, r){
  const ox = o.x - cx, oy = o.y - cy, oz = o.z - cz, b = ox * d.x + oy * d.y + oz * d.z, c = ox * ox + oy * oy + oz * oz - r * r, disc = b * b - c;
  if (disc < 0) return -1; const t = -b - Math.sqrt(disc); return t > 0 ? t : -1;
}
function rayHuman(o, d, h){
  const p = h.group.position, s = h.scale || 1;
  if (h.anim.dead) return { t: -1 };
  let best = -1, head = false;
  for (const [y, r, hd] of [[.45, .26, 0], [.95, .3, 0], [1.3, .3, 0], [1.66, .15, 1]]){
    const t = raySphere(o, d, p.x, p.y + y * s, p.z, r * s);
    if (t > 0 && (best < 0 || t < best)){ best = t; head = !!hd; }
  }
  return { t: best, head };
}
function rayCar(o, d, c){
  const t = c.t, cs = Math.cos(-c.yaw), sn = Math.sin(-c.yaw);
  const lox = o.x - c.x, loz = o.z - c.z, ox = lox * cs + loz * sn, oz = -lox * sn + loz * cs, oy = o.y - c.y;
  const dx = d.x * cs + d.z * sn, dz = -d.x * sn + d.z * cs, dy = d.y;
  let t0 = 0, t1 = 1e9;
  for (const [oo, dd, a, b] of [[ox, dx, -t.W / 2, t.W / 2], [oy, dy, .2, t.h2], [oz, dz, -t.L / 2, t.L / 2]]){
    if (Math.abs(dd) < 1e-9){ if (oo < a || oo > b) return -1; continue; }
    let ta = (a - oo) / dd, tb = (b - oo) / dd; if (ta > tb){ const s = ta; ta = tb; tb = s; }
    t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return -1;
  }
  return t0;
}
// 가장 가까운 충돌 (ignore: 쏘는 사람)
function raycastWorld(o, d, maxT, ignore){
  let best = { t: rayBuildings(o, d, maxT), type: 'bld', obj: null, head: false };
  if (best.t >= maxT) best.type = 'none';
  for (const h of humans){ if (h === ignore || h.dead || h.hidden) continue; const p = h.group.position;
    if (Math.abs((p.x - o.x) * d.z - (p.z - o.z) * d.x) > 2) continue;
    const r = rayHuman(o, d, h); if (r.t > 0 && r.t < best.t) best = { t: r.t, type: 'human', obj: h, head: r.head }; }
  if (ignore !== player && !player.dead && !player.inCar){ const r = rayHuman(o, d, player); if (r.t > 0 && r.t < best.t) best = { t: r.t, type: 'player', obj: player, head: r.head }; }
  for (const c of cars){ if ((c.driver === 'player' || c === HID.c) && ignore === player) continue; if (d2(c.x, c.z, o.x, o.z) > (maxT + 5) ** 2) continue;
    const t = rayCar(o, d, c); if (t > 0 && t < best.t) best = { t, type: 'car', obj: c, head: false }; }
  for (const hc of helis){ if (hc.dead) continue; const t = raySphere(o, d, hc.pos.x, hc.pos.y, hc.pos.z, 2.6); if (t > 0 && t < best.t) best = { t, type: 'heli', obj: hc }; }
  best.point = o.clone().addScaledVector(d, Math.min(best.t, maxT));
  return best;
}

// ---------- 피해 / 사망 ----------
let stats = { kills: 0, copKills: 0 };
function damageHuman(h, dmg, src, dir, head){
  if (h.dead) return;
  h.hp -= dmg; h.anim.flinch = 1; if (src === 'player' && dmg >= 4) dmgNum(h, dmg);
  if (src === 'player'){
    hitMarker(h.hp <= 0);
    if (h.kind === 'civ'){ h.state = 'flee'; h.fleeT = RR(9, 14); h.threat = { x: player.pos.x, z: player.pos.z }; h.anim.panic = rand() < .6; }
    else if (h.kind === 'cop'){ addHeat(1.2, 1); setHostile(h); }
    else { setHostile(h); for (const o of humans) if ((o.kind === 'gang' || o.kind === 'boss') && !o.dead && d2(o.group.position.x, o.group.position.z, h.group.position.x, h.group.position.z) < 900) setHostile(o); }
  }
  if (h.hp <= 0) killHuman(h, src, dir);
}
function setHostile(h){ if (h.dead || (!h.weapon && h.kind === 'civ')) return; h.hostile = true; h.state = 'attack'; if (h.weapon){ h.anim.hold = WEAPONS[h.weapon].hold === 'rifle' ? 'rifle' : 'pistol'; h.gun.geometry = GUN_GEO[h.weapon]; } }
function killHuman(h, src, dir, fling){
  if (h.dead) return; upOnKill(h, src);
  h.dead = true; h.anim.dead = true; h.anim.deadT = 0; h.deadT = 0; h.hp = 0; h.vx = h.vz = 0;
  if (dir){ const fx = Math.sin(h.yaw), fz = Math.cos(h.yaw); h.anim.fallDir = (dir.x * fx + dir.z * fz) > 0 ? 1 : -1; }
  if (fling) h.fly = fling;
  if (src === 'player' || src === 'playercar'){
    stats.kills++; onEvent('kill');
    if (h.kind === 'civ') addHeat(src === 'playercar' ? 1.6 : 2.2, 1);
    if (h.kind === 'cop'){ stats.copKills++; addHeat(4, 2); }
    if ((h.kind === 'gang' || h.kind === 'boss') && copsNear(h.group.position, 45)) addHeat(1, 1);
    const p = h.group.position;
    if (h.kind === 'gang') dropPickup('cash', p.x, p.z, Math.round(RR(40, 130)));
    else if (h.kind === 'civ' && rand() < .6) dropPickup('cash', p.x, p.z, Math.round(RR(5, 45)));
    else if (h.kind === 'cop') dropPickup('ammo', p.x, p.z, 0);
    else if (h.kind === 'boss') dropPickup('cash', p.x, p.z, 400);
  }
  if (h.mission) missionEvent('kill', h);
  sfx('thud', h.group.position.x, h.group.position.z, .6);
}
function copsNear(p, r){ for (const h of humans) if (h.kind === 'cop' && !h.dead && d2(h.group.position.x, h.group.position.z, p.x, p.z) < r * r) return true; for (const c of cars) if (c.police && !c.dead && c.occupants > 0 && d2(c.x, c.z, p.x, p.z) < r * r) return true; return false; }
function explosionDamage(x, z, r, src, srcCar){
  for (const h of humans){ if (h.dead) continue; const p = h.group.position, dd = Math.hypot(p.x - x, p.z - z);
    if (dd < r){ const k = 1 - dd / r; const dir = { x: (p.x - x) / (dd + .01), z: (p.z - z) / (dd + .01) };
      damageHuman(h, 160 * k + 20, src === 'player' ? 'player' : 'boom', dir); if (h.dead) h.fly = { x: dir.x * 9 * k, y: 6 * k + 2, z: dir.z * 9 * k }; else { h.state = 'flee'; h.fleeT = 8; h.threat = { x, z }; } } }
  if (!player.dead){ const dd = player.inCar ? Math.hypot(player.car.x - x, player.car.z - z) : Math.hypot(player.pos.x - x, player.pos.z - z);
    if (dd < r && !(player.inCar && player.car === srcCar)) damagePlayer((1 - dd / r) * (player.inCar ? 50 : 110), { x, z }); }
  for (const c of cars){ if (c === srcCar || c.dead) continue; const dd = Math.hypot(c.x - x, c.z - z); if (dd < r * 1.2){ const k = 1 - dd / (r * 1.2); c.vx += (c.x - x) / (dd + .1) * 8 * k; c.vz += (c.z - z) / (dd + .1) * 8 * k; carDamage(c, 90 * k, src); } }
  for (const hc of helis) if (!hc.dead && hc.pos.distanceTo(_v1.set(x, 2, z)) < r) heliDamage(hc, 200, src);
  barrelChain(x, z, r); scareAround(x, z, 60);
}
function scareAround(x, z, r){
  scarePigeons(x, z, r);
  for (const h of humans){ if (h.dead || h.kind !== 'civ') continue; const p = h.group.position;
    if (d2(p.x, p.z, x, z) < r * r){ if (h.state !== 'flee'){ h.anim.panic = rand() < .5; if (rand() < .16) speech(h); } h.state = 'flee'; h.fleeT = RR(8, 13); h.threat = { x, z }; } }
  for (const c of cars) if (c.ai && c.ai.mode === 'traffic' && d2(c.x, c.z, x, z) < r * r) c.ai.fast = 8;
}

// ---------- 교전 대상 ----------
function nearestFoe(h, r){
  const p = h.group.position; let best = null, bd = r * r;
  for (const o of humans){ if (o === h || o.dead) continue;
    const foe = h.kind === 'cop' ? ((o.kind === 'gang' || o.kind === 'boss') && o.hostile) : (o.kind === 'cop' && o.hostile && o.state === 'attack');
    if (!foe) continue; const dd = d2(o.group.position.x, o.group.position.z, p.x, p.z); if (dd < bd){ bd = dd; best = o; } }
  return best;
}
function npcTarget(h){
  const p = h.group.position, pl = player.inCar ? player.car : player.pos, dPl = Math.hypot(pl.x - p.x, pl.z - p.z);
  const PT = () => ({ x: pl.x, y: player.inCar ? 1 : player.pos.y + 1.3, z: pl.z, isPlayer: true, h: null });
  if (h.kind === 'cop'){ if (W.stars > 0 && !player.dead) return PT(); const g = nearestFoe(h, 55); return g ? { x: g.group.position.x, y: g.group.position.y + 1.3, z: g.group.position.z, h: g } : null; }
  if (!player.dead && dPl < 60) return PT();
  const c = nearestFoe(h, 35); if (c) return { x: c.group.position.x, y: c.group.position.y + 1.3, z: c.group.position.z, h: c };
  return player.dead ? null : PT();
}
// ---------- NPC 사격 ----------
const _mz = V3(), _tg = V3();
function npcShoot(h, tg){
  if (tg && !tg.isPlayer) return npcShootNpc(h, tg);
  const w = WEAPONS[h.weapon];
  h.gun.updateMatrixWorld(); _mz.set(0, .03, w.muzzle); h.gun.localToWorld(_mz);
  const tp = player.inCar ? _tg.set(player.car.x, 1, player.car.z) : _tg.set(player.pos.x, player.pos.y + (player.cover ? .5 : 1.2), player.pos.z);
  const dist = _mz.distanceTo(tp);
  const pv = player.inCar ? Math.abs(player.car.vF) : Math.hypot(player.vx, player.vz);
  const acc = clamp((h.kind === 'cop' ? .38 : .32) - dist * .007 - pv * .025 + W.stars * .025, .05, .5);
  const hit = rand() < acc;
  const aim = tp.clone(); if (!hit) aim.add(V3(RR(-1.6, 1.6), RR(-.6, 1.2), RR(-1.6, 1.6)));
  _rd.copy(aim).sub(_mz).normalize();
  const r = raycastWorld(_mz, _rd, dist + 25, h);
  fxTracer(_mz, r.point); fxMuzzle(_mz, false); sfx(w.snd, _mz.x, _mz.z, .7);
  h.anim.recoil = 1;
  if (r.type === 'player') damagePlayer(w.dmg * RR(.18, .3), h.group.position);
  else if (r.type === 'car'){ carDamage(r.obj, w.dmg * .3, 'npc'); fxImpact(r.point.x, r.point.y, r.point.z, 'metal'); if (r.obj === player.car && hit && rand() < .3) damagePlayer(w.dmg * .2, h.group.position); }
  else if (r.type === 'human'){ damageHuman(r.obj, w.dmg * .5, 'npc', _rd); fxImpact(r.point.x, r.point.y, r.point.z, 'flesh'); }
  else if (r.type === 'bld' || r.type === 'none') fxImpact(r.point.x, r.point.y, r.point.z, 'bld');
}

function npcShootNpc(h, tg){
  const w = WEAPONS[h.weapon];
  h.gun.updateMatrixWorld(); _mz.set(0, .03, w.muzzle); h.gun.localToWorld(_mz);
  const aim = V3(tg.x, tg.y, tg.z), dist = _mz.distanceTo(aim), hit = rand() < clamp(.45 - dist * .008, .1, .5);
  if (!hit) aim.add(V3(RR(-1.5, 1.5), RR(-.5, 1), RR(-1.5, 1.5)));
  _rd.copy(aim).sub(_mz).normalize(); const r = raycastWorld(_mz, _rd, dist + 20, h);
  fxTracer(_mz, r.point); fxMuzzle(_mz, false); sfx(w.snd, _mz.x, _mz.z, .6); h.anim.recoil = 1;
  if (r.type === 'human'){ damageHuman(r.obj, w.dmg * .45, 'npc', _rd); fxImpact(r.point.x, r.point.y, r.point.z, 'flesh'); if (!r.obj.dead && r.obj.kind === 'cop' && !r.obj.hostile) setHostile(r.obj); }
  else if (r.type === 'player') damagePlayer(w.dmg * .2, h.group.position);
  else fxImpact(r.point.x, r.point.y, r.point.z, r.type === 'car' ? 'metal' : 'bld');
}
// ---------- NPC 갱신 ----------
function moveHuman(h, dt){
  const p = h.group.position;
  p.x += h.vx * dt; p.z += h.vz * dt;
  collideCircle(p, .3);
  for (const c of cars){ if (Math.abs(c.x - p.x) > 4 || Math.abs(c.z - p.z) > 4) continue; pushOutOfCar(p, c, .3); }
  p.y = damp(p.y, groundY(p.x, p.z), 15, dt);
}
function pushOutOfCar(p, c, r){
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), dx = p.x - c.x, dz = p.z - c.z;
  const lx = dx * -fz + dz * fx, lz = dx * fx + dz * fz, hw = c.t.W / 2 + r, hl = c.t.L / 2 + r;
  if (Math.abs(lx) < hw && Math.abs(lz) < hl){
    const px = hw - Math.abs(lx), pz = hl - Math.abs(lz);
    let nlx = lx, nlz = lz; if (px < pz) nlx = Math.sign(lx || 1) * hw; else nlz = Math.sign(lz || 1) * hl;
    p.x = c.x + nlx * -fz + nlz * fx; p.z = c.z + nlx * fx + nlz * fz;
    return true;
  }
  return false;
}
function faceTo(h, yaw, k, dt){ h.yaw += angDiff(h.yaw, yaw) * (1 - Math.exp(-k * dt)); }
function updateHuman(h, dt, i){
  const p = h.group.position;
  if (h.dead){
    h.deadT += dt;
    if (h.fly){ h.fly.y -= 18 * dt; p.x += h.fly.x * dt; p.y += h.fly.y * dt; p.z += h.fly.z * dt; collideCircle(p, .3);
      const gy = footY(p.x, p.z, p.y); if (p.y <= gy && h.fly.y < 0){ p.y = gy; h.fly = null; } }
    else p.y = damp(p.y, footY(p.x, p.z, p.y) + .1 * clamp(h.anim.deadT / .5, 0, 1), 10, dt);
    if (h.anim.deadT < 1) animHuman(h, dt);
    return;
  }
  const dPl = Math.hypot(p.x - player.pos.x, p.z - player.pos.z);
  const tx = player.inCar ? player.car.x : player.pos.x, tz = player.inCar ? player.car.z : player.pos.z;
  let tvx = 0, tvz = 0, faceYaw = null;
  if (h.state === 'walk' && h.route){
    const r = h.route, [cx, cz] = corner(r.b, r.c), dx = cx - p.x, dz = cz - p.z, dd = Math.hypot(dx, dz);
    if (dd < .8){ const [nb, nc] = nextCorner(r.b, r.c, r.pb, r.pc); r.pb = r.b; r.pc = r.c; r.b = nb; r.c = nc; }
    else { const sp = h.jog ? 3.4 : h.kind === 'cop' ? 1.35 : 1.25 + (h.seed % 1) * .3; tvx = dx / dd * sp; tvz = dz / dd * sp; }
    if (h.kind === 'cop' && W.stars > 0 && dPl < 70 && (!HID.k || HID.seen)) setHostile(h);
    else if (h.kind === 'cop' && (h.scanT = (h.scanT || 0) - dt) < 0){ h.scanT = 1; if (nearestFoe(h, 40)) setHostile(h); }
  } else if (h.state === 'loiter'){
    h.idleT -= dt;
    if (!h.goal || h.idleT < 0){ h.goal = { x: h.home.x + RR(-6, 6), z: h.home.z + RR(-6, 6) }; h.idleT = RR(3, 8); }
    const dx = h.goal.x - p.x, dz = h.goal.z - p.z, dd = Math.hypot(dx, dz);
    if (dd > .6){ tvx = dx / dd * 1.1; tvz = dz / dd * 1.1; }
    if (h.kind !== 'civ' && (h.scanT = (h.scanT || 0) - dt) < 0){ h.scanT = 1.2; if (nearestFoe(h, 25)) setHostile(h); }
    if (h.kind !== 'civ' && !player.dead && dPl < 9){ h.annoy = (h.annoy || 0) + dt; if (h.annoy > 4){ setHostile(h); notify('바이퍼스 갱단이 덤벼들어요!'); } } else h.annoy = Math.max(0, (h.annoy || 0) - dt);
    if (!player.dead && dPl < 16) faceYaw = Math.atan2(tx - p.x, tz - p.z);
  } else if (h.state === 'flee'){
    h.fleeT -= dt;
    const th = h.threat || player.pos; let dx = p.x - th.x, dz = p.z - th.z; const dd = Math.hypot(dx, dz) || 1;
    dx /= dd; dz /= dd; const wob = Math.sin(performance.now() * .001 + h.seed) * .4;
    tvx = (dx * Math.cos(wob) - dz * Math.sin(wob)) * 5.2; tvz = (dz * Math.cos(wob) + dx * Math.sin(wob)) * 5.2;
    if (h.fleeT <= 0){ h.state = 'walk'; h.anim.panic = false; assignRoute(h); }
  } else if (h.state === 'handsup'){
    h.huT -= dt; faceYaw = Math.atan2(player.pos.x - p.x, player.pos.z - p.z);
    if (h.huT <= 0){ h.anim.handsUp = false; h.state = 'flee'; h.fleeT = RR(8, 12); h.threat = { x: player.pos.x, z: player.pos.z }; h.anim.panic = true; }
  } else if (h.state === 'attack'){
    const tg = npcTarget(h);
    if (!tg){ h.hostile = false; h.state = h.kind === 'cop' ? 'walk' : 'loiter'; h.anim.aim = 0; if (h.kind === 'cop'){ h.anim.hold = null; assignRoute(h); } }
    else {
      const dT = Math.hypot(tg.x - p.x, tg.z - p.z);
      h.losT -= dt; if (h.losT <= 0 || h.lastTg !== tg.h){ h.losT = .35 + rand() * .2; h.lastTg = tg.h; h.los = dT < 80 && hasLOS(p.x, p.y + 1.5, p.z, tg.x, tg.y, tg.z); }
      const dx = tg.x - p.x, dz = tg.z - p.z, dd = Math.hypot(dx, dz) || 1, ux = dx / dd, uz = dz / dd;
      faceYaw = Math.atan2(dx, dz);
      const arrest = tg.isPlayer && h.kind === 'cop' && W.stars === 1 && gameT - lastPlayerShotT > 5 && !player.inCar;
      const want = arrest ? 1 : h.kind === 'cop' ? 13 : 10;
      let sp = 0;
      if (arrest){ if (dd > 1.3){ sp = 4.8; tvx = ux * sp; tvz = uz * sp; } }
      else if (!h.los || dd > want + 8){ sp = 4.6; tvx = ux * sp; tvz = uz * sp; }
      else if (dd < 5){ tvx = -ux * 2.5; tvz = -uz * 2.5; }
      else { h.strafeT -= dt; if (h.strafeT < 0){ h.strafeT = RR(1.5, 3.5); h.strafe = -h.strafe; if (rand() < .3) h.strafe = 0; }
        tvx = -uz * h.strafe * 1.8; tvz = ux * h.strafe * 1.8; }
      h.anim.aim = damp(h.anim.aim, h.los && dd < 45 ? 1 : 0, 6, dt);
      h.anim.pitch = Math.atan2(tg.y - .2 - (p.y + 1.4), dd);
      h.fireT -= dt;
      if (!arrest && h.fireT <= 0 && h.los && dd < 48 && h.anim.aim > .7){
        npcShoot(h, tg);
        const w = WEAPONS[h.weapon];
        if (w.auto){ h.burst = (h.burst || 0) + 1; h.fireT = h.burst < 4 ? w.rate * 1.5 : (h.burst = 0, RR(1.2, 2.2)); }
        else h.fireT = RR(.7, 1.5) - W.stars * .06;
      }
    }
  }
  h.vx = damp(h.vx, tvx, 8, dt); h.vz = damp(h.vz, tvz, 8, dt);
  const sp = Math.hypot(h.vx, h.vz);
  if (faceYaw !== null) faceTo(h, faceYaw, 10, dt); else if (sp > .3) faceTo(h, Math.atan2(h.vx, h.vz), 8, dt);
  if (sp > .1){ const fx = Math.sin(h.yaw), fz = Math.cos(h.yaw); h.anim.fwd = (h.vx * fx + h.vz * fz) / sp; h.anim.side = (h.vx * -fz + h.vz * fx) / sp; }
  moveHuman(h, dt);
  h.group.rotation.y = h.yaw;
  const vis = dPl < (LOW ? 110 : 150);
  h.group.visible = vis;
  if (vis && (dPl < 60 || (i + frameNo) % 3 === 0)) animHuman(h, dPl < 60 ? dt : dt * 3);
}
function separateHumans(){
  const list = humans;
  for (let i = 0; i < list.length; i++){ const a = list[i]; if (a.dead) continue; const pa = a.group.position;
    for (let j = i + 1; j < list.length; j++){ const b = list[j]; if (b.dead) continue; const pb = b.group.position;
      const dx = pb.x - pa.x, dz = pb.z - pa.z, dd = dx * dx + dz * dz; if (dd < .36 && dd > 1e-6){ const d = Math.sqrt(dd), push = (.6 - d) / 2; pa.x -= dx / d * push; pa.z -= dz / d * push; pb.x += dx / d * push; pb.z += dz / d * push; } }
    if (!player.inCar && !player.dead){ const dx = pa.x - player.pos.x, dz = pa.z - player.pos.z, dd = dx * dx + dz * dz; if (dd < .4 && dd > 1e-6){ const d = Math.sqrt(dd); pa.x += dx / d * (.63 - d); pa.z += dz / d * (.63 - d); } }
  }
}
// 차에 치이기
function carHitsHumans(c){
  const sp = Math.abs(c.vF); if (sp < 1) return;
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), hw = c.t.W / 2 + .3, hl = c.t.L / 2 + .3;
  for (const h of humans){ if (h.dead) continue; const p = h.group.position, dx = p.x - c.x, dz = p.z - c.z;
    if (Math.abs(dx) > 4 || Math.abs(dz) > 4) continue;
    const lx = dx * -fz + dz * fx, lz = dx * fx + dz * fz;
    if (Math.abs(lx) < hw && Math.abs(lz) < hl){
      if (sp > 4.5){ const fling = { x: c.vx * .9 + RR(-1, 1), y: 2 + sp * .25, z: c.vz * .9 + RR(-1, 1) };
        killHuman(h, c.driver === 'player' ? 'playercar' : 'car', { x: -c.vx, z: -c.vz }, fling); h.anim.fallDir = 1; sfx('thud', p.x, p.z);
        c.vx *= .9; c.vz *= .9; carDamage(c, 3, null); }
      else { pushOutOfCar(p, c, .3); if (h.state === 'walk' && c.driver === 'player'){ h.state = 'flee'; h.fleeT = 5; h.threat = { x: c.x, z: c.z }; } }
    } }
  if (!player.inCar && !player.dead && !HID.k && c.driver !== 'player'){
    const dx = player.pos.x - c.x, dz = player.pos.z - c.z, lx = dx * -fz + dz * fx, lz = dx * fx + dz * fz;
    if (Math.abs(lx) < hw && Math.abs(lz) < hl && player.pos.y < c.y + c.t.h1 - .35){ if (sp > 5 && player.hitT <= 0){ damagePlayer(sp * 3.2, { x: c.x, z: c.z }); player.vx += c.vx * .6; player.vz += c.vz * .6; player.vy = 3; player.onGround = false; player.hitT = .8; } pushOutOfCar(player.pos, c, .32); }
  }
}
