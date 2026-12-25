// =================== HUD ===================
let frameNo = 0, dmgFlash = 0, gameT = 0;
const hud = { stars: $('stars'), money: $('money'), wname: $('wname'), ammo: $('ammo'), hp: $('hp').firstElementChild, ar: $('ar').firstElementChild,
  obj: $('obj'), feed: $('feed'), hint: $('hint'), speedo: $('speedo'), vig: $('vig'), center: $('center'), hitm: $('hitm'), cross: $('cross') };
hud.stars.innerHTML = Array.from({ length: 5 }, () => '<svg class="off" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5-4.9-4.6 6.6-.8z"/></svg>').join('');
const starEls = [...hud.stars.children];
function notify(msg, dur = 3){
  const d = document.createElement('div'); d.textContent = msg; hud.feed.prepend(d);
  while (hud.feed.children.length > 4) hud.feed.lastChild.remove();
  setTimeout(() => d.remove(), dur * 1000);
}
// 창에 쓰는 도구: 요소 하나, 차림표 한 줄, 종이 창 열기
function uiEl(tag, cls, text){ const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function uiRow(name, desc, right, off, act, extra){
  const b = uiEl('button'), l = uiEl('div'); l.append(uiEl('b', '', name)); if (desc) l.append(uiEl('span', '', desc)); if (extra) l.append(extra);
  b.append(l); if (right) b.append(uiEl('em', '', right)); b.disabled = !!off; if (act) b.addEventListener('click', act); return b;
}
const uiMoney = () => `가진 돈 $${player.money.toLocaleString()}`;
function uiSheet(kind, title, wide){
  uiOpen = kind; paused = true; inp.fire = inp.aim = false; for (const k in keys) keys[k] = false; if (document.pointerLockElement) document.exitPointerLock?.();
  $('shop').classList.remove('hidden'); $('shop').scrollTop = 0; $('shop').firstElementChild.className = 'rp' + (wide ? ' wide' : ''); $('shopTitle').textContent = title; $('shopMoney').textContent = uiMoney();
  const L = $('shopList'); L.className = 'ls' + (wide ? ' cols' : ''); L.innerHTML = ''; return L;
}
// 설정 한 줄: '교통량: 보통' → 이름은 왼쪽, 값은 오른쪽
function setOpt(id, text){ const [a, b] = text.split(': '); $(id).replaceChildren(uiEl('span', '', a), uiEl('b', '', b || '')); }
// 지도와 거리 계산에 쓰는 내 위치. 건물 안에 있으면 그 건물 문 앞으로 본다
function herePos(){ return ROOM.cur && ROOM.back ? ROOM.back : player.inCar ? player.car : player.pos; }
let hitT = 0;
function hitMarker(kill, head){ const e = hud.hitm; e.setAttribute('class', ''); void e.getBoundingClientRect(); e.setAttribute('class', 'on' + (kill ? ' kill' : head ? ' head' : '')); clearTimeout(hitT); hitT = setTimeout(() => e.setAttribute('class', ''), kill ? 240 : 120); }
let centerT = 0;
function showCenter(big, sub, cls, dur){
  hud.center.className = cls || ''; hud.center.innerHTML = '';
  const b = document.createElement('div'); b.className = 'big disp'; b.textContent = big;
  const s = document.createElement('div'); s.className = 'sub'; s.textContent = sub || '';
  hud.center.append(b, s); clearTimeout(centerT); centerT = setTimeout(() => { hud.center.innerHTML = ''; }, dur * 1000);
}
let hudT = 0, lastHud = '';
// 지금 벌어지는 일의 안내는 화면 글보다 먼저 보인다 (깜빡이지 않게 몇 프레임 붙잡아 둔다)
const HOVER = { t: '', f: -9, st: '', sf: -9 };
function hintNow(html){ HOVER.t = html; HOVER.f = frameNo; if (hud.hint.innerHTML !== html) hud.hint.innerHTML = html; }
// 문이나 차처럼 누를 수 있는 것이 없을 때만 보이는 안내
function hintSoft(html){ HOVER.st = html; HOVER.sf = frameNo; }
function updateHUD(force){
  hudT -= 1; if (!force && hudT > 0) return; hudT = 6;
  if (!player) return;
  const P = player, w = curW(), s = P.weapons[P.cur];
  starEls.forEach((e, i) => e.setAttribute('class', i < W.stars ? 'on' : 'off'));
  hud.stars.classList.toggle('blink', W.blink);
  hud.money.textContent = '$' + P.money.toLocaleString();
  hud.wname.textContent = w ? w.name : '맨손';
  const ammoTxt = (w && w.melee ? '—' : P.reloadT > 0 ? '장전' : `${s.clip} <small>/ ${s.ammo}</small>`) + ` <small>· ${gadHud()}</small>`;
  if (ammoTxt !== lastHud){ hud.ammo.innerHTML = ammoTxt; lastHud = ammoTxt; }
  hud.hp.style.width = Math.max(0, P.hp) + '%'; hud.hp.style.background = P.hp < 25 ? '#ff5050' : '';
  hud.ar.style.width = P.armor + '%';
  hud.obj.innerHTML = objText;
  const wl = WORDER.filter(k => P.weapons[k]).join(',') + '|' + P.cur;
  if (wl !== hud.wlKey){ hud.wlKey = wl; const box = $('wlist'); box.innerHTML = '';
    for (const k of WORDER) if (P.weapons[k]){ const b = document.createElement('button'); b.textContent = WEAPONS[k].name; if (k === P.cur) b.className = 'on';
      b.addEventListener('click', e => { e.stopPropagation(); if (!P.inCar) swapWeapon(k); }); b.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); if (!P.inCar) swapWeapon(k); }, { passive: false }); box.append(b); } }
  $('clock').textContent = clockText();
  if (P.inCar){ $('nbar').firstChild.style.width = P.nitro * 100 + '%'; $('cbar').firstChild.style.width = Math.max(0, P.car.hp / P.car.maxHp * 100) + '%'; }
  let hint = '';
  if (!P.inCar && !P.dead){ const shop = nearShop() || nearClothes(), c = shop ? null : nearCar(); if (shop) hint = (IS_TOUCH ? '' : '<kbd>F</kbd> ') + (nearShop() ? '총포상 들어가기' : '옷가게 들어가기'); else if (nearInter()){ const it = nearInter(); hint = (IS_TOUCH ? '' : '<kbd>F</kbd> ') + (typeof it.label === 'function' ? it.label() : it.label); } else if (c) hint = (IS_TOUCH ? '' : '<kbd>F</kbd> ') + (c.remote && c.peer ? palHint(c) : `${c.t.name} ${c.ai || c.occupants ? '빼앗기' : '타기'}`); tb.car.classList.toggle('lit', !!c || shop); if (IS_TOUCH) tbSet(tb.car, shop ? '상점' : '탑승'); }
  const tap = IS_TOUCH && !!hint; if (frameNo - HOVER.f < 3) hint = HOVER.t; else if (!hint && frameNo - HOVER.sf < 3) hint = HOVER.st; hud.hint.classList.toggle('tap', tap); if (hint !== hud.hint.innerHTML) hud.hint.innerHTML = hint;
  hud.speedo.classList.toggle('hidden', !P.inCar);
  if (P.inCar) hud.speedo.firstChild.nodeValue = Math.round(Math.abs(P.car.vF) * 3.6);
  hud.cross.style.display = (P.inCar || P.dead) ? 'none' : '';
  if (IS_TOUCH){ if (P.inCar) tbSet(tb.car, '하차'); tb.brake.classList.toggle('hidden', !P.inCar); tb.gren.classList.toggle('hidden', P.inCar);
    tbSet(tb.jump, P.inCar ? '니트로' : '점프'); tbSet(tb.aim, P.inCar ? (P.car.police || P.car.type === 'ambul' ? '사이렌' : '경적') : '조준'); tbSet(tb.reload, P.inCar ? '라디오' : '장전'); tbSet(tb.swap, P.inCar ? '시점' : '무기'); tbSet(tb.brake, '제동');
    tb.aim.classList.toggle('act', !P.inCar && inp.aimToggle); tb.aim.classList.toggle('hidden', !!(P.inCar && P.car.t.animal)); }
}
let gadHud = () => `수류탄 ${player.grenades}`;   // 지금 고른 던지는 장비 (73_combat.js)
// 터치 단추 이름: 그림은 62_light.js가 그린다
function tbSet(b, l){ b._want = l; }
function nearCar(){
  for (const c of cars){ if (c.dead || Math.abs(c.y - player.pos.y) > c.t.h2 + 1) continue; const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), dx = player.pos.x - c.x, dz = player.pos.z - c.z;
    if (Math.abs(dx * -fz + dz * fx) < c.t.W / 2 + 1.6 && Math.abs(dx * fx + dz * fz) < c.t.L / 2 + .9) return c; }
  return null;
}

