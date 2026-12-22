// =================== 업데이트 100가지 (작은 개선 모음) ===================
// [1~15] 탈것 성능 조정
const tuneType = (k, f) => { const t = CAR_T[k]; if (t) for (const p in f) t[p] = Math.round(t[p] * f[p] * 100) / 100; };
tuneType('super', { vmax: 1.06 }); tuneType('sports', { acc: 1.08 }); tuneType('muscle', { acc: 1.1 }); tuneType('bike', { vmax: 1.06 }); tuneType('suv', { hp: 1.2 });
tuneType('pickup', { hp: 1.15 }); tuneType('limo', { hp: 1.25 }); tuneType('taxi', { acc: 1.06 }); tuneType('police', { vmax: 1.05 }); tuneType('bus', { hp: 1.3 });
tuneType('truck', { hp: 1.3 }); tuneType('heli', { vmax: 1.08 }); tuneType('heli', { hp: 1.15 }); tuneType('boat', { vmax: 1.06 }); tuneType('boat', { acc: 1.1 });
// [16~20] 미나 배달 차 5종 더
CARS_MINA.push(['van', '밴', 350], ['bus', '버스', 1500], ['truck', '트럭', 1200], ['swat', '특공 장갑차', 4000], ['sedan', '세단', 200]);
// [21~28] 색: 헬기 3, 보트 3, 개 2
HELI_PAINT.push('#1b2a4a', '#8fd14f', '#f28dbb'); BOAT_PAINT.push('#2b8a9e', '#b5651d', '#5a5a5a'); DOG_C.push(new THREE.Color(0xd8c49a), new THREE.Color(0x4a3426));
// [29~36] 휴대폰: 정비소 찾기, 병원 찾기, 대기 시간 단축 3종, 홈에 수배·오늘 수입, 택시로 정비소 이동, 스토리 목표 표시
const phoneCDM0 = phoneCD;
phoneCD = function(k, s){ if (s) s = ({ mina: 15, cop: 90, ammo: 30 })[k] ?? s; return phoneCDM0(k, s); };
const phoneAppsM0 = phoneApps;
phoneApps = function(){
  const p = nowPos();
  return [...phoneAppsM0(),
    ['🔩', '정비소 찾기', () => { const G = nearestGarage(p.x, p.z); if (G){ setGps(G); phoneMsg('지도', '가까운 정비소를 표시했어요'); } closeUI(); }],
    ['🏥', '병원 찾기', () => { const H = nearestHosp(p.x, p.z); if (H){ setGps(H); phoneMsg('지도', '가까운 병원을 표시했어요'); } closeUI(); }],
    ['🚕', '택시 (정비소까지 $120)', () => { const P = player; if (P.inCar) return phoneMsg('택시', '차에서 내려서 불러 주세요'); if (W.stars) return phoneMsg('택시', '경찰에 쫓기는 손님은 못 태워요'); if (P.money < 120) return phoneMsg('택시', '$120이에요');
      const G = nearestGarage(p.x, p.z); if (!G) return; P.money -= 120; const q = { x: G.x - 6, z: G.z - 5.5 }; collideCircle(q, .4); const f = $('fade'); f.classList.add('on'); closeUI();
      setTimeout(() => { P.pos.set(q.x, groundY(q.x, q.z), q.z); camSm = null; updateChunks(true); setTimeout(() => f.classList.remove('on'), 300); phoneMsg('택시', '정비소 앞에 내려 드렸어요'); }, 450); }],
    ['🎯', '스토리 목표', () => { if (STORY.on && STORY.tgt){ setGps(STORY.tgt); phoneMsg('지도', '스토리 목표를 표시했어요'); } else phoneMsg('휴대폰', '지금은 스토리 목표가 없어요'); closeUI(); }],
  ];
};
const MORE = { earned: 0, lastMoney: null, flashT: 0, milestone: 0, heists: 0, wasStars: 0, chute: false, airT: 0, roofs: 0, tuneSum: 0, newDaily: true };
const renderPhoneM0 = renderPhone;
renderPhone = function(){
  renderPhoneM0(); const v = PHONE.view, B = $('phBody');
  if (v === 'home'){ MORE.newDaily = false; $('bPhone').classList.remove('dot'); const t = document.createElement('p'); t.className = 'pht'; t.textContent = `수배 ${'★'.repeat(W.stars) || '없음'} · 오늘 번 돈 $${Math.round(MORE.earned).toLocaleString()}`; B.insertBefore(t, B.children[2] || null); }
  if (v === 'daily'){ const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const left = Math.max(0, m - n), t = document.createElement('p'); t.className = 'pht'; t.textContent = `새 도전까지 ${Math.floor(left / 3600000)}시간 ${Math.floor(left / 60000) % 60}분`; B.append(t); }
  if (v === 'stats'){ for (const [a, c] of [['운전', `${((stats.driveDist || 0) / 1000).toFixed(1)}km`], ['비행', `${((stats.heliDist || 0) / 1000).toFixed(1)}km`], ['걷기', `${((stats.walkDist || 0) / 1000).toFixed(1)}km`], ['미나 배달', `${stats.minaN || 0}번`]]){ const r = document.createElement('div'); r.className = 'phd'; const x = document.createElement('b'); x.textContent = a; const y = document.createElement('span'); y.textContent = c; r.append(x, y); B.append(r); } }
};
// [37~44] 오늘의 도전 8종 추가
DAILY_POOL.push({ id: 'chute', n: '낙하산으로 2번 착지', goal: 2, r: 1400 }, { id: 'roof', n: '헬기로 옥상에 착륙', goal: 1, r: 1500 }, { id: 'tune', n: '튜닝 1번 하기', goal: 1, r: 800 },
  { id: 'boatride', n: '스피드보트 타기', goal: 1, r: 600 }, { id: 'deer', n: '시골에서 사슴 보기', goal: 1, r: 700 }, { id: 'drive5', n: '차로 5km 달리기', goal: 5000, r: 1000, unit: 'm' },
  { id: 'walk1', n: '걸어서 1km 이동', goal: 1000, r: 800, unit: 'm' }, { id: 'mina', n: '미나에게 차 배달받기', goal: 1, r: 700 });
