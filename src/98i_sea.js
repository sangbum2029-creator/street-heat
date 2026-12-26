// =================== 바다: 겹겹이 움직이는 물결, 하늘이 비친 물빛, 햇빛 조각, 물가의 거품 ===================
const SEAW = { m: null, t: 0, rt: 0, key: 'home', n: LOW ? 4 : 6 };
// 물빛: [깊은 곳, 얕은 곳]. 더운 나라는 옥빛, 추운 나라는 짙은 쪽빛
const SEA_TONE = { home: [0x0b3a52, 0x3f9d9c], br: [0x07495f, 0x3fc7b8], au: [0x064a66, 0x3fd0c4], mv: [0x056a80, 0x5fe6d2], th: [0x07566a, 0x4fd2b8], mx: [0x08506a, 0x46c6bb], eg: [0x0a4a6a, 0x58c2b6], ru: [0x12303f, 0x5b8a94], aq: [0x0e3348, 0x7fb9c6], uk: [0x173a44, 0x5c8f8c], jp: [0x0c3a56, 0x4aa3a6] };
// 이어 붙여도 티가 나지 않는 물결 기울기 그림: 방향과 길이가 다른 물결 수십 개를 더한다
function seaTex(){
  const S = 256, r = mulberry32(17), W = []; for (let i = 0; i < 46; i++){ const k = 2 + Math.pow(r(), 1.5) * 26, a = (r() - .5) * 2.5 + (r() < .25 ? Math.PI : 0); W.push([Math.round(Math.cos(a) * k), Math.round(Math.sin(a) * k), r() * 6.28, Math.pow(k, -1.12) * (.5 + r())]); }
  const H = new Float32Array(S * S), T = Math.PI * 2 / S; for (const [kx, ky, p, A] of W) for (let y = 0; y < S; y++){ const q = ky * y * T + p; for (let x = 0; x < S; x++){ const s = Math.sin(kx * x * T + q); H[y * S + x] += A * (1 - 2 * Math.pow(1 - Math.abs(s) * .5 - .5 * s * .5, 1)) * .5 + A * s * .5; } }
  const D = new Uint8Array(S * S * 4); let mx = 0, hm = 0; const gx = (x, y) => H[y * S + (x + 1) % S] - H[y * S + (x + S - 1) % S], gy = (x, y) => H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x]; for (let i = 0; i < S * S; i += 7){ mx = Math.max(mx, Math.abs(gx(i % S, i / S | 0))); hm = Math.max(hm, Math.abs(H[i])); }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++){ const i = (y * S + x) * 4; D[i] = clamp(gx(x, y) / mx * 127 + 128, 0, 255); D[i + 1] = clamp(gy(x, y) / mx * 127 + 128, 0, 255); D[i + 2] = clamp(H[y * S + x] / hm * 127 + 128, 0, 255); D[i + 3] = 255; }
  const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = LOW ? 2 : 6; t.needsUpdate = true; return t;
}
function seaMake(){
  const U = sky.material.uniforms, N = SEAW.n, u = { tN: { value: seaTex() }, uT: { value: 0 }, uR: { value: [...Array(N)].map(() => new THREE.Vector4(0, 0, -1e5, -1e5)) }, uDeep: { value: col(0x0b3a52) }, uShal: { value: col(0x3f9d9c) }, uSun: { value: new THREE.Color() }, uSD: { value: LIGHT_DIR }, uAmb: { value: 1 }, uFog: { value: new THREE.Color() }, uFR: { value: new THREE.Vector2(70, 380) }, uE: { value: new THREE.Vector4(0, 0, 0, 0) }, uW: { value: 1 } }; for (const k of ['uZen', 'uMid', 'uHor', 'uInI', 'uOutI', 'uExpo', 'uNight', 'uCloud', 'uTime', 'moonDir']) u[k] = U[k];
  // 계산 순서: 큰 너울·가운데 물결·잔물결을 더하고(멀수록 잔물결은 사라지고 반짝임만 남는다), 하늘을 비추고, 물가까지 거리로 얕은 곳은 옥빛, 햇빛과 달빛 조각, 물가의 거품 띠와 흰 물마루를 얹는다
  return new THREE.ShaderMaterial({ uniforms: u, fog: false,
    vertexShader: `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `#define NR ${N}
      ${LOW ? '#define LOWQ' : ''}
      uniform sampler2D tN; uniform float uT, uExpo, uNight, uCloud, uTime, uAmb, uW; uniform vec4 uR[NR], uE; uniform vec3 uDeep, uShal, uSun, uSD, uFog, uZen, uMid, uHor, moonDir; uniform vec2 uFR; uniform mat3 uInI, uOutI; varying vec3 vP;
      vec3 s2l(vec3 c){ return mix(pow((c + .055) / 1.055, vec3(2.4)), c / 12.92, vec3(lessThanEqual(c, vec3(.04045)))); }
      vec3 invF(vec3 y){ const float a = .0245786, b = .000090537, cc = .983729, d = .4329510, f = .238081; vec3 A = 1. - y * cc, B = a - y * d, C = -(b + y * f); return (-B + sqrt(max(B * B - 4. * A * C, 0.))) / (2. * A); }
      vec3 invAces(vec3 q){ vec3 t = clamp(s2l(clamp(q, 0., 1.)), 0., .985); return max(uInI * invF(uOutI * t), 0.) * .6 / uExpo; }
      vec3 nm(vec2 p){ return texture2D(tN, p).xyz * 2. - 1.; }
      void main(){
        vec3 E = vP - cameraPosition; float dist = length(E); vec3 V = E / dist; vec2 p = vP.xz; float t = uT;
        float far = smoothstep(30., 260., dist);
        vec2 s = vec2(cos(p.x * .115 + p.y * .062 + t * .9) * .115 + cos(p.x * .063 - p.y * .031 + t * .55) * .063, cos(p.x * .115 + p.y * .062 + t * .9) * .062 + cos(p.y * .17 + p.x * .041 + t * 1.1) * .1) * .42;
        vec3 a = nm(p * .021 + vec2(t * .011, t * .007)), b = nm(vec2(p.y, -p.x) * .047 + vec2(-t * .019, t * .013)); s += a.xy * .2 + b.xy * .17;
        vec3 c = nm(p * .163 + vec2(t * .043, -t * .031)); s += c.xy * .15 * (1. - far * .8);
        #ifndef LOWQ
        s += nm(vec2(-p.y, p.x) * .41 + vec2(t * .07, t * .05)).xy * .11 * (1. - smoothstep(12., 90., dist));
        #endif
        s *= uW; float hgt = a.z * .55 + b.z * .3 + c.z * .15;
        vec3 n = normalize(vec3(-s.x, 1., -s.y)); float nv = max(dot(-V, n), .015);
        float F = .02 + .98 * pow(1. - nv, 5.); F *= mix(1., .6, far) * mix(1., .82, smoothstep(.3, 0., nv));
        vec3 R = reflect(V, n); R.y = abs(R.y) + .02 + far * .1; R = normalize(R); float h = R.y;
        vec3 sk = mix(uHor, uMid, smoothstep(0., .22, h)); sk = mix(sk, uZen, smoothstep(.18, .75, h));
        #ifndef LOWQ
        { vec2 q = R.xz / (h + .14) * .042 + vec2(uTime * .0003); float cl = texture2D(tN, q).z * .5 + texture2D(tN, q * 2.7 + .3).z * .3 + .1; sk = mix(sk, mix(vec3(1.), uHor * 1.05 + .12, .5) * (1. - uNight * .85), smoothstep(.62 - uCloud * .3, .86 - uCloud * .3, cl) * .5); }
        #endif
        sk = invAces(sk);
        float d = 1e5; for (int i = 0; i < NR; i++){ vec2 q = abs(p - uR[i].xy) - uR[i].zw; d = min(d, length(max(q, 0.)) + min(max(q.x, q.y), 0.)); } if (uE.z > 0.) d = min(d, (length((p - uE.xy) / uE.zw) - 1.) * uE.w);
        float sh = exp(-max(d, 0.) / 17.); vec3 lit = uSun * (.32 + .5 * max(uSD.y, 0.)) + uAmb;
        vec3 body = mix(uDeep, uShal, clamp(sh * .85 + hgt * .1 + .04, 0., 1.)) * lit; body += uShal * uSun * pow(max(dot(V, -normalize(vec3(uSD.x, .12, uSD.z)) * -1.), 0.), 3.) * max(hgt + .25, 0.) * .32;
        vec3 o = mix(body, sk, clamp(F, 0., 1.));
        float rl = max(dot(R, uSD), 0.), gl = pow(rl, mix(520., 90., far)) * mix(9., 2.2, far) + pow(rl, 26.) * .14; float spk = smoothstep(.2, .75, c.z + b.z * .5 + a.z * .3); o += uSun * gl * mix(1., spk * 1.7, .7) * smoothstep(-.02, .1, uSD.y);
        float fn = nm(p * .31 + vec2(t * .02, 0.)).z * .5 + nm(p * .083 - vec2(0., t * .01)).z * .35 + .5, wv = d * .42 + t * .62 + a.z * 1.6; float ln = pow(.5 + .5 * sin(wv), 7.) * exp(-max(d, 0.) / 9.) + exp(-max(d, 0.) / 2.2) * .95; float cap = smoothstep(.62, .9, hgt * uW + c.z * .22) * .55 * (1. - far * .5);
        float fo = clamp(smoothstep(.95 - ln * .75, 1.2 - ln * .55, fn + .28) * step(.02, ln) + cap * smoothstep(.45, .8, fn), 0., 1.); if (d < 900.) o = mix(o, vec3(.9) * lit * .62, fo * .85); else o = mix(o, vec3(.9) * lit * .62, cap * smoothstep(.45, .8, fn) * .8);
        o = mix(o, uFog, smoothstep(uFR.x, uFR.y, dist)); gl_FragColor = vec4(o, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}
const seaTone = { d: new THREE.Color(0x0b3a52), s: new THREE.Color(0x3f9d9c), a: new THREE.Color() };
function oceanFrame(dt){
  const w = CITY.water; if (!w) return; if (!SEAW.m){ SEAW.m = seaMake(); w.material = SEAW.m; w.receiveShadow = false; }
  const u = SEAW.m.uniforms, C = camera.position, f = scene.fog; if (!paused) SEAW.t += dt; u.uT.value = SHORE_T.value = SEAW.t % 3600; u.uSun.value.copy(sun.color).multiplyScalar(sun.intensity * .42); u.uAmb.value = .05 + hemi.intensity * .34 * (1 - ENV.night * .72); if (f){ u.uFog.value.copy(f.color); u.uFR.value.set(f.near, f.far); }
  u.uW.value = damp(u.uW.value, .85 + (UPW.storm ? .9 : 0) + ENV.rain * .3, .6, dt); const k = 1 - Math.exp(-1.5 * dt); u.uDeep.value.lerp(seaTone.d, k); u.uShal.value.lerp(seaTone.s, k);
  if ((SEAW.rt -= dt) > 0) return; SEAW.rt = .5; const Q = [], add = (x0, x1, z0, z1, m) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2 + m, hz = (z1 - z0) / 2 + m, a = Math.max(Math.abs(C.x - cx) - hx, 0), b = Math.max(Math.abs(C.z - cz) - hz, 0); Q.push([Math.hypot(a, b), cx, cz, hx, hz]); };
  if (!LOW && Math.abs(C.x) < 90){ let P = null, bd = 60; for (const q of BRG_P){ const d = Math.abs(C.z - (q.z0 + q.z1) / 2); if (d < bd && q.x0 < 0 && q.x1 > 0){ bd = d; P = q; } } if (P) add(P.x0, P.x1, P.z0, P.z1, -.3); } for (const L of LAND){ if (L.br || Math.abs(L.x0 - C.x) > 9000 && Math.abs(L.x1 - C.x) > 9000) continue; if (L.m === undefined) L.m = ABROAD.some(A => A.land.x0 === L.x0 && A.land.x1 === L.x1 && A.land.z0 === L.z0) ? 35 : L.x1 === BEACH_X1 && L.x0 === -LIMIT ? 3.4 : 0; add(L.x0, L.x1, L.z0, L.z1, L.m); } const M = AR.on && AR.M; if (M && M.id === 'ruin') u.uE.value.set(M.x, M.z, 73.9, 59.4); else { u.uE.value.set(0, 0, 0, 0); if (M) add(M.x - M.w, M.x + M.w, M.z - M.d, M.z + M.d, M.id === 'ice' ? 4 : 1); }
  Q.sort((a, b) => a[0] - b[0]); u.uR.value.forEach((v, i) => { const q = Q[i]; if (q) v.set(q[1], q[2], q[3], q[4]); else v.set(0, 0, -1e5, -1e5); });
  let key = 'home', bd = 2500; for (const A of ABROAD){ const L = A.land, d = Math.hypot(Math.max(L.x0 - C.x, C.x - L.x1, 0), Math.max(L.z0 - C.z, C.z - L.z1, 0)); if (d < bd){ bd = d; key = A.key; } } const T = SEA_TONE[AR.on && AR.M ? { ice: 'aq', ruin: 'eg' }[AR.M.id] || 'home' : key] || SEA_TONE.home; seaTone.d.set(T[0]); seaTone.s.set(T[1]); if (key !== SEAW.key){ SEAW.key = key; u.uDeep.value.copy(seaTone.d); u.uShal.value.copy(seaTone.s); }
}
const updateEnvSE = updateEnv; updateEnv = function(dt, force){ updateEnvSE(dt, force); if (SNO.k > .05){ const k = lerp(1, .1, SNO.k); for (const m of [HEAD_MAT, HEAD_MAT1]){ m.uniforms.uM.value *= k; m.uniforms.uA.value *= lerp(1, .85, SNO.k); } if (carSpot && player && player.inCar) carSpot.intensity *= lerp(1, .3, SNO.k); } /* 하얀 눈 위에서는 전조등이 번쩍이지 않게 줄인다 */ guard('바다', () => oceanFrame(force ? .016 : dt)); };
// ---------- 바닷가: 자로 그은 듯하던 풀밭 끝과 물가를 구불구불하게, 젖은 모래 위로 물결이 오르내린다 ----------
const SHORE_T = { value: 0 }, SHORE_FN = `
varying vec3 vShP; uniform vec4 uLd; uniform float uShT; uniform vec3 uSandC, uWatC; float shWet = 0.;
float shH(vec2 p){ p = fract(p * vec2(.1031, .1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float shN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(shH(i), shH(i + vec2(1., 0.)), f.x), mix(shH(i + vec2(0., 1.)), shH(i + vec2(1., 1.)), f.x), f.y); }`, SHORE_FS = `
{ vec2 q = abs(vShP.xz - uLd.xy) - uLd.zw; float dI = max(q.x, q.y); if (dI > -30.){ float n1 = shN(vShP.xz * .043) * .64 + shN(vShP.xz * .16) * .36; vec3 sd = uSandC * (.88 + .2 * shN(vShP.xz * 2.7) * shN(vShP.xz * .4));
  if (vShP.y > -.585) diffuseColor.rgb = mix(diffuseColor.rgb, sd, smoothstep(-1.6, 1.2, dI + 24. * n1 - 2. + (shN(vShP.xz * 1.6) - .5) * 2.4));
  else { float dS = 35. - dI, w = smoothstep(9. + n1 * 5., 3., dS), ps = 1.2 + n1 * 5. + 1.5 * sin(uShT * .62 + n1 * 6. + vShP.x * .013), wt = smoothstep(ps + .25, ps - 1.1, dS), nf = shN(vShP.xz * 1.7 + vec2(uShT * .12, 0.)) * .6 + shN(vShP.xz * 4.3) * .4; diffuseColor.rgb = mix(sd, sd * .56, w); shWet = max(w * .8, wt); diffuseColor.rgb = mix(diffuseColor.rgb, uWatC * .8, wt * (.6 + .38 * smoothstep(3.6, .2, dS)));
    float fo = smoothstep(1.1, .1, abs(dS - ps + .35)) * smoothstep(.22, .55, nf) + smoothstep(.5, .0, abs(dS - ps * .45)) * smoothstep(.45, .7, nf) * .7 * wt; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.96), clamp(fo, 0., 1.) * .92); } } }`;
function shorePatch(A){
  const m = A.gmesh && A.gmesh.material, L = A.land; if (!m || m.userData.shore) return; m.userData.shore = 1; const prev = m.onBeforeCompile, pk = m.customProgramCacheKey, T = SEA_TONE[A.key] || SEA_TONE.home, U = { uLd: { value: new THREE.Vector4((L.x0 + L.x1) / 2, (L.z0 + L.z1) / 2, (L.x1 - L.x0) / 2, (L.z1 - L.z0) / 2) }, uShT: SHORE_T, uSandC: { value: col(A.beach) }, uWatC: { value: col(T[1]) } };
  m.onBeforeCompile = (s, r) => { if (prev) prev.call(m, s, r); Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vShP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vShP = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + SHORE_FN).replace('#include <roughnessmap_fragment>', SHORE_FS + '\n#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .2, shWet);'); };
  m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '-shore'; m.needsUpdate = true;
}
const extrasInitSE = extrasInit; extrasInit = function(d){ extrasInitSE(d); guard('바닷가', () => { for (const A of ABROAD) shorePatch(A); }); };
