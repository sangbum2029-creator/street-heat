// =================== 자국(데칼)·투척물·팝업·피격 표시 ===================
function blotTex(size, rings){
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  for (const [r0, a, colr] of rings){ const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2 * r0); gr.addColorStop(0, `rgba(${colr},${a})`); gr.addColorStop(1, `rgba(${colr},0)`); g.fillStyle = gr; g.fillRect(0, 0, size, size); }
  return new THREE.CanvasTexture(c);
}
class DecalPool {
  constructor(max, tex, opacity = 1){
    this.max = max; this.i = 0; this.n = 0;
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), max);
    this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; scene.add(this.mesh);
  }
  add(pos, quat, sx, sy){
    _m1.compose(pos, quat, _v2.set(sx, sy, 1)); this.mesh.setMatrixAt(this.i, _m1);
    this.i = (this.i + 1) % this.max; this.n = Math.min(this.n + 1, this.max); this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true;
  }
}
let holes, skids, scorches;
const _dq = new THREE.Quaternion(), _dn = V3(), _dp = V3(), _Z = V3(0, 0, 1), FLAT = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
function decalsInit(){
  holes = new DecalPool(LOW ? 80 : 160, blotTex(64, [[.45, 1, '20,18,16'], [1, .35, '40,36,32']]));
  const sc = document.createElement('canvas'); sc.width = 16; sc.height = 64; const sg = sc.getContext('2d'); sg.fillStyle = 'rgba(15,15,15,.75)'; sg.fillRect(2, 0, 12, 64);
  skids = new DecalPool(LOW ? 220 : 420, new THREE.CanvasTexture(sc), .55);
  scorches = new DecalPool(24, blotTex(128, [[1, .9, '12,10,8'], [.55, .6, '5,5,5']]));
}
function bulletDecal(x, y, z){
  if (!holes) return;
  if (y < .16 || bldNear(x, z, _near).some(B => B.flat && Math.abs(y - B.h) < .03 && x > B.x0 && x < B.x1 && z > B.z0 && z < B.z1)){ _dn.set(0, 1, 0); }
  else {
    let best = null, bd = .35;
    for (const B of bldNear(x, z, _near)){
      if (x < B.x0 - .2 || x > B.x1 + .2 || z < B.z0 - .2 || z > B.z1 + .2 || y > B.h + .7) continue;
      const cand = [[Math.abs(x - B.x0), -1, 0, 0], [Math.abs(x - B.x1), 1, 0, 0], [Math.abs(z - B.z0), 0, 0, -1], [Math.abs(z - B.z1), 0, 0, 1]];
      for (const [d, nx, ny, nz] of cand) if (d < bd){ bd = d; best = [nx, ny, nz]; }
    }
    if (!best) return; _dn.set(...best);
  }
  _dq.setFromUnitVectors(_Z, _dn); _dp.set(x, y, z).addScaledVector(_dn, .02);
  holes.add(_dp, _dq, .24, .24); return true;
}
function skidMark(x, z, yaw, len){ if (!skids) return; _dq.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, yaw, 'YXZ')); _dp.set(x, .035, z); skids.add(_dp, _dq, .26, len); }
function scorchMark(x, z){ if (!scorches) return; _dq.copy(FLAT); _dp.set(x, .04, z); const s = RR(5, 7); scorches.add(_dp, _dq, s, s); }

