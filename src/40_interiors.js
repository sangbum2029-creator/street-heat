// =================== 기관 10곳 더 · 건물 안 출입과 이용 · 국경 통제 ===================
// ---------- 새 기관 10종 (겉모습) → 반지름 ----------
const FAC2 = {
  immig(g, x, z){ gBox(g, 30, 10, 16, x, 5, z, 0xe8ecf0); gBox(g, 30.4, 1, 16.4, x, 10.5, z, 0x2a4a7a); gBox(g, 10, 6, .3, x, 3, z + 8.05, 0x7fb6d9); for (let k = 0; k < 3; k++){ gCyl(g, .12, .12, 10, x - 6 + k * 6, 5, z + 12, 0xcccccc, 5); gBox(g, 2.6, 1.6, .06, x - 4.7 + k * 6, 9, z + 12, [0x2a6ad0, 0xf4f4f4, 0x27ae60][k]); } xbox(x - 15, x + 15, z - 8, z + 8, 11); return 20; },
  bank2(g, x, z){ gBox(g, 22, 9, 14, x, 4.5, z, 0xd8dce2); gBox(g, 22.2, 7, .3, x, 4, z + 7.05, 0x6fa0c8); gBox(g, 10, 1.6, .4, x, 8.2, z + 7.3, 0xd8b04a); gBox(g, 2.4, 2.4, .6, x + 8, 1.2, z + 7.4, 0x3a5a7a); xbox(x - 11, x + 11, z - 7, z + 7, 9); return 16; },
  restaurant(g, x, z, P){ gBox(g, 20, 6, 14, x, 3, z, P.walls[0]); gRoof(g, x, 6, z, 14.8, 3, 20.8, P.roof, true); gRoof(g, x, 3.4, z + 8, 2.6, .9, 18, 0xc0392b, true);
    for (let k = 0; k < 3; k++){ gCyl(g, .8, .8, .08, x - 6 + k * 6, .8, z + 11.5, 0xf4f4f4, 10); gCyl(g, .06, .06, .8, x - 6 + k * 6, .4, z + 11.5, 0x555555, 4); gCyl(g, .05, .05, 2.4, x - 6 + k * 6, 1.2, z + 11.5, 0x777777, 4); gCone(g, 1.6, .7, x - 6 + k * 6, 2.6, z + 11.5, [0xc0392b, 0x27ae60, 0x2e86de][k], 8); } xbox(x - 10, x + 10, z - 7, z + 7, 6); return 16; },
  cafe(g, x, z){ gBox(g, 12, 5, 10, x, 2.5, z, 0x8a5a3a); gBox(g, 9, 3, .2, x, 1.8, z + 5.05, 0xa8d0e8); gRoof(g, x, 3.4, z + 6, 2.4, .8, 12, 0x2e7d5a, true); for (let k = 0; k < 2; k++){ gCyl(g, .6, .6, .06, x - 3 + k * 6, .75, z + 9, 0xf4f4f4, 10); gCyl(g, .05, .05, .75, x - 3 + k * 6, .37, z + 9, 0x555555, 4); } xbox(x - 6, x + 6, z - 5, z + 5, 5); return 12; },
  market2(g, x, z){ gBox(g, 40, 8, 26, x, 4, z, 0xf0ece4); gBox(g, 40.4, 1.6, 26.4, x, 8.8, z, 0x27ae60); gBox(g, 10, 4, .3, x, 2, z + 13.05, 0x7fb6d9); gBox(g, 40, .06, 18, x, .03, z + 24, 0x4a4d52); for (let k = 0; k < 3; k++) gBox(g, 1.6, 1, .8, x + 14 + k * 2, .5, z + 15, 0xb8bec6); xbox(x - 20, x + 20, z - 13, z + 13, 9); return 30; },
  gym(g, x, z){ gBox(g, 26, 9, 18, x, 4.5, z, 0x3a3f48); gBox(g, 20, 5, .3, x, 3.5, z + 9.05, 0xa8c8e0); gBox(g, 12, 1.6, .3, x, 8, z + 9.2, 0xf2c230); xbox(x - 13, x + 13, z - 9, z + 9, 9); return 20; },
  cinema(g, x, z){ gBox(g, 30, 14, 26, x, 7, z, 0x5a2a4a); gBox(g, 22, 3, 2, x, 9, z + 14, 0xf4e8c8); for (let k = 0; k < 11; k++) gSph(g, x - 10 + k * 2, 10.7, z + 15, .25, .25, .25, 0xfff2a0, 6); gBox(g, 6, 4, .3, x, 2, z + 13.05, 0x2a1a2a); xbox(x - 15, x + 15, z - 13, z + 13, 14); return 22; },
  gallery(g, x, z){ gBox(g, 32, 12, 22, x, 6, z, 0xf8f8f6); gBox(g, 14, 12.4, 10, x + 12, 6.2, z - 6, 0xe8e8e6); gBox(g, 8, 4, .3, x - 6, 2, z + 11.05, 0x7fb6d9); for (let k = 0; k < 3; k++) gBox(g, 3, 4, .2, x + 3 + k * 4, 7.5, z + 11.1, [0xe74c3c, 0x2e86de, 0xf1c40f][k]); xbox(x - 16, x + 19, z - 11, z + 11, 12); return 22; },
  dealer(g, x, z){ gBox(g, 40, 9, 24, x, 4.5, z, 0xf4f4f4); gBox(g, 38, 7, .3, x, 4, z + 12.05, 0x8ec6e0); gBox(g, 20, 2, .4, x, 8.2, z + 12.3, 0x1a3a6a); gBox(g, 40, .06, 16, x, .03, z + 22, 0x4a4d52);
    for (let k = 0; k < 3; k++){ const t = ['sedan', 'suv', 'sports'][k], cg = carGeo(t, ['#c0392b', '#2e86de', '#f1c40f'][k]), m = new THREE.Mesh(cg.body, LM_MAT), gm = new THREE.Mesh(cg.glass, LM_MAT); for (const o of [m, gm]){ o.position.set(x - 12 + k * 12, 0, z + 22); o.rotation.y = .5; scene.add(o); } xbox(x - 14 + k * 12, x - 10 + k * 12, z + 19, z + 25, 1.6); }
    xbox(x - 20, x + 20, z - 12, z + 12, 9); return 28; },
  arcade(g, x, z){ gBox(g, 22, 8, 16, x, 4, z, 0x1a1a2e); for (let k = 0; k < 6; k++) gBox(g, 22.2, .25, 16.2, x, 1 + k * 1.2, z, [0xff3ea5, 0x2ee6ff, 0xfff23e, 0x7cff3e, 0xff8a3e, 0xb03eff][k]); gBox(g, 8, 4, .3, x, 2, z + 8.05, 0x2ee6ff); xbox(x - 11, x + 11, z - 8, z + 8, 8); return 16; },
};
const FAC2_NAME = { immig: (A, cn) => `${A.name} 출입국관리소`, bank2: (A, cn) => `${cn} 별빛 은행`, restaurant: (A, cn) => `${cn} 전통 식당`, cafe: (A, cn) => `${cn} 골목 카페`, market2: (A, cn) => `${cn} 슈퍼마켓`,
  gym: (A, cn) => `${cn} 체육관`, cinema: (A, cn) => `${cn} 영화관`, gallery: (A, cn) => `${A.name} 현대 미술관`, dealer: (A, cn) => `${cn} 자동차 대리점`, arcade: (A, cn) => `${cn} 게임센터` };
