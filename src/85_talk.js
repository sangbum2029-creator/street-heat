// =================== 말 걸기: 한 번에 보내는 말, 머리 위 말풍선, 여기 표시 ===================
// 빠른 말은 번호로 보내서 받는 사람의 언어로 보인다
const QT = ['안녕하세요!', '고마워요!', '잘했어요!', '도와줘요!', '따라와요!', '이쪽이에요', '조심해요!', '미안해요', 'ㅋㅋㅋ', '한 판 더!'], QT_RE = /^#q(\d)$/;
const qtText = s => { const m = QT_RE.exec(String(s || '')); return m ? QT[+m[1]] : s; };
function talkSay(i){
  if (!NET.on || performance.now() - (TK.at || 0) < 800) return; TK.at = performance.now(); netSend({ t: 'chat', m: '#q' + i }); talkShow(false); if (NET.typing) closeChat(); if (i === 5) talkHere();
}
// 보고 있는 곳에 푸른 기둥을 세워 알려 준다
function talkHere(){
  const d = camera.getWorldDirection(V3()), o = camera.position, r = raycastWorld(o.clone(), d, 160, player); let t = d.y < -.015 ? (o.y - groundY(player.pos.x, player.pos.z)) / -d.y : 1e9; if (r.type !== 'none') t = Math.min(t, r.t); if (t > 160) t = 40;
  let x = o.x + d.x * t, z = o.z + d.z * t; if (AR.on){ x = clamp(x, AR.x - AR.w, AR.x + AR.w); z = clamp(z, AR.z - AR.d, AR.z + AR.d); }
  netSend({ t: 'ping', x: r2(x), z: r2(z), q: 1 }); addPing(x, z, NET.name, true);
}
const TK = { at: 0, on: false, el: uiEl('div', 'hidden') }; TK.el.id = 'qtk'; $('hud').append(TK.el);
function talkShow(v){ TK.on = v; TK.el.classList.toggle('hidden', !v); document.body.classList.toggle('talkq', v); if (!v) return; TK.el.innerHTML = ''; const g = uiEl('div', 'tk-g'); QT.forEach((q, i) => { const b = uiEl('button', '', q); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); talkSay(i); }); g.append(b); }); const row = uiEl('div', 'tk-r'); for (const [t, f] of [['몸짓', () => { talkShow(false); emoShow(true); }], ['글로 쓰기', () => { talkShow(false); openChat(); }], ['닫기', () => talkShow(false)]]){ const b = uiEl('button', '', t); b.addEventListener('click', e => { e.stopPropagation(); f(); }); row.append(b); } TK.el.append(g, row); }
// 휴대폰에서는 말풍선 단추를 누르면 자판 대신 빠른 말이 먼저 나온다
if (IS_TOUCH) $('bChat').addEventListener('click', e => { e.stopImmediatePropagation(); e.stopPropagation(); if (!NET.on) return; if (![...NET.peers.values()].some(p => !p.bot)) return emoShow(!ON.emo); /* 들을 사람이 없으면 몸짓만 */ emoShow(false); talkShow(!TK.on); }, true);
{ const Q = $('qchat'); Q.innerHTML = ''; QT.slice(0, 8).forEach((q, i) => { const b = uiEl('button', '', q); b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); talkSay(i); }); Q.append(b); }); }
// ---------- 머리 위 말풍선 ----------
const netMsgTK = netMsg;
netMsg = function(m){
  if (m.t !== 'chat') return netMsgTK(m); const t = qtText(m.m), n = { ...m, m: t }; netMsgTK(n); const p = NET.peers.get(m.id); if (!p || !p.tag) return; let b = p.sayEl; if (!b){ b = p.sayEl = uiEl('p', 'say'); p.tag.prepend(b); } b.textContent = nfilter(String(t)).slice(0, 40); b.classList.add('on'); clearTimeout(p.sayT); p.sayT = setTimeout(() => b.classList.remove('on'), 4200); if (Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < 60) tone(760, 980, .07, .05, 'triangle');
};
const netCloseTK = netClose;
netClose = function(...a){ talkShow(false); return netCloseTK(...a); };
