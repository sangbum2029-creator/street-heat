// =================== 추천 거리: 그 나라 말로 물었을 때 AI가 추천한 이름을 걸으며 맞히기 ===================
// 순위 출처는 GenRank.com이에요. tools/fetch_genrank.py가 API에서 받아 저장한 data/genrank.json을 읽어요.
const REC_AT = {
  home: { l: 'ko', ed: 'ko-kr', at: '한국', ask: '한국어' },
  us: { l: 'en', ed: 'en-us', at: '북미', ask: '영어' },
  jp: { l: 'ja', ed: 'ja-jp', at: '일본', ask: '일본어' },
};
const REC_LOOK = {
  home: { pave: 0x9c968a, lane: 0x827c70, seam: 0x6c665b, wall: 0xd8cfbd, wood: 0x6b4a2a, roof: 0x3a3f44, shelf: 0x8a6440 },
  us: { pave: 0x8f9190, lane: 0x5c6063, seam: 0x4b4f52, wall: 0xa9573d, wood: 0x3c4246, roof: 0x5a5f62, shelf: 0x7a4a34 },
  jp: { pave: 0xa3977f, lane: 0x877c68, seam: 0x706653, wall: 0xdccfb4, wood: 0x4f3424, roof: 0x2f3438, shelf: 0x74503a },
};
const REC_ACC = ['#c8371f', '#1e6b57', '#c98a12', '#2b4a6f', '#7c8a2c', '#a34e24', '#35705c', '#7a3b2e'];
const REC = { st: 'idle', d: null, on: null, here: null, sites: {}, got: {}, memo: [], signs: [], t: 0, pick: null, cur: null, near: null };
const recList = (k, i) => { const c = REC.d && REC.d.cats[i], L = c && c[REC_AT[k].l]; return L && L.top && L.top.length >= 4 ? L : null; };
const recSafe = s => { try { return decodeURIComponent(s); } catch (e){ return s; } };
const recUrl = (k, kind, slug) => `https://www.genrank.com/${REC_AT[k].ed}/${kind}/${encodeURIComponent(recSafe(String(slug)))}`;
const recWeek = w => w ? `${+w.slice(0, 4)}년 ${+w.slice(5, 7)}월 ${+w.slice(8, 10)}일 주` : '';
const recDone = (k, i) => { const L = recList(k, i), g = L && REC.got[k + ':' + REC.d.cats[i].key]; return !!(g && g.w === L.week); };
const recCount = k => REC.d ? REC.d.cats.filter((c, i) => recDone(k, i)).length : 0;
const recEl = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const recLink = (cls, txt, href) => { const a = recEl('a', cls, txt); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };

// ---------- 순위 불러오기 ----------
function recNote(){
  if (REC.st === 'loading') return '순위를 불러오는 중이에요.';
  if (REC.st === 'slow') return '순위가 늦게 오고 있어요. 조금만 기다려 주세요.';
  if (REC.st === 'none') return '아직 받아 둔 순위가 없어요. 순위가 도착하면 가게마다 문제가 나와요.';
  if (REC.st === 'error') return '순위를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.';
  if (REC.d && REC.d.sample) return '지금은 연습용 예시 데이터예요. 실제 순위가 아니에요.';
  if (REC.d && REC.d.late) return '새 측정을 아직 받지 못해서 지난 순위를 보여 줘요.';
  return '';
}
async function recLoad(){
  const box = $('recData');   // 파일 하나로 내보낸 판에는 순위가 페이지 안에 들어 있어요
  if (box){ try { REC.d = recLang(JSON.parse(box.textContent)); REC.st = 'ok'; } catch (e){ REC.st = 'error'; } return recRefresh(); }
  if (window.claude || PAGE_SOLO || !/^https?:$/.test(location.protocol)){ REC.st = 'none'; return recRefresh(); }
  REC.st = 'loading'; recRefresh();
  const slow = setTimeout(() => { if (REC.st === 'loading'){ REC.st = 'slow'; recRefresh(); } }, 4000), stop = new AbortController(), cut = setTimeout(() => stop.abort(), 20000);
  try {
    const r = await fetch(UP + 'data/genrank.json', { cache: 'no-cache', signal: stop.signal });
    if (r.status === 404) REC.st = 'none';
    else if (!r.ok) throw new Error(r.status);
    else { const d = await r.json(); if (!Array.isArray(d.cats) || !d.cats.length) REC.st = 'none'; else { REC.d = recLang(d); REC.st = 'ok'; } }
  } catch (e){ REC.st = 'error'; }
  clearTimeout(slow); clearTimeout(cut); recRefresh();
}
// 영어판은 카테고리 이름을 영어로 쓰고, 한글로 적은 읽는 법은 뺀다
function recLang(d){ if (EN && d && d.cats) for (const c of d.cats){ c.name = c.en_name || c.name; for (const l of ['ko', 'en', 'ja']) for (const x of (c[l] && c[l].top) || []) x.read = x.en || ''; } return d; }
function recRefresh(){ for (const s of REC.signs) s.dirty = true; if (REC.d) recProps(); recMenu(); recBar(); if (uiOpen === 'rec' && REC.cur) recOpen(REC.cur.k, REC.cur.i); }

