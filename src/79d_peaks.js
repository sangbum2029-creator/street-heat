// =================== 산: 능선과 골짜기, 눈 덮인 봉우리, 멀수록 옅어지는 빛깔 ===================
const PEK = { L: [], G: new Map(), home: [], clear: { value: 1 }, fill: { value: .2 }, t: 0 };
// b: 옆모습(가운데서 떨어진 거리 → 높이), n과 k: 능선 수와 깊이, u: 한쪽으로 기운 정도, s와 w: 눈이 덮이는 높이와 들쭉날쭉함, g: 숲이 덮인 높이
const PKIND = {
  fuji: { b: d => (Math.exp(-d * 2.3) - .1003) / .8997, n: 17, k: .075, u: .06, s: .56, w: .26, g: .24, top: .955, e: 1.25 },
  kili: { b: d => Math.pow(1 - Math.pow(d, 1.3), 1.45), n: 11, k: .1, u: .16, s: .64, w: .3, g: .3, top: .9, e: 1.1 },
  alp: { b: d => Math.pow(1 - d, 1.12), n: 7, k: .27, u: .2, s: .58, w: .34, g: .16, e: 1 },
  spire: { b: d => Math.pow(1 - Math.pow(d, 1.7), 1.2), n: 9, k: .17, u: .14, s: 9, w: 0, g: .92, e: 1 },
  hill: { b: d => Math.pow(1 - d, 1.06), n: 6, k: .3, u: .22, s: .74, w: .3, g: .5, e: 1 },
  // q: 벽에 세로로 팬 홈의 깊이. 위가 평평한 바위와 둥근 바위
  mesa: { b: d => Math.pow(1 - Math.pow(d, 6), .85) * (1 - d * d * .1), n: 23, k: .1, u: .1, s: 9, w: 0, g: -1, e: .5, q: .075 },
  dome: { b: d => Math.pow(1 - Math.pow(d, 2.5), .72), n: 9, k: .07, u: .12, s: 9, w: 0, g: .2, e: .62, q: .06 },
};
function pkGrid(kind, seed, NR, NS){
  const key = kind + seed + '/' + NR; if (PEK.G.has(key)) return PEK.G.get(key); const P = PKIND[kind], r = mulberry32(seed * 7919 + 13), p = Array.from({ length: 9 }, () => r() * 6.283), n = (NR + 1) * NS, H = new Float32Array(n), V = new Float32Array(n), T = new Float32Array(n);
  for (let i = 0; i <= NR; i++) for (let j = 0; j < NS; j++){
    const a = j / NS * 6.28319, d0 = Math.pow(i / NR, P.e), d = Math.pow(d0, 1 + P.u * (Math.sin(a + p[0]) * .7 + Math.sin(a * 3 + p[1]) * .3)), w = Math.sin(a * 2 + p[2]) * .7 + Math.sin(a * 5 + p[3]) * .3, r1 = 1 - Math.abs(Math.sin(a * P.n / 2 + w + Math.sin(d * 4 + p[4]) * .35 + p[5])), r2 = 1 - Math.abs(Math.sin(a * (P.n * 2 + 1) / 2 - w * .6 + Math.sin(d * 7 + p[6]) * .5 + p[7])), v = r1 * .66 + r2 * .34, A = P.k * Math.pow(4 * d * (1 - d), .75), k = i * NS + j;
    let h = P.b(d) + A * (v - .5) + (i && i < NR ? (r() - .5) * A * .22 : 0); if (P.top) h = Math.min(h, P.top - (d < .05 ? .025 : 0)); H[k] = i === NR ? 0 : Math.max(0, h); V[k] = v; T[k] = P.s + P.w * (.42 - v) + Math.sin(a * 4 + p[8]) * P.w * .14;
  } const G = { kind, NR, NS, H, V, T, e: P.e }; PEK.G.set(key, G); return G;
}
function pkAt(G, d, a){ const { NR, NS, H } = G, u = Math.min(NR - 1e-4, Math.pow(d, 1 / G.e) * NR), v = ((a / 6.28319 * NS) % NS + NS) % NS, i = u | 0, j = v | 0, j1 = (j + 1) % NS, f = u - i, g = v - j; return (H[i * NS + j] * (1 - g) + H[i * NS + j1] * g) * (1 - f) + (H[(i + 1) * NS + j] * (1 - g) + H[(i + 1) * NS + j1] * g) * f; }
const PEKG = [0x4f7a44, 0x3f6a4a].map(c => col(c));
function pkPush(O, G, x, z, r, h, c, y = -6, rx = r){
  const { NR, NS, H, V, T, kind } = G, P = PKIND[kind], b = O.n, C = col(c), q = new THREE.Color(), gr = kind === 'kili' ? col(0x7d8a4a) : kind === 'hill' ? PEKG[1] : PEKG[0]; for (let i = 0; i <= NR; i++) for (let j = 0; j < NS; j++){ const k = i * NS + j, a = j / NS * 6.28319, u = Math.pow(i / NR, G.e), d = u * (P.q ? 1 - P.q * (1 - V[k]) * clamp((u - .5) / .4, 0, 1) : 1); O.p.push(x + Math.sin(a) * d * rx, y + H[k] * h, z + Math.cos(a) * d * r); const f = 1 - clamp((H[k] + (V[k] - .5) * .2 - P.g + .1) / .2, 0, 1); q.copy(C).lerp(gr, f).multiplyScalar((.68 + V[k] * .5) * (P.q ? .95 + Math.sin(H[k] * 34 + V[k] * 2) * .05 : 1)); O.c.push(q.r, q.g, q.b); O.t.push(H[k], T[k]); }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++){ const j1 = (j + 1) % NS, a = b + i * NS + j, d = b + i * NS + j1, e = a + NS, f = d + NS; if (i) O.i.push(a, e, d); O.i.push(d, e, f); } O.n += (NR + 1) * NS;
}
const pkOut = () => ({ p: [], c: [], t: [], i: [], n: 0 });
const PEK_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
PEK_MAT.customProgramCacheKey = () => 'peak';
PEK_MAT.onBeforeCompile = s => {
  s.uniforms.uClear = PEK.clear; s.uniforms.uFill = PEK.fill; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aPk; varying vec3 vPk; varying vec2 vPx;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPk = vec3(aPk, transformed.y); vPx = mod(transformed.xz, 4096.);');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vPk; varying vec2 vPx; uniform float uClear, uFill;
    float pkh(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
    float pkn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(pkh(i), pkh(i + vec2(1., 0.)), f.x), mix(pkh(i + vec2(0., 1.)), pkh(i + vec2(1.)), f.x), f.y); }`).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += diffuseColor.rgb * uFill;').replace('#include <color_fragment>', `#include <color_fragment>
    float pnl = length(vViewPosition), pnd = 1. - smoothstep(90., 320., pnl), pnq = .5; if (pnd > 0.) pnq += (pkn(vPx * .16 + vPk.z * .1) - .5) * .42; if (pnl < 80.) pnq += (pkn(vPx * .9 + vPk.z * .6) - .5) * .36 * (1. - smoothstep(30., 80., pnl)); if (pnl < 24.) pnq += (pkn(vPx * 3.7 + vPk.z * 2.1) - .5) * .3 * (1. - smoothstep(9., 24., pnl));
    float psn = smoothstep(-.012, .012, vPk.x - vPk.y + (pnq - .5) * .05 * pnd); diffuseColor.rgb = mix(diffuseColor.rgb * (1. + (pnq - .5) * .85 * pnd), vec3(.93, .96, 1.) * (1. + (pnq - .5) * .16 * pnd), psn);`).replace('#include <fog_fragment>', `#ifdef USE_FOG
    float pf = smoothstep(fogNear, fogFar, vFogDepth), pa = (1. - exp(-vFogDepth / 2500.)) * .8, pb = exp(-max(vPk.z - 3., 0.) / (24. + vFogDepth * .014));
    gl_FragColor.rgb = mix(mix(gl_FragColor.rgb, fogColor * vec3(.84, .91, 1.), pf * mix(1., pa, uClear)), fogColor, pf * pb);
  #endif`);
};
function pkMesh(O){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(O.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(O.c, 3)); g.setAttribute('aPk', new THREE.Float32BufferAttribute(O.t, 2)); g.setIndex(O.n > 65535 ? new THREE.Uint32BufferAttribute(O.i, 1) : new THREE.Uint16BufferAttribute(O.i, 1)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, PEK_MAT); m.matrixAutoUpdate = false; return m; }
// ---------- 다른 나라의 큰 산: 그 나라 가까이 갔을 때 만든다 ----------
snowPeak = function(g, x, z, r, h, c){
  const kind = c === 0x5f6e7a ? 'fuji' : c === 0x6a5a48 ? 'kili' : r < 150 ? 'spire' : 'alp', big = r > 400, G = pkGrid(kind, Math.abs(Math.round(x * 3 + z)) % 997, big ? 24 : 16, big ? 60 : 36); peakAdd({ x, z, r, rx: r, h, c, G, y: -6, m: null });
};
// ---------- 우리나라를 둘러싼 산 ----------
const addMountainsPK = addMountains;
addMountains = function(hb){
  const n0 = MOUNTS.length, S = new Map(); addMountainsPK({ add(g, m, c){ const q = g.parameters || {}, p = V3().setFromMatrixPosition(m); S.set(Math.round(p.x) + ',' + Math.round(p.z), [p.x, p.z, q.radius || 300, q.height || 300]); } }); let k = 0;
  const D = [pkOut(), pkOut(), pkOut(), pkOut()]; for (let i = n0; i < MOUNTS.length; i++){ const M = MOUNTS[i], s = S.get(Math.round(M.x) + ',' + Math.round(M.z)); if (!s) continue; const G = pkGrid('hill', k++ % 7, 8, 20); M.G = G; M.r = s[2]; pkPush(D[s[0] < -3000 ? 0 : s[0] > 3000 ? 1 : s[0] < 0 ? 2 : 3], G, s[0], s[1], s[2], s[3], [0x7d8478, 0x86877c, 0x747f78][k % 3]); } for (const O of D) if (O.n){ const m = pkMesh(O); PEK.home.push(m); scene.add(m); }
};
mountY = function(x, z){ let y = -99; for (const M of MOUNTS){ const dx = (x - M.x) * (M.kx || 1), dz = z - M.z, r = M.r; if (dx > r || dx < -r || dz > r || dz < -r) continue; const d = Math.sqrt(dx * dx + dz * dz); if (d < r) y = Math.max(y, -6 + M.h * (M.G ? pkAt(M.G, d / r, Math.atan2(dx, dz)) : 1 - d / r)); } return y; };
function peakFrame(dt){
  PEK.t -= dt; if (PEK.t > 0) return; PEK.t = .8; if (CITY.hills) CITY.hills.visible = false; const p = camera.position; for (const L of PEK.L){ const near = Math.hypot(L.x - p.x, L.z - p.z) < 4600; if (near && !L.m){ const O = pkOut(); pkPush(O, L.G, L.x, L.z, L.r, L.h, L.c, L.y ?? -6, L.rx || L.r); L.m = pkMesh(O); L.m.receiveShadow = true; L.f = peakFlag(L); scene.add(L.m, L.f); } if (L.m) L.m.visible = L.f.visible = near; } summitFrame();
}
const updateEnvPK = updateEnv;
updateEnv = function(dt, first){ updateEnvPK(dt, first); PEK.clear.value = clamp((1 - (UPW.fog || 0) * .95) * (1 - (UPW.sand || 0) * .9) * (1 - (ENV.rain || 0) * .55), 0, 1); PEK.fill.value = .05 + .2 * ENV.day + .1 * (ENV.dusk || 0); guard('산', () => peakFrame(first ? 9 : dt)); };
// ---------- 걸어 올라가는 산: 꼭대기 깃발에 닿으면 돈을 받는다 ----------
function peakAdd(L){ L.kx = L.r / L.rx; L.i = PEK.L.length; MOUNTS.push({ x: L.x, z: L.z, r: L.r, h: L.h + L.y + 6, G: L.G, kx: L.kx }); PEK.L.push(L); PEAKS.push(L); }
function peakH(M, x, z){ const dx = (x - M.x) * M.kx, dz = z - M.z; return M.y + M.h * pkAt(M.G, Math.sqrt(dx * dx + dz * dz) / M.r, Math.atan2(dx, dz)); }
const peakTilt = (x, z, e = 1.2) => [(groundY(x + e, z) - groundY(x - e, z)) / (2 * e), (groundY(x, z + e) - groundY(x, z - e)) / (2 * e)];
function peakGrow(x, z){ const M = peakOn(x, z); if (!M) return false; const h = peakH(M, x, z), g = PKIND[M.G.kind].g; if (g < 0 || h > (g - .02 + (Math.sin(x * .05) + Math.cos(z * .043)) * .02) * M.h) return false; const [a, b] = peakTilt(x, z, 2); return a * a + b * b < 1.9; }
function peakTop(L){ const G = L.G; let b = -1, q = null; for (let i = 0; i <= 5; i++) for (let j = 0; j < G.NS; j++){ const h = G.H[i * G.NS + j]; if (h > b + 1e-4){ b = h; q = [i, j]; } } const u = Math.pow(q[0] / G.NR, G.e) * L.r, a = q[1] / G.NS * 6.28319, x = L.x + Math.sin(a) * u / L.kx, z = L.z + Math.cos(a) * u; return { x, z, y: groundY(x, z) }; }
function peakFlag(L){ const t = L.top = peakTop(L), g = new GeoBuilder(); gCyl(g, .07, .09, 5.4, t.x, t.y + 2.4, t.z, 0xe8e2d2, 8); gBox(g, 1.9, 1.15, .06, t.x + 1, t.y + 4.4, t.z, 0xb8301a); gBox(g, .5, .5, .08, t.x + .95, t.y + 4.4, t.z, 0xf5eedd, 0, 0, Math.PI / 4); gCyl(g, .5, .7, .5, t.x, t.y, t.z, 0x8d877c, 7); const m = new THREE.Mesh(g.build(), LM_MAT); m.castShadow = true; return m; }
const footingPE = footing, carPhysicsPE = carPhysics, updateCameraPE = updateCamera, storyMapIconPE = storyMapIcon;
footing = function(P, dt){
  const M = !AR.on && !ROOM.cur && P.onGround && P.pos.y < 900 && PEAKS.length ? peakOn(P.pos.x, P.pos.z) : null; if (M){ const g = groundY(P.pos.x, P.pos.z); if (P.pos.y < g - 1.2) P.pos.y = g; if (!M.m) PEK.t = 0; }   // 산에서 저장했다가 다시 연 때처럼 땅속에 있으면 바로 올린다
  if (!AR.on && !ROOM.cur && P.onGround && P.mtx !== undefined && peakOn(P.pos.x, P.pos.z)){ const dx = P.pos.x - P.mtx, dz = P.pos.z - P.mtz, d = Math.hypot(dx, dz); if (d > 1e-4 && d < 3){ const s = (groundY(P.pos.x, P.pos.z) - groundY(P.mtx, P.mtz)) / d; if (s > .15){ const k = s > 2.5 ? 0 : 1 / (1 + s * .75); P.pos.x = P.mtx + dx * k; P.pos.z = P.mtz + dz * k; if (s > 1.7 && !hintOnce.peak){ hintOnce.peak = 1; hintOnce('peak', '가파른 곳은 천천히 올라가요. 비스듬히 가면 더 쉬워요'); } } } }
  const r = footingPE(P, dt); P.mtx = P.pos.x; P.mtz = P.pos.z; return r;
};
// 차는 비탈에서 힘이 빠지고, 너무 가파르면 멈춘다
carPhysics = function(c, dt, thr, st, hb, boost){
  const x0 = c.x, z0 = c.z, r = carPhysicsPE(c, dt, thr, st, hb, boost); if (c.t.fly || c.remote || c.air || !PEAKS.length || !peakOn(c.x, c.z)) return r; const [gx, gz] = peakTilt(c.x, c.z), g2 = gx * gx + gz * gz, dx = c.x - x0, dz = c.z - z0, d = Math.hypot(dx, dz), v = Math.hypot(c.vx, c.vz);
  if (d > 1e-4 && (gx * dx + gz * dz) / d > (c.type === 'tank' || c.type === 'tractor' || c.type === 'army' ? 1.05 : .8)){ c.x = x0; c.z = z0; c.vx *= .4; c.vz *= .4; } else if (v > .4 || Math.abs(thr) > .05){ const a = 5.2 * dt / (1 + g2); c.vx -= gx * a; c.vz -= gz * a; } c.y = Math.max(c.y, groundY(c.x, c.z) - .1); syncCar(c); return r;
};
updateCamera = function(dt){ updateCameraPE(dt); if (AR.on || ROOM.cur || !PEAKS.length) return; const p = camera.position; if (!peakOn(p.x, p.z)){ PEK.up = PEK.tilt = 0; return; } const t = player.inCar ? player.car : player.pos, hx = t.x, hy = t.y + 1.3, hz = t.z, d = Math.hypot(hx - p.x, hz - p.z); if (d > 40) return; let y = p.y;
  // 비탈 위쪽에서 내려다볼 때 땅에 파묻히지 않게 카메라를 올리고, 올린 만큼 고개를 숙인다
  for (const s of [0, .3, .55, .75]) y = Math.max(y, (groundY(p.x + (hx - p.x) * s, p.z + (hz - p.z) * s) + (s ? .35 : .9) - hy * s) / (1 - s)); const k = y - p.y; PEK.up = damp(PEK.up || 0, k, k > (PEK.up || 0) ? 30 : 6, dt || .016); p.y += PEK.up; camera.getWorldDirection(_v1); const need = Math.atan2(p.y - hy, Math.max(1.5, d)) - .24 + Math.asin(clamp(_v1.y, -1, 1)); PEK.tilt = damp(PEK.tilt || 0, clamp(need, 0, 1.2), 9, dt || .016); if (PEK.tilt > .004) camera.rotateX(-PEK.tilt); };
