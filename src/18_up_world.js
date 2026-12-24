// =================== 업그레이드: 날씨·계절·랜드마크·풍경 ===================
const LH_R = 270;   // 등대 불빛이 닿는 거리
const UPW = { kind: 'clear', snow: 0, snowing: false, fog: 0, fogging: false, storm: false, spin: [], blinkers: null, blinkPos: [], boats: [], gulls: null, plane: null, planeT: 20, region: '', regionT: 0, cows: null, cowData: [], star: null, starT: 8, snowMats: null, fountain: null, xmas: [] };
const UPMAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), C_WATER = col(0xcfeeff);
const NIGHT_MATS = [];   // 밤에 밝아지는 재질 [재질, 최대 밝기]
function nightMat(color, k = 1){ const m = new THREE.MeshBasicMaterial({ color, fog: true }); NIGHT_MATS.push([m, new THREE.Color(color), k]); return m; }
// ---------- 1~4) 눈·안개·날씨 순환 ----------
let snowMesh = null;
function buildSnow(){
  const n = LOW ? 1200 : 2400, pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++){ pos[i * 3] = RR(-40, 40); pos[i * 3 + 1] = RR(0, 30); pos[i * 3 + 2] = RR(-40, 40); seed[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uC: { value: V3() }, uI: { value: 0 }, uS: { value: 60 } },
    vertexShader: `uniform float uT, uI, uS; uniform vec3 uC; attribute float seed; varying float vA;
      void main(){ vec3 p = position; p.y = mod(p.y - uT * (1.1 + seed * .9), 30.0); p.x += sin(uT * .7 + seed * 40.) * 1.3; p.z += cos(uT * .6 + seed * 30.) * 1.3;
        p.x = mod(p.x - uC.x + 40., 80.) - 40. + uC.x; p.z = mod(p.z - uC.z + 40., 80.) - 40. + uC.z; p.y += uC.y - 9.;
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float z = max(-mv.z, .1); gl_PointSize = min(uS * (.6 + seed * .7) / z, uS * .15); vA = step(seed, uI) * smoothstep(.8, 3., z); }`,
    fragmentShader: `varying float vA; void main(){ vec2 d = gl_PointCoord - .5; float r = dot(d, d); if (r > .25 || vA < .02) discard; gl_FragColor = vec4(1., 1., 1., (1. - r * 4.) * .9 * vA); }` });
  snowMesh = new THREE.Points(g, m); snowMesh.frustumCulled = false; snowMesh.visible = false; scene.add(snowMesh);
}
function setWeather(k, announce){
  UPW.kind = k; ENV.raining = k === 'rain' || k === 'storm'; UPW.snowing = k === 'snow'; UPW.fogging = k === 'fog' || k === 'snow'; UPW.storm = k === 'storm';
  ENV.wT = k === 'clear' ? RR(150, 280) : RR(100, 210);
  if (announce && started) notify({ rain: '비가 내리기 시작했어요', snow: '눈이 내리기 시작했어요', fog: '짙은 안개가 꼈어요', storm: '천둥번개가 쳐요', clear: '날씨가 갰어요' }[k], 3);
}
function pickWeather(){ const r = rand(); setWeather(UPW.kind !== 'clear' ? 'clear' : r < .3 ? 'rain' : r < .55 ? 'snow' : r < .72 ? 'fog' : r < .84 ? 'storm' : 'clear', true); }
function weatherName(){ return UPW.snow > .4 && UPW.snowing ? '눈' : UPW.storm && ENV.rain > .5 ? '뇌우' : ENV.rain > .5 ? '비' : UPW.fog > .5 ? '안개' : null; }
function collectSnowMats(){
  const asph = [], grass = [], walk = [];
  scene.traverse(o => { if (!o.isMesh || !o.material || !o.material.map) return; const m = o.material, im = m.map.image;
    if (m.map === TEX.grass || (CITY.mainland && m === CITY.mainland.material)) grass.push(m); else if (m.map === TEX.walk || m.userData.walk) walk.push(m);
    else if (o === CITY.ground || o.userData.asphalt) asph.push(m); });
  UPW.snowMats = { asph: [...new Set(asph)], grass: [...new Set(grass)], walk: [...new Set(walk)] };
}
function applySnowLook(s){
  if (!UPW.snowMats) return; const light = .25 + .75 * (ENV.day + ENV.dusk * .6), wet = clamp(ENV.rain * 1.3, 0, 1) * (1 - s);
  for (const m of UPW.snowMats.asph){ m.color.setScalar((1 + s * 1.7) * (1 - wet * .3)); m.roughness = lerp(.95, .22, wet); m.envMapIntensity = .72 + wet * 1.0; }
  for (const m of UPW.snowMats.walk){ m.roughness = lerp(.9, .45, wet); }
  for (const m of [...UPW.snowMats.grass, ...UPW.snowMats.walk]){ m.color.setScalar(1 + s * .35); if (!m.emissive) continue; m.emissive.setScalar(s * .74 * light); }
}
// ---------- 장식·랜드마크 공용 ----------
function addGeo(g, mat = UPMAT, shadow = true){ const m = new THREE.Mesh(g.build(), mat); m.castShadow = shadow; m.receiveShadow = true; scene.add(m); return m; }
function xmasTree(x, z, s){
  const g = new GeoBuilder(); g.add(cylG(.35 * s, .45 * s, 1.6 * s, 8), M4(x, .8 * s, z), col(0x5a3d28));
  for (const [y, r, h] of [[2.6, 3.2, 3.4], [4.6, 2.5, 3.0], [6.4, 1.8, 2.6], [7.9, 1.1, 2.0]]) g.add(coneG(r * s, h * s, 10), M4(x, y * s, z), col(0x1f5e34));
  addGeo(g); XB.push({ x0: x - 1.5 * s, x1: x + 1.5 * s, z0: z - 1.5 * s, z1: z + 1.5 * s, h: 9 * s });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(.6 * s, 0), nightMat(0xffd84a, 1.6)); star.position.set(x, 9.2 * s, z); scene.add(star); UPW.spin.push({ o: star, s: 1.2, ax: 'y' });
  const pts = []; for (let k = 0; k < 46; k++){ const t = k / 46, y = (1.8 + t * 6.2) * s, r = (3.1 - t * 2.4) * s, a = k * 2.4; pts.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r]); }
  const lights = new THREE.InstancedMesh(new THREE.SphereGeometry(.13 * s, 6, 4), new THREE.MeshBasicMaterial(), pts.length);
  pts.forEach((p, i) => { lights.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p[0], p[1], p[2])); lights.setColorAt(i, col([0xff3b3b, 0xffd84a, 0x4dd2ff, 0x7cff7a][i % 4])); }); scene.add(lights);
  UPW.xmas.push(lights);
}
function snowman(g, x, z, r = 0){
  const W = col(0xf6f8fb); g.add(sphG(.75, 10, 8), M4(x, .7, z), W); g.add(sphG(.52, 10, 8), M4(x, 1.72, z), W); g.add(sphG(.36, 10, 8), M4(x, 2.42, z), W);
  const fx = Math.sin(r), fz = Math.cos(r); g.add(coneG(.07, .4, 6), M4(x + fx * .48, 2.42, z + fz * .48, Math.PI / 2, 0, -r), col(0xff7a1a));
  g.add(cylG(.3, .3, .36, 10), M4(x, 2.86, z), col(0x1d1d22)); g.add(cylG(.44, .44, .04, 12), M4(x, 2.69, z), col(0x1d1d22));
  g.add(new THREE.TorusGeometry(.4, .07, 6, 14), M4(x, 2.12, z, Math.PI / 2), col(0xc0262a));
}
// ---------- 랜드마크 만들기 ----------
function buildLandmarks(){
  // 크리스마스 트리 (하버시티 중앙공원 · 노스밸리 광장) + 눈사람
  const wn = scene.children.length, wb = XB.length; xmasTree(-40, -40, 1.25); xmasTree(GB.RX[6] + 40, GB.RZ[5] + 40, 1.1);
  const sg = new GeoBuilder(); for (const [x, z] of [[-55, -28], [-26, -56], [40, -28], [28, 52], [-48, 40], [GB.RX[6] + 28, GB.RZ[5] + 28], [GB.RX[5] + 60, GB.RZ[6] + 30], [GB.RX[6] + 55, GB.RZ[6] + 55]]){ snowman(sg, x, z, rand() * 6); XB.push({ x0: x - .7, x1: x + .7, z0: z - .7, z1: z + .7, h: 3 }); }
  addGeo(sg); UPW.snowmen = true; UPW.wint = { m: scene.children.slice(wn), b: XB.slice(wb), on: true };
  // 해변 관람차
  { const cx = -420, cz = EDGE + 22, cy = 24, R = 19, wheel = new THREE.Group(), g = new GeoBuilder(), fr = col(0xf2f2f2);
    for (const sz of [-1.6, 1.6]){ g.add(new THREE.TorusGeometry(R, .32, 6, 48), M4(0, 0, sz), fr); for (let k = 0; k < 16; k++){ const a = k / 16 * Math.PI * 2; g.add(boxG(.18, R, .18), M4(Math.cos(a) * R / 2, Math.sin(a) * R / 2, sz, 0, 0, a - Math.PI / 2), fr); } }
    g.add(cylG(.9, .9, 4.2, 12), M4(0, 0, 0, Math.PI / 2), col(0x8a8f96)); wheel.add(new THREE.Mesh(g.build(), UPMAT)); wheel.position.set(cx, cy, cz); scene.add(wheel);
    const lg = new THREE.InstancedMesh(new THREE.SphereGeometry(.22, 6, 4), nightMat(0xffe27a, 1.3), 48); for (let k = 0; k < 48; k++){ const a = k / 48 * Math.PI * 2; lg.setMatrixAt(k, new THREE.Matrix4().makeTranslation(Math.cos(a) * R, Math.sin(a) * R, 1.9)); } wheel.add(lg);
    const cab = new THREE.InstancedMesh(new THREE.BoxGeometry(2, 2.2, 2.6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5 }), 16); for (let k = 0; k < 16; k++) cab.setColorAt(k, col([0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71][k % 4])); scene.add(cab);
    const leg = new GeoBuilder(); for (const sz of [-3.2, 3.2]) for (const sx of [-1, 1]) leg.add(boxG(.7, 27, .7), M4(cx + sx * 6, cy / 2 - .5, cz + sz, 0, 0, sx * .24), col(0xd0d4d8));
    addGeo(leg); XB.push({ x0: cx - 10, x1: cx - 5, z0: cz - 4, z1: cz + 4, h: 26 }, { x0: cx + 5, x1: cx + 10, z0: cz - 4, z1: cz + 4, h: 26 });
    UPW.ferris = { wheel, cab, cx, cy, cz, R };
  }
  // 등대 (항구 끝)
  { const x = EDGE + 30, z = EDGE + 30, g = new GeoBuilder();
    g.add(cylG(7, 8, 3, 16), M4(x, -.5, z), col(0x7d7a72));
    for (let k = 0; k < 6; k++) g.add(cylG(2.6 - k * .14, 2.75 - k * .14, 4, 14), M4(x, 1 + k * 4 + 2, z), col(k % 2 ? 0xc0262a : 0xf4f4f0));
    g.add(cylG(2.2, 2.2, .4, 14), M4(x, 25.2, z), col(0x2b2b2f)); g.add(coneG(2.1, 2, 14), M4(x, 28.6, z), col(0xc0262a));
    addGeo(g); const lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.2, 12), nightMat(0xfff2b0, 1.8)); lamp.position.set(x, 26.5, z); scene.add(lamp);
    // 멀어질수록 옅어지는 빛줄기와, 바다 위를 쓸고 지나가는 빛 자국
    const beamG = new THREE.ConeGeometry(11, LH_R, 20, 8, true); beamG.translate(0, -LH_R / 2, 0); { const p = beamG.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.fill(Math.pow(Math.max(0, 1 + p.getY(i) / LH_R), 1.5), i * 3, i * 3 + 3); beamG.setAttribute('color', new THREE.BufferAttribute(c, 3)); } beamG.rotateZ(Math.PI / 2);
    const bm = new THREE.MeshBasicMaterial({ color: 0xfff2c0, vertexColors: true, transparent: true, opacity: .24, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const beam = new THREE.Group(), poolG = new THREE.PlaneGeometry(LH_R * .86, 34).rotateX(-Math.PI / 2), pm = new THREE.MeshBasicMaterial({ map: radialTex('rgba(255,240,190,.62)', 'rgba(255,240,190,0)'), transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }); for (const s of [-1, 1]){ const m = new THREE.Mesh(poolG, pm); m.position.set(s * LH_R * .53, SEA_Y - 26.5 + .7, 0); m.renderOrder = 3; beam.add(m); } beam.add(new THREE.Mesh(beamG, bm)); const b2 = new THREE.Mesh(beamG, bm); b2.rotation.y = Math.PI; beam.add(b2); beam.position.set(x, 26.5, z); scene.add(beam); UPW.beam = beam;
  }
  // 바다 위 배
  const boatGeo = (big) => { const g = new GeoBuilder(); if (big){ g.add(boxG(9, 2.2, 30), M4(0, 0, 0), col(0xf2f2f2)); g.add(boxG(9.05, .5, 30.05), M4(0, -.6, 0), col(0x1f4e9a)); g.add(boxG(7, 3, 12), M4(0, 2.6, -2), col(0xffffff)); g.add(boxG(7.05, .9, 12.05), M4(0, 3.1, -2), col(0x24303d)); g.add(cylG(.8, .8, 3, 10), M4(0, 5, -5), col(0xc0262a)); }
    else { g.add(boxG(2.4, 1, 8), M4(0, 0, 0), col(0xf4f4f0)); g.add(coneG(1.2, 2.6, 4), M4(0, 0, 5, Math.PI / 2, Math.PI / 4, 0), col(0xf4f4f0)); g.add(cylG(.08, .08, 9, 5), M4(0, 5, .5), col(0xdddddd)); g.add(coneG(2.6, 8, 3), M4(.1, 5.2, -.5, 0, Math.PI / 2, 0, .12, 1, 1), col(0xffffff)); } return g.build(); };
  const fg = boatGeo(true), sb = boatGeo(false);
  for (const [geo, cx, cz, rx, rz, sp, ph] of [[fg, 0, 40, 1100, 1000, .009, 0], [fg, 0, 40, 1100, 1000, -.009, Math.PI], [sb, -320, 930, 170, 120, .05, 1], [sb, 380, 980, 210, 140, -.04, 2.4], [sb, 1050, -880, 160, 180, .045, .5]]){
    const m = new THREE.Mesh(geo, UPMAT); m.castShadow = true; scene.add(m); UPW.boats.push({ m, cx, cz, rx, rz, sp, a: ph });
  }
  // 갈매기
  { const g = new GeoBuilder(); g.add(boxG(.18, .14, .6), M4(0, 0, 0), col(0xf4f4f4)); g.add(boxG(1.5, .04, .3), M4(0, .03, -.02), col(0xe8e8e8)); g.add(boxG(.12, .08, .16), M4(0, .04, .36), col(0xffb020));
    UPW.gulls = new THREE.InstancedMesh(g.build(), UPMAT, 16); UPW.gulls.frustumCulled = false; scene.add(UPW.gulls); UPW.gullData = [...Array(16)].map((_, i) => ({ cx: RR(-560, -60), cz: EDGE + RR(30, 90), r: RR(14, 40), y: RR(12, 26), a: RR(0, 6), s: RR(.25, .45) * (i % 2 ? 1 : -1) })); }
  // 비행기
  { const g = new GeoBuilder(), Wh = col(0xf4f4f4); g.add(cylG(1.6, 1.4, 34, 10), M4(0, 0, 0, Math.PI / 2), Wh); g.add(coneG(1.6, 4, 10), M4(0, 0, 19, Math.PI / 2), Wh); g.add(boxG(32, .4, 5), M4(0, -.4, 1), Wh);
    g.add(boxG(11, .3, 3), M4(0, .5, -15), Wh); g.add(boxG(.4, 6, 4), M4(0, 3.2, -15), col(0x1f6fb2)); for (const sx of [-6, 6]) g.add(cylG(.8, .8, 3.6, 8), M4(sx, -1.4, 3, Math.PI / 2), col(0x8a8f96));
    const pl = new THREE.Group(); pl.add(new THREE.Mesh(g.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, fog: false })));
    for (const [x, c] of [[16, 0x2aff6a], [-16, 0xff2a1a]]){ const l = new THREE.Mesh(new THREE.SphereGeometry(.5, 6, 4), new THREE.MeshBasicMaterial({ color: c, fog: false })); l.position.set(x, -.4, 1); pl.add(l); }
    pl.visible = false; scene.add(pl); UPW.plane = pl; }
  // 항공 장애등 (노스 타워 · 대교 주탑 · 풍력발전기)
  { const tb = GB.blockAt(5, 5), B = tb && tb.bld[0]; if (B) UPW.blinkPos.push([(B.x0 + B.x1) / 2, B.h + 16 + 42.5, (B.z0 + B.z1) / 2]);
    for (const zt of [-800, -978]) for (const sx of [-1, 1]) UPW.blinkPos.push([sx * 11.6, 74.6, zt]);
    for (const t of TURB) UPW.blinkPos.push([t.m.position.x, 52, t.m.position.z - 3.6]);
    UPW.blinkers = new THREE.InstancedMesh(new THREE.SphereGeometry(.6, 8, 6), new THREE.MeshBasicMaterial({ fog: false }), UPW.blinkPos.length);
    UPW.blinkPos.forEach((p, i) => UPW.blinkers.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p[0], p[1], p[2]))); UPW.blinkers.frustumCulled = false; scene.add(UPW.blinkers); }
  // 대교 주탑 야간 조명
  { const g = new GeoBuilder(), m = nightMat(0xfff1d0, 1.1); for (const zt of [-800, -978]) for (const sx of [-1, 1]) for (const fz of [-1, 1]) g.add(boxG(.25, 58, .06), M4(sx * 11.6, 44, zt + fz * 1.74), col(0xffffff)); const mm = new THREE.Mesh(g.build(), m); scene.add(mm); }
  // 중앙공원 분수
  { const x = 40, z = 40, g = new GeoBuilder(); g.add(cylG(4.2, 4.4, .7, 24), M4(x, .5, z), col(0xb9b3a8)); g.add(cylG(.6, .9, 2.4, 10), M4(x, 1.4, z), col(0xb9b3a8)); g.add(cylG(1.6, 1.3, .3, 16), M4(x, 2.6, z), col(0xb9b3a8));
    addGeo(g); const w = new THREE.Mesh(new THREE.CircleGeometry(3.9, 24).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3a8fb8, roughness: .1, metalness: .2 })); w.position.set(x, .8, z); scene.add(w);
    XB.push({ x0: x - 4.3, x1: x + 4.3, z0: z - 4.3, z1: z + 4.3, h: 1 }); UPW.fountain = { x, z }; }
  // 고속도로 가로등 (시골 구간)
  { const g = new GeoBuilder(), heads = []; for (let i = 0; i < HW.n; i += 9){ const p = HW.pts[i]; if (p.z > BR_Z1 - 10 || p.z < GB.z1 + 20) continue; const sd = (i / 9) % 2 ? 1 : -1, o = sd * 10.4, x = p.x - p.tz * o, z = p.z + p.tx * o;
      g.add(cylG(.1, .14, 8.5, 6), M4(x, 4.25, z), col(0x55595e)); const hx = x + p.tz * sd * 1.9, hz = z - p.tx * sd * 1.9; g.add(boxG(.12, .12, 2.2), M4((x + hx) / 2, 8.4, (z + hz) / 2, 0, Math.atan2(hx - x, hz - z), 0), col(0x55595e)); heads.push([hx, 8.3, hz]); CITY.lamps.push([x, z, 0]); XB.push({ x0: x - .2, x1: x + .2, z0: z - .2, z1: z + .2, h: 8 }); }
    addGeo(g); const hm = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .14, .9), nightMat(0xfff0c8, 1.4), heads.length); heads.forEach(([x, y, z], k) => hm.setMatrixAt(k, new THREE.Matrix4().makeTranslation(x, y, z))); scene.add(hm); }
  // 휴게소 캐노피 야간 조명
  if (POI.rest){ const c = new THREE.Mesh(new THREE.PlaneGeometry(17, 17).rotateX(Math.PI / 2), nightMat(0xfff4dc, 1.2)); c.position.set(POI.rest.x - 6, 5.55, POI.rest.z); scene.add(c); }
  // 고속도로 거리 표지판
  for (const [idx, s] of [[Math.floor(HW.n * .3), 1], [Math.floor(HW.n * .6), 1], [Math.floor(HW.n * .45), -1], [Math.floor(HW.n * .8), -1]]){
    const p = HW.pts[idx], o = 11.8 * s, x = p.x - p.tz * o, z = p.z + p.tx * o, distM = s > 0 ? HW.len - p.cum : p.cum, g = new GeoBuilder();
    g.add(cylG(.12, .12, 4.75, 6), M4(x, 2.375, z), col(0x6f747a)); addGeo(g);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.7), new THREE.MeshBasicMaterial({ map: signTex(`${s > 0 ? '노스밸리' : '하버시티'} ${(distM / 1000).toFixed(1)}km`, '#0b6b3a', '#ffffff', 512, 190) }));
    m.position.set(x, 5.6, z); m.rotation.y = Math.atan2(-p.tx * s, -p.tz * s); scene.add(m);
  }
  // 농장 소
  if (FARMS.length){ const g = new GeoBuilder(), Wc = col(0xf2f0ea), Bk = col(0x2a2a2a); g.add(boxG(1.0, .9, 2.1), M4(0, 1.05, 0), Wc); g.add(boxG(1.02, .5, .8), M4(0, 1.2, .3), Bk); g.add(boxG(.6, .6, .7), M4(0, 1.35, 1.3), Wc);
    for (const [x, z] of [[-.35, -.75], [.35, -.75], [-.35, .75], [.35, .75]]) g.add(boxG(.2, .65, .2), M4(x, .32, z), Bk);
    const n = FARMS.length * 4; UPW.cows = new THREE.InstancedMesh(g.build(), UPMAT, n); UPW.cows.castShadow = true; scene.add(UPW.cows);
    FARMS.forEach((f, i) => { for (let k = 0; k < 4; k++) UPW.cowData.push({ x: f.x + RR(-14, 20), z: f.z + RR(16, 30), r: RR(0, 6), t: RR(0, 5) }); }); }
  // 별똥별
  { const g = new THREE.BufferGeometry().setFromPoints([V3(), V3(0, 0, -40)]); UPW.star = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, fog: false })); UPW.star.frustumCulled = false; scene.add(UPW.star); }
  buildSnow();
}
// ---------- 지역 이름 ----------
function regionAt(x, z){
  if (z < -EDGE && z > BR_Z1 && Math.abs(x) < BR_HW + 2) return ['해안대교', '하버시티 ↔ 노스밸리'];
  const g = gridAt(x, z, 8);
  if (g === GA){ if (z > EDGE - 2 && x < BEACH_X1) return ['선셋 비치', '하버시티 해변']; const b = GA.blockAt(GA.bix(x), GA.biz(z)); if (b && b.type === 'port') return ['하버시티 항구', '컨테이너 부두']; return ['하버시티', '해안 도시']; }
  if (g === GB) return ['노스밸리', '북부 신도시'];
  if (!g && z > -EDGE - 10) return ['하버시티', '해안 도시'];
  if (POI.rest && Math.hypot(x - POI.rest.x, z - POI.rest.z) < 70) return ['고속도로 휴게소', '주유소 · 편의점'];
  return ['북부 시골', '밭과 풍력발전 단지'];
}
function showBanner(big, sub, cls){ const b = $('locban'); b.querySelector('b').textContent = big; b.querySelector('span').textContent = sub || ''; b.className = 'on ' + (cls || ''); clearTimeout(b._t); b._t = setTimeout(() => b.className = '', 2600); }
// ---------- 매 프레임 ----------
const _um = new THREE.Matrix4(), _uq = new THREE.Quaternion(), _us = V3(1, 1, 1), _uv = V3(), _ue = new THREE.Euler();
function updateUpWorld(dt){
  const t = gameT, night = ENV.nightish, cx = camera.position.x, cz = camera.position.z;
  // 날씨
  UPW.snow = clamp(UPW.snow + dt * (UPW.snowing ? 1 / 80 : -1 / 260), 0, 1);
  UPW.fog = damp(UPW.fog, UPW.fogging ? (UPW.snowing ? .45 : 1) : 0, .25, dt);
  if (snowMesh){ const si = UPW.snowing ? clamp(UPW.snow * 3, 0, 1) : 0; snowMesh.visible = si > .02; const u = snowMesh.material.uniforms; u.uI.value = si; u.uT.value += dt; u.uC.value.copy(camera.position); u.uS.value = renderer.getPixelRatio() * 120; }
  if (!UPW.snowMats && frameNo > 5) collectSnowMats();
  applySnowLook(UPW.snow);
  if (UPW.storm && ENV.rain > .7 && rand() < dt * .09){ ENV.flash = 1; setTimeout(() => sfx('thunder', cx, cz, 1), RR(200, 1500)); }
  // 밤 조명
  for (const [m, c, k] of NIGHT_MATS) m.color.copy(c).multiplyScalar(.25 + night * k);
  const blink = Math.sin(t * 3.2) > .2;
  if (UPW.blinkers){ const on = col(0xff2a1a), off = col(0x3a0c08); for (let i = 0; i < UPW.blinkPos.length; i++) UPW.blinkers.setColorAt(i, blink ? on : off); UPW.blinkers.instanceColor.needsUpdate = true; }
  if (UPW.xmas.length && frameNo % 20 === 0){ const ph = Math.floor(t * 2); for (const L of UPW.xmas){ for (let i = 0; i < L.count; i++) L.setColorAt(i, col([0xff3b3b, 0xffd84a, 0x4dd2ff, 0x7cff7a][(i + ph) % 4]).multiplyScalar(.5 + night * .9)); L.instanceColor.needsUpdate = true; } }
  for (const s of UPW.spin) s.o.rotation[s.ax] += dt * s.s;
  // 관람차
  if (UPW.ferris){ const F = UPW.ferris, a0 = t * .06; F.wheel.rotation.z = a0; for (let k = 0; k < 16; k++){ const a = a0 + k / 16 * Math.PI * 2; _uv.set(F.cx + Math.cos(a) * F.R, F.cy + Math.sin(a) * F.R - 1.6, F.cz); _um.makeTranslation(_uv.x, _uv.y, _uv.z); F.cab.setMatrixAt(k, _um); } F.cab.instanceMatrix.needsUpdate = true; }
  // 등대 빛
  if (UPW.beam){ UPW.beam.rotation.y = t * .36; UPW.beam.visible = night > .25; }
  // 배
  for (const b of UPW.boats){ b.a += b.sp * dt; const x = b.cx + Math.cos(b.a) * b.rx, z = b.cz + Math.sin(b.a) * b.rz, dx = -Math.sin(b.a) * b.rx * Math.sign(b.sp), dz = Math.cos(b.a) * b.rz * Math.sign(b.sp);
    b.m.position.set(x, -.6 + Math.sin(t * 1.3 + b.a * 9) * .15, z); b.m.rotation.set(Math.sin(t * .9 + b.a) * .02, Math.atan2(dx, dz), Math.sin(t * 1.1 + b.a * 3) * .03); }
  // 갈매기
  if (UPW.gulls && Math.abs(cz - EDGE) < 500){ for (let i = 0; i < UPW.gullData.length; i++){ const q = UPW.gullData[i]; q.a += q.s * dt; const x = q.cx + Math.cos(q.a) * q.r, z = q.cz + Math.sin(q.a) * q.r, fl = 1 + Math.sin(t * 9 + i) * .35;
      _uq.setFromEuler(_ue.set(0, q.a + (q.s > 0 ? Math.PI : 0), Math.sin(t * 2 + i) * .3)); _um.compose(_uv.set(x, q.y + Math.sin(t + i) * 1.5, z), _uq, _us.set(fl, 1, 1)); UPW.gulls.setMatrixAt(i, _um); } UPW.gulls.instanceMatrix.needsUpdate = true; _us.set(1, 1, 1); }
  // 비행기
  if (UPW.plane){ const P = UPW.plane; UPW.planeT -= dt; if (UPW.planeT <= 0 && !P.visible){ P.visible = true; const a = rand() * 6.28; P.userData = { x: cx + Math.cos(a) * 2600, z: cz + Math.sin(a) * 2600, vx: -Math.cos(a + RR(-.3, .3)) * 75, vz: -Math.sin(a + RR(-.3, .3)) * 75, t: 0 }; }
    if (P.visible){ const u = P.userData; u.t += dt; u.x += u.vx * dt; u.z += u.vz * dt; P.position.set(u.x, 320, u.z); P.rotation.set(0, Math.atan2(u.vx, u.vz), 0); P.children[1].visible = P.children[2].visible = Math.sin(t * 6) > 0; if (u.t > 70){ P.visible = false; UPW.planeT = RR(50, 110); } } }
  // 소
  if (UPW.cows){ for (let i = 0; i < UPW.cowData.length; i++){ const q = UPW.cowData[i]; q.t -= dt; if (q.t < 0){ q.t = RR(3, 9); q.tr = q.r + RR(-1, 1); } q.r = damp(q.r, q.tr ?? q.r, 1, dt); _uq.setFromAxisAngle(_uv.set(0, 1, 0), q.r); _um.compose(_uv.set(q.x, -.08, q.z), _uq, _us); UPW.cows.setMatrixAt(i, _um); } UPW.cows.instanceMatrix.needsUpdate = true; }
  // 분수 물줄기
  if (UPW.fountain && Math.hypot(cx - UPW.fountain.x, cz - UPW.fountain.z) < 120 && !(ENV.rain > .5)) for (let k = 0; k < 3; k++){ const a = rand() * 6.28; FXN.emit(UPW.fountain.x + Math.cos(a) * .3, 3, UPW.fountain.z + Math.sin(a) * .3, Math.cos(a) * RR(.8, 1.6), RR(4.5, 6), Math.sin(a) * RR(.8, 1.6), RR(.9, 1.3), .14, .08, C_WATER, .7, 9.8, 0); }
  // 별똥별
  if (UPW.star){ const S = UPW.star; UPW.starT -= dt; if (UPW.starT <= 0 && night > .7 && ENV.rain < .2){ UPW.starT = RR(6, 18); S.userData = { t: 0 }; const a = rand() * 6.28; S.position.set(cx + Math.cos(a) * 900, RR(420, 620), cz + Math.sin(a) * 900); S.rotation.set(RR(-.3, -.1), rand() * 6.28, 0); }
    if (S.userData && S.userData.t !== undefined){ S.userData.t += dt; const k = S.userData.t / .9; S.material.opacity = k < 1 ? Math.sin(k * Math.PI) : 0; S.translateZ(-dt * 500); if (k >= 1) S.userData = {}; } }
  // 지역 이름
  UPW.regionT -= dt; if (UPW.regionT <= 0){ UPW.regionT = .5; const p = player.inCar ? player.car : player.pos, [r, sub] = regionAt(p.x, p.z); if (r !== UPW.region){ if (UPW.region) showBanner(r, sub); UPW.region = r; upRegionEvent(r); } }
}
const _fogG = new THREE.Color();
