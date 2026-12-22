// =================== 퀄리티: 휴대폰 조작감 ===================
// 시점: 화면 크기에 맞춘 감도 + 빠르게 밀면 조금 더 돌아감
let _tlT = 0;
function touchLook(dx, dy, k){
  const now = performance.now(), dtm = Math.max(8, now - _tlT); _tlT = now; inp.lookT = now;
  const base = 2.05 / Math.min(innerWidth, innerHeight), spd = Math.hypot(dx, dy) / dtm * 1000, acc = 1 + clamp((spd - 700) / 2000, 0, .55);
  look(dx, dy, base * k * acc);
}
// 운전: 작은 조향은 부드럽게, 옆으로 꺾어도 가속 유지 (아래로 당기면 브레이크·후진)
function touchDrive(mv){
  if (!IS_TOUCH || (!inp.mx && !inp.my)) return mv;
  const ax = Math.abs(mv.x), sx = Math.sign(mv.x) * Math.pow(ax, 1.45), th = mv.y > -.28 ? clamp(mv.y + ax * .7, 0, 1) : mv.y;
  return { x: sx, y: th, m: mv.m };
}
// 걸을 때 카메라가 가는 방향을 천천히 따라감 (시점을 직접 돌린 직후·조준 중에는 안 함)
const updateCameraQ0 = updateCamera;
updateCamera = function(dt){
  const P = player;
  if (IS_TOUCH && P && !P.inCar && !P.dead && !paused){
    const mv = moveInput(), now = performance.now();
    if (mv.m > .35 && mv.y > -.25 && !isAiming() && !inp.fire && !(P.aimHold > 0) && now - (inp.lookT || 0) > 650){
      const off = Math.atan2(mv.x, Math.max(.25, mv.y)) * .9, rate = .45 * mv.m * Math.min(1, Math.abs(mv.x) * 1.4 + .1);
      cam.yaw += angDiff(cam.yaw, cam.yaw - off) * (1 - Math.exp(-rate * dt));
      cam.pitch += (-.08 - cam.pitch) * (1 - Math.exp(-.6 * dt));
    }
  }
  updateCameraQ0(dt);
};
// 조준 보정: 수배 중인 경찰과 다른 플레이어도 대상, 가까울수록 더 잘 붙음
aimAssist = function(dt){
  let best = null, bs = .24, bd = 0;
  camera.getWorldDirection(_v1);
  const consider = (x, y, z) => { _v2.set(x, y, z); _v3.copy(_v2).sub(camera.position); const d = _v3.length(); if (d > 60 || d < .5) return; _v3.divideScalar(d);
    const ang = Math.acos(clamp(_v3.dot(_v1), -1, 1)) - Math.min(.06, 1.2 / d); if (ang < bs){ bs = ang; best = _v3.clone(); bd = d; } };
  const wanted = W.stars || 0;
  for (const h of humans){ if (h.dead || !h.group.visible) continue; if (!(h.hostile || h.kind === 'gang' || h.kind === 'boss' || (h.kind === 'cop' && wanted > 0))) continue; consider(h.group.position.x, h.group.position.y + 1.25, h.group.position.z); }
  if (NET.on && !NET.peace) for (const pr of NET.peers.values()){ const h = pr.h; if (!h || h.anim.dead || !h.group.visible || (pr.flags & 8)) continue; consider(h.group.position.x, h.group.position.y + 1.25, h.group.position.z); }
  if (!best) return;
  const ty = Math.atan2(best.x, best.z), tp = Math.asin(clamp(best.y, -1, 1)), k = 1 - Math.exp(-(5 + clamp(20 / bd, 0, 4)) * dt);
  cam.yaw += angDiff(cam.yaw, ty) * k; cam.pitch += (tp - cam.pitch) * k;
};