function buildCountryLife2(A, ap, g, rng){
  const P = PAL[A.key], c0 = A.cities[0]; if (!P || !c0) return; const cn = c0.name, near = { x: c0.cx, z: c0.cz, r: c0.n * 40 + 650 };
  for (const kind of Object.keys(FAC2)){ const R = kind === 'dealer' || kind === 'market2' ? 34 : 26, p = freeIn(A, R, rng, near) || freeIn(A, R, rng, null); if (!p) continue;
    const rad = FAC2[kind](g, p.x, p.z, P, A), name = FAC2_NAME[kind](A, cn); absign(p.x - 9, p.z + rad * .55 + 6, name, '#1a2a4a', '#ffffff', 0, g);
    const s = { A, name, x: p.x, z: p.z, r: rad + 6, kind: 'fac', fk: kind }; SITES.push(s); LIFE_SITES.push(s); A.res.push({ x: p.x, z: p.z, r: rad + 6 }); }
}
Object.assign(POP_KINDS, { immig: 3, bank2: 3, restaurant: 4, cafe: 3, market2: 4, gym: 3, cinema: 3, gallery: 2, dealer: 2, arcade: 3 });

// ---------- 문 위치 (건물 가운데 기준) · 실내 종류 · 업무 ----------
const DOOR_OF = { museum: [0, 16], station: [0, 13.5], univ: [0, 2], hall: [0, 12.5], library: [0, 14.5], school: [0, -1.5], bank: [0, 15],
  gov: [0, 12], resid: [7, 6.5], courthouse: [0, 14.5], policehq: [0, 11.5], fire: [9, 10], post: [0, 9.5], hospital: [0, 12.5], tv: [0, 11.5], power: [0, 26.5], gas: [0, -7.5], hotel: [0, 21.5], mall: [0, 21], apts: [-24, -5.5], embassy: [0, 10.5],
  immig: [0, 10.5], bank2: [0, 9.5], restaurant: [0, 9.5], cafe: [0, 7.5], market2: [0, 15.5], gym: [0, 11.5], cinema: [0, 16.5], gallery: [-6, 13.5], dealer: [0, 14.5], arcade: [0, 10.5] };
const ROOM_OF = { museum: ['hall', 'museum'], station: ['office', 'station'], univ: ['hall', 'class'], hall: ['office', 'mayor'], library: ['hall', 'library'], school: ['hall', 'class'], bank: ['bank', 'bank'],
  gov: ['office', 'gov'], resid: ['office', 'leader'], courthouse: ['office', 'court'], policehq: ['office', 'police'], fire: ['office', 'fire'], post: ['office', 'post'], hospital: ['hospital', 'hospital'], tv: ['office', 'tv'], power: ['office', 'power'],
  gas: ['shop', 'store'], hotel: ['hotel', 'hotel'], mall: ['shop', 'mall'], apts: ['apartment', 'home'], embassy: ['office', 'embassy'],
  immig: ['office', 'immig'], bank2: ['bank', 'bank'], restaurant: ['restaurant', 'food'], cafe: ['restaurant', 'cafe'], market2: ['shop', 'store'], gym: ['gym', 'gym'], cinema: ['cinema', 'cinema'], gallery: ['gallery', 'gallery'], dealer: ['dealer', 'dealer'], arcade: ['arcade', 'arcade'] };
const SHOP_ROOM = { 빵집: ['restaurant', 'bakery'], 카페: ['restaurant', 'cafe'], 식당: ['restaurant', 'food'], 편의점: ['shop', 'store'], 약국: ['shop', 'pharmacy'], 꽃집: ['shop', 'flower'], 서점: ['shop', 'book'], 전자상가: ['shop', 'tech'], 옷가게: ['shop', 'mall'], 신발가게: ['shop', 'mall'] };
const MENU = { us: [['스테이크', 35], ['애플파이', 12]], mx: [['부리토', 18], ['츄러스', 8]], pe: [['로모 살타도', 25], ['옥수수 음료', 6]], br: [['페이조아다', 25], ['브리가데이루', 8]], uk: [['선데이 로스트', 30], ['스콘과 홍차', 10]],
  eu: [['크레페', 14], ['마카롱', 10]], it: [['파스타', 22], ['티라미수', 12]], ru: [['펠메니', 18], ['블리니', 12]], cn: [['볶음면', 15], ['탕후루', 6]], jp: [['돈가스', 20], ['모찌', 8]], in: [['비리야니', 18], ['라씨', 6]],
  eg: [['팔라펠', 10], ['바스부사', 8]], ke: [['사모사', 8], ['짜파티', 6]], au: [['바비큐 소시지', 15], ['래밍턴 케이크', 8]], isl: [['생선구이', 20], ['코코넛 푸딩', 8]] };
const FILMS = ['우주 탐험대: 별의 바다', '도시의 영웅', '바다의 노래', '사막의 비밀', '고양이 탐정', '마지막 기차', '하늘을 나는 자동차', '눈의 왕국 모험'];
const NEWS = ['국경 검문소, 여행객 크게 늘어', '오늘 밤 별똥별 비 예보', '새 공항 노선 열려', '지역 축구팀 결승 진출', '유명 관광지 사진 대회 열려', '고속 여객기 시험 비행 성공'];

