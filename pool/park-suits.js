// What everybody wears to the pool. A suit is a style, a pattern and two colors, drawn right on the body it's worn by,
// so any combination works on anyone and nothing new has to be downloaded. K: Em, Mel and the kids. F and M: the grown-ups.
import * as THREE from 'three';

export const STYLES = {
  K: [['tee', 'Swim shirt, shorts'], ['long', 'Long sleeves, shorts'], ['shorty', 'Short-leg one-piece'], ['leg', 'Swim shirt, leggings']],
  F: [['one', 'One-piece'], ['tank', 'Tankini, shorts'], ['dress', 'Swim dress'], ['shirt', 'Swim shirt, shorts']],
  M: [['trunks', 'Trunks'], ['shirt', 'Swim shirt, trunks'], ['guard', 'Tank, trunks']]};
export const PATTERNS = ['Solid', 'Stripes', 'Dots', 'Flowers', 'Leaves', 'Waves', 'Checks', 'Stars', 'Tie-dye', 'Color block', 'Gems'];
/** what was saved about everybody's suits, with anything that doesn't belong left out */
export function cleanSuits(v){ const o = {}, hex = c => /^#[0-9a-f]{6}$/i.test(c); for (const [id, kind] of [['em', 'K'], ['mel', 'K'], ['hunt', 'K'], ['yen', 'F']]){ const s = v && typeof v === 'object' ? v[id] : null; if (!s || typeof s !== 'object' || !(STYLES[kind].some(t => t[0] === s.style) || (s.style === 'own' && kind === 'K'))) continue;
  o[id] = {style: s.style, pattern: PATTERNS[s.pattern] ? s.pattern | 0 : 0, a: hex(s.a) ? s.a : '#1c2750', b: hex(s.b) ? s.b : '#f4f3ee', shades: ['none', 'classic', 'round', 'hearts', 'up'].includes(s.shades) ? s.shades : 'none'}; } return o; }
export const COLORS = [['Navy', '#1c2750'], ['Blue', '#2257c4'], ['Sky', '#5bb6ea'], ['Teal', '#12707a'], ['Mint', '#5cc7a6'], ['Red', '#c2273a'], ['Coral', '#f0705a'], ['Light pink', '#f9a3cd'], ['Pink', '#ee5f9c'], ['Lilac', '#b17fd8'], ['Purple', '#6a3fa0'], ['Yellow', '#f4c63d'], ['White', '#f4f3ee'], ['Black', '#1b1c22'], ['Midnight green', '#0b4a50'], ['Silver', '#aab2b6']];

// ---------------- on the body ----------------
const VERT = `
  #include <common>
  varying vec3 vRest; varying vec3 vRestN; uniform float uSz; uniform int uSt; uniform float uAll;`;
// a little thickness, so shorts and sleeves sit on top of the skin instead of being painted on it
const PUFF = kind => `
  #include <begin_vertex>
  vRest = position; vRestN = normal; if (uAll < 0.5){ vec3 q = position / uSz; float ax = abs(q.x), k = 0.0;
    ${kind === 'M' ? 'float hem = 0.640, wa = 0.965; k = smoothstep(hem - 0.03, hem + 0.01, q.y) * (1.0 - smoothstep(wa - 0.03, wa, q.y)) * step(ax, 0.26) * mix(0.024, 0.006, smoothstep(hem, wa - 0.05, q.y)); if (uSt >= 2) k = max(k, 0.006 * smoothstep(wa - 0.02, wa + 0.02, q.y) * (1.0 - smoothstep(1.40, 1.47, q.y)) * (1.0 - smoothstep(0.30, 0.34, ax)));' : ''}
    ${kind === 'F' ? 'float hem = uSt == 4 ? 0.668 : uSt == 2 ? 0.708 : 9.0; k = smoothstep(hem - 0.03, hem + 0.01, q.y) * (1.0 - smoothstep(0.96, 1.0, q.y)) * step(ax, 0.25) * mix(0.012, 0.005, smoothstep(hem, 0.95, q.y)); if (uSt == 4) k = max(k, 0.006 * smoothstep(0.95, 0.99, q.y) * (1.0 - smoothstep(1.36, 1.42, q.y)) * (1.0 - smoothstep(0.245, 0.275, ax))); if (uSt == 2) k = max(k, 0.007 * smoothstep(0.93, 0.96, q.y) * (1.0 - smoothstep(1.02, 1.12, q.y)) * step(ax, 0.22));' : ''}
    transformed += normal * k * uSz; }`;
