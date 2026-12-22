// =================== 도시 10개 · 도시 사이 국도 · 지도 · 도시 이동 ===================
// 하버시티(GA)·노스밸리(GB) + 새 도시 8곳. 모두 넓어진 북쪽 대륙(ML2) 위에 있고 국도로 이어진다.
const CITY_DEFS = [
  { id: 2, name: '웨스트우드', sub: '붉은 벽돌 구시가지', cx: -3300, cz: -2350, n: 8, theme: 'old' },
  { id: 3, name: '이스트포트', sub: '컨테이너 항만 도시', cx: 3300, cz: -2350, n: 8, theme: 'port' },
  { id: 4, name: '레이크사이드', sub: '조용한 주택가', cx: -3500, cz: -5300, n: 7, theme: 'sub' },
  { id: 5, name: '그랜드시티', sub: '마천루 중심가', cx: 0, cz: -5600, n: 10, theme: 'modern' },
  { id: 6, name: '스틸타운', sub: '공장과 창고의 도시', cx: 3500, cz: -5300, n: 7, theme: 'port' },
  { id: 7, name: '파인힐', sub: '소나무 숲 마을', cx: -3300, cz: -8300, n: 6, theme: 'pine' },
  { id: 8, name: '실버베이', sub: '신도시 업무지구', cx: 0, cz: -8800, n: 8, theme: 'modern' },
  { id: 9, name: '골드코스트', sub: '휴양 도시', cx: 3300, cz: -8300, n: 7, theme: 'resort' },
];
const NEWG = CITY_DEFS.map(d => makeGrid(d.id, d.name, d.cx, d.cz, d.n, { theme: d.theme, old: d.theme === 'old', modern: d.theme === 'modern', sub2: d.sub, gws: [] }));
GA.sub2 = '해안 도시'; GB.sub2 = '북부 신도시'; GB.gws = [];
const CITIES = [GA, GB, ...NEWG];
const cityById = id => CITIES.find(g => g.id === id);

