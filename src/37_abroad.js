// =================== 세계 일주: 7개 대륙 16개 나라 · 공항 · 여객기 · 나라별 문화 ===================
// 나라마다: 땅·기후·나무, 도시(병원·경찰서·총포상·정비소), 공항, 랜드마크, 동물, 대표 음식 가게, 현지어 인사말
const WB = { x0: -25000, x1: 21500, z0: -19000, z1: 23500 };   // 세계 바다 범위
const ABROAD = [
  // ---- 북아메리카 ----
  { key: 'us', cont: '북아메리카', name: '미국', greet: 'Hello! (헬로)', desc: '넓은 들판과 마천루', culture: '높은 빌딩과 넓은 땅, 햄버거와 야구의 나라예요.',
    land: { x0: 12000, x1: 19500, z0: -10500, z1: -2000 }, ground: 0x8fa25e, beach: 0xd9c79a, mc: '#7d9154', tree: 'decid', nt: 120,
    cities: [{ id: 10, name: '이글 시티', cx: 16500, cz: -7500, n: 9, theme: 'modern', sub: '미국 · 마천루 도시' }, { id: 11, name: '선라이즈 밸리', cx: 14500, cz: -4200, n: 6, theme: 'sub', sub: '미국 · 햇살 가득한 주택가' }],
    ap: { name: '이글 국제공항', x: 12800, z: -8600 }, lm: { k: 'statue', x: 12700, z: -5200, name: '횃불을 든 여신상' }, an: [], food: ['🍔', '햄버거와 핫도그', '두툼한 고기 패티를 빵에 끼워 먹어요', 30] },
  { key: 'mx', cont: '북아메리카', name: '멕시코', greet: '¡Hola! (올라)', desc: '선인장이 자라는 사막', culture: '옛 문명의 계단 피라미드와 매콤한 타코, 알록달록한 축제의 나라예요.',
    land: { x0: 12500, x1: 18500, z0: -2000, z1: 2500 }, ground: 0xc9a66b, beach: 0xe0cc9a, mc: '#b0905a', tree: 'cactus', nt: 140,
    cities: [{ id: 14, name: '산타 루나', cx: 15500, cz: 200, n: 6, theme: 'old', sub: '멕시코 · 알록달록한 옛 마을' }],
    ap: { name: '산타 루나 공항', x: 17200, z: -1200 }, lm: { k: 'stepPyr', x: 13800, z: -700, name: '계단 피라미드' }, an: [], food: ['🌮', '타코', '옥수수 또르띠야에 고기와 채소를 싸 먹어요', 25] },
  // ---- 남아메리카 ----
  { key: 'pe', cont: '남아메리카', name: '페루', greet: '¡Hola! (올라)', desc: '높은 산과 옛 유적', culture: '높은 산 위의 돌 유적과 라마, 안데스 산맥의 나라예요.',
    land: { x0: 12500, x1: 15500, z0: 5000, z1: 14500 }, ground: 0x7f9a5a, beach: 0xd6c69a, mc: '#6f8a4c', tree: 'pine', nt: 90,
    cities: [{ id: 15, name: '잉카 밸리', cx: 14000, cz: 7500, n: 5, theme: 'pine', sub: '페루 · 산골 마을' }],
    ap: { name: '잉카 밸리 공항', x: 14500, z: 13200 }, lm: { k: 'terraces', x: 13500, z: 11000, name: '산 위의 계단식 유적' }, an: [['llama', 10, 13600, 9800, 500]], food: ['🐟', '세비체', '신선한 생선을 라임즙에 버무려요', 30] },
  { key: 'br', cont: '남아메리카', name: '브라질', greet: 'Olá! (올라)', desc: '해변과 열대 우림', culture: '둥근 바위산과 긴 해변, 삼바 축제와 축구의 나라예요.',
    land: { x0: 15500, x1: 19500, z0: 5000, z1: 14500 }, ground: 0x5f9a45, beach: 0xeadaa8, mc: '#4f8a3c', tree: 'jungle', nt: 220,
    cities: [{ id: 16, name: '아마레 비치', cx: 17500, cz: 7000, n: 7, theme: 'resort', sub: '브라질 · 해변 도시' }],
    ap: { name: '아마레 국제공항', x: 16200, z: 12000 }, lm: { k: 'sugarloaf', x: 19000, z: 9600, name: '둥근 바위산과 언덕 마을' }, an: [], food: ['🍖', '슈하스코', '큰 꼬치에 꿴 고기를 숯불에 구워요', 35] },
  // ---- 유럽 ----
  { key: 'uk', cont: '유럽', name: '영국', greet: 'Hello! (헬로)', desc: '안개 낀 초록 섬', culture: '커다란 시계탑과 빨간 2층 버스, 홍차의 나라예요.',
    land: { x0: -23500, x1: -21000, z0: -11500, z1: -7000 }, ground: 0x6f9a55, beach: 0xcdbb8c, mc: '#5f8a4c', tree: 'decid', nt: 70,
    cities: [{ id: 17, name: '로열 브릿지', cx: -22200, cz: -9800, n: 6, theme: 'old', sub: '영국 · 벽돌 거리' }],
    ap: { name: '로열 브릿지 공항', x: -23200, z: -7600 }, lm: { k: 'clock', x: -21700, z: -8300, name: '커다란 시계탑' }, an: [], food: ['🐟', '피시 앤 칩스', '튀긴 생선과 감자튀김을 같이 먹어요', 25] },
  { key: 'eu', cont: '유럽', name: '프랑스', greet: 'Bonjour! (봉주르)', desc: '카페와 철탑의 거리', culture: '높은 철탑과 거리 카페, 빵과 미술관의 나라예요.',
    land: { x0: -20500, x1: -16500, z0: -11500, z1: -7000 }, ground: 0x76a05a, beach: 0xcdbb8c, mc: '#668f4f', tree: 'decid', nt: 90,
    cities: [{ id: 12, name: '벨몬트', cx: -18500, cz: -9500, n: 7, theme: 'old', sub: '프랑스 · 붉은 벽돌 구시가지' }],
    ap: { name: '벨몬트 공항', x: -20200, z: -7800 }, lm: { k: 'eiffel', x: -17300, z: -8000, name: '높은 철탑과 거리 카페' }, an: [], food: ['🥐', '크루아상과 바게트', '버터 향 가득한 빵을 커피와 먹어요', 20] },
  { key: 'it', cont: '유럽', name: '이탈리아', greet: 'Ciao! (차오)', desc: '오래된 유적과 언덕', culture: '옛 원형 경기장과 피자, 젤라토의 나라예요.',
    land: { x0: -18500, x1: -14500, z0: -7000, z1: -3000 }, ground: 0x8aa25e, beach: 0xd9c79a, mc: '#7a9250', tree: 'cypress', nt: 90,
    cities: [{ id: 18, name: '비아 로사', cx: -17000, cz: -5200, n: 6, theme: 'old', sub: '이탈리아 · 돌길 옛 도시' }],
    ap: { name: '비아 로사 공항', x: -18200, z: -3700 }, lm: { k: 'colosseum', x: -15700, z: -4300, name: '옛 원형 경기장' }, an: [], food: ['🍕', '피자와 젤라토', '얇은 화덕 피자와 쫀득한 아이스크림이에요', 25] },
  { key: 'ru', cont: '유럽', name: '러시아', greet: 'Привет! (프리벳)', desc: '눈 덮인 숲', culture: '알록달록한 양파 모양 지붕과 긴 겨울, 눈 덮인 숲의 나라예요.',
    land: { x0: -10000, x1: 5000, z0: -17500, z1: -12500 }, ground: 0xe6edf2, beach: 0xc9d2d8, mc: '#d8e2ea', tree: 'snowpine', nt: 260,
    cities: [{ id: 19, name: '스노우그라드', cx: -3000, cz: -15000, n: 6, theme: 'old', sub: '러시아 · 눈의 도시' }],
    ap: { name: '스노우그라드 공항', x: 2000, z: -15800 }, lm: { k: 'onion', x: -1200, z: -14000, name: '양파 지붕 성당' }, an: [], food: ['🍲', '보르시', '빨간 비트로 끓인 따뜻한 수프예요', 25] },
  // ---- 아시아 ----
  { key: 'cn', cont: '아시아', name: '중국', greet: '你好! (니하오)', desc: '긴 성벽과 대나무 숲', culture: '끝없이 이어진 성벽과 붉은 누각, 판다와 만두의 나라예요.',
    land: { x0: -14500, x1: -7000, z0: -12000, z1: -5500 }, ground: 0x86a05a, beach: 0xd6c69a, mc: '#76904c', tree: 'bamboo', nt: 160,
    cities: [{ id: 20, name: '롱청', cx: -11000, cz: -9000, n: 7, theme: 'old', sub: '중국 · 용의 도시' }],
    ap: { name: '롱청 공항', x: -13800, z: -6500 }, lm: { k: 'wall', x: -9000, z: -7200, name: '긴 성벽과 붉은 누각' }, an: [['panda', 6, -9300, -6600, 160]], food: ['🥟', '딤섬과 만두', '얇은 피에 소를 넣고 쪄 먹어요', 20] },
  { key: 'jp', cont: '아시아', name: '일본', greet: 'こんにちは! (곤니치와)', desc: '벚꽃과 설산의 섬', culture: '벚꽃과 오층탑, 붉은 문, 눈 덮인 높은 산의 나라예요.',
    land: { x0: 6500, x1: 10500, z0: -11500, z1: -4500 }, ground: 0x7aa25a, beach: 0xd6c69a, mc: '#6a924c', tree: 'cherry', nt: 150,
    cities: [{ id: 21, name: '사쿠라 시', cx: 8500, cz: -8500, n: 7, theme: 'modern', sub: '일본 · 벚꽃 도시' }],
    ap: { name: '사쿠라 공항', x: 7000, z: -10700 }, lm: { k: 'japan', x: 7600, z: -6700, name: '오층탑과 붉은 문, 설산' }, an: [['deer', 8, 7900, -6200, 220]], food: ['🍣', '스시와 라멘', '밥 위에 생선을 올린 초밥과 따끈한 국수예요', 35] },
  { key: 'in', cont: '아시아', name: '인도', greet: 'नमस्ते! (나마스테)', desc: '흰 궁전과 야자수', culture: '흰 대리석 돔 궁전과 향신료 가득한 커리의 나라예요.',
    land: { x0: -13000, x1: -7000, z0: -1000, z1: 5500 }, ground: 0xb8a060, beach: 0xe0cc9a, mc: '#a08c50', tree: 'palm', nt: 130,
    cities: [{ id: 22, name: '라자푸르', cx: -10000, cz: 1000, n: 6, theme: 'old', sub: '인도 · 향신료 시장 도시' }],
    ap: { name: '라자푸르 공항', x: -12600, z: 4200 }, lm: { k: 'taj', x: -8300, z: 3300, name: '흰 대리석 돔 궁전' }, an: [['elephant', 4, -8800, 1600, 260]], food: ['🍛', '커리와 난', '향신료로 끓인 커리를 화덕 빵에 찍어 먹어요', 25] },
  // ---- 아프리카 ----
  { key: 'eg', cont: '아프리카', name: '이집트', greet: 'مرحبا! (마르하반)', desc: '모래 사막과 피라미드', culture: '사막 위 거대한 피라미드와 스핑크스, 낙타의 나라예요.',
    land: { x0: -21000, x1: -15000, z0: -1500, z1: 4000 }, ground: 0xd8c08a, beach: 0xe6d4a4, mc: '#c4ac76', tree: 'palm', nt: 60,
    cities: [{ id: 23, name: '나일 시티', cx: -17000, cz: 2600, n: 5, theme: 'sub', sub: '이집트 · 강가의 도시' }],
    ap: { name: '나일 공항', x: -15600, z: 1200 }, lm: { k: 'pyramids', x: -19300, z: 400, name: '피라미드와 스핑크스' }, an: [['camel', 8, -18600, 1600, 400]], food: ['🍚', '코샤리', '쌀·렌틸콩·파스타에 토마토 소스를 얹어요', 15] },
  { key: 'ke', cont: '아프리카', name: '케냐', greet: 'Jambo! (잠보)', desc: '넓은 초원 사바나', culture: '아카시아 나무가 선 초원과 기린·코끼리·얼룩말의 나라예요.',
    land: { x0: -21000, x1: -15000, z0: 4000, z1: 10500 }, ground: 0xc8b464, beach: 0xdcca96, mc: '#b4a050', tree: 'acacia', nt: 130,
    cities: [{ id: 24, name: '사바나 타운', cx: -17000, cz: 8500, n: 5, theme: 'sub', sub: '케냐 · 초원의 마을' }],
    ap: { name: '사바나 공항', x: -15600, z: 5400 }, lm: { k: 'safari', x: -18800, z: 6600, name: '사파리 캠프와 눈 덮인 산' }, an: [['giraffe', 7, -19200, 7400, 700], ['elephant', 5, -18400, 5600, 600], ['zebra', 9, -19600, 8800, 600]], food: ['🍖', '냐마초마', '숯불에 구운 고기를 옥수수 반죽과 먹어요', 20] },
  // ---- 오세아니아 ----
  { key: 'au', cont: '오세아니아', name: '호주', greet: "G'day! (그다이)", desc: '붉은 흙의 아웃백', culture: '붉은 사막 한가운데 거대한 바위와 캥거루의 나라예요.',
    land: { x0: 3500, x1: 9500, z0: 10500, z1: 16500 }, ground: 0xc8743c, beach: 0xe6cf9a, mc: '#b4643a', tree: 'euca', nt: 120,
    cities: [{ id: 25, name: '선샤인 베이', cx: 7000, cz: 11800, n: 7, theme: 'modern', sub: '호주 · 바닷가 도시' }],
    ap: { name: '선샤인 공항', x: 4100, z: 11300 }, lm: { k: 'monolith', x: 5600, z: 15000, name: '붉은 거대 바위' }, an: [['kangaroo', 10, 6200, 14000, 900]], food: ['🥧', '미트파이', '다진 고기를 넣어 구운 파이예요', 20] },
  { key: 'isl', cont: '오세아니아', name: '남쪽 섬나라', greet: 'Bula! (불라)', desc: '야자수 해변', culture: '바다 위 오두막과 야자수, 코코넛의 섬나라예요.',
    land: { x0: -2600, x1: 2600, z0: 5600, z1: 9600 }, ground: 0x86b85a, beach: 0xeadaa8, mc: '#6f9e52', tree: 'palm', nt: 110,
    cities: [{ id: 13, name: '팜 아일랜드', cx: 0, cz: 7600, n: 7, theme: 'resort', sub: '남쪽 섬나라 · 야자수 해변' }],
    ap: { name: '팜 아일랜드 공항', x: -1800, z: 6300 }, lm: { k: 'bungalow', x: 900, z: 9600, name: '바다 위 오두막' }, an: [], food: ['🥥', '코코넛과 열대 과일', '시원한 코코넛 물과 망고를 먹어요', 15] },
  // ---- 남극 ----
  { key: 'aq', cont: '남극', name: '남극', greet: '남극 기지에 온 걸 환영해요', desc: '끝없는 얼음 땅', culture: '얼음과 펭귄, 과학자들의 연구 기지만 있는 하얀 대륙이에요.',
    land: { x0: -16000, x1: 16000, z0: 18500, z1: 22000 }, ground: 0xf2f6f9, beach: 0xd8e4ec, mc: '#eef3f7', tree: '', nt: 0,
    cities: [], ap: { name: '남극 기지 활주로', x: -2600, z: 19500 }, lm: { k: 'station', x: 200, z: 19700, name: '남극 연구 기지' }, an: [['penguin', 14, 600, 18800, 260], ['penguin', 10, 3200, 18800, 260]], food: ['🍵', '뜨거운 수프', '연구원들이 끓여 준 몸 녹이는 수프예요', 10] },
];
const CONTS = ['아시아', '유럽', '아프리카', '북아메리카', '남아메리카', '오세아니아', '남극'];
for (const A of ABROAD){
  LAND.push({ ...A.land }); ABROAD_BOX.push({ ...A.land, mc: A.mc });
  for (const d of A.cities){ const g = makeGrid(d.id, d.name, d.cx, d.cz, d.n, { theme: d.theme, old: d.theme === 'old', modern: d.theme === 'modern', sub2: d.sub, gws: [], abroad: A.key }); NEWG.push(g); CITIES.push(g); }
}
const abroadAt = (x, z, m = 0) => ABROAD.find(A => x > A.land.x0 - m && x < A.land.x1 + m && z > A.land.z0 - m && z < A.land.z1 + m) || null;
const landKey = (x, z) => { const A = abroadAt(x, z, 400); return A ? A.key : 'home'; };