storyMapIcon = function(icon){ storyMapIconPE(icon); for (const L of PEK.L) if (L.r > 100) icon(L.x, L.z, '▲', '#5f6b62', 12); };
MAP_ICON['▲'] = ['#5f6b62', '올라갈 수 있는 산'];
ACH.push(['peak1', '꼭대기에 서다', '산꼭대기의 깃발에 닿기'], ['peak3', '산을 좋아하는 사람', '산꼭대기 세 곳에 오르기']);
function summitFrame(){
  const P = player; if (!started || !P || P.dead || P.inCar || AR.on || ROOM.cur) return; for (const L of PEK.L){ const t = L.top; if (!t || Math.abs(P.pos.y - t.y) > 4 || Math.hypot(P.pos.x - t.x, P.pos.z - t.z) > 6) continue; const got = stats.peaks | 0; if (got & (1 << L.i)) return; stats.peaks = got | (1 << L.i); if (!WP) wpMarker.visible = false; let n = 0; for (let k = stats.peaks; k; k &= k - 1) n++; const v = L.r > 400 ? 3000 : 1500; P.money += v; addXp(30); achieve('peak1'); if (n >= 3) achieve('peak3'); sfx('mission'); showBanner('꼭대기에 올랐어요', `${Math.round(t.y)}m · +${won(v)}`, 'win'); updateHUD(true); saveLocal(); if (typeof emotePlayer === 'function') emotePlayer('cheer'); return; }
}
GUIDE.push(['산 오르기', '일본과 케냐의 큰 산, 페루의 봉우리들은 걸어서 올라갈 수 있어요. 가파른 곳은 비스듬히 가면 쉬워요. 꼭대기 깃발에 처음 닿으면 돈을 받고, 헬기로 내려도 돼요. 뛰어내리다가 점프를 누르면 파라솔이 펴져요.']);
