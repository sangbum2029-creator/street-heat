import * as THREE from 'three';

// ---------- 기본 유틸 ----------
const $ = id => document.getElementById(id);
const IS_TOUCH = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && 'ontouchstart' in window);
const LOW = IS_TOUCH;
const TEST = /[?&]test/.test(location.search) || !!window.__TEST__;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const srnd = mulberry32(20261219);           // 도시 생성용 (항상 같은 도시)
const SR = (a, b) => a + srnd() * (b - a);
const spick = arr => arr[Math.floor(srnd() * arr.length)];
const rand = Math.random;
const RR = (a, b) => a + rand() * (b - a);
const pick = arr => arr[Math.floor(rand() * arr.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
// 이름 뒤에 알맞은 조사 붙이기: J('일본', '을') → '일본을', J('케냐', '을') → '케냐를'
const JOSA = { 을: ['을', '를'], 이: ['이', '가'], 은: ['은', '는'], 과: ['과', '와'], 이에요: ['이에요', '예요'] };
// 영어판(en/)은 build.py가 글을 영어로 바꿔 만든다. 조사는 한국어에서만 붙인다
const EN = document.documentElement.lang === 'en', UP = EN ? '../' : '';
function J(w, p){ const s = String(w); if (EN) return s; const c = s.replace(/[^가-힣0-9a-zA-Z]+$/, '').slice(-1), n = c.charCodeAt(0), b = n >= 0xac00 && n <= 0xd7a3 ? (n - 0xac00) % 28 : /[lr178]/i.test(c) ? 8 : /[mn036]/i.test(c) ? 1 : 0; return s + (p === '으로' ? (b && b !== 8 ? '으로' : '로') : JOSA[p][b ? 0 : 1]); }
function angDiff(a, b){ let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }
const d2 = (ax, az, bx, bz) => (ax - bx) * (ax - bx) + (az - bz) * (az - bz);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _v1 = V3(), _v2 = V3(), _v3 = V3(), _q1 = new THREE.Quaternion(), _m1 = new THREE.Matrix4();
const col = hex => new THREE.Color(hex);

// ---------- 렌더러 / 씬 ----------
const canvas = $('c');
const DR = { scale: 1.5, max: 2, t: 0, n: 0, cool: 3 };   // 자동 해상도
// 화면 효과(블룸·색감)를 쓸 수 있으면 화면 자체의 안티에일리어싱 대신 효과용 버퍼에서 MSAA를 쓴다
const PP_OK = (() => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; const ok = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float')); const lc = g.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); return ok; } catch (e){ return false; } })();
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !PP_OK, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, LOW ? 1.5 : 1.75));
renderer.setSize(innerWidth, innerHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, 0.1, 1600);
const SUN = V3(-0.62, 0.30, -0.72).normalize();
const LIGHT_DIR = SUN.clone();
const FOG_COL = col(0xe9a47a);
scene.fog = new THREE.Fog(FOG_COL, 70, LOW ? 300 : 380);

function makeSky(){
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uFogD: { value: V3(-1, 0, 0) }, uOct: { value: 5 }, uLin: { value: 0 }, uExpo: { value: 1 }, uInI: { value: new THREE.Matrix3() }, uOutI: { value: new THREE.Matrix3() }, sunDir: { value: SUN }, uZen: { value: V3(.16, .27, .52) }, uMid: { value: V3(.62, .52, .66) }, uHor: { value: V3(.98, .66, .46) }, uNight: { value: 0 }, uTime: { value: 0 }, uCloud: { value: .4 }, uRain: { value: 0 }, uFlash: { value: 0 }, moonDir: { value: V3(.5, .4, .6).normalize() } },
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 sunDir, uZen, uMid, uHor, moonDir, uFogD; uniform float uNight, uTime, uCloud, uRain, uFlash, uLin, uExpo, uOct; uniform mat3 uInI, uOutI; varying vec3 vD;
      vec3 s2l(vec3 c){ return mix(pow((c + .055) / 1.055, vec3(2.4)), c / 12.92, vec3(lessThanEqual(c, vec3(.04045)))); }
      vec3 invF(vec3 y){ const float a = .0245786, b = .000090537, cc = .983729, d = .4329510, f = .238081; vec3 A = 1. - y * cc, B = a - y * d, C = -(b + y * f); return (-B + sqrt(max(B * B - 4. * A * C, 0.))) / (2. * A); }
      vec3 invAces(vec3 disp){ vec3 t = clamp(s2l(clamp(disp, 0., 1.)), 0., .985); vec3 v = invF(uOutI * t); return max(uInI * v, 0.) * .6 / uExpo; }
      float h21(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float hn(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hn(i), hn(i + vec2(1., 0.)), f.x), mix(hn(i + vec2(0., 1.)), hn(i + vec2(1., 1.)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ if (float(i) >= uOct) break; v += a * vn(p); p = p * 2.03 + 17.; a *= .5; } return v; }
      void main(){ vec3 d = normalize(vD); float h = d.y;
        vec3 zen = uZen, mid = uMid, hor = uHor;
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, h)); c = mix(c, zen, smoothstep(0.18, 0.75, h)); vec3 fg = uFogD.x < 0. ? hor : uFogD; c = mix(fg, c, smoothstep(-.004, .085, h));
        float s = max(dot(d, sunDir), 0.0);
        c += (vec3(1.0,0.55,0.25) * pow(s, 6.0) * 0.55 * mix(1., smoothstep(-.005, .1, h), smoothstep(.05, .32, sunDir.y) * .92) + vec3(1.0,0.9,0.7) * pow(s, 900.0) * 3.0) * (1. - uNight);
        if (uNight > .01 && h > 0.){ float st = h21(floor(d * 260.)); c += vec3(step(.9972, st) * uNight * smoothstep(0., .25, h) * (.6 + .4 * fract(st * 91.)));
          float m = max(dot(d, moonDir), 0.); c += vec3(.92, .95, 1.) * smoothstep(.9994, .9997, m) * uNight + vec3(.25, .32, .5) * pow(m, 40.) * .35 * uNight; }
        if (h > .015){ vec2 cp = d.xz / (h + .14) * 1.5 + vec2(uTime * .01, uTime * .004); float cl = fbm(cp); float cov = smoothstep(1. - uCloud, 1. - uCloud + .3, cl) * smoothstep(.015, .16, h);
          vec3 cc = mix(vec3(1.), hor * 1.05 + .12, .5); cc = mix(cc, vec3(.1, .12, .18), uNight * .85); cc *= 1. - uRain * .5;
          cc += vec3(1., .66, .38) * pow(max(dot(d, sunDir), 0.), 5.) * (1. - uNight) * .5; cc *= .85 + .15 * smoothstep(.3, .9, cl);
          c = mix(c, cc, cov * .88); }
        c += vec3(.55, .6, .75) * uFlash;
        if (h < 0.0) c = mix(fg, vec3(0.32,0.36,0.44), smoothstep(-.02, -0.3, h));
        gl_FragColor = vec4(uLin > .5 ? invAces(c) : c, 1.0); }`
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), mat);
  m.frustumCulled = false; m.renderOrder = -1;
  return m;
}
const sky = makeSky();
scene.add(sky);
{ // 하늘을 환경맵으로 (차 도장·유리 반사)
  const pm = new THREE.PMREMGenerator(renderer);
  const es = new THREE.Scene(); es.add(makeSky());
  scene.environment = pm.fromScene(es, 0.02).texture;
  pm.dispose();
}
const hemi = new THREE.HemisphereLight(0xa9c4ff, 0x6a5240, 0.55);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffc596, 2.7);
sun.castShadow = true;
sun.shadow.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048);
{ const c = sun.shadow.camera; c.left = -55; c.right = 55; c.top = 55; c.bottom = -55; c.near = 5; c.far = 320; }
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05;
scene.add(sun, sun.target);
function updateSun(px, pz){
  const step = 110 / (LOW ? 1024 : 2048) * 2; // 텍셀 단위로 맞춰 그림자 떨림 줄이기
  px = Math.round(px / step) * step; pz = Math.round(pz / step) * step;
  sun.target.position.set(px, 0, pz);
  sun.position.set(px + LIGHT_DIR.x * 150, Math.max(.08, LIGHT_DIR.y) * 150, pz + LIGHT_DIR.z * 150);
}

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
});

// ---------- 공용 지오메트리 병합 (정점 색 + 스킨 인덱스) ----------
const _gbN = new THREE.Matrix3(), _hexC = new Map(), hexCol = h => { let c = _hexC.get(h); if (!c) _hexC.set(h, c = col(h)); return c; };
// 같은 모양을 수만 번 새로 만들지 않도록 한 번 만든 것을 다시 쓴다. 받은 쪽에서 모양을 바꾸면 안 된다
const _memo = new Map(), memoGeo = (k, f) => { let g = _memo.get(k); if (!g){ g = f(); if (_memo.size < 3000) _memo.set(k, g); } return g; };
const boxG = (...a) => memoGeo('b' + a, () => new THREE.BoxGeometry(...a)), cylG = (...a) => memoGeo('c' + a, () => new THREE.CylinderGeometry(...a)), coneG = (...a) => memoGeo('k' + a, () => new THREE.ConeGeometry(...a)), sphG = (...a) => memoGeo('s' + a, () => new THREE.SphereGeometry(...a));
const UBOX = new THREE.BoxGeometry(1, 1, 1);
// ---------- 도형을 하나로 이어 붙이는 통 ----------
// add()는 무엇을 어디에 놓을지만 적어 두고, 숫자 배열은 그 모양이 화면에 처음 나올 때 한 번에 만든다.
// 그래서 가 보지 않은 나라는 메모리도 시간도 거의 쓰지 않는다. 색과 방향은 한 바이트씩이면 충분하다
const GB_POOL = [], GB_STAT = { made: 0, verts: 0 }, gbF = (cap, icap) => ({ cap, icap, p: new Float32Array(cap * 3), n: new Int8Array(cap * 4), c: new Uint8Array(cap * 4), uv: new Float32Array(cap * 2), idx: new Uint32Array(icap) });
class GeoBuilder {
  constructor(skinned = false){ this.skinned = skinned; this.count = this.ni = this.cap = this.icap = this.qk = this.qn = this.qi = 0; this.p = this.n = this.c = this.uv = this.idx = this.qg = this.qm = this.geo = null; this.hot = false; }
  get size(){ return this.count + this.qn; }
  // 점을 하나씩 찍는 쪽(벽, 길)이 쓰는 배열
  need(v, i){
    if (this.geo) this.wake(); if (!this.p) Object.assign(this, GB_POOL.pop() || gbF(256, 512));
    if (this.count + v > this.cap){ let k = this.cap; while (k < this.count + v) k *= k < 4096 ? 4 : 2; this.cap = k; const n = this.count, up = (a, m) => { const b = new a.constructor(k * m); b.set(a.subarray(0, n * m)); return b; }; this.p = up(this.p, 3); this.n = up(this.n, 4); this.c = up(this.c, 4); this.uv = up(this.uv, 2); }
    if (this.ni + i > this.icap){ let k = this.icap; while (k < this.ni + i) k *= k < 8192 ? 4 : 2; this.icap = k; const b = new Uint32Array(k); b.set(this.idx.subarray(0, this.ni)); this.idx = b; }
  }
  vert(x, y, z, nx, ny, nz, c, u = 0, v = 0){ this.need(1, 0); const i = this.count++, k = i * 3, q = i * 4, p = this.p, n = this.n, C = this.c; p[k] = x; p[k + 1] = y; p[k + 2] = z; n[q] = nx * 127; n[q + 1] = ny * 127; n[q + 2] = nz * 127; C[q] = c.r * 255 + .5; C[q + 1] = c.g * 255 + .5; C[q + 2] = c.b * 255 + .5; C[q + 3] = 255; this.uv[i * 2] = u; this.uv[i * 2 + 1] = v; return i; }
  tri(a, b, c){ this.need(0, 3); const I = this.idx; I[this.ni++] = a; I[this.ni++] = b; I[this.ni++] = c; }
  add(geo, matrix, color, bone = 0, uvScale = null){
    if (this.geo) this.wake(); const e = matrix.elements, c = color instanceof THREE.Color ? color : hexCol(color), n = geo.attributes.position.count; let o = this.qk++ * 18, q = this.qm; if (!q){ q = this.qm = new Float32Array(72); this.qg = []; } if (o + 18 > q.length){ q = new Float32Array(q.length * 2); q.set(this.qm); this.qm = q; }
    q[o] = e[0]; q[o + 1] = e[1]; q[o + 2] = e[2]; q[o + 3] = e[4]; q[o + 4] = e[5]; q[o + 5] = e[6]; q[o + 6] = e[8]; q[o + 7] = e[9]; q[o + 8] = e[10]; q[o + 9] = e[12]; q[o + 10] = e[13]; q[o + 11] = e[14]; q[o + 12] = c.r; q[o + 13] = c.g; q[o + 14] = c.b; q[o + 15] = bone; q[o + 16] = uvScale ? uvScale[0] : 1; q[o + 17] = uvScale ? uvScale[1] : 1;
    if (c.r > 1.001 || c.g > 1.001 || c.b > 1.001) this.hot = true; this.qg.push(geo); this.qn += n; this.qi += geo.index ? geo.index.count : n; return this;
  }
  // 다른 통에 적힌 재료 하나를 그대로 옮겨 적는다
  take(b, k){ const o = this.qk++ * 18; let q = this.qm; if (!q){ q = this.qm = new Float32Array(72); this.qg = []; } if (o + 18 > q.length){ q = new Float32Array(q.length * 2); q.set(this.qm); this.qm = q; } q.set(b.qm.subarray(k * 18, k * 18 + 18), o); const g = b.qg[k], n = g.attributes.position.count; this.qg.push(g); this.qn += n; this.qi += g.index ? g.index.count : n; }
  // 적어 둔 것을 진짜 배열로
  fill(){
    const dn = this.count, di = this.ni, n = dn + this.qn, ni = di + this.qi, P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint8Array(n * 4), F = this.hot ? new Float32Array(n * 4).fill(1) : null, V = new Float32Array(n * 2), I = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), S = this.skinned ? new Uint8Array(n * 4) : null; GB_STAT.made++; GB_STAT.verts += n;
    if (dn){ P.set(this.p.subarray(0, dn * 3)); N.set(this.n.subarray(0, dn * 4)); C.set(this.c.subarray(0, dn * 4)); V.set(this.uv.subarray(0, dn * 2)); I.set(this.idx.subarray(0, di)); if (F) for (let i = 0; i < dn; i++) for (let j = 0; j < 3; j++) F[i * 4 + j] = C[i * 4 + j] / 255; }
    const q = this.qm; let at = dn, io = di;
    for (let k = 0, o = 0; k < this.qk; k++, o += 18){
      const A = this.qg[k].attributes, G = A.position.array, H = A.normal.array, hs = A.normal.itemSize, U = A.uv ? A.uv.array : null, J = this.qg[k].index ? this.qg[k].index.array : null, cnt = A.position.count;
      const a = q[o], b = q[o + 1], c = q[o + 2], d = q[o + 3], e = q[o + 4], f = q[o + 5], g = q[o + 6], h = q[o + 7], l = q[o + 8], tx = q[o + 9], ty = q[o + 10], tz = q[o + 11];
      // 방향은 여인수 행렬로 돌린다 (찌그러뜨린 모양도 바르게)
      const m0 = e * l - h * f, m1 = h * c - b * l, m2 = b * f - e * c, m3 = g * f - d * l, m4 = a * l - g * c, m5 = d * c - a * f, m6 = d * h - g * e, m7 = g * b - a * h, m8 = a * e - d * b, sg = a * m0 + d * m1 + g * m2 < 0 ? -127 : 127;
      const cr = Math.min(1, q[o + 12]) * 255 + .5 | 0, cg = Math.min(1, q[o + 13]) * 255 + .5 | 0, cb = Math.min(1, q[o + 14]) * 255 + .5 | 0;
      for (let i = 0, j = 0, y = 0, w = at * 3, v = at * 4; i < cnt; i++, j += 3, y += hs, w += 3, v += 4){
        const X = G[j], Y = G[j + 1], Z = G[j + 2], nx = H[y], ny = H[y + 1], nz = H[y + 2]; P[w] = a * X + d * Y + g * Z + tx; P[w + 1] = b * X + e * Y + h * Z + ty; P[w + 2] = c * X + f * Y + l * Z + tz;
        const x0 = m0 * nx + m1 * ny + m2 * nz, y0 = m3 * nx + m4 * ny + m5 * nz, z0 = m6 * nx + m7 * ny + m8 * nz, s = sg / (Math.sqrt(x0 * x0 + y0 * y0 + z0 * z0) || 1); N[v] = x0 * s; N[v + 1] = y0 * s; N[v + 2] = z0 * s; C[v] = cr; C[v + 1] = cg; C[v + 2] = cb; C[v + 3] = 255;
      }
      const K = A.color; if (K && !F) for (let i = 0, v = at * 4; i < cnt; i++, v += 4){ C[v] = Math.min(255, K.getX(i) * cr + .5); C[v + 1] = Math.min(255, K.getY(i) * cg + .5); C[v + 2] = Math.min(255, K.getZ(i) * cb + .5); }
      if (F) for (let i = 0, w = at * 4; i < cnt; i++, w += 4){ F[w] = q[o + 12]; F[w + 1] = q[o + 13]; F[w + 2] = q[o + 14]; }
      if (U){ const su = q[o + 16], sv = q[o + 17]; for (let i = 0, w = at * 2; i < cnt * 2; i += 2, w += 2){ V[w] = U[i] * su; V[w + 1] = U[i + 1] * sv; } }
      if (S) for (let i = 0; i < cnt; i++) S[(at + i) * 4] = q[o + 15];
      const ic = J ? J.length : cnt; for (let i = 0; i < ic; i++) I[io + i] = at + (J ? J[i] : i); at += cnt; io += ic;
    }
    const R = { position: new THREE.BufferAttribute(P, 3), normal: new THREE.BufferAttribute(N, 4, true), color: F ? new THREE.BufferAttribute(F, 4) : new THREE.BufferAttribute(C, 4, true), uv: new THREE.BufferAttribute(V, 2) };
    if (S){ const w = new Uint8Array(n * 4); for (let i = 0; i < n * 4; i += 4) w[i] = 255; R.skinIndex = new THREE.BufferAttribute(S, 4); R.skinWeight = new THREE.BufferAttribute(w, 4, true); }
    return [R, new THREE.BufferAttribute(I, 1)];
  }
  // 배열을 만들지 않고 구하는 넉넉한 둘레
  sphere(){
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; const p = this.p, q = this.qm;
    for (let j = 0; j < this.count * 3; j += 3){ const x = p[j], y = p[j + 1], z = p[j + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    for (let k = 0, o = 0; k < this.qk; k++, o += 18){ const g = this.qg[k]; if (!g.boundingBox) g.computeBoundingBox(); const { min: m, max: M } = g.boundingBox, X = (m.x + M.x) / 2, Y = (m.y + M.y) / 2, Z = (m.z + M.z) / 2, u = (M.x - m.x) / 2, v = (M.y - m.y) / 2, w = (M.z - m.z) / 2;
      const cx = q[o] * X + q[o + 3] * Y + q[o + 6] * Z + q[o + 9], cy = q[o + 1] * X + q[o + 4] * Y + q[o + 7] * Z + q[o + 10], cz = q[o + 2] * X + q[o + 5] * Y + q[o + 8] * Z + q[o + 11], ex = Math.abs(q[o]) * u + Math.abs(q[o + 3]) * v + Math.abs(q[o + 6]) * w, ey = Math.abs(q[o + 1]) * u + Math.abs(q[o + 4]) * v + Math.abs(q[o + 7]) * w, ez = Math.abs(q[o + 2]) * u + Math.abs(q[o + 5]) * v + Math.abs(q[o + 8]) * w;
      if (cx - ex < x0) x0 = cx - ex; if (cx + ex > x1) x1 = cx + ex; if (cy - ey < y0) y0 = cy - ey; if (cy + ey > y1) y1 = cy + ey; if (cz - ez < z0) z0 = cz - ez; if (cz + ez > z1) z1 = cz + ez; }
    return x1 < x0 ? new THREE.Sphere(new THREE.Vector3(), 0) : new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2);
  }
  build(){
    if (this.geo) return this.geo.clone();
    const g = new THREE.BufferGeometry(), set = (k, v) => Object.defineProperty(g, k, { configurable: true, enumerable: true, writable: true, value: v }), make = () => { const [A, I] = this.fill(); set('attributes', A); set('index', I); this.p = this.n = this.c = this.uv = this.idx = this.qg = this.qm = null; };
    g.boundingSphere = this.sphere(); if (this.p && this.cap > this.count * 1.1 + 64){ const s = { cap: this.cap, icap: this.icap, p: this.p, n: this.n, c: this.c, uv: this.uv, idx: this.idx }, k = this.count; this.p = s.p.slice(0, k * 3); this.n = s.n.slice(0, k * 4); this.c = s.c.slice(0, k * 4); this.uv = s.uv.slice(0, k * 2); this.idx = s.idx.slice(0, this.ni); this.cap = k; this.icap = this.ni; if (!started && s.cap >= 4096 && GB_POOL.length < 6) GB_POOL.push(s); }
    Object.defineProperty(g, 'attributes', { configurable: true, enumerable: true, get(){ make(); return g.attributes; }, set: v => set('attributes', v) }); Object.defineProperty(g, 'index', { configurable: true, enumerable: true, get(){ make(); return g.index; }, set: v => set('index', v) });
    this.geo = g; g._gb = this; return g;
  }
  // 한 번 지은 통에 더 더하는 드문 경우: 지금까지의 모양을 하나의 재료로 삼는다
  wake(){ const g = this.geo; this.geo = null; g.attributes; Object.assign(this, { count: 0, ni: 0, cap: 0, icap: 0, qk: 0, qn: 0, qi: 0, p: null, qm: null, qg: null }); this.add(g, new THREE.Matrix4(), 0xffffff); }
}
// 더하면서 점을 직접 고치는 나무용 통. 소수로 바로 적는다
class GeoRaw {
  constructor(){ this.count = 0; this.p = []; this.n = []; this.c = []; this.uv = []; this.idx = []; }
  add(geo, m, c){ const A = geo.attributes, b = this.count, nm = new THREE.Matrix3().getNormalMatrix(m), v = new THREE.Vector3(); for (let i = 0; i < A.position.count; i++){ v.fromBufferAttribute(A.position, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(A.normal, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(c.r, c.g, c.b); this.uv.push(A.uv ? A.uv.getX(i) : 0, A.uv ? A.uv.getY(i) : 0); } if (geo.index) for (let i = 0; i < geo.index.count; i++) this.idx.push(b + geo.index.getX(i)); else for (let i = 0; i < A.position.count; i++) this.idx.push(b + i); this.count += A.position.count; return this; }
  build(){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setIndex(this.idx); g.computeBoundingSphere(); return g; }
}
const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(sx, sy, sz));

// ---------- 입력 상태 ----------
const keys = Object.create(null);
const inp = { grenPress: false, camPress: false, nitro: false, fire: false, aim: false, aimToggle: false, lookX: 0, lookY: 0, mx: 0, my: 0, jump: false, carPress: false, reloadPress: false, swapPress: 0, brake: false, horn: false, sprint: false };
let SENS = 1;
let paused = true, started = false;
