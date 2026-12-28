// Hugs. Walk up to somebody and give them one. The family hugs each other, too, when they've been apart a while.
// The two of them step in, wrap their arms around each other (park-moves.js has the pose, park-cast.js puts the hands where they go), hold on, and step back.
const TAU = Math.PI * 2, turn = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }, ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, one = a => a[(Math.random() * a.length) | 0];
const AFTER = {
  gma: ['Mmm. There. That fixes most things.', 'Oh, I could do that all day, sweetheart.', 'You smell like sunscreen. Best smell there is.', 'Now that is a hug. Somebody raised you right.', 'One more squeeze. There we go.'],
  yen: ['Aw. I needed that one, hon.', 'Best part of my day.', 'Okay. Now go put sunscreen on.', 'Come here any time you want one of those.', 'Love you. Walk, don\'t run.'],
  em: ['Okay, that was a good one.', 'You\'re squishing me! Don\'t stop.', 'Best hug on the deck. I win.', 'Aww. Okay. Now race me.', 'Hug champion. That\'s me.'],
  mel: ['Warm! Like a towel out of the dryer.', 'That was a catfish hug. No bones.', 'Mmm. Five more minutes.', 'I was hoping you\'d do that.', 'Hugs are like floating, but on land.'],
  leva: ['Hug received. I\'m keeping that one.', 'My arms are set to gentle.', 'That was the best thing on my list today.', 'I don\'t have a heart rate. It went up anyway.'],
  hunt: ['Group hug! Okay, there\'s only two of us. Still counts.', 'Squeeze harder! I can take it.', 'Best hug. Ten out of ten.', 'Okay, now race you.', 'Hugs are like tackles but nice.'],
  guard: ['Ha. Thanks. Eyes back on the water.'], nutty: ['Free hug with every cone!']};
const WET = {gma: 'You\'re soaking wet! Oh, who cares.', yen: 'You\'re soaked! Okay, worth it.', em: 'You\'re dripping on me! Ha!', mel: 'You\'re wet! It\'s like hugging a fish. I love it.', hunt: 'You\'re all wet! Awesome.', leva: 'You are wet. I am mostly waterproof.'};
const PAIR = {   // what one of them says to the other
  gma: {em: 'Look at you, getting so tall.', mel: 'There\'s my little fisherman.', hunt: 'Oh! What a squeeze. You\'re getting strong.', yen: 'You\'re doing a good job with those girls, honey.', leva: 'You\'re a good boy, leva. Cold, but good.'},
  yen: {em: 'Proud of you, Em.', mel: 'There\'s my girl.', hunt: 'There\'s my favorite nephew.', gma: 'Hi, Grandma. Thanks for coming today.', leva: 'Thanks for watching them, leva.'},
  em: {hunt: 'Okay, okay. You were kind of fast.', mel: 'You were pretty good off that board.', gma: 'Hi Grandma!', yen: 'Hi Mom. What\'s for lunch?', leva: 'Group hug! Okay, just us two.'},
  hunt: {em: 'You\'re still going down in the lap pool.', mel: 'When are we going fishing?', gma: 'Hi Grandma Sweetheart!', yen: 'Aunt Yenny hug!', leva: 'Robot hug! So cool.'},
  mel: {hunt: 'You\'re so loud. I like it.', em: 'You\'re all wet. I don\'t care.', gma: 'Grandma, you\'re so soft.', yen: 'Mom hug!', leva: 'You\'re like hugging a refrigerator. A nice one.'},
  leva: {gma: 'Good afternoon, ma\'am. Hug.', em: 'Gently.', mel: 'Hello, Mel. Hug.', hunt: 'Hello, Hunt. Go Eagles. Hug.', yen: 'The girls are safe. Hug.'}};