// ---------- 실내 방 (세계 바깥 빈 곳에 한 종류씩) ----------
const ROOMS = {}, ROOM = { cur: null, site: null, back: null, staff: [], light: null, job: null };
const ROOM_SIZE = { office: [26, 20, 6], bank: [24, 18, 6], hospital: [26, 20, 5], hotel: [26, 20, 7], shop: [22, 18, 5], restaurant: [22, 18, 5], gym: [24, 18, 6], cinema: [26, 24, 9], gallery: [28, 20, 7], dealer: [30, 22, 7], arcade: [22, 18, 5], hall: [28, 22, 7], apartment: [16, 12, 3.4] };
const ROOM_WALL = { office: [0xe8eaee, 0x9aa4b0], bank: [0xeee8dc, 0x6a5a4a], hospital: [0xf4f8fa, 0xbfd8e0], hotel: [0xf0e6d4, 0x7a4a3a], shop: [0xf4f4f0, 0xb8c0c8], restaurant: [0xf0e0c8, 0x8a5a3a], gym: [0xd8dce0, 0x3a3f48], cinema: [0x3a1a2a, 0x2a1a22], gallery: [0xfafafa, 0xd8d8d4], dealer: [0xf4f6f8, 0xcfd4da], arcade: [0x1a1a2e, 0x2a2a44], hall: [0xeae4d8, 0x9a8a6a], apartment: [0xe9e2d6, 0xa07a52] };
function buildRooms(){
  let i = 0; const mat = ROOM.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 });
  for (const t of Object.keys(ROOM_SIZE)){ const [w, d, h] = ROOM_SIZE[t], x = 24400 + i * 70, z = -24000, [wc, fc] = ROOM_WALL[t], g = new GeoBuilder(); i++;
    LAND.push({ x0: x - w / 2 + .4, x1: x + w / 2 - .4, z0: z - d / 2 + .4, z1: z + d / 2 - .4 });
    gBox(g, w, .2, d, x, -.1, z, fc); g.add(new THREE.PlaneGeometry(w, d), M4(x, h, z, Math.PI / 2, 0, 0), col(wc));
    for (const [px, pz, ry, L] of [[0, -d / 2, 0, w], [0, d / 2, Math.PI, w], [-w / 2, 0, Math.PI / 2, d], [w / 2, 0, -Math.PI / 2, d]]){ g.add(new THREE.PlaneGeometry(L, h), M4(x + px, h / 2, z + pz, 0, ry, 0), col(wc)); g.add(new THREE.PlaneGeometry(L, .3), M4(x + px * .995, .15, z + pz * .995, 0, ry, 0), col(fc)); }
    g.add(new THREE.PlaneGeometry(2.4, 3), M4(x, 1.5, z + d / 2 - .05, 0, Math.PI, 0), col(0x6b4a2a)); for (let k = 0; k < 4; k++) gCyl(g, .6, .6, .04, x - w / 4 + (k % 2) * w / 2, h - .03, z - d / 4 + Math.floor(k / 2) * d / 2, 0xfff6d8, 12);
    const R = ROOMS[t] = { t, x, z, w, d, h, ex: x, ez: z + d / 2 - 2, staff: [] };
    ROOM_FURN[t](g, x, z, w, d, R);
    const m = new THREE.Mesh(g.build(), mat); m.receiveShadow = true; scene.add(m);
    addInter(x, z + d / 2 - 1.6, '🚪 밖으로 나가기', leaveRoom, 0x5ab4ff, 2.2); }
  ROOM.light = new THREE.PointLight(0xfff0d8, 0, 40, 1.2); scene.add(ROOM.light);
}
const svcPt = (R, x, z, label, svc, color = 0xffd27a) => addInter(x, z, label, () => openRoomSvc(svc), color, 2.4);
const ROOM_FURN = {
  office(g, x, z, w, d, R){ gBox(g, 16, 1.1, 1, x, .55, z - 4, 0x8a6a4a); gBox(g, 16, .1, 1.2, x, 1.15, z - 4, 0xf4f0e6); for (let k = 0; k < 4; k++){ gBox(g, .9, .6, .1, x - 6 + k * 4, 1.5, z - 4.2, 0x222428); gBox(g, .7, .9, .7, x - 6 + k * 4, .45, z - 6, 0x2a3a5a); }
    for (let r = 0; r < 3; r++) gBox(g, 8, .5, .9, x, .45, z + 1 + r * 2.4, 0x3a5a8a); for (const s of [-1, 1]){ gCyl(g, .5, .4, .9, x + s * 11, .45, z - 8, 0xb05a3a, 10); gSph(g, x + s * 11, 1.4, z - 8, .8, .9, .8, 0x3f7a35, 8); }
    for (let k = 0; k < 3; k++){ gCyl(g, .05, .05, 3, x - 3 + k * 3, 1.5, z - 9.6, 0xcccccc, 4); gBox(g, 1.4, .9, .04, x - 2.3 + k * 3, 2.7, z - 9.6, [0x2a6ad0, 0xf4f4f4, 0x27ae60][k]); }
    gBox(g, 6, 2.4, .1, x, 3.4, z - 9.9, 0x2a4a7a); xbox(x - 8, x + 8, z - 4.6, z - 3.4, 1.2); R.staff = [[-6, -5.4], [2, -5.4]]; svcPt(R, x - 2, z - 2.6, '🗂 창구에서 업무 보기', 'desk'); },
  bank(g, x, z, w, d, R){ gBox(g, 14, 1.2, 1, x, .6, z - 3, 0x6a4a32); for (let k = 0; k < 4; k++) gBox(g, 3.2, 1.2, .05, x - 5.2 + k * 3.5, 1.8, z - 3.1, 0xa8d0e8); gCyl(g, 2.6, 2.6, .4, x + 7, 2.8, z - 8.8, 0x8a8f96, 24, Math.PI / 2); gCyl(g, .3, .3, 1.2, x + 7, 2.8, z - 8.4, 0xd8b04a, 8, 0, 0, Math.PI / 2);
    for (let k = 0; k < 2; k++){ gBox(g, 1.2, 2, .8, x - 9 + k * 2, 1, z + 6, 0x3a5a7a); gBox(g, .8, .5, .05, x - 9 + k * 2, 1.5, z + 5.58, 0x7fd0ff); } xbox(x - 7, x + 7, z - 3.6, z - 2.4, 1.3); R.staff = [[-4, -4.6], [3, -4.6]]; svcPt(R, x, z - 1.6, '🏦 은행 업무 보기', 'desk'); svcPt(R, x - 8, z + 4.4, '🏧 잔액 확인', 'atm', 0x7fd0ff); },
  hospital(g, x, z, w, d, R){ gBox(g, 8, 1.1, 1, x - 7, .55, z + 3, 0xf4f4f4); for (let k = 0; k < 4; k++){ const bx = x - 6 + k * 5; gBox(g, 2, .6, 4, bx, .5, z - 6, 0xf4f4f4); gBox(g, 2, .2, 1, bx, .9, z - 7.6, 0xeaf4fa); gBox(g, .05, 2.4, 4.4, bx + 2.4, 1.2, z - 6, 0x9ad0e0); }
    gBox(g, 3, 2.4, .8, x + 10, 1.2, z + 4, 0xf4f4f4); gBox(g, 1.2, .3, .05, x + 10, 2.1, z + 3.58, 0xd02020); xbox(x - 11, x - 3, z + 2.4, z + 3.6, 1.2); R.staff = [[-7, 1.8], [4, -3]]; svcPt(R, x - 7, z + 4.6, '🏥 접수하고 진료 받기', 'desk', 0xff7a7a); },
  hotel(g, x, z, w, d, R){ gBox(g, 10, 1.2, 1.2, x, .6, z - 5, 0x7a4a3a); gBox(g, 10.2, .1, 1.4, x, 1.25, z - 5, 0xd8b04a); gSph(g, x, 5.6, z, 1.2, .9, 1.2, 0xfff0b0, 12); for (const s of [-1, 1]){ gBox(g, 4, .6, 1.6, x + s * 7, .3, z + 3, 0x8a3a3a); gBox(g, 4, 1, .4, x + s * 7, .8, z + 3.8, 0x8a3a3a); }
    gBox(g, 3, 4, .1, x - 9, 2, z - 9.9, 0xb8bec6); gBox(g, 3, 4, .1, x + 9, 2, z - 9.9, 0xb8bec6); gBox(g, 3.2, .7, 4.4, x + 9, .35, z - 6, 0xf4f4f4); gBox(g, 3.2, .5, 1.2, x + 9, .8, z - 7.8, 0x7a4a3a); xbox(x - 5, x + 5, z - 5.6, z - 4.4, 1.3); R.staff = [[0, -6.4]]; svcPt(R, x, z - 3.6, '🛎 체크인 · 호텔 서비스', 'desk'); },
  shop(g, x, z, w, d, R){ for (let r = 0; r < 3; r++){ const sz = z - 5 + r * 4; gBox(g, 10, 1.8, 1, x - 2, .9, sz, 0xd8dce0); for (let k = 0; k < 12; k++) gBox(g, .6, .5, .5, x - 6.6 + k * .8, 1.3 + (k % 2) * .5, sz, [0xe74c3c, 0xf1c40f, 0x27ae60, 0x2e86de, 0xff8a3e][(k + r) % 5]); xbox(x - 7, x + 3, sz - .5, sz + .5, 1.8); }
    gBox(g, 1.2, 2.2, 6, x - 10, 1.1, z - 2, 0xa8d0e8); gBox(g, 4, 1.1, 1, x + 7, .55, z + 4, 0x6a4a32); gBox(g, .7, .4, .5, x + 7, 1.3, z + 4, 0x222428); xbox(x + 5, x + 9, z + 3.4, z + 4.6, 1.2); R.staff = [[7, 2.8]]; svcPt(R, x + 7, z + 5.5, '🛒 물건 사기', 'desk'); },
  restaurant(g, x, z, w, d, R){ for (let k = 0; k < 6; k++){ const tx = x - 6 + (k % 3) * 6, tz = z - 2 + Math.floor(k / 3) * 5; gCyl(g, .9, .9, .08, tx, .8, tz, 0xf4f4f4, 12); gCyl(g, .08, .08, .8, tx, .4, tz, 0x555555, 5); for (const s of [-1, 1]) gBox(g, .5, .5, .5, tx + s * 1.3, .25, tz, 0x8a5a3a); }
    gBox(g, 12, 1.1, 1, x, .55, z - 7, 0x8a5a3a); gBox(g, 12, .1, 1.2, x, 1.15, z - 7, 0xf4ecd8); gBox(g, 3, .9, .9, x - 6, 1.6, z - 8.5, 0x555a60); gBox(g, 4, 2, .05, x + 5, 3, z - 8.9, 0x2a2a2a); xbox(x - 6, x + 6, z - 7.6, z - 6.4, 1.2); R.staff = [[0, -8]]; svcPt(R, x, z - 5.6, '🍽 주문하기', 'desk'); },
  gym(g, x, z, w, d, R){ for (let k = 0; k < 4; k++){ gBox(g, 1, 1.2, 2.2, x - 8 + k * 2.4, .6, z - 6, 0x2a2d32); gBox(g, .9, .08, 1.8, x - 8 + k * 2.4, 1.25, z - 6, 0x111111); } for (let k = 0; k < 3; k++){ gBox(g, 2.4, .5, .6, x + 4 + k * 0, .6, z - 4 + k * 3, 0x3a3f48); gCyl(g, .04, .04, 2.2, x + 4, 1.2, z - 4 + k * 3, 0xaaaaaa, 6, 0, 0, Math.PI / 2); for (const s of [-1, 1]) gCyl(g, .35, .35, .15, x + 4 + s * 1, 1.2, z - 4 + k * 3, 0x222222, 10, 0, 0, Math.PI / 2); }
    gBox(g, 22, 2.4, .05, x, 2, z - 8.9, 0xbfe0f0); R.staff = [[-2, 2]]; svcPt(R, x - 1, z + 3, '💪 운동하기', 'desk', 0x7cff3e); },
  cinema(g, x, z, w, d, R){ gBox(g, 22, 8, .1, x, 4.8, z - 11.9, 0xf4f4f4); for (let k = 0; k < 5; k++) gBox(g, 3.4, 2.4, .05, x - 7 + k * 3.5, 4.8 + (k % 2) * .8, z - 11.8, [0x2e86de, 0xff8a3e, 0x7cff3e, 0xff3ea5, 0xfff23e][k]);
    for (let r = 0; r < 4; r++){ gBox(g, 22, .3 + r * .35, 2.4, x, (.3 + r * .35) / 2, z - 4 + r * 2.4, 0x2a1a22); for (let k = 0; k < 10; k++) gBox(g, .9, .9, .8, x - 9 + k * 2, .3 + r * .35 + .45, z - 4.4 + r * 2.4, 0xa8202e); } svcPt(R, x + 9, z + 9, '🎬 영화 고르기', 'desk', 0xffd27a); },
  gallery(g, x, z, w, d, R){ const C = [0xe74c3c, 0x2e86de, 0xf1c40f, 0x27ae60, 0x8e44ad, 0xff8a3e, 0x1abc9c, 0x34495e];
    for (let k = 0; k < 8; k++){ const onLeft = k < 4, px = onLeft ? x - 13.9 : x + 13.9, pz = z - 6 + (k % 4) * 4; gBox(g, .1, 2.6, 3.2, px, 2.6, pz, 0x3a3226); gBox(g, .12, 2.2, 2.8, px + (onLeft ? .05 : -.05), 2.6, pz, 0xf4f0e6);
      gBox(g, .14, .9, 1.1, px + (onLeft ? .08 : -.08), 2.9, pz - .5, C[k]); gBox(g, .14, .8, .8, px + (onLeft ? .08 : -.08), 2.2, pz + .6, C[(k + 3) % 8]); svcPt(R, px + (onLeft ? 1.6 : -1.6), pz, '🖼 작품 감상하기', 'art', 0xff7ad9); }
    gBox(g, 1.6, 1.2, 1.6, x, .6, z - 2, 0xf4f4f4); gSph(g, x, 2, z - 2, .6, .9, .6, 0xb8b0a0, 10); for (const s of [-1, 1]) gBox(g, 3, .5, .8, x + s * 4, .25, z + 4, 0x6b4a2a); R.staff = [[10, 8]]; },
  dealer(g, x, z, w, d, R){ const T = [['sedan', '#2e86de'], ['suv', '#27ae60'], ['sports', '#c0392b'], ['pickup', '#f39c12']];
    for (let k = 0; k < 4; k++){ const px = x - 10 + k * 6.6, pz = z - 4; gCyl(g, 3, 3, .2, px, .1, pz, 0xcfd4da, 20); const cg = carGeo(T[k][0], T[k][1]); for (const geo of [cg.body, cg.glass]){ const m = new THREE.Mesh(geo, LM_MAT); m.position.set(px, .2, pz); m.rotation.y = .6; scene.add(m); } xbox(px - 2.2, px + 2.2, pz - 2.2, pz + 2.2, 1.6); }
    gBox(g, 6, 1.1, 1.2, x, .55, z + 5, 0xf4f4f4); R.staff = [[0, 3.8]]; svcPt(R, x, z + 6.4, '🚗 차 고르기', 'desk'); },
  arcade(g, x, z, w, d, R){ for (let k = 0; k < 8; k++){ const ax = x - 9 + (k % 4) * 3, az = z - 7 + Math.floor(k / 4) * 8; gBox(g, 1.6, 2.4, 1.2, ax, 1.2, az, 0x22223a); gBox(g, 1.2, .9, .05, ax, 1.8, az + .62, [0xff3ea5, 0x2ee6ff, 0xfff23e, 0x7cff3e][k % 4]); }
    gBox(g, 2.4, 2.6, 2.4, x + 7, 1.3, z - 3, 0xff3ea5); gBox(g, 2.2, 1.4, 2.2, x + 7, 1.9, z - 3, 0xa8e0ff); for (let k = 0; k < 8; k++) gSph(g, x + 6.3 + (k % 3) * .6, 1.4, z - 3.6 + Math.floor(k / 3) * .6, .25, .25, .25, [0xf1c40f, 0x2ecc71, 0xe74c3c][k % 3], 6);
    svcPt(R, x + 4, z + 2, '🕹 게임하기', 'desk', 0x2ee6ff); },
  hall(g, x, z, w, d, R){ for (let k = 0; k < 6; k++){ const px = x - 10 + k * 4; gBox(g, 1.4, 1.2, 1.4, px, .6, z - 6, 0xd8d0c0); if (k % 2) gSph(g, px, 1.7, z - 6, .5, .8, .5, [0xb05a3a, 0x3a6a8a, 0xd8b04a][k % 3], 10); else gBox(g, .5, 1.4, .5, px, 1.9, z - 6, 0x8a847a); }
    for (let k = 0; k < 5; k++){ gBox(g, 3.6, 4, .8, x - 9 + k * 4.4, 2, z - 10.4, 0x6b4a2a); for (let r = 0; r < 4; r++) gBox(g, 3.2, .7, .5, x - 9 + k * 4.4, .7 + r * .95, z - 10.1, [0xc0392b, 0x2e86de, 0x27ae60, 0xf1c40f][(k + r) % 4]); }
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) gBox(g, 1.6, .8, .9, x - 6 + k * 4, .4, z + r * 2.6, 0x9a7a52); gBox(g, 6, 2, .1, x, 3, z - 10.9, 0x2a4a3a); R.staff = [[8, -4]];
    svcPt(R, x - 4, z - 3.8, '🏛 전시 보기 · 책 읽기 · 수업 듣기', 'desk'); },
  apartment(g, x, z, w, d, R){ gBox(g, 2.2, .5, 3.2, x + 5.4, .25, z + 2.6, 0xf2f2f2); gBox(g, 3.4, .5, 1.1, x - 3, .25, z + 1, 0x3a5a7a); gBox(g, 2.4, 1.4, .1, x - 3, 1.5, z - 5.7, 0x2a2c30); gBox(g, 4, .9, .7, x + 5.3, .45, z - 5.4, 0x7a5236); svcPt(R, x + 5.4, z + .6, '🛏 쉬기 (저장·회복)', 'home', 0xa78bff); },
};
// ---------- 들어가기 · 나가기 ----------
function enterRoom(s, tpl, svc, door, label){
  const P = player; if (P.inCar || P.dead) return;
  if (W.stars > 0 && svc !== 'police' && svc !== 'court') return notify('수배 중에는 들어갈 수 없어요 (경찰청·법원은 들어갈 수 있어요)', 2.5);
  const R = ROOMS[tpl]; if (!R) return; const f = $('fade'); f.classList.add('on');
  setTimeout(() => {
    ROOM.cur = R; ROOM.site = s; ROOM.svc = svc; ROOM.label = label || s.name; ROOM.back = { x: door.x, z: door.z };
    P.pos.set(R.ex, 0, R.ez - 3); P.vx = P.vz = 0; P.yaw = Math.PI; cam.yaw = Math.PI; camSm = null; ROOM.light.position.set(R.x, R.h - .8, R.z); ROOM.light.intensity = 14;
    for (const [ox, oz] of R.staff){ const h = svc === 'leader' && !ROOM.staff.length ? spawnAs('pres', 'civ', R.x + ox, R.z + oz, { route: false }) : spawnHuman('civ', R.x + ox, R.z + oz, { route: false }); h.president = true; h.state = 'pres'; h.mission = 'room'; h.yaw = 0; ROOM.staff.push(h); }
    if (svc === 'leader') for (const ox of [-4, 4]){ const q = armSoldier(spawnAs('guard', 'cop', R.x + ox, R.z - 3, { route: false }), 'pistol', 180); q.president = true; q.state = 'pres'; q.mission = 'room'; ROOM.staff.push(q); }
    for (const h of ALLIES){ h.hidden = true; h.group.visible = false; }
    setTimeout(() => f.classList.remove('on'), 300); showBanner(`🚪 ${ROOM.label}`, `${s.A.name} · 안으로 들어왔어요`, 'win'); achieve('indoor');
  }, 400);
}
function cleanupRoom(){ for (const h of ROOM.staff){ h.mission = null; h.president = false; const i = humans.indexOf(h); if (i >= 0){ scene.remove(h.group); humans.splice(i, 1); } } ROOM.staff = []; ROOM.cur = null; ROOM.light.intensity = 0; }
function leaveRoom(){
  const P = player, b = ROOM.back; if (!ROOM.cur) return; const f = $('fade'); f.classList.add('on');
  setTimeout(() => { cleanupRoom(); for (const h of ALLIES){ h.hidden = true; h.group.visible = false; } const q = { x: b.x, z: b.z }; collideCircle(q, .4); P.pos.set(q.x, groundY(q.x, q.z), q.z); P.vx = P.vz = 0; camSm = null; updateChunks(true); radarRefresh(true);
    setTimeout(() => f.classList.remove('on'), 300); if (ROOM.after){ const a = ROOM.after; ROOM.after = null; a(); } }, 400);
}
ACH.push(['indoor', '실내 탐험', '다른 나라 건물 안에 들어가 보기'], ['saver', '저축왕', '은행에 $5,000 넘게 모으기'], ['courier', '택배 기사', '택배 배달 일 마치기'], ['carbuy', '새 차 뽑기', '자동차 대리점에서 차 사기']);
// ---------- 업무 메뉴 ----------
const BANKACC = { bal: 0, t: Date.now() };
const bankSync = () => { const now = Date.now(), m = (now - BANKACC.t) / 60000; if (BANKACC.bal > 0 && m > 0) BANKACC.bal = Math.floor(BANKACC.bal * Math.pow(1.005, Math.min(m, 600))); BANKACC.t = now; };
const COOL = {};
const coolOk = (k, s) => { const n = performance.now() / 1000; if (COOL[k] && n - COOL[k] < s) return false; COOL[k] = n; return true; };
const heal = (n) => { const P = player; P.hp = Math.min(Math.max(100, P.maxHp || 100), P.hp + n); updateHUD(true); };
function openSvc(title, sub, items){
  const P = player; uiOpen = 'svc'; paused = true; inp.fire = inp.aim = false; for (const k in keys) keys[k] = false; if (document.pointerLockElement) document.exitPointerLock?.();
  $('shop').classList.remove('hidden'); $('shopTitle').textContent = title; $('shopMoney').textContent = '$' + P.money.toLocaleString();
  const Ls = $('shopList'); Ls.innerHTML = ''; const p = document.createElement('p'); p.style.cssText = 'margin:0 0 8px;color:#cfe3f5;font-size:13px;font-weight:700'; p.textContent = sub; Ls.append(p);
  for (const it of items){ const b = document.createElement('button'), left = document.createElement('div'), nm = document.createElement('b'), ds = document.createElement('span'), pr = document.createElement('em');
    nm.textContent = it.name; ds.textContent = it.desc || ''; pr.textContent = it.price ? '$' + it.price.toLocaleString() : (it.tag || ''); left.append(nm, ds); b.append(left, pr); b.disabled = !!it.price && P.money < it.price;
    b.addEventListener('click', () => { if (it.price && P.money < it.price) return; if (it.price){ P.money -= it.price; sfx('cash'); } closeUI(); it.act && it.act(); updateHUD(true); }); Ls.append(b); }
}
function stampPass(A){ if (VISITED_AB.has(A.key) && PASS_STAMP.has(A.key)) return notify('이미 도장을 받았어요', 2); PASS_STAMP.add(A.key); markVisit(A); player.money += 100; showBanner('🛂 여권 도장 쾅!', `${A.name} 입국 도장을 받았어요 · +$100`, 'win'); }
const PASS_STAMP = new Set();
function grantVisa(A, how){ let n = 0; for (const b of BORDERS) if (b.a === A.key || b.b === A.key){ BORDER_OK.add(b.name); n++; } showBanner('✅ 비자 발급', n ? `${A.name} 국경 ${n}곳을 통과할 수 있어요 (${how})` : `${A.name}은(는) 육지 국경이 없어요. 공항과 항구로 다니면 돼요`, 'win'); }
function trainTo(A){ const L = [{ n: A.ap.name, x: A.apObj.tx - 5, z: A.apObj.tz + 4 }, { n: A.lm.name, x: A.photo.x, z: A.photo.z + 6 }];
  const rs = SITES.find(s => s.A === A && s.fk === 'resid'); if (rs) L.push({ n: rs.name, x: rs.x + 8, z: rs.z + 30 }); for (const c of A.cities.slice(1)) L.push({ n: c.name, x: c.cx + c.n * 40 + 20, z: c.cz });
  return L.map(q => ({ name: `🚆 ${q.n}`, desc: '기차를 타고 바로 가요', price: 30, act: () => { ROOM.after = () => { const P = player, f = $('fade'); f.classList.add('on'); setTimeout(() => { const p = { x: q.x, z: q.z }; collideCircle(p, .4); P.pos.set(p.x, groundY(p.x, p.z), p.z); camSm = null; updateChunks(true); radarRefresh(true); setTimeout(() => f.classList.remove('on'), 300); showBanner('🚆 도착', q.n, 'win'); }, 500); }; leaveRoom(); } })); }
