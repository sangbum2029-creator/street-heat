// =================== 꾸미기 상점: 모습만 바뀌고 능력은 그대로 ===================
// 게임으로 여는 물건과 돈을 내고 여는 물건이 있다. 확률로 나오는 물건은 없다. 값은 서버가 정하고, 여기 목록은 보여 주기만 한다
const CATALOG = /*__CATALOG__*/{ items: [], packs: [] }/*__END__*/;
const SKUS = new Map(), PACKS = CATALOG.packs.map(p => ({ ...p, has: p.has === '*' ? CATALOG.items.map(i => i.sku) : p.has })); for (const i of CATALOG.items) SKUS.set(i.sku, i); for (const p of PACKS) SKUS.set(p.sku, p);
const skuPrice = s => { const n = (SKUS.get(s) || { p: 0 }).p; return EN ? '₩' + n.toLocaleString('en-US') : n.toLocaleString('ko-KR') + '원'; }, skuName = s => { const q = SKUS.get(s); return q ? (EN ? q.en : q.n) : s; };
const FITS = [
  { id: 'coat', n: '탐정 코트', how: ['stamp', 3], o: { top: '#8a6f4a', tee: '#e8dcc0', tie: '#5a2a1c', pants: '#3a3228', shoes: '#2a1c12', cap: '#6b5538' } }, { id: 'robe', n: '남색 두루마기', how: ['relay', 1], o: { top: '#1f3a5f', tee: '#f4efe4', pants: '#e8e0d0', shoes: '#f4efe4', hairStyle: 'buzz', cap: '#17130f' } },
  { id: 'night', n: '밤 그림자', how: ['black', 3], o: { top: '#17191d', pants: '#17191d', shoes: '#0c0c0c', hairStyle: 'hood' } }, { id: 'dune', n: '사막 여행자', how: ['stamp', 7], o: { top: '#d9b883', pants: '#a98753', shoes: '#6b4a2a', hairStyle: 'hood', tee: '#f2e4c4' } },
  { id: 'pilot', n: '낡은 비행복', how: ['black', 6], o: { top: '#56603f', pants: '#56603f', shoes: '#2a2218', glasses: true, cap: '#4a3424', vest: '#7a4a2a' } }, { id: 'boss', n: '회장님 정장', how: ['wash', 100000], o: { top: '#5a1f2a', tee: '#f4efe4', tie: '#d8b04a', pants: '#2a1418', shoes: '#120a0a' } },
  { id: 'champ', n: '대전 챔피언', how: ['win', 5], o: { top: '#2a4f8a', sleeve: 'tank', pants: '#f2efe8', shorts: true, shoes: '#b8301a', cap: '#b8301a' } },
  { id: 'captain', n: '항해사 제복', how: ['lv', 11], o: { top: '#f4f1ea', tee: '#23577d', tie: '#d8b04a', pants: '#1f2f45', shoes: '#14100c', cap: '#f4f1ea' } }, { id: 'marshal', n: '대전 사령관', how: ['lv', 20], o: { top: '#2b2f36', pants: '#2b2f36', shoes: '#101215', vest: '#b8892c', hairStyle: 'full', helm: '#2b2f36', visor: '#d9a52e', stripe: '#d9a52e' } },
  { id: 'neon', n: '밤거리 러너', sku: 'fit:neon', o: { top: '#e2ff4a', sleeve: 'tank', pants: '#14161c', shoes: '#ff5a8a', shorts: true, cap: '#14161c', glasses: true } }, { id: 'chef', n: '심야 요리사', sku: 'fit:chef', o: { top: '#fbfaf6', tee: '#b8301a', pants: '#2a2c30', shoes: '#1a1a1a', topper: 'toque', vest: '#b8301a' } },
  { id: 'santa', n: '겨울 산타', sku: 'fit:santa', o: { top: '#c0281e', tee: '#ffffff', tie: '#ffffff', pants: '#c0281e', shoes: '#16130f', topper: 'santa', beard: true, hair: '#f4f4f0' } }, { id: 'gold', n: '금빛 정장', sku: 'fit:gold', o: { top: '#c9a03a', tee: '#fdf6e0', tie: '#5a3a08', pants: '#a57f24', shoes: '#3a2806', glasses: true } },
  { id: 'astro', n: '우주 비행복', sku: 'fit:astro', o: { top: '#eef1f4', pants: '#eef1f4', shoes: '#b8c0c8', vest: '#e0702a', hairStyle: 'full', helm: '#f4f6f8', visor: '#c98f1e' } }, { id: 'racer', n: '레이싱 슈트', sku: 'fit:racer', o: { top: '#b8301a', pants: '#b8301a', shoes: '#f2efe8', vest: '#f2efe8', hairStyle: 'full', helm: '#b8301a', visor: '#15181d', stripe: '#f2efe8' } },
];
const PAINTS = [{ id: '#e7a6b8', n: '벚꽃 분홍', how: ['stamp', 2] }, { id: '#c28a4a', n: '사막 구리', how: ['black', 2] }, { id: '#0f5a4c', n: '깊은 바다', how: ['relay', 1] }, { id: '#d8b23c', n: '금박', sku: 'paint:gold' }, { id: '#a8f04a', n: '형광 라임', sku: 'paint:lime' }, { id: '#f2efe8', n: '진주 흰색', sku: 'paint:pearl' }, { id: '#6b4bd6', n: '보랏빛 밤', sku: 'paint:violet' }];
const FRAMES = [{ id: 'plain', n: '종이' }, { id: 'blossom', n: '벚꽃', how: ['stamp', 4] }, { id: 'dune', n: '사막 노을', how: ['black', 4] }, { id: 'mint', n: '민트 우표', how: ['relay', 2] }, { id: 'noir', n: '밤 필름', sku: 'frame:noir' }, { id: 'gold', n: '금박 틀', sku: 'frame:gold' }];
const CHUTES = [{ id: 'red', n: '빨강과 흰색', c: ['#db2e24', '#f5f0e6'] }, { id: 'sea', n: '바다', how: ['stamp', 5], c: ['#1f6f8a', '#d8eef0'] }, { id: 'sun', n: '노을 낙하산', sku: 'chute:sun', c: ['#e8702a', '#ffdf8a'] }], FLAMES = [{ id: 'fire', n: '붉은 불꽃', c: 0xff7a20 }, { id: 'ice', n: '푸른 불꽃', how: ['black', 5], c: 0x5ab4ff }, { id: 'rose', n: '분홍 불꽃', sku: 'flame:rose', c: 0xff5a9a }];
// 목록이 다음 파일(63_online.js)에 있는 것은 열 때 읽는다
const CATS = [['pack', '묶음', () => PACKS.map(p => ({ id: p.sku, n: skuName(p.sku), sku: p.sku, has: p.has }))], ['fit', '옷차림', () => FITS], ['gun', '총 무늬', () => GUNS], ['kfx', '처치 효과', () => KFX], ['tracer', '총알 빛', () => TRACERS], ['emote', '이모트', () => EMOTES], ['tag', '이름표', () => TAGS], ['paint', '차 색', () => PAINTS], ['chute', '낙하산', () => CHUTES], ['flame', '니트로', () => FLAMES], ['frame', '엽서', () => FRAMES]];
const COS = { tab: 'pack', fit: '', chute: 'red', flame: 'fire', tracer: '', tag: '', gun: '', kfx: '' }, PAY = { mode: 'off', items: new Set(), orders: [], code: '', pass: '', days: 7, max: 0, polar: null, ready: false, wait: '', demo: new Set() }, AWIN = { win: 0, kill: 0 };
const hasSku = s => PAY.items.has(s) || PAY.items.has('pack:all');
const howMuch = k => k === 'stamp' ? PASS_STAMP.size : k === 'black' ? BLACK_STAMP.size : k === 'relay' ? RL.done.size : k === 'win' ? AWIN.win : k === 'akill' ? AWIN.kill : k === 'lv' ? LV.n : k === 'winter' || k === 'pumpkin' ? (SEA.got.has(k) ? 1 : 0) : k === 'fest' ? FEST.S.size : k === 'box' ? 0 : k === 'legend' || k === 'days' || k === 'bluff' ? stats[k] || 0 : WASH.sum;
const howTxt = ([k, n]) => k === 'stamp' ? `입국 도장 ${n}개` : k === 'black' ? `밀입국 도장 ${n}개` : k === 'relay' ? `글로벌 한탕 ${n}개 성공` : k === 'win' ? `실시간 대전 ${n}번 우승` : k === 'akill' ? `실시간 대전에서 ${n}명 쓰러뜨리기` : k === 'lv' ? `레벨 ${n}` : k === 'fest' ? `겨울 도장 ${n}개` : k === 'winter' ? '12월에 접속하기' : k === 'pumpkin' ? '10월 말에 접속하기' : k === 'box' ? '공항 미스터리 박스에서 나와요' : k === 'legend' ? `나라의 전설 ${n}명 이기기` : k === 'days' ? `오늘의 도전을 ${n}일 모두 끝내기` : k === 'bluff' ? `심사대에서 ${n}번 태연하게 지나가기` : `모두 ${won(n)} 옮기기`;
const lockMsg = h => h[0] === 'box' ? '공항 미스터리 박스에서 하루에 한 번 뽑을 수 있어요' : h[0] === 'lv' ? `레벨 ${h[1]}부터 쓸 수 있어요` : `${J(howTxt(h), '을')} 채우면 열려요`;
const cosOpen = it => it.box ? BOX.got.has(it.id) : it.sku ? hasSku(it.sku) : !it.how || howMuch(it.how[0]) >= it.how[1], catOf = k => (CATS.find(c => c[0] === k) || CATS[1])[2]();
hasCos = function(cat, id){ const it = catOf(cat).find(q => q.id === id); return !!it && cosOpen(it); };
const isOn = (cat, id) => cat === 'fit' ? COS.fit === id : cat === 'frame' ? SH.frame === id : cat === 'paint' ? !!(player.inCar && player.car.paint === id) : cat === 'pack' || cat === 'emote' ? false : COS[cat] === id;
// 새로 열린 물건 알려 주기
const stampMoreCS = stampMore, onRelayCS = onRelay, onWashCS = onWash; let cosSeen = null;
function cosNews(){ const now = new Set(); for (const [c, , L] of CATS) for (const it of L()) if (!it.sku && it.how && it.how[0] !== 'winter' && it.how[0] !== 'pumpkin' && cosOpen(it)) now.add(c + it.id); if (cosSeen) for (const [c, nm, L] of CATS) for (const it of L()) if (now.has(c + it.id) && !cosSeen.has(c + it.id)) setTimeout(() => notify(`새 ${nm} '${it.n}' · 꾸미기 상점에서 써 보세요`, 4), 2600); cosSeen = now; }
stampMore = function(){ stampMoreCS(); cosNews(); }; onRelay = function(R, s){ onRelayCS(R, s); cosNews(); }; onWash = function(a, b, c){ onWashCS(a, b, c); cosNews(); };
// ---------- 입고, 칠하고, 바꾸기 ----------
function wearFit(it){ if (!it){ COS.fit = ''; wearOutfit(OUTFITS[NET.outfit] || OUTFITS[0]); netSend({ t: 'fit', f: '' }); return; } COS.fit = it.id; wearOutfit({ n: it.n, ...it.o }); netSend({ t: 'fit', f: it.id }); }
const wearOutfitCS = wearOutfit;
wearOutfit = function(o){ if (o && !FITS.some(f => f.n === o.n) && o.n !== '군복' && o.n !== '경찰 제복') COS.fit = ''; wearOutfitCS(o); };
const chuteMeshCS = chuteMesh;
chuteMesh = function(){ const g = chuteMeshCS(), it = CHUTES.find(c => c.id === COS.chute) || CHUTES[0], a = g.children[0].geometry.attributes.color, A = col(it.c[0]), B = col(it.c[1]); for (let i = 0; i < a.count; i++){ const red = a.getY(i) < .5, c = red ? A : B; a.setXYZ(i, c.r, c.g, c.b); } a.needsUpdate = true; COS.chuteOn = COS.chute; return g; };
const startSkydiveCS = startSkydive;
startSkydive = function(){ if (CHUTE.grp && COS.chuteOn !== COS.chute){ scene.remove(CHUTE.grp); CHUTE.grp = null; } startSkydiveCS(); };
function flameFrame(){ const it = FLAMES.find(f => f.id === COS.flame), k = it && it.id !== 'fire' ? it.c : 0; if (k !== FX.nk){ FX.nk = k; FX.nc = k ? col(k) : null; } }
// ---------- 그림: 옷은 내 캐릭터에 입혀 찍고, 나머지는 색으로 ----------
const _thumb = new Map(), hx = n => '#' + n.toString(16).padStart(6, '0');
function fitThumb(it, w = 150, h = 190){ const key = it.id + w; let u = _thumb.get(key); if (u) return u; const base = { skin: '#d9a066', top: '#5b3a22', sleeve: 'long', pants: '#2f4a6d', shoes: '#f2f2f2', hair: '#1b1410', hairStyle: 'short', ...it.o }; base.key = 'fit:' + it.id; const keep = player.mesh.geometry; player.mesh.geometry = GEO_CACHE.get(base.key) || makeHumanGeo(base); GEO_CACHE.set(base.key, player.mesh.geometry); try { u = portrait(w, h).toDataURL(); } finally { player.mesh.geometry = keep; } _thumb.set(key, u); return u; }
const thumbImg = (it, big) => { const im = uiEl('img', 'th'); im.src = fitThumb(it, big ? 240 : 150, big ? 300 : 190); im.alt = ''; return im; };
function cosArt(cat, it, big){
  if (cat === 'fit') return thumbImg(it, big); if (cat === 'pack'){ const g = uiEl('div', 'pkart'); for (const f of FITS.filter(f => f.sku && it.has.includes(f.sku)).slice(0, big ? 6 : 3)) g.append(thumbImg(f)); return g; }
  const s = uiEl('i', 'swb k-' + cat); if (cat === 'paint') s.style.background = it.bg || it.id; else if (cat === 'frame'){ s.style.background = CARD_FRAMES[it.id].bg; s.style.boxShadow = `inset 0 0 0 5px ${CARD_FRAMES[it.id].a}`; } else if (cat === 'chute') s.style.background = `linear-gradient(90deg,${it.c[0]} 0 50%,${it.c[1]} 50% 100%)`; else if (cat === 'flame') s.style.background = hx(it.c); else if (cat === 'tracer') s.style.setProperty('--c', hx(it.c)); else if (cat === 'tag'){ const t = uiEl('div', 'ntag st' + (it.id ? ' tg-' + it.id : '')); t.append(uiEl('b', '', NET.name), uiEl('i')); t.lastChild.append(uiEl('s')); s.append(t); } else if (cat === 'emote') s.textContent = it.n; return s;
}
// ---------- 상점 화면 ----------
const modeNote = () => PAY.mode === 'demo' ? '지금은 연습 상점이에요. 사 봐도 돈은 나가지 않아요' : PAY.mode === 'test' ? '시험 결제 중이에요. 결제 창은 떠도 돈은 나가지 않아요' : PAY.mode === 'off' ? '지금은 판매하지 않아요. 나머지는 게임을 하며 열 수 있어요' : '';
function openCos(tab){
  if (tab && CATS.some(c => c[0] === tab)) COS.tab = tab; const L = uiSheet('cos', '꾸미기 상점', true); L.className = 'ls'; $('shopMoney').textContent = '모습만 바뀌고 능력은 그대로예요'; const n = modeNote(); if (n) L.append(uiEl('p', 'warn', n));
  const T = uiEl('div', 'chips'); for (const [k, nm] of CATS){ const b = uiEl('button', k === COS.tab ? 'on' : '', nm); b.addEventListener('click', () => openCos(k)); T.append(b); } L.append(T);
  const cat = COS.tab, G = uiEl('div', cat === 'pack' ? 'cosg pk' : 'cosg'); for (const it of catOf(cat)){
    const ok = cosOpen(it), on = isOn(cat, it.id), b = uiEl('button', on ? 'on' : ok || it.sku ? '' : 'lock'); b.append(cosArt(cat, it), uiEl('b', '', it.n), it.sku && !ok ? uiEl('em', '', PAY.mode === 'off' ? '준비 중' : skuPrice(it.sku)) : uiEl('span', '', on ? '쓰는 중' : ok ? (it.sku ? '가지고 있어요' : '누르면 바꿔요') : howTxt(it.how) + (['wash', 'box', 'winter', 'pumpkin'].includes(it.how[0]) ? '' : ` (지금 ${howMuch(it.how[0]).toLocaleString()})`)));
    if (cat === 'pack') b.append(uiEl('span', '', `${it.has.length}가지 · 따로 사면 ${EN ? '₩' + packSum(it).toLocaleString('en-US') : packSum(it).toLocaleString('ko-KR') + '원'}`)); b.addEventListener('click', () => it.sku ? openItem(it.sku) : pickCos(cat, it, ok, on)); G.append(b); } L.append(G);
  if (!netWeb() && !PAY.orders.length) return; const S = uiRow('구매 보관함', PAY.items.size ? '산 물건, 환불, 다른 기기로 옮기기' : '다른 기기에서 산 물건 가져오기', '', false, openBox); S.classList.add('supr'); L.append(S);
}
const packSum = p => p.has.reduce((s, k) => s + (SKUS.get(k) || { p: 0 }).p, 0), findSku = sku => { const [cat] = sku.split(':'); return [cat, catOf(cat).find(q => q.sku === sku)]; };
function pickCos(cat, it, ok, on){
  if (!ok) return notify(lockMsg(it.how), 3); if (cat === 'fit') wearFit(on ? null : it); else if (cat === 'frame') SH.frame = it.id; else if (cat === 'chute' || cat === 'flame' || cat === 'tracer') COS[cat] = it.id; else if (cat === 'gun' || cat === 'kfx'){ COS[cat] = it.id; sendLook(); } else if (cat === 'tag'){ COS.tag = it.id; sendTag(); } else if (cat === 'emote'){ closeUI(); return setTimeout(() => emote(it.id), 80); }
  else if (cat === 'paint'){ const c = player.inCar ? player.car : null; if (!c || c.t.fly || c.t.boat) return notify('칠하고 싶은 차에 탄 채로 골라 주세요', 3); c.paint = it.id; const g = carGeo(c.type, it.id); c.body.geometry = g.body; c.glass.geometry = g.glass; } sfx('pick'); saveLocal(); if (uiOpen === 'cos') it.sku ? openItem(it.sku) : openCos();
}
// ---------- 상품 하나: 사기 전에 알아야 할 것과 입어 보기 ----------
const CAT_SAY = { gun: '들고 있는 총이 모두 이 색으로 바뀌어요. 다른 사람에게도 보여요. 피해량은 그대로예요', kfx: '내가 쓰러뜨린 자리에서 터져요. 다른 사람에게도 보여요', fit: '온라인에서 다른 사람에게도 이 모습으로 보여요', paint: '타고 있는 차에 칠해요. 다른 사람에게도 보여요', tracer: '쏘는 총알이 이 색으로 보여요. 피해량은 그대로예요', emote: IS_TOUCH ? '채팅 단추를 누르면 고를 수 있어요. 가까운 사람에게도 보여요' : 'Z키를 누르고 번호로 골라요. 가까운 사람에게도 보여요', tag: '온라인에서 내 머리 위 이름표가 바뀌어요', frame: '체포 엽서와 사진 엽서의 틀이에요', chute: '뛰어내릴 때 펼치는 낙하산이에요', flame: '차가 니트로를 쓸 때 나오는 불꽃이에요. 속도는 그대로예요', pack: '한 번에 모두 열려요' };
function openItem(sku){
  const [cat, it] = findSku(sku); if (!it) return openCos(); const own = hasSku(sku), L = uiSheet('cos', it.n, true), price = skuPrice(sku); L.className = 'ls'; $('shopMoney').textContent = `${CATS.find(c => c[0] === cat)[1]} · ${own ? '가지고 있어요' : PAY.mode === 'off' ? '준비 중' : price}`;
  const W = uiEl('div', 'item'), A = uiEl('div', 'ia'), B = uiEl('div', 'ib'); A.append(cosArt(cat, it, true)); W.append(A, B); L.append(W); B.append(uiEl('p', 'is', CAT_SAY[cat]));
  if (cat === 'pack'){ const U = uiEl('ul', 'supl'); for (const [k, nm] of CATS){ const m = it.has.filter(h => h.startsWith(k + ':')); if (m.length) U.append(uiEl('li', '', `${nm}: ${m.map(skuName).join(', ')}`)); } B.append(U); }
  if (own){ if (cat !== 'pack'){ const on = isOn(cat, it.id), b = uiEl('button', 'rp-go', cat === 'emote' ? '해 보기' : on ? (cat === 'fit' ? '벗기' : '쓰는 중') : '바로 쓰기'); b.disabled = on && cat !== 'fit'; b.addEventListener('click', () => pickCos(cat, it, true, on)); B.append(b); } else B.append(uiEl('p', '', '묶음에 든 물건을 상점의 각 칸에서 골라 쓰세요.')); }
  else if (PAY.mode !== 'off'){ const b = uiEl('button', 'rp-go', `${price} 사기`); b.addEventListener('click', () => buy(sku)); B.append(b); if (PAY.polar && sku === 'pack:all'){ const a = uiEl('a', 'pl', `${PAY.polar.price} · 해외 카드로 사기`); a.href = PAY.polar.link; a.target = '_blank'; a.rel = 'noopener'; B.append(a); } B.append(uiEl('p', 'fine', `한 번만 내요. 확률로 나오는 물건이 아니에요. ${PAY.days}일 안에는 이유를 묻지 않고 환불해요.`)); }
  if (['fit', 'tracer', 'emote', 'gun', 'kfx'].includes(cat) && !own && started && !player.inCar && !player.dead){ const t = uiEl('button', 'rp-sub', cat === 'fit' ? '30초 입어 보기' : cat === 'emote' ? '한 번 해 보기' : '30초 써 보기'); t.addEventListener('click', () => tryOn(cat, it)); B.append(t); }
  if (netWeb() && PAY.mode !== 'off'){ const a = uiEl('a', 'pl', '환불과 판매자 정보'); a.href = EN ? '/terms?lang=en' : '/terms'; a.target = '_blank'; a.rel = 'noopener'; B.append(a); } const bk = uiRow('상점으로 돌아가기', '', '', false, () => openCos(cat)); bk.classList.add('supr'); L.append(bk);
}
// 입어 보기: 내 화면에서만 30초 동안 바뀐다. 다른 사람에게는 보내지 않는다
const TRY = { t: 0, back: null };
function tryOn(cat, it){
  if (TRY.back){ TRY.back(); TRY.back = null; } closeUI(); if (cat === 'emote'){ setTimeout(() => { const P = player; if (P.dead || P.inCar) return; P.vx = P.vz = 0; P.anim.em = it.id; P.anim.emT = 0; }, 80); return; }
  if (cat === 'fit'){ const g = player.mesh.geometry; fitThumb(it); player.mesh.geometry = GEO_CACHE.get('fit:' + it.id); TRY.g = player.mesh.geometry; TRY.back = () => { if (player.mesh.geometry === TRY.g) player.mesh.geometry = g; }; } else { const was = COS[cat]; COS[cat] = it.id; TRY.back = () => { COS[cat] = was; }; } TRY.t = 30; notify(`${J(it.n, '을')} 30초 동안 써 볼 수 있어요. 나한테만 보여요`, 4);
}
function tryFrame(dt){ if (!TRY.back) return; TRY.t -= dt; if (TRY.t > 0) return; TRY.back(); TRY.back = null; notify('써 보는 시간이 끝났어요', 3); }
// ---------- 사기: 주문서는 새 창에서 연다. 게임과 온라인 접속은 그대로 이어진다 ----------
const walletId = () => { let w = ''; try { w = localStorage.getItem('streetheat.wallet') || ''; if (!/^[\w-]{22,80}$/.test(w)){ w = 'w_' + [...crypto.getRandomValues(new Uint8Array(24))].map(v => v.toString(16).padStart(2, '0')).join(''); localStorage.setItem('streetheat.wallet', w); } } catch (e){ return ''; } return w; };
function buy(sku){
  if (!netWeb()) return PAY.mode === 'demo' && simSheet(sku); if (!walletId()) return notify('이 브라우저가 저장을 막아 두어서 산 물건을 담을 수 없어요. 보통 창에서 열어 주세요', 5);
  const [cat, it] = findSku(sku); try { localStorage.setItem('streetheat.thumb', JSON.stringify({ sku, u: cat === 'fit' ? fitThumb(it) : cat === 'pack' ? fitThumb(FITS.find(f => f.sku && it.has.includes(f.sku))) : '' })); } catch (e){}
  const w = window.open('/pay?sku=' + encodeURIComponent(sku) + (EN ? '&lang=en' : ''), 'shpay', IS_TOUCH ? '' : 'popup,width=560,height=820'); if (!w) return notify('브라우저가 새 창을 막았어요. 팝업을 허용한 뒤 다시 눌러 주세요', 5); PAY.wait = sku; waitSheet(sku);
}
function waitSheet(sku){ const L = uiSheet('cos', '새 창에서 결제해 주세요', true); L.className = 'ls'; $('shopMoney').textContent = `${skuName(sku)} · ${skuPrice(sku)}`; L.append(uiEl('p', '', '결제를 마치면 여기서 바로 열려요. 게임은 그대로 이어져요.')); const b = uiEl('button', 'rp-go', '결제를 마쳤어요'); b.addEventListener('click', async () => { b.disabled = true; await payMine(true); if (!hasSku(sku)){ b.disabled = false; notify('아직 결제가 확인되지 않았어요', 3); } }); L.append(b, uiRow('사지 않고 돌아가기', '', '', false, () => { PAY.wait = ''; openItem(sku); })); }
const payPost = async (p, b) => { try { return await (await fetch('/api/pay/' + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...b, wallet: walletId() }) })).json(); } catch (e){ return { ok: false, why: 'busy' }; } };
const payStore = () => { try { localStorage.setItem('streetheat.own', JSON.stringify({ s: [...PAY.items], p: PAY.pass, t: Date.now() })); } catch (e){} };
function payTake(r){ if (!r || !r.ok) return false; const was = new Set(PAY.items); PAY.items = new Set(r.items); PAY.orders = r.orders || []; PAY.code = r.code || ''; PAY.pass = r.pass || ''; PAY.days = r.days || 7; if (r.mode) PAY.mode = r.mode; payStore(); sendPass(); dropLost(); return [...PAY.items].filter(k => !was.has(k)); }
async function payMine(show){ const n = payTake(await payPost('mine', {})); if (n === false) return false; if (PAY.wait && hasSku(PAY.wait)){ const s = PAY.wait; PAY.wait = ''; bought(s); } else if (show && n.length) notify('산 물건을 불러왔어요', 3); return true; }
function bought(sku){ sfx('mission'); showBanner('열렸어요', skuName(sku), 'win'); if (started || uiOpen === 'cos') openItem(sku); }
// 환불되거나 기한이 지나 닫힌 물건은 벗는다
function dropLost(){ const f = FITS.find(q => q.id === COS.fit); if (f && f.sku && !cosOpen(f)) wearFit(null); if (!hasCos('frame', SH.frame)) SH.frame = 'plain'; if (!hasCos('chute', COS.chute)) COS.chute = 'red'; if (!hasCos('flame', COS.flame)) COS.flame = 'fire'; if (!TRY.back && !hasCos('tracer', COS.tracer)) COS.tracer = ''; if (!hasCos('tag', COS.tag)){ COS.tag = ''; sendTag(); } if (!TRY.back && (!hasCos('gun', COS.gun) || !hasCos('kfx', COS.kfx))){ if (!hasCos('gun', COS.gun)) COS.gun = ''; if (!hasCos('kfx', COS.kfx)) COS.kfx = ''; sendLook(); } }
// ---------- 구매 보관함: 산 물건, 환불, 다른 기기로 옮기기 ----------
const ORD_ST = { paid: '결제함', wait: '입금 기다리는 중', back: '환불하는 중', refunded: '환불함' }, PAY_WHY = { late: '환불할 수 있는 기간이 지났어요. 상점 안내의 이메일로 알려 주세요', many: '짧은 동안 여러 번 했어요. 상점 안내의 이메일로 알려 주세요', busy: '서버가 답하지 않아요. 잠시 뒤에 다시 해 주세요', slow: '너무 자주 눌렀어요. 1분 뒤에 다시 해 주세요', code: '맞지 않는 번호예요. 다른 기기의 구매 보관함에 있는 번호를 그대로 넣어 주세요', done: '이미 환불한 주문이에요', fail: '결제 서비스가 환불을 받아 주지 않았어요. 상점 안내의 이메일로 알려 주세요' };
function openBox(){
  const L = uiSheet('cos', '구매 보관함', true); L.className = 'ls'; $('shopMoney').textContent = PAY.orders.length ? `${PAY.days}일 안에는 여기서 바로 환불할 수 있어요` : '아직 산 물건이 없어요';
  for (const o of PAY.orders){ const d = new Date(o.t), can = o.st === 'paid' && Date.now() - o.t < PAY.days * 86400e3, r = uiRow(skuName(o.sku), `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()} · ${EN ? '₩' + o.amt.toLocaleString('en-US') : o.amt.toLocaleString('ko-KR') + '원'} · ${ORD_ST[o.st] || ''}${o.mode === 'live' ? '' : ' (연습)'}`, can ? '환불' : '', !can, () => askRefund(o)); L.append(r); }
  if (PAY.code){ L.append(uiEl('h3', '', '다른 기기에서 쓰기')); L.append(uiEl('p', '', '이 번호를 다른 기기의 구매 보관함에 넣으면 산 물건이 거기서도 열려요. 다른 사람에게는 알려 주지 마세요.')); const c = PAY.code.replace(/^(SH)(.{4})(.{4})(.{4})$/, '$1-$2-$3-$4'); const b = uiRow(c, '누르면 복사해요', '', false, () => copyText(c, '번호를 복사했어요')); b.classList.add('mono'); L.append(b); }
  if (netWeb()){ L.append(uiEl('h3', '', '산 물건 가져오기')); const F = uiEl('form', 'keyf'), i = uiEl('input'), b = uiEl('button', '', '넣기'), s = uiEl('p', 'keys'); i.placeholder = 'SH-0000-0000-0000'; i.setAttribute('aria-label', '옮기기 번호'); i.autocomplete = 'off'; i.maxLength = 80; b.type = 'submit'; i.addEventListener('keydown', e => e.stopPropagation()); F.append(i, b); F.addEventListener('submit', async e => { e.preventDefault(); if (!i.value.trim()) return; b.disabled = true; s.textContent = '확인하는 중이에요'; const r = await payPost('move', { code: i.value.trim() }); if (r.ok){ payTake(r); sfx('mission'); notify('산 물건을 가져왔어요', 3); openBox(); } else { b.disabled = false; s.textContent = PAY_WHY[r.why] || PAY_WHY.busy; } }); L.append(F, s); }
  const bk = uiRow('상점으로 돌아가기', '', '', false, () => openCos()); bk.classList.add('supr'); L.append(bk);
}
function askRefund(o){
  const L = uiSheet('cos', '환불할까요?', true); L.className = 'ls'; $('shopMoney').textContent = `${skuName(o.sku)} · ${EN ? '₩' + o.amt.toLocaleString('en-US') : o.amt.toLocaleString('ko-KR') + '원'}`; L.append(uiEl('p', '', o.mode === 'live' ? '전액을 돌려드려요. 카드사에 따라 며칠 걸릴 수 있어요. 환불하면 이 물건은 닫혀요.' : '연습으로 산 물건이라 돈은 오가지 않아요. 환불하면 이 물건은 닫혀요.')); const b = uiEl('button', 'rp-go', '환불하기'), s = uiEl('p', 'keys');
  b.addEventListener('click', async () => { b.disabled = true; if (!netWeb()){ PAY.demo.delete(o.sku); PAY.orders = PAY.orders.map(q => q === o ? { ...q, st: 'refunded' } : q); simOwn(); saveLocal(); return openBox(); } const r = await payPost('refund', { orderId: o.id }); if (r.ok){ payTake(r); notify('환불했어요', 3); openBox(); } else { b.disabled = false; s.textContent = PAY_WHY[r.why] || PAY_WHY.busy; } }); L.append(b, s, uiRow('그대로 두기', '', '', false, openBox));
}
// ---------- Claude 안이나 온라인이 없는 곳: 결제 창을 열 수 없어서 사는 순서만 연습해 본다 ----------
function simOwn(){ const S = new Set(PAY.demo); for (const p of PACKS) if (S.has(p.sku)) for (const h of p.has) S.add(h); PAY.items = S; dropLost(); }
function simSheet(sku){
  const L = uiSheet('cos', '연습으로 사 보기', true); L.className = 'ls'; $('shopMoney').textContent = `${skuName(sku)} · ${skuPrice(sku)}`; L.append(uiEl('p', 'warn', '여기서는 결제 창이 열리지 않아요. 연습이라 돈은 나가지 않고, 이 기기에서만 열려요.'), uiEl('p', '', '웹사이트에서는 카드, 카카오페이, 토스페이, 네이버페이 같은 결제 수단을 고르는 주문서가 새 창으로 떠요.')); const b = uiEl('button', 'rp-go', '연습으로 열기');
  b.addEventListener('click', () => { PAY.demo.add(sku); PAY.orders = [{ id: 'demo' + Date.now(), sku, amt: SKUS.get(sku).p, st: 'paid', t: Date.now(), mode: 'demo' }, ...PAY.orders]; simOwn(); saveLocal(); bought(sku); }); L.append(b, uiRow('사지 않고 돌아가기', '', '', false, () => openItem(sku)));
}
// ---------- 켤 때: 산 물건을 불러온다. 서버가 답하지 않으면 지난번에 받아 둔 목록을 30일 동안 쓴다 ----------
async function payInit(d){
  if (!netWeb()){ PAY.mode = location.hostname.endsWith('github.io') ? 'off' : 'demo'; const L = d && Array.isArray(d.dsh) ? d.dsh.filter(s => SKUS.has(s)) : []; PAY.demo = new Set(L); PAY.orders = L.map((s, i) => ({ id: 'demo' + i, sku: s, amt: SKUS.get(s).p, st: 'paid', t: Date.now(), mode: 'demo' })); simOwn(); PAY.ready = true; return; }
  let c = null; try { c = JSON.parse(localStorage.getItem('streetheat.own') || 'null'); } catch (e){} if (c && Array.isArray(c.s) && Date.now() - c.t < 30 * 86400e3){ PAY.items = new Set(c.s.filter(s => SKUS.has(s))); PAY.pass = String(c.p || ''); }
  try { const r = await (await fetch('/api/pay/config', { signal: AbortSignal.timeout(6000) })).json(); PAY.mode = ['demo', 'test', 'live'].includes(r.mode) ? r.mode : 'off'; PAY.days = r.days || 7; PAY.max = r.max || 0; PAY.polar = r.polar && /^https:\/\//.test(r.polar.link || '') ? r.polar : null; } catch (e){} let had = !!(c && c.s && c.s.length); try { had = had || !!localStorage.getItem('streetheat.wallet'); } catch (e){} if (had) await payMine(); PAY.ready = true;
}
addEventListener('storage', e => { if (e.key === 'streetheat.paid') payMine(); }); try { new BroadcastChannel('streetheat').onmessage = e => { if (e.data && e.data.t === 'paid') payMine(); }; } catch (e){}
// ---------- 온라인: 다른 사람에게도 꾸민 모습이 보인다 (유료 물건은 서버가 이용권을 확인한다) ----------
const setPeerFit = (p, id) => { const it = FITS.find(f => f.id === id); if (!it) return setPeerOutfit(p, p.o); const full = { skin: '#d9a066', sleeve: 'long', hair: '#1b1410', hairStyle: 'short', ...it.o }; full.key = 'fit:' + id; let g = GEO_CACHE.get(full.key); if (!g){ g = makeHumanGeo(full); GEO_CACHE.set(full.key, g); } p.h.mesh.geometry = g; };
const netMsgCS = netMsg;
const sendPass = () => { if (PAY.pass) netSend({ t: 'pass', p: PAY.pass }); }, sendFit = () => { if (COS.fit) netSend({ t: 'fit', f: COS.fit }); };
netMsg = function(m){ if (m.t === 'sup'){ sendFit(); if (COS.tag) sendTag(); return; } if (m.t === 'fit'){ const p = NET.peers.get(m.id); if (p) setPeerFit(p, m.f); return; } netMsgCS(m); if (m.t === 'welcome'){ for (const q of m.players || []){ const p = NET.peers.get(q.id); if (p && q.fit) setPeerFit(p, q.fit); } if (PAY.pass) sendPass(); else sendFit(); } };
const phoneAppsCS = phoneApps;
phoneApps = function(){ return [...phoneAppsCS(), ['수첩', '꾸미기 상점', () => { closeUI(); setTimeout(openCos, 60); }]]; };
const extrasInitCS = extrasInit;
extrasInit = function(d){ extrasInitCS(d); if (d && d.aw && typeof d.aw === 'object'){ AWIN.win = Math.max(0, d.aw.w | 0); AWIN.kill = Math.max(0, d.aw.k | 0); } payInit(d).then(() => { if (!d || !d.cos) return; if (hasCos('chute', d.cos.c)) COS.chute = d.cos.c; if (hasCos('flame', d.cos.f)) COS.flame = d.cos.f; if (hasCos('tracer', d.cos.t)) COS.tracer = d.cos.t; if (hasCos('tag', d.cos.g)) COS.tag = d.cos.g; if (hasCos('gun', d.cos.w)) COS.gun = d.cos.w; if (hasCos('kfx', d.cos.k)) COS.kfx = d.cos.k; if (!hasCos('frame', SH.frame)) SH.frame = 'plain'; const f = FITS.find(q => q.id === d.cos.o); if (f && cosOpen(f)) wearFit(f); if (NET.on){ sendPass(); sendFit(); } }); cosNews(); };
const extraSnapCS = extraSnap;
extraSnap = function(){ return { ...extraSnapCS(), cos: { o: COS.fit, c: COS.chute, f: COS.flame, t: TRY.back ? '' : COS.tracer, g: COS.tag, w: TRY.back ? '' : COS.gun, k: TRY.back ? '' : COS.kfx }, aw: { w: AWIN.win, k: AWIN.kill }, ...(PAY.demo.size ? { dsh: [...PAY.demo] } : {}) }; };
const updateExtrasCS = updateExtras;
updateExtras = function(dt){ updateExtrasCS(dt); guard('꾸미기', () => { flameFrame(); tryFrame(dt); }); };
GUIDE.push(['꾸미기 상점', '게임은 처음부터 끝까지 무료예요. 상점에서는 옷, 총알 빛, 이모트, 이름표처럼 모습만 바꾸는 물건을 팔아요. 여권 도장, 한탕, 대전 우승으로 여는 물건도 있어요. 산 물건은 구매 보관함에서 환불하거나 다른 기기로 옮길 수 있어요.']);
