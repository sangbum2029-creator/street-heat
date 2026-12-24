// =================== 퀄리티: 사람 얼굴·머리카락·몸 음영 ===================
// 한 장의 그림(아틀라스)을 곱해서 얼굴(눈썹·입술·콧구멍·그늘), 머리카락 결을 그린다. 흰 곳은 원래 색 그대로.
const HTEX = (() => {
  const W = 512, cv = document.createElement('canvas'); cv.width = cv.height = W; const c = cv.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, W);
  for (let k = 0; k < 4; k++) qDrawFace(c, k * 128, 0, 128, k);
  // 머리카락 결 (가로로 이어지게 양 끝도 그림)
  const rnd = mulberry(7);
  for (let i = 0; i < 1400; i++){ const px = rnd() * W, py = 128 + rnd() * 112, l = 14 + rnd() * 70, v = 120 + rnd() * 120 | 0, a = .25 + rnd() * .45, lw = .6 + rnd() * 1.8, dx = (rnd() - .5) * 8;
    c.strokeStyle = `rgba(${v},${v},${v},${a})`; c.lineWidth = lw;
    for (const o of [-W, 0, W]){ c.beginPath(); c.moveTo(px + o, py); c.lineTo(px + o + dx, Math.min(255, py + l)); c.stroke(); } }
  for (let i = 0; i < 260; i++){ const px = rnd() * W, py = 128 + rnd() * 120, l = 10 + rnd() * 50; c.strokeStyle = `rgba(255,255,255,${.25 + rnd() * .3})`; c.lineWidth = .8; for (const o of [-W, 0, W]){ c.beginPath(); c.moveTo(px + o, py); c.lineTo(px + o, Math.min(255, py + l)); c.stroke(); } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
})();
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// 얼굴 한 칸: 머리 중심 기준 좌표 x ∈ [-.09, .09], y ∈ [-.098, .102]
function qDrawFace(c, ox, oy, S, k){
  const fem = k >= 2, X = x => ox + (x / .18 + .5) * S, Y = y => oy + (1 - (y + .098) / .2) * S, R = r => r / .18 * S;
  c.save(); c.beginPath(); c.rect(ox, oy, S, S); c.clip();
  const soft = (x, y, rx, ry, rgb, a) => { c.save(); c.translate(X(x), Y(y)); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, R(rx)); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R(rx), 0, Math.PI * 2); c.fill(); c.restore(); };
  const ell = (x, y, rx, ry, fill) => { c.fillStyle = fill; c.beginPath(); c.ellipse(X(x), Y(y), R(rx), R(ry) * 1.1, 0, 0, Math.PI * 2); c.fill(); };
  for (const s of [-1, 1]){ soft(s * .036, .021, .028, .02, '120,85,75', .32); soft(s * .036, .006, .02, .008, '120,80,80', .16); soft(s * .055, -.03, .03, .03, fem ? '255,150,150' : '160,110,100', fem ? .18 : .08); }
  soft(0, .03, .012, .03, '255,255,255', .25);
  soft(0, -.005, .009, .022, '130,90,80', .2);
  for (const s of [-1, 1]){ ell(s * .0075, -.0205, .0036, .0021, 'rgba(70,38,34,.75)'); soft(s * .012, -.016, .006, .006, '140,90,80', .25); }
  soft(0, -.03, .006, .01, '150,100,90', .18);
  c.lineCap = 'round';
  for (const s of [-1, 1]){
    c.strokeStyle = fem ? 'rgba(62,44,34,.82)' : 'rgba(38,28,22,.92)'; c.lineWidth = R(fem ? .0042 : .0066);
    c.beginPath(); c.moveTo(X(s * .015), Y(.04)); c.quadraticCurveTo(X(s * .036), Y(fem ? .052 : .048), X(s * .057), Y(fem ? .042 : .043)); c.stroke();
    if (!fem){ c.lineWidth = R(.004); c.beginPath(); c.moveTo(X(s * .02), Y(.041)); c.lineTo(X(s * .045), Y(.046)); c.stroke(); }
  }
  const uL = fem ? (k === 3 ? '165,55,70' : '200,95,100') : '175,110,100', lL = fem ? (k === 3 ? '180,65,80' : '215,115,115') : '190,128,118';
  c.fillStyle = `rgba(${uL},${fem ? .9 : .62})`; c.beginPath(); c.moveTo(X(-.022), Y(-.0445)); c.quadraticCurveTo(X(-.011), Y(-.037), X(0), Y(-.0405)); c.quadraticCurveTo(X(.011), Y(-.037), X(.022), Y(-.0445)); c.quadraticCurveTo(X(0), Y(-.047), X(-.022), Y(-.0445)); c.fill();
  c.fillStyle = `rgba(${lL},${fem ? .88 : .55})`; c.beginPath(); c.moveTo(X(-.019), Y(-.0458)); c.quadraticCurveTo(X(0), Y(-.0475), X(.019), Y(-.0458)); c.quadraticCurveTo(X(0), Y(-.0575), X(-.019), Y(-.0458)); c.fill();
  c.strokeStyle = 'rgba(80,38,36,.8)'; c.lineWidth = R(.0016); c.beginPath(); c.moveTo(X(-.021), Y(-.0448)); c.quadraticCurveTo(X(0), Y(-.0468), X(.021), Y(-.0448)); c.stroke();
  soft(0, -.064, .016, .006, '120,80,70', .25); soft(0, -.082, .022, .012, '130,95,85', .12);
  if (k === 1){ const r = mulberry(11); for (let i = 0; i < 900; i++){ const a = r() * Math.PI, rr = .03 + r() * .045, x = Math.cos(a) * rr * 1.25, y = -.03 - Math.sin(a) * rr * 1.15; if (Math.abs(x) > .075) continue; c.fillStyle = `rgba(70,55,50,${.12 + r() * .2})`; c.fillRect(X(x), Y(y), 1.1, 1.1); }
    for (let i = 0; i < 260; i++){ const x = (r() - .5) * .05, y = -.033 + (r() - .5) * .008; c.fillStyle = 'rgba(70,55,50,.22)'; c.fillRect(X(x), Y(y), 1, 1); } }
  c.restore();
}
HUMAN_MAT.map = HTEX; HUMAN_MAT.needsUpdate = true;

