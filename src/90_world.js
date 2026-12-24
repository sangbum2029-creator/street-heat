// =================== 세계의 열기와 시차: 나라마다 0~100으로 달아오르는 Heat, 그 나라의 시각, 낮과 밤에 여는 곳, 이번 주 외교 ===================
const WKEY = ['home', ...ABROAD.map(A => A.key)];
const TZ = { home: 9, jp: 9, cn: 8, in: 5.5, ru: 3, ke: 3, eg: 2, it: 1, eu: 1, uk: 0, br: -3, us: -5, pe: -5, mx: -6, au: 10, isl: 12, aq: -4 };
const GEOC = { home: [37.5, 127], jp: [35.7, 139.7], cn: [39.9, 116.4], in: [28.6, 77.2], ru: [55.8, 37.6], ke: [-1.3, 36.8], eg: [30, 31.2], it: [41.9, 12.5], eu: [48.9, 2.4], uk: [51.5, -.1], br: [-22.9, -43.2], us: [40.7, -74], pe: [-12, -77], mx: [19.4, -99.1], au: [-33.9, 151.2], isl: [-18.1, 178.4], aq: [-62.2, -58.8] };
const worldNow = () => NET.on ? netNow() : Date.now(), hereKey = () => LOOT.here || 'home', cityNet = () => NET.on && NET.md === 'city';
// ---------- 시차: ENV.tod는 늘 지금 있는 나라의 시각이다 ----------
const CLK = { k: null, d: 0 };   // 시계가 맞춰진 나라, 아직 덜 돌린 시간
const tzGap = (a, b) => (TZ[b] ?? 9) - (TZ[a] ?? 9), timeAt = k => (ENV.tod + CLK.d + tzGap(CLK.k || 'home', k) + 72) % 24;
const hhmm = t => `${String(Math.floor((t + 24) % 24)).padStart(2, '0')}:${String(Math.floor(((t + 24) % 1) * 60)).padStart(2, '0')}`;
const hourTxt = h => { const a = Math.floor(h + 1e-6), m = Math.round((h - a) * 60); return a ? m ? `${a}시간 ${m}분` : `${a}시간` : `${Math.max(1, m)}분`; };
// 실제 두 도시 사이의 거리로 셈한 비행 시간. 30분 단위
function flyHours(a, b){ if (a === b || !GEOC[a] || !GEOC[b]) return 0; const [p, l] = GEOC[a], [q, m] = GEOC[b], r = Math.PI / 180, c = Math.sin(p * r) * Math.sin(q * r) + Math.cos(p * r) * Math.cos(q * r) * Math.cos((l - m) * r); return Math.max(1, Math.round((Math.acos(clamp(c, -1, 1)) * 6371 / 850 + .5) * 2) / 2); }
// 나라가 바뀌면 시계를 그 나라 시각으로 돌린다. 걸어서 넘으면 해와 달이 빠르게 움직인다
function clockTo(k, now){
  const g = tzGap(CLK.k || 'home', k), first = !CLK.k; if (CLK.k === k && !(now && CLK.d)) return; CLK.k = k; if (first || REC.on || STORY.on || AR.on) return;
  if (cityNet()){ CLK.d = 0; if (now) ON.sky = -1; } else { CLK.d += g; if (CLK.d > 12) CLK.d -= 24; if (CLK.d < -12) CLK.d += 24; }
  if (now){ ENV.tod = (ENV.tod + CLK.d + 48) % 24; CLK.d = 0; } else if (g && started) notify(g > 0 ? `시계를 ${hourTxt(g)} 앞으로 돌려요. 여기는 지금 ${hhmm(timeAt(k))}이에요` : `시계를 ${hourTxt(-g)} 뒤로 돌려요. 여기는 지금 ${hhmm(timeAt(k))}이에요`, 3.6);
}
function clockSet(k, h){ CLK.k = k; CLK.d = 0; ENV.tod = (h + 24) % 24; SKY.first = true; updateEnv(0, true); }
// 지금 비행기를 타면 그 나라에 h시에 닿도록 시계를 맞춘다 (혼자 할 때, 한탕을 시작하는 순간에만)
function flightAt(k, h){ if (cityNet()) return; ENV.tod = (h - flyHours(CLK.k || 'home', k) - tzGap(CLK.k || 'home', k) + 96) % 24; CLK.d = 0; }
// 처음 온 사람이 첫 은행을 털 때까지는 해가 지지 않는다
const firstSun = () => ED === 'game' && tutLive() && TUT.i < 3 && !cityNet() && gameT < 480 && hereKey() === 'home' && ENV.tod > 17 && ENV.tod < 18.4;
function clockFrame(dt){ if (firstSun() && ENV.tod > 17.72) ENV.tod = 17.72; if (!CLK.d) return; const s = clamp(CLK.d, -dt * 2.4, dt * 2.4); ENV.tod = (ENV.tod + s + 24) % 24; CLK.d -= s; if (Math.abs(CLK.d) < 1e-3) CLK.d = 0; }
// ---------- 낮에만 여는 곳과 밤에 좋은 곳 ----------
const HOURS = { bank: [9, 18], embassy: [9, 18], parade: [8, 18], market: [20, 5], museum: [20, 6] };
const openAt = (w, k, t = timeAt(k)) => { const [a, b] = HOURS[w]; return a < b ? t >= a && t < b : t >= a || t < b; };
const openIn = (w, k, t = timeAt(k)) => openAt(w, k, t) ? 0 : (HOURS[w][0] - t + 24) % 24, closeIn = (w, k, t = timeAt(k)) => openAt(w, k, t) ? (HOURS[w][1] - t + 24) % 24 : 0;
const hasBank = k => k === 'home' || !!(countryOf(k) || {}).vault, bankTag = b => openAt('bank', b.key || 'home') ? '' : ' (아침 9시에 열어요)';
function restTill(w, k){
  const h = openIn(w, k) + .05, f = $('fade'); f.classList.add('on'); sfx('whoosh');
  setTimeout(() => { ENV.tod = (ENV.tod + CLK.d + h) % 24; CLK.d = 0; for (const q in HEA.mine) HEA.mine[q] *= Math.pow(.86, h); for (const q in DIP.fr) DIP.fr[q] = Math.max(0, DIP.fr[q] - h * 5); SKY.first = true; updateEnv(0, true); player.hp = Math.min(100, player.hp + h * 8); updateHUD(true); saveLocal(); setTimeout(() => f.classList.remove('on'), 350); showBanner(hhmm(ENV.tod), `${hourTxt(Math.round(h))} 쉬었어요. 이제 문이 열렸어요`, 'win'); }, 520);
}
// 닫힌 문 앞: 쉬거나, 야간 입금함을 쓰거나, 지금 낮인 나라로 간다
function shutSheet(w, name, k){
  const L = [], t = timeAt(k), h = openIn(w, k); if (w === 'bank' && LOOT.amt > 0 && k !== LOOT.from && !W.stars) L.push({ name: `야간 입금함에 넣기`, desc: `수수료 25%를 떼고 ${won(washVal() * .75)}을 받아요`, act: () => wash('night') });
  if (!cityNet()) L.push(W.stars ? { name: '문 열 때까지 쉬기', desc: '경찰을 따돌린 뒤에 쉴 수 있어요', act: () => notify('먼저 경찰을 따돌리세요', 2) } : { name: '문 열 때까지 쉬기', desc: `${hourTxt(Math.ceil(h * 2) / 2)} 뒤예요. 쉬는 동안 이 나라의 Heat가 식어서 보상도 줄어요`, act: () => restTill(w, k) });
  const Q = WKEY.filter(q => q !== k && hasBank(q) && openAt(w, q)).map(q => ({ q, h: flyHours(k, q) })).filter(o => openAt(w, o.q, timeAt(o.q) + (cityNet() ? 0 : o.h) >= 24 ? timeAt(o.q) + o.h - 24 : timeAt(o.q) + (cityNet() ? 0 : o.h))).sort((a, b) => heatOf(b.q) - heatOf(a.q)).slice(0, 3);
  for (const o of Q) L.push({ name: `${J(nameOf(o.q), '으로')} 가기`, desc: `지금 ${hhmm(timeAt(o.q))}, 비행 ${hourTxt(o.h)}. 도착해도 문이 열려 있어요. 보상 ${heatMul(o.q).toFixed(1)}배`, tag: `Heat ${Math.round(heatOf(o.q))}`, act: () => goAirport(o.q) });
  openSvc(name, `은행은 아침 9시부터 오후 6시까지 열어요. 지금 ${nameOf(k)} 시각은 ${hhmm(t)}이에요.`, L);
}
// 가까운 공항을 지도에 찍고, 항공권 창구에서 그 나라를 맨 위에 보여 준다
function goAirport(k){ const p = nowPos(), a = nearestOf(AIRPORTS.map(q => ({ x: q.tx, z: q.tz, n: q.name })), p.x, p.z); HEA.want = k; if (!a) return; setGps(a); notify(`${a.n}에서 ${nameOf(k)}행 표를 사세요. 지도에 표시했어요`, 4); }
// ---------- Heat: 세계 시계로 정한 바탕 + 내가 벌인 일(온라인에서는 모두가 벌인 일) ----------
const HEA = { mine: {}, srv: {}, out: {}, outT: 0, t: 0, tick: 0, k: 'home', show: 0, sky: 0, lv: 0, lvT: 0, hot: null, want: null, fix: null, emb: 0 }, HLV = [0, 30, 60, 85];
const HLV_N = ['잠잠해요', '달아오르고 있어요', '뜨거워요', '폭발 직전이에요'];
const hNoise = (k, i) => mulberry32(((WKEY.indexOf(k) + 1) * 7349 + i * 104729) >>> 0)(), HOTL = WKEY.filter(k => k !== 'aq');
const hotKey = i => { const p = j => Math.floor(mulberry32((j * 6151 + 77) >>> 0)() * HOTL.length), a = p(i); return HOTL[a === p(i - 1) ? (a + 5) % HOTL.length : a]; };
function hotSpot(){ const n = worldNow(), i = Math.floor(n / 600000), f = (n % 600000) / 1000; return { k: hotKey(i), was: hotKey(i - 1), a: Math.min(1, f / 40), b: Math.max(0, 1 - f / 90), left: 600 - f }; }
function baseHeat(k){ const s = worldNow() / 420000, i = Math.floor(s), f = s - i, H = hotSpot(); let v = lerp(hNoise(k, i), hNoise(k, i + 1), f * f * (3 - 2 * f)) * 34 + 4; if (H.k === k) v += 42 * H.a; else if (H.was === k) v += 42 * H.b; return v; }
const heatOf = k => HEA.fix && HEA.fix[k] !== undefined ? HEA.fix[k] : clamp(baseHeat(k) + Math.max(HEA.mine[k] || 0, HEA.srv[k] || 0), 0, 100), heatMul = k => 1 + heatOf(k) * .015;
// 그 나라 Heat가 높을수록 경찰과 경비가 더 온다 (0~2명)
function heatX(){ return AR.on || STORY.on ? 0 : Math.floor(heatOf(hereKey()) / 45); }
function heatUp(k, n){ if (!k || !(n > 0)) return; HEA.mine[k] = Math.min(78, (HEA.mine[k] || 0) + n); HEA.out[k] = Math.min(30, (HEA.out[k] || 0) + n); }
const addHeatWD = addHeat;
addHeat = function(n, m){ addHeatWD(n, m); if (!started || AR.on || STORY.on || REC.on || NET.side === 'cop') return; const k = hereKey(); heatUp(k, Math.min(7, n * .55)); if (W.stars >= 3) dipUp(k, Math.min(5, n * .4)); };
const lootAddWD = lootAdd;
lootAdd = function(n, key, why){ const h = heatOf(key), m = heatMul(key); lootAddWD(n * m, key, why); heatUp(key, 13); dipUp(key, 24); if (m > 1.15) setTimeout(() => notify(`${nameOf(key)} Heat ${Math.round(h)}라서 보상이 ${m.toFixed(1)}배였어요`, 4), 1200); };
// ---------- 이번 주 외교: 친한 나라와 맞수는 월요일마다 제비뽑기로 바뀐다 ----------
const DIP = { w: -1, L: [], fr: {}, asy: 0, vip: null, told: {} };
function dipRing(){ const w = Math.floor((worldNow() / 864e5 + 3) / 7); if (w !== DIP.w){ DIP.w = w; const r = mulberry32((w * 7919 + 5) >>> 0), L = WKEY.slice(); for (let i = L.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } DIP.L = L; } return DIP.L; }
const ringAt = (k, d) => { const L = dipRing(), i = L.indexOf(k); return i < 0 ? null : L[(i + d + L.length * 2) % L.length]; }, friendsOf = k => [ringAt(k, 1), ringAt(k, -1)], rivalsOf = k => [ringAt(k, 8), ringAt(k, 9)];
const angry = () => Object.keys(DIP.fr).filter(k => DIP.fr[k] >= 40);
// 1이면 비자가 까다롭고, -1이면 반겨 준다. 화난 나라 자신은 까다롭다
function dipOf(k){ let v = 0; for (const a of angry()){ if (a === k) return 1; if (friendsOf(a).includes(k)) v++; if (rivalsOf(a).includes(k)) v--; } return Math.sign(v); }
function dipUp(k, n){ if (!k || !(n > 0)) return; const was = DIP.fr[k] || 0, v = DIP.fr[k] = Math.min(100, was + n); if (was < 40 && v >= 40 && !(DIP.told[k] > gameT)){ DIP.told[k] = gameT + 240; const [f, g] = friendsOf(k), [r, s] = rivalsOf(k); setTimeout(() => showBanner('외교 마찰', `${J(nameOf(k), '이')} 화났어요. 친한 ${nameOf(f)}, ${nameOf(g)}는 비자가 까다로워지고, 맞수 ${nameOf(r)}, ${nameOf(s)}는 반겨 줘요`, 'dead'), 2600); achieve('dip1'); } }
ACH.push(['dip1', '외교 문제', '한 나라를 크게 화나게 하기'], ['asylum', '망명객', '대사관에서 맞수 나라로 망명하기'], ['heat100', '펄펄 끓는 나라', 'Heat 90이 넘는 나라에서 한탕하기'], ['trade5', '보따리장수', '암시장에서 다섯 나라 물건 팔기'], ['zones4', '해를 쫓는 사람', '비행기로 하루에 네 나라 돌기']);
// 망명: 대사관에서 별을 지우고 맞수 나라로 바로 날아간다
function asylumItems(){
  const k = hereKey(), rq = RL.i >= 0 && RL.st === 2 && relayHow() === 'asylum' && k === relay().route[1]; if (!(rq || W.stars >= 2 || (DIP.fr[k] || 0) >= 40)) return []; const cd = Math.ceil(DIP.asy - gameT); if (cd > 0 && !rq) return [{ name: '망명 신청하기', desc: `서류를 다시 준비하고 있어요. ${cd}초 뒤에 다시 오세요`, act: () => notify('아직 서류가 준비되지 않았어요', 2) }];
  return rivalsOf(k).filter(r => r && airOf(r) && r !== k).map(r => ({ name: `${nameOf(r)}에 망명 신청하기`, desc: `이번 주 ${nameOf(k)}의 맞수라서 반겨요. ${W.stars ? `별 ${W.stars}개를 여기 두고 ` : ''}심사 없이 날아가고 $2,000을 받아요`, act: () => { DIP.asy = gameT + 600; DIP.vip = r; ROOM.after = () => { const st = W.stars; if (st) BD.heat[k] = { s: st, t: gameT }; clearWanted(true); for (const h of humans) if (h.hostile && h.kind === 'cop'){ h.hostile = false; h.state = 'walk'; h.anim.aim = 0; h.anim.hold = null; assignRoute(h); } flyTo(airOf(r), nameOf(r), 0); setTimeout(() => { player.money += 2000; updateHUD(true); achieve('asylum'); if (rq && LOOT.amt > 0 && hereKey() === r) return wash('bank'); showBanner('망명 성공', `${J(nameOf(r), '이')} 환영금 $2,000을 줬어요`, 'win'); }, 5200); }; leaveRoom(); } }));
}
const washItemsWD = washItems, inspectWD = inspect, startHeistWD = startHeist, enterRoomWD = enterRoom, robMuseumWD = robMuseum;
washItems = function(kind){ const k = hereKey(); if (kind === 'embassy') return [...asylumItems(), ...(openAt('embassy', k) || LOOT.amt <= 0 ? washItemsWD(kind) : [{ name: `미입금 ${won(LOOT.amt)}은 낮에 받아요`, desc: '대사관 입금 창구는 아침 9시부터 오후 6시까지예요', act: () => notify('밤에는 망명 신청만 받아요', 2.4) }])]; if (kind === 'bank' && LOOT.amt > 0 && !openAt('bank', k) && k !== LOOT.from) return [{ name: '야간 입금함에 넣기', desc: `수수료 25%를 떼고 ${won(washVal() * .75)}을 받아요`, act: () => wash('night') }]; return washItemsWD(kind); };
inspect = function(to, place, pass, crash){ if (DIP.vip === to){ DIP.vip = null; notify('외교관 대우를 받아 그냥 지나가요', 3); return pass(false); } return inspectWD(to, place, pass, crash); };
startHeist = function(b){ const k = b.key || 'home'; if (!HEIST.on && !STORY.on && !MS.active && b.cd <= gameT && !openAt('bank', k)) return shutSheet('bank', b.name, k); startHeistWD(b); };
enterRoom = function(s, tpl, svc, door, label){ if (svc === 'bank' && !openAt('bank', s.A.key) && !STORY.on && !REC.on) return shutSheet('bank', label || s.name, s.A.key); enterRoomWD(s, tpl, svc, door, label); };
// 박물관은 밤에 경비가 줄고 값도 더 받는다
robMuseum = function(x, z){ const k = ROOM.site.A.key; HEA.night = openAt('museum', k); robMuseumWD(x, z); };
// ---------- 열기 날씨: Heat가 오르면 지평선이 붉어지고, 불티가 날리고, 멀리 연기가 오른다 ----------
const HOTSKY = [[.36, .27, .4], [.88, .5, .33], [1, .52, .24], [.1, .02, .05], [.38, .08, .05], [.98, .3, .1]], _hotF = new THREE.Color(), _hotC = new THREE.Color(1, .74, .52), C_EMBER = col(0xff8a30);
const updateEnvWD = updateEnv;
updateEnv = function(dt, force){
  updateEnvWD(dt, force); const k = HEA.sky; if (k < .02 || AR.on || LUNA.on) return; const n = ENV.nightish, U = sky.material.uniforms, m = k * (1 - ENV.rain * .5);
  [['uZen', .3], ['uMid', .5], ['uHor', .72]].forEach(([q, a], i) => { const v = U[q].value, A = HOTSKY[i], B = HOTSKY[i + 3]; v.x = lerp(v.x, lerp(A[0], B[0], n), a * m); v.y = lerp(v.y, lerp(A[1], B[1], n), a * m); v.z = lerp(v.z, lerp(A[2], B[2], n), a * m); });
  scene.fog.color.lerp(_hotF.setRGB(lerp(.86, .34, n), lerp(.47, .1, n), lerp(.27, .06, n), THREE.SRGBColorSpace), .42 * m); if (SUN.y > -.03) sun.color.lerp(_hotC, .5 * m); else { sun.color.lerp(_hotC, .35 * m); hemi.color.lerp(_hotC, .3 * m); }
};
const SMKC = { L: [], key: '', u: { uT: { value: 0 }, uA: { value: 0 }, uN: { value: 0 } } };
function buildSmoke(){
  const g = new THREE.PlaneGeometry(1, 1, 1, 1); g.translate(0, .5, 0); const m = new THREE.ShaderMaterial({ uniforms: SMKC.u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vU; varying float vS, vD; void main(){ vU = uv; vec4 o = modelMatrix * vec4(0., 0., 0., 1.); vec2 d = normalize(cameraPosition.xz - o.xz); float w = length(modelMatrix[0].xyz), h = length(modelMatrix[1].xyz); vS = fract(o.x * .013 + o.z * .017) * 20.; vD = distance(cameraPosition.xz, o.xz); vec3 p = o.xyz + vec3(d.y * position.x * w, position.y * h, -d.x * position.x * w); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform float uT, uA, uN; varying vec2 vU; varying float vS, vD; float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.5); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); } float fb(vec2 p){ return ns(p) * .55 + ns(p * 2.1 + 7.) * .3 + ns(p * 4.3 + 3.) * .15; }
      void main(){ float y = vU.y, n = fb(vec2(vU.x * 3.4 + vS, y * 5. - uT * .22 + vS)), sway = (ns(vec2(y * 2. - uT * .1, vS)) - .5) * .5 * y + y * y * .16, w = mix(.09, .36, pow(y, .7)), x = abs(vU.x - .42 - sway) + (n - .5) * .24 * (.35 + y), a = smoothstep(w, w * .25, x) * smoothstep(1., .5, y) * smoothstep(0., .03, y);
        vec3 c = mix(vec3(.05, .045, .05), vec3(.24, .2, .19), n * .9 + (vU.x - .42 - sway) * 1.2); float g = smoothstep(.3, 0., y) * (.55 + .45 * n); c += vec3(1.3, .42, .1) * g * g * (.5 + uN); a *= uA * smoothstep(60., 150., vD) * (.62 + .25 * n); if (a < .004) discard; gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  for (let i = 0; i < 4; i++){ const o = new THREE.Mesh(g, m); o.visible = false; o.frustumCulled = false; o.renderOrder = 3; scene.add(o); SMKC.L.push(o); }
}
function smokeFrame(dt){
  const k = AR.on || LUNA.on || ROOM.cur ? 0 : clamp((HEA.sky - .16) * 1.5, 0, 1); SMKC.u.uT.value += dt; SMKC.u.uA.value = k; SMKC.u.uN.value = ENV.nightish; const on = k > .02; if (!on){ for (const o of SMKC.L) o.visible = false; SMKC.key = ''; return; }
  const p = nowPos(), G = GRIDS.reduce((b, g) => !b || Math.hypot(g.cx - p.x, g.cz - p.z) < Math.hypot(b.cx - p.x, b.cz - p.z) ? g : b, null); if (!G) return; const key = G.name + Math.floor(worldNow() / 600000); if (key !== SMKC.key){ SMKC.key = key; const r = mulberry32((G.id * 911 + Math.floor(worldNow() / 600000)) >>> 0), R = (G.n || G.N || 7) * 40; SMKC.L.forEach((o, i) => { const a = (i + r() * .6) * 1.5708, d = R * (.55 + r() * .6), x = G.cx + Math.sin(a) * d, z = G.cz + Math.cos(a) * d; o.position.set(x, groundY(x, z), z); o.scale.set(66 + r() * 34, 150 + r() * 70, 1); }); }
  for (const o of SMKC.L) o.visible = true;
}
// ---------- 미니맵 둘레의 Heat 눈금 ----------
const hringEl = uiEl('div', 'hidden'); hringEl.id = 'hring';
hringEl.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="hgr" x1="0" y1="1" x2="1" y2="1"><stop offset="0" stop-color="#ffdf8a"/><stop offset=".5" stop-color="#f08a2c"/><stop offset="1" stop-color="#e0321a"/></linearGradient></defs><path class="t" pathLength="100" d="M16.4 83.6A47.5 47.5 0 1 1 83.6 83.6"/><path class="v" pathLength="100" d="M16.4 83.6A47.5 47.5 0 1 1 83.6 83.6"/></svg><button type="button"><i></i><b>0</b></button>'; hringEl.lastChild.setAttribute('aria-label', '세계의 열기 보기'); $('bl').append(hringEl);
const heatV = hringEl.querySelector('.v'), heatB = hringEl.querySelector('b'), heatN = hringEl.querySelector('i');
hringEl.lastChild.addEventListener('click', e => { e.stopPropagation(); if (started && !paused && !player.dead && !uiOpen) openWorld(); });
function heatHud(){ const v = Math.round(HEA.show), hide = AR.on || REC.on || STORY.on || JAIL.on || CAB.on || LUNA.on; hringEl.classList.toggle('hidden', hide); if (hide) return; if (HEA.hv !== v){ HEA.hv = v; heatV.setAttribute('stroke-dasharray', `${v} 200`); heatB.textContent = v; hringEl.classList.toggle('hot', v >= 60); hringEl.classList.toggle('max', v >= 85); } if (HEA.hn !== HEA.k){ HEA.hn = HEA.k; heatN.textContent = nameOf(HEA.k); } }
// ---------- 매 프레임 ----------
function worldFrame(dt){
  const k = hereKey(), v = heatOf(k); if (k !== HEA.k){ HEA.k = k; HEA.lv = HLV.filter(x => v >= x).length - 1; HEA.show = v; } HEA.show = damp(HEA.show, v, 1.6, dt); HEA.sky = damp(HEA.sky, AR.on || REC.on || STORY.on ? 0 : clamp((v - 42) / 52, 0, 1), .9, dt); heatHud(); smokeFrame(dt);
  if (HEA.sky > .3 && !ROOM.cur && !AR.on && !LUNA.on){ HEA.emb -= dt * HEA.sky * (LOW ? 7 : 16); while (HEA.emb < 0){ HEA.emb++; const c = camera.position, x = c.x + RR(-18, 18), z = c.z + RR(-18, 18); FXA.emit(x, groundY(x, z) + RR(0, 7), z, RR(-1, 1.6), RR(.8, 2.4), RR(-1, 1), RR(1.6, 3.4), RR(.03, .07), .01, C_EMBER, .95, -.35, .3); } }
  HEA.tick -= dt; if (HEA.tick > 0) return; HEA.tick = 1; for (const q in HEA.mine){ HEA.mine[q] -= q === k ? (W.stars ? .03 : .11) : .06; if (HEA.mine[q] <= 0) delete HEA.mine[q]; } for (const q in DIP.fr){ DIP.fr[q] -= .035; if (DIP.fr[q] <= 0) delete DIP.fr[q]; }
  const lv = HLV.filter(x => v >= x).length - 1; HEA.lvT--; if (lv > HEA.lv && lv >= 2 && HEA.lvT <= 0 && !STORY.on && !REC.on && !AR.on && !TUT.on){ HEA.lvT = 25; showBanner(`${nameOf(k)} Heat ${Math.round(v)}`, `${HLV_N[lv]}. 경비가 늘고 보상은 ${heatMul(k).toFixed(1)}배예요`, 'streak'); } if (HEA.lvT <= 0 || lv < HEA.lv) HEA.lv = lv;
  const H = hotSpot().k; if (H !== HEA.hot){ if (HEA.hot && !REC.on && !STORY.on && !AR.on) NW.q.push(`난전지가 ${nameOf(HEA.hot)}에서 ${J(nameOf(H), '으로')} 옮겨 갔어요. 보상 ${heatMul(H).toFixed(1)}배`); HEA.hot = H; }
  if (cityNet()){ HEA.outT--; const o = Object.keys(HEA.out); if (o.length && HEA.outT <= 0){ HEA.outT = 6; const d = {}; for (const q of o) d[q] = Math.round(HEA.out[q] * 10) / 10; HEA.out = {}; netSend({ t: 'ht', d, m: Object.fromEntries(Object.entries(HEA.mine).map(([a, b]) => [a, Math.round(b)])) }); } } else { HEA.out = {}; HEA.srv = {}; }
}
function heatTell(){ netSend({ t: 'ht', d: {}, m: Object.fromEntries(Object.entries(HEA.mine).map(([a, b]) => [a, Math.round(b)])) }); }
const netMsgWD = netMsg;
netMsg = function(m){ if (m.t === 'hw'){ HEA.srv = {}; if (m.h && typeof m.h === 'object') for (const k of WKEY){ const v = +m.h[k]; if (v > 0) HEA.srv[k] = Math.min(80, v); } return; } if (m.t === 'welcome' && m.md !== 'arena') setTimeout(heatTell, 260); return netMsgWD(m); };
// ---------- 세계 지도: 낮과 밤이 흐르는 점 지도 위에 나라마다의 열기 ----------
const WMASK = atob('PlrwA//gAAAAQI///wgAAAHmf4P/gAAHAAG/////8AD9b+XB/gAAP/L/v//////4//+HofAcAHvP////////8v/+AIDgAAHv//////////D//AcAIAAD5f///////8YA//4H4AAAAGP///////AYAP//5/AAACEH///////AOAD//+f8AAC7////////+CAAf///0AAAJ/////////QAAD///84AAB/////////wAAA////wAAAf/35/////4AAAP///AAAA+N4Gf////4wAAD///AAAAPEt/3////YIAAAf//gAAADwRf8////zEAAAD//8AAAAPwZ/////8XAAAAf/8AAAAP+IP/////CAAAAB/yAAAAD////////4AAAAAvgQAAAB//+/f///8AAAAAF4AAAAA///363///AAAAAAODAAAAf//8/w/3/AAAAAADiEAAAH///v4H5+AAAAAAAfgAAAA///58B4PggAAAAAAeAAAAf///eAMB8IAAAAAABgAAAH///8ADAfDAAAAAAAI/AAA////wAwEgQAAAAAABfwAAH///8ACAAGAAAAAAAH/gAA8//+AAAoMAAAAAAAB/8AAAD//gAAEGAAAAAAAA//AAAA//gAAAjgAAAAAAAP/8AAAP/wAAAM6FAAAAAAH//4AAB/8AAABAAcAAAAAA///AAAf/AAAAGAHgAAAAAH//wAAH/wAAAABAEAAAAAB//4AAB/8AAAAADgAAAAAAP/8AAAf/EAAAACxAAAAAAB//AAAH/jAAAAB/wAAAAAAP/wAAB/wwAAAA/+AAAAAAD/4AAAP8YAAAA//wAAAAAA/4AAAD/CAAAAf/+AAAAAAP+AAAA/gAAAAD//gAAAAAH/AAAAHwAAAAA//4AAAAAB/gAAAB8AAAAAPH+AAAAAAfwAAAAAAAAAACAfAAAAAAH4AAAAAAAAAAAADwAAAAAB4AAAAAAAAAAAAAAAIAAAA+AAAAAAAAAAAAACAEAAAAPAAAAAAAAAAAAAAAEAAAADwAAAAAAAAAAAAAAAAAAAA4AAAAAAAAEAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=='), WMW = 128, WMH = 55, WM0 = -130, WMT = 74, wmLand = (i, j) => { const n = j * WMW + i; return WMASK.charCodeAt(n >> 3) >> (7 - (n & 7)) & 1; };
const WMN = { uk: [-7, 3], eu: [-3, -3], it: [3, -3], home: [-1, -2], jp: [2, 1], cn: [-3, 2], eg: [0, -1] };   // 가까운 나라가 겹치지 않게 조금 옮긴다
const wmXY = (k, S) => { const [a, l] = GEOC[k], n = WMN[k] || [0, 0]; let lon = l + n[0]; if (lon < WM0) lon += 360; return [(lon - WM0) / 2.5 * S, (WMT - a - n[1]) / 2.5 * S]; };
const heatCol = v => { const L = [[0, 243, 226, 178], [35, 255, 200, 92], [60, 240, 122, 40], [100, 224, 40, 20]]; for (let i = 1; i < L.length; i++) if (v <= L[i][0]){ const a = L[i - 1], b = L[i], t = (v - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(q => Math.round(lerp(a[q], b[q], t))); } return L[3].slice(1); };
function worldDraw(c, o = {}){
  const g = c.getContext('2d'), S = c.width / WMW, H0 = c.height, P2 = Math.PI * 2, ut = timeAt('home') - 9, dec = -.21, sd = Math.sin(dec), cd = Math.cos(dec), tm = performance.now() / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1c1a17'; g.fillRect(0, 0, c.width, H0);
  const lum = (lon, lat) => { const h = (lon / 15 + ut - 12) * Math.PI / 12, r = lat * Math.PI / 180, z = Math.sin(r) * sd + Math.cos(r) * cd * Math.cos(h); return clamp((z + .1) / .32, 0, 1); };
  for (let i = 0; i < WMW; i++){ const a = lum(WM0 + (i + .5) * 2.5, 8); if (a > .02){ g.fillStyle = `rgba(245,226,180,${(a * .1).toFixed(3)})`; g.fillRect(i * S, 0, S, H0); } }
  for (let j = 0; j < WMH; j++) for (let i = 0; i < WMW; i++) if (wmLand(i, j)){ const a = lum(WM0 + (i + .5) * 2.5, WMT - (j + .5) * 2.5), q = v => Math.round(v); g.fillStyle = `rgb(${q(lerp(84, 226, a))},${q(lerp(78, 209, a))},${q(lerp(72, 166, a))})`; g.beginPath(); g.arc((i + .5) * S, (j + .5) * S, S * .36, 0, P2); g.fill(); }
  g.globalCompositeOperation = 'lighter'; for (const k of WKEY){ const v = heatOf(k); if (v < 22) continue; const [x, y] = wmXY(k, S), r = S * (3 + v * .11) * (k === HEA.hot ? 1 + .1 * Math.sin(tm * 3) : 1), G = g.createRadialGradient(x, y, 0, x, y, r), a = clamp(v / 100, 0, 1); G.addColorStop(0, `rgba(255,${Math.round(150 - v)},40,${(a * .95).toFixed(2)})`); G.addColorStop(.45, `rgba(214,52,16,${(a * .5).toFixed(2)})`); G.addColorStop(1, 'rgba(160,20,8,0)'); g.fillStyle = G; g.fillRect(x - r, y - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over';
  const arc = (a, b, colr, dash) => { const [x1, y1] = wmXY(a, S), [x2, y2] = wmXY(b, S), mx = (x1 + x2) / 2, my = Math.min(y1, y2) - Math.abs(x2 - x1) * .2 - S * 2; g.strokeStyle = colr; g.lineWidth = Math.max(1.6, S * .32); g.setLineDash(dash); g.lineDashOffset = -tm * S * 5; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(mx, Math.max(S * 2, my), x2, y2); g.stroke(); g.setLineDash([]); };
  if (o.route) for (let i = 1; i < o.route.length; i++) arc(o.route[i - 1], o.route[i], '#fff8ea', [S * 1.1, S * .9]); if (o.from && o.to && o.from !== o.to) arc(o.from, o.to, '#fff8ea', [S * 1.1, S * .9]);
  for (const k of WKEY){ const [x, y] = wmXY(k, S), v = heatOf(k), C = heatCol(v), r = S * (.85 + v * .008); g.fillStyle = `rgb(${C})`; g.beginPath(); g.arc(x, y, r, 0, P2); g.fill(); g.lineWidth = S * .28; g.strokeStyle = '#1c1a17'; g.stroke(); }
  const chip = (k, t, bg, fg, up) => { const [x, y] = wmXY(k, S), fs = Math.max(11 * (c.width / (o.css || c.width)), S * 1.9); g.font = `900 ${fs}px "Noto Sans KR",sans-serif`; const w = g.measureText(t).width + fs * .9, h = fs * 1.5, X = clamp(x - w / 2, 2, c.width - w - 2), Y = clamp(up ? y - h - S * 1.9 : y + S * 1.9, 2, H0 - h - 2); g.fillStyle = bg; g.beginPath(); if (g.roundRect) g.roundRect(X, Y, w, h, fs * .22); else g.rect(X, Y, w, h); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, X + w / 2, Y + h * .54); };
  if (HEA.hot && HEA.hot !== o.to) chip(HEA.hot, `난전지 ${nameOf(HEA.hot)} ${Math.round(heatOf(HEA.hot))}`, '#b8301a', '#fff8ea', true); if (o.to) chip(o.to, `${nameOf(o.to)} ${hhmm((timeAt(o.to) + (cityNet() ? 0 : flyHours(o.from || HEA.k, o.to))) % 24)}`, '#ffdf8a', '#1c1a17', true); chip(HEA.k, '지금 여기', '#f5eedd', '#1c1a17', false);
}
// 화면에 붙어 있는 동안만 다시 그린다
function worldMap(o){ const c = document.createElement('canvas'); c.className = 'wmap'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', '나라마다의 Heat와 낮밤을 보여 주는 세계 지도'); const w = Math.min(600, $('shop').clientWidth || innerWidth), dpr = Math.min(2, devicePixelRatio || 1); c.width = Math.round(w * dpr / WMW) * WMW; c.height = Math.round(c.width * WMH / WMW); o.css = w; const go = () => { if (!c.isConnected || $('shop').classList.contains('hidden')) return; worldDraw(c, o); setTimeout(() => requestAnimationFrame(go), 90); }; setTimeout(go, 0); c.redo = () => worldDraw(c, o); return c; }
// 창 위쪽: 왼쪽에 지도, 오른쪽에 설명 (휴대폰에서는 위아래로)
function mapTop(L, o, ...nodes){ const w = uiEl('div', 'wtop'), t = uiEl('div', 'wtx'); w.append(worldMap(o), t); t.append(...nodes); L.append(w); return w; }
const SUNI = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.4"/><path d="M8 .8v2.2M8 13v2.2M.8 8H3M13 8h2.2M2.9 2.9l1.6 1.6M11.5 11.5l1.6 1.6M2.9 13.1l1.6-1.6M11.5 4.5l1.6-1.6" fill="none" stroke-width="1.6" stroke-linecap="round"/></svg>', MOONI = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M12.8 10.6A6 6 0 0 1 5.4 3.2a6 6 0 1 0 7.4 7.4z"/></svg>';
const dayT = t => t > 6 && t < 18.4;
// 그 시각에 할 수 있는 일을 짧은 꼬리표로
function placeTags(k, t){ const L = []; if (hasBank(k)) L.push(openAt('bank', k, t) ? ['on', '은행'] : ['off', '은행 닫힘']); if (openAt('market', k, t)) L.push(['nt', '암시장']); if (k !== 'home' && k !== 'aq' && openAt('museum', k, t)) L.push(['nt', '박물관 1.5배']); if (FORMS.some(F => F.A.key === k) && openAt('parade', k, t)) L.push(['on', '사열']); const d = dipOf(k), st = heatAt(k); if (st) L.push(['bad', `수배 ${st}`]); if (d > 0) L.push(['bad', '비자 까다로움']); if (d < 0) L.push(['ok', '환영']); return L; }
function worldRow(k, t, right, act, off, big){
  const b = uiEl('button', 'wr' + (big ? ' big' : '')), v = Math.round(heatOf(k)), a = uiEl('span', 'wr-t'); a.innerHTML = dayT(t) ? SUNI : MOONI; a.append(uiEl('i', '', hhmm(t))); const n = uiEl('div', 'wr-n'), h = uiEl('div', 'wr-h'), u = uiEl('u'), tg = uiEl('div', 'wr-g'); n.append(uiEl('b', '', nameOf(k)), a); u.style.width = v + '%'; u.style.background = `rgb(${heatCol(v)})`; const s = uiEl('s'); s.append(u); h.append(s, uiEl('em', '', String(v)));
  for (const [c, x] of placeTags(k, t)) tg.append(uiEl('i', c, x)); b.append(n, h, tg); if (right) b.append(uiEl('strong', '', right)); b.disabled = !!off; if (act) b.addEventListener('click', act); return b;
}
function openWorld(){
  if (!player) return; const L = uiSheet('svc', '세계의 열기', true), k0 = HEA.k, H = hotSpot(), o = { from: k0, to: null }; L.className = 'ls wl'; $('shopMoney').textContent = `다음 난전지까지 ${Math.floor(H.left / 60)}분 ${Math.floor(H.left % 60)}초`; if (RL.i >= 0) o.route = relay().route;
  mapTop(L, o, uiEl('h3', '', `지금 가장 뜨거운 곳은 ${nameOf(H.k)}`), uiEl('p', '', '난동을 부리면 그 나라의 Heat가 올라요. 높을수록 경비가 늘고 보상도 커져요. 은행은 낮에, 암시장과 박물관은 밤에 가세요.'), uiEl('p', '', '나라를 누르면 가까운 공항을 안내해요.'));
  const G = uiEl('div', 'wg'); for (const k of WKEY.slice().sort((a, b) => (b === k0) - (a === k0) || heatOf(b) - heatOf(a))){ const r = worldRow(k, timeAt(k), `${heatMul(k).toFixed(1)}배`, () => { if (k === k0) return; closeUI(); goAirport(k); }, false); if (k === k0) r.classList.add('me'); r.addEventListener('pointerenter', () => { o.to = k === k0 ? null : k; }); G.append(r); } L.append(G);
  const A = angry(); L.append(uiEl('p', '', A.length ? `지금 화난 나라: ${A.map(a => `${nameOf(a)} (친한 나라 ${friendsOf(a).map(nameOf).join(', ')} · 맞수 ${rivalsOf(a).map(nameOf).join(', ')})`).join(' / ')}` : '지금은 화난 나라가 없어요. 한 나라에서 크게 난동을 부리면, 그 나라와 친한 나라는 비자가 까다로워지고 맞수 나라는 표를 싸게 팔아요.'), uiEl('p', '', '친한 나라와 맞수는 월요일마다 제비뽑기로 바뀌는 게임 속 설정이에요. 실제 외교와는 관계없어요.'));
}
// ---------- 항공권: 출발 안내판 ----------
const ticketPrice = (from, A, k) => { const d = Math.hypot(A.x - from.x, A.z - from.z), v = dipOf(k); return Math.round((800 + d * .1) * (1 + W.stars * .4) * (v > 0 ? 1.5 : v < 0 ? .7 : 1) / 50) * 50; };
const openTicketWD = openTicket;
openTicket = function(from){
  if (ED !== 'game') return openTicketWD(from); const P = player; if (P.inCar) return; const k0 = (ABROAD.find(q => q.apObj === from) || { key: 'home' }).key, L = uiSheet('ticket', '출발 안내', true), o = { from: k0, to: null }, R = relay(), goal = R && RL.st >= 0 ? (LOOT.here === R.route[RL.st] ? null : R.route[RL.st]) : null; L.className = 'ls wl'; if (R) o.route = R.route;
  mapTop(L, o, uiEl('h3', '', from.name), uiEl('p', '', '시각은 도착했을 때의 현지 시각이에요. 은행이 열려 있을 때 닿게 고르세요.'), ...(W.stars > 0 ? [uiEl('p', '', `수배 중이라 가짜 여권 값이 붙어요 (표 값의 ${W.stars * 40}%).`)] : [])); const G = uiEl('div', 'wg'), pick0 = goal || HEA.want, L2 = WKEY.filter(k => k !== k0 && airOf(k)).sort((a, b) => (b === pick0) - (a === pick0) || (b === HEA.hot) - (a === HEA.hot) || heatOf(b) - heatOf(a));
  for (const k of L2){ const A = airOf(k), pr = ticketPrice(from, A, k), h = flyHours(k0, k), t = (timeAt(k) + (cityNet() ? 0 : h)) % 24, r = worldRow(k, t, `$${pr.toLocaleString()}`, () => { if (P.money < pr) return; P.money -= pr; HEA.want = null; closeUI(); flyTo(A, nameOf(k), pr); }, P.money < pr, k === pick0); r.querySelector('.wr-n').append(uiEl('small', '', `비행 ${hourTxt(h)}${k === goal ? ' · 한탕 목적지' : k === HEA.want ? ' · 고른 나라' : k === HEA.hot ? ' · 난전지' : ''}`)); r.addEventListener('pointerenter', () => { o.to = k; }); G.append(r); }
  if (L2[0] === pick0) o.to = pick0; L.append(G); if (P.money < 1600) L.append(uiEl('p', '', '돈이 모자라면 현금인출기를 털거나 휴대폰의 할 일을 해 보세요.'));
};
// 비행: 날아간 만큼 시간이 흐르고, 도착한 나라의 시각이 된다
const TRIPS = [];
function flyClock(k){ const a = CLK.k || 'home', h = cityNet() ? 0 : flyHours(a, k); clockTo(k, true); if (h){ ENV.tod = (ENV.tod + h) % 24; for (const q in HEA.mine) HEA.mine[q] *= Math.pow(.97, h); } setWeather('clear'); SKY.first = true; updateEnv(0, true); TRIPS.push([gameT, k]); while (TRIPS.length && gameT - TRIPS[0][0] > 720) TRIPS.shift(); if (new Set(TRIPS.map(q => q[1])).size >= 4) achieve('zones4'); return h; }
function arriveSay(k){ const t = timeAt(k), o = hasBank(k) && openAt('bank', k); return `현지 시각 ${hhmm(t)}${o ? ` · 은행이 ${hourTxt(Math.max(.5, Math.floor(closeIn('bank', k) * 2) / 2))} 뒤에 닫아요` : openAt('market', k) ? ' · 암시장이 열려 있어요' : ''}`; }
// ---------- 밤에만 여는 암시장: 나라마다 하나뿐인 밀수품을 사고판다 ----------
const GOODS = { home: ['말하는 곰 인형', 700], jp: ['한정판 고무 오리', 1200], cn: ['대나무 무전기', 800], in: ['금박 향신료 통', 900], ru: ['열두 겹 나무 인형', 1100], ke: ['사자 울음 상자', 1000], eg: ['가짜 파라오 가면', 1300], it: ['비밀 피자 반죽', 900], eu: ['냄새 심한 치즈', 1000], uk: ['세금 안 낸 홍차', 850], br: ['축구공 모양 커피콩', 950], us: ['주인 잃은 홈런볼', 1100], pe: ['라마 털 양말', 750], mx: ['폭발하는 매운 소스', 900], au: ['캥거루 권투 장갑', 1000], isl: ['노래하는 코코넛', 650], aq: ['만 년 된 얼음', 1500] };
const SMG = { bag: {}, max: 6, sold: new Set() }, bagN = () => Object.values(SMG.bag).reduce((a, b) => a + b, 0), goodsOut = to => Object.keys(SMG.bag).filter(k => k !== to && SMG.bag[k] > 0);
const sellAt = (g, k) => Math.round(GOODS[g][1] * (1.3 + flyHours(g, k) * .055) * (1 + heatOf(k) * .004) * (dipOf(k) < 0 ? 1.3 : 1) / 10) * 10;
function openMarket(k, W0, an, ap){
  if (!openAt('market', k)) return notify(`암시장은 밤 8시부터 새벽 5시까지 열어요. 지금은 ${hhmm(timeAt(k))}이에요`, 4); const P = player, G = GOODS[k], L = [];
  for (const g of goodsOut(k)){ const n = SMG.bag[g], v = sellAt(g, k); L.push({ name: `${GOODS[g][0]} ${n}개 팔기`, desc: `${nameOf(g)}에서 가져온 물건이에요. 하나에 ${won(v)}${dipOf(k) < 0 ? ' (맞수 나라라 30% 더 받아요)' : ''}`, tag: won(v * n), act: () => { P.money += v * n; delete SMG.bag[g]; SMG.sold.add(g); sfx('cash'); dailyEvent('trade', 1); if (SMG.sold.size >= 5) achieve('trade5'); showBanner('밀수 성공', `${J(GOODS[g][0], '을')} ${won(v * n)}에 팔았어요`, 'win'); updateHUD(true); saveLocal(); } }); }
  const left = SMG.max - bagN(); if (left > 0) L.push({ name: G[0], desc: `${nameOf(k)}에서만 나오는 밀수품이에요. 멀리 가져갈수록 비싸게 팔려요. 가방 ${bagN()}/${SMG.max}`, price: G[1], act: () => { SMG.bag[k] = (SMG.bag[k] || 0) + 1; sfx('pick'); saveLocal(); setTimeout(() => openMarket(k, W0, an, ap), 60); } }); else L.push({ name: '가방이 가득 찼어요', desc: '다른 나라 암시장에서 먼저 팔아 주세요', act: () => {} });
  if (W0){ const own = P.weapons[W0]; L.push({ name: own ? `${WEAPONS[W0].name} 탄약 ${an}발` : WEAPONS[W0].name, desc: own ? '이 나라에서만 구해요' : `${WEAPONS[W0].d}. 다른 나라로 가져가면 밀수품이에요`, price: own ? ap : BD.price[W0], act: () => { if (own) own.ammo += an; else { P.weapons[W0] = { clip: WEAPONS[W0].clip, ammo: WEAPONS[W0].start }; swapWeapon(W0); achieve('smug'); showBanner(WEAPONS[W0].name, WEAPONS[W0].d, 'win'); } updateHUD(true); saveLocal(); } }); }
  for (const f of MARKET_X) for (const it of f(k)) L.push(it); openSvc(`${nameOf(k)} 암시장`, `새벽 5시까지 열어요. 지금 ${hhmm(timeAt(k))}. 밀수품은 국경 심사에 걸릴 수 있어요.`, L);
}
const MARKET_X = [];   // 다른 모듈이 암시장에 내놓는 물건
DAILY_POOL.push({ id: 'trade', n: '암시장에서 밀수품 팔기', goal: 1, r: 1800 });
// ---------- 저장, 휴대폰, 안내 ----------
const extrasInitWD = extrasInit;
extrasInit = function(d){ extrasInitWD(d); buildSmoke(); CLK.k = hereKey(); CLK.d = 0; if (d){ if (d.hm && typeof d.hm === 'object') for (const k of WKEY){ const v = +d.hm[k]; if (v > 0) HEA.mine[k] = Math.min(78, v); } if (d.df && typeof d.df === 'object') for (const k of WKEY){ const v = +d.df[k]; if (v > 0) DIP.fr[k] = Math.min(100, v); } if (d.sg && typeof d.sg === 'object'){ for (const k of WKEY){ const n = d.sg.b && d.sg.b[k] | 0; if (n > 0) SMG.bag[k] = Math.min(6, n); } for (const k of d.sg.s || []) if (GOODS[k]) SMG.sold.add(k); } } };
const extraSnapWD = extraSnap;
extraSnap = function(){ const r = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v)])); return { ...extraSnapWD(), hm: r(HEA.mine), df: r(DIP.fr), sg: { b: SMG.bag, s: [...SMG.sold] } }; };
const updateExtrasWD = updateExtras;
updateExtras = function(dt){ updateExtrasWD(dt); guard('시차', () => clockFrame(dt)); guard('열기', () => worldFrame(dt)); };
const phoneAppsWD = phoneApps;
phoneApps = function(){ const L = phoneAppsWD(); if (ED === 'game') for (const a of L) if (a[1] === '추천 거리') a[0] = '수첩'; const i = L.findIndex(a => a[1] === '글로벌 한탕'); L.splice(i + 1, 0, ['추천', '세계의 열기', () => { closeUI(); setTimeout(openWorld, 60); }]); return L; };
addEventListener('keydown', e => { if (e.code === 'KeyK' && !e.repeat && started && !paused && !NET.typing && !uiOpen && !player.dead && !JAIL.on) openWorld(); });
if (!IS_TOUCH) KEYS.splice(KEYS.length - 1, 0, ['K', '세계의 열기']);
GUIDE.splice(1, 0, ['세계의 열기', '나라마다 Heat가 0부터 100까지 있어요. 난동을 부리면 오르고 가만히 있으면 식어요. 높을수록 경비가 늘고, 금고와 유물 보상이 두 배 반까지 커져요. 10분마다 난전지가 다른 나라로 옮겨 가요. 미니맵 둘레의 눈금이 지금 나라의 Heat예요.'], ['시차와 여는 시간', '나라마다 실제 시차만큼 시각이 달라요. 은행과 대사관 창구, 군대 사열은 낮에만 열고, 암시장은 밤에만 열어요. 박물관은 밤에 경비가 적고 값도 1.5배예요. 비행기를 타면 날아간 시간만큼 시계가 흘러요.'], ['이번 주 외교', '한 나라에서 크게 난동을 부리면 외교 마찰이 생겨요. 그 나라와 친한 나라는 표가 비싸지고 심사가 까다로워요. 맞수 나라는 표를 싸게 팔고, 밀수품을 비싸게 사고, 대사관에서 망명을 받아 줘요. 친한 나라와 맞수는 월요일마다 제비뽑기로 바뀌는 게임 속 설정이에요.'], ['암시장', '밤 8시부터 새벽 5시까지 공항 옆 검은 밴에서 열려요. 나라마다 하나뿐인 밀수품을 사서 먼 나라에 팔수록 많이 남아요. 가방에는 여섯 개까지 들어가고, 국경 심사에 걸릴 수 있어요.']);
TIPS.push('은행은 그 나라 시각으로 아침 9시부터 오후 6시까지만 열어요.', 'Heat가 높은 나라일수록 보상도 커요. 세계의 열기에서 지금 가장 뜨거운 곳을 찾아보세요.', '암시장은 밤에만 열어요. 멀리 가져간 물건일수록 비싸게 팔려요.');
