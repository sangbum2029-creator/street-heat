// =================== 라디오·업적·통계·설정 ===================
let lastPlayerShotT = -99;
const RADIO = { st: 1, names: ['꺼짐', '선셋 FM', '네온 웨이브', '스트리트 비트'], gain: null, nextT: 0, step: 0, rainG: null };
const CH = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]], ROOT = [110, 87.3, 130.8, 98];
function rIns(t, kind, a, b){
  const ctx = AU.ctx, out = RADIO.gain;
  if (kind === 'kick'){ const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .32); o.connect(g); g.connect(out); o.start(t); o.stop(t + .35); return; }
  if (kind === 'snare' || kind === 'hat'){ const s = ctx.createBufferSource(); s.buffer = AU.noise; const f = ctx.createBiquadFilter(); f.type = kind === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'hat' ? 7000 : 1800;
    const g = ctx.createGain(), d = kind === 'hat' ? .045 : .17; g.gain.setValueAtTime(kind === 'hat' ? .22 * (a || 1) : .55, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(out); s.start(t, rand()); s.stop(t + d + .02); return; }
  const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = kind; o.frequency.value = a;
  f.type = 'lowpass'; f.frequency.value = kind === 'square' ? 1400 : kind === 'sawtooth' ? 700 : 3000;
  const v = kind === 'triangle' ? .1 : kind === 'sine' ? .32 : .09;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (b > .6 ? .12 : .01)); g.gain.exponentialRampToValueAtTime(.001, t + b);
  o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + b + .05);
}
function radioStep(s, t, st){
  const s16 = s % 16, bar = Math.floor(s / 16) % 4, ch = CH[bar], rt = ROOT[bar], sp = 60 / [0, 84, 112, 94][st] / 4;
  if (st === 1){ if (s16 === 0 || s16 === 7 || s16 === 10) rIns(t, 'kick'); if (s16 === 4 || s16 === 12) rIns(t, 'snare'); if (s16 % 2 === 0) rIns(t + (s16 % 4 ? sp * .25 : 0), 'hat', .7);
    if (s16 === 0) for (const f of ch) rIns(t, 'triangle', f, sp * 15); if (s16 === 0 || s16 === 8) rIns(t, 'sine', rt, sp * 6); if (s16 === 14) rIns(t, 'triangle', ch[2] * 2, sp * 2); }
  if (st === 2){ if (s16 % 4 === 0) rIns(t, 'kick'); if (s16 === 4 || s16 === 12) rIns(t, 'snare'); if (s16 % 4 === 2) rIns(t, 'hat', 1);
    rIns(t, 'square', ch[s16 % 3] * (s16 % 6 < 3 ? 2 : 1), sp * .9); if (s16 % 2 === 0) rIns(t, 'sawtooth', rt * (s16 % 4 ? 2 : 1), sp * 1.8); }
  if (st === 3){ if (s16 === 0 || s16 === 3 || s16 === 8 || s16 === 11) rIns(t, 'kick'); if (s16 === 4 || s16 === 12) rIns(t, 'snare'); rIns(t, 'hat', s16 % 2 ? .4 : .9);
    if (s16 === 0 || s16 === 10) rIns(t, 'sine', rt * .5 * 2, sp * 5); if (s16 === 6 || s16 === 14) for (const f of ch) rIns(t, 'triangle', f, sp * 1.5); }
}
function nextRadio(){ RADIO.st = (RADIO.st + 1) % RADIO.names.length; notify(`라디오: ${RADIO.names[RADIO.st]}`, 2); if (AU.ctx) RADIO.nextT = AU.ctx.currentTime + .05; }
function radioTick(){
  if (!AU.ctx) return;
  const ctx = AU.ctx;
  if (!RADIO.gain){ RADIO.gain = ctx.createGain(); RADIO.gain.gain.value = 0; RADIO.gain.connect(AU.out);
    const s = ctx.createBufferSource(); s.buffer = AU.noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .4;
    RADIO.rainG = ctx.createGain(); RADIO.rainG.gain.value = 0; s.connect(f); f.connect(RADIO.rainG); RADIO.rainG.connect(AU.out); s.start(); }
  RADIO.rainG.gain.setTargetAtTime(paused ? 0 : ENV.rain * .13 * (player && player.inCar ? .5 : 1), ctx.currentTime, .3);
  const on = started && !paused && player && player.inCar && RADIO.st > 0;
  RADIO.gain.gain.setTargetAtTime(on ? .3 : 0, ctx.currentTime, .15);
  if (!on) return;
  const sp = 60 / [0, 84, 112, 94][RADIO.st] / 4;
  if (RADIO.nextT < ctx.currentTime - .3) RADIO.nextT = ctx.currentTime + .05;
  while (RADIO.nextT < ctx.currentTime + .18){ radioStep(RADIO.step, RADIO.nextT, RADIO.st); RADIO.nextT += sp; RADIO.step++; }
}

