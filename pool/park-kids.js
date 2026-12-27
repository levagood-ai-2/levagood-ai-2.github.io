// The kids who come to the park to play. There's a handful of them and they're wherever you are: on the playground, at the rink, on the tennis courts.
// Each place asks for a few when you get close and gives them back when you leave, so a kid is never in two places and nobody is drawn who can't be seen.
const R = Math.random, hyp = Math.hypot, pick = a => a[(R() * a.length) | 0];
// who they are: a body from the pack, how dark their skin and hair are next to it, and what they wore to the park
const WHO = [
  {name: 'Jack', cid: 'k1', tee: ['#2f7fc4', '#2b3350']}, {name: 'Nora', cid: 'k4', tee: ['#5cc7a6', '#12707a']}, {name: 'Marcus', cid: 'k2', tee: ['#f4c63d', '#1b1c22']},
  {name: 'Sami', cid: 'k1', tint: [0.72, 0.60, 0.50], hair: [0.18, 0.15, 0.14], tee: ['#d8452f', '#3a4152']}, {name: 'Ava', cid: 'k4', tint: [0.70, 0.58, 0.49], hair: [0.20, 0.15, 0.13], tee: ['#6a3fa0', '#8b8f98']}, {name: 'Theo', cid: 'k2', tint: [2.5, 2.35, 2.25], tee: ['#f4f3ee', '#2257c4']}, {name: 'Layla', cid: 'k4', tint: [0.86, 0.77, 0.70], hair: [0.17, 0.13, 0.12], tee: ['#b03a5b', '#2b3350']},
  {name: 'Leo', cid: 'k1', tint: [0.88, 0.80, 0.74], hair: [0.35, 0.26, 0.20], tee: ['#3f8f5b', '#22262c']}, {name: 'Priya', cid: 'k4', tint: [0.60, 0.48, 0.38], hair: [0.14, 0.11, 0.10], tee: ['#e8862f', '#39424e']}, {name: 'Dante', cid: 'k2', tint: [0.82, 0.74, 0.68], tee: ['#c33b5a', '#23272e']}];