const FRAG = kind => `
  #include <common>
  uniform int uSt; uniform int uPt; uniform vec3 uCa; uniform vec3 uCb; uniform vec3 uCc; uniform float uAll; uniform float uSz; uniform sampler2D tDecal; uniform vec4 uDe; ${kind === 'K' ? 'uniform sampler2D tZone;' : ''} vec3 zoneK; varying vec3 vRest; varying vec3 vRestN;
  float gLow = 0.0;
  float s1(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float s2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(s1(i), s1(i + vec2(1.0, 0.0)), f.x), mix(s1(i + vec2(0.0, 1.0)), s1(i + vec2(1.0)), f.x), f.y); }
  float cut(float d){ return clamp(d / max(fwidth(d), 1e-5) + 0.5, 0.0, 1.0); }
  float cutw(float d, float w){ return clamp(d / max(w, 1e-5) + 0.5, 0.0, 1.0); }
  vec3 weave(vec2 p, float mid){ vec3 a = uCa, b = uCb, c = uCc; float w = max(length(fwidth(vRest)), 1e-5) * 0.62, far = smoothstep(0.004, 0.016, w); vec3 o = a;
    if (uPt == 1) o = mix(a, b, cutw((abs(fract(p.y / 0.056) - 0.5) - 0.25) * 0.056, w));
    else if (uPt == 2){ vec2 g = p / vec2(0.046, 0.040); g.x += 0.5 * mod(floor(g.y), 2.0); o = mix(a, b, cutw(0.0112 - length((fract(g) - 0.5) * vec2(0.046, 0.040)), w)); }
    else if (uPt == 3){ for (int k = 0; k < 2; k++){ vec2 g = p / 0.074 + float(k) * vec2(0.5, 0.47), id = floor(g) + float(k) * 31.0, q = (fract(g) - 0.5) * 0.074; float r0 = s1(id), r1 = s1(id + 7.3), r2 = s1(id + 13.1); if (k == 1 && r2 < 0.35) continue; q -= (vec2(r0, r1) - 0.5) * 0.02; float R = (k == 0 ? 0.0165 : 0.0095) + 0.006 * r2, an = atan(q.y, q.x) + r0 * 6.28, l = length(q); vec2 lv = vec2(cos(r1 * 6.28), sin(r1 * 6.28)) * R * 1.15; o = mix(o, mix(a, c, 0.55), cutw(R * 0.42 - length((q - lv) * vec2(1.0, 1.0)), w)); o = mix(o, r2 > 0.55 ? b : mix(b, c, 0.45), cutw(R * (0.74 + 0.26 * cos(an * 5.0)) - l, w)); o = mix(o, r2 > 0.55 ? c : a, cutw(R * 0.27 - l, w)); } }
    else if (uPt == 4){ for (int k = 0; k < 2; k++){ vec2 g = p / vec2(0.066, 0.058) + float(k) * vec2(0.5, 0.5), id = floor(g) + float(k) * 19.0; float an = s1(id) * 6.28, cs = cos(an), sn = sin(an); vec2 q = (fract(g) - 0.5) * vec2(0.066, 0.058) - (vec2(s1(id + 3.1), s1(id + 5.7)) - 0.5) * 0.014; q = vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y); float d = min(0.036 - length(q - vec2(0.0, 0.0265)), 0.036 - length(q + vec2(0.0, 0.0265))); o = mix(o, s1(id + 9.0) > 0.45 ? b : mix(b, a, 0.42), cutw(d, w)); o = mix(o, a, cutw(0.0010 - abs(q.y), w) * step(0.0, d) * (1.0 - far)); } }
    else if (uPt == 5){ float f = fract((p.y + 0.0105 * sin(p.x * 58.0)) / 0.075); o = f < 0.36 ? a : f < 0.62 ? b : f < 0.76 ? c : mix(a, b, 0.5); o = mix(o, mix(a, b, 0.45), far); }
    else if (uPt == 6){ float x = cutw((abs(fract(p.x / 0.052) - 0.5) - 0.25) * 0.052, w), y = cutw((abs(fract(p.y / 0.052) - 0.5) - 0.25) * 0.052, w); o = mix(a, b, (x + y) * 0.5); }
    else if (uPt == 7){ vec2 g = p / vec2(0.062, 0.054); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 id = floor(g), q = (fract(g) - 0.5) * vec2(0.062, 0.054); float R = 0.0115 + 0.0065 * s1(id), an = atan(q.x, q.y) + s1(id + 4.0) * 0.8, k = abs(cos(an * 2.5)); o = mix(a, s1(id + 8.0) > 0.7 ? c : b, cutw(R * mix(0.42, 1.0, k * k * k) - length(q), w)); }
    else if (uPt == 8){ vec2 q = p - vec2(0.0, mid); float r = length(q), an = atan(q.y, q.x), n = s2(p * 34.0) - 0.5; float f = 0.5 + 0.5 * sin(an + r * 62.0 + n * 3.4), g = 0.5 + 0.5 * sin(an * 2.0 - r * 34.0 + n * 5.0); o = mix(a, b, smoothstep(0.30, 0.70, f)); o = mix(o, mix(c, vec3(1.0), 0.35), smoothstep(0.78, 0.97, g) * 0.75); }
    else if (uPt == 10){ vec2 g = p / vec2(0.058, 0.052); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 id = floor(g), q = (fract(g) - 0.5) * vec2(0.058, 0.052) - (vec2(s1(id + 2.0), s1(id + 6.0)) - 0.5) * 0.016; float R = 0.0062 + 0.0022 * s1(id + 4.0), l = length(q), h = s1(id + 11.0) * 6.0; vec3 gm = clamp(abs(mod(h + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); gm = mix(mix(gm, vec3(1.0), 0.28), b, step(0.72, s1(id + 17.0))); float fc = 0.62 + 0.38 * sin(atan(q.y, q.x) * 8.0 + s1(id) * 6.0), tw = pow(0.5 + 0.5 * sin(dot(normalize(vViewPosition), vec3(41.0, 57.0, 23.0)) * 3.0 + s1(id + 21.0) * 6.28), 6.0); o = mix(o, a * 0.62, cutw(R * 1.22 - l, w)); o = mix(o, gm * fc + vec3(tw * 0.9) * smoothstep(R, R * 0.2, l), cutw(R - l, w)); }
    if (uPt == 2 || uPt == 3 || uPt == 4 || uPt == 7) o = mix(o, mix(a, b, 0.24), far); else if (uPt == 10) o = mix(o, mix(a, vec3(0.9), 0.05), far); else if (uPt == 1 || uPt == 6) o = mix(o, mix(a, b, 0.5), far);
    return o; }
  // the way each side of the body faces decides which way the cloth is laid on, so the pattern has a seam down the side like the real thing
  vec2 laid(){ vec3 n = abs(vRestN); return n.z >= n.x * 0.85 ? vec2(vRest.x * sign(vRestN.z + 1e-4), vRest.y) : vec2(vRest.z * -sign(vRestN.x) + 0.31, vRest.y); }
  /** how much of the suit is here, and what color it is */
  float suit(out vec3 col){ vec3 q = vRest / uSz; float ax = abs(q.x), y = q.y, m = 0.0, low = 0.0, tr = 0.0, front = smoothstep(-0.05, 0.01, q.z);
    ${kind === 'K' ? `
    gLow = step(zoneK.r, zoneK.g); if (uSt == 0){ col = vec3(0.0); return 0.0; } vec3 Z = zoneK; float up = step(0.727, y), arm = Z.b * up, leg = Z.b * (1.0 - up); m = max(Z.r, Z.g); low = step(Z.r, Z.g);
    if (uSt == 2){ float d = 0.448 - ax; m = max(m, arm * cut(d)); tr = arm * cut(d) * cut(0.010 - d); } if (uSt == 4){ float d = y - 0.108; m = max(m, leg * cut(d)); low = max(low, leg); tr = leg * cut(d) * cut(0.012 - d); } m = smoothstep(0.35, 0.65, m); float cy = 0.95, hip = 0.707;
    if (uSt == 3){ low = 0.0; float zip = cut(0.0035 - ax) * step(0.0, vRestN.z) * step(hip + 0.13, y); tr = max(zip, smoothstep(0.80, 0.86, abs(vRestN.x)) * step(hip - 0.30, y) * (1.0 - arm)); }` : ''}
    ${kind === 'F' ? `
    float hip = 0.9233, sh = 1.38, cy = 1.17, t = ((ax - 0.172) * 0.187 - (y - sh) * 0.170) / 0.0639;
    if (uAll > 0.5){ m = 1.0; float d = y - uDe.w; tr = cut(0.009 - d); }
    else { float nl = sh - 0.030 - 0.028 * front + smoothstep(0.015, 0.080, ax) * 0.080, hole = 0.1105 - ax + max(0.0, sh - 0.040 - y) * 1.15, body = min(min(nl - y, hole), 0.205 - ax), strap = min(0.0265 - abs(ax - 0.084), min(y - sh + 0.18, sh + 0.12 - y)), top = max(body, strap), d = 0.0, d2 = -1.0;
      if (uSt == 1 || uSt == 3) d = min(top, y - (hip - 0.112 + smoothstep(0.05, 0.17, ax) * 0.030));
      else if (uSt == 2){ d = min(top, y - (hip + 0.040)); d2 = min(min(hip + 0.075 - y, y - (hip - 0.215)), 0.245 - ax); }
      else { d = min(min(y - (hip + 0.062), ax > 0.190 ? (0.45 - t) * 0.2527 : 1.0), (length(vec2(ax / 0.078, max(0.0, sh + 0.075 - y) / mix(0.045, 0.085, front))) - 1.0) * 0.06); d2 = min(min(hip + 0.080 - y, y - (hip - 0.255)), 0.245 - ax); }
      m = cut(d); tr = m * cut(0.0055 - d); float m2 = cut(d2) * (1.0 - m); low = step(0.5, m2); tr = max(tr, m2 * cut(0.0075 - (y - (uSt == 2 ? hip - 0.215 : hip - 0.255)))); m = max(m, m2); }` : ''}
    ${kind === 'M' ? `
    float hip = 0.8952, sh = 1.428, cy = 1.18, t = ((ax - 0.21) * 0.206 - (y - sh) * 0.198) / 0.0816; float d2 = min(min(hip + 0.078 - y, y - (hip - 0.255)), 0.26 - ax), d = -1.0;
    float neck = (length(vec2(ax / (uSt == 3 ? 0.092 : 0.084), max(0.0, sh + 0.100 - y) / (uSt == 3 ? mix(0.070, 0.150, front) : mix(0.045, 0.090, front)))) - 1.0) * 0.07; if (uSt == 2) d = min(min(y - (hip + 0.050), ax > 0.225 ? (0.44 - t) * 0.2857 : 1.0), neck); if (uSt == 3) d = min(min(y - (hip + 0.050), neck), 0.178 - ax + min(0.085, max(0.0, sh - 0.110 - y) * 1.7));
    m = cut(d); tr = m * cut(0.0060 - d); float m2 = cut(d2) * (1.0 - m); low = step(0.5, m2); tr = max(tr, m2 * max(cut(0.0080 - (y - hip + 0.255)), cut(0.0032 - abs(vRest.z / uSz + 0.004)) * step(0.10, ax))); m = max(m, m2); if (uSt == 1) low = 0.0;` : ''}
    vec3 A = weave(laid(), cy * uSz); if (uPt == 9) A = y > cy + 0.02 + ax * 0.45 ? uCb : (ax > 0.105 && y > ${kind === 'M' ? '(uSt == 1 ? 9.0 : hip + 0.078)' : 'hip'} ? uCc : uCa);${kind === 'M' ? ' if (uPt == 9 && y < hip - 0.165) A = uCb;      /* trunks: a wide band at the bottom */' : ''}
    vec3 B = uPt == 0 ? uCb : uCa; col = mix(A, B, low); col = mix(col, uPt == 0 && low > 0.5 ? uCa : uCc, tr * 0.92);
    if (uAll < 0.5 && uDe.z > 0.0){ vec2 u = vec2(q.x * (q.z > -0.02 ? 1.0 : -1.0), y - uDe.y) / vec2(uDe.z, uDe.w); if (abs(u.x) < 1.0 && abs(u.y) < 1.0) col = mix(col, vec3(0.93), texture2D(tDecal, u * 0.5 + 0.5).a * step(low, 0.5)); }
    gLow = low; return m; }`;