// ---------- 지도 색과 기호 (종이 지도) ----------
const MAP_C = { sea: '#9dbdb8', land: '#d5d6b0', road: '#fffaf0', line: '#cdbf9f', beach: '#f0dfb0', sand: '#e6cf98', park: '#a9c08a', sub: '#c5cda0', city: '#e4d8bb', port: '#cfc3a6', gang: '#d6bda6', hosp: '#a5cbb8', garage: '#dcc48e', tower: '#cbb88f' };
const mapMix = h => { const c = new THREE.Color(h), p = new THREE.Color('#efe4c8'); return '#' + c.lerp(p, .5).getHexString(); };
const MAP_ICON = { '추': ['#b8301a', '추천 거리'], '◆': ['#b8301a', '내 목적지'], '!': ['#b8301a', '지금 할 일'], '★': ['#8a6414', '명소'], '+': ['#1e6b57', '병원'], '편': ['#1e6b57', '편의점'], '휴': ['#1e6b57', '휴게소'], $: ['#8a6414', '은행, 정비소'], '총': ['#6b4a2a', '총포상'], '옷': ['#6b4a2a', '옷가게'],
  '경': ['#2d4a6b', '경찰서'], '관': ['#2d4a6b', '기관'], '국': ['#2d4a6b', '국경'], '대': ['#2d4a6b', '대통령 관저'], '공': ['#1c1a17', '공항'], '항': ['#1c1a17', '부두'], H: ['#1c1a17', '헬기장'], '뛰': ['#8a6414', '점프대'], '기': ['#1c1a17', '내 기지'], '탱': ['#1c1a17', '탱크'], '전': ['#1c1a17', '전투기'], '함': ['#1c1a17', '전함'], '정': ['#1c1a17', '경비정'], '우': ['#1c1a17', '우주선'] };
