// =================== 작은 업데이트 50가지 ===================
// [1~5] 미나가 가져다주는 차 5종 추가 (헬기 포함)
CARS_MINA.push(['heli', '헬기', 3000], ['pickup', '픽업트럭', 350], ['taxi', '택시', 300], ['police', '경찰차', 2500], ['ambul', '구급차', 900]);
// [6~8] 헬기·보트 색 2종씩, 개 털색 2종
HELI_PAINT.push('#7d3cc8', '#ff7a1a'); BOAT_PAINT.push('#d94f8a', '#f2f2ef'); DOG_C.push(new THREE.Color(0x6b6b6b), new THREE.Color(0xa8662a));
// [9~10] 휴대폰 연락처: 피자 배달(체력), 방탄복 배달
const phoneContactsS0 = phoneContacts;
phoneContacts = function(){
  const P = player;
  return [...phoneContactsS0(),
    ['🍕', '피자 가게', '배달 $60 · 체력 회복', () => { if (P.hp >= 100) return phoneMsg('피자 가게', '배부르신 것 같은데요?'); if (P.money < 60) return phoneMsg('피자 가게', '$60이에요'); P.money -= 60; P.hp = 100; sfx('pick'); phoneMsg('피자 가게', '따끈한 피자 왔습니다! 체력 회복'); closeUI(); updateHUD(true); }],
    ['🦺', '장비상', '방탄복 배달 $600', () => { if (P.armor >= 100) return phoneMsg('장비상', '이미 입고 계시네요'); if (P.money < 600) return phoneMsg('장비상', '$600 준비해 주세요'); P.money -= 600; P.armor = 100; sfx('pick'); phoneMsg('장비상', '방탄복 배달 완료'); closeUI(); updateHUD(true); }],
  ];
};
// [11~16] 휴대폰 앱: 통계, 날씨, 스토리, 점프대 찾기, 빠른 저장 + 홈 화면에 현재 위치·게임 시각
const phoneAppsS0 = phoneApps;
phoneApps = function(){
  const p = nowPos();
  return [...phoneAppsS0(),
    ['📊', '내 기록', () => { PHONE.view = 'stats'; renderPhone(); }],
    ['🌤', '날씨', () => { PHONE.view = 'weather'; renderPhone(); }],
    ['📖', '스토리', () => { PHONE.view = 'story'; renderPhone(); }],
    ['⤴️', '점프대 찾기', () => { const L = RAMPS.filter(R => !STUNT.done.has(R.id)); const R = nearestOf(L.length ? L : RAMPS, p.x, p.z); if (R){ setGps({ x: R.x - R.dx * 30, z: R.z - R.dz * 30 }); phoneMsg('지도', L.length ? '아직 안 뛴 점프대를 표시했어요' : '점프대를 표시했어요'); } closeUI(); }],
    ['💾', '빠른 저장', () => { saveLocal(); phoneMsg('휴대폰', '저장했어요'); closeUI(); }],
  ];
};
const renderPhoneS0 = renderPhone;
renderPhone = function(){
  const v = PHONE.view;
  if (v !== 'stats' && v !== 'weather' && v !== 'story'){ renderPhoneS0();
    if (v === 'home'){ const p = nowPos(), r = regionAt(p.x, p.z), t = document.createElement('p'); t.className = 'pht'; t.textContent = `📍 ${r ? r[0] : '어딘가'} · ${$('clock') ? $('clock').textContent : ''}`; $('phBody').insertBefore(t, $('phBody').children[1] || null); }
    return; }
  const B = $('phBody'); B.innerHTML = '';
  const h = document.createElement('div'); h.className = 'phh'; const b = document.createElement('button'); b.textContent = '‹'; b.className = 'phb'; b.addEventListener('click', () => { PHONE.view = 'home'; renderPhone(); }); const s = document.createElement('b'); h.append(b, s); B.append(h);
  const row = (a, c) => { const r = document.createElement('div'); r.className = 'phd'; const n = document.createElement('b'); n.textContent = a; const t = document.createElement('span'); t.textContent = c; r.append(n, t); B.append(r); };
  if (v === 'stats'){ s.textContent = '내 기록';
    row('스턴트 점프', `${stats.stunts || 0}번 · 최고 ${stats.bestJump || 0}m · 점프대 ${STUNT.done.size}/${RAMPS.length}`); row('은행 털기', `${stats.heists || 0}번 성공`); row('길거리 사건', `${stats.events || 0}번 해결`);
    row('보트', `${((stats.boatDist || 0) / 1000).toFixed(1)}km 달림`); row('낙하산', `${stats.chutes || 0}번 착지`); row('여행', `${VISITED.size}/10 도시 방문`); row('튜닝', `엔진 ${TUNE.eng} · 핸들링 ${TUNE.hand} · 차체 ${TUNE.body} · 니트로 ${TUNE.nitro}`); }
  else if (v === 'weather'){ s.textContent = '날씨'; row('지금', $('clock') ? $('clock').textContent : '-'); row('팁', '비가 오면 길이 미끄러워요. 밤에는 헬기에서 보는 야경이 멋져요.'); }
  else { s.textContent = '스토리';
    if (STORY.done) row('스토리 완료', '열 개의 도시를 모두 지났어요. 튜닝 20% 할인 중!');
    else if (STORY.on) row(`제${STORY.ch + 1}장 · ${SCH[STORY.ch] ? SCH[STORY.ch].title : ''}`, objText ? objText.replace(/<[^>]+>/g, '') : '진행 중');
    else row(`제${STORY.ch + 1}장부터 이어할 수 있어요`, '메인 메뉴의 스토리 모드에서 시작해요'); }
};
// [17~21] 큰 지도에 헬기장·부두·점프대·은행·길거리 사건 표시
const storyMapIconS0 = storyMapIcon;
storyMapIcon = function(icon){
  storyMapIconS0(icon);
  for (const q of HPADS) icon(q.h.x + 5, q.h.z, 'H', '#2e86de', 12);
  for (const q of PIERS) icon(q.x - q.dx * 6, q.z - q.dz * 6, '⚓', '#0f3d5e', 12);
  for (const R of RAMPS) icon(R.x, R.z, '⤴', STUNT.done.has(R.id) ? '#2f9e44' : '#d49a00', 11);
  for (const b of BANKS) icon(b.x, b.z, '$', '#1b6b3a', 12);
  if (EV.cur && ACTG.tgt) icon(ACTG.tgt.x, ACTG.tgt.z, '!', '#d93a2b', 14);
};
// [22~31] 업적 10개
ACH.push(['rich', '부자', '돈 $100,000 모으기'], ['million', '백만장자', '돈 $1,000,000 모으기'], ['tunemax', '튜닝 장인', '튜닝 4종 모두 최고 단계'], ['world', '세계 여행', '10개 도시 모두 방문'],
  ['heist3', '은행털이 3관왕', '은행 털기 3번 성공'], ['hero15', '동네 영웅', '길거리 사건 15번 해결'], ['stunt10', '스턴트 중독', '스턴트 점프 10번'], ['sky200', '구름 위로', '헬기로 고도 200m'],
  ['sea5', '장거리 선장', '보트로 모두 5km 달리기'], ['chute3', '스카이다이버', '낙하산으로 3번 착지']);
