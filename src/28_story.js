// =================== 스토리 모드: 열 개의 도시 ===================
// 주인공 '준'이 형의 누명을 벗기려고 도시를 하나씩 옮겨 다니며 블랙스네이크 조직과 회장을 쫓는다.
const STORY = { on: false, ch: 0, st: 0, obj: null, talk: null, unlocked: new Set([0]), done: false, tgt: null, ents: [], t: 0 };
const SPK = {
  준: ['🧑', '#ffb347'], 미나: ['👩‍💻', '#ff7ad9'], '강 형사': ['🕵️', '#5ab4ff'], '박 회계사': ['👨‍💼', '#d9cfb8'], 비서: ['💼', '#c4c4c4'],
  회장: ['🐍', '#ff5a5a'], 무전: ['📻', '#9fdc8f'], 바이퍼스: ['💀', '#c08cff'],
};
// 도시 번호: 0 하버시티 1 노스밸리 2 웨스트우드 3 이스트포트 4 레이크사이드 5 그랜드시티 6 스틸타운 7 파인힐 8 실버베이 9 골드코스트
function sBlock(k, dx = 0, dz = 0, types = ['city', 'gang', 'port', 'sub', 'tower']){
  const g = CITIES[k], tx = g.cx + dx, tz = g.cz + dz; let best = null, bd = 1e18;
  for (const b of blocks){ if (b.g !== g || !types.includes(b.type)) continue; const d = Math.hypot((b.x0 + b.x1) / 2 - tx, (b.z0 + b.z1) / 2 - tz); if (d < bd){ bd = d; best = b; } }
  return best;
}
const bFront = b => ({ x: (b.x0 + b.x1) / 2, z: b.z1 - 2.2 });
const cityNode = (k, di = 0, dj = 1) => { const g = CITIES[k], m = g.N >> 1; return { x: g.RX[m + di] + 6, z: g.RZ[m + dj] - LANE * 2 }; };

