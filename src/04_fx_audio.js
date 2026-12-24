// =================== 이펙트 ===================
class Particles {
  constructor(max, additive){
    this.max = max; this.n = 0;
    this.pos = new Float32Array(max * 3); this.vel = new Float32Array(max * 3); this.rgba = new Float32Array(max * 4);
    this.size = new Float32Array(max); this.life = new Float32Array(max); this.ml = new Float32Array(max);
    this.s0 = new Float32Array(max); this.s1 = new Float32Array(max); this.a0 = new Float32Array(max); this.gr = new Float32Array(max); this.dr = new Float32Array(max);
    const g = new THREE.BufferGeometry();
    this.pa = new THREE.BufferAttribute(this.pos, 3); this.ca = new THREE.BufferAttribute(this.rgba, 4); this.sa = new THREE.BufferAttribute(this.size, 1);
    for (const a of [this.pa, this.ca, this.sa]) a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.pa); g.setAttribute('rgba', this.ca); g.setAttribute('size', this.sa);
    this.mat = new THREE.ShaderMaterial({
      uniforms: { scale: { value: 500 } }, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: `attribute float size; attribute vec4 rgba; uniform float scale; varying vec4 vC;
        void main(){ vC = rgba; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * scale / max(-mv.z, .1); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec4 vC; void main(){ vec2 d = gl_PointCoord - .5; float r = dot(d,d) * 4.; if (r > 1.) discard; gl_FragColor = vec4(vC.rgb, vC.a * (1. - r) * (1. - r * .3)); }`
    });
    this.pts = new THREE.Points(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 5; scene.add(this.pts);
  }
  emit(x, y, z, vx, vy, vz, life, s0, s1, c, a0 = 1, grav = 0, drag = 0){
    if (this.n >= this.max) return;
    const i = this.n++, i3 = i * 3;
    this.pos[i3] = x; this.pos[i3 + 1] = y; this.pos[i3 + 2] = z; this.vel[i3] = vx; this.vel[i3 + 1] = vy; this.vel[i3 + 2] = vz;
    this.life[i] = 0; this.ml[i] = life; this.s0[i] = s0; this.s1[i] = s1; this.a0[i] = a0; this.gr[i] = grav; this.dr[i] = drag;
    this.rgba[i * 4] = c.r; this.rgba[i * 4 + 1] = c.g; this.rgba[i * 4 + 2] = c.b; this.rgba[i * 4 + 3] = a0;
  }
  update(dt){
    let i = 0;
    while (i < this.n){
      this.life[i] += dt;
      if (this.life[i] >= this.ml[i]){ this.copy(this.n - 1, i); this.n--; continue; }
      const t = this.life[i] / this.ml[i], i3 = i * 3, dr = Math.exp(-this.dr[i] * dt);
      this.vel[i3 + 1] -= this.gr[i] * dt;
      this.vel[i3] *= dr; this.vel[i3 + 1] *= dr; this.vel[i3 + 2] *= dr;
      this.pos[i3] += this.vel[i3] * dt; this.pos[i3 + 1] += this.vel[i3 + 1] * dt; this.pos[i3 + 2] += this.vel[i3 + 2] * dt;
      if (this.pos[i3 + 1] < .05 && this.gr[i] > 0){ this.pos[i3 + 1] = .05; this.vel[i3 + 1] *= -.3; this.vel[i3] *= .6; this.vel[i3 + 2] *= .6; }
      this.size[i] = lerp(this.s0[i], this.s1[i], t);
      this.rgba[i * 4 + 3] = this.a0[i] * (1 - t);
      i++;
    }
    this.pts.geometry.setDrawRange(0, this.n);
    this.pa.needsUpdate = this.ca.needsUpdate = this.sa.needsUpdate = true;
  }
  copy(a, b){
    if (a === b) return;
    for (let k = 0; k < 3; k++){ this.pos[b * 3 + k] = this.pos[a * 3 + k]; this.vel[b * 3 + k] = this.vel[a * 3 + k]; }
    for (let k = 0; k < 4; k++) this.rgba[b * 4 + k] = this.rgba[a * 4 + k];
    this.size[b] = this.size[a]; this.life[b] = this.life[a]; this.ml[b] = this.ml[a]; this.s0[b] = this.s0[a]; this.s1[b] = this.s1[a]; this.a0[b] = this.a0[a]; this.gr[b] = this.gr[a]; this.dr[b] = this.dr[a];
  }
}
const FXA = new Particles(LOW ? 900 : 1600, true);   // 불꽃·섬광
const FXN = new Particles(LOW ? 700 : 1200, false);  // 연기·먼지
function setParticleScale(){ const s = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360)); FXA.mat.uniforms.scale.value = FXN.mat.uniforms.scale.value = s; }
const C_SPARK = col(0xffc060), C_FIRE = col(0xff7a20), C_SMOKE = col(0x3a3a3a), C_DUST = col(0xb8ad9c), C_BLOOD = col(0x8a0e0e), C_WSMOKE = col(0xcfcfcf), C_GLASS = col(0xbfe6ff);