// ---------- 여객기 ----------
Object.assign(CAR_T, { plane: { L: 36, W: 34, h1: 3.2, h2: 7, cabL: 4, cabO: 15, wr: .3, vmax: 230, acc: 20, hp: 2500, name: '여객기', eng: .18, fly: true, plane: true, nowheel: true, dz: 15.5, dy: 1.6 } });
CAR_KEYS.push('plane');
function planeGeo(paint){
  const key = 'plane' + paint; if (carGeoCache.has(key)) return carGeoCache.get(key);
  const g = new GeoBuilder(), gl = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder(), P = col(paint), Wt = col(0xf4f5f7), Gy = col(0xb4bac2), D = col(0x25282d);
  g.add(new THREE.CylinderGeometry(2.1, 2.1, 30, 20), M4(0, 3.6, 0, Math.PI / 2, 0, 0), Wt);
  g.add(new THREE.SphereGeometry(1, 20, 12), M4(0, 3.6, 15, 0, 0, 0, 2.1, 2.1, 3.4), Wt);
  g.add(new THREE.SphereGeometry(1, 16, 10), M4(0, 3.9, -15, 0, 0, 0, 2.1, 1.9, 4.4), Wt);
  g.add(new THREE.BoxGeometry(4.3, .5, 26), M4(0, 2.0, 0), P);
  for (const s of [-1, 1]){
    g.add(new THREE.BoxGeometry(.08, .5, 28), M4(s * 2.08, 3.3, 0), P);
    g.add(new THREE.BoxGeometry(16, .5, 5.2), M4(s * 9.4, 2.6, -1, 0, s * .45, 0), Gy);
    g.add(new THREE.CylinderGeometry(1.1, 1.0, 4.6, 14), M4(s * 7.2, 1.6, 1.8, Math.PI / 2, 0, 0), Gy); g.add(new THREE.CylinderGeometry(.9, .9, .2, 14), M4(s * 7.2, 1.6, 4.1, Math.PI / 2, 0, 0), D);
    g.add(new THREE.BoxGeometry(6, .3, 2.6), M4(s * 3.8, 4.2, -15.5, 0, s * .45, 0), Gy);
    g.add(new THREE.BoxGeometry(.4, 1.6, .4), M4(s * 2.4, .8, -1.5), D); g.add(new THREE.CylinderGeometry(.55, .55, .5, 10), M4(s * 2.4, .45, -1.5, 0, 0, Math.PI / 2), D);
    lg.add(new THREE.SphereGeometry(.22, 6, 4), M4(s * 16.6, 2.7, -4.6), s > 0 ? col(0x2aff6a) : col(0xff2a2a));
    gl.add(new THREE.BoxGeometry(.06, .45, 24), M4(s * 2.06, 4.2, -.5), D);
  }
  g.add(new THREE.BoxGeometry(.5, 7, 5.4), M4(0, 7.6, -16.6, -.35, 0, 0), P);
  g.add(new THREE.BoxGeometry(.4, 1.5, .4), M4(0, .75, 12), D); g.add(new THREE.CylinderGeometry(.45, .45, .5, 10), M4(0, .4, 12, 0, 0, Math.PI / 2), D);
  gl.add(new THREE.BoxGeometry(2.6, .7, .3), M4(0, 4.5, 17.6, -.6, 0, 0), D);
  lg.add(new THREE.SphereGeometry(.25, 6, 4), M4(0, 11, -19), col(0xfff6d8));
  bg.add(new THREE.SphereGeometry(.3, 6, 4), M4(0, 5.8, -6), col(0xff2020));
  const r = { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build() }; carGeoCache.set(key, r); return r;
}
const carGeoA2 = carGeo;
carGeo = function(type, paint){ if (type === 'plane') return planeGeo(paint); return carGeoA2(type, paint); };
const createCarA2 = createCar;
createCar = function(type, x, z, yaw, opts = {}){
  const c = createCarA2(type, x, z, yaw, type === 'plane' ? { ...opts, special: true } : opts);
  if (type === 'plane'){ c.hr = { vy: 0, spool: 0, crashed: false, told: true }; if (c.drv) c.drv.visible = false; }
  return c;
};
function planeStep(c, dt, thr, st, lift, driven){
  const H = c.hr || (c.hr = { vy: 0, spool: 0, crashed: false, told: true });
  H.spool = damp(H.spool, driven && !c.dead ? 1 : 0, 1.2, dt);
  let fl = heliFloor(c.x, c.z, c.y + .3);
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); let vF = c.vx * fx + c.vz * fz, vR = -c.vx * fz + c.vz * fx;
  const alt = c.y - fl, air = alt > .6;
  if (c.dead){ if (!H.crashed){ H.vy -= 14 * dt; c.yaw += dt * .8; if (rand() < .8) FXN.emit(c.x, c.y + 4, c.z, RR(-1, 1), 2, RR(-1, 1), 2.5, 2, 7, C_SMOKE, .7, -.3, 1); } else { vF = vR = 0; H.vy = 0; } }
  else if (driven && H.spool > .6){
    if (air){ vF = damp(vF, 72 + Math.max(0, thr) * (c.t.vmax - 72) - Math.max(0, -thr) * 12, .3, dt); vR = damp(vR, 0, 1.4, dt); c.yaw -= st * .5 * dt;
      H.vy = damp(H.vy, lift > 0 ? lift * 24 : lift < 0 ? (alt < 30 ? -6 : -24) : (vF < 64 ? -5 : 0), 1.1, dt); }
    else { vF = damp(vF, thr > .05 ? thr * 100 : thr < -.05 ? 0 : vF, thr > .05 ? .32 : thr < -.05 ? 1.1 : .05, dt); vR = damp(vR, 0, 6, dt); c.yaw -= st * (Math.abs(vF) < 25 ? .55 : .14) * dt;
      H.vy = lift > 0 && vF > 55 ? 7 : 0;
      if (lift > 0 && vF <= 55 && !H.told2){ H.told2 = true; notify('속도를 시속 200km 넘게 올린 뒤 상승하세요', 3); } }
  } else if (!driven && air){ vF = damp(vF, 55, .3, dt); vR = damp(vR, 0, 1, dt); H.vy = damp(H.vy, -22, .5, dt); }
  else { vF = damp(vF, 0, .7, dt); vR = damp(vR, 0, 3, dt); H.vy = air ? H.vy - 10 * dt : 0; }
  const nfx = Math.sin(c.yaw), nfz = Math.cos(c.yaw); c.vx = nfx * vF - nfz * vR; c.vz = nfz * vF + nfx * vR;
  const ox = c.x, oz = c.z, oy = c.y; c.x += c.vx * dt; c.z += c.vz * dt; c.y += H.vy * dt;
  heliWalls(c, oy, 6);
  if (mountY(c.x, c.z) > oy + 3){ c.x = ox; c.z = oz; const sp = Math.hypot(c.vx, c.vz); if (sp > 8) carDamage(c, (sp - 8) * 8, null); c.vx *= -.2; c.vz *= -.2; }
  fl = heliFloor(c.x, c.z, oy + .3);
  if (c.y < fl){ const imp = -H.vy;
    if (c.dead){ if (!H.crashed){ H.crashed = true; fxExplosion(c.x, fl + 2, c.z); sfx('boom', c.x, c.z); explosionDamage(c.x, c.z, 16, c.lastHit || null, c); scorchMark(c.x, c.z); } }
    else if (!driven && imp > 15) carDamage(c, 99999, null);
    else if (imp > 9){ carDamage(c, (imp - 9) * 40, null); sfx('crash', c.x, c.z, 1); }
    c.y = fl; H.vy = Math.max(0, H.vy); }
  c.y = Math.min(c.y, 3000); c.x = clamp(c.x, WB.x0 + 200, WB.x1 - 200); c.z = clamp(c.z, WB.z0 + 200, WB.z1 - 200);
  c.vF = vF; const a2 = c.y > fl + .6 && !c.dead;
  c.pitch = damp(c.pitch, a2 ? clamp(-H.vy * .018, -.25, .2) : (vF > 45 && lift > 0 ? -.1 : 0), 2, dt);
  c.roll = damp(c.roll, a2 ? clamp(st * .45, -.5, .5) : 0, 2, dt); c.slope = 0; c.steer = st;
  if (driven && H.spool > .6 && Math.abs(vF) > 20 && rand() < .5) for (const s of [-1, 1]){ const bx = c.x + nfx * 1.8 + nfz * s * 7.2, bz = c.z + nfz * 1.8 - nfx * s * 7.2; FXN.emit(bx - nfx * 3, c.y + 1.6, bz - nfz * 3, -nfx * 3, 0, -nfz * 3, .6, .5, 1.6, C_WSMOKE, .25, 0, 1); }
  syncCar(c);
}
const heliStepA2 = heliStep;
heliStep = function(c, dt, thr, st, lift, driven){ if (c.t.plane) return planeStep(c, dt, thr, st, lift, driven); return heliStepA2(c, dt, thr, st, lift, driven); };

