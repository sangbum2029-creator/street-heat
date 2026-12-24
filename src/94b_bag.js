// =================== 등에 멘 돈가방: 미입금 돈이 많을수록 불룩해지고 지폐가 삐져나온다 ===================
const DUF = { m: null, bills: null, k: 0, w: 0 };
function dufBuild(){
  const P = player, i = HB.chest, inv = P.mesh && P.mesh.skeleton && P.mesh.skeleton.boneInverses[i]; if (!inv || !P.bones[i]) return false; const g = new GeoBuilder(), C = 0x56603a, D = 0x2c3022, S = 0xcaa24a;
  gCyl(g, .125, .125, .36, 0, 1.2, -.235, C, 14, 0, 0, 1.25); for (const s of [-1, 1]){ const a = 1.25, x = s * .18 * Math.sin(a), y = s * -.18 * Math.cos(a); gSph(g, x, 1.2 + y, -.235, .118, .118, .124, D, 12); gCyl(g, .13, .13, .035, x * .55, 1.2 + y * .55, -.235, D, 14, 0, 0, a); }
  gBox(g, .26, .012, .02, .03, 1.327, -.255, S, 0, 0, -.32); gBox(g, .16, .11, .03, .02, 1.17, -.362, D, 0, 0, -.32); gBox(g, .12, .012, .034, .025, 1.2, -.364, S, 0, 0, -.32);
  // 어깨끈: 왼쪽 어깨에서 오른쪽 허리로
  for (const [a, b] of [[[-.1, 1.485, -.07], [-.1, 1.492, .05]], [[-.1, 1.492, .05], [-.045, 1.4, .115]], [[-.045, 1.4, .115], [.04, 1.26, .132]], [[.04, 1.26, .132], [.115, 1.12, .1]], [[.115, 1.12, .1], [.155, 1.08, -.02]], [[.155, 1.08, -.02], [.12, 1.12, -.17]], [[-.1, 1.485, -.07], [-.12, 1.34, -.2]]]){ gBeam(g, ...a, ...b, .036, D); } gBox(g, .05, .05, .014, .0, 1.33, .134, S, -.2, 0, .55);
  const geo = g.build(); geo.applyMatrix4(inv); const m = DUF.m = new THREE.Mesh(geo, LM_MAT); m.castShadow = true; P.bones[i].add(m);
  const q = new GeoBuilder(); for (let k = 0; k < 7; k++) gBox(q, .085, .004, .042, -.09 + k * .03, 1.355 - k * .008 + (k % 2) * .012, -.245 + (k % 3) * .018, k % 2 ? 0xbfe0bd : 0x9fcfa4, .5 - (k % 3) * .4, k * .7, .9 + (k % 4) * .25); const bg = q.build(); bg.applyMatrix4(inv); DUF.bills = new THREE.Mesh(bg, LM_MAT); m.add(DUF.bills); return true;
}
function dufFrame(dt){
  const P = player; if (!DUF.m && (LOOT.amt < 500 || !dufBuild())) return; const on = LOOT.amt >= 500 && !P.inCar && !P.dead && !AR.on && !LOOT.bag && P.group.visible; DUF.m.visible = on; if (!on) return;
  const k = clamp(.78 + Math.log10(LOOT.amt / 3000 + 1) * .3, .78, 1.32), sp = Math.hypot(P.vx || 0, P.vz || 0); DUF.k = damp(DUF.k || k, k, 4, dt); DUF.w += dt * (2 + sp * 1.9); DUF.bills.visible = LOOT.amt > 9000; const b = Math.sin(DUF.w) * Math.min(1, sp / 6) * .012; DUF.m.scale.set(1, 1, DUF.k); DUF.m.position.set(0, b, 0);
  if (LOOT.amt > 30000 && sp > 5.5 && rand() < dt * .8){ const a = P.yaw; FXN.emit(P.pos.x - Math.sin(a) * .35, P.pos.y + 1.4, P.pos.z - Math.cos(a) * .35, RR(-.5, .5), RR(.4, 1), RR(-.5, .5), 1.2, .2, .2, C_BILL, 1, 1.2, 1); }
}
const updateExtrasBG = updateExtras;
updateExtras = function(dt){ updateExtrasBG(dt); guard('돈가방', () => dufFrame(dt)); };
