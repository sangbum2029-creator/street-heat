// =================== 손맛: 맞는 느낌, 벌어지는 조준선, 반동, 긁히는 불꽃, 속도선, 실내에서 먹먹한 바깥 소리 ===================
const JU = { stop: 0, bloom: 0, scr: 0, deaf: 0, carT: 0, was: null, cross: [...$('cross').children] };
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- 히트스톱: 맞힌 순간 0.03초 멈칫 (혼자 할 때만) ----------
const stepJU = step;
step = function(dt){ if (JU.stop > 0){ JU.stop -= dt; if (!NET.on && !CALM) dt *= .07; } stepJU(dt); };
const damageHumanJU = damageHuman;
damageHuman = function(h, dmg, src, dir, head){
  const was = h.dead; damageHumanJU(h, dmg, src, dir, head);
  if (src === 'player' && !was && dmg >= 4){ JU.stop = h.dead ? .06 : .03; hitMarker(h.dead, head); if (head) sfx('head'); }
};
// ---------- 쏠 때: 조준선이 벌어지고, 총마다 다르게 튄다 ----------
const RECOIL = { pistol: [.012, 1.1, .3], smg: [.008, .5, .13], shotgun: [.02, 3.2, .7], rifle: [.01, .8, .16], sniper: [.006, 4, .8], rpg: [.02, 4.5, .8], laser: [.002, .15, .04] };
const playerShootJU = playerShoot;
playerShoot = function(w){
  const r = RECOIL[player.cur] || w.rec || RECOIL.pistol, w2 = w.rocket || w.laser ? w : Object.create(w, { spread: { value: w.spread * (1 + JU.bloom) * (player.onGround || player.inCar ? 1 : 1.8) } });
  playerShootJU(w2);
  JU.bloom = Math.min(1.6, JU.bloom + r[2]); cam.yaw += RR(-1, 1) * r[0]; if (!CALM && !cam.scope) camera.fov = Math.min(105, camera.fov + r[1]);
};
const crossDraw = () => {
  const P = player, w = curW(), [dot, l, r, t, b] = JU.cross; if (!b || P.inCar) return; const melee = !w || w.melee;
  for (const e of [l, r, t, b]) e.style.display = melee || cam.scope ? 'none' : ''; if (melee) return;
  const mv = Math.hypot(P.vx, P.vz) > 3, sp = w.spread * (isAiming() ? .55 : 1) * (mv ? 1.6 : 1) * (1 + JU.bloom) * (P.onGround ? 1 : 1.8), g = clamp(4 + sp * innerHeight / 2 / Math.tan(camera.fov * Math.PI / 360) * .9, 5, 90);
  l.style.transform = `translateX(${-g - 9}px)`; r.style.transform = `translateX(${g}px)`; t.style.transform = `translateY(${-g - 9}px)`; b.style.transform = `translateY(${g}px)`;
};
// ---------- 차: 부딪히거나 벽을 긁으면 불꽃, 미끄러지면 양쪽 바퀴에서 연기 ----------
function carSparks(x, y, z, nx, nz, n){
  for (let k = 0; k < n; k++) FXA.emit(x + RR(-.2, .2), y + RR(-.2, .3), z + RR(-.2, .2), nx * RR(1, 7) + RR(-3, 3), RR(1, 5), nz * RR(1, 7) + RR(-3, 3), RR(.2, .5), .11, .02, C_SPARK, 1, 14, .6);
}
const carPhysicsJU = carPhysics;
carPhysics = function(c, dt, thr, st, hb, boost){
  const mine = c.driver === 'player', vx = c.vx, vz = c.vz, hit = mine && c._jx !== undefined ? Math.hypot(vx - c._jx, vz - c._jz) : 0, ct = c.crashT;
  carPhysicsJU(c, dt, thr, st, hb, boost); if (!mine){ if (c.crashT > ct && c.group.visible) carSparks(c.x + Math.sin(c.yaw) * c.t.L * .45, c.y + .7, c.z + Math.cos(c.yaw) * c.t.L * .45, 0, 0, 6); return; }
  if (hit > 2.5){ const d = hit || 1, nx = (vx - c._jx) / d, nz = (vz - c._jz) / d; carSparks(c.x - nx * c.t.W * .6, c.y + .7, c.z - nz * c.t.W * .6, nx, nz, Math.min(22, 6 + hit * 1.4 | 0)); }
  const dx = c.vx - vx, dz = c.vz - vz, dv = Math.hypot(dx, dz), sp = Math.hypot(c.vx, c.vz);
  if (dv > 1.1 && c.y < 3 && !c.t.fly && !c.t.boat){ const nx = dx / dv, nz = dz / dv, side = Math.abs(nx * Math.sin(c.yaw) + nz * Math.cos(c.yaw)) < .7, r = side ? c.t.W * .55 : c.t.L * .5, x = c.x - nx * r, z = c.z - nz * r;
    if (bldNear(x, z, _near).some(B => x > B.x0 - 1 && x < B.x1 + 1 && z > B.z0 - 1 && z < B.z1 + 1)){ carSparks(x, c.y + .6, z, nx, nz, Math.min(20, 3 + dv * 2 | 0)); JU.scr -= dt; if (JU.scr <= 0 && sp > 4){ JU.scr = .09; sfx('scrape', x, z, clamp(sp / 20, .3, 1)); if (IS_TOUCH && navigator.vibrate) try { navigator.vibrate(12); } catch (e){} } } }
  if (hb && Math.abs(c.vF) > 7 && c.y < .1 && !c.t.fly && !c.t.boat && rand() < .7){ const s = Math.sin(c.yaw), q = Math.cos(c.yaw); for (const k of [-1, 1]) FXN.emit(c.x - s * c.t.L * .38 + q * k * c.t.W * .42, c.y + .25, c.z - q * c.t.L * .38 - s * k * c.t.W * .42, RR(-.6, .6), RR(.4, 1.1), RR(-.6, .6), RR(.7, 1.4), .5, 2.6, C_WSMOKE, .4, -.2, 1.4); }
  c._jx = c.vx; c._jz = c.vz;
};
// ---------- 속도선: 빠를수록 길어지는 공기 줄무늬 ----------
const STREAK = (() => {
  const n = LOW ? 70 : 130, base = new Float32Array(n * 6), end = new Float32Array(n * 2); for (let i = 0; i < n; i++){ const p = [rand() * 44, rand() * 20, rand() * 44]; for (let k = 0; k < 2; k++){ base.set(p, (i * 2 + k) * 3); end[i * 2 + k] = k; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(base, 3)); g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: V3() }, uD: { value: V3() }, uA: { value: 0 } },
    vertexShader: `uniform vec3 uC, uD; uniform float uA; attribute float aEnd; varying float vA; void main(){ vec3 R = vec3(22., 10., 22.); vec3 p = uC + mod(position - uC + R, 2. * R) - R; float d = length((p - uC).xz); vA = uA * smoothstep(3.5, 9., d) * (1. - smoothstep(15., 22., d)) * (1. - aEnd); gl_Position = projectionMatrix * viewMatrix * vec4(p + uD * aEnd, 1.); }`,
    fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(1., .97, .9, vA); }` })); m.frustumCulled = false; m.visible = false; scene.add(m); return m;
})();
const _jv = V3();
function streakFrame(dt){
  const P = player, c = P.inCar ? P.car : null, fly = c && (c.t.fly || c.t.vtol); if (c) _jv.set(c.vx, c.hr ? c.hr.vy || 0 : 0, c.vz); else if (CHUTE.on) _jv.set(P.vx, P.vy, P.vz); else _jv.set(0, 0, 0);
  const v = _jv.length(), a = CALM ? 0 : fly ? clamp((v - 45) / 90, 0, 1) * .5 : c ? clamp((v - 31) / 26, 0, 1) * .38 + (P.boosting ? .12 : 0) : clamp((v - 24) / 20, 0, 1) * .5, U = STREAK.material.uniforms;
  U.uA.value = damp(U.uA.value, a, 5, dt); STREAK.visible = U.uA.value > .01; if (!STREAK.visible) return; U.uC.value.copy(camera.position); U.uD.value.copy(_jv).multiplyScalar(-Math.min(.07, 5 / Math.max(v, 1)));
}
// ---------- 소리: 건물에 들어가면 바깥이 먹먹하고, 가까운 폭발 뒤엔 귀가 잠깐 멍하다 ----------
const fxExplosionJU = fxExplosion;
fxExplosion = function(x, y, z){ fxExplosionJU(x, y, z); if (player && Math.hypot(x - camera.position.x, z - camera.position.z) < 13) JU.deaf = 1; };
function soundFrame(dt){
  if (!AU.ctx || !AU.mf) return; const t = AU.ctx.currentTime, inn = !!ROOM.cur; JU.deaf = Math.max(0, JU.deaf - dt * .8);
  AU.mf.frequency.setTargetAtTime(JU.deaf > .05 ? 20000 * Math.pow(.022, JU.deaf) : 20000, t, .05); AU.ambF.frequency.setTargetAtTime(inn ? 105 : 320, t, .15); AU.ambG.gain.setTargetAtTime(inn ? .1 : .05, t, .15);
  if (inn){ JU.carT -= dt; if (JU.carT <= 0){ JU.carT = RR(2.5, 7); if (!AU.muted){ noiseHit(RR(1.2, 2.2), 150, 'lowpass', .28); if (rand() < .4) tone(210, 205, .3, .03, 'sine', .4); } } }
}
// ---------- 엎드려 숨는 자세 ----------
const animHumanJU = animHuman;
animHuman = function(h, dt){ animHumanJU(h, dt); const a = h.anim, k = a.crouch || 0; if (k < .02 || a.dead || a.ride || a.sit) return; const B = h.bones, L = (i, x) => { B[i].rotation.x = lerp(B[i].rotation.x, x, k); };
  B[HB.hips].position.y -= .4 * k; L(HB.thighL, -1.5); L(HB.thighR, -.75); L(HB.shinL, 1.75); L(HB.shinR, 1.85); L(HB.footL, -.2); L(HB.footR, -.9); B[HB.spine].rotation.x += .32 * k; };

const updateExtrasJU = updateExtras;
updateExtras = function(dt){ updateExtrasJU(dt); JU.bloom = Math.max(0, JU.bloom - dt * (isAiming() ? 4.2 : 3)); guard('조준선', crossDraw); guard('속도선', () => streakFrame(dt)); guard('소리', () => soundFrame(dt)); };
