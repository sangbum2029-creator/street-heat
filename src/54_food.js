// =================== 식당 음식을 먹으면 1분 동안 총알이 달라진다 ===================
const BUFFS = {
  fire: { n: '화염탄', d: '맞은 자리에 불이 붙어요', c: 0xff7a20 }, stick: { n: '점착탄', d: '들러붙었다가 터져요', c: 0x8fd36a }, rapid: { n: '연사', d: '두 배로 빨리 쏴요', c: 0xffdf8a },
  ice: { n: '얼음탄', d: '맞은 사람이 느려져요', c: 0x8fe3ff }, heavy: { n: '묵직탄', d: '사람도 차도 밀려나요', c: 0xd8a878 },
};
const BF = { k: null, t: 0, shot: false, burn: [], stk: [], last: 0, name: '' };
function foodKind(n){
  if (/구급|비타민|간식|안내서|케이스|꽃|first aid|vitamin|snack|guide|case|bouquet/i.test(n)) return null;
  if (/커피|홍차|음료|주스|라씨|coffee|\btea\b|drink|juice|lassi/i.test(n)) return 'rapid'; if (/라멘|타코|부리토|커리|떡볶이|김치|불고기|사모사|볶음면|보르시|수프|냐마|슈하스코|코샤리|로모|피자|팔라펠|페이조아다|ramen|taco|burrito|curry|tteokbokki|kimchi|bulgogi|samosa|fried noodles|borscht|soup|nyama|churrasco|koshary|lomo|pizza|falafel|feijoada/i.test(n)) return 'fire';
  if (/모찌|탕후루|마카롱|케이크|파이|브리가|바스부사|티라미수|츄러스|크레페|스콘|블리니|mochi|tanghulu|macaron|cake|pie|brigadeiro|basbousa|tiramisu|churro|crepe|scone|blini/i.test(n)) return 'stick'; if (/젤라토|세비체|코코넛|푸딩|과일|생선구이|스시|gelato|ceviche|coconut|pudding|fruit|grilled fish|sushi/i.test(n)) return 'ice';
  return /빵|바게트|버거|핫도그|스테이크|로스트|도시락|비빔밥|돈가스|파스타|만두|딤섬|칩스|비리야니|짜파티|펠메니|소시지|옥수수|bread|baguette|burger|hot dog|steak|roast|lunch box|bibimbap|cutlet|pasta|dumpling|dim sum|chips|biryani|chapati|pelmeni|sausage|corn/i.test(n) ? 'heavy' : null;
}
const buffEl = (() => { const e = uiEl('div', 'hidden'); e.id = 'buff'; $('wbox').after(e); return e; })();
function eat(k, name){ if (!k) return; BF.k = k; BF.t = 60; BF.name = name; const B = BUFFS[k]; setTimeout(() => showBanner(`${B.n} 1분`, `${name} · ${B.d}`, 'win'), 300); sfx('pick'); buffEl.style.setProperty('--c', '#' + B.c.toString(16).padStart(6, '0')); achieve('gour'); if (!BF.got) BF.got = new Set(); BF.got.add(k); if (BF.got.size >= 5) achieve('gour5'); }
ACH.push(['gour', '든든한 한 끼', '음식을 먹고 특수탄 얻기'], ['gour5', '탄창 미식가', '특수탄 다섯 가지를 모두 써 보기']);
const openSvcBF = openSvc;
openSvc = function(title, sub, items){ const food = ROOM.cur && /food|cafe|bakery|store|mall/.test(ROOM.svc || ''); return openSvcBF(title, sub, food ? items.map(it => { const k = it.price && foodKind(it.name); return k ? { ...it, desc: `${it.desc} · ${BUFFS[k].n} 1분 (${BUFFS[k].d})`, act: () => { it.act && it.act(); eat(k, it.name); } } : it; }) : items); };
// ---------- 총알에 효과 싣기 ----------
const playerShootBF = playerShoot;
playerShoot = function(w){ BF.shot = !!BF.k && !w.rocket; BF.burnW = !!w.burn; if (BF.burnW) BF.shot = true; try { playerShootBF(w); } finally { BF.shot = false; } if (BF.k === 'rapid') player.fireT *= .5; };
const startReloadBF = startReload;
startReload = function(){ startReloadBF(); if (BF.k === 'rapid' && player.reloadT > 0) player.reloadT *= .55; };
const fxTracerBF = fxTracer;
fxTracer = function(a, b){ if (!BF.shot) return fxTracerBF(a, b); beam(a, b, BF.burnW ? BUFFS.fire.c : BUFFS[BF.k].c, .028, .09); };
const damageHumanBF = damageHuman;
damageHuman = function(h, dmg, src, dir, head){
  const k = BF.shot && src === 'player' ? (BF.burnW ? 'fire' : BF.k) : null; if (k) BF.shot = false; damageHumanBF(h, k === 'heavy' ? dmg * 1.1 : dmg, src, dir, head); if (!k) return; const p = h.group.position; BF.shot = true;
  if (k === 'fire'){ const b = BF.burn.find(q => q.h === h); if (b) b.t = 3; else if (!h.dead) BF.burn.push({ h, t: 3, d: 0 }); for (let i = 0; i < 6; i++) FXA.emit(p.x + RR(-.3, .3), p.y + RR(.5, 1.5), p.z + RR(-.3, .3), RR(-1, 1), RR(1, 3), RR(-1, 1), RR(.2, .5), .4, .1, C_FIRE, 1, -1, 1); }
  else if (k === 'ice' && !h.dead){ h.slowT = 2.6; for (let i = 0; i < 5; i++) FXN.emit(p.x + RR(-.3, .3), p.y + RR(.5, 1.6), p.z + RR(-.3, .3), RR(-.5, .5), RR(0, 1), RR(-.5, .5), RR(.5, 1), .12, .3, C_GLASS, .9, 1, 1); }
  else if (k === 'heavy' && dir){ if (h.dead) h.fly = h.fly || { x: dir.x * 7, y: 3.4, z: dir.z * 7 }; else { h.vx += dir.x * 9; h.vz += dir.z * 9; p.x += dir.x * .35; p.z += dir.z * .35; } }
  else if (k === 'stick' && gameT - BF.last > .28 && BF.stk.length < 8){ BF.last = gameT; BF.stk.push({ h, t: .8, y: head ? 1.6 : 1.1 }); }
};
const carDamageBF = carDamage;
carDamage = function(c, dmg, src){
  const k = BF.shot && src === 'player' ? (BF.burnW ? 'fire' : BF.k) : null; if (!k) return carDamageBF(c, dmg, src); BF.shot = false; carDamageBF(c, dmg * (k === 'fire' ? 1.7 : 1.1), src); BF.shot = true;
  if (k === 'fire' && !c.dead && c.fireT < 0 && c.hp < c.maxHp * .4) c.fireT = 4; if (k === 'heavy' && !c.dead){ camera.getWorldDirection(_v1); c.vx += _v1.x * 2.6; c.vz += _v1.z * 2.6; } if (k === 'stick' && !c.dead && gameT - BF.last > .28 && BF.stk.length < 8){ BF.last = gameT; BF.stk.push({ c, t: .8 }); }
};
const updateHumanBF = updateHuman;
updateHuman = function(h, dt, i){ if (h.slowT > 0){ h.slowT -= dt; dt *= .38; } return updateHumanBF(h, dt, i); };
const _stkM = (() => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0x8fd36a }), 8); m.count = 0; m.frustumCulled = false; scene.add(m); return m; })(), _stk4 = new THREE.Matrix4();
function buffFrame(dt){
  if (BF.k){ BF.t -= dt; if (BF.t <= 0){ notify(`${BUFFS[BF.k].n} 효과가 끝났어요`, 2.5); BF.k = null; } } buffEl.classList.toggle('hidden', !BF.k); if (BF.k && BF.sec !== Math.ceil(BF.t)){ BF.sec = Math.ceil(BF.t); buffEl.textContent = `${BUFFS[BF.k].n} ${BF.sec}초`; }
  for (let i = BF.burn.length - 1; i >= 0; i--){ const b = BF.burn[i], h = b.h; b.t -= dt; b.d -= dt; if (h.dead || b.t <= 0 || !humans.includes(h)){ BF.burn.splice(i, 1); continue; } const p = h.group.position; if (rand() < .6) FXA.emit(p.x + RR(-.25, .25), p.y + RR(.4, 1.5), p.z + RR(-.25, .25), 0, RR(1, 2.4), 0, RR(.2, .45), .38, .08, C_FIRE, 1, -1, 1); if (b.d <= 0){ b.d = .5; damageHuman(h, 7, 'player', null); } }
  let n = 0; for (let i = BF.stk.length - 1; i >= 0; i--){ const s = BF.stk[i], q = s.c ? { x: s.c.x, y: s.c.y + 1, z: s.c.z } : { x: s.h.group.position.x, y: s.h.group.position.y + s.y, z: s.h.group.position.z }; s.t -= dt;
    if (s.t <= 0){ BF.stk.splice(i, 1); for (let k = 0; k < 12; k++) FXA.emit(q.x, q.y, q.z, RR(-5, 5), RR(-1, 5), RR(-5, 5), RR(.15, .4), .35, .05, C_FIRE, 1, 6, 1); for (let k = 0; k < 4; k++) FXN.emit(q.x, q.y, q.z, RR(-1, 1), RR(.5, 1.5), RR(-1, 1), RR(.5, 1), .5, 1.6, C_SMOKE, .5, -.3, 1); sfx('shotgun', q.x, q.z, .7); if (s.c) carDamage(s.c, 90, 'player'); for (const h of humans) if (!h.dead && Math.hypot(h.group.position.x - q.x, h.group.position.z - q.z) < 2.6) damageHuman(h, 46, 'player', { x: 0, z: 0 }); }
    else if (n < 8){ _stkM.setMatrixAt(n++, _stk4.makeTranslation(q.x, q.y, q.z)); } } _stkM.count = n; if (n) _stkM.instanceMatrix.needsUpdate = true;
}
const updateExtrasBF = updateExtras;
updateExtras = function(dt){ updateExtrasBF(dt); guard('음식', () => buffFrame(dt)); };
GUIDE.splice(2, 0, ['음식과 특수탄', '식당, 카페, 거리 음식 가게에서 먹으면 1분 동안 총알이 바뀌어요. 매운 음식은 화염탄, 쫀득한 디저트는 점착탄, 커피와 음료는 연사, 차가운 음식은 얼음탄, 든든한 한 끼는 묵직탄이에요.']);
