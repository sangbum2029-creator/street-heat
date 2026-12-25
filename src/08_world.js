// =================== 헬기 ===================
const helis = [];
function spawnHeli(){
  const g = new THREE.Group(), gb = new GeoBuilder();
  const bodyC = col(0x1c2a44), wht = col(0xe9edf0), dk = col(0x1a1a1a), glass = col(0x22344a);
  gb.add(sphG(1, 14, 10), M4(0, 0, 0, 0, 0, 0, 1.25, 1.15, 2.3), bodyC);
  gb.add(sphG(1, 12, 8), M4(0, .25, 1.15, 0, 0, 0, 1.05, .8, 1.15), glass);
  gb.add(boxG(.35, .4, 4.6), M4(0, .25, -3.6), bodyC);
  gb.add(boxG(.12, 1.3, .8), M4(0, .8, -5.8), wht);
  gb.add(boxG(2.0, .12, .4), M4(0, .2, -1.6), wht);
  for (const s of [-1, 1]){ gb.add(boxG(.1, .1, 3.2), M4(s * .95, -1.35, .1), dk); gb.add(boxG(.08, .55, .08), M4(s * .9, -1.05, .9), dk); gb.add(boxG(.08, .55, .08), M4(s * .9, -1.05, -.7), dk); }
  gb.add(cylG(.18, .18, .5, 8), M4(0, 1.3, 0), dk);
  const body = new THREE.Mesh(gb.build(), CAR_MAT); body.castShadow = true; g.add(body);
  const rotor = new THREE.Mesh(new THREE.BoxGeometry(11, .06, .35), new THREE.MeshStandardMaterial({ color: 0x111111 })); rotor.position.y = 1.55;
  const r2 = rotor.clone(); r2.rotation.y = Math.PI / 2; rotor.add(r2); g.add(rotor);
  const tr = new THREE.Mesh(new THREE.BoxGeometry(.05, 1.6, .15), rotor.material); tr.position.set(.15, .9, -5.8); g.add(tr);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(.12, 6, 4), BAR_R); beacon.position.set(0, -1.1, 0); g.add(beacon);
  const a = rand() * 6.28, pos = V3(player.pos.x + Math.cos(a) * 110, 40, player.pos.z + Math.sin(a) * 110);
  g.position.copy(pos); scene.add(g);
  const hc = { group: g, rotor, tr, beacon, pos: g.position, vel: V3(), hp: 420, dead: false, fireT: 3, t: rand() * 10, deadT: 0, spin: 0, burst: 0 };
  helis.push(hc); notify('경찰 헬기가 떴어요!');
  return hc;
}
function heliDamage(hc, dmg, src){
  if (hc.dead) return; hc.hp -= dmg;
  if (src === 'player') hitMarker(hc.hp <= 0);
  if (hc.hp <= 0){ hc.dead = true; hc.deadT = 0; sfx('boom', hc.pos.x, hc.pos.z, .7); fxExplosion(hc.pos.x, hc.pos.y - 1, hc.pos.z); if (src === 'player'){ addHeat(5, 4); onEvent('heli'); } }
}
function updateHeli(hc, dt){
  hc.t += dt; hc.rotor.rotation.y += dt * (hc.dead ? 14 : 28); hc.tr.rotation.x += dt * 30;
  hc.beacon.visible = Math.floor(hc.t * 2) % 2 === 0;
  if (hc.dead){
    hc.deadT += dt; hc.vel.y -= 12 * dt; hc.pos.addScaledVector(hc.vel, dt); hc.spin += dt * 4; hc.group.rotation.y += hc.spin * dt;
    if (rand() < .6) FXN.emit(hc.pos.x, hc.pos.y, hc.pos.z, RR(-1, 1), 2, RR(-1, 1), 2, 1.5, 5, C_SMOKE, .7, -.3, 1);
    if (hc.pos.y < 1.5 && !hc.crashed){ hc.crashed = true; fxExplosion(hc.pos.x, 0, hc.pos.z); sfx('boom', hc.pos.x, hc.pos.z); explosionDamage(hc.pos.x, hc.pos.z, 11, 'player', null); hc.pos.y = 1.2; hc.vel.set(0, 0, 0); }
    if (hc.crashed){ hc.pos.y = 1.2; if (hc.deadT > 20){ scene.remove(hc.group); helis.splice(helis.indexOf(hc), 1); } }
    return;
  }
  const leaving = W.stars < 4 || player.dead || SEE.noHeli;
  const px = player.inCar ? player.car.x : player.pos.x, pz = player.inCar ? player.car.z : player.pos.z;
  const py0 = player.inCar ? player.car.y : player.pos.y, tgt = leaving ? V3(hc.pos.x * 1.5, Math.max(80, py0 + 60), hc.pos.z * 1.5) : V3(px + Math.cos(hc.t * .25) * 26, Math.max(26, py0 + 16), pz + Math.sin(hc.t * .25) * 26);
  const dv = tgt.sub(hc.pos), dist = dv.length();
  const desired = dv.multiplyScalar(Math.min(18, dist * .6) / (dist || 1));
  hc.vel.lerp(desired, 1 - Math.exp(-1.5 * dt)); hc.pos.addScaledVector(hc.vel, dt);
  const fy = Math.atan2(px - hc.pos.x, pz - hc.pos.z);
  hc.group.rotation.y += angDiff(hc.group.rotation.y, fy) * (1 - Math.exp(-2 * dt));
  hc.group.rotation.x = clamp(hc.vel.length() * .02, 0, .3); hc.group.rotation.z = Math.sin(hc.t) * .05;
  if (leaving){ if (hc.pos.y > Math.max(75, py0 + 55)){ scene.remove(hc.group); helis.splice(helis.indexOf(hc), 1); } return; }
  hc.fireT -= dt;
  const pd = Math.hypot(px - hc.pos.x, pz - hc.pos.z);
  if (hc.fireT <= 0 && pd < 75 && hasLOS(hc.pos.x, hc.pos.y - 1.5, hc.pos.z, px, py0 + 1.2, pz)){
    const mz = hc.pos.clone().add(V3(0, -1.4, 0)); const tp = V3(px, player.inCar ? player.car.y + 1 : player.pos.y + 1.1, pz);
    const hit = rand() < .22; if (!hit) tp.add(V3(RR(-2.5, 2.5), 0, RR(-2.5, 2.5)));
    const dir = tp.clone().sub(mz).normalize(); const r = raycastWorld(mz, dir, 120, null);
    fxTracer(mz, r.point); sfx('rifle', hc.pos.x, hc.pos.z, .6);
    if (r.type === 'player') damagePlayer(7, hc.pos); else if (r.type === 'car') carDamage(r.obj, 6, 'heli'); else fxImpact(r.point.x, r.point.y, r.point.z, 'bld');
    hc.burst++; hc.fireT = hc.burst % 6 ? .12 : RR(1.8, 3);
  }
}

