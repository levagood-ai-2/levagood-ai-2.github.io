// A hockey jersey and shorts, for anybody at all. Like the swimsuits it's drawn right on the body, but this one goes by where the joints are instead of a painted map,
// so the kids at the rink, Em, Mel, Hunt and Yenny can all wear the same thing and nothing has to be downloaded. The program is only built when somebody puts one on.
import * as THREE from 'three';
const V4 = THREE.Vector4, V3 = THREE.Vector3, lin = c => { const q = new THREE.Color(c); return new V3(q.r, q.g, q.b); };
let BLANK = null; const blank = () => { if (!BLANK){ BLANK = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); BLANK.needsUpdate = true; } return BLANK; };
/** joint: name => where it is on the body standing at rest. z: how big they are next to a grown-up */
export function kitUniforms(joint, hip){ const s = joint('armL'), w = joint('handL'), k = joint('calfL'), n = joint('neck'), z = hip / 0.8952; return {uKA: {value: s && w ? new V4(Math.abs(s.x), s.y, Math.abs(w.x), w.y) : new V4(0.2, 1.4, 0.6, 1.0)}, uKB: {value: new V4(hip, k ? k.y : 0.5, n ? n.y : 1.5, z)}, uKz: {value: s ? s.z : 0}, uK4: {value: new V4(0.915, 1, 1, 0.085)}, uK1: {value: lin('#cf2433')}, uK2: {value: lin('#f4f4f0')}, uK3: {value: lin('#17191e')}, tKit: {value: blank()}, uK5: {value: new V4(0, 0.07, (joint('footL') || {y: 0.09}).y, Math.abs((joint('footL') || {x: 0.10}).x))}, uS1: {value: lin('#f4f4f0')}, uS2: {value: lin('#cf2433')}}; }
export function kitPatch(sh, U){ Object.assign(sh.uniforms, U);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
  #ifdef KIT
    varying vec3 vKit; varying vec3 vKitN; uniform vec4 uKA; uniform vec4 uKB; uniform vec4 uK4; uniform vec4 uK5; uniform float uKz;
  #endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
  #ifdef KIT
  { vKit = position; vKitN = normal; float z = uKB.w, ax = abs(position.x), y = position.y; vec2 d = uKA.zw - uKA.xy; float L = length(d); d /= L; vec2 p = vec2(ax, y) - uKA.xy; float t = dot(p, d) / L, arm = smoothstep(uKA.x * 0.86, uKA.x * 1.02, ax) * step(uKB.x * 0.98, y), hem = uKB.x - uK4.w * z, knee = uKB.y - 0.030 * z, k = 0.0;
    float tor = (1.0 - arm) * smoothstep(hem - 0.012 * z, hem + 0.010 * z, y) * (1.0 - smoothstep(uKA.y - 0.030 * z, uKA.y + 0.045 * z, y));
    k = max(k, tor * mix(mix(0.016, 0.030, uK4.y), 0.015, smoothstep(hem, uKA.y - 0.10 * z, y))); k = max(k, arm * smoothstep(-0.10, 0.10, t) * (1.0 - smoothstep(uK4.x - 0.015, uK4.x + 0.035, t)) * mix(0.013, mix(0.021, 0.034, uK4.y), smoothstep(uK4.x - 0.60, uK4.x - 0.12, t)));
    float leg = (1.0 - arm) * smoothstep(knee - 0.010 * z, knee + 0.012 * z, y) * (1.0 - smoothstep(hem - 0.005 * z, hem + 0.02 * z, y)); k = max(k, leg * mix(0.030, 0.014, smoothstep(knee, uKB.x - 0.10 * z, y)));
    float nk = (length(vec2(ax / (0.080 * z), max(0.0, uKA.y + 0.100 * z - y) / (mix(0.045, 0.080, smoothstep(-0.05, 0.01, position.z)) * z))) - 1.0) * 0.07 * z; k *= mix(1.0, smoothstep(-0.004 * z, 0.020 * z, nk), step(uKA.y - 0.12 * z, y));      // the collar lies on the skin
    if (uK5.x > 0.0){ float st = uK5.y, an = uK5.z, up = smoothstep(an + 0.020 * z, an + 0.110 * z, y), on = (1.0 - arm) * (1.0 - smoothstep(st - 0.004 * z, st + 0.006 * z, y)) * smoothstep(an + 0.030 * z, an + 0.070 * z, y); k = max(k, on * (mix(0.0030, 0.0062, up) + step(1.5, uK5.x) * 0.0068 * up * (1.0 - smoothstep(st - 0.075 * z, st - 0.030 * z, y)) * smoothstep(-0.10, 0.75, normal.z))); }      // socks: thin at the ankle so they go down into the shoe, with a shin guard under the tall ones
    transformed += normal * k * z; }
  #endif`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
  #ifdef KIT
    varying vec3 vKit; varying vec3 vKitN; uniform vec4 uKA; uniform vec4 uKB; uniform vec4 uK4; uniform vec4 uK5; uniform vec3 uS1; uniform vec3 uS2; uniform vec3 uK1; uniform vec3 uK2; uniform vec3 uK3; uniform sampler2D tKit;
    float kcut(float d){ return clamp(d / max(fwidth(d), 1e-5) + 0.5, 0.0, 1.0); }
    float kh(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float kn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(kh(i), kh(i + vec2(1.0, 0.0)), f.x), mix(kh(i + vec2(0.0, 1.0)), kh(i + vec2(1.0)), f.x), f.y); }
    float kband(float v, float a, float b){ return min(kcut(v - a), kcut(b - v)); }
  #endif`).replace('/*KIT*/', `
  #ifdef KIT
  { float z = uKB.w, ax = abs(vKit.x), y = vKit.y, front = step(0.0, vKit.z + 0.012); vec2 d = uKA.zw - uKA.xy; float L = length(d); d /= L; vec2 p = vec2(ax, y) - uKA.xy; float t = dot(p, d) / L, arm = step(uKA.x * 0.93, ax) * step(uKB.x * 0.98, y), hem = uKB.x - uK4.w * z, knee = uKB.y - 0.030 * z, sh = uKA.y;
    float neck = (length(vec2(ax / (0.080 * z), max(0.0, sh + 0.100 * z - y) / (mix(0.045, 0.080, smoothstep(-0.05, 0.01, vKit.z)) * z))) - 1.0) * 0.07 * z, cuff = (uK4.x - t) * L;
    float top = kcut(min(min(y - hem, neck), arm > 0.5 ? cuff : 1.0)), low = kcut(min(hem + 0.02 * z - y, y - knee)) * (1.0 - top) * (1.0 - arm);
    vec3 c = uK1; float h = (y - hem) / z; float hoop = arm > 0.5 ? max(kband(t, 0.545, 0.665), kband(t, 0.700, 0.735)) : max(kband(h, 0.070, 0.118), kband(h, 0.136, 0.150)); c = mix(c, uK2, hoop * uK4.y);
    float yoke = kcut((y - (sh - 0.012 * z + 0.030 * z * smoothstep(0.02, 0.16, ax / z))) ); c = mix(c, uK2, yoke * step(t, 0.26) * uK4.z); c = mix(c, uK4.y > 0.5 ? uK3 : uK1 * 0.72, kcut(0.0085 * z - neck));
    vec2 u = vec2(vKit.x * (front > 0.5 ? 1.0 : -1.0) / (0.150 * z), (y - (sh - 0.172 * z)) / (0.150 * z)); if (arm < 0.5 && abs(u.x) < 1.0 && abs(u.y) < 1.0 && abs(vKitN.z) > 0.25){ vec4 q = texture2D(tKit, vec2((u.x * 0.5 + 0.5) * 0.5 + (front > 0.5 ? 0.0 : 0.5), u.y * 0.5 + 0.5)); c = mix(c, uK3, q.g * (1.0 - q.r)); c = mix(c, uK2, q.r); }
    vec3 s = mix(uK3, uK1, uK4.y * kcut(0.013 * z - abs(vKit.z - 0.004)) * step(0.10 * z, ax)); vec2 fp = arm > 0.5 ? vec2(t * 26.0, atan(vKit.z, p.x * d.y - p.y * d.x) * 1.4) : vec2(vKit.x * 13.0 + kn(vKit.xy * 9.0) * 1.5, y * 7.0 + vKit.x * 5.0) / z; float f = 0.80 + 0.30 * kn(fp) + 0.10 * kn(fp * 2.7);
    float so = uK5.x > 0.0 ? kcut(uK5.y - y) * (1.0 - arm) * (1.0 - max(top, low)) : 0.0; if (so > 0.0){ float b = (uK5.y - y) / z, tall = step(1.5, uK5.x), rib = 0.93 + 0.07 * smoothstep(-0.35, 0.35, sin(atan(vKit.z, ax - uK5.w) * 34.0)), hp = mix(max(kband(b, 0.012, 0.021), kband(b, 0.029, 0.038)), max(kcut(0.026 - b), max(kband(b, 0.052, 0.068), kband(b, 0.080, 0.096))), tall); vec3 k3 = mix(uS1, uS2, hp) * mix(rib, 1.0, tall * kcut(0.026 - b)) * (1.0 - 0.22 * tall * (1.0 - smoothstep(0.0, 0.006, abs(b - 0.0265)))); diffuseColor.rgb = mix(diffuseColor.rgb, k3 * (0.94 + 0.08 * kn(vec2(vKit.x + vKit.z, y) * 60.0 / z)), so); cm = mix(cm, vec3(0.16, 0.0, 1.0), so); }
    float m = max(top, low); diffuseColor.rgb = mix(diffuseColor.rgb, mix(s, c, top) * f, m); cm = mix(cm, vec3(0.22, 0.0, 1.0), m); }
  #endif`); }