// ---------- 국도 ----------
const GWD = (g, side, k) => { const n = g.N; return side === 'w' ? { g, i: 0, j: k, out: 2 } : side === 'e' ? { g, i: n, j: k, out: 0 } : side === 'n' ? { g, i: k, j: 0, out: 3 } : { g, i: k, j: n, out: 1 }; };
const [C3, C4, C5, C6, C7, C8, C9, C10] = NEWG;
const ROAD_DEFS = [
  [GWD(GB, 'w', 6), GWD(C3, 'e', 4), 90], [GWD(GB, 'e', 6), GWD(C4, 'w', 4), -90], [GWD(GB, 'n', 6), GWD(C6, 's', 5), 160],
  [GWD(C3, 'n', 4), GWD(C5, 's', 3), -120], [GWD(C4, 'n', 4), GWD(C7, 's', 3), 120], [GWD(C5, 'e', 3), GWD(C6, 'w', 5), 80],
  [GWD(C6, 'e', 5), GWD(C7, 'w', 3), -80], [GWD(C6, 'n', 5), GWD(C9, 's', 4), -140], [GWD(C5, 'n', 3), GWD(C8, 's', 3), 100],
  [GWD(C7, 'n', 3), GWD(C10, 's', 3), -100], [GWD(C8, 'e', 3), GWD(C9, 'w', 4), 70], [GWD(C9, 'e', 4), GWD(C10, 'w', 3), -70],
];
function crPath(ctrl, step){   // 캐트멀-롬 곡선을 일정 간격으로
  const P = [ctrl[0], ...ctrl, ctrl[ctrl.length - 1]], raw = [];
  for (let k = 1; k < P.length - 2; k++){ const [p0, p1, p2, p3] = [P[k - 1], P[k], P[k + 1], P[k + 2]];
    for (let t = 0; t < 1; t += .02){ const t2 = t * t, t3 = t2 * t; raw.push([.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
      .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
  raw.push(ctrl[ctrl.length - 1]);
  const pts = [{ x: raw[0][0], z: raw[0][1] }]; let acc = 0;
  for (let i = 1; i < raw.length; i++){ const a = raw[i - 1], b = raw[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += d; if (acc >= step || i === raw.length - 1){ pts.push({ x: b[0], z: b[1] }); acc = 0; } }
  let cum = 0; pts.forEach((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], r = pts[Math.max(i - 1, 0)], dx = q.x - r.x, dz = q.z - r.z, L = Math.hypot(dx, dz) || 1; p.tx = dx / L; p.tz = dz / L; if (i) cum += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z); p.cum = cum; });
  return pts;
}
const ROADS = ROAD_DEFS.map(([A, B, bend], k) => {
  const pa = [A.g.RX[A.i], A.g.RZ[A.j]], pb = [B.g.RX[B.i], B.g.RZ[B.j]], da = DIRS[A.out], db = DIRS[B.out];
  const p1 = [pa[0] + da[0] * 130, pa[1] + da[1] * 130], p4 = [pb[0] + db[0] * 130, pb[1] + db[1] * 130], mx = (p1[0] + p4[0]) / 2, mz = (p1[1] + p4[1]) / 2, L = Math.hypot(p4[0] - p1[0], p4[1] - p1[1]) || 1;
  const m = [mx - (p4[1] - p1[1]) / L * bend, mz + (p4[0] - p1[0]) / L * bend];
  const pts = crPath([pa, [pa[0] + da[0] * 40, pa[1] + da[1] * 40], p1, m, p4, [pb[0] + db[0] * 40, pb[1] + db[1] * 40], pb], 5);
  const R = { id: k, A, B, pts, n: pts.length, len: pts[pts.length - 1].cum, name: `${A.g.name} ↔ ${B.g.name} 국도`, desc: '도시 사이 고속 국도' };
  A.g.gws.push({ i: A.i, j: A.j, out: A.out, road: R, end: 0 }); B.g.gws.push({ i: B.i, j: B.j, out: B.out, road: R, end: 1 });
  return R;
});
const RHASH = new Map(), RHK = (x, z) => (Math.floor((x + 20000) / 120)) * 100000 + Math.floor((z + 20000) / 120);
for (const R of ROADS) R.pts.forEach((p, i) => { const k = RHK(p.x, p.z); let a = RHASH.get(k); if (!a){ a = []; RHASH.set(k, a); } a.push(R.id * 100000 + i); });
const _rnRes = { d: Infinity, R: null, i: 0 };
function roadNearest(x, z){
  let bd = Infinity, bR = null, bi = 0; const kx = Math.floor((x + 20000) / 120), kz = Math.floor((z + 20000) / 120);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++){ const L = RHASH.get((kx + a) * 100000 + kz + b); if (!L) continue;
    for (const v of L){ const R = ROADS[Math.floor(v / 100000)], i = v % 100000, p = R.pts[i], d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z); if (d < bd){ bd = d; bR = R; bi = i; } } }
  _rnRes.d = Math.sqrt(bd); _rnRes.R = bR; _rnRes.i = bi; return _rnRes;
}
function roadLane(R, i, s, off){ const p = R.pts[clamp(i, 0, R.n - 1)], tx = p.tx * s, tz = p.tz * s; return { x: p.x - tz * off, z: p.z + tx * off, yaw: Math.atan2(tx, tz) }; }

// ---------- 새 도시 짓기 (buildCity → buildWorld 다음) ----------
const buildWorldC0 = buildWorld;
buildWorld = function(det, Cc){ buildWorldC0(det, Cc); buildNewCities(det, Cc); };
function buildNewCities(det, Cc){
  const AWN = [0xd2452e, 0x2e7bd2, 0x2ea06a, 0xe0a020, 0x8e44ad, 0x1a1a1a].map(col);
  for (const g of NEWG){
    const n = g.N, r = mulberry32(777 + g.id * 31), half = n * CELL / 2, mid = n >> 1, th = g.theme;
    const SP = { [`1,${mid}`]: 'hosp', [`${n - 2},${mid}`]: 'cops', [`${mid},1`]: 'shop', [`${mid},${n - 2}`]: 'shop2' };
    const parks = new Set(); for (let k = 0; k < (th === 'resort' ? 5 : th === 'pine' ? 4 : 2); k++){ const key = `${1 + Math.floor(r() * (n - 2))},${1 + Math.floor(r() * (n - 2))}`; if (!SP[key]) parks.add(key); }
    g.special = {};
    for (let bi = 0; bi < n; bi++) for (let bj = 0; bj < n; bj++){
      const x0 = g.RX[bi] + HR, x1 = g.RX[bi + 1] - HR, z0 = g.RZ[bj] + HR, z1 = g.RZ[bj + 1] - HR, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rr = Math.hypot(cx - g.cx, cz - g.cz) / half, key = bi + ',' + bj;
      let type = 'city';
      if (SP[key] === 'hosp') type = 'hosp';
      else if (parks.has(key)) type = 'park';
      else if (th === 'modern') type = rr < .18 ? 'tower' : rr > 1.05 ? 'sub' : 'city';
      else if (th === 'old') type = rr > 1.0 ? 'sub' : (bi === n - 1 && bj === 0) ? 'gang' : 'city';
      else if (th === 'port') type = (bi >= n - 2 && !SP[key]) ? 'port' : (bi === 0 && bj === n - 1) ? 'gang' : rr > 1.05 ? 'sub' : (r() < .12 ? 'construct' : 'city');
      else if (th === 'sub' || th === 'pine') type = rr < .32 ? 'city' : 'sub';
      else if (th === 'resort') type = rr < .4 ? 'city' : rr < .75 ? (r() < .5 ? 'park' : 'sub') : 'sub';
      if (SP[key] && SP[key] !== 'hosp' && (type === 'park' || type === 'sub' || type === 'port' || type === 'tower')) type = 'city';
      const blk = { bi, bj, x0, x1, z0, z1, type, bld: [], g }; blocks.push(blk); g.blist[bi * n + bj] = blk;
      if (SP[key]) g.special[SP[key]] = blk;
      const ch = g.chunkAt(cx, cz); blk.ch = ch;
      const dc = th === 'modern' ? rr * .75 : th === 'old' ? .95 + rr * .2 : .7 + rr * .45;
      buildBlockGeo(blk, ch, dc, Cc, AWN);
      if (th === 'pine' && type === 'sub') for (let k = 0; k < 5; k++){ const tx = lerp(x0 + 4, x1 - 4, r()), tz = lerp(z0 + 4, z1 - 4, r()); if (r() < .6) ch.conifers.push([tx, tz, .9 + r() * .5]); }
    }
    buildRoadMarks(g);
    const gpl = new THREE.Mesh(new THREE.PlaneGeometry(g.x1 - g.x0, g.z1 - g.z0), new THREE.MeshStandardMaterial({ map: asphaltTex([(g.x1 - g.x0) / 10, (g.z1 - g.z0) / 10]), roughness: .95 }));
    gpl.rotation.x = -Math.PI / 2; gpl.position.set(g.cx, 0, g.cz); gpl.receiveShadow = true; gpl.userData.asphalt = true; g.grp = new THREE.Group(); g.grp.add(gpl); scene.add(g.grp);
  }
  // 국도: 노면 + 차선 + 가로수 · 가로등
  const RB = new GeoBuilder(), Y = col(0xe8b923), Wt = col(0xe9e6de), rr = mulberry32(9090);
  for (const R of ROADS){
    for (let i = 0; i < R.n - 1; i++){
      const a = R.pts[i], q = R.pts[i + 1]; stripQuad(RB, a, q, -9.2, 9.2, .015, .015, WHITE);
      if (a.cum < 18 || a.cum > R.len - 18) continue;
      const mk = anyChunk(a.x, a.z).marks, my = .033;
      for (const [o1, o2] of [[-.3, -.16], [.16, .3], [-7.85, -7.65], [7.65, 7.85]]) stripQuad(mk, a, q, o1, o2, my, my, o1 < -1 || o1 > 1 ? Wt : Y);
      if (i % 3 === 0) for (const o of [-4.4, 4.4]) stripQuad(mk, a, q, o - .08, o + .08, my, my, Wt);
    }
    for (let i = 8; i < R.n - 8; i += 6){ const p = R.pts[i]; if (gridAt(p.x, p.z, 30)) continue;
      for (const sd of [-1, 1]){ if (rr() > .42) continue; const o = sd * (14 + rr() * 9), x = p.x - p.tz * o, z = p.z + p.tx * o; anyChunk(x, z).trees.push([x, z, .9 + rr() * .5]); }
      if (i % 30 === 0){ const o = 11.2, x = p.x - p.tz * o, z = p.z + p.tx * o; anyChunk(x, z).lamps.push([x, z, Math.atan2(p.tz, -p.tx)]); } }
  }
  const rm = new THREE.Mesh(RB.build(), new THREE.MeshStandardMaterial({ map: asphaltTex(), roughness: .95 })); rm.receiveShadow = true; rm.userData.asphalt = true; scene.add(rm); CITY.roadMesh = rm;
  buildCountryside2();
}
// 새 대륙의 밭·숲·초원·농가 (처음 시골 지역은 그대로)
function buildCountryside2(){
  const r = mulberry32(5151), R = (a, b) => a + r() * (b - a), FC = [0xc8b35a, 0x7fa646, 0x8a6a44, 0xb9c45a, 0x6f9a3c, 0xa88b55].map(col);
  const free = (x, z, rad) => !(x > ML.x0 - 40 && x < ML.x1 + 40 && z > ML.z0 - 40) && x > ML2.x0 + rad + 30 && x < ML2.x1 - rad - 30 && z > ML2.z0 + rad + 30 && z < ML2.z1 - rad - 40
    && !gridAt(x, z, rad + 40) && roadNearest(x, z).d > rad + 20 && hwNearest(x, z).d > rad + 20;
  for (let x = ML2.x0 + 90; x < ML2.x1 - 60; x += 150) for (let z = ML2.z1 - 90; z > ML2.z0 + 60; z -= 150){
    const jx = x + R(-35, 35), jz = z + R(-35, 35), w = R(70, 120), d = R(60, 110), rad = Math.max(w, d) * .55; if (!free(jx, jz, rad)) continue;
    const k = r(), ch = anyChunk(jx, jz);
    if (k < .42){ const c = FC[Math.floor(r() * FC.length)], dark = c.clone().multiplyScalar(.8); boxTop(ch.det, jx - w / 2, jx + w / 2, jz - d / 2, jz + d / 2, -.06, c);
      const rows = Math.floor(d / 4); for (let q = 1; q < rows; q++){ const zz = jz - d / 2 + q * 4; boxTop(ch.det, jx - w / 2 + 1, jx + w / 2 - 1, zz - .55, zz + .55, -.052, dark); } }
    else if (k < .68){ for (let q = 0; q < 22; q++){ const a = r() * 6.28, rd = Math.sqrt(r()) * rad, tx = jx + Math.cos(a) * rd, tz = jz + Math.sin(a) * rd; const c2 = anyChunk(tx, tz); (r() < .55 ? c2.conifers : c2.trees).push([tx, tz, R(.9, 1.5)]); } }
    else if (k < .74){ gableHouse(ch, jx - 7, jx + 6, jz - 5, jz + 5, 3.6, HOUSE_C[Math.floor(r() * HOUSE_C.length)], ROOF_C[Math.floor(r() * ROOF_C.length)]); XB.push({ x0: jx - 7.2, x1: jx + 6.2, z0: jz - 5.2, z1: jz + 5.2, h: 6 });
      for (let q = 0; q < 4; q++){ const tx = jx + R(-18, 18), tz = jz + R(9, 16); anyChunk(tx, tz).trees.push([tx, tz, R(1, 1.4)]); } }
    else { for (let q = 0; q < 8; q++){ const tx = jx + R(-rad, rad), tz = jz + R(-rad, rad); anyChunk(tx, tz).bushes.push([tx, tz, R(.7, 1.2)]); } }
  }
}

// ---------- 차들이 국도로 드나들기 ----------
function pushRoad(c, R, fromEnd){
  const a = c.ai, s = fromEnd === 0 ? 1 : -1, lane = a.lane || (a.lane = rand() < .65 ? 6 : 2.3), sp = lane > 4 ? RR(19, 23) : RR(24, 28);
  for (let i = s > 0 ? 3 : R.n - 4; s > 0 ? i < R.n - 3 : i > 2; i += s * 3){ const q = roadLane(R, i, s, lane); a.wps.push({ x: q.x, z: q.z, s: sp }); }
  const dst = s > 0 ? R.B : R.A; a.g = dst.g; a.ni = dst.i; a.nj = dst.j; a.dir = (dst.out + 2) % 4; a.hw = false;
}
function pushRoadFrom(c, R, i, s){
  const a = c.ai, lane = a.lane || (a.lane = rand() < .65 ? 6 : 2.3), sp = lane > 4 ? RR(19, 23) : RR(24, 28);
  for (let k = i + s * 2; s > 0 ? k < R.n - 3 : k > 2; k += s * 3){ const q = roadLane(R, k, s, lane); a.wps.push({ x: q.x, z: q.z, s: sp }); }
  const dst = s > 0 ? R.B : R.A; a.g = dst.g; a.ni = dst.i; a.nj = dst.j; a.dir = (dst.out + 2) % 4; a.hw = false;
}
const planNextC0 = planNext;
planNext = function(c){
  const a = c.ai, g = a.g || GA;
  if (g.gws && g.gws.length){ const w = g.gws.find(w => w.i === a.ni && w.j === a.nj);
    if (w && a.dir !== (w.out + 2) % 4 && rand() < .5){
      const d = a.dir, [dx, dz] = DIRS[d], nx = g.RX[a.ni], nz = g.RZ[a.nj], [r1x, r1z] = rightOf(d);
      a.wps.push({ x: nx - dx * 11 + r1x * LANE, z: nz - dz * 11 + r1z * LANE, s: 8, stop: true, ti: a.ni, tj: a.nj, axis: d % 2, g });
      pushRoad(c, w.road, w.end); return; } }
  planNextC0(c);
};
const startAIFromSpotC0 = startAIFromSpot;
startAIFromSpot = function(c, s){ if (s.road){ c.ai = { mode: 'traffic', wps: [], ni: 0, nj: 0, dir: 0, g: GA, stuck: 0, rev: 0, fast: 0 }; c.ai.lane = s.road.lane; pushRoadFrom(c, s.road.R, s.road.i, s.road.s); return; } startAIFromSpotC0(c, s); };
const randomRoadSpotC0 = randomRoadSpot;
randomRoadSpot = function(minD, maxD, px, pz, curb){
  const g = gridAt(px, pz, Math.min(maxD, 160)), rn = roadNearest(px, pz);
  if (rn.R && rn.d < maxD + 40 && (!g || rand() < .3)){
    const R = rn.R;
    for (let k = 0; k < 24; k++){ const i = clamp(rn.i + Math.round(RR(-maxD, maxD) / 5), 4, R.n - 5), p = R.pts[i], dd = Math.hypot(p.x - px, p.z - pz); if (dd < minD || dd > maxD) continue;
      const s = rand() < .5 ? 1 : -1, lane = curb ? 11 : (rand() < .65 ? 6 : 2.3), q = roadLane(R, i, s, lane); if (cars.some(c => d2(c.x, c.z, q.x, q.z) < 120)) continue;
      return { x: q.x, z: q.z, yaw: q.yaw, road: { R, i, s, lane }, ni: 0, nj: 0, d: 0, g: null }; }
    if (!g) return null;
  }
  return randomRoadSpotC0(minD, maxD, px, pz, curb);
};
// 경찰 추격: 다른 도시로 갈 때 가장 가까운 출구 → 국도 따라가기
function chaseGateway(gc, tx, tz){
  const L = [];
  if (gc.gw) L.push({ i: gc.gw.i, j: gc.gw.j, p: HW.pts[gc.gw.s > 0 ? 7 : HW.n - 8] });
  for (const w of gc.gws || []){ const R = w.road; L.push({ i: w.i, j: w.j, p: R.pts[w.end === 0 ? 7 : R.n - 8], far: R.pts[w.end === 0 ? R.n - 1 : 0] }); }
  let best = L[0], bd = 1e18; for (const q of L){ const e = q.far || (gc === GA ? HW.pts[HW.n - 1] : HW.pts[0]), d = Math.hypot(e.x - tx, e.z - tz) + Math.hypot(q.p.x - tx, q.p.z - tz) * .3; if (d < bd){ bd = d; best = q; } }
  return best || { i: 0, j: 0, p: { x: tx, z: tz } };
}
function chaseRoadGoal(c, tx, tz){
  const rc = roadNearest(c.x, c.z); if (!rc.R || rc.d > 45) return null;
  const R = rc.R, ta = Math.hypot(R.pts[0].x - tx, R.pts[0].z - tz), tb = Math.hypot(R.pts[R.n - 1].x - tx, R.pts[R.n - 1].z - tz), rt = roadNearest(tx, tz);
  let ti = rt.R === R && rt.d < 60 ? rt.i : ta < tb ? 0 : R.n - 1; if (Math.abs(ti - rc.i) <= 5) return null;
  return R.pts[clamp(rc.i + Math.sign(ti - rc.i) * 7, 0, R.n - 1)];
}

// ---------- 내비게이션: 도시 10개를 잇는 길 찾기 ----------
const LINKS = [{ kind: 'hw', a: { g: GA, i: GA.gw.i, j: GA.gw.j }, b: { g: GB, i: GB.gw.i, j: GB.gw.j }, pts: HW.pts, len: HW.len || HW.pts[HW.n - 1].cum || 1500 },
  ...ROADS.map(R => ({ kind: 'road', a: { g: R.A.g, i: R.A.i, j: R.A.j }, b: { g: R.B.g, i: R.B.i, j: R.B.j }, pts: R.pts, len: R.len, R }))];
function linkNearest(x, z){
  const h = hwNearest(x, z), r = roadNearest(x, z);
  if (r.R && r.d < h.d) return { L: LINKS[1 + r.R.id], i: r.i, d: r.d };
  return { L: LINKS[0], i: h.i, d: h.d };
}
function cityPath(from, to){   // 격자 사이 최단 경로 (다익스트라)
  const dist = new Map(CITIES.map(g => [g, Infinity])), prev = new Map(), done = new Set(); dist.set(from, 0);
  while (true){ let u = null, ud = Infinity; for (const [g, d] of dist) if (!done.has(g) && d < ud){ ud = d; u = g; } if (!u || u === to) break; done.add(u);
    for (const L of LINKS){ const v = L.a.g === u ? L.b.g : L.b.g === u ? L.a.g : null; if (!v || done.has(v)) continue; const nd = ud + L.len + 400; if (nd < dist.get(v)){ dist.set(v, nd); prev.set(v, L); } } }
  const out = []; let g = to; while (g !== from){ const L = prev.get(g); if (!L) return null; out.unshift(L); g = L.a.g === g ? L.b.g : L.a.g; } return out;
}
function pushLink(pts, L, fromA, i0, i1){ const P = L.pts, s0 = i0 ?? (fromA ? 0 : P.length - 1), s1 = i1 ?? (fromA ? P.length - 1 : 0), st = s1 >= s0 ? 6 : -6; for (let i = s0; st > 0 ? i < s1 : i > s1; i += st) pts.push([P[i].x, P[i].z]); pts.push([P[s1].x, P[s1].z]); }
gpsRoute = function(){
  const t = gpsTarget(); if (!t || !player) return [];
  const px = player.inCar ? player.car.x : player.pos.x, pz = player.inCar ? player.car.z : player.pos.z;
  if (Math.hypot(t.x - px, t.z - pz) < 25) return [];
  const gp = gridAt(px, pz, 6), gt = gridAt(t.x, t.z, 6), pts = [[px, pz]];
  if (gp && gp === gt){ gridRoute(gp, px, pz, t.x, t.z, pts); pts.push([t.x, t.z]); return pts; }
  const sl = gp ? null : linkNearest(px, pz), tl = gt ? null : linkNearest(t.x, t.z);
  if (!gp && !gt && sl.L === tl.L){ pushLink(pts, sl.L, true, sl.i, tl.i); pts.push([t.x, t.z]); return pts; }
  let bestP = null, bestC = Infinity;
  const starts = gp ? [[gp, 0, null]] : [[sl.L.a.g, sl.L.pts[sl.i].cum ?? 0, 'a'], [sl.L.b.g, sl.L.len - (sl.L.pts[sl.i].cum ?? 0), 'b']];
  const ends = gt ? [[gt, 0, null]] : [[tl.L.a.g, tl.L.pts[tl.i].cum ?? 0, 'a'], [tl.L.b.g, tl.L.len - (tl.L.pts[tl.i].cum ?? 0), 'b']];
  for (const [sg, sc, se] of starts) for (const [eg, ec, ee] of ends){ const P = sg === eg ? [] : cityPath(sg, eg); if (!P) continue; const c = sc + ec + P.reduce((s, L) => s + L.len + 400, 0); if (c < bestC){ bestC = c; bestP = { sg, se, eg, ee, P }; } }
  if (!bestP) return [[px, pz], [t.x, t.z]];
  let cur = bestP.sg, cx = px, cz = pz;
  if (!gp){ pushLink(pts, sl.L, bestP.se === 'b', sl.i, bestP.se === 'a' ? 0 : sl.L.pts.length - 1); const e = bestP.se === 'a' ? sl.L.a : sl.L.b; cx = cur.RX[e.i]; cz = cur.RZ[e.j]; }
  for (const L of bestP.P){ const fromA = L.a.g === cur, e0 = fromA ? L.a : L.b, e1 = fromA ? L.b : L.a;
    gridRoute(cur, cx, cz, cur.RX[e0.i], cur.RZ[e0.j], pts); pushLink(pts, L, fromA); cur = e1.g; cx = cur.RX[e1.i]; cz = cur.RZ[e1.j]; }
  if (gt) gridRoute(gt, cx, cz, t.x, t.z, pts);
  else { const e = bestP.ee === 'a' ? tl.L.a : tl.L.b; gridRoute(cur, cx, cz, cur.RX[e.i], cur.RZ[e.j], pts); pushLink(pts, tl.L, bestP.ee === 'a', bestP.ee === 'a' ? 0 : tl.L.pts.length - 1, tl.i); }
  pts.push([t.x, t.z]); return pts;
};

// ---------- 병원 · 경찰서 · 가게 · 정비소 (도시마다) ----------
POI.hospX = []; POI.copsX = []; POI.garageX = [];
const buildUpPOIsC0 = buildUpPOIs;
buildUpPOIs = function(){
  buildUpPOIsC0();
  for (const g of NEWG){
    const S = g.special, hb = S.hosp, B = hb && hb.bld[0];
    if (B){ const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 4.4), new THREE.MeshBasicMaterial({ map: signTex('+ ' + g.name + ' 병원', '#f4f7f5', '#14945a') })); m.position.set((B.x0 + B.x1) / 2, Math.min(B.h - 3, 12), B.z1 + .08); g.grp.add(m); }
    if (hb) POI.hospX.push({ x: (hb.x0 + hb.x1) / 2, z: hb.z1 - 2, b: hb, g });
    if (S.cops){ const c = blockSign(S.cops, g.name + ' 경찰서', '#0e2350', '#ffffff'); c.g = g; POI.copsX.push(c); }
    if (S.shop){ const s = blockSign(S.shop, '총포상 · ' + g.name, '#2a1206', '#ffb347'); addInter(s.x, s.z, '총포상 들어가기', () => openUI('shop')); }
    if (S.shop2 && (g.theme === 'modern' || g.theme === 'resort' || g.theme === 'old')){ const s = blockSign(S.shop2, '옷가게 · ' + g.name, '#3a1446', '#ffd1f0'); addInter(s.x, s.z, '옷가게 들어가기', () => openUI('clothes'), 0xff7ad9); }
    const gx = g.RX[g.N] - 40, gz = g.RZ[g.N] - LANE, gp = { x: gx, z: gz, g }; POI.garageX.push(gp); poleSign(gx - 9, gz - 6.5, '정비소 · ' + g.name, '#1b1b1f', '#ffb347');
    const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1.25, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x5ab4ff, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); ring.scale.setScalar(4.5); ring.position.set(gx, .05, gz); g.grp.add(ring);
  }
};
const nearestOf = (L, x, z) => { let b = null, bd = 1e18; for (const q of L){ if (!q) continue; const d = d2(q.x, q.z, x, z); if (d < bd){ bd = d; b = q; } } return b; };
nearestHosp = function(x, z){ return nearestOf([POI.hosp, POI.hosp2, ...POI.hospX, ...ownedHouses()], x, z); };
nearestCops = function(x, z){ return nearestOf([POI.cops, POI.cops2, ...POI.copsX], x, z); };
nearestGarage = function(x, z){ return nearestOf([POI.garage, POI.garage2, POI.rest && { x: POI.rest.x - 6, z: POI.rest.z }, ...POI.garageX], x, z); };

