// The real shape of the place: the edge of the deck, the two lots and the drive that joins them, the ball diamonds, the woods.
// Traced from an aerial photo of Levagood Park (December 2026) laid over the public map data in park.js, both at the same scale.
// The ground in the game and the park map are both drawn from this, so they always agree.
// Meters: x runs east, z runs south, from the center of the park. Map units (u, v) are the pool page's own, 50 meters to 176.
export const S = 50 / 176, SITE = [111 - 300 * S, 67 - 210 * S];
const X = u => SITE[0] + u * S, Z = v => SITE[1] + v * S, M = p => [X(p[0]), Z(p[1])], TAU = Math.PI * 2;

// ---------------- the deck ----------------
// Round on the west side, squared off at the top right where the stand is, and cut on an angle at the bottom right where it runs into the lot.
const CX = 257, CY = 211.2, R = 185.3, TOP = 28, U1 = 381, V1 = CY + Math.sqrt(R * R - (U1 - CX) ** 2), UT = CX - Math.sqrt(R * R - (CY - TOP) ** 2);
const A0 = Math.atan2(TOP - CY, UT - CX) + TAU, A1 = Math.atan2(V1 - CY, U1 - CX);
const arc = (r, a, b, n) => Array.from({length: n + 1}, (_, i) => { const t = a + (b - a) * i / n; return [CX + r * Math.cos(t), CY + r * Math.sin(t)]; });
export const DECK_UV = [[420, TOP], ...arc(R, A0, A1, 84), [418.5, 331], [420, 331]], DECK = DECK_UV.map(M);
/** standing on the concrete inside the fence? (the stand's corner counts) */
export function onDeck(x, z){ const u = (x - SITE[0]) / S, v = (z - SITE[1]) / S; if (u > 420 || v < TOP - 1) return false; if (Math.hypot(u - CX, v - CY) < R) return true; if (v < CY) return u > UT; return u > U1 && v < 331 + (418.5 - u) * (V1 - 331) / (418.5 - U1); }
// the fence: along the top, around the west side, then out to the grass where the girls keep their towels, and up to the corner of the bathhouse
const BOT = 395, UB = CX - Math.sqrt(R * R - (BOT - CY) ** 2), F0 = A0, F1 = Math.atan2(BOT - CY, UB - CX);
export const FENCE_UV = [[328, TOP], [UT, TOP], ...arc(R, F0, F1, 64).slice(1, -1), [UB, BOT], [407, BOT], [407, 353], [418, 331], [418, 289]];
export const inFence = (u, v) => v >= 26 && v <= BOT && u <= 420 && (Math.hypot(u - CX, v - CY) <= R + 2 || (v < CY && u > UT) || (u > 257 && v > CY && u < (v < 331 ? 419 : v < 353 ? 418 - (v - 331) * 0.5 : 407)));
/** the bike path around the outside of the fence */
export const LOOP_UV = [[CX + 197 * Math.cos(4.6), -12], ...arc(197, 4.6, 1.62, 60).map(([u, v]) => [u, Math.min(400, v)]), [388, 400], [404, 400]];

