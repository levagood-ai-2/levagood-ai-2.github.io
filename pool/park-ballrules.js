// The rules and the physics of the two ball games on the deck, with nothing drawn in here, so a whole game can be played out in a test (tools/games).
// Meters and seconds. x runs east toward the bathhouse wall, z runs south, y is up. The ball always moves in steps this small, so a guess about where it will go is exact.
export const R = 0.16, GY = 0.047, G = 22, H = 1 / 240;
export const cl = (x, a, b) => x < a ? a : x > b ? b : x, hyp = Math.hypot, lerp = (a, b, t) => a + (b - a) * t;
const near0 = 1e-4;
/** a swing: how far into it you are after holding for t seconds. Quick up to a good hard one, then slow, so holding too long is what sends it too far. */
export const windUp = t => t < 0.55 ? 0.80 * (t / 0.55) : Math.min(1, 0.80 + (t - 0.55) * 0.17);
export const mkP = o => Object.assign({x: 0, z: 0, vx: 0, vz: 0, y: 0, hop: 0, face: 0, swing: 0, type: null, charge: 0, aim: 0, hold: null, pending: null, plan: null, shot: null, think: 0, skip: false, stun: 0, out: false, wind: 0, speed: 5.4}, o);
/** how well the ball was caught: 1 right at the top of its bounce, 0 a third of a second off */
export const timing = b => 1 - cl((Math.abs(b.vy) / G - 0.045) / 0.27, 0, 1);

