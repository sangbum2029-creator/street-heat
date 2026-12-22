// =================== 글로벌 한탕: 한 나라에서 훔치고, 다음 나라 국경을 뚫고, 마지막 나라에서 내 돈으로 만드는 세 단계 ===================
const RELAYS = [
  { id: 'sakura', name: '벚꽃 한탕', route: ['jp', 'eg', 'home'], bonus: 12000, talk: [['미나', '사쿠라 시 은행 금고, 삼십 초면 열려. 공항 앞에 차 세워 뒀어.'], ['미나', '돈은 이집트를 거쳐서 가져와. 공항 심사가 문제인데, 뇌물이든 총이든 네가 골라.'], ['미나', '마지막은 우리나라 은행이야. 거기 넣어야 진짜 네 돈이 돼.']] },
  { id: 'desert', name: '사막 한탕', route: ['eg', 'ke', 'jp'], bonus: 15000, talk: [['미나', '이번엔 이집트야. 해 질 때 금고 경비가 바뀌어.'], ['미나', '케냐까지는 땅으로 이어져 있어. 차단기는 시속 90km면 부러져.'], ['미나', '케냐에서 비행기를 타고 일본 은행에 넣어.']] },
  { id: 'stone', name: '돌길 한탕', route: ['it', 'eu', 'home'], bonus: 15000, talk: [['미나', '이탈리아 은행은 골목이 좁아. 차를 먼저 돌려 놔.'], ['미나', '프랑스 국경을 넘으면 경찰이 바뀌어. 거기서 숨을 돌려.'], ['미나', '벨몬트 공항에서 집으로 와. 은행에서 기다릴게.']] },
];
const RL = { i: -1, st: 0, t: 0, best: {}, done: new Set(), first: true };
const relay = () => RELAYS[RL.i], countryOf = k => k === 'home' ? HOMEC : ABROAD.find(A => A.key === k), airOf = k => k === 'home' ? AIRPORTS.find(a => a.home) : countryOf(k).apObj;
const borderOf = (a, b) => BORDERS.find(q => (q.a === a && q.b === b) || (q.a === b && q.b === a));
function relayStart(i){
  const R = RELAYS[i]; if (!R || STORY.on) return; if (LOOT.amt > 0) return notify('들고 있는 미입금 현금부터 넣고 다시 오세요', 3); if (W.stars > 0) return notify('경찰을 따돌린 뒤에 시작할 수 있어요', 3);
  if (REC.on) recStop(); if (ROOM.cur) cleanupRoom(); if (player.inCar) playerExitCar(false); RL.i = i; RL.st = 0; RL.t = 0; TUT.on = false; const k = R.route[0];
  storyTalk(R.talk, () => { flyTo(airOf(k), nameOf(k), 0); setTimeout(() => getaway(k), 2600); });
}
// 공항 문 앞에 도주용 차를 세워 둔다
function getaway(k){ const a = airOf(k), C = countryOf(k), v = C.vault || C.cities[0] || { x: a.tx - 100, z: a.tz }, tx = v.x ?? v.cx, tz = v.z ?? v.cz, q = { x: a.tx - 13, z: a.tz + 3 }, c = createCar('sports', q.x, q.z, Math.atan2(tx - q.x, tz - q.z), { paint: '#b8301a' }); c.everPlayer = true; c.story = true; setTimeout(() => { c.story = false; }, 60000); return c; }
function relayQuit(msg){ if (RL.i < 0) return; RL.i = -1; if (msg) notify(msg, 3.5); }
function relayTask(){
  const R = relay(); if (!R || STORY.on) return null; const p = nowPos(), here = LOOT.here, want = R.route[RL.st], tag = `<b>${R.name} ${RL.st + 1}/3</b> `, air = (to, txt) => { const a = airOf(here); return { txt: `${tag}${txt} · ${kmTxt(Math.hypot(a.tx - p.x, a.tz - p.z))}`, x: a.tx, z: a.tz }; };
  if (LOOT.bag) return lootTask();
  if (RL.st === 0){ if (here !== want) return air(want, `공항에서 ${nameOf(want)}행 표를 사세요`); const v = countryOf(want).vault; if (!v) return null; return { txt: `${tag}${v.name} 금고를 터세요 · ${kmTxt(Math.hypot(v.x - p.x, v.z - p.z))}`, x: v.x, z: v.z }; }
  if (RL.st === 1){ const b = borderOf(here, want); if (b) return { txt: `${tag}돈을 들고 ${nameOf(want)} 국경을 뚫으세요 · ${kmTxt(Math.hypot(b.x - p.x, b.z - p.z))}`, x: b.x, z: b.z }; return air(want, `돈을 들고 ${nameOf(want)}행 비행기를 타세요`); }
  if (here !== want) return air(want, `${nameOf(want)}행 비행기를 타세요`); const s = washSpot(p, want); return s ? { txt: `${tag}${s.n}에 넣으면 끝나요 · ${kmTxt(Math.hypot(s.x - p.x, s.z - p.z))}`, x: s.x, z: s.z } : { txt: `${tag}경찰을 따돌린 뒤 은행에 넣으세요` };
}
const taskNowRL = taskNow;
taskNow = function(){ return relayTask() || taskNowRL(); };
const lootAddRL = lootAdd;
lootAdd = function(n, key, why){ lootAddRL(n, key, why); const R = relay(); if (R && RL.st === 0 && key === R.route[0]){ RL.st = 1; setTimeout(() => showBanner('2단계: 국경 돌파', `${J(nameOf(R.route[1]), '으로')} 가져가세요`, 'streak'), 4200); } };
const lootCrossRL = lootCross;
lootCross = function(to){ lootCrossRL(to); const R = relay(); if (R && RL.st === 1 && to === R.route[1] && LOOT.amt > 0){ RL.st = 2; sfx('mission'); setTimeout(() => showBanner('3단계: 탈출', `${nameOf(R.route[2])} 은행까지 가져가면 끝나요`, 'streak'), 3200); } };
const lootDropRL = lootDrop;
lootDrop = function(){ lootDropRL(); if (relay() && RL.st > 0 && LOOT.amt < 100 && !LOOT.bag){ RL.st = 0; notify('돈을 모두 잃었어요. 1단계부터 다시 해요', 3.5); } };
const onWashRL = onWash;
onWash = function(from, to, got){ onWashRL(from, to, got); const R = relay(); if (!R) return; if (RL.st === 2 && to === R.route[2]){ const s = Math.round(RL.t), b = RL.best[R.id], rec = !b || s < b; if (rec) RL.best[R.id] = s; RL.done.add(R.id); player.money += R.bonus; achieve('relay1'); if (RL.done.size >= RELAYS.length) achieve('relay3'); RL.i = -1; setTimeout(() => showCenter(`${R.name} 성공`, `${Math.floor(s / 60)}분 ${s % 60}초${rec ? ' · 내 최고 기록' : ''} · 보너스 ${won(R.bonus)}`, 'win', 5), 4200); onRelay(R, s); saveLocal(); } else relayQuit('다른 나라에 넣어서 한탕은 여기서 끝났어요. 돈은 그대로 가져요'); };
function onRelay(){ }
ACH.push(['relay1', '첫 글로벌 한탕', '세 나라를 거친 한탕 성공하기'], ['relay3', '전설의 한탕꾼', '한탕 세 개를 모두 성공하기']);
function openRelays(){
  const L = uiSheet('svc', '글로벌 한탕'); L.append(uiEl('p', '', '한 나라에서 훔치고, 다음 나라 국경을 넘고, 마지막 나라 은행에 넣어요. 시작하면 첫 나라 공항으로 바로 가요.'));
  RELAYS.forEach((R, i) => { const b = RL.best[R.id]; L.append(uiRow(R.name, `${R.route.map(nameOf).join(' → ')} · 보너스 ${won(R.bonus)}`, RL.i === i ? '하는 중' : b ? `${Math.floor(b / 60)}분 ${b % 60}초` : '시작', RL.i === i, () => { closeUI(); setTimeout(() => relayStart(i), 80); })); });
  if (RL.i >= 0) L.append(uiRow('그만두기', '미입금 현금은 그대로 남아요', '', false, () => { closeUI(); relayQuit('한탕을 그만뒀어요'); }));
}
const phoneAppsRL = phoneApps;
phoneApps = function(){ return [['추천', '글로벌 한탕', () => { closeUI(); setTimeout(openRelays, 60); }], ...phoneAppsRL()]; };
const updateExtrasRL = updateExtras;
updateExtras = function(dt){ updateExtrasRL(dt); if (RL.i >= 0) RL.t += dt; };
const extrasInitRL = extrasInit;
extrasInit = function(d){ extrasInitRL(d); if (d && d.rl){ if (typeof d.rl.i === 'number' && RELAYS[d.rl.i]){ RL.i = d.rl.i; RL.st = clamp(d.rl.st | 0, 0, 2); RL.t = +d.rl.t || 0; } RL.best = d.rl.b || {}; for (const k of d.rl.d || []) RL.done.add(k); } };
const extraSnapRL = extraSnap;
extraSnap = function(){ return { ...extraSnapRL(), rl: { i: RL.i, st: RL.st, t: Math.round(RL.t), b: RL.best, d: [...RL.done] } }; };
GUIDE.splice(1, 0, ['글로벌 한탕', '훔치기, 국경 돌파, 탈출 세 단계예요. 휴대폰의 글로벌 한탕에서 골라 시작해요. 끝까지 해내면 보너스를 받고, 걸린 시간이 기록으로 남아요.']);
