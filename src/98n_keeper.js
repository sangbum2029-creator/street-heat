// =================== 추천 거리의 가게 주인: 손을 흔들어 맞이하고, 직접 묻고, 답에 따라 기뻐하거나 갸웃한다 ===================
const KPR = { t: 0, h: null, hi: new Map(), el: null, eT: 0, eh: null, say: '', n: 0, ty: 0, gap: 0, v: [0, 1], done: null };
// 첫 글은 그 나라 말 그대로(번역하지 않게 글자 번호로 적는다), 둘째는 뜻
const KPR_T = { home: { hi: ['\uc5b4\uc11c \uc624\uc138\uc694!', EN ? '어서 오세요' : ''], ok: ['\ub300\ub2e8\ud574\uc694!', EN ? '훌륭해요' : ''], no: ['\uc544\uae5d\ub124\uc694!', EN ? '아깝네요' : ''] }, us: { hi: ['Welcome in!', '어서 오세요'], ok: ['Nailed it!', '딱 맞혔어요'], no: ['So close!', '아깝네요'] }, jp: { hi: ['いらっしゃいませ!', '어서 오세요'], ok: ['お見事!', '훌륭해요'], no: ['惜しい!', '아깝네요'] } };
const KPR_F = [['#e8b88f', '#2a1d15', 'side', 0], ['#f1c9a5', '#3f2a1c', 'bun', 1], ['#d9a066', '#8d8d8d', 'short', 0], ['#f1c9a5', '#17120f', 'bob', 1], ['#e8b88f', '#17120f', 'buzz', 0], ['#ffdcb5', '#6a4a2c', 'ponytail', 1], ['#d9a066', '#17120f', 'short', 0], ['#e8b88f', '#8d8d8d', 'bun', 1]];
function kprFit(k, i){
  const [skin, hair, hs, fem] = KPR_F[(i + (k === 'us' ? 3 : k === 'jp' ? 5 : 0)) % 8], acc = REC_ACC[i], us = k === 'us', o = { skin: us && i % 3 === 1 ? '#8d5524' : us && i % 3 === 2 ? '#c68642' : skin, hair: us && i % 4 === 2 ? '#c2a06a' : hair, hairStyle: hs, fem: !!fem, face: fem ? 2 + i % 2 : i % 3 === 0 ? 1 : 0, glasses: i === 2 || i === 7, sleeve: 'long', pants: '#2b2f36', shoes: '#1c1c1e', slack: true };
  if (k === 'jp') Object.assign(o, { top: acc, tee: '#f2efe8', hairStyle: hs === 'ponytail' ? 'bun' : hs }); else if (us) Object.assign(o, { top: acc, high: i % 2 === 0, cap: fem ? null : acc, beard: !fem && i % 2 === 0 }); else Object.assign(o, { top: '#e8dcc0', tee: null, scarf: acc }); o.key = `fit:kpr:${k}:${i}`; return o;
}
const kprVox = (k, i) => { const f = kprFit(k, i).fem; return [f ? 5 : 0, (f ? .94 : .86) + (i * 5 % 7) * .045]; };
// 가게마다 정해진 주인이 계산대 앞에 나와 선다. 손님에게 가려지지 않게 오른쪽으로 비켜선다
const popSiteKP = popSite;
popSite = function(s){
  if (s.fk !== 'recst') return popSiteKP(s); let n = 0; const ro = randomOutfit, k = s.A.key; randomOutfit = q => n < 8 ? kprFit(k, n++) : ro(q); try { popSiteKP(s); } finally { randomOutfit = ro; }
  const S = REC.sites[k]; S.shops.forEach((q, i) => { const h = s.pop[i]; if (!h) return; h.kp = { k, i, y: q.f > 0 ? 0 : Math.PI }; h.group.position.x = q.x + q.f * 2.5; h.group.position.z = q.bz - q.f * 1.4; h.home = { x: h.group.position.x, z: h.group.position.z }; h.yaw = h.kp.y; });
};
function kprSay(h, w, em){
  const T = KPR_T[h.kp.k][w]; if (!KPR.el){ KPR.el = uiEl('div', 'hidden'); KPR.el.id = 'kpr'; KPR.el.append(uiEl('b'), uiEl('span')); $('hud').append(KPR.el); } KPR.el.children[0].textContent = T[0]; KPR.el.children[1].textContent = EN && h.kp.k === 'us' ? '' : T[1]; KPR.eh = h; KPR.eT = 2.8; KPR.say = T[0]; KPR.n = KPR.ty = 0; KPR.v = kprVox(h.kp.k, h.kp.i); h.anim.em = em; h.anim.emT = 0; h.gun.visible = false;
}
function kprFrame(dt){
  const p = player.pos, on = !!REC.on && started; if ((KPR.t -= dt) <= 0){ KPR.t = .2; KPR.h = null; if (on && !player.inCar){ let b = 10; for (const h of humans) if (h.kp && !h.dead){ const d = Math.hypot(h.group.position.x - p.x, h.group.position.z - p.z); if (d < b){ b = d; KPR.h = h; } } } }
  const h = KPR.h; if (h && !paused){ const q = h.group.position, a = angDiff(h.kp.y, Math.atan2(p.x - q.x, p.z - q.z)), w = h.kp.y + clamp(a, -.7, .7); h.yaw += angDiff(h.yaw, w) * Math.min(1, dt * 4); const id = h.kp.k + h.kp.i; if (KPR.done && KPR.done.id === id){ const D = KPR.done; KPR.done = null; KPR.hi.set(id, gameT); kprSay(h, D.ok ? 'ok' : 'no', D.ok ? 'cheer' : ''); if (D.ok) kprParty(q.x, q.y + 1.9, q.z, h.kp.y); } else if (gameT - (KPR.hi.get(id) ?? -99) > 60){ KPR.hi.set(id, gameT); kprSay(h, 'hi', 'wave'); } }
  // 말하는 글자마다 목소리
  KPR.gap -= dt; if (KPR.n < KPR.say.length){ KPR.ty += dt * 13; while (KPR.n < Math.min(KPR.say.length, Math.floor(KPR.ty))){ const v = voxOf(KPR.say[KPR.n++]); if (v >= 0 && KPR.gap <= 0){ KPR.gap = .07; sndPlay('vox/' + (KPR.v[0] + v), undefined, undefined, .17, 0, 0, .05, .05, 0, 0, KPR.v[1] * (1 + .09 * Math.sin(KPR.n))); } } }
  const e = KPR.el; if (!e) return; KPR.eT -= dt; const show = KPR.eT > 0 && KPR.eh && !paused && on; e.classList.toggle('hidden', !show); if (show){ const q = KPR.eh.group.position; _v1.set(q.x, q.y + (KPR.eh.anim.em === 'cheer' ? 2.5 : 2.2), q.z).project(camera); if (_v1.z > 1) return e.classList.add('hidden'); e.style.transform = `translate(${((_v1.x * .5 + .5) * innerWidth).toFixed(1)}px,${((-_v1.y * .5 + .5) * innerHeight).toFixed(1)}px) translate(-50%,-100%)`; }
}
const KPR_C = [0xc8371f, 0xffd98a, 0x2f7d68, 0x2b4a8a, 0xf4ead6].map(col);
function kprParty(x, y, z, a){ for (let i = 0; i < 46; i++) FXN.emit(x + RR(-.5, .5), y + RR(0, .4), z + RR(-.4, .4), RR(-2.2, 2.2) + Math.sin(a) * 1.6, RR(2.4, 5), RR(-2.2, 2.2) + Math.cos(a) * 1.6, RR(1.4, 2.6), .11, .09, KPR_C[i % 5], 1, 3.2, 1.6); sfx('mission'); }
// ---------- 가게 창: 주인이 묻고, 답을 듣고 표정이 바뀐다 ----------
function kprPanel(k, i, pose, talk){
  const q = $('recB').querySelector('.rp-q'); if (!q) return; const u = facePic('kpr', kprFit(k, i), pose); if (!u) return; const D = uiEl('div', 'rp-ask'), im = uiEl('img'); im.src = u; im.alt = ''; im.style.background = REC_ACC[i] + '55'; q.replaceWith(D); D.append(im, q); if (talk){ for (let v = 0; v < 10; v++) bankAsk('vox/' + v); KPR.say = talk; KPR.n = KPR.ty = 0; KPR.v = kprVox(k, i); }
}
const recOpenKP = recOpen, recAnswerKP = recAnswer;
recOpen = function(k, i){ recOpenKP(k, i); if (REC.d && REC.d.cats[i] && recList(k, i) && !recDone(k, i)) guard('가게 주인', () => { const q = $('recB').querySelector('.rp-q'); kprPanel(k, i, '', q ? q.textContent.slice(0, 26) : ''); }); };
recAnswer = function(k, i, pick){ recAnswerKP(k, i, pick); if (pick) guard('가게 주인', () => { const ok = pick.rank === 1; KPR.done = { id: k + i, ok }; kprPanel(k, i, ok ? 'ok' : 'no', KPR_T[k][ok ? 'ok' : 'no'][0]); }); };
const stepKP = step;
step = function(dt){ stepKP(dt); if (started && player && (REC.on || KPR.eT > 0)) guard('가게 주인', () => kprFrame(dt)); };
