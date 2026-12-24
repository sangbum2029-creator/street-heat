// =================== 나라마다 군인 500명 · 기관 10곳 더 · 군 기지·동물원·공원 이용 ===================
// ---------- 새 기관 10종 (겉모습) → 반지름 ----------
const FAC3 = {
  district(g, x, z, P){ gBox(g, 32, 12, 18, x, 6, z, P.inst); gBox(g, 32.4, 1, 18.4, x, 12.5, z, P.trim); gBox(g, 6, 18, 6, x, 9, z - 3, P.trim); gCyl(g, 2, 2, .3, x, 15, z + .1, 0xf4efe0, 16, Math.PI / 2); gBox(g, 6, 4, .3, x, 2, z + 9.05, 0x3a3226); for (let k = 0; k < 3; k++){ gCyl(g, .1, .1, 9, x - 10 + k * 3, 4.5, z + 12, 0xcccccc, 5); gBox(g, 2.2, 1.4, .06, x - 8.9 + k * 3, 8.2, z + 12, [0x2a6ad0, 0xf4f4f4, 0x27ae60][k]); } xbox(x - 16, x + 16, z - 9, z + 9, 12); return 22; },
  tax(g, x, z){ gBox(g, 26, 10, 16, x, 5, z, 0xb8bcc4); for (let k = 0; k < 5; k++) gCyl(g, .7, .8, 8, x - 8 + k * 4, 4, z + 8.6, 0xe6e6e0, 10); gBox(g, 22, 1.2, 3, x, 8.6, z + 8.6, 0xd8d8d0); gBox(g, 8, 1.4, .3, x, 6.4, z + 10.2, 0xd8b04a); xbox(x - 13, x + 13, z - 8, z + 10, 10); return 18; },
  jobs(g, x, z){ gBox(g, 24, 9, 14, x, 4.5, z, 0xe8f0f4); gBox(g, 22, 6, .3, x, 3.6, z + 7.05, 0x7fb6d9); gBox(g, 14, 2, .4, x, 8, z + 7.3, 0xf39c12); xbox(x - 12, x + 12, z - 7, z + 7, 9); return 16; },
  weather(g, x, z){ gBox(g, 24, 10, 16, x, 5, z, 0xf4f6f8); gSph(g, x + 5, 12, z - 2, 4, 4, 4, 0xf4f4f4, 14); gCyl(g, .3, .3, 22, x - 8, 11, z - 4, 0x9aa0a8, 6); for (let k = 0; k < 3; k++) gCone(g, .5, .8, x - 8 + (k - 1) * .9, 21.6, z - 4, 0xd02020, 6); gBox(g, 8, 3.6, .3, x, 1.8, z + 8.05, 0x7fb6d9); xbox(x - 12, x + 12, z - 8, z + 8, 14); return 18; },
  defense(g, x, z){ gBox(g, 44, 14, 30, x, 7, z, 0x5a6a4a); gBox(g, 44.6, 1.2, 30.6, x, 14.6, z, 0x3a4a2a); for (let k = 0; k < 8; k++) gBox(g, 44.2, .5, 30.2, x, 2 + k * 1.6, z, 0x6b7a5a); gBox(g, 8, 5, .3, x, 2.5, z + 15.05, 0x2a2a2a);
    for (let k = 0; k < 4; k++){ gCyl(g, .12, .12, 12, x - 15 + k * 10, 6, z + 20, 0xcccccc, 5); gBox(g, 2.6, 1.6, .06, x - 13.7 + k * 10, 11.2, z + 20, [0x4a5a32, 0x2a6ad0, 0xd02020, 0xf4f4f4][k]); } xbox(x - 22, x + 22, z - 15, z + 15, 15); return 30; },
  foreign(g, x, z){ gBox(g, 36, 12, 18, x, 6, z, 0xf6f6f2); gBox(g, 37, .8, 19, x, 12.4, z, 0x2a4a7a); gBox(g, 6, 5, .3, x, 2.5, z + 9.05, 0x7fb6d9); const FC = [0xd02020, 0x2a6ad0, 0xf1c40f, 0x27ae60, 0xf4f4f4, 0xff8a3e, 0x8e44ad, 0x1abc9c];
    for (let k = 0; k < 8; k++){ gCyl(g, .1, .1, 10, x - 17.5 + k * 5, 5, z + 14, 0xcccccc, 5); gBox(g, 2.4, 1.5, .06, x - 16.3 + k * 5, 9.2, z + 14, FC[k]); } xbox(x - 18, x + 18, z - 9, z + 9, 12); return 24; },
  culture(g, x, z, P){ gBox(g, 24, 8, 16, x, 4, z, P.walls[0]); gRoof(g, x, 8, z, 17, 4, 25, P.roof, true); for (let k = 0; k < 6; k++) gSph(g, x - 10 + k * 4, 6, z + 8.6, .5, .7, .5, 0xe8402a, 8); gBox(g, 4, 4, .3, x, 2, z + 8.05, 0x5a3a20); xbox(x - 12, x + 12, z - 8, z + 8, 9); return 18; },
  science(g, x, z){ gBox(g, 30, 10, 20, x, 5, z, 0xe8ecf0); gSph(g, x - 6, 10, z, 7, 7, 7, 0xd8dce0, 18); gCyl(g, 1.4, 1.4, 22, x + 10, 11, z - 2, 0xf4f4f4, 12); gCone(g, 1.4, 4, x + 10, 24, z - 2, 0xd02020, 12); for (const s of [-1, 1]) gBox(g, .3, 4, 3, x + 10 + s * 1.6, 2, z - 2, 0xd02020); gBox(g, 6, 4, .3, x + 4, 2, z + 10.05, 0x7fb6d9); xbox(x - 15, x + 15, z - 10, z + 10, 12); return 22; },
  theatre(g, x, z, P){ gBox(g, 34, 16, 24, x, 8, z, P.inst); for (let k = 0; k < 8; k++) gCyl(g, 1, 1.1, 14, x - 14 + k * 4, 7, z + 13.5, 0xf2eee6, 12); gRoof(g, x, 14, z + 13.5, 4, 6, 34, P.inst, true); for (const s of [-1, 1]) gBox(g, 2, 8, .2, x + s * 18.2, 8, z + 12.2, 0xb0202e); xbox(x - 17, x + 17, z - 12, z + 15, 20); return 24; },
  health(g, x, z){ gBox(g, 20, 7, 12, x, 3.5, z, 0xf6f8f6); gBox(g, 1.6, 5, .3, x + 6, 4.5, z + 6.1, 0x27ae60); gBox(g, 5, 1.6, .3, x + 6, 4.5, z + 6.1, 0x27ae60); gBox(g, 4, 3, .3, x - 3, 1.5, z + 6.05, 0x7fb6d9); xbox(x - 10, x + 10, z - 6, z + 6, 7); return 14; },
  parade(g, x, z, P){ gBox(g, 64, .08, 44, x, .04, z, 0x9a9a8a); for (let k = 0; k < 9; k++) gBox(g, .3, .09, 44, x - 32 + k * 8, .05, z, 0xb4b4a4); gBox(g, 20, 3, 6, x, 1.5, z - 26, 0x6b7a4a); gBox(g, 20, .4, 8, x, 4.5, z - 26, 0x4a5a3a); for (let k = 0; k < 4; k++) gCyl(g, .12, .12, 3, x - 9 + k * 6, 3, z - 23.5, 0xcccccc, 4);
    for (let k = 0; k < 3; k++){ gCyl(g, .14, .14, 14, x - 6 + k * 6, 7, z - 30, 0xcccccc, 5); gBox(g, 3, 1.8, .06, x - 4.5 + k * 6, 12.6, z - 30, [0x4a5a32, 0xd02020, 0x2a6ad0][k]); } xbox(x - 10, x + 10, z - 29, z - 23, 5); return 40; },
};
const FAC3_NAME = { district: (A, cn) => `${cn} 구청`, tax: (A, cn) => `${cn} 세무서`, jobs: (A, cn) => `${cn} 고용센터`, weather: A => `${A.name} 기상청`, defense: A => `${A.name} 국방부`, foreign: A => `${A.name} 외교부`,
  culture: A => `${A.name} 전통 문화원`, science: A => `${A.name} 국립 과학관`, theatre: A => `${A.name} 국립극장`, health: (A, cn) => `${cn} 보건소` };
