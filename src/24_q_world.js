// =================== 퀄리티: 건물 외벽 반사·요철, 나무 모양·바람 ===================
// 외벽: 창문은 매끈하게(하늘이 비침), 벽은 거칠게. 창틀·창턱·벽돌 줄눈은 요철(노멀맵)로.
function qFacadePBR(m, s){
  const S = 512, cfg = [{ w: 58, h: 50 }, { w: 34, h: 30 }, { w: 30, h: 38 }, { w: 64, h: 26 }][s];
  const H = new Float32Array(S * S), rnd = mulberry(100 + s);
  const rc = document.createElement('canvas'); rc.width = rc.height = S; const c = rc.getContext('2d');
  const fill = (x0, y0, w, h, v) => { for (let y = Math.max(0, Math.floor(y0)); y < Math.min(S, y0 + h); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(S, x0 + w); x++) H[y * S + x] = v; };
  for (let i = 0; i < S * S; i++) H[i] = .6 + (s === 1 ? (rnd() - .5) * .06 : s === 4 ? 0 : (rnd() - .5) * .025);
  c.fillStyle = s === 0 ? 'rgb(0,105,95)' : s === 3 ? 'rgb(0,175,25)' : s === 4 ? 'rgb(0,150,110)' : 'rgb(0,228,0)'; c.fillRect(0, 0, S, S);
  if (s === 4){ for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) H[y * S + x] = .6 + .05 * Math.sin(x * Math.PI / 4); }
  if (s === 2){ for (let y = 0; y < S; y += 6){ fill(0, y, S, 1, .5); for (let x = (y / 6 % 2) * 7; x < S; x += 14) fill(x, y, 1, 6, .5); } }
  if (s === 1) for (let r = 0; r < 8; r++) fill(0, r * 64 + 58, S, 6, .68);
  if (s !== 4) for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++){
    const x = k * 64 + (64 - cfg.w) / 2, y = r * 64 + (64 - cfg.h) / 2;
    fill(x - 2, y - 2, cfg.w + 4, cfg.h + 4, .52); fill(x, y, cfg.w, cfg.h, .3);
    if (s !== 3) fill(x + cfg.w / 2 - 1, y, 2, cfg.h, .48); else for (let k = 0; k < 4; k++) fill(x + k * 16, y, 2, cfg.h, .48);
    if (s === 3){ fill(0, r * 64 + 10, S, 2, .64); fill(0, r * 64 + 52, S, 2, .64); }
    if (s === 1 || s === 2) fill(x - 3, y + cfg.h, cfg.w + 6, 3, .76);
    c.fillStyle = 'rgb(0,120,130)'; c.fillRect(x - 2, y - 2, cfg.w + 4, cfg.h + 4); c.fillStyle = 'rgb(0,16,120)'; c.fillRect(x, y, cfg.w, cfg.h);
    c.fillStyle = 'rgb(0,120,130)'; if (s !== 3) c.fillRect(x + cfg.w / 2 - 1, y, 2, cfg.h); else for (let k = 0; k < 4; k++) c.fillRect(x + k * 16, y, 2, cfg.h);
  }
  if (s === 4) for (let k = 0; k < 8; k++){ const x = k * 64 + 10; fill(x, 360, 44, 16, .35); c.fillStyle = 'rgb(0,20,110)'; c.fillRect(x, 360, 44, 16); if (k % 2 === 0) for (let y = 440; y < 512; y += 6) fill(x - 4, y, 52, 2, .5); }
  const nc = document.createElement('canvas'); nc.width = nc.height = S; const nx = nc.getContext('2d'), id = nx.createImageData(S, S), D = id.data, K = 6.5;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++){
    const l = H[y * S + ((x + S - 1) % S)], r = H[y * S + ((x + 1) % S)], u = H[((y + S - 1) % S) * S + x], d = H[((y + 1) % S) * S + x];
    let a = -(r - l) * .5 * K, b = (d - u) * .5 * K, z = 1; const L = Math.hypot(a, b, z); a /= L; b /= L; z /= L;
    const o = (y * S + x) * 4; D[o] = (a * .5 + .5) * 255; D[o + 1] = (b * .5 + .5) * 255; D[o + 2] = (z * .5 + .5) * 255; D[o + 3] = 255; }
  nx.putImageData(id, 0, 0);
  const mk = cv => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t; };
  m.normalMap = mk(nc); m.normalScale.set(1, 1); const orm = mk(rc); m.roughnessMap = orm; m.metalnessMap = orm; m.roughness = 1; m.metalness = 1; m.envMapIntensity = 1.05; m.needsUpdate = true;
  return m;
}

