// =================== 보이는 만큼만 그리기: 먼 사람은 간단한 몸, 나라만 한 덩어리는 칸으로 나눠 가까운 칸만 ===================
// ---------- 사람 ----------
const loHalf = g => { // 공 모양은 줄을 솎아 낸다
  const P = g.parameters, w = P && P.widthSegments, h = P && P.heightSegments; if (g.type !== 'SphereGeometry' || !w || w < 8) return g; const W = Math.max(5, Math.round(w / 2.3)), Hh = Math.max(3, Math.round(h / 2.2)), A = g.attributes, o = new THREE.BufferGeometry(), p = [], n = [], u = [], x = [];
  for (let j = 0; j <= Hh; j++) for (let i = 0; i <= W; i++){ const k = Math.round(j * h / Hh) * (w + 1) + Math.round(i * w / W); p.push(A.position.getX(k), A.position.getY(k), A.position.getZ(k)); n.push(A.normal.getX(k), A.normal.getY(k), A.normal.getZ(k)); u.push(A.uv.getX(k), A.uv.getY(k)); }
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++){ const a = j * (W + 1) + i, b = a + 1, c = a + W + 1, d = c + 1; x.push(b, a, d, a, c, d); } o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); o.setIndex(x); return o;
};
const sbGeo = SkinB.prototype.geo, sbTube = SkinB.prototype.tube; ;
SkinB.prototype.geo = function(g, m, c, b, f){ if (MANL.low){ if (!g.boundingSphere) g.computeBoundingSphere(); const e = m.elements, s = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])); if (g.boundingSphere.radius * s < .031) return; g = loHalf(g); } return sbGeo.call(this, g, m, c, b, f); };
SkinB.prototype.tube = function(r, seg, ...a){ return sbTube.call(this, r, MANL.low ? Math.max(6, Math.round(seg * .46)) : seg, ...a); };
const makeHumanGeoLD = makeHumanGeo;
makeHumanGeo = function(o){ const g = makeHumanGeoLD(o); if (!MANL.low) g.userData.o = o; return g; };
const manHi = m => m.geometry.userData.hi || m.geometry, manLo = g => { const o = g.userData.o; if (!o) return g; if (!g.userData.lo){ MANL.low = true; try { g.userData.lo = makeHumanGeo(o); g.userData.lo.userData.hi = g; } finally { MANL.low = false; } } return g.userData.lo; };
const _ls = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.6), LOD = { t: 0, n: 0, made: 0 };
function manLod(h, p, k){
  const m = h && h.mesh; if (!m || !m.geometry) return; if (!m.boundingSphere) m.boundingSphere = _ls; m.frustumCulled = true; const q = h.group.position, d = Math.hypot(q.x - p.x, q.y + 1 - p.y, q.z - p.z) * k, hi = manHi(m), far = d > (LOW ? 11 : 18); if (far && !hi.userData.lo && hi.userData.o){ if (LOD.made > 0) return; LOD.made++; } const g = far ? manLo(hi) : hi; if (m.geometry !== g) m.geometry = g; m.castShadow = d < (LOW ? 26 : 46); if (h.gun) h.gun.castShadow = d < 24;
}
function peopleLod(){ const p = camera.position, k = Math.tan(camera.fov * Math.PI / 360) / .65; LOD.made = 0; if (HO.m && HO.m.group && HO.m.group.visible){ manLod(HO.m, p, k); HO.m.mesh.castShadow = false; } if (player.mesh){ if (!started) manLod(player, p, k); else if (player.mesh.geometry !== manHi(player.mesh)){ player.mesh.geometry = manHi(player.mesh); player.mesh.castShadow = true; } } for (const h of humans) if (h.group.visible) manLod(h, p, k); for (const q of NET.peers.values()) if (q.h) manLod(q.h, p, k); for (const c of cars) if (c.rider && c.rider.group && c.rider.group.visible){ const m = c.rider.mesh; if (m && !m.boundingSphere){ m.boundingSphere = _ls; m.frustumCulled = true; } } }
// ---------- 행인의 몸은 몇십 벌만 만들어 돌려 입힌다 ----------
// 한 벌이 0.4MB라서 지나가는 사람마다 새로 만들면 오래 놀수록 무거워진다. 여덟 번에 한 번만 새 옷을 만들고, 아무도 안 입은 헌 옷을 버린다
const FOLK = { c: [], w: [], n: 0 }, randomOutfitLD = randomOutfit;
const folkDrop = key => { const g = GEO_CACHE.get(key); if (!g) return true; let used = false; scene.traverse(o => { if (!used && o.isSkinnedMesh && manHi(o) === g) used = true; }); if (used) return false; GEO_CACHE.delete(key); if (g.userData.lo) g.userData.lo.dispose(); g.dispose(); return true; };
randomOutfit = function(kind){
  if (kind !== 'civ' || LOOK_NEXT36.k) return randomOutfitLD(kind); const B = FOLK[coldNow() ? 'c' : 'w'], N = LOW ? 20 : 40; if (B.length >= N && ++FOLK.n % 8) return { ...B[Math.floor(rand() * B.length)] };
  if (B.length >= N){ let i = 0; while (i < 6 && !folkDrop(B[i].key)) i++; if (i === 6) return { ...B[Math.floor(rand() * B.length)] }; B.splice(i, 1); } const o = randomOutfitLD('civ'); B.push({ ...o }); return o;
};
// ---------- 나라만 한 덩어리 ----------
const WS = { L: null, t: 0, x: 1e9, z: 1e9, on: 0 }, WS_S = 260, WS_T = 700;
function wsList(){ WS.L = []; for (const o of scene.children){ if (!o.isMesh || o.isInstancedMesh || o.children.length || Array.isArray(o.material)) continue; const g = o.geometry, b = g._gb, s = g.boundingSphere; if (!b || !gbLazy(g) || !s || s.radius < 420 || b.qn < 500 || o.position.lengthSq() > .01) continue; WS.L.push({ o, x: s.center.x, z: s.center.z, r: s.radius, C: null, hid: false }); } }
// 재료 하나하나를 어느 칸에 놓을지 나눈다. 높은 것은 멀리서도 보여야 하므로 따로 둔다
function wsSplit(W){
  const b = W.o.geometry._gb, C = new Map(); if (!b || !b.qk || !b.qm || b.count) return void (W.fix = true); W.C = []; const q = b.qm, keep = new GeoBuilder(); for (let k = 0, o = 0; k < b.qk; k++, o += 18){ const g = b.qg[k]; if (!g.boundingBox) g.computeBoundingBox(); const { min: m, max: M } = g.boundingBox, X = (m.x + M.x) / 2, Y = (m.y + M.y) / 2, Z = (m.z + M.z) / 2, u = (M.x - m.x) / 2, v = (M.y - m.y) / 2, w = (M.z - m.z) / 2;
    const cx = q[o] * X + q[o + 3] * Y + q[o + 6] * Z + q[o + 9], cy = q[o + 1] * X + q[o + 4] * Y + q[o + 7] * Z + q[o + 10], cz = q[o + 2] * X + q[o + 5] * Y + q[o + 8] * Z + q[o + 11], ex = Math.abs(q[o]) * u + Math.abs(q[o + 3]) * v + Math.abs(q[o + 6]) * w, ey = Math.abs(q[o + 1]) * u + Math.abs(q[o + 4]) * v + Math.abs(q[o + 7]) * w, ez = Math.abs(q[o + 2]) * u + Math.abs(q[o + 5]) * v + Math.abs(q[o + 8]) * w;
    let t = keep; if (ex < 160 && ez < 160){ const tall = cy + ey > 15, S = tall ? WS_T : WS_S, id = (tall ? 'T' : '') + Math.floor(cx / S) + ',' + Math.floor(cz / S); t = C.get(id); if (!t){ t = new GeoBuilder(); t.tall = tall; C.set(id, t); } } t.take(b, k); }
  if (keep.qk) W.o.geometry = keep.build(); else { W.o.geometry = WS_E; W.o.layers.mask = 0; } for (const t of C.values()){ t.hot = b.hot; const s = t.sphere(); W.C.push({ b: t, m: null, x: s.center.x, y: s.center.y, z: s.center.z, r: s.radius, tall: t.tall, on: false }); }
}
const WS_E = new THREE.BufferGeometry(); WS_E.setAttribute('position', new THREE.Float32BufferAttribute([], 3)); WS_E.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0);
function wsFrame(dt){
  const p = camera.position; WS.t -= dt; if (WS.t > 0 && Math.abs(p.x - WS.x) + Math.abs(p.z - WS.z) < 50) return; if (!WS.L) wsList(); WS.t = .4; WS.x = p.x; WS.z = p.z; const f = scene.fog ? scene.fog.far : 450, near = f + 70, tall = Math.min(1500, f * 3 + 300), up = Math.max(0, p.y - 60); let on = 0;
  for (const W of WS.L){ const D = Math.hypot(W.x - p.x, W.z - p.z) - W.r; if (D > tall + 200){ if (!W.hid){ W.hid = true; if (!W.C) W.o.layers.mask = 2; else for (const c of W.C) if (c.on){ c.on = false; W.o.remove(c.m); } } continue; } if (W.hid){ W.hid = false; if (!W.C) W.o.layers.mask = 1; } if (W.fix) continue; if (!W.C){ wsSplit(W); if (!W.C) continue; }
    for (const c of W.C){ const d = Math.hypot(c.x - p.x, c.z - p.z) - c.r, v = d < (c.tall ? tall : near + up * .6) + (c.on ? 25 : 0); if (v !== c.on){ c.on = v; if (v){ if (!c.m){ const o = W.o, m = c.m = new THREE.Mesh(c.b.build(), o.material); m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; m.matrixAutoUpdate = false; c.b = null; if (d > 30) AHEAD.push(m.geometry); } if (c.m.material !== W.o.material) c.m.material = W.o.material; W.o.add(c.m); } else W.o.remove(c.m); } if (c.on) on++; } }
  WS.on = on;
  // 먼 대전장은 숨긴다
  if (AR.M && AR.M.grp) AR.M.grp.visible = AR.on || Math.hypot(AR.M.x - p.x, AR.M.z - p.z) < f + 160;
}
const updateFXLD = updateFX;
updateFX = function(dt){ updateFXLD(dt); if (!player) return; if (--LOD.t <= 0){ LOD.t = 7; peopleLod(); } guard('칸 나누기', () => wsFrame(dt)); };
const extrasInitLD = extrasInit;
extrasInit = function(d){ extrasInitLD(d); if (HO.m){ HO.m.mesh.castShadow = false; } };
// ---------- 미리 데우기: 그림 계산식(셰이더)을 첫 화면에서 조금씩 준비해, 새 나라에 가도 멈칫하지 않게 한다 ----------
renderer.debug.checkShaderErrors = TEST;
const WARM = { q: null, i: 0, done: false, t: 0 };
function warmList(){
  const S = new Map(), cost = o => { const g = o.geometry; return !g ? 1e9 : gbLazy(g) ? 1e4 + (g._gb ? g._gb.qn : 0) : 0; }; scene.traverse(o => { if (!o.material || !(o.isMesh || o.isPoints || o.isSprite || o.isLine)) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]){ const a = o.geometry && !gbLazy(o.geometry) && o.geometry.attributes.color, k = [m.type, m.map ? m.map.colorSpace + (m.map.channel || 0) : 0, !!m.normalMap, !!m.roughnessMap, !!m.metalnessMap, !!m.emissiveMap, !!m.alphaMap, !!m.envMap, m.vertexColors, m.fog, m.side, m.flatShading, m.alphaTest > 0, m.transparent, m.toneMapped, m.isShaderMaterial ? m.uuid : m.customProgramCacheKey()].join() + (o.isInstancedMesh ? 'i' + (o.instanceColor ? 1 : 0) : o.isSkinnedMesh ? 's' : '') + (a ? a.itemSize : ''), p = S.get(k); if (!p || cost(o) < cost(p)) S.set(k, o); } }); WARM.q = [...S.values()].filter(o => cost(o) < 6e4); WARM.i = 0;
}
function warmStep(ms){
  if (WARM.done) return; if (!WARM.q) warmList(); const t = performance.now(), rt = renderer.getRenderTarget(); if (ppActive()){ ppSize(); renderer.setRenderTarget(PP.rt); } try { do { const o = WARM.q[WARM.i++]; if (o && o.material) renderer.compile(o, camera, scene); } while (WARM.i < WARM.q.length && performance.now() - t < ms); } catch (e){ WARM.i = 1e9; } renderer.setRenderTarget(rt); if (WARM.i >= WARM.q.length){ WARM.done = true; WARM.q = null; }
}
const renderWM = render;
render = function(){ renderWM(); if (!TEST && !WARM.done && player && ++WARM.t > 20 && WARM.t % (started ? 12 : 3) === 0) warmStep(0); };
