// What's under the bench of a Ranger Mobile: a gas engine. One big cylinder, a muffler and a belt.
// It putts when it sits there, digs in when you give it gas, purrs along when it's rolling, and coughs once when you shut it off.
// The sound is made from the inside out. Every time the cylinder fires there's a puff of pressure, never quite on time and never quite as strong as the last one.
// The puffs go down the pipe and through the muffler, which is what gives them their voice. Turn the engine faster and the puffs run together into a growl; the pipe doesn't change.
const cl = (x, a, b) => x < a ? a : x > b ? b : x;
const LOUD = 0.62;      // how loud the whole engine is next to everything else in the park
const IDLE = 1120, FIRE = 10;      // idle in turns a minute; how many times a second the recordings below fire (a four stroke single fires every other turn, so 10 a second is 1200 rpm)

/** the puffs themselves, painted into a loop. rough: how uneven they are (an idling engine is lumpy, a working one is steady) */
function puffs(ctx, n, rough, seed){
  const sr = ctx.sampleRate, L = Math.round(n / FIRE * sr), b = ctx.createBuffer(2, L, sr), x = b.getChannelData(0), k = b.getChannelData(1); let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++){
    const at = Math.round((i + (R() - 0.5) * (0.02 + rough * 0.10)) / FIRE * sr), miss = R() < rough * 0.10, A = miss ? 0.30 : 1 - rough * 0.38 * R() - 0.10 * R(), wide = 1 + (R() - 0.5) * 0.25;
    for (let j = 0; j < sr * 0.055; j++){ const t = j / sr / wide, p = (at + j + L) % L; let q = 0; for (let h = 0; h < 1; h++) q = R() * 2 - 1;
      // the valve opens and it all comes out at once, the pipe pulls back, and a little of it bounces
      x[p] += A * ((1 - Math.exp(-t / 0.00022)) * Math.exp(-t / 0.0015) * 2.1 - 0.50 * Math.exp(-(((t - 0.0058) / 0.0030) ** 2)) + 0.22 * Math.exp(-(((t - 0.0135) / 0.0045) ** 2)) + q * 0.95 * Math.exp(-t / 0.0048)); }
    // the other channel is the machinery: two valves and the cam chain, four little ticks to a cycle, and the air going in
    for (const [o, g] of [[0.06, 0.8], [0.31, 0.45], [0.52, 1], [0.79, 0.5]]){ const a2 = Math.round((i + o + (R() - 0.5) * 0.012) / FIRE * sr), v = g * (0.7 + R() * 0.6); for (let j = 0; j < sr * 0.007; j++) k[(a2 + j + L) % L] += v * (R() * 2 - 1) * Math.exp(-j / sr / 0.0011); }
    { const a3 = Math.round((i + 0.44) / FIRE * sr); for (let j = 0; j < sr * 0.030; j++){ const t = j / sr / 0.030; k[(a3 + j + L) % L] += 0.10 * (R() * 2 - 1) * Math.sin(Math.PI * t); } } }
  return b; }

