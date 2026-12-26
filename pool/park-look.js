// The look of the park: a sky with real scattering and real clouds, sunlight with soft-edged shadows near and far, air you can see through, and the finishing passes that make it feel filmed.
import * as THREE from 'three';
import {PASS} from './park-gfx.js?v=5';

const V2 = THREE.Vector2, V3 = THREE.Vector3, M4 = THREE.Matrix4, C3 = THREE.Color, cl = (x, a, b) => x < a ? a : x > b ? b : x, sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const FS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const quad = (() => { let q = null; return () => { if (!q){ const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), s = new THREE.Scene(); m.frustumCulled = false; s.add(m); q = {m, s, c: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)}; } return q; }; })();
export function drawPass(renderer, material, target){ const q = quad(); q.m.material = material; renderer.setRenderTarget(target); renderer.render(q.s, q.c); }
export const fsMat = (frag, uniforms, o = {}) => new THREE.ShaderMaterial(Object.assign({vertexShader: FS, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false}, o));
const HF = {type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter};

// ---------------- the sky ----------------
// Sunlight scatters off air and haze on its way down. That is worked out once for every direction into a small picture of the sky (skyRT), a few times a minute as the sun moves.
// Everything that needs the sky reads that picture: the dome, the clouds, the haze over the park, the water, and the light on everybody's shoulders.
export const SKY_GLSL = `
  uniform sampler2D tSky; uniform vec3 uSunDir; uniform sampler2D tCloudA; uniform sampler2D tCloudB; uniform float uCloudMix;
  vec2 skyUv(vec3 d){ float e = clamp(d.y, -1.0, 1.0), v = 0.5 + 0.5 * sign(e) * sqrt(abs(e)); return vec2(atan(d.z, d.x) / 6.28318530718 + 0.5, v); }
  vec3 skyAt(vec3 d){ return texture2D(tSky, skyUv(d)).rgb; }
  vec2 cloudUv(vec3 d){ vec2 p = d.xz / (1.0 + max(d.y, 0.0)); return p * 0.5 + 0.5; }
  vec4 cloudAt(vec3 d){ vec2 u = cloudUv(d); return mix(texture2D(tCloudA, u), texture2D(tCloudB, u), uCloudMix); }
  vec3 skyFull(vec3 d){ vec3 c = skyAt(d); if (d.y > 0.0){ vec4 k = cloudAt(d); c = c * k.a + k.rgb; } return c; }`;
const SCATTER = `
  varying vec2 vUv; uniform vec3 uSun; uniform vec3 uGround;
  const float Re = 6360.0, Ra = 6440.0; const vec3 bR = vec3(5.8e-3, 13.5e-3, 33.1e-3); const float bM = 6.2e-3, bMe = 6.9e-3; const vec3 bO = vec3(0.65e-3, 1.88e-3, 0.085e-3);
  float hit(vec3 o, vec3 d, float R){ float b = dot(o, d), c = dot(o, o) - R * R, h = b * b - c; return h < 0.0 ? -1.0 : -b + sqrt(h); }
  float hitN(vec3 o, vec3 d, float R){ float b = dot(o, d), c = dot(o, o) - R * R, h = b * b - c; return h < 0.0 ? -1.0 : -b - sqrt(h); }
  vec3 dens(float h){ return vec3(exp(-h / 8.0), exp(-h / 1.25), max(0.0, 1.0 - abs(h - 25.0) / 15.0)); }
  vec3 through(vec3 p, vec3 s){ float g = hitN(p, s, Re); vec3 od = vec3(0.0); float L = hit(p, s, Ra), dt = L / 7.0; for (int i = 0; i < 7; i++) od += dens(length(p + s * (float(i) + 0.5) * dt) - Re) * dt; float sh = g > 0.0 ? exp(-(-dot(normalize(p), s)) * 22.0) : 1.0; return exp(-(bR * od.x + vec3(bMe) * od.y + bO * od.z)) * sh; }
  void main(){
    float az = (vUv.x - 0.5) * 6.28318530718, v = vUv.y * 2.0 - 1.0, e = sign(v) * v * v, c = sqrt(max(0.0, 1.0 - e * e)); vec3 d = vec3(cos(az) * c, e, sin(az) * c), o = vec3(0.0, Re + 0.25, 0.0), s = normalize(uSun);
    bool down = e < 0.0; vec3 dv = down ? normalize(vec3(d.x, 0.0015, d.z)) : normalize(vec3(d.x, max(d.y, 0.0015), d.z)); float L = hit(o, dv, Ra); vec3 sum = vec3(0.0), od = vec3(0.0); float mu = dot(dv, s);
    float pR = 0.0596831 * (1.0 + mu * mu), g = 0.76, pM = 0.1193662 * (1.0 - g * g) * (1.0 + mu * mu) / ((2.0 + g * g) * pow(1.0 + g * g - 2.0 * g * mu, 1.5)); float t0 = 0.0;
    for (int i = 0; i < 20; i++){ float a = (float(i) + 1.0) / 20.0, t1 = L * a * a, dt = t1 - t0, t = (t0 + t1) * 0.5; t0 = t1; vec3 p = o + dv * t; vec3 dn = dens(length(p) - Re); od += dn * dt * 0.5; vec3 T = exp(-(bR * od.x + vec3(bMe) * od.y + bO * od.z)), S = through(p, s);
      sum += T * dt * (dn.x * bR * (pR * S + 0.030 * (S * 0.7 + 0.30 * through(o, normalize(vec3(s.x, max(s.y, 0.06), s.z))))) + dn.y * vec3(bM) * (pM * S + 0.018 * S)); od += dn * dt * 0.5; }
    vec3 col = sum * 12.5; col += vec3(0.0028, 0.0048, 0.011) * (0.6 + 0.4 * max(e, 0.0));                     // a night sky is never quite black
    if (down){ float k = smoothstep(0.0, -0.10, e); col = mix(col, uGround, k); } gl_FragColor = vec4(max(col, vec3(0.0)), 1.0); }`;