// ---------- 도형 도우미 ----------
const _q4 = new THREE.Quaternion(), _up4 = new THREE.Vector3(0, 1, 0), _d4 = new THREE.Vector3();
const gBox = (g, w, h, d, x, y, z, c, rx = 0, ry = 0, rz = 0) => g.add(new THREE.BoxGeometry(w, h, d), M4(x, y, z, rx, ry, rz), col(c));
const gCyl = (g, r1, r2, h, x, y, z, c, seg = 10, rx = 0, ry = 0, rz = 0) => g.add(new THREE.CylinderGeometry(r1, r2, h, seg), M4(x, y, z, rx, ry, rz), col(c));
const gCone = (g, r, h, x, y, z, c, seg = 8, ry = 0) => g.add(new THREE.ConeGeometry(r, h, seg), M4(x, y, z, 0, ry, 0), col(c));
const gSph = (g, x, y, z, sx, sy, sz, c, seg = 14) => g.add(new THREE.SphereGeometry(1, seg, Math.max(6, seg >> 1)), M4(x, y, z, 0, 0, 0, sx, sy, sz), col(c));
function gBeam(g, ax, ay, az, bx, by, bz, w, c){ _d4.set(bx - ax, by - ay, bz - az); const L = _d4.length(); _q4.setFromUnitVectors(_up4, _d4.normalize());
  g.add(new THREE.BoxGeometry(w, L, w), new THREE.Matrix4().compose(new THREE.Vector3((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2), _q4, new THREE.Vector3(1, 1, 1)), col(c)); }
const xbox = (x0, x1, z0, z1, h) => XB.push({ x0, x1, z0, z1, h });
function snowPeak(g, x, z, r, h, c){ gCone(g, r, h, x, h / 2 - 6, z, c, 9); const hc = h * .3; gCone(g, r * .3 * 1.03, hc * 1.03, x, h - 6 - hc / 2 + .5, z, 0xf4f7fa, 9); MOUNTS.push({ x, z, r: r * .92, h }); }

// ---------- 랜드마크 ----------
const LMB = {
  statue(g, x, z){ gBox(g, 24, 4, 24, x, 2, z, 0x9a948a); gBox(g, 14, 22, 14, x, 15, z, 0xb8b0a2); gBox(g, 16, 2, 16, x, 27, z, 0xa39c90);
    const G = 0x6fae9a; gCyl(g, 3.2, 6.5, 26, x, 41, z, G, 14); gSph(g, x, 55.5, z, 3.4, 3, 3.4, G); gSph(g, x, 59.4, z, 2.1, 2.5, 2.1, G);
    for (let k = 0; k < 7; k++){ const a = k / 7 * 6.283; gCone(g, .4, 2.6, x + Math.cos(a) * 2.2, 62.4, z + Math.sin(a) * 2.2, G, 4); }
    gBeam(g, x + 2.6, 56, z, x + 5.4, 68, z, 1.6, G); gCyl(g, 1.5, .8, 3, x + 5.6, 69.6, z, 0xd8b04a, 10); gSph(g, x + 5.6, 71.8, z, 1.4, 2, 1.4, 0xffc34a, 8);
    gBox(g, 2.4, 3.4, .9, x - 3.2, 50, z + 2.6, G); xbox(x - 12, x + 12, z - 12, z + 12, 28); },
  stepPyr(g, x, z){ for (let i = 0; i < 9; i++){ const w = 64 - i * 6; gBox(g, w, 3.6, w, x, 1.8 + i * 3.6, z, i % 2 ? 0xb8a684 : 0xc4b28e); }
    gBox(g, 12, 7, 12, x, 35.9, z, 0xa8966f); gBox(g, 4, 4, .4, x, 34.4, z + 6.1, 0x3a3226); gBox(g, 10, 1, 41.5, x, 16.2, z + 19, 0x9c8a66, .895);
    xbox(x - 32, x + 32, z - 32, z + 32, 36); },
  terraces(g, x, z){ for (let i = 0; i < 6; i++){ const w = 170 - i * 22; gBox(g, w, 5, w * .8, x, 2.5 + i * 5, z, i % 2 ? 0x6e8f4a : 0x7d9c56); gBox(g, w + .8, 1.2, w * .8 + .8, x, 4.6 + i * 5, z, 0x8d877c); }
    for (let k = 0; k < 10; k++){ const hx = x + (k % 5 - 2) * 11, hz = z + (Math.floor(k / 5) - .5) * 15; gBox(g, 6, 3.4, 5, hx, 31.7, hz, 0x8a847a); gCone(g, 4.6, 3, hx, 34.9, hz, 0x7a6a4a, 4, Math.PI / 4); }
    snowPeak(g, x + 30, z - 210, 120, 240, 0x5d7a45); xbox(x - 85, x + 85, z - 68, z + 68, 30); },
  sugarloaf(g, x, z){ gSph(g, x, 0, z, 70, 170, 80, 0x6b6e5e, 16); gSph(g, x - 170, 0, z + 140, 45, 95, 50, 0x6f725f, 14); MOUNTS.push({ x, z, r: 74, h: 176 }, { x: x - 170, z: z + 140, r: 48, h: 100 });
    for (let k = 0; k < 16; k++){ const px = x - 340 - (k % 8) * 24, pz = z + 300 + Math.floor(k / 8) * 26; gCyl(g, .08, .08, 2.4, px, 1.2, pz, 0xeeeeee, 5); gCone(g, 1.9, .8, px, 2.6, pz, [0xe74c3c, 0xf1c40f, 0x2ecc71, 0x3498db][k % 4], 8); }
    const HC = [0xe74c3c, 0xf39c12, 0x27ae60, 0x2980b9, 0x8e44ad, 0xf1c40f, 0xecf0f1];
    for (let k = 0; k < 48; k++){ const r = Math.floor(k / 8), hx = x - 560 + (k % 8) * 11 + (r % 2) * 4, hz = z - 240 + r * 11, hh = 3.2 + r * 2.4; gBox(g, 9, hh, 9, hx, hh / 2, hz, HC[(k * 5) % 7]); }
    xbox(x - 566, x - 470, z - 246, z - 168, 18); },
  clock(g, x, z){ gBox(g, 13, 72, 13, x, 36, z, 0xcdb27a); gBox(g, 14.4, 16, 14.4, x, 64, z, 0xc2a66c);
    for (const [dx, dz] of [[0, 7.25], [0, -7.25], [7.25, 0], [-7.25, 0]]){ const xf = dx !== 0;
      gCyl(g, 4.6, 4.6, .3, x + dx, 64, z + dz, 0xf4efe0, 20, xf ? 0 : Math.PI / 2, 0, xf ? Math.PI / 2 : 0);
      gBox(g, xf ? .2 : .5, 3.6, xf ? .5 : .2, x + dx * 1.03, 65.4, z + dz * 1.03, 0x222222); gBox(g, xf ? .2 : 2.6, xf ? .5 : .5, xf ? 2.6 : .2, x + dx * 1.03, 64, z + dz * 1.03, 0x222222); }
    gCone(g, 10, 22, x, 83, z, 0x4f5a52, 4, Math.PI / 4); gCyl(g, .3, .3, 6, x, 97, z, 0xd8b04a, 6);
    gBox(g, 90, 20, 22, x - 58, 10, z, 0xc8ad74); for (let k = 0; k < 9; k++) gCone(g, 2.6, 8, x - 100 + k * 10.5, 24, z, 0x55605a, 4, Math.PI / 4);
    xbox(x - 7, x + 7, z - 7, z + 7, 80); xbox(x - 103, x - 13, z - 11, z + 11, 20); },
  eiffel(g, x, z){ const C = 0x6b5a46;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]){ gBeam(g, x + sx * 24, 0, z + sz * 24, x + sx * 8, 46, z + sz * 8, 3.4, C); gBeam(g, x + sx * 8, 46, z + sz * 8, x + sx * 3, 90, z + sz * 3, 2.2, C);
      gBeam(g, x + sx * 24, 0, z + sz * 24, x + sx * 8, 46, z - sz * 8 * 0, 1, C); xbox(x + sx * 24 - 4, x + sx * 24 + 4, z + sz * 24 - 4, z + sz * 24 + 4, 30); }
    for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) gBeam(g, x + sx * 18.4 + sz * 18.4, 16, z + sz * 18.4 + sx * 18.4, x + sx * 18.4 - sz * 18.4, 16, z + sz * 18.4 - sx * 18.4, 1.2, C);
    gBox(g, 36, 2.4, 36, x, 30, z, C); gBox(g, 18, 2, 18, x, 60, z, C); gBox(g, 9, 1.6, 9, x, 90, z, C); gCone(g, 4.4, 36, x, 108, z, C, 4, Math.PI / 4); gCyl(g, .3, .3, 10, x, 131, z, C, 6);
    for (let k = 0; k < 8; k++){ const tx = x + 46 + (k % 4) * 7, tz = z - 12 + Math.floor(k / 4) * 9; gCyl(g, .7, .7, .1, tx, 1.1, tz, 0xf2f2f2, 10); gCyl(g, .08, .08, 1.1, tx, .55, tz, 0x333333, 5); gCyl(g, .06, .06, 2.6, tx, 1.3, tz, 0x555555, 4); gCone(g, 1.8, .7, tx, 2.9, tz, k % 2 ? 0xc0392b : 0x2e5e8e, 8); } },
  colosseum(g, x, z){ const R = 58, N = 40;
    for (let t = 0; t < 3; t++) for (let i = 0; i < N; i++){ if (t === 2 && i > 22 && i < 34) continue; const a = i / N * 6.283, a2 = (i + .5) / N * 6.283;
      gBox(g, 3, 11, 4.2, x + Math.cos(a) * R, 5.5 + t * 11, z + Math.sin(a) * R, t % 2 ? 0xcdb99a : 0xd6c3a2, 0, -a - Math.PI / 2);
      gBox(g, 9.6, 2, 4.4, x + Math.cos(a2) * R, 10 + t * 11, z + Math.sin(a2) * R, 0xc7b393, 0, -a2 - Math.PI / 2); }
    gCyl(g, R - 6, R - 6, .3, x, .15, z, 0xb89a6a, 32); xbox(x - R - 3, x + R + 3, z - R - 3, z + R + 3, 33); },
  onion(g, x, z){ gBox(g, 40, 14, 40, x, 7, z, 0xb0403a); gBox(g, 40.4, 1.2, 40.4, x, 14.6, z, 0xe8e0cc);
    const tw = (tx, tz, r, h, c, c2) => { gCyl(g, r, r, h, tx, 14 + h / 2, tz, 0xd8c8a8, 12); gSph(g, tx, 14 + h + r * 1.1, tz, r * 1.35, r * 1.5, r * 1.35, c); gCone(g, r * .5, r * 1.6, tx, 14 + h + r * 2.9, tz, c2, 8); gCyl(g, .15, .15, 3, tx, 14 + h + r * 4, tz, 0xd8b04a, 4); };
    tw(x, z, 6, 30, 0xd8b04a, 0xd8b04a); tw(x - 13, z - 13, 3.6, 16, 0x2e86de, 0xf5f5f5); tw(x + 13, z - 13, 3.6, 16, 0x27ae60, 0xf1c40f); tw(x - 13, z + 13, 3.6, 16, 0xe74c3c, 0x27ae60); tw(x + 13, z + 13, 3.6, 16, 0xf39c12, 0x8e44ad);
    xbox(x - 20, x + 20, z - 20, z + 20, 60); },
  japan(g, x, z){ for (let i = 0; i < 5; i++){ const w = 11 - i * 1.4, y = i * 6.2; gBox(g, w, 4.4, w, x, y + 2.2, z, 0x8b2e1e); gCone(g, w * 1.15, 2.4, x, y + 5.6, z, 0x2f3236, 4, Math.PI / 4); }
    gCyl(g, .25, .25, 8, x, 35, z, 0xd8b04a, 6); xbox(x - 6, x + 6, z - 6, z + 6, 32);
    const tx = x - 34; for (const s of [-1, 1]) gCyl(g, .7, .8, 9, tx, 4.5, z + s * 5, 0xd4402a, 10); gBox(g, 1.6, 1, 15, tx, 9.4, z, 0x222222); gBox(g, 1.2, .8, 14, tx, 8.6, z, 0xd4402a); gBox(g, .9, .7, 11.4, tx, 7.4, z, 0xd4402a);
    gBox(g, 30, .3, 4, x - 18, .15, z, 0xb8a888); snowPeak(g, x + 2100, z + 1100, 640, 520, 0x5f6e7a); },
  wall(g, x, z){ let prev = null; const z0 = -11300;
    for (let px = -14000; px <= -7400; px += 40){ const zz = z0 + Math.sin(px * .004) * 90;
      if (prev){ const dx = px - prev[0], dz = zz - prev[1], L = Math.hypot(dx, dz), a = Math.atan2(dz, dx), mx = (px + prev[0]) / 2, mz = (zz + prev[1]) / 2;
        gBox(g, L + 1, 7, 6, mx, 3.5, mz, 0x9a8c74, 0, -a); gBox(g, L + 1, 1.2, 6.8, mx, 7.6, mz, 0x8a7c64, 0, -a); xbox(Math.min(px, prev[0]) - 3, Math.max(px, prev[0]) + 3, Math.min(zz, prev[1]) - 3, Math.max(zz, prev[1]) + 3, 8); }
      if (Math.round((px + 14000) / 40) % 6 === 0){ gBox(g, 10, 13, 10, px, 6.5, zz, 0x8f8168); gBox(g, 11.4, 1.4, 11.4, px, 13.7, zz, 0x7a6c56); }
      prev = [px, zz]; }
    gBox(g, 26, 1.6, 20, x, .8, z, 0x9a9590); for (const sx of [-1, 1]) for (const sz of [-1, 1]) gCyl(g, .6, .6, 8, x + sx * 10, 5.6, z + sz * 7, 0xc0392b, 10);
    gBox(g, 22, 2, 16, x, 10.2, z, 0xb03a2e); gCone(g, 19, 5, x, 13.7, z, 0x2f5d4a, 4, Math.PI / 4); gBox(g, 12, 3.4, 9, x, 17.2, z, 0xb03a2e); gCone(g, 11, 4, x, 20.9, z, 0x2f5d4a, 4, Math.PI / 4);
    for (let k = 0; k < 6; k++) gSph(g, x - 10 + k * 4, 8.2, z + 9.2, .55, .7, .55, 0xe8402a, 8); xbox(x - 13, x + 13, z - 10, z + 10, 22); },
  taj(g, x, z){ gBox(g, 90, .3, 90, x, .15, z, 0xeeeae2); gBox(g, 40, 26, 40, x, 13.3, z, 0xf6f3ec);
    for (const [dx, dz] of [[0, 20.1], [0, -20.1], [20.1, 0], [-20.1, 0]]) gBox(g, dx ? .5 : 12, 18, dx ? 12 : .5, x + dx, 11, z + dz, 0xd9d2c4);
    gCyl(g, 11, 11, 8, x, 30, z, 0xf6f3ec, 20); gSph(g, x, 40, z, 14, 17, 14, 0xfbfaf6, 20); gCone(g, 2.4, 9, x, 59, z, 0xd8b04a, 8);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]){ gCyl(g, 2, 2.6, 42, x + sx * 40, 21.3, z + sz * 40, 0xf6f3ec, 10); gSph(g, x + sx * 40, 43.6, z + sz * 40, 3.2, 3.6, 3.2, 0xfbfaf6, 10); gCyl(g, 3.4, 3.4, .8, x + sx * 40, 30, z + sz * 40, 0xe2ddd2, 10);
      gCyl(g, 3.6, 3.6, 3, x + sx * 12, 27.8, z + sz * 12, 0xf6f3ec, 10); gSph(g, x + sx * 12, 29.6, z + sz * 12, 3.6, 4.2, 3.6, 0xfbfaf6, 10); xbox(x + sx * 40 - 2.6, x + sx * 40 + 2.6, z + sz * 40 - 2.6, z + sz * 40 + 2.6, 44); }
    gBox(g, 8, .4, 130, x, .2, z + 115, 0x3f8fbf); gBox(g, 14, .3, 132, x, .1, z + 115, 0x7a7266);
    for (const s of [-1, 1]) for (let k = 0; k < 10; k++) gCone(g, 1.6, 6, x + s * 12, 3, z + 58 + k * 12, 0x2e6b3a, 8);
    xbox(x - 20, x + 20, z - 20, z + 20, 28); },
  pyramids(g, x, z){ for (const [dx, dz, h] of [[0, 0, 120], [-180, 150, 104], [-320, 270, 56]]){ const s = h * .79; gCone(g, s * 1.414, h, x + dx, h / 2, z + dz, 0xd8bd84, 4, Math.PI / 4); xbox(x + dx - s, x + dx + s, z + dz - s, z + dz + s, h); }
    const sx = x + 170, sz = z + 30, C = 0xc9a96a; gBox(g, 46, 12, 14, sx, 6, sz, C); gBox(g, 12, 14, 12, sx + 20, 13, sz, C); gBox(g, 10, 12, 13, sx + 22, 22, sz, 0xc2a062); gBox(g, 6, 8, 9, sx + 26.5, 21, sz, C);
    for (const s of [-1, 1]) gBox(g, 18, 3.6, 4, sx + 32, 1.8, sz + s * 4, C); xbox(sx - 23, sx + 41, sz - 8, sz + 8, 28); },
  safari(g, x, z){ for (let k = 0; k < 6; k++){ const a = k / 6 * 6.283, hx = x + Math.cos(a) * 22, hz = z + Math.sin(a) * 22; gCyl(g, 3.6, 3.6, 3.2, hx, 1.6, hz, 0xc89f6a, 12); gCone(g, 5, 3.4, hx, 4.9, hz, 0x9c7a3c, 12); xbox(hx - 3.6, hx + 3.6, hz - 3.6, hz + 3.6, 5); }
    gCyl(g, 7, 7, .4, x, .2, z, 0x8a6a3a, 16); snowPeak(g, x - 1300, z + 3000, 620, 460, 0x6a5a48); },
  monolith(g, x, z){ gSph(g, x, 0, z, 340, 92, 150, 0xb5502a, 12); MOUNTS.push({ x, z, r: 150, h: 96 }); xbox(x - 320, x + 320, z - 60, z + 60, 80); xbox(x - 230, x + 230, z - 115, z + 115, 70); xbox(x - 110, x + 110, z - 145, z + 145, 60); },
  bungalow(g, x, z){ gBox(g, 3, .3, 130, x, -.1, z + 62, 0x9c7a4c); LAND.push({ x0: x - 1.6, x1: x + 1.6, z0: z - 10, z1: z + 128 }); ABROAD_BOX.push({ x0: x - 1.6, x1: x + 1.6, z0: z - 10, z1: z + 128, mc: '#9c7a4c' });
    for (let k = 0; k < 6; k++){ const s = k % 2 ? 1 : -1, hx = x + s * 9, hz = z + 24 + Math.floor(k / 2) * 34;
      gBox(g, 9, .3, 9, hx, -.1, hz, 0x9c7a4c); for (const a of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) gCyl(g, .2, .2, 3, hx + a[0], -1.5, hz + a[1], 0x6b5a3a, 5);
      gBox(g, 6.4, 3, 6.4, hx, 1.5, hz, 0xc8a46a); gCone(g, 6.6, 3.2, hx, 4.6, hz, 0x9c7a3c, 4, Math.PI / 4); gBox(g, 6, .3, 3, x + s * 3, -.1, hz, 0x9c7a4c);
      LAND.push({ x0: Math.min(hx, x) - 4.5, x1: Math.max(hx, x) + 4.5, z0: hz - 4.5, z1: hz + 4.5 }); ABROAD_BOX.push({ x0: Math.min(hx, x) - 4.5, x1: Math.max(hx, x) + 4.5, z0: hz - 4.5, z1: hz + 4.5, mc: '#9c7a4c' }); xbox(hx - 3.2, hx + 3.2, hz - 3.2, hz + 3.2, 4.6); } },
  station(g, x, z){ const CC = [0xe0521f, 0xf2c230, 0x3a8fd0];
    for (let k = 0; k < 6; k++){ const cx = x + (k % 3) * 16, cz = z + Math.floor(k / 3) * 10; gBox(g, 12, 3.2, 3.4, cx, 1.6, cz, CC[k % 3]); xbox(cx - 6, cx + 6, cz - 1.7, cz + 1.7, 3.2); }
    gSph(g, x - 26, 0, z + 4, 9, 9, 9, 0xeef2f5, 16); xbox(x - 33, x - 19, z - 3, z + 11, 8); gCyl(g, .3, .3, 22, x + 52, 11, z, 0x9aa0a8, 6); gCyl(g, 3.2, .6, 1, x + 52, 22.5, z, 0xf4f4f4, 16, .6);
    for (let k = 0; k < 3; k++){ gCyl(g, .08, .08, 6, x - 8 + k * 4, 3, z - 10, 0x888888, 5); gBox(g, 1.8, 1.1, .05, x - 7 + k * 4, 5.3, z - 10, CC[k]); }
    for (let k = 0; k < 12; k++){ const bx = x - 5000 + k * 900 + (k % 3) * 120, bz = 17900 - (k % 4) * 140, r = 30 + (k % 5) * 9, h = 22 + (k % 3) * 10; gCone(g, r, h, bx, h / 2 - 3, bz, 0xf4f8fb, 5, k); MOUNTS.push({ x: bx, z: bz, r: r * .9, h: h + 3 }); } },
};

