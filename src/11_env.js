// =================== 시간·날씨·환경 (업그레이드) ===================
const ENV = { tod: 18.1, rate: 24 / 720, rain: 0, rainT: 0, raining: false, wT: 160, night: 0, dusk: 0, day: 0, nightish: 0, env: [], envI: -1, lastTL: 0 };
const PHASE = {
  night: { zen: [.012, .02, .055], mid: [.03, .05, .11], hor: [.09, .12, .2] },
  dusk: { zen: [.16, .27, .52], mid: [.62, .52, .66], hor: [.98, .66, .46] },
  day: { zen: [.2, .43, .78], mid: [.5, .68, .9], hor: [.8, .87, .93] },
};
const MOON = V3();
function mixPhase(key, w, rain){
  const o = [0, 0, 0];
  for (const ph of ['night', 'dusk', 'day']) for (let k = 0; k < 3; k++) o[k] += PHASE[ph][key][k] * w[ph];
  const g = .42 * (.35 + .65 * (w.day + w.dusk * .6));
  for (let k = 0; k < 3; k++) o[k] = lerp(o[k], g + (k === 2 ? .04 : 0), rain * .72);
  return o;
}
function sunFromTod(t){
  const a = (t - 5.2) / 13.6 * Math.PI;
  return V3(Math.cos(a) * .75, Math.sin(a), -.62).normalize();
}
function phaseWeights(e){
  const day = clamp((e - .12) / .33, 0, 1), night = 1 - clamp((e + .2) / .18, 0, 1);
  return { day: day * day * (3 - 2 * day), night: night * night * (3 - 2 * night), dusk: 0 };
}
function setSkyUniforms(mat, w, rain, sunDir){
  const u = mat.uniforms; w.dusk = Math.max(0, 1 - w.day - w.night);
  u.uZen.value.fromArray(mixPhase('zen', w, rain)); u.uMid.value.fromArray(mixPhase('mid', w, rain)); u.uHor.value.fromArray(mixPhase('hor', w, rain));
  u.uNight.value = w.night * (1 - rain * .8); u.sunDir.value.copy(sunDir); u.moonDir.value.copy(MOON); u.uCloud.value = .38 + rain * .5; u.uRain.value = rain;
}
// 하늘 반사(환경맵)를 시간대별로 미리 만들어 둔다
function buildEnvMaps(){
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(), sk = makeSky(); es.add(sk);
  const presets = [[-.35, 0], [.12, 0], [.6, 0], [.3, .9]];
  for (const [e, rain] of presets){
    const dir = V3(-.6, e, -.6).normalize(); MOON.set(.5, .5, .6).normalize();
    setSkyUniforms(sk.material, phaseWeights(dir.y), rain, dir);
    ENV.env.push(pm.fromScene(es, .02).texture);
  }
  pm.dispose();
}

