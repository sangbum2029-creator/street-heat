// =================== 살아 있는 세상: AI 라이벌, 지명수배판, 10분마다 바뀌는 일, 사열 잠입과 돈총, 재미 지표 ===================
const RV = { cur: null, next: 55, sc: {}, names: ['번개 자매', '회색 여우', '왼손잡이 조', '심야 택배단', '파란 우산'] }, C_BILL = col(0x7fb58a);
const bankNear = (p, a, b) => { let best = null, bd = b; for (const q of BANKS){ const d = Math.hypot(q.x - p.x, q.z - p.z); if (d > a && d < bd){ bd = d; best = q; } } return best; };
// ---------- AI 라이벌: 접속한 사람이 적으면 근처 은행을 털고 달아난다. 차를 부수면 그 돈을 가로챈다 ----------
function rivalStart(){
  const p = nowPos(), b = bankNear(p, 70, 900); if (!b) return false; const s = randomRoadSpot(12, 90, b.x, b.z); if (!s) return false; const c = createCar(pick(['muscle', 'sports', 'super']), s.x, s.z, s.yaw, { paint: pick(['#1c6f6b', '#6a4a9c', '#d08a1e', '#2a4f8a']), occupants: 2 }); startAIFromSpot(c, s); c.ai.fast = 999; c.vF = 14; c.hp = c.maxHp = 420; c.story = true;
  const n = Math.round(RR(5, 13)) * 1000; RV.cur = { c, name: pick(RV.names), n, t: 110, key: b.key || 'home', tag: 0 }; showBanner(`AI 라이벌: ${RV.cur.name}`, `${b.name}에서 ${won(n)}을 들고 달아나요`, 'streak'); sfx('star'); return true;
}
function rivalFrame(dt){
  const R = RV.cur, P = player; if (!R){ if (STORY.on || REC.on || MS.active || HEIST.on || ROOM.cur || P.dead || EV.cur || JAIL.on || (NET.on && NET.peers.size >= 3)) return; RV.next -= dt; if (RV.next <= 0) RV.next = rivalStart() ? RR(150, 260) : 25; return; }
  const c = R.c, p = nowPos(), d = Math.hypot(c.x - p.x, c.z - p.z); R.t -= dt; R.tag -= dt; if (c.ai) c.ai.fast = 9; if (R.tag <= 0 && d < 140 && !c.dead){ R.tag = 1.1; popText(c.x, c.y + 2.9, c.z, `AI ${R.name} ${won(R.n)}`, '#ffdf8a'); if (rand() < .3) for (let k = 0; k < 4; k++) FXN.emit(c.x, c.y + 1.2, c.z, RR(-2, 2), RR(1, 3), RR(-2, 2), RR(1.4, 2.6), .22, .2, C_BILL, .95, 1.6, 1.2); }
  if (c.dead){ RV.cur = null; c.story = false; if (d < 160){ bagPut(c.x + 2, c.z + 2, R.n, R.key, `${R.name}의 돈가방이 떨어졌어요`); achieve('rival'); dailyEvent('rival', 1); } return; }
  if (R.t <= 0 || !cars.includes(c)){ RV.cur = null; c.story = false; if (c.ai) c.ai.fast = 0; RV.sc[R.name] = (RV.sc[R.name] || 0) + R.n; notify(`${J(R.name, '이')} ${won(R.n)}을 들고 사라졌어요`, 3); boardDirty(); }
}
function bagPut(x, z, n, key, msg){ const q = { x, z }; landClamp(q, 1); collideCircle(q, .5); bagAt(q.x, q.z, n, key); if (msg) showBanner(msg, '차에서 내려 가까이 가면 주워요', 'win'); }
const netRadarLV = netRadar;
netRadar = function(dot){ netRadarLV(dot); if (RV.cur && !RV.cur.c.dead) dot(RV.cur.c.x, RV.cur.c.z, '#e8a317', 5.5, true); if (LOOT.bag) dot(LOOT.bag.x, LOOT.bag.z, '#ffdf8a', 5.5, true); };
ACH.push(['rival', '가로채기', 'AI 라이벌의 돈가방 빼앗기'], ['gun$', '돈비를 내린 사람', '사열대 금고에서 돈총 꺼내기'], ['parade', '오백한 번째 병사', '군대 사열에 섞여 숨기']);
// ---------- 지명수배판: 나라별 최고 기록. 서버가 있으면 모든 사람의 기록, 없으면 내 기록과 AI 라이벌 ----------
const TOP = { L: {}, signs: [] };
function boardDirty(){ for (const s of TOP.signs) s.dirty = true; }
function paintWanted(q, W, H, k){
  q.fillStyle = '#efe4c8'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1c1a17'; q.lineWidth = 7; q.strokeRect(12, 12, W - 24, H - 24); q.fillStyle = '#b8301a'; q.fillRect(12, 12, W - 24, 86); q.fillStyle = '#fff8ea'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `400 58px ${BHS}`; q.fillText('지명수배', W / 2, 58);
  const mine = WASH.best[k] ? [{ n: NET.name, v: WASH.best[k], me: 1 }] : [], net = (TOP.L[k] || []).map(r => ({ n: nfilter(r.n), v: r.v })), ai = net.length ? [] : Object.entries(RV.sc).map(([n, v]) => ({ n: `${n} (AI)`, v })), L = [...net, ...mine, ...ai].sort((a, b) => b.v - a.v).filter((r, i, a) => a.findIndex(o => o.n === r.n) === i).slice(0, 3); q.fillStyle = '#1c1a17'; q.font = `700 25px ${NSK}`; q.fillText(`${J(nameOf(k), '을')} 가장 크게 턴 사람`, W / 2, 128);
  if (!L.length){ q.font = `400 38px ${BHS}`; q.fillText('아직 아무도 없어요', W / 2, H / 2 + 10); q.font = `700 24px ${NSK}`; q.fillStyle = '#645c4e'; q.fillText('첫 번째로 이름을 올려 보세요', W / 2, H / 2 + 58); return; }
  L.forEach((r, i) => { const y = 192 + i * 104; q.fillStyle = i ? '#d9cba6' : '#ffdf8a'; q.fillRect(34, y - 40, W - 68, 88); q.fillStyle = '#5a5143'; q.beginPath(); q.arc(82, y - 6, 20, 0, 7); q.fill(); q.beginPath(); q.ellipse(82, y + 40, 32, 24, 0, Math.PI, 0); q.fill(); q.fillStyle = '#1c1a17'; q.textAlign = 'left'; fitText(q, r.n, 130, y - 12, W - 180, 34, BHS, '400'); q.fillStyle = '#b8301a'; q.font = `400 34px ${BHS}`; q.fillText(won(r.v), 130, y + 26); q.textAlign = 'center'; });
}
function buildBoards(){
  const g = new GeoBuilder(); for (const a of AIRPORTS){ const A = ABROAD.find(q => q.apObj === a), k = A ? A.key : a.home ? 'home' : null; if (!k) continue; const x = a.tx - 2.5, z = a.tz + 17; gBox(g, 3.1, 4.1, .16, x, 2.45, z, 0x54402c); for (const s of [-1, 1]) gBox(g, .16, 4.5, .16, x + s * 1.6, 2.25, z, 0x3a2c1e); gBox(g, 3.6, .14, .7, x, 4.6, z, 0x3a2c1e); xbox(x - 1.7, x + 1.7, z - .2, z + .2, 4.5);
    for (const s of [-1, 1]){ const S = { x, y: 2.45, z: z + s * .1, ry: s > 0 ? 0 : Math.PI, w: 2.9, h: 3.9, pw: 400, ph: 540, far: 90, paint: (q, W, H) => paintWanted(q, W, H, k) }; REC.signs.push(S); TOP.signs.push(S); } }
  const m = new THREE.Mesh(g.build(), LM_MAT); m.castShadow = true; scene.add(m);
}
function topLoad(){ if (!netWeb()) return; fetch('/api/top').then(r => r.ok ? r.json() : null).then(d => { if (d && typeof d === 'object'){ TOP.L = d; boardDirty(); } }).catch(() => {}); }
const onWashLV = onWash;
onWash = function(from, to, got){ onWashLV(from, to, got); dailyEvent('wash', 1); boardDirty(); netSend({ t: 'wash', k: from, v: got }); setTimeout(topLoad, 1500); };
// ---------- 10분마다 바뀌는 일: 시계만 보고 정해서 온라인에서도 모두 같다 ----------
const EVT = { slot: 0, on: null, left: 0, told: '' }, EVK = [['vault', '금고가 두 배', '4분 동안 금고 돈이 두 배예요'], ['strike', '세관 파업', '4분 동안 아무 짐도 검사하지 않아요'], ['rate', '환전 우대', '4분 동안 입금 수수료가 없어요'], ['bounty', '현상금 사냥', '별 5개로 90초를 버티면 $8,000을 받아요']];
function evtFrame(dt){
  const now = Date.now(), slot = Math.floor(now / 600000), into = now % 600000, k = EVK[Math.floor(mulberry32(slot * 7919 + 13)() * EVK.length)]; EVT.on = into < 240000 ? k[0] : null; EVT.left = Math.max(0, 240 - into / 1000); if (EVT.on && EVT.slot !== slot && !STORY.on && !REC.on && !TUT.on && !JAIL.on){ EVT.slot = slot; EVT.hold = 0; showBanner(k[1], k[2], 'streak'); }
  if (EVT.on === 'bounty' && W.stars >= 5 && !player.dead){ EVT.hold = (EVT.hold || 0) + dt; if (EVT.hold > 90){ EVT.hold = -1e9; player.money += 8000; showBanner('현상금 획득', '별 5개로 버텼어요 · +$8,000', 'win'); sfx('mission'); updateHUD(true); } }
}
const startHeistLV = startHeist, inspectLV = inspect;
startHeist = function(b){ const was = HEIST.on; startHeistLV(b); if (!was && HEIST.on && EVT.on === 'vault'){ HEIST.cash *= 2; notify('지금은 금고 돈이 두 배예요', 3); } };
inspect = function(to, place, pass, crash){ if (EVT.on === 'strike'){ notify('세관이 파업 중이라 그냥 지나가요', 3); return pass(false); } return inspectLV(to, place, pass, crash); };
// ---------- 사열 잠입: 군복을 입고 대열에 서면 경찰이 못 알아본다. 사열대 금고에는 돈총이 있다 ----------
WEAPONS.cash = { name: '돈총', dmg: 3, rate: .11, clip: 60, start: 240, spread: .05, range: 34, auto: true, hold: 'pistol', len: .2, snd: null, muzzle: .3, silent: true, rec: [.004, .2, .05], d: '돈을 뿌리면 시민도 경찰도 주우러 가요' }; WORDER.push('cash');
GUN_GEO.cash = gunOf([[.09, .11, .26, 0, .06, .12, 0xc9972e], [.07, .02, .2, 0, .125, .12, 0x7fb58a], [.1, .06, .05, 0, .07, .27, 0x1b1d22], [.04, .13, .05, 0, -.04, .01, 0x2a2c30, .2]]);
const PR = { fit: false, in: false, F: null, t: 0, got: false };
const playerShootLV = playerShoot;
playerShoot = function(w){ playerShootLV(w); if (player.cur !== 'cash') return; const P = player; if (P.money >= 20) P.money -= 20; camera.getWorldDirection(_v1); const fx = _v1.x, fz = _v1.z, x = P.pos.x + fx * 11, z = P.pos.z + fz * 11; for (let k = 0; k < 5; k++) FXN.emit(P.pos.x + fx * .8, P.pos.y + 1.45, P.pos.z + fz * .8, fx * RR(6, 15) + RR(-2, 2), RR(1.5, 4.5), fz * RR(6, 15) + RR(-2, 2), RR(1.6, 3), .24, .22, C_BILL, 1, 3.4, .9);
  for (const h of humans){ if (h.dead || h.president || h.mission === 'room') continue; const p = h.group.position, dx = p.x - P.pos.x, dz = p.z - P.pos.z, d = Math.hypot(dx, dz); if (d < 30 && (dx * fx + dz * fz) / (d || 1) > .55 && !(h.lure > 0)){ h.lure = 6; h.lx = x + RR(-3, 3); h.lz = z + RR(-3, 3); if (h.kind === 'cop' && h.hostile){ h.hostile = false; h.wasCop = true; } h.state = 'loiter'; h.home = { x: h.lx, z: h.lz }; h.goal = { x: h.lx, z: h.lz }; h.idleT = 6; h.anim.aim = 0; h.anim.panic = false; h.anim.handsUp = false; if (rand() < .4) popText(p.x, 2.3, p.z, pick(['돈이다!', '내 거야!', '비켜요!', '진짜 돈이에요?']), '#ffdf8a'); } } };
