// Four square, by the book (squarefour.org/rules), with nothing drawn in here, so a whole game can be played out in a test (tools/games).
// The squares are ranked 1 to 4. 1 is the king's and 4 is the last, and they're across the corner from each other. 1 serves to 4: drop it, let it bounce, push it.
// The ball bounces once in your square, then you push it into somebody else's. Hands only. Nobody bats it up: every hit goes out or down and bounces.
// Outside lines are in, inside lines are out. Two bounces is out. Reaching into somebody else's square for a ball that has bounced there (poaching) is out; before it bounces it's anybody's.
// Whoever takes the serve gets one bad. Out goes to square 4 and everybody behind them moves up.
import {GY, H, cl, hyp, lerp, windUp} from './park-ballrules.js?v=2';
export {GY, cl, hyp, windUp};
export const BALL = 0.125, GR = 7.6;                                 // a ten inch playground ball: light, and full of air, so it hangs a little
export const SIGN = [[-1, -1], [1, -1], [-1, 1], [1, 1]];            // which corner each square is, by rank. 0 is square 1
const LINE = 0.045, TOUCH = 0.018, UP = 0.64, FRONT = 0.42, FLAT = 0.23;         // half a painted line; how much of the ball is on the ground; how high it comes up; how far in front of you it is when you push it; the most a push ever climbs
/** 1 right at the top of its bounce, 0 a third of a second off */
export const caught = b => 1 - cl((Math.abs(b.vy) / GR - 0.055) / 0.30, 0, 1);

export function squareWorld({X0, Z0, A}){
  const low = GY + BALL;
  /** one step of the ball. The first bounce off a push comes up to about your waist; after that it dies the way a ball does */
  function fly(b, dt){ b.vy -= GR * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y > low || b.vy >= 0) return null;
    b.y = low; b.hitv = -b.vy; const n = b.n = (b.n || 0) + 1, v = hyp(b.vx, b.vz), k = n === 1 ? Math.min(0.74, 3.0 / Math.max(v, 0.01)) : 0.72; b.vy = n === 1 ? Math.max(b.hitv * 0.80, Math.sqrt(2 * GR * (b.up || UP))) : b.hitv * 0.72; b.vx *= k; b.vz *= k; return 'deck'; }
  /** whose square a spot is in, 0 to 3. -1 is past the outside line, -2 is on an inside line */
  const square = (x, z) => { const u = x - X0, v = z - Z0, e = LINE + TOUCH; return Math.abs(u) > A + e || Math.abs(v) > A + e ? -1 : Math.abs(u) < e || Math.abs(v) < e ? -2 : u < 0 ? (v < 0 ? 0 : 2) : v < 0 ? 1 : 3; };
  /** where a push lands: a little one drops just over the line, a harder one carries to the far corner, too hard and it's out */
  const spot = (to, c) => { const k = lerp(0.62, A - 0.22, c / 0.80); return [X0 + SIGN[to][0] * k, Z0 + SIGN[to][1] * k]; };
  /** push it: out flat, or a little down, never up in the air */
  function launch(b, to, c, q = 1, n1 = 0, n2 = 0){ const [tx, tz] = spot(to, c), d = hyp(tx - b.x, tz - b.z), T = Math.min(lerp(0.66, 0.50, cl(c, 0, 1)) + Math.max(0, d - 3.2) * 0.045, Math.sqrt(2 * (FLAT * d + Math.max(0.05, b.y - low)) / GR)), e = (1 - q) * 0.62; b.vx = (tx + n1 * e - b.x) / T; b.vz = (tz + n2 * e - b.z) / T; b.vy = (low - b.y) / T + 0.5 * GR * T; b.up = UP + 0.10 * cl(c, 0, 1); b.n = 0; b.bite = q; b.live = true; return b; }
  const F = {};
  /** where it goes from here: the square it lands in, when, the top of the bounce after that, and when it comes down again */
  function forecast(b, path){ Object.assign(F, b); const o = {sq: -1, land: null, tLand: 0, top: null, tTop: 0, t2: 0}; let k = 0; for (let t = 0; t < 4; t += H){ const ev = fly(F, H); if (path && k++ % 8 === 0 && !o.land) path.push(F.x, F.y, F.z); if (ev){ if (!o.land){ o.land = [F.x, F.z]; o.tLand = t; o.sq = square(F.x, F.z); } else { o.t2 = t; o.x2 = F.x; o.z2 = F.z; if (!o.top){ o.top = [F.x, F.y, F.z]; o.tTop = t; } return o; } } if (o.land && !o.top && F.vy <= 0){ o.top = [F.x, F.y, F.z]; o.tTop = t; } } return o; }
  return {fly, square, spot, launch, forecast, X0, Z0, A, home: r => [X0 + SIGN[r][0] * A * 0.76, Z0 + SIGN[r][1] * A * 0.76]}; }

