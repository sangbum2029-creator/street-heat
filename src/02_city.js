// =================== 도시 생성 (16×16, 구역·청크) ===================
const N = 16, CELL = 80, HR = 8, SWK = 4;          // 블록 수, 블록+도로 간격, 도로 반폭, 인도 폭
const RC = [];                                     // 도로 중심선 좌표
for (let i = 0; i <= N; i++) RC.push((i - N / 2) * CELL);
const EDGE = RC[N] + HR, LIMIT = EDGE + 6;          // 섬 가장자리, 이동 한계
const LANE = 3.6;
const blocks = [];                                 // {bi,bj,x0,x1,z0,z1,type,bld:[]}
const BLD = [];                                    // 건물 AABB
const PARKS = new Set(['7,7', '8,7', '7,8', '8,8', '3,3', '12,3', '3,11', '12,10', '10,4', '5,13']);
const GANG = new Set(['11,13', '12,13', '11,12']);
const HOSP = '6,6', GARAGE = '4,2';
const PORT = new Set(); for (let i = 10; i < 16; i++) PORT.add(i + ',15'); for (let i = 12; i < 16; i++) PORT.add(i + ',14');
const BEACH_X1 = 0, BEACH_W = 30, BEACH_D = 46;   // 남서쪽 해변: x < 0, z = EDGE ~ EDGE+46
const blockAt = (bi, bj) => (bi >= 0 && bj >= 0 && bi < N && bj < N) ? blocks[bi * N + bj] : null;
const bIndex = v => Math.floor((v - RC[0]) / CELL);

// ---------- 청크: 멀리 있는 구역은 통째로 숨김 ----------
const CHB = 4, NCH = Math.ceil(N / CHB), chunks = [];
for (let i = 0; i < NCH; i++) for (let j = 0; j < NCH; j++){
  const x0 = RC[i * CHB], x1 = RC[Math.min(N, (i + 1) * CHB)], z0 = RC[j * CHB], z1 = RC[Math.min(N, (j + 1) * CHB)];
  chunks.push({ x0: x0 - 10, x1: x1 + 10, z0: z0 - 10, z1: z1 + 10, group: new THREE.Group(),
    fac: [0, 1, 2, 3, 4, 5].map(() => new GeoBuilder()), det: new GeoBuilder(), walk: new GeoBuilder(), grass: new GeoBuilder(), shop: new GeoBuilder(), ao: new GeoBuilder(), marks: new GeoBuilder(), props: new GeoBuilder(),
    lamps: [], trees: [], conifers: [], bushes: [] });
}
const chunkAt = (x, z) => chunks[clamp(Math.floor((x - RC[0]) / (CELL * CHB)), 0, NCH - 1) * NCH + clamp(Math.floor((z - RC[0]) / (CELL * CHB)), 0, NCH - 1)];
// ---------- 도시 격자 객체 (하버시티 = GA, 노스밸리 = GB) ----------
const GA = { id: 0, name: '하버시티', N, RX: RC, RZ: RC, cx: 0, cz: 0, x0: RC[0] - HR, x1: RC[N] + HR, z0: RC[0] - HR, z1: RC[N] + HR, blockAt, bix: bIndex, biz: bIndex, chunkAt, gw: { i: N / 2, j: 0, out: 3, inn: 1, s: 1 } };
const GRIDS = [GA];
function gridAt(x, z, m = 0){ for (const g of GRIDS) if (x > g.x0 - m && x < g.x1 + m && z > g.z0 - m && z < g.z1 + m) return g; return null; }
let chunkT = 0, chunkHot = 0;
// 곧 보일 구역의 모양은 한 프레임에 하나씩 미리 만들어, 새 동네에 들어설 때 끊기지 않게 한다
const AHEAD = [], gbLazy = g => { const d = Object.getOwnPropertyDescriptor(g, 'attributes'); return !!(d && d.get); };
function aheadPush(grp){ if (grp.userData.made) return; grp.userData.made = true; grp.traverse(o => { if (o.geometry && gbLazy(o.geometry)) AHEAD.push(o.geometry); }); }
// 순간 이동한 뒤에는 카메라가 따라올 때까지 몇 프레임 동안 매번 다시 본다
function updateChunks(force){
  if (AHEAD.length) AHEAD.pop().attributes;
  if (force) chunkHot = 4; chunkT -= 1; if (chunkT > 0 && !force) return; chunkT = chunkHot-- > 0 ? 1 : 12;
  const cx = camera.position.x, cz = camera.position.z, far = (scene.fog ? scene.fog.far : 450) + 10;
  for (const c of chunks){ const dx = Math.max(c.x0 - cx, 0, cx - c.x1), dz = Math.max(c.z0 - cz, 0, cz - c.z1); const d = Math.hypot(dx, dz); c.group.visible = d < far; if (d < far + 150) aheadPush(c.group); }
}