// ---------- 나무 ----------
const QWIND = { value: 0 };
function qN3(x, y, z){ return Math.sin(x * 1.7 + y * 2.3) * Math.sin(y * 1.9 - z * 2.1) * Math.sin(z * 1.3 + x * 2.7); }
// 잎 덩어리: 울퉁불퉁한 구, 아래·안쪽은 어둡게, 위는 밝게
function qBlob(g, cx, cy, cz, r, sy, cA, cB, seed, crown, ws = 8, hs = 6){
  const sg = new THREE.SphereGeometry(1, ws, hs), p = sg.attributes.position;
  for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + .2 * qN3(x * 2.2 + seed, y * 2.2, z * 2.2 - seed) + .09 * qN3(x * 5 + seed, y * 5, z * 5);
    p.setXYZ(i, x * r * n, y * r * sy * n, z * r * n); }
  sg.computeVertexNormals();
  const base = g.count; g.add(sg, M4(cx, cy, cz), cA);
  const mix = .5 + .5 * Math.sin(seed * 3.7);
  for (let k = base; k < g.count; k++){ const X = g.p[k * 3], Y = g.p[k * 3 + 1], Z = g.p[k * 3 + 2], ny = g.n[k * 3 + 1];
    const dIn = Math.hypot(X - crown[0], (Y - crown[1]) * 1.2, Z - crown[2]) / crown[3], up = clamp((Y - (crown[1] - crown[3])) / (crown[3] * 2), 0, 1);
    const sh = clamp(.42 + .5 * dIn * dIn + .28 * Math.max(0, ny) + .22 * up, .35, 1.25), t = clamp(mix * .6 + (ny * .5 + .5) * .4, 0, 1);
    g.c[k * 3] = lerp(cA.r, cB.r, t) * sh; g.c[k * 3 + 1] = lerp(cA.g, cB.g, t) * sh; g.c[k * 3 + 2] = lerp(cA.b, cB.b, t) * sh; }
}
function qShadeTrunk(g, base, c0){ for (let k = base; k < g.count; k++){ const y = g.p[k * 3 + 1], sh = .55 + .45 * clamp(y / 3, 0, 1); g.c[k * 3] = c0.r * sh; g.c[k * 3 + 1] = c0.g * sh; g.c[k * 3 + 2] = c0.b * sh; } }
const QT_LEAF = [col(0x2f6b2c), col(0x6a9a3a)], QT_BARK = col(0x5a3f2a);
function qTreeGeo(lo){
  const g = new GeoBuilder(), bark = QT_BARK, [cA, cB] = QT_LEAF, crown = [0, 4.05, 0, 2.1];
  let b = g.count; g.add(new THREE.CylinderGeometry(.12, .23, 3.1, lo ? 6 : 8, 1, true), M4(0, 1.55, 0), bark);
  if (!lo) for (const [a, l, t] of [[.4, 1.5, .7], [2.5, 1.3, .8], [4.4, 1.4, .65]]) g.add(new THREE.CylinderGeometry(.05, .09, l, 5, 1, true), M4(Math.cos(a) * .45, 2.85 + l * .2, Math.sin(a) * .45, Math.sin(a) * t, 0, -Math.cos(a) * t), bark);
  qShadeTrunk(g, b, bark);
  const blobs = lo ? [[0, 4.05, 0, 2.05, .82]] : [[0, 4.05, 0, 1.55, .88], [1.05, 3.7, .3, 1.05, .9], [-.95, 3.6, -.45, 1.08, .9], [.25, 3.5, 1.05, 1.0, .9], [-.35, 3.85, -1.05, .95, .9], [.3, 4.85, -.1, 1.05, .85]];
  for (const [x, y, z, r, sy] of blobs) qBlob(g, x, y, z, r, sy, cA, cB, x * 3.1 + z * 1.7 + y, crown, lo ? 7 : 8, lo ? 5 : 6);
  return g.build();
}
function qConiferGeo(lo){
  const g = new GeoBuilder(), bark = col(0x4d3522), cA = col(0x1f4f2b), cB = col(0x3f7a3f), seg = lo ? 8 : 12;
  let b = g.count; g.add(new THREE.CylinderGeometry(.1, .19, 2.2, 6, 1, true), M4(0, 1.1, 0), bark); qShadeTrunk(g, b, bark);
  const tiers = lo ? [[2.2, 1.8, 2.6], [3.9, 1.3, 2.2], [5.4, .75, 1.8]] : [[1.75, 1.85, 1.7], [2.75, 1.55, 1.6], [3.7, 1.25, 1.45], [4.6, .95, 1.3], [5.4, .65, 1.1], [6.05, .38, .9]];
  tiers.forEach(([y, r, h], ti) => {
    const cg = new THREE.ConeGeometry(r, h, seg, 1), p = cg.attributes.position;
    for (let i = 0; i < p.count; i++){ const x = p.getX(i), yy = p.getY(i), z = p.getZ(i), rr = Math.hypot(x, z); if (rr < 1e-4) continue;
      const a = Math.atan2(z, x), jag = yy < 0 ? (Math.round(a / (Math.PI * 2 / seg) * 2) % 2 ? .8 : 1.12) : 1, droop = yy < 0 && jag > 1 ? -.12 : 0, k = jag * (1 + .06 * Math.sin(a * 3 + ti));
      p.setXYZ(i, x * k, yy + droop, z * k); }
    cg.computeVertexNormals();
    const base = g.count; g.add(cg, M4(0, y, 0, 0, ti * .37, 0), cA);
    for (let k = base; k < g.count; k++){ const yy = g.p[k * 3 + 1], ny = g.n[k * 3 + 1], rr = Math.hypot(g.p[k * 3], g.p[k * 3 + 2]) / r, t = clamp(rr * .7 + (yy - y + h / 2) / h * .3, 0, 1), sh = clamp(.55 + .45 * rr + .25 * Math.max(0, ny), .4, 1.2);
      g.c[k * 3] = lerp(cA.r, cB.r, t) * sh; g.c[k * 3 + 1] = lerp(cA.g, cB.g, t) * sh; g.c[k * 3 + 2] = lerp(cA.b, cB.b, t) * sh; }
  });
  return g.build();
}
function qBushGeo(lo){
  const g = new GeoBuilder(), cA = col(0x2e6a2b), cB = col(0x5f9338), crown = [0, .55, 0, 1];
  for (const [x, y, z, r] of (lo ? [[0, .55, 0, .85]] : [[0, .6, 0, .75], [.5, .45, .2, .55], [-.45, .45, -.2, .58]])) qBlob(g, x, y, z, r, .82, cA, cB, x * 5 + z * 3, crown, lo ? 6 : 7, lo ? 4 : 5);
  return g.build();
}
// 나무 묶음: 160m 칸마다 가까운 칸은 자세한 나무(그림자 있음), 먼 칸은 단순한 나무(그림자 없음)
const QTREES = [];
let QTG = null, QTM = null;
function qPlant(ch, list, kind, f){
  if (!list.length) return;
  if (!QTG){ QTG = [[qTreeGeo(false), qTreeGeo(true)], [qConiferGeo(false), qConiferGeo(true)], [qBushGeo(false), qBushGeo(true)]]; QTM = qTreeMat(); }
  const T = 160, tiles = new Map();
  for (const it of list){ const k = Math.floor(it[0] / T) + ',' + Math.floor(it[1] / T); let a = tiles.get(k); if (!a){ a = []; tiles.set(k, a); } a.push(it); }
  for (const arr of tiles.values()){
    const mk = (geo, cast) => { const im = new THREE.InstancedMesh(geo, QTM, arr.length); arr.forEach((it, i) => im.setMatrixAt(i, f(it))); im.computeBoundingSphere(); im.castShadow = cast; im.receiveShadow = true; ch.group.add(im); return im; };
    const hi = mk(QTG[kind][0], kind !== 2), lo = mk(QTG[kind][1], false);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const it of arr){ x0 = Math.min(x0, it[0]); x1 = Math.max(x1, it[0]); z0 = Math.min(z0, it[1]); z1 = Math.max(z1, it[1]); }
    hi.visible = false; QTREES.push({ hi, lo, x0, x1, z0, z1, ch });
  }
}
function qTreeLOD(){
  const cx = camera.position.x, cz = camera.position.z, R = LOW ? 85 : 120;
  for (const t of QTREES){ if (!t.ch.group.visible) continue; const dx = Math.max(t.x0 - cx, 0, cx - t.x1), dz = Math.max(t.z0 - cz, 0, cz - t.z1), near = dx * dx + dz * dz < R * R; t.hi.visible = near; t.lo.visible = !near; }
}
const updateChunksQ0 = updateChunks;
updateChunks = function(force){ const before = chunkT; updateChunksQ0(force); if (force || before <= 1) qTreeLOD(); };
function qTreeMat(){
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, metalness: 0 });
  m.onBeforeCompile = sh => { sh.uniforms.uTime = QWIND;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 qO = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      #else
        vec3 qO = vec3(0.0);
      #endif
      float qH = max(0.0, position.y - 2.0), qP = uTime * 1.5 + qO.x * .07 + qO.z * .05;
      transformed.x += (sin(qP) * .022 + sin(qP * 2.9 + position.y * 1.3) * .007) * qH;
      transformed.z += (cos(qP * .83) * .016 + cos(qP * 3.3 + position.x) * .006) * qH;`); };
  m.customProgramCacheKey = () => 'qtree';
  return m;
}
const renderQ1 = render;
render = function(){ QWIND.value = performance.now() / 1000 * (1 + (ENV.raining ? .6 : 0)); renderQ1(); };
