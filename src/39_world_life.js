// =================== 나라마다: 국경수비대 · 정부 청사 · 지도자 관저 · 기관과 시설 · 사람 · 가축 ===================
// 간판(글자 텍스처)과 사람은 가까이 갔을 때만 만들어서 휴대폰 메모리를 아낀다.
const ABSIGN = [], _sgGeo = new THREE.PlaneGeometry(4.4, 1.4);
function absign(x, z, txt, bg, fg, rot = 0, g = null, pole = true, h = 4.2){
  if (pole){ if (g) g.add(new THREE.CylinderGeometry(.12, .12, 4.6, 6), M4(x, 2.3, z), col(0x55595e)); else { const pg = new GeoBuilder(); pg.add(new THREE.CylinderGeometry(.12, .12, 4.6, 6), M4(x, 2.3, z), col(0x55595e)); addGeo(pg); }
    XB.push({ x0: x - .2, x1: x + .2, z0: z - .2, z1: z + .2, h: 4.6 }); }
  ABSIGN.push({ x, z, txt, bg, fg, rot, h, m: null });
}
function signsFrame(px, pz){
  for (const s of ABSIGN){ const d = Math.abs(s.x - px) + Math.abs(s.z - pz);
    if (d < 420 && !s.m){ const mat = new THREE.MeshBasicMaterial({ map: signTex(s.txt, s.bg, s.fg, 384, 120) }), grp = new THREE.Group();
      for (const [ry, o] of [[s.rot, .03], [s.rot + Math.PI, -.03]]){ const m = new THREE.Mesh(_sgGeo, mat); m.position.set(Math.sin(s.rot) * o, 0, Math.cos(s.rot) * o); m.rotation.y = ry; grp.add(m); }
      grp.position.set(s.x, s.h, s.z); scene.add(grp); s.m = grp; s.mat = mat; }
    else if (d > 640 && s.m){ scene.remove(s.m); s.mat.map.dispose(); s.mat.dispose(); s.m = null; s.mat = null; } }
}
// ---------- 지도자 칭호 ----------
const LEADER = { us: '대통령', mx: '대통령', pe: '대통령', br: '대통령', uk: '총리', eu: '대통령', it: '대통령', ru: '대통령', cn: '국가주석', jp: '총리', in: '대통령', eg: '대통령', ke: '대통령', au: '총리', isl: '대통령' };
const SHOPN = ['빵집', '카페', '편의점', '옷가게', '식당', '약국', '꽃집', '서점', '전자상가', '신발가게'];
const AWN = [0xe74c3c, 0x2e86de, 0x27ae60, 0xf39c12, 0x8e44ad, 0x16a085, 0xd35400, 0xc0392b];
// ---------- 시설 도형 ----------
const FAC = {
  gov(g, x, z, P){ gBox(g, 90, .3, 60, x, .15, z + 10, 0xbdb8ae); for (const [dx, h] of [[-30, 34], [0, 46], [30, 34]]){ gBox(g, 22, h, 18, x + dx, h / 2, z - 10, P.inst); for (let k = 0; k < Math.floor(h / 4); k++) gBox(g, 22.2, .6, 18.2, x + dx, 2 + k * 4, z - 10, 0x7f9ab0); }
    gBox(g, 80, 8, 10, x, 4, z + 4, P.trim); for (let k = 0; k < 3; k++){ gCyl(g, .15, .15, 14, x - 8 + k * 8, 7, z + 26, 0xcccccc, 5); gBox(g, 3.2, 2, .06, x - 6.4 + k * 8, 13, z + 26, [0x2a6ad0, 0xf4f4f4, 0xd03a2a][k]); }
    gCyl(g, 6, 6, .8, x, .4, z + 20, 0xd8d0c0, 16); gCyl(g, 5.2, 5.2, .3, x, .85, z + 20, 0x3fa0c8, 16); xbox(x - 41, x + 41, z - 19, z + 9, 30); return 50; },
  resid(g, x, z, P){ const asian = P.house === 'court' || P.house === 'machiya';
    for (const [w, d, dx, dz] of [[80, 1, 0, -40], [1, 80, -40, 0], [1, 80, 40, 0], [32, 1, -24, 40], [32, 1, 24, 40]]){ gBox(g, w, 2.4, d, x + dx, 1.2, z + dz, 0x3a3a3a); }
    for (const s of [-1, 1]){ gBox(g, 2, 3.6, 2, x + s * 8, 1.8, z + 40, P.trim); gBox(g, 2.6, 3, 2.6, x + s * 12, 1.5, z + 44, 0xf4f4f0); }
    if (asian){ gBox(g, 40, 2, 24, x, 1, z - 8, 0xd8d0c0); gBox(g, 34, 9, 18, x, 6.5, z - 8, P.inst); gHip(g, x, 11, z - 8, 44, 7, P.roof); for (let k = 0; k < 6; k++) gCyl(g, .6, .6, 9, x - 15 + k * 6, 6.5, z + 1.4, 0xb03a2e, 8); }
    else { gBox(g, 44, 14, 22, x, 7, z - 8, 0xf6f4ee); for (let k = 0; k < 6; k++) gCyl(g, .9, 1, 12, x - 10 + k * 4, 6, z + 4, 0xf6f4ee, 10); gRoof(g, x, 12, z + 4, 4, 3.6, 24, 0xf6f4ee, true); gBox(g, 45, 1, 23, x, 14.5, z - 8, 0xdcd8d0); for (let k = 0; k < 8; k++){ gWin(g, x - 19 + k * 5.4, 4, z + 3.05, 1.6); gWin(g, x - 19 + k * 5.4, 10, z + 3.05, 1.6); } }
    gBox(g, 50, .1, 28, x, .05, z + 22, 0x5f9a45); gBox(g, 6, .12, 30, x, .06, z + 24, 0xd8d0c0); xbox(x - 22, x + 22, z - 19, z + 3, 15); return 46; },
  courthouse(g, x, z, P){ gBox(g, 40, 3, 26, x, 1.5, z, 0xd8d4cc); gBox(g, 32, 18, 18, x, 12, z - 3, 0xe8e4dc); for (let k = 0; k < 8; k++) gCyl(g, 1, 1.1, 15, x - 14 + k * 4, 10.5, z + 7.5, 0xf2eee6, 12); gRoof(g, x, 18, z + 7.5, 4, 6, 34, 0xe8e4dc, true); gBox(g, 6, 1.6, .3, x, 16, z + 9.6, 0xd8b04a); xbox(x - 16, x + 16, z - 12, z + 9, 24); return 26; },
  policehq(g, x, z, P){ gBox(g, 18, 40, 18, x, 20, z, 0x3a5a8a); for (let k = 0; k < 10; k++) gBox(g, 18.2, .5, 18.2, x, 2 + k * 4, z, 0x9ab0d0); gBox(g, 14, .3, 14, x, 40.2, z, 0x555555); gCyl(g, 5, 5, .1, x, 40.4, z, 0xf2c230, 20); gBox(g, 30, 8, 14, x + 20, 4, z + 6, 0x2a4a7a); gBox(g, 18, 1.4, .3, x, 36, z + 9.1, 0xf4f4f4); xbox(x - 9, x + 35, z - 9, z + 13, 40); return 30; },
  fire(g, x, z, P){ gBox(g, 30, 9, 16, x, 4.5, z, 0xa8402e); for (let k = 0; k < 3; k++){ gBox(g, 7, 6, .3, x - 9 + k * 9, 3, z + 8.05, 0xd03a2a); for (let s = 0; s < 4; s++) gBox(g, 7, .1, .32, x - 9 + k * 9, 1 + s * 1.4, z + 8.1, 0x8a2a1a); } gBox(g, 6, 18, 6, x + 18, 9, z - 3, 0xa8402e); gBox(g, 6.6, 1, 6.6, x + 18, 18.5, z - 3, 0x5a5a5a);
    for (let k = 0; k < 2; k++){ gBox(g, 2.6, 2.4, 7, x - 9 + k * 9, 1.3, z + 13, 0xd8261e); gBox(g, 2.2, .8, 5, x - 9 + k * 9, 2.9, z + 12.4, 0xcccccc); } xbox(x - 15, x + 21, z - 8, z + 8, 18); return 24; },
  post(g, x, z, P){ gBox(g, 20, 7, 14, x, 3.5, z, 0xf4ecd8); gBox(g, 20.2, 1.2, 14.2, x, 5.6, z, 0xd03a2a); gBox(g, 4, 3, .2, x, 1.5, z + 7.05, 0x3a3226); for (const s of [-1, 1]){ gCyl(g, .5, .5, 1.6, x + s * 5, .8, z + 9, 0xd03a2a, 10); gSph(g, x + s * 5, 1.6, z + 9, .5, .3, .5, 0xd03a2a, 8); } xbox(x - 10, x + 10, z - 7, z + 7, 7); return 14; },
  hospital(g, x, z, P){ gBox(g, 40, 30, 20, x, 15, z, 0xf6f6f4); for (let k = 0; k < 7; k++) gBox(g, 40.2, .8, 20.2, x, 3 + k * 4, z, 0x8ec6e0); gBox(g, 2.4, 8, .3, x, 24, z + 10.1, 0xd02020); gBox(g, 8, 2.4, .3, x, 24, z + 10.1, 0xd02020); gCyl(g, 6, 6, .1, x, 30.1, z, 0x555555, 20); gBox(g, 6, 3.6, 6, x + 26, 1.8, z + 8, 0xf6f6f4); gBox(g, 6.4, .4, 6.4, x + 26, 3.8, z + 8, 0xd02020); xbox(x - 20, x + 29, z - 10, z + 11, 30); return 28; },
  tv(g, x, z, P){ gBox(g, 28, 10, 18, x, 5, z, 0xd8dce0); gCyl(g, 1.6, 3.2, 70, x + 22, 35, z, 0xe8e8e8, 10); gSph(g, x + 22, 52, z, 5, 4, 5, 0xc0392b, 14); gCyl(g, .3, .3, 16, x + 22, 78, z, 0xdddddd, 5); for (let k = 0; k < 6; k++) gBox(g, .5, .5, .5, x + 22, 72 + k * 2, z, k % 2 ? 0xffffff : 0xd02020); xbox(x - 14, x + 26, z - 9, z + 9, 70); return 30; },
  power(g, x, z, P){ for (const s of [-1, 1]){ gCyl(g, 11, 15, 22, x + s * 22, 11, z - 8, 0xbec4c8, 20); gCyl(g, 12, 11, 18, x + s * 22, 31, z - 8, 0xbec4c8, 20); } gBox(g, 30, 14, 16, x, 7, z + 16, 0x8a9098); gCyl(g, 2, 2.6, 46, x + 18, 23, z + 18, 0xd8dce0, 10); for (let k = 0; k < 3; k++) gCyl(g, 2.1, 2.1, 2, x + 18, 34 + k * 5, z + 18, 0xd03a2a, 10);
    xbox(x - 37, x + 37, z - 23, z + 7, 40); xbox(x - 15, x + 21, z + 8, z + 24, 14); return 40; },
  gas(g, x, z, P){ gBox(g, 24, .8, 14, x, 6.4, z, 0xf4f4f4); gBox(g, 24.2, .6, 14.2, x, 6, z, 0xd03a2a); for (const [a, b] of [[-10, -5], [10, -5], [-10, 5], [10, 5]]) gBox(g, .5, 6, .5, x + a, 3, z + b, 0xcccccc);
    for (let k = 0; k < 4; k++){ gBox(g, 1, 1.8, .8, x - 7.5 + k * 5, .9, z, 0x2e86de); gBox(g, 1.2, .2, 1, x - 7.5 + k * 5, 1.9, z, 0xf4f4f4); } gBox(g, 12, 4, 8, x, 2, z - 14, 0xf4f0e6); gBox(g, 12.2, .8, 8.2, x, 4.2, z - 14, 0x27ae60); gBox(g, .2, .1, 20, x, .06, z + 2, 0xf4f4f4); xbox(x - 6, x + 6, z - 18, z - 10, 4); return 18; },
  hotel(g, x, z, P){ gBox(g, 22, 56, 18, x, 28, z, P.inst); for (let k = 0; k < 13; k++) gBox(g, 22.2, .5, 18.2, x, 3 + k * 4.2, z, 0x6a8ab0); gBox(g, 14, 2.4, .4, x, 53, z + 9.2, 0xd8b04a); gBox(g, 30, 6, 10, x, 3, z + 14, P.trim); gBox(g, 14, .3, 8, x + 22, .15, z + 16, 0x3fb0d8); gBox(g, 15, .4, 9, x + 22, .05, z + 16, 0xe8e0d0); xbox(x - 15, x + 15, z - 9, z + 19, 56); return 34; },
  mall(g, x, z, P){ gBox(g, 70, 14, 36, x, 7, z, 0xe8e6e0); gBox(g, 20, 12, .4, x, 6, z + 18.05, 0x7fb6d9); gBox(g, 72, 1.6, 38, x, 14.8, z, P.trim); gBox(g, 24, 3, .5, x, 16.5, z + 18.3, 0xd03a2a);
    gBox(g, 70, .06, 30, x, .03, z + 36, 0x4a4d52); for (let k = 0; k < 14; k++) gBox(g, .2, .07, 6, x - 32 + k * 5, .06, z + 30, 0xf4f4f4); for (let k = 0; k < 14; k++) gBox(g, .2, .07, 6, x - 32 + k * 5, .06, z + 42, 0xf4f4f4); xbox(x - 35, x + 35, z - 18, z + 18, 15); return 54; },
  shops(g, x, z, P, A){ const n = 8; for (let k = 0; k < n; k++){ const sx = x - 35 + k * 10, c = P.walls[k % P.walls.length]; gBox(g, 9.4, 7, 9, sx, 3.5, z, c); gBox(g, 7, 3.2, .2, sx, 1.7, z + 4.55, 0x7fb6d9); gRoof(g, sx, 3.6, z + 5.6, 2.4, .8, 9.2, AWN[k % AWN.length], true); gBox(g, 9.4, .5, 9.2, sx, 7.25, z, P.trim);
      absign(sx, z + 4.75, SHOPN[(k + (A.key.charCodeAt(0) % 3)) % SHOPN.length], '#1a1a1a', '#ffe8a0', 0, null, false, 5.6); } gBox(g, 84, .06, 8, x, .03, z + 9, 0xc8c0b0); xbox(x - 40, x + 40, z - 4.5, z + 4.5, 7); return 46; },
  apts(g, x, z, P){ for (let k = 0; k < 4; k++){ const ax = x - 24 + (k % 2) * 48, az = z - 14 + Math.floor(k / 2) * 30, h = 24 + ((k * 7) % 3) * 8; gBox(g, 16, h, 12, ax, h / 2, az, k % 2 ? P.inst : 0xe8e4dc); for (let f = 0; f < Math.floor(h / 3); f++) gBox(g, 16.2, .4, 12.2, ax, 1.6 + f * 3, az, 0x8a9aa8); gBox(g, 16.4, 1, 12.4, ax, h + .5, az, P.roof); xbox(ax - 8, ax + 8, az - 6, az + 6, h); }
    gBox(g, 14, .1, 10, x, .05, z + 1, 0xc8945a); gBox(g, 3, 2.6, .3, x - 3, 1.3, z, 0xe74c3c); gBox(g, .3, 3, 4, x + 3, 1.5, z + 1, 0x2e86de, .5); return 44; },
  park(g, x, z, P, A){ gCyl(g, 40, 40, .12, x, .06, z, 0x5f9a45, 24); for (const a of [0, Math.PI / 2]) gBox(g, 80, .14, 3, x, .07, z, 0xd8ccb0, 0, a); gCyl(g, 5, 5, .9, x, .45, z, 0xd8d0c0, 16); gCyl(g, 4.2, 4.2, .3, x, .95, z, 0x3fa0c8, 16); gCyl(g, .3, .5, 3, x, 2, z, 0xd8d0c0, 8);
    for (let k = 0; k < 8; k++){ const a = k / 8 * 6.283 + .4; gBox(g, 2.4, .5, .8, x + Math.cos(a) * 12, .6, z + Math.sin(a) * 12, 0x8a5a32, 0, -a); if (A.tree) TREES[A.tree](g, x + Math.cos(a) * 28, z + Math.sin(a) * 28, 1); } return 42; },
  embassy(g, x, z, P){ gBox(g, 24, 10, 16, x, 5, z, 0xf4f2ec); gBox(g, 24.4, 1, 16.4, x, 10.4, z, 0x2a4a7a); gBox(g, 4, 4, .3, x, 2, z + 8.1, 0x2a2a2a); gCyl(g, .12, .12, 12, x + 10, 6, z + 12, 0xcccccc, 5);
    gBox(g, 3.4, 2.2, .06, x + 11.7, 11, z + 12, 0xf4f4f4); gCyl(g, .55, .55, .07, x + 11.7, 11, z + 12.04, 0xd02030, 12, Math.PI / 2); for (const [w, d, dx, dz] of [[34, .4, 0, 18], [.4, 36, -17, 0], [.4, 36, 17, 0]]) gBox(g, w, 1.6, d, x + dx, .8, z + dz, 0x555555); xbox(x - 12, x + 12, z - 8, z + 8, 11); return 22; },
  base(g, x, z, P){ for (const [w, d, dx, dz] of [[100, .4, 0, -40], [100, .4, 0, 40], [.4, 80, -50, 0], [.4, 80, 50, 0]]) gBox(g, w, 3, d, x + dx, 1.5, z + dz, 0x6a6a5a);
    for (let k = 0; k < 4; k++){ gBox(g, 30, 5, 9, x - 20 + (k % 2) * 40, 2.5, z - 20 + Math.floor(k / 2) * 18, 0x6b7a4a); gRoof(g, x - 20 + (k % 2) * 40, 5, z - 20 + Math.floor(k / 2) * 18, 9.4, 2, 30.4, 0x4a5a3a, true); xbox(x - 35 + (k % 2) * 40, x - 5 + (k % 2) * 40, z - 24.5 + Math.floor(k / 2) * 18, z - 15.5 + Math.floor(k / 2) * 18, 7); }
    for (const [a, b] of [[-46, -36], [46, 36]]){ for (const [p, q] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) gBox(g, .3, 10, .3, x + a + p, 5, z + b + q, 0x5a5a4a); gBox(g, 4.4, 2.4, 4.4, x + a, 11, z + b, 0x6b7a4a); }
    gCyl(g, 8, 8, .1, x, .06, z + 22, 0x555555, 20); gBox(g, 6, .12, 1, x, .1, z + 22, 0xf4f4f4); xbox(x - 50, x + 50, z - 40.4, z - 39.6, 3); xbox(x - 50, x + 50, z + 39.6, z + 40.4, 3); xbox(x - 50.4, x - 49.6, z - 40, z + 40, 3); xbox(x + 49.6, x + 50.4, z - 40, z + 34, 3); return 58; },
  zoo(g, x, z, P){ for (const [cx, cz] of [[-30, -25], [30, -25], [-30, 25], [30, 25]]){ for (const [w, d, dx, dz] of [[44, .3, 0, -18], [44, .3, 0, 18], [.3, 36, -22, 0], [.3, 36, 22, 0]]) gBox(g, w, 1.8, d, x + cx + dx, .9, z + cz + dz, 0x8a6a3a); gBox(g, 40, .08, 32, x + cx, .04, z + cz, 0x8aa25a); }
    gBox(g, 16, 6, 3, x, 3, z + 50, 0x6a8a3a); gRoof(g, x, 6, z + 50, 4, 3, 17, 0x8a5a32, true); return 60; },
  border(g, x, z, P, A, o){ const R = o.rot || 0, cs = Math.cos(R), sn = Math.sin(R), at = (u, v) => [x + u * cs + v * sn, z - u * sn + v * cs];
    for (const s of [-1, 1]){ const [bx, bz] = at(s * 9, s * 6); gBox(g, 4, 3.2, 4, bx, 1.6, bz, 0xf4f4f0); gBox(g, 4.4, .5, 4.4, bx, 3.45, bz, 0x2a4a7a); gBox(g, 4.1, 1.2, 4.1, bx, 2.1, bz, 0x7fb6d9); xbox(bx - 2.2, bx + 2.2, bz - 2.2, bz + 2.2, 3.6); }
    if (!o.gate){ const [ax, az] = at(0, 0); gBox(g, R ? .4 : 14, .5, R ? 14 : .4, ax, 1.1, az, 0xd02020); for (let k = 0; k < 4; k++){ const [px, pz] = at(-5.25 + k * 3.5, 0); gBox(g, R ? .42 : 1.2, .52, R ? 1.2 : .42, px, 1.1, pz, 0xf4f4f4); } }
    for (const s of [-1, 1]){ const [fx, fz] = at(s * 16, 0); gCyl(g, .12, .12, 9, fx, 4.5, fz, 0xcccccc, 5); gBox(g, 2.6, 1.6, .06, fx + 1.3, 8.2, fz, s < 0 ? 0x2a6ad0 : 0x27ae60); }
    const [tx, tz] = at(0, -16); for (const [p, q] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) gBox(g, .3, 9, .3, tx + p, 4.5, tz + q, 0x6a6a5a); gBox(g, 4.4, 2.6, 4.4, tx, 10.3, tz, 0x6b7a4a); gBox(g, 5, .4, 5, tx, 11.8, tz, 0x4a5a3a);
    for (let k = 0; k < 6; k++){ const [cx, cz] = at(-14 + k * 5.6, 5.5); gBox(g, 2, 1, 1, cx, .5, cz, 0xb8b4aa); } return 22; },
};
const FAC_NAME = { gov: n => `${n} 정부 청사`, courthouse: n => `${n} 대법원`, policehq: n => `${n} 경찰청`, fire: n => `${n} 소방서`, post: n => `${n} 우체국`, hospital: n => `${n} 종합병원`, tv: n => `${n} 방송국`, power: n => `${n} 발전소`, gas: n => `${n} 주유소`, hotel: n => `${n} 그랜드 호텔`,
  mall: n => `${n} 쇼핑몰`, shops: n => `${n} 상점가`, apts: n => `${n} 아파트 단지`, park: n => `${n} 중앙 공원`, embassy: () => '우리나라 대사관', base: n => `${n} 군 기지`, zoo: n => `${n} 동물원` };
