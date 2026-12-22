// =================== 상점·정비소·지도·수집품·새 미션 ===================
const SHOP_KEY = '9,6', COP_KEY = '5,8';
function buildPOI2(){
  const put = (key, txt, bg, fg) => { const b = blocks.find(k => k.bi + ',' + k.bj === key), B = b.bld[0];
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(12, 3.6), new THREE.MeshBasicMaterial({ map: signTex(txt, bg, fg) }));
    mesh.position.set((B.x0 + B.x1) / 2, Math.min(B.h - 2.5, 8), B.z1 + .1); scene.add(mesh); return { x: (B.x0 + B.x1) / 2, z: b.z1 - 2, b }; };
  POI.shop = put(SHOP_KEY, '총포상 · 무기점', '#2a1206', '#ffb347');
  POI.cops = put(COP_KEY, '선셋 경찰서', '#0e2350', '#ffffff');
  const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1.25, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4dff8a, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.position.set(POI.shop.x, .2, POI.shop.z); scene.add(ring); POI.shop.ring = ring;
  const gring = ring.clone(); gring.material = ring.material.clone(); gring.material.color.set(0x5ab4ff); gring.scale.setScalar(4.5); gring.position.set(POI.garage.x, .05, POI.garage.z); scene.add(gring);
}
const nearShop = () => !player.inCar && !player.dead && Math.hypot(player.pos.x - POI.shop.x, player.pos.z - POI.shop.z) < 2.4;

// ---------- 총포상 ----------
const SHOP = [
  { n: '권총 탄약', d: '36발', p: 60, buy: P => (P.weapons.pistol ||= { clip: 0, ammo: 0 }).ammo += 36 },
  { n: '기관단총', w: 'smg', p: 900, ap: 90, an: 60 }, { n: '샷건', w: 'shotgun', p: 1300, ap: 100, an: 12 },
  { n: '돌격소총', w: 'rifle', p: 2200, ap: 150, an: 60 }, { n: '저격총', w: 'sniper', p: 3200, ap: 200, an: 10 },
  { n: '로켓 발사기', w: 'rpg', p: 5000, ap: 450, an: 3 },
  { n: '수류탄 3개', d: '최대 9개', p: 300, ok: P => P.grenades < 9, buy: P => P.grenades = Math.min(9, P.grenades + 3) },
  { n: '야구방망이', w: 'bat', p: 150, ap: 0, an: 0 },
  { n: '방탄복', d: '방어력 가득', p: 250, ok: P => P.armor < 100, buy: P => P.armor = 100 },
  { n: '구급상자', d: '체력 가득', p: 120, ok: P => P.hp < 100, buy: P => P.hp = 100 },
];
let uiOpen = null;
function openUI(kind){
  uiOpen = kind; paused = true; inp.fire = inp.aim = false; for (const k in keys) keys[k] = false;
  if (document.pointerLockElement) document.exitPointerLock?.();
  $(kind === 'map' ? 'mapv' : 'shop').classList.remove('hidden'); $('shop').firstElementChild.className = 'rp'; $('shopList').className = 'ls';
  if (kind === 'shop') renderShop(); else if (kind === 'clothes') renderClothes(); else if (kind === 'paint') renderPaint(); else { bigCenterMe(); drawBigMap(); }
}
function closeUI(){
  if (!uiOpen) return; $('shop').classList.add('hidden'); $('mapv').classList.add('hidden');
  const fromPause = uiOpen === 'mapP' || uiOpen === 'guideP'; uiOpen = null;
  if (fromPause){ $('pause').classList.remove('hidden'); renderPauseInfo(); return; }
  paused = false; last = performance.now(); tryLock();
}
function renderShop(){
  const P = player; $('shopTitle').textContent = '총포상'; $('shopMoney').textContent = uiMoney();
  const L = $('shopList'); L.innerHTML = '';
  SHOP.forEach(it => {
    const own = it.w && P.weapons[it.w]; if (own && WEAPONS[it.w].melee) return; const price = own ? it.ap : it.p;
    const name = it.w ? (own ? `${it.n} 탄약` : it.n) : it.n, desc = it.w ? (own ? `${it.an}발` : WEAPONS[it.w].melee ? '가까이에서 휘둘러요' : `탄약 ${WEAPONS[it.w].start}발 포함`) : it.d;
    const b = document.createElement('button'); const left = document.createElement('div'), nm = document.createElement('b'), ds = document.createElement('span'), pr = document.createElement('em');
    nm.textContent = name; ds.textContent = desc; pr.textContent = '$' + price.toLocaleString(); left.append(nm, ds); b.append(left, pr);
    b.disabled = P.money < price || (it.ok && !it.ok(P));
    b.addEventListener('click', () => { if (P.money < price) return; P.money -= price;
      if (it.w){ if (own) P.weapons[it.w].ammo += it.an; else { P.weapons[it.w] = { clip: WEAPONS[it.w].clip, ammo: WEAPONS[it.w].start }; swapWeapon(it.w); } }
      else it.buy(P);
      sfx('cash'); notify(`${name} 구입`); renderShop(); updateHUD(true); saveLocal(); });
    L.append(b);
  });
}
$('bShopX').addEventListener('click', closeUI);
$('bMapX').addEventListener('click', closeUI);
$('bMap').addEventListener('click', () => { if (started && !paused) openUI('map'); });
$('bMap').addEventListener('touchstart', e => { e.preventDefault(); if (started && !paused) openUI('map'); }, { passive: false });
$('bMap2').addEventListener('click', () => { $('pause').classList.add('hidden'); uiOpen = 'mapP'; $('mapv').classList.remove('hidden'); bigCenterMe(); drawBigMap(); });