const mapTone = (t, bg) => MAP_ICON[t] ? MAP_ICON[t][0] : /^#(e8a317|d93a2b)$/.test(bg) ? '#b8301a' : '#1c1a17';
// ---------- 미니맵 ----------
const radar = $('radar'), rctx = radar.getContext('2d');
let mapCv = null; const MX0 = WORLD.x0, MZ0 = WORLD.z0, MWW = WORLD.x1 - WORLD.x0, MWH = WORLD.z1 - WORLD.z0, MSC = .55;
function buildMapCanvas(){
  mapCv = document.createElement('canvas'); mapCv.width = Math.ceil(MWW * MSC); mapCv.height = Math.ceil(MWH * MSC); const g = mapCv.getContext('2d');
  g.fillStyle = '#244a5e'; g.fillRect(0, 0, mapCv.width, mapCv.height);
  g.setTransform(MSC, 0, 0, MSC, -MX0 * MSC, -MZ0 * MSC);
  g.fillStyle = '#5d7c48'; g.fillRect(ML.x0, ML.z0, ML.x1 - ML.x0, ML.z1 - ML.z0);
  g.fillStyle = '#9097a0'; g.fillRect(-EDGE - 8, -EDGE - 8, (EDGE + 8) * 2, (EDGE + 8) * 2); g.fillRect(GB.x0, GB.z0, GB.x1 - GB.x0, GB.z1 - GB.z0);
  g.fillStyle = '#e3cf9c'; g.fillRect(-EDGE - 8, EDGE, EDGE + 8 + BEACH_X1, BEACH_W + 6);
  g.fillStyle = '#c9b27f'; g.fillRect(-EDGE - 8, EDGE + BEACH_W + 6, EDGE + 8 + BEACH_X1, BEACH_D - BEACH_W - 6);
  g.lineJoin = g.lineCap = 'round'; g.beginPath(); HW.pts.forEach((p, i) => i ? g.lineTo(p.x, p.z) : g.moveTo(p.x, p.z));
  g.strokeStyle = '#e0c886'; g.lineWidth = 20; g.stroke(); g.strokeStyle = '#9097a0'; g.lineWidth = 15; g.stroke();
  for (const b of blocks){
    g.fillStyle = b.type === 'park' ? '#4f8a45' : b.type === 'gang' ? '#6b3f78' : b.type === 'hosp' ? '#3f8a6d' : b.type === 'garage' ? '#7a6540' : b.type === 'port' ? '#6a6458' : b.type === 'sub' ? '#6f9a5c' : b.type === 'tower' ? '#2f3d52' : '#4b525d';
    g.beginPath(); if (g.roundRect) g.roundRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0, 5); else g.rect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); g.fill();
    g.fillStyle = 'rgba(0,0,0,.25)'; for (const B of b.bld) g.fillRect(B.x0, B.z0, B.x1 - B.x0, B.z1 - B.z0);
  }
  g.fillStyle = 'rgba(0,0,0,.35)'; for (const B of XB) g.fillRect(B.x0, B.z0, B.x1 - B.x0, B.z1 - B.z0);
}
function drawRadar(){
  if (!mapCv || !player || frameNo % 2) return;
  const R = 110, RS = radar.width / 220, P = player, { x: px, z: pz } = herePos();
  const zoom = (P.inCar ? .75 + .25 / (1 + Math.abs(P.car.vF) * .05) : 1.25) * (radarBig ? .55 : 1) * (AR.on ? 1.6 : 1), th = cam.yaw - Math.PI;
  const cs = Math.cos(th), sn = Math.sin(th);
  const toR = (x, z) => { const dx = (x - px) * zoom, dz = (z - pz) * zoom; return [R + dx * cs - dz * sn, R + dx * sn + dz * cs]; };
  rctx.save(); rctx.setTransform(RS, 0, 0, RS, 0, 0); rctx.clearRect(0, 0, R * 2, R * 2);
  rctx.beginPath(); rctx.arc(R, R, R, 0, Math.PI * 2); rctx.clip();
  rctx.translate(R, R); rctx.rotate(th); rctx.scale(zoom, zoom); rctx.translate(-(px - MX0), -(pz - MZ0));
  rctx.drawImage(mapCv, 0, 0, MWW, MWH);
  if (radarCv) rctx.drawImage(radarCv, radarCv.x0 - MX0, radarCv.z0 - MZ0, radarCv.w, radarCv.w);
  rctx.setTransform(RS, 0, 0, RS, 0, 0);
  drawRadarExtras(rctx, toR, R);
  const dot = (x, z, c, r = 3.5, clampEdge = false) => { let [sx, sy] = toR(x, z); const dx = sx - R, dy = sy - R, dd = Math.hypot(dx, dy);
    if (dd > R - 8){ if (!clampEdge) return; sx = R + dx / dd * (R - 8); sy = R + dy / dd * (R - 8); }
    rctx.fillStyle = c; rctx.beginPath(); rctx.arc(sx, sy, r, 0, Math.PI * 2); rctx.fill(); rctx.lineWidth = 1.5; rctx.strokeStyle = '#000a'; rctx.stroke(); };
  const blink = Math.floor(gameT * 4) % 2;
  for (const p of pickups) if (p.active && p.type === 'weapon') dot(p.mesh.position.x, p.mesh.position.z, '#ff9a3c', 3);
  for (const c of cars){ if (c === P.car || c.dead) continue; if (c.police && (c.ai?.mode === 'chase' || c.siren)) dot(c.x, c.z, blink ? '#ff3030' : '#3060ff', 4.5); }
  for (const h of humans){ if (h.dead) continue; if (h.hostile) dot(h.group.position.x, h.group.position.z, h.kind === 'cop' ? (blink ? '#ff4040' : '#4070ff') : '#ff3b3b', 3); else if (h.kind === 'cop' && W.stars === 0) dot(h.group.position.x, h.group.position.z, '#7aa0ff', 2.5); }
  for (const hc of helis) if (!hc.dead) dot(hc.pos.x, hc.pos.z, blink ? '#ff3030' : '#ffffff', 5);
  netRadar(dot);
  const icon = (x, z, txt, bg) => { let [sx, sy] = toR(x, z); const dx = sx - R, dy = sy - R, dd = Math.hypot(dx, dy); if (dd > R - 12){ sx = R + dx / dd * (R - 12); sy = R + dy / dd * (R - 12); }
    rctx.fillStyle = mapTone(txt, bg); rctx.beginPath(); rctx.arc(sx, sy, 10, 0, Math.PI * 2); rctx.fill(); rctx.lineWidth = 1.5; rctx.strokeStyle = '#f5eedd'; rctx.stroke(); rctx.fillStyle = '#fff'; rctx.font = '900 11px "Noto Sans KR",sans-serif'; rctx.textAlign = 'center'; rctx.textBaseline = 'middle'; rctx.fillText(txt, sx, sy + .5); };
  if (!AR.on){ const H = nearestHosp(px, pz); icon(H.x, H.z, '+', '#1f9c63'); }
  if (AR.on){ /* 대전장에서는 도시 표시를 그리지 않는다 */ } else if (MS.active && MS.mx !== undefined) icon(MS.mx, MS.mz, '!');
  else if (STORY.on && STORY.tgt) storyRadarIcon(icon);
  else { const G = nearestGarage(px, pz); if (G) icon(G.x, G.z, '$'); }
  rctx.save(); rctx.translate(R, R); rctx.rotate(th + Math.PI / 2 - (P.inCar ? P.car.yaw : P.yaw) - Math.PI / 2 + Math.PI);
  rctx.fillStyle = '#1c1a17'; rctx.strokeStyle = '#fffaf0'; rctx.lineWidth = 3; rctx.beginPath(); rctx.moveTo(0, -11); rctx.lineTo(8, 8); rctx.lineTo(0, 4); rctx.lineTo(-8, 8); rctx.closePath(); rctx.stroke(); rctx.fill();
  rctx.restore();
  const [nx, ny] = toR(px, pz - 1000); const ndx = nx - R, ndy = ny - R, nd = Math.hypot(ndx, ndy);
  rctx.font = '900 13px "Noto Sans KR",sans-serif'; rctx.textAlign = 'center'; rctx.textBaseline = 'middle'; rctx.lineWidth = 3; rctx.strokeStyle = '#fffaf0'; rctx.strokeText('북', R + ndx / nd * (R - 12), R + ndy / nd * (R - 12)); rctx.fillStyle = '#1c1a17'; rctx.fillText('북', R + ndx / nd * (R - 12), R + ndy / nd * (R - 12));
  rctx.restore();
}

