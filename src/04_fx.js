// =================== 이펙트: 연기, 불꽃, 불똥, 파편, 물, 눈가루 ===================
// 그림판 한 장(4×4칸)을 켤 때 계산해서 그려 두고, 알갱이마다 칸과 기울기와 빛을 정해 한 번에 그린다. 연기는 해와 폭발 빛을 받아 덩어리져 보인다
const FXC = { smoke: 0, flame: 4, glow: 8, streak: 9, star: 10, jet: 11, chip: 12, splash: 13, powder: 14, ring: 15 };
const FXT = (() => {
  const C = 128, S = C * 4, D = new Uint8Array(S * S * 4), R = mulberry32(4207), P = new Float32Array(4096).map(() => R()), sm = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, at = (a, b) => P[(a & 63) + (b & 63) * 64];
  const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), a = at(xi, yi), b = at(xi, yi + 1); return (a + (at(xi + 1, yi) - a) * p) * (1 - q) + (b + (at(xi + 1, yi + 1) - b) * p) * q; };
  const fbm = (x, y, o) => { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++){ s += a * vn(x, y); n += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s / n; };
  const cell = (k, f) => { const ox = (k & 3) * C, oy = (k >> 2) * C; for (let y = 0; y < C; y++) for (let x = 0; x < C; x++){ const q = f((x + .5) / C * 2 - 1, (y + .5) / C * 2 - 1, x, y), i = ((oy + y) * S + ox + x) * 4; for (let j = 0; j < 4; j++) D[i + j] = Math.max(0, Math.min(255, q[j] * 255 + .5)); } };
  // 높이 그림에서 기울기를 구해 빛을 받게 한다
  const bumps = (k, H, al, ao) => { const h = (x, y) => H[Math.max(0, Math.min(C - 1, y)) * C + Math.max(0, Math.min(C - 1, x))]; cell(k, (u, v, x, y) => { const dx = (h(x - 1, y) - h(x + 1, y)) * C / 4, dy = (h(x, y - 1) - h(x, y + 1)) * C / 4, l = 1 / Math.sqrt(dx * dx + dy * dy + 1); return [dx * l * .5 + .5, dy * l * .5 + .5, ao(h(x, y), u, v), al(h(x, y), u, v)]; }); };
  for (let s = 0; s < 4; s++){
    const B = [[0, 0, .5]]; for (let i = 0; i < 13; i++){ const a = i / 13 * 6.283 + R(), d = .22 + R() * .34; B.push([Math.cos(a) * d, Math.sin(a) * d, .2 + R() * .2]); } const H = new Float32Array(C * C);
    for (let y = 0; y < C; y++) for (let x = 0; x < C; x++){ const u = (x + .5) / C * 2 - 1, v = (y + .5) / C * 2 - 1, w = (fbm(u * 2.6 + s * 9, v * 2.6, 4) - .5) * .34, p = u + w, q = v + (fbm(u * 2.6 + 31, v * 2.6 + s * 7, 4) - .5) * .34; let t = 0; for (const [a, b, r] of B){ const z = r * r - (p - a) * (p - a) - (q - b) * (q - b); if (z > 0) t += Math.pow(z, 2.5); } H[y * C + x] = Math.pow(t, .2) * (.86 + fbm(u * 7 + s * 3, v * 7, 3) * .28); }
    bumps(s, H, (h, u, v) => sm(.0, .42, h) * (1 - sm(.78, 1, Math.hypot(u, v))), h => .42 + Math.min(1, h * 1.5) * .58);
    cell(4 + s, (u, v) => { const wx = (fbm(u * 1.8 + s * 5 + 3, v * 1.8, 4) - .5) * .9, wy = (fbm(u * 1.8, v * 1.8 + s * 5 + 11, 4) - .5) * .9, r = Math.hypot(u + wx * .55, v + wy * .55), n = fbm((u + wx) * 2.4 + s * 13, (v + wy) * 2.4, 5), h = Math.max(0, Math.min(1, (1 - r * 1.1) * .66 + (n - .46) * 2.1)) * (1 - sm(.78, .98, Math.hypot(u, v))); return [h, n, 0, sm(0, .16, h)]; });
  }
  cell(8, (u, v) => { const r = u * u + v * v; return [1, 1, 1, Math.sqrt(Math.exp(-5 * r) * Math.max(0, 1 - r) ** 2)]; });
  cell(9, (u, v) => [1, 1, 1, Math.sqrt(Math.exp(-v * v * 9) * sm(-1, .7, u) * (1 - sm(.84, 1, u)) * (1 - sm(.7, 1, Math.abs(v))))]);
  { const L = [...Array(7)].map((_, i) => [i / 7 * 6.283 + (R() - .5) * .5, .2 + R() * .12, .5 + R() * .48]); cell(10, (u, v) => { const r = Math.hypot(u, v), a = Math.atan2(v, u); let l = .3; for (const [t, w, n] of L){ const d = Math.abs(((a - t + 9.4248) % 6.2832) - 3.1416); l = Math.max(l, n * Math.exp(-(d * d) / (w * w))); } l *= .9 + fbm(u * 6, v * 6, 3) * .2; const h = Math.max(0, 1 - r / l); return [Math.min(1, h * 1.5), 1, 1, sm(0, .3, h)]; }); }
  cell(11, (u, v) => { const x = (u + 1) / 2, w = .62 * Math.pow(Math.max(0, 1 - x), .75) * Math.pow(x + .03, .32) * (.72 + fbm(u * 3.4 + 4, v * 3.4, 4) * .56), h = Math.max(0, 1 - Math.abs(v + (fbm(u * 3, 7, 3) - .5) * .16) / Math.max(w, 1e-3)); return [Math.min(1, h * (1.25 - x * .75)), 1, 1, sm(0, .32, h) * sm(0, .04, x)]; });
  { const V = [...Array(6)].map((_, i) => [i / 6 * 6.283 + (R() - .5) * .7, .5 + R() * .42]).map(([a, r]) => [Math.cos(a) * r, Math.sin(a) * r]); cell(12, (u, v) => { let d = 1, f = 0; for (let i = 0; i < 6; i++){ const [a, b] = V[i], [c, e] = V[(i + 1) % 6], z = ((c - a) * (v - b) - (e - b) * (u - a)) / Math.hypot(c - a, e - b); if (z < d){ d = z; f = i; } } return [.5 + Math.cos(f * 2.4) * .34, .5 + Math.sin(f * 2.4) * .34, .7 + (f % 3) * .15, sm(-.02, .05, d)]; }); }
  const drops = (k, n, r0, r1, haze) => { const H = new Float32Array(C * C), A = new Float32Array(C * C); for (let i = 0; i < n; i++){ const a = R() * 6.283, d = Math.pow(R(), 1.35) * .86, cx = (Math.cos(a) * d + 1) / 2 * C, cy = (Math.sin(a) * d + 1) / 2 * C, r = (r0 + R() * R() * (r1 - r0)) * (1.15 - d * .7) * C; for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(C, cy + r + 1); y++) for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(C, cx + r + 1); x++){ const z = 1 - ((x - cx) ** 2 + (y - cy) ** 2) / (r * r); if (z > 0){ const j = y * C + x; H[j] = Math.max(H[j], Math.sqrt(z) * r / C); A[j] = Math.max(A[j], sm(0, .35, z)); } } } bumps(k, H, (h, u, v) => 0, () => .85); const ox = (k & 3) * C, oy = (k >> 2) * C; for (let y = 0; y < C; y++) for (let x = 0; x < C; x++){ const u = (x + .5) / C * 2 - 1, v = (y + .5) / C * 2 - 1, r = Math.hypot(u, v); D[((oy + y) * S + ox + x) * 4 + 3] = Math.min(1, A[y * C + x] + haze * Math.max(0, 1 - r * 1.15) * fbm(u * 4, v * 4 + k, 3) * 1.6) * (1 - sm(.9, 1, r)) * 255; } };
  drops(13, 34, .012, .07, .1); drops(14, 90, .01, .05, .75);
  cell(15, (u, v) => { const r = Math.hypot(u, v); return [1, 1, 1, Math.min(1, Math.exp(-(((r - .84) / .06) ** 2)) + (r < .84 ? Math.pow(r / .84, 5) * .32 : 0)) * (1 - sm(.94, 1, r))]; });
  const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
