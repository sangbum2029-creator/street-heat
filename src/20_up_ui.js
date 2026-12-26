// =================== 업그레이드: 새 장소·편의 기능·설정·업적 ===================
ACH.push(['bridge', '바다 건너', '해안대교 건너기'], ['nv', '두 도시 여행자', '노스밸리에 처음 가기'], ['speed200', '질주 본능', '시속 200km 돌파'], ['pvp1', '첫 대결', '온라인에서 다른 플레이어 쓰러뜨리기'],
  ['pkg10', '소포 사냥꾼', '숨겨진 소포 10개'], ['pkg20', '완벽한 수집가', '숨겨진 소포 20개 모두'], ['house', '내 집 마련', '안전가옥 구입'], ['drift', '드리프트 킹', '한 번에 드리프트 3000점'],
  ['near10', '간발의 차', '니어미스 10번'], ['rampage', '소탕 작전', '갱단 소탕전 성공'], ['medic5', '구급대원', '환자 5명 이송'], ['vigil3', '자경단', '수배 차량 3대 저지'], ['streak5', '학살자', '5연속 처치'], ['country', '시골 바람', '북부 시골 달리기']);
Object.assign(SET, Object.assign({ traffic: 1, peds: 1, shadow: 1, fps: 0, shake: 1 }, SET));
const TRAFFIC_K = () => [.55, 1, 1.5][SET.traffic ?? 1], PED_K = () => [.5, 1, 1.45][SET.peds ?? 1];
const UPI = { inter: [], houses: [], owned: new Set(), fpsT: 0, fpsN: 0, tipI: 0, saveT: -99, gp: { on: false, prev: [] }, paintAt: null };
// ---------- 상호작용 (F) ----------
const RING_GEO = new THREE.RingGeometry(.9, 1.25, 32).rotateX(-Math.PI / 2), RING_MAT = new Map();   // 천오백 곳이 모양과 색을 함께 쓴다
const ringMat = c => { if (!RING_MAT.has(c)) RING_MAT.set(c, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); return RING_MAT.get(c); };
function addInter(x, z, label, act, color = 0x4dff8a, r = 2.4){
  const ring = new THREE.Mesh(RING_GEO, ringMat(color));
  ring.position.set(x, groundY(x, z) + .08, z); scene.add(ring); const it = { x, z, r, label, act, ring }; UPI.inter.push(it); return it;
}
function interDrop(it){ const i = UPI.inter.indexOf(it); if (i >= 0) UPI.inter.splice(i, 1); scene.remove(it.ring); }
function nearInter(){ const P = player; if (P.inCar || P.dead || performance.now() < FLY.until) return null; for (const it of UPI.inter) if (Math.hypot(P.pos.x - it.x, P.pos.z - it.z) < it.r) return it; return null; }
function doInter(){ const it = nearInter(); if (it) it.act(); }
function poleSign(x, z, txt, bg, fg, rot = 0){ const g = new GeoBuilder(); g.add(cylG(.12, .12, 3.5, 6), M4(x, 1.75, z), col(0x55595e)); addGeo(g); XB.push({ x0: x - .2, x1: x + .2, z0: z - .2, z1: z + .2, h: 4.6 });
  for (const [ry, o] of [[rot, .03], [rot + Math.PI, -.03]]){ const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.4), new THREE.MeshBasicMaterial({ map: signTex(txt, bg, fg, 512, 160) })); m.position.set(x + Math.sin(rot) * o, 4.2, z + Math.cos(rot) * o); m.rotation.y = ry; scene.add(m); } }