// =================== 픽업 ===================
const pickups = [];
const PK = (() => {
  const mk = parts => { const g = new GeoBuilder(); for (const [w, h, d, x, y, z, c] of parts) g.add(boxG(w, h, d), M4(x, y, z), col(c)); return g.build(); };
  return {
    cash: mk([[.5, .1, .28, 0, 0, 0, 0x2f9e44], [.52, .04, .1, 0, .05, 0, 0xd9f2c4]]),
    health: mk([[.45, .45, .45, 0, 0, 0, 0xf4f4f4], [.12, .32, .47, 0, 0, 0, 0x22b45a], [.32, .12, .47, 0, 0, 0, 0x22b45a]]),
    armor: mk([[.5, .55, .2, 0, 0, 0, 0x2a5fb0], [.18, .2, .22, 0, .2, 0, 0x1d3f7a]]),
    ammo: mk([[.5, .32, .32, 0, 0, 0, 0x5a6a2e], [.52, .06, .34, 0, .08, 0, 0xd8b54a]]),
    gren: mk([[.18, .24, .18, -.12, 0, 0, 0x3d4a2c], [.18, .24, .18, .12, 0, 0, 0x3d4a2c], [.06, .08, .06, -.12, .16, 0, 0x888888], [.06, .08, .06, .12, .16, 0, 0x888888]]),
  };
})();
const PK_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, emissive: 0x333333 });
const glowGeo = new THREE.CircleGeometry(.55, 20); glowGeo.rotateX(-Math.PI / 2);
const glowMats = { gren: 0xb5ff3c, cash: 0x3cff6e, health: 0x3cff6e, armor: 0x3c8cff, ammo: 0xffd23c, weapon: 0xff8a3c };
function dropPickup(type, x, z, amount, weapon, opts = {}){
  const mesh = new THREE.Group();
  const m = new THREE.Mesh(type === 'weapon' ? GUN_GEO[weapon] : PK[type], type === 'weapon' ? GUN_MAT : PK_MAT);
  if (type === 'weapon') m.scale.setScalar(1.6);
  mesh.add(m);
  const glow = new THREE.Mesh(glowGeo, new THREE.MeshBasicMaterial({ color: glowMats[type], transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.position.y = -.62; mesh.add(glow);
  mesh.position.set(x + (opts.static ? 0 : RR(-.4, .4)), groundY(x, z) + .7, z + (opts.static ? 0 : RR(-.4, .4)));
  scene.add(mesh);
  const p = { type, amount, weapon, mesh, item: m, life: opts.static ? Infinity : 40, respawn: opts.static ? 50 : 0, active: true, t: rand() * 6, home: { x, z } };
  pickups.push(p); return p;
}
function updatePickups(dt){
  for (let i = pickups.length - 1; i >= 0; i--){
    const p = pickups[i];
    if (!p.active){ p.cd -= dt; if (p.cd <= 0){ p.active = true; p.mesh.visible = true; } continue; }
    p.t += dt; p.life -= dt; p.item.rotation.y += dt * 2; p.item.position.y = Math.sin(p.t * 3) * .12;
    if (p.life <= 0){ scene.remove(p.mesh); pickups.splice(i, 1); continue; }
    if (player.dead) continue;
    const px = player.inCar ? player.car.x : player.pos.x, pz = player.inCar ? player.car.z : player.pos.z;
    const r = player.inCar ? 2.8 : 1.3;
    if (d2(px, pz, p.mesh.position.x, p.mesh.position.z) < r * r && (!player.inCar || p.type === 'cash' || p.type === 'health' || p.type === 'armor')) collect(p, i);
  }
}
function collect(p, i){
  const P = player;
  if (p.type === 'health' && P.hp >= 100) return;
  if (p.type === 'armor' && P.armor >= 100) return;
  if (p.type === 'cash'){ P.money += p.amount; notify(`+$${p.amount}`); sfx('cash'); popText(p.mesh.position.x, p.mesh.position.y + .6, p.mesh.position.z, `+$${p.amount}`); }
  else if (p.type === 'gren'){ if (P.grenades >= 9) return; P.grenades = Math.min(9, P.grenades + 2); notify('수류탄 +2'); sfx('pick'); }
  else if (p.type === 'health'){ P.hp = Math.min(100, P.hp + 50); notify('체력 회복'); sfx('pick'); }
  else if (p.type === 'armor'){ P.armor = Math.min(100, P.armor + 60); notify('방탄복 획득'); sfx('pick'); }
  else if (p.type === 'ammo'){ const k = P.cur, w = WEAPONS[k]; P.weapons[k].ammo += w.clip * 2; for (const o in P.weapons) if (o !== k) P.weapons[o].ammo += Math.ceil(WEAPONS[o].clip * .5); notify('탄약 보충'); sfx('pick'); }
  else if (p.type === 'weapon'){
    const w = WEAPONS[p.weapon];
    if (P.weapons[p.weapon]) P.weapons[p.weapon].ammo += w.clip * 3; else { P.weapons[p.weapon] = { clip: w.clip, ammo: w.start }; notify(`${w.name} 획득!`); }
    if (!P.inCar) swapWeapon(p.weapon); sfx('pick');
  }
  if (p.respawn){ p.active = false; p.cd = p.respawn; p.mesh.visible = false; }
  else { scene.remove(p.mesh); pickups.splice(i, 1); }
  updateHUD(true);
}
function placeStaticPickups(){
  const ctr = k => { const b = blocks.find(q => q.bi + ',' + q.bj === k); return [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, b]; };
  let [x, z] = ctr('3,3'); dropPickup('weapon', x + 3, z + 3, 0, 'smg', { static: true }); dropPickup('gren', x + 6, z + 6, 0, null, { static: true });
  [x, z] = ctr('12,3'); dropPickup('weapon', x + 3, z + 3, 0, 'shotgun', { static: true });
  [x, z] = ctr('3,11'); dropPickup('armor', x + 3, z + 3, 0, null, { static: true }); dropPickup('gren', x + 6, z + 3, 0, null, { static: true });
  [x, z] = ctr('12,10'); dropPickup('armor', x + 3, z + 3, 0, null, { static: true });
  [x, z] = ctr('7,7'); dropPickup('weapon', x + 3, z + 3, 0, 'bat', { static: true });
  [x, z] = ctr('5,13'); dropPickup('weapon', x + 3, z + 3, 0, 'smg', { static: true });
  const g6 = blocks.find(q => q.bi + ',' + q.bj === '12,13'); dropPickup('weapon', (g6.x0 + g6.x1) / 2, g6.z1 - 2, 0, 'rpg', { static: true });
  const top = blocks.find(q => q.bi + ',' + q.bj === '15,0'); dropPickup('weapon', top.x1 - 2.5, top.z0 + 2.5, 0, 'sniper', { static: true });
  const gb = blocks.find(q => q.bi + ',' + q.bj === '11,13'); dropPickup('weapon', gb.x0 + 2, (gb.z0 + gb.z1) / 2, 0, 'rifle', { static: true });
  dropPickup('health', -EDGE + 30, EDGE + 12, 0, null, { static: true }); dropPickup('cash', -EDGE + 60, EDGE + 20, 250, null, { static: true });
  dropPickup('health', POI.hosp.x - 4, POI.hosp.z, 0, null, { static: true });
  dropPickup('armor', POI.hosp.x + 4, POI.hosp.z, 0, null, { static: true });
  dropPickup('ammo', POI.garage.x + 6, blocks.find(q => q.bi + ',' + q.bj === GARAGE).z1 - 2, 0, null, { static: true });
}

// =================== 미션 ===================
const MS = { active: false, n: 0, cool: 7, type: null, stage: '', target: null, car: null, reward: 0, gx: 0, gz: 0 };
const marker = new THREE.Group();
// 표시 기둥은 카메라가 가까워지면 옅어진다. 그 안에 서 있어도 화면을 가리지 않는다
const nearFade = (m, k, a, b) => { m.material.transparent = true; m.onBeforeRender = (r, s, c) => { const e = m.matrixWorld.elements; m.material.opacity = k * clamp((Math.hypot(c.position.x - e[12], c.position.z - e[14]) - a) / (b - a), 0, 1); }; return m; };
{
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 70, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffb02e, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  beam.position.y = 35; marker.add(nearFade(beam, .22, 7, 18));
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.2, 4), new THREE.MeshBasicMaterial({ color: 0xffc04a, fog: false })); arrow.rotation.x = Math.PI; arrow.name = 'arrow'; marker.add(nearFade(arrow, 1, 5.5, 8));
  marker.visible = false; scene.add(marker);
}
function randomRoadSpot(minD, maxD, px, pz, curb){
  const g = gridAt(px, pz, Math.min(maxD, 160));
  if (!g || (rand() < .35 && hwNearest(px, pz).d < maxD)){
    for (let k = 0; k < 30; k++){ const i = 3 + Math.floor(rand() * (HW.n - 6)), p = HW.pts[i], dd = Math.hypot(p.x - px, p.z - pz); if (dd < minD || dd > maxD) continue;
      const s = rand() < .5 ? 1 : -1, q = hwLane(i, s, curb ? 11 : (rand() < .65 ? 6 : 2.3)); if (cars.some(c => d2(c.x, c.z, q.x, q.z) < 120) || (curb && surfY(q.x, q.z) < -.4)) continue;
      return { x: q.x, z: q.z, yaw: q.yaw, hw: { s, i }, ni: 0, nj: 0, d: 0, g: null }; }
    if (!g) return null;
  }
  const [ci, cj] = nearestNode(px, pz, g), rr = Math.ceil(maxD / CELL) + 1, n = g.N;
  for (let k = 0; k < 40; k++){
    const i = clamp(ci + Math.floor(RR(-rr, rr + 1)), 0, n), j = clamp(cj + Math.floor(RR(-rr, rr + 1)), 0, n), d = Math.floor(rand() * 4), [dx, dz] = DIRS[d];
    if (i + dx < 0 || i + dx > n || j + dz < 0 || j + dz > n) continue;
    const t = RR(.22, .78), [rx, rz] = rightOf(d, g), off = curb ? HR - 1.5 : LANE;
    const x = g.RX[i] + dx * CELL * t + rx * off, z = g.RZ[j] + dz * CELL * t + rz * off, dd = Math.hypot(x - px, z - pz);
    if (dd < minD || dd > maxD) continue;
    if (cars.some(c => d2(c.x, c.z, x, z) < 100)) continue;
    return { x, z, yaw: Math.atan2(dx, dz), ni: i + dx, nj: j + dz, d, g };
  }
  return null;
}
function startMission(){
  MS.n++; MS.active = true;
  const px = player.pos.x, pz = player.pos.z;
  let kind = ['escape', 'bounty', 'delivery', 'race', 'intercity', 'rampage', 'hwrace'][MS.n % 7];
  if ((kind === 'intercity' || kind === 'hwrace' || kind === 'rampage') && abroadAt(px, pz, 400)) kind = kind === 'rampage' ? 'bounty' : MS.n % 2 ? 'race' : 'delivery';   // 해외에선 우리나라 고속도로·도시 미션 대신
  if (kind === 'intercity') return startIntercity(); if (kind === 'rampage') return startRampage(); if (kind === 'hwrace') return startHwRace();
  if (kind === 'race') return startRace();
  if (kind === 'escape') return startEscape();
  if (kind === 'bounty'){
    MS.type = 'bounty'; MS.reward = 1200 + MS.n * 150;
    let pt = null; const nearB = blocks.filter(q => (q.type === 'city' || q.type === 'gang' || q.type === 'port' || q.type === 'sub') && Math.abs((q.x0 + q.x1) / 2 - px) < 560 && Math.abs((q.z0 + q.z1) / 2 - pz) < 560); for (let k = 0; k < 30 && !pt && nearB.length; k++){ const b = pick(nearB); const x = (b.x0 + b.x1) / 2, z = b.z1 - 2.2; const dd = Math.hypot(x - px, z - pz); if (dd > 140 && dd < 520) pt = { x, z }; }
    pt = pt || randomRoadSpot(160, 520, px, pz, true); if (!pt){ MS.active = false; MS.cool = 25; return; }
    const boss = spawnHuman('boss', pt.x, pt.z, { mission: true }); boss.home = { x: pt.x, z: pt.z }; MS.target = boss;
    for (let i = 0; i < 3; i++){ const g = spawnHuman('gang', pt.x + RR(-5, 5), pt.z + RR(-1.5, 1.5), { mission: true }); g.home = { x: g.group.position.x, z: g.group.position.z }; }
    showCenter('새 미션', '현상금: 바이퍼스 간부를 처치하세요', 'win', 3);
  } else {
    MS.type = 'delivery'; MS.stage = 'steal'; MS.reward = 900 + MS.n * 120;
    const s = randomRoadSpot(160, 520, px, pz, true) || randomRoadSpot(60, 650, px, pz, true); if (!s){ MS.active = false; MS.cool = 25; return; }   // 바다나 들판이라 길이 없으면 나중에
    const far = abroadAt(px, pz, 400) && (randomRoadSpot(220, 620, s.x, s.z, true) || randomRoadSpot(80, 700, s.x, s.z, true)); MS.dest = far ? '거래 장소' : '정비소';
    MS.car = createCar('sports', s.x, s.z, s.yaw, { paint: '#d4a017', special: true });
    const G = far || nearestGarage(s.x, s.z); MS.gx = G.x; MS.gz = G.z;
    showCenter('새 미션', `황금 스포츠카를 훔쳐 ${MS.dest}로 가져가세요`, 'win', 3);
  }
  sfx('mission');
}
function missionEvent(ev, obj){
  if (!MS.active) return;
  if (ev === 'kill' && MS.type === 'bounty' && obj === MS.target) missionDone();
  if (ev === 'enter' && MS.type === 'delivery' && obj === MS.car && MS.stage === 'steal'){ MS.stage = 'deliver'; notify(`${MS.dest}로 몰고 가세요. 차가 부서지지 않게 조심하세요`); addHeat(1, 1); }
}
function missionDone(){
  player.money += MS.reward; showCenter('미션 완료', `+$${MS.reward.toLocaleString()}`, 'win', 3.2); sfx('mission'); onEvent('mission');
  endMission();
}
function missionFail(msg){ showCenter('미션 실패', msg, 'dead', 3); sfx('fail'); endMission(); }
function endMission(){
  for (const h of humans) if (h.mission){ h.mission = null; }
  MS.active = false; MS.cool = 9; MS.target = null; marker.visible = false; raceRing.visible = false; MS.mx = undefined;
  if (MS.car){ MS.car.special = false; MS.car = null; }
  updateHUD(true);
}
function updateMission(dt){
  if (!MS.active){ MS.cool -= dt; if (MS.cool <= 0 && !player.dead && !ROOM.cur) startMission(); objText = ''; return; }
  if (MS.type === 'intercity') return updateIntercity(dt); if (MS.type === 'rampage') return updateRampage(dt);
  if (MS.type === 'race') return updateRace(dt);
  if (MS.type === 'escape') return updateEscape(dt);
  const { x: px, z: pz } = herePos();
  let mx, mz, txt;
  if (MS.type === 'bounty'){
    const b = MS.target; if (!b || b.dead){ missionDone(); return; }
    mx = b.group.position.x; mz = b.group.position.z; txt = `<b>현상금</b> 바이퍼스 간부 처치 · ${Math.round(Math.hypot(mx - px, mz - pz))}m · $${MS.reward}`;
    if (Math.hypot(mx - px, mz - pz) < 20 && !b.hostile) setHostile(b);
  } else {
    const c = MS.car; if (!c || c.dead || !cars.includes(c)){ missionFail('황금 스포츠카가 부서졌어요'); return; }
    if (MS.stage === 'steal' || player.car !== c){ if (MS.stage === 'deliver' && player.car !== c) MS.stage = 'steal'; mx = c.x; mz = c.z; txt = `<b>차량 배달</b> 황금 스포츠카 훔치기 · ${Math.round(Math.hypot(mx - px, mz - pz))}m`; }
    else { mx = MS.gx; mz = MS.gz; const dd = Math.hypot(mx - px, mz - pz); txt = `<b>차량 배달</b> ${MS.dest}로 가져가기 · ${Math.round(dd)}m · 차 상태 ${Math.round(c.hp / c.maxHp * 100)}%`;
      if (dd < 7 && Math.abs(c.vF) < 6){ const bonus = Math.round(MS.reward * (c.hp / c.maxHp - 1) * .5); MS.reward += bonus; playerExitCar(false); removeCar(c); MS.car = null; missionDone(); return; } }
  }
  objText = txt;
  marker.visible = true; marker.position.set(mx, groundY(mx, mz), mz);
  const ar = marker.getObjectByName('arrow'); ar.position.y = (MS.type === 'bounty' ? 3 : 2.8) + Math.sin(performance.now() * .004) * .3; ar.rotation.y += dt * 2;
  MS.mx = mx; MS.mz = mz;
}
let objText = '';

// =================== 스폰 관리 ===================
function deployCops(c){
  const lx = Math.cos(c.yaw), lz = -Math.sin(c.yaw);
  for (let i = 0; i < c.occupants; i++){ const s = i % 2 ? -1 : 1, back = Math.floor(i / 2) * 1.2; const cop = spawnHuman('cop', c.x + lx * s * (c.t.W / 2 + .8) - Math.sin(c.yaw) * back, c.z + lz * s * (c.t.W / 2 + .8) - Math.cos(c.yaw) * back, { route: false, swat: c.type === 'swat' }); setHostile(cop); }
  c.occupants = 0; c.ai = null; c.siren = true;
}
let spawnT = 0;
function updateSpawner(dt){
  spawnT -= dt; if (spawnT > 0) return; spawnT = .5;
  const px = player.inCar ? player.car.x : player.pos.x, pz = player.inCar ? player.car.z : player.pos.z;
  for (let i = humans.length - 1; i >= 0; i--){ const h = humans[i]; if (h.mission) continue; const p = h.group.position, dd = Math.hypot(p.x - px, p.z - pz);
    if ((h.dead && (h.deadT > 35 || dd > 80)) || (!h.dead && dd > (h.hostile ? 190 : 135))) removeHuman(h); }
  let civ = 0, cop = 0, copH = 0; const gangN = {};
  for (const h of humans){ if (h.dead) continue; if (h.kind === 'civ') civ++; if (h.kind === 'cop'){ cop++; if (h.hostile) copH++; } if (h.kind === 'gang' && h.homeKey) gangN[h.homeKey] = (gangN[h.homeKey] || 0) + 1; }
  if (civ < (LOW ? 15 : 34) * PED_K()) for (let k = 0; k < 2; k++){ const pt = sidewalkPoint(34, 90, px, pz); if (pt){ const h = spawnHuman('civ', pt.x, pt.z, { route: false }); h.route = { b: pt.b, c: pt.c, pb: null, pc: -1 }; } }
  for (const key of GANG){ const b = blocks.find(q => q.bi + ',' + q.bj === key), cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, dd = Math.hypot(cx - px, cz - pz);
    if (dd < 150 && (gangN[key] || 0) < 3){ const side = Math.floor(rand() * 4), t = RR(.2, .8);
      const x = side < 2 ? lerp(b.x0 + 2, b.x1 - 2, t) : side === 2 ? b.x0 + 2 : b.x1 - 2, z = side < 2 ? (side ? b.z1 - 2 : b.z0 + 2) : lerp(b.z0 + 2, b.z1 - 2, t);
      if (Math.hypot(x - px, z - pz) > 30){ const g = spawnHuman('gang', x, z); g.homeKey = key; g.home = { x, z }; } } }
  const footT = [2, 3, 4, 5, 6, 7][W.stars] + (W.stars ? Math.min(LOW ? 1 : 2, heatX()) : 0);
  if (cop < footT){ const pt = sidewalkPoint(W.stars ? 45 : 60, W.stars ? 85 : 120, px, pz); if (pt){ const h = spawnHuman('cop', pt.x, pt.z, { route: false }); h.route = { b: pt.b, c: pt.c, pb: null, pc: -1 }; if (W.stars) setHostile(h); } }
  let traffic = 0, chase = 0, parked = 0;
  for (const c of cars){ if (c.ai && c.ai.mode === 'traffic') traffic++; else if (c.ai && c.ai.mode === 'chase') chase++; else if (!c.driver && !c.dead && Math.hypot(c.x - px, c.z - pz) < 140) parked++; }
  if (traffic < (LOW ? 11 : 21) * TRAFFIC_K()){ const s = randomRoadSpot(70, 160, px, pz); if (s){ const r = rand(); let type = r < .06 ? 'police' : r < .18 ? 'taxi' : r < .3 ? 'suv' : r < .38 ? 'van' : r < .44 ? 'sports' : r < .5 ? 'pickup' : r < .55 ? 'muscle' : r < .57 ? 'super' : r < .65 ? 'bike' : 'sedan';
    type = upTrafficType(type, s); const c = createCar(type, s.x, s.z, s.yaw, { occupants: type === 'police' ? 2 : 1 }); startAIFromSpot(c, s); c.vF = 8; c.vx = Math.sin(s.yaw) * 8; c.vz = Math.cos(s.yaw) * 8; } }
  if (parked < 6){ const s = randomRoadSpot(50, 130, px, pz, true); if (s){ const r = rand(); createCar(r < .18 ? 'suv' : r < .28 ? 'sports' : r < .36 ? 'van' : r < .45 ? 'pickup' : r < .53 ? 'muscle' : r < .57 ? 'super' : r < .66 ? 'bike' : cmpRoll(s), s.x, s.z, s.yaw); } }
  const chaseT = [0, 1, 2, 3, 3, 4][W.stars];
  if (chase < chaseT){ const s = randomRoadSpot(80, 140, px, pz); if (s){ const swatN = cars.filter(c => c.type === 'swat' && c.ai).length, sw = W.stars >= 4 && swatN < W.stars - 3;
    const c = createCar(sw ? 'swat' : 'police', s.x, s.z, s.yaw, { occupants: sw ? 4 : 2 }); c.ai = { mode: 'chase', stuck: 0, rev: 0 }; c.siren = true; if (sw) notify('경찰 무전: 특공대 투입'); } }
  if (W.stars >= 4 && !SEE.noHeli && !helis.some(h => !h.dead)) spawnHeli();
  for (let i = cars.length - 1; i >= 0; i--){ const c = cars[i]; if (c === player.car || c === MS.car || (c.story && !c.dead)) continue; const dd = Math.hypot(c.x - px, c.z - pz);
    if (!c.remote && ((c.dead && (dd > 260 || (dd > 90 && c.deadT > 180))) || (!c.everPlayer && dd > 230) || dd > 380 || (c.ai && c.ai.mode === 'chase' && W.stars === 0 && dd > 70))) removeCar(c); }
}
function initialPopulation(){
  const px = player.pos.x, pz = player.pos.z;
  for (let k = 0; k < 26; k++){ const s = randomRoadSpot(12, 420, px, pz, true); if (s) createCar(pick(['sedan', 'sedan', 'suv', 'sports', 'van', 'taxi']), s.x, s.z, s.yaw); }
  for (let k = 0; k < (LOW ? 7 : 11); k++){ const s = randomRoadSpot(25, 150, px, pz); if (s){ const c = createCar(pick(['sedan', 'sedan', 'suv', 'taxi', 'van']), s.x, s.z, s.yaw, { occupants: 1 }); startAIFromSpot(c, s); } }
  for (let k = 0; k < (LOW ? 12 : 20); k++){ const pt = sidewalkPoint(4, 90, px, pz); if (pt){ const h = spawnHuman('civ', pt.x, pt.z, { route: false }); h.route = { b: pt.b, c: pt.c, pb: null, pc: -1 }; } }
}

// ---------- 차량 전체 갱신 ----------
function updateCars(dt, t){
  for (const c of cars){
    const dd = Math.hypot(c.x - camera.position.x, c.z - camera.position.z);
    c.group.visible = dd < (LOW ? 190 : 250);
    if (c.driver === 'player' || c.remote){ }
    else if (c.held){ }
    else if (c.rope){ ropeStep(c, dt); }
    else if (c.ai && !c.dead){ if (c.ai.mode === 'traffic') trafficAI(c, dt); else if (c.ai.mode === 'ghost') ghostAI(c, dt); else chaseAI(c, dt); carHitsHumans(c); }
    else if (Math.abs(c.vx) + Math.abs(c.vz) > .05 || c.dead || c.air){ carPhysics(c, dt, 0, 0, true); carHitsHumans(c); }
    c.brake.visible = !c.dead && !!(c.braking || (c.ai && Math.abs(c.vF) < .5));
    c.drv.visible = !c.dead && dd < 90 && (c.driver === 'player' || !!c.ai || c.occupants > 0) && !((c.t.open || c.seated) && (c.driver === 'player' || c.remote)) && !(c.seated && c.driver === 'player');
    c.head.visible = !c.dead && ENV.nightish > .03 && c.group.visible && dd < 140 && !!(c.driver === 'player' || c.ai || c.remote) && !c.t.boat && !c.wet && !noLamp(c);
    if (c.bars){ const on = c.siren || (c.ai && c.ai.mode === 'chase'); const ph = Math.floor(t * 7) % 2; c.bars[0].material = on && ph ? BAR_R : BAR_OFF; c.bars[1].material = on && !ph ? BAR_B : BAR_OFF; }
    if (!c.dead){
      const hpR = c.hp / c.maxHp;
      if (hpR < .4 && dd < 120 && rand() < (hpR < .2 ? .5 : .2)) FXN.emit(c.x + Math.sin(c.yaw) * c.t.L * .35, c.y + c.t.h1, c.z + Math.cos(c.yaw) * c.t.L * .35, RR(-.4, .4), RR(1.5, 2.5), RR(-.4, .4), RR(1, 2), .6, 2.4, hpR < .2 ? C_SMOKE : C_WSMOKE, .55, -.5, 1);
      if (c.fireT > 0){ c.fireT -= dt; if (dd < 150 && rand() < dt * 48) FXA.emit(c.x + Math.sin(c.yaw) * c.t.L * .32 + RR(-.45, .45), c.y + c.t.h1 - .05, c.z + Math.cos(c.yaw) * c.t.L * .32 + RR(-.45, .45), c.vx * .5 + RR(-.3, .3), RR(1.8, 3.6), c.vz * .5 + RR(-.3, .3), RR(.35, .7), RR(.6, 1), .25, C_FIRE, 1, -1, 1);
        if (c.fireT <= 0) explodeCar(c, c.lastHit); }
    } else { c.deadT += dt; if (c.deadT < 14 && dd < 170){ if (rand() < dt * 12) FXN.emit(c.x + RR(-.6, .6), c.y + 1.2, c.z + RR(-.6, .6), RR(-.4, .4), RR(2, 3.2), RR(-.4, .4), RR(2.2, 3.8), .9, 4, C_SMOKE, .8, -.3, .8); if (c.deadT < 9 && rand() < dt * 34 && !c.wet && !c.t.boat){ const a = rand() * 6.283, q = RR(.2, 1.5); FXA.emit(c.x + Math.sin(a) * q, c.y + RR(.3, 1), c.z + Math.cos(a) * q, RR(-.2, .2), RR(1.4, 3.4), RR(-.2, .2), RR(.4, .9), RR(.6, 1.2) * (1 - c.deadT / 14), .2, C_FIRE, 1, -1, .8); } } }
  }
  // 차끼리 충돌
  for (let i = 0; i < cars.length; i++){ const a = cars[i];
    for (let j = i + 1; j < cars.length; j++){ const b = cars[j]; if (Math.abs(a.x - b.x) > 7 || Math.abs(a.z - b.z) > 7 || (a.remote && b.remote) || Math.abs(a.y - b.y) > 2.5 || a.held || b.held || a.towBy === b || b.towBy === a) continue;
      const ma = massOf(a), mb = massOf(b), wa = a.remote ? 0 : b.remote ? 2 : 2 * mb / (ma + mb), wb = b.remote ? 0 : a.remote ? 2 : 2 * ma / (ma + mb);   // 무거운 차가 가벼운 차를 민다
      for (const oa of [-.28, .28]) for (const ob of [-.28, .28]){
        const ax = a.x + Math.sin(a.yaw) * a.t.L * oa, az = a.z + Math.cos(a.yaw) * a.t.L * oa, bx = b.x + Math.sin(b.yaw) * b.t.L * ob, bz = b.z + Math.cos(b.yaw) * b.t.L * ob;
        const ra = a.t.W * .58, rb = b.t.W * .58, dx = bx - ax, dz = bz - az, dd = Math.hypot(dx, dz);
        if (dd < ra + rb && dd > 1e-4){ const nx = dx / dd, nz = dz / dd, pen = (ra + rb - dd) / 2;
          a.x -= nx * pen * wa; a.z -= nz * pen * wa; b.x += nx * pen * wb; b.z += nz * pen * wb;
          const vrel = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
          if (vrel < 0){ const jv = -1.3 * vrel / 2; a.vx -= nx * jv * wa; a.vz -= nz * jv * wa; b.vx += nx * jv * wb; b.vz += nz * jv * wb;
            if (-vrel > 4){ const dmg = (-vrel - 3) * 3; carDamage(a, dmg * Math.min(1.6, wa), b.driver === 'player' ? 'player' : null); carDamage(b, dmg * Math.min(1.6, wb), a.driver === 'player' ? 'player' : null); carBump(a, b, -vrel);
              if ((a.driver === 'player' || b.driver === 'player')){ sfx('crash', a.x, a.z, clamp(-vrel / 15, .3, 1)); shake = Math.max(shake, clamp(-vrel / 30, .1, .5));
                const o = a.driver === 'player' ? b : a; if (o.police && o.occupants > 0) offence(.8, 1, '경찰차를 박다니요.'); if (o.ai && o.ai.mode === 'traffic') o.ai.fast = 5; } } }
          syncCar(a); syncCar(b); } } } }
}
