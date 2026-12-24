// =================== 들판 꾸미기: 땅과 벽의 결, 가까운 풀과 꽃, 돌, 나무 ===================
// ① 결: 그림 파일 없이 셰이더로 땅에는 풀과 모래의 얼룩을, 벽에는 줄눈을 더해요
const GRAIN = `
float gh(vec2 p){ p = mod(p, 289.); return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(gh(i), gh(i + vec2(1., 0.)), f.x), mix(gh(i + vec2(0., 1.)), gh(i + vec2(1., 1.)), f.x), f.y); }`;
const GRAIN_OF = {
  grass: `{ float gd = distance(vGW, cameraPosition), a = gn(vGW.xz * .013), b = gn(vGW.xz * .085 + 7.), c = gn(vGW.xz * 1.3), e = gn(vGW.xz * 5.2 + 3.), s = gh(floor(vGW.xz * vec2(26., 15.) + c * 4.));
    diffuseColor.rgb *= 1. + (a - .5) * .42 + (b - .5) * .3 + (c - .5) * .28 * smoothstep(220., 24., gd) + (e - .5) * .26 * smoothstep(60., 6., gd) + (s - .5) * .34 * smoothstep(17., 2., gd);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.3, 1.08, .62), smoothstep(.55, .85, gn(vGW.xz * .03 + 31.)) * .55); }`,
  sand: `{ float gd = distance(vGW, cameraPosition), a = gn(vGW.xz * .011), b = gn(vGW.xz * .07 + 7.), c = gn(vGW.xz * 2.2), r = sin(vGW.x * 2.1 + vGW.z * .9 + gn(vGW.xz * .16) * 9.);
    diffuseColor.rgb *= 1. + (a - .5) * .26 + (b - .5) * .18 + r * .035 * smoothstep(70., 8., gd) + (c - .5) * .16 * smoothstep(50., 3., gd) + (gh(floor(vGW.xz * 24.)) - .5) * .16 * smoothstep(14., 2., gd);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, .9, .74), smoothstep(.5, .85, gn(vGW.xz * .024 + 31.)) * .5); }`,
  snow: `{ float a = gn(vGW.xz * .02), b = gn(vGW.xz * .16 + 7.), c = gn(vGW.xz * 1.1); diffuseColor.rgb *= 1. - a * .1 - b * .07 - (c - .5) * .05; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.86, .94, 1.04), smoothstep(.4, .8, b) * .6); }`,
  wall: `{ vec3 wn = abs(normalize(vGN)); float gd = distance(vGW, cameraPosition), fa = smoothstep(95., 18., gd); vec2 q = wn.y < .86 ? vec2((wn.x > wn.z ? vGW.z : vGW.x) / 1.7, vGW.y / .82) : vGW.xz / 2.4; q.x += mod(floor(q.y), 2.) * .5;
    vec2 f = abs(fract(q) - .5), w = fwidth(q) * 1.3 + .011; float l = max(smoothstep(.5 - w.x, .5, f.x), smoothstep(.5 - w.y, .5, f.y)); fa *= (1. - smoothstep(.02, .1, diffuseColor.b - diffuseColor.r)) * (1. - smoothstep(0., .05, diffuseColor.g - max(diffuseColor.r, diffuseColor.b)));   // 유리창과 나뭇잎에는 줄눈을 긋지 않아요
   
    diffuseColor.rgb *= 1. - l * .15 * fa + (gh(floor(q)) - .5) * .09 * fa + (gn(vGW.xz * .3 + vGW.y * .5) - .5) * .16; }`,
};
function grain(mat, kind){
  if (!mat || mat.userData.grain) return mat; mat.userData.grain = kind;
  mat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGW; varying vec3 vGN;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vGW = (modelMatrix * vec4(position, 1.)).xyz; vGN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGW; varying vec3 vGN;' + GRAIN).replace('#include <color_fragment>', '#include <color_fragment>\n' + GRAIN_OF[kind]);
  };
  mat.customProgramCacheKey = () => 'grain-' + kind; mat.needsUpdate = true; return mat;
}
// ② 나라마다 다른 들판. tree: 나무(q는 바람에 흔들리는 나무), d: 빽빽한 정도, tuft: 풀, bush: 덤불, rock: 돌, fl: 꽃 색
const FIELD = {
  home: { g: 'grass', tree: 'q', d: .3, tuft: .85, tc: 0x7fae4c, bush: .3, rock: .08, fl: [0xf2c94c, 0xf7f2e4, 0xe58a6a], fd: .34 }, us: { g: 'grass', tree: 'q', d: .22, tuft: .8, tc: 0xa8b45a, bush: .26, rock: .1, fl: [0xf2c94c, 0xf7f2e4, 0xd9743a], fd: .22 },
  uk: { g: 'grass', tree: 'q', d: .34, tuft: .92, tc: 0x6fa24c, bush: .4, rock: .08, fl: [0xf7f2e4, 0xf2c94c, 0xc9a7d8], fd: .4 }, eu: { g: 'grass', tree: 'q', d: .32, tuft: .88, tc: 0x7fae52, bush: .34, rock: .06, fl: [0xc8462e, 0xf7f2e4, 0x7f8fc8], fd: .42 },
  it: { g: 'grass', tree: 'cypress', d: .3, tuft: .7, tc: 0x9fb05a, bush: .36, rock: .14, fl: [0xc8462e, 0xf2c94c, 0xf7f2e4], fd: .3 }, cn: { g: 'grass', tree: 'bamboo', d: .32, tuft: .8, tc: 0x7fa650, bush: .3, rock: .16, fl: [0xe58a6a, 0xf7f2e4, 0xf2c94c], fd: .24 },
  jp: { g: 'grass', tree: 'cherry', d: .32, tuft: .86, tc: 0x78a852, bush: .34, rock: .12, fl: [0xf2b6c6, 0xf7f2e4, 0x7f8fc8], fd: .38 }, br: { g: 'grass', tree: 'jungle', d: .5, tuft: .95, tc: 0x5a9a3c, bush: .6, rock: .06, fl: [0xe0503a, 0xf2a03c, 0xf7f2e4], fd: .3 },
  isl: { g: 'grass', tree: 'palm', d: .3, tuft: .86, tc: 0x7ab04e, bush: .4, rock: .1, fl: [0xe0503a, 0xf7f2e4, 0xf2b6c6], fd: .4 }, in: { g: 'sand', tree: 'palm', d: .26, tuft: .5, tc: 0xb0a852, bush: .3, rock: .12, fl: [0xf2a03c, 0xe0503a, 0xf7f2e4], fd: .24 },
  pe: { g: 'grass', tree: 'pine', d: .26, tuft: .7, tc: 0x94a457, bush: .3, rock: .3, fl: [0xe0503a, 0xf2c94c, 0xf7f2e4], fd: .2 }, ke: { g: 'sand', tree: 'acacia', d: .24, tuft: .8, tc: 0xd0b45c, bush: .22, rock: .14, fl: null, fd: 0 },
  mx: { g: 'sand', tree: 'cactus', d: .36, tuft: .3, tc: 0xb8a45a, bush: .3, rock: .34, fl: [0xe0503a, 0xf2c94c, 0xf2b6c6], fd: .1 }, au: { g: 'sand', tree: 'euca', d: .24, tuft: .5, tc: 0xc9a35a, bush: .34, rock: .3, fl: null, fd: 0 },
  eg: { g: 'sand', tree: 'palm', d: .1, tuft: .08, tc: 0xc0a860, bush: .08, rock: .3, fl: null, fd: 0 }, ru: { g: 'snow', tree: 'snowpine', d: .46, tuft: .12, tc: 0xb8b894, bush: 0, rock: .16, fl: null, fd: 0 }, aq: { g: 'snow', tree: null, d: 0, tuft: 0, tc: 0, bush: 0, rock: .12, fl: null, fd: 0 },
};
const FD = { ok: new Map(), old: new Map(), key: '', trunks: [], buf: [], t: 0, wind: { value: 0 } };
const fdHash = (a, b, s) => { let h = (a * 374761393 + b * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function fdNoise(x, z){ const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(fdHash(i, j, 9), fdHash(i + 1, j, 9), u), lerp(fdHash(i, j + 1, 9), fdHash(i + 1, j + 1, 9), u), v); }
const fdLand = (x, z) => abroadAt(x, z) || (x > ML2.x0 && x < ML2.x1 && z > ML2.z0 && z < ML2.z1 ? HOMEC : null);
// 길, 건물, 공항, 기관 마당을 피해 심을 수 있는 자리인지
const FDX = [];   // 풀과 나무를 심지 않을 네모 자리
function fdFree(A, x, z, r, big){
  if (nearRail(x, z, 4 + r)) return false; for (const q of FDX) if (x > q.x0 - r && x < q.x1 + r && z > q.z0 - r && z < q.z1 + r) return false;
  if (!onLand(x, z, r + 5) || gridAt(x, z, r + 7) || (mountY(x, z) > -1.5 && !peakGrow(x, z))) return false;
  for (const a of AIRPORTS) if (x > a.x - 70 - r && x < a.x + 150 + r && Math.abs(z - a.z) < RW_HALF + 60) return false;
  if (A === HOMEC){ if (roadNearest(x, z).d < 12 + r || hwNearest(x, z).d < 15 + r) return false; for (const f of FARMS) if (Math.hypot(x - f.x, z - f.z) < 44 + r) return false; }
  else if (Math.hypot(x - A.lm.x, z - A.lm.z) < (big ? 150 : 46) || Math.hypot(x - A.photo.x, z - A.photo.z) < (big ? 26 : 7)) return false;
  for (const q of A.res) if (Math.hypot(x - q.x, z - q.z) < (big ? q.r : Math.min(q.r, 62) - 5) + r) return false;   // 명소처럼 넓은 곳에도 풀은 난다
  for (const b of BORDERS) if (Math.abs((b.rot ? x - b.x : z - b.z)) < 4 + r) return false;
  bldNear(x, z, FD.buf); for (const B of FD.buf) if (x > B.x0 - r - 1 && x < B.x1 + r + 1 && z > B.z0 - r - 1 && z < B.z1 + r + 1) return false;
  return true;
}
function fdOk(A, layer, i, j, x, z, r, big){ const k = layer * 4e14 + (i + 40000) * 2e6 + (j + 40000); let v = FD.ok.get(k); if (v === undefined){ v = FD.old.get(k); if (v === undefined) v = fdFree(A, x, z, r, big); if (FD.ok.size > 7000){ FD.old = FD.ok; FD.ok = new Map(); } FD.ok.set(k, v); } return v; }
// ---------- 모양 ----------
function fdGeos(){
  const tuft = new GeoBuilder(), lo = new THREE.Color(.62, .66, .5), hi = new THREE.Color(1.25, 1.25, 1.05);
  for (let k = 0; k < 16; k++){ const a = k * 2.4, r = .04 + (k % 4) * .085, h = .13 + (k * 7 % 6) * .032, w = .013, bx = Math.cos(a) * r, bz = Math.sin(a) * r, lx = bx + Math.cos(a + .6) * h * .42, lz = bz + Math.sin(a + .6) * h * .42, s = Math.sin(a) * w, c = -Math.cos(a) * w, b = tuft.count;
    for (const [x, y, z, q] of [[bx - s, 0, bz - c, lo], [bx + s, 0, bz + c, lo], [lx, h, lz, hi]])tuft.vert(x, y, z, 0, 1, 0, q); tuft.tri(b, b + 1, b + 2); }
  const flower = new GeoBuilder(); for (let k = 0; k < 5; k++){ const a = k * 1.9, r = .1 + (k % 2) * .16, h = .24 + (k % 3) * .08, x = Math.cos(a) * r, z = Math.sin(a) * r; gBox(flower, .018, h, .018, x, h / 2, z, 0x4a5a34); for (let p = 0; p < 5; p++) gBox(flower, .075, .02, .05, x + Math.cos(p * 1.257) * .045, h, z + Math.sin(p * 1.257) * .045, 0xffffff, 0, -p * 1.257); gBox(flower, .04, .035, .04, x, h + .01, z, 0xd9a441); }
  const rock = new GeoBuilder(), ico = new THREE.IcosahedronGeometry(1, 1), P = ico.attributes.position; for (let i = 0; i < P.count; i++){ const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = .78 + .32 * fdHash(Math.round(x * 50), Math.round(y * 50 + z * 90), 3); P.setXYZ(i, x * q, Math.max(-.2, y * q * .66), z * q); } ico.computeVertexNormals(); rock.add(ico, M4(0, .16, 0, 0, 0, 0, .6, .6, .6), col(0xffffff));
  const dry = new GeoBuilder(); for (let k = 0; k < 11; k++){ const a = k * 2.4, h = .5 + (k % 4) * .16; gBeam(dry, 0, .02, 0, Math.cos(a) * h * .8, h, Math.sin(a) * h * .8, .035, k % 3 ? 0x8a7448 : 0x9a9058); if (k % 2) gSph(dry, Math.cos(a) * h * .7, h * .92, Math.sin(a) * h * .7, .16, .11, .16, 0x9aa05a, 5); }
  return { tuft: tuft.build(), flower: flower.build(), rock: rock.build(), dry: dry.build() };
}
function fdInit(){
  const G = fdGeos(), sway = m => { m.onBeforeCompile = sh => { sh.uniforms.uFd = FD.wind; sh.vertexShader = 'uniform float uFd;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { float qp = uFd * 1.9 + instanceMatrix[3][0] * .6 + instanceMatrix[3][2] * .4; transformed.x += sin(qp) * .11 * position.y; transformed.z += cos(qp * .8) * .07 * position.y; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);');   // 뒷면도 앞면처럼 밝게
  }; m.customProgramCacheKey = () => 'fdsway'; return m; };
  const plant = sway(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide })), hard = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: true });
  const mk = (geo, mat, n, cast) => { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = !!cast; m.receiveShadow = true; m.setColorAt(0, col(0xffffff)); scene.add(m); return m; };
  if (!QTG){ QTG = [specOf('zelkova'), [qConiferGeo(false), qConiferGeo(true)], [bushGeo(false), bushGeo(true)]]; QTM = nearHole(qTreeMat()); }
  const K = LOW ? .62 : 1; FD.m = { tuft: mk(G.tuft, plant, Math.round(1500 * K)), fl: mk(G.flower, plant, Math.round(260 * K)), rock: mk(G.rock, hard, 160, true), dry: mk(G.dry, hard, 160, true), bush: mk(QTG[2][LOW ? 1 : 0], QTM, 200, true) };
  FD.treeMat = nearHole(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 })); FD.trees = new Map(); FD.mk = mk; FD.K = K;
}
// 나라가 바뀌면 그 나라 나무로
function fdTrees(kind){
  if (FD.trees.has(kind)) return FD.trees.get(kind); let T;
  if (kind === 'q') T = [FD.mk(QTG[0][0], QTM, 60, true), FD.mk(QTG[0][1], QTM, 220), FD.mk(QTG[1][0], QTM, 40, true), FD.mk(QTG[1][1], QTM, 140)];
  else T = [FD.mk(treeShape(kind), FD.treeMat, 80, true), FD.mk(treeShape(kind, true), FD.treeMat, 260)];
  FD.trees.set(kind, T); return T;
}
const _fm = new THREE.Matrix4(), _fq = new THREE.Quaternion(), _fp = new THREE.Vector3(), _fs = new THREE.Vector3(), _fu = new THREE.Vector3(0, 1, 0), _fc = new THREE.Color(), _fw = new THREE.Color(0xffffff);
function fdPut(m, x, z, s, sy, a, c){ if (m.count >= m.instanceMatrix.count) return; _fm.compose(_fp.set(x, groundY(x, z) + .01, z), _fq.setFromAxisAngle(_fu, a), _fs.set(s, sy, s)); m.setMatrixAt(m.count, _fm); m.setColorAt(m.count, c || _fw); m.count++; }
const fdDone = m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.visible = m.count > 0; };
// 가까운 칸을 훑으며 자리마다 정해진 씨앗으로 심는다. 같은 자리에는 늘 같은 것이 난다
function fdScan(layer, cell, R, cx, cz, f){ const i0 = Math.floor((cx - R) / cell), i1 = Math.floor((cx + R) / cell), j0 = Math.floor((cz - R) / cell), j1 = Math.floor((cz + R) / cell); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++){ const x = (i + .15 + fdHash(i, j, layer) * .7) * cell, z = (j + .15 + fdHash(i, j, layer + 50) * .7) * cell, d = Math.hypot(x - cx, z - cz); if (d < R) f(i, j, x, z, d); } }
function fdSmall(A, F, cx, cz){
  const M = FD.m, tR = LOW ? 18 : 26; M.tuft.count = M.fl.count = 0; const base = new THREE.Color(F.tc || 0xffffff);
  if (F.tuft > 0) fdScan(1, LOW ? 1.35 : 1.05, tR, cx, cz, (i, j, x, z, d) => { const n = fdNoise(x * .06, z * .06), h = fdHash(i, j, 3); if (h > F.tuft * (.35 + n) * (1 - d / tR * .5) || !fdOk(A, 1, i, j, x, z, .4)) return; const s = (.8 + fdHash(i, j, 4) * .8) * (1.05 - d / tR * .35); fdPut(M.tuft, x, z, s * 1.15, s * (.8 + n * .7), h * 40, _fc.copy(base).multiplyScalar(.82 + fdHash(i, j, 5) * .4)); });
  if (F.fl) fdScan(2, 2.6, LOW ? 26 : 38, cx, cz, (i, j, x, z) => { if (fdNoise(x * .045 + 20, z * .045) < .52 || fdHash(i, j, 6) > F.fd || !fdOk(A, 2, i, j, x, z, .4)) return; fdPut(M.fl, x, z, .8 + fdHash(i, j, 7) * .4, .75 + fdHash(i, j, 8) * .4, i, _fc.setHex(F.fl[Math.floor(fdNoise(x * .03, z * .03 + 9) * 2.99)])); });
  fdDone(M.tuft); fdDone(M.fl);
}
function fdMid(A, F, cx, cz){
  const M = FD.m, dry = F.g === 'sand', B = dry ? M.dry : M.bush; M.rock.count = M.dry.count = M.bush.count = 0; const rc = { mx: 0xb98a5e, au: 0xb5603a, eg: 0xc9a86e, ke: 0xa08a62, in: 0xa8946c, ru: 0xaab2b8, aq: 0xd8e6ee }[A.key] || 0x8d8d84;
  if (F.bush) fdScan(3, 9, LOW ? 62 : 90, cx, cz, (i, j, x, z) => { if (fdHash(i, j, 11) > F.bush * (.4 + fdNoise(x * .03, z * .03 + 40) * 1.3) || !fdOk(A, 3, i, j, x, z, 1)) return; const s = dry ? .8 + fdHash(i, j, 12) * .9 : .55 + fdHash(i, j, 12) * .6; fdPut(B, x, z, s, s * (.8 + fdHash(i, j, 13) * .4), i * 1.7 + j); });
  if (F.rock) fdScan(4, 13, LOW ? 70 : 105, cx, cz, (i, j, x, z) => { if (fdHash(i, j, 14) > F.rock || !fdOk(A, 4, i, j, x, z, 1.2)) return; const s = .4 + fdHash(i, j, 15) ** 3 * 2.6; fdPut(M.rock, x, z, s, s * (.6 + fdHash(i, j, 16) * .6), i + j * 2.1, _fc.setHex(rc).multiplyScalar(.85 + fdHash(i, j, 17) * .3)); });
  fdDone(M.rock); fdDone(M.dry); fdDone(M.bush);
}
function fdFar(A, F, cx, cz){
  for (const [k, T] of FD.trees) if (k !== F.tree) for (const m of T) if (m.count){ m.count = 0; fdDone(m); } FD.trunks.length = 0; if (!F.tree) return;
  const T = fdTrees(F.tree), q = F.tree === 'q', near = LOW ? 46 : 74; for (const m of T) m.count = 0;
  fdScan(5, 15, LOW ? 150 : 230, cx, cz, (i, j, x, z, d) => { const n = fdNoise(x * .0085, z * .0085); if (fdHash(i, j, 21) > F.d * clamp((n - .3) * 3.4, .06, 1.7) || !fdOk(A, 5, i, j, x, z, 2.6, true)) return; const con = q && fdNoise(x * .006 + 70, z * .006) > .56, s = .8 + fdHash(i, j, 22) * .55, far = d > near ? 1 : 0, m = q ? T[(con ? 2 : 0) + far] : T[far], v = .86 + fdHash(i, j, 23) * .28; fdPut(m.count < m.instanceMatrix.count ? m : T[(con ? 2 : 0) + 1], x, z, s, s * (.92 + fdHash(i, j, 24) * .22), i * 2.3 + j, _fc.setRGB(v, v, v)); if (d < 90) FD.trunks.push({ x, z, r: .42 * s }); });
  for (const m of T) fdDone(m);
}
function fieldFrame(dt){
  FD.wind.value += dt; if (!FD.m) return; const P = player, cx = camera.position.x, cz = camera.position.z, high = camera.position.y > 160;
  FD.t -= dt; if (FD.t <= 0){ FD.t = .12;
    const A = ROOM.cur || high ? null : fdLand(cx, cz), F = A && FIELD[A.key], key = F ? A.key : '';
    if (key !== FD.key){ FD.key = key; FD.p1 = FD.p2 = FD.p3 = null; if (!F){ for (const k in FD.m){ FD.m[k].count = 0; fdDone(FD.m[k]); } for (const T of FD.trees.values()) for (const m of T){ m.count = 0; fdDone(m); } FD.trunks.length = 0; } }
    if (F){ const moved = (p, d) => !p || Math.abs(p.x - cx) > d || Math.abs(p.z - cz) > d;   // 한 번에 한 층씩만 다시 심어 끊기지 않게
      if (moved(FD.p3, 16)){ FD.p3 = { x: cx, z: cz }; fdFar(A, F, cx, cz); } else if (moved(FD.p2, 9)){ FD.p2 = { x: cx, z: cz }; fdMid(A, F, cx, cz); } else if (moved(FD.p1, P.inCar && Math.abs(P.car.vF) > 16 ? 9 : 3.5)){ FD.p1 = { x: cx, z: cz }; fdSmall(A, F, cx, cz); } } }
  // 나무줄기에 부딪히기
  if (FD.trunks.length && !P.dead){ const c = P.inCar && !P.car.t.fly && !P.car.t.plane && !P.car.t.boat ? P.car : null, q = c || (P.inCar ? null : P.pos); if (q && Math.abs((c ? c.y : P.pos.y) - groundY(q.x, q.z)) < 2) for (const t of FD.trunks){ const dx = q.x - t.x, dz = q.z - t.z, r = t.r + (c ? c.t.W * .62 : .34), d = Math.hypot(dx, dz); if (d < r && d > .001){ q.x = t.x + dx / d * r; q.z = t.z + dz / d * r; if (c){ const sp = Math.hypot(c.vx, c.vz); if (sp > 5){ carDamage(c, sp * 1.1, null); sfx('crash', c.x, c.z); } c.vx = c.vx * -.25 + dx / d * 1.5; c.vz = c.vz * -.25 + dz / d * 1.5; } } } }
}
const extrasInitFD = extrasInit;
extrasInit = function(d){ extrasInitFD(d); try { fdInit();
  grain(LM_MAT, 'wall'); if (CITY.mainland) grain(CITY.mainland.material, 'grass'); for (const A of ABROAD) if (A.gmesh) grain(A.gmesh.material, (FIELD[A.key] || {}).g || 'grass'); } catch (e){ console.error('[들판]', e); } };
const updateExtrasFD = updateExtras;
updateExtras = function(dt){ updateExtrasFD(dt); guard('들판', () => fieldFrame(dt)); };