const SCH = [
  { k: 0, title: '돌아온 남자', steps: [
    ['talk', [['미나', '준… 정말 돌아왔구나. 5년 만이야.'], ['준', '형이 어떻게 죽었는지, 이번엔 끝까지 알아낼 거야.'], ['미나', '일단 차부터 구해. 하버시티 정비소에서 기다릴게.']]],
    ['obj', { k: 'car', label: '아무 차에나 타기 (차 옆에서 탑승)' }],
    ['obj', { k: 'goto', label: '하버시티 정비소로 가기', at: () => ({ x: POI.garage.x, z: POI.garage.z }), r: 9, car: true }],
    ['talk', [['미나', '왔구나. 근데 큰일이야. 바이퍼스 애들이 너를 찾고 다녀.'], ['준', '누가 시켰는지 직접 물어보면 되겠네.'], ['미나', '정비소 뒷골목에 모여 있대. 조심해!']]],
    ['obj', { k: 'kill', label: '바이퍼스 행동대장 처치', at: () => bFront(sBlock(0, POI.garage.x + 60, POI.garage.z - 40, ['city', 'gang', 'sub'])), boss: 1, gang: 3, bossHp: 360 }],
    ['talk', [['미나', '그놈 휴대폰에 \'블랙스네이크 회장\'이라는 이름이 있어.'], ['준', '블랙스네이크… 형이 마지막으로 쫓던 조직이야.'], ['미나', '오늘 밤 노스밸리에서 거래가 있대. 대교를 건너가 봐.']]],
    ['money', 1500], ['unlock', 1],
  ] },
  { k: 1, title: '다리를 건너', steps: [
    ['obj', { k: 'city', c: 1, label: '해안대교를 건너 노스밸리로 가기' }],
    ['talk', [['강 형사', '자네가 준인가. 자네 형 사건을 맡았던 강 형사일세.'], ['강 형사', '회장 부하들이 오늘 밤 검은 승합차로 장부를 옮긴다.'], ['준', '그 차를 뺏으면 되겠군요.']]],
    ['obj', { k: 'steal', label: '검은 승합차 빼앗기', type: 'van', paint: '#141414', near: () => cityNode(1, 2, 2) }],
    ['obj', { k: 'heat', stars: 3, label: '경찰이 몰려온다!' }],
    ['obj', { k: 'lose', label: '경찰 따돌리기 (수배 없애기)' }],
    ['obj', { k: 'deliver', label: '승합차를 강 형사에게 가져가기', at: () => cityNode(1, -3, -2), r: 9 }],
    ['talk', [['강 형사', '장부가 그대로 있군. 웨스트우드의 회계사가 돈을 세탁하고 있었어.'], ['준', '웨스트우드로 가 보죠.']]],
    ['money', 2500], ['unlock', 2],
  ] },
  { k: 2, title: '벽돌 골목', steps: [
    ['obj', { k: 'city', c: 2, label: '서쪽 국도로 웨스트우드 가기' }],
    ['talk', [['미나', '회계사 이름은 박. 구시가지 사무실에 숨어 있어.']]],
    ['obj', { k: 'goto', label: '박 회계사 사무실 찾아가기', at: () => bFront(sBlock(2, 80, -60)), r: 6 }],
    ['talk', [['박 회계사', '나, 나는 시키는 대로 했을 뿐이야! 원본 파일은 레이크사이드 창고에 있어!'], ['무전', '…회계사 입 막아. 지금 당장.'], ['준', '놈들이 온다. 뒤로 숨어요!']]],
    ['obj', { k: 'kill', label: '블랙스네이크 습격대 막기', at: () => bFront(sBlock(2, 140, -60)), boss: 1, gang: 4, bossHp: 380 }],
    ['talk', [['박 회계사', '고, 고맙네… 레이크사이드로 가게. 서두르게!']]],
    ['money', 3000], ['unlock', 4],
  ] },
  { k: 4, title: '조용한 동네', steps: [
    ['obj', { k: 'city', c: 4, label: '북쪽 국도로 레이크사이드 가기' }],
    ['talk', [['미나', '큰일이야, 창고에 불을 질렀대! 파일이 다 타기 전에 가!']]],
    ['obj', { k: 'goto', label: '불타는 창고로 서둘러 가기', at: () => bFront(sBlock(4, -120, 100)), r: 8, time: 95 }],
    ['talk', [['준', '파일은 무사해. 그랜드시티 건물 주소가 적혀 있어.'], ['미나', '회장 본사야. 근데 경찰도 너를 쫓기 시작했어.']]],
    ['obj', { k: 'heat', stars: 2, label: '경찰이 들이닥친다!' }],
    ['obj', { k: 'lose', label: '경찰 따돌리기' }],
    ['money', 3500], ['unlock', 5],
  ] },
  { k: 5, title: '마천루', steps: [
    ['obj', { k: 'city', c: 5, label: '동쪽 국도로 그랜드시티 가기' }],
    ['talk', [['강 형사', '본사는 정면으로 못 들어가. 경비 책임자의 출입 카드가 필요해.'], ['준', '그럼 그 사람을 만나 봐야겠네요.']]],
    ['obj', { k: 'kill', label: '경비 책임자 처치하고 출입 카드 얻기', at: () => bFront(sBlock(5, 60, 60)), boss: 1, gang: 5, bossHp: 420 }],
    ['talk', [['미나', '카드 확보! 그런데 회장은 본사에 없어. 스틸타운 공장으로 갔대.']]],
    ['money', 4000], ['unlock', 6],
  ] },
  { k: 6, title: '공장 지대', steps: [
    ['obj', { k: 'city', c: 6, label: '동쪽 국도로 스틸타운 가기' }],
    ['talk', [['미나', '공장에서 밀수품을 실은 트럭이 곧 출발해. 그 트럭을 뺏어!']]],
    ['obj', { k: 'steal', label: '밀수 트럭 빼앗기', type: 'truck', paint: '#7a1f1f', near: () => cityNode(6, 2, 1) }],
    ['obj', { k: 'deliver', label: '트럭을 이스트포트 부두로 몰고 가기', at: () => bFront(sBlock(3, 260, 0, ['port', 'city'])), r: 12 }],
    ['money', 5000], ['unlock', 3],
  ] },
  { k: 3, title: '항구의 밤', steps: [
    ['talk', [['강 형사', '여기가 블랙스네이크의 밀수 부두야. 놈들을 쓸어버리게.'], ['준', '형을 죽인 놈들 일당이죠. 맡겨 주세요.']]],
    ['obj', { k: 'killall', label: '부두의 조직원 모두 처치', at: () => bFront(sBlock(3, 240, -80, ['port', 'city'])), gang: 7 }],
    ['talk', [['미나', '회장 비서가 서류 가방을 들고 골드코스트로 도망쳤어!'], ['준', '스틸타운을 지나 북쪽으로 쫓아간다.']]],
    ['money', 5000], ['unlock', 9],
  ] },
  { k: 9, title: '휴양지 추격', steps: [
    ['obj', { k: 'city', c: 9, label: '북쪽 국도로 골드코스트 가기' }],
    ['talk', [['미나', '비서가 은색 스포츠카를 타고 도시를 빠져나가려 해! 막아!']]],
    ['obj', { k: 'chase', label: '비서의 은색 스포츠카 멈추기 (들이받거나 쏘기)', near: () => cityNode(9, 1, 0) }],
    ['talk', [['비서', '살려 줘! 회장님은… 실버베이 금고에 모든 걸 숨겼어!'], ['준', '고마워. 이제 경찰에 가서 다 털어놔.']]],
    ['money', 6000], ['unlock', 8],
  ] },
  { k: 8, title: '금고', steps: [
    ['obj', { k: 'city', c: 8, label: '서쪽 국도로 실버베이 가기' }],
    ['obj', { k: 'goto', label: '실버베이 금고 건물에 들어가기', at: () => bFront(sBlock(8, -40, -40)), r: 6 }],
    ['talk', [['미나', '찾았다! 형한테 누명을 씌운 진짜 증거야.'], ['무전', '금고 침입 발생! 모든 순찰차는 실버베이로!']]],
    ['obj', { k: 'heat', stars: 4, label: '경찰 총동원!' }],
    ['obj', { k: 'lose', label: '경찰 따돌리기 (수배 4단계)' }],
    ['talk', [['미나', '회장은 파인힐 숲속 별장에 숨어 있어. 이제 끝내자, 준.']]],
    ['money', 8000], ['unlock', 7],
  ] },
  { k: 7, title: '마지막 밤', steps: [
    ['obj', { k: 'city', c: 7, label: '서쪽 국도로 파인힐 가기' }],
    ['talk', [['회장', '형처럼 조용히 사라졌으면 좋았을 것을.'], ['준', '이제 당신 차례야.']]],
    ['obj', { k: 'killall', label: '별장 경비원 모두 처치', at: () => bFront(sBlock(7, 0, 80)), gang: 6 }],
    ['obj', { k: 'kill', label: '블랙스네이크 회장 처치', at: () => bFront(sBlock(7, 60, 80)), boss: 1, gang: 2, bossHp: 1100, name: '회장' }],
    ['talk', [['강 형사', '증거는 내가 법정에 넘기지. 자네 형의 누명은 오늘로 벗겨졌네.'], ['미나', '끝났어, 준. 이제 뭐 할 거야?'], ['준', '…천천히 드라이브나 하자. 열 개 도시 전부.']]],
    ['money', 20000], ['end'],
  ] },
];