const VISITED = new Set();
// [32] 헬기 부드러운 착륙 보조: 땅 가까이에서는 천천히 내려온다
const heliStepS0 = heliStep;
heliStep = function(c, dt, thr, st, lift, driven){ if (driven && lift < 0 && c.hr){ const alt = c.y - heliFloor(c.x, c.z, c.y + .2); if (alt < 6) lift = Math.max(lift, -.28); } return heliStepS0(c, dt, thr, st, lift, driven); };
// [33] 고도계 경고색 (낮은 고도에서 빨리 내려갈 때)
const updateHUDS0 = updateHUD;
updateHUD = function(force){ updateHUDS0(force); const P = player; if (P && P.inCar && P.car.t.fly && P.car.hr){ const a = P.car.y - surfY(P.car.x, P.car.z), warn = a < 12 && P.car.hr.vy < -5; altEl.style.color = warn ? '#ff6b6b' : ''; } };
// [34] 옥상 착륙 보너스 (건물마다 처음 한 번 $150)
const ROOFS = new Set();
// [35~36] 낙하산: 높은 곳에서 뛰면 '스카이다이빙' 배너, 지도 표시 지점 12m 안에 정밀 착지하면 $300
const startSkydiveS0 = startSkydive;
startSkydive = function(){ startSkydiveS0(); const P = player, a = P.pos.y - surfY(P.pos.x, P.pos.z); if (a > 50) showBanner('스카이다이빙', `고도 ${Math.round(a)}m`, 'speed'); };
const landSkydiveS0 = landSkydive;
landSkydive = function(f, vy){ const P = player, open = CHUTE.open, wp = WP;
  landSkydiveS0(f, vy); if (P.dead) return; stats.chutes = (stats.chutes || 0) + 1;
  if (open && wp && Math.hypot(P.pos.x - wp.x, P.pos.z - wp.z) < 12){ P.money += 300; sfx('cash'); showBanner('정밀 착지!', '+$300', 'win'); vib(120); } };
