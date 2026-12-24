// =================== 휴대폰 배려: 느려지면 저절로 가볍게, 터치 단추는 그림으로 ===================
// ---------- 화질 사다리: 1초마다 프레임을 재서 한 칸씩 내리고, 여유가 생기면 올린다 ----------
// r 해상도 배율의 상한, ms 계단 현상 줄이기(MSAA, 0이면 FXAA), sh 그림자를 몇 프레임마다 새로 그릴지, k 멀리 보기와 군대 수
const STEPS = LOW
  ? [{ r: 2, ms: 4, sh: 1, k: 1 }, { r: 1.5, ms: 4, sh: 1, k: .95 }, { r: 1.25, ms: 4, sh: 2, k: .85 }, { r: 1, ms: 4, sh: 2, k: .7 }, { r: 1, ms: 0, sh: 3, k: .5 }, { r: .8, ms: 0, sh: 3, k: .3 }]
  : [{ r: 1.75, ms: 4, sh: 1, k: 1 }, { r: 1.35, ms: 4, sh: 1, k: 1 }, { r: 1, ms: 4, sh: 2, k: 1 }, { r: 1, ms: 0, sh: 2, k: .9 }, { r: .85, ms: 0, sh: 2, k: .75 }, { r: .7, ms: 0, sh: 3, k: .6 }, { r: .6, ms: 0, sh: 3, k: .5 }];
const LAD = { i: LOW ? 1 : 0, next: null, bad: 0, good: 0, ok: 0, skip: 2, cap: -1, capT: 0, upT: -99, ft: [], last: 0, saved: -1, sh: 1, shN: 0 };
try { const v = parseInt(localStorage.getItem('streetheat.lv'), 10); if (v >= 0 && v < STEPS.length) LAD.i = LAD.saved = v; } catch (e){}
const ladRes = i => Math.min(DR.max, STEPS[i].r), ladSame = (a, b) => ladRes(a) === ladRes(b) && STEPS[a].ms === STEPS[b].ms && STEPS[a].sh === STEPS[b].sh && STEPS[a].k === STEPS[b].k;
function ladSet(i){
  LAD.i = i; LAD.next = null; LAD.skip = 1; const q = STEPS[i], r = SET.q ? ladRes(i) : Math.min(1, ladRes(i)); LITE.k = q.k; LAD.sh = q.sh;
  if (Math.abs(r - DR.scale) > .01){ DR.scale = r; renderer.setPixelRatio(r); setParticleScale(); }
  if (PP.rt && PP.rt.samples !== q.ms){ PP.rt.dispose(); PP.rt.samples = q.ms; } PP.ms = q.ms; PP_M.final.uniforms.aa.value = q.ms ? 0 : 1; sky.material.uniforms.uOct.value = q.ms ? 5 : 3;
}
function ladStep(d){ let i = LAD.i; do { i += Math.sign(d); } while (i > 0 && i < STEPS.length - 1 && ladSame(i, LAD.i)); if (Math.abs(d) > 1) i += Math.sign(d); i = clamp(i, 0, STEPS.length - 1); if (i !== LAD.i) LAD.next = i; }
// 잠깐 끊긴 한 장면에 속지 않도록 1초 동안의 프레임 간격 가운데 값을 쓴다
updateDynRes = function(){
  const now = performance.now(), gap = now - LAD.last; LAD.last = now; if (gap > 700){ LAD.ft.length = 0; DR.t = now; return; } LAD.ft.push(gap); if (now - DR.t < 1000 || LAD.ft.length < 5) return;
  const F = LAD.ft.sort((a, b) => a - b), fps = 1000 / F[F.length >> 1], s = now / 1000; LAD.ft = []; DR.t = now; DR.fps = fps;
  if (document.hidden || (started && paused) || LAD.skip-- > 0) return;
  LAD.bad = fps < 36 ? LAD.bad + 1 : 0; LAD.good = fps > 55 ? LAD.good + 1 : 0; LAD.ok = fps > 40 ? LAD.ok + 1 : 0;
  if (fps < 24 || LAD.bad >= 2){ if (s - LAD.upT < 9){ LAD.cap = LAD.i; LAD.capT = s + 600; } LAD.bad = LAD.good = LAD.ok = 0; ladStep(fps < 24 ? 2 : 1); }
  else if (LAD.i > 0 && (LAD.good >= (LAD.cap < 0 ? 3 : 8) || LAD.ok >= 10) && (s > LAD.capT || LAD.i - 1 > LAD.cap)){ LAD.good = LAD.ok = 0; LAD.upT = s; ladStep(-1); }   // 버틸 만하면 한 칸 선명하게 올려 보고, 느려지면 되돌아와 한동안 다시 올리지 않는다
  if (LAD.i !== LAD.saved && LAD.next === null && s - LAD.upT > 20){ LAD.saved = LAD.i; try { localStorage.setItem('streetheat.lv', LAD.i); } catch (e){} }
};
const applySettingsLI = applySettings;
applySettings = function(save){ applySettingsLI(save); ladSet(LAD.i); };
const updateEnvLI = updateEnv;
updateEnv = function(dt, first){ updateEnvLI(dt, first); const k = SET.q ? LITE.k : Math.min(LITE.k, .7), s = .55 + .45 * k; if (s < .999){ scene.fog.far *= s; scene.fog.near *= s; }
  // 높이 날면 더 멀리 보인다
  const hi = clamp((camera.position.y - 20) / 80, 0, 1) * (AR.on || ROOM.cur ? 0 : 1); if (hi > 0){ scene.fog.far *= 1 + (LOW ? .25 : .8) * hi * k; scene.fog.near *= 1 + .9 * hi; } };