// 장 제목과 목표 안내가 서로 덮지 않게 차례로 띄운다
let sCenterUntil = 0;
function sCenter(big, sub, cls, dur){ const now = performance.now(), wait = Math.max(0, sCenterUntil - now); sCenterUntil = now + wait + dur * 850;
  if (wait) setTimeout(() => showCenter(big, sub, cls, dur), wait); else showCenter(big, sub, cls, dur); }
// ---------- 저장 ----------
function storySave(){ try { localStorage.setItem('streetheat.story', JSON.stringify({ ch: STORY.ch, st: STORY.st, u: [...STORY.unlocked], done: STORY.done })); } catch (e){} }
function storyLoad(){ try { const d = JSON.parse(localStorage.getItem('streetheat.story') || 'null'); if (d && typeof d.ch === 'number'){ STORY.ch = clamp(d.ch | 0, 0, SCH.length - 1); STORY.st = Math.max(0, d.st | 0); STORY.unlocked = new Set(d.u || [0]); STORY.done = !!d.done; return true; } } catch (e){} return false; }
function storyCityLocked(g){ return STORY.on && !STORY.unlocked.has(CITIES.indexOf(g)); }
function storyOnTravel(g){}

// ---------- 진행 ----------
function storyStart(fresh){
  if (fresh){ STORY.ch = 0; STORY.st = 0; STORY.unlocked = new Set([0]); STORY.done = false; storySave();
    if (player.inCar) playerExitCar(false);
    player.pos.set(POI.hosp.x + 6, 0, POI.hosp.z); player.vx = player.vz = 0; W.heat = 0; W.stars = 0; }
  if (NET.on) return notify('온라인 중에는 스토리 모드를 할 수 없어요', 2.5);
  STORY.on = true; if (MS.active) endMission(); MS.cool = 1e9;
  startGame(); setTimeout(() => storyRun(!fresh), 900);
}
function storyRun(resume){
  if (!STORY.on) return;
  const C = SCH[STORY.ch]; if (!C){ STORY.done = true; storySave(); return; }
  if (STORY.st === 0 || resume === true){ sCenter(`제${STORY.ch + 1}장 · ${CITIES[C.k].name}`, C.title, 'win', 3.4); sfx('mission'); }
  while (true){
    const s = C.steps[STORY.st];
    if (!s){ STORY.ch++; STORY.st = 0; storySave(); if (STORY.ch < SCH.length) setTimeout(() => storyRun(), 1600); return; }
    if (s[0] === 'talk'){ storyTalk(s[1], () => { STORY.st++; storySave(); storyRun(); }); return; }
    if (s[0] === 'obj'){ storyObj(s[1]); return; }
    if (s[0] === 'money'){ player.money += s[1]; notify(`스토리 보상 +$${s[1].toLocaleString()}`, 3); sfx('cash'); STORY.st++; continue; }
    if (s[0] === 'unlock'){ STORY.unlocked.add(s[1]); setTimeout(() => showBanner('새 도시가 열렸어요', CITIES[s[1]].name + ' · 지도에서 도시 이동 가능', 'win'), 1200); STORY.st++; storySave(); continue; }
    if (s[0] === 'end'){ STORY.done = true; STORY.st++; storySave(); showCenter('스토리 완료!', '열 개의 도시를 모두 지났어요 · 이제 자유롭게 즐기세요', 'win', 6); achieve('story'); STORY.on = false; STORY.tgt = null; MS.cool = 20; continue; }
    STORY.st++;
  }
}
function storyNext(){ storyCleanup(); STORY.obj = null; STORY.tgt = null; STORY.st++; storySave(); sfx('mission'); setTimeout(() => storyRun(), 700); }
function storyCleanup(){ for (const e of STORY.ents){ if (e.isCar){ e.special = false; e.story = false; } else if (e.mission) e.mission = null; } STORY.ents = []; }
const sPos = () => player.inCar ? { x: player.car.x, z: player.car.z } : { x: player.pos.x, z: player.pos.z };

