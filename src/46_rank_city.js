// =================== 도시 곳곳의 AI 추천 순위: 정류장 포스터, 옥상 광고판, 식당 벽, 항공권, 순위 소식 ===================
// 추천 거리와 같은 자료(data/genrank.json)를 써요. 순위가 보이는 곳에는 늘 출처와 측정한 주를 함께 적어요.
const rankOk = k => REC.d && REC_AT[k] ? REC.d.cats.map((c, i) => i).filter(i => recList(k, i)) : [];
const rankAt = (k, key) => { if (!REC.d || !REC_AT[k]) return -1; const i = REC.d.cats.findIndex(c => c.key === key); return i >= 0 && recList(k, i) ? i : -1; };
const rankSrcText = (k, L) => `${REC.d.sample ? '예시 데이터 · ' : ''}출처: GenRank.com ${REC_AT[k].at} · ${recWeek(L.week).slice(EN ? 0 : 6)} 측정`;
const rankKey = A => A === undefined || A === null ? 'home' : typeof A === 'string' ? A : A.key;

// ---------- 그리기: 종이에 1, 2, 3위 ----------
function paintRank(q, W, H, k, i, tall){
  const c = REC.d.cats[i], L = recList(k, i); q.fillStyle = '#f5eedd'; q.fillRect(0, 0, W, H); q.textAlign = 'left';
  const m = W * .06, hd = tall ? H * .3 : H * .27; q.fillStyle = '#b8301a'; q.fillRect(0, 0, W, hd); q.fillStyle = '#fff8ea';
  if (tall){ artFit(q, `${REC_AT[k].ask}로 물으면 AI가`, m, H * .075, W * .88, H * .052); artFit(q, '추천하는 이름', m, H * .135, W * .88, H * .052); artFit(q, c.name, m, H * .225, W * .88, H * .1, true); }
  else { artFit(q, `AI가 추천한 ${c.name}`, m, hd * .54, W * .6, hd * .52, true); q.textAlign = 'right'; artFit(q, `${REC_AT[k].ask}로 물은 순위`, W - m, hd * .56, W * .26, hd * .3); q.textAlign = 'left'; }
  const y0 = hd + (H - hd) * (tall ? .14 : .2), dy = (H - hd) * (tall ? .25 : .25);
  L.top.slice(0, 3).forEach((x, n) => { const y = y0 + n * dy, s = Math.min(dy * .56, H * .13); q.fillStyle = n ? '#1c1a17' : '#b8301a'; q.textAlign = 'left'; artFit(q, String(n + 1), m, y, W * .1, s * 1.15, true); q.fillStyle = '#1c1a17'; artFit(q, x.name, m + W * (tall ? .13 : .07), y - (x.read && tall ? s * .22 : 0), W * (tall ? .76 : x.read ? .5 : .8), s * (n ? .86 : 1), !n);
    if (x.read){ q.fillStyle = '#645c4e'; if (tall) artFit(q, x.read, m + W * .13, y + s * .52, W * .76, s * .42); else { q.textAlign = 'right'; artFit(q, x.read, W - m, y, W * .3, s * .56); } } });
  q.textAlign = 'left'; q.fillStyle = '#1c1a17'; q.fillRect(m, H * (tall ? .905 : .885), W - m * 2, H * .005); q.fillStyle = '#645c4e'; artFit(q, rankSrcText(k, L), m, H * (tall ? .945 : .94), W * .88, H * (tall ? .036 : .06));
}
// 순위가 없는 나라나 아직 받지 못했을 때는 추천 거리를 알리는 포스터
function paintInvite(q, W, H, tall){
  q.fillStyle = '#b8301a'; q.fillRect(0, 0, W, H); q.fillStyle = '#fff8ea'; q.textAlign = 'left'; const T = PAGE_SOLO ? tall ? ['심사관 앞에서는', '심박수를', '지키세요'] : ['심사관 앞에서는', '심박수를 지키세요'] : tall ? ['떠나기 전에', '추천 거리를', '걸어 보세요'] : ['떠나기 전에', '추천 거리를 걸어 보세요'];
  T.forEach((t, i) => artFit(q, t, W * .08, H * (tall ? .2 + i * .14 : .3 + i * .3), W * .84, H * (tall ? .12 : .24), true)); artFit(q, PAGE_SOLO ? '초록 칸일 때 대답하면 그냥 지나가요' : '일본, 미국, 우리나라 세 곳에 있어요', W * .08, H * (tall ? .72 : .84), W * .84, H * (tall ? .05 : .09));
}
// 식당 벽에 거는 순위판
function rankBoard(q, W, H, k, key){ let i = rankAt(k, key); if (i < 0) i = rankOk(k)[0] ?? -1; if (i < 0){ const A = roomA(); return paperBoard(q, W, H, `${A.name}에서 가 볼 곳`, [[A.lm && A.lm.k !== 'none' ? A.lm.name : A.desc], ...A.cities.slice(0, 2).map(c => [c.name])]); } paintRank(q, W, H, k, i, false); }

