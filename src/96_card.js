// =================== 명소 엽서: 사진 자리에서 찍으면 명소가 한눈에 들어온 엽서가 된다 ===================
// 카메라가 설 곳과 바라볼 곳, 담아야 할 높이와 너비: [x, z, x, z, 꼭대기 높이, 너비의 반]. 명소 한가운데가 0
const LM_SHOT = { statue: [42, 92, 0, 0, 78, 18], stepPyr: [46, 98, 0, 0, 43, 42], terraces: [78, 172, 0, 0, 38, 84], sugarloaf: [-96, 430, -56, 0, 178, 150], clock: [42, 104, -18, 0, 100, 50], eiffel: [64, 126, 0, 0, 133, 30], colosseum: [52, 146, 0, 0, 43, 62], onion: [38, 98, 0, 0, 65, 26], wall: [28, 62, -4, -40, 34, 46], japan: [-82, 27, -14, 0, 46, 27], taj: [48, 150, 0, 0, 64, 50], pyramids: [272, 114, 150, 12, 74, 64], safari: [36, 66, 0, 0, 9, 35], monolith: [120, 490, 0, 0, 98, 205], bungalow: [22, -38, 0, 46, 8, 32], station: [30, -58, 8, 4, 22, 33] };
photoSpot = function(A, x, z){ addInter(x, z, `${A.lm.name} 사진 찍기`, () => lmCard(A), 0xff7ad9, 3); };
// 지금 화면을 종이에 앉힌다. n은 도장에 찍을 숫자
function lmPaper(title, sub, n, of = 16){
  const src = renderer.domElement, c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d'), F = CARD_FRAMES[SH.frame] || CARD_FRAMES.plain, w1 = 952, h1 = 1010, k = Math.max(w1 / src.width, h1 / src.height), w = w1 / k, h = h1 / k; g.fillStyle = F.bg; g.fillRect(0, 0, 1080, 1350); g.strokeStyle = F.ink; g.lineWidth = 6; g.strokeRect(34, 34, 1012, 1282); cardTrim(g, SH.frame, F); g.drawImage(src, (src.width - w) / 2, (src.height - h) / 2, w, h, 64, 64, w1, h1);
  g.fillStyle = F.ink; g.textAlign = 'left'; fitText(g, title, 74, 1172, 690, 72, BHS, '400'); g.fillStyle = F.a; g.font = `700 32px ${NSK}`; g.fillText(sub, 74, 1228); g.fillStyle = F.ink; g.font = `400 34px ${BHS}`; g.fillText('STREET HEAT', 74, 1286);
  // 소인: 살짝 기울여 그림 끝에 걸친다
  g.save(); g.translate(898, 1128); g.rotate(-.2); g.fillStyle = F.bg; g.beginPath(); g.arc(0, 0, 104, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = F.a; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 96, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 80, 0, 7); g.stroke(); g.textAlign = 'center'; fitText(g, '명소', 0, -24, 112, 34, BHS, '400'); fitText(g, `${n}/${of}`, 0, 40, 140, 62, BHS, '400'); g.restore(); return c;
}
function lmPhoto(A){
  const P = player, S = LM_SHOT[A.lm.k], L = A.lm, c = { x: L.x + S[0], z: L.z + S[1] }, F = scene.fog, keep = [F.near, F.far, camera.fov, camera.position.clone(), camera.quaternion.clone(), sky.position.clone()], at = P.pos.clone(), yaw = P.yaw, off = []; collideCircle(c, .7);
  for (const i of UPI.inter) if (i.ring && i.ring.visible && Math.hypot(i.x - L.x, i.z - L.z) < 700) off.push(i.ring); scene.traverseVisible(o => { if (o.isMesh && o.material.transparent && /^(Cylinder|Cone)Geometry$/.test(o.geometry.type) && o.geometry.parameters.height * o.scale.y > 20) off.push(o); });
  // 눈높이에서, 발치의 사람과 명소 꼭대기가 함께 담기도록 화각을 맞춘다
  const D = Math.PI / 180, cy = groundY(c.x, c.z) + 2.3, tx = L.x + S[2] - c.x, tz = L.z + S[3] - c.z, q = Math.hypot(tx, tz), ux = tx / q, uz = tz / q, lo = -15 * D, fov = clamp(Math.max(Math.atan2(S[4], q) + 3 * D - lo, Math.atan2(S[5], q) * 2.12), 36 * D, 74 * D), mid = lo + fov / 2, w = { x: c.x + ux * 9.4 + uz * 2.1, z: c.z + uz * 9.4 - ux * 2.1 };
  // 왼쪽 앞에 서서 카메라를 보고 손을 흔든다. 찍고 나면 있던 자리로 돌아온다
  collideCircle(w, .4); P.pos.set(w.x, groundY(w.x, w.z), w.z); P.yaw = Math.atan2(c.x - w.x, c.z - w.z); P.group.rotation.set(0, P.yaw, 0); P.vx = P.vz = 0; P.anim.spd = P.anim.aim = 0; P.anim.em = 'wave'; P.anim.emT = 0; for (let i = 0; i < 26; i++) animHuman(P, 1 / 30); P.group.visible = true; P.group.updateMatrixWorld(true);
  camera.position.set(c.x, cy, c.z); camera.lookAt(c.x + ux * 100, cy + Math.tan(mid) * 100, c.z + uz * 100); const t = Math.tan(fov / 2), a = camera.aspect * 1010 / 952; camera.fov = 2 * Math.atan(a >= 1 ? t : t / a) / D; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  F.near = 170 * (1 - ENV.rain * .4); F.far = 980 * (1 - ENV.rain * .4); sky.position.copy(camera.position); for (const o of off) o.visible = false; updateChunks(true); updateSun(P.pos.x, P.pos.z); render(); const T = new Date(), e = lmPaper(L.name, `${A.name} · ${NET.name} · ${T.getFullYear()}.${T.getMonth() + 1}.${T.getDate()}`, A.key === 'xtree' ? FEST.S.size : PHOTO_GOT.size, A.key === 'xtree' ? 12 : 16);
  for (const o of off) o.visible = true; P.pos.copy(at); P.yaw = yaw; P.group.rotation.set(0, yaw, 0); updateSun(at.x, at.z); [F.near, F.far, camera.fov] = keep; camera.position.copy(keep[3]); camera.quaternion.copy(keep[4]); sky.position.copy(keep[5]); camera.updateProjectionMatrix(); camSm = null; P.anim.em = ''; return e;
}
function lmCard(A){
  const P = player, first = !PHOTO_GOT.has(A.key); if (first){ PHOTO_GOT.add(A.key); P.money += 200; if (PHOTO_GOT.size >= 8) achieve('photo8'); saveLocal(); } dailyEvent('photo', 1); updateHUD(true);
  if (W.stars > 0 || P.inCar || P.dead) { showCenter(A.lm.name, `${A.name} · ${A.culture}`, 'win', 3.2); sfx('mission'); return; }
  const c = lmPhoto(A); $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on'); sfx('stamp'); SH.card = c;
  const L = uiSheet('svc', '명소 엽서'), im = uiEl('img', 'card'); $('shopMoney').textContent = first ? `${PHOTO_GOT.size}/${ABROAD.length}곳 · +$200` : `${PHOTO_GOT.size}/${ABROAD.length}곳`; im.alt = `${A.lm.name} 엽서`; im.src = c.toDataURL('image/jpeg', .9); const go = uiEl('button', 'rp-go', '친구에게 보내기'); go.addEventListener('click', () => sendCard(c, `${A.lm.name}에서 찍었어요`, linkTo({ country: A.key }), 'street-heat-postcard.jpg')); L.append(im, uiEl('p', '', A.culture), go);
}
GUIDE.push(['명소 엽서', '나라마다 하나씩 있는 명소의 분홍 고리에서 사진을 찍으면 엽서가 나와요. 처음 찍을 때마다 $200을 받고, 열여섯 장을 모을 수 있어요. 친구에게 보내면 친구가 그 나라에서 시작해요.']);