function blockSign(b, txt, bg, fg){ const B = b.bld[0]; if (!B) return { x: (b.x0 + b.x1) / 2, z: b.z1 - 2 }; const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 3.6), new THREE.MeshBasicMaterial({ map: signTex(txt, bg, fg) })); m.position.set((B.x0 + B.x1) / 2, Math.min(B.h - 2.5, 8), B.z1 + .1); scene.add(m); return { x: (B.x0 + B.x1) / 2, z: b.z1 - 2 }; }
function buildUpPOIs(){
  // 노스밸리 총포상 · 옷가게 · 경찰서 · 정비소
  const s2 = blockSign(GB.blockAt(7, 5), '총포상 2호점', '#2a1206', '#ffb347'); POI.shop2 = s2; addInter(s2.x, s2.z, '총포상 들어가기', () => openUI('shop'));
  const c2 = blockSign(GB.blockAt(4, 8), '옷가게 · 노스밸리점', '#3a1446', '#ffd1f0'); POI.clothes2 = c2; addInter(c2.x, c2.z, '옷가게 들어가기', () => openUI('clothes'), 0xff7ad9);
  POI.cops2 = blockSign(GB.blockAt(4, 6), '노스밸리 경찰서', '#0e2350', '#ffffff');
  POI.garage2 = { x: GB.RX[7] + 40, z: GB.RZ[11] - LANE }; poleSign(POI.garage2.x - 9, POI.garage2.z - 6.5, '정비소 · 도색', '#1b1b1f', '#ffb347');
  const gr = new THREE.Mesh(new THREE.RingGeometry(.9, 1.25, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x5ab4ff, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); gr.scale.setScalar(4.5); gr.position.set(POI.garage2.x, .05, POI.garage2.z); scene.add(gr);
  if (POI.rest){ const r = POI.rest; poleSign(r.x - 6, r.z - 15, '주유소 정비 $100', '#d23a2a', '#ffffff');
    addInter(r.x + 12, r.z + 7.4, '자판기: 체력 +50 ($20)', () => { const P = player; if (P.hp >= 100) return notify('체력이 이미 가득해요', 1.5); if (P.money < 20) return notify('돈이 모자라요', 1.5); P.money -= 20; P.hp = Math.min(100, P.hp + 50); sfx('pick'); notify('음료를 마셨어요 · 체력 +50'); updateHUD(true); }, 0xffd84a, 2); }
  // 안전가옥
  const hb = GA.blockAt(1, 9), nb = GB.blockAt(9, 6);
  UPI.houses = [{ id: 'hc', name: '하버시티 안전가옥', x: hb.x0 + 6, z: hb.z1 - 2, price: 5000 }, { id: 'nv', name: '노스밸리 펜트하우스', x: (nb.x0 + nb.x1) / 2 + 8, z: nb.z1 - 2, price: 8000 }];
  for (const h of UPI.houses){ h.it = addInter(h.x, h.z, '', () => houseAct(h), 0xffd84a); h.it.label = () => UPI.owned.has(h.id) ? `${h.name}: 쉬기 · 저장` : `${h.name} 구입 $${h.price.toLocaleString()}`; }
}
function houseAct(h){
  const P = player;
  if (!UPI.owned.has(h.id)){ if (P.money < h.price) return notify(`돈이 모자라요 ($${h.price.toLocaleString()} 필요)`, 2); P.money -= h.price; UPI.owned.add(h.id); sfx('cash'); showBanner('내 집 마련!', h.name, 'win'); achieve('house'); notify('이제 죽으면 가까운 안전가옥에서 깨어나요', 3.5); updateHUD(true); saveLocal(); return; }
  if (W.stars > 0) return notify('수배 중에는 쉴 수 없어요', 2);
  P.hp = 100; ENV.tod = (ENV.tod + 2) % 24; saveLocal(); sfx('mission'); notify('푹 쉬었어요 · 체력 가득 · 저장 완료', 2.5); updateHUD(true);
}
function ownedHouses(){ return UPI.houses.filter(h => UPI.owned.has(h.id)); }
function nearestGarage(x, z){ const L = [POI.garage, POI.garage2, POI.rest && { x: POI.rest.x - 6, z: POI.rest.z }].filter(Boolean); let b = L[0], bd = 1e18; for (const g of L){ const d = d2(g.x, g.z, x, z); if (d < bd){ bd = d; b = g; } } return b; }
function nearestCops(x, z){ const L = [POI.cops, POI.cops2].filter(Boolean); return L.reduce((a, b) => d2(a.x, a.z, x, z) <= d2(b.x, b.z, x, z) ? a : b); }
// ---------- 차 도색 고르기 ----------
const PAINT_OPTS = [['빨강', '#b8261b'], ['검정', '#141414'], ['흰색', '#e8ecee'], ['은색', '#a7b4bc'], ['파랑', '#1f6fb2'], ['청록', '#138a72'], ['보라', '#6c2f8e'], ['주황', '#c75a10'], ['노랑', '#d9b310'], ['남색', '#0d3b66'], ['분홍', '#d94f8a'], ['라임', '#7cc242']];
function renderPaint(){
  const P = player, c = P.car; $('shopTitle').textContent = '차 도색'; $('shopMoney').textContent = uiMoney(); const L = $('shopList'); L.innerHTML = '';
  for (const [n, hex] of PAINT_OPTS){ const b = document.createElement('button'), left = document.createElement('div'), nm = document.createElement('b'), ds = document.createElement('span'), pr = document.createElement('em');
    nm.textContent = n; ds.textContent = c && c.paint === hex ? '지금 색' : '도색 $50'; nm.prepend(uiSwatch(hex)); pr.textContent = '$50'; left.append(nm, ds); b.append(left, pr);
    b.disabled = !c || c.paint === hex || P.money < 50;
    b.addEventListener('click', () => { if (!c || P.money < 50) return; P.money -= 50; c.paint = hex; const g = carGeo(c.type, hex); c.body.geometry = g.body; c.glass.geometry = g.glass; sfx('cash'); renderPaint(); updateHUD(true); });
    L.appendChild(b); }
}
// ---------- 지도에서 빠른 이동 ----------
function fastTravel(){
  const P = player; if (!WP) return; if (W.stars > 0) return notify('수배 중에는 택시가 오지 않아요', 2); if (P.money < 150) return notify('택시비 $150이 모자라요', 2);
  if (MS.active && MS.type === 'race' && MS.stage === 'go') return notify('레이스 중에는 쓸 수 없어요', 2);
  P.money -= 150; closeUI(); const f = $('fade'); f.classList.add('on');
  setTimeout(() => {
    const s = randomRoadSpot(0, 90, WP.x, WP.z, true);
    if (P.inCar){ const c = P.car, q = s || { x: WP.x, z: WP.z, yaw: c.yaw }; c.x = q.x; c.z = q.z; c.yaw = q.yaw ?? c.yaw; c.vx = c.vz = c.vF = 0; c.y = groundY(c.x, c.z); syncCar(c); }
    else { const q = s ? { x: s.x, z: s.z } : { x: WP.x, z: WP.z }; landClamp(q, .5); collideCircle(q, .4); P.pos.set(q.x, groundY(q.x, q.z), q.z); P.vx = P.vz = 0; }
    camSm = null; WP = null; wpMarker.visible = false; notify('택시로 이동했어요 (-$150)', 2.5); updateHUD(true); setTimeout(() => f.classList.remove('on'), 250);
  }, 450);
}
// ---------- 설정 · 사진 모드 · FPS ----------
const applySettings0 = applySettings;
applySettings = function(save){ applySettings0(save); applyUpSettings(); };
function applyUpSettings(){
  const L = { bTraffic: '교통량: ' + ['적게', '보통', '많이'][SET.traffic], bPeds: '행인: ' + ['적게', '보통', '많이'][SET.peds], bShadow: '그림자: ' + (SET.shadow ? '켬' : '끔'), bFps: 'FPS 표시: ' + (SET.fps ? '켬' : '끔'), bShake: '화면 흔들림: ' + ['끔', '보통', '강함', '약함'][SET.shake ?? 1] };
  for (const k in L) setOpt(k, L[k]);
  sun.castShadow = !!SET.shadow; $('fps').classList.toggle('hidden', !SET.fps);
}
function togglePhoto(on){ document.body.classList.toggle('nohud', on ?? !document.body.classList.contains('nohud')); if (document.body.classList.contains('nohud')) notify('사진 모드: O 키나 화면을 두 번 눌러 돌아가요', 2.5); }
// ---------- 게임패드 ----------
function pollGamepad(dt){
  const pads = navigator.getGamepads ? navigator.getGamepads() : null, g = pads && [...pads].find(p => p && p.connected), G = UPI.gp;
  if (!g){ if (G.on){ G.on = false; inp.mx = inp.my = 0; inp.fire = inp.aim = false; } return; }
  if (!G.on){ G.on = true; notify('게임패드가 연결됐어요', 2); }
  const dz = v => Math.abs(v) < .16 ? 0 : v, b = i => !!(g.buttons[i] && g.buttons[i].pressed), edge = i => b(i) && !G.prev[i];
  inp.mx = dz(g.axes[0] || 0); inp.my = -dz(g.axes[1] || 0);
  const lx = dz(g.axes[2] || 0), ly = dz(g.axes[3] || 0); if (lx || ly) look(lx * dt * 900, ly * dt * 650, .0022);
  inp.fire = b(7); inp.aim = b(6); inp.jump = b(0); inp.sprint = b(10); inp.brake = player.inCar && b(0); inp.nitro = b(5) && player.inCar;
  if (edge(1)) inp.carPress = true; if (edge(2)) inp.reloadPress = true; if (edge(3)) inp.swapPress = 1; if (edge(4) && !player.inCar) inp.grenPress = true; if (edge(11)) inp.camPress = true; if (edge(12)) inp.horn = true;
  if (edge(8)) openUI('map'); if (edge(9)) setPaused(true);
  G.prev = g.buttons.map(x => x.pressed);
}
setInterval(() => { if (!paused || !started) return; const pads = navigator.getGamepads ? navigator.getGamepads() : null, g = pads && [...pads].find(p => p && p.connected); if (g && g.buttons[9] && g.buttons[9].pressed && !UPI.gp.prev[9]){ if (uiOpen) closeUI(); else setPaused(false); } if (g) UPI.gp.prev = g.buttons.map(x => x.pressed); }, 100);
// ---------- 기록 · 업적 이벤트 ----------
function upRegionEvent(r){ if (r === '해안대교') UPI.onBridge = true; if (r === '노스밸리'){ achieve('nv'); if (UPI.onBridge) achieve('bridge'); } if (r === '북부 시골'){ achieve('country'); if (UPI.onBridge) achieve('bridge'); } }
const renderPauseInfo0 = renderPauseInfo;
renderPauseInfo = function(){ renderPauseInfo0(); const s = stats, rows = [['최고 속도', Math.round(s.topSpeed) + 'km/h'], ['최고 드리프트', s.bestDrift], ['플레이어 처치', s.pvp], ['숨겨진 소포', `${s.pkgs} / ${UPP.pk.length}`], ['니어미스', s.near], ['환자 이송', s.medic], ['연속 처치 기록', s.bestStreak], ['고속도로 레이스', s.hwBest ? s.hwBest.toFixed(1) + '초' : '-']];
  $('stats').insertAdjacentHTML('beforeend', rows.map(([k, v]) => `<div><b>${v}</b>${k}</div>`).join('')); $('bSkip').disabled = !MS.active; };
const saveLocal0 = saveLocal;
saveLocal = function(){ saveLocal0(); if (started && performance.now() / 1000 - UPI.saveT > 40){ UPI.saveT = performance.now() / 1000; const e = $('saved'); e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 1400); } };
const missionDone0 = missionDone;
missionDone = function(){ if (ENV.night > .5){ MS.reward = Math.round(MS.reward * 1.5); notify('야간 보너스 +50%', 2.5); } if (MS.type === 'race' && MS.hw){ const t = MS.limit - MS.timeLeft; if (!stats.hwBest || t < stats.hwBest){ stats.hwBest = t; notify(`고속도로 레이스 신기록 ${t.toFixed(1)}초!`, 3); } } missionDone0(); };
const endMission0 = endMission;
endMission = function(){ endMission0(); MS.hw = false; };
const applyCheat0 = applyCheat;
// 띄어쓰기와 대소문자는 가리지 않는다
const CODES = ['돈벼락', '무기고', '경찰휴무', '불사신', '슈퍼카', '오토바이', '비와라', '해떠라', '한밤', '한낮', '눈와라', '안개', '천둥', '맑음', '노스밸리', '하버시티', '휴게소', '대교'], cheatN = s => String(s).replace(/\s/g, '').toUpperCase();
applyCheat = function(code){
  code = CODES.find(c => cheatN(c) === cheatN(code)) || code;
  const P = player, tp = (x, z, msg) => { if (P.inCar){ const c = P.car; c.x = x; c.z = z; c.vx = c.vz = c.vF = 0; syncCar(c); } else P.pos.set(x, groundY(x, z), z); camSm = null; return msg; };
  if (code === '눈와라'){ setWeather('snow', false); UPW.snow = Math.max(UPW.snow, .6); return '눈이 펑펑 내려요'; }
  if (code === '안개'){ setWeather('fog', false); return '짙은 안개가 꼈어요'; }
  if (code === '천둥'){ setWeather('storm', false); return '천둥번개가 쳐요'; }
  if (code === '맑음'){ setWeather('clear', false); UPW.snow = 0; return '날씨가 갰어요'; }
  if (code === '노스밸리') return tp(GB.RX[6] + 4, GB.RZ[7], '노스밸리로 순간이동');
  if (code === '하버시티') return tp(POI.hosp.x + 6, POI.hosp.z + 4, '하버시티로 순간이동');
  if (code === '휴게소' && POI.rest) return tp(POI.rest.x + 10, POI.rest.z + 12, '휴게소로 순간이동');
  if (code === '대교') return tp(4, -760, '해안대교로 순간이동');
  return applyCheat0(code);
};
const TIPS = ['해안대교를 건너면 고속도로와 노스밸리가 나와요.', '구급차를 타면 환자 이송 일을, 경찰차를 타면 자경단 일을 할 수 있어요.', '안전가옥을 사면 죽었을 때 그곳에서 깨어나요.', '지도에서 목적지를 찍고 택시로 빠르게 이동할 수 있어요.',
  '빨간 드럼통을 쏘면 폭발해요. 주유소 주유기도 조심하세요.', '시골 어딘가와 노스밸리에 숨겨진 소포가 20개 있어요.', '차를 미끄러뜨리면 드리프트 점수로 돈을 벌어요.', '정비소에서 멈추면 차 색을 직접 고를 수 있어요.', '치트 코드: 노스밸리 · 하버시티 · 눈와라 · 맑음'];
