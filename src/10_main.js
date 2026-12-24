// =================== 카메라 ===================
const _cpos = V3(), _cdir = V3(), _piv = V3(), _look = V3();
let camSm = null;
function updateCamera(dt){
  const P = player;
  cam.pitch = clamp(cam.pitch + cam.kick * .8, -1.05, .75); cam.kick = Math.max(0, cam.kick - dt * .6) * Math.exp(-14 * dt);
  if (P.dead){
    // 벽에 막히지 않는 쪽을 골라, 쓰러진 자리를 비스듬히 내려다본다
    _piv.copy(P.pos).add(_v1.set(0, .6, 0)); const dir = a => _cdir.set(Math.sin(a) * .8, .6, Math.cos(a) * .8);
    if (P.dcA === undefined || P.deadT < P.dcL){ let b = -1e9; const a0 = cam.yaw + Math.PI; for (let i = 0; i < 16; i++){ const a = a0 + i * .3927, s = Math.min(7.5, rayBuildings(_piv, dir(a), 7.5)) + Math.cos(a - a0) * 1.5; if (s > b){ b = s; P.dcA = a; } } if (camSm && camSm.distanceTo(P.pos) > 20) camSm = null; }
    P.dcL = P.deadT; dir(P.dcA + Math.sin(Math.min(P.deadT, 6) * .5) * .4); _cpos.copy(_piv).addScaledVector(_cdir, Math.max(1.6, rayBuildings(_piv, _cdir, 7.5) - .5));
    if (!camSm) camSm = _cpos.clone(); camSm.lerp(_cpos, 1 - Math.exp(-6 * dt)); camera.position.copy(camSm); camera.lookAt(_piv);
    camera.fov = damp(camera.fov, 60, 3, dt); camera.updateProjectionMatrix(); return;
  }
  if (P.inCar){
    const c = P.car;
    cam.carLookT -= dt; if (cam.carLookT <= 0) cam.carLook = damp(cam.carLook, 0, 2.2, dt);
    const back = c.vF < -2 ? Math.PI : 0;
    const ty = c.yaw + cam.carLook + back;
    cam.yaw += angDiff(cam.yaw, ty) * (1 - Math.exp(-(cam.carLookT > 0 ? 18 : 4.5) * dt));
    if (cam.carLookT <= 0) cam.pitch = damp(cam.pitch, -.18, 2, dt);
    const dist = (c.t.bike ? 3.9 : 6.6 + c.t.L * .35) + Math.min(Math.abs(c.vF), 40) * .045 + (cam.mode === 1 ? 4.5 : 0), fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
    _piv.set(c.x, c.y + c.t.h2 * .75 + .5, c.z);
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    _cpos.set(_piv.x - fx * dist * cp, _piv.y - sp * dist + 1.1 + (cam.mode === 1 ? 1.6 : 0), _piv.z - fz * dist * cp);
    if (cam.mode === 2){ const hx = Math.sin(c.yaw), hz = Math.cos(c.yaw); _cpos.set(c.x + hx * (c.t.cabO + c.t.cabL * .5 + .3), c.y + c.t.h2 + .12, c.z + hz * (c.t.cabO + c.t.cabL * .5 + .3)); camSm = _cpos.clone(); camera.position.copy(_cpos);
      camera.lookAt(_look.set(c.x + Math.sin(cam.yaw) * 30, c.y + c.t.h2 - .3 + cam.pitch * 10, c.z + Math.cos(cam.yaw) * 30)); camera.fov = damp(camera.fov, clamp(FOV_BASE + 6 + Math.abs(c.vF) * .4, 60, 95), 3, dt); camera.updateProjectionMatrix(); return; }
    _cdir.copy(_cpos).sub(_piv); const L = _cdir.length(); _cdir.divideScalar(L);
    const t = rayBuildings(_piv, _cdir, L); if (t < L) _cpos.copy(_piv).addScaledVector(_cdir, Math.max(1.5, t - .4));
    if (!camSm) camSm = _cpos.clone(); camSm.lerp(_cpos, 1 - Math.exp(-14 * dt));
    camera.position.copy(camSm);
    camera.lookAt(_look.set(c.x + fx * 2, _piv.y + .3, c.z + fz * 2));
    camera.fov = damp(camera.fov, clamp(FOV_BASE - 2 + Math.abs(c.vF) * .5 + (P.boosting ? 10 : 0), 60, 98), 3, dt);
  } else {
    const aim = isAiming() || (IS_TOUCH && P.aimHold > 0);
    const scope = aim && P.cur === 'sniper' && P.anim.aim > .6;
    if (scope !== !!cam.scope){ cam.scope = scope; $('scope').classList.toggle('hidden', !scope); }
    if (scope){ const fx0 = Math.sin(cam.yaw), fz0 = Math.cos(cam.yaw), cp0 = Math.cos(cam.pitch), sp0 = Math.sin(cam.pitch);
      _cdir.set(fx0 * cp0, sp0, fz0 * cp0); camera.position.set(P.pos.x, P.pos.y + 1.64, P.pos.z).addScaledVector(_cdir, .35); camSm = camera.position.clone();
      camera.lookAt(_look.copy(camera.position).add(_cdir)); camera.fov = damp(camera.fov, 13 / SCOPEZ.z, 14, dt); camera.updateProjectionMatrix(); P.group.visible = false; return; }
    const baseD = [4.3, 6.4, 3.0][cam.mode || 0];
    cam.dist = damp(cam.dist, aim ? 2.15 : baseD, 10, dt); cam.sh = damp(cam.sh, aim ? .72 : .55, 10, dt);
    const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    _cdir.set(fx * cp, sp, fz * cp);
    _piv.set(P.pos.x, P.pos.y + 1.58, P.pos.z);
    const rx = -fz, rz = fx;
    const sx = _piv.x + rx * cam.sh, sz = _piv.z + rz * cam.sh;
    _v2.set(sx, _piv.y + .15, sz);
    _cpos.set(sx - _cdir.x * cam.dist, _piv.y + .15 - _cdir.y * cam.dist, sz - _cdir.z * cam.dist);
    _v3.copy(_cpos).sub(_piv); const L = _v3.length(); _v3.divideScalar(L);
    const t = rayBuildings(_piv, _v3, L); if (t < L) _cpos.copy(_piv).addScaledVector(_v3, Math.max(.3, t - .3));
    if (_cpos.y < groundY(_cpos.x, _cpos.z) + .2) _cpos.y = groundY(_cpos.x, _cpos.z) + .2;
    if (!camSm) camSm = _cpos.clone();
    camSm.lerp(_cpos, 1 - Math.exp(-30 * dt)); camera.position.copy(camSm);
    camera.lookAt(_look.copy(camera.position).add(_cdir));
    camera.fov = damp(camera.fov, aim ? FOV_BASE * .73 : FOV_BASE, 10, dt);
    if (IS_TOUCH && (aim || inp.fire)) aimAssist(dt);
  }
  if (shake > 0){ camera.position.add(_v1.set(RR(-1, 1), RR(-1, 1), RR(-1, 1)).multiplyScalar(Math.min(shake, 1.4) * [0, .25, .44, .09][SET.shake ?? 1])); shake = Math.max(0, shake - dt * 1.8); }
  camera.updateProjectionMatrix();
}
function aimAssist(dt){
  let best = null, bs = .22;
  camera.getWorldDirection(_v1);
  for (const h of humans){ if (h.dead || !h.group.visible) continue; if (!(h.hostile || h.kind === 'gang' || h.kind === 'boss')) continue;
    _v2.copy(h.group.position); _v2.y += 1.25; _v3.copy(_v2).sub(camera.position); const d = _v3.length(); if (d > 55) continue; _v3.divideScalar(d);
    const ang = Math.acos(clamp(_v3.dot(_v1), -1, 1)); if (ang < bs){ bs = ang; best = _v3.clone(); } }
  if (!best) return;
  const ty = Math.atan2(best.x, best.z), tp = Math.asin(clamp(best.y, -1, 1));
  cam.yaw += angDiff(cam.yaw, ty) * (1 - Math.exp(-6 * dt)); cam.pitch += (tp - cam.pitch) * (1 - Math.exp(-6 * dt));
}
let menuT = 0;
function menuCamera(dt){
  menuT += dt * .045;
  const r = 300, a = menuT + 2.2;
  camera.position.set(Math.cos(a) * r, 105 + Math.sin(menuT * 2) * 12, Math.sin(a) * r);
  camera.lookAt(0, 22, 0); camera.fov = 60; camera.updateProjectionMatrix();
}