Object.assign(DOOR_OF, { district: [0, 11.5], tax: [0, 12.5], jobs: [0, 9.5], weather: [0, 10.5], defense: [0, 17.5], foreign: [0, 11.5], culture: [0, 10.5], science: [4, 12.5], theatre: [0, 17], health: [-3, 8.5], base: [-20, -13] });
Object.assign(ROOM_OF, { district: ['office', 'district'], tax: ['office', 'tax'], jobs: ['office', 'jobs'], weather: ['office', 'weather'], defense: ['barracks', 'defense'], foreign: ['office', 'foreign'], culture: ['hall', 'culture'],
  science: ['hall', 'science'], theatre: ['cinema', 'theatre'], health: ['hospital', 'health'], base: ['barracks', 'army'] });
Object.assign(POP_KINDS, { district: 4, tax: 2, jobs: 3, weather: 2, defense: 0, foreign: 3, culture: 3, science: 3, theatre: 3, health: 2 });
// ---------- 막사 (실내) ----------
ROOM_SIZE.barracks = [28, 20, 6]; ROOM_WALL.barracks = [0xc8cdb8, 0x6a6e5a];
ROOM_FURN.barracks = function(g, x, z, w, d, R){
  for (let k = 0; k < 6; k++){ const bx = x - 11 + k * 4.4; for (const y of [.5, 1.7]) gBox(g, 2, .3, 4, bx, y, z - 6, 0x4a5a32); for (const [a, b] of [[-1, -2], [1, -2], [-1, 2], [1, 2]]) gBox(g, .12, 2.2, .12, bx + a * .95, 1.1, z - 6 + b * .95, 0x3a3a3a); }
  for (let k = 0; k < 6; k++){ gBox(g, .3, 1.6, .2, x + 10.6, 1.4, z - 2 + k * .7, 0x2a2a2a); } gBox(g, .6, 2.4, 4.6, x + 11, 1.2, z, 0x5a4a32);
  gBox(g, 6, 1, 3.4, x - 2, .5, z + 2, 0x5a4a32); gBox(g, 5.4, .05, 3, x - 2, 1.03, z + 2, 0x7a9a6a); gCyl(g, .08, .08, 4, x - 11, 2, z + 4, 0xcccccc, 4); gBox(g, 2, 1.2, .05, x - 10, 3.4, z + 4, 0x4a5a32);
  xbox(x - 5, x + 1, z + .3, z + 3.7, 1); R.staff = [[-4, 4], [6, 2]]; svcPt(R, x - 2, z + 4.6, '부대 업무 보기', 'desk', 0x9be27a); };
