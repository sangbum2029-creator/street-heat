// =================== 첫 화면: 빨간 차 옆에 내 캐릭터가 선다. 상점에서 고른 옷을 바로 입고 나온다 ===================
const CAST = { h: null, t: 4, n: 0, tm: 0 };
function castFrame(dt){
  if (started || ED !== 'game' || !player || REC.on){ if (CAST.h) CAST.h.group.visible = false; return; } if (!CAST.h){ if (!GEO_CACHE.has('card')) GEO_CACHE.set('card', player.mesh.geometry); CAST.h = Object.assign(createHumanModel({ key: 'card' }), { kind: 'peer', anim: newAnim(), yaw: 0, vx: 0, vz: 0, scale: 1, seed: 3, hidden: false, dead: false }); scene.add(CAST.h.group); }
  const h = CAST.h, tall = camera.aspect < .8, x = tall ? HOOK.cx - 3.1 : HOOK.cx - 3.2, z = HOOK.cz + (tall ? 5.4 : 3.6), a = h.anim; h.group.visible = true; if (h.mesh.geometry !== player.mesh.geometry) h.mesh.geometry = player.mesh.geometry; h.group.position.set(x, groundY(x, z), z); h.yaw = h.group.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z) + .16; h.gun.visible = false; CAST.t -= dt; if (CAST.t <= 0){ CAST.t = 9; a.em = ['wave', 'clap', 'cheer', 'wave', 'flex'][CAST.n++ % 5]; a.emT = 0; } animHuman(h, dt);
}
const menuCameraCA = menuCamera, startGameCA = startGame, updateSunCA = updateSun;
menuCamera = function(dt){ menuCameraCA(dt); guard('첫 화면', () => castFrame(dt)); };
startGame = function(){ if (CAST.h) CAST.h.group.visible = false; clearInterval(CAST.tm); startGameCA(); };
updateSun = function(x, z){ !started && ED === 'game' ? updateSunCA(HOOK.cx - 2, HOOK.cz) : updateSunCA(x, z); };   // 첫 화면에서도 차와 캐릭터에 그림자가 진다
// ---------- 대기 화면: 지금 열린 대전장, 남은 시간, 시작 장비, 내 레벨 ----------
function arThumb(M){
  if (M.th) return M.th; arMapReady(M); const cv = document.createElement('canvas'), k = 5, g = cv.getContext('2d'), X = x => (x - M.x + M.w) * k, Z = z => (z - M.z + M.d) * k, [lo, mid, hi] = M.rad; cv.width = M.w * 2 * k; cv.height = M.d * 2 * k; g.fillStyle = lo; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#2f7fb866'; g.fillRect(0, 30, 28, cv.height - 60); g.fillStyle = '#c8402a66'; g.fillRect(cv.width - 28, 30, 28, cv.height - 60);
  for (const B of [...M.B].sort((a, b) => a.h - b.h)){ if (B.y0) continue; g.globalAlpha = B.h < AR.y + 1 ? .55 : 1; g.fillStyle = B.h > AR.y + 2 ? hi : mid; g.fillRect(X(B.x0), Z(B.z0), (B.x1 - B.x0) * k, (B.z1 - B.z0) * k); } g.globalAlpha = 1; for (const p of M.pads){ g.fillStyle = '#1c1a17'; g.beginPath(); g.arc(X(p.x), Z(p.z), 10, 0, 7); g.fill(); g.fillStyle = '#ffc23a'; g.beginPath(); g.arc(X(p.x), Z(p.z), 7, 0, 7); g.fill(); } return M.th = cv.toDataURL();
}
function lobTick(){
  const E = $('lobMap'); if (!E || started || $('lob').classList.contains('hidden')){ clearInterval(CAST.tm); return; } const now = locNow() + NET.off, n = arRound(now), into = now % AR_ROUND, M = arMapOf(n), play = into < AR_PLAY, [im, b, s, x] = E.children; if (E.dataset.n !== String(n)){ E.dataset.n = n; im.src = arThumb(M); b.textContent = M.n; } const busy = ON.cnt && ON.cnt.arena.some(v => v > 0); /* 사람이 있는 방은 투표로 방식이 바뀌었을 수 있다 */ s.textContent = play ? `${busy ? '' : AR_NAME[arModeAt(n)] + ' · '}${mmss((AR_PLAY - into) / 1000)} 남음` : `${Math.ceil((AR_ROUND - into) / 1000)}초 뒤에 새 판`; x.textContent = busy ? `다음은 ${arMapOf(n + 1).n}` : `다음은 ${arMapOf(n + 1).n}, ${AR_NAME[arModeAt(n + 1)]}`;
}
const lobbyOpenCA = lobbyOpen;
lobbyOpen = function(md){
  lobbyOpenCA(md); let M = $('lobMap'), K = $('lobKit'); if (!M){ M = uiEl('div'); M.id = 'lobMap'; const im = uiEl('img'); im.alt = ''; M.append(im, uiEl('b'), uiEl('span'), uiEl('em')); $('lobP').after(M); K = uiEl('div'); K.id = 'lobKit'; $('lobN').after(K); }
  const a = md === 'arena'; M.classList.toggle('hidden', !a); K.innerHTML = ''; if (a){ K.append(uiEl('h3', '', '시작 장비'), kitBar()); } K.append(xpBar(0)); clearInterval(CAST.tm); if (a){ delete M.dataset.n; lobTick(); CAST.tm = setInterval(lobTick, 1000); }
};
