// =================== 온라인: 친구의 변장과 자세도 보이게 (인형탈, 풍선, 노래방, 매달리기, 기어가기) ===================
// 바뀔 때와 4초마다 짧은 알림 하나(k: 'ps')만 보낸다. 모르는 값은 버린다
const PSN = { s: '/', t: 0 }, psNow = () => { const o = SPOT_O.o, see = o && HID.k && o.show !== false; return { v: PTH.on ? PTH.on.hide ? '' : PTH.on.pose || '' : HANG.c ? HANG.pose : see ? o.pose || '' : FLT.t > 0 ? 'hang' : '', d: FLT.t > 0 ? 'ball' : DSG.k }; };
XIN.ps = (p, m) => { p.ps = { v: ownOf(POSE, m.v) ? m.v : '', d: m.d === 'ball' || ownOf(DSG_K, m.d) ? m.d : '', t: gameT }; };
const animHumanPS = animHuman, netFlagsPS = netFlags; animHuman = function(h, dt){ animHumanPS(h, dt); if (h.ps && h.ps.v && !h.anim.dead) poseOn(h, h.ps.v, gameT); };
// 부스나 진열창처럼 몸이 보이는 곳에 숨었을 때는 친구 화면에서도 보인다
netFlags = () => { const f = netFlagsPS(), o = SPOT_O.o; return o && HID.k && o.show !== false ? f & ~64 : f; };
function peerPose(dt){
  if (!NET.on || AR.on) return; PSN.t -= dt; const q = psNow(), s = q.v + '/' + q.d; if (s !== PSN.s || (s !== '/' && PSN.t <= 0)){ PSN.s = s; PSN.t = 4; netX('ps', q); }
  for (const p of NET.peers.values()){ const h = p.h, q = p.ps; if (!h) continue; const on = q && gameT - q.t < 9 && !p.car, d = on ? q.d : ''; h.ps = on ? q : null; if ((h.dsg || '') === d) continue; if (h.dsgM){ h.group.remove(h.dsgM); h.dsgM = null; } h.dsg = d; if (d){ h.dsgM = new THREE.Mesh(d === 'ball' ? balloonGeo() : dsgGeo(d), LM_MAT); h.dsgM.castShadow = true; h.group.add(h.dsgM); } }
}
const updateExtrasPS = updateExtras; updateExtras = function(dt){ updateExtrasPS(dt); guard('친구 자세', () => peerPose(dt)); };