const CLOUDS = `
  precision highp sampler3D; varying vec2 vUv; uniform sampler3D tNoise; uniform sampler2D tSky; uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uAmbTop; uniform vec3 uAmbLow; uniform float uT; uniform float uCover; uniform float uHigh;
  vec2 skyUv(vec3 d){ float e = clamp(d.y, -1.0, 1.0), v = 0.5 + 0.5 * sign(e) * sqrt(abs(e)); return vec2(atan(d.z, d.x) / 6.28318530718 + 0.5, v); }
  const float H0 = 1150.0, H1 = 2350.0;
  float dens(vec3 p, bool fine){ float h = (p.y - H0) / (H1 - H0); if (h < 0.0 || h > 1.0) return 0.0; vec3 q = p + vec3(uT * 9.0, 0.0, uT * 3.5); float big = texture(tNoise, vec3(q.xz / 15500.0, 0.37)).r, cov = clamp(uCover + (big - 0.5) * 0.62, 0.0, 1.0);
    float b = texture(tNoise, q / vec3(4300.0, 3000.0, 4300.0)).r, shape = smoothstep(0.0, 0.10, h) * smoothstep(1.0, 0.30, h); float d = b * shape - (1.0 - cov * 0.88); if (d <= 0.0) return 0.0; d /= max(cov, 0.1);
    if (fine){ float w = texture(tNoise, q / 620.0 + vec3(0.0, uT * 0.0006, 0.0)).g; d -= (1.0 - d) * mix(w, 1.0 - w, clamp(h * 3.0, 0.0, 1.0)) * 0.34 * (1.0 - smoothstep(0.35, 0.8, d)); } return clamp(d, 0.0, 1.0) * mix(0.55, 1.0, h); }
  float hg(float c, float g){ return (1.0 - g * g) / (12.566 * pow(1.0 + g * g - 2.0 * g * c, 1.5)); }
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){ vec2 q = vUv * 2.0 - 1.0; float r2 = dot(q, q); if (r2 > 1.02){ gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; } vec3 d = normalize(vec3(2.0 * q.x, max(0.0, 1.0 - r2), 2.0 * q.y) / (1.0 + r2)); if (d.y < 0.012){ gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
    float el = max(d.y, 0.035), t0 = H0 / el, t1 = min(H1 / el, t0 + 9000.0), mu = dot(d, uSun); float steps = mix(46.0, 26.0, smoothstep(0.08, 0.6, d.y)), dt = (t1 - t0) / steps, t = t0 + dt * hash(vUv * 917.0); vec3 L = vec3(0.0); float T = 1.0, first = -1.0, ph = mix(hg(mu, 0.62), hg(mu, -0.18), 0.38) * 1.0 + 0.6 * hg(mu, 0.92) * 0.12;
    for (int i = 0; i < 46; i++){ if (float(i) >= steps || T < 0.015) break; vec3 p = d * t; p.y = d.y * t; float s = dens(p, true); if (s > 0.0){ if (first < 0.0) first = t; float od = 0.0, st = 70.0; vec3 lp = p; for (int j = 0; j < 5; j++){ lp += uSun * st; od += dens(lp, j < 2) * st; st *= 1.75; }
          float h = clamp((p.y - H0) / (H1 - H0), 0.0, 1.0), sig = 0.019, beer = exp(-od * sig) * 0.72 + exp(-od * sig * 0.22) * 0.28, pw = 1.0 - exp(-s * 5.0) * 0.55; vec3 S = uSunCol * beer * pw * ph * 15.5 + mix(uAmbLow, uAmbTop, h * 0.8 + 0.2) * 0.62; float tr = exp(-s * sig * dt * 1.15); L += T * (1.0 - tr) * S; T *= tr; } t += dt; }
    // thin high cloud, combed by the wind
    { vec2 u = d.xz / (d.y + 0.10) * 0.55 + vec2(uT * 0.0008, 0.0); float n = texture(tNoise, vec3(u * vec2(0.35, 1.0), 0.2)).r * 0.6 + texture(tNoise, vec3(u * vec2(1.1, 2.7) + 0.3, 0.7)).g * 0.4, k = smoothstep(0.52, 0.95, n + uHigh * 0.3) * uHigh * smoothstep(0.02, 0.25, d.y); vec3 S = uSunCol * (0.30 + 2.2 * hg(mu, 0.7)) + uAmbTop * 0.5; L += T * k * 0.42 * S; T *= 1.0 - k * 0.42; }
    float far = first < 0.0 ? 0.0 : 1.0 - exp(-max(0.0, first - 2500.0) / 15000.0); vec3 haze = texture2D(tSky, skyUv(normalize(vec3(d.x, max(d.y, 0.02), d.z)))).rgb; L = mix(L, haze * (1.0 - T), far); float edge = smoothstep(0.012, 0.06, d.y); L *= edge; T = mix(1.0, T, edge); gl_FragColor = vec4(L, T); }`;