// ---------- 가로등 불빛 웅덩이 / 헤드라이트 ----------
function radialTex(inner, outer, size = 128, cone = false){
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  // 전조등이 길에 비친 모양: 차 쪽(아래)은 좁고 밝고, 멀수록 넓고 옅다. 여러 겹으로 그려 가장자리를 부드럽게 한다
  if (cone){ const gr = g.createLinearGradient(0, size, 0, 0); for (const [t, a] of cone === 1 ? [[0, 0], [.14, .02], [.3, .12], [.6, .05], [.96, 0]] : [[0, 0], [.06, .1], [.2, .1], [.55, .045], [.96, 0]]) gr.addColorStop(t, `rgba(255,240,205,${a})`); g.fillStyle = gr;
    for (const x0 of cone === 1 ? [.5] : [.37, .63]) for (let k = 0; k < 8; k++){ const n = .1 - k * .01, f = .36 - k * .035, x = x0 + (x0 - .5) * .12; g.beginPath(); g.moveTo(size * (x0 - n), size); g.lineTo(size * (x0 + n), size); g.lineTo(size * (x + f), 0); g.lineTo(size * (x - f), 0); g.closePath(); g.fill(); } }
  else { const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, size, size); }
  return new THREE.CanvasTexture(c);
}
let lampPools = null, rainMesh = null, carSpot = null;
const noLamp = c => !!(c.t.animal || c.t.barr || c.type === 'rick');   // 동물, 인력거, 바리케이드에는 등이 없다
// 길바닥 색에 곱해서 밝힌다: 아스팔트 결과 흰 선이 함께 밝아져 진짜 불빛처럼 보인다
function headTex(two){
  const n = 128, h = 192, c = document.createElement('canvas'); c.width = n; c.height = h; const g = c.getContext('2d'), im = g.createImageData(n, h), D = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < n; x++){ const v = 1 - (y + .5) / h, u = (x + .5) / n * 2 - 1; let a = 0;
    for (const s of two ? [-.155, .155] : [0]){ const q = (u - s * (1 + v * .5)) / (.075 + .4 * v); a += Math.exp(-q * q) * (two ? .62 : .9); }
    const e = 1 - Math.pow(Math.abs(u), 4); a *= Math.min(1, v / .1) * Math.pow(Math.max(0, 1 - v), 1.5) * (.55 + .75 * Math.exp(-Math.pow((v - .22) / .2, 2))) * Math.max(0, e); a = Math.min(1, a); const i = (y * n + x) * 4; D[i] = 255 * a; D[i + 1] = 240 * a; D[i + 2] = 206 * a; D[i + 3] = 255; }
  g.putImageData(im, 0, 0); return new THREE.CanvasTexture(c);
}
// 결과 = 더하는 빛 + 원래 색 × (1 + 곱). 곱은 실수 화면에서만 되고, 아니면 더하는 빛만 남는다
const headMat = two => new THREE.ShaderMaterial({ uniforms: { map: { value: headTex(two) }, uA: { value: 0 }, uM: { value: 0 } }, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
  vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D map; uniform float uA, uM; varying vec2 vU; void main(){ vec3 t = texture2D(map, vU).rgb; gl_FragColor = vec4(t * uA, 1. + t.r * uM); }' });
const HEAD_GEO = new THREE.PlaneGeometry(9, 19).rotateX(-Math.PI / 2).rotateY(Math.PI);
const HEAD_MAT = headMat(true), HEAD_MAT1 = headMat(false);   // 등이 하나인 두 바퀴용
function buildLights(){
  const L = CITY.lamps, m = new THREE.Matrix4(), g = new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2);
  lampPools = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: radialTex('rgba(255,214,150,.75)', 'rgba(255,214,150,0)'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), L.length);
  L.forEach(([x, z, r], i) => { m.makeTranslation(x + Math.sin(r) * 2, .2, z + Math.cos(r) * 2); lampPools.setMatrixAt(i, m); });
  lampPools.renderOrder = 2; scene.add(lampPools);
  carSpot = new THREE.SpotLight(0xfff1d6, 0, 55, .55, .55, 1.4); scene.add(carSpot, carSpot.target);
}
// ---------- 비 ----------
function buildRain(){
  const n = LOW ? 900 : 1800, base = new Float32Array(n * 6), end = new Float32Array(n * 2);
  for (let i = 0; i < n; i++){ const x = rand() * 40, z = rand() * 40, sd = rand(); for (let k = 0; k < 2; k++){ base.set([x, sd, z], (i * 2 + k) * 3); end[i * 2 + k] = k; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(base, 3)); g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  rainMesh = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uI: { value: 0 }, uC: { value: V3() } },
    vertexShader: `uniform float uT, uI; uniform vec3 uC; attribute float aEnd; varying float vA;
      void main(){ float H = 24.; vec3 p; p.x = uC.x + mod(position.x - uC.x + 20., 40.) - 20.; p.z = uC.z + mod(position.z - uC.z + 20., 40.) - 20.;
        p.y = uC.y - 9. + H - mod(uT * 24. + position.y * H, H) + aEnd * .75; p.x += aEnd * .06; vA = uI * (.18 + .22 * aEnd);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(.78, .84, .95, vA); }` }));
  rainMesh.frustumCulled = false; rainMesh.visible = false; scene.add(rainMesh);
}
// ---------- 바다 물결 ----------
function buildWaterNormals(){
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), img = g.createImageData(S, S);
  const hgt = (x, y) => Math.sin(x * .18) * .6 + Math.sin(y * .23 + x * .07) * .5 + Math.sin((x + y) * .41) * .25 + Math.sin(x * .9 - y * .6) * .12;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++){ const dx = hgt(x + 1, y) - hgt(x - 1, y), dy = hgt(x, y + 1) - hgt(x, y - 1), l = Math.hypot(dx, dy, 2);
    const i = (y * S + x) * 4; img.data[i] = (-dx / l * .5 + .5) * 255; img.data[i + 1] = (-dy / l * .5 + .5) * 255; img.data[i + 2] = (2 / l * .5 + .5) * 255; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(160, 160);
  const w = CITY.water.material; w.normalMap = t; w.normalScale.set(.35, .35); w.needsUpdate = true;
}