// [45~69] 업적 25개
ACH.push(['roof5', '옥상 수집가', '서로 다른 옥상 5곳 착륙'], ['tune1', '튜닝 첫걸음', '처음으로 튜닝하기'], ['sea20', '바다의 전설', '보트로 모두 20km'], ['chute10', '낙하산 베테랑', '낙하산 10번 착지'],
  ['stunt25', '스턴트 전문가', '스턴트 점프 25번'], ['heist10', '전설의 금고털이', '은행 털기 10번'], ['hero30', '도시의 수호자', '길거리 사건 30번'], ['rich5', '큰손', '돈 $500,000 모으기'],
  ['daily10', '꾸준함', '오늘의 도전 10개 완료'], ['mina5', '미나의 단골', '미나 배달 5번'], ['dawn', '새벽 드라이브', '새벽 3~5시에 차로 달리기'], ['stormfly', '폭풍 속 비행', '비 오는 날 헬기 비행'],
  ['sky300', '성층권 근처', '헬기로 고도 300m'], ['jump60', '멀리뛰기', '스턴트로 60m 날기'], ['allbank', '세 은행 모두', '세 은행을 모두 털기'], ['drive100', '도로 위의 삶', '차로 모두 100km'],
  ['heli50', '헬기 조종사', '헬기로 모두 50km'], ['walk10', '산책왕', '걸어서 모두 10km'], ['nightfly', '야간 비행', '밤에 헬기 비행'], ['rainboat', '빗속의 항해', '비 오는 날 보트 타기'],
  ['mina10', '미나의 VIP', '미나 배달 10번'], ['deer20', '사슴 친구', '사슴 20마리 보기'], ['dog10', '강아지 좋아', '산책하는 개 10마리 보기'], ['precise3', '정밀 착지 달인', '정밀 착지 3번'], ['roof10', '하늘의 택배', '서로 다른 옥상 10곳 착륙']);