const DOME_V = 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }';
const DOME_F = `varying vec3 vDir; uniform vec3 uDisk; uniform float uEnv; uniform float uNight; uniform float uTime; uniform vec3 uBounce;
  ${SKY_GLSL}
  float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main(){ vec3 d = normalize(vDir), c = skyAt(d); if (uEnv > 0.5 && d.y < 0.0) c = mix(c, uBounce, smoothstep(0.0, -0.08, d.y)); vec4 k = d.y > 0.0 ? cloudAt(d) : vec4(0.0, 0.0, 0.0, 1.0);
    if (uEnv < 0.5){ float mu = dot(d, uSunDir); c += uDisk * (smoothstep(0.999955, 0.99998, mu) * 380.0 + pow(max(mu, 0.0), 3800.0) * 5.0 + pow(max(mu, 0.0), 420.0) * 0.55);
      if (uNight > 0.01 && d.y > 0.0){ vec2 g = vec2(atan(d.z, d.x) * 90.0, d.y * 150.0), id = floor(g); float s = h2(id), b = step(0.988, s) * smoothstep(0.45, 0.0, length(fract(g) - 0.5 - (vec2(h2(id + 3.0), h2(id + 7.0)) - 0.5) * 0.5)); c += vec3(0.8, 0.88, 1.0) * b * uNight * (0.6 + 0.4 * sin(uTime * 3.0 + s * 900.0)) * smoothstep(0.02, 0.3, d.y); } }
    c = c * k.a + k.rgb; gl_FragColor = vec4(uEnv > 0.5 ? min(c, vec3(14.0)) : min(c, vec3(300.0)), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
// sunlight after the air has had its share, the same sums as the shader
function sunThrough(y){ const Re = 6360, Ra = 6440, o = Re + 0.25, bR = [5.8e-3, 13.5e-3, 33.1e-3], bM = 6.9e-3, bO = [0.65e-3, 1.88e-3, 0.085e-3], sy = Math.max(y, -0.02), sx = Math.sqrt(1 - sy * sy), b = o * sy, L = -b + Math.sqrt(b * b - o * o + Ra * Ra), n = 24, od = [0, 0, 0]; for (let i = 0; i < n; i++){ const t = (i + 0.5) / n * L, h = Math.hypot(sx * t, o + sy * t) - Re; od[0] += Math.exp(-h / 8) * L / n; od[1] += Math.exp(-h / 1.25) * L / n; od[2] += Math.max(0, 1 - Math.abs(h - 25) / 15) * L / n; } const k = sm(-0.018, 0.012, y); return bR.map((r, i) => Math.exp(-(r * od[0] + bM * od[1] + bO[i] * od[2])) * k); }
export function createSky(scene, tier, renderer){
  const U = {tSky: {value: null}, uSunDir: {value: new V3(0.3, 0.8, 0.4).normalize()}, tCloudA: {value: null}, tCloudB: {value: null}, uCloudMix: {value: 0}}, time = {value: 0}, cover = {value: 0.50}, high = {value: 0.5}, N = tier.name === 'high' ? 1536 : tier.name === 'medium' ? 768 : 384, TILE = tier.name === 'high' ? 12 : 6;
  const skyRT = new THREE.WebGLRenderTarget(256, 192, HF); skyRT.texture.wrapS = THREE.RepeatWrapping; U.tSky.value = skyRT.texture; const mk = () => new THREE.WebGLRenderTarget(N, N, HF), RT = [mk(), mk(), mk()]; let front = 0, back = 1, work = 2, tile = -1, mix = 1, noise = null;
  { const c = renderer.getRenderTarget(), a = renderer.getClearAlpha(), cc = renderer.getClearColor(new C3()); renderer.setClearColor(0x000000, 1); RT.forEach(t => { renderer.setRenderTarget(t); renderer.clear(); }); renderer.setClearColor(cc, a); renderer.setRenderTarget(c); }
  U.tCloudA.value = RT[0].texture; U.tCloudB.value = RT[1].texture;
  const scat = fsMat(SCATTER, {uSun: U.uSunDir, uGround: {value: new C3(0.2, 0.2, 0.2)}}), CU = {tNoise: {value: null}, tSky: U.tSky, uSun: {value: new V3()}, uSunCol: {value: new C3()}, uAmbTop: {value: new C3()}, uAmbLow: {value: new C3()}, uT: {value: 0}, uCover: cover, uHigh: high}, cloud = fsMat(CLOUDS, CU, {glslVersion: null});
  const D = env => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, depthTest: !env, fog: false, uniforms: Object.assign({uDisk: {value: new C3()}, uEnv: {value: env ? 1 : 0}, uNight: {value: 0}, uTime: time, uBounce: {value: new C3()}}, U), vertexShader: DOME_V, fragmentShader: DOME_F});
  const geo = new THREE.SphereGeometry(900, 48, 32), dome = new THREE.Mesh(geo, D(false)); dome.frustumCulled = false; dome.renderOrder = -100; dome.userData.dyn = true; dome.name = 'sky'; scene.add(dome);
  const envScene = new THREE.Scene(), envDome = new THREE.Mesh(geo, D(true)); envDome.frustumCulled = false; envScene.add(envDome); let pmrem = null, envRT = null, P = null, lastSun = new V3(9, 9, 9);
  const ready = fetch('pool/tex/cloud64.bin.gz').then(r => r.arrayBuffer()).then(async b => { const h = new Uint8Array(b, 0, 2); if (h[0] === 0x1f && h[1] === 0x8b){ if (typeof DecompressionStream !== 'undefined') b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); else { const f = await import('three/addons/libs/fflate.module.js'); b = f.gunzipSync(new Uint8Array(b)).slice().buffer; } } noise = new THREE.Data3DTexture(new Uint8Array(b), 64, 64, 64); noise.format = THREE.RGFormat; noise.type = THREE.UnsignedByteType; noise.wrapS = noise.wrapT = noise.wrapR = THREE.RepeatWrapping; noise.minFilter = noise.magFilter = THREE.LinearFilter; noise.unpackAlignment = 1; noise.needsUpdate = true; CU.tNoise.value = noise; api.dirty = true; }).catch(e => console.warn('no clouds', e));
  // the colors the lights take from the sky
  function palette(){ const e = U.uSunDir.value.y, day = sm(-0.05, 0.22, e), gold = sm(0.42, 0.10, e) * sm(-0.10, 0.03, e), s = sunThrough(e), night = 1 - sm(-0.12, 0.02, e); const skyL = 0.10 + 0.90 * sm(-0.08, 0.45, e), zen = [0.10 * skyL + 0.03 * gold, 0.23 * skyL, 0.52 * skyL], hor = [0.45 * skyL + gold * 0.42, 0.62 * skyL + gold * 0.06, 0.80 * skyL - gold * 0.24]; return {e, day, gold, night, sunCol: s, zen, hor: hor.map(v => Math.max(0.02, v))}; }
  function scatter(){ P = palette(); const g = 0.10 + 0.9 * P.day; scat.uniforms.uGround.value.setRGB(0.30 * g * (0.6 + P.sunCol[0] * 0.4), 0.33 * g * (0.6 + P.sunCol[1] * 0.4), 0.30 * g * (0.6 + P.sunCol[2] * 0.4)); const c = renderer.getRenderTarget(); drawPass(renderer, scat, skyRT); renderer.setRenderTarget(c); lastSun.copy(U.uSunDir.value); }
  function startClouds(){ if (!noise) return; tile = 0; const s = P.sunCol, k = 0.25 + 0.75 * P.day; CU.uSun.value.copy(U.uSunDir.value); if (CU.uSun.value.y < 0.03){ CU.uSun.value.y = 0.03; CU.uSun.value.normalize(); } CU.uSunCol.value.setRGB(s[0] * 2.7, s[1] * 2.65, s[2] * 2.7); CU.uAmbTop.value.setRGB(P.zen[0] * 1.1 + 0.14 * k, P.zen[1] * 0.95 + 0.14 * k, P.zen[2] * 0.72 + 0.14 * k); CU.uAmbLow.value.setRGB(P.hor[0] * 0.38 + 0.05 * k, P.hor[1] * 0.37 + 0.055 * k, P.hor[2] * 0.38 + 0.06 * k); CU.uT.value = time.value; }
  function cloudTile(all){ if (tile < 0 || !noise) return; const c = renderer.getRenderTarget(), t = RT[work], s = Math.ceil(N / TILE); t.scissorTest = true; const auto = renderer.autoClear; renderer.autoClear = false; do { t.scissor.set((tile % TILE) * s, Math.floor(tile / TILE) * s, s, s); drawPass(renderer, cloud, t); tile++; } while (all && tile < TILE * TILE); renderer.autoClear = auto; t.scissorTest = false; renderer.setRenderTarget(c);
    if (tile >= TILE * TILE){ tile = -1; const old = front; front = back; back = work; work = old; U.tCloudA.value = RT[front].texture; U.tCloudB.value = RT[back].texture; mix = all ? 1 : 0; U.uCloudMix.value = mix; } }
  const api = {dome, sunDir: U.uSunDir.value, uniforms: {sun: U.uSunDir, time, cover}, shared: U, palette, ready, dirty: true, get P(){ return P || (P = palette()); },
    follow(camera){ dome.position.copy(camera.position); },
    /** each frame: redo the sky if the sun has moved, and paint one tile of the next set of clouds */
    update(dt, now){ time.value += dt; if (lastSun.distanceTo(U.uSunDir.value) > 0.004 || api.dirty) scatter(); const m = dome.material.uniforms; m.uDisk.value.setRGB(P.sunCol[0], P.sunCol[1], P.sunCol[2]); m.uNight.value = P.night; if (mix < 1){ mix = Math.min(1, mix + dt / 1.6); U.uCloudMix.value = mix; } if (api.dirty && noise){ api.dirty = false; startClouds(); cloudTile(true); front = back; U.tCloudA.value = RT[back].texture; } else if (tile < 0 && mix >= 1) startClouds(); else cloudTile(!!now); },
    /** light the park from the sky, with the sunlit ground bouncing its color back up */
    envFromSky(r, ground){ if (!P) scatter(); if (!pmrem) pmrem = new THREE.PMREMGenerator(r); const b = envDome.material.uniforms.uBounce.value, g = ground || [0.46, 0.45, 0.40], sunUp = Math.max(0, P.e) * 2.7; b.setRGB(...g.map((v, i) => v * (P.sunCol[i] * sunUp * 0.95 + P.zen[i] * 0.5 + 0.008))); const rt = pmrem.fromScene(envScene, 0, 1, 2000); scene.environment = rt.texture; if (envRT) envRT.dispose(); envRT = rt; return rt.texture; }};
  return api;
}

// ---------------- the sun: one sharp shadow map around you, one wide one for the park ----------------
// The near map covers the ground around whoever matters and is redrawn every frame. The far one covers the whole pool and the trees and is redrawn a few times a second.
// The edge of a shadow gets softer the farther it falls, the way the real sun does it: crisp under a sandal, soft under a maple.
export const SHADOW = {soft: 1, taps: 16};
export function installShadows(tier){
  const N = tier.name === 'high' ? 16 : tier.name === 'medium' ? 9 : 5, PCSS = tier.name === 'high';
  THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(/#endif\s*$/, `
    #if NUM_DIR_LIGHT_SHADOWS > 1
      float ignPark(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
      vec2 vogel(int i, float n, float a){ float r = sqrt((float(i) + 0.5) / n), t = float(i) * 2.39996323 + a; return vec2(cos(t), sin(t)) * r; }
      float sunMap(sampler2D m, vec2 size, vec3 c, float bias, float pen, float maxR, float minR, float a, bool search){
        float R = minR; ${PCSS ? `if (search){ float z = 0.0, n = 0.0; for (int i = 0; i < 12; i++){ float d = unpackRGBAToDepth(texture2D(m, c.xy + vogel(i, 12.0, a) * maxR * (i < 5 ? 0.35 : 1.0))); if (d < c.z - bias * 1.5){ z += d; n += 1.0; } } R = n < 0.5 ? minR * 1.6 : clamp((c.z - z / n) * pen, minR, maxR); }` : ''}
        float s = 0.0; for (int i = 0; i < ${N}; i++) s += step(c.z - bias * (1.0 + R / minR * 0.35), unpackRGBAToDepth(texture2D(m, c.xy + vogel(i, ${N}.0, a) * R))); return s / ${N}.0; }
      float sunShadow(){ float a = ignPark(gl_FragCoord.xy) * 6.2831853; vec3 c = vDirectionalShadowCoord[ 0 ].xyz / vDirectionalShadowCoord[ 0 ].w; vec2 e = abs(c.xy - 0.5); float k = smoothstep(0.44, 0.495, max(e.x, e.y)), s = 1.0;
        DirectionalLightShadow A = directionalLightShadows[ 0 ], B = directionalLightShadows[ 1 ];
        if (k < 1.0 && c.z < 1.0) s = sunMap(directionalShadowMap[ 0 ], A.shadowMapSize, c, -A.shadowBias, A.shadowRadius, 22.0 / A.shadowMapSize.x, 1.25 / A.shadowMapSize.x, a, true);
        if (k > 0.0){ vec3 f = vDirectionalShadowCoord[ 1 ].xyz / vDirectionalShadowCoord[ 1 ].w; float q = 1.0; if (f.x > 0.0 && f.x < 1.0 && f.y > 0.0 && f.y < 1.0 && f.z < 1.0) q = sunMap(directionalShadowMap[ 1 ], B.shadowMapSize, f, -B.shadowBias, 0.0, 0.0, 1.5 / B.shadowMapSize.x, a, false); s = mix(s, q, k); } return s; }
    #endif
  #endif`);
  // one sun, two maps: the second light only carries the wide shadow map and shines nothing
  THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(/#if \( NUM_DIR_LIGHTS > 0 \) && defined\( RE_Direct \)[\s\S]*?#pragma unroll_loop_end\s*#endif/, `
    #if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
      DirectionalLight directionalLight = directionalLights[ 0 ]; getDirectionalLightInfo( directionalLight, directLight );
      #if defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 1 )
        directLight.color *= ( directLight.visible && receiveShadow ) ? sunShadow() : 1.0;
      #elif defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 )
        DirectionalLightShadow dls = directionalLightShadows[ 0 ]; directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ 0 ], dls.shadowMapSize, dls.shadowBias, dls.shadowRadius, vDirectionalShadowCoord[ 0 ] ) : 1.0;
      #endif
      RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
    #endif`);
}
export function createSunRig(sun, scene, tier){
  const far = new THREE.DirectionalLight('#000000', 1); far.castShadow = true; scene.add(sun, sun.target, far, far.target); /* the sun must be the first of the two: the shader lights with number 0 */ const nearN = tier.name === 'high' ? 4096 : tier.name === 'medium' ? 2048 : 1024, farN = tier.name === 'high' ? 3072 : tier.name === 'medium' ? 2048 : 1024;
  sun.shadow.mapSize.set(nearN, nearN); far.shadow.mapSize.set(farN, farN); far.shadow.autoUpdate = false; far.shadow.needsUpdate = true;
  const dir = new V3(0.3, 0.8, 0.4).normalize(), right = new V3(), up = new V3(), UP = new V3(0, 1, 0), f = new V3(), c = new V3(); let hN = -1, hF = -1, n = 0; const lastD = new V3(9, 9, 9), lastF = new V3(9e9, 0, 0);
  function put(L, x, z, h, len){ const cam = L.shadow.camera, N = L.shadow.mapSize.x; cam.left = -h; cam.right = h; cam.top = h; cam.bottom = -h; cam.near = 1; cam.far = len * 2; cam.updateProjectionMatrix(); const tx = 2 * h / N; L.shadow.normalBias = Math.max(0.006, tx * 1.1); L.shadow.bias = -Math.max(0.00006, tx * 1.2 / (len * 2)); L.shadow.radius = (len * 2) * 0.0105 / (2 * h);      // how wide the soft edge gets for each unit of depth between the thing and its shadow
    right.crossVectors(UP, dir).normalize(); up.crossVectors(dir, right).normalize(); f.set(x, 0, z); const fx = f.dot(right), fy = f.dot(up); c.copy(f).addScaledVector(right, Math.round(fx / tx) * tx - fx).addScaledVector(up, Math.round(fy / tx) * tx - fy); L.target.position.copy(c); L.position.copy(c).addScaledVector(dir, len); L.target.updateMatrixWorld(); L.updateMatrixWorld(); }
  sun.shadow.autoUpdate = false; PASS.near = sun.shadow.camera; let tN = 0, tF = 0; const api = {dir, far, farDue: false,
  /** the close map every other frame or so, the wide one only when the ground under it or the sun has moved: never both in one frame */
  focus(x, z, h, force){ const len = h > 60 ? 380 : 90, now = performance.now(), jump = force || Math.abs(h - hN) > 0.5; n++; const near = jump || now - tN > 21; if (near){ put(sun, x, z, h, len); hN = h; tN = now; sun.shadow.needsUpdate = true; } api.farDue = false; if (near && !jump) return; const hf = Math.max(105, h * 3.2), cx = h > 60 ? x : Math.round(x / 24) * 24, cz = h > 60 ? z : Math.round(z / 24) * 24; f.set(cx, hf, cz); if (force || lastF.distanceTo(f) > 1 || lastD.distanceTo(dir) > 0.006 || now - tF > 2500){ tF = now; lastF.copy(f); lastD.copy(dir); put(far, cx, cz, hf, 380); far.shadow.needsUpdate = api.farDue = true; } }}; return api;
}

