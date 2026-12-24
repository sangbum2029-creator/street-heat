// =================== 나라마다 더 많이: 기관 4곳 · 전통 집 마을 2곳 · 랜드마크 3~4개 ===================
const PAL = {
  us: { house: 'gable', walls: [0xf2efe6, 0xdfe8ee, 0xe8dcc6, 0xcfe0d0, 0xf0d8d0], roof: 0x5a5f66, inst: 0xf2f0ea, trim: 0xb8b2a6 },
  mx: { house: 'adobe', walls: [0xe87a9a, 0xf2c230, 0x3ab0a8, 0xf08a3a, 0x9a7ad8], roof: 0xb05a3a, inst: 0xf0e0c0, trim: 0xc8a070 },
  pe: { house: 'stone', walls: [0x8a847a, 0x9a8f80, 0x7d776c], roof: 0xb8a060, inst: 0xe8e0d0, trim: 0xa89880 },
  br: { house: 'colorbox', walls: [0xe74c3c, 0xf39c12, 0x27ae60, 0x2980b9, 0x8e44ad, 0xf1c40f], roof: 0xb0503a, inst: 0xf4f4f0, trim: 0xd0d0c8 },
  uk: { house: 'terrace', walls: [0x9a4a3a, 0xa85a44, 0x8a4434], roof: 0x4a4f55, inst: 0xd8c8a8, trim: 0xb8a888 },
  eu: { house: 'mansard', walls: [0xeee4cf, 0xe6dcc4, 0xf2ead8], roof: 0x4a5560, inst: 0xeee4cf, trim: 0xc8bca0 },
  it: { house: 'villa', walls: [0xe0b070, 0xd89060, 0xe8c890, 0xd07850], roof: 0xc0582a, inst: 0xe8d8b8, trim: 0xc0a880 },
  ru: { house: 'izba', walls: [0x8a5a32, 0x7a4e2a, 0x9a6a3a], roof: 0x3a6a4a, inst: 0xe8d090, trim: 0xf4f4f0 },
  cn: { house: 'court', walls: [0x9a9a9a, 0xa8a49c, 0x8e8a84], roof: 0x3a3f44, inst: 0xb03a2e, trim: 0xd8b04a },
  jp: { house: 'machiya', walls: [0xe8e0cc, 0xd8cfb8, 0xf0e8d8], roof: 0x3a3e44, inst: 0xf0ece4, trim: 0x5a4030 },
  in: { house: 'haveli', walls: [0xf2c230, 0xe87a3a, 0xe8508a, 0x7ac0e0, 0xf4f0e8], roof: 0xd8c8a8, inst: 0xc8503a, trim: 0xf4ecd8 },
  eg: { house: 'cube', walls: [0xd8c08a, 0xcdb27a, 0xe0cc9a], roof: 0xc8b07a, inst: 0xd8c08a, trim: 0xb89a6a },
  ke: { house: 'hut', walls: [0xa8784a, 0x9a6a40], roof: 0xc8a85a, inst: 0xe8dcc0, trim: 0x8a6a3a },
  au: { house: 'queens', walls: [0xf4f4f0, 0xe8f0f0, 0xf0ece0], roof: 0xa83a2a, inst: 0xf0ead8, trim: 0x8a8070 },
  isl: { house: 'fale', walls: [0xc8a46a], roof: 0x9c7a3c, inst: 0xf0ead8, trim: 0x9c7a3c },
};
const HOUSE_NAME = { gable: '목조 주택', adobe: '알록달록 흙벽 집', stone: '돌담 초가집', colorbox: '알록달록 언덕 집', terrace: '벽돌 연립주택', mansard: '검은 지붕 집', villa: '주황 기와 집', izba: '통나무집',
  court: '사합원 마당 집', machiya: '목조 전통 가옥', haveli: '색칠한 저택', cube: '흙벽돌 네모 집', hut: '둥근 초가집', queens: '기둥 위 목조 집', fale: '열린 초가 오두막' };
