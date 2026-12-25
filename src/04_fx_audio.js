// =================== 소리 틀: 소리 은행(04c)의 소리를 거리, 방향, 울림에 맞춰 튼다 ===================
// out = 음악과 배경, fx = 그 자리에서 나는 소리. 둘 다 vol(음량) → mf(먹먹함) → 눌러 담기 → 스피커로 간다
const AU = { ctx: null, out: null, fx: null, vol: null, muted: false, noise: null, B: new Map(), ask: new Set(), v: [], last: {}, now: 0 }, AU_VOL = [0, .4, .75, 1];
// ---------- 소리 은행 받아 오기: 다른 일꾼이 만들어 주고, 일꾼을 못 쓰면 여기서 하나씩 만든다 ----------
const SBK = { w: null, q: [], lab: null, raw: new Map() };
function bankAsk(n){ if (AU.ask.has(n)) return; AU.ask.add(n); if (SBK.w) SBK.w.postMessage(n); else { SBK.q.push(n); if (SBK.q.length === 1) setTimeout(bankSlow, 30); } }
function bankGot(n, a){ if (!a) return; if (AU.ctx){ const b = AU.ctx.createBuffer(1, a.length, 32000); b.getChannelData(0).set(a); AU.B.set(n, b); } else SBK.raw.set(n, a); }
function bankSlow(){ const n = SBK.q[0]; if (!n) return; SBK.lab = SBK.lab || sndLab(); try { bankGot(n, SBK.lab.make(n)); } catch (e){ } SBK.q.shift(); if (SBK.q.length) setTimeout(bankSlow, started ? 60 : 8); }
function bankBoot(){
  try { const u = URL.createObjectURL(new Blob([`const L=(${sndLab})();onmessage=e=>{let a=null;try{a=L.make(e.data)}catch(x){}postMessage([e.data,a],a?[a.buffer]:[])}`], { type: 'text/javascript' })), w = new Worker(u); w.onmessage = e => bankGot(e.data[0], e.data[1]); w.onerror = () => { if (SBK.w !== w) return; SBK.w = null; const L = [...AU.ask].filter(n => !AU.B.has(n) && !SBK.raw.has(n)); SBK.q = L; if (L.length) setTimeout(bankSlow, 30); }; SBK.w = w; } catch (e){ SBK.w = null; }
  const V = LOW ? 2 : 3, L = ['tap', 'pick', 'cash', 'door', 'step/0', 'step/1', 'mission', 'whoosh/0', 'hit', 'kill', 'head']; for (let k = 0; k < V; k++) for (const n of ['pistol', 'smg', 'rifle', 'stepn', 'hc', 'hm', 'hf', 'shell', 'crash', 'shotgun', 'chip', 'whiz']) L.push(`${n}/${k}`); L.push('boom/0', 'boom/1', 'eng/i4@1900', 'eng/i4@4600', 'eng/v8@1500', 'eng/v8@4200', 'city', 'road', 'reload/0', 'empty', 'bolt/0', 'thud/0', 'punch/0', 'horn', 'skid', 'sksn', 'nitro', 'star', 'fail', 'stamp', 'glass/0', 'scrape/0', 'pop/0', 'pop/1', 'wail', 'yelp', 'sniper/0', 'stepg/0', 'stepg/1', 'stepw/0', 'stepw/1', 'stepm/0', 'stepm/1', 'wind', 'sea', 'pump', 'splash/0', 'thunder/0', 'crowd', 'rotor'); for (const n of L) bankAsk(n);
}
const bankBuf = n => { const b = AU.B.get(n); if (!b) bankAsk(n); return b; };
// ---------- 켜기 ----------
function audioInit(){
  try {
    if (AU.ctx){ AU.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const x = AU.ctx = new C(), G = v => { const g = x.createGain(); g.gain.value = v; return g; };
    // 마지막: 큰 소리는 부드럽게 누르고, 넘치는 끝은 둥글게 깎아 찢어지지 않게 한다
    const comp = x.createDynamicsCompressor(), clip = x.createWaveShaper(), W = new Float32Array(2049); comp.threshold.value = -15; comp.knee.value = 12; comp.ratio.value = 4.5; comp.attack.value = .003; comp.release.value = .2; for (let i = 0; i < 2049; i++){ const v = (i / 1024 - 1) * 2, a = Math.abs(v); W[i] = Math.sign(v) * (a < .6 ? a : .6 + .38 * Math.tanh((a - .6) / .38)); } clip.curve = W; const pre = G(.5); comp.connect(pre); pre.connect(clip); clip.connect(x.destination); AU.end = clip;
    AU.vol = G(AU.muted ? 0 : AU_VOL[SET.vol] ?? .75); AU.mf = x.createBiquadFilter(); AU.mf.type = 'lowpass'; AU.mf.frequency.value = 20000; AU.vol.connect(AU.mf); AU.mf.connect(comp); AU.out = G(1); AU.fx = G(1); AU.out.connect(AU.vol); AU.fx.connect(AU.vol);
    // 울림: 거리와 실내를 따로 두고 있는 곳에 따라 섞는다
    const lab = SBK.lab || (SBK.lab = sndLab()); AU.wet = G(1); for (const [k, g] of [['city', 1], ['room', 0]]){ const I = lab.ir(k), r = x.sampleRate / lab.SR, n = Math.floor(I[0].length * r) - 2, b = x.createBuffer(2, n, x.sampleRate), c = x.createConvolver(), o = AU['r_' + k] = G(g); for (let h = 0; h < 2; h++){ const d = b.getChannelData(h), s = I[h]; for (let i = 0; i < n; i++){ const t = i / r, j = t | 0; d[i] = (s[j] + (s[j + 1] - s[j]) * (t - j)) / Math.sqrt(r); } } c.normalize = false; c.buffer = b; AU.wet.connect(c); c.connect(o); o.connect(AU.fx); }
    const nb = x.createBuffer(1, x.sampleRate * 2, x.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rand() * 2 - 1; AU.noise = nb;
    for (const [n, a] of SBK.raw) bankGot(n, a); SBK.raw.clear();
  } catch (e){ AU.ctx = null; }
}
function setMuted(m){ AU.muted = m; if (AU.vol) AU.vol.gain.value = m ? 0 : AU_VOL[SET.vol] ?? .75; }
// 다른 앱을 다녀오거나 전화를 받은 뒤에도 소리가 돌아오게 한다
for (const e of ['pointerdown', 'touchend', 'keydown']) addEventListener(e, () => { if (AU.ctx && AU.ctx.state !== 'running' && !document.hidden) AU.ctx.resume().catch(() => {}); }, { passive: true, capture: true });
document.addEventListener('visibilitychange', () => { if (!AU.ctx) return; if (document.hidden) AU.ctx.suspend().catch(() => {}); else AU.ctx.resume().catch(() => {}); });
function distVol(x, z){ if (x === undefined) return 1; const d = Math.hypot(camera.position.x - x, camera.position.z - z); return clamp(1 - d / 140, 0, 1) ** 2; }
function noiseHit(dur, f, type = 'lowpass', vol = 1, q = .7, delay = 0){
  const ctx = AU.ctx; if (!ctx || !(vol > .0002)) return; const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource(); s.buffer = AU.noise; s.playbackRate.value = RR(.9, 1.1);
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(AU.fx); s.start(t, rand() * 1.5); s.stop(t + dur + .05);
}
function tone(f0, f1, dur, vol = .3, type = 'sine', delay = 0){
  const ctx = AU.ctx; if (!ctx || !(vol > .0002)) return; const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(AU.fx); o.start(t); o.stop(t + dur + .02);
}
// 듣는 자리에서 본 거리, 왼쪽과 오른쪽, 뒤쪽
const HEAR = { d: 0, pan: 0, back: 0 };
function hearAt(x, z){ const e = camera.matrixWorld.elements, dx = x - camera.position.x, dz = z - camera.position.z, d = Math.hypot(dx, dz) || .01, k = Math.min(1, d / 6); HEAR.d = d; HEAR.pan = clamp((dx * e[0] + dz * e[2]) / d, -1, 1) * k * .82; HEAR.back = clamp((dx * e[8] + dz * e[10]) / d, 0, 1) * k; return HEAR; }
// [소리, 몇 가지, 크기, 크게 들리는 거리, 안 들리는 거리, 울림, 높낮이 흔들림]
const SFXT = {
  pistol: ['pistol', 3, .72, 26, 330, .26, .04], smg: ['smg', 3, .58, 24, 300, .2, .05], rifle: ['rifle', 3, .82, 32, 430, .3, .04], shotgun: ['shotgun', 3, .95, 30, 400, .32, .04], sniper: ['sniper', 1, 1.05, 44, 650, .42, .03],
  boom: ['boom', 2, 1.3, 50, 900, .42, .08], crash: ['crash', 3, .8, 13, 170, .16, .1], glass: ['glass', 1, .4, 9, 90, .12, .12], thud: ['thud', 1, .55, 8, 60, .08, .1], punch: ['punch', 1, .62, 8, 60, .07, .1], whoosh: ['whoosh', 1, .34, 7, 50, .04, .14],
  step: ['step', 2, .27, 5, 28, .05, .08], stepg: ['stepg', 2, .26, 5, 26, .02, .1], stepm: ['stepm', 2, .3, 6, 34, .1, .08], stepw: ['stepw', 2, .3, 5, 28, .08, .08], stepn: ['stepn', 3, .32, 5, 28, .02, .1],
  hm: ['hm', 3, .34, 8, 80, .12, .14], hc: ['hc', 3, .34, 7, 70, .1, .12], hf: ['hf', 3, .42, 6, 50, .04, .1], shell: ['shell', 3, .11, 3, 18, .04, .1], chip: ['chip', 3, .2, 5, 40, .06, .16], whiz: ['whiz', 3, .5, 6, 40, .05, .12],
  door: ['door', 1, .5, 7, 60, .07, .07], reload: ['reload', 1, .5, 5, 34, .04, .04], bolt: ['bolt', 1, .45, 5, 34, .05, .04], pump: ['pump', 1, .5, 5, 34, .05, .04], empty: ['empty', 0, .4, 4, 24, .02, .05], horn: ['horn', 0, .34, 16, 220, .18, .02], nitro: ['nitro', 0, .62, 14, 160, .12, .04], pop: ['pop', 2, .5, 14, 180, .2, .1],
  scrape: ['scrape', 1, .36, 8, 80, .08, .12], screech: ['skid', 0, .16, 14, 140, .08, .1, .3], splash: ['splash', 1, .6, 10, 110, .08, .1], thunder: ['thunder', 1, .62, 0, 0, .3, .12], stamp: ['stamp', 0, .75, 8, 60, .12, .03], bars: ['bars', 0, .6, 10, 90, .3, .03], siren: ['yelp', 0, .22, 22, 400, .2, 0], gull: ['gull', 2, .2, 24, 260, .2, .1], dog: ['dog', 2, .3, 18, 240, .3, .1],
  hit: ['hit', 0, .32], kill: ['kill', 0, .5], head: ['head', 0, .44], pick: ['pick', 0, .4], cash: ['cash', 0, .42], mission: ['mission', 0, .5], fail: ['fail', 0, .5], star: ['star', 0, .42], tap: ['tap', 0, .28],
};
const SFX_GAP = { mission: .3, cash: .09, pick: .05, star: .12, fail: .3, crash: .05, hm: .03, hc: .03, hf: .03, whiz: .06, shell: .04, chip: .05, boom: .04, glass: .08, screech: .22, door: .08, thud: .05, tap: .04 };
function sfx(type, x, z, v = 1){
  const T = SFXT[type]; if (!T || !AU.ctx || AU.muted) return; const now = AU.ctx.currentTime, gp = SFX_GAP[type]; if (gp){ if (now - (AU.last[type] ?? -9) < gp) return; AU.last[type] = now; }
  const n = T[1] ? `${T[0]}/${Math.floor(rand() * Math.min(T[1], LOW ? 2 : 3))}` : T[0]; sndPlay(n, x, z, T[2] * v, T[3], T[4], T[5], T[6], T[7]);
  if (type === 'crash' && v > .72) sfx('glass', x, z, v);
}
function sndPlay(n, x, z, g, ref = 0, far = 0, wet = 0, jit = 0, cut = 0, delay = 0, rate = 1){
  const X = AU.ctx; let b = bankBuf(n); if (!b && n.includes('/')) b = AU.B.get(n.replace(/\/\d+$/, '/0')); if (!b) return null; const now = X.currentTime; let pan = 0, lp = 0, dl = delay, w = wet;
  if (x !== undefined && ref){ const h = hearAt(x, z); if (h.d > far) return null; g *= (1 - h.d / far) / (1 + Math.pow(h.d / ref, 1.6)); pan = h.pan; const c = 19000 * Math.exp(-h.d / 85) * (1 - .45 * h.back); if (c < 15000) lp = Math.max(420, c); if (ref >= 24 && h.d > 24) dl += Math.min(.9, h.d / 343); w *= 1 + Math.min(2.2, h.d / 45); }
  if (g < .004) return null; AU.v = AU.v.filter(e => e > now); if (AU.v.length > (LOW ? 20 : 38) && g < .22) return null;
  const s = X.createBufferSource(), a = X.createGain(); s.buffer = b; s.playbackRate.value = rate * (jit ? RR(1 - jit, 1 + jit) : 1); a.gain.value = g; let o = s; if (lp){ const f = X.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = .3; o.connect(f); o = f; } o.connect(a); o = a; if (Math.abs(pan) > .03 && X.createStereoPanner){ const p = X.createStereoPanner(); p.pan.value = pan; o.connect(p); o = p; } o.connect(AU.fx); if (w > .01){ const q = X.createGain(); q.gain.value = w; o.connect(q); q.connect(AU.wet); }
  const t = now + dl, L = cut || b.duration / s.playbackRate.value; s.start(t); if (cut){ a.gain.setValueAtTime(g, t + cut * .5); a.gain.linearRampToValueAtTime(.0001, t + cut); s.stop(t + cut + .02); } AU.v.push(t + L); return s;
}
// 큰 소리가 날 때 음악과 배경을 잠깐 눌러 준다
function audioDuck(k, back = .35){ if (!AU.ctx) return; const t = AU.ctx.currentTime, g = AU.out.gain; g.cancelScheduledValues(t); g.setTargetAtTime(1 - k, t, .008); g.setTargetAtTime(1, t + .07, back); }