// ---------------- the finishing passes ----------------
const AIR = `
  varying vec2 vUv; uniform sampler2D tDepth; uniform sampler2D tAO; uniform mat4 uInvVP; uniform vec3 uCam; uniform float uAOk; uniform float uDensity; uniform vec3 uSunCol; uniform vec2 uAOPx; uniform vec4 uNF;
  ${SKY_GLSL}
  float lin(float z){ return uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)); }
  void main(){ float z = texture2D(tDepth, vUv).x; if (z >= 1.0){ gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; } vec4 w = uInvVP * vec4(vec3(vUv, z) * 2.0 - 1.0, 1.0); vec3 p = w.xyz / w.w, v = p - uCam; float L = length(v); vec3 d = v / L;
    // haze: thick near the ground, thin overhead, and it takes its color from the sky behind it
    float hy = 0.0085, fy = abs(d.y) < 1e-4 ? 1.0 : (1.0 - exp(-hy * L * d.y)) / (hy * L * d.y), od = uDensity * L * exp(-hy * max(0.0, uCam.y)) * clamp(fy, 0.0, 6.0); od += pow(max(0.0, L - 260.0) / 1050.0, 2.0) * exp(-hy * 0.35 * max(0.0, uCam.y)); float T = exp(-od); vec3 sky = skyAt(normalize(vec3(d.x, max(d.y, 0.02) + 0.02, d.z))); float mu = max(dot(d, uSunDir), 0.0); vec3 air = sky * 0.92 + uSunCol * (pow(mu, 6.0) * 0.10 + pow(mu, 40.0) * 0.18);
    float ao = 1.0; if (uAOk > 0.0){ float zc = lin(z), s = 0.0, n = 0.0; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++){ vec2 u = vUv + vec2(float(x), float(y)) * uAOPx; vec2 a = texture2D(tAO, u).rg; float k = exp(-abs(a.g * uNF.z - zc) / (0.05 + zc * 0.015)) * (x == 2 || x == -2 || y == 2 || y == -2 ? 0.5 : 1.0) + 2e-3; s += a.r * k; n += k; } ao = mix(1.0, s / n, uAOk * exp(-L * 0.012) * mix(0.42, 1.0, smoothstep(0.8, 4.5, L))); }   // right up close it is mostly noise in the hair
    gl_FragColor = vec4(air * (1.0 - T), T * ao); }`;
