// =================== 새로 나온 것: 첫 화면에서 골라 바로 해 본다 ===================
const NEWS_V = '2026-12-26b', NW2 = { b: uiEl('button', 'mn-new hidden'), hold: 0 }, showBannerNW = showBanner;
// 막 시작한 동안에는 고른 것의 이름만 크게 보인다. 다른 알림은 작게 옮긴다
showBanner = function(a, b, c){ if (performance.now() < NW2.hold && a !== NW2.title) return notify(b ? `${a} · ${b}` : a, 4); showBannerNW(a, b, c); };
function newsSeen(set){ try { if (set) localStorage.setItem('streetheat.news', NEWS_V); return localStorage.getItem('streetheat.news') === NEWS_V; } catch (e){ return true; } }
// 자유 모드로 시작해서 그 자리로 옮긴다. f가 [x, z, 바라볼 x, 바라볼 z]를 돌려준다
function newsGo(f, h, title, sub, then){
  closeUI(); HOOK.first = false; HOOK.tod = null; startGame(); STORY.on = false; TUT.on = false; const F = $('fade'), P = player; F.classList.add('on');
  NW2.title = title; NW2.hold = performance.now() + 6500; MS.cool = 240; EV.nextT = Math.max(EV.nextT, 200); setTimeout(() => { const q = f(); if (P.inCar) playerExitCar(false); if (q){ const s = { x: q[0], z: q[1] }; collideCircle(s, .4); P.pos.set(s.x, groundY(s.x, s.z), s.z); P.vx = P.vz = P.vy = 0; P.onGround = true; P.yaw = cam.yaw = Math.atan2(q[2] - s.x, q[3] - s.z); cam.pitch = .02; camSm = null; setWeather('clear'); clockSet(soilKey(s.x, s.z) || 'home', h); updateChunks(true); radarRefresh(true); const A = ABROAD.reduce((b, a) => Math.hypot(a.photo.x - s.x, a.photo.z - s.z) < Math.hypot(b.photo.x - s.x, b.photo.z - s.z) ? a : b); markVisit(A); saveLocal(); } setTimeout(() => { F.classList.remove('on'); showBanner(title, sub, 'win'); if (then) setTimeout(then, 500); }, 450); }, 500);
}
// 앞을 가리는 나무가 몇 그루인지: 들판 나무는 자리마다 정해져 있다 (48_fields.js의 나무 심는 규칙과 같다)
function newsTrees(x, z, tx, tz){
  const A = ABROAD.reduce((b, a) => Math.hypot(a.photo.x - x, a.photo.z - z) < Math.hypot(b.photo.x - x, b.photo.z - z) ? a : b), F = FIELD[A.key], L = Math.hypot(tx - x, tz - z), ux = (tx - x) / L, uz = (tz - z) / L; let c = 0; if (!F) return 0;
  fdScan(5, 15, 90, x, z, (i, j, px, pz) => { if (fdHash(i, j, 21) > F.d * clamp((fdNoise(px * .0085, pz * .0085) - .3) * 3.4, .06, 1.7)) return; const f = (px - x) * ux + (pz - z) * uz, s = Math.abs((px - x) * uz - (pz - z) * ux); if (f > -9 && s < 5 + Math.max(0, f) * .22) c += f < 40 ? 3 : 1; }); return c;
}
// 산을 바라보는 트인 들판. 해를 등지는 쪽을 먼저 고른다
function newsPeak(kind){
  const L = PEK.L.find(l => l.G.kind === kind), a0 = (9.6 - 6) / 12 * Math.PI; let b = null, bs = -1e9; for (let i = 0; i < 360; i++){ const a = i / 120 * 6.28319, far = 80 + Math.floor(i / 120) * 34, x = L.x + Math.sin(a) * (L.rx + far), z = L.z + Math.cos(a) * (L.r + far); if (!onLand(x, z, 40) || mountY(x, z) > -3 || gridAt(x, z, 30) || bldNear(x, z, []).length) continue; const s = Math.cos(a - a0) * 3 - newsTrees(x, z, L.x, L.z) * .7; if (s > bs){ bs = s; b = [x, z, L.x, L.z]; } } if (b){ const t = L.top || (L.top = peakTop(L)); WP = null; wpMarker.position.set(t.x, t.y, t.z); wpMarker.visible = true; } return b;
}
// 여럿이 모인 곳을 골라, 몇 걸음 떨어진 옆에서 바라본다
function newsHerd(kind){
  const H = HERDS.find(h => h.kind === kind && !h.pen); if (!H || !H.list.length) return null; const near = a => H.list.map(b => Math.hypot(a.x - b.x, a.z - b.z)).sort((p, q) => p - q), a = H.list.reduce((b, q) => near(q)[2] < near(b)[2] ? q : b), m = H.list.slice().sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z)).slice(0, 3), cx = m.reduce((s, q) => s + q.x, 0) / m.length, cz = m.reduce((s, q) => s + q.z, 0) / m.length; let b = null, bs = 1e9;
  for (let i = 0; i < 24; i++){ const g = i * .2618, x = a.x + Math.sin(g) * 15, z = a.z + Math.cos(g) * 15; if (!onLand(x, z, 10) || mountY(x, z) > -2 || gridAt(x, z, 10)) continue; const s = newsTrees(x, z, a.x, a.z) * 2 + Math.hypot(x - cx, z - cz) * .02 + Math.abs(Math.atan2(Math.sin(g + 1.9), Math.cos(g + 1.9))) * .4; if (s < bs){ bs = s; b = [x, z]; } }
  if (!b) return null; const dx = a.x - b[0], dz = a.z - b[1]; return [b[0], b[1], b[0] + dx + dz * .17, b[1] + dz - dx * .17];
}
// 새 장비와 사건을 바로 겪어 본다. 값은 받지 않는다
const newsAir = (k, u = -5, v = 4) => { const a = airOf(k); return [a.tx + u, a.tz + v, a.tx + u - 20, a.tz + v + 2]; };
function newsAtm(){ let b = null, bd = 1e9; for (const q of blocks) if (q.g === CITIES[0]) for (const a of blockProps(q)) if (a.k === 'atm' && !a.out){ const x = a.x + a.nx * 9, z = a.z + a.nz * 9, d = Math.hypot(a.x, a.z); if (d < bd && !bldNear(x, z, []).some(B => x > B.x0 - 2 && x < B.x1 + 2 && z > B.z0 - 2 && z < B.z1 + 2)){ bd = d; b = a; } } NW2.atm = b; return b ? [b.x + b.nx * 6, b.z + b.nz * 6, b.x, b.z] : null; }
// 새로 지은 명소: 누를 때마다 다음 나라로. [나라, 선 자리, 바라볼 곳, 시각]
const NEWS_LM = [['ru', 30, 62, 0, 0, 11], ['eg', 222, 78, 172, 30, 17.4], ['it', 44, 106, 0, 0, 10], ['jp', -66, 7, -14, 0, 18], ['in', 28, 92, 0, 0, 16.6], ['cn', 3, -40, 0, -104, 9], ['eu', 60, 96, 0, 0, 18.2], ['mx', 34, 78, 0, 0, 16], ['us', 34, 78, 0, 0, 17]];
function newsMark(){ const [k, a, b, c, d, h] = NEWS_LM[(NW2.lm = (NW2.lm ?? -1) + 1) % NEWS_LM.length], L = ABROAD.find(q => q.key === k).lm; newsGo(() => [L.x + a, L.z + b, L.x + c, L.z + d], h, L.name, '분홍 고리에서 찍으면 명소 엽서가 나와요'); }
// 이번에 나온 것
const newsCar = c => { c.everPlayer = true; enterVehicle(c); cam.yaw = c.yaw; camSm = null; };
const newsKit = (fk, x, z) => { const s = KIT.S.find(q => q.A.key === 'home' && q.fk === fk) || KIT.S.find(q => q.fk === fk); return s ? [s.x + x, s.z + z, s.x + x, s.z] : null; };
function newsSea(){ let x = 300; while (x < 900 && onLand(x, -40)) x += 6; NW2.sea = x; return [x - 14, -40, x + 30, -40]; }
const NEWS_N = [
  ['도망 비법 80가지', '전화 부스, 마네킹, 맨홀, 눈사람 방패까지. 목록에서 골라 가까운 곳으로 가요', '목록 보기', () => { closeUI(); HOOK.first = false; startGame(); STORY.on = false; TUT.on = false; setTimeout(openTricks, 400); }],
  ['바다로 나가기', '나라마다 국제 항구가 생겼어요. 요트, 고깃배, 화물선, 오리배를 타고 먼바다로 나가요', '타 보기', () => newsGo(() => { const q = PORTS.find(o => o.A.key === 'home') || PORTS[0], [dx, dz] = q.dir, u = q.bw + 22; return [q.ex + dx * u, q.ez + dz * u, q.ex + dx * (u + 20), q.ez + dz * (u + 20)]; }, 16.8, '국제 항구', '배 옆에 서서 타고, 곧장 앞으로 나가면 바다예요')],
  ['나라마다 새 시설 20곳', '지하철역, 백화점, 스카이 호텔, 워터파크. 지금은 야시장으로 가요', '가 보기', () => newsGo(() => newsKit('nmarket', 0, 27), 19.2, '야시장', '천막 지붕과 둥근 천막을 밟아 보세요')],
  ['군사 기지', '나라마다 전투기, 탱크, 미사일 기지, 해군 부두가 있어요. 먼저 군복부터 빌려 입어요', '가 보기', () => newsGo(() => newsKit('mbar', 18, 7.6), 10, '병영', '빨랫줄 옆에서 군복을 입으면 병사들이 막지 않아요')],
  ['마지막 한 명', '폭풍이 좁혀 오는 1분 라운드가 네 번이에요. 끝까지 남으면 이겨요', '해 보기', () => { closeUI(); pracGo(5); }],
  ['영화 같은 대화', '한탕과 스토리에서 인물이 눈앞에 서서 말해요. 여섯 편 가운데 골라요', '고르기', () => { closeUI(); HOOK.first = false; startGame(); STORY.on = false; TUT.on = false; setTimeout(openRelays, 400); }],
  ['둘이서', '친구 차에 같이 타고 콤비 점수를 쌓아요. 현금 수송차도 함께 털어요', '온라인 도시', () => { closeUI(); lobbyOpen('city'); }],
];
// 겨울 놀이: 2월 말까지
const newsStreet = (z = 236) => [9.5, z, 9.5, z - 20], NEWS_W = [
  ['겨울 축제', '광장에 스케이트장, 간식 수레, 하늘 썰매가 섰어요. 도장 열두 개를 모으면 겨울옷이 열려요', '가 보기', () => newsGo(() => [FEST.x - 5, FEST.z + 18, FEST.x - 4, FEST.z], 19.4, '겨울 축제', '얼음 위로 걸어 들어가면 바로 스케이트를 타요')],
  ['하늘 썰매', '루돌프가 끄는 썰매로 지붕마다 선물을 떨어뜨려요', '타 보기', () => newsGo(() => [FEST.pad[0] + 1, FEST.pad[1] + 2.5, FEST.pad[0], FEST.pad[1]], 18.1, '하늘 썰매', IS_TOUCH ? '상승 버튼으로 떠올라요' : 'Space로 떠올라요', giftStart)],
  ['스노보드', '눈 덮인 산을 깃발 사이로 내려와요. 공중에서 돌면 점수가 올라요', '타 보기', () => newsGo(() => [SKI.x, SKI.z + 9, SKI.x, SKI.z + 60], 14, '스키장', '깃발 사이로 지나가세요', () => boardOn(true))],
  ['눈싸움', '맨손으로 눈뭉치를 던져요. 시민이 맞받아 던지고 세 명이 항복하면 이겨요', '해 보기', () => newsGo(() => newsStreet(), 11, '눈싸움', '사람을 맞히면 눈싸움이 시작돼요', () => { swapWeapon('fists'); for (const [x, z] of [[7.2, 227], [12.4, 226.5], [13.5, 221], [10.8, 219]]){ const h = spawnHuman('civ', x, z, { route: false }); if (h) h.seed = .5; } })],
  ['얼음땡 눈싸움', '세 번 맞으면 눈사람이 돼요. 우리 편이 닿으면 풀려나요. 온라인에서도 열려요', '해 보기', () => { closeUI(); pracGo(4); }],
  ['새해맞이', '나라마다 진짜 자정에 불꽃이 올라요. 14초 뒤 자정을 미리 봐요', '미리 보기', () => newsGo(() => { const f = UPW.fountain || { x: 0, z: 0 }; return [f.x + 22, f.z + 34, f.x - 10, f.z - 30]; }, 22.5, '새해맞이 미리 보기', '하늘을 올려다보세요', () => { cam.pitch = .16; nyDemo(); })],
  ['눈 내린 도시', '바퀴 자국과 발자국이 눈에 남아요. 새로 만든 오토바이로 달려 보세요', '타 보기', () => newsGo(() => [2.4, 300, 2.4, 200], 16.6, '눈 내린 도시', '밤이 되면 나무와 길에 불이 켜져요', () => { const c = createCar('bike', 2.4, 300, Math.PI, { paint: '#b8301a' }); c.everPlayer = true; enterVehicle(c); cam.yaw = c.yaw; camSm = null; })],
];
const NEWS_L = [
  ['새 폭발과 소리', '불꽃과 연기, 총과 엔진 소리를 모두 새로 만들었어요. 로켓으로 빈 차를 날려 보세요', '해 보기', () => newsGo(() => [2, 246, 2, 200], 17.6, '새 폭발과 소리', '앞에 선 빈 차들을 맞혀 보세요', () => { const P = player; P.weapons.rpg = { clip: 1, ammo: Math.max(6, P.weapons.rpg ? P.weapons.rpg.ammo : 0) }; swapWeapon('rpg'); updateHUD(true); ['sedan', 'taxi', 'pickup', 'van', 'sports', 'suv'].forEach((k, i) => { if (CAR_T[k]) createCar(k, -4 + i % 3 * 5.4, 212 - Math.floor(i / 3) * 9, i * .7, {}); }); })],
  ['새 바다', '물결에 하늘이 비치고, 배가 지나간 자리에 물살이 남아요', '타 보기', () => newsGo(newsSea, 17.2, '새 바다', '해안을 따라 달려 보세요', () => newsCar(createCar('jetski', NW2.sea + 34, -40, 0, {})))],
  ['새로 꾸민 실내', '방마다 불빛이 번지고, 창밖에는 그 나라 하늘이 보여요', '가 보기', () => newsGo(() => { const s = SITES.find(q => q.A.key === 'cn' && (q.ik === 'arcade' || q.fk === 'arcade')), o = DOOR_OF.arcade; return s ? [s.x + o[0], s.z + o[1] + 1, s.x + o[0], s.z] : null; }, 19.5, '게임센터', '밖으로 나가면 밤거리예요', () => { const i = nearInter(); if (i) i.act(); })],
  ['심박수 3초', '들킨 짐을 들고 심사대에 서요. 심박수가 초록 칸일 때 대답하세요', '해 보기', () => newsGo(() => newsAir('eg'), 15.4, '이집트 공항', '심사관이 부르고 있어요', () => { HINTED.delete('bluff'); bluffAsk({ to: 'eg', place: '', what: '현금 $18,400', kinds: { cash: true, gun: false, goods: true }, fee: 300, drop: ['물건 놓고 가기', () => {}], lose: () => {}, pass: () => showBanner('통과했어요', '훔친 돈이나 밀수품을 들고 국경을 넘을 때마다 이런 심사를 만나요', 'win'), crash: n => { const a = airOf('eg'); crashThrough('eg', n, a.tx - 6, a.tz + 4); } }); })],
  ['어제의 나', '크게 달아난 기록이 다음 날 보스가 돼요. 지금은 정해진 전설과 겨뤄요', '만나기', () => newsGo(newsLegend, 16.8, lgName(legendOf('home')), '쏘거나 들이받아 차부터 세우세요', () => { const P = player, r = NW2.road; if (!P.weapons.smg) P.weapons.smg = { clip: WEAPONS.smg.clip, ammo: 150 }; swapWeapon('smg'); updateHUD(true); if (!r) return; const c = createCar('muscle', r.x, r.z, r.yaw, { paint: '#b8301a' }); c.everPlayer = true; enterVehicle(c); cam.yaw = c.yaw; camSm = null; const R = legendOf('home'); LGD.spot = { ...r, x: r.x + Math.sin(r.yaw) * 22, z: r.z + Math.cos(r.yaw) * 22 }; if (!LGD.B) lgStart(R, LGD.spot); const q = LGD.B && LGD.B.c; if (q) q.vx = q.vz = q.vF = 0; })],
  ['금고문 열기', '은행을 새로 지었어요. 드릴이 다 돌면 둥근 금고문이 열려요', '해 보기', () => newsGo(() => { const b = BANKS[0]; b.cd = 0; return [b.x + .7, b.z + 1.3, b.x, b.z - 6]; }, 11, '금고문 열기', '경찰이 몰려와요. 드릴이 끝날 때까지 버티세요', () => { const P = player, b = BANKS[0]; if (!P.weapons.smg) P.weapons.smg = { clip: WEAPONS.smg.clip, ammo: 150 }; swapWeapon('smg'); updateHUD(true); if (!HEIST.on) startHeist(b); P.armor = 100; updateHUD(true); if (HEIST.on) HEIST.t = HEIST.need - 6; })],
  ['견인 갈고리', '현금인출기를 통째로 뽑아 끌고 달려요', '해 보기', () => newsGo(newsAtm, 11, '견인 갈고리', IS_TOUCH ? '노란 동작 단추로 걸고 힘껏 달리세요' : 'C키로 걸고 힘껏 달리세요', () => { const a = NW2.atm; VRL.demo = gameT + 300; if (!a) return; const c = createCar('muscle', a.x + a.nx * 9, a.z + a.nz * 9, Math.atan2(a.nx, a.nz), { paint: '#b8301a' }); c.everPlayer = true; enterVehicle(c); cam.carLook = Math.PI * .86; cam.carLookT = 5; cam.yaw = c.yaw + cam.carLook; cam.pitch = -.2; camSm = null; })],
  ['누명 다트와 생중계', '별 세 개로 쫓기면 뉴스 헬기가 떠요. 다트로 별을 떠넘기세요', '해 보기', () => newsGo(() => [1.6, 120, 1.6, 0], 17.2, '전국 생중계', '행인을 다트로 맞히면 별 두 개가 넘어가요', () => { const P = player; if (!P.weapons.dart) P.weapons.dart = { clip: 1, ammo: 5 }; swapWeapon('dart'); addHeat(12, 3); updateHUD(true); })],
  ['지금 가장 뜨거운 나라', '난전지로 바로 가요. 하늘이 붉고 보상이 가장 커요', '가 보기', () => { const k = hotSpot().k, h = timeAt(k), G = GRIDS.find(g => k === 'home' ? g === CITIES[0] : g.abroad === k); newsGo(() => { const r = newsRoad(G); return r ? [r.x, r.z, r.x + Math.sin(r.yaw), r.z + Math.cos(r.yaw)] : [G.cx, G.cz, G.cx, G.cz + 1]; }, h, `난전지 ${nameOf(k)}`, `보상 ${heatMul(k).toFixed(1)}배. 미니맵 둘레의 눈금이 Heat예요`); }],
  ['새로 지은 명소', '철탑, 경기장, 석상, 성당까지 열세 나라의 명소를 다시 지었어요. 누를 때마다 다른 나라로 가요', '보러 가기', newsMark],
  ['밤의 암시장', '나라마다 하나뿐인 밀수품을 사서 먼 나라에 팔아요', '가 보기', () => newsGo(() => { const q = BD.deals.find(d => d.k === 'jp'), a = airOf('jp'); return q ? [q.x, q.z + 3.4, q.x, q.z] : [a.tx, a.tz + 20, a.tx, a.tz]; }, 21.4, '일본 암시장', '새벽 5시까지 열어요')],
];
// 전설과 한 줄로 설 길: 바로 앞에 60m가 곧게 뚫린 곳
function newsRoad(G, curb){ for (let i = 0; i < 60; i++){ const q = randomRoadSpot(0, 150, G.cx, G.cz, curb); if (q && !q.hw && gridAt(q.x, q.z, 0) && hasLOS(q.x, 1.5, q.z, q.x + Math.sin(q.yaw) * 70, 1.5, q.z + Math.cos(q.yaw) * 70)) return q; } return null; }
function newsLegend(){ delete LGD.beat.home; lgEnd(false); const r = NW2.road = newsRoad(CITIES[0]); return r ? [r.x, r.z, r.x + Math.sin(r.yaw), r.z + Math.cos(r.yaw)] : null; }
function openNews(){
  if (!player) return; newsSeen(true); NW2.b.classList.remove('dot'); const L = uiSheet('svc', '새로 나온 것'); $('shopMoney').textContent = '누르면 바로 해 볼 수 있어요'; for (const [n, d, r, f] of NEWS_N) L.append(uiRow(n, d, r, false, f)); if (SEA.k === 'winter') L.append(uiEl('h3', '', '겨울 놀이 · 2월 말까지'), ...NEWS_W.map(([n, d, r, f]) => uiRow(n, d, r, false, f)));
  L.append(uiEl('h3', '', '지난번에 나온 것'), ...NEWS_L.map(([n, d, r, f]) => uiRow(n, d, r, false, f)), uiRow('산 오르기', '눈 덮인 산을 걸어서 꼭대기까지. 깃발에 닿으면 $3,000', '가 보기', false, () => newsGo(() => newsPeak('fuji'), 9.4, '산 오르기', '붉은 빛기둥이 선 꼭대기까지 걸어 올라가요')),
    uiRow('총 사다리', '대전에서 쓰러뜨릴 때마다 다음 총으로 바뀌어요', '해 보기', false, () => { closeUI(); pracGo(3); }),
    uiRow('봇과 연습', '방식과 대전장을 골라 4분짜리 새 판부터 시작해요', '고르기', false, () => { closeUI(); lobbyOpen('arena'); }),
    uiRow('초원의 동물', '코끼리, 기린, 얼룩말이 풀을 뜯다가 총소리에 달아나요', '가 보기', false, () => newsGo(() => newsHerd('elephant'), 9, '초원의 동물', '가까이 가면 걷는 모습까지 보여요')));
}
if (ED === 'game'){ const b = NW2.b; b.type = 'button'; b.id = 'bNew'; b.textContent = '새로 나온 것'; b.classList.toggle('dot', !newsSeen()); b.addEventListener('click', openNews); $('menu').querySelector('.mn').append(b); const t = setInterval(() => { if (!$('bPlay').disabled){ b.classList.remove('hidden'); clearInterval(t); } }, 200); }