function openRoomSvc(kind){
  const s = ROOM.site; if (!s) return; const A = s.A, P = player, svc = ROOM.svc, T = `${ROOM.label}`;
  if (kind === 'home') return (() => { const f = $('fade'); f.classList.add('on'); setTimeout(() => { ENV.tod = (ENV.tod + 8) % 24; heal(100); saveLocal(); f.classList.remove('on'); notify('푹 쉬었어요 · 체력 회복, 저장 완료', 2.5); }, 700); })();
  if (kind === 'atm'){ bankSync(); return notify(`🏧 은행 잔액 $${BANKACC.bal.toLocaleString()} · 1분마다 이자 0.5%`, 3); }
  if (kind === 'art'){ const t = pick(['빨강과 파랑 네모가 춤추는 듯한 그림이에요', '바다를 닮은 물결 무늬 작품이에요', '도시의 밤을 색면으로 그린 작품이에요', '노란 원과 초록 선이 어우러진 추상화예요', '이 나라 화가가 그린 풍경을 단순한 도형으로 바꾼 작품이에요']);
    if (coolOk('art' + A.key, 9999)){ P.money += 100; notify('첫 감상 · +$100', 2); } return showCenter('🖼 작품 감상', t, 'win', 3); }
  let items = [], sub = `${A.name} · ${A.greet}`;
  switch (svc){
    case 'gov': items = [{ name: '🛂 여권에 입국 도장 받기', desc: '처음이면 기념금 $100', act: () => stampPass(A) }, { name: '✅ 비자 받기', desc: `${A.name} 국경 검문소를 모두 통과할 수 있어요`, price: 100, act: () => grantVisa(A, '정부 청사') }, { name: '💬 공무원과 대화', desc: A.culture, act: () => showCenter(`${A.name} 정부 청사`, A.culture, 'win', 3.4) }]; break;
    case 'immig': items = [{ name: '✅ 비자 발급', desc: `${A.name} 국경 검문소 통과 허가`, price: 50, act: () => grantVisa(A, '출입국관리소') }, { name: '🗺 국경 안내', desc: BORDERS.filter(b => b.a === A.key || b.b === A.key).map(b => b.name).join(' · ') || '육지 국경이 없는 나라예요', act: () => notify('국경 검문소에서는 국경수비대의 입국 심사를 받아야 지나갈 수 있어요', 3.5) }]; break;
    case 'leader': items = [{ name: `🤝 ${LEADER[A.key]}과(와) 악수하기`, desc: '처음이면 환영금 $500', act: () => meetLeader(A) }, { name: '📜 기념 사진 찍기', desc: '집무실에서 함께 사진', act: () => showCenter('📸 기념 사진', `${A.name} ${LEADER[A.key]}과(와) 사진을 찍었어요`, 'win', 3) }]; break;
    case 'mayor': items = [{ name: '🤝 시장과 인사하기', desc: '처음이면 +$200', act: () => { if (coolOk('mayor' + A.key, 1e9)){ P.money += 200; notify('+$200', 2); } showCenter('🏛 시청', `"${A.greet.split(' (')[0]} 우리 도시를 즐겨 주세요!"`, 'win', 3); } }, { name: '📰 도시 소식 듣기', act: () => notify('소식: ' + pick(NEWS), 3) }]; break;
    case 'embassy': items = [{ name: '✈ 우리나라로 가는 무료 항공권', desc: '하버 국제공항으로 바로 가요', act: () => { const H = AIRPORTS.find(a => a.home); if (H){ ROOM.after = () => flyTo(H, '우리나라', 0); leaveRoom(); } } }, { name: '✅ 비자 도움 받기', desc: `${A.name} 국경 통과 허가`, act: () => grantVisa(A, '대사관') }, { name: '💬 영사와 대화', desc: '여행 안전 정보', act: () => showCenter('우리나라 대사관', '수배 중이면 국경을 넘을 수 없어요. 불법 입국은 수배가 붙어요!', 'win', 3.4) }]; break;
    case 'police': items = [{ name: '🙇 자수하기', desc: '수배가 풀리지만 가진 돈의 30%를 내요', act: () => { if (W.stars === 0) return notify('수배 중이 아니에요', 2); P.money = Math.floor(P.money * .7); clearWanted(); showBanner('🙇 자수', '수배가 풀렸어요', 'win'); } }, { name: '👮 경찰 업무 돕기', desc: '+$200 (2분에 한 번)', act: () => { if (!coolOk('police', 120)) return notify('조금 뒤에 다시 와 주세요', 2); P.money += 200; notify('서류 정리를 도왔어요 · +$200', 2.5); } }]; break;
    case 'court': items = [{ name: '⚖ 벌금 내고 수배 풀기', desc: `별 하나에 $300`, price: Math.max(300, W.stars * 300), act: () => { clearWanted(); showBanner('⚖ 벌금 납부', '수배가 풀렸어요', 'win'); } }, { name: '👀 재판 구경하기', act: () => notify('판사: "모두 조용히 해 주세요!"', 2.5) }]; break;
    case 'fire': items = [{ name: '🩹 구급상자 받기', desc: '체력 +50 (1분에 한 번)', act: () => { if (!coolOk('fire', 60)) return notify('조금 뒤에 다시 와 주세요', 2); heal(50); notify('체력 +50', 2); } }, { name: '🧯 소방 안전 교육', act: () => notify('불이 나면 낮은 자세로 빠르게 대피해요', 3) }]; break;
    case 'post': items = [{ name: '📦 택배 배달 일 받기', desc: '목적지에 가면 $250', act: () => { const L = SITES.filter(q => q.A === A && q !== s && (q.kind === 'fac' || q.kind === 'inst' || q.kind === 'village')); const t = pick(L); if (!t) return; ROOM.job = { x: t.x, z: t.z, name: t.name }; setGps({ x: t.x, z: t.z }); showBanner('📦 택배 배달', `${t.name}까지 가져다 주세요`, 'win'); } }, { name: '✉ 엽서 보내기', price: 5, act: () => notify('우리나라로 엽서를 보냈어요', 2) }]; break;
    case 'tv': items = [{ name: '🎤 방송 출연하기', desc: '+$300 (3분에 한 번)', act: () => { if (!coolOk('tv', 180)) return notify('다음 방송을 기다려 주세요', 2); P.money += 300; showCenter('📺 생방송 출연', `${A.name} 시청자들에게 인사했어요 · +$300`, 'win', 3); } }, { name: '📰 뉴스 보기', act: () => notify('뉴스: ' + pick(NEWS), 3) }]; break;
    case 'power': items = [{ name: '⚡ 발전소 견학하기', desc: '처음이면 +$50', act: () => { if (coolOk('power' + A.key, 1e9)){ P.money += 50; } showCenter('⚡ 발전소', '이곳에서 만든 전기가 도시 전체를 밝혀요', 'win', 3); } }]; break;
    case 'station': items = trainTo(A); sub = '나라 안 어디로 갈까요?'; break;
    case 'museum': items = [{ name: '🏺 전시 관람', desc: '처음이면 +$100', act: () => { if (coolOk('mus' + A.key, 1e9)) P.money += 100; showCenter(`🏛 ${A.name} 국립 박물관`, A.culture, 'win', 3.4); } }]; break;
    case 'library': items = [{ name: '📚 책 읽기', desc: '도움이 되는 정보', act: () => showCenter('📚 책 한 권', pick(TIPS), 'win', 3.6) }]; break;
    case 'class': items = [{ name: '✏ 수업 듣기', desc: '장학금 +$50 (2분에 한 번)', act: () => { if (!coolOk('class', 120)) return notify('쉬는 시간이에요', 2); P.money += 50; showCenter('✏ 수업', `${A.name} 말 인사: ${A.greet}`, 'win', 3); } }, { name: '📚 도서실', act: () => showCenter('📚 책 한 권', pick(TIPS), 'win', 3.6) }]; break;
    case 'bank': bankSync(); items = [{ name: '💰 예금하기 (가진 돈 전부)', desc: `잔액 $${BANKACC.bal.toLocaleString()} · 1분마다 이자 0.5%`, act: () => { bankSync(); BANKACC.bal += P.money; P.money = 0; notify(`예금 완료 · 잔액 $${BANKACC.bal.toLocaleString()}`, 2.6); if (BANKACC.bal >= 5000) achieve('saver'); saveLocal(); } },
      { name: '💵 출금하기 (전부)', desc: '어느 나라 은행에서나 찾을 수 있어요', act: () => { bankSync(); P.money += BANKACC.bal; notify(`$${BANKACC.bal.toLocaleString()} 출금`, 2.4); BANKACC.bal = 0; saveLocal(); } }, { name: '💵 $1,000만 출금', act: () => { bankSync(); const n = Math.min(1000, BANKACC.bal); BANKACC.bal -= n; P.money += n; notify(`$${n.toLocaleString()} 출금`, 2); } }]; break;
    case 'hospital': items = [{ name: '🏥 치료받기', desc: '체력 가득', price: 50, act: () => { heal(100); notify('치료 완료 · 체력 가득', 2.4); } }, { name: '🩺 건강 검진', act: () => notify('검진 결과: 아주 건강해요!', 2.4) }]; break;
    case 'hotel': items = [{ name: '🛏 하룻밤 묵기', desc: '아침까지 자고 저장·회복', price: 150, act: () => { const f = $('fade'); f.classList.add('on'); setTimeout(() => { ENV.tod = 8; heal(100); saveLocal(); f.classList.remove('on'); notify('좋은 아침이에요 · 체력 회복, 저장 완료', 2.6); }, 800); } }, { name: '☕ 라운지 커피', desc: '체력 +15', price: 10, act: () => heal(15) }]; break;
    case 'food': { const M = MENU[A.key] || []; items = [{ name: `${A.food[0]} ${A.food[1]}`, desc: A.food[2] + ' · 체력 +40', price: A.food[3], act: () => { heal(40); if (!FOOD_GOT.has(A.key)){ FOOD_GOT.add(A.key); if (FOOD_GOT.size >= 5) achieve('foodie'); } showBanner(`${A.food[0]} ${A.food[1]}`, '맛있어요!', 'win'); } },
      ...M.map(([n, pr]) => ({ name: `🍽 ${n}`, desc: '체력 +30', price: pr, act: () => { heal(30); showBanner(`🍽 ${n}`, `${A.name}의 맛`, 'win'); } }))]; break; }
    case 'cafe': case 'bakery': items = [{ name: '☕ 커피', desc: '체력 +10', price: 6, act: () => heal(10) }, { name: '🥤 과일 주스', desc: '체력 +12', price: 7, act: () => heal(12) }, { name: '🍰 케이크', desc: '체력 +20', price: 12, act: () => heal(20) }, { name: '🥐 갓 구운 빵', desc: '체력 +15', price: 8, act: () => heal(15) }]; break;
    case 'store': items = [{ name: '🍫 간식', desc: '체력 +15', price: 10, act: () => heal(15) }, { name: '🥤 음료수', desc: '체력 +10', price: 5, act: () => heal(10) }, { name: '🍱 도시락', desc: '체력 +35', price: 20, act: () => heal(35) }, { name: '🩹 구급상자', desc: '체력 가득', price: 60, act: () => heal(100) }]; break;
    case 'pharmacy': items = [{ name: '🩹 구급상자', desc: '체력 가득', price: 60, act: () => heal(100) }, { name: '💊 비타민', desc: '체력 +20', price: 15, act: () => heal(20) }]; break;
    case 'flower': items = [{ name: '💐 꽃다발', price: 20, act: () => showBanner('💐 꽃다발', '향기가 좋아요', 'win') }]; break;
    case 'book': items = [{ name: '📕 여행 안내서', price: 15, act: () => showCenter('📕 여행 안내서', `${A.name}: ${A.culture}`, 'win', 3.4) }]; break;
    case 'tech': items = [{ name: '📱 휴대폰 케이스', price: 50, act: () => showBanner('📱 새 케이스', '휴대폰이 반짝반짝해요', 'win') }]; break;
    case 'mall': items = [{ name: '👕 옷 고르기', desc: '옷가게 화면을 열어요', act: () => setTimeout(() => openUI('clothes'), 50) }, { name: '🍫 간식', desc: '체력 +15', price: 10, act: () => heal(15) }]; break;
    case 'gym': items = [{ name: '🏋 근력 운동', desc: '체력 +30 (30초에 한 번)', price: 20, act: () => { if (!coolOk('gym', 30)){ P.money += 20; return notify('숨 좀 돌리고 해요', 2); } heal(30); GYM.n++; notify(`운동 ${GYM.n}회 · 체력 +30`, 2); if (GYM.n >= 5) achieve('gym5'); } }, { name: '🏃 러닝머신', desc: '체력 +15', price: 10, act: () => heal(15) }]; break;
    case 'cinema': items = FILMS.slice(0, 5).map(f => ({ name: `🎬 ${f}`, desc: '2시간 · 체력 +20', price: 15, act: () => { const fd = $('fade'); fd.classList.add('on'); setTimeout(() => { ENV.tod = (ENV.tod + 2) % 24; heal(20); fd.classList.remove('on'); showCenter('🎬 상영 끝', `「${f}」 재미있었어요!`, 'win', 3); }, 1200); } })); break;
    case 'arcade': items = [{ name: '🧸 뽑기', desc: '운이 좋으면 큰 상금', price: 20, act: () => { const w = pick([0, 0, 0, 10, 30, 50, 100, 300]); P.money += w; showCenter('🧸 뽑기', w ? `당첨! +$${w}` : '아쉽게 놓쳤어요', 'win', 2.4); } }, { name: '🥊 펀치 기계', price: 10, act: () => showCenter('🥊 펀치', `점수 ${Math.floor(400 + rand() * 600)}점!`, 'win', 2.4) }, { name: '🏎 레이싱 게임', price: 10, act: () => showCenter('🏎 레이싱', pick(['1등!', '2등!', '3등!', '역전승!']), 'win', 2.4) }]; break;
    case 'dealer': items = [...(({ uk: [['dbus', '2층 버스', 3000]], in: [['tuktuk', '툭툭', 600]], eg: [['tuktuk', '툭툭', 600]], ke: [['jeep', '사파리 지프', 2200]], au: [['jeep', '사파리 지프', 2200]], pe: [['jeep', '사파리 지프', 2200]], ru: [['snowmo', '스노모빌', 1200]] })[A.key] || []), ['sedan', '세단', 1500], ['suv', 'SUV', 2500], ['pickup', '픽업트럭', 2000], ['sports', '스포츠카', 6000], ['muscle', '머슬카', 5000], ['bike', '오토바이', 1000]].map(([t, n, pr]) => ({ name: `🚗 ${n}`, desc: '사면 대리점 앞에 바로 나와요', price: pr, act: () => {
      ROOM.after = () => { const b = ROOM.back, c = createCar(t, b.x + 6, b.z + 6, 0, { paint: pick(['#c0392b', '#2e86de', '#27ae60', '#f39c12', '#ecf0f1', '#2c3e50']) }); c.everPlayer = true; showBanner(`🚗 ${n} 구매!`, '대리점 앞에 있어요 · 바로 타 보세요', 'win'); achieve('carbuy'); }; leaveRoom(); } })); break;
    default: items = [{ name: '💬 둘러보기', act: () => notify(`${T}에 왔어요`, 2) }];
  }
  if (kind === 'desk' && svc === 'hospital') sub = `${A.name} · 진료 접수`;
  openSvc(`${T}`, sub, items);
}
const GYM = { n: 0 };
ACH.push(['gym5', '운동광', '체육관에서 다섯 번 운동하기']);
// ---------- 문 등록 ----------
function registerDoors(){
  for (const s of SITES){ const k = s.kind === 'inst' ? s.ik : s.fk; if (!k) continue;
    if (k === 'shops'){ for (let j = 0; j < 8; j++){ const nm = SHOPN[(j + (s.A.key.charCodeAt(0) % 3)) % SHOPN.length], m = SHOP_ROOM[nm]; if (!m) continue; const d = { x: s.x - 35 + j * 10, z: s.z + 7 }; addInter(d.x, d.z, `🚪 ${nm} 들어가기`, () => enterRoom(s, m[0], m[1], d, `${s.name} ${nm}`), 0x9be27a, 2.2); } continue; }
    const o = DOOR_OF[k], m = ROOM_OF[k]; if (!o || !m) continue; const d = { x: s.x + o[0], z: s.z + o[1] };
    addInter(d.x, d.z, `🚪 ${s.name} 들어가기`, () => enterRoom(s, m[0], m[1], d), 0x9be27a, 2.4); }
}