// ---------- 대열 훈련 병사 (인스턴스로 가볍게) ----------
const SOLD_GEO = new Map();
function soldGeo(c){ if (SOLD_GEO.has(c)) return SOLD_GEO.get(c); const g = new GeoBuilder(), K = 0x2a2620;
  for (const s of [-1, 1]){ gBox(g, .2, .85, .22, s * .13, .43, 0, c); gBox(g, .22, .12, .3, s * .13, .06, .04, K); gBox(g, .14, .62, .16, s * .32, 1.15, 0, c); }
  gBox(g, .52, .62, .3, 0, 1.18, 0, c); gBox(g, .54, .1, .32, 0, .9, 0, K); gSph(g, 0, 1.68, 0, .15, .17, .15, 0xc89a78, 8); gSph(g, 0, 1.78, 0, .19, .13, .21, c, 8);
  gBox(g, .06, .08, .8, .22, 1.3, .1, 0x1a1a1a, -1.1); const geo = g.build(); SOLD_GEO.set(c, geo); return geo; }
const CAMO = { eg: 0xb89a6a, mx: 0x9a8a5a, ru: 0xdfe5ea, in: 0x8a7a52, au: 0x8a7a52, uk: 0x7a7050, us: 0x4f5a3a, cn: 0x3f5a32, jp: 0x55603f, ke: 0x5a5a3a, br: 0x46583a, pe: 0x5a6040, eu: 0x4a5a5a, it: 0x55604a, isl: 0x4a5a3a };
const FORMS = [], ARMY_COUNT = {};
// 기기 힘에 맞춘 배율(1이면 모두 보이기). 62_light.js가 프레임을 재서 올리고 내린다
const LITE = { k: 1, bad: 0, good: 0, t: 0 }, armyShare = d => clamp((d < 70 ? 1 : d < 180 ? .8 : .5) * (.3 + .7 * LITE.k) * (LOW && d > 70 ? .8 : 1), .15, 1);
const SOLD_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
function addFormation(A, x, z, cols, rows, sp, yaw){
  const n = cols * rows, m = new THREE.InstancedMesh(soldGeo(CAMO[A.key] || 0x4a5a3a), SOLD_MAT, n); m.frustumCulled = false; m.castShadow = true; scene.add(m);
  // 그리는 순서를 섞어 두면, 멀리서 일부만 그려도 대열이 고르게 보인다
  const ord = Array.from({ length: n }, (_, i) => i), r = mulberry32(Math.round(x * 7 + z * 13) | 0); for (let i = n - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; }
  const F = { A, x, z, cols, rows, sp, yaw, m, n, ord, t: 0, face: yaw, tgt: yaw, vis: true }; FORMS.push(F); ARMY_COUNT[A.key] = (ARMY_COUNT[A.key] || 0) + n; formSync(F, 0); return F; }
