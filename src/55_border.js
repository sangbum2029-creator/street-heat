// =================== 밀수 무기, 국경 심사, 나라별 수배, 인터폴 ===================
const gunOf = parts => { const g = new GeoBuilder(); for (const [w, h, d, x, y, z, c, rx = 0] of parts) g.add(boxG(w, h, d), M4(x, y, z, rx), col(c)); return g.build(); };
Object.assign(WEAPONS, {
  shuriken: { name: '수리검', dmg: 48, rate: .3, clip: 8, start: 24, spread: .005, range: 70, auto: false, hold: 'pistol', len: .1, snd: null, muzzle: .16, silent: true, from: 'jp', rec: [.003, .3, .1], d: '소리가 안 나서 경찰이 몰라요' },
  flare: { name: '조명탄 총', dmg: 40, rate: .85, clip: 2, start: 14, spread: .008, range: 130, auto: false, hold: 'pistol', len: .2, snd: 'shotgun', muzzle: .3, burn: true, from: 'eg', rec: [.015, 2.4, .5], d: '맞은 자리에 불이 붙어요' },
  magnum: { name: '매그넘', dmg: 90, rate: .5, clip: 6, start: 24, spread: .008, range: 190, auto: false, hold: 'pistol', len: .28, snd: 'sniper', muzzle: .36, from: 'us', rec: [.02, 3, .6], d: '권총 가운데 가장 세요' },
  bow: { name: '각궁', dmg: 130, rate: 1, clip: 1, start: 20, spread: .0015, range: 170, auto: false, hold: 'rifle', len: .7, snd: null, muzzle: .5, silent: true, from: 'home', rec: [.004, 1.5, .2], d: '소리 없이 한 발로 끝내요' },
});
GUN_GEO.shuriken = gunOf([[.2, .02, .035, 0, .05, .08, 0x9aa3ad], [.035, .02, .2, 0, .05, .08, 0x9aa3ad], [.12, .024, .12, 0, .05, .08, 0x5f6973], [.03, .03, .03, 0, .05, .08, 0x1b1d22]]);
GUN_GEO.flare = gunOf([[.06, .07, .24, 0, .05, .14, 0xd4581f], [.075, .085, .05, 0, .05, .26, 0x2a2c30], [.04, .13, .05, 0, -.04, .01, 0x2a2c30, .22], [.02, .03, .05, 0, -.005, .08, 0x2a2c30]]);
GUN_GEO.magnum = gunOf([[.036, .04, .3, 0, .07, .2, 0xb8bec6], [.03, .02, .26, 0, .04, .19, 0x8d949b], [.075, .075, .09, 0, .05, .05, 0xa2a8b0], [.04, .14, .055, 0, -.045, -.02, 0x5a3420, .3], [.012, .03, .02, 0, .1, .33, 0x2a2c30]]);
GUN_GEO.bow = gunOf([[.03, .5, .04, 0, .3, .1, 0x7a4a26, -.32], [.03, .5, .04, 0, -.2, .1, 0x7a4a26, .32], [.035, .18, .05, 0, .05, .17, 0x2a1c12], [.006, 1.02, .006, 0, .05, .01, 0xf2ead8], [.012, .012, .72, 0, .06, .24, 0xcbb88f], [.03, .03, .06, 0, .06, .62, 0x8d949b]]);
WORDER.push('shuriken', 'flare', 'magnum', 'bow');
const BD = { heat: {}, pend: null, silent: false, amb: 0, ambT: 0, deals: [] };
// 소리 없는 무기: 총소리 신고도, 총구 불꽃도 없다
const gunshotHeardBD = gunshotHeard, fxMuzzleBD = fxMuzzle, playerShootBD = playerShoot;
gunshotHeard = function(x, z, quiet){ return gunshotHeardBD(x, z, quiet || BD.silent); };
fxMuzzle = function(p, big){ if (!BD.silent) fxMuzzleBD(p, big); };
playerShoot = function(w){ BD.silent = !!w.silent; if (w.silent) sfx('whoosh'); try { playerShootBD(w); } finally { BD.silent = false; } };
// ---------- 암거래상: 대표 네 나라 공항 옆 검은 밴 ----------
function buildDealers(){
  const g = new GeoBuilder(), lg = new GeoBuilder(), GUNS_AT = { jp: ['shuriken', 4000, 16, 200], eg: ['flare', 4500, 8, 240], us: ['magnum', 5000, 12, 260], home: ['bow', 6000, 10, 300] }; BD.price = {}; for (const k in GUNS_AT) BD.price[GUNS_AT[k][0]] = GUNS_AT[k][1];
  for (const k of WKEY){ const [w, , an, ap] = GUNS_AT[k] || [];
    const a = airOf(k); if (!a) continue; const x = a.tx - 10, z = a.tz + 27; gBox(g, 2.3, 1.5, 5, x, 1.25, z, 0x1f2226); gBox(g, 2.2, .7, 2.6, x, 2.3, z - .9, 0x1f2226); gBox(g, 2, .55, .06, x, 2.25, z - 2.22, 0x8fb4c4); for (const [u, v] of [[-1, -1.6], [1, -1.6], [-1, 1.6], [1, 1.6]]) gCyl(g, .42, .42, .3, x + u, .42, z + v, 0x14151a, 14, 0, 0, Math.PI / 2);
    gBox(g, 1.9, 1.3, .08, x, 1.4, z + 2.53, 0x54331f); gBox(g, 1.5, .8, .9, x + .1, .4, z + 3.6, 0x6b4a2a); gBox(g, 1.6, .06, 1, x + .1, .83, z + 3.6, 0x8a5f3c); gBox(g, .9, .5, .6, x - 1.4, .25, z + 3.9, 0x54402c); gBox(g, .8, .06, .2, x + .1, .9, z + 3.5, 0xb8bec6); xbox(x - 1.2, x + 1.2, z - 2.5, z + 2.5, 2.4);
    for (let i = 0; i < 9; i++){ const t = i / 8, bx = x - 1.5 + t * 3.2, by = 2.62 - Math.sin(t * Math.PI) * .34; lg.add(sphG(.075, 6, 5), M4(bx, by, z + 4.3), col(i % 3 === 1 ? 0xff7a50 : 0xffffff)); } for (const s of [-1.5, 1.7]) gBox(g, .07, 2.7, .07, x + s, 1.35, z + 4.3, 0x3a2c1e);
    BD.deals.push({ k, x: x + .1, z: z + 4.6, h: null }); addInter(x + .1, z + 5.8, () => openAt('market', k) ? `${nameOf(k)} 암시장` : '암시장 (밤 8시에 열어요)', () => openMarket(k, w, an, ap), 0xb06a3c, 2.8); }
  const m = new THREE.Mesh(g.build(), LM_MAT); m.castShadow = m.receiveShadow = true; scene.add(m); scene.add(new THREE.Mesh(lg.build(), nightMat(0xffc27a, 1.7)));
}
ACH.push(['smug', '비밀 거래', '암거래상에게서 무기 사기'], ['bribe', '두둑한 봉투', '심사관에게 뇌물 주기'], ['ram', '차단기 파괴자', '국경 차단기를 차로 들이받기'], ['interpol', '인터폴도 놓친 사람', '인터폴의 기습에서 달아나기'], ['radar', '레이더 아래로', '전투기로 들키지 않고 다른 나라에 들어가기'], ['fleet', '바다의 밀입국자', '전함으로 다른 나라 해안에 닿기'], ['drop', '하늘에서 떨어진 손님', '우주선으로 대륙에 내려오기']);
// ---------- 심사: 밀수 무기나 미입금 현금이 있으면 걸릴 수 있다 ----------
const contra = to => WORDER.filter(k => player.weapons[k] && WEAPONS[k].from && WEAPONS[k].from !== to), foulSky = () => ENV.rain > .4 || UPW.fog > .4 || (UPW.sand || 0) > .4;
const riskOf = to => { const n = contra(to).length + (goodsOut(to).length ? 1 : 0), c = LOOT.amt > 0 && LOOT.from !== to ? 1 : 0; return n + c ? clamp(.48 + .12 * (n + c) - ENV.nightish * .2 - (foulSky() ? .14 : 0) + heatOf(to) * .0016 + dipOf(to) * .2, .15, .95) : 0; };
// 걸리면 심사대에서 3초 안에 태연하게 답해야 한다 (91_bluff.js)
function inspect(to, place, pass, crash){
  const r = riskOf(to); if (!r) return pass(false); if (rand() > r){ notify('심사관이 짐을 대충 보고 넘어갔어요', 3); return pass(true); }
  const W0 = contra(to), G0 = goodsOut(to), cash = LOOT.amt > 0 && LOOT.from !== to, what = [cash && `현금 ${won(LOOT.amt)}`, ...W0.map(k => WEAPONS[k].name), ...G0.map(k => GOODS[k][0])].filter(Boolean).slice(0, 2).join(', '), fee = Math.round((300 + (cash ? LOOT.amt * .12 : 0) + (W0.length + G0.length) * 400) / 50) * 50;
  const noGun = () => { for (const k of W0){ delete player.weapons[k]; if (player.cur === k){ player.cur = 'pistol'; swapWeapon(player.weapons.pistol ? 'pistol' : 'fists'); } } }, less = v => { LOOT.amt = Math.round(LOOT.amt * v); lootUI(); };
  const o = { to, place, what, fee, pass, crash, kinds: { cash, gun: W0.length > 0, goods: G0.length > 0 }, drop: [cash ? '물건과 현금 30% 놓고 가기' : '물건 놓고 가기', () => { noGun(); for (const k of G0) delete SMG.bag[k]; if (cash) less(.7); updateHUD(true); }], lose: () => { if (cash) less(.8); else if (G0.length) SMG.bag[G0[0]] = Math.floor(SMG.bag[G0[0]] / 2); else noGun(); updateHUD(true); } };
  BD.pend = () => bluffAsk(o); BD.pend();
}
function crashThrough(to, st, x, z){ for (let i = 0; i < 3; i++){ const a = i * 2.1 + rand(), h = armSoldier(spawnAs('army', 'cop', x + Math.cos(a) * 12, z + Math.sin(a) * 12, { route: false }), 'smg', 140); setHostile(h); } addHeat([1, 5, 12, 22][st], st); stampBlack(to, '심사대를 뚫고 들어갔어요'); showBanner('심사대 돌파', `${nameOf(to)} 경찰이 쫓아와요`, 'dead'); }
// 항공권으로 도착: 심사를 통과하면 초록 도장
function arrive(k, a){ BD.air = true; setTimeout(() => { const st = BD.fleeing || 0; inspect(k, `${a.name} 입국 심사`, () => { if (!st) stampIn(k); }, s => crashThrough(k, s, a.tx - 6, a.tz + 4)); }, 1500); if (k !== 'home') setTimeout(() => { if (!cars.some(c => !c.dead && !c.t.fly && !c.driver && Math.hypot(c.x - a.tx, c.z - a.tz) < 40)) getaway(k); }, 900); }
// 육지 국경에서 $50을 내고 심사받기
function borderAsk(b){ const to = LOOT.here === b.a ? b.b : b.a; setTimeout(() => inspect(to, b.name, () => { BORDER_OK.add(b.name); showBanner('입국 허가', '국경수비대: 통과하세요. 좋은 여행 되세요!', 'win'); stampIn(to); }, s => { b.smash = gameT + 45; crashThrough(to, s, b.x, b.z); }), 120); }
// 차단기 들이받기
function ramFrame(){ const P = player, c = P.inCar ? P.car : null; if (!c || c.t.fly || c.t.boat || Math.abs(c.vF) < 24) return; for (const b of BORDERS){ if (!b.gate || b.open || Math.hypot(c.x - b.x, c.z - b.z) > 13) continue; b.smash = gameT + 45; xbDrop(b.gbox); b.open = true; b.gate.rotation.z = .7; b.gate.rotation.x = .5;
    carSparks(b.x, 1.2, b.z, c.vx / 20, c.vz / 20, 26); shake = 1; sfx('crash', b.x, b.z); JU.stop = .07; carDamage(c, 60, null); achieve('ram'); const to = LOOT.here === b.a ? b.b : b.a; addHeat(12, 3); stampBlack(to, '국경 차단기를 부쉈어요'); showBanner('차단기를 부쉈어요', `${b.name} · 별 3개`, 'dead'); } for (const b of BORDERS) if (b.gate && !b.open) b.gate.rotation.x = 0; }