// Cloth hangs. Creases fan out from under the arms, a loose shirt falls in long folds to its hem, and shorts pull from the waist and between the legs.
// It's a height, in meters, worked out from where you are on the body, so it moves with whoever wears it. uFo: how loose the top and the bottoms are. x: the height, y: how deep in a fold you are
const FOLDS = kind => { const [hip, hem, pit, arm, neck] = kind === 'K' ? [0.707, 0.655, 1.035, 0.150, 1.17] : kind === 'F' ? [0.9233, 0.930, 1.285, 0.148, 1.38] : [0.8952, 0.940, 1.300, 0.185, 1.44], n = v => v.toFixed(3); return `
  float crease(vec2 p){ float n = s2(p) * 0.70 + s2(p * 2.1 + 7.7) * 0.30; n = abs(n * 2.0 - 1.0); n = n * n * 1.14 / (n + 0.14); return n * (2.0 - n); }      // round on top, tight where two folds meet
  vec2 folds(vec3 q){ float ax = abs(q.x), y = q.y, sd = q.x < 0.0 ? 3.7 : 9.1, bk = q.z < -0.01 ? 5.3 : 0.0, an = atan(ax, q.z + 0.015) * 2.1 + q.x * 3.2;
    if (gLow < 0.5){ vec2 P = vec2(ax - ${n(arm)}, y - ${n(pit)}); float r = length(P), th = atan(P.x, -P.y), dn = smoothstep(${n(neck - 0.06)}, ${n(hem)}, y), w = (y - ${n(hip + 0.10)}) / 0.085, lng = (0.10 + 0.90 * dn) * smoothstep(0.03, 0.16, r), fan = smoothstep(0.010, 0.045, r) * exp(-r * 7.5) * smoothstep(0.015, 0.075, ax), bun = exp(-w * w);
      float a = crease(vec2(an + (y - ${n(pit)}) * 1.1, y * 1.5)), b = crease(vec2(th * 2.4 + sd + bk, r * 4.5)), c = crease(vec2(an * 0.5, y * 15.0 + sin(an) * 0.7)); return vec2(a * lng * 0.011 + b * fan * 0.019 + c * bun * 0.0045, (1.0 - a) * lng * 0.55 + (1.0 - b) * fan * 1.1 + (1.0 - c) * bun * 0.30) * uFo.x; }
    vec2 C = vec2(ax - 0.012, y - ${n(hip + 0.005)}); float r = length(C), k = exp(-r * 6.0) * smoothstep(0.004, 0.03, r) * smoothstep(0.0, 0.03, ax), a = crease(vec2(atan(C.y, C.x) * 2.1 + bk + sd, r * 4.0)), b = crease(vec2(an * 1.3 + ax * 6.0, y * 2.2)); return vec2(a * k * 0.013 + b * 0.0065, (1.0 - a) * k * 0.8 + (1.0 - b) * 0.32) * uFo.y; }`; };
