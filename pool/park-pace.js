// Keeping it smooth. The park watches how fast its own pictures come. When they come slow it gives up a little sharpness first, because you hardly
// see that, then a little more if it helped. If it didn't help, the pixels aren't what's slow, and it puts them back. When the machine is really struggling
// it gives up the extras too. And when there's room again, it takes the sharpness back.
const FLOOR = 0.72, LAST = 0.6;      // how soft it will go to run smoothly, and how soft it will go to run at all
/** auto: the park picked its own settings. start: how sharp it ended up last time (read P.scale before the first picture). set(k): draw at this much of full sharpness. strip(n): give up the extras, 1 then 2. tell(): you picked these settings and they're too much */
export function createPace({auto, start = 1, set, strip, tell, learn = () => {}}){
  const P = {on: true, auto, scale: 1, stage: 0, fps: 0, pixels: true}; let t0 = 0, last = 0, t = 0, n = 0, long = 0, slow = 0, mid = 0, fast = 0, skip = 0, tried = [], cap = 1, capT = 0, wait = 90000, upT = -1e9;
  const go = k => { P.scale = k; skip = 1; set(k); learn(Math.max(FLOOR, k)); };
  if (start < 1 && start >= FLOOR) P.scale = start;
  P.step = (now, hidden) => { if (!P.on) return; const d = now - last; last = now; if (!t0) t0 = now;
    if (hidden || now - t0 < 5000){ t = n = long = 0; return; }      // a tab nobody is looking at, or the first few seconds while everything gets ready: not how fast it runs
    if (d > 400){ if (++long < 3){ t = n = 0; return; } } else long = 0;      // one long frame is a hitch; three in a row is how fast this machine draws the park
    t += d; n++; if (t < 1500) return; const fps = P.fps = n * 1000 / t; t = n = 0; if (skip){ skip--; return; }      // changing the sharpness takes a moment, and that moment doesn't count
    if (cap < 1 && now > capT) cap = 1;
    if (fps < 28){ fast = mid = 0; tried = []; const dire = fps < 14; if (!dire && ++slow < 2) return; slow = 0;      // really slow: don't wait to be sure
      if (P.scale > LAST + 0.02){ go(dire ? LAST : Math.max(LAST, P.scale - 0.14)); return; }
      if (!P.auto){ P.on = false; tell(); return; }      // you picked it, so the park only softens the picture; the rest is your call
      P.stage++; if (P.stage > 2) P.on = false; else strip(P.stage); return; }
    slow = 0;
    if (fps < 50){ fast = 0; if (!P.pixels || P.scale <= FLOOR || ++mid < 2) return; mid = 0;      // not slow, but you'd feel it. Three seconds of that
      if (now - upT < 12000){ cap = P.scale - 0.01; capT = now + wait; wait = Math.min(6e5, wait * 2); upT = -1e9; tried = []; }      // it just tried to be sharper, and that was too much: leave it alone for a while
      else if (tried.length && fps < tried[tried.length - 1].fps * 1.03 && tried.length >= 2){ P.pixels = false; go(tried[0].scale); tried = []; return; }      // softer twice and no faster: it isn't the pixels, so have them back
      tried.push({scale: P.scale, fps}); go(Math.max(FLOOR, P.scale - 0.08)); return; }
    mid = 0; if (fps < 54){ fast = 0; return; }
    tried = []; if (++fast >= 6 && P.scale < cap - 0.005 && P.stage === 0){ fast = 0; upT = now; go(Math.min(cap, P.scale + 0.08)); } };
  return P;
}