// ---------- 나라별 수배: 떠나면 그 나라에 남아 1분에 하나씩 식는다. 별 5개로 달아나면 인터폴이 기다린다 ----------
function heatAt(k){ const q = BD.heat[k]; return q ? Math.max(0, q.s - Math.floor((gameT - q.t) / 60)) : 0; }
function crossed(from, to){
  clockTo(to); const st = W.stars; BD.fleeing = st; if (from && st > 0){ BD.heat[from] = { s: st, t: gameT }; clearWanted(true); for (const h of humans) if (h.hostile && h.kind === 'cop'){ h.hostile = false; h.state = 'walk'; h.anim.aim = 0; h.anim.hold = null; assignRoute(h); } if (st < 5) notify(`${nameOf(from)} 수배 별 ${st}개는 거기 남았어요. 1분에 하나씩 식어요`, 4); }
  lootCross(to); const back = heatAt(to); delete BD.heat[to]; if (back > 0) setTimeout(() => { addHeat(STAR_T[back - 1], back); notify(`${nameOf(to)}에서는 아직 별 ${back}개로 쫓기고 있어요`, 4); }, 1600); if (st >= 5) BD.amb = 7; onCross(from, to); BD.air = false; setTimeout(() => { BD.fleeing = 0; }, 4000);
}
function onCross(){ }
function interpol(){
  const p = nowPos(); showBanner('인터폴 기습', '검은 차가 다가와요. 지금 달아나세요', 'dead'); sfx('star'); addHeat(STAR_T[2], 3); BD.ambT = 1;
  for (let i = 0; i < 2; i++){ const a = rand() * 6.28 + i * 3, s = randomRoadSpot(45, 90, p.x, p.z) || { x: p.x + Math.cos(a) * 60, z: p.z + Math.sin(a) * 60, yaw: 0 }, c = createCar('suv', s.x, s.z, Math.atan2(p.x - s.x, p.z - s.z), { paint: '#15171a', occupants: 4 }); c.police = true; c.siren = true; c.ai = { mode: 'chase', stuck: 0, rev: 0 }; c.interpol = true; }
  for (let i = 0; i < 4; i++){ const a = i * 1.57 + rand(), q = { x: p.x + Math.cos(a) * 26, z: p.z + Math.sin(a) * 26 }; collideCircle(q, .5); const h = armSoldier(spawnAs('guard', 'cop', q.x, q.z, { route: false }), i % 2 ? 'rifle' : 'smg', 170); setHostile(h); }
}
const heatKeep = () => Object.fromEntries(Object.keys(BD.heat).map(k => [k, heatAt(k)]).filter(q => q[1] > 0));
function borderTick(dt){
  ramFrame(); if (BD.pend && !uiOpen && !paused) BD.pend(); if (BD.amb > 0){ BD.amb -= dt; if (BD.amb <= 0 && !ROOM.cur) interpol(); } if (BD.ambT && W.stars === 0 && !player.dead && !JAIL.on){ BD.ambT = 0; achieve('interpol'); showBanner('인터폴을 따돌렸어요', '한동안은 조용할 거예요', 'win'); }
  BD.t = (BD.t || 0) - dt; if (BD.t > 0) return; BD.t = .7; const p = nowPos(); for (const q of BD.deals){ const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < 70 && !q.h && openAt('market', q.k)){ const h = q.h = spawnAs('guard', 'civ', q.x, q.z, { route: false }); h.president = true; h.state = 'pres'; h.mission = 'deal'; h.yaw = 0; } else if (d > 130 && q.h){ q.h.mission = null; q.h.president = false; q.h = null; } if (q.h && (q.h.dead || !humans.includes(q.h))) q.h = d < 130 ? q.h : null; }
}
const extrasInitBD = extrasInit;
extrasInit = function(d){ extrasInitBD(d); buildDealers(); if (d && d.heat) for (const k in d.heat) BD.heat[k] = { s: d.heat[k] | 0, t: 0 }; };
const extraSnapBD = extraSnap;
extraSnap = function(){ return { ...extraSnapBD(), heat: heatKeep() }; };
const updateExtrasBD = updateExtras;
updateExtras = function(dt){ updateExtrasBD(dt); guard('국경', () => borderTick(dt)); };
GUIDE.splice(3, 0, ['밀수와 심사', '일본, 이집트, 미국, 우리나라 공항 옆 검은 밴에서 그 나라 무기를 팔아요. 다른 나라로 가져가면 밀수품이라 심사에서 걸릴 수 있어요. 뇌물을 주거나, 버리거나, 총격으로 돌파해요. 밤이나 비, 안개, 모래바람일 때 덜 걸려요.'], ['나라별 수배', '수배는 나라마다 따로예요. 떠나면 그 나라에 남아 1분에 별 하나씩 식어요. 별 5개로 달아나면 도착한 곳에서 인터폴이 기습해요.']);
