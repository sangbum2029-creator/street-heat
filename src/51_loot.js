// =================== 위험과 보상: 훔친 돈은 '미입금', 다른 나라 은행이나 대사관에 넣어야 내 돈 ===================
const LOOT = { amt: 0, from: null, hops: 0, bag: null, tgt: null, t: 0, here: null }, WASH = { n: 0, sum: 0, best: {} };
const nameOf = k => k === 'home' ? '우리나라' : (ABROAD.find(A => A.key === k) || { name: '바다' }).name, won = n => '$' + Math.round(n).toLocaleString();
const lootEl = (() => { const e = uiEl('div', 'disp hidden'); e.id = 'loot'; $('money').after(e); return e; })();
function lootUI(){ const on = LOOT.amt > 0; lootEl.classList.toggle('hidden', !on); if (on) lootEl.replaceChildren(uiEl('small', '', '미입금'), document.createTextNode(won(LOOT.amt))); }
function lootAdd(n, key, why){
  n = Math.round(n); if (n <= 0) return; if (MS.active && !STORY.on){ endMission(); MS.cool = 40; } if (!LOOT.amt){ LOOT.from = key; LOOT.hops = 0; } LOOT.amt += n; LOOT.t = 0; lootUI(); sfx('cash');
  showCenter(`${won(n)} 확보`, `${why}에서 나온 돈이에요. ${J(nameOf(LOOT.from), '을')} 떠나 다른 나라 은행이나 대사관에 넣어야 내 돈이 돼요`, 'win', 4); if (key !== 'home') stampBlack(key, '금고를 털었어요'); saveLocal();
}
// 쓰러지면 30%는 사라지고 30%는 그 자리에 떨어진다. 2분 안에 돌아가면 다시 줍는다
function lootDrop(){
  if (LOOT.amt < 100) return; const p = nowPos(), k = Math.round(LOOT.amt * .3); LOOT.amt -= k * 2; bagAt(p.x, p.z, k, LOOT.from); lootUI();
  setTimeout(() => notify(`돈가방 ${J(won(k), '을')} 떨어뜨렸어요. 2분 안에 돌아가면 되찾을 수 있어요`, 5), 900);
}
function bagAt(x, z, n, key){
  bagClear(); const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(.62, .34, .4), new THREE.MeshStandardMaterial({ color: 0x2a2824, roughness: .8 })), h = new THREE.Mesh(new THREE.BoxGeometry(.3, .08, .06), b.material), s = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 26, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffdf8a, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  b.position.y = .17; h.position.y = .38; s.position.y = 13; g.add(b, h, s); g.position.set(x, groundY(x, z), z); scene.add(g); LOOT.bag = { x, z, n, t: 120, g, key };
}
function bagClear(){ if (LOOT.bag){ scene.remove(LOOT.bag.g); LOOT.bag = null; } }
const washFee = kind => kind === 'night' ? .25 : EVT.on === 'rate' ? 0 : kind === 'embassy' ? .2 : .1, washVal = () => Math.round(LOOT.amt * (1 + Math.min(5, LOOT.hops) * .1) * (dipOf(LOOT.here || 'home') < 0 ? 1.1 : 1));
function washItems(kind){
  if (LOOT.amt <= 0) return []; const here = LOOT.here || 'home', same = here === LOOT.from, v = washVal(), f = washFee(kind);
  if (same) return [{ name: `미입금 ${won(LOOT.amt)}은 여기서 넣을 수 없어요`, desc: `${nameOf(here)}에서 훔친 돈이라 바로 들켜요. 다른 나라로 가져가세요`, act: () => notify('훔친 나라에서는 입금할 수 없어요', 2.5) }];
  return [{ name: `미입금 ${won(LOOT.amt)} 입금하기`, desc: `국경을 ${LOOT.hops}번 넘어 값이 ${LOOT.hops * 10}% 올랐어요${dipOf(here) < 0 ? ' (맞수 나라라서 10% 더)' : ''}. 수수료 ${f * 100}%를 떼고 ${won(v * (1 - f))}을 받아요`, act: () => wash(kind) }];
}
function wash(kind){
  const here = LOOT.here || 'home'; if (LOOT.amt <= 0 || here === LOOT.from) return; const got = Math.round(washVal() * (1 - washFee(kind))), from = LOOT.from;
  player.money += got; WASH.n++; WASH.sum += got; if (got > (WASH.best[from] || 0)) WASH.best[from] = got; LOOT.amt = 0; LOOT.from = null; LOOT.hops = 0; LOOT.tgt = null; lootUI(); updateHUD(true);
  showCenter(`${won(got)} 입금 완료`, `이제 잃어버리지 않는 내 돈이에요. 지금까지 ${won(WASH.sum)}을 옮겼어요`, 'win', 4); sfx('mission'); achieve('wash1'); if (WASH.sum >= 100000) achieve('wash100'); onWash(from, here, got); saveLocal();
}
function onWash(){ }
ACH.push(['wash1', '첫 입금', '훔친 돈을 다른 나라에서 내 돈으로 만들기'], ['wash100', '국제 큰손', '모두 합쳐 $100,000 넘게 옮기기'], ['black4', '밀입국 전문', '밀입국 도장 네 개 모으기'], ['pass16', '도장 열여섯 개', '모든 나라의 입국 도장 모으기']);