// ---------- 거리 짓기 ----------
function recPlace(A){
  const c0 = A.cities[0], r = mulberry32(8800 + A.key.charCodeAt(0) * 31), p = freeIn(A, 64, r, { x: c0.cx, z: c0.cz, r: c0.n * 40 + 900 }) || freeIn(A, 64, r, null);
  if (!p) return;
  const k = A.key, C = REC_LOOK[k], X = p.x, Z = p.z, g = new GeoBuilder(), S = REC.sites[k] = { k, A, x: X, z: Z, shops: [] };
  A.res.push({ x: X, z: Z, r: 72 }); SITES.push({ A, name: `${A.name} 추천 거리`, x: X, z: Z, r: 60, kind: 'village', fk: 'recst' });
  gBox(g, 124, .08, 42, X, .04, Z, C.pave); gBox(g, 124, .1, 12, X, .05, Z, C.lane); for (const s of [-1, 1]) gBox(g, 124, .14, .4, X, .07, Z + s * 6.2, 0xcfc7b4);
  for (let i = -15; i <= 15; i++) gBox(g, .1, .1, 12, X + i * 4, .055, Z, C.seam); for (const s of [-3, 0, 3]) gBox(g, 124, .1, .1, X, .055, Z + s, C.seam);
  for (let i = 0; i < 8; i++){
    const f = i % 2 ? -1 : 1, x = X - 40.5 + (i >> 1) * 27, z = Z - f * 9, acc = parseInt(REC_ACC[i].slice(1), 16);   // 북쪽 가게는 남쪽을, 남쪽 가게는 북쪽을 봐요
    gBox(g, 19, .2, 9, x, .1, z - f * 4.5, 0xa89b84); gBox(g, 18.4, .1, 8.6, x, 5.7, z - f * 4.5, 0xf3e4c4); gBox(g, 19, 5.8, .4, x, 2.9, z - f * 8.8, C.wall);
    for (const s of [-1, 1]){ gBox(g, .4, 5.8, 8.8, x + s * 9.3, 2.9, z - f * 4.6, C.wall); gBox(g, .5, 5.8, .5, x + s * 9.2, 2.9, z - f * .3, C.wood); }
    gBox(g, 18.4, 1.3, .12, x, .85, z - f * 8.54, C.wood); for (const s of [-1, 1]) gBox(g, .12, 1.3, 8, x + s * 9.05, .85, z - f * 4.6, C.wood);
    for (const s of [-1, 1]) for (let q = 0; q < 3; q++){ gBox(g, .7, .1, 6.4, x + s * 8.7, 1.95 + q * 1.05, z - f * 5, C.shelf); for (let u = 0; u < 5; u++){ const h = .4 + ((i * 3 + q * 5 + u * 7) % 4) * .1; gBox(g, .46, h, .62, x + s * 8.7, 2 + q * 1.05 + h / 2, z - f * (2.6 + u * 1.2), [acc, 0xe6d8b8, 0x5b6b62, 0xb98a55][(i + q + u * 3) % 4]); } }
    gBox(g, 19.2, .5, .5, x, 5.5, z - f * .3, C.wood); gBox(g, 8, 1, 1.2, x, .7, z - f * 3.4, C.wood); gBox(g, 8.5, .14, 1.6, x, 1.27, z - f * 3.4, 0xe2d5ba);
    for (let q = 0; q < 6; q++) gBox(g, 3.14, .14, 2.8, x - 7.85 + q * 3.14, 4.55, z + f * 1.1, q % 2 ? 0xf4ead6 : acc, f * .3);
    if (k === 'us'){ gBox(g, 19.6, .4, 9.4, x, 5.95, z - f * 4.5, C.roof); gBox(g, 19.6, 3.2, .4, x, 7.5, z - f * .1, C.wall); gBox(g, 20, .4, .8, x, 9.2, z - f * .1, 0xe4dccb); }
    else { gRoof(g, x, 5.7, z - f * 4.5, 12.4, 3, 21, C.roof, true); gBox(g, 21, .35, .7, x, 8.75, z - f * 4.5, 0x20252a); gBox(g, 13.6, 2.7, .3, x, 7.35, z + f * .84, C.wood); }
    for (const s of [-1, 1]){ gCyl(g, .55, .42, .8, x + s * 8.4, .5, z + f * 1.1, 0x9a5a3a, 10); gSph(g, x + s * 8.4, 1.35, z + f * 1.1, .8, .75, .8, 0x4f7d3a, 8); }
    xbox(x - 9.5, x + 9.5, z - f * 8.8 - .3, z - f * 8.8 + .3, 6); for (const s of [-1, 1]) xbox(x + s * 9.3 - .3, x + s * 9.3 + .3, z - f * 4.6 - 4.4, z - f * 4.6 + 4.4, 6);
    xbox(x - 4.2, x + 4.2, z - f * 3.4 - .8, z - f * 3.4 + .8, 1.4);
    const ry = f > 0 ? 0 : Math.PI, shop = { i, x, z: z + f * 3.1, f, bz: z };
    REC.signs.push({ x, y: k === 'us' ? 7.5 : 7.35, z: z + f * (k === 'us' ? .16 : 1.03), ry, w: 13, h: 2.4, pw: 832, ph: 154, paint: (q, W, H) => recPaintSign(q, W, H, i) },
      { x, y: 3.82, z: z - f * 8.5, ry, w: 12.4, h: 3.2, pw: 1016, ph: 262, paint: (q, W, H) => recPaintBoard(q, W, H, k, i) });
    shop.it = addInter(shop.x, shop.z, () => recLabel(k, i), () => recOpen(k, i), 0xffb347, 3.6); S.shops.push(shop);
  }
  // 등 달린 기둥과 거리 양 끝의 문
  for (const dx of [-54, -27, 0, 27, 54]){ for (const s of [-1, 1]){ const x = X + dx, z = Z + s * 7.4; gCyl(g, .14, .18, 6.4, x, 3.2, z, C.wood, 8); xbox(x - .2, x + .2, z - .2, z + .2, 6.4); }
    if (Math.abs(dx) === 54) continue; gBeam(g, X + dx, 6.2, Z - 7.4, X + dx, 6.2, Z + 7.4, .06, 0x2a2622);
    for (let q = -2; q <= 2; q++){ const z = Z + q * 2.7, x = X + dx; if (k === 'home'){ gCyl(g, .38, .38, .5, x, 5.65, z, 0xc8371f, 10); gCyl(g, .38, .38, .5, x, 5.15, z, 0x2b4a8a, 10); } else if (k === 'jp') gSph(g, x, 5.4, z, .45, .58, .45, q % 2 ? 0xf4ead6 : 0xc8371f, 10); else gSph(g, x, 5.55, z, .3, .3, .3, 0xffe2a0, 8); } }
  for (const s of [-1, 1]){ const x = X + s * 60; for (const q of [-1, 1]){ gBox(g, 1, 9, 1, x, 4.5, Z + q * 8.4, C.wood); xbox(x - .5, x + .5, Z + q * 8.4 - .5, Z + q * 8.4 + .5, 9); } gBox(g, 1.2, .8, 20, x, 9.2, Z, C.wood); gBox(g, .5, 2.6, 13, x, 7.4, Z, C.wood);
    if (k !== 'us') gRoof(g, x, 9.6, Z, 5, 1.6, 22, C.roof, false);
    for (const q of [-1, 1]) REC.signs.push({ x: x + q * .3, y: 7.4, z: Z, ry: q * Math.PI / 2, w: 12.4, h: 2.3, pw: 830, ph: 154, paint: (c, W, H) => recPaintGate(c, W, H, k) }); }
  const m = new THREE.Mesh(g.build(), LM_MAT); m.castShadow = m.receiveShadow = true; scene.add(m); S.gate = { x: X - 52, z: Z };
}
const recText = (q, t, x, y, max, size, font) => { let s = size; q.font = `${font[0]} ${s}px ${font[1]}`; const w = q.measureText(t).width; if (w > max){ s = Math.max(12, s * max / w); q.font = `${font[0]} ${s}px ${font[1]}`; } q.fillText(t, x, y); };
const REC_F = { d: ['400', '"Black Han Sans","Noto Sans KR",sans-serif'], b: ['900', '"Noto Sans KR","Noto Sans JP",system-ui,sans-serif'], n: ['700', '"Noto Sans KR","Noto Sans JP",system-ui,sans-serif'] };
function recPaintSign(q, W, H, i){
  const c = REC.d && REC.d.cats[i]; q.fillStyle = REC_ACC[i]; q.fillRect(0, 0, W, H); q.strokeStyle = '#f4ead6'; q.lineWidth = 5; q.strokeRect(9, 9, W - 18, H - 18);
  q.fillStyle = '#fff6e4'; q.textAlign = 'center'; q.textBaseline = 'middle'; recText(q, c ? c.name : '준비 중', W / 2, H / 2 + 5, W * .88, 92, REC_F.d);
}
function recPaintGate(q, W, H, k){
  q.fillStyle = '#1c1a17'; q.fillRect(0, 0, W, H); q.fillStyle = '#ffd98a'; q.textAlign = 'center'; q.textBaseline = 'middle'; recText(q, `${REC.sites[k].A.name} 추천 거리`, W / 2, H / 2 + 5, W * .9, 96, REC_F.d);
}
function recPaintBoard(q, W, H, k, i){
  q.fillStyle = '#f5eedd'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1c1a17'; q.lineWidth = 6; q.strokeRect(3, 3, W - 6, H - 6); q.textBaseline = 'middle'; q.textAlign = 'left';
  const L = recList(k, i), done = recDone(k, i); q.fillStyle = '#6b6355'; recText(q, L ? `${REC_AT[k].ask}로 물은 AI 답 · ${recWeek(L.week)}` : '순위를 기다리는 중', 34, 38, W - 68, 28, REC_F.n);
  for (let r = 0; r < 3; r++){ const y = 98 + r * 62; q.fillStyle = r ? '#1c1a17' : '#c8371f'; recText(q, String(r + 1), 34, y, 60, 54, REC_F.d); q.fillStyle = '#1c1a17'; recText(q, L && done ? L.top[r].name : '?', 96, y, W - 130, r ? 42 : 52, REC_F.b); }
}
// 카테고리에 맞는 소품은 순위 데이터가 와야 정할 수 있어서 따로 붙여요
function recProps(){
  for (const k in REC.sites){ const S = REC.sites[k]; if (S.props) continue; const g = new GeoBuilder();
    for (const s of S.shops){ const c = REC.d.cats[s.i]; if (!c) continue; const f = s.f, y = 1.34, at = (dx, dz) => [s.x + dx, s.bz - f * (3.4 + dz)], K = c.key;
      if (/restaurant|dining/.test(K)) for (const dx of [-2.6, 0, 2.6]){ const [x, z] = at(dx, 0); gCyl(g, .5, .3, .32, x, y + .16, z, 0xf7f1e4, 12); gSph(g, x, y + .34, z, .42, .2, .42, dx ? 0xd9a441 : 0xb5472e, 10); }
      else if (/payments|creditcards|banks/.test(K)) for (const dx of [-2, 2]){ const [x, z] = at(dx, 0); gBox(g, .8, .9, .5, x, y + .45, z, 0x2b2f33, -f * .3); gBox(g, .6, .4, .06, x, y + .6, z + f * .3, 0x9fd3c0, -f * .3); gBox(g, 1, .05, .64, x + 1.4, y + .05, z, 0xc8371f, 0, .4); }
      else if (/delivery|services-food/.test(K)) for (const dx of [-7, -5.4, 5.6]){ const [x, z] = at(dx, -1.6); gBox(g, 1.3, 1.1, 1.1, x, .75, z, 0xc8371f); gBox(g, 1.34, .12, 1.14, x, 1.32, z, 0x7d2114); }
      else if (/travel-(booking|hotel|air)|services-travel/.test(K)) for (const [dx, h, c2] of [[-7, 1.5, 0x2b4a6f], [-5.5, 1.15, 0xc98a12], [6.4, 1.35, 0x1e6b57]]){ const [x, z] = at(dx, -1.4); gBox(g, 1, h, .6, x, .32 + h / 2, z, c2); gBox(g, .5, .5, .08, x, .55 + h, z, 0x3a3a3a); }
      else if (/^places/.test(K)) for (const dx of [-7.4, 7.4]){ const [x, z] = at(dx, 5); gBox(g, 2.4, 3, .16, x, 3, z, 0x4f3424); gBox(g, 2.1, 1.3, .2, x, 3.7, z + f * .02, 0x9ec8dc); gCone(g, .8, 1.3, x, 2.75, z + f * .1, 0x5d7c48, 4, .78); }
      else if (/telecom/.test(K)) for (const dx of [-2.4, -.8, .8, 2.4]){ const [x, z] = at(dx, 0); gBox(g, .55, 1.05, .1, x, y + .55, z, 0x1c1a17, -f * .25); gBox(g, .47, .92, .04, x, y + .56, z + f * .07, 0xbfe0ea, -f * .25); }
      else if (/beauty|cafes|products-food/.test(K)) for (let q = 0; q < 6; q++){ const [x, z] = at(-3 + q * 1.2, 0), h = .6 + (q % 3) * .2; gCyl(g, .24, .26, h, x, y + h / 2, z, [0xe8b7a4, 0xf7f1e4, 0x9cbfa7][q % 3], 12); gCyl(g, .12, .12, .18, x, y + h + .09, z, 0x3a3a3a, 8); }
      else for (const [dx, h, c2] of [[-7, 1.2, 0xb98a55], [-5.6, .8, 0xc79a63], [-6.6, .7, 0xa87a48], [6.4, 1.1, 0xb98a55]]){ const [x, z] = at(dx, -1.4); gBox(g, 1.3, h, 1.1, x, .2 + h / 2, z, c2); gBox(g, .22, h + .02, 1.12, x, .2 + h / 2, z, 0xe6d3ad); } }
    S.props = new THREE.Mesh(g.build(), LM_MAT); S.props.castShadow = true; scene.add(S.props); }
}
const buildCountryLife3RS = buildCountryLife3;
buildCountryLife3 = function(A, ap, g, rng){ buildCountryLife3RS(A, ap, g, rng); if (REC_AT[A.key] && !PAGE_SOLO) recPlace(A); };
// 가게마다 점원 한 명, 길에는 구경하는 사람 넷
const popSiteRS = popSite;
popSite = function(s){
  if (s.fk !== 'recst') return popSiteRS(s);
  s.pop = []; const S = REC.sites[s.A.key], add = h => { h.mission = 'site'; s.pop.push(h); return h; };
  for (const q of S.shops){ const h = add(spawnHuman('civ', q.x, q.bz - q.f * 5.4, { route: false })); h.president = true; h.state = 'pres'; h.yaw = q.f > 0 ? 0 : Math.PI; }
  for (const dx of [-30, -12, 16, 34]){ const h = add(spawnHuman('civ', S.x + dx, S.z + (dx % 4 ? 2 : -2), { route: false })); h.state = 'loiter'; h.home = { x: S.x + dx, z: S.z }; }
};

