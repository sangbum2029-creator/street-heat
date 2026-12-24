// =================== 퀄리티: 화면 효과 (빛 번짐 · 색감 · 가장자리) + 바닥 그늘 + 건물 색 ===================
// 건물마다 색을 조금씩 다르게 (위치로 정해서 매번 같음)
const QTINTS = [
  [0xe3ecf6, 0xd9eeea, 0xffffff, 0xf2e6d6, 0xe4e7ea, 0xd6e2ee],
  [0xfff3df, 0xf8e8c0, 0xf6d9c4, 0xeaeaea, 0xe2eed8, 0xdce7f3, 0xecd8b8, 0xf0cbb2, 0xffffff],
  [0xffffff, 0xf2d4c4, 0xe6c2ae, 0xdcd2c9, 0xf6e2d2],
  [0xffffff, 0xe6edf5, 0xf4eee4, 0xe0e7e0, 0xd8dde4, 0xf2e4d4],
  [0xffffff],
];
const _qtc = new Map();
function qTint(style, x, z){
  const L = QTINTS[style] || QTINTS[4], h = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1, hex = L[Math.floor(h * L.length) % L.length];
  let c = _qtc.get(hex); if (!c){ c = col(hex); _qtc.set(hex, c); } return c;
}

// ---------- 화면 효과 ----------
const PP = { on: false, ok: PP_OK, w: 0, h: 0, rt: null, b: [], q: null, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene: new THREE.Scene(), fail: false };
const PP_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const ppMat = (fs, u) => new THREE.ShaderMaterial({ vertexShader: PP_VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
const PP_M = {
  bright: ppMat(`uniform sampler2D t; uniform vec2 px; uniform float th, kn; varying vec2 vUv;
    void main(){ vec3 c = (texture2D(t, vUv + px * vec2(-1., -1.)).rgb + texture2D(t, vUv + px * vec2(1., -1.)).rgb + texture2D(t, vUv + px * vec2(-1., 1.)).rgb + texture2D(t, vUv + px * vec2(1., 1.)).rgb) * .25;
      c = min(c, vec3(40.)); float br = max(c.r, max(c.g, c.b)), s = clamp(br - th + kn, 0., 2. * kn); s = s * s / (4. * kn + 1e-4); float w = max(s, br - th) / max(br, 1e-4);
      gl_FragColor = vec4(c * w, 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 2.4 }, kn: { value: .9 } }),
  down: ppMat(`uniform sampler2D t; uniform vec2 px; varying vec2 vUv;
    void main(){ gl_FragColor = vec4((texture2D(t, vUv + px * vec2(-1., -1.)).rgb + texture2D(t, vUv + px * vec2(1., -1.)).rgb + texture2D(t, vUv + px * vec2(-1., 1.)).rgb + texture2D(t, vUv + px * vec2(1., 1.)).rgb) * .25, 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } }),
  blur: ppMat(`uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
    void main(){ vec3 c = texture2D(t, vUv).rgb * .2270270;
      c += (texture2D(t, vUv + d * 1.3846154).rgb + texture2D(t, vUv - d * 1.3846154).rgb) * .3162162;
      c += (texture2D(t, vUv + d * 3.2307692).rgb + texture2D(t, vUv - d * 3.2307692).rgb) * .0702703; gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, d: { value: new THREE.Vector2() } }),
  // fxaa(): MSAA를 끈 느린 기기에서 계단 현상을 줄인다. 밝은 빛이 번지지 않게 눌러서 섞고 다시 편다
  final: ppMat(`uniform sampler2D t, b1, b2; uniform float aa, expo, bloom, sat, con, vig, warm, time; uniform vec2 res; varying vec2 vUv;
    vec3 RRT(vec3 v){ vec3 a = v * (v + .0245786) - .000090537; vec3 b = v * (.983729 * v + .4329510) + .238081; return a / b; }
    vec3 aces(vec3 c){ const mat3 I = mat3(vec3(.59719, .07600, .02840), vec3(.35458, .90834, .13383), vec3(.04823, .01566, .83777));
      const mat3 O = mat3(vec3(1.60475, -.10208, -.00327), vec3(-.53108, 1.10813, -.07276), vec3(-.07367, -.00605, 1.07602)); c *= expo / .6; return clamp(O * RRT(I * c), 0., 1.); }
    vec3 l2s(vec3 c){ return mix(pow(c, vec3(.41666)) * 1.055 - .055, c * 12.92, vec3(lessThanEqual(c, vec3(.0031308)))); }
    vec3 sq(vec2 u){ vec3 c = max(texture2D(t, u).rgb, 0.); return c / (1. + max(c.r, max(c.g, c.b))); }
    vec3 unsq(vec3 c){ return c / max(1. - max(c.r, max(c.g, c.b)), 1e-3); }
    float lu(vec3 c){ return sqrt(dot(c, vec3(.299, .587, .114))); }
    vec3 fxaa(){
      vec2 p = 1. / res; vec3 m = sq(vUv); float M = lu(m), nw = lu(sq(vUv + p * vec2(-1., 1.))), ne = lu(sq(vUv + p)), sw = lu(sq(vUv - p)), se = lu(sq(vUv + p * vec2(1., -1.)));
      float lo = min(M, min(min(nw, ne), min(sw, se))), hi = max(M, max(max(nw, ne), max(sw, se))); if (hi - lo < max(.035, hi * .1)) return unsq(m);
      vec2 d = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se)); d = clamp(d / (min(abs(d.x), abs(d.y)) + max((nw + ne + sw + se) * .03, .008)), -8., 8.) * p;
      vec3 a = .5 * (sq(vUv - d / 6.) + sq(vUv + d / 6.)), b = a * .5 + .25 * (sq(vUv - d * .5) + sq(vUv + d * .5)); float B = lu(b); return unsq(B < lo || B > hi ? a : b);
    }
    void main(){
      vec3 c = (aa > .5 ? fxaa() : texture2D(t, vUv).rgb) + (texture2D(b1, vUv).rgb * .6 + texture2D(b2, vUv).rgb * .4) * bloom;
      c = aces(c);
      float l = dot(c, vec3(.2126, .7152, .0722));
      c = mix(vec3(l), c, mix(.92, sat, smoothstep(.02, .2, l)));
      c = l2s(clamp(c, 0., 1.));
      c = clamp((c - .5) * con + .5, 0., 1.);
      float L = dot(c, vec3(.2126, .7152, .0722));
      c += vec3(.02, .009, -.014) * warm * smoothstep(.45, 1., L) + vec3(-.005, .0, .007) * warm * (1. - smoothstep(.0, .45, L));
      vec2 q = (vUv - .5) * vec2(res.x / res.y, 1.) * .9; c *= 1. - vig * smoothstep(.35, 1.05, dot(q, q) * 1.6);
      c += (fract(sin(dot(vUv * res + time, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
      gl_FragColor = vec4(c, 1.); }`,
    { t: { value: null }, b1: { value: null }, b2: { value: null }, aa: { value: 0 }, expo: { value: 1 }, bloom: { value: .3 }, sat: { value: 1.1 }, con: { value: 1.06 }, vig: { value: .22 }, warm: { value: 1 }, time: { value: 0 }, res: { value: new THREE.Vector2() } }),
};
PP.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), PP_M.final); PP.q.frustumCulled = false; PP.scene.add(PP.q);
function ppRT(w, h, ms = 0, depth = false){ const r = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: depth, samples: ms }); r.texture.minFilter = r.texture.magFilter = THREE.LinearFilter; r.texture.generateMipmaps = false; return r; }
const _ppv = new THREE.Vector2();
function ppSize(){
  renderer.getDrawingBufferSize(_ppv); const w = _ppv.x | 0, h = _ppv.y | 0; if (w === PP.w && h === PP.h && PP.rt) return;
  PP.w = w; PP.h = h;
  if (!PP.rt){ PP.rt = ppRT(w, h, PP.ms ?? 4, true); PP.b = [ppRT(1, 1), ppRT(1, 1), ppRT(1, 1), ppRT(1, 1)]; }
  PP.rt.setSize(w, h);
  const w4 = Math.max(1, w >> 2), h4 = Math.max(1, h >> 2), w8 = Math.max(1, w >> 3), h8 = Math.max(1, h >> 3);
  PP.b[0].setSize(w4, h4); PP.b[1].setSize(w4, h4); PP.b[2].setSize(w8, h8); PP.b[3].setSize(w8, h8);
}
function ppPass(mat, target){ PP.q.material = mat; renderer.setRenderTarget(target); renderer.render(PP.scene, PP.cam); }
// 하늘은 예전 화면과 똑같이 보이도록 색 변환을 거꾸로 걸어 둔다
(() => { const I = new THREE.Matrix3().set(.59719, .35458, .04823, .07600, .90834, .01566, .02840, .13383, .83777), O = new THREE.Matrix3().set(1.60475, -.53108, -.07367, -.10208, 1.10813, -.00605, -.00327, -.07276, 1.07602);
  sky.material.uniforms.uInI.value.copy(I).invert(); sky.material.uniforms.uOutI.value.copy(O).invert(); PP.I = I; PP.O = O; })();
// 안개에 묻힌 땅이 화면에서 어떤 색으로 보이는지 구해, 하늘 맨 아래를 그 색으로 잇는다. 지평선에 금이 가지 않는다
const _fgv = V3(), _fgS = v => v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055;
function fogSeen(){ const c = scene.fog.color, e = renderer.toneMappingExposure / .6, f = v => (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .432951) + .238081); _fgv.set(c.r * e, c.g * e, c.b * e).applyMatrix3(PP.I); _fgv.set(f(_fgv.x), f(_fgv.y), f(_fgv.z)).applyMatrix3(PP.O); return sky.material.uniforms.uFogD.value.set(_fgS(clamp(_fgv.x, 0, 1)), _fgS(clamp(_fgv.y, 0, 1)), _fgS(clamp(_fgv.z, 0, 1))); }
function ppActive(){ return PP.ok && !PP.fail && SET.q > 0; }
const renderPP0 = render;
render = function(){
  const on = ppActive(); renderer.info.autoReset = false; renderer.info.reset();
  sky.material.uniforms.uLin.value = on ? 1 : 0; sky.material.uniforms.uExpo.value = renderer.toneMappingExposure; fogSeen();
  if (!on){ renderPP0(); return; }
  try {
    ppSize();
    renderer.setRenderTarget(PP.rt); renderPP0();
    const B = PP.b, U = PP_M;
    U.bright.uniforms.t.value = PP.rt.texture; U.bright.uniforms.px.value.set(1 / PP.w, 1 / PP.h); U.bright.uniforms.th.value = 2.3 - ENV.nightish * 1.1; ppPass(U.bright, B[0]);
    U.blur.uniforms.t.value = B[0].texture; U.blur.uniforms.d.value.set(1 / B[0].width, 0); ppPass(U.blur, B[1]);
    U.blur.uniforms.t.value = B[1].texture; U.blur.uniforms.d.value.set(0, 1 / B[0].height); ppPass(U.blur, B[0]);
    U.down.uniforms.t.value = B[0].texture; U.down.uniforms.px.value.set(.5 / B[0].width, .5 / B[0].height); ppPass(U.down, B[2]);
    U.blur.uniforms.t.value = B[2].texture; U.blur.uniforms.d.value.set(1 / B[2].width, 0); ppPass(U.blur, B[3]);
    U.blur.uniforms.t.value = B[3].texture; U.blur.uniforms.d.value.set(0, 1 / B[2].height); ppPass(U.blur, B[2]);
    if (!PP.checked){ PP.checked = true; const gl = renderer.getContext(); for (const r of [PP.rt, B[0], B[2]]){ const pr = renderer.properties.get(r), fb = pr.__webglMultisampledFramebuffer || pr.__webglFramebuffer;
        if (fb){ gl.bindFramebuffer(gl.FRAMEBUFFER, fb); const st = gl.checkFramebufferStatus(gl.FRAMEBUFFER); if (st !== gl.FRAMEBUFFER_COMPLETE) PP.fail = true; } }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); renderer.resetState(); if (PP.fail){ console.warn('PP framebuffer incomplete'); renderer.setRenderTarget(null); renderPP0(); return; } }
    const f = U.final.uniforms; f.t.value = PP.rt.texture; f.b1.value = B[0].texture; f.b2.value = B[2].texture; f.expo.value = renderer.toneMappingExposure; f.res.value.set(PP.w, PP.h); f.time.value = (f.time.value + 1.37) % 97;
    f.bloom.value = .26 + ENV.nightish * .22; f.warm.value = .55 + ENV.dusk * 1.2 - ENV.night * .4; f.sat.value = 1.06 - ENV.rain * .1; f.con.value = 1.04; f.vig.value = .2 + ENV.night * .08;
    ppPass(U.final, null);
  } catch (e){ console.warn('PP off', e); PP.fail = true; renderer.setRenderTarget(null); }
};

// ---------- 차·사람 밑 부드러운 그늘 ----------
const CSHADOW = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.45, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv), m = new THREE.MeshBasicMaterial({ map: t, color: 0x000000, transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  const im = new THREE.InstancedMesh(geo, m, 260); im.count = 0; im.frustumCulled = false; im.renderOrder = 1; scene.add(im); return im;
})();
const _csm = new THREE.Matrix4(), _csq = new THREE.Quaternion(), _csv = V3(), _css = V3(), _csy = V3(0, 1, 0);
function updateContactShadows(){
  let k = 0; const cx = camera.position.x, cz = camera.position.z, R2 = 90 * 90;
  for (const c of cars){ if (k >= 260) break; if (!c.group.visible || c.dead) continue; const dx = c.x - cx, dz = c.z - cz; if (dx * dx + dz * dz > R2) continue;
    _csq.setFromAxisAngle(_csy, c.yaw); _csm.compose(_csv.set(c.x, c.y + .03, c.z), _csq, _css.set(c.t.W * 1.25, 1, c.t.L * 1.12)); CSHADOW.setMatrixAt(k++, _csm); }
  for (const h of humans){ if (k >= 260) break; if (!h.group.visible) continue; const p = h.group.position, dx = p.x - cx, dz = p.z - cz; if (dx * dx + dz * dz > 60 * 60) continue;
    const s = h.anim && h.anim.dead ? 1.6 : .8; _csm.compose(_csv.set(p.x, p.y + .03, p.z), _csq.identity(), _css.set(s, 1, s)); CSHADOW.setMatrixAt(k++, _csm); }
  if (player && player.group.visible && !player.inCar){ const p = player.group.position; _csm.compose(_csv.set(p.x, p.y + .03, p.z), _csq.identity(), _css.set(.8, 1, .8)); CSHADOW.setMatrixAt(k++, _csm); }
  CSHADOW.count = k; CSHADOW.instanceMatrix.needsUpdate = true; CSHADOW.material.opacity = .5 * (1 - ENV.nightish * .4);
}
const renderCS0 = render;
render = function(){ updateContactShadows(); renderCS0(); };

// 그늘진 길이 너무 파랗지 않게: 땅은 하늘 반사를 덜 받게
{ const buildCityQ2 = buildCity; buildCity = function(...a){ const r = buildCityQ2(...a); if (CITY.ground) CITY.ground.material.envMapIntensity = .55; return r; }; }
