// =================== 넓은 세계: 해안대교 · 고속도로 · 시골 · 노스밸리 ===================
const DB = { z0: -873, z1: -903, a: 0, tip0: -888, tip1: -888 };   // 도개교: 열리는 상판 두 장의 양쪽 끝과 지금 각도
const BR_HW = 10, BR_Z0 = -EDGE, BR_Z1 = -1130, BR_H = 13, BR_RAMP = 100;   // 다리 반폭·시작·끝·최고 높이·경사 길이
function sstep(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function bridgeY(z){ const t = BR_Z0 - z, L = BR_Z0 - BR_Z1; return BR_H * sstep(Math.min(t, L - t) / BR_RAMP); }
const ML = { x0: -1500, x1: 1500, z0: -3250, z1: BR_Z1 + 6 };              // 북쪽 본토 (처음 시골 지역)
const ML2 = { x0: -4700, x1: 4700, z0: -9750, z1: BR_Z1 + 6 };            // 넓어진 대륙 (도시 10개)
const WORLD = { x0: ML2.x0 - 220, x1: ML2.x1 + 220, z0: ML2.z0 - 220, z1: EDGE + 110 };          // 지도 범위
const LAND = [
  { x0: -LIMIT, x1: LIMIT, z0: -LIMIT, z1: LIMIT },
  { x0: -LIMIT, x1: BEACH_X1, z0: -LIMIT, z1: EDGE + 38 },
  { x0: -BR_HW + .4, x1: BR_HW - .4, z0: BR_Z1 - 8, z1: -EDGE + 2, br: 1 },
  { x0: ML2.x0, x1: ML2.x1, z0: ML2.z0, z1: ML2.z1 },
];
function landClamp(p, r){
  let bx = 0, bz = 0, bd = 1e18;
  for (const L of LAND){
    const cx = clamp(p.x, L.x0 + r, L.x1 - r), cz = clamp(p.z, L.z0 + r, L.z1 - r), dd = (cx - p.x) * (cx - p.x) + (cz - p.z) * (cz - p.z);
    if (dd < 1e-10) return null;
    if (dd < bd){ bd = dd; bx = cx; bz = cz; }
  }
  const d = Math.sqrt(bd), nx = (bx - p.x) / d, nz = (bz - p.z) / d; p.x = bx; p.z = bz; return { x: nx, z: nz };
}
const onLand = (x, z, m = 0) => LAND.some(L => x > L.x0 + m && x < L.x1 - m && z > L.z0 + m && z < L.z1 - m);
// 물가까지 거리 (파도 소리용, 대략)
function shoreDist(x, z){ let best = 0; for (const L of LAND){ if (x < L.x0 || x > L.x1 || z < L.z0 || z > L.z1) continue; best = Math.max(best, Math.min(x - L.x0, L.x1 - x, z - L.z0, L.z1 - z)); } return best; }

// ---------- 두 번째 도시 격자 + 시골 청크 ----------
function newChunk(x0, x1, z0, z1){
  const c = { x0, x1, z0, z1, group: new THREE.Group(), fac: [0, 1, 2, 3, 4, 5].map(() => new GeoBuilder()), det: new GeoBuilder(), walk: new GeoBuilder(), grass: new GeoBuilder(), shop: new GeoBuilder(), ao: new GeoBuilder(), marks: new GeoBuilder(), props: new GeoBuilder(), lamps: [], trees: [], conifers: [], bushes: [] };
  chunks.push(c); return c;
}
function makeGrid(id, name, cx, cz, n, opts){
  const RX = [], RZ = []; for (let i = 0; i <= n; i++){ RX.push(cx + (i - n / 2) * CELL); RZ.push(cz + (i - n / 2) * CELL); }
  const g = Object.assign({ id, name, N: n, RX, RZ, cx, cz, x0: RX[0] - HR, x1: RX[n] + HR, z0: RZ[0] - HR, z1: RZ[n] + HR, blist: new Array(n * n).fill(null), chunks: [] }, opts);
  g.blockAt = (bi, bj) => (bi >= 0 && bj >= 0 && bi < n && bj < n) ? g.blist[bi * n + bj] : null;
  g.bix = x => Math.floor((x - RX[0]) / CELL); g.biz = z => Math.floor((z - RZ[0]) / CELL);
  const nc = Math.ceil(n / CHB);
  for (let i = 0; i < nc; i++) for (let j = 0; j < nc; j++) g.chunks.push(newChunk(RX[i * CHB] - 10, RX[Math.min(n, (i + 1) * CHB)] + 10, RZ[j * CHB] - 10, RZ[Math.min(n, (j + 1) * CHB)] + 10));
  g.chunkAt = (x, z) => g.chunks[clamp(Math.floor((x - RX[0]) / (CELL * CHB)), 0, nc - 1) * nc + clamp(Math.floor((z - RZ[0]) / (CELL * CHB)), 0, nc - 1)];
  GRIDS.push(g); return g;
}
const GB = makeGrid(1, '노스밸리', 0, -2560, 12, { modern: true, gw: { i: 6, j: 12, out: 1, inn: 3, s: -1 } });
const FCH = { s: 600, nx: Math.ceil((ML2.x1 - ML2.x0) / 600), nz: Math.ceil((-EDGE - ML2.z0) / 600), list: [] };
for (let i = 0; i < FCH.nx; i++) for (let j = 0; j < FCH.nz; j++){ const x0 = ML2.x0 + i * 600, z0 = ML2.z0 + j * 600; FCH.list.push(newChunk(x0 - 20, x0 + 620, z0 - 20, z0 + 620)); }
const freeChunk = (x, z) => FCH.list[clamp(Math.floor((x - ML2.x0) / 600), 0, FCH.nx - 1) * FCH.nz + clamp(Math.floor((z - ML2.z0) / 600), 0, FCH.nz - 1)];
function anyChunk(x, z){ const g = gridAt(x, z); return g ? g.chunkAt(x, z) : z > -EDGE - 4 ? chunkAt(x, z) : freeChunk(x, z); }
const XB = [], FARMS = [];                        // 시골 건물 AABB, 농장 위치
function XGround(x, z){ return 0; }
function nearestHosp(x, z){ const hs = [POI.hosp, POI.hosp2, ...ownedHouses()].filter(Boolean); let b = hs[0], bd = 1e18; for (const h of hs){ const d = d2(h.x, h.z, x, z); if (d < bd){ bd = d; b = h; } } return b; }

// ---------- 고속도로 (하버시티 북쪽 출구 → 대교 → 시골 → 노스밸리 남쪽 입구) ----------
const HW_CTRL = [[0, -EDGE], [0, -760], [0, -900], [0, -1040], [0, BR_Z1], [0, -1230], [60, -1370], [200, -1530], [250, -1690], [160, -1850], [40, -1970], [0, -2030], [0, GB.z1]];
const HW = { pts: [], n: 0 };
(function buildHWPath(){
  const C = HW_CTRL, P = HW.pts;
  for (let k = 0; k < C.length - 1; k++){
    const p0 = C[Math.max(0, k - 1)], p1 = C[k], p2 = C[k + 1], p3 = C[Math.min(C.length - 1, k + 2)], L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), n = Math.max(2, Math.ceil(L / 5));
    for (let s = 0; s < n; s++){ const t = s / n, t2 = t * t, t3 = t2 * t, f = (a, b, c, d) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      P.push({ x: f(p0[0], p1[0], p2[0], p3[0]), z: f(p0[1], p1[1], p2[1], p3[1]) }); }
  }
  P.push({ x: C[C.length - 1][0], z: C[C.length - 1][1] });
  let cum = 0;
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; p.tx = (b.x - a.x) / l; p.tz = (b.z - a.z) / l; if (i) cum += Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z); p.cum = cum; });
  HW.n = P.length; HW.len = cum;
})();
function hwNearest(x, z, hint){
  let lo = 0, hi = HW.n - 1; if (hint && hint.hi !== undefined){ lo = Math.max(0, hint.hi - 40); hi = Math.min(HW.n - 1, hint.hi + 40); }
  let bi = lo, bd = 1e18; for (let i = lo; i <= hi; i++){ const p = HW.pts[i], d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z); if (d < bd){ bd = d; bi = i; } }
  if (hint) hint.hi = bi; return { i: bi, d: Math.sqrt(bd) };
}
const onHighway = (x, z, m = 11) => { if (z > -EDGE + 5 || z < GB.z1 - 5) return false; return hwNearest(x, z).d < m; };
// 고속도로 차선 위 지점 (s: +1 = 노스밸리 방향, -1 = 하버시티 방향)
function hwLane(i, s, off){ const p = HW.pts[clamp(i, 0, HW.n - 1)], tx = p.tx * s, tz = p.tz * s; return { x: p.x - tz * off, z: p.z + tx * off, yaw: Math.atan2(tx, tz) }; }
// 고속도로 웨이포인트를 끝까지 넣고, 도착하는 도시 격자로 이어 줌
function pushHighway(c, s, from){
  const a = c.ai, lane = a.lane || (a.lane = rand() < .65 ? 6 : 2.3), sp = lane > 4 ? RR(19, 23) : RR(24, 28);
  for (let i = from; s > 0 ? i < HW.n - 3 : i > 2; i += s * 3){ const q = hwLane(i, s, lane); a.wps.push({ x: q.x, z: q.z, s: sp }); }
  const g = s > 0 ? GB : GA; a.g = g; a.ni = g.gw.i; a.nj = g.gw.j; a.dir = g.gw.inn; a.hw = false;
}
function startHighwayAI(c, s, i){ c.ai = { mode: 'traffic', wps: [], ni: 0, nj: 0, dir: 0, g: GA, stuck: 0, rev: 0, fast: 0, hw: true }; pushHighway(c, s, i + s * 2); }
function startAIFromSpot(c, s){ if (s.hw) startHighwayAI(c, s.hw.s, s.hw.i); else startTrafficAI(c, s.ni, s.nj, s.d, s.g); }
let _asph = null;
function asphaltTex(rep){
  if (_asph){ const t = _asph.clone(); t.repeat.set(rep ? rep[0] : 1, rep ? rep[1] : 1); t.needsUpdate = true; return t; }
  const at = _asph = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#58585c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++){ const v = 64 + Math.random() * 50 | 0; g.fillStyle = `rgba(${v},${v},${v + 2},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  return asphaltTex(rep);
}
// 먼 산 (본토 서·동·북쪽 + 바다 건너 섬)
function addMountains(hb){
  const cone = (x, z, r, h, c) => hb.add(coneG(r, h, 7), M4(x, h / 2 - 6, z, 0, SR(0, 3), 0), col(c));
  for (let z = -1500; z > ML2.z0 - 200; z -= 300){ cone(SR(ML2.x0 - 420, ML2.x0 - 60), z + SR(-80, 80), SR(300, 480), SR(220, 520), 0x8e8e8e); cone(SR(ML2.x1 + 60, ML2.x1 + 420), z + SR(-80, 80), SR(300, 480), SR(220, 520), 0x969696); }
  for (let x = ML2.x0 - 300; x <= ML2.x1 + 300; x += 320) cone(x + SR(-80, 80), SR(ML2.z0 - 480, ML2.z0 - 120), SR(320, 520), SR(260, 600), 0x8a8a8a);
  for (let i = 0; i < 16; i++){ const a = Math.PI * (.08 + i / 16 * .84), rr = SR(2400, 3100); cone(Math.cos(a) * rr, Math.sin(a) * rr + 300, SR(220, 420), SR(90, 240), 0x9a9a9a); }
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) cone(sx * SR(2300, 2900), SR(-900, 200), SR(200, 380), SR(100, 260), 0x939393);
}