// [37] 은행마다 보상 다르게 (그랜드 +30%, 실버베이 +15%)
const startHeistS0 = startHeist;
startHeist = function(bank){ startHeistS0(bank); if (HEIST.on && HEIST.bank === bank){ const m = [1, 1.3, 1.15][BANKS.indexOf(bank)] || 1; HEIST.cash = Math.round(HEIST.cash * m); HEIST.ms = 0; } };
// [38] 금고 진행 25·50·75% 알림
// [39~40] 길거리 사건 3연속 해결 보너스 $500, 소매치기 잡으면 시민 박수
const evRewardS0 = evReward;
evReward = function(cash, msg){ evRewardS0(cash, msg); EV.streak = (EV.streak || 0) + 1; if (EV.streak % 3 === 0){ player.money += 500; setTimeout(() => showBanner('사건 3연속 해결!', '보너스 +$500', 'win'), 1800); }
  if (msg.includes('소매치기')){ const p = player.pos; popText(p.x + 2, p.y + 2.4, p.z, '최고예요! 👏', '#7cf29a'); } vib(100); };
const evFailS0 = evFail;
evFail = function(msg){ EV.streak = 0; return evFailS0(msg); };
// [41] 스토리를 끝내면 튜닝 20% 할인
const renderTuneS0 = renderTune;
renderTune = function(){ renderTuneS0(); if (STORY.done){ const n = document.querySelector('#shopList .tnote'); if (n) n.textContent += ' · 스토리 완료 보너스 20% 할인 중'; } };
// [42] 로딩 화면 팁 6개 추가
TIPS.push('병원 앞 파란 원에서 엘리베이터를 타면 옥상 헬기장으로 가요.', '헬기에서 높이 뛰어내리면 낙하산을 펼칠 수 있어요.', '부두에 가면 스피드보트를 공짜로 탈 수 있어요.', '휴대폰(B키)으로 미나에게 차를 부탁할 수 있어요.', '정비소 옆 주황 원에서 튜닝을 해요. 튜닝은 어떤 차에도 적용돼요.', '국도 옆 노란 점프대를 빠르게 타면 스턴트 보너스를 받아요.');
// [43] 놀란 개가 짖어요
const scareAroundS0 = scareAround;
scareAround = function(x, z, r){ const before = AN.list.filter(a => a.kind === 'dog' && a.scareT > 0).length; scareAroundS0(x, z, r);
  const d = AN.list.find(a => a.kind === 'dog' && a.scareT > 2.5 && Math.abs(a.x - x) < r && Math.abs(a.z - z) < r); if (d && before === 0) popText(d.x, 1.3, d.z, '멍멍!', '#ffe2a8'); };
