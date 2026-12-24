// =================== 랜드마크 다듬기: 홈이 팬 붉은 바위, 둥근 바위산, 창이 달린 의사당, 돌을 쌓은 피라미드 ===================
const rockAt = (kind, x, z, r, h, c, y = -2, rx = r, big = 1) => { const G = pkGrid(kind, Math.abs(Math.round(x + z * 3)) % 997, big ? 18 : 14, big ? 120 : 48); peakAdd({ x, z, r, rx, h, c, G, y, m: null }); };
LMB.monolith = (g, x, z) => { rockAt('mesa', x, z, 150, 96, 0xd4703f, -2, 340); xbox(x - 312, x + 312, z - 52, z + 52, 80); xbox(x - 222, x + 222, z - 104, z + 104, 70); xbox(x - 106, x + 106, z - 132, z + 132, 60); };
const sugarloafMK = LMB.sugarloaf;
LMB.sugarloaf = (g, x, z) => { const n = MOUNTS.length, t = { add(){} }; sugarloafMK(new Proxy(g, { get: (o, k) => k === 'add' ? (q, m, c) => { if (q.type === 'SphereGeometry') return; return o.add(q, m, c); } : o[k] }), x, z); MOUNTS.length = n; rockAt('dome', x, z, 82, 172, 0x857d72, -2, 72, 0); rockAt('dome', x - 170, z + 140, 62, 88, 0x7c7a6c, -2, 58, 0); };
// 네 벽에 같은 것을 단다: f(벽을 따라간 거리, 높이, 너비, 높이, 두께, 색)
const wallsOf = (x, z, hx, hz) => [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([sx, sz]) => ({ L: sx ? hz : hx, box(g, u, y, w, h, t, c){ const px = sx ? x + sx * hx : x + u, pz = sz ? z + sz * hz : z + u; gBox(g, sx ? t : w, h, sz ? t : w, px, y, pz, c); } }));
const clockMK = LMB.clock;
LMB.clock = (g, x, z) => {
  clockMK(g, x, z); const S = 0xd9c08a, D = 0x39434d, T = 0xb79c62;
  // 의사당: 창 두 줄, 세로 기둥, 처마와 슬레이트 지붕
  const cx = x - 58; for (const W of wallsOf(cx, z, 45, 11)){ const n = Math.round(W.L * 2 / 4.1); for (let i = 0; i <= n; i++) W.box(g, -W.L + i * W.L * 2 / n, 10.4, .8, 20.8, .9, S); for (let i = 0; i < n; i++){ const u = -W.L + (i + .5) * W.L * 2 / n; W.box(g, u, 5.2, 1.9, 5.4, .3, D); W.box(g, u, 14, 1.9, 6, .3, D); W.box(g, u, 5.2, .18, 5.4, .44, S); W.box(g, u, 14, .18, 6, .44, S); } W.box(g, 0, 9.4, W.L * 2, .8, .7, T); W.box(g, 0, 19.9, W.L * 2 + .6, .9, 1, T); }
  gBox(g, 87, 2.4, 14, cx, 21.2, z, 0x55605a); gBox(g, 86, 1.6, 8, cx, 23, z, 0x4b564f);
  // 시계탑: 세로 띠와 좁은 창
  for (const W of wallsOf(x, z, 6.5, 6.5)){ for (const u of [-6.1, -3.2, 0, 3.2, 6.1]) W.box(g, u, 28, .7, 56, .7, S); for (let k = 0; k < 5; k++) for (const u of [-4.65, -1.6, 1.6, 4.65]) W.box(g, u, 7 + k * 10.4, .8, 6.6, .3, D); for (const y of [1.4, 12.4, 22.8, 33.2, 43.6, 54.4]) W.box(g, 0, y, 13.6, .8, .9, T); }
  for (const W of wallsOf(x, z, 7.2, 7.2)){ W.box(g, 0, 56.4, 15.2, 1, .9, T); W.box(g, 0, 71.8, 15.4, 1.2, 1.1, T); for (const u of [-6.6, 6.6]) W.box(g, u, 64, 1.1, 15.4, .8, S); }
};
const onionMK = LMB.onion;
LMB.onion = (g, x, z) => { onionMK(g, x, z); const S = 0xf0e8d6, D = 0x3b2a2e; for (const W of wallsOf(x, z, 20, 20)){ for (let i = 0; i <= 5; i++) W.box(g, -20 + i * 8, 7, 1.1, 14, .8, S); for (let i = 0; i < 5; i++){ const u = -16 + i * 8; W.box(g, u, 5.6, 4.4, 8.4, .4, S); W.box(g, u, 5.2, 3.2, 7, .6, D); W.box(g, u, 11.7, 2.2, 2, .5, S); } W.box(g, 0, 13.4, 40.6, .9, 1, S); W.box(g, 0, .9, 40.6, 1.8, .9, 0xd8cdb6); } };
const tajMK = LMB.taj;
LMB.taj = (g, x, z) => { tajMK(g, x, z); const S = 0xfdfbf6, D = 0xa79f92, T = 0xe2d9c8; for (const W of wallsOf(x, z, 20.3, 20.3)){ W.box(g, 0, 9.6, 8.4, 14.6, .5, D); W.box(g, 0, 17.4, 6, 2, .5, D); W.box(g, 0, 18.8, 3, 1.2, .5, D); W.box(g, 0, 21.6, 14, .9, .8, S); for (const s of [-1, 1]){ W.box(g, s * 6.8, 11.6, 1, 20, .8, S); W.box(g, s * 19.4, 13, 1.2, 26, .8, S); for (const y of [6.4, 17.2]){ W.box(g, s * 13, y, 6.6, 8.6, .3, T); W.box(g, s * 13, y - .4, 4.4, 6.2, .5, D); W.box(g, s * 13, y + 3.2, 2.6, 1.2, .5, D); } } W.box(g, 0, 26, 41, .9, .9, S); } };
const pyramidsMK = LMB.pyramids;
LMB.pyramids = (g, x, z) => {
  pyramidsMK(new Proxy(g, { get: (o, k) => k === 'add' ? (q, m, c) => { if (q.type === 'ConeGeometry' && q.parameters.radialSegments === 4 && m.elements[5] * q.parameters.height > 40) return; return o.add(q, m, c); } : o[k] }), x, z);
  for (const [dx, dz, h, top] of [[0, 0, 120, 0], [-180, 150, 104, .24], [-320, 270, 56, 0]]){ const s = h * .79, n = Math.round(h / 3.6), y1 = h * (1 - top); for (let i = 0; i < n; i++){ const y0 = i * h / n, w = 2 * s * (1 - y0 / h); if (y0 >= y1 - .1) break; const j = (i * 7 + (dx ? 3 : 0)) % 5, c = [0xd9bf88, 0xd2b67c, 0xdcc48f, 0xcfb279, 0xd6bb83][j]; gBox(g, w, h / n + .02, w, x + dx, y0 + h / n / 2, z + dz, c); } if (top) gCone(g, s * 1.414 * top * 1.03, h * top, x + dx, h * (1 - top / 2), z + dz, 0xeadfc4, 4, Math.PI / 4); }
};
