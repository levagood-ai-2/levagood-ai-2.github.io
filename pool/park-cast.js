// The park's cast: lifelike people, leva, the dogs and the birds.
// Bodies, faces and motion capture come from Microsoft's Rocketbox library (MIT license, see pool/cast/LICENSE.txt), repainted for the park by tools/cast.
// loadCast() fetches the pack once; person() makes one of them; Poser drives the skeleton from motion capture, from the park's own poses, or a mix.
import * as THREE from 'three';
import { suitPatch, suitUniforms, dress, skirt, SUITFX } from './park-suits.js?v=4';
import { kitPatch, kitUniforms, dressKit } from './park-kit.js?v=3';
import {plant} from './park-feet.js?v=1';
import {createPony} from './park-pony.js?v=1';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion, DOWN = new V3(0, -1, 0);
const TYPES = {i16: Int16Array, i8: Int8Array, u16: Uint16Array, u8: Uint8Array, f32: Float32Array};
async function unzip(url){
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2);
  if (h[0] !== 0x1f || h[1] !== 0x8b) return b;                                   // a server that already unpacked it for us
  if (typeof DecompressionStream !== 'undefined') return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const f = await import('three/addons/libs/fflate.module.js'); const u = f.gunzipSync(new Uint8Array(b)); return u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength);
}
// ---------- textures, sized for the machine ----------
function texLoader(base, ver, tier, aniso){
  const cache = {}, K = tier.name === 'low' ? 0.25 : tier.name === 'medium' ? 0.5 : 1;
  return (name, srgb, max = 4096) => cache[name] || (cache[name] = new Promise(res => {
    const im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async'; let cut = K < 1 && !/_m\.webp$|zones/.test(name) ? (K < 0.5 ? 's/' : 'm/') : '';      // smaller copies are made ahead of time (cast/m, cast/s), so nobody downloads a picture four times the size they'll see
    im.onload = () => { let src = im; const want = Math.max(256, Math.min(max, cut ? im.naturalWidth : im.naturalWidth * K)); if (im.naturalWidth > want * 1.01){ const c = document.createElement('canvas'); c.width = c.height = want; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, want, want); src = c; }
      const t = src === im ? new THREE.Texture(im) : new THREE.CanvasTexture(src); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; res(t); };
    im.onerror = () => { if (cut){ cut = ''; im.src = base + name + ver; } else res(null); }; im.src = base + cut + name + ver; }));
}
// fine grain for skin and cloth, so neither one goes smooth when you walk up close: pores in one half of the channels, weave in the other
let DETAIL = null;
function detailTex(){
  if (DETAIL) return DETAIL; const S = 256, H = new Float32Array(S * S), C = new Float32Array(S * S); let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++){ const x = rnd() * S, y = rnd() * S, r = 1.2 + rnd() * 1.8, d = 0.35 + rnd() * 0.65; for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++){ const q = Math.exp(-(j * j + k * k) / (r * r)); H[((y + j + S) % S | 0) * S + ((x + k + S) % S | 0)] -= q * d; } }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++){ const u = x / S * 64, v = y / S * 64, over = ((u | 0) + (v | 0)) & 1; C[y * S + x] = over ? Math.sin((u % 1) * Math.PI) : Math.sin((v % 1) * Math.PI) * 0.9; }
  const d = new Uint8Array(S * S * 4), at = (A, x, y) => A[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++){ const o = (y * S + x) * 4, e = (A, k) => [(at(A, x - 1, y) - at(A, x + 1, y)) * k, (at(A, x, y - 1) - at(A, x, y + 1)) * k], a = e(H, 0.55), b = e(C, 0.42), q = v => Math.max(0, Math.min(255, 128 + v * 127)); d[o] = q(a[0]); d[o + 1] = q(a[1]); d[o + 2] = q(b[0]); d[o + 3] = q(b[1]); }
  DETAIL = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); DETAIL.wrapS = DETAIL.wrapT = THREE.RepeatWrapping; DETAIL.minFilter = THREE.LinearMipmapLinearFilter; DETAIL.magFilter = THREE.LinearFilter; DETAIL.generateMipmaps = true; DETAIL.anisotropy = 4; DETAIL.needsUpdate = true; return DETAIL;
}
// ---------- skin, cloth, eyes, hair ----------
// The sun goes a little way into skin and comes back out red, so the edge of a shadow on a face is soft and warm, not gray. Eyes are wet. Cloth is rough and has a weave.
// Everything can get wet: cloth goes dark, skin and hair shine.
export const LIGHT = {sssBias: {value: 0.0004}};
const SUN_AT = `
  float sunAt(){   // is this part of the body in the sun, never mind its own small shadows
    #if NUM_DIR_LIGHT_SHADOWS > 0 && defined( USE_SHADOWMAP )
      vec4 sc = vDirectionalShadowCoord[ 0 ]; vec3 c = sc.xyz / sc.w; if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0) return 1.0;
      return texture2DCompare( directionalShadowMap[ 0 ], c.xy, c.z - uSssBias );
    #else
      return 1.0;
    #endif
  }`;
// somebody in the way of the camera goes thin as a fine stipple: nothing inside them shows, and nothing has to be sorted or rebuilt
const THIN = 'if (uFade < 0.985 && fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) > uFade) discard;\n#include <opaque_fragment>', OWN = new WeakSet();
/** Everything somebody wears goes thin with them. Things shared between people get their own copy of the material. */
function fadeWith(root, U){ root.traverse(o => { if (!o.isMesh) return; const skinned = o.isSkinnedMesh, one = m => { if (!m || OWN.has(m) || m.isShaderMaterial || m.isSpriteMaterial) return m; const was = m.onBeforeCompile, key = m.customProgramCacheKey() + '|thin', q = skinned || o.userData.mine ? m : m.clone();
    q.onBeforeCompile = function(sh, r){ was.call(q, sh, r); sh.uniforms.uFade = U.uFade; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFade;').replace('#include <opaque_fragment>', THIN); }; q.customProgramCacheKey = () => key; OWN.add(q); return q; };
  o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); }); }
function skinPatch(m, U, kind, suit, UK){
  OWN.add(m);
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tMask; uniform sampler2D tDetail; uniform vec3 uSkin; uniform vec3 uCloth; uniform float uWet; uniform float uSssBias; uniform float uFade; vec3 cm; float eyeK;`)
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n')
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + SUN_AT)
      .replace('#include <map_fragment>', `#include <map_fragment>
        #ifndef USE_MAP
          cm = vec3(0.4, 0.0, 0.0); eyeK = 0.0;
        #else
        cm = texture2D(tMask, vMapUv).rgb; eyeK = smoothstep(0.86, 0.95, cm.r) * (1.0 - cm.g);
        { float lu = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb *= 1.0 - 0.26 * cm.g * smoothstep(0.34, 0.72, lu); }      // light skin in full sun keeps its color
        diffuseColor.rgb *= mix(vec3(1.0), uSkin, cm.g) * mix(vec3(1.0), uCloth, cm.b * (1.0 - cm.g));
        /*SUIT*/
        /*KIT*/
        diffuseColor.rgb *= mix(1.0, mix(0.52, 0.93, max(cm.g, eyeK)), uWet);
        #endif`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = roughness * mix(0.96 - cm.r * 0.42, 0.60 - cm.r * 0.24, cm.g); roughnessFactor = mix(roughnessFactor, mix(0.34, 0.20, cm.g), uWet * 0.85); roughnessFactor = mix(roughnessFactor, 0.06, eyeK);`)
      .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', `mapN.xy *= normalScale * (1.0 - eyeK);
        { vec4 dt = texture2D(tDetail, vNormalMapUv * ${kind === 'head' ? '26.0' : '22.0'}) * 2.0 - 1.0; float near = clamp(1.0 - length(fwidth(vNormalMapUv)) * ${kind === 'head' ? '700.0' : '620.0'}, 0.0, 1.0); mapN.xy += mix(dt.zw * 0.42, dt.xy * 0.24, cm.g) * near * (1.0 - eyeK) * (1.0 - uWet * 0.6); }`) + '\n/*FOLD*/')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        { vec3 Ls = directionalLights[ 0 ].direction, Vs = normalize(vViewPosition), Cs = directionalLights[ 0 ].color; float lit = sunAt(), nl = dot(normal, Ls), nv = saturate(dot(normal, Vs)), way = smoothstep(-0.16, 0.10, dot(nonPerturbedNormal, Ls));
          reflectedLight.directDiffuse *= mix(1.0, way, cm.g); reflectedLight.directSpecular *= mix(1.0, way, cm.g);      // a side that's turned away from the sun doesn't catch it in its little bumps, like the inside of an ear
          reflectedLight.directSpecular = mix(reflectedLight.directSpecular, min(reflectedLight.directSpecular, vec3(mix(0.13, 1.4, uWet))), cm.g); reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, min(reflectedLight.indirectSpecular, vec3(mix(0.06, 1.4, uWet))), cm.g);      // no white-hot spots inside an ear or beside a nose
          vec3 w = vec3(0.34, 0.16, 0.11); vec3 soft = saturate((nl + w) / (1.0 + w)); soft *= soft; vec3 extra = max(vec3(0.0), soft - vec3(saturate(nl))) * vec3(1.0, 0.68, 0.56);
          reflectedLight.directDiffuse += extra * Cs * lit * diffuseColor.rgb * RECIPROCAL_PI * cm.g * 1.15;
          float back = pow(saturate(dot(Vs, -Ls)), 3.0) * pow(1.0 - nv, 2.2);                      // the sun behind an ear, a cheek, an arm: a rim of light
          reflectedLight.directDiffuse += Cs * lit * back * mix(vec3(0.10), vec3(0.55, 0.20, 0.10), cm.g) * (0.35 + diffuseColor.rgb) * 0.55 * (1.0 - eyeK);
          reflectedLight.indirectDiffuse += diffuseColor.rgb * cm.g * vec3(0.045, 0.012, 0.006) * pow(1.0 - nv, 2.0); }
        #endif`)
      .replace('#include <opaque_fragment>', THIN); if (suit) suitPatch(sh, suit, U, kind); if (UK) kitPatch(sh, UK); };
  m.customProgramCacheKey = () => 'castskin' + kind + (suit || '') + (UK ? 'k' : ''); return m;
}
// Light doesn't stop dead on hair. Its own shadow on itself is soft and wide, and the last few inches of it don't count
const HAIR_SUN = `
  float hLit = 1.0;
  float hairSun(){
    #if defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 1 )
      vec3 c = vDirectionalShadowCoord[ 0 ].xyz / vDirectionalShadowCoord[ 0 ].w; vec2 e = abs(c.xy - 0.5); if (max(e.x, e.y) > 0.47 || c.z >= 1.0) return sunShadow();
      float a = ignPark(gl_FragCoord.xy) * 6.2831853, ca = cos(a), sa = sin(a); DirectionalLightShadow A = directionalLightShadows[ 0 ]; return sunMap(directionalShadowMap[ 0 ], A.shadowMapSize, c, uSssBias * 0.55, 0.0, 0.0, 0.045 * A.shadowRadius, mat2(ca, sa, -sa, ca), false);
    #else
      return sunAt();
    #endif
  }`;