let radarBig = false;
function toggleRadar(e){ if (e){ e.preventDefault(); e.stopPropagation(); } radarBig = !radarBig; $('bl').classList.toggle('big', radarBig); radar.width = radar.height = radarBig ? 360 : 220; drawRadar(); }
radar.addEventListener('click', toggleRadar);
radar.addEventListener('touchstart', toggleRadar, { passive: false });
// ---------- 입력 ----------
let locked = false, lockFailed = false;
function tryLock(){
  if (IS_TOUCH || lockFailed) return;
  try { const r = canvas.requestPointerLock?.(); if (r && r.catch) r.catch(() => { lockFailed = true; }); } catch (e){ lockFailed = true; }
}
let lockAt = 0, lockN = 9;
document.addEventListener('pointerlockchange', () => { const was = locked; locked = document.pointerLockElement === canvas; if (locked && !was){ lockAt = performance.now(); lockN = 0; } if (was && !locked && started && !paused && !player.dead && !NET.typing && !JAIL.on && !JAIL.go && !document.body.classList.contains('nohud')) setPaused(true); });
document.addEventListener('pointerlockerror', () => { lockFailed = true; });
addEventListener('keydown', e => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  if (e.repeat){ if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); return; }
  keys[e.code] = true;
  if (!started) return;
  if (uiOpen && (e.code === 'Escape' || e.code === 'KeyM')){ closeUI(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP'){ setPaused(!paused); return; }
  if (paused) return;
  if (e.code === 'KeyF' || (e.code === 'Enter' && !NET.on)) inp.carPress = true;
  if (e.code === 'KeyR') inp.reloadPress = true;
  if (e.code === 'Space'){ inp.jump = true; e.preventDefault(); }
  if (e.code === 'KeyQ') inp.swapPress = -1; if (e.code === 'KeyE') inp.swapPress = 1;
  const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code); if (n >= 0) inp.swapPress = WORDER[n];
  if (e.code === 'KeyM') openUI('map');
  if (e.code === 'KeyG') inp.grenPress = true;
  if (e.code === 'KeyV') inp.camPress = true;
  if (e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; inp.fire = inp.aim = false; });
