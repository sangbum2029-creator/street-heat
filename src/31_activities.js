// =================== 업데이트 ④⑤⑥⑦ 은행 털기 · 튜닝샵 · 휴대폰 · 오늘의 도전 ===================
const nowPos = () => { const q = herePos(); return { x: q.x, z: q.z }; };
function lowerWanted(){ const s = W.stars - 1; if (s <= 0) clearWanted(); else { W.stars = s; W.heat = STAR_T[s - 1]; W.escT = 0; updateHUD(true); } }

// ---------- ⑦ 오늘의 도전 ----------
const DAILY_POOL = [
  { id: 'steal', n: '차 3대 빼앗기', goal: 3, r: 1000 }, { id: 'drift', n: '드리프트 한 번에 1500점', goal: 1500, max: true, r: 1200 },
  { id: 'stunt', n: '스턴트 점프 2번 성공', goal: 2, r: 1500 }, { id: 'boat', n: '보트로 1km 달리기', goal: 1000, r: 1200, unit: 'm' },
  { id: 'heli', n: '헬기로 3km 날기', goal: 3000, r: 1500, unit: 'm' }, { id: 'mission', n: '미션 2개 완료', goal: 2, r: 1500 },
  { id: 'boom', n: '차 5대 폭파', goal: 5, r: 1000 }, { id: 'heist', n: '은행 털기 성공', goal: 1, r: 3000 },
  { id: 'event', n: '길거리 사건 2번 해결', goal: 2, r: 1500 }, { id: 'city', n: '도시 3곳 방문', goal: 3, r: 1200 },
  { id: 'escape', n: '수배 2번 따돌리기', goal: 2, r: 1200 }, { id: 'speed', n: '시속 180km 넘기기', goal: 1, r: 800 },
  { id: 'kill', n: '갱단원 10명 처치', goal: 10, r: 1000 },
];
const DAILY = { day: '', ids: [], prog: {}, done: {}, all: false, cities: [] };
function todayKey(){ const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
function dailyRoll(){
  const day = todayKey(); if (DAILY.day === day) return;
  let s = 0; for (const ch of day) s = (s * 31 + ch.charCodeAt(0)) >>> 0; const r = mulberry32(s), pool = DAILY_POOL.map(d => d.id), ids = [];
  while (ids.length < 3){ const k = pool.splice(Math.floor(r() * pool.length), 1)[0]; ids.push(k); }
  Object.assign(DAILY, { day, ids, prog: {}, done: {}, all: false, cities: [] }); dailySave();
}
function dailySave(){ try { localStorage.setItem('streetheat.daily', JSON.stringify(DAILY)); } catch (e){} }
function dailyLoad(){ try { const d = JSON.parse(localStorage.getItem('streetheat.daily') || 'null'); if (d && d.day === todayKey() && Array.isArray(d.ids)) Object.assign(DAILY, d); } catch (e){} dailyRoll(); }
function dailyEvent(id, v, isMax){
  if (!DAILY.ids.includes(id) || DAILY.done[id] || !started) return;
  const def = DAILY_POOL.find(d => d.id === id), p = DAILY.prog[id] || 0;
  DAILY.prog[id] = isMax || def.max ? Math.max(p, v) : p + v;
  if (DAILY.prog[id] >= def.goal){ DAILY.done[id] = true; player.money += def.r; sfx('mission'); showBanner('오늘의 도전 완료', `${def.n} · +$${def.r.toLocaleString()}`, 'win');
    if (DAILY.ids.every(k => DAILY.done[k]) && !DAILY.all){ DAILY.all = true; player.money += 2000; setTimeout(() => showBanner('오늘의 도전 모두 완료!', '보너스 +$2,000', 'win'), 2600); achieve('daily'); } updateHUD(true); }
  dailySave();
}
ACH.push(['daily', '성실한 하루', '오늘의 도전 3개 모두 완료'], ['heist', '은행 강도', '은행 털기 성공'], ['event5', '동네 해결사', '길거리 사건 5번 해결']);
const onEventA0 = onEvent;
onEvent = function(ev){ onEventA0(ev); if (ev === 'steal' || ev === 'mission' || ev === 'boom' || ev === 'escape') dailyEvent(ev, 1); };
const endDriftA0 = endDrift;
endDrift = function(){ if (player && player.inCar && UPP.drift > 300) dailyEvent('drift', Math.round(UPP.drift), true); return endDriftA0(); };
const killHumanA0 = killHuman;
killHuman = function(h, src, dir, fling){ const was = h.dead; const r = killHumanA0(h, src, dir, fling); if (!was && h.dead && src === 'player' && (h.kind === 'gang' || h.kind === 'boss')) dailyEvent('kill', 1); return r; };

// ---------- ④ 은행 털기 ----------
const BANKS = [];
const HEIST = { on: false, stage: '', bank: null, t: 0, need: 35, cash: 0, spawnT: 0 };
function buildBanks(){
  const used = [POI.hosp, POI.hosp2, POI.garage, POI.garage2, POI.shop, POI.cops, POI.clothes, ...(POI.hospX || []), ...(POI.copsX || []), ...(POI.garageX || [])].filter(Boolean);
  for (const [g, name] of [[CITIES[0], '하버 시티은행'], [CITIES[5], '그랜드 중앙은행'], [CITIES[8], '실버베이 금융센터']]){
    let best = null, bd = 1e18;
    for (const b of blocks){ if (b.g !== g || (b.type !== 'city' && b.type !== 'tower') || !b.bld[0]) continue; const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      if (used.some(q => Math.hypot(q.x - cx, q.z - cz) < 70)) continue; const d = Math.hypot(cx - g.cx - 40, cz - g.cz - 40); if (d < bd){ bd = d; best = b; } }
    if (!best) continue;
    const s = blockSign(best, name, '#0b3d2e', '#ffe08a'), bank = { name, x: s.x, z: s.z, b: best, g, cd: 0 };
    BANKS.push(bank); addInter(s.x, s.z, () => HEIST.on ? '은행 털기 진행 중' : bank.cd > gameT ? `${name} · 경계 중 (${Math.ceil((bank.cd - gameT) / 60)}분)` : `${name} 금고 털기${bankTag(bank)}`, () => startHeist(bank), 0xffd84a);
  }
}
function startHeist(bank){
  if (HEIST.on) return;
  if (STORY.on) return notify('스토리 모드에서는 은행을 털 수 없어요 · 자유 모드에서 해 보세요', 3);
  if (MS.active) return notify('미션을 끝내고 다시 오세요', 2.2);
  if (bank.cd > gameT) return notify(`경계가 삼엄해요 · ${Math.ceil((bank.cd - gameT) / 60)}분 뒤에 다시 오세요`, 2.5);
  Object.assign(HEIST, { on: true, stage: 'drill', bank, t: 0, need: 30, jam: false, jt: 0, cash: Math.round(16000 + rand() * 9000), spawnT: 6 });
  MS.cool = Math.max(MS.cool, 30); const siren = () => { if (HEIST.bank !== bank || !HEIST.on) return; addHeat(2, 2); for (let i = 0; i < 3; i++){ const h = spawnHuman('cop', bank.x + RR(-9, 9), bank.z + RR(3, 7), { route: false }); setHostile(h); } };
  if (bank.dark > gameT){ HEIST.spawnT = 11; notify('정전이라 경보가 5초 늦게 울려요', 3); setTimeout(siren, 5000); } else siren();
  showCenter('은행 털기', `금고를 여는 동안 버텨라 (${HEIST.need}초)`, 'win', 3); sfx('mission');
}
function heistFrame(dt){
  if (!HEIST.on) return null;
  const P = player, B = HEIST.bank, p = nowPos();
  MS.cool = Math.max(MS.cool, 10);
  if (P.dead){ HEIST.on = false; B.cd = gameT + 120; showCenter('은행 털기 실패', '쓰러졌어요', 'dead', 3); return null; }
  if (HEIST.stage === 'drill'){
    const d = Math.hypot(p.x - B.x, p.z - B.z), here = d < 14 && !P.inCar;
    if (here) HEIST.t += dt;
    HEIST.spawnT -= dt; if (HEIST.spawnT <= 0){ HEIST.spawnT = 9; for (let i = 0; i < 2 + heatX(); i++){ const a = rand() * 6.28, h = spawnHuman('cop', B.x + Math.cos(a) * 30, B.z + Math.sin(a) * 30, { route: false, swat: HEIST.t > 20 }); setHostile(h); } }
    if (HEIST.t >= HEIST.need){ HEIST.on = false; HEIST.last = B; B.tagged = false; B.cd = gameT + 480; addHeat(10, 4); stats.heists = (stats.heists || 0) + 1; achieve('heist'); dailyEvent('heist', 1); lootAdd(HEIST.cash, B.key || 'home', `${B.name} 금고`); saveLocal(); return null; }
    STORY.tgt = null;
    return { txt: `<b>은행 털기</b> 금고 여는 중 ${Math.floor(HEIST.t / HEIST.need * 100)}%` + (here ? ' · 버티세요!' : ` · 금고 앞으로 돌아가요 (${Math.round(d)}m)`), x: B.x, z: B.z };
  }
  HEIST.on = false; return null;
}

// ---------- ⑤ 튜닝샵 ----------
const TUNE = { eng: 0, hand: 0, body: 0, nitro: 0 };
const TUNE_DEF = [
  { k: 'eng', n: '엔진', d: '최고 속도 +8% · 가속 +12% (단계마다)', p: [1500, 3500, 7000] },
  { k: 'hand', n: '핸들링', d: '덜 미끄러지고 더 잘 멈춰요', p: [1200, 3000, 6000] },
  { k: 'body', n: '차체 보강', d: '부딪히거나 총에 맞을 때 피해 -18%', p: [1500, 3500, 7000] },
  { k: 'nitro', n: '니트로', d: '더 빨리 차고 더 오래 가요', p: [1000, 2500, 5000] },
];
function renderTune(){
  const P = player; $('shopTitle').textContent = '튜닝샵'; $('shopMoney').textContent = uiMoney();
  const L = $('shopList'); L.innerHTML = '';
  const note = document.createElement('p'); note.className = 'tnote'; note.textContent = '튜닝은 어떤 차를 타도 적용돼요 (헬기·보트 제외 · 저장돼요)'; L.append(note);
  for (const it of TUNE_DEF){
    const lv = TUNE[it.k], max = lv >= 3, price = max ? 0 : it.p[lv];
    const b = document.createElement('button'), left = document.createElement('div'), nm = document.createElement('b'), ds = document.createElement('span'), pr = document.createElement('em');
    nm.textContent = `${it.n}  ${'●'.repeat(lv)}${'○'.repeat(3 - lv)}`; ds.textContent = it.d; pr.textContent = max ? '최고 단계' : '$' + price.toLocaleString(); left.append(nm, ds); b.append(left, pr);
    b.disabled = max || P.money < price;
    b.addEventListener('click', () => { if (TUNE[it.k] >= 3 || P.money < price) return; P.money -= price; TUNE[it.k]++; sfx('cash'); notify(`${it.n} ${TUNE[it.k]}단계 튜닝 완료`, 2); renderTune(); updateHUD(true); saveLocal(); });
    L.append(b);
  }
}
const _tuneT = new Map();
function tunedT(c){ const base = CAR_T[c.type]; let t = _tuneT.get(c.type); const sig = TUNE.eng;
  if (!t || t._sig !== sig){ t = { ...base, vmax: base.vmax * (1 + .08 * TUNE.eng), acc: base.acc * (1 + .12 * TUNE.eng), _sig: sig }; _tuneT.set(c.type, t); } return t; }
const updatePlayerCarA0 = updatePlayerCar;
updatePlayerCar = function(dt){
  const P = player, c = P.car;
  if (c.t.fly || c.t.boat || c.air){ updatePlayerCarA0(dt); return; }
  const nit0 = P.nitro;
  c.t = tunedT(c); updatePlayerCarA0(dt); if (P.car === c) c.t = CAR_T[c.type]; else c.t = CAR_T[c.type];
  if (TUNE.hand && P.car === c && !c.dead){ const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); let vF = c.vx * fx + c.vz * fz, vR = -c.vx * fz + c.vz * fx;
    const hb = keys.Space || inp.brake; if (!hb) vR *= Math.exp(-TUNE.hand * 1.3 * dt); const mv = moveInput(); if (mv.y < -.1 && vF > 1) vF = Math.max(0, vF - TUNE.hand * 4 * dt);
    c.vx = fx * vF - fz * vR; c.vz = fz * vF + fx * vR; }
  if (TUNE.nitro){ const used = nit0 - P.nitro; if (used > 0) P.nitro = Math.min(1, P.nitro + used * .14 * TUNE.nitro); else P.nitro = Math.min(1, P.nitro + dt * .035 * TUNE.nitro); }
};
const carDamageA0 = carDamage;
carDamage = function(c, dmg, src){ if (c && c.driver === 'player' && TUNE.body && !c.t.fly && !c.t.boat) dmg *= 1 - .18 * TUNE.body; return carDamageA0(c, dmg, src); };
function nearGarage(r = 40){ const p = nowPos(), G = nearestGarage(p.x, p.z); return G && Math.hypot(G.x - p.x, G.z - p.z) < r ? G : null; }

