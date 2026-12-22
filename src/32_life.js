// =================== 업데이트 ⑨⑩ 길거리 사건 · 동물 ===================
// ---------- ⑨ 길거리 사건 ----------
const EV = { cur: null, nextT: 70 };
function evReward(cash, msg){ player.money += cash; sfx('cash'); showCenter('사건 해결', `${msg} · +$${cash.toLocaleString()}`, 'win', 3); stats.events = (stats.events || 0) + 1; if (stats.events >= 5) achieve('event5'); dailyEvent('event', 1); updateHUD(true); EV.cur = null; EV.nextT = RR(90, 170); }
function evFail(msg){ notify(msg, 3); if (EV.cur && EV.cur.cleanup) EV.cur.cleanup(); EV.cur = null; EV.nextT = RR(70, 140); }
function startEvent(){
  const P = player, p = nowPos(), k = rand();
  if (!gridAt(p.x, p.z, 0) && k < .67) return false;
  if (k < .38){
    const pt = sidewalkPoint(40, 75, p.x, p.z); if (!pt) return false;
    const v = spawnHuman('civ', pt.x, pt.z, { route: false }); v.state = 'handsup'; v.huT = 5; v.anim.handsUp = true;
    const th = spawnHuman('civ', pt.x + RR(-2, 2), pt.z + RR(-2, 2), { route: false }); th.mission = 'event'; th.state = 'flee'; th.fleeT = 20; th.threat = { x: p.x, z: p.z }; th.anim.panic = false;
    popText(v.group.position.x, 2.4, v.group.position.z, '도둑이야! 가방 돌려줘요!', '#ffd27a'); sfx('star');
    EV.cur = { kind: 'thief', th, t: 0, cleanup(){ if (th.mission === 'event') th.mission = null; } };
    showBanner('길거리 사건', '소매치기를 잡으세요!', 'streak'); return true;
  }
  if (k < .7){
    const s = randomRoadSpot(90, 170, p.x, p.z); if (!s) return false;
    const c = createCar('van', s.x, s.z, s.yaw, { paint: '#2d4a3e', occupants: 1 }); startAIFromSpot(c, s); c.vF = 8; c.hp = c.maxHp = 300; c.story = true; c.cashVan = true;
    EV.cur = { kind: 'van', c, t: 0, hit: false, cleanup(){ c.story = false; c.cashVan = false; } };
    showBanner('길거리 사건', '현금 수송차가 지나가요 · 멈춰 세우면 돈이 쏟아져요', 'streak'); sfx('star'); return true;
  }
  const pt = sidewalkPoint(50, 95, p.x, p.z); if (!pt) return false;
  const v = spawnHuman('civ', pt.x, pt.z, { route: false }); v.state = 'handsup'; v.huT = 999; v.anim.handsUp = true; v.mission = 'event';
  const rb = []; for (let i = 0; i < 2; i++){ const a = i * Math.PI + rand(), g = spawnHuman('gang', pt.x + Math.cos(a) * 2.2, pt.z + Math.sin(a) * 2.2, { mission: true }); g.home = { x: g.group.position.x, z: g.group.position.z }; rb.push(g); }
  EV.cur = { kind: 'rob', v, rb, t: 0, cleanup(){ v.mission = null; v.huT = 1; for (const g of rb) g.mission = null; } };
  showBanner('길거리 사건', '강도가 시민을 위협하고 있어요', 'streak'); sfx('star'); return true;
}
function eventFrame(dt){
  const P = player;
  if (!EV.cur){
    if (STORY.on || MS.active || HEIST.on || P.dead || NET.on || (P.inCar && (P.car.t.fly || P.car.t.boat))){ EV.nextT = Math.max(EV.nextT, 20); return null; }
    EV.nextT -= dt; if (EV.nextT <= 0){ if (!startEvent()) EV.nextT = 15; MS.cool = Math.max(MS.cool, 25); }
    return null;
  }
  const E = EV.cur, p = nowPos(); E.t += dt; MS.cool = Math.max(MS.cool, 15);
  if (STORY.on || P.dead){ evFail('사건 현장을 떠났어요'); return null; }
  if (E.kind === 'thief'){
    const h = E.th, hp = h.group.position, d = Math.hypot(hp.x - p.x, hp.z - p.z);
    if (h.dead){ evReward(250, '소매치기를 쓰러뜨리고 가방을 찾았어요'); return null; }
    if (!humans.includes(h) || d > 230 || E.t > 80){ evFail('소매치기를 놓쳤어요'); return null; }
    if (d < 1.9 && !P.inCar){ h.state = 'handsup'; h.huT = 6; h.anim.handsUp = true; h.mission = null; popText(hp.x, 2.3, hp.z, '자, 잘못했어요!', '#ffd27a'); evReward(450, '소매치기를 붙잡았어요'); return null; }
    if (h.state !== 'handsup'){ h.state = 'flee'; h.fleeT = 10; h.threat = { x: p.x, z: p.z }; }
    return { txt: `<b>길거리 사건</b> 소매치기 잡기 · ${Math.round(d)}m · 가까이 붙으면 붙잡아요`, x: hp.x, z: hp.z };
  }
  if (E.kind === 'van'){
    const c = E.c, d = Math.hypot(c.x - p.x, c.z - p.z);
    if (!cars.includes(c) || d > 420 || (E.t > 130 && !E.hit)){ evFail('현금 수송차가 사라졌어요'); return null; }
    if (!E.hit && c.hp < c.maxHp){ E.hit = true; addHeat(2.5, 2); notify('경찰 무전: 현금 수송차 습격 발생!', 3); }
    if (c.dead || c.hp < c.maxHp * .3 || (P.car === c)){
      if (!c.dead){ c.ai = null; c.vF *= .3; }
      const total = Math.round(RR(2200, 3400)); for (let i = 0; i < 5; i++){ const a = i / 5 * 6.28; dropPickup('cash', c.x + Math.cos(a) * 3.5, c.z + Math.sin(a) * 3.5, Math.round(total / 5)); }
      E.cleanup(); EV.cur = null; EV.nextT = RR(100, 180); showCenter('돈가방이 쏟아졌어요!', `현금 $${total.toLocaleString()} 줍기`, 'win', 3); stats.events = (stats.events || 0) + 1; if (stats.events >= 5) achieve('event5'); dailyEvent('event', 1); return null;
    }
    return { txt: `<b>길거리 사건</b> 현금 수송차 멈춰 세우기 · ${Math.round(d)}m · 차 상태 ${Math.round(c.hp / c.maxHp * 100)}%`, x: c.x, z: c.z };
  }
  if (E.kind === 'rob'){
    const v = E.v, vp = v.group.position, d = Math.hypot(vp.x - p.x, vp.z - p.z), left = E.rb.filter(g => !g.dead);
    if (d < 32) for (const g of left) if (!g.hostile) setHostile(g);
    if (!left.length){ v.mission = null; v.huT = .5; if (!v.dead) popText(vp.x, 2.4, vp.z, '정말 고마워요!', '#7cf29a'); evReward(v.dead ? 200 : 500, v.dead ? '강도를 처치했어요' : '시민을 구했어요'); return null; }
    if (E.t > 100 && d > 60){ evFail('강도들이 달아났어요'); return null; }
    return { txt: `<b>길거리 사건</b> 강도 제압 · 남은 강도 ${left.length}명 · ${Math.round(d)}m`, x: vp.x, z: vp.z };
  }
  return null;
}