// [70~72] 헬기 조종감: 상승 +15%, 회전 +10%, 후진 +20%
const heliStepM0 = heliStep;
heliStep = function(c, dt, thr, st, lift, driven){ if (driven){ lift *= lift > 0 ? 1.15 : 1; st *= 1.1; if (thr < 0) thr *= 1.2; } return heliStepM0(c, dt, thr, st, lift, driven); };
// [73~74] 은행: 금고 30초로 단축, 보상 +10%
const startHeistM0 = startHeist;
startHeist = function(bank){ startHeistM0(bank); if (HEIST.on && HEIST.bank === bank){ HEIST.need = 30; HEIST.cash = Math.round(HEIST.cash * 1.1); } };
// [75~78] 길거리 사건: 더 자주, 소매치기 +$100, 강도 제압 +$150, 현금 수송차 조금 약하게
const evRewardM0 = evReward;
evReward = function(cash, msg){ if (msg.includes('소매치기')) cash += 100; else if (msg.includes('시민을 구')) cash += 150; evRewardM0(cash, msg); EV.nextT = Math.min(EV.nextT, RR(60, 110)); };
const evFailM0 = evFail;
evFail = function(msg){ evFailM0(msg); EV.nextT = Math.min(EV.nextT, RR(50, 90)); vib(40); };
// [79] 튜닝 가격 10% 인하
for (const t of TUNE_DEF) t.p = t.p.map(v => Math.round(v * .9 / 50) * 50);
// [80~86] 화면: 돈 들어오면 초록·나가면 빨강 반짝, 체력 낮으면 붉은 맥박, 고도계 ▲▼, 착지 흔들림, 헬기 시동 %, 새 도전 알림 점
const lowEl = (() => { const e = document.createElement('div'); e.id = 'lowhp'; document.body.append(e); return e; })();
const updateHUDM0 = updateHUD;
updateHUD = function(force){
  updateHUDM0(force); const P = player; if (!P) return;
  if (MORE.lastMoney === null) MORE.lastMoney = P.money;
  const dm = P.money - MORE.lastMoney; if (dm !== 0){ const m = $('money'); m.classList.remove('up', 'down'); void m.offsetWidth; m.classList.add(dm > 0 ? 'up' : 'down'); if (dm > 0 && started) MORE.earned += dm; MORE.lastMoney = P.money; }
  lowEl.classList.toggle('on', started && !P.dead && P.hp < 28);
  if (P.inCar && P.car.t.fly && P.car.hr){ const c = P.car, a = Math.max(0, Math.round(c.y - surfY(c.x, c.z))), sp = c.hr.spool;
    const s = sp < .7 ? `시동 ${Math.round(sp / .7 * 100)}%` : `고도 ${a}m ${c.hr.vy > 1.5 ? '▲' : c.hr.vy < -1.5 ? '▼' : ''}`; if (altEl.textContent !== s) altEl.textContent = s; }
};
const stuntLandM0 = stuntLand;
stuntLand = function(c, A){ stuntLandM0(c, A); shake = Math.max(shake, .35); };
// [87] 로딩 팁 10개
TIPS.push('휴대폰 택시를 부르면 가까운 정비소 앞까지 바로 가요.', '튜닝샵 가격이 10% 내렸어요.', '헬기 고도계가 빨개지면 너무 빨리 내려가는 거예요.', '새벽 3~5시에 드라이브하면 업적이 있어요.', '비 오는 날 보트를 타 보세요.',
  '은행 금고는 30초만 버티면 열려요.', '길거리 사건을 3번 연속 해결하면 보너스가 있어요.', '옥상마다 처음 착륙하면 $150을 받아요.', '지도에 표시한 곳에 낙하산으로 내리면 정밀 착지 보너스!', '휴대폰 앱 "내 기록"에서 운전·비행 거리를 볼 수 있어요.');