// ---------------- the lots ----------------
export const LOT = [[142.9, -47.5], [145.0, 14.9], [145.6, 14.9], [145.6, 19.5], [169.8, 19.5], [184.2, 33.9], [184.2, 86.5], [172.0, 101.6], [149.5, 101.6], [142.1, 107.2], [142.1, 126.5], [138.4, 130.0], [140.2, 182.7], [191.5, 182.1], [189.8, 104.0], [191.6, 92.0], [191.6, 36.0], [187.2, 22.0], [184.2, -49.3], [142.9, -47.5]];
export const ENTRANCE = [[191.0, 55.6], [195.6, 52.2], [195.6, 76.2], [191.0, 72.8]];                          // in from Denwood, straight across from Sheridan
export const WALK = [[145.1, 19.5], [169.8, 19.5], [184.2, 33.9], [184.2, 86.5], [172.0, 101.6], [149.5, 101.6], [145.1, 101.4]];   // the walk around the building
export const BED = [[151.0, 22.6], [168.4, 22.6], [174.6, 28.8], [151.0, 28.8]];                              // the lawn by the girls' side
export const CURBS = [[[145.6, 19.5], [169.8, 19.5], [184.2, 33.9], [184.2, 86.5], [172.0, 101.6], [149.5, 101.6], [142.1, 107.2], [142.1, 126.5], [138.4, 130.0], [140.2, 182.7], [191.5, 182.1], [189.8, 104.0], [191.6, 92.0], [191.6, 73.0]], [[191.6, 55.4], [191.6, 36.0], [187.2, 22.0], [184.2, -49.3], [178.4, -49.1]], [[173.4, -48.8], [142.9, -47.5], [144.5, 6.0]]];
export const ZEBRA = [[184.3, 53.8, 191.5, 55.9, 3.0], [184.3, 76.2, 191.5, 72.4, 3.0], [194.9, 55.6, 202.9, 55.3, 2.6], [195.2, 71.0, 203.1, 70.9, 2.6]];
export const SIDEWALKS = [[[191.6, 55.8], [194.9, 55.6]], [[191.6, 72.0], [195.2, 71.0]], [[202.9, 55.3], [208.3, 54.8]], [[203.1, 70.9], [208.9, 70.7]], [[208.3, 54.8], [208.9, 70.7]]];
// rows of stalls: the line the noses point at, how deep, and which side the cars are on (1: right of the line, -1: left, 0: both)
const ROWS = [
  {a: [143.05, -46], b: [144.75, 5.2], side: -1, fill: 0.5, lot: 1}, {a: [164.7, -40], b: [166.0, 3.5], side: 0, fill: 0.42, lot: 1}, {a: [184.35, -46], b: [186.75, 13.5], side: 1, fill: 0.46, lot: 1},
  {a: [151.7, 113], b: [153.9, 176.4], side: 0, fill: 0.34, lot: 1}, {a: [172.6, 113], b: [174.8, 176.4], side: 0, fill: 0.26, lot: 1},
  {a: [-194.9, -177], b: [-193.55, -139.5], side: -1, fill: 0.3, lot: 0}, {a: [-193.1, -128.5], b: [-190.95, -76], side: -1, fill: 0.5, lot: 0}, {a: [-174.5, -170], b: [-170.8, -84], side: 0, fill: 0.5, lot: 0}, {a: [-153.3, -177], b: [-149.95, -100.5], side: 1, fill: 0.4, lot: 0}, {a: [-149.6, -90.5], b: [-149.05, -78], side: 1, fill: 0.5, lot: 0},
  {a: [-178.5, 159.3], b: [-123.0, 157.4], side: 1, fill: 0.34, lot: 2}, {a: [-178.5, 184.7], b: [-122.0, 183.0], side: -1, fill: 0.2, lot: 2}];
/** the painted lines, and who parked where. The same cars every day. */
export function stalls(pitch = 2.75, deep = 5.2){ let seed = 77; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, lines = [], cars = [], spots = [];
  for (const r of ROWS){ const dx = r.b[0] - r.a[0], dz = r.b[1] - r.a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, n = Math.floor(L / pitch), p = L / n;
    for (const sd of r.side ? [r.side] : [1, -1]){ const nx = -uz * sd, nz = ux * sd;      // away from the nose line
      for (let i = 0; i <= n; i++){ const x = r.a[0] + ux * p * i, z = r.a[1] + uz * p * i; lines.push([[x, z], [x + nx * deep, z + nz * deep]]); if (i === n) break;
        const cx = x + ux * p / 2 + nx * (deep / 2 + 0.12), cz = z + uz * p / 2 + nz * (deep / 2 + 0.12), nose = Math.atan2(-nx, -nz), s = {x: cx, z: cz, rot: nose, lot: r.lot, full: false}; spots.push(s);
        if (rnd() < r.fill){ s.full = true; cars.push([cx + (rnd() - 0.5) * 0.24, cz + (rnd() - 0.5) * 0.24, rnd() < 0.16 ? nose + Math.PI : nose]); } } }
    if (!r.side) lines.push([r.a, r.b]); }
  return {lines, cars, spots}; }