// the name and number on the back, and the crest on the front: red is the paint, green is the outline around it
const PRINTS = {}; function print(name, num, crest){ const k = name + '|' + num + '|' + crest; if (PRINTS[k]) return PRINTS[k]; const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 512); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const word = (t, x, y, px, max, o) => { do { g.font = `800 ${px}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`; px -= 4; } while (g.measureText(t).width > max && px > 24); if (o){ g.strokeStyle = '#0f0'; g.lineWidth = o; g.strokeText(t, x, y); } g.fillStyle = '#ff0'; g.fillText(t, x, y); };
  word(num, 768, 306, 330, 400, 26); word(name.toUpperCase(), 768, 88, 96, 400, 0);
  // the crest: a puck with a wave under it, and whose team it is
  g.fillStyle = '#0f0'; g.beginPath(); g.ellipse(256, 262, 190, 150, 0, 0, 7); g.fill(); g.fillStyle = '#ff0'; g.beginPath(); g.ellipse(256, 262, 172, 132, 0, 0, 7); g.fill(); g.fillStyle = '#0f0'; g.beginPath(); g.ellipse(256, 262, 156, 117, 0, 0, 7); g.fill(); word(crest.toUpperCase(), 256, 250, 150, 260, 0); g.strokeStyle = '#ff0'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 40; i++){ const x = 156 + i * 5, y = 330 + Math.sin(i * 0.62) * 9; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return (PRINTS[k] = t); }
