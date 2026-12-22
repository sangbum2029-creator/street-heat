// =================== 전투기 · 군인 · 대통령 · 내 부하 · 나의 전초기지 · 집 안 · 넓은 바다 ===================
// ---------- 옷차림 ----------
const LOOK_NEXT36 = { k: null };
const LOOKS36 = {
  army: () => ({ skin: pick(SKIN), top: '#4b5a33', sleeve: 'long', pants: '#3f4a2b', shoes: '#2a2218', hair: '#3d4a2a', hairStyle: 'helmet', vest: '#56643a', cop: true }),
  guard: () => ({ skin: pick(SKIN), top: '#16181d', sleeve: 'long', pants: '#16181d', shoes: '#0c0c0c', hair: '#111', hairStyle: 'buzz', tee: '#f2f2f2', tie: '#111', glasses: true }),
  pres: () => ({ skin: '#e0b48a', top: '#1c2230', sleeve: 'long', pants: '#1c2230', shoes: '#111', hair: '#9a9a9a', hairStyle: 'side', tee: '#f2f2f2', tie: '#a3201c' }),
  martial: () => ({ skin: pick(SKIN), top: '#f4f4f0', sleeve: 'long', pants: '#f4f4f0', shoes: '#d9b48a', hair: '#111', hairStyle: 'buzz', tie: '#111' }),
};
const randomOutfitX0 = randomOutfit;
randomOutfit = function(kind){ if (LOOK_NEXT36.k){ const k = LOOK_NEXT36.k; LOOK_NEXT36.k = null; const o = LOOKS36[k](); o.key = k + JSON.stringify(o); return o; } return randomOutfitX0(kind); };
function spawnAs(look, kind, x, z, opts = {}){ LOOK_NEXT36.k = look; const h = spawnHuman(kind, x, z, opts); LOOK_NEXT36.k = null; return h; }
function armSoldier(h, w = 'rifle', hp = 220){ h.soldier = true; h.hp = h.maxHp = hp; h.weapon = w; h.gun.geometry = GUN_GEO[w]; h.anim.hold = WEAPONS[w].hold === 'rifle' ? 'rifle' : 'pistol'; return h; }

// ---------- 넓은 바다: 하버시티 둘레의 바다 산을 걷어낸다 ----------
const addMountainsX0 = addMountains;
addMountains = function(hb){ return addMountainsX0({ add(g, m, c){ const p = new THREE.Vector3().setFromMatrixPosition(m); if (p.z > -1300) return; return hb.add(g, m, c); } }); };

// ---------- 전투기 (수직 이착륙) ----------
Object.assign(CAR_T, { jet: { L: 15, W: 10, h1: 1.8, h2: 3.2, cabL: 3, cabO: 3, wr: .3, vmax: 190, acc: 40, hp: 1100, name: '전투기', eng: .2, fly: true, vtol: true, nowheel: true, dz: 3.3, dy: .55, arms: ['jetgun', 'missile'] } });
CAR_KEYS.push('jet');
Object.assign(VWD, { jetgun: { n: '기관포', rate: .05, dmg: 28, car: .6, spread: .008, range: 420, snd: 'rifle' }, missile: { n: '미사일', rate: .5, rocket: true, speed: 3.6 } });
function jetGeo(paint){
  const key = 'jet' + paint; if (carGeoCache.has(key)) return carGeoCache.get(key);
  const g = new GeoBuilder(), gl = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder(), P = col(paint), D = col(0x22262b), Wt = col(0xf2f2f2), Lg = col(0x6f7780);
  g.add(new THREE.SphereGeometry(1, 20, 12), M4(0, 1.8, 0, 0, 0, 0, 1.1, .9, 7.4), P);
  g.add(new THREE.SphereGeometry(1, 12, 8), M4(0, 1.6, -2.4, 0, 0, 0, 1.6, .6, 3.6), Lg);
  for (const s of [-1, 1]){
    g.add(new THREE.BoxGeometry(5.4, .18, 3.6), M4(s * 3.2, 1.55, -1, 0, s * .62, 0), P);
    g.add(new THREE.BoxGeometry(.14, 2.4, 2.2), M4(s * 1.0, 3.0, -5.6, 0, 0, s * .25), P);
    g.add(new THREE.BoxGeometry(2.4, .12, 1.6), M4(s * 1.8, 1.75, -6.1, 0, s * .4, 0), P);
    g.add(new THREE.CylinderGeometry(.55, .65, 1.3, 12), M4(s * .55, 1.75, -7.2, Math.PI / 2, 0, 0), D);
    g.add(new THREE.CylinderGeometry(.12, .12, 2.4, 8), M4(s * 3.7, 1.25, -.6, Math.PI / 2, 0, 0), Wt);
    g.add(new THREE.BoxGeometry(.25, .9, .25), M4(s * 1.6, .45, -1.2), D); lg.add(new THREE.CylinderGeometry(.45, .45, .2, 12), M4(s * .55, 1.75, -7.95, Math.PI / 2, 0, 0), col(0xff9a3c));
    lg.add(new THREE.SphereGeometry(.09, 6, 4), M4(s * 5.6, 1.6, -2.6), s > 0 ? col(0xff2a2a) : col(0x2aff6a)); }
  g.add(new THREE.BoxGeometry(.25, .9, .25), M4(0, .45, 4.2), D);
  gl.add(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI * .55), M4(0, 2.3, 3.0, -.08, 0, 0, .72, .62, 1.9), Wt);
  bg.add(new THREE.BoxGeometry(.1, .1, .1), M4(0, 3.9, -6.4), col(0xff2020));
  const r = { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build() }; carGeoCache.set(key, r); return r;
}
const carGeoX0 = carGeo;
carGeo = function(type, paint){ if (type === 'jet') return jetGeo(paint); return carGeoX0(type, paint); };
const createCarX0 = createCar;
createCar = function(type, x, z, yaw, opts = {}){ const c = createCarX0(type, x, z, yaw, type === 'jet' ? { ...opts, special: true } : opts);
  if (type === 'jet'){ const o = new THREE.Object3D(); o.position.set(0, 1.4, 8); c.chassis.add(o); c.mz = o; c.hr = { vy: 0, spool: 0, crashed: false }; } return c; };