// ---------- 신호등 ----------
const TLS = [], TLMAP = new Map();
let tlBulbs = null;
const TL_C = { r: col(0xff2a1a), y: col(0xffb020), g: col(0x2aff6a), off: col(0x1a1a1a) };
function tlState(i, j, axis, g){
  const t = TLMAP.get((g ? g.id : 0) * 10000 + i * 100 + j); if (!t) return 'g';
  const c = (gameT + t.off) % 18;
  if (axis === 1) return c < 7.5 ? 'g' : c < 9 ? 'y' : 'r';
  return c < 9 ? 'r' : c < 16.5 ? 'g' : 'y';
}
function buildTrafficLights(){
  for (const g of GRIDS){ const n = g.N; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++){
    if ((i === 0 || i === n) && (j === 0 || j === n)) continue;
    const sx = i === n ? -1 : 1, sz = j === n ? -1 : 1, t = { i, j, g, x: g.RX[i] + sx * (HR + 1.3), z: g.RZ[j] + sz * (HR + 1.3), off: ((i * 3 + j * 5 + g.id * 7) % 6) * 3 };
    TLS.push(t); TLMAP.set(g.id * 10000 + i * 100 + j, t);
  } }
  const pg = new GeoBuilder();
  pg.add(cylG(.1, .12, 5.2, 6), M4(0, 2.6, 0), col(0x2c2f33));
  pg.add(boxG(.4, 1.15, .4), M4(0, 4.9, .42), col(0x1c1e21)); pg.add(boxG(.4, 1.15, .4), M4(.42, 4.9, 0), col(0x1c1e21));
  const poles = new THREE.InstancedMesh(pg.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .3 }), TLS.length);
  tlBulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.15, 6, 4), new THREE.MeshBasicMaterial(), TLS.length * 6);
  const m = new THREE.Matrix4();
  TLS.forEach((t, k) => { m.makeTranslation(t.x, .15, t.z); poles.setMatrixAt(k, m);
    for (let h = 0; h < 2; h++) for (let b = 0; b < 3; b++){ m.makeTranslation(t.x + (h ? .42 : 0), .15 + 5.25 - b * .35, t.z + (h ? 0 : .42)); tlBulbs.setMatrixAt(k * 6 + h * 3 + b, m); tlBulbs.setColorAt(k * 6 + h * 3 + b, TL_C.off); } });
  poles.castShadow = true; scene.add(poles, tlBulbs);
}
function updateTrafficLights(){
  if (!tlBulbs || gameT - ENV.lastTL < .25) return; ENV.lastTL = gameT;
  TLS.forEach((t, k) => { for (let h = 0; h < 2; h++){ const s = tlState(t.i, t.j, h, t.g);
    tlBulbs.setColorAt(k * 6 + h * 3, s === 'r' ? TL_C.r : TL_C.off); tlBulbs.setColorAt(k * 6 + h * 3 + 1, s === 'y' ? TL_C.y : TL_C.off); tlBulbs.setColorAt(k * 6 + h * 3 + 2, s === 'g' ? TL_C.g : TL_C.off); } });
  tlBulbs.instanceColor.needsUpdate = true;
}