// ---------- 전체 지도·목적지 ----------
let WP = null;
const bigmap = $('bigmap'), bctx = bigmap.getContext('2d');
// 지도 기호 설명: 지금 지도에 쓰는 기호만
function mapLegend(){ const L = $('maplg'); if (L.firstChild) return; for (const t of ['추', '◆', '!', '★', '+', '편', '$', '총', '옷', '경', '관', '국', '공', '항', 'H', '뛰', '기', '탱', '전', '함', '정', '우']){ const li = uiEl('li'), i = uiEl('i', '', t); i.style.background = MAP_ICON[t][0]; li.append(i, MAP_ICON[t][1]); L.append(li); } }
function drawBigMap(){
  mapLegend();
  // 화면 크기에 맞춰 다시 그려 휴대폰에서도 글씨와 기호가 같은 크기로 보이게 한다
  const cw = bigmap.clientWidth || 600, px2 = Math.round(cw * Math.min(2, devicePixelRatio || 1)); if (bigmap.width !== px2) bigmap.width = bigmap.height = px2;
  const S = bigmap.width, u = S / cw, { k, ox, oy } = bigK(), w2m = (x, z) => [ox + (x - MX0) * k, oy + (z - MZ0) * k];
  bctx.fillStyle = MAP_C.sea; bctx.fillRect(0, 0, S, S); bctx.drawImage(mapCv, ox, oy, MWW * k, MWH * k); for (const A of ABROAD_MAPS) A.draw(bctx, ox, oy, k); if (radarCv) bctx.drawImage(radarCv, ox + (radarCv.x0 - MX0) * k, oy + (radarCv.z0 - MZ0) * k, radarCv.w * k, radarCv.w * k);
  bctx.font = `900 ${14 * u}px "Noto Sans KR",sans-serif`; bctx.textAlign = 'center'; bctx.textBaseline = 'middle'; bctx.lineWidth = 4 * u; bctx.lineJoin = 'round'; bctx.strokeStyle = '#fffaf0'; bctx.fillStyle = '#1c1a17';
  for (const [t, x, z] of [...mapLabels(), ['고속도로', 330, -1720]]){ const [sx, sy] = w2m(x, z); bctx.strokeText(t, sx, sy); bctx.fillText(t, sx, sy); }
  const icon = (x, z, t, bg, r = 13) => { const [sx, sy] = w2m(x, z); if (sx < -20 || sy < -20 || sx > S + 20 || sy > S + 20) return; r = 9.5 * u; bctx.fillStyle = mapTone(t, bg); bctx.beginPath(); bctx.arc(sx, sy, r, 0, 7); bctx.fill(); bctx.fillStyle = '#fff'; bctx.font = `900 ${r * 1.1}px "Noto Sans KR",sans-serif`; bctx.textAlign = 'center'; bctx.textBaseline = 'middle'; bctx.fillText(t, sx, sy + 1); };
  const route = gpsRoute(); if (route.length > 1){ bctx.strokeStyle = '#b8301a'; bctx.lineWidth = 4 * u; bctx.lineJoin = 'round'; bctx.beginPath(); route.forEach(([x, z], i) => { const [sx, sy] = w2m(x, z); i ? bctx.lineTo(sx, sy) : bctx.moveTo(sx, sy); }); bctx.stroke(); }
  icon(POI.hosp.x, POI.hosp.z, '+', '#1f9c63'); if (POI.hosp2) icon(POI.hosp2.x, POI.hosp2.z, '+', '#1f9c63'); for (const h of POI.hospX) icon(h.x, h.z, '+', '#1f9c63', 11); for (const c of POI.copsX) icon(c.x, c.z, '경', '#1f4fb0', 10); if (typeof storyMapIcon === 'function') storyMapIcon(icon); if (POI.rest) icon(POI.rest.x, POI.rest.z, '휴', '#c2391e', 11); icon(POI.garage.x, POI.garage.z, '$', '#6b5a3a'); icon(POI.shop.x, POI.shop.z, '총', '#c2561a'); icon(POI.cops.x, POI.cops.z, '경', '#2a4fa8'); if (POI.clothes) icon(POI.clothes.x, POI.clothes.z, '옷', '#a0368a', 11); for (const s of STORES) icon(s.x, s.z, '편', '#0f7a3c', 9);
  if (MS.active && MS.mx !== undefined) icon(MS.mx, MS.mz, '!');
  if (WP) icon(WP.x, WP.z, '◆', '#b06cff', 12);
  for (const q of NET.peers.values()){ if (!q.buf.length) continue; const [sx, sy] = w2m(q.x, q.z); bctx.fillStyle = '#39d0ff'; bctx.beginPath(); bctx.arc(sx, sy, 7, 0, 7); bctx.fill(); bctx.font = '900 14px "Noto Sans KR",sans-serif'; bctx.lineWidth = 4; bctx.strokeStyle = '#000a'; bctx.strokeText(q.name, sx, sy - 14); bctx.fillStyle = '#fff'; bctx.fillText(q.name, sx, sy - 14); }
  const P = player, { x: px, z: pz } = herePos(), [ax, ay] = w2m(px, pz), yaw = P.inCar ? P.car.yaw : P.yaw;
  bctx.save(); bctx.translate(ax, ay); bctx.rotate(Math.PI - yaw); bctx.scale(u * .66, u * .66); bctx.fillStyle = '#1c1a17'; bctx.strokeStyle = '#fffaf0'; bctx.lineWidth = 6;
  bctx.beginPath(); bctx.moveTo(0, -20); bctx.lineTo(14, 14); bctx.lineTo(0, 6); bctx.lineTo(-14, 14); bctx.closePath(); bctx.stroke(); bctx.fill(); bctx.restore();
}
function bigTap(e){
  const r = bigmap.getBoundingClientRect(), S = bigmap.width, { k, ox, oy } = bigK(), x = ((e.clientX - r.left) / r.width * S - ox) / k + MX0, z = ((e.clientY - r.top) / r.height * S - oy) / k + MZ0;
  if (WP && Math.hypot(WP.x - x, WP.z - z) < 40) WP = null; else { const q = { x, z }; landClamp(q, 3); WP = q; }
  wpMarker.visible = !!WP; if (WP) wpMarker.position.set(WP.x, groundY(WP.x, WP.z), WP.z);
  if (WP) netPing(WP);
  drawBigMap();
}
const wpMarker = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 60, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xff5a36, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
wpMarker.geometry.translate(0, 30, 0); wpMarker.visible = false; scene.add(wpMarker);
// 격자 도로를 따라 가는 경로 (L자)
function gpsTarget(){ if (TX.active && TX.tx !== undefined) return { x: TX.tx, z: TX.tz }; const ut = upGpsTarget(); if (ut) return ut; if (MS.active && MS.mx !== undefined && MS.type !== 'escape') return { x: MS.mx, z: MS.mz }; return WP; }
function bigK(){ const S = bigmap.width, k = Math.min(S / MWW, S / MWH) * BIGV.z; return { k, ox: S / 2 - (BIGV.cx - MX0) * k, oy: S / 2 - (BIGV.cz - MZ0) * k }; }
function gridRoute(g, px, pz, tx, tz, pts){
  let [i, j] = nearestNode(px, pz, g); const [ti, tj] = nearestNode(tx, tz, g); pts.push([g.RX[i], g.RZ[j]]);
  const xFirst = Math.abs(ti - i) >= Math.abs(tj - j);
  for (const ax of xFirst ? [0, 1] : [1, 0]){ if (ax === 0 && i !== ti){ i = ti; pts.push([g.RX[i], g.RZ[j]]); } if (ax === 1 && j !== tj){ j = tj; pts.push([g.RX[i], g.RZ[j]]); } }
}
function gpsRoute(){
  const t = gpsTarget(); if (!t || !player) return [];
  const { x: px, z: pz } = herePos();
  if (Math.hypot(t.x - px, t.z - pz) < 25) return [];
  const gp = gridAt(px, pz, 6), gt = gridAt(t.x, t.z, 6), pts = [[px, pz]];
  if (gp && gp === gt){ gridRoute(gp, px, pz, t.x, t.z, pts); pts.push([t.x, t.z]); return pts; }
  let i0; if (gp){ gridRoute(gp, px, pz, gp.RX[gp.gw.i], gp.RZ[gp.gw.j], pts); i0 = gp === GA ? 0 : HW.n - 1; } else i0 = hwNearest(px, pz).i;
  const i1 = gt ? (gt === GA ? 0 : HW.n - 1) : hwNearest(t.x, t.z).i, st = i1 >= i0 ? 6 : -6;
  for (let i = i0; st > 0 ? i < i1 : i > i1; i += st) pts.push([HW.pts[i].x, HW.pts[i].z]); pts.push([HW.pts[i1].x, HW.pts[i1].z]);
  if (gt) gridRoute(gt, gt.RX[gt.gw.i], gt.RZ[gt.gw.j], t.x, t.z, pts);
  pts.push([t.x, t.z]); return pts;
}
let routeCache = [], routeT = 0, searchC = null;
function drawRadarExtras(ctx, toR, R){
  routeT -= 1; if (routeT <= 0){ routeT = 15; routeCache = gpsRoute(); }
  if (routeCache.length > 1){ ctx.save(); ctx.beginPath(); ctx.arc(R, R, R - 3, 0, 7); ctx.clip();
    ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 8; ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath(); routeCache.forEach(([x, z], k) => { const [sx, sy] = toR(x, z); k ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); }); ctx.stroke();
    ctx.strokeStyle = '#b8301a'; ctx.lineWidth = 4.5; ctx.stroke(); ctx.restore(); }
  if (W.stars > 0 && W.escT > .5 && W.lastSeen){ const [sx, sy] = toR(W.lastSeen.x, W.lastSeen.z), zr = Math.abs(toR(W.lastSeen.x + 60, W.lastSeen.z)[0] - sx) || 60;
    const rr = Math.hypot(toR(W.lastSeen.x + 60, W.lastSeen.z)[0] - sx, toR(W.lastSeen.x + 60, W.lastSeen.z)[1] - sy);
    ctx.fillStyle = Math.floor(gameT * 3) % 2 ? 'rgba(255,60,60,.18)' : 'rgba(60,100,255,.18)'; ctx.beginPath(); ctx.arc(sx, sy, rr || zr, 0, 7); ctx.fill(); }
  const icon = (x, z, t, bg) => { let [sx, sy] = toR(x, z); const dx = sx - R, dy = sy - R, dd = Math.hypot(dx, dy); if (dd > R - 12){ return; }
    ctx.fillStyle = mapTone(t, bg); ctx.beginPath(); ctx.arc(sx, sy, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 9px "Noto Sans KR",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, sx, sy + .5); };
  icon(POI.shop.x, POI.shop.z, '총', '#c2561a'); icon(POI.cops.x, POI.cops.z, '경', '#2a4fa8'); if (POI.clothes) icon(POI.clothes.x, POI.clothes.z, '옷', '#a0368a');
  for (const s of STORES) if (s.cd <= 0) icon(s.x, s.z, '편', '#0f7a3c');
  if (TX.active && TX.tx !== undefined) icon(TX.tx, TX.tz, TX.stage === 'find' ? '손' : '목', '#e8a317');
  if (WP) icon(WP.x, WP.z, '◆', '#b06cff');
}

