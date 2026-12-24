// =================== 랜드마크 다시 짓기: 격자 철탑, 아치가 뚫린 경기장, 엎드린 석상, 횃불 여신상, 처마가 들린 오층탑, 돌담 계단밭 ===================
const _mk4 = new THREE.Matrix4(), _mkP = V3(), _mkS = V3();
// 두 점을 잇는 막대. 상자 하나를 늘여 써서 재료가 늘지 않는다
function mkBar(g, a, b, w, c){ _d4.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = _d4.length(); _q4.setFromUnitVectors(_up4, _d4.normalize()); g.add(UBOX, _mk4.compose(_mkP.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q4, _mkS.set(w, L, w)), c); }
const mkAt = (K, y, k) => { let i = 0; while (i < K.length - 2 && y > K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return lerp(a[k], b[k], (y - a[0]) / (b[0] - a[0])); };
// ---------- 높은 철탑 ----------
LMB.eiffel = (g, x, z) => {
  const C = 0x7a6650, D = 0x5f4e3d, T = 0x8b7760, K = [[3, 24, 8.4], [13, 19.9, 7.2], [22, 16.7, 6.2], [30, 14.3, 5.4], [41, 11.2, 4.6], [51, 9, 3.9], [60, 7.3, 3.3]], F = [[0, 0], [1, 0], [1, 1], [0, 1]];
  for (const sx of [1, -1]) for (const sz of [1, -1]){
    gBox(g, 11.4, 3.6, 11.4, x + sx * 20.6, 1.8, z + sz * 20.6, 0xb9ab92); gBox(g, 12.4, .7, 12.4, x + sx * 20.6, 3.5, z + sz * 20.6, 0xcabda5); xbox(x + sx * 20.6 - 6, x + sx * 20.6 + 6, z + sz * 20.6 - 6, z + sz * 20.6 + 6, 30);
    for (let i = 0; i < K.length - 1; i++){ const P = (q, f) => [x + sx * (q[1] - (f[0] ? q[2] : 0)), q[0], z + sz * (q[1] - (f[1] ? q[2] : 0))], a = K[i], b = K[i + 1], w = 1.05 - i * .08; for (let k = 0; k < 4; k++){ const f = F[k], h = F[(k + 1) % 4]; mkBar(g, P(a, f), P(b, f), w, C); mkBar(g, P(a, f), P(b, h), w * .42, T); mkBar(g, P(a, h), P(b, f), w * .42, T); mkBar(g, P(b, f), P(b, h), w * .5, D); } }
  }
  // 다리 사이의 아치
  for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const P = (u, y) => { const o = mkAt(K, y, 1) - .4; return [x + (ax ? ax * o : u), y, z + (az ? az * o : u)]; }, n = 14; let p = null, q = null; for (let i = 0; i <= n; i++){ const a = i / n * Math.PI, r = P(-Math.cos(a) * 12.4, 12.4 + Math.sin(a) * 13.2), s = P(-Math.cos(a) * 14.2, 12.4 + Math.sin(a) * 15.6); if (p){ mkBar(g, p, r, .7, C); mkBar(g, q, s, .5, C); mkBar(g, p, s, .26, T); } mkBar(g, r, s, .3, T); p = r; q = s; } }
  // 두 층의 전망대: 가운데가 뚫려 아래에서 하늘이 보인다
  for (const [y, o, i, h] of [[30.2, 17.8, 8.6, 2.2], [60.4, 9.6, 3.6, 1.8]]){ const m = (o + i) / 2, t = o - i; for (const s of [-1, 1]){ gBox(g, o * 2, h, t, x, y, z + s * m, D); gBox(g, t, h, i * 2, x + s * m, y, z, D); gBox(g, o * 2 + .6, .4, .4, x, y + h / 2 + 1.3, z + s * o, T); gBox(g, .4, .4, o * 2 + .6, x + s * o, y + h / 2 + 1.3, z, T); gBox(g, o * 1.1, 2.7, t * .5, x, y + h / 2 + 1.35, z + s * m, 0x3d5561); gBox(g, o * 1.16, .4, t * .62, x, y + h / 2 + 2.9, z + s * m, C); const n = Math.round(o * .9); for (let k = 0; k <= n; k++) for (const v of [0, 1]) gBox(g, .16, 1.4, .16, v ? x + s * o : x - o + k * o * 2 / n, y + h / 2 + .7, v ? z - o + k * o * 2 / n : z + s * o, T); } }
  const S = [[61, 5.6], [70, 4.7], [79, 3.9], [88, 3.2], [97, 2.65], [106, 2.2], [115, 1.9]];
  for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < 4; k++){ const P = (q, f) => [x + (f[0] ? -q[1] : q[1]), q[0], z + (f[1] ? -q[1] : q[1])], a = S[i], b = S[i + 1], f = F[k], h = F[(k + 1) % 4]; mkBar(g, P(a, f), P(b, f), .72 - i * .05, C); mkBar(g, P(a, f), P(b, h), .3, T); mkBar(g, P(a, h), P(b, f), .3, T); mkBar(g, P(b, f), P(b, h), .34, D); }
  gBox(g, 7, 1, 7, x, 115.6, z, D); gBox(g, 5, 2.8, 5, x, 117.4, z, 0x3d5561); gBox(g, 6, .6, 6, x, 119, z, C); gSph(g, x, 119.2, z, 2.1, 2.4, 2.1, D, 10); gCyl(g, .16, .3, 11, x, 126, z, D, 6); gCyl(g, .9, .9, .3, x, 124, z, T, 8);
  // 거리 카페
  for (let k = 0; k < 8; k++){ const tx = x + 46 + (k % 4) * 7, tz = z - 12 + Math.floor(k / 4) * 9; gCyl(g, .7, .7, .1, tx, 1.1, tz, 0xf2f2f2, 12); gCyl(g, .08, .08, 1.1, tx, .55, tz, 0x333333, 6); gCyl(g, .06, .06, 2.6, tx, 1.3, tz, 0x555555, 5); gCone(g, 1.8, .7, tx, 2.9, tz, k % 2 ? 0xc0392b : 0x2e5e8e, 10); for (const s of [-1, 1]){ gBox(g, .5, .08, .5, tx + s * 1.15, .5, tz, 0x7a5a3a); gBox(g, .08, .6, .5, tx + s * 1.38, .8, tz, 0x7a5a3a); gBox(g, .07, .5, .07, tx + s * 1.15, .25, tz, 0x2b2b2b); } }
};
// 아치가 뚫린 벽 한 칸: 너비, 높이, 뚫린 너비, 아치가 시작하는 높이. 두께는 놓을 때 늘인다
const ARCHG = new Map();
function archGeo(w, h, ow, sy){ const key = [w, h, ow, sy].join(); let q = ARCHG.get(key); if (q) return q; const s = new THREE.Shape(), o = ow / 2; s.moveTo(-w / 2, 0); s.lineTo(-o, 0); s.lineTo(-o, sy); for (let k = 1; k < 9; k++){ const a = Math.PI * (1 - k / 9); s.lineTo(Math.cos(a) * o, sy + Math.sin(a) * o); } s.lineTo(o, sy); s.lineTo(o, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); q = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 1 }); q.translate(0, 0, -.5); ARCHG.set(key, q); return q; }
// ---------- 옛 원형 경기장: 층마다 아치와 반기둥, 한쪽은 무너졌다 ----------
LMB.colosseum = (g, x, z) => {
  const R = 58, N = 36, B = 6.28318 * R / N, A = i => i / N * 6.28318, S = [0xd9c8a8, 0xcebb98, 0xd4c1a0], T = 0xbfab87, D = 0x54483a, has = (t, i) => { i = (i + N) % N; return t < 2 || (t === 2 ? i <= 19 || i >= 31 : i <= 14 || i >= 33); };
  const put = (i, r, w, h, d, y, c, u = 0, tilt = 0) => { const a = A(i); gBox(g, w, h, d, x + Math.cos(a) * r - Math.sin(a) * u, y, z + Math.sin(a) * r + Math.cos(a) * u, c, 0, -a - Math.PI / 2, tilt); };
  const AG = archGeo(+(B + .3).toFixed(2), 9.9, 6.2, 5);
  for (let i = 0; i < N; i++){
    for (let t = 0; t < 4; t++){ const y = t * 10.6, a = A(i), on = has(t, i), c = S[(i * 5 + t) % 3];
      if (t < 3 && (on || has(t, i - 1))){ gCyl(g, .62, .72, 8.6, x + Math.cos(a) * (R + 2.5), y + 4.5, z + Math.sin(a) * (R + 2.5), 0xe2d3b6, 7); gBox(g, 1.9, .7, 1.7, x + Math.cos(a) * (R + 2.5), y + 9, z + Math.sin(a) * (R + 2.5), T, 0, -a - Math.PI / 2); }
      if (!on) continue; if (t < 3){ const e = A(i + .5); g.add(AG, M4(x + Math.cos(e) * R, y, z + Math.sin(e) * R, 0, -e - Math.PI / 2, 0, 1, 1, 4.4), c); put(i + .5, R, B + .7, .8, 5.7, y + 10.3, T); }
      else { put(i + .5, R + .4, B + .5, 9, 3.4, y + 4.5, c); if (i % 2) put(i + .5, R + 1.2, 1.9, 1.9, 2.4, y + 4.4, D); put(i, R + 2, 1.2, 9, .9, y + 4.5, 0xe2d3b6); put(i + .5, R + .4, B + .7, .9, 4.6, y + 9.2, T); } }
    put(i + .5, R - 6.4, B * .93, 20.6, 2.4, 10.3, D);
  }
  // 안쪽 관람석과 모래밭, 그 아래 드러난 벽들
  const M = 30; for (let k = 0; k < 6; k++) for (let i = 0; i < M; i++){ const r = 49 - k * 4, h = 19 - k * 2.9, a = (i + .5) / M * 6.28318; if (k < 2 && (i * 7 + k) % 9 === 0) continue; gBox(g, 6.28318 * r / M + .5, h, 4.3, x + Math.cos(a) * r, h / 2, z + Math.sin(a) * r, [0xc9b48e, 0xbda780, 0xd0bd99][(i + k * 2) % 3], 0, -a - Math.PI / 2); }
  gCyl(g, 27, 27, .5, x, .25, z, 0xcfae74, 36); for (let i = -4; i <= 4; i++) gBox(g, Math.sqrt(1 - i * i / 26) * 40, 2.4, .8, x + 4, 1.2, z + i * 4.6, 0xa8926c); xbox(x - R - 3, x + R + 3, z - R - 3, z + R + 3, 33);
};
// ---------- 피라미드 앞의 석상: 앞발을 뻗고 엎드린 사자 몸, 두건을 쓴 얼굴 ----------
const SPHX = { g: null };
function sphinxGeo(){
  if (SPHX.g) return SPHX.g; const b = new Beast(), Q = [0xcfae70, 0xc4a263, 0xd6b87c, 0xbd9a5c], band = (t, a, v) => Q[Math.floor(v[1] / 1.55 + Math.sin(v[2] * .23) * .5 + 40) % 4], lay = (t, a) => 1 + .022 * Math.sin(t * 9 + a * 2) + .018 * Math.sin(a * 11);
  b.loft([[-25, 5.4, 1.4, 1.8, 3], [-23.2, 6, 5.4, 4.6, 6], [-18, 6.6, 7.2, 6, 6.6], [-9, 6.4, 6.6, 5.2, 6.4], [2, 6.6, 6.3, 5.2, 6.6], [9, 7.2, 6.7, 6.8, 7.2], [13.4, 7.8, 6.4, 7.8, 7.8], [16.4, 7.6, 5, 6.4, 7.6], [17.6, 7, 2.6, 3.6, 7]], { seg: 26, sub: 4, c: band, box: .72, bump: lay });
  for (const s of [-1, 1]){
    b.loft([[-24, 4.6, 1, 1.4, 4.4, s * 6.6], [-20.5, 5.2, 2.6, 5.2, 5.2, s * 6.8], [-15, 5.4, 3.1, 6, 5.4, s * 7], [-9.6, 4, 2.6, 3.8, 4, s * 7.4], [-7.4, 2.6, 1.4, 1.8, 2.6, s * 7.6]], { seg: 14, sub: 3, c: band, bump: lay });
    b.loft([[-13, 1.6, 1.6, 1.5, 1.6, s * 8.8], [-7, 1.6, 1.7, 1.5, 1.6, s * 8.9], [-3.4, 1.3, 1.9, 1.3, 1.3, s * 8.9], [-2, .9, 1.2, .8, .9, s * 8.9]], { seg: 10, sub: 2, c: band, box: .8 });
    b.loft([[9, 3.4, 2.5, 3.6, 3.4, s * 5], [16, 2.7, 2.4, 2.8, 2.7, s * 5.1], [26, 2.3, 2.3, 2.1, 2.3, s * 5.1], [33, 2.1, 2.5, 2, 2.1, s * 5.1], [36.4, 1.8, 2.8, 1.7, 1.8, s * 5.1], [38, 1.2, 2, 1, 1.2, s * 5.1]], { seg: 14, sub: 3, c: band, box: .74, bump: lay }); for (const k of [-1.7, 0, 1.7]) b.ball(s * 5.1 + k, 1.25, 37.4, .85, 1.1, 1.5, 0xc9a869);
  }
  // 두건: 어깨까지 내려온 넓은 자락에 줄무늬
  b.loft([[11.4, 11.6, 6.6, 4, 4.4], [11.8, 14.4, 7, 4, 4], [12.1, 17.4, 6.7, 4, 3.4], [12.3, 20.4, 6, 4, 3], [12.5, 23.2, 5.1, 3.8, 3.2], [12.8, 25.8, 4.1, 3.4, 3.6], [13, 27.5, 2.7, 2.4, 2.8], [13, 28.3, .4, .4, .5]], { seg: 24, sub: 5, hard: true, box: .8, c: (i, j, S) => { const a = Math.sin((j + .5) / S * 6.283); return a < -.62 && i > 13 ? 0xd3b478 : i % 2 ? 0xb48f50 : 0xcfae70; } });
  b.loft([[15.4, 15.9, 1.4, 1.6, 1.1], [15.7, 17, 2.5, 2.4, 1.8], [15.8, 18.9, 3.3, 2.6, 2.3], [15.8, 21.2, 3.5, 2.6, 2.45], [15.6, 23.2, 3.3, 2.5, 2.35], [15.1, 24.8, 2.7, 2.2, 2.1], [14.6, 25.6, 1, 1, 1]], { seg: 20, sub: 4, c: 0xd6b87c });
  for (const s of [-1, 1]){ b.ball(s * 1.4, 21.6, 17.75, .85, .42, .4, 0x7d5f34); b.ball(s * 1.4, 22.35, 17.8, 1.05, .2, .42, 0xb8965a); b.ball(s * 3.7, 20.8, 14.8, .55, 1.35, .95, 0xc4a263); b.ball(s * 1.85, 19.1, 17.55, .95, .9, .5, 0xd9bc82); }
  b.ball(0, 20.35, 18.05, .62, 1.05, .5, 0xc4a263); b.ball(0, 18.05, 17.75, 1.15, .24, .36, 0xa4814a); b.ball(0, 17.55, 17.7, .95, .24, .34, 0xb8965a); return SPHX.g = b.geo(1);
}
const pyramidsM2 = LMB.pyramids;
LMB.pyramids = (g, x, z) => {
  const old = new Set([0xc9a96a, 0xc2a062]); pyramidsM2(new Proxy(g, { get: (o, k) => k === 'add' ? (q, m, c) => { if (q === UBOX && old.has(c)) return; return o.add(q, m, c); } : o[k] }), x, z);
  const sx = x + 170, sz = z + 30; g.add(sphinxGeo(), M4(sx, 0, sz, 0, Math.PI / 2, 0), 0xffffff); gBox(g, 72, .3, 28, sx + 6, -.135, sz, 0xbfa066); gBox(g, 68, .3, 24, sx + 6, -.12, sz, 0xcbad72); gBox(g, .8, 4.6, 2.8, sx + 19.4, 3, sz, 0x9c8360); gBox(g, .3, 3.6, 2.1, sx + 19.9, 3, sz, 0x857050);
  // 진입로 양쪽에 늘어선 기둥 토막
  for (let k = 0; k < 6; k++) for (const s of [-1, 1]){ const h = [5.4, 3.2, 6, 2.2, 4.6, 5.8][(k + (s > 0 ? 2 : 0)) % 6], px = sx + 48 + k * 9, pz = sz + s * 9; gCyl(g, 1, 1.1, h, px, h / 2, pz, 0xcbb07a, 10); gCyl(g, 1.5, 1.5, .5, px, .25, pz, 0xb89a62, 10); if (h > 5) gBox(g, 2.6, .8, 2.6, px, h + .3, pz, 0xd6b87c); xbox(px - 1.1, px + 1.1, pz - 1.1, pz + 1.1, h); }
};
// ---------- 횃불을 든 여신상 ----------
const LADY = { g: null };
function ladyGeo(){
  if (LADY.g) return LADY.g; const b = new Beast(), G0 = 0x86c2ad, G1 = 0x76b29d, G2 = 0x5f9a87, fold = (t, a) => 1 + (t < 5.5 ? .06 * Math.sin(a * 11 + t * .7) + .035 * Math.sin(a * 5 - t) : .02 * Math.sin(a * 7)), sh = (t, a) => { const q = Math.sin(a * 11 + t * .7); return t < 5.5 && q < -.45 ? G2 : q > .5 ? G0 : G1; };
  b.loft([[0, 28, 5.1, 4.5, 4.9], [0, 30, 5.2, 4.5, 4.9], [.1, 35, 4.6, 4, 4.4], [.1, 40, 4, 3.4, 3.8], [.1, 44.6, 3.4, 2.9, 3.4], [.1, 48, 2.9, 2.3, 2.7], [.15, 51.2, 3.2, 2.2, 2.7], [.1, 53.8, 3.1, 1.8, 2.1], [.1, 55.2, 1.7, 1.3, 1.4], [.2, 56.2, 1.05, 1, 1]], { seg: 34, sub: 4, c: sh, bump: fold });
  b.loft([[-2.4, 52.6, .9, .7, .7, -2.6], [-1.2, 53.6, 1.3, .8, 1, -1.6], [1.6, 52.2, 1.2, .7, .9, .2], [2.7, 48.6, 1.1, .6, .8, 1.9], [2.6, 44.5, .9, .6, .7, 2.6]], { seg: 10, sub: 4, c: G0 });
  b.loft([[.2, 55.6, 1, .95, 1], [.35, 57, 1.45, 1.4, 1.5], [.45, 58.4, 1.72, 1.7, 1.75], [.4, 59.9, 1.68, 1.75, 1.6], [.2, 61.1, 1.25, 1.4, 1.2], [.1, 61.8, .3, .4, .3]], { seg: 16, sub: 4, c: G0 }); b.ball(0, 58.7, -1.2, 1.55, 1.7, 1.3, G2, undefined, 10); b.ball(0, 58.4, 2.15, .26, .55, .36, G0); for (const s of [-1, 1]){ b.ball(s * .62, 58.9, 2, .32, .14, .16, G2); b.ball(s * 1.5, 58.2, -.2, .5, 1.4, 1, G2); } b.ball(0, 57.3, 1.95, .5, .11, .16, G2);
  // 치켜든 오른팔과 판을 안은 왼팔
  b.loft([[0, 52.4, 1.5, 1.2, 1.2, 2.5], [.1, 55, 1.45, 1.2, 1.2, 3.6], [.2, 58.6, 1.2, 1.05, 1.05, 4.5], [.25, 60.4, 1.3, 1.15, 1.15, 4.8], [.3, 60.8, .8, .72, .72, 4.85], [.3, 64.4, .66, .6, .6, 5.1], [.3, 66.6, .5, .5, .5, 5.2]], { seg: 12, sub: 4, c: sh }); b.ball(5.2, 67, .35, .72, .8, .7, G0);
  b.loft([[.1, 53, 1.4, 1.1, 1.1, -2.5], [.3, 50.6, 1.4, 1.2, 1.2, -3.6], [1, 48.2, 1.2, 1.1, 1.1, -4], [2.4, 47.4, .9, .8, .8, -3.7], [3.4, 47.8, .7, .6, .6, -3.1]], { seg: 12, sub: 4, c: sh }); return LADY.g = b.geo(1);
}
LMB.statue = (g, x, z) => {
  const S = [0xb9b1a3, 0xc6beb0, 0xa79f91], Y = 0xd8b04a, G = 0x76b29d; for (let i = 0; i < 11; i++){ const a = i / 11 * 6.28318; gBox(g, 9, 4, 9, x + Math.cos(a) * 14, 2, z + Math.sin(a) * 14, S[i % 3 ? 0 : 2], 0, -a + Math.PI / 4); } gCyl(g, 16, 17, 4, x, 2, z, S[0], 11); gBox(g, 21, 1.4, 21, x, 4.6, z, S[1]); gBox(g, 17.4, 6, 17.4, x, 8.2, z, S[0]); gBox(g, 18.4, .8, 18.4, x, 11.4, z, S[1]);
  gBox(g, 13, 12, 13, x, 17.6, z, S[2]); for (const W of wallsOf(x, z, 7, 7)){ for (const u of [-6.2, -3.2, 0, 3.2, 6.2]) W.box(g, u, 17.6, 1.3, 11.6, 1.6, S[1]); for (const u of [-4.7, -1.6, 1.6, 4.7]) W.box(g, u, 17, 1.5, 9, .5, 0x4a463f); W.box(g, 0, 12.6, 16, 1.4, 1.8, S[0]); }
  gBox(g, 16.6, 1.6, 16.6, x, 24.2, z, S[1]); gBox(g, 13.6, 2, 13.6, x, 25.8, z, S[0]); gBox(g, 12.6, 1.4, 12.6, x, 27.2, z, S[1]); g.add(ladyGeo(), M4(x, 0, z), 0xffffff);
  gCyl(g, 1.9, 1.75, .8, x, 60.9, z + .3, 0x86c2ad, 14); for (let k = 0; k < 7; k++){ const a = (k - 3) * .43, dx = Math.sin(a), dy = Math.cos(a) * .86, p = [x + dx * 1.7, 61 + dy * .8, z + .9]; for (let q = 0; q < 3; q++) mkBar(g, [p[0] + dx * q * 1.05, p[1] + dy * q * 1.05, p[2] + q * .22], [p[0] + dx * (q + 1) * 1.05, p[1] + dy * (q + 1) * 1.05, p[2] + (q + 1) * .22], .42 - q * .13, 0x86c2ad); }
  gCyl(g, .42, .3, 3.4, x + 5.25, 68.6, z + .4, G, 10); gCyl(g, 1.5, .5, 1.1, x + 5.25, 70.6, z + .4, 0x86c2ad, 14); gCyl(g, 1.66, 1.66, .28, x + 5.25, 71.2, z + .4, G, 14); gSph(g, x + 5.25, 72.4, z + .4, 1.1, 1.5, 1.1, Y, 10); gSph(g, x + 5.4, 73.9, z + .4, .62, 1.3, .62, 0xffd36a, 8); gCone(g, .3, 1.6, x + 5.5, 75.4, z + .4, 0xffe9a8, 6);
  gBox(g, 3, 4.8, .7, x - 3.2, 50, z + 3.1, 0x86c2ad, -.22, .2, .16); gBox(g, 2.2, .22, .2, x - 3.25, 50.8, z + 3.5, 0x5f9a87, -.22, .2, .16); gBox(g, 2.2, .22, .2, x - 3.2, 50.1, z + 3.62, 0x5f9a87, -.22, .2, .16); xbox(x - 17, x + 17, z - 17, z + 17, 4.4); xbox(x - 10, x + 10, z - 10, z + 10, 28);
};
// ---------- 처마가 들린 지붕: 네 귀퉁이가 살짝 올라간다 ----------
const EAVE = new Map();
function eaveGeo(lift, top){
  const key = lift + '/' + top; let q = EAVE.get(key); if (q) return q; const P = [], I = [], n = 10, m = 5; for (let s = 0; s < 4; s++){ const a = s * Math.PI / 2, c = Math.cos(a), d = Math.sin(a), o = P.length / 3; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++){ const v = j / m, u = i / n * 2 - 1, w = 1 - (1 - top) * v, y = Math.pow(v, 1.3) + lift * Math.pow(Math.abs(u), 3) * (1 - v) * (1 - v), px = u * w, pz = w; P.push(px * c + pz * d, y, pz * c - px * d); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++){ const k = o + j * (n + 1) + i; I.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1); }
    const e = P.length / 3; for (let i = 0; i <= n; i++){ const u = i / n * 2 - 1, y = lift * Math.pow(Math.abs(u), 3); for (const [w, yy] of [[1, y], [.99, y - .12], [.6, .06]]){ const px = u * w, pz = w; P.push(px * c + pz * d, yy, pz * c - px * d); } } for (let i = 0; i < n; i++){ const k = e + i * 3; for (const r of [0, 1]) I.push(k + r, k + r + 1, k + r + 4, k + r, k + r + 4, k + r + 3); } }
  q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); EAVE.set(key, q); return q;
}
const eaves = (g, x, y, z, w, h, c, lift = .4, top = .1, d = w) => { g.add(eaveGeo(lift, top), M4(x, y, z, 0, 0, 0, w, h, d), c); };
LMB.japan = (g, x, z) => {
  const R = 0xa8362a, V = 0xf1e7d4, K = 0x2a2320, T = 0x343b43, Y = 0xd8b04a; gBox(g, 17, 1, 17, x, .5, z, 0xb7b0a4); gBox(g, 14.6, .7, 14.6, x, 1.3, z, 0xc6bfb3);
  for (let i = 0; i < 5; i++){ const w = 10.4 - i * 1.3, y = 1.6 + i * 6.1, h = w / 2; gBox(g, w - .5, 3.7, w - .5, x, y + 1.9, z, V);
    for (const W of wallsOf(x, z, h, h)){ for (const u of [-h, -h / 3, h / 3, h]) W.box(g, u, y + 1.9, .42, 3.8, .42, R); W.box(g, 0, y + .35, w, .5, .36, R); W.box(g, 0, y + 3.5, w, .5, .5, R); W.box(g, 0, y + 1.8, h * .58, 2.7, .3, K); for (const s of [-1, 1]){ W.box(g, s * h * .66, y + 2.1, h * .4, 1.3, .24, 0x3f6b52); } W.box(g, 0, y + 1.8, .1, 2.7, .4, R); }
    if (i) for (const W of wallsOf(x, z, h + .75, h + .75)){ W.box(g, 0, y - .1, w + 2, .26, .9, R); W.box(g, 0, y + .85, w + 1.7, .12, .12, R); const n = Math.round(w / 1.5); for (let k = 0; k <= n; k++) W.box(g, (k / n - .5) * (w + 1.5), y + .45, .12, .8, .12, R); }
    gBox(g, w * 1.3, .3, w * 1.3, x, y + 3.95, z, 0x7b2417); eaves(g, x, y + 4.1, z, h * 1.95 + .6, 2.1, T, .42, .42 - i * .02); for (const sx of [-1, 1]) for (const sz of [-1, 1]) gCyl(g, .16, .2, .5, x + sx * (h * 1.9 + .4), y + 4.45, z + sz * (h * 1.9 + .4), Y, 6); }
  gBox(g, 1.6, .7, 1.6, x, 34.2, z, Y); gCyl(g, .16, .2, 9.4, x, 38.8, z, Y, 6); for (let k = 0; k < 8; k++) gCyl(g, .72 - k * .05, .72 - k * .05, .16, x, 35.6 + k * .72, z, Y, 12); gSph(g, x, 43.4, z, .36, .5, .36, Y, 8); xbox(x - 8.6, x + 8.6, z - 8.6, z + 8.6, 1.6); xbox(x - 6, x + 6, z - 6, z + 6, 32);
  // 붉은 문: 가운데가 처진 윗보, 검은 밑동
  const tx = x - 34, C = 0xd4402a; for (const s of [-1, 1]){ mkBar(g, [tx, 0, z + s * 5.5], [tx, 9.4, z + s * 5], 1.15, C); gCyl(g, .95, 1, 1.3, tx, .65, z + s * 5.45, 0x23211f, 12); gBox(g, 1.7, .4, 1.7, tx, 8.5, z + s * 5.05, C); xbox(tx - .8, tx + .8, z + s * 5.4 - .8, z + s * 5.4 + .8, 9); }
  gBox(g, .8, .85, 12.4, tx, 7.1, z, C); for (let k = -4; k <= 4; k++){ const y = 9.5 + Math.pow(Math.abs(k) / 4, 2.4) * .9, a = Math.sign(k) * -Math.pow(Math.abs(k) / 4, 1.4) * .26; gBox(g, 1.15, .72, 1.98, tx, y, z + k * 1.9, C, a); gBox(g, 1.6, .5, 2.02, tx, y + .58, z + k * 1.93, 0x25282c, a); } gBox(g, .5, 1.6, 1.1, tx, 8.3, z, 0x25282c); gBox(g, .56, 1.2, .8, tx, 8.3, z, Y);
  // 돌길과 석등
  gBox(g, 38, .3, 4, x - 24, -.135, z, 0xb8a888); for (let k = 0; k < 9; k++) gBox(g, 3.4, .12, 3.4, x - 41 + k * 4, -.03, z, k % 2 ? 0xc6b99c : 0xaea084); for (let k = 0; k < 4; k++) for (const s of [-1, 1]){ const px = x - 30 + k * 7, pz = z + s * 3.6, G = 0x9b9890; gBox(g, 1, .4, 1, px, .2, pz, G); gCyl(g, .24, .3, 1.3, px, 1, pz, G, 8); gBox(g, .9, .24, .9, px, 1.75, pz, G); gBox(g, .62, .6, .62, px, 2.15, pz, 0xffdf9a); for (const u of [-1, 1]) for (const v of [-1, 1]) gBox(g, .12, .6, .12, px + u * .3, 2.15, pz + v * .3, G); eaves(g, px, 2.42, pz, .82, .5, G, .3, .16); gSph(g, px, 3, pz, .14, .2, .14, G, 6); }
  snowPeak(g, x + 2100, z + 1100, 640, 520, 0x5f6e7a);
};
// ---------- 긴 성벽: 총안과 망루, 붉은 누각의 들린 처마 ----------
const wallM2 = LMB.wall;
LMB.wall = (g, x, z) => {
  const pav = new Set([0x2f5d4a]); wallM2(new Proxy(g, { get: (o, k) => k === 'add' ? (q, m, c) => { if (q.type === 'ConeGeometry' && pav.has(c)) return; return o.add(q, m, c); } : o[k] }), x, z); const T = 0x3c6a55, R = 0xb03a2e, Y = 0xd8b04a;
  eaves(g, x, 11.1, z, 14.6, 4.4, T, .34, .46, 11.4); eaves(g, x, 18.8, z, 8.6, 4, T, .36, .3, 7); gBox(g, 5.4, .8, .9, x, 23, z, 0x2c4d3e); for (const s of [-1, 1]) gBox(g, .7, 1.5, .9, x + s * 2.9, 23.5, z, Y); for (const W of wallsOf(x, z, 11, 8)){ W.box(g, 0, 9.4, W.L * 2, .9, .5, 0x2f6fa0); W.box(g, 0, 8.7, W.L * 2, .4, .4, Y); } for (const W of wallsOf(x, z, 6, 4.5)){ const n = Math.round(W.L / 1.2); for (let k = 0; k <= n; k++) W.box(g, (k / n - .5) * W.L * 2, 17.2, .3, 3.4, .3, 0x7e2318); for (let k = 0; k < n; k++) W.box(g, ((k + .5) / n - .5) * W.L * 2, 17.3, W.L * 2 / n * .62, 2, .16, 0xf0d9a0); }
  gBox(g, 30, .6, 24, x, -.29, z, 0xaaa49a); xbox(x - 4, x + 4, z + 10, z + 14.4, 1.2); for (let k = 0; k < 4; k++) gBox(g, 8, .32 * (4 - k), .9, x, .16 * (4 - k), z + 11 + k * .9, 0xb8b2a8);
  // 누각 뒤로 지나가는 성벽 한 토막: 총안, 망루, 가운데는 걸어서 지나가는 문루
  const C = [0x9d8f77, 0x958770, 0xa3957d], K = 0x84765f, at = u => [x + u, z - 104 + u * u * .0011]; for (let u = -234; u < 234; u += 13){ if (Math.abs(u + 6.5) < 16) continue; const [a, b] = at(u), [c, d] = at(u + 13), L = Math.hypot(c - a, d - b), ux = (c - a) / L, uz = (d - b) / L, ry = -Math.atan2(uz, ux), mx = (a + c) / 2, mz = (b + d) / 2; gBox(g, L + .5, 7.6, 6, mx, 3.8, mz, C[Math.abs(u / 13 | 0) % 3], 0, ry); gBox(g, L + .6, 1.4, 6.9, mx, .7, mz, K, 0, ry); gBox(g, L + .5, .5, 6.7, mx, 7.4, mz, K, 0, ry);
    for (const s of [-1, 1]){ const ox = -uz * s * 3, oz = ux * s * 3; gBox(g, L + .3, .7, .6, mx + ox, 8, mz + oz, C[1], 0, ry); for (let k = 0; k < 5; k++){ const e = (k + .5) / 5 * L; gBox(g, 1.6, 1.3, .62, a + ux * e + ox, 9, b + uz * e + oz, C[k % 3], 0, ry); } } xbox(Math.min(a, c) - .4, Math.max(a, c) + .4, Math.min(b, d) - 3.2, Math.max(b, d) + 3.2, 8); }
  for (const u of [-234, -156, -78, 78, 156, 234]){ const [a, b] = at(u); gBox(g, 11.4, 13.4, 11.4, a, 6.7, b, C[0]); gBox(g, 12.4, 1.6, 12.4, a, .8, b, K); gBox(g, 12.4, .8, 12.4, a, 13.4, b, K); xbox(a - 5.8, a + 5.8, b - 5.8, b + 5.8, 14); for (const W of wallsOf(a, b, 5.8, 5.8)){ for (const v of [-3.2, 0, 3.2]) W.box(g, v, 10.4, 1.3, 2.3, .3, 0x3a332a); for (let v = -5; v <= 5.1; v += 2.5) W.box(g, v, 14.6, 1.5, 1.7, .7, C[1]); } gBox(g, 5, 2.6, 5, a, 15, b, C[2]); eaves(g, a, 16.2, b, 4, 2.4, 0x5b6b62, .3, .12); }
  const gz = at(0)[1], E = archGeo(34, 12, 7.4, 5.4); g.add(E, M4(x, 0, gz, 0, 0, 0, 1, 1, 13), C[2]); gBox(g, 35, .9, 14, x, 12.2, gz, K); for (const s of [-1, 1]){ gBox(g, 13.6, 1.6, 14, x + s * 10.6, .8, gz, K); xbox(x + (s < 0 ? -17.2 : 3.7), x + (s < 0 ? -3.7 : 17.2), gz - 6.6, gz + 6.6, 13); for (let k = 0; k < 13; k++) gBox(g, 1.6, 1.5, .7, x - 16.2 + k * 2.7, 13.4, gz + s * 6.6, C[k % 3]); for (let k = 0; k < 5; k++) gBox(g, .7, 1.5, 1.6, x + s * 17, 13.4, gz - 5.4 + k * 2.7, C[k % 3]); } gBox(g, 6.4, 1.7, .4, x, 10.6, gz + 6.7, 0x1f3d5c); gBox(g, 5.6, 1.1, .5, x, 10.6, gz + 6.7, Y);
  for (const [w, d, y, h, r, q] of [[12, 4.4, 12.6, 4.4, 15.4, 7.6], [8.4, 3, 19.2, 3.4, 11, 5.6]]){ gBox(g, w * 2 - .6, h, d * 2 - .6, x, y + h / 2, gz, 0xe9d8ae); for (const W of wallsOf(x, gz, w, d)){ const n = Math.max(3, Math.round(W.L / 1.7)); for (let k = 0; k <= n; k++) W.box(g, (k / n - .5) * W.L * 2, y + h / 2, .5, h, .5, R); for (let k = 0; k < n; k++) W.box(g, ((k + .5) / n - .5) * W.L * 2, y + h * .42, W.L * 2 / n * .6, h * .6, .2, 0x7e2318); W.box(g, 0, y + h - .3, W.L * 2 + .4, .7, .6, 0x2f6fa0); } eaves(g, x, y + h, gz, r, 3.6, T, .34, w > 10 ? .58 : .34, q); } gBox(g, 7.4, .8, .9, x, 26.4, gz, 0x2c4d3e); for (const s of [-1, 1]) gBox(g, .8, 1.7, 1, x + s * 3.9, 27, gz, Y);
  gBox(g, 6.6, .3, 82, x, -.13, z - 53, 0xb8b2a8); gBox(g, 6.6, .3, 60, x, -.13, gz - 34, 0xb8b2a8); gBox(g, 7.4, .3, 13, x, -.14, gz, 0xb8b2a8); for (let k = 0; k < 6; k++) for (const s of [-1, 1]){ const pz = z - 24 - k * 12, px = x + s * 4.6; gCyl(g, .12, .16, 3.4, px, 1.7, pz, 0x5a3a2a, 6); gBox(g, 1.2, .14, .14, px - s * .5, 3.3, pz, 0x5a3a2a); gSph(g, px - s * .9, 2.6, pz, .46, .56, .46, 0xe8402a, 8); gCyl(g, .2, .2, .12, px - s * .9, 3.16, pz, Y, 6); }
};
// ---------- 계단 피라미드: 네 면의 돌계단, 뱀 머리, 꼭대기 신전 ----------
LMB.stepPyr = (g, x, z) => {
  const S = [0xc9b893, 0xbdab86, 0xd1c19d], D = 0x3a3226, T = 0x9c8a66; for (let i = 0; i < 9; i++){ const w = 64 - i * 6, y = i * 3.6; gBox(g, w, 3.6, w, x, 1.8 + y, z, S[i % 3]); gBox(g, w + .7, .55, w + .7, x, y + 3.4, z, S[(i + 2) % 3]); for (const W of wallsOf(x, z, w / 2, w / 2)){ const n = Math.max(1, Math.round((W.L - 8) / 5)); for (const s of [-1, 1]) for (let k = 0; k < n; k++) W.box(g, s * (8 + (k + .5) * (W.L - 8.6) / n), y + 1.6, (W.L - 8.6) / n * .7, 1.7, .22, T); } }
  for (const [ax, az] of [[0, 1], [0, -1], [1, 0], [-1, 0]]){ for (let k = 0; k < 24; k++){ const o = 36.2 - k * 1.2, y = (k + .5) * 1.35; gBox(g, ax ? 4 : 10, 1.36, ax ? 10 : 4, x + ax * (o - 1), y, z + az * (o - 1), k % 2 ? 0xd8caa8 : 0xc8b993); } for (const s of [-1, 1]){ const P = (o, y) => [x + ax * o + (az ? s * 5.7 : 0), y, z + az * o + (ax ? s * 5.7 : 0)]; mkBar(g, P(38.4, .6), P(9.4, 33.2), 1.5, S[2]); if (az > 0){ const h = P(39.6, 0); gBox(g, 1.9, 1.5, 3.2, h[0], 1.7, h[2], S[0]); gBox(g, 1.7, .5, 2.6, h[0], .5, h[2] + .2, S[1]); gBox(g, 1.5, .3, 2.8, h[0], .95, h[2] + .1, 0x8a3b2a); for (const v of [-1, 1]) gSph(g, h[0] + v * .8, 2.3, h[2] + .5, .3, .34, .34, D, 6); } } }
  gBox(g, 12, 6, 12, x, 35.4, z, S[1]); gBox(g, 13, .8, 13, x, 34, z, S[2]); gBox(g, 13.2, 1, 13.2, x, 38, z, S[2]); gBox(g, 12.4, .8, 12.4, x, 39, z, T); gBox(g, 9, 1.6, 2, x, 40.2, z, S[0]); for (let k = -2; k <= 2; k++) gBox(g, 1.1, 1.3, 1.6, x + k * 1.9, 41.5, z, S[2]); for (const W of wallsOf(x, z, 6, 6)) W.box(g, 0, 34.9, 3, 4.4, .4, D); for (const s of [-1, 1]) gCyl(g, .6, .7, 4.4, x + s * .9, 34.9, z + 6.3, S[2], 10); xbox(x - 32, x + 32, z - 32, z + 32, 36); xbox(x - 6.6, x + 6.6, z - 37.4, z + 41, 3); xbox(x - 37.4, x + 37.4, z - 6.6, z + 6.6, 3);
};
// ---------- 산 위의 계단밭: 돌담으로 받친 밭과 지붕 없는 돌집 ----------
LMB.terraces = (g, x, z) => {
  const S = [0x9a9284, 0x8d8577, 0xa59d8e], V = [0x6f9a4a, 0x7ba655, 0x648f42]; for (let i = 0; i < 6; i++){ const w = 170 - i * 22, d = w * .8, y = i * 5; gBox(g, w, 5, d, x, 2.5 + y, z, S[i % 3]); gBox(g, w - 1.4, .3, d - 1.4, x, 5.08 + y, z, V[i % 3]);
    for (const W of wallsOf(x, z, w / 2, d / 2)){ W.box(g, 0, 4.9 + y, W.L * 2 + .8, .5, 1, S[(i + 2) % 3]); const n = Math.round(W.L / 5); for (let k = 0; k < n; k++){ const u = ((k + .5) / n - .5) * W.L * 2, h = (k * 7 + i * 3) % 5; W.box(g, u + h * .4, y + 1.2 + h * .6, 3.4 + h * .5, .7, .24, S[(k + i + 1) % 3]); } }
    if (i < 5) for (let s = 0; s < 6; s++) gBox(g, 5, .84, 1.5, x - 20 + i * 7, y + .42 + s * .84, z + d / 2 + 8.2 - s * 1.5 - .9, 0xb3ab9c); }
  for (let k = 0; k < 10; k++){ const hx = x + (k % 5 - 2) * 11, hz = z + (Math.floor(k / 5) - .5) * 15, c = S[k % 3]; for (const s of [-1, 1]){ gBox(g, .8, 3.4, 5.4, hx + s * 3, 31.8, hz, c); gBox(g, .8, 2.2, 2.6, hx + s * 3, 34.2, hz, c); gBox(g, .8, 1, 1.2, hx + s * 3, 35.6, hz, c); } gBox(g, 6, 3.2, .8, hx, 31.7, hz - 2.6, c); for (const s of [-1, 1]) gBox(g, 2, 3.2, .8, hx + s * 2, 31.7, hz + 2.6, c); gBox(g, 6, .6, .8, hx, 33.1, hz + 2.6, S[(k + 1) % 3]); if (k % 3 === 0){ for (const s of [-1, 1]) gBox(g, 7.2, .3, 3.9, hx, 34.9, hz + s * 1.6, 0x9c8347, s * .72); } }
  gBox(g, 3, 1.6, 2, x + 30, 31.2, z - 2, S[2]); gCone(g, 1.3, 2.6, x + 30, 33, z - 2, S[0], 4, .6); snowPeak(g, x + 30, z - 210, 120, 240, 0x5d7a45); xbox(x - 85, x + 85, z - 68, z + 68, 30); xbox(x - 22.6, x - 17.4, z + 68, z + 76, 2.4);
};