export function createKids(E){ const N = {high: 10, medium: 8, low: 6}[E.tier] || 8, L = [], PLACES = [];
  function kid(i){ if (L[i]) return L[i]; const w = WHO[i % WHO.length], a = E.actorFrom({cid: w.cid, fem: w.cid > 'k2', tint: w.tint, hairTint: w.hair, gait: {}, smile: 0.5 + R() * 0.4}), g = {i, id: 'kid' + i, name: w.name, who: w, a, x: 0, y: 0, z: 0, at: null, moving: false, pl: null, wps: null, wait: R() * 2}; a.g.visible = false; L[i] = g; tee(g); return g; }
  /** what they wore to the park */
  const tee = g => { if (g.a.geared) g.a.geared(); if (!g.who.tee) return void g.a.cast.kit(null); g.a.cast.kit({tee: true, a: g.who.tee[0], b: '#ffffff', c: g.who.tee[1]}); if (E.shoes) E.shoes(g.a, g.i); };
  const put = (g, x, z, yaw = 0, y = 0) => { g.x = x; g.y = y; g.z = z; g.a.g.position.set(x, y, z); g.a.g.rotation.set(0, yaw, 0); g.wps = null; g.nudge = null; g.stuck = 0; g.prog = null; };
  /** somewhere kids play. o: {x, z, r: how close you have to be, want: how many, first: goes ahead of the others, on(kids), step(kids, dt, how far you are), off(kids)} */
  function place(o){ PLACES.push(Object.assign({kids: [], live: false, d: 1e9}, o)); return PLACES[PLACES.length - 1]; }
  const loose = p => { const a = []; for (let i = 0; i < N; i++){ const g = kid(i); if (!g.at && !(p.ok && !p.ok(g))) a.push(g); } return a; };
  /** a game needs this many. Kids come over from wherever they were */
  function need(p, n){ const most = Math.max(n, p.least || 1); for (const q of PLACES.slice().sort((a, b) => (b.d || 0) - (a.d || 0))){ if (p.kids.length + loose(p).length >= most) break; if (q !== p && q.live && !(q.busy && q.busy())) shut(q); } if (!p.live) open(p); const more = loose(p).slice(0, Math.max(0, n - p.kids.length)); more.forEach(g => { g.at = p; g.a.g.visible = true; p.kids.push(g); if (p.join) p.join(g); }); return p.kids; }
  function open(p){ const L2 = loose(p).slice(0, p.want); if (L2.length < (p.least || 1)) return false; p.live = true; p.kids = L2; L2.forEach(g => { g.at = p; g.a.g.visible = true; if (g.a.face) g.a.face.target = null; }); p.on(L2); return true; }
  function shut(p){ if (!p.live) return; p.off(p.kids); p.kids.forEach(g => { g.at = null; g.pl = null; g.a.g.visible = false; g.a.set('idle'); g.y = 0; }); p.kids = []; p.live = false; }
  /** a game's over: whoever came just to fill it out goes back to what they were doing */
  function trim(p){ while (p.live && p.kids.length > p.want){ const g = p.kids.pop(); if (p.part) p.part(g); g.at = null; g.pl = null; g.a.g.visible = false; g.a.set('idle'); g.y = 0; } }
  let t = 0, up = false; function step(dt){ if (!E.ready()) return; const m = E.me(); if ((t -= dt) <= 0){ t = 0.4; for (const p of PLACES){ p.d = Math.max(0, hyp(p.x - m.x, p.z - m.z) - (p.size || 0)); if (p.live && p.d > p.r + 14 && !(p.busy && p.busy())) shut(p); } const near = PLACES.filter(p => !p.live && p.d < p.r && !(p.closed && p.closed())).sort((a, b) => (b.first || 0) - (a.first || 0) || a.d - b.d); if (near.length){ up = true; open(near[0]); } }
    if (!up) return; for (const p of PLACES) if (p.live) p.step(p.kids, dt, p.d); }
  return {step, place, open, shut, need, trim, put, tee, kid, get all(){ return L; }, places: PLACES, n: N,
    /** they step around you, and you around them */
    push(m){ if (!up || m.y > 0.6) return; for (const g of L){ if (!g || !g.a.g.visible || g.pl || g.ghost || Math.abs(g.y - m.y) > 0.9) continue; const dx = m.x - g.x, dz = m.z - g.z, d = hyp(dx, dz); if (d < 0.44 && d > 1e-3){ m.x = g.x + dx / d * 0.44; m.z = g.z + dz / d * 0.44; } } }}; }

/** kids on a playground: on one thing, then another, then another. set: from park-yard.js. P: the playground engine (park-play.js) */
export function playgroundKids(K, P, set, E, i){ const next = () => ({k: 'play', x: set.c[0] + (R() - 0.5) * 6, z: set.c[1] + (R() - 0.5) * 6, far: set.r + 5, secs: 8 + R() * 14, speed: R() < 0.6 ? 2.9 : 1.6});
  return K.place({name: 'play' + i, x: set.c[0], z: set.c[1], size: set.r, r: 62, want: set.dome || set.r > 9 ? 3 : 2,
    on(L){ L.forEach((g, n) => { K.tee(g); const a = R() * 7, r = set.r * (0.35 + R() * 0.4); K.put(g, set.c[0] + Math.sin(a) * r, set.c[1] + Math.cos(a) * r, R() * 6); const q = E.clear(g.x, g.z); K.put(g, q[0], q[1], R() * 6); g.a.set('idle'); g.wait = n * 1.1 + R(); g.st = next(); }); },
    step(L, dt, d){ for (const g of L){ if (g.wait > 0 && !g.pl){ g.wait -= dt; g.a.set(g.cheer > 0 ? 'cheer' : 'idle'); g.cheer -= dt; g.a.tick(dt); if (g.wait <= 0) g.st = next(); continue; } if (P.npc(g, g.st, dt)){ g.wait = 0.5 + R() * 2.6; g.cheer = R() < 0.25 ? 1.4 : 0; g.a.set('idle'); g.st = next(); g.a.tick(dt); } else if (!g.pl){ g.a.tick(dt); g.long = (g.long || 0) + dt; if (g.long > 22){ g.long = 0; g.wait = 0.3; } } else g.long = 0; if (g.a.face){ const m = E.me(); g.a.face.target = hyp(m.x - g.x, m.z - g.z) < 4 ? E.head() : null; } } },
    off(L){ L.forEach(g => { if (g.pl) P.drop(g); }); }}); }
