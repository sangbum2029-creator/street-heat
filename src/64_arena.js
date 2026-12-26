// =================== 실시간 대전: 번갈아 열리는 대전장 세 곳, 4분짜리 판, 빈자리를 채우는 봇 ===================
// 시계는 server/src/worker.js의 ROUND, PLAY, MODES와 같아야 한다. 모든 방이 같은 시각에 새 판을 시작한다
const AR_ROUND = 260e3, AR_PLAY = 240e3, AR_MODES = ['ffa', 'team', 'coop', 'gun', 'snow', 'last'], AR_NAME = { ffa: '개인전', team: '팀전', coop: '협동전', gun: '총 사다리', snow: '얼음땡 눈싸움', last: '마지막 한 명' }, AR_MN = AR_MODES.length, arTeam = m => m === 'team' || m === 'snow', AR_SAY = { last: '폭풍이 좁혀 와요. 1분씩 네 라운드, 끝까지 남으면 5점이에요', snow: '눈뭉치 세 번이면 눈사람이 돼요. 우리 편이 닿으면 풀려나요', gun: '쓰러뜨릴 때마다 다음 무기로 바뀌어요. 칼까지 쓰면 끝이에요', ffa: '가장 많이 쓰러뜨리면 이겨요', team: '우리 편이 더 많이 쓰러뜨리면 이겨요', coop: '다 함께 봇을 정해진 수만큼 쓰러뜨려요' }, TM_NAME = ['파랑', '빨강'], TM_COL = ['#2f7fb8', '#c8402a'];
// 서버가 아직 방식을 다섯 가지만 알면(mn이 없으면) 차례를 그 서버에 맞춘다
const arMN = () => NET.on && NET.ws instanceof LiveSock ? AR.mn || 5 : AR_MN;
const arRound = t => Math.floor(t / AR_ROUND), arPlay = t => t % AR_ROUND < AR_PLAY, arIdx = n => AR.GM.has(n) ? AR.GM.get(n) : AR.sel && AR.sel.m >= 0 ? AR.sel.m : ((n % arMN()) + arMN()) % arMN(), arModeAt = n => AR_MODES[arIdx(n)], arSolo = m => m === 'ffa' || m === 'gun' || m === 'last', arMode = () => arModeAt(arRound(NET.on ? netNow() : locNow())), arMates = (a, b) => { const m = arMode(); return m === 'coop' || (arTeam(m) && a === b); };
const AR = { on: false, y: .15, M: null, x: 1000, z: 20, w: 38, d: 28, n: -1, play: false, k: 0, d2: 0, B: [], bots: [], pick: [], pads: [], save: null, home: false, t: 0, bsT: 0, thT: 0, scrT: 0, hudT: 0, acc: new Map(), streak: 0, killT: -9, told: 0, built: false, kit: 'smg', scan: 0, pod: 0, GM: new Map(), sel: null };   // GM: 투표로 정한 방식, sel: 연습할 때 고른 것 (87_vote.js)
const BOT_N = ['번개', '구름', '파도', '노을', '여우', '참새', '호두', '단추', '감자', '도토리'].map(n => `${n} (봇)`), BOT_HP = 100;
// ---------- 대전장 고르기: 모양은 65_maps.js에 있다. 판이 바뀔 때마다 다음 대전장으로 옮긴다 ----------
function buildArena(){
  const cv = document.createElement('canvas'); cv.width = 720; cv.height = 400; AR.cv = cv; AR.tex = new THREE.CanvasTexture(cv); AR.tex.colorSpace = THREE.SRGBColorSpace; arUse(AMAPS[0]); MAP_ICON['대'] = ['#23577d', '바다 위 대전장']; AR.built = true;
}
function arUse(M){
  arMapReady(M); if (AR.M !== M){ if (AR.M) AR.M.grp.visible = false; AR.M = M; Object.assign(AR, { x: M.x, z: M.z, w: M.w, d: M.d, B: M.B, pick: M.pick, pads: M.pads }); } M.grp.visible = true; for (const p of M.pick) p.until = 0;
}
// 판에 맞는 대전장과 하늘로 바꾼다
function arScene(n){ const M = arMapOf(n); arUse(M); ENV.tod = M.tod[((Math.floor(n / 3) % 3) + 3) % 3]; ROOM.light.position.set(M.x - 9, 22, M.z + 9); arRadar(); if (snowMesh) snowMesh.visible = false; SKY.first = true; updateEnv(0, true); }
const storyMapIconAR = storyMapIcon, soilKeyAR = soilKey;
storyMapIcon = function(icon){ storyMapIconAR(icon); if (AR.built) icon(AMAPS[0].x, AMAPS[0].z, '대', '#23577d', 12); };
soilKey = function(x, z){ return AR.on ? AR.M.sky : soilKeyAR(x, z); };
// ---------- 발밑: 상자와 계단 위에 올라서고, 점프 패드를 밟으면 날아간다 ----------
const footingAR = footing, footYAR = footY;
footY = (x, z, y) => AR.on ? arFloor(x, z, y, AR.B, .05, .3) : footYAR(x, z, y);
footing = function(P, dt){
  if (!AR.on) return footingAR(P, dt); const fall = P.vy < 0, from = P.pos.y - Math.min(0, P.vy) * dt, up = P.onGround ? .5 : .64, gy = arFloor(P.pos.x, P.pos.z, Math.max(P.pos.y, from), AR.B, .2, up); PLAT.up = up; if (P.padT > 0) P.padT -= dt;
  if (P.pos.y <= gy){
    P.pos.y = from >= gy - .04 ? gy : Math.min(gy, P.pos.y + 9 * dt); if (fall || P.onGround){ const hard = -P.vy; P.vy = 0; if (P.pos.y >= gy - .03){ if (!P.onGround) arLand(P, hard); P.onGround = true; P.padT = 0; } }
  } else if (P.onGround){ if (P.pos.y - gy <= .56){ P.pos.y = Math.max(gy, P.pos.y - 9 * dt); P.vy = 0; } else P.onGround = false; }
  if (P.onGround) for (const p of AR.pads) if (Math.abs(P.pos.y - p.y) < .5 && Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 1){ arPad(P, p); break; }
  return gy;
};
function arPad(P, p){ P.vx = (p.x1 - P.pos.x) / p.T; P.vz = (p.z1 - P.pos.z) / p.T; P.vy = p.vy; P.padT = p.T + .2; P.onGround = false; P.anim.em = ''; tone(240, 980, .28, .16, 'triangle'); noiseHit(.3, 1800, 'bandpass', .3, 1.2); vib(35); stats.pads = (stats.pads || 0) + 1; for (let k = 0; k < 14; k++){ const a = rand() * 6.28; FXA.emit(p.x + Math.cos(a) * .8, p.y + .3, p.z + Math.sin(a) * .8, Math.cos(a) * 1.5, RR(3, 8), Math.sin(a) * 1.5, RR(.25, .5), .16, .03, C_SPARK, 1, 10, .8); } }
function arLand(P, v){ if (v < 6) return; sfx('thud', P.pos.x, P.pos.z, clamp(v / 14, .3, 1)); cam.kick -= Math.min(.05, v * .003); if (v > 9) for (let k = 0; k < 8; k++){ const a = k * .785; FXN.emit(P.pos.x, P.pos.y + .1, P.pos.z, Math.cos(a) * 2.4, .5, Math.sin(a) * 2.4, .5, .3, .9, C_DUST, .4, 0, 3); } }
// ---------- 보이는지, 어디로 갈지 ----------
function arLOS(ax, ay, az, bx, by, bz){
  const dx = bx - ax, dy = by - ay, dz = bz - az; for (const B of AR.B){ if (B.h < ay && B.h < by) continue; let t0 = 0, t1 = 1; if (Math.abs(dx) < 1e-6){ if (ax < B.x0 || ax > B.x1) continue; } else { let a = (B.x0 - ax) / dx, b = (B.x1 - ax) / dx; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) continue; } if (Math.abs(dz) < 1e-6){ if (az < B.z0 || az > B.z1) continue; } else { let a = (B.z0 - az) / dz, b = (B.z1 - az) / dz; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) continue; } if (Math.abs(dy) > 1e-6){ let a = ((B.y0 || -9) - ay) / dy, b = (B.h - ay) / dy; if (a > b) [a, b] = [b, a]; if (Math.max(t0, a) > Math.min(t1, b)) continue; } else if (ay > B.h || (B.y0 && ay < B.y0)) continue; return false; } return true;
}
// 봇이 드는 무기: [한 발 피해, 다가가는 거리, 한 번에 쏘는 수(0이면 여러 발)]
const BOTW = { smg: [8, 13, 0], rifle: [12, 13, 0], shotgun: [26, 7, 1], lmg: [8, 14, 0], pistol2: [8, 12, 0], sniper: [48, 22, 1], revolver: [24, 13, 2], bow: [42, 17, 1], pistol: [12, 12, 3], knife: [40, 1.2, 1], snow: [34, 8, 2], mini: [7, 13, 0] };
const EYE = 1.45, arSee = (a, b) => arLOS(a.x, a.y + EYE, a.z, b.x, b.y + EYE, b.z);
const _pq = new Int32Array(4096), _pf = new Int32Array(4096);
function arPath(ax, az, bx, bz){
  const { nx, nz, S, G, E, R } = AR.M, ci = x => clamp(Math.floor((x - AR.x + AR.w) / S), 0, nx - 1), cj = z => clamp(Math.floor((z - AR.z + AR.d) / S), 0, nz - 1), ok = c => R[c] && !G[c], free = (i, j) => { if (ok(i * nz + j)) return i * nz + j; for (let r = 1; r < 7; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++){ if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const p = i + a, q = j + b; if (p >= 0 && q >= 0 && p < nx && q < nz && ok(p * nz + q)) return p * nz + q; } return i * nz + j; };
  const s = free(ci(ax), cj(az)), e = free(ci(bx), cj(bz)); _pf.fill(-1, 0, nx * nz); let h = 0, t = 0; _pq[t++] = e; _pf[e] = e; while (h < t){ const c = _pq[h++]; if (c === s) break; const i = c / nz | 0, j = c % nz; for (let k = 0; k < 8; k++){ const p = i + NAV_D[k][0], q = j + NAV_D[k][1]; if (p < 0 || q < 0 || p >= nx || q >= nz) continue; const n = p * nz + q; if (_pf[n] >= 0 || !(E[n] & (1 << NAV_R[k]))) continue; _pf[n] = c; _pq[t++] = n; } }
  const out = []; if (_pf[s] < 0) return out; let c = s; for (let k = 0; k < 400 && c !== e; k++){ c = _pf[c]; out.push([AR.x - AR.w + ((c / nz | 0) + .5) * S, AR.z - AR.d + (c % nz + .5) * S]); } return out;
}
// 다시 태어날 자리: 적에게서 가장 멀고 안 보이는 곳
function arSpot(tm, foes){ const m = arMode(), S = AR.M.spots, y = AR.y; let best = S[0], bs = -1e9; for (const s of S){ if (!arSolo(m) && (tm ? s[0] < 20 : s[0] > -20)) continue; const x = AR.x + s[0], z = AR.z + s[1]; let near = 60, seen = 0; for (const f of foes){ near = Math.min(near, Math.hypot(f.x - x, f.z - z)); if (arLOS(f.x, f.y + EYE, f.z, x, y + EYE, z)) seen++; } const v = near - seen * 14 + rand() * 9; if (v > bs){ bs = v; best = s; } } return { x: AR.x + best[0], z: AR.z + best[1] }; }
// ---------- 시작 장비: 골라 두면 다음에 태어날 때부터 들고 나온다 ----------
const KITS = [
  { id: 'smg', n: '돌격', w: 'smg', d: '기관단총 · 수류탄 2', gr: 2, ar: 25 }, { id: 'shotgun', n: '돌파', w: 'shotgun', d: '샷건 · 방탄복 50', gr: 1, ar: 50 },
  { id: 'rifle', n: '소총', w: 'rifle', d: '돌격소총 · 먼 거리', gr: 0, ar: 0 }, { id: 'sniper', n: '저격', w: 'sniper', d: '저격총 · 한 발 한 발', gr: 0, ar: 0 },
], KIT_AMMO = { pistol: 60, smg: 210, shotgun: 30, rifle: 90, sniper: 15 };
const kitOf = () => KITS.find(k => k.id === AR.kit) || KITS[0];
try { const k = localStorage.getItem('streetheat.kit'); if (KITS.some(q => q.id === k)) AR.kit = k; } catch (e){}
function kitSet(id){ if (!KITS.some(k => k.id === id)) return; const was = AR.kit; AR.kit = id; try { localStorage.setItem('streetheat.kit', id); } catch (e){} for (const b of document.querySelectorAll('[data-kit]')) b.classList.toggle('on', b.dataset.kit === id); sfx('pick'); if (!AR.on || was === id) return; if (!player.dead && (!AR.play || gameT - (AR.bornT || 0) < 6)){ kitWear(); notify(`${J(kitOf().n, '으로')} 바꿨어요`, 1.6); } else if (!player.dead) notify(`다음에 다시 시작할 때 ${J(kitOf().n, '으로')} 바뀌어요`, 2.4); }
function kitWear(){ const P = player, k = kitOf(), w = WEAPONS[k.w]; P.weapons = { fists: { clip: 0, ammo: 0 }, pistol: { clip: 12, ammo: KIT_AMMO.pistol } }; P.weapons[k.w] = { clip: w.clip, ammo: KIT_AMMO[k.w] }; P.cur = k.w; P.gun.geometry = GUN_GEO[k.w]; P.grenades = k.gr; P.armor = k.ar; P.reloadT = P.fireT = 0; updateHUD(true); }
function kitBar(cls){ const G = uiEl('div', 'kits ' + (cls || '')); KITS.forEach((k, i) => { const b = uiEl('button', k.id === AR.kit ? 'on' : ''); b.type = 'button'; b.dataset.kit = k.id; if (!IS_TOUCH && cls === 'hudk') b.append(uiEl('kbd', '', i + 1)); b.append(uiEl('b', '', k.n), uiEl('span', '', k.d)); const go = e => { e.preventDefault(); e.stopPropagation(); kitSet(k.id); }; cls === 'hudk' ? b.addEventListener('pointerdown', go) : b.addEventListener('click', go); G.append(b); }); return G; }
const kitHud = kitBar('hudk'); kitHud.id = 'kit'; kitHud.classList.add('hidden'); $('hud').append(kitHud);
addEventListener('keydown', e => { const n = /^Digit([1-4])$/.exec(e.code); if (!n || !AR.on || paused || NET.typing || uiOpen || kitHud.classList.contains('hidden') || ON.emo) return; e.stopImmediatePropagation(); e.preventDefault(); kitSet(KITS[n[1] - 1].id); }, true);
// ---------- 들어가고 나가기 ----------
function arEnter(){
  const P = player; if (!P || !AR.built) return; if (AR.on){ arReset(); NET.want = true; netConnect(); return; } const title = !started; if (title && HOOK.tod != null){ ENV.tod = HOOK.tod; HOOK.tod = null; }
  if (ROOM.cur){ const b = ROOM.back; cleanupRoom(); P.pos.set(b.x, groundY(b.x, b.z), b.z); } if (REC.on) recStop(); if (JAIL.on) jailOut('time'); if (P.inCar) playerExitCar(false); if (MS.active) endMission(); if (HEIST.on) HEIST.on = false; if (NET.side) copOff(); if (P.dead) respawnPlayer(); if (TRY.back){ TRY.back(); TRY.back = null; } P.anim.dead = false; STORY.on = false; clearWanted(true); if (NET.want && NET.md !== 'arena') netClose();
  AR.save = { snap: { weapons: JSON.parse(JSON.stringify(P.weapons)), cur: P.cur, hp: Math.round(P.hp), armor: Math.round(P.armor), pos: [Math.round(P.pos.x * 10) / 10, Math.round(P.pos.z * 10) / 10], gr: P.grenades, tod: Math.round(ENV.tod * 100) / 100 }, hook: HOOK.first, yaw: P.yaw }; HOOK.first = false; AR.home = title; AR.on = true; NET.md = 'arena'; NET.peace = false; SZ.in = null; document.body.classList.add('arena');
  for (const h of [...humans]) if (!h.mission && !h.president) removeHuman(h); for (const c of [...cars]) if (!c.story && !c.special && c !== HOOK.car) removeCar(c); if (title) startGame(); setWeather('clear'); ENV.wT = 1e6; ROOM.light.distance = 110; arReset(); NET.want = true; netConnect(); updateChunks(true);
}
function arReset(){ AR.n = -1; AR.k = AR.d2 = 0; AR.bots = []; AR.acc.clear(); AR.streak = 0; arTurn(true); arSpawnMe(); }
function arLeave(quiet){
  if (!AR.on) return; const P = player, S = AR.save; stageEnd(); AR.on = false; document.body.classList.remove('arena'); $('mt').classList.add('hidden'); $('mtr').classList.add('hidden'); kitHud.classList.add('hidden'); document.body.classList.remove('down'); arUse(AMAPS[0]); if (snowMesh) snowMesh.visible = false; if (!quiet || NET.md === 'arena'){ NET.want = false; netClose(); NET.status = ''; } NET.md = 'city'; NET.code = ''; AR.bots = []; arFree(); updateNetUI();
  P.dead = P.anim.dead = false; P.anim.deadT = 0; P.group.rotation.x = 0; P.weapons = S.snap.weapons; P.cur = S.snap.cur; P.gun.geometry = GUN_GEO[P.cur]; P.hp = Math.max(40, S.snap.hp); P.armor = S.snap.armor; P.grenades = S.snap.gr; P.reloadT = P.padT = 0; P.vy = 0; P.onGround = true; const q = { x: S.snap.pos[0], z: S.snap.pos[1] }; collideCircle(q, .4); P.pos.set(q.x, groundY(q.x, q.z), q.z); P.vx = P.vz = 0; P.yaw = cam.yaw = S.yaw; ENV.tod = S.snap.tod; ENV.wT = 120; ROOM.light.intensity = 0; ROOM.light.distance = 40; HOOK.first = S.hook; AR.save = null; camSm = null; updateEnv(0, true); updateChunks(true); radarRefresh(true); initialPopulation(); if (HOOK.first && !AR.home) hookStart(); updateHUD(true); if (!quiet && !AR.home) notify('자유 모드로 돌아왔어요', 3);
}
const goHomeAR = goHome;
goHome = function(){ if (AR.on){ AR.home = true; arLeave(true); } goHomeAR(); if (document.pointerLockElement) document.exitPointerLock(); lobbyLabel(); };
const netLeaveAR = netLeave, applyCheatAR = applyCheat;
netLeave = function(){ if (AR.on) return AR.home ? goHome() : arLeave(); netLeaveAR(); };
applyCheat = function(c){ return AR.on ? '대전 중에는 치트를 쓸 수 없어요' : applyCheatAR(c); };
const snapshotStateAR = snapshotState;
snapshotState = function(){ const s = snapshotStateAR(); return AR.on && AR.save ? { ...s, ...AR.save.snap } : s; };
function arAsk(){ if ($('fade').classList.contains('on')) return; if (STORY.on || MS.active) return notify('하던 일을 마친 뒤에 들어갈 수 있어요', 3); if (P_BUSY()) return notify('차에서 내린 뒤 안전한 곳에서 열어 주세요', 3); const L = uiSheet('svc', '실시간 대전'); $('shopMoney').textContent = `지금은 ${arMapOf(arRound(locNow() + NET.off)).n}`; L.append(uiEl('p', '', '4분 동안 겨뤄요. 나가면 있던 자리로 돌아와요.'), kitBar()); const b = uiEl('button', 'rp-go', '바로 시작'); b.addEventListener('click', () => { closeUI(); onlineGo('arena'); }); L.append(b); if (netAvail()) L.append(uiRow('친구 방 만들기', '네 글자 코드로 친구만 들어와요', '', false, () => { closeUI(); onlineGo('arena', { code: newRoom() }).then(() => setTimeout(inviteCard, 1800)); })); }
const P_BUSY = () => W.stars > 0 || player.dead || (player.inCar && (player.car.t.fly || player.car.t.boat));
// ---------- 나: 태어나고, 쓰러지고 ----------
const arFoes = () => { const L = []; for (const p of NET.peers.values()) if (p.buf.length && !(p.flags & 1) && !peerMate(p)) L.push(p); return L; };
function arSpawnMe(){
  const P = player, s = arSpot(NET.tm, arFoes()); P.dead = P.anim.dead = false; P.anim.deadT = 0; P.anim.em = ''; P.group.rotation.x = 0; P.hp = 100; kitWear(); P.pos.set(s.x, AR.y, s.z); P.padT = 0; AR.bornT = gameT; P.vx = P.vz = P.vy = 0; P.onGround = true; P.group.visible = true; P.yaw = cam.yaw = Math.atan2(AR.x - s.x, AR.z - s.z); cam.pitch = -.06; camSm = null; inp.fire = false; NET.protT = gameT + 2; AR.streak = 0; NET.lastBy = NET.lastBoom = null; updateHUD(true);
}
const respawnPlayerAR = respawnPlayer, killPlayerAR = killPlayer, lootDropAR = lootDrop, updatePlayerAR = updatePlayer, addHeatAR = addHeat, updateSpawnerAR = updateSpawner, updateMissionAR = updateMission, callRideAR = callRide, playerShootAR = playerShoot, aimAssistAR = aimAssist, rivalStartAR = rivalStart;
respawnPlayer = function(){ return AR.on ? arSpawnMe() : respawnPlayerAR(); };
lootDrop = function(...a){ if (!AR.on) return lootDropAR(...a); };
killPlayer = function(){ killPlayerAR(); if (!AR.on) return; const by = NET.lastBy && gameT - NET.lastBy.t < 6 ? NET.peers.get(NET.lastBy.id) : null; showCenter('쓰러졌어요', by ? `${J(by.name, '이')} 쓰러뜨렸어요` : '', 'dead', 1.7); AR.streak = 0; };
updatePlayer = function(dt){ if (AR.on && player.dead && player.deadT < 1.5){ inp.fire = inp.jump = inp.carPress = false; player.deadUp = false; } if (AR.on) inp.carPress = false; if (AR.on && AR.pod) inp.fire = inp.jump = inp.aim = false; updatePlayerAR(dt); PLAT.up = .5; if (AR.on && player.padT > 0 && !player.dead){ const m = moveInput(), s = Math.sin(cam.yaw), c = Math.cos(cam.yaw); player.vx += (s * m.y - c * m.x) * 3 * dt; player.vz += (c * m.y + s * m.x) * 3 * dt; } if (AR.on && !player.dead && performance.now() / 1000 - player.lastDmg > 5 && player.hp < 100) player.hp = Math.min(100, player.hp + dt * (lastM() ? 5 : 14)); };
addHeat = function(n, m){ if (!AR.on) addHeatAR(n, m); }; updateSpawner = function(dt){ if (!AR.on) updateSpawnerAR(dt); }; updateMission = function(dt){ if (!AR.on) return updateMissionAR(dt); objText = ''; marker.visible = false; }; callRide = function(){ if (!AR.on) callRideAR(); }; rivalStart = function(){ return AR.on ? false : rivalStartAR(); };
playerShoot = function(w){ if (AR.on) NET.protT = 0; playerShootAR(w); };
const explosionDamageAR = explosionDamage;
explosionDamage = function(x, z, r, src, c){
  if (AR.on && src === 'net' && NET.lastBoom && NET.lastBoom.id !== NET.id){ const p = NET.peers.get(NET.lastBoom.id); if (p && peerMate(p)){ scarePigeons(x, z, r); return arBlast(x, z, r, NET.lastBoom.id); } } if (AR.on && !AR.play && src !== 'player') return; explosionDamageAR(x, z, r, src, c); if (AR.on) arBlast(x, z, r, src === 'player' ? NET.id : NET.lastBoom ? NET.lastBoom.id : null);
};
function arBlast(x, z, r, by){ if (NET.host !== NET.id) return; const y = arTop(AR.M, x, z) + .4; for (const b of AR.bots){ const d = Math.hypot(b.x - x, b.y + .8 - y, b.z - z); if (!b.dead && d < r && arLOS(x, y + .5, z, b.x, b.y + 1.1, b.z)) botHurt(b.id, Math.round((1 - d / r) * 120) + 15, by); } }
// 휴대폰에서 쏠 때 가까운 적 쪽으로 살짝 당겨 준다
aimAssist = function(dt){
  if (!AR.on) return aimAssistAR(dt); let best = null, bs = .24; camera.getWorldDirection(_v1); for (const p of NET.peers.values()){ if (!p.buf.length || (p.flags & 9) || peerMate(p) || !p.los) continue; _v3.set(p.x, p.y + 1.25, p.z).sub(camera.position); const d = _v3.length(); if (d > 48) continue; _v3.divideScalar(d); const a = Math.acos(clamp(_v3.dot(_v1), -1, 1)); if (a < bs){ bs = a; best = _v3.clone(); } }
  if (!best) return; cam.yaw += angDiff(cam.yaw, Math.atan2(best.x, best.z)) * (1 - Math.exp(-5 * dt)); cam.pitch += (Math.asin(clamp(best.y, -1, 1)) - cam.pitch) * (1 - Math.exp(-5 * dt));
};
// ---------- 봇: 방장의 화면에서 움직이고, 자리와 점수를 모두에게 보낸다 ----------
const botPeer = i => NET.peers.get('b' + i), humansIn = () => [...NET.peers.values()].filter(p => !p.bot), arGoal = () => 10 + 8 * (humansIn().length + 1);
function botPlan(){ // 이 판에 필요한 봇의 편 목록
  const m = arMode(), H = humansIn(), n = H.length + 1; if (m === 'coop') return Array(clamp(3 + n * 2, 5, 10)).fill(1); if (arSolo(m)) return Array(Math.max(0, 8 - n)).fill(0); const a = H.filter(p => !p.tm).length + (NET.tm ? 0 : 1), b = n - a; return [...Array(Math.max(0, Math.max(4, b) - a)).fill(0), ...Array(Math.max(0, Math.max(4, a) - b)).fill(1)].slice(0, 10);
}
function botNew(i, tm){ const b = { id: 'b' + i, i, tm, x: 0, y: AR.y, z: 0, vy: 0, yaw: 0, vx: 0, vz: 0, hp: BOT_HP, dead: false, deadT: 0, rk: 0, rd: 0, w: i % 4 === 3 ? 'rifle' : i % 4 === 2 ? 'shotgun' : 'smg', tgt: null, see: 0, look: rand() * .3, str: 1, strT: 0, path: [], pT: 0, burst: 0, rest: 0, fT: 0, fire: null, skill: .42 + (i * 37 % 10) * .024, gx: 0, gz: 0 }; botBorn(b); return b; }
function botFoes(b){ const L = [], m = arMode(), mate = t => m === 'coop' ? t === 1 : arTeam(m) && t === b.tm; if (!mate(m === 'coop' ? 0 : NET.tm) && !player.dead && gameT >= NET.protT && !paused) L.push({ id: NET.id, x: player.pos.x, y: player.pos.y, z: player.pos.z, v: Math.hypot(player.vx, player.vz) }); for (const p of NET.peers.values()) if (!p.bot && p.buf.length && !(p.flags & 9) && !mate(m === 'coop' ? 0 : p.tm)) L.push({ id: p.id, x: p.x, y: p.y, z: p.z, v: Math.hypot(p.h.vx || 0, p.h.vz || 0) }); for (const q of AR.bots) if (q !== b && !q.dead && !mate(q.tm)) L.push({ id: q.id, x: q.x, y: q.y, z: q.z, v: Math.hypot(q.vx, q.vz), bot: q }); return L; }
function botBorn(b){ const s = arSpot(b.tm, botFoes(b)); b.x = s.x + RR(-1.5, 1.5); b.z = s.z + RR(-1, 1); b.y = AR.y; b.vy = 0; const q = { x: b.x, y: b.y, z: b.z }; collideCircle(q, .4); b.x = q.x; b.z = q.z; b.hp = BOT_HP; b.dead = false; b.tgt = null; b.see = 0; b.path = []; b.pT = 0; b.fire = null; b.yaw = Math.atan2(AR.x - b.x, AR.z - b.z); b.safe = 1.2; }
function botHurt(id, dmg, by){
  const b = AR.bots.find(q => q.id === id); if (!b || b.dead || b.safe > 0 || !AR.play) return; const k = by && isBot(by) ? AR.bots.find(q => q.id === by) : null; b.hp -= dmg * (k ? 1 : 1.12); const f = by === NET.id ? { x: player.pos.x, z: player.pos.z } : k || NET.peers.get(by); if (f && !b.tgt){ b.gx = f.x; b.gz = f.z; b.path = []; b.pT = 0; b.look = 0; } if (b.hp > 0) return;
  b.dead = true; b.deadT = 3.2; b.rd++; b.fire = null; if (k) k.rk++; netSend({ t: 'bdead', b: id, by: by || null, rd: b.rd });
}
function botStep(dt){
  const plan = botPlan(); while (AR.bots.length > plan.length) AR.bots.pop(); for (let i = 0; i < plan.length; i++){ if (!AR.bots[i]) AR.bots.push(botNew(i, plan[i])); else if (AR.bots[i].tm !== plan[i]){ AR.bots[i].tm = plan[i]; botBorn(AR.bots[i]); } }
  const coop = arMode() === 'coop', gunM = arMode() === 'gun', HK = humansIn(), hk = HK.reduce((s, p) => s + p.rk, AR.k), hd = HK.reduce((s, p) => s + p.rd, AR.d2); AR.hard = clamp(.84 + hk / (hd + 2) * .1, .84, 1.3); for (const b of AR.bots){
    if (b.dead){ b.deadT -= dt; if (b.deadT <= 0) botBorn(b); continue; } b.safe -= dt; b.fire = null; if (gunM) b.w = ladGun(b.rk); else if (arMode() === 'snow') b.w = 'snow'; else if (b.w === 'snow') b.w = 'smg'; if (!AR.play){ b.vx = b.vz = 0; continue; } b.look -= dt;
    if (b.look <= 0){ b.look = .22 + rand() * .1; let best = null, bd = 62; for (const f of botFoes(b)){ const d = Math.hypot(f.x - b.x, f.z - b.z) * (b.tgt && f.id === b.tgt.id ? .75 : 1); if (d < bd && arSee(b, f)){ bd = d; best = f; } } if (best && (!b.tgt || b.tgt.id !== best.id)) b.see = 0; if (!best && b.tgt){ b.gx = b.tgt.x; b.gz = b.tgt.z; b.path = []; b.pT = 0; } b.tgt = best; }
    let wx = 0, wz = 0, sp = 4.6; const T = b.tgt; if (T){
      const live = T.bot ? T.bot : T.id === NET.id ? player.pos : NET.peers.get(T.id); if (live){ T.x = live.x; T.y = live.y; T.z = live.z; } const dx = T.x - b.x, dz = T.z - b.z, d = Math.hypot(dx, dz) || 1, BW = BOTW[b.w] || BOTW.smg, near = BW[1], cut = b.w === 'knife'; b.see += dt; b.strT -= dt; if (b.strT <= 0){ b.strT = RR(.6, 1.7); b.str = rand() < .5 ? -1 : 1; if (rand() < .16) b.str = 0; } const r = cut ? (d > near ? 1 : 0) : d > near + 6 ? 1 : d < near - 5 ? -.8 : 0, st = cut ? .25 : .85; wx = dx / d * r - dz / d * b.str * st; wz = dz / d * r + dx / d * b.str * st; sp = cut ? 5.2 : 3.5; const ty = Math.atan2(dx, dz); b.yaw += clamp(angDiff(b.yaw, ty), -7 * dt, 7 * dt);
      if (b.see > .4 && Math.abs(angDiff(b.yaw, ty)) < .3 && (b.w !== 'snow' || d < 25)){ if (b.burst > 0){ b.fire = [T.x, T.z, T.y]; b.fT -= dt; const w = WEAPONS[b.w], rate = Math.max(.12, w.rate * 1.15); while (b.fT <= 0){ b.fT += rate; b.burst--; const p = b.skill * AR.hard * (coop ? .72 : 1) * clamp(1.12 - d / 40, .15, 1) * (T.v > 3 && !cut ? .62 : 1) * (b.w === 'shotgun' ? (d < 12 ? 1.5 : .5) : cut ? (d < 2.1 ? 1.6 : 0) : 1); if (b.w === 'snow') sbBot(b, T, p); else if (rand() < p) arBotHit(b, T, BW[0]); if (b.burst <= 0){ b.rest = RR(.45, 1.1) * (b.w === 'snow' ? 1.2 : 1); break; } } } else { b.rest -= dt; if (b.rest <= 0){ b.burst = BW[2] || Math.round(RR(4, 9)); b.fT = 0; } } }
    } else { b.pT -= dt; if (!b.path.length || b.pT <= 0){ if (!b.gx || Math.hypot(b.gx - b.x, b.gz - b.z) < 3 || b.pT <= 0){ const F = botFoes(b), f = F.length && rand() < .75 ? pick(F) : null; if (f){ b.gx = f.x + RR(-5, 5); b.gz = f.z + RR(-5, 5); } else if (AR.M.up.length && rand() < .4){ const c = pick(AR.M.up); b.gx = AR.x - AR.w + ((c / AR.M.nz | 0) + .5) * AR.M.S; b.gz = AR.z - AR.d + (c % AR.M.nz + .5) * AR.M.S; } else { b.gx = AR.x + RR(-30, 30); b.gz = AR.z + RR(-22, 22); } } b.pT = RR(3, 5); b.path = arPath(b.x, b.z, b.gx, b.gz); } while (b.path.length && Math.hypot(b.path[0][0] - b.x, b.path[0][1] - b.z) < .9) b.path.shift(); if (b.path.length){ const dx = b.path[0][0] - b.x, dz = b.path[0][1] - b.z, d = Math.hypot(dx, dz) || 1; wx = dx / d; wz = dz / d; b.yaw += clamp(angDiff(b.yaw, Math.atan2(dx, dz)), -9 * dt, 9 * dt); } }
    b.vx = damp(b.vx, wx * sp, 8, dt); b.vz = damp(b.vz, wz * sp, 8, dt); const q = { x: b.x + b.vx * dt, y: b.y, z: b.z + b.vz * dt }; if (collideCircle(q, .36) && T) b.strT = Math.min(b.strT, .15); b.x = q.x; b.z = q.z;
    const fy = arFloor(b.x, b.z, b.y, AR.B, .2, .5); if (b.y > fy + .56 || b.vy < 0){ b.vy -= 17 * dt; b.y += b.vy * dt; if (b.y <= fy){ b.y = fy; b.vy = 0; } } else b.y += clamp(fy - b.y, -9 * dt, 9 * dt);
  }
  // 서로 겹치지 않게
  for (let i = 0; i < AR.bots.length; i++) for (let j = i + 1; j < AR.bots.length; j++){ const a = AR.bots[i], b = AR.bots[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (a.dead || b.dead || d > .8 || d < 1e-4) continue; const k = (.8 - d) / d * .5; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; }
}
function arBotHit(b, T, dmg){ if (T.bot) return botHurt(T.id, dmg, b.id); if (T.id === NET.id){ if (player.dead || gameT < NET.protT) return; NET.lastBy = { id: b.id, t: gameT }; damagePlayer(dmg, { x: b.x, z: b.z }); return; } const k = b.id + T.id, a = AR.acc.get(k) || { to: T.id, as: b.id, dmg: 0, w: b.w }; a.dmg += dmg; AR.acc.set(k, a); }
function botSend(){ const L = AR.bots.map(b => [b.i, r2(b.x), r2(b.z), r2(b.yaw), Math.max(0, Math.round(b.hp)), (b.dead ? 1 : 0) | (b.fire || b.tgt ? 2 : 0) | (b.fire ? 16 : 0) | (b.safe > 0 ? 8 : 0), WORDER.indexOf(b.w), b.rk, b.rd, b.tm, b.fire ? r2(b.fire[0]) : 0, b.fire ? r2(b.fire[1]) : 0, r2(b.y), b.fire ? r2(b.fire[2]) : 0]); const T = Math.round(performance.now()); if (!netAlone()) netSend({ t: 'bs', b: L, T }); botRecv(L, T); for (const a of AR.acc.values()) netSend({ t: 'hit', to: a.to, as: a.as, dmg: a.dmg, w: a.w }); AR.acc.clear(); }
function botRecv(L, T){
  if (!AR.on || !Array.isArray(L)) return; const seen = new Set(); for (const q of L){ if (!Array.isArray(q) || !(q[0] >= 0 && q[0] < 10) || !q.slice(0, 12).every(Number.isFinite)) continue; const id = 'b' + q[0], p = NET.peers.get(id) || addPeer({ id, name: BOT_N[q[0]], o: (q[0] * 3 + 1) % 8, bot: 1 }); if (!p) continue; seen.add(id); p.tm = q[9] ? 1 : 0; p.rk = q[7]; p.rd = q[8]; p.shoot = (q[5] & 16) ? [q[10], q[11], Number.isFinite(q[13]) ? q[13] : AR.y] : null; pushState(p, { T, p: [q[1], Number.isFinite(q[12]) ? q[12] : AR.y, q[2]], y: q[3], w: clamp(q[6], 0, WORDER.length - 1), f: q[5] & 11, hp: q[4], pi: 0 }); }
  for (const p of [...NET.peers.values()]) if (p.bot && !seen.has(p.id)) removePeer(p);
}
// ---------- 받은 소식 ----------
const netMsgAR = netMsg;
netMsg = function(m){
  if (!AR.on){ if (m.t === 'bs' || m.t === 'round' || m.t === 'tm' || m.t === 'sc' || m.t === 'pk') return; return netMsgAR(m); } const P = NET.peers;
  switch (m.t){
    case 'bs': if (NET.host !== NET.id) botRecv(m.b, m.T); return;
    case 'round': for (const [id, tm] of m.P || []){ if (id === NET.id) NET.tm = tm ? 1 : 0; else { const p = P.get(id); if (p) p.tm = tm ? 1 : 0; } } return;
    case 'sc': { const p = P.get(m.id); if (p){ p.tm = m.tm; const ok = m.n === arRound(netNow()); p.rk = ok ? m.rk : 0; p.rd = ok ? m.rd : 0; } return; }
    case 'pk': { const q = AR.pick[m.i | 0]; if (q) q.until = gameT + 20; return; }
    case 'hit': if (isBot(m.to)){ if (NET.host === NET.id) botHurt(m.to, clamp(+m.dmg || 0, 0, 160), m.id); return; } if (!AR.play) return; break;
    case 'dead': return arDead(m);
    case 'join': netMsgAR(m); { const p = P.get(m.id); if (p) p.tm = m.tm | 0; } return;
    case 'welcome': netMsgAR(m); AR.k = AR.d2 = 0; arTurn(true); arSpawnMe(); return;
  }
  netMsgAR(m);
};
function arDead(m){
  const P = NET.peers, me = m.id === NET.id, byMe = m.by && m.by === NET.id, v = me ? null : P.get(m.id), k = byMe ? null : P.get(m.by), vn = me ? NET.name : v ? v.name : '', kn = byMe ? NET.name : k ? k.name : ''; if (me) AR.d2 = m.rd | 0; else if (v && !v.bot) v.rd = m.rd | 0; if (k && !k.bot && AR.play) k.rk = Math.max(k.rk, m.rk | 0); if (isBot(m.by) && NET.host === NET.id && !isBot(m.id)){ const b = AR.bots.find(q => q.id === m.by); if (b && AR.play) b.rk++; }
  if (kn || vn) addFeed(kn && kn !== vn ? `${kn} ▸ ${vn}` : `${J(vn, '이')} 쓰러졌어요`, byMe || me); const iceM = arMode() === 'snow'; if (!byMe || me) return; AR.k = Math.max(AR.k + (AR.play ? 1 : 0), m.rk | 0); AWIN.kill++; dailyEvent('arkill', 1); stats.pvp = (stats.pvp || 0) + 1; if (!isBot(m.id)) achieve('pvp1'); player.money += 100; addXp(isBot(m.id) ? 8 : 14); hitMarker(true); sfx('kill'); AR.streak++; const quick = gameT - AR.killT < 4; AR.killT = gameT; const pk = arPerk(AR.streak); if (AR.streak >= 3) showBanner(`${AR.streak}명 연속`, pk || (iceM ? `${J(vn, '을')} 눈사람으로 만들었어요 · +$100` : `${J(vn, '을')} 쓰러뜨렸어요 · +$100`), 'streak'); else notify(iceM ? `${J(vn, '을')} 눈사람으로 만들었어요 · +$100` : `${J(vn, '을')} 쓰러뜨렸어요 · +$100`, 2.2); if (quick) tone(660, 990, .16, .05, 'triangle'); updateHUD(true);
}
// 쓰러지지 않고 이어 가면 받는 보상: 셋은 적 위치, 다섯은 방탄복과 수류탄, 여덟은 로켓
const PERKS = [[3, '적 위치'], [5, '방탄복'], [8, '로켓']];
function arPerk(n){
  const P = player; if (P.dead || (arMode() === 'gun' && n !== 3)) return ''; if (n === 3 || (n > 8 && n % 4 === 1)){ AR.scan = gameT + 12; tone(440, 1320, .35, .07, 'sine'); return '12초 동안 적이 모두 지도에 보여요'; }
  if (n === 5 || (n > 8 && n % 4 === 3)){ P.armor = Math.max(P.armor, 75); P.grenades = Math.min(4, P.grenades + 2); sfx('pick'); updateHUD(true); return '방탄복과 수류탄 2개를 받았어요'; }
  if (n === 8 || (n > 8 && n % 4 === 0)){ const h = P.weapons.rpg; if (h) h.ammo += 2; else P.weapons.rpg = { clip: 1, ammo: 2 }; swapWeapon('rpg'); sfx('mission'); return '로켓 발사기를 받았어요'; } return '';
}
// ---------- 판: 시작과 끝, 점수 ----------
const arRows = (L = lastM()) => [{ id: NET.id, name: NET.name, k: L ? lsPt(NET.id) : AR.k, d: L ? AR.k : AR.d2, tm: NET.tm, me: true, lv: LV.n }, ...[...NET.peers.values()].map(p => ({ id: p.id, name: p.name, k: L ? lsPt(p.id) : p.rk, d: L ? p.rk : p.rd, tm: p.tm, bot: p.bot, lv: p.lv | 0 }))].sort((a, b) => b.k - a.k || (L ? b.d - a.d : a.d - b.d) || (a.me ? -1 : 0)), arSum = tm => arRows().reduce((s, r) => s + (r.tm === tm ? r.k : 0), 0), arCoop = () => arRows().reduce((s, r) => s + (r.bot ? 0 : r.k), 0);
function arTurn(force){
  const now = NET.on ? netNow() : locNow(), n = arRound(now), play = arPlay(now), m = arModeAt(n);
  if (n !== AR.n || force){
    const fresh = AR.n !== n && AR.n >= 0; AR.n = n; AR.play = play; stageEnd(); arScene(n); LV.gain = 0; if (fresh){ AR.k = AR.d2 = 0; AR.bots = []; for (const p of NET.peers.values()){ p.rk = p.rd = 0; if (p.bot) p.buf.length = 0; } arSpawnMe(); } $('mtr').classList.add('hidden');
    if (play){ showBanner(AR.M.n, `${AR_NAME[m]} · ${m === 'coop' ? `봇 ${arGoal()}명을 다 함께 쓰러뜨려요` : m === 'team' ? `우리 편은 ${TM_NAME[NET.tm]}` : m === 'snow' ? `우리 편은 ${TM_NAME[NET.tm]} · ${AR_SAY.snow}` : AR_SAY[m]}`, 'win'); tone(520, 780, .18, .06, 'triangle'); tone(780, 1040, .22, .06, 'triangle', .16); } else arWait();
  }
  if (AR.play && !play){ AR.play = false; arOver(m); } else if (!AR.play && play) AR.play = true;
}
// 쉬는 동안 다음 대전장을 미리 지어 둔다. 판이 시작될 때 멈칫하지 않게
function arAhead(){ if (AR.play || AR.pod || AR.next === AR.n + 1) return; AR.next = AR.n + 1; const M = arMapOf(AR.next); setTimeout(() => { if (!AR.on || M === AR.M) return; const was = M.done; arMapReady(M); if (!was) try { M.grp.visible = true; renderer.compile(M.grp, camera, scene); } catch (e){} M.grp.visible = M === AR.M; }, 500); }
// 서버에 닿지 않아 혼자 하던 중이면 판이 끝날 때마다 다시 이어 본다
function arBack(){ if (LINK.solo) fetch('/api/online').then(r => { if ((r.ok || (LINK.old && r.status === 404)) && LINK.solo && AR.on){ LINK.solo = false; NET.tries = 0; netConnect(); } }, () => {}); }
// 쉬는 시간에 들어왔거나 끝나기 직전에 들어온 사람에게는 결과 대신 다음 판을 보여 준다
function arWait(){ const E = $('mtr'), nx = uiEl('p', 'mr-n'); E.innerHTML = ''; E.className = ''; AR.won = false; nx.id = 'mrN'; E.append(uiEl('b', 'mr-t', '곧 새 판이 시작돼요'), xpBar(0), kitBar(), voteBar(), nx); }
function arOver(m){
  arBack(); if (!AR.k && !AR.d2 && !arRows().some(r => r.k > 0)) return arWait();
  const R = arRows(), i = R.findIndex(r => r.me), my = arSum(NET.tm), op = arSum(1 - NET.tm), done = m === 'coop' && arCoop() >= arGoal(), on = AR.k > 0 || AR.d2 > 0 || (m === 'last' && R[i].k > 0), win = on && (arSolo(m) ? i === 0 && R[0].k > 0 : arTeam(m) ? my > op : done), pay = !on ? 0 : win ? 3000 : 500; player.money += pay; const px = !on ? 0 : (win ? 60 : 20) + (arSolo(m) && !win && i < 3 ? 15 : 0); if (px) addXp(px, true); if (win){ AWIN.win++; cosNews(); achieve('awin'); dailyEvent('arwin', 1); sfx('mission'); } else sfx('pick'); saveLocal();
  const E = $('mtr'); E.innerHTML = ''; const t = arSolo(m) ? (win ? '1위로 이겼어요' : `${i + 1}위로 마쳤어요`) : arTeam(m) ? (my === op ? '비겼어요' : win ? `${TM_NAME[NET.tm]} 편이 이겼어요` : `${TM_NAME[1 - NET.tm]} 편이 이겼어요`) : done ? '함께 해냈어요' : '조금 모자랐어요'; E.className = win ? 'win' : ''; AR.won = win; E.append(uiEl('b', 'mr-t', t), uiEl('p', '', `${arTeam(m) ? `${TM_NAME[0]} ${arSum(0)} 대 ${TM_NAME[1]} ${arSum(1)}` : m === 'coop' ? `쓰러뜨린 봇 ${arCoop()} / ${arGoal()}` : m === 'last' ? `${R[i].k}점 · ${AR.k}명 쓰러뜨렸어요` : `${AR.k}명 쓰러뜨리고 ${AR.d2}번 쓰러졌어요`}${pay ? ` · +${won(pay)}` : ''}`)); E.append(xpBar(LV.gain)); arBoard(E, 5); E.append(kitBar(), voteBar()); const nx = uiEl('p', 'mr-n'); nx.id = 'mrN'; E.append(nx); for (const p of NET.peers.values()) p.shoot = null; if (win) emotePlayer('cheer'); if (on || R.some(r => r.k > 0)) stageShow(R, m);
}
function emotePlayer(id){ const P = player; if (P.dead) return; P.anim.em = id; P.anim.emT = 0; netSend({ t: 'em', e: id }); }
function arBoard(L, n = 12){ const m = arMode(), T = uiEl('table', 'mb'), h = uiEl('tr'); for (const x of m === 'last' ? ['', '이름', '점수', '쓰러뜨림'] : ['', '이름', '쓰러뜨림', '쓰러짐']) h.append(uiEl('th', '', x)); T.append(h); const R = arRows(), top = R.slice(0, n), me = R.findIndex(r => r.me); if (me >= n) top[n - 1] = R[me]; for (const r of top){ const tr = uiEl('tr', r.me ? 'me' : ''), nm = uiEl('td'); if (!arSolo(m)){ const d = uiEl('i'); d.style.background = TM_COL[m === 'coop' ? (r.bot ? 1 : 0) : r.tm]; nm.append(d); } if (r.lv) nm.append(uiEl('small', '', r.lv)); nm.append(r.name + (r.me ? ' (나)' : '')); tr.append(uiEl('td', '', R.indexOf(r) + 1), nm, uiEl('td', '', r.k), uiEl('td', '', r.d)); T.append(tr); } L.append(T); }
ACH.push(['awin', '바다 위의 승자', '실시간 대전에서 한 판 이기기']);
// ---------- 시상대: 판이 끝나면 가장 잘한 셋이 올라선다 ----------
const STG = { g: null, men: [], cv: [], lit: 0 }, STG_U = [0, -2.7, 2.7], STG_H = [1.3, .9, .6], STG_T = 6.5;
function stageMake(){
  const G = STG.g = new THREE.Group(), g = new GeoBuilder(), lg = new GeoBuilder(), { ink: INK, paper: PAPER, red: RED, yel: YEL } = AMC, C = [0xe3aa2c, 0xb9c0c4, 0xb5764a]; gBox(g, 14, 1.7, 8.4, 0, -.85, 0, 0x4a463e); gBox(g, 14.2, .14, 8.6, 0, -.03, 0, YEL); gBox(g, 13.6, .06, 8, 0, .03, 0, 0x6f6b61); gBox(g, 9.6, .02, 3.4, 0, .07, .3, RED);
  STG_U.forEach((u, i) => { const h = STG_H[i]; gBox(g, 2.4, h, 2.1, u, h / 2, 0, PAPER); gBox(g, 2.5, .12, 2.2, u, h, 0, C[i]); gBox(g, 2.44, .1, 2.14, u, .05, 0, INK); });
  for (const s of [-1, 1]){ for (const [a, b] of [[0, 0], [.5, 0], [0, .5], [.5, .5]]) gBox(g, .08, 6, .08, s * 6 + a - .25, 3, -2.4 + b - .25, INK); for (let k = 0; k < 8; k++) gBeam(g, s * 6 - .25, k * .75, -2.15, s * 6 + .25, k * .75 + .75, -2.15, .05, INK); } gBox(g, 13, .1, .1, 0, 6, -2.65, INK); gBox(g, 13, .1, .1, 0, 5.5, -2.65, INK); for (let k = -12; k < 12; k++) gBeam(g, k * .52, k % 2 ? 5.5 : 6, -2.65, k * .52 + .52, k % 2 ? 6 : 5.5, -2.65, .05, INK); for (let k = -3; k <= 3; k++){ gBox(g, .5, .5, .4, k * 1.75, 5.1, -2.5, INK); lg.add(boxG(.36, .36, .06), M4(k * 1.75, 5.02, -2.28, .5, 0, 0), col(0xffffff)); }
  const m = new THREE.Mesh(g.build(), LM_MAT); m.castShadow = m.receiveShadow = true; G.add(m, new THREE.Mesh(lg.build(), new THREE.MeshBasicMaterial({ color: 0xfff0c8 })));
  STG_U.forEach((u, i) => { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 110; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const q = new THREE.Mesh(new THREE.PlaneGeometry(2.3, .527), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); q.position.set(u, STG_H[i] - .33, 1.06); G.add(q); STG.cv.push([cv, t]); const h = Object.assign(createHumanModel(peerOutfit(0)), { kind: 'peer', anim: newAnim(), yaw: 0, vx: 0, vz: 0, scale: 1, seed: i + 1, hidden: false, dead: false }); h.group.position.set(u, STG_H[i] + .06, 0); G.add(h.group); STG.men.push(h); });
  STG.sp = new THREE.PointLight(0xffe9c0, 0, 22, 1.6); STG.sp.position.set(0, 5, 4); G.add(STG.sp); G.visible = false; scene.add(G);
}
function stageShow(R, m){
  if (!STG.g) stageMake(); const top = R.filter(r => r.k > 0 && (m !== 'coop' || !r.bot)).slice(0, 3); if (!top.length) return; STG.g.position.set(AR.x, AR.y, AR.z + AR.d + 11); STG.g.visible = true; const em = [['groove', 'robot', 'cheer'][((AR.n % 3) + 3) % 3], 'clap', 'wave'];
  STG.men.forEach((h, i) => { const r = top[i], [cv, t] = STG.cv[i], g = cv.getContext('2d'); h.group.visible = !!r; g.fillStyle = '#1c1a17'; g.fillRect(0, 0, 480, 110); if (r){ const p = r.me ? null : NET.peers.get(r.id); h.mesh.geometry = r.me ? player.mesh.geometry : p ? manHi(p.h.mesh) : player.mesh.geometry; h.anim.em = em[i]; h.anim.emT = 0; h.em = em[i]; h.anim.hold = null; h.gun.visible = false; g.textBaseline = 'middle'; g.fillStyle = ['#ffdf8a', '#e6ebee', '#e8b48c'][i]; g.textAlign = 'left'; g.font = `400 74px ${BHS}`; g.fillText(i + 1, 22, 60); g.fillStyle = '#f5eedd'; fitText(g, r.name, 82, 60, 290, 46, BHS, '400'); g.textAlign = 'right'; g.fillStyle = '#ffdf8a'; g.font = `400 54px ${BHS}`; g.fillText(r.k, 460, 60); } t.needsUpdate = true; });
  AR.pod = STG_T; AR.podAt = gameT; document.body.classList.add('stage'); $('mtr').classList.add('wait'); if (AR.won) sfx('mission');
}
function stageEnd(){ if (!AR.pod) return; AR.pod = 0; STG.g.visible = false; STG.sp.intensity = 0; document.body.classList.remove('stage'); $('mtr').classList.remove('wait'); camSm = null; }
function stageFrame(dt){
  if (!AR.pod) return; AR.pod = Math.max(0, AR.pod - dt); if (!AR.pod){ AR.pod = .001; return stageEnd(); } STG.sp.intensity = 60 * (.35 + ENV.nightish); for (const h of STG.men) if (h.group.visible){ if (!h.anim.em){ h.anim.em = h.em; h.anim.emT = 0; } animHuman(h, dt); }
  const G = STG.g.position; if (rand() < dt * 26) FXN.emit(G.x + RR(-6, 6), G.y + 7.5, G.z + RR(-1.5, 3.5), RR(-.6, .6), RR(-1.6, -.8), RR(-.6, .6), 3.6, .13, .13, col(pick([0xe3aa2c, 0xb8301a, 0x23577d, 0x2f7d6b, 0xe9e0cb])), 1, 1.1, 1.2);
}
const updateCameraAR = updateCamera;
updateCamera = function(dt){
  if (!AR.on || !AR.pod){ updateCameraAR(dt); if (AR.on && player.dead){ const c = camera.position; c.x = clamp(c.x, AR.x - AR.w + .4, AR.x + AR.w - .4); c.z = clamp(c.z, AR.z - AR.d + .4, AR.z + AR.d - .4); camera.lookAt(_look.set(player.pos.x, player.pos.y + .5, player.pos.z)); } return; } const G = STG.g.position, t = STG_T - AR.pod, f = 46, w = Math.tan(f * Math.PI / 360), d = clamp(4.9 / (w * camera.aspect), 8, 26), a = -.34 + t * .075; if (cam.scope){ cam.scope = false; $('scope').classList.add('hidden'); player.group.visible = true; }
  camera.position.set(G.x + Math.sin(a) * d, G.y + 1.9 + d * .1 - t * .05, G.z + Math.cos(a) * d); camera.lookAt(_look.set(G.x, G.y + (camera.aspect < 1 ? 2.3 : 1.75), G.z)); camera.fov = f; camera.updateProjectionMatrix(); camSm = null;
};
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { if (AR.pod && gameT - AR.podAt > 1.4) stageEnd(); }, true);
// ---------- 화면: 남은 시간과 점수 ----------
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function arHud(){
  const now = NET.on ? netNow() : locNow(), into = now % AR_ROUND, m = arMode(), left = (AR_PLAY - into) / 1000, E = $('mt'); E.classList.remove('hidden'); const T = AR.play ? mmss(Math.max(0, Math.ceil(left))) : mmss(Math.ceil((AR_ROUND - into) / 1000)); $('mtT').textContent = T; $('mtT').classList.toggle('hot', AR.play && left < 15); $('mtM').textContent = AR.play ? AR_NAME[m] : '다음 판까지'; const S = $('mtS'), R = arRows(); S.innerHTML = '';
  if (arTeam(m)){ for (const t of [0, 1]){ const b = uiEl('b', 'tm' + (t === NET.tm ? ' my' : ''), `${TM_NAME[t]} ${arSum(t)}`); b.style.background = TM_COL[t]; S.append(b); } } else if (m === 'coop') S.append(uiEl('b', '', `봇 ${arCoop()} / ${arGoal()}`)); else if (m === 'last' && AR.play){ const n = lsLive().length + (player.dead ? 0 : 1); S.append(uiEl('b', '', `${n}명 남음`), uiEl('span', '', `${Math.max(0, LSM.w) + 1}/${LS_N}라운드 · ${lsPt(NET.id)}점`)); } else { const i = R.findIndex(r => r.me), top = R[0]; const pt = m === 'last'; S.append(uiEl('b', '', pt ? `${i + 1}위 · ${R[i] ? R[i].k : 0}점` : `${i + 1}위 · ${AR.k}명`)); if (i > 0) S.append(uiEl('span', '', pt ? `1위 ${top.name} ${top.k}점` : `1위 ${top.name} ${top.k}명`)); else if (R[1]) S.append(uiEl('span', '', pt ? `2위 ${R[1].name} ${R[1].k}점` : `2위 ${R[1].name} ${R[1].k}명`)); if (m === 'gun' && AR.play){ S.lastChild.remove(); S.append(uiEl('span', '', AR.k >= AR_LAD.length ? '끝까지 올랐어요' : `${AR.k + 1}/${AR_LAD.length} · 다음 ${WEAPONS[ladGun(AR.k + 1)].name}`)); } }
  const nx = $('mrN'); if (nx) nx.textContent = `다음은 ${arMapOf(AR.n + 1).n}, ${AR_NAME[arModeAt(AR.n + 1)]} · ${Math.ceil((AR_ROUND - into) / 1000)}초 뒤에 시작해요`; if (AR.play && left < 5.2 && left > 0 && Math.ceil(left) !== AR.told){ AR.told = Math.ceil(left); tone(880, 880, .07, .05, 'square'); } if (left > 10) AR.told = 0;
}
function arScreen(){
  const g = AR.cv.getContext('2d'), now = NET.on ? netNow() : locNow(), into = now % AR_ROUND, m = arMode(), W0 = 720, H0 = 400, s = Math.max(0, Math.ceil((AR.play || !AR.on ? AR_PLAY - into : AR_ROUND - into) / 1000)); g.fillStyle = '#17150f'; g.fillRect(0, 0, W0, H0); g.fillStyle = '#b8301a'; g.fillRect(0, 0, W0, 84); g.textBaseline = 'middle'; g.fillStyle = '#fff8ea'; g.textAlign = 'left'; g.font = `400 52px ${BHS}`; g.fillText(arPlay(now) ? AR_NAME[m] : '쉬는 시간', 28, 46); g.textAlign = 'right'; g.fillStyle = '#ffdf8a'; g.fillText(mmss(arPlay(now) ? s : Math.ceil((AR_ROUND - into) / 1000)), W0 - 28, 46);
  if (!AR.on){ g.textAlign = 'center'; g.fillStyle = '#f5eedd'; g.font = `400 58px ${BHS}`; g.fillText('실시간 대전', W0 / 2, 210); g.font = `700 30px ${NSK}`; g.fillText('첫 화면이나 휴대폰에서 들어와요', W0 / 2, 290); } else if (arTeam(m)){ for (const t of [0, 1]){ g.fillStyle = TM_COL[t]; g.fillRect(t * 360, 84, 360, 316); g.fillStyle = '#fff8ea'; g.textAlign = 'center'; g.font = `400 40px ${BHS}`; g.fillText(TM_NAME[t], t * 360 + 180, 136); g.font = `400 170px ${BHS}`; g.fillText(arSum(t), t * 360 + 180, 268); } } else if (m === 'coop'){ g.fillStyle = '#f5eedd'; g.textAlign = 'center'; g.font = `400 150px ${BHS}`; g.fillText(`${arCoop()} / ${arGoal()}`, W0 / 2, 232); g.font = `700 32px ${NSK}`; g.fillText('다 함께 쓰러뜨린 봇', W0 / 2, 346); }
  else arRows().slice(0, 5).forEach((r, i) => { const y = 122 + i * 61; if (r.me){ g.fillStyle = '#3a2c12'; g.fillRect(12, y - 28, W0 - 24, 57); } g.textAlign = 'left'; g.fillStyle = i ? '#cfc4a8' : '#ffdf8a'; g.font = `400 38px ${BHS}`; g.fillText(i + 1, 34, y); g.fillStyle = '#f5eedd'; fitText(g, r.name, 92, y, 470, 38, BHS, '400'); g.textAlign = 'right'; g.fillText(r.k, W0 - 34, y); }); AR.tex.needsUpdate = true;
}
function arRadar(){
  const cv = document.createElement('canvas'), k = 6, [lo, mid, hi] = AR.M.rad; cv.width = cv.height = 200 * k; cv.x0 = AR.x - 100; cv.z0 = AR.z - 100; cv.w = 200; const g = cv.getContext('2d'); g.scale(k, k); g.translate(-cv.x0, -cv.z0); g.fillStyle = lo; g.fillRect(AR.x - AR.w, AR.z - AR.d, AR.w * 2, AR.d * 2);
  g.fillStyle = '#2f7fb855'; g.fillRect(AR.x - AR.w, AR.z - 22, 6, 44); g.fillStyle = '#c8402a55'; g.fillRect(AR.x + AR.w - 6, AR.z - 22, 6, 44); for (const B of [...AR.B].sort((a, b) => a.h - b.h)){ if (B.y0) continue; g.fillStyle = B.h > AR.y + 2 ? hi : mid; g.globalAlpha = B.h < AR.y + 1 ? .55 : 1; g.fillRect(B.x0, B.z0, B.x1 - B.x0, B.z1 - B.z0); } g.globalAlpha = 1;
  for (const p of AR.pads){ g.fillStyle = '#1c1a17'; g.beginPath(); g.arc(p.x, p.z, 1.7, 0, 7); g.fill(); g.fillStyle = '#ffc23a'; g.beginPath(); g.arc(p.x, p.z, 1.2, 0, 7); g.fill(); } radarCv = cv;
}
const netRadarAR = netRadar;
netRadar = function(dot){ if (!AR.on) return netRadarAR(dot); for (const p of AR.pick) if (p.until < gameT) dot(p.x, p.z, p.k === 'med' ? '#5fb58d' : p.k === 'arm' ? '#e9d9ad' : '#ff9a3c', 2.6); for (const p of NET.peers.values()) if (p.buf.length && !(p.flags & 1)){ const f = peerMate(p); if (f || p.los || p.loudT > gameT || AR.scan > gameT) dot(p.x, p.z, f ? '#39a0e8' : '#e0402a', 4.2, true); } };
// 이름표: 적은 보일 때만, 우리 편은 늘 보인다
peerMate = p => AR.on && (!AR.play || (arMode() === 'coop' ? !p.bot : arTeam(arMode()) && p.tm === NET.tm));
const mateRing = [0, 1].map(t => new THREE.MeshBasicMaterial({ color: t ? 0xe0402a : 0x39a0e8, transparent: true, opacity: .75, depthWrite: false })), ringGeo = new THREE.RingGeometry(.46, .6, 24).rotateX(-Math.PI / 2);
const updateTagsAR = updateTags;
updateTags = function(){
  updateTagsAR(); if (!AR.on) return; const c = camera.position, m = arMode(); for (const p of NET.peers.values()){ const mate = AR.play ? peerMate(p) : m === 'coop' ? !p.bot : arTeam(m) && p.tm === NET.tm; p.losT = (p.losT || 0) - 1; if (p.losT <= 0){ p.losT = 8 + (rand() * 4 | 0); p.los = arLOS(c.x, c.y, c.z, p.x, p.y + EYE, p.z); } p.tag.classList.toggle('mate', mate); p.tag.classList.toggle('foe', !mate); if (!mate && (!p.los || (p.flags & 1))) p.tag.style.display = 'none'; else if (p.tag.style.display !== 'none'){ const d = Math.hypot(p.x - c.x, p.z - c.z), l = p.name + (d > 60 ? ` · ${Math.round(d)}m` : ''); if (p.nameEl.textContent !== l) p.nameEl.textContent = l; }
    if (!p.ring){ p.ring = new THREE.Mesh(ringGeo, mateRing[0]); p.ring.position.y = .03; p.h.group.add(p.ring); } p.ring.visible = !arSolo(m) && !(p.flags & 1); p.ring.material = mateRing[mate ? 0 : 1]; }
};
// ---------- 매 프레임 ----------
let arLast = 0;
function arFrame(dt){
  const now = performance.now(), rt = Math.min(.1, (now - arLast) / 1000 || dt); arLast = now; const real = TEST ? dt : rt; arTurn(false); if (NET.on && NET.host === NET.id){ if (!AR.bots.length && AR.play) for (const p of NET.peers.values()) if (p.bot && p.buf.length && Math.abs(p.x - AR.x) < AR.w + 3 && Math.abs(p.z - AR.z) < AR.d + 3){ /* 방장을 이어받으면 봇도 그 자리에서 이어받는다. 지난 판의 맵에 있던 봇은 새로 만든다 */ const b = botNew(+p.id.slice(1), p.tm); Object.assign(b, { x: p.x, y: p.y, z: p.z, hp: p.hp, rk: p.rk, rd: p.rd }); AR.bots.push(b); } AR.bots.forEach((b, i) => { b.i = i; b.id = 'b' + i; }); botStep(real); AR.bsT -= real; if (AR.bsT <= 0){ AR.bsT = .1; botSend(); } } else AR.bots = [];
  for (const p of NET.peers.values()){ if (!p.shoot || (p.flags & 1) || !p.buf.length) continue; p.fT = (p.fT || 0) - real; if (p.fT > 0) continue; const w = WEAPONS[WORDER[p.w]] || WEAPONS.smg; p.fT = Math.max(.12, w.rate * 1.15); if (w.snow){ sbSee(p); continue; } p.loudT = gameT + 1.5; const s = Math.sin(p.yaw), c = Math.cos(p.yaw), a = V3(p.x + s * .8 - c * .16, p.y + 1.38, p.z + c * .8 + s * .16); for (let k = 0; k < (w.pellets ? 4 : 1); k++) fxTracer(a, V3(p.shoot[0] + RR(-.9, .9), p.shoot[2] + RR(.4, 1.9), p.shoot[1] + RR(-.9, .9))); fxMuzzle(a, !!w.pellets); p.h.anim.recoil = 1; sfx(w.snd, p.x, p.z, .55); }
  // 고른 장비의 예비 탄약은 떨어지지 않는다
  const P = player; for (const k of ['pistol', kitOf().w]) if (P.weapons[k] && P.weapons[k].ammo < KIT_AMMO[k]) P.weapons[k].ammo = KIT_AMMO[k];
  for (let i = 0; i < AR.pick.length; i++){ const q = AR.pick[i], up = q.until < gameT && !(arMode() === 'gun' && q.k !== 'med' && q.k !== 'arm') && arMode() !== 'snow'; q.q.visible = up; if (!up) continue; q.it.rotation.y += dt * 1.8; q.it.position.y = .95 + Math.sin(gameT * 2.4 + i) * .08; if (P.dead || Math.abs(P.pos.y - q.y) > 1.2 || Math.hypot(P.pos.x - q.x, P.pos.z - q.z) > 1.15) continue; if (q.k === 'med' ? P.hp >= 100 : q.k === 'arm' ? P.armor >= 60 : q.k === 'gren' ? P.grenades >= 4 : false) continue; q.until = gameT + 20; netSend({ t: 'pk', i }); sfx('pick'); if (q.k === 'med'){ P.hp = 100; notify('체력을 채웠어요', 2); } else if (q.k === 'arm'){ P.armor = 60; notify('방탄복을 입었어요', 2); } else if (q.k === 'gren'){ P.grenades = Math.min(4, P.grenades + 2); notify('수류탄 2개를 주웠어요', 2); } else { const w = WEAPONS[q.k], h = P.weapons[q.k]; if (h) h.ammo += w.clip * 2; else { P.weapons[q.k] = { clip: w.clip, ammo: w.clip * 3 }; swapWeapon(q.k); } notify(`${J(w.name, '을')} 주웠어요`, 2); } updateHUD(true); }
  ROOM.light.intensity = (AR.M.lit || 300) * ENV.nightish; PAD_GLOW.uniforms.uT.value += dt; for (const f of AR.M.ticks) f(dt, gameT); if (snowMesh && AR.M.snow){ const u = snowMesh.material.uniforms; snowMesh.visible = true; u.uI.value = AR.M.snow; u.uT.value += dt; u.uC.value.copy(camera.position); u.uS.value = renderer.getPixelRatio() * 120; } for (const [m, c, k] of NIGHT_MATS) m.color.copy(c).multiplyScalar(.25 + ENV.nightish * k);
  stageFrame(real); arAhead(); const kb = !AR.pod && P.dead && P.deadT > .25 && arMode() !== 'gun' && arMode() !== 'snow' && !(lastM() && P.deadT > 5 && lsClock() % LS_T < LS_T - 7); if (kb === kitHud.classList.contains('hidden')){ kitHud.classList.toggle('hidden', !kb); document.body.classList.toggle('down', kb); } if (!hintOnce.pad && AR.pads.some(q => Math.hypot(P.pos.x - q.x, P.pos.z - q.z) < 7)){ hintOnce.pad = 1; hintOnce('pad', '노란 발판을 밟으면 높이 날아가요'); } AR.hudT -= real; if (AR.hudT <= 0){ AR.hudT = .25; arHud(); const L = $('netlist'); if (!L.classList.contains('hidden') && !L.matches(':hover')) renderNetList(); } AR.scrT -= real; if (AR.scrT <= 0){ AR.scrT = 1; arScreen(); } if (NET.want && !NET.on && NET.tries >= 2 && !LINK.solo && netWeb()){ LINK.solo = true; NET.retryT = 0; notify('서버에 닿지 않아서 봇과 먼저 겨뤄요', 4); }
}
// 대전 중에는 도시의 다른 일을 멈추고 꼭 필요한 것만 돌린다
const updateExtrasAR = updateExtras;
updateExtras = function(dt){
  if (!AR.on) return updateExtrasAR(dt); ENV.wT = 1e6; const tod = ENV.tod; updateEnv(dt); ENV.tod = tod; updateProjectiles(dt); updatePops(dt); updateAimInfo(dt); updateScreenFx(); guard('온라인', () => netTick(dt)); beamFrame(dt); JU.bloom = Math.max(0, JU.bloom - dt * (isAiming() ? 4.2 : 3)); guard('조준선', crossDraw); guard('소리', () => soundFrame(dt)); guard('꾸미기', () => tryFrame(dt)); guard('대전', () => arFrame(dt)); guard('레벨', () => xpWatch(dt)); player.cover = false; player.anim.crouch = 0;
};
const drawRadarExtrasAR = drawRadarExtras;
drawRadarExtras = function(c, t, R){ if (!AR.on) drawRadarExtrasAR(c, t, R); };
const regionAtAR = regionAt;
regionAt = function(x, z){ for (const M of AMAPS) if (Math.abs(x - M.x) < M.w + 3 && Math.abs(z - M.z) < M.d + 3) return [M.n, M.sub]; return regionAtAR(x, z); };
// ---------- 대전 중의 휴대폰과 지도: 순위표와 나가기 ----------
function arMenu(){ const L = uiSheet('svc', '실시간 대전'); $('shopMoney').textContent = `${netRoom()} · ${AR_NAME[arMode()]}`; arBoard(L); if (netAvail()) L.append(uiRow(NET.code ? `친구 초대 (방 코드 ${NET.code})` : '친구 초대', '', '', false, () => NET.code ? inviteCard() : shareLink('Street Heat', inviteText(), inviteUrl()))); L.append(uiRow('꾸미기 상점', '모습만 바뀌어요', '', false, () => openCos()), uiRow(AR.home ? '대전을 끝내고 처음 화면으로' : '대전을 끝내고 돌아가기', '', '', false, () => { closeUI(); AR.home ? goHome() : arLeave(); })); }
const openUIAR = openUI;
openUI = function(kind){ if (AR.on && (kind === 'phone' || kind === 'map')) return arMenu(); return openUIAR(kind); };
const notifyAR = notify;
notify = function(msg, dur){ if (AR.on && /휴대폰을 열면|오늘의 도전|your phone has|open your phone for|daily c/i.test(msg)) return; notifyAR(msg, dur); };
// 화면을 내리거나 창을 열어 두면 방장 자리를 넘기고, 그동안은 맞지 않는다
const awayTick = () => { const v = paused || document.hidden || !started ? 1 : 0; if (!NET.on){ ON.aw = -1; return; } if (v === ON.aw) return; ON.aw = v; netSend({ t: 'away', v }); if (v && NET.ls) netSend({ ...NET.ls, T: Math.round(performance.now()), f: NET.ls.f | 8 }); }; setInterval(awayTick, 400); document.addEventListener('visibilitychange', awayTick);   // 화면을 내리는 순간에 바로 알린다
const extrasInitAR = extrasInit;
extrasInit = function(d){ extrasInitAR(d); buildArena(); arScreen(); $('mt').addEventListener('click', e => { e.stopPropagation(); $('netpill').click(); }); };
GUIDE.splice(1, 0, ['실시간 대전', '4분 동안 겨루고 20초 쉬어요. 쉬는 동안 다음 판의 방식을 투표로 정해요. 개인전, 팀전, 협동전, 총 사다리, 얼음땡 눈싸움이 있어요. 총 사다리에서는 쓰러뜨릴 때마다 다음 무기로 바뀌고, 얼음땡에서는 눈뭉치에 세 번 맞으면 눈사람이 됐다가 우리 편이 닿으면 풀려나요. 사람이 모자라면 봇이 채우고, 이기면 $3,000을 받아요. 혼자 할 때는 봇과 연습에서 방식과 대전장을 골라 새 판부터 시작해요.'], ['대전에서 이기는 법', '돌격, 돌파, 소총, 저격 가운데 하나를 골라 시작하고, 쓰러지면 다시 고를 수 있어요. 노란 발판을 밟으면 높은 곳으로 날아가요. 3명, 5명, 8명을 이어서 쓰러뜨리면 보상을 받아요. 쓰러지면 누가 쏘았는지 다시 보여 주고, 그 상대를 바로 쓰러뜨리면 $100을 더 받아요.']);
