// =================== 추가 콘텐츠: 오토바이 운전자·도난 경보·편의점·옷가게·택시·비둘기·소리 ===================
// ---------- 오토바이 운전자(NPC) ----------
function attachRider(c){
  const r = Object.assign(createHumanModel(randomOutfit('civ')), { anim: newAnim(), vx: 0, vz: 0, seed: rand() * 9 });
  r.anim.ride = true; animHuman(r, .016);
  r.group.position.set(0, -.04 + (c.t.ry || 0), -(c.t.rz ?? .18)); r.anim.stand = c.t.stand ? 1 : 0; r.anim.saddle = c.t.animal ? 1 : 0; c.chassis.add(r.group); r.group.visible = false; c.rider = r;
}
// ---------- 차 도난 경보 ----------
const alarms = [];
function startAlarm(c){ c.alarmT = 6; c.alarmBeep = 0; alarms.push(c); notify('차 도난 경보가 울려요!', 2); if (copsNear(c, 45)) addHeat(1, 1); }
function updateAlarms(dt){
  for (let i = alarms.length - 1; i >= 0; i--){ const c = alarms[i]; c.alarmT -= dt; c.alarmBeep -= dt;
    if (c.alarmBeep <= 0){ c.alarmBeep = .45; sfx('horn', c.x, c.z, .8); c.lights.visible = !c.lights.visible; scareAround(c.x, c.z, 15); }
    if (c.alarmT <= 0 || c.dead){ c.lights.visible = !c.dead; alarms.splice(i, 1); } }
}
// ---------- 편의점 털기 ----------
const STORES = [];
function storesInit(){
  const r = mulberry32(2424), cands = blocks.filter(b => b.type === 'city' && b.bld.length && Math.hypot((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2) > 90).sort(() => r() - .5).slice(0, 12);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x3cff9a, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false });
  const ringGeo = new THREE.RingGeometry(1.1, 1.45, 28).rotateX(-Math.PI / 2), signMat = new THREE.MeshBasicMaterial({ map: signTex('24시 편의점', '#0f7a3c', '#ffffff') });
  for (const b of cands){
    const B = b.bld[0], x = clamp((B.x0 + B.x1) / 2 + (r() - .5) * 6, B.x0 + 2, B.x1 - 2), z = B.z1 + 1.6;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.6), signMat); sign.position.set(x, 3.55, B.z1 + .07); scene.add(sign);
    const ring = new THREE.Mesh(ringGeo, ringMat); ring.position.set(x, .2, z); scene.add(ring);
    STORES.push({ x, z, cd: 0, t: 0, ring });
  }
}
function updateStores(dt){
  const P = player, w = curW();
  for (const s of STORES){ s.cd -= dt; s.ring.visible = s.cd <= 0;
    if (s.cd > 0 || P.inCar || P.dead){ s.t = 0; continue; }
    const d = Math.hypot(P.pos.x - s.x, P.pos.z - s.z);
    if (d > 3.2){ s.t = 0; continue; }
    if (!w || w.melee || P.anim.aim < .5){ if (d < 2.2) hintNow(IS_TOUCH ? '조준하면 계산대를 털 수 있어요' : '<kbd>오른쪽 클릭</kbd> 총을 겨눠 계산대 털기'); s.t = 0; continue; }
    s.t += dt; hintNow(`계산대 터는 중… ${Math.max(0, 3 - s.t).toFixed(1)}초`);
    if (s.t > 3){ s.t = 0; s.cd = 240; const cash = Math.round(RR(250, 750)); P.money += cash; addHeat(4.5, 2); sfx('cash'); popText(s.x, 2.2, s.z, `+$${cash}`); notify(`편의점을 털었어요! +$${cash}`); scareAround(s.x, s.z, 30); updateHUD(true); }
  }
}
// ---------- 옷가게 ----------
const CLOTHES_KEY = '8,5';
const OUTFITS = [
  { n: '가죽 재킷', top: '#5b3a22', tee: '#f4f1ea', pants: '#2f4a6d', shoes: '#f2f2f2' },
  { n: '검은 정장', top: '#1d1d22', tee: '#f2f2f2', tie: '#a3201c', pants: '#1d1d22', shoes: '#111111' },
  { n: '빨간 후드', top: '#b8261b', pants: '#1f1f24', shoes: '#eeeeee', hairStyle: 'hood' },
  { n: '하와이안 셔츠', top: '#1abc9c', sleeve: 'short', pants: '#c2b280', shoes: '#6b3e26', shorts: true },
  { n: '운동복', top: '#3aa0ff', sleeve: 'tank', pants: '#1f1f24', shoes: '#ff6f91', shorts: true },
  { n: '흰 셔츠·청바지', top: '#f5f0e1', sleeve: 'short', pants: '#2b3a55', shoes: '#1a1a1a' },
  { n: '군청 코트', top: '#1f3557', tee: '#d9d4c7', pants: '#3a3f4a', shoes: '#3b2a1a', glasses: true },
  { n: '노란 바람막이', top: '#e0b020', pants: '#40404a', shoes: '#2d2d2d', cap: '#222222' },
];
let CLOTHES = null;
function clothesInit(){
  const b = blocks.find(k => k.bi + ',' + k.bj === CLOTHES_KEY) || blocks.find(k => k.type === 'city'), B = b.bld[0];
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(10, 3), new THREE.MeshBasicMaterial({ map: signTex('옷가게 · 패션', '#3a1446', '#ffd1f0') }));
  sign.position.set((B.x0 + B.x1) / 2, 6.5, B.z1 + .1); scene.add(sign);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1.25, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff7ad9, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
  CLOTHES = { x: (B.x0 + B.x1) / 2, z: b.z1 - 2 }; ring.position.set(CLOTHES.x, .2, CLOTHES.z); scene.add(ring); POI.clothes = CLOTHES;
}
const nearClothes = () => CLOTHES && !player.inCar && !player.dead && player.pos.y < 3 && Math.hypot(player.pos.x - CLOTHES.x, player.pos.z - CLOTHES.z) < 2.4;
function wearOutfit(o){
  const base = { skin: '#d9a066', top: '#5b3a22', sleeve: 'long', pants: '#2f4a6d', shoes: '#f2f2f2', hair: '#1b1410', hairStyle: 'short' };
  const full = { ...base, ...o }; delete full.n; full.key = 'player:' + JSON.stringify(full);
  let geo = GEO_CACHE.get(full.key); if (!geo){ geo = makeHumanGeo(full); GEO_CACHE.set(full.key, geo); }
  player.mesh.geometry = geo; player.outfitSel = o.n; netOutfit(o);
}
const uiSwatch = c => { const i = uiEl('i', 'sw'); i.style.background = c; return i; };
function renderClothes(){
  const P = player; $('shopTitle').textContent = '옷가게'; $('shopMoney').textContent = uiMoney();
  const L = $('shopList'); L.innerHTML = '';
  OUTFITS.forEach(o => { const b = document.createElement('button'), left = document.createElement('div'), nm = document.createElement('b'), ds = document.createElement('span'), pr = document.createElement('em');
    const on = P.outfitSel === o.n; nm.textContent = o.n; ds.textContent = on ? '입고 있음' : '바로 갈아입기'; pr.textContent = on ? '✓' : '$150'; left.append(nm, ds); b.append(left, pr);
    nm.prepend(uiSwatch(o.top)); b.disabled = on || P.money < 150;
    b.addEventListener('click', () => { if (P.money < 150) return; P.money -= 150; wearOutfit(o); sfx('pick'); notify(`${J(o.n, '으로')} 갈아입었어요`); if (W.stars > 0 && !copsNear(P.pos, 40)){ clearWanted(true); notify('옷을 바꿔 경찰이 못 알아봐요'); } renderClothes(); updateHUD(true); saveLocal(); });
    L.append(b); });
}
// ---------- 택시 일 ----------
const TX = { active: false, stage: '', ped: null, tx: undefined, tz: undefined, wait: 3, timeLeft: 0, dist: 0, told: false };
function taxiCancel(msg){ if (TX.ped && !TX.ped.dead){ TX.ped.state = 'walk'; TX.ped.taxiWait = false; assignRoute(TX.ped); } TX.active = false; TX.ped = null; TX.tx = TX.tz = undefined; TX.wait = 5; if (msg) notify(msg); if (!MS.active) marker.visible = false; }
function updateTaxi(dt){
  const P = player, inTaxi = P.inCar && P.car.type === 'taxi' && !P.car.dead;
  if (!inTaxi){ if (TX.active) taxiCancel('택시에서 내려 손님을 놓쳤어요'); TX.told = false; return; }
  if (!TX.told){ TX.told = true; notify('택시 일 시작: 지도의 붉은 길을 따라 손님을 태우세요', 4); }
  const c = P.car;
  if (!TX.active){ TX.wait -= dt; if (TX.wait > 0) return;
    const pt = sidewalkPoint(45, 110, c.x, c.z); if (!pt) return;
    const h = spawnHuman('civ', pt.x, pt.z, { route: false }); h.state = 'taxiwait'; h.taxiWait = true; h.anim.hold = 'phone'; h.mission = 'taxi';
    TX.active = true; TX.stage = 'find'; TX.ped = h; TX.tx = pt.x; TX.tz = pt.z; sfx('star'); return; }
  if (TX.stage === 'find'){
    const h = TX.ped; if (!h || h.dead || !humans.includes(h)){ taxiCancel('손님이 사라졌어요'); return; }
    TX.tx = h.group.position.x; TX.tz = h.group.position.z;
    const d = Math.hypot(c.x - TX.tx, c.z - TX.tz);
    objText = `<b>택시</b> 손님에게 가기 · ${Math.round(d)}m`;
    if (d < 9 && Math.abs(c.vF) < 2.2){ removeHuman(h); TX.ped = null; sfx('door');
      const s = (rand() < .22 && intercitySpot(c.x, c.z)) || randomRoadSpot(250, 750, c.x, c.z, true) || randomRoadSpot(120, 900, c.x, c.z, true); TX.tx = s.x; TX.tz = s.z;
      TX.dist = Math.hypot(s.x - c.x, s.z - c.z); TX.timeLeft = Math.round(TX.dist / 11 + 25); TX.stage = 'ride'; notify('손님이 탔어요. 목적지로 가세요'); }
  } else {
    TX.timeLeft -= dt; const d = Math.hypot(c.x - TX.tx, c.z - TX.tz);
    objText = `<b>택시</b> 목적지까지 ${Math.round(d)}m · 남은 시간 ${Math.max(0, Math.ceil(TX.timeLeft))}초`;
    if (d < 9 && Math.abs(c.vF) < 3){ const fare = Math.round(40 + TX.dist * .9 + Math.max(0, TX.timeLeft) * 4); P.money += fare; sfx('cash'); popText(c.x, 2.5, c.z, `+$${fare}`); notify(`요금 $${fare} 받음`); stats.earned += 0; TX.active = false; TX.tx = TX.tz = undefined; TX.wait = 4; marker.visible = false; updateHUD(true); return; }
    if (TX.timeLeft <= 0){ taxiCancel('너무 늦어서 손님이 화를 내며 내렸어요'); return; }
  }
  marker.visible = true; marker.position.set(TX.tx, groundY(TX.tx, TX.tz), TX.tz);
}
// ---------- 비둘기 떼 ----------
const PG = { birds: [], t: 0 };
const PG_GEO = (() => { const gnd = new GeoBuilder(), fly = new GeoBuilder(), body = col(0x7d8590), head = col(0x55606e), wing = col(0x9aa2ab);
  for (const g of [gnd, fly]){ g.add(sphG(1, 8, 6), M4(0, .12, 0, 0, 0, 0, .08, .075, .14), body); g.add(sphG(.045, 6, 5), M4(0, .2, .1), head); g.add(coneG(.012, .035, 4), M4(0, .195, .15, Math.PI / 2), col(0xd8a040)); g.add(boxG(.08, .015, .08), M4(0, .12, -.15), body); }
  fly.add(boxG(.32, .015, .12), M4(.18, .14, 0, 0, 0, .25), wing); fly.add(boxG(.32, .015, .12), M4(-.18, .14, 0, 0, 0, -.25), wing);
  return { gnd: gnd.build(), fly: fly.build() }; })();
const pgMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 });
const pgG = new THREE.InstancedMesh(PG_GEO.gnd, pgMat, 64), pgF = new THREE.InstancedMesh(PG_GEO.fly, pgMat, 64);
pgG.count = pgF.count = 0; pgG.frustumCulled = pgF.frustumCulled = false; pgG.castShadow = true; scene.add(pgG, pgF);
function scarePigeons(x, z, r){ for (const b of PG.birds) if (b.st === 'gnd' && d2(b.x, b.z, x, z) < r * r){ b.st = 'fly'; const a = Math.atan2(b.x - x, b.z - z) + RR(-.6, .6); b.vx = Math.sin(a) * RR(5, 8); b.vz = Math.cos(a) * RR(5, 8); b.vy = RR(2.5, 4); b.t = 0; } }
function updatePigeons(dt){
  const P = player, px = P.inCar ? P.car.x : P.pos.x, pz = P.inCar ? P.car.z : P.pos.z;
  PG.t -= dt;
  if (PG.t <= 0){ PG.t = 3; PG.birds = PG.birds.filter(b => !(b.st === 'fly' && b.t > 8) && d2(b.x, b.z, px, pz) < 130 * 130);
    if (PG.birds.length < 40){ const pt = sidewalkPoint(25, 75, px, pz); if (pt) for (let k = 0, n = 5 + Math.floor(rand() * 5); k < n; k++){ const x = pt.x + RR(-2.5, 2.5), z = pt.z + RR(-2.5, 2.5); PG.birds.push({ x, z, y: groundY(x, z), yaw: rand() * 6.3, st: 'gnd', t: 0, ph: rand() * 6, vx: 0, vy: 0, vz: 0 }); } } }
  let gi = 0, fi = 0; const near = P.inCar ? 10 : 4.5;
  for (const b of PG.birds){
    b.t += dt; b.ph += dt;
    if (b.st === 'gnd'){ if (d2(b.x, b.z, px, pz) < near * near) scarePigeons(px, pz, near + 3);
      if (rand() < dt * .5) b.yaw += RR(-1.5, 1.5); if (rand() < dt * .4){ b.x += Math.sin(b.yaw) * .25; b.z += Math.cos(b.yaw) * .25; } }
    else { b.vy = Math.min(b.vy + dt * 2, 5); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.yaw = Math.atan2(b.vx, b.vz); }
    if (gi >= 64 || fi >= 64) continue;
    const peck = b.st === 'gnd' ? Math.max(0, Math.sin(b.ph * 5)) * .5 : 0;
    _q1.setFromEuler(new THREE.Euler(peck, b.yaw, b.st === 'fly' ? Math.sin(b.ph * 22) * .35 : 0, 'YXZ'));
    _m1.compose(_v1.set(b.x, b.y, b.z), _q1, _v2.set(1, 1, 1));
    if (b.st === 'gnd') pgG.setMatrixAt(gi++, _m1); else pgF.setMatrixAt(fi++, _m1);
  }
  pgG.count = gi; pgF.count = fi; pgG.instanceMatrix.needsUpdate = pgF.instanceMatrix.needsUpdate = true;
}
// ---------- 시민 연출: 통화·우산·벤치 ----------
function decorateCiv(h){ if (h.jog) return; if (rand() < .15){ h.phone = true; h.anim.hold = 'phone'; } }
let civT = 0;
function updateCivLife(dt){
  civT -= dt; if (civT > 0) return; civT = .8;
  const raining = ENV.rain > .45, px = player.pos.x, pz = player.pos.z;
  for (const h of humans){ if (h.kind !== 'civ' || h.dead) continue;
    if (h.anim.sit && h.state !== 'sit'){ h.anim.sit = false; }
    if (h.state === 'flee' || h.state === 'handsup'){ if (h.anim.hold === 'phone' || h.anim.hold === 'umbrella') h.anim.hold = null; continue; }
    if (h.state === 'walk' && !h.jog){ if (raining && !h.phone && h.anim.hold !== 'umbrella' && h.seed % 1 < .8) h.anim.hold = 'umbrella'; else if (!raining && h.anim.hold === 'umbrella') h.anim.hold = h.phone ? 'phone' : null; } }
  const B = CITY.benches || [];
  for (const b of B) if (b.occ && (b.occ.dead || b.occ.state !== 'sit' || !humans.includes(b.occ))) b.occ = null;
  if (raining) return;
  let n = 0; for (const b of B) if (b.occ) n++;
  const nearB = B.filter(b => !b.occ && Math.abs(b.x - px) < 90 && Math.abs(b.z - pz) < 90);
  if (n < 5 && nearB.length){ for (let k = 0; k < 6; k++){ const b = nearB[Math.floor(rand() * nearB.length)]; if (!b || b.occ) continue; const dd = Math.hypot(b.x - px, b.z - pz); if (dd < 25 || dd > 90) continue;
    const h = spawnHuman('civ', b.x + Math.sin(b.yaw) * .2, b.z + Math.cos(b.yaw) * .2, { route: false, yaw: b.yaw }); h.state = 'sit'; h.anim.sit = true; h.anim.hold = null; h.phone = false; b.occ = h; break; } }
}
// ---------- 발소리·주변 소리 ----------
let lastStep = 0, amb = null;
function updateSounds(dt){
  const P = player;
  if (!P.inCar && !P.dead && P.onGround && Math.hypot(P.vx, P.vz) > 1){ const st = Math.floor(P.anim.phase / Math.PI); if (st !== lastStep){ lastStep = st; sfx('step', P.pos.x, P.pos.z, Math.hypot(P.vx, P.vz) > 5 ? 1 : .6); } }
  if (!AU.ctx || AU.muted) return;
  const ctx = AU.ctx;
  if (!amb){ amb = {}; const mk = (type, f, q) => { const s = ctx.createBufferSource(); s.buffer = AU.noise; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(AU.out); s.start(0, rand()); return g; };
    amb.waves = mk('lowpass', 420, .5); amb.city = mk('bandpass', 650, .6); }
  const px = P.inCar ? P.car.x : P.pos.x, pz = P.inCar ? P.car.z : P.pos.z, shore = shoreDist(px, pz);
  const t = ctx.currentTime, wv = clamp(1 - shore / 90, 0, 1) * (.1 + .05 * Math.sin(t * .6)), r0 = Math.min(Math.hypot(px, pz), Math.hypot(px - GB.cx, pz - GB.cz) * 1.15);
  amb.waves.gain.setTargetAtTime(paused ? 0 : wv, t, .3);
  amb.city.gain.setTargetAtTime(paused ? 0 : clamp(1 - r0 / 450, 0, 1) * .045 * (1 - ENV.night * .6), t, .5);
  if (paused) return;
  const gg = gridAt(px, pz), blk = gg ? gg.blockAt(gg.bix(px), gg.biz(pz)) : null, green = !gg ? 1 : blk && (blk.type === 'park' || blk.type === 'sub') ? 1 : .25;
  if (ENV.rain < .3 && rand() < dt * 1.4 * green * (ENV.day + ENV.dusk * .6)){ const f = RR(2400, 4200); tone(f, f * RR(.7, 1.3), .09, .035, 'sine'); tone(f * 1.1, f * .9, .07, .03, 'sine', .11); }
  if (ENV.rain < .3 && ENV.night > .5 && rand() < dt * 2.5 * green){ for (let k = 0; k < 3; k++) tone(4400, 4400, .035, .018, 'square', k * .07); }
}
// ---------- 치트 코드 ----------
function applyCheat(code){
  const P = player, c = code.replace(/\s/g, '');
  const map = {
    '돈벼락': () => { P.money += 10000; return '+$10,000'; },
    '무기고': () => { for (const k of WORDER) if (!WEAPONS[k].melee && !WEAPONS[k].snow) P.weapons[k] = { clip: WEAPONS[k].clip, ammo: WEAPONS[k].start * 2 }; P.weapons.bat = { clip: 0, ammo: 0 }; P.grenades = 9; return '모든 무기 지급'; },
    '경찰휴무': () => { clearWanted(true); return '수배 해제'; },
    '불사신': () => { P.hp = 100; P.armor = 100; return '체력·방탄복 가득'; },
    '슈퍼카': () => { const cc = createCar('super', P.pos.x + Math.sin(P.yaw) * 5, P.pos.z + Math.cos(P.yaw) * 5, P.yaw); cc.everPlayer = true; return '슈퍼카 소환'; },
    '오토바이': () => { const cc = createCar('bike', P.pos.x + Math.sin(P.yaw) * 4, P.pos.z + Math.cos(P.yaw) * 4, P.yaw); cc.everPlayer = true; return '오토바이 소환'; },
    '비와라': () => { ENV.raining = true; ENV.wT = 200; return '비'; }, '해떠라': () => { ENV.raining = false; ENV.wT = 200; return '맑음'; },
    '한밤': () => { ENV.tod = 23; return '밤'; }, '한낮': () => { ENV.tod = 12; return '낮'; },
  };
  const f = map[c]; if (!f) return '없는 코드예요';
  const r = f(); updateHUD(true); return '치트 적용: ' + r;
}
// ---------- 묶음 ----------
function updateMore(dt){ updateWorld3(dt); updateAlarms(dt); updateStores(dt); updateTaxi(dt); updatePigeons(dt); updateCivLife(dt); updateSounds(dt);
  for (const c of cars) if (c.t.open && c.remote && !c.rider) attachRider(c); else if (c.rider) c.rider.group.visible = !!(c.ai || c.remote) && !c.dead && c.group.visible; }
function moreInit(d){ storesInit(); clothesInit(); if (d && d.of){ const o = OUTFITS.find(x => x.n === d.of); if (o) wearOutfit(o); } }
function moreSnap(){ return { of: player.outfitSel || null }; }