const ZOO_C = new Set(['us', 'cn', 'jp', 'au', 'eu']);
// ---------- 가축 ----------
Object.assign(ANIM_GEO, {
  cow(g){ const W = 0xf2f0ea, K = 0x2a2522; gSph(g, 0, 1.25, 0, .55, .55, 1.0, W); gSph(g, .3, 1.35, .2, .25, .3, .4, K, 8); gSph(g, -.25, 1.2, -.4, .3, .3, .3, K, 8); gSph(g, 0, 1.4, 1.05, .28, .3, .4, W, 10); gBox(g, .32, .2, .2, 0, 1.28, 1.42, 0xe8a8a0); for (const s of [-1, 1]) gCone(g, .05, .22, s * .2, 1.72, 1.0, 0xe8e0c8, 5); for (const [a, b] of [[-.3, -.65], [.3, -.65], [-.3, .65], [.3, .65]]) gBox(g, .16, 1, .16, a, .5, b, W); },
  sheep(g){ const W = 0xf4f2ea; gSph(g, 0, .75, 0, .45, .42, .6, W, 10); gSph(g, 0, .85, .6, .18, .2, .26, 0x2a2522, 8); for (const [a, b] of [[-.2, -.35], [.2, -.35], [-.2, .35], [.2, .35]]) gBox(g, .1, .55, .1, a, .27, b, 0x2a2522); },
  chicken(g){ gSph(g, 0, .3, 0, .18, .18, .24, 0xf4f4f0, 8); gSph(g, 0, .48, .17, .1, .11, .1, 0xf4f4f0, 8); gBox(g, .03, .08, .09, 0, .6, .17, 0xd02020); g.add(new THREE.ConeGeometry(.03, .08, 5), M4(0, .47, .29, Math.PI / 2, 0, 0), col(0xf0a020)); for (const s of [-1, 1]) gBox(g, .03, .14, .03, s * .06, .07, 0, 0xf0a020); },
  horse(g){ const C = 0x7a4a2a; gSph(g, 0, 1.45, 0, .42, .5, 1.0, C); gBeam(g, 0, 1.6, .8, 0, 2.3, 1.15, .3, C); gSph(g, 0, 2.3, 1.35, .16, .2, .4, C); gBox(g, .08, .5, .7, 0, 2.1, .9, 0x2a1a10, -.5); for (const [a, b] of [[-.22, -.65], [.22, -.65], [-.22, .65], [.22, .65]]) gBox(g, .13, 1.25, .13, a, .62, b, C); gBeam(g, 0, 1.5, -.95, 0, .9, -1.3, .12, 0x2a1a10); },
});
Object.assign(ANIM_SPD, { cow: .8, sheep: 1, chicken: .9, horse: 2.4 });
const FARM = { us: ['cow', 'horse'], mx: ['horse', 'chicken'], pe: ['sheep', 'chicken'], br: ['cow', 'chicken'], uk: ['sheep', 'horse'], eu: ['cow', 'sheep'], it: ['sheep', 'chicken'], ru: ['horse', 'cow'], cn: ['chicken', 'cow'], jp: ['chicken', 'horse'], in: ['cow', 'chicken'], eg: ['chicken', 'horse'], ke: ['cow', 'sheep'], au: ['sheep', 'cow'], isl: ['chicken', 'chicken'] };
// ---------- 나라마다 짓기 (38의 buildCountryMore 안에서 호출) ----------
const LIFE_SITES = [];
function buildCountryLife(A, ap, g, rng){
  const P = PAL[A.key], c0 = A.cities[0]; if (!P) return;
  const site = (name, x, z, r, kind, extra) => { const s = { A, name, x, z, r, kind, ...extra }; SITES.push(s); LIFE_SITES.push(s); A.res.push({ x, z, r }); return s; };
  const near = c0 ? { x: c0.cx, z: c0.cz, r: c0.n * 40 + 700 } : null, cn = c0 ? c0.name : A.name;
  const list = [['gov', 54, A.name], ['resid', 50, A.name], ['courthouse', 30, A.name], ['policehq', 34, A.name], ['fire', 28, cn], ['post', 18, cn], ['hospital', 32, cn], ['tv', 34, A.name], ['power', 44, A.name], ['gas', 22, cn], ['hotel', 36, cn], ['mall', 56, cn],
    ['shops', 48, cn], ['shops', 48, cn], ['apts', 48, cn], ['apts', 48, cn], ['park', 44, cn], ['embassy', 26, ''], ['base', 62, A.name], ...(ZOO_C.has(A.key) ? [['zoo', 66, cn]] : [])];
  for (const [kind, R, nm] of list){ if (A.skip && A.skip.has(kind)) continue; const p = freeIn(A, R, rng, kind === 'power' || kind === 'base' ? null : near) || freeIn(A, R, rng, null); if (!p) continue;
    const rad = FAC[kind](g, p.x, p.z, P, A, {}) || R; let name = kind === 'resid' ? `${A.name} ${LEADER[A.key]} 관저` : FAC_NAME[kind](nm);
    if (kind === 'shops') name = `${cn} ${['중앙', '시장', '역 앞', '골목'][Math.floor(rng() * 4)]} 상점가`;
    absign(p.x - 8, p.z + rad * .55 + 6, name, kind === 'embassy' ? '#1a3a7a' : kind === 'base' || kind === 'policehq' ? '#203040' : '#1a2a4a', '#ffffff', 0, g);
    const s = site(name, p.x, p.z, rad + 6, 'fac', { fk: kind });
    if (kind === 'zoo'){ const mat = HERD_MAT; for (const [k2, cx, cz] of [['giraffe', -30, -25], ['zebra', 30, -25], ['elephant', -30, 25], [A.key === 'au' ? 'kangaroo' : A.key === 'cn' ? 'panda' : 'penguin', 30, 25]]) buildHerd(k2, 3, p.x + cx, p.z + cz, 14, mat).pen = { x0: p.x + cx - 20, x1: p.x + cx + 20, z0: p.z + cz - 16, z1: p.z + cz + 16 }; }
    if (kind === 'resid'){ s.leader = LEADER[A.key]; const lx = p.x, lz = p.z + 6; addInter(lx, lz + 3.5, `🤝 ${A.name} ${LEADER[A.key]}과(와) 악수하기`, () => meetLeader(A), 0xffd27a, 2.6); s.lx = lx; s.lz = lz; } }
  // 국경 검문소 · 해안 경비대
  for (const b of BORDERS) if (b.a === A.key){ const s = site(b.name, b.x, b.z, 26, 'border', { rot: b.rot }); FAC.border(g, b.x, b.z, P, A, { rot: b.rot, gate: true }); absign(b.x + (b.rot ? 0 : 20), b.z + (b.rot ? 20 : 8), b.name, '#203040', '#ffffff', b.rot ? Math.PI / 2 : 0, g); }
  if (!BORDERS.some(b => b.a === A.key || b.b === A.key) && A.key !== 'aq' && c0 && !(A.skip && A.skip.has('coast'))){ const L = A.land, cands = [[c0.cx, L.z1 - 60, 0], [c0.cx, L.z0 + 60, 0], [L.x0 + 60, c0.cz, Math.PI / 2], [L.x1 - 60, c0.cz, Math.PI / 2]].sort((a, b) => Math.hypot(a[0] - c0.cx, a[1] - c0.cz) - Math.hypot(b[0] - c0.cx, b[1] - c0.cz));
    for (const [x, z, rot] of cands){ if (A.res.some(q => Math.hypot(x - q.x, z - q.z) < q.r + 30) || gridAt(x, z, 40) || mountY(x, z) > -3) continue; const nm = `${A.name} 해안 경비대 초소`; FAC.border(g, x, z, P, A, { rot }); absign(x + (rot ? 0 : 20), z + (rot ? 20 : 8), nm, '#203040', '#ffffff', rot ? Math.PI / 2 : 0, g); site(nm, x, z, 26, 'border', { rot }); break; } }
  // 마을 옆 가축
  const fk = FARM[A.key]; if (fk) for (const s of SITES) if (s.A === A && s.kind === 'village'){ const k2 = fk[(Math.floor(s.x) & 1)], ox = s.x + s.r + 24, oz = s.z; if (onLand(ox, oz, 20) && !gridAt(ox, oz, 30) && !A.res.some(q => Math.hypot(ox - q.x, oz - q.z) < q.r)){ buildHerd(k2, k2 === 'chicken' ? 10 : 6, ox, oz, 18, HERD_MAT); A.res.push({ x: ox, z: oz, r: 22 }); } }
}
const HERD_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
const BORDERS = [
  { a: 'us', b: 'mx', x: 15500, z: -2000, rot: 0, name: '미국–멕시코 국경 검문소' },
  { a: 'pe', b: 'br', x: 15500, z: 9800, rot: Math.PI / 2, name: '페루–브라질 국경 검문소' },
  { a: 'eg', b: 'ke', x: -18000, z: 4000, rot: 0, name: '이집트–케냐 국경 검문소' },
  { a: 'eu', b: 'it', x: -17500, z: -7000, rot: 0, name: '프랑스–이탈리아 국경 검문소' },
  { a: 'it', b: 'cn', x: -14500, z: -6250, rot: Math.PI / 2, name: '이탈리아–중국 국경 검문소' },
];
const LEADER_MET = new Set();
function meetLeader(A){ const t = LEADER[A.key]; showCenter(`🤝 ${A.name} ${t}`, `"${A.greet.split(' (')[0]} 우리나라에서 온 손님이군요. ${A.name}에 온 걸 환영해요!"`, 'win', 3.4); sfx('mission');
  if (!LEADER_MET.has(A.key)){ LEADER_MET.add(A.key); player.money += 500; notify(`${A.name} ${t}을(를) 만났어요 · +$500`, 2.6); if (LEADER_MET.size >= 5) achieve('summit'); } }
