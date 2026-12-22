// =================== 전체 업데이트: 나라별 탈것 · 나라별 지붕 · 나무 충돌 · 실내 꾸밈 · 민박 ===================
// ---------- 나라별 탈것 4종 (바퀴는 몸체에 붙여 그린다) ----------
Object.assign(CAR_T, {
  dbus: { L: 11, W: 2.55, h1: 2.3, h2: 4.4, cabL: 10, cabO: 0, wr: .5, vmax: 22, acc: 4.6, hp: 260, name: '2층 버스', eng: .5, nowheel: true, dz: 4.2, dy: .2 },
  tuktuk: { L: 2.9, W: 1.4, h1: 1, h2: 1.9, cabL: 1.6, cabO: 0, wr: .28, vmax: 19, acc: 7, hp: 70, name: '툭툭', eng: 1.4, nowheel: true, dz: .45, dy: -.15 },
  jeep: { L: 4.3, W: 1.95, h1: 1.15, h2: 2.1, cabL: 2, cabO: -.3, wr: .45, vmax: 33, acc: 9, hp: 150, name: '사파리 지프', eng: .9, nowheel: true, dz: .2, dy: .05 },
  snowmo: { L: 2.9, W: 1.15, h1: .8, h2: 1.3, cabL: 1, cabO: 0, wr: .2, vmax: 27, acc: 10, hp: 80, name: '스노모빌', eng: 1.7, nowheel: true, dz: -.25, dy: -.3 },
});
CAR_KEYS.push('dbus', 'tuktuk', 'jeep', 'snowmo');
const wheelAt = (g, x, y, z, r, w) => { gCyl(g, r, r, w, x, y, z, 0x1c1d20, 14, 0, 0, Math.PI / 2); gCyl(g, r * .55, r * .55, w + .02, x, y, z, 0x9aa0a8, 10, 0, 0, Math.PI / 2); };
function localGeo(type, paint){
  const key = type + paint; if (carGeoCache.has(key)) return carGeoCache.get(key);
  const g = new GeoBuilder(), gl = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder(), P = new THREE.Color(paint).getHex();
  if (type === 'dbus'){ gBox(g, 2.5, 4, 10.8, 0, 2.45, 0, P); gBox(g, 2.52, .25, 10.82, 0, 2.55, 0, 0xf2e6c8); gBox(g, 2.4, .2, 10.6, 0, 4.5, 0, P);
    for (const s of [-1, 1]){ gl.add(new THREE.BoxGeometry(.04, 1.1, 9), M4(s * 1.27, 1.75, -.4), col(0x22262c)); gl.add(new THREE.BoxGeometry(.04, 1.1, 10), M4(s * 1.27, 3.5, 0), col(0x22262c)); }
    gl.add(new THREE.BoxGeometry(2.2, 1.3, .04), M4(0, 1.85, 5.41), col(0x22262c)); gl.add(new THREE.BoxGeometry(2.2, 1.1, .04), M4(0, 3.55, 5.41), col(0x22262c)); gBox(g, 1.8, .35, .06, 0, 4.15, 5.43, 0x111111);
    for (const z of [3.6, -3.4]) for (const s of [-1, 1]) wheelAt(g, s * 1.1, .5, z, .5, .35);
    for (const s of [-1, 1]){ lg.add(new THREE.SphereGeometry(.14, 6, 4), M4(s * .95, .75, 5.42), col(0xfff6d8)); bg.add(new THREE.BoxGeometry(.25, .3, .05), M4(s * 1.05, .8, -5.42), col(0xff2020)); } }
  else if (type === 'tuktuk'){ gBox(g, 1.3, .7, 2.2, 0, .65, -.2, P); gBox(g, .8, .9, .7, 0, 1.0, 1.0, P); gBox(g, 1.36, .1, 2.6, 0, 2.0, -.1, 0x1a1a1a); for (const [a, b] of [[-.62, .9], [.62, .9], [-.62, -1.3], [.62, -1.3]]) gBox(g, .06, 1.1, .06, a, 1.45, b, 0x1a1a1a);
    gBox(g, 1.1, .5, .5, 0, 1.0, -.8, 0x2a2a2a); gl.add(new THREE.BoxGeometry(1, .5, .04), M4(0, 1.55, 1.25), col(0x9ec8e8)); wheelAt(g, 0, .28, 1.2, .28, .16); for (const s of [-1, 1]) wheelAt(g, s * .62, .28, -1, .28, .16);
    lg.add(new THREE.SphereGeometry(.12, 6, 4), M4(0, 1.15, 1.37), col(0xfff6d8)); for (const s of [-1, 1]) bg.add(new THREE.BoxGeometry(.15, .15, .04), M4(s * .5, .7, -1.32), col(0xff2020)); }
  else if (type === 'jeep'){ gBox(g, 1.9, .9, 4.2, 0, .95, 0, P); gBox(g, 1.92, .5, 1.6, 0, 1.6, 1.2, P); gl.add(new THREE.BoxGeometry(1.7, .7, .05), M4(0, 1.75, .45, -.2, 0, 0), col(0x9ec8e8));
    for (const s of [-1, 1]){ gBeam(g, s * .85, 1.4, -.2, s * .85, 2.3, -.2, .09, 0x2a2a2a); gBeam(g, s * .85, 1.4, -1.9, s * .85, 2.3, -1.9, .09, 0x2a2a2a); gBeam(g, s * .85, 2.3, -.2, s * .85, 2.3, -1.9, .09, 0x2a2a2a); } gBeam(g, -.85, 2.3, -.2, .85, 2.3, -.2, .09, 0x2a2a2a);
    gCyl(g, .42, .42, .25, 0, 1.15, -2.2, 0x1c1d20, 12, Math.PI / 2); gBox(g, 2, .25, .3, 0, .6, 2.15, 0x2a2a2a); for (const z of [1.35, -1.35]) for (const s of [-1, 1]) wheelAt(g, s * .92, .45, z, .45, .32);
    for (const s of [-1, 1]){ lg.add(new THREE.SphereGeometry(.13, 6, 4), M4(s * .65, 1.1, 2.12), col(0xfff6d8)); bg.add(new THREE.BoxGeometry(.18, .18, .04), M4(s * .8, 1, -2.12), col(0xff2020)); } }
  else { gBox(g, 1, .5, 2.2, 0, .55, 0, P); gBox(g, .7, .35, .9, 0, .95, -.3, 0x1a1a1a); gl.add(new THREE.BoxGeometry(.8, .45, .05), M4(0, 1.05, .65, -.5, 0, 0), col(0x9ec8e8)); gBox(g, .9, .25, 1.4, 0, .15, -.6, 0x222222);
    for (const s of [-1, 1]){ gBox(g, .12, .06, 1.3, s * .45, .05, 1.05, 0x9aa0a8); gBeam(g, s * .45, .1, .7, s * .4, .45, .55, .06, 0x555555); } gBox(g, .9, .1, .15, 0, 1.0, .25, 0x555555);
    lg.add(new THREE.SphereGeometry(.1, 6, 4), M4(0, .7, 1.12), col(0xfff6d8)); bg.add(new THREE.BoxGeometry(.3, .1, .04), M4(0, .6, -1.12), col(0xff2020)); }
  const r = { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build() }; carGeoCache.set(key, r); return r;
}
const carGeoOH = carGeo;
carGeo = function(type, paint){ if (type === 'dbus' || type === 'tuktuk' || type === 'jeep' || type === 'snowmo') return localGeo(type, paint); return carGeoOH(type, paint); };
const LOCAL_PAINT = { dbus: ['#c8201e'], tuktuk: ['#2e9e4a', '#f2c230', '#1f6fb2'], jeep: ['#a8956a', '#6b7a4a'], snowmo: ['#e0521f', '#f2c230', '#2a6ad0'] };
const LOCAL_TRAFFIC = { uk: [['dbus'], .22], in: [['tuktuk'], .45], ke: [['jeep'], .4], us: [['taxi'], .2], it: [['bike'], .25], cn: [['bike'], .15], eg: [['tuktuk', 'pickup'], .25], mx: [['pickup'], .2], br: [['bike'], .12], pe: [['pickup', 'jeep'], .2], au: [['pickup', 'jeep'], .25], ru: [['truck'], .1] };
const upTrafficTypeOH = upTrafficType;
upTrafficType = function(type, s){ const t = upTrafficTypeOH(type, s); if (t === 'police' || !s || s.x == null) return t; const A = abroadAt(s.x, s.z); if (!A) return t; const L = LOCAL_TRAFFIC[A.key]; return L && rand() < L[1] ? pick(L[0]) : t; };
const createCarOH = createCar;
createCar = function(type, x, z, yaw, opts = {}){ if (LOCAL_PAINT[type] && !opts.paint) opts = { ...opts, paint: pick(LOCAL_PAINT[type]) }; return createCarOH(type, x, z, yaw, opts); };
// 랜드마크·공항 앞에 세워 두는 나라별 탈것 (가까이 가면 생긴다)
const LOCAL_PARK = [];
function parkLocal(type, x, z, yaw){ if (!onLand(x, z, 3)) return; LOCAL_PARK.push({ type, x, z, yaw, veh: null }); }
function localParkFrame(px, pz){ for (const L of LOCAL_PARK){ const d = Math.hypot(L.x - px, L.z - pz);
  if (d < 220 && (!L.veh || L.veh.dead || !cars.includes(L.veh))){ L.veh = createCar(L.type, L.x, L.z, L.yaw, { special: true }); } } }
