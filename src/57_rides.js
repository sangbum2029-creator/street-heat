// =================== 거대한 탈것의 쓸모: 전투기는 레이더 아래로, 전함은 해안으로, 우주선은 대륙으로, 낙하산은 차 안으로 ===================
const RD = { key: null, seen: 0, dirty: false, sam: [], samT: 0, chip: '', done: {}, sea: 0 }, RADAR_H = 120;
const rideEl = (() => { const e = uiEl('div', 'hidden'); e.id = 'ride'; $('hud').append(e); return e; })();
const dropEl = (() => { const b = uiEl('button', 'hidden', '내려갈 나라 고르기'); b.id = 'bDrop'; $('hud').append(b); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); openDrop(); }); return b; })();
// ---------- 전투기: 남의 나라 하늘에서 120m 위로 날면 3초 만에 잡히고 유도탄이 온다 ----------
function samFire(c){
  const a = rand() * 6.28, x = c.x + Math.cos(a) * 320, z = c.z + Math.sin(a) * 320, m = new THREE.Mesh(ROCKET_GEO, CAR_MAT); m.scale.setScalar(3); scene.add(m); RD.sam.push({ m, p: V3(x, surfY(x, z) + 2, z), v: V3(0, 60, 0), t: 0 }); sfx('star');
}
function samFrame(dt, c){
  for (let i = RD.sam.length - 1; i >= 0; i--){ const s = RD.sam[i]; s.t += dt; if (c && c.y - surfY(c.x, c.z) > RADAR_H * .75 && s.t > .5){ _v1.set(c.x, c.y + 1.4, c.z).sub(s.p).normalize().multiplyScalar(150); s.v.lerp(_v1, 1 - Math.exp(-1.7 * dt)); } else s.v.y -= dt * 4; s.p.addScaledVector(s.v, dt); s.m.position.copy(s.p); _v2.copy(s.p).add(s.v); s.m.lookAt(_v2);
    FXN.emit(s.p.x, s.p.y, s.p.z, RR(-.4, .4), RR(-.4, .4), RR(-.4, .4), RR(.9, 1.6), .8, 3.4, C_WSMOKE, .6, -.1, 1); const hit = c && s.p.distanceTo(_v1.set(c.x, c.y + 1.4, c.z)) < 11; if (hit || s.t > 9 || s.p.y < surfY(s.p.x, s.p.z)){ fxExplosion(s.p.x, s.p.y, s.p.z); sfx('boom', s.p.x, s.p.z); if (hit) carDamage(c, 380, 'sam'); scene.remove(s.m); RD.sam.splice(i, 1); } }
}
function radarFrame(dt){
  const P = player, c = P.inCar && P.car.type === 'jet' && !P.car.dead ? P.car : null, A = c && abroadAt(c.x, c.z, 0), alt = c ? c.y - surfY(c.x, c.z) : 0; samFrame(dt, c); let chip = '';
  if (A && alt > 6){
    if (RD.key !== A.key){ RD.key = A.key; RD.seen = 0; RD.dirty = false; notify(`${A.name} 하늘이에요. ${RADAR_H}m 아래로 날면 레이더에 안 잡혀요`, 4); }
    if (alt > RADAR_H){ RD.seen += dt; if (RD.seen > 3){ if (!RD.dirty){ RD.dirty = true; addHeat(12, 3); showBanner('레이더에 잡혔어요', '유도탄이 와요. 낮게 내려가면 놓쳐요', 'dead'); } RD.samT -= dt; if (RD.samT <= 0 && RD.sam.length < 2){ RD.samT = 5; samFire(c); } } chip = RD.seen > 3 ? `레이더에 잡힘 · ${Math.round(alt)}m` : `레이더 탐지 중 ${Math.max(0, 3 - RD.seen).toFixed(1)}초 · ${Math.round(alt)}m`; }
    else { RD.seen = Math.max(0, RD.seen - dt * 1.4); chip = `레이더 아래 · ${Math.round(alt)}m`; const g = A.cities[0]; if (!RD.dirty && !RD.done[A.key] && g && Math.hypot(c.x - g.cx, c.z - g.cz) < g.n * 40 + 260){ RD.done[A.key] = 1; P.money += 3000; achieve('radar'); if (!stampBlack(A.key, '전투기로 레이더 아래를 지났어요')) showBanner('들키지 않았어요', `${A.name} 침투 · +$3,000`, 'win'); updateHUD(true); } }
  } else if (!c || !A) RD.key = null;
  // 전함과 배: 남의 나라 해안
  const b = P.inCar && P.car.t.boat && !P.car.dead ? P.car : null; if (b){ let near = null, nd = 1e9; for (const Q of ABROAD){ const L = Q.land, d = Math.hypot(Math.max(L.x0 - b.x, 0, b.x - L.x1), Math.max(L.z0 - b.z, 0, b.z - L.z1)); if (d < nd){ nd = d; near = Q; } } if (nd < 900) chip = `${near.name} 해안까지 ${Math.round(nd)}m`;
    if (nd < 170 && RD.sea !== near.key){ RD.sea = near.key; if (b.type === 'warship'){ achieve('fleet'); P.money += 2000; if (!stampBlack(near.key, '전함으로 해안에 닿았어요')) showBanner('해안에 닿았어요', '전함을 보고 해안 경비대가 물러섰어요 · +$2,000', 'win'); updateHUD(true); } else if (!PASS_STAMP.has(near.key)){ addHeat(5, 2); notify(`${near.name} 해안 경비대에게 들켰어요. 전함이라면 못 막았을 거예요`, 4); stampBlack(near.key, '배로 몰래 들어왔어요'); } } if (nd > 1500) RD.sea = 0; }
  if (!chip && b) chip = seaChip();
  if (chip !== RD.chip){ RD.chip = chip; rideEl.textContent = chip; rideEl.classList.toggle('hidden', !chip); rideEl.classList.toggle('hot', RD.seen > .1); }
}
// ---------- 우주선: 1,000m 위에서 나라를 고르면 그 하늘로 떨어진다 ----------
function openDrop(){
  const c = player.inCar && player.car.t.space ? player.car : null; if (!c || c.y < 900 || uiOpen) return; const L = uiSheet('drop', '내려갈 나라', true); L.append(uiEl('p', '', '고르면 그 나라 하늘 900m에서 곧장 떨어져요. 땅에 닿기 전에 상승 버튼으로 속도를 줄이세요.'));
  for (const ct of ['우리나라', ...CONTS]){ const Q = ct === '우리나라' ? [HOMEC] : ABROAD.filter(A => A.cont === ct); if (!Q.length) continue; const s = uiEl('section'); s.append(uiEl('h3', '', ct)); for (const A of Q) s.append(uiRow(A.name, A.cities[0] ? A.cities[0].name : A.desc, BLACK_STAMP.has(A.key) ? '밀입국 도장' : '', false, () => { closeUI(); dropTo(A); })); L.append(s); }
}
function dropTo(A){
  const c = player.car; if (!c) return; const f = $('fade'), g = A.cities[0] || { cx: A.lm.x, cz: A.lm.z, n: 2 }; f.classList.add('on'); sfx('nitro');
  setTimeout(() => { c.x = g.cx + g.n * 40 + 130; c.z = g.cz + 60; c.y = 900; c.vx = c.vz = c.vF = 0; if (c.hr) c.hr.vy = -70; syncCar(c); camSm = null; RD.drop = A.key; updateChunks(true); radarRefresh(true); setTimeout(() => f.classList.remove('on'), 300); showBanner('수직 강하', `${A.name} 하늘에서 떨어지고 있어요`, 'streak'); }, 450);
}
function dropFrame(){
  const P = player, c = P.inCar && P.car.t.space && !P.car.dead ? P.car : null, on = !!c && c.y > 1000; dropEl.classList.toggle('hidden', !on); if (on && !IS_TOUCH) hintOnce('drop', 'J키를 누르면 내려갈 나라를 고를 수 있어요');
  if (RD.drop && c && c.hr){ const alt = c.y - surfY(c.x, c.z), up = keys.Space || inp.nitro; if (!up) c.hr.vy = Math.min(c.hr.vy, alt > 150 ? -85 : alt > 40 ? -40 : -9); if (alt > 150) shake = Math.max(shake, .1); }
  if (RD.drop && c && c.y - surfY(c.x, c.z) < 4){ const k = RD.drop; RD.drop = null; achieve('drop'); if (k !== 'home' && !stampBlack(k, '우주에서 떨어져 내려왔어요')) showBanner('착륙 성공', `${nameOf(k)}에 도착했어요`, 'win'); }
}
addEventListener('keydown', e => { if (e.code === 'KeyJ' && !e.repeat && started && !paused && !NET.typing && !uiOpen) openDrop(); });
// ---------- 낙하산: 땅에 닿기 전에 가까운 차나 탱크로 바로 탄다 ----------
const updateSkydiveRD = updateSkydive;
updateSkydive = function(dt){
  const press = inp.carPress; updateSkydiveRD(dt); if (!CHUTE.on || !CHUTE.open || player.dead) return; const p = player.pos, alt = p.y - skyFloor(p.x, p.z, p.y); if (alt > 34) return; let best = null, bd = 34;
  for (const c of cars){ if (c.dead || c.remote || c.t.boat || c.t.plane) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd){ bd = d; best = c; } } if (!best) return;
  hintNow(`${IS_TOUCH ? '' : '<kbd>F</kbd> '}${best.t.name}에 바로 타기`); tb.car.classList.add('lit'); player.vx *= 1 - dt * 2.4; player.vz *= 1 - dt * 2.4; const k = (bd > 1 ? 1 / bd : 0) * dt * 11; p.x += (best.x - p.x) * k; p.z += (best.z - p.z) * k;
  if ((press && alt < 14) || (alt < 3.2 && bd < 3.4)){ const own = !best.ai && !best.occupants; endChute(); player.vy = 0; if (!own) onEvent('steal'); if (best.rider) best.rider.group.visible = false; enterVehicle(best); cam.yaw = best.yaw; camSm = null; shake = Math.max(shake, .3); sfx('crash', best.x, best.z, .5); showBanner('하늘에서 바로 탑승', best.t.name, 'streak'); achieve('skyin'); hud.hint.innerHTML = ''; }
};
ACH.push(['skyin', '낙하산 환승', '낙하산에서 차로 바로 갈아타기']);
// 바다 위에서는 가까운 나라의 앞바다로 부른다
const regionAtRD = regionAt;
regionAt = function(x, z){
  if (ROOM.cur || soilKey(x, z) || onLand(x, z, 0) || gridAt(x, z, 60)) return regionAtRD(x, z); let near = null, nd = 1500; for (const A of ABROAD){ const L = A.land, d = Math.hypot(Math.max(L.x0 - x, 0, x - L.x1), Math.max(L.z0 - z, 0, z - L.z1)); if (d < nd){ nd = d; near = A; } }
  return near ? [`${near.name} 앞바다`, '배와 비행기만 다녀요'] : ['넓은 바다', '사방이 물이에요'];
};
const updateExtrasRD = updateExtras;
updateExtras = function(dt){ updateExtrasRD(dt); guard('레이더', () => radarFrame(dt)); guard('강하', dropFrame); };
GUIDE.push(['큰 탈것의 쓸모', '전투기로 120m 아래를 날면 레이더에 안 잡히고 다른 나라에 들어갈 수 있어요. 전함은 해안 경비대가 못 막아요. 우주선은 1,000m 위에서 내려갈 나라를 골라 곧장 떨어져요. 셋 다 밀입국 도장이 찍혀요. 비행기에서 뛰어내리면 땅의 차나 탱크로 바로 갈아탈 수 있어요.']);