// ground-truth style ambient occlusion: for a few slices around each point, how high is the horizon on either side
const AO = `
  varying vec2 vUv; uniform sampler2D tDepth; uniform vec2 uPx; uniform vec4 uNF; uniform mat4 uInvP; uniform float uScale; uniform float uRad; uniform float uSeed;
  float lin(float z){ return uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)); }
  vec3 vpos(vec2 u){ float z = texture2D(tDepth, u).x; vec4 p = uInvP * vec4(vec3(u, z) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
  void main(){ float z0 = texture2D(tDepth, vUv).x; if (z0 >= 1.0){ gl_FragColor = vec4(1.0, 1.0, 0.0, 1.0); return; } vec3 P = vpos(vUv); vec3 px = vpos(vUv + vec2(uPx.x, 0.0)) - P, mx = P - vpos(vUv - vec2(uPx.x, 0.0)), py = vpos(vUv + vec2(0.0, uPx.y)) - P, my = P - vpos(vUv - vec2(0.0, uPx.y)); vec3 dx = abs(px.z) < abs(mx.z) ? px : mx, dy = abs(py.z) < abs(my.z) ? py : my; vec3 N = normalize(cross(dx, dy)), V = normalize(-P);
    float n1 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), n2 = fract(n1 * 7.13 + 0.37), r = clamp(uRad * uScale / -P.z, 3.0, 90.0), vis = 0.0; P += N * (0.004 - P.z * 0.0012);
    for (int s = 0; s < SLICES; s++){ float a = (float(s) + n1) * 3.14159265 / float(SLICES); vec2 d = vec2(cos(a), sin(a)); vec3 sd = vec3(d, 0.0), od = sd - dot(sd, V) * V, ax = normalize(cross(od, V)), pn = N - ax * dot(N, ax); float pl = length(pn), sg = sign(dot(od, pn)), cn = clamp(dot(pn, V) / max(pl, 1e-4), -1.0, 1.0), n = sg * acos(cn); float h1 = -1.0, h2 = -1.0;
      for (int i = 0; i < STEPS; i++){ float t = (float(i) + n2 + 0.15) / float(STEPS); vec2 o = d * t * t * r * uPx + d * uPx; vec3 a1 = vpos(vUv + o) - P, a2 = vpos(vUv - o) - P; float l1 = length(a1), l2 = length(a2); h1 = max(h1, mix(-1.0, dot(a1 / l1, V), clamp(1.5 - l1 / uRad, 0.0, 1.0))); h2 = max(h2, mix(-1.0, dot(a2 / l2, V), clamp(1.5 - l2 / uRad, 0.0, 1.0))); }
      float t1 = n + max(-acos(clamp(h2, -1.0, 1.0)) - n, -1.5707963), t2 = n + min(acos(clamp(h1, -1.0, 1.0)) - n, 1.5707963); vis += pl * 0.25 * ((cn + 2.0 * t1 * sin(n) - cos(2.0 * t1 - n)) + (cn + 2.0 * t2 * sin(n) - cos(2.0 * t2 - n))); }
    vis = clamp(vis / float(SLICES), 0.0, 1.0); gl_FragColor = vec4(pow(vis, 1.25), -vpos(vUv).z / uNF.z, 0.0, 1.0); }`;
