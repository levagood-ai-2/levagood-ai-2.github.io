// The lounge chairs. Walk up to a free one and sit: over to the side of it, down on the edge, feet up, lean back. Moving gets you up again.
// The family uses them too: on their own, next to you when you're already in one, and when you ask. The body itself is the `lounge` pose in park-moves.js.
const hyp = Math.hypot, PI = Math.PI, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = v => { v = cl(v); return v * v * (3 - 2 * v); }, turn = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; }, one = a => a[(Math.random() * a.length) | 0];
const DOWN = 1.75, REACH = 1.0;      // seconds from standing to leaned back; how close you have to be to sit
const TALKY = {idle: 1, talk: 1, listen: 1, cheer: 1, sing: 1, sit: 1, lawn: 1, lounge: 1};
const HELLO = {em: ['Okay, two minutes. Then I\'m cannonballing.', 'Scoot over. Just kidding, I\'ll take this one.', 'My legs are done. Wake me up for adult swim.'], mel: ['That cloud looks like a catfish. Look. With the whiskers.', 'This is my favorite thing to do besides fishing.', 'Can we just sit here all day?'], hunt: ['I can sit still for two minutes. Time me.', 'This is where the grown-ups go. I get it now.', 'Want to hear an Eagles fact while we\'re just sitting here?'], yen: ['Finally. My feet have been asking for this.', 'This is nice. Nobody needs a snack for one whole minute.', 'Mind if I sit with you?'], leva: ['I don\'t get tired. I do like the view.', 'Two minutes. The water can watch itself. It can\'t, but two minutes.', 'So this is what everybody sees from here. Nice.']};
/** E: {CHAIR: its measurements, fit(actor): theirs, me, chairs, player(), who(), npcs, byId, inPool, solids, trunks, walls, move(n, to, dt, speed, stop), plan(n, steps, doing), say(n, text), sfx, hint, credit, event, chatting(n), family: [ids]} */
export function createLounge(E){
  const me = E.me, L = E.chairs, CHAIR = E.CHAIR, loungeFit = E.fit, HALF = CHAIR.wide / 2; L.forEach((l, i) => { l.i = i; l.s = Math.sin(l.yaw); l.c = Math.cos(l.yaw); l.by = l.by || null; l.ways = null; });
  const at = (l, a, b) => [l.x + l.c * a + l.s * b, l.z - l.s * a + l.c * b], local = (l, x, z) => { const dx = x - l.x, dz = z - l.z; return [l.c * dx - l.s * dz, l.s * dx + l.c * dz]; };
  // is there room for somebody's feet here? not in a table, a cooler, the next chair or the fence
  function free(l, x, z, r){ if (E.inPool(x, z)) return false; const N = E.around(x, z); for (const t of N.t) if (Math.abs(t[0] - x) < 1.5 && hyp(t[0] - x, t[1] - z) < t[2] + r) return false; for (const q of N.s){ if (x < q[0] - r || x > q[2] + r || z < q[1] - r || z > q[3] + r) continue; if (l.x > q[0] && l.x < q[2] && l.z > q[1] && l.z < q[3]) continue; return false; }
    for (const s of N.w){ const vx = s[2] - s[0], vz = s[3] - s[1], q = vx * vx + vz * vz || 1, t = cl(((x - s[0]) * vx + (z - s[1]) * vz) / q); if (hyp(s[0] + vx * t - x, s[1] + vz * t - z) < r + 0.06) return false; } return true; }
  // which side you can get on from, and how far down the seat: tables and coolers stand next to some of them
  function ways(l){ if (l.ways) return l.ways; const W = l.ways = {}; for (const sd of [1, -1]){ W[sd] = null; for (const b of [0, 0.07, -0.05, 0.14, 0.21, 0.28, 0.35, 0.42, 0.50, 0.58, 0.66, 0.74]) if ([[0.52, -0.17], [0.52, 0.17], [0.70, -0.15], [0.70, 0.15]].every(p => { const q = at(l, sd * p[0], b + p[1]); return free(l, q[0], q[1], 0.05); })){ W[sd] = b; break; } } return W; }
  function sideFor(l, a){ const W = ways(l), s = a >= 0 ? 1 : -1, bad = q => W[q] === null ? 9 : Math.abs(W[q]) > 0.36 ? 1 : 0; return bad(s) <= bad(-s) ? s : -s; }
  const vacant = l => !l.by && (ways(l)[1] !== null || ways(l)[-1] !== null);
  /** the free chair you're standing at, if any */
  function near(x, z){ let best = null, bd = REACH; for (const l of L){ if (Math.abs(l.x - x) > 2.4 || Math.abs(l.z - z) > 2.4 || !vacant(l)) continue; const [a, b] = local(l, x, z), d = hyp(Math.max(0, Math.abs(a) - HALF), Math.max(0, b - 1.0, -0.93 - b)); if (d < bd){ bd = d; best = l; } } return best ? {l: best, d: bd} : null; }
  // ---------------- one person and one chair ----------------
  function make(l, r, n, x, z, yaw){ const [a, b] = local(l, x, z), sd = sideFor(l, a), b0 = ways(l)[sd] || 0, f = loungeFit(r), S = {l, r, n, side: sd, b0, f, k: 'walk', T: 0, on: 0, yaw, path: [], next: 14 + Math.random() * 12, tagY: null}; l.by = n || 'me';
    const st = sd * (0.12 + f.knee); if (a * sd < -0.05 || (Math.abs(a) < HALF + 0.05 && b > 0.9)){ if (a * sd < -0.05 && b < 1.1) S.path.push([-sd * 0.72, 1.22]); S.path.push([sd * 0.60, 1.20]); } else if (b < -0.55) S.path.push([sd * 1.02, Math.min(-0.62, b)], [sd * 1.02, b0]); S.path.push([st, b0]);
    const w = Math.sin(CHAIR.lean), v = Math.cos(CHAIR.lean), h = at(l, 0, CHAIR.hinge); r.lg = {s: 0, u: 0, b: 0, side: sd, top: Math.random() < 0.5 ? 1 : -1, x: 1, arm: r.robot ? 1 : 0, ak: r.robot ? 1 : 0, talk: 0, talkT: 0, lift: l.towel ? 0.012 : 0, wall: [h[0], CHAIR.deck + CHAIR.seat, h[1], l.s * w, v, l.c * w]}; r.gest = null;
    if (n && n.tag){ S.tagY = n.tag.position.y; } return S; }
  function put(S, x, z, yaw){ S.x = x; S.z = z; S.yaw = yaw; if (S.n){ S.n.x = x; S.n.z = z; S.n.y = 0; S.r.g.position.set(x, 0, z); S.r.g.rotation.set(0, yaw, 0); } else { me.x = x; me.z = z; me.y = 0; me.vx = me.vz = me.vy = 0; me.face = yaw; } }
  // somewhere between standing (0) and leaned back (DOWN)
  function lay(S){ const l = S.l, G = S.r.lg, T = S.T, s = ease(T / 0.62), u = ease((T - 0.50) / 0.72), b = ease((T - 1.02) / 0.73), out = l.yaw + S.side * PI / 2, p = at(l, S.side * (0.12 + S.f.knee * (1 - s)) * (1 - u), S.b0 + (S.f.sit - S.b0) * u); G.s = s; G.u = u; G.b = b; put(S, p[0], p[1], out + turn(out, l.yaw) * u); if (S.tagY !== null) S.n.tag.position.y = S.tagY * (1 - 0.40 * ease(T / DOWN)); }
  function done(S){ if (S.l.by === (S.n || 'me')) S.l.by = null; S.r.lg = null; S.r.yap = 0; S.k = 'done'; if (S.tagY !== null) S.n.tag.position.y = S.tagY; if (S.n){ if (S.n.lg === S) S.n.lg = null; } else if (me.lg === S) me.lg = null; }
  /** one frame of it. Says true when they're up and out of it */
  function step(S, dt){ const G = S.r.lg; if (!G){ done(S); return true; } const l = S.l;
    if (S.k === 'walk'){ let go = dt * (S.n ? 1.6 : 2.3), [a, b] = local(l, S.x === undefined ? (S.n ? S.n.x : me.x) : S.x, S.z === undefined ? (S.n ? S.n.z : me.z) : S.z), yaw = S.yaw; while (S.path.length && go > 0){ const q = S.path[0], d = hyp(q[0] - a, q[1] - b); if (d <= go){ [a, b] = q; go -= d; S.path.shift(); } else { a += (q[0] - a) / d * go; b += (q[1] - b) / d * go; go = 0; } if (d > 0.02){ const w0 = at(l, a, b), w1 = at(l, q[0] * 2 - a, q[1] * 2 - b); if (d > go + 0.01) yaw += turn(yaw, Math.atan2(w1[0] - w0[0], w1[1] - w0[1])) * Math.min(1, dt * 12); } } const p = at(l, a, b); put(S, p[0], p[1], yaw); S.r.set('walk'); if (!S.path.length){ S.k = 'turn'; S.t = 0; } return false; }
    if (S.k === 'turn'){ S.t += dt; const out = l.yaw + S.side * PI / 2, d = turn(S.yaw, out); put(S, S.x, S.z, S.yaw + d * Math.min(1, dt * 11)); S.r.set('lounge'); if (Math.abs(d) < 0.12 || S.t > 0.5){ S.k = 'in'; S.T = 0; E.sfx('step', 0.8); } return false; }
    if (S.k === 'in'){ const T0 = S.T; S.T = Math.min(DOWN, S.T + dt); if (T0 < 0.5 && S.T >= 0.5 && close(S)) E.sfx('land', 0.45); if (T0 < 1.6 && S.T >= 1.6 && close(S)) E.sfx('tick', 0.5); lay(S); S.r.set('lounge'); if (S.T >= DOWN) S.k = 'on'; }
    else if (S.k === 'on'){ S.on += dt; lay(S); S.r.set('lounge'); fidget(S, dt); }
    else if (S.k === 'out'){ const x0 = G.x; G.x = Math.max(0, x0 - dt * 4); S.T = Math.max(0, S.T - dt * (S.n ? 1.25 : 1.7)); lay(S); S.r.set('lounge'); if (S.T <= 0){ S.k = 'away'; S.t = 0; } }
    else if (S.k === 'away'){ S.t += dt; const a0 = 0.12 + S.f.knee, a1 = HALF + 0.375, u = cl(S.t / Math.max(0.08, (a1 - a0) / 1.6)), p = at(l, S.side * (a0 + Math.max(0, a1 - a0) * u), S.b0); put(S, p[0], p[1], S.yaw); S.r.set('walk'); if (u >= 1){ done(S); S.r.set('idle'); return true; } }
    // helping the words along with a hand
    G.talkT = Math.max(0, G.talkT - dt); G.talk += ((G.talkT > 0 ? 1 : 0) - G.talk) * Math.min(1, dt * 5); S.r.yap = G.talkT > 0.25 ? 1 : 0; return false; }
  /** already in it when you get here */
  function lie(n, l){ if (!l || l.by) return false; const p = at(l, 1.0, 0), S = make(l, n.a, n, p[0], p[1], l.yaw); S.path.length = 0; S.T = DOWN; S.k = 'on'; n.lg = S; lay(S); n.a.set('lounge'); return true; }
  const close = S => !S.n || hyp(S.x - me.x, S.z - me.z) < 9;
  // nobody lies perfectly still: cross them the other way, put a hand behind the head, take it back down
  function fidget(S, dt){ const G = S.r.lg; if (S.sw){ S.sw += dt; const u = S.sw / 1.1; G.x = u < 0.5 ? 1 - ease(u * 2) : ease(u * 2 - 1); if (u >= 0.5 && !S.did){ S.did = true; G.top = -G.top; } if (u >= 1){ S.sw = 0; S.did = false; G.x = 1; } } else if (S.on > S.next){ S.next = S.on + 13 + Math.random() * 16; if (S.r.robot && Math.random() < 0.5) S.ak = S.ak === 0 ? 1 : 0; else S.sw = 0.0001; } if (S.ak !== undefined) G.ak += (S.ak - G.ak) * Math.min(1, dt * 3.2); }
  // ---------------- you ----------------
  function sit(l){ if (me.lg || !l || !vacant(l)) return false; const S = make(l, E.player(), null, me.x, me.z, me.face); me.lg = S; S.x = me.x; S.z = me.z; S.t0 = 0; E.sat(S); return true; }
  function up(then){ const S = me.lg; if (!S) return false; if (then) S.then = then; if (S.k === 'walk' || S.k === 'turn'){ done(S); return true; } if (S.k !== 'out' && S.k !== 'away') S.k = 'out'; return true; }
  /** every frame while you're in one. L: how hard you're pushing the stick */
  function mine(dt, push, jump){ const S = me.lg; if (!S) return; S.t0 += dt; if (push < 0.15) S.armed = true; if (jump || (push > 0.45 && (S.armed || S.on > 1.2))) up(); if (!me.lg) return; const then = S.then; if (step(S, dt)){ if (then) then(); return; }
    if (S.k === 'on'){ if (!S.told){ S.told = 1; E.credit('sit'); E.event && E.event(); } if (S.on > 5 && !S.asked && !E.busy()){ S.asked = true; if (Math.random() < 0.8) company(S); } } }
  // somebody who isn't doing anything comes and takes the one next to you
  function company(S){ const l = spot(S.l.x, S.l.z, 4.6); if (!l) return; const n = E.family.map(id => E.byId[id]).filter(o => ok(o) && hyp(o.x - me.x, o.z - me.z) < 38).sort((a, b) => hyp(a.x - me.x, a.z - me.z) - hyp(b.x - me.x, b.z - me.z))[0]; if (!n) return; E.plan(n, [{k: 'lounge', near: 1, secs: 45, hello: 1}], 'coming to sit with you'); }
  const ok = o => o && !o.played && !o.rb && !o.inWater && !o.lg && !o.seated && !(o.plan && o.plan.order) && !E.chatting(o);
  // ---------------- the family ----------------
  function spot(x, z, far = 40, loose = 1){ let F = L.filter(l => vacant(l) && !l.own && hyp(l.x - x, l.z - z) < far); if (!F.length) F = L.filter(l => vacant(l) && hyp(l.x - x, l.z - z) < far); const Q = F.map(l => [hyp(l.x - x, l.z - z) + (Math.min(...[1, -1].map(s => ways(l)[s] === null ? 9 : Math.abs(ways(l)[s]))) > 0.36 ? 3 : 0), l]).sort((a, b) => a[0] - b[0]); return Q.length ? Q[(Math.random() * Math.min(loose, Q.length)) | 0][1] : null; }
  /** a step in somebody's day: go sit in one for a while. st: {near: next to you, secs, hello} */
  function npc(n, st, dt){ if (!n.lg){ const byMe = st.near && me.lg ? me.lg.l : null; if (!st.l || !vacant(st.l)){ st.l = byMe ? spot(byMe.x, byMe.z, 7) : st.near ? spot(me.x, me.z, 14) : spot(n.x, n.z, 60, 4); st.t = 0; } if (!st.l) return true; const l = st.l, sd = sideFor(l, local(l, n.x, n.z)[0]), p = at(l, sd * 1.0, ways(l)[sd] || 0); st.t += dt; if (st.t > 45) return true;
      const there = E.move(n, p, dt, st.near ? 2.0 : 1.6, 0.34), d = hyp(p[0] - n.x, p[1] - n.z); n.a.tick(dt, !there && n.moving, false); if (there || (d < 0.9 && (n.stuck || 0) > 0.5)){ n.moving = false; n.lg = make(l, n.a, n, n.x, n.z, n.a.g.rotation.y); n.lg.x = n.x; n.lg.z = n.z; } return false; }
    const S = n.lg, up = step(S, dt); n.moving = false; if (!up) n.a.tick(dt); if (up) return true;
    if (S.k === 'on'){ if (st.hello && S.on > 0.4 && !S.hi){ S.hi = 1; if (hyp(n.x - me.x, n.z - me.z) < 7 && !E.busy()) E.say(n, one(HELLO[n.id] || HELLO.em)); } const mates = me.lg && hyp(n.x - me.x, n.z - me.z) < 5.5; if (!mates && me.lg === null && st.near && S.on > 6) st.secs = Math.min(st.secs, S.on + 6); if (S.on > (mates ? 240 : st.secs) || st.up) S.k = 'out'; } return false; }
  /** you walked up, or somebody's talking to them: finish what they're in the middle of, and stay put */
  function keep(n, dt){ const S = n.lg; if (!S) return; if (!step(S, dt)) n.a.tick(dt); }
  /** the step that gets them up before they do anything else */
  function rise(n, dt){ const S = n.lg; if (!S) return true; if (S.k === 'walk' || S.k === 'turn'){ done(S); return true; } if (S.k !== 'away') S.k = 'out'; const up = step(S, dt); n.a.tick(dt); return up; }
  /** right now, no getting up: a game wants them, or you just became them */
  function drop(n){ const S = n ? n.lg : me.lg; if (!S) return; const p = at(S.l, S.side * (HALF + 0.40), S.b0); done(S); if (n){ n.x = p[0]; n.z = p[1]; n.y = 0; n.a.g.position.set(p[0], 0, p[1]); n.a.set('idle'); } else { me.x = p[0]; me.z = p[1]; me.y = 0; me.vx = me.vz = me.vy = 0; me.ground = true; } }
  // ---------------- the prompt by the chair ----------------
  let here = null; return {L, lie, near, sit, up, mine, npc, keep, rise, drop, spot, vacant, ok, TALKY, get on(){ return !!me.lg; }, get down(){ return me.lg ? ease(me.lg.T / DOWN) : 0; },
    verb: 'Sit in the chair', btn: 'Sit', active: false, picking: false, asking: false, close(){}, idle(x, z){ const q = near(x, z); here = q ? q.l : null; return q ? q.d + 0.15 : -1; }, open(){ if (here) sit(here); }};
}