// ---------- ⑩ 동물 ----------
const AN = { list: [], spawnT: 0, built: false };
function animalGeos(){
  const W = col(0xffffff), K = col(0x161616), R = col(0xc0392b), G = col(0x9a9a9a);
  const dog = new GeoBuilder();
  dog.add(new THREE.SphereGeometry(1, 12, 8), M4(0, .47, -.02, 0, 0, 0, .2, .19, .4), W);
  dog.add(new THREE.SphereGeometry(1, 12, 8), M4(0, .5, .24, 0, 0, 0, .19, .21, .2), W);
  dog.add(new THREE.CylinderGeometry(.08, .1, .24, 8), M4(0, .64, .36, .7, 0, 0), W);
  dog.add(new THREE.CylinderGeometry(.095, .095, .05, 10), M4(0, .62, .34, .7, 0, 0), R);
  dog.add(new THREE.SphereGeometry(1, 12, 8), M4(0, .76, .44, 0, 0, 0, .13, .12, .15), W);
  dog.add(new THREE.BoxGeometry(.11, .09, .15), M4(0, .72, .58), W);
  dog.add(new THREE.SphereGeometry(.03, 6, 4), M4(0, .75, .66), K);
  for (const s of [-1, 1]){ dog.add(new THREE.SphereGeometry(.022, 6, 4), M4(s * .065, .8, .55), K); dog.add(new THREE.BoxGeometry(.05, .1, .07), M4(s * .08, .87, .4, 0, 0, s * .3), G); }
  dog.add(new THREE.CylinderGeometry(.025, .035, .32, 6), M4(0, .62, -.47, -.9, 0, 0), W);
  const deer = ant => { const g = new GeoBuilder(), B = col(0x8a5a32), Lt = col(0xd9c3a0), Dk = col(0x3a2a1c), A = col(0x9b8466);
    g.add(new THREE.SphereGeometry(1, 14, 9), M4(0, 1.05, -.05, 0, 0, 0, .28, .3, .62), B);
    g.add(new THREE.SphereGeometry(1, 12, 8), M4(0, 1.06, .38, 0, 0, 0, .27, .31, .3), B);
    g.add(new THREE.SphereGeometry(1, 10, 6), M4(0, 1.0, .1, 0, 0, 0, .22, .2, .5), Lt);
    g.add(new THREE.SphereGeometry(.11, 8, 6), M4(0, 1.12, -.66), Lt);
    g.add(new THREE.CylinderGeometry(.08, .12, .56, 8), M4(0, 1.38, .62, .62, 0, 0), B);
    g.add(new THREE.SphereGeometry(1, 10, 8), M4(0, 1.62, .8, .35, 0, 0, .12, .13, .22), B);
    g.add(new THREE.SphereGeometry(.035, 6, 4), M4(0, 1.56, 1.0), Dk);
    for (const s of [-1, 1]){ g.add(new THREE.BoxGeometry(.05, .15, .09), M4(s * .11, 1.76, .72, 0, 0, s * .5), B); g.add(new THREE.SphereGeometry(.025, 6, 4), M4(s * .08, 1.67, .86), Dk);
      if (ant){ g.add(new THREE.CylinderGeometry(.018, .025, .42, 5), M4(s * .1, 1.92, .7, -.2, 0, s * .35), A); g.add(new THREE.CylinderGeometry(.014, .018, .2, 5), M4(s * .17, 2.02, .8, .7, 0, s * .2), A); g.add(new THREE.CylinderGeometry(.014, .018, .18, 5), M4(s * .2, 2.08, .62, -.5, 0, s * .5), A); } }
    return g.build(); };
  return { dog: dog.build(), deerA: deer(true), deerB: deer(false) };
}
const DOG_C = [0xc8913a, 0x2a2522, 0xe9e4da, 0x8a5a32, 0xb0a79a].map(c => new THREE.Color(c));
function animalBuild(){
  if (AN.built) return; AN.built = true;
  const G = animalGeos(), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
  const mk = (geo, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = true; m.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(m); return m; };
  AN.dogM = mk(G.dog, 12); AN.deerAM = mk(G.deerA, 10); AN.deerBM = mk(G.deerB, 10);
  const leg = new THREE.BoxGeometry(1, 1, 1); leg.translate(0, -.5, 0);
  AN.legM = mk(leg, 128);
  const lg = new THREE.BufferGeometry(); AN.leashPos = new Float32Array(12 * 6); lg.setAttribute('position', new THREE.BufferAttribute(AN.leashPos, 3)); lg.setDrawRange(0, 0);
  AN.leash = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x8a1d1d })); AN.leash.frustumCulled = false; scene.add(AN.leash);
}
function spawnAnimal(kind, x, z, extra){ const a = { kind, x, z, yaw: rand() * 6.28, sp: 0, st: kind === 'dog' ? 'follow' : 'graze', t: RR(1, 4), ph: rand() * 6, scareT: 0, threat: null, v: rand() < .4 ? 0 : 1, color: pick(DOG_C), ...extra }; AN.list.push(a); return a; }
function animalSpawner(){
  const P = player, p = nowPos(), g = gridAt(p.x, p.z, 0);
  for (let i = AN.list.length - 1; i >= 0; i--){ const a = AN.list[i], d = Math.hypot(a.x - p.x, a.z - p.z); if (d > 190 || (a.kind === 'dog' && !a.owner && d > 110)){ if (a.owner) a.owner.dog = null; AN.list.splice(i, 1); } }
  const dogs = AN.list.filter(a => a.kind === 'dog').length, deer = AN.list.filter(a => a.kind === 'deer').length;
  if (g && dogs < (LOW ? 3 : 5)){
    for (const h of humans){ if (h.kind !== 'civ' || h.dead || h.dog || h.mission || h.state !== 'walk' || h.jog) continue; const hp = h.group.position, d = Math.hypot(hp.x - p.x, hp.z - p.z);
      if (d > 30 && d < 110){ const a = spawnAnimal('dog', hp.x + 1, hp.z, { owner: h }); h.dog = a; break; } }
  }
  if (!g && onLand(p.x, p.z) && p.z < -EDGE - 200 && deer < (LOW ? 4 : 7)){
    for (let k = 0; k < 6; k++){ const a0 = rand() * 6.28, r = RR(70, 140), x = p.x + Math.cos(a0) * r, z = p.z + Math.sin(a0) * r;
      if (!onLand(x, z, 10) || gridAt(x, z, 50) || roadNearest(x, z).d < 20 || hwNearest(x, z).d < 20 || mountY(x, z) > .3) continue;
      const n = 2 + (rand() < .5 ? 1 : 0); for (let q = 0; q < n; q++) spawnAnimal('deer', x + RR(-5, 5), z + RR(-5, 5), { v: q === 0 && rand() < .6 ? 0 : 1 }); break; }
  }
}
const _am = new THREE.Matrix4(), _al = new THREE.Matrix4(), _aq = new THREE.Quaternion(), _ae = new THREE.Euler(), _av = V3(), _as = V3();
function animalFrame(dt){
  if (!AN.built) animalBuild();
  AN.spawnT -= dt; if (AN.spawnT <= 0){ AN.spawnT = 1.5; animalSpawner(); }
  const P = player, p = nowPos(), pc = P.inCar ? P.car : null;
  let nd = 0, na = 0, nb = 0, nl = 0, ns = 0;
  for (const a of AN.list){
    const dog = a.kind === 'dog';
    a.scareT -= dt; a.t -= dt;
    // 위협: 빠른 차, 다가오는 플레이어
    for (const c of cars){ const sp = Math.abs(c.vF); if (sp < 4 || Math.abs(c.x - a.x) > 12 || Math.abs(c.z - a.z) > 12) continue; const d = Math.hypot(c.x - a.x, c.z - a.z);
      if (d < 2.2){ const s = (c.vx * (a.z - c.z) - c.vz * (a.x - c.x)) > 0 ? 1 : -1; a.x += -Math.cos(c.yaw) * s * 2.2; a.z += Math.sin(c.yaw) * s * 2.2; }
      if (d < 9){ a.scareT = dog ? 2.5 : 5; a.threat = { x: c.x, z: c.z }; } }
    if (!dog){ const d = Math.hypot(p.x - a.x, p.z - a.z); if (d < (pc ? 45 : 26) && (!pc || Math.abs(pc.vF) > 2)){ a.scareT = 5; a.threat = { x: p.x, z: p.z }; } }
    let tx = 0, tz = 0, want = 0;
    if (a.scareT > 0 && a.threat){ let dx = a.x - a.threat.x, dz = a.z - a.threat.z; const dd = Math.hypot(dx, dz) || 1; tx = dx / dd; tz = dz / dd; want = dog ? 6.5 : 10.5; a.st = dog && a.owner ? 'follow' : a.st; }
    else if (dog && a.owner){
      const h = a.owner;
      if (h.dead || !humans.includes(h)){ a.owner = null; a.st = 'wander'; a.t = 0; }
      else { const hp = h.group.position, hy = h.group.rotation.y, ox = hp.x + Math.cos(hy) * .95 - Math.sin(hy) * .5, oz = hp.z - Math.sin(hy) * .95 - Math.cos(hy) * .5, dx = ox - a.x, dz = oz - a.z, d = Math.hypot(dx, dz);
        if (d > 25){ a.x = ox; a.z = oz; } else if (d > .25){ tx = dx / d; tz = dz / d; want = clamp(d * 2.2, 0, h.state === 'flee' ? 6 : 3.5); } }
    } else {
      if (a.t <= 0){ a.t = RR(2, 6); a.st = rand() < (dog ? .55 : .45) ? 'walk' : 'graze'; a.wy = a.yaw + RR(-1.4, 1.4); }
      if (a.st === 'walk'){ tx = Math.sin(a.wy); tz = Math.cos(a.wy); want = dog ? 1.4 : 1.1; }
    }
    a.sp = damp(a.sp, want, want > a.sp ? 3 : 4, dt);
    if (want > .1) a.yaw += angDiff(a.yaw, Math.atan2(tx, tz)) * (1 - Math.exp(-(want > 4 ? 6 : 3) * dt));
    a.x += Math.sin(a.yaw) * a.sp * dt; a.z += Math.cos(a.yaw) * a.sp * dt;
    if (dog){ _av.set(a.x, 0, a.z); collideCircle(_av, .3); a.x = _av.x; a.z = _av.z; } else { const q = { x: a.x, z: a.z }; landClamp(q, 2); a.x = q.x; a.z = q.z; }
    const d2c = Math.hypot(a.x - camera.position.x, a.z - camera.position.z); if (d2c > 150) continue;
    a.ph += a.sp * dt * (dog ? 6.5 : 3.6);
    const amp = clamp(a.sp / (dog ? 3 : 6), 0, 1) * (a.sp > (dog ? 4 : 7) ? .95 : .55), y = groundY(a.x, a.z) + Math.abs(Math.sin(a.ph)) * .035 * amp;
    _aq.setFromEuler(_ae.set(0, a.yaw, 0)); _am.compose(_av.set(a.x, y, a.z), _aq, _as.set(1, 1, 1));
    const M = dog ? AN.dogM : a.v === 0 ? AN.deerAM : AN.deerBM, i = dog ? nd++ : a.v === 0 ? na++ : nb++;
    if (i >= M.instanceMatrix.count) continue;
    M.setMatrixAt(i, _am); M.setColorAt(i, dog ? a.color : _WHITE);
    const hips = dog ? [[.1, .36, .25], [-.1, .36, .25], [.1, .36, -.25], [-.1, .36, -.25]] : [[.15, .82, .4], [-.15, .82, .4], [.15, .82, -.42], [-.15, .82, -.42]];
    for (let k = 0; k < 4 && nl < 128; k++){ const sw = Math.sin(a.ph + (k === 0 || k === 3 ? 0 : Math.PI)) * amp * .7, h0 = hips[k];
      _al.compose(_av.set(h0[0], h0[1], h0[2]), _aq.setFromEuler(_ae.set(sw, 0, 0)), _as.set(dog ? .07 : .07, h0[1], dog ? .07 : .07)); _al.premultiply(_am); AN.legM.setMatrixAt(nl, _al); AN.legM.setColorAt(nl, dog ? a.color : _DEERLEG); nl++; }
    if (dog && a.owner && ns < 12){ const hp = a.owner.group.position, hy = a.owner.group.rotation.y, L = AN.leashPos, o = ns * 6;
      L[o] = hp.x + Math.cos(hy) * .28; L[o + 1] = hp.y + .95; L[o + 2] = hp.z - Math.sin(hy) * .28; L[o + 3] = a.x + Math.sin(a.yaw) * .36; L[o + 4] = y + .62; L[o + 5] = a.z + Math.cos(a.yaw) * .36; ns++; }
  }
  for (const [M, n] of [[AN.dogM, nd], [AN.deerAM, na], [AN.deerBM, nb], [AN.legM, nl]]){ M.count = Math.min(n, M.instanceMatrix.count); M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true; }
  AN.leash.geometry.setDrawRange(0, ns * 2); AN.leash.geometry.attributes.position.needsUpdate = true;
}
const _WHITE = new THREE.Color(1, 1, 1), _DEERLEG = new THREE.Color(0x7a4f2c);
const scareAroundL0 = scareAround;
scareAround = function(x, z, r){ scareAroundL0(x, z, r); for (const a of AN.list) if (Math.abs(a.x - x) < r && Math.abs(a.z - z) < r){ a.scareT = a.kind === 'dog' ? 3 : 6; a.threat = { x, z }; } };
const updateExtrasL0 = updateExtras;
updateExtras = function(dt){ updateExtrasL0(dt); animalFrame(dt); };
