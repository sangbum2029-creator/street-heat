// =================== 첫걸음: 자유 모드에 처음 온 사람에게 할 일을 하나씩 알려 준다 ===================
const TUT = { i: 0, t: 0, idle: 0, p0: null, tgt: null, on: false };
const TUT_STEPS = [
  { txt: () => IS_TOUCH ? '왼쪽 엄지로 조금 걸어 보세요' : 'WASD로 조금 걸어 보세요', done: p => TUT.p0 && Math.hypot(p.x - TUT.p0.x, p.z - TUT.p0.z) > 7 },
  { txt: () => '차에 타 보세요', at: p => { let b = null, bd = 90; for (const c of cars){ if (c.dead || c.remote || c.ai || c.t.fly || c.t.boat || c.t.plane) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd){ bd = d; b = c; } } return b; }, done: () => player.inCar },
  { txt: () => '버스 정류장에 붙은 AI 추천 순위를 보러 가세요', at: p => nearestOf(RANKP.list.filter(s => s.k === 'home'), p.x, p.z), near: 9, done: (p, d) => d < 9 },
  { txt: () => IS_TOUCH ? '위쪽 휴대폰 버튼을 눌러 보세요' : 'B키로 휴대폰을 열어 보세요', done: () => TUT.phone },
  { txt: () => '휴대폰에서 추천 거리를 눌러 AI의 1위를 맞혀 보세요', done: () => !!REC.on },
];
const tutLive = () => TUT.on && TUT.i < TUT_STEPS.length && !STORY.on && !NET.on;
function tutFrame(dt){
  if (!tutLive() || (REC.on && TUT.i < TUT_STEPS.length - 1)) return; const p = nowPos(), S = TUT_STEPS[TUT.i]; if (!TUT.p0) TUT.p0 = { x: p.x, z: p.z };
  TUT.t -= dt; if (TUT.t <= 0){ TUT.t = .5; TUT.tgt = S.at ? S.at(p) : null; } const d = TUT.tgt ? Math.hypot(TUT.tgt.x - p.x, TUT.tgt.z - p.z) : 1e9;
  if (S.done(p, d)){ TUT.i++; TUT.idle = TUT.t = 0; TUT.tgt = null; player.money += TUT.i === TUT_STEPS.length ? 500 : 100; sfx('cash'); notify(TUT.i === TUT_STEPS.length ? '첫걸음을 모두 마쳤어요. $500을 받았어요' : `잘했어요. $100을 받았어요 (${TUT.i}/${TUT_STEPS.length})`, 3); updateHUD(true); saveLocal(); return; }
  if (MS.active || HEIST.on || EV.cur || REC.on) return; TUT.idle += dt; if (TUT.idle > 150){ TUT.on = false; return; }   // 따라오지 않으면 더 붙잡지 않는다
  MS.cool = Math.max(MS.cool, 12); objText = `<b>첫걸음 ${TUT.i + 1}/${TUT_STEPS.length}</b> ${S.txt()}${TUT.tgt && d < 1e8 ? ` · ${Math.round(d)}m` : ''}`;
}
const openUITT = openUI;
openUI = function(kind){ if (kind === 'phone') TUT.phone = true; return openUITT(kind); };
const updateMissionTT = updateMission;
updateMission = function(dt){ updateMissionTT(dt); tutFrame(dt); };
const gpsTargetTT = gpsTarget;
gpsTarget = function(){ const t = gpsTargetTT(); return t || (tutLive() && TUT.tgt ? { x: TUT.tgt.x, z: TUT.tgt.z } : null); };
const extrasInitTT = extrasInit;
extrasInit = function(d){ extrasInitTT(d); TUT.i = d && typeof d.tut === 'number' ? d.tut : d && (stats.time > 240 || (d.money || 0) > 2000) ? TUT_STEPS.length : 0; TUT.on = TUT.i < TUT_STEPS.length; };
const extraSnapTT = extraSnap;
extraSnap = function(){ return { ...extraSnapTT(), tut: TUT.i }; };