const heliStepX0 = heliStep;
heliStep = function(c, dt, thr, st, lift, driven){ if (c.t.vtol) return spaceStep(c, dt, thr, st, lift, driven); return heliStepX0(c, dt, thr, st, lift, driven); };
CARS_MINA.push(['jet', '전투기', 15000]);

// ---------- 군인: 수배 5단계면 군대 출동, 군사 기지 경비병 ----------
const ARMY = { t: 0, told: false, guards: [] };
function armyFrame(dt){
  const P = player; ARMY.t -= dt; if (ARMY.t > 0) return; ARMY.t = 5;
  const p = nowPos(), alive = humans.filter(h => h.soldier && !h.dead && !h.guardBase).length;
  if (W.stars >= 5 && !P.dead && alive < 9){
    if (!ARMY.told){ ARMY.told = true; showBanner('군대 출동!', '수배 5단계 · 군인들이 몰려와요', 'dead'); }
    for (let k = 0; k < 3; k++){ const a = rand() * 6.28, r = RR(45, 70); let x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; const q = { x, z }; collideCircle(q, .5); x = q.x; z = q.z;
      const h = armSoldier(spawnAs('army', 'cop', x, z, { route: false })); setHostile(h); }
  }
  if (W.stars < 5) ARMY.told = false;
  const tb = BASES.find(b => b.type === 'tank');
  if (tb){ const d = Math.hypot(tb.x - p.x, tb.z - p.z); ARMY.guards = ARMY.guards.filter(h => humans.includes(h) && !h.dead);
    if (d < 160 && !ARMY.guards.length) for (const [ox, oz] of [[-20, -22], [20, -22], [-22, 20], [22, 18]]){ const h = armSoldier(spawnAs('army', 'cop', tb.x + ox, tb.z + oz, { route: false }), 'rifle', 200); h.guardBase = true; h.state = 'loiter'; h.home = { x: tb.x + ox, z: tb.z + oz }; h.mission = 'guard'; ARMY.guards.push(h); }
    if (d > 320 && ARMY.guards.length){ for (const h of ARMY.guards) h.mission = null; ARMY.guards = []; } }
}