function fxImpact(x, y, z, kind){
  if (kind === 'flesh'){ for (let i = 0; i < 6; i++) FXN.emit(x, y, z, RR(-1.5, 1.5), RR(0, 2), RR(-1.5, 1.5), RR(.25, .45), .12, .25, C_BLOOD, .85, 6, 2); return; }
  if (kind === 'bld') bulletDecal(x, y, z);
  for (let i = 0; i < 5; i++) FXA.emit(x, y, z, RR(-4, 4), RR(1, 5), RR(-4, 4), RR(.12, .28), .08, .02, C_SPARK, 1, 12, 1);
  for (let i = 0; i < 3; i++) FXN.emit(x, y, z, RR(-.6, .6), RR(.3, 1.2), RR(-.6, .6), RR(.4, .8), .15, .6, kind === 'metal' ? C_SMOKE : C_DUST, .6, 0, 2);
}
// 탄도선
const tracers = [];
{
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0, .5);
  for (let i = 0; i < 24; i++){ const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    m.visible = false; m.life = 0; scene.add(m); tracers.push(m); }
}
let trI = 0;
function fxTracer(a, b){
  const m = tracers[trI++ % tracers.length], L = a.distanceTo(b);
  m.position.copy(a); m.lookAt(b); m.scale.set(.035, .035, L); m.visible = true; m.life = .07; m.material.opacity = .9;
}
const muzzleLight = new THREE.PointLight(0xffb060, 0, 14, 1.6);
const boomLight = new THREE.PointLight(0xff8030, 0, 50, 1.2);
scene.add(muzzleLight, boomLight);
const flashGeo = new THREE.PlaneGeometry(1, 1);
const flashMat = new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff8e0'); gr.addColorStop(.3, '#ffc050'); gr.addColorStop(1, 'rgba(255,120,20,0)');
  g.fillStyle = gr; g.beginPath(); for (let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2, r = i % 2 ? 12 : 32; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.fill();
  const t = new THREE.CanvasTexture(c); return t; })(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
const flashes = [];
for (let i = 0; i < 8; i++){ const m = new THREE.Mesh(flashGeo, flashMat); m.visible = false; m.life = 0; scene.add(m); flashes.push(m); }
let flI = 0;
function fxMuzzle(p, big){
  const m = flashes[flI++ % flashes.length]; m.position.copy(p); m.quaternion.copy(camera.quaternion); m.rotateZ(rand() * 6);
  const s = big ? .7 : .45; m.scale.set(s, s, s); m.visible = true; m.life = .05;
  muzzleLight.position.copy(p); muzzleLight.intensity = big ? 30 : 18;
}
let shake = 0;
function fxExplosion(x, y, z){
  for (let i = 0; i < (LOW ? 40 : 70); i++){ const a = rand() * 6.28, u = RR(-1, 1), sp = RR(4, 14), r = Math.sqrt(1 - u * u);
    FXA.emit(x, y + 1, z, Math.cos(a) * r * sp, Math.abs(u) * sp + 2, Math.sin(a) * r * sp, RR(.4, .9), RR(1.2, 2.2), RR(.3, .8), rand() < .5 ? C_FIRE : C_SPARK, 1, 3, 3); }
  for (let i = 0; i < (LOW ? 20 : 34); i++) FXN.emit(x + RR(-2, 2), y + RR(.5, 2.5), z + RR(-2, 2), RR(-2, 2), RR(2, 5), RR(-2, 2), RR(1.8, 3.2), RR(1.5, 2.5), RR(5, 8), C_SMOKE, .75, -.4, 1.2);
  for (let i = 0; i < 16; i++) FXA.emit(x, y + 1, z, RR(-12, 12), RR(6, 16), RR(-12, 12), RR(.8, 1.4), .15, .1, C_SPARK, 1, 16, .5);
  boomLight.position.set(x, y + 3, z); boomLight.intensity = 400;
  const dc = camera.position.distanceTo(_v1.set(x, y, z)); shake = Math.max(shake, clamp(1.4 - dc / 40, 0, 1.2));
}
function updateFX(dt){
  FXA.update(dt); FXN.update(dt);
  for (const m of tracers) if (m.visible){ m.life -= dt; m.material.opacity = Math.max(0, m.life / .07) * .9; if (m.life <= 0) m.visible = false; }
  for (const m of flashes) if (m.visible){ m.life -= dt; if (m.life <= 0) m.visible = false; }
  muzzleLight.intensity = Math.max(0, muzzleLight.intensity - dt * 400);
  boomLight.intensity = Math.max(0, boomLight.intensity * Math.exp(-dt * 4) - dt * 10);
}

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