// ================= the roof =================
// The hip roof over the guard shack and the storage row. Its west face comes down to the deck; past the edges of that face the roof turns away, north to the pit and south to the bathhouse.
export function roofWorld(K){ const {XE, EY, RUN, RISE, ZC, HALF, EE, WALLX, SOFFIT, VENT, poolX} = K, k = RISE / RUN, c = 1 / hyp(1, k), c_ = c, s = k * c, PX = XE + RUN, ZA = ZC - HALF, ZB = ZC + HALF;
  const bounce = (b, nx, ny, nz, e, grip) => { const vn = b.vx * nx + b.vy * ny + b.vz * nz; if (vn >= 0) return 0; let tx = b.vx - vn * nx, ty = b.vy - vn * ny, tz = b.vz - vn * nz, up = 0, g = grip; if (-vn > 1.6) up = -vn * e; else g = 1 - 0.5 * H; b.vx = tx * g + nx * up; b.vy = ty * g + ny * up; b.vz = tz * g + nz * up; return -vn; };
  /** move the ball one step. Says what it ran into: 'roof', 'side' (a face of the roof that isn't ours), 'over' (the peak), 'vent', 'wall' (the wall, the gutter board, under the eave), 'deck', 'pool', or nothing. b.hitv is how hard. */
  function fly(b, dt){ b.vy -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const u = b.x - XE, n = b.z - ZA, q = ZB - b.z, e = EE - b.x, f = Math.min(u, n, q, e);
    if (VENT){ const dx = b.x - VENT.x, dz = b.z - VENT.z, d = hyp(dx, dz); if (d < R + VENT.r && d > near0 && b.y < VENT.top + R * 0.5 && b.y > VENT.y0 - 0.1){ const nx = dx / d, nz = dz / d; b.x = VENT.x + nx * (R + VENT.r); b.z = VENT.z + nz * (R + VENT.r); b.hitv = bounce(b, nx, 0, nz, 0.62, 0.9); if (b.hitv) return 'vent'; } }
    if (f > 0){ const d = (b.y - (EY + k * f)) * c;
      if (d < R && d > -0.35){ const w = f === u, no = f === n, so = f === q, nx = w ? -s : (no || so) ? 0 : s, nz = no ? -s : so ? s : 0, g = R - d; b.x += nx * g; b.y += c * g; b.z += nz * g; b.hitv = bounce(b, nx, c, nz, 0.73 + 0.05 * (b.bite || 0), 0.82); return w ? 'roof' : 'side'; }
      if (b.x > PX + 0.1 && b.y > EY) return 'over'; }
    else if (n > 0 && q > 0 && u > -R && u <= 0 && b.y > SOFFIT){ const dy = b.y - EY, d = hyp(u, dy); if (d < R && d > near0){ const nx = u / d, ny = dy / d; b.x = XE + nx * R; b.y = EY + ny * R; b.hitv = bounce(b, nx, ny, 0, 0.7, 0.85); return ny * c - nx * s > 0.2 ? 'roof' : 'wall'; } }
    const row = b.z > ZA - 0.05;                                                          // north of the row there is no wall, only the open pit
    if (row && n > 0 && q > 0 && b.vx > 0 && b.x + R >= XE && b.x < XE && b.y < EY - 0.03 && b.y > SOFFIT - R * 0.5){ b.x = XE - R; b.hitv = b.vx; b.vx *= -0.5; return 'wall'; }
    if (row && n > 0 && q > 0 && b.vy > 0 && b.x > XE && b.x < WALLX + R && b.y + R >= SOFFIT && b.y < SOFFIT){ b.y = SOFFIT - R; b.hitv = b.vy; b.vy *= -0.5; return 'wall'; }
    if (row && b.vx > 0 && b.x + R >= WALLX && b.x < WALLX + 0.3 && b.y < SOFFIT){ b.x = WALLX - R; b.hitv = b.vx; b.vx *= -0.5; return 'wall'; }
    const fl = b.z > ZB && b.x > WALLX ? SOFFIT + 0.2 : GY;                                // the flat roof over the bathhouse, for a ball that got away
    if (b.y - R <= fl && b.vy < 0){ if (poolX && b.x < poolX(b.z)){ b.hitv = -b.vy; return 'pool'; } b.y = fl + R; b.hitv = -b.vy; b.vy *= -0.62; b.vx *= 0.84; b.vz *= 0.78; return b.x > WALLX && f < 0 && b.x < EE ? 'side' : 'deck'; }
    return null; }
  // A hit is softer and loftier, a kick is harder and flatter. Both land farther up the roof the longer you hold.
  const SHOT = {hit: {t0: 0.10, t1: 1.02, vmax: 20.5, loft: 0.12}, kick: {t0: 0.16, t1: 1.0, vmax: 23.5, loft: 0}}, WIDE = 3.3, CW = 4.6;
  const L3 = {x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, bite: 0}, look = (b, vx, vy, vz, q, dt) => { L3.x = b.x; L3.y = b.y; L3.z = b.z; L3.vx = vx; L3.vy = vy; L3.vz = vz; L3.bite = q; return forecast(L3, false, null, dt); };
  /** send it. c: the wind-up 0..1; aim: -1 (north, your left) to 1, where across the deck it should come down; q: how clean; n1, n2: what a poor one does, -1..1; fast: a quick look, for choosing.
      It hops down the roof more than once, so this tries a spread of lines and takes the one that lands nearest where you aimed without leaving our side of the roof. If there isn't one that hard, it eases off.
      Caught clean, a shot goes where the dots said. What sends it off the side is catching it late or early. */
  function launch(b, type, c0, aim, q = 1, n1 = 0, n2 = 0, fast = false){ const p = SHOT[type], want = ZC + aim * WIDE, K9 = fast ? 5 : 9, slop = cl((0.74 - q) / 0.74, 0, 1); let vx = 0, vy = 0, T = 1, best = null, room = 0; const set = c => { const t = p.t0 + p.t1 * cl(c, 0, 1) + n2 * slop * 0.12, u = RUN * t, tx = XE + u - s * R, ty = EY + RISE * Math.min(t, 1.15) + c_ * R, D = tx - b.x; T = (cl(0.62 + D / 26.4, 0.72, 1.15) + p.loft) * (1.10 - 0.18 * q); room = Math.max(0.05, HALF - Math.min(u, RUN) - 0.12); vx = D / T; vy = (ty - b.y) / T + 0.5 * G * T; const vm = hyp(vx, vy), g = vm > p.vmax ? p.vmax / vm : 1; vx *= g; vy *= g; return t; };
    for (let i = 0; i < 5 && !best; i++){ const t = set(c0 - i * 0.13); if (t > 1.0 && i === 0){ vx = vx; best = {vz: (ZC + cl(aim * 0.4, -room, room) - b.z) / T, e: 9}; break; } for (let k = 0; k < K9; k++){ const w = -room + 2 * room * k / (K9 - 1), vz = (ZC + w - b.z) / T, f = look(b, vx, vy, vz, q, H * 3); if (f.r === 'over'){ if (i === 0 && k === K9 >> 1) break; continue; } if (f.r !== 'good') continue; const e = Math.abs(f.land[1] - want); if (!best || e < best.e) best = {vz, e, z: f.land[1], k}; } if (c0 - i * 0.13 < 0) break; }
    if (!best) best = {vz: (ZC - b.z) / T, e: 9}; else if (!fast && best.e < 9){ const st = 2 * room / (K9 - 1) / T; let d = st * 0.5 * Math.sign(want - best.z); for (let k = 0; k < 4; k++){ const f = look(b, vx, vy, best.vz + d, q, H), e = f.r === 'good' ? Math.abs(f.land[1] - want) : 9; if (e < best.e) best = {vz: best.vz + d, e, z: f.land[1]}; d *= k & 1 ? 0.5 : -1; } if (look(b, vx, vy, best.vz, q, H).r !== 'good'){ const m = (ZC - b.z) / T; for (let k = 1; k <= 6; k++){ const v2 = best.vz + (m - best.vz) * k / 6; if (look(b, vx, vy, v2, q, H).r === 'good'){ best.vz = v2; break; } } } }
    b.vx = vx; b.vy = vy; b.vz = best.vz + n1 * slop * 1.05; b.bite = q; b.live = true; return b; }
  const F = {x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, bite: 0};
  /** where a ball in the air ends up. r: good, over, short, side, wide, long; t: when that is known; roof, land, top: where it touches the roof, first meets the deck, and is highest after that; tTop, t2: when; path: points along the way if you ask */
  function forecast(b, touched, path, dt = H){ const f = F; f.x = b.x; f.y = b.y; f.z = b.z; f.vx = b.vx; f.vy = b.vy; f.vz = b.vz; f.bite = b.bite; const o = {r: 'short', t: 0, roof: null, land: null, top: null, tTop: 0, tLand: 0, t2: 0}; let n = 0;
    for (let t = 0; t < 6; t += dt){ const ev = fly(f, dt); if (path && n++ % 9 === 0 && !o.land) path.push(f.x, f.y, f.z);
      if (ev === 'over'){ o.r = 'over'; o.t = t; o.x2 = f.x; o.z2 = f.z; return o; } if (ev === 'side'){ o.r = 'side'; o.t = t; o.x2 = f.x; o.z2 = f.z; return o; }
      if (ev === 'roof'){ if (!o.roof) o.roof = [f.x, f.y, f.z]; touched = true; } else if (ev === 'wall' && !touched){ o.r = 'short'; o.t = t; return o; }
      else if (ev === 'pool'){ if (!o.land){ o.r = touched ? 'long' : 'short'; o.t = t; o.x2 = f.x; o.z2 = f.z; } else { o.t2 = t; o.x2 = f.x; o.z2 = f.z; o.pool = true; } return o; }
      else if (ev === 'deck'){ if (!touched){ o.r = 'short'; o.t = t; return o; } if (!o.land){ o.land = [f.x, f.z]; o.tLand = t; if (Math.abs(f.z - ZC) > CW + 0.12){ o.r = 'wide'; o.t = t; o.x2 = f.x; o.z2 = f.z; return o; } o.r = 'good'; } else { o.t2 = t; o.x2 = f.x; o.z2 = f.z; if (!o.top){ o.top = [f.x, f.y, f.z]; o.tTop = t; } return o; } }
      if (o.land && !o.top && f.vy <= 0){ o.top = [f.x, f.y, f.z]; o.tTop = t; } }
    if (!o.top && o.land){ o.top = [f.x, f.y, f.z]; o.tTop = 6; } o.t2 = o.t2 || 6; return o; }
  return {fly, launch, forecast, K, k, c, s, PX, ZA, ZB, CW, WIDE, top: (x, z) => EY + k * Math.max(0, Math.min(x - XE, z - ZA, ZB - z, EE - x))}; }

