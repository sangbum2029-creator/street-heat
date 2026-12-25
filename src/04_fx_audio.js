// =================== 오디오 (합성음) ===================
const AU = { ctx: null, out: null, muted: false, noise: null, eng: null, siren: null, sirenG: null, engG: null, engF: null };
function audioInit(){
  try {
    if (AU.ctx){ AU.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const ctx = AU.ctx = new C();
    const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    AU.out = ctx.createGain(); AU.out.gain.value = AU.muted ? 0 : .7; AU.mf = ctx.createBiquadFilter(); AU.mf.type = 'lowpass'; AU.mf.frequency.value = 20000; AU.out.connect(AU.mf); AU.mf.connect(comp);
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = rand() * 2 - 1;
    AU.noise = nb;
    // 엔진
    AU.engG = ctx.createGain(); AU.engG.gain.value = 0; AU.engF = ctx.createBiquadFilter(); AU.engF.type = 'lowpass'; AU.engF.frequency.value = 500;
    AU.eng = [ctx.createOscillator(), ctx.createOscillator()]; AU.eng[0].type = 'sawtooth'; AU.eng[1].type = 'square';
    for (const o of AU.eng){ o.frequency.value = 50; o.connect(AU.engF); o.start(); }
    AU.engF.connect(AU.engG); AU.engG.connect(AU.out);
    // 사이렌
    AU.sirenG = ctx.createGain(); AU.sirenG.gain.value = 0;
    AU.siren = ctx.createOscillator(); AU.siren.type = 'sawtooth'; AU.siren.frequency.value = 800;
    const sf = ctx.createBiquadFilter(); sf.type = 'lowpass'; sf.frequency.value = 2200;
    AU.siren.connect(sf); sf.connect(AU.sirenG); AU.sirenG.connect(AU.out); AU.siren.start();
    // 도시 배경음
    const amb = ctx.createBufferSource(); amb.buffer = nb; amb.loop = true; const af = ctx.createBiquadFilter(); af.type = 'lowpass'; af.frequency.value = 320;
    const ag = ctx.createGain(); ag.gain.value = .05; amb.connect(af); af.connect(ag); ag.connect(AU.out); amb.start(); AU.ambF = af; AU.ambG = ag;
  } catch (e){ AU.ctx = null; }
}
function setMuted(m){ AU.muted = m; if (AU.out) AU.out.gain.value = m ? 0 : [0, .35, .7, 1][SET.vol]; }
function distVol(x, z){ if (x === undefined) return 1; const d = Math.hypot(camera.position.x - x, camera.position.z - z); return clamp(1 - d / 140, 0, 1) ** 2; }
function noiseHit(dur, f, type = 'lowpass', vol = 1, q = .7, delay = 0){
  const ctx = AU.ctx; if (!ctx) return; const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource(); s.buffer = AU.noise; s.playbackRate.value = RR(.9, 1.1);
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(AU.out); s.start(t, rand() * 1.5); s.stop(t + dur + .05);
}
function tone(f0, f1, dur, vol = .3, type = 'sine', delay = 0){
  const ctx = AU.ctx; if (!ctx) return; const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(AU.out); o.start(t); o.stop(t + dur + .02);
}
function sfx(type, x, z, v = 1){
  if (!AU.ctx || AU.muted) return;
  const vol = distVol(x, z) * v; if (vol < .01) return;
  switch (type){
    case 'pistol': noiseHit(.16, 2600, 'lowpass', .9 * vol); tone(160, 45, .1, .5 * vol); break;
    case 'smg': noiseHit(.09, 3000, 'lowpass', .7 * vol); tone(150, 50, .06, .35 * vol); break;
    case 'rifle': noiseHit(.2, 3800, 'lowpass', 1 * vol); tone(130, 40, .12, .6 * vol); break;
    case 'step': noiseHit(.05, 650, 'lowpass', .16 * vol); break;
    case 'thunder': noiseHit(3, 200, 'lowpass', 1.5 * vol); tone(48, 24, 2.4, .8 * vol); noiseHit(.5, 900, 'lowpass', .6 * vol); break;
    case 'sniper': noiseHit(.45, 3400, 'lowpass', 1.3 * vol); tone(120, 30, .3, .8 * vol); noiseHit(1.3, 500, 'lowpass', .35 * vol, .7, .06); break;
    case 'punch': tone(160, 60, .08, .5 * vol); noiseHit(.06, 900, 'lowpass', .5 * vol); break;
    case 'screech': noiseHit(.25, 1700, 'bandpass', .35 * vol, 6); break;
    case 'nitro': noiseHit(.9, 700, 'bandpass', .7 * vol, 1.2); tone(90, 220, .6, .25 * vol, 'sawtooth'); break;
    case 'shotgun': noiseHit(.38, 1500, 'lowpass', 1.2 * vol); tone(100, 30, .25, .8 * vol); break;
    case 'boom': noiseHit(1.8, 500, 'lowpass', 1.6 * vol); tone(70, 20, 1.2, 1 * vol); noiseHit(.4, 2500, 'lowpass', .6 * vol); break;
    case 'hit': tone(1700, 1500, .05, .18 * vol); break;
    case 'kill': tone(1200, 1800, .09, .2 * vol); tone(300, 90, .12, .25 * vol); break;
    case 'head': tone(2300, 2300, .05, .16 * vol, 'triangle'); tone(3100, 2900, .09, .12 * vol, 'triangle', .04); break;
    case 'scrape': noiseHit(.16, 2600, 'bandpass', .5 * vol, 3); noiseHit(.12, 5200, 'highpass', .22 * vol); break;
    case 'stamp': tone(150, 60, .09, .7 * vol); noiseHit(.07, 700, 'lowpass', .8 * vol); break;
    case 'bars': tone(620, 580, .12, .22 * vol, 'square'); tone(930, 900, .2, .1 * vol, 'square', .01); break;
    case 'whoosh': noiseHit(.22, 1400, 'bandpass', .5 * vol, 1.4); break;
    case 'pick': tone(880, 880, .08, .2 * vol, 'triangle'); tone(1320, 1320, .12, .2 * vol, 'triangle', .08); break;
    case 'cash': tone(1400, 1400, .05, .15 * vol, 'square'); tone(2100, 2100, .12, .12 * vol, 'square', .06); break;
    case 'empty': noiseHit(.03, 4000, 'highpass', .4 * vol); break;
    case 'reload': noiseHit(.04, 3000, 'highpass', .5 * vol); noiseHit(.05, 2000, 'highpass', .5 * vol, .7, .35); break;
    case 'crash': noiseHit(.35, 900, 'lowpass', 1 * vol); tone(90, 40, .2, .4 * vol); break;
    case 'thud': tone(120, 50, .12, .5 * vol); noiseHit(.1, 600, 'lowpass', .4 * vol); break;
    case 'horn': tone(410, 405, .35, .14 * vol, 'square'); tone(520, 515, .35, .1 * vol, 'square'); break;
    case 'door': noiseHit(.08, 800, 'bandpass', .6 * vol, 2); break;
    case 'mission': [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .25, .18, 'triangle', i * .11)); break;
    case 'fail': [392, 330, 262].forEach((f, i) => tone(f, f, .35, .2, 'triangle', i * .18)); break;
    case 'star': tone(660, 660, .1, .15, 'square'); tone(990, 990, .15, .12, 'square', .1); break;
  }
}
function audioTick(engineRPM, inCar, sirenVol, t, mul = 1){
  if (!AU.ctx) return;
  const now = AU.ctx.currentTime;
  const ev = inCar ? .09 : 0, f = (45 + engineRPM * 110) * mul;
  AU.engG.gain.setTargetAtTime(AU.muted ? 0 : ev, now, .1);
  AU.eng[0].frequency.setTargetAtTime(f, now, .05); AU.eng[1].frequency.setTargetAtTime(f * .5, now, .05);
  AU.engF.frequency.setTargetAtTime(300 + engineRPM * 1400, now, .05);
  AU.sirenG.gain.setTargetAtTime(AU.muted ? 0 : sirenVol * .08, now, .2);
  AU.siren.frequency.setTargetAtTime(900 + Math.sin(t * 2.2) * 350, now, .05);
}