const DOWN = `varying vec2 vUv; uniform sampler2D tC; uniform vec2 uPx; uniform float uFirst; vec3 s(vec2 o){ vec3 c = max(texture2D(tC, vUv + o * uPx).rgb, vec3(0.0)); if (uFirst > 0.5){ c = min(c, vec3(60.0)); } return c; } float w(vec3 c){ return uFirst > 0.5 ? 1.0 / (1.0 + max(c.r, max(c.g, c.b))) : 1.0; }
  void main(){ vec3 a = s(vec2(-1.0)), b = s(vec2(1.0, -1.0)), c = s(vec2(-1.0, 1.0)), d = s(vec2(1.0)), e = s(vec2(0.0)); float wa = w(a), wb = w(b), wc = w(c), wd = w(d), we = w(e) * 4.0; gl_FragColor = vec4((a * wa + b * wb + c * wc + d * wd + e * we) / (wa + wb + wc + wd + we), 1.0); }`;
const UPS = `varying vec2 vUv; uniform sampler2D tC; uniform sampler2D tB; uniform vec2 uPx; uniform float uK; void main(){ vec3 c = vec3(0.0); c += texture2D(tC, vUv + vec2(-1.0, -1.0) * uPx).rgb + texture2D(tC, vUv + vec2(1.0, -1.0) * uPx).rgb + texture2D(tC, vUv + vec2(-1.0, 1.0) * uPx).rgb + texture2D(tC, vUv + vec2(1.0, 1.0) * uPx).rgb; c += 2.0 * (texture2D(tC, vUv + vec2(-1.0, 0.0) * uPx).rgb + texture2D(tC, vUv + vec2(1.0, 0.0) * uPx).rgb + texture2D(tC, vUv + vec2(0.0, -1.0) * uPx).rgb + texture2D(tC, vUv + vec2(0.0, 1.0) * uPx).rgb); c += 4.0 * texture2D(tC, vUv).rgb; gl_FragColor = vec4(mix(texture2D(tB, vUv).rgb, c / 16.0, uK), 1.0); }`;
const EXPO = `varying vec2 vUv; uniform sampler2D tC; uniform sampler2D tPrev; uniform float uK; uniform float uKey; uniform vec2 uLim; void main(){ float s = 0.0, n = 0.0; for (int y = 0; y < 6; y++) for (int x = 0; x < 6; x++){ vec2 u = (vec2(float(x), float(y)) + 0.5) / 6.0; float w = 1.0 - 0.75 * length(u - vec2(0.5, 0.42)); vec3 c = texture2D(tC, u).rgb; s += w * log(max(1e-3, min(dot(c, vec3(0.2126, 0.7152, 0.0722)), 8.0))); n += w; } float want = clamp(uKey / exp(s / n), uLim.x, uLim.y), was = texture2D(tPrev, vec2(0.5)).r; gl_FragColor = vec4(was <= 0.0 ? want : mix(was, want, uK), 0.0, 0.0, 1.0); }`;
const SHAFT = `varying vec2 vUv; uniform sampler2D tDepth; uniform vec3 uSunS; uniform float uAsp; void main(){ vec2 d = (uSunS.xy - vUv); float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), s = 0.0, w = 1.0, tw = 0.0; for (int i = 0; i < 20; i++){ float t = (float(i) + n) / 20.0; vec2 u = vUv + d * t * 0.92; float o = 0.0; if (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0){ vec2 q = (u - uSunS.xy) * vec2(uAsp, 1.0); o = step(0.99999, texture2D(tDepth, u).x) * exp(-dot(q, q) * 9.0); } s += o * w; tw += w; w *= 0.965; } gl_FragColor = vec4(s / tw * uSunS.z); }`;
const FINAL = `
  varying vec2 vUv; uniform sampler2D tC; uniform sampler2D tBloom; uniform sampler2D tExpo; uniform sampler2D tShaft; uniform sampler2D tDepth; uniform vec2 uPx; uniform float uBloom; uniform vec3 uSunCol; uniform vec3 uSunS; uniform float uAsp; uniform float uT; uniform float uGrain; uniform float uVig; uniform float uCA; uniform vec3 uLift; uniform vec3 uGain; uniform float uSat; uniform float uCon; uniform float uExp; uniform float uFade; uniform vec3 uFocus; uniform vec4 uNF; uniform float uBars; uniform float uSharp; uniform float uPop;
  float lin(float z){ return uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)); }
  // the film curve: highlights roll off, shadows keep a little weight, colors hold their hue
  vec3 curve(vec3 c){ const mat3 A = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051, 0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104), B = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
    c = A * max(c, vec3(0.0)); c = clamp((log2(max(c, vec3(1e-6))) + 12.47393) / 16.5, 0.0, 1.0); vec3 x2 = c * c, x4 = x2 * x2; c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + 0.4298 * x2 + 0.1191 * c - 0.00232;
    float L = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = pow(max(c, vec3(0.0)), vec3(uCon)); c = mix(vec3(L), c, uSat); c = B * c; c = max(c, vec3(0.0)); c *= 1.0 + uPop * c; c = mix(c, 1.0 - exp(-(c - 0.8) / 0.2) * 0.2, step(0.8, c)); return pow(clamp(c, 0.0, 1.0), vec3(2.2)); }
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec3 tex(vec2 u){ return max(texture2D(tC, u).rgb, vec3(0.0)); }
  void main(){ vec2 u = vUv, q = u - 0.5; float r2 = dot(q, q); vec3 c = tex(u);
    if (uCA > 0.0){ vec2 o = q * r2 * uCA; c.r = tex(u - o).r; c.b = tex(u + o).b; }
    if (uSharp > 0.0){ vec3 a = tex(u + vec2(uPx.x, 0.0)), b = tex(u - vec2(uPx.x, 0.0)), d = tex(u + vec2(0.0, uPx.y)), e = tex(u - vec2(0.0, uPx.y)), mn = min(c, min(min(a, b), min(d, e))), mx = max(c, max(max(a, b), max(d, e))), k = sqrt(clamp(min(mn, 1.0 - min(mx, vec3(0.99))) / max(mx, vec3(1e-3)), 0.0, 1.0)) * -0.14 * uSharp; c = max((c + (a + b + d + e) * k) / (1.0 + 4.0 * k), vec3(0.0)); }
    if (uFocus.z > 0.0){ float z = lin(texture2D(tDepth, u).x), k = clamp(abs(z - uFocus.x) / (uFocus.y + z * 0.15) - 0.25, 0.0, 1.0) * uFocus.z; if (k > 0.01){ vec3 s = c; float n = 1.0, a0 = hash(gl_FragCoord.xy) * 6.28; for (int i = 0; i < 28; i++){ float r = sqrt((float(i) + 0.5) / 28.0), a = float(i) * 2.399963 + a0; vec2 o = vec2(cos(a), sin(a)) * r * k * 11.0 * uPx * (uPx.y > 0.0 ? 0.00092 / uPx.y : 1.0); float zs = lin(texture2D(tDepth, u + o).x), w = zs < z - 0.4 ? clamp(abs(zs - uFocus.x) / (uFocus.y + zs * 0.15), 0.0, 1.0) : 1.0; vec3 x = min(tex(u + o), vec3(24.0)); s += x * w; n += w; } c = s / n; } }
    vec3 bl = texture2D(tBloom, u).rgb; c = mix(c, bl, uBloom); c += uSunCol * texture2D(tShaft, u).r * 0.62;
    if (uSunS.z > 0.001){ vec2 d = (u - uSunS.xy) * vec2(uAsp, 1.0); float vis = uSunS.z * texture2D(tShaft, clamp(uSunS.xy, 0.01, 0.99)).r; c += uSunCol * vis * (exp(-abs(d.y) * 42.0) * exp(-abs(d.x) * 1.7) * 0.42 * vec3(0.75, 0.9, 1.15)); vec2 g = (0.5 - uSunS.xy) * vec2(uAsp, 1.0); for (int i = 0; i < 4; i++){ float t = 0.7 + float(i) * 0.48; vec2 p = (u - uSunS.xy) * vec2(uAsp, 1.0) - g * t; float R = 0.022 + 0.028 * float(i == 2 ? 2 : i), ring = smoothstep(R, R * 0.72, length(p)); c += uSunCol * vis * ring * 0.030 * (i == 0 ? vec3(1.0, 0.7, 0.4) : i == 1 ? vec3(0.4, 0.9, 0.7) : i == 2 ? vec3(0.5, 0.6, 1.0) : vec3(1.0, 0.5, 0.6)); } }
    c *= uExp * texture2D(tExpo, vec2(0.5)).r; c *= mix(1.0, 1.0 - smoothstep(0.12, 0.78, r2 * 1.55), uVig); c = curve(c * uGain + uLift);
    c = pow(c, vec3(1.0 / 2.2)); float L = dot(c, vec3(0.299, 0.587, 0.114)); c += (hash(gl_FragCoord.xy + fract(uT) * 917.0) - 0.5) * uGrain * (0.4 + 0.9 * (1.0 - abs(L * 2.0 - 1.0))); c = mix(vec3(0.0), c, uFade); if (abs(u.y - 0.5) > 0.5 - uBars) c = vec3(0.0); gl_FragColor = vec4(c, 1.0); }`;