function hairPatch(m, U){
  OWN.add(m);
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n#ifdef CAP\nuniform vec4 uCap, uCapS;\n#endif').replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef CAP
        { // under a helmet, nothing pokes out through the shell
          vec3 q = transformed - uCap.xyz; vec2 h = vec2(q.x / uCapS.x, (q.z - uCapS.w) / uCapS.z); float c = h.y / max(length(h), 1e-4), ln = c > 0.0 ? mix(0.072, 0.139, smoothstep(0.42, 0.86, c)) : mix(0.072, 0.046, smoothstep(0.1, 0.7, -c)), up = smoothstep(ln - 0.006, ln + 0.020, q.y), y = max(0.0, q.y - 0.072) / (uCapS.y - 0.072), l = length(vec3(h, y)), k = l > uCap.w ? uCap.w / l : 1.0;
          transformed = uCap.xyz + mix(q, vec3(q.x * k, q.y > 0.072 ? 0.072 + (q.y - 0.072) * k : q.y, uCapS.w + (q.z - uCapS.w) * k), up); }
        #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uWet; uniform float uSssBias; uniform float uFade; uniform vec3 uHair; uniform float uIn;')
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + SUN_AT + HAIR_SUN)
      .replace('#include <lights_fragment_begin>', '{ hLit = hairSun(); }\n' + THREE.ShaderChunk.lights_fragment_begin.replace('sunShadow()', 'mix(0.08, 1.0, hLit)'))
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= uHair * mix(1.0, 0.55, uWet) * (gl_FrontFacing ? 1.0 : uIn);')
      .replace('#include <alphatest_fragment>', '#ifdef USE_ALPHATEST\n diffuseColor.a = smoothstep(alphaTest, alphaTest + max(fwidth(diffuseColor.a), 0.02) * 1.6, diffuseColor.a); if (diffuseColor.a <= 0.02) discard;\n#endif')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
          #ifdef USE_MAP
            vec2 ux = dFdx(vMapUv), uy = dFdy(vMapUv);
          #else
            vec2 ux = vec2(0.0, 1.0), uy = vec2(1.0, 0.0);
          #endif
          vec3 T = normalize(py * ux.x - px * uy.x + vec3(1e-6)); T = normalize(T - normal * dot(T, normal));
          // which way the strands run: down, where the hair hangs, so the shine is one smooth band and not a patchwork of triangles. On top of the head, the way the picture runs
          vec3 upV = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, dn = upV - normal * dot(upV, normal); float dl = length(dn); T *= dot(T, upV) < 0.0 ? -1.0 : 1.0; T = normalize(mix(T, dn / max(dl, 0.001), 0.85 * smoothstep(0.12, 0.50, dl)));
          vec3 Ls = directionalLights[ 0 ].direction, Vs = normalize(vViewPosition), Hs = normalize(Ls + Vs); float lit = hLit, wl = saturate(dot(normal, Ls) * 0.6 + 0.4);
          #ifdef USE_MAP
            float su = vMapUv.x * 210.0, sw = saturate(1.6 - fwidth(su) * 1.4), g = mix(0.5, fract(sin(floor(su) * 12.9898) * 43758.5453), sw);      // every strand catches the sun at a slightly different place
          #else
            float g = 0.5;
          #endif
          float t1 = dot(normalize(T + normal * (0.10 + (g - 0.5) * 0.16)), Hs), t2 = dot(normalize(T - normal * (0.12 - (g - 0.5) * 0.16)), Hs), s1 = pow(max(0.0, 1.0 - t1 * t1), mix(110.0, 190.0, uWet)), s2 = pow(max(0.0, 1.0 - t2 * t2), 24.0);
          reflectedLight.directSpecular *= 0.07; reflectedLight.indirectSpecular *= 0.5;       // hair shines in bands, not all over
          reflectedLight.directSpecular += directionalLights[ 0 ].color * lit * wl * (s1 * vec3(0.034, 0.032, 0.029) * (0.45 + 1.1 * g) * (1.0 + uWet * 1.6) + s2 * diffuseColor.rgb * (0.16 + 0.24 * g));
          reflectedLight.directDiffuse += directionalLights[ 0 ].color * lit * diffuseColor.rgb * pow(saturate(dot(Vs, -Ls)), 4.0) * 0.30; }
        #endif`)
      .replace('#include <opaque_fragment>', THIN); };
  m.customProgramCacheKey = () => 'casthair'; return m;
}
/** The women's body was cut to fit one neck, and only one head came with the piece that goes behind it. On everybody else there was a gap you could see through, from shoulder to shoulder. This is that piece.
 * at: the points of the body around the edge of it. mean: the middle of those, on the body it was cut from. mid: the points inside: x, y, z, which way they face, and the bones they move with. skin: a clean bit of skin for its color */
const YOKE = {skin: [0.6146, 0.346], mean: [0.0, 1.455, -0.0776], at: [216, 203, 1114, 1154, 227, 1110, 1106, 217, 214, 1090, 296, 1089, 286, 207, 1094, 285, 1102, 229, 1101, 1839, 2704, 2700, 1153, 238, 1846, 1843, 1903, 2683, 1892, 2688, 2685, 2695, 1862, 1860, 1852, 2697],
  mid: [[-0.0148, 1.4728, -0.1129, -0.15, 0.34, -0.93, 'spine2', 0.9, 'neck', 0.1], [0.0, 1.4752, -0.1128, 0.0, 0.31, -0.95, 'spine2', 0.9, 'neck', 0.1], [-0.0334, 1.4698, -0.1068, -0.4, 0.45, -0.8, 'spine2', 0.92, 'neck', 0.08], [-0.0523, 1.4647, -0.101, -0.42, 0.67, -0.62, 'spine2', 0.94, 'neck', 0.06], [-0.0741, 1.4566, -0.073, -0.38, 0.91, 0.16, 'spine2', 0.79, 'clavR', 0.21], [-0.0705, 1.4584, -0.0913, -0.42, 0.89, -0.18, 'spine2', 0.76, 'clavR', 0.2, 'neck', 0.04], [0.0148, 1.4728, -0.1129, 0.15, 0.34, -0.93, 'spine2', 0.9, 'neck', 0.1], [0.0334, 1.4698, -0.1068, 0.4, 0.45, -0.8, 'spine2', 0.92, 'neck', 0.08], [0.0523, 1.4647, -0.101, 0.42, 0.67, -0.62, 'spine2', 0.94, 'neck', 0.06], [0.0741, 1.4566, -0.073, 0.38, 0.91, 0.16, 'spine2', 0.79, 'clavL', 0.21], [0.0705, 1.4584, -0.0913, 0.42, 0.89, -0.18, 'spine2', 0.76, 'clavL', 0.2, 'neck', 0.04]],
  tri: [36, 0, 1, 36, 2, 3, 0, 36, 37, 1, 38, 36, 1, 4, 39, 38, 5, 2, 38, 39, 6, 37, 7, 0, 8, 9, 10, 9, 11, 12, 10, 13, 8, 14, 40, 15, 14, 12, 11, 14, 16, 40, 15, 40, 41, 15, 12, 14, 12, 10, 9, 41, 17, 15, 41, 40, 16, 41, 39, 4, 41, 18, 6, 16, 18, 41, 2, 36, 38, 3, 37, 36, 6, 5, 38, 6, 39, 41, 39, 38, 1, 4, 17, 41, 42, 43, 19, 42, 37, 3, 43, 20, 21, 43, 42, 22, 19, 23, 42, 19, 43, 44, 23, 7, 37, 37, 42, 23, 24, 25, 26, 26, 27, 24, 27, 26, 28, 29, 30, 28, 29, 45, 31, 29, 28, 32, 28, 30, 27, 32, 45, 29, 32, 33, 46, 46, 33, 34, 46, 35, 31, 46, 45, 32, 46, 44, 21, 31, 45, 46, 22, 20, 43, 3, 22, 42, 21, 44, 43, 21, 35, 46, 44, 34, 19, 34, 44, 46]};
function yoke(at, E){ const n = at.position.count, m = YOKE.at.length, N = m + YOKE.mid.length, s = E.info.hip / HIP0.F, off = [0, 0, 0]; for (const k in at){ const a = at[k], o = new a.array.constructor(a.array.length + N * a.itemSize); o.set(a.array); at[k] = new THREE.BufferAttribute(o, a.itemSize, a.normalized); }
  YOKE.at.forEach((j, i) => { for (const k in at){ const a = at[k], z = a.itemSize; for (let q = 0; q < z; q++) a.array[(n + i) * z + q] = a.array[j * z + q]; } for (let q = 0; q < 3; q++) off[q] += at.position.array[j * 3 + q] / m; }); for (let q = 0; q < 3; q++) off[q] -= YOKE.mean[q] * s;
  YOKE.mid.forEach((v, i) => { const c = n + m + i, b = v.slice(6), si = [0, 0, 0, 0], sw = [0, 0, 0, 0]; for (let q = 0; q < b.length; q += 2){ si[q / 2] = Math.max(0, E.bones.indexOf(b[q])); sw[q / 2] = b[q + 1]; } at.position.setXYZ(c, v[0] * s + off[0], v[1] * s + off[1], v[2] * s + off[2]); at.normal.setXYZ(c, v[3], v[4], v[5]); at.skinIndex.setXYZW(c, ...si); at.skinWeight.setXYZW(c, ...sw); });
  for (let i = 0; i < N; i++) at.uv.setXY(n + i, ...YOKE.skin); return YOKE.tri.map(i => n + i); }