// [88] 시민 대사 12종 추가
const SPEECH2 = ['오늘 날씨 좋네요', '헬기 소리 들었어요?', '은행에 강도가 들었대요!', '저 차 멋지다…', '부두에서 보트 탈 수 있대요', '강아지 귀엽죠?', '요즘 사슴이 자주 나와요', '조심해서 다니세요', '피자 먹고 싶다', '어디서 불꽃놀이 하나?', '와, 방금 차가 날았어!', '골드코스트 가 봤어요?'];
const speechM0 = speech;
speech = function(h){ if (rand() < .3 && h.state !== 'flee'){ const p = h.group.position; popText(p.x, p.y + 2.3, p.z, pick(SPEECH2), '#ffffff'); return; } return speechM0(h); };
// [89~100] 반응과 알림
const minaCarM0 = minaCar;
minaCar = function(type, nm, price){ const n0 = PHONE.delivered; minaCarM0(type, nm, price); if (PHONE.delivered && PHONE.delivered !== n0){ stats.minaN = (stats.minaN || 0) + 1; dailyEvent('mina', 1); } };
const landSkydiveM0 = landSkydive;
landSkydive = function(f, vy){ const P = player, ok = CHUTE.open && WP && Math.hypot(P.pos.x - WP.x, P.pos.z - WP.z) < 12; landSkydiveM0(f, vy); if (!P.dead){ dailyEvent('chute', 1); if (ok) stats.precise = (stats.precise || 0) + 1; } };
const SEEN = { deer: new Set(), dog: new Set() };
let moreT = 0, airFly = 0;
function moreFrame(dt){
  const P = player; if (!started || P.dead) return;
  // 거리 기록 (운전·비행·걷기)
  if (P.inCar){ const sp = Math.abs(P.car.vF) * dt; if (P.car.t.fly){ stats.heliDist = (stats.heliDist || 0) + sp; } else if (!P.car.t.boat){ stats.driveDist = (stats.driveDist || 0) + sp; dailyEvent('drive5', sp); } }
  else { const sp = Math.hypot(P.vx, P.vz) * dt; if (sp < .5){ stats.walkDist = (stats.walkDist || 0) + sp; dailyEvent('walk1', sp); } }
  // [94] 낙하산 펼칠 때 진동
  if (CHUTE.open && !MORE.chute) vib(60); MORE.chute = CHUTE.open;
  // [95] 헬기 착륙 표시
  if (P.inCar && P.car.t.fly && P.car.hr && P.car.hr.spool > .7){ const c = P.car, alt = c.y - heliFloor(c.x, c.z, c.y + .2); if (alt > 3) airFly += dt; else if (alt < .3 && airFly > 3){ airFly = 0; popText(c.x, c.y + 4, c.z, '착륙', '#bfe3ff'); vib(50); } }
  moreT -= dt; if (moreT > 0) return; moreT = .5;
  const p = nowPos(), night = ENV.tod > 21 || ENV.tod < 4.5, rain = (ENV.rain || 0) > .4;
  if (P.inCar && P.car.t.boat){ dailyEvent('boatride', 1, true); if (rain) achieve('rainboat'); }
  if (P.inCar && P.car.t.fly && P.car.y - surfY(P.car.x, P.car.z) > 20){ if (night) achieve('nightfly'); if (rain) achieve('stormfly'); if (P.car.y - surfY(P.car.x, P.car.z) >= 300) achieve('sky300'); }
  if (P.inCar && !P.car.t.fly && !P.car.t.boat && Math.abs(P.car.vF) > 8 && ENV.tod >= 3 && ENV.tod < 5) achieve('dawn');
  // 동물 보기
  for (const a of AN.list){ const d = Math.hypot(a.x - p.x, a.z - p.z); if (d > 35) continue; const S = a.kind === 'deer' ? SEEN.deer : SEEN.dog; if (!S.has(a)){ S.add(a); if (a.kind === 'deer'){ dailyEvent('deer', 1, true); if (SEEN.deer.size === 1) notify('사슴이에요! 가까이 가면 놀라서 도망가요', 2.5); } else if (a.owner && d < 12){ const hp = a.owner.group.position; popText(hp.x, hp.y + 2.3, hp.z, '우리 강아지 귀엽죠?', '#ffe2a8'); } } }
  if (SEEN.deer.size >= 20) achieve('deer20'); if (SEEN.dog.size >= 10) achieve('dog10');
  // 옥상·튜닝 도전과 업적
  if (ROOFS.size > MORE.roofs){ MORE.roofs = ROOFS.size; dailyEvent('roof', 1); } if (ROOFS.size >= 5) achieve('roof5'); if (ROOFS.size >= 10) achieve('roof10');
  const ts = TUNE.eng + TUNE.hand + TUNE.body + TUNE.nitro; if (ts > MORE.tuneSum){ if (MORE.tuneSum || ts) dailyEvent('tune', 1); MORE.tuneSum = ts; } if (ts > 0) achieve('tune1');
  if ((stats.boatDist || 0) >= 20000) achieve('sea20'); if ((stats.chutes || 0) >= 10) achieve('chute10'); if ((stats.stunts || 0) >= 25) achieve('stunt25');
  if ((stats.heists || 0) >= 10) achieve('heist10'); if ((stats.events || 0) >= 30) achieve('hero30'); if (P.money >= 500000) achieve('rich5');
  if ((stats.minaN || 0) >= 5) achieve('mina5'); if ((stats.minaN || 0) >= 10) achieve('mina10'); if ((stats.bestJump || 0) >= 60) achieve('jump60');
  if ((stats.driveDist || 0) >= 100000) achieve('drive100'); if ((stats.heliDist || 0) >= 50000) achieve('heli50'); if ((stats.walkDist || 0) >= 10000) achieve('walk10'); if ((stats.precise || 0) >= 3) achieve('precise3');
  const dn = Object.keys(DAILY.done).length; if (dn > (MORE.dn ?? dn)) stats.dailyN = (stats.dailyN || 0) + dn - MORE.dn; MORE.dn = dn; if ((stats.dailyN || 0) >= 10) achieve('daily10');
  // [91] 은행 털기 성공 진동·축하, 세 은행 모두
  if ((stats.heists || 0) > MORE.heists){ if (MORE.heists || stats.heists === 1){ vib([120, 80, 160]); const b = HEIST.bank; if (b){ stats.banks = stats.banks || []; if (!stats.banks.includes(b.name)) stats.banks.push(b.name); if (stats.banks.length >= 3) achieve('allbank'); } } MORE.heists = stats.heists; }
  // [93] 수배 4단계 이상 경고 진동
  if (W.stars >= 4 && MORE.wasStars < 4) vib([60, 40, 60]); MORE.wasStars = W.stars;
  // [96] 돈 마일스톤 축하
  const ms = Math.floor(P.money / 50000); if (ms > MORE.milestone && MORE.milestone > 0){ showBanner(`$${(ms * 50000).toLocaleString()} 돌파!`, '부자가 되어 가요', 'win'); vib(80); } MORE.milestone = Math.max(MORE.milestone, ms);
  // [78] 현금 수송차를 조금 약하게
  if (EV.cur && EV.cur.kind === 'van' && !EV.cur.soft){ EV.cur.soft = true; const c = EV.cur.c; c.maxHp = 260; c.hp = Math.min(c.hp, 260); }
  // [86] 새 도전이 오면 휴대폰 버튼에 빨간 점
  $('bPhone').classList.toggle('dot', MORE.newDaily && !DAILY.all);
}
const updateExtrasM0 = updateExtras;
updateExtras = function(dt){ updateExtrasM0(dt); try { moreFrame(dt); } catch (e){ if (!MORE.err){ MORE.err = 1; console.warn('moreFrame', e); } } };
const extrasInitM0 = extrasInit;
extrasInit = function(d){ extrasInitM0(d); MORE.heists = stats.heists || 0; MORE.milestone = Math.floor((player ? player.money : 0) / 50000); MORE.tuneSum = TUNE.eng + TUNE.hand + TUNE.body + TUNE.nitro; MORE.roofs = 0; };
// [100] 시작할 때 새 기능 안내
const startGameM0 = startGame;
startGame = function(){ startGameM0(); MORE.lastMoney = player.money; setTimeout(() => notify(`새 기능: 📱 휴대폰(${IS_TOUCH ? '위쪽 버튼' : 'B키'}) · 🚁 병원 옥상 헬기장 · 🚤 부두 보트 · ⤴ 국도 옆 점프대`, 5), 9000); };