ACH.push(['summit', '정상 외교', '다섯 나라 지도자와 악수하기'], ['border5', '국경 통과', '국경 검문소 다섯 곳 지나가기']);
// ---------- 사람: 가까이 가면 나타난다 ----------
const POP_KINDS = { shops: 6, mall: 5, park: 6, village: 5, gov: 4, station: 0, hotel: 3, gas: 2, hospital: 3, post: 2, apts: 5, market: 5, embassy: 2, courthouse: 2, inst: 3 };
const BORDER_SEEN = new Set();
function popSite(s){
  s.pop = []; const R = Math.min(s.r, 40), add = h => { h.mission = 'site'; s.pop.push(h); return h; };
  if (s.kind === 'border'){ const cs = Math.cos(s.rot || 0), sn = Math.sin(s.rot || 0); for (const [u, v] of [[-6, 3], [6, -3], [-12, -1], [12, 1]]){ const x = s.x + u * cs + v * sn, z = s.z - u * sn + v * cs, q = add(armSoldier(spawnAs('army', 'cop', x, z, { route: false }), 'rifle', 200)); q.state = 'loiter'; q.home = { x, z }; q.yaw = s.rot || 0; } return; }
  if (s.fk === 'base' || s.fk === 'policehq'){ for (let k = 0; k < 4; k++){ const x = s.x + RR(-R, R) * .6, z = s.z + R * .8 + RR(-4, 4), q = add(s.fk === 'base' ? armSoldier(spawnAs('army', 'cop', x, z, { route: false }), 'rifle', 200) : spawnHuman('cop', x, z, { route: false })); q.state = 'loiter'; q.home = { x, z }; } return; }
  if (s.fk === 'resid'){ const h = add(spawnAs('pres', 'civ', s.lx, s.lz, { route: false })); h.president = true; h.state = 'pres'; h.yaw = 0;
    for (const [ox, oz] of [[-3, 1], [3, 1], [-8, 10], [8, 10]]){ const q = add(armSoldier(spawnAs('guard', 'cop', s.lx + ox, s.lz + oz, { route: false }), 'pistol', 180)); q.state = 'loiter'; q.home = { x: s.lx + ox, z: s.lz + oz }; } return; }
  const n = POP_KINDS[s.fk] ?? POP_KINDS[s.kind] ?? 0; for (let k = 0; k < n; k++){ const a = rand() * 6.283, d = R * (.6 + rand() * .5), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (!onLand(x, z, 1)) continue; const q = add(spawnHuman('civ', x, z, { route: false })); q.state = 'loiter'; q.home = { x, z }; }
}
function unpopSite(s){ for (const h of s.pop || []){ h.mission = null; h.president = false; const i = humans.indexOf(h); if (i >= 0 && !h.dead){ scene.remove(h.group); humans.splice(i, 1); } } s.pop = null; }
function lifeFrame(px, pz){
  let alive = 0; for (const s of LIFE_SITES) if (s.pop) alive++;
  for (const s of SITES){ if (s.kind === 'lm') continue; const d = Math.hypot(s.x - px, s.z - pz);
    if (!s.pop && d < 200 && alive < 6){ popSite(s); alive++; if (!LIFE_SITES.includes(s)) LIFE_SITES.push(s); }
    else if (s.pop && d > 360) unpopSite(s);
    if (s.kind === 'border' && d < 30 && !BORDER_SEEN.has(s.name)){ BORDER_SEEN.add(s.name); showBanner('🛂 ' + s.name, W.stars > 0 ? '수배 중이에요! 국경수비대가 막아요' : '여권 확인 완료 · 좋은 여행 되세요', W.stars > 0 ? '' : 'win'); if (BORDER_SEEN.size >= 5) achieve('border5'); } }
}
// 동물원 동물은 울타리 안에서만
const herdFrameWL = herdFrame;
herdFrame = function(dt, px, pz){ for (const H of HERDS){ const near = Math.abs(H.hx - px) < H.R + 900 && Math.abs(H.hz - pz) < H.R + 900; if (H.m.visible !== near) H.m.visible = near; } herdFrameWL(dt, px, pz);
  for (const H of HERDS) if (H.pen) for (const a of H.list){ a.x = clamp(a.x, H.pen.x0 + 2, H.pen.x1 - 2); a.z = clamp(a.z, H.pen.z0 + 2, H.pen.z1 - 2); } };