// ---------- 매 프레임 ----------
function updateUpUI(dt){
  pollGamepad(dt);
  if (!SET.shake) shake = 0;
  UPI.fpsN++; const now = performance.now() / 1000; if (now - UPI.fpsT > .5){ if (SET.fps) $('fps').textContent = Math.round(UPI.fpsN / (now - UPI.fpsT)) + ' FPS'; UPI.fpsT = now; UPI.fpsN = 0; }
  const P = player, c = P.inCar ? P.car : null, gg = c ? nearestGarage(c.x, c.z) : null, atG = c && !c.dead && Math.hypot(c.x - gg.x, c.z - gg.z) < 7 && Math.abs(c.vF) < 2;
  $('bPaint').classList.toggle('hidden', !atG);
}
function upUIInit(d){
  buildUpPOIs(); applyUpSettings();
  if (d && Array.isArray(d.houses)) for (const id of d.houses) if (UPI.houses.some(h => h.id === id)) UPI.owned.add(id);
  if (d && Array.isArray(d.pk)) for (const i of d.pk) if (i >= 0 && i < UPP.pk.length) UPP.pkGot.add(i);
  if (d && Array.isArray(d.tb)) UPP.trapBest = d.tb.map(v => +v || 0).slice(0, 2);
  stats.pkgs = UPP.pkGot.size;
  const cyc = (k, n) => () => { SET[k] = ((SET[k] ?? 1) + 1) % n; applySettings(true); };
  $('bTraffic').addEventListener('click', cyc('traffic', 3)); $('bPeds').addEventListener('click', cyc('peds', 3)); $('bShadow').addEventListener('click', cyc('shadow', 2)); $('bFps').addEventListener('click', cyc('fps', 2)); $('bShake').addEventListener('click', cyc('shake', 4));
  $('bPhoto').addEventListener('click', () => { setPaused(false); togglePhoto(true); });
  $('bSkip').addEventListener('click', () => { if (!MS.active) return; endMission(); MS.cool = 25; notify('미션을 건너뛰었어요', 2); renderPauseInfo(); });
  $('bFast').addEventListener('click', fastTravel);
  $('bCities').addEventListener('click', () => { const b = $('citylist'); b.classList.toggle('hidden'); if (!b.classList.contains('hidden')){ renderCityList(); requestAnimationFrame(() => b.scrollIntoView({ block: 'nearest' })); } });
  $('bPaint').addEventListener('click', e => { e.stopPropagation(); openUI('paint'); });
  addEventListener('keydown', e => { if (e.target && e.target.tagName === 'INPUT') return; if (e.code === 'KeyO' && started) togglePhoto(); });
  let lastTap = 0; $('c').addEventListener('pointerdown', () => { if (!document.body.classList.contains('nohud')) return; const t = performance.now(); if (t - lastTap < 350) togglePhoto(false); lastTap = t; });
  const tipEl = $('tip'); if (tipEl){ const show = () => { tipEl.textContent = '팁 · ' + TIPS[UPI.tipI++ % TIPS.length]; }; UPI.tipI = Math.floor(Math.random() * TIPS.length); show(); setInterval(() => { if (!started) show(); }, 5500); }
}
function upSnap(){ return { houses: [...UPI.owned], pk: [...UPP.pkGot], tb: UPP.trapBest || [0, 0] }; }
// ---------- 큰 지도 확대·이동 ----------
const BIGV = { z: 1, cx: MX0 + MWW / 2, cz: MZ0 + MWH / 2 };
function bigClampV(){ BIGV.cx = clamp(BIGV.cx, MX0, MX0 + MWW); BIGV.cz = clamp(BIGV.cz, MZ0, MZ0 + MWH); }
function bigCenterMe(){ const P = player; if (!P) return; BIGV.z = 4; const q = herePos(); BIGV.cx = q.x; BIGV.cz = q.z; bigClampV(); }
function bigZoom(f, sx, sy){
  const a = bigK(), wx = (sx - a.ox) / a.k + MX0, wz = (sy - a.oy) / a.k + MZ0; BIGV.z = clamp(BIGV.z * f, .18, 16);
  const b = bigK(); BIGV.cx += wx - ((sx - b.ox) / b.k + MX0); BIGV.cz += wz - ((sy - b.oy) / b.k + MZ0); bigClampV(); drawBigMap();
}
{
  const PT = new Map(); let drag = null, pinch = null;
  const cs = () => { const r = bigmap.getBoundingClientRect(); return { r, sc: bigmap.width / r.width }; };
  bigmap.addEventListener('pointerdown', e => { try { bigmap.setPointerCapture(e.pointerId); } catch (er){} PT.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (PT.size === 1) drag = { x: e.clientX, y: e.clientY, cx: BIGV.cx, cz: BIGV.cz, moved: false }; else if (PT.size === 2){ const [a, b] = [...PT.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: BIGV.z }; drag = null; } });
  bigmap.addEventListener('pointermove', e => { if (!PT.has(e.pointerId)) return; PT.set(e.pointerId, { x: e.clientX, y: e.clientY }); const { r, sc } = cs();
    if (pinch && PT.size === 2){ const [a, b] = [...PT.values()], d = Math.hypot(a.x - b.x, a.y - b.y); bigZoom(pinch.z * d / pinch.d / BIGV.z, ((a.x + b.x) / 2 - r.left) * sc, ((a.y + b.y) / 2 - r.top) * sc); return; }
    if (drag){ const dx = (e.clientX - drag.x) * sc, dy = (e.clientY - drag.y) * sc; if (Math.hypot(dx, dy) > 7) drag.moved = true; if (drag.moved){ const k = bigK().k; BIGV.cx = drag.cx - dx / k; BIGV.cz = drag.cz - dy / k; bigClampV(); drawBigMap(); } } });
  const up = e => { if (!PT.has(e.pointerId)) return; PT.delete(e.pointerId); if (drag && !drag.moved && e.type === 'pointerup' && !pinch) bigTap(e); if (PT.size < 2) pinch = null; if (!PT.size) drag = null; };
  bigmap.addEventListener('pointerup', up); bigmap.addEventListener('pointercancel', up);
  bigmap.addEventListener('wheel', e => { e.preventDefault(); const { r, sc } = cs(); bigZoom(e.deltaY < 0 ? 1.25 : .8, (e.clientX - r.left) * sc, (e.clientY - r.top) * sc); }, { passive: false });
  $('bZin').addEventListener('click', () => bigZoom(1.45, bigmap.width / 2, bigmap.height / 2)); $('bZout').addEventListener('click', () => bigZoom(1 / 1.45, bigmap.width / 2, bigmap.height / 2));
  $('bZme').addEventListener('click', () => { bigCenterMe(); drawBigMap(); });
}