/** The pack. tier: {name}. Returns {person, clips, ...}. */
export async function loadCast(base = 'pool/cast/', {tier = {name: 'high'}, ver = '', aniso = 4} = {}){
  const man = await (await fetch(base + 'cast.json' + (ver && ver + 'b'))).json(), packs = {}, [main, clipBuf] = await Promise.all([unzip(base + 'cast-main.bin.gz' + ver), unzip(base + 'clips.bin.gz' + ver)]); packs.main = main;
  SUITFX.folds = tier.name !== 'low'; const tex = texLoader(base, ver, tier, aniso), geos = {}, NB = man.clipBones.length, CI = {}; man.clipBones.forEach((b, i) => { CI[b] = i; });
  const nBody = man.clipBones.findIndex(b => b[0] === 'f' && b[1] >= '0' && b[1] <= '9'), clips = {};
  for (const k in man.clips){ const c = man.clips[k], nf = c.f, fb = NB - nBody, a = new Int16Array(clipBuf, c.o, nf * nBody * 4 + (c.ff ? 1 : nf) * fb * 4 + nf * 3); clips[k] = {name: k, n: nf, dur: c.dur, sp: c.sp, hip: c.hip, feet: c.feet, body: a.subarray(0, nf * nBody * 4), fing: a.subarray(nf * nBody * 4, nf * nBody * 4 + (c.ff ? 1 : nf) * fb * 4), still: !!c.ff, pos: a.subarray(a.length - nf * 3)}; }
  const arr = (pk, T, d) => new TYPES[T](packs[pk], d[0], d[1]);
  function geometry(id, part){ const key = id + '.' + part; if (geos[key]) return geos[key]; const E = man.people[id], p = E.parts[part], pk = E.pack, q = p.q, P = arr(pk, 'i16', p.pos), pos = new Float32Array(P.length); for (let i = 0; i < P.length; i++) pos[i] = P[i] * q;
    const at = {position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(arr(pk, 'i8', p.nrm), 4, true), uv: p.uvf ? new THREE.BufferAttribute(new Float32Array(arr(pk, 'f32', p.uv)), 2) : new THREE.BufferAttribute(arr(pk, 'u16', p.uv), 2, true), skinIndex: new THREE.Uint16BufferAttribute(new Uint16Array(arr(pk, 'u8', p.si)), 4), skinWeight: new THREE.BufferAttribute(arr(pk, 'u8', p.sw), 4, true)};
    { const n8 = at.normal.array, n = new Float32Array(n8.length / 4 * 3); for (let i = 0, j = 0; i < n8.length; i += 4){ n[j++] = n8[i] / 127; n[j++] = n8[i + 1] / 127; n[j++] = n8[i + 2] / 127; } at.normal = new THREE.BufferAttribute(n, 3); }
    let morphs = null; if (p.morphs){ const M = arr(pk, 'i16', p.m), nv = P.length; morphs = p.morphs.map((nm, i) => { const d = new Float32Array(nv); for (let j = 0; j < nv; j++) d[j] = M[i * nv + j] * p.mq; const b = new THREE.BufferAttribute(d, 3); b.name = nm; return b; }); }
    const Y = part === 'body' && E.info.suit === 'F' && id !== 'p4' && !morphs ? yoke(at, E) : null;
    const L = p.idx.map((d, i) => { const g = new THREE.BufferGeometry(), I = arr(pk, 'u16', d); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new THREE.BufferAttribute(Y ? Uint16Array.of(...I, ...Y) : I, 1)); if (morphs && i < 2){ g.morphAttributes.position = morphs; g.morphTargetsRelative = true; } g.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 2); return g; });
    return geos[key] = {L, morphs: p.morphs || [], tex: p.tex}; }
  const C = {man, clips, CI, nBody, bones: man.clipBones, tex, arr, geometry, ready: {main: true},
    async crowd(){ if (!C.ready.crowd) C.ready.crowd = unzip(base + 'cast-crowd.bin.gz' + ver).then(b => { packs.crowd = b; }); return C.ready.crowd; },
    has: id => !!man.people[id] && !!packs[man.people[id].pack],
    person(id, o = {}){ return makePerson(C, id, o); }};
  return C;
}