// ---------- 간판은 가까이 있을 때만 그려요. 놀이 중에는 끊기지 않게 나눠 그리고, 시작 화면에서는 한 번에 그려요 ----------
function recSigns(px, pz){
  let made = 0;
  for (const s of REC.signs){ const d = Math.hypot(s.x - px, s.z - pz);
    if (d < (s.far || 170) && (!s.m || s.dirty) && made < (started ? 6 : 99)){ made++; s.dirty = false; if (!s.m){ s.cv = document.createElement('canvas'); s.cv.width = s.pw; s.cv.height = s.ph; s.tx = new THREE.CanvasTexture(s.cv); s.tx.colorSpace = THREE.SRGBColorSpace; s.tx.anisotropy = 4;
        s.m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshBasicMaterial({ map: s.tx, toneMapped: false })); s.m.position.set(s.x, s.y, s.z); s.m.rotation.y = s.ry; scene.add(s.m); }
      s.paint(s.cv.getContext('2d'), s.pw, s.ph); s.tx.needsUpdate = true; }
    else if (d > (s.far || 170) + 90 && s.m){ scene.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); s.tx.dispose(); s.m = s.tx = s.cv = null; } }
}
const recArrow = (() => { const m = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.2, 4), new THREE.MeshBasicMaterial({ color: 0xc8371f, toneMapped: false })); m.rotation.x = Math.PI; m.visible = false; scene.add(m); return m; })();
function recNext(){ if (!REC.on || !REC.d) return null; const S = REC.sites[REC.on], p = nowPos(); let best = null, bd = 1e9; for (const s of S.shops){ if (!recList(REC.on, s.i) || recDone(REC.on, s.i)) continue; const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < bd){ bd = d; best = s; } } return best && { s: best, d: bd }; }
const recSide = s => { const p = nowPos(), a = angDiff(cam.yaw, Math.atan2(s.x - p.x, s.z - p.z)); return Math.abs(a) < .6 ? '앞쪽' : Math.abs(a) > 2.4 ? '뒤쪽' : a > 0 ? '왼쪽' : '오른쪽'; };
function recFrame(dt){
  const p = nowPos(), n = recNext(); recArrow.visible = !!n && n.d > 5; if (n){ recArrow.position.set(n.s.x, 2.9 + Math.sin(gameT * 3.4) * .25, n.s.z); recArrow.rotation.y += dt * 2; }
  REC.t -= dt; if (REC.t > 0) return; REC.t = .25; recSigns(camera.position.x, camera.position.z);
  let here = null; for (const k in REC.sites) if (Math.hypot(REC.sites[k].x - p.x, REC.sites[k].z - p.z) < 78) here = k;
  if (here !== REC.here){ REC.here = here; recBar(); }
  const it = REC.on ? nearInter() : null, tx = it ? (typeof it.label === 'function' ? it.label() : it.label) : ''; REC.near = it; if (tx !== REC.tx){ REC.tx = tx; const b = $('recAct'); b.classList.toggle('hidden', !it); b.querySelector('span').textContent = tx; }
}
const recLabel = (k, i) => { const c = REC.d && REC.d.cats[i]; return !c ? '아직 준비 중인 가게' : recDone(k, i) ? `${c.name} 순위 다시 보기` : `${c.name} 1위 맞히기`; };