let lifeT = 0;
const updateExtrasWL = updateExtras;
updateExtras = function(dt){ updateExtrasWL(dt); lifeT -= dt; if (lifeT > 0) return; lifeT = .7; try { const p = nowPos(); signsFrame(p.x, p.z); lifeFrame(p.x, p.z); } catch (e){ if (!lifeFrame.err){ lifeFrame.err = 1; console.warn('life', e); } } };
const extraSnapWL = extraSnap;
extraSnap = function(){ return { ...extraSnapWL(), ldr: [...LEADER_MET], bdr: [...BORDER_SEEN] }; };
const extrasInitWL = extrasInit;
extrasInit = function(d){ extrasInitWL(d); if (d){ if (Array.isArray(d.ldr)) for (const k of d.ldr) LEADER_MET.add(k); if (Array.isArray(d.bdr)) for (const k of d.bdr) BORDER_SEEN.add(k); } };
const storyMapIconWL = storyMapIcon;
storyMapIcon = function(icon){ storyMapIconWL(icon); for (const s of SITES){ if (s.kind === 'border') icon(s.x, s.z, '🛂', '#203040', 9); else if (s.fk === 'resid' || s.fk === 'gov') icon(s.x, s.z, '★', '#c0392b', 10); } };
TIPS.push('나라마다 대통령·총리 관저가 있어요. 찾아가서 악수하면 환영 인사를 받아요.', '국경 검문소에는 국경수비대가 있어요. 수배 중이면 조심하세요.', '상점가·공원·마을에 가면 사람들이 모여 있어요.');
