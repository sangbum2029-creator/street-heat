// =================== 온라인: 친구의 변장과 자세도 보이게 (인형탈, 풍선, 노래방, 매달리기, 기어가기) ===================
// 움직임 소식(t: 's')에 짧은 글 하나(ps)를 얹어 보낸다. 받는 쪽은 아는 값만 쓴다. Claude 방에서는 작은 알림(k: 'ps')이 대신 간다
const PSN = { s: '/', t: 0 }, psNow = () => { const o = SPOT_O.o, see = o && HID.k && o.show !== false; return { v: PTH.on ? PTH.on.hide ? '' : PTH.on.pose || '' : HANG.c ? HANG.pose : see ? o.pose || '' : FLT.t > 0 ? 'hang' : '', d: FLT.t > 0 ? 'ball' : DSG.k }; };
const psSet = (p, v, d) => { p.ps = v || d ? { v: ownOf(POSE, v) ? v : '', d: d === 'ball' || ownOf(DSG_K, d) ? d : '', t: gameT } : null; }; XIN.ps = (p, m) => psSet(p, m.v, m.e);
const netSendPS = netSend, netMsgPS = netMsg; netSend = function(m){ if (m && m.t === 's'){ const q = psNow(); if (q.v || q.d) m.ps = q.v + '/' + q.d; } return netSendPS(m); };
netMsg = function(m){ netMsgPS(m); if (m.t !== 's') return; const p = NET.peers.get(m.id); if (!p) return; if (typeof m.ps === 'string'){ const [v, d] = m.ps.slice(0, 24).split('/'); psSet(p, v, d); p.psS = true; } else if (p.psS){ p.psS = false; p.ps = null; } };
const animHumanPS = animHuman, netFlagsPS = netFlags; animHuman = function(h, dt){ animHumanPS(h, dt); if (h.ps && h.ps.v && !h.anim.dead) poseOn(h, h.ps.v, gameT); };
// 부스나 진열창처럼 몸이 보이는 곳에 숨었을 때는 친구 화면에서도 보인다
netFlags = () => { const f = netFlagsPS(), o = SPOT_O.o; return o && HID.k && o.show !== false ? f & ~64 : f; };
function peerPose(dt){
  if (!NET.on || AR.on) return; PSN.t -= dt; const q = psNow(), s = q.v + '/' + q.d; if (s !== PSN.s || (s !== '/' && PSN.t <= 0)){ PSN.s = s; PSN.t = 4; netX('ps', { v: q.v, e: q.d }); }
  for (const p of NET.peers.values()){ const h = p.h, q = p.ps; if (!h) continue; const on = q && gameT - q.t < 9 && !p.car, d = on ? q.d : ''; h.ps = on ? q : null; if ((h.dsg || '') === d) continue; if (h.dsgM){ h.group.remove(h.dsgM); h.dsgM = null; } h.dsg = d; if (d){ h.dsgM = new THREE.Mesh(d === 'ball' ? balloonGeo() : dsgGeo(d), LM_MAT); h.dsgM.castShadow = true; h.group.add(h.dsgM); } }
}
const updateExtrasPS = updateExtras; updateExtras = function(dt){ updateExtrasPS(dt); guard('친구 자세', () => peerPose(dt)); };