// [44~47] 휴대폰 진동: 오늘의 도전 완료, 스턴트 착지, 큰 충돌, 길거리 사건 시작 (휴대폰에서만)
function vib(ms){ try { if (IS_TOUCH && navigator.vibrate) navigator.vibrate(ms); } catch (e){} }
const dailyEventS0 = dailyEvent;
dailyEvent = function(id, v, isMax){ const was = !!DAILY.done[id]; dailyEventS0(id, v, isMax); if (!was && DAILY.done[id]) vib([80, 60, 80]); };
const stuntLandS0 = stuntLand;
stuntLand = function(c, A){ stuntLandS0(c, A); vib(70); };
const carDamageS0 = carDamage;
carDamage = function(c, dmg, src){ if (c && c.driver === 'player' && dmg > 25) vib(50); return carDamageS0(c, dmg, src); };
const startEventS0 = startEvent;
startEvent = function(){ const ok = startEventS0(); if (ok){ sfx('pick'); vib(90); } return ok; };
// [48~50] 처음 가까이 가면 안내: 점프대, 부두 보트, 병원 헬기장
const HINTED = new Set();
function hintOnce(key, msg){ if (HINTED.has(key)) return; HINTED.add(key); notify(msg, 3.5); }
let smallT = 0;
function smallFrame(dt){
  const P = player; if (!started || P.dead) return;
  // 보트 거리, 헬기 고도
  if (P.inCar && P.car.t.boat) stats.boatDist = (stats.boatDist || 0) + Math.abs(P.car.vF) * dt;
  if (HEIST.on && HEIST.stage === 'drill'){ const q = Math.floor(HEIST.t / HEIST.need * 4); if (q > (HEIST.ms || 0) && q < 4){ HEIST.ms = q; notify(`금고 ${q * 25}% 열림 · 조금만 더!`, 2); } }
  smallT -= dt; if (smallT > 0) return; smallT = .5;
  const p = nowPos(), g = gridAt(p.x, p.z, -20);
  if (g) VISITED.add(g.id);
  if (P.money >= 100000) achieve('rich'); if (P.money >= 1000000) achieve('million');
  if (TUNE.eng >= 3 && TUNE.hand >= 3 && TUNE.body >= 3 && TUNE.nitro >= 3) achieve('tunemax');
  if (VISITED.size >= 10) achieve('world'); if ((stats.heists || 0) >= 3) achieve('heist3'); if ((stats.events || 0) >= 15) achieve('hero15');
  if ((stats.stunts || 0) >= 10) achieve('stunt10'); if ((stats.boatDist || 0) >= 5000) achieve('sea5'); if ((stats.chutes || 0) >= 3) achieve('chute3');
  if (P.inCar && P.car.t.fly && P.car.y - surfY(P.car.x, P.car.z) >= 200) achieve('sky200');
  // 옥상 착륙 보너스
  if (P.inCar && P.car.t.fly && P.car.hr && P.car.hr.spool > .7 && !P.car.dead){ const c = P.car, fl = heliFloor(c.x, c.z, c.y + .2);
    if (c.y - fl < .3 && c.y - surfY(c.x, c.z) > 4 && !HPADS.some(q => Math.hypot(q.x - c.x, q.z - c.z) < 10)){ const B = roofBld(c.x, c.z, c.y); if (B && !ROOFS.has(B)){ ROOFS.add(B); P.money += 150; sfx('cash'); popText(c.x, c.y + 4, c.z, '옥상 착륙 +$150', '#7cf2ff'); updateHUD(true); } } }
  // 처음 가까이 가면 안내
  if (P.inCar && !P.car.t.fly && !P.car.t.boat){ for (const R of RAMPS) if (Math.hypot(R.x - p.x, R.z - p.z) < 80){ hintOnce('ramp', '근처에 스턴트 점프대가 있어요 · 속도를 내서 노란 경사로에 올라타요'); break; } }
  if (!P.inCar){ for (const q of PIERS) if (Math.hypot(q.bx - p.x, q.bz - p.z) < 30){ hintOnce('pier', '스피드보트가 있어요 · 보트 옆에서 ' + (IS_TOUCH ? '차 버튼' : 'F') + '으로 타요'); break; }
    for (const q of HPADS) if (Math.hypot(q.h.x + 5 - p.x, q.h.z - p.z) < 22){ hintOnce('pad', '병원 앞 파란 원에서 엘리베이터를 타면 옥상 헬기장으로 가요'); break; } }
}
const updateExtrasS0 = updateExtras;
updateExtras = function(dt){ updateExtrasS0(dt); smallFrame(dt); };
const extrasInitS0 = extrasInit;
extrasInit = function(d){ extrasInitS0(d); if (d && Array.isArray(d.vc)) for (const k of d.vc) VISITED.add(k); if (STORY.done) for (const t of TUNE_DEF) t.p = t.p.map(v => Math.round(v * .8)); };
const extraSnapS0 = extraSnap;
extraSnap = function(){ return { ...extraSnapS0(), vc: [...VISITED] }; };