// ---- who you play. speed: meters a second; err: how often they slip; react: how long to read a shot; smart: how much they look at where you are; q: how clean they hit it ----
export const FOES = {
  mel: {speed: 4.3, err: 0.135, react: 0.36, late: 0.10, smart: 0.15, q: 0.50, wide: 0.45, deep: 0.35, kick: 0.2},
  em: {speed: 5.4, err: 0.100, react: 0.26, late: 0.07, smart: 0.45, q: 0.62, wide: 1.0, deep: 0.8, kick: 0.7},
  yen: {speed: 4.7, err: 0.085, react: 0.26, late: 0.06, smart: 0.6, q: 0.66, wide: 0.7, deep: 0.1, kick: 0.2},
  nutty: {speed: 4.7, err: 0.120, react: 0.28, late: 0.08, smart: 0.4, q: 0.6, wide: 0.8, deep: 0.1, kick: 0.4},
  guard: {speed: 5.5, err: 0.055, react: 0.20, late: 0.045, smart: 0.65, q: 0.74, wide: 0.8, deep: 0.6, kick: 0.5},
  leva: {speed: 4.9, err: 0.048, react: 0.14, late: 0.035, smart: 0.88, q: 0.84, wide: 1.0, deep: 0.6, kick: 0.5, calls: true}
};
/** one game. o: {players, to, mode: 'duel' | 'world', rnd, emit}. The first player is you (human: true) unless the test says otherwise. */
export function roofRules(W, o){ const {XE, ZC, MINX, MAXX} = W.K, rnd = o.rnd || Math.random, emit = o.emit || (() => {}), CLOSE = XE - 1.7;
  const S = {mode: o.mode || 'duel', to: o.to || 7, P: o.players, score: o.players.map(() => 0), phase: 'serve', turn: 0, hitter: -1, ball: {x: 0, y: 1, z: ZC, vx: 0, vy: 0, vz: 0, bite: 0, live: false, spin: 0}, touched: false, bounces: 0, sinceRoof: 0, rally: 0, best: 0, time: 0, acc: 0, pause: 0, serveT: 0, heat: 0, land: null, slow: 1, last: null, input: {mx: 0, mz: 0}, order: o.players.map((_, i) => i)};
  const P = S.P, alive = () => S.order.filter(i => !P[i].out), after = i => { const a = S.order, k = a.indexOf(i); for (let n = 1; n <= a.length; n++){ const j = a[(k + n) % a.length]; if (!P[j].out) return j; } return i; }, foe = i => P[after(i)];
  const HOMEX = XE - 5.0, lineAt = k => [XE - 7.9 + k * 1.05, ZC + 4.35];
  P.forEach((p, i) => { if (S.mode === 'duel'){ p.x = HOMEX - (i ? 0 : 0.6); p.z = ZC + (i ? -1.6 : 1.2); } else [p.x, p.z] = lineAt(i); });
  const reach = (p, type, b, more = 0) => { const dx = b.x - (p.x + 0.30), dz = b.z - p.z, h = b.y - GY, d = hyp(dx, dz); return type === 'hit' ? d <= 1.08 + more && h >= 0.55 && h <= 2.4 : d <= 1.12 + more && h >= -0.05 && h <= 0.88 + more * 0.5; };
  const fits = b => b.y - GY < 0.80 ? 'kick' : 'hit';
  const last = () => S.mode === 'duel' ? S.score.some(v => v >= S.to - 1) : alive().length === 2;
  function toServe(i){ S.phase = 'serve'; S.turn = i; S.hitter = -1; S.touched = false; S.bounces = 0; S.rally = 0; S.heat = 0; S.serveT = 0; S.land = null; S.ball.live = false; S.slow = 1; S.drama = null; P.forEach(p => { p.plan = p.shot = p.pending = null; p.skip = false; p.wind = 0; }); emit('serve', {i}); }
  /** what ends a point: the hitter's fault, or nobody got there */
  function over(loser, why){ S.phase = 'point'; S.pause = 1.75; S.land = null; S.last = why; S.slow = 1; S.drama = null; const p = P[loser]; if (S.mode === 'duel'){ const w = after(loser); S.score[w]++; S.next = w; const done = S.score[w] >= S.to; emit('point', {winner: w, loser, why, done}); if (done) finish(w); }
    else { p.out = true; S.next = after(loser); const left = alive(); emit('point', {winner: -1, loser, why, left: left.length, done: left.length === 1}); if (left.length === 1) finish(left[0]); } }
  function finish(w){ S.phase = 'done'; S.winner = w; emit('done', {winner: w, rally: S.best}); }
  const WHY = {over: 'Over the peak', short: 'Short of the roof', side: 'Off the side', wide: 'Wide', long: 'In the pool', two: 'Two bounces'};
  function ballStep(){ const b = S.ball, ev = W.fly(b, H); b.spin += hyp(b.vx, b.vz) * H / R; if (ev) emit('bounce', {kind: ev, x: b.x, y: b.y, z: b.z, v: b.hitv || 0, first: !S.touched}); if (S.phase !== 'play') { if (ev === 'pool' || ev === 'over' && b.y < 1) b.live = false; return; }
    if (ev === 'over') return over(S.hitter, WHY.over); if (ev === 'side') return over(S.hitter, WHY.side);
    if (ev === 'roof'){ if (!S.touched){ S.touched = true; S.bounces = 0; S.sinceRoof = 0; } } else if (ev === 'wall' && !S.touched) return over(S.hitter, WHY.short);
    else if (ev === 'pool'){ b.live = false; return !S.touched ? over(S.hitter, WHY.short) : S.bounces ? over(S.turn, WHY.two) : over(S.hitter, WHY.long); }
    else if (ev === 'deck'){ if (!S.touched) return over(S.hitter, WHY.short); if (!S.bounces && Math.abs(b.z - ZC) > W.CW + 0.12) return over(S.hitter, WHY.wide); if (++S.bounces >= 2) return over(S.turn, WHY.two); }
    if (S.touched && (S.sinceRoof += H) > 9) over(S.turn, WHY.two); }
  /** hit it. more: a lunge gives you a longer arm and a worse shot */
  function strike(i, type, c, aim, lunge){ const p = P[i], b = S.ball, serve = S.phase === 'serve'; let q;
    if (serve){ if (S.turn !== i) return false; b.x = p.x + 0.42; b.y = GY + (type === 'kick' ? 0.34 : 1.15) * 1; b.z = p.z; q = 0.75; } else { if (S.phase !== 'play' || S.turn !== i || !S.touched || !reach(p, type, b, lunge ? 0.95 : 0)) return false; q = lunge ? 0.12 : p.sk && !p.human ? cl(p.sk.q + (rnd() - 0.5) * 0.6, 0, 1) : S.bounces ? timing(b) : 0.72; }
    const smash = !serve && !lunge && type === 'hit' && !S.bounces && b.y - GY > 1.45; if (!serve) S.rally++; S.best = Math.max(S.best, S.rally); S.heat = cl((S.rally - 2) / 14, 0, 1);
    W.launch(b, type, c, aim, q, rnd() * 2 - 1, rnd() * 2 - 1); if (lunge){ p.stun = 0.5; } p.swing = 0.24; p.type = type; p.hold = null; p.pending = null; p.charge = 0; p.wind = 0; p.shot = null; p.plan = null; p.aim = 0;
    S.phase = 'play'; S.hitter = i; S.turn = after(i); S.touched = false; S.bounces = 0; S.sinceRoof = 0; S.acc = 0; const f = S.land = W.forecast(b, false); f.at = S.time;
    const n = P[S.turn]; P.forEach(q2 => { q2.plan = q2.shot = null; q2.skip = false; }); n.fresh = true; n.think = n.sk ? n.sk.react : 0;
    S.drama = last() ? (f.r !== 'good' ? (S.mode === 'world' || S.score[S.turn] >= S.to - 1 ? [S.time + f.t - 0.30, S.time + f.t + 0.1] : null) : (S.mode === 'world' || S.score[i] >= S.to - 1 ? [S.time + f.t2 - 0.34, S.time + f.t2 + 0.05] : null)) : null;
    emit('strike', {i, type, q, rally: S.rally, lunge: !!lunge, smash, serve, f}); return true; }
  // ---- you ----
  function press(type){ const p = P.find(q => q.human); if (!p || p.out || p.hold || S.phase === 'point' || S.phase === 'done' || p.stun > 0) return false; if (S.phase === 'serve' && P[S.turn] !== p) return false; p.hold = {type, t: 0}; return true; }
  function release(){ const p = P.find(q => q.human); if (!p || !p.hold) return; const h = p.hold, c = windUp(h.t), i = P.indexOf(p); p.hold = null; const ty = h.type === 'smart' ? (S.phase === 'serve' ? 'hit' : fits(S.ball)) : h.type; if (!strike(i, ty, c, p.aim)) p.pending = {smart: h.type === 'smart', type: ty, c, aim: p.aim, t: 0.22}; p.charge = 0; }
  function you(p, i, dt){ const I = S.input, m = hyp(I.mx, I.mz), k = m > 1 ? 1 / m : 1, sp = p.speed * (p.hold ? 0.40 : 1) * (p.stun > 0 ? 0.25 : 1); let wx = I.mx * k * sp, wz = I.mz * k * sp;
    if (p.hold){ p.hold.t += dt; p.charge = windUp(p.hold.t); p.aim += (cl(I.mz, -1, 1) - p.aim) * Math.min(1, dt * 8); } else if (!p.pending) p.aim *= Math.exp(-dt * 6);
    const L = S.land; if (S.turn === i && S.phase === 'play' && L && L.r === 'good' && L.top){ const tx = cl(L.top[0] - 0.32, MINX, MAXX) - p.x, tz = L.top[2] - p.z, d = hyp(tx, tz); if (d < 0.95 && d > 0.05 && (m < 0.2 || p.hold)){ const v = Math.min(1.7, d * 5); wx = wx * (p.hold ? 0.4 : 1) + tx / d * v; wz = wz * (p.hold ? 0.15 : 1) + tz / d * v; } }   // close enough: your feet find the spot
    go(p, wx, wz, dt, 11);
    if (p.pending){ const d = p.pending; d.t -= dt; const ty = d.smart && S.phase === 'play' ? fits(S.ball) : d.type; if (strike(i, ty, d.c, d.aim)) return; if (d.t <= 0){ p.pending = null; const b = S.ball; if (S.turn === i && S.phase === 'play' && S.touched && reach(p, ty, b, 0.95)){ const a = Math.atan2(b.z - p.z, b.x - p.x - 0.3), g = Math.max(0, hyp(b.x - p.x - 0.3, b.z - p.z) - 0.7); p.x = cl(p.x + Math.cos(a) * g, MINX - 0.4, MAXX); p.z += Math.sin(a) * g; strike(i, ty, Math.min(0.62, 0.35 + d.c * 0.3), d.aim * 0.4, true); } else { p.stun = 0.25; p.swing = 0.24; p.type = ty; emit('whiff', {i, type: ty}); } } } }
  function go(p, wx, wz, dt, k = 9){ const a = Math.min(1, dt * k); p.vx += (wx - p.vx) * a; p.vz += (wz - p.vz) * a; p.x = cl(p.x + p.vx * dt, MINX, MAXX); p.z = cl(p.z + p.vz * dt, ZC - 7.6, ZC + 7.6); }
  function walkTo(p, x, z, sp, dt){ const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz), v = Math.min(sp, d * 7); if (d < 0.04) go(p, 0, 0, dt, 14); else go(p, dx / d * v, dz / d * v, dt, 12); return d; }
  // ---- everybody else ----
  const T = {x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, bite: 0};
  /** the best moment to hit it: after it has been on the roof, somewhere they can get to in time */
  function planFor(p){ const b = S.ball, sk = p.sk || FOES.guard; T.x = b.x; T.y = b.y; T.z = b.z; T.vx = b.vx; T.vy = b.vy; T.vz = b.vz; T.bite = b.bite; let touched = S.touched, bn = S.bounces, best = null;
    for (let t = 0; t < 5; t += H){ const ev = W.fly(T, H); if (ev === 'over' || ev === 'side' || ev === 'pool') break; if (ev === 'roof') touched = true; else if (ev === 'wall' && !touched) return null; else if (ev === 'deck'){ if (!touched) return null; if (++bn >= 2) break; }
      if (!touched || ((t / H) | 0) % 3) continue; const h = T.y - GY, type = h >= 0.64 && h <= 2.2 ? 'hit' : h >= 0.05 && h <= 0.76 ? 'kick' : null; if (!type) continue;
      const x = cl(T.x - 0.32, MINX, MAXX), z = T.z, need = hyp(x - p.x, z - p.z) / sk.speed + 0.10; if (need > t || Math.abs(T.x - 0.32 - x) > 0.7) continue;
      const sc = (type === 'hit' ? 2.2 - Math.abs(h - 1.12) * 1.4 : 0.2 + sk.kick) + (bn === 1 ? 2 : 0) - Math.abs(T.vy) / 6 - Math.max(0, t - need) * 0.12 - (T.x > CLOSE ? 2.5 : 0); if (!best || sc > best.sc) best = {sc, x, z, t, type, b: [T.x, T.y, T.z]}; }
    return best; }
  /** which shot: how far up the roof and to which side. Mostly one that lands; when they slip, one that doesn't. */
  function choose(p, i, type, at, serving){ const sk = p.sk, r = foe(i), good = [], bad = [], b = {x: at[0], y: at[1], z: at[2], vx: 0, vy: 0, vz: 0, bite: 0};
    for (const aim of [-1, -0.5, 0, 0.5, 1]) for (let c = 0.05 + rnd() * 0.12; c <= 1; c += 0.15){ b.x = at[0]; b.y = at[1]; b.z = at[2]; W.launch(b, type, c, aim, sk.q, 0, 0, true); const f = W.forecast(b, false, null, H * 3); if (f.r !== 'good'){ bad.push({c, aim, f}); continue; } const far = hyp(f.top[0] - r.x, f.top[2] - r.z), v = far / (r.speed || 5.4) - f.tTop + 1.2; good.push({c, aim, f, v}); }
    const slip = rnd() < sk.err * (serving ? 0.4 : 1) * (1 + S.heat * 0.9) * (S.mode === 'world' ? 1.6 : 1); if ((slip && bad.length) || !good.length) return Object.assign({slip: true}, bad[(rnd() * bad.length) | 0] || {c: 1, aim: 0});
    for (const g of good) g.s = g.v * sk.smart * 1.6 + Math.abs(g.aim) * (sk.wide - 0.5) * 0.7 + (g.c - 0.45) * (sk.deep - 0.45) * 1.6 + rnd() * (1.25 - sk.smart); good.sort((x, y) => y.s - x.s);
    for (let n = 0; n < Math.min(4, good.length); n++){ const g = good[n]; b.x = at[0]; b.y = at[1]; b.z = at[2]; W.launch(b, type, g.c, g.aim, sk.q); if (W.forecast(b, false).r === 'good') return g; } return good[good.length - 1]; }   // look twice before the swing
  function auto(p, i, dt){ const sk = p.sk, b = S.ball, r = foe(i);
    if (S.phase === 'done' || S.phase === 'point'){ rest(p, i, dt); return; }
    if (S.phase === 'serve'){ if (S.turn !== i){ rest(p, i, dt); return; } S.serveT += dt; const n = S.score.reduce((a, v) => a + v, 0), d = walkTo(p, XE - 5.2 + (n % 3) * 0.5, ZC + ((n * 7) % 5 - 2) * 0.7, sk.speed * 0.8, dt); if (S.serveT > 0.7 && !p.shot && d < 0.5){ p.shot = choose(p, i, 'hit', [p.x + 0.42, GY + 1.15, p.z], true); p.wind = 0.4; emit('wind', {i, shot: p.shot, type: 'hit'}); } if (p.wind > 0){ p.charge = 1 - p.wind / 0.4; p.type = 'hit'; p.wind -= dt; if (p.wind <= 0) strike(i, 'hit', p.shot.c, p.shot.aim); } return; }
    if (S.turn !== i){ rest(p, i, dt); return; }
    if (p.skip){ walkTo(p, cl(b.x - 1.9, MINX, MAXX), b.z + (p.z > b.z ? 0.7 : -0.7), sk.speed * 0.55, dt); return; }              // didn't read this one
    p.think -= dt; if (p.think <= 0 && !p.shot){ p.plan = planFor(p); p.think = 0.2; if (p.plan) p.plan.at = S.time + p.plan.t; if (p.fresh){ p.fresh = false; if (rnd() < sk.late * (1 + S.heat)){ p.skip = true; return; } } }
    const pl = p.plan; if (!pl){ if (p.think <= 0.2 && !p.fresh){ const L = S.land; walkTo(p, L && L.top ? cl(L.top[0] - 0.32, MINX, MAXX) : cl(b.x - 0.3, MINX, MAXX), L && L.top ? L.top[2] : b.z, sk.speed, dt); if (S.touched && S.bounces === 1 && b.vy < -4 && b.y - GY < 0.9 && reach(p, 'kick', b, 0.9) && rnd() < dt * 9 * sk.smart){ const g = Math.max(0, hyp(b.x - p.x - 0.3, b.z - p.z) - 0.7), a = Math.atan2(b.z - p.z, b.x - p.x - 0.3); p.x += Math.cos(a) * g; p.z += Math.sin(a) * g; strike(i, 'kick', 0.5, 0, true); } } else go(p, 0, 0, dt); return; }
    walkTo(p, pl.x, pl.z, sk.speed, dt); const left = pl.at - S.time;
    if (!p.shot && left < 0.44){ p.shot = choose(p, i, pl.type, pl.b); p.type = pl.type; emit('wind', {i, shot: p.shot, type: pl.type}); } if (p.shot) p.charge = cl(1 - left / 0.44, 0, 1);
    if (left <= 0.008){ const ty = reach(p, pl.type, b) ? pl.type : reach(p, 'hit', b) ? 'hit' : 'kick'; if (!strike(i, ty, p.shot ? p.shot.c : 0.5, p.shot ? p.shot.aim : 0) && left < -0.25){ p.plan = null; p.shot = null; p.charge = 0; } } }
  // not their ball: out of the way, back to a spot they can go anywhere from
  function rest(p, i, dt){ p.charge = 0; const sk = p.sk || FOES.guard; if (S.mode === 'duel'){ const r = foe(i), L = S.land, z = L && L.top && S.phase === 'play' ? L.top[2] : r.z; walkTo(p, XE - 4.3, ZC + (z > ZC ? -0.95 : 0.95), sk.speed * 0.85, dt); return; }
    line(p, i, sk.speed * 0.8, dt); }
  function line(p, i, sp, dt){ if (p.out){ walkTo(p, XE - 4.2 + S.order.indexOf(i) * 0.9, ZC - 4.9, 2.2, dt); return; } let k = 0, j = S.phase === 'serve' ? S.turn : S.turn; if (S.phase === 'serve' && i === S.turn) return; while (j !== i && k < 9){ j = after(j); k++; }
    // whoever just hit it peels off to the left and goes around the back; the next one up waits in the middle
    if (i === S.hitter && S.phase === 'play' && S.time - S.land.at < 0.9){ walkTo(p, p.x - 0.6, ZC - 3.9, sp * 1.1, dt); return; } if (k === 1){ walkTo(p, XE - 7.4, ZC + 1.0, sp, dt); return; } const [x, z] = lineAt(k - 2); if (p.z < ZC + 1 && p.x > XE - 7.4) walkTo(p, XE - 8.3, ZC, sp, dt); else walkTo(p, x, z, sp, dt); }
  /** dt is park time. Everything speeds up as the rally goes on. */
  function step(dt0){ const dt = dt0 * (1.12 + 0.28 * S.heat); S.time += dt; S.slow = S.drama && S.time > S.drama[0] && S.time < S.drama[1] && S.phase === 'play' ? 0.30 : 1;
    P.forEach((p, i) => { if (p.swing > 0) p.swing -= dt; if (p.stun > 0) p.stun -= dt; if (p.human && !(S.mode === 'world' && (p.out || (S.turn !== i && after(S.turn) !== i) || S.phase === 'point' || S.phase === 'done'))) you(p, i, dt); else if (p.human){ p.hold = null; p.charge = 0; line(p, i, 4.4, dt); } else auto(p, i, dt); });
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++){ const a = P[i], b = P[j], dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz); if (d < 0.62 && d > near0){ const g = (0.62 - d) / d, wa = S.turn === i ? 0.1 : S.turn === j ? 0.9 : 0.5; a.x -= dx * g * wa; a.z -= dz * g * wa; b.x += dx * g * (1 - wa); b.z += dz * g * (1 - wa); } }
    const b = S.ball; if (S.phase === 'serve'){ const p = P[S.turn]; b.x = p.x + 0.42; b.z = p.z + 0.02; b.y = GY + 1.15 + Math.sin(S.time * 5) * 0.03; b.vx = b.vy = b.vz = 0; S.acc = 0; }
    else if (b.live){ S.acc += dt; let n = 0; while (S.acc >= H && n++ < 60){ ballStep(); S.acc -= H; if (!b.live) break; } }
    if (S.phase === 'point'){ S.pause -= dt0; if (S.pause <= 0) toServe(S.next); } }
  S.step = step; S.press = press; S.release = release; S.strike = strike; S.after = after; S.alive = alive; S.reach = reach; S.fits = fits; S.planFor = planFor; S.last = null; S.lastPoint = last; toServe(o.first || 0); return S; }