// speed: how fast they get there. err: how often a push goes wrong. react: how long before they move. late: how often they don't. q: how clean they push it. hard: how deep. pick: who they go after
export const SQUARES = {
  mel: {speed: 3.5, err: 0.085, react: 0.20, late: 0.055, q: 0.62, hard: 0.20, pick: 'any'},          // little soft ones just over the line
  hunt: {speed: 4.2, err: 0.095, react: 0.15, late: 0.040, q: 0.64, hard: 0.55, pick: 'any'},          // quick, and all over the place
  em: {speed: 4.4, err: 0.095, react: 0.13, late: 0.030, q: 0.68, hard: 0.70, pick: 'far'},            // goes for the corner, every time
  yen: {speed: 3.9, err: 0.065, react: 0.15, late: 0.038, q: 0.70, hard: 0.30, pick: 'far'},
  nutty: {speed: 3.9, err: 0.090, react: 0.17, late: 0.050, q: 0.62, hard: 0.10, pick: 'any'},
  guard: {speed: 4.5, err: 0.055, react: 0.11, late: 0.028, q: 0.78, hard: 0.58, pick: 'king'},        // after the king, whoever it is
  leva: {speed: 4.0, err: 0.032, react: 0.08, late: 0.015, q: 0.88, hard: 0.5, pick: 'far', calls: true}
};
/** o: {players (first is you), to: rounds as king to win, rnd, emit}. You start in square 4. */
export function squareRules(W, o){ const {X0, Z0, A} = W, rnd = o.rnd || Math.random, emit = o.emit || (() => {}), P = o.players;
  const S = {P, to: o.to || 5, rank: P.map((_, i) => i === 0 ? 3 : i - 1), crowns: P.map(() => 0), phase: 'serve', turn: -1, hitter: -1, ball: {x: X0, y: 1, z: Z0, vx: 0, vy: 0, vz: 0, bite: 0, n: 0, live: false, spin: 0}, bounces: 0, rally: 0, best: 0, reign: 0, bestReign: 0, time: 0, acc: 0, heat: 0, pause: 0, serveT: 0, slow: 1, land: null, input: {mx: 0, mz: 0}, target: 3, rounds: 0, bad: 0, drop: null};
  const at = r => S.rank.indexOf(r), king = () => at(0), dirTo = (x, z, to, c = 0.4) => { const [a, b] = W.spot(to, c), d = hyp(a - x, b - z) || 1; return [(a - x) / d, (b - z) / d]; }; P.forEach((p, i) => { [p.x, p.z] = W.home(S.rank[i]); });
  /** which square they'd push it to if they pushed it now */
  const aim = i => { const p = P[i], r = S.rank[i]; if (S.phase === 'serve') return 3; if (p.shot) return p.shot.to; if (p.pending) return p.pending.to; if (p.human) return p.to !== undefined && p.to !== r && p.hold ? p.to : r === 0 ? 3 : 0; return r === 0 ? 3 : 0; };
  /** where the ball is when you push it: in front of you, toward where it's going */
  const front = p => { const i = P.indexOf(p), d = dirTo(p.x, p.z, aim(i)); return [d[0] * FRONT, d[1] * FRONT]; };
  const reach = (p, b, more = 0) => { const f = front(p), h = b.y - GY; return hyp(b.x - p.x - f[0], b.z - p.z - f[1]) <= 0.84 + more && h >= 0.16 && h <= 1.75; };
  const clearP = p => { p.plan = p.shot = p.pending = p.hold = null; p.skip = false; p.wind = 0; p.charge = 0; p.to = undefined; p.told = false; };
  function toServe(){ S.phase = 'serve'; S.turn = king(); S.hitter = -1; S.bounces = 0; S.rally = 0; S.heat = 0; S.serveT = 0; S.land = null; S.drop = null; S.ball.live = false; S.ball.n = 0; S.slow = 1; S.drama = null; P.forEach(clearP); emit('serve', {i: S.turn, again: S.bad}); }
  function out(i, why){ S.drop = null;
    // one bad: the first miss on a serve gets another serve
    if (S.rank[i] === 3 && !S.bad && (S.rally === 1 && S.hitter === i || S.rally === 0 && S.hitter === king() && S.turn === i) && why !== 'Poaching'){ S.bad = 1; S.phase = 'redo'; S.pause = 1.7; S.land = null; S.slow = 1; S.drama = null; emit('bad', {i, why}); return; }
    const r = S.rank[i], k = king(), two = S.bad && r === 3 && S.rally <= 1; S.bad = 0; S.phase = 'point'; S.pause = 1.9; S.land = null; S.slow = 1; S.drama = null; S.rounds++; const kept = i !== k; if (kept){ S.crowns[k]++; if (k === 0){ S.reign++; S.bestReign = Math.max(S.bestReign, S.reign); } } else if (i === 0) S.reign = 0;
    S.moved = P.map((_, j) => S.rank[j]); P.forEach((_, j) => { if (S.rank[j] > r) S.rank[j]--; }); S.rank[i] = 3; const done = kept && S.crowns[k] >= S.to; emit('point', {loser: i, why: two ? 'Two bad' : why, king: king(), kept, crown: k, crowned: king() !== k, done}); if (done){ S.phase = 'done'; S.winner = k; emit('done', {winner: k, reign: S.bestReign}); } }
  function ballStep(){ const b = S.ball, ev = W.fly(b, H); b.spin += hyp(b.vx, b.vz) * H / BALL; if (!ev) return; emit('bounce', {kind: 'deck', x: b.x, y: b.y, z: b.z, v: b.hitv}); if (S.phase !== 'play') return;
    if (++S.bounces === 1){ const q = W.square(b.x, b.z); if (q === -1) return out(S.hitter, 'Out'); if (q === -2) return out(S.hitter, 'On the inside line'); if (at(q) === S.hitter) return out(S.hitter, 'In your own square'); const t = at(q); if (t !== S.turn){ S.turn = t; P[t].fresh = true; P[t].think = 0; } } else out(S.turn, 'Two bounces'); }
  /** push it. to: which square, c: how hard, lunge: only just got there */
  function strike(i, to, c, lunge){ const p = P[i], b = S.ball, serve = S.phase === 'serve', air = !serve && !S.bounces; let q;
    if (serve){ if (S.turn !== i || !S.drop || !S.drop.n || b.y - GY < 0.30) return false; to = 3; q = 0.86; }
    else { if (S.phase !== 'play' || S.hitter === i || !reach(p, b, lunge ? 0.75 : 0)) return false; if (S.bounces && S.turn !== i){ emit('strike', {i, q: 0, rally: S.rally, poach: true, to: at(to), dir: [0, 0, 0], h: b.y - GY}); p.swing = 0.24; out(i, 'Poaching'); return true; } q = lunge ? 0.20 : p.human ? caught(b) * (p.early ? 0.8 : 1) : cl(p.sk.q + (rnd() - 0.5) * 0.6, 0, 1); S.rally++; }
    const h = b.y - GY; S.best = Math.max(S.best, S.rally); S.heat = cl((S.rally - 3) / 16, 0, 1); W.launch(b, to, c, q, rnd() * 2 - 1, rnd() * 2 - 1); const v = hyp(b.vx, b.vy, b.vz) || 1, dir = [b.vx / v, b.vy / v, b.vz / v]; p.swing = 0.24; clearP(p); if (lunge) p.stun = 0.30; p.early = false;
    S.phase = 'play'; S.hitter = i; S.bounces = 0; S.acc = 0; S.drop = null; const f = S.land = W.forecast(b); f.at = S.time; S.turn = f.sq >= 0 && at(f.sq) !== i ? at(f.sq) : at(to); P.forEach(r => { r.plan = r.shot = null; r.skip = false; r.fresh = false; }); const n = P[S.turn]; n.fresh = true; n.think = n.sk ? n.sk.react : 0;
    const fault = f.sq < 0 || at(f.sq) === i, near = S.crowns[king()] >= S.to - 1, loser = fault ? i : S.turn; S.drama = near && loser !== king() ? (fault ? [S.time + f.tLand - 0.24, S.time + f.tLand + 0.05] : [S.time + f.t2 - 0.26, S.time + f.t2 + 0.05]) : null; emit('strike', {i, q, rally: S.rally, lunge: !!lunge, serve, air, slam: c > 0.6 && q > 0.5, to: at(to), f, dir, h}); return true; }
  // ---- you: point at the square you want while you hold ----
  /** which square you're pointing at. Nothing pressed: the king's, or across the corner if that's you */
  function pointing(p, i){ const I = S.input, m = hyp(I.mx, I.mz), r = S.rank[i]; if (m < 0.25) return p.to !== undefined && p.to !== r && p.hold && p.pointed ? p.to : r === 0 ? 3 : 0; let best = 0, bd = -9; for (let j = 0; j < 4; j++){ if (j === r) continue; const dx = SIGN[j][0] - SIGN[r][0], dz = SIGN[j][1] - SIGN[r][1], d = (dx * I.mx + dz * I.mz) / hyp(dx, dz) / m; if (d > bd){ bd = d; best = j; } } p.pointed = true; return best; }
  function press(){ const p = P[0]; if (!p.human || p.hold || p.pending || S.phase === 'point' || S.phase === 'redo' || S.phase === 'done' || p.stun > 0) return false; if (S.phase === 'serve'){ if (S.turn !== 0) return false; if (!S.drop) letGo(); } p.hold = {t: 0}; p.pointed = false; p.to = undefined; return true; }
  function release(){ const p = P[0]; if (!p.human || !p.hold) return; const c = windUp(p.hold.t), to = p.to === undefined ? pointing(p, 0) : p.to; p.hold = null; p.charge = 0; if (S.phase !== 'serve' && S.phase !== 'play') return; if (ripe(p, 0) && strike(0, to, c)) return; p.pending = {to, c, t: 0}; p.early = S.phase === 'play' && !S.bounces; }
  /** is this the moment? Up off its bounce, and not still jumping off the deck */
  const ripe = (p, i) => { const b = S.ball, h = b.y - GY; if (S.phase === 'serve') return !!S.drop && S.drop.n > 0 && (h > 0.58 || b.vy < 0.5 && h > 0.34); if (S.turn === i) return S.bounces > 0 && (h > 0.60 || b.vy < 0.4); return true; };
  /** the serve starts with letting go of it */
  function letGo(){ const b = S.ball; S.drop = {n: 0, t: 0}; b.vx = b.vz = 0; b.vy = 0; b.n = 0; b.up = UP; S.acc = 0; emit('drop', {i: S.turn}); }
  function you(p, i, dt){ const I = S.input, m = hyp(I.mx, I.mz), k = m > 1 ? 1 / m : 1, sp = p.speed * (p.hold ? 0 : 1) * (p.stun > 0 ? 0.25 : 1) * (S.phase === 'serve' && S.turn === i && S.drop ? 0 : 1); let wx = I.mx * k * sp, wz = I.mz * k * sp; if (p.hold){ p.hold.t += dt; p.charge = windUp(p.hold.t); p.to = pointing(p, i); }
    const L = S.land, b = S.ball, mine = S.turn === i && S.phase === 'play' && L && L.top; if (mine){ const past = S.time - L.at > L.tTop, bx = past ? b.x + b.vx * 0.05 : L.top[0], bz = past ? b.z + b.vz * 0.05 : L.top[2], d0 = dirTo(bx, bz, aim(i)), tx = bx - d0[0] * FRONT - p.x, tz = bz - d0[1] * FRONT - p.z, d = hyp(tx, tz); if (d > 0.04 && d < 2.4 && (m < 0.2 || p.hold || p.pending)){ const v = Math.min(3.7, d * 7); wx = tx / d * v; wz = tz / d * v; } }
    else if (m < 0.2 && S.phase !== 'done'){ const h = W.home(S.rank[i]), dx = h[0] - p.x, dz = h[1] - p.z, d = hyp(dx, dz); if (d > 0.25 && !(S.phase === 'serve' && S.turn === i && S.drop)){ const v = Math.min(S.phase === 'point' ? 3.4 : 2.0, d * 4); wx = dx / d * v; wz = dz / d * v; } }
    go(p, wx, wz, dt, 13);
    if (p.pending){ const d = p.pending; d.t += dt; if (ripe(p, i) && (S.phase !== 'play' || reach(p, b)) && strike(i, d.to, d.c)) return; const mineNow = S.turn === i && (S.phase === 'serve' ? S.drop : S.phase === 'play'); if (!mineNow && d.t > 0.22 || d.t > 1.5 || S.phase === 'point' || S.phase === 'redo'){ p.pending = null; if (S.phase === 'play'){ p.stun = 0.2; p.swing = 0.24; emit('whiff', {i}); } return; }
      if (S.phase === 'play' && S.bounces && b.vy < 0 && b.y - GY < 0.42){ if (!strike(i, d.to, Math.min(0.5, d.c), true)){ p.pending = null; p.stun = 0.2; p.swing = 0.24; emit('whiff', {i}); } } } }
  const go = (p, wx, wz, dt, k) => { const a = Math.min(1, dt * k); p.vx += (wx - p.vx) * a; p.vz += (wz - p.vz) * a; p.x = cl(p.x + p.vx * dt, X0 - A - 2.6, X0 + A + 2.6); p.z = cl(p.z + p.vz * dt, Z0 - A - 2.6, Z0 + A + 2.6); }, walkTo = (p, x, z, sp, dt) => { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz), v = Math.min(sp, d * 8); if (d < 0.03) go(p, 0, 0, dt, 14); else go(p, dx / d * v, dz / d * v, dt, 13); return d; };
  // ---- everybody else: pick a square, get behind the ball, push it at the top of its bounce ----
  const T = {};
  function planFor(p, i){ const b = S.ball, to = p.shot ? p.shot.to : aim(i); Object.assign(T, b); let bn = S.bounces, best = null; for (let t = 0; t < 3; t += H){ if (W.fly(T, H) && ++bn >= 2) break; if (!bn || ((t / H) | 0) % 3) continue; const h = T.y - GY; if (h < 0.24 || h > 1.2) continue; const d = dirTo(T.x, T.z, to), x = T.x - d[0] * FRONT, z = T.z - d[1] * FRONT, need = hyp(x - p.x, z - p.z) / p.sk.speed + 0.06; if (need > t) continue; const sc = -Math.abs(T.vy) / 4 - Math.abs(h - 0.72) * 0.9 - t * 0.10; if (!best || sc > best.sc) best = {sc, x, z, t, b: [T.x, T.y, T.z]}; } return best; }
  function choose(p, i, serving){ const r = S.rank[i], sk = p.sk; if (rnd() < sk.err * (serving ? 0.25 : 1) * (1 + S.heat)) return {to: serving ? 3 : (r + 1 + (rnd() * 3 | 0)) % 4, c: rnd() < 0.6 ? 0.99 + rnd() * 0.10 : -0.28 - rnd() * 0.04, slip: true}; if (serving) return {to: 3, c: 0.24 + sk.hard * 0.38};
    const others = [0, 1, 2, 3].filter(j => j !== r); let to = others[(rnd() * 3) | 0]; if (sk.pick === 'king' && r !== 0 && rnd() < 0.75) to = 0; else if (sk.pick === 'far'){ let bd = -1; for (const j of others){ const q = P[at(j)], f = W.spot(j, 0.7), d = hyp(q.x - f[0], q.z - f[1]) + rnd() * 1.2; if (d > bd){ bd = d; to = j; } } } return {to, c: cl(sk.hard + (rnd() - 0.5) * 0.34, 0.06, 0.76)}; }
  function auto(p, i, dt){ const sk = p.sk, b = S.ball, h = W.home(S.rank[i]); if (S.phase === 'done') return go(p, 0, 0, dt, 9); if (S.phase === 'point' || S.phase === 'redo') return void walkTo(p, h[0], h[1], 2.8, dt);
    if (S.phase === 'serve'){ const d = S.turn === i && S.drop ? 0 : walkTo(p, h[0], h[1], 2.8, dt); if (S.turn !== i) return; if (S.drop) go(p, 0, 0, dt, 14); S.serveT += dt; if (S.serveT > 0.7 && d < 0.3 && !p.shot){ p.shot = choose(p, i, true); emit('wind', {i, shot: p.shot}); letGo(); } if (p.shot && S.drop){ p.charge = cl(p.charge + dt * 1.6, 0, 1); if (S.drop.n && b.vy < 0.25) strike(i, 3, p.shot.c); } return; }
    if (S.turn !== i) return void walkTo(p, h[0], h[1], sk.speed * 0.55, dt); if (p.skip) return void walkTo(p, h[0], h[1], 1.0, dt); p.think -= dt; if (p.think <= 0){ if (p.fresh){ p.fresh = false; if (rnd() < sk.late * (1 + S.heat * 1.5)){ p.skip = true; return; } p.shot = choose(p, i, false); } if (!p.plan || p.plan.at - S.time > 0.14){ p.plan = planFor(p, i); if (p.plan) p.plan.at = S.time + p.plan.t; } p.think = 0.10; }
    const pl = p.plan; if (!pl){ const L = S.land; if (L && L.top && !p.fresh) walkTo(p, L.top[0], L.top[2], sk.speed, dt); else go(p, 0, 0, dt, 9); if (S.bounces && !p.fresh && b.vy < 0 && b.y - GY < 0.34) strike(i, p.shot ? p.shot.to : 0, 0.35, true); return; }
    walkTo(p, pl.x, pl.z, sk.speed, dt); const left = pl.at - S.time; if (left < 0.34 && !p.told){ p.told = true; emit('wind', {i, shot: p.shot}); } p.charge = cl(1 - left / 0.40, 0, 1); if (left <= 0.008){ p.told = false; if (!strike(i, p.shot ? p.shot.to : 0, p.shot ? p.shot.c : 0.4) && left < -0.16){ p.plan = null; p.charge = 0; } } }
  function step(dt0){ const dt = dt0 * (0.92 + 0.28 * S.heat); S.time += dt; S.slow = S.drama && S.phase === 'play' && S.time > S.drama[0] && S.time < S.drama[1] ? 0.32 : 1; P.forEach((p, i) => { if (p.swing > 0) p.swing -= dt; if (p.stun > 0) p.stun -= dt; if (p.human) you(p, i, dt); else auto(p, i, dt); });
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++){ const a = P[i], b = P[j], dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz); if (d < 0.7 && d > 1e-4){ const g = (0.7 - d) / d / 2; a.x -= dx * g; a.z -= dz * g; b.x += dx * g; b.z += dz * g; } }
    const b = S.ball; if (S.phase === 'serve'){ const p = P[S.turn], D = S.drop; if (!D){ const f = front(p); b.x = p.x + f[0] * 0.86; b.z = p.z + f[1] * 0.86; b.y = GY + 0.86; b.vx = b.vy = b.vz = 0; S.acc = 0; }
      else { D.t += dt; S.acc += dt; let n = 0; while (S.acc >= H && n++ < 60){ if (W.fly(b, H)){ D.n++; emit('bounce', {kind: 'deck', x: b.x, y: b.y, z: b.z, v: b.hitv}); } S.acc -= H; } if (D.n >= 4 || D.t > 3.2){ S.drop = null; S.serveT = 0; p.hold = p.pending = p.shot = null; p.charge = 0; } } }      // let it bounce too long and you pick it up and start over
    else if (b.live){ S.acc += dt; let n = 0; while (S.acc >= H && n++ < 60){ ballStep(); S.acc -= H; } } if ((S.phase === 'point' || S.phase === 'redo') && (S.pause -= dt0) <= 0) toServe(); }
  S.step = step; S.press = press; S.release = release; S.strike = strike; S.at = at; S.king = king; S.reach = reach; S.front = front; S.aim = aim; S.letGo = letGo; toServe(); return S; }
