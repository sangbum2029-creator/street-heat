// =================== 글로벌 한탕: 한 나라에서 훔치고, 다음 나라 국경을 뚫고, 마지막 나라로 빠져나가는 세 단계. 여섯 편이 이야기를 이룬다 ===================
// how: [훔치기, 넘기, 빠져나가기]. at은 첫 나라에 닿는 현지 시각, say는 단계가 넘어갈 때 오는 전화
const RELAYS = [
  { id: 'sakura', name: '벚꽃 한탕', route: ['jp', 'eg', 'home'], how: ['bank', 'air', 'bank'], at: 10, bonus: 12000, hook: '심사대에서 심박수를 다스리기',
    talk: [['미나', '사쿠라 시 은행은 아침 아홉 시에 열어. 열 시에 닿게 표를 끊었어.'], ['미나', '금고가 열리는 삼십 초만 버텨. 그 돈은 이집트를 거쳐서 와야 해.'], ['미나', '이집트 심사관은 눈썰미가 좋아. 심박수가 떨어질 때까지 기다렸다가 대답해.'], ['나', '심장이 말을 들어야 말이지.']], say: ['', '좋아, 공항으로 가. 심사대에서는 숨부터 고르고.', '빠져나왔네! 이제 우리나라 은행에 넣으면 진짜 네 돈이야.', '첫 탕치고는 솜씨가 좋네. 다음은 밤에 움직이자.'] },
  { id: 'desert', name: '달빛 한탕', route: ['eg', 'ke', 'in'], how: ['museum', 'land', 'bank'], at: 21, bonus: 15000, hook: '밤에만 비싼 박물관 유물',
    talk: [['미나', '이번엔 돈이 아니라 유물이야. 이집트 박물관은 밤에 경비가 둘뿐이거든.'], ['미나', '유리관을 깨면 바로 남쪽으로 달려. 케냐 국경은 땅으로 이어져 있어.'], ['미나', '차단기는 시속 구십이면 부러져. 멈춰서 태연하게 지나가도 되고.'], ['나', '유물은 누가 사는데?'], ['미나', '인도의 은행장님. 아침에 문 여는 시간까지 계산해 뒀어.']], say: ['', '경보가 울렸어! 케냐 국경까지 쉬지 말고 달려.', '국경을 넘었네. 사바나 공항에서 인도행 표를 사.', '은행장님이 진품이라고 좋아하셨어. 가짜였으면 어쩔 뻔했어?'] },
  { id: 'stone', name: '돌길 한탕', route: ['it', 'eu', 'home'], how: ['bank', 'land', 'bank'], at: 10, bonus: 15000, hook: '좁은 골목과 육지 국경',
    talk: [['미나', '이탈리아 은행은 골목이 좁아. 차를 먼저 돌려 놔.'], ['미나', '프랑스 국경을 넘으면 경찰이 바뀌어. 거기서 숨을 돌려.'], ['나', '뉴스 헬기가 뜨면?'], ['미나', '손 흔들어 줘. 시청자가 많을수록 광고비가 나오니까.']], say: ['', '북쪽 국경이야. 돌길에서는 브레이크를 아껴.', '벨몬트 공항에서 우리나라로 와. 은행에서 기다릴게.', '골목에서 뒤집힌 화분값은 내가 물어 줬어.'] },
  { id: 'parade', name: '사열 한탕', get route(){ return ['us', 'mx', rivalsOf('mx')[0] || 'pe']; }, how: ['parade', 'land', 'asylum'], at: 9.5, bonus: 20000, hook: '군복을 입고 오백 명 사이에 숨기',
    talk: [['미나', '미국 연병장 사열대 밑에 군인 월급 금고가 있어.'], ['나', '병사가 오백 명이잖아.'], ['미나', '그러니까 오백한 번째 병사가 되는 거지. 연병장 옆 옷장에서 군복을 입어.'], ['미나', '멕시코로 넘어가면 대사관으로 뛰어. 맞수 나라가 망명을 받아 줄 거야.']], say: ['', '군대가 화났어! 남쪽 국경으로 달려.', '대사관이야. 총을 들고 들어가지는 말고.', '환영금까지 받다니. 외교는 역시 타이밍이야.'] },
  { id: 'samba', name: '삼바 한탕', route: ['br', 'pe', 'uk'], how: ['bank', 'land', 'boss'], at: 10, bonus: 24000, hook: '길목을 막아선 전설과의 대결',
    talk: [['미나', '브라질 은행 금고는 두 겹이야. 축제 음악에 드릴 소리가 묻힐 거야.'], ['미나', '문제는 영국이야. 안개 속에서 전설이 네 돈을 노리고 있대.'], ['나', '이기면 되지.'], ['미나', '차부터 세우고, 연막을 치면 옆으로 돌아. 지도에 왕관이 보일 거야.']], say: ['', '페루 국경까지 산길이야. 바퀴 조심해.', '영국에서 전설이 기다려. 먼저 이겨야 은행에 갈 수 있어.', '전설이 네 이름을 물어보고 갔어.'] },
  { id: 'sun', name: '해를 쫓는 한탕', route: ['jp', 'us', 'eg'], how: ['bank', 'bank', 'bank'], at: 9.05, bonus: 40000, hook: '하루에 은행 두 곳',
    talk: [['미나', '마지막이야. 해가 떠 있는 동안 은행 두 곳을 털어.'], ['나', '하루에 두 나라를?'], ['미나', '일본에서 동쪽으로 날면 날짜선을 넘어서 같은 날 낮이야. 해를 앞질러 가는 거지.'], ['미나', '미국 은행이 여섯 시에 닫기 전에 끝내고, 해의 나라 이집트에 넣어. 그러면 우리 둘 다 은퇴야.']], say: ['', '해가 아직 높아! 바로 미국행 비행기를 타.', '두 탕 성공! 이집트 은행이 열려 있을 때 넣어.', '해보다 빠른 사람은 처음 봤어. 그동안 고마웠어, 정말로.'] },
];
const RL = { i: -1, st: 0, t: 0, best: {}, done: new Set(), first: true };
const relay = () => RELAYS[RL.i], countryOf = k => k === 'home' ? HOMEC : ABROAD.find(A => A.key === k), airOf = k => k === 'home' ? AIRPORTS.find(a => a.home) : (countryOf(k) || {}).apObj;
const borderOf = (a, b) => BORDERS.find(q => (q.a === a && q.b === b) || (q.a === b && q.b === a)), relayHow = () => relay().how[RL.st], relayOpen = i => i === 0 || RL.done.has(RELAYS[i].id) || RL.done.has(RELAYS[i - 1].id);
const siteDoor = (k, ...ks) => { const s = SITES.find(q => q.A.key === k && ks.includes(q.ik || q.fk)); if (!s) return null; const o = DOOR_OF[s.ik || s.fk] || [0, 12]; return { x: s.x + o[0], z: s.z + o[1], n: s.name }; };
const stepName = (R, j) => j === 2 && R.how[2] === 'bank' ? '은행 입금' : STEP_N[R.how[j]], STEP_N = { bank: '금고 털기', museum: '유물 훔치기', parade: '사열대 금고', air: '공항 심사', land: '육지 국경', asylum: '대사관 망명', boss: '전설과 대결' };
function relayStart(i){
  const R = RELAYS[i]; if (!R || STORY.on) return; if (LOOT.amt > 0) return notify('들고 있는 미입금 현금부터 넣고 다시 오세요', 3); if (W.stars > 0) return notify('경찰을 따돌린 뒤에 시작할 수 있어요', 3);
  if (REC.on) recStop(); if (ROOM.cur) cleanupRoom(); if (player.inCar) playerExitCar(false); RL.i = i; RL.st = 0; RL.t = 0; TUT.on = false; const k = R.route[0]; if (R.how[2] === 'boss') delete LGD.beat[R.route[2]]; for (const q of R.route){ const v = (countryOf(q) || {}).vault; if (v) v.cd = 0; }
  storyTalk(R.talk, () => { flightAt(k, R.at); flyTo(airOf(k), nameOf(k), 0); setTimeout(() => getaway(k), 2600); });
}
// 공항 문 앞에 도주용 차를 세워 둔다
function getaway(k){ const a = airOf(k), C = countryOf(k), v = C.vault || C.cities[0] || { x: a.tx - 100, z: a.tz }, tx = v.x ?? v.cx, tz = v.z ?? v.cz, q = { x: a.tx - 13, z: a.tz + 3 }, c = createCar('sports', q.x, q.z, Math.atan2(tx - q.x, tz - q.z), { paint: '#b8301a' }); c.everPlayer = true; c.story = true; setTimeout(() => { c.story = false; }, 60000); return c; }
function relayQuit(msg){ if (RL.i < 0) return; RL.i = -1; if (msg) notify(msg, 3.5); }
function relayGo(st){ RL.st = st; const R = relay(); sfx('mission'); setTimeout(() => { if (relay() === R && RL.st === st) showBanner(`${st + 1}단계: ${stepName(R, st)}`, `${nameOf(R.route[st])}${st === 2 ? ' · 마지막이에요' : ''}`, 'streak'); }, 3600); setTimeout(() => { if (relay() === R && R.say[st]) phoneMsg('미나', R.say[st]); }, 6200); saveLocal(); }
// 사열대 금고: 이 한탕을 하는 동안에만 보인다
function relayVault(k){ const F = FORMS.find(f => f.A.key === k); return F ? { x: F.x - 9, z: F.z - F.rows * F.sp / 2 - 8, n: `${nameOf(k)} 사열대 금고` } : null; }
function buildRelayVault(){ const v = relayVault('us'); if (!v) return; const on = () => RL.i >= 0 && RL.st === 0 && relayHow() === 'parade'; const it = addInter(v.x, v.z, '군인 월급 금고 열기', () => { if (!on()) return; if (!PR.fit){ notify('군복이 아니라서 들켰어요!', 3); addHeat(12, 3); return; } work(3.2, '금고를 여는 중', () => { heatUp('us', 10); lootAdd(Math.round(RR(150, 210)) * 100, 'us', '사열대 금고'); addHeat(12, 3); setTimeout(() => PR.fit && notify('들키기 전에 대열을 빠져나가세요. 군복을 입고 있으면 조금 늦게 알아봐요', 4), 2400); }); }, 0xffd84a, 2.6); it.when = on; it.ring.visible = false; }
function relayTask(){
  const R = relay(); if (!R || STORY.on) return null; const p = nowPos(), here = LOOT.here, st = RL.st, how = R.how[st], want = R.route[st], tag = `<b>${R.name} ${st + 1}/3</b> `, far = q => kmTxt(Math.hypot(q.x - p.x, q.z - p.z)), to = (q, txt) => ({ txt: `${tag}${txt} · ${far(q)}`, x: q.x, z: q.z }), air = txt => { const a = airOf(here); return a ? to({ x: a.tx, z: a.tz }, txt) : { txt: tag + txt }; };
  if (LOOT.bag) return lootTask(); const shut = (w, k) => openAt(w, k) ? '' : ` (${hourTxt(Math.ceil(openIn(w, k) * 2) / 2)} 뒤에 열어요)`;
  if (st === 0 || (st === 1 && how === 'bank')){ if (here !== want) return air(`공항에서 ${nameOf(want)}행 표를 사세요`); if (how === 'museum'){ const m = siteDoor(want, 'museum'); return ROOM.cur ? { txt: `${tag}유리관을 깨고 유물을 챙기세요` } : m && to(m, `${m.n}에 들어가 유물을 훔치세요`); } if (how === 'parade'){ const v = relayVault(want); if (!v) return null; if (!PR.fit){ const F = FORMS.find(f => f.A.key === want); return to({ x: F.x + F.cols * F.sp / 2 + 5, z: F.z - 4 }, '연병장 옆에서 군복을 입으세요'); } return to(v, '대열 사이를 지나 사열대 금고를 여세요'); } const v = countryOf(want).vault; return v ? to(v, `${v.name} 금고를 터세요${shut('bank', want)}`) : null; }
  if (st === 1){ const b = how === 'land' && borderOf(here, want); return b ? to(b, `돈을 들고 ${nameOf(want)} 국경을 뚫으세요`) : air(`돈을 들고 ${nameOf(want)}행 비행기를 타세요`); }
  if (how === 'asylum'){ const e = siteDoor(R.route[1], 'embassy'); if (here !== R.route[1]) return air(`${nameOf(R.route[1])}행 비행기를 타세요`); return e ? to(e, `${e.n}에서 망명을 신청하세요`) : null; }
  if (here !== want) return air(`${nameOf(want)}행 비행기를 타세요`); if (how === 'boss' && lgAlive(want)){ const m = LGD.mk || lgSpot(legendOf(want)); return m ? to(m, `${J(lgName(legendOf(want)), '을')} 이기세요`) : { txt: `${tag}전설을 기다리세요` }; }
  const s = washSpot(p, want); return s ? to(s, `${s.n}에 넣으면 끝나요${W.stars ? '' : shut('bank', want)}`) : { txt: `${tag}경찰을 따돌린 뒤 은행에 넣으세요` };
}
const taskNowRL = taskNow;
taskNow = function(){ return relayTask() || taskNowRL(); };
const lootAddRL = lootAdd;
lootAdd = function(n, key, why){ lootAddRL(n, key, why); const R = relay(); if (R && key === R.route[RL.st] && (RL.st === 0 || (RL.st === 1 && relayHow() === 'bank'))) setTimeout(() => relay() === R && relayGo(RL.st + 1), 700); };
const lootCrossRL = lootCross;
lootCross = function(to){ lootCrossRL(to); const R = relay(); if (R && RL.st === 1 && relayHow() !== 'bank' && to === R.route[1] && LOOT.amt > 0) relayGo(2); };
const lootDropRL = lootDrop;
lootDrop = function(){ lootDropRL(); if (relay() && RL.st > 0 && LOOT.amt < 100 && !LOOT.bag){ RL.st = 0; notify('돈을 모두 잃었어요. 1단계부터 다시 해요', 3.5); } };
const washItemsRL = washItems;
washItems = function(kind){ const R = relay(); if (R && RL.st === 2 && R.how[2] === 'boss' && LOOT.amt > 0 && (LOOT.here || 'home') === R.route[2] && lgAlive(R.route[2])) return [{ name: '은행 앞을 전설이 지키고 있어요', desc: `지도의 왕관을 따라가 ${J(lgName(legendOf(R.route[2])), '을')} 먼저 이기세요`, act: () => {} }]; return washItemsRL(kind); };
const onWashRL = onWash;
onWash = function(from, to, got){ onWashRL(from, to, got); const R = relay(); if (!R) return; if (RL.st === 2 && to === R.route[2]) relayDone(R); else relayQuit('다른 나라에 넣어서 한탕은 여기서 끝났어요. 돈은 그대로 가져요'); };
function relayDone(R){
  const s = Math.round(RL.t), b = RL.best[R.id], rec = !b || s < b, i = RL.i, fresh = !RL.done.has(R.id); if (rec) RL.best[R.id] = s; RL.done.add(R.id); player.money += R.bonus; achieve('relay1'); if (RL.done.size >= 3) achieve('relay3'); if (RL.done.size >= RELAYS.length) achieve('relay6'); RL.i = -1;
  setTimeout(() => showCenter(`${R.name} 성공`, `${Math.floor(s / 60)}분 ${s % 60}초${rec ? ' · 내 최고 기록' : ''} · 보너스 ${won(R.bonus)}`, 'win', 5), 4200); setTimeout(() => phoneMsg('미나', R.say[3]), 9400); if (fresh && RELAYS[i + 1]) setTimeout(() => notify(`다음 한탕이 열렸어요: ${RELAYS[i + 1].name}`, 5), 12500); onRelay(R, s); saveLocal();
}
function onRelay(){ }
ACH.push(['relay1', '첫 글로벌 한탕', '세 나라를 거친 한탕 성공하기'], ['relay3', '전설의 한탕꾼', '한탕 세 편을 성공하기'], ['relay6', '은퇴한 한탕꾼', '한탕 여섯 편을 모두 성공하기']);
function openRelays(){
  const L = uiSheet('svc', '글로벌 한탕', true), o = { from: HEA.k, to: null }, nx = RL.i >= 0 ? RL.i : RELAYS.findIndex(R => !RL.done.has(R.id)); L.className = 'ls wl'; $('shopMoney').textContent = `${RL.done.size}/${RELAYS.length}편 성공`; const F = RELAYS[Math.max(0, nx)]; o.route = F.route; mapTop(L, o, uiEl('h3', '', nx < 0 ? '여섯 편을 모두 끝냈어요' : RL.i >= 0 ? `하는 중: ${F.name}` : `다음 편: ${F.name}`), uiEl('p', '', '한 나라에서 훔치고, 다음 나라 국경을 뚫고, 마지막 나라로 빠져나가요. 시작하면 첫 나라 공항에 알맞은 시각에 닿아요.')); const G = uiEl('div', 'rlg');
  RELAYS.forEach((R, i) => { const b = RL.best[R.id], on = RL.i === i, ok = relayOpen(i), c = uiEl('button', 'rlc' + (on ? ' on' : i === nx ? ' nx' : '')), st = uiEl('ol'); c.append(uiEl('i', '', `${i + 1}편`), uiEl('b', '', R.name), uiEl('p', '', R.hook)); R.route.forEach((k, j) => { const l = uiEl('li', on && j < RL.st ? 'ok' : on && j === RL.st ? 'now' : ''); l.append(uiEl('em', '', nameOf(k)), uiEl('span', '', stepName(R, j))); st.append(l); }); c.append(st, uiEl('u', '', on ? '하는 중' : !ok ? '앞 편을 끝내면 열려요' : b ? `성공 · ${Math.floor(b / 60)}분 ${b % 60}초` : `시작 · 보너스 ${won(R.bonus)}`)); c.disabled = on || !ok; c.addEventListener('pointerenter', () => { o.route = R.route; }); c.addEventListener('click', () => { closeUI(); setTimeout(() => relayStart(i), 80); }); G.append(c); });
  L.append(G); if (RL.i >= 0) L.append(uiRow('그만두기', '미입금 현금은 그대로 남아요', '', false, () => { closeUI(); relayQuit('한탕을 그만뒀어요'); }));
}
const phoneAppsRL = phoneApps;
phoneApps = function(){ return [['추천', '글로벌 한탕', () => { closeUI(); setTimeout(openRelays, 60); }], ...phoneAppsRL()]; };
const updateExtrasRL = updateExtras;
updateExtras = function(dt){ updateExtrasRL(dt); if (RL.i >= 0) RL.t += dt; };
const extrasInitRL = extrasInit;
extrasInit = function(d){ extrasInitRL(d); buildRelayVault(); if (d && d.rl){ if (typeof d.rl.i === 'number' && RELAYS[d.rl.i]){ RL.i = d.rl.i; RL.st = clamp(d.rl.st | 0, 0, 2); RL.t = +d.rl.t || 0; } RL.best = d.rl.b || {}; for (const k of d.rl.d || []) if (RELAYS.some(R => R.id === k)) RL.done.add(k); } };
const extraSnapRL = extraSnap;
extraSnap = function(){ return { ...extraSnapRL(), rl: { i: RL.i, st: RL.st, t: Math.round(RL.t), b: RL.best, d: [...RL.done] } }; };
GUIDE.splice(1, 0, ['글로벌 한탕', '훔치기, 국경 돌파, 탈출 세 단계로 된 이야기 여섯 편이에요. 첫 화면이나 휴대폰의 글로벌 한탕에서 시작해요. 한 편을 끝내면 다음 편이 열리고, 걸린 시간이 기록으로 남아요. 은행이 닫는 시각과 비행 시간을 함께 셈하면서 움직이세요.']);
