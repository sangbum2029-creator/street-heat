// =================== 판 고르기: 봇과 연습, 다음 판 투표 ===================
const AR_HOW = { ffa: '모두가 상대', team: '파랑 대 빨강', coop: '다 함께 봇 잡기', gun: '총이 계속 바뀜', snow: '눈뭉치와 얼음땡', last: '폭풍 속 생존' }, PRAC = { map: -1 }, VT = { n: 0, V: Array(AR_MN).fill(0), my: null };
try { const v = localStorage.getItem('streetheat.pmap'); if (v !== null && AMAPS[+v]) PRAC.map = +v; } catch (e){}
function voteIn(v, lo){ return Array.isArray(v) && Number.isInteger(v[0]) && Number.isInteger(v[1]) && v[1] >= lo && v[1] < AR_MN ? [v[0], v[1]] : null; }
// 가장 많이 고른 방식. 표가 같으면 돌아올 차례이던 방식이 먼저고, 아무도 고르지 않았으면 -1. server/src/worker.js와 같아야 한다
function voteWin(V, n){ const hi = Math.max(...V), d = ((n % arMN()) + arMN()) % arMN(); return hi > 0 ? V[d] === hi ? d : V.indexOf(hi) : -1; }
function arFree(){ if (LINK.alone){ LINK.alone = false; LINK.shift = 0; NET.off = 0; } AR.sel = null; AR.GM.clear(); VT.my = null; }
// ---------- 봇과 연습: 고른 방식으로 새 판을 처음부터 시작한다 ----------
function pracGo(m, map = PRAC.map){
  if (ON.wait || !player) return; arFree(); const b = arRound(locNow()), k = map >= 0 ? map : Math.floor(Math.random() * 3), n = b + ((k - b) % 3 + 3) % 3; LINK.alone = true; LINK.shift = n * AR_ROUND - locNow(); NET.off = LINK.shift; AR.sel = { m, map }; return onlineGo('arena', { prac: 1 });
}
// 쉬는 시간을 기다리지 않고 다음 판으로 넘어간다
function pracNext(){ if (!AR.sel || AR.play || !NET.on) return; const g = AR_ROUND - locNow() % AR_ROUND + 20; LINK.shift += g; NET.off += g; sfx('pick'); }
function pracBox(before){
  const B = uiEl('div', 'prac'), M = uiEl('div', 'pm'), G = uiEl('div', 'pg'), paint = () => [...M.children].forEach((b, i) => { b.classList.toggle('on', PRAC.map === i - 1); b.setAttribute('aria-pressed', String(PRAC.map === i - 1)); });
  for (let i = -1; i < AMAPS.length; i++){ const b = uiEl('button', '', i < 0 ? '돌아가며' : AMAPS[i].n); b.type = 'button'; b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); PRAC.map = i; try { i < 0 ? localStorage.removeItem('streetheat.pmap') : localStorage.setItem('streetheat.pmap', i); } catch (er){} paint(); }); M.append(b); } paint();
  AR_MODES.forEach((m, i) => { const b = uiEl('button'); b.type = 'button'; b.append(uiEl('b', '', AR_NAME[m]), uiEl('span', '', AR_HOW[m])); b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (before) before(); pracGo(i); }); G.append(b); });
  B.append(M, G); return B;
}
const lobbyOpenVT = lobbyOpen, arAskVT = arAsk;
lobbyOpen = function(md){
  lobbyOpenVT(md); let B = $('lobBot'); if (!B){ B = uiEl('div'); B.id = 'lobBot'; B.append(uiEl('h3', '', '봇과 연습'), uiEl('p', 'mn-s', '방식을 누르면 4분짜리 새 판이 바로 시작돼요'), pracBox(lobbyName)); $('lobN').after(B); } B.classList.toggle('hidden', md !== 'arena');
};
arAsk = function(){ arAskVT(); if (!uiOpen || !$('shopList').querySelector('.kits')) return; $('shopList').append(uiEl('h3', '', '봇과 연습'), pracBox(closeUI)); };
// ---------- 투표: 쉬는 동안 다음 판의 방식을 고른다 ----------
function vote(i){ if (!AR.on || AR.play || !NET.on || AR_ROUND - netNow() % AR_ROUND < 1900) return; VT.my = [AR.n + 1, i]; netSend({ t: 'vote', v: i }); sfx('pick'); vib(15); voteDraw(); }
function voteBar(){
  const B = uiEl('div', 'votes'), G = uiEl('div', 'vg'); B.id = 'votes'; B.append(uiEl('b', 'vh', AR.sel ? '다음 판 고르기' : '다음 판 투표'), G); AR_MODES.forEach((m, i) => { const b = uiEl('button'); b.type = 'button'; if (!IS_TOUCH) b.append(uiEl('kbd', '', i + 1)); b.append(uiEl('span', '', AR_NAME[m]), uiEl('i')); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); vote(i); }); G.append(b); });
  if (AR.sel){ const b = uiEl('button', 'vn', '바로 다음 판'); b.type = 'button'; if (!IS_TOUCH) b.prepend(uiEl('kbd', '', 'Enter')); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); pracNext(); }); B.append(b); } setTimeout(voteDraw, 0); return B;
}
function voteDraw(){ const B = $('votes'); if (!B) return; const up = VT.n === AR.n + 1, V = up ? VT.V : Array(AR_MN).fill(0), my = VT.my && VT.my[0] === AR.n + 1 ? VT.my[1] : -1; [...B.querySelectorAll('.vg button')].forEach((b, i) => { b.classList.toggle('on', i === my); b.querySelector('i').textContent = V[i] && !AR.sel ? `${V[i]}표` : ''; }); }
// 결과를 두 묶음으로 나눈다. 가로로 든 휴대폰에서는 나란히 놓는다
const arOverVT = arOver, arWaitVT = arWait;
function mtrSplit(){ const E = $('mtr'); if (E.querySelector('.mc')) return; const a = uiEl('div', 'mc'), b = uiEl('div', 'mc'); for (const q of [...E.children]) (q.matches('.kits,.votes,.mr-n') ? b : a).append(q); E.append(a, b); }
arOver = function(m){ arOverVT(m); mtrSplit(); }; arWait = function(){ arWaitVT(); mtrSplit(); };
addEventListener('keydown', e => {
  if (!AR.on || AR.play || AR.pod || paused || NET.typing || uiOpen || ON.emo || $('mtr').classList.contains('hidden')) return; const n = /^Digit([1-6])$/.exec(e.code), go = n ? () => vote(n[1] - 1) : e.code === 'Enter' && AR.sel ? pracNext : null; if (!go) return; e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) go();
}, true);
// 정해진 방식을 받는다. 이미 시작한 판과 다르면 그 방식으로 다시 연다
function gmSet(n, i){ const was = arModeAt(n); i >= 0 && i < AR_MN ? AR.GM.set(n, i) : AR.GM.delete(n); if (AR.on && n === AR.n && arModeAt(n) !== was){ arTurn(true); arSpawnMe(); } }
const netMsgVT = netMsg, arTurnVT = arTurn;
netMsg = function(m){
  if (m.t === 'vt'){ if (!AR.on || !Array.isArray(m.V) || !Number.isInteger(m.n)) return; VT.n = m.n; VT.V = AR_MODES.map((_, i) => m.V[i] | 0); if (m.n > AR.n){ const w = voteWin(VT.V, m.n); w < 0 ? AR.GM.delete(m.n) : AR.GM.set(m.n, w); } return voteDraw(); }
  if (m.t === 'gm') return gmSet(m.n, m.m); if (m.t === 'welcome' && AR.on && Number.isInteger(m.gm)){ const n = arRound(+m.now); m.gm >= 0 && m.gm < AR_MN ? AR.GM.set(n, m.gm) : AR.GM.delete(n); }
  netMsgVT(m); if (m.t === 'round' && AR.on && Number.isInteger(m.gm)) gmSet(m.n, m.gm);
};
arTurn = function(force){ const was = AR.n; arTurnVT(force); if (AR.n === was) return; if (AR.sel && AR.GM.has(AR.n)) AR.sel.m = AR.GM.get(AR.n); for (const k of AR.GM.keys()) if (k < AR.n) AR.GM.delete(k); };