// ---------- 거리 걷기 시작과 끝 ----------
function recGo(k, i, first){
  const S = REC.sites[k]; if (!S) return; const f = $('fade'), P = player; f.classList.add('on');
  setTimeout(() => {
    const s = i != null && S.shops[i], x = s ? s.x : S.gate.x, z = s ? s.z + s.f * 3.4 : S.gate.z; P.pos.set(x, groundY(x, z), z); P.vx = P.vz = P.vy = 0; P.yaw = s ? (s.f > 0 ? Math.PI : 0) : Math.PI / 2;
    cam.yaw = P.yaw; cam.pitch = -.06; camSm = null; ENV.tod = 10.4; updateEnv(0, true); REC.t = 0;
    for (const h of ALLIES){ h.hidden = true; h.group.visible = false; }
    updateChunks(true); radarRefresh(true); updateHUD(true); recBar(); setTimeout(() => f.classList.remove('on'), 250);
    if (first) notifyRS(IS_TOUCH ? '왼쪽 엄지로 걷고 오른쪽을 끌어 둘러봐요' : 'W A S D로 걷고 마우스로 둘러봐요', 6);
    if (!REC.d) notifyRS(recNote(), 6);
  }, first ? 60 : 420);
}
function recStart(k, i){
  if (!player || !REC.sites[k]) return; STORY.on = false; STORY.tgt = null; const first = !started; if (first){ REC.on = k; startGame(); } if (player.inCar) playerExitCar(false);
  if (ROOM.cur) cleanupRoom(); if (MS.active) endMission(); clearWanted(true); if (player.cur !== 'fists') REC.gun = player.cur; swapWeapon('fists'); REC.on = k; REC.near = null; document.body.classList.add('recmode'); recGo(k, i, first);
}
function recStop(){ if (REC.gun) swapWeapon(REC.gun); REC.on = null; REC.near = null; REC.tx = ''; $('recAct').classList.add('hidden'); document.body.classList.remove('recmode'); recArrow.visible = false; MS.cool = 20; recBar(); updateHUD(true); }
const updateMissionRS = updateMission;
updateMission = function(dt){
  if (!REC.on || STORY.on) return updateMissionRS(dt);
  const n = recNext(), k = REC.on, all = REC.d ? REC.d.cats.filter((c, i) => recList(k, i)).length : 0;
  objText = !REC.d ? `<b>${REC.sites[k].A.name} 추천 거리</b> ${recNote()}` : `<b>${REC.sites[k].A.name} 추천 거리</b> ${recCount(k)}/${all}곳 · ` + (n ? `다음: ${REC.d.cats[n.s.i].name} · ${recSide(n.s)} ${Math.round(n.d)}m` : '모두 봤어요');
};
// 거리에서는 무기를 쓸 수 없어요
const updatePlayerRS = updatePlayer;
updatePlayer = function(dt){ if (REC.on || (REC.here && !player.inCar)){ inp.fire = inp.aim = inp.grenPress = false; } updatePlayerRS(dt); };
const notifyRS = notify;
notify = function(msg, dur){ if (REC.on && /쏴요|엄지로 걷고, |차 옆|휴대폰을 열면|오늘의 도전|헬기장|click to shoot|left thumb, drag|your phone has|open your phone for|daily challenges|helipad/.test(msg)) return; notifyRS(msg, dur); };
const updateExtrasRS = updateExtras;
updateExtras = function(dt){ updateExtrasRS(dt); try { recFrame(dt); } catch (e){ if (!recFrame.err){ recFrame.err = 1; console.warn('rec', e); } } };
const extrasInitRS = extrasInit;
extrasInit = function(d){ extrasInitRS(d); if (d && d.rec && typeof d.rec === 'object') REC.got = d.rec; REC.tod = ENV.tod; ENV.tod = 10.4; recLoad(); };
const extraSnapRS = extraSnap;
extraSnap = function(){ return { ...extraSnapRS(), rec: REC.got }; };