// ---------- 나무 (기후별) ----------
const TREES = {
  decid(g, x, z, s){ gCyl(g, .3 * s, .4 * s, 3 * s, x, 1.5 * s, z, 0x6b4a2e, 6); gSph(g, x, 4.4 * s, z, 2.6 * s, 2.3 * s, 2.6 * s, 0x4e8a3a, 8); },
  cherry(g, x, z, s){ gCyl(g, .3 * s, .4 * s, 3 * s, x, 1.5 * s, z, 0x5a3a2a, 6); gSph(g, x, 4.2 * s, z, 2.8 * s, 2.2 * s, 2.8 * s, 0xf2b6c6, 8); gSph(g, x + 1.2 * s, 5 * s, z + .6 * s, 1.6 * s, 1.4 * s, 1.6 * s, 0xf7c9d6, 7); },
  bamboo(g, x, z, s){ for (let k = 0; k < 5; k++){ const a = k * 1.3, r = .8 * s; gCyl(g, .12, .14, 9 * s, x + Math.cos(a) * r, 4.5 * s, z + Math.sin(a) * r, 0x6aa84f, 5); } gSph(g, x, 8.6 * s, z, 1.8 * s, 1.2 * s, 1.8 * s, 0x5f9a42, 7); },
  palm(g, x, z, s){ gBeam(g, x, 0, z, x + .8 * s, 7 * s, z + .4 * s, .45 * s, 0x8a6a46); for (let k = 0; k < 6; k++){ const a = k / 6 * 6.283; gBeam(g, x + .8 * s, 7 * s, z + .4 * s, x + .8 * s + Math.cos(a) * 3.4 * s, 5.8 * s, z + .4 * s + Math.sin(a) * 3.4 * s, .35 * s, 0x3f8f3a); } },
  acacia(g, x, z, s){ gCyl(g, .3 * s, .45 * s, 5 * s, x, 2.5 * s, z, 0x6b5236, 6); gCyl(g, 4.4 * s, 3.4 * s, 1 * s, x, 5.4 * s, z, 0x5a7a2e, 9); },
  cactus(g, x, z, s){ gCyl(g, .45 * s, .55 * s, 4 * s, x, 2 * s, z, 0x4f7a3a, 8); gBeam(g, x, 2 * s, z, x + 1.1 * s, 2 * s, z, .5 * s, 0x4f7a3a); gCyl(g, .3 * s, .3 * s, 1.6 * s, x + 1.2 * s, 2.7 * s, z, 0x4f7a3a, 6); },
  pine(g, x, z, s){ gCyl(g, .25 * s, .35 * s, 2 * s, x, 1 * s, z, 0x5a3e28, 6); gCone(g, 2 * s, 4 * s, x, 3.6 * s, z, 0x2f5a34, 7); gCone(g, 1.4 * s, 3.2 * s, x, 5.8 * s, z, 0x356a3a, 7); },
  snowpine(g, x, z, s){ gCyl(g, .25 * s, .35 * s, 2 * s, x, 1 * s, z, 0x5a3e28, 6); gCone(g, 2.1 * s, 4 * s, x, 3.6 * s, z, 0x2f4f3a, 7); gCone(g, 1.5 * s, 3.2 * s, x, 5.8 * s, z, 0xeef3f6, 7); },
  cypress(g, x, z, s){ gCyl(g, .2 * s, .3 * s, 1.4 * s, x, .7 * s, z, 0x5a3e28, 6); gSph(g, x, 4.6 * s, z, 1 * s, 4 * s, 1 * s, 0x2e5a32, 8); },
  euca(g, x, z, s){ gCyl(g, .3 * s, .4 * s, 5 * s, x, 2.5 * s, z, 0xd8d2c4, 6); gSph(g, x, 6.4 * s, z, 2.2 * s, 2.6 * s, 2.2 * s, 0x7f9a7a, 8); },
  jungle(g, x, z, s){ gCyl(g, .4 * s, .5 * s, 5 * s, x, 2.5 * s, z, 0x5a3e28, 6); gSph(g, x, 6 * s, z, 3.4 * s, 2.6 * s, 3.4 * s, 0x2f6b2a, 8); gSph(g, x + 2 * s, 5 * s, z - 1 * s, 2.2 * s, 2 * s, 2.2 * s, 0x3a7a30, 7); },
};

