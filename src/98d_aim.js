// =================== 총 쥐는 법: 개머리판은 어깨에, 왼손은 총열 덮개에. 두 팔은 손이 갈 자리에서 거꾸로 푼다 ===================
// s 어깨에서 손잡이까지, z 왼손이 받치는 자리, y 그 높이, k 쥐는 방식, m 탄창 자리
const GRIP = { rifle: { s: .235, z: .3, y: .02, m: [0, -.1, .13] }, smg: { s: .2, z: .24, y: .01, m: [0, -.12, .1] }, shotgun: { s: .235, z: .3, y: -.004, m: [0, -.01, .1], shells: 1 }, sniper: { s: .25, z: .28, y: .012, m: [0, -.08, .12] }, lmg: { s: .235, z: .28, y: .0, m: [0, -.1, .12] }, bounce: { s: .22, z: .3, y: -.02, m: [0, -.1, .1] },
  rpg: { k: 'tube', z: .3, y: -.13, m: [0, .05, .6] }, mini: { k: 'hip', z: .34, y: .11, m: [0, -.1, .1] }, bow: { k: 'bow' }, pistol: { k: 'p', m: [0, -.11, -.03] }, revolver: { k: 'p', m: [0, .03, .03] }, magnum: { k: 'p', m: [0, .04, .05] }, taser: { k: 'p', m: [0, -.1, -.02] }, flare: { k: 'p', m: [0, .05, .1] }, cash: { k: 'p', m: [0, .1, .1] } };