// ---------- 국경 통제 ----------
const BORDER_OK = new Set(), BC = { last: null, lx: 0, lz: 0, warnT: 0 };
const _gateMat = new THREE.MeshStandardMaterial({ color: 0xd02020, roughness: .6 }), _gateMat2 = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: .6 });
function buildBorderControl(){
  for (const b of BORDERS){ const A = ABROAD.find(q => q.key === b.a), B = ABROAD.find(q => q.key === b.b); if (!A || !B) continue;
    const s0 = b.rot ? Math.max(A.land.z0, B.land.z0) : Math.max(A.land.x0, B.land.x0), s1 = b.rot ? Math.min(A.land.z1, B.land.z1) : Math.min(A.land.x1, B.land.x1), c = b.rot ? b.z : b.x;
    const at = t => b.rot ? [b.x, t] : [t, b.z], g = new GeoBuilder();
    const seam = b.rot ? { x0: b.x - 6, x1: b.x + 6, z0: s0, z1: s1 } : { x0: s0, x1: s1, z0: b.z - 6, z1: b.z + 6 }; LAND.push(seam); ABROAD_BOX.push({ ...seam, mc: A.mc });   // 맞닿은 두 나라 땅 이음매
    for (let t = s0 + 2; t <= s1 - 2; t += 8){ if (Math.abs(t - c) < 9) continue; const [x, z] = at(t); gBox(g, .22, 3.8, .22, x, 1.9, z, 0x6a6e74); }
    for (const [a, e] of [[s0, c - 9], [c + 9, s1]]){ for (let t = a; t < e - .1; t += 100){ const t2 = Math.min(e, t + 100), L = t2 - t, [x, z] = at((t + t2) / 2);
      for (const y of [.9, 1.9, 2.9, 3.7]) gBox(g, b.rot ? .05 : L, .05, b.rot ? L : .05, x, y, z, 0x9aa0a6);
      XB.push(b.rot ? { x0: x - .5, x1: x + .5, z0: t, z1: t2, h: 4.5 } : { x0: t, x1: t2, z0: z - .5, z1: z + .5, h: 4.5 }); } }
    const fm = new THREE.Mesh(g.build(), LM_MAT); scene.add(fm);
    const gate = new THREE.Group(), arm = new THREE.Mesh(new THREE.BoxGeometry(16, .45, .35), _gateMat); arm.position.x = 8; gate.add(arm);
    for (let k = 0; k < 4; k++){ const st = new THREE.Mesh(new THREE.BoxGeometry(1.4, .47, .37), _gateMat2); st.position.x = 2 + k * 4; gate.add(st); }
    const [gx, gz] = at(c - 8); gate.position.set(gx, 1.15, gz); gate.rotation.y = b.rot ? -Math.PI / 2 : 0; scene.add(gate);
    b.gate = gate; b.open = false; b.gbox = b.rot ? { x0: b.x - .6, x1: b.x + .6, z0: c - 9, z1: c + 9, h: 3 } : { x0: c - 9, x1: c + 9, z0: b.z - .6, z1: b.z + .6, h: 3 }; XB.push(b.gbox);
    for (const sd of [-1, 1]){ const ix = b.rot ? b.x + sd * 7 : b.x + 3, iz = b.rot ? b.z + 3 : b.z + sd * 7; addInter(ix, iz, '🛂 국경수비대 입국 심사 받기', () => borderCheck(b), 0xffd27a, 3); }
  }
}
function borderCheck(b){
  if (W.stars > 0){ showBanner('⛔ 입국 거부', '국경수비대: 수배자는 국경을 넘을 수 없어요!', ''); addHeat(6, Math.max(1, W.stars)); return; }
  if (BORDER_OK.has(b.name)) return notify('국경수비대: 이미 허가를 받았어요. 통과하세요', 2.4);
  openSvc('🛂 ' + b.name, '국경수비대: 여권을 보여 주세요. 심사를 받아야 차단기를 올려 드려요', [
    { name: '🛂 입국 심사 받기', desc: '수수료 $50 · 여권과 짐을 확인해요', price: 50, act: () => { BORDER_OK.add(b.name); showBanner('✅ 입국 허가', '국경수비대: 통과하세요. 좋은 여행 되세요!', 'win'); } },
    { name: '↩ 돌아가기', desc: '허가 없이는 넘어갈 수 없어요', act: () => notify('국경수비대: 허가 없이는 못 지나가요', 2) }]);
}
function borderFrame(px, pz){
  for (const b of BORDERS){ if (!b.gate) continue; const want = BORDER_OK.has(b.name) && W.stars === 0;
    if (want !== b.open){ b.open = want; const i = XB.indexOf(b.gbox); if (want && i >= 0) XB.splice(i, 1); if (!want && i < 0) XB.push(b.gbox); b.gate.rotation.z = want ? 1.35 : 0; }
    const d = Math.hypot(px - b.x, pz - b.z); if (!b.open && d < 16 && performance.now() - BC.warnT > 5000){ BC.warnT = performance.now(); notify(W.stars > 0 ? '🛂 국경수비대: 수배자는 통과할 수 없어요!' : '🛂 국경수비대: 멈추세요! 입국 심사를 먼저 받으세요', 2.6); } }
  if (ROOM.cur) return; const A = abroadAt(px, pz); if (!A) return;
  if (BC.last && BC.last !== A.key && Math.hypot(px - BC.lx, pz - BC.lz) < 2500){ const b = BORDERS.find(q => (q.a === BC.last && q.b === A.key) || (q.b === BC.last && q.a === A.key));
    if (b && !BORDER_OK.has(b.name)){ addHeat(12, 2); showBanner('🚨 불법 입국!', `${b.name}을(를) 허가 없이 넘었어요 · 국경수비대가 쫓아와요`, ''); } }
  BC.last = A.key; BC.lx = px; BC.lz = pz;
}
// ---------- 매 프레임 · 저장 ----------
let ivT = 0;
const updateExtrasIV = updateExtras;
updateExtras = function(dt){ updateExtrasIV(dt); ivT -= dt; if (ivT > 0) return; ivT = .35;
  try { const p = nowPos(); borderFrame(p.x, p.z);
    if (ROOM.job && !ROOM.cur && Math.hypot(p.x - ROOM.job.x, p.z - ROOM.job.z) < 40){ player.money += 250; showBanner('📦 배달 완료!', `${ROOM.job.name} · +$250`, 'win'); achieve('courier'); ROOM.job = null; sfx('cash'); }
    if (ROOM.cur && !player.dead){ const R = ROOM.cur, P = player; if (Math.abs(P.pos.x - R.x) > R.w / 2 + 3 || Math.abs(P.pos.z - R.z) > R.d / 2 + 3) cleanupRoom(); } } catch (e){ if (!borderFrame.err){ borderFrame.err = 1; console.warn('iv', e); } } };