// ---------- 내 부하 ----------
const ALLY_DEF = {
  police: { n: '경찰 부하', icon: '👮', swat: false, w: 'pistol', hp: 170, p: 2000 },
  army: { n: '군인 부하', icon: '🪖', look: 'army', w: 'rifle', hp: 230, p: 3000 },
  swat: { n: '특공대 부하', icon: '🛡️', swat: true, w: 'rifle', hp: 270, p: 4000 },
  martial: { n: '무술인 부하', icon: '🥋', look: 'martial', w: null, hp: 230, p: 2500 },
};
const ALLIES = [];
function hireAlly(k){
  const P = player, d = ALLY_DEF[k];
  if (ALLIES.length >= 4) return phoneMsg('부하', '부하는 4명까지예요. 휴대폰에서 해산할 수 있어요');
  if (P.money < d.p) return phoneMsg('부하', `$${d.p.toLocaleString()}이 필요해요`);
  P.money -= d.p; const a = rand() * 6.28, x = P.pos.x + Math.cos(a) * 2.5, z = P.pos.z + Math.sin(a) * 2.5;
  const h = d.look ? spawnAs(d.look, 'civ', x, z, { route: false }) : spawnHuman('cop', x, z, { route: false, swat: !!d.swat });
  h.kind = 'ally'; h.ally = k; h.mission = 'ally'; h.hp = h.maxHp = d.hp; h.weapon = d.w; h.state = 'ally'; h.slot = [0, 1, 2, 3].find(s => !ALLIES.some(q => q.slot === s));
  if (d.w){ h.gun.geometry = GUN_GEO[d.w]; h.anim.hold = WEAPONS[d.w].hold === 'rifle' ? 'rifle' : 'pistol'; } else h.anim.hold = null;
  ALLIES.push(h); sfx('mission'); notify(`${d.n}이(가) 합류했어요 (${ALLIES.length}/4)`, 2.5); updateHUD(true);
}
function allyTarget(h){ const p = h.group.position; let best = null, bd = 42 * 42;
  for (const o of humans){ if (o.dead || o.ally || o.president) continue; const foe = ((o.kind === 'gang' || o.kind === 'boss') && o.hostile) || (o.kind === 'cop' && o.state === 'attack' && W.stars > 0); if (!foe) continue;
    const q = o.group.position, dd = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (dd < bd){ bd = dd; best = o; } } return best; }
const ALLY_OFF = [[-1.7, -1.6], [1.7, -1.6], [-2.9, -3.2], [2.9, -3.2]];
function updateAlly(h, dt){
  const P = player, p = h.group.position;
  if (P.inCar || P.dead){ if (!h.hidden){ h.hidden = true; h.group.visible = false; } return; }
  const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), o = ALLY_OFF[h.slot % 4], gx = P.pos.x - cy * o[0] + sy * o[1], gz = P.pos.z + sy * o[0] + cy * o[1];
  if (h.hidden){ h.hidden = false; h.group.visible = true; p.set(gx, groundY(gx, gz), gz); h.vx = h.vz = 0; }
  h.tgT = (h.tgT || 0) - dt; if (h.tgT <= 0){ h.tgT = .4; h.tg = allyTarget(h); }
  const tg = h.tg && !h.tg.dead ? h.tg : null; let tx = 0, tz = 0, sp = 0, face = null;
  if (tg){ const q = tg.group.position, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1; face = Math.atan2(dx, dz); h.fireT -= dt;
    if (!h.weapon){ if (d > 1.4){ sp = 6.4; tx = dx / d; tz = dz / d; } else if (h.fireT <= 0){ h.fireT = .5; h.anim.punch = 1; damageHuman(tg, 36, 'ally', { x: dx / d, z: dz / d }); tg.vx += dx / d * 5; tg.vz += dz / d * 5; sfx('punch', p.x, p.z, .6); } }
    else { if (d > 24){ sp = 4.6; tx = dx / d; tz = dz / d; } h.anim.aim = damp(h.anim.aim, 1, 6, dt); h.anim.pitch = Math.atan2(q.y + 1.1 - (p.y + 1.4), d);
      if (h.fireT <= 0 && h.anim.aim > .7 && d < 46 && hasLOS(p.x, p.y + 1.5, p.z, q.x, q.y + 1.2, q.z)){ npcShootNpc(h, { x: q.x, y: q.y + 1.2, z: q.z, h: tg }); h.fireT = WEAPONS[h.weapon].auto ? RR(.16, .32) : RR(.45, .8); } } }
  else { h.anim.aim = damp(h.anim.aim, 0, 6, dt); const dx = gx - p.x, dz = gz - p.z, d = Math.hypot(dx, dz);
    if (d > 30){ p.x = gx; p.z = gz; } else if (d > .6){ sp = clamp(d * 1.7, 0, Math.hypot(P.vx, P.vz) > 4 ? 7.2 : 4.8); tx = dx / d; tz = dz / d; } }
  h.vx = damp(h.vx, tx * sp, 8, dt); h.vz = damp(h.vz, tz * sp, 8, dt);
  p.x += h.vx * dt; p.z += h.vz * dt; const q = { x: p.x, z: p.z }; collideCircle(q, .35); p.x = q.x; p.z = q.z; p.y = groundY(p.x, p.z);
  const yw = face !== null ? face : Math.hypot(h.vx, h.vz) > .3 ? Math.atan2(h.vx, h.vz) : P.yaw; h.yaw += angDiff(h.yaw, yw) * (1 - Math.exp(-10 * dt)); h.group.rotation.y = h.yaw;
  if (h.hp < h.maxHp) h.hp = Math.min(h.maxHp, h.hp + dt * 3);
  animHuman(h, dt);
}
const updateHumanX0 = updateHuman;
updateHuman = function(h, dt, i){
  if (!h.dead && h.ally) return updateAlly(h, dt);
  if (!h.dead && h.president){ const P = player, p = h.group.position, d = Math.hypot(P.pos.x - p.x, P.pos.z - p.z); h.vx = h.vz = 0; if (d < 12) h.yaw += angDiff(h.yaw, Math.atan2(P.pos.x - p.x, P.pos.z - p.z)) * (1 - Math.exp(-4 * dt)); h.group.rotation.y = h.yaw; animHuman(h, dt); return; }
  return updateHumanX0(h, dt, i);
};
const damageHumanX0 = damageHuman;
damageHuman = function(h, dmg, src, dir, head){ if (h.president) return; if (h.ally && src === 'player') dmg *= .25; return damageHumanX0(h, dmg, src, dir, head); };
function allyFrame(){ for (let i = ALLIES.length - 1; i >= 0; i--){ const h = ALLIES[i]; if (h.dead || !humans.includes(h)){ if (h.dead) notify(`${ALLY_DEF[h.ally].n}이(가) 쓰러졌어요`, 2.5); h.mission = null; h.group.visible = true; ALLIES.splice(i, 1); } } }

