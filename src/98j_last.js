// =================== 마지막 한 명: 1분짜리 라운드 네 번. 폭풍이 좁혀 오고, 한 번 쓰러지면 그 라운드는 구경한다 ===================
// 폭풍의 자리와 크기는 판 번호와 시각만으로 정해져서 모두의 화면에서 똑같다. 순위와 점수는 방장이 세어 모두에게 알린다('pt')
const LS_T = 60, LS_N = 4, LS_PT = [0, 5, 3, 2, 1], LS_C = { ice: 0xe4f0fb, ruin: 0xdcb87e, barge: 0x8ea6bd }, LS_W = { ice: '눈보라', ruin: '모래 폭풍', barge: '바다 폭풍' };
const LSM = { w: -1, n: -1, out: false, go: false, A: new Map(), pt: new Map(), pl: new Map(), tgt: '', R: null, wall: null, fog: 0, said: 0, dmgT: 0, hud: null, cam: null, told: '', snd: null, c: new THREE.Color(), lt: 0, bt: 0, mine: 0 };
const lastM = () => AR.on && arMode() === 'last', lsClock = () => ((NET.on ? netNow() : locNow()) % AR_ROUND) / 1000, lsPt = id => LSM.pt.get(id) || 0, lsStorm = () => LS_W[AR.M && AR.M.id] || '폭풍';
// ---------- 폭풍의 눈: 처음 9초는 온 대전장이 안전하고, 두 번에 나누어 좁아진 뒤 마지막에 완전히 닫힌다 ----------
function lsRing(n, w, t){
  const r = mulberry32((n * 97 + w * 13 + 7) >>> 0), W = AR.w, D = AR.d, a = { x: 0, z: 0, r: Math.hypot(W, D) + 2 }, b = { x: (r() * 2 - 1) * Math.max(4, W - 18), z: (r() * 2 - 1) * Math.max(3, D - 18), r: 15.5 }, q = r() * 6.283, k = Math.sqrt(r()) * 9.5, c = { x: b.x + Math.cos(q) * k, z: b.z + Math.sin(q) * k, r: 5 }, e = { x: c.x, z: c.z, r: 0 };
  const S = [[0, 9, a, a, b], [9, 27, a, b, b], [27, 33, b, b, c], [33, 45, b, c, c], [45, 50, c, c, e], [50, 57, c, e, e], [57, 60, e, e, e]]; let i = S.findIndex(s => t < s[1]); if (i < 0) i = 6; const [t0, t1, p, o, nx] = S[i], u = p === o ? 0 : clamp((t - t0) / (t1 - t0), 0, 1); return { x: AR.x + lerp(p.x, o.x, u), z: AR.z + lerp(p.z, o.z, u), r: lerp(p.r, o.r, u), nx: AR.x + nx.x, nz: AR.z + nx.z, nr: nx.r, mv: p !== o, left: t1 - t, st: i, dps: [6, 6, 8, 11, 15, 26, 45][i] };
}
// ---------- 라운드 시작: 모두를 가장자리에 고르게 세운다 ----------
function lsSpot(id){
  const H = [NET.id, ...humansIn().map(p => p.id)].sort(), N = Math.max(8, H.length), S = [...AR.M.spots].sort((p, q) => Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0])), i = isBot(id) ? H.length + +id.slice(1) : Math.max(0, H.indexOf(id)), s = S[(Math.floor((i % N) * S.length / N) + Math.max(0, LSM.w) * 3) % S.length], q = { x: AR.x + s[0] + RR(-1, 1), y: AR.y, z: AR.z + s[1] + RR(-1, 1) }; collideCircle(q, .4); return q;
}
// 라운드 중간에 들어온 사람: 폭풍의 눈 안에서 남들에게서 가장 먼 빈자리에 선다
function lsLate(R){
  const { nx, nz, S, G, R: ok } = AR.M, L = lsLive(); let b = null, bs = -1e9; for (let i = 0; i < 40; i++){ const a = rand() * 6.283, k = Math.sqrt(rand()) * Math.min(R.r, 30) * .82, x = R.x + Math.cos(a) * k, z = R.z + Math.sin(a) * k, ci = Math.floor((x - AR.x + AR.w) / S), cj = Math.floor((z - AR.z + AR.d) / S), c = ci * nz + cj; if (ci < 1 || cj < 1 || ci > nx - 2 || cj > nz - 2 || !ok[c] || G[c]) continue; let v = rand() * 3; for (const p of L){ const d = Math.hypot(p.x - x, p.z - z); v += Math.min(0, d - 16) * 1.4 - (arLOS(p.x, p.y + EYE, p.z, x, AR.y + EYE, z) ? 6 : 0); } if (v > bs){ bs = v; b = { x, z }; } } return b || lsSpot(NET.id);
}
function lsFace(x, z){ return Math.atan2(AR.x - x, AR.z - z); }
function lsStart(w, t, late, R){
  const P = player; LSM.w = w; LSM.out = !!late; LSM.pl.clear(); LSM.done = false; LSM.A.clear(); LSM.told = ''; LSM.mine = 0; LSM.tgt = ''; LSM.cam = null; if (late){ P.dead = true; P.deadT = 5; P.group.visible = false; showCenter('구경', '다음 라운드부터 함께해요', 'dead', 2.4); return; }
  kcEnd(); LSM.go = true; arSpawnMe(); LSM.go = false; const s = t > 9 ? lsLate(R) : lsSpot(NET.id); P.pos.set(s.x, AR.y, s.z); P.yaw = cam.yaw = lsFace(s.x, s.z); camSm = null; NET.protT = gameT + 3;
  showBanner(`${w + 1}라운드`, w ? ['', '이번에도 끝까지 남아 봐요', '벌써 절반이에요', '마지막 라운드예요'][w] : `${J(lsStorm(), '이')} 좁혀 와요. 한 번 쓰러지면 이번 라운드는 끝이에요`, 'win'); tone(330, 330, .5, .1, 'sawtooth'); tone(440, 440, .5, .08, 'sawtooth', .02); sfx('thunder', AR.x, AR.z, .5);
}
// ---------- 방장: 누가 몇 번째로 쓰러졌는지 센다 ----------
function lsSend(){ LSM.said = gameT; const ids = new Set([...LSM.pt.keys(), ...LSM.pl.keys()]); netSend({ t: 'pt', n: AR.n, w: LSM.w, L: [...ids].slice(0, 22).map(id => [id, lsPt(id), LSM.pl.get(id) || 0]) }); lsSeen(); }
function lsPlace(id, pl){ LSM.pl.set(id, pl); const v = LS_PT[pl] || 0; if (v) LSM.pt.set(id, lsPt(id) + v); LSM.dirty = true; }
function lsHost(t){
  if (t < 2.6 || t > LS_T - .15) return; const up = new Map([[NET.id, !player.dead && !LSM.out]]); for (const p of NET.peers.values()) if (p.buf.length) up.set(p.id, p.bot ? !(AR.bots.find(b => b.id === p.id) || { dead: true }).dead : !(p.flags & 1));
  if (!LSM.A.size){ for (const [id, v] of up) if (v) LSM.A.set(id, true); return; } if (LSM.done) return; if (t < 36) for (const [id, v] of up) if (v && !LSM.A.has(id)) LSM.A.set(id, true); const alive = () => [...LSM.A].filter(([, v]) => v).length;
  for (const [id, v] of LSM.A){ if (!v) continue; if (!up.has(id)) LSM.A.delete(id); else if (!up.get(id)){ LSM.A.set(id, false); lsPlace(id, alive() + 1); } }
  const n = alive(); if (n <= 1 && LSM.A.size > 1){ for (const [id, v] of LSM.A) if (v) lsPlace(id, 1); LSM.done = true; } else if (t > LS_T - .6 && n > 1){ for (const [id, v] of LSM.A) if (v) lsPlace(id, n); LSM.done = true; }
  if (LSM.dirty || gameT - LSM.said > 4){ LSM.dirty = false; lsSend(); }
}
// 내 순위가 정해졌을 때와 누군가 이겼을 때 알린다
function lsSeen(){
  const me = LSM.pl.get(NET.id) || 0, win = [...LSM.pl].find(([, v]) => v === 1), nm = id => id === NET.id ? NET.name : (NET.peers.get(id) || {}).name || ''; if (me && !LSM.mine){ LSM.mine = me; if (me === 1){ player.money += 500; addXp(15); AWIN.win++; achieve('last1'); sfx('mission'); showBanner('마지막까지 남았어요', `+${LS_PT[1]}점 · +$500`, 'win'); emotePlayer('cheer'); updateHUD(true); } else setTimeout(() => { if (lastM() && AR.play) showBanner(`${me}위`, LS_PT[me] ? `이번 라운드 +${LS_PT[me]}점` : '다음 라운드에 다시 해 봐요', 'streak'); }, 2300); }
  if (win && win[0] !== NET.id && LSM.told !== 'w'){ LSM.told = 'w'; notify(`${J(nm(win[0]), '이')} 이번 라운드를 이겼어요`, 3); }
}
// ---------- 폭풍 벽과 바닥의 선 ----------
function lsMake(){
  const V = `varying vec2 vU; varying vec3 vP; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const F = `uniform float uT, uR, uA; uniform vec3 uC; varying vec2 vU; varying vec3 vP; float h(vec2 p){ p = fract(p * vec2(.1031, .1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); } float n(vec2 p, float w){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float a = mod(i.x, w), b = mod(i.x + 1., w); return mix(mix(h(vec2(a, i.y)), h(vec2(b, i.y)), f.x), mix(h(vec2(a, i.y + 1.)), h(vec2(b, i.y + 1.)), f.x), f.y); }
    void main(){ float y = vU.y, w = max(8., floor(uR * 1.6)), u = vU.x * w; float s = n(vec2(u + uT * 2.6 + y * 5., y * 3.2 - uT * .7), w) * .55 + n(vec2(u * 3. + uT * 7. + y * 11., y * 9. - uT * 1.6), w * 3.) * .3 + n(vec2(u * 7. + uT * 15. + y * 18., y * 21.), w * 7.) * .15;
      float a = smoothstep(.34, .78, s) * .8 + .16; a *= smoothstep(1., .35, y) ; a += smoothstep(.09, .0, y) * .5; gl_FragColor = vec4(uC * (.78 + .5 * s), clamp(a, 0., 1.) * uA); #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`.replace('; #include <tonemapping_fragment>', ';\n      #include <tonemapping_fragment>');
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uR: { value: 40 }, uA: { value: .9 }, uC: { value: LSM.c } }, vertexShader: V, fragmentShader: F }), g = new THREE.CylinderGeometry(1, 1, 1, 96, 1, true); g.translate(0, .5, 0); LSM.wall = new THREE.Mesh(g, m); LSM.wall.frustumCulled = false; LSM.wall.renderOrder = 6; scene.add(LSM.wall);
  LSM.line = [[0xffffff, .5], [0xffe08a, .85]].map(([c, a]) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(97 * 6), 3).setUsage(THREE.DynamicDrawUsage)); const I = []; for (let i = 0; i < 96; i++) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); q.setIndex(I); const o = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, side: THREE.DoubleSide })); o.frustumCulled = false; o.renderOrder = 3; scene.add(o); return o; });
  LSM.hud = uiEl('div', 'hidden'); LSM.hud.id = 'lsh'; LSM.hud.append(uiEl('i'), uiEl('b'), uiEl('span')); LSM.ov = uiEl('div'); LSM.ov.id = 'lso'; LSM.sp = uiEl('div', 'hidden'); LSM.sp.id = 'lss'; LSM.sp.append(uiEl('b'), uiEl('span')); $('hud').prepend(LSM.ov); $('hud').append(LSM.hud, LSM.sp);
}
function lsLine(o, x, z, r, w){ const p = o.geometry.attributes.position, A = p.array; for (let i = 0; i <= 96; i++){ const a = i / 96 * 6.28319, s = Math.sin(a), c = Math.cos(a); for (let k = 0; k < 2; k++){ const q = Math.max(0, r + (k ? w : 0)), j = (i * 2 + k) * 3; A[j] = x + s * q; A[j + 1] = AR.y + .05; A[j + 2] = z + c * q; } } p.needsUpdate = true; }
// ---------- 구경: 쓰러진 뒤에는 남은 사람을 따라가며 본다 ----------
const lsLive = () => [...NET.peers.values()].filter(p => p.buf.length && !(p.flags & 1));
function lsNext(){ const L = lsLive(); if (!L.length) return; LSM.tgt = L[(L.findIndex(p => p.id === LSM.tgt) + 1) % L.length].id; LSM.cam = null; }
const lsView = () => lastM() && AR.play && player.dead && !AR.pod && !KC.on && !KC.play && (LSM.out || player.deadT > 1.7);
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, e => { if (paused || uiOpen || !started || !lsView() || (ev === 'keydown' && !['Space', 'KeyD', 'ArrowRight'].includes(e.code)) || (e.target.closest && e.target.closest('button'))) return; lsNext(); }, true);
const updateCameraLS = updateCamera; updateCamera = function(dt){
  if (!lsView()){ LSM.cam = null; return updateCameraLS(dt); } let T = NET.peers.get(LSM.tgt); if (!T || !T.buf.length || (T.flags & 1)){ const by = KC.foe && NET.peers.get(KC.foe); T = by && by.buf.length && !(by.flags & 1) ? by : lsLive()[0]; if (!T) return updateCameraLS(dt); LSM.tgt = T.id; LSM.cam = null; }
  const C = LSM.cam || (LSM.cam = { y: T.yaw, x: T.x, h: T.y, z: T.z }); C.y += angDiff(C.y, T.yaw) * (1 - Math.exp(-4 * dt)); C.x = damp(C.x, T.x, 12, dt); C.h = damp(C.h, T.y, 9, dt); C.z = damp(C.z, T.z, 12, dt); const s = Math.sin(C.y), c = Math.cos(C.y); let b = 4.6; for (; b > .8; b -= .5) if (arLOS(C.x, C.h + 1.6, C.z, C.x - s * b - c * .5, C.h + 2.3, C.z - c * b + s * .5)) break;
  camera.position.set(C.x - s * b - c * .5, C.h + 2.3, C.z - c * b + s * .5); camera.lookAt(_look.set(C.x + s * 6, C.h + 1, C.z + c * 6)); if (camera.fov !== 62){ camera.fov = 62; camera.updateProjectionMatrix(); } camSm = null; if (cam.scope){ cam.scope = false; $('scope').classList.add('hidden'); }
};
// ---------- 다시 태어나기는 다음 라운드에 ----------
const respawnPlayerLS = respawnPlayer, arSpawnMeLS = arSpawnMe; respawnPlayer = function(){ if (lastM() && AR.play && !LSM.go) return; respawnPlayerLS(); }; arSpawnMe = function(){ LSM.out = false; arSpawnMeLS(); };
// ---------- 봇: 폭풍을 피해 안으로 들어온다 ----------
const botStepLS = botStep; botStep = function(dt){
  if (!lastM() || !AR.play || !LSM.R) return botStepLS(dt); const R = LSM.R; for (const b of AR.bots) if (b.wv !== LSM.w && lsClock() % LS_T < 9){ b.wv = LSM.w; botBorn(b); const q = lsSpot(b.id); b.x = q.x; b.z = q.z; b.yaw = lsFace(q.x, q.z); b.safe = 3; b.ringT = 0; }
  for (const b of AR.bots){
    if (b.dead){ b.deadT = 9; continue; } const d = Math.hypot(b.x - R.x, b.z - R.z); if (d > R.r && b.safe <= 0){ b.hp -= R.dps * dt; if (b.hp <= 0){ b.hp = 0; b.dead = true; b.deadT = 9; b.rd++; b.fire = null; netSend({ t: 'bdead', b: b.id, by: null, rd: b.rd }); continue; } }
    const dn = Math.hypot(b.x - R.nx, b.z - R.nz), late = R.mv || R.left < 5 + (b.i % 4), go = late && R.nr > 0 ? dn > R.nr * .8 : d > R.r * .85; if (!go){ b.ringT = 0; continue; } const hurry = d > R.r - 2.5; if (hurry || !b.tgt){ b.tgt = null; b.look = .25; } b.ringT = (b.ringT || 0) - dt; if (b.ringT <= 0 || !b.path.length){ b.ringT = 1.4; const a = rand() * 6.283, k = Math.sqrt(rand()) * R.nr * .6; b.gx = clamp(R.nx + Math.cos(a) * k, AR.x - AR.w + 2, AR.x + AR.w - 2); b.gz = clamp(R.nz + Math.sin(a) * k, AR.z - AR.d + 2, AR.z + AR.d - 2); b.path = arPath(b.x, b.z, b.gx, b.gz); } b.pT = 3;
  }
  botStepLS(dt); for (const b of AR.bots) if (!b.dead && b.tgt && b.ringT > 0){ const dx = R.nx - b.x, dz = R.nz - b.z, d = Math.hypot(dx, dz) || 1; b.vx += dx / d * 9 * dt; b.vz += dz / d * 9 * dt; }
};
const arBotHitLS = arBotHit; arBotHit = function(b, T, dmg){ if (lastM() && LSM.R) dmg *= (T.bot ? [.16, .24, .4, .6, .9, 1, 1] : [.5, .6, .8, .95, 1, 1, 1])[LSM.R.st]; return arBotHitLS(b, T, dmg); };
// ---------- 한 화면마다 ----------
const arFrameLS = arFrame; arFrame = function(dt){ arFrameLS(dt); guard('마지막 한 명', () => lsFrame(dt)); };
// 라운드가 아닐 때, 대전장을 나왔을 때: 벽과 안개와 글을 모두 치운다
function lsOff(){ if (LSM.w < 0 && !(LSM.fog > 0)) return; LSM.w = -1; LSM.R = null; LSM.fog = 0; LSM.out = false; if (LSM.wall){ LSM.wall.visible = false; for (const l of LSM.line) l.visible = false; LSM.hud.classList.add('hidden'); LSM.sp.classList.add('hidden'); LSM.ov.style.opacity = 0; } if (LSM.snd) LSM.snd.set(0); document.body.classList.remove('lst'); }
const arLeaveLS = arLeave; arLeave = function(q){ arLeaveLS(q); guard('마지막 한 명', lsOff); };
function lsFrame(dt){
  const on = lastM() && AR.play, P = player; if (!on) return lsOff();
  if (!LSM.wall) lsMake(); document.body.classList.add('lst'); if (LSM.n !== AR.n){ LSM.n = AR.n; LSM.pt.clear(); LSM.pl.clear(); LSM.w = -1; } const T = lsClock(), w = Math.min(LS_N - 1, Math.floor(T / LS_T)), t = T - w * LS_T; const R = LSM.R = lsRing(AR.n, w, t); if (w !== LSM.w) lsStart(w, t, LSM.w < 0 && t > 33, R); const col0 = LS_C[AR.M.id] || 0xcfdbe8; LSM.c.set(col0).multiplyScalar(.35 + .65 * (1 - ENV.night)); if (NET.host === NET.id) lsHost(t);
  // 벽과 선
  const vis = R.st > 0 && R.r > .05; LSM.wall.visible = vis; if (vis){ const u = LSM.wall.material.uniforms; LSM.wall.position.set(R.x, AR.y - .5, R.z); LSM.wall.scale.set(R.r, 13, R.r); u.uT.value += dt; u.uR.value = R.r; u.uA.value = .92; } LSM.line[0].visible = R.nr > .1; if (R.nr > .1) lsLine(LSM.line[0], R.nx, R.nz, R.nr, .16); LSM.line[1].visible = vis; if (vis) lsLine(LSM.line[1], R.x, R.z, R.r, .22);
  // 폭풍 속에 있으면 앞이 흐리고 체력이 깎인다
  const c = camera.position, dc = Math.hypot(c.x - R.x, c.z - R.z) - R.r, wd = P.dead ? dc : Math.hypot(P.pos.x - R.x, P.pos.z - R.z) - R.r, blow = R.st > 0 ? 1 : 0; LSM.fog = damp(LSM.fog, blow * clamp(dc / 3 + .4, 0, 1), 5, dt); LSM.ov.style.opacity = (LSM.fog * .55).toFixed(2); LSM.ov.style.background = `radial-gradient(ellipse at center, transparent 20%, #${LSM.c.getHexString()} 120%)`;
  if (LSM.fog > .1) for (let i = 0; i < (LOW ? 3 : 7); i++){ const a = rand() * 6.283, q = RR(1.5, 9), sp = RR(12, 20); FXN.emit(c.x + Math.cos(a) * q - 4, c.y + RR(-1.6, 2.4), c.z + Math.sin(a) * q, sp, RR(-1.5, .5), sp * .3, RR(.35, .6), RR(.03, .07), .05, LSM.c, .85, .5, .1); }
  if (!P.dead && wd > 0 && R.st > 0 && gameT > NET.protT){ P.hp -= R.dps * dt; P.lastDmg = performance.now() / 1000; LSM.dmgT -= dt; if (LSM.dmgT <= 0){ LSM.dmgT = .45; dmgFlash = Math.max(dmgFlash, .42); vib(20); sfx('hf', P.pos.x, P.pos.z, .5); updateHUD(true); } if (P.hp <= 0){ P.hp = 0; if (!NET.lastBy || gameT - NET.lastBy.t > 6) NET.lastBy = null; killPlayer(); updateHUD(true); } }
  if (AU.ctx && !AU.muted){ if (!LSM.snd) LSM.snd = new LoopV(AU.fx, .1); LSM.snd.src('a', 'wind'); LSM.snd.set(blow * clamp(1.05 / (1 + Math.max(0, -dc) / 7), 0, 1) * .8, 900 + 5000 * LSM.fog, 0, .2); }
  // 안내: 폭풍까지 남은 시간, 밖에 있으면 안쪽 방향
  if ((LSM.lt -= dt) <= 0){ LSM.lt = .12; const H = LSM.hud, [ar, b, s] = H.children, out = !P.dead && wd > -.5 && R.st > 0; H.classList.toggle('hidden', !!AR.pod || lsView()); H.classList.toggle('out', out); b.textContent = out ? `${lsStorm()} 속이에요` : R.st === 0 ? `${lsStorm()}까지 ${Math.ceil(R.left)}초` : R.mv ? `${J(lsStorm(), '이')} 좁혀 와요` : `다음까지 ${Math.ceil(R.left)}초`; const far = Math.max(0, Math.hypot(P.pos.x - R.nx, P.pos.z - R.nz) - R.nr); s.textContent = P.dead ? '' : out ? '원 안으로 뛰어요' : far > 1 ? `흰 원까지 ${Math.round(far)}m` : '흰 원 안이에요'; ar.style.display = P.dead || far <= 1 ? 'none' : ''; ar.style.transform = `rotate(${(cam.yaw - Math.atan2(R.nx - P.pos.x, R.nz - P.pos.z)).toFixed(2)}rad)`; const mt = $('mt').getBoundingClientRect(), np = $('netpill').getBoundingClientRect(), top = Math.round(Math.max(mt.bottom, np.height && np.top < innerHeight * .4 && np.right > innerWidth * .3 ? np.bottom : 0) + 7); if (LSM.top !== top && mt.height){ LSM.top = top; H.style.top = LSM.sp.style.top = top + 'px'; } const V = lsView(), q = V && NET.peers.get(LSM.tgt); LSM.sp.classList.toggle('hidden', !q); if (q){ LSM.sp.children[0].textContent = q.name; LSM.sp.children[1].textContent = `${w < LS_N - 1 ? `다음 라운드까지 ${Math.ceil(LS_T - t)}초` : `판이 끝날 때까지 ${Math.ceil(LS_T - t)}초`} · ${IS_TOUCH ? '화면을 누르면' : '클릭하면'} 다음 사람`; } }
}
const updateEnvLS = updateEnv; updateEnv = function(dt, force){ updateEnvLS(dt, force); if (LSM.fog > .01 && scene.fog){ const f = scene.fog; f.color.lerp(LSM.c, LSM.fog * .9); f.near = lerp(f.near, 1, LSM.fog); f.far = lerp(f.far, 24, LSM.fog); } };
// 지도에 폭풍과 다음 원을 그린다
const drawRadarExtrasLS = drawRadarExtras; drawRadarExtras = function(c, t, R){
  drawRadarExtrasLS(c, t, R); const q = LSM.R; if (!q || !lastM() || !AR.play) return; const at = (x, z, r) => { const a = t(x, z), b = t(x + r, z); return [a[0], a[1], Math.hypot(b[0] - a[0], b[1] - a[1])]; }; if (q.st > 0){ const [x, y, r] = at(q.x, q.z, q.r); c.fillStyle = '#7fa3c477'; c.beginPath(); c.rect(0, 0, R * 2, R * 2); c.arc(x, y, r, 0, 7, true); c.fill('evenodd'); c.lineWidth = 2.5; c.strokeStyle = '#ffdf8a'; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); } if (q.nr > .1){ const [x, y, r] = at(q.nx, q.nz, q.nr); c.lineWidth = 2; c.strokeStyle = '#ffffff'; c.setLineDash([5, 4]); c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.setLineDash([]); }
};
// ---------- 소식: 점수판, 쓰러뜨릴 때마다 1점 ----------
const netMsgLS = netMsg, arDeadLS = arDead; netMsg = function(m){
  if (m.t === 'pt'){ if (!lastM() || NET.host === NET.id || m.n !== AR.n || !Array.isArray(m.L)) return; LSM.pt.clear(); if (m.w === LSM.w) LSM.pl.clear(); for (const q of m.L) if (Array.isArray(q) && typeof q[0] === 'string'){ const id = q[0]; LSM.pt.set(id, clamp(q[1] | 0, 0, 999)); if (q[2] && m.w === LSM.w) LSM.pl.set(id, clamp(q[2] | 0, 0, 22)); } return lsSeen(); }
  if (m.t === 'welcome' || m.t === 'back') AR.mn = m.mn | 0; netMsgLS(m);
};
arDead = function(m){ arDeadLS(m); if (!lastM() || !AR.play || NET.host !== NET.id || !m.by || m.by === m.id) return; LSM.pt.set(m.by, lsPt(m.by) + 1); LSM.dirty = true; };
ACH.push(['last1', '폭풍의 눈', '마지막 한 명에서 한 라운드 이기기']);