const WHITE1 = (() => { let t = null; return () => { if (!t){ t = new THREE.DataTexture(new Uint8Array([90, 0, 0, 255]), 1, 1); t.needsUpdate = true; } return t; }; })();
const FLAT = {}, flat = (k, c) => FLAT[k] || (FLAT[k] = (() => { const t = new THREE.DataTexture(new Uint8Array(c), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; })());      // one plain color, for a skirt, or for a picture that never arrived
const HEADISH = {head: 1, shell: 1, hair: 1}, HIP0 = {F: 0.9233, M: 0.8952, K: 0.7073};
/** the same shape without the part that's inside something */
function bare(g, inside){ const p = g.attributes.position, I = g.index.array, H = new Uint8Array(p.count), out = []; for (let i = 0; i < p.count; i++) H[i] = inside(p.getX(i), p.getY(i), p.getZ(i)) ? 1 : 0; for (let i = 0; i < I.length; i += 3) if (!(H[I[i]] && H[I[i + 1]] && H[I[i + 2]])) out.push(I[i], I[i + 1], I[i + 2]); const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(new Uint16Array(out), 1)); if (g.morphAttributes.position){ q.morphAttributes.position = g.morphAttributes.position; q.morphTargetsRelative = true; } q.boundingSphere = g.boundingSphere; return q; }
/** One of the cast. o: {cloth: tint, skin: tint, hair: tint}. Returns the group, the bones by name, and the handles the game uses. */
function makePerson(C, id, o){
  const E = C.man.people[id], names = E.bones, par = E.parent, info = Object.assign({}, E.info), n = names.length, jp = C.arr(E.pack, 'f32', E.jp), jq = C.arr(E.pack, 'f32', E.jq), root = new THREE.Group(), bones = [], B = {}, Wp = [], Wq = [];
  for (let i = 0; i < n; i++){ const b = new THREE.Bone(); b.name = names[i]; bones.push(b); B[names[i]] = b; Wp.push(new V3().fromArray(jp, i * 3)); Wq.push(new Q4().fromArray(jq, i * 4)); }
  for (let i = 0; i < n; i++){ const p = par[i]; if (p < 0){ bones[i].position.copy(Wp[i]); bones[i].quaternion.copy(Wq[i]); root.add(bones[i]); } else { const iq = Wq[p].clone().invert(); bones[i].position.copy(Wp[i]).sub(Wp[p]).applyQuaternion(iq); bones[i].quaternion.copy(iq).multiply(Wq[i]); bones[p].add(bones[i]); } }
  root.updateMatrixWorld(true); const skel = new THREE.Skeleton(bones), meshes = {}, wait = [], v3 = c => new V3(c[0], c[1], c[2]);
  const U0 = {uWet: {value: 0}, uFade: {value: 1}, uSssBias: LIGHT.sssBias, tDetail: {value: detailTex()}, uCloth: {value: v3(o.cloth || [1, 1, 1])}, uHair: {value: v3(o.hair || [1, 1, 1])}, uCap: {value: new THREE.Vector4(0, 0, 0, 0.88)}, uCapS: {value: new THREE.Vector4(1, 1, 1, 0)}}, st = o.skin || [1, 1, 1];
  const SK = info.suit || '', SZ = SK ? info.hip / HIP0[SK] : 1, US = SK ? suitUniforms(SK, SZ) : null; if (SK === 'K') C.tex('kid_zones.webp', false, 512).then(t => { US.tZone.value = t; });
  const UK = B.armL && B.handL && B.calfL ? kitUniforms(n => { const i = names.indexOf(n); return i < 0 ? null : Wp[i]; }, info.hip) : null;      // a hockey jersey, for when they need one (see park-kit.js)
  const bodyTone = info.body ? info.tone.map((v, i) => Math.pow(v / info.body[i], 2.2)) : [1, 1, 1];        // a shared uniform's skin, matched to whose head is on it
  for (const k in E.parts){ const G = C.geometry(id, k), hair = k === 'hair' || k === 'shell', U = Object.assign({}, U0, {tMask: {value: WHITE1()}, uSkin: {value: v3(k === 'body' ? st.map((s, i) => s * bodyTone[i]) : st)}}, (k === 'body' || (k === 'head' && SK !== 'K')) && US);
    const m = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: hair ? 0.62 : 1, metalness: 0, envMapIntensity: 1}); if (k === 'hair'){ m.alphaTest = 0.34; m.side = THREE.DoubleSide; m.alphaToCoverage = true; } if (k === 'shell' && info.soft){ m.alphaTest = 0.4; m.alphaToCoverage = true; } if (info.comb && hair){ m.side = THREE.DoubleSide; U.uIn = {value: 0.46}; } else if (hair) U.uIn = {value: 1}; const plain = k === 'gear' || k === 'patch'; if (plain){ m.roughness = k === 'gear' ? 0.62 : 0.8; m.polygonOffset = true; m.polygonOffsetFactor = -1; if (k === 'patch'){ m.alphaTest = 0.5; m.emissive.set('#ffffff'); m.emissiveIntensity = 0; C.tex('leva_patch_e.webp', true).then(t => { m.emissiveMap = t; m.needsUpdate = true; }); } else { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * smoothstep(0.45, 0.75, diffuseColor.b - diffuseColor.r) * 1.3;'); }; m.customProgramCacheKey = () => 'castgear'; } } else if (hair) hairPatch(m, U); else skinPatch(m, U, HEADISH[k] ? 'head' : 'body', k === 'body' || (k === 'head' && SK !== 'K') ? SK : '', k === 'body' ? UK : null);
    const mesh = new THREE.SkinnedMesh(G.L[0], m); mesh.name = id + ':' + k; mesh.receiveShadow = true; mesh.castShadow = !(info.comb && k === 'hair'); mesh.frustumCulled = false; if (G.morphs.length){ mesh.morphTargetInfluences = new Array(G.morphs.length).fill(0); mesh.userData.morphs = G.morphs; } mesh.visible = false;
    root.add(mesh); mesh.bind(skel); meshes[k] = mesh; mesh.userData.L = G.L;
    wait.push(C.tex(G.tex + '.webp', true).then(t => { if (m.map === null){ m.map = t || flat('plain', k === 'body' || k === 'head' ? [196, 150, 126, 255] : [70, 56, 46, 255]); m.needsUpdate = true; } mesh.visible = !mesh.userData.off; mesh.userData.on = true; }));
    if (!hair && !plain){ C.tex(G.tex + '_m.webp', false, 512).then(t => { if (t) U.tMask.value = t; }); }
    if (k !== 'hair' && !plain) wait.push(C.tex(G.tex + '_n.avif', false).then(t => { if (t){ m.normalMap = t; m.normalScale.set(1, -1).multiplyScalar(k === 'shell' ? 0.8 : 1); m.needsUpdate = true; } }));
    mesh.userData.U = U; }
  const morphs = {}; for (const k in meshes) (meshes[k].userData.morphs || []).forEach((m, i) => { (morphs[m] = morphs[m] || []).push([meshes[k], i]); });
  const P = {id, root, bones, B, names, par, info, skel, meshes, Wp, Wq, U: U0, idx: Object.fromEntries(names.map((b, i) => [b, i])), hip: info.hip, top: info.top, ready: Promise.all(wait), hero: !!morphs.smile, lodNow: 0,
    shape(m, v){ const l = morphs[m]; if (l) for (const [q, i] of l) q.morphTargetInfluences[i] = v; },
    wet(w){ U0.uWet.value = w; }, fade(a){ U0.uFade.value = a; }, wears(o = root){ fadeWith(o, U0); },
    lod(l){ if (l === P.lodNow) return; P.lodNow = l; for (const k in meshes){ const m = meshes[k]; m.geometry = m.userData.L[l]; m.castShadow = !(k === 'hair' && (l === 2 || info.comb)); } },
    /** a shoe or a skate hides the foot that's in it, so a toe never comes through. key: which kind it is, inside(x, y, z): is that spot in there? (x and z from the ankle, y up from the floor). Nothing: their own feet back */
    shod(key, inside){ if ((key || '') === P.shoeOn) return; P.shoeOn = key || ''; const ft = Wp[P.idx.footL]; if (!ft) return; for (const k of ['body', 'gear']){ const m = meshes[k]; if (!m) continue; const G = C.geometry(id, k), S = G.shod || (G.shod = {}); m.userData.L = key ? S[key] || (S[key] = G.L.map(g => bare(g, (x, y, z) => inside(Math.abs(x) - Math.abs(ft.x), y, z - ft.z)))) : G.L; m.geometry = m.userData.L[P.lodNow]; } }, shoeOn: '',
    joint(name){ return Wp[P.idx[name]].clone(); }, suitKind: SK, suit: null, kitOn: false, tucked: false,
    /** tuck the hair in under a helmet that's {w, d, top, z} big. Nothing: let it back out */
    tuck(h){ if (h){ const j = P.joint('head'); U0.uCap.value.set(j.x, j.y, j.z, 0.88); U0.uCapS.value.set(h.w, h.top, h.d, h.z || 0); } if (!!h === P.tucked) return; P.tucked = !!h; for (const k of ['hair', 'shell']){ const m = meshes[k] && meshes[k].material; if (!m) continue; m.defines = m.defines || {}; if (h) m.defines.CAP = ''; else delete m.defines.CAP; m.needsUpdate = true; } },
    /** hair up in a ponytail for a game: 'high', or 'low' to come out from under a helmet. Nothing: let it down again. Only long hair goes up (park-pony.js) */
    pony(how){ const H = meshes.hair, Z = meshes.shell; if (!info.comb || !H || !Z) return false; P.ponyWant = how || ''; if (!P.tail){ if (!how) return false; const frame = b => { const q = new THREE.Object3D(); q.quaternion.copy(Wq[P.idx[b]]).invert(); B[b].add(q); return q; }, stuff = (cut, src) => { const m = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.62, metalness: 0, envMapIntensity: 1}); m.alphaTest = cut; m.alphaToCoverage = true; m.side = THREE.DoubleSide; m.vertexColors = true; return hairPatch(m, Object.assign({}, U0, {tMask: {value: WHITE1()}, uSkin: {value: new V3(1, 1, 1)}, uIn: {value: 0.46}})); };
      P.tail = createPony({id, meshes, at: frame('head'), body: frame('spine2'), joint: Wp[P.idx.head], neck: Wp[P.idx.neck], tone: info.tone, donor: () => C.made.em, skull: (map, from) => { const m = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 1, metalness: 0, envMapIntensity: 1}); m.map = map; m.normalMap = from.material.normalMap; m.normalScale.copy(from.material.normalScale); skinPatch(m, Object.assign({}, U0, {tMask: from.userData.U.tMask, uSkin: {value: new V3(1, 1, 1)}}), 'head', '', null); return m; }, strand: () => stuff(0.34), solid: () => stuff(0.4), wears: m => fadeWith(m, U0), skin: geometry => { const m = new THREE.SkinnedMesh(geometry, meshes.body.material); m.name = id + ':yoke'; m.receiveShadow = m.castShadow = true; m.frustumCulled = false; m.layers.mask = meshes.body.layers.mask; root.add(m); m.bind(skel, new THREE.Matrix4()); return m; }}); if (!P.tail) return false; P.tail.G.traverse(q => { q.layers.mask = meshes.body.layers.mask; }); }
      P.tail.show(how || ''); for (const m of [H, Z]){ m.userData.off = !!how; m.visible = !how && !!m.userData.on; } return true; },
    /** put a hockey jersey and shorts on over whatever they're wearing: {a, b, c, name, num, crest}. Nothing: take it off */
    kit(s){ const m = meshes.body && meshes.body.material; if (!m || !UK) return false; if (s) dressKit(UK, s); if (!!s !== P.kitOn){ P.kitOn = !!s; m.defines = m.defines || {}; if (s) m.defines.KIT = ''; else delete m.defines.KIT; m.needsUpdate = true; if (meshes.skirt) meshes.skirt.visible = !s && !!P.suit && P.suit.style === 'dress'; } return true; },
    /** what they have on to swim: {style, pattern, a, b, words}. See park-suits.js */
    dress(s){ if (!SK || !s) return; P.suit = s; const own = s.style === 'own' && SK === 'K', bm = meshes.body && meshes.body.material;
      const go = () => { dress(SK, US, s); const want = s.style === 'dress' && SK === 'F'; if (want && !meshes.skirt){ const mm = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 1, metalness: 0, side: THREE.DoubleSide}), UU = Object.assign({}, U0, US, {tMask: {value: WHITE1()}, uSkin: {value: new V3(1, 1, 1)}, uAll: {value: 1}, uDe: {value: new THREE.Vector4(0, 0, 0, 0.7233)}}); mm.map = flat('cloth', [143, 143, 143, 255]); skinPatch(mm, UU, 'body', SK); const sk = skirt({names, wide: info.wide || 1}, SZ, mm); sk.userData.L = [sk.geometry, sk.geometry, sk.geometry]; sk.userData.U = UU; sk.layers.mask = meshes.body.layers.mask; root.add(sk); sk.bind(skel, new THREE.Matrix4()); meshes.skirt = sk; if (P.onMesh) P.onMesh(sk); } if (meshes.skirt) meshes.skirt.visible = want; };
      if (!info.alt || !bm) return go(); if (!P.ownMap) P.ownMap = C.tex(E.parts.body.tex + '.webp', true); return (own ? P.ownMap : C.tex(info.alt + '.webp', true)).then(t => { if (P.suit !== s) return; if (t){ const first = !bm.map; bm.map = t; if (first) bm.needsUpdate = true; } go(); }); }};
  (C.made || (C.made = {}))[id] = P;
  if (o.suit) P.dress(o.suit); else if (SK) P.dress({style: SK === 'K' && info.alt ? 'own' : SK === 'M' ? 'trunks' : SK === 'K' ? 'tee' : 'one', pattern: 0, a: '#1c2750', b: '#f4f3ee'});
  // the eyes and lids turn about the head's own axes
  { const h = P.idx.head, qh = h === undefined ? null : Wq[h], hi = qh && qh.clone().invert(), q = new Q4(), e = new THREE.Euler();
    P.look = (yaw, pitch) => { if (!qh || !B.eyeL) return; e.set(pitch, yaw, 0, 'YXZ'); for (const s of ['eyeL', 'eyeR']){ const i = P.idx[s]; q.setFromEuler(e); B[s].quaternion.copy(hi).multiply(q).multiply(Wq[i]); } };
    const lids = ['lidL', 'lidR', 'lowL', 'lowR'].filter(s => B[s]).map(s => ({b: B[s], p0: B[s].position.clone(), up: new V3(0, s[1] === 'i' ? -1 : 0.35, s[1] === 'i' ? 0.05 : 0).applyQuaternion(hi || new Q4())}));
    P.lids = v => { const k = v * 0.0125 * (info.top || 1.7) / 1.75; for (const l of lids) l.b.position.copy(l.p0).addScaledVector(l.up, k); };
    const jaw = B.jaw, jq = jaw && jaw.quaternion.clone(), ja = qh && new V3(1, 0, 0).applyQuaternion(hi); P.jaw = v => { if (!jaw) return; q.setFromAxisAngle(ja, v * 0.16); jaw.quaternion.copy(q).multiply(jq); }; }
  return P;
}
// ---------- the poser ----------
// Three things drive a body: motion capture (standing, walking, running, talking, sitting), the park's own poses for what nobody has captured (swimming, dives, roof ball),
// and small corrections on top: the head turns to look, the body leans into a turn, the hair swings.
const mul = (o, oi, a, ai, b, bi) => { const ax = a[ai], ay = a[ai + 1], az = a[ai + 2], aw = a[ai + 3], bx = b[bi], by = b[bi + 1], bz = b[bi + 2], bw = b[bi + 3]; o[oi] = ax * bw + aw * bx + ay * bz - az * by; o[oi + 1] = ay * bw + aw * by + az * bx - ax * bz; o[oi + 2] = az * bw + aw * bz + ax * by - ay * bx; o[oi + 3] = aw * bw - ax * bx - ay * by - az * bz; };
const cmul = (o, oi, a, ai, b, bi) => { const ax = -a[ai], ay = -a[ai + 1], az = -a[ai + 2], aw = a[ai + 3], bx = b[bi], by = b[bi + 1], bz = b[bi + 2], bw = b[bi + 3]; o[oi] = ax * bw + aw * bx + ay * bz - az * by; o[oi + 1] = ay * bw + aw * by + az * bx - ax * bz; o[oi + 2] = az * bw + aw * bz + ax * by - ay * bx; o[oi + 3] = aw * bw - ax * bx - ay * by - az * bz; };   // conj(a) * b
const eul = (o, oi, x, y, z) => { const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2), s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2); o[oi] = s1 * c2 * c3 + c1 * s2 * s3; o[oi + 1] = c1 * s2 * c3 - s1 * c2 * s3; o[oi + 2] = c1 * c2 * s3 + s1 * s2 * c3; o[oi + 3] = c1 * c2 * c3 - s1 * s2 * s3; };   // XYZ, the order the park's poses use
const mix4 = (o, oi, a, ai, b, bi, t) => { const d = a[ai] * b[bi] + a[ai + 1] * b[bi + 1] + a[ai + 2] * b[bi + 2] + a[ai + 3] * b[bi + 3], s = d < 0 ? -t : t, r = 1 - t; let x = a[ai] * r + b[bi] * s, y = a[ai + 1] * r + b[bi + 1] * s, z = a[ai + 2] * r + b[bi + 2] * s, w = a[ai + 3] * r + b[bi + 3] * s; const l = 1 / (Math.sqrt(x * x + y * y + z * z + w * w) || 1); o[oi] = x * l; o[oi + 1] = y * l; o[oi + 2] = z * l; o[oi + 3] = w * l; };
const CURL0 = [0.3, 0.45, 0.6], CURL1 = [1.2, 1.4, 0.9], BACKB = ['spine', 'spine1', 'spine2'], NECKB = ['neck', 'head'], SIDEB = ['L', 'R'].map((s, i) => { const q = {s, sg: i ? -1 : 1}; for (const k of ['arm', 'fore', 'hand', 'clav', 'thigh', 'calf', 'foot', 'toe', 'leg', 'shin', 'grip']) q[k] = k + s; return q; }), ZERO3 = [0, 0, 0];
const TMP = new Float32Array(16 * 4), ang = (a, b) => { let d = (b - a) % 6.283185307; if (d > Math.PI) d -= 6.283185307; if (d < -Math.PI) d += 6.283185307; return d; };
const CLIPSETS = {
  f: {idle: ['f_idle1', 'f_idle2', 'f_idle3', 'f_wait'], talk: ['f_talk1', 'f_talk2', 'f_talk3'], listen: ['f_listen'], walk: 'f_walk', jog: 'f_jog', run: 'f_run', sprint: 'f_sprint', sit: ['f_sit1', 'f_sit2'], cheer: ['f_cheer', 'f_clap'], sing: ['f_dance'], pet: ['f_crouch'], wave: 'f_wave', laugh: 'f_laugh', shrug: 'f_shrug', stretch: 'f_stretch', hair: 'f_hair', scratch: 'm_scratch', look: 'f_look', drink: 'f_drink', dance: ['f_dance', 'f_silly'], hip0: 0.923},
  m: {idle: ['m_idle1', 'm_idle2', 'm_idle3', 'm_wait'], talk: ['m_talk1', 'm_talk2'], listen: ['m_listen'], walk: 'm_walk', jog: 'm_jog', run: 'm_run', sprint: 'm_sprint', sit: ['m_sit1', 'm_sit2', 'm_sit3'], cheer: ['m_cheer'], sing: ['m_dance'], pet: ['m_crouch'], wave: 'm_wave', laugh: 'm_laugh', shrug: 'f_shrug', stretch: 'm_stretch', scratch: 'm_scratch', look: 'm_look', drink: 'm_drink', dance: ['m_dance'], work: ['m_work'], hip0: 0.895}
};
const GAIT = {walk: 1, jog: 1, run: 1}, CAPTURED = {idle: 1, talk: 1, listen: 1, walk: 1, jog: 1, run: 1, sit: 1, cheer: 1, sing: 1, pet: 1, dance: 1, drink: 1, work: 1, text: 1, photo: 1}, G_CLIP = {wave: 1, waveBig: 'wave', laugh: 1, shrug: 1, stretch: 1, hair: 1, scratch: 1, look: 1}, UPPER = /^(spine1|spine2|neck|head|clav|arm|fore|hand|f\d)/;
export class Poser {
  constructor(C, p, o = {}){
    this.C = C; this.p = p; const nb = C.bones.length; this.nb = nb; this.set = Object.assign({}, CLIPSETS[o.set || 'f'], o.clips || {}); this.ratio = p.hip / (this.set.hip0 || 0.9); this.map = C.bones.map(b => p.idx[b]); this.robot = !!o.robot;
    this.qa = new Float32Array(nb * 4); this.qb = new Float32Array(nb * 4); this.qg = new Float32Array(nb * 4); this.qp = new Float32Array(nb * 4); this.out = new Float32Array(nb * 4); this.pa = [0, 0, 0]; this.pb = [0, 0, 0];
    this.cur = {c: C.clips[this.set.idle[0]], t: Math.random() * 6}; this.prev = null; this.fade = 1; this.fadeT = 0.3; this.kind = 'idle'; this.wp = 0; this.s = {}; this.gw = 0; this.look = [0, 0]; this.lean = [0, 0]; this.upper = C.bones.map(b => UPPER.test(b)); this.armB = C.bones.map(b => /^(clav|arm|fore|hand|f\d)/.test(b)); this.armS = C.bones.map(b => b.slice(-1)); this.hipY = p.hip;
    // the neutral stance: arms straight down, legs straight down, everything else the way it was built
    const N = this.N = new Float32Array(nb * 4), I = C.CI, wp = b => p.Wp[p.idx[b]], wq = b => p.Wq[p.idx[b]], put = (b, q) => q.toArray(N, I[b] * 4), dn = DOWN, d = new V3(), q = new Q4(), q2 = new Q4(), ONE = new Q4();
    C.bones.forEach(b => put(b, wq(b)));
    for (const s of ['L', 'R']){ d.copy(wp('fore' + s)).sub(wp('arm' + s)).normalize(); q.setFromUnitVectors(d, dn); put('arm' + s, q.clone().multiply(wq('arm' + s))); d.copy(wp('hand' + s)).sub(wp('fore' + s)).normalize().applyQuaternion(q); q2.setFromUnitVectors(d, dn).multiply(q); put('fore' + s, q2.clone().multiply(wq('fore' + s)));
      d.copy(wp('f20' + s)).sub(wp('hand' + s)).normalize().applyQuaternion(q2); const h = new Q4().setFromUnitVectors(d, dn); h.slerp(ONE, 0.25).multiply(q2); put('hand' + s, h.clone().multiply(wq('hand' + s))); for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) put('f' + f + k + s, h.clone().multiply(wq('f' + f + k + s)));
      d.copy(wp('calf' + s)).sub(wp('thigh' + s)).normalize(); q.setFromUnitVectors(d, dn); put('thigh' + s, q.clone().multiply(wq('thigh' + s))); d.copy(wp('foot' + s)).sub(wp('calf' + s)).normalize(); q.setFromUnitVectors(d, dn); put('calf' + s, q.clone().multiply(wq('calf' + s))); }
    this.par = C.bones.map(b => { const q = p.par[p.idx[b]]; return q < 0 ? -1 : I[p.names[q]]; });
    // fingers curl about an axis across the palm
    this.fing = []; for (const s of ['L', 'R']) for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++){ const b = 'f' + f + k + s, pi = this.par[I[b]], pq = new Q4().fromArray(N, pi * 4).invert(), loc = pq.clone().multiply(new Q4().fromArray(N, I[b] * 4)), ax = (f === 0 ? new V3(0.75, s === 'L' ? 0.4 : -0.4, s === 'L' ? -0.5 : 0.5) : new V3(0, 0, s === 'L' ? -1 : 1)).normalize().applyQuaternion(pq); this.fing.push({i: I[b], f, k, s, loc, ax}); }
    this.G = new Float32Array(nb * 4);
    this.chains = ['hb', 'hl', 'hr', 'pt'].filter(c => p.B[c + '0']).map(c => { const a = p.Wp[p.idx[c + '0']], b = p.Wp[p.idx[c + '1']], L = a.distanceTo(b); return {b: [p.B[c + '0'], p.B[c + '1']], L, tip: L, rest: a.clone().sub(p.Wp[p.idx.head]), x: [new V3(), new V3()], v: [new V3(), new V3()], on: false, back: c === 'hb' || c === 'pt'}; });
    // the shape of their back, shirt and all, and how the hair lies on it when they stand up straight. It never goes deeper than that, however they lean
    if (p.B.spine2 && this.chains.length){ const c0 = p.Wp[p.idx.spine2], hy = p.Wp[p.idx.head].y - c0.y; this.chestBind = p.Wq[p.idx.spine2].clone().invert(); this.back = backLine(p, c0); const H = p.meshes.hair; for (const c of this.chains){ const m = p.Wp[p.idx.head].clone().add(c.rest), y0 = m.y - c0.y, z0 = m.z - c0.z; c.z = z0; c.high = Math.max(y0, hy); c.wide = 0.17 * p.top / 1.7; c.in_ = c.back && H ? [inner(H, c0, y0 - c.L * 0.5) - z0, inner(H, c0, y0 - c.L) - z0, inner(H, c0, y0 - c.L * 2) - z0] : null; } }
    this.headBind = p.idx.head !== undefined ? p.Wq[p.idx.head].clone().invert() : new Q4();
  }
  sample(c, t, q, pos, far){
    const nB = this.C.nBody, nb = this.nb, f = Math.max(0, Math.min(c.n - 1.0001, t / c.dur * (c.n - 1))), i = f | 0, u = f - i, a = i * nB * 4, b = a + nB * 4, S = c.body;
    for (let k = 0; k < nB; k++) mix4(q, k * 4, S, a + k * 4, S, b + k * 4, u);
    if (c.still || far){ const F = c.fing; for (let k = nB; k < nb; k++){ const o = (k - nB) * 4; mix4(q, k * 4, F, o, F, o, 0); } }
    else { const w = (nb - nB) * 4, F = c.fing; for (let k = nB; k < nb; k++){ const o = (k - nB) * 4; mix4(q, k * 4, F, i * w + o, F, (i + 1) * w + o, u); } }
    for (let k = 0; k < 3; k++) pos[k] = (c.pos[i * 3 + k] * (1 - u) + c.pos[(i + 1) * 3 + k] * u) / 10000 * this.ratio;
  }
  go(c, fade, keep){ if (this.cur.c === c) return; this.prev = this.cur; this.cur = {c, t: keep && this.prev.c.sp ? this.prev.t / this.prev.c.dur * c.dur : c.sp ? 0 : Math.random() * c.dur * 0.6}; this.fade = 0; this.fadeT = fade; }
  /** r: the actor; P: the park's pose for this state; k: how fast it eases; dt */
  pose(r, P, k, dt){
    const C = this.C, S = this.set, st0 = r.state, seated = r.sitting && (st0 === 'talk' || st0 === 'listen' || st0 === 'cheer' || st0 === 'idle'), st = seated ? 'sit' : st0, cap = !!CAPTURED[st], I = C.CI, far = r.far || this.p.lodNow > 0, nb = this.nb; let rate = 1;
    // ---- which capture, and how fast it plays
    if (cap){
      if (GAIT[st]){ const v = (r.vel || 0) / this.ratio, g = this.gaitNow; let want = v > (g === 'sprint' ? 4.0 : 4.6) ? 'sprint' : v > (g === 'run' ? 2.9 : 3.2) ? 'run' : v > (g === 'jog' ? 1.75 : 2.0) ? 'jog' : 'walk'; if (st === 'walk' && want !== 'walk' && v < 2.6) want = 'walk'; if (st === 'jog' && want === 'sprint') want = 'run'; /* flat out is only for flat out */ this.gaitNow = want; const c = C.clips[S[want]]; this.go(c, this.kind === 'gait' ? 0.22 : 0.18, this.kind === 'gait'); this.kind = 'gait'; rate = Math.max(0.55, Math.min(want === 'walk' ? 1.75 : want === 'run' ? 2.0 : 1.75, v / c.sp || 1)); }
      else { const list = S[st] || S.idle; if (this.kind !== st || (this.cur.t > this.cur.c.dur * (this.turns || 1) && list.length > 1)){ if (this.kind !== st || Math.random() < 0.75){ const c = C.clips[list[(Math.random() * list.length) | 0]]; this.go(c, this.kind === 'gait' ? 0.28 : 0.45); this.cur.t %= c.dur; } else this.cur.t %= this.cur.c.dur; this.turns = 1 + (Math.random() * 2 | 0); this.kind = st; } } }
    this.wp += ((cap ? 0 : 1) - this.wp) * Math.min(1, dt * (cap ? 7 : 14)); if (this.wp < 0.002) this.wp = 0; if (this.wp > 0.998) this.wp = 1;
    this.cur.t += dt * rate; if (this.fade < 1){ this.fade = Math.min(1, this.fade + dt / this.fadeT); this.prev.t += dt * rate; }
    if (GAIT[st]) r.phase = this.cur.t / this.cur.c.dur * 6.2832;
    const q = this.qa, pa = this.pa;
    if (this.wp < 1){ this.sample(this.cur.c, this.cur.t % this.cur.c.dur, q, pa, far); if (this.fade < 1){ const e = this.fade * this.fade * (3 - 2 * this.fade); this.sample(this.prev.c, this.prev.t % this.prev.c.dur, this.qb, this.pb, far); for (let i = 0; i < nb; i++) mix4(q, i * 4, this.qb, i * 4, q, i * 4, e); for (let i = 0; i < 3; i++) pa[i] = this.pb[i] + (pa[i] - this.pb[i]) * e; } }
    // ---- sitting and talking: the talking comes from the waist up
    { const up = seated && st0 !== 'idle' ? 1 : 0; this.sw = (this.sw || 0) + (up - (this.sw || 0)) * Math.min(1, dt * 5); if (this.sw > 0.01){ if (up && (!this.tk || this.tk.t > this.tk.c.dur || this.tk.st !== st0)){ const L = S[st0] || S.talk; this.tk = {c: C.clips[L[(Math.random() * L.length) | 0]], t: 0, st: st0}; } if (this.tk){ this.tk.t += dt * 0.92; this.sample(this.tk.c, this.tk.t % this.tk.c.dur, this.qg, this.pb, far); const e = this.sw * 0.82; for (let i = 0; i < nb; i++) if (this.upper[i]) mix4(q, i * 4, q, i * 4, this.qg, i * 4, this.armB[i] ? e : e * 0.6); } } else this.sw = 0; }
    // ---- a gesture: captured ones play over the upper body, the rest come from the park's poses
    const g = r.gest; let gw = 0, gArms = false;
    if (g && cap){ let nm = G_CLIP[g.name]; nm = nm === 1 ? g.name : nm; const c = nm && S[nm] && C.clips[S[nm]]; if (c){ if (this.gRef !== g){ this.gRef = g; g.dur = Math.min(c.dur, g.name === 'laugh' ? 4 : 6.5); } gw = Math.min(1, g.t / 0.3, (g.dur - g.t) / 0.45); this.sample(c, Math.min(c.dur * 0.999, g.t), this.qg, this.pb, far); const e = Math.max(0, gw); for (let i = 0; i < nb; i++) if (this.upper[i]) mix4(q, i * 4, q, i * 4, this.qg, i * 4, e); gw = 0; } else { gw = Math.max(0, Math.min(1, g.t / 0.22, (g.dur - g.t) / 0.3)); gArms = true; } }
    if (r.holding && cap){ gw = 1; gArms = true; }      // something in their hands: the arms do what the tool needs, whatever the rest of them is doing
    this.gw += (gw - this.gw) * Math.min(1, dt * 14); if (this.gw < 0.003) this.gw = 0;
    const pet = st === 'pet';
    // ---- the park's own pose, laid onto this skeleton
    const s = this.s; for (const key in P){ const v = P[key]; if (typeof v === 'number'){ const f = s[key]; s[key] = f === undefined ? v : f + (v - f) * k; } else if (v && v.length === 3){ const f = s[key] || (s[key] = [v[0], v[1], v[2]]); f[0] += ang(f[0], v[0]) * k; f[1] += ang(f[1], v[1]) * k; f[2] += ang(f[2], v[2]) * k; } }
    if (this.wp > 0 || this.gw > 0 || pet) this.park(r, s);
    // ---- together
    const o = this.out; for (let i = 0; i < nb; i++){ const w = Math.max(this.wp, this.armB[i] ? (pet ? 0.75 : r.holding && r.holdSide && this.armS[i] !== r.holdSide ? 0 : this.gw) : 0); if (w <= 0) for (let j = i * 4, e = j + 4; j < e; j++) o[j] = q[j]; else if (w >= 1) for (let j = i * 4, e = j + 4; j < e; j++) o[j] = this.qp[j]; else mix4(o, i * 4, q, i * 4, this.qp, i * 4, w); }
    const wp = this.wp, hy = pa[1] * (1 - wp) + (this.p.hip + (s.hipY || 0)) * wp, hx = pa[0] * (1 - wp) - (s.hipX || 0) * wp, hz = pa[2] * (1 - wp);
    // ---- the lean into a turn or a start, and the head: it looks where the eyes went
    const la = Math.min(1, dt * 7), L = this.look, H = s.head || ZERO3, hk = cap ? (st === 'talk' || st === 'cheer' || st === 'sing' ? 0.45 : GAIT[st] ? 0.0 : 0.8) : 0, yw = (r.face && r.face.headYaw) || 0, pt = (r.face && r.face.headPitch) || 0;
    L[0] += ((cap ? Math.max(-1.0, Math.min(1.0, (yw - (H[1] + yw) * hk * (gArms || hk ? 1 : 0)) * 1)) : 0) - L[0]) * la; L[1] += ((cap ? pt + (H[0] - pt) * hk * 0.8 : 0) - L[1]) * la;
    { const T = TMP, bank = cap ? (r.bank || 0) : 0, ln = cap ? (r.lean || 0) + (this.gaitNow === 'sprint' && GAIT[st] ? 0.05 : 0) : 0; this.lean[0] += (ln - this.lean[0]) * la; this.lean[1] += (bank - this.lean[1]) * la;
      if (Math.abs(this.lean[0]) + Math.abs(this.lean[1]) > 0.002){ eul(T, 0, this.lean[0] * 0.6, 0, this.lean[1] * 0.75); mul(T, 4, T, 0, o, I.pelvis * 4); for (let i = 0; i < 4; i++) o[I.pelvis * 4 + i] = T[4 + i]; }
      if (Math.abs(L[0]) + Math.abs(L[1]) > 0.004){ const G = this.G; let a = I.pelvis * 4; for (let i = 0; i < 4; i++) G[i] = o[a + i]; for (let n = 0; n < 3; n++){ mul(T, 0, G, 0, o, I[BACKB[n]] * 4); for (let i = 0; i < 4; i++) G[i] = T[i]; }
        for (let n = 0; n < 2; n++){ const j = I[NECKB[n]] * 4, w = n ? 0.6 : 0.4; eul(T, 8, L[1] * w, L[0] * w, 0); mul(T, 0, G, 0, o, j); mul(T, 4, T, 8, T, 0); cmul(o, j, G, 0, T, 4); for (let i = 0; i < 4; i++) G[i] = T[4 + i]; } } }
    // ---- the feet stay where they're put down (park-feet.js)
    let fx = hx, fy = hy, fz = hz; if (r.stand && !r.play && !(r.playT > 0.12) && !far && !seated && st !== 'sit' && st !== 'pet' && st !== 'edge' && Math.abs(r.g.rotation.x) + Math.abs(r.g.rotation.z) < 0.02){ const h = this.h3 || (this.h3 = [0, 0, 0]), g3 = r.g.position, at = this.at3 || (this.at3 = {}); h[0] = hx; h[1] = hy; h[2] = hz; at.x = g3.x; at.y = g3.y; at.z = g3.z; at.yaw = r.g.rotation.y; at.k = r.g.scale.x; at.up = this.p.root.position.y; at.fresh = false; plant(this, at, o, h, dt, 1 - wp, !!GAIT[st] && (r.vel || 0) > 0.12, wp >= 0.97 || !this.cur.c); fx = h[0]; fy = h[1]; fz = h[2]; } else if (this.fs) this.fs = null;
    // ---- onto the bones
    const Bn = this.p.bones, mp = this.map; for (let i = 0; i < nb; i++){ const b = Bn[mp[i]].quaternion, j = i * 4; b._x = o[j]; b._y = o[j + 1]; b._z = o[j + 2]; b._w = o[j + 3]; }
    Bn[mp[I.pelvis]].position.set(fx, fy, fz); this.hipY = fy;
  }
  park(r, s){
    const T = TMP, N = this.N, I = this.C.CI, q = this.qp, Z = ZERO3, e = (o, a, f = 1) => eul(T, o, a[0] * f, -a[1] * f, -a[2] * f), loc = (b, W, Gp) => { const j = I[b] * 4; mul(T, 56, T, W, N, j); if (Gp < 0) for (let i = 0; i < 4; i++) q[j + i] = T[56 + i]; else cmul(q, j, T, Gp, T, 56); };
    // offsets into T: 0 pelvis, 4 spine, 8 spine1, 12 spine2, 16 neck, 20 head as turns from neutral; 24.. the same as finished bones for the parents
    e(0, s.hips || Z); e(60, s.torso || Z, 0.5); mul(T, 4, T, 0, T, 60); mul(T, 8, T, 4, T, 60); e(60, s.chest || Z); mul(T, 12, T, 8, T, 60); e(60, s.head || Z, 0.4); mul(T, 16, T, 12, T, 60); e(60, s.head || Z, 0.6); mul(T, 20, T, 16, T, 60);
    const fin = (o, b, W) => mul(T, o, T, W, N, I[b] * 4); loc('pelvis', 0, -1); fin(24, 'pelvis', 0); loc('spine', 4, 24); fin(28, 'spine', 4); loc('spine1', 8, 28); fin(32, 'spine1', 8); loc('spine2', 12, 32); fin(36, 'spine2', 12); loc('neck', 16, 36); fin(40, 'neck', 16); loc('head', 20, 40);
    for (let n = 0; n < 2; n++){ const D = SIDEB[n]; const a = s[D.arm] || Z, f = s[D.fore] || Z, h = s[D.hand] || Z, lift = Math.min(0.5, Math.max(0, Math.abs(a[2]) - 0.9) * 0.3 + Math.max(0, -a[0] - 1.4) * 0.22), sg = D.sg;
      const cp = this.par[I[D.clav]] === I.neck ? 40 : 36; eul(T, 60, 0, 0, sg * lift); mul(T, 44, T, 12, T, 60); loc(D.clav, 44, cp); fin(48, D.clav, 44);
      e(60, a); mul(T, 44, T, 12, T, 60); loc(D.arm, 44, 48); fin(48, D.arm, 44); e(60, f); mul(T, 52, T, 44, T, 60); loc(D.fore, 52, 48); fin(48, D.fore, 52); eul(T, 60, h[0] * 0.6, 0, 0); mul(T, 44, T, 52, T, 60); loc(D.hand, 44, 48);
      const tp = this.par[I[D.thigh]] === I.pelvis ? 24 : 28; e(60, s[D.leg] || Z); mul(T, 44, T, 0, T, 60); loc(D.thigh, 44, tp); fin(48, D.thigh, 44); e(60, s[D.shin] || Z); mul(T, 52, T, 44, T, 60); loc(D.calf, 52, 48); fin(48, D.calf, 52); e(60, s[D.foot] || Z); mul(T, 44, T, 52, T, 60); loc(D.foot, 44, 48); fin(48, D.foot, 44); eul(T, 60, s[D.toe] || 0, 0, 0); mul(T, 52, T, 44, T, 60); loc(D.toe, 52, 48); }
    const wt = r.state === 'swim' || r.state === 'tread' || r.state === 'float' || r.state === 'pencil'; for (const f of this.fing){ const g3 = f.s === 'L' ? s.gripL : s.gripR, g = g3 !== undefined ? g3 : wt ? 0.06 : 0.3, a = f.f === 0 ? g * CURL0[f.k] : g * CURL1[f.k] * (1 + f.f * 0.06); Q1.setFromAxisAngle(f.ax, a).multiply(f.loc); const j = f.i * 4; q[j] = Q1._x; q[j + 1] = Q1._y; q[j + 2] = Q1._z; q[j + 3] = Q1._w; }
  }
  // hair that hangs and swings: each lock is two beads on a string that would rather be where the hairdresser left them
  hair(r, dt, wet){
    if (this.p.tail && this.p.tail.how) return this.p.tail.step(dt, wet); if (this.p.ponyWant && (this.ponyT = (this.ponyT || 0) + dt) > 0.8){ this.ponyT = 0; this.p.pony(this.p.ponyWant); }      // asked for a ponytail before there was anything to make it from: try again
    if (!this.chains.length) return; const head = this.p.B.head; head.updateWorldMatrix(true, false); head.matrixWorld.decompose(V1, Q1, V2); const under = r.g.position.y < -0.35 && r.state !== 'jump'; Q2.copy(Q1).multiply(this.headBind); dt = Math.min(dt, 0.033); if (dt <= 0) return; const body = this.chestBind ? this.p.B.spine2 : null; if (body){ body.matrixWorld.decompose(CP, CQ, V2); CQ.multiply(this.chestBind); CX.set(1, 0, 0).applyQuaternion(CQ); CY.set(0, 1, 0).applyQuaternion(CQ); CZ.set(0, 0, 1).applyQuaternion(CQ); }
    for (const c of this.chains){ V4.copy(c.rest).applyQuaternion(Q2).add(V1); const a0 = V4; let px = a0.x, py = a0.y, pz = a0.z; V5.set(0, -1, c.back ? -0.10 : 0.02).normalize().applyQuaternion(Q2);       // where it wants to hang
      if (!c.on || Math.abs(c.x[0].x - px) + Math.abs(c.x[0].z - pz) > 1.5){ c.on = true; c.x[0].set(px, py, pz).addScaledVector(V5, c.L); c.x[1].copy(c.x[0]).addScaledVector(V5, c.tip); c.v[0].set(0, 0, 0); c.v[1].set(0, 0, 0); }
      for (let i = 0; i < 2; i++){ const x = c.x[i], v = c.v[i], L = i ? c.tip : c.L, stiff = (i ? 26 : 60) * (1 + wet * 0.6), damp = under ? 5.5 : 6.5 + wet * 4; V6.set(px, py, pz).addScaledVector(V5, L); v.x += ((V6.x - x.x) * stiff - v.x * damp) * dt; v.y += ((V6.y - x.y) * stiff - v.y * damp + (under ? 2.4 : -5.2)) * dt; v.z += ((V6.z - x.z) * stiff - v.z * damp) * dt; x.addScaledVector(v, dt);
        if (r.lg && r.lg.b > 0.02){ const q = r.lg.wall; if (q){ const in_ = 0.030 * r.lg.b - ((x.x - q[0]) * q[3] + (x.y - q[1]) * q[4] + (x.z - q[2]) * q[5]); if (in_ > 0){ x.x += q[3] * in_; x.y += q[4] * in_; x.z += q[5] * in_; v.multiplyScalar(0.9); } } }      // lying back in a chair, it rests on the chair
        // it can't pass through the neck and shoulders
        const dx = x.x - V1.x, dz = x.z - V1.z, dy = x.y - V1.y, rr = 0.075 * (this.p.top / 1.7), d = Math.hypot(dx, dz); if (dy < 0.05 && d < rr && d > 1e-4){ x.x = V1.x + dx / d * rr; x.z = V1.z + dz / d * rr; }
        // or through their back, shirt and all: the end of this piece, and the middle of it
        if (body && !(r.lg && r.lg.b > 0.02)){ V6.copy(x).sub(CP); const b = V6.dot(CZ), y = V6.dot(CY); let over = 0; if (Math.abs(V6.dot(CX)) < c.wide && y < c.high){ if (c.in_){ over = b - (lineAt(this.back, y) - c.in_[i + 1] - 0.005); if (i === 0){ const yr = (px - CP.x) * CY.x + (py - CP.y) * CY.y + (pz - CP.z) * CY.z, zr = (px - CP.x) * CZ.x + (py - CP.y) * CZ.y + (pz - CP.z) * CZ.z; over = Math.max(over, 2 * ((b + zr) / 2 - (lineAt(this.back, (y + yr) / 2) - c.in_[0] - 0.005))); } } else if (!c.back) over = c.z - 0.01 - b; } if (over > 0 && over < 0.34){ x.addScaledVector(CZ, c.back ? -over : over); const vn = v.dot(CZ); if (c.back ? vn > 0 : vn < 0) v.addScaledVector(CZ, -vn); } }
        V6.set(x.x - px, x.y - py, x.z - pz); const l = V6.length() || 1; V6.multiplyScalar(1 / l); if (!c.back){ ZH.set(0, 0, 1).applyQuaternion(Q2); const f = V6.dot(ZH), m = Math.max(0.26, 0.16 - ZH.y); if (f > m){ V6.addScaledVector(ZH, m - f).normalize(); const vf = v.dot(ZH); if (vf > 0) v.addScaledVector(ZH, -vf); } }      /* the locks by the face stay by the face, unless they're looking down */ x.set(px, py, pz).addScaledVector(V6, L);
        V2.copy(DOWN).applyQuaternion(Q2); Q3.setFromUnitVectors(V2, V6).multiply(Q2); if (i === 0){ Q6.copy(Q3); c.b[0].quaternion.copy(Q8.copy(Q1).invert().multiply(Q3)); } else c.b[1].quaternion.copy(Q8.copy(Q6).invert().multiply(Q3));      // turned from where it would hang to where it is
        px = x.x; py = x.y; pz = x.z; } }
  }
}
/** how far back their back goes, shirt included, every 4 cm from the waist to the nape. c0: the chest joint */
function backLine(p, c0){ if (p.backL) return p.backL; const B = new Array(14).fill(0); for (const k of ['body', 'shell']){ const m = p.meshes[k]; if (!m) continue; const a = (m.userData.L ? m.userData.L[0] : m.geometry).attributes.position; for (let i = 0; i < a.count; i++){ const x = a.getX(i) - c0.x, y = a.getY(i) - c0.y, z = a.getZ(i) - c0.z; if (z > 0 || Math.abs(x) > 0.06) continue; const b = Math.round((y + 0.28) / 0.04); if (b >= 0 && b < 14 && z < B[b]) B[b] = z; } } for (let i = 1; i < 14; i++) if (!B[i]) B[i] = B[i - 1]; for (let i = 12; i >= 0; i--) if (!B[i]) B[i] = B[i + 1]; return (p.backL = B); }
const lineAt = (B, y) => { const f = Math.max(0, Math.min(12.999, (y + 0.28) / 0.04)), i = f | 0; return B[i] + (B[i + 1] - B[i]) * (f - i); };
/** the side of the hair that lies on them, at a height */
function inner(H, c0, y0){ const a = (H.userData.L ? H.userData.L[0] : H.geometry).attributes.position; let m = -9; for (let i = 0; i < a.count; i++){ if (Math.abs(a.getY(i) - c0.y - y0) > 0.03 || Math.abs(a.getX(i) - c0.x) > 0.05) continue; const z = a.getZ(i) - c0.z; if (z < -0.02 && z > m) m = z; } return m < -8 ? -0.09 : m; }
const Q1 = new Q4(), Q2 = new Q4(), Q3 = new Q4(), Q6 = new Q4(), Q8 = new Q4(), V1 = new V3(), V2 = new V3(), V4 = new V3(), V5 = new V3(), V6 = new V3(), ZH = new V3(), CP = new V3(), CX = new V3(), CY = new V3(), CZ = new V3(), CQ = new Q4();
/** Put a hand where it has to be: around somebody, on a steering wheel, on a pole. The arm is a triangle, solved from where the hand goes.
 *  at: the spot, in the world. pole: which way the elbow points, in the world. w: how much of the way there, 0 to 1. */
