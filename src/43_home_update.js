// =================== 우리나라(본토)도 해외 나라처럼: 기관·시설·출입·군인 500명·한옥 마을 · 게임 가이드 ===================
const HOMEC = { key: 'home', cont: '아시아', name: '우리나라', greet: '안녕하세요! (안녕하세요)', desc: '우리나라', culture: '한옥과 김치, 높은 빌딩과 산이 어우러진 우리나라예요.',
  land: { x0: ML2.x0, x1: ML2.x1, z0: ML2.z0, z1: ML2.z1 }, mc: '#5d7c48', tree: 'decid', nt: 0, cities: [{ id: 1, name: '노스밸리', cx: GB.cx, cz: GB.cz, n: 12 }],
  ap: { name: '하버 국제공항', x: 0, z: 0 }, lm: { k: 'none', x: 700, z: -6500, name: '대통령 관저' }, an: [], food: ['불고기와 김치', '달콤한 불고기와 매콤한 김치를 함께 먹어요', 20],
  skip: new Set(['resid', 'embassy', 'coast']), res: [] };
Object.assign(PAL, { home: { house: 'hanok', walls: [0xf2ede2, 0xebe4d6, 0xf4efe4], roof: 0x3a3f44, inst: 0xeeeae2, trim: 0x8a5a3a } });
Object.assign(HOUSE_NAME, { hanok: '한옥' });
Object.assign(MENU, { home: [['떡볶이', 8], ['비빔밥', 15]] });
Object.assign(CAMO, { home: 0x4a5a3a });
Object.assign(FARM, { home: ['cow', 'chicken'] });
Object.assign(LEADER, { home: '대통령' });
MORE_LM.home = [['gung', '전통 궁궐', '임금이 살던 옛 궁궐이에요. 기와지붕과 알록달록한 단청이 아름다워요.', {}], ['hilltower', '산 위 전망 타워', '도시를 한눈에 내려다보는 전망 타워예요.', {}],
  ['market', '전통 시장', '떡볶이·순대·호떡을 파는 시장이에요.', {}], ['stadium', '야구장', '야구는 우리나라에서 가장 인기 있는 스포츠 중 하나예요.', { base: true }]];
// ---------- 한옥 · 궁궐 · 전망 타워 ----------
const houseHM = house;
house = function(g, st, x, z, c, roof, trim, r){
  if (st !== 'hanok') return houseHM(g, st, x, z, c, roof, trim, r);
  gBox(g, 11, .8, 8, x, .4, z, 0xb8b4aa); gBox(g, 10, 3.6, 7, x, 2.6, z, c); for (let k = 0; k < 5; k++) gBox(g, .3, 3.6, .3, x - 4.8 + k * 2.4, 2.6, z + 3.55, 0x6b4a2a);
  gBox(g, 10.2, .3, 7.2, x, 4.3, z, 0x6b4a2a); gHip(g, x, 4.4, z, 14, 3, roof); gBox(g, 8, .25, 2, x, .9, z + 4.6, 0x8a6a42); gBox(g, 2, 2.2, .1, x, 1.9, z + 3.56, 0xe8dcc0);
  for (const s of [-1, 1]) gBox(g, 1.6, 1.2, .1, x + s * 3, 2.6, z + 3.56, 0xe8dcc0); return [12, 11];
};
MB.gung = function(g, x, z){
  gBox(g, 50, 2.4, 32, x, 1.2, z - 6, 0xb8b4aa); gBox(g, 40, 9, 20, x, 7, z - 6, 0x8a3a2a); for (let k = 0; k < 9; k++) gCyl(g, .6, .6, 9, x - 18 + k * 4.5, 7, z + 4.4, 0xb0402e, 8);
  gBox(g, 42, 1.2, 22, x, 11.8, z - 6, 0x2f7a5a); gHip(g, x, 12.4, z - 6, 52, 6, 0x3a4048); gBox(g, 30, 3, 12, x, 19.8, z - 6, 0x8a3a2a); gBox(g, 31, .8, 13, x, 21.6, z - 6, 0x2f7a5a); gHip(g, x, 22, z - 6, 40, 5, 0x3a4048);
  gBox(g, 30, 8, 10, x, 4, z + 40, 0xa8a49a); for (const s of [-1, 0, 1]) gBox(g, 4, 5, 10.2, x + s * 8, 2.5, z + 40, 0x3a3226); gBox(g, 24, 5, 8, x, 10.5, z + 40, 0x8a3a2a); gBox(g, 25, .8, 9, x, 13.2, z + 40, 0x2f7a5a); gHip(g, x, 13.6, z + 40, 32, 5, 0x3a4048);
  for (const [w, d, dx, dz] of [[80, 1.6, 0, -30], [1.6, 70, -40, 5], [1.6, 70, 40, 5], [25, 1.6, -27.5, 40], [25, 1.6, 27.5, 40]]){ gBox(g, w, 4, d, x + dx, 2, z + dz, 0xc8c0b0); gBox(g, w + .6, .6, d + .6, x + dx, 4.3, z + dz, 0x3a4048); xbox(x + dx - w / 2, x + dx + w / 2, z + dz - d / 2, z + dz + d / 2, 4); }
  xbox(x - 25, x + 25, z - 22, z + 10, 24); xbox(x - 15, x - 2, z + 35, z + 45, 15); xbox(x + 2, x + 15, z + 35, z + 45, 15); return 48; };