const updateHumanLV = updateHuman;
updateHuman = function(h, dt, i){ if (h.lure > 0 && !h.dead){ h.lure -= dt; h.annoy = 0; h.idleT = 6; if (h.lure <= 0){ if (h.kind === 'cop'){ h.state = 'walk'; if (W.stars > 0 && h.wasCop) setHostile(h); else assignRoute(h); } else if (h.kind === 'civ'){ h.state = 'walk'; assignRoute(h); } } else dt *= 2.2; } return updateHumanLV(h, dt, i); };
function buildParade(){
  const seen = new Set(); for (const F of FORMS){ if (seen.has(F.A.key)) continue; seen.add(F.A.key); const hw = F.cols * F.sp / 2, hd = F.rows * F.sp / 2, x = F.x + hw + 5, z = F.z; addInter(x, z - 4, () => PR.fit ? '군복 벗기' : '군복 훔쳐 입기', () => { PR.fit = !PR.fit; if (PR.fit) wearOutfit({ n: '군복', ...LOOKS36.army(), hair: '#3d4a2a' }); else wearOutfit(OUTFITS.find(o => o.n === PR.old) || OUTFITS[0]); sfx('whoosh'); notify(PR.fit ? '대열 안에 서 있으면 경찰이 못 알아봐요' : '원래 옷으로 갈아입었어요', 3.5); }, 0x9be27a, 2.4);
    if (['home', 'jp', 'eg', 'us'].includes(F.A.key)) addInter(F.x + 9, F.z - hd - 8, () => player.weapons.cash ? '사열대 금고 (비었어요)' : '사열대 금고 열기', () => { if (player.weapons.cash) return notify('이미 돈총을 꺼냈어요', 2); if (!PR.fit){ notify('군복이 아니라서 들켰어요!', 3); addHeat(12, 3); return; } player.weapons.cash = { clip: 60, ammo: 240 }; swapWeapon('cash'); achieve('gun$'); showBanner('돈총', '쏘면 돈이 날려요. 한 발에 $20이에요', 'win'); sfx('mission'); saveLocal(); }, 0xffd84a, 2.6); }
}
function paradeFrame(dt){
  const P = player; PR.t -= dt; if (PR.t > 0) return; PR.t = .3; let F = null; if (PR.fit && !P.inCar && !P.dead && !ROOM.cur) F = FORMS.find(f => f.vis && Math.abs(f.x - P.pos.x) < f.cols * f.sp / 2 + 1.5 && Math.abs(f.z - P.pos.z) < f.rows * f.sp / 2 + 1.5); PR.F = F; const inn = !!F; if (inn !== PR.in){ PR.in = inn; if (inn){ notify('대열에 섞였어요. 가만히 있으면 수배가 빨리 풀려요', 3); if (W.stars > 0) achieve('parade'); } } if (inn && W.stars > 0 && Math.hypot(P.vx, P.vz) < 2.2){ SEE.k = .05; W.escT += .9; for (const h of humans) if (h.kind === 'cop' && h.hostile && !h.dead){ h.hostile = false; h.state = 'walk'; h.anim.aim = 0; h.anim.hold = null; assignRoute(h); } }
}
const wearOutfitLV = wearOutfit;
wearOutfit = function(o){ if (o && o.n !== '군복'){ PR.old = o.n; PR.fit = false; } wearOutfitLV(o); };
// ---------- 오늘의 도전에 새 할 일 ----------
DAILY_POOL.push({ id: 'wash', n: '훔친 돈 다른 나라에서 입금', goal: 1, r: 3000 }, { id: 'rival', n: 'AI 라이벌 돈가방 빼앗기', goal: 1, r: 2000 }, { id: 'cross', n: '국경 3번 넘기', goal: 3, r: 1500 }, { id: 'photo', n: '사진 엽서 찍기', goal: 1, r: 800 }, { id: 'jail', n: '유치장에 다녀오기', goal: 1, r: 700 });
const onCrossLV = onCross;
onCross = function(a, b){ onCrossLV(a, b); dailyEvent('cross', 1); MET.left = 1; };
// ---------- 재미 지표 세 가지: 처음 30초 안의 행동, 첫 출국, 쓰러지거나 잡힌 뒤 5초 안에 다시 움직임. 이름이나 주소는 보내지 않는다 ----------
const MET = { t: 0, act: 0, left: 0, down: 0, back: 0, wait: 0, sent: false };
function metFrame(dt){
  MET.t += dt; const P = player; if (!MET.act && MET.t < 30 && ((P.inCar && Math.abs(P.car.vF) > 3) || gameT - lastPlayerShotT < .5 || (!P.onGround && P.vy > 1))) MET.act = 1; const busy = P.dead || JAIL.on; if (busy && !MET.busy){ MET.down++; MET.wait = 0; } if (!busy && MET.busy) MET.wait = 5; if (MET.wait > 0){ MET.wait -= dt; const mv = moveInput(); if (mv.m > .2 || inp.fire || inp.carPress){ MET.back++; MET.wait = 0; } } MET.busy = busy;
}
function metSend(){ if (MET.sent || MET.t < 5 || !netWeb()) return; MET.sent = true; try { navigator.sendBeacon('/api/metric', JSON.stringify({ act: MET.act, left: MET.left, down: Math.min(99, MET.down), back: Math.min(99, MET.back) })); } catch (e){} }
addEventListener('pagehide', metSend);
const extrasInitLV = extrasInit;
extrasInit = function(d){ extrasInitLV(d); buildBoards(); buildParade(); topLoad(); if (d && d.rv) RV.sc = d.rv; };
const extraSnapLV = extraSnap;
extraSnap = function(){ return { ...extraSnapLV(), rv: RV.sc }; };
const updateExtrasLV = updateExtras;
updateExtras = function(dt){ updateExtrasLV(dt); guard('라이벌', () => rivalFrame(dt)); guard('이벤트', () => evtFrame(dt)); guard('사열', () => paradeFrame(dt)); guard('지표', () => metFrame(dt)); };
GUIDE.push(['AI 라이벌과 이벤트', '가끔 AI 라이벌이 근처 은행을 털고 달아나요. 지도에 주황 점으로 보여요. 차를 부수면 돈가방을 가로챌 수 있어요. 10분마다 금고 두 배, 세관 파업, 환전 우대, 현상금 가운데 하나가 4분 동안 열려요.'], ['사열 잠입', '연병장 옆에서 군복을 입고 대열 안에 서면 경찰이 못 알아봐요. 우리나라, 일본, 이집트, 미국의 사열대 금고에는 숨은 무기인 돈총이 있어요.']);
TIPS.push('AI 라이벌의 차를 부수면 돈가방을 가로챌 수 있어요.', '군복을 입고 군대 대열에 서면 수배가 빨리 풀려요.');
