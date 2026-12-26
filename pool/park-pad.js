// A game controller, start to finish: pick who you are, walk the park, choose a dive, play the deck games and get around every menu with nothing else plugged in.
// Anything the browser reports as a standard gamepad works: a Nimbus+, Xbox, PlayStation or Switch Pro controller.
// Some browsers never pass on a Nimbus's Menu button, its d-pad or its stick clicks, so none of those is ever the only way to do something:
// the left stick gets around the menus, L2 picks a dive, and the wheel (hold L1) has the menu, the map and the radio on it.
const A = 0, B = 1, X = 2, Y = 3, L1 = 4, R1 = 5, L2 = 6, R2 = 7, BACK = 8, START = 9, L3 = 10, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15, N = 17;
const LETTERS = {xbox: ['A', 'B', 'X', 'Y'], sony: ['✕', '○', '□', '△'], nintendo: ['B', 'A', 'Y', 'X']};
const FOCUS = 'button:not([disabled]),a[href],input:not([disabled])';

export function createPad(o){
  const was = new Uint8Array(N), now = new Uint8Array(N), val = new Float32Array(N), mute = new Uint8Array(N), held = new Float32Array(N), body = document.body;
  const P = {on: false, x: 0, y: 0, cx: 0, cy: 0, lt: 0, rt: 0, wave: false, menu: false, brand: 'xbox',
    /** just pressed, just let go, held down; never true for a press that a menu already used */
    hit: i => !!(now[i] && !was[i] && !mute[i]), up: i => !!(!now[i] && was[i]), held: i => !!(now[i] && !mute[i]),
    /** a button drawn on the glass, lettered the way your controller is */
    letter: k => LETTERS[P.brand]['ABXY'.indexOf(k)],
    tag: k => { const i = 'ABXY'.indexOf(k); return i >= 0 && k.length === 1 ? `<kbd class="pb pb-${k.toLowerCase()}">${LETTERS[P.brand][i]}</kbd>` : `<kbd class="pb">${k}</kbd>`; }};
  let idx = -1, last = null, auto = true, rep = 0, dirWas = '', lock = null, lockT = 0, toldSound = false;

  // ---------------- which one, and what it is doing ----------------
  const busy = g => { for (let i = 0; i < g.buttons.length; i++) if (g.buttons[i].pressed || g.buttons[i].value > 0.4) return true; for (let i = 0; i < Math.min(4, g.axes.length); i++) if (Math.abs(g.axes[i]) > 0.5) return true; return false; };
  function find(){ let L = []; try { L = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) {} let keep = null; for (const g of L){ if (!g || !g.connected || g.axes.length < 2 || g.buttons.length < 4) continue; if (busy(g)){ keep = g; break; } if (!keep || g.index === idx) keep = g; } return keep; }
  // a round dead spot in the middle, then all the way out
  const stick = (g, i) => { const x = g.axes[i] || 0, y = g.axes[i + 1] || 0, r = Math.hypot(x, y), k = r < 0.16 ? 0 : (Math.min(1, r) - 0.16) / 0.84 / r; return [x * k, y * k]; };

  // the words on the glass follow whatever you used last: the controller, or the keys, the mouse and your fingers
  function use(on){ if (P.on === on) return; P.on = on; body.classList.toggle('pad-on', on); if (!on){ last = null; } else { const g = find(), id = g ? g.id : ''; P.brand = /054c|playstation|dualshock|dualsense/i.test(id) ? 'sony' : /057e|nintendo|switch|pro controller|joy-con/i.test(id) && !/xbox/i.test(id) ? 'nintendo' : 'xbox';
      document.querySelectorAll('kbd.pb').forEach(k => { const m = /pb-([abxy])/.exec(k.className); if (m) k.textContent = LETTERS[P.brand]['abxy'.indexOf(m[1])]; });
      if (!toldSound && o.sound() && navigator.userActivation && !navigator.userActivation.hasBeenActive){ toldSound = true; setTimeout(() => o.hint('Click or tap the screen once to turn the sound on. Browsers want that before they play any.', 6500), 2600); } }
    o.changed(on); }
  const other = e => { if (e.isTrusted) use(false); }; addEventListener('keydown', other, true); addEventListener('pointerdown', other, true);
  addEventListener('gamepaddisconnected', e => { if (e.gamepad && e.gamepad.index === idx){ idx = -1; if (P.on){ use(false); o.hint('The controller went to sleep or lost its connection. Press a button on it to pick up where you were.', 5200); } } });
  // a stick doesn't count as touching the computer, so ask the screen to stay lit while you play
  async function awake(){ if (lock || !navigator.wakeLock || document.hidden) return; try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } catch (e) { lock = null; } }

  // ---------------- menus ----------------
  // whatever is on top of the park right now
  function scope(){ const G = document.querySelectorAll('.gate.on'); if (G.length) return G[G.length - 1]; const q = document.querySelector('.bigmap.on') || document.querySelector('#menu.on') || document.querySelector('.dock.on') || document.querySelector('body:not(.inside-on) .chat.on') || document.querySelector('.inside.on'); return q || (o.titled() ? document.getElementById('title') : null); }
  const seen = e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden'; }, list = box => [...box.querySelectorAll(FOCUS)].filter(seen);
  const first = box => { for (const s of box.id === 'title' ? ['#t-play'] : box.id === 'chat' ? ['#chat-chips button'] : ['.next', '[data-go]', '#help-go', '#menu-go', '.pill.go', '.pill.ink', 'button:not([aria-label="Close"])']){ const e = [...box.querySelectorAll(s)].find(q => !q.disabled && seen(q)); if (e) return e; } return box.id === 'chat' ? null : list(box)[0] || null; };
  const land = e => { if (!e) return; e.focus({preventScroll: true}); if (e.closest('#title')) return; e.scrollIntoView({block: 'nearest', inline: 'nearest'}); };
  /** the closest thing that way */
  function toward(box, cur, dx, dy){ const c = cur.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2; let best = null, bd = 1e9;
    for (const e of list(box)){ if (e === cur) continue; const r = e.getBoundingClientRect(), ex = r.left + r.width / 2, ey = r.top + r.height / 2, ahead = dx ? (ex - cx) * dx : (ey - cy) * dy; if (ahead < 3) continue; const gap = dx ? (dx > 0 ? r.left - c.right : c.left - r.right) : (dy > 0 ? r.top - c.bottom : c.top - r.bottom); if (gap < -Math.min(dx ? r.width : r.height, dx ? c.width : c.height) * 0.6) continue;
      const side = dx ? Math.max(0, Math.max(r.top, c.top) - Math.min(r.bottom, c.bottom)) : Math.max(0, Math.max(r.left, c.left) - Math.min(r.right, c.right)), off = Math.abs(dx ? ey - cy : ex - cx); if (dx && side > 26) continue; const d = Math.max(0, gap) + side * 3.2 + off * 0.18; if (d < bd){ bd = d; best = e; } } return best; }
  const scroller = (box, e) => { for (let q = e; q && q !== body; q = q.parentElement){ if (q.scrollHeight > q.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(q).overflowY)) return q; if (q === box) break; } return [...box.querySelectorAll('*'), box].find(q => q.scrollHeight > q.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(q).overflowY)) || null; };
  /** the same as Esc on the keyboard: close what's open, leave the game, or bring up the menu */
  function esc(){ for (const t of ['keydown', 'keyup']) body.dispatchEvent(new KeyboardEvent(t, {key: 'Escape', bubbles: true, cancelable: true})); }
  function slide(e, d){ const st = +e.step || 1, v = Math.max(+e.min, Math.min(+e.max, +e.value + d * Math.max(st, (e.max - e.min) / 20))); if (v === +e.value) return; e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})); e.dispatchEvent(new Event('change', {bubbles: true})); }
  function menus(box, dt, lx, ly, ry){
    let cur = document.activeElement; const mine = () => cur && cur !== body && box.contains(cur) && cur.matches(FOCUS);
    if (box !== last){ last = box; auto = !mine(); dirWas = 'x'; }            // something new came up: whatever the stick was doing belongs to what was there before
    if (!mine() || (auto && box.id === 'chat')){ const f = first(box); if (f && f !== cur){ auto = true; land(f); cur = f; } }
    const dx = now[RIGHT] - now[LEFT] || (Math.abs(lx) > 0.5 && Math.abs(lx) > Math.abs(ly) ? Math.sign(lx) : 0), dy = dx ? 0 : now[DOWN] - now[UP] || (Math.abs(ly) > 0.5 ? Math.sign(ly) : 0), key = dx || dy ? dx + ',' + dy : '';
    let go = false; if (!key){ dirWas = ''; } else if (dirWas === 'x'){ go = false; } else if (key !== dirWas){ dirWas = key; rep = 0.36; go = true; } else if ((rep -= dt) <= 0){ rep = 0.12; go = true; }
    if (go){ const t = box.id === 'title', range = cur && cur.type === 'range';
      if (t && dx){ rep = Math.max(rep, 0.3); o.who(dx); }
      else if (t){ const L = ['#t-play', '#t-look', '#t-help', '.title-top a[href="pool.html"]', '[data-menu]'].map(s => box.querySelector(s)).filter(e => e && seen(e)), i = L.indexOf(cur); land(L[Math.max(0, Math.min(L.length - 1, (i < 0 ? 0 : i + dy)))]); }
      else if (range && dx) slide(cur, dx);
      else { const e = cur && mine() ? toward(box, cur, dx, dy) : first(box); if (e){ auto = false; land(e); o.tick(); } else if (dy){ const s = scroller(box, cur || box); if (s) s.scrollBy({top: dy * 90, behavior: 'smooth'}); } } }
    if (Math.abs(ry) > 0.1 && box.id !== 'bigmap'){ const s = scroller(box, cur || box); if (s) s.scrollTop += ry * Math.abs(ry) * dt * 1500; }
    if (now[A] && !was[A] && !mute[A]){ cur = document.activeElement; if (mine()){ auto = true; if (!(cur.tagName === 'INPUT' && /text|search|email/.test(cur.type || 'text'))) cur.click(); } }
    else if (now[B] && !was[B] && !mute[B] && box.id !== 'title') esc();
    else if (P.menu){ if (box.id === 'title'){ const m = box.querySelector('[data-menu]'); if (m) m.click(); } else esc(); } }

  const squeeze = v => v > 0.12 ? Math.min(1, 0.06 + (v - 0.12) / 0.80) : 0;      // how far a trigger's pulled: a little slack at the top, and all the way before it bottoms out
  // ---------------- once a frame, before anything moves ----------------
  P.poll = dt => { P.x = P.y = P.cx = P.cy = P.lt = P.rt = 0; P.wave = P.menu = false; const g = find(); if (!g){ now.fill(0); was.fill(0); return; } idx = g.index;
    let any = false; for (let i = 0; i < N; i++){ const b = g.buttons[i], v = b ? Math.max(b.value || 0, b.pressed ? 1 : 0) : 0; val[i] = b && (i === L2 || i === R2) && b.value ? b.value : v; /* a browser calls a trigger pressed when it's barely moved, so go by how far */ was[i] = now[i]; now[i] = v > (was[i] ? 0.22 : 0.34) ? 1 : 0; if (now[i] && !was[i]){ any = true; mute[i] = 0; } held[i] = now[i] ? held[i] + dt : was[i] ? held[i] : 0; }
    const [lx, ly] = stick(g, 0), [rx, ry] = stick(g, 2), fresh = !P.on; if (any || Math.hypot(lx, ly) > 0.3 || Math.hypot(rx, ry) > 0.3){ use(true); if ((lockT -= dt) <= 0){ lockT = 15; awake(); } } else lockT -= dt;
    if (!P.on) return;
    P.menu = !!(now[START] && !was[START]); const mapHit = now[BACK] && !was[BACK];
    // L1: tap it to wave, hold it for the wheel. Point with either stick and let go
    if (o.wheel){ const W = o.wheel; if (W.on && wheelMine){ if (!now[L1]){ W.done(true); wheelMine = false; hush(); return; } if (now[B] && !was[B]){ W.done(false); wheelMine = false; hush(); return; } if (now[A] && !was[A]){ W.done(true); wheelMine = false; hush(); return; } const hx = now[RIGHT] - now[LEFT], hy = now[DOWN] - now[UP]; if (hx || hy) W.aim(hx, hy); else W.stick(lx, ly, rx, ry); for (let i = 0; i < N; i++) if (now[i] && i !== L1) mute[i] = 1; P.menu = false; return; } wheelMine = false; }
    if (now[L1] && held[L1] > 0.20 && !mute[L1]){ mute[L1] = 1; if (o.wheel && !scope() && o.wheel.open('pad')){ wheelMine = true; return; } P.menu = true; } if (!now[L1] && was[L1] && !mute[L1] && held[L1] < 0.45) P.wave = true;
    if (document.querySelector('#padcard.on')){ hush(); return; }      // the controller card reads the buttons itself
    if (mapHit && o.map && o.map()){ for (let i = 0; i < N; i++) if (now[i]) mute[i] = 1; last = null; return; }
    const box = scope(); if (box && fresh && box.id === 'title'){ now.forEach((v, i) => { if (v) mute[i] = 1; }); last = box; dirWas = 'x'; land(first(box)); P.menu = false; return; }      // the first press on the title only says hello: nothing starts by accident
    if (box){ if (box.id === 'chat'){ const hit = (b, q) => { if (now[b] && !was[b] && !mute[b]){ const e = box.querySelector(q); if (e) e.click(); } }; hit(X, '[data-do=hug],[data-do=pet]'); hit(Y, '[data-do=inside]'); } menus(box, dt, lx, ly, ry); if (box.id === 'rack') P.cx = rx; if (box.id === 'bigmap' && o.mapStick) o.mapStick(dt, rx, ry, (val[R2] > 0.12 ? val[R2] : 0) - (val[L2] > 0.12 ? val[L2] : 0)); for (let i = 0; i < N; i++) if (now[i]) mute[i] = 1; P.wave = P.menu = false; return; }
    last = null; if (P.menu){ for (let i = 0; i < N; i++) if (now[i]) mute[i] = 1; esc(); return; }
    P.x = lx; P.y = ly; const c = Math.hypot(rx, ry), k = c ? Math.pow(c, 0.7) : 0; P.cx = rx * k; P.cy = ry * k; P.lt = squeeze(val[L2]); P.rt = squeeze(val[R2]);
    if (o.walking()){ const d = (P.hit(RIGHT) || P.hit(L2) ? 1 : 0) - (P.hit(LEFT) ? 1 : 0); if (d) o.jump(d); if (P.hit(UP)) o.card(); if (P.hit(DOWN)) o.radio(); if (P.hit(11)) o.recenter(); if (P.hit(L3)) o.keepRunning(); } else if (o.looking()) o.look(dt, P); };
  const hush = () => { for (let i = 0; i < N; i++) if (now[i]) mute[i] = 1; P.wave = P.menu = false; }; let wheelMine = false; P.quiet = hush;
  /** a shake in the hands, on controllers that have one. big and small: the two motors, 0 to 1 */
  P.rumble = (big, small, ms) => { if (!P.on || !o.rumble || !o.rumble()) return; try { const g = navigator.getGamepads()[idx], v = g && g.vibrationActuator; if (v && v.playEffect) v.playEffect('dual-rumble', {startDelay: 0, duration: ms, strongMagnitude: Math.min(1, big), weakMagnitude: Math.min(1, small)}).catch(() => {}); } catch (e) {} };
  P.BTN = {A, B, X, Y, L1, R1, L2, R2, L3}; return P;
}