MB.hilltower = function(g, x, z){ gSph(g, x, 0, z, 70, 40, 70, 0x4f7a3a, 14); MOUNTS.push({ x, z, r: 66, h: 40 }); xbox(x - 50, x + 50, z - 50, z + 50, 38);
  gCyl(g, 2.4, 3.4, 60, x, 70, z, 0xe8e8e8, 12); gCyl(g, 7, 6, 6, x, 82, z, 0xd8dce0, 16); gCyl(g, 7.4, 7.4, .6, x, 85.3, z, 0x9aa0a8, 16); gCyl(g, .5, .5, 18, x, 94, z, 0xd02020, 6); return 72; };
// ---------- 본토는 도로·나무·건물이 많아서 더 꼼꼼하게 빈자리를 찾는다 ----------
const _hmB = [];
const freeInHM = freeIn;
freeIn = function(A, r, rng, near){
  if (A.key !== 'home') return freeInHM(A, r, rng, near);
  const L = A.land;
  for (let t = 0; t < 600; t++){ const nearOk = near && t < 380, x = nearOk ? near.x + (rng() - .5) * near.r * 2 : L.x0 + r + 120 + rng() * (L.x1 - L.x0 - 2 * r - 240), z = nearOk ? near.z + (rng() - .5) * near.r * 2 : L.z0 + r + 120 + rng() * (L.z1 - L.z0 - 2 * r - 240);
    if (!onLand(x - r, z - r, 8) || !onLand(x + r, z + r, 8) || !onLand(x - r, z + r, 8) || !onLand(x + r, z - r, 8) || gridAt(x, z, r + 45)) continue;
    if (A.res.some(q => Math.hypot(x - q.x, z - q.z) < q.r + r + 24) || mountY(x, z) > -3 || mountY(x + r, z) > -3 || mountY(x - r, z) > -3 || mountY(x, z + r) > -3 || mountY(x, z - r) > -3) continue;
    let bad = false; for (const [px, pz] of [[x, z], [x - r, z - r], [x + r, z - r], [x - r, z + r], [x + r, z + r]]){ if (roadNearest(px, pz).d < 18 || hwNearest(px, pz).d < 22){ bad = true; break; } } if (bad) continue;
    if (roadNearest(x, z).d < r + 14 || hwNearest(x, z).d < r + 18 || treeNear(x, z, r * .8)) continue;
    for (const [px, pz] of [[x, z], [x - r, z - r], [x + r, z - r], [x - r, z + r], [x + r, z + r]]){ bldNear(px, pz, _hmB); if (_hmB.some(B => B.x1 > x - r - 4 && B.x0 < x + r + 4 && B.z1 > z - r - 4 && B.z0 < z + r + 4)){ bad = true; break; } } if (bad) continue;
    if (BASES.some(b => Math.hypot(b.x - x, b.z - z) < r + 60) || RAMPS.some(R => Math.hypot(R.x - x, R.z - z) < r + 40)) continue;
    return { x, z }; }
  return null;
};
function buildHomeCountry(){
  const ap = AIRPORTS.find(a => a.home); if (!ap) return; HOMEC.apObj = ap; HOMEC.ap = { name: ap.name, x: ap.x, z: ap.z };
  const pr = PRES.spot || { x: 700, z: -6500 }; HOMEC.lm = { k: 'none', x: pr.x, z: pr.z, name: '대통령 관저' }; HOMEC.photo = { x: pr.x, z: pr.z + 46 };
  HOMEC.res = []; if (OUTPOST.spot) HOMEC.res.push({ x: OUTPOST.spot.x, z: OUTPOST.spot.z, r: 150 }); for (const b of BASES) HOMEC.res.push({ x: b.x, z: b.z, r: 70 });
  try { buildCountryMore(HOMEC, ap); } catch (e){ console.warn('home', e); }
}
const buildAbroadHM = buildAbroad;
buildAbroad = function(){ buildAbroadHM(); buildHomeCountry(); };
// 본토 장소 이름 표시
const regionAtHM = regionAt;
regionAt = function(x, z){ if (!ROOM.cur && !abroadAt(x, z, 60) && !gridAt(x, z, 8)){ for (const s of SITES) if (s.A === HOMEC && Math.hypot(x - s.x, z - s.z) < s.r + 25) return [s.name, '우리나라']; } return regionAtHM(x, z); };
// ---------- 게임 가이드 (휴대폰) ----------
const GUIDE = [
  ['기본 조작', 'WASD로 걷고 마우스로 둘러봐요. 클릭하면 쏘고, 차 옆이나 문 앞에서 F를 누르면 타거나 들어가요. 휴대폰 화면에서는 왼쪽 조이스틱과 버튼을 써요.'],
  ['해외여행', '공항 항공권 카운터에서 7개 대륙 16개 나라로 바로 날아가요. 활주로의 여객기를 직접 몰고 가도 돼요. 시속 200km 넘게 달린 뒤 상승해요.'],
  ['국경과 비자', '육지 국경은 국경수비대 입국 심사($50)를 받아야 차단기가 올라가요. 비자는 출입국관리소·정부 청사·대사관·외교부에서 받아요. 몰래 넘으면 수배가 붙어요.'],
  ['건물 이용', '문 앞에서 F로 들어가고, 창구에서 F로 메뉴를 열어요. 은행(이자), 병원(치료), 호텔·민박(저장), 식당(음식), 대리점(차), 영화관, 체육관 등 대부분 이용할 수 있어요.'],
  ['돈 버는 법', '미션, 고용센터 일, 우체국 배달, 방송 출연, 관광 사진, 지도자와 악수, 군대 사열, 세금 환급, 경찰 업무 돕기로 돈을 벌어요. 은행에 맡기면 이자가 붙어요.'],
  ['군대', '나라마다 군인 500명이 연병장과 기지에 있어요. 국방부나 군 기지 막사에서 소총을 받고 군인 부하를 고용할 수 있어요.'],
  ['우리나라', '우리나라에도 박물관·구청·은행·병원 같은 기관과 한옥 마을, 궁궐, 전망 타워, 연병장이 생겼어요. 노스밸리 근처를 둘러보세요.'],
  ['저장', '호텔·민박·집에서 쉬면 저장돼요. 휴대폰의 저장 앱으로도 저장할 수 있어요.'],
];
function openGuide(){ const L = uiSheet('svc', '게임 가이드'); $('shopMoney').textContent = '누르면 펼쳐져요'; GUIDE.forEach(([n, d], i) => { const e = uiEl('details'); e.open = !i; e.append(uiEl('summary', '', n), typeof d === 'function' ? d() : uiEl('p', '', d)); L.append(e); }); }
const phoneAppsHM = phoneApps;
phoneApps = function(){ return [['수첩', '게임 가이드', () => { closeUI(); setTimeout(openGuide, 60); }], ...phoneAppsHM()]; };
TIPS.push('휴대폰의 게임 가이드 앱에 조작법과 기능이 정리돼 있어요.', '우리나라에도 기관·한옥 마을·궁궐·전망 타워·연병장이 생겼어요.');

// 우리나라 출입국관리소: 비자 대신 여권 업무
const openRoomSvcHM = openRoomSvc;
openRoomSvc = function(kind){
  const s = ROOM.site;
  if (s && s.A === HOMEC && (kind === 'immig' || (kind === 'desk' && ROOM.svc === 'immig')))
    return openSvc(ROOM.label || s.name, `${HOMEC.name} · 여권 업무`, [
      { name: '내 여권 보기', desc: '다녀온 나라와 모은 기록 확인', act: () => { closeUI(); setTimeout(openPassport, 60); } },
      { name: '해외여행 안내', desc: '공항 매표소에서 나라를 골라요', act: () => notify('공항 매표소에서 비행기표를 사면 다른 나라로 갈 수 있어요. 나라 사이 국경은 그 나라에서 비자를 받아야 지나갈 수 있어요', 4.5) }]);
  return openRoomSvcHM(kind);
};