// ---------- ⑥ 휴대폰 ----------
const PHONE = { view: 'home', cd: {} };
const CARS_MINA = [['sports', '스포츠카', 400], ['muscle', '머슬카', 500], ['super', '슈퍼카', 1200], ['bike', '오토바이', 250], ['suv', 'SUV', 300], ['limo', '리무진', 800]];
function phoneCD(k, s){ const t = PHONE.cd[k] || 0; if (t > gameT) return Math.ceil(t - gameT); if (s) PHONE.cd[k] = gameT + s; return 0; }
function phoneMsg(who, txt){ notify(`${who}: ${txt}`, 3.2); }
function phoneApps(){
  const P = player, p = nowPos();
  return [
    ['할 일', '연락처', () => { PHONE.view = 'contacts'; renderPhone(); }],
    ['할 일', '오늘의 도전', () => { PHONE.view = 'daily'; renderPhone(); }],
    ['할 일', nearGarage() ? '튜닝샵' : '튜닝샵 (정비소 근처)', () => { if (!nearGarage()) return phoneMsg('정비소', '가게로 직접 오세요! 지도에 표시했어요'), setGps(nearestGarage(p.x, p.z)), closeUI(); closeUI(); openUI('tune'); }],
    ['가기', '은행', () => { const b = nearestOf(BANKS, p.x, p.z); if (b){ setGps(b); phoneMsg('지도', `${J(b.name, '을')} 표시했어요`); } closeUI(); }],
    ['가기', '헬기장', () => { const h = nearestOf(HPADS.map(q => ({ x: q.h.x + 5, z: q.h.z })), p.x, p.z); if (h){ setGps(h); phoneMsg('지도', '가까운 병원 옥상 헬기장을 표시했어요'); } closeUI(); }],
    ['가기', '부두', () => { const q = nearestOf(PIERS.map(r => ({ x: r.x - r.dx * 6, z: r.z - r.dz * 6 })), p.x, p.z); if (q){ setGps(q); phoneMsg('지도', '가까운 부두를 표시했어요'); } closeUI(); }],
    ['할 일', '지도', () => { closeUI(); openUI('map'); }],
  ];
}
function setGps(q){ WP = { x: q.x, z: q.z }; }
function phoneContacts(){
  const P = player;
  return [
    ['미나', '차 가져다주기', () => { PHONE.view = 'mina'; renderPhone(); }],
    ['정비사 오 씨', '출장 수리 $300', () => {
      const p = nowPos(); let c = P.inCar ? P.car : null; if (!c){ let bd = 15; for (const q of cars){ if (q.dead || q.remote || !q.everPlayer) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd){ bd = d; c = q; } } }
      if (!c) return phoneMsg('정비사', '고칠 차가 근처에 없는데요?'); if (c.hp >= c.maxHp) return phoneMsg('정비사', '멀쩡한데요!'); if (P.money < 300) return phoneMsg('정비사', '$300은 있어야 해요');
      P.money -= 300; c.hp = c.maxHp; c.fireT = -1; sfx('mission'); phoneMsg('정비사', '뚝딱! 새 차처럼 고쳐놨어요'); closeUI(); updateHUD(true); }],
    ['강 형사', '수배 한 단계 낮추기', () => {
      if (W.stars === 0) return phoneMsg('강 형사', '지금은 아무도 자네를 안 쫓네'); const price = 600 * W.stars, w = phoneCD('cop');
      if (w) return phoneMsg('강 형사', `너무 자주 연락하면 곤란해. ${w}초 뒤에`); if (P.money < price) return phoneMsg('강 형사', `$${price.toLocaleString()}는 있어야 손을 써 주지`);
      P.money -= price; phoneCD('cop', 120); lowerWanted(); phoneMsg('강 형사', '무전을 좀 돌려놨네. 조심하게'); closeUI(); }],
    ['무기상 장 씨', '탄약 보급 $350', () => {
      if (P.money < 350) return phoneMsg('무기상', '$350 가져와'); const w = phoneCD('ammo'); if (w) return phoneMsg('무기상', `배달 중이야. ${w}초만 기다려`);
      P.money -= 350; phoneCD('ammo', 45); for (const k in P.weapons){ const W0 = WEAPONS[k]; if (W0 && !W0.melee && W0.clip) P.weapons[k].ammo += W0.clip * 2; } P.grenades = Math.min(9, P.grenades + 2); sfx('reload'); phoneMsg('무기상', '탄약 넉넉히 넣어 뒀어'); closeUI(); updateHUD(true); }],
  ];
}
function phoneHead(t){ const h = uiEl('div', 'phh'), b = uiEl('button', 'phb', '뒤로'); b.addEventListener('click', () => { PHONE.view = 'home'; renderPhone(); }); h.append(b, uiEl('b', '', t)); return h; }
// 첫 화면: 왼쪽은 지금 할 일, 오른쪽은 갈 곳과 수첩
const PHONE_SIDE = { '오늘의 도전': () => `${DAILY.ids.filter(k => DAILY.done[k]).length}/3`, '스토리': () => STORY.done ? '완료' : `제${STORY.ch + 1}장`, '연락처': () => `${phoneContacts().length}명`, '여권': () => `${VISITED_AB.size}/${ABROAD.length}개 나라` };
function phoneHome(B){
  const p = nowPos(), r = regionAt(p.x, p.z), L = phoneApps(), of = g => L.filter(a => a[0] === g), left = uiEl('div', 'phg'), right = uiEl('div', 'phg');
  const row = ([, nm, fn]) => { const b = uiEl('button', 'pha', nm); if (PHONE_SIDE[nm]) b.append(uiEl('span', '', PHONE_SIDE[nm]())); b.addEventListener('click', fn); return b; };
  left.append(uiEl('p', 'phn', r ? r[0] : '길 위'), uiEl('p', 'phi', `${$('clock').textContent} · $${player.money.toLocaleString()}${W.stars ? ` · 수배 ${W.stars}단계` : ''}`));
  for (const [, nm, fn] of of('추천')){ const b = uiEl('button', 'phr'); b.append(uiEl('b', '', nm), uiEl('span', '', nm === '실시간 대전' ? '바다 위에서 4분 동안 겨뤄요' : nm === '글로벌 한탕' ? (RL.i >= 0 ? `${RELAYS[RL.i].name} ${RL.st + 1}/3` : '훔치고, 국경을 넘고, 은행에 넣어요') : nm === '세계의 열기' ? `지금 가장 뜨거운 곳은 ${nameOf(HEA.hot || 'home')}, 보상 ${heatMul(HEA.hot || 'home').toFixed(1)}배` : '그 나라 말로 물으면 AI가 무엇을 추천하는지 맞혀요')); b.addEventListener('click', fn); left.append(b); }
  const rank = ['겨울 여권', '오늘의 도전', '스토리', '연락처', '지도'], play = of('놀기'); left.append(uiEl('h3', '', '할 일'), ...of('할 일').sort((a, b) => (rank.indexOf(a[1]) + 9) % 9 - (rank.indexOf(b[1]) + 9) % 9).map(row));
  const q = uiEl('div', 'phq'); for (const [, nm, fn] of of('가기')){ const b = uiEl('button', '', nm); b.addEventListener('click', fn); q.append(b); }
  if (play.length){ const g = uiEl('div', 'phq'); for (const [, nm, fn] of play){ const b = uiEl('button', '', nm); b.addEventListener('click', fn); g.append(b); } right.append(uiEl('h3', '', '겨울 놀이'), g); }
  right.append(uiEl('h3', '', '가까운 곳 찾기'), q, uiEl('h3', '', '수첩'), ...of('수첩').map(row)); B.append(left, right);
}
function renderPhone(){
  const B = $('phBody'); B.innerHTML = ''; const P = player;
  const d = new Date(); $('phTime').textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const head = t => B.append(phoneHead(t));
  B.className = PHONE.view === 'home' ? 'home' : '';
  if (PHONE.view === 'home'){ phoneHome(B);
  } else if (PHONE.view === 'contacts'){
    head('연락처');
    for (const [nm, sub, fn] of phoneContacts()){ const b = document.createElement('button'); b.className = 'phc'; const i = document.createElement('i'); i.textContent = nm.replace(/^(정비사|무기상|강|Mechanic|Arms dealer|Det\.) /, '')[0]; const t = document.createElement('div'); const n = document.createElement('b'); n.textContent = nm; const s = document.createElement('span'); s.textContent = sub; t.append(n, s); b.append(i, t); b.addEventListener('click', fn); B.append(b); }
  } else if (PHONE.view === 'mina'){
    head('미나에게 부탁할 차');
    for (const [type, nm, price] of CARS_MINA){ const b = document.createElement('button'); b.className = 'phc'; const t = document.createElement('div'); const n = document.createElement('b'); n.textContent = nm; const s = document.createElement('span'); s.textContent = '$' + price.toLocaleString(); t.append(n, s); b.append(t); b.disabled = P.money < price;
      b.addEventListener('click', () => minaCar(type, nm, price)); B.append(b); }
  } else if (PHONE.view === 'daily'){
    head('오늘의 도전');
    for (const id of DAILY.ids){ const def = DAILY_POOL.find(d => d.id === id), v = Math.min(def.goal, Math.floor(DAILY.prog[id] || 0)), done = DAILY.done[id];
      const r = document.createElement('div'); r.className = 'phd' + (done ? ' ok' : ''); const n = document.createElement('b'); n.textContent = (done ? '✓ ' : '') + def.n; const s = document.createElement('span'); s.textContent = `${v.toLocaleString()}/${def.goal.toLocaleString()}${def.unit || ''} · 보상 $${def.r.toLocaleString()}`;
      const bar = document.createElement('i'); bar.style.setProperty('--p', (v / def.goal * 100) + '%'); r.append(n, s, bar); B.append(r); }
    const t = document.createElement('p'); t.className = 'pht'; t.textContent = '3개 모두 끝내면 보너스 $2,000 · 자정에 새 도전'; B.append(t);
  }
}
function minaCar(type, nm, price){
  const P = player, p = nowPos(); if (P.money < price) return; const w = phoneCD('mina'); if (w) return phoneMsg('미나', `방금 갖다줬잖아! ${w}초만`);
  const s = randomRoadSpot(18, 70, p.x, p.z, true) || randomRoadSpot(10, 140, p.x, p.z, true);
  if (!s) return phoneMsg('미나', '거기는 차가 못 들어가! 길 근처로 가 줘');
  P.money -= price; phoneCD('mina', 30); const c = createCar(type, s.x, s.z, s.yaw); c.everPlayer = true; setGps(c); PHONE.delivered = c;
  phoneMsg('미나', `${nm} 근처 길가에 세워뒀어! 지도에 표시할게`); sfx('cash'); closeUI(); updateHUD(true);
}
const openUIA0 = openUI;
openUI = function(kind){
  if (kind !== 'tune' && kind !== 'phone') return openUIA0(kind);
  uiOpen = kind; paused = true; inp.fire = inp.aim = false; for (const k in keys) keys[k] = false;
  if (document.pointerLockElement) document.exitPointerLock?.();
  if (kind === 'tune'){ $('shop').classList.remove('hidden'); renderTune(); } else { PHONE.view = 'home'; $('phone').classList.remove('hidden'); renderPhone(); }
};
const closeUIA0 = closeUI;
closeUI = function(){ $('phone').classList.add('hidden'); return closeUIA0(); };
$('phX').addEventListener('click', () => closeUI());
$('phone').addEventListener('click', e => { if (e.target.id === 'phone') closeUI(); });
const openPhone = () => { if (started && !paused && !player.dead && !uiOpen) openUI('phone'); };
$('bPhone').addEventListener('click', openPhone);
$('bPhone').addEventListener('touchstart', e => { e.preventDefault(); openPhone(); }, { passive: false });
addEventListener('keydown', e => { if (e.code === 'KeyB' && !(e.target && e.target.tagName === 'INPUT')) openPhone(); });