/** S: the park's sound {ctx, on, master, noise}. One of these for each cart */
export function createEngine(S){
  let A = null, rpm = 0, st = 'off', t = 0, load = 0, T = 0, hunt = 0, gone = 9;
  function build(){
    const c = S.ctx, node = (k, f) => { const q = c['create' + k](); f && f(q); return q; }, gain = v => node('Gain', q => { q.gain.value = v; }), bq = (type, f, Q = 0.7) => node('BiquadFilter', q => { q.type = type; q.frequency.value = f; q.Q.value = Q; });
    const loop = (buf, at) => node('BufferSource', q => { q.buffer = buf; q.loop = true; q.start(0, at || 0); }), bufs = createEngine.bufs || (createEngine.bufs = new WeakMap()), B = bufs.get(c) || (bufs.set(c, [puffs(c, 46, 1, 4711), puffs(c, 38, 0.16, 90210)]), bufs.get(c));
    const lump = loop(B[0], Math.random() * 3), even = loop(B[1], Math.random() * 3), gl = gain(1), ge = gain(0), sl = node('ChannelSplitter'), se = node('ChannelSplitter'), pipe = gain(1), ticks = gain(1);
    lump.connect(sl); even.connect(se); sl.connect(gl, 0); se.connect(ge, 0); gl.connect(pipe); ge.connect(pipe); se.connect(ticks, 1);
    // the pipe and the muffler: where the puffs ring
    const mix = gain(1), body = [[92, 1.6, 0.62], [178, 2.2, 1.30], [345, 1.8, 1.70], [720, 1.3, 1.75]].map(([f, Q, g]) => { const q = bq('bandpass', f, Q), w = gain(g); pipe.connect(q); q.connect(w); w.connect(mix); return w; });
    const rasp = bq('bandpass', 1650, 0.9), raspG = gain(0.4); pipe.connect(rasp); rasp.connect(raspG); raspG.connect(mix);
    const drive = node('WaveShaper', q => { const n = 1024, v = new Float32Array(n); for (let i = 0; i < n; i++){ const x = i / (n - 1) * 2 - 1; v[i] = Math.tanh(x * 2.1 + 0.12) - Math.tanh(0.12); } q.curve = v; q.oversample = '2x'; }), lp = bq('lowpass', 1700, 0.5), hp = bq('highpass', 72, 0.6);
    mix.connect(drive); drive.connect(hp); hp.connect(lp);
    // the ticking, the fan on the flywheel, and the starter
    const tick = bq('bandpass', 2700, 1.1), tickG = gain(0); ticks.connect(tick); tick.connect(tickG); const fan = loop(S.noise), fanF = bq('bandpass', 620, 0.6), fanG = gain(0); fan.connect(fanF); fanF.connect(fanG);
    const st1 = node('Oscillator', q => { q.type = 'sawtooth'; q.frequency.value = 92; q.start(); }), stF = bq('bandpass', 540, 1.2), stG = gain(0); st1.connect(stF); stF.connect(stG);
    const out = gain(0), air = bq('lowpass', 9000, 0.4), pan = c.createStereoPanner ? node('StereoPanner') : gain(1); for (const q of [lp, tickG, fanG, stG]) q.connect(out); out.connect(air); air.connect(pan); pan.connect(S.master);
    A = {lump, even, gl, ge, body, raspG, lp, tickG, fanG, fanF, stG, st1, out, air, pan}; }
  const to = (p, v, k = 0.035) => p.setTargetAtTime(v, S.ctx.currentTime, k);
  /** x: {on, gas 0..1, v meters a second, boost, air (wheels off the ground), vol 0..1, pan -1..1, far 0..1} */
  function step(dt, x){
    T += dt; if (!S.ctx || !S.on || !S.noise){ st = x.on ? 'run' : 'off'; rpm = x.on ? IDLE : 0; return; } if (!A){ if (!x.on) return; build(); }
    t += dt; if (x.on && st === 'off'){ st = 'crank'; t = 0; } else if (!x.on && st !== 'off' && st !== 'die'){ st = 'die'; t = 0; }
    const gas = cl(x.gas || 0, 0, 1), v = Math.abs(x.v || 0); load += (gas - load) * Math.min(1, dt * 7); hunt += (Math.random() - 0.5) * dt * 9; hunt *= Math.exp(-dt * 1.6);
    let want = 0, up = 4.2; if (st === 'crank'){ want = 330; up = 9; if (t > 0.62 || gas > 0.6 && t > 0.42){ st = 'run'; t = 0; rpm = 1450; } } else if (st === 'die'){ want = 0; up = 3.4; if (rpm < 130){ st = 'off'; rpm = 0; } } else {
      // the belt lets it rev before the cart gets moving, then the cart catches up. Off the gas it rides back down with the wheels
      want = IDLE + hunt * 90 * (1 - load) + load * (1180 + 520 * cl(v / 9, 0, 1)) + cl(v / 12, 0, 1) * 820 + (x.boost ? 620 : 0) + (x.air ? 900 * (0.35 + load) : 0); if (t < 0.5) want += 760 * Math.sin(t / 0.5 * Math.PI); up = want > rpm ? 4.6 : 2.5; }
    rpm += (want - rpm) * Math.min(1, dt * up); const r = rpm / 1200, hi = cl((rpm - 1250) / 1500, 0, 1), live = st === 'run' ? 1 : st === 'crank' ? 0.42 : cl(rpm / 700, 0, 1);
    to(A.lump.playbackRate, Math.max(0.12, r), 0.02); to(A.even.playbackRate, Math.max(0.12, r), 0.02); { const w = cl((rpm - 1450) / 320, 0, 1); to(A.gl.gain, 1 - w); to(A.ge.gain, w); }
    to(A.raspG.gain, 0.55 + load * 0.95 + hi * 0.25); to(A.lp.frequency, 1500 + load * 2400 + hi * 900 + (st === 'crank' ? -600 : 0)); to(A.body[0].gain, 0.62 - hi * 0.20, 0.05); to(A.body[3].gain, 1.45 + load * 0.75 + hi * 0.25, 0.05);
    to(A.tickG.gain, live * (0.055 + hi * 0.060)); to(A.fanG.gain, live * (0.02 + hi * hi * 0.16)); to(A.fanF.frequency, 380 + rpm * 0.16);
    const cr = st === 'crank' ? 1 : 0; to(A.stG.gain, cr * (0.20 + 0.15 * Math.sin(T * 41)), 0.012); to(A.st1.frequency, 88 + 11 * Math.sin(T * 41) + t * 22 * cr, 0.012);
    const vol = LOUD * (x.vol === undefined ? 1 : x.vol) * live * (0.205 + load * 0.050 - hi * 0.010); to(A.out.gain, st === 'off' ? 0 : vol, st === 'crank' ? 0.03 : 0.05); to(A.air.frequency, 9000 * Math.pow(0.075, cl(x.far || 0, 0, 1)) + 300); if (A.pan.pan) to(A.pan.pan, cl(x.pan || 0, -0.9, 0.9), 0.06); }
  return {step, get rpm(){ return rpm; }, get st(){ return st; }, now(){ st = 'run'; t = 9; rpm = IDLE; }}; }