const _fd = new THREE.Object3D();
function formSync(F, dt){ F.t += dt; F.face = damp(F.face, F.tgt, 3, dt); const c = Math.cos(F.yaw), s = Math.sin(F.yaw);
  for (let q = 0; q < F.m.count; q++){ const i = F.ord[q], u = (i % F.cols - (F.cols - 1) / 2) * F.sp, v = (Math.floor(i / F.cols) - (F.rows - 1) / 2) * F.sp, step = Math.max(0, Math.sin(F.t * 5.2 + (i % 2) * Math.PI));
    _fd.position.set(F.x + u * c + v * s, step * .07, F.z - u * s + v * c); _fd.rotation.set(0, F.face, 0); _fd.updateMatrix(); F.m.setMatrixAt(q, _fd.matrix); }
  F.m.instanceMatrix.needsUpdate = true; }
let formT = 0;
function formFrame(dt, px, pz){ formT += dt;
  for (const F of FORMS){ const d = Math.hypot(F.x - px, F.z - pz), vis = d < 800 && openAt('parade', F.A.key); if (vis !== F.vis){ F.vis = vis; F.m.visible = vis; } if (!vis) continue; const c0 = F.m.count; F.m.count = Math.max(1, Math.round(F.n * armyShare(d))); F.m.castShadow = d < (LOW ? 70 : 200) * LITE.k; if (d > 360 && F.m.count <= c0) continue; if (d > 130 && (frameNo + Math.round(F.x)) % 3){ F.t += dt; continue; }
    if (Math.floor(formT / 7) % 2 !== Math.floor((formT - dt) / 7) % 2) F.tgt = F.tgt === F.yaw ? F.yaw + Math.PI : F.yaw; formSync(F, dt); } }
