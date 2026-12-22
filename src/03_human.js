// =================== 사람 모델 (스킨 메시 + 절차적 애니메이션) ===================
const BONES = [
  ['root', -1, 0, 0, 0], ['hips', 0, 0, .95, 0], ['spine', 1, 0, .12, 0], ['chest', 2, 0, .2, 0], ['neck', 3, 0, .22, 0], ['head', 4, 0, .08, 0],
  ['armL', 3, .2, .17, 0], ['foreL', 6, 0, -.29, 0], ['handL', 7, 0, -.26, 0],
  ['armR', 3, -.2, .17, 0], ['foreR', 9, 0, -.29, 0], ['handR', 10, 0, -.26, 0],
  ['thighL', 1, .1, -.03, 0], ['shinL', 12, 0, -.44, 0], ['footL', 13, 0, -.42, 0],
  ['thighR', 1, -.1, -.03, 0], ['shinR', 15, 0, -.44, 0], ['footR', 16, 0, -.42, 0],
];
const HB = {}; BONES.forEach((b, i) => HB[b[0]] = i);
const HUMAN_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: 0 });
const SKIN = ['#f1c9a5', '#e8b88f', '#d9a066', '#c68642', '#8d5524', '#ffdcb5', '#b87a4b'];
const SHIRT = ['#e74c3c', '#3498db', '#f1c40f', '#ecf0f1', '#2ecc71', '#9b59b6', '#e67e22', '#1abc9c', '#34495e', '#ff6f91', '#d35400', '#7f8c8d', '#f5f0e1', '#16a085', '#c0392b'];
const PANTS = ['#2b3a55', '#1f1f24', '#5b4636', '#6d6d6d', '#3d5a3a', '#203050', '#c2b280', '#40404a'];
const SHOES = ['#1a1a1a', '#eeeeee', '#6b3e26', '#2d2d2d', '#b03030'];
const HAIR = ['#1b1410', '#3b2a1a', '#6a4a2a', '#c9a76a', '#2a2a2a', '#8a8a8a', '#7a2e12'];

function randomOutfit(kind){
  if (kind === 'cop') return { key: 'cop', skin: pick(SKIN), top: '#22324f', sleeve: 'long', pants: '#151d30', shoes: '#111', hair: '#1b1410', hairStyle: 'cap', hat: '#121a2c', cop: true };
  if (kind === 'swat') return { key: 'swat', skin: pick(SKIN), top: '#1b1d22', sleeve: 'long', pants: '#1b1d22', shoes: '#0c0c0c', hair: '#111', hairStyle: 'helmet', vest: '#30343c', cop: true };
  if (kind === 'player') return { key: 'player', skin: '#d9a066', top: '#5b3a22', sleeve: 'long', pants: '#2f4a6d', shoes: '#f2f2f2', hair: '#1b1410', hairStyle: 'short', tee: '#f4f1ea' };
  if (kind === 'boss') return { key: 'boss', skin: pick(SKIN), top: '#1d1d22', sleeve: 'long', pants: '#1d1d22', shoes: '#111', hair: '#111', hairStyle: 'bald', tee: '#7a1d8f', tie: '#d4af37' };
  if (kind === 'gang'){ const t = pick(['#6b1f7e', '#8e1240', '#1c1c1c', '#3d1250']); return { key: 'gang' + t, skin: pick(SKIN), top: t, sleeve: 'long', pants: pick(['#1f1f24', '#2b3a55', '#40404a']), shoes: pick(['#eeeeee', '#1a1a1a']), hair: '#111', hairStyle: 'hood' }; }
  const fem = rand() < .45;
  const o = { skin: pick(SKIN), top: pick(SHIRT), sleeve: rand() < .55 ? 'short' : 'long', pants: pick(PANTS), shoes: pick(SHOES), hair: pick(HAIR),
    hairStyle: fem ? 'long' : pick(['short', 'short', 'short', 'bald']), fem, skirt: fem && rand() < .4 };
  if (!fem && rand() < .15){ o.top = pick(['#23252b', '#3a3f4a', '#4a3b2f']); o.tee = '#f2f2f2'; o.tie = pick(['#a3201c', '#1c3fa3', '#2a2a2a']); o.sleeve = 'long'; o.pants = o.top; }
  o.key = JSON.stringify(o);
  return o;
}