// ---------- 대통령 관저 ----------
const PRES = { spot: null, h: null, guards: [], day: '' };
function buildResidence(){
  const s = freeSpot(700, -6500, 34); if (!s) return; PRES.spot = s;
  const g = new GeoBuilder(), Wt = col(0xf4f2ec), Gr = col(0x4f8a3a), Gy = col(0xb9bcc2), Bl = col(0x2c4a7a), Rd = col(0xb3261e);
  g.add(new THREE.BoxGeometry(70, .1, 70), M4(s.x, .05, s.z), Gr);
  g.add(new THREE.BoxGeometry(34, 11, 14), M4(s.x, 5.5, s.z + 12), Wt); g.add(new THREE.BoxGeometry(36, .8, 15), M4(s.x, 11.4, s.z + 12), Gy); g.add(new THREE.BoxGeometry(12, 4, 8), M4(s.x, 13.6, s.z + 12), Bl);
  for (let k = -3; k <= 3; k++) g.add(new THREE.CylinderGeometry(.45, .5, 9, 10), M4(s.x + k * 3, 4.5, s.z + 4.4), Wt);
  g.add(new THREE.BoxGeometry(24, .6, 4), M4(s.x, .3, s.z + 3), Gy);
  g.add(new THREE.CylinderGeometry(4, 4.2, .8, 20), M4(s.x, .4, s.z - 12), Gy); g.add(new THREE.CylinderGeometry(1, 1, 2.4, 12), M4(s.x, 1.2, s.z - 12), Wt);
  for (const sx of [-1, 1]){ g.add(new THREE.CylinderGeometry(.1, .1, 12, 6), M4(s.x + sx * 14, 6, s.z - 2), Gy); g.add(new THREE.BoxGeometry(.06, 1.6, 2.6), M4(s.x + sx * 14, 11, s.z - .6), sx > 0 ? Rd : Bl); }
  for (let k = -34; k <= 34; k += 4){ g.add(new THREE.BoxGeometry(.15, 1.8, .15), M4(s.x + k, .9, s.z - 35), Gy); g.add(new THREE.BoxGeometry(.15, 1.8, .15), M4(s.x + k, .9, s.z + 35), Gy); g.add(new THREE.BoxGeometry(.15, 1.8, .15), M4(s.x - 35, .9, s.z + k), Gy); g.add(new THREE.BoxGeometry(.15, 1.8, .15), M4(s.x + 35, .9, s.z + k), Gy); }
  XB.push({ x0: s.x - 17, x1: s.x + 17, z0: s.z + 5, z1: s.z + 19, h: 11 });
  scene.add(new THREE.Mesh(g.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 })));
  poleSign(s.x + 6, s.z - 36, '대통령 관저', '#1c2a4a', '#f2e6b8', 0);
  addInter(s.x, s.z - 1, '대통령 만나기', meetPresident, 0xffd84a);
}
function presFrame(){
  const s = PRES.spot; if (!s) return; const p = nowPos(), d = Math.hypot(s.x - p.x, s.z - p.z);
  if (d < 220 && (!PRES.h || !humans.includes(PRES.h))){ const h = spawnAs('pres', 'civ', s.x, s.z + 2, { route: false }); h.president = true; h.mission = 'pres'; h.state = 'pres'; h.yaw = Math.PI; PRES.h = h;
    PRES.guards = []; for (const [ox, oz] of [[-3, 1], [3, 1], [-6, -6], [6, -6]]){ const q = armSoldier(spawnAs('guard', 'cop', s.x + ox, s.z + oz, { route: false }), 'pistol', 180); q.state = 'loiter'; q.home = { x: s.x + ox, z: s.z + oz }; q.mission = 'pres'; PRES.guards.push(q); } }
  if (d > 360 && PRES.h){ PRES.h.mission = null; PRES.h.president = false; for (const q of PRES.guards) q.mission = null; const i = humans.indexOf(PRES.h); if (i >= 0){ scene.remove(PRES.h.group); humans.splice(i, 1); } PRES.h = null; PRES.guards = []; }
}
function meetPresident(){
  if (W.stars > 0) return notify('경호원: 수배 중인 사람은 대통령님을 만날 수 없습니다', 2.5);
  if (PRES.day === todayKey()) return storyTalk([['대통령', '오늘은 일정이 많다네. 내일 다시 들르게.']], () => {});
  storyTalk([['대통령', '자네가 열 개의 도시를 누빈다는 그 사람인가? 반갑네.'], ['대통령', '도시를 위해 애써 줘서 고맙네. 정부에서 주는 작은 표창일세.'], ['준', '감사합니다, 대통령님!']],
    () => { PRES.day = todayKey(); player.money += 10000; sfx('cash'); showBanner('대통령 표창', '+$10,000', 'win'); achieve('pres'); updateHUD(true); });
}
ACH.push(['pres', '대통령의 손님', '대통령을 만나 표창을 받았다'], ['allies4', '나의 부대', '부하 4명 모으기'], ['jetace', '에이스 파일럿', '전투기를 몰았다'], ['inside', '집순이·집돌이', '집 안에 들어갔다']);

