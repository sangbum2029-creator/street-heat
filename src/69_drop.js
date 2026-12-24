// =================== 보급 상자: 5분마다 하늘에서 떨어진다. 온라인에서는 모두에게 같은 때, 같은 자리에 떨어지고 먼저 연 사람이 갖는다 ===================
const SD_GAP = 300e3, SD_FALL = 24, SD_STAY = 285, SD = { n: -1, k: '', on: false, open: false, x: 0, z: 0, y: 0, g: null, hold: 0, t: 0, told: 0, boys: [], item: '' };
const SD_ITEM = [['armor', '방탄복'], ['rifle', '돌격소총과 탄약'], ['sniper', '저격총과 탄약'], ['rpg', '로켓 발사기'], ['armor', '방탄복']];
// 떨어질 자리: 같은 시각이면 어느 화면에서나 같은 곳을 고른다
function dropSpot(n, k){
  const r = mulberry32(n * 7919 + [...k].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 7)), A = k === 'home' ? null : ABROAD.find(q => q.key === k), cx = A ? A.photo.x : 0, cz = A ? A.photo.z : 0, R = A ? 170 : 480;
  for (let i = 0; i < 90; i++){ const x = cx + (r() * 2 - 1) * R, z = cz + (r() * 2 - 1) * R; if (!onLand(x, z, 10) || mountY(x, z) > -1.5) continue; bldNear(x, z, SD.near || (SD.near = [])); if (SD.near.some(B => x > B.x0 - 5 && x < B.x1 + 5 && z > B.z0 - 5 && z < B.z1 + 5)) continue; return { x: Math.round(x), z: Math.round(z) }; } return null;
}
function dropMesh(){
  const G = new THREE.Group(), g = new GeoBuilder(), { red: RED, paper: PAPER, ink: INK, yel: YEL } = AMC; gBox(g, 1.7, 1.2, 1.2, 0, .6, 0, RED); for (const y of [.08, 1.14]) gBox(g, 1.76, .14, 1.26, 0, y, 0, INK); for (const s of [-1, 1]) for (const t of [-1, 1]) gBox(g, .16, 1.24, .16, s * .8, .6, t * .55, INK); for (const s of [-1, 1]){ gBox(g, .9, .5, .02, 0, .62, s * .61, PAPER); gBox(g, .5, .1, .03, 0, .62, s * .62, RED); gBox(g, .1, .36, .03, 0, .62, s * .62, RED); }
  const box = new THREE.Mesh(g.build(), mapMat('main')); box.castShadow = true; const lid = new GeoBuilder(); gBox(lid, 1.8, .12, 1.3, 0, .06, .65, YEL); const top = new THREE.Mesh(lid.build(), mapMat('main')); top.position.set(0, 1.2, -.65);
  const cg = new GeoBuilder(); for (let i = 0; i < 12; i++){ const a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283; gBeam(cg, Math.cos(a) * 3.1, 5.2, Math.sin(a) * 3.1, 0, 1.3, 0, .03, INK); } const can = new THREE.Mesh(new THREE.SphereGeometry(3.3, 24, 8, 0, 6.2832, 0, 1.25), new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .9 })), P = can.geometry.attributes, C = new Float32Array(P.position.count * 3), A = col(0xe9e0cb), B = col(0xb8301a); for (let i = 0; i < P.position.count; i++){ const q = (Math.floor(P.uv.getX(i) * 12 + .001) % 2 ? A : B); C.set([q.r, q.g, q.b], i * 3); } can.geometry.setAttribute('color', new THREE.BufferAttribute(C, 3)); can.position.y = 4.4; can.scale.y = .8; const str = new THREE.Mesh(cg.build(), mapMat('main')), chute = new THREE.Group(); chute.add(can, str);
  const ray = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 150, 20, 1, true).translate(0, 75, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uA: { value: 1 } }, vertexShader: 'varying vec2 vU; varying vec3 vN, vP; void main(){ vU = uv; vN = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float uT, uA; varying vec2 vU; varying vec3 vN, vP; void main(){ vec2 n = normalize(vN.xz), v = normalize(vP.xz); float f = pow(abs(dot(n, v)), 1.6), e = pow(max(0., 1. - vU.y), 1.1), p = .86 + .14 * sin(vU.y * 60. - uT * 5.); gl_FragColor = vec4(mix(vec3(1.25, .3, .03), vec3(1.7, .85, .25), f * f), e * p * f * uA); }' })); ray.renderOrder = 4; ray.frustumCulled = false; G.add(box, top, chute, ray); Object.assign(G, { box, top, chute, ray }); G.visible = false; scene.add(G); return G;
}
const dropBusy = () => !started || STORY.on || REC.on || AR.on || ROOM.cur || JAIL.on || HEIST.on;
function dropEnd(){ SD.on = false; if (SD.g) SD.g.visible = false; for (const h of SD.boys) if (!h.dead) h.dropBoy = false; SD.boys = []; }
function supplyFrame(dt){
  if (dropBusy()){ if (SD.on && SD.g) SD.g.visible = false; return; } SD.t -= dt; const now = NET.on ? netNow() : locNow(), n = Math.floor(now / SD_GAP), into = (now - n * SD_GAP) / 1000, P = player, p = nowPos(), k = LOOT.here || 'home';
  if (n !== SD.n || k !== SD.k){ dropEnd(); SD.n = n; SD.k = k; SD.open = NET.on && !!SD.gone && SD.gone.has(n + ':' + k); const q = dropSpot(n, k); if (!q || into > SD_STAY - 20) return; Object.assign(SD, { on: true, x: q.x, z: q.z, hold: 0, item: SD_ITEM[Math.floor(mulberry32(n * 31 + 5)() * SD_ITEM.length)], told: 0 }); if (!SD.g) SD.g = dropMesh(); }
  if (!SD.on) return; if (into > SD_STAY) return dropEnd(); const G = SD.g, gy = groundY(SD.x, SD.z), fall = clamp(into / SD_FALL, 0, 1), d = Math.hypot(p.x - SD.x, p.z - SD.z); SD.y = gy + (1 - fall) * 130; G.visible = d < 900; G.position.set(SD.x + Math.sin(into * .9) * (1 - fall) * 2, SD.y, SD.z); G.ray.visible = !SD.open; G.ray.material.uniforms.uT.value += dt; G.ray.material.uniforms.uA.value = clamp((d - 3) / 14, 0, 1) * .72; G.chute.visible = fall < 1 && !SD.open; G.top.rotation.x = damp(G.top.rotation.x, SD.open ? -1.9 : 0, 6, dt); if (fall < 1) G.chute.rotation.z = Math.sin(into * 1.6) * .08;
  if (!SD.told && !SD.open){ SD.told = 1; if (d < 1200 && into < SD_STAY - 60){ const w = regionAt(SD.x, SD.z)[0]; notify(fall < 1 ? `보급 상자가 ${w}에 떨어지고 있어요. 지도에 표시했어요` : `${w}에 아직 안 연 보급 상자가 있어요`, 5); tone(520, 880, .22, .05, 'triangle'); } }
  if (!SD.open && !SD.hold && NET.on && SD.gone && SD.gone.has(n + ':' + k)) SD.open = true; if (SD.open || P.dead) return;
  // 상자를 노리는 갱단 셋
  if (fall >= 1 && d < 85 && !SD.boys.length){ for (let i = 0; i < 3; i++){ const a = i * 2.1 + SD.n, q = { x: SD.x + Math.cos(a) * 4.6, z: SD.z + Math.sin(a) * 4.6 }; collideCircle(q, .5); const h = spawnHuman('gang', q.x, q.z, { route: false }); if (h){ h.weapon = h.weapon || 'pistol'; h.gun.geometry = GUN_GEO[h.weapon]; h.dropBoy = true; SD.boys.push(h); } } } if (d < 26) for (const h of SD.boys) if (!h.dead && !h.hostile) setHostile(h);
  if (fall < 1 || P.inCar || d > 2.5){ SD.hold = Math.max(0, SD.hold - dt); return; } SD.hold += dt; hintNow(`보급 상자 여는 중 ${Math.min(99, Math.round(SD.hold / 2.2 * 100))}%`); if (SD.t <= 0){ SD.t = .35; sfx('scrape', SD.x, SD.z, .5); } if (SD.hold >= 2.2) dropTake();
}
function dropTake(){
  const P = player, [k, nm] = SD.item, cash = 1200 + (SD.n % 5) * 200; SD.open = true; P.money += cash; stats.drops = (stats.drops || 0) + 1; P.grenades = Math.min(9, P.grenades + 2); if (k === 'armor') P.armor = 100; else { const w = WEAPONS[k], h = P.weapons[k]; if (h) h.ammo += w.clip * 3; else P.weapons[k] = { clip: w.clip, ammo: w.clip * 3 }; } sfx('mission'); vib([60, 50, 60]); showBanner('보급 상자를 열었어요', `${nm} · 수류탄 2개 · +${won(cash)}`, 'win'); netSend({ t: 'drop', n: SD.n, k: SD.k }); setTimeout(() => dailyEvent('drop', 1), 2600); achieve('drop1'); updateHUD(true); saveLocal();
  for (let i = 0; i < 26; i++) FXA.emit(SD.x, SD.y + 1.1, SD.z, RR(-2, 2), RR(2, 6), RR(-2, 2), RR(.5, 1), .2, .04, C_SPARK, 1, 7, .6);
}
const netMsgSD = netMsg;
netMsg = function(m){ if (m.t === 'welcome' && Array.isArray(m.dr)) SD.gone = new Set(m.dr); if (m.t === 'drop'){ (SD.gone = SD.gone || new Set()).add(m.n + ':' + m.k); const p = NET.peers.get(m.id); if (p && SD.on && !SD.open && m.n === SD.n && m.k === SD.k){ SD.open = true; notify(`${J(p.name, '이')} 보급 상자를 먼저 열었어요`, 4); } return; } netMsgSD(m); };
const netRadarSD = netRadar;
netRadar = function(dot){ netRadarSD(dot); if (SD.on && !SD.open && !dropBusy() && Math.floor(gameT * 2) % 2) dot(SD.x, SD.z, '#ff7a20', 6, true); };
const storyMapIconSD = storyMapIcon;
storyMapIcon = function(icon){ storyMapIconSD(icon); if (SD.on && !SD.open) icon(SD.x, SD.z, '▼', '#b8301a', 14); };
MAP_ICON['▼'] = ['#b8301a', '보급 상자'];
DAILY_POOL.push({ id: 'drop', n: '보급 상자 1개 열기', goal: 1, r: 1500 }, { id: 'arwin', n: '실시간 대전에서 한 판 이기기', goal: 1, r: 2500 }, { id: 'arkill', n: '실시간 대전에서 15명 쓰러뜨리기', goal: 15, r: 1500 });
ACH.push(['drop1', '하늘이 준 선물', '보급 상자 처음 열기']);
const updateExtrasSD = updateExtras;
updateExtras = function(dt){ updateExtrasSD(dt); if (!AR.on) guard('보급 상자', () => supplyFrame(dt)); };
GUIDE.splice(4, 0, ['보급 상자', '5분마다 주황 빛기둥과 함께 하늘에서 떨어져요. 가까이 서서 잠깐 기다리면 열리고, 돈과 무기가 나와요. 온라인에서는 모두에게 같은 자리에 떨어져서 먼저 연 사람이 가져가요.']);
