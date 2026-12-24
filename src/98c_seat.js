// =================== 내 차 안의 나: 옷차림 그대로 운전석에 앉아 핸들을 돌린다 ===================
const _stE = new THREE.Euler(), _stV = new THREE.Vector3(), SEAT = { on: null };
const seatable = c => !!c && !c.dead && !c.t.bike && !c.t.open && !!c.t._pl;
function seatOff(){ const c = SEAT.on; if (!c) return; SEAT.on = null; c.seated = false; if (player){ player.anim.drive = 0; if (!player.inCar) player.anim.ride = false; } }
const updatePlayerCarST = updatePlayerCar;
updatePlayerCar = function(dt){
  updatePlayerCarST(dt); const P = player, c = P.car; if (!P.inCar || !seatable(c)){ seatOff(); return; }
  if (SEAT.on !== c){ seatOff(); SEAT.on = c; } const t = c.t, a = P.anim, G = P.group; _stE.set(c.pitch || 0, c.yaw, c.roll || 0);
  _stV.set(t.tri ? 0 : .4, t.sy ?? Math.min(t.h1 - .9 + (t.dy || 0), t.h2 - 1.46), t.dz ?? t.cabO + .1).applyEuler(_stE); G.position.set(c.x + _stV.x, c.y + _stV.y + (c.hop || 0) + (c.chassis ? c.chassis.position.y : 0), c.z + _stV.z); G.rotation.copy(_stE);
  const near = Math.hypot(camera.position.x - G.position.x, camera.position.y - G.position.y - 1.2, camera.position.z - G.position.z) < 1.15; c.seated = !near; G.visible = !near; P.yaw = c.yaw; a.twist = 0;
  a.ride = true; a.drive = 1; a.steer = damp(a.steer || 0, clamp(c.steer * 2.2, -1, 1), 10, dt); a.gas = damp(a.gas || 0, clamp(c.vF * .1, 0, 1), 5, dt); animHuman(P, dt);
};
const updatePlayerST = updatePlayer;
updatePlayer = function(dt){ if (SEAT.on && (!player.inCar || player.car !== SEAT.on)) seatOff(); updatePlayerST(dt); };
