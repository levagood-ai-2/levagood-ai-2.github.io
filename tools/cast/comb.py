"""Hair, combed: parted in the middle, laid over the head lock by lock, let fall over the shoulders. Geometry and texture, no library hair."""
import numpy as np, cv2, people as P
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates
from paint import hexc, blur
S = P.smooth
def rays(o, d, A, B, C, far=True):
    """how far each ray from o along d goes before it leaves the mesh"""
    e1, e2 = B - A, C - A; out = np.full(len(d), np.nan); q = o - A; r = np.cross(q, e1); er = (e2 * r).sum(1)
    for i, v in enumerate(d):
        h = np.cross(v, e2); a = (e1 * h).sum(1); ok = np.abs(a) > 1e-12; f = 1 / np.where(ok, a, 1); u = f * (q * h).sum(1); w = f * (r @ v); t = f * er; m = ok & (u >= -1e-5) & (w >= -1e-5) & (u + w <= 1.00002) & (t > .01)
        if m.any(): out[i] = t[m].max() if far else t[m].min()
    return out
def dirs(az, el): az, el = np.radians(az), np.radians(el); return np.stack([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)], -1)
class Skull:
    """the size of the head in every direction from its middle, both sides alike"""
    def __init__(s, mesh, c, step=5, soft=1.7):
        s.c = c; s.az = np.arange(-180, 180, step); s.el = np.arange(-60, 91, step); s.st = step; a, e = np.meshgrid(s.az, s.el); T = mesh['idx']; p = mesh['pos']; R = rays(c, dirs(a.ravel(), e.ravel()), p[T[:, 0]], p[T[:, 1]], p[T[:, 2]]).reshape(a.shape)
        M = np.concatenate([R[:, :1], R[:, :0:-1]], 1); R = np.fmax(R, M); bad = np.isnan(R)
        for _ in range(60):
            if not bad.any(): break
            Q = np.pad(np.where(bad, 0, R), 1, mode='wrap'); W = np.pad((~bad).astype(float), 1, mode='wrap'); Q[0] = Q[1]; Q[-1] = Q[-2]; W[0] = W[1]; W[-1] = W[-2]; n = sum(np.roll(np.roll(W, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1))[1:-1, 1:-1]; v = sum(np.roll(np.roll(Q, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1))[1:-1, 1:-1]; f = bad & (n > 0); R[f] = (v / np.maximum(n, 1e-9))[f]; bad = bad & ~f
        pad = 8; X = np.concatenate([R[:, -pad:], R, R[:, :pad]], 1).astype(np.float32); X = np.maximum(cv2.GaussianBlur(X, (0, 0), soft), X * .5 + .5 * cv2.GaussianBlur(X, (0, 0), 1.0)) if soft > 1 else X; s.R = cv2.GaussianBlur(X, (0, 0), .9 if soft > 1 else soft)[:, pad:-pad]
    def r(s, d):
        d = d / np.linalg.norm(d, axis=-1, keepdims=True); az = np.degrees(np.arctan2(d[..., 0], d[..., 2])); el = np.degrees(np.arcsin(np.clip(d[..., 1], -1, 1))); X = np.concatenate([s.R, s.R[:, :1]], 1); return map_coordinates(X, [np.clip((el + 60) / s.st, 0, len(s.el) - 1), (az + 180) / s.st % len(s.az)], order=1, mode='nearest')
def zmap(p, y0, G=.004, N=150):
    """the front and the back of the body, straight on: z at every (x, y)"""
    F = np.full((N, N), -9.); B = np.full((N, N), 9.); v = p['pos']; X = (v[:, 0] / G + N / 2); Y = (v[:, 1] - y0) / G + N * .85
    for t in p['idx']:
        x, y, z = X[t], Y[t], v[t, 2]; x0, x1, a0, a1 = int(max(0, np.floor(x.min()))), int(min(N - 1, np.ceil(x.max()))), int(max(0, np.floor(y.min()))), int(min(N - 1, np.ceil(y.max())))
        if x1 < x0 or a1 < a0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(a0, a1 + 1)); d = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
        if abs(d) < 1e-9: continue
        a = ((y[1] - y[2]) * (gx - x[2]) + (x[2] - x[1]) * (gy - y[2])) / d; b = ((y[2] - y[0]) * (gx - x[2]) + (x[0] - x[2]) * (gy - y[2])) / d; c = 1 - a - b; m = (a >= -.02) & (b >= -.02) & (c >= -.02); q = a * z[0] + b * z[1] + c * z[2]; s = (slice(a0, a1 + 1), slice(x0, x1 + 1)); F[s] = np.where(m, np.maximum(F[s], q), F[s]); B[s] = np.where(m, np.minimum(B[s], q), B[s])
    def at(M, x, y): return map_coordinates(M, [np.clip((y - y0) / G + N * .85, 0, N - 1), np.clip(x / G + N / 2, 0, N - 1)], order=0)
    return lambda x, y: (lambda f, b: (np.where(f > -5, f, np.nan), np.where(b < 5, b, np.nan)))(at(F, x, y), at(B, x, y))
def noise1(r, n, k): c = r.normal(size=int(n / k) + 4); x = np.arange(n) / k; i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f); return c[i] * (1 - f) + c[i + 1] * f
def comb(o, seed):
    """-> fix(parts, WB) for people.compose: puts a new shell (the hair itself, solid) and hair (loose locks over it) on the head"""
    g = dict(a0=35, a1=126, az=(62, 186), el=(-12, -28), bulge=(15, 0), fan=(.056, .112), ears=.016, end=(.24, .28), split=.42, vol=.007, hug=.004, wave=0., turns=3., cols=26, rows=26, cards=34, w0=.030, clear=.007, fly=.006, part=.0022, own=.06, skull=None, hs=1.0, cz=.004, cy=.099, round=2.3, roll=.13, tilt=1., len=(.84, 1.045), line=True); g.update(o)
    def f(parts, WB):
        hd = WB['head'][:3, 3].copy(); c = hd + np.array([0, g['cy'], g['cz']]); r = np.random.RandomState(seed); hp = parts['head']; body = parts['body']
        if g['ears']: d = hp['pos'] - hd; q = S((np.abs(d[:, 0]) - .040) / .012) * S(1 - np.abs(d[:, 1] - .062) / .050) * S(1 - np.abs(d[:, 2] + .012) / .050); hp['pos'] = hp['pos'].copy(); hp['pos'][:, 0] -= np.sign(d[:, 0]) * q * g['ears']
        if g['skull']:
            A = P.avatar(g['skull'], True); m = dict(A['parts']['head']); m['pos'] = (m['pos'] - A['W']['head'][:3, 3]) * g['hs'] + hd
        else: m = hp
        K = Skull(m, c, 5, g['round']); K0 = Skull(hp if g['skull'] else m, c, 5, .5); zm = zmap(body, hd[1]); allp = P.join(dict(hp, morphs={}), dict(body, morphs={})); tree = cKDTree(allp['pos'])
        if g.get('mask') is not None: q = g['mask'](hp['uv'])[:, None]; d = hp['pos'] - c; hp['pos'] = c + d * (1 - g['own'] * q)
        sheets, cards = [], []; n1 = 15; rows = g['rows'] + n1; sp = g['split']
        for side in (1, -1):
            for grp, (ua, ub) in (((0, (0, sp + .05)), (1, (sp - .05, 1.0))) if sp > 0 else ((1, (0, 1.0)),)):
                U = np.linspace(ua, ub, g['cols']); al = np.radians(g['a0'] + (g['a1'] - g['a0']) * U ** .95); d0 = np.stack([np.full_like(U, .012), np.sin(al), np.cos(al)], -1); d0 /= np.linalg.norm(d0, axis=1, keepdims=True)
                az1 = g['az'][0] + (g['az'][1] - g['az'][0]) * U ** 1.05; el1 = g['el'][0] + (g['el'][1] - g['el'][0]) * U; d1 = dirs(az1, el1); t = np.linspace(0, 1, n1)[None, :, None]; om = np.arccos(np.clip((d0 * d1).sum(1), -1, 1))[:, None, None]; D = (np.sin((1 - t) * om) * d0[:, None] + np.sin(t * om) * d1[:, None]) / np.sin(om)
                bz = np.radians(g['bulge'][0]) * (1 - U[:, None]) ** 2 * np.sin(np.pi * t[..., 0]); cs, sn = np.cos(bz), np.sin(bz); D = np.stack([D[..., 0] * cs + D[..., 2] * sn, D[..., 1], -D[..., 0] * sn + D[..., 2] * cs], -1); tt = t[..., 0]
                rad = K.r(D) + g['hug'] + g['vol'] * (.25 + .75 * S(tt / .30)) * (1 - .45 * S((tt - .5) / .5)) * (.30 + .70 * np.minimum(1, U[:, None] * 5)); edge = S(U[:, None] / g['roll']); rad = (K0.r(D) + .0012) * (1 - edge) + rad * edge; G = c + D * rad[..., None]
                ye = hd[1] - (g['end'][0] + (g['end'][1] - g['end'][0]) * S(U)); p1 = G[:, -1]; T1 = G[:, -1] - G[:, -2]; T1 /= np.linalg.norm(T1, axis=1, keepdims=True); n2 = rows - n1; ds = ((p1[:, 1] - ye) / n2)[:, None]; pts = [p1]
                for k in range(n2): v = T1 * (1 - S((k + 1) / 5.)) + np.array([0, -1., 0]) * S((k + 1) / 5.); v = v / np.maximum(-v[:, 1:2], .35); pts.append(pts[-1] + v * ds)
                G = np.concatenate([G, np.stack(pts[1:], 1)], 1); i0 = n1 - 5
                for it in range(70):       # let it settle: smooth along each lock and across them, over the shoulders and never through anyone
                    M = G.copy(); M[:, i0:-1, ::2] = .4 * G[:, i0:-1, ::2] + .3 * (G[:, i0 - 1:-2, ::2] + G[:, i0 + 1:, ::2]); M[:, -1, ::2] = .5 * M[:, -1, ::2] + .5 * (2 * M[:, -2, ::2] - M[:, -3, ::2]); X = M[:, i0:].copy(); X[1:-1, :, ::2] = .6 * X[1:-1, :, ::2] + .2 * (X[:-2, :, ::2] + X[2:, :, ::2]); M[:, i0:] = X; V = M[:, i0:].reshape(-1, 3)
                    if grp == 0: xt = np.repeat(g['fan'][0] + (g['fan'][1] - g['fan'][0]) * (U / U[-1]), M.shape[1] - i0); V[:, 0] += (xt - V[:, 0]) * S((hd[1] + .01 - V[:, 1]) / .12) * .30
                    fz, bz_ = zm(V[:, 0], V[:, 1]); low = V[:, 1] < hd[1] - .045
                    if grp == 0: V[:, 2] = np.where(low & ~np.isnan(fz), np.maximum(V[:, 2], fz + g['clear']), V[:, 2])
                    else: V[:, 2] = np.where(low & ~np.isnan(bz_), np.minimum(V[:, 2], bz_ - g['clear']), V[:, 2])
                    dd, j = tree.query(V); nn = allp['nrm'][j]; gap = ((V - allp['pos'][j]) * nn).sum(1); push = np.where(dd < .05, np.clip(g['clear'] * .8 - gap, 0, .02), 0); V = V + nn * push[:, None]; M[:, i0:] = V.reshape(M[:, i0:].shape); G = M
                zc = hd[2] - .005
                def normals(G):
                    du = np.gradient(G, axis=0); dv = np.gradient(G, axis=1); n = np.cross(dv, du); n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9); out = G - np.array([0, 0, zc]); out[..., 1] = np.where(np.arange(G.shape[1])[None] < n1, G[..., 1] - c[1], 0); n *= np.where((n * out).sum(-1, keepdims=True) < 0, -1, 1)
                    for k in range(3): n[..., k] = cv2.GaussianBlur(n[..., k].astype(np.float32), (0, 0), 1.3)
                    e = out / np.maximum(np.linalg.norm(out, axis=-1, keepdims=True), 1e-9); q = S(1 - np.arange(G.shape[1])[None, :, None] / (n1 + 6.)) * .55; n = n * (1 - q) + e * q; return n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)
                N = normals(G); ac = np.gradient(G, axis=0); ac /= np.maximum(np.linalg.norm(ac, axis=-1, keepdims=True), 1e-9); s = np.linspace(0, 1, rows)[None]; ln = np.concatenate([np.zeros((len(U), 1)), np.cumsum(np.linalg.norm(np.diff(G, axis=1), axis=-1), 1)], 1); s = ln / ln[:, -1:]
                # locks: the sheet is not flat, it is a row of them
                rid = noise1(r, len(U), 2.2)[:, None]; G = G + N * (rid * .0022 * S((s - .10) / .3))[..., None]
                if g['wave']: am = g['wave'] * S((s - .22) / .5); ph = 6.283 * g['turns'] * s + (noise1(r, len(U), 5) * 1.0)[:, None] + side * .8; G = G + ac * (np.sin(ph) * am)[..., None] + N * ((np.cos(ph) * .6 + .55) * am)[..., None]; N2 = normals(G); N = N * .45 + N2 * .55; N /= np.linalg.norm(N, axis=-1, keepdims=True)
                sheets.append((side, grp, U, s, G, N))
                nc = int(round(g['cards'] * (ub - ua))); uw = ln[:, -1].mean()
                for k in range(nc):
                    uc = (k + r.uniform(.1, .9)) / nc; edge = grp == 0 and k < 2; s0 = 0; s1 = r.uniform(*g['len']); M_ = max(12, int(rows * .62)); q = np.linspace(s0, s1, M_); cu = uc * (len(U) - 1); ci = np.interp(np.minimum(q, 1), np.array([map_coordinates(s, [[cu], [i]], order=1)[0] for i in range(rows)]), np.arange(rows)); wid = g['w0'] * r.uniform(.7, 1.15) * (.6 if edge else 1)
                    wd = wid * (.5 + .5 * S((q - s0) / .18)) * (1 - .5 * S((q - .72) / .3)); h = r.uniform(.0016, g['fly']) * S((q - s0) / .08) + r.uniform(0, .010) * S((q - .55) / .45); dr = r.uniform(-.012, .012) * S((q - .25) / .7); own = r.uniform(-1, 1) * .5 * g['wave'] * np.sin(6.283 * g['turns'] * .8 * q + r.uniform(0, 6.28)) * S((q - .3) / .4)
                    smp = lambda A, a, b: np.stack([map_coordinates(A[..., i], [a, b], order=1, mode='nearest') for i in range(3)], -1)
                    P0 = smp(G, np.full(M_, cu), ci); Na = smp(N, np.full(M_, cu), ci); Ac = smp(ac, np.full(M_, cu), ci); Ac -= Na * (Ac * Na).sum(1, keepdims=True); Ac /= np.maximum(np.linalg.norm(Ac, axis=1, keepdims=True), 1e-9); Na /= np.linalg.norm(Na, axis=1, keepdims=True)
                    ex = np.maximum(0, q - 1)[:, None]; P0 = P0 + ex * uw * np.array([0, -1, 0]); tw = r.uniform(-.35, .35) * S((q - .35) / .6); col = []
                    for x in (-1, 0, 1): du = (cu + x * wd * .5 / np.maximum(np.linalg.norm(np.gradient(G, axis=0)[int(cu), np.round(ci).astype(int)], axis=1), 1e-3)); base = smp(G, np.clip(du, 0, len(U) - 1), ci) * .7 + (P0 + Ac * (x * wd * .5)[:, None]) * .3 + ex * uw * np.array([0, -1, 0]) * .7; col.append((base + Na * (h + (.0014 if x == 0 else 0) + x * wd * .5 * tw)[:, None] + Ac * (dr + own)[:, None], Na + Ac * ((x * .20 + tw * -.35) * g['tilt'])[:, None]))
                    cards.append((side, q, np.stack([a for a, _ in col], 1), np.stack([b for _, b in col], 1), r.randint(0, 6), grp))
        hb, sb = P.BONES.index('head'), P.BONES.index('spine2')
        def mesh(items, uvf):
            V, NN, UV, I = [], [], [], []; n = 0
            for it in items:
                pos, nor, uv = uvf(it); a, b = pos.shape[:2]; side = it[0]; pos, nor = pos.copy(), nor.copy(); pos[..., 0] *= side; nor[..., 0] *= side; ids = np.arange(a * b).reshape(a, b); q = np.stack([ids[:-1, :-1], ids[1:, :-1], ids[1:, 1:], ids[:-1, 1:]], -1).reshape(-1, 4); tr = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); v = pos.reshape(-1, 3); nn = nor.reshape(-1, 3); nn = nn / np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9); fn = np.cross(v[tr[:, 1]] - v[tr[:, 0]], v[tr[:, 2]] - v[tr[:, 0]]); fl = (fn * (nn[tr[:, 0]] + nn[tr[:, 1]] + nn[tr[:, 2]])).sum(1) < 0; tr[fl] = tr[fl][:, ::-1]; V.append(v); NN.append(nn); UV.append(uv.reshape(-1, 2)); I.append(tr + n); n += len(v)
            V = np.concatenate(V); w = np.zeros((len(V), len(P.BONES))); k = S((hd[1] - .06 - V[:, 1]) / .16) * .6; w[:, hb] = 1 - k; w[:, sb] = k; return dict(pos=V, nrm=np.concatenate(NN), uv=np.concatenate(UV), w=w, idx=np.concatenate(I), morphs={})
        def us(it): side, grp, U, s, G, N = it; u = (U - U[0]) / (U[-1] - U[0]); return G, N, np.stack([np.broadcast_to((u * .488 + .006 + .5 * grp)[:, None], s.shape), np.clip(s * .995 + .002, 0, 1)], -1)
        def uc_(it): side, q, p, n, v, grp = it; return p, n, np.stack([np.broadcast_to((v + np.array([.04, .5, .96])) / 6, (len(q), 3)), np.broadcast_to(np.clip((q - q[0]) / (q[-1] - q[0]) * .985 + .008, 0, 1)[:, None], (len(q), 3))], -1)
        if g['line']: al = np.radians(np.linspace(g['a0'] + 4, g['a1'] + 2, 22)); D = np.stack([np.zeros_like(al), np.sin(al), np.cos(al)], -1); q = c + D * (K.r(D) + g['hug'] * .2 - .003)[:, None]; X = np.stack([q + np.array([x, -abs(x) * .3, 0]) for x in (-.0035, 0, .0035)], 1); sheets.append((1, 2, None, None, X, np.repeat(D[:, None], 3, 1)))
        us0 = us; us = lambda it: us0(it) if it[2] is not None else (it[4], it[5], np.stack([np.broadcast_to(np.array([.4965, .5, .5035]), (22, 3)), np.broadcast_to(np.linspace(.1, .9, 22)[:, None], (22, 3))], -1))
        parts['shell'] = mesh(sheets, us); parts['hair'] = mesh(cards, uc_)
    return f
