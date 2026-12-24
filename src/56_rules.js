// =================== 밤과 날씨의 규칙, 엄폐물, 안전지대, 탈것 복구 ===================
const SEE = { k: 1, noHeli: false, lit: false, t: 0, txt: '' }, SEE_MUL = [], SAFE = [], SZ = { in: null, t: 0, tell: 0 }, COVERS = [], FIX = { t: 0, on: false, last: null };
// ---------- 시야: 밤에는 가로등 아래만 위험하고, 비와 안개와 모래바람이 가려 준다 ----------
function seeFrame(dt){
  SEE.t -= dt; if (SEE.t > 0) return; SEE.t = .4; const p = nowPos(), n = ENV.nightish; let lit = false; if (n > .3) for (const L of CITY.lamps) if (!L.off && Math.abs(L[0] - p.x) < 9 && Math.abs(L[1] - p.z) < 9){ lit = true; break; } if (player.inCar && Math.abs(player.car.vF) > 2) lit = lit || n > .3;
  const sand = UPW.sand || 0, foul = Math.max(ENV.rain * .3, UPW.fog * .42, sand * .5); SEE.lit = lit; SEE.k = clamp((1 - n * (lit ? 0 : .5)) * (1 - foul) * (player.cover ? .8 : 1), .28, 1); for (const f of SEE_MUL) SEE.k *= f(); SEE.noHeli = ENV.rain > .55 || UPW.fog > .55 || sand > .4;
  SEE.txt = !W.stars ? '' : sand > .4 ? '모래바람이 가려 줘요' : UPW.fog > .5 ? '안개가 가려 줘요' : n > .4 ? (lit ? '불빛 아래라 잘 보여요' : '어두워서 잘 안 보여요') : ENV.rain > .5 ? '비 때문에 덜 보여요' : '';
}
const updateHUDRU = updateHUD;
updateHUD = function(force){ updateHUDRU(force); const c = $('clock'), t = (SZ.in ? '안전지대' : SEE.txt); if (t && !c.textContent.endsWith(t)) c.textContent += ` · ${t}`; };
// ---------- 모래바람 ----------
const setWeatherRU = setWeather, weatherNameRU = weatherName, pickWeatherRU = pickWeather, DUSTY = new Set(['eg', 'mx', 'au', 'ke', 'in']);
setWeather = function(k, announce){ UPW.sanding = k === 'sand'; setWeatherRU(k === 'sand' ? 'clear' : k, announce && k !== 'sand'); if (k === 'sand'){ UPW.kind = 'sand'; ENV.wT = RR(70, 130); if (announce && started) notify('모래바람이 몰려와요. 헬기가 뜨지 못해요', 3.5); } };
weatherName = function(){ return (UPW.sand || 0) > .4 ? '모래바람' : weatherNameRU(); };
pickWeather = function(){ if (DUSTY.has(SKY.key)) return setWeather(UPW.kind !== 'clear' ? 'clear' : rand() < .6 ? 'sand' : 'clear', true); if (SKY.key === 'ru' || SKY.key === 'aq') return setWeather(UPW.kind !== 'clear' ? 'clear' : rand() < .7 ? 'snow' : 'fog', true); return pickWeatherRU(); };
const C_SAND = col(0xd8b47c);
function sandFrame(dt){ UPW.sand = damp(UPW.sand || 0, UPW.sanding ? 1 : 0, .4, dt); if (UPW.sand < .05 || ROOM.cur) return; const c = camera.position; for (let k = 0; k < (LOW ? 1 : 3); k++) if (rand() < UPW.sand * .7){ const a = rand() * 6.28, r = RR(4, 26); FXN.emit(c.x + Math.cos(a) * r - 6, RR(.2, 5) + groundY(c.x, c.z), c.z + Math.sin(a) * r, RR(9, 16), RR(-.4, .8), RR(-2, 2), RR(.9, 1.7), RR(1, 2.4), RR(3, 6), C_SAND, .16, 0, .1); } }
// ---------- 엄폐물: 은행 앞, 국경, 활주로 옆. 가까이 서면 몸을 낮춘다 ----------
function buildCovers(){
  const L = [], dr = [], put = (x, z, r = 0) => { if (!onLand(x, z, 1) || bldNear(x, z, _near).some(B => x > B.x0 - 1.4 && x < B.x1 + 1.4 && z > B.z0 - 1.4 && z < B.z1 + 1.4) || UPI.inter.some(q => Math.hypot(q.x - x, q.z - z) < 2.6)) return; L.push([x, z, r]); };
  for (const b of BANKS){ for (const [u, v, r] of [[-7.5, 4.5, 0], [7.5, 5.5, 0], [-2.6, 9, 0], [12.5, 1.5, 1]]) put(b.x + u, b.z + v, r); dr.push([b.x - 10.5, b.z + 4], [b.x + 10.8, b.z + 7]); }
  for (const b of BORDERS){ if (!b.gate) continue; const at = (u, v) => b.rot ? [b.x + v, b.z + u] : [b.x + u, b.z + v]; for (const s of [-1, 1]){ for (const u of [-12.5, 12.5]) put(...at(u, s * 7), b.rot ? 1 : 0); for (const u of [-6, 6]) put(...at(u, s * 19), b.rot ? 1 : 0); dr.push(at(-14.5, s * 9), at(14.5, s * 12)); } }
  for (const a of AIRPORTS){ for (const [u, v] of [[-18, -9], [-24, 6], [-18, 18]]) put(a.tx + u, a.tz + v, 1); dr.push([a.tx - 20, a.tz + 13], [a.tx - 21.2, a.tz + 13.8]); }
  const g = new GeoBuilder(); gBox(g, 2.6, .5, .62, 0, .25, 0, 0xc9c3b4); gBox(g, 2.6, .66, .36, 0, .78, 0, 0xd6d0c1); for (const s of [-1, 1]) gBox(g, .34, .5, .38, s * .78, .8, 0, 0xb8301a);
  const m = new THREE.InstancedMesh(g.build(), LM_MAT, L.length), q = new THREE.Matrix4(); L.forEach(([x, z, r], i) => { const y = groundY(x, z); q.makeRotationY(r ? Math.PI / 2 : 0); q.setPosition(x, y, z); m.setMatrixAt(i, q); const w = r ? .34 : 1.32, d = r ? 1.32 : .34; XB.push({ x0: x - w, x1: x + w, z0: z - d, z1: z + d, h: y + 1.1 }); COVERS.push({ x, z, w, d }); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
  // 폭발 드럼통을 더 놓는다
  const ok = dr.filter(([x, z]) => onLand(x, z, 1) && !bldNear(x, z, _near).some(B => x > B.x0 - 1 && x < B.x1 + 1 && z > B.z0 - 1 && z < B.z1 + 1)), old = UPP.bMesh, n0 = old.count, nm = new THREE.InstancedMesh(old.geometry, old.material, n0 + ok.length); for (let i = 0; i < n0; i++){ old.getMatrixAt(i, q); nm.setMatrixAt(i, q); } nm.castShadow = true; nm.frustumCulled = false; scene.remove(old); scene.add(nm); UPP.bMesh = nm;
  ok.forEach(([x, z], j) => { const i = n0 + j, B = { x0: x - .45, x1: x + .45, z0: z - .45, z1: z + .45, h: 1.1 }; UPP.barrels.push({ x, z, hp: 30, alive: true, i, B, r: 7.5 }); XB.push(B); nm.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, .7, z)); });
}
function coverFrame(dt){
  const P = player; let near = null; if (!P.inCar && !P.dead && P.onGround && !ROOM.cur) for (const c of COVERS) if (Math.abs(P.pos.x - c.x) < c.w + 1.15 && Math.abs(P.pos.z - c.z) < c.d + 1.15){ near = c; break; }
  const hot = W.stars > 0 || gameT - lastPlayerShotT < 6 || humans.some(h => h.hostile && !h.dead && Math.hypot(h.group.position.x - P.pos.x, h.group.position.z - P.pos.z) < 60); P.cover = !!near && hot && !isAiming() && P.aimHold <= 0 && Math.hypot(P.vx, P.vz) < 2.6; P.anim.crouch = damp(P.anim.crouch || 0, P.cover ? 1 : 0, 9, dt); if (P.cover) hintOnce('cover', '엄폐 중이에요. 조준하거나 쏘면 일어나요');
}
// ---------- 안전지대: 공항, 병원, 식당, 심사대 앞 ----------
function buildSafe(){ for (const a of AIRPORTS) SAFE.push({ x: a.tx - 4, z: a.tz, r: 17, n: a.name }); for (const b of BORDERS) for (const s of [-1, 1]) SAFE.push({ x: b.rot ? b.x + s * 7 : b.x + 3, z: b.rot ? b.z + 3 : b.z + s * 7, r: 5, n: '입국 심사대' }); for (const h of [POI.hosp, POI.hosp2, ...(POI.hospX || [])]) if (h) SAFE.push({ x: h.x, z: h.z, r: 9, n: '병원 앞' }); }
function safeFrame(dt){
  SZ.t -= dt; SZ.tell -= dt; if (SZ.t > 0) return; SZ.t = .3; const p = player.inCar ? player.car : player.pos, was = SZ.in; SZ.in = W.stars > 0 || JAIL.on || CAB.on ? null : ROOM.cur ? { n: ROOM.label, room: true } : SAFE.find(s => Math.hypot(s.x - p.x, s.z - p.z) < s.r) || null;
  if (SZ.in && !was && !SZ.in.room) hintOnce('safe', '안전지대예요. 여기서는 총을 쏠 수도, 맞을 수도 없어요');
}
const weaponTickRU = weaponTick, damagePlayerRU = damagePlayer;
weaponTick = function(dt){ if (SZ.in && !REC.on && inp.fire && !player.inCar){ if (SZ.tell <= 0){ SZ.tell = 3; notify('안전지대에서는 무기를 쓸 수 없어요', 2); } inp.fire = false; } weaponTickRU(dt); };
damagePlayer = function(dmg, from){ if (SZ.in && dmg < 900) return; damagePlayerRU(dmg, from); };
// ---------- 막히거나 빠졌을 때: 탈것 복구, 타던 차 다시 부르기 ----------
const fixEl = (() => { const b = uiEl('button', 'hidden', '탈것 복구'); b.id = 'bFix'; $('hud').append(b); const go = e => { e.preventDefault(); e.stopPropagation(); fixRide(); }; b.addEventListener('pointerdown', go); return b; })();
function fixRide(){
  const P = player, c = P.inCar ? P.car : null; if (!c || c.dead) return callRide(); FIX.t = 0; const s = c.t.boat || c.t.fly ? null : randomRoadSpot(0, 90, c.x, c.z) || randomRoadSpot(0, 260, c.x, c.z); if (s){ c.x = s.x; c.z = s.z; c.yaw = s.yaw; } else { const q = { x: c.x - Math.sin(c.yaw) * 6, z: c.z - Math.cos(c.yaw) * 6 }; landClamp(q, 3); collideCircle(q, 2); if (!c.t.boat){ c.x = q.x; c.z = q.z; } c.yaw += Math.PI; }
  c.vx = c.vz = c.vF = 0; c.roll = c.pitch = 0; c.y = groundY(c.x, c.z); if (c.hr) c.hr.vy = 0; c.hp = Math.max(c.hp, c.maxHp * .4); c.fireT = -1; c._jx = undefined; syncCar(c); camSm = null; cam.yaw = c.yaw; sfx('pick'); notify('길 위로 옮겼어요', 2);
}
function callRide(){
  const P = player; if (P.inCar || P.dead || ROOM.cur) return; if (!FIX.last) return notify('아직 타 본 차가 없어요', 2.5); const cd = phoneCD('ride', 25); if (cd) return notify(`${cd}초 뒤에 다시 부를 수 있어요`, 2); const s = randomRoadSpot(6, 60, P.pos.x, P.pos.z, true) || { x: P.pos.x + 4, z: P.pos.z + 4, yaw: P.yaw }; const c = createCar(FIX.last.t, s.x, s.z, s.yaw, { paint: FIX.last.p }); c.everPlayer = true; notify(`${J(c.t.name, '을')} ${Math.round(Math.hypot(s.x - P.pos.x, s.z - P.pos.z))}m 앞에 세워 뒀어요`, 3); sfx('horn', s.x, s.z);
}
function fixFrame(dt){
  const P = player, c = P.inCar ? P.car : null; if (c && !c.t.fly && !c.t.boat && !c.special) FIX.last = { t: c.type, p: c.paint }; let bad = false; if (c && !c.dead && !c.t.fly){ const mv = moveInput(), wet = !c.t.boat && !c.t.amph && !onLand(c.x, c.z, -2); bad = wet || (Math.abs(mv.y) > .3 && Math.abs(c.vF) < 1.2 && Math.hypot(c.vx, c.vz) < 1.6); if (wet) FIX.t += dt * 2; }
  FIX.t = bad ? FIX.t + dt : Math.max(0, FIX.t - dt * 1.5); const on = FIX.t > 1.8; if (on !== FIX.on){ FIX.on = on; fixEl.classList.toggle('hidden', !on); if (on && !IS_TOUCH) notify('U키를 누르면 차를 길 위로 옮겨요', 3); }
}
addEventListener('keydown', e => { if (e.code === 'KeyU' && !e.repeat && started && !paused && !NET.typing && !uiOpen) fixRide(); });
const phoneAppsRU = phoneApps;
phoneApps = function(){ return [...phoneAppsRU(), ['가기', '타던 차 부르기', () => { closeUI(); setTimeout(() => player.inCar ? fixRide() : callRide(), 60); }]]; };
const extrasInitRU = extrasInit;
extrasInit = function(d){ extrasInitRU(d); buildCovers(); buildSafe(); };
const updateExtrasRU = updateExtras;
updateExtras = function(dt){ updateExtrasRU(dt); guard('시야', () => seeFrame(dt)); guard('모래', () => sandFrame(dt)); guard('엄폐', () => coverFrame(dt)); guard('안전지대', () => safeFrame(dt)); guard('복구', () => fixFrame(dt)); };
GUIDE.push(['밤과 날씨', '밤에는 경찰이 가로등 아래와 달리는 차만 잘 알아봐요. 비, 안개, 모래바람이 불면 헬기가 돌아가고 시야가 좁아져요. 수배 중에 어두운 골목으로 숨어 보세요.'], ['엄폐와 안전지대', '은행 앞, 국경, 공항에 허리 높이 방호벽이 있어요. 옆에 서면 몸을 낮추고, 쏘면 일어나요. 공항, 병원, 식당, 심사대 앞은 수배가 없을 때 안전지대예요.'], ['차가 막히면', '화면에 탈것 복구가 떠요. PC에서는 U키를 눌러도 돼요. 차에서 내린 뒤에는 휴대폰의 타던 차 부르기로 다시 부를 수 있어요.']);