// =================== 루프 ===================
let last = performance.now();
// 한 부분에서 문제가 나도 게임은 계속 돌게 한다. 같은 문제는 한 번만 기록한다
const GUARD = {};
function guard(k, f){ try { f(); } catch (e){ if (!GUARD[k]){ GUARD[k] = 1; console.error('[' + k + ']', e); } } }
// 사람 한 명에게 문제가 생기면 그 사람만 진정시키고 나머지는 그대로 움직인다
function moveHumans(dt){ for (let i = 0; i < humans.length; i++){ const h = humans[i]; try { updateHuman(h, dt, i); } catch (e){ guard('인물', () => { throw e; }); h.hostile = false; h.anim.aim = 0; if (!h.dead){ h.home = h.home || { x: h.group.position.x, z: h.group.position.z }; h.state = h.route ? 'walk' : 'loiter'; } } } }
function step(dt){
  frameNo++; guard('벽 그림', facFrame); guard('거리 그림', stFrame);
  if (player && player.dead && player.deadT < 2) dt *= .4;
  if (SLOW.t > 0){ SLOW.t -= dt; if (!NET.on) dt *= .3; }
  if (started && !paused){
    gameT += dt;
    guard('플레이어', () => updatePlayer(dt)); moveHumans(dt);
    guard('사람 간격', separateHumans); guard('자동차', () => updateCars(dt, gameT)); guard('헬기', () => { for (let i = helis.length - 1; i >= 0; i--) updateHeli(helis[i], dt); });
    guard('수배', () => updateWanted(dt)); guard('등장', () => updateSpawner(dt)); guard('줍기', () => updatePickups(dt)); guard('미션', () => updateMission(dt)); guard('추가 기능', () => updateExtras(dt));
    guard('카메라', () => updateCamera(dt));
    dmgFlash = Math.max(0, dmgFlash - dt * 1.4);
    hud.vig.style.opacity = Math.min(1, dmgFlash + (player.hp < 25 && !player.dead ? .35 + Math.sin(gameT * 6) * .15 : 0));
    let sv = 0; for (const c of cars) if ((c.police || c.type === 'ambul') && (c.siren || c.ai?.mode === 'chase') && !c.dead){ const dd = Math.hypot(c.x - camera.position.x, c.z - camera.position.z); sv = Math.max(sv, clamp(1 - dd / 120, 0, 1)); }
    audioTick(player.inCar ? clamp(Math.abs(player.car.vF) / player.car.t.vmax, 0, 1) : 0, player.inCar, sv, gameT, player.inCar ? (player.car.t.eng || 1) : 1);
    guard('화면', () => { updateHUD(); drawRadar(); });
    const fp = player.inCar ? player.car : player.pos; updateSun(fp.x, fp.z);
  } else if (!started){ menuCamera(dt); updateEnv(dt * .5); updateSun(0, 0); for (const c of cars) if (c.ai && c.ai.mode === 'traffic') trafficAI(c, dt); moveHumans(dt); }
  updateFX(dt);
}
function updateWheelsMatrices(){ for (const c of cars) c.group.updateMatrixWorld(); }
function render(){ updateWheelsMatrices(); updateWheels(); renderer.render(scene, camera); }
function frame(now){
  requestAnimationFrame(frame);
  const dt = clamp((now - last) / 1000, .001, .05); last = now;   // 시작이 오래 걸린 기기에서는 now가 last보다 앞설 수 있다. 시간이 거꾸로 가면 카메라가 하늘로 튄다
  guard('프레임', () => step(dt)); render();
}