// ---------- 업적·통계 ----------
const ACH = [
  ['steal', '첫 차량 탈취', '차를 처음 빼앗았다'], ['kill', '첫 싸움', '처음으로 적을 쓰러뜨렸다'], ['head10', '명사수', '헤드샷 10회'],
  ['escape3', '추격 따돌리기', '별 3개 이상에서 수배 해제'], ['star5', '도시 최대 수배범', '별 5개 달성'], ['heli', '헬기 격추', '경찰 헬기를 떨어뜨렸다'],
  ['boom10', '폭파 전문가', '차 10대 폭파'], ['mission5', '해결사', '미션 5회 완료'], ['stars5', '수집가', '황금 별 5개 찾기'],
  ['race', '스트리트 레이서', '레이스 우승'], ['spray', '새 출발', '정비소에서 수리·도색'], ['rich', '큰손', '$10,000 모으기'],
];
const ACHV = new Set();
Object.assign(stats, { heads: 0, stolen: 0, boomCars: 0, driven: 0, walked: 0, missions: 0, maxStars: 0, earned: 0, time: 0, gstars: 0, races: 0 });
const toastEl = $('toast'); let toastT = 0;
function achieve(id){
  if (ACHV.has(id)) return; const a = ACH.find(x => x[0] === id); if (!a) return;
  ACHV.add(id); toastEl.innerHTML = ''; const b = document.createElement('b'); b.textContent = '업적 달성'; toastEl.append(b, document.createTextNode(a[1]));
  toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 3200); sfx('mission'); saveLocal();
}
function onEvent(ev){
  if (ev === 'steal'){ stats.stolen++; achieve('steal'); }
  if (ev === 'kill') achieve('kill');
  if (ev === 'head'){ stats.heads++; if (stats.heads >= 10) achieve('head10'); }
  if (ev === 'boom'){ stats.boomCars++; if (stats.boomCars >= 10) achieve('boom10'); }
  if (ev === 'heli') achieve('heli');
  if (ev === 'mission'){ stats.missions++; if (stats.missions >= 5) achieve('mission5'); }
  if (ev === 'spray') achieve('spray');
  if (ev === 'race'){ stats.races++; achieve('race'); }
  if (ev === 'escape' && W.lastMax >= 3) achieve('escape3');
}
let lastMoney = null, metaT = 0;
function updateMeta(dt){
  const P = player;
  stats.time += dt;
  if (P.inCar) stats.driven += Math.abs(P.car.vF) * dt; else if (!P.dead) stats.walked += Math.hypot(P.vx, P.vz) * dt;
  if (W.stars > stats.maxStars) stats.maxStars = W.stars; if (W.stars >= 5) achieve('star5');
  W.lastMax = Math.max(W.lastMax || 0, W.stars); if (W.stars === 0 && W.lastMax){ if (!P.dead && !W.busted) onEvent('escape'); W.lastMax = 0; W.busted = false; }
  if (lastMoney !== null && P.money > lastMoney) stats.earned += P.money - lastMoney; lastMoney = P.money;
  metaT -= dt; if (metaT <= 0){ metaT = 1; if (P.money >= 10000) achieve('rich'); }
  radioTick();
}
function renderPauseInfo(){
  const s = stats, fmtT = t => `${Math.floor(t / 60)}분 ${Math.floor(t % 60)}초`;
  const rows = [['처치', s.kills], ['경찰 처치', s.copKills], ['헤드샷', s.heads], ['훔친 차', s.stolen], ['폭파한 차', s.boomCars], ['운전 거리', (s.driven / 1000).toFixed(1) + 'km'],
    ['걸은 거리', (s.walked / 1000).toFixed(1) + 'km'], ['완료한 미션', s.missions], ['최고 수배', '★'.repeat(s.maxStars) || '-'], ['번 돈', '$' + Math.round(s.earned).toLocaleString()], ['플레이 시간', fmtT(s.time)], ['황금 별', `${s.gstars} / ${GSTAR_N}`]];
  $('stats').innerHTML = rows.map(([k, v]) => `<div><b>${v}</b>${k}</div>`).join('');
  $('achs').innerHTML = ACH.map(([id, n, d]) => `<span class="${ACHV.has(id) ? 'on' : ''}" title="${d}">${n}</span>`).join('');
  $('achN').textContent = `${ACHV.size} / ${ACH.length}`;
}

// ---------- 설정 ----------
const SET = { q: 1, fov: 1, inv: false, vol: 2, sens: 1 };
try { Object.assign(SET, JSON.parse(localStorage.getItem('streetheat.set') || '{}')); } catch (e){}
if (SET.v !== 2){ SET.q = 1; SET.v = 2; }
let FOV_BASE = 66;
function applySettings(save){
  DR.max = SET.q ? Math.min(devicePixelRatio || 1, LOW ? 2 : 1.75) : 1; DR.scale = SET.q ? Math.min(DR.max, LOW ? 1.5 : 1.75) : 1; renderer.setPixelRatio(DR.scale);
  const ms = SET.q ? 2048 : 1024;
  if (sun.shadow.mapSize.x !== ms){ sun.shadow.mapSize.set(ms, ms); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  FOV_BASE = [58, 66, 76][SET.fov]; SENS = [.6, 1, 1.5][SET.sens];
  if (AU.out) AU.out.gain.value = AU.muted ? 0 : [0, .35, .7, 1][SET.vol];
  $('bQual').textContent = '그래픽: ' + (SET.q ? '높음 (자동 해상도)' : '낮음 (빠르게)'); $('bFov').textContent = '시야각: ' + ['좁게', '보통', '넓게'][SET.fov];
  $('bInv').textContent = '마우스 Y 반전: ' + (SET.inv ? '켬' : '끔'); $('bVol').textContent = '음량: ' + ['꺼짐', '작게', '보통', '크게'][SET.vol];
  $('bSens').textContent = '시점 감도: ' + ['낮음', '보통', '높음'][SET.sens];
  setParticleScale();
  if (save) try { localStorage.setItem('streetheat.set', JSON.stringify(SET)); } catch (e){}
}
$('bQual').addEventListener('click', () => { SET.q = 1 - SET.q; applySettings(true); });
$('bFov').addEventListener('click', () => { SET.fov = (SET.fov + 1) % 3; applySettings(true); });
$('bInv').addEventListener('click', () => { SET.inv = !SET.inv; applySettings(true); });
$('bVol').addEventListener('click', () => { SET.vol = (SET.vol + 1) % 4; applySettings(true); });
