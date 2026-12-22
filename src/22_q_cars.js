// =================== 퀄리티: 새 자동차 모양 ===================
// 단면(링)을 길이 방향으로 이어 붙여 둥근 차체를 만든다.
// 휠 아치, 경사진 유리, 차체색 지붕·기둥, 문 틈, 손잡이, 거울, 실내, 차체에 맞춰 붙은 등, 타이어+휠
carGeoCache.clear();
const QC = {
  UNDER: col(0x111111), DARK: col(0x0c0d0f), TRIM: col(0x1b1c1f), CHR: col(0xd6dadf), INT: col(0x1d1e22), SEAT: col(0x2c2d31),
  PLATE: col(0xeceff1), HL: col(0xf7f4ea), TL: col(0x6a0b0b), BR: col(0xff2a1a), IND: col(0xff9a1a), MIRG: col(0x9fb3c4), BED: col(0x242424),
  WHT: col(0xf1f1ee), GL: col(0x1a2633), SIGN: col(0xffb21c), RED: col(0xc0262a),
};
const QMAG = new THREE.Color(1, 0, 1);   // 차체색 자리 표시 (나중에 도색 색으로 바꾼다)
const QX = { sedan: { ww: .23 }, taxi: { ww: .23 }, police: { ww: .24 }, suv: { ww: .27 }, sports: { ww: .27 }, muscle: { ww: .28 }, super: { ww: .31 }, pickup: { ww: .27 }, bike: { ww: .13 },
  limo: { ww: .23, wzF: 2.5, wzR: 2.45, dz: 1.05 }, van: { ww: .23, wzF: 1.8, wzR: 1.75, dy: .22, dz: .72 }, swat: { ww: .3, wzF: 1.85, wzR: 1.85, dy: .3, dz: .8 },
  bus: { ww: .3, wzF: 3.3, wzR: 2.8, dy: .42, dz: 4.95 }, ambul: { ww: .25, wzF: 2.0, wzR: 1.85, dy: .32, dz: 1.6 }, truck: { ww: .3, wzF: 3.05, wzR: 2.7, dy: .8, dz: 3.3 } };
for (const k in QX) if (CAR_T[k]) Object.assign(CAR_T[k], QX[k]);