// ================= four square =================
// Four squares painted on the deck. The ball has to land in somebody else's square; they get one bounce, then they send it on. Miss, or put it out, and you go to the back square. The king serves.
export const SIGN = [[-1, -1], [1, -1], [1, 1], [-1, 1]];      // the squares by rank: the king's, then round the court to the last one
export function squareWorld({X0, Z0, A}){
  function fly(b, dt){ b.vy -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y - R <= GY && b.vy < 0){ b.y = GY + R; b.hitv = -b.vy; b.vy *= -0.74; b.vx *= 0.86; b.vz *= 0.86; return 'deck'; } return null; }
  /** whose square a spot is in: 0 to 3, or -1 for off the court */
  const square = (x, z) => { const u = x - X0, v = z - Z0; if (Math.abs(u) > A + 0.05 || Math.abs(v) > A + 0.05) return -1; return u < 0 ? (v < 0 ? 0 : 3) : v < 0 ? 1 : 2; };
  /** where a swing lands: soft drops it near the middle of the court, harder carries it to the far corner, too hard and it's out */
  const spot = (to, c) => { const k = lerp(0.42, A - 0.22, c / 0.80); return [X0 + SIGN[to][0] * k, Z0 + SIGN[to][1] * k]; };
  function launch(b, to, c, q = 1, n1 = 0, n2 = 0){ const [tx, tz] = spot(to, c), T = lerp(1.16, 0.70, cl(c, 0, 1)) * (1.08 - 0.12 * q), e = (1 - q) * 0.62; b.vx = (tx + n1 * e - b.x) / T; b.vz = (tz + n2 * e - b.z) / T; b.vy = (GY + R - b.y) / T + 0.5 * G * T; b.bite = q; b.live = true; return b; }
  const F = {};
  function forecast(b, path){ Object.assign(F, b); const o = {sq: -1, land: null, tLand: 0, top: null, tTop: 0, t2: 0}; let n = 0; for (let t = 0; t < 4; t += H){ const ev = fly(F, H); if (path && n++ % 8 === 0 && !o.land) path.push(F.x, F.y, F.z); if (ev){ if (!o.land){ o.land = [F.x, F.z]; o.tLand = t; o.sq = square(F.x, F.z); } else { o.t2 = t; o.x2 = F.x; o.z2 = F.z; if (!o.top){ o.top = [F.x, F.y, F.z]; o.tTop = t; } return o; } } if (o.land && !o.top && F.vy <= 0){ o.top = [F.x, F.y, F.z]; o.tTop = t; } } return o; }
  return {fly, square, spot, launch, forecast, X0, Z0, A, home: r => [X0 + SIGN[r][0] * A * 0.78, Z0 + SIGN[r][1] * A * 0.78]}; }