// ---------- 텍스처 ----------
function canvasTex(w, h, draw, repeat = true, srgb = true){
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function noiseFill(g, w, h, base, n, a){ g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++){ const v = Math.random(); g.fillStyle = `rgba(${v < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3); } }
const TEX = {};
function makeGroundTextures(){
  TEX.walk = canvasTex(128, 128, (g, w, h) => { noiseFill(g, w, h, '#b3ada4', 900, .06); g.strokeStyle = 'rgba(70,64,58,.35)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++){ g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } });
  TEX.grass = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#5f9443'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++){ const v = Math.random(); g.fillStyle = v < .4 ? 'rgba(40,80,30,.35)' : v < .8 ? 'rgba(120,170,70,.3)' : 'rgba(170,160,90,.25)'; g.fillRect(Math.random() * w, Math.random() * h, 1, 2 + Math.random() * 3); } });
  TEX.house = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#f2efe8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 2);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++){ const x = c * 128 + 40, y = r * 128 + 34;
      g.fillStyle = '#5a3d2b'; g.fillRect(x - 14, y - 4, 10, 62); g.fillRect(x + 52, y - 4, 10, 62);
      g.fillStyle = '#ffffff'; g.fillRect(x - 4, y - 4, 56, 62); g.fillStyle = '#3b4b5a'; g.fillRect(x, y, 48, 54); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y, 48, 14);
      g.fillStyle = '#ffffff'; g.fillRect(x + 22, y, 4, 54); g.fillRect(x, y + 25, 48, 4); }
  });
  TEX.houseE = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) if (Math.random() < .5){ g.fillStyle = '#ffcf8a'; g.fillRect(c * 128 + 40, r * 128 + 34, 48, 54); } });
  TEX.ao = canvasTex(8, 64, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, false, false);
}

// ---------- 지오메트리 도우미 ----------
function pushQuad(b, p0, p1, p2, p3, n, u0, v0, u1, v1, c){
  b.need(4, 6); const a = b.count, P = b.p, N = b.n, C = b.c, U = b.uv, I = b.idx, x = n[0] * 127, y = n[1] * 127, z = n[2] * 127, r = c.r * 255 + .5, g = c.g * 255 + .5, l = c.b * 255 + .5; let k = a * 3, w = a * 4, t = a * 2, o = b.ni;
  for (let i = 0; i < 4; i++, k += 3, w += 4){ const q = i === 0 ? p0 : i === 1 ? p1 : i === 2 ? p2 : p3; P[k] = q[0]; P[k + 1] = q[1]; P[k + 2] = q[2]; N[w] = x; N[w + 1] = y; N[w + 2] = z; C[w] = r; C[w + 1] = g; C[w + 2] = l; C[w + 3] = 255; }
  U[t] = u0; U[t + 1] = v0; U[t + 2] = u1; U[t + 3] = v0; U[t + 4] = u1; U[t + 5] = v1; U[t + 6] = u0; U[t + 7] = v1;
  I[o] = a; I[o + 1] = a + 1; I[o + 2] = a + 2; I[o + 3] = a; I[o + 4] = a + 2; I[o + 5] = a + 3; b.count += 4; b.ni += 6;
}
function pushTri(b, p0, p1, p2, n, c){ const a = b.vert(p0[0], p0[1], p0[2], n[0], n[1], n[2], c); b.vert(p1[0], p1[1], p1[2], n[0], n[1], n[2], c); b.vert(p2[0], p2[1], p2[2], n[0], n[1], n[2], c); b.tri(a, a + 1, a + 2); }
const TEXW = 32, TEXH = 28, WHITE = col(0xffffff);
// 상가 벽: 벽 길이에 맞춰 가게 수를 정해 간판이 잘리지 않게 한다 (가게 하나가 4m쯤)
function shopWalls(b, x0, x1, z0, z1, h, k){
  const W = x1 - x0, D = z1 - z0, n = L => Math.max(1, Math.round(L / 4)) / 8, u = i => ((k + i * 3) % 8) / 8, v = i => (k * 5 + i) & 1 ? .5015 : .0015, t = i => v(i) + .497, c = WHITE;
  pushQuad(b, [x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1], [0, 0, 1], u(0), v(0), u(0) + n(W), t(0), c); pushQuad(b, [x1, 0, z0], [x0, 0, z0], [x0, h, z0], [x1, h, z0], [0, 0, -1], u(1), v(1), u(1) + n(W), t(1), c);
  pushQuad(b, [x1, 0, z1], [x1, 0, z0], [x1, h, z0], [x1, h, z1], [1, 0, 0], u(2), v(2), u(2) + n(D), t(2), c); pushQuad(b, [x0, 0, z0], [x0, 0, z1], [x0, h, z1], [x0, h, z0], [-1, 0, 0], u(3), v(3), u(3) + n(D), t(3), c);
}
function boxWalls(b, x0, x1, z0, z1, y0, h, c, uo = 0, tw = TEXW, th = TEXH){
  const W = x1 - x0, D = z1 - z0, v0 = y0 / th, v1 = (y0 + h) / th, y1 = y0 + h;
  pushQuad(b, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], uo, v0, uo + W / tw, v1, c);
  pushQuad(b, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], uo, v0, uo + W / tw, v1, c);
  pushQuad(b, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], uo, v0, uo + D / tw, v1, c);
  pushQuad(b, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], uo, v0, uo + D / tw, v1, c);
}
function boxTop(b, x0, x1, z0, z1, y, c, s = 0){ if (s) pushQuad(b, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], x0 / s, -z1 / s, x1 / s, -z0 / s, c); else pushQuad(b, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], 0, 0, 1, 1, c); }
function solidBox(b, x0, x1, z0, z1, y0, y1, c){ boxWalls(b, x0, x1, z0, z1, y0, y1 - y0, c); boxTop(b, x0, x1, z0, z1, y1, c); }
// 건물 밑 그늘 띠
function aoRing(b, x0, x1, z0, z1, y, w = 1.7){
  const c = WHITE;
  pushQuad(b, [x0 - w, y, z1 + w], [x1 + w, y, z1 + w], [x1, y, z1], [x0, y, z1], [0, 1, 0], 0, 1, 1, 0, c);
  pushQuad(b, [x1 + w, y, z0 - w], [x0 - w, y, z0 - w], [x0, y, z0], [x1, y, z0], [0, 1, 0], 0, 1, 1, 0, c);
  pushQuad(b, [x1 + w, y, z1 + w], [x1 + w, y, z0 - w], [x1, y, z0], [x1, y, z1], [0, 1, 0], 0, 1, 1, 0, c);
  pushQuad(b, [x0 - w, y, z0 - w], [x0 - w, y, z1 + w], [x0, y, z1], [x0, y, z0], [0, 1, 0], 0, 1, 1, 0, c);
}
function facadeTex(style){
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const ec = document.createElement('canvas'); ec.width = ec.height = S;
  const g = cv.getContext('2d'), e = ec.getContext('2d');
  e.fillStyle = '#000'; e.fillRect(0, 0, S, S);
  const cfg = [
    { wall: '#24303d', win: ['#6f8fb2', '#9db9d6', '#58789c'], w: 58, h: 50, lit: .22 },
    { wall: '#cbbda6', win: ['#3b4552', '#4a5563', '#323b47'], w: 34, h: 30, lit: .33 },
    { wall: '#8b4a37', win: ['#2c333e', '#363e4a', '#262c35'], w: 30, h: 38, lit: .3 },
    { wall: '#d6d2ca', win: ['#3f5262', '#4c6172', '#34444f'], w: 64, h: 26, lit: .2 },
  ][style] || {};
  if (style === 4){
    g.fillStyle = '#8d959c'; g.fillRect(0, 0, S, S);
    for (let x = 0; x < S; x += 8){ g.fillStyle = x % 16 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.08)'; g.fillRect(x, 0, 3, S); }
    for (let c = 0; c < 8; c++){ const x = c * 64 + 10;
      g.fillStyle = '#3a4048'; g.fillRect(x, 360, 44, 16); if (srnd() < .4){ e.fillStyle = '#ffc77a'; e.fillRect(x, 360, 44, 16); }
      if (c % 2 === 0){ g.fillStyle = '#5d646c'; g.fillRect(x - 4, 438, 52, 74); g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 440; y < 512; y += 6) g.fillRect(x - 4, y, 52, 2); g.fillStyle = '#d9b310'; g.fillRect(x - 6, 434, 56, 4); } }
    const mk4 = c => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    return { map: mk4(cv), emi: mk4(ec) };
  }
  g.fillStyle = cfg.wall; g.fillRect(0, 0, S, S);
  const qr = mulberry(31 + style * 7);
  for (let i = 0; i < 2600; i++){ g.fillStyle = `rgba(${qr() < .5 ? '0,0,0' : '255,255,255'},${.02 + qr() * .04})`; g.fillRect(qr() * S, qr() * S, 1 + qr() * 3, 1 + qr() * 3); }
  if (style === 3) for (let r = 0; r < 8; r++){ const y = r * 64; g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, y + 10, S, 2); g.fillRect(0, y + 52, S, 2); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, y + 4, S, 2); }
  if (style === 2){ for (let y = 0; y < S; y += 6) for (let x = (y / 6 % 2) * 7; x < S; x += 14){ g.fillStyle = `rgba(${srnd() < .5 ? '60,20,10' : '255,200,170'},${SR(.03, .1)})`; g.fillRect(x, y, 13, 5); } }
  if (style === 1){ g.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < 8; y++) g.fillRect(0, y * 64 + 58, S, 6); }
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++){
    const x = c * 64 + (64 - cfg.w) / 2, y = r * 64 + (64 - cfg.h) / 2;
    const lit = srnd() < cfg.lit;
    const grd = g.createLinearGradient(x, y, x, y + cfg.h);
    const base = spick(cfg.win); grd.addColorStop(0, base); grd.addColorStop(1, style === 0 ? '#c8d8e6' : '#1d222a');
    if (lit) srnd();
    g.fillStyle = grd; g.fillRect(x, y, cfg.w, cfg.h);
    const bl = qr(); if (style !== 0 && bl < .38){ const bh = cfg.h * (.25 + qr() * .55); g.fillStyle = bl < .2 ? 'rgba(226,219,204,.78)' : 'rgba(200,206,212,.6)'; g.fillRect(x, y, cfg.w, bh); g.fillStyle = 'rgba(0,0,0,.12)'; for (let yy = y + 3; yy < y + bh; yy += 3) g.fillRect(x, yy, cfg.w, 1); }
    if (lit && style !== 0){ g.fillStyle = 'rgba(150,120,90,.18)'; g.fillRect(x, y + cfg.h * .55, cfg.w, cfg.h * .45); }
    g.fillStyle = style === 0 ? 'rgba(10,14,20,.55)' : 'rgba(0,0,0,.35)';
    if (style !== 3) g.fillRect(x + cfg.w / 2 - 1, y, 2, cfg.h);
    if (style === 3){ g.fillStyle = 'rgba(30,36,42,.75)'; for (let k = 0; k < 4; k++) g.fillRect(x + k * 16, y, 2, cfg.h); g.fillRect(x, y + cfg.h * .3, cfg.w, 1); }
    if (style === 0){ g.fillStyle = 'rgba(10,14,20,.5)'; g.fillRect(x, y + cfg.h * .62, cfg.w, 2); }
    if (style === 1 || style === 2){ g.fillStyle = 'rgba(245,240,230,.55)'; g.fillRect(x - 1, y - 1, cfg.w + 2, 1.5); g.fillRect(x - 1, y - 1, 1.5, cfg.h + 2); g.fillRect(x + cfg.w - .5, y - 1, 1.5, cfg.h + 2); }
    if (style === 1 || style === 2){ g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - 2, y + cfg.h, cfg.w + 4, 3); }
    if (lit){ e.fillStyle = srnd() < .8 ? '#ffc77a' : '#bfe0ff'; e.fillRect(x, y, cfg.w, cfg.h); }
  }
  const mk = c => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  return { map: mk(cv), emi: mk(ec) };
}

const cityMeshes = [], CITY = {};
const ROOF_C = [0xa5452b, 0x4a5058, 0x5b3b2a, 0x3f6b6b, 0x7a4a3a].map(col), HOUSE_C = [0xf3e3c3, 0xdde8ef, 0xf1d6d6, 0xe3efd9, 0xf7f2e6, 0xe8dccf, 0xcfd8e6].map(col);
function buildBlockGeo(blk, ch, dc, Cc, awn){
  const { x0, x1, z0, z1, type } = blk, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    boxWalls(ch.det, x0, x1, z0, z1, 0, .15, Cc.curb);
  const lx0 = x0 + SWK + 1, lx1 = x1 - SWK - 1, lz0 = z0 + SWK + 1, lz1 = z1 - SWK - 1;
  if (type === 'park'){ boxTop(ch.walk, x0, x1, z0, z0 + SWK, .15, WHITE, 2); boxTop(ch.walk, x0, x1, z1 - SWK, z1, .15, WHITE, 2); boxTop(ch.walk, x0, x0 + SWK, z0 + SWK, z1 - SWK, .15, WHITE, 2); boxTop(ch.walk, x1 - SWK, x1, z0 + SWK, z1 - SWK, .15, WHITE, 2);
    boxTop(ch.grass, x0 + SWK, x1 - SWK, z0 + SWK, z1 - SWK, .17, WHITE, 4);
    boxTop(ch.walk, cx - 1.5, cx + 1.5, z0 + SWK, z1 - SWK, .18, WHITE, 2); boxTop(ch.walk, x0 + SWK, x1 - SWK, cz - 1.5, cz + 1.5, .181, WHITE, 2);
    for (let k = 0; k < 16; k++){ const tx = SR(x0 + 7, x1 - 7), tz = SR(z0 + 7, z1 - 7); if (Math.abs(tx - cx) < 3 || Math.abs(tz - cz) < 3){ parkMore(blk, ch); return; } (srnd() < .35 ? ch.conifers : ch.trees).push([tx, tz, SR(.85, 1.35)]); }
    for (let k = 0; k < 10; k++) ch.bushes.push([SR(x0 + 6, x1 - 6), SR(z0 + 6, z1 - 6), SR(.6, 1.1)]);
    parkMore(blk, ch); return; }
  if (type === 'sub'){ boxTop(ch.walk, x0, x1, z0, z0 + SWK, .15, WHITE, 2); boxTop(ch.walk, x0, x1, z1 - SWK, z1, .15, WHITE, 2); boxTop(ch.walk, x0, x0 + SWK, z0 + SWK, z1 - SWK, .15, WHITE, 2); boxTop(ch.walk, x1 - SWK, x1, z0 + SWK, z1 - SWK, .15, WHITE, 2);
    buildSuburbBlock(blk, ch, x0 + SWK, x1 - SWK, z0 + SWK, z1 - SWK); return; }
  boxTop(ch.walk, x0, x1, z0, z1, .15, WHITE, 2);
  if (type === 'port'){ buildPortBlock(blk, ch.fac[4], ch.det, lx0, lx1, lz0, lz1, Cc, ch); return; }
  if (type === 'construct'){ buildConstruct(blk, ch, lx0, lx1, lz0, lz1, Cc); return; }
  const lots = [], rr = srnd();
  if (type === 'tower') lots.push([lx0 + 6, lx1 - 6, lz0 + 6, lz1 - 6]);
  else if (type === 'hosp' || type === 'garage') lots.push([lx0 + 4, lx1 - 4, lz0 + 4, lz1 - 4]);
  else if (dc < .45 && rr < .5) lots.push([lx0 + 3, lx1 - 3, lz0 + 3, lz1 - 3]);
  else if (rr < .75){ const m = SR(.4, .6), gap = 2.5; if (srnd() < .5){ const xm = lerp(lx0, lx1, m); lots.push([lx0, xm - gap, lz0, lz1], [xm + gap, lx1, lz0, lz1]); } else { const zm = lerp(lz0, lz1, m); lots.push([lx0, lx1, lz0, zm - gap], [lx0, lx1, zm + gap, lz1]); } }
  else { const xm = lerp(lx0, lx1, SR(.4, .6)), zm = lerp(lz0, lz1, SR(.4, .6)), g = 2.5; lots.push([lx0, xm - g, lz0, zm - g], [xm + g, lx1, lz0, zm - g], [lx0, xm - g, zm + g, lz1], [xm + g, lx1, zm + g, lz1]); }
  for (const [ax0, ax1, az0, az1] of lots){
    let h = SR(10, 22) + Math.max(0, 1 - dc * 1.5) * SR(20, 95);
    let style = dc < .5 ? (srnd() < .6 ? 0 : 3) : spick([1, 1, 2, 2, 3]);
    if (blk.g.modern && type === 'city'){ h += Math.max(0, 1 - dc * 1.3) * SR(15, 70); if (dc < .75) style = srnd() < .65 ? 0 : 3; } if (type === 'tower'){ h = 168; style = 0; }
    if (type === 'hosp'){ h = 26; style = 3; } if (type === 'garage'){ h = 9; style = 1; } if (type === 'gang'){ h = SR(9, 18); style = spick([1, 2]); }
    if (blk.g.old && type === 'city'){ style = srnd() < .55 ? 2 : 1; h = Math.min(h, 12 + srnd() * 16); }
    h = Math.max(7, Math.round(h / 3.5) * 3.5);
    const ins = SR(0, 1.5), bx0 = ax0 + ins, bx1 = ax1 - ins, bz0 = az0 + ins, bz1 = az1 - ins;
    const shopFloor = type === 'city' && h < 90 && srnd() < .8;
    const kk = blk.g.abroad || 'home', tint = facTint(kk, style, bx0, bz0);
    if (shopFloor){ shopWalls(ch.shop, bx0, bx1, bz0, bz1, 4.2, Math.floor(srnd() * 8)); facWalls(ch.fac[style], bx0, bx1, bz0, bz1, 4.2, h - 4.2, tint, srnd(), 1); }
    else facWalls(ch.fac[style], bx0, bx1, bz0, bz1, 0, h, tint, srnd());
    facDress(ch, blk, kk, style, bx0, bx1, bz0, bz1, h, shopFloor, tint);
    aoRing(ch.ao, bx0, bx1, bz0, bz1, .165);
    boxTop(ch.det, bx0, bx1, bz0, bz1, h, srnd() < .5 ? Cc.roof : Cc.roof2);
    const pp = .6;
    solidBox(ch.det, bx0, bx1, bz0, bz0 + .3, h, h + pp, Cc.wall); solidBox(ch.det, bx0, bx1, bz1 - .3, bz1, h, h + pp, Cc.wall);
    solidBox(ch.det, bx0, bx0 + .3, bz0, bz1, h, h + pp, Cc.wall); solidBox(ch.det, bx1 - .3, bx1, bz0, bz1, h, h + pp, Cc.wall);
    { const old = style === 1 || style === 2, cc = style === 2 ? (Cc.stone || Cc.wall) : style === 1 ? (Cc.stone2 || Cc.wall) : (Cc.metal || Cc.roof2), e = old ? .32 : .14; solidBox(ch.det, bx0 - e, bx1 + e, bz0 - e, bz1 + e, h - (old ? .75 : .32), h + (old ? -.2 : .04), cc);
      if (old && h > 14) solidBox(ch.det, bx0 - .12, bx1 + .12, bz0 - .12, bz1 + .12, (shopFloor ? 4.2 : 3.5) - .25, shopFloor ? 4.2 : 3.5, cc);
      if (!shopFloor) solidBox(ch.det, bx0 - .1, bx1 + .1, bz0 - .1, bz1 + .1, .15, .85, Cc.curb); }
    const sub = [];   // 옥상 위에 놓인 것 (올라가면 부딪히고, 뒤에 숨을 수 있다)
    for (let k = 0, n = 1 + Math.floor(srnd() * 3); k < n; k++){ const qx = SR(bx0 + 3, bx1 - 3), qz = SR(bz0 + 3, bz1 - 3), s = SR(1.2, 2.6), qh = h + SR(1, 2.2); solidBox(ch.det, qx - s, qx + s, qz - s * .7, qz + s * .7, h, qh, Cc.wall); sub.push({ x0: qx - s, x1: qx + s, z0: qz - s * .7, z1: qz + s * .7, h: qh, flat: true }); }
    if (srnd() < .45 && bx1 - bx0 > 10){ const tx = SR(bx0 + 3, bx1 - 3), tz = SR(bz0 + 3, bz1 - 3); ch.det.add(cylG(1.4, 1.4, 2.6, 10), M4(tx, h + 3.4, tz), col(0x7a5a3a)); sub.push({ x0: tx - 1.2, x1: tx + 1.2, z0: tz - 1.2, z1: tz + 1.2, h: h + 4.7, flat: true });
      ch.det.add(coneG(1.5, .7, 10), M4(tx, h + 5.05, tz), col(0x5a4030)); for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ch.det.add(boxG(.15, 2.1, .15), M4(tx + lx, h + 1.05, tz + lz), col(0x333333)); }
    if (h > 45 && (type === 'tower' || srnd() < .7)){ const sx = (bx1 - bx0) * SR(.18, .3), sz = (bz1 - bz0) * SR(.18, .3), h2 = type === 'tower' ? 16 : SR(6, 14); facWalls(ch.fac[style], bx0 + sx, bx1 - sx, bz0 + sz, bz1 - sz, h, h2, tint, srnd()); boxTop(ch.det, bx0 + sx, bx1 - sx, bz0 + sz, bz1 - sz, h + h2, Cc.roof2); sub.push({ x0: bx0 + sx, x1: bx1 - sx, z0: bz0 + sz, z1: bz1 - sz, h: h + h2, flat: true });
      if (type === 'tower') ch.det.add(cylG(.25, 1.1, 42, 8), M4((bx0 + bx1) / 2, h + h2 + 21, (bz0 + bz1) / 2), col(0xd5dade)); else if (srnd() < .5) ch.det.add(cylG(.12, .2, 12, 6), M4((bx0 + bx1) / 2, h + h2 + 6, (bz0 + bz1) / 2), col(0xbfc4c8)); }
    if (shopFloor){ const c = spick(awn), side = Math.floor(srnd() * 4), y = 4.0;
      if (side === 0) solidBox(ch.det, bx0 + 2, bx1 - 2, bz1, bz1 + 1.3, y, y + .2, c); else if (side === 1) solidBox(ch.det, bx0 + 2, bx1 - 2, bz0 - 1.3, bz0, y, y + .2, c);
      else if (side === 2) solidBox(ch.det, bx1, bx1 + 1.3, bz0 + 2, bz1 - 2, y, y + .2, c); else solidBox(ch.det, bx0 - 1.3, bx0, bz0 + 2, bz1 - 2, y, y + .2, c); }
    const B = { x0: bx0, x1: bx1, z0: bz0, z1: bz1, h, sub }; BLD.push(B); blk.bld.push(B);
  }
  
}
function buildCity(){
  makeGroundTextures();
  const det = new GeoBuilder(), Cc = { side: col(0xa9a39a), curb: col(0x8d877f), grass: col(0x5b8f3e), roof: col(0x77746f), roof2: col(0x5f5d5a), plaza: col(0xc9bfae), wall: col(0x9a958c), stone: col(0xcfc5b3), stone2: col(0xe0d6c4), metal: col(0x5d646b) };
  const awn = [0xd2452e, 0x2e7bd2, 0x2ea06a, 0xe0a020, 0x8e44ad, 0x1a1a1a].map(col);
  for (let bi = 0; bi < N; bi++) for (let bj = 0; bj < N; bj++){
    const x0 = RC[bi] + HR, x1 = RC[bi + 1] - HR, z0 = RC[bj] + HR, z1 = RC[bj + 1] - HR, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const key = bi + ',' + bj, r = Math.hypot(cx, cz);
    const type = PARKS.has(key) ? 'park' : GANG.has(key) ? 'gang' : key === HOSP ? 'hosp' : key === GARAGE ? 'garage' : PORT.has(key) ? 'port' : r > 430 ? 'sub' : 'city';
    const blk = { bi, bj, x0, x1, z0, z1, type, bld: [], g: GA }; blocks.push(blk);
    const ch = chunkAt(cx, cz); blk.ch = ch;
    buildBlockGeo(blk, ch, r / 470, Cc, awn);
  }
  buildRoadMarks();
  // 섬 가장자리 산책로·방파제·해변
  const E = EDGE, E2 = EDGE + 8;
  solidBox(det, -E2, -BR_HW, -E2, -E, -1.6, .15, Cc.side); solidBox(det, BR_HW, E2, -E2, -E, -1.6, .15, Cc.side); solidBox(det, BEACH_X1, E2, E, E2, -1.6, .15, Cc.side);
  solidBox(det, -E2, -E, -E, E, -1.6, .15, Cc.side); solidBox(det, E, E2, -E, E, -1.6, .15, Cc.side);
  solidBox(det, -E2, -BR_HW, -E2, -E2 + .25, .15, 1.1, Cc.curb); solidBox(det, BR_HW, E2, -E2, -E2 + .25, .15, 1.1, Cc.curb); solidBox(det, BEACH_X1, E2, E2 - .25, E2, .15, 1.1, Cc.curb);
  solidBox(det, -E2, -E2 + .25, -E2, E, .15, 1.1, Cc.curb); solidBox(det, E2 - .25, E2, -E2, E2, .15, 1.1, Cc.curb);
  buildBeach(det, E);
  buildWorld(det, Cc);
  for (const ch of chunks) for (const k of ['trees', 'conifers', 'bushes']) ch[k] = ch[k].filter(q => !nearRail(q[0], q[1], 8) && !(q[0] > 266 && q[0] < 394 && q[1] > -1220 && q[1] < -1148));   // 철길과 면허 시험장에는 나무를 심지 않는다
  streetDress();
  // 재질과 청크별 메시
  const fm = [{ roughness: .22, metalness: .55, envMapIntensity: 1.1 }, { roughness: .9 }, { roughness: .9 }, { roughness: .6, metalness: .1 }, { roughness: .55, metalness: .45 }];
  facSkip(); const port = (() => { const t = facadeTex(4); return qFacadePBR(new THREE.MeshStandardMaterial({ map: t.map, emissiveMap: t.emi, emissive: 0xffffff, emissiveIntensity: .55, vertexColors: true, ...fm[4] }), 4); })();
  const detMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 });
  const walkMat = new THREE.MeshStandardMaterial({ map: TEX.walk, roughness: .9 }), grassMat = new THREE.MeshStandardMaterial({ map: TEX.grass, roughness: 1 });
  const aoMat = new THREE.MeshBasicMaterial({ map: TEX.ao, color: 0x000000, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const marksMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 });
  CITY.walkMat = walkMat; CITY.marksMat = marksMat; CITY.detMat = detMat;
  for (const c of chunks){
    const add = (b, mat, cast, recv, emiss) => { if (!b.size) return; const m = new THREE.Mesh(b.build(), mat); m.castShadow = cast; m.receiveShadow = recv; c.group.add(m); if (emiss) cityMeshes.push(m); };
    const ck = c.k = (abroadAt((c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2) || { key: 'home' }).key;
    c.fac.forEach((b, s) => { if (!b.size) return; add(b, s === 4 ? port : facMat(ck, s), true, true, true); if (s !== 4) c.group.children[c.group.children.length - 1].onBeforeRender = () => facSee(ck + s); }); if (c.shop.size){ const p = c.shop.p, l = shopLangAt(p[0], p[2]), n = c.group.children.length; add(c.shop, shopMat(l), true, true, true); c.group.children[n].onBeforeRender = () => shopSee(l); }
    add(c.det, detMat, true, true); add(c.walk, walkMatK(ck), false, true); add(c.grass, grassMat, false, true); add(c.marks, marksMat, false, true);
    if (c.ao.size){ const m = new THREE.Mesh(c.ao.build(), aoMat); m.renderOrder = 1; c.group.add(m); }
    scene.add(c.group);
  }
  const dm = new THREE.Mesh(det.build(), detMat); dm.castShadow = dm.receiveShadow = true; scene.add(dm);
  // 아스팔트·바다·먼 산
  const at = asphaltTex([EDGE / 5, EDGE / 5]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(E * 2, E * 2), new THREE.MeshStandardMaterial({ map: at, roughness: .95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground); CITY.ground = ground;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(24000, 24000), new THREE.MeshStandardMaterial({ color: 0x1e5a74, roughness: .08, metalness: .2, envMapIntensity: 1.3 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, -1.2, -1400); scene.add(water); CITY.water = water;
  const hills = new GeoBuilder();
  addMountains(hills);
  CITY.hills = new THREE.Mesh(hills.build(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); scene.add(CITY.hills);
  buildProps();
  buildSigns();
  updateChunks(true);
}
function buildRoadMarks(g = GA){
  const Y = col(0xe8b923), Wt = col(0xe9e6de), RX = g.RX, RZ = g.RZ, n = g.N;
  for (let j = 0; j <= n; j++) for (let i = 0; i < n; i++){
    let a = RX[i] + HR, b = RX[i + 1] - HR, z = RZ[j], mk = g.chunkAt((a + b) / 2, z).marks;
    boxTop(mk, a + 4, b - 4, z - .3, z - .16, .025, Y); boxTop(mk, a + 4, b - 4, z + .16, z + .3, .025, Y);
    for (let k = 0; k < 14; k++){ const zz = z - 7 + k + .25; boxTop(mk, a + .6, a + 3.4, zz, zz + .5, .025, Wt); boxTop(mk, b - 3.4, b - .6, zz, zz + .5, .025, Wt); }
    const x = RX[j], za = RZ[i] + HR, zb = RZ[i + 1] - HR; mk = g.chunkAt(x, (za + zb) / 2).marks;
    boxTop(mk, x - .3, x - .16, za + 4, zb - 4, .026, Y); boxTop(mk, x + .16, x + .3, za + 4, zb - 4, .026, Y);
    for (let k = 0; k < 14; k++){ const xx = x - 7 + k + .25; boxTop(mk, xx, xx + .5, za + .6, za + 3.4, .026, Wt); boxTop(mk, xx, xx + .5, zb - 3.4, zb - .6, .026, Wt); }
  }
}
// ---------- 교외 주택가 블록 ----------
function buildSuburbBlock(blk, ch, ix0, ix1, iz0, iz1){
  const kk = blk.g.abroad || 'home', RFC = ROOF_K[kk], flat = FLAT_K.has(kk);
  boxTop(ch.grass, ix0, ix1, iz0, iz1, .17, WHITE, 4);
  const zm = (iz0 + iz1) / 2, fenceC = srnd() < .5 ? col(0xf2f0ea) : col(0x8a6a4a);
  for (const row of [0, 1]){
    const n = srnd() < .5 ? 2 : 3, w = (ix1 - ix0) / n;
    for (let k = 0; k < n; k++){
      const px0 = ix0 + k * w, px1 = px0 + w, pz0 = row ? zm : iz0, pz1 = row ? iz1 : zm;
      const hw = Math.min(w - 6, SR(9, 13)), hd = SR(8, 10.5), floors = srnd() < .45 ? 2 : 1, wallH = floors * 3.2 + .3;
      const hx0 = (px0 + px1) / 2 - hw / 2 + SR(-1, 1), hx1 = hx0 + hw, set = SR(5.5, 8);
      const hz0 = row ? pz1 - set - hd : pz0 + set, hz1 = hz0 + hd, y0 = .17, y = y0 + wallH, zc = (hz0 + hz1) / 2, rh = hd * .36, o = .45;
      const hc = houTint(kk, hx0, hz0, spick(HOUSE_C)); facWalls(ch.fac[5], hx0, hx1, hz0, hz1, y0, wallH, hc, srnd(), 0, 4, 2, 3.2);
      let rc = spick(ROOF_C); const A = rh + .15, Bz = hz1 + o - zc, nl = Math.hypot(A, Bz); if (RFC) rc = hexCol(RFC[Math.floor(Math.abs(hx0 * 3.7 + hz0 * 1.3)) % RFC.length]);
      if (flat) houseFlat(ch, hx0, hx1, hz0, hz1, y, hc, kk); else {
      pushQuad(ch.det, [hx0 - o, y - .15, hz1 + o], [hx1 + o, y - .15, hz1 + o], [hx1 + o, y + rh, zc], [hx0 - o, y + rh, zc], [0, Bz / nl, A / nl], 0, 0, 1, 1, rc);
      pushQuad(ch.det, [hx1 + o, y - .15, hz0 - o], [hx0 - o, y - .15, hz0 - o], [hx0 - o, y + rh, zc], [hx1 + o, y + rh, zc], [0, Bz / nl, -A / nl], 0, 0, 1, 1, rc);
      const gc = hc; pushTri(ch.det, [hx1, y, hz1], [hx1, y, hz0], [hx1, y + rh, zc], [1, 0, 0], gc); pushTri(ch.det, [hx0, y, hz0], [hx0, y, hz1], [hx0, y + rh, zc], [-1, 0, 0], gc); houseTrim(ch, hx0, hx1, hz0, hz1, y, rh, o, kk, rc); }
      if (srnd() < .4 && !flat) solidBox(ch.det, hx1 - 2.2, hx1 - 1.4, zc - .4, zc + .4, y + rh * .3, y + rh + .9, col(0x8a4a3a));
      const fz = row ? hz1 : hz0, dx = (hx0 + hx1) / 2 + SR(-2, 2), sgn = row ? 1 : -1;
      houseDoor(ch, dx, fz, sgn, y0, kk, hx0, hx1);
      const dwx0 = hx1 + .6 < px1 - 4 ? hx1 + .6 : hx0 - 3.6, ez = row ? pz1 : pz0;
      boxTop(ch.walk, dwx0, dwx0 + 3, Math.min(fz, ez), Math.max(fz, ez), .18, WHITE, 2);
      aoRing(ch.ao, hx0, hx1, hz0, hz1, .182, 1.2);
      const bz = row ? pz0 : pz1;
      solidBox(ch.det, px0 + .3, px1 - .3, bz - .04, bz + .04, .17, 1.0, fenceC);
      for (const fx of [px0 + .3, px1 - .3]) solidBox(ch.det, fx - .04, fx + .04, Math.min(bz, fz), Math.max(bz, fz), .17, 1.0, fenceC);
      for (let t = px0 + 1.5; t < px1 - 1.5; t += 1.6) if (t < dwx0 - .6 || t > dwx0 + 3.6) ch.bushes.push([t, (row ? pz1 : pz0) - sgn * .9, SR(.5, .7)]);
      (srnd() < .5 ? ch.trees : ch.conifers).push([(px0 + px1) / 2 + SR(-3, 3), (row ? pz0 : pz1) + sgn * SR(2.5, 4), SR(.9, 1.3)]);
      const B = { x0: hx0, x1: hx1, z0: hz0, z1: hz1, h: flat ? wallH + .3 : wallH + rh * .7 }; if (!flat) B.gab = { cx: (hx0 + hx1) / 2, cz: (hz0 + hz1) / 2, w: (hz1 - hz0) / 2 + .5, y: wallH - .15, H: rh + .15, ax: true }; BLD.push(B); blk.bld.push(B);
    }
  }
}
const CONT_C = ['#b5462f', '#2f6db5', '#d1a127', '#3d8a4f', '#7a7f85', '#c75f1a', '#1f4e79', '#8e2d5e'].map(col);
function buildPortBlock(blk, wb, det, lx0, lx1, lz0, lz1, C, ch){
  boxTop(det, lx0 - 1, lx1 + 1, lz0 - 1, lz1 + 1, 0.16, col(0x8f8a80));
  const wx1 = lx0 + SR(28, 36), wz1 = lz0 + SR(20, 26), h = Math.round(SR(8, 12));
  boxWalls(wb, lx0, wx1, lz0, wz1, 0, h, col(0xffffff), srnd()); boxTop(det, lx0, wx1, lz0, wz1, h, col(0x6d737a));
  for (let k = 0; k < 6; k++) solidBox(det, lx0 + 2 + k * (wx1 - lx0 - 4) / 6, lx0 + 2 + k * (wx1 - lx0 - 4) / 6 + .8, lz0 + 1, wz1 - 1, h, h + .5, col(0x5a6066));
  const W0 = { x0: lx0, x1: wx1, z0: lz0, z1: wz1, h }; BLD.push(W0); blk.bld.push(W0);
  for (let z = wz1 + 4; z + 2.5 < lz1 - 1; z += 3.4) for (let x = lx0 + 1; x + 12.2 < lx1; x += 13.4){
    if (srnd() < .25) continue;
    const n = 1 + Math.floor(srnd() * 3);
    for (let k = 0; k < n; k++){ const c = CONT_C[Math.floor(srnd() * CONT_C.length)], y = k * 2.6;
      solidBox(det, x, x + 12.2, z, z + 2.45, y, y + 2.55, c); solidBox(det, x - .02, x + 12.22, z + .9, z + 1.55, y + .25, y + 2.3, c.clone().multiplyScalar(.82)); }
    const B = { x0: x, x1: x + 12.2, z0: z, z1: z + 2.45, h: n * 2.6 }; BLD.push(B); blk.bld.push(B);
  }
  for (let x = wx1 + 3; x + 12 < lx1; x += 13.4) if (srnd() < .7){ const c = CONT_C[Math.floor(srnd() * CONT_C.length)]; solidBox(det, x, x + 12.2, lz0 + 1, lz0 + 3.45, 0, 2.55, c);
    const B = { x0: x, x1: x + 12.2, z0: lz0 + 1, z1: lz0 + 3.45, h: 2.6 }; BLD.push(B); blk.bld.push(B); }
}
// ---------- 해변 + 부두 크레인 ----------
function buildBeach(det, E){
  const sand = col(0xe3cf9c), wet = col(0xbfa874), x0 = -EDGE - 8, x1 = BEACH_X1, zA = E + BEACH_W, zB = E + BEACH_D;
  boxTop(det, x0, x1, E, zA, .1, sand);
  pushQuad(det, [x0, -1.7, zB], [x1, -1.7, zB], [x1, .1, zA], [x0, .1, zA], [0, .99, .1], 0, 0, 1, 1, wet);
  pushQuad(det, [x1, -1.7, E], [x1, -1.7, zB], [x1, .1, zA], [x1, .1, E], [1, 0, 0], 0, 0, 1, 1, col(0x8d877f));
  const um = [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0xff6f91, 0xffffff].map(col);
  for (let k = 0; k < 16; k++){ const x = SR(x0 + 12, x1 - 12), z = SR(E + 8, zA - 3), c = um[k % um.length];
    det.add(cylG(.04, .04, 2.3, 5), M4(x, 1.2, z), col(0xdddddd));
    det.add(coneG(1.6, .6, 10), M4(x, 2.45, z), c);
    det.add(boxG(.9, .03, 1.9), M4(x + SR(-1.5, 1.5), .13, z + 1.4, 0, SR(0, 3), 0), um[(k + 2) % um.length]); }
  // 남동쪽 부두 크레인
  for (const cx of [RC[7] + 20, RC[9] + 20, RC[11] - 10]){
    const z = E + 4, cr = col(0xc4441e);
    for (const dx of [-5, 5]) for (const dz of [-3, 3]) det.add(boxG(.9, 26, .9), M4(cx + dx, 13, z + dz), cr);
    det.add(boxG(11.5, 1.4, 1.4), M4(cx, 25.5, z - 3), cr); det.add(boxG(11.5, 1.4, 1.4), M4(cx, 25.5, z + 3), cr);
    det.add(boxG(2.2, 1.6, 46), M4(cx, 27.6, z + 12), cr); det.add(boxG(3, 3, 3), M4(cx, 25.2, z + 8), col(0xe6e6e6));
    det.add(boxG(.1, 12, .1), M4(cx, 20.5, z + 22), col(0x222222)); det.add(boxG(12.2, 2.55, 2.45), M4(cx, 13.4, z + 22), CONT_C[Math.floor(srnd() * CONT_C.length)]);
  }
}
// ---------- 가로등·나무·덤불·야자수 (청크별 인스턴스) ----------
function buildProps(){
  const lampsAll = [];
  for (const b of blocks){
    const ch = b.ch || chunkAt((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2), zs = [b.z0 + 1.2, b.z1 - 1.2], xs = [b.x0 + 1.2, b.x1 - 1.2];
    for (const t of [0.12, 0.53]){ const x = lerp(b.x0, b.x1, t), z = lerp(b.z0, b.z1, t);
      for (const L of [[x, zs[0], Math.PI], [x, zs[1], 0], [xs[0], z, -Math.PI / 2], [xs[1], z, Math.PI / 2]]){ ch.lamps.push(L); lampsAll.push(L); } }
    if (b.type !== 'park') for (const t of [0.3, 0.8]){ const x = lerp(b.x0, b.x1, t), z = lerp(b.z0, b.z1, t); const arr = b.type === 'sub' ? ch.trees : ch.trees;
      arr.push([x, b.z0 + 1.6, SR(.85, 1.2)], [x, b.z1 - 1.6, SR(.85, 1.2)], [b.x0 + 1.6, z, SR(.85, 1.2)], [b.x1 - 1.6, z, SR(.85, 1.2)]); }
  }
  CITY.lamps = lampsAll;
  const lampMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .4 }), headMat = new THREE.MeshBasicMaterial({ color: 0xfff0c8 });
  CITY.lampHeads = { material: headMat };
  const m = new THREE.Matrix4(), up = V3(0, 1, 0);
  const inst = (ch, geo, mat, list, f, cast = true) => { if (!list.length) return null; const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((it, i) => im.setMatrixAt(i, f(it))); im.computeBoundingSphere(); im.castShadow = cast; im.receiveShadow = true; ch.group.add(im); return im; };
  for (const ch of chunks){
    const LK = lampGeoK(ch.k || 'home'); dressAdd(ch, ch.k || 'home', null, CITY.detMat);
    ch.lamps.forEach((l, i) => { l.ch = ch; l.i = i; }); ch.lampIm = [];
    ch.lampIm[0] = inst(ch, LK[0], lampMat, ch.lamps, ([x, z, r]) => m.compose(V3(x, .15, z), _q1.setFromAxisAngle(up, r), V3(1, 1, 1)), false);
    ch.lampIm[1] = inst(ch, LK[1], headMat, ch.lamps, ([x, z, r]) => m.compose(V3(x + Math.sin(r) * 2, 6.82, z + Math.cos(r) * 2), _q1.setFromAxisAngle(up, r), V3(1, 1, 1)), false);
    qPlant(ch, ch.trees, 0, ([x, z, s]) => m.compose(V3(x, groundY(x, z), z), _q1.setFromAxisAngle(up, (x * 7 + z * 3) % 6.28), V3(s, s * (.9 + (x * 13 % 1) * .25), s)));
    qPlant(ch, ch.conifers, 1, ([x, z, s]) => m.compose(V3(x, groundY(x, z), z), _q1.setFromAxisAngle(up, (x * 5) % 6.28), V3(s, s * 1.1, s)));
    qPlant(ch, ch.bushes, 2, ([x, z, s]) => m.compose(V3(x, .17, z), _q1.setFromAxisAngle(up, (z * 7) % 6.28), V3(s, s, s)));
  }
  // 해변 야자수
  const pg = new GeoBuilder();
  pg.add(cylG(.16, .24, 6.5, 7), M4(.5, 3.2, 0, 0, 0, -.16), col(0x8a6a44));
  for (let k = 0; k < 7; k++){ const a = k / 7 * Math.PI * 2; pg.add(boxG(.55, .06, 3), M4(1.05 + Math.sin(a) * 1.2, 6.25, Math.cos(a) * 1.2, 0, a, 0).multiply(M4(0, 0, 0, .38)), col(k % 2 ? 0x3f8f3a : 0x2f7a33)); }
  const palms = []; for (let k = 0; k < 60; k++) palms.push([SR(-EDGE + 4, BEACH_X1 - 6), SR(EDGE + 3, EDGE + BEACH_W - 4)]);
  const pm = new THREE.InstancedMesh(pg.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, flatShading: true }), palms.length);
  palms.forEach(([x, z], i) => { const s = SR(.85, 1.2); m.compose(V3(x, .1, z), _q1.setFromAxisAngle(up, SR(0, 6.28)), V3(s, s, s)); pm.setMatrixAt(i, m); });
  pm.castShadow = true; scene.add(pm);
}
