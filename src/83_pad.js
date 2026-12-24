// =================== 내 손에 맞추기: 단추를 끌어 옮기고, 크기와 투명도, 왼손잡이 배치, 기울여 조준 ===================
const PADB = ['bFire', 'bAim', 'bJump', 'bCar', 'bReload', 'bSwap', 'bBrake', 'bGren', 'bAct'], PAD = { ed: null, sel: '', car: false, drag: null };
const padNew = () => ({ lh: 0, op: 1, sz: 1, L: {}, P: {} }), padKey = () => innerWidth >= innerHeight ? 'L' : 'P', padId = id => id === 'bGren' && $(id).classList.contains('veh') ? 'bGrenV' : id;
function padGet(){ const p = SET.pad; if (!p || typeof p !== 'object' || !p.L || !p.P) SET.pad = padNew(); return SET.pad; }
// 저장된 만큼 옮긴다. 화면 크기의 비율로 적어 두어 다른 휴대폰에서도 비슷한 자리에 온다
function padApply(){
  const P = padGet(), m = P[padKey()], T = $('tb'); document.body.classList.toggle('lefty', !!P.lh); T.style.opacity = P.op < 1 ? P.op : ''; $('joy').style.filter = P.op < 1 ? `opacity(${P.op})` : '';
  for (const id of PADB){ const q = m[padId(id)] || [0, 0, 1], s = clamp((+q[2] || 1) * P.sz, .5, 2), dx = clamp(+q[0] || 0, -1, 1) * innerWidth, dy = clamp(+q[1] || 0, -1, 1) * innerHeight; $(id).style.transform = dx || dy || s !== 1 || P.lh ? `translate(${(P.lh ? -dx : dx).toFixed(1)}px,${dy.toFixed(1)}px) scale(${s.toFixed(3)})${P.lh ? ' scaleX(-1)' : ''}` : ''; }
}
addEventListener('resize', () => { if (IS_TOUCH) padApply(); });
const applySettingsPD = applySettings;
applySettings = function(save){ applySettingsPD(save); if (IS_TOUCH) padApply(); if ($('bPad')) setOpt('bTilt', '기울여 조준: ' + ['끔', '조준할 때', '항상'][SET.tilt | 0]); };
if (IS_TOUCH){ const O = $('bAuto').parentNode; for (const [id, n] of [['bTilt', '기울여 조준: 끔'], ['bPad', '단추 배치 바꾸기']]){ const b = uiEl('button', '', n); b.id = id; O.prepend(b); } $('bPad').addEventListener('click', padEdit); $('bTilt').addEventListener('click', () => { SET.tilt = ((SET.tilt | 0) + 1) % 3; applySettings(true); tiltAsk(); }); }
// ---------- 배치 바꾸기 화면 ----------
function padShow(){
  const c = PAD.car; $('bBrake').classList.toggle('hidden', !c); $('bGren').classList.toggle('veh', c); $('bGren').classList.remove('hidden'); $('bCar').classList.remove('hidden'); $('bAim').classList.remove('hidden', 'act'); $('bAct').classList.remove('hidden'); $('bAct').textContent = c ? '차 매달기' : '동작';
  tbSet(tb.jump, c ? '니트로' : '점프'); tbSet(tb.aim, c ? '경적' : '조준'); tbSet(tb.reload, c ? '라디오' : '장전'); tbSet(tb.swap, c ? '시점' : '무기'); tbSet(tb.car, c ? '하차' : '탑승'); tbSet(tb.gren, c ? '기름통' : '수류탄'); for (const k in tb) if (k !== 'act' && tb[k]._want !== tb[k]._l) tbPaint(tb[k], tb[k]._want); padApply(); padMark();
}
function padMark(){
  const R = PADB.map(id => [id, $(id), $(id).getBoundingClientRect()]).filter(q => !q[1].classList.contains('hidden') && q[2].width > 0); let hit = false;
  for (const [id, el, r] of R){ const bad = R.some(([k, , o]) => k !== id && Math.hypot(r.x + r.width / 2 - o.x - o.width / 2, r.y + r.height / 2 - o.y - o.height / 2) < (r.width + o.width) * .42); el.classList.toggle('sel', id === PAD.sel); el.classList.toggle('bad', bad); hit = hit || bad; }
  const E = PAD.ed; if (!E) return; E.tip.textContent = hit ? '빨간 단추끼리 겹쳤어요. 조금 떼어 놓으세요' : PAD.sel ? '끌어서 옮기고, 아래에서 크기를 바꿔요' : '바꿀 단추를 끌어 옮기세요'; E.tip.classList.toggle('red', hit); const P = padGet(); E.lh.textContent = P.lh ? '왼손잡이' : '오른손잡이'; E.op.textContent = `진하기 ${Math.round(P.op * 100)}%`; E.w.classList.toggle('on', !PAD.car); E.d.classList.toggle('on', PAD.car); E.s.textContent = `${Math.round((PAD.sel ? (P[padKey()][padId(PAD.sel)] || [0, 0, 1])[2] : P.sz) * 100)}%`;
}
function padEdit(){
  if (PAD.ed) return; const was = JSON.stringify(padGet()), P = SET.pad, B = document.body, L = uiEl('div'), C = uiEl('div', 'pe-c'), E = PAD.ed = { L }; L.id = 'padEd'; PAD.sel = ''; PAD.car = !!player.inCar;
  const btn = (cls, t, f) => { const b = uiEl('button', cls, t); b.addEventListener('click', e => { e.stopPropagation(); f(b); }); return b; }, row = (...a) => { const d = uiEl('div', 'pe-r'); d.append(...a); return d; };
  E.tip = uiEl('p', 'pe-t'); E.w = btn('pe-m', '걸을 때', () => { PAD.car = false; PAD.sel = ''; padShow(); }); E.d = btn('pe-m', '운전할 때', () => { PAD.car = true; PAD.sel = ''; padShow(); }); E.s = uiEl('b', 'pe-s');
  const size = k => { if (PAD.sel){ const m = P[padKey()], id = padId(PAD.sel), q = m[id] || (m[id] = [0, 0, 1]); q[2] = clamp(Math.round((q[2] + k) * 20) / 20, .6, 1.7); } else P.sz = clamp(Math.round((P.sz + k) * 20) / 20, .7, 1.3); padApply(); padMark(); };
  E.lh = btn('', '', () => { P.lh = 1 - P.lh; padApply(); padMark(); }); E.op = btn('', '', () => { P.op = P.op <= .41 ? 1 : Math.round((P.op - .2) * 10) / 10; padApply(); padMark(); });
  const end = keep => { if (!keep) SET.pad = JSON.parse(was); PAD.ed = null; L.remove(); B.classList.remove('padding'); for (const id of PADB) $(id).classList.remove('sel', 'bad'); $('bAct').classList.add('hidden'); applySettings(true); updateHUD(true); padApply(); $('pause').classList.remove('hidden'); if (keep) notify('단추 배치를 저장했어요', 2.8); };
  C.append(E.tip, row(E.w, E.d), row(btn('', '조금 작게', () => size(-.05)), E.s, btn('', '조금 크게', () => size(.05))), row(E.lh, E.op), row(btn('', '처음대로', () => { const k = padKey(); P[k] = {}; P.sz = 1; P.op = 1; P.lh = 0; PAD.sel = ''; padApply(); padMark(); }), btn('', '취소', () => end(false)), btn('go', '저장하기', () => end(true)))); L.append(C); B.append(L); B.classList.add('padding'); $('pause').classList.add('hidden');
  L.addEventListener('touchstart', e => { if (C.contains(e.target)) return; e.preventDefault(); const t = e.changedTouches[0]; let b = null, bd = 1e9; for (const id of PADB){ const el = $(id); if (el.classList.contains('hidden')) continue; const r = el.getBoundingClientRect(), d = Math.hypot(t.clientX - r.x - r.width / 2, t.clientY - r.y - r.height / 2) - r.width / 2; if (d < bd){ bd = d; b = id; } } if (bd > 26){ PAD.sel = ''; PAD.drag = null; return padMark(); } const id = padId(b), m = P[padKey()], q = m[id] || (m[id] = [0, 0, 1]); PAD.sel = b; PAD.drag = { t: t.identifier, x: t.clientX, y: t.clientY, q, x0: q[0], y0: q[1], el: $(b) }; padMark(); }, { passive: false });
  L.addEventListener('touchmove', e => { const D = PAD.drag; if (!D) return; for (const t of e.changedTouches){ if (t.identifier !== D.t) continue; e.preventDefault(); D.q[0] = clamp(D.x0 + (t.clientX - D.x) / innerWidth, -1, 1); D.q[1] = clamp(D.y0 + (t.clientY - D.y) / innerHeight, -1, 1); padApply(); const r = D.el.getBoundingClientRect(), ox = Math.max(4 - r.left, 0) + Math.min(innerWidth - 4 - r.right, 0), oy = Math.max(4 - r.top, 0) + Math.min(innerHeight - 4 - r.bottom, 0); if (ox || oy){ D.q[0] += ox / innerWidth; D.q[1] += oy / innerHeight; padApply(); } padMark(); } }, { passive: false });
  for (const k of ['touchend', 'touchcancel']) L.addEventListener(k, () => { PAD.drag = null; }); padShow();
}
// ---------- 기울여 조준: 휴대폰을 기울인 만큼 시점을 조금씩 옮긴다 ----------
const TILT = { on: false, seen: 0, wait: 0 };
function tiltMove(e){ const r = e.rotationRate; if (!r || (r.alpha === null && r.beta === null)) return; TILT.seen = performance.now(); const k = SET.tilt | 0; if (!k || paused || !player || player.dead || player.inCar || uiOpen || (k === 1 && !isAiming())) return;
  const dt = Math.min(.05, (e.interval || 16) / 1000), a = ((screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0) * Math.PI / 180, bx = r.beta || 0, gy = r.gamma || 0, D = Math.PI / 180 * dt * .85 * SENS; const x = bx * Math.cos(a) + gy * Math.sin(a), y = gy * Math.cos(a) - bx * Math.sin(a), rest = v => Math.abs(v) < 1.2 ? 0 : v; cam.yaw += rest(y) * D * (cam.scope ? .5 : 1); cam.pitch = clamp(cam.pitch + rest(x) * D * (cam.scope ? .5 : 1), -1.05, .75); }
function tiltOn(){ if (TILT.on) return; TILT.on = true; addEventListener('devicemotion', tiltMove); }
// 켜는 순간에만 허락을 묻는다. 잠깐 기다려도 값이 안 오면 이 화면에서는 쓸 수 없다고 알린다
function tiltAsk(){ if (!SET.tilt) return; const go = () => { tiltOn(); const t = ++TILT.wait; TILT.seen = 0; setTimeout(() => { if (t === TILT.wait && SET.tilt && !TILT.seen){ SET.tilt = 0; applySettings(true); notify('이 화면에서는 기울임을 읽을 수 없어요', 2.8); } }, 1500); }, D = window.DeviceMotionEvent; if (!D) return go(); if (typeof D.requestPermission === 'function') D.requestPermission().then(r => { if (r === 'granted') go(); else { SET.tilt = 0; applySettings(true); notify('기울임 사용을 허락해야 쓸 수 있어요', 2.8); } }).catch(() => { SET.tilt = 0; applySettings(true); }); else go(); }
if (IS_TOUCH && SET.tilt) tiltOn();
if (IS_TOUCH) padApply();
if (IS_TOUCH) GUIDE.splice(1, 0, ['휴대폰 조작', '조준선이 적에게 닿으면 저절로 쏴요. 일시정지에서 단추의 자리와 크기를 바꾸고, 왼손잡이용으로 뒤집고, 휴대폰을 기울여 조준할 수 있어요.']);
