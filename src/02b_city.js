function signTex(txt, bg, fg, w = 512, h = 160){
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg;
  let fs = h * .55; g.font = `900 ${fs}px "Black Han Sans","Noto Sans KR",sans-serif`;
  const tw = g.measureText(txt).width; if (tw > w * .9){ fs *= w * .9 / tw; g.font = `900 ${fs}px "Black Han Sans","Noto Sans KR",sans-serif`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const POI = {};
function buildSigns(){
  const put = (blkKey, txt, bg, fg, extra) => {
    const b = blocks.find(k => k.bi + ',' + k.bj === blkKey), B = b.bld[0];
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(14, 4.4), new THREE.MeshBasicMaterial({ map: signTex(txt, bg, fg) }));
    mesh.position.set((B.x0 + B.x1) / 2, Math.min(B.h - 3, 12), B.z1 + .08); scene.add(mesh);
    return { x: (B.x0 + B.x1) / 2, z: b.z1 - 2, b };
  };
  POI.hosp = put(HOSP, '+ 시립병원', '#f4f7f5', '#14945a');
  POI.garage = put(GARAGE, '정비소 · 차량 인수', '#1b1b1f', '#ffb347');
  POI.garage.z = RC[GARAGE.split(',')[1] * 1 + 1] - LANE; // 정비소 앞 도로
  for (const k of GANG){ const b = blocks.find(q => q.bi + ',' + q.bj === k); const B = b.bld[0]; if (!B) continue;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 3.2), new THREE.MeshBasicMaterial({ map: signTex('VIPERS', '#2a1036', '#ff3b8d'), transparent: true, opacity: .92 }));
    m.position.set(B.x0 - .08, 4, (B.z0 + B.z1) / 2); m.rotation.y = -Math.PI / 2; scene.add(m); }
}