const PAINT = (kind, part) => `
  { ${kind === 'K' ? 'zoneK = texture2D(tZone, vMapUv).rgb;' : ''} vec3 sc; float m = suit(sc)${kind === 'F' ? ', own = m' : ''}; ${part === 'head' ? /* a collar can come up the neck a little. It never gets as far as the ears or the hair */ `m *= 1.0 - smoothstep(1.440, 1.448, vRest.y / uSz);` : `m = max(m, uSt > 0 && abs(vRest.x) < 0.27 * uSz ? cm.b : 0.0) * (uSt > 0 ? 1.0 : 0.0);`} float fold = mix(0.97, clamp(dot(sampledDiffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) / 0.275, 0.42, 1.5), cm.b); ${kind === 'F' ? /* the little bit of old strap that shows past the new suit takes its color and nothing brighter */ 'if (own < 0.5) fold = min(fold, 0.97);' : ''} diffuseColor.rgb = mix(diffuseColor.rgb, sc * fold, m); cm = mix(cm, vec3(0.30, 0.0, 1.0), m); ${part === 'head' || !SUITFX.folds ? '' : `{ vec2 fo = folds(vRest / uSz) * cm.b * (1.0 - cm.g) * (1.0 - smoothstep(0.008, 0.030, length(fwidth(vRest)))); foldH = fo.x; diffuseColor.rgb *= 1.0 - 0.46 * min(fo.y, 0.9); }`} }`;
