// =================== 휴대폰 배려: 느려지면 저절로 가볍게, 터치 단추는 그림으로 ===================
// ---------- 해상도를 다 낮춰도 느리면 멀리 보기와 군대 수를 줄이고, 여유가 생기면 되돌린다 ----------
const LITE_MIN = LOW ? .3 : .5; LITE.k = LOW ? .85 : 1;
function liteTune(fps){
  if (!started || paused || document.hidden) return; const slow = fps < 33 && DR.scale <= 1.01; LITE.bad = slow ? LITE.bad + 1 : 0; LITE.good = fps > 52 ? LITE.good + 1 : 0;
  if (LITE.bad >= 2){ LITE.bad = 0; LITE.k = Math.max(LITE_MIN, LITE.k - .15); } else if (LITE.good >= 8){ LITE.good = 0; LITE.k = Math.min(1, LITE.k + .1); }
}
const updateDynResLI = updateDynRes;
updateDynRes = function(){ updateDynResLI(); if (DR.t !== LITE.t){ LITE.t = DR.t; if (DR.fps) liteTune(DR.fps); } };
const updateEnvLI = updateEnv;
updateEnv = function(dt, first){ updateEnvLI(dt, first); const k = SET.q ? LITE.k : Math.min(LITE.k, .7), s = .55 + .45 * k; if (s < .999){ scene.fog.far *= s; scene.fog.near *= s; } };
// ---------- 벽에 등을 대면 카메라가 머리에 붙는다. 그때는 내 몸을 잠깐 숨겨서 앞이 보이게 한다 ----------
let bodyHid = false;
const updateCameraLI = updateCamera;
updateCamera = function(dt){
  updateCameraLI(dt); const P = player; if (P.inCar || P.dead || cam.scope){ bodyHid = false; return; }
  const c = camera.position, d = Math.hypot(c.x - P.pos.x, c.y - P.pos.y - 1.5, c.z - P.pos.z), near = d < (bodyHid ? 1.45 : 1.2);
  if (near) P.group.visible = false; else if (bodyHid) P.group.visible = true; bodyHid = near;
};
// ---------- 터치 단추 그림 ----------
const TICON = {
  '발사': '<path d="M3 8h17v4h-7l-1 2.5H8.6L7.5 20H3.4L4.8 13H3z"/>', '조준': '<circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"/>', '점프': '<path d="M12 17V4.5M6.5 10 12 4.5 17.5 10M5 20.5h14"/>',
  '탑승': '<path d="M3.5 16.5v-4l2.7-5.5h11.6l2.7 5.5v4zM3.5 12.3h17M6.5 16.5v2.5M17.5 16.5v2.5"/>', '하차': '<path d="M10.5 5H5v14h5.5M9.5 12H20M15.8 7.5 20.3 12l-4.5 4.5"/>', '상점': '<path d="M4 10v9.5h16V10M3 10l2-5.5h14L21 10zM10 19.5V14h4v5.5"/>',
  '장전': '<path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5M19.7 3.5v4.3h-4.3"/>', '무기': '<path d="M4 8.5h15M15 4.5l4 4-4 4M20 15.5H5M9 11.5l-4 4 4 4"/>', '수류탄': '<circle cx="11.5" cy="14.5" r="6"/><path d="M9.5 8.5v-3h4v3M13.5 6h4.5l1 4"/>',
  '제동': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16.3v.2"/>', '니트로': '<path d="M12.5 3c.5 4 5 5.5 5 10.5a5.5 5.5 0 0 1-11 0c0-2.2 1-3.7 2.4-5 .1 1.9.8 3 2 3.3C10.3 8.5 10.8 5 12.5 3z"/>', '상승': '<path d="M6 12.5 12 6.5l6 6M6 18.5l6-6 6 6"/>', '하강': '<path d="M6 5.5l6 6 6-6M6 11.5l6 6 6-6"/>',
  '라디오': '<path d="M9 17.5V6l9.5-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16" cy="15.5" r="2.5"/>', '시점': '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.7"/>', '경적': '<path d="M4 9.5v5h3.5l6 4.5V5l-6 4.5zM17 9a4.2 4.2 0 0 1 0 6M19.3 6.5a8 8 0 0 1 0 11"/>', '사이렌': '<path d="M6.5 17.5V13a5.5 5.5 0 0 1 11 0v4.5zM4 20.5h16M12 3v1.8M4.8 6l1.3 1.3M19.2 6l-1.3 1.3"/>',
};
function tbPaint(b, l){ b._l = l; b.setAttribute('aria-label', l); b.innerHTML = (TICON[l] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${TICON[l]}</svg>` : '') + '<span></span>'; b.lastChild.textContent = l; }
if (IS_TOUCH) for (const k in tb){ tb[k]._want = tb[k]._want || tb[k].textContent; tbPaint(tb[k], tb[k]._want); }
const updateHUDLI = updateHUD;
updateHUD = function(force){ updateHUDLI(force); if (IS_TOUCH) for (const k in tb){ const b = tb[k]; if (b._want && b._want !== b._l) tbPaint(b, b._want); } };
