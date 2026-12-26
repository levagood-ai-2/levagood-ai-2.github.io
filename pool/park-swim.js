// Swimming, the way a pool really does it. You get tired, and laps are how you get stronger. You can only hold your breath so long. And a lane rope is a rope.
// Everybody starts with a red wristband and about forty seconds in deep water. Every lap adds to it, and every new band adds more, until you can stay in all day.
const cl = (x, a, b) => x < a ? a : x > b ? b : x, hyp = Math.hypot, clock = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, secs = t => t >= 60 ? clock(t) : t.toFixed(1);
export const BANDS = [
  {id: 'red', name: 'Red band', col: '#e5303f', ink: '#ffffff', laps: 0},
  {id: 'orange', name: 'Orange band', col: '#ff8a1f', ink: '#2b1400', laps: 2},
  {id: 'yellow', name: 'Yellow band', col: '#ffd23a', ink: '#2b2000', laps: 5},
  {id: 'green', name: 'Green band', col: '#2fbf6b', ink: '#04210f', laps: 10},
  {id: 'blue', name: 'Blue band', col: '#2f7df0', ink: '#ffffff', laps: 18},
  {id: 'gold', name: 'Gold band', col: '#f2b632', ink: '#2b1d00', laps: 30}];
export const ROPES = [188.5, 197.5, 206.5, 215.5, 224.5, 233.8];      // across the lap pool, wall to wall (see park-plan.js for the units)
const TIRES = {em: 1, mel: 1, hunt: 1}, BASE = 40, PER = 6, STEP = 15, WARN = 13, LOW = 6, TOP = BANDS.length - 1;
export const bandAt = laps => { let i = 0; BANDS.forEach((b, k) => { if (laps >= b.laps) i = k; }); return i; };
/** how long somebody with this many laps can stay in deep water */
export const swimTime = laps => bandAt(laps) === TOP ? Infinity : BASE + PER * laps + STEP * bandAt(laps);
/** how long they can hold their breath */
export const breath = (id, laps) => id === 'leva' ? 30 : 10 + 4 * bandAt(laps);