// ---------- 세계 만들기 (buildCity 안에서 호출) ----------
const TURB = [];
function sBox(b, x0, x1, zlo, zhi, ylo, yhi, h, c){   // 경사진 상자 (z 방향으로 바닥 높이가 변함)
  pushQuad(b, [x0, ylo, zlo], [x0, yhi, zhi], [x0, yhi + h, zhi], [x0, ylo + h, zlo], [-1, 0, 0], 0, 0, 1, 1, c);
  pushQuad(b, [x1, yhi, zhi], [x1, ylo, zlo], [x1, ylo + h, zlo], [x1, yhi + h, zhi], [1, 0, 0], 0, 0, 1, 1, c);
  pushQuad(b, [x0, yhi + h, zhi], [x1, yhi + h, zhi], [x1, ylo + h, zlo], [x0, ylo + h, zlo], [0, 1, 0], 0, 0, 1, 1, c);
  pushQuad(b, [x0, yhi, zhi], [x1, yhi, zhi], [x1, yhi + h, zhi], [x0, yhi + h, zhi], [0, 0, 1], 0, 0, 1, 1, c);
  pushQuad(b, [x1, ylo, zlo], [x0, ylo, zlo], [x0, ylo + h, zlo], [x1, ylo + h, zlo], [0, 0, -1], 0, 0, 1, 1, c);
}
function stripQuad(b, a, q, o1, o2, ya, yb, c, u = 0){   // 고속도로 a→q 구간에서 옆으로 o1~o2 띠
  const ra = [-a.tz, a.tx], rq = [-q.tz, q.tx];
  pushQuad(b, [a.x + ra[0] * o1, ya, a.z + ra[1] * o1], [a.x + ra[0] * o2, ya, a.z + ra[1] * o2], [q.x + rq[0] * o2, yb, q.z + rq[1] * o2], [q.x + rq[0] * o1, yb, q.z + rq[1] * o1], [0, 1, 0], 0, a.cum / 8, (o2 - o1) / 8, q.cum / 8, c);
}
function gableHouse(ch, x0, x1, z0, z1, wallH, wallC, roofC, mat){
  const u = srnd(); if (mat) boxWalls(mat, x0, x1, z0, z1, -.1, wallH + .1, wallC, u, 16, 6.4); else facWalls(ch.fac[5], x0, x1, z0, z1, -.1, wallH + .1, wallC, u, 0, 4, 2, 3.2);
  const y = wallH, zc = (z0 + z1) / 2, rh = (z1 - z0) * .38, o = .5, A = rh + .15, Bz = z1 + o - zc, nl = Math.hypot(A, Bz);
  pushQuad(ch.det, [x0 - o, y - .15, z1 + o], [x1 + o, y - .15, z1 + o], [x1 + o, y + rh, zc], [x0 - o, y + rh, zc], [0, Bz / nl, A / nl], 0, 0, 1, 1, roofC);
  pushQuad(ch.det, [x1 + o, y - .15, z0 - o], [x0 - o, y - .15, z0 - o], [x0 - o, y + rh, zc], [x1 + o, y + rh, zc], [0, Bz / nl, -A / nl], 0, 0, 1, 1, roofC);
  houseTrim(ch, x0, x1, z0, z1, y, rh, o, 'home', roofC); const gc = wallC; pushTri(ch.det, [x1, y, z1], [x1, y, z0], [x1, y + rh, zc], [1, 0, 0], gc); pushTri(ch.det, [x0, y, z0], [x0, y, z1], [x0, y + rh, zc], [-1, 0, 0], gc);
  aoRing(ch.ao, x0, x1, z0, z1, -.05, 1.3);
  XB.push({ x0, x1, z0, z1, h: wallH + rh * .7, gab: { cx: (x0 + x1) / 2, cz: zc, w: (z1 - z0) / 2 + o, y: y - .15, H: rh + .15, ax: true } });
}
function gantry(z, y, front, back){
  const pc = col(0x6f747a), ch = anyChunk(0, z);
  for (const x of [-9.7, 9.7]) solidBox(ch.det, x - .25, x + .25, z - .25, z + .25, y, y + 7.6, pc);
  solidBox(ch.det, -9.9, 9.9, z - .3, z + .3, y + 6.9, y + 7.5, pc);
  for (const [txt, ry, dz] of [[front, 0, .34], [back, Math.PI, -.34]]){ if (!txt) continue;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.9), new THREE.MeshBasicMaterial({ map: signTex(txt, '#0b6b3a', '#ffffff', 640, 170) })); m.position.set(0, y + 5.6, z + dz); m.rotation.y = ry; scene.add(m); }
}
function buildWorld(det, Cc){
  camera.near = .15; camera.far = 5200; camera.updateProjectionMatrix();
  const AWN = [0xd2452e, 0x2e7bd2, 0x2ea06a, 0xe0a020, 0x8e44ad, 0x1a1a1a].map(col);
  // 1) 노스밸리
  for (let bi = 0; bi < GB.N; bi++) for (let bj = 0; bj < GB.N; bj++){
    const x0 = GB.RX[bi] + HR, x1 = GB.RX[bi + 1] - HR, z0 = GB.RZ[bj] + HR, z1 = GB.RZ[bj + 1] - HR, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = Math.hypot(cx - GB.cx, cz - GB.cz), k = bi + ',' + bj;
    const type = k === '5,5' ? 'tower' : ['6,5', '5,6', '6,6', '2,3', '9,2', '2,9', '9,9'].includes(k) ? 'park' : k === '4,7' ? 'hosp' : k === '8,4' ? 'construct' : r > 330 ? 'sub' : 'city';
    const blk = { bi, bj, x0, x1, z0, z1, type, bld: [], g: GB }; blocks.push(blk); GB.blist[bi * GB.N + bj] = blk;
    const ch = GB.chunkAt(cx, cz); blk.ch = ch; buildBlockGeo(blk, ch, r / 400, Cc, AWN);
  }
  buildRoadMarks(GB);
  const gpl = new THREE.Mesh(new THREE.PlaneGeometry(GB.x1 - GB.x0, GB.z1 - GB.z0), new THREE.MeshStandardMaterial({ map: asphaltTex([(GB.x1 - GB.x0) / 10, (GB.z1 - GB.z0) / 10]), roughness: .95 }));
  gpl.rotation.x = -Math.PI / 2; gpl.position.set(GB.cx, 0, GB.cz); gpl.receiveShadow = true; gpl.userData.asphalt = true; scene.add(gpl);
  { const hb = GB.blockAt(4, 7), B = hb && hb.bld[0]; if (B){ const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 4.4), new THREE.MeshBasicMaterial({ map: signTex('+ 노스밸리 병원', '#f4f7f5', '#14945a') })); m.position.set((B.x0 + B.x1) / 2, Math.min(B.h - 3, 12), B.z1 + .08); scene.add(m); POI.hosp2 = { x: (B.x0 + B.x1) / 2, z: hb.z1 - 2, b: hb }; } }
  // 2) 본토 땅 + 남쪽 해안
  const mw = ML2.x1 - ML2.x0, mh = ML2.z1 - ML2.z0, gt = TEX.grass.clone(); gt.repeat.set(mw / 9, mh / 9); gt.needsUpdate = true;
  const mg = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 }));
  mg.rotation.x = -Math.PI / 2; mg.position.set((ML2.x0 + ML2.x1) / 2, -.08, (ML2.z0 + ML2.z1) / 2); mg.receiveShadow = true; scene.add(mg); CITY.mainland = mg;
  { const S = col(0xcdb98a), A = ML2; pushQuad(det, [A.x0, -1.8, A.z1 + 24], [A.x1, -1.8, A.z1 + 24], [A.x1, -.08, A.z1], [A.x0, -.08, A.z1], [0, .99, .12], 0, 0, 1, 1, S);
    pushQuad(det, [A.x1, -1.8, A.z0 - 24], [A.x0, -1.8, A.z0 - 24], [A.x0, -.08, A.z0], [A.x1, -.08, A.z0], [0, .99, -.12], 0, 0, 1, 1, S);
    pushQuad(det, [A.x0 - 24, -1.8, A.z0], [A.x0 - 24, -1.8, A.z1], [A.x0, -.08, A.z1], [A.x0, -.08, A.z0], [-.12, .99, 0], 0, 0, 1, 1, S);
    pushQuad(det, [A.x1 + 24, -1.8, A.z1], [A.x1 + 24, -1.8, A.z0], [A.x1, -.08, A.z0], [A.x1, -.08, A.z1], [.12, .99, 0], 0, 0, 1, 1, S); }
  // 3) 고속도로 노면 + 차선
  const HB = new GeoBuilder(), Y = col(0xe8b923), Wt = col(0xe9e6de);
  for (let i = 0; i < HW.n - 1; i++){
    let a = HW.pts[i], q = HW.pts[i + 1]; const ya = groundY(a.x, a.z) + .02, yb = groundY(q.x, q.z) + .02;
    if (a.z <= DB.z0 && q.z >= DB.z1) continue; if (a.z > DB.z0 && q.z < DB.z0) q = { ...q, z: DB.z0 }; if (a.z > DB.z1 && q.z < DB.z1) a = { ...a, z: DB.z1 };   // 도개교 자리는 비워 두고 움직이는 상판을 따로 올린다 (74_rides.js)
    stripQuad(HB, a, q, -9.2, 9.2, ya, yb, WHITE);
    const mk = anyChunk(a.x, a.z).marks, my = .018;
    for (const [o1, o2] of [[-.3, -.16], [.16, .3], [-7.85, -7.65], [7.65, 7.85]]) stripQuad(mk, a, q, o1, o2, ya + my, yb + my, o1 < -1 || o1 > 1 ? Wt : Y);
    if (i % 3 === 0) for (const o of [-4.4, 4.4]) stripQuad(mk, a, q, o - .08, o + .08, ya + my, yb + my, Wt);
  }
  const hwMesh = new THREE.Mesh(HB.build(), new THREE.MeshStandardMaterial({ map: asphaltTex(), roughness: .95 })); hwMesh.receiveShadow = true; hwMesh.userData.asphalt = true; scene.add(hwMesh);
  // 4) 해안대교: 상판·난간·교각·주탑·케이블·가로등
  const conc = col(0x8f8f8a), rail = col(0xbdbdb6), towerC = col(0xdcd8cf), cableC = col(0xe8e8e8), lampHeads = [];
  for (let z = BR_Z0; z > BR_Z1; z -= 5){
    const zhi = z, zlo = Math.max(BR_Z1, z - 5), yhi = bridgeY(zhi), ylo = bridgeY(zlo), ch = anyChunk(0, (zhi + zlo) / 2); if (zhi <= DB.z0 && zlo >= DB.z1) continue;
    sBox(ch.det, -BR_HW, BR_HW, zlo, zhi, ylo - 1.6, yhi - 1.6, 1.54, conc);
    sBox(ch.det, -BR_HW, -BR_HW + .5, zlo, zhi, ylo, yhi, 1.05, rail); sBox(ch.det, BR_HW - .5, BR_HW, zlo, zhi, ylo, yhi, 1.05, rail);
  }
  for (let z = BR_Z0 - 40; z > BR_Z1 + 20; z -= 40){ const y = bridgeY(z); if (y > 2.5 && !(z < DB.z0 + 2 && z > DB.z1 - 2)) solidBox(anyChunk(0, z).det, -7, 7, z - 1.4, z + 1.4, -3, y - 1.6, conc); }
  for (const z of [DB.z0 + 2.4, DB.z1 - 2.4]) solidBox(anyChunk(0, z).det, -9, 9, z - 2, z + 2, -3, BR_H - 1.6, conc);
  const up = V3(0, 1, 0), cyl = new THREE.CylinderGeometry(.09, .09, 1, 4);
  for (const zt of [-800, -978]){
    const ch = anyChunk(0, zt);
    for (const sx of [-1, 1]){ solidBox(ch.det, sx * 11.6 - 1.3, sx * 11.6 + 1.3, zt - 1.7, zt + 1.7, -3, 74, towerC);
      for (const dz of [-1, 1]) for (let k = 1; k <= 7; k++){ const zb = zt + dz * k * 13; if (zb < DB.z0 && zb > DB.z1) continue;
        const top = V3(sx * 11.6, 72 - k * 1.6, zt), bot = V3(sx * 9.8, BR_H + 1, zt + dz * k * 13), dir = bot.clone().sub(top), len = dir.length();
        ch.det.add(cyl, new THREE.Matrix4().compose(top.clone().add(bot).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(up, dir.normalize()), V3(1, len, 1)), cableC); } }
    solidBox(ch.det, -12.9, 12.9, zt - 1.3, zt + 1.3, 68, 71.5, towerC); solidBox(ch.det, -12.9, 12.9, zt - 1.1, zt + 1.1, 31, 33.5, towerC);
  }
  for (let z = BR_Z0 - 15; z > BR_Z1 + 5; z -= 32){ const y = bridgeY(z), ch = anyChunk(0, z); if (z < DB.z0 && z > DB.z1) continue;
    for (const sx of [-1, 1]){ solidBox(ch.det, sx * 9.75 - .1, sx * 9.75 + .1, z - .1, z + .1, y + 1, y + 8.2, col(0x55595e)); solidBox(ch.det, sx * 9.75 - sx * 1.6 - .06, sx * 9.75 + .06, z - .06, z + .06, y + 8.1, y + 8.25, col(0x55595e)); lampHeads.push([sx * 8.2, y + 8.05, z]); } }
  const lh = new THREE.InstancedMesh(new THREE.BoxGeometry(.7, .14, .4), new THREE.MeshBasicMaterial({ color: 0xffe9b8 }), lampHeads.length);
  lampHeads.forEach(([x, y, z], k) => lh.setMatrixAt(k, new THREE.Matrix4().makeTranslation(x, y, z))); scene.add(lh);
  gantry(-705, bridgeY(-705), '↑ 노스밸리 · 해안대교', '↑ 하버시티 시내');
  gantry(-2046, 0, '↑ 노스밸리 시내', '↑ 하버시티 · 해안대교');
  buildCountryside();
}

