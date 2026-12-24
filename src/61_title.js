// =================== 첫 화면과 첫 5초: 도시를 배경으로 모드만 고르고, 시작하면 눈앞에 차와 탑과 목표가 있다 ===================
const ED = document.body.dataset.ed === 'game' ? 'game' : 'contest';
const HOOK = { x: 1.6, z: 212, yaw: Math.PI - .1, car: null, ring: null, first: false, t: 0, cx: 5.1, cz: 201.5, m: 0 };
// ---------- 하버 타워: 중앙공원에 서서 어디서든 보이는 길잡이 ----------
function buildTower(){
  const x = 19, z = -21, g = new GeoBuilder(), W0 = 0xf0ece2, R = 0xb8301a, S = 0x5f656c, N = nightMat(0xffe2a0, 1.5), lg = new GeoBuilder(); gCyl(g, 7.4, 8, 1, x, .5, z, 0xb9b2a2, 24); gCyl(g, 5.6, 6.4, 5, x, 3.5, z, 0x8fb4c4, 20); gCyl(g, 6.9, 6.9, .6, x, 6.3, z, W0, 24);
  for (let k = 0; k < 9; k++) gCyl(g, 2.5 - k * .09, 2.62 - k * .09, 9, x, 11 + k * 9, z, k % 3 === 2 ? R : W0, 16); for (let k = 0; k < 4; k++){ const a = k * Math.PI / 2 + .78; gBeam(g, x + Math.cos(a) * 6.2, 6, z + Math.sin(a) * 6.2, x + Math.cos(a) * 2.6, 34, z + Math.sin(a) * 2.6, .42, R); }
  gCyl(g, 10.4, 4.2, 4.6, x, 88, z, W0, 28); gCyl(g, 11, 11, 3.4, x, 92, z, 0x33454f, 28); gCyl(g, 11.7, 11.7, .7, x, 94, z, R, 28); gCyl(g, 7.4, 10.4, 3.2, x, 96, z, W0, 28); gCyl(g, 6.2, 6.2, 2.4, x, 98.8, z, 0x33454f, 24); gCyl(g, 2.2, 6.6, 3, x, 101.4, z, W0, 24); gCyl(g, .5, 1.2, 16, x, 110, z, R, 10); gCyl(g, .16, .4, 12, x, 124, z, W0, 8); gCyl(g, 1.5, 1.5, .5, x, 113, z, S, 12);
  for (let k = 0; k < 28; k++){ const a = k / 28 * 6.283; lg.add(boxG(.9, 1.7, .5), M4(x + Math.cos(a) * 10.9, 92.1, z + Math.sin(a) * 10.9, 0, -a + Math.PI / 2, 0), col(0xffffff)); } for (let k = 0; k < 8; k++) for (const s of [0, 1]) lg.add(boxG(.5, .5, .5), M4(x + (s ? 2.6 : -2.6), 15 + k * 9, z), col(0xffffff));
  const m = new THREE.Mesh(g.build(), LM_MAT); m.castShadow = true; scene.add(m); scene.add(new THREE.Mesh(lg.build(), N)); XB.push({ x0: x - 5.6, x1: x + 5.6, z0: z - 5.6, z1: z + 5.6, h: 6 }, { x0: x - 2.6, x1: x + 2.6, z0: z - 2.6, z1: z + 2.6, h: 100 }); MAP_ICON['탑'] = ['#8a6414', '하버 타워']; HOOK.tower = { x, z };
}
const storyMapIconTI = storyMapIcon;
storyMapIcon = function(icon){ storyMapIconTI(icon); if (HOOK.tower) icon(HOOK.tower.x, HOOK.tower.z, '탑', '#8a6414', 12); };
// ---------- 눈앞의 스포츠카: 바닥에 빛나는 고리와 화살표 ----------
function hookCar(){ if (HOOK.car && cars.includes(HOOK.car) && !HOOK.car.dead) return HOOK.car; for (const c of [...cars]) if (c !== player.car && Math.hypot(c.x - HOOK.cx, c.z - HOOK.cz) < 9) removeCar(c); const c = createCar('super', HOOK.cx, HOOK.cz, Math.PI + .02, { paint: '#b8301a' }); c.everPlayer = true; c.story = true; return HOOK.car = c; }
function hookRing(){ if (HOOK.ring) return HOOK.ring; const g = new THREE.Group(), M = new THREE.MeshBasicMaterial({ color: 0xffdf8a, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide, fog: false }), r = new THREE.Mesh(new THREE.RingGeometry(3, 3.4, 48), M), a = new THREE.Mesh(new THREE.ConeGeometry(.42, .95, 4), new THREE.MeshBasicMaterial({ color: 0xb8301a, toneMapped: false })); r.rotation.x = -Math.PI / 2; r.position.y = .07; a.rotation.x = Math.PI; a.position.y = 3; g.add(r, a); g.a = a; g.r = r; scene.add(g); return HOOK.ring = g; }
function hookFrame(dt){ if (!HOOK.on) return; HOOK.t += dt; const c = HOOK.car; if (!c || c.dead || player.car === c || Math.hypot(c.x - player.pos.x, c.z - player.pos.z) > 160){ HOOK.on = false; if (HOOK.ring) HOOK.ring.visible = false; if (c) c.story = false; return; } const R = hookRing(); R.visible = true; R.position.set(c.x, 0, c.z); R.a.position.y = 2.7 + Math.sin(HOOK.t * 4) * .22; R.a.rotation.y += dt * 2.4; const k = 1 + Math.sin(HOOK.t * 3) * .05; R.r.scale.set(k, k, 1); }
function hookStart(){ const P = player; if (P.inCar) playerExitCar(false); P.pos.set(HOOK.x, groundY(HOOK.x, HOOK.z), HOOK.z); P.vx = P.vz = 0; P.yaw = cam.yaw = HOOK.yaw; cam.pitch = .03; camSm = null; ENV.tod = 17.75; setWeather('clear'); SKY.first = true; updateEnv(0, true); hookCar(); HOOK.on = true; HOOK.t = 0; HOOK.first = false; for (const h of [...humans]) if (Math.hypot(h.group.position.x - HOOK.cx, h.group.position.z - HOOK.cz) < 7) removeHuman(h); updateChunks(true); radarRefresh(true); updateHUD(true); }
const startGameTI = startGame;
startGame = function(){ startGameTI(); if (HOOK.first && !REC.on && !STORY.on) hookStart(); else if (HOOK.car && !HOOK.on) HOOK.car.story = false; };
// ---------- 첫 화면의 배경: 게임판은 스포츠카 옆을 천천히, 공모전판은 추천 거리 ----------
// 카메라가 서 있는 차로에는 다른 차가 들어오지 않게 한다
let clearT = 0;
function menuClear(dt){ clearT -= dt; if (clearT > 0) return; clearT = .2; const p = camera.position; for (const c of [...cars]){ if (c === HOOK.car || c === player.car || c.everPlayer) continue; const dx = c.x - p.x, dz = c.z - p.z; if (Math.hypot(dx, dz) < c.t.L / 2 + 2.4 || (c.x > 0 && c.x < 9 && c.z > HOOK.cz + 2 && c.z < HOOK.cz + 44)) removeCar(c); } }
const menuCameraTI = menuCamera;
menuCamera = function(dt){
  if (ED !== 'game') return menuCameraTI(dt); if (!HOOK.tb && player && CITY.lamps){ HOOK.tb = 1; guard('첫 화면 시각', boot61); } if (!HOOK.car && player && CITY.lamps) hookCar(); HOOK.m += dt; menuClear(dt); const a = Math.sin(HOOK.m * .09), tall = camera.aspect < .8, wide = camera.aspect > 1.9; camera.position.set(1 + a * .7, 1.15 + (a + 1) * .2, HOOK.cz + (tall ? 13 : 11.5)); camera.lookAt(tall ? 6.2 : wide ? -6.4 + a * .8 : -4.6 + a * .8, tall ? -4.5 : 4.3, HOOK.cz - 18); camera.fov = tall ? 64 : 50; camera.updateProjectionMatrix();
};
// 겨울에는 거리의 불이 켜진 저녁으로 시작한다
const titleTod = () => SET.season && (SEA.force || seaNow()) === 'winter' ? 18.8 : 17.9, boot61 = () => { const q = titleTod(); if (ED !== 'game' || started !== false || Math.abs(ENV.tod - q) < .4) return; HOOK.tod = ENV.tod; ENV.tod = q; updateEnv(0, true); };
const recStartTI = recStart;
recStart = function(k, i){ if (HOOK.tod != null) HOOK.tod = null; return recStartTI(k, i); };
// ---------- 단추 ----------
$('bRelay').addEventListener('click', () => { if (!player) return; if (HOOK.tod != null){ ENV.tod = HOOK.tod; HOOK.tod = null; } STORY.on = false; const go = RL.i >= 0; if (go) HOOK.first = false; startGame(); if (go) return showBanner(`${relay().name} 이어하기`, `${RL.st + 1}단계부터`, 'streak'); const i = RELAYS.findIndex(R => !RL.done.has(R.id)); if (LOOT.amt > 0) notify('들고 있던 돈부터 넣고 휴대폰에서 한탕을 시작하세요', 4); else relayStart(i < 0 ? 0 : i); });
$('bPlay').addEventListener('click', () => { if (HOOK.tod != null){ ENV.tod = HOOK.tod; HOOK.tod = null; } }, true);
// 언어 바꾸기: 하던 게임을 저장하고 같은 링크로 옮겨 간다
{ const L = $('bLang'); if (L){ const h0 = L.getAttribute('href'), go = h0 + (h0.includes('?') ? location.search.replace('?', '&') : location.search); L.href = go; $('bLang2').addEventListener('click', () => { if (started) saveLocal(); location.href = go; }); if (!EN && !/^ko/i.test(navigator.language || 'ko')) L.textContent = 'Play in English'; } else $('bLang2').remove(); }
$('bJoin').addEventListener('click', () => { if (player){ HOOK.first = false; joinFromLink(); } });
(() => { const t = shareLine(); if (t){ $('joinBox').classList.remove('hidden'); $('joinT').textContent = t; } const w = setInterval(() => { if ($('load').textContent === '' && player){ $('bRelay').disabled = $('bJoin').disabled = false; const r = RL.i >= 0; if (r) $('bRelay').firstElementChild.textContent = '한탕 이어하기'; boot61(); clearInterval(w); } }, 120); })();
const goHomeTI = goHome;
goHome = function(){ if (JAIL.on) jailOut('time'); goHomeTI(); $('bRelay').firstElementChild.textContent = RL.i >= 0 ? '한탕 이어하기' : '글로벌 한탕'; if (ED === 'game'){ for (const c of [...cars]) if (c !== HOOK.car && Math.hypot(c.x - HOOK.cx, c.z - HOOK.cz) < 9) removeCar(c); HOOK.car = null; hookCar(); boot61(); } };
// ---------- 처음 할 일: 게임판은 차, 은행, 금고, 다른 나라 입금 순서 ----------
TUT_STEPS.splice(0, TUT_STEPS.length, ...(ED === 'game' ? [
  { txt: () => '빨간 차에 타 보세요', at: () => HOOK.on && HOOK.car ? HOOK.car : nearCarFor(90), done: () => player.inCar },
  { txt: () => '하버 시티은행으로 가세요', at: () => BANKS[0], done: (p, d) => d < 26 },
  { txt: () => '금고 앞에서 털기를 눌러 보세요', at: () => BANKS[0], done: () => HEIST.on || LOOT.amt > 0 },
  { txt: () => '훔친 돈을 다른 나라 은행에 넣으세요', done: () => WASH.n > 0 },
  { txt: () => IS_TOUCH ? '위쪽 휴대폰 버튼에서 글로벌 한탕을 열어 보세요' : 'B키로 휴대폰을 열고 글로벌 한탕을 골라 보세요', done: () => RL.i >= 0 },
] : [
  { txt: () => '빨간 차에 타 보세요', at: () => HOOK.on && HOOK.car ? HOOK.car : nearCarFor(90), done: () => player.inCar },
  { txt: () => '버스 정류장에 붙은 AI 추천 순위를 보러 가세요', at: p => nearestOf(RANKP.list.filter(s => s.k === 'home'), p.x, p.z), near: 9, done: (p, d) => d < 9 },
  { txt: () => IS_TOUCH ? '위쪽 휴대폰 버튼을 눌러 보세요' : 'B키로 휴대폰을 열어 보세요', done: () => TUT.phone },
  { txt: () => '휴대폰에서 추천 거리를 눌러 AI의 1위를 맞혀 보세요', done: () => !!REC.on },
]));
function nearCarFor(r){ const p = nowPos(); let b = null, bd = r; for (const c of cars){ if (c.dead || c.remote || c.ai || c.t.fly || c.t.boat || c.t.plane) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd){ bd = d; b = c; } } return b; }
// ---------- 조작법은 필요한 순간에 한 번만 ----------
let tipT = 0;
function tipFrame(dt){
  tipT -= dt; if (tipT > 0 || REC.on || JAIL.on) return; tipT = .6; const P = player, c = P.inCar ? P.car : null;
  if (c && Math.abs(c.vF) > 9 && !c.t.fly && !c.t.boat) hintOnce('t-car', IS_TOUCH ? '제동 버튼으로 미끄러지고, 니트로 버튼으로 더 빨리 달려요' : 'Space로 미끄러지고, Shift로 니트로를 써요'); if (c && (c.t.fly || c.t.vtol)) hintOnce('t-fly', IS_TOUCH ? '상승과 하강은 오른쪽 버튼이에요' : c && c.t.arms ? 'Space로 올라가고 Shift로 내려가요. X로 무기를 바꿔요' : 'Space로 올라가고 Shift로 내려가요');
  if (W.stars > 0 && !P.dead) hintOnce('t-star', '경찰 눈에서 벗어나면 별이 깜빡이다가 사라져요'); if (Object.keys(P.weapons).length > 3) hintOnce('t-weap', IS_TOUCH ? '무기 버튼으로 다른 무기를 꺼내요' : '숫자키나 휠로 무기를 바꿔요');
  if (P.hp < 45 && !P.dead) hintOnce('t-hp', '식당이나 병원에서 체력을 채워요. 음식은 총알도 바꿔 줘요'); if (!c && Math.hypot(P.vx, P.vz) > 4 && !IS_TOUCH) hintOnce('t-run', 'Shift를 누르면 달려요');
}
// ---------- 조작키 전체는 가이드에 ----------
const KEYS = IS_TOUCH ? [['왼쪽 엄지', '이동, 운전'], ['오른쪽 끌기', '시점 돌리기'], ['발사', '누르는 동안 자동으로 겨눠요'], ['조준', '확대 켜고 끄기'], ['탑승', '차 타기, 내리기, 들어가기'], ['무기, 장전', '무기 바꾸기, 다시 채우기'], ['제동', '운전 중 미끄러지기']]
  : [['W A S D', '이동, 운전'], ['마우스', '시점, 왼쪽 클릭 발사, 오른쪽 클릭 조준'], ['Shift', '달리기, 차에서는 니트로'], ['Space', '점프, 차에서는 핸드브레이크'], ['F', '차 타기와 내리기, 들어가기'], ['R', '재장전, 차에서는 라디오'], ['G', '수류탄'], ['숫자, 휠', '무기 바꾸기, 저격총 배율'], ['V', '시점 바꾸기'], ['M', '지도'], ['B', '휴대폰'], ['H', '경적, 경찰차 사이렌'], ['X', '탈것 무기 바꾸기'], ['U', '탈것 복구, 타던 차 부르기'], ['J', '우주선에서 내려갈 나라 고르기'], ['O', '사진 모드'], ['Enter, Tab', '온라인 채팅, 접속자 목록'], ['Esc', '일시정지']];
{ const i = GUIDE.findIndex(g => g[0] === '기본 조작'); GUIDE.splice(Math.max(0, i), i >= 0 ? 1 : 0); GUIDE.unshift(['조작', () => { const u = uiEl('ul', 'keys2'); for (const [a, b] of KEYS){ const l = uiEl('li'); l.append(uiEl('kbd', '', a), uiEl('span', '', b)); u.append(l); } return u; }]); }
const extrasInitTI = extrasInit;
extrasInit = function(d){ extrasInitTI(d); buildTower(); HOOK.first = !d || !Array.isArray(d.pos); TUT.on = TUT.i < TUT_STEPS.length; if (d && typeof d.tut === 'number' && d.tutv !== 2) TUT.i = d.tut >= 5 ? TUT_STEPS.length : 0; TUT.on = TUT.i < TUT_STEPS.length; };
const extraSnapTI = extraSnap;
extraSnap = function(){ return { ...extraSnapTI(), tutv: 2 }; };
const updateExtrasTI = updateExtras;
updateExtras = function(dt){ updateExtrasTI(dt); guard('첫 화면', () => hookFrame(dt)); guard('도움말', () => tipFrame(dt)); };