// ---------- 정비소 (수리·도색·수배 해제) ----------
let sprayT = 0, sprayCD = 0;
function updateSpray(dt){
  sprayCD -= dt; const P = player;
  if (!P.inCar || sprayCD > 0 || P.car === MS.car){ sprayT = 0; return; }
  const c = P.car, GG = nearestGarage(c.x, c.z); if (Math.hypot(c.x - GG.x, c.z - GG.z) > 7 || Math.abs(c.vF) > 4) { sprayT = 0; return; }
  if (W.stars === 0 && c.hp >= c.maxHp) return;
  if (P.money < 100){ if (sprayT === 0) notify('정비비 $100이 모자라요', 2); sprayT = -9; return; }
  if (copsNear(c, 30) && W.stars > 0){ if (sprayT === 0) notify('경찰이 보고 있어서 정비소를 쓸 수 없어요', 2); sprayT = -9; return; }
  if (sprayT < 0) return;
  sprayT += dt; hud.hint.innerHTML = '정비 중…';
  if (sprayT > 1.6){
    P.money -= 100; const paint = pick(PAINT.filter(p => p !== c.paint)); c.paint = paint; const g = carGeo(c.type, paint); c.body.geometry = g.body; c.glass.geometry = g.glass;
    c.hp = c.maxHp; c.fireT = -1; const had = W.stars > 0; clearWanted(true); if (had) notify('도색을 마쳤어요. 경찰이 차를 못 알아봐요');
    notify('수리·도색 완료 (-$100)'); sfx('mission'); onEvent('spray'); sprayCD = 6; sprayT = 0; updateHUD(true);
  }
}