canvas.addEventListener('mousedown', e => {
  if (!started || paused || IS_TOUCH) return;
  if (!locked) tryLock();
  if (e.button === 0) inp.fire = true; if (e.button === 2) inp.aim = true; if (e.button === 1 && NET.on){ e.preventDefault(); talkSay(5); }
});
addEventListener('mouseup', e => { if (e.button === 0) inp.fire = false; if (e.button === 2) inp.aim = false; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => {
  if (!started || paused || IS_TOUCH) return;
  if (!locked && !lockFailed) return;
  if (lockN++ < 2 || performance.now() - lockAt < 180 || Math.abs(e.movementX) > 260 || Math.abs(e.movementY) > 260) return;   // 마우스를 잡는 순간 튀는 값은 버린다
  look(e.movementX || 0, e.movementY || 0, .0022);
});
document.documentElement.addEventListener('mouseenter', () => { lockN = 0; });   // 창 밖에 나갔다 들어올 때도 첫 값은 튄다
addEventListener('wheel', e => { if (started && !paused) inp.swapPress = e.deltaY > 0 ? 1 : -1; }, { passive: true });
function look(dx, dy, k){
  const s = k * SENS * (isAiming() ? .55 : 1) * (cam.scope ? .35 : 1); if (SET.inv) dy = -dy;
  if (player && player.inCar){ cam.carLook -= dx * s; cam.carLookT = 1.4; cam.pitch = clamp(cam.pitch - dy * s, -.6, .35); }
  else { cam.yaw -= dx * s; cam.pitch = clamp(cam.pitch - dy * s, -1.05, .75); }
}
// 터치: 화면 가운데 안내를 눌러도 타거나 들어가요
$('hint').addEventListener('touchstart', e => { if (!IS_TOUCH || paused || !$('hint').classList.contains('tap')) return; e.preventDefault(); e.stopPropagation(); inp.carPress = true; }, { passive: false });
const tb = { fire: $('bFire'), aim: $('bAim'), jump: $('bJump'), car: $('bCar'), reload: $('bReload'), swap: $('bSwap'), brake: $('bBrake'), gren: $('bGren'), act: $('bAct') };
const joy = $('joy'), knob = $('knob');
let joyId = null, joyO = { x: 0, y: 0 }, lookId = null, lookP = { x: 0, y: 0 }, fireId = null, fireP = { x: 0, y: 0 };
$('zl').addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; if (joyId !== null) return; joyId = t.identifier; joyO = { x: t.clientX, y: t.clientY };
  joy.style.left = t.clientX + 'px'; joy.style.top = t.clientY + 'px'; joy.classList.add('on'); knob.style.transform = ''; }, { passive: false });