// ---------- 나의 전초기지 ----------
const OUTPOST = { spot: null, ammoT: 0 };
function buildOutpost(){
  const s = freeSpot(-900, -2900, 34); if (!s) return; OUTPOST.spot = s;
  const g = new GeoBuilder(), Cn = col(0x8d9096), Wl = col(0x6c7078), Hq = col(0x3d4652), Rd = col(0xd93a2b);
  g.add(new THREE.BoxGeometry(72, .12, 72), M4(s.x, .06, s.z), Cn);
  for (const [ax, az, w, d] of [[-21, -36, 30, 1], [21, -36, 30, 1], [-21, 36, 30, 1], [21, 36, 30, 1], [-36, -21, 1, 30], [-36, 21, 1, 30], [36, -21, 1, 30], [36, 21, 1, 30]]){
    g.add(new THREE.BoxGeometry(w, 2.6, d), M4(s.x + ax, 1.3, s.z + az), Wl); XB.push({ x0: s.x + ax - w / 2, x1: s.x + ax + w / 2, z0: s.z + az - d / 2, z1: s.z + az + d / 2, h: 2.6 }); }
  g.add(new THREE.BoxGeometry(20, 7, 12), M4(s.x - 10, 3.5, s.z + 18), Hq); g.add(new THREE.BoxGeometry(21, .5, 13), M4(s.x - 10, 7.2, s.z + 18), Wl);
  g.add(new THREE.BoxGeometry(3, 4, .2), M4(s.x - 10, 2, s.z + 11.9), col(0x1d1f22)); XB.push({ x0: s.x - 20, x1: s.x, z0: s.z + 12, z1: s.z + 24, h: 7 });
  g.add(new THREE.CylinderGeometry(.12, .12, 14, 6), M4(s.x + 12, 7, s.z + 14), Wl); g.add(new THREE.BoxGeometry(.06, 2, 3.2), M4(s.x + 12, 13, s.z + 15.7), Rd);
  g.add(new THREE.CylinderGeometry(9, 9, .14, 32), M4(s.x + 14, .1, s.z - 14), col(0x2b2f36)); for (let k = 0; k < 12; k++){ const a = k / 12 * 6.28; g.add(new THREE.BoxGeometry(.4, .18, .4), M4(s.x + 14 + Math.cos(a) * 8.4, .2, s.z - 14 + Math.sin(a) * 8.4), col(0xffb020)); }
  scene.add(new THREE.Mesh(g.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 })));
  poleSign(s.x - 4, s.z - 37, '나의 전초기지', '#5a2d82', '#f2e6ff', 0);
  const jb = { title: '나의 전초기지', type: 'jet', x: s.x, z: s.z, vx: s.x + 14, vz: s.z - 14, yaw: 0, paint: '#6b747d', veh: null, icon: '기' }; BASES.push(jb);
  addInter(s.x + 6, s.z - 14, '전투기 타기', () => boardBase(jb), 0xa78bff);
  addInter(s.x - 14, s.z + 9.5, '부하 모집', () => { openUI('phone'); PHONE.view = 'allies'; renderPhone(); }, 0x4dff8a);
  addInter(s.x - 6, s.z + 9.5, '무기고 (탄약·방탄 보급)', () => { const P = player; if (OUTPOST.ammoT > gameT) return notify(`무기고 정리 중 · ${Math.ceil(OUTPOST.ammoT - gameT)}초`, 1.8); OUTPOST.ammoT = gameT + 60;
    for (const k in P.weapons){ const w0 = WEAPONS[k]; if (w0 && !w0.melee && w0.clip) P.weapons[k].ammo += w0.clip * 3; } P.armor = 100; P.grenades = 9; P.hp = 100; sfx('reload'); notify('탄약·방탄·수류탄 가득 채웠어요', 2.5); updateHUD(true); }, 0xffd84a);
  addInter(s.x - 2, s.z + 9.5, '저장하기', () => { saveLocal(); notify('전초기지에 저장했어요', 2); }, 0x5ab4ff);
  const tb = BASES.find(b => b.type === 'tank'); if (tb){ const j2 = { title: '군사 기지', type: 'jet', x: tb.x - 12, z: tb.z + 10, vx: tb.x - 12, vz: tb.z + 10, yaw: 0, paint: '#7a8590', veh: null, icon: '전' }; BASES.push(j2); addInter(tb.x - 12, tb.z + 1, '전투기 타기', () => boardBase(j2), 0xa78bff); }
}