// ---------- 여권: 정상 입국은 초록 도장, 밀입국이나 금고 털이는 먹 도장 ----------
const BLACK_STAMP = new Map();
function stampIn(k){ if (k === 'home' || PASS_STAMP.has(k)) return false; PASS_STAMP.add(k); player.money += 100; sfx('stamp'); showBanner('입국 도장', `${nameOf(k)} · 여권에 찍었어요 · +$100`, 'win'); if (PASS_STAMP.size >= ABROAD.length) achieve('pass16'); stampMore(); return true; }
function stampBlack(k, why){ if (!k || k === 'home' || BLACK_STAMP.has(k)) return false; BLACK_STAMP.set(k, why); const A = ABROAD.find(q => q.key === k); if (A) markVisit(A); sfx('stamp'); setTimeout(() => showBanner('밀입국 도장', `${nameOf(k)} · ${why}`, 'dead'), 1200); if (BLACK_STAMP.size >= 4) achieve('black4'); stampMore(); return true; }
function stampMore(){ }
stampPass = function(A){ if (!stampIn(A.key)) notify('이미 도장을 받았어요', 2); };
openPassport = function(){
  const L = uiSheet('passport', '여권', true); L.className = 'ls'; $('shopMoney').textContent = `입국 도장 ${PASS_STAMP.size}개, 밀입국 도장 ${BLACK_STAMP.size}개 (나라 ${ABROAD.length}곳)`;
  L.append(uiEl('p', '', '항공권을 사서 심사를 통과하면 초록 도장, 몰래 넘거나 금고를 털면 먹 도장이 찍혀요. 먹 도장은 위험한 만큼 꾸미기 물건을 열어 줘요.')); const G = uiEl('ul', 'pp');
  for (const A of ABROAD){ const c = uiEl('li'), on = PASS_STAMP.has(A.key), bk = BLACK_STAMP.has(A.key); c.append(uiEl('b', '', A.name)); const s = uiEl('div', 'pps'); s.append(uiEl('i', on ? 'in' : 'no', '입국'), uiEl('i', bk ? 'bk' : 'no', '밀입국')); c.append(s);
    c.append(uiEl('span', '', bk ? BLACK_STAMP.get(A.key) : [VISITED_AB.has(A.key) && '다녀옴', PHOTO_GOT.has(A.key) && '사진', FOOD_GOT.has(A.key) && '음식'].filter(Boolean).join(', ') || '아직 안 가 봤어요')); G.append(c); }
  L.append(G); if (WASH.n) L.append(uiEl('p', 'pp-n', `훔친 돈을 ${WASH.n}번 옮겨 ${won(WASH.sum)}을 내 돈으로 만들었어요. 가장 크게 턴 곳은 ${Object.entries(WASH.best).sort((a, b) => b[1] - a[1]).slice(0, 1).map(([k, v]) => `${nameOf(k)} ${won(v)}`)[0]}이에요.`));
};