function makeHumanGeo(o){
  const g = new GeoBuilder(true);
  const S = col(o.skin), T = col(o.top), P = col(o.pants), F = col(o.shoes), Hc = col(o.hair), dark = col(0x161616);
  const sph = (r, w = 12, h = 8) => new THREE.SphereGeometry(r, w, h);
  const cap = (r, l, s = 10) => new THREE.CapsuleGeometry(r, l, 4, s);
  const sw = o.fem ? .92 : 1;
  g.add(sph(1), M4(0, .94, 0, 0, 0, 0, .17 * sw, .13, .12), P, HB.hips);
  g.add(cap(.14, .1), M4(0, 1.1, 0, 0, 0, 0, 1.08 * sw, 1, .78), T, HB.spine);
  g.add(cap(.16, .14, 12), M4(0, 1.31, 0, 0, 0, 0, 1.18 * sw, 1, .76), T, HB.chest);
  g.add(sph(.072), M4(.19 * sw, 1.42, 0), T, HB.chest); g.add(sph(.072), M4(-.19 * sw, 1.42, 0), T, HB.chest);
  if (o.tee){ g.add(new THREE.BoxGeometry(.13, .34, .03), M4(0, 1.24, .118, -.06, 0, 0), col(o.tee), HB.chest); }
  if (o.tie){ g.add(new THREE.BoxGeometry(.04, .26, .02), M4(0, 1.27, .132, -.06, 0, 0), col(o.tie), HB.chest); }
  if (o.vest){ g.add(new THREE.BoxGeometry(.4, .42, .3), M4(0, 1.28, .005), col(o.vest), HB.chest); g.add(new THREE.BoxGeometry(.3, .05, .01), M4(0, 1.36, .16), col(0xd8d8d8), HB.chest); }
  if (o.cop){
    g.add(new THREE.CylinderGeometry(.158, .158, .06, 14), M4(0, .99, 0, 0, 0, 0, 1, 1, .82), dark, HB.hips);
    g.add(new THREE.BoxGeometry(.05, .06, .02), M4(.08, 1.38, .125), col(0xd8b54a), HB.chest);
    g.add(new THREE.BoxGeometry(.06, .1, .06), M4(-.15, .95, .04), dark, HB.hips);
  }
  if (o.skirt) g.add(new THREE.CylinderGeometry(.15, .25, .42, 12), M4(0, .78, 0), T, HB.hips);
  g.add(new THREE.CylinderGeometry(.05, .056, .12, 8), M4(0, 1.52, 0), S, HB.neck);
  g.add(sph(.115, 16, 12), M4(0, 1.665, .005, 0, 0, 0, .92, 1.08, 1), S, HB.head);
  g.add(sph(.017, 6, 4), M4(.042, 1.678, .103), dark, HB.head); g.add(sph(.017, 6, 4), M4(-.042, 1.678, .103), dark, HB.head);
  g.add(new THREE.BoxGeometry(.024, .04, .03), M4(0, 1.648, .114), S, HB.head);
  g.add(new THREE.BoxGeometry(.045, .008, .01), M4(0, 1.612, .107), col(0x7a3b2e), HB.head);
  g.add(sph(.026, 6, 4), M4(.108, 1.662, 0, 0, 0, 0, .55, 1, 1), S, HB.head); g.add(sph(.026, 6, 4), M4(-.108, 1.662, 0, 0, 0, 0, .55, 1, 1), S, HB.head);
  g.add(new THREE.BoxGeometry(.035, .008, .01), M4(.044, 1.703, .104), Hc, HB.head); g.add(new THREE.BoxGeometry(.035, .008, .01), M4(-.044, 1.703, .104), Hc, HB.head);
  const hs = o.hairStyle, half = new THREE.SphereGeometry(.124, 16, 8, 0, Math.PI * 2, 0, Math.PI * .5);
  if (hs === 'short' || hs === 'long') g.add(half, M4(0, 1.672, -.012, -.38, 0, 0, .96, 1, 1.02), Hc, HB.head);
  if (hs === 'long'){ g.add(new THREE.BoxGeometry(.21, .3, .07), M4(0, 1.56, -.085), Hc, HB.head); }
  if (hs === 'cap'){ g.add(new THREE.CylinderGeometry(.118, .125, .08, 14), M4(0, 1.75, -.005), col(o.hat), HB.head); g.add(new THREE.BoxGeometry(.2, .014, .11), M4(0, 1.718, .105, .12, 0, 0), col(o.hat), HB.head); g.add(new THREE.BoxGeometry(.035, .03, .01), M4(0, 1.75, .122), col(0xd8b54a), HB.head); }
  if (hs === 'helmet'){ g.add(new THREE.SphereGeometry(.14, 14, 8, 0, Math.PI * 2, 0, Math.PI * .55), M4(0, 1.68, -.005, 0, 0, 0, 1, 1.05, 1.08), col(0x22252b), HB.head); g.add(new THREE.BoxGeometry(.2, .05, .04), M4(0, 1.69, .115), col(0x111111), HB.head); }
  if (hs === 'hood') g.add(new THREE.SphereGeometry(.14, 16, 10, 0, Math.PI * 2, 0, Math.PI * .62), M4(0, 1.675, -.025, -.55, 0, 0, 1, 1.05, 1.05), T, HB.head);
  for (const s of [1, -1]){
    const L = s > 0, A = L ? HB.armL : HB.armR, Fa = L ? HB.foreL : HB.foreR, Ha = L ? HB.handL : HB.handR;
    g.add(cap(.056, .19, 8), M4(.2 * s * sw, 1.3, 0), T, A);
    g.add(cap(.047, .17, 8), M4(.2 * s * sw, 1.02, 0), o.sleeve === 'long' ? T : S, Fa);
    g.add(sph(.05, 8, 6), M4(.2 * s * sw, .855, .005, 0, 0, 0, .75, 1.15, .62), S, Ha);
    const Th = L ? HB.thighL : HB.thighR, Sh = L ? HB.shinL : HB.shinR, Ft = L ? HB.footL : HB.footR;
    g.add(cap(.076, .3), M4(.1 * s, .7, 0), o.skirt ? S : P, Th);
    g.add(cap(.06, .3, 8), M4(.1 * s, .28, 0), o.skirt ? S : P, Sh);
    g.add(sph(1, 10, 6), M4(.1 * s, .045, .045, 0, 0, 0, .058, .048, .135), F, Ft);
  }
  return g.build();
}