// 목표 장소가 다른 도시라면 먼저 그 도시로 안내하고, 도착하면 그때 적과 차를 만든다
const PRE_K = new Set(['goto', 'kill', 'killall', 'steal', 'chase']);
const sAnchor = o => o.k === 'steal' || o.k === 'chase' ? o.near() : o.at();
function storyObj(o, quiet){
  storyCleanup(); const ob = STORY.obj = { ...o, t: 0, left: o.time || 0, pre: false };
  const p = sPos();
  if (PRE_K.has(o.k)){ const a = sAnchor(o); if (Math.hypot(a.x - p.x, a.z - p.z) > 900){ const g = gridAt(a.x, a.z, 60); ob.pre = true; ob.anchor = a; ob.city = g ? g.name : '목적지';
    if (!quiet) sCenter('목표', `먼저 ${ob.city}(으)로 가세요`, 'win', 2.6); storySave(); return; } }
  storySpawn(ob);
  if (!quiet) sCenter(o.k === 'heat' ? '수배!' : '목표', o.label, o.k === 'heat' ? 'dead' : 'win', 2.6);
  storySave();
}
function storySpawn(ob){
  const o = ob;
  if (o.k === 'kill' || o.k === 'killall'){
    const pt = o.at(); ob.pt = pt; ob.list = [];
    if (o.boss){ const b = spawnHuman('boss', pt.x, pt.z, { mission: true }); b.home = { x: pt.x, z: pt.z }; if (o.bossHp){ b.hp = b.maxHp = o.bossHp; } ob.boss = b; STORY.ents.push(b); }
    for (let i = 0; i < (o.gang || 0); i++){ const g = spawnHuman('gang', pt.x + RR(-6, 6), pt.z + RR(-2, 2), { mission: true }); g.home = { x: g.group.position.x, z: g.group.position.z }; ob.list.push(g); STORY.ents.push(g); }
  }
  if (o.k === 'steal' || o.k === 'chase'){
    const n = o.near(), s = randomRoadSpot(o.k === 'chase' ? 60 : 30, o.k === 'chase' ? 160 : 140, n.x, n.z, o.k !== 'chase') || randomRoadSpot(10, 260, n.x, n.z, true) || { x: n.x, z: n.z, yaw: 0 };
    const c = createCar(o.k === 'chase' ? 'sports' : o.type, s.x, s.z, s.yaw || 0, { paint: o.k === 'chase' ? '#c9ced3' : o.paint, special: true, occupants: o.k === 'chase' ? 1 : 0 });
    c.isCar = true; c.story = true; ob.car = c; STORY.ents.push(c); STORY.car = c;
    if (o.k === 'chase'){ startAIFromSpot(c, s); c.vF = 8; c.vx = Math.sin(c.yaw) * 8; c.vz = Math.cos(c.yaw) * 8; c.hp = c.maxHp = c.maxHp * 1.6; }
  }
  if (o.k === 'heat'){ addHeat(o.stars, o.stars); }
}
function storyTarget(ob){
  const o = ob;
  if (o.k === 'goto' || o.k === 'deliver'){ return o.at(); }
  if (o.k === 'city'){ const g = CITIES[o.c]; return cityNode(o.c); }
  if (o.k === 'kill'){ const b = o.boss; return b && !b.dead ? { x: b.group.position.x, z: b.group.position.z } : o.pt; }
  if (o.k === 'killall'){ const a = o.list.find(h => !h.dead); return a ? { x: a.group.position.x, z: a.group.position.z } : o.pt; }
  if (o.k === 'steal' || o.k === 'chase'){ const c = o.car; return c && !c.dead ? { x: c.x, z: c.z } : null; }
  return null;
}
function storyUpdate(dt){
  const ob = STORY.obj; if (!ob || STORY.talk) return;
  const p = sPos(), P = player; ob.t += dt; let txt = '', done = false;
  if (ob.pre){ const a = ob.anchor, d = Math.hypot(a.x - p.x, a.z - p.z); STORY.tgt = a;
    objText = `<b>스토리 ${STORY.ch + 1}장</b> 먼저 ${ob.city}(으)로 가기 · ${(d / 1000).toFixed(1)}km`; storyMarker(a, dt);
    if (d < 800){ ob.pre = false; storySpawn(ob); sCenter('목표', ob.label, 'win', 2.6); } return; }
  const T = storyTarget(ob); STORY.tgt = T; const dist = T ? Math.round(Math.hypot(T.x - p.x, T.z - p.z)) : 0;
  if (ob.k === 'car'){ txt = ob.label; done = P.inCar; }
  else if (ob.k === 'goto'){ txt = `${ob.label} · ${dist}m`;
    if (ob.car && !P.inCar) txt = `${ob.label} · 차를 타고 가세요`;
    if (ob.time){ ob.left -= dt; txt += ` · <b>${Math.max(0, Math.ceil(ob.left))}초</b>`; if (ob.left <= 0){ showCenter('시간 초과', '다시 도전!', 'dead', 2.5); sfx('fail'); ob.left = ob.time + 20; } }
    done = dist < ob.r && (!ob.car || P.inCar); }
  else if (ob.k === 'city'){ const g = CITIES[ob.c], here = gridAt(p.x, p.z, -20); txt = `${ob.label} · ${(dist / 1000).toFixed(1)}km`; done = here === g; }
  else if (ob.k === 'kill'){ const b = ob.boss; if (!b || (!humans.includes(b) && !b.dead)){ storyObj(ob, true); return; }
    txt = `${ob.label} · ${dist}m` + (b.hostile ? ` · 체력 ${Math.max(0, Math.round(b.hp / b.maxHp * 100))}%` : ''); if (dist < 30){ if (!b.hostile) setHostile(b); for (const g of ob.list) if (!g.dead && !g.hostile) setHostile(g); } done = b.dead; }
  else if (ob.k === 'killall'){ const left = ob.list.filter(h => !h.dead).length; txt = `${ob.label} · 남은 적 ${left}명 · ${dist}m`;
    if (dist < 35) for (const g of ob.list) if (!g.dead && !g.hostile) setHostile(g); done = left === 0; }
  else if (ob.k === 'steal'){ const c = ob.car; if (!c || c.dead || !cars.includes(c)){ notify('차가 부서졌어요 · 다른 차가 나타났어요', 2.5); storyObj(ob, true); return; } txt = `${ob.label} · ${dist}m`; done = P.car === c; }
  else if (ob.k === 'deliver'){ const c = STORY.car; if (!c || c.dead || !cars.includes(c)){ notify('차를 잃어버렸어요 · 다시 빼앗아야 해요', 2.5); const S = SCH[STORY.ch].steps; let k = STORY.st; while (k > 0 && !(S[k][0] === 'obj' && S[k][1].k === 'steal')) k--; STORY.st = k; storySave(); storyObj(S[k][1], true); return; }
    if (!c.story){ c.story = true; STORY.ents.includes(c) || STORY.ents.push(c); }
    if (P.car !== c){ STORY.tgt = { x: c.x, z: c.z }; txt = `${ob.label} · 그 차에 다시 타세요`; } else { txt = `${ob.label} · ${dist}m · 차 상태 ${Math.round(c.hp / c.maxHp * 100)}%`; done = dist < ob.r && Math.abs(c.vF) < 8; } }
  else if (ob.k === 'heat'){ txt = ob.label; done = ob.t > 1.2; }
  else if (ob.k === 'lose'){ txt = `${ob.label} · 별 ${W.stars}개`; STORY.tgt = null; done = W.stars === 0;
    if (P.inCar && ob.t > 4){ const G = nearestGarage(p.x, p.z); STORY.tgt = { x: G.x, z: G.z }; txt += ' · 정비소에 차를 세우면 수배가 풀려요'; } }
  else if (ob.k === 'chase'){ const c = ob.car; if (!c || !cars.includes(c)){ storyObj(ob, true); return; }
    txt = `${ob.label} · ${dist}m · 차 상태 ${Math.max(0, Math.round(c.hp / c.maxHp * 100))}%`;
    if (c.ai && dist < 140){ c.ai.fast = 1.5; }
    if (dist > 900){ notify('비서를 놓쳤어요 · 다시 쫓아가요', 2.5); storyObj(ob, true); return; }
    done = c.dead || c.hp < c.maxHp * .35; if (done && !c.dead){ c.ai = null; c.vF *= .3; } }
  objText = `<b>스토리 ${STORY.ch + 1}장</b> ${txt}`;
  storyMarker(STORY.tgt && ob.k !== 'heat' ? STORY.tgt : null, dt);
  if (done){ marker.visible = false; MS.mx = undefined; showCenter('목표 완료', '', 'win', 1.6); storyNext(); }
}
function storyMarker(T, dt){
  if (T){ marker.visible = true; marker.position.set(T.x, groundY(T.x, T.z), T.z); const ar = marker.getObjectByName('arrow'); if (ar){ ar.position.y = 2.8 + Math.sin(performance.now() * .004) * .3; ar.rotation.y += dt * 2; } MS.mx = T.x; MS.mz = T.z; }
  else { marker.visible = false; MS.mx = undefined; }
}
const updateMissionS0 = updateMission;
updateMission = function(dt){ if (STORY.on){ if (MS.active){ updateMissionS0(dt); return; } MS.cool = 1e9; objText = ''; storyUpdate(dt); return; } updateMissionS0(dt); };
const gpsTargetS0 = gpsTarget;
gpsTarget = function(){ if (STORY.on && STORY.tgt && !(TX.active && TX.tx !== undefined)) return STORY.tgt; return gpsTargetS0(); };
function storyRadarIcon(icon){ if (STORY.on && STORY.tgt) icon(STORY.tgt.x, STORY.tgt.z, '★', '#e8a317'); }
function storyMapIcon(icon){ if (STORY.on && STORY.tgt) icon(STORY.tgt.x, STORY.tgt.z, '★', '#e8a317', 15); }

