// =================== 공원과 광장 가꾸기: 둘레 나무, 꽃길, 긴 의자, 구석 쉼터 ===================
const PK_FL = [0xe84a5f, 0xffc93c, 0xf78fb3, 0xffffff, 0xb56cf0, 0xff8a3c]; let pkBud = null;
function parkMore(blk, ch){
  const { x0, x1, z0, z1 } = blk, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = mulberry32((Math.floor(x0) * 9176 ^ Math.floor(z0) * 51787) >>> 0), g = ch.det, F = ch.marks, I = SWK, home = !blk.g || blk.g === GA; if (x1 - x0 < 40 || z1 - z0 < 40) return;
  if (!pkBud){ pkBud = new THREE.SphereGeometry(1, 4, 2); }
  // 둘레를 따라 선 나무. 모퉁이와 길목은 비운다
  for (const [ax, u0, u1, v] of [[0, x0, x1, z0 + I + 2.4], [0, x0, x1, z1 - I - 2.4], [1, z0, z1, x0 + I + 2.4], [1, z0, z1, x1 - I - 2.4]]){ const m = (u0 + u1) / 2; for (let u = u0 + 9; u < u1 - 8; u += 9.2){ if (Math.abs(u - m) < 5 || r() < .12) continue; const w = u + (r() - .5) * 1.6, q = v + (r() - .5) * .8; ch.trees.push([ax ? q : w, ax ? w : q, .82 + r() * .38]); } }
  for (const s of [-1, 1]) for (const t of [-1, 1]){ for (let k = 0; k < 5; k++) ch.bushes.push([s < 0 ? x0 + I + 3 + r() * 6 : x1 - I - 3 - r() * 6, t < 0 ? z0 + I + 3 + r() * 6 : z1 - I - 3 - r() * 6, .55 + r() * .5]); }
  // 꽃길: 네 갈래 길 양옆에 색을 바꿔 가며 심는다
  const bed = (a0, a1, v, ax, c) => { const L = a1 - a0, m = (a0 + a1) / 2; g.add(UBOX, ax ? M4(v, .2, m, 0, 0, 0, 1.05, .12, L) : M4(m, .2, v, 0, 0, 0, L, .12, 1.05), 0xcfc8ba); g.add(UBOX, ax ? M4(v, .235, m, 0, 0, 0, .86, .1, L - .2) : M4(m, .235, v, 0, 0, 0, L - .2, .1, .86), 0x5a4030);
    for (let u = a0 + .3; u < a1 - .2; u += .42) for (const w of [-.23, .2]){ const p = u + (r() - .5) * .16, q = v + w + (r() - .5) * .12, h = .42 + r() * .12, X = ax ? q : p, Z = ax ? p : q; F.add(pkBud, M4(X, .33, Z, 0, r() * 3, 0, .15, .13, .15), r() < .5 ? 0x4f9a42 : 0x3f8238); F.add(pkBud, M4(X, h, Z, 0, r() * 3, 0, .1, .085, .1), PK_FL[(c + (w > 0 ? 1 : 0)) % 6]); } };
  let c = Math.floor(r() * 6); for (const s of [-1, 1]) for (const t of [-1, 1]){ bed(s < 0 ? cx - 22 : cx + 9.5, s < 0 ? cx - 9.5 : cx + 22, cz + t * 2.5, 0, c); bed(t < 0 ? cz - 22 : cz + 9.5, t < 0 ? cz - 9.5 : cz + 22, cx + s * 2.5, 1, c + 2); c++; }
  // 긴 의자: 앉아 쉬는 사람이 찾아온다
  for (const [x, z, yaw] of [[cx - 6.4, cz - 3.1, 0], [cx + 6.4, cz + 3.1, Math.PI], [cx + 3.1, cz - 6.4, -Math.PI / 2], [cx - 3.1, cz + 6.4, Math.PI / 2], [cx - 24.5, cz + 3, Math.PI], [cx + 24.5, cz - 3, 0]]){ const f = Math.abs(Math.sin(yaw)) > .5, sx = Math.sin(yaw), sz = Math.cos(yaw); (CITY.benches ||= []).push({ x, z, yaw, occ: null });
    g.add(UBOX, M4(x, .64, z, 0, 0, 0, f ? .5 : 1.8, .08, f ? 1.8 : .5), 0x9a6a3c); g.add(UBOX, M4(x - sx * .26, .95, z - sz * .26, 0, 0, 0, f ? .07 : 1.8, .42, f ? 1.8 : .07), 0x9a6a3c); for (const k of [-.75, .75]) g.add(UBOX, M4(x + (f ? 0 : k), .4, z + (f ? k : 0), 0, 0, 0, f ? .46 : .08, .46, f ? .08 : .46), 0x33373c); }
}