def strands(seed, W, H, dark, base, light, gold=.5, root=.55, tips=.5, wander=3.4):
    """hair as it looks up close: fine lines that run the same way, a little lighter here and there, darker at the root and lighter at the ends -> color (H, W, 3), height (H, W)"""
    r = np.random.RandomState(seed); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); lf = lambda a, b: cv2.resize(r.normal(size=(max(2, int(H / b)) + 3, max(2, int(W / a)) + 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC); mx = np.clip(xx + lf(60, 300) * wander + lf(16, 460) * wander * .3, 0, W - 1)
    lay = [cv2.remap(lf(a, b), mx, yy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT) * k for a, b, k in ((1.6, 190, .36), (3.0, 260, .30), (7, 330, .15), (30, 420, .17))]; h = sum(lay); h = (h - h.mean()) / h.std(); v = yy / H; L = np.clip(.55 + h * .155, 0, 1); d, b, l = hexc(dark), hexc(base), hexc(light); c = d + (b - d) * np.clip(L * 1.55, 0, 1)[..., None]
    sun = np.clip((lay[1] + lay[2] * .8 + lay[3] * .8 + lay[0] * .6 - .04) * 1.25, 0, 1) * np.clip(gold * (.35 + tips * 1.3 * np.clip(v * 1.15, 0, 1)), 0, 1); c = c + (l - c) * sun[..., None]; rt = 1 - (1 - root) * np.exp(-(v / .05) ** 1.2) ; c = c * rt[..., None]; return np.clip(c, 0, 1).astype(np.float32), h
def sheet_tex(seed, dark, base, light, gold=.5, tips=.5, scalp='#b98d74', rag=1., W=1024, H=1024):
    c, h = strands(seed, W, H, dark, base, light, gold, .60, tips); r = np.random.RandomState(seed + 5); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); v = yy / H; ln = .985 - (np.abs(noise1(r, W, 5)) * .045 + np.abs(noise1(r, W, 26)) * .055 + np.abs(noise1(r, W, 1.7)) * .03) * rag; a = np.clip((ln[None] - v) / .02 + .5, 0, 1); a = a * np.clip(1.15 + h * .30 - np.clip((v - .80) / .20, 0, 1) * 1.05 * rag, 0, 1) if True else a
    e = np.clip(xx / (W * .034), 0, 1); a = np.where(xx < W * .5, a * np.clip(.5 + (e - .55) * 2.2 + h * .42 * (1 - e), 0, 1), a); nm = np.dstack([-cv2.Sobel(blur(h, .7), cv2.CV_32F, 1, 0, ksize=3) * .15, np.zeros_like(h), np.ones_like(h)]); nm /= np.linalg.norm(nm, axis=-1, keepdims=True); ln_ = np.abs(xx - W * .5) < W * .0052; c = np.where(ln_[..., None], hexc(scalp) * (.92 + .05 * h[..., None]), c).astype(np.float32); a = np.where(ln_, 1, a); return dict(color=c, alpha=a.astype(np.float32), normal=(nm * .5 + .5).astype(np.float32))
def card_tex(seed, dark, base, light, gold=.55, tips=.6, rag=1., W=1024, H=1024):
    c, h = strands(seed + 40, W, H, dark, base, light, gold, .62, tips, 3.); r = np.random.RandomState(seed + 9); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); v = yy / H; u = (xx / W * 6) % 1; k = (xx / W * 6).astype(int); dens = np.array([1.15, 1.0, .8, .95, .6, .45])[np.minimum(k, 5)]
    env = np.clip(np.minimum(u, 1 - u) / .30, 0, 1) ** .7; ln = 1.0 - (np.abs(noise1(r, W, 3)) * .10 + np.abs(noise1(r, W, 14)) * .09) * rag; a = dens * env * 1.25 - .42 + h * .34; a = a - np.clip((v - .62) / .38, 0, 1) * .55 * rag; a = np.clip(a * 2.2 + .34, 0, 1) * np.clip((ln[None] - v) / .03, 0, 1) * np.clip(np.minimum(u, 1 - u) / .03, 0, 1); a = np.minimum(a, np.clip(v / .012 + .2, 0, 1)); return dict(color=c, alpha=a.astype(np.float32))
