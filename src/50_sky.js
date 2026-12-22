// =================== 나라마다 다른 하늘과 안개: 이집트는 붉은 석양, 사쿠라 시는 연분홍 노을, 우리나라는 맑은 낮과 주황 노을 ===================
// [낮 천장, 낮 중간, 낮 지평선, 노을 천장, 노을 중간, 노을 지평선], 안개 거리, 비행기로 도착하는 시각, 햇빛 색
const SKY_OF = {
  home: [[.12, .37, .82], [.4, .67, .95], [.77, .89, .97], [.18, .25, .52], [.86, .5, .38], [1, .62, .32], 1.12, 9.6, 0xffffff],
  jp: [[.33, .5, .83], [.72, .74, .91], [.97, .85, .89], [.36, .31, .58], [.93, .58, .73], [1, .77, .82], .95, 17.75, 0xffe6ee],
  eg: [[.3, .47, .72], [.8, .73, .6], [.96, .82, .57], [.27, .12, .22], [.86, .28, .16], [1, .45, .15], .8, 17.95, 0xffc48a],
  us: [[.16, .42, .8], [.5, .71, .92], [.88, .88, .86], [.22, .24, .5], [.9, .52, .34], [1, .7, .36], 1.1, 15, 0xfff3dc],
  mx: [[.18, .46, .76], [.66, .74, .78], [.95, .84, .62], [.3, .16, .3], [.92, .42, .26], [1, .62, .26], .95, 16.6, 0xffdfae],
  pe: [[.07, .27, .72], [.3, .56, .9], [.74, .87, .97], [.14, .16, .42], [.7, .46, .5], [.98, .7, .5], 1.25, 10, 0xffffff],
  br: [[.12, .45, .74], [.42, .74, .86], [.8, .93, .86], [.2, .22, .46], [.9, .46, .42], [1, .66, .4], 1, 14, 0xfffbe8],
  uk: [[.42, .49, .57], [.62, .67, .72], [.78, .8, .81], [.3, .32, .42], [.6, .54, .56], [.84, .72, .6], .68, 11, 0xe8edf2],
  eu: [[.3, .46, .78], [.64, .72, .9], [.9, .88, .92], [.27, .25, .5], [.8, .55, .66], [1, .74, .6], 1, 16.9, 0xfff0e6],
  it: [[.17, .44, .78], [.55, .72, .87], [.95, .88, .72], [.26, .22, .42], [.92, .54, .32], [1, .72, .34], 1.05, 17, 0xffe9c4],
  ru: [[.42, .56, .72], [.68, .78, .87], [.9, .94, .97], [.25, .28, .48], [.66, .6, .72], [.94, .76, .74], .8, 12, 0xeaf4ff],
  cn: [[.36, .5, .66], [.72, .76, .76], [.9, .86, .76], [.3, .22, .32], [.84, .48, .36], [.98, .68, .42], .74, 13, 0xfff2da],
  in: [[.32, .5, .72], [.76, .74, .66], [.95, .83, .62], [.32, .18, .32], [.9, .46, .3], [1, .66, .34], .78, 16.4, 0xffe2b4],
  ke: [[.2, .47, .76], [.66, .76, .8], [.96, .88, .66], [.26, .18, .3], [.94, .46, .2], [1, .68, .24], 1.05, 17.4, 0xffe4b0],
  au: [[.1, .38, .78], [.46, .68, .86], [.94, .8, .64], [.24, .14, .32], [.92, .36, .22], [1, .56, .24], 1.15, 16, 0xffe6c2],
  isl: [[.06, .46, .78], [.34, .77, .9], [.76, .95, .94], [.2, .22, .5], [.94, .52, .5], [1, .74, .46], 1.2, 11, 0xffffff],
  aq: [[.34, .53, .78], [.68, .82, .93], [.93, .97, 1], [.2, .27, .52], [.6, .62, .8], [.92, .8, .84], .9, 12, 0xeef7ff],
};
const SKY = { key: null, tgt: SKY_OF.home, fog: 1, sun: new THREE.Color(1, 1, 1), st: new THREE.Color(), first: true };
const homeSoil = (x, z) => (x > ML.x0 - 300 && x < ML.x1 + 300 && z > ML.z0 - 300 && z < ML.z1 + 300) || (x > ML2.x0 - 300 && x < ML2.x1 + 300 && z > ML2.z0 - 300 && z < ML2.z1 + 300) || (Math.abs(x) < 1700 && Math.abs(z) < 1700);
// 지금 밟고 있는 나라. 바다 한가운데면 null
function soilKey(x, z){ const A = abroadAt(x, z, 0) || abroadAt(x, z, 60); return A ? A.key : homeSoil(x, z) ? 'home' : null; }
function skyFrame(dt){
  const p = player && started ? herePos() : null, k = (p && (soilKey(p.x, p.z) || SKY.key)) || 'home'; if (k !== SKY.key){ SKY.key = k; SKY.tgt = SKY_OF[k] || SKY_OF.home; }
  const T = SKY.tgt, r = SKY.first ? 1 : 1 - Math.exp(-1.1 * dt); SKY.first = false;
  ['day', 'dusk'].forEach((ph, i) => ['zen', 'mid', 'hor'].forEach((q, j) => { const a = PHASE[ph][q], b = T[i * 3 + j]; for (let n = 0; n < 3; n++) a[n] += (b[n] - a[n]) * r; }));
  SKY.fog += (T[6] - SKY.fog) * r; SKY.sun.lerp(SKY.st.set(T[8]), r);
}
const updateEnvSK = updateEnv;
updateEnv = function(dt, force){
  if (force) SKY.first = true; skyFrame(dt); updateEnvSK(dt, force);
  scene.fog.near *= SKY.fog; scene.fog.far *= SKY.fog; if (SUN.y > -.03) sun.color.multiply(SKY.sun);
  const S = UPW.sand || 0; if (S > .01){ scene.fog.color.lerp(_fogG.setRGB(.78, .55, .3), S * .85 * (.35 + ENV.day * .65)); scene.fog.near *= 1 - S * .8; scene.fog.far *= 1 - S * .72; sun.intensity *= 1 - S * .6; }
};
// 비행기로 도착하면 그 나라에서 가장 보기 좋은 시각이 된다
const flyToSK = flyTo;
flyTo = function(A, cn, price){ const C = ABROAD.find(q => q.apObj === A), T = SKY_OF[C ? C.key : 'home']; flyToSK(A, cn, price); setTimeout(() => { ENV.tod = T[7]; SKY.first = true; setWeather('clear'); updateEnv(0, true); }, 2150); };
