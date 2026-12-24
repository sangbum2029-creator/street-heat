// =================== 대전 음악: 판의 흐름에 따라 소리가 한 겹씩 쌓인다. 모두 그 자리에서 만들어 내는 소리다 ===================
const MU = { g: null, f: null, d: null, step: 0, next: 0, heat: 0, tick: 0, fan: 0 }, MU_SP = 60 / 124 / 4, midi = m => 440 * Math.pow(2, (m - 69) / 12);
// 대전장마다 다른 화음: r은 마디마다 바탕음, c는 화음
const MU_SET = { barge: { r: [33, 29, 36, 31], c: [[0, 3, 7, 12], [0, 4, 7, 12], [0, 4, 7, 12], [0, 4, 7, 14]] }, ice: { r: [28, 36, 31, 38], c: [[0, 3, 7, 14], [0, 4, 7, 11], [0, 4, 7, 14], [0, 5, 7, 12]] }, ruin: { r: [38, 39, 38, 36], c: [[0, 4, 7, 13], [0, 4, 7, 12], [0, 4, 10, 13], [0, 3, 7, 12]] } };
function muInit(){ const x = AU.ctx, d = MU.d = x.createDelay(1), fb = x.createGain(), w = x.createGain(); MU.g = x.createGain(); MU.g.gain.value = 0; MU.f = x.createBiquadFilter(); MU.f.type = 'lowpass'; MU.f.frequency.value = 18000; MU.g.connect(MU.f); MU.f.connect(AU.out); d.delayTime.value = MU_SP * 3; fb.gain.value = .34; w.gain.value = .42; d.connect(fb); fb.connect(d); d.connect(w); w.connect(MU.g); }
function muNote(t, type, f, len, v, cut = 2000, at = .008, echo = false, to = 0){
  const x = AU.ctx, o = x.createOscillator(), l = x.createBiquadFilter(), g = x.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len * .5); l.type = 'lowpass'; l.frequency.setValueAtTime(cut * 1.8, t); l.frequency.exponentialRampToValueAtTime(cut, t + Math.min(.2, len)); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(l); l.connect(g); g.connect(MU.g); if (echo) g.connect(MU.d); o.start(t); o.stop(t + len + .03);
}
function muHiss(t, type, f, len, v){ const x = AU.ctx, s = x.createBufferSource(), l = x.createBiquadFilter(), g = x.createGain(); s.buffer = AU.noise; l.type = type; l.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(l); l.connect(g); g.connect(MU.g); s.start(t, rand()); s.stop(t + len + .02); }
function muStep(s, t, lv){
  const S = MU_SET[AR.M.id] || MU_SET.barge, q = s % 16, bar = Math.floor(s / 16) % 4, r = S.r[bar], C = S.c[bar], big = Math.floor(s / 64) % 2;
  if (lv === 0){ if (q === 0) for (const n of C.slice(0, 3)) muNote(t, 'triangle', midi(r + 24 + n), MU_SP * 17, .07, 900, .5); if (q % 4 === 0) muNote(t, 'sine', midi(r + 36 + C[(q / 4 + bar) % 4]), MU_SP * 6, .09, 2400, .01, true); return; }   // 쉬는 시간
  if (q % 4 === 0) muNote(t, 'sine', 150, .24, .7, 900, .003, false, 46); if (q % 4 === 2) muHiss(t, 'highpass', 8200, .055, .15);
  if ([0, 3, 6, 8, 11, 14].includes(q)) muNote(t, 'sawtooth', midi(r + (q === 14 ? 12 : q === 11 ? 7 : 0)), MU_SP * 1.7, .2, 820, .006); if (q === 0 && big) for (const n of C.slice(0, 3)) muNote(t, 'sawtooth', midi(r + 24 + n), MU_SP * 15, .05, 1300, .3);
  if (lv >= 2){ if (q === 4 || q === 12){ muHiss(t, 'bandpass', 1700, .15, .4); muHiss(t + .012, 'bandpass', 2300, .1, .2); } const p = [0, 2, 1, 3, 2, 0, 3, 1][(q >> 1) % 8]; if (q % 2 === 0) muNote(t, 'square', midi(r + 36 + C[p]), MU_SP * 1.5, .1, 2600, .005, true); }
  if (lv >= 3){ muHiss(t, 'highpass', 9500, .025, q % 2 ? .06 : .1); if (q % 8 === 6) muNote(t, 'sawtooth', midi(r + 48 + C[(bar + 2) % 4]), MU_SP * 3, .075, 3200, .01, true); if (bar === 3 && q >= 8) muHiss(t, 'bandpass', 1900, .09, .1 + (q - 8) * .035); }
}
// 판이 끝나는 순간의 팡파르
function muFan(win){ const t = AU.ctx.currentTime + .06, S = win ? [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79]] : [[57, 60, 64], [55, 59, 62], [57, 60, 64]]; S.forEach((c, i) => { for (const n of c) muNote(t + i * .26, 'sawtooth', midi(n), i === S.length - 1 ? 1.9 : .3, .085, 1900, .012, true); muNote(t + i * .26, 'triangle', midi(c[0] - 24), i === S.length - 1 ? 1.6 : .28, .3, 600, .01); }); muHiss(t + (S.length - 1) * .26, 'highpass', 5200, 1.3, .14); }
function musicFrame(dt){
  if (!AU.ctx) return; const x = AU.ctx, on = AR.on && started && !paused && SET.mus; if (!MU.g){ if (!on) return; muInit(); } MU.heat = Math.max(0, MU.heat - dt * .11); MU.g.gain.setTargetAtTime(on ? .3 : 0, x.currentTime, on ? .25 : .12);
  // 끝나기 5초 전과 시작 3초 전에는 초를 센다
  if (AR.on){ const into = (NET.on ? netNow() : locNow()) % AR_ROUND, s = Math.ceil(((AR.play ? AR_PLAY : AR_ROUND) - into) / 1000); if (s !== MU.tick){ MU.tick = s; if (s > 0 && s <= (AR.play ? 5 : 3) && !AR.pod){ tone(AR.play ? 990 : 660, AR.play ? 980 : 655, .11, .1, 'square'); } } }
  if (!on) return; const P = player, into = (NET.on ? netNow() : locNow()) % AR_ROUND, left = (AR_PLAY - into) / 1000, lv = !AR.play ? 0 : left < 32 ? 3 : MU.heat > .3 || AR.streak >= 3 || left < 110 ? 2 : 1; MU.f.frequency.setTargetAtTime(P.dead ? 480 : P.hp < 25 ? 1500 : 18000, x.currentTime, .12);
  if (AR.pod && !MU.fan){ MU.fan = 1; muFan(AR.won); MU.next = x.currentTime + 2.4; MU.step = 0; } else if (!AR.pod) MU.fan = 0;
  if (MU.next < x.currentTime - .3) MU.next = x.currentTime + .05; while (MU.next < x.currentTime + .2){ muStep(MU.step, MU.next, lv); MU.next += MU_SP; MU.step++; }
}
const hitMarkerMU = hitMarker, damagePlayerMU = damagePlayer, updateExtrasMU = updateExtras, arLeaveMU = arLeave;
hitMarker = function(kill, head){ MU.heat = 1; hitMarkerMU(kill, head); };
damagePlayer = function(d, from){ MU.heat = 1; damagePlayerMU(d, from); };
updateExtras = function(dt){ updateExtrasMU(dt); if (AR.on || MU.g) guard('음악', () => musicFrame(dt)); };
arLeave = function(q){ arLeaveMU(q); if (MU.g && AU.ctx) MU.g.gain.setTargetAtTime(0, AU.ctx.currentTime, .1); };