// ---------- 황금 별 수집품 ----------
const GSTAR_N = 25, gstars = [];
let gstarGot = new Set();
function gstarsInit(){
  const r = mulberry32(1515), shape = new THREE.Shape();
  for (let k = 0; k < 10; k++){ const a = k / 10 * Math.PI * 2 + Math.PI / 2, rr = k % 2 ? .18 : .42; k ? shape.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : shape.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: .1, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 1 }); geo.center();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffc83a, emissive: 0x8a5a00, metalness: .8, roughness: .25 });
  const pool = blocks.filter(b => b.type !== 'port').sort(() => r() - .5);
  for (let k = 0; k < GSTAR_N; k++){
    const b = pool[k % pool.length], c = Math.floor(r() * 4), [cx, cz] = corner(b, c);
    let x = b.type === 'park' ? lerp(b.x0, b.x1, .3 + r() * .4) : lerp(cx, (b.x0 + b.x1) / 2, .12), z = b.type === 'park' ? lerp(b.z0, b.z1, .3 + r() * .4) : lerp(cz, (b.z0 + b.z1) / 2, .12);
    const p = { x, z }; collideCircle(p, .8);
    const m = new THREE.Mesh(geo, mat); m.position.set(p.x, 1.1, p.z); m.castShadow = true; scene.add(m);
    gstars.push({ m, x: p.x, z: p.z, k });
  }
}
function updateGstars(dt){
  const P = player, { x: px, z: pz } = herePos();
  for (const g of gstars){
    if (gstarGot.has(g.k)){ g.m.visible = false; continue; }
    g.m.rotation.y += dt * 2; g.m.position.y = 1.1 + Math.sin(gameT * 2 + g.k) * .15;
    if (!P.dead && Math.hypot(px - g.x, pz - g.z) < (P.inCar ? 2.6 : 1.4)){
      gstarGot.add(g.k); stats.gstars = gstarGot.size; P.money += 500; sfx('mission');
      popText(g.x, 1.6, g.z, `황금 별 ${gstarGot.size}/${GSTAR_N}`, '#ffc83a'); notify(`황금 별 발견! ${gstarGot.size}/${GSTAR_N} (+$500)`);
      if (gstarGot.size >= 5) achieve('stars5');
      if (gstarGot.size === GSTAR_N){ P.money += 5000; showCenter('황금 별 전부 수집', '+$5,000', 'win', 4); }
      updateHUD(true); saveLocal();
    }
  }
}
// ---------- 길거리 현금 ----------
let cashT = 25;
function updateCashSpawns(dt){
  cashT -= dt; if (cashT > 0) return; cashT = RR(35, 65);
  if (pickups.filter(p => p.street).length >= 4) return;
  const px = player.pos.x, pz = player.pos.z, pt = sidewalkPoint(25, 90, px, pz);
  if (pt){ const p = dropPickup('cash', pt.x, pt.z, Math.round(RR(20, 160))); p.street = true; p.life = 120; }
}