const _agM = new THREE.Matrix4(), _ai = new THREE.Matrix4(), _aS = V3(), _aT = V3(), _aP = V3(), _aG = V3(), _aL = V3(), _aW = V3(), _agQ = new THREE.Quaternion(), _aQ = new THREE.Quaternion(), _aQc = new THREE.Quaternion(), _aQh = new THREE.Quaternion(), _aQl = new THREE.Quaternion(), _aE = new THREE.Euler(), _e1 = V3(), _e2 = V3(), _e3 = V3(), _f1 = V3(), _f2 = V3(), _f3 = V3(), _mA = new THREE.Matrix4(), _mB = new THREE.Matrix4(), _aOne = V3(1, 1, 1);
const HRQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.36, 0, 0)), handQ = (f, n) => { const F = V3(...f).normalize(), N = V3(...n); N.addScaledVector(F, -N.dot(F)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(N.clone().negate(), F.clone().negate(), N.clone().cross(F))); };
const HLQ = handQ([-.72, .12, .68], [-.12, .95, -.1]), HPQ = handQ([-.62, -.3, .72], [-.8, .2, -.55]), HTQ = handQ([.05, .1, .95], [-1, 0, 0]);   // 왼손: 총열 덮개 아래, 권총 쥔 손 감싸기, 세로 손잡이
// 어깨에서 손목까지 두 마디를 접어 T에 닿게 한다. pole은 팔꿈치가 갈 쪽 (가슴 좌표)
function armTo(h, A, T, pole, Qh){
  const B = h.bones, a = B[A], f = B[A + 1], L1 = .29, L2 = .26, d = _f1.copy(T).applyMatrix4(_ai).sub(a.position), D = clamp(d.length(), .12, .546); d.normalize();
  const c = clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1), b = Math.PI - Math.acos(c); _e1.set(0, -(L1 + L2 * Math.cos(b)), L2 * Math.sin(b)).normalize(); _e2.set(0, -1, 0); _e2.addScaledVector(_e1, -_e2.dot(_e1)); if (_e2.lengthSq() < 1e-6) _e2.set(0, 0, -1); _e2.normalize(); _e3.crossVectors(_e1, _e2);
  _f2.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); _f3.crossVectors(d, _f2); _mA.makeBasis(d, _f2, _f3); _mB.makeBasis(_e1, _e2, _e3).transpose(); a.quaternion.setFromRotationMatrix(_mA.multiply(_mB)); f.rotation.set(-b, 0, 0);
  if (Qh){ _agQ.copy(_aQc).multiply(a.quaternion).multiply(f.quaternion).invert().multiply(Qh); B[A + 2].quaternion.copy(_agQ); }
}
const gripFree = h => { const a = h.anim; return !(a.dead || a.ride || a.sit || a.handsUp || a.panic || a.em || a.punch > 0 || a.air || (a.slide || 0) > .2) && !(h === player && (INSP.t > 0 || CHUTE.on || RF.gl || RF.cl)); };
function holdGun(h, dt){
  const a = h.anim, B = h.bones; B[HB.gripL].rotation.z = B[HB.gripR].rotation.z = 0; if (a.hold !== 'pistol' && a.hold !== 'rifle'){ if (a.hold === 'bat' || a.hold === 'phone' || a.hold === 'umbrella') B[HB.gripR].rotation.z = 1.35; return; }
  B[HB.gripR].rotation.z = 1.45; const me = h === player, key = me ? player.cur : h.curW || h.weapon || a.hold, w = WEAPONS[key]; if (w && (w.aki || w.melee) || key === 'snow' || key === 'shuriken') return; const G = GRIP[key] || GRIP[a.hold], g = h.group.position, far = Math.hypot(g.x - camera.position.x, g.z - camera.position.z); if (far > (LOW ? 34 : 55) || !gripFree(h)) return;
  const long = a.hold === 'rifle', am = a.aim * a.aim * (3 - 2 * a.aim); if (!long && am < .03) return; const moveT = clamp(a.spd / 1.2, 0, 1), idle = 1 - moveT, p = a.pitch || 0, rk = a.recoil || 0, cr = a.crouch || 0, k = G.k || 's', yw = (k === 'p' ? -.16 : k === 'bow' ? -.75 : k === 'hip' ? -.3 : -.44) * am;
  // 몸: 왼발을 내딛고 무릎을 굽혀 앞으로 기댄다
  { const s = am * (1 - cr) * (.35 + .65 * idle), q = am * (1 - cr), A = (i, x, y, z, e) => { const r = B[i].rotation; r.x = lerp(r.x, x, e); r.y = lerp(r.y, y, e); r.z = lerp(r.z, z, e); }; if (idle > .02){ const e = am * idle * (1 - cr); A(HB.thighL, -.46, .06, .07, e); A(HB.shinL, .5, 0, 0, e); A(HB.footL, -.04, 0, 0, e); A(HB.thighR, .16, -.42, -.1, e); A(HB.shinR, .34, 0, 0, e); A(HB.footR, -.5, 0, 0, e); } B[HB.hips].position.y -= .048 * s + .02 * q * moveT; B[HB.hips].rotation.y += yw * .35 * (idle * .8 + .2); B[HB.spine].rotation.x += .09 * q - rk * .03; B[HB.chest].rotation.y += yw * (.65 + .28 * moveT) ; B[HB.chest].rotation.x -= rk * .035; const hy = -yw; B[HB.neck].rotation.y += hy * .45; B[HB.head].rotation.y += hy * .5; if (k !== 'hip'){ B[HB.neck].rotation.z += .07 * am; B[HB.head].rotation.z += (k === 's' ? .13 : .04) * am; B[HB.neck].rotation.x += .07 * am; } }
  _agM.identity(); for (const i of [0, HB.hips, HB.spine, HB.chest]){ B[i].updateMatrix(); _agM.multiply(B[i].matrix); } _ai.copy(_agM).invert(); _aQc.setFromRotationMatrix(_agM);
  _aS.copy(B[HB.armR].position).applyMatrix4(_agM); const sw = Math.sin(a.phase), t9 = gameT * 1.4 + (h.seed || 0), br = Math.sin(t9) * .004;
  // 겨눌 때의 총 자리
  _aQ.setFromEuler(_aE.set(-p - rk * (k === 'p' ? .2 : .085), 0, 0)); if (k === 'p') _aG.set(.075, -.02 + br, .47 - rk * .05); else if (k === 'tube') _aG.set(.02, .035, .1 - rk * .08); else if (k === 'hip') _aG.set(.02, -.4 + br, .2 - rk * .03); else if (k === 'bow') _aG.set(.09, .05, .5); else _aG.set(.045, .012 + br, G.s - rk * .045);
  if (k !== 'hip') _aG.applyQuaternion(_aQ); _aG.add(_aS);
  // 겨누지 않을 때: 총구를 왼쪽 아래로 내려 두 손으로 든다
  if (long && am < .999){ const run = clamp((a.spd - 2.4) / 2.8, 0, 1); _aL.set(k === 'tube' ? .02 : .06 + sw * .014 * moveT, k === 'tube' ? .03 : -.27 + run * .07 + Math.abs(sw) * .012 * moveT, k === 'tube' ? .1 : .2 + run * .02).add(_aS); _aQl.setFromEuler(k === 'tube' ? _aE.set(-.1, 0, 0) : _aE.set(.62 - run * .95, .62 + run * .35 + sw * .05 * run, .1)); _aG.lerp(_aL, 1 - am); _aQ.slerp(_aQl, 1 - am); }
  else if (!long && am < .999){ _aL.set(.0, -.42, .3).add(_aS); _aQl.setFromEuler(_aE.set(.9, .1, 0)); _aG.lerp(_aL, 1 - am); _aQ.slerp(_aQl, 1 - am); }
  // 장전: 총을 기울이고 왼손이 허리에서 새 탄창을 꺼내 꽂는다
  let u = -1; if (me && player.reloadT > 0){ if (!(a.rl > 0)) a.rlT = player.reloadT; a.rl = player.reloadT; u = 1 - player.reloadT / Math.max(.05, a.rlT); } else a.rl = 0; const tl = u < 0 ? 0 : Math.min(1, u * 7, (1 - u) * 6); if (tl > 0){ _aQ.multiply(_agQ.setFromEuler(_aE.set(-.22 * tl, .12 * tl, -.5 * tl))); _aG.y -= .05 * tl; _aG.x += .03 * tl; }
  const gun = h.gun; gun.position.copy(_aG); gun.quaternion.copy(_aQ); gun.visible = true;
  // 오른손: 손목은 손잡이 뒤
  _aW.set(-.016, -.035, -.078).applyQuaternion(_aQ).add(_aG); _aQh.copy(_aQ).multiply(HRQ); if (k === 'bow'){ const pull = am * (1 - rk); _aW.set(-.01, .06, -.2 * pull - .02).applyQuaternion(_aQ).add(_aG); } armTo(h, HB.armR, _aW, _aP.set(-.55, -.85, k === 'bow' ? -.8 : -.12), _aQh);
  // 왼손
  const pist = k === 'p'; if (k === 'bow') _aW.set(.0, .03, .12); else if (pist) _aW.set(.05, -.058, -.046); else _aW.set(.028, (G.y ?? 0) - .034, G.z - .03); _aQh.copy(_aQ).multiply(pist ? HPQ : k === 'tube' || k === 'bow' ? HTQ : HLQ);
  if (u >= 0){ const S = [G.m[0] + .03, G.m[1] - .03, G.m[2] - .03], n = G.shells ? 3 : 1, v = clamp((u - .1) / .78, 0, .9999) * n, f = v % 1, go = f < .5 ? 1 - Math.abs(f * 4 - 1) * 0 : 1, dn = Math.sin(clamp(f, 0, 1) * Math.PI), on = Math.min(1, u * 8, (1 - u) * 8); _aW.lerp(_aL.set(...S), on * go); _aW.applyQuaternion(_aQ).add(_aG); _aL.set(.13, -.42, .1).applyMatrix4(_agM); _aW.lerp(_aL, on * dn * dn * .92); gun.userData.rl = dn; } else _aW.applyQuaternion(_aQ).add(_aG);
  const wl = long ? 1 : am; if (wl > .02){ armTo(h, HB.armL, _aW, _aP.set(.62, -.8, -.05), _aQh); B[HB.gripL].rotation.z = -1.25; }
}
const animHumanAM = animHuman;
animHuman = function(h, dt){ animHumanAM(h, dt); if (h.anim.hold || h.bones[HB.gripR].rotation.z) holdGun(h, dt); };
