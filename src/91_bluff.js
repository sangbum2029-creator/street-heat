// =================== 국경의 3초: 심박수가 초록 칸일 때 태연하게 답하기, 통역 앱 없이 현지어로 말하기 ===================
const BLF = { on: false, x: 24520, z: -23880, g: null, off: null, me: null, o: null, st: '', t: 0, beat: 0, bpm: 100, tr: [], ph: 0, lamp: 0, cam: 0, streak: 0, w: 1, mid: 106, say: null, end: null }, SOFF = {};
// ---------- 심사대: 카메라만 잠깐 다녀오는 작은 방 ----------
function buildBooth(){
  const { x, z } = BLF, G = new THREE.Group(), g = new GeoBuilder(), lg = new GeoBuilder(), K = 0x26313c, W0 = 0xa39a86, T = 0x5a4632;
  gBox(g, 16, .1, 12, 0, -.05, 0, 0x6f675a); gBox(g, 16, 4.4, .2, 0, 2.2, -2.6, W0); gBox(g, 16, 1.1, .1, 0, .55, -2.46, 0x8d8370); gBox(g, 16, .08, .14, 0, 1.12, -2.44, T); for (const s of [-1, 1]){ gBox(g, .2, 4.4, 12, s * 7, 2.2, 2, W0); gBox(g, .5, 4.4, .5, s * 2.9, 2.2, -2.3, 0xb5ab95); }
  // 책상과 유리, 모니터, 도장
  gBox(g, 4.6, 1.02, .9, 0, .51, -.1, K); gBox(g, 4.8, .07, 1.06, 0, 1.055, -.1, T); gBox(g, 4.6, .5, .04, 0, .62, .37, 0x31404d); for (const s of [-1, 1]) gBox(g, .07, 1.5, .07, s * 2.2, 1.83, -.02, 0x9aa3ad); gBox(g, 4.5, .07, .07, 0, 2.58, -.02, 0x9aa3ad);
  gBox(g, .5, .34, .05, 1.35, 1.33, -.34, 0x15181c, .1, -.5); gBox(g, .08, .16, .08, 1.35, 1.14, -.36, 0x15181c); gBox(g, .16, .02, .34, -1.5, 1.1, .05, 0x2a5f8a); gBox(g, .16, .02, .34, -1.46, 1.12, .06, 0x8a2a22, 0, .3); gCyl(g, .05, .06, .1, -1.12, 1.14, .02, 0xb8301a, 12); gCyl(g, .022, .022, .12, -1.12, 1.24, .02, T, 8); gCyl(g, .04, .03, .05, -1.12, 1.31, .02, T, 10);
  const m = new THREE.Mesh(g.build(), LM_MAT); m.receiveShadow = false; G.add(m); const lampM = BLF.lampM = new THREE.MeshBasicMaterial({ color: 0x3a1512, fog: false }), sg = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }); for (const s of [-1, 1]){ const L = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, .2, 14), lampM); L.position.set(s * 2.2, 2.74, -.02); G.add(L); }
  const cv = BLF.cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; BLF.tex = new THREE.CanvasTexture(cv); BLF.tex.colorSpace = THREE.SRGBColorSpace; sg.map = BLF.tex; const S = new THREE.Mesh(new THREE.PlaneGeometry(3, .56), sg); S.position.set(0, 3.2, -2.48); G.add(S);
  const fm = BLF.flagM = new THREE.MeshBasicMaterial({ color: 0xd8d2c4, fog: false }), F = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), fm); F.position.set(-1.72, 2.1, -2.47); G.add(F); BLF.stuff = {};
  // 연 가방은 책상 오른쪽에 비스듬히, 뚜껑은 뒤로 눕힌다
  const cg = BLF.case = new THREE.Group(), cb = new GeoBuilder(); gBox(cb, .92, .15, .56, 0, .075, 0, 0x4a3524); gBox(cb, .84, .03, .48, 0, .15, 0, 0x2a1d12); gBox(cb, .92, .05, .54, 0, .27, -.5, 0x4a3524, .72); gBox(cb, .8, .02, .44, 0, .3, -.485, 0xc9a35e, .72); for (const s of [-1, 1]) gBox(cb, .1, .06, .03, s * .28, .1, .29, 0xc9a35e); cg.add(new THREE.Mesh(cb.build(), LM_MAT)); cg.position.set(.98, 1.09, .08); cg.rotation.y = -.42; G.add(cg);
  const put = (k, f) => { const b = new GeoBuilder(); f(b); const q = new THREE.Mesh(b.build(), LM_MAT); q.visible = false; cg.add(q); BLF.stuff[k] = q; };
  put('cash', b => { for (let i = 0; i < 9; i++) gBox(b, .19, .055, .1, -.3 + (i % 3) * .21, .19 + Math.floor(i / 6) * .055, -.1 + Math.floor(i / 3) % 2 * .15 + (i % 2) * .01, i % 4 ? 0x7fb58a : 0x6aa578, 0, (i % 3 - 1) * .08); });
  put('gun', b => { gBox(b, .07, .07, .36, .02, .33, .1, 0x2a2e33, 0, 1.2); gBox(b, .06, .06, .16, -.12, .31, .14, 0x3a2c1e, 0, .5); gBox(b, .2, .035, .2, .24, .19, .12, 0x9aa3ad, 0, .4); });
  put('goods', b => { gBox(b, .26, .24, .24, .26, .29, -.06, 0xc08a3e, 0, .25); gBox(b, .27, .05, .25, .26, .31, -.06, 0xb8301a, 0, .25); gBox(b, .05, .25, .25, .26, .29, -.06, 0xb8301a, 0, .25); });
  G.position.set(x, 0, z); G.visible = false; scene.add(G); BLF.g = G;
}
const boothMan = key => { const h = Object.assign(createHumanModel(key), { kind: 'peer', anim: newAnim(), yaw: 0, vx: 0, vz: 0, scale: 1, seed: 2, hidden: false, dead: false }); BLF.g.add(h.group); return h; };
// 나라마다 제복 색과 얼굴이 다른 심사관
function officerOf(k){ if (SOFF[k]) return SOFF[k]; const i = WKEY.indexOf(k), T = ['#22324f', '#3a4a2f', '#4a2f2a', '#2c4a4f', '#4a4458', '#5a4a30'][i % 6], o = { skin: SKIN[(i * 3 + 1) % SKIN.length], top: T, sleeve: 'long', pants: '#1b1f26', shoes: '#111', hair: '#1b1410', hairStyle: 'cap', hat: T, tee: '#efe9da', tie: '#1c1a17', cop: true, fem: i % 3 === 1, key: 'off' + k }; return SOFF[k] = boothMan(o); }
function boothSet(k, what){
  if (!BLF.g) buildBooth(); const G = BLF.g; for (const q in SOFF) SOFF[q].group.visible = false; const h = BLF.off = officerOf(k); h.group.visible = true; h.group.position.set(.02, .06, -.82); h.yaw = h.group.rotation.y = 0; Object.assign(h.anim, newAnim()); h.gun.visible = false;
  if (!BLF.me){ if (!GEO_CACHE.has('card')) GEO_CACHE.set('card', player.mesh.geometry); BLF.me = boothMan({ key: 'card' }); } const m = BLF.me; m.mesh.geometry = player.mesh.geometry; m.group.position.set(-.86, 0, 1.1); m.yaw = m.group.rotation.y = Math.PI - .5; Object.assign(m.anim, newAnim()); m.gun.visible = false;
  const g = BLF.cv.getContext('2d'); g.fillStyle = '#1c1a17'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#ffdf8a'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, `${nameOf(k)} 입국 심사`, 256, 50, 480, 52, BHS, '400'); BLF.tex.needsUpdate = true;
  const F = BLF.flags || (BLF.flags = {}); if (!F[k]){ F[k] = new THREE.CanvasTexture(flagC(k)); F[k].colorSpace = THREE.SRGBColorSpace; } const was = !!BLF.flagM.map; BLF.flagM.map = F[k]; if (!was) BLF.flagM.needsUpdate = true; { const q = camera.aspect < .9; BLF.case.position.set(q ? .56 : .98, 1.09, q ? .2 : .08); BLF.case.scale.setScalar(q ? .84 : 1); } BLF.case.visible = Object.values(what).some(Boolean); for (const q in BLF.stuff) BLF.stuff[q].visible = !!what[q]; G.visible = true; BLF.lampM.color.setHex(0x3a1512);
  BLF.keep = [ROOM.light.position.clone(), ROOM.light.intensity, ROOM.light.color.clone()]; ROOM.light.position.set(BLF.x + .5, 2.55, BLF.z + .7); ROOM.light.intensity = 11; ROOM.light.color.setHex(0xfff0d8); document.body.classList.add('asking');
}
function boothOff(){ if (BLF.g) BLF.g.visible = false; if (BLF.keep){ ROOM.light.position.copy(BLF.keep[0]); ROOM.light.intensity = BLF.keep[1]; ROOM.light.color.copy(BLF.keep[2]); BLF.keep = null; } document.body.classList.remove('asking'); camSm = null; }
function boothCam(dt){
  const A = camera.aspect, tall = A < .9, low = innerHeight < 500 && A > 1.3, k = BLF.cam = damp(BLF.cam, BLF.st === 'hold' || BLF.st === 'go' ? 1 : 0, 1.4, dt), sh = Math.max(0, BLF.shake || 0) * .03; if (BLF.shake > 0) BLF.shake -= dt * 2.4;
  camera.position.set(BLF.x + (tall ? .12 : .42) - k * .08 + RR(-sh, sh), 1.72 + RR(-sh, sh), BLF.z + (tall ? 2.9 : 2.75) - k * .4); camera.lookAt(_look.set(BLF.x + (tall ? .1 : low ? .98 : .14), tall ? .78 : low ? 1.4 : .98, BLF.z - .8)); camera.fov = (tall ? 47 : low ? 36 : 37) - (BLF.pump || 0) * 1.1; BLF.pump = Math.max(0, (BLF.pump || 0) - dt * 5); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}