// ---------- 집 안 (주택가 집 문 앞에서 들어가기) ----------
const HOME = { x: 9000, z: 9000, inside: false, back: null, door: null, light: null, t: 0 };
function buildInterior(){
  const x = HOME.x, z = HOME.z, g = new GeoBuilder(), Fl = col(0xa07a52), Wl = col(0xe9e2d6), Ce = col(0xf4f1ea), D = col(0x2a2c30), So = col(0x3a5a7a), Rg = col(0xb05a3a), Wd = col(0x7a5236), Wh = col(0xf2f2f2);
  LAND.push({ x0: x - 8, x1: x + 8, z0: z - 6, z1: z + 6 });
  g.add(new THREE.BoxGeometry(16, .2, 12), M4(x, -.1, z), Fl); g.add(new THREE.BoxGeometry(16, .2, 12), M4(x, 3.3, z), Ce);
  for (const [ax, az, w, d] of [[0, -6, 16, .3], [0, 6, 16, .3], [-8, 0, .3, 12], [8, 0, .3, 12]]){ g.add(new THREE.BoxGeometry(w, 3.4, d), M4(x + ax, 1.6, z + az), Wl); XB.push({ x0: x + ax - w / 2 - .05, x1: x + ax + w / 2 + .05, z0: z + az - d / 2 - .05, z1: z + az + d / 2 + .05, h: 3.4 }); }
  g.add(new THREE.BoxGeometry(1.3, 2.2, .1), M4(x, 1.1, z - 5.8), Wd);
  g.add(new THREE.BoxGeometry(3.4, .5, 1.1), M4(x - 3, .25, z + 1), So); g.add(new THREE.BoxGeometry(3.4, .8, .3), M4(x - 3, .6, z + 1.5), So);
  g.add(new THREE.BoxGeometry(4, .02, 3), M4(x - 3, .01, z - .6), Rg); g.add(new THREE.BoxGeometry(1.6, .4, .8), M4(x - 3, .2, z - .8), Wd);
  g.add(new THREE.BoxGeometry(2.4, 1.4, .1), M4(x - 3, 1.5, z - 5.7), D); g.add(new THREE.BoxGeometry(2.2, .5, .5), M4(x - 3, .25, z - 5.5), Wd);
  g.add(new THREE.BoxGeometry(2.2, .5, 3.2), M4(x + 5.4, .25, z + 3.6), Wh); g.add(new THREE.BoxGeometry(2.2, .9, .2), M4(x + 5.4, .7, z + 5.3), Wd); g.add(new THREE.BoxGeometry(.7, .15, .5), M4(x + 5.4, .55, z + 4.8), Wh);
  g.add(new THREE.BoxGeometry(4, .9, .7), M4(x + 5.3, .45, z - 5.4), Wd); g.add(new THREE.BoxGeometry(4, .05, .75), M4(x + 5.3, .92, z - 5.4), Wh); g.add(new THREE.BoxGeometry(1, 2, .7), M4(x + 7.2, 1, z - 3.6), Wh);
  g.add(new THREE.CylinderGeometry(.5, .5, .04, 16), M4(x, 3.18, z), col(0xfff3c4));
  for (const [px, pz] of [[-7.4, 5.4], [7.4, 0]]){ g.add(new THREE.CylinderGeometry(.25, .2, .5, 8), M4(x + px, .25, z + pz), Rg); g.add(new THREE.SphereGeometry(.45, 8, 6), M4(x + px, .8, z + pz), col(0x3f7a35)); }
  const m = new THREE.Mesh(g.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide })); scene.add(m);
  HOME.light = new THREE.PointLight(0xfff0d0, 0, 20, 1.5); HOME.light.position.set(x, 2.8, z); scene.add(HOME.light);
  addInter(x, z - 4.6, '밖으로 나가기', leaveHome, 0x5ab4ff);
  addInter(x + 5.4, z + 1.4, '침대에서 자기 (저장·회복)', () => { const f = $('fade'); f.classList.add('on'); setTimeout(() => { ENV.tod = (ENV.tod + 8) % 24; player.hp = 100; saveLocal(); f.classList.remove('on'); notify('푹 잤어요 · 체력 회복, 저장 완료', 2.5); updateHUD(true); }, 700); }, 0xa78bff);
  addInter(x - 3, z - 3.6, 'TV 보기', () => notify('뉴스: ' + pick(['스턴트 점프 영상이 화제입니다', '은행 강도 사건 수사 중', '대통령, 도시 영웅에게 표창', '해안에 대형 전함 정박', '우주 기지에서 시험 비행 성공', '오늘 밤 골드코스트 맑음']), 3), 0xffd84a);
  HOME.door = addInter(1e6, 1e6, '집 들어가기', enterHome, 0xffb347);
}
function enterHome(){
  const P = player; if (W.stars > 0) return notify('수배 중에는 집에 숨을 수 없어요', 2);
  HOME.back = { x: HOME.door.x, z: HOME.door.z }; const f = $('fade'); f.classList.add('on');
  setTimeout(() => { P.pos.set(HOME.x, 0, HOME.z - 4); P.vx = P.vz = 0; P.yaw = 0; cam.yaw = 0; camSm = null; HOME.inside = true; HOME.light.intensity = 9; achieve('inside'); setTimeout(() => f.classList.remove('on'), 300); notify('집 안이에요 · 침대에서 자면 저장돼요', 2.5); }, 400);
}
function leaveHome(){
  const P = player, b = HOME.back || { x: POI.hosp.x, z: POI.hosp.z }, f = $('fade'); f.classList.add('on');
  setTimeout(() => { const q = { x: b.x, z: b.z }; collideCircle(q, .4); P.pos.set(q.x, groundY(q.x, q.z), q.z); P.vx = P.vz = 0; camSm = null; HOME.inside = false; HOME.light.intensity = 0; updateChunks(true); setTimeout(() => f.classList.remove('on'), 300); }, 400);
}
function doorFrame(dt){
  HOME.t -= dt; if (HOME.t > 0) return; HOME.t = .3;
  const P = player, D = HOME.door; let best = null;
  if (!P.inCar && !P.dead && !HOME.inside){ const g = gridAt(P.pos.x, P.pos.z, 0);
    if (g) for (const b of blocks){ if (b.g !== g || b.type !== 'sub' || P.pos.x < b.x0 - 4 || P.pos.x > b.x1 + 4 || P.pos.z < b.z0 - 4 || P.pos.z > b.z1 + 4) continue;
      for (const B of b.bld){ const e = [B.x0 - b.x0, b.x1 - B.x1, B.z0 - b.z0, b.z1 - B.z1], m = Math.min(...e), k = e.indexOf(m);
        const dx = k === 0 ? B.x0 - .8 : k === 1 ? B.x1 + .8 : (B.x0 + B.x1) / 2, dz = k === 2 ? B.z0 - .8 : k === 3 ? B.z1 + .8 : (B.z0 + B.z1) / 2;
        if (Math.hypot(dx - P.pos.x, dz - P.pos.z) < 3.2){ best = { x: dx, z: dz }; break; } } if (best) break; } }
  if (best){ if (D.x !== best.x || D.z !== best.z){ D.x = best.x; D.z = best.z; D.ring.position.set(best.x, groundY(best.x, best.z) + .08, best.z); } }
  else if (D.x < 1e5){ D.x = D.z = 1e6; D.ring.position.set(1e6, 0, 1e6); }
}