// =================== 메뉴 / 일시정지 ===================
function setPaused(v){
  if (uiOpen){ if (!v) closeUI(); return; }
  paused = v; $('pause').classList.toggle('hidden', !v); if (v) renderPauseInfo();
  if (v){ inp.fire = inp.aim = false; for (const k in keys) keys[k] = false; if (document.pointerLockElement) document.exitPointerLock?.(); }
  else { last = performance.now(); tryLock(); }
}
function startGame(){
  audioInit(); applySettings(false);
  $('menu').classList.add('hidden'); $('hud').classList.remove('hidden');
  if (IS_TOUCH){ $('touch').classList.remove('hidden'); document.body.classList.add('touch'); }
  started = true; paused = false; camSm = null; last = performance.now();
  cam.yaw = player.yaw; cam.pitch = -.12;
  tryLock();
  setTimeout(() => notify(IS_TOUCH ? '왼쪽 엄지로 걷고, 오른쪽을 끌어 둘러봐요' : 'WASD로 걷고, 마우스로 둘러보고, 클릭하면 쏴요', 5), 400);
  updateHUD(true);
}
$('bPlay').addEventListener('click', () => { if (!player) return; startGame(); });
$('bResume').addEventListener('click', () => setPaused(false));
setOpt('bMute', '소리: 켬'); setOpt('bFull', '전체 화면: 끔');
$('bGuide').addEventListener('click', () => { $('pause').classList.add('hidden'); openGuide(); uiOpen = 'guideP'; });
$('bHome').addEventListener('click', () => goHome());
// 처음 화면으로: 저장하고 게임 화면을 접는다
function goHome(){
  if (ROOM.cur){ const b = ROOM.back; cleanupRoom(); player.pos.set(b.x, groundY(b.x, b.z), b.z); } if (REC.on) recStop(); if (NET.want) netLeave(); saveLocal(); REC.tod = ENV.tod; ENV.tod = 10.4; updateEnv(0, true);
  $('pause').classList.add('hidden'); $('hud').classList.add('hidden'); $('touch').classList.add('hidden'); $('menu').classList.remove('hidden'); $('menu').scrollTop = 0; paused = started = false; if (STORY.label) STORY.label(); recMenu();
}
$('bPause').addEventListener('click', () => setPaused(true));
$('bPause').addEventListener('touchstart', e => { e.preventDefault(); setPaused(true); }, { passive: false });
$('bMute').addEventListener('click', () => { setMuted(!AU.muted); setOpt('bMute', '소리: ' + (AU.muted ? '끔' : '켬')); });
document.addEventListener('fullscreenchange', () => setOpt('bFull', '전체 화면: ' + (document.fullscreenElement ? '켬' : '끔')));
$('bFull').addEventListener('click', () => { try { const r = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); r?.catch?.(() => notify('전체 화면을 쓸 수 없어요')); } catch (e){ notify('전체 화면을 쓸 수 없어요'); } });
$('bSens').addEventListener('click', () => { SET.sens = (SET.sens + 1) % 3; applySettings(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && started && !paused) setPaused(true); });