// ---------- 수류탄·로켓 ----------
const projs = [];
const GREN_GEO = new THREE.SphereGeometry(.1, 10, 8), GREN_MAT = new THREE.MeshStandardMaterial({ color: 0x3d4a2c, roughness: .6 });
const ROCKET_GEO = (() => { const g = new GeoBuilder(); g.add(cylG(.06, .06, .5, 8), M4(0, 0, 0, Math.PI / 2), col(0x5a6040)); g.add(coneG(.07, .18, 8), M4(0, 0, .34, Math.PI / 2), col(0x8a2a1a)); return g.build(); })();
function throwGrenade(){
  const P = player; if (P.grenades <= 0 || P.inCar || P.dead){ if (P.grenades <= 0) notify('수류탄이 없어요', 1.5); return; }
  P.grenades--; P.anim.punch = 1; lastPlayerShotT = gameT;
  camera.getWorldDirection(_v1);
  const m = new THREE.Mesh(GREN_GEO, GREN_MAT); m.castShadow = true; scene.add(m);
  const pos = P.pos.clone().add(V3(0, 1.6, 0)).addScaledVector(_v1, .6);
  const vel = _v1.clone().multiplyScalar(17); vel.y += 4.5; vel.x += P.vx * .5; vel.z += P.vz * .5;
  projs.push({ type: 'gren', mesh: m, pos, vel, t: 0, fuse: 2.3, src: 'player' });
  if (NET.on) netSend({ t: 'gren', p: [r2(pos.x), r2(pos.y), r2(pos.z)], v: [r2(vel.x), r2(vel.y), r2(vel.z)] });
  updateHUD(true);
}
function fireRocket(origin, dir, src){
  const m = new THREE.Mesh(ROCKET_GEO, CAR_MAT); scene.add(m);
  projs.push({ type: 'rocket', mesh: m, pos: origin.clone(), vel: dir.clone().multiplyScalar(48), t: 0, fuse: 4, src });
  sfx('shotgun', origin.x, origin.z, .8); noiseHitSafe(.8, 900, 'bandpass', .5);
}
function noiseHitSafe(...a){ if (AU.ctx && !AU.muted) noiseHit(...a); }
function blowUp(x, y, z, src){
  fxExplosion(x, y, z); sfx('boom', x, z); explosionDamage(x, z, 8.5, src, null); scorchMark(x, z);
}
const _pr = V3(), _gp = { x: 0, y: 0, z: 0, rf: true };
function updateProjectiles(dt){
  for (let i = projs.length - 1; i >= 0; i--){
    const p = projs[i]; p.t += dt;
    if (p.type === 'gren'){
      p.vel.y -= 18 * dt; p.pos.addScaledVector(p.vel, dt);
      const gy = footY(p.pos.x, p.pos.z, p.pos.y);
      if (p.pos.y < gy + .1){ p.pos.y = gy + .1; if (p.vel.y < 0) p.vel.y *= -.35; p.vel.x *= .72; p.vel.z *= .72; if (Math.abs(p.vel.y) > 1.5) sfx('door', p.pos.x, p.pos.z, .3); }
      _gp.x = p.pos.x; _gp.z = p.pos.z; _gp.y = p.pos.y; const n = collideCircle(_gp, .12);
      if (n && p.pos.y < 60){ p.pos.x = _gp.x; p.pos.z = _gp.z; const vn = p.vel.x * n.x + p.vel.z * n.z; if (vn < 0){ p.vel.x -= n.x * vn * 1.6; p.vel.z -= n.z * vn * 1.6; } }
      p.mesh.position.copy(p.pos); p.mesh.rotation.x += dt * 8;
      if (Math.floor(p.t * 4) !== Math.floor((p.t - dt) * 4)) FXA.emit(p.pos.x, p.pos.y + .1, p.pos.z, 0, .5, 0, .15, .25, .05, C_SPARK, 1);
      if (p.t >= p.fuse){ blowUp(p.pos.x, p.pos.y, p.pos.z, p.src); scene.remove(p.mesh); projs.splice(i, 1); }
    } else {
      p.vel.y -= 1.5 * dt;
      const step = p.vel.length() * dt; _rd.copy(p.vel).normalize();
      const r = raycastWorld(p.pos, _rd, step, p.src === 'player' ? player : null);
      FXN.emit(p.pos.x, p.pos.y, p.pos.z, RR(-.3, .3), RR(.2, .6), RR(-.3, .3), RR(.8, 1.4), .3, 1.6, C_WSMOKE, .55, -.2, 1.5);
      FXA.emit(p.pos.x, p.pos.y, p.pos.z, 0, 0, 0, .08, .5, .2, C_FIRE, 1);
      if (r.type !== 'none' || p.t > p.fuse || p.pos.y < groundY(p.pos.x, p.pos.z)){
        const pt = r.type !== 'none' ? r.point : p.pos;
        if (r.type === 'car') carDamage(r.obj, 400, p.src); if (r.type === 'heli') heliDamage(r.obj, 600, p.src);
        blowUp(pt.x, Math.max(pt.y, .2), pt.z, p.src); scene.remove(p.mesh); projs.splice(i, 1); continue;
      }
      p.pos.addScaledVector(p.vel, dt); p.mesh.position.copy(p.pos); _pr.copy(p.pos).add(p.vel); p.mesh.lookAt(_pr);
    }
  }
}

