// =================== 업그레이드: 운전 활동·전투·미션·수집 ===================
const UPP = { drift: 0, driftT: 0, nearT: new WeakMap(), trapCD: [0, 0], rbT: 25, wind: null, amb: { on: false }, vig: { on: false, t: 8 }, parked: [], barrels: [], bMesh: null, pending: [], pk: [], pkMesh: null, pkGot: new Set(), streak: { n: 0, t: -99 }, constructSpots: [] };
const SLOW = { t: 0 }, SCOPEZ = { z: 1 };
Object.assign(stats, { topSpeed: 0, bestDrift: 0, pvp: 0, pkgs: 0, near: 0, medic: 0, vigil: 0, bestStreak: 0, hwBest: 0 });
// ---------- 교통에 새 차종 섞기 ----------
function upTrafficType(type, s){
  if (type === 'police') return type;
  if (s.hw) return rand() < .3 ? 'truck' : type;
  const r = rand(); return r < .06 ? 'bus' : r < .09 ? 'ambul' : (s.g === GB && r < .15) ? 'limo' : type;
}
// ---------- 노스밸리 공사장 (타워크레인) ----------
function buildConstruct(blk, ch, lx0, lx1, lz0, lz1, Cc){
  boxTop(ch.det, lx0 - 1, lx1 + 1, lz0 - 1, lz1 + 1, .16, col(0x8d7a5c));
  const fc = col(0x2f6db5); for (const [a, b, c2, d] of [[lx0 - 1, lx1 + 1, lz0 - 1.2, lz0 - 1], [lx0 - 1, lx1 + 1, lz1 + 1, lz1 + 1.2], [lx0 - 1.2, lx0 - 1, lz0 - 1, lz1 + 1], [lx1 + 1, lx1 + 1.2, lz0 - 1, lz1 + 1]]) solidBox(ch.det, a, b, c2, d, .15, 2.2, fc);
  const fx0 = lx0 + 6, fx1 = lx0 + 30, fz0 = lz0 + 6, fz1 = lz0 + 26, conc = col(0xa5a29b), steel = col(0x7d8186);
  for (let f = 0; f < 6; f++){ const y = f * 3.6; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 3; j++){ const x = lerp(fx0, fx1, i / 4), z = lerp(fz0, fz1, j / 3); solidBox(ch.det, x - .3, x + .3, z - .3, z + .3, y, y + 3.6, f < 4 ? conc : steel); }
    if (f < 4) solidBox(ch.det, fx0 - .4, fx1 + .4, fz0 - .4, fz1 + .4, y + 3.3, y + 3.6, conc); }
  const B = { x0: fx0 - .4, x1: fx1 + .4, z0: fz0 - .4, z1: fz1 + .4, h: 21.6 }; BLD.push(B); blk.bld.push(B);
  const mx = lx1 - 8, mz = lz1 - 8, yel = col(0xf2b21a);
  solidBox(ch.det, mx - 1, mx + 1, mz - 1, mz + 1, .15, 62, yel); for (let y = 2; y < 62; y += 3) solidBox(ch.det, mx - 1.05, mx + 1.05, mz - 1.05, mz + 1.05, y, y + .25, col(0xd69a10));
  const M = { x0: mx - 1, x1: mx + 1, z0: mz - 1, z1: mz + 1, h: 62 }; BLD.push(M); blk.bld.push(M);
  const jib = new THREE.Group(), jg = new GeoBuilder(); jg.add(new THREE.BoxGeometry(1.4, 1.4, 44), M4(0, 0, 15), yel); jg.add(new THREE.BoxGeometry(1.6, 1.6, 12), M4(0, 0, -9), yel); jg.add(new THREE.BoxGeometry(3, 2.6, 4), M4(0, -.4, -14), col(0x6d737a));
  jg.add(new THREE.BoxGeometry(2.2, 2, 2.4), M4(1.8, -1.2, 1.5), col(0xe9e6de)); jg.add(new THREE.BoxGeometry(.06, 14, .06), M4(0, -7.7, 28), col(0x222222)); jg.add(new THREE.BoxGeometry(2, 1.2, 2), M4(0, -15, 28), col(0x7a5a3a));
  jib.add(new THREE.Mesh(jg.build(), UPMAT)); jib.position.set(mx, 62.7, mz); scene.add(jib); UPW.spin.push({ o: jib, s: .07, ax: 'y' });
  UPP.constructSpots.push([lx0 + 2.5, lz1 - 2.5], [lx0 + 3.5, lz1 - 2.2], [lx1 - 3, lz0 + 3]);
}
// ---------- 폭발 드럼통 · 주유기 ----------
function barrelsInit(){
  const pos = [], r = mulberry32(99);
  for (const b of blocks) if (b.type === 'port' && b.g === GA && r() < .55) pos.push([b.x0 + 3.2, b.z0 + 3.2], [b.x1 - 3.2, b.z1 - 3.2]);
  for (const key of GANG){ const b = blocks.find(q => q.bi + ',' + q.bj === key); if (b) pos.push([b.x0 + 3, b.z1 - 3], [b.x1 - 3, b.z0 + 3]); }
  if (POI.rest) pos.push([POI.rest.x + 6, POI.rest.z + 13], [POI.rest.x + 7.2, POI.rest.z + 13.8], [POI.rest.x + 29, POI.rest.z - 4]);
  pos.push(...UPP.constructSpots);
  UPP.bMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(.42, .42, 1.1, 12), new THREE.MeshStandardMaterial({ color: 0xc23b22, roughness: .45, metalness: .3 }), pos.length); UPP.bMesh.castShadow = true; scene.add(UPP.bMesh);
  pos.forEach(([x, z], i) => { const B = { x0: x - .45, x1: x + .45, z0: z - .45, z1: z + .45, h: 1.1 }; UPP.barrels.push({ x, z, hp: 30, alive: true, i, B, r: 7.5 }); XB.push(B); UPP.bMesh.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, .7, z)); });
  if (POI.rest){ const cx = POI.rest.x, cz = POI.rest.z; for (const [x, z] of [[cx - 9, cz - 3.5], [cx - 9, cz + 3.5], [cx - 3, cz - 3.5], [cx - 3, cz + 3.5]]) UPP.barrels.push({ x, z, hp: 45, alive: true, pump: true, r: 10 }); }
}
function barrelTryHit(o, d, r, w){
  const maxT = r && r.point ? o.distanceTo(r.point) : w.range; let best = null, bt = maxT;
  for (const b of UPP.barrels){ if (!b.alive) continue; const t = raySphere(o, d, b.x, .7, b.z, b.pump ? .8 : .55); if (t > 0 && t < bt){ bt = t; best = b; } }
  if (!best) return false;
  const p = V3(o.x + d.x * bt, o.y + d.y * bt, o.z + d.z * bt); fxImpact(p.x, p.y, p.z, 'metal'); best.hp -= w.dmg; if (best.hp <= 0) explodeBarrel(best, 'player');
  return true;
}
function explodeBarrel(b, src){
  if (!b.alive) return; b.alive = false; b.respawn = b.pump ? 70 : 110;
  if (!b.pump){ UPP.bMesh.setMatrixAt(b.i, new THREE.Matrix4().makeScale(0, 0, 0)); UPP.bMesh.instanceMatrix.needsUpdate = true; const k = XB.indexOf(b.B); if (k >= 0) XB.splice(k, 1); }
  fxExplosion(b.x, .8, b.z); sfx('boom', b.x, b.z); explosionDamage(b.x, b.z, b.r, src); if (src === 'player') gunshotHeard(b.x, b.z);
}
function barrelChain(x, z, r){ for (const b of UPP.barrels) if (b.alive && Math.hypot(b.x - x, b.z - z) < r * .85) UPP.pending.push({ b, t: RR(.15, .4) }); }
function updateBarrels(dt){
  for (let i = UPP.pending.length - 1; i >= 0; i--){ const q = UPP.pending[i]; q.t -= dt; if (q.t <= 0){ UPP.pending.splice(i, 1); explodeBarrel(q.b, 'boom'); } }
  for (const b of UPP.barrels){ if (b.alive) continue; b.respawn -= dt; if (b.respawn <= 0 && Math.hypot(b.x - camera.position.x, b.z - camera.position.z) > 60){ b.alive = true; b.hp = b.pump ? 45 : 30; if (!b.pump){ UPP.bMesh.setMatrixAt(b.i, new THREE.Matrix4().makeTranslation(b.x, .7, b.z)); UPP.bMesh.instanceMatrix.needsUpdate = true; XB.push(b.B); } } }
}
// ---------- 전투 보조: 피해 숫자 · 연속 처치 ----------
function dmgNum(h, dmg){ const p = h.group.position; popText(p.x + RR(-.3, .3), p.y + 2, p.z, String(Math.round(dmg)), dmg >= 60 ? '#ff6a3c' : '#ffe08a'); }
function upOnKill(h, src){
  if (src !== 'player') return;
  const S = UPP.streak; S.n = gameT - S.t < 4.5 ? S.n + 1 : 1; S.t = gameT;
  if (S.n >= 2){ showBanner(['', '', '더블 킬!', '트리플 킬!', '쿼드라 킬!'][S.n] || `${S.n}연속 처치!`, '', 'streak'); stats.bestStreak = Math.max(stats.bestStreak, S.n); if (S.n >= 5) achieve('streak5'); }
  if (MS.active && MS.type === 'rampage' && MS.stage === 'fight' && (h.kind === 'gang' || h.kind === 'boss')) MS.kills++;
}
// ---------- 새 미션: 장거리 배달 · 갱단 소탕전 · 고속도로 레이스 ----------
function startIntercity(){
  const px = player.pos.x, pz = player.pos.z, toB = (gridAt(px, pz, 500) || GA) !== GB, dst = toB ? POI.hosp2 : POI.hosp;
  const s = randomRoadSpot(60, 220, px, pz, true) || { x: px + 20, z: pz };
  Object.assign(MS, { type: 'intercity', stage: 'pick', px: s.x, pz: s.z, mx: s.x, mz: s.z, dx: dst.x, dz: dst.z, reward: 2200 + MS.n * 120, timeLeft: 0, dname: toB ? '노스밸리 병원' : '하버시티 시립병원' });
  marker.visible = true; marker.position.set(s.x, groundY(s.x, s.z), s.z);
  showCenter('새 미션', `장거리 배달: 의약품을 ${MS.dname}으로`, 'win', 3); sfx('mission');
}
function updateIntercity(dt){
  const P = player, { x: px, z: pz } = herePos();
  if (MS.stage === 'pick'){ const d = Math.hypot(px - MS.px, pz - MS.pz); objText = `<b>장거리 배달</b> 의약품 상자 받기 · ${Math.round(d)}m`;
    if (d < 6){ MS.stage = 'drop'; MS.mx = MS.dx; MS.mz = MS.dz; MS.timeLeft = Math.round(Math.hypot(MS.dx - px, MS.dz - pz) / 12 + 75); marker.position.set(MS.mx, groundY(MS.mx, MS.mz), MS.mz); notify(`상자를 실었어요! ${MS.dname}까지 시간 안에 가세요`, 3.5); sfx('pick'); } return; }
  MS.timeLeft -= dt; const d = Math.hypot(px - MS.dx, pz - MS.dz);
  objText = `<b>장거리 배달</b> ${MS.dname} ${d > 1000 ? (d / 1000).toFixed(1) + 'km' : Math.round(d) + 'm'} · ${Math.max(0, Math.ceil(MS.timeLeft))}초 · $${MS.reward}`;
  if (d < 9) return missionDone();
  if (MS.timeLeft <= 0) missionFail('시간 초과');
}
function startRampage(){
  const px = player.pos.x, pz = player.pos.z; let best = null, bd = 1e18;
  for (const key of GANG){ const b = blocks.find(q => q.bi + ',' + q.bj === key); const d = Math.hypot((b.x0 + b.x1) / 2 - px, (b.z0 + b.z1) / 2 - pz); if (d < bd){ bd = d; best = b; } }
  const mx = (best.x0 + best.x1) / 2, mz = best.z1 + 2;
  Object.assign(MS, { type: 'rampage', stage: 'go', mx, mz, kills: 0, reward: 2400 + MS.n * 100, timeLeft: 90 });
  marker.visible = true; marker.position.set(mx, 0, mz);
  showCenter('새 미션', '갱단 소탕전: 바이퍼스 구역으로 가세요', 'win', 3); sfx('mission');
}
function updateRampage(dt){
  const P = player, { x: px, z: pz } = herePos();
  if (MS.stage === 'go'){ const d = Math.hypot(px - MS.mx, pz - MS.mz); objText = `<b>갱단 소탕전</b> 바이퍼스 구역까지 ${Math.round(d)}m`;
    if (d < 30){ MS.stage = 'fight'; MS.timeLeft = 90; marker.visible = false; MS.mx = undefined; showCenter('소탕 시작!', '90초 안에 갱단 10명을 쓰러뜨리세요', 'win', 2.5); sfx('star'); } return; }
  MS.timeLeft -= dt; objText = `<b>갱단 소탕전</b> ${MS.kills} / 10 처치 · ${Math.max(0, Math.ceil(MS.timeLeft))}초`;
  const alive = humans.filter(h => h.mission && !h.dead && (h.kind === 'gang' || h.kind === 'boss')).length;
  if (alive < 4 && MS.kills + alive < 12){ const a = rand() * 6.28, d = RR(18, 30), q = { x: px + Math.cos(a) * d, z: pz + Math.sin(a) * d }; collideCircle(q, .5); const g = spawnHuman('gang', q.x, q.z, { mission: true }); g.home = { x: q.x, z: q.z }; setHostile(g); }
  if (MS.kills >= 10){ achieve('rampage'); return missionDone(); }
  if (MS.timeLeft <= 0) missionFail('시간 초과');
}
function startHwRace(){
  const px = player.pos.x, pz = player.pos.z, A = HW.pts[0], Z = HW.pts[HW.n - 1], fwd = Math.hypot(px - A.x, pz - A.z) <= Math.hypot(px - Z.x, pz - Z.z), cps = [];
  for (let k = 0; k <= 10; k++){ const i = Math.round((fwd ? k : 10 - k) / 10 * (HW.n - 1)); cps.push([HW.pts[i].x, HW.pts[i].z]); }
  const d0 = Math.hypot(px - cps[0][0], pz - cps[0][1]);
  Object.assign(MS, { type: 'race', hw: true, reward: 2800 + MS.n * 100, stage: player.inCar ? 'go' : 'car', cps, cpi: 0 });
  MS.limit = Math.round(HW.len / 27 + d0 / 14 + 15); MS.timeLeft = MS.limit;
  showCenter('새 미션', `고속도로 레이스: ${fwd ? '해안대교 → 노스밸리' : '노스밸리 → 해안대교'}`, 'win', 3); sfx('mission');
}
// ---------- 구급차 일 · 자경단 일 ----------
const jobBeam = (c) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 50, 16, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.geometry.translate(0, 25, 0); m.visible = false; scene.add(m); return m; };
const AMB_BEAM = jobBeam(0xff3b3b), VIG_BEAM = jobBeam(0x3b8bff);
function updateAmb(dt){
  const P = player, c = P.inCar ? P.car : null, A = UPP.amb;
  if (!c || c.type !== 'ambul' || c.dead){ if (A.on){ A.on = false; A.tx = undefined; AMB_BEAM.visible = false; notify('구급차 일을 마쳤어요', 2); } return; }
  if (!A.on){ A.on = true; A.stage = 'find'; c.siren = true; notify('구급차 일 시작: 빨간 빛기둥의 환자를 병원으로 옮기세요', 3.5); A.tx = undefined; }
  if (A.tx === undefined){ const pt = sidewalkPoint(70, 240, c.x, c.z); if (!pt) return; A.tx = pt.x; A.tz = pt.z; A.stage = 'find'; AMB_BEAM.position.set(pt.x, groundY(pt.x, pt.z), pt.z); AMB_BEAM.visible = true; }
  const d = Math.hypot(c.x - A.tx, c.z - A.tz);
  if (A.stage === 'find'){ if (!MS.active) objText = `<b>구급차</b> 환자 태우기 · ${Math.round(d)}m`;
    if (d < 9 && Math.abs(c.vF) < 4){ const H = nearestHosp(c.x, c.z); A.stage = 'go'; A.tx = H.x; A.tz = H.z; A.time = Math.round(Math.hypot(H.x - c.x, H.z - c.z) / 11 + 25); AMB_BEAM.position.set(H.x, 0, H.z); sfx('door'); notify('환자를 태웠어요! 서둘러 병원으로', 2.5); } return; }
  A.time -= dt; if (!MS.active) objText = `<b>구급차</b> 병원까지 ${Math.round(d)}m · ${Math.max(0, Math.ceil(A.time))}초`;
  if (d < 11 && Math.abs(c.vF) < 4){ const pay = 300 + Math.max(0, Math.round(A.time)) * 8; P.money += pay; sfx('cash'); popText(c.x, 3, c.z, `+$${pay}`); notify(`환자 이송 완료 +$${pay}`); stats.medic++; if (stats.medic >= 5) achieve('medic5'); A.tx = undefined; updateHUD(true); }
  else if (A.time <= 0){ notify('환자가 너무 늦었어요… 다음 환자를 찾으세요', 2.5); A.tx = undefined; }
}
function updateVig(dt){
  const P = player, c = P.inCar ? P.car : null, V = UPP.vig;
  if (!c || !c.police || c.dead || W.stars > 0){ if (V.on){ V.on = false; VIG_BEAM.visible = false; if (V.car && !V.car.dead && V.car.ai) V.car.ai.fast = 0; V.car = null; } V.t = 8; return; }
  if (!V.on){ V.t -= dt; if (V.t > 0) return; const s = randomRoadSpot(120, 220, c.x, c.z); if (!s){ V.t = 3; return; }
    V.car = createCar('muscle', s.x, s.z, s.yaw, { occupants: 1, paint: '#1a1a1a' }); startAIFromSpot(V.car, s); V.car.ai.fast = 999; V.car.vF = 14; V.on = true; V.time = 120; VIG_BEAM.visible = true; notify('경찰 무전: 수배 차량 발견! 파란 빛기둥의 차를 멈춰 세우세요', 3.5); sfx('star'); return; }
  const q = V.car; VIG_BEAM.position.set(q.x, q.y, q.z); V.time -= dt;
  const d = Math.hypot(q.x - c.x, q.z - c.z); if (!MS.active) objText = `<b>자경단</b> 수배 차량 저지 · ${Math.round(d)}m · 차량 ${Math.max(0, Math.round(q.hp / q.maxHp * 100))}% · ${Math.ceil(V.time)}초`;
  if (q.dead || q.hp < q.maxHp * .35 || !cars.includes(q)){ if (cars.includes(q)){ P.money += 700; popText(c.x, 3, c.z, '+$700'); notify('수배 차량 저지 성공 +$700'); sfx('mission'); stats.vigil++; if (stats.vigil >= 3) achieve('vigil3'); if (q.ai) q.ai = null; q.occupants = 0; } V.on = false; V.t = 25; VIG_BEAM.visible = false; V.car = null; updateHUD(true); return; }
  if (V.time <= 0 || d > 450){ notify('수배 차량을 놓쳤어요', 2); V.on = false; V.t = 20; VIG_BEAM.visible = false; if (q.ai) q.ai.fast = 0; V.car = null; }
}
function upGpsTarget(){ const A = UPP.amb, V = UPP.vig; if (A.on && A.tx !== undefined) return { x: A.tx, z: A.tz }; if (V.on && V.car) return { x: V.car.x, z: V.car.z }; return null; }
// ---------- 숨겨진 소포 20개 ----------
function pkgInit(){
  const r = mulberry32(777), pts = [], ok = (x, z) => { const q = { x, z }; return !collideCircle(q, .6) && Math.abs(q.x - x) < .01 && Math.abs(q.z - z) < .01; };
  for (let t = 0; pts.length < 12 && t < 4000; t++){ const x = ML.x0 + 140 + r() * (ML.x1 - ML.x0 - 280), z = ML.z1 - 60 - r() * (ML.z1 - ML.z0 - 140); if (gridAt(x, z, 30) || hwNearest(x, z).d < 22 || pts.some(p => Math.hypot(p[0] - x, p[1] - z) < 170) || !ok(x, z)) continue; pts.push([x, z]); }
  const nb = blocks.filter(b => b.g === GB && (b.type === 'park' || b.type === 'sub'));
  for (let t = 0; pts.length < 20 && t < 2000; t++){ const b = nb[Math.floor(r() * nb.length)], x = b.x0 + 4 + r() * (b.x1 - b.x0 - 8), z = b.z0 + 4 + r() * (b.z1 - b.z0 - 8); if (pts.some(p => Math.hypot(p[0] - x, p[1] - z) < 60) || !ok(x, z)) continue; pts.push([x, z]); }
  UPP.pk = pts; UPP.pkMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.6, .45, .6), new THREE.MeshStandardMaterial({ color: 0xc79a5b, roughness: .8, emissive: 0x3a2200, emissiveIntensity: .6 }), pts.length); UPP.pkMesh.castShadow = true; scene.add(UPP.pkMesh);
}
function updatePkgs(dt){
  if (!UPP.pkMesh) return; const P = player, px = P.inCar ? P.car.x : P.pos.x, pz = P.inCar ? P.car.z : P.pos.z, m = new THREE.Matrix4(), q = new THREE.Quaternion();
  UPP.pk.forEach(([x, z], i) => { if (UPP.pkGot.has(i)){ m.makeScale(0, 0, 0); UPP.pkMesh.setMatrixAt(i, m); return; }
    q.setFromAxisAngle(V3(0, 1, 0), gameT * 1.4 + i); m.compose(V3(x, groundY(x, z) + .55 + Math.sin(gameT * 2 + i) * .12, z), q, V3(1, 1, 1)); UPP.pkMesh.setMatrixAt(i, m);
    if (Math.hypot(px - x, pz - z) < 2.2){ UPP.pkGot.add(i); stats.pkgs = UPP.pkGot.size; P.money += 250; sfx('star'); popText(x, 2, z, '+$250', '#ffd27a'); notify(`숨겨진 소포 ${UPP.pkGot.size} / ${UPP.pk.length}`); if (UPP.pkGot.size >= 10) achieve('pkg10'); if (UPP.pkGot.size >= UPP.pk.length) achieve('pkg20'); updateHUD(true); saveLocal(); } });
  UPP.pkMesh.instanceMatrix.needsUpdate = true;
}
// ---------- 운전 활동: 드리프트 · 니어미스 · 과속 카메라 · 바리케이드 · 배기가스 · 바람 소리 ----------
function endDrift(){
  const el = $('drift'); el.classList.remove('on');
  if (UPP.drift > 300 && player.inCar){ const pts = Math.round(UPP.drift), cash = Math.round(pts / 25), c = player.car; player.money += cash; popText(c.x, 3, c.z, `드리프트 ${pts} · +$${cash}`, '#ffd27a'); sfx('cash'); stats.bestDrift = Math.max(stats.bestDrift, pts); if (pts >= 3000) achieve('drift'); updateHUD(true); }
  UPP.drift = 0;
}
function updateDrive(dt){
  const P = player, c = P.inCar ? P.car : null;
  if (!c || c.dead){ if (UPP.drift) endDrift(); return; }
  const sp = Math.hypot(c.vx, c.vz), kmh = Math.abs(c.vF) * 3.6;
  if (kmh > stats.topSpeed){ stats.topSpeed = kmh; if (kmh >= 200) achieve('speed200'); }
  if (!c.t.bike){ const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), slip = sp > 1 ? Math.acos(clamp((c.vx * fx + c.vz * fz) / sp, -1, 1)) : 0;
    if (sp > 11 && slip > .3 && slip < 1.7){ UPP.drift += dt * sp * slip * 12; UPP.driftT = 0; if (UPP.drift > 120){ const el = $('drift'); el.classList.add('on'); el.textContent = `드리프트 ${Math.round(UPP.drift)}`; } }
    else if (UPP.drift){ UPP.driftT += dt; if (UPP.driftT > .7) endDrift(); } }
  if (Math.abs(c.vF) > 16){ const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
    for (const o of cars){ if (o === c || o.dead || o.remote) continue; const dx = o.x - c.x, dz = o.z - c.z; if (Math.abs(dx) > 9 || Math.abs(dz) > 9) continue;
      const lx = Math.abs(dx * -fz + dz * fx), lz = Math.abs(dx * fx + dz * fz), wsum = (c.t.W + o.t.W) / 2;
      if (lz < (c.t.L + o.t.L) / 2 && lx > wsum + .1 && lx < wsum + 1.3 && gameT - (UPP.nearT.get(o) || -9) > 5){ UPP.nearT.set(o, gameT); P.money += 30; stats.near++; popText(c.x, 2.8, c.z, '아슬아슬! +$30', '#7cf2ff'); if (stats.near >= 10) achieve('near10'); } } }
  for (let k = 0; k < UPP.traps.length; k++){ const T = UPP.traps[k]; UPP.trapCD[k] -= dt; if (UPP.trapCD[k] > 0) continue;
    if (Math.hypot(c.x - T.x, c.z - T.z) < 13){ UPP.trapCD[k] = 6; const v = Math.round(kmh); $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on');
      const best = UPP.trapBest[k] || 0; if (v > best){ UPP.trapBest[k] = v; const pay = v > 160 ? (v - 150) * 4 : 0; P.money += pay; showBanner(`과속 카메라 ${v}km/h`, pay ? `신기록! +$${pay}` : '신기록!', 'speed'); }
      else showBanner(`과속 카메라 ${v}km/h`, `기록 ${best}km/h`, 'speed'); } }
  if (W.stars >= 3 && onHighway(c.x, c.z, 12)){ UPP.rbT -= dt; if (UPP.rbT <= 0){ UPP.rbT = 45; const h = hwNearest(c.x, c.z), p = HW.pts[h.i], s = (c.vx * p.tx + c.vz * p.tz) >= 0 ? 1 : -1, i = clamp(h.i + s * 40, 3, HW.n - 4), q = HW.pts[i];
      if (i !== 3 && i !== HW.n - 4){ for (const off of [-3.4, 3.4]){ const l = hwLane(i, 1, off), pc = createCar('police', l.x, l.z, Math.atan2(q.tx, q.tz) + Math.PI / 2, { occupants: 0 }); pc.siren = true; pc.roadblock = true; }
        for (const off of [-8, 8]){ const l = hwLane(i + s * -2, 1, off), cop = spawnHuman('cop', l.x, l.z, { route: false }); setHostile(cop); }
        notify('경찰 무전: 전방에 바리케이드 설치!', 3); } } }
  if ((keys.KeyW || inp.my > .3) && Math.abs(c.vF) < c.t.vmax * .7 && rand() < .5 && Math.hypot(c.x - camera.position.x, c.z - camera.position.z) < 60){ const bx = c.x - Math.sin(c.yaw) * c.t.L * .5, bz = c.z - Math.cos(c.yaw) * c.t.L * .5; FXN.emit(bx, c.y + .35, bz, RR(-.3, .3), RR(.2, .6), RR(-.3, .3), RR(.4, .8), .12, c.t.bike ? .35 : .6, C_WSMOKE, .35, -.4, 1); }
}
function updateWind(){
  if (!AU.ctx || AU.muted) return; const ctx = AU.ctx;
  if (!UPP.wind){ const s = ctx.createBufferSource(); s.buffer = AU.noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 800; const g = ctx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(AU.out); s.start(); UPP.wind = g; }
  const c = player.inCar ? player.car : null, v = c ? Math.abs(c.vF) : 0, k = clamp((v - 16) / 38, 0, 1) * (c && c.t.bike ? .1 : .05) * (paused ? 0 : 1);
  UPP.wind.gain.setTargetAtTime(k, ctx.currentTime, .3);
}
// ---------- 주차된 차 (휴게소·노스밸리) ----------
function updateParked(){
  const P = player, px = P.inCar ? P.car.x : P.pos.x, pz = P.inCar ? P.car.z : P.pos.z;
  UPP.parked = UPP.parked.filter(c => cars.includes(c));
  if (POI.rest && !UPP.parked.some(c => c.restLot) && Math.hypot(px - POI.rest.x, pz - POI.rest.z) < 260){
    for (const [dx, dz, t] of [[14, 14, 'pickup'], [20, 14, 'sedan'], [-22, 16, 'truck']]){ const c = createCar(t, POI.rest.x + dx, POI.rest.z + dz, Math.PI / 2); c.restLot = true; UPP.parked.push(c); } }
}
// ---------- 매 프레임 ----------
function updateUpPlay(dt){ updateBarrels(dt); updateDrive(dt); updateWind(); updateAmb(dt); updateVig(dt); updatePkgs(dt); if (frameNo % 30 === 0) updateParked(); }
function upPlayInit(){
  barrelsInit(); pkgInit();
  UPP.traps = [Math.floor(HW.n * .38), Math.floor(HW.n * .72)].map(i => { const p = HW.pts[i]; return { x: p.x, z: p.z }; }); UPP.trapBest = [0, 0];
  const g = new GeoBuilder(); for (const T of UPP.traps){ const p = HW.pts[hwNearest(T.x, T.z).i], x = T.x - p.tz * 11, z = T.z + p.tx * 11; g.add(new THREE.CylinderGeometry(.12, .12, 5, 6), M4(x, 2.5, z), col(0x6f747a)); g.add(new THREE.BoxGeometry(.6, .5, .8), M4(x, 5.1, z), col(0xe8e8e8)); g.add(new THREE.BoxGeometry(.3, .3, .1), M4(x, 5.1, z + .42), col(0x111111)); } addGeo(g);
  addEventListener('wheel', e => { if (cam.scope){ SCOPEZ.z = clamp(SCOPEZ.z * (e.deltaY < 0 ? 1.3 : 1 / 1.3), 1, 4); } }, { passive: true });
}
// ---------- 택시 장거리 손님 · 행인 말풍선 · 헬기 서치라이트 ----------
function intercitySpot(x, z){ const g = (gridAt(x, z, 400) || GA) === GB ? GA : GB, s = randomRoadSpot(0, 300, g.cx, g.cz, true); if (s) notify('장거리 손님이에요! 요금이 두둑해요', 2.5); return s; }
function speech(h){ const p = h.group.position; popText(p.x, p.y + 2.3, p.z, pick(['으악!', '살려주세요!', '도망쳐!', '경찰 불러요!', '어머나!', '저리 가!']), '#ffffff'); }
// 빛기둥: 비스듬히 볼수록, 카메라에 가까울수록 옅어진다. 안에 들어가도 각진 모서리가 보이지 않는다
const SL_MAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec3 vN, vV; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = m.xyz; gl_Position = projectionMatrix * m; }',
  fragmentShader: 'varying vec3 vN, vV; void main(){ float d = length(vV), f = abs(dot(normalize(vN), vV / d)); gl_FragColor = vec4(vec3(1., .94, .76) * .34 * f * f * smoothstep(7., 26., d), 1.); }' });
