// =================== 휴대폰 손맛: 자동 사격, 떨림, 음악 켜고 끄기 ===================
for (const [k, v] of [['auto', 1], ['vib', 1], ['mus', 1]]) if (SET[k] === undefined) SET[k] = v;
const AF = { mine: false, hot: 0, cool: 0, at: 0 }, AF_D = { pistol: 38, smg: 42, shotgun: 14, rifle: 62, sniper: 130, lmg: 60, magnum: 50, revolver: 45 };   // 총마다 저절로 쏘는 거리
// 조준선 바로 앞에 쏠 만한 적이 보이는지. 도시에서는 나를 노리는 상대에게만 쏜다
function autoFind(){
  const P = player, D = P && AF_D[P.cur]; if (!D || P.inCar || P.dead || uiOpen || NET.typing || (AR.on && (!AR.play || AR.pod))) return false; camera.getWorldDirection(_v1); const c = camera.position, w = P.cur === 'sniper' ? .26 : .4; let best = 1e9;
  const near = (x, y, z, see) => { _v2.set(x - c.x, y + 1.15 - c.y, z - c.z); const t = _v2.dot(_v1); if (t < 1 || t > D + 4 || t >= best) return; if (Math.sqrt(Math.max(0, _v2.lengthSq() - t * t)) < w + t * .008 && see()) best = t; };
  if (NET.on && !NET.peace) for (const p of NET.peers.values()){ if (!p.buf.length || (p.flags & 13) || peerMate(p) || (!AR.on && !(NET.lastBy && NET.lastBy.id === p.id && gameT - NET.lastBy.t < 6))) continue; near(p.x, p.y, p.z, () => AR.on ? p.los : hasLOS(c.x, c.y, c.z, p.x, p.y + 1.2, p.z)); }
  if (!AR.on) for (const h of humans){ if (h.dead || !h.hostile || !h.group.visible) continue; const g = h.group.position; near(g.x, g.y, g.z, () => hasLOS(c.x, c.y, c.z, g.x, g.y + 1.2, g.z)); } return best < 1e9;
}
function autoFrame(dt){
  const see = !!SET.auto && autoFind(); AF.hot = see ? AF.hot + dt : 0; AF.cool = see ? .16 : AF.cool - dt; if (see && AR.on) hintOnce('t-auto', '조준선이 적에게 닿으면 저절로 쏴요. 일시정지에서 끌 수 있어요');
  if (AF.hot > .07 && fireId === null){ AF.mine = inp.fire = true; } else if (AF.mine && (AF.cool <= 0 || fireId !== null)){ AF.mine = false; if (fireId === null) inp.fire = false; }
  if (AR.on) hud.cross.classList.toggle('hot', see); tb.fire.classList.toggle('auto', AF.mine);
}
const updatePlayerTC = updatePlayer;
updatePlayer = function(dt){ if (IS_TOUCH || AF.test) guard('자동 사격', () => autoFrame(dt)); updatePlayerTC(dt); };
// ---------- 떨림: 맞히면 짧게, 쓰러뜨리면 두 번, 맞으면 길게 ----------
const vibTC = vib, hitMarkerTC = hitMarker, damagePlayerTC = damagePlayer;
vib = function(ms){ if (SET.vib) vibTC(ms); };
hitMarker = function(kill, head){ hitMarkerTC(kill, head); const t = performance.now(); if (kill){ AF.at = t; vib([22, 36, 34]); } else if (t - AF.at > 90){ AF.at = t; vib(head ? 16 : 9); } };
damagePlayer = function(dmg, from){ const was = player.hp + player.armor; damagePlayerTC(dmg, from); if (player.hp + player.armor < was) vib(Math.min(70, 16 + dmg)); };
// ---------- 설정 단추 ----------
const applySettingsTC = applySettings;
applySettings = function(save){ applySettingsTC(save); setOpt('bAuto', '자동 사격: ' + (SET.auto ? '켬' : '끔')); setOpt('bVib', '진동: ' + (SET.vib ? '켬' : '끔')); setOpt('bMus', '대전 음악: ' + (SET.mus ? '켬' : '끔')); };
for (const [id, k] of [['bAuto', 'auto'], ['bVib', 'vib'], ['bMus', 'mus']]){ $(id).addEventListener('click', () => { SET[k] = 1 - SET[k]; applySettings(true); if (k === 'vib') vib(40); }); if (!IS_TOUCH && k !== 'mus') $(id).remove(); }
if (!IS_TOUCH) for (const id of ['bAuto', 'bVib']) if (!$(id)){ const b = uiEl('button'); b.id = id; b.hidden = true; document.body.append(b); }
if (IS_TOUCH) KEYS.splice(3, 0, ['자동 사격', '조준선이 적에게 닿으면 저절로 쏴요']);