/** set before anybody is made: whether cloth gets its folds */
export const SUITFX = {folds: true};
// the slope of it, put into the light the way a bump map is
const BUMP = `
  { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1) * faceDirection, hx = dFdx(foldH), hy = dFdy(foldH); vec3 gr = sign(dt) * (hx * r1 + hy * r2); gr *= min(1.0, 0.75 * abs(dt) / max(length(gr), 1e-12)); normal = normalize(max(abs(dt), 1e-12) * normal - gr); }`;
/** put a suit on a body's material. kind: K, F or M */
export function suitPatch(sh, kind, U, part){ Object.assign(sh.uniforms, U);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', VERT).replace('#include <begin_vertex>', PUFF(kind));
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', FRAG(kind) + (part === 'head' || !SUITFX.folds ? '' : `\n  uniform vec2 uFo; float foldH = 0.0;` + FOLDS(kind))).replace('/*SUIT*/', PAINT(kind, part)).replace('/*FOLD*/', part === 'head' || !SUITFX.folds ? '' : BUMP); }
const lin = c => { const q = new THREE.Color(c); return new THREE.Vector3(q.r, q.g, q.b); };
let BLANK = null; const blank = () => { if (!BLANK){ BLANK = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); BLANK.needsUpdate = true; } return BLANK; };
export const suitUniforms = (kind, size) => ({uSt: {value: kind === 'K' ? 0 : 1}, uPt: {value: 0}, uCa: {value: lin('#1c2750')}, uCb: {value: lin('#f4f3ee')}, uCc: {value: lin('#f4f3ee')}, uAll: {value: 0}, uSz: {value: size}, uFo: {value: new THREE.Vector2(0.45, 0.45)}, tDecal: {value: blank()}, uDe: {value: new THREE.Vector4(0, 0, 0, 0)}, tZone: {value: null}});
// words across the chest
const decals = {}; function decal(text){ if (decals[text]) return decals[text]; const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let px = 128; do { g.font = `800 ${px}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; px -= 6; } while (g.measureText(text).width > 480 && px > 40); g.fillText(text, 256, 86); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.flipY = true; return (decals[text] = t); }
// how loose each style hangs, top and bottoms
const HANG = {K: [[1, 0.9], [1, 0.9], [0.62, 0.9], [0.16, 0.16], [1, 0.2]], F: [[0.16, 0.16], [0.16, 0.16], [0.5, 0.8], [0.32, 0.45], [0.85, 0.85]], M: [[0.7, 1], [0.5, 1], [0.7, 1], [0.7, 1]]};
/** o: {style, pattern, a, b, words}. The trim is whichever of the two colors stands out more. */
export function dress(kind, U, o){ const L = STYLES[kind], i = Math.max(0, L.findIndex(s => s[0] === o.style)); U.uSt.value = o.style === 'own' && kind === 'K' ? 0 : i + 1; U.uPt.value = Math.max(0, o.pattern | 0); U.uFo.value.set(...HANG[kind][U.uSt.value]); const a = lin(o.a || '#1c2750'), b = lin(o.b || '#f4f3ee'); U.uCa.value.copy(a); U.uCb.value.copy(b); const y = v => v.x * 0.2126 + v.y * 0.7152 + v.z * 0.0722; U.uCc.value.copy(o.c ? lin(o.c) : U.uPt.value === 0 ? b : y(a) + y(b) > 0.9 ? lin('#2b3350') : lin('#f4f3ee'));
  if (o.words){ U.tDecal.value = decal(o.words); U.uDe.value.set(0, kind === 'M' ? 1.225 : 1.195, kind === 'M' ? 0.115 : 0.088, kind === 'M' ? 0.036 : 0.0275); } else U.uDe.value.set(0, 0, 0, 0); }
/** the skirt of a swim dress: a soft ring of cloth hung from the hips, that goes where the legs go */
export function skirt(person, size, mat){ const W = 44, H = 9, P = [], N = [], I = [], SI = [], SW = [], UV = [], bi = n => person.names.indexOf(n), pel = bi('pelvis'), tl = bi('thighL'), tr = bi('thighR'), hip = 0.9233, wide = person.wide || 1, sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let j = 0; j <= H; j++){ const t = j / H, y = hip + 0.085 - t * 0.285, flare = Math.pow(t, 1.25), rx = (0.150 + 0.036 * sm(0, 0.45, t) + 0.052 * flare) * wide, rz = (0.106 + 0.020 * sm(0, 0.4, t) + 0.062 * flare) * wide;
    for (let i = 0; i <= W; i++){ const a = i / W * Math.PI * 2, ruf = 1 + 0.050 * flare * Math.sin(a * 11 + Math.sin(a * 3)), x = Math.sin(a) * rx * ruf, z = -0.010 + Math.cos(a) * rz * ruf; P.push(x * size, y * size, z * size); N.push(Math.sin(a) / rx, 0.35, Math.cos(a) / rz); UV.push(0.5, 0.5); const k = sm(0.16, 1, t) * 0.72, r = 0.5 - 0.5 * Math.tanh(x / 0.045); SI.push(pel, tl, tr, 0); const q = [1 - k, k * (1 - r), k * r]; SW.push(q[0], q[1], q[2], 0); } }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++){ const a = j * (W + 1) + i, b = a + W + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.setIndex(I); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.computeVertexNormals(); { const n = g.attributes.normal; for (let j = 0; j <= H; j++){ const a = j * (W + 1), b = a + W, v = [n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)], l = Math.hypot(...v) || 1; n.setXYZ(a, v[0] / l, v[1] / l, v[2] / l); n.setXYZ(b, v[0] / l, v[1] / l, v[2] / l); } } g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2);
  const m = new THREE.SkinnedMesh(g, mat); m.name = 'skirt'; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; }