// ---------- 새 미션: 레이스·도주 ----------
const raceRing = new THREE.Mesh(new THREE.TorusGeometry(5.5, .35, 8, 36), new THREE.MeshBasicMaterial({ color: 0xffc04a, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
raceRing.visible = false; scene.add(raceRing);
function startRace(){
  MS.type = 'race'; MS.reward = 1400 + MS.n * 100; MS.stage = player.inCar ? 'go' : 'car';
  const px0 = player.pos.x, pz0 = player.pos.z, rg = gridAt(px0, pz0, 300) || (Math.hypot(px0 - GB.cx, pz0 - GB.cz) < Math.hypot(px0, pz0) ? GB : GA);
  let [i, j] = nearestNode(px0, pz0, rg); const cps = []; let lastD = -1;
  for (let k = 0; k < 8; k++){
    const opts = []; for (let d = 0; d < 4; d++){ if (lastD >= 0 && d === (lastD + 2) % 4) continue; const [dx, dz] = DIRS[d], len = 1 + Math.floor(rand() * 2);
      const ni = i + dx * len, nj = j + dz * len; if (ni >= 0 && nj >= 0 && ni <= rg.N && nj <= rg.N) opts.push([d, ni, nj]); }
    const [d, ni, nj] = pick(opts); i = ni; j = nj; lastD = d; cps.push([rg.RX[i], rg.RZ[j]]);
  }
  MS.cps = cps; MS.cpi = 0; let L = 0, px = player.pos.x, pz = player.pos.z; for (const [x, z] of cps){ L += Math.abs(x - px) + Math.abs(z - pz); px = x; pz = z; }
  MS.limit = Math.round(L / 17 + 12); MS.timeLeft = MS.limit;
  showCenter('새 미션', '스트리트 레이스: 체크포인트 8개를 지나가세요', 'win', 3); sfx('mission');
}
function updateRace(dt){
  const P = player, { x: px, z: pz } = herePos();
  if (MS.stage === 'car'){ objText = '<b>레이스</b> 먼저 아무 차나 타라 (F)'; raceRing.visible = false; marker.visible = false; MS.mx = undefined; if (P.inCar){ MS.stage = 'go'; MS.timeLeft = MS.limit; showCenter('출발!', `제한 시간 ${MS.limit}초`, 'win', 1.5); sfx('star'); } return; }
  MS.timeLeft -= dt;
  const [cx, cz] = MS.cps[MS.cpi], d = Math.hypot(cx - px, cz - pz);
  if (d < 10){ MS.cpi++; sfx('pick'); popText(cx, 3, cz, `${MS.cpi}/${MS.cps.length}`, '#ffc04a');
    if (MS.cpi >= MS.cps.length){ const bonus = Math.round(MS.timeLeft) * 30; MS.reward += bonus; raceRing.visible = false; onEvent('race'); missionDone(); return; } }
  if (MS.timeLeft <= 0){ raceRing.visible = false; missionFail('시간 초과'); return; }
  const [nx, nz] = MS.cps[Math.min(MS.cpi, MS.cps.length - 1)];
  raceRing.visible = true; raceRing.position.set(nx, groundY(nx, nz) + 5.8, nz); raceRing.rotation.y = Math.atan2(nx - px, nz - pz);
  marker.visible = true; marker.position.set(nx, 0, nz); MS.mx = nx; MS.mz = nz;
  objText = `<b>레이스</b> 체크포인트 ${MS.cpi + 1}/${MS.cps.length} · 남은 시간 ${Math.ceil(MS.timeLeft)}초 · ${Math.round(d)}m`;
}
function startEscape(){
  MS.type = 'escape'; MS.reward = 1100 + MS.n * 100; MS.timeLeft = 200; MS.mx = undefined;
  addHeat(13, 3); showCenter('새 미션', '경찰 추격을 따돌려라 (별 3개)', 'win', 3); sfx('mission');
}
function updateEscape(dt){
  marker.visible = false; MS.timeLeft -= dt;
  if (W.stars === 0){ missionDone(); return; }
  if (MS.timeLeft <= 0){ missionFail('시간 초과'); return; }
  objText = `<b>도주</b> 경찰 따돌리기 · 남은 시간 ${Math.ceil(MS.timeLeft)}초 · 정비소에서 도색해도 돼요`;
}

// ---------- 체포 ----------
let bustT = 0;
function updateBust(dt){
  const P = player;
  if (W.stars !== 1 || P.inCar || P.dead || gameT - lastPlayerShotT < 5){ bustT = Math.max(0, bustT - dt * 2); return; }
  let near = false; for (const h of humans) if (h.kind === 'cop' && !h.dead && h.hostile && Math.hypot(h.group.position.x - P.pos.x, h.group.position.z - P.pos.z) < 1.8){ near = true; break; }
  bustT = near ? bustT + dt : Math.max(0, bustT - dt);
  if (near && bustT > .3) hud.hint.innerHTML = '경찰이 붙잡는 중! 도망쳐!';
  if (bustT > 2){ bustT = 0; const fine = Math.min(P.money, Math.max(50, Math.round(P.money * .1)));
    P.money -= fine; W.busted = true; clearWanted(true); if (MS.active) missionFail('체포되어 미션 실패');
    for (const h of humans) if (h.hostile && h.kind === 'cop'){ h.hostile = false; h.state = 'walk'; h.anim.aim = 0; h.anim.hold = null; assignRoute(h); }
    { const CP = nearestCops(P.pos.x, P.pos.z); P.pos.set(CP.x, .15, CP.z); } P.vx = P.vz = 0; camSm = null;
    showCenter('체포됨', `벌금 $${fine} · 경찰서에서 풀려났어요`, 'dead', 3.5); sfx('fail'); updateHUD(true); }
}

// ---------- 묶어서 매 프레임 ----------
function updateExtras(dt){
  updateEnv(dt); updateProjectiles(dt); updatePops(dt); updateAimInfo(dt); updateScreenFx();
  netTick(dt); updateUpWorld(dt); updateUpPlay(dt); updateUpUI(dt); updateSpray(dt); updateGstars(dt); updateCashSpawns(dt); updateBust(dt); updateMeta(dt); updateMore(dt);
  if (POI.shop.ring) POI.shop.ring.material.opacity = .5 + Math.sin(gameT * 4) * .3;
  if (wpMarker.visible && WP && Math.hypot(WP.x - (player.inCar ? player.car.x : player.pos.x), WP.z - (player.inCar ? player.car.z : player.pos.z)) < 12){ WP = null; wpMarker.visible = false; notify('목적지 도착'); }
}
function extrasInit(d){
  decalsInit(); gstarsInit(); buildLandmarks(); upPlayInit(); upUIInit(d);
  if (d){ if (Array.isArray(d.gs)) gstarGot = new Set(d.gs.filter(k => k >= 0 && k < GSTAR_N)); stats.gstars = gstarGot.size;
    if (Array.isArray(d.ach)) for (const a of d.ach) if (ACH.some(x => x[0] === a)) ACHV.add(a);
    if (d.st && typeof d.st === 'object') for (const k in stats) if (typeof d.st[k] === 'number') stats[k] = d.st[k];
    if (typeof d.gr === 'number') player.grenades = clamp(d.gr | 0, 0, 9); }
  moreInit(d);
  applySettings(false);
}
function extraSnap(){ return { gs: [...gstarGot], ach: [...ACHV], st: { ...stats }, gr: player.grenades, ...moreSnap(), ...upSnap() }; }