// ---------- 총 모델 ----------
const WEAPONS = {
  bat: { name: '야구방망이', melee: true, dmg: 48, rate: .6, clip: 0, start: 0, spread: 0, range: 2.3, auto: false, hold: 'bat', len: 0, snd: null },
  fists: { name: '주먹', melee: true, dmg: 24, rate: .42, clip: 0, start: 0, spread: 0, range: 1.7, auto: false, hold: null, len: 0, snd: null },
  pistol: { name: '권총', dmg: 26, rate: .22, clip: 12, start: 72, spread: .012, range: 140, auto: false, hold: 'pistol', len: .17, snd: 'pistol' },
  smg: { name: '기관단총', dmg: 17, rate: .075, clip: 30, start: 120, spread: .032, range: 110, auto: true, hold: 'rifle', len: .4, snd: 'smg' },
  shotgun: { name: '샷건', dmg: 14, pellets: 8, rate: .85, clip: 6, start: 30, spread: .085, range: 60, auto: false, hold: 'rifle', len: .7, snd: 'shotgun' },
  rifle: { name: '돌격소총', dmg: 32, rate: .11, clip: 30, start: 120, spread: .014, range: 200, auto: true, hold: 'rifle', len: .75, snd: 'rifle' },
  sniper: { name: '저격총', dmg: 135, rate: 1.2, clip: 5, start: 20, spread: .0006, range: 420, auto: false, hold: 'rifle', len: 1.1, snd: 'sniper', scope: true },
  rpg: { name: '로켓 발사기', dmg: 0, rate: 1, clip: 1, start: 4, spread: .003, range: 300, auto: false, hold: 'rifle', len: .9, snd: null, rocket: true },
};
const WORDER = ['fists', 'bat', 'pistol', 'smg', 'shotgun', 'rifle', 'sniper', 'rpg'];
const GUN_GEO = {};
{
  const metal = col(0x26282c), dark = col(0x141518), wood = col(0x6b4226);
  const mk = parts => { const g = new GeoBuilder(); for (const [w, h, d, x, y, z, c, rx = 0] of parts) g.add(new THREE.BoxGeometry(w, h, d), M4(x, y, z, rx), c); return g.build(); };
  GUN_GEO.pistol = mk([[.035, .05, .19, 0, .03, .05, metal], [.032, .1, .045, 0, -.02, -.01, dark, .25]]);
  GUN_GEO.smg = mk([[.045, .07, .32, 0, .03, .1, metal], [.035, .1, .045, 0, -.03, 0, dark, .2], [.03, .13, .035, 0, -.05, .12, dark], [.02, .02, .12, 0, .04, .3, dark]]);
  GUN_GEO.shotgun = mk([[.05, .07, .38, 0, .03, .12, metal], [.03, .03, .45, 0, .05, .45, dark], [.045, .05, .2, 0, .0, .32, wood], [.045, .09, .26, 0, -.01, -.15, wood, .15]]);
  GUN_GEO.rifle = mk([[.05, .08, .42, 0, .03, .1, metal], [.025, .025, .34, 0, .045, .48, dark], [.035, .14, .05, 0, -.06, .14, dark, -.25], [.04, .1, .045, 0, -.03, -.03, dark, .25], [.045, .08, .24, 0, .01, -.2, dark], [.02, .05, .1, 0, .1, .1, dark]]);
  GUN_GEO.sniper = mk([[.05, .08, .5, 0, .03, .12, metal], [.025, .025, .62, 0, .045, .65, dark], [.05, .06, .26, 0, .12, .14, dark], [.035, .14, .05, 0, -.06, .14, dark, -.25], [.045, .1, .3, 0, .0, -.22, wood]]);
  GUN_GEO.rpg = mk([[.13, .13, 1.05, 0, .05, .2, col(0x4a5236)], [.16, .16, .16, 0, .05, .74, dark], [.035, .14, .05, 0, -.08, .05, dark], [.035, .14, .05, 0, -.08, .3, dark]]);
  GUN_GEO.fists = new THREE.BufferGeometry();
  for (const k in WEAPONS) WEAPONS[k].muzzle = { pistol: .15, smg: .36, shotgun: .68, rifle: .66, sniper: .95, rpg: .8, fists: 0 }[k];
}
const GUN_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .6 });