let _gableG = null; const gableG = () => { if (!_gableG){ _gableG = new THREE.CylinderGeometry(1, 1, 1, 3).toNonIndexed(); _gableG.computeVertexNormals(); } return _gableG; };   // 면마다 따로 빛나는 세모기둥
const gRoof = (g, x, yb, z, W, Hh, L, c, alongX) => { const sz = Hh / 1.5; g.add(gableG(), M4(x, yb + .5 * sz, z, -Math.PI / 2, 0, alongX ? Math.PI / 2 : 0, W / 1.732, L, sz), col(c)); };
const gHip = (g, x, yb, z, s, h, c) => gCone(g, s * .75, h, x, yb + h / 2, z, c, 4, Math.PI / 4);
const gDoor = (g, x, z, c = 0x4a3020) => gBox(g, 1.2, 2.2, .12, x, 1.1, z, c);
const gWin = (g, x, y, z, w = 1.3) => gBox(g, w, 1.1, .12, x, y, z, 0x9ec8e8);
// ---------- 전통 집 (문은 +z 쪽) → [가로, 세로] ----------
function house(g, st, x, z, c, roof, trim, r){
  switch (st){
    case 'gable': gBox(g, 10, 5, 8, x, 2.5, z, c); gRoof(g, x, 5, z, 8.8, 3.2, 10.8, roof, true); gDoor(g, x, z + 4.05); gWin(g, x - 3, 2.8, z + 4.05); gWin(g, x + 3, 2.8, z + 4.05); gBox(g, 12, .6, .1, x, .3, z + 7, 0xf4f4f0); gBox(g, .3, 1.1, .3, x + 5, .55, z + 7.5, 0x2a5aa0); return [12, 15];
    case 'adobe': gBox(g, 8, 4.2, 8, x, 2.1, z, c); gBox(g, 8.4, .5, 8.4, x, 4.45, z, trim); for (let k = 0; k < 3; k++) gBox(g, .3, .3, 1.2, x - 2.5 + k * 2.5, 3.8, z + 4.4, 0x6a4a2a); gDoor(g, x, z + 4.05, 0x3a8a8a); gWin(g, x - 2.6, 2.6, z + 4.05, 1); return [9, 10];
    case 'stone': gBox(g, 7, 3.2, 6, x, 1.6, z, c); gRoof(g, x, 3.2, z, 7, 3, 8, roof, true); gDoor(g, x, z + 3.05, 0x5a3a2a); return [8, 8];
    case 'colorbox': gBox(g, 7, 3, 7, x, 1.5, z, c); gBox(g, 6, 3, 6, x + .5, 4.5, z - .5, ABROAD_PAL_ALT(c)); gBox(g, 7.4, .3, 7.4, x, 3.1, z, 0xd8d8d0); gDoor(g, x, z + 3.55); gWin(g, x + 1.5, 4.6, z + 2.55, 1); return [8, 8];
    case 'terrace': gBox(g, 24, 7, 8, x, 3.5, z, c); gRoof(g, x, 7, z, 8.6, 3, 24.4, roof, true); for (let k = 0; k < 4; k++){ gDoor(g, x - 9 + k * 6, z + 4.05, [0x1a3a6a, 0x8a1a1a, 0x1a5a3a, 0x222222][k]); gWin(g, x - 7.2 + k * 6, 2.2, z + 4.05, 1.4); gWin(g, x - 9 + k * 6, 5.2, z + 4.05, 1.6); gBox(g, .9, 2, .9, x - 9 + k * 6, 9.5, z, 0x7a3a2a); } return [25, 10];
    case 'mansard': gBox(g, 10, 7, 8, x, 3.5, z, c); gBox(g, 10.4, 3, 8.4, x, 8.5, z, roof); gBox(g, 9, .4, 7, x, 10.2, z, 0x3a434c); for (let k = 0; k < 3; k++){ gBox(g, 1.4, 1.6, .5, x - 3 + k * 3, 8.6, z + 4.3, 0xf4f0e6); gWin(g, x - 3 + k * 3, 4.6, z + 4.05, 1.1); } gDoor(g, x, z + 4.05, 0x2a3a5a); return [11, 10];
    case 'villa': gBox(g, 10, 6, 9, x, 3, z, c); gHip(g, x, 6, z, 11.5, 3, roof); gDoor(g, x, z + 4.55, 0x5a3a20); for (const s of [-1, 1]){ gWin(g, x + s * 3, 2.6, z + 4.55, 1.2); gWin(g, x + s * 3, 4.8, z + 4.55, 1.2); gBox(g, 1.4, .1, 1.1, x + s * 3, 4.15, z + 4.9, 0x4a7a3a); } return [11, 10];
    case 'izba': gBox(g, 8, 4, 7, x, 2, z, c); for (let k = 0; k < 5; k++) gBox(g, 8.1, .12, 7.1, x, .5 + k * .8, z, 0x6a4422); gRoof(g, x, 4, z, 7.8, 3.8, 8.8, roof, true); gRoof(g, x, 5.2, z, 5.2, 2.7, 9, 0xf4f8fb, true); for (const s of [-1, 1]){ gWin(g, x + s * 2.4, 2.4, z + 3.55, 1.1); gBox(g, 1.5, 1.5, .1, x + s * 2.4, 2.4, z + 3.52, 0xf4f4f0); } gDoor(g, x, z + 3.55); return [9, 9];
    case 'court': for (const [w, d, dx, dz] of [[14, .6, 0, -7], [.6, 14, -7, 0], [.6, 14, 7, 0], [5.6, .6, -4.2, 7], [5.6, .6, 4.2, 7]]) gBox(g, w, 3.4, d, x + dx, 1.7, z + dz, c); gBox(g, 2.8, 3.8, .7, x, 1.9, z + 7, 0xb03a2e); gBox(g, 8, 4, 6, x, 2, z - 3, 0xb8b0a4); gHip(g, x, 4, z - 3, 10, 2.6, roof); gBox(g, 14.6, .5, 1.2, x, 3.6, z - 7, roof); return [15, 15];
    case 'machiya': gBox(g, 9, 4.6, 9, x, 2.3, z, c); for (let k = 0; k < 4; k++) gBox(g, .25, 4.6, .12, x - 3.6 + k * 2.4, 2.3, z + 4.56, trim); gBox(g, 9.2, .3, .2, x, 2.6, z + 4.6, trim); gHip(g, x, 4.6, z, 12.5, 2.8, roof); gBox(g, 2.4, 2.2, .14, x, 1.1, z + 4.58, 0xd8c8a0); return [11, 11];
    case 'haveli': gBox(g, 8, 6, 8, x, 3, z, c); gBox(g, 8.4, .8, 8.4, x, 6.4, z, trim); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) gCyl(g, .12, .12, 1.6, x + a * 1.2, 7.6, z + b * 1.2, trim, 5); gSph(g, x, 8.6, z, 1.7, 1.4, 1.7, 0xf4ecd8, 10); gDoor(g, x, z + 4.05, 0x6a3a1a); gBox(g, 2.4, 1.2, .6, x, 4.2, z + 4.3, trim); return [9, 9];
    case 'cube': gBox(g, 7, 4, 7, x, 2, z, c); gBox(g, 7.2, .7, 7.2, x, 4.35, z, trim); gBox(g, 6, .1, 6, x, 4.05, z, 0x9a8a6a); for (const s of [-1, 1]) gBox(g, .9, .9, .12, x + s * 2, 2.8, z + 3.55, 0x3a3226); gDoor(g, x, z + 3.55, 0x5a3a20); return [8, 8];
    case 'hut': gCyl(g, 3.2, 3.2, 2.6, x, 1.3, z, c, 12); gCone(g, 4.2, 3.2, x, 4.2, z, roof, 12); gBox(g, 1, 1.8, .3, x, .9, z + 3.15, 0x3a2a1a); return [8, 8];
    case 'queens': for (const [a, b] of [[-4.5, -4], [4.5, -4], [-4.5, 4], [4.5, 4]]) gBox(g, .35, 1.8, .35, x + a, .9, z + b, 0x8a8070); gBox(g, 10, 4, 9, x, 3.8, z, c); gHip(g, x, 5.8, z, 13, 2.6, roof); gBox(g, 10.6, .2, 2.2, x, 1.9, z + 5.4, 0xc8c0b0); gBox(g, 10.6, 1, .12, x, 2.5, z + 6.4, 0xf4f4f0); gBox(g, 2, .2, 3, x + 3.6, .9, z + 7.4, 0x9a9080, -.6); gDoor(g, x, z + 4.56); return [12, 15];
    case 'fale': gBox(g, 8, .4, 7, x, .2, z, 0xc8b490); for (const [a, b] of [[-3.6, -3.1], [3.6, -3.1], [-3.6, 3.1], [3.6, 3.1], [0, -3.1], [0, 3.1]]) gCyl(g, .15, .15, 2.4, x + a, 1.6, z + b, 0x6b5a3a, 5); gHip(g, x, 2.8, z, 10.5, 3, roof); return [9, 8];
  }
  return [8, 8];
}
const ABROAD_PAL_ALT = c => [0xf39c12, 0x27ae60, 0x2980b9, 0x8e44ad, 0xf1c40f, 0xe74c3c][(c >> 4) % 6];
// ---------- 기관 (박물관 · 중앙역 · 대학교 · 시청) ----------
function inst(g, kind, x, z, P){
  const W = P.inst, T = P.trim, R = P.roof;
  if (kind === 'museum'){ gBox(g, 46, 1.2, 30, x, .6, z, T); gBox(g, 40, 12, 22, x, 7.2, z - 2, W); for (let k = 0; k < 8; k++) gCyl(g, .8, .9, 10, x - 14 + k * 4, 6.2, z + 10.5, T, 10); gBox(g, 34, 1.2, 4, x, 11.8, z + 10.5, T); gRoof(g, x, 12.4, z + 10.5, 4.6, 3.4, 34.4, T, true); gBox(g, 41, .6, 23, x, 13.5, z - 2, R); gBox(g, 3, 4, .2, x, 3.2, z + 9.05, 0x3a3226); return 28; }
  if (kind === 'station'){ gBox(g, 56, 10, 22, x, 5, z, W); const arc = new THREE.CylinderGeometry(11.5, 11.5, 56, 18, 1, false, 0, Math.PI); g.add(arc, M4(x, 10, z, 0, 0, Math.PI / 2), col(R)); for (let k = 0; k < 7; k++) gBox(g, 3.4, 5, .2, x - 21 + k * 7, 4.6, z + 11.05, 0x7fb6d9);
    gBox(g, 7, 30, 7, x + 32, 15, z + 4, W); gCyl(g, 2.4, 2.4, .3, x + 32, 26, z + 7.6, 0xf4efe0, 18, Math.PI / 2); gBox(g, .3, 1.8, .2, x + 32, 26.6, z + 7.8, 0x222222); gCone(g, 4.6, 5, x + 32, 32.5, z + 4, R, 4, Math.PI / 4); return 36; }
  if (kind === 'univ'){ gBox(g, 46, 14, 14, x, 7, z - 8, W); for (const s of [-1, 1]) gBox(g, 12, 11, 24, x + s * 29, 5.5, z + 2, W); gBox(g, 8, 30, 8, x, 15, z - 8, T); gCone(g, 5.8, 9, x, 34.5, z - 8, R, 4, Math.PI / 4); gBox(g, 30, .1, 16, x, .05, z + 8, 0x5f9a45);
    for (let k = 0; k < 9; k++){ gWin(g, x - 18 + k * 4.5, 5, z - .95, 2); gWin(g, x - 18 + k * 4.5, 10, z - .95, 2); } return 36; }
  if (kind === 'library'){ gBox(g, 44, 11, 24, x, 5.5, z, W); gBox(g, 36, 8, .3, x, 5, z + 12.05, 0x7fb6d9); for (let k = 0; k < 6; k++) gBox(g, .8, 11, .8, x - 18 + k * 7.2, 5.5, z + 12.4, T); gBox(g, 46, 1.4, 26, x, 11.7, z, T); for (let k = 0; k < 5; k++) gBox(g, 1.2, 3, .4, x - 4 + k * 2, 14, z + 12, [0xc0392b, 0x2a6ad0, 0x27ae60, 0xf1c40f, 0x8e44ad][k]); return 28; }
  if (kind === 'school'){ gBox(g, 40, 9, 12, x, 4.5, z - 10, W); gBox(g, 12, 9, 22, x - 26, 4.5, z - 4, W); for (let k = 0; k < 8; k++){ gWin(g, x - 16 + k * 4.6, 2.6, z - 3.95, 2); gWin(g, x - 16 + k * 4.6, 6.6, z - 3.95, 2); } gBox(g, 41, .6, 13, x, 9.3, z - 10, R);
    gBox(g, 34, .06, 20, x + 4, .03, z + 12, 0xc8945a); for (const sx of [-1, 1]) gBox(g, .3, 2.4, 6, x + 4 + sx * 16, 1.2, z + 12, 0xf4f4f4); gCyl(g, .12, .12, 12, x + 18, 6, z - 2, 0xcccccc, 5); gBox(g, 3, 2, .05, x + 19.5, 11, z - 2, 0x2a6ad0); return 30; }
  if (kind === 'bank'){ gBox(g, 36, 3, 26, x, 1.5, z, T); gBox(g, 30, 16, 20, x, 11, z - 2, 0xd8d4cc); for (let k = 0; k < 6; k++) gCyl(g, 1, 1.1, 13, x - 12.5 + k * 5, 9.5, z + 9.5, 0xeeeae2, 12); gRoof(g, x, 16, z + 9.5, 4, 4, 30, 0xd8d4cc, true); gBox(g, 10, 1.6, .3, x, 14.2, z + 11.8, 0xd8b04a); gBox(g, 4, 6, .2, x, 6, z + 8.1, 0x3a3226); return 24; }
  gBox(g, 32, 16, 20, x, 8, z, W); gCyl(g, 6, 6, 4, x, 18, z, T, 16); gSph(g, x, 20, z, 6.5, 6.5, 6.5, R, 16); gBox(g, 10, 6, .3, x, 3, z + 10.1, 0x3a3226);
  for (let k = 0; k < 3; k++){ gCyl(g, .1, .1, 12, x - 6 + k * 6, 6, z + 16, 0xcccccc, 5); gBox(g, 2.6, 1.6, .05, x - 4.6 + k * 6, 11, z + 16, [0x2a6ad0, 0xe0e0e0, 0xd03a2a][k]); } return 22;
}
// ---------- 나라별 랜드마크 더 ----------
const MORE_LM = {
  us: [['dome', '흰 돔 국회의사당', '흰 돔이 있는 나라의 의회 건물이에요.', { c: 0xf4f2ec }], ['stadium', '야구장', '야구는 미국 사람들이 가장 사랑하는 스포츠 중 하나예요.', { base: true }], ['ferris', '놀이공원 대관람차', '해마다 큰 박람회와 놀이공원이 열려요.', {}]],
  mx: [['cathedral', '쌍둥이 종탑 대성당', '광장 앞에 우뚝 선 오래된 대성당이에요.', { c: 0xd8c09a, twin: true }], ['market', '알록달록 시장', '과일·고추·옥수수를 파는 활기찬 시장이에요.', {}], ['stadium', '축구 경기장', '축구 열기가 아주 뜨거운 나라예요.', {}]],
  pe: [['nazca', '사막의 거대한 그림', '하늘에서 봐야 보이는 거대한 벌새 그림이에요. 비행기로 내려다보세요.', {}], ['cathedral', '돌로 지은 성당', '옛 돌담 위에 세운 성당이에요.', { c: 0xb8a888, twin: true }], ['andes', '안데스 설산들', '세계에서 가장 긴 산맥의 일부예요.', {}]],
  br: [['stadium', '거대한 축구 경기장', '축구는 브라질 사람들의 열정이에요.', { big: true }], ['carnival', '카니발 퍼레이드 거리', '해마다 화려한 삼바 퍼레이드가 열려요.', {}], ['lighthouse', '해안 등대', '긴 해안선을 지키는 등대예요.', {}]],
  uk: [['stones', '고대 돌기둥 유적', '수천 년 전에 세운 커다란 돌기둥 원이에요.', {}], ['palace', '왕궁', '근위병이 지키는 커다란 궁전이에요.', { c: 0xe8e0cc, guard: true }], ['ferris', '강변 대관람차', '도시를 한눈에 내려다보는 큰 바퀴예요.', {}], ['castle', '옛 성', '돌로 쌓은 중세의 성이에요.', { c: 0x9a948a }]],
  eu: [['arch', '개선문', '큰 승리를 기념해 세운 거대한 문이에요.', { c: 0xe0d4b8 }], ['cathedral', '고딕 대성당', '뾰족한 탑과 둥근 장미창이 있는 성당이에요.', { c: 0xcfc4ac, gothic: true }], ['palace', '정원이 있는 궁전', '반듯한 정원과 분수가 있는 화려한 궁전이에요.', { c: 0xeee4cf, garden: true }]],
  it: [['leaning', '기울어진 탑', '땅이 물러서 비스듬히 기울어진 종탑이에요.', {}], ['cathedral', '붉은 돔 대성당', '커다란 붉은 돔이 도시를 내려다봐요.', { c: 0xe8e0cc, dome: 0xc0582a }], ['fountain', '바다 신 분수', '동전을 던지면 다시 온다는 분수예요.', {}], ['columns', '고대 신전', '둥근 지붕과 기둥이 있는 오래된 신전이에요.', { c: 0xc8bca0, round: true }]],
  ru: [['kremlin', '붉은 성벽 요새', '붉은 벽돌 성벽과 초록 뾰족탑의 요새예요.', {}], ['palace', '겨울 궁전', '초록과 흰색의 긴 궁전이에요.', { c: 0x5a9a7a, trim: 0xf4f4f0 }], ['columns', '발레 극장', '기둥 위로 마차 조각이 있는 극장이에요.', { c: 0xe8d090 }]],
  cn: [['forbidden', '옛 황궁', '붉은 벽과 노란 기와의 황제 궁전이에요.', {}], ['heaven', '둥근 지붕 사당', '하늘에 풍년을 빌던 둥근 3층 사당이에요.', {}], ['paifang', '패루 문', '마을 입구에 세운 화려한 문이에요.', {}]],
  jp: [['jcastle', '흰 성', '흰 벽과 여러 층 지붕의 옛 성이에요.', {}], ['golden', '연못 위 금빛 누각', '연못에 비치는 금빛 누각이에요.', {}], ['torii', '붉은 문이 이어진 신사', '붉은 문 수백 개가 길을 따라 이어져요.', {}]],
  in: [['redfort', '붉은 성', '붉은 사암으로 지은 거대한 성이에요.', {}], ['arch', '기념 문', '나라를 지킨 사람들을 기리는 문이에요.', { c: 0xd8b08a }], ['shikhara', '힌두 사원', '탑처럼 높이 솟은 사원이에요.', {}]],
  eg: [['columns', '거대한 기둥 신전', '사람보다 몇 배나 큰 돌기둥이 숲처럼 서 있어요.', { c: 0xcdb27a, egypt: true }], ['obelisk', '오벨리스크', '돌 하나로 깎은 뾰족한 기념탑이에요.', {}], ['mosque', '모스크', '둥근 돔과 높은 첨탑이 있는 사원이에요.', {}], ['market', '바자르 시장', '향신료와 천을 파는 시장이에요.', {}]],
  ke: [['masai', '초원 마을', '울타리 안에 둥근 집이 모인 마을이에요.', {}], ['waterhole', '물웅덩이', '동물들이 물을 마시러 모여요.', {}], ['baobab', '거대한 바오밥 나무', '몸통에 물을 저장하는 커다란 나무예요.', {}], ['parkgate', '국립공원 문', '야생 동물 보호 구역 입구예요.', {}]],
  au: [['archbridge', '철제 아치 다리', '커다란 강철 아치로 만든 다리예요.', {}], ['surf', '해변 구조대와 서핑', '파도타기를 즐기는 해변이에요.', {}], ['reef', '산호초', '알록달록한 산호가 바다 속에 가득해요.', {}]],
  isl: [['lighthouse', '섬 등대', '배들의 길잡이 등대예요.', {}], ['canoes', '해변 카누', '바다를 건너던 전통 카누예요.', {}]],
  aq: [['icebreaker', '쇄빙선', '얼음을 깨며 남극까지 오는 배예요.', {}], ['dish', '전파 망원경', '우주에서 오는 신호를 듣는 망원경이에요.', {}], ['glacier', '빙하 절벽', '수천 년 쌓인 눈이 얼음 절벽이 됐어요.', {}]],
};
const MB = {
  dome(g, x, z, o){ gBox(g, 70, 2, 34, x, 1, z, 0xdcd8d0); gBox(g, 66, 14, 26, x, 9, z, o.c); for (let k = 0; k < 8; k++) gCyl(g, .9, 1, 12, x - 10.5 + k * 3, 8, z + 14, o.c, 10); gRoof(g, x, 16, z + 14, 4, 3.4, 26, o.c, true); gCyl(g, 11, 11, 8, x, 20, z, o.c, 20); gSph(g, x, 24, z, 11, 13, 11, o.c, 20); gCyl(g, 1.6, 1.6, 5, x, 38.5, z, o.c, 10); xbox(x - 35, x + 35, z - 17, z + 17, 30); return 38; },
  stadium(g, x, z, o){ const R = o.big ? 70 : 52, f = o.base ? 0x5f9a45 : 0x4f9a3c; gCyl(g, R - 12, R - 12, .2, x, .1, z, f, 24);
    if (o.base){ gBox(g, 22, .22, 22, x, .12, z + 10, 0xc89a6a, 0, Math.PI / 4); gBox(g, 18, .24, 18, x, .13, z + 10, 0x5f9a45, 0, Math.PI / 4); } else { gBox(g, (R - 16) * 1.3, .24, (R - 16) * .8, x, .12, z, 0x3f8a32); for (const s of [-1, 1]) gBox(g, .5, 2.4, 7, x + s * (R - 16) * .65, 1.2, z, 0xf4f4f4); }
    for (let i = 0; i < 28; i++){ const a = i / 28 * 6.283; gBox(g, R * .24, 10, 6, x + Math.cos(a) * R, 5, z + Math.sin(a) * R, i % 2 ? 0x9aa0a8 : 0xb8bec6, .35 * 0, -a - Math.PI / 2); }
    for (let k = 0; k < 4; k++){ const a = k / 4 * 6.283 + .785; gCyl(g, .6, .6, 26, x + Math.cos(a) * (R + 4), 13, z + Math.sin(a) * (R + 4), 0x888888, 6); gBox(g, 5, 2, .6, x + Math.cos(a) * (R + 4), 26, z + Math.sin(a) * (R + 4), 0xfff6d8); }
    xbox(x - R - 4, x + R + 4, z - R - 4, z + R + 4, 10); return R + 6; },
  ferris(g, x, z){ const R = 26, cy = R + 4; for (const s of [-1, 1]){ gBeam(g, x - 12, 0, z + s * 3, x, cy, z + s * 1.2, 1.2, 0xd8d8d8); gBeam(g, x + 12, 0, z + s * 3, x, cy, z + s * 1.2, 1.2, 0xd8d8d8); }
    for (let i = 0; i < 24; i++){ const a = i / 24 * 6.283, b = (i + 1) / 24 * 6.283; gBeam(g, x + Math.cos(a) * R, cy + Math.sin(a) * R, z, x + Math.cos(b) * R, cy + Math.sin(b) * R, z, .6, 0xe8e8e8); if (i % 2 === 0){ gBeam(g, x, cy, z, x + Math.cos(a) * R, cy + Math.sin(a) * R, z, .25, 0xcccccc); gBox(g, 2.4, 2.4, 2.4, x + Math.cos(a) * R, cy + Math.sin(a) * R - 1.6, z, [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71][i / 2 % 4]); } }
    xbox(x - 13, x + 13, z - 4, z + 4, 50); return 30; },
  cathedral(g, x, z, o){ const C = o.c;
    if (o.dome){ gBox(g, 30, 16, 54, x, 8, z, C); gBox(g, 54, 14, 18, x, 7, z - 6, C); gCyl(g, 10, 10, 8, x, 20, z - 6, C, 12); gSph(g, x, 24, z - 6, 11, 14, 11, o.dome, 12); gCyl(g, 1.4, 1.4, 5, x, 39.5, z - 6, 0xf4f0e6, 8); gBox(g, 7, 44, 7, x + 22, 22, z + 22, C); gCone(g, 5, 6, x + 22, 47, z + 22, o.dome, 4, Math.PI / 4); xbox(x - 27, x + 27, z - 27, z + 27, 30); return 34; }
    gBox(g, 26, 18, 44, x, 9, z - 6, C); gRoof(g, x, 18, z - 6, 26, 10, 44, o.gothic ? 0x6a6a66 : 0xb05a3a, false);
    for (const s of [-1, 1]){ gBox(g, 9, o.gothic ? 34 : 28, 9, x + s * 9, (o.gothic ? 34 : 28) / 2, z + 16, C); if (o.gothic){ gBox(g, 9.4, 1.2, 9.4, x + s * 9, 34.6, z + 16, 0x9a9488); } else { gCone(g, 5.4, 8, x + s * 9, 32, z + 16, 0xb05a3a, 4, Math.PI / 4); gCyl(g, 2, 2, 3, x + s * 9, 25, z + 20.6, 0xc8a050, 8, Math.PI / 2); } }
    gCyl(g, o.gothic ? 4.4 : 3, o.gothic ? 4.4 : 3, .3, x, 16, z + 16.6, o.gothic ? 0x5a6aa0 : 0x7a8ab0, 20, Math.PI / 2); gBox(g, 5, 8, .4, x, 4, z + 16.6, 0x3a3226);
    if (o.gothic) gCone(g, 1.8, 22, x, 37, z - 8, 0x6a6a66, 6); xbox(x - 14, x + 14, z - 28, z + 21, 30); return 32; },
  market(g, x, z){ const CC = [0xe74c3c, 0xf1c40f, 0x2ecc71, 0x3498db, 0xe67e22, 0x9b59b6];
    for (let k = 0; k < 12; k++){ const sx = x - 25 + (k % 6) * 10, sz = z - 6 + Math.floor(k / 6) * 14; gBox(g, 6, 1, 3.2, sx, .9, sz, 0x9a7a4a); for (const a of [-2.8, 2.8]) gCyl(g, .08, .08, 3, sx + a, 1.5, sz, 0x666666, 4); gRoof(g, sx, 3, sz, 4.4, 1.2, 6.6, CC[k % 6], true);
      for (let f = 0; f < 4; f++) gSph(g, sx - 2 + f * 1.3, 1.55, sz, .35, .35, .35, [0xe74c3c, 0xf39c12, 0x27ae60, 0xf1c40f][(k + f) % 4], 6); } return 34; },
  nazca(g, x, z){ const L = (ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); gBox(g, l + 1.5, .06, 1.6, x + (ax + bx) / 2, .04, z + (az + bz) / 2, 0xe8d8b0, 0, -Math.atan2(dz, dx)); };
    const P = [[0, -60], [10, -30], [30, -20], [70, -40], [40, 0], [70, 30], [20, 20], [10, 60], [0, 90], [-10, 60], [-20, 20], [-70, 30], [-40, 0], [-70, -40], [-30, -20], [-10, -30], [0, -60]];
    for (let i = 0; i < P.length - 1; i++) L(P[i][0] * 1.6, P[i][1] * 1.6, P[i + 1][0] * 1.6, P[i + 1][1] * 1.6); L(0, -96, 0, -180); return 150; },
  andes(g, x, z){ for (let k = 0; k < 4; k++) snowPeak(g, x + k * 260 - 390, z + (k % 2) * 120, 200 + k * 20, 300 + (k % 3) * 60, 0x6a7a68); return 520; },
  carnival(g, x, z){ gBox(g, 160, .1, 16, x, .05, z, 0xd0c8b8); for (const s of [-1, 1]) gBox(g, 160, 6, 6, x, 3, z + s * 14, 0xe8e0d0); const CC = [0xe74c3c, 0xf1c40f, 0x2ecc71, 0x3498db, 0x9b59b6, 0xff7ad9];
    for (let k = 0; k < 5; k++){ const fx = x - 60 + k * 30; gBox(g, 9, 2, 4.4, fx, 1.4, z, CC[k]); gSph(g, fx, 5, z, 3, 3.6, 2.2, CC[(k + 2) % 6], 10); gCone(g, 1.4, 4, fx + 3, 6, z, CC[(k + 4) % 6], 6); for (let f = 0; f < 6; f++) gSph(g, fx - 4 + f * 1.6, 7.6 + (f % 2), z, .5, .9, .2, CC[(k + f) % 6], 6); }
    for (let k = 0; k < 20; k++) gBox(g, 2, 1.4, .05, x - 76 + k * 8, 8.5 + (k % 2) * .4, z, CC[k % 6]); xbox(x - 80, x + 80, z + 11, z + 17, 6); xbox(x - 80, x + 80, z - 17, z - 11, 6); return 84; },
  lighthouse(g, x, z){ for (let k = 0; k < 6; k++) gCyl(g, 3.4 - k * .25, 3.6 - k * .25, 5, x, 2.5 + k * 5, z, k % 2 ? 0xc0392b : 0xf4f4f4, 14); gCyl(g, 2.6, 2.6, 3, x, 31.5, z, 0xfff6c8, 14); gCone(g, 3, 3, x, 34.5, z, 0x2a2a2a, 14); gBox(g, 8, 3.4, 6, x + 7, 1.7, z, 0xf4f4f0); gRoof(g, x + 7, 3.4, z, 6.4, 2, 8.4, 0xc0392b, true); xbox(x - 4, x + 11, z - 4, z + 4, 30); return 14; },
  stones(g, x, z){ const R = 22; for (let i = 0; i < 30; i++){ const a = i / 30 * 6.283; gBox(g, 2.4, 6, 1.3, x + Math.cos(a) * R, 3, z + Math.sin(a) * R, 0x8a8a84, 0, -a); if (i % 2 === 0){ const b = (i + 1) / 30 * 6.283, am = (a + b) / 2; gBox(g, 5.4, 1, 1.4, x + Math.cos(am) * R, 6.5, z + Math.sin(am) * R, 0x7f7f7a, 0, -am - Math.PI / 2); } }
    for (let k = 0; k < 5; k++){ const a = k / 5 * 3.6 + 1.3; for (const s of [-1, 1]) gBox(g, 2.6, 8, 1.6, x + Math.cos(a) * 10 + Math.sin(a) * s * 1.8, 4, z + Math.sin(a) * 10 - Math.cos(a) * s * 1.8, 0x86867f, 0, -a); gBox(g, 6.4, 1.2, 1.8, x + Math.cos(a) * 10, 8.6, z + Math.sin(a) * 10, 0x7a7a74, 0, -a - Math.PI / 2); } return 26; },
  palace(g, x, z, o){ const C = o.c, T = o.trim || 0xf4f0e6; gBox(g, 120, 18, 20, x, 9, z, C); for (let k = 0; k < 20; k++){ gWin(g, x - 57 + k * 6, 5, z + 10.05, 1.6); gWin(g, x - 57 + k * 6, 12, z + 10.05, 1.6); gBox(g, .5, 18, .4, x - 60 + k * 6, 9, z + 10.2, T); }
    gBox(g, 121, 1.4, 21, x, 18.7, z, T); gBox(g, 30, 24, 22, x, 12, z + 1, C); gRoof(g, x, 24, z + 12, 3.4, 4, 30, T, true); gBox(g, 8, 6, .3, x, 3, z + 12.2, 0x3a3226);
    if (o.guard) for (const s of [-1, 1]){ gBox(g, 1.6, 3, 1.6, x + s * 8, 1.5, z + 20, 0x2a2a2a); gCyl(g, .3, .3, 1.8, x + s * 8, 2.4, z + 20.9, 0xc0392b, 6); gCyl(g, .35, .35, 1, x + s * 8, 3.4, z + 20.9, 0x1a1a1a, 6); }
    if (o.garden){ for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) gBox(g, 22, .6, 14, x - 39 + i * 26, .3, z + 34 + j * 18, 0x3f7a32); gCyl(g, 6, 6, .8, x, .4, z + 52, 0xd8d0c0, 16); gCyl(g, 5.2, 5.2, .3, x, .85, z + 52, 0x3f8fbf, 16); gCyl(g, .3, .5, 3, x, 2, z + 52, 0xd8d0c0, 8); }
    xbox(x - 60, x + 60, z - 10, z + 12, 24); return 64; },
  castle(g, x, z, o){ const C = o.c, R = 28; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]){ gCyl(g, 5, 5.4, 20, x + a * R, 10, z + b * R, C, 10); gCyl(g, 5.6, 5.6, 1.6, x + a * R, 20.8, z + b * R, 0x8a847a, 10); }
    for (const [w, d, dx, dz] of [[2 * R, 4, 0, -R], [2 * R, 4, 0, R], [4, 2 * R, -R, 0], [4, 2 * R, R, 0]]){ gBox(g, w, 14, d, x + dx, 7, z + dz, C); for (let k = 0; k < 10; k++) gBox(g, w > 4 ? 2 : 4.4, 1.8, w > 4 ? 4.4 : 2, x + dx + (w > 4 ? -R + 3 + k * 5.6 : 0), 14.9, z + dz + (w > 4 ? 0 : -R + 3 + k * 5.6), C); }
    gBox(g, 16, 26, 16, x, 13, z, C); gBox(g, 7, 9, .5, x, 4.5, z + R + 2.1, 0x3a3226); xbox(x - R - 5, x + R + 5, z - R - 5, z + R + 5, 26); return R + 8; },
  arch(g, x, z, o){ const C = o.c; for (const s of [-1, 1]) gBox(g, 12, 34, 16, x + s * 12, 17, z, C); gBox(g, 36, 12, 16, x, 40, z, C); gBox(g, 37, 1.4, 17, x, 34.6, z, 0xc8bca0); gBox(g, 38, 1.6, 18, x, 46.6, z, 0xc8bca0);
    for (const s of [-1, 1]) gBox(g, 8, 10, .4, x + s * 12, 18, z + 8.1, 0xb8aa88); xbox(x - 18, x - 6, z - 8, z + 8, 40); xbox(x + 6, x + 18, z - 8, z + 8, 40); return 24; },
  leaning(g, x, z){ const tilt = .07; for (let k = 0; k < 8; k++){ const y = 3 + k * 6.2, dx = Math.sin(tilt) * y; gCyl(g, 7.4, 7.4, 6, x + dx, y, z, 0xf4f0e6, 18, 0, 0, -tilt); gCyl(g, 7.9, 7.9, .7, x + dx + Math.sin(tilt) * 3, y + 3, z, 0xe0dccf, 18, 0, 0, -tilt); }
    gCyl(g, 5.2, 5.2, 5, x + Math.sin(tilt) * 54, 54, z, 0xf4f0e6, 16, 0, 0, -tilt); xbox(x - 8, x + 12, z - 8, z + 8, 56); return 16; },
  fountain(g, x, z){ gBox(g, 46, 22, 8, x, 11, z - 14, 0xe8dcc4); for (let k = 0; k < 6; k++) gCyl(g, .9, 1, 16, x - 15 + k * 6, 10, z - 9.5, 0xf4ecd8, 10); gBox(g, 6, 9, 3, x, 6, z - 9, 0xf4f0e6); gSph(g, x, 12, z - 8.6, 1.6, 2.2, 1.4, 0xf4f0e6, 10);
    gCyl(g, 18, 18, 1.2, x, .6, z + 2, 0xe0d4bc, 24); gCyl(g, 16.6, 16.6, .3, x, 1.1, z + 2, 0x3fa0c8, 24); for (let k = 0; k < 5; k++) gBox(g, 3, 2 + (k % 2), 2, x - 8 + k * 4, 1, z - 5, 0xd8ccb4); xbox(x - 23, x + 23, z - 18, z - 9, 22); return 26; },
  columns(g, x, z, o){ const C = o.c;
    if (o.round){ gCyl(g, 20, 20, 18, x, 9, z, C, 24); gSph(g, x, 18, z, 20, 11, 20, 0xb0a890, 24); gBox(g, 30, 16, 12, x, 8, z + 22, C); for (let k = 0; k < 8; k++) gCyl(g, 1, 1.1, 14, x - 13 + k * 3.7, 7, z + 29, 0xd8ccb4, 10); gRoof(g, x, 14, z + 26, 12, 5, 32, C, true); xbox(x - 20, x + 20, z - 20, z + 28, 22); return 32; }
    if (o.egypt){ for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++){ gCyl(g, 2.4, 2.8, 20, x - 25 + i * 10, 10, z - 15 + j * 10, C, 12); gCyl(g, 3.4, 2.4, 2.6, x - 25 + i * 10, 21.3, z - 15 + j * 10, 0xc2a062, 12); }
      gBox(g, 64, 2, 44, x, 23.6, z, 0xc2a062); for (const s of [-1, 1]) gBox(g, 18, 26, 12, x + s * 42, 13, z + 22, C); xbox(x - 30, x + 30, z - 20, z + 20, 26); xbox(x - 51, x + 51, z + 16, z + 28, 26); return 54; }
    gBox(g, 40, 18, 26, x, 9, z, C); for (let k = 0; k < 8; k++) gCyl(g, 1, 1.1, 14, x - 14 + k * 4, 8, z + 15, 0xf4ecd8, 10); gRoof(g, x, 15, z + 15, 5, 4, 36, C, true); gBox(g, 6, 3, 4, x, 21, z + 11, 0x8a6a3a); for (let k = 0; k < 4; k++) gBox(g, 1, 2.4, 3, x - 3 + k * 2, 23.6, z + 11, 0x6a4a2a); xbox(x - 20, x + 20, z - 13, z + 17, 22); return 30; },
  kremlin(g, x, z){ const R = 60; for (const [w, d, dx, dz] of [[2 * R, 3, 0, -R], [2 * R, 3, 0, R], [3, 2 * R, -R, 0], [3, 2 * R, R, 0]]){ gBox(g, w, 10, d, x + dx, 5, z + dz, 0xa83a2e); for (let k = 0; k < 20; k++) gBox(g, w > 3 ? 2 : 3.6, 2, w > 3 ? 3.6 : 2, x + dx + (w > 3 ? -R + 3 + k * 6 : 0), 11, z + dz + (w > 3 ? 0 : -R + 3 + k * 6), 0xa83a2e); }
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1]]){ const tx = x + a * R, tz = z + b * R; gBox(g, 8, 22, 8, tx, 11, tz, 0xb0443a); gCone(g, 6, 14, tx, 29, tz, 0x2f6a4a, 4, Math.PI / 4); gSph(g, tx, 37, tz, .8, .8, .8, 0xe8402a, 8); }
    gBox(g, 40, 14, 30, x, 7, z - 10, 0xe8d8a8); gCyl(g, 4, 4, 10, x + 10, 19, z, 0xf4f0e6, 12); gSph(g, x + 10, 26, z, 4.4, 5.4, 4.4, 0xd8b04a, 12); for (let k = 0; k < 4; k++) xbox(x + [-R - 2, R - 2, -R, -R][k] + (k > 1 ? 0 : 0), x + [-R + 2, R + 2, R, R][k], z + [-R, -R, -R - 2, R - 2][k], z + [R, R, -R + 2, R + 2][k], 12); return R + 8; },
  forbidden(g, x, z){ const RW = 0xb03a2e, Y = 0xe8b830; for (const [w, d, dx, dz] of [[120, 3, 0, -60], [3, 120, -60, 0], [3, 120, 60, 0], [50, 3, -35, 60], [50, 3, 35, 60]]) gBox(g, w, 8, d, x + dx, 4, z + dz, RW);
    gBox(g, 20, 12, 8, x, 6, z + 60, RW); gHip(g, x, 12, z + 60, 26, 4, Y);
    for (const [hz, s] of [[20, 1.2], [-15, 1], [-42, .8]]){ gBox(g, 40 * s, 3, 24 * s, x, 1.5, z + hz, 0xeeeae2); gBox(g, 34 * s, 10 * s, 18 * s, x, 3 + 5 * s, z + hz, RW); gHip(g, x, 3 + 10 * s, z + hz, 46 * s, 8 * s, Y); xbox(x - 17 * s, x + 17 * s, z + hz - 9 * s, z + hz + 9 * s, 14); }
    xbox(x - 60, x + 60, z - 62, z - 58, 8); xbox(x - 62, x - 58, z - 60, z + 60, 8); xbox(x + 58, x + 62, z - 60, z + 60, 8); xbox(x - 60, x - 10, z + 58, z + 62, 8); xbox(x + 10, x + 60, z + 58, z + 62, 8); return 66; },
  heaven(g, x, z){ for (let k = 0; k < 3; k++) gCyl(g, 26 - k * 5, 27 - k * 5, 2, x, 1 + k * 2, z, 0xf4f2ec, 24); gCyl(g, 11, 11, 10, x, 11, z, 0xb03a2e, 20);
    for (let k = 0; k < 3; k++){ gCone(g, 14 - k * 3.4, 4, x, 18 + k * 6.2, z, 0x2a4aa0, 20); if (k < 2) gCyl(g, 9 - k * 3, 9 - k * 3, 2.6, x, 21.6 + k * 6.2, z, 0xb03a2e, 18); } gSph(g, x, 32, z, 1.4, 1.8, 1.4, 0xd8b04a, 10); xbox(x - 12, x + 12, z - 12, z + 12, 30); return 30; },
  paifang(g, x, z){ for (const s of [-2, -1, 1, 2]) gCyl(g, .9, .9, 12, x + s * 6, 6, z, 0xb03a2e, 10); for (const [w, y] of [[30, 12.6], [18, 15.6]]){ gBox(g, w, 2, 2.4, x, y, z, 0x2f6a5a); gHip(g, x, y + 1, z, w * .95, 2.4, 0x2f4a5a); } gBox(g, 6, 2, .3, x, 10, z + 1.3, 0xd8b04a); xbox(x - 13, x + 13, z - 1.2, z + 1.2, 16); return 18; },
  jcastle(g, x, z){ for (let k = 0; k < 3; k++) gBox(g, 46 - k * 4, 4, 40 - k * 4, x, 2 + k * 4, z, 0x8a8a84); for (let k = 0; k < 5; k++){ const w = 26 - k * 4, y = 12 + k * 6; gBox(g, w, 5, w * .8, x, y + 2.5, z, 0xf4f4f0); gHip(g, x, y + 5, z, w * 1.45, 2.4, 0x5a6a70); }
    gBox(g, 4, 1, 1, x - 2, 43.5, z, 0xd8b04a); gBox(g, 4, 1, 1, x + 2, 43.5, z, 0xd8b04a); xbox(x - 23, x + 23, z - 20, z + 20, 42); return 30; },
  golden(g, x, z){ gCyl(g, 34, 34, .2, x, .1, z, 0x3a7aa8, 24); gBox(g, 18, .6, 14, x, .3, z - 6, 0x8a847a); for (let k = 0; k < 3; k++){ gBox(g, 14 - k * 3, 4.4, 10 - k * 2, x, 2.8 + k * 5, z - 6, k ? 0xe8c040 : 0xd8c8a0); gHip(g, x, 5 + k * 5, z - 6, 22 - k * 5, 2, 0x3a3226); }
    gSph(g, x, 18.6, z - 6, .6, .8, .6, 0xe8c040, 8); for (let k = 0; k < 6; k++) gSph(g, x - 20 + k * 8, 1.6, z + 18 + (k % 2) * 6, 3, 2.4, 3, 0x2f6a32, 8); xbox(x - 9, x + 9, z - 13, z + 1, 18); return 36; },
  torii(g, x, z){ for (let k = 0; k < 14; k++){ const tz = z - 50 + k * 7.5; for (const s of [-1, 1]) gCyl(g, .45, .5, 6.4, x + s * 3.2, 3.2, tz, 0xe0482a, 8); gBox(g, 9, .7, 1, x, 6.6, tz, 0x222222); gBox(g, 7.4, .5, .7, x, 5.6, tz, 0xe0482a); }
    gBox(g, 12, 6, 10, x, 3, z + 62, 0xf4ece0); gHip(g, x, 6, z + 62, 17, 3.4, 0x3a3e44); for (let k = 0; k < 14; k++) for (const s of [-1, 1]) xbox(x + s * 3.2 - .5, x + s * 3.2 + .5, z - 50 + k * 7.5 - .5, z - 50 + k * 7.5 + .5, 6); xbox(x - 6, x + 6, z + 57, z + 67, 6); return 70; },
  redfort(g, x, z){ const C = 0xb0503a, R = 64; for (const [w, d, dx, dz] of [[2 * R, 5, 0, -R], [2 * R, 5, 0, R], [5, 2 * R, -R, 0], [5, 2 * R, R, 0]]) gBox(g, w, 16, d, x + dx, 8, z + dz, C);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [-.3, 1], [.3, 1]]){ const tx = x + a * R, tz = z + b * R; gCyl(g, 5, 5.6, 20, tx, 10, tz, C, 10); for (const [p, q] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) gCyl(g, .3, .3, 3, tx + p, 21.5, tz + q, 0xf4ecd8, 5); gSph(g, tx, 24, tz, 2.8, 2.4, 2.8, 0xf4ecd8, 10); }
    gBox(g, 18, 20, 8, x, 10, z + R, C); gBox(g, 7, 10, .5, x, 5, z + R + 4.1, 0x3a2a1a); xbox(x - R - 3, x + R + 3, z - R - 3, z - R + 3, 16); xbox(x - R - 3, x - R + 3, z - R, z + R, 16); xbox(x + R - 3, x + R + 3, z - R, z + R, 16); xbox(x - R, x + R, z + R - 3, z + R + 3, 16); return R + 8; },
  shikhara(g, x, z){ gBox(g, 30, 3, 30, x, 1.5, z, 0xd8c09a); for (let k = 0; k < 9; k++){ const w = 16 - k * 1.5; gBox(g, w, 3.4, w, x, 4.7 + k * 3.4, z + 2, k % 2 ? 0xe0b070 : 0xd8a060); }
    gSph(g, x, 36, z + 2, 2.2, 1.6, 2.2, 0xd8b04a, 10); gCyl(g, .2, .2, 4, x, 39, z + 2, 0xd8b04a, 5); gBox(g, 10, 8, 8, x, 7, z + 12, 0xe0b070); gHip(g, x, 11, z + 12, 13, 4, 0xd8a060); xbox(x - 8, x + 8, z - 6, z + 16, 36); return 22; },
  obelisk(g, x, z){ gBox(g, 6, 2, 6, x, 1, z, 0xc2a062); g.add(cylG(1.6, 2.4, 30, 4), M4(x, 17, z, 0, Math.PI / 4, 0), col(0xd8bd84)); gCone(g, 2.26, 3.4, x, 33.7, z, 0xd8b04a, 4, Math.PI / 4); xbox(x - 3, x + 3, z - 3, z + 3, 34); return 8; },
  mosque(g, x, z){ gBox(g, 40, 12, 34, x, 6, z, 0xf0e8d8); gCyl(g, 9, 9, 4, x, 14, z, 0xf0e8d8, 16); gSph(g, x, 16, z, 10, 11, 10, 0x3a8a7a, 18); gCyl(g, .2, .2, 4, x, 29, z, 0xd8b04a, 5);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) gSph(g, x + a * 13, 12, z + b * 11, 4, 4.4, 4, 0x3a8a7a, 12);
    for (const s of [-1, 1]){ gCyl(g, 1.8, 2.2, 40, x + s * 26, 20, z + 18, 0xf4ecd8, 10); gCyl(g, 2.8, 2.8, 1, x + s * 26, 34, z + 18, 0xe0d8c8, 10); gCone(g, 1.9, 5, x + s * 26, 42.5, z + 18, 0x3a8a7a, 10); }
    gBox(g, 8, 9, .5, x, 4.5, z + 17.1, 0x3a6a8a); xbox(x - 20, x + 20, z - 17, z + 17, 26); return 30; },
  masai(g, x, z){ for (let i = 0; i < 40; i++){ const a = i / 40 * 6.283; if (i === 10) continue; gBox(g, 4.6, 2, .6, x + Math.cos(a) * 28, 1, z + Math.sin(a) * 28, 0x6a5a3a, 0, -a - Math.PI / 2); }
    for (let k = 0; k < 8; k++){ const a = k / 8 * 6.283 + .2, hx = x + Math.cos(a) * 18, hz = z + Math.sin(a) * 18; gBox(g, 6, 2.2, 4, hx, 1.1, hz, 0x9a6a40, 0, -a); gBox(g, 6.4, .5, 4.4, hx, 2.45, hz, 0x7a5a32, 0, -a); xbox(hx - 3, hx + 3, hz - 3, hz + 3, 3); } gCyl(g, 1.6, 1.6, .4, x, .2, z, 0x3a2a1a, 10); return 32; },
  waterhole(g, x, z){ gCyl(g, 30, 30, .2, x, .1, z, 0x7a6a3a, 24); gCyl(g, 26, 26, .25, x, .15, z, 0x4a7a9a, 24); for (let k = 0; k < 10; k++){ const a = k / 10 * 6.283; gSph(g, x + Math.cos(a) * 31, .8, z + Math.sin(a) * 31, 1.6, 1, 1.4, 0x6a7a3a, 6); } return 34; },
  baobab(g, x, z){ gCyl(g, 3.6, 5, 14, x, 7, z, 0x9a8670, 12); for (let k = 0; k < 7; k++){ const a = k / 7 * 6.283; gBeam(g, x, 13, z, x + Math.cos(a) * 7, 17, z + Math.sin(a) * 7, .8, 0x8a7660); gSph(g, x + Math.cos(a) * 7, 17.6, z + Math.sin(a) * 7, 2.4, 1.4, 2.4, 0x5a7a2e, 8); } xbox(x - 5, x + 5, z - 5, z + 5, 14); return 12; },
  parkgate(g, x, z){ for (const s of [-1, 1]){ gBox(g, 2, 8, 2, x + s * 8, 4, z, 0x6b4a2a); gSph(g, x + s * 8, 8.6, z, 1.4, 1, 1.4, 0x6b4a2a, 8); } gBox(g, 20, 2.4, .6, x, 8, z, 0x8a6a3a); gBox(g, 14, 1.6, .2, x, 8, z + .45, 0xf4ecd8); xbox(x - 9, x - 7, z - 1, z + 1, 8); xbox(x + 7, x + 9, z - 1, z + 1, 8); return 12; },
  archbridge(g, x, z){ gBox(g, 60, 1, 220, x, -.5, z, 0x2a6a9a); LAND.push({ x0: x - 8, x1: x + 8, z0: z - 112, z1: z + 112 }); ABROAD_BOX.push({ x0: x - 8, x1: x + 8, z0: z - 112, z1: z + 112, mc: '#7a7a7a' });
    gBox(g, 14, .6, 224, x, .1, z, 0x6a6a6a); for (const s of [-1, 1]){ for (let i = 0; i < 20; i++){ const a = i / 20 * Math.PI, b = (i + 1) / 20 * Math.PI; gBeam(g, x + s * 7, Math.sin(a) * 40, z - 90 + i * 9, x + s * 7, Math.sin(b) * 40, z - 90 + (i + 1) * 9, 1.4, 0x7a8088); if (i % 2) gBeam(g, x + s * 7, Math.sin(a) * 40, z - 90 + i * 9, x + s * 7, .5, z - 90 + i * 9, .4, 0x7a8088); }
      for (const e of [-1, 1]) gBox(g, 6, 22, 10, x + s * 7, 11, z + e * 100, 0xb8aa90); } xbox(x - 10, x - 7, z - 105, z + 105, 2); xbox(x + 7, x + 10, z - 105, z + 105, 2); return 112; },
  surf(g, x, z){ gBox(g, 70, .1, 30, x, .05, z, 0xeedcae); gBox(g, 4, 3, 4, x, 4.6, z, 0xf2c230); for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) gBox(g, .3, 3.2, .3, x + a, 1.6, z + b, 0xdddddd); gBox(g, 4.6, .3, 4.6, x, 6.2, z, 0xe0482a);
    for (let k = 0; k < 8; k++) gBox(g, .7, .1, 2.6, x - 20 + k * 5, .6, z + 6, [0xf1c40f, 0x3498db, 0xe74c3c, 0x2ecc71][k % 4], .9); for (let k = 0; k < 5; k++){ gCyl(g, .06, .06, 2.4, x + 14 + k * 5, 1.2, z - 6, 0xeeeeee, 4); gCone(g, 1.8, .8, x + 14 + k * 5, 2.6, z - 6, [0xe74c3c, 0xf1c40f, 0x3498db][k % 3], 8); } return 36; },
  reef(g, x, z){ const CC = [0xff7a5a, 0xf1c40f, 0xff7ad9, 0x9b59b6, 0x2ecc71, 0xffa040]; for (let k = 0; k < 60; k++){ const a = k * 2.4, r = 10 + (k * 7) % 60; gSph(g, x + Math.cos(a) * r, -1.5, z + Math.sin(a) * r * .6, 1.4 + (k % 3), 1.2 + (k % 4) * .5, 1.4 + (k % 2), CC[k % 6], 6); } return 0; },
  canoes(g, x, z){ for (let k = 0; k < 5; k++){ const cx = x - 16 + k * 8; gSph(g, cx, .5, z, .7, .5, 4.4, 0x8a5a32, 10); gBeam(g, cx, .6, z - 1, cx + 2.6, .6, z - 1, .15, 0x6b4a2a); gSph(g, cx + 2.6, .5, z - 1, .25, .25, 2.6, 0x6b4a2a, 6); } gBox(g, 6, .3, 4, x + 26, .15, z, 0xc8b490); return 24; },
  icebreaker(g, x, z){ gBox(g, 16, 6, 70, x, 1.4, z, 0xc0302a); gBox(g, 11.3, 6, 11.3, x, 1.4, z + 35, 0xc0302a, 0, Math.PI / 4); gBox(g, 16.2, 1.4, 70.2, x, 4.6, z, 0xf4f4f4); gBox(g, 12, 9, 18, x, 9.6, z - 14, 0xf4f4f4); gBox(g, 12.2, 1.6, 4, x, 12.6, z - 4.4, 0x7fb6d9); gCyl(g, 2.2, 2.4, 8, x, 18, z - 18, 0xe8a030, 12); gBox(g, 2, 14, 2, x, 7, z + 20, 0xe0e0e0); MOUNTS.push({ x, z, r: 30, h: 14 }); return 0; },
  dish(g, x, z){ gBox(g, 8, 4, 8, x, 2, z, 0xd8dce0); gCyl(g, 1.2, 1.2, 10, x, 9, z, 0xb8bec6, 8); g.add(sphG(13, 20, 10, 0, Math.PI * 2, 0, .9), M4(x, 24, z + 4, -2.2, 0, 0), col(0xf4f6f8)); gCyl(g, .3, .3, 10, x, 22, z + 8, 0x9aa0a8, 5); xbox(x - 4, x + 4, z - 4, z + 4, 14); return 18; },
  glacier(g, x, z){ for (let k = 0; k < 12; k++) gBox(g, 40, 30 + (k % 4) * 8, 26, x - 220 + k * 40, 12 + (k % 4) * 4, z + (k % 3) * 6, [0xe8f2f8, 0xd8eaf4, 0xf4f8fb][k % 3]); xbox(x - 240, x + 240, z - 14, z + 26, 40); return 0; },
};
const MORE_LM2 = {
  us: [['lighthouse', '해안 등대', '긴 해안선을 비추는 등대예요.', {}], ['market', '농산물 시장', '주말마다 농부들이 채소와 과일을 팔아요.', {}]],
  mx: [['fountain', '광장 분수', '마을 사람들이 모이는 광장의 분수예요.', {}], ['lighthouse', '항구 등대', '고기잡이배를 안내하는 등대예요.', {}]],
  pe: [['market', '안데스 시장', '알록달록한 천과 감자를 파는 시장이에요.', {}], ['castle', '돌 요새', '커다란 돌을 빈틈없이 쌓은 옛 요새예요.', { c: 0x8a847a }]],
  br: [['cathedral', '식민지풍 성당', '오래된 하얀 성당이에요.', { c: 0xf0ece0, twin: true }], ['market', '열대 과일 시장', '망고와 파파야가 가득한 시장이에요.', {}]],
  uk: [['cathedral', '고딕 사원', '왕의 대관식이 열리던 뾰족한 사원이에요.', { c: 0xcfc4ac, gothic: true }], ['stadium', '축구 경기장', '축구가 시작된 나라로 알려져 있어요.', {}]],
  eu: [['ferris', '놀이공원 관람차', '도시 축제 때 서는 대관람차예요.', {}], ['castle', '강가의 성', '강을 따라 서 있는 옛 성이에요.', { c: 0xe6dcc4 }], ['market', '빵과 치즈 시장', '바게트와 치즈를 파는 시장이에요.', {}]],
  it: [['stadium', '축구 경기장', '축구 열기가 대단한 나라예요.', {}], ['market', '치즈와 올리브 시장', '치즈·올리브·토마토를 파는 시장이에요.', {}]],
  ru: [['cathedral', '황금 돔 성당', '금빛 돔이 반짝이는 성당이에요.', { c: 0xf4f0e6, dome: 0xd8b04a }], ['stadium', '아이스하키 경기장', '겨울 스포츠를 사랑하는 나라예요.', {}]],
  cn: [['market', '야시장', '꼬치와 만두를 파는 밤 시장이에요.', {}], ['stadium', '대형 경기장', '큰 국제 대회가 열린 경기장이에요.', { big: true }]],
  jp: [['market', '어시장', '아침마다 싱싱한 생선을 경매해요.', {}], ['stadium', '야구장', '야구와 축구를 모두 좋아하는 나라예요.', { base: true }]],
  in: [['market', '향신료 시장', '강황·커민·고추 향이 가득한 시장이에요.', {}], ['stadium', '크리켓 경기장', '크리켓은 이 나라에서 가장 인기 있는 스포츠예요.', {}]],
  eg: [['stadium', '축구 경기장', '축구를 무척 좋아하는 나라예요.', {}], ['lighthouse', '옛 항구 등대', '옛날 세계 7대 불가사의 중 하나였던 등대를 떠올리게 해요.', {}]],
  ke: [['market', '마을 시장', '옥수수와 차를 파는 시장이에요.', {}], ['stadium', '육상 경기장', '세계적인 장거리 달리기 선수들이 많은 나라예요.', {}]],
  au: [['stadium', '크리켓 경기장', '크리켓과 럭비를 즐기는 나라예요.', {}], ['ferris', '해변 관람차', '바닷가 놀이공원의 관람차예요.', {}], ['lighthouse', '해안 등대', '거친 바다를 지키는 등대예요.', {}]],
  isl: [['market', '과일 시장', '바나나와 파인애플을 파는 시장이에요.', {}], ['cathedral', '작은 하얀 교회', '바닷가 언덕 위의 작은 교회예요.', { c: 0xf4f4f0, twin: false }]],
};
for (const k in MORE_LM2) MORE_LM[k] = [...(MORE_LM[k] || []), ...MORE_LM2[k]];
// ---------- 자리 찾기 ----------
function freeIn(A, r, rng, near){
  const L = A.land;
  for (let t = 0; t < 400; t++){ const x = near && t < 260 ? near.x + (rng() - .5) * near.r * 2 : L.x0 + r + 60 + rng() * (L.x1 - L.x0 - 2 * r - 120), z = near && t < 260 ? near.z + (rng() - .5) * near.r * 2 : L.z0 + r + 60 + rng() * (L.z1 - L.z0 - 2 * r - 120);
    if (!onLand(x - r, z - r, 5) || !onLand(x + r, z + r, 5) || !onLand(x - r, z + r, 5) || !onLand(x + r, z - r, 5) || gridAt(x, z, r + 30)) continue;
    if (A.res.some(q => Math.hypot(x - q.x, z - q.z) < q.r + r + 20) || mountY(x, z) > -3 || mountY(x + r, z) > -3 || mountY(x - r, z) > -3) continue;
    return { x, z }; }
  return null;
}
const SITES = [];
function buildCountryMore(A, ap){
  const P = PAL[A.key], rng = mulberry32(5150 + (A.land.x0 | 0) + (A.land.z0 | 0) * 3), g = new GeoBuilder();
  const LMR = { pyramids: 520, monolith: 380, sugarloaf: 650, terraces: 300, japan: 140, safari: 120, statue: 60, stepPyr: 80, clock: 130, eiffel: 120, colosseum: 90, onion: 60, taj: 230, bungalow: 170, station: 120, wall: 60 };
  A.res = A.res || []; A.res.push({ x: ap.x + 40, z: ap.z, r: RW_HALF + 70 }, { x: A.lm.x, z: A.lm.z, r: LMR[A.lm.k] || 200 }, { x: A.photo.x, z: A.photo.z, r: 20 });
  for (const b of BORDERS) if (b.a === A.key || b.b === A.key) A.res.push({ x: b.x, z: b.z, r: 60 });
  if (A.key === 'cn') for (let px = -14000; px <= -7400; px += 150) A.res.push({ x: px, z: -11300 + Math.sin(px * .004) * 90, r: 60 });
  const c0 = A.cities[0]; if (c0) A.res.push({ x: c0.cx, z: c0.cz + c0.n * 40 + 34, r: 14 });
  const site = (name, x, z, r, kind, ik) => { SITES.push({ A, name, x, z, r, kind, ik }); A.res.push({ x, z, r }); };
  // 랜드마크 더
  let k = 0; for (const [b, name, txt, o] of MORE_LM[A.key] || []){ const near = b === 'nazca' || b === 'andes' || b === 'glacier' || b === 'reef' || b === 'icebreaker' || b === 'archbridge' ? null : c0 ? { x: c0.cx, z: c0.cz, r: 1400 } : null;
    let R0 = { gung: 62, hilltower: 82, stadium: o.big ? 80 : 62, kremlin: 70, forbidden: 72, redfort: 74, andes: 560, nazca: 170, palace: o.garden ? 90 : 66, carnival: 90, glacier: 260, archbridge: 120, torii: 72, columns: 56, castle: 40, reef: 70, icebreaker: 50 }[b] || 40, p;
    if (b === 'reef'){ const L = A.land; p = { x: (L.x0 + L.x1) / 2 + 600, z: L.z1 + 60 }; }
    else if (b === 'icebreaker'){ p = { x: A.lm.x + 900, z: A.land.z0 - 70 }; }
    else if (b === 'glacier'){ p = { x: A.lm.x - 1500, z: A.land.z0 + 200 }; }
    else if (b === 'lighthouse' && A.key === 'isl'){ p = { x: 2450, z: 6400 }; }
    else if (b === 'canoes'){ p = { x: -400, z: 9560 }; }
    else if (b === 'surf'){ p = { x: A.land.x0 + 260, z: A.land.z1 - 50 }; }
    else p = freeIn(A, R0, rng, near) || freeIn(A, R0, rng, null);
    if (!p) continue; const rad = MB[b](g, p.x, p.z, o) || 0; const id = A.key + ':' + (k++);
    site(name, p.x, p.z, Math.max(R0, rad), 'lm');
    if (rad > 0 && b !== 'andes'){ const sx = p.x, sz = p.z + rad + 8; addInter(sx, sz, `${name} 사진 찍기`, () => { showCenter(`${name}`, `${A.name} · ${txt}`, 'win', 3.2); sfx('mission'); if (!PHOTO_GOT.has(id)){ PHOTO_GOT.add(id); player.money += 150; notify(`관광 사진 ${PHOTO_GOT.size}곳 · +$150`, 2.5); if (PHOTO_GOT.size >= 8) achieve('photo8'); if (PHOTO_GOT.size >= 30) achieve('photo30'); } }, 0xff7ad9, 3);
      absign(sx + 5, sz - 2, name, '#5a1a4a', '#ffe0f4', 0, g); }
    else { const id2 = id, ph = b === 'reef' ? { x: p.x, z: A.land.z1 - 25 } : b === 'icebreaker' ? { x: p.x, z: A.land.z0 + 25 } : b === 'glacier' ? { x: p.x, z: p.z + 50 } : onLand(p.x, p.z + 420, 5) ? { x: p.x, z: p.z + 420 } : { x: p.x, z: p.z - 420 }; absign(ph.x + 5, ph.z - 2, name, '#5a1a4a', '#ffe0f4', 0, g); addInter(ph.x, ph.z, `${name} 사진 찍기`, () => { showCenter(`${name}`, `${A.name} · ${txt}`, 'win', 3.2); if (!PHOTO_GOT.has(id2)){ PHOTO_GOT.add(id2); player.money += 150; notify(`관광 사진 ${PHOTO_GOT.size}곳 · +$150`, 2.5); } }, 0xff7ad9, 3); } }
  // 기관 4곳 (도시 가까이)
  if (P && c0){ for (const [kind, nm] of [['museum', `${A.name} 국립 박물관`], ['station', `${c0.name} 중앙역`], ['univ', `${A.name} 국립 대학교`], ['hall', `${c0.name} 시청`], ['library', `${A.name} 국립 도서관`], ['school', `${c0.name} 학교`], ['bank', `${A.name} 중앙은행`]]){
    const p = freeIn(A, 44, rng, { x: c0.cx, z: c0.cz, r: c0.n * 40 + 420 }) || freeIn(A, 44, rng, null); if (!p) continue; const rad = inst(g, kind, p.x, p.z, P);
    if (kind !== 'bank') xbox(p.x - rad * .8, p.x + rad * .8, p.z - rad * .55, p.z + rad * .45, 14); absign(p.x + (kind === 'bank' ? 15.6 : kind === 'museum' ? 17 : 6), p.z + rad * .6 + 4, nm, '#1a2a4a', '#ffffff', 0, g); site(nm, p.x, p.z, rad + 6, 'inst', kind); } }
  // 전통 집 마을 2곳
  if (P) for (let v = 0; v < 3; v++){ const cols = P.house === 'terrace' ? 2 : 4, rows = 4, sp = P.house === 'terrace' ? 34 : 26, rr = Math.max(cols, rows) * sp * .62 + 12;
    const p = freeIn(A, rr, rng, c0 ? { x: c0.cx, z: c0.cz, r: 1800 } : null) || freeIn(A, rr, rng, null); if (!p) continue;
    const vn = `${(c0 ? c0.name : A.name)} ${['동쪽', '서쪽', '언덕', '강가', '숲속', '들판'][(v * 2 + Math.floor(rng() * 2)) % 6]} 마을`;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++){ const hx = p.x + (i - (cols - 1) / 2) * sp, hz = p.z + (j - (rows - 1) / 2) * sp, c = P.walls[(i * 3 + j * 5 + v) % P.walls.length];
      const [w, d] = house(g, P.house, hx, hz, c, P.roof, P.trim, rng); xbox(hx - w / 2 + .6, hx + w / 2 - .6, hz - d / 2 + .3, hz + d / 2 - 2.4, 6); }
    gBox(g, cols * sp, .06, 6, p.x, .03, p.z + rows * sp / 2 - sp / 2 + 14, 0xb8a888); absign(p.x - cols * sp / 2 - 4, p.z + rows * sp / 2, `${vn} · ${HOUSE_NAME[P.house]}`, '#3a2a1a', '#ffe8c0', 0, g); site(vn, p.x, p.z, rr, 'village'); }
  buildCountryLife(A, ap, g, rng);
  buildCountryLife2(A, ap, g, rng);
  buildCountryLife3(A, ap, g, rng);
  const m = new THREE.Mesh(g.build(), LM_MAT); m.castShadow = true; m.receiveShadow = true; scene.add(m);
}
ACH.push(['photo30', '세계 여행 작가', '관광 사진 30곳 찍기']);
const regionAtA3 = regionAt;
regionAt = function(x, z){ const A = abroadAt(x, z, 60); if (A && !gridAt(x, z, 8)){ for (const s of SITES) if (s.A === A && Math.hypot(x - s.x, z - s.z) < s.r + 30) return [s.name, A.name]; } return regionAtA3(x, z); };
const storyMapIconA3 = storyMapIcon;
storyMapIcon = function(icon){ storyMapIconA3(icon); for (const s of SITES) if (s.kind === 'lm') icon(s.x, s.z, '★', '#8e44ad', 9); else if (s.kind === 'inst') icon(s.x, s.z, '관', '#1a2a4a', 9); };
TIPS.push('나라마다 박물관·중앙역·대학교·시청과 전통 집 마을이 있어요.', '관광 명소 사진을 찍으면 돈을 받아요. 지도의 보라색 별을 찾아보세요.');