// ---------- 휴대폰: 부하 ----------
const phoneContactsX0 = phoneContacts;
phoneContacts = function(){ return [...phoneContactsX0(), ['🧑‍🤝‍🧑', '내 부하', `지금 ${ALLIES.length}/4명 · 모집·해산`, () => { PHONE.view = 'allies'; renderPhone(); }]]; };
const renderPhoneX0 = renderPhone;
renderPhone = function(){
  if (PHONE.view !== 'allies') return renderPhoneX0();
  const B = $('phBody'); B.innerHTML = ''; const P = player;
  const h = document.createElement('div'); h.className = 'phh'; const bk = document.createElement('button'); bk.textContent = '‹'; bk.className = 'phb'; bk.addEventListener('click', () => { PHONE.view = 'home'; renderPhone(); }); const t = document.createElement('b'); t.textContent = `내 부하 ${ALLIES.length}/4`; h.append(bk, t); B.append(h);
  for (const k in ALLY_DEF){ const d = ALLY_DEF[k], b = document.createElement('button'); b.className = 'phc'; const i = document.createElement('i'); i.textContent = d.icon; const tx = document.createElement('div'); const n = document.createElement('b'); n.textContent = d.n + ' 모집'; const s = document.createElement('span'); s.textContent = `$${d.p.toLocaleString()} · 체력 ${d.hp} · ${d.w ? WEAPONS[d.w].name : '맨손 무술'}`; tx.append(n, s); b.append(i, tx);
    b.disabled = ALLIES.length >= 4 || P.money < d.p; b.addEventListener('click', () => { hireAlly(k); if (ALLIES.length >= 4) achieve('allies4'); renderPhone(); }); B.append(b); }
  if (ALLIES.length){ const b = document.createElement('button'); b.className = 'phc'; b.textContent = '부하 모두 해산'; b.addEventListener('click', () => { for (const q of ALLIES){ q.mission = null; q.kind = 'civ'; q.ally = null; q.state = 'walk'; q.group.visible = true; assignRoute(q); } ALLIES.length = 0; notify('부하들을 돌려보냈어요', 2); renderPhone(); }); B.append(b); }
  const n = document.createElement('p'); n.className = 'pht'; n.textContent = '부하는 따라다니며 적과 싸워요. 차를 타면 함께 타고, 내리면 옆에 나타나요.'; B.append(n);
};

