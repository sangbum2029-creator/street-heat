// =================== 손끝: 탄피, 발소리, 엔진, 거리의 소리 ===================
// ---------- 탄피가 나오는 총 ----------
const SHELL_OF = { pistol: 0, smg: 0, rifle: 1, sniper: 1, shotgun: 2, lmg: 1, mg: 1 }, playerShootFL = playerShoot;
playerShoot = function(w){ playerShootFL(w); const k = SHELL_OF[player.cur], l = MZ.last; if (k === undefined || w.silent || player.inCar || !l || l.t !== gameT || !l.d) return; fxShell(l.p, l.d, k); };
