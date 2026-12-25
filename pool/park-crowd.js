// Everybody else at the pool. Some lie in the sun, some swim laps, some keep a beach ball in the air, a line forms at the boards, kids run in the shallow end (and get whistled at).
// They notice you: they step around you, look over when you make a big splash, and cheer the good ones.
const R = Math.random, TAU = Math.PI * 2, pick = a => a[(R() * a.length) | 0], angTo = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export function createCrowd(E){      // E: what the park lends us (see the call in park3d.html)
  const {THREE, CAST, TIER, X, Z, S} = E, G = [], N = {high: 27, medium: 11, low: 5}[TIER.name]; let ready = false, ball = null;
  // the same swimmer in another color: how far each channel has to move from the color they were painted
  const WORE = {p2: '#1f5fa8', p3: '#d07a26', p4: '#2a86a0', p5: '#b03a5c', k1: '#2f7fc4'}, ca = new THREE.Color(), cb = new THREE.Color(), dyed = (id, to) => { if (!to || !WORE[id]) return undefined; ca.set(WORE[id]); cb.set(to); return ['r', 'g', 'b'].map(k => Math.min(7, cb[k] / Math.max(0.015, ca[k]))); };
  const add = (cid, o = {}) => { const m = /^(p[1238]|p9|k[12]|gm\d)$/.test(cid), a = E.actorFrom({cid, fem: !m, cloth: dyed(cid, o.cloth), tint: o.tint, hairTint: o.hair, gait: {}, smile: 0.35 + R() * 0.4}); const g = Object.assign({a, cid, x: 0, y: 0, z: 0, yaw: 0, t: R() * 9, phase: 0, kid: cid[0] === 'k', cheerT: 0, lookT: 0}, o); G.push(g); a.g.visible = true; return g; };
  const put = (g, x, z, yaw, y = 0) => { g.x = x; g.z = z; g.y = y; g.yaw = yaw; g.a.g.position.set(x, y, z); g.a.g.rotation.y = yaw; };
  // ---- who is here today, most important first: a small machine stops partway down the list
  const L = E.loungers, CAST_LIST = [
    () => { const g = add('p2', {kind: 'lap', lane: 193, speed: 1.15}); put(g, X(230), Z(193), Math.PI / 2, 0); g.dir = 1; },
    () => { const g = add('p4', {kind: 'recline', arm: 1}); lie(g, L[13]); },
    () => { const g = add('k1', {kind: 'play'}); put(g, X(356), Z(212), 1); },
    () => { const g = add('p8', {kind: 'walk', i: 0, dir: 1, off: 0.0}); put(g, X(LOOP[0][0]), Z(LOOP[0][1]), 0); g.mate = null; },
    () => { const g = add('p3', {kind: 'recline', arm: 2}); lie(g, L[16]); },
    () => { const g = add('p6', {kind: 'walk', i: 0, dir: 1, off: 0.75}); put(g, X(LOOP[0][0]) + 0.7, Z(LOOP[0][1]), 0); },
    () => { const g = add('p2', {kind: 'ball', at: [X(262), Z(262)], tint: [0.62, 0.50, 0.42], cloth: '#2c8f6e'}); stand(g); },
    () => { const g = add('p3', {kind: 'ball', at: [X(276), Z(270)], cloth: '#c0392b'}); stand(g); },
    () => { const g = add('p5', {kind: 'ball', at: [X(266), Z(280)]}); stand(g); ball = makeBall(); },
    () => { const g = add('k2', {kind: 'play'}); put(g, X(364), Z(196), 2); },
    () => { const g = add('p1', {kind: 'chat', grp: 0, turn: 0}); put(g, X(306), Z(328), 0.9); },
    () => { const g = add('p7', {kind: 'chat', grp: 0, turn: 1}); put(g, X(310.5), Z(330.5), -1.9); },
    () => { const g = add('p2', {kind: 'diver', board: [164, 118, 150, 1], cloth: '#7a2fa0'}); put(g, X(104), Z(164), Math.PI / 2); g.step = 'queue'; g.wait = 4; },
    () => { const g = add('p9', {kind: 'chat', grp: 1, turn: 0}); put(g, X(381), Z(66), Math.PI); g.counter = 1; },
    () => { const g = add('p4', {kind: 'edge', cloth: '#2f62a0'}); edge(g, 213.5, 170, Math.PI / 2); },
    () => { const g = add('p5', {kind: 'edge', cloth: '#a83c40', tint: [0.72, 0.66, 0.62]}); edge(g, 213.5, 174, Math.PI / 2); },
    () => { const g = add('p5', {kind: 'recline', arm: 0, cloth: '#7c3f92'}); lie(g, L[9]); },
    () => { const g = add('k3', {kind: 'chat', grp: 2, turn: 0}); put(g, X(395), Z(190), -1.4); },
    () => { const g = add('p3', {kind: 'diver', board: [216, 112, 156, 3], cloth: '#1d6fb8', tint: [2.3, 2.5, 2.7]}); put(g, X(102), Z(212), Math.PI / 2); g.step = 'queue'; g.wait = 9; },
    () => { const g = add('p2', {kind: 'recline', arm: 1, cloth: '#d9b13b', tint: [0.80, 0.72, 0.66]}); lie(g, L[1]); },
    // out in the park, on the paths: people who aren't here for the pool at all
    ...['p1', 'p6', 'p9', 'p7', 'p8', 'k3', 'p6'].map((cid, n) => () => { const P = (E.paths || []).filter(l => l.length > 8); if (!P.length) return; const line = P[(n * 5 + 2) % P.length], i = Math.floor(line.length * ((n * 0.37 + 0.2) % 0.9)), g = add(cid, {kind: 'stroll', line, i, dir: n % 2 ? 1 : -1, pace: 1.12 + (n % 3) * 0.14, tint: n === 6 ? [0.62, 0.52, 0.45] : undefined, hair: n === 6 ? [0.3, 0.25, 0.2] : undefined}); put(g, line[i][0], line[i][1], 0); })];
  // once around both pools, clear of the chairs and the stands
  const LOOP = [[194, 106], [194, 262], [196, 307], [300, 307], [319.5, 300], [319.5, 106], [300, 103], [210, 103]];
  const lie = (g, l) => { if (!l) return; g.a.recl = g.arm || 0; put(g, l.x + Math.sin(l.yaw) * -0.26, l.z + Math.cos(l.yaw) * -0.26, l.yaw, 0); g.a.set('recline'); }, stand = g => put(g, g.at[0], g.at[1], 0, -1.26 + (g.kid ? 0.2 : 0)), edge = (g, u, v, yaw) => { put(g, X(u) - Math.sin(yaw) * 0.10, Z(v) - Math.cos(yaw) * 0.10, yaw, 0.045); g.a.set('edge'); };
  function makeBall(){ const m = E.beachBall(0.19); m.userData.dyn = true; E.scene.add(m); return {m, t: 0, T: 1.2, from: null, to: null, x: 0, y: 0, z: 0}; }
  const face = (g, yaw, dt, k = 6) => { g.yaw += angTo(g.yaw, yaw) * Math.min(1, dt * k); g.a.g.rotation.y = g.yaw; }, walkTo = (g, x, z, v, dt, st) => { const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz); if (d < 0.12){ return true; } const s = Math.min(d, v * dt); let ax = dx / d, az = dz / d; const m = E.me(), mx = m.x - g.x, mz = m.z - g.z, md = Math.hypot(mx, mz); if (md < 1.1 && md > 0.01 && mx * ax + mz * az > 0){ const side = Math.sign(ax * mz - az * mx) || 1; const w = (1.1 - md) * 1.3; ax += az * side * w; az -= dx / d * side * w; const n = Math.hypot(ax, az); ax /= n; az /= n; } g.x += ax * s; g.z += az * s; face(g, Math.atan2(ax, az), dt); g.a.set(st || (v > 2.6 ? 'run' : v > 1.7 ? 'jog' : 'walk')); return false; };
  const lookAt = (g, p) => { if (g.a.face) g.a.face.target = p; }, tmp = new THREE.Vector3();
  const K = {
    recline(g, dt){ g.a.set('recline'); },
    edge(g, dt){ g.a.set('edge'); if (R() < dt * 1.3) E.water.poke(g.x + Math.sin(g.yaw) * 0.55 + (R() - 0.5) * 0.3, g.z + Math.cos(g.yaw) * 0.55 + (R() - 0.5) * 0.3, 0.16, -0.010, 0.03); },
    chat(g, dt){ const b = Math.floor((g.t + g.turn * 5.5) / 5.5) % 2; g.a.set(g.counter && b ? 'idle' : b ? 'listen' : 'talk'); },
    walk(g, dt){ const p = LOOP[g.i], x = X(p[0]) + g.off * 0.7, z = Z(p[1]) + g.off * 0.5; if (g.pause > 0){ g.pause -= dt; g.a.set('idle'); return; } if (walkTo(g, x, z, 1.22, dt)){ g.i = (g.i + g.dir + LOOP.length) % LOOP.length; if (g.off === 0 && R() < 0.2) G.forEach(q => { if (q.kind === 'walk') q.pause = 3 + R() * 4; }); } },
    stroll(g, dt){ const l = g.line, p = l[g.i], q = l[Math.max(0, Math.min(l.length - 1, g.i + g.dir))], dx = q[0] - p[0], dz = q[1] - p[1], d = Math.hypot(dx, dz) || 1, o = 0.55 * g.dir; if (walkTo(g, p[0] - dz / d * o, p[1] + dx / d * o, g.pace, dt)){ g.i += g.dir; if (g.i >= l.length || g.i < 0){ g.dir *= -1; g.i += g.dir * 2; g.i = Math.max(0, Math.min(l.length - 1, g.i)); } } },
    lap(g, dt){ const x0 = X(213.5) + 0.75, x1 = X(297) - 0.75; g.x += g.dir * g.speed * dt; g.y += (g.a.floatY - g.y) * Math.min(1, dt * 4); const end = g.dir > 0 ? g.x >= x1 : g.x <= x0; if (end){ g.dir *= -1; E.splash(g.x, g.z, true, 0.9); g.z = Z(g.lane + (g.dir > 0 ? 0.6 : -0.6)); } face(g, g.dir > 0 ? Math.PI / 2 : -Math.PI / 2, dt, 5); g.a.set('swim'); g.k = (g.k || 0) + dt; if (g.k > 0.46){ g.k = 0; E.splash(g.x - g.dir * 0.75, g.z + (R() - 0.5) * 0.3, true, 0.42); E.water.poke(g.x + g.dir * 0.6, g.z, 0.22, -0.02, 0.05); } },
    ball(g, dt){ g.y = -1.26 + Math.sin(g.t * 2.1) * 0.02 + (g.hop > 0 ? Math.sin(g.hop / 0.35 * Math.PI) * 0.16 : 0); if (g.hop > 0) g.hop -= dt; const to = ball && ball.to === g; g.a.set(g.hit > 0 ? 'set' : to ? 'set' : 'idle'); if (g.hit > 0) g.hit -= dt; if (ball) face(g, Math.atan2(ball.x - g.x, ball.z - g.z), dt, 4); if (R() < dt * 2.4) E.water.poke(g.x + (R() - 0.5) * 0.4, g.z + (R() - 0.5) * 0.4, 0.24, -0.010, 0.02); },
    play(g, dt){ if (g.pause > 0){ g.pause -= dt; if (g.do === 'hop'){ g.vy = (g.vy === undefined ? 3.2 : g.vy) - 11 * dt; g.hy = Math.max(0, (g.hy || 0) + g.vy * dt); if (g.hy === 0 && g.vy < 0){ E.splash(g.x, g.z, true, 1.3); g.vy = 3.0 + R(); } g.a.set(g.hy > 0.04 ? 'jump' : 'cheer'); } else g.a.set(g.do === 'splash' ? 'cheer' : 'idle'); if (g.do === 'splash' && R() < dt * 5) E.splash(g.x + Math.sin(g.yaw) * 0.6, g.z + Math.cos(g.yaw) * 0.6, true, 1.0); }
      else { g.hy = 0; if (!g.goal){ const r = 0.30 + R() * 0.58, a = (R() - 0.5) * 2.5; g.goal = [X(335 + Math.cos(a) * 52.6 * r), Z(208 + Math.sin(a) * 62.4 * r)]; g.v = R() < 0.6 ? 2.3 : 1.2; } if (walkTo(g, ...g.goal, g.v, dt)){ g.goal = null; g.pause = 1.5 + R() * 4; g.do = pick(['hop', 'splash', 'idle', 'hop']); g.vy = 3; } g.k = (g.k || 0) + dt; if (g.k > (g.v > 2 ? 0.24 : 0.5)){ g.k = 0; E.splash(g.x, g.z, true, g.v > 2 ? 0.75 : 0.35); } }
      g.y = -E.zeroDepth(g.x, g.z) + (g.hy || 0); },
    diver(g, dt){ const [by, base, tip, h] = g.board, D = E.dive, bx = X(base), bz = Z(by), T = X(tip) - 0.12, q = g.step; g.st = (g.st || 0) + dt;
      if (q === 'queue'){ g.a.set('idle'); face(g, Math.PI / 2, dt); g.wait -= dt; if (g.wait <= 0 && !E.boardBusy(by)){ g.step = 'to'; } }
      else if (q === 'to'){ if (walkTo(g, bx - 0.55, bz, 1.25, dt)){ g.step = 'up'; g.st = 0; } }
      else if (q === 'up'){ const n = h * 0.85, u = Math.min(1, g.st / n); face(g, Math.PI / 2, dt); g.a.set('climb'); g.x = bx - 0.45 + u * 0.4; g.y = u * h; if (u >= 1){ g.step = 'out'; g.st = 0; } }
      else if (q === 'out'){ g.y = h; if (walkTo(g, T, bz, 1.05, dt)){ g.step = 'set'; g.st = 0; g.style = pick(h > 2 ? ['pencil', 'front', 'dive', 'cannon', 'dive'] : ['cannon', 'front', 'dive', 'cannon']); } }
      else if (q === 'set'){ const J = D.JUMPS[g.style]; g.a.set('idle'); g.y = h - Math.max(0, Math.sin(Math.max(0, g.st - 0.9) * 9)) * 0.08; if (g.st > 1.35){ g.vy = J.vy * 0.92; g.vx = 2.3; g.step = 'fly'; g.st = 0; g.D = {style: g.style, t: 0, T: (g.vy + Math.sqrt(g.vy * g.vy + 2 * D.G * h)) / D.G, dir: Math.PI / 2}; E.spring(by); } }
      else if (q === 'fly'){ g.D.t += dt; g.vy -= D.G * dt; g.y += g.vy * dt; g.x += g.vx * dt; g.a.set(D.divePose(g.D)); D.pivotPitch(g.a, g.x, g.y, g.z, g.yaw, D.diveRot(g.D), g.a.hipM || 0.9); g.free = true; if (g.y < (D.JUMPS[g.style].head ? -0.15 : -0.5) && g.vy < 0){ g.free = false; g.a.g.rotation.x = 0; const J = D.JUMPS[g.style]; E.bigSplash(g.x, g.z, J.power * 0.95, g.style === 'cannon' ? 'cannon' : J.head ? 'pencil' : J.rot ? 'flip' : g.style); g.step = 'under'; g.st = 0; E.bubbles(g.x, -1.0, g.z, 8); } }
      else if (q === 'under'){ const u = g.st; g.a.set('tread'); g.y = u < 0.35 ? -0.5 - 1.3 * u / 0.35 : -1.8 + (1.8 + g.a.treadY) * Math.min(1, (u - 0.35) / 0.8); if (u > 1.4) g.step = 'swim'; }
      else if (q === 'swim'){ const tx = X(181.5) - 0.7, tz = Z(140), dx = tx - g.x, dz = tz - g.z, d = Math.hypot(dx, dz); g.y += (g.a.floatY - g.y) * Math.min(1, dt * 3); g.a.set('swim'); g.k = (g.k || 0) + dt; if (g.k > 0.5){ g.k = 0; E.splash(g.x - Math.sin(g.yaw) * 0.7, g.z - Math.cos(g.yaw) * 0.7, true, 0.4); } if (d < 0.25){ g.step = 'ladder'; g.st = 0; g.y0 = g.y; } else { const s = Math.min(d, 1.1 * dt); g.x += dx / d * s; g.z += dz / d * s; face(g, Math.atan2(dx, dz), dt, 3); } }
      else if (q === 'ladder'){ const u = Math.min(1, g.st / 1.6); g.a.set('climb'); face(g, Math.PI / 2, dt); g.x = X(181.5) - 0.7 + 1.35 * Math.max(0, (u - 0.35) / 0.65); g.y = g.a.treadY * (1 - Math.min(1, u / 0.8)); if (u >= 1){ g.y = 0; g.wet = 1; g.step = 'back'; g.w = 0; } }
      else { const W = [[187, 128], [187, 101], [106, 101], [h > 2 ? 102 : 104, by]]; g.y = 0; if (R() < dt * 5) E.deck.wet(g.x + (R() - 0.5) * 0.2, g.z + (R() - 0.5) * 0.2, 0.13, 0.75); if (walkTo(g, X(W[g.w][0]), Z(W[g.w][1]), 1.3, dt)){ g.w++; if (g.w >= W.length){ g.step = 'queue'; g.wait = 5 + R() * 14; } } } }
  };
  function ballStep(dt){ if (!ball) return; const P = G.filter(g => g.kind === 'ball'); if (P.length < 2) return; const H = g => [g.x + Math.sin(g.yaw) * 0.2, g.y + g.a.height + 0.28, g.z + Math.cos(g.yaw) * 0.2]; if (!ball.to){ ball.from = H(P[0]); ball.to = P[1]; ball.last = P[0]; ball.t = 0; ball.T = 1.5; }
    ball.t += dt; const u = Math.min(1, ball.t / ball.T), b = H(ball.to), a = ball.from; ball.x = a[0] + (b[0] - a[0]) * u; ball.z = a[2] + (b[2] - a[2]) * u; ball.y = a[1] + (b[1] - a[1]) * u + 4 * u * (1 - u) * (1.5 + (ball.k || 0)); ball.m.position.set(ball.x, ball.y, ball.z); ball.m.rotation.x += dt * 2.2; ball.m.rotation.z += dt * 1.1;
    if (u >= 1){ const g = ball.to; g.hit = 0.35; g.hop = 0.35; E.splash(g.x, g.z, true, 0.7); const next = pick(P.filter(q => q !== g)); ball.from = b; ball.last = g; ball.to = next; ball.t = 0; ball.k = R() * 0.8; ball.T = 1.45 + ball.k * 0.25; const d = Math.hypot(g.x - E.me().x, g.z - E.me().z); if (d < 18) E.sfx('tap', Math.max(0.1, 0.6 - d / 30)); } }
  // ---- somebody's playing something: the ones who can get there come over, stand along the side, and watch ----
  let show = null, at = null; const CAN = {walk: 1, chat: 1, play: 1};
  function watch(w){ show = w; if (!w){ at = null; G.forEach(g => { if (g.sh) g.sh.st = 'back'; }); return; } const free = w.spots.slice(), who = G.filter(g => CAN[g.kind] && !g.counter && !g.sh).map(g => ({g, d: Math.hypot(g.x - w.spots[0][0], g.z - w.spots[0][1])})).sort((a, b) => a.d - b.d); G.forEach(g => { if (g.sh) free.splice(0, 1); });
    who.forEach(({g, d}, i) => { if (!free.length || d > 75) return; free.sort((a, b) => Math.hypot(a[0] - g.x, a[1] - g.z) - Math.hypot(b[0] - g.x, b[1] - g.z)); const s = free.shift(); g.sh = {x: s[0], z: s[1], st: 'go', wait: i * 0.8, home: [g.x, g.z, g.yaw], v: g.kid ? 3.0 : 2.3}; }); }
  function watching(g, dt){ const w = g.sh; g.y = E.zeroDepth && E.inZero && E.inZero(g.x, g.z) ? -E.zeroDepth(g.x, g.z) : 0; g.free = false;
    if (w.st === 'go'){ if ((w.wait -= dt) > 0){ g.a.set('idle'); if (at) face(g, Math.atan2(at[0] - g.x, at[2] - g.z), dt, 4); return; } if (walkTo(g, w.x, w.z, w.v, dt)) w.st = 'see'; }
    else if (w.st === 'see'){ if (at) face(g, Math.atan2(at[0] - g.x, at[2] - g.z), dt, 3.5); if (g.cheerT > 0) g.cheerT -= dt; g.a.set(g.cheerT > 0 ? 'cheer' : 'idle'); }
    else if (walkTo(g, w.home[0], w.home[1], 1.5, dt)){ g.sh = null; g.yaw = w.home[2]; g.a.g.rotation.y = g.yaw; if (g.kind === 'walk') g.pause = 0; } }
  const seen = () => G.filter(g => g.sh && g.sh.st === 'see');
  const api = {G, get ready(){ return ready; }, count(n){ const L = seen(); if (!L.length || !E.pop) return; for (let i = 0; i < Math.min(2, L.length); i++){ const g = pick(L); E.pop(n + '!', g.x, g.a.height + 0.35, g.z); } if (n >= 8) api.cheerAll(0.25); }, watch,
    /** where everybody watching should be looking */
    looking(p){ at = p; }, cheerAll(k){ seen().forEach(g => { if (R() < 0.3 + k * 0.7) g.cheerT = 0.6 + R() * 1.6 * k + 0.4; }); },
    async start(){ if (!CAST) return; await CAST.crowd(); for (let i = 0; i < Math.min(N, CAST_LIST.length); i++){ CAST_LIST[i](); if (!E.rush) await new Promise(r => setTimeout(r, 160)); } ready = true; },
    /** you made a splash worth looking at */
    react(x, z, good){ for (const g of G){ const d = Math.hypot(g.x - x, g.z - z); if (d > 26) continue; g.lookT = 1.6 + R() * 1.6; if (good > 0.6 && R() < good * 0.75 && d < 22) g.cheerT = 0.5 + R() * 0.5 + 1.5; } },
    /** they don't walk through you, and you don't walk through them */
    push(m){ if (m.y < -0.4) return; for (const g of G){ if (g.kind === 'recline' || g.kind === 'edge' || g.kind === 'lap' || Math.abs(g.y - m.y) > 0.9) continue; const dx = m.x - g.x, dz = m.z - g.z, d = Math.hypot(dx, dz); if (d < 0.46 && d > 1e-3){ m.x = g.x + dx / d * 0.46; m.z = g.z + dz / d * 0.46; } } },
    near(x, z, r){ let b = null, bd = r; for (const g of G){ const d = Math.hypot(g.x - x, g.z - z); if (d < bd){ bd = d; b = g; } } return b; },
    step(dt){ if (!G.length) return; ballStep(dt); const m = E.me(), hd = E.head(); for (const g of G){ g.t += dt; g.lookT -= dt; if (g.sh){ watching(g, dt); if (!g.free) g.a.g.position.set(g.x, g.y, g.z); if (g.a.cast) g.a.cast.wet(g.y < -0.1 ? 1 : g.wet || 0); if (g.a.face) g.a.face.target = at ? tmp.set(at[0], at[1], at[2]).clone() : null; g.a.tick(dt); continue; } const c = g.cheerT > 0 && ['chat', 'walk', 'play', 'ball'].includes(g.kind); if (g.cheerT > 0) g.cheerT -= dt; if (c){ g.a.set('cheer'); face(g, Math.atan2(m.x - g.x, m.z - g.z), dt, 5); } else K[g.kind](g, dt);
        if (!g.free) g.a.g.position.set(g.x, g.y, g.z); if (g.wet > 0) g.wet = Math.max(0, g.wet - dt / 60); if (g.a.cast) g.a.cast.wet(g.y < -0.1 ? 1 : g.wet || 0); const d = Math.hypot(m.x - g.x, m.z - g.z); if (g.a.face){ const pal = g.kind === 'chat' && !g.counter ? G.find(q => q !== g && q.grp === g.grp) : null; if (g.lookT > 0 || (d < 3.2 && g.kind !== 'lap')) g.a.face.target = hd; else if (g.kind === 'ball' && ball) g.a.face.target = tmp.set(ball.x, ball.y, ball.z).clone(); else if (pal && pal.a.head) g.a.face.target = pal.a.head.getWorldPosition(new THREE.Vector3()); else g.a.face.target = null; } g.a.tick(dt); } }};
  return api;
}