export const SQUARES = {
  mel: {speed: 3.9, err: 0.120, react: 0.26, late: 0.090, q: 0.55, hard: 0.22, pick: 'any'},          // high, soft ones, and plenty of time to think
  em: {speed: 4.8, err: 0.140, react: 0.18, late: 0.050, q: 0.62, hard: 0.74, pick: 'far'},            // goes for the corner, every time
  yen: {speed: 4.2, err: 0.085, react: 0.20, late: 0.060, q: 0.66, hard: 0.30, pick: 'far'},
  nutty: {speed: 4.3, err: 0.120, react: 0.22, late: 0.070, q: 0.58, hard: 0.10, pick: 'any'},
  guard: {speed: 4.9, err: 0.075, react: 0.15, late: 0.045, q: 0.74, hard: 0.62, pick: 'king'},        // after the king, whoever it is
  leva: {speed: 4.2, err: 0.050, react: 0.10, late: 0.025, q: 0.84, hard: 0.5, pick: 'far', calls: true}
};
/** o: {players (first is you), to: rounds as king to win, rnd, emit}. Players start in the order given from the last square up: you start at the bottom. */
export function squareRules(W, o){ const {X0, Z0, A} = W, rnd = o.rnd || Math.random, emit = o.emit || (() => {}), P = o.players;
  const S = {P, to: o.to || 5, rank: P.map((_, i) => i === 0 ? 3 : i - 1), crowns: P.map(() => 0), phase: 'serve', turn: -1, hitter: -1, ball: {x: X0, y: 1, z: Z0, vx: 0, vy: 0, vz: 0, bite: 0, live: false, spin: 0}, bounces: 0, rally: 0, best: 0, reign: 0, bestReign: 0, time: 0, acc: 0, heat: 0, pause: 0, serveT: 0, slow: 1, land: null, input: {mx: 0, mz: 0}, target: 2, rounds: 0};
  const at = r => S.rank.indexOf(r), king = () => at(0); P.forEach((p, i) => { [p.x, p.z] = W.home(S.rank[i]); });
  const front = p => { const dx = X0 - p.x, dz = Z0 - p.z, d = hyp(dx, dz) || 1; return [dx / d * 0.30, dz / d * 0.30]; };
  const reach = (p, b, more = 0) => { const f = front(p), h = b.y - GY; return hyp(b.x - p.x - f[0], b.z - p.z - f[1]) <= 1.06 + more && h >= 0.02 && h <= 2.35; }, fits = b => b.y - GY < 0.66 ? 'kick' : 'hit';
  function toServe(){ S.phase = 'serve'; S.turn = king(); S.hitter = -1; S.bounces = 0; S.rally = 0; S.heat = 0; S.serveT = 0; S.land = null; S.ball.live = false; S.slow = 1; S.drama = null; P.forEach(p => { p.plan = p.shot = p.pending = p.hold = null; p.skip = false; p.wind = 0; p.charge = 0; }); emit('serve', {i: S.turn}); }
  function out(i, why){ const r = S.rank[i], k = king(); S.phase = 'point'; S.pause = 1.9; S.land = null; S.slow = 1; S.drama = null; S.rounds++; const kept = i !== k; if (kept){ S.crowns[k]++; if (k === 0){ S.reign++; S.bestReign = Math.max(S.bestReign, S.reign); } } else if (i === 0) S.reign = 0; S.moved = P.map((_, j) => S.rank[j]); P.forEach((_, j) => { if (S.rank[j] > r) S.rank[j]--; }); S.rank[i] = 3; const done = kept && S.crowns[k] >= S.to; emit('point', {loser: i, why, king: king(), kept, crown: k, crowned: king() !== k, done}); if (done){ S.phase = 'done'; S.winner = k; emit('done', {winner: k, reign: S.bestReign}); } }
  function ballStep(){ const b = S.ball, ev = W.fly(b, H); b.spin += hyp(b.vx, b.vz) * H / R; if (!ev) return; emit('bounce', {kind: 'deck', x: b.x, y: b.y, z: b.z, v: b.hitv}); if (S.phase !== 'play') return; if (++S.bounces === 1){ const q = W.square(b.x, b.z); if (q < 0) return out(S.hitter, 'Out'); if (at(q) === S.hitter) return out(S.hitter, 'In your own square'); S.turn = at(q); const p = P[S.turn]; if (!p.fresh){ p.fresh = true; p.think = 0; } } else out(S.turn, 'Two bounces'); }
  function strike(i, to, c, lunge){ const p = P[i], b = S.ball, serve = S.phase === 'serve'; let q; if (serve){ if (S.turn !== i) return false; const f = front(p); b.x = p.x + f[0]; b.z = p.z + f[1]; b.y = GY + 1.0; to = 2; q = 0.8; } else { if (S.phase !== 'play' || S.turn !== i || !S.bounces || !reach(p, b, lunge ? 0.9 : 0)) return false; q = lunge ? 0.15 : p.human ? timing(b) : cl(p.sk.q + (rnd() - 0.5) * 0.6, 0, 1); S.rally++; }
    const type = fits(b); S.best = Math.max(S.best, S.rally); S.heat = cl((S.rally - 3) / 16, 0, 1); W.launch(b, to, c, q, rnd() * 2 - 1, rnd() * 2 - 1); p.swing = 0.24; p.type = type; p.hold = p.pending = p.shot = p.plan = null; p.charge = 0; p.wind = 0; if (lunge) p.stun = 0.35;
    S.phase = 'play'; S.hitter = i; S.bounces = 0; S.acc = 0; const f = S.land = W.forecast(b); f.at = S.time; S.turn = f.sq >= 0 && at(f.sq) !== i ? at(f.sq) : W.square(b.x, b.z) < 0 ? at(to) : at(to); P.forEach(r => { r.plan = r.shot = null; r.skip = false; r.fresh = false; }); const n = P[S.turn]; n.fresh = true; n.think = n.sk ? n.sk.react : 0;
    const fault = f.sq < 0 || at(f.sq) === i, near = S.crowns[king()] >= S.to - 1, loser = fault ? i : S.turn; S.drama = near && loser !== king() ? (fault ? [S.time + f.tLand - 0.28, S.time + f.tLand + 0.05] : [S.time + f.t2 - 0.30, S.time + f.t2 + 0.05]) : null; emit('strike', {i, type, q, rally: S.rally, lunge: !!lunge, serve, slam: c > 0.6 && q > 0.5, to: at(to), f}); return true; }
  // ---- you: push toward the square you want while you hold ----
  /** which square you're pointing at. Nothing pressed: the king, or straight across if that's you */
  function pointing(p, i){ const I = S.input, m = hyp(I.mx, I.mz), r = S.rank[i]; if (m < 0.25) return p.to !== undefined && p.to !== r && p.hold && p.pointed ? p.to : r === 0 ? 2 : 0; let best = 0, bd = -9; for (let j = 0; j < 4; j++){ if (j === r) continue; const dx = SIGN[j][0] - SIGN[r][0], dz = SIGN[j][1] - SIGN[r][1], d = (dx * I.mx + dz * I.mz) / hyp(dx, dz) / m; if (d > bd){ bd = d; best = j; } } p.pointed = true; return best; }
  function press(){ const p = P[0]; if (!p.human || p.hold || S.phase === 'point' || S.phase === 'done' || p.stun > 0) return false; if (S.phase === 'serve' && S.turn !== 0) return false; p.hold = {t: 0}; p.pointed = false; p.to = undefined; return true; }
  function release(){ const p = P[0]; if (!p.human || !p.hold) return; const c = windUp(p.hold.t), to = p.to === undefined ? pointing(p, 0) : p.to; p.hold = null; p.charge = 0; if (!strike(0, to, c)) p.pending = {to, c, t: 0.2}; }
  function you(p, i, dt){ const I = S.input, m = hyp(I.mx, I.mz), k = m > 1 ? 1 / m : 1, sp = p.speed * (p.hold ? 0 : 1) * (p.stun > 0 ? 0.25 : 1); let wx = I.mx * k * sp, wz = I.mz * k * sp; if (p.hold){ p.hold.t += dt; p.charge = windUp(p.hold.t); p.to = pointing(p, i); }
    const L = S.land; if (S.turn === i && S.phase === 'play' && L && L.top){ const d0 = hyp(X0 - L.top[0], Z0 - L.top[2]) || 1, tx = L.top[0] - (X0 - L.top[0]) / d0 * 0.3 - p.x, tz = L.top[2] - (Z0 - L.top[2]) / d0 * 0.3 - p.z, d = hyp(tx, tz); if (d > 0.05 && d < 1.7 && (m < 0.2 || p.hold)){ const v = Math.min(3.0, d * 6); wx = tx / d * v; wz = tz / d * v; } } else if (m < 0.2 && S.phase !== 'done'){ const h = W.home(S.rank[i]), dx = h[0] - p.x, dz = h[1] - p.z, d = hyp(dx, dz); if (d > 0.3){ const v = Math.min(S.phase === 'point' ? 3.6 : 2.0, d * 4); wx = dx / d * v; wz = dz / d * v; } }
    go(p, wx, wz, dt, 13); if (p.pending){ const d = p.pending; d.t -= dt; if (strike(i, d.to, d.c)) return; if (d.t <= 0){ p.pending = null; const b = S.ball; if (S.turn === i && S.phase === 'play' && S.bounces && reach(p, b, 0.9)) strike(i, d.to, Math.min(0.5, d.c), true); else { p.stun = 0.2; p.swing = 0.24; p.type = 'hit'; emit('whiff', {i}); } } } }
  const go = (p, wx, wz, dt, k) => { const a = Math.min(1, dt * k); p.vx += (wx - p.vx) * a; p.vz += (wz - p.vz) * a; p.x = cl(p.x + p.vx * dt, X0 - A - 3.2, X0 + A + 3.2); p.z = cl(p.z + p.vz * dt, Z0 - A - 3.2, Z0 + A + 3.2); }, walkTo = (p, x, z, sp, dt) => { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz), v = Math.min(sp, d * 8); if (d < 0.04) go(p, 0, 0, dt, 14); else go(p, dx / d * v, dz / d * v, dt, 13); return d; };
  const T = {};
  function planFor(p){ const b = S.ball; Object.assign(T, b); let bn = S.bounces, best = null; for (let t = 0; t < 3; t += H){ if (W.fly(T, H) && ++bn >= 2) break; if (!bn || ((t / H) | 0) % 3) continue; const h = T.y - GY; if (h < 0.10 || h > 2.1) continue; const d0 = hyp(X0 - T.x, Z0 - T.z) || 1, x = T.x - (X0 - T.x) / d0 * 0.3, z = T.z - (Z0 - T.z) / d0 * 0.3, need = hyp(x - p.x, z - p.z) / p.sk.speed + 0.07; if (need > t) continue; const sc = -Math.abs(T.vy) / 5 - Math.abs(h - 1.0) * 0.8 - t * 0.15; if (!best || sc > best.sc) best = {sc, x, z, t, b: [T.x, T.y, T.z]}; } return best; }
  function choose(p, i, serving){ const r = S.rank[i], sk = p.sk; if (rnd() < sk.err * (serving ? 0.35 : 1) * (1 + S.heat)) return {to: serving ? 2 : (r + 1 + (rnd() * 3 | 0)) % 4, c: rnd() < 0.75 ? 0.93 + rnd() * 0.07 : 0, slip: true}; if (serving) return {to: 2, c: 0.25 + sk.hard * 0.4};
    const others = [0, 1, 2, 3].filter(j => j !== r); let to = others[(rnd() * 3) | 0]; if (sk.pick === 'king' && r !== 0 && rnd() < 0.75) to = 0; else if (sk.pick === 'far'){ let bd = -1; for (const j of others){ const q = P[at(j)], f = W.spot(j, 0.7), d = hyp(q.x - f[0], q.z - f[1]) + rnd() * 1.2; if (d > bd){ bd = d; to = j; } } } return {to, c: cl(sk.hard + (rnd() - 0.5) * 0.34, 0.04, 0.78)}; }
  function auto(p, i, dt){ const sk = p.sk, b = S.ball, h = W.home(S.rank[i]); if (S.phase === 'done') return go(p, 0, 0, dt, 9); if (S.phase === 'point') return void walkTo(p, h[0], h[1], 3.0, dt);
    if (S.phase === 'serve'){ const d = walkTo(p, h[0], h[1], 3.2, dt); if (S.turn !== i) return; S.serveT += dt; if (S.serveT > 0.65 && d < 0.5 && !p.shot){ p.shot = choose(p, i, true); p.wind = 0.4; emit('wind', {i, shot: p.shot}); } if (p.wind > 0){ p.charge = 1 - p.wind / 0.4; p.type = 'hit'; p.wind -= dt; if (p.wind <= 0) strike(i, 2, p.shot.c); } return; }
    if (S.turn !== i) return void walkTo(p, h[0], h[1], sk.speed * 0.6, dt); if (p.skip) return void walkTo(p, h[0], h[1], 1.2, dt); p.think -= dt; if (p.think <= 0 && !p.shot){ p.plan = planFor(p); p.think = 0.12; if (p.plan) p.plan.at = S.time + p.plan.t; if (p.fresh){ p.fresh = false; if (rnd() < sk.late * (1 + S.heat * 1.5)){ p.skip = true; return; } } }
    const pl = p.plan; if (!pl){ const L = S.land; if (L && L.top && p.think <= 0.12) walkTo(p, L.top[0], L.top[2], sk.speed, dt); else go(p, 0, 0, dt, 9); return; } walkTo(p, pl.x, pl.z, sk.speed, dt); const left = pl.at - S.time; if (!p.shot && left < 0.34){ p.shot = choose(p, i, false); p.type = pl.b[1] - GY < 0.66 ? 'kick' : 'hit'; emit('wind', {i, shot: p.shot}); } if (p.shot) p.charge = cl(1 - left / 0.34, 0, 1); if (left <= 0.008 && !strike(i, p.shot ? p.shot.to : 0, p.shot ? p.shot.c : 0.4) && left < -0.2){ p.plan = p.shot = null; p.charge = 0; } }
  function step(dt0){ const dt = dt0 * (1.0 + 0.28 * S.heat); S.time += dt; S.slow = S.drama && S.phase === 'play' && S.time > S.drama[0] && S.time < S.drama[1] ? 0.32 : 1; P.forEach((p, i) => { if (p.swing > 0) p.swing -= dt; if (p.stun > 0) p.stun -= dt; if (p.human) you(p, i, dt); else auto(p, i, dt); });
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++){ const a = P[i], b = P[j], dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz); if (d < 0.6 && d > near0){ const g = (0.6 - d) / d / 2; a.x -= dx * g; a.z -= dz * g; b.x += dx * g; b.z += dz * g; } }
    const b = S.ball; if (S.phase === 'serve'){ const p = P[S.turn], f = front(p); b.x = p.x + f[0]; b.z = p.z + f[1]; b.y = GY + 1.0 + Math.sin(S.time * 5) * 0.03; b.vx = b.vy = b.vz = 0; S.acc = 0; } else if (b.live){ S.acc += dt; let n = 0; while (S.acc >= H && n++ < 60){ ballStep(); S.acc -= H; } } if (S.phase === 'point' && (S.pause -= dt0) <= 0) toServe(); }
  S.step = step; S.press = press; S.release = release; S.strike = strike; S.at = at; S.king = king; S.reach = reach; S.fits = fits; S.front = front; toServe(); return S; }