$('zr').addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; if (lookId !== null) return; lookId = t.identifier; lookP = { x: t.clientX, y: t.clientY }; }, { passive: false });
addEventListener('touchmove', e => {
  for (const t of e.changedTouches){
    if (t.identifier === joyId){ const m = clamp(Math.min(innerWidth, innerHeight) * .14, 46, 72); let dx = t.clientX - joyO.x, dy = t.clientY - joyO.y, d = Math.hypot(dx, dy);
      if (d > m * 1.35){ const k = (d - m * 1.35) / d; joyO.x += dx * k; joyO.y += dy * k; joy.style.left = joyO.x + 'px'; joy.style.top = joyO.y + 'px'; dx = t.clientX - joyO.x; dy = t.clientY - joyO.y; d = Math.hypot(dx, dy); }
      const cl = Math.min(d, m), ux = d > 0 ? dx / d : 0, uy = d > 0 ? dy / d : 0, r = clamp((cl / m - .1) / .9, 0, 1), gg = Math.pow(r, 1.25);
      knob.style.transform = `translate(${ux * cl}px,${uy * cl}px)`; inp.mx = ux * gg; inp.my = -uy * gg; }
    else if (t.identifier === lookId){ touchLook(t.clientX - lookP.x, t.clientY - lookP.y, 1); lookP = { x: t.clientX, y: t.clientY }; }
    else if (t.identifier === fireId){ touchLook(t.clientX - fireP.x, t.clientY - fireP.y, .85); fireP = { x: t.clientX, y: t.clientY }; }
  }
}, { passive: false });
const endTouch = e => { for (const t of e.changedTouches){
  if (t.identifier === joyId){ joyId = null; inp.mx = inp.my = 0; joy.classList.remove('on'); }
  if (t.identifier === lookId) lookId = null;
  if (t.identifier === fireId){ fireId = null; inp.fire = false; tb.fire.classList.remove('act'); } } };
