// Feet that have to be somewhere: on a rung, on the ball, on a skate, on a swing. A pose is a set of angles; this works the leg's angles out from where the foot is,
// the same way park-cast.js works an arm out from where the hand is. Everything is in the person's own frame: x to their left, y up from their feet, z out in front.
const S = Math.sin, C = Math.cos, H3 = Math.hypot, cl = (v, a, b) => v < a ? a : v > b ? b : v;
export const ease = v => { v = cl(v, 0, 1); return v * v * (3 - 2 * v); };
// turns as nine numbers, a row at a time
const rx = a => [1, 0, 0, 0, C(a), -S(a), 0, S(a), C(a)], ry = a => [C(a), 0, S(a), 0, 1, 0, -S(a), 0, C(a)], rz = a => [C(a), -S(a), 0, S(a), C(a), 0, 0, 0, 1];
export const mm = (a, b) => [a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8], a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8], a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8]];
export const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]], flip = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
/** a pose's three angles as a turn. The cast mirrors the second and third (see Poser.park), so this does too. */
export const turnOf = a => mm(mm(rx(a[0]), ry(-a[1])), rz(-a[2]));
export const poseOf = m => [Math.atan2(-m[5], m[8]), -Math.asin(cl(m[2], -1, 1)), Math.atan2(m[1], m[0])];
/** how somebody's legs are built, read off the model once: hip height, thigh, shin, where the hip joint is on the pelvis, how high the ankle is */
export function limbs(r){ if (r.limb) return r.limb; const c = r.cast, hip = r.hipM || 0.9, z = hip / 0.9, M = {hip, z, t: 0.42 * z, s: 0.40 * z, hx: 0.09 * z, hy: -0.02 * z, hz: 0, foot: 0.09 * z, footX: 0.09 * z, footZ: -0.02 * z, sh: 1.38 * z, shX: 0.17 * z, arm: 0.52 * z, tall: r.height || 1.7 * z};
  if (c && c.joint){ const J = n => { const v = c.joint(n); return v ? [v.x, v.y, v.z] : null; }, p = J('pelvis'), a = J('thighL'), b = J('calfL'), f = J('footL'), u = J('armL'), e = J('foreL'), h = J('handL'), d = (q, w) => H3(q[0] - w[0], q[1] - w[1], q[2] - w[2]);
    if (p && a && b && f){ M.hip = p[1]; M.t = d(a, b); M.s = d(b, f); M.hx = Math.abs(a[0] - p[0]); M.hy = a[1] - p[1]; M.hz = a[2] - p[2]; M.foot = f[1]; M.footX = Math.abs(f[0]); M.footZ = f[2]; } if (u && e && h){ M.sh = u[1]; M.shX = Math.abs(u[0]); M.arm = d(u, e) + d(e, h); } return (r.limb = M); }
  return M; }
/** how far the ground is over the person's own zero: the deck is a little higher than the grass */
export const lift = r => r.cast && r.cast.root ? r.cast.root.position.y : 0;
/** Set the legs so each ankle is where it has to be. F: {L: {x, y, z, pitch (toes down), yaw (toes out), knee: [x, y, z] the way the knee points}, R: ...}; y is the height of the ankle.
 *  Call it after P.hips, P.hipX and P.hipY are set: the hips say where the legs start. A foot that's out of reach gets as close as the leg goes. */
export function feet(r, P, F){ const M = limbs(r), W = turnOf(P.hips), Wi = flip(W), hy = M.hip + (P.hipY || 0), hx = -(P.hipX || 0), hz = P.hipZ || 0;
  for (const [k, sg] of [['L', 1], ['R', -1]]){ const f = F[k]; if (!f) continue; const h = mv(W, [sg * M.hx, M.hy, M.hz]), d = mv(Wi, [f.x - hx - h[0], f.y - hy - h[1], f.z - hz - h[2]]), far = (M.t + M.s) * 0.999, near = Math.abs(M.t - M.s) + 0.02, L0 = H3(d[0], d[1], d[2]) || 1e-4, D = cl(L0, near, far);
    const Y = [-d[0] / L0, -d[1] / L0, -d[2] / L0], q = mv(Wi, f.knee || [sg * 0.10, 0, 1]), dot = q[0] * Y[0] + q[1] * Y[1] + q[2] * Y[2]; let Z = [q[0] - Y[0] * dot, q[1] - Y[1] * dot, q[2] - Y[2] * dot], n = H3(Z[0], Z[1], Z[2]); if (n < 1e-3){ Z = [0, 1, 0]; const e = Y[1]; Z = [-Y[0] * e, 1 - Y[1] * e, -Y[2] * e]; n = H3(Z[0], Z[1], Z[2]) || 1; } Z = [Z[0] / n, Z[1] / n, Z[2] / n];
    const X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]], a = Math.acos(cl((M.t * M.t + D * D - M.s * M.s) / (2 * M.t * D), -1, 1)), b = Math.PI - Math.acos(cl((M.t * M.t + M.s * M.s - D * D) / (2 * M.t * M.s), -1, 1));
    const leg = mm([X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]], rx(-a)), shin = mm(mm(W, leg), rx(b)), foot = mm(flip(shin), mm(ry(sg * (f.yaw === undefined ? 0.12 : f.yaw)), rx(f.pitch || 0)));
    P['leg' + k] = poseOf(leg); P['shin' + k] = [b, 0, 0]; P['foot' + k] = poseOf(foot); P['toe' + k] = f.toe || 0; } }
/** two feet flat on the ground, w apart (each side of the middle), one z in front of the other */
export const planted = (r, w = 0.12, dz = 0, yaw = 0.16) => { const M = limbs(r); return {L: {x: w * M.z, y: M.foot, z: M.footZ + dz * M.z, yaw}, R: {x: -w * M.z, y: M.foot, z: M.footZ - dz * M.z, yaw}}; };