// ---------- 다른 나라 은행 앞에도 금고 털기, 우리 도시 은행에는 입금 창구 ----------
function registerVaults(){
  for (const A of ABROAD){ const s = SITES.find(q => q.A === A && (q.fk === 'bank2' || q.ik === 'bank')), t = SITES.find(q => q.A === A && q.ik === 'bank') || s; if (!t) continue; const k = t.ik || t.fk, o = DOOR_OF[k] || [0, 12];
    const b = { name: t.name, x: t.x + (k === 'bank' ? 5 : o[0] + 7), z: t.z + (k === 'bank' ? 8.7 : o[1] + 1.5), cd: 0, key: A.key, bo: k === 'bank' ? 5 : undefined, vd: k === 'bank' ? { x: t.x + 5, z: t.z + 6.6, r: 1.65 } : null }; A.vault = b; BANKS.push(b);
    addInter(b.x, b.z, () => HEIST.on ? '은행 털기 진행 중' : b.cd > gameT ? `${b.name} · 경계 중 (${Math.ceil((b.cd - gameT) / 60)}분)` : `${b.name} 금고 털기${bankTag(b)}`, () => startHeist(b), 0xffd84a); }
  for (const b of BANKS) if (!b.key) addInter(b.dx ?? b.x + 6, b.z, () => LOOT.amt > 0 ? `입금 창구 · 미입금 ${won(LOOT.amt)} 넣기` : `${b.name} 입금 창구`, () => { if (LOOT.amt <= 0) return notify('다른 나라에서 턴 돈을 여기에 넣을 수 있어요', 3); if (W.stars > 0) return notify('경찰이 쫓는 동안에는 받아 주지 않아요. 먼저 따돌리세요', 3); openSvc(b.name, '입금 창구', washItems('bank')); }, 0x5fb58d);
}
// 은행과 대사관 문 가운데 지금 나라에서 가장 가까운 곳
function washSpot(p, key){
  const L = []; for (const s of SITES){ if (s.A.key !== key) continue; const k = s.ik || s.fk; if (k !== 'bank' && k !== 'bank2' && k !== 'embassy') continue; if (W.stars > 0 && k !== 'embassy') continue; const o = DOOR_OF[k]; L.push({ x: s.x + o[0], z: s.z + o[1], n: s.name }); }
  if (key === 'home' && !W.stars) for (const b of BANKS) if (!b.key) L.push({ x: b.x + 6, z: b.z, n: `${b.name} 입금 창구` }); return nearestOf(L, p.x, p.z);
}
const kmTxt = d => d > 1000 ? (d / 1000).toFixed(1) + 'km' : Math.round(d) + 'm';
// 미입금 현금을 들고 있을 때 할 일 한 줄
function lootTask(){
  if (LOOT.amt <= 0) return null; const p = nowPos(), key = LOOT.here || soilKey(p.x, p.z) || LOOT.from; if (LOOT.bag) return { txt: `<b>돈가방</b> ${won(LOOT.bag.n)} 되찾기 · ${kmTxt(Math.hypot(LOOT.bag.x - p.x, LOOT.bag.z - p.z))} · ${Math.ceil(LOOT.bag.t)}초`, x: LOOT.bag.x, z: LOOT.bag.z };
  if (key === LOOT.from){ const a = nearestOf(AIRPORTS.map(q => ({ x: q.tx, z: q.tz, n: q.name })), p.x, p.z); return { txt: `<b>미입금 ${won(LOOT.amt)}</b> ${J(nameOf(key), '을')} 떠나세요 · ${a.n} ${kmTxt(Math.hypot(a.x - p.x, a.z - p.z))}`, x: a.x, z: a.z }; }
  const s = washSpot(p, key); if (!s) return { txt: `<b>미입금 ${won(LOOT.amt)}</b> 경찰을 따돌린 뒤 은행에 넣으세요` }; return { txt: `<b>미입금 ${won(LOOT.amt)}</b> ${s.n}에 넣으세요 · ${kmTxt(Math.hypot(s.x - p.x, s.z - p.z))}`, x: s.x, z: s.z };
}
// 나라가 바뀔 때마다 부른다: 들고 국경을 넘을 때마다 값이 10%씩 오른다
function lootCross(to){ LOOT.here = to; if (LOOT.amt > 0 && to !== LOOT.from && LOOT.last !== to){ LOOT.hops = Math.min(5, LOOT.hops + 1); notify(`${nameOf(to)}까지 가져와서 값이 ${LOOT.hops * 10}% 올랐어요`, 3.5); } LOOT.last = to; }
function lootFrame(dt){
  const p = nowPos(), k = ROOM.cur ? LOOT.here : soilKey(p.x, p.z); if (k && k !== LOOT.here && (player.inCar ? player.car.y < 60 : true)) crossed(LOOT.here, k);
  const B = LOOT.bag; if (B){ B.t -= dt; B.g.rotation.y += dt; if (B.t <= 0){ bagClear(); notify('돈가방이 사라졌어요', 3); } else if (!player.dead && !player.inCar && Math.hypot(B.x - p.x, B.z - p.z) < 1.8){ const n = B.n, k = B.key; bagClear(); if (MS.active && !STORY.on){ endMission(); MS.cool = 40; } if (LOOT.amt <= 0){ LOOT.from = k; LOOT.hops = 0; } LOOT.amt += n; lootUI(); sfx('cash'); showBanner('돈가방을 주웠어요', won(n), 'win'); } }
}
const extrasInitLT = extrasInit;
extrasInit = function(d){ extrasInitLT(d); registerVaults(); if (d){ if (d.loot && d.loot.n > 0){ LOOT.amt = d.loot.n | 0; LOOT.from = d.loot.f || 'home'; LOOT.hops = d.loot.h | 0; } if (Array.isArray(d.blk)) for (const [k, w] of d.blk) BLACK_STAMP.set(k, String(w).slice(0, 40)); if (d.wash) Object.assign(WASH, { n: d.wash.n | 0, sum: d.wash.s | 0, best: d.wash.b || {} }); } const p = player.pos; LOOT.here = LOOT.last = soilKey(p.x, p.z) || 'home'; lootUI(); };
const extraSnapLT = extraSnap;
extraSnap = function(){ return { ...extraSnapLT(), loot: { n: LOOT.amt, f: LOOT.from, h: LOOT.hops }, blk: [...BLACK_STAMP], wash: { n: WASH.n, s: WASH.sum, b: WASH.best } }; };
const updateExtrasLT = updateExtras;
updateExtras = function(dt){ updateExtrasLT(dt); guard('전리품', () => lootFrame(dt)); };
const updateMissionLT = updateMission;
updateMission = function(dt){ updateMissionLT(dt); LOOT.tgt = null; if (HEIST.on || STORY.on || REC.on || MS.active) return; const t = taskNow(); if (!t) return; objText = t.txt; MS.cool = Math.max(MS.cool, 12); if (t.x !== undefined){ LOOT.tgt = { x: t.x, z: t.z }; marker.visible = true; marker.position.set(t.x, groundY(t.x, t.z), t.z); const ar = marker.getObjectByName('arrow'); if (ar){ ar.position.y = 2.8 + Math.sin(performance.now() * .004) * .3; ar.rotation.y += dt * 2; } LOOT.mk = true; } };
function taskNow(){ return lootTask(); }
const gpsTargetLT = gpsTarget;
gpsTarget = function(){ return LOOT.tgt && !(TX.active && TX.tx !== undefined) ? LOOT.tgt : gpsTargetLT(); };
GUIDE.splice(1, 0, ['훔친 돈 옮기기', '은행 금고를 털면 돈이 바로 내 것이 되지 않아요. 미입금 현금으로 들고 있다가 다른 나라 은행(수수료 10%)이나 대사관(20%)에 넣어야 해요. 국경을 한 번 넘을 때마다 값이 10%씩 올라요. 쓰러지면 30%를 잃고 30%는 그 자리에 떨어져요. 잡히면 40%를 빼앗겨요.']);
TIPS.push('훔친 돈은 훔친 나라에서 입금할 수 없어요. 다른 나라 은행이나 대사관으로 가져가세요.', '대사관은 수배 중에도 들어갈 수 있지만 수수료가 두 배예요.');