// ---------- 지역 이름 ----------
const regionAtC0 = regionAt;
regionAt = function(x, z){
  const g = gridAt(x, z, 8); if (g && g.id >= 2) return [g.name, g.sub2];
  if (!g){ const rn = roadNearest(x, z); if (rn.R && rn.d < 16) return [rn.R.name, `${rn.R.A.g.name}에서 ${Math.round(rn.R.pts[rn.i].cum / 100) / 10}km`]; }
  if (!g && (z < ML.z0 || x < ML.x0 || x > ML.x1) && z < -EDGE - 40) return ['대륙 시골', '밭과 숲 사이'];
  return regionAtC0(x, z);
};

// ---------- 지도: 전체 지도(작게) + 내 주변 자세한 지도 ----------
let radarCv = null;
function drawMapWorld(g, x0, z0, w, h, sc){
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#244a5e'; g.fillRect(0, 0, Math.ceil(w * sc), Math.ceil(h * sc));
  g.setTransform(sc, 0, 0, sc, -x0 * sc, -z0 * sc);
  const vis = (a, b, c, d) => !(b < x0 || a > x0 + w || d < z0 || c > z0 + h);
  g.fillStyle = '#5d7c48'; g.fillRect(ML2.x0, ML2.z0, ML2.x1 - ML2.x0, ML2.z1 - ML2.z0);
  for (const L of ABROAD_BOX) if (vis(L.x0, L.x1, L.z0, L.z1)){ g.fillStyle = L.mc; g.fillRect(L.x0, L.z0, L.x1 - L.x0, L.z1 - L.z0); }
  g.fillStyle = '#9097a0'; g.fillRect(-EDGE - 8, -EDGE - 8, (EDGE + 8) * 2, (EDGE + 8) * 2);
  for (const q of CITIES) if (q !== GA && vis(q.x0, q.x1, q.z0, q.z1)) g.fillRect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0);
  g.fillStyle = '#e3cf9c'; g.fillRect(-EDGE - 8, EDGE, EDGE + 8 + BEACH_X1, BEACH_W + 6);
  g.fillStyle = '#c9b27f'; g.fillRect(-EDGE - 8, EDGE + BEACH_W + 6, EDGE + 8 + BEACH_X1, BEACH_D - BEACH_W - 6);
  g.lineJoin = g.lineCap = 'round';
  for (const P of [HW.pts, ...ROADS.map(R => R.pts)]){ g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p.x, p.z) : g.moveTo(p.x, p.z)); g.strokeStyle = '#e0c886'; g.lineWidth = Math.max(20, 3 / sc); g.stroke(); g.strokeStyle = '#9097a0'; g.lineWidth = Math.max(15, 2 / sc); g.stroke(); }
  for (const b of blocks){
    if (!vis(b.x0, b.x1, b.z0, b.z1)) continue;
    g.fillStyle = b.type === 'park' ? '#4f8a45' : b.type === 'gang' ? '#6b3f78' : b.type === 'hosp' ? '#3f8a6d' : b.type === 'garage' ? '#7a6540' : b.type === 'port' ? '#6a6458' : b.type === 'sub' ? '#6f9a5c' : b.type === 'tower' ? '#5a6573' : '#c9c3b6';
    g.beginPath(); if (g.roundRect) g.roundRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0, 5); else g.rect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); g.fill();
    if (sc > .3){ g.fillStyle = 'rgba(0,0,0,.25)'; for (const B of b.bld) g.fillRect(B.x0, B.z0, B.x1 - B.x0, B.z1 - B.z0); }
  }
  g.fillStyle = 'rgba(0,0,0,.35)'; for (const B of XB) if (vis(B.x0, B.x1, B.z0, B.z1)) g.fillRect(B.x0, B.z0, B.x1 - B.x0, B.z1 - B.z0);
  g.setTransform(1, 0, 0, 1, 0, 0);
}
buildMapCanvas = function(){
  const sc = .2; mapCv = document.createElement('canvas'); mapCv.width = Math.ceil(MWW * sc); mapCv.height = Math.ceil(MWH * sc);
  drawMapWorld(mapCv.getContext('2d'), MX0, MZ0, MWW, MWH, sc);
  radarCv = null; radarRefresh(true);
};
function radarRefresh(force){
  if (!player && !force) return; const px = player ? (player.inCar ? player.car.x : player.pos.x) : 0, pz = player ? (player.inCar ? player.car.z : player.pos.z) : 0;
  if (!force && radarCv && Math.abs(px - (radarCv.x0 + radarCv.w / 2)) < 520 && Math.abs(pz - (radarCv.z0 + radarCv.w / 2)) < 520) return;
  const W = 2000, sc = .65, cv = radarCv && radarCv.width === Math.ceil(W * sc) ? radarCv : document.createElement('canvas'); cv.width = cv.height = Math.ceil(W * sc);
  cv.x0 = px - W / 2; cv.z0 = pz - W / 2; cv.w = W; drawMapWorld(cv.getContext('2d'), cv.x0, cv.z0, W, W, sc); radarCv = cv;
}
setInterval(() => { if (started) radarRefresh(false); }, 1500);
// 지도에 표시할 도시 이름
function mapLabels(){ return [...CITIES.map(g => [g.name, g.cx, g === GA ? EDGE + 75 : g.z0 - 40]), ['해안대교', 150, -900], ...ROADS.filter((R, k) => k % 2 === 0).map(R => { const p = R.pts[R.n >> 1]; return ['국도', p.x + 60, p.z]; })]; }