// ---------- 동물 ----------
const ANIM_GEO = {
  camel(g){ const C = 0xc8a26a; gSph(g, 0, 1.9, 0, .55, .6, 1.1, C); gSph(g, 0, 2.55, -.1, .42, .45, .5, C); gBeam(g, 0, 2.2, .8, 0, 2.95, 1.35, .32, C); gSph(g, 0, 3, 1.5, .22, .22, .42, C); for (const [a, b] of [[-.32, -.7], [.32, -.7], [-.32, .7], [.32, .7]]) gBox(g, .18, 1.6, .18, a, .8, b, C); },
  giraffe(g){ const C = 0xd9a54a, D = 0x8a5a2a; gSph(g, 0, 2.3, 0, .5, .55, .95, C); gBeam(g, 0, 2.5, .7, 0, 4.6, 1.2, .32, C); gSph(g, 0, 4.75, 1.35, .2, .22, .42, C); for (let k = 0; k < 6; k++) gSph(g, (k % 2 ? .45 : -.45), 2.3 + (k % 3 - 1) * .2, -.5 + k * .2, .12, .12, .12, D, 6); for (const [a, b] of [[-.3, -.6], [.3, -.6], [-.3, .6], [.3, .6]]) gBox(g, .16, 2.1, .16, a, 1.05, b, C); },
  elephant(g){ const C = 0x8a8a8a; gSph(g, 0, 2.1, 0, 1.1, 1, 1.55, C); gSph(g, 0, 2.5, 1.65, .72, .72, .72, C); for (const s of [-1, 1]){ gBox(g, .1, 1.1, .9, s * .78, 2.5, 1.45, 0x7a7a7a, 0, s * .4); gCone(g, .1, .7, s * .3, 1.9, 2.2, 0xf2efe6, 6); } gBeam(g, 0, 2.2, 2.2, 0, .5, 2.5, .3, C); for (const [a, b] of [[-.55, -.85], [.55, -.85], [-.55, .85], [.55, .85]]) gCyl(g, .3, .3, 1.5, a, .75, b, C, 8); },
  zebra(g){ const W = 0xf2f2f2, K = 0x1a1a1a; gSph(g, 0, 1.3, 0, .4, .45, .8, W); for (let k = 0; k < 5; k++) gBox(g, .84, .2, .1, 0, 1.45, -.5 + k * .25, K); gBeam(g, 0, 1.4, .6, 0, 2.05, .95, .26, W); gSph(g, 0, 2.05, 1.1, .17, .2, .36, K); for (const [a, b] of [[-.22, -.5], [.22, -.5], [-.22, .5], [.22, .5]]) gBox(g, .13, 1.1, .13, a, .55, b, W); },
  kangaroo(g){ const C = 0xb5764a; gSph(g, 0, 1.15, 0, .36, .58, .4, C); gSph(g, 0, 1.85, .22, .16, .2, .26, C); for (const s of [-1, 1]){ gBox(g, .06, .22, .06, s * .08, 2.05, .18, C); gBox(g, .14, .1, .5, s * .15, .06, .12, C); } gBeam(g, 0, .9, -.3, 0, .1, -1.3, .16, C); },
  penguin(g){ gSph(g, 0, .45, 0, .28, .42, .26, 0x1a1a1f); gSph(g, 0, .43, .09, .22, .36, .18, 0xf4f4f4); gSph(g, 0, .9, 0, .17, .17, .17, 0x1a1a1f); g.add(new THREE.ConeGeometry(.05, .16, 6), M4(0, .88, .2, Math.PI / 2, 0, 0), col(0xf08a24)); for (const s of [-1, 1]) gBox(g, .1, .03, .14, s * .08, .02, .06, 0xf08a24); },
  llama(g){ const C = 0xe8dcc6; gSph(g, 0, 1.35, 0, .38, .42, .75, C); gBeam(g, 0, 1.5, .5, 0, 2.3, .62, .24, C); gSph(g, 0, 2.38, .76, .15, .17, .3, C); for (const s of [-1, 1]) gBox(g, .05, .2, .05, s * .07, 2.55, .68, C); for (const [a, b] of [[-.2, -.5], [.2, -.5], [-.2, .5], [.2, .5]]) gBox(g, .13, 1.1, .13, a, .55, b, C); },
  panda(g){ const W = 0xf4f4f0, K = 0x1a1a1a; gSph(g, 0, .8, 0, .6, .55, .8, W); gBox(g, 1.15, .6, .45, 0, .9, .3, K); gSph(g, 0, 1.2, .78, .38, .36, .36, W); for (const s of [-1, 1]){ gSph(g, s * .26, 1.5, .78, .11, .11, .08, K, 6); gSph(g, s * .13, 1.24, 1.08, .08, .1, .05, K, 6); } for (const [a, b] of [[-.32, -.45], [.32, -.45], [-.32, .45], [.32, .45]]) gCyl(g, .2, .2, .6, a, .3, b, K, 8); },
  deer(g){ const C = 0x9a6a3a; gSph(g, 0, 1.05, 0, .28, .3, .62, C); gBeam(g, 0, 1.15, .45, 0, 1.6, .7, .18, C); gSph(g, 0, 1.66, .84, .12, .13, .24, C); for (let k = 0; k < 6; k++) gSph(g, (k % 2 ? .18 : -.18), 1.1, -.3 + k * .12, .05, .05, .05, 0xf2e6cc, 5); for (const [a, b] of [[-.17, -.45], [.17, -.45], [-.17, .45], [.17, .45]]) gBox(g, .08, .9, .08, a, .45, b, C); },
};
const HERDS = [];
const ANIM_SPD = { camel: 1.6, giraffe: 2, elephant: 1.4, zebra: 3, kangaroo: 4, penguin: .7, llama: 1.6, panda: .6, deer: 2.2 };
function buildHerd(kind, n, hx, hz, R, mat){
  const g = new GeoBuilder(); ANIM_GEO[kind](g); const m = new THREE.InstancedMesh(g.build(), mat, n); m.frustumCulled = false; m.castShadow = true; scene.add(m);
  const list = []; for (let i = 0; i < n; i++){ let x = hx, z = hz; for (let t = 0; t < 20; t++){ x = hx + RR(-R, R); z = hz + RR(-R, R); if (onLand(x, z, 8) && !gridAt(x, z, 20)) break; } list.push({ x, z, yaw: rand() * 6.28, sp: 0, t: RR(0, 4), ph: rand() * 6 }); }
  const H = { kind, m, list, hx, hz, R }; HERDS.push(H); herdSync(H, 0); return H;
}
const _hd = new THREE.Object3D();
function herdSync(H, dt){
  for (let i = 0; i < H.list.length; i++){ const a = H.list[i]; a.ph += dt * (a.sp > .1 ? 6 : 1.5);
    const hop = H.kind === 'kangaroo' && a.sp > .1 ? Math.abs(Math.sin(a.ph)) * .7 : 0, bob = H.kind === 'kangaroo' ? 0 : Math.sin(a.ph) * .03 * (a.sp > .1 ? 1 : .3);
    _hd.position.set(a.x, groundY(a.x, a.z) + hop + bob, a.z); _hd.rotation.set(0, a.yaw, H.kind === 'penguin' && a.sp > .1 ? Math.sin(a.ph) * .15 : 0); _hd.updateMatrix(); H.m.setMatrixAt(i, _hd.matrix); }
  H.m.instanceMatrix.needsUpdate = true;
}
function herdFrame(dt, px, pz){
  for (const H of HERDS){ if (Math.abs(H.hx - px) > H.R + 900 || Math.abs(H.hz - pz) > H.R + 900) continue; const V = ANIM_SPD[H.kind];
    for (const a of H.list){ const dp = Math.hypot(a.x - px, a.z - pz);
      if (dp < 14 && H.kind !== 'elephant'){ a.yaw = Math.atan2(a.x - px, a.z - pz); a.sp = V * 2.6; a.t = 2; }
      else { a.t -= dt; if (a.t < 0){ a.t = RR(3, 8); if (rand() < .45) a.sp = 0; else { const tx = H.hx + RR(-H.R, H.R), tz = H.hz + RR(-H.R, H.R); a.yaw = Math.atan2(tx - a.x, tz - a.z); a.sp = V * RR(.7, 1.1); } } }
      if (a.sp > 0){ const nx = a.x + Math.sin(a.yaw) * a.sp * dt, nz = a.z + Math.cos(a.yaw) * a.sp * dt; if (onLand(nx, nz, 6) && !gridAt(nx, nz, 10) && !bldNearAny(nx, nz)){ a.x = nx; a.z = nz; } else { a.yaw += Math.PI * RR(.6, 1.4); a.t = RR(1, 3); } } }
    herdSync(H, dt); }
}
const _bnA = [], bldNearAny = (x, z) => { bldNear(x, z, _bnA); return _bnA.some(B => x > B.x0 - 1 && x < B.x1 + 1 && z > B.z0 - 1 && z < B.z1 + 1); };