// ---------- 대화창 ----------
const TALK = (() => {
  const el = document.createElement('div'); el.id = 'talk'; el.className = 'hidden';
  el.innerHTML = '<div class="tk"><div class="tkp"></div><div class="tkb"><b class="tkn"></b><p class="tkt"></p><span class="tkh">눌러서 계속 ▶</span></div><button class="tks">건너뛰기 ⏭</button></div>';
  document.body.append(el);
  // 마우스가 잠긴 상태에서도 클릭이 대화를 넘기도록 창 전체에서 먼저 받는다
  addEventListener('pointerdown', e => { if (!STORY.talk || paused || uiOpen) return; if (e.target.closest && e.target.closest('.tks')) return; e.stopPropagation(); e.preventDefault(); talkNext(); }, true);
  addEventListener('touchstart', e => { if (STORY.talk && !paused && !(e.target.closest && e.target.closest('.tks'))) e.stopPropagation(); }, { capture: true, passive: true });
  el.querySelector('.tks').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (STORY.talk){ STORY.talk.t = 0; STORY.talk.i = STORY.talk.lines.length - 1; talkNext(); } });
  addEventListener('keydown', e => { if (STORY.talk && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE')){ e.preventDefault(); talkNext(); } });
  return el;
})();
function storyTalk(lines, cb){ STORY.talk = { lines, i: -1, cb, t: 0 }; TALK.classList.remove('hidden'); document.body.classList.add('talking'); talkNext(); }
function talkNext(){
  const T = STORY.talk; if (!T) return; if (T.i >= 0 && performance.now() - T.t < 260) return; T.t = performance.now(); T.i++;
  if (T.i >= T.lines.length){ STORY.talk = null; TALK.classList.add('hidden'); document.body.classList.remove('talking'); last = performance.now(); T.cb && T.cb(); return; }
  const [who, text] = T.lines[T.i], sp = SPK[who] || ['💬', '#fff'];
  TALK.querySelector('.tkp').textContent = sp[0]; TALK.querySelector('.tkp').style.borderColor = sp[1]; const n = TALK.querySelector('.tkn'); n.textContent = who; n.style.color = sp[1]; TALK.querySelector('.tkt').textContent = text; sfx('pick');
}
// 대화 중에는 세상이 멈춘다
const stepS0 = step;
step = function(dt){ if (STORY.talk){ updateCamera(0); return; } stepS0(dt); };

// ---------- 메뉴 ----------
(() => {
  const bp = $('bPlay'); bp.textContent = '자유 모드';
  const bs = document.createElement('button'); bs.className = 'play story'; bs.id = 'bStory'; bs.disabled = true;
  const sub = document.createElement('button'); sub.className = 'linkbtn'; sub.id = 'bStoryNew'; sub.textContent = '스토리 처음부터'; sub.style.display = 'none';
  const row = document.createElement('div'); row.className = 'prow'; bp.parentNode.insertBefore(row, bp); row.append(bs, bp); row.after(sub);
  const label = () => { const has = storyLoad() && (STORY.ch > 0 || STORY.st > 0) && !STORY.done; bs.textContent = has ? `스토리 이어하기 · ${STORY.ch + 1}장` : STORY.done ? '스토리 다시 하기' : '스토리 모드'; sub.style.display = has ? '' : 'none'; return has; };
  label();
  bs.addEventListener('click', () => { if (!player) return; const has = label(); storyStart(!has); });
  ACH.push(['story', '열 개의 도시', '스토리 모드를 끝까지 마쳤다']);
  sub.addEventListener('click', () => { if (!player) return; storyStart(true); });
  bp.addEventListener('click', () => { STORY.on = false; STORY.tgt = null; }, true);
  const t = setInterval(() => { if (!$('bPlay').disabled){ bs.disabled = false; clearInterval(t); } }, 200);
})();