const RA = new Q4(), RB = new Q4(), RC = new Q4(), RD = new Q4(), P0 = new V3(), P1 = new V3(), P2 = new V3(), P3 = new V3(), P4 = new V3(), P5 = new V3(), P6 = new V3();
/** How far the palm has to turn, about the hand's own length, to face `to` (a world direction). */
const N0 = new V3(), N1 = new V3(), N2 = new V3(), N3 = new V3();
function rollTo(p, sd, to){ const a = p.B['f10' + sd], b = p.B['f40' + sd], c = p.B['f20' + sd], h = p.B['hand' + sd]; if (!a || !b || !c) return 0; h.updateWorldMatrix(true, false); a.updateWorldMatrix(true, false); b.updateWorldMatrix(true, false); c.updateWorldMatrix(true, false);
  N0.setFromMatrixPosition(c.matrixWorld).sub(N3.setFromMatrixPosition(h.matrixWorld)).normalize(); N1.setFromMatrixPosition(a.matrixWorld).sub(N3.setFromMatrixPosition(b.matrixWorld)); N2.crossVectors(N0, N1).multiplyScalar(sd === 'L' ? 1 : -1); N2.addScaledVector(N0, -N2.dot(N0)); N3.copy(to).addScaledVector(N0, -N0.dot(to)); if (N2.lengthSq() < 1e-8 || N3.lengthSq() < 1e-4) return 0; N2.normalize(); N3.normalize(); return Math.atan2(N1.crossVectors(N2, N3).dot(N0), N2.dot(N3)); }
