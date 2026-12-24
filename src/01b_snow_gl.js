// =================== 쌓이는 눈: 위를 보는 면에 눈을 덮는 계산을 모든 조명 재질에 심어 둔다 (defines.SNOW를 켠 재질만 쓴다) ===================
// v = [덮인 정도, 낮 밝기, 자국 그림 반너비(0이면 자국 없음), 자국 그림 한 칸의 역수], c = [자국 중심 x, z, 해 쪽 x, z]
const SNW = { v: new Float32Array([0, 1, 0, 1 / 80]), c: new Float32Array(4), size: LOW ? 512 : 1024, W: LOW ? 52 : 80, rt: null, n: null };
{
  // 이어 붙여도 티가 안 나는 잡음: r 큰 무늬, g 잔 무늬
  const N = 128, D = new Uint8Array(N * N * 4), G = (() => { let a = 9; const q = new Float32Array(4096); for (let i = 0; i < 4096; i++){ a = Math.imul(a ^ a >>> 15, 1 | a) + 0x6D2B79F5 | 0; const t = a ^ a + Math.imul(a ^ a >>> 7, 61 | a); q[i] = ((t ^ t >>> 14) >>> 0) / 4294967296; } return q; })();
  const vn = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (m, n) => G[((((m % p) + p) % p) * 57 + (((n % p) + p) % p) * 131 + s * 977) & 4095], l = (m, n, t) => m + (n - m) * t; return l(l(h(i, j), h(i + 1, j), a), l(h(i, j + 1), h(i + 1, j + 1), a), b); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){ const u = x / N, v = y / N, o = (y * N + x) * 4; D[o] = 255 * clamp((vn(u * 4, v * 4, 4, 1) * .55 + vn(u * 9, v * 9, 9, 2) * .3 + vn(u * 21, v * 21, 21, 3) * .15 - .5) * 1.75 + .5, 0, 1); D[o + 1] = 255 * clamp((vn(u * 16, v * 16, 16, 4) * .5 + vn(u * 34, v * 34, 34, 5) * .5 - .5) * 1.6 + .5, 0, 1); D[o + 2] = G[(x * 71 + y * 193) & 4095] * 255; D[o + 3] = 255; }
  const t = SNW.n = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.clone = () => t;
  const rt = SNW.rt = new THREE.WebGLRenderTarget(SNW.size, SNW.size, { depthBuffer: false, stencilBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); rt.texture.isRenderTargetTexture = false; rt.texture.clone = () => rt.texture;
  const PARS = `#include <common>
#ifdef SNOW
uniform vec4 uSnow; uniform sampler2D uSnowN;
#ifdef SNOWG
uniform vec4 uSnowC; uniform sampler2D uSnowT;
#endif
#ifdef SNOWL
varying vec3 vSnL;
#endif
#endif`, BODY = `#include <emissivemap_fragment>
#ifdef SNOW
float snowK = 0.;
if (uSnow.x > .004){
  mat3 sR = mat3(viewMatrix); vec3 sN = normalize(normal * sR), sP = cameraPosition - vViewPosition * sR;
#ifdef SNOWL
  sP = vSnL * 1.7 + 3.;
#endif
  vec3 s1 = texture2D(uSnowN, sP.xz * .37 + sP.y * .05).rgb, s2 = texture2D(uSnowN, sP.zx * .083).rgb; float sF = s1.g * .55 + s2.g * .45, sA = ${LOW ? 's2.r' : 'texture2D(uSnowN, sP.xz * .031).r'};
  float sK = smoothstep(.4, .84, sN.y + (sF - .5) * .42) * smoothstep(0., .34, uSnow.x * 1.42 - sA * .58 - sF * .16);
#ifdef SNOWR
  sK = smoothstep(0., .42, uSnow.x * 1.12 - sA * .5 - s2.g * .34 - (s1.g - .5) * .12) * .92;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.235, .262, .315), clamp(uSnow.x * 1.3, 0., 1.) * (.34 + .36 * sF));
#endif
  vec3 sC = mix(vec3(.42, .50, .645), vec3(.635, .675, .74), smoothstep(.22, .9, sF * .5 + s2.r * .22 + sN.y * .3));
#ifdef SNOWR
  sC *= vec3(.85, .87, .905);
#endif
#ifdef SNOWL
  sK *= smoothstep(.7, .97, sN.y + (sF - .5) * .3) * smoothstep(.36, .6, s2.g + uSnow.x * .14) * step(.012, dot(diffuseColor.rgb, vec3(.33))) * .92;
#endif
#ifdef SNOWG
  vec2 sD = abs(sP.xz - uSnowC.xy); float sE = 1. - smoothstep(uSnow.z * .72, uSnow.z, max(sD.x, sD.y));
  if (sE > 0.){ vec2 sU = sP.xz * uSnow.w; float t0 = texture2D(uSnowT, sU).r, t1 = texture2D(uSnowT, sU + uSnowC.zw * uSnow.w * .055).r, tr = t0 * sE; sC *= 1. + clamp((t0 - t1) * 1.15, -.42, .3) * sE; sC = mix(sC, sC * vec3(.66, .69, .76), tr * .85);
#ifdef SNOWR
    sK *= 1. - tr * .86;
#else
    sK *= 1. - tr * .3;
#endif
  }
${LOW ? '' : '  if (uSnow.y > .2 && vViewPosition.z < 26.){ float g = texture2D(uSnowN, sP.xz * 1.9 + cameraPosition.xz * .006).b; totalEmissiveRadiance += step(.986, g) * sK * uSnow.y * .5 * (1. - vViewPosition.z / 26.); }'}
#endif
  snowK = sK; diffuseColor.rgb = mix(diffuseColor.rgb, sC, sK); totalEmissiveRadiance *= 1. - sK * .9;
#ifdef STANDARD
  roughnessFactor = mix(roughnessFactor, .86, sK); metalnessFactor *= 1. - sK;
#endif
}
#endif`;
  for (const k of ['standard', 'physical', 'lambert']){ const L = THREE.ShaderLib[k]; Object.assign(L.uniforms, { uSnow: { value: SNW.v }, uSnowC: { value: SNW.c }, uSnowN: { value: t }, uSnowT: { value: rt.texture } }); L.fragmentShader = L.fragmentShader.replace('#include <common>', PARS).replace('#include <emissivemap_fragment>', BODY).replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#if defined(SNOW) && defined(USE_CLEARCOAT)\nmaterial.clearcoat *= 1. - snowK;\n#endif'); L.vertexShader = L.vertexShader.replace('#include <common>', '#include <common>\n#if defined(SNOW) && defined(SNOWL)\nvarying vec3 vSnL;\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\n#if defined(SNOW) && defined(SNOWL)\nvSnL = position;\n#endif'); }
}
// 재질에 눈을 켠다. g 땅, r 찻길, l 움직이는 것(차)
const snowOn = (m, k = '') => { if (!m || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial) || (m.defines && m.defines.SNOW != null)) return m; const D = m.defines = { ...(m.defines || {}), SNOW: '' }; if (k === 'r'){ D.SNOWR = ''; D.SNOWG = ''; } if (k === 'g') D.SNOWG = ''; if (k === 'l') D.SNOWL = ''; m.needsUpdate = true; return m; };