const renderLI = render;
render = function(){
  if (LAD.next !== null) ladSet(LAD.next);   // 크기를 바꾸면 화면이 지워지므로 그리기 직전에 바꾼다
  const c = player && player.inCar && player.car, n = LAD.sh > 1 && c && Math.abs(c.vF || 0) > 8 ? LAD.sh - 1 : LAD.sh;   // 빨리 달릴 때는 그림자가 차를 놓치지 않게
  renderer.shadowMap.autoUpdate = n < 2; if (n > 1 && ++LAD.shN % n === 0) renderer.shadowMap.needsUpdate = true; renderLI();
};
// ---------- 보이지 않는 것은 계산하지 않는다 ----------
// 숨은 사람과 차(만 오천 조각)의 위치 계산을 건너뛴다. 다시 보이는 프레임에는 새로 계산된다
scene.updateMatrixWorld = function(force){ const C = this.children; for (let i = 0; i < C.length; i++){ const o = C[i]; if (o.visible && o.layers.mask !== 2) o.updateMatrixWorld(force); } };
updateWheelsMatrices = function(){ for (const c of cars){ const g = c.group; if (g.visible){ g.updateMatrix(); g.matrixWorld.copy(g.matrix); } } };
// 바닥 고리와 간판은 멀어지면 그리지 않는다
const FAR = { t: 0, x: 1e9, z: 1e9 };
function farSweep(dt){
  const p = camera.position; FAR.t -= dt; if (FAR.t > 0 && Math.abs(p.x - FAR.x) + Math.abs(p.z - FAR.z) < 60) return; FAR.t = .5; FAR.x = p.x; FAR.z = p.z;
  for (const o of scene.children){ if (!o.isMesh || o.isInstancedMesh) continue; let R = o._far; if (R === undefined){ const G = o.geometry, t = G.type; R = o._far = !o.material.isMeshBasicMaterial ? 0 : t === 'RingGeometry' ? 190 : t === 'PlaneGeometry' && G.parameters.width <= 40 && G.parameters.height <= 40 ? 460 : 0; }
    if (R) o.layers.mask = Math.abs(o.position.x - p.x) > R || Math.abs(o.position.z - p.z) > R ? 2 : 1; }
  for (const F of FORMS) if (!F.m.boundingSphere){ F.m.boundingSphere = new THREE.Sphere(V3(F.x, groundY(F.x, F.z) + 1, F.z), Math.hypot(F.cols, F.rows) * F.sp / 2 + 4); F.m.frustumCulled = true; }
  if (!started){ for (const F of FORMS){ F.vis = Math.hypot(F.x - p.x, F.z - p.z) < 800 && openAt('parade', F.A.key); F.m.visible = F.vis; } }
}
const updateFXLI = updateFX;
updateFX = function(dt){ updateFXLI(dt); if (player) farSweep(dt); };
// ---------- 벽에 등을 대면 카메라가 머리에 붙는다. 그때는 내 몸을 잠깐 숨겨서 앞이 보이게 한다 ----------
let bodyHid = false;
const updateCameraLI = updateCamera;
updateCamera = function(dt){
  updateCameraLI(dt); const P = player; if (P.inCar || P.dead || cam.scope){ bodyHid = false; return; }
  const c = camera.position, d = Math.hypot(c.x - P.pos.x, c.y - P.pos.y - 1.5, c.z - P.pos.z), near = d < (bodyHid ? 1.45 : 1.2);
  if (near) P.group.visible = false; else if (bodyHid) P.group.visible = true; bodyHid = near;
};
// ---------- 터치 단추 그림 ----------
const TICON = {
  '발사': '<path d="M3 8h17v4h-7l-1 2.5H8.6L7.5 20H3.4L4.8 13H3z"/>', '조준': '<circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"/>', '점프': '<path d="M12 17V4.5M6.5 10 12 4.5 17.5 10M5 20.5h14"/>',
  '탑승': '<path d="M3.5 16.5v-4l2.7-5.5h11.6l2.7 5.5v4zM3.5 12.3h17M6.5 16.5v2.5M17.5 16.5v2.5"/>', '하차': '<path d="M10.5 5H5v14h5.5M9.5 12H20M15.8 7.5 20.3 12l-4.5 4.5"/>', '상점': '<path d="M4 10v9.5h16V10M3 10l2-5.5h14L21 10zM10 19.5V14h4v5.5"/>',
  '장전': '<path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5M19.7 3.5v4.3h-4.3"/>', '무기': '<path d="M4 8.5h15M15 4.5l4 4-4 4M20 15.5H5M9 11.5l-4 4 4 4"/>', '수류탄': '<circle cx="11.5" cy="14.5" r="6"/><path d="M9.5 8.5v-3h4v3M13.5 6h4.5l1 4"/>',
  '제동': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16.3v.2"/>', '니트로': '<path d="M12.5 3c.5 4 5 5.5 5 10.5a5.5 5.5 0 0 1-11 0c0-2.2 1-3.7 2.4-5 .1 1.9.8 3 2 3.3C10.3 8.5 10.8 5 12.5 3z"/>', '상승': '<path d="M6 12.5 12 6.5l6 6M6 18.5l6-6 6 6"/>', '하강': '<path d="M6 5.5l6 6 6-6M6 11.5l6 6 6-6"/>',
  '화염병': '<path d="M9 21h6v-8l-1.6-2.6V7h-2.8v3.4L9 13zM12 7c-1.6-1.6.4-2.6.4-4.4C14 4 14 5.600 12.700 7"/>', '기름통': '<path d="M6 8h12v12.500H6zM9 8V4.500h4l2.500 3.500M8.500 11.500l7 6M15.500 11.500l-7 6"/>', '원격 폭탄': '<rect x="4.500" y="9" width="15" height="10.500" rx="1.500"/><path d="M8.500 9V6h7v3M12 12v2.500l2 1.300"/>', '폭죽': '<path d="M9.500 8h5v12h-5zM12 8V5.500M12 5.500 9 3M12 5.500 15 3M12 5.500V2.500"/>', '스파이크': '<path d="M3 17h18M5 17l2-6 2 6M10 17l2-6 2 6M15 17l2-6 2 6"/>', 'EMP': '<path d="M13 3 6 13.500h5L10 21l8-11h-5.500z"/>', '스프레이': '<path d="M7.500 9h7v11.500h-7zM9 9V6h4v3M16.500 5.500h3M16.500 8l2.500 1.200M16.500 3l2.500-1.200"/>',
  '라디오': '<path d="M9 17.5V6l9.5-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16" cy="15.5" r="2.5"/>', '시점': '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.7"/>', '경적': '<path d="M4 9.5v5h3.5l6 4.5V5l-6 4.5zM17 9a4.2 4.2 0 0 1 0 6M19.3 6.5a8 8 0 0 1 0 11"/>', '사이렌': '<path d="M6.5 17.5V13a5.5 5.5 0 0 1 11 0v4.5zM4 20.5h16M12 3v1.8M4.8 6l1.3 1.3M19.2 6l-1.3 1.3"/>',
};
function tbPaint(b, l){ b._l = l; b.setAttribute('aria-label', l); b.innerHTML = (TICON[l] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${TICON[l]}</svg>` : '') + '<span></span>'; b.lastChild.textContent = l; }
if (IS_TOUCH) for (const k in tb){ tb[k]._want = tb[k]._want || tb[k].textContent; tbPaint(tb[k], tb[k]._want); }
const updateHUDLI = updateHUD;
updateHUD = function(force){ updateHUDLI(force); if (IS_TOUCH) for (const k in tb){ const b = tb[k]; if (b._want && b._want !== b._l) tbPaint(b, b._want); } };