const qSE = (u, n) => Math.pow(Math.max(0, 1 - Math.pow(clamp(u, 0, 1), n)), 1 / n);   // 초타원 (모서리 둥글게)
const qPoly = pts => { const P = pts.slice().sort((a, b) => a[0] - b[0]); return z => { if (z <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (z <= P[i][0]){ const [a, ya] = P[i - 1], [b, yb] = P[i]; return ya + (yb - ya) * (z - a) / Math.max(1e-6, b - a); } return P[P.length - 1][1]; }; };

// 링들을 이어 붙인 면. 오른쪽 반 링(아래 가운데 → 위 가운데)을 받아 왼쪽은 거울로 만든다
function qLoft(zs, rings, open){
  const S = zs.length, half = rings[0].length, M = open ? half * 2 - 1 : half * 2 - 2, P = new Float32Array(S * M * 3);
  for (let i = 0; i < S; i++){ const r = rings[i];
    for (let j = 0; j < M; j++){ let q, sx = 1; if (j < half) q = r[j]; else { q = r[open ? M - 1 - j : M - j]; sx = -1; }
      const o = (i * M + j) * 3; P[o] = q[0] * sx; P[o + 1] = q[1]; P[o + 2] = zs[i]; } }
  const idx = [], jm = open ? M - 1 : M;
  for (let i = 0; i < S - 1; i++) for (let j = 0; j < jm; j++){ const jn = (j + 1) % M, a = i * M + j, b = i * M + jn, c = (i + 1) * M + jn, d = (i + 1) * M + j; idx.push(a, b, d, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(idx); g.computeVertexNormals();
  return { P, N: g.attributes.normal.array, S, M, half, open };
}
// 사각형 하나하나를 어느 재질·색으로 보낼지 정해서 쌓는다 (같은 재질·색끼리는 꼭짓점 공유)
function qEmit(Lf, cls){
  const { P, N, S, M, open } = Lf, maps = new Map(), jm = open ? M - 1 : M;
  const vtx = (b, k, c, off) => { let m = maps.get(b); if (!m){ m = new Map(); maps.set(b, m); }
    const key = k * 4 + (off ? 1 : 0) + '|' + c.r + ',' + c.g + ',' + c.b; let id = m.get(key); if (id !== undefined) return id;
    const o = k * 3; b.p.push(P[o] + N[o] * off, P[o + 1] + N[o + 1] * off, P[o + 2] + N[o + 2] * off); b.n.push(N[o], N[o + 1], N[o + 2]); b.c.push(c.r, c.g, c.b); b.uv.push(0, 0); if (b.skinned) b.si.push(0);
    id = b.count++; m.set(key, id); return id; };
  for (let i = 0; i < S - 1; i++) for (let j = 0; j < jm; j++){
    const jn = (j + 1) % M, a = i * M + j, bb = i * M + jn, cc = (i + 1) * M + jn, d = (i + 1) * M + j;
    const cx = (P[a * 3] + P[bb * 3] + P[cc * 3] + P[d * 3]) / 4, cy = (P[a * 3 + 1] + P[bb * 3 + 1] + P[cc * 3 + 1] + P[d * 3 + 1]) / 4, cz = (P[a * 3 + 2] + P[bb * 3 + 2] + P[cc * 3 + 2] + P[d * 3 + 2]) / 4;
    const r = cls(i, j, cx, cy, cz); if (!r) continue;
    for (let q = 0; q < r.length; q += 3){ const b = r[q], c = r[q + 1], off = r[q + 2] || 0;
      const va = vtx(b, a, c, off), vb = vtx(b, bb, c, off), vc = vtx(b, cc, c, off), vd = vtx(b, d, c, off); b.idx.push(va, vb, vd, vb, vc, vd); }
  }
}
// 아래 차체 (닫힌 링): 아래 · 옆 · 어깨 · 위
function qBody(o){
  const { z0, z1, hw0, rf, rr, n } = o, nS = o.sideCuts.length + 2;
  const hwAt = z => z > z1 - rf ? hw0 * qSE((z - (z1 - rf)) / rf, n) : z < z0 + rr ? hw0 * qSE(((z0 + rr) - z) / rr, n) : hw0;
  const geo = z => { const hw = hwAt(z), yb = o.bot(z), yt = o.top(z), ys = Math.max(o.sh(z), yb + .06), D = ys - yb;
    const rb = Math.min(o.rb ?? .1, hw * .35, D * .3), rt = Math.min(o.rt ?? .13, hw * .4, D * .35); return { hw, yb, yt, ys, D, rb, rt, xr: hw - rt }; };
  const bulge = o.bulge ?? .085;
  const ring = z => { const G = geo(z), { hw, yb, yt, ys, D, rb, rt, xr } = G, bk = Math.min(1, hw / .6), bx = u => bulge * (u - .42) * (u - .42) * bk;
    const r = [[0, yb], [hw * .5, yb], [hw - rb, yb], [hw - rb * .3 - bx(0) * .5, yb + rb * .3]];
    const y1 = yb + rb, y2 = ys - rt, sy = [y1, ...o.sideCuts.map(c => clamp(c, y1, y2)).sort((a, b) => a - b), y2];
    for (const y of sy) r.push([hw - bx((y - yb) / D), y]);
    r.push([hw - rt * .3 - bx(1), ys - rt * .3]); r.push([xr, ys]);
    const tx = [...o.topF.map(f => f * xr), ...o.topA.map(a => Math.min(a, xr * .985))].sort((a, b) => b - a);
    for (const x of tx){ const f = x / Math.max(xr, 1e-4); r.push([x, ys + (yt - ys) * (1 - f * f)]); }
    r.push([0, yt]); return r; };
  const zs = [];
  for (const u of [0, .3, .55, .72, .84, .92, .965, .99, 1]) zs.push(z1 - rf + rf * u, z0 + rr - rr * u);
  for (const f of o.frontF || []) zs.push(z1 - rf + rf * qSE(f, n));
  for (const f of o.rearF || []) zs.push(z0 + rr - rr * qSE(f, n));
  for (const zw of o.wheels || []){ for (let k = 0; k <= 10; k++) zs.push(zw + o.ra * Math.cos(Math.PI * k / 10)); zs.push(zw + o.ra + .14, zw - o.ra - .14); }
  for (const z of o.extraZ || []) zs.push(z);
  for (const c of o.seams || []) zs.push(c - .008, c + .008);
  for (let z = z0 + rr; z < z1 - rf; z += o.step || .3) zs.push(z);
  zs.sort((a, b) => a - b); const Z = [];
  for (const z of zs){ if (z < z0 - 1e-6 || z > z1 + 1e-6) continue; if (!Z.length || z - Z[Z.length - 1] > .009) Z.push(z); }
  Z[0] = z0; Z[Z.length - 1] = z1;
  const Lf = qLoft(Z, Z.map(ring), false), half = Lf.half, M = Lf.M;
  qEmit(Lf, (i, j, cx, cy, cz) => { const q = j < half - 1 ? j : M - 1 - j, seg = q <= 2 ? 0 : q <= 3 + nS ? 1 : q === 4 + nS ? 2 : 3;
    return o.cls({ q, seg, cx, cy, cz, ax: Math.abs(cx), G: geo(cz) }); });
  return { hwAt, geo };
}
const qBox = (b, w, h, d, x, y, z, c, rx = 0, ry = 0, rz = 0) => b.add(new THREE.BoxGeometry(w, h, d), M4(x, y, z, rx, ry, rz), c);
const qSeg = (b, a, e, w, h, c) => { const d = V3(e[0] - a[0], e[1] - a[1], e[2] - a[2]), len = d.length(), m = new THREE.Matrix4().lookAt(V3(), d, V3(0, 1, 0)); m.setPosition((a[0] + e[0]) / 2, (a[1] + e[1]) / 2, (a[2] + e[2]) / 2); b.add(new THREE.BoxGeometry(w, h, len), m, c); };

// ---------- 승용차 모양표 (z는 차 길이의 반 L/2에 대한 비율, 앞이 +) ----------
// g: [유리 뒤 바닥, 지붕 뒤, 지붕 앞, 앞유리 바닥], c: 옆유리 뒤 끝, p: 기둥, d: 문 틈
const QS = {
  sedan:  { y0: .3, rf: .42, rr: .36, n: 2.6, hood: .13, tail: .07, ap: .09, dp: .1, crown: .03, g: [-.765, -.42, .22, .6], tum: .17, rc: 1.6, c: -.393, p: [-.151], d: [.564, -.151, -.416], seats: 2 },
  limo:   { y0: .3, rf: .42, rr: .36, n: 2.6, hood: .12, tail: .07, ap: .09, dp: .1, crown: .03, g: [-.776, -.552, .433, .672], tum: .16, rc: 1.6, c: -.534, p: [.284, -.06], d: [.648, .284, -.06, -.556], seats: 3 },
  suv:    { y0: .42, rf: .4, rr: .24, n: 3, hood: .1, tail: .02, ap: .12, dp: .08, crown: .025, g: [-.9375, -.883, .3125, .55], tum: .12, rc: 1.2, c: -.879, p: [-.02, -.533], d: [.517, -.02, -.54], seats: 2, clad: true, rails: true },
  sports: { y0: .2, rf: .5, rr: .42, n: 2.3, hood: .16, tail: .05, ap: .06, dp: .08, crown: .02, g: [-.818, -.364, .068, .545], tum: .2, rc: 1.0, c: -.318, p: [], d: [.509, -.36], seats: 1, wing: 1 },
  muscle: { y0: .26, rf: .3, rr: .3, n: 3.2, hood: .06, tail: .03, ap: .07, dp: .08, crown: .02, g: [-.779, -.442, .063, .4], tum: .15, rc: 1.1, c: -.392, p: [], d: [.366, -.43], seats: 1, stripes: true, scoop: true },
  super:  { y0: .17, rf: .55, rr: .4, n: 2.2, hood: .2, tail: .06, ap: .05, dp: .06, crown: .02, g: [-.689, -.156, .067, .533], tum: .22, rc: 1.0, c: -.093, p: [], d: [.498, -.12], seats: 1, wing: 2, intakes: true },
  pickup: { y0: .45, rf: .36, rr: .14, n: 3.6, hood: .08, tail: 0, ap: .1, dp: .04, crown: .025, g: [-.137, -.118, .294, .51], tum: .1, rc: 1.0, c: -.09, p: [], d: [.478, -.1], seats: 1, bed: true, clad: true },
};
QS.taxi = QS.sedan; QS.police = QS.sedan;

function qTplCar(type){
  const t = CAR_T[type], s = QS[type], g = new GeoBuilder(), gl = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder();
  const P = QMAG, L = t.L, H = L / 2, hw0 = t.W / 2, h1 = t.h1, h2 = t.h2, wr = t.wr, ra = wr + .075, ww = t.ww || .24;
  const zF = t.wzF ?? H - .85, zR = -(t.wzR ?? H - .85), [gb, gr, gf, gw] = s.g.map(f => f * H);
  const zC = s.c * H, pillars = s.p.map(f => f * H), seams = s.d.map(f => f * H);
  const belt = z => h1 + .035 * clamp((gw - z) / (gw - gb), 0, 1);
  const top = z => z > gw ? h1 + .012 - s.hood * Math.pow((z - gw) / (H - gw), 1.6) : z < gb ? (s.bed ? h1 + .03 : belt(gb) - s.tail * Math.pow((gb - z) / (gb + H), 2)) : belt(z);
  const arch = z => { let y = 0; for (const zw of [zF, zR]){ const dz = Math.abs(z - zw); if (dz <= ra) y = Math.max(y, wr + Math.sqrt(ra * ra - dz * dz)); } return y; };
  const fend = z => { let y = 0; for (const zw of [zF, zR]){ const u = (z - zw) / (ra + .35); if (Math.abs(u) < 1) y = Math.max(y, (wr + ra + .1) * Math.sqrt(1 - u * u)); } return y; };
  const fz = zF + ra, rz = zR - ra;
  const bot = z => Math.max(s.y0 + (z > fz ? s.ap * Math.pow((z - fz) / (H - fz), 1.5) : 0) + (z < rz ? s.dp * Math.pow((rz - z) / (rz + H), 1.5) : 0), arch(z));
  const sh = z => Math.max(top(z) - s.crown, fend(z));
  const ybN = bot(H - .015), ysN = sh(H - .015), ybR = bot(-H + .015), ysR = sh(-H + .015);
  const F = { hl: [ysN - .17, ysN - .025], gr: [ybN + .24, ysN - .05], pl: [ybN + .11, ybN + .22] }, R = { tl: [ysR - .165, ysR - .03], pl: [ybR + .12, ybR + .235] };
  const cuts = [F.pl[0], F.pl[1], F.gr[0], F.hl[0], R.pl[0], R.pl[1], R.tl[0], R.tl[1]];
  if (type === 'police') cuts.push(h1 - .4, h1 - .17, h1 - .13);
  if (type === 'taxi') cuts.push(h1 - .3, h1 - .2);
  if (s.clad) cuts.push(s.y0 + .17);
  if (s.intakes) cuts.push(s.y0 + .2, h1 - .12);
  const strA = s.stripes ? [.1, .28] : [];
  const intZ = [zR + ra + .1, zR + ra + .62];
  const BD = qBody({ z0: -H, z1: H, hw0, rf: s.rf, rr: s.rr, n: s.n, bot, top, sh, sideCuts: cuts, topF: [.93, .7, .42, .18], topA: strA,
    frontF: [.26, .44, .5, .93], rearF: [.27, .48, .96], wheels: [zF, zR], ra, extraZ: [gb, gw, ...(s.intakes ? intZ : [])], seams: [...seams, gw + .07, ...(s.bed ? [] : [gb - .07])],
    cls: Q => {
      const { seg, ax, cx, cy, cz, G } = Q;
      if (seg === 0) return [g, QC.UNDER];
      if (cz > H - s.rf){
        if (ax > hw0 * .5 && ax < hw0 * .93 && cy > F.hl[0] && cy < F.hl[1]) return [lg, QC.HL];
        if (cz > H - .06){ if (ax < .26 && cy > F.pl[0] && cy < F.pl[1]) return [g, QC.PLATE]; if (ax < hw0 * .44 && cy > F.gr[0] && cy < F.gr[1]) return [g, QC.DARK]; if (cy < F.pl[0] - .005) return [g, QC.TRIM]; }
      }
      if (cz < -H + s.rr){
        if (ax > hw0 * .48 && ax < hw0 * .96 && cy > R.tl[0] && cy < R.tl[1]) return [lg, QC.TL, 0, bg, QC.BR, .006];
        if (cz < -H + .06){ if (ax < .27 && cy > R.pl[0] && cy < R.pl[1]) return [g, QC.PLATE]; if (cy < R.pl[0] - .005) return [g, QC.TRIM]; }
      }
      if (seg === 3){
        if (cz > gb + .03 && cz < gw - .03 && ax < G.xr * .93) return [g, QC.INT];
        if (s.bed && cz < gb - .05 && ax < G.xr * .93) return [g, QC.BED];
        if (Math.abs(cz - (gw + .07)) < .009 || (!s.bed && Math.abs(cz - (gb - .07)) < .009)) return [g, QC.DARK];
      }
      if (seg >= 2 && s.stripes && ax > .1 && ax < .28) return [g, QC.WHT];
      if (seg === 1){
        if (cy > G.yb + .03 && cy < G.ys - .02) for (const c of seams) if (Math.abs(cz - c) < .009) return [g, QC.DARK];
        if (s.clad && (cy < s.y0 + .17 || (G.yb > s.y0 + .05 && cy < G.yb + .08))) return [g, QC.TRIM];
        if (s.intakes && cz > intZ[0] && cz < intZ[1] && cy > s.y0 + .2 && cy < h1 - .12) return [g, QC.DARK];
        if (type === 'police'){ if (cy > h1 - .4 && cy < h1 - .17) return [g, col(0x1a3d9e)]; if (cy > h1 - .17 && cy < h1 - .13) return [g, col(0xf0c419)]; }
        if (type === 'taxi' && cy > h1 - .3 && cy < h1 - .2) return [g, QC.DARK];
      }
      return [g, P];
    } });
  // ----- 유리 지붕 부분 (열린 링) -----
  const baseOf = z => { const G = BD.geo(z), xb = G.xr * .95; return { xb, yB: G.ys + (G.yt - G.ys) * (1 - .95 * .95) - .012 }; };
  const roofC = (z, yB) => z > gf ? yB + (h2 - yB) * (1 - Math.pow(1 - clamp((gw - z) / (gw - gf), 0, 1), 1.35)) : z < gr ? yB + (h2 - yB) * (1 - Math.pow(1 - clamp((z - gb) / (gr - gb), 0, 1), s.rc)) : h2 - .015 + .015 * (1 - Math.pow((z - (gf + gr) / 2) / ((gf - gr) / 2 + 1e-3), 2));
  const kk = s.tum / Math.max(.2, h2 - h1), topCut = [.72, .42, .15, ...strA];
  const ringG = z => { const { xb, yB } = baseOf(z), yc = Math.max(yB, roofC(z, yB)), hh = yc - yB, cr = Math.min(.025, hh * .08), yg = yc - cr, h = yg - yB, rc = Math.min(.1, h * .3);
    const s1 = Math.min(.03, h * .2), s3 = Math.max(s1, h - rc), s2 = (s1 + s3) / 2, xs = xb - kk * s3, xr2 = Math.max(1e-4, xs - rc);
    const r = [[xb, yB], [xb - kk * s1, yB + s1], [xb - kk * s2, yB + s2], [xs, yB + s3], [xs - rc * .29, yg - rc * .29], [xr2, yg]];
    const tx = topCut.map((f, k) => k < 3 ? f * xr2 : Math.min(f, xr2 * .985)).sort((a, b) => b - a);
    for (const x of tx){ const f = x / xr2; r.push([x, yg + cr * (1 - f * f)]); }
    r.push([0, yg + cr]); return r; };
  const zg = [gb, gw, gr, gf, gf + .05, gf - .03, gr + .03, zC, gw - .07]; for (const p of pillars) zg.push(p - .045, p + .045); for (let z = gb; z < gw; z += .16) zg.push(z);
  zg.sort((a, b) => a - b); const Zg = []; for (const z of zg){ if (z < gb - 1e-6 || z > gw + 1e-6) continue; if (!Zg.length || z - Zg[Zg.length - 1] > .009) Zg.push(z); }
  const LG = qLoft(Zg, Zg.map(ringG), true), gh = LG.half, gM = LG.M;
  qEmit(LG, (i, j, cx, cy, cz) => {
    const q = j < gh - 1 ? j : gM - 2 - j, ax = Math.abs(cx);
    if (q === 0) return [g, QC.TRIM];
    if (q <= 2){ if (cz < zC) return [g, P]; for (const p of pillars) if (Math.abs(cz - p) < .045) return [g, QC.DARK]; return [gl, QC.GL]; }
    if (q <= 4) return [g, P];
    if (cz > gw - .07) return [g, QC.TRIM];
    if (cz > gr + .03 && cz < gf - .03) return [g, s.stripes && ax > .1 && ax < .28 ? QC.WHT : P];
    if (cz >= gf - .03 && cz < gf + .05) return [g, QC.DARK];
    return [gl, QC.GL];
  });
  // ----- 작은 부품 -----
  const dz = t.dz ?? t.cabO + .1, bz = belt(dz);
  for (const sx of [-1, 1]){
    for (const zw of [zF, zR]) g.add(new THREE.CircleGeometry(ra - .005, 12, 0, Math.PI), M4(sx * (hw0 - ww - .07), wr, zw, 0, sx * Math.PI / 2, 0), QC.UNDER);
    const mz = gw - .2, mb = baseOf(mz);
    qBox(g, .1, .11, .17, sx * (mb.xb + .14), mb.yB + .13, mz, P); qBox(g, .13, .03, .05, sx * (mb.xb + .06), mb.yB + .09, mz + .02, QC.TRIM); qBox(g, .085, .09, .01, sx * (mb.xb + .14), mb.yB + .13, mz - .088, QC.MIRG);
    const hz = seams.slice(1).filter((z, k) => !(type === 'limo' && k === 1)).map(z => z + .18);
    for (const z of hz){ const G = BD.geo(z), y = G.ys - .12; qBox(g, .028, .03, .14, sx * (BD.hwAt(z) - .006), y, z, QC.CHR); }
    const ch = h2 - h1, st = bz + ch * .52, sb = bz - .3;
    qBox(g, .46, st - sb, .1, sx * .38, (st + sb) / 2, dz - .36, QC.SEAT, -.18); qBox(g, .26, ch * .2, .09, sx * .38, st + ch * .1, dz - .41, QC.SEAT, -.18);
    if (s.seats >= 2) qBox(g, .52, st - sb - .05, .12, sx * .36, (st + sb) / 2 - .03, dz - 1.12, QC.SEAT, -.15);
    if (s.seats >= 3) qBox(g, .52, st - sb - .05, .12, sx * .36, (st + sb) / 2 - .03, dz - 2.2, QC.SEAT, -.15);
    qBox(g, .5, .012, .035, sx * .24 - .02, baseOf(gw - .1).yB + .025, gw - .11, QC.DARK, 0, sx * .12, 0);
  }
  { const b = baseOf(gw - .45); qBox(g, b.xb * 2 - .16, .14, .3, 0, b.yB + .05, gw - .45, QC.INT); }
  g.add(new THREE.TorusGeometry(.16, .022, 5, 14), M4(.38, bz + .1, dz + .4, -.45), QC.DARK);
  if (s.wing){ const big = s.wing === 2, wz = -H + (big ? .32 : .26), wy = top(wz) + (big ? .3 : .17), wwid = hw0 * 2 * (big ? .94 : .82);
    qBox(g, wwid, .035, big ? .36 : .26, 0, wy, wz, big ? QC.DARK : P, .08); for (const sx of [-1, 1]){ qBox(g, .04, wy - top(wz) + .02, .1, sx * wwid * .32, (wy + top(wz)) / 2, wz + .02, QC.DARK); if (big) qBox(g, .03, .14, .38, sx * wwid / 2, wy + .03, wz, QC.DARK); } }
  if (s.scoop){ const z = gw + .5, y = top(z); qBox(g, .5, .1, .7, 0, y + .03, z, P, -.04); qBox(g, .4, .06, .02, 0, y + .05, z + .35, QC.DARK); }
  if (type === 'muscle'){ const z = -H + .14; qBox(g, hw0 * 1.7, .03, .12, 0, top(z) + .02, z, P, -.25); }
  if (s.rails){ const rw = baseOf((gf + gr) / 2).xb - kk * (h2 - h1) - .14; for (const sx of [-1, 1]) qBox(g, .04, .04, gf - gr - .2, sx * rw, h2 + .045, (gf + gr) / 2, QC.TRIM); }
  if (s.bed){ for (const sx of [-1, 1]) qBox(g, .07, .05, gb + H - .15, sx * (hw0 - .06), h1 + .055, (gb - H) / 2 + .02, QC.TRIM); qBox(g, hw0 * 2 - .1, .14, .06, 0, h1 + .1, gb - .06, P); }
  if (type === 'police'){ const z = H + .07; for (const sx of [-1, 1]) qBox(g, .05, .36, .05, sx * .32, ybN + .25, z, QC.DARK); qBox(g, .78, .05, .05, 0, ybN + .3, z + .01, QC.DARK); qBox(g, .9, .06, .3, 0, h2 + .02, (gf + gr) / 2, QC.DARK); }
  if (type === 'taxi'){ const z = (gf + gr) / 2; qBox(g, .62, .05, .32, 0, h2 + .03, z, QC.DARK); qBox(lg, .55, .15, .28, 0, h2 + .13, z, col(0xffe9a0)); }
  for (const sx of (s.wing === 2 ? [-.12, .12] : type === 'muscle' ? [-.5, -.38, .38, .5] : [-.45])) g.add(new THREE.CylinderGeometry(.045, .045, .14, 10), M4(sx, ybR + .07, -H + .02, Math.PI / 2), QC.CHR);
  t._hl = [hw0 * .72, (F.hl[0] + F.hl[1]) / 2, H - .07]; t._tl = [hw0 * .72, (R.tl[0] + R.tl[1]) / 2, -H + .05];
  return { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build() };
}

// ---------- 상자형 차 (승합차·특공대·구급차·버스) ----------
const QB = {
  van: { y0: .36, rf: .3, rr: .1, n: 3.4, rt: .2, crown: .04, ap: .06, dp: .03, prof: [[2.6, .98], [2.0, 1.12], [1.62, 1.66], [1.25, 2.08], [.98, 2.2], [-2.5, 2.2], [-2.6, 2.08]],
    ws: [1.26, 1.96, .94], win: [[.5, 1.9, 1.34, 2.04, 0]], rwin: [1.42, 2.02, .1, .84], seams: [.44, 1.96, -.95] },
  swat: { y0: .42, rf: .26, rr: .1, n: 4, rt: .16, crown: .03, ap: .04, dp: .03, prof: [[2.7, 1.3], [2.12, 1.4], [1.66, 2.2], [1.44, 2.3], [-2.6, 2.3], [-2.7, 2.18]],
    ws: [1.68, 2.08, .9], win: [[.65, 1.6, 1.64, 2.06, 0]], rwin: [1.62, 1.96, .2, .7], seams: [.58, 1.62, -.7], bands: [[1.46, 1.6, 0xe6e6e6]] },
  ambul: { y0: .38, rf: .3, rr: .08, n: 3.6, rt: .14, crown: .03, ap: .05, dp: .02, prof: [[2.85, 1.02], [2.28, 1.16], [1.95, 1.62], [1.62, 2.0], [1.36, 2.08], [1.24, 2.08], [1.18, 2.5], [-2.75, 2.5], [-2.85, 2.38]],
    ws: [1.66, 2.26, .92], win: [[1.26, 2.02, 1.5, 1.98, 0], [-.45, .45, 1.86, 2.26, 0, 0xcdd6dd]], rwin: [1.78, 2.24, .14, .74], seams: [1.24, 2.04], bands: [[1.22, 1.44, 0xc0262a]], cross: [-1.0, 1.78] },
  bus: { y0: .38, rf: .28, rr: .22, n: 4.5, rt: .14, crown: .03, ap: 0, dp: 0, prof: [[5.8, 3.1], [5.7, 3.15], [-5.7, 3.15], [-5.8, 3.05]],
    F: { hl: [.6, .84, .62, .9], pl: [.42, .56], fws: [1.0, 2.7, .93], sign: [2.76, 2.97, .6] }, R: { tl: [.8, 1.26, .74, .95], pl: [.46, .6] }, rwin: [1.75, 2.7, .05, .86], bands: [[1.15, 1.44, 0xf1f1ee]], bus: true },
};
function qTplBox(type){
  const t = CAR_T[type], s = QB[type], g = new GeoBuilder(), gl = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder();
  const P = QMAG, L = t.L, H = L / 2, hw0 = t.W / 2, h1 = t.h1, h2 = t.h2, wr = t.wr, ra = wr + .075, ww = t.ww || .24;
  const zF = t.wzF ?? H - .85, zR = -(t.wzR ?? H - .85), top = qPoly(s.prof);
  const arch = z => { let y = 0; for (const zw of [zF, zR]){ const dz = Math.abs(z - zw); if (dz <= ra) y = Math.max(y, wr + Math.sqrt(ra * ra - dz * dz)); } return y; };
  const fz = zF + ra, rz = zR - ra;
  const bot = z => Math.max(s.y0 + (z > fz ? s.ap * Math.pow((z - fz) / (H - fz), 1.5) : 0) + (z < rz ? s.dp * Math.pow((rz - z) / (rz + H), 1.5) : 0), arch(z));
  const sh = z => top(z) - s.crown;
  const ybN = bot(H - .015), ysN = sh(H - .015), ybR = bot(-H + .015), ysR = sh(-H + .015);
  const F = s.F || { hl: [ysN - .17, ysN - .03, .52, .92], gr: [ybN + .24, ysN - .06, .44], pl: [ybN + .11, ybN + .22] };
  const R = s.R || { tl: [ybR + .38, ybR + .62, .74, .96], pl: [ybR + .1, ybR + .22] };
  let win = (s.win || []).map(w => ({ z0: w[0], z1: w[1], y0: w[2], y1: w[3], side: w[4], c: w[5] != null ? col(w[5]) : null, gl: w[5] == null }));
  const doors = [], pil = [];
  if (s.bus){
    doors.push({ z0: 4.12, z1: 5.3, y0: .5, y1: 2.74, side: -1 }, { z0: -.6, z1: .6, y0: .5, y1: 2.74, side: -1 });
    win.push({ z0: 4.1, z1: 5.4, y0: 1.4, y1: 2.74, side: 1, gl: true });
    for (let k = 0; k < 7; k++){ const z0 = -5.25 + k * 1.33, z1 = z0 + 1.23; win.push({ z0, z1, y0: 1.62, y1: 2.74, side: 0, gl: true }); }
  }
  const cuts = [F.hl[0], F.hl[1], F.pl[0], F.pl[1], R.tl[0], R.tl[1], R.pl[0], R.pl[1]];
  if (F.gr) cuts.push(F.gr[0]); if (F.fws) cuts.push(F.fws[0], F.fws[1]); if (F.sign) cuts.push(F.sign[0], F.sign[1]); if (s.rwin) cuts.push(s.rwin[0], s.rwin[1]);
  for (const w of [...win, ...doors]) cuts.push(w.y0, w.y1);
  for (const b of s.bands || []) cuts.push(b[0], b[1]);
  const cr = s.cross; if (cr) cuts.push(cr[1] - .35, cr[1] - .1, cr[1] + .1, cr[1] + .35);
  const ex = s.prof.map(p => p[0]); for (const w of [...win, ...doors]) ex.push(w.z0, w.z1); if (cr) ex.push(cr[0] - .35, cr[0] - .1, cr[0] + .1, cr[0] + .35);
  if (s.ws) ex.push(s.ws[0], s.ws[1]); for (const d of doors) ex.push((d.z0 + d.z1) / 2 - .02, (d.z0 + d.z1) / 2 + .02);
  const uniq = [...new Set(cuts.map(c => +c.toFixed(3)))];
  const BD = qBody({ z0: -H, z1: H, hw0, rf: s.rf, rr: s.rr, n: s.n, rt: s.rt, bot, top, sh, sideCuts: uniq, topF: [.94, .7, .4], topA: [], step: .35,
    frontF: [.26, .44, .52, .62, .9, .92, .93], rearF: [.05, .14, .27, .74, .84, .86, .96], wheels: [zF, zR], ra, extraZ: ex, seams: s.seams || [],
    cls: Q => {
      const { seg, ax, cx, cy, cz, G } = Q, side = cx > 0 ? 1 : -1;
      if (seg === 0) return [g, QC.UNDER];
      if (cz > H - s.rf){
        if (F.fws && cz > H - .12 && ax < hw0 * F.fws[2] && cy > F.fws[0] && cy < F.fws[1]) return [gl, QC.GL];
        if (F.sign && cz > H - .12 && ax < hw0 * F.sign[2] && cy > F.sign[0] && cy < F.sign[1]) return [lg, QC.SIGN];
        const hl = F.hl; if (ax > hw0 * (hl[2] ?? .52) && ax < hw0 * (hl[3] ?? .92) && cy > hl[0] && cy < hl[1]) return [lg, QC.HL];
        if (cz > H - .07){ if (ax < .27 && cy > F.pl[0] && cy < F.pl[1]) return [g, QC.PLATE]; if (F.gr && ax < hw0 * F.gr[2] && cy > F.gr[0] && cy < F.gr[1]) return [g, QC.DARK]; if (cy < F.pl[0] - .005) return [g, QC.TRIM]; }
      }
      if (cz < -H + s.rr){
        if (ax > hw0 * R.tl[2] && ax < hw0 * R.tl[3] && cy > R.tl[0] && cy < R.tl[1]) return [lg, QC.TL, 0, bg, QC.BR, .006];
        if (s.rwin && cz < -H + .08 && cy > s.rwin[0] && cy < s.rwin[1] && ax > hw0 * s.rwin[2] && ax < hw0 * s.rwin[3]) return [gl, QC.GL];
        if (cz < -H + .07){ if (ax < .27 && cy > R.pl[0] && cy < R.pl[1]) return [g, QC.PLATE]; if (cy < R.pl[0] - .005) return [g, QC.TRIM]; }
      }
      if (seg >= 2 && s.ws && cz > s.ws[0] && cz < s.ws[1] && ax < G.xr * s.ws[2]) return [gl, QC.GL];
      if (seg === 1){
        for (const d of doors) if ((d.side === 0 || d.side === side) && cz > d.z0 && cz < d.z1 && cy > d.y0 && cy < d.y1) return Math.abs(cz - (d.z0 + d.z1) / 2) < .02 ? [g, QC.DARK] : [gl, QC.GL];
        for (const w of win) if ((w.side === 0 || w.side === side) && cz > w.z0 && cz < w.z1 && cy > w.y0 && cy < w.y1) return w.gl ? [gl, QC.GL] : [g, w.c];
        if (cy > G.yb + .03 && cy < G.ys - .02) for (const c of s.seams || []) if (Math.abs(cz - c) < .01) return [g, QC.DARK];
        if (cr && ((Math.abs(cz - cr[0]) < .1 && Math.abs(cy - cr[1]) < .35) || (Math.abs(cz - cr[0]) < .35 && Math.abs(cy - cr[1]) < .1))) return [g, QC.RED];
        for (const b of s.bands || []) if (cy > b[0] && cy < b[1]) return [g, col(b[2])];
        if (cy < G.yb + .1) return [g, QC.TRIM];
      }
      return [g, P];
    } });
  for (const sx of [-1, 1]){
    for (const zw of [zF, zR]) g.add(new THREE.CircleGeometry(ra - .005, 12, 0, Math.PI), M4(sx * (hw0 - ww - .07), wr, zw, 0, sx * Math.PI / 2, 0), QC.UNDER);
    const mz = s.bus ? H - .25 : (s.ws ? s.ws[1] - .12 : H - .6), my = s.bus ? 2.55 : top(mz) + .05;
    qBox(g, .06, .3, .15, sx * (hw0 + .12), my, mz, QC.DARK); qBox(g, .14, .03, .04, sx * (hw0 + .05), my + .1, mz + .02, QC.DARK);
  }
  if (type === 'swat'){ for (const sx of [-1, 1]) qBox(g, .06, .5, .06, sx * .5, ybN + .3, H + .06, QC.DARK); qBox(g, 1.3, .06, .06, 0, ybN + .45, H + .07, QC.DARK); qBox(g, 1.1, .06, 1.6, 0, h2 + .04, -.4, QC.TRIM); }
  if (s.bus){ qBox(g, 1.6, .06, 3.2, 0, h2 + .04, -1.5, col(0xbfc3c7)); qBox(g, 1.2, .25, 1.8, 0, h2 + .15, -3.2, col(0xd0d3d6)); }
  if (type === 'ambul'){ qBox(g, .5, .08, .6, 0, h2 + .03, -2.0, QC.TRIM); }
  const fh = (F.hl[0] + F.hl[1]) / 2; t._hl = [hw0 * .72, fh, H - .05]; t._tl = [hw0 * .85, (R.tl[0] + R.tl[1]) / 2, -H + .05];
  return { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build() };
}

// ---------- 화물 트럭: 운전석 + 짐칸 + 차대 ----------
function qTplTruck(){
  const type = 'truck', t = CAR_T[type], g = new GeoBuilder(), gl = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder();
  const P = QMAG, H = t.L / 2, hw0 = t.W / 2, wr = t.wr, ra = wr + .075, ww = t.ww, zF = t.wzF, zR = -t.wzR;
  const top = qPoly([[H, 2.78], [H - .14, 3.0], [H - 2.36, 3.0]]), z0 = H - 2.36;
  const bot = z => { const dz = Math.abs(z - zF); return Math.max(.62, dz <= ra ? wr + Math.sqrt(ra * ra - dz * dz) : 0); };
  const sh = z => top(z) - .04;
  const F = { hl: [.8, .98, .58, .92], gr: [1.05, 1.78, .62], pl: [.66, .78], fws: [1.92, 2.72, .9] }, win = { z0: 2.55, z1: 3.86, y0: 1.95, y1: 2.72 };
  qBody({ z0, z1: H, hw0, rf: .22, rr: .1, n: 4.5, rt: .2, bot, top, sh, sideCuts: [F.hl[0], F.hl[1], F.pl[0], F.pl[1], F.gr[0], F.gr[1], F.fws[0], F.fws[1], win.y0, win.y1, 1.15], topF: [.94, .6, .3], topA: [], step: .3,
    frontF: [.26, .58, .62, .9, .92], rearF: [], wheels: [zF], ra, extraZ: [H - .14, win.z0, win.z1], seams: [2.48, 3.92],
    cls: Q => {
      const { seg, ax, cy, cz, G } = Q;
      if (seg === 0) return [g, QC.UNDER];
      if (cz > H - .22){
        if (cz > H - .12 && ax < hw0 * F.fws[2] && cy > F.fws[0] && cy < F.fws[1]) return [gl, QC.GL];
        if (ax > hw0 * F.hl[2] && ax < hw0 * F.hl[3] && cy > F.hl[0] && cy < F.hl[1]) return [lg, QC.HL];
        if (cz > H - .07){ if (ax < .27 && cy > F.pl[0] && cy < F.pl[1]) return [g, QC.PLATE]; if (ax < hw0 * F.gr[2] && cy > F.gr[0] && cy < F.gr[1]) return [g, QC.DARK]; if (cy < F.pl[0]) return [g, QC.TRIM]; }
      }
      if (seg === 1){
        if (cz > win.z0 && cz < win.z1 && cy > win.y0 && cy < win.y1) return [gl, QC.GL];
        if (cy > G.yb + .03 && cy < G.ys - .02 && (Math.abs(cz - 2.48) < .01 || Math.abs(cz - 3.92) < .01)) return [g, QC.DARK];
        if (cy < 1.15) return [g, QC.TRIM];
      }
      return [g, P];
    } });
  for (let k = 0; k < 4; k++) qBox(g, hw0 * 1.2, .035, .02, 0, 1.15 + k * .18, H + .012, QC.CHR);
  const bz0 = -H, bz1 = z0 - .08, by0 = 1.2, by1 = t.h2 + .27, bh = hw0 + .04;
  qBody({ z0: bz0, z1: bz1, hw0: bh, rf: .07, rr: .07, n: 8, rt: .05, rb: .04, bulge: 0, bot: () => by0, top: () => by1, sh: () => by1, sideCuts: [1.38, 1.68], topF: [.9, .5], topA: [], step: .5,
    cls: Q => Q.seg === 0 ? [g, QC.UNDER] : (Q.seg === 1 && Q.cy > 1.38 && Q.cy < 1.68) ? [g, P] : [g, col(0xe9e9e6)] });
  qBox(g, .025, by1 - by0 - .2, .02, 0, (by0 + by1) / 2, bz0 - .01, QC.TRIM); for (const sx of [-1, 1]) qBox(g, .03, by1 - by0 - .3, .03, sx * .3, (by0 + by1) / 2, bz0 - .02, QC.CHR);
  qBox(g, hw0 * .9, .5, bz1 - bz0 + .1, 0, .9, (bz0 + bz1) / 2 + .05, QC.DARK); qBox(g, hw0 * 2 - .1, .16, .14, 0, .72, bz0 + .05, QC.DARK);
  for (const sx of [-1, 1]){
    g.add(new THREE.CylinderGeometry(.28, .28, 1.1, 12), M4(sx * (hw0 - .45), .82, 1.0, Math.PI / 2), QC.CHR);
    g.add(new THREE.CircleGeometry(ra - .005, 12, 0, Math.PI), M4(sx * (hw0 - ww - .07), wr, zF, 0, sx * Math.PI / 2, 0), QC.UNDER);
    qBox(g, .02, .55, .5, sx * (hw0 - .15), .55, zR - .75, QC.DARK);
    qBox(lg, .3, .14, .04, sx * (hw0 - .3), .82, bz0 + .01, QC.TL); qBox(bg, .3, .14, .02, sx * (hw0 - .3), .82, bz0 - .015, QC.BR);
    qBox(g, .06, .32, .16, sx * (hw0 + .14), 2.35, H - .3, QC.DARK); qBox(g, .16, .03, .04, sx * (hw0 + .06), 2.48, H - .3, QC.DARK);
  }
  t._hl = [hw0 * .75, .89, H - .05]; t._tl = [hw0 - .3, .82, bz0];
  return { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build() };
}

// ---------- 차 모양 고르기: 모양은 차종마다 한 번만 만들고, 도색 색만 바꿔 복사 ----------
const QTPL = new Map();
const carGeoQ0 = carGeo;
carGeo = function(type, paint){
  if (!QS[type] && !QB[type] && type !== 'truck') return carGeoQ0(type, paint);
  const key = 'q' + type + paint; if (carGeoCache.has(key)) return carGeoCache.get(key);
  let T = QTPL.get(type);
  if (!T){ T = type === 'truck' ? qTplTruck() : QB[type] ? qTplBox(type) : qTplCar(type);
    const ca = T.body.attributes.color, pi = []; for (let i = 0; i < ca.count; i++) if (ca.getX(i) === 1 && ca.getY(i) === 0 && ca.getZ(i) === 1) pi.push(i); T.pidx = pi; QTPL.set(type, T); }
  const body = T.body.clone(), ca = body.attributes.color, pc = col(paint); for (const i of T.pidx) ca.setXYZ(i, pc.r, pc.g, pc.b);
  const r = { body, glass: T.glass, lights: T.lights, brake: T.brake }; carGeoCache.set(key, r); return r;
};

// ---------- 바퀴: 둥근 타이어 + 금속 휠 (스포크 5개) ----------
const QW = (() => {
  const prof = [[.64, -.5], [.86, -.5], [.95, -.46], [.99, -.36], [1, -.2], [1, .2], [.99, .36], [.95, .46], [.86, .5], [.64, .5]];
  const lathe = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 22); lathe.rotateZ(-Math.PI / 2);
  const tb = new GeoBuilder(); tb.add(lathe, new THREE.Matrix4(), col(0x17181b));
  const rb = new GeoBuilder(), S = col(0xd9dde2), D = col(0x2a2c30), HB = col(0xb9bec4);
  rb.add(new THREE.CylinderGeometry(.645, .645, .86, 20, 1, true), M4(0, 0, 0, 0, 0, Math.PI / 2), col(0x9aa0a6));
  rb.add(new THREE.CircleGeometry(.62, 18), M4(-.05, 0, 0, 0, Math.PI / 2, 0), D);
  rb.add(new THREE.RingGeometry(.56, .66, 20), M4(.4, 0, 0, 0, Math.PI / 2, 0), S);
  for (let k = 0; k < 5; k++){ const a = k / 5 * Math.PI * 2; rb.add(new THREE.BoxGeometry(.07, .5, .11), M4(.34, Math.cos(a) * .33, Math.sin(a) * .33, a, 0, 0), S); }
  rb.add(new THREE.CylinderGeometry(.13, .17, .16, 10), M4(.33, 0, 0, 0, 0, Math.PI / 2), HB);
  rb.add(new THREE.CylinderGeometry(.05, .05, .02, 6), M4(.42, 0, 0, 0, 0, Math.PI / 2), D);
  return { tire: tb.build(), rim: rb.build() };
})();
wheels.geometry.dispose(); wheels.geometry = QW.tire; wheels.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0 });
const RIMS = new THREE.InstancedMesh(QW.rim, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .85, side: THREE.DoubleSide, envMapIntensity: 1.25 }), WHEEL_MAX);
RIMS.count = 0; RIMS.frustumCulled = false; RIMS.setColorAt(0, new THREE.Color()); scene.add(RIMS);
const RIM_COL = { silver: new THREE.Color(1, 1, 1), black: new THREE.Color(.13, .13, .14), gold: new THREE.Color(.95, .72, .36), gun: new THREE.Color(.42, .44, .47), steel: new THREE.Color(.66, .68, .7) };
function rimColorFor(c){ const ty = c.type; if (['police', 'taxi', 'van', 'bus', 'truck', 'ambul', 'swat'].includes(ty)) return RIM_COL.steel;
  if (ty === 'sports' || ty === 'super' || ty === 'muscle') return pick([RIM_COL.black, RIM_COL.gold, RIM_COL.silver, RIM_COL.gun]); return rand() < .7 ? RIM_COL.silver : RIM_COL.gun; }