export function createPost(renderer, tier, sky){
  if (!tier.post) return null; const size = new V2(); let W = 0, H = 0, sceneRT = null, aoRT = null, shRT = null, mips = [], ups = [], ex = [], ei = 0, first = true; const px = t => new V2(1 / t.width, 1 / t.height), NF = new THREE.Vector4(0.1, 2000, 200, 0), DB = new V2();
  const airM = fsMat(AIR, Object.assign({tDepth: {value: null}, tAO: {value: null}, uInvVP: {value: new M4()}, uCam: {value: new V3()}, uAOk: {value: tier.ao ? 0.95 : 0}, uDensity: {value: 0.00032}, uSunCol: {value: new C3()}, uAOPx: {value: new V2()}, uNF: {value: NF}}, sky.shared), {transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor});
  const aoM = fsMat(AO, {tDepth: {value: null}, uPx: {value: new V2()}, uNF: {value: NF}, uInvP: {value: new M4()}, uScale: {value: 1}, uRad: {value: 0.75}, uSeed: {value: 0}}, {defines: {SLICES: 3, STEPS: 5}});
  const downM = fsMat(DOWN, {tC: {value: null}, uPx: {value: new V2()}, uFirst: {value: 0}}), upM = fsMat(UPS, {tC: {value: null}, tB: {value: null}, uPx: {value: new V2()}, uK: {value: 0.72}}), exM = fsMat(EXPO, {tC: {value: null}, tPrev: {value: null}, uK: {value: 0.05}, uKey: {value: 0.54}, uLim: {value: new V2(0.55, 3.2)}}), shM = fsMat(SHAFT, {tDepth: {value: null}, uSunS: {value: new V3()}, uAsp: {value: 1}});
  const finU = {tC: {value: null}, tBloom: {value: null}, tExpo: {value: null}, tShaft: {value: null}, tDepth: {value: null}, uPx: {value: new V2()}, uBloom: {value: 0.055}, uSunCol: {value: new C3()}, uSunS: {value: new V3()}, uAsp: {value: 1}, uT: {value: 0}, uGrain: {value: 0.014}, uVig: {value: 0.42}, uCA: {value: 0.0022}, uLift: {value: new V3()}, uGain: {value: new V3(1, 1, 1)}, uSat: {value: 1.32}, uCon: {value: 1.38}, uExp: {value: 1}, uFade: {value: 1}, uFocus: {value: new V3(5, 4, 0)}, uNF: {value: NF}, uBars: {value: 0}, uSharp: {value: 0.8}, uPop: {value: 0.22}}, finM = fsMat(FINAL, finU);
  const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true; const v = new V3(), vp = new M4();
  function build(){ renderer.getDrawingBufferSize(size); W = size.x; H = size.y; [sceneRT, aoRT, shRT, ...mips, ...ups, ...ex].forEach(t => t && t.dispose()); sceneRT = new THREE.WebGLRenderTarget(W, H, {type: THREE.HalfFloatType, samples: tier.msaa, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter}); sceneRT.depthTexture = new THREE.DepthTexture(W, H); sceneRT.depthTexture.type = THREE.UnsignedIntType;
    aoRT = tier.ao ? new THREE.WebGLRenderTarget(Math.max(2, W >> 1), Math.max(2, H >> 1), Object.assign({}, HF, {minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter})) : null; shRT = new THREE.WebGLRenderTarget(Math.max(2, W >> 2), Math.max(2, H >> 2), HF); mips = []; ups = []; let w = W, h = H; for (let i = 0; i < 6; i++){ w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); mips.push(new THREE.WebGLRenderTarget(w, h, HF)); if (i < 5) ups.push(new THREE.WebGLRenderTarget(w, h, HF)); if (Math.min(w, h) < 12) break; }
    ex = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, Object.assign({}, HF, {minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter}))); first = true; }
  build();
  const api = {fin: finU, air: airM.uniforms, ao: aoM.uniforms, expo: exM.uniforms, get target(){ return sceneRT; }, resize(){ build(); }, cinematic: 0,
    /** opaque(): draws the solid world; after(): the water and everything you can see through */
    render(scene, camera, dt, opaque, after){ const cur = renderer.getRenderTarget(), auto = renderer.autoClear, P = sky.P; if (sceneRT.width !== renderer.getDrawingBufferSize(DB).x) build(); NF.set(camera.near, camera.far, 200, 0); vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      renderer.setRenderTarget(sceneRT); renderer.clear(); opaque(); const depth = sceneRT.depthTexture; renderer.setRenderTarget(null);      // leaving the target is what resolves its color and depth
      if (aoRT && api.aoOn !== false){ aoM.uniforms.tDepth.value = depth; aoM.uniforms.uPx.value.copy(px(aoRT)); aoM.uniforms.uInvP.value.copy(camera.projectionMatrixInverse); aoM.uniforms.uScale.value = camera.projectionMatrix.elements[5] * aoRT.height * 0.5; drawPass(renderer, aoM, aoRT); }
      const A = airM.uniforms; A.tDepth.value = depth; A.tAO.value = aoRT ? aoRT.texture : black; if (aoRT) A.uAOPx.value.copy(px(aoRT)); A.uAOk.value = aoRT && api.aoOn !== false ? 0.95 : 0; A.uInvVP.value.copy(vp).invert(); A.uCam.value.setFromMatrixPosition(camera.matrixWorld); const sk = Math.max(0, P.e) * 0.6 + 0.4; A.uSunCol.value.setRGB(P.sunCol[0] * sk, P.sunCol[1] * sk, P.sunCol[2] * sk);
      renderer.autoClear = false; drawPass(renderer, airM, sceneRT); if (after){ renderer.setRenderTarget(sceneRT); after(sceneRT); } renderer.setRenderTarget(null);
      // where the sun is on the screen, and whether anything is in front of it
      v.copy(sky.sunDir).multiplyScalar(500).add(A.uCam.value).project(camera); const on = v.z < 1 && P.e > -0.01 ? sm(1.5, 0.9, Math.max(Math.abs(v.x), Math.abs(v.y))) : 0; finU.uSunS.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5, on * (0.5 + 0.7 * P.gold)); shM.uniforms.uSunS.value.copy(finU.uSunS.value); shM.uniforms.uAsp.value = finU.uAsp.value = W / H; shM.uniforms.tDepth.value = depth; if (on > 0.001) drawPass(renderer, shM, shRT); finU.tShaft.value = on > 0.001 ? shRT.texture : black;
      let src = sceneRT.texture, sp = px(sceneRT); mips.forEach((m, i) => { downM.uniforms.tC.value = src; downM.uniforms.uPx.value.copy(sp); downM.uniforms.uFirst.value = i ? 0 : 1; drawPass(renderer, downM, m); src = m.texture; sp = px(m); });
      const e0 = ex[ei], e1 = ex[ei ^= 1]; exM.uniforms.tC.value = mips[Math.min(4, mips.length - 1)].texture; exM.uniforms.tPrev.value = first ? black : e0.texture; exM.uniforms.uK.value = Math.min(1, dt * 1.4); drawPass(renderer, exM, e1); first = false; finU.tExpo.value = e1.texture;
      let up = mips[mips.length - 1]; for (let i = Math.min(ups.length, mips.length - 1) - 1; i >= 0; i--){ upM.uniforms.tC.value = up.texture; upM.uniforms.tB.value = mips[i].texture; upM.uniforms.uPx.value.copy(px(up)); drawPass(renderer, upM, ups[i]); up = ups[i]; } finU.tBloom.value = up.texture;
      finU.tC.value = sceneRT.texture; finU.tDepth.value = depth; finU.uPx.value.copy(px(sceneRT)); finU.uSunCol.value.copy(A.uSunCol.value); finU.uT.value = (finU.uT.value + dt) % 100; drawPass(renderer, finM, cur); renderer.autoClear = auto; }};
  return api;
}