// ---------- 떠오르는 글자 ----------
const popsEl = $('pops'), pops = [];
for (let i = 0; i < 10; i++){ const d = document.createElement('div'); d.style.display = 'none'; popsEl.append(d); pops.push({ el: d, t: 9, p: V3() }); }
let popI = 0;
function popText(x, y, z, text, color = '#7cf29a'){
  const p = pops[popI++ % pops.length]; p.t = 0; p.p.set(x, y, z); p.el.textContent = text; p.el.style.color = color; p.el.style.display = 'none';   // 자리가 정해진 다음에 보인다. 그 전에는 화면 구석에 한순간 번쩍인다
}
const _pp = V3();
function updatePops(dt){
  for (const p of pops){ if (p.t > 1.3){ if (p.el.style.display !== 'none') p.el.style.display = 'none'; continue; }
    p.t += dt; _pp.copy(p.p); _pp.y += p.t * .9; _pp.project(camera);
    if (_pp.z > 1){ p.el.style.display = 'none'; continue; }
    const x = (_pp.x * .5 + .5) * innerWidth, y = (-_pp.y * .5 + .5) * innerHeight;
    p.el.style.display = ''; p.el.style.opacity = String(1 - Math.max(0, p.t - .8) / .5); p.el.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`; }
}
// ---------- 피격 방향 ----------
const dmgEls = [...$('dmgdir').children]; let dmgI = 0;
function showDamageDir(fx, fz){
  if (fx === undefined) return;
  const px = player.inCar ? player.car.x : player.pos.x, pz = player.inCar ? player.car.z : player.pos.z;
  const rel = angDiff(cam.yaw, Math.atan2(fx - px, fz - pz));
  const el = dmgEls[dmgI++ % dmgEls.length]; el.style.transition = 'none'; el.style.opacity = '1'; el.style.transform = `rotate(${-rel}rad)`;
  void el.offsetWidth; el.style.transition = ''; setTimeout(() => { el.style.opacity = '0'; }, 250);
}
// ---------- 조준 대상 정보·시민 강도 ----------
let aimScanT = 0, aimTarget = null;
const tinfo = $('tinfo');
function updateAimInfo(dt){
  aimScanT -= dt;
  const P = player, aiming = !P.inCar && !P.dead && P.anim.aim > .5;
  if (!aiming){ if (aimTarget){ aimTarget = null; tinfo.classList.add('hidden'); hud.cross.classList.remove('hot'); } return; }
  if (aimScanT > 0) return; aimScanT = .1;
  camera.getWorldDirection(_v1);
  const o = camera.position.clone().addScaledVector(_v1, camera.position.distanceTo(P.pos) * .9);
  const r = raycastWorld(o, _v1, 90, P);
  aimTarget = r.type === 'human' ? r.obj : null;
  tinfo.classList.toggle('hidden', !aimTarget);
  hud.cross.classList.toggle('hot', !!aimTarget && (aimTarget.hostile || aimTarget.kind !== 'civ'));
  if (aimTarget){ tinfo.firstChild.style.width = Math.max(0, aimTarget.hp / aimTarget.maxHp * 100) + '%';
    const h = aimTarget, d = h.group.position.distanceTo(P.pos);
    if (h.kind === 'civ' && d < 16 && (h.state === 'walk' || h.state === 'idle')){ h.state = 'handsup'; h.huT = 2.6; h.anim.handsUp = true;
      if (!h.mugged){ h.mugged = true; dropPickup('cash', h.group.position.x, h.group.position.z, Math.round(RR(15, 90))); notify('시민이 손을 들고 돈을 떨어뜨렸어요'); if (copsNear(h.group.position, 35)) addHeat(.8, 1); } } }
}
// ---------- 화면 효과 ----------
let lastFilter = '';
function updateScreenFx(){
  const P = player, f = P.dead && !SV.on && !lsView() ? 'grayscale(1) contrast(1.15) brightness(.9)' : P.hp < 25 ? 'saturate(.45)' : '';
  if (f !== lastFilter){ canvas.style.filter = f; lastFilter = f; }
}
