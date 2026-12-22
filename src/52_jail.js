// =================== 체포되면 유치장: 15초 안에 보석금, 쇠창살, 친구 차 가운데 하나를 고른다 ===================
const JAIL = { on: false, t: 0, st: 0, key: 'home', tap: 0, tapT: 0, pal: 0, palCD: 0, back: null, mug: null, x: 24400, z: -23880, seize: 0 };
function buildJail(){
  const { x, z } = JAIL, g = new GeoBuilder(), w = 7, d = 6, h = 3.2, C = 0xb9b2a2, D = 0x8a8375;
  LAND.push({ x0: x - w / 2 + .3, x1: x + w / 2 - .3, z0: z - d / 2 + .3, z1: z + d / 2 - .4 });
  for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) gBox(g, .97, .1, .97, x - 3 + i, -.05, z - 2.5 + j, (i + j) % 2 ? 0x77736a : 0x6e6a61);
  g.add(new THREE.PlaneGeometry(w, d + 6), M4(x, h, z + 3, Math.PI / 2, 0, 0), col(0x9a9384)); g.add(new THREE.PlaneGeometry(w, h), M4(x, h / 2, z - d / 2, 0, 0, 0), col(C)); for (const s of [-1, 1]) g.add(new THREE.PlaneGeometry(d + 6, h), M4(x + s * w / 2, h / 2, z + 3, 0, -s * Math.PI / 2, 0), col(C));
  gBox(g, w, .9, .05, x, .45, z - d / 2 + .04, D); for (const s of [-1, 1]) gBox(g, .05, .9, d + 6, x + s * (w / 2 - .04), .45, z + 3, D);
  gBox(g, 2, .12, .9, x - 2.3, .55, z - 1.6, 0x6b4a2a); gBox(g, 1.9, .14, .8, x - 2.3, .67, z - 1.6, 0xdcd3bd); gBox(g, .5, .16, .7, x - 3, .8, z - 1.6, 0xf2e8d2); for (const s of [-.9, .9]) gBox(g, .1, .5, .8, x - 2.3 + s, .25, z - 1.6, 0x4a3424);
  gBox(g, 1.5, .95, .08, x + 1.2, 2.35, z - d / 2 + .06, 0x9cc8dc); for (let k = 0; k < 6; k++) gCyl(g, .035, .035, .95, x + .55 + k * .26, 2.35, z - d / 2 + .13, 0x3a3f44, 6); gBox(g, 1.8, .12, .2, x + 1.2, 1.82, z - d / 2 + .1, D); gBox(g, 1.8, .12, .2, x + 1.2, 2.88, z - d / 2 + .1, D);
  gCyl(g, .28, .22, .42, x + 2.7, .21, z - 2, 0xe8e4da, 12); for (let k = 0; k < 7; k++) gBox(g, .035, .5, .02, x - 1.1 + k * .16 + (k % 5 === 4 ? -.2 : 0), 1.55, z - d / 2 + .05, 0x4a463d, 0, 0, k % 5 === 4 ? 1.1 : 0);
  // 앞쪽 쇠창살과 복도
  for (let k = 0; k <= 22; k++) gCyl(g, .04, .04, h, x - w / 2 + .15 + k * (w - .3) / 22, h / 2, z + d / 2, 0x3a3f44, 7); for (const y of [.35, 1.7, 2.95]) gBox(g, w, .09, .09, x, y, z + d / 2, 0x3a3f44); gBox(g, .3, .4, .16, x + 1.1, 1.4, z + d / 2 + .06, 0x2a2824);
  g.add(new THREE.PlaneGeometry(w, h), M4(x, h / 2, z + d / 2 + 6, 0, Math.PI, 0), col(0xa79f8f)); gBox(g, 1.3, 2.2, .08, x + 1.9, 1.1, z + d / 2 + 5.94, 0x4a5a63); gBox(g, 1.6, 1, .06, x - 1.4, 1.9, z + d / 2 + 5.95, 0xf2e8d2); gBox(g, 1.4, .1, .02, x - 1.4, 2.2, z + d / 2 + 5.9, 0xb8301a); for (let k = 0; k < 3; k++) gBox(g, 1.1 - k * .2, .05, .02, x - 1.5 + k * -.05, 2.02 - k * .16, z + d / 2 + 5.9, 0x645c4e);
  gBox(g, w, .1, 5.6, x, -.05, z + d / 2 + 3, 0x5f5b52); gBox(g, 2.4, .1, .9, x - 1.4, .78, z + 6.6, 0x6b4a2a); gBox(g, 2.2, .7, .1, x - 1.4, .4, z + 6.2, 0x54402c); gBox(g, .6, .42, .06, x - 1.8, 1.08, z + 6.6, 0x222428); gBox(g, 1.4, .06, .4, x, h - .05, z, 0xfffbea);
  const m = new THREE.Mesh(g.build(), ROOM.mat || LM_MAT); scene.add(m); ROOMS.jail = JAIL.room = { t: 'jail', x, z, w, d, h, ex: x, ez: z, staff: [] };
}
const jailEl = (() => { const e = uiEl('div', 'hidden'); e.id = 'jail'; document.body.append(e); return e; })();
const bail = () => Math.min(12000, 200 + JAIL.st * 300 + (LOOT.amt > 0 ? 300 : 0));
function jailUI(){
  if (!JAIL.on){ jailEl.classList.add('hidden'); return; } jailEl.classList.remove('hidden'); jailEl.replaceChildren(); const P = player, h = uiEl('div', 'jl-h'), bar = uiEl('div', 'jl-b'); JAIL.bar = uiEl('i'); bar.append(JAIL.bar); JAIL.cnt = uiEl('b', 'disp', '15');
  h.append(JAIL.cnt, uiEl('p', '', JAIL.tapT > 0 ? '연타하세요! 쇠창살이 휘고 있어요' : JAIL.pal > 0 ? '바깥에서 엔진 소리가 가까워져요…' : `${nameOf(JAIL.key)} 유치장이에요. 어떻게 나갈까요?`)); jailEl.append(h, bar); const row = uiEl('div', 'jl-r');
  const btn = (n, sub, act, off, cls) => { const b = uiEl('button', cls || ''); b.append(uiEl('b', '', n), uiEl('span', '', sub)); b.disabled = !!off; const go = e => { e.preventDefault(); e.stopPropagation(); if (!b.disabled) act(); }; b.addEventListener('pointerdown', go); b.addEventListener('keydown', e => { if (e.key === 'Enter') go(e); }); row.append(b); };
  if (JAIL.tapT > 0) btn('뜯기', IS_TOUCH ? '빠르게 여러 번 누르기' : 'F키나 클릭을 빠르게', jailTap, false, 'big'); else if (!(JAIL.pal > 0)){ const m = bail();
    btn(`보석금 ${won(m)}`, P.money < m ? '돈이 모자라요' : '깨끗하게 나가요', () => jailOut('bail'), P.money < m); btn('쇠창살 뜯기', '7초 안에 연타 · 별 2개', () => { JAIL.tapT = 7; JAIL.tap = 0; jailUI(); }); btn('친구 부르기', JAIL.palCD > gameT ? `${Math.ceil(JAIL.palCD - gameT)}초 뒤에 또 부를 수 있어요` : '벽을 뚫고 와요 · 별 3개', jailPal, JAIL.palCD > gameT); }
  jailEl.append(row); if (JAIL.seize) jailEl.append(uiEl('p', 'jl-n', `경찰이 미입금 현금에서 ${won(JAIL.seize)}을 빼앗았어요. 시간이 다 되면 $${Math.round(LOOT.amt * .2).toLocaleString()}을 더 내고 풀려나요.`));
}
function jailTap(){ if (JAIL.tapT <= 0) return; JAIL.tap++; sfx('bars'); shake = Math.max(shake, .12); if (IS_TOUCH && navigator.vibrate) try { navigator.vibrate(15); } catch (e){} carSparks(player.pos.x + RR(-.4, .4), 1.6, JAIL.z + 2.9, 0, -1, 3); if (JAIL.tap >= 20) jailOut('bars'); }
function jailPal(){ if (JAIL.pal > 0) return; JAIL.pal = 3.2; JAIL.palCD = gameT + 240; jailUI(); if (AU.ctx && !AU.muted){ tone(60, 170, 3, .25, 'sawtooth'); noiseHit(3, 240, 'lowpass', .3); } }
function arrest(){
  const P = player; if (JAIL.on || P.dead) return; const p = nowPos(), key = soilKey(p.x, p.z) || 'home', st = Math.max(1, W.stars); if (P.inCar) playerExitCar(false);
  JAIL.mug = { key, st, t: Date.now(), name: NET.name, loot: LOOT.amt }; JAIL.key = key; JAIL.st = st; JAIL.seize = LOOT.amt > 0 ? Math.round(LOOT.amt * .4) : 0; LOOT.amt -= JAIL.seize; lootUI(); W.busted = true; clearWanted(true); if (MS.active) missionFail('체포되어 미션 실패'); HEIST.on = false; onArrest();
  for (const h of humans) if (h.hostile && h.kind === 'cop'){ h.hostile = false; h.state = 'walk'; h.anim.aim = 0; h.anim.hold = null; assignRoute(h); } for (const c of [...cars]) if (c.ai && c.ai.mode === 'chase') removeCar(c);
  const s = SITES.filter(q => q.A.key === key && q.ik === 'policehq' || q.A.key === key && q.fk === 'policehq'), cp = key === 'home' ? nearestCops(p.x, p.z) : s.length ? { x: s[0].x + DOOR_OF.policehq[0], z: s[0].z + DOOR_OF.policehq[1] + 3 } : { x: p.x, z: p.z }; JAIL.back = { x: cp.x, z: cp.z };
  JAIL.go = true; const f = $('fade'); f.classList.add('on'); sfx('fail'); showCenter('체포됨', `${nameOf(key)}에서 별 ${st}개`, 'dead', 2.4);
  setTimeout(() => { JAIL.on = true; JAIL.t = 15; JAIL.tapT = JAIL.pal = 0; ROOM.cur = JAIL.room; ROOM.site = null; ROOM.svc = null; ROOM.label = '유치장'; ROOM.back = JAIL.back; P.pos.set(JAIL.x, 0, JAIL.z); P.vx = P.vz = 0; P.yaw = 0; cam.yaw = 0; cam.pitch = -.12; camSm = null; ROOM.light.position.set(JAIL.x, 2.7, JAIL.z); ROOM.light.intensity = 9; document.body.classList.add('jailed'); if (document.pointerLockElement) document.exitPointerLock?.(); jailUI(); setTimeout(() => { JAIL.go = false; f.classList.remove('on'); }, 250); }, 900);
}
function onArrest(){ }
function jailOut(how){
  if (!JAIL.on) return; const P = player, b = JAIL.back, f = $('fade'), m = bail(); JAIL.on = false; JAIL.tapT = JAIL.pal = 0; jailUI(); document.body.classList.remove('jailed'); if (how === 'bail') P.money = Math.max(0, P.money - m); if (how === 'time'){ LOOT.amt -= Math.round(LOOT.amt * .2); lootUI(); }
  if (how === 'pal' || how === 'bars'){ shake = 1; sfx('boom', P.pos.x, P.pos.z, .8); for (let k = 0; k < 26; k++) FXN.emit(P.pos.x + RR(-2, 2), RR(.3, 2.4), JAIL.z - 2.6, RR(-3, 3), RR(0, 3), RR(1, 7), RR(.8, 1.8), .5, 2.6, C_DUST, .7, 2, 1); } f.classList.add('on');
  setTimeout(() => {
    cleanupRoom(); const q = { x: b.x + (how === 'bail' || how === 'time' ? 0 : 14), z: b.z + (how === 'bail' || how === 'time' ? 0 : 8) }; collideCircle(q, .5); P.pos.set(q.x, groundY(q.x, q.z), q.z); P.vx = P.vz = 0; P.hp = Math.max(P.hp, 60); camSm = null; updateChunks(true); radarRefresh(true);
    if (how === 'pal'){ const s = randomRoadSpot(0, 60, q.x, q.z) || { x: q.x + 3, z: q.z + 3, yaw: 0 }, c = createCar('muscle', s.x, s.z, s.yaw, { paint: '#b8301a' }); c.everPlayer = true; enterVehicle(c); cam.yaw = c.yaw; P.nitro = 1; addHeat(12, 3); showBanner('미나가 벽을 뚫었어요', '밟으세요! 경찰이 바로 따라와요', 'win'); achieve('jailpal'); }
    else if (how === 'bars'){ addHeat(5, 2); showBanner('쇠창살을 뜯고 나왔어요', '별 2개 · 뒷골목으로 숨으세요', 'win'); achieve('jailbar'); } else if (how === 'bail') showBanner('풀려났어요', `보석금 ${won(m)}을 냈어요`, 'win'); else { ENV.tod = 8; updateEnv(0, true); showBanner('하룻밤 자고 나왔어요', '벌금을 내고 풀려났어요', ''); }
    updateHUD(true); saveLocal(); setTimeout(() => f.classList.remove('on'), 250); if (!IS_TOUCH && !paused) tryLock(); }, 350);
}
ACH.push(['jailpal', '벽을 뚫은 우정', '친구 차로 유치장 벽 뚫고 나오기'], ['jailbar', '맨손 탈옥', '쇠창살을 뜯고 탈옥하기']);
function jailFrame(dt){
  if (!JAIL.on) return; const P = player; JAIL.t -= dt; P.hp = Math.max(P.hp, 40); if (JAIL.bar) JAIL.bar.style.width = (JAIL.tapT > 0 ? JAIL.tap / 20 : JAIL.t / 15) * 100 + '%'; if (JAIL.cnt) JAIL.cnt.textContent = String(Math.max(0, Math.ceil(JAIL.tapT > 0 ? JAIL.tapT : JAIL.pal > 0 ? JAIL.pal : JAIL.t)));
  if (JAIL.tapT > 0){ JAIL.tapT -= dt; JAIL.t = Math.max(JAIL.t, .5); if (JAIL.hit){ if (!JAIL.dn) jailTap(); JAIL.dn = !JAIL.key1; } else JAIL.dn = false; if (JAIL.on && JAIL.tapT <= 0){ notify('조금 모자랐어요. 창살이 다시 제자리로 돌아갔어요', 2.6); JAIL.tapT = 0; jailUI(); } }
  if (JAIL.pal > 0){ JAIL.pal -= dt; JAIL.t = Math.max(JAIL.t, .5); shake = Math.max(shake, .1 * (1 - JAIL.pal / 3.2)); if (JAIL.pal <= 0) return jailOut('pal'); } if (JAIL.t <= 0) jailOut('time');
}
const extrasInitJL = extrasInit;
extrasInit = function(d){ extrasInitJL(d); buildJail(); };
const updateExtrasJL = updateExtras;
updateExtras = function(dt){ updateExtrasJL(dt); guard('유치장', () => jailFrame(dt)); };
// 유치장 안에서는 총을 못 쏘고, 저장된 자리도 경찰서 앞으로 한다
const updatePlayerJL = updatePlayer;
updatePlayer = function(dt){ if (JAIL.on){ JAIL.key1 = inp.carPress || inp.jump; JAIL.hit = JAIL.key1 || inp.fire; inp.carPress = inp.jump = false; } updatePlayerJL(dt); };
const weaponTickJL = weaponTick;
weaponTick = function(dt){ if (JAIL.on) return; weaponTickJL(dt); };
GUIDE.push(['체포와 탈옥', '경찰에게 붙잡히면 유치장에서 15초 안에 고를 수 있어요. 보석금을 내면 깨끗하게 나가고, 쇠창살을 연타로 뜯으면 별 2개, 친구를 부르면 차가 벽을 뚫고 와서 별 3개로 도망쳐요.']);
