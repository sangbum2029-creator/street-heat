// =================== 밤거리 불빛: 가로등이 바닥 무늬를 살리며 비추고, 가까운 등은 사람과 차도 밝힌다 ===================
const LAMPL = { i: null, w: null, k: 0, t: 0, add: null, mul: null };
function lampLook(){
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), R = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [t, v] of [[0, 1], [.12, .93], [.28, .68], [.45, .39], [.62, .17], [.78, .06], [.9, .014], [1, 0]]) R.addColorStop(t, `rgb(${v * 255 | 0},${v * 255 | 0},${v * 255 | 0})`); g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); g.fillStyle = R; g.fillRect(0, 0, 128, 128);
  const m = LAMPL.mul = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '').replace('#include <fog_fragment>', '#ifdef USE_FOG\n gl_FragColor.rgb *= 1. - smoothstep(fogNear, fogFar, vFogDepth);\n#endif'); }; LAMPL.add = lampPools.material; lampPools.geometry = new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2);
}
// 걷고 있을 때는 전조등으로 쓰던 빛 하나를 가장 가까운 가로등에 옮겨 단다
function lampSpot(dt){
  const L = LAMPL, n = ENV.nightish, P = player, S = carSpot; if (!S || !P) return; const drive = P.inCar && !noLamp(P.car);
  if (lampPools && L.mul){ const hdr = typeof ppActive === 'function' && ppActive(), M = hdr ? L.mul : L.add; if (lampPools.material !== M) lampPools.material = M; if (hdr) M.color.setRGB(4.3 * n, 3.15 * n, 1.8 * n); else M.opacity = .5 * n; }
  if (drive || n < .05 || ROOM.cur){ L.k = 0; L.i = null; if (S.angle !== .55){ S.angle = .55; S.penumbra = .55; S.distance = 55; S.decay = 1.4; S.color.setHex(0xfff1d6); } return; }
  L.t -= dt; const p = nowPos(); if (L.t <= 0){ L.t = .3; let b = null, bd = 17 * 17; for (const c of chunks){ if (p.x < c.x0 - 9 || p.x > c.x1 + 9 || p.z < c.z0 - 9 || p.z > c.z1 + 9) continue; for (const q of c.lamps){ if (q.off) continue; const dx = q[0] + Math.sin(q[2]) * 2 - p.x, dz = q[1] + Math.cos(q[2]) * 2 - p.z, d = dx * dx + dz * dz - (q === L.i ? 14 : 0); if (d < bd){ bd = d; b = q; } } } L.w = b; }
  if (L.w !== L.i){ L.k -= dt * 5; if (L.k <= 0){ L.k = 0; L.i = L.w; } } else if (L.i) L.k = Math.min(1, L.k + dt * 4); if (!L.i) return; const q = L.i, x = q[0] + Math.sin(q[2]) * 2, z = q[1] + Math.cos(q[2]) * 2;
  S.angle = 1.12; S.penumbra = 1; S.distance = 16; S.decay = 1.1; S.color.setHex(0xffd9a0); S.position.set(x, 6.7, z); S.target.position.set(x, 0, z); S.intensity = 24 * L.k * n;
}
const updateEnvGL = updateEnv;
updateEnv = function(dt, first){ updateEnvGL(dt, first); lampSpot(dt || 0); };
const extrasInitGL = extrasInit;
extrasInit = function(d){ extrasInitGL(d); if (lampPools) lampLook(); };