// 바닥에 떨어진 둥근 빛
const SL_SPOT = new THREE.CircleGeometry(7.5, 32).rotateX(-Math.PI / 2), SL_SPOT_MAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  vertexShader: 'varying vec2 vP; void main(){ vP = position.xz / 7.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'varying vec2 vP; void main(){ float r = length(vP); gl_FragColor = vec4(vec3(1., .94, .76) * .2 * (1. - smoothstep(.55, 1., r)), 1.); }' });
const SL_GEO = new THREE.ConeGeometry(7, 1, 20, 1, true); SL_GEO.translate(0, -.5, 0);
function updateHeliLights(){
  const night = ENV.nightish > .3, P = player, tx = P.inCar ? P.car.x : P.pos.x, tz = P.inCar ? P.car.z : P.pos.z;
  for (const hc of helis){
    if (!hc.sl){ hc.sl = new THREE.Mesh(SL_GEO, SL_MAT); hc.sl.frustumCulled = false; hc.spot = new THREE.Mesh(SL_SPOT, SL_SPOT_MAT); scene.add(hc.sl, hc.spot); }
    hc.sl.visible = hc.spot.visible = night && !hc.dead; if (!hc.sl.visible) continue; hc.spot.position.set(tx, groundY(tx, tz) + .07, tz);
    const a = hc.pos, d = V3(tx - a.x, groundY(tx, tz) - a.y, tz - a.z), L = d.length(); hc.sl.position.copy(a); hc.sl.scale.set(1, L, 1); hc.sl.quaternion.setFromUnitVectors(V3(0, -1, 0), d.normalize());
  }
  for (const o of [...scene.children]) if ((o.geometry === SL_GEO || o.geometry === SL_SPOT) && !helis.some(h => h.sl === o || h.spot === o)) scene.remove(o);
}
const updateUpPlay0 = updateUpPlay;
updateUpPlay = function(dt){ updateUpPlay0(dt); if (frameNo % 2 === 0) updateHeliLights(); };