// ---------- 공항 ----------
const AIRPORTS = [], RW_HALF = 140;
function runwayFree(x, z){
  for (let k = -RW_HALF - 10; k <= RW_HALF + 10; k += 20) for (const w of [-28, 0, 28, 60, 95]){ const px = x + w, pz = z + k;
    if (!onLand(px, pz, 12) || gridAt(px, pz, 30) || mountY(px, pz) > -2) return false; }
  for (let k = -RW_HALF - 10; k <= RW_HALF + 10; k += 20) for (const w of [-28, 0, 28, 60, 95]){ const px = x + w, pz = z + k;
    if (roadNearest(px, pz).d < 26 || hwNearest(px, pz).d < 26 || treeNear(px, pz, 5)) return false; }
  if (XB.some(B => B.x1 > x - 40 && B.x0 < x + 110 && B.z1 > z - RW_HALF - 20 && B.z0 < z + RW_HALF + 20)) return false;
  if (RAMPS.some(R => R.x > x - 50 && R.x < x + 115 && Math.abs(R.z - z) < RW_HALF + 30)) return false;
  for (const b of BASES) if (b.x > x - 60 && b.x < x + 130 && Math.abs(b.z - z) < RW_HALF + 50) return false;
  return true;
}
function findRunway(list){
  for (const [cx, cz] of list) if (runwayFree(cx, cz)) return { x: cx, z: cz };
  const t0 = performance.now();
  for (const [cx, cz] of list) for (let r = 60; r < 1400; r += 60){ const n = Math.max(6, Math.floor(r / 40)); for (let k = 0; k < n; k++){ const a = k / n * 6.283, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (runwayFree(x, z)) return { x, z }; } if (performance.now() - t0 > 1800) return null; }
  return null;
}
const LM_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 });
function buildAirport(ap, home, snow){
  const g = new GeoBuilder(), As = col(snow ? 0xc9d2da : 0x3b3e44), Wh = col(snow ? 0x4a6a8a : 0xf2f2ee), Ap = col(0x70747a), Gl = col(0x7fb6d9), Tw = col(0xe6e8eb), Rf = col(0x9aa0a8), x = ap.x, z = ap.z, L = RW_HALF * 2;
  g.add(new THREE.BoxGeometry(36, .08, L + 20), M4(x, 0, z), As);
  for (let k = -RW_HALF + 20; k <= RW_HALF - 20; k += 24) g.add(new THREE.BoxGeometry(.7, .02, 11), M4(x, .05, z + k), Wh);
  for (const s of [-1, 1]){ g.add(new THREE.BoxGeometry(.5, .02, L + 16), M4(x + s * 16.5, .05, z), Wh); for (let k = -6; k <= 6; k += 2) g.add(new THREE.BoxGeometry(1, .02, 14), M4(x + k * 1.6, .05, z + s * (RW_HALF - 2)), Wh);
    for (let k = -RW_HALF; k <= RW_HALF; k += 20) g.add(new THREE.BoxGeometry(.5, .5, .5), M4(x + s * 18.5, .25, z + k), col(s > 0 ? 0x5ab4ff : 0xffe28a)); }
  g.add(new THREE.BoxGeometry(62, .07, 84), M4(x + 49, 0, z - 40), Ap);
  g.add(new THREE.BoxGeometry(18, 9, 46), M4(x + 92, 4.5, z - 40), Tw); g.add(new THREE.BoxGeometry(.3, 6, 44), M4(x + 82.9, 4.6, z - 40), Gl); g.add(new THREE.BoxGeometry(20, .7, 48), M4(x + 92, 9.35, z - 40), Rf);
  g.add(new THREE.BoxGeometry(6, 3.6, .3), M4(x + 80, 1.8, z - 47), Rf);
  g.add(new THREE.CylinderGeometry(2.2, 2.6, 24, 12), M4(x + 92, 12, z + 6), Tw); g.add(new THREE.CylinderGeometry(4.2, 3.4, 4, 12), M4(x + 92, 25, z + 6), Gl); g.add(new THREE.CylinderGeometry(4.6, 4.6, .6, 12), M4(x + 92, 27.3, z + 6), Rf);
  XB.push({ x0: x + 83, x1: x + 101, z0: z - 63, z1: z - 17, h: 9 }, { x0: x + 89.5, x1: x + 94.5, z0: z + 3.5, z1: z + 8.5, h: 27 });
  const m = new THREE.Mesh(g.build(), LM_MAT); m.receiveShadow = true; scene.add(m);
  absign(x + 76, z - 70, ap.name, '#0f3d5e', '#e6f3ff', 0);
  const A = { ...ap, home, tx: x + 79, tz: z - 40 }; AIRPORTS.push(A);
  addInter(A.tx, A.tz, `${ap.name} · 항공권 카운터`, () => openTicket(A), 0x5ab4ff);
  const b = { title: ap.name, type: 'plane', x, z: z + RW_HALF - 24, vx: x, vz: z + RW_HALF - 24, yaw: Math.PI, paint: ['#1f6fb2', '#c0392b', '#138a72', '#e8a317'][AIRPORTS.length % 4], veh: null, icon: '✈' }; BASES.push(b); A.base = b;
  addInter(A.tx, A.tz + 9, '여객기 직접 몰기', () => boardPlane(b), 0xa78bff);
  return A;
}
function boardPlane(b){
  const P = player; if (P.inCar) return; const c = baseVehicle(b), f = $('fade'); f.classList.add('on');
  setTimeout(() => { enterVehicle(c); cam.yaw = c.yaw; camSm = null; setTimeout(() => f.classList.remove('on'), 250); updateHUD(true);
    showBanner(b.title, IS_TOUCH ? '여객기 · 앞으로 밀어 가속 → 시속 200km 넘으면 상승 버튼' : '여객기 · W 가속 → 시속 200km 넘으면 Space 상승 · Shift 하강'); }, 450);
}
// ---------- 음식 가게 · 사진 명소 ----------
const FOOD_GOT = new Set(), PHOTO_GOT = new Set();
function buildStall(A, x, z){
  const g = new GeoBuilder(); gBox(g, 5, 2.4, 3, x, 1.2, z, 0xf4efe6); gBox(g, 5.6, .2, 3.8, x, 2.9, z + .3, 0xc0392b); gBox(g, 5.8, .5, .3, x, 2.5, z + 2.1, 0xf2c230);
  for (const s of [-1, 1]) gCyl(g, .06, .06, 2.8, x + s * 2.6, 1.4, z + 2.1, 0x777777, 5); const m = new THREE.Mesh(g.build(), LM_MAT); scene.add(m); xbox(x - 2.5, x + 2.5, z - 1.5, z + 1.5, 2.6);
  const [ic, nm, ds, pr] = A.food;
  addInter(x, z + 3.2, `${ic} ${nm} 사 먹기 · $${pr}`, () => { const P = player; if (P.money < pr) return notify(`$${pr}이(가) 필요해요`, 2); P.money -= pr; P.hp = Math.min(P.maxHp || 100, P.hp + 50);
    showBanner(`${ic} ${nm}`, `${A.name} · ${ds}`, 'win'); sfx('cash'); if (!FOOD_GOT.has(A.key)){ FOOD_GOT.add(A.key); if (FOOD_GOT.size >= 5) achieve('foodie'); } updateHUD(true); }, 0xffb347);
}
function photoSpot(A, x, z){
  addInter(x, z, `📸 ${A.lm.name} 사진 찍기`, () => { showCenter(`📸 ${A.lm.name}`, `${A.name} · ${A.culture}`, 'win', 3.2); sfx('mission');
    if (!PHOTO_GOT.has(A.key)){ PHOTO_GOT.add(A.key); player.money += 200; notify(`관광 사진 ${PHOTO_GOT.size}/${ABROAD.length} · +$200`, 2.5); if (PHOTO_GOT.size >= 8) achieve('photo8'); } }, 0xff7ad9, 3);
}
const LM_PHOTO = { statue: [0, 20], stepPyr: [0, 44], terraces: [0, 80], sugarloaf: [-420, 330], clock: [0, 18], eiffel: [0, 34], colosseum: [0, 70], onion: [0, 30], japan: [-20, 10], wall: [0, 18], taj: [26, 70], pyramids: [150, 70], safari: [0, 34], monolith: [0, 170], bungalow: [0, -14], station: [10, -16] };
// ---------- 세계 만들기 ----------
function buildAbroad(){
  const W = CITY.water; if (W){ const wx = WB.x1 - WB.x0, wz = WB.z1 - WB.z0; W.geometry.dispose(); W.geometry = new THREE.PlaneGeometry(wx, wz); W.position.set((WB.x0 + WB.x1) / 2, -1.2, (WB.z0 + WB.z1) / 2); const n = W.material.normalMap; if (n) n.repeat.set(wx / 150, wz / 150); }
  const rock = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }), tmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), amat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
  for (const A of ABROAD){
    const L = A.land, g = new GeoBuilder(), w = L.x1 - L.x0, d = L.z1 - L.z0, cx = (L.x0 + L.x1) / 2, cz = (L.z0 + L.z1) / 2;
    g.add(new THREE.BoxGeometry(w + 70, 4, d + 70), M4(cx, -2.6, cz), col(A.beach)); g.add(new THREE.BoxGeometry(w, 4, d), M4(cx, -2.03, cz), col(A.ground));
    const m = new THREE.Mesh(g.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); m.receiveShadow = true; scene.add(m);
    const ap = buildAirport(A.ap, false, A.key === 'aq' || A.key === 'ru');
    const lg = new GeoBuilder(); LMB[A.lm.k](lg, A.lm.x, A.lm.z); const lm = new THREE.Mesh(lg.build(), A.lm.k === 'monolith' || A.lm.k === 'sugarloaf' ? rock : LM_MAT); lm.castShadow = lm.receiveShadow = true; scene.add(lm);
    const po = LM_PHOTO[A.lm.k] || [0, 30]; photoSpot(A, A.lm.x + po[0], A.lm.z + po[1]); A.photo = { x: A.lm.x + po[0], z: A.lm.z + po[1] };
    const c0 = A.cities[0]; if (c0) buildStall(A, c0.cx, c0.cz + c0.n * 40 + 34); else buildStall(A, A.lm.x - 10, A.lm.z - 24);
    buildCountryMore(A, ap);
    if (A.tree && A.nt){ const tg = new GeoBuilder(), r = mulberry32(991 + A.land.x0 | 0); let placed = 0;
      for (let t = 0; t < A.nt * 6 && placed < A.nt; t++){ const x = L.x0 + 40 + r() * (w - 80), z = L.z0 + 40 + r() * (d - 80);
        if (gridAt(x, z, 40) || Math.hypot(x - A.lm.x, z - A.lm.z) < 260 || (x > ap.x - 60 && x < ap.x + 140 && Math.abs(z - ap.z) < RW_HALF + 60) || Math.hypot(x - A.photo.x, z - A.photo.z) < 30 || mountY(x, z) > -1 || A.res.some(q => Math.hypot(x - q.x, z - q.z) < q.r)) continue;
        if (A.lm.k === 'wall' && Math.abs(z - (-11300 + Math.sin(x * .004) * 90)) < 20) continue;
        TREES[A.tree](tg, x, z, .9 + r() * .6); placed++; xbox(x - .6, x + .6, z - .6, z + .6, 6);
        if (r() < .5){ const x2 = x + RR(-12, 12), z2 = z + RR(-12, 12); if (!gridAt(x2, z2, 40) && !A.res.some(q => Math.hypot(x2 - q.x, z2 - q.z) < q.r)){ TREES[A.tree](tg, x2, z2, .8 + r() * .5); xbox(x2 - .5, x2 + .5, z2 - .5, z2 + .5, 6); } } }
      const tm = new THREE.Mesh(tg.build(), tmat); tm.castShadow = true; scene.add(tm); }
    for (const [k, n, hx, hz, R] of A.an) buildHerd(k, n, hx, hz, R, amat);
  }
  const h = findRunway([[1500, -1450], [-1500, -1450], [2300, -1500], [-2300, -1500], [1400, -3600], [-1200, -3700]]);
  if (h) buildAirport({ name: '하버 국제공항', x: h.x, z: h.z }, true);
  for (const A of ABROAD){ const L = A.land; ABROAD_MAPS.push({ draw(ctx, ox, oy, k){ const sx = ox + (L.x0 - MX0) * k, sy = oy + (L.z0 - MZ0) * k; ctx.fillStyle = A.mc; ctx.fillRect(sx, sy, (L.x1 - L.x0) * k, (L.z1 - L.z0) * k);
    ctx.fillStyle = '#9097a0'; for (const c of A.cities){ const hw = (c.n * 40 + 8) * k; ctx.fillRect(ox + (c.cx - MX0) * k - hw, oy + (c.cz - MZ0) * k - hw, hw * 2, hw * 2); }
    if (k > .03){ ctx.fillStyle = '#ff7ad9'; ctx.beginPath(); ctx.arc(ox + (A.lm.x - MX0) * k, oy + (A.lm.z - MZ0) * k, Math.max(4, 9 * Math.min(1, k * 6)), 0, 7); ctx.fill(); } } }); }
}
// ---------- 항공권 ----------
function openTicket(from){
  const P = player; if (P.inCar) return;
  if (W.stars > 0) return notify('수배 중에는 비행기를 탈 수 없어요', 2.5);
  uiOpen = 'ticket'; paused = true; inp.fire = inp.aim = false; for (const k in keys) keys[k] = false; if (document.pointerLockElement) document.exitPointerLock?.();
  $('shop').classList.remove('hidden'); $('shopTitle').textContent = '✈ 항공권'; $('shopMoney').textContent = '$' + P.money.toLocaleString();
  const Ls = $('shopList'); Ls.innerHTML = ''; const note = (t, css) => { const e = document.createElement('p'); e.style.cssText = css; e.textContent = t; Ls.append(e); };
  note(`${from.name} 출발 · 표를 사면 바로 날아가요`, 'margin:0 0 6px;color:#cfe3f5;font-size:13px;font-weight:700');
  const row = (A, cn, sub) => { const dist = Math.hypot(A.x - from.x, A.z - from.z), price = Math.round((800 + dist * .1) / 50) * 50;
    const b = document.createElement('button'), left = document.createElement('div'), nm = document.createElement('b'), ds = document.createElement('span'), pr = document.createElement('em');
    nm.textContent = `✈ ${cn} · ${A.name}`; ds.textContent = `${sub} · 약 ${(dist / 1000).toFixed(1)}km`; pr.textContent = '$' + price.toLocaleString(); left.append(nm, ds); b.append(left, pr); b.disabled = P.money < price;
    b.addEventListener('click', () => { if (P.money < price) return; P.money -= price; closeUI(); flyTo(A, cn, price); }); Ls.append(b); };
  const home = AIRPORTS.find(a => a.home); if (home && home !== from){ note('우리나라', 'margin:8px 0 4px;color:#ffd27a;font-size:12px;font-weight:900'); row(home, '우리나라', '하버 시티 근처'); }
  for (const ct of CONTS){ const L = ABROAD.filter(A => A.cont === ct && A.apObj && A.apObj !== from); if (!L.length) continue; note(ct, 'margin:8px 0 4px;color:#ffd27a;font-size:12px;font-weight:900');
    for (const A of L) row(A.apObj, A.name, A.cities.length ? A.cities.map(c => c.name).join(' · ') : A.desc); }
}
function flyTo(A, cn, price){
  const P = player, f = $('fade'); f.classList.add('on'); showCenter('✈ 비행 중…', `${cn} · ${A.name}`, 'win', 2.4); sfx('mission');
  setTimeout(() => {
    const q = { x: A.tx - 5, z: A.tz + 4 }; collideCircle(q, .4); P.pos.set(q.x, groundY(q.x, q.z), q.z); P.vx = P.vz = 0; P.yaw = Math.atan2(A.base.vx - q.x, A.base.vz - q.z); cam.yaw = P.yaw; camSm = null; baseVehicle(A.base);
    for (const h of ALLIES){ h.hidden = true; h.group.visible = false; }
    updateChunks(true); radarRefresh(true); updateHUD(true);
    setTimeout(() => f.classList.remove('on'), 400); const C = ABROAD.find(q => q.apObj === A);
    showBanner(`${cn} 도착!`, C ? `${C.greet} · ${A.name}` : `${A.name}${price ? ` · -$${price.toLocaleString()}` : ''}`, 'win');
    if (C) markVisit(C); achieve('flyer'); saveLocal();
  }, 2200);
}
const VISITED_AB = new Set();
function markVisit(C){ if (VISITED_AB.has(C.key)) return; VISITED_AB.add(C.key); if (VISITED_AB.size >= 3) achieve('worldtrip'); if (CONTS.every(ct => ABROAD.some(A => A.cont === ct && VISITED_AB.has(A.key)))) achieve('world7'); }
ACH.push(['flyer', '첫 해외여행', '항공권을 사서 비행기를 타 봤다'], ['worldtrip', '세 나라 여행', '다른 나라 세 곳 가 보기'], ['world7', '7대륙 정복', '7개 대륙을 모두 가 보기'], ['pilot2', '기장님', '여객기를 몰고 하늘을 날았다'],
  ['ocean', '대양 횡단', '여객기를 직접 몰고 다른 나라에 도착'], ['photo8', '세계 사진가', '랜드마크 8곳에서 사진 찍기'], ['foodie', '세계 미식가', '다섯 나라 음식 맛보기']);