function buildCountryside(){
  const OCC = [];
  const freeAt = (x, z, r) => {
    if (x < ML.x0 + r + 10 || x > ML.x1 - r - 10 || z < ML.z0 + r + 10 || z > ML.z1 - r - 30) return false;
    if (gridAt(x, z, r + 25)) return false;
    if (hwNearest(x, z).d < r + 18 || roadNearest(x, z).d < r + 18) return false;
    return !OCC.some(o => Math.hypot(o.x - x, o.z - z) < o.r + r);
  };
  // 휴게소: 주유소 + 편의점 식당
  { const i0 = hwNearest(130, -1450).i, p = HW.pts[i0], rx = -p.tz, rz = p.tx, cx = p.x + rx * 44, cz = p.z + rz * 44, ch = anyChunk(cx, cz), lot = col(0x46474c);
    boxTop(ch.det, cx - 30, cx + 30, cz - 22, cz + 22, -.03, lot);
    const a = [p.x + rx * 9, p.z + rz * 9], b = [cx - rx * 20, cz - rz * 20], vx = -rz, vz = rx;
    pushQuad(ch.det, [a[0] - vx * 8, -.035, a[1] - vz * 8], [a[0] + vx * 8, -.035, a[1] + vz * 8], [b[0] + vx * 8, -.035, b[1] + vz * 8], [b[0] - vx * 8, -.035, b[1] - vz * 8], [0, 1, 0], 0, 0, 1, 1, lot);
    for (const [x, z] of [[cx - 13, cz - 7], [cx - 13, cz + 7], [cx + 1, cz - 7], [cx + 1, cz + 7]]) solidBox(ch.det, x - .25, x + .25, z - .25, z + .25, 0, 5.6, col(0xf0f0f0));
    solidBox(ch.det, cx - 15, cx + 3, cz - 9, cz + 9, 5.6, 6.5, col(0xd23a2a)); solidBox(ch.det, cx - 15.05, cx + 3.05, cz - 9.05, cz + 9.05, 6.5, 6.75, col(0xf4f4f4));
    for (const [x, z] of [[cx - 9, cz - 3.5], [cx - 9, cz + 3.5], [cx - 3, cz - 3.5], [cx - 3, cz + 3.5]]){ solidBox(ch.det, x - .5, x + .5, z - .3, z + .3, 0, 1.6, col(0xdedede)); solidBox(ch.det, x - .52, x + .52, z - .32, z + .32, 1.3, 1.55, col(0xd23a2a)); XB.push({ x0: x - .5, x1: x + .5, z0: z - .3, z1: z + .3, h: 1.6 }); }
    shopWalls(ch.shop, cx + 8, cx + 27, cz - 11, cz + 6, 4.6, 0); boxTop(ch.det, cx + 8, cx + 27, cz - 11, cz + 6, 4.6, col(0x5f5d5a)); aoRing(ch.ao, cx + 8, cx + 27, cz - 11, cz + 6, -.02);
    XB.push({ x0: cx + 8, x1: cx + 27, z0: cz - 11, z1: cz + 6, h: 4.6 });
    const sx = cx - rx * 24 + vx * 18, sz = cz - rz * 24 + vz * 18; solidBox(ch.det, sx - .3, sx + .3, sz - .3, sz + .3, 0, 9.1, col(0x55595e)); XB.push({ x0: sx - .3, x1: sx + .3, z0: sz - .3, z1: sz + .3, h: 11 });
    for (const [rot, off] of [[Math.atan2(-rx, -rz), -.08], [Math.atan2(rx, rz), .08]]){ const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 2.6), new THREE.MeshBasicMaterial({ map: signTex('휴게소 · 주유소', '#d23a2a', '#ffffff') })); m.position.set(sx - rx * off, 10.4, sz - rz * off); m.rotation.y = rot; scene.add(m); }
    OCC.push({ x: cx, z: cz, r: 48 }); POI.rest = { x: cx, z: cz }; setTimeout(() => FDX.push({ x0: cx - 32, x1: cx + 32, z0: cz - 24, z1: cz + 24 }), 0);
  }
  // 농장
  for (let f = 0, tries = 0; f < 6 && tries < 500; tries++){
    const x = SR(ML.x0 + 120, ML.x1 - 120), z = SR(-2950, ML.z1 - 70), hd = hwNearest(x, z).d;
    if (hd < 50 || hd > 260 || !freeAt(x, z, 32)) continue; OCC.push({ x, z, r: 32 }); f++; FARMS.push({ x, z });
    const ch = anyChunk(x, z);
    boxTop(ch.det, x - 19, x + 25, z - 13, z + 11, -.065, col(0x9b8a6a));
    gableHouse(ch, x - 15, x - 4, z - 5, z + 4, 3.4, spick(HOUSE_C), spick(ROOF_C));
    gableHouse(ch, x + 1, x + 15, z - 9, z + 4, 6.4, col(0xa4322a), col(0x4a4f55), ch.det);
    ch.det.add(cylG(2.4, 2.4, 13, 12), M4(x + 19.5, 6.5, z - 4), col(0xc9c9c4)); ch.det.add(sphG(2.4, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M4(x + 19.5, 13, z - 4), col(0x9aa3aa));
    XB.push({ x0: x + 17.1, x1: x + 21.9, z0: z - 6.4, z1: z - 1.6, h: 15 });
    for (let k = 0; k < 5; k++) ch.trees.push([x + SR(-24, 26), z + SR(12, 19), SR(1, 1.4)]);
  }
  // 풍력발전기
  const bg = new GeoBuilder(); for (let k = 0; k < 3; k++){ const a = k * Math.PI * 2 / 3; bg.add(boxG(.55, 19, .2), M4(Math.sin(a) * 9.5, Math.cos(a) * 9.5, 0, 0, 0, -a), col(0xf4f4f4)); } bg.add(sphG(.9, 8, 6), M4(0, 0, .2), col(0xe6e6e6));
  const bladeGeo = bg.build(), bmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 });
  for (let t = 0, tries = 0; t < 7 && tries < 400; tries++){
    const x = SR(-1380, -620), z = SR(-2950, -1250); if (!freeAt(x, z, 16)) continue; OCC.push({ x, z, r: 34 }); t++;
    const ch = anyChunk(x, z);
    ch.det.add(cylG(.75, 1.35, 50, 10), M4(x, 25, z), col(0xeeeeee)); ch.det.add(boxG(2.2, 2.2, 5.5), M4(x, 50.5, z + .8), col(0xe2e2e2));
    const bl = new THREE.Mesh(bladeGeo, bmat); bl.position.set(x, 50.5, z + 3.8); bl.rotation.z = srnd() * 6; bl.castShadow = true; scene.add(bl); TURB.push({ m: bl, s: SR(.6, 1.0) });
    XB.push({ x0: x - 1.4, x1: x + 1.4, z0: z - 1.4, z1: z + 1.4, h: 50 });
  }
  // 밭·숲·초원
  const FC = [0xc8b35a, 0x7fa646, 0x8a6a44, 0xb9c45a, 0x6f9a3c, 0xa88b55].map(col);
  for (let x = ML.x0 + 80; x < ML.x1 - 60; x += 125) for (let z = ML.z1 - 75; z > ML.z0 + 60; z -= 125){
    const jx = x + SR(-25, 25), jz = z + SR(-25, 25), w = SR(70, 110), d = SR(60, 105), rr = Math.max(w, d) * .55;
    if (!freeAt(jx, jz, rr)) continue;
    const r0 = srnd(), ch = anyChunk(jx, jz);
    if (r0 < .5){
      const c = spick(FC), dark = c.clone().multiplyScalar(.8); boxTop(ch.det, jx - w / 2, jx + w / 2, jz - d / 2, jz + d / 2, -.06, c);
      const along = srnd() < .5, nRows = Math.floor((along ? d : w) / 4);
      for (let k = 1; k < nRows; k++){ if (along){ const zz = jz - d / 2 + k * 4; boxTop(ch.det, jx - w / 2 + 1, jx + w / 2 - 1, zz - .55, zz + .55, -.052, dark); } else { const xx = jx - w / 2 + k * 4; boxTop(ch.det, xx - .55, xx + .55, jz - d / 2 + 1, jz + d / 2 - 1, -.052, dark); } }
      OCC.push({ x: jx, z: jz, r: rr });
    } else if (r0 < .78){
      for (let k = 0; k < 26; k++){ const a = srnd() * 6.28, rd = Math.sqrt(srnd()) * rr, tx = jx + Math.cos(a) * rd, tz = jz + Math.sin(a) * rd; if (hwNearest(tx, tz).d < 14) continue; const c2 = anyChunk(tx, tz); (srnd() < .6 ? c2.conifers : c2.trees).push([tx, tz, SR(1.1, 1.8)]); }
      OCC.push({ x: jx, z: jz, r: rr * .8 });
    } else {
      for (let k = 0; k < 6; k++){ const tx = jx + SR(-rr, rr), tz = jz + SR(-rr, rr); anyChunk(tx, tz).trees.push([tx, tz, SR(.9, 1.4)]); }
      for (let k = 0; k < 10; k++){ const tx = jx + SR(-rr, rr), tz = jz + SR(-rr, rr); anyChunk(tx, tz).bushes.push([tx, tz, SR(.7, 1.2)]); }
    }
  }
  // 고속도로 가로수 (드문드문)
  for (let i = 30; i < HW.n - 10; i += 7){ const p = HW.pts[i]; if (p.z > BR_Z1 - 20) continue; for (const sd of [-1, 1]) if (srnd() < .45){ const o = sd * SR(15, 22), x = p.x - p.tz * o, z = p.z + p.tx * o; if (freeAt(x, z, 0) || hwNearest(x, z).d > 14) anyChunk(x, z).trees.push([x, z, SR(1, 1.4)]); } }
}
function updateWorld3(dt){ for (const t of TURB) t.m.rotation.z += dt * t.s; }
