// =================== 틀을 따로 빚는 탈것: 툭툭, 스노모빌, 제트스키 ===================
QOWN.tuktuk = () => {
  const t = CAR_T.tuktuk, g = new SkB(), gl = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder(), P = QMAG, H = 1.45, hw = .69, wr = t.wr, zR = -t.wzR, ra = wr + .07, Y = col(0xf2c230), V = col(0x25272b), SE = col(0x8a2f26);
  const top = qPoly([[1.45, .74], [1.3, .92], [1.0, 1.02], [.56, 1.06], [.5, .44], [-.18, .44], [-.24, .94], [-1.45, .96]]), arch = z => { const d = Math.abs(z - zR); return d <= ra ? wr + Math.sqrt(ra * ra - d * d) : 0; }, bot = z => Math.max(z > .72 ? lerp(.24, .52, Math.min(1, (z - .72) / .16)) : .24, arch(z));
  // 몸통
  qBody({ z0: -H, z1: H, hw0: hw, rf: 1.0, rr: .14, n: 2.15, rt: .07, bot, top, sh: z => top(z) - .02, sideCuts: [.58, .68], topF: [.9, .5], topA: [], step: .3, lite: true, wheels: [zR], ra, extraZ: [.5, .56, -.18, -.24, .72, .88], seams: [], cls: Q => { const { seg, cy, cz, ax, G } = Q; if (seg === 0) return [g, QC.UNDER]; if (seg === 3 && cz < .53 && ax < G.xr * .95) return [g, QC.INT]; if (cz > .5 && cz < .56 && cy > .5) return [g, QC.INT]; return [g, seg === 1 && cy > .58 && cy < .68 ? Y : P]; } });
  // 지붕 천막
  qBody({ z0: -H - .02, z1: .84, hw0: hw + .01, rf: .3, rr: .16, n: 2.8, rt: .1, bulge: 0, bot: z => 1.72 + .02 * z, top: z => 1.93 + .03 * (1 - Math.pow((z + .3) / 1.2, 2)), sh: z => 1.86, sideCuts: [1.77], topF: [.86, .45], topA: [], step: .4, lite: true, cls: Q => Q.seg === 1 && Q.cy < 1.77 ? [g, Y] : [g, V] });
  for (const s of [-1, 1]){ qBox(g, .025, .8, .66, s * (hw - .03), 1.33, -1.1, V); qSeg(g, [s * .56, 1.02, .66], [s * .6, 1.75, .56], .045, .045, V); qSeg(g, [s * .65, .92, -.24], [s * .66, 1.74, -.24], .045, .045, V); qSeg(g, [s * .66, 1.2, -.24], [s * .66, 1.2, -.76], .035, .035, QC.CHR);
    qBox(g, .1, .035, .06, s * .3, 1.09, .44, QC.DARK); g.add(cylG(.05, .05, .02, 10), M4(s * .74, 1.28, .62, Math.PI / 2 - .1), QC.DARK); qSeg(g, [s * .57, 1.2, .64], [s * .73, 1.28, .63], .02, .02, QC.DARK);
    bg.add(cylG(.065, .065, .034, 12), M4(s * .52, .66, -H - .012, Math.PI / 2), QC.BR); lg.add(cylG(.062, .062, .03, 12), M4(s * .52, .66, -H - .01, Math.PI / 2), QC.TL); g.add(cylG(.075, .08, .025, 12), M4(s * .52, .66, -H - .002, Math.PI / 2), QC.CHR); qBox(lg, .07, .05, .03, s * .52, .8, -H - .01, col(0xf09a2a)); g.add(cylG(.05, .055, .06, 10), M4(s * .33, .86, 1.2, Math.PI / 2), QC.CHR); lg.add(cylG(.042, .042, .02, 10), M4(s * .33, .86, 1.238, Math.PI / 2), col(0xf0a03a)); }
  qBox(g, hw * 2 - .08, .8, .025, 0, 1.33, -H + .02, V); qBox(gl, .72, .3, .035, 0, 1.44, -H + .015, QC.GL); qBox(g, .8, .02, .04, 0, 1.6, -H + .012, Y); qBox(g, .8, .02, .04, 0, 1.28, -H + .012, Y);
  // 앞유리와 닦개
  gl.add(boxG(1.1, .68, .015), M4(0, 1.4, .612, -.14), QC.GL); qSeg(g, [-.57, 1.06, .665], [.57, 1.06, .665], .04, .04, V); qSeg(g, [-.58, 1.74, .566], [.58, 1.74, .566], .04, .05, V); qSeg(g, [.02, 1.08, .69], [.24, 1.4, .64], .014, .014, QC.DARK);
  // 좌석, 손잡이
  qBox(g, .46, .1, .38, 0, .66, -.02, SE); qBox(g, .4, .24, .34, 0, .52, -.02, QC.DARK); qBox(g, .46, .3, .07, 0, .88, -.24, SE, -.1); qBox(g, 1.14, .13, .46, 0, .99, -.94, SE); qBox(g, 1.14, .46, .1, 0, 1.24, -1.24, SE, -.14); qSeg(g, [-.3, 1.09, .42], [.3, 1.09, .42], .03, .03, QC.CHR); qSeg(g, [0, .5, .5], [0, 1.09, .42], .05, .05, QC.DARK);
  // 등, 앞바퀴 흙받이
  g.add(cylG(.125, .1, .12, 16), M4(0, .82, 1.4, Math.PI / 2), QC.CHR); lg.add(cylG(.108, .108, .02, 16), M4(0, .82, 1.462, Math.PI / 2), QC.HL); g.add(new THREE.CylinderGeometry(wr + .07, wr + .07, .24, 12, 1, true, .4, 2.35), M4(0, wr, t.wzF, 0, 0, Math.PI / 2), P); for (const s of [-1, 1]) qSeg(g, [s * .1, wr, t.wzF], [s * .1, .62, t.wzF - .12], .04, .05, QC.CHR);
  qBox(g, .5, .05, .05, 0, .44, 1.47, QC.CHR); for (const s of [-1, 1]) qSeg(g, [s * .25, .44, 1.47], [s * .34, .5, 1.2], .04, .04, QC.CHR); qBox(g, 1.2, .1, .06, 0, .32, -H - .02, QC.TRIM);
  t._hl = [0, .82, 1.44]; t._tl = [.52, .66, -1.43]; t._pl = [.56, 1.478, .48, -1.478]; return { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build(), skin: false };
};
// ---------- 스노모빌: 뾰족한 덮개, 무한궤도, 휘어 올라간 스키 ----------
QOWN.snowmo = () => {
  const t = CAR_T.snowmo, g = new SkB(), gl = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder(), P = QMAG, K = col(0x1c1e22);
  const top = qPoly([[1.2, .46], [1.0, .64], [.55, .88], [.24, .94], [.12, .64], [-1.2, .62], [-1.36, .56]]), box = (y0, y1) => ({ sideCuts: [y0, y1] });
  qBody({ z0: -1.36, z1: 1.2, hw0: .42, rf: 1.05, rr: .16, n: 2.1, rt: .09, bot: z => z > .5 ? .3 + (z - .5) * .12 : .3, top, sh: z => top(z) - .05, ...box(.42, .5), topF: [.86, .42], topA: [.1], step: .28, lite: true, extraZ: [.12, .24], cls: Q => Q.seg === 0 ? [g, QC.UNDER] : Q.seg === 1 ? [g, Q.cy < .42 ? K : Q.cy < .5 ? QC.WHT : P] : Q.seg === 3 && Q.ax < .1 && Q.cz > .24 ? [g, QC.WHT] : [g, Q.cz < .1 ? K : P] });
  // 안장
  const st = qPoly([[.14, .74], [-.3, .84], [-.85, .84], [-1.18, .93], [-1.28, .88]]); qBody({ z0: -1.28, z1: .14, hw0: .19, rf: .16, rr: .12, n: 2.4, rt: .07, bulge: 0, bot: () => .58, top: st, sh: z => st(z) - .03, sideCuts: [.68], topF: [.8, .4], topA: [], step: .26, lite: true, cls: Q => Q.seg === 0 ? null : [g, K] });
  // 궤도
  qBox(g, .38, .26, 1.45, 0, .15, -.5, K); for (const z of [.22, -1.22]) g.add(cylG(.13, .13, .38, 12), M4(0, .15, z, 0, 0, Math.PI / 2), K); for (let k = 0; k < 13; k++) qBox(g, .4, .03, .035, 0, .015, -1.15 + k * .11, QC.DARK); for (const s of [-1, 1]) for (const z of [-1.0, -.5, 0]) g.add(cylG(.07, .07, .02, 10), M4(s * .2, .14, z, 0, 0, Math.PI / 2), QC.CHR);
  for (const s of [-1, 1]){ const x = s * .46; let a = [x, .035, -.05]; for (const b of [[x, .03, .95], [x, .09, 1.18], [x, .22, 1.34]]){ qSeg(g, a, b, .14, .028, P); a = b; } qBox(g, .03, .05, .8, x, .06, .5, QC.CHR); qSeg(g, [s * .26, .62, .62], [x, .1, .48], .045, .045, QC.CHR); qSeg(g, [s * .26, .4, .3], [x, .1, .48], .035, .035, QC.DARK); qSeg(g, [s * .26, .4, .72], [x, .1, .5], .035, .035, QC.DARK); g.add(cylG(.045, .045, .24, 8), M4(s * .35, .38, .555, .25, 0, s * -.36), col(0xe8c21e));
    lg.add(boxG(.17, .055, .04), M4(s * .13, .69, .965, -.65, s * .24, 0), QC.HL); qBox(g, .2, .08, .03, s * .13, .69, .955, K, -.65, s * .24, 0); gl.add(boxG(.24, .34, .012), M4(s * .23, 1.05, .4, -.62, s * .55, 0), QC.GL); qSeg(g, [s * .3, .4, -.1], [s * .3, .4, .5], .12, .03, K); qSeg(g, [s * .22, .66, -1.0], [s * .22, .74, -1.42], .025, .025, QC.CHR); }
  gl.add(boxG(.32, .36, .012), M4(0, 1.07, .46, -.62), QC.GL); qSeg(g, [0, .9, .24], [0, 1.02, .12], .05, .05, K); qSeg(g, [-.36, 1.03, .1], [.36, 1.03, .1], .03, .03, K); for (const s of [-1, 1]) qSeg(g, [s * .22, 1.03, .1], [s * .38, 1.03, .07], .045, .045, QC.DARK); qSeg(g, [-.22, .74, -1.42], [.22, .74, -1.42], .025, .025, QC.CHR);
  qBox(lg, .34, .06, .03, 0, .6, -1.355, QC.TL); qBox(bg, .34, .06, .03, 0, .6, -1.37, QC.BR); t._hl = [.13, .69, .98]; t._tl = [.1, .6, -1.34]; return { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build(), skin: false };
};
// ---------- 제트스키: 물에 잠기는 배 바닥과 두 겹 색 ----------
QOWN.jetski = () => {
  const t = CAR_T.jetski, g = new SkB(), gl = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder(), P = QMAG, K = col(0x1c1e22), W = col(0xf1f1ee);
  const top = qPoly([[1.45, .34], [1.15, .5], [.7, .62], [.42, .66], [.34, .4], [-1.3, .36], [-1.45, .3]]);
  qBody({ z0: -1.45, z1: 1.45, hw0: .54, rf: 1.75, rr: .2, n: 1.9, rt: .06, bot: z => -.1 + (z > 0 ? .3 * Math.pow(z / 1.45, 2.6) : 0), top, sh: z => top(z) - .04, sideCuts: [.14, .2], topF: [.88, .5], topA: [], step: .3, lite: true, extraZ: [.34, .42], cls: Q => Q.seg === 0 ? [g, W] : Q.seg === 1 ? [g, Q.cy < .14 ? W : Q.cy < .2 ? K : P] : [g, Q.seg === 3 && Q.cz < .34 && Q.ax > .1 ? K : P] });
  const st = qPoly([[.5, .7], [.2, .67], [-.5, .66], [-.62, .76], [-1.1, .74], [-1.2, .66]]); qBody({ z0: -1.2, z1: .5, hw0: .19, rf: .2, rr: .14, n: 2.4, rt: .08, bulge: 0, bot: () => .3, top: st, sh: z => st(z) - .03, sideCuts: [.52], topF: [.8, .4], topA: [], step: .28, lite: true, cls: Q => Q.seg === 0 ? null : [g, Q.seg === 1 && Q.cy < .52 ? P : K] });
  qSeg(g, [0, .62, .6], [0, .96, .3], .14, .1, P); qSeg(g, [-.38, .97, .27], [.38, .97, .27], .032, .032, K); for (const s of [-1, 1]){ qSeg(g, [s * .22, .97, .27], [s * .4, .97, .23], .046, .046, QC.DARK); qBox(g, .1, .07, .04, s * .34, .74, .78, P); qBox(g, .085, .055, .01, s * .34, .74, .757, QC.MIRG); lg.add(boxG(.16, .04, .04), M4(s * .15, .52, 1.12, -.5, s * .3, 0), QC.HL); qBox(g, .05, .03, .9, s * .4, .42, -.6, W); }
  gl.add(boxG(.42, .16, .012), M4(0, .76, .68, -.8), QC.GL); g.add(cylG(.09, .11, .2, 10), M4(0, .04, -1.5, Math.PI / 2), QC.DARK); qBox(g, .5, .05, .12, 0, .34, -1.42, K); qBox(lg, .16, .05, .03, 0, .27, -1.45, QC.TL); qBox(bg, .16, .05, .03, 0, .27, -1.46, QC.BR);
  t._hl = [.15, .52, 1.16]; t._tl = [.05, .27, -1.42]; return { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build(), skin: false };
};
// ---------- 골목 스쿠터: 둥근 앞가리개와 볼록한 옆구리 ----------
QOWN.vespa = () => {
  const t = CAR_T.vespa, g = new SkB(), gl = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder(), P = QMAG, K = col(0x1c1e22), S = col(0x6a4a34), n = LOW ? 12 : 16;
  const ball = (x, y, z, a, b, c, m) => g.add(new THREE.SphereGeometry(1, n, n * .6 | 0), M4(x, y, z).multiply(new THREE.Matrix4().makeScale(a, b, c)), m);
  for (const z of [.68, -.62]) wheelAt(g, 0, .24, z, .24, .11);
  const top = qPoly([[.02, .5], [-.1, .72], [-.6, .75], [-.88, .62], [-.98, .5]]); qBody({ z0: -.98, z1: .02, hw0: .165, rf: .1, rr: .34, n: 2.1, rt: .1, bulge: 0, bot: z => .34 + (z < -.4 ? (-.4 - z) * .22 : 0), top, sh: z => top(z) - .05, sideCuts: [.5], topF: [.8, .4], topA: [], step: .2, lite: true, cls: Q => [g, Q.seg === 0 ? QC.UNDER : P] });
  for (const s of [-1, 1]){ ball(s * .15, .5, -.55, .125, .19, .36, P); qBox(g, .012, .018, .5, s * .272, .5, -.55, QC.CHR); qSeg(g, [s * .12, .33, .02], [s * .12, .33, .5], .05, .03, QC.CHR); }
  qBox(g, .32, .045, .56, 0, .315, .2, P); qBox(g, .22, .012, .46, 0, .342, .2, K);
  // 앞가리개: 세로 조각을 둥글게 두른다
  for (let k = -3; k <= 3; k++){ const a = k * .2, x = Math.sin(a) * .36, z = .47 - (1 - Math.cos(a)) * .36 * 1.5, h = .9 - Math.abs(k) * .018; g.add(boxG(.082, h - .32, .022), M4(x, (h + .32) / 2, z - .02, -.13, a, 0), P); } qSeg(g, [-.2, .895, .4], [.2, .895, .4], .02, .02, QC.CHR); qBox(g, .05, .3, .02, 0, .6, .49, QC.CHR, -.13);
  ball(0, .36, .68, .095, .17, .27, P); qSeg(g, [0, .3, .68], [0, 1.0, .42], .055, .055, P); ball(0, 1.0, .43, .1, .085, .14, P); g.add(cylG(.075, .075, .03, 14), M4(0, 1.005, .565, Math.PI / 2), QC.CHR); lg.add(cylG(.064, .064, .02, 14), M4(0, 1.005, .58, Math.PI / 2), QC.HL);
  qSeg(g, [-.3, 1.02, .38], [.3, 1.02, .38], .03, .03, QC.CHR); for (const s of [-1, 1]){ qSeg(g, [s * .2, 1.02, .38], [s * .32, 1.02, .36], .045, .045, K); qSeg(g, [s * .16, 1.03, .4], [s * .28, 1.2, .38], .014, .014, QC.CHR); g.add(cylG(.05, .05, .015, 12), M4(s * .29, 1.22, .38, Math.PI / 2), QC.CHR); lg.add(cylG(.025, .025, .02, 8), M4(s * .17, .8, .46, Math.PI / 2), col(0xf09a2a)); }
  const st = qPoly([[.02, .8], [-.3, .84], [-.72, .86], [-.8, .82]]); qBody({ z0: -.8, z1: .02, hw0: .145, rf: .12, rr: .12, n: 2.4, rt: .05, bulge: 0, bot: () => .72, top: st, sh: z => st(z) - .02, sideCuts: [.76], topF: [.8, .4], topA: [], step: .25, lite: true, cls: Q => Q.seg === 0 ? null : [g, S] });
  qSeg(g, [-.12, .8, -.95], [.12, .8, -.95], .02, .02, QC.CHR); for (const s of [-1, 1]) qSeg(g, [s * .12, .78, -.7], [s * .12, .8, -.95], .02, .02, QC.CHR); g.add(cylG(.035, .045, .3, 8), M4(.17, .24, -.72, Math.PI / 2 + .1), QC.CHR); qBox(lg, .09, .06, .03, 0, .6, -.955, QC.TL); qBox(bg, .09, .06, .03, 0, .6, -.965, QC.BR);
  t._hl = [0, 1.0, .56]; t._tl = [.02, .6, -.93]; return { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build(), skin: false };
};
