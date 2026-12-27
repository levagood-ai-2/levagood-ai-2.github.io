// Hockey gloves. They're made already closed: four fat fingers and a thumb around a stick, rolls across the back of the hand, and a cuff that goes up over the wrist.
// A glove is two pieces. The hand part stays on the stick and the cuff stays on the arm, so the wrist can bend between them (see mitts in park-rinkmoves.js).
import * as THREE from 'three';
const {PI, sin: S, cos: C, abs, max, min, sqrt, hypot} = Math, TAU = PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rgb = (c, k = 1) => { const q = new THREE.Color(c); return [q.r * k, q.g * k, q.b * k]; }, dim = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
/** a pile of little surfaces that end up as one mesh */
function pile(){ const P = [], N = [], K = [], I = []; return {
  /** f(t, u): a point, t end to end and u around. col(t, u): its color */
  grid(n, m, f, col){ const p = [], x = [], w = m + 1; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) p.push(...f(i / n, j / m * TAU)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++){ const a = i * w + j, b = a + 1, c = a + w, d = c + 1; x.push(a, b, c, b, d, c); }
    let v = 0; for (let i = 0; i < x.length; i += 3){ const a = x[i] * 3, b = x[i + 1] * 3, c = x[i + 2] * 3; v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) + p[a + 1] * (p[b + 2] * p[c] - p[b] * p[c + 2]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); } if (v < 0) for (let i = 0; i < x.length; i += 3){ const q = x[i + 1]; x[i + 1] = x[i + 2]; x[i + 2] = q; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(x); g.computeVertexNormals(); const q = g.attributes.normal.array; for (let i = 0; i <= n; i++){ const a = i * w * 3, b = (i * w + m) * 3, s = [0, 1, 2].map(k => q[a + k] + q[b + k]), l = hypot(...s) || 1; for (let k = 0; k < 3; k++) q[a + k] = q[b + k] = s[k] / l; }
    const o = P.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) K.push(...col(i / n, j / m * TAU)); for (const e of p) P.push(e); for (const e of q) N.push(e); for (const e of x) I.push(e + o); },
  /** a finger: fat between the joints, pinched in at them, round at both ends */
  finger(pts, R, joints, c){ const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), n = 26, L = cv.getLength(), F = cv.computeFrenetFrames(n, false), e = R / L, pinch = t => { let k = 0; for (const j of joints) k = max(k, Math.exp(-(((t - j) / 0.045) ** 2))); return k; }, fat = t => { const a = min(t, 1 - t) / e; return R * (a < 1 ? sqrt(max(0, 1 - (1 - a) ** 2)) : 1) * (1 - 0.17 * pinch(t)); };
    this.grid(n, 11, (t, u) => { const i = Math.round(t * n), p = cv.getPointAt(t), r = fat(t), a = F.normals[i], b = F.binormals[i], x = C(u) * r, y = S(u) * r; return [p.x + a.x * x + b.x * y, p.y + a.y * x + b.y * y, p.z + a.z * x + b.z * y]; }, t => dim(c, 1 - 0.55 * pinch(t))); },
  done(){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g; } }; }
/** The left one. The stick runs along z through the middle of the fist with the blade out past the thumb (+z). x is out the back of the hand, y is up toward the wrist, which is at WRIST.
 *  a, b: the two colors. The cuff has its own zero, at the wrist, and goes up the arm along y */
