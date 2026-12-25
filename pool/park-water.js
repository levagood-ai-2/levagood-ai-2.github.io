// The water. Four things make it look like water: the ripples (a patch of real wave math, repeated), the light those ripples bend onto the floor (worked out from the same ripples, so they agree),
// the rings and wakes people make (a small simulation that follows you around), and what light does going down and coming back up (it bends, and it loses its red first).
import * as THREE from 'three';
import {drawPass, fsMat, SKY_GLSL} from './park-look.js?v=1';
const V2 = THREE.Vector2, V3 = THREE.Vector3, V4 = THREE.Vector4, M4 = THREE.Matrix4;
export const TILE = 5.12, WATER_Y = 0.02;
const NW = 26;
const WAVES = `varying vec2 vUv; uniform vec4 uW[${NW}]; uniform float uT; uniform float uAmp; void main(){ float h = 0.0; vec2 s = vec2(0.0); for (int i = 0; i < ${NW}; i++){ vec4 w = uW[i]; vec2 k = w.xy * 6.28318530718; float p = dot(k, vUv) - w.z * uT, a = w.w * uAmp, c = cos(p), q = sin(p); h += a * (q + 0.18 * cos(2.0 * p)); s += k / ${TILE.toFixed(2)} * a * (c - 0.36 * sin(2.0 * p)); } gl_FragColor = vec4(h, s, dot(s, s)); }`;
const CAUS_V = `varying vec2 vO; uniform sampler2D tWave; uniform float uD; void main(){ vec2 u = uv * 1.24 - 0.12; vO = u; vec2 s = texture2D(tWave, u).yz; vec2 p = u - s * 0.25 * uD / ${TILE.toFixed(2)}; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
const CAUS_F = `varying vec2 vO; uniform float uN; void main(){ vec2 a = dFdx(vO), b = dFdy(vO); float k = abs(a.x * b.y - a.y * b.x) * uN * uN; gl_FragColor = vec4(min(k, 9.0), 0.0, 0.0, 1.0); }`;
const WET = `uniform vec4 uR0; uniform vec4 uR1; uniform vec4 uEl; float wetAt(vec2 p){ float a = step(uR0.x, p.x) * step(p.x, uR0.z) * step(uR0.y, p.y) * step(p.y, uR0.w), b = step(uR1.x, p.x) * step(p.x, uR1.z) * step(uR1.y, p.y) * step(p.y, uR1.w); vec2 e = (p - uEl.xy) / uEl.zw; return max(max(a, b), step(0.0, e.x) * step(dot(e, e), 1.0)); }`;
const SIM = `varying vec2 vUv; uniform sampler2D tP; uniform vec2 uShift; uniform vec2 uPx; uniform vec2 uO; uniform float uL; uniform vec4 uD[14]; uniform float uF[14]; uniform int uN; ${WET}
  float H(vec2 u, float c){ vec2 p = uO + (u - 0.5) * uL; if (wetAt(p) < 0.5) return c; return texture2D(tP, u + uShift).r; }
  void main(){ vec2 p = uO + (vUv - 0.5) * uL, su = vUv + uShift; vec4 s = (su.x < 0.0 || su.x > 1.0 || su.y < 0.0 || su.y > 1.0) ? vec4(0.0) : texture2D(tP, su); if (wetAt(p) < 0.5){ gl_FragColor = vec4(0.0); return; }
    float h = s.r, a = H(vUv + vec2(uPx.x, 0.0), h), b = H(vUv - vec2(uPx.x, 0.0), h), c = H(vUv + vec2(0.0, uPx.y), h), d = H(vUv - vec2(0.0, uPx.y), h), e = H(vUv + uPx, h), f = H(vUv - uPx, h), g = H(vUv + vec2(uPx.x, -uPx.y), h), k = H(vUv + vec2(-uPx.x, uPx.y), h);
    float lap = (a + b + c + d) * 0.2 + (e + f + g + k) * 0.05 - h, n = h + (h - s.g) * 0.9935 + lap * 0.62, fo = s.b;
    for (int i = 0; i < 14; i++){ if (i >= uN) break; vec2 q = p - uD[i].xy; float r2 = dot(q, q) / (uD[i].z * uD[i].z); n += uD[i].w * exp(-r2 * 2.2) * (1.0 - r2 * 0.55); fo += uF[i] * exp(-r2 * 1.1); }
    vec2 ed = abs(vUv - 0.5) * 2.0; float edge = smoothstep(1.0, 0.86, max(ed.x, ed.y)); n *= mix(0.94, 0.9992, edge); fo = (fo * 0.82 + 0.045 * (texture2D(tP, su + vec2(uPx.x, 0.0)).b + texture2D(tP, su - vec2(uPx.x, 0.0)).b + texture2D(tP, su + vec2(0.0, uPx.y)).b + texture2D(tP, su - vec2(0.0, uPx.y)).b)) * 0.9935; fo += clamp(abs(lap) * 1.6 - 0.05, 0.0, 0.06); gl_FragColor = vec4(clamp(n, -0.35, 0.35), h, clamp(fo, 0.0, 1.6), 1.0); }`;
const VERT = 'varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }';
const FRAG = `
  precision highp float; varying vec3 vW; uniform sampler2D tWave; uniform sampler2D tCaus; uniform sampler2D tSim; uniform vec3 uSimO; uniform float uSimPx; uniform vec3 uCam; uniform vec3 uSunCol; uniform float uDay; uniform sampler2D tRefl; uniform float uPlanar; uniform mat4 uReflM; uniform float uT; uniform float uNight; uniform vec3 uLampCol; uniform vec4 uLamps[10];
  #ifdef DEEP
  uniform sampler2D tScene; uniform sampler2D tDepth; uniform mat4 uVP; uniform mat4 uInvVP; uniform vec2 uRes; uniform sampler2D tShadow; uniform mat4 uShadowM; uniform float uShadowOn;
  vec3 worldAt(vec2 u){ vec4 p = uInvVP * vec4(vec3(u, texture2D(tDepth, u).x) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
  float unpackD(vec4 v){ return dot(v, vec4(255.0 / 256.0 / 16777216.0, 255.0 / 256.0 / 65536.0, 255.0 / 256.0 / 256.0, 255.0 / 256.0)); }
  float sunOn(vec3 p){ vec4 c = uShadowM * vec4(p, 1.0); if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0) return 1.0; return mix(1.0, step(c.z - 0.0012, unpackD(texture2D(tShadow, c.xy))), uShadowOn); }
  #else
  uniform float uDepthFlat;
  #endif
  ${SKY_GLSL}
  float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0)), f.x), f.y); }
  void main(){ vec3 V = uCam - vW; float dist = length(V); V /= dist; vec2 p = vW.xz; if (uCam.y < vW.y) discard;
    vec4 a = texture2D(tWave, p / ${TILE.toFixed(2)}), b = texture2D(tWave, vec2(p.y, -p.x) / 2.83 + 0.37), g = texture2D(tWave, vec2(-p.x, p.y) / 13.7 + 0.11); vec2 s = a.yz * 0.80 + vec2(-b.z, b.y) * 0.42 + vec2(-g.y, g.z) * 0.55; float var = max(0.0, (a.w - dot(a.yz, a.yz)) * 0.64 + (b.w - dot(b.yz, b.yz)) * 0.18 + (g.w - dot(g.yz, g.yz)) * 0.3), foam = 0.0;
    vec2 su = (p - uSimO.xy) / uSimO.z + 0.5; vec2 e2 = abs(su - 0.5) * 2.0; float inS = smoothstep(1.0, 0.88, max(e2.x, e2.y)); if (inS > 0.0){ float px = uSimPx, cx = uSimO.z * uSimPx * 2.0; vec4 c0 = texture2D(tSim, su); s += vec2(texture2D(tSim, su + vec2(px, 0.0)).r - texture2D(tSim, su - vec2(px, 0.0)).r, texture2D(tSim, su + vec2(0.0, px)).r - texture2D(tSim, su - vec2(0.0, px)).r) / cx * inS; foam = c0.b * inS; }
    vec3 N = normalize(vec3(-s.x, 1.0, -s.y)); float nv = max(dot(N, V), 0.001), F = 0.02 + 0.98 * pow(1.0 - nv, 5.0) * (1.0 - min(0.45, var * 9.0)); vec3 R = reflect(-V, N); R.y = abs(R.y) + 0.004; R = normalize(R); vec3 refl = min(skyFull(R), vec3(9.0));
    if (uPlanar > 0.5){ vec4 q = uReflM * vec4(vW, 1.0); vec2 ru = q.xy / q.w + s * vec2(-0.10, 0.10) / (0.6 + dist * 0.05); if (ru.x > 0.002 && ru.x < 0.998 && ru.y > 0.002 && ru.y < 0.998) refl = min(texture2D(tRefl, ru).rgb, vec3(9.0)); }
    // the sun on the ripples: sharp sparks close by, a broad glitter path far off
    float shade = 1.0; vec3 L = uSunDir, Hh = normalize(L + V); float nh = max(dot(N, Hh), 0.0), al = 0.0009 + var * 1.7 + dist * 0.000012, den = nh * nh * (al - 1.0) + 1.0, D = al / (3.14159 * den * den), vh = max(dot(V, Hh), 0.0); 
    #ifdef DEEP
      shade = sunOn(vW + vec3(0.0, 0.02, 0.0));
    #endif
    vec3 glint = uSunCol * min(D * (0.02 + 0.98 * pow(1.0 - vh, 5.0)) / (4.0 * max(nv, 0.12)), 26.0) * shade * max(L.y, 0.0) * 1.6; for (int i = 0; i < 10; i++){ if (uNight < 0.01) break; vec3 l = uLamps[i].xyz - vW; float d2 = dot(l, l); vec3 hl = normalize(normalize(l) + V); glint += uLampCol * uLamps[i].w * uNight * pow(max(dot(N, hl), 0.0), 380.0) * 60.0 / (4.0 + d2 * 0.12); }
    #ifdef DEEP
      vec2 u0 = gl_FragCoord.xy / uRes; vec3 f0 = worldAt(u0); float t0 = min(length(f0 - vW), 7.0); vec3 r1 = refract(-V, N, 0.7502), r0 = refract(-V, vec3(0.0, 1.0, 0.0), 0.7502); vec4 q2 = uVP * vec4(f0 + (r1 - r0) * t0 * 0.85, 1.0); vec2 u1 = clamp(q2.xy / q2.w * 0.5 + 0.5, 0.001, 0.999); vec3 f1 = worldAt(u1); if (f1.y > vW.y - 0.005 || q2.w < 0.0){ u1 = u0; f1 = f0; } float depth = max(0.0, vW.y - f1.y), path = length(f1 - vW);
      vec3 col = texture2D(tScene, u1).rgb; vec3 Lr = refract(-L, vec3(0.0, 1.0, 0.0), 0.7502); vec2 cu = (f1.xz - Lr.xz / min(Lr.y, -0.2) * depth) / ${TILE.toFixed(2)}; float lod = clamp(log2(1.0 + abs(depth - 1.1) * 0.9), 0.0, 3.0); vec2 ds = s * 0.004; vec3 ca = vec3(texture2DLodEXT(tCaus, cu + vec2(0.0016) + ds, lod).r, texture2DLodEXT(tCaus, cu + ds, lod).r, texture2DLodEXT(tCaus, cu - vec2(0.0016) + ds, lod).r); vec2 sf = (f1.xz - uSimO.xy) / uSimO.z + 0.5; if (sf.x > 0.02 && sf.x < 0.98 && sf.y > 0.02 && sf.y < 0.98){ float px = uSimPx * 1.5, c = texture2D(tSim, sf).r; float lp = texture2D(tSim, sf + vec2(px, 0.0)).r + texture2D(tSim, sf - vec2(px, 0.0)).r + texture2D(tSim, sf + vec2(0.0, px)).r + texture2D(tSim, sf - vec2(0.0, px)).r - 4.0 * c; ca *= clamp(1.0 - lp * 26.0 * min(depth, 1.6), 0.35, 2.6); }
      float lit = sunOn(f1 + vec3(0.0, 0.03, 0.0)), ck = smoothstep(0.02, 0.45, depth) * lit * uDay * 0.86; col *= mix(vec3(1.0), 0.42 + 0.62 * ca, ck);
      for (int i = 0; i < 10; i++){ if (uNight < 0.01) break; vec3 l = f1 - uLamps[i].xyz; if (uLamps[i].y > 0.0) continue; float d2 = dot(l, l); col += texture2D(tScene, u1).rgb * 0.0 + uLampCol * vec3(0.42, 0.86, 1.0) * uLamps[i].w * uNight * (0.55 + 0.45 * ca.g) * 0.55 / (0.6 + d2 * 0.55); }
      vec3 T = exp(-vec3(0.300, 0.060, 0.030) * (path + depth * 1.15)); vec3 glow = (uSunCol * max(L.y, 0.0) * 0.55 + skyAt(vec3(0.0, 1.0, 0.0)) * 1.1) * vec3(0.020, 0.165, 0.200); if (uNight > 0.01){ for (int i = 0; i < 10; i++){ if (uLamps[i].y > 0.0) continue; vec3 l = (vW + f1) * 0.5 - uLamps[i].xyz; glow += uLampCol * vec3(0.10, 0.55, 0.75) * uLamps[i].w * uNight * 0.55 / (1.2 + dot(l, l) * 0.35); } } vec3 under = col * T + glow * (1.0 - T.g) * 1.7;
      float thin = max(0.0, vW.y - f0.y), line = smoothstep(0.055, 0.0, length(f0 - vW)) * step(0.0005, thin); under = mix(under, under * 0.72 + 0.10 * uDay, line);
      vec3 c = mix(under, refl, F) + glint;
    #else
      float dd = uDepthFlat; vec3 T = exp(-vec3(0.30, 0.06, 0.03) * dd * 2.2); vec3 c = refl * F + glint + skyAt(vec3(0.0, 1.0, 0.0)) * vec3(0.10, 0.75, 0.80) * (1.0 - T.r) * 0.9; float ca = texture2D(tCaus, p / ${TILE.toFixed(2)} + s * 0.02).r; c += vec3(0.05, 0.09, 0.09) * (ca - 0.8) * uDay * (1.0 - F);
    #endif
    // foam where somebody just went in: bubbles that break up into lace
    if (foam > 0.01){ float n = vn(p * 26.0 + s * 3.0) * 0.55 + vn(p * 61.0 - uT * 0.3) * 0.45, k = smoothstep(1.0 - min(foam, 0.98) * 0.92, 1.18 - min(foam, 0.98) * 0.62, n + 0.10); vec3 fc = (uSunCol * shade * max(L.y, 0.05) * 0.62 + skyAt(vec3(0.0, 1.0, 0.0)) * 0.85) * vec3(0.94, 0.98, 1.0); c = mix(c, fc, k * 0.86); F = max(F, k); }
    float T2 = exp(-dist * 0.00055); c = mix(skyAt(normalize(vec3(-V.x, 0.03, -V.z))) * 0.92, c, T2);
    #ifdef DEEP
      gl_FragColor = vec4(c, 1.0);
    #else
      gl_FragColor = vec4(c, clamp(F + (1.0 - T.r) * 0.62, 0.0, 1.0));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    #endif
  }`;
export function createWater(scene, tier, sky, renderer){
  const deep = !!tier.post, NT = tier.name === 'high' ? 256 : 128, NC = tier.name === 'high' ? 512 : 256, NS = tier.name === 'high' ? 512 : 256, SL = tier.name === 'high' ? 22 : 16; let sd = 1234; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const W = []; for (let i = 0; i < NW; i++){ const m = 6 + Math.pow(i / (NW - 1), 1.35) * 27, th = (rnd() - 0.5) * 3.7 + 0.6 + (i % 5 === 0 ? Math.PI : 0), kx = Math.round(Math.cos(th) * m), ky = Math.round(Math.sin(th) * m), k = Math.hypot(kx, ky) * 2 * Math.PI / TILE; W.push(new V4(kx, ky, Math.sqrt(9.81 * k * (1 + k * k * 7.4e-6)), 0.0205 / k * (0.55 + rnd() * 0.75))); }
  const rt = (n, mip) => new THREE.WebGLRenderTarget(n, n, {type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: !!mip, anisotropy: mip ? 8 : 1});
  const waveRT = rt(NT, 1), causRT = rt(NC, 1), sim = [rt(NS), rt(NS)]; sim.forEach(t => { t.texture.wrapS = t.texture.wrapT = THREE.ClampToEdgeWrapping; }); let si = 0; const waveM = fsMat(WAVES, {uW: {value: W}, uT: {value: 0}, uAmp: {value: 1}});
  const cgeo = new THREE.PlaneGeometry(1, 1, tier.name === 'high' ? 150 : 90, tier.name === 'high' ? 150 : 90), causM = new THREE.ShaderMaterial({vertexShader: CAUS_V, fragmentShader: CAUS_F, uniforms: {tWave: {value: waveRT.texture}, uD: {value: 1.35}, uN: {value: NC}}, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false}), cs = new THREE.Scene(), cc = new THREE.Camera(); { const m = new THREE.Mesh(cgeo, causM); m.frustumCulled = false; cs.add(m); }
  const shape = {uR0: {value: new V4(9e5, 9e5, 9e5, 9e5)}, uR1: {value: new V4(9e5, 9e5, 9e5, 9e5)}, uEl: {value: new V4(9e5, 9e5, 1, 1)}}, simM = fsMat(SIM, Object.assign({tP: {value: null}, uShift: {value: new V2()}, uPx: {value: new V2(1 / NS, 1 / NS)}, uO: {value: new V2()}, uL: {value: SL}, uD: {value: Array.from({length: 14}, () => new V4())}, uF: {value: new Array(14).fill(0)}, uN: {value: 0}}, shape));
  const lamps = Array.from({length: 10}, () => new V4(0, -9, 0, 0)), U = Object.assign({tWave: {value: waveRT.texture}, tCaus: {value: causRT.texture}, tSim: {value: sim[0].texture}, uSimO: {value: new V3(9e5, 9e5, SL)}, uSimPx: {value: 1 / NS}, uCam: {value: new V3()}, uSunCol: {value: new THREE.Color()}, uDay: {value: 1}, tRefl: {value: null}, uPlanar: {value: 0}, uReflM: {value: new M4()}, uT: {value: 0}, uNight: {value: 0}, uLampCol: {value: new THREE.Color(1, 0.93, 0.78)}, uLamps: {value: lamps}, tScene: {value: null}, tDepth: {value: null}, uVP: {value: new M4()}, uInvVP: {value: new M4()}, uRes: {value: new V2()}, tShadow: {value: null}, uShadowM: {value: new M4()}, uShadowOn: {value: 0}, uDepthFlat: {value: 1.3}}, sky.shared);
  const mat = o => new THREE.ShaderMaterial({uniforms: Object.assign({}, U, o || {}), vertexShader: VERT, fragmentShader: FRAG, defines: deep ? {DEEP: 1} : {}, extensions: {shaderTextureLOD: true, derivatives: true}, transparent: !deep, depthWrite: false, toneMapped: !deep});
  const meshes = [], bounds = new THREE.Box3(), drops = [], cen = new V2(9e5, 9e5); let acc = 0, idle = 99;
  function add(geo, depth = 1.3){ const m = new THREE.Mesh(geo, mat({uDepthFlat: {value: depth}})); m.renderOrder = 1; m.userData.dyn = true; m.name = 'water'; m.layers.set(1); m.frustumCulled = false; scene.add(m); meshes.push(m); geo.computeBoundingBox(); bounds.union(geo.boundingBox); return m; }
  function step(dt, x, z, follow){
    waveM.uniforms.uT.value = (waveM.uniforms.uT.value + dt * 0.62) % 4000; U.uT.value = (U.uT.value + dt) % 1000; const c = renderer.getRenderTarget(), auto = renderer.autoClear, cl = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(); drawPass(renderer, waveM, waveRT); renderer.setClearColor(0x000000, 0); renderer.autoClear = true; renderer.setRenderTarget(causRT); renderer.clear(); renderer.render(cs, cc);
    if (follow){ const tx = SL / NS, nx = Math.round(x / tx) * tx, nz = Math.round(z / tx) * tx; let first = false; if (Math.hypot(nx - cen.x, nz - cen.y) > SL * 0.9){ cen.set(nx, nz); first = true; sim.forEach(t => { renderer.setRenderTarget(t); renderer.clear(); }); } acc = Math.min(acc + dt, 0.05); idle = drops.length ? 0 : idle + dt; let moved = first;
      while (acc >= 1 / 60){ acc -= 1 / 60; if (idle > 12) continue; const S = simM.uniforms, n = Math.min(14, drops.length); S.uShift.value.set((nx - cen.x) / SL, (nz - cen.y) / SL); cen.set(nx, nz); S.uO.value.copy(cen); for (let i = 0; i < n; i++){ const d = drops.shift(); S.uD.value[i].set(d[0], d[1], d[2], d[3]); S.uF.value[i] = d[4]; } S.uN.value = n; S.tP.value = sim[si].texture; si ^= 1; drawPass(renderer, simM, sim[si]); moved = true; } if (moved){ U.tSim.value = sim[si].texture; U.uSimO.value.set(cen.x, cen.y, SL); } }
    renderer.setClearColor(cl, ca); renderer.autoClear = auto; renderer.setRenderTarget(c); }
  // the mirror: the park drawn once more from under the water line, at half size
  let rtM = null; const vcam = new THREE.PerspectiveCamera(), plane = new THREE.Plane(), nrm = new V3(0, 1, 0), at = new V3(), camP = new V3(), view = new V3(), rot = new M4(), look = new V3(), tgt = new V3(), clip = new V4(), q = new V4(), pm = new M4(), fr = new THREE.Frustum(); vcam.layers.set(0);
  function mirror(camera, hide){ U.uPlanar.value = 0; if (!tier.reflect) return; camP.setFromMatrixPosition(camera.matrixWorld); pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); fr.setFromProjectionMatrix(pm); if (camP.y < WATER_Y + 0.05 || !fr.intersectsBox(bounds) || bounds.distanceToPoint(camP) > 160) return;
    if (!rtM){ const sz = renderer.getDrawingBufferSize(new V2()); rtM = new THREE.WebGLRenderTarget(Math.max(256, Math.round(sz.x * 0.5)), Math.max(256, Math.round(sz.y * 0.5)), {type: THREE.HalfFloatType}); U.tRefl.value = rtM.texture; }
    at.set(camP.x, WATER_Y, camP.z); view.subVectors(at, camP).reflect(nrm).negate().add(at); rot.extractRotation(camera.matrixWorld); look.set(0, 0, -1).applyMatrix4(rot).add(camP); tgt.subVectors(at, look).reflect(nrm).negate().add(at); vcam.position.copy(view); vcam.up.set(0, 1, 0).applyMatrix4(rot).reflect(nrm); vcam.lookAt(tgt); vcam.near = camera.near; vcam.far = camera.far; vcam.updateMatrixWorld(); vcam.projectionMatrix.copy(camera.projectionMatrix); vcam.matrixWorldInverse.copy(vcam.matrixWorld).invert();
    U.uReflM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse); plane.setFromNormalAndCoplanarPoint(nrm, at).applyMatrix4(vcam.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const P = vcam.projectionMatrix.elements; q.x = (Math.sign(clip.x) + P[8]) / P[0]; q.y = (Math.sign(clip.y) + P[9]) / P[5]; q.z = -1; q.w = (1 + P[10]) / P[14]; clip.multiplyScalar(2 / clip.dot(q)); P[2] = clip.x; P[6] = clip.y; P[10] = clip.z + 1 - 0.003; P[14] = clip.w;
    const was = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; }); const cur = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rtM); renderer.clear(); renderer.render(scene, vcam); renderer.setRenderTarget(cur); renderer.shadowMap.autoUpdate = auto; hide.forEach((o, i) => { o.visible = was[i]; }); U.uPlanar.value = 1; }
  return {meshes, uniforms: U, waves: waveM.uniforms, add, step, mirror, bounds, tex: {wave: waveRT.texture, caustic: causRT.texture}, lamps, deep,
    shape(r0, r1, el){ shape.uR0.value.set(...r0); shape.uR1.value.set(...r1); shape.uEl.value.set(...el); },
    rect(x0, z0, x1, z1, depth){ const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, 1); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, WATER_Y, (z0 + z1) / 2); return add(g, depth); },
    /** something touched the water: where, how wide, how hard (down is negative), how much foam */
    poke(x, z, r = 0.25, k = -0.02, foam = 0){ if (drops.length < 90) drops.push([x, z, r, k, foam]); },
    setLight(P){ U.uSunCol.value.setRGB(P.sunCol[0], P.sunCol[1], P.sunCol[2]).multiplyScalar(2.6); U.uDay.value = P.day; U.uNight.value = P.night; },
    /** hand the water what is behind it, just before it is drawn */
    behind(rt_, camera, sun){ U.uCam.value.setFromMatrixPosition(camera.matrixWorld); if (rt_){ U.tScene.value = rt_.texture; U.tDepth.value = rt_.depthTexture; U.uRes.value.set(rt_.width, rt_.height); U.uVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); U.uInvVP.value.copy(U.uVP.value).invert(); if (sun && sun.shadow.map){ U.tShadow.value = sun.shadow.map.texture; U.uShadowM.value.copy(sun.shadow.matrix); U.uShadowOn.value = 1; } } },
    /** the machine is slow: give up the see-through water and draw the light version */
    plain(){ U.uPlanar.value = 0; meshes.forEach(m => { m.material.defines = {}; m.material.transparent = true; m.material.toneMapped = true; m.material.needsUpdate = true; }); },
    resize(){ if (rtM){ rtM.dispose(); rtM = null; U.tRefl.value = null; U.uPlanar.value = 0; } }};
}