/** E: see the call in park3d.html */
export function createSwim(E){
  const {THREE, me, save, store, sfx, credit, kit} = E, B = E.boxes.lap, R = ROPES.map(v => E.Z(v)), LONG = B.x1 - B.x0, HALF = 0.34, $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
  // what's kept: how many laps each of them has swum, and their best one. Anything in there that isn't a number starts over
  const num = v => Number.isFinite(+v) && +v > 0 ? +v : 0; if (!save.swim || typeof save.swim !== 'object' || Array.isArray(save.swim)) save.swim = {};
  const rec = id => { let q = save.swim[id]; if (!q || typeof q !== 'object') q = save.swim[id] = {}; q.laps = Math.min(99999, Math.floor(num(q.laps))); q.best = num(q.best); return q; };
  const T = {id: null, left: BASE, air: 10, d: 0, want: false, hang: 0, out: '', told: {}}, L = {wall: 0, home: 0, n: 0, t: 0, run: false, half: 0, last: 0, flash: 0};
  const laps = () => rec(E.who()).laps, tires = id => !!TIRES[id], max = () => tires(E.who()) ? swimTime(laps()) : Infinity, airMax = () => breath(E.who(), laps());
  function fill(){ T.id = E.who(); T.left = max(); T.air = airMax(); T.d = 0; T.out = ''; L.wall = 0; L.n = 0; L.run = false; }

  // ---------------- the panel ----------------
  const el = $('div', 'swim glass', '<div class="sw-top"><i class="sw-band"></i><b></b><em></em></div><div class="sw-time"><i></i><u></u></div><div class="sw-lane"><i></i><u></u></div><div class="sw-sub"><span></span><span></span></div><div class="sw-air"></div>'); el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'off'); document.body.appendChild(el);
  const ui = {band: el.querySelector('.sw-band'), name: el.querySelector('.sw-top b'), time: el.querySelector('.sw-top em'), bar: el.querySelector('.sw-time'), lane: el.querySelector('.sw-lane'), a: el.querySelectorAll('.sw-sub span')[0], b: el.querySelectorAll('.sw-sub span')[1], air: el.querySelector('.sw-air')}; for (let i = 0; i < 10; i++) ui.air.appendChild($('i'));
  const was = {}, put = (k, v, f) => { if (was[k] !== v){ was[k] = v; f(v); } }; let shown = false, linger = 0, wide = 0;
  function paint(dt, inLap){ const id = E.who(), n = laps(), bi = bandAt(n), b = BANDS[bi], m = max(), tired = tires(id), nx = BANDS[bi + 1];
    put('band', b.col, v => { el.style.setProperty('--b', v); }); put('name', tired ? (m === Infinity ? 'Swim all day' : 'Swim time') : n ? b.name : 'Laps', v => { ui.name.textContent = v; });
    const s = tired && m !== Infinity ? clock(T.left) : ''; put('time', s, v => { ui.time.textContent = v; }); put('mood', tired && m !== Infinity ? (T.left < LOW ? 'low' : T.left < WARN ? 'warn' : '') : '', v => { el.classList.toggle('low', v === 'low'); el.classList.toggle('warn', v === 'warn'); });
    // the bar gets longer as you get better, so a lap is something you can see
    const w = !tired ? 0 : m === Infinity ? 100 : cl(26 + (m - BASE) / (swimTime(BANDS[TOP].laps - 1) - BASE) * 74, 26, 100); wide += (w - wide) * Math.min(1, dt * 3.2); put('bar', wide.toFixed(1), v => { ui.bar.style.width = v + '%'; }); put('fill', (m === Infinity ? 100 : cl(T.left / m, 0, 1) * 100).toFixed(1), v => { ui.bar.firstChild.style.width = v + '%'; }); put('hasbar', tired, v => { ui.bar.style.display = v ? '' : 'none'; });
    // the lane: where you are between the walls, and which way is home
    put('inlap', inLap, v => { el.classList.toggle('lane', v); }); if (inLap){ const x = cl((me.x - B.x0 - 0.3) / (LONG - 0.6), 0, 1); ui.lane.firstChild.style.left = (x * 100).toFixed(1) + '%'; put('half', L.n === 1 ? 'back' : L.wall ? 'out' : '', v => { ui.lane.dataset.leg = v; ui.lane.dataset.home = L.home < 0 ? 'l' : 'r'; }); }
    const next = !nx ? `${n} laps` : `${nx.laps - n} ${nx.laps - n === 1 ? 'lap' : 'laps'} to ${nx.name.replace(' band', '').toLowerCase()}`; put('a', !inLap ? `${n} ${n === 1 ? 'lap' : 'laps'}` : L.run ? `Lap ${n + 1}, ${L.n ? 'coming back' : 'going out'}` : `${n} ${n === 1 ? 'lap' : 'laps'} done`, v => { ui.a.textContent = v; });
    const r = rec(id); put('b', inLap && L.run ? secs(L.t) + (r.best ? ` / ${secs(r.best)}` : '') : next, v => { ui.b.textContent = v; });
    const am = airMax(), k = T.air / am, on = T.d > 0.12 || k < 0.985; put('air', on, v => { el.classList.toggle('under', v); }); if (on) put('dots', Math.ceil(k * 10 - 0.02), v => { [...ui.air.children].forEach((q, i) => { q.classList.toggle('off', i >= v); }); el.classList.toggle('gasp', v <= 3 && T.d > 0.12); }); }
  function show(v){ if (v !== shown){ shown = v; el.classList.toggle('on', v); document.body.classList.toggle('swimming', v); } }

  // ---------------- laps: wall to wall and back ----------------
  function lapStep(dt, inLap, resting){ if (!inLap){ if (L.wall || L.run){ L.wall = 0; L.n = 0; L.run = false; L.t = 0; } return; }
    const w = me.x < B.x0 + 0.62 ? -1 : me.x > B.x1 - 0.62 ? 1 : 0; if (L.run) L.t += dt;
    if (w && !L.wall){ L.wall = L.home = w; L.n = 0; L.t = 0; L.run = false; if (!T.told.wall){ T.told.wall = 1; const n = laps(); if (n < 3) E.hint(`Touch the other wall and come back. That's a lap${tires(E.who()) ? ', and every lap lets you swim longer' : ''}.`, 5200); } }
    else if (!w && L.wall === L.home && !L.run && L.n === 0){ L.run = true; L.t = 0; }
    else if (w && L.wall && w !== L.wall){ L.wall = w; E.splash(me.x, me.z, true, 0.8); if (w !== L.home){ L.n = 1; L.half = L.t; sfx('tap', 1); kit.pop('Halfway', me.x, 0.9, me.z, 'small'); } else { L.n = 0; lapDone(); L.t = 0; L.run = false; } } }
  function lapDone(){ const id = E.who(), r = rec(id), b0 = bandAt(r.laps), m0 = max(), t = L.t, best = t > 1 && (!r.best || t < r.best - 0.05), had = r.best; r.laps++; if (best) r.best = +t.toFixed(2); store(); const b1 = bandAt(r.laps), m1 = max(), up = b1 > b0;
    if (tires(id)) T.left = m1 === Infinity ? m1 : Math.min(m1, T.left + (m1 - m0)); T.air = Math.min(airMax(), T.air + 4); L.last = t; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
    kit.pop(`Lap ${r.laps}`, me.x, 1.5, me.z, up ? 'clean' : ''); setTimeout(() => kit.pop(up ? BANDS[b1].name + '!' : tires(id) && m1 !== Infinity ? `+${Math.round(m1 - m0)} seconds of swimming` : best && had ? `Best yet, ${secs(t)}` : secs(t), me.x, 1.05, me.z, up ? 'save' : 'small'), 420); sfx(up ? 'level' : 'good'); credit('lap', {n: r.laps, id, band: b1, up, best});
    if (up){ wear(E.player(), id); E.band(id, b1, BANDS[b1], tires(id) ? (m1 === Infinity ? 'You can swim all day.' : `You can swim for ${clock(m1)} now.`) : `${r.laps} laps.`); } else if (best && had) E.cheer && E.cheer(id, 'best'); }

  // ---------------- the ropes ----------------
  const P = {push: 0, cool: 0, last: 0};
  /** p: where you'd be next. Up top a rope stops you. Underneath there's room, and a guard can see that too */
  function ropes(p, dt){ const under = T.d > 0.5; let hit = 0; for (const z of R){ const side = Math.sign(me.z - z) || 1; if (under){ if ((me.z - z) * (p.z - z) < 0) E.rope('under', z); continue; } if (Math.abs(p.z - z) < HALF || (p.z - z) * side < 0){ const want = -me.vz * side; if (want > 0.35) hit = want; p.z = z + side * HALF; me.vz *= 0.2; if (hit && Math.random() < dt * 9) E.water.poke(p.x + (Math.random() - 0.5) * 0.8, z, 0.22, -0.02, 0.03); } }
    if (hit){ P.push += dt; if (P.push > 0.45){ E.rope('push', 0, P.push); if (!P.say){ P.say = 1; sfx('plip', 1); } } } else { P.push = Math.max(0, P.push - dt * 2); if (!P.push) P.say = 0; } return hit; }
  /** landed on one, or dropped in by something else: slide off to the near side */
  function off(p){ for (const z of R) if (Math.abs(p.z - z) < HALF) p.z = z + (p.z < z ? -HALF : HALF); }

  // ---------------- wristbands: a strip of color you can see from the chair ----------------
  const bandG = new THREE.CylinderGeometry(1, 1, 1, 22, 1, true), mats = {};
  function wear(r, id){ if (!r || !r.cast || r.robot) return; const i = bandAt(rec(id).laps), J = r.cast, s = J.hip / 0.88; if (r.wband === undefined){ try { const o = r.at('foreL'); if (!o) return; const m = new THREE.Mesh(bandG, mats[i] || (mats[i] = new THREE.MeshStandardMaterial({color: BANDS[i].col, roughness: 0.42, side: THREE.DoubleSide}))); m.scale.set(0.0275 * s, 0.017 * s, 0.0315 * s); const a = J.joint('foreL'), b = J.joint('handL'); m.position.set(0, 0.022 * s - Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), 0); m.userData.mine = true; m.castShadow = false; o.add(m); r.wband = m; if (J.wears) J.wears(m); } catch (e) { r.wband = null; return; } }
    if (r.wband) r.wband.material = mats[i] || (mats[i] = new THREE.MeshStandardMaterial({color: BANDS[i].col, roughness: 0.42, side: THREE.DoubleSide})); }

  // ---------------- rings on the bottom, to go down and get ----------------
  const ringG = new THREE.TorusGeometry(0.115, 0.024, 12, 30), RC = ['#ff2e88', '#ffd23a', '#2fbf6b', '#ff8a1f', '#22d3ee', '#a86bff'], RINGS = []; let ringT = 0;
  function ringSpot(i){ const deep = i < 3, b = deep ? E.boxes.dive : B; for (let k = 0; k < 40; k++){ const x = b.x0 + 1.3 + Math.random() * (b.x1 - b.x0 - 2.6), z = deep ? b.z0 + 1.5 + Math.random() * (b.z1 - b.z0 - 3) : b.z0 + 1.2 + Math.random() * (R[0] - b.z0 - 2.4); if (!RINGS.some(r => r.on && hyp(r.x - x, r.z - z) < 2.4)) return [x, -b.depth + 0.115, z]; } return [(b.x0 + b.x1) / 2, -b.depth + 0.115, b.z0 + 4]; }
  function rings(){ for (let i = 0; i < 6; i++){ const m = RINGS[i] ? RINGS[i].m : new THREE.Mesh(ringG, new THREE.MeshStandardMaterial({color: RC[i], roughness: 0.35, emissive: RC[i], emissiveIntensity: 0.18})); const o = RINGS[i] || (RINGS[i] = {m}); o.on = false; const s = ringSpot(i); Object.assign(o, {x: s[0], y: s[1], z: s[2], on: true}); m.position.set(...s); m.rotation.y = Math.random() * 6.28; m.visible = true; m.userData.dyn = true; if (!m.parent) E.scene.add(m); } }
  function ringStep(dt){ if (!RINGS.length) return; if (ringT > 0 && (ringT -= dt) <= 0) rings(); if (T.d < 0.3) return; const px = me.x + Math.sin(me.face) * 0.55, pz = me.z + Math.cos(me.face) * 0.55; for (const r of RINGS){ if (!r.on || (hyp(r.x - px, r.z - pz) > 0.75 && hyp(r.x - me.x, r.z - me.z) > 0.7) || me.y > r.y + 1.05) continue; r.on = false; r.m.visible = false; sfx('star'); E.bubbles(r.x, r.y + 0.3, r.z, 7); const left = RINGS.filter(q => q.on).length; kit.pop(left ? `Ring, ${left} to go` : 'All the rings!', me.x, me.y + 1.2, me.z, left ? 'small' : 'clean'); credit('ring', {left}); if (!left) ringT = 40; } }

  // ---------------- every frame ----------------
  const api = {el, T, L, BANDS, rec, laps, max, airMax, rings, get d(){ return T.d; }, get hanging(){ return T.hang > 0; }, get want(){ return T.want; }, set want(v){ T.want = !!v; }, ropes, off, wear, fill, bandOf: id => bandAt(rec(id).laps), pace(){ return (tires(E.who()) && T.left < LOW ? 0.80 : 1) * (T.d > 0.3 ? 0.86 : 1); }, off_(){ show(false); linger = 0; },
    /** you were already on your way down (a jump, a dive) and you're staying there */
    from(d){ T.d = Math.max(T.d, d); },
    /** c: {pool, deep: in water over your head or close to it, sub, exit, tube, moving, boost, held: somebody else has you} */
    step(dt, c){ const id = E.who(); if (T.id !== id){ fill(); wear(E.player(), id); wide = 0; } const m = max(), am = airMax(), inLap = c.pool === 'lap' && c.deep && !c.tube && !c.exit, bx = c.deep && !c.tube && E.boxes[c.pool];
      // holding on to the wall is resting
      const wall = bx ? Math.min(me.x - bx.x0, bx.x1 - me.x, me.z - bx.z0, bx.z1 - me.z) : 9; T.hang = bx && wall < 0.42 && !c.moving && !c.sub && T.d < 0.05 && !c.exit ? T.hang + dt : 0;
      const work = c.deep && !c.tube && !c.exit && !T.hang && !c.held; if (!c.deep && !c.held) T.out = ''; if (!(T.left <= m)) T.left = m;
      if (tires(id) && m !== Infinity){ if (work){ T.left -= dt * (c.sub ? 0.5 : c.moving ? 1 + c.boost * 0.9 : 0.75); if (T.left < WARN && !T.told.warn){ T.told.warn = 1; E.hint('Getting tired. Head for a wall and hold on, or climb out.', 4200); E.tiring && E.tiring(T.left); } if (T.left <= 0 && !T.out){ T.left = 0; T.out = 'tired'; E.out('tired'); } } else if (!c.held){ T.left = Math.min(m, T.left + dt * m / (T.hang ? 13 : 8)); if (T.left > WARN + 4) T.told.warn = 0; } }
      // down you go: a yard a second or so, as long as you hold it
      const low = bx ? bx.depth - 0.46 : 0, down = T.want && bx && !c.held && !c.exit && !c.sub && !T.out; if (down) T.d = Math.min(low, T.d + dt * (1.05 + (T.d > 0.9 ? 0.35 : 0))); else T.d = Math.max(0, T.d - dt * 1.55);
      if (T.d > 0.15 && !c.held){ const k0 = T.air / am; T.air -= dt; const k1 = T.air / am; if (k0 > 0.3 && k1 <= 0.3){ sfx('beat', 1.2); E.hint('Come up for air.', 2200); } if (k1 < 0.3 && Math.floor(T.air * 1.4) !== Math.floor((T.air + dt) * 1.4)) sfx('beat', 0.9); if (Math.random() < dt * 4.5) E.bubbles(me.x + Math.sin(me.face) * 0.5, me.y + 0.55, me.z + Math.cos(me.face) * 0.5, 1); if (T.air <= 0 && !T.out){ T.air = 0; T.out = 'air'; E.out('air'); } } else T.air = Math.min(am, T.air + dt * am / 3.4);
      lapStep(dt, inLap && !c.held, T.hang > 0); ringStep(dt);
      if (c.deep && !c.tube) linger = 3.2; else linger = Math.max(0, linger - dt); show(linger > 0 && !c.quiet); if (shown) paint(dt, inLap); }};
  fill(); return api;
}
