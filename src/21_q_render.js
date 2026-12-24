// =================== 퀄리티: 자동 해상도 · 빛 번짐(글로우) ===================
// 자동 해상도: 1초마다 FPS를 재서 해상도 배율을 올리고 내린다
function updateDynRes(){
  DR.n++; const now = performance.now() / 1000; if (!DR.t) DR.t = now;
  if (now - DR.t < 1) return; const fps = DR.n / (now - DR.t); DR.t = now; DR.n = 0; DR.fps = fps;
  if (!SET.q || paused) return; DR.cool--; if (DR.cool > 0) return;
  let s = DR.scale; if (fps < 40 && s > 1) s = Math.max(1, s - .15); else if (fps > 56 && s < DR.max) s = Math.min(DR.max, s + .1);
  if (Math.abs(s - DR.scale) > .01){ DR.scale = s; renderer.setPixelRatio(s); DR.cool = 2; }
}
// 빛 번짐: 가로등·차 전조등·후미등 둘레에 부드러운 빛
const GLOW_N = 320;
const GLOW = (() => {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uI: { value: 1 } },
    vertexShader: `varying vec2 vUv; varying vec3 vC; uniform float uI;
      void main(){ vUv = uv; vC = instanceColor * uI; vec4 mv = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.); float s = length(instanceMatrix[0].xyz);
        mv.xy += position.xy * s; mv.z += s * .35; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vC; void main(){ float d = length(vUv - .5) * 2.; float a = pow(max(1. - d, 0.), 2.4); gl_FragColor = vec4(vC * a, 1.); }` });
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), m, GLOW_N); im.count = 0; im.frustumCulled = false; im.renderOrder = 5;
  im.setColorAt(0, new THREE.Color()); scene.add(im); return im;
})();
const _gm = new THREE.Matrix4(), _gc = new THREE.Color(), _gv = V3();
function glowAdd(x, y, z, size, r, g, b){ const k = GLOW.count; if (k >= GLOW_N) return; _gm.makeScale(size, size, size); _gm.setPosition(x, y, z); GLOW.setMatrixAt(k, _gm); GLOW.setColorAt(k, _gc.setRGB(r, g, b)); GLOW.count = k + 1; }
function updateGlow(){
  GLOW.count = 0; const night = ENV.nightish, cx = camera.position.x, cz = camera.position.z, fog = scene.fog ? scene.fog.far : 400;
  if (night > .05){
    const lit = night * (1 - ENV.rain * .3);
    if (CITY.lamps) for (const L of CITY.lamps){ if (L.off) continue; const dx = L[0] - cx, dz = L[1] - cz; if (dx * dx + dz * dz > 140 * 140) continue; const hx = L[0] + Math.sin(L[2]) * 2, hz = L[1] + Math.cos(L[2]) * 2; glowAdd(hx, 6.7, hz, 3.2, .55 * lit, .45 * lit, .28 * lit); }
  }
  for (const c of cars){
    if (c.dead || !c.group.visible || noLamp(c)) continue; const dx = c.x - cx, dz = c.z - cz, dd = dx * dx + dz * dz; if (dd > Math.min(160, fog) ** 2) continue;
    const t = c.t, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), rx = fz, rz = -fx, live = c.driver === 'player' || !!c.ai || c.remote;
    const A = t._hl, B = t._tl, hy = c.y + (t.bike ? .9 : A ? A[1] : t.h1 - .22), hw = t.bike ? 0 : A ? A[0] : t.W / 2 - .34, fl = A ? A[2] + .03 : t.L / 2 + .05;
    if (live && night > .05){ for (const sd of t.bike ? [0] : [-1, 1]) glowAdd(c.x + fx * fl + rx * hw * sd, hy, c.z + fz * fl + rz * hw * sd, 1.5, .9 * night, .85 * night, .7 * night); }
    const br = c.brake && c.brake.visible ? 1 : 0, ti = br ? .9 : night * .35 * (live ? 1 : 0);
    if (ti > .03){ const ty = c.y + (B ? B[1] : hy - c.y), tw = B ? B[0] : hw, tl = B ? -B[2] + .03 : fl; for (const sd of t.bike ? [0] : [-1, 1]) glowAdd(c.x - fx * tl + rx * tw * sd, ty, c.z - fz * tl + rz * tw * sd, br ? 1.1 : .8, ti, ti * .08, ti * .06); }
    if (c.bars && (c.siren || (c.ai && c.ai.mode === 'chase'))){ const ph = Math.floor(gameT * 7) % 2, by = c.y + t.h2 + .15; glowAdd(c.x + rx * .3, by, c.z + rz * .3, 2.4, ph ? 1 : 0, 0, ph ? 0 : 0); glowAdd(c.x - rx * .3, by, c.z - rz * .3, 2.4, 0, ph ? 0 : .15, ph ? 0 : 1); }
  }
  GLOW.instanceMatrix.needsUpdate = true; if (GLOW.instanceColor) GLOW.instanceColor.needsUpdate = true;
}
const render0 = render;
render = function(){ updateGlow(); render0(); updateDynRes(); };