// 몸 음영: 겨드랑이·가랑이·목 아래·소매 끝을 살짝 어둡게
function qBodyAO(x, y, z){
  const ax = Math.abs(x); let k = 1;
  if (y > .7 && y < .86 && ax < .07) k *= 1 - .16 * ss(.86, .8, y) * ss(.7, .76, y) * (1 - ax / .07 * .5);
  if (y > 1.26 && y < 1.45 && ax > .11 && ax < .2) k *= 1 - .16 * ss(1.26, 1.36, y) * ss(1.45, 1.4, y);
  if (y > 1.47 && y < 1.57 && ax < .07 && z > -.02) k *= 1 - .22 * ss(1.47, 1.53, y) * ss(1.57, 1.55, y);
  if (y < .15) k *= .9 + y * .66;
  return k;
}

// 머리: 조금 키우고(1.045배), 눈은 흰자·홍채·눈꺼풀, 코는 둥글게, 얼굴 그림 덧씌움
function qHead(g, o, S, Hc, lip, dark, fem){
  const HS = 1.045, C = [0, 1.668, .006];
  const HM = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => M4(C[0] + x * HS, C[1] + y * HS, C[2] + z * HS, rx, ry, rz, sx * HS, sy * HS, sz * HS);
  const deform = (x, y, z) => { const jaw = ss(-.15, -.95, y); x *= 1 - jaw * .3; if (z > 0) z *= 1 + jaw * .08 - ss(.3, 1, y) * .05; else z *= 1.06; if (y < -.6) y *= .93; return [x * .092, y * .118, z * .104]; };
  const hg = new THREE.SphereGeometry(1, 24, 18), hp = hg.attributes.position;
  for (let i = 0; i < hp.count; i++){ const d = deform(hp.getX(i), hp.getY(i), hp.getZ(i)); hp.setXYZ(i, d[0], d[1], d[2]); }
  hg.computeVertexNormals(); g.geo(hg, HM(0, 0, 0), S, 5);
  const fg = new THREE.SphereGeometry(1, 20, 16, Math.PI / 2 - 1.05, 2.1, .6, 1.62), fp = fg.attributes.position;
  for (let i = 0; i < fp.count; i++){ const d = deform(fp.getX(i), fp.getY(i), fp.getZ(i)); fp.setXYZ(i, d[0] * 1.012, d[1] * 1.012, d[2] * 1.012 + .0007); }
  fg.computeVertexNormals();
  const u0 = ((o.face ?? (fem ? 2 : 0)) % 4) * .25;
  g.geo(fg, HM(0, 0, 0), S, 5, (x, y) => [u0 + clamp(x / .18 + .5, .01, .99) * .25, .75 + clamp((y + .098) / .2, .01, .99) * .25]);
  const lid = S.clone().multiplyScalar(.94), lash = fem ? col(0x140d0a) : col(0x2a1e18);
  for (const s of [1, -1]){
    g.geo(new THREE.SphereGeometry(1, 12, 8), HM(.035 * s, .022, .088, 0, 0, 0, .0145, .0088, .0095), col(0xf2efe8), 5);
    g.geo(new THREE.SphereGeometry(.0068, 10, 8), HM(.035 * s, .0215, .0935), col(o.eye || '#3b2416'), 5);
    g.geo(new THREE.SphereGeometry(.0031, 6, 4), HM(.035 * s, .0215, .0975), dark, 5);
    g.geo(new THREE.SphereGeometry(1, 12, 6), HM(.035 * s, .0272, .0885, -.22, 0, .05 * s, .0168, .0068, .0108), lid, 5);
    g.geo(new THREE.SphereGeometry(1, 10, 4), HM(.035 * s, .0238, .0962, -.1, 0, .05 * s, .0158, fem ? .0018 : .0012, .0046), lash, 5);
    g.geo(new THREE.SphereGeometry(1, 10, 6), HM(.035 * s, .0145, .0905, .25, 0, 0, .0145, .004, .0085), S.clone().multiplyScalar(.97), 5);
    g.geo(new THREE.SphereGeometry(1, 8, 6), HM(.091 * s, .004, -.01, 0, .2 * s, 0, .011, .027, .019), S, 5);
    g.geo(new THREE.SphereGeometry(1, 6, 4), HM(.0985 * s, .004, -.008, 0, .2 * s, 0, .004, .017, .011), S.clone().multiplyScalar(.82), 5);
  }
  g.geo(new THREE.SphereGeometry(1, 10, 8), HM(0, -.004, .095, -.32, 0, 0, .0115, .024, .0135), S, 5);
  g.geo(new THREE.SphereGeometry(1, 8, 6), HM(0, -.018, .1035, 0, 0, 0, .0105, .0085, .0085), S.clone().multiplyScalar(.99), 5);
  for (const s of [1, -1]) g.geo(new THREE.SphereGeometry(1, 6, 5), HM(.0085 * s, -.0185, .0965, 0, 0, 0, .0065, .0055, .006), S.clone().multiplyScalar(.97), 5);
  if (o.beard) g.geo(new THREE.SphereGeometry(.1, 16, 8, Math.PI * .5 - 1.25, 2.5, Math.PI * .56, Math.PI * .32), HM(0, 0, .006, 0, 0, 0, .935, 1.19, 1.045), Hc.clone().multiplyScalar(.78), 5, () => [.3, .62]);
  qHair(g, o, Hc, S, HM);
  if (o.glasses){ const gk = col(0x0c0c0c); for (const s of [1, -1]){ g.geo(new THREE.TorusGeometry(.0165, .0022, 4, 12), HM(.035 * s, .022, .1, 0, 0, 0, 1, .82, 1), gk, 5); g.geo(new THREE.BoxGeometry(.004, .005, .085), HM(.054 * s, .024, .058), gk, 5); } g.geo(new THREE.BoxGeometry(.016, .003, .003), HM(0, .025, .1), gk, 5); }
}
// 머리카락: 결 그림 + 덩어리감, 앞머리 선. 모양: short, side, curly, buzz, long, bob, bun, ponytail
function qHair(g, o, Hc, S, HM){
  const hs = o.hairStyle, uvH = (x, y, z, u, v) => [u, .505 + v * .24];
  const dome = (sc, noise, freq, col_, tilt = -.32, yOff = 0, theta = .56, part = 0) => {
    if (o.cap || o.topper){ sc = sc.map(v => v * .94); noise = 0; part = 0; }
    const sg = new THREE.SphereGeometry(.113, 26, 12, 0, Math.PI * 2, 0, Math.PI * theta), p = sg.attributes.position;
    for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), up = clamp(y / .113, 0, 1);
      let r = 1 + noise * (Math.sin(a * freq + y * 40) * .55 + Math.sin(a * freq * 2.3 - y * 70) * .3) * (.35 + .65 * (1 - up));
      if (part) r += part * Math.exp(-Math.pow((a - 1.25) * 3, 2)) * up * .9;
      p.setXYZ(i, x * r, y * r, z * r); }
    sg.computeVertexNormals(); g.geo(sg, HM(0, .027 + yOff, -.014, tilt, 0, 0, sc[0], sc[1], sc[2]), col_, 5, uvH);
  };
  const curtain = (r0, r1, y0, y1, t0, tl, col_, z = -.012) => { const cg = new THREE.CylinderGeometry(r0, r1, y0 - y1, 22, 4, true, t0, tl), p = cg.attributes.position, hh = (y0 - y1) / 2;
    for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), zz = p.getZ(i), a = Math.atan2(x, zz), low = clamp((hh - y) / (2 * hh), 0, 1), w = 1 + .05 * Math.sin(a * 9) * low;
      p.setXYZ(i, x * w, y + low * low * (.012 * Math.sin(a * 13) + .008 * Math.sin(a * 29) - .006), zz * w); }
    cg.computeVertexNormals(); g.geo(cg, HM(0, (y0 + y1) / 2, z), col_, 5, uvH); };
  const H2 = Hc.clone().multiplyScalar(.82);
  if (hs === 'short'){ dome([.97, 1.0, 1.04], .025, 7, Hc); g.geo(new THREE.SphereGeometry(1, 12, 6), HM(0, .085, .07, -.5, 0, 0, .075, .02, .03), Hc, 5, () => [.4, .6]); }
  if (hs === 'side'){ dome([.98, 1.02, 1.05], .022, 6, Hc, -.3, 0, .56, .07); g.geo(new THREE.SphereGeometry(1, 12, 6), HM(.012, .086, .066, -.45, 0, -.12, .08, .022, .034), Hc, 5, () => [.45, .6]); }
  if (hs === 'curly'){ dome([1.07, 1.08, 1.1], .085, 11, Hc, -.28, .004); }
  if (hs === 'buzz') dome([.93, .93, .99], 0, 1, Hc.clone().lerp(S, .45));
  if (hs === 'long' || hs === 'bob' || hs === 'bun' || hs === 'ponytail') dome([.98, 1.01, 1.04], .018, 6, Hc, -.3);
  if (hs === 'long'){ curtain(.112, .142, -.005, -.235, Math.PI * .3, Math.PI * 1.4, Hc); curtain(.1, .135, -.04, -.22, Math.PI * .32, Math.PI * 1.36, H2, -.018);
    for (const s of [1, -1]) g.geo(new THREE.CapsuleGeometry(.022, .12, 3, 8), HM(.088 * s, -.06, .025, .05, 0, .1 * s, 1, 1, .7), Hc, 5, () => [.5, .55]); }
  if (hs === 'bob') curtain(.113, .128, -.005, -.105, Math.PI * .26, Math.PI * 1.48, Hc);
  if (hs === 'bun') g.geo(new THREE.SphereGeometry(.044, 12, 10), HM(0, .1, -.08), Hc, 5, (x, y, z, u, v) => [u, .51 + v * .2]);
  if (hs === 'ponytail'){ g.geo(new THREE.SphereGeometry(.03, 8, 6), HM(0, .002, -.118), Hc, 5, () => [.2, .6]); g.geo(new THREE.CapsuleGeometry(.024, .13, 3, 8), HM(0, -.09, -.132, .22, 0, 0), Hc, 5, (x, y, z, u, v) => [u, .51 + v * .22]); }
  if (hs === 'cap'){ g.geo(new THREE.CylinderGeometry(.112, .118, .08, 18), HM(0, .09, -.011), col(o.hat), 5); g.geo(new THREE.BoxGeometry(.2, .014, .11), HM(0, .057, .095, .12, 0, 0), col(o.hat), 5); g.geo(new THREE.BoxGeometry(.035, .03, .01), HM(0, .09, .111), col(0xd8b54a), 5); dome([.95, .7, 1.0], 0, 1, Hc, -.32, -.03, .5); }
  if (hs === 'helmet'){ g.geo(new THREE.SphereGeometry(.132, 18, 9, 0, Math.PI * 2, 0, Math.PI * .56), HM(0, .022, -.011, 0, 0, 0, 1, 1.05, 1.08), col(0x22252b), 5); g.geo(new THREE.BoxGeometry(.2, .045, .04), HM(0, .032, .1), col(0x111111), 5); }
  if (hs === 'hood') g.geo(new THREE.SphereGeometry(.135, 18, 10, 0, Math.PI * 2, 0, Math.PI * .62), HM(0, .014, -.028, -.55, 0, 0, 1, 1.05, 1.05), col(o.top), 5);
  // 꾸미기 상점의 머리 장식: 얼굴까지 덮는 헬멧, 요리사 모자, 산타 모자
  if (hs === 'full'){
    const C = col(o.helm), D = C.clone().multiplyScalar(.72); g.geo(new THREE.SphereGeometry(.146, 24, 16), HM(0, .004, -.004, 0, 0, 0, 1, 1.12, 1.08), C, 5); g.geo(new THREE.SphereGeometry(.1495, 22, 8, Math.PI / 2 - 1.12, 2.24, Math.PI * .36, Math.PI * .27), HM(0, .004, -.002, 0, 0, 0, 1, 1.12, 1.09), col(o.visor), 5); g.geo(new THREE.CylinderGeometry(.112, .128, .05, 20), HM(0, -.142, -.004), D, 5);
    for (const s of [1, -1]) g.geo(new THREE.CylinderGeometry(.036, .036, .022, 14), HM(.146 * s, .004, -.012, 0, 0, Math.PI / 2), o.stripe ? col(o.stripe) : D, 5); if (o.stripe) g.geo(new THREE.SphereGeometry(.1485, 6, 16, Math.PI / 2 - .17, .34, 0, Math.PI * .34), HM(0, .004, -.004, 0, 0, 0, 1, 1.12, 1.08), col(o.stripe), 5), g.geo(new THREE.SphereGeometry(.1485, 6, 16, Math.PI * 1.5 - .17, .34, 0, Math.PI * .62), HM(0, .004, -.004, 0, 0, 0, 1, 1.12, 1.08), col(o.stripe), 5);
  }
  if (o.topper === 'toque'){ const C = col(0xfbfaf6); g.geo(new THREE.CylinderGeometry(.112, .108, .085, 20), HM(0, .1, -.01), C, 5); for (let i = 0; i < 7; i++){ const a = i / 7 * 6.283; g.geo(new THREE.SphereGeometry(.062, 12, 9), HM(Math.cos(a) * .068, .175, -.01 + Math.sin(a) * .068), C, 5); } g.geo(new THREE.SphereGeometry(.085, 14, 10), HM(0, .195, -.01), C, 5); }
  if (o.topper === 'pumpkin'){ const P = col(0xe8722a), D = col(0xc8561a), Y = col(0xffd83a); for (let i = 0; i < 9; i++){ const a = i / 9 * 6.283; g.geo(new THREE.SphereGeometry(.1, 14, 12), HM(Math.cos(a) * .075, .015, -.004 + Math.sin(a) * .075, 0, 0, 0, .9, 1.42, .9), i % 2 ? P : D, 5); } g.geo(new THREE.CylinderGeometry(.014, .026, .07, 8), HM(.006, .17, -.01, 0, 0, -.2), col(0x4a6a2a), 5); for (const s of [1, -1]) g.geo(new THREE.ConeGeometry(.026, .044, 3), HM(.05 * s, .04, .158, -.1, s * .3, 0), Y, 5); g.geo(new THREE.ConeGeometry(.013, .022, 3), HM(0, .012, .172), Y, 5); for (let i = -2; i <= 2; i++) g.geo(new THREE.BoxGeometry(.021, .02, .012), HM(i * .024, -.045 + Math.abs(i) * .011, .166 - Math.abs(i) * .008, 0, i * .16, i * .2), Y, 5); }
  if (o.topper === 'santa'){ const R = col(0xc0281e), C = col(0xfbfaf6); g.geo(new THREE.TorusGeometry(.107, .026, 10, 22), HM(0, .062, -.01, Math.PI / 2), C, 5); g.geo(new THREE.SphereGeometry(.108, 18, 10, 0, 6.2832, 0, Math.PI * .5), HM(0, .06, -.01), R, 5); g.geo(new THREE.ConeGeometry(.088, .2, 16), HM(.028, .2, -.035, -.28, 0, -.42), R, 5); g.geo(new THREE.ConeGeometry(.036, .13, 12), HM(.105, .235, -.075, -.2, 0, -1.9), R, 5); g.geo(new THREE.SphereGeometry(.034, 12, 9), HM(.165, .205, -.085), C, 5); }
  if (o.cap){ g.geo(new THREE.SphereGeometry(.117, 18, 8, 0, Math.PI * 2, 0, Math.PI * .5), HM(0, .044, -.01), col(o.cap), 5); g.geo(new THREE.BoxGeometry(.17, .012, .1), HM(0, .042, .1, .08, 0, 0), col(o.cap), 5); }
}
// 차 안 사람: 살색, 옷, 머리 모양이 다른 여덟 가지. n 태운 사람 수, cx 운전석의 좌우 자리(0이면 가운데, 다리까지 보인다)
const DRVK = [[0xd9a066, 0x3a3f4a, 0x1b1410, 0], [0xe8b88f, 0xa8402e, 0x3b2a1a, 1], [0x8a5a3a, 0xd8b23a, 0x14100d, 0], [0xf0c8a4, 0x2f6a8a, 0x8a5a2a, 1], [0xc58a5a, 0x4a6a3a, 0x201612, 2], [0x6a4028, 0xe6e0d4, 0x0f0c0a, 3], [0xe2ae84, 0x7a4a8a, 0x5a3a22, 0], [0xd9a066, 0x1f2f52, 0x1b1410, 4]], DRVG = new Map();
function drvGeo(n, v, cx = .4){
  const key = n + '_' + v + '_' + cx; let G = DRVG.get(key); if (G) return G; const g = new GeoBuilder(), q = LOW ? 10 : 14;
  for (let i = 0; i < n; i++){ const [sk, top, hair, st] = DRVK[v === 7 ? 7 : (v + i * 3) % 7], x = i ? -cx : cx, drv = !i, S = col(sk), T = col(top), H = col(hair), K = col(0x15120f);
    g.add(sphG(1, q, 10), M4(x, 1.2, .012, 0, 0, 0, .094, .121, .107), S); g.add(cylG(.05, .056, .12, 8), M4(x, 1.07, 0), S); g.add(boxG(.022, .03, .02), M4(x, 1.185, .118), S);
    for (const s of [-1, 1]){ g.add(sphG(.0125, 6, 5), M4(x + s * .036, 1.213, .107), K); g.add(boxG(.034, .007, .01), M4(x + s * .036, 1.24, .108, 0, 0, s * -.1), H); g.add(sphG(.02, 6, 5), M4(x + s * .094, 1.2, .005), S); }
    if (st < 2 || st === 3) g.add(sphG(.116, q, 8, 0, Math.PI * 2, 0, Math.PI * .56), M4(x, 1.229, -.012, -.36), H);
    if (st === 1) g.add(new THREE.CapsuleGeometry(.092, .13, 3, 10), M4(x, 1.12, -.055, -.1, 0, 0, 1.12, 1, .62), H);
    if (st === 2 || st === 4){ const C = col(st === 4 ? 0x16233f : 0xb8301a); g.add(sphG(.118, q, 8, 0, Math.PI * 2, 0, Math.PI * .5), M4(x, 1.236, -.006, -.1), C); g.add(boxG(.15, .012, .09), M4(x, 1.246, .125, .12), st === 4 ? K : C); if (st === 4) g.add(boxG(.04, .035, .012), M4(x, 1.285, .098, -.3), col(0xe8c23a)); g.add(sphG(.108, q, 6, 0, Math.PI * 2, Math.PI * .45, Math.PI * .22), M4(x, 1.225, -.02, -.2), H); }
    g.add(new THREE.CapsuleGeometry(.14, .2, 4, 10), M4(x, .9, -.06, -.12, 0, 0, 1.15, 1, .72), T); g.add(boxG(.05, .22, .01), M4(x, .97, .044, -.12), col(st === 4 ? 0xe8c23a : 0xf1ede4));
    for (const s of [-1, 1]){ g.add(new THREE.CapsuleGeometry(.046, .24, 3, 6), M4(x + s * .19, .98, .08, drv ? -1.15 : -.5, 0, 0), T); if (drv) g.add(sphG(.04, 8, 6), M4(x + s * .16, 1.0, .33), S);
      if (!cx){ const J = col(0x2a3140); g.add(new THREE.CapsuleGeometry(.075, .28, 3, 8), M4(x + s * .11, .71, .18, 1.5), J); g.add(new THREE.CapsuleGeometry(.055, .26, 3, 8), M4(x + s * .12, .54, .42, -.35), J); g.add(boxG(.08, .06, .2), M4(x + s * .12, .36, .53), K); } } }
  G = g.build(); const uv = G.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, .04, .04); DRVG.set(key, G); return G;
}
const DRIVER_GEO2 = drvGeo(2, 0), drvPick = c => { const v = c.police || c.type === 'swat' ? 7 : Math.floor(c.id * 977) % 7, mid = c.t.tri || c.type === 'snowmo'; return drvGeo(!mid && !c.remote && (c.police || c.id * 13 % 1 < .4) ? 2 : 1, v, mid ? 0 : .4); };
{ const uv = DRIVER_GEO.attributes.uv; if (uv) for (let i = 0; i < uv.count; i++) uv.setXY(i, .04, .04); }