export const WRIST = [0.027, 0.084];
export function mitt(a, b){ const A = rgb(a), B = rgb(b), dark = rgb('#24262b'), H = pile(), G = pile();
  // four fingers, over the top and around
  for (const [z, R, k] of [[0.0365, 0.0136, 0.98], [0.0122, 0.0140, 1.03], [-0.0122, 0.0136, 1], [-0.0358, 0.0126, 0.93]]) H.finger([[0.037, 0.022, z * 0.98], [0.0395, 0.002, z], [0.034, -0.019 * k, z], [0.014, -0.0325 * k, z], [-0.011, -0.0315 * k, z + 0.001], [-0.0295, -0.0165, z + 0.002], [-0.0325, 0.003, z + 0.003], [-0.024, 0.0175, z + 0.003]], R, [0.30, 0.60], A);
  // the thumb, down the side and across the front of them
  H.finger([[0.018, 0.066, 0.034], [0.004, 0.050, 0.050], [-0.016, 0.034, 0.057], [-0.034, 0.013, 0.053], [-0.0415, -0.009, 0.044], [-0.036, -0.022, 0.036]], 0.0158, [0.50], A);
  // the hand itself: three rolls across the back, leather on the palm
  const y0 = 0.004, y1 = 0.092, seam = [0.27, 0.53, 0.78], cut = t => { let k = 0; for (const j of seam) k = max(k, Math.exp(-(((t - j) / 0.040) ** 2))); return k; }, back = u => sm(-0.25, 0.35, C(u)), pw = (v, e) => Math.sign(v) * abs(v) ** e;
  H.grid(28, 26, (t, u) => { const e = sqrt(max(0, 1 - (cl(max(0.10 - t, t - 0.90), 0, 0.10) / 0.10) ** 2)), cx = lerp(0.014, 0.026, sm(0.1, 0.95, t)), dx = lerp(0.0315, 0.0275, t) * (1 - 0.15 * cut(t) * back(u)) * e, dz = lerp(0.0500, 0.0390, sm(0.25, 1, t)) * (1 - 0.05 * cut(t) * back(u)) * (0.2 + 0.8 * e) * (e > 0.02 ? 1 : 0); return [cx + pw(C(u), 0.80) * dx, lerp(y0, y1, t), pw(S(u), 0.72) * dz]; }, (t, u) => { const k = back(u), i = seam.filter(j => t > j).length, c = i === 1 ? B : A; return [0, 1, 2].map(q => lerp(dark[q], c[q], k) * (1 - 0.55 * cut(t) * k)); });
  // the leather inside, closed around the stick
  H.grid(12, 14, (t, u) => { const q = 2 * t - 1, r = 0.0262 * (1 - q ** 8) ** 0.5; return [C(u) * r + 0.001, S(u) * r - 0.001, 0.001 + q * 0.0500]; }, () => dark);
  // something soft in the wrist, so there's never a hole when it bends
  H.grid(10, 14, (t, u) => { const q = t * PI, r = 0.0345; return [WRIST[0] + S(q) * C(u) * r, WRIST[1] - C(q) * r * 0.95, S(q) * S(u) * r * 1.06]; }, () => dim(A, 0.42));
  // the cuff: two rolls, wider at the top, closed over so you can't see down in it
  G.grid(26, 26, (t, u) => { const w = t < 0.86 ? t / 0.86 : 1, y = lerp(-0.020, 0.088, w) - (t > 0.86 ? 0.006 * (t - 0.86) / 0.14 : 0), k = t > 0.86 ? sqrt(1 - ((t - 0.86) / 0.14) ** 2 * 0.98) : 1, e = w < 0.07 ? sqrt(max(0, 1 - (1 - w / 0.07) ** 2)) : 1, g = Math.exp(-(((w - 0.47) / 0.055) ** 2)), top = w > 0.90 ? sqrt(max(0, 1 - ((w - 0.90) / 0.10) ** 2 * 0.36)) : 1, r = lerp(0.0365, 0.0505, sm(0, 0.95, w)) * (1 - 0.13 * g) * (0.62 + 0.38 * e) * top * k; return [C(u) * r * 0.94, y, S(u) * r * 1.05]; }, t => { const w = t / 0.86; return t > 0.86 ? dim(dark, 0.7) : dim(w < 0.47 ? A : B, 1 - 0.55 * Math.exp(-(((w - 0.47) / 0.055) ** 2))); });
  return {fist: H.done(), cuff: G.done()}; }