/** Taking hold and letting go. When an arm or a leg is told to be somewhere else all at once, start from where it was and let the difference run out, over about a fifth of a second. Only for the playground, where hands and feet go from hold to hold */
const LIMBS = [['armL', 'foreL', 'handL'], ['armR', 'foreR', 'handR'], ['thighL', 'calfL', 'footL'], ['thighR', 'calfR', 'footR']], SA = new THREE.Quaternion(), SB = new THREE.Quaternion();
export function easeLimbs(r, dt, exact){ const p = r.cast, A = r.settled || (r.settled = {n: 0}); if (dt > 0.12) A.n = 0; const lim = 0.10 + 10 * dt; for (const limb of LIMBS){ let far = false; if (A.n && !exact) for (const n of limb) if (p.B[n] && A[n] && A[n].to.angleTo(p.B[n].quaternion) > lim) far = true;      /* a whole arm or a whole leg at a time, or the knee gets there before the hip does */
  for (const n of limb){ const b = p.B[n]; if (!b) continue; const s = A[n] || (A[n] = {to: new THREE.Quaternion(), was: new THREE.Quaternion(), off: new THREE.Quaternion(), on: false}), q = b.quaternion; if (A.n && !exact){ if (far){ s.off.copy(s.was).multiply(SA.copy(q).invert()); s.on = true; s.t = 0; } else if (s.on && (s.t += dt) >= 0.24) s.on = false; } else s.on = false; s.to.copy(q); if (s.on){ const u = s.t / 0.24; q.copy(SB.identity().slerp(s.off, 1 - u * u * (3 - 2 * u)).multiply(q)); } s.was.copy(q); } } A.n++; }