/** a team shirt: the team's name across the chest with the number under it, and the player's name and number on the back */
function team(name, num, crest){ const k = 'T|' + name + '|' + num + '|' + crest; if (PRINTS[k]) return PRINTS[k]; const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 512); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const word = (t, x, y, px, max) => { do { g.font = `800 ${px}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`; px -= 4; } while (g.measureText(t).width > max && px > 24); g.fillStyle = '#ff0'; g.fillText(t, x, y); }; word(num, 768, 306, 330, 400); word(name.toUpperCase(), 768, 88, 96, 400); word(crest.toUpperCase(), 256, 116, 170, 470); word(num, 256, 330, 250, 400); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return (PRINTS[k] = t); }
/** o: {a: jersey, b: stripes, c: shorts, name, num, crest}. {tee: true} makes it a T-shirt and shorts, {sport: true} a team shirt. {sock: 'tall' or 'crew', sa, sb: its colors} */
export function dressKit(U, o){ if (o.tee || o.sport) U.uK4.value.set(0.41, 0, 0, 0.050); else U.uK4.value.set(0.915, 1, 1, 0.085); const z = U.uKB.value.w, S5 = U.uK5.value; S5.x = o.sock === 'tall' ? 2 : o.sock ? 1 : 0; S5.y = o.sock === 'tall' ? U.uKB.value.y - 0.058 * z : S5.z + 0.092 * z; if (o.sock){ U.uS1.value.copy(lin(o.sa || o.a)); U.uS2.value.copy(lin(o.sb || o.b)); } U.uK1.value.copy(lin(o.a)); U.uK2.value.copy(lin(o.b)); U.uK3.value.copy(lin(o.c || '#17191e')); U.tKit.value = o.tee ? blank() : o.sport ? team(o.name || '', String(o.num || ''), o.crest || 'Leva') : print(o.name || '', String(o.num || ''), o.crest || 'Leva'); }
/** the color that stands out against a jersey */
export const against = c => { const q = new THREE.Color(c), y = q.r * 0.2126 + q.g * 0.7152 + q.b * 0.0722; return y > 0.42 ? '#1b1d22' : '#f4f4f0'; };
