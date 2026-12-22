// =================== 업그레이드: 새 차량·새 무기 ===================
Object.assign(CAR_T, {
  bus: { L: 11.6, W: 2.55, h1: 1.15, h2: 3.15, cabL: 10.8, cabO: 0, wr: .5, vmax: 24, acc: 5.5, hp: 320, name: '시내버스', eng: .55 },
  ambul: { L: 5.7, W: 2.1, h1: 1.05, h2: 2.5, cabL: 4.7, cabO: -.4, wr: .4, vmax: 37, acc: 10, hp: 190, name: '구급차', eng: .85 },
  truck: { L: 8.6, W: 2.45, h1: 1.25, h2: 3.35, cabL: 2.2, cabO: 3.0, wr: .5, vmax: 27, acc: 6, hp: 300, name: '화물 트럭', eng: .5 },
  limo: { L: 6.7, W: 1.95, h1: .9, h2: 1.4, cabL: 4.4, cabO: -.25, wr: .35, vmax: 36, acc: 9, hp: 150, name: '리무진', eng: .9 },
});
// 버스·구급차·트럭은 상자형 차체를 따로 만든다 (리무진은 기본 차체)
const carGeo0 = carGeo;
carGeo = function(type, paint){
  if (type !== 'bus' && type !== 'ambul' && type !== 'truck') return carGeo0(type, paint);
  const key = type + paint; if (carGeoCache.has(key)) return carGeoCache.get(key);
  const t = CAR_T[type], g = new GeoBuilder(), lg = new GeoBuilder(), bg = new GeoBuilder(), gl = new GeoBuilder();
  const P = col(paint), G = col(0x1a2430), D = col(0x1c1c1e), Wt = col(0xf2f2ef), R = col(0xc0262a);
  const B = (w, h, d, x, y, z, c, b = g) => b.add(new THREE.BoxGeometry(w, h, d), M4(x, y, z), c);
  const { L, W, h1, h2 } = t, y0 = .35, ch = h2 - h1;
  B(W, h1 - y0, L, 0, (h1 + y0) / 2, 0, type === 'truck' ? D : P); B(W + .02, .12, L * .8, 0, y0 + .08, 0, D);
  B(W * .99, .26, .3, 0, y0 + .13, L / 2 - .1, D); B(W * .99, .26, .3, 0, y0 + .13, -L / 2 + .1, D);
  if (type === 'bus'){
    B(W, ch, L - .1, 0, h1 + ch / 2, 0, P); B(W + .04, ch * .42, L - 1.6, 0, h1 + ch * .58, -.3, G, gl);
    B(W - .1, ch * .62, .06, 0, h1 + ch * .55, L / 2 - .03, G, gl); B(W + .03, .18, L - .2, 0, h1 + .25, 0, Wt); B(W - .2, .08, L - .6, 0, h2 + .04, 0, col(0xd9d9d9));
    B(1.6, .32, .05, 0, h2 - .35, L / 2 + .01, col(0xffb020), lg);
  } else if (type === 'ambul'){
    B(W, ch * .9, 3.3, 0, h1 + ch * .45, -1.0, Wt); B(W - .2, ch * .75, 1.3, 0, h1 + ch * .37, 1.25, Wt); B(W - .16, ch * .4, .06, 0, h1 + ch * .5, 1.92, G, gl);
    for (const sx of [-1, 1]) B(.03, ch * .3, .9, sx * (W / 2 - .07), h1 + ch * .5, 1.25, G, gl);
    B(W + .03, .28, 4.6, 0, h1 + .35, -.5, R); for (const sx of [-1, 1]){ B(.03, .7, .2, sx * (W / 2 + .005), h1 + ch * .55, -1, R); B(.03, .2, .7, sx * (W / 2 + .005), h1 + ch * .55, -1, R); }
  } else {
    B(W - .1, ch * .85, 2.0, 0, h1 + ch * .42, L / 2 - 1.15, P); B(W - .14, ch * .4, .06, 0, h1 + ch * .55, L / 2 - .12, G, gl);
    for (const sx of [-1, 1]) B(.03, ch * .3, .8, sx * (W / 2 - .04), h1 + ch * .55, L / 2 - .7, G, gl);
    B(W + .08, ch + .35, L - 2.6, 0, h1 + (ch + .35) / 2 - .1, -1.25, col(0xe9e9e6)); B(W + .1, .3, L - 2.7, 0, h1 + .5, -1.25, P);
  }
  for (const sx of [-1, 1]){ B(.3, .18, .05, sx * (W / 2 - .3), h1 - .1, L / 2 + .01, col(0xfff6d8), lg); B(.26, .2, .04, sx * (W / 2 - .25), h1 - .05, -L / 2 - .01, col(0x8a1010), lg); B(.26, .2, .02, sx * (W / 2 - .25), h1 - .05, -L / 2 - .03, col(0xff0000), bg); }
  const r = { body: g.build(), glass: gl.build(), lights: lg.build(), brake: bg.build() }; carGeoCache.set(key, r); return r;
};
const createCar0 = createCar;
createCar = function(type, x, z, yaw, opts = {}){
  if (!opts.paint) opts.paint = type === 'ambul' ? '#f4f4f0' : type === 'bus' ? pick(['#2e8b57', '#1f6fb2', '#d35400']) : type === 'limo' ? pick(['#141414', '#f2f2f2']) : type === 'truck' ? pick(['#1f6fb2', '#b8261b', '#2c3e50', '#d9b310']) : undefined;
  const c = createCar0(type, x, z, yaw, opts);
  if (type === 'ambul' && !c.bars){ const bars = [new THREE.Mesh(new THREE.BoxGeometry(.5, .14, .26), BAR_R), new THREE.Mesh(new THREE.BoxGeometry(.5, .14, .26), BAR_B)]; bars[0].position.set(.34, c.t.h2 + .08, 1.2); bars[1].position.set(-.34, c.t.h2 + .08, 1.2); c.chassis.add(bars[0], bars[1]); c.bars = bars; }
  return c;
};
// 새 무기: 칼·리볼버·경기관총
Object.assign(WEAPONS, {
  knife: { name: '칼', melee: true, dmg: 62, rate: .36, clip: 0, start: 0, spread: 0, range: 1.95, auto: false, hold: 'bat', len: 0, snd: null },
  revolver: { name: '리볼버', dmg: 64, rate: .52, clip: 6, start: 36, spread: .007, range: 160, auto: false, hold: 'pistol', len: .22, snd: 'sniper' },
  lmg: { name: '경기관총', dmg: 23, rate: .066, clip: 100, start: 200, spread: .042, range: 170, auto: true, hold: 'rifle', len: .85, snd: 'rifle' },
});
WORDER.push('knife', 'revolver', 'lmg');
{
  const mk = parts => { const g = new GeoBuilder(); for (const [w, h, d, x, y, z, c, rx = 0] of parts) g.add(new THREE.BoxGeometry(w, h, d), M4(x, y, z, rx), c); return g.build(); };
  const steel = col(0xc9ced4), dark = col(0x141518), metal = col(0x26282c), wood = col(0x6b4226);
  GUN_GEO.knife = mk([[.02, .045, .24, 0, .02, .2, steel], [.05, .03, .04, 0, .02, .07, dark], [.035, .04, .11, 0, .0, .0, wood]]);
  GUN_GEO.revolver = mk([[.035, .045, .2, 0, .04, .09, metal], [.05, .055, .07, 0, .03, .02, steel], [.034, .11, .045, 0, -.03, -.03, wood, .3]]);
  GUN_GEO.lmg = mk([[.06, .09, .5, 0, .03, .1, metal], [.03, .03, .45, 0, .05, .55, dark], [.11, .1, .14, .03, -.04, .12, col(0x3a4a2a)], [.04, .1, .05, 0, -.05, -.06, dark, .25], [.05, .07, .24, 0, .02, -.25, dark], [.012, .16, .012, .04, -.06, .5, dark, .5], [.012, .16, .012, -.04, -.06, .5, dark, .5]]);
}
SHOP.push({ n: '칼', w: 'knife', p: 200, ap: 0, an: 0 }, { n: '리볼버', w: 'revolver', p: 1500, ap: 80, an: 18 }, { n: '경기관총', w: 'lmg', p: 4200, ap: 300, an: 100 });
