// =================== 사람 모델 2: 매끄러운 피부 + 얼굴 + 손가락 ===================
class SkinB {
  constructor(){ this.p = []; this.n = []; this.c = []; this.si = []; this.sw = []; this.idx = []; this.uv = []; this.count = 0; this.ao = null; this.cuv = null; }
  v(x, y, z, nx, ny, nz, c, b0, b1 = b0, w = 0){ this.p.push(x, y, z); this.n.push(nx, ny, nz); const k = this.ao ? this.ao(x, y, z) : 1; this.c.push(c.r * k, c.g * k, c.b * k); this.si.push(b0, b1, 0, 0); this.sw.push(1 - w, w, 0, 0);
    const t = this.cuv; this.uv.push(t ? t[0] : .04, t ? t[1] : .04); return this.count++; }
  geo(g, m, color, bone, uvf){
    const pos = g.attributes.position, nor = g.attributes.normal, uva = g.attributes.uv, nm = new THREE.Matrix3().getNormalMatrix(m), c = color instanceof THREE.Color ? color : col(color), v = V3(), nn = V3(), base = this.count;
    for (let i = 0; i < pos.count; i++){ if (uvf) this.cuv = uvf(pos.getX(i), pos.getY(i), pos.getZ(i), uva ? uva.getX(i) : 0, uva ? uva.getY(i) : 0); v.fromBufferAttribute(pos, i).applyMatrix4(m); nn.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); this.v(v.x, v.y, v.z, nn.x, nn.y, nn.z, c, bone); }
    this.cuv = null;
    if (g.index) for (let i = 0; i < g.index.count; i++) this.idx.push(base + g.index.getX(i)); else for (let i = 0; i < pos.count; i++) this.idx.push(base + i);
  }
  // rings: 위→아래 [{y, cx, cz, rx, rz}], colorFn(k, x, y, z) → Color, wFn(y) → [b0, b1, w]
  tube(rings, seg, colorFn, wFn, capTop, capBot){
    const R = rings.length, P = [];
    for (const r of rings) for (let j = 0; j < seg; j++){ const t = j / seg * Math.PI * 2; P.push([r.cx + Math.cos(t) * r.rx, r.y, r.cz + Math.sin(t) * r.rz]); }
    const base = this.count, at = (k, j) => P[clamp(k, 0, R - 1) * seg + ((j + seg) % seg)];
    for (let k = 0; k < R; k++){ const [b0, b1, w] = wFn(rings[k].y);
      for (let j = 0; j < seg; j++){ const p = at(k, j), a1 = at(k, j + 1), a0 = at(k, j - 1), u1 = at(k - 1, j), d1 = at(k + 1, j);
        const tx = a1[0] - a0[0], ty = a1[1] - a0[1], tz = a1[2] - a0[2], sx = u1[0] - d1[0], sy = u1[1] - d1[1], sz = u1[2] - d1[2];
        let nx = ty * sz - tz * sy, ny = tz * sx - tx * sz, nz = tx * sy - ty * sx; const r = rings[k];
        if (nx * (p[0] - r.cx) + nz * (p[2] - r.cz) < 0){ nx = -nx; ny = -ny; nz = -nz; } const l = Math.hypot(nx, ny, nz) || 1;
        this.v(p[0], p[1], p[2], nx / l, ny / l, nz / l, colorFn(k, p[0], p[1], p[2]), b0, b1, w); } }
    for (let k = 0; k < R - 1; k++) for (let j = 0; j < seg; j++){ const a = base + k * seg + j, b = base + k * seg + (j + 1) % seg, c = a + seg, d = b + seg; this.idx.push(a, b, c, b, d, c); }
    const cap = (k, up) => { const r = rings[k], [b0, b1, w] = wFn(r.y), ci = this.v(r.cx, r.y, r.cz, 0, up ? 1 : -1, 0, colorFn(k, r.cx, r.y, r.cz), b0, b1, w);
      for (let j = 0; j < seg; j++){ const a = base + k * seg + j, b = base + k * seg + (j + 1) % seg; if (up) this.idx.push(ci, b, a); else this.idx.push(ci, a, b); } };
    if (capTop) cap(0, true); if (capBot) cap(R - 1, false);
  }
  build(){
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4));
    g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1)); g.computeBoundingSphere(); return g;
  }
}
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const HAIRSTY = ['short', 'short', 'buzz', 'long', 'ponytail', 'bald'];
function randomOutfit2(kind){
  const o = randomOutfit0(kind);
  if (kind === 'civ'){
    if (o.fem) o.hairStyle = pick(['long', 'long', 'ponytail', 'bob', 'bob', 'bun', 'short']); else o.hairStyle = pick(['short', 'short', 'side', 'buzz', 'bald', 'curly', 'side']);
    o.beard = !o.fem && rand() < .22; o.glasses = rand() < .14; o.pack = rand() < .16; o.cap = !o.fem && !o.tie && rand() < .14 ? pick(['#1d3a6b', '#b8261b', '#222', '#2f7a3a']) : null;
    o.shorts = !o.skirt && rand() < .12; o.jog = false;
    if (rand() < .1){ o.jog = true; o.top = pick(['#ff5a5a', '#3aa0ff', '#f2f2f2', '#2ecc71', '#ffb347']); o.sleeve = 'tank'; o.shorts = true; o.skirt = false; o.pants = pick(['#1f1f24', '#2b3a55']); o.shoes = pick(['#f2f2f2', '#ff6f91', '#3aa0ff']); o.tee = null; o.tie = null; o.pack = false; }
  }
  if (kind === 'gang') o.beard = rand() < .4;
  if (kind === 'boss'){ o.beard = true; o.glasses = true; }
  o.face = o.fem ? 2 + (rand() < .5 ? 1 : 0) : (o.beard || rand() < .3 ? 1 : 0);
  o.key = JSON.stringify(o);
  return o;
}
function makeHumanGeo2(o){
  const g = new SkinB(), S = col(o.skin), T = col(o.top), P = col(o.pants), F = col(o.shoes), Hc = col(o.hair), dark = col(0x141414);
  const fem = !!o.fem, swM = fem ? .9 : 1;
  const lip = S.clone().lerp(col(0xb05050), .35);
  g.ao = qBodyAO;
  // 몸통
  const tr = [[1.52, .05, .048, 0], [1.485, .085, .066, -.006], [1.45, .155 * swM, .084, -.012], [1.40, .176 * swM, .1, -.002], [1.32, .17 * swM, fem ? .118 : .111, .012], [1.24, .158 * swM, fem ? .112 : .107, .012],
    [1.16, (fem ? .132 : .146), .099, .006], [1.08, (fem ? .124 : .139), .094, .004], [1.0, (fem ? .158 : .15), .1, 0], [.93, (fem ? .176 : .164), .108, -.008], [.87, .15, .1, -.01], [.83, .1, .075, -.005]]
    .map(([y, rx, rz, cz]) => ({ y, cx: 0, cz, rx, rz }));
  const torsoCol = (k, x, y, z) => {
    if (y > 1.49) return S;
    if (o.sleeve === 'tank' && y > 1.37 && Math.abs(x) > .09) return S;
    if (y < .99) return o.skirt ? T : P;
    if (y < 1.02 && o.belt !== false) return col(0x1f1a16);
    if (o.tee && z > .045 && Math.abs(x) < .052 && y < 1.46) return col(o.tee);
    if (o.tie && z > .06 && Math.abs(x) < .016 && y > 1.1 && y < 1.45) return col(o.tie);
    return T;
  };
  g.tube(tr, 22, torsoCol, y => y >= 1.46 ? [3, 4, ss(1.46, 1.52, y)] : y >= 1.22 ? [3, 3, 0] : y >= 1.14 ? [2, 3, ss(1.14, 1.22, y)] : y >= 1.04 ? [2, 2, 0] : y >= .96 ? [1, 2, ss(.96, 1.04, y)] : [1, 1, 0], false, true);
  // 목
  g.tube([[1.61, .052], [1.56, .056], [1.5, .061]].map(([y, r]) => ({ y, cx: 0, cz: .0, rx: r, rz: r * .95 })), 14, () => S, y => [4, 5, ss(1.56, 1.6, y)], false, false);
  if (o.sleeve !== 'tank' && !o.vest) g.tube([[1.515, .066, .062], [1.47, .095, .078]].map(([y, rx, rz]) => ({ y, cx: 0, cz: -.004, rx, rz })), 16, () => o.tee && !o.tie ? T : T, y => y > 1.49 ? [3, 4, .5] : [3, 3, 0], false, false);
  // 다리
  const LR = [[.97, .082, .088, .086, -.005], [.9, .086, .088, .092, 0], [.8, .079, .08, .094, .005], [.7, .07, .072, .093, .008], [.6, .058, .06, .092, .008], [.52, .049, .052, .09, .006],
    [.46, .05, .054, .09, -.002], [.38, .054, .058, .09, -.012], [.28, .046, .048, .09, -.01], [.18, .037, .038, .09, -.006], [.11, .031, .033, .09, -.004]];
  for (const s of [1, -1]){
    const th = s > 0 ? 12 : 15, sh = th + 1, ft = th + 2;
    const legCol = (k, x, y) => o.skirt ? S : (o.shorts && y < .6) ? S : P;
    g.tube(LR.map(([y, rx, rz, cx, cz]) => ({ y, cx: cx * s, cz, rx, rz })), 16, legCol,
      y => y >= .88 ? [1, th, ss(.97, .88, y)] : y >= .56 ? [th, th, 0] : y >= .46 ? [th, sh, ss(.56, .46, y)] : y >= .14 ? [sh, sh, 0] : [sh, ft, ss(.14, .08, y)], false, false);
    if (o.shorts) g.tube([[.62, .064], [.585, .062]].map(([y, r]) => ({ y, cx: .092 * s, cz: .008, rx: r, rz: r })), 12, () => P, () => [th, th, 0], false, false);
    // 신발
    g.geo(new THREE.SphereGeometry(1, 14, 8), M4(.09 * s, .048, .045, 0, 0, 0, .046, .043, .118), F, ft);
    g.geo(new THREE.BoxGeometry(.08, .05, .08), M4(.09 * s, .035, -.03), F, ft);
    g.geo(new THREE.CylinderGeometry(.047, .047, .018, 12), M4(.09 * s, .009, .03, 0, 0, 0, 1, 1, 2.55), F.clone().multiplyScalar(.55).addScalar(.06), ft);
  }
  if (o.skirt) g.tube([[1.0, .156, .104], [.8, .2, .15], [.64, .235, .18]].map(([y, rx, rz]) => ({ y, cx: 0, cz: -.005, rx, rz })), 16, () => T, () => [1, 1, 0], false, false);
  // 팔
  const AR = [[1.465, .046, .05, .172, 0], [1.43, .054, .056, .196, 0], [1.36, .051, .053, .204, 0], [1.28, .045, .047, .205, .002], [1.2, .039, .041, .203, .002], [1.15, .036, .038, .202, 0],
    [1.1, .039, .04, .201, .004], [1.02, .036, .034, .2, .004], [.95, .028, .024, .2, .002], [.915, .026, .021, .2, 0]];
  for (const s of [1, -1]){
    const A = s > 0 ? 6 : 9, Fa = A + 1, Hd = A + 2;
    const slv = o.sleeve === 'long' ? .955 : o.sleeve === 'short' ? 1.27 : 1.43;
    g.tube(AR.map(([y, rx, rz, cx, cz]) => ({ y, cx: cx * s * (y > 1.4 ? swM * .98 + .02 : 1), cz, rx, rz })), 14, (k, x, y) => y > slv ? T : S,
      y => y >= 1.4 ? [3, A, ss(1.47, 1.4, y)] : y >= 1.19 ? [A, A, 0] : y >= 1.11 ? [A, Fa, ss(1.19, 1.11, y)] : y >= .945 ? [Fa, Fa, 0] : [Fa, Hd, ss(.945, .915, y)], false, false);
    if (o.sleeve !== 'tank'){ const cy = slv + .015, rr = slv > 1 ? .049 : .032; g.tube([[cy + .012, rr + .007], [cy - .012, rr + .007]].map(([y, r]) => ({ y, cx: .202 * s, cz: .002, rx: r, rz: r })), 10, () => T, () => slv > 1 ? [A, A, 0] : [Fa, Fa, 0], false, false); }
    // 손 (손바닥 + 손가락 + 엄지)
    g.geo(new THREE.SphereGeometry(1, 10, 8), M4(.2 * s, .865, .006, 0, 0, 0, .036, .05, .019), S, Hd);
    for (let f = 0; f < 4; f++) g.geo(new THREE.CapsuleGeometry(.0085, .038 - Math.abs(f - 1.5) * .006, 2, 6), M4(.2 * s + (f - 1.5) * .0145 * s, .8, .015, -.28, 0, 0), S, Hd);
    g.geo(new THREE.CapsuleGeometry(.009, .03, 2, 6), M4(.2 * s - .03 * s, .845, .026, -.35, 0, .55 * s), S, Hd);
  }
  qHead(g, o, S, Hc, lip, dark, fem);
  // 소품: 경찰 장비, 조끼, 배낭
  if (o.cop){ g.geo(new THREE.BoxGeometry(.045, .055, .02), M4(.075, 1.37, .118), col(0xd8b54a), 3); g.geo(new THREE.BoxGeometry(.05, .085, .03), M4(-.08, 1.35, .11), dark, 3); g.geo(new THREE.BoxGeometry(.06, .11, .065), M4(-.155, .95, .04), dark, 1); }
  if (o.vest){ g.tube([[1.43, .168, .112], [1.3, .176, .124], [1.1, .158, .112]].map(([y, rx, rz]) => ({ y, cx: 0, cz: .008, rx, rz })), 16, () => col(o.vest), y => y > 1.22 ? [3, 3, 0] : [2, 3, ss(1.14, 1.22, y)], true, true); g.geo(new THREE.BoxGeometry(.2, .04, .01), M4(0, 1.34, .135), col(0xd8d8d8), 3); }
  if (o.pack){ const pc = col(pick(['#2b3a55', '#7a2e12', '#1f1f24', '#3d5a3a'])); g.geo(new THREE.BoxGeometry(.25, .32, .11), M4(0, 1.24, -.155), pc, 3); for (const s of [1, -1]) g.geo(new THREE.BoxGeometry(.03, .3, .02), M4(.1 * s, 1.3, .1, .1, 0, 0), pc, 3); }
  g.ao = null;
  return g.build();
}