export const FAMILY = ['gma', 'yen', 'em', 'mel', 'hunt', 'leva'];
const SIDE = 0.12;      // half a step to one side, so they end up cheek to cheek, each looking past the other
/** E: {me, player(), who(), npcs, byId, inPool(x, z), free(x, z), hearts(x, y, z, n), bubble(n, text, secs), done(id), sfx(name, v), camera(n)} */
export function createHugs(E){
  const L = [], spot = n => n ? [n.x, n.z] : [E.me.x, E.me.z], act = n => n ? n.a : E.player(), busy = n => !n || n.rb || n.played || n.a.dog || n.lg || n.on || n.inLine;
  const seatOf = n => n.a.sitting && n.seat;
  function make(n, m){ const A = act(m), B = n.a, H = {n, m, t: 0, ph: Math.random() * 6, step: 0, from: null, rise: seatOf(n) ? 1 : 0, wasSeat: seatOf(n) ? n.seat : null}; n.rb = 'hug'; n.moving = false; n.nudge = null; B.gest = null; A.gest = null; if (m){ m.rb = 'hug'; m.moving = false; m.nudge = null; }
    if (H.wasSeat){ const s = H.wasSeat; B.sitting = false; B.set('idle'); H.up = [s.x + Math.sin(s.yaw) * 0.70, s.z + Math.cos(s.yaw) * 0.70]; H.yaw = s.yaw; }
    H.reach = 0.238 + (B.robot || A.robot ? 0.045 : 0) + ((A.height || 1.7) + (B.height || 1.7) - 3.4) * 0.05; L.push(H); return H; }
  /** can you hug this one right now? '' for yes, or why not */
  function why(n){ const me = E.me; if (busy(n) || L.some(h => !h.m && h.step < 4)) return 'busy'; if (n.inWater || (E.inPool(n.x, n.z) && E.inPool(n.x, n.z) !== 'zero')) return 'Wait till they\'re out of the pool.'; if (E.inPool(me.x, me.z) || me.dive || me.exit || me.tube || !me.ground || me.y > 0.5) return 'Not in the water. Climb out first.'; if (me.act || Math.hypot(n.x - me.x, n.z - me.z) > 3.6) return 'far'; return ''; }
  function begin(n){ const w = why(n); if (w) return w; const H = make(n, null); E.me.act = {k: 'hug', t: 0, dur: 99, H}; E.me.vx = E.me.vz = 0; E.camera(n); E.sfx('ui', 0.5); return ''; }
  /** two of the crew. Both have to be free and close by */
  function pair(m, n){ if (busy(m) || busy(n) || m === n || m.inWater || n.inWater || m.a.sitting || Math.hypot(m.x - n.x, m.z - n.z) > 3.4) return false; make(n, m); if (E.paired) E.paired(m, n); return true; }
  function put(H, who, x, z, yaw, st, k, dt){ const a = act(who); if (who){ who.x = x; who.z = z; who.y = 0; } else { E.me.x = x; E.me.z = z; E.me.face = yaw; } if (st === 'hug' && a.hug) a.hug.k = k;
    if (who){ const y = E.floor(x, z); who.y = y; a.g.position.set(x, y, z); a.g.rotation.y = yaw; a.set(st); a.tick(dt); } else H.mine = st; }
  function step(dt){
    for (let i = L.length - 1; i >= 0; i--){ const H = L[i], {n, m} = H, A = act(m), B = n.a; H.t += dt;
      if (!A || (m && m.played) || n.played){ finish(H, i, true); continue; }
      // up off the bench first
      if (H.step === 0){ if (!H.rise){ H.step = 1; H.t = 0; continue; } const u = ease(H.t / 0.95), s = H.wasSeat; put(H, n, s.x + (H.up[0] - s.x) * u, s.z + (H.up[1] - s.z) * u, H.yaw, 'idle', 0, dt); if (!m) H.mine = 'idle'; else { m.a.set('idle'); m.a.tick(dt); } if (H.t >= 0.95){ H.step = 1; H.t = 0; } continue; }
      if (H.step === 1){      // come together
        if (!H.from){ const a = spot(m), b = spot(n); let dx = a[0] - b[0], dz = a[1] - b[1], d = Math.hypot(dx, dz); if (d < 0.05){ dx = Math.sin(B.g.rotation.y); dz = Math.cos(B.g.rotation.y); d = 1; } dx /= d; dz /= d;
          if (H.wasSeat){ const fx = Math.sin(H.yaw), fz = Math.cos(H.yaw); if (dx * fx + dz * fz < 0.35){ dx = fx; dz = fz; } }
          const base = Math.atan2(dx, dz); for (const o of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, Math.PI]){ const x = b[0] + Math.sin(base + o) * H.reach, z = b[1] + Math.cos(base + o) * H.reach; if (E.free(x, z) || o === Math.PI){ dx = Math.sin(base + o); dz = Math.cos(base + o); break; } }
          H.from = a; H.to = [b[0] + dx * H.reach + dz * SIDE, b[1] + dz * H.reach - dx * SIDE]; H.at = b; H.ya = Math.atan2(-dx, -dz); H.yb = Math.atan2(dx, dz); H.yaw0 = A.g.rotation.y; H.yaw1 = B.g.rotation.y; H.far = Math.hypot(H.to[0] - a[0], H.to[1] - a[1]); H.T1 = Math.max(0.45, Math.min(1.5, H.far / 1.7));
          const ha = A.height || 1.7, hb = B.height || 1.7; A.hug = {other: B, tall: hb / ha, side: 1, ph: H.ph, k: 0}; B.hug = {other: A, tall: ha / hb, side: 1, ph: H.ph + 0.6, k: 0}; }
        const u = ease(H.t / H.T1), w = ease(H.t / 0.4), k = ease((H.t - H.T1 + 0.22) / 0.5); put(H, m, H.from[0] + (H.to[0] - H.from[0]) * u, H.from[1] + (H.to[1] - H.from[1]) * u, H.yaw0 + turn(H.yaw0, H.ya) * w, k > 0.01 ? 'hug' : H.far > 0.35 && u < 0.96 ? 'walk' : 'idle', k, dt); put(H, n, H.at[0], H.at[1], H.yaw1 + turn(H.yaw1, H.yb) * w, k > 0.01 ? 'hug' : 'idle', k, dt);
        if (H.t >= H.T1 + 0.3){ H.step = 2; H.t = 0; const top = Math.max(A.height || 1.7, B.height || 1.7); E.hearts((H.to[0] + H.at[0]) / 2, top + 0.15, (H.to[1] + H.at[1]) / 2, 5); E.sfx('good', 0.6); } continue; }
      if (H.step === 2){ const T = m ? 2.3 : 2.7, out = ease((H.t - T + 0.5) / 0.5), k = Math.min(1, 0.9 + H.t) * (1 - out); put(H, m, H.to[0], H.to[1], H.ya, k > 0.01 ? 'hug' : 'idle', k, dt); put(H, n, H.at[0], H.at[1], H.yb, k > 0.01 ? 'hug' : 'idle', k, dt); if (H.t > T * 0.55 && !H.h2){ H.h2 = true; E.hearts((H.to[0] + H.at[0]) / 2, Math.max(A.height, B.height) + 0.1, (H.to[1] + H.at[1]) / 2, 3); } if (H.t >= T){ H.step = 3; H.t = 0; } continue; }
      if (H.step === 3){      // a step back, and a word
        if (!H.said){ H.said = true; const wet = (A.wet || 0) > 0.35 && !m; if (m){ const l = PAIR[m.id] && PAIR[m.id][n.id]; if (l) E.bubble(m, l, 3.2); } else { E.bubble(n, wet && WET[n.id] ? WET[n.id] : one(AFTER[n.id] || ['Aw. Thanks.']), 3.6); E.done(n.id); } }
        const u = ease(H.t / 0.55), dx = Math.sin(H.yb), dz = Math.cos(H.yb), bx = H.to[0] + dx * 0.42 * u, bz = H.to[1] + dz * 0.42 * u, ok = E.free(bx, bz); put(H, m, ok ? bx : m ? m.x : E.me.x, ok ? bz : m ? m.z : E.me.z, H.ya, 'idle', 0, dt); put(H, n, H.at[0], H.at[1], H.yb, H.said && !m ? 'talk' : 'idle', 0, dt); if (H.t >= (H.wasSeat ? 1.6 : 0.6)){ H.step = 4; H.t = 0; if (!m) release(H); } continue; }
      if (H.wasSeat){ const u = ease(H.t / 1.0), s = H.wasSeat; put(H, n, H.up[0] + (s.x - H.up[0]) * u, H.up[1] + (s.z - H.up[1]) * u, H.yb + turn(H.yb, s.yaw) * ease(H.t / 0.45), 'idle', 0, dt); if (m && !H.free2){ H.free2 = true; loose(m); } if (H.t > 0.55 && !B.sitting){ B.sitting = true; B.set('sit'); } if (H.t < 1.0) continue; }
      finish(H, i); } }
  const release = H => { if (E.me.act && E.me.act.H === H) E.me.act = null; if (E.player()) E.player().hug = null; }, loose = n => { n.rb = null; n.a.hug = null; n.hold = 1.0; n.wps = null; };
  function finish(H, i, cut){ L.splice(i, 1); const {n, m} = H; if (!m) release(H); else loose(m); loose(n); if (H.wasSeat){ n.a.sitting = true; n.x = H.wasSeat.x; n.z = H.wasSeat.z; n.a.g.position.set(n.x, 0, n.z); n.a.g.rotation.y = H.wasSeat.yaw; n.a.set('sit'); } else n.a.set('idle'); if (cut && m) m.a.set('idle');
    [n, m].forEach(q => { if (!q || !q.feel) return; q.feel.social = Math.min(1, q.feel.social + 0.5); q.feel.fun = Math.min(1, q.feel.fun + 0.2); }); }
  return {begin, pair, step, why, get on(){ return L.length > 0; }, get mine(){ return L.find(h => !h.m && h.step < 4) || null; }, stop(){ for (let i = L.length - 1; i >= 0; i--) finish(L[i], i, true); },
    /** this one's needed somewhere else right now: let go */
    drop(n){ for (let i = L.length - 1; i >= 0; i--) if (L[i].n === n || L[i].m === n) finish(L[i], i, true); }};
}
