"""Surfaces for the pool: broom-finished concrete, plaster, glazed waterline tile, coping stone. Built from filtered noise so nothing repeats in a way you notice."""
import numpy as np, cv2, os; from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../pool/tex/'); S = 1024; R = np.random.RandomState(7)
def spec(beta, lo=1, hi=1e9, aniso=(1, 1), seed=0):
    r = np.random.RandomState(seed); f = np.fft.fft2(r.normal(size=(S, S))); fy = np.fft.fftfreq(S)[:, None] * S * aniso[1]; fx = np.fft.fftfreq(S)[None] * S * aniso[0]; k = np.hypot(fx, fy); k[0, 0] = 1; a = k ** (-beta / 2) * (k >= lo) * (k <= hi); n = np.real(np.fft.ifft2(f * a)); return (n / n.std()).astype(np.float32)
def wrapblur(a, s): p = int(s * 3) + 1; b = cv2.copyMakeBorder(a.astype(np.float32), p, p, p, p, cv2.BORDER_WRAP); return cv2.GaussianBlur(b, (0, 0), s)[p:-p, p:-p]
def normal(h, k): dx = (np.roll(h, 1, 1) - np.roll(h, -1, 1)) * k; dy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * k; n = np.dstack([dx, -dy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); return n
def save(name, col, h, k, q=82, nq=58, size=1024):
    Image.fromarray((np.clip(col, 0, 1) * 255 + .5).astype(np.uint8)).resize((size, size), Image.LANCZOS).save(OUT + name + '.webp', quality=q, method=6)
    if h is not None: Image.fromarray(((normal(h, k) * .5 + .5) * 255 + .5).astype(np.uint8)).resize((size, size), Image.LANCZOS).save(OUT + name + '_n.avif', quality=nq, subsampling='4:4:4', speed=4)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); hx = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
def cracks(n, seed, wob=.35, w=1.3):
    r = np.random.RandomState(seed); m = np.zeros((S, S), np.float32)
    def run(x, y, a0, L, depth):
        a = a0; pts = []
        for i in range(L):
            a += (a0 - a) * .10 + r.normal() * .16; x += np.cos(a) * 3; y += np.sin(a) * 3; pts.append((x, y))
            if depth < 1 and r.rand() < .012: run(x, y, a0 + r.choice([-1, 1]) * r.uniform(.5, 1.0), int(L * .3), depth + 1)
        for ox in (-S, 0, S):
            for oy in (-S, 0, S): cv2.polylines(m, [np.round((np.array(pts) + [ox, oy]) * 8).astype(np.int32)], False, 1.0 if depth == 0 else .7, int(np.ceil(w)), cv2.LINE_AA, 3)
    for _ in range(n): x, y = r.rand(2) * S; run(x, y, r.rand() * 6.28, int(r.uniform(60, 150)), 0)
    return m
# 1. the deck: poured concrete, broomed, twenty summers old. One repeat is 2.6 m.
broom = spec(1.1, 6, 400, (.035, 1), 1); fine = spec(.3, 120, 512, seed=2); mid = spec(1.8, 6, 90, seed=3); big = spec(2.6, 1, 10, seed=4); pits = (spec(.2, 60, 300, seed=5) > 3.0).astype(np.float32); pits = wrapblur(pits, 1.4) * 4; ck = cracks(1, 5); agg = spec(.1, 90, 420, seed=6)
h = broom * .30 + fine * .16 + mid * .10 - pits * 1.4 - wrapblur(ck, .8) * 3.2; base = hx('#cfc7b8'); tone = 1 + big * .030 + mid * .022 + broom * .016 + fine * .020; sand = ss(1.5, 2.6, agg)[..., None]; dark = ss(1.7, 2.7, -agg)[..., None]
col = base * tone[..., None]; col = col * (1 - sand * .10) + np.array([.86, .82, .74]) * sand * .10; col = col * (1 - dark * .16); st = ss(.7, 2.0, spec(2.4, 2, 26, seed=8))[..., None]; col = col * (1 - st * np.array([.030, .040, .052])); col *= (1 - np.clip(wrapblur(ck, .7), 0, 1) * .42)[..., None]; col *= (1 - np.clip(pits, 0, 1) * .18)[..., None]; save('deck', col, h, .62)
# 2. plaster on the pool floor: white with a breath of blue, trowel marks, a little scale
tr = spec(2.0, 3, 60, seed=21); f2 = spec(.6, 60, 500, seed=22); b2 = spec(2.6, 1, 8, seed=23); col = hx('#dcecee') * (1 + tr * .014 + f2 * .010 + b2 * .016)[..., None]; sc = ss(1.2, 2.4, spec(1.6, 5, 60, seed=24))[..., None]; col = col * (1 - sc * np.array([.05, .03, .02])); save('plaster', col, tr * .22 + f2 * .10, .5, 78, 50, 512)
# 3. waterline tile, 8 across: cobalt glaze, no two the same, pale grout
n = 8; u = np.arange(S) / S * n; U, V = np.meshgrid(u, u); iu, iv = U.astype(int), V.astype(int); fu, fv = U - iu, V - iv; e = np.minimum(np.minimum(fu, 1 - fu), np.minimum(fv, 1 - fv)); t = ss(.022, .050, e); T1 = R.rand(n, n); T2 = R.rand(n, n); gl = spec(1.8, 8, 120, seed=31); pal = [hx('#1d4f9c'), hx('#2766b4'), hx('#174489'), hx('#3a7cc6'), hx('#205aa6')]; tc = np.stack([pal[int(q * 5) % 5] for q in T1.ravel()]).reshape(n, n, 3)[iv, iu]; tc = tc * (1 + (T2[iv, iu] - .5) * .16 + gl * .035)[..., None]; tc = tc * (1 - ss(.12, .04, e) * .16)[..., None] + (ss(.5, 0, np.hypot(fu - .3, fv - .3)) * .035)[..., None]; gr = hx('#c4cbd0') * (1 + spec(.6, 60, 500, seed=33) * .05)[..., None]; col = gr * (1 - t[..., None]) + tc * t[..., None]; tilt = ((R.rand(n, n) - .5)[iv, iu] * (fu - .5) + (R.rand(n, n) - .5)[iv, iu] * (fv - .5)) * .9; save('tile', col, t * 1.4 + tilt + gl * .03, 2.2, 84, 60, 512)
# 4. coping: cast stone, tight and pale, a little chipped
f4 = spec(.5, 40, 500, seed=41); m4 = spec(1.9, 3, 60, seed=42); p4 = wrapblur((spec(.2, 50, 260, seed=43) > 2.9).astype(np.float32), 1.6) * 4; col = hx('#d9d3c6') * (1 + m4 * .020 + f4 * .022)[..., None] * (1 - np.clip(p4, 0, 1) * .22)[..., None]; save('coping', col, f4 * .14 + m4 * .06 - p4, .7, 80, 52, 512)
# 5. a grime and wear map, big and soft: r stains, g where water sits, b sun-bleach. One repeat is 23 m.
r5 = ss(-.2, 2.2, spec(2.2, 2, 60, seed=51)); g5 = ss(-.4, 1.8, spec(2.7, 2, 40, seed=52)); b5 = (spec(2.5, 1, 20, seed=53) * .22 + .5).clip(0, 1); Image.fromarray((np.dstack([r5, g5, b5]) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(OUT + 'wear.webp', quality=82, method=6)
print({f: os.path.getsize(OUT + f) for f in sorted(os.listdir(OUT))})
