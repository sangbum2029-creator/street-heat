// =================== 어제의 나: 크게 달아난 기록을 저장해 두었다가, 다음 날 그 나라의 보스로 다시 만난다 ===================
const LGD = { today: {}, old: {}, net: {}, beat: {}, buf: [], t: 0, B: null, seen: {}, day: '', far: 0, say: 0 }, LG_AI = ['회색 여우', '번개 자매', '왼손잡이 조', '심야 택배단', '파란 우산', '무쇠 할머니', '빨간 장화', '일곱 시의 남자', '사막 고양이', '안개 신사', '종이 가면', '은방울', '고속도로 백작', '물안개 선장', '세 발자국', '북극 토끼', '마지막 손님'];
const LG_GUN = ['smg', 'rifle', 'shotgun', 'magnum', 'rifle', 'smg'], LG_CAR = ['super', 'sports', 'muscle', 'suv', 'super', 'limo'], LG_COL = ['#1c6f6b', '#6a4a9c', '#d08a1e', '#2a4f8a', '#e2ddd0', '#23262b'];
const lgDay = () => LGD.fake || todayKey(), lgLook = r => { const f = r.f && FITS.find(q => q.id === r.f), full = f ? { skin: '#d9a066', sleeve: 'long', hair: '#1b1410', hairStyle: 'short', ...f.o, key: 'fit:' + r.f } : peerOutfit(r.o | 0); let g = GEO_CACHE.get(full.key); if (!g){ g = makeHumanGeo(full); GEO_CACHE.set(full.key, g); } return g; };
// ---------- 기록: 1초에 한 번씩 지난 30초의 길을 적어 둔다 ----------
function lgTrack(dt){ LGD.t -= dt; if (LGD.t > 0) return; LGD.t = 1; if (AR.on || STORY.on || REC.on || ROOM.cur || JAIL.on || player.dead){ LGD.buf.length = 0; return; } const p = nowPos(), c = player.inCar ? player.car : null, L = LGD.buf[LGD.buf.length - 1]; if (L && Math.hypot(L[0] - p.x, L[1] - p.z) > 130) LGD.buf.length = 0; LGD.buf.push([Math.round(p.x), Math.round(p.z)]); if (LGD.buf.length > 30) LGD.buf.shift(); if (c && !c.t.fly && !c.t.boat && !c.t.rail && !c.t.animal) LGD.car = [c.type, c.paint, gameT]; }
function lgSave(st){
  const k = hereKey(); if (st < 3 || LGD.buf.length < 12) return; const run = LGD.buf.reduce((s, p, i, a) => s + (i ? Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0), 0), sc = Math.round(st * 1000 + heatOf(k) * 10 + Math.min(4000, run) + Math.min(5000, LOOT.amt * .1)), was = LGD.today[k]; if (was && was.sc >= sc) return; const c = LGD.car && gameT - LGD.car[2] < 14 ? LGD.car : null;
  LGD.today[k] = { d: lgDay(), n: NET.name, sc, st, lo: Math.round(LOOT.amt), c: c ? c[0] : '', p: c ? c[1] : '', w: WEAPONS[player.cur] && WEAPONS[player.cur].clip && !WEAPONS[player.cur].rocket ? player.cur : 'smg', o: NET.outfit | 0, f: COS.fit || '', q: LGD.buf.filter((_, i) => i % 2 === 0).map(p => p.slice()) };
  if (!was) setTimeout(() => notify(`이번 탈출을 기록했어요. 내일 ${nameOf(k)}에 '어제의 나'가 보스로 나타나요`, 6), 3200); achieve('lg1'); netSend({ t: 'lg', k, r: LGD.today[k] }); saveLocal();
}
function lgRoll(){ const d = lgDay(); if (LGD.day === d) return; LGD.day = d; for (const k of Object.keys(LGD.today)) if (LGD.today[k].d !== d){ LGD.old[k] = LGD.today[k]; delete LGD.today[k]; } for (const k of Object.keys(LGD.beat)) if (LGD.beat[k] !== d) delete LGD.beat[k]; }
// 받은 기록은 모양을 확인한 것만 쓴다
function lgClean(r){ if (!r || typeof r !== 'object' || !Array.isArray(r.q)) return null; const n = (v, a, b) => clamp(Number.isFinite(+v) ? +v : 0, a, b), q = r.q.slice(0, 30).filter(p => Array.isArray(p) && Number.isFinite(+p[0]) && Number.isFinite(+p[1])).map(p => [n(p[0], -3e4, 3e4), n(p[1], -3e4, 3e4)]); return q.length < 5 ? null : { d: String(r.d || '').slice(0, 10), n: nfilter(String(r.n || '플레이어').slice(0, 12)), sc: n(r.sc, 0, 99999) | 0, st: n(r.st, 1, 5) | 0, lo: n(r.lo, 0, 400000) | 0, c: CAR_T[r.c] && !CAR_T[r.c].fly && !CAR_T[r.c].boat && !CAR_T[r.c].rail ? r.c : '', p: /^#[0-9a-f]{6}$/i.test(r.p) ? r.p : '#23262b', w: WEAPONS[r.w] && WEAPONS[r.w].clip && !WEAPONS[r.w].rocket && r.w !== 'cash' && r.w !== 'dart' ? r.w : 'smg', o: n(r.o, 0, 7) | 0, f: FITS.some(f => f.id === r.f) ? r.f : '', q }; }
// 이 나라의 오늘 보스: 내 지난 기록 → 다른 사람의 어제 기록 → 정해진 전설
function legendOf(k){
  lgRoll(); if (k === 'aq') return null; const mine = LGD.old[k], net = LGD.net[k]; if (mine) return { ...mine, mine: true, k }; if (net) return { ...net, k }; const r = mulberry32((lgDay().split('-').reduce((a, v) => a * 37 + +v, 7) + WKEY.indexOf(k) * 101) >>> 0), i = Math.floor(r() * 6);
  return { ai: true, k, n: LG_AI[(WKEY.indexOf(k) + (+lgDay().split('-')[2] || 0) * 5) % LG_AI.length], st: 3 + Math.floor(r() * 3), lo: Math.round(4 + r() * 8) * 1000, c: LG_CAR[Math.floor(r() * 6)], p: LG_COL[i], w: LG_GUN[Math.floor(r() * 6)], o: Math.floor(r() * 7) + 1, f: '', q: null };
}
const lgName = r => r.ai ? r.n : r.mine ? '어제의 나' : `어제의 ${r.n}`, lgAlive = k => LGD.beat[k] !== lgDay();
// 나타나는 곳: 기록이 있으면 그 길의 처음, 없으면 도시의 길 하나
function lgSpot(R){ if (R.q) return { x: R.q[0][0], z: R.q[0][1] }; const G = GRIDS.find(g => R.k === 'home' ? g === CITIES[0] : g.abroad === R.k); if (!G) return null; const h = (G.n || G.N || 6) * 40, r = mulberry32((WKEY.indexOf(R.k) * 7 + lgDay().length + (+lgDay().split('-')[2] || 1) * 13) >>> 0); return { x: G.cx + (r() - .5) * h, z: G.cz + (r() - .5) * h }; }
// ---------- 보스전: 차로 그 길을 달리다가, 차가 멈추면 내려서 싸운다 ----------
const bossEl = uiEl('div', 'hidden'); bossEl.id = 'boss'; bossEl.innerHTML = '<div><b></b><span></span></div><i><u></u></i>'; $('hud').append(bossEl);
const LG_TAUNT = ['그 길은 내가 먼저 갔어요!', '어제가 더 빨랐는데요?', '거울 보는 기분이죠?', '그때 나 좀 멋졌죠?', '오늘은 못 잡아요!', '실력이 줄었네요!'];
function lgStart(R, at){
  const c0 = R.c && CAR_T[R.c]; let B = LGD.B = { R, k: R.k, t: 0, c: null, h: null, out: 0, sh: 1.5, say: 4, max: 520 + R.st * 90, roll: 3, sm: false };
  if (c0){ let yaw = 0, s = null; if (R.q) yaw = Math.atan2(R.q[1][0] - R.q[0][0], R.q[1][1] - R.q[0][1]); else { s = LGD.spot || randomRoadSpot(0, 130, at.x, at.z); LGD.spot = null; if (s){ at = s; yaw = s.yaw; } } const c = B.c = createCar(R.c, at.x, at.z, yaw, { paint: R.p, occupants: 1 }); c.story = true; c.legend = true; c.hp = c.maxHp = Math.max(520, c.maxHp * 2.4); if (R.q) c.ai = { mode: 'ghost', path: R.q, i: 1, dir: 1, v: 0, stuck: 0, rev: 0 }; else if (s){ startAIFromSpot(c, s); c.ai.fast = 999; } c.vF = 10; } else lgOut(at.x, at.z);
  $('boss').querySelector('b').textContent = lgName(R); bossEl.classList.remove('hidden'); showBanner(R.ai ? `전설: ${R.n}` : lgName(R), R.mine ? `어제 별 ${R.st}개로 달아난 바로 그 길이에요. 어제의 나를 이겨 보세요` : `별 ${R.st}개로 달아난 사람이에요. 차를 세우고 붙잡으세요`, 'dead'); sfx('star');
}
// 기록한 점을 차례로 따라간다. 끝에 닿으면 되돌아온다
function ghostAI(c, dt){
  const a = c.ai, P = a.path, t = P[a.i], dx = t[0] - c.x, dz = t[1] - c.z, d = Math.hypot(dx, dz), pv = P[a.i - a.dir] || P[a.i + a.dir] || t; if (d < 7 + Math.abs(c.vF) * .28 || (a.hold = (a.hold || 0) + dt) > 5){ a.hold = 0; a.i += a.dir; if (a.i >= P.length || a.i < 0){ a.dir *= -1; a.i += a.dir * 2; } a.i = clamp(a.i, 0, P.length - 1); return carPhysics(c, dt, .3, 0, false); }
  const want = a.sp || clamp(Math.hypot(t[0] - pv[0], t[1] - pv[1]) / 2 * 1.05, 11, c.t.vmax * .8), [thr, st] = driveToward(c, t[0], t[1], want, dt, !a.bold); carPhysics(c, dt, thr, st, false);
}
function lgOut(x, z){
  const B = LGD.B, R = B.R, q = { x, z }; collideCircle(q, .6); const h = B.h = spawnHuman('gang', q.x, q.z, { route: false }); h.mesh.geometry = lgLook(R); h.weapon = R.w; h.gun.geometry = GUN_GEO[R.w]; h.anim.hold = WEAPONS[R.w].hold === 'rifle' ? 'rifle' : 'pistol'; h.hp = h.maxHp = Math.round(330 + R.st * 60 + heatOf(R.k) * 1.6); h.mission = 'legend'; h.legend = true; h.group.scale.setScalar(1.06); setHostile(h); B.out = gameT; FXN.emit(q.x, 1, q.z, 0, 1, 0, .8, 1, 3, C_WSMOKE, .7, 0, 1);
}
function lgSmoke(p){ for (let i = 0; i < 26; i++){ const a = rand() * 6.28; FXN.emit(p.x, p.y + .8, p.z, Math.cos(a) * RR(1, 5), RR(.4, 2.6), Math.sin(a) * RR(1, 5), RR(1.2, 2.2), 1, RR(3, 5), C_WSMOKE, .8, -.1, 1.6); } noiseHitSafe(.5, 700, 'lowpass', .3); }
function lgEnd(win){
  const B = LGD.B; if (!B) return; LGD.B = null; bossEl.classList.add('hidden'); const R = B.R, h = B.h, c = B.c; if (c){ c.story = false; if (!win && !c.dead) removeCar(c); } if (h && !h.dead && !win) removeHuman(h); if (h) h.mission = null; if (!win) return;
  LGD.beat[R.k] = lgDay(); const n = Math.round((2600 + R.st * 700 + Math.min(9000, R.lo * .3)) * heatMul(R.k) / 10) * 10; player.money += n; stats.legend = (stats.legend || 0) + 1; if (R.mine) stats.mirror = (stats.mirror || 0) + 1; addXp(220); heatUp(R.k, 10); achieve('lg2'); if (R.mine) achieve('lg3'); if (stats.legend >= 5) achieve('lg5'); dailyEvent('legend', 1); newsOut('legend'); momentHot('전설과의 대결');
  showCenter(R.mine ? '어제의 나를 이겼어요' : `${J(lgName(R), '을')} 이겼어요`, `현상금 ${won(n)}을 받았어요. 지금까지 이긴 전설 ${stats.legend}명`, 'win', 5); sfx('mission'); updateHUD(true); saveLocal();
}
function lgFrame(dt){
  lgTrack(dt); const P = player, p = nowPos(), k = hereKey(), B = LGD.B;
  if (!B){ LGD.far -= dt; if (LGD.far > 0) return; LGD.far = 1; lgRoll(); if (AR.on || STORY.on || REC.on || ROOM.cur || JAIL.on || P.dead || LUNA.on || CAB.on || MS.active || HEIST.on || TUT.on || !lgAlive(k)){ LGD.mk = null; return; } const R = legendOf(k), s = R && lgSpot(R); LGD.mk = s ? { ...s, R } : null; if (!s) return;
    if (LGD.seen[k] !== lgDay() && gameT > 40 && W.stars === 0 && !(P.inCar && P.car.t.fly)){ LGD.seen[k] = lgDay(); notify(`${nameOf(k)}의 전설: ${lgName(R)} · 별 ${R.st}개 · 지도에 왕관으로 표시했어요`, 5); } const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < 95 && !(P.inCar && P.car.t.fly && P.car.y > 30)) lgStart(R, s); return; }
  B.t += dt; const h = B.h, c = B.c, q = h ? h.group.position : c, d = Math.hypot(q.x - p.x, q.z - p.z); LGD.mk = { x: q.x, z: q.z, R: B.R };
  if (P.dead || JAIL.on || AR.on || ROOM.cur || d > 420 || B.t > 420){ notify(`${J(lgName(B.R), '이')} 사라졌어요. 다시 찾아가면 또 만나요`, 4); LGD.far = 20; return lgEnd(false); }
  if (h){ if (h.dead) return lgEnd(true); if (!humans.includes(h)) return lgEnd(false); if (!h.hostile) setHostile(h); }
  else { if (!cars.includes(c)) return lgEnd(false); const slow = Math.abs(c.vF) < 2; B.stop = slow && B.t > 9 ? (B.stop || 0) + dt : 0; if (c.dead || c.hp < c.maxHp * .34 || (B.stop > 2.2 && d < 60) || c.flat >= 4){ c.ai = null; c.occupants = 0; c.legend = false; const a = c.yaw - 1.57; if (!c.dead){ c.vx *= .2; c.vz *= .2; } lgOut(c.x + Math.sin(a) * 2.2, c.z + Math.cos(a) * 2.2); showBanner(`${J(lgName(B.R), '이')} 차에서 내렸어요`, '이제 직접 맞붙을 차례예요', 'streak'); }
    else { B.sh -= dt; if (B.sh <= 0 && d < 46 && !SZ.in){ B.sh = RR(.45, .95); const y = c.y + 1.2, to = P.inCar ? P.car : P.pos; if (hasLOS(c.x, y + .3, c.z, p.x, (P.inCar ? P.car.y : P.pos.y) + 1.1, p.z)){ fxTracer(V3(c.x, y, c.z), V3(p.x + RR(-.8, .8), (P.inCar ? P.car.y : P.pos.y) + RR(.7, 1.5), p.z + RR(-.8, .8))); sfx(WEAPONS[B.R.w].snd || 'smg', c.x, c.z, .7); if (rand() < .4) P.inCar ? carDamage(P.car, 15, 'npc') : damagePlayer(7, { x: c.x, z: c.z }); } } } }
  if (h && !h.dead){ // 옆으로 구르고, 반쯤 다치면 연막을 치고 자리를 옮긴다
    B.roll -= dt; if (B.roll <= 0 && d < 34){ B.roll = RR(2.6, 4.4); B.dash = .34; B.da = h.yaw + (rand() < .5 ? 1.57 : -1.57); } if (B.dash > 0){ B.dash -= dt; const g = h.group.position; g.x += Math.sin(B.da) * 9 * dt; g.z += Math.cos(B.da) * 9 * dt; collideCircle(g, .4); landClamp(g, 1); h.anim.crouch = 1; if (rand() < .5) FXN.emit(g.x, g.y + .1, g.z, 0, .4, 0, .5, .3, 1, C_DUST, .5, 0, 1); } else h.anim.crouch = damp(h.anim.crouch || 0, 0, 8, dt);
    if (!B.sm && h.hp < h.maxHp * .5){ B.sm = true; const g = h.group.position; lgSmoke(g); const a = Math.atan2(g.x - p.x, g.z - p.z) + RR(-1.2, 1.2), n = { x: g.x + Math.sin(a) * 12, z: g.z + Math.cos(a) * 12 }; collideCircle(n, .6); landClamp(n, 1); g.x = n.x; g.z = n.z; g.y = groundY(n.x, n.z); lgSmoke(g); h.hp = Math.min(h.maxHp, h.hp + h.maxHp * .12); popText(g.x, g.y + 2.4, g.z, '연막!', '#ffdf8a'); } }
  B.say -= dt; if (B.say <= 0 && d < 55){ B.say = RR(5, 9); popText(q.x, (q.y || 0) + (h ? 2.4 : 2.9), q.z, pick(LG_TAUNT), '#fff8ea'); }
  const v = h ? clamp(h.hp / h.maxHp, 0, 1) : clamp((c.hp - c.maxHp * .34) / (c.maxHp * .66), 0, 1); bossEl.querySelector('u').style.width = v * 100 + '%'; bossEl.querySelector('span').textContent = h ? `${Math.round(d)}m` : `차를 세우세요 · ${Math.round(d)}m`; bossEl.classList.toggle('car', !h);
}
// ---------- 지도, 이름표, 세계의 열기에 표시 ----------
const drawRadarExtrasLG = drawRadarExtras;
drawRadarExtras = function(ctx, toR, R){ drawRadarExtrasLG(ctx, toR, R); const m = LGD.mk; if (!m || AR.on || REC.on || STORY.on) return; let [x, y] = toR(m.x, m.z); const dx = x - R, dy = y - R, d = Math.hypot(dx, dy); if (d > R - 13){ x = R + dx / d * (R - 13); y = R + dy / d * (R - 13); } ctx.fillStyle = '#1c1a17'; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#ffdf8a'; ctx.stroke(); ctx.fillStyle = '#ffdf8a'; ctx.beginPath(); ctx.moveTo(x - 6.5, y + 4.6); ctx.lineTo(x - 7, y - 3.6); ctx.lineTo(x - 3.2, y - .2); ctx.lineTo(x, y - 5.6); ctx.lineTo(x + 3.2, y - .2); ctx.lineTo(x + 7, y - 3.6); ctx.lineTo(x + 6.5, y + 4.6); ctx.closePath(); ctx.fill(); };
NEWS_T.legend = (n, v, k) => `${n}님이 ${k}의 전설을 쓰러뜨렸어요`;
const placeTagsLG = placeTags;
placeTags = function(k, t){ const L = placeTagsLG(k, t); if (lgAlive(k)){ const R = legendOf(k); if (R && !R.ai) L.push(['ok', lgName(R)]); } return L; };
function openLegends(){
  const L = uiSheet('svc', '전설 수배판', true); L.className = 'ls'; $('shopMoney').textContent = `이긴 전설 ${stats.legend || 0}명`; L.append(uiEl('p', '', '별 세 개 이상인 추격을 따돌리면 그 길과 차와 옷이 기록돼요. 다음 날 그 나라에 어제의 내가 보스로 나타나요. 기록이 없는 나라에는 정해진 전설이 돌아다녀요.')); const hk = hereKey();
  const sec = (t, rows) => { if (!rows.length) return; const s = uiEl('section', 'two'); s.append(...rows); L.append(uiEl('h3', '', t), s); }, car = r => r.c && CAR_T[r.c] ? CAR_T[r.c].name : '맨몸';
  sec('오늘 만날 수 있는 전설', WKEY.map(k => [k, legendOf(k)]).filter(q => q[1]).sort((a, b) => (b[0] === hk) - (a[0] === hk) || !!a[1].ai - !!b[1].ai).map(([k, R]) => { const done = !lgAlive(k); return uiRow(`${nameOf(k)} · ${lgName(R)}`, `별 ${R.st}개 · ${car(R)} · ${WEAPONS[R.w].name}`, done ? '이겼어요' : k === hk ? '지도에 표시' : '공항 안내', done, () => { closeUI(); if (k === hk){ const s = lgSpot(R); if (s){ setGps(s); notify(`${J(lgName(R), '이')} 있는 곳을 지도에 표시했어요`, 3); } } else goAirport(k); }); }));
  sec('내일 나타날 내 기록', Object.entries(LGD.today).map(([k, r]) => uiRow(`${nameOf(k)} · 어제의 나`, `별 ${r.st}개 · ${car(r)}${r.lo ? ` · 들고 있던 돈 ${won(r.lo)}` : ''}`, '내일', true)));
}
const phoneAppsLG = phoneApps;
phoneApps = function(){ return [...phoneAppsLG(), ['할 일', '전설 수배판', () => { closeUI(); setTimeout(openLegends, 60); }]]; };
PHONE_SIDE['전설 수배판'] = () => { const R = legendOf(hereKey()); return R ? lgAlive(hereKey()) ? lgName(R) : '이겼어요' : ''; };
// ---------- 이어 붙이기 ----------
const clearWantedLG = clearWanted, crossedLG = crossed, netMsgLG = netMsg;
function lgShare(){ lgRoll(); const b = Object.entries(LGD.old).sort((p, q) => q[1].sc - p[1].sc)[0]; if (b) netSend({ t: 'lo', k: b[0], r: { ...b[1], n: NET.name } }); }
clearWanted = function(silent){ const s = W.stars; clearWantedLG(silent); if (s >= 3 && !silent && started && !player.dead && !AR.on && !STORY.on) lgSave(s); };
crossed = function(a, b){ if (W.stars >= 3 && !player.dead && !JAIL.on && !DIP.vip) lgSave(W.stars); LGD.buf.length = 0; crossedLG(a, b); };
netMsg = function(m){ if (m.t === 'lgs'){ LGD.net = {}; if (m.L && typeof m.L === 'object') for (const k of WKEY){ const r = lgClean(m.L[k]); if (r) LGD.net[k] = r; } return; } if (m.t === 'welcome' && m.md !== 'arena') setTimeout(lgShare, 300); return netMsgLG(m); };
const extrasInitLG = extrasInit;
extrasInit = function(d){ extrasInitLG(d); if (d && d.lg && typeof d.lg === 'object'){ for (const [a, o] of [['t', LGD.today], ['o', LGD.old]]) for (const k of WKEY){ const r = lgClean(d.lg[a] && d.lg[a][k]); if (r) o[k] = r; } if (d.lg.b) for (const k of WKEY) if (typeof d.lg.b[k] === 'string') LGD.beat[k] = d.lg.b[k].slice(0, 10); } lgRoll(); };
const extraSnapLG = extraSnap;
extraSnap = function(){ return { ...extraSnapLG(), lg: { t: LGD.today, o: LGD.old, b: LGD.beat } }; };
const updateExtrasLG = updateExtras;
updateExtras = function(dt){ updateExtrasLG(dt); guard('전설', () => lgFrame(dt)); };
const goHomeLG = goHome;
goHome = function(){ lgEnd(false); goHomeLG(); };
ACH.push(['lg1', '전설의 시작', '별 세 개 이상인 추격을 따돌려 기록 남기기'], ['lg2', '전설 사냥꾼', '한 나라의 전설 이기기'], ['lg3', '어제의 나를 넘다', '어제의 나를 이기기'], ['lg5', '살아 있는 전설', '전설 다섯 명 이기기']);
DAILY_POOL.push({ id: 'legend', n: '한 나라의 전설 이기기', goal: 1, r: 2500 }); MAP_ICON['왕'] = ['#1c1a17', '그 나라의 전설'];
GUIDE.push(['어제의 나', '별 세 개 이상인 추격을 따돌리면 마지막 30초의 길, 차, 옷, 총이 기록돼요. 다음 날 그 나라에 가면 어제의 내가 보스로 그 길을 달리고 있어요. 차를 세우면 내려서 싸우고, 이기면 현상금을 받아요. 온라인에서는 다른 사람의 어제 기록도 만나요.']);
TIPS.push('별 세 개 이상인 추격을 따돌리면, 내일 그 나라에 어제의 내가 보스로 나타나요.');
