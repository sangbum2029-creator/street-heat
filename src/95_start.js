// =================== 첫 화면과 첫 5초: 고를 것만 남기고, 시작하자마자 눈앞으로 추격전이 지나간다 ===================
// ---------- 첫 화면: 한탕이 맨 앞, 지금 가장 뜨거운 나라 한 줄 ----------
function relaySay(){ const go = RL.i >= 0, i = go ? RL.i : RELAYS.findIndex(R => !RL.done.has(R.id)), R = RELAYS[i]; return R ? go ? `${R.name} ${RL.st + 1}단계 · ${nameOf(R.route[RL.st])}` : `${i + 1}편 ${R.name} · ${R.route.map(nameOf).join(', ')}` : '여섯 편을 모두 끝냈어요. 기록에 다시 도전해요'; }
function menuLines(){ if (ED !== 'game' || !player) return; $('bRelay').firstElementChild.textContent = RL.i >= 0 ? '한탕 이어하기' : '글로벌 한탕'; $('rlN').textContent = relaySay(); const h = hotSpot().k; $('hotN').replaceChildren(document.createTextNode('지금 난전지는 '), uiEl('b', '', `${nameOf(h)} Heat ${Math.round(heatOf(h))}`)); }
if (ED === 'game'){
  const w = setInterval(() => { if ($('load').textContent === '' && player){ clearInterval(w); $('hotN').classList.remove('hidden'); menuLines(); setInterval(() => { if (!started) menuLines(); }, 15000); } }, 200);
  $('bRelay').addEventListener('click', e => { if (!player || RL.i >= 0 || RELAYS.some(R => !RL.done.has(R.id))) return; e.stopImmediatePropagation(); HOOK.first = false; startGame(); setTimeout(openRelays, 300); }, true);
}
const goHomeST = goHome;
goHome = function(){ hookBye(); goHomeST(); menuLines(); };
// ---------- 첫 5초: 뒤에서 튀어나온 도망자와 경찰차가 옆을 스쳐 지나간다. 쫓아가면 돈가방을 가로챌 수 있다 ----------
const HKR = { t: -1, c: null, p: [], tr: [], tt: 0, said: 0 };
function hookShow(){
  if (HKR.c || !HOOK.on || NET.on || RV.cur) return; const x = -2.5, z = 262, road = [[x, z + 24], [x, z - 30], [x, z - 54], [1.4, z - 80], [2.5, z - 104], ...Array.from({ length: 7 }, (_, i) => [2.5, z - 140 - i * 46])]; for (const c of [...cars]) if (c !== HOOK.car && c.x < 1.5 && c.x > -6.5 && c.z > -20 && c.z < 330) removeCar(c); for (const h of [...humans]) if (!h.mission && Math.abs(h.group.position.x - x) < 3 && h.group.position.z > 0 && h.group.position.z < 330) removeHuman(h);
  const mk = (type, dz, paint, n) => { const c = createCar(type, x, z + dz, Math.PI, { paint, occupants: n }); c.story = true; c.vF = 27; c.vz = -27; c.ai = { mode: 'ghost', path: road, i: 1, dir: 1, stuck: 0, rev: 0, bold: true, sp: 27 }; return c; }; const c = HKR.c = mk('muscle', 0, '#e0a81c', 1); c.hp = c.maxHp = 420; HKR.p = [mk('police', 13, undefined, 2), mk('police', 25, undefined, 2)]; for (const p of HKR.p) p.siren = true; HKR.t = 0; HKR.said = 0; sfx('nitro');
}
function hookBye(){ for (const c of [HKR.c, ...HKR.p]) if (c){ c.story = false; if (!(RV.cur && RV.cur.c === c) && c !== player.car) removeCar(c); } HKR.c = null; HKR.p = []; HKR.t = -1; }
function hookRun(dt){
  if (HOOK.on && HKR.t < 0 && HOOK.t > .7 && HOOK.t < 3 && !HKR.done){ HKR.done = true; hookShow(); } if (HKR.t < 0) return; HKR.t += dt; const c = HKR.c, P = player, p = nowPos(); if (!c || !cars.includes(c)) return hookBye(); const d = Math.hypot(c.x - p.x, c.z - p.z);
  if (!c.dead && d < 120 && rand() < dt * 30) FXN.emit(c.x + RR(-.8, .8), c.y + 1.3, c.z + 2, RR(-2, 2), RR(1.5, 3.5), RR(1, 5), RR(1.6, 2.6), .22, .2, C_BILL, 1, 1.4, 1.1); if (HKR.t > .5 && HKR.t < 2 && d < 14) shake = Math.max(shake, .16);
  if (HKR.said === 0 && HKR.t > 1.2 && c.z < p.z - 34){ HKR.said = 1; if (!P.inCar && hasLOS(p.x, 1.6, p.z, c.x, 1, c.z)) phoneMsg('미나', '방금 노란 차 봤어? 은행 돈을 싣고 있어. 빨간 차로 쫓아가면 네 거야!'); else phoneMsg('미나', '노란 차가 은행 돈을 싣고 달아났어. 빨간 차로 쫓아가면 네 거야!'); }
  if (HKR.t > 5 && c.ai && c.ai.mode === 'ghost'){ const g = gridAt(c.x, c.z, 10) || GA, [i, j] = nearestNode(c.x, c.z, g); startTrafficAI(c, i, j, 2, g); c.ai.fast = 999; if (!RV.cur) RV.cur = { c, name: '노란 번개', n: 6000, t: 150, key: 'home', tag: 0 }; }
  for (const q of HKR.p) if (q.ai && q.ai.mode === 'ghost' && HKR.t > 4.5){ q.ai.bold = false; q.ai.sp = 0; HKR.tt -= dt; if (HKR.tt <= 0){ HKR.tt = .5; HKR.tr.push([c.x, c.z]); if (HKR.tr.length > 30) HKR.tr.shift(); } if (HKR.tr.length > 2){ q.ai.path = HKR.tr; q.ai.i = clamp(q.ai.i, 0, HKR.tr.length - 1); q.ai.dir = 1; } }
  if (HKR.t > 26 || d > 420){ for (const q of HKR.p){ q.story = false; if (Math.hypot(q.x - p.x, q.z - p.z) > 60) removeCar(q); else { q.siren = false; const g = gridAt(q.x, q.z, 10) || GA, [i, j] = nearestNode(q.x, q.z, g); startTrafficAI(q, i, j, 2, g); } } HKR.p = []; HKR.c = null; HKR.t = -1; }
}
const updateExtrasST = updateExtras;
// 왼쪽 위에 쌓인 글이 어디까지 내려왔는지 재서, 세로 휴대폰의 큰 글이 그 아래에 놓이게 한다
let tlT = 0, tlB = 0;
function tlFit(dt){ tlT -= dt; if (tlT > 0 || innerHeight < 501 || innerWidth > 700) return; tlT = .2; const e = $('tl'), b = e.offsetTop + e.offsetHeight; if (Math.abs(b - tlB) < 2) return; tlB = b; $('hud').style.setProperty('--tlb', b + 'px'); }
updateExtras = function(dt){ updateExtrasST(dt); guard('첫 추격', () => hookRun(dt)); tlFit(dt); };
// ---------- 휴대폰: 옛 이야기는 수첩으로 ----------
const phoneAppsST = phoneApps;
phoneApps = function(){ const L = phoneAppsST(); if (ED === 'game') for (const a of L) if (a[1] === '스토리'){ a[0] = '수첩'; a[1] = '지난 이야기'; } return L; };
PHONE_SIDE['지난 이야기'] = PHONE_SIDE['스토리'];
// 게임 사이트용 묶음에는 순위 자료가 없어서 추천 거리와 순위 소식을 빼고 보여 준다
if (PAGE_SOLO){
  const off = ['추천 거리', '순위 소식', '떠나기 전 메모', '도시 속 순위'], phoneAppsSO = phoneApps; phoneApps = function(){ return phoneAppsSO().filter(a => !off.includes(a[1])); };
  for (let i = GUIDE.length - 1; i >= 0; i--) if (off.includes(GUIDE[i][0])) GUIDE.splice(i, 1); for (let i = TIPS.length - 1; i >= 0; i--) if (/추천 거리|순위 소식|추천 순위/.test(TIPS[i])) TIPS.splice(i, 1);
}
// ---------- 오늘의 도전 세 개를 모두 끝낸 날마다 옷, 총 무늬, 칭호가 열린다 ----------
GUNS.splice(3, 0, { id: 'dayred', n: '붉은 도장 총', how: ['days', 1], c: [0xb8301a, 0x2a1512, 0xffdf8a] }, { id: 'mirror', n: '거울 총', how: ['legend', 3], c: [0xdfe8ee, 0x5b6872, 0xffffff] }); FITS.push({ id: 'courier', n: '심야 택배복', how: ['days', 3], o: { top: '#d8702a', tee: '#1c1a17', pants: '#2b2f36', shoes: '#f4efe4', cap: '#1c1a17' } }, { id: 'calm', n: '포커페이스 정장', how: ['bluff', 5], o: { top: '#23262b', tee: '#f4efe4', tie: '#1e6b57', pants: '#23262b', shoes: '#0c0c0c', glasses: true, hairStyle: 'side' } }); KFX.push({ id: 'stamps', n: '붉은 도장', how: ['days', 7], c: [0xb8301a, 0xe0482c, 0xf5eedd], k: 40, up: [3, 7], r: 3, g: 5, d: 1.2, t: [1.1, 2], s: .2 });
TTL.push(['days3', '성실한 한탕꾼', '오늘의 도전을 사흘 모두 끝내기', () => (stats.days || 0) >= 3], ['poker', '포커페이스', '심사대에서 다섯 번 태연하게 지나가기', () => (stats.bluff || 0) >= 5], ['legend', '전설을 이긴 사람', '전설 세 명 이기기', () => (stats.legend || 0) >= 3], ['mirror', '어제보다 나은 나', '어제의 나를 이기기', () => (stats.mirror || 0) >= 1], ['live', '실시간 스타', '생중계 시청자 50,000명 넘기기', () => (stats.live || 0) >= 50000], ['trade', '보따리 상인', '다섯 나라 밀수품 팔기', () => SMG.sold.size >= 5], ['sun', '해를 앞지른 사람', '한탕 여섯 편을 모두 끝내기', () => RL.done.size >= RELAYS.length]);
const dailyEventST = dailyEvent;
dailyEvent = function(id, v, m){ const was = DAILY.all; dailyEventST(id, v, m); if (!was && DAILY.all){ stats.days = (stats.days || 0) + 1; const nx = [1, 3, 7].find(n => n >= stats.days); setTimeout(() => notify(nx === stats.days ? '꾸미기 상점에 오늘의 도전 보상이 열렸어요' : nx ? `오늘의 도전을 ${nx - stats.days}일 더 모두 끝내면 새 꾸미기가 열려요` : '오늘의 도전을 모두 끝냈어요', 5), 5200); cosNews(); saveLocal(); } };