const SALUTE = new Set();
function salute(F){ showCenter(`${F.A.name} 군 사열`, `병사 ${F.n}명이 경례해요! · ${F.A.name} 전체 병력 ${ARMY_COUNT[F.A.key]}명`, 'win', 3.2); sfx('mission'); if (!SALUTE.has(F.A.key)){ SALUTE.add(F.A.key); player.money += 200; notify('첫 사열 · +$200', 2.4); if (SALUTE.size >= 5) achieve('general'); } }
ACH.push(['general', '명예 장군', '다섯 나라 군대를 사열하기'], ['citizen', '모범 시민', '외국 세무서에서 세금 내기'], ['worker', '해외 근로자', '고용센터 일 마치기']);
// ---------- 나라마다 짓기 ----------
function buildCountryLife3(A, ap, g, rng){
  const P = PAL[A.key], c0 = A.cities[0]; if (!P || !c0) return; const cn = c0.name, near = { x: c0.cx, z: c0.cz, r: c0.n * 40 + 750 };
  const add = (kind, name, R, nearIt, builder) => { const p = freeIn(A, R, rng, nearIt ? near : null) || freeIn(A, R, rng, null); if (!p) return null; const rad = builder(g, p.x, p.z, P, A) || R;
    absign(p.x - 9, p.z + rad * .55 + 6, name, kind === 'defense' || kind === 'base' || kind === 'parade' ? '#203040' : '#1a2a4a', '#ffffff', 0, g); const s = { A, name, x: p.x, z: p.z, r: rad + 6, kind: 'fac', fk: kind }; SITES.push(s); LIFE_SITES.push(s); A.res.push({ x: p.x, z: p.z, r: rad + 6 }); return s; };
  for (const k of Object.keys(FAC3)) if (k !== 'parade') add(k, FAC3_NAME[k](A, cn), k === 'defense' ? 34 : 28, true, FAC3[k]);
  for (let i = 0; i < 2; i++) add('base', `${A.name} 제${i + 2} 군 기지`, 62, false, (g2, x, z, P2, A2) => FAC.base(g2, x, z, P2, A2, {}));
  const pg = add('parade', `${A.name} 연병장`, 46, false, FAC3.parade), nb = Math.min(3, SITES.filter(q => q.A === A && q.fk === 'base').length);
  // 500명: 연병장 200 + 기지 3곳 × 100 (기지를 못 지은 만큼 연병장에 더 세운다)
  if (pg){ const F = addFormation(A, pg.x, pg.z + 2, 20, 10 + (3 - nb) * 5, 2, 0); addInter(pg.x, pg.z - 18, `${A.name} 군 사열하기`, () => salute(F), 0x9be27a, 3.2); }
  for (const s of SITES.filter(q => q.A === A && q.fk === 'base').slice(0, 3)){ const F = addFormation(A, s.x - 28, s.z + 22, 10, 10, 1.5, 0); addInter(s.x - 28, s.z + 33, `${s.name} 부대 사열하기`, () => salute(F), 0x9be27a, 3); }
}
// ---------- 업무 메뉴 더 ----------
const openRoomSvcAM = openRoomSvc;
openRoomSvc = function(kind){
  const s = ROOM.site; if (!s || kind !== 'desk') return openRoomSvcAM(kind); const A = s.A, P = player, T = ROOM.label || s.name, sub = `${A.name} · ${A.greet}`; let items = null;
  const jobTo = (label, pay) => { const L = SITES.filter(q => q.A === A && q !== s && (q.kind === 'fac' || q.kind === 'inst' || q.kind === 'village')); const t = pick(L); if (!t) return; ROOM.job = { x: t.x, z: t.z, name: t.name, pay, label }; setGps({ x: t.x, z: t.z }); showBanner(`${label}`, `${t.name}까지 가요 · 보수 $${pay}`, 'win'); };
  switch (ROOM.svc){
    case 'district': items = [{ name: '주민 민원 처리 돕기', desc: '+$80 (90초에 한 번)', act: () => { if (!coolOk('district', 90)) return notify('잠시 뒤에 다시 도와주세요', 2); P.money += 80; notify('민원 서류를 정리했어요 · +$80', 2.4); } }, (A.key === 'home' ? { name: '주민등록증 받기', act: () => showBanner('주민등록증', '우리나라 주민으로 등록돼 있어요', 'win') } : { name: '외국인 등록증 받기', act: () => showBanner('외국인 등록증', `${A.name}에 머무는 여행자로 등록됐어요`, 'win') }), { name: '구청장과 인사하기', desc: '처음이면 +$100', act: () => { if (coolOk('gu' + A.key, 1e9)) P.money += 100; showCenter('구청', `"${A.greet.split(' (')[0]} 우리 구에 온 걸 환영해요!"`, 'win', 3); } }]; break;
    case 'tax': items = [{ name: '세금 내기', desc: '모범 납세자가 되면 수배 별 하나가 줄어요', price: 200, act: () => { achieve('citizen'); if (W.stars > 0){ W.stars--; W.heat = Math.max(0, W.heat - 10); } showBanner('납세 완료', '모범 시민이에요!', 'win'); } }, { name: '세금 환급 받기', desc: '나라마다 한 번', act: () => { if (!coolOk('refund' + A.key, 1e9)) return notify('이미 환급을 받았어요', 2); const v = 50 + Math.floor(rand() * 6) * 50; P.money += v; showBanner('세금 환급', `+$${v}`, 'win'); } }]; break;
    case 'jobs': items = [{ name: '서류 배달 일', desc: '목적지에 가면 $300', act: () => jobTo('서류 배달', 300) }, { name: '공원 청소 일', desc: '공원에 가면 $200', act: () => { const pk = SITES.find(q => q.A === A && q.fk === 'park'); if (!pk) return jobTo('청소 일', 200); ROOM.job = { x: pk.x, z: pk.z, name: pk.name, pay: 200, label: '공원 청소' }; setGps({ x: pk.x, z: pk.z }); showBanner('공원 청소', `${pk.name}에 가요 · 보수 $200`, 'win'); } }, { name: '짐 나르기 일', desc: '목적지에 가면 $350', act: () => jobTo('짐 나르기', 350) }]; break;
    case 'weather': items = [{ name: '날씨 예보 보기', act: () => notify(`${A.name} 예보: ${pick(['맑음', '구름 조금', '오후에 소나기', '바람이 강해요', '밤에 비'])}`, 3) }, { name: '비 오게 하기', desc: '구름 씨 뿌리기 실험', price: 100, act: () => { ENV.raining = true; ENV.wT = 240; showBanner('인공 강우', '곧 비가 내려요', 'win'); } }, { name: '맑게 하기', price: 100, act: () => { ENV.raining = false; ENV.wT = 300; showBanner('맑음', '구름이 걷혀요', 'win'); } }]; break;
    case 'defense': case 'army': items = [{ name: '병력 현황', desc: `${A.name} 병력 ${ARMY_COUNT[A.key] || 0}명`, act: () => showCenter(`${A.name} 군`, `병력 ${ARMY_COUNT[A.key] || 0}명 · 군 기지 ${SITES.filter(q => q.A === A && q.fk === 'base').length}곳 · 연병장 · 국경 초소`, 'win', 3.6) },
      { name: '소총과 탄약 받기', desc: '소총 + 탄약 90발', price: 250, act: () => { (P.weapons.rifle ||= { clip: 30, ammo: 0 }).ammo += 90; notify('소총 탄약 +90', 2.4); updateHUD(true); } }, { name: '군인 부하 고용', desc: '군인이 따라다니며 싸워요 ($3,000)', act: () => hireAlly('army') },
      { name: '훈련하기', desc: '체력 +40 (1분에 한 번)', act: () => { if (!coolOk('drill', 60)) return notify('숨 좀 돌리고 해요', 2); heal(40); notify('훈련 완료 · 체력 +40', 2.4); } }]; break;
    case 'foreign': items = [{ name: '모든 나라 비자', desc: '모든 국경 검문소를 통과할 수 있어요', price: 300, act: () => { for (const b of BORDERS) BORDER_OK.add(b.name); showBanner('모든 나라 비자', '모든 국경을 통과할 수 있어요', 'win'); } }, { name: '외교관과 대화', act: () => showCenter(`${A.name} 외교부`, `${A.culture} 다른 나라와 사이좋게 지내는 일을 해요.`, 'win', 3.6) }]; break;
    case 'culture': items = [{ name: '인사말 배우기', act: () => showCenter(`${A.name} 인사말`, `${A.greet} · ${A.culture}`, 'win', 3.6) }, { name: '전통 옷 입어 보기', desc: '옷 고르기 화면을 열어요', act: () => setTimeout(() => openUI('clothes'), 50) }, { name: '전통 음악 감상', desc: '체력 +15', act: () => { heal(15); showBanner('전통 음악', `${A.name}의 가락이 흘러요`, 'win'); } }]; break;
    case 'science': items = [{ name: '천체 투영관', desc: '밤하늘 체험 (밤이 돼요)', price: 15, act: () => { const f = $('fade'); f.classList.add('on'); setTimeout(() => { ENV.tod = 22; f.classList.remove('on'); showCenter('천체 투영관', '별자리를 실컷 봤어요', 'win', 3); }, 900); } }, { name: '과학 체험', desc: '처음이면 +$50', act: () => { if (coolOk('sci' + A.key, 1e9)) P.money += 50; showCenter('과학 체험', pick(['물이 0도에서 얼어요', '빛은 1초에 30만 km를 가요', '지구는 하루에 한 바퀴 돌아요']), 'win', 3); } }, { name: '우주 전시 관람', act: () => showBanner('우주 전시', '로켓과 인공위성 모형이 가득해요', 'win') }]; break;
    case 'theatre': items = [{ name: '연극 보기', desc: '2시간 · 체력 +25', price: 20, act: () => { const f = $('fade'); f.classList.add('on'); setTimeout(() => { ENV.tod = (ENV.tod + 2) % 24; heal(25); f.classList.remove('on'); showCenter('공연 끝', `${A.name} 국립극장 공연, 박수가 쏟아졌어요`, 'win', 3); }, 1200); } }, { name: '오케스트라 연주회', desc: '체력 +20', price: 15, act: () => { heal(20); showBanner('연주회', '멋진 연주였어요', 'win'); } }]; break;
    case 'health': items = [{ name: '예방 접종', desc: '무료 · 체력 +10', act: () => { heal(10); notify('예방 접종 완료', 2); } }, { name: '응급 처치', desc: '체력 +40 (1분에 한 번)', act: () => { if (!coolOk('clinic', 60)) return notify('잠시 기다려 주세요', 2); heal(40); notify('응급 처치 완료 · 체력 +40', 2.4); } }]; break;
  }
  if (!items) return openRoomSvcAM(kind);
  openSvc(T, sub, items);
};
// 일 마치기 (고용센터 일은 보수가 따로)
const updateExtrasAM0 = updateExtras;
updateExtras = function(dt){ const job = ROOM.job; if (job && job.pay && !ROOM.cur){ const p = nowPos(); if (Math.hypot(p.x - job.x, p.z - job.z) < 40){ ROOM.job = null; player.money += job.pay; showBanner(`${job.label} 완료!`, `${job.name} · +$${job.pay}`, 'win'); achieve('worker'); sfx('cash'); } }
  updateExtrasAM0(dt); try { const p = nowPos(); formFrame(dt, p.x, p.z); } catch (e){ if (!formFrame.err){ formFrame.err = 1; console.warn('form', e); } } };
