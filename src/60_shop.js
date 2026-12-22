// =================== 꾸미기 가게와 서포터 묶음: 모습만 바뀌고 능력은 그대로 ===================
// 게임으로 여는 물건과, 결제로 여는 '서포터 묶음'이 있다. 확률로 나오는 물건은 없다
const FITS = [
  { id: 'coat', n: '탐정 코트', how: ['stamp', 3], o: { top: '#8a6f4a', tee: '#e8dcc0', tie: '#5a2a1c', pants: '#3a3228', shoes: '#2a1c12', cap: '#6b5538' } }, { id: 'robe', n: '남색 두루마기', how: ['relay', 1], o: { top: '#1f3a5f', tee: '#f4efe4', pants: '#e8e0d0', shoes: '#f4efe4', hairStyle: 'buzz', cap: '#17130f' } },
  { id: 'night', n: '밤 그림자', how: ['black', 3], o: { top: '#17191d', pants: '#17191d', shoes: '#0c0c0c', hairStyle: 'hood' } }, { id: 'dune', n: '사막 여행자', how: ['stamp', 7], o: { top: '#d9b883', pants: '#a98753', shoes: '#6b4a2a', hairStyle: 'hood', tee: '#f2e4c4' } },
  { id: 'pilot', n: '낡은 비행복', how: ['black', 6], o: { top: '#56603f', pants: '#56603f', shoes: '#2a2218', glasses: true, cap: '#4a3424', vest: '#7a4a2a' } }, { id: 'boss', n: '회장님 정장', how: ['wash', 100000], o: { top: '#5a1f2a', tee: '#f4efe4', tie: '#d8b04a', pants: '#2a1418', shoes: '#120a0a' } },
  { id: 'neon', n: '밤거리 러너', sup: true, o: { top: '#e2ff4a', sleeve: 'tank', pants: '#14161c', shoes: '#ff5a8a', shorts: true, cap: '#14161c', glasses: true } }, { id: 'gold', n: '금빛 정장', sup: true, o: { top: '#c9a03a', tee: '#fdf6e0', tie: '#5a3a08', pants: '#a57f24', shoes: '#3a2806', glasses: true } },
  { id: 'astro', n: '우주 비행복', sup: true, o: { top: '#eef1f4', pants: '#eef1f4', shoes: '#b8c0c8', vest: '#e0702a', hairStyle: 'helmet', hair: '#dfe5ea' } }, { id: 'chef', n: '심야 요리사', sup: true, o: { top: '#fbfaf6', tee: '#b8301a', pants: '#2a2c30', shoes: '#1a1a1a', cap: '#ffffff', vest: '#b8301a' } },
];
const PAINTS = [{ id: '#e7a6b8', n: '벚꽃 분홍', how: ['stamp', 2] }, { id: '#c28a4a', n: '사막 구리', how: ['black', 2] }, { id: '#0f5a4c', n: '깊은 바다', how: ['relay', 1] }, { id: '#d8b23c', n: '금박', sup: true }, { id: '#a8f04a', n: '형광 라임', sup: true }, { id: '#f2efe8', n: '진주 흰색', sup: true }];
const FRAMES = [{ id: 'plain', n: '종이' }, { id: 'blossom', n: '벚꽃', how: ['stamp', 4] }, { id: 'dune', n: '사막 노을', how: ['black', 4] }, { id: 'mint', n: '민트 우표', how: ['relay', 2] }, { id: 'noir', n: '밤 필름', sup: true }, { id: 'gold', n: '금박', sup: true }];
const CHUTES = [{ id: 'red', n: '빨강과 흰색', c: ['#db2e24', '#f5f0e6'] }, { id: 'sea', n: '바다', how: ['stamp', 5], c: ['#1f6f8a', '#d8eef0'] }, { id: 'sun', n: '노을', sup: true, c: ['#e8702a', '#ffdf8a'] }], FLAMES = [{ id: 'fire', n: '붉은 불꽃', c: 0xff7a20 }, { id: 'ice', n: '푸른 불꽃', how: ['black', 5], c: 0x5ab4ff }, { id: 'rose', n: '분홍 불꽃', sup: true, c: 0xff5a9a }];
const CATS = [['fit', '옷차림', FITS], ['paint', '차 색', PAINTS], ['frame', '엽서', FRAMES], ['chute', '낙하산', CHUTES], ['flame', '니트로', FLAMES]];
const COS = { tab: 'fit', fit: '', chute: 'red', flame: 'fire' }, PAY = { on: false, sandbox: true, price: '', link: '', key: '', pass: '', own: false, wait: false, state: '', ready: false };
const howMuch = k => k === 'stamp' ? PASS_STAMP.size : k === 'black' ? BLACK_STAMP.size : k === 'relay' ? RL.done.size : WASH.sum;
const howTxt = ([k, n]) => k === 'stamp' ? `입국 도장 ${n}개` : k === 'black' ? `밀입국 도장 ${n}개` : k === 'relay' ? `글로벌 한탕 ${n}개 성공` : `모두 ${won(n)} 옮기기`;
const cosOpen = it => it.sup ? PAY.own : !it.how || howMuch(it.how[0]) >= it.how[1];
hasCos = function(cat, id){ const it = (CATS.find(c => c[0] === cat) || [0, 0, []])[2].find(q => q.id === id); return !!it && cosOpen(it); };
// 새로 열린 물건 알려 주기
const stampMoreCS = stampMore, onRelayCS = onRelay, onWashCS = onWash; let cosSeen = null;
function cosNews(){ const now = new Set(); for (const [c, , L] of CATS) for (const it of L) if (!it.sup && it.how && cosOpen(it)) now.add(c + it.id); if (cosSeen) for (const [c, nm, L] of CATS) for (const it of L) if (now.has(c + it.id) && !cosSeen.has(c + it.id)) setTimeout(() => notify(`꾸미기 가게에 ${nm} '${it.n}'이 열렸어요`, 4), 2600); cosSeen = now; }
stampMore = function(){ stampMoreCS(); cosNews(); }; onRelay = function(R, s){ onRelayCS(R, s); cosNews(); }; onWash = function(a, b, c){ onWashCS(a, b, c); cosNews(); };
// ---------- 입고, 칠하고, 바꾸기 ----------
function wearFit(it){ if (!it){ COS.fit = ''; wearOutfit(OUTFITS[NET.outfit] || OUTFITS[0]); netSend({ t: 'fit', f: '' }); return; } COS.fit = it.id; wearOutfit({ n: it.n, ...it.o }); netSend({ t: 'fit', f: it.id }); }
const wearOutfitCS = wearOutfit;
wearOutfit = function(o){ if (o && !FITS.some(f => f.n === o.n) && o.n !== '군복' && o.n !== '경찰 제복') COS.fit = ''; wearOutfitCS(o); };
const chuteMeshCS = chuteMesh;
chuteMesh = function(){ const g = chuteMeshCS(), it = CHUTES.find(c => c.id === COS.chute) || CHUTES[0], a = g.children[0].geometry.attributes.color, A = col(it.c[0]), B = col(it.c[1]); for (let i = 0; i < a.count; i++){ const red = a.getY(i) < .5, c = red ? A : B; a.setXYZ(i, c.r, c.g, c.b); } a.needsUpdate = true; COS.chuteOn = COS.chute; return g; };
const startSkydiveCS = startSkydive;
startSkydive = function(){ if (CHUTE.grp && COS.chuteOn !== COS.chute){ scene.remove(CHUTE.grp); CHUTE.grp = null; } startSkydiveCS(); };
function flameFrame(){ const it = FLAMES.find(f => f.id === COS.flame); if (!it || it.id === 'fire' || !player.boosting || !player.car) return; const c = player.car, C = col(it.c), s = Math.sin(c.yaw), q = Math.cos(c.yaw); for (let k = 0; k < 4; k++) FXA.emit(c.x - s * c.t.L * .52 + RR(-.3, .3), c.y + .42, c.z - q * c.t.L * .52 + RR(-.3, .3), -s * 7 + RR(-1, 1), RR(0, 1), -q * 7 + RR(-1, 1), RR(.14, .3), .62, .1, C, 1); }
// ---------- 가게 화면 ----------
const _thumb = new Map();
function fitThumb(it){ let u = _thumb.get(it.id); if (u) return u; const base = { skin: '#d9a066', top: '#5b3a22', sleeve: 'long', pants: '#2f4a6d', shoes: '#f2f2f2', hair: '#1b1410', hairStyle: 'short', ...it.o }; base.key = 'fit:' + it.id; const keep = player.mesh.geometry; player.mesh.geometry = GEO_CACHE.get(base.key) || makeHumanGeo(base); GEO_CACHE.set(base.key, player.mesh.geometry); try { u = portrait(150, 190).toDataURL(); } finally { player.mesh.geometry = keep; } _thumb.set(it.id, u); return u; }
const thumbImg = it => { const im = uiEl('img', 'th'); im.src = fitThumb(it); im.alt = ''; return im; };
function openCos(tab){
  if (tab) COS.tab = tab; const L = uiSheet('cos', '꾸미기 가게', true); L.className = 'ls'; $('shopMoney').textContent = '모습만 바뀌고 능력은 그대로예요'; const T = uiEl('div', 'chips'); for (const [k, n] of CATS){ const b = uiEl('button', k === COS.tab ? 'on' : '', n); b.addEventListener('click', () => openCos(k)); T.append(b); } L.append(T);
  const list = CATS.find(c => c[0] === COS.tab)[2], G = uiEl('div', 'cosg'); for (const it of list){
    const ok = cosOpen(it), on = COS.tab === 'fit' ? COS.fit === it.id : COS.tab === 'frame' ? SH.frame === it.id : COS.tab === 'chute' ? COS.chute === it.id : COS.tab === 'flame' ? COS.flame === it.id : player.inCar && player.car.paint === it.id, b = uiEl('button', on ? 'on' : ok ? '' : 'lock');
    if (COS.tab === 'fit') b.append(thumbImg(it)); else { const s = uiEl('i', 'swb'); s.style.background = COS.tab === 'paint' ? it.id : COS.tab === 'frame' ? CARD_FRAMES[it.id].bg : COS.tab === 'chute' ? `linear-gradient(90deg,${it.c[0]} 0 50%,${it.c[1]} 50% 100%)` : '#' + it.c.toString(16).padStart(6, '0'); if (COS.tab === 'frame') s.style.boxShadow = `inset 0 0 0 5px ${CARD_FRAMES[it.id].a}`; b.append(s); }
    b.append(uiEl('b', '', it.n), uiEl('span', '', on ? '쓰는 중' : ok ? '누르면 바꿔요' : it.sup ? '서포터 묶음' : howTxt(it.how) + (it.how[0] === 'wash' ? '' : ` (지금 ${howMuch(it.how[0])}개)`))); b.addEventListener('click', () => pickCos(it, ok, on)); G.append(b); } L.append(G);
  const S = uiRow(PAY.own ? '서포터 묶음을 쓰고 있어요' : '서포터 묶음', PAY.own ? '고마워요. 덕분에 게임을 계속 만들 수 있어요' : '옷 네 벌, 차 색 세 가지, 엽서 틀 두 가지, 낙하산과 불꽃 하나씩', PAY.own ? '열림' : PAY.on ? PAY.price : '준비 중', false, openSupport); S.classList.add('supr'); L.append(S);
}
function pickCos(it, ok, on){
  if (!ok) return it.sup ? openSupport() : notify(`${J(howTxt(it.how), '을')} 채우면 열려요`, 3); const t = COS.tab; if (t === 'fit') wearFit(on ? null : it); else if (t === 'frame') SH.frame = it.id; else if (t === 'chute') COS.chute = it.id; else if (t === 'flame') COS.flame = it.id;
  else { const c = player.inCar ? player.car : null; if (!c || c.t.fly || c.t.boat) return notify('칠하고 싶은 차에 탄 채로 골라 주세요', 3); c.paint = it.id; const g = carGeo(c.type, it.id); c.body.geometry = g.body; c.glass.geometry = g.glass; } sfx('pick'); saveLocal(); openCos();
}
// ---------- 서포터 묶음: 사기 전에 알아야 할 것을 모두 보여 준다 ----------
function openSupport(){
  const L = uiSheet('sup', '서포터 묶음', true); L.className = 'ls'; $('shopMoney').textContent = PAY.own ? '이 기기에서 쓰는 중' : PAY.on ? `한 번만 내면 돼요 · ${PAY.price}` : '아직 판매하지 않아요'; if (PAY.on && PAY.sandbox) L.append(uiEl('p', 'warn', '시험 결제 화면이에요. 실제 돈은 나가지 않아요.'));
  const P = uiEl('div', 'suph'); for (const it of FITS.filter(f => f.sup)){ const d = uiEl('figure'); d.append(thumbImg(it), uiEl('figcaption', '', it.n)); P.append(d); } L.append(P);
  const U = uiEl('ul', 'supl'); for (const t of ['옷 네 벌: 밤거리 러너, 금빛 정장, 우주 비행복, 심야 요리사', '차 색 세 가지: 금박, 형광 라임, 진주 흰색', '엽서 틀 두 가지, 노을 낙하산, 분홍 니트로 불꽃', '더 강해지거나 돈을 더 벌지는 않아요. 확률로 나오는 물건도 없어요']) U.append(uiEl('li', '', t)); L.append(U);
  if (PAY.own){ L.append(uiRow('꾸미기 가게로', '바로 입어 보세요', '', false, () => openCos('fit')), uiRow('이 기기에서 이용권 빼기', '번호를 다시 넣으면 언제든 돌아와요', '', false, () => { payDrop(); notify('이 기기에서 이용권을 뺐어요', 3); openSupport(); })); return; }
  if (!PAY.on){ L.append(uiEl('p', '', '지금은 판매를 준비하고 있어요. 나머지 꾸미기 물건은 여권 도장과 한탕으로 모두 열 수 있어요.')); return; }
  const f = uiEl('label', 'agree'), ck = uiEl('input'); ck.type = 'checkbox'; f.append(ck, uiEl('span', '', '만 19세 이상이거나 보호자의 허락을 받았고, 안내를 읽었어요')); const a = uiEl('a', '', '환불과 판매자 정보'); a.href = EN ? '/terms?lang=en' : '/terms'; a.target = '_blank'; a.rel = 'noopener'; const buy = uiEl('button', 'rp-go', `${PAY.price} 결제하러 가기`); buy.disabled = true; ck.addEventListener('change', () => { buy.disabled = !ck.checked; });
  buy.addEventListener('click', () => { if (!ck.checked) return; window.open(PAY.link, '_blank', 'noopener'); PAY.wait = true; openSupport(); }); L.append(uiEl('p', '', '결제는 결제 서비스 Polar의 화면에서 해요. 카드 정보는 이 게임에 들어오지 않아요. 7일 안에는 이유를 묻지 않고 환불해 드려요.'), f, buy, a);
  const K = uiEl('form', 'keyf'), i = uiEl('input'), b = uiEl('button', '', '넣기'), s = uiEl('p', 'keys', PAY.state); i.placeholder = '이용권 번호'; i.setAttribute('aria-label', '이용권 번호'); i.autocomplete = 'off'; i.maxLength = 80; b.type = 'submit'; i.addEventListener('keydown', e => e.stopPropagation()); K.append(i, b); K.addEventListener('submit', async e => { e.preventDefault(); if (!i.value.trim()) return; b.disabled = true; s.textContent = '확인하는 중이에요'; const r = await payKey(i.value.trim()); if (r === 'ok'){ sfx('mission'); showBanner('서포터 묶음이 열렸어요', '고마워요', 'win'); openSupport(); } else { b.disabled = false; s.textContent = PAY.state = PAY_MSG[r] || PAY_MSG.busy; } });
  L.append(uiEl('h3', '', PAY.wait ? '결제를 마쳤나요? 받은 번호를 넣어 주세요' : '이미 샀다면'), K, s); if (PAY.wait) setTimeout(() => i.focus(), 50);
}
const PAY_MSG = { invalid: '맞지 않거나 환불된 번호예요. 결제 뒤에 받은 이메일의 번호를 그대로 붙여 넣어 주세요', busy: '확인 서버가 답하지 않아요. 잠시 뒤에 다시 넣어 주세요. 번호는 사라지지 않아요', slow: '너무 자주 넣었어요. 1분 뒤에 다시 해 주세요', off: '아직 판매를 준비하고 있어요', many: '이 번호는 벌써 여러 기기에서 썼어요. 환불과 판매자 정보에 있는 이메일로 알려 주시면 풀어 드려요' };
const payStore = () => { try { localStorage.setItem('streetheat.pay', JSON.stringify({ k: PAY.key, p: PAY.pass, t: Date.now() })); } catch (e){} };
async function payKey(key){ let r; try { const q = await fetch('/api/pay/key', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key, pass: PAY.pass }) }); r = await q.json(); } catch (e){ return 'busy'; } if (!r.ok) return r.why || 'busy'; PAY.key = key; PAY.pass = r.pass; PAY.own = true; PAY.state = ''; PAY.wait = false; payStore(); sendPass(); return 'ok'; }
function payDrop(){ PAY.key = PAY.pass = ''; PAY.own = false; try { localStorage.removeItem('streetheat.pay'); } catch (e){} const f = FITS.find(q => q.id === COS.fit); if (f && f.sup) wearFit(null); if (!hasCos('frame', SH.frame)) SH.frame = 'plain'; if (!hasCos('chute', COS.chute)) COS.chute = 'red'; if (!hasCos('flame', COS.flame)) COS.flame = 'fire'; }
// 켤 때마다 번호가 아직 맞는지 하루에 한 번 확인한다. 서버가 답하지 않으면 받아 둔 이용권(30일)을 그대로 쓴다
async function payInit(){
  if (!netAvail()){ PAY.ready = true; return; } let d = null; try { d = JSON.parse(localStorage.getItem('streetheat.pay') || 'null'); } catch (e){} if (d && d.k && d.p){ let live = false; try { live = JSON.parse(atob(d.p.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))).e > Date.now(); } catch (e){} PAY.key = d.k; PAY.pass = d.p; PAY.own = live; if (!live || Date.now() - (d.t || 0) > 86400e3){ const r = await payKey(d.k); if (r === 'invalid' || (r === 'many' && !live)) payDrop(); } }
  try { const c = await (await fetch('/api/pay/config')).json(); Object.assign(PAY, { on: !!c.on, sandbox: !!c.sandbox, price: String(c.price || ''), link: /^https:\/\//.test(c.link || '') ? c.link : '' }); if (!PAY.link) PAY.on = false; } catch (e){} PAY.ready = true; if (new URLSearchParams(location.search).get('paid')) PAY.wait = true;
}
// ---------- 온라인: 다른 사람에게도 꾸민 모습이 보인다 (서포터 옷은 서버가 이용권을 확인한다) ----------
const setPeerFit = (p, id) => { const it = FITS.find(f => f.id === id); if (!it) return setPeerOutfit(p, p.o); const full = { skin: '#d9a066', sleeve: 'long', hair: '#1b1410', hairStyle: 'short', ...it.o }; full.key = 'fit:' + id; let g = GEO_CACHE.get(full.key); if (!g){ g = makeHumanGeo(full); GEO_CACHE.set(full.key, g); } p.h.mesh.geometry = g; };
const netMsgCS = netMsg;
const sendPass = () => { if (PAY.pass) netSend({ t: 'pass', p: PAY.pass }); }, sendFit = () => { if (COS.fit) netSend({ t: 'fit', f: COS.fit }); };
netMsg = function(m){ if (m.t === 'sup') return sendFit(); if (m.t === 'fit'){ const p = NET.peers.get(m.id); if (p) setPeerFit(p, m.f); return; } netMsgCS(m); if (m.t === 'welcome'){ for (const q of m.players || []){ const p = NET.peers.get(q.id); if (p && q.fit) setPeerFit(p, q.fit); } if (PAY.pass) sendPass(); else sendFit(); } };
const phoneAppsCS = phoneApps;
phoneApps = function(){ return [...phoneAppsCS(), ['수첩', '꾸미기 가게', () => { closeUI(); setTimeout(openCos, 60); }]]; };
const extrasInitCS = extrasInit;
extrasInit = function(d){ extrasInitCS(d); payInit().then(() => { if (!d || !d.cos) return; if (hasCos('chute', d.cos.c)) COS.chute = d.cos.c; if (hasCos('flame', d.cos.f)) COS.flame = d.cos.f; if (!hasCos('frame', SH.frame)) SH.frame = 'plain'; const f = FITS.find(q => q.id === d.cos.o); if (f && cosOpen(f)) wearFit(f); }); cosNews(); };
const extraSnapCS = extraSnap;
extraSnap = function(){ return { ...extraSnapCS(), cos: { o: COS.fit, c: COS.chute, f: COS.flame } }; };
const updateExtrasCS = updateExtras;
updateExtras = function(dt){ updateExtrasCS(dt); guard('꾸미기', flameFrame); };
GUIDE.push(['꾸미기 가게', '휴대폰의 꾸미기 가게에서 옷, 차 색, 엽서 틀, 낙하산, 니트로 불꽃을 바꿔요. 여권 도장과 한탕으로 열 수 있어요. 어떤 물건도 능력을 바꾸지 않아요.']);
