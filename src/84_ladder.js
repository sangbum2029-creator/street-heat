// =================== 대전 더하기: 총 사다리, 근접 무기, 누가 쏘았는지 다시 보기, 복수 ===================
const AR_LAD = ['rifle', 'smg', 'shotgun', 'lmg', 'pistol2', 'sniper', 'revolver', 'bow', 'pistol', 'knife'], ladOn = () => AR.on && arMode() === 'gun', ladGun = k => k >= AR_LAD.length ? 'mini' : AR_LAD[k];
function ladWear(){ const P = player, k = ladGun(AR.k), w = WEAPONS[k]; if (cam.scope){ cam.scope = false; $('scope').classList.add('hidden'); P.group.visible = true; } P.weapons = { fists: { clip: 0, ammo: 0 } }; P.weapons[k] = { clip: w.clip, ammo: w.melee ? 0 : 999 }; P.cur = k; P.gun.geometry = GUN_GEO[k]; P.grenades = 0; P.reloadT = P.fireT = 0; AR.lad = k; updateHUD(true); }
const kitWearLD = kitWear;
kitWear = function(){ if (ladOn()){ player.armor = 0; ladWear(); } else kitWearLD(); };
ACH.push(['ladder', '사다리 끝까지', '총 사다리에서 칼까지 쓰고 한 명 더 쓰러뜨리기'], ['venge', '받은 만큼 돌려주기', '나를 쓰러뜨린 상대를 바로 다시 쓰러뜨리기']);
function gunFrame(){
  if (!ladOn()) return; const P = player, k = ladGun(AR.k); if (P.weapons[AR.lad] && !WEAPONS[AR.lad].melee) P.weapons[AR.lad].ammo = 999; if (P.dead || !AR.play || AR.lad === k) return; ladWear(); tone(520, 1040, .16, .07, 'triangle'); vib(30);
  if (AR.k >= AR_LAD.length && AR.ladN !== AR.n){ AR.ladN = AR.n; P.money += 2000; addXp(30, true); achieve('ladder'); sfx('mission'); showBanner('사다리 끝까지', `남은 시간은 ${WEAPONS[k].name}으로 싸워요 · +$2,000`, 'win'); } else if (AR.k) showBanner(WEAPONS[k].name, AR.k === AR_LAD.length - 1 ? '마지막이에요. 가까이 다가가서 써요' : `${AR.k + 1}번째 무기 · 다음은 ${WEAPONS[ladGun(AR.k + 1)].name}`, 'streak');
}
// ---------- 맨손과 칼: 앞에 있는 상대에게도 닿는다 ----------
const punchLD = punch;
punch = function(){
  punchLD(); if (!NET.on || NET.peace || player.inCar) return; const P = player, w = curW(), fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); let b = null, bd = w.range + .55; for (const p of NET.peers.values()){ if (!p.buf.length || p.car || (p.flags & 9) || peerMate(p) || Math.abs(p.y - P.pos.y) > 1.5) continue; const dx = p.x - P.pos.x, dz = p.z - P.pos.z, d = Math.hypot(dx, dz); if (d < bd && (d < .5 || (dx * fx + dz * fz) / d > .35)){ bd = d; b = p; } } if (!b) return;
  const dmg = Math.round(w.dmg * NET_DMG * (AR.on ? 1.35 : 1)); if (isBot(b.id) && NET.host === NET.id) botHurt(b.id, dmg, NET.id); else netSend({ t: 'hit', to: b.id, dmg, head: 0, w: P.cur }); fxImpact(b.x, b.y + 1.15, b.z, 'flesh'); sfx('thud', b.x, b.z, .8); hitMarker(false); popText(b.x + .3, b.y + 1.6, b.z, String(dmg), '#ffe08a');
};
// ---------- 다시 보기: 쓰러지기 직전 2초를 나를 쓰러뜨린 쪽에서 본다 ----------
const KC = { on: false, play: false, L: [], H: [], at: 0, id: '', t0: 0, k: 0, h: null, hi: 0, foe: '', foeT: -99, el: uiEl('div', 'hidden') }, KC_LEN = 2.25; KC.el.id = 'kc'; $('hud').append(KC.el);
const kcNow = () => TEST && KC.tt != null ? KC.tt : performance.now() / 1000;
function kcRec(now){ if (now - KC.at < .045) return; KC.at = now; const P = player, M = new Map(); for (const p of NET.peers.values()) if (p.buf.length) M.set(p.id, [p.x, p.y, p.z, p.yaw, p.flags & 1]); KC.L.push({ t: now, me: [P.pos.x, P.pos.y, P.pos.z, P.yaw], M }); if (KC.L.length > 80) KC.L.shift(); while (KC.H.length && KC.H[0] < now - 4) KC.H.shift(); }
const damagePlayerKC = damagePlayer, killPlayerKC = killPlayer;
damagePlayer = function(d, from){ if (AR.on && !player.dead) KC.H.push(kcNow()); damagePlayerKC(d, from); };
killPlayer = function(){
  const by = AR.on && NET.lastBy && gameT - NET.lastBy.t < 6 ? NET.peers.get(NET.lastBy.id) : null, was = player.dead; killPlayerKC(); if (!AR.on || was || !player.dead) return; KC.foe = by ? by.id : ''; KC.foeT = gameT; if (!by || KC.L.length < 24 || SET.kc === 0) return;
  KC.on = true; KC.play = false; KC.id = by.id; KC.k = kcNow(); KC.t0 = KC.k + .8; KC.hi = 0; const w = WEAPONS[WORDER[by.w]]; KC.el.innerHTML = ''; KC.el.append(uiEl('b', '', by.name), uiEl('span', '', `${w ? w.name + ' · ' : ''}남은 체력 ${Math.max(0, Math.round(by.hp))}`));
};
function kcEnd(){ if (!KC.on) return; KC.on = KC.play = false; KC.L.length = KC.H.length = 0; KC.el.classList.add('hidden'); document.body.classList.remove('kc'); if (KC.h) KC.h.group.visible = false; player.group.visible = true; camSm = null; }
const _ka = new THREE.Vector3(), _kb = new THREE.Vector3(), kcMix = (a, b, k) => { let d = b[3] - a[3]; d = Math.atan2(Math.sin(d), Math.cos(d)); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), a[3] + d * k]; };
function kcFrame(dt){
  const now = kcNow(), P = player; if (!AR.on || AR.pod){ kcEnd(); KC.L.length = 0; return; } if (!KC.on){ if (!P.dead) kcRec(now); return; } const p = NET.peers.get(KC.id), T = KC.k - KC_LEN + .3 + (now - KC.t0); if (!P.dead || !p || now > KC.t0 + KC_LEN + .5) return kcEnd(); if (now < KC.t0) return;
  if (!KC.play){ KC.play = true; document.body.classList.add('kc'); KC.el.classList.remove('hidden'); if (!KC.h){ KC.h = Object.assign(createHumanModel(peerOutfit(0)), { kind: 'peer', anim: newAnim(), yaw: 0, vx: 0, vz: 0, scale: 1, seed: 3, hidden: false, dead: false }); } KC.h.mesh.geometry = P.mesh.geometry; KC.h.gun.geometry = P.gun.geometry; KC.h.anim.dead = false; KC.h.anim.deadT = 0; KC.h.group.rotation.x = 0; KC.h.anim.hold = WEAPONS[P.cur].hold; while (KC.hi < KC.H.length && KC.H[KC.hi] < T) KC.hi++; }
  const L = KC.L; let i = 0; while (i < L.length - 2 && L[i + 1].t <= T) i++; const A = L[i], B = L[i + 1] || A, k = B.t > A.t ? clamp((T - A.t) / (B.t - A.t), 0, 1) : 1; for (const [id, a] of A.M){ const q = NET.peers.get(id), b = B.M.get(id) || a; if (!q || !q.h) continue; const v = Math.hypot(b[0] - a[0], b[2] - a[2]) < 3 ? kcMix(a, b, k) : b; q.h.group.position.set(v[0], v[1], v[2]); q.h.group.rotation.y = v[3]; q.h.group.visible = !a[4]; if (id === KC.id) KC.kp = v; }
  const h = KC.h, m = kcMix(A.me, B.me, k); if (KC.kp && p.h){ const y = Math.atan2(m[0] - KC.kp[0], m[2] - KC.kp[2]), a = clamp(1 - (KC.k - T) / 1.6, 0, 1); p.h.group.rotation.y += Math.atan2(Math.sin(y - p.h.group.rotation.y), Math.cos(y - p.h.group.rotation.y)) * a; p.h.anim.aim = 1; } const s = Math.max(.02, B.t - A.t); h.vx = (B.me[0] - A.me[0]) / s; h.vz = (B.me[2] - A.me[2]) / s; h.group.position.set(m[0], m[1], m[2]); h.group.rotation.y = h.yaw = m[3]; h.group.visible = true; P.group.visible = false; if (T >= KC.k && !h.anim.dead){ h.anim.dead = true; h.anim.deadT = 0; h.anim.fallDir = -1; } if (h.anim.dead) h.anim.deadT += dt * 2.4; animHuman(h, Math.min(.05, dt * 2.4)); KC.mp = m;
  while (KC.hi < KC.H.length && KC.H[KC.hi] <= T){ KC.hi++; const v = KC.kp; if (!v) continue; const y = Math.atan2(m[0] - v[0], m[2] - v[2]), a = _ka.set(v[0] + Math.sin(y) * .8 - Math.cos(y) * .16, v[1] + 1.38, v[2] + Math.cos(y) * .8 + Math.sin(y) * .16), w = WEAPONS[WORDER[p.w]] || WEAPONS.smg; _kb.set(m[0] + RR(-.15, .15), m[1] + 1.15 + RR(-.2, .3), m[2] + RR(-.15, .15)); if (!w.melee){ fxTracer(a.clone(), _kb.clone()); fxMuzzle(a.clone(), !!w.pellets); sfx(w.snd, v[0], v[2], .5); } fxImpact(_kb.x, _kb.y, _kb.z, 'flesh'); p.h.anim.recoil = 1; }
}
const updateCameraKC = updateCamera;
updateCamera = function(dt){
  if (!KC.play || !KC.kp || !KC.mp) return updateCameraKC(dt); const v = KC.kp, m = KC.mp, dx = m[0] - v[0], dz = m[2] - v[2], d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d; let b = 2.3; for (; b > .3; b -= .4) if (arLOS(v[0], v[1] + 1.7, v[2], v[0] - ux * b - uz * .55, v[1] + 1.95, v[2] - uz * b + ux * .55)) break; camera.position.set(v[0] - ux * b - uz * .55, v[1] + 1.95, v[2] - uz * b + ux * .55); camera.lookAt(_look.set(m[0], m[1] + 1.05, m[2])); const f = clamp(62 - d * .5, 40, 60); if (camera.fov !== f){ camera.fov = f; camera.updateProjectionMatrix(); } camSm = null;
};
// ---------- 복수: 나를 쓰러뜨린 상대를 이어서 쓰러뜨리면 조금 더 받는다 ----------
const arDeadKC = arDead;
arDead = function(m){ arDeadKC(m); if (m.by === NET.id && m.id !== NET.id && m.id === KC.foe && gameT - KC.foeT < 25){ KC.foe = ''; player.money += 100; addXp(5); achieve('venge'); popText(player.pos.x, player.pos.y + 2.2, player.pos.z, '복수 성공', '#ffdf8a'); notify('복수했어요 · +$100 더', 2.2); } };
const arFrameKC = arFrame;
arFrame = function(dt){ arFrameKC(dt); gunFrame(); guard('다시 보기', () => kcFrame(dt)); };
const updateHUDLD = updateHUD;
updateHUD = function(f){ updateHUDLD(f); if (IS_TOUCH && player && ladOn()){ tb.gren.classList.add('hidden'); tb.swap.classList.add('hidden'); PAD.lad = true; } else if (PAD.lad){ PAD.lad = false; tb.swap.classList.remove('hidden'); } };
