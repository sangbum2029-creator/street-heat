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
    uniforms: { uOct: { value: 5 }, uLin: { value: 0 }, uExpo: { value: 1 }, uInI: { value: new THREE.Matrix3() }, uOutI: { value: new THREE.Matrix3() }, sunDir: { value: SUN }, uZen: { value: V3(.16, .27, .52) }, uMid: { value: V3(.62, .52, .66) }, uHor: { value: V3(.98, .66, .46) }, uNight: { value: 0 }, uTime: { value: 0 }, uCloud: { value: .4 }, uRain: { value: 0 }, uFlash: { value: 0 }, moonDir: { value: V3(.5, .4, .6).normalize() } },
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 sunDir, uZen, uMid, uHor, moonDir; uniform float uNight, uTime, uCloud, uRain, uFlash, uLin, uExpo, uOct; uniform mat3 uInI, uOutI; varying vec3 vD;
      vec3 s2l(vec3 c){ return mix(pow((c + .055) / 1.055, vec3(2.4)), c / 12.92, vec3(lessThanEqual(c, vec3(.04045)))); }
      vec3 invF(vec3 y){ const float a = .0245786, b = .000090537, cc = .983729, d = .4329510, f = .238081; vec3 A = 1. - y * cc, B = a - y * d, C = -(b + y * f); return (-B + sqrt(max(B * B - 4. * A * C, 0.))) / (2. * A); }
      vec3 invAces(vec3 disp){ vec3 t = clamp(s2l(clamp(disp, 0., 1.)), 0., .985); vec3 v = invF(uOutI * t); return max(uInI * v, 0.) * .6 / uExpo; }
      float h21(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float hn(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hn(i), hn(i + vec2(1., 0.)), f.x), mix(hn(i + vec2(0., 1.)), hn(i + vec2(1., 1.)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ if (float(i) >= uOct) break; v += a * vn(p); p = p * 2.03 + 17.; a *= .5; } return v; }
      void main(){ vec3 d = normalize(vD); float h = d.y;
        vec3 zen = uZen, mid = uMid, hor = uHor;
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, h)); c = mix(c, zen, smoothstep(0.18, 0.75, h));
        float s = max(dot(d, sunDir), 0.0);
        c += (vec3(1.0,0.55,0.25) * pow(s, 6.0) * 0.55 + vec3(1.0,0.9,0.7) * pow(s, 900.0) * 3.0) * (1. - uNight);
        if (uNight > .01 && h > 0.){ float st = h21(floor(d * 260.)); c += vec3(step(.9972, st) * uNight * smoothstep(0., .25, h) * (.6 + .4 * fract(st * 91.)));
          float m = max(dot(d, moonDir), 0.); c += vec3(.92, .95, 1.) * smoothstep(.9994, .9997, m) * uNight + vec3(.25, .32, .5) * pow(m, 40.) * .35 * uNight; }
        if (h > .015){ vec2 cp = d.xz / (h + .14) * 1.5 + vec2(uTime * .01, uTime * .004); float cl = fbm(cp); float cov = smoothstep(1. - uCloud, 1. - uCloud + .3, cl) * smoothstep(.015, .16, h);
          vec3 cc = mix(vec3(1.), hor * 1.05 + .12, .5); cc = mix(cc, vec3(.1, .12, .18), uNight * .85); cc *= 1. - uRain * .5;
          cc += vec3(1., .66, .38) * pow(max(dot(d, sunDir), 0.), 5.) * (1. - uNight) * .5; cc *= .85 + .15 * smoothstep(.3, .9, cl);
          c = mix(c, cc, cov * .88); }
        c += vec3(.55, .6, .75) * uFlash;
        if (h < 0.0) c = mix(hor, vec3(0.32,0.36,0.44), smoothstep(0.0, -0.25, h));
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
class GeoBuilder {
  constructor(skinned = false){ this.p = []; this.n = []; this.c = []; this.si = []; this.idx = []; this.uv = []; this.skinned = skinned; this.count = 0; }
  add(geo, matrix, color, bone = 0, uvScale = null){
    const g = geo.index ? geo : geo; const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
    const nm = new THREE.Matrix3().getNormalMatrix(matrix); const c = color instanceof THREE.Color ? color : col(color);
    const base = this.count; const v = V3(), nn = V3();
    for (let i = 0; i < pos.count; i++){
      v.fromBufferAttribute(pos, i).applyMatrix4(matrix); this.p.push(v.x, v.y, v.z);
      nn.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); this.n.push(nn.x, nn.y, nn.z);
      this.c.push(c.r, c.g, c.b);
      if (this.skinned) this.si.push(bone);
      if (uv) this.uv.push(uv.getX(i) * (uvScale ? uvScale[0] : 1), uv.getY(i) * (uvScale ? uvScale[1] : 1)); else this.uv.push(0, 0);
    }
    if (g.index){ for (let i = 0; i < g.index.count; i++) this.idx.push(base + g.index.getX(i)); }
    else { for (let i = 0; i < pos.count; i++) this.idx.push(base + i); }
    this.count += pos.count;
    return this;
  }
  build(){
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    if (this.skinned){
      const si = new Uint16Array(this.count * 4), sw = new Float32Array(this.count * 4);
      for (let i = 0; i < this.count; i++){ si[i * 4] = this.si[i]; sw[i * 4] = 1; }
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
      g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    }
    g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere();
    return g;
  }
}
const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(sx, sy, sz));

// ---------- 입력 상태 ----------
const keys = Object.create(null);
const inp = { grenPress: false, camPress: false, nitro: false, fire: false, aim: false, aimToggle: false, lookX: 0, lookY: 0, mx: 0, my: 0, jump: false, carPress: false, reloadPress: false, swapPress: 0, brake: false, horn: false, sprint: false };
let SENS = 1;
let paused = true, started = false;