// ---------- 자연스러운 동작 ----------
const PHONE_GEO = (() => { const g = new GeoBuilder(); g.add(new THREE.BoxGeometry(.035, .012, .075), M4(0, 0, .02), col(0x111111)); g.add(new THREE.BoxGeometry(.03, .013, .062), M4(0, .001, .02), col(0x2a5fb0)); return g.build(); })();
const UMB_GEO = (() => { const g = new GeoBuilder(); g.add(new THREE.CylinderGeometry(.008, .008, .9, 5), M4(0, .4, 0), col(0x222222)); g.add(new THREE.ConeGeometry(.55, .22, 10, 1, true), M4(0, .9, 0), col(0x1d3a6b)); g.add(new THREE.ConeGeometry(.55, .22, 10, 1, true), M4(0, .9, 0, Math.PI, 0, 0, 1, .1, 1), col(0x1d3a6b)); return g.build(); })();
const BAT_GEO = (() => { const g = new GeoBuilder(); g.add(new THREE.CylinderGeometry(.03, .016, .78, 8), M4(0, 0, .3, Math.PI / 2), col(0xc89a5a)); g.add(new THREE.CylinderGeometry(.02, .02, .12, 6), M4(0, 0, -.05, Math.PI / 2), col(0x2a2a2a)); return g.build(); })();
GUN_GEO.phone = PHONE_GEO; GUN_GEO.umbrella = UMB_GEO; GUN_GEO.bat = BAT_GEO;
function animHuman2(h, dt){
  const a = h.anim, B = h.bones, now = performance.now() / 1000;
  const target = Math.hypot(h.vx || 0, h.vz || 0);
  a.spd = damp(a.spd, target, 9, dt);
  const s = a.spd, moveT = clamp(s / 1.1, 0, 1), runT = clamp((s - 2.3) / 2.8, 0, 1);
  const dir = a.fwd < -0.3 ? -1 : 1;
  a.phase += dir * (s / lerp(1.45, 2.75, runT)) * Math.PI * 2 * dt;
  const sw = Math.sin(a.phase), cw = Math.cos(a.phase), sw2 = Math.sin(a.phase * 2);
  const R = (i, x, y = 0, z = 0) => B[i].rotation.set(x, y, z);
  const hips = B[HB.hips];
  if (a.dead){
    a.deadT += dt; const k = clamp(a.deadT / .55, 0, 1), e = 1 - (1 - k) * (1 - k);
    R(HB.armL, -.4, 0, 1.3 * e); R(HB.armR, -.2, 0, -1.2 * e); R(HB.foreL, -.3); R(HB.foreR, -.6);
    R(HB.thighL, -.15 * e); R(HB.thighR, .2 * e); R(HB.shinL, .3 * e); R(HB.shinR, .1); R(HB.spine, 0); R(HB.chest, 0); R(HB.neck, 0); R(HB.head, 0, .4 * e, 0); R(HB.hips, 0);
    hips.position.set(0, .95, 0); h.group.rotation.x = a.fallDir * (Math.PI / 2) * e; h.gun.visible = false; return;
  }
  if (a.ride){ // 오토바이 탑승
    hips.position.set(0, .95, 0); R(HB.hips, 0); R(HB.spine, .32); R(HB.chest, .1, a.twist || 0); R(HB.neck, -.2); R(HB.head, -.12);
    R(HB.thighL, -1.25, 0, .2); R(HB.thighR, -1.25, 0, -.2); R(HB.shinL, 1.45); R(HB.shinR, 1.45); R(HB.footL, -.2); R(HB.footR, -.2);
    R(HB.armL, -1.05, -.15, .25); R(HB.armR, -1.05, .15, -.25); R(HB.foreL, -.55); R(HB.foreR, -.55); R(HB.handL, 0); R(HB.handR, 0);
    h.gun.visible = false; return;
  }
  if (a.sit){
    hips.position.set(0, .5, -.05); R(HB.hips, 0); R(HB.spine, -.08); R(HB.chest, .05 + Math.sin(now * 1.5 + h.seed) * .012); R(HB.neck, .05); R(HB.head, .05 + Math.sin(now * .3 + h.seed) * .1, Math.sin(now * .21 + h.seed) * .5);
    R(HB.thighL, -1.5, 0, .06); R(HB.thighR, -1.5, 0, -.06); R(HB.shinL, 1.5); R(HB.shinR, 1.5); R(HB.footL, 0); R(HB.footR, 0);
    R(HB.armL, -.35, 0, .12); R(HB.armR, -.35, 0, -.12); R(HB.foreL, -1.1); R(HB.foreR, -1.1); h.gun.visible = false; return;
  }
  // 다리: 무릎은 항상 조금 굽히고, 발은 밀어낼 때 들림
  const legA = lerp(.42, .82, runT) * moveT, kneeA = lerp(.42, 1.25, runT) * moveT;
  const side = clamp(a.side || 0, -1, 1), fwdA = 1 - Math.abs(side) * .55;
  R(HB.thighL, sw * legA * fwdA - runT * .12 * moveT, 0, side * sw * .22 * moveT + .02); R(HB.thighR, -sw * legA * fwdA - runT * .12 * moveT, 0, -side * sw * .22 * moveT - .02);
  R(HB.shinL, kneeA * Math.pow(Math.max(0, -cw), .8) + lerp(.06, .2, runT) * moveT + .03); R(HB.shinR, kneeA * Math.pow(Math.max(0, cw), .8) + lerp(.06, .2, runT) * moveT + .03);
  R(HB.footL, -(B[HB.thighL].rotation.x + B[HB.shinL].rotation.x) * .85 + Math.max(0, sw) * .35 * moveT); R(HB.footR, -(B[HB.thighR].rotation.x + B[HB.shinR].rotation.x) * .85 + Math.max(0, -sw) * .35 * moveT);
  // 골반: 위아래 출렁임, 좌우 체중 이동, 회전
  const idle = 1 - moveT, sway = Math.sin(now * .55 + (h.seed || 0)) * idle;
  hips.position.set(Math.sin(a.phase) * .016 * moveT + sway * .018, .95 - moveT * (.012 + runT * .035) + (1 - Math.abs(sw)) * moveT * (.022 + .03 * runT) - .01 * idle, 0);
  R(HB.hips, 0, sw * .11 * moveT, -Math.sin(a.phase) * .035 * moveT + sway * .025);
  const lean = runT * .22 * moveT + (a.lean || 0);
  R(HB.spine, lean - (a.flinch || 0) * .5, -sw * .05 * moveT, -sway * .02);
  const am = a.aim, p = a.pitch || 0, breathe = Math.sin(now * 1.7 + (h.seed || 0)) * .018;
  // 고개: 몸통 흔들림을 상쇄하고, 가까운 플레이어 쪽을 봄
  if (h !== player && player && !am){ const dx = player.pos.x - h.group.position.x, dz = player.pos.z - h.group.position.z, d = Math.hypot(dx, dz);
    let ly = 0; if (d < 9 && d > .5){ ly = angDiff(h.yaw, Math.atan2(dx, dz)); if (Math.abs(ly) > 1.6) ly = 0; ly = clamp(ly, -1.05, 1.05); }
    else if (idle > .5) ly = Math.sin(now * .27 + (h.seed || 0) * 3) * .6;
    a.look = damp(a.look || 0, ly, 4, dt); } else a.look = damp(a.look || 0, 0, 6, dt);
  // 팔
  const armA = lerp(.32, .95, runT) * moveT;
  let aLx = -sw * armA + runT * .1 + .04 * idle, aLy = 0, aLz = .12 + .06 * runT, fL = -.2 - .14 * idle - runT * 1.15 * moveT - Math.max(0, -sw) * .25 * moveT;
  let aRx = sw * armA + runT * .1 + .04 * idle, aRy = 0, aRz = -.12 - .06 * runT, fR = -.2 - .14 * idle - runT * 1.15 * moveT - Math.max(0, sw) * .25 * moveT;
  if (idle > .5){ aLz += sway * .04; aRz += sway * .04; }
  if (a.handsUp){ aLx = -2.85; aRx = -2.85; fL = -.6; fR = -.6; aLz = .35; aRz = -.35; }
  else if (a.panic && moveT > .5){ aLx = -2.7 + sw * .25; aRx = -2.7 - sw * .25; fL = -.5; fR = -.5; aLz = .3; aRz = -.3; }
  if (a.hold === 'phone'){ aRx = -.35; aRz = -.45; aRy = .5; fR = -2.35; }
  if (a.hold === 'umbrella'){ aRx = -.95; aRz = -.12; fR = -1.05; }
  if (a.hold === 'bat' && am < .5){ aRx = -.25; fR = -1.5; aRz = -.15; }
  if (a.hold === 'rifle' && am < .5){ aRx = -.45; aRy = .2; fR = -1.1; aLx = -.75; aLy = -.55; fL = -1.25; aRz = 0; aLz = 0; }
  if (am > 0 && (a.hold === 'pistol' || a.hold === 'rifle')){
    let tRx, tRy, tfR, tLx, tLy, tfL;
    if (a.hold === 'rifle'){ tRx = -1.2 - p * .8; tRy = .3; tfR = -1.15; tLx = -1.42 - p; tLy = -.5; tfL = -.3; }
    else { tRx = -Math.PI / 2 - p; tRy = .05; tfR = -.02; tLx = -Math.PI / 2 - p + .12; tLy = -.6; tfL = -.4; }
    aRx = lerp(aRx, tRx, am); aRy = lerp(aRy, tRy, am); fR = lerp(fR, tfR, am); aRz = lerp(aRz, 0, am);
    aLx = lerp(aLx, tLx, am); aLy = lerp(aLy, tLy, am); fL = lerp(fL, tfL, am); aLz = lerp(aLz, 0, am);
  }
  if (a.punch > 0){ const k = Math.sin(Math.min(1, (1 - a.punch) * 1.6) * Math.PI);
    if (a.hold === 'bat'){ aRx = -2.4 + k * 2.1; aRy = .6 - k * 1.2; fR = -.5; aLx = -1.2; fL = -1.2; aLy = -.6; }
    else { aRx = -.4 - k * 1.25; aRy = .35 * k; fR = -1.3 + k * 1.15; aLx = -.9; aLy = -.4; fL = -1.6; }
    a.punch = Math.max(0, a.punch - dt * 2.6); }
  if (a.recoil > 0){ aRx -= a.recoil * .25; a.recoil = Math.max(0, a.recoil - dt * 8); }
  R(HB.armL, aLx, aLy, aLz); R(HB.armR, aRx, aRy, aRz); R(HB.foreL, fL); R(HB.foreR, fR); R(HB.handL, -.15 * moveT, 0, 0); R(HB.handR, -.15 * moveT, 0, 0);
  const chestY = -sw * .14 * moveT + (a.twist || 0);
  R(HB.chest, -p * .25 * am + breathe, chestY, Math.sin(a.phase) * .025 * moveT);
  const bodyYaw = B[HB.hips].rotation.y + B[HB.spine].rotation.y + chestY;
  R(HB.neck, -p * .12 * am + sw2 * .02 * moveT, -bodyYaw * .45 + a.look * .4, 0);
  R(HB.head, -p * .25 * am - lean * .5, -bodyYaw * .45 + a.look * .6 - (a.twist || 0) * .5, 0);
  if (a.air){ R(HB.thighL, -.7); R(HB.thighR, -.2); R(HB.shinL, 1.1); R(HB.shinR, .6); }
  if (a.flinch > 0) a.flinch = Math.max(0, a.flinch - dt * 4);
  // 손에 든 물건
  const gun = h.gun;
  if (a.hold){
    gun.visible = true;
    if (gun.geometry !== GUN_GEO[a.hold] && (a.hold === 'phone' || a.hold === 'umbrella' || a.hold === 'bat')) gun.geometry = GUN_GEO[a.hold];
    h.group.updateMatrixWorld(true);
    B[HB.handR].getWorldPosition(_hv); h.group.worldToLocal(_hv);
    if (a.hold === 'umbrella'){ gun.quaternion.identity(); gun.position.copy(_hv); return; }
    B[HB.handR].getWorldQuaternion(_hq); h.group.getWorldQuaternion(_hq2); _hq2.invert().multiply(_hq).multiply(GUN_OFF);
    _gq.setFromEuler(_eA.set(-p, 0, 0));
    gun.quaternion.copy(_hq2).slerp(_gq, (a.hold === 'pistol' || a.hold === 'rifle') ? clamp(am * 1.4, 0, 1) : 0);
    gun.position.copy(_hv);
    if (a.hold === 'rifle' && am > .3) gun.position.y += .03;
  } else gun.visible = false;
}
const randomOutfit0 = randomOutfit;
randomOutfit = randomOutfit2; makeHumanGeo = makeHumanGeo2; animHuman = animHuman2;