// ---------- 동물원 · 공원 이용 ----------
function registerParks(){ for (const s of SITES){
  if (s.fk === 'zoo') addInter(s.x, s.z + 58, `${s.name} 관람하기 · $10`, () => { const P = player; if (P.money < 10) return notify('$10이 필요해요', 2); P.money -= 10; heal(10); showCenter(`${s.name}`, '기린·얼룩말·코끼리가 반겨 줘요', 'win', 3); updateHUD(true); }, 0xffd27a, 3);
  if (s.fk === 'park') addInter(s.x + 12, s.z, `${s.name} 벤치에서 쉬기`, () => { if (!coolOk('park', 40)) return notify('조금 더 산책해요', 2); heal(20); showBanner('휴식', `${s.name}에서 쉬었어요 · 체력 +20`, 'win'); }, 0x9be27a, 2.6); } }
const extrasInitAM = extrasInit;
extrasInit = function(d){ extrasInitAM(d); registerParks(); if (d && Array.isArray(d.sal)) for (const k of d.sal) SALUTE.add(k); };
const extraSnapAM = extraSnap;
extraSnap = function(){ return { ...extraSnapAM(), sal: [...SALUTE] }; };
TIPS.push('나라마다 군인 500명이 연병장과 군 기지에서 훈련해요. 사열하면 경례해요.', '고용센터에서 일을 구하면 돈을 벌 수 있어요. 기상청에서는 비를 부를 수도 있어요.', '외교부에서 모든 나라 비자를 한 번에 받을 수 있어요.');