// ---------- 가게 창 ----------
function recPanel(kicker, title, two){
  uiOpen = 'rec'; REC.cur = null; paused = true; inp.fire = inp.aim = false; for (const q in keys) keys[q] = false; if (document.pointerLockElement) document.exitPointerLock?.();
  $('rec').classList.remove('hidden'); $('recK').textContent = kicker; $('recT').textContent = title; const B = $('recB'); B.innerHTML = ''; $('recF').innerHTML = ''; B.className = 'rp-b' + (two ? ' two' : ''); $('rec').scrollTop = 0; $('recSample').classList.toggle('hidden', !(REC.d && REC.d.sample)); return B;
}
const closeUIRS = closeUI;
closeUI = function(){ $('rec').classList.add('hidden'); REC.cur = null; return closeUIRS(); };
const recHad = L => L.top.some(x => x.was != null);   // 그 전 측정이 있는 목록인지. 첫 측정이면 모두 비어 있어서 '새로 들어옴'이라고 하지 않아요
function recSource(k, L, key){ const F = $('recF'); F.append(recLink('', `출처: GenRank.com ${REC_AT[k].at} 순위`, key ? recUrl(k, 'c', key) : 'https://www.genrank.com'), recEl('span', '', L ? `${recWeek(L.week)} 측정. AI 답에 자주, 앞쪽에 나온 이름일수록 순위가 높아요. 품질을 보증하는 순위는 아니에요.${k === 'home' ? '' : ' 한국과 같은 이름인지는 별칭과 웹사이트로 맞춰 봤어요.'}` : 'AI 답에 자주, 앞쪽에 나온 이름일수록 순위가 높아요. 품질을 보증하는 순위는 아니에요.')); }
function recOpen(k, i){
  const A = REC.sites[k].A, c = REC.d && REC.d.cats[i], L = recList(k, i);
  if (!c || !L){ const B = recPanel(`${A.name} 추천 거리`, c ? c.name : '가게 준비 중'); REC.cur = { k, i }; B.append(recEl('p', 'rp-p', c ? `${REC_AT[k].at}에서는 이 가게의 순위가 아직 측정되지 않았어요. 다른 가게를 먼저 둘러보세요.` : recNote()));
    if (REC.st === 'error'){ const b = recEl('button', 'rp-go', '다시 불러오기'); b.onclick = recLoad; B.append(b); } const x = recEl('button', 'rp-sub', '거리로 돌아가기'); x.onclick = () => closeUI(); B.append(x); return recSource(k, null, c && c.key); }
  if (recDone(k, i)) return recAnswer(k, i, null);
  const B = recPanel(`${A.name} 추천 거리 ${recCount(k) + 1}번째 가게`, c.name, true); REC.cur = { k, i };
  B.append(recEl('p', 'rp-q', `${REC_AT[k].at}에서 ${REC_AT[k].ask}로 물으면, AI가 1위로 꼽는 이름은?`));
  const ko = c.ko.top[0]; if (k !== 'home' && c.cmp && ko) B.append(recEl('p', 'rp-p', `한국어로 물었을 때 1위: ${ko.name}`));
  const O = recEl('div', 'rp-o'), r = mulberry32((L.week || '').split('-').join('') * 7 + i * 131 + k.charCodeAt(0)), opts = L.top.slice(0, 4).map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  opts.forEach((x, n) => { const b = recEl('button', 'rp-c'); b.append(recEl('i', '', String(n + 1)), recEl('b', '', x.name)); if (x.read) b.append(recEl('span', '', x.read)); b.onclick = () => recPick(k, i, x); O.append(b); });
  B.append(O); if (L.q) B.append(recLink('rp-l', `AI에게 물은 말 가운데 하나: “${L.q.text}”`, recUrl(k, 'q', L.q.slug))); recSource(k, L, c.key);
}
function recPick(k, i, x){
  const L = recList(k, i), key = k + ':' + REC.d.cats[i].key, ok = x.rank === 1; REC.got[key] = { w: L.week, ok: ok ? 1 : 0 }; if (ok) player.money += 300; sfx(ok ? 'cash' : 'pick'); for (const s of REC.signs) s.dirty = true;
  updateHUD(true); saveLocal(); recAnswer(k, i, x);
}
function recFacts(k, c, L){
  if (k === 'home') return ''; if (!c.cmp) return '장소는 나라마다 다른 곳을 재는 순위라서 한국과 견주지 않아요.';
  const T = L.top.slice(0, 5), n = T.filter(x => x.same.ko).length, at = REC_AT[k].at; if (T.some(x => x.same.ko === undefined)) return '한국 순위와 같은 이름인지 아직 확인하는 중이에요.';
  return n ? `${at} 상위 5곳 가운데 ${n}곳은 한국 상위 ${c.ko.top.length}곳에도 있는 이름이에요.` : `${at} 상위 5곳은 모두 한국 상위 ${c.ko.top.length}곳에 없던 이름이에요.`;
}
function recList5(k, i){
  const c = REC.d.cats[i], L = recList(k, i);
  const O = recEl('ol', 'rp-r');
  for (const x of L.top.slice(0, 5)){ const li = recEl('li'), t = recEl('div'), nm = recLink('rp-n', x.name, recUrl(k, 'e', x.slug)); t.append(nm); const bits = [];
    if (x.read) bits.push(x.read); if (x.of) bits.push(`답 ${x.of}개 중 ${x.n}개에 나옴`); if (x.was == null){ if (recHad(L)) bits.push('새로 들어옴'); } else if (x.was !== x.rank) bits.push(`지난 측정 ${x.was}위`);
    if (k !== 'home' && c.cmp && x.same.ko !== undefined) bits.push(x.same.ko ? `한국 ${x.same.ko}위` : `한국 ${c.ko.top.length}위 안에 없음`); t.append(recEl('span', '', bits.join(' · ')));
    const has = () => REC.memo.some(m => m.k === k && m.id === x.id), b = recEl('button', 'rp-m'), lab = () => { b.textContent = has() ? '담음' : '담기'; b.setAttribute('aria-pressed', has()); b.setAttribute('aria-label', `${x.name} 메모에 ${has() ? '담음' : '담기'}`); }; lab();
    b.onclick = () => { if (has()) REC.memo = REC.memo.filter(m => !(m.k === k && m.id === x.id)); else REC.memo.push({ k, id: x.id, key: c.key, cat: c.name, name: x.name, read: x.read || '', rank: x.rank, w: L.week, sample: !!REC.d.sample }); recMemoSave(); lab(); sfx('pick'); };
    li.append(recEl('i', '', String(x.rank)), t, b); O.append(li); }
  return O;
}
function recAnswer(k, i, pick){
  const A = REC.sites[k].A, c = REC.d.cats[i], L = recList(k, i), one = L.top[0], B = recPanel(`${A.name} 추천 거리`, c.name, true); REC.cur = { k, i };
  if (pick) B.append(recEl('p', 'rp-q ' + (pick.rank === 1 ? 'ok' : 'no'), pick.rank === 1 ? `맞혔어요! 상금 $300를 받았어요. 1위: ${one.name}` : `아쉬워요. 고른 이름은 ${pick.rank}위였어요. 1위: ${one.name}`));
  const fact = recFacts(k, c, L); if (fact) B.append(recEl('p', 'rp-p mark', fact));
  B.append(recList5(k, i)); if (one.by && one.by.length) B.append(recEl('p', 'rp-s', `1위 이름이 나온 답: ${one.by.map(q => `${q[0]} ${q[1]}/${q[2]}`).join(', ')}`));
  if (L.q) B.append(recLink('rp-l', `AI에게 물은 말 가운데 하나: “${L.q.text}”`, recUrl(k, 'q', L.q.slug)));
  const left = REC.d.cats.filter((q, n) => recList(k, n) && !recDone(k, n)).length, go = recEl('button', 'rp-go', left ? `다음 가게로 (${left}곳 남음)` : '다 봤어요. 결과 보기'); go.onclick = () => left ? closeUI() : recEnd(k); B.append(go); recSource(k, L, c.key);
}
function recEnd(k){
  const A = REC.sites[k].A, at = REC_AT[k].at, all = REC.d.cats.map((c, i) => ({ c, L: recList(k, i), g: REC.got[k + ':' + c.key] })).filter(q => q.L), B = recPanel(`${A.name} 추천 거리`, '거리를 다 봤어요');
  const cmp = all.filter(q => q.c.cmp && q.L.top[0].same.ko !== undefined), fresh = cmp.filter(q => !q.L.top[0].same.ko);
  B.append(recEl('p', 'rp-q', `${all.length}곳 가운데 ${all.filter(q => q.g && q.g.ok).length}곳의 1위를 맞혔어요.`));
  if (k !== 'home' && cmp.length){ B.append(recEl('p', 'rp-p mark', fresh.length ? `${at} 1위 ${cmp.length}곳 가운데 ${fresh.length}곳은 한국어로 물으면 상위권에 나오지 않는 이름이에요.` : `${at} 1위는 모두 한국 상위권에도 있는 이름이에요.`));
    if (fresh.length){ const U = recEl('ul', 'rp-u'); for (const q of fresh){ const li = recEl('li'), x = q.L.top[0]; li.append(recEl('span', '', q.c.name), recLink('', x.name + (x.read ? ` (${x.read})` : ''), recUrl(k, 'e', x.slug))); U.append(li); } B.append(U); } }
  const m = recEl('button', 'rp-go', `떠나기 전 메모 보기 (${REC.memo.length}개)`); m.onclick = recMemo; B.append(m);
  for (const o of Object.keys(REC.sites)) if (o !== k){ const b = recEl('button', 'rp-sub', `${REC.sites[o].A.name} 거리로 가기`); b.onclick = () => { closeUI(); recStart(o); }; B.append(b); }
  const f = recEl('button', 'rp-sub', '도시를 자유롭게 돌아다니기'); f.onclick = () => { closeUI(); recStop(); }; B.append(f); recSource(k, all[0] && all[0].L);
}
// ---------- 떠나기 전 메모 ----------
try { const m = JSON.parse(localStorage.getItem('streetheat.memo') || '[]'); if (Array.isArray(m)) REC.memo = m.filter(q => q && REC_AT[q.k] && q.name); } catch (e){}
function recMemoSave(){ try { localStorage.setItem('streetheat.memo', JSON.stringify(REC.memo)); } catch (e){} recBar(); }
function recMemoText(){
  const out = ['떠나기 전 메모']; for (const k of ['jp', 'us', 'home']){ const L = REC.memo.filter(m => m.k === k); if (!L.length) continue; out.push('', `[${REC_AT[k].at}에서 ${REC_AT[k].ask}로 물은 AI 추천 · ${recWeek(L[0].w)}]`); for (const m of L) out.push(`- ${m.cat}: ${m.name}${m.read ? ` (${m.read})` : ''} · ${m.rank}위`); }
  if (REC.memo.some(m => m.sample)) out.push('', '연습용 예시 데이터예요. 실제 순위가 아니에요.'); out.push('', '출처: GenRank.com https://www.genrank.com', '걸어 보기: ' + location.origin + location.pathname); return out.join('\n');
}
function recMemo(){
  const B = recPanel('Street Heat', '떠나기 전 메모');
  if (!REC.memo.length) B.append(recEl('p', 'rp-p', '아직 비어 있어요. 가게에서 마음에 든 이름 옆의 ‘메모에 담기’를 누르면 여기에 모여요.'));
  for (const k of ['jp', 'us', 'home']){ const L = REC.memo.filter(m => m.k === k); if (!L.length) continue; B.append(recEl('h3', 'rp-h3', `${REC_AT[k].at}에서 쓸 이름`)); const U = recEl('ul', 'rp-u');
    for (const m of L){ const li = recEl('li'), x = recEl('button', 'rp-m', '빼기'); x.onclick = () => { REC.memo = REC.memo.filter(q => q !== m); recMemoSave(); recMemo(); }; li.append(recEl('span', '', m.cat), recLink('', m.name + (m.read ? ` (${m.read})` : ''), recUrl(k, 'c', m.key)), x); U.append(li); } B.append(U); }
  if (REC.memo.length){ const say = recEl('p', 'rp-s'), c = recEl('button', 'rp-go', '글로 복사하기'); say.setAttribute('role', 'status'); c.onclick = async () => { const t = recMemoText(); try { await navigator.clipboard.writeText(t); say.textContent = '복사했어요. 메모장이나 메신저에 붙여 넣으세요.'; } catch (e){ say.textContent = ''; const a = recEl('textarea', 'rp-t'); a.value = t; a.readOnly = true; say.after(a); a.select(); } }; B.append(c);
    if (navigator.share){ const s = recEl('button', 'rp-sub', '공유하기'); s.onclick = () => navigator.share({ title: '떠나기 전 메모', text: recMemoText() }).catch(() => {}); B.append(s); } B.append(say); }
  const x = recEl('button', 'rp-sub', '거리로 돌아가기'); x.onclick = () => closeUI(); B.append(x);
  if (REC.on){ const f = recEl('button', 'rp-sub', '도시를 자유롭게 돌아다니기'); f.onclick = () => { closeUI(); recStop(); }; B.append(f); }
  $('recF').append(recLink('', '출처: GenRank.com', 'https://www.genrank.com'), recEl('span', '', 'AI 답에 자주, 앞쪽에 나온 이름일수록 순위가 높아요. 품질을 보증하는 순위는 아니에요.'));
}

