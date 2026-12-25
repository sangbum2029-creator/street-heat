// =================== 같은 차에 탄 사람끼리 길도 함께 보기 ===================
// 지나가는 차와 경찰차는 저마다의 화면에서 따로 움직인다. 친구 차에 타 있는 동안만 운전하는 사람 화면의 차를 그대로 보여 주고, 내리면 다시 내 길로 돌아온다
const SHR = { on: false, t: 0, at: 0, n: 0, G: new Map(), H: new Map(), ht: 0 }, shrNet = () => NET.on && NET.md === 'city' && NET.ws instanceof LiveSock;
// 저마다 제자리에 있거나 이야기에 쓰이는 차는 건드리지 않는다
const shrMine = c => c.t.boat || c.t.fly || c.t.plane || c.t.rail || c.t.barr || c.type === 'sleigh', shrKeep = c => c.remote || c.nid || c.everPlayer || c.special || c.story || c.race || c.legend || c.bt || c.held || c.rope || c.towBy || c === MS.car || c === player.car || shrMine(c), r1 = v => Math.round(v * 10) / 10;
function shrSend(dt){
  SHR.t -= dt; const p = player.inCar && player.car; if (SHR.t > 0 || !MATE.mine || !p || !shrNet()) return; SHR.t = .15; const L = [], fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  for (const c of cars){ if (c.remote || c === p || c.held || shrMine(c)) continue; const dx = c.x - p.x, dz = c.z - p.z, d = Math.hypot(dx, dz); if (d < 150 || c.duo) L.push([(c.duo ? -999 : 0) + d - (c.ai && c.ai.mode === 'chase' ? 70 : 0) - clamp((dx * fx + dz * fz) * .35, 0, 30), c]); }
  netSend({ t: 'tf', T: Math.round(performance.now()), L: L.sort((a, b) => a[0] - b[0]).slice(0, 20).map(([, c]) => [c.tfi || (c.tfi = ++SHR.n), CAR_KEYS.indexOf(c.type), c.paint, r1(c.x), r1(c.y), r1(c.z), r2(c.yaw), r1(c.vF), (c.ai || c.occupants > 0 ? 1 : 0) | (c.siren || (c.ai && c.ai.mode === 'chase') ? 2 : 0) | (c.dead ? 4 : 0)]) });
}
function shrGet(m){
  const p = NET.peers.get(m.id); if (!palOn() || m.id !== MATE.id || !p || !Array.isArray(m.L) || !Number.isFinite(m.T)) return; const now = performance.now();
  if (!SHR.on){ SHR.on = true; for (const c of [...cars]) if (!shrKeep(c)) removeCar(c); } SHR.at = now;
  for (const r of m.L.slice(0, 20)){
    if (!Array.isArray(r) || [0, 1, 3, 4, 5, 6, 7, 8].some(i => !Number.isFinite(r[i]))) continue; const [i, k, paint, x, y, z, yaw, v, f] = r, type = CAR_KEYS[k]; if (!type || CAR_T[type].fly || CAR_T[type].rail) continue; let g = SHR.G.get(i); if (g && (g.type !== type || !cars.includes(g))){ removeCar(g); g = null; }
    if (!g){ if (f & 4) continue; g = createCar(type, x, z, yaw, { paint: typeof paint === 'string' ? paint.slice(0, 9) : undefined, occupants: f & 1 }); g.remote = true; g.tf = i; g.ai = null; g.y = y; g.new = true; SHR.G.set(i, g); }
    g.q = { T: m.T, x, y, z, yaw, v }; g.tt = now; g.siren = !!(f & 2); g.occupants = f & 1; if (f & 4 && !g.dead){ g.remote = false; MATE.mute = MATE.safe = true; try { explodeCar(g, 'net'); } finally { MATE.mute = MATE.safe = false; g.remote = true; } }
  }
}
// 친구 차를 그리는 시각에 맞춰 옮긴다. 다음 소식이 올 때까지는 가던 쪽으로 간다
function shrStep(dt){
  const p = palOn() && NET.peers.get(MATE.id), now = performance.now(); if (!p || now - SHR.at > 4000) return shrEnd(); const rt = now - p.off - p.dl, k = 1 - Math.exp(-9 * dt);
  for (const [i, g] of SHR.G){
    if (now - g.tt > 800 || !cars.includes(g)){ removeCar(g); SHR.G.delete(i); continue; } const q = g.q, u = clamp((rt - q.T) / 1000, -.3, .45), sx = Math.sin(q.yaw) * q.v, sz = Math.cos(q.yaw) * q.v, x = q.x + sx * u, z = q.z + sz * u;
    if (g.new || Math.hypot(g.x + sx * dt - x, g.z + sz * dt - z) > 9){ g.new = false; g.x = x; g.y = q.y; g.z = z; g.yaw = q.yaw; } else { g.x += sx * dt; g.z += sz * dt; g.x += (x - g.x) * k; g.z += (z - g.z) * k; g.y += (q.y - g.y) * k; g.yaw += angDiff(g.yaw, q.yaw) * k; }
    g.braking = q.v < g.vF - 1.2; g.vF = damp(g.vF, q.v, 6, dt); g.spin += g.vF * dt / .35; g.vx = Math.sin(g.yaw) * g.vF; g.vz = Math.cos(g.yaw) * g.vF; syncCar(g);
  }
  // 내가 맞힌 차는 운전하는 사람 화면에서 망가진다
  SHR.ht -= dt; if (SHR.H.size && SHR.ht <= 0){ SHR.ht = .1; const [n, v] = SHR.H.entries().next().value; SHR.H.delete(n); netX('ch', { to: MATE.id, n, v: Math.round(v) }); }
}
// 내리면 가까이 달리던 차는 내 길의 차가 되고 나머지는 사라진다
function shrEnd(){
  if (!SHR.on) return; SHR.on = false; SHR.H.clear(); const p = nowPos(); for (const g of SHR.G.values()){
    if (!cars.includes(g)) continue; const G = gridAt(g.x, g.z, 6), d = Math.hypot(g.x - p.x, g.z - p.z), go = g.occupants > 0 && !g.dead; g.remote = false; g.tf = 0; if (d > 170 || g.siren || (go && !G)){ removeCar(g); continue; } if (!go) continue;
    const fx = Math.sin(g.yaw), fz = Math.cos(g.yaw), D = DIRS.map((q, i) => [q[0] * fx + q[1] * fz, i]).sort((a, b) => b[0] - a[0])[0][1], [i, j] = nearestNode(g.x + fx * CELL * .5, g.z + fz * CELL * .5, G); startTrafficAI(g, i, j, D, G); }
  SHR.G.clear();
}
XIN.ch = (p, m) => { if (!player.inCar || !p.st || !p.st.r || p.st.r[0] !== NET.id) return; const c = cars.find(q => q.tfi && q.tfi === m.n && !q.remote && q !== player.car); if (c) carDamage(c, clamp(xNum(m.v), 0, 500), 'mate'); };
const netMsgTF = netMsg, updatePeersTF = updatePeers, updateSpawnerTF = updateSpawner, carDamageTF = carDamage;
netMsg = function(m){ return m.t === 'tf' ? guard('함께 보는 길', () => shrGet(m)) : netMsgTF(m); };
updatePeers = function(dt){ updatePeersTF(dt); guard('함께 보는 길', () => { shrSend(dt); if (SHR.on) shrStep(dt); }); };
// 친구의 길을 보는 동안 내 쪽에서는 새 차를 내보내지 않는다
updateSpawner = function(dt){ if (!SHR.on) return updateSpawnerTF(dt); const f = randomRoadSpot; randomRoadSpot = () => null; try { return updateSpawnerTF(dt); } finally { randomRoadSpot = f; } };
carDamage = function(c, dmg, src){ if (c.tf && SHR.on && dmg > 0 && src === 'player') SHR.H.set(c.tf, (SHR.H.get(c.tf) || 0) + dmg); return carDamageTF(c, dmg, src); };