let abT = 0, abHere = null;
function abroadFrame(dt){
  const P = player, p = nowPos(); herdFrame(dt, p.x, p.z);
  abT -= dt; if (abT > 0) return; abT = .8; const A = abroadAt(p.x, p.z);
  if (A !== abHere){ abHere = A; if (A){ showBanner(`${A.name}에 왔어요!`, `${A.greet} · ${A.desc}`, 'win'); markVisit(A); } }
  if (P.inCar && P.car.t.plane){ const c = P.car, alt = c.y - surfY(c.x, c.z); if (alt > 30) achieve('pilot2'); if (alt > 40) c.hr.fromLand = c.hr.fromLand || landKey(c.x, c.z);
    if (c.hr.fromLand && alt < 3 && Math.abs(c.vF) < 30 && landKey(c.x, c.z) !== c.hr.fromLand && onLand(c.x, c.z)){ achieve('ocean'); const D = abroadAt(c.x, c.z); showBanner('착륙 성공!', D ? `${D.name}에 도착했어요 · ${D.greet}` : '우리나라에 돌아왔어요', 'win'); c.hr.fromLand = null; } }
}
const updateExtrasA2 = updateExtras;
updateExtras = function(dt){ updateExtrasA2(dt); try { abroadFrame(dt); } catch (e){ if (!abroadFrame.err){ abroadFrame.err = 1; console.warn('abroad', e); } } };
const extrasInitA2 = extrasInit;
extrasInit = function(d){ extrasInitA2(d); buildAbroad(); for (const A of ABROAD) A.apObj = AIRPORTS.find(a => a.name === A.ap.name);
  if (d){ if (Array.isArray(d.vab)) for (const k of d.vab) if (ABROAD.some(A => A.key === k)) VISITED_AB.add(k); if (Array.isArray(d.lmp)) for (const k of d.lmp) PHOTO_GOT.add(k); if (Array.isArray(d.fdg)) for (const k of d.fdg) FOOD_GOT.add(k); } };
