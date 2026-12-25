// =================== 손끝: 탄피, 발소리, 엔진, 거리의 소리 ===================
// ---------- 탄피가 나오는 총 ----------
const SHELL_OF = { pistol: 0, smg: 0, rifle: 1, sniper: 1, shotgun: 2, lmg: 1, mg: 1 }, playerShootFL = playerShoot;
playerShoot = function(w){ playerShootFL(w); const k = SHELL_OF[player.cur], l = MZ.last; if (k === undefined || w.silent || player.inCar || !l || l.t !== gameT || !l.d) return; fxShell(l.p, l.d, k); };
// ---------- 물살: 배가 지나간 자리에 하얀 거품 길이 퍼졌다가 사라진다 ----------
const WAKE = { L: [], n: LOW ? 46 : 84, max: LOW ? 2 : 4, mat: null }, WAKE_U = [-1, -.8, -.42, 0, .42, .8, 1];
function wakeMat(){ return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uL: { value: new THREE.Color(1, 1, 1) }, uF: { value: new THREE.Color() }, uD: { value: new THREE.Vector2(70, 380) } },
  vertexShader: `attribute vec4 w; varying vec4 vW; varying vec3 vP; varying float vZ; void main(){ vW = w; vP = position; vec4 m = viewMatrix * vec4(position, 1.); vZ = -m.z; gl_Position = projectionMatrix * m; }`,
  fragmentShader: `uniform vec3 uL, uF; uniform vec2 uD; varying vec4 vW; varying vec3 vP; varying float vZ;
    float h(vec2 p){ p = fract(p * vec2(.1031, .1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
    void main(){ float u = abs(vW.x), age = vW.y, hw = vW.z, k = vW.w, m = u * hw;
      float foam = n(vP.xz * 1.3) * .4 + n(vP.xz * 3.1 + 7.) * .34 + n(vP.xz * 7.7) * .26;
      float churn = (1. - smoothstep(.25, 1.05, m / (.62 * k + .16 * age + .25))) * exp(-age * .42), arm = smoothstep(.7, .9, u) * (1. - smoothstep(.94, 1., u)) * exp(-age * .55) * .8, fill = (1. - smoothstep(.6, .95, u)) * exp(-age * .8) * .22;
      float q = clamp(churn * 1.1 + arm + fill, 0., 1.) * min(1., k), fo = clamp((foam - .24) * 2., 0., 1.), a = smoothstep(1. - q * .84, 1.3 - q * .84, fo) * .9 + churn * .16;
      vec3 c = mix(uL * (.82 + .18 * foam), uF, smoothstep(uD.x, uD.y, vZ)); gl_FragColor = vec4(c, a * .92 * (1. - smoothstep(6., 7.4, age)));
      #include <colorspace_fragment>
    }` }); }
class Wake {
  constructor(){ const n = WAKE.n, g = this.g = new THREE.BufferGeometry(), I = []; this.p = new Float32Array(n * 21); this.w = new Float32Array(n * 28); g.setAttribute('position', this.pa = new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('w', this.wa = new THREE.BufferAttribute(this.w, 4).setUsage(THREE.DynamicDrawUsage)); for (let i = 0; i < n - 1; i++) for (let j = 0; j < 6; j++){ const a = i * 7 + j; I.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); } g.setIndex(I); g.setDrawRange(0, 0); this.m = new THREE.Mesh(g, WAKE.mat); this.m.frustumCulled = false; this.m.renderOrder = 2; scene.add(this.m); this.T = []; this.c = null; }
  step(dt, c){
    const T = this.T; for (const q of T) q.t += dt; while (T.length && T[T.length - 1].t > 7.4) T.pop(); if (c){ const s = Math.sin(c.yaw), o = Math.cos(c.yaw), L = c.t.L * .44, x = c.x - s * L, z = c.z - o * L, v = Math.hypot(c.vx, c.vz), k = clamp((v - 2) / 9, 0, 1.25) * clamp(c.t.W / 2, .5, 2.2), h = T[0], q = { x, z, s, o, t: 0, w: c.t.W * .46, k: k * (c.y < SEA_Y + 1.1 ? 1 : 0) }; if (!h || !h.on || Math.hypot(x - h.x0, z - h.z0) > Math.max(1, v * (7.4 / WAKE.n))){ if (T.length >= WAKE.n) T.pop(); q.on = 1; q.x0 = x; q.z0 = z; T.unshift(q); } else Object.assign(h, q, { on: 1 }); }
    const n = T.length; let i = 0; for (const q of T){ const hw = q.w + q.t * (.9 + .55 * Math.min(1.6, q.k)); for (let j = 0; j < 7; j++){ const a = i * 7 + j, u = WAKE_U[j]; this.p[a * 3] = q.x + q.o * u * hw; this.p[a * 3 + 1] = SEA_Y + .07; this.p[a * 3 + 2] = q.z - q.s * u * hw; this.w[a * 4] = u; this.w[a * 4 + 1] = q.t; this.w[a * 4 + 2] = hw; this.w[a * 4 + 3] = i === n - 1 ? 0 : q.k; } i++; }
    this.g.setDrawRange(0, Math.max(0, n - 1) * 36); this.pa.needsUpdate = this.wa.needsUpdate = true; this.m.visible = n > 1;
  }
}
function wakeFrame(dt){
  const C = camera.position, Q = []; if (!ROOM.cur) for (const c of cars) if ((c.t.boat || c.wet) && !c.dead && c.group.visible && c.type !== 'warship' && Math.hypot(c.vx, c.vz) > 2.5){ const d = Math.hypot(c.x - C.x, c.z - C.z); if (d < 190) Q.push([d, c]); } if (!Q.length && !WAKE.L.length) return; Q.sort((a, b) => a[0] - b[0]);
  if (!WAKE.mat) WAKE.mat = wakeMat(); const W = Q.slice(0, WAKE.max).map(q => q[1]); for (const w of WAKE.L) if (w.c && !W.includes(w.c)) w.c = null; for (const c of W) if (!WAKE.L.some(w => w.c === c)){ let w = WAKE.L.find(q => !q.c && !q.T.length); if (!w && WAKE.L.length < WAKE.max) WAKE.L.push(w = new Wake()); if (w) w.c = c; }
  const u = WAKE.mat.uniforms, f = scene.fog; u.uL.value.copy(sun.color).multiplyScalar(.5 * Math.min(1.2, sun.intensity)).addScalar(.16 + .3 * ENV.day); if (f){ u.uF.value.copy(f.color); u.uD.value.set(f.near, f.far); } for (const w of WAKE.L) if (w.c || w.T.length) w.step(dt, w.c); else w.m.visible = false;
}
const updateExtrasWK = updateExtras; updateExtras = function(dt){ updateExtrasWK(dt); guard('물살', () => wakeFrame(dt)); };
