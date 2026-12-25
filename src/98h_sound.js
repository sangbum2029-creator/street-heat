// =================== 살아 있는 소리: 기어를 바꾸는 엔진, 지나가는 차, 사이렌, 바닥마다 다른 발소리, 도시의 숨소리 ===================
const SNDL = { t: 0, on: false, me: null, near: [], sir: [], bed: {}, loops: {}, st: { g: 0, rpm: .15, load: 0, cut: 0, was: 0, c: null }, ev: 6, nt: 0, inCar: 0, inn: 0, town: 0, stepT: new WeakMap(), hl: [], ht: 0, wet: 0 };
const sndAim = (p, v, tau = .08) => { const o = p._v; if (o !== undefined && Math.abs(v - o) < Math.max(.0008, Math.abs(o) * .012)) return; p._v = v; p.setTargetAtTime(v, AU.ctx.currentTime, tau); };
// 계속 도는 소리 하나: 소리통 → 거르기 → 크기 → 왼쪽과 오른쪽
class LoopV {
  constructor(bus, wet = 0){ const X = AU.ctx; this.f = X.createBiquadFilter(); this.f.type = 'lowpass'; this.f.frequency.value = 12000; this.f.Q.value = .4; this.g = X.createGain(); this.g.gain.value = 0; this.f.connect(this.g); let o = this.g; if (X.createStereoPanner){ this.p = X.createStereoPanner(); o.connect(this.p); o = this.p; } o.connect(bus || AU.fx); if (wet){ const w = X.createGain(); w.gain.value = wet; o.connect(w); w.connect(AU.wet); } this.S = {}; }
  src(k, name, vol = 1){ let e = this.S[k]; if (e && e.n === name) return e; const b = bankBuf(name); if (!b) return null; if (e){ try { e.s.stop(); } catch (x){} e.s.disconnect(); } const X = AU.ctx; if (!e){ e = this.S[k] = { g: X.createGain() }; e.g.gain.value = vol; e.g.connect(this.f); } e.n = name; e.s = X.createBufferSource(); e.s.buffer = b; e.s.loop = true; e.s.connect(e.g); e.s.start(0, rand() * b.duration); return e; }
  set(v, cut, pan, tau = .08){ sndAim(this.g.gain, v, tau); if (cut !== undefined) sndAim(this.f.frequency, clamp(cut, 60, 18000), tau); if (pan !== undefined && this.p) sndAim(this.p.pan, pan, tau); }
}
// ---------- 엔진 ----------
const ENGK = { i4: { a: ['eng/i4@1900', 1900], b: ['eng/i4@4600', 4600], lo: 850, hi: 6300, v: .36, G: [.2, .37, .57, .8, 1.04] }, v8: { a: ['eng/v8@1500', 1500], b: ['eng/v8@4200', 4200], lo: 700, hi: 5700, v: .42, G: [.25, .46, .72, 1.04], pop: 1 }, v10: { a: ['eng/v10@2600', 2600], b: ['eng/v10@6400', 6400], lo: 1000, hi: 8300, v: .34, G: [.17, .31, .47, .65, .84, 1.05], pop: 1 }, bike: { a: ['eng/bike@3000', 3000], b: ['eng/bike@8000', 8000], lo: 1300, hi: 10400, v: .34, G: [.18, .32, .48, .66, .85, 1.05], pop: 1 }, dsl: { a: ['eng/dsl@900', 900], b: ['eng/dsl@1900', 1900], lo: 560, hi: 2350, v: .44, G: [.14, .26, .42, .6, .8, 1.05] }, one: { a: ['eng/one@2600', 2600], b: ['eng/one@5600', 5600], lo: 1500, hi: 7300, v: .3, cvt: 1 }, whine: { a: ['whine', 3000], lo: 500, hi: 9500, v: .07, cvt: 1, ev: 1 }, rotor: { a: ['rotor', 1000], lo: 820, hi: 1080, v: .5, cvt: 1 }, jet: { a: ['jet', 1000], lo: 560, hi: 1650, v: .42, cvt: 1 } };
const ENGC = { muscle: 'v8', pickup: 'v8', limo: 'v8', suv: 'v8', jeep: 'v8', police: 'v8', boat: 'v8', sports: 'v10', super: 'v10', bike: 'bike', snowmo: 'bike', jetski: 'bike', vespa: 'one', tuktuk: 'one', dinghy: 'one', bus: 'dsl', dbus: 'dsl', truck: 'dsl', tank: 'dsl', amph: 'dsl', tractor: 'dsl', fork: 'dsl', swat: 'dsl', patrol: 'dsl', warship: 'dsl', loco: 'dsl', heli: 'rotor', jet: 'jet', plane: 'jet', spaceship: 'jet', kick: 'whine' };
const engOf = c => c.t.animal || c.t.runner || !c.t.eng && c.t.eng !== undefined || c.type === 'barr' || c.type === 'rcar' ? null : c.t.ev || c.t.quiet ? 'whine' : ENGC[c.type] || (c.t.fly ? 'jet' : c.t.boat ? 'v8' : 'i4');
// 속도에서 기어와 회전수를 구한다. 기어를 올리면 회전수가 떨어졌다가 다시 오른다
function gearRpm(S, K, r, thr, dt){
  if (K.cvt){ S.rpm = damp(S.rpm, clamp(.08 + Math.max(r * .82, thr > .1 ? .18 : 0) + thr * .12, 0, 1.05), K.ev ? 8 : 4, dt); return S.rpm; }
  const G = K.G; S.cut = Math.max(0, S.cut - dt); let f = r / G[S.g]; if (S.cut <= 0){ if (f > .97 && S.g < G.length - 1){ S.g++; S.cut = .16; S.up = 1; f = r / G[S.g]; } else if (S.g && r < G[S.g - 1] * .74){ S.g--; f = r / G[S.g]; if (thr <= .1) S.cut = .08; } }
  const tg = clamp(Math.max(f, r < .1 && thr > .1 ? .2 + .24 * thr : 0), 0, 1.06); S.rpm = damp(S.rpm, tg, S.cut > 0 ? 16 : tg > S.rpm ? 7 : 5, dt); return S.rpm;
}
function engineVoice(V, K, rpm, load, vol, cut, pan, dop = 1, near = 1){
  const R = K.lo + (K.hi - K.lo) * rpm, a = V.src('a', K.a[0]), b = near && K.b ? V.src('b', K.b[0]) : null; if (!a){ V.set(0); return; } const k = b ? ss(K.a[1] * 1.15, K.b[1] * .9, R) : 0; sndAim(a.s.playbackRate, clamp(R / K.a[1] * dop, .2, 3.2), .03); sndAim(a.g.gain, Math.cos(k * Math.PI / 2), .05); if (b){ sndAim(b.s.playbackRate, clamp(R / K.b[1] * dop, .2, 3), .03); sndAim(b.g.gain, Math.sin(k * Math.PI / 2), .05); } V.set(vol, cut, pan, .05);
}
const closing = (x, z, vx, vz) => { const c = camera.position, dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz) || 1, P = player, mx = P.inCar ? P.car.vx : P.vx || 0, mz = P.inCar ? P.car.vz : P.vz || 0; return clamp(1 + 1.5 * ((vx - mx) * dx + (vz - mz) * dz) / d / 343, .8, 1.26); };
function myEngine(dt, live){
  const L = SNDL, P = player, c = live && P.inCar && P.car, S = L.st; if (!L.me){ if (!c) return; L.me = new LoopV(AU.fx, .05); L.road = new LoopV(); L.wind = new LoopV(); L.skid = new LoopV(AU.fx, .06); }
  const k = c && !c.dead ? engOf(c) : null, K = k && ENGK[k], mv = c ? moveInput() : null; if (c !== S.c){ S.c = c || null; S.g = 0; S.rpm = .1; S.load = 0; }
  const v = c ? Math.abs(c.vF) : 0, r = c ? v / c.t.vmax : 0;
  if (K){
    const drv = c.driver === 'player' ? Math.abs(mv.y) < .05 ? 0 : mv.y * (c.vF < -.5 ? -1 : 1) : clamp((v - (S.pv || 0)) / Math.max(dt, .01) * .25 + .3, 0, 1), thr = clamp(drv, 0, 1), boost = c.driver === 'player' && inp.nitro && P.nitro > 0; S.pv = v; S.up = 0; const rpm = gearRpm(S, K, r, thr, dt), cutL = S.cut > 0 ? .25 : 1; S.load = damp(S.load, (boost ? 1.15 : thr) * cutL, 12, dt); const id = (c.id * 7 % 1) * .06 - .03;
    engineVoice(L.me, K, rpm, S.load, K.v * (.42 + .58 * S.load) * (.72 + .28 * rpm) * (boost ? 1.15 : 1), k === 'rotor' || k === 'jet' ? 9000 : K.ev ? 6000 : 620 + S.load * 4600 + rpm * 4300, 0, 1 + id);
    // 밟았다 떼면 배기관에서 남은 기름이 툭툭 터진다
    if (K.pop && !c.t.boat){ if (S.up && rpm > .5) sndPlay(`pop/${rand() * 2 | 0}`, c.x, c.z, .14, 14, 160, .12, .12); if (S.was > .7 && thr < .1 && rpm > .52){ const n = 1 + (rand() * 3 | 0); for (let i = 0; i < n; i++) sndPlay(`pop/${rand() * 2 | 0}`, c.x, c.z, RR(.16, .3), 14, 160, .16, .16, 0, .06 + i * RR(.07, .13)); if (!LOW){ const s = Math.sin(c.yaw), o = Math.cos(c.yaw); for (let i = 0; i < 3; i++) FXA.emit(c.x - s * c.t.L * .52 - o * .4, c.y + .34, c.z - o * c.t.L * .52 + s * .4, c.vx - s * 3, .3, c.vz - o * 3, .09, .16, .3, C_FIRE, .9); } } S.was = damp(S.was, thr, thr > S.was ? 6 : 14, dt); if (thr < .1 && S.was < .3) S.was = 0; }
  } else L.me.set(0, undefined, undefined, .06);
  // 바퀴와 바람, 미끄러지는 타이어
  const wheel = c && !c.dead && !c.t.fly && !c.t.animal && !c.t.runner, boat = c && (c.t.boat || c.wet), air = c && c.air, q = clamp(v / 34, 0, 1.4), snow = SNO.k > .3 && !AR.on; if (wheel || boat) L.road.src('a', boat || snow ? 'sksn' : 'road'); L.road.set(wheel && !air ? Math.pow(q, 1.35) * (boat ? .3 : snow ? .2 : .26) : 0, boat ? 1500 + v * 90 : 500 + v * 60, 0, .12); if (L.road.S.a) sndAim(L.road.S.a.s.playbackRate, boat ? .55 + q * .35 : .7 + q * .55, .1);
  const fall = live && !P.inCar && !P.onGround && P.vy < -9 ? clamp((-P.vy - 9) / 22, 0, 1) : 0, wv = c ? c.t.fly ? clamp(v / 90, 0, 1) * .5 : Math.pow(clamp((v - 12) / 40, 0, 1.3), 1.4) * (c.t.bike || c.t.boat ? .5 : .26) : fall * .6; if (wv > .005) L.wind.src('a', 'wind'); L.wind.set(wv, 700 + (c ? v : -P.vy) * 90, 0, .2); if (L.wind.S.a) sndAim(L.wind.S.a.s.playbackRate, .9 + q * .7, .2);
  let sl = 0; if (wheel && !air && !boat && c.y < c.group.position.y + .5){ const s = Math.sin(c.yaw), o = Math.cos(c.yaw), vR = Math.abs(-c.vx * o + c.vz * s); sl = clamp((vR - 2) / 6, 0, 1); if (c.driver === 'player' && c.braking && v > 8) sl = Math.max(sl, .3 * clamp((v - 8) / 14, 0, 1)); if (mv && c.driver === 'player' && mv.y > .8 && v < 5 && v > .4 && c.t.acc > 10) sl = Math.max(sl, .34); if (OFR.on) sl *= .5; }
  if (sl > .02) L.skid.src('a', snow || OFR.on ? 'sksn' : 'skid'); L.skid.set(sl * (snow ? .42 : .34), 5000, 0, sl > .02 ? .04 : .09); if (L.skid.S.a) sndAim(L.skid.S.a.s.playbackRate, .82 + clamp(v / 40, 0, 1) * .34 - (c && c.t.L > 6 ? .22 : 0), .08);
}
// ---------- 지나가는 차, 사이렌, 헬기 ----------
function nearEngines(dt, live){
  const L = SNDL, N = LOW ? 2 : 4, C = camera.position, me = player.inCar ? player.car : null; L.nt -= dt;
  if (L.nt <= 0 || !live){ L.nt = .25; const Q = []; if (live && !ROOM.cur) for (const c of cars){ if (c === me || c.dead || !c.group.visible) continue; const v = Math.hypot(c.vx, c.vz); if (v < .6 && !c.driver && !c.ai && !c.remote) continue; const d = Math.hypot(c.x - C.x, c.z - C.z); if (d < 58 && engOf(c)) Q.push([d * (L.near.some(n => n.c === c) ? .8 : 1) / (1 + v / 24), c]); } Q.sort((a, b) => a[0] - b[0]); const W = Q.slice(0, N).map(q => q[1]);
    for (const n of L.near) if (n.c && !W.includes(n.c)) n.c = null; for (const c of W){ if (L.near.some(n => n.c === c)) continue; let n = L.near.find(q => !q.c); if (!n){ if (L.near.length >= N) continue; n = { V: new LoopV(AU.fx, .07), R: new LoopV(AU.fx, .04) }; L.near.push(n); } n.c = c; n.S = { g: 0, rpm: .15, cut: 0 }; } }
  for (const n of L.near){ const c = n.c; if (!c || !live){ n.V.set(0, undefined, undefined, .12); n.R.set(0, undefined, undefined, .12); continue; } const K = ENGK[engOf(c)], v = Math.hypot(c.vx, c.vz), h = hearAt(c.x, c.z), d = Math.hypot(h.d, c.y - C.y), far = clamp(1 - d / 62, 0, 1), dop = closing(c.x, c.z, c.vx, c.vz), up = v > (n.v || 0) - .02; n.v = damp(n.v || 0, v, 5, dt); const rpm = gearRpm(n.S, K, v / c.t.vmax, up && v > .5 ? .5 : 0, dt), big = K === ENGK.rotor ? 3 : 1; engineVoice(n.V, K, rpm, .5, K.v * (up ? 1.05 : .7) * far * big / (1 + Math.pow(d / 7, 1.5)), (1500 + rpm * 4200) * (1 - .4 * h.back), h.pan, dop * (1 + (c.id * 13 % 1) * .08 - .04), 0); n.R.src('a', SNO.k > .3 ? 'sksn' : 'road'); n.R.set(Math.pow(clamp(v / 26, 0, 1.4), 1.4) * .42 * far / (1 + Math.pow(d / 5.5, 1.7)), 900 + v * 90, h.pan); if (n.R.S.a) sndAim(n.R.S.a.s.playbackRate, (.75 + v / 60) * dop, .08); }
}
const SIR_HILO = new Set(['uk', 'eu', 'it', 'ru', 'jp']);
function sirens(dt, live){
  const L = SNDL, C = camera.position, Q = []; if (live) for (const c of cars) if ((c.police || c.type === 'ambul') && (c.siren || c.ai?.mode === 'chase') && !c.dead){ const d = Math.hypot(c.x - C.x, c.z - C.z); if (d < 300) Q.push([d, c]); } Q.sort((a, b) => a[0] - b[0]); const N = LOW ? 1 : 2;
  for (let i = 0; i < N; i++){ let V = L.sir[i]; const q = Q[i]; if (!q){ if (V) V.set(0, undefined, undefined, .25); continue; } if (!V) V = L.sir[i] = new LoopV(AU.fx, .22); const [d, c] = q, h = hearAt(c.x, c.z), g = gridAt(c.x, c.z, 60), hl = c.type === 'ambul' || g && SIR_HILO.has(g.abroad), e = V.src('a', hl ? 'hilo' : d < 34 && c.ai?.mode === 'chase' ? 'yelp' : 'wail'); V.set((i ? .13 : .2) * (1 - d / 300) / (1 + Math.pow(d / 38, 1.5)) * (c === player.car ? .7 : 1) * (ROOM.cur ? .35 : 1), Math.max(600, 9000 * Math.exp(-d / 110)), h.pan, .1); if (e) sndAim(e.s.playbackRate, (1 + i * .035) * closing(c.x, c.z, c.vx, c.vz), .06); }
  let bd = 420, B = null; if (live) for (const H of helis){ const d = Math.hypot(H.pos.x - C.x, H.pos.y - C.y, H.pos.z - C.z); if (d < bd){ bd = d; B = H; } } if (B || L.heli){ const V = L.heli || (L.heli = new LoopV(AU.fx, .12)); if (!B) V.set(0, undefined, undefined, .3); else { V.src('a', 'rotor'); const h = hearAt(B.pos.x, B.pos.z); V.set(.6 * (1 - bd / 420) / (1 + Math.pow(bd / 34, 1.5)), 9000 * Math.exp(-bd / 130), h.pan, .1); } }
}
// ---------- 발소리: 딛는 바닥을 보고 고른다 ----------
function floorAt(x, y, z, me){
  if (me && RS.c) return 'stepm'; if (ROOM.cur) return ROOM_WOODEN.has(ROOM.cur.t) ? 'stepw' : 'step'; const up = y - groundY(x, z) > .5; if (AR.on) return AR.M && AR.M.id === 'barge' ? 'stepm' : AR.M && AR.M.id === 'ice' && !up ? 'stepn' : 'step'; if (up) return 'step'; if (SNO.k > .28) return 'stepn';
  const g = gridAt(x, z); if (!g) return 'stepg'; const b = g.blockAt(g.bix(x), g.biz(z)); return b && (b.type === 'park' || b.type === 'sub') ? 'stepg' : 'step';
}
let stepN = 0; function updateSounds(dt){
  const P = player; if (!AU.ctx || AU.muted || paused) return; chirps(dt);
  if (!P.inCar && !P.dead && P.onGround && !BRD.on){ const v = Math.hypot(P.vx, P.vz); if (v > 1){ const st = Math.floor(P.anim.phase / Math.PI); if (st !== lastStep){ lastStep = st; stepN++; sfx(floorAt(P.pos.x, P.pos.y, P.pos.z, true), P.pos.x, P.pos.z, (v > 5 ? 1.15 : v > 2.6 ? .8 : .5) * (P.crouch ? .4 : 1) * RR(.85, 1.1)); } } }
  // 가까이에서 뛰는 사람의 발소리는 어느 쪽에서 오는지 알려 준다
  const L = SNDL; L.ht -= dt; if (L.ht <= 0){ L.ht = .4; L.hl.length = 0; const add = (h, p) => { if (h === P || h.dead) return; const d = Math.hypot(p.x - P.pos.x, p.z - P.pos.z); if (d < 20) L.hl.push(h); }; for (const h of humans) if (h.group.visible) add(h, h.group.position); if (NET.on) for (const p of NET.peers.values()) if (p.h && p.h.group && p.h.group.visible) add(p.h, p.h.group.position); if (L.hl.length > 7) L.hl.length = 7; }
  for (const h of L.hl){ const a = h.anim; if (!a || a.spd < 2.2 || a.sit) continue; const st = Math.floor(a.phase / Math.PI), o = L.stepT.get(h); if (o === st) continue; L.stepT.set(h, st); if (o === undefined) continue; const g = h.group.position; sfx(floorAt(g.x, g.y, g.z), g.x, g.z, a.spd > 4 ? 1.5 : .9); }
}
// ---------- 도시의 숨소리: 먼 차 소리, 파도, 바람, 비, 풀벌레, 사람들 ----------
function ambience(dt, live){
  const L = SNDL, B = L.bed, X = AU.ctx; if (!B.f){ if (!live) return; B.f = X.createBiquadFilter(); B.f.type = 'lowpass'; B.f.frequency.value = 18000; B.f.Q.value = .3; B.f.connect(AU.out); for (const k of ['city', 'sea', 'wind', 'rain', 'night', 'crowd']) B[k] = new LoopV(B.f); }
  const P = player, px = P.inCar ? P.car.x : P.pos.x, pz = P.inCar ? P.car.z : P.pos.z, inn = !!ROOM.cur, box = P.inCar && !P.car.t.bike && !P.car.t.boat && !P.car.t.animal && !P.car.t.open, g = gridAt(px, pz, 30), shore = shoreDist(px, pz), hi = Math.max(0, camera.position.y - 30), ar = AR.on;
  sndAim(B.f.frequency, inn ? 320 : box ? 1500 : 18000, .2); L.town = damp(L.town, g && !ar ? 1 : 0, .7, dt);
  let n = 0; if (live && !P.inCar && !inn) for (const h of humans){ const q = h.group.position; if (!h.dead && !h.hostile && Math.abs(q.x - px) < 26 && Math.abs(q.z - pz) < 26) n++; } let cr = clamp((n - 3) / 14, 0, 1) * .8; if (FEST.on && !ar) cr = Math.max(cr, clamp(1 - (Math.hypot(px - FEST.x, pz - FEST.z) - 12) / 46, 0, 1)); L.cr = damp(L.cr || 0, cr, 1, dt);
  const put = (k, v, name = k) => { const V = B[k]; v = live ? v : 0; if (v > .003) V.src('a', name); V.set(v, undefined, undefined, .4); }, wn = SNO.k > .2;
  put('city', L.town * (.06 + .035 * ENV.day) * (1 - clamp(hi / 260, 0, .8))); put('sea', (shore < 170 ? Math.pow(1 - shore / 170, 1.7) : 0) * (hi > 0 ? Math.max(0, 1 - hi / 140) : 1) * .34); put('wind', .035 + (wn ? .07 : 0) + clamp(hi / 220, 0, 1) * .24 + (g ? 0 : .05) + (UPW.storm ? .2 : 0) + (ar ? .06 : 0)); put('rain', wn && ENV.rain ? 0 : ENV.rain * .4); put('night', !wn && ENV.night > .5 && ENV.rain < .3 && !ar && SEA.k !== 'winter' ? (g ? .12 : .3) : 0); put('crowd', L.cr * .34);
  // 울림: 건물 사이, 빈 들판, 방 안
  sndAim(AU.r_room.gain, inn ? .9 : 0, .2); sndAim(AU.r_city.gain, inn ? .08 : ar ? .75 : g ? 1 : .38, .3);
  if (!live || inn || ar || (L.ev -= dt) > 0) return; L.ev = RR(7, 17); const a = rand() * 6.28, D = RR(110, 200), x = px + Math.cos(a) * D, z = pz + Math.sin(a) * D, k = rand(), dayS = ENV.day > .4;
  if (shore < 190 && dayS && k < .6) sndPlay(`gull/${rand() * 2 | 0}`, px + Math.cos(a) * RR(25, 90), pz + Math.sin(a) * RR(25, 90), .2, 30, 260, .25, .12); else if (g && k < .55) sndPlay('horn', x, z, .5, 60, 330, .5, .12, RR(.16, .5)); else if (g && k < .72) sndPlay('wail', x + (x - px) * .4, z + (z - pz) * .4, .5, 60, 420, .4, .03, 5.5); else if (k < .9) sndPlay(`dog/${rand() * 2 | 0}`, px + Math.cos(a) * RR(50, 120), pz + Math.sin(a) * RR(50, 120), .34, 28, 260, .4, .14);
}
// ---------- 한 화면마다 ----------
function audioFrame(dt){
  if (!AU.ctx || !player || AU.ctx.state !== 'running') return; const L = SNDL; L.t += dt; if (L.t < (LOW ? .045 : .03)) return; const d = Math.min(.12, L.t); L.t = 0; const live = started && !paused && !AU.muted;
  guard('엔진 소리', () => myEngine(d, live)); guard('지나가는 차 소리', () => nearEngines(d, live)); guard('사이렌', () => sirens(d, live)); guard('주변 소리', () => ambience(d, live));
}
// ---------- 총알이 박히고 스치는 소리, 총마다 다른 뒷소리 ----------
const fxImpactSD = fxImpact, fxTracerSD = fxTracer, fxExplosionSD = fxExplosion, playerShootSD = playerShoot;
fxImpact = function(x, y, z, k){ if (k !== 'snow') sfx(k === 'metal' ? 'hm' : k === 'flesh' ? 'hf' : 'hc', x, z); return fxImpactSD(x, y, z, k); };
fxTracer = function(a, b){ const c = camera.position, dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L2 = dx * dx + dy * dy + dz * dz; if (L2 > 60){ const t = clamp(((c.x - a.x) * dx + (c.y - a.y) * dy + (c.z - a.z) * dz) / L2, 0, 1); if (t > .12 && t * t * L2 > 90){ const x = a.x + dx * t, y = a.y + dy * t, z = a.z + dz * t, d = Math.hypot(x - c.x, y - c.y, z - c.z); if (d < 5) sfx('whiz', x, z, 1 - d / 6.5); } } return fxTracerSD(a, b); };
fxExplosion = function(x, y, z, ...q){ const d = Math.hypot(x - camera.position.x, z - camera.position.z); if (d < 90) audioDuck(.7 * (1 - d / 100), .7); return fxExplosionSD(x, y, z, ...q); };
playerShoot = function(w){ playerShootSD(w); if (!AU.ctx || AU.muted || w.silent || w.melee) return; audioDuck(w.pellets || player.cur === 'sniper' ? .4 : .22, .25); const P = player; if (P.inCar) return; if (player.cur === 'shotgun') sndPlay('pump', P.pos.x, P.pos.z, .4, 5, 34, .05, .04, 0, .3); else if (player.cur === 'sniper') sndPlay('bolt/0', P.pos.x, P.pos.z, .42, 5, 34, .05, .04, 0, .52); };
// 단추를 누르는 작은 소리
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) sfx('tap'); }, true);
bankBoot();