// ---------------- the ball diamonds ----------------
// Home plate is in the outside corner of each field, the infield is all dirt, the outfield is grass, and a path runs along the outfield.
const H = Math.SQRT1_2;
// the open field up by Wilson, past the woods: five little hills, for sledding in January and for the Ranger Mobile the rest of the year. [x, z, how wide, how high]
export const HILLS = [[72, -152, 5.4, 1.00], [87, -161, 5.8, 1.25], [103, -152, 5.4, 1.00], [95, -137, 5.0, 0.90], [118, -141, 5.4, 1.05]];
const MOUND = [[0, 0.26], [0.45, 0.26], [1.0, 0.215], [1.8, 0.10], [2.4, 0.035], [2.85, 0]];      // how a pitcher's mound falls away from the middle (the same numbers it's built from in park-yard.js)
/** the ground where it isn't flat: the hills, and the four pitcher's mounds */
export const hill = (x, z) => { let h = 0; for (let i = 0; i < HILLS.length; i++){ const q = HILLS[i], r = q[2], H = q[3], ax = x - q[0], az = z - q[1]; if (ax > r || ax < -r || az > r || az < -r) continue; const d = Math.sqrt(ax * ax + az * az); if (d < r) h = Math.max(h, H * (0.5 + 0.5 * Math.cos(Math.PI * d / r))); } for (let k = 0; k < DIAMONDS.length; k++){ const q = DIAMONDS[k], dx = x - q.home[0] - q.dir[0] * 14.2, dz = z - q.home[1] - q.dir[1] * 14.2; if (dx > 2.85 || dx < -2.85 || dz > 2.85 || dz < -2.85) continue; const d = Math.hypot(dx, dz); for (let i = 1; i < 6; i++) if (d < MOUND[i][0]){ const a = MOUND[i - 1], b = MOUND[i]; h = Math.max(h, a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0])); break; } } return h; };
export const DIAMONDS = [      // in the order the park's own data lists them, so the stars you found stay found
  {n: 3, home: [-155.3, 126.0], dir: [H, -H], dirt: [-131.2, 98.8, 26.5], path: [[-164.4, 19.4], [-103.8, 19.4], [-90, 22.6], [-76.8, 30.6], [-66.5, 40.9], [-57.6, 54.1], [-53.2, 68.8], [-51.5, 85], [-51.8, 127.9], [-109.1, 127.9]], close: [[-159.5, 130]]},
  {n: 1, home: [12.0, -59.6], dir: [-H, H], dirt: [-10.0, -37.1, 25.6], path: [[-26.8, -59.7], [-86.5, -55.9], [-85.6, -44.4], [-81.2, -25.3], [-72.4, -7.6], [-60.6, 8.5], [-45.9, 23.2], [-29.7, 34.4], [-12.1, 39.7], [10.6, 41.8], [12.1, -9.1]], close: [[16, -63.5]]},
  {n: 2, home: [-162.8, -53.0], dir: [H, H], dirt: [-147.9, -35.0, 22.0], path: [[-157.6, -55.9], [-99.7, -56.2], [-99.7, -45.9], [-101.8, -32.6], [-107.4, -19.4], [-116.5, -7.6], [-128.2, 2.6], [-142.9, 10], [-164.4, 15]], close: [[-166.5, -56.8]]},
  {n: 4, home: [4.6, 113.4], dir: [-H, -H], dirt: [-9.6, 96.6, 21.5], path: null, close: [[8.5, 117.5], [-43, 117.5], [-40, 95], [-29, 72], [-12, 62], [8.5, 58]]}];
