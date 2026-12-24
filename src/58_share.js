// =================== 나누기: 초대 링크, 체포 엽서, 영화 같은 사진 모드, 경찰로 난입하는 시청자 ===================
const SH = { country: null, room: 0, m: '', code: '', with: '', side: '', rescue: '', frame: 'plain', card: null, tip: 0 };
const siteUrl = () => { const h = document.querySelector('meta[name="game:home"]'), c = document.querySelector('link[rel=canonical]'); return h ? h.content : netWeb() || !c ? location.origin + location.pathname : c.href; };
const linkTo = o => { const u = new URL(siteUrl()); for (const k in o) if (o[k]) u.searchParams.set(k, o[k]); return u.href; };
async function shareLink(title, text, url){ try { if (navigator.share && IS_TOUCH){ await navigator.share({ title, text, url }); return; } } catch (e){ if (e.name === 'AbortError') return; } copyText(`${text}\n${url}`, '링크를 복사했어요. 친구에게 붙여 넣으세요'); }
function copyText(t, msg){ const ok = () => notify(msg, 3), no = () => { const L = uiSheet('svc', '복사할 글'); L.append(uiEl('p', '', '이 브라우저에서는 바로 복사할 수 없어요. 아래 글을 길게 눌러 복사하세요.')); const a = uiEl('textarea', 'cp'); a.value = t; a.readOnly = true; L.append(a); }; try { navigator.clipboard.writeText(t).then(ok, no); } catch (e){ no(); } }
// ---------- 링크로 들어온 사람: ?country=eg&room=2&with=닉네임&side=cop&rescue=이름, 대전은 ?m=arena&r=방코드 ----------
(() => { const q = new URLSearchParams(location.search), k = q.get('country'); if (k === 'home' || ABROAD.some(A => A.key === k)) SH.country = k; SH.room = clamp(+q.get('room') || 0, 0, 9) | 0; if (q.get('m') === 'arena') SH.m = 'arena'; { const c = (q.get('r') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); if (c.length > 3) SH.code = c; } SH.with = nclean(q.get('with'), 12); SH.rescue = nclean(q.get('rescue'), 12); if (q.get('side') === 'cop') SH.side = 'cop'; if (SH.room) NET.ch = SH.room; })();
function shareLine(){ const w = nfilter(SH.rescue || SH.with), c = SH.country ? nameOf(SH.country) : ''; return SH.m === 'arena' ? (w ? `${w}님이 대전을 신청했어요` : '실시간 대전에 초대받았어요') : SH.side === 'cop' ? `경찰로 들어가 ${w ? `${w}님을` : '수배범을'} 잡아요` : SH.rescue ? `${w}님이 ${c || '유치장'}에서 체포됐어요. 구하러 가요` : w ? `${w}님이 ${c ? c + '에서 ' : ''}기다리고 있어요` : c ? `${c}에서 바로 시작해요` : SH.code ? `친구 방 ${SH.code}에 초대받았어요` : ''; }
const hereRoom = () => !NET.on || window.claude ? {} : { m: NET.md === 'arena' ? 'arena' : '', r: NET.code, room: NET.code ? 0 : NET.ch };
function joinFromLink(){
  if (SH.m === 'arena') return onlineGo('arena', { code: SH.code, ch: SH.room });
  startGame(); STORY.on = false; TUT.on = false; if (SH.country && SH.country !== 'home') flyTo(airOf(SH.country), nameOf(SH.country), 0);
  if (SH.side === 'cop') setTimeout(copOn, 400); if ((SH.room || SH.code) && netAvail()){ NET.md = 'city'; NET.code = SH.code; NET.want = true; netConnect(); SH.find = SH.with || SH.rescue; SH.ft = 25; } else if (SH.with || SH.rescue) setTimeout(() => notify(netAvail() ? '채널 번호가 없는 링크라서 혼자 시작했어요' : '이 주소에서는 온라인 기능이 꺼져 있어서 같은 나라에서 혼자 시작해요', 4), 3000);
}
function shareFrame(dt){ if (SH.find && NET.on){ SH.ft -= dt; const p = [...NET.peers.values()].find(q => q.name === SH.find && q.buf.length); if (p && !ROOM.cur && $('fade').className !== 'on'){ SH.find = ''; NET.tpT = -99; netTeleport(p); } else if (SH.ft < 0){ notify(`${SH.find}님이 이 채널에 없어요`, 3); SH.find = ''; } } if (SH.tip > 0){ SH.tip -= dt; if (SH.tip <= 0) cardBtn.classList.add('hidden'); } }
// ---------- 경찰 진영: 별이 붙지 않고, 수배 중인 사람을 잡으면 보상 ----------
function hasCos(){ return true; }
const COP_FIT = { n: '경찰 제복', top: '#24406b', sleeve: 'short', pants: '#1c2a44', shoes: '#111111', hairStyle: 'cap', cap: '#1c2a44', vest: '#1a2233', cop: true };
function copOn(){ NET.side = 'cop'; wearOutfit(COP_FIT); clearWanted(true); if (!player.weapons.smg) player.weapons.smg = { clip: 30, ammo: 120 }; netSend({ t: 'side', sd: 'cop' }); updateHUD(true); showBanner('경찰 진영', '별이 붙은 플레이어 옆에 2초 서면 체포해요', 'streak'); }
function copOff(){ NET.side = ''; wearOutfit(OUTFITS[NET.outfit] || OUTFITS[0]); netSend({ t: 'side', sd: '' }); notify('경찰 진영에서 나왔어요', 2.5); }
const addHeatSH = addHeat;
addHeat = function(n, m){ if (NET.side === 'cop') return; addHeatSH(n, m); };
const copPeer = () => { if (!NET.on || W.stars < 1 || player.inCar) return null; for (const q of NET.peers.values()) if (q.sd === 'cop' && !q.car && !(q.flags & 1) && Math.hypot(q.x - player.pos.x, q.z - player.pos.z) < 2) return q; return null; };
let copT = 0;
function copFrame(dt){ const q = copPeer(); if (!q){ copT = Math.max(0, copT - dt * 2); return; } copT += dt; hintNow('경찰 플레이어가 붙잡는 중! 도망쳐!'); if (copT > 2 && !JAIL.on){ copT = 0; netSend({ t: 'nab', by: q.id, st: W.stars }); arrest(); } }
// 경찰 진영은 다른 사람 화면에서도 제복을 입는다
function peerSide(p, sd){ p.sd = sd === 'cop' ? 'cop' : ''; if (!p.sd) return setPeerOutfit(p, p.o); const full = { skin: '#d9a066', hair: '#1b1410', ...COP_FIT, key: 'side:cop' }; let g = GEO_CACHE.get(full.key); if (!g){ g = makeHumanGeo(full); GEO_CACHE.set(full.key, g); } p.h.mesh.geometry = g; }
const netMsgSH = netMsg;
netMsg = function(m){
  if (m.t === 'side'){ const p = NET.peers.get(m.id); if (p) peerSide(p, m.sd); return; }
  if (m.t === 'nab'){ addFeed(`${m.byName || '경찰'} ▸ 체포 ▸ ${m.name}`, m.by === NET.id); if (m.by === NET.id && NET.side === 'cop'){ const r = clamp(m.st | 0, 1, 5) * 500; player.money += r; showBanner('체포 성공', `${nfilter(m.name)} · +${won(r)}`, 'win'); sfx('cash'); updateHUD(true); } return; }
  netMsgSH(m); if (m.t === 'welcome'){ for (const p of m.players || []){ const q = NET.peers.get(p.id); if (q) peerSide(q, p.sd); } if (NET.side) netSend({ t: 'side', sd: NET.side }); }
};
const updateTagsSH = updateTags;
updateTags = function(){ updateTagsSH(); for (const p of NET.peers.values()) if (p.sd === 'cop' && p.tag.style.display !== 'none' && !p.nameEl.textContent.startsWith('경찰 ')) p.nameEl.textContent = '경찰 ' + p.nameEl.textContent.replace('평화 ', ''); };
const renderNetListSH = renderNetList;
renderNetList = function(){
  renderNetListSH(); const L = $('netlist'), k = LOOT.here || 'home', add = (t, f) => { const b = uiEl('button', 'nlb', t); b.addEventListener('click', e => { e.stopPropagation(); f(); }); L.append(b); };
  add('친구 초대 링크', () => shareLink('Street Heat', `${NET.name}님이 ${nameOf(k)}에서 기다려요`, linkTo({ country: k, ...hereRoom(), with: NET.name }))); add('시청자 초대 링크 (경찰로 들어와요)', () => shareLink('Street Heat', `${NET.name}님을 잡으러 오세요`, linkTo({ country: k, ...hereRoom(), with: NET.name, side: 'cop' }))); add(NET.side === 'cop' ? '경찰 진영에서 나오기' : '경찰 진영으로 바꾸기', () => { NET.side === 'cop' ? copOff() : copOn(); renderNetList(); });
};
// ---------- 체포 엽서: 내 캐릭터를 따로 찍어 종이에 앉힌다 ----------
const CARD_FRAMES = { plain: { n: '종이', bg: '#f5eedd', ink: '#1c1a17', a: '#b8301a' }, blossom: { n: '벚꽃', bg: '#f7dfe4', ink: '#3a1d2a', a: '#b3426a' }, dune: { n: '사막 노을', bg: '#e7b877', ink: '#3a1a10', a: '#8f2a14' }, noir: { n: '밤 필름', bg: '#1c1a17', ink: '#f5eedd', a: '#e0b04a' }, gold: { n: '금박', bg: '#efe2b8', ink: '#33270e', a: '#9a6f14' }, mint: { n: '민트 우표', bg: '#cfe6db', ink: '#12322a', a: '#1e6b57' } };
function portrait(w, h, pose){
  GEO_CACHE.set('card', player.mesh.geometry); const S = new THREE.Scene(), m = createHumanModel({ key: 'card' }); S.add(m.group); S.add(new THREE.HemisphereLight(0xfff4e2, 0x6a6258, 2.1)); const L = new THREE.DirectionalLight(0xffffff, 2.4); L.position.set(1.6, 3, 3); S.add(L); const a = newAnim(); a.phase = 0; m.anim = a; m.vx = m.vz = 0; m.seed = 1; m.yaw = 0; animHuman(m, .016); const B = m.bones;
  if (pose === 'board'){ B[HB.armL].rotation.set(-.28, -.5, .06); B[HB.armR].rotation.set(-.28, .5, -.06); B[HB.foreL].rotation.set(-1.2, 0, 0); B[HB.foreR].rotation.set(-1.2, 0, 0); } m.gun.visible = false; m.group.updateMatrixWorld(true);
  const near = pose === 'board', cam2 = new THREE.PerspectiveCamera(near ? 17 : 22, w / h, .1, 30); cam2.position.set(near ? 0 : .5, near ? 1.42 : 1.3, near ? 3.55 : 5.2); cam2.lookAt(0, near ? 1.38 : .93, 0); const rt = new THREE.WebGLRenderTarget(w, h, { samples: 4 }), px = new Uint8Array(w * h * 4), bg = renderer.getClearColor(new THREE.Color()), ba = renderer.getClearAlpha(), sh = renderer.shadowMap.autoUpdate;
  renderer.setClearColor(0, 0); renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(S, cam2); renderer.readRenderTargetPixels(rt, 0, 0, w, h, px); renderer.setRenderTarget(null); renderer.setClearColor(bg, ba); renderer.shadowMap.autoUpdate = sh; rt.dispose();
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), lut = new Uint8Array(256); for (let i = 0; i < 256; i++){ const v = Math.min(1, i / 255 * 1.12); lut[i] = Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055)); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const s = ((h - 1 - y) * w + x) * 4, d = (y * w + x) * 4; for (let k = 0; k < 3; k++) im.data[d + k] = lut[px[s + k]]; im.data[d + 3] = px[s + 3]; } g.putImageData(im, 0, 0); return c;
}
const BHS = '"Black Han Sans","Noto Sans KR",sans-serif', NSK = '"Noto Sans KR",sans-serif';
function starPath(g, x, y, r){ g.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .44 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
function fitText(g, t, x, y, max, size, fam, w = ''){ let s = size; do { g.font = `${w} ${s}px ${fam}`; s -= 2; } while (g.measureText(t).width > max && s > 16); g.fillText(t, x, y); }
function mugCard(M, frame){
  const F = CARD_FRAMES[frame] || CARD_FRAMES.plain, c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d'); g.fillStyle = F.bg; g.fillRect(0, 0, 1080, 1350); g.strokeStyle = F.ink; g.lineWidth = 6; g.strokeRect(34, 34, 1012, 1282); cardTrim(g, frame, F);
  g.fillStyle = F.ink; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `400 52px ${BHS}`; g.fillText('STREET', 74, 118); g.fillStyle = F.a; g.fillText('HEAT', 74 + g.measureText('STREET ').width, 118); g.textAlign = 'right'; g.fillStyle = F.ink; g.font = `700 28px ${NSK}`; g.fillText('체포 엽서', 1006, 112);
  g.save(); g.beginPath(); g.rect(74, 150, 932, 760); g.clip(); g.fillStyle = frame === 'noir' ? '#3a3732' : '#cfc7b6'; g.fillRect(74, 150, 932, 760); g.strokeStyle = '#1c1a1740'; g.fillStyle = '#1c1a1790'; g.font = `700 24px ${NSK}`; g.textAlign = 'left'; for (let i = 0; i < 11; i++){ const y = 157 + i * 71.7; g.lineWidth = 3; g.beginPath(); g.moveTo(74, y); g.lineTo(1006, y); g.stroke(); g.fillText(`${190 - i * 10}`, 88, y - 8); } g.restore();
  g.drawImage(portrait(700, 760, 'board'), 190, 150, 700, 760); g.fillStyle = '#1c1a17'; g.fillRect(330, 690, 420, 190); g.strokeStyle = '#f5eedd'; g.lineWidth = 4; g.strokeRect(338, 698, 404, 174); g.fillStyle = '#f5eedd'; g.textAlign = 'center'; fitText(g, M.name || '이름 없음', 540, 762, 370, 48, BHS, '400'); g.font = `700 26px ${NSK}`; const D = new Date(M.t); g.fillText(`${D.getFullYear()}.${String(D.getMonth() + 1).padStart(2, '0')}.${String(D.getDate()).padStart(2, '0')}`, 540, 806); for (let i = 0; i < 5; i++){ starPath(g, 456 + i * 42, 840, 17); g.fillStyle = i < M.st ? '#ffdf8a' : '#5a554b'; g.fill(); }
  g.fillStyle = F.ink; g.textAlign = 'left'; fitText(g, `${nameOf(M.key)}에서 별 ${M.st}개로 체포됨`, 74, 1010, 932, 84, BHS, '400'); g.font = `700 34px ${NSK}`; g.fillStyle = F.a; g.fillText(M.loot > 0 ? `훔친 돈 ${won(M.loot)}을 들고 있었어요` : '주머니에는 껌 한 통뿐이었어요', 74, 1072);
  g.fillStyle = F.ink; g.fillRect(74, 1112, 932, 4); g.font = `700 32px ${NSK}`; g.fillText('구하러 올 사람은 여기로', 74, 1172); fitText(g, siteUrl().replace(/^https?:\/\//, '').replace(/\/$/, ''), 74, 1222, 932, 36, NSK, '700'); return c;
}
// 무늬: 엽서 꾸미기 물건
function cardTrim(g, k, F){
  g.save(); g.fillStyle = F.a; g.strokeStyle = F.a; const petal = (x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); for (let i = 0; i < 5; i++){ g.rotate(Math.PI * .4); g.beginPath(); g.ellipse(0, -r * .62, r * .34, r * .5, 0, 0, 7); g.globalAlpha = .75; g.fill(); } g.globalAlpha = 1; g.fillStyle = '#ffdf8a'; g.beginPath(); g.arc(0, 0, r * .16, 0, 7); g.fill(); g.restore(); g.fillStyle = F.a; };
  if (k === 'blossom') for (const [x, y, r, a] of [[1000, 1240, 64, .2], [922, 1290, 40, 1], [1016, 1130, 34, .6], [60, 1268, 46, .4], [128, 1306, 30, 1.3]]) petal(x, y, r, a);
  if (k === 'dune'){ g.globalAlpha = .28; g.beginPath(); g.moveTo(37, 1313); g.lineTo(37, 1240); g.quadraticCurveTo(300, 1150, 560, 1262); g.quadraticCurveTo(820, 1340, 1043, 1200); g.lineTo(1043, 1313); g.fill(); }
  if (k === 'noir') for (let i = 0; i < 18; i++) for (const y of [46, 1282]){ g.fillStyle = '#f5eedd'; g.fillRect(58 + i * 55, y, 28, 20); }
  if (k === 'gold'){ g.lineWidth = 5; g.strokeRect(50, 50, 980, 1250); for (const [x, y, a] of [[50, 50, 0], [1030, 50, 1], [1030, 1300, 2], [50, 1300, 3]]){ g.save(); g.translate(x, y); g.rotate(a * Math.PI / 2); g.beginPath(); g.moveTo(0, 74); g.lineTo(0, 0); g.lineTo(74, 0); g.quadraticCurveTo(14, 14, 0, 74); g.fill(); g.restore(); } }
  if (k === 'mint'){ g.fillStyle = '#1c1a17'; g.globalAlpha = .18; for (let i = 0; i <= 26; i++) for (const y of [34, 1316]){ g.beginPath(); g.arc(46 + i * 38, y, 11, 0, 7); g.fill(); } for (let i = 0; i <= 33; i++) for (const x of [34, 1046]){ g.beginPath(); g.arc(x, 48 + i * 38, 11, 0, 7); g.fill(); } }
  g.restore();
}
const cardBtn = (() => { const b = uiEl('button', 'hidden', '체포 엽서 보기'); b.id = 'bCard'; $('hud').append(b); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.classList.add('hidden'); openCard(); }); return b; })();
const jailOutSH = jailOut;
jailOut = function(how){ jailOutSH(how); if (JAIL.mug) setTimeout(() => { cardBtn.classList.remove('hidden'); SH.tip = 9; }, 1500); };
const onArrestSH = onArrest;
onArrest = function(){ onArrestSH(); JAIL.mug.name = NET.name; dailyEvent('jail', 1); };
function openCard(){
  const M = JAIL.mug; if (!M) return notify('아직 체포된 적이 없어요. 체포되면 엽서가 나와요', 3); const L = uiSheet('svc', '체포 엽서'), im = uiEl('img', 'card'); im.alt = `${nameOf(M.key)}에서 별 ${M.st}개로 체포된 엽서`; const draw = () => { SH.card = mugCard(M, SH.frame); im.src = SH.card.toDataURL('image/jpeg', .9); }; draw(); L.append(im); const R = uiEl('div', 'chips');
  for (const k in CARD_FRAMES){ const own = hasCos('frame', k), b = uiEl('button', SH.frame === k ? 'on' : '', CARD_FRAMES[k].n + (own ? '' : ' (잠김)')); b.addEventListener('click', () => { if (!own) return notify('꾸미기 상점에서 여는 방법을 볼 수 있어요', 2.5); SH.frame = k; saveLocal(); draw(); for (const q of R.children) q.className = ''; b.className = 'on'; }); R.append(b); } L.append(R);
  const go = uiEl('button', 'rp-go', '친구에게 보내기'); go.addEventListener('click', () => sendCard(SH.card, `${nameOf(M.key)}에서 별 ${M.st}개로 체포됐어요. 구하러 와 줘요!`, linkTo({ country: M.key, rescue: NET.name, ...hereRoom() }), 'street-heat-arrest.jpg')); L.append(go);
}
// 파일 저장: 클로드 아티팩트 안에서는 창이 저장을 물어보고, 웹사이트에서는 바로 내려받는다. 거절하면 null
let DL = null; if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then(d => { DL = d; }, () => {});
async function saveFile(name, blob){
  if (DL) try { await DL.save({ filename: name, data: blob }); return true; } catch (e){ return e && e.code === 'declined' ? null : false; }
  if (window.claude) return false; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true;
}
async function sendCard(cv, text, url, name){
  const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .92)); const f = new File([blob], name, { type: 'image/jpeg' }); try { if (navigator.canShare && navigator.canShare({ files: [f] })){ await navigator.share({ files: [f], text: `${text}\n${url}` }); return; } } catch (e){ if (e.name === 'AbortError') return; }
  const ok = await saveFile(name, blob); if (ok) copyText(`${text}\n${url}`, '엽서를 저장하고 링크를 복사했어요'); else if (ok === false) notify('여기서는 바로 저장할 수 없어요. 엽서 그림을 길게 눌러 저장하세요', 4);
}
// ---------- 사진 모드: 다섯 가지 영화 각도, 위아래 검은 띠, 찍어서 엽서로 ----------
const CINE = { m: 0, t: 0, names: ['내 시점', '낮게 따라가기', '천천히 돌기', '드론', '정면', '멀리서'] };
const cineEl = (() => { const e = uiEl('div'); e.id = 'cine'; const mk = (t, f, c) => { const b = uiEl('button', c || '', t); b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); f(b); }); e.append(b); return b; }; CINE.b = mk('각도: 내 시점', () => cineNext()); mk('찍기', shoot, 'go2'); mk('끝내기', () => togglePhoto(false)); document.body.append(e); return e; })();
function cineNext(){ CINE.m = (CINE.m + 1) % CINE.names.length; CINE.t = 0; CINE.b.textContent = '각도: ' + CINE.names[CINE.m]; document.body.classList.toggle('letter', CINE.m > 0); }
const togglePhotoSH = togglePhoto;
togglePhoto = function(on){ togglePhotoSH(on); const now = document.body.classList.contains('nohud'); if (now){ CINE.m = 1; CINE.t = 0; CINE.b.textContent = '각도: ' + CINE.names[1]; document.body.classList.add('letter'); if (!IS_TOUCH && document.pointerLockElement) document.exitPointerLock?.(); } else { CINE.m = 0; document.body.classList.remove('letter'); camSm = null; if (!IS_TOUCH && started && !paused) tryLock(); } };
const updateCameraSH = updateCamera;
updateCamera = function(dt){
  updateCameraSH(dt); if (!CINE.m || !document.body.classList.contains('nohud') || player.dead || ROOM.cur) return; CINE.t += dt; const P = player, c = P.inCar ? P.car : null, x = c ? c.x : P.pos.x, z = c ? c.z : P.pos.z, y = (c ? c.y : P.pos.y), yaw = c ? c.yaw : P.yaw, big = c ? Math.max(1, c.t.L / 4.4) : .62, t = CINE.t;
  const [a, r, h, ly, fv] = [0, [yaw + 2.75 + Math.sin(t * .3) * .3, 5.2 * big, .55, 1.1, 46], [yaw + t * .22, 7 * big, 1.9, 1.2, 42], [yaw + 3.4 + t * .05, 17 * big, 15 * big, 0, 50], [yaw + Math.sin(t * .2) * .25, 5.6 * big, 1.35, 1.25, 34], [yaw + 1.9, 30 * big, 2.4, 1.6, 17]][CINE.m];
  _cpos.set(x + Math.sin(a) * r, y + h, z + Math.cos(a) * r); _piv.set(x, y + ly * (c ? 1 : 1.05), z); _cdir.copy(_cpos).sub(_piv); const L = _cdir.length(); _cdir.divideScalar(L); const q = rayBuildings(_piv, _cdir, L); if (q < L) _cpos.copy(_piv).addScaledVector(_cdir, Math.max(1.6, q - .5)); _cpos.y = Math.max(_cpos.y, groundY(_cpos.x, _cpos.z) + .3); camera.position.copy(_cpos); camera.lookAt(_piv); camera.fov = fv; camera.updateProjectionMatrix();
};
function shoot(){
  render(); const src = renderer.domElement, c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d'), F = CARD_FRAMES[SH.frame] || CARD_FRAMES.plain, W2 = 952, H2 = 1010, k = Math.max(W2 / src.width, H2 / src.height), w = W2 / k, h = H2 / k; g.fillStyle = F.bg; g.fillRect(0, 0, 1080, 1350); g.strokeStyle = F.ink; g.lineWidth = 6; g.strokeRect(34, 34, 1012, 1282); cardTrim(g, SH.frame, F); g.drawImage(src, (src.width - w) / 2, (src.height - h) / 2, w, h, 64, 64, W2, H2);
  const p = nowPos(), R = regionAt(p.x, p.z), D = new Date(); g.fillStyle = F.ink; g.textAlign = 'left'; fitText(g, `${R[0]}에서`, 74, 1166, 700, 76, BHS, '400'); g.fillStyle = F.a; g.font = `700 32px ${NSK}`; g.fillText(`${NET.name} · ${D.getFullYear()}.${D.getMonth() + 1}.${D.getDate()} · 게임 시각 ${clockText().split(' · ')[0]}`, 74, 1222); g.fillStyle = F.ink; g.textAlign = 'right'; g.font = `400 40px ${BHS}`; g.fillText('STREET HEAT', 1006, 1166); $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on'); sfx('stamp');
  SH.card = c; togglePhoto(false); const L = uiSheet('svc', '사진 엽서'), im = uiEl('img', 'card'); im.alt = `${R[0]}에서 찍은 사진 엽서`; im.src = c.toDataURL('image/jpeg', .9); L.append(im); const go = uiEl('button', 'rp-go', '친구에게 보내기'), key = LOOT.here || 'home'; go.addEventListener('click', () => sendCard(c, `${R[0]}에서 찍었어요`, linkTo({ country: key }), 'street-heat-photo.jpg')); L.append(go); dailyEvent('photo', 1);
}
const phoneAppsSH = phoneApps;
phoneApps = function(){ return [...phoneAppsSH(), ['수첩', '체포 엽서', () => { closeUI(); setTimeout(openCard, 60); }], ['수첩', '사진 찍기', () => { closeUI(); setTimeout(() => togglePhoto(true), 60); }], ['수첩', '친구 초대 링크', () => { closeUI(); const k = LOOT.here || 'home'; shareLink('Street Heat', NET.on ? `${NET.name}님이 ${nameOf(k)}에서 기다려요` : `${nameOf(k)}에서 시작하는 Street Heat`, linkTo(NET.on ? { country: k, ...hereRoom(), with: NET.name } : { country: k })); }]]; };
const extrasInitSH = extrasInit;
extrasInit = function(d){ extrasInitSH(d); if (d && CARD_FRAMES[d.fr]) SH.frame = d.fr; };
const extraSnapSH = extraSnap;
extraSnap = function(){ return { ...extraSnapSH(), fr: SH.frame }; };
const updateExtrasSH = updateExtras;
updateExtras = function(dt){ updateExtrasSH(dt); guard('초대', () => { shareFrame(dt); copFrame(dt); }); };
GUIDE.push(['엽서와 초대', '체포되면 엽서가 나와요. 친구에게 보내면 친구가 그 나라에서 바로 시작해요. O키나 휴대폰의 사진 찍기로 영화 같은 각도의 사진을 찍을 수 있어요. 온라인에서는 접속자 목록에서 친구 초대와 경찰 초대 링크를 만들어요.']);