const abroadFrameIV = abroadFrame;
abroadFrame = function(dt){ if (ROOM.cur) return; return abroadFrameIV(dt); };
const regionAtIV = regionAt;
regionAt = function(x, z){ if (ROOM.cur && Math.abs(x - ROOM.cur.x) < ROOM.cur.w && Math.abs(z - ROOM.cur.z) < ROOM.cur.d) return [ROOM.label || '실내', ROOM.site ? `${ROOM.site.A.name} · 실내` : '실내']; return regionAtIV(x, z); };
const extrasInitIV = extrasInit;
extrasInit = function(d){ extrasInitIV(d); buildRooms(); registerDoors(); buildBorderControl();
  if (d){ if (Array.isArray(d.bok)) for (const k of d.bok) BORDER_OK.add(k); if (d.bank){ BANKACC.bal = d.bank.bal | 0; BANKACC.t = d.bank.t || Date.now(); } if (Array.isArray(d.pst)) for (const k of d.pst) PASS_STAMP.add(k); if (d.gym) GYM.n = d.gym | 0; } };
const extraSnapIV = extraSnap;
extraSnap = function(){ bankSync(); return { ...extraSnapIV(), bok: [...BORDER_OK], bank: { bal: BANKACC.bal, t: BANKACC.t }, pst: [...PASS_STAMP], gym: GYM.n }; };
TIPS.push('다른 나라 건물 문 앞에서 F를 누르면 안으로 들어가요. 은행·병원·호텔·식당·대리점을 이용해 보세요.', '국경 검문소에서 입국 심사를 받아야 차단기가 올라가요. 비자는 출입국관리소·정부 청사·대사관에서도 받을 수 있어요.', '허가 없이 비행기나 배로 국경을 넘으면 불법 입국으로 수배가 붙어요.', '은행에 맡긴 돈은 1분마다 이자가 붙고, 어느 나라 은행에서나 찾을 수 있어요.');