// ---------- 묶음: 목표 표시·매 프레임 ----------
let actT = 0;
function actFrame(dt){
  const P = player; actT -= dt;
  if (actT <= 0 && started){ actT = 1;
    const p = nowPos(), g = gridAt(p.x, p.z, -20);
    if (g && !DAILY.cities.includes(g.id)){ DAILY.cities.push(g.id); dailyEvent('city', 1); }
    if (P.inCar && Math.abs(P.car.vF) * 3.6 > 180 && !P.car.t.fly) dailyEvent('speed', 1, true);
    if (todayKey() !== DAILY.day){ dailyRoll(); notify('새로운 오늘의 도전이 도착했어요 (휴대폰)', 3); }
  }
  return heistFrame(dt);
}
const updateMissionA0 = updateMission;
updateMission = function(dt){
  updateMissionA0(dt);
  const o = actFrame(dt) || (typeof eventFrame === 'function' ? eventFrame(dt) : null);
  if (o){ objText = o.txt; if (o.x !== undefined){ ACTG.tgt = { x: o.x, z: o.z }; marker.visible = !o.garage; if (!o.garage){ marker.position.set(o.x, groundY(o.x, o.z), o.z); const ar = marker.getObjectByName('arrow'); if (ar){ ar.position.y = 2.8 + Math.sin(performance.now() * .004) * .3; ar.rotation.y += dt * 2; } } } else ACTG.tgt = null; }
  else if (ACTG.tgt){ ACTG.tgt = null; if (!MS.active && !(STORY.on && STORY.tgt)) marker.visible = false; }
};
const ACTG = { tgt: null };
const gpsTargetA0 = gpsTarget;
gpsTarget = function(){ if (ACTG.tgt && !(TX.active && TX.tx !== undefined)) return ACTG.tgt; return gpsTargetA0(); };
const extrasInitA0 = extrasInit;
extrasInit = function(d){
  extrasInitA0(d); buildBanks(); dailyLoad();
  for (const G of [POI.garage, POI.garage2, ...(POI.garageX || [])]) if (G) addInter(G.x - 6, G.z - 5.5, '튜닝샵 들어가기', () => openUI('tune'), 0xff8a3c);
  if (d && d.tune) for (const k in TUNE) if (typeof d.tune[k] === 'number') TUNE[k] = clamp(d.tune[k] | 0, 0, 3);
};
const extraSnapA0 = extraSnap;
extraSnap = function(){ return { ...extraSnapA0(), tune: { ...TUNE } }; };
const startGameA0 = startGame;
startGame = function(){ startGameA0(); setTimeout(() => { if (DAILY.ids.length && !DAILY.all) notify('오늘의 도전 3개가 휴대폰에 도착했어요 (' + (IS_TOUCH ? '휴대폰 버튼' : 'B키') + ')', 4); }, 5200); };