// ---------- 묶음 ----------
const updateExtrasX0 = updateExtras;
updateExtras = function(dt){ updateExtrasX0(dt); try { armyFrame(dt); allyFrame(); presFrame(); doorFrame(dt); const P = player; if (P.inCar && P.car.type === 'jet') achieve('jetace');
  if (P.inCar && P.car.t.boat && (P.car.x < -24800 || P.car.x > 21300 || P.car.z < -18800 || P.car.z > 23300)){ const c = P.car; c.x = clamp(c.x, -24790, 21290); c.z = clamp(c.z, -18790, 23290); c.vx *= -.3; c.vz *= -.3; notify('더 먼 바다는 폭풍이 심해요 · 돌아가세요', 2); }
  } catch (e){ if (!ARMY.err){ ARMY.err = 1; console.warn('armyFrame', e); } } };
const extrasInitX0 = extrasInit;
extrasInit = function(d){ for (let i = MOUNTS.length - 1; i >= 0; i--) if (MOUNTS[i].z > -1300) MOUNTS.splice(i, 1); extrasInitX0(d); buildOutpost(); buildResidence(); buildInterior(); };
const storyMapIconX0 = storyMapIcon;
storyMapIcon = function(icon){ storyMapIconX0(icon); if (PRES.spot) icon(PRES.spot.x, PRES.spot.z, '대', '#1c2a4a', 13); };
const phoneAppsX0 = phoneApps;
phoneApps = function(){ const go = (q, m) => () => { if (q){ setGps(q); phoneMsg('지도', m); } closeUI(); };
  return [...phoneAppsX0(), ['🏰', '나의 전초기지', go(OUTPOST.spot, '나의 전초기지를 표시했어요')], ['🏛', '대통령 관저', go(PRES.spot, '대통령 관저를 표시했어요')]]; };
TIPS.push('수배 5단계가 되면 군대가 출동해요.', '휴대폰 연락처 "내 부하"에서 경찰·군인·특공대·무술인 부하를 모집해요.', '주택가 집 문 앞에서 집 안으로 들어갈 수 있어요.', '대통령 관저에 가면 대통령이 표창을 줘요 (하루 한 번).', '하버시티 남쪽 바다가 넓어졌어요. 보트로 멀리 나가 보세요.');