// ---------- 화면 아래 출처 줄, 시작 화면, 버튼 ----------
function recBar(){
  const k = started ? REC.on || REC.here : null, b = $('recbar'), L = k && REC.d && REC.d.cats.map((c, i) => recList(k, i)).find(Boolean); b.classList.toggle('hidden', !L);
  if (L){ b.href = `https://www.genrank.com/${REC_AT[k].ed}`; b.textContent = `${REC.d.sample ? '예시 데이터 · ' : ''}출처: GenRank.com ${REC_AT[k].at} · ${recWeek(L.week).slice(EN ? 0 : 6)} 측정`; }
  $('bMemo').classList.toggle('hidden', !(REC.on || REC.memo.length)); $('bMemo').querySelector('b').textContent = REC.memo.length || '';
}
function recMenu(){
  const e = $('recLine'); if (!e) return; const t = recNote(); e.textContent = t; e.classList.toggle('hidden', !t);
  const L = REC.d && !REC.d.sample && REC.d.cats.map((c, i) => recList('jp', i) || recList('us', i)).find(Boolean); $('recWk').textContent = L ? ` · ${recWeek(L.week).slice(EN ? 0 : 6)} 측정` : '';
  for (const b of document.querySelectorAll('[data-go]')){ const k = b.dataset.go; b.disabled = !player || !REC.sites[k]; b.querySelector('span').textContent = REC.pick && REC.pick.k === k && REC.d && REC.d.cats[REC.pick.i] ? `${REC.d.cats[REC.pick.i].name} 가게부터 보기` : '추천 거리 걷기'; b.classList.toggle('on', !!REC.pick && REC.pick.k === k); }
}
(() => {
  const q = new URLSearchParams(location.search), go = q.get('go'), key = q.get('c');
  if (REC_AT[go]) REC.pick = { k: go, i: null, key };
  const menu0 = recMenu; recMenu = function(){ if (REC.pick && REC.pick.key && REC.d){ const i = REC.d.cats.findIndex(c => c.key === REC.pick.key); REC.pick.i = i >= 0 ? i : null; } menu0(); };
  for (const b of document.querySelectorAll('[data-go]')) b.addEventListener('click', () => recStart(b.dataset.go, REC.pick && REC.pick.k === b.dataset.go ? REC.pick.i : null));
  const act = e => { e.preventDefault(); e.stopPropagation(); if (!uiOpen && REC.near) REC.near.act(); }; $('recAct').addEventListener('click', act); $('recAct').addEventListener('touchstart', act, { passive: false });
  const memo = e => { e.preventDefault(); e.stopPropagation(); if (started && !uiOpen && !player.dead) recMemo(); }; $('bMemo').addEventListener('click', memo); $('bMemo').addEventListener('touchstart', memo, { passive: false });
  $('recX').addEventListener('click', () => closeUI()); $('rec').addEventListener('click', e => { if (e.target.id === 'rec') closeUI(); });
  addEventListener('keydown', e => { if (uiOpen !== 'rec') return; const n = e.code.match(/^(?:Digit|Numpad)([1-4])$/), b = n && $('recB').querySelectorAll('.rp-c')[n[1] - 1]; if (b){ e.preventDefault(); b.click(); } });
  // 자유 모드나 스토리로 들어가면 원래 시각으로 돌려요
  const startGameRS = startGame; startGame = function(){ if (!REC.on && REC.tod != null) ENV.tod = REC.tod; startGameRS(); };
  const t = setInterval(() => { if (!$('bPlay').disabled){ recMenu(); clearInterval(t); } }, 150);
})();
// 시작 화면의 배경은 우리나라 추천 거리
const menuCameraRS = menuCamera;
menuCamera = function(dt){
  const S = REC.sites.home || REC.sites.jp || REC.sites.us; if (!S) return menuCameraRS(dt);
  menuT += dt; const u = Math.sin(menuT * .05) * 34, x = S.x + u; camera.position.set(x - 30, 3.9, S.z + 1.6); camera.lookAt(x + 6, camera.aspect < .75 ? -8 : 5.6, S.z - 2); camera.fov = 58; camera.updateProjectionMatrix();
  REC.t -= dt; if (REC.t <= 0){ REC.t = .25; recSigns(camera.position.x, camera.position.z); }
};
const storyMapIconRS = storyMapIcon;
storyMapIcon = function(icon){ storyMapIconRS(icon); for (const k in REC.sites) icon(REC.sites[k].x, REC.sites[k].z, '추', '#c8371f', 11); };
const phoneAppsRS = phoneApps;
phoneApps = function(){ return [['추천', '추천 거리', () => { closeUI(); const p = nowPos(), a = abroadAt(p.x, p.z, 60); recStart(a && REC_AT[a.key] ? a.key : 'home'); }], ...phoneAppsRS()]; };
GUIDE.unshift(['추천 거리', '우리나라·미국·일본에 있는 거리예요. 그 나라 말로 물었을 때 AI가 추천한 이름을 가게마다 맞혀요. 마음에 든 이름은 메모에 담아 복사할 수 있어요. 순위 출처는 GenRank.com이에요.']);
TIPS.push('휴대폰의 추천 거리 앱을 누르면 지금 있는 나라의 추천 거리로 가요.');