const _qe = new THREE.Euler(), _qsv = V3();
updateWheels = function(){
  let k = 0;
  for (const c of cars){
    if (!c.group.visible) continue;
    const t = c.t, s = t.wr, w = t.ww || .24, wx = t.bike ? 0 : t.W / 2 - w / 2 - .025;
    const zf = t.bike ? t.L / 2 - .38 : (t.wzF ?? t.L / 2 - .85), zr = t.bike ? t.L / 2 - .38 : (t.wzR ?? t.L / 2 - .85), rc = c._rimC || (c._rimC = rimColorFor(c));
    for (let i = 0; i < 4 && k < WHEEL_MAX; i++){
      if (t.bike && i % 2) continue;
      const front = i < 2, left = !t.bike && i % 2 === 1, sx = left ? -1 : 1;
      _v1.set(sx * wx, s, front ? zf : -zr);
      _qe.set(left ? -c.spin : c.spin, (front ? -c.steer * .5 : 0) + (left ? Math.PI : 0), 0, 'YXZ'); _q1.setFromEuler(_qe);
      _m1.compose(_v1, _q1, _qsv.set(w, s, s)); _m1.premultiply(c.group.matrixWorld);
      wheels.setMatrixAt(k, _m1); RIMS.setMatrixAt(k, _m1); RIMS.setColorAt(k, rc); k++;
    }
  }
  wheels.count = RIMS.count = k; wheels.instanceMatrix.needsUpdate = true; RIMS.instanceMatrix.needsUpdate = true; if (RIMS.instanceColor) RIMS.instanceColor.needsUpdate = true;
};
// 운전자 자리 맞추기 (큰 차는 더 높고 앞에)
const createCarQ0 = createCar;
createCar = function(type, x, z, yaw, opts = {}){
  const c = createCarQ0(type, x, z, yaw, opts), t = c.t;
  if (c.drv){ if (!t.bike) c.drv.geometry = DRIVER_GEO2; if (t.dz != null) c.drv.position.z = t.dz; if (t.dy) c.drv.position.y = t.h1 - .9 + t.dy; }
  return c;
};
