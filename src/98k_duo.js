// =================== 둘이서: 같은 차에 탄 두 사람의 콤비 점수, 현금 수송차 습격 ===================
// 점수와 수송차는 운전하는 사람의 화면이 맡고, 옆에 탄 사람에게는 'ch' 알림으로 알려 준다
const DUO = { p: 0, m: 1, t: 0, T: 6, who: '', k: '', by: '', pt: 0, paid: -99, el: null, S: null, r: '', ft: 0, dr: 0, on: 0 };
const DUO_K = { near: ['아슬아슬', 40], contra: ['역주행 스침', 90], drift: ['드리프트', 60], jump: ['점프', 120], fast: ['전속력', 12], boom: ['차 터뜨리기', 140], kill: ['명중', 70], hit: ['수송차 맞히기', 8], bag: ['돈가방', 80], van: ['수송차 멈추기', 400] }, DUO_I = Object.keys(DUO_K);
// 'D'는 운전하는 사람, 'R'은 옆에 탄 사람
const duoRole = () => !NET.on || NET.md !== 'city' ? '' : palOn() && MATE.c ? 'R' : player.inCar && player.car && MATE.mine > 0 ? 'D' : '', duoSay = o => { for (const q of ridersOf(NET.id)) netX('ch', { to: q.id, ...o }); }, duoAsk = o => netX('ch', { to: MATE.id, ...o }), duoPay = () => Math.min(6000, Math.round(DUO.p * DUO.m / 10) * 10);
function duoAdd(k, by, pts){
  const K = DUO_K[k]; if (!K || duoRole() !== 'D') return; const v = pts || K[1], small = k === 'fast' || k === 'hit'; if (DUO.t <= 0){ DUO.p = 0; DUO.m = 1; DUO.who = ''; if (k === 'fast') return; }
  // 운전과 사격이 번갈아 이어지면 배수가 크게 오른다
  const swap = DUO.who && DUO.who !== by; DUO.m = Math.min(5, DUO.m + (small ? .02 : swap ? .5 : .1)); DUO.p += v; DUO.T = Math.max(3.4, 7 - DUO.m * .7); DUO.t = DUO.T; if (!small) DUO.who = by; DUO.k = k; DUO.by = by; duoPush(small); if (!small) duoPop(k, v, swap);
}
function duoPush(soft){ if (soft && gameT - DUO.pt < .4) return; DUO.pt = gameT; duoSay({ q: 's', v: [Math.round(DUO.p), Math.round(DUO.m * 100), Math.round(DUO.t * 10), Math.round(DUO.T * 10), DUO_I.indexOf(DUO.k), DUO.by === 'R' ? 1 : 0] }); }
function duoPop(k, v, swap){ const e = DUO.el; if (e){ e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); } tone(560 + DUO.m * 130, 760 + DUO.m * 170, .1, .06, 'triangle'); if (swap) tone(1100 + DUO.m * 90, 1500 + DUO.m * 90, .12, .05, 'triangle', .07); }
function duoCash(v){
  DUO.t = 0; DUO.p = 0; DUO.m = 1; DUO.who = ''; if (v < 60) return; player.money += v; addXp(Math.min(40, Math.round(v / 60)), true); stats.duo = (stats.duo || 0) + 1; const best = v > (stats.duoBest || 0); stats.duoBest = Math.max(stats.duoBest || 0, v); achieve('duo1'); if (v >= 2000) achieve('duo2'); sfx('cash');
  if (v >= 700) showBanner(`콤비 +${won(v)}`, best ? '지금까지 가장 좋은 기록이에요' : '둘 다 똑같이 받았어요', 'streak'); else notify(`콤비 점수로 둘 다 ${won(v)}을 받았어요`, 2.4); updateHUD(true); saveLocal();
}
// ---------- 콤비로 치는 일: 스치기, 역주행, 드리프트, 점프, 전속력은 운전, 쏘아 맞힌 것은 옆자리 ----------
function duoWatch(dt){
  const r = duoRole(), s = [stats.near | 0, stats.contra | 0, stats.stunts | 0]; if (r !== DUO.r){ DUO.r = r; DUO.S = s; DUO.dr = 0; if (r) hintOnce('duo1', '같이 달리면 콤비 점수가 쌓여요. 운전과 사격이 이어질수록 커져요'); if (!r && DUO.t > 0){ DUO.t = 0; DUO.p = 0; } } if (r !== 'D'){ if (r === 'R' && DUO.t > 0) DUO.t = Math.max(.01, DUO.t - dt); return; }
  if (DUO.S){ if (s[1] > DUO.S[1]) duoAdd('contra', 'D'); else if (s[0] > DUO.S[0]) duoAdd('near', 'D'); if (s[2] > DUO.S[2]) duoAdd('jump', 'D'); } DUO.S = s; if (UPP.drift > DUO.dr) DUO.dr = UPP.drift; else if (DUO.dr > 300 && !UPP.drift){ duoAdd('drift', 'D', Math.min(240, Math.round(DUO.dr / 8))); DUO.dr = 0; } else if (!UPP.drift) DUO.dr = 0;
  const v = Math.abs(player.car.vF); DUO.ft = v > 33 ? DUO.ft + dt : 0; if (DUO.ft > 1){ DUO.ft = 0; duoAdd('fast', 'D'); } if (DUO.t > 0){ DUO.t -= dt; if (DUO.t <= 0){ const p = duoPay(); duoSay({ q: 'p', v: p }); duoCash(p); } }
}
const onEventDU = onEvent, explodeCarDU = explodeCar;
onEvent = function(ev){ onEventDU(ev); const k = { kill: 'kill', head: 'kill', heli: 'boom', boom: 'boom' }[ev], r = k && duoRole(); if (r === 'D') duoAdd(k, 'D'); else if (r === 'R') duoAsk({ q: 'a', i: DUO_I.indexOf(k) }); };
explodeCar = function(c, src){ const was = c.dead, r = explodeCarDU(c, src); if (!was && c.dead && src === 'mate') duoAdd('boom', 'R'); return r; };
// ---------- 현금 수송차 습격: 운전하는 사람은 바짝 따라붙고, 옆자리는 뒷문을 쏜다. 떨어진 돈가방은 차로 지나가면 주워진다 ----------
const DJ = { on: false, c: null, t: 0, d: 0, n: 0, got: 0, B: [], cd: -99, far: 0, st: 0, bm: null, x: 0, z: 0, hp: 100, left: 0, tfi: 0, off: 0 }, DJ_T = 110, DJ_HP = 680, DJ_BAG = 400, DJ_WIN = 3000;
const djCan = () => { const r = duoRole(), c = r === 'R' ? MATE.c : r && player.car; return r && !DJ.on && gameT > DJ.cd && !player.dead && !STORY.on && !HEIST.on && c && !c.t.boat && !c.t.fly && !c.t.plane && !c.t.animal && !!gridAt(c.x, c.z, 40) ? r === 'D' ? '둘이서 한탕' : '한탕 제안하기' : ''; };
function djStart(){
  if (duoRole() === 'R'){ DJ.cd = gameT + 6; duoAsk({ q: 'j' }); return notify('운전하는 친구에게 한탕을 제안했어요', 2.4); } const p = player.car, s = randomRoadSpot(60, 130, p.x, p.z) || randomRoadSpot(40, 200, p.x, p.z); if (!s) return notify('찻길이 가까운 곳에서 다시 해 보세요', 2.6); if (MS.active) endMission();
  const c = createCar('van', s.x, s.z, s.yaw, { paint: '#2d4a3e', occupants: 1 }); startAIFromSpot(c, s); c.vF = 9; c.hp = c.maxHp = DJ_HP; c.story = c.cashVan = c.duo = true; Object.assign(DJ, { on: true, c, t: 0, n: 0, got: 0, far: 0, st: 0, off: 0, hp: 100, left: DJ_T }); djHello(); duoSay({ q: 'h' });
}
function djHello(){ DJ.on = true; showBanner('둘이서 한탕', duoRole() === 'R' ? '현금 수송차예요. 창밖으로 뒷문을 쏴요' : '현금 수송차예요. 바짝 따라붙어서 친구가 쏘게 해 줘요', 'streak'); sfx('star'); }
function djBagMesh(){ if (!DJ.g){ const g = new GeoBuilder(); gSph(g, 0, .42, 0, .46, .42, .4, 0xb98a4a, 14); gCyl(g, .13, .2, .2, 0, .88, 0, 0xa87a3c, 10); gCyl(g, .15, .15, .05, 0, .8, 0, 0x7a2a1a, 10); g.add(cylG(.2, .2, .03, 18), M4(0, .44, .4, Math.PI / 2, 0, 0), col(0xffdf5a)); DJ.g = g.build(); DJ.gm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, emissive: 0x3a2a10, emissiveIntensity: .5 }); } const G = new THREE.Group(), m = new THREE.Mesh(DJ.g, DJ.gm); m.castShadow = true; const b = beamAt(0xffd23a, .3); b.material.opacity = .16; G.add(m, b); return G; }
function djDrop(i, x, z){ const m = djBagMesh(); m.position.set(x, groundY(x, z) + .1, z); m.scale.setScalar(1.35); scene.add(m); DJ.B.push({ i, x, z, m, t: 0 }); for (let k = 0; k < 14; k++) FXN.emit(x, 1, z, RR(-3, 3), RR(2, 6), RR(-3, 3), RR(.8, 1.6), .16, .14, C_BILL, 1, 3, 1.4); sfx('thud', x, z, .8); }
function djTake(i){ const k = DJ.B.findIndex(b => b.i === i); if (k < 0) return; const b = DJ.B[k]; scene.remove(b.m); DJ.B.splice(k, 1); DJ.got++; player.money += DJ_BAG; popText(b.x, 2.6, b.z, `+${won(DJ_BAG)}`, '#ffd23a'); sfx('cash'); updateHUD(true); }
function djEnd(ok, why){
  const c = DJ.c; DJ.on = false; DJ.cd = gameT + 40; if (c && cars.includes(c)){ c.story = c.cashVan = c.duo = false; if (!ok && !c.dead && c.ai) c.ai.fast = 0; } DJ.c = null; if (DJ.bm) DJ.bm.visible = false; for (const b of DJ.B) b.t = Math.max(b.t, ok ? 0 : 99);
  if (ok){ player.money += DJ_WIN; addXp(40); stats.duoJob = (stats.duoJob || 0) + 1; achieve('duojob'); sfx('mission'); showBanner('둘이서 해냈어요', `+${won(DJ_WIN)} · 돈가방은 마저 주워요`, 'win'); updateHUD(true); saveLocal(); } else { showBanner('놓쳤어요', why || '수송차가 달아났어요', ''); sfx('fail'); }
}
// 운전하는 사람 쪽: 수송차를 몰고 돈가방을 떨어뜨린다
function djDrive(dt){
  const c = DJ.c, p = player.car; if (!cars.includes(c)) { duoSay({ q: 'e', v: 0 }); return djEnd(false); } DJ.t += dt; DJ.left = DJ_T - DJ.t; DJ.d = Math.hypot(c.x - p.x, c.z - p.z); DJ.x = c.x; DJ.z = c.z; const q = clamp(c.hp / c.maxHp, 0, 1); DJ.hp = Math.round(q * 100); if (c.ai && c.ai.mode === 'traffic') c.ai.fast = DJ.d < 90 ? 9 : 0; if (q < 1 && !DJ.heat){ DJ.heat = 1; addHeat(2.2, 2); }
  while (DJ.n < Math.min(4, Math.floor((1 - q) * 5.2))){ const i = ++DJ.n, x = c.x - Math.sin(c.yaw) * (c.t.L / 2 + 1.4) + RR(-1, 1), z = c.z - Math.cos(c.yaw) * (c.t.L / 2 + 1.4) + RR(-1, 1); djDrop(i, x, z); duoSay({ q: 'b', i, x: r1(x), z: r1(z) }); }
  if (c.dead || q < .05){ if (!c.dead){ c.ai = null; c.vx *= .3; c.vz *= .3; c.occupants = 0; } for (let k = 0; k < 4; k++){ const i = 10 + k, a = k / 4 * 6.28 + .6, x = c.x + Math.cos(a) * 4.6, z = c.z + Math.sin(a) * 4.6; djDrop(i, x, z); duoSay({ q: 'b', i, x: r1(x), z: r1(z) }); } duoAdd('van', 'R'); duoSay({ q: 'e', v: 1 }); return djEnd(true); }
  DJ.far = DJ.d > 330 ? DJ.far + dt : 0; if (DJ.far > 6 || DJ.left <= 0){ duoSay({ q: 'e', v: 0 }); return djEnd(false, DJ.left <= 0 ? '시간이 다 됐어요' : ''); } if ((DJ.st -= dt) <= 0){ DJ.st = .45; duoSay({ q: 'k', v: [DJ.hp, Math.round(DJ.d), Math.ceil(DJ.left), Math.round(c.x), Math.round(c.z), c.tfi | 0] }); }
}
function djBags(dt){
  const r = duoRole(), c = player.inCar && player.car, P = c || player.pos; for (const b of [...DJ.B]){ b.t += dt; b.m.children[0].rotation.y += dt * 2; b.m.children[0].position.y = .12 + Math.sin(gameT * 4 + b.i) * .1; if (b.t > 24){ scene.remove(b.m); DJ.B.splice(DJ.B.indexOf(b), 1); continue; } if (r === 'R' || player.dead) continue; if (Math.hypot(b.x - P.x, b.z - P.z) < (c ? 2.6 + c.t.W * .5 : 1.8)){ duoSay({ q: 'g', i: b.i }); djTake(b.i); duoAdd('bag', 'D'); } }
}
function duoFrame(dt){
  duoWatch(dt); const r = duoRole(); if (DJ.on){ if (!r || player.dead){ DJ.off += dt; if (DJ.off > 7){ if (DJ.c) duoSay({ q: 'e', v: 0 }); djEnd(false, '둘이 같은 차에 타고 있어야 해요'); } } else { DJ.off = 0; if (DJ.c && r === 'D') djDrive(dt); else if (DJ.c && r === 'R'){ /* 운전대를 넘겼다 */ djEnd(false, '운전하던 사람이 바뀌었어요'); } else if (!DJ.c) DJ.left -= dt; } } if (DJ.on && DJ.left < -4) djEnd(false); if (DJ.B.length) djBags(dt);
  if (DJ.on){ if (!DJ.bm){ DJ.bm = beamAt(0xffd23a, .6); DJ.bm.material.opacity = .12; scene.add(DJ.bm); } const g = DJ.c || (DJ.tfi && SHR.G.get(DJ.tfi)); DJ.bm.visible = !!g; if (g) DJ.bm.position.set(g.x, g.y + g.t.h2 + .6, g.z); }
  if (!DUO.el) duoUI(); const E = DUO.el, on = !!r && (DUO.t > 0 || DJ.on); if (on !== DUO.on){ DUO.on = on; E.classList.toggle('hidden', !on); } if (!on || (DUO.ut = (DUO.ut || 0) - dt) > 0) return; DUO.ut = .08; const [a, j] = E.children; a.classList.toggle('hidden', DUO.t <= 0); j.classList.toggle('hidden', !DJ.on);
  if (DUO.t > 0){ a.children[0].textContent = `×${DUO.m.toFixed(1)}`; a.children[1].textContent = won(duoPay()); a.children[2].textContent = DUO.k ? `${DUO.by === r ? '나' : '친구'}: ${DUO_K[DUO.k][0]}` : ''; a.lastChild.firstChild.style.width = `${clamp(DUO.t / DUO.T, 0, 1) * 100}%`; }
  if (DJ.on){ j.children[0].textContent = `수송차 ${DJ.hp}%`; j.children[1].textContent = `${Math.round(DJ.d)}m · ${Math.max(0, Math.ceil(DJ.left))}초`; j.children[2].textContent = r === 'D' ? '바짝 따라붙고 돈가방을 주워요' : '창밖으로 뒷문을 쏴요'; }
}
function duoUI(){ const E = DUO.el = uiEl('div', 'hidden'); E.id = 'duo'; const a = uiEl('div', 'dc'), b = uiEl('i'); b.append(uiEl('s')); a.append(uiEl('b'), uiEl('strong'), uiEl('span'), b); const j = uiEl('div', 'dj'); j.append(uiEl('b'), uiEl('strong'), uiEl('span')); E.append(a, j); $('hud').append(E); }
// ---------- 소식 주고받기 ----------
const XINch = XIN.ch; XIN.ch = (p, m) => {
  if (m.q === undefined) return XINch(p, m); const fromD = palOn() && p.id === MATE.id, fromR = player.inCar && p.st && p.st.r && p.st.r[0] === NET.id, v = Array.isArray(m.v) ? m.v.map(xNum) : xNum(m.v), i = xNum(m.i) | 0;
  if (fromR){ if (m.q === 'a' && DUO_I[i] && !['van', 'bag'].includes(DUO_I[i])) return duoAdd(DUO_I[i], 'R'); if (m.q === 'j' && djCan()){ notify(`${J(p.name, '이')} 한탕을 제안했어요`, 2.4); return djStart(); } return; }
  if (!fromD) return; if (m.q === 's' && Array.isArray(v)){ const was = DUO.k + DUO.by + DUO.p, k = DUO_I[v[4]] || ''; Object.assign(DUO, { p: clamp(v[0], 0, 99999), m: clamp(v[1] / 100, 1, 5), t: clamp(v[2] / 10, 0, 9), T: clamp(v[3] / 10, 1, 9), k, by: v[5] ? 'R' : 'D' }); if (k && k !== 'fast' && k !== 'hit' && was !== DUO.k + DUO.by + DUO.p) duoPop(k, 0, false); return; }
  if (m.q === 'p'){ if (gameT - DUO.paid < 3) return; DUO.paid = gameT; return duoCash(clamp(v, 0, 6000)); } if (m.q === 'h'){ Object.assign(DJ, { c: null, got: 0, left: DJ_T, hp: 100, d: 0, off: 0, tfi: 0 }); return djHello(); } if (!DJ.on && m.q !== 'b' && m.q !== 'g') return;
  if (m.q === 'k' && Array.isArray(v)){ DJ.hp = clamp(v[0], 0, 100); DJ.d = v[1]; DJ.left = v[2]; DJ.x = v[3]; DJ.z = v[4]; DJ.tfi = v[5]; } else if (m.q === 'b'){ if (DJ.B.length < 10 && !DJ.B.some(b => b.i === i)) djDrop(i, xNum(m.x), xNum(m.z)); } else if (m.q === 'g'){ if (DJ.got < 9) djTake(i); } else if (m.q === 'e') djEnd(!!v);
};
// 옆자리에서 수송차를 맞히면 콤비가 이어진다
const carDamageDU = carDamage; carDamage = function(c, d, src){ if (c.duo && src === 'mate' && d > 0) duoAdd('hit', 'R', Math.min(30, Math.max(4, Math.round(d / 4)))); return carDamageDU(c, d, src); };
const netRadarDU = netRadar; netRadar = function(dot){ netRadarDU(dot); if (DJ.on && DJ.x) dot(DJ.x, DJ.z, '#ffd23a', 6, true); for (const b of DJ.B) dot(b.x, b.z, '#ffd23a', 3.4); };
const updateExtrasDU = updateExtras; updateExtras = function(dt){ updateExtrasDU(dt); if (!AR.on && (NET.on || DJ.on || DUO.on)) guard('둘이서', () => duoFrame(dt)); };
addAct(14, '둘이서 한탕', djCan, djStart);
ACH.push(['duo1', '손발이 척척', '친구와 같은 차에서 콤비 점수 받기'], ['duo2', '찰떡 콤비', '콤비 점수 한 번에 $2,000 넘기'], ['duojob', '둘이서 한탕', '친구와 현금 수송차 멈춰 세우기']);
GUIDE.splice(2, 0, ['친구와 같은 차', '온라인 도시에서 친구 차 옆에 서면 같이 탈 수 있어요. 옆자리에서는 창밖으로 쏘고, 운전과 사격이 이어지면 콤비 점수가 커져요. 동작 단추로 현금 수송차 습격을 시작해요.']);