// ---------- 정류장 포스터와 옥상 광고판 ----------
const RANKP = { list: [], done: false, it: null, near: null, t: 0 };
const rankHash = (x, z) => Math.abs(Math.round(x / 80) * 7 + Math.round(z / 80) * 13);
const rankFor = (k, x, z) => { const L = rankOk(k); return L.length ? L[rankHash(x, z) % L.length] : -1; };
function rankPosters(){
  if (RANKP.done) return; RANKP.done = true;
  for (const s of CITY.stops || []){ const k = rankKey(s.g && s.g.abroad), p = { x: s.x, z: s.z, k }; RANKP.list.push(p);
    const paint = (q, W, H) => { const i = rankFor(k, s.x, s.z); if (i < 0) paintInvite(q, W, H, true); else paintRank(q, W, H, k, i, true); };
    REC.signs.push({ x: s.x - .86, y: 1.52, z: s.z - 1, ry: 0, w: 1.5, h: 2, pw: 384, ph: 512, paint, far: 80 }, { x: s.x + .86, y: 1.52, z: s.z - 1.1, ry: Math.PI, w: 1.5, h: 2, pw: 384, ph: 512, paint, far: 80 }); }
  for (const b of CITY.roofs || []) REC.signs.push({ x: b.x, y: b.y, z: b.z, ry: b.ry, w: 11, h: 4.8, pw: 880, ph: 384, far: 240, paint: (q, W, H) => { const k = rankKey(b.g && b.g.abroad), i = rankFor(k, b.x + 40, b.z); if (i < 0) paintInvite(q, W, H, false); else paintRank(q, W, H, k, i, false); } });
  if (!PAGE_SOLO) RANKP.it = addInter(1e6, 1e6, () => { const p = RANKP.near, i = p ? rankFor(p.k, p.x, p.z) : -1; return i < 0 ? '추천 거리로 가기' : `${REC.d.cats[i].name} 순위 자세히 보기`; }, () => { const p = RANKP.near; if (!p) return; const i = rankFor(p.k, p.x, p.z); if (i < 0) return recStart(REC_AT[p.k] ? p.k : 'home'); rankOpen(p.k, i); }, 0xffb347, 2.4);
}
function rankFrame(dt){
  RANKP.t -= dt; if (RANKP.t > 0 || !RANKP.it) return; RANKP.t = .3; const P = player; let best = null, bd = 12; if (!P.inCar && !ROOM.cur) for (const s of RANKP.list){ const d = Math.hypot(s.x - P.pos.x, s.z + .3 - P.pos.z); if (d < bd){ bd = d; best = s; } }
  if (best === RANKP.near) return; RANKP.near = best; const it = RANKP.it; it.x = best ? best.x : 1e6; it.z = best ? best.z + .3 : 1e6; if (it.ring) it.ring.position.set(it.x, best ? groundY(it.x, it.z) + .2 : 0, it.z);
}
// ---------- 순위 자세히 보기, 순위 소식 ----------
function rankOpen(k, i){
  const c = REC.d.cats[i], L = recList(k, i), B = recPanel(`${REC_AT[k].at}에서 ${REC_AT[k].ask}로 물었을 때`, `AI가 추천한 ${c.name}`, true); B.append(recList5(k, i)); const fact = recFacts(k, c, L); if (fact) B.append(recEl('p', 'rp-p mark', fact));
  if (L.q) B.append(recLink('rp-l', `AI에게 물은 말 가운데 하나: “${L.q.text}”`, recUrl(k, 'q', L.q.slug))); const g = recEl('button', 'rp-go', `${REC.sites[k] ? REC.sites[k].A.name : '우리나라'} 추천 거리로 가기`); g.onclick = () => { closeUI(); recStart(k); }; B.append(g); const x = recEl('button', 'rp-sub', '닫기'); x.onclick = () => closeUI(); B.append(x); recSource(k, L, c.key);
}
// 지난 측정과 견주어 오르내린 이름. 많이 움직인 순서
function rankMoves(){
  const out = []; for (const k of ['home', 'jp', 'us']) for (const i of rankOk(k)) if (recHad(recList(k, i))) for (const x of recList(k, i).top.slice(0, 8)){ const up = x.was == null ? 0 : x.was - x.rank; if (x.was == null || up) out.push({ k, i, x, up, w: x.was == null ? 1.5 + (9 - x.rank) * .3 : Math.abs(up) + (9 - x.rank) * .2 }); }
  return out.sort((a, b) => b.w - a.w);
}
function rankNews(){
  const M = rankMoves(), B = recPanel('가장 최근 측정과 그 전 측정을 견줘 봤어요', '순위 소식'); if (!REC.d){ B.append(recEl('p', 'rp-p', recNote())); } else if (!M.length) B.append(recEl('p', 'rp-p', '지난 측정과 달라진 순위가 없어요.'));
  for (const k of ['home', 'jp', 'us']){ const L = M.filter(m => m.k === k).slice(0, 5); if (!L.length) continue; B.append(recEl('h3', 'rp-h3', `${REC_AT[k].at}에서 달라진 이름`)); const U = recEl('ul', 'rp-u');
    for (const m of L){ const li = recEl('li'), t = m.x.was == null ? `새로 ${m.x.rank}위` : `${m.x.was}위에서 ${m.x.rank}위로`; li.append(recEl('span', '', REC.d.cats[m.i].name), recLink('', m.x.name + (m.x.read ? ` (${m.x.read})` : ''), recUrl(k, 'e', m.x.slug)), recEl('b', m.x.was == null || m.up > 0 ? 'up' : 'dn', t)); U.append(li); } B.append(U); }
  const x = recEl('button', 'rp-go', '닫기'); x.onclick = () => closeUI(); B.append(x); const k = M.length ? M[0].k : null; recSource(k || 'home', k ? recList(k, M[0].i) : null);
}
// ---------- 항공권 한 줄, 텔레비전, 휴대폰 ----------
function rankLine(key){ const L = rankOk(key); if (!L.length) return null; const s = uiEl('span', 'ai'); s.append(uiEl('i', '', `${REC.d.sample ? '예시 · ' : ''}AI 추천 1위`), L.slice(0, 2).map(i => { const x = recList(key, i).top[0]; return `${REC.d.cats[i].name} ${x.name}${x.read ? ` (${x.read})` : ''}`; }).join(', ')); return s; }
function rankSource(){ const ks = ['home', 'jp', 'us'].filter(k => rankOk(k).length); if (!ks.length) return null; const p = uiEl('p'), a = recLink('', '출처: GenRank.com', 'https://www.genrank.com'); p.append(a, ` ${ks.map(k => `${REC_AT[k].at} ${recWeek(recList(k, rankOk(k)[0]).week).slice(6)} 측정`).join(', ')}. AI 답에 자주, 앞쪽에 나온 이름일수록 순위가 높아요.${REC.d.sample ? ' 지금은 예시 데이터예요.' : ''}`); return p; }
const recRefreshRK = recRefresh;
recRefresh = function(){ recRefreshRK(); };
const extrasInitRK = extrasInit;
extrasInit = function(d){ extrasInitRK(d); rankPosters(); };
const updateExtrasRK = updateExtras;
updateExtras = function(dt){ updateExtrasRK(dt); rankFrame(dt); };
const phoneAppsRK = phoneApps;
phoneApps = function(){ return [...phoneAppsRK(), ['수첩', '순위 소식', () => { closeUI(); rankNews(); }], ['수첩', '떠나기 전 메모', () => { closeUI(); recMemo(); }]]; };
PHONE_SIDE['떠나기 전 메모'] = () => `${REC.memo.length}개`;
GUIDE.splice(1, 0, ['도시 속 순위', '버스 정류장 포스터, 옥상 광고판, 식당 벽, 항공권에도 AI 추천 순위가 걸려 있어요. 포스터 앞에서 F를 누르면 5위까지와 원래 페이지를 볼 수 있어요. 휴대폰의 순위 소식에서는 지난 측정과 달라진 이름을 모아 봐요.']);
TIPS.push('버스 정류장 포스터에 그 나라 AI 추천 순위가 붙어 있어요. 추천 거리 문제의 힌트가 돼요.', '휴대폰 순위 소식에서 이번 주에 오르내린 이름을 볼 수 있어요.');