// ---------- 나라별 지붕 (도시 건물 위) ----------
const ROOF_STYLE = { jp: 'asia', cn: 'asia', it: 'terra', mx: 'terra', br: 'terra', pe: 'terra', isl: 'terra', ru: 'russia', uk: 'slate', eu: 'mansard', in: 'india', eg: 'desert', ke: 'tin', us: 'tank', au: 'tin' };
function roofOn(g, st, B, rng){
  const w = B.x1 - B.x0, d = B.z1 - B.z0, cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2, h = B.h, ax = w >= d, W = ax ? d : w, L = ax ? w : d;
  if (w > 60 || d > 60) return;
  switch (st){
    case 'asia': if (h > 34) return; gRoof(g, cx, h, cz, W + 2.4, Math.min(4.5, W * .32), L + 2.4, 0x34383e, ax); gBox(g, ax ? L + 2.6 : .5, .5, ax ? .5 : L + 2.6, cx, h + Math.min(4.5, W * .32) + .15, cz, 0x26292e); break;
    case 'terra': if (h > 30) return; gRoof(g, cx, h, cz, W + .8, Math.min(3.6, W * .28), L + .8, rng() < .5 ? 0xc0582a : 0xb24e26, ax); break;
    case 'russia': if (h > 30){ if (rng() < .3){ gCyl(g, 2, 2, 3, cx, h + 1.5, cz, 0xf4f0e6, 10); gSph(g, cx, h + 4.2, cz, 2.6, 3, 2.6, pick([0xd8b04a, 0x2e86de, 0x27ae60]), 10); gCone(g, 1, 2.6, cx, h + 7.6, cz, 0xd8b04a, 8); } return; } gRoof(g, cx, h, cz, W + .8, Math.min(4, W * .35), L + .8, 0x3a6a4a, ax); gRoof(g, cx, h + .5, cz, (W + .8) * .7, Math.min(4, W * .35) * .7, L + .9, 0xf4f8fb, ax); break;
    case 'slate': if (h > 30) return; gRoof(g, cx, h, cz, W + .6, Math.min(3.4, W * .3), L + .6, 0x4a4f55, ax); for (let k = 0; k < 2; k++) gBox(g, 1, 2.4, 1, ax ? B.x0 + 2 + k * (w - 4) : cx + 2, h + 2, ax ? cz + 1.5 : B.z0 + 2 + k * (d - 4), 0x8a4434); break;
    case 'mansard': if (h > 34) return; gBox(g, w - .6, 2.6, d - .6, cx, h + 1.3, cz, 0x4a5560); gBox(g, w - 2.4, .4, d - 2.4, cx, h + 2.8, cz, 0x3a434c); for (let k = 0; k < Math.min(5, Math.floor(w / 5)); k++) gBox(g, 1.2, 1.4, .5, B.x0 + 3 + k * ((w - 6) / Math.max(1, Math.min(5, Math.floor(w / 5)) - 1 || 1)), h + 1.4, B.z1 - .3, 0xf4f0e6); break;
    case 'india': gBox(g, w + .2, .8, d + .2, cx, h + .4, cz, 0xf4ecd8); if (rng() < .45){ for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) gCyl(g, .12, .12, 1.8, cx + a * 1.3, h + 1.7, cz + b * 1.3, 0xf4ecd8, 5); gSph(g, cx, h + 3.1, cz, 1.9, 1.5, 1.9, 0xf4ecd8, 10); } break;
    case 'desert': gBox(g, w + .2, .9, d + .2, cx, h + .45, cz, 0xcdb27a); if (rng() < .5) gCyl(g, .8, .8, 1.4, cx + w * .25, h + 1.6, cz - d * .2, 0x3a3f48, 10); if (rng() < .3) gBox(g, 2, 1.6, 2, cx - w * .2, h + 1.7, cz + d * .2, 0xd8c08a); break;
    case 'tin': if (h > 24) return; gRoof(g, cx, h, cz, W + .6, Math.min(1.8, W * .15), L + .6, rng() < .5 ? 0xb8bec6 : 0x8f2f26, ax); break;
    case 'tank': if (rng() < .25 && h < 60){ for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) gBox(g, .2, 2.4, .2, cx + a * 1.4, h + 1.2, cz + b * 1.4, 0x5a4a3a); gCyl(g, 1.9, 1.9, 3, cx, h + 3.9, cz, 0x7a5a3a, 12); gCone(g, 2.1, 1.4, cx, h + 6.1, cz, 0x4a3a2a, 12); } else if (rng() < .5) gBox(g, 2.4, 1.2, 1.6, cx - w * .2, h + .6, cz, 0x9aa0a8); break;
  }
}
function buildRoofs(){
  const rng = mulberry32(4242), byG = new Map();
  for (const b of blocks){ const g = b.g; if (!g || !g.abroad || b.type === 'park' || b.type === 'sub') continue; if (g.special && Object.values(g.special).includes(b)) continue;
    const st = ROOF_STYLE[g.abroad]; if (!st) continue; let gb = byG.get(g); if (!gb){ gb = new GeoBuilder(); byG.set(g, gb); } for (const B of b.bld) roofOn(gb, st, B, rng); }
  for (const [g, gb] of byG){ const m = new THREE.Mesh(gb.build(), LM_MAT); m.castShadow = true; m.receiveShadow = true; (g.grp || scene).add(m); }
}
// ---------- 실내: 나라 색으로 물들이고, 벽에 환영 간판 ----------
function roomTint(A){ const P = PAL[A.key]; if (!ROOM.mat) return; const c = new THREE.Color(P ? P.inst : 0xffffff); c.lerp(new THREE.Color(0xffffff), .72); ROOM.mat.color.copy(c); }
const enterRoomOH = enterRoom;
enterRoom = function(s, tpl, svc, door, label){ enterRoomOH(s, tpl, svc, door, label); setTimeout(() => { if (ROOM.cur && ROOM.site === s){ roomTint(s.A); const R = ROOM.cur; if (R.sign){ R.sign.txt = `${s.A.name} · ${s.A.greet.split(' (')[0]}`; if (R.sign.m){ scene.remove(R.sign.m); R.sign.mat.map.dispose(); R.sign.mat.dispose(); R.sign.m = null; } } } }, 450); };
// ---------- 민박집 (마을마다 한 채, 쉬기·저장) ----------
function registerInns(){ for (const s of SITES){ if (s.kind !== 'village') continue; const P = PAL[s.A.key]; if (!P) continue; const sp = P.house === 'terrace' ? 34 : 26, cols = P.house === 'terrace' ? 2 : 4, hx = s.x - (cols - 1) / 2 * sp, hz = s.z - 1.5 * sp;
  const d = { x: hx, z: hz + 9 }; addInter(d.x, d.z, `🚪 ${s.name} 민박집 들어가기`, () => enterRoom(s, 'apartment', 'home', d, `${s.name} 민박집`), 0x9be27a, 2.4); } }