class Puffs {
  constructor(max){
    this.max = max; this.n = 0; for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz', 'life', 'ml', 's0', 's1', 'a0', 'gr', 'dr', 'rot', 'rv', 'k', 'add', 'em', 'st', 'gy', 'r', 'g', 'b', 'w', 'd']) this[k] = new Float32Array(max); this.ord = new Uint16Array(max); this.cnt = new Uint16Array(257); this.bk = new Uint8Array(max);
    const g = this.geo = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.A = {};
    for (const [k, n] of [['iP', 4], ['iV', 4], ['iC', 4], ['iK', 4], ['iG', 2]]){ const a = this.A[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.instanceCount = 0;
    this.U = { map: { value: FXT }, uL: { value: V3(0, 1, 0) }, uS: { value: new THREE.Color(1, 1, 1) }, uA: { value: new THREE.Color(.5, .5, .5) }, uB: { value: new THREE.Color(.3, .3, .3) }, uX: { value: new THREE.Vector4() }, fogC: { value: new THREE.Color() }, fogR: { value: new THREE.Vector2(70, 400) } };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
      vertexShader: `attribute vec4 iP, iV, iC, iK; attribute vec2 iG; varying vec2 vU, vR; varying vec4 vC, vK; varying vec3 vP; varying float vT, vF;
        void main(){ vec4 mv = viewMatrix * vec4(iP.xyz, 1.); float s = iP.w * .5; vec2 q = position.xy; vC = iC; vK = iK; vT = iG.y; vF = smoothstep(.2, .9 + s * .7, -mv.z);
          if (iV.w > 0.){ vec3 a = (viewMatrix * vec4(iV.xyz, 0.)).xyz, d = normalize(mv.xyz); float L = length(a); vec3 u = L > 1e-4 ? a / L : vec3(1., 0., 0.), p = u - d * dot(u, d); float l = length(p); p = l > 1e-3 ? p / l : vec3(1., 0., 0.); vec3 w = normalize(cross(p, d)); mv.xyz += a * q.x + p * q.x * s + w * q.y * s; vR = vec2(1., 0.); if (iV.w > 1.5) mv.xyz += a + p * s * .6; }
          else { float c = cos(iK.y), n = sin(iK.y); mv.xy += vec2(q.x * c - q.y * n, q.x * n + q.y * c) * s; vR = vec2(c, n); }
          float k = iK.x; vU = (vec2(mod(k, 4.), floor(k / 4. + .001)) + .5 + q * .492) / 4.; vP = mv.xyz;
          float wy = cameraPosition.y + dot(viewMatrix[1].xyz, mv.xyz); if (iP.w > .7) vF *= clamp((wy - iG.x) / (s * .55) + .06, 0., 1.); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 uL, uS, uA, uB, fogC; uniform vec4 uX; uniform vec2 fogR; varying vec2 vU, vR; varying vec4 vC, vK; varying vec3 vP; varying float vT, vF;
        vec3 heat(float k){ return mix(mix(vec3(.2, .014, .002), vec3(1.7, .34, .026), smoothstep(.0, .4, k)), mix(vec3(3.1, 1.02, .12), vec3(5.6, 3.5, 1.35), smoothstep(.66, 1., k)), smoothstep(.34, .8, k)); }
        void main(){ vec4 t = texture2D(map, vU); float k = vK.x, a, add = vK.z; vec3 c;
          if (k > 3.5 && k < 7.5 || k > 9.5 && k < 11.5){ float h = clamp(t.r * 1.3 - vT * (k < 7.5 ? 1.05 : .5), 0., 1.); a = smoothstep(.015, .3, h) * t.a; c = heat(h); if (vK.w > 0.) c = vC.rgb * dot(c, vec3(.4, .5, .3)) * vK.w; }
          else if (k > 7.5 && k < 9.5 || k > 14.5){ a = t.a * (k < 9.5 ? t.a : 1.) * (1. - vT * vT); c = vC.rgb * vK.w; }
          else { vec2 n2 = t.rg * 2. - 1.; vec3 n = vec3(n2.x * vR.x - n2.y * vR.y, n2.x * vR.y + n2.y * vR.x, 0.); n.z = sqrt(max(.02, 1. - dot(n.xy, n.xy))); bool sm = k < 3.5; float e = sm ? vT * .3 + smoothstep(.35, 1., vT) * .55 : 0.;
            a = sm ? smoothstep(e, e + .38, t.a) * min(1., vT * 12. + .25) * (1. - smoothstep(.7, 1., vT)) : t.a * (1. - vT * vT * vT); float l = clamp(dot(n, uL) * .62 + .38, 0., 1.), up = dot(n, viewMatrix[1].xyz) * .5 + .5; c = vC.rgb * (uS * l * l * t.b + mix(uB, uA, up) * (.45 + .55 * t.b));
            vec3 x = uX.xyz - vP; float d2 = dot(x, x); c += vC.rgb * vec3(1., .42, .12) * uX.w * (.35 + .65 * max(0., dot(n, x / sqrt(d2 + .01)))) / (1. + d2 * .16);
            if (vK.w > 0.) c += sm ? heat(clamp(vK.w * (1. - vT * 4.2) * (1.42 - t.b * 1.15), 0., 1.)) * smoothstep(.24, .1, vT) * .8 : vC.rgb * pow(max(0., dot(n, uL)), 6.) * vK.w * uS; }
          a *= vC.a * vF; if (a < .003) discard; float f = clamp((length(vP) - fogR.x) / (fogR.y - fogR.x), 0., 1.); c = mix(c, fogC, f * (1. - add * .8));
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1. - add)); }` });
    this.pts = new THREE.Mesh(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 5; scene.add(this.pts);
  }
  // k 그림 칸, a0 진하기, gr 떨어지는 힘, dr 느려지는 정도. o: rv 도는 빠르기, add 빛처럼 더하기, em 밝기, st 달리는 쪽으로 늘이기(초), len 늘이는 길이(m), gy 땅 높이, w 기다렸다 나오기(초)
  put(k, x, y, z, vx, vy, vz, ml, s0, s1, c, a0 = 1, gr = 0, dr = 0, o){
    if (this.n >= this.max) return; const i = this.n++; this.x[i] = x; this.y[i] = y; this.z[i] = z; this.vx[i] = vx; this.vy[i] = vy; this.vz[i] = vz; this.life[i] = 0; this.ml[i] = ml; this.s0[i] = s0; this.s1[i] = s1; this.a0[i] = a0; this.gr[i] = gr; this.dr[i] = dr; this.k[i] = k; this.r[i] = c.r; this.g[i] = c.g; this.b[i] = c.b;
    this.rot[i] = o && o.rot !== undefined ? o.rot : rand() * 6.283; this.rv[i] = o && o.rv !== undefined ? o.rv : RR(-.8, .8); this.add[i] = o && o.add || 0; this.em[i] = o && o.em || 0; this.st[i] = o ? o.len ? -o.len : o.st || 0 : 0; this.w[i] = o && o.w || 0; this.gy[i] = o && o.gy !== undefined ? o.gy : (gr > 0 || s1 > .7) && player && y < 60 ? groundY(x, z) : -1e4;
  }
  copy(a, b){ if (a !== b) for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz', 'life', 'ml', 's0', 's1', 'a0', 'gr', 'dr', 'rot', 'rv', 'k', 'add', 'em', 'st', 'gy', 'r', 'g', 'b', 'w']) this[k][b] = this[k][a]; }
  update(dt){
    let i = 0; while (i < this.n){
      if (this.w[i] > 0){ this.w[i] -= dt; i++; continue; } if ((this.life[i] += dt) >= this.ml[i]){ this.copy(this.n - 1, i); this.n--; continue; }
      const q = this.dr[i] ? Math.exp(-this.dr[i] * dt) : 1; this.vy[i] -= this.gr[i] * dt; this.vx[i] *= q; this.vy[i] *= q; this.vz[i] *= q; this.x[i] += this.vx[i] * dt; this.y[i] += this.vy[i] * dt; this.z[i] += this.vz[i] * dt; this.rot[i] += this.rv[i] * dt;
      if (this.gr[i] > 0 && this.y[i] < this.gy[i] + .04){ this.y[i] = this.gy[i] + .04; this.vy[i] *= -.34; this.vx[i] *= .6; this.vz[i] *= .6; this.rv[i] *= .5; } i++;
    }
  }
  // 먼 것부터 그리도록 거리로 나눠 담는다
  draw(){
    camera.updateMatrixWorld(); const E = camera.matrixWorld.elements, cx = E[12], cy = E[13], cz = E[14], fx = -E[8], fy = -E[9], fz = -E[10], { cnt, bk, ord, A } = this, P = A.iP.array, V = A.iV.array, Q = A.iC.array, K = A.iK.array, G = A.iG.array; cnt.fill(0); let m = 0;
    for (let i = 0; i < this.n; i++){ const d = this.w[i] > 0 ? -1 : (this.x[i] - cx) * fx + (this.y[i] - cy) * fy + (this.z[i] - cz) * fz; if (d < -this.s1[i] || d > 420){ bk[i] = 255; this.d[i] = -9; continue; } this.d[i] = d; const b = 254 - Math.min(254, Math.log2(Math.max(d, 0) + 1) * 29 | 0); bk[i] = b; cnt[b + 1]++; m++; }
    for (let b = 1; b < 257; b++) cnt[b] += cnt[b - 1]; for (let i = 0; i < this.n; i++) if (this.d[i] !== -9) ord[cnt[bk[i]]++] = i;
    for (let j = 0; j < m; j++){
      const i = ord[j], t = this.life[i] / this.ml[i], k = this.k[i], e = k < 7.5 ? 1 - (1 - t) * (1 - t) : t, a = j * 4, st = this.st[i]; P[a] = this.x[i]; P[a + 1] = this.y[i]; P[a + 2] = this.z[i]; P[a + 3] = this.s0[i] + (this.s1[i] - this.s0[i]) * e;
      if (st){ const vx = this.vx[i], vy = this.vy[i], vz = this.vz[i], l = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1, h = st < 0 ? -st * .5 / l : st * .5; V[a] = vx * h; V[a + 1] = vy * h; V[a + 2] = vz * h; V[a + 3] = st < 0 ? 2 : 1; } else V[a + 3] = 0;
      Q[a] = this.r[i]; Q[a + 1] = this.g[i]; Q[a + 2] = this.b[i]; Q[a + 3] = this.a0[i]; K[a] = k; K[a + 1] = this.rot[i]; K[a + 2] = this.add[i]; K[a + 3] = this.em[i]; G[j * 2] = this.gy[i]; G[j * 2 + 1] = t;
    }
    this.geo.instanceCount = m; this.pts.visible = m > 0; if (m) for (const k in A){ A[k].clearUpdateRanges && A[k].clearUpdateRanges(); A[k].addUpdateRange && A[k].addUpdateRange(0, m * A[k].itemSize); A[k].needsUpdate = true; }
    const U = this.U, I = sun.intensity * (sun.visible ? 1 : 0); U.uL.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(camera.matrixWorldInverse); U.uS.value.copy(sun.color).multiplyScalar(I * .4); U.uA.value.copy(hemi.color).multiplyScalar(hemi.intensity * .62); { const q = .035 + .2 * (ENV.nightish || 0); U.uA.value.r += q; U.uA.value.g += q * .95; U.uA.value.b += q * 1.05; } U.uB.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity * .5);
    _fxv.copy(boomLight.position).applyMatrix4(camera.matrixWorldInverse); U.uX.value.set(_fxv.x, _fxv.y, _fxv.z, boomLight.intensity * .008); if (scene.fog){ U.fogC.value.copy(scene.fog.color); U.fogR.value.set(scene.fog.near, scene.fog.far); }
  }
}
const _fxv = V3(), FX = new Puffs(LOW ? 1000 : 2400);
const C_SPARK = col(0xffc060), C_FIRE = col(0xff7a20), C_SMOKE = col(0x3a3a3a), C_DUST = col(0xb8ad9c), C_BLOOD = col(0x8a0e0e), C_WSMOKE = col(0xcfcfcf), C_GLASS = col(0xbfe6ff), C_WHITE = col(0xffffff), FX_CHIPS = [0x9a948a, 0x6f6a63, 0xb8ad9c, 0x57534e].map(h => col(h)), FX_SOOT = [0x4a4643, 0x5d5853, 0x3a3735].map(h => col(h)), FX_IRON = [0x2a2c30, 0x3d4046, 0x1b1c1f, 0x5a4a3c].map(h => col(h));
const pick4 = k => k + (rand() * 4 | 0);
// 예전부터 쓰던 두 창구: 빛나는 것(FXA)과 연기 같은 것(FXN). 빛깔과 크기를 보고 어울리는 그림을 고른다
const FXA = { emit(x, y, z, vx, vy, vz, life, s0, s1, c, a0 = 1, grav = 0, drag = 0){
  const m = Math.max(s0, s1), v = Math.hypot(vx, vy, vz), warm = c === C_FIRE || c === C_SPARK;
  if (m >= .3 && (warm || (v > 3 && m < 2))) return FX.put(pick4(FXC.flame), x, y, z, vx, vy, vz, life * 1.15, s0 * 1.7, Math.max(s1, s0 * .45) * 1.7, c, Math.min(1, a0), grav, drag, { add: warm ? .28 : .7, em: warm ? 0 : 1.3, st: v > 1.4 && m < 1.4 ? .13 : 0, rv: RR(-2.4, 2.4), rot: rand() * 6.283 });
  if (m < .3 && v > 1.2) return FX.put(FXC.streak, x, y, z, vx, vy, vz, life, s0 * .62, Math.max(s1, s0 * .3) * .62, c, a0, grav, drag, { add: 1, em: warm ? 6 : 2.6, st: .035 });
  FX.put(FXC.glow, x, y, z, vx, vy, vz, life, s0 * 1.35, s1 * 1.35, c, a0, grav, drag, { add: 1, em: warm ? 3 : 1.6 });
}, get n(){ return FX.n; }, pts: FX.pts };
const FXN = { emit(x, y, z, vx, vy, vz, life, s0, s1, c, a0 = 1, grav = 0, drag = 0){
  const m = Math.max(s0, s1), snow = typeof C_SNOWP !== 'undefined' && c === C_SNOWP; if (c === C_BLOOD) return FX.put(FXC.splash, x, y, z, vx, vy, vz, life, s0 * 1.6, s1 * 1.6, c, a0, grav, drag);
  if (snow) return FX.put(m < .13 ? FXC.glow : FXC.powder, x, y, z, vx, vy, vz, life, s0 * (m < .13 ? 1.1 : 1.9), s1 * (m < .13 ? 1.1 : 1.9), c, a0, grav, drag, m < .13 ? { em: .9 } : undefined); if (typeof C_WATER !== 'undefined' && c === C_WATER) return FX.put(FXC.splash, x, y, z, vx, vy, vz, life, s0 * 2, s1 * 2.4, c, a0, grav, drag, { st: .05 });
  if (m < .3 && grav >= 1) return FX.put(FXC.chip, x, y, z, vx, vy, vz, life, s0, s1, c, a0, grav, drag, { rv: RR(-14, 14), em: c === C_GLASS ? 5 : 0 });
  if (c === C_WSMOKE && grav >= 3) return rand() < .72 ? FX.put(FXC.splash, x, y, z, vx, vy * 1.15, vz, life, s0 * 1.5, s1 * 1.45, C_WHITE, Math.min(1, a0 * 1.5), grav, drag, { st: .04 }) : FX.put(FXC.powder, x, y, z, vx, vy * .7, vz, life * 1.1, s0 * 1.2, s1 * 1.7, C_WHITE, a0 * .42, grav * .5, drag + .8);
  FX.put(pick4(FXC.smoke), x, y, z, vx, vy, vz, life, s0 * 1.25, s1 * 1.3, c, Math.min(1, a0 * 1.15), grav, drag);
}, get n(){ return FX.n; }, pts: FX.pts };
function setParticleScale(){}
// 멀수록 적게, 느린 기기일수록 적게
const fxNear = (x, y, z) => { const d = camera.position.distanceTo(_fxv.set(x, y, z)); return (LOW ? .55 : 1) * clamp(1.25 - d / 130, .22, 1); }, fxN = (n, k) => Math.max(1, Math.round(n * k));

// ---------- 맞은 자리: 벽은 가루와 조각, 쇠는 불똥, 눈은 눈가루 ----------
function fxImpact(x, y, z, kind){
  const k = fxNear(x, y, z), onSnow = kind !== 'flesh' && kind !== 'metal' && y < .4 && typeof SNO !== 'undefined' && SNO.k > .3; let nx = camera.position.x - x, ny = camera.position.y - y + .6, nz = camera.position.z - z, l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  if (kind === 'flesh'){ for (let i = 0; i < 2; i++) FX.put(FXC.splash, x, y, z, RR(-.8, .8), RR(.2, 1.2), RR(-.8, .8), RR(.22, .36), .12, RR(.34, .5), C_BLOOD, .8, 3, 2); for (let i = 0; i < 4; i++) FX.put(FXC.glow, x, y, z, RR(-2, 2), RR(0, 2.4), RR(-2, 2), RR(.25, .5), .07, .04, C_BLOOD, .9, 9, 1, { em: .8 }); return; }
  if (kind === 'bld' && bulletDecal(x, y, z)){ nx = _dn.x; ny = _dn.y; nz = _dn.z; x += nx * .05; y += ny * .05; z += nz * .05; } const go = (a, s) => [nx * a + RR(-s, s), ny * a + RR(-s, s) + .4, nz * a + RR(-s, s)];
  if (kind === 'metal'){
    FX.put(FXC.glow, x, y, z, 0, 0, 0, .07, .9, .3, C_SPARK, 1, 0, 0, { add: 1, em: 7 }); for (let i = 0; i < fxN(10, k); i++) FX.put(FXC.streak, x, y, z, ...go(RR(2, 9), RR(2, 6)), RR(.14, .5), RR(.035, .06), .014, C_SPARK, 1, 15, .8, { add: 1, em: 9, st: .03 });
    FX.put(pick4(0), x, y, z, ...go(.5, .3), RR(.5, .9), .12, .7, C_WSMOKE, .4, -.3, 1.5); return;
  }
  if (onSnow){ for (let i = 0; i < fxN(5, k); i++) FX.put(FXC.powder, x, y + .05, z, RR(-1.3, 1.3), RR(1.4, 4.2), RR(-1.3, 1.3), RR(.35, .75), .18, RR(.5, .9), C_WHITE, .95, 9, 1.4); FX.put(pick4(0), x, y + .1, z, 0, .6, 0, .7, .3, 1.2, C_WHITE, .5, 0, 1.5); return; }
  FX.put(FXC.glow, x, y, z, 0, 0, 0, .05, .5, .2, C_SPARK, 1, 0, 0, { add: 1, em: 3 }); for (let i = 0; i < fxN(3, k); i++) FX.put(FXC.streak, x, y, z, ...go(RR(2, 6), 3), RR(.08, .22), .045, .015, C_SPARK, 1, 12, 1, { add: 1, em: 6, st: .028 });
  for (let i = 0; i < fxN(6, k); i++) FX.put(FXC.chip, x, y, z, ...go(RR(1.5, 4.5), 1.7), RR(.45, 1), RR(.035, .085), .03, pick(FX_CHIPS), 1, 13, .3, { rv: RR(-18, 18) });
  for (let i = 0; i < fxN(4, k); i++) FX.put(pick4(0), x, y, z, ...go(RR(.4, 2.6), .5), RR(.45, 1), .12, RR(.5, .95), C_DUST, .62, -.1, 3);
}
// ---------- 총알 자국: 빛 한 토막이 총구에서 맞은 자리까지 날아간다 ----------
const FX_TR = col(0xffdc9a), MZ = [];
function fxTracer(a, b){
  const L = a.distanceTo(b); if (L < .5) return; _fxv.copy(b).sub(a).divideScalar(L); for (const m of MZ) if (!m.d && m.p.distanceToSquared(a) < .04) m.d = _fxv.clone(); MZ.last = { p: a.clone(), d: _fxv.clone(), t: gameT };
  const v = clamp(L / .06, 170, 520), n = Math.min(L * .55, 11); FX.put(FXC.streak, a.x + _fxv.x * .3, a.y + _fxv.y * .3, a.z + _fxv.z * .3, _fxv.x * v, _fxv.y * v, _fxv.z * v, Math.max(.02, (L - n * .8) / v), .055, .045, FX_TR, .95, 0, 0, { add: 1, em: 5, len: n });
}
const muzzleLight = new THREE.PointLight(0xffb060, 0, 14, 1.6);
const boomLight = new THREE.PointLight(0xff8030, 0, 50, 1.2);
scene.add(muzzleLight, boomLight);
// ---------- 총구 불꽃: 어느 쪽으로 쐈는지는 뒤이어 그리는 총알 자국에서 안다 ----------
function fxMuzzle(p, big){ const l = MZ.last, d = l && l.t === gameT && l.p.distanceToSquared(p) < .04 ? l.d : null; if (MZ.length < 24) MZ.push({ p: p.clone(), big: !!big, d }); muzzleLight.position.copy(p); muzzleLight.intensity = big ? 20 : 12; }
function muzzleFrame(){
  for (const m of MZ){
    const p = m.p, s = m.big ? RR(.85, 1.15) : RR(.55, .75), k = fxNear(p.x, p.y, p.z), d = m.d, x = d ? d.x : 0, y = d ? d.y : 0, z = d ? d.z : 0; FX.put(FXC.star, p.x + x * .08, p.y + y * .08, p.z + z * .08, 0, 0, 0, .055, s * .7, s * .86, C_SPARK, 1, 0, 0, { add: .85, rv: 0 }); FX.put(FXC.glow, p.x, p.y, p.z, 0, 0, 0, .06, s * 1.9, s * 1.1, C_FIRE, .5, 0, 0, { add: 1, em: 1.1 });
    if (d) FX.put(FXC.jet, p.x, p.y, p.z, x, y, z, .06, s * .46, s * .4, C_SPARK, 1, 0, 0, { add: 1, len: s * RR(.9, 1.3) }); if (k < .5) continue;
    for (let i = 0; i < (m.big ? 2 : 1); i++) FX.put(pick4(0), p.x + x * .3, p.y + y * .3, p.z + z * .3, x * RR(1, 3.4) + RR(-.3, .3), y * 2 + RR(.2, .7), z * RR(1, 3.4) + RR(-.3, .3), RR(.35, .8), .12, RR(.45, .9), C_WSMOKE, .3, -.4, 3); if (d && m.big) for (let i = 0; i < 3; i++) FX.put(FXC.streak, p.x, p.y, p.z, x * RR(6, 14) + RR(-3, 3), y * 8 + RR(-2, 3), z * RR(6, 14) + RR(-3, 3), RR(.08, .2), .035, .01, C_SPARK, 1, 6, 2, { add: 1, em: 7, st: .03 });
  }
  MZ.length = 0;
}
// ---------- 날아가는 쇳조각과 바닥에 번지는 고리 ----------
const FXD = { L: [], m: null, R: [] };
{
  const g = new THREE.DodecahedronGeometry(.5, 0); g.scale(1, .42, .7); FXD.m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: .75, metalness: .35, flatShading: true }), LOW ? 24 : 54); FXD.m.count = 0; FXD.m.frustumCulled = false; FXD.m.castShadow = !LOW; FXD.m.setColorAt(0, C_WHITE); scene.add(FXD.m);
  const rm = c => new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), r = q.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(.45, 'rgba(255,255,255,0)'); r.addColorStop(.82, 'rgba(255,255,255,.35)'); r.addColorStop(.92, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(), color: c, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const g2 = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), M = rm(0xffe2b8); for (let i = 0; i < 4; i++){ const m = new THREE.Mesh(g2, M.clone()); m.visible = false; m.t = 9; m.renderOrder = 2; scene.add(m); FXD.R.push(m); }
}
function fxRing(x, y, z, r, c){ const m = FXD.R.reduce((a, b) => b.t > a.t ? b : a); m.t = 0; m.r = r; m.position.set(x, y + .09, z); m.material.color.copy(c); m.visible = true; }
function fxDebris(x, y, z, n, v, L){ const gy = player ? groundY(x, z) : 0; for (let i = 0; i < n; i++){ if (FXD.L.length >= FXD.m.instanceMatrix.count) FXD.L.shift(); const a = rand() * 6.283, s = RR(.35, 1) * v; FXD.L.push({ x, y: y + .4, z, vx: Math.cos(a) * s, vy: RR(.6, 1.5) * v * .8, vz: Math.sin(a) * s, r: V3(rand() * 6, rand() * 6, rand() * 6), w: V3(RR(-9, 9), RR(-9, 9), RR(-9, 9)), s: RR(.12, .42), t: RR(1.8, 3), gy, c: pick(L), smoke: i % 3 === 0 }); } }
const _fxe = new THREE.Euler(), _fxq = new THREE.Quaternion(), _fxm = new THREE.Matrix4(), _fxs = V3();
function debrisFrame(dt){
  const L = FXD.L; for (let i = L.length - 1; i >= 0; i--){ const d = L[i]; if ((d.t -= dt) <= 0){ L.splice(i, 1); continue; } d.vy -= 19 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.r.addScaledVector(d.w, dt); const f = d.gy + d.s * .2; if (d.y < f){ d.y = f; if (d.vy < -2.5) sfx('chip', d.x, d.z, .4); d.vy *= -.32; d.vx *= .62; d.vz *= .62; d.w.multiplyScalar(.5); if (Math.abs(d.vy) < .8) d.w.set(0, 0, 0); } else if (d.smoke && d.t > 1.2 && rand() < dt * 34) FX.put(pick4(0), d.x, d.y, d.z, RR(-.3, .3), RR(0, .5), RR(-.3, .3), RR(.7, 1.3), .3, RR(.8, 1.4), C_SMOKE, .5, -.2, 1, { em: .5 }); }
  if (!L.length){ if (FXD.m.count) FXD.m.count = 0; } else { L.forEach((d, i) => { const s = d.s * Math.min(1, d.t * 2); _fxm.compose(_fxv.set(d.x, d.y, d.z), _fxq.setFromEuler(_fxe.set(d.r.x, d.r.y, d.r.z)), _fxs.set(s, s, s)); FXD.m.setMatrixAt(i, _fxm); FXD.m.setColorAt(i, d.c); }); FXD.m.count = L.length; FXD.m.instanceMatrix.needsUpdate = true; FXD.m.instanceColor.needsUpdate = true; }
  for (const m of FXD.R) if (m.visible){ m.t += dt; const t = m.t / .5; if (t >= 1){ m.visible = false; m.t = 9; continue; } m.scale.setScalar(m.r * 2 * (1 - (1 - t) ** 3)); m.material.opacity = (1 - t) ** 1.5 * .8; }
}
// ---------- 탄피: 총에서 옆으로 튀어 나와 바닥에서 구른다 ----------
const FXS = { L: [], m: null };
{ const g = new THREE.CylinderGeometry(.5, .5, 1, 7); g.rotateX(Math.PI / 2); FXS.m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xd8a24a, metalness: .9, roughness: .3 }), LOW ? 16 : 44); FXS.m.count = 0; FXS.m.frustumCulled = false; scene.add(FXS.m); }
function fxShell(p, d, big){ if (FXS.L.length >= FXS.m.instanceMatrix.count) FXS.L.shift(); const rx = -d.z, rz = d.x, l = Math.hypot(rx, rz) || 1, v = RR(1.5, 2.6), b = big ? .55 : .3; FXS.L.push({ x: p.x - d.x * b + rx / l * .04, y: p.y - d.y * b + .03, z: p.z - d.z * b + rz / l * .04, vx: rx / l * v - d.x * .4 + player.vx, vy: RR(1.7, 2.9), vz: rz / l * v - d.z * .4 + player.vz, a: rand() * 6, w: RR(-26, 26), s: big ? 1.35 : 1, r: big === 2, t: 3.4, gy: footY(p.x, p.z, p.y - .6), n: 0 }); }
function shellFrame(dt){
  const L = FXS.L; for (let i = L.length - 1; i >= 0; i--){ const s = L[i]; if ((s.t -= dt) <= 0){ L.splice(i, 1); continue; } s.vy -= 14 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.a += s.w * dt; if (s.y < s.gy + .012){ s.y = s.gy + .012; if (s.n++ === 0) sfx('shell', s.x, s.z, .5); s.vy *= -.36; s.vx *= .55; s.vz *= .55; s.w *= .5; if (Math.abs(s.vy) < .35){ s.vy = 0; s.w *= .8; } } }
  if (!L.length){ if (FXS.m.count) FXS.m.count = 0; return; } L.forEach((s, i) => { const k = Math.min(1, s.t * 3) * s.s; _fxm.compose(_fxv.set(s.x, s.y, s.z), _fxq.setFromEuler(_fxe.set(s.n > 1 ? 0 : s.a, s.a * .7, 0)), s.r ? _fxs.set(.021 * k, .021 * k, .062 * k) : _fxs.set(.0105 * k, .0105 * k, .034 * k)); FXS.m.setMatrixAt(i, _fxm); }); FXS.m.count = L.length; FXS.m.instanceMatrix.needsUpdate = true;
}
let shake = 0;
// ---------- 니트로: 배기구 두 곳에서 뒤로 뿜는 불줄기. 색을 산 사람은 그 색으로 ----------
const C_NOS = col(0x5ab4ff);
function fxNitro(c, dt){
  const s = Math.sin(c.yaw), q = Math.cos(c.yaw), w = c.t.bike ? 0 : c.t.W * .27, L = c.t.L * .5, y = c.y + (c.t.bike ? .5 : .36), C = FX.nc; for (const k of w ? [-1, 1] : [0]){
    const x = c.x - s * L + q * w * k, z = c.z - q * L - s * w * k, vx = c.vx, vz = c.vz; FX.put(FXC.jet, x, y, z, -s, .03, -q, .045, RR(.36, .46), .3, C || C_SPARK, 1, 0, 0, { add: .7, len: RR(1.1, 1.9), em: C ? 1.5 : 0 }); FX.put(FXC.jet, x, y, z, -s, .02, -q, .045, .24, .2, C || C_NOS, 1, 0, 0, { add: 1, len: RR(.5, .8), em: 2.2 }); FX.put(FXC.glow, x, y, z, 0, 0, 0, .05, .9, .6, C || C_FIRE, .7, 0, 0, { add: 1, em: 1.6 });
    if (rand() < dt * 40) FX.put(pick4(FXC.flame), x - s * .5, y, z - q * .5, vx * .93 - s * 5, RR(.1, .8), vz * .93 - q * 5, RR(.12, .24), .62, .3, C || C_FIRE, .9, 0, 2, { add: .5, em: C ? 1.3 : 0 }); if (rand() < dt * 26) FX.put(FXC.streak, x, y, z, vx * .6 - s * RR(6, 12) + RR(-2, 2), RR(0, 3), vz * .6 - q * RR(6, 12) + RR(-2, 2), RR(.2, .5), .05, .02, C || C_SPARK, 1, 8, 1, { add: 1, em: 6, st: .03 }); }
}
// ---------- 폭발: 번쩍임, 불덩이, 땅을 훑는 먼지, 쇳조각, 뒤늦게 피어오르는 연기 ----------
function fxExplosion(x, y, z){
  const k = fxNear(x, y, z), gy = player ? groundY(x, z) : 0, low = y - gy < 3, snow = low && typeof SNO !== 'undefined' && SNO.k > .3, D = snow ? C_WHITE : C_DUST, cy = y + 1.1;
  FX.put(FXC.glow, x, cy, z, 0, 0, 0, .16, 15, 8, C_FIRE, 1, 0, 0, { add: 1, em: 3.4 }); FX.put(FXC.star, x, cy, z, 0, 0, 0, .1, 7, 10, C_SPARK, 1, 0, 0, { add: 1, rv: 0 });
  for (let i = 0; i < fxN(26, k); i++){ const a = rand() * 6.283, u = RR(-.35, 1), r = Math.sqrt(1 - u * u), v = RR(3, 12); FX.put(pick4(FXC.flame), x + Math.cos(a) * r * .6, cy + u * .5, z + Math.sin(a) * r * .6, Math.cos(a) * r * v, u * v + 1.6, Math.sin(a) * r * v, RR(.38, .85), RR(1.3, 2.2), RR(3, 5.4), C_FIRE, 1, -2.2, 4.2, { add: .3, rv: RR(-1.6, 1.6), gy, w: rand() * .04 }); }
  for (let i = 0; i < fxN(9, k); i++) FX.put(pick4(FXC.flame), x + RR(-1.4, 1.4), cy + RR(0, 1.6), z + RR(-1.4, 1.4), RR(-1, 1), RR(2.4, 5), RR(-1, 1), RR(.8, 1.3), RR(1.2, 1.8), RR(2, 3.2), C_FIRE, .95, -1, 1.2, { add: .3, gy, w: RR(.12, .34) });
  for (let i = 0; i < fxN(20, k); i++){ const a = rand() * 6.283, q = RR(.2, 2); FX.put(pick4(0), x + Math.cos(a) * q, cy + RR(.2, 2.4), z + Math.sin(a) * q, Math.cos(a) * RR(.4, 2.2), RR(1.8, 4.6), Math.sin(a) * RR(.4, 2.2), RR(2.2, 4.4), RR(1.8, 2.8), RR(5, 8.6), pick(FX_SOOT), 1, -.35, .9, { em: 1, gy, w: RR(.1, .5), rv: RR(-.4, .4) }); }
  if (low){ for (let i = 0; i < fxN(22, k); i++){ const a = i / 22 * 6.283 + RR(-.1, .1), v = RR(9, 17); FX.put(snow && i % 2 ? FXC.powder : pick4(0), x + Math.cos(a) * 1.2, gy + .5, z + Math.sin(a) * 1.2, Math.cos(a) * v, RR(.3, 1.6), Math.sin(a) * v, RR(.9, 1.7), RR(.9, 1.4), RR(2.6, 4.4), D, .7, 0, 3.4, { gy }); } fxRing(x, gy, z, 10, snow ? C_WHITE : FX_TR); }
  for (let i = 0; i < fxN(34, k); i++){ const a = rand() * 6.283, v = RR(6, 20); FX.put(FXC.streak, x, cy, z, Math.cos(a) * v, RR(3, 16), Math.sin(a) * v, RR(.5, 1.5), RR(.07, .13), .02, C_SPARK, 1, 15, .7, { add: 1, em: 8, st: .034, gy }); } for (let i = 0; i < fxN(14, k); i++) FX.put(FXC.glow, x + RR(-2, 2), cy + RR(0, 3), z + RR(-2, 2), RR(-1.4, 1.4), RR(1, 4), RR(-1.4, 1.4), RR(1.4, 3.2), .09, .03, C_FIRE, 1, -.2, .8, { add: 1, em: 5, w: RR(.1, .5) });
  fxDebris(x, y, z, fxN(LOW ? 7 : 13, k), 11, FX_IRON); boomLight.position.set(x, y + 3, z); boomLight.intensity = 330; const dc = camera.position.distanceTo(_v1.set(x, y, z)); shake = Math.max(shake, clamp(1.4 - dc / 40, 0, 1.2));
}
function updateFX(dt){
  FX.update(dt); muzzleFrame(); debrisFrame(dt); shellFrame(dt); muzzleLight.intensity = Math.max(0, muzzleLight.intensity - dt * 400); boomLight.intensity = Math.max(0, boomLight.intensity * Math.exp(-dt * (boomLight.intensity > 150 ? 6 : 3.4)) * (.94 + rand() * .06) - dt * 8); FX.draw();
}