DIAMONDS.forEach(d => { d.ang = Math.atan2(d.dir[1], d.dir[0]); d.field = (d.path || []).concat(d.close); });
/** the smallest outline around a set of points */
export function hull(pts){ const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = L => { const h = []; for (const p of L){ while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return half(P).concat(half(P.reverse())); }
/** the dirt: a big circle that comes to a point behind home plate */
export const dirt = d => { const [x, z, r] = d.dirt, p = []; for (let i = 0; i < 40; i++) p.push([x + Math.cos(i / 40 * TAU) * r, z + Math.sin(i / 40 * TAU) * r]); p.push([d.home[0] - d.dir[0] * 4.2, d.home[1] - d.dir[1] * 4.2]); return hull(p); };

// ---------------- the woods ----------------
// how many square meters each tree gets, how much of it is evergreen, and how close two trunks can be
export const WOODS = [
  {name: 'The Woods', pts: [[-143, -192], [-143, -150], [-128, -130], [-104, -128], [-60, -127], [-46, -136], [-22, -134], [2, -126], [16, -138], [24, -192]], per: 62, ever: 0.10, gap: 5.6},
  {pts: [[95, -193], [181, -195], [179, -150], [166, -126], [140, -121], [122, -140], [102, -160]], per: 92, ever: 0.14, gap: 6.5},
  {pts: [[52, -94], [98, -70], [140, -62], [141, 0], [112, -2], [80, -4], [58, -40]], per: 215, ever: 0.72, gap: 8},
  {pts: [[50, -128], [74, -122], [96, -96], [82, -80], [56, -90]], per: 120, ever: 0.3, gap: 7},
  {pts: [[27, 56], [44, 34], [45, 74], [52, 96], [66, 116], [62, 128], [30, 122]], per: 120, ever: 0.25, gap: 7},
  {pts: [[72, 126], [128, 126], [128, 148], [92, 150], [74, 142]], per: 105, ever: 0.18, gap: 7},
  {pts: [[28, 134], [40, 130], [40, 186], [24, 186]], per: 110, ever: 0.2, gap: 7},
  {pts: [[-60, 188], [128, 183], [128, 191], [-60, 194]], per: 95, ever: 0.15, gap: 7}];
export const ROWS_OF_TREES = [[-171.5, -62, -167.5, 122, 7.4, 0.45], [-112, 176, -96, 191, 7, 0.2], [185.6, -186, 187.6, -62, 13, 0.3]];   // x0, z0, x1, z1, spacing, how many are evergreen

/** put the real shapes into the park's own data */
const inside = (p, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++){ const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > p[1]) !== (zj > p[1]) && p[0] < (xj - xi) * (p[1] - zi) / (zj - zi) + xi) c = !c; } return c; };
export function fix(D){ D.parking[1] = LOT; D.paths.forEach(l => { for (const P of D.parking.slice(0, 3)){ while (l.length > 2 && inside(l[l.length - 1], P) && inside(l[l.length - 2], P)) l.pop(); while (l.length > 2 && inside(l[0], P) && inside(l[1], P)) l.shift(); if (inside(l[l.length - 1], P) && l.length > 2 && !inside(l[l.length - 2], P)) l[l.length - 1] = [(l[l.length - 1][0] + l[l.length - 2][0]) / 2, (l[l.length - 1][1] + l[l.length - 2][1]) / 2]; } });   // a path stops where the asphalt starts
  const ball = D.pitches.filter(p => p.sport === 'baseball'); DIAMONDS.forEach((d, i) => { if (!ball[i]) return; ball[i].pts = d.field.concat([d.field[0]]); ball[i].home = d.home; ball[i].ang = d.ang; if (d.path) D.paths.push(d.path); });
  const shelter = D.buildings.find(b => b.kind === 'yes' && b.pts.some(p => Math.hypot(p[0] + 82, p[1] + 86) < 12)); if (shelter) shelter.roof = 'green'; return D; }