// ---------- 충돌·광선 ----------
const _xbH = { n: -1, m: new Map(), big: [] };   // XB 격자 색인 (상자가 많아져도 빠르게)
function xbHash(){ _xbH.n = XB.length; _xbH.m.clear(); _xbH.big = [];
  for (const B of XB){ const i0 = Math.floor((B.x0 - 30) / 200), i1 = Math.floor((B.x1 + 30) / 200), j0 = Math.floor((B.z0 - 30) / 200), j1 = Math.floor((B.z1 + 30) / 200);
    if ((i1 - i0 + 1) * (j1 - j0 + 1) > 64){ _xbH.big.push(B); continue; }
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++){ const k = i * 100003 + j; let L = _xbH.m.get(k); if (!L) _xbH.m.set(k, L = []); L.push(B); } } }
function bldNear(x, z, out){
  out.length = 0; const g = gridAt(x, z, 90);
  if (g){ const bi = g.bix(x), bj = g.biz(z); for (let i = bi - 1; i <= bi + 1; i++) for (let j = bj - 1; j <= bj + 1; j++){ const b = g.blockAt(i, j); if (b) for (const B of b.bld) out.push(B); } }
  if (_xbH.n !== XB.length) xbHash();
  const L = _xbH.m.get(Math.floor(x / 200) * 100003 + Math.floor(z / 200));
  if (L) for (const B of L) if (x > B.x0 - 30 && x < B.x1 + 30 && z > B.z0 - 30 && z < B.z1 + 30) out.push(B);
  for (const B of _xbH.big) if (x > B.x0 - 30 && x < B.x1 + 30 && z > B.z0 - 30 && z < B.z1 + 30) out.push(B);
  return out;
}
const _near = [];
// 원(반지름 r) vs 건물 밀어내기. 반환: 충돌 법선 or null
function collideCircle(p, r){
  let hit = null;
  bldNear(p.x, p.z, _near);
  for (const B of _near){
    const cx = clamp(p.x, B.x0, B.x1), cz = clamp(p.z, B.z0, B.z1);
    let dx = p.x - cx, dz = p.z - cz; const dd = dx * dx + dz * dz;
    if (dd < r * r){
      if (dd > 1e-8){ const d = Math.sqrt(dd); dx /= d; dz /= d; p.x = cx + dx * r; p.z = cz + dz * r; hit = { x: dx, z: dz }; }
      else { // 내부: 가장 가까운 면으로
        const l = p.x - B.x0, rr = B.x1 - p.x, t = p.z - B.z0, bb = B.z1 - p.z, m = Math.min(l, rr, t, bb);
        if (m === l){ p.x = B.x0 - r; hit = { x: -1, z: 0 }; } else if (m === rr){ p.x = B.x1 + r; hit = { x: 1, z: 0 }; }
        else if (m === t){ p.z = B.z0 - r; hit = { x: 0, z: -1 }; } else { p.z = B.z1 + r; hit = { x: 0, z: 1 }; }
      }
    }
  }
  const lh = landClamp(p, r); if (lh) hit = lh;
  return hit;
}
// 광선 vs 건물 (가장 가까운 t, 없으면 maxT)
let _rb = 0, _ro0 = null, _rix = 0, _riy = 0, _riz = 0;
function _slab(B){
  const o = _ro0; let ta = (B.x0 - o.x) * _rix, tb = (B.x1 - o.x) * _rix, t0 = Math.min(ta, tb), t1 = Math.max(ta, tb);
  ta = ((B.y0 || -1) - o.y) * _riy; tb = (B.h + .6 - o.y) * _riy; t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
  ta = (B.z0 - o.z) * _riz; tb = (B.z1 - o.z) * _riz; t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
  if (t0 < 0) t0 = 0; if (t0 <= t1 && t0 < _rb) _rb = t0;
}
function rayBuildings(o, d, maxT){
  _rb = maxT; _ro0 = o;
  const ex = o.x + d.x * maxT, ez = o.z + d.z * maxT, mnx = Math.min(o.x, ex), mxx = Math.max(o.x, ex), mnz = Math.min(o.z, ez), mxz = Math.max(o.z, ez);
  _rix = Math.abs(d.x) > 1e-9 ? 1 / d.x : 1e12; _riy = Math.abs(d.y) > 1e-9 ? 1 / d.y : 1e12; _riz = Math.abs(d.z) > 1e-9 ? 1 / d.z : 1e12;
  for (const blk of blocks){ if (blk.x1 < mnx || blk.x0 > mxx || blk.z1 < mnz || blk.z0 > mxz) continue; for (const B of blk.bld) _slab(B); }
  for (const B of XB){ if (B.x1 < mnx || B.x0 > mxx || B.z1 < mnz || B.z0 > mxz) continue; _slab(B); }
  let best = _rb;
  if (d.y < -1e-6){ const tg = (groundY(o.x, o.z) - o.y) / d.y; if (tg > 0 && tg < best) best = tg; }
  return best;
}
const _lo = V3(), _ld = V3();
function hasLOS(ax, ay, az, bx, by, bz){
  _lo.set(ax, ay, az); _ld.set(bx - ax, by - ay, bz - az); const L = _ld.length(); if (L < .01) return true; _ld.divideScalar(L);
  return rayBuildings(_lo, _ld, L) >= L - .3;
}
const ABROAD_BOX = [], ABROAD_MAPS = [];   // 해외 땅 (37_abroad에서 채움)
const groundY = (x, z) => {
  if (ABROAD_BOX.length && (x > 6000 || x < -6000 || z > 5000)) for (const L of ABROAD_BOX) if (x > L.x0 && x < L.x1 && z > L.z0 && z < L.z1){ const g = gridAt(x, z); if (g){ const b = g.blockAt(g.bix(x), g.biz(z)); return (b && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) ? 0.15 : 0; } return 0; }
  if (z < -EDGE && z > BR_Z1 - 1 && Math.abs(x) < BR_HW + .5) return bridgeY(z);
  if (z < -EDGE - 60){ const g = gridAt(x, z); if (g){ const b = g.blockAt(g.bix(x), g.biz(z)); return (b && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) ? 0.15 : 0; } return XGround(x, z); }
  if (z > EDGE && x < BEACH_X1) return z < EDGE + BEACH_W ? .1 : lerp(.1, -1.7, clamp((z - EDGE - BEACH_W) / (BEACH_D - BEACH_W), 0, 1));
  const b = blockAt(bIndex(x), bIndex(z)); return (b && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) ? 0.15 : (Math.abs(x) > EDGE || Math.abs(z) > EDGE) ? 0.15 : 0; };
const onRoad = (x, z) => groundY(x, z) === 0;

// ---------- 인도 노드 (보행자 경로) ----------
function corner(b, c){ return c === 0 ? [b.x0 + 2, b.z0 + 2] : c === 1 ? [b.x1 - 2, b.z0 + 2] : c === 2 ? [b.x1 - 2, b.z1 - 2] : [b.x0 + 2, b.z1 - 2]; }
function nextCorner(b, c, prevB, prevC){
  const opts = [[b, (c + 1) % 4], [b, (c + 3) % 4]];
  const cross = [[[-1, 0, 1], [0, -1, 3]], [[1, 0, 0], [0, -1, 2]], [[1, 0, 3], [0, 1, 1]], [[-1, 0, 2], [0, 1, 0]]][c];
  for (const [di, dj, cc] of cross){ const nb = (b.g || GA).blockAt(b.bi + di, b.bj + dj); if (nb && rand() < .45) opts.push([nb, cc]); }
  const f = opts.filter(o => !(o[0] === prevB && o[1] === prevC));
  return pick(f.length ? f : opts);
}