// ---------- 도시 이동 (지도 화면) ----------
function cityTravelCost(g){ const P = player, px = P.inCar ? P.car.x : P.pos.x, pz = P.inCar ? P.car.z : P.pos.z; return Math.max(100, Math.round(Math.hypot(g.cx - px, g.cz - pz) / 30 / 10) * 10); }
function cityTravel(g){
  const P = player; if (W.stars > 0) return notify('수배 중에는 이동할 수 없어요', 2);
  if (MS.active && (MS.type === 'race' || MS.type === 'hwrace') && MS.stage === 'go') return notify('레이스 중에는 쓸 수 없어요', 2);
  const cost = cityTravelCost(g); if (P.money < cost) return notify(`이동비 $${cost}이(가) 모자라요`, 2);
  P.money -= cost; closeUI(); const f = $('fade'); f.classList.add('on');
  setTimeout(() => {
    const t = g === GA ? { x: POI.hosp.x + 6, z: POI.hosp.z } : { x: g.RX[g.N >> 1] + 6, z: g.RZ[(g.N >> 1) + 1] - LANE * 2 }, s = randomRoadSpotC0(0, 60, t.x, t.z, true);
    if (P.inCar){ const c = P.car, q = s || { x: t.x, z: t.z, yaw: c.yaw }; c.x = q.x; c.z = q.z; c.yaw = q.yaw ?? c.yaw; c.vx = c.vz = c.vF = 0; c.y = groundY(c.x, c.z); syncCar(c); }
    else { const q = { x: t.x, z: t.z }; landClamp(q, .5); collideCircle(q, .4); P.pos.set(q.x, groundY(q.x, q.z), q.z); P.vx = P.vz = 0; }
    camSm = null; updateChunks(true); radarRefresh(true); notify(`${g.name}(으)로 이동했어요 (-$${cost})`, 2.5); updateHUD(true); setTimeout(() => f.classList.remove('on'), 300); showBanner(g.name, g.sub2);
    if (typeof storyOnTravel === 'function') storyOnTravel(g);
  }, 500);
}
function renderCityList(){
  const box = $('citylist'); if (!box) return; box.innerHTML = '';
  const P = player, px = P.inCar ? P.car.x : P.pos.x, pz = P.inCar ? P.car.z : P.pos.z, here = gridAt(px, pz, 20);
  for (const g of CITIES){ const b = document.createElement('button'), cost = cityTravelCost(g), lock = typeof storyCityLocked === 'function' && storyCityLocked(g);
    b.innerHTML = `<b>${g.name}</b><span>${lock ? '🔒 스토리 진행 후' : g === here ? '지금 여기' : '$' + cost}</span>`; b.disabled = g === here || lock;
    b.addEventListener('click', () => cityTravel(g)); box.append(b); }
}