const extraSnapA2 = extraSnap;
extraSnap = function(){ return { ...extraSnapA2(), vab: [...VISITED_AB], lmp: [...PHOTO_GOT], fdg: [...FOOD_GOT] }; };

function openPassport(){
  const P = player; uiOpen = 'passport'; paused = true; inp.fire = inp.aim = false; for (const k in keys) keys[k] = false; if (document.pointerLockElement) document.exitPointerLock?.();
  $('shop').classList.remove('hidden'); $('shopTitle').textContent = '🛂 여권'; $('shopMoney').textContent = `${VISITED_AB.size}/${ABROAD.length}개 나라`;
  const Ls = $('shopList'); Ls.innerHTML = ''; const p = document.createElement('p'); p.style.cssText = 'margin:0 0 6px;color:#cfe3f5;font-size:13px;font-weight:700'; p.textContent = `사진 ${PHOTO_GOT.size}곳 · 음식 ${FOOD_GOT.size}가지 · 가 본 나라는 밝게 표시돼요`; Ls.append(p);
  for (const A of ABROAD){ const b = document.createElement('button'), left = document.createElement('div'), nm = document.createElement('b'), ds = document.createElement('span'), pr = document.createElement('em');
    nm.textContent = `${VISITED_AB.has(A.key) ? '✔ ' : ''}${A.name} · ${A.cont}`; ds.textContent = `${A.greet} · ${A.food[0]} ${A.food[1]} · ${A.lm.name}`; pr.textContent = PHOTO_GOT.has(A.key) ? '📸' : '';
    left.append(nm, ds); b.append(left, pr); b.disabled = !VISITED_AB.has(A.key); b.addEventListener('click', () => closeUI()); Ls.append(b); }
}
// ---------- 도시 이동은 같은 나라 안에서만 (바다 건너는 비행기로) ----------
const storyCityLockedA2 = storyCityLocked;
storyCityLocked = function(g){ return g && g.abroad ? false : storyCityLockedA2(g); };
renderCityList = function(){
  const box = $('citylist'); if (!box) return; box.innerHTML = '';
  const P = player, px = P.inCar ? P.car.x : P.pos.x, pz = P.inCar ? P.car.z : P.pos.z, here = gridAt(px, pz, 20), mine = landKey(px, pz);
  for (const g of CITIES){ const far = (g.abroad || 'home') !== mine; if (far && g.abroad) continue; const lock = !far && storyCityLocked(g), b = document.createElement('button'), nm = document.createElement('b'), sp = document.createElement('span');
    nm.textContent = g.name; sp.textContent = far ? '✈ 공항에서 비행기로' : lock ? '🔒 스토리 진행 후' : g === here ? '지금 여기' : '$' + cityTravelCost(g); b.append(nm, sp);
    b.disabled = g === here || lock || far; b.addEventListener('click', () => cityTravel(g)); box.append(b); }
};
const mapLabelsA2 = mapLabels;
mapLabels = function(){ return [...mapLabelsA2(), ...ABROAD.map(A => [A.name, (A.land.x0 + A.land.x1) / 2, A.land.z0 - 160]), ...ABROAD.map(A => [A.lm.name, A.lm.x, A.lm.z - 60])]; };
bigClampV = function(){ BIGV.cx = clamp(BIGV.cx, WB.x0, WB.x1); BIGV.cz = clamp(BIGV.cz, WB.z0, WB.z1); };
const regionAtA2 = regionAt;
regionAt = function(x, z){
  const A = abroadAt(x, z, 60); if (!A) return regionAtA2(x, z);
  const g = gridAt(x, z, 8); if (g) return [g.name, g.sub2];
  const ap = AIRPORTS.find(a => Math.abs(a.x + 40 - x) < 130 && Math.abs(a.z - z) < RW_HALF + 40); if (ap) return [ap.name, A.name];
  if (Math.hypot(x - A.lm.x, z - A.lm.z) < 400) return [A.lm.name, A.name];
  return [A.name, A.desc];
};
const phoneAppsA2 = phoneApps;
phoneApps = function(){ return [...phoneAppsA2(),
  ['✈️', '공항 찾기', () => { const p = nowPos(), a = nearestOf(AIRPORTS.map(q => ({ x: q.tx, z: q.tz })), p.x, p.z); if (a){ setGps(a); phoneMsg('지도', '가까운 공항을 표시했어요'); } closeUI(); }],
  ['🛂', '여권', () => { closeUI(); openPassport(); }],
  ['📸', '근처 명소', () => { const p = nowPos(), A = abroadAt(p.x, p.z, 400); if (A){ setGps({ x: A.photo.x, z: A.photo.z }); phoneMsg('지도', `${A.lm.name}을(를) 표시했어요`); } else phoneMsg('지도', '다른 나라에 가면 명소를 알려 줄게요'); closeUI(); }]]; };
const storyMapIconA2 = storyMapIcon;
storyMapIcon = function(icon){ storyMapIconA2(icon); for (const A of ABROAD) icon(A.lm.x, A.lm.z, '★', '#c2185b', 12); };
TIPS.push('공항 항공권 카운터에서 7개 대륙 16개 나라로 바로 날아갈 수 있어요.', '여객기는 활주로에서 시속 200km 넘게 달린 뒤 상승해야 떠요.', '나라마다 대표 음식 가게와 사진 명소가 있어요. 휴대폰 여권 앱에서 확인해요.', '하늘에서 여객기를 내리면 낙하산으로 뛰어내려요.');