// ---------- 화면: 아래쪽 종이 한 장 ----------
const askEl = uiEl('div', 'hidden'); askEl.id = 'ask'; askEl.innerHTML = '<div class="ak-h"><b></b><p class="ak-q" dir="auto"></p><p class="ak-s"></p></div><div class="ak-m"><canvas></canvas><b></b></div><div class="ak-t"><i></i></div><div class="ak-o"></div>'; document.body.append(askEl);
const akQ = s => askEl.querySelector(s), akG = akQ('canvas'), akB = akQ('.ak-m b'), akT = akQ('.ak-t i'), akO = akQ('.ak-o');
function askBtn(name, sub, act, cls){ const b = uiEl('button', cls || ''); b.type = 'button'; if (sub !== null) b.append(uiEl('b', '', name), uiEl('span', '', sub || '')); else b.textContent = name; const go = e => { e.preventDefault(); e.stopPropagation(); if (!b.disabled) act(); }; b.addEventListener('pointerdown', go); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') go(e); }); akO.append(b); return b; }
function askOpen(who, q, s, graph){ uiOpen = 'ask'; paused = true; inp.fire = inp.aim = false; for (const k in keys) keys[k] = false; if (document.pointerLockElement) document.exitPointerLock?.(); akQ('.ak-h b').textContent = who; akQ('.ak-q').textContent = q; akQ('.ak-s').textContent = s; akQ('.ak-m').classList.toggle('hidden', !graph); akQ('.ak-t').classList.toggle('hidden', !graph); akO.innerHTML = ''; askEl.className = graph ? 'gr' : ''; document.body.classList.add('asking'); }
function askClose(){ askEl.classList.add('hidden'); document.body.classList.remove('asking'); if (uiOpen === 'ask'){ uiOpen = 'ask0'; closeUI(); } }
const closeUIBL = closeUI;
closeUI = function(){ if (uiOpen === 'ask') return; return closeUIBL(); };   // 심사 중에는 Esc로 빠져나갈 수 없다
const setPausedBL = setPaused;
setPaused = function(v){ if (uiOpen === 'ask') return; return setPausedBL(v); };
const damagePlayerBL = damagePlayer;
damagePlayer = function(d, f){ if (uiOpen === 'ask' && d < 900) return; damagePlayerBL(d, f); };
// ---------- 심박수: 높은 데서 시작해 오르내린다. 초록 칸(태연), 노란 칸(식은땀), 붉은 칸(들킴) ----------
const BPM_G = 91, BPM_Y = 117, BPM_LO = 56, BPM_HI = 158, bpmZone = v => v < BPM_G ? 0 : v < BPM_Y ? 1 : 2, BPM_C = ['#1e6b57', '#8a6414', '#b8301a'];
const bpmAt = t => BLF.mid + 36 * Math.cos(BLF.w * t + BLF.ph) + 6 * Math.sin(BLF.w * 2.3 * t + 1.3);
const LIES = { cash: ['장난감 가게 하루 매상이에요', '보드게임 대회에서 우승했어요', '저금통을 깬 돈이에요'], gun: ['연극에 쓰는 소품이에요', '고기 써는 도구예요', '이건 우산인데요'], goods: ['할머니 선물이에요', '제 도시락이에요', '이건 제 반려 물건이에요'] };
const PROBE = { cash: ['이 많은 현금은 어디서 났죠?', '지폐가 아직 따뜻하네요?'], gun: ['이건 무기 아닌가요?', '그걸 왜 숨기고 계셨죠?'], goods: ['상자 안에서 소리가 나는데요?', '이런 물건은 처음 보는데요?'] };
const HALT = { home: '잠깐만요.', jp: 'ちょっと待ってください。', cn: '请等一下。', in: 'एक मिनट रुकिए।', ru: 'Одну минуту, пожалуйста.', ke: 'Subiri kidogo, tafadhali.', eg: 'لحظة من فضلك', it: 'Un momento, per favore.', eu: "Un instant, s'il vous plaît.", br: 'Um momento, por favor.', pe: 'Un momento, por favor.', mx: 'Un momento, por favor.' };
// o: { to, place, what, kinds, fee, drop, pass, crash }
function bluffAsk(o){
  if (BLF.on) return; const f = $('fade'); BLF.on = true; BLF.o = o; BLF.st = 'in'; BLF.end = null; f.classList.add('on'); uiOpen = 'ask'; paused = true; sfx('star');
  setTimeout(() => { boothSet(o.to, o.kinds); bluffRound(0); setTimeout(() => f.classList.remove('on'), 120); }, 430);
}
function bluffRound(n){
  const o = BLF.o, ks = Object.keys(o.kinds).filter(k => o.kinds[k]), k = ks[n % ks.length] || 'goods', diff = clamp(heatOf(o.to) / 150 + W.stars * .07 + (dipOf(o.to) > 0 ? .2 : 0) + (ks.length - 1) * .08 + n * .22, 0, 1); BLF.k = k; BLF.n = n; BLF.w = 3.3 + diff * 1.9; BLF.mid = 104 + diff * 9; BLF.ph = RR(-.5, .7); BLF.t = 0; BLF.beat = 0; BLF.bt = 0; BLF.lim = 3; bluffPast(); const first = !HINTED.has('bluff');
  BLF.ask = n ? '눈을 떼지 않고 바라봐요. 한 번 더 버티세요' : `가방에서 ${J(o.what, '이')} 나왔네요. ${PROBE[k][0]}`; askOpen(`${nameOf(o.to)} 심사관`, n ? PROBE[k][1] : HALT[o.to] || 'One moment, please.', first ? '심박수가 초록 칸에 있을 때 누르면 그냥 지나가요. 시간은 3초예요.' : BLF.ask, true); askEl.classList.remove('hidden');
  BLF.st = first ? 'wait' : 'hold'; BLF.hold = first ? 1e9 : .75; const go = askBtn(first ? '시작하기' : '태연하게 대답하기', null, bluffTap, 'ak-go'); BLF.btn = go; if (n) return;
  askBtn(o.fee ? `봉투 내밀기 ${won(o.fee)}` : '봉투 내밀기', null, () => { if (player.money < o.fee){ go.textContent = `${won(o.fee)}이 없어요`; return; } player.money -= o.fee; sfx('cash'); if (rand() < .8){ achieve('bribe'); bluffEnd('ok', '심사관이 봉투를 챙기고 문을 열어 줬어요'); } else bluffEnd('bad', '이 심사관은 돈을 안 받아요!', 2); }, 'ak-s2');
  askBtn(o.drop[0], null, () => { o.drop[1](); bluffEnd('ok', '물건을 놓고 지나갔어요'); }, 'ak-s2'); askBtn('밟고 돌파하기', null, () => bluffEnd('bad', '차단봉을 뛰어넘었어요!', 3), 'ak-s2');
}
// 그래프가 비어 보이지 않게 바로 앞 몇 초를 미리 그려 둔다
const beatWave = f => f < .05 ? f / .05 : f < .1 ? 1 - (f - .05) / .05 * 1.5 : f < .15 ? -.5 + (f - .1) / .05 * .5 : 0;
function bluffPast(){ BLF.tr = []; let b = 0; for (let t = -3.8; t < 0; t += .02){ const v = bpmAt(t); b += v / 60 * .02; BLF.tr.push([t, v, beatWave(b % 1)]); } BLF.bpm = bpmAt(0); }
function bluffTap(){
  if (BLF.st === 'wait'){ HINTED.add('bluff'); BLF.st = 'hold'; BLF.hold = .6; BLF.t = 0; bluffPast(); BLF.btn.textContent = '태연하게 대답하기'; akQ('.ak-s').textContent = BLF.ask; return; } if (BLF.st !== 'go') return; const z = bpmZone(BLF.bpm), o = BLF.o;
  if (z === 0){ BLF.streak++; achieve('poker'); if (BLF.streak >= 3) achieve('poker3'); if (heatOf(o.to) >= 80) achieve('ice'); stats.bluff = (stats.bluff || 0) + 1; bluffEnd('ok', `"${pick(LIES[BLF.k])}" 심박수 ${Math.round(BLF.bpm)}, 눈 하나 깜빡하지 않았어요`); }
  else if (z === 1 && BLF.n === 0){ BLF.st = 'mid'; BLF.t2 = 1.1; akQ('.ak-s').textContent = '식은땀이 흘러요. 심사관이 고개를 갸웃해요…'; tone(220, 160, .3, .2, 'triangle'); }
  else if (z === 1){ o.lose(); bluffEnd('ok', '횡설수설해서 물건 일부를 빼앗겼어요'); } else bluffEnd('bad', `심박수 ${Math.round(BLF.bpm)}. 목소리가 떨려서 들켰어요!`, 3);
}
function bluffEnd(how, msg, st){
  if (BLF.st === 'end') return; BLF.st = 'end'; BLF.res = how; BLF.lv = st || 3; BLF.t2 = how === 'ok' ? 1.7 : 1.35; BD.pend = null; akO.innerHTML = ''; akQ('.ak-s').textContent = msg; akQ('.ak-q').textContent = how === 'ok' ? '통과!' : '꼼짝 마!'; askEl.classList.add(how); if (how === 'bad') BLF.streak = 0;
  if (how === 'ok'){ BLF.off.anim.punch = 1; setTimeout(() => { sfx('stamp'); BLF.shake = .5; }, 260); tone(660, 660, .1, .12, 'triangle', .3); tone(880, 880, .16, .12, 'triangle', .42); } else { const a = BLF.off.anim; a.hold = 'pistol'; BLF.off.gun.geometry = GUN_GEO.pistol; BLF.shake = 1.2; sfx('star'); for (let i = 0; i < 4; i++) tone(i % 2 ? 620 : 860, i % 2 ? 620 : 860, .2, .16, 'square', i * .22); }
}
function bluffDone(){ const o = BLF.o, how = BLF.res, f = $('fade'); BLF.st = 'out'; f.classList.add('on'); setTimeout(() => { boothOff(); BLF.on = false; askClose(); setTimeout(() => f.classList.remove('on'), 160); if (how === 'ok') o.pass(true); else o.crash(BLF.lv); updateHUD(true); }, 380); }
function bluffDraw(){
  const c = akG, dpr = Math.min(2, devicePixelRatio || 1), W0 = Math.round(c.clientWidth * dpr), H0 = Math.round(c.clientHeight * dpr); if (!W0) return; if (c.width !== W0 || c.height !== H0){ c.width = W0; c.height = H0; } const g = c.getContext('2d'), Y = v => H0 * (1 - (v - BPM_LO) / (BPM_HI - BPM_LO)), z = bpmZone(BLF.bpm), X1 = W0 * .75, SP = W0 * .24;
  for (const [a, b, q, l, u] of [[BPM_Y, BPM_HI, '#efc4b3', '들켜요', '#7d1c0c'], [BPM_G, BPM_Y, '#ffe3a0', '식은땀', '#6b4d0c'], [BPM_LO, BPM_G, '#b5dcc4', '태연해요', '#17503f']]){ g.fillStyle = q; g.fillRect(0, Y(b), W0, Y(a) - Y(b)); }
  const T = BLF.tr, now = BLF.t; if (T.length > 1){ g.lineWidth = 3 * dpr; g.lineJoin = 'round'; g.strokeStyle = '#1c1a17'; g.beginPath(); T.forEach(([t, v, s], i) => { const x = X1 - (now - t) * SP, y = Y(v) - s * 22 * dpr; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
  g.font = `900 ${12 * dpr}px "Noto Sans KR",sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; for (const [v, q, l, u] of [[(BPM_Y + BPM_HI) / 2, '#efc4b3', '들켜요', '#7d1c0c'], [(BPM_G + BPM_Y) / 2, '#ffe3a0', '식은땀', '#6b4d0c'], [(BPM_LO + BPM_G) / 2, '#b5dcc4', '태연해요', '#17503f']]){ const w = g.measureText(l).width; g.fillStyle = q; g.fillRect(0, Y(v) - 10 * dpr, w + 17 * dpr, 20 * dpr); g.fillStyle = u; g.fillText(l, 8 * dpr, Y(v)); }
  const y = Y(BLF.bpm), r = (7 + (BLF.pump || 0) * 4) * dpr; g.fillStyle = BPM_C[z]; g.beginPath(); g.arc(X1, y, r, 0, 7); g.fill(); g.lineWidth = 3 * dpr; g.strokeStyle = '#fff8ea'; g.stroke(); akB.textContent = Math.round(BLF.bpm); akB.style.color = BPM_C[z]; if (BLF.btn) BLF.btn.classList.toggle('good', z === 0 && BLF.st === 'go');
}
function askFrame(dt){
  if (!BLF.on || !BLF.g || !BLF.g.visible) return; for (const h of [BLF.off, BLF.me]){ const a = h.anim; if (BLF.res === 'bad' && BLF.st === 'end' && h === BLF.off) a.aim = damp(a.aim, 1, 9, dt); animHuman(h, dt); if (h === BLF.off){ const B = h.bones; B[HB.spine].rotation.x += .1 * BLF.cam; B[HB.head].rotation.x += .1; if (BLF.st !== 'end') B[HB.head].rotation.y = -.2; } }
  const bad = BLF.st === 'end' && BLF.res === 'bad'; BLF.lamp += dt; BLF.lampM.color.setHex(bad && Math.floor(BLF.lamp * 8) % 2 ? 0xff3a20 : bad ? 0x7a1a10 : BLF.st === 'end' ? 0x3fd08a : 0x3a1512); if (bad) ROOM.light.color.setHex(Math.floor(BLF.lamp * 8) % 2 ? 0xff5a40 : 0xffb0a0); boothCam(dt);
  if (BLF.say) return; if (BLF.st === 'wait' || BLF.st === 'hold' || BLF.st === 'go' || BLF.st === 'mid'){
    if (BLF.st !== 'mid'){ BLF.t += dt; BLF.bpm = bpmAt(BLF.t); } BLF.beat += BLF.bpm / 60 * dt; const s = beatWave(BLF.beat % 1); if (BLF.beat - (BLF.bt || 0) >= 1 || BLF.beat < (BLF.bt || 0)){ BLF.bt = Math.floor(BLF.beat); BLF.pump = 1; tone(66, 38, .11, .5, 'sine'); tone(54, 32, .12, .34, 'sine', .15); vib(12); }
    BLF.tr.push([BLF.t, BLF.bpm, s]); while (BLF.tr.length && BLF.t - BLF.tr[0][0] > 3.8) BLF.tr.shift(); }
  if (BLF.st === 'wait') akT.style.width = '100%'; if (BLF.st === 'hold'){ BLF.hold -= dt; akT.style.width = '100%'; if (BLF.hold <= 0){ BLF.st = 'go'; BLF.go = BLF.t; } } else if (BLF.st === 'go'){ const k = 1 - (BLF.t - BLF.go) / BLF.lim; akT.style.width = clamp(k, 0, 1) * 100 + '%'; if (k <= 0) bluffEnd('bad', '우물쭈물하다가 들켰어요!', 3); } else if (BLF.st === 'mid'){ BLF.t2 -= dt; if (BLF.t2 <= 0) bluffRound(1); } else if (BLF.st === 'end'){ BLF.t2 -= dt; if (BLF.t2 <= 0) bluffDone(); }
  bluffDraw();
}
const updateFXBL = updateFX;
updateFX = function(dt){ updateFXBL(dt); if (BLF.on) guard('심사대', () => askFrame(dt)); };
addEventListener('keydown', e => { if (!BLF.on || BLF.say || e.repeat) return; if (['Space', 'KeyF', 'Enter'].includes(e.code) && !(e.target && e.target.closest && e.target.closest('.ak-s2'))){ e.preventDefault(); e.stopPropagation(); bluffTap(); } }, true);
ACH.push(['poker', '포커페이스', '심사대에서 태연하게 지나가기'], ['poker3', '심장이 없는 사람', '세 번 이어서 태연하게 지나가기'], ['ice', '얼음 심장', 'Heat 80이 넘는 나라에서 태연하게 지나가기'], ['tongue', '말이 통하네', '통역 앱 없이 제대로 말하기'], ['chair', '저는 의자입니다', '엉뚱한 말로 웃겨서 공짜로 얻기'], ['chef', '주방장의 추격', '화난 식당 주인에게서 달아나기'], ['poly', '여러 나라 말', '통역 앱에 말 다섯 가지 넣기']);
// ---------- 현지어로 말하기: 통역 앱이 없으면 세 마디 가운데 하나를 찍어야 한다 ----------
const LANG_OF = { jp: 'ja', cn: 'zh', in: 'hi', ru: 'ru', ke: 'sw', eg: 'ar', it: 'it', eu: 'fr', br: 'pt', pe: 'es', mx: 'es', us: 'en', uk: 'en', au: 'en', isl: 'en', aq: 'en', home: 'ko' }, LANG_N = { ja: '일본어', zh: '중국어', hi: '힌디어', ru: '러시아어', sw: '스와힐리어', ar: '아랍어', it: '이탈리아어', fr: '프랑스어', pt: '포르투갈어', es: '스페인어', en: '영어', ko: '한국어' };
// 묻는 말, 맞는 말, 엉뚱한 말, 화를 부르는 말. 저마다 [현지어, 읽는 소리, 뜻]
const SAYS = {
  ja: { food: [['ご注文はお決まりですか？', '고추몬와 오키마리데스카?', '주문하시겠어요?'], ['これをひとつください。', '코레오 히토츠 쿠다사이', '이거 하나 주세요'], ['わたしは椅子です。', '와타시와 이스데스', '저는 의자입니다'], ['店ごとください。', '미세고토 쿠다사이', '가게를 통째로 주세요']], gate: [['旅行の目的は何ですか？', '료코노 모쿠테키와 난데스카?', '여행 목적이 무엇인가요?'], ['観光です。', '칸코데스', '관광이에요'], ['わたしは鹿です。', '와타시와 시카데스', '저는 사슴입니다'], ['銀行強盗です。', '긴코 고토데스', '은행 강도입니다']] },
  zh: { food: [['请问您要点什么？', '칭원 닌 야오 디엔 션머?', '무엇을 주문하시겠어요?'], ['我要这个。', '워 야오 쩌거', '이거 주세요'], ['我是饺子。', '워 스 쟈오즈', '저는 만두입니다'], ['我要老板。', '워 야오 라오반', '사장님을 주세요']], gate: [['您来做什么？', '닌 라이 쭈어 션머?', '무엇을 하러 오셨나요?'], ['来旅游。', '라이 뤼여우', '여행하러 왔어요'], ['我是熊猫。', '워 스 시옹마오', '저는 판다입니다'], ['来抢银行。', '라이 치앙 인항', '은행 털러 왔어요']] },
  hi: { food: [['आप क्या लेंगे?', '압 캬 렝게?', '무엇을 드시겠어요?'], ['यह एक दीजिए।', '예 에크 디지예', '이거 하나 주세요'], ['मैं समोसा हूँ।', '매 사모사 훙', '저는 사모사입니다'], ['पूरी दुकान दीजिए।', '뿌리 두깐 디지예', '가게를 통째로 주세요']], gate: [['आप यहाँ क्यों आए हैं?', '압 야항 뀽 아예 행?', '왜 오셨나요?'], ['घूमने।', '굼네', '여행하러요'], ['मैं हाथी हूँ।', '매 하티 훙', '저는 코끼리입니다'], ['बैंक लूटने।', '뱅크 루뜨네', '은행 털러요']] },
  ru: { food: [['Что будете заказывать?', '쉬토 부졔쩨 자카즈이바찌?', '무엇을 주문하시겠어요?'], ['Вот это, пожалуйста.', '봇 에따, 빠잘루이스따', '이거 주세요'], ['Я борщ.', '야 보르쉬', '저는 보르시입니다'], ['Дайте мне повара.', '다이쩨 므녜 뽀바라', '요리사를 주세요']], gate: [['Цель поездки?', '쩰 빠예즈끼?', '여행 목적은요?'], ['Туризм.', '뚜리즘', '관광이요'], ['Я медведь.', '야 미드볘찌', '저는 곰입니다'], ['Ограбить банк.', '아그라비찌 반크', '은행을 털러요']] },
  sw: { food: [['Ungependa kula nini?', '웅게펜다 쿨라 니니?', '무엇을 드시겠어요?'], ['Naomba hii, tafadhali.', '나옴바 히이, 타파달리', '이거 부탁해요'], ['Mimi ni kuku.', '미미 니 쿠쿠', '저는 닭입니다'], ['Nipe duka lote.', '니페 두카 로테', '가게를 통째로 주세요']], gate: [['Umekuja kufanya nini?', '우메쿠자 쿠파냐 니니?', '무엇을 하러 오셨나요?'], ['Kutalii.', '쿠탈리이', '관광하러요'], ['Mimi ni twiga.', '미미 니 트위가', '저는 기린입니다'], ['Kuibia benki.', '쿠이비아 벤키', '은행 털러요']] },
  ar: { food: [['ماذا تريد أن تأكل؟', '마다 투리두 안 타으쿨?', '무엇을 드시겠어요?'], ['أريد هذا من فضلك.', '우리두 하다 민 파들릭', '이거 주세요'], ['أنا جمل.', '아나 자말', '저는 낙타입니다'], ['أريد المطعم كله.', '우리둘 마뜨암 쿨라후', '식당을 통째로 주세요']], gate: [['ما سبب زيارتك؟', '마 사바부 지야라틱?', '방문한 까닭이 무엇인가요?'], ['سياحة.', '시야하', '관광이요'], ['أنا أبو الهول.', '아나 아부 알하울', '저는 스핑크스입니다'], ['سرقة بنك.', '사리카트 반크', '은행 털이요']] },
  it: { food: [['Cosa desidera?', '코사 데시데라?', '무엇을 드릴까요?'], ['Questo, per favore.', '퀘스토, 페르 파보레', '이거 주세요'], ['Io sono una pizza.', '이오 소노 우나 피차', '저는 피자입니다'], ['Vorrei il cuoco.', '보레이 일 쿠오코', '요리사를 주세요']], gate: [['Motivo del viaggio?', '모티보 델 비아조?', '여행 목적은요?'], ['Turismo.', '투리즈모', '관광이요'], ['Sono un gelato.', '소노 운 젤라토', '저는 젤라토입니다'], ['Rapinare una banca.', '라피나레 우나 방카', '은행을 털러요']] },
  fr: { food: [['Vous avez choisi ?', '부 자베 슈아지?', '고르셨나요?'], ["Celui-ci, s'il vous plaît.", '슬뤼 시, 실 부 플레', '이거 주세요'], ['Je suis une baguette.', '주 쉬 윈 바게트', '저는 바게트입니다'], ['Je prends tout le restaurant.', '주 프랑 투 르 레스토랑', '식당을 통째로 가져갈게요']], gate: [['Motif du voyage ?', '모티프 뒤 부아야주?', '여행 목적은요?'], ['Tourisme.', '투리슴', '관광이요'], ['Je suis un fromage.', '주 쉬 엉 프로마주', '저는 치즈입니다'], ['Braquer une banque.', '브라케 윈 방크', '은행을 털러요']] },
  pt: { food: [['O que vai querer?', '우 키 바이 케레르?', '무엇을 드시겠어요?'], ['Este, por favor.', '에스치, 포르 파보르', '이거 주세요'], ['Eu sou um abacaxi.', '에우 소우 웅 아바카시', '저는 파인애플입니다'], ['Quero o cozinheiro.', '케루 우 코지녜이루', '요리사를 주세요']], gate: [['Qual é o motivo da viagem?', '콰우 에 우 모치부 다 비아젱?', '여행 목적이 무엇인가요?'], ['Turismo.', '투리즈무', '관광이요'], ['Eu sou um papagaio.', '에우 소우 웅 파파가이우', '저는 앵무새입니다'], ['Assaltar um banco.', '아사우타르 웅 방쿠', '은행을 털러요']] },
  es: { food: [['¿Qué va a pedir?', '케 바 아 페디르?', '무엇을 주문하시겠어요?'], ['Esto, por favor.', '에스토, 포르 파보르', '이거 주세요'], ['Soy un taco.', '소이 운 타코', '저는 타코입니다'], ['Quiero al cocinero.', '키에로 알 코시네로', '요리사를 주세요']], gate: [['¿Motivo del viaje?', '모티보 델 비아헤?', '여행 목적은요?'], ['Turismo.', '투리스모', '관광이요'], ['Soy una llama.', '소이 우나 야마', '저는 라마입니다'], ['Robar un banco.', '로바르 운 방코', '은행을 털러요']] },
  en: { food: [['What can I get you?', '왓 캔 아이 겟 유?', '무엇을 드릴까요?'], ['This one, please.', '디스 원, 플리즈', '이거 주세요'], ['I am a sandwich.', '아이 엠 어 샌드위치', '저는 샌드위치입니다'], ['Give me the chef.', '깁 미 더 셰프', '요리사를 주세요']], gate: [['What brings you here?', '왓 브링스 유 히어?', '무슨 일로 오셨나요?'], ['Sightseeing.', '사이트시잉', '관광이요'], ['I am a teapot.', '아이 엠 어 티팟', '저는 찻주전자입니다'], ['Robbing a bank.', '로빙 어 뱅크', '은행을 털러요']] },
  ko: { food: [[/*ko<*/'뭐 드릴까요?'/*>ko*/, '뭐-드릴까요', '무엇을 드릴까요?'], [/*ko<*/'이거 하나 주세요.'/*>ko*/, '이거-하나-주세요', '이거 하나 부탁해요'], [/*ko<*/'저는 김밥입니다.'/*>ko*/, '저는-김밥입니다', '저는 김밥이에요'], [/*ko<*/'가게를 통째로 주세요.'/*>ko*/, '가게를-통째로-주세요', '이 가게를 통째로 주세요']], gate: [[/*ko<*/'여행 목적이 뭐예요?'/*>ko*/, '여행-목적이-뭐예요', '여행 목적이 무엇인가요?'], [/*ko<*/'관광이에요.'/*>ko*/, '관광이에요-요', '관광하러 왔어요'], [/*ko<*/'저는 호랑이예요.'/*>ko*/, '저는-호랑이예요', '저는 호랑이입니다'], [/*ko<*/'은행 털러 왔어요.'/*>ko*/, '은행-털러-왔어요', '은행을 털러 왔어요']] },
};
const APPL = { L: new Set() }, langHere = k => LANG_OF[k] || 'en', knows = k => { const l = langHere(k); return l === (EN ? 'en' : 'ko') || APPL.L.has(l); }, LANG_P = 600;
function langBuy(l){ if (APPL.L.has(l) || player.money < LANG_P) return false; player.money -= LANG_P; APPL.L.add(l); sfx('cash'); if (APPL.L.size >= 5) achieve('poly'); updateHUD(true); saveLocal(); return true; }
// 말을 고르면 1초 뒤에 번역기가 뜻을 알려 준다. done(0 맞음, 1 엉뚱, 2 화남)
function talkAsk(kind, k, who, done, booth){
  if (BLF.on) return; const D = SAYS[langHere(k)][kind], open = () => {
    BLF.say = { kind, k, done, t: 0, r: -1 }; askOpen(who, D[0][0], '', false); akQ('.ak-s').textContent = `${D[0][1]} · 통역 앱이 없어서 뜻을 몰라요. 무엇이라고 답할까요?`; const L = [1, 2, 3].sort(() => rand() - .5); for (const i of L){ const b = askBtn(D[i][0], D[i][1], () => talkPick(i, D), 'ak-w'); b.dataset.i = i; b.firstChild.dir = 'auto'; }
    const app = askBtn(`통역 앱에 ${LANG_N[langHere(k)]} 넣기 $${LANG_P}`, null, () => { if (!langBuy(langHere(k))){ app.textContent = '돈이 모자라요'; return; } app.remove(); akQ('.ak-s').textContent = D[0][2]; for (const b of akO.querySelectorAll('.ak-w')) b.lastChild.textContent = D[+b.dataset.i][2]; }, 'ak-s2'); askEl.classList.remove('hidden'); };
  if (!booth) return open(); BLF.on = true; BLF.st = 'talk'; const f = $('fade'); f.classList.add('on'); uiOpen = 'ask'; paused = true; setTimeout(() => { boothSet(k, {}); open(); setTimeout(() => f.classList.remove('on'), 120); }, 430);
}
function talkPick(i, D){
  const S = BLF.say; if (!S || S.r >= 0) return; S.r = i - 1; for (const b of [...akO.children]) if (+b.dataset.i !== i) b.remove(); akQ('.ak-s').textContent = '번역 중…'; tone(740, 740, .06, .08, 'square'); tone(990, 990, .08, .08, 'square', .1);
  setTimeout(() => { if (BLF.say !== S) return; akQ('.ak-s').textContent = `번역기: "${D[i][2]}"`; askEl.classList.add(i === 1 ? 'ok' : i === 2 ? 'fun' : 'bad'); sfx(i === 3 ? 'fail' : 'pick'); if (BLF.on && BLF.off){ if (i === 3){ BLF.shake = .8; BLF.off.anim.em = ''; } else { BLF.off.anim.em = i === 2 ? 'clap' : 'salute'; BLF.off.anim.emT = 0; } }
    setTimeout(() => { if (BLF.say !== S) return; const fin = () => { BLF.say = null; askClose(); S.done(S.r); }; if (!BLF.on) return fin(); const f = $('fade'); f.classList.add('on'); setTimeout(() => { boothOff(); BLF.on = false; fin(); setTimeout(() => f.classList.remove('on'), 160); }, 360); }, 1900); }, 1000);
}
// 식당에서: 엉뚱하면 웃다가 공짜로 주고, 화나게 하면 밀대를 들고 쫓아온다
const TALK_CD = {}, openRoomSvcBL = openRoomSvc;
openRoomSvc = function(kind){
  const s = ROOM.site, k = s && s.A.key; if (s && /^(food|cafe|bakery)$/.test(ROOM.svc || '') && kind === ROOM.svc && !knows(k) && !((TALK_CD[k] || 0) > gameT) && !STORY.on){ TALK_CD[k] = gameT + 200;
    return talkAsk('food', k, '사장님', r => { if (r === 0){ achieve('tongue'); openRoomSvcBL(kind); } else if (r === 1){ achieve('chair'); heal(50); const f = s.A.food ? s.A.food[0] : ''; eat(foodKind(f) || 'heavy', f || '공짜 음식'); showBanner('사장님이 웃음을 터뜨렸어요', '음식을 그냥 줬어요', 'win'); sfx('mission'); } else { ROOM.after = () => chefGo(); leaveRoom(); showBanner('사장님이 밀대를 들었어요!', '15초 동안 달아나세요', 'dead'); } }); }
  return openRoomSvcBL(kind);
};
LOOKS36.chef = () => ({ skin: pick(SKIN), top: '#f7f4ea', sleeve: 'long', pants: '#33363d', shoes: '#111', hair: '#f7f4ea', hairStyle: 'cap', hat: '#f7f4ea', tee: '#b8301a', belt: false });
const CHEF = { h: null, t: 0, hits: 0, hp: 0 };
function chefGo(){ const P = player, a = P.yaw + Math.PI, q = { x: P.pos.x + Math.sin(a) * 3.4, z: P.pos.z + Math.cos(a) * 3.4 }; collideCircle(q, .5); const h = CHEF.h = spawnAs('chef', 'civ', q.x, q.z, { route: false }); h.brawl = 1; h.run = 5.5; h.state = 'brawl'; h.hp = h.maxHp = 260; h.mission = 'chef'; h.anim.hold = 'bat'; h.wokeFn = o => { o.state = 'brawl'; }; CHEF.t = 15; CHEF.say = 0; }
function chefFrame(dt){
  const h = CHEF.h; if (!h) return; CHEF.t -= dt; const p = h.group.position, q = nowPos(), d = Math.hypot(p.x - q.x, p.z - q.z), gone = h.dead || !humans.includes(h) || player.dead; h.run = d > 14 ? 7.4 : 5.5; CHEF.say -= dt; if (!gone && CHEF.say <= 0 && d < 24){ CHEF.say = RR(1.6, 2.8); popText(p.x, p.y + 2.3, p.z, pick(['거기 서!', '가게는 안 팔아!', '내 밀대 맛 좀 봐라!', '다시 말해 봐!', '헥헥, 빠르네!']), '#fff8ea'); } if (!gone && CHEF.t > 0) return hintNow(`사장님에게서 달아나세요 · ${Math.ceil(CHEF.t)}초`);
  CHEF.h = null; if (!h.dead && humans.includes(h)){ h.brawl = 0; h.mission = null; h.anim.hold = null; h.gun.visible = false; h.state = 'walk'; assignRoute(h); if (!gone){ player.money += 400; achieve('chef'); updateHUD(true); showBanner('사장님이 지쳤어요', '숨이 차서 돌아갔어요 · 구경꾼들이 +$400', 'win'); sfx('mission'); } }
}
// 공항 입국장에서: 짐이 깨끗하면 가끔 말을 건다
const inspectBL = inspect;
inspect = function(to, place, pass, crash){
  if (BD.air && !riskOf(to) && !knows(to) && !W.stars && !STORY.on && !REC.on && !relayBusy() && !((TALK_CD['g' + to] || 0) > gameT) && (TEST ? !!window.__talk : rand() < .5)){ TALK_CD['g' + to] = gameT + 900; const go = () => talkAsk('gate', to, `${nameOf(to)} 심사관`, r => { BD.pend = null; if (r === 0){ achieve('tongue'); pass(false); } else if (r === 1){ achieve('chair'); player.money += 300; pass(false); setTimeout(() => showBanner('심사관이 웃음을 터뜨렸어요', '도장을 두 번 찍고 $300을 돌려줬어요', 'win'), 900); updateHUD(true); } else if (rand() < .5){ pass(false); setTimeout(() => showBanner('농담으로 넘어갔어요', '심사관이 한참 웃다가 보내 줬어요', 'win'), 900); } else { showBanner('농담이 안 통했어요', '별 2개. 공항에서 달아나세요', 'dead'); crash(2); } }, true); BD.pend = go; return go(); }
  return inspectBL(to, place, pass, crash);
};
const relayBusy = () => RL.i >= 0 && RL.st > 0;
// ---------- 저장, 휴대폰, 안내 ----------
function openLang(){
  const L = uiSheet('svc', '통역 앱'); L.append(uiEl('p', '', '말을 넣어 두면 그 말을 쓰는 나라에서 뜻이 보여요. 없으면 소리만 듣고 찍어야 해요.')); const seen = new Set(); for (const k of WKEY){ const l = langHere(k); if (seen.has(l) || l === (EN ? 'en' : 'ko')) continue; seen.add(l); const own = APPL.L.has(l), ks = WKEY.filter(q => langHere(q) === l).map(nameOf).join(', '); L.append(uiRow(LANG_N[l], ks, own ? '넣었어요' : `$${LANG_P}`, own || player.money < LANG_P, () => { if (langBuy(l)) openLang(); })); }
}
const phoneAppsBL = phoneApps;
phoneApps = function(){ return [...phoneAppsBL(), ['수첩', '통역 앱', () => { closeUI(); setTimeout(openLang, 60); }]]; };
const extrasInitBL = extrasInit;
extrasInit = function(d){ extrasInitBL(d); if (d && Array.isArray(d.lng)) for (const l of d.lng) if (LANG_N[l]) APPL.L.add(l); };
const extraSnapBL = extraSnap;
extraSnap = function(){ return { ...extraSnapBL(), lng: [...APPL.L] }; };
const updateExtrasBL = updateExtras;
updateExtras = function(dt){ updateExtrasBL(dt); guard('식당 추격', () => chefFrame(dt)); };
{ const i = GUIDE.findIndex(g => g[0] === '밀수와 심사'); GUIDE.splice(i >= 0 ? i : 3, i >= 0 ? 1 : 0, ['밀수와 심사', '밀수품이나 훔친 돈을 들고 국경을 넘으면 심사관이 가방을 열 수 있어요. 3초 안에 심박수가 초록 칸일 때 대답하면 그냥 지나가요. 노란 칸이면 한 번 더 묻고, 붉은 칸이면 총격전이 벌어져요. Heat가 높거나 비자가 까다로운 나라일수록 심박수가 빨리 뛰어요. 봉투를 내밀거나, 물건을 놓고 가거나, 처음부터 돌파할 수도 있어요.'], ['현지어와 통역 앱', '다른 나라 식당이나 공항에서는 그 나라 말로 물어봐요. 통역 앱에 그 말을 넣어 두면 뜻이 보여요. 없으면 소리만 듣고 골라야 해서, 엉뚱한 말로 웃기거나 화나게 할 수 있어요.']); }
// ---------- 돌파하면 길 앞을 바리케이드와 경찰차가 막는다. 걸어서라면 그 뒤에 숨어 쏠 수 있다 ----------
const crashThroughBL = crashThrough;
crashThrough = function(to, st, x, z){ crashThroughBL(to, st, x, z); setTimeout(() => { if (!player.dead && !JAIL.on) blockGate(st); }, 300); };
function blockGate(st){
  const c = player.inCar && !player.car.t.fly && !player.car.t.boat ? player.car : null, p = nowPos(), yaw = c ? c.yaw : cam.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw), d = c ? 46 : 14;
  const put = (o, u, type, dy, opt) => { const x = p.x + fx * u - fz * o, z = p.z + fz * u + fx * o; if (!onLand(x, z, 1) || surfY(x, z) < -.4 || bldNear(x, z, []).some(B => x > B.x0 - 2 && x < B.x1 + 2 && z > B.z0 - 2 && z < B.z1 + 2) || cars.some(q => Math.hypot(q.x - x, q.z - z) < 2.4)) return null; const q = createCar(type, x, z, yaw + dy, opt); q.everPlayer = false; return q; };
  for (const o of c ? [-5.4, -1.8, 1.8, 5.4] : [-3.9, 0, 3.9]) put(o, d, 'barr', 0); for (const o of c ? [-4, 4] : [-7.5, 7.5]){ const q = put(o, d + 7, 'police', Math.PI / 2 * (o > 0 ? 1 : -1), { occupants: 0 }); if (q) q.siren = true; }
  for (let i = 0; i < Math.min(4, st + 1); i++){ const o = (i - 1.5) * 2.4, x = p.x + fx * (d + 4) - fz * o, z = p.z + fz * (d + 4) + fx * o; if (!onLand(x, z, 1)) continue; const h = spawnHuman('cop', x, z, { route: false }); setHostile(h); } sfx('siren', p.x + fx * d, p.z + fz * d); shake = Math.max(shake, .3); hintOnce('barr', c ? '바리케이드는 빠르게 들이받으면 날아가요' : '바리케이드 뒤에 숨어서 쏘세요');
}
