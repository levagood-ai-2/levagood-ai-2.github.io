"""a small block of cloud: perlin-worley billows in one channel, finer worley wisps in the other. Tiles in every direction."""
import os, numpy as np, numba, gzip
@numba.njit(cache=True)
def worley(N, cells, seed):
    np.random.seed(seed); P = np.random.rand(cells, cells, cells, 3); out = np.zeros((N, N, N), np.float32)
    for z in range(N):
        for y in range(N):
            for x in range(N):
                px, py, pz = x / N * cells, y / N * cells, z / N * cells; cx, cy, cz = int(px), int(py), int(pz); m = 9.
                for a in range(-1, 2):
                    for b in range(-1, 2):
                        for c in range(-1, 2):
                            q = P[(cz + a) % cells, (cy + b) % cells, (cx + c) % cells]; d = (cz + a + q[0] - pz) ** 2 + (cy + b + q[1] - py) ** 2 + (cx + c + q[2] - px) ** 2
                            if d < m: m = d
                out[z, y, x] = 1 - min(1., np.sqrt(m))
    return out
@numba.njit(cache=True)
def perlin(N, cells, seed):
    np.random.seed(seed); G = np.random.randn(cells, cells, cells, 3); out = np.zeros((N, N, N), np.float32)
    for z in range(N):
        for y in range(N):
            for x in range(N):
                p = (z / N * cells, y / N * cells, x / N * cells); i = (int(p[0]), int(p[1]), int(p[2])); f = (p[0] - i[0], p[1] - i[1], p[2] - i[2]); u = (f[0] ** 3 * (f[0] * (f[0] * 6 - 15) + 10), f[1] ** 3 * (f[1] * (f[1] * 6 - 15) + 10), f[2] ** 3 * (f[2] * (f[2] * 6 - 15) + 10)); s = 0.
                for a in range(2):
                    for b in range(2):
                        for c in range(2):
                            g = G[(i[0] + a) % cells, (i[1] + b) % cells, (i[2] + c) % cells]; w = (u[0] if a else 1 - u[0]) * (u[1] if b else 1 - u[1]) * (u[2] if c else 1 - u[2]); s += w * (g[0] * (f[0] - a) + g[1] * (f[1] - b) + g[2] * (f[2] - c))
                out[z, y, x] = s
    return out
N = 64; W1 = worley(N, 3, 1) * .55 + worley(N, 6, 2) * .30 + worley(N, 12, 3) * .15; pf = perlin(N, 3, 4) + perlin(N, 6, 5) * .5 + perlin(N, 12, 6) * .25; pf = (pf - pf.min()) / np.ptp(pf); base = pf * .55 + W1 * .75; lo, hi = np.percentile(base, [1, 99.7]); base = np.clip((base - lo) / (hi - lo), 0, 1); det = worley(N, 6, 7) * .5 + worley(N, 12, 8) * .32 + worley(N, 21, 9) * .18; lo, hi = np.percentile(det, [1, 99.5]); det = np.clip((det - lo) / (hi - lo), 0, 1)
o = np.stack([base, det], -1); b = (o * 255).astype(np.uint8).tobytes(); z = gzip.compress(b, 9); open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../pool/tex/') + 'cloud64.bin.gz', 'wb').write(z); print(len(b), len(z), base.mean(), det.mean())