// ---------- 초기화 · 매 프레임 ----------
const extrasInitOH = extrasInit;
extrasInit = function(d){ extrasInitOH(d); try { buildRoofs(); } catch (e){ console.warn('roofs', e); } registerInns();
  for (const R of Object.values(ROOMS)){ const s = { x: R.x, z: R.z - R.d / 2 + .25, txt: '환영합니다', bg: '#1a2a4a', fg: '#ffe8a0', rot: 0, h: Math.min(R.h - 1.2, 4.2), m: null }; ABSIGN.push(s); R.sign = s; }
  for (const A of ABROAD){ const ap = A.apObj, p = A.photo; if (!ap || !p) continue; const T = { uk: 'dbus', in: 'tuktuk', ke: 'jeep', aq: 'snowmo', ru: 'snowmo', eg: 'tuktuk', au: 'jeep', pe: 'jeep' }[A.key]; if (!T) continue;
    parkLocal(T, ap.tx - 30, ap.tz + 30, -Math.PI / 2); parkLocal(T, p.x + 12, p.z + 8, 0); if (A.key === 'aq'){ parkLocal('snowmo', p.x + 16, p.z + 8, 0); parkLocal('snowmo', p.x + 20, p.z + 8, 0); } } };
let ohT = 0;
const updateExtrasOH = updateExtras;
updateExtras = function(dt){ updateExtrasOH(dt); ohT -= dt; if (ohT > 0) return; ohT = .9; try { const p = nowPos(); if (!ROOM.cur) localParkFrame(p.x, p.z); } catch (e){ if (!localParkFrame.err){ localParkFrame.err = 1; console.warn('oh', e); } } };
TIPS.push('영국엔 2층 버스, 인도엔 툭툭, 케냐엔 사파리 지프, 남극엔 스노모빌이 있어요. 공항과 명소 앞에서 타 보세요.', '마을마다 민박집이 있어요. 들어가서 쉬면 저장되고 체력이 회복돼요.');