// =================== 저장 (새 버전으로 바뀌어도 진행 유지) ===================
function snapshotState(){
  if (!player) return {};
  return { money: player.money, weapons: JSON.parse(JSON.stringify(player.weapons)), cur: player.cur, hp: Math.round(player.hp), armor: Math.round(player.armor), pos: [Math.round(player.pos.x * 10) / 10, Math.round(player.pos.z * 10) / 10], mn: MS.n, tod: Math.round(ENV.tod * 100) / 100, ...extraSnap() };
}
// 저장에서 모양이 틀어진 부분만 버린다. 나머지는 그대로 이어서 할 수 있다
function cleanSave(d){
  if (!d || typeof d !== 'object' || Array.isArray(d)) return null; for (const k of ['loot', 'wash', 'rl', 'heat', 'cos', 'rv']) if (d[k] && (typeof d[k] !== 'object' || Array.isArray(d[k]))) delete d[k];
  if (d.blk) d.blk = (Array.isArray(d.blk) ? d.blk : []).filter(q => Array.isArray(q) && typeof q[0] === 'string' && q.length > 1); return d;
}
function saveLocal(){ try { localStorage.setItem('streetheat.v1', JSON.stringify(snapshotState())); } catch (e){} }
function applySave(d){
  if (!d || typeof d !== 'object') return;
  player.money = Math.max(0, d.money | 0) || 0; if (d.money === null) player.money = 300;
  if (d.weapons) for (const k of WORDER) if (d.weapons[k]) player.weapons[k] = { clip: d.weapons[k].clip | 0, ammo: d.weapons[k].ammo | 0 };
  if (d.cur && player.weapons[d.cur]){ player.cur = d.cur; player.gun.geometry = GUN_GEO[d.cur]; }
  if (d.hp > 0) player.hp = Math.min(100, d.hp); if (d.armor >= 0) player.armor = Math.min(100, d.armor);
  if (Array.isArray(d.pos)){ const p = { x: +d.pos[0] || 0, z: +d.pos[1] || 0 }; collideCircle(p, .4); player.pos.set(p.x, groundY(p.x, p.z), p.z); }
  if (d.mn) MS.n = d.mn | 0;
  if (typeof d.tod === 'number' && d.tod >= 0 && d.tod < 24) ENV.tod = d.tod;
}
setInterval(() => { if (started) saveLocal(); }, 8000);
addEventListener('pagehide', saveLocal);