export function reachTo(p, sd, at, pole, w = 1, aim = null, face = null){
  const arm = p.B['arm' + sd], fore = p.B['fore' + sd], hand = p.B['hand' + sd]; if (!arm || !fore || !hand || w < 0.004) return;
  arm.updateWorldMatrix(true, false); fore.updateWorldMatrix(false, false); hand.updateWorldMatrix(false, false);
  const S = P0.setFromMatrixPosition(arm.matrixWorld), E = P1.setFromMatrixPosition(fore.matrixWorld), H = P2.setFromMatrixPosition(hand.matrixWorld), a = S.distanceTo(E), b = E.distanceTo(H), T = P3.copy(H).lerp(at, w);
  const d = P4.copy(T).sub(S), L0 = d.length() || 1e-4, L = Math.max(Math.abs(a - b) + 0.01, Math.min(L0, (a + b) * 0.997)); d.multiplyScalar(1 / L0); const ca = Math.max(-1, Math.min(1, (a * a + L * L - b * b) / (2 * a * L))), sa = Math.sqrt(1 - ca * ca);
  const pp = P5.copy(pole).addScaledVector(d, -pole.dot(d)); if (pp.lengthSq() < 1e-6) pp.set(0, -1, 0).addScaledVector(d, d.y); pp.normalize(); T.copy(S).addScaledVector(d, L);
  const E2 = P6.copy(S).addScaledVector(d, a * ca).addScaledVector(pp, a * sa);
  H.sub(E).normalize(); E.sub(S).normalize(); RA.setFromUnitVectors(E, P5.copy(E2).sub(S).normalize()); H.applyQuaternion(RA); RB.setFromUnitVectors(H, T.sub(E2).normalize());
  arm.getWorldQuaternion(RC); arm.parent.getWorldQuaternion(RD); RC.premultiply(RA);                                       // where the upper arm ends up, in the world
  arm.quaternion.copy(RD.invert()).multiply(RC); RD.copy(RC).invert().multiply(RB).multiply(RC); fore.quaternion.premultiply(RD);
  if (face){ arm.updateWorldMatrix(false, false); fore.updateWorldMatrix(false, false); const th = Math.max(-1.6, Math.min(1.6, rollTo(p, sd, face))) * 0.55 * w; P5.setFromMatrixPosition(hand.matrixWorld).sub(P6.setFromMatrixPosition(fore.matrixWorld)).normalize(); RB.setFromAxisAngle(P5, th); fore.parent.getWorldQuaternion(RC); RD.copy(RC).invert().multiply(RB).multiply(RC); fore.quaternion.premultiply(RD); }      // half of turning a palm over is the forearm
  if (aim){ const tip = p.B['f20' + sd]; if (!tip) return; arm.updateWorldMatrix(false, false); fore.updateWorldMatrix(false, false); hand.updateWorldMatrix(false, false); tip.updateWorldMatrix(true, false); P5.setFromMatrixPosition(tip.matrixWorld).sub(P6.setFromMatrixPosition(hand.matrixWorld)).normalize(); RA.setFromUnitVectors(P5, aim); const an = 2 * Math.acos(Math.min(1, Math.abs(RA.w))); RB.identity().slerp(RA, w * Math.min(1, 1.25 / Math.max(1.25, an)));      // the hand lies along what it's on, as far as a wrist goes
    fore.getWorldQuaternion(RC); RD.copy(RC).invert().multiply(RB).multiply(RC); hand.quaternion.premultiply(RD); }
  if (face){ const th = Math.max(-1.1, Math.min(1.1, rollTo(p, sd, face))) * w; hand.updateWorldMatrix(false, false); RB.setFromAxisAngle(N0, th); fore.getWorldQuaternion(RC); RD.copy(RC).invert().multiply(RB).multiply(RC); hand.quaternion.premultiply(RD); } }