/** The buzzer under the seat. The whole time the lever's in reverse it goes beep, beep, beep, the way a golf cart does: thin, high and steady, a little better than two a second.
 *  Each beep is set up whole, start and finish, a moment before it's due, so nothing (a pause, a slow frame, a hidden tab) can leave one stuck on. */
export const BEEP = {hz: 2600, on: 0.21, off: 0.21};
export function createBeeper(S){
  let N = null, was = false, next = 0; const L = [];
  function build(){ const c = S.ctx, bq = (type, f, Q, g) => { const q = c.createBiquadFilter(); q.type = type; q.frequency.value = f; q.Q.value = Q; if (g) q.gain.value = g; return q; };
    // a little disc in a plastic can: it rings at its own note and there's nothing much under it
    const into = bq('highpass', 1100, 0.6), ring = bq('peaking', BEEP.hz, 3.2, 5), lid = bq('lowpass', 5600, 0.6), out = c.createGain(), air = bq('lowpass', 9000, 0.4), pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); out.gain.value = 0; into.connect(ring); ring.connect(lid); lid.connect(out); out.connect(air); air.connect(pan); pan.connect(S.master); N = {into, out, air, pan}; }
  function beep(t){ const c = S.ctx, o = c.createOscillator(), g = c.createGain(), e = t + BEEP.on; o.type = 'square'; o.frequency.setValueAtTime(BEEP.hz * 0.982, t); o.frequency.exponentialRampToValueAtTime(BEEP.hz, t + 0.012); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.004); g.gain.linearRampToValueAtTime(0.86, t + 0.040); g.gain.setValueAtTime(0.86, e - 0.012); g.gain.linearRampToValueAtTime(0, e); o.connect(g); g.connect(N.into); o.start(t); o.stop(e + 0.02); const q = {o, g, e}; L.push(q); o.onended = () => { L.splice(L.indexOf(q), 1); g.disconnect(); }; }
  /** on: the lever's in reverse. x: {vol 0..1, pan -1..1, far 0..1}. Call it every frame */
  function step(on, x = {}){ if (!S.ctx || !S.on){ was = false; return; } const now = S.ctx.currentTime;
    if (!on){ if (was) for (const q of L){ q.g.gain.cancelScheduledValues(now); q.g.gain.setTargetAtTime(0, now, 0.004); try { q.o.stop(now + 0.04); } catch (e) {} } was = false; return; }
    if (!N) build(); const v = 0.018 * (x.vol === undefined ? 1 : x.vol); if (!was){ was = true; next = now + 0.10; N.out.gain.value = v; } else N.out.gain.setTargetAtTime(v, now, 0.05); N.air.frequency.setTargetAtTime(9000 * Math.pow(0.12, cl(x.far || 0, 0, 1)) + 300, now, 0.05); if (N.pan.pan) N.pan.pan.setTargetAtTime(cl(x.pan || 0, -0.9, 0.9), now, 0.06);
    if (next < now) next = now + 0.004; if (next - now < 0.15){ beep(next); next += BEEP.on + BEEP.off; } }
  return {step, get on(){ return was; }}; }