// ---------- 소품·광고판·네온 ----------
let neonMesh = null, boardMesh = null;
function atlasTex(items, cw, ch, cols, draw){
  const rows = Math.ceil(items.length / cols), c = document.createElement('canvas'); c.width = cw * cols; c.height = ch * rows; const g = c.getContext('2d');
  items.forEach((it, i) => { g.save(); g.translate((i % cols) * cw, Math.floor(i / cols) * ch); draw(g, it, cw, ch); g.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { t, cols, rows };
}
function planeAt(b, cx, cy, cz, w, h, face, cell, A){
  const u0 = (cell % A.cols) / A.cols, u1 = u0 + 1 / A.cols, v1 = 1 - Math.floor(cell / A.cols) / A.rows, v0 = v1 - 1 / A.rows;
  const hw = w / 2, hh = h / 2, c = col(0xffffff);
  if (face === 0) pushQuad(b, [cx - hw, cy - hh, cz], [cx + hw, cy - hh, cz], [cx + hw, cy + hh, cz], [cx - hw, cy + hh, cz], [0, 0, 1], u0, v0, u1, v1, c);
  if (face === 1) pushQuad(b, [cx + hw, cy - hh, cz], [cx - hw, cy - hh, cz], [cx - hw, cy + hh, cz], [cx + hw, cy + hh, cz], [0, 0, -1], u0, v0, u1, v1, c);
  if (face === 2) pushQuad(b, [cx, cy - hh, cz + hw], [cx, cy - hh, cz - hw], [cx, cy + hh, cz - hw], [cx, cy + hh, cz + hw], [1, 0, 0], u0, v0, u1, v1, c);
  if (face === 3) pushQuad(b, [cx, cy - hh, cz - hw], [cx, cy - hh, cz + hw], [cx, cy + hh, cz + hw], [cx, cy + hh, cz - hw], [-1, 0, 0], u0, v0, u1, v1, c);
}
function buildProps2(){
  const r = mulberry32(4242), R2 = (a, b) => a + r() * (b - a);
  // 네온 간판
  const words = [/*ko<*/'노래방', '치킨', 'PC방', '편의점', '카페', '호프', '24시', '분식', '국밥', '서점', '네일', '약국', /*>ko*/'KARAOKE', 'CHICKEN', 'ARCADE', 'MARKET', 'CAFE', 'PUB', '24 HOURS', 'DINER', 'GRILL', 'BOOKS', 'NAILS', 'PHARMACY', 'カラオケ', '焼き鳥', 'ゲーム', 'コンビニ', '喫茶', '居酒屋', '24時間', 'うどん', '食堂', '本', '美容室', '薬'];
  const neonC = ['#ff5a3c', '#ffe08a', '#7fe0b8', '#ff9a4a', '#ffd23a', '#9fd8ff'], wordAt = g => !g || !g.abroad ? 0 : g.abroad === 'jp' ? 24 : 12;
  const NA = atlasTex(words, 256, 96, 4, (g, w, cw, ch) => { const c = neonC[words.indexOf(w) % neonC.length];
    g.font = `900 ${ch * .62}px "Black Han Sans","Noto Sans KR",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const ww = g.measureText(w).width; if (ww > cw * .82) g.font = `900 ${ch * .62 * cw * .82 / ww}px "Black Han Sans","Noto Sans KR",sans-serif`;
    g.shadowColor = c; g.shadowBlur = 18; g.strokeStyle = c; g.lineWidth = 5; g.strokeText(w, cw / 2, ch / 2 + 3); g.fillStyle = '#fff'; g.shadowBlur = 8; g.fillText(w, cw / 2, ch / 2 + 3);
    g.strokeStyle = c; g.lineWidth = 4; g.strokeRect(6, 6, cw - 12, ch - 12); });
  const nb = new GeoBuilder(), bb = new GeoBuilder();
  /*ko<*/const ads = [['썬셋 콜라', '#c8102e', '#fff3e0'], ['번개 배달', '#ffcc00', '#1a1a1a'], ['블루웨이브 항공', '#0b4f9c', '#ffffff'], ['드림 모터스', '#1b1b1f', '#ff7a1a'], ['하이퍼 게임즈', '#5b2a86', '#7cf29a'], ['선셋 FM 98.1', '#ff7a1a', '#1a0b00']];/*>ko*/
  const BA = atlasTex(ads, 512, 224, 2, (g, [t, bg, fg], cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.fillStyle = fg;
    g.font = `900 ${ch * .3}px "Black Han Sans","Noto Sans KR",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const tw = g.measureText(t).width; if (tw > cw * .88) g.font = `900 ${ch * .3 * cw * .88 / tw}px "Black Han Sans",sans-serif`; g.fillText(t, cw / 2, ch * .46);
    g.globalAlpha = .6; g.fillRect(cw * .3, ch * .74, cw * .4, 6); g.globalAlpha = 1; g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 10; g.strokeRect(5, 5, cw - 10, ch - 10); });
  const dark = col(0x2a2c30), wood = col(0x7a5534), metal = col(0x5b6168), red = col(0xb3261e), green = col(0x2f6d3a), glass = col(0x9fc6d6);
  let boards = 0;
  for (const blk of blocks){
    const pb = (blk.ch || chunkAt((blk.x0 + blk.x1) / 2, (blk.z0 + blk.z1) / 2)).props;
    for (const B of blk.bld){
      if (blk.type !== 'city' && blk.type !== 'gang') break;
      const faces = [];
      if (B.z1 > blk.z1 - SWK - 3) faces.push(0); if (B.z0 < blk.z0 + SWK + 3) faces.push(1); if (B.x1 > blk.x1 - SWK - 3) faces.push(2); if (B.x0 < blk.x0 + SWK + 3) faces.push(3);
      for (const f of faces){ if (r() > .55 || B.h > 60) continue;
        const w = 3.6, along = f < 2 ? R2(B.x0 + 3, B.x1 - 3) : R2(B.z0 + 3, B.z1 - 3), cell = wordAt(blk.g) + Math.floor(r() * 12);
        if (f === 0) planeAt(nb, along, 4.7, B.z1 + .06, w, 1.35, 0, cell, NA); if (f === 1) planeAt(nb, along, 4.7, B.z0 - .06, w, 1.35, 1, cell, NA);
        if (f === 2) planeAt(nb, B.x1 + .06, 4.7, along, w, 1.35, 2, cell, NA); if (f === 3) planeAt(nb, B.x0 - .06, 4.7, along, w, 1.35, 3, cell, NA); }
      if (boards < 34 && B.h > 12 && B.h < 45 && r() < .3 && faces.length){
        boards++; const f = faces[0], cell = Math.floor(r() * ads.length), y = B.h + 4.6, cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2;
        const ox = f === 2 ? B.x1 - 2 : f === 3 ? B.x0 + 2 : cx, oz = f === 0 ? B.z1 - 2 : f === 1 ? B.z0 + 2 : cz;
        if (boards % 3 === 0) (CITY.roofs ||= []).push({ x: ox + (f === 2 ? .2 : f === 3 ? -.2 : 0), y, z: oz + (f === 0 ? .2 : f === 1 ? -.2 : 0), ry: [0, Math.PI, Math.PI / 2, -Math.PI / 2][f], g: blk.g });   // 순위를 걸 자리
        planeAt(bb, ox + (f === 2 ? .12 : f === 3 ? -.12 : 0), y, oz + (f === 0 ? .12 : f === 1 ? -.12 : 0), 11, 4.8, f, cell, BA);
        pb.add(boxG(f < 2 ? 11.4 : .2, 5.2, f < 2 ? .2 : 11.4), M4(ox, y, oz), dark);
        for (const s of [-3.5, 3.5]) pb.add(boxG(.25, 2.4, .25), M4(ox + (f < 2 ? s : 0), B.h + 1.2, oz + (f < 2 ? 0 : s)), metal);
      }
    }
    // 벤치·쓰레기통·소화전·버스정류장
    if (blk.type === 'park' || blk.type === 'port') continue;
    const sides = [[0, blk.z1 - 1.0, 0], [1, blk.z0 + 1.0, Math.PI], [2, blk.x1 - 1.0, Math.PI / 2], [3, blk.x0 + 1.0, -Math.PI / 2]];
    for (const [f, edge, yaw] of sides){
      const P = t => f < 2 ? [lerp(blk.x0, blk.x1, t), edge] : [edge, lerp(blk.z0, blk.z1, t)];
      if (f === 1 || f === 2){ const [sx, sz] = P(.38), ix = f < 2 ? 0 : (f === 2 ? -1 : 1) * 1.3, iz = f < 2 ? (f === 0 ? -1 : 1) * 1.3 : 0;
        (CITY.benches ||= []).push({ x: sx + ix, z: sz + iz, yaw: f === 1 ? Math.PI : Math.PI / 2, occ: null });
        pb.add(boxG(f < 2 ? 1.8 : .5, .08, f < 2 ? .5 : 1.8), M4(sx + ix, .62, sz + iz), wood);
        pb.add(boxG(f < 2 ? 1.8 : .08, .45, f < 2 ? .08 : 1.8), M4(sx + ix * 1.18, .9, sz + iz * 1.18), wood); }
      if (f === 0 && (blk.bi + blk.bj) % 3 === 0){ const [ux, uz] = P(.84); (CITY.stops ||= []).push({ x: ux, z: uz, g: blk.g });
        pb.add(boxG(3.6, .1, 1.6), M4(ux, 2.6, uz - .3), green); pb.add(boxG(3.6, 2.3, .06), M4(ux, 1.45, uz - 1.05), glass);
        pb.add(boxG(.1, 2.5, .1), M4(ux - 1.75, 1.35, uz + .4), metal); pb.add(boxG(.1, 2.5, .1), M4(ux + 1.75, 1.35, uz + .4), metal);
        pb.add(boxG(3, .08, .45), M4(ux, .55, uz - .75), wood); }
    }
  }
  neonMesh = new THREE.Mesh(nb.build(), new THREE.MeshBasicMaterial({ map: NA.t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  boardMesh = new THREE.Mesh(bb.build(), new THREE.MeshBasicMaterial({ map: BA.t, side: THREE.DoubleSide }));
  const propMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: .2 });
  for (const ch of chunks) if (ch.props.size){ const pm = new THREE.Mesh(ch.props.build(), propMat); pm.castShadow = pm.receiveShadow = true; ch.group.add(pm); ch.pm = pm; }
  scene.add(neonMesh, boardMesh);
}

// ---------- 환경 갱신 ----------
function envInit(){
  buildEnvMaps(); buildLights(); buildRain(); buildWaterNormals(); buildTrafficLights(); buildProps2(); buildPOI2();
  updateEnv(0, true);
}
const _sd2 = V3();
function updateEnv(dt, force){
  ENV.tod = (ENV.tod + dt * ENV.rate) % 24;
  // 날씨
  ENV.wT -= dt;
  if (ENV.wT <= 0) pickWeather();
  ENV.rain = force ? (ENV.raining ? 1 : 0) : damp(ENV.rain, ENV.raining ? 1 : 0, .12, dt);
  const rain = ENV.rain;
  _sd2.copy(sunFromTod(ENV.tod)); SUN.copy(_sd2);
  MOON.set(-_sd2.x * .7, Math.max(.3, -_sd2.y), .55).normalize();
  const e = _sd2.y, w = phaseWeights(e); w.dusk = Math.max(0, 1 - w.day - w.night);
  ENV.night = w.night; ENV.day = w.day; ENV.dusk = w.dusk;
  ENV.nightish = 1 - clamp((e + .08) / .26, 0, 1);
  sky.position.copy(camera.position); setSkyUniforms(sky.material, w, rain, _sd2); sky.material.uniforms.uTime.value += dt;
  if (ENV.rain > .75 && dt > 0 && rand() < dt * .05){ ENV.flash = 1; const fx = camera.position.x, fz = camera.position.z; setTimeout(() => sfx('thunder', fx, fz, .9), RR(300, 2200)); }
  ENV.flash = Math.max(0, (ENV.flash || 0) - dt * 5); sky.material.uniforms.uFlash.value = ENV.flash * (rand() < .7 ? 1 : .3);
  const hor = mixPhase('hor', w, rain);
  scene.fog.color.setRGB(hor[0] * .92, hor[1] * .92, hor[2] * .95, THREE.SRGBColorSpace);
  if (UPW.fog > .01) scene.fog.color.lerp(_fogG.setRGB(.72, .74, .78), UPW.fog * .55 * (.4 + ENV.day * .6));
  scene.fog.near = 70 * (1 - rain * .5) * (1 - UPW.fog * .75); scene.fog.far = (LOW ? 330 : 460) * (1 - rain * .42) * (1 - UPW.fog * .6);
  // 빛
  if (e > -.03){ LIGHT_DIR.copy(_sd2); const k = clamp((e + .03) / .15, 0, 1); sun.color.setRGB(1, lerp(.62, .95, clamp(e * 2.2, 0, 1)), lerp(.42, .88, clamp(e * 2.2, 0, 1))); sun.intensity = 3.1 * k * (1 - rain * .65); }
  else { LIGHT_DIR.copy(MOON); sun.color.setRGB(.62, .72, 1); sun.intensity = .85 * clamp((-e - .03) / .1, 0, 1) * (1 - rain * .5); }
  hemi.intensity = .22 + .8 * w.night + 1.35 * w.day + .55 * w.dusk + .2 * rain + (ENV.flash || 0) * 2.5; hemi.color.setRGB(lerp(.35, .8, 1 - w.night), lerp(.42, .83, 1 - w.night), lerp(.7, .92, 1 - w.night));
  const ei = w.night > .6 ? 0 : rain > .5 ? 3 : w.day > .6 ? 2 : 1;
  if (ei !== ENV.envI && ENV.env.length){ ENV.envI = ei; scene.environment = ENV.env[ei]; }
  renderer.toneMappingExposure = 1 + .45 * w.night;
  for (const m of cityMeshes) m.material.emissiveIntensity = (.25 + .4 * w.dusk + 1.7 * ENV.nightish) * (m.material.userData.em || 1);
  if (CITY.lampHeads) CITY.lampHeads.material.color.setScalar(.55 + .45 * ENV.nightish);
  if (lampPools){ lampPools.material.opacity = .85 * ENV.nightish; lampPools.visible = ENV.nightish > .02; }
  { const k = (ppActive() ? 9.5 : 1.5) * ENV.nightish; for (const m of [HEAD_MAT, HEAD_MAT1]){ m.uniforms.uM.value = k; m.uniforms.uA.value = (k > 2 * ENV.nightish ? .1 : .26) * ENV.nightish; } }
  if (neonMesh){ neonMesh.visible = ENV.nightish > .04; neonMesh.material.color.setScalar(ENV.nightish); }
  if (CITY.hills){ const hc = [1.12 * w.dusk + .72 * w.day + .1 * w.night, .78 * w.dusk + .84 * w.day + .12 * w.night, .9 * w.dusk + .98 * w.day + .2 * w.night].map(v => lerp(v, .62 * (1 - w.night * .8), rain * .7)); CITY.hills.material.color.setRGB(...hc, THREE.SRGBColorSpace); }
  if (boardMesh) boardMesh.material.color.setScalar(.75 + .25 * ENV.nightish);
  // 비 효과
  if (rainMesh){ rainMesh.visible = rain > .02; rainMesh.material.uniforms.uI.value = rain; rainMesh.material.uniforms.uT.value += dt; rainMesh.material.uniforms.uC.value.copy(camera.position); }
  if (CITY.ground){ CITY.ground.material.roughness = lerp(.95, .28, rain); CITY.ground.material.color.setScalar(lerp(1, .72, rain)); }
  if (CITY.water){ const n = CITY.water.material.normalMap; if (n){ n.offset.x += dt * .006; n.offset.y += dt * .003; } }
  // 플레이어 차 전조등
  if (carSpot){ const on = player && player.inCar && ENV.nightish > .05 && !noLamp(player.car);
    carSpot.intensity = on ? 260 * ENV.nightish : 0;
    if (on){ const c = player.car, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); carSpot.position.set(c.x + fx * c.t.L * .5, c.y + .9, c.z + fz * c.t.L * .5); carSpot.target.position.set(c.x + fx * 22, 0, c.z + fz * 22); } }
  updateTrafficLights(); updateChunks();
}
function clockText(){ const h = Math.floor(ENV.tod), m = Math.floor((ENV.tod - h) * 60); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} · ${weatherName() || (ENV.nightish > .6 ? '맑은 밤' : '맑음')}`; }