// ---------- 캐릭터 생성 ----------
const GEO_CACHE = new Map();
function createHumanModel(outfit){
  let geo = GEO_CACHE.get(outfit.key);
  if (!geo){ geo = makeHumanGeo(outfit); GEO_CACHE.set(outfit.key, geo); }
  const bones = BONES.map(([n, p, x, y, z]) => { const b = new THREE.Bone(); b.name = n; b.position.set(x, y, z); return b; });
  BONES.forEach(([n, p], i) => { if (p >= 0) bones[p].add(bones[i]); });
  for (const i of [HB.armL, HB.foreL, HB.handL, HB.armR, HB.foreR, HB.handR]) bones[i].rotation.order = 'YXZ';
  const mesh = new THREE.SkinnedMesh(geo, HUMAN_MAT);
  mesh.add(bones[0]); mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones));
  mesh.castShadow = true; mesh.frustumCulled = false;
  const group = new THREE.Group(); group.rotation.order = 'YXZ'; group.add(mesh);
  const gun = new THREE.Mesh(GUN_GEO.pistol, GUN_MAT); gun.castShadow = true; gun.visible = false; group.add(gun);
  return { group, mesh, bones, gun };
}

const _hq = new THREE.Quaternion(), _hq2 = new THREE.Quaternion(), _gq = new THREE.Quaternion(), _hv = V3();
const GUN_OFF = new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), Math.PI / 2);
const _eA = new THREE.Euler();
// h.anim: { phase, spd, fwd, side, aim, pitch, hold, air, panic, flinch, dead, deadT, fall }
function animHuman(h, dt){
  const a = h.anim, B = h.bones;
  const target = Math.hypot(h.vx || 0, h.vz || 0);
  a.spd = damp(a.spd, target, 10, dt);
  const s = a.spd, moveT = clamp(s / 1.2, 0, 1), runT = clamp((s - 2.4) / 2.8, 0, 1);
  const dir = a.fwd < -0.3 ? -1 : 1;
  a.phase += dir * (s / lerp(1.5, 2.7, runT)) * Math.PI * 2 * dt;
  const sw = Math.sin(a.phase), cw = Math.cos(a.phase);
  const R = (i, x, y = 0, z = 0) => B[i].rotation.set(x, y, z);
  if (a.dead){
    a.deadT += dt;
    const k = clamp(a.deadT / .55, 0, 1), e = 1 - (1 - k) * (1 - k);
    R(HB.armL, -.4, 0, 1.3 * e); R(HB.armR, -.2, 0, -1.2 * e); R(HB.foreL, -.3); R(HB.foreR, -.6);
    R(HB.thighL, -.15 * e); R(HB.thighR, .2 * e); R(HB.shinL, .3 * e); R(HB.shinR, .1); R(HB.spine, 0); R(HB.chest, 0); R(HB.head, 0, .4 * e, 0); R(HB.hips, 0);
    B[HB.hips].position.y = .95;
    h.group.rotation.x = a.fallDir * (Math.PI / 2) * e;
    h.gun.visible = false;
    return;
  }
  const legA = lerp(.45, .85, runT) * moveT, kneeA = lerp(.35, 1.15, runT) * moveT;
  const side = clamp(a.side || 0, -1, 1), fwdA = 1 - Math.abs(side) * .5;
  R(HB.thighL, sw * legA * fwdA, 0, side * sw * .25 * moveT); R(HB.thighR, -sw * legA * fwdA, 0, -side * sw * .25 * moveT);
  R(HB.shinL, kneeA * Math.max(0, -cw) + .06 * moveT); R(HB.shinR, kneeA * Math.max(0, cw) + .06 * moveT);
  R(HB.footL, -(B[HB.thighL].rotation.x + B[HB.shinL].rotation.x) * .5); R(HB.footR, -(B[HB.thighR].rotation.x + B[HB.shinR].rotation.x) * .5);
  B[HB.hips].position.y = .95 - moveT * (.015 + runT * .04) + (1 - Math.abs(sw)) * moveT * (.025 + .03 * runT);
  const breathe = Math.sin(performance.now() * .002 + (h.seed || 0)) * .02;
  R(HB.hips, 0, sw * .09 * moveT, 0);
  R(HB.spine, runT * .2 * moveT - (a.flinch || 0) * .5, 0, 0);
  const am = a.aim, p = a.pitch || 0;
  // 기본 팔 흔들기
  const armA = lerp(.35, .95, runT) * moveT;
  let aLx = -sw * armA, aLy = 0, aLz = .09, fL = -.18 - runT * 1.2 * moveT;
  let aRx = sw * armA, aRy = 0, aRz = -.09, fR = -.18 - runT * 1.2 * moveT;
  if (a.handsUp){ aLx = -2.85; aRx = -2.85; fL = -.6; fR = -.6; aLz = .35; aRz = -.35; }
  else if (a.panic && moveT > .5){ aLx = -2.7 + sw * .25; aRx = -2.7 - sw * .25; fL = -.5; fR = -.5; aLz = .3; aRz = -.3; }
  if (a.hold === 'rifle' && am < .5){ aRx = -.45; aRy = .2; fR = -1.1; aLx = -.75; aLy = -.55; fL = -1.25; aRz = 0; aLz = 0; }
  if (am > 0){
    let tRx, tRy, tfR, tLx, tLy, tfL;
    if (a.hold === 'rifle'){ tRx = -1.2 - p * .8; tRy = .3; tfR = -1.15; tLx = -1.42 - p; tLy = -.5; tfL = -.3; }
    else { tRx = -Math.PI / 2 - p; tRy = .05; tfR = -.02; tLx = -Math.PI / 2 - p + .12; tLy = -.6; tfL = -.4; }
    aRx = lerp(aRx, tRx, am); aRy = lerp(aRy, tRy, am); fR = lerp(fR, tfR, am); aRz = lerp(aRz, 0, am);
    aLx = lerp(aLx, tLx, am); aLy = lerp(aLy, tLy, am); fL = lerp(fL, tfL, am); aLz = lerp(aLz, 0, am);
  }
  if (a.punch > 0){ const k = Math.sin(Math.min(1, (1 - a.punch) * 1.6) * Math.PI); aRx = -.4 - k * 1.25; aRy = .35 * k; fR = -1.3 + k * 1.15; aLx = -.9; aLy = -.4; fL = -1.6; a.punch = Math.max(0, a.punch - dt * 2.6); }
  if (a.recoil > 0){ aRx -= a.recoil * .25; a.recoil = Math.max(0, a.recoil - dt * 8); }
  R(HB.armL, aLx, aLy, aLz); R(HB.armR, aRx, aRy, aRz); R(HB.foreL, fL); R(HB.foreR, fR); R(HB.handL, 0); R(HB.handR, 0);
  R(HB.chest, -p * .25 * am + breathe, -sw * .12 * moveT + (a.twist || 0), 0);
  R(HB.head, -p * .35 * am, -(a.twist || 0) * .5, 0);
  if (a.air){ R(HB.thighL, -.7); R(HB.thighR, -.2); R(HB.shinL, 1.1); R(HB.shinR, .6); }
  if (a.flinch > 0) a.flinch = Math.max(0, a.flinch - dt * 4);
  // 총 위치
  const gun = h.gun;
  if (a.hold){
    gun.visible = true;
    h.group.updateMatrixWorld(true);
    B[HB.handR].getWorldPosition(_hv); h.group.worldToLocal(_hv);
    B[HB.handR].getWorldQuaternion(_hq); h.group.getWorldQuaternion(_hq2); _hq2.invert().multiply(_hq).multiply(GUN_OFF);
    _gq.setFromEuler(_eA.set(-p, 0, 0));
    gun.quaternion.copy(_hq2).slerp(_gq, clamp(am * 1.4, 0, 1));
    gun.position.copy(_hv);
    if (a.hold === 'rifle' && am > .3){ gun.position.y += .03; }
  } else gun.visible = false;
}
function newAnim(){ return { punch: 0, handsUp: false, phase: rand() * 6, spd: 0, fwd: 1, side: 0, aim: 0, pitch: 0, hold: null, air: false, panic: false, flinch: 0, dead: false, deadT: 0, fallDir: -1, recoil: 0, twist: 0 }; }