// 한 단계씩 짓고, 사이마다 화면에 어디까지 왔는지 보여 준다
async function boot(saved){
  const L = $('load'), at = async t => { L.textContent = t; if (!TEST) await new Promise(r => setTimeout(r, 30)); }, T = window.__bootT = {}; let t0 = performance.now(); const lap = k => { T[k] = Math.round(performance.now() - t0); t0 = performance.now(); };
  await at('간판 글씨를 준비하는 중 (1/5)'); if (document.fonts && document.fonts.load) await Promise.race([document.fonts.load('400 40px "Black Han Sans"', '가A'), new Promise(r => setTimeout(r, 2500))]).catch(() => {}); lap('font');
  await at('길과 건물을 짓는 중 (2/5)'); buildCity(); lap('city'); facReady('home'); lap('walls');
  await at('하늘과 간판을 거는 중 (3/5)'); envInit(); lap('env'); buildMapCanvas(); lap('map');
  setParticleScale(); addEventListener('resize', setParticleScale);
  player = makePlayer(POI.hosp.x + 6, POI.hosp.z + 4);   // 병원 처마 기둥이 카메라를 가리지 않는 자리
  let d = saved && 'money' in saved ? saved : null;
  if (!d){ try { d = JSON.parse(localStorage.getItem('streetheat.v1') || 'null'); } catch (e){ d = null; } }
  d = cleanSave(d);
  applySave(d);
  placeStaticPickups();
  await at('나라 열여섯 곳을 여는 중 (4/5)'); extrasInit(d); lap('lands');
  await at('사람들을 부르는 중 (5/5)');
  const hb = blocks.find(q => q.bi + ',' + q.bj === HOSP);
  createCar('sports', POI.hosp.x - 2, hb.z1 + 1.7, Math.PI / 2, { paint: '#c0392b' });
  initialPopulation(); lap('people'); GB_POOL.length = 0;
  window.claude?.hot?.snapshot?.(snapshotState);
  L.textContent = '';
  $('bPlay').disabled = false; netInit(); $('bOnline').disabled = false;
  if (!TEST) requestAnimationFrame(frame);
}
// 그래픽 장치가 멈추면(휴대폰에서 다른 앱을 오래 썼을 때) 알리고 다시 불러오게 한다
$('c').addEventListener('webglcontextlost', e => {
  e.preventDefault(); if (started) saveLocal(); paused = true; const L = uiSheet('lost', '화면이 멈췄어요'); $('shopMoney').textContent = ''; $('bShopX').classList.add('hidden');
  L.append(uiEl('p', '', '기기가 3D 화면을 잠시 껐어요. 하던 게임은 저장했으니 다시 불러오면 이어서 할 수 있어요.')); const b = uiEl('a', 'rp-go', '다시 불러오기'); b.href = location.href; b.style.textAlign = 'center'; b.style.textDecoration = 'none'; b.addEventListener('click', ev => { ev.preventDefault(); location.reload(); }); L.append(b);
});