addEventListener('touchend', endTouch); addEventListener('touchcancel', endTouch);
for (const [k, el] of Object.entries(tb)){
  el.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); if (paused) return; const t = e.changedTouches[0];
    if (k === 'fire'){ fireId = t.identifier; fireP = { x: t.clientX, y: t.clientY }; inp.fire = true; el.classList.add('act'); }
    else if (k === 'aim'){ if (player.inCar) inp.horn = true; else inp.aimToggle = !inp.aimToggle; }
    else if (k === 'jump'){ if (player.inCar){ inp.nitro = true; el.classList.add('act'); } else inp.jump = true; }
    else if (k === 'act') inp.actPress = true;
    else if (k === 'gren') gadDown(t);
    else if (k === 'car') inp.carPress = true;
    else if (k === 'reload') inp.reloadPress = true;
    else if (k === 'swap'){ if (player.inCar) inp.camPress = true; else inp.swapPress = 1; }
    else if (k === 'brake'){ inp.brake = true; el.classList.add('act'); }
    updateHUD(true);
  }, { passive: false });
  el.addEventListener('touchend', e => { e.preventDefault(); if (k === 'gren') gadUp(); if (k === 'brake'){ inp.brake = false; el.classList.remove('act'); } if (k === 'jump'){ inp.nitro = false; el.classList.remove('act'); } }, { passive: false });
}