// ---------- 신호등: 도시가 10개라 가까운 것만 그린다 ----------
let TLPOLES = null;
const TL_MAX = 240;
buildTrafficLights = function(){
  for (const g of GRIDS){ const n = g.N; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++){
    if ((i === 0 || i === n) && (j === 0 || j === n)) continue;
    const sx = i === n ? -1 : 1, sz = j === n ? -1 : 1, t = { i, j, g, x: g.RX[i] + sx * (HR + 1.3), z: g.RZ[j] + sz * (HR + 1.3), off: ((i * 3 + j * 5 + g.id * 7) % 6) * 3 };
    TLS.push(t); TLMAP.set(g.id * 10000 + i * 100 + j, t);
  } }
  const pg = new GeoBuilder();
  pg.add(new THREE.CylinderGeometry(.1, .12, 5.2, 6), M4(0, 2.6, 0), col(0x2c2f33));
  pg.add(new THREE.BoxGeometry(.4, 1.15, .4), M4(0, 4.9, .42), col(0x1c1e21)); pg.add(new THREE.BoxGeometry(.4, 1.15, .4), M4(.42, 4.9, 0), col(0x1c1e21));
  TLPOLES = new THREE.InstancedMesh(pg.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .3 }), TL_MAX);
  tlBulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.15, 6, 4), new THREE.MeshBasicMaterial(), TL_MAX * 6);
  TLPOLES.count = 0; tlBulbs.count = 0; TLPOLES.frustumCulled = tlBulbs.frustumCulled = false; tlBulbs.setColorAt(0, TL_C.off);
  TLPOLES.castShadow = true; scene.add(TLPOLES, tlBulbs);
};
const _tlm = new THREE.Matrix4();
updateTrafficLights = function(){
  if (!tlBulbs || gameT - ENV.lastTL < .25) return; ENV.lastTL = gameT;
  const cx = camera.position.x, cz = camera.position.z, R2 = 300 * 300; let k = 0;
  for (const t of TLS){ const dx = t.x - cx, dz = t.z - cz; if (dx * dx + dz * dz > R2) continue; if (k >= TL_MAX) break;
    _tlm.makeTranslation(t.x, .15, t.z); TLPOLES.setMatrixAt(k, _tlm);
    for (let h = 0; h < 2; h++){ const s = tlState(t.i, t.j, h, t.g);
      for (let b = 0; b < 3; b++){ const q = k * 6 + h * 3 + b; _tlm.makeTranslation(t.x + (h ? .42 : 0), .15 + 5.25 - b * .35, t.z + (h ? 0 : .42)); tlBulbs.setMatrixAt(q, _tlm); tlBulbs.setColorAt(q, b === 0 ? (s === 'r' ? TL_C.r : TL_C.off) : b === 1 ? (s === 'y' ? TL_C.y : TL_C.off) : (s === 'g' ? TL_C.g : TL_C.off)); } }
    k++; }
  TLPOLES.count = k; tlBulbs.count = k * 6; TLPOLES.instanceMatrix.needsUpdate = true; tlBulbs.instanceMatrix.needsUpdate = true; if (tlBulbs.instanceColor) tlBulbs.instanceColor.needsUpdate = true;
};

// 먼 도시의 바닥판·간판은 숨기기
const updateChunksC1 = updateChunks;
updateChunks = function(force){ const before = chunkT; updateChunksC1(force);
  if (force || before <= 1){ const cx = camera.position.x, cz = camera.position.z, far = (scene.fog ? scene.fog.far : 450) + 80;
    for (const g of NEWG) if (g.grp){ const dx = Math.max(g.x0 - cx, 0, cx - g.x1), dz = Math.max(g.z0 - cz, 0, cz - g.z1); g.grp.visible = Math.hypot(dx, dz) < far; } } };
