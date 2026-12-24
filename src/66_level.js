// =================== 레벨: 대전과 도시에서 경험치를 모은다. 오를 때마다 무료 꾸미기가 열리고, 이름표에 보인다 ===================
const LV = { xp: 0, n: 1, gain: 0, up: 0, sum: 0, sumT: 0, t: 0, was: null }, lvNeed = n => 80 + n * 40;   // n레벨에서 다음 레벨까지 필요한 경험치
function lvAt(xp){ let n = 1; while (n < 99 && xp >= lvNeed(n)){ xp -= lvNeed(n); n++; } return { n, x: xp, of: lvNeed(n) }; }
const lvItems = (a, b) => { const L = []; for (const [, nm, get] of CATS) for (const it of get()) if (it.how && it.how[0] === 'lv' && it.how[1] > a && it.how[1] <= b) L.push([it.how[1], nm, it.n]); return L.sort((p, q) => p[0] - q[0]); };
const xpEl = uiEl('div'); xpEl.id = 'xpp'; $('hud').append(xpEl);
function addXp(v, quiet){
  v = Math.round(v); if (!(v > 0)) return; const a = LV.n; LV.xp += v; LV.gain += v; LV.n = lvAt(LV.xp).n; if (!quiet){ LV.sum = LV.sumT > 0 ? LV.sum + v : v; LV.sumT = 1.8; xpEl.textContent = `+${LV.sum} 경험치`; xpEl.classList.remove('on'); void xpEl.offsetWidth; xpEl.classList.add('on'); }
  if (LV.n <= a) return; const n = LV.n, L = lvItems(a, n); player.money += 500 * (n - a); LV.up = n; setTimeout(() => { showBanner(`레벨 ${n}`, `${L.length ? `${L.map(q => `${q[1]} '${q[2]}'`).join(', ')} · ` : ''}+${won(500 * (n - a))}`, 'win'); sfx('mission'); }, AR.pod ? 7200 : 1500); sendLook(); cosNews(); saveLocal(); updateHUD(true);
}
// 결과표와 상점에 보이는 경험치 막대
function xpBar(gain){ const q = lvAt(LV.xp), B = uiEl('div', 'xpb'), b = uiEl('i'), u = uiEl('u'), g = uiEl('s'); u.style.width = `${q.x / q.of * 100}%`; b.append(u); if (gain > 0){ g.style.left = `${Math.max(0, q.x - gain) / q.of * 100}%`; g.style.width = `${Math.min(q.x, gain) / q.of * 100}%`; b.append(g); } const nx = lvItems(q.n, 99)[0], w = uiEl('span', '', nx ? `레벨 ${nx[0]}에 ${nx[1]} '${nx[2]}'` : ''); B.append(uiEl('b', '', `레벨 ${q.n}`), b, uiEl('em', '', gain > 0 ? `+${gain}` : `${q.x} / ${q.of}`), w); return B; }
// 도시에서도 오른다: 기록이 늘어난 만큼 준다
const XP_OF = { heists: 40, events: 15, missions: 30, races: 30, stunts: 6, gstars: 15, drops: 35, dailyN: 30, chapters: 50 };
function xpWatch(dt){
  if (LV.sumT > 0) LV.sumT -= dt; LV.t -= dt; if (LV.t > 0) return; LV.t = .6; const S = { ...stats, chapters: STORY.ch | 0, relays: RL.done.size, moves: WASH.n | 0 }; if (LV.was) for (const [k, v] of Object.entries({ ...XP_OF, relays: 60, moves: 12 })){ const d = (S[k] || 0) - (LV.was[k] || 0); if (d > 0 && d < 20) addXp(v * d); } LV.was = S;
}
// ---------- 이름표의 레벨, 총 무늬, 처치 효과를 서로에게 알린다 ----------
const sendLook = () => netSend({ t: 'card', lv: LV.n, gs: TRY.back ? '' : COS.gun, kf: TRY.back ? '' : COS.kfx, tt: TT.cur, cr: CREW.c });
function peerCard(p, m){ p.lv = clamp(m.lv | 0, 0, 99); p.gs = GUNS.some(g => g.id === m.gs) ? m.gs : ''; p.kf = KFX.some(k => k.id === m.kf) ? m.kf : ''; if (p.bot) return; if (!p.lvEl){ p.lvEl = uiEl('em'); p.tag.prepend(p.lvEl); } p.lvEl.textContent = p.lv || ''; p.lvEl.classList.toggle('hi', p.lv >= 10); peerTitle(p, m); }
const netMsgLV = netMsg;
netMsg = function(m){ if (m.t === 'card'){ const p = NET.peers.get(m.id); if (p) peerCard(p, m); return; } netMsgLV(m); if (m.t === 'welcome'){ for (const q of m.players || []){ const p = NET.peers.get(q.id); if (p) peerCard(p, q); } sendLook(); } if (m.t === 'sup') sendLook(); };
const extrasInitXP = extrasInit;
extrasInit = function(d){ if (d && Number.isFinite(d.xp)) LV.xp = Math.max(0, d.xp | 0); else if (d && d.aw && typeof d.aw === 'object') LV.xp = Math.max(0, (d.aw.w | 0) * 60 + (d.aw.k | 0) * 8); LV.n = lvAt(LV.xp).n; extrasInitXP(d); };
const extraSnapXP = extraSnap;
extraSnap = function(){ return { ...extraSnapXP(), xp: LV.xp }; };
const updateMetaLV = updateMeta;
updateMeta = function(dt){ updateMetaLV(dt); if (started) guard('레벨', () => xpWatch(dt)); };
GUIDE.splice(3, 0, ['레벨', '상대를 쓰러뜨리고, 판을 마치고, 은행을 털고, 사건을 해결하면 경험치가 올라요. 레벨이 오를 때마다 돈을 받고, 정해진 레벨에서 총 무늬, 처치 효과, 이모트, 옷이 무료로 열려요. 온라인에서는 이름 옆에 레벨이 보여요.']);
