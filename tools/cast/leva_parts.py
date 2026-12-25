"""leva's work gear: reflective tape on the coveralls, a utility belt with a cyan light in it, the name patch with the heart. Cut from and fitted to his own coveralls."""
from recipes import *; import build as BB
from scipy.spatial import cKDTree
def frame_surface(p):
    """nearest-surface helper on the coveralls"""
    t = cKDTree(p['pos']); return t
def weights_from(p, pts, k=4):
    d, i = cKDTree(p['pos']).query(pts, k=k); w = 1 / np.maximum(d, 1e-4) ** 2; w /= w.sum(1, keepdims=True); nb = 64; D = np.zeros((len(pts), 256))
    for a in range(k):
        for c in range(4): np.add.at(D, (np.arange(len(pts)), p['si'][i[:, a], c]), w[:, a] * p['sw'][i[:, a], c] / 255.)
    top = np.argsort(-D, 1)[:, :4]; tw = np.take_along_axis(D, top, 1); tw /= tw.sum(1, keepdims=True); q = np.floor(tw * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); return top.astype(np.uint8), q.astype(np.uint8)
def nrmls(pos, idx): n = np.zeros_like(pos); f = np.cross(pos[idx[:, 1]] - pos[idx[:, 0]], pos[idx[:, 2]] - pos[idx[:, 0]]); [np.add.at(n, idx[:, k], f) for k in range(3)]; return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
def belt(p, y0, y1, off=.011, n=72):
    P_ = p['pos']; band = P_[(P_[:, 1] > y0 - .05) & (P_[:, 1] < y1 + .05) & (np.abs(P_[:, 0]) < .24)]; c = band[:, [0, 2]].mean(0); th = np.arctan2(band[:, 0] - c[0], band[:, 2] - c[1]); r = np.hypot(band[:, 0] - c[0], band[:, 2] - c[1]); a = np.linspace(0, 2 * np.pi, n, endpoint=False); R = np.array([np.max(r[np.abs(np.angle(np.exp(1j * (th - x)))) < .16]) if (np.abs(np.angle(np.exp(1j * (th - x)))) < .16).any() else np.nan for x in a]); R = np.interp(np.arange(n), np.where(~np.isnan(R))[0], R[~np.isnan(R)]); k = np.array([1, 2, 3, 2, 1.]); R = np.convolve(np.r_[R[-2:], R, R[:2]], k / k.sum(), 'valid')
    prof = [(-.0, 0.0), (off * .8, .04), (off, .18), (off, .5), (off, .82), (off * .8, .96), (-.0, 1.0)]; V, U = [], []
    for j in range(n + 1):
        i = j % n; tilt = .012 * np.cos(a[i])
        for d, t in prof: rr = R[i] + d; V.append([c[0] + np.sin(a[i]) * rr, y0 + (y1 - y0) * t - tilt, c[1] + np.cos(a[i]) * rr]); U.append([j / n * 8, .02 + .30 * t])
    m = len(prof); F = [(j * m + q, (j + 1) * m + q, (j + 1) * m + q + 1) for j in range(n) for q in range(m - 1)] + [(j * m + q, (j + 1) * m + q + 1, j * m + q + 1) for j in range(n) for q in range(m - 1)]; V = np.array(V); U = np.array(U); F = np.array(F)
    # pouches, a radio and a ring of keys: rounded boxes standing on the belt
    def rbox(ang, w, h, d, dy, uv):
        nonlocal V, U, F; i = int(round(ang / (2 * np.pi) * n)) % n; ex = np.array([np.cos(a[i]), 0, -np.sin(a[i])]); ez = np.array([np.sin(a[i]), 0, np.cos(a[i])]); o = np.array([c[0], (y0 + y1) / 2 + dy, c[1]]) + ez * (R[i] + off + d * .42); g = 6; vs = []; us = []; fs = []; base = len(V)
        for face in range(6):
            b0 = len(vs)
            for u in range(g + 1):
                for v in range(g + 1):
                    s, t = u / g * 2 - 1, v / g * 2 - 1; q = [np.array([s, t, 1.]), np.array([-s, t, -1.]), np.array([1., t, -s]), np.array([-1., t, s]), np.array([s, 1., -t]), np.array([s, -1., t])][face]; sph = q / (np.sum(np.abs(q) ** 6)) ** (1 / 6); vs.append(o + ex * sph[0] * w / 2 + np.array([0, 1, 0]) * sph[1] * h / 2 + ez * sph[2] * d / 2); us.append([uv[0] + (s * .5 + .5) * uv[2], uv[1] + (.5 - t * .5) * uv[3]])
            for u in range(g):
                for v in range(g): q0 = base + b0 + u * (g + 1) + v; fs += [(q0, q0 + g + 1, q0 + g + 2), (q0, q0 + g + 2, q0 + 1)]
        V = np.vstack([V, vs]); U = np.vstack([U, us]); F = np.vstack([F, fs])
    rbox(1.25, .085, .11, .05, -.035, (0, .35, .24, .30)); rbox(1.75, .075, .10, .045, -.03, (0, .35, .24, .30)); rbox(-1.2, .062, .125, .040, -.02, (.26, .35, .2, .30)); rbox(-1.75, .095, .10, .05, -.03, (0, .35, .24, .30)); rbox(.0, .058, .046, .012, 0, (.50, .35, .12, .12)); return V, U, F
def patch(p, cx, cy, w, h, off=.0035, g=(14, 9)):
    """a flat badge laid over the cloth of the chest"""
    t = p['pos']; front = t[(t[:, 2] > 0) & (np.abs(t[:, 0] - cx) < w * 1.2) & (np.abs(t[:, 1] - cy) < h * 1.6)]; A = np.c_[front[:, 0], front[:, 1], front[:, 0] ** 2, front[:, 1] ** 2, front[:, 0] * front[:, 1], np.ones(len(front))]; co, *_ = np.linalg.lstsq(A, front[:, 2], rcond=None); f = lambda x, y: co @ np.array([x, y, x * x, y * y, x * y, 1]); res = front[:, 2] - A @ co; lift = np.percentile(res, 92) + off; V, U, F = [], [], []
    for i in range(g[0] + 1):
        for j in range(g[1] + 1): u, v = i / g[0], j / g[1]; x, y = cx + (u - .5) * w, cy + (.5 - v) * h; V.append([x, y, f(x, y) + lift]); U.append([u, v])
    for i in range(g[0]):
        for j in range(g[1]): a = i * (g[1] + 1) + j; F += [(a, a + 1, a + g[1] + 2), (a, a + g[1] + 2, a + g[1] + 1)]
    return np.array(V), np.array(U), np.array(F)
def gear_textures():
    import cairocffi as cairo
    S = 1024; s = cairo.ImageSurface(cairo.FORMAT_ARGB32, S, S); c = cairo.Context(s); C = lambda h, a=1: c.set_source_rgba(*hexc(h), a); C('#23262d'); c.paint(); C('#191b21'); c.rectangle(0, 0, S, S * .335); c.fill(); rnd = seeded(3)
    C('#3a3f4a'); [c.rectangle(0, S * y, S, 3) or c.fill() for y in (.045, .292)]; c.set_dash([14, 9]); c.set_line_width(3); C('#6d7480'); [(c.move_to(0, S * y), c.line_to(S, S * y), c.stroke()) for y in (.058, .283)]; c.set_dash([])
    C('#0b3a44'); c.rectangle(0, S * .135, S, S * .068); c.fill(); C('#56ecff'); c.rectangle(0, S * .150, S, S * .038); c.fill()       # the light strip
    c.save(); c.translate(0, S * .35); C('#2b2f38'); c.rectangle(0, 0, S * .24, S * .30); c.fill(); C('#20232a'); c.rectangle(0, 0, S * .24, S * .13); c.fill(); c.set_dash([10, 7]); c.set_line_width(3); C('#767d8a'); c.rectangle(10, 8, S * .24 - 20, S * .13 - 14); c.stroke(); c.rectangle(10, S * .13 + 10, S * .24 - 20, S * .17 - 22); c.stroke(); c.set_dash([]); C('#9aa2ae'); c.arc(S * .12, S * .105, 10, 0, 7); c.fill(); c.restore()
    c.save(); c.translate(S * .26, S * .35); C('#14161b'); c.rectangle(0, 0, S * .2, S * .3); c.fill(); C('#2c313b'); [c.rectangle(20, 40 + i * 13, S * .2 - 40, 6) or c.fill() for i in range(8)]; C('#1fb6cc'); c.rectangle(30, 170, S * .2 - 60, 50); c.fill(); C('#FF2E88'); c.arc(44, 255, 10, 0, 7); c.fill(); C('#8b93a1'); [c.arc(90 + i * 36, 255, 9, 0, 7) or c.fill() for i in range(3)]; c.restore()
    c.save(); c.translate(S * .50, S * .35); g = cairo.LinearGradient(0, 0, 0, S * .12); g.add_color_stop_rgba(0, .85, .87, .9, 1); g.add_color_stop_rgba(.5, .55, .58, .63, 1); g.add_color_stop_rgba(1, .78, .8, .84, 1); c.set_source(g); c.rectangle(0, 0, S * .12, S * .12); c.fill(); C('#2a2e36'); c.set_line_width(5); c.rectangle(16, 16, S * .12 - 32, S * .12 - 32); c.stroke(); c.restore()
    im = np.frombuffer(s.get_data(), np.uint8).reshape(S, S, 4)[:, :, 2::-1].astype(np.float32) / 255; n = blur(rnd.normal(size=(S, S)).astype(np.float32), 1.2) * .10; im = np.clip(im * (1 + n[..., None]), 0, 1); BB.Image.fromarray((im * 255).astype(np.uint8)).resize((512, 512), BB.Image.LANCZOS).save(BB.OUT + 'leva_gear.webp', quality=88)
    # the badge: stitched white oval, a red stripe, the name, the heart
    w, h = 768, 448; s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); c = cairo.Context(s); c.set_source_rgba(0, 0, 0, 0); c.paint(); c.save(); c.translate(w / 2, h / 2); c.scale(w * .47, h * .45); c.arc(0, 0, 1, 0, 7); c.restore(); C('#f4f2ec'); c.fill_preserve(); C('#c22236'); c.set_line_width(20); c.stroke(); c.save(); c.translate(w / 2, h / 2); c.scale(w * .43, h * .395); c.arc(0, 0, 1, 0, 7); c.restore(); c.set_dash([9, 6]); C('#c9c4b8'); c.set_line_width(4); c.stroke(); s.flush(); a = np.frombuffer(s.get_data(), np.uint8).reshape(h, w, 4).copy()
    from PIL import ImageDraw, ImageFont; im = BB.Image.fromarray(a[:, :, [2, 1, 0, 3]], 'RGBA'); d = ImageDraw.Draw(im); f = ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf', 188); d.text((w * .385, h * .47), 'leva', font=f, fill=(27, 29, 36, 255), anchor='mm'); heart, lite = heart_layer(.5, .5, .20); H = lambda q: cv2.resize(q[int(W * .39):int(W * .61), int(W * .39):int(W * .61)], (170, 170), interpolation=cv2.INTER_AREA); hx_, hy_ = int(w * .70), int(h * .30); em = np.zeros((h, w), np.float32)
    A = np.asarray(im).astype(np.float32) / 255; A = A.copy()
    for q, col in ((H(heart), '#FF2E88'), (H(lite), '#FF96C8')): r = A[hy_:hy_ + 170, hx_ - 10:hx_ + 160]; r[..., :3] = r[..., :3] * (1 - q[..., None]) + hexc(col) * q[..., None]; em[hy_:hy_ + 170, hx_ - 10:hx_ + 160] = np.maximum(em[hy_:hy_ + 170, hx_ - 10:hx_ + 160], q)
    BB.Image.fromarray((np.clip(A, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((512, 300), BB.Image.LANCZOS).save(BB.OUT + 'leva_patch.webp', quality=92); E = A[..., :3] * em[..., None]; BB.Image.fromarray((np.clip(E, 0, 1) * 255).astype(np.uint8)).resize((256, 150), BB.Image.LANCZOS).save(BB.OUT + 'leva_patch_e.webp', quality=90)
def run():
    b, Mc = coveralls('#1d4bbb', '#dfe4ec', '#20273a', '#cfd4dc'); C = P.compose(dict(body='Gardener_Male_01', size=.98)); p = C['parts']['body']; q, cov = posmap(p); x, y = np.abs(q[..., 0]), q[..., 1]; J = C['joints']; sh = np.array(J['armL'][0]); el = np.array(J['foreL'][0]); ax = (el - sh) / np.linalg.norm(el - sh); pt = np.stack([x, y, q[..., 2]], -1); along = (pt - sh) @ ax; n1 = noisef(2, 14, .0012)
    arm = (x > sh[0] - .01) * (along > .10); tape = arm * ss(.150, .152, along + n1) * (1 - ss(.196, .198, along + n1)); leg = (y < .80) * (y > .3) * ss(.440, .442, y + n1) * (1 - ss(.492, .494, y + n1)); m = np.clip(tape + leg, 0, 1) * Mc['cv']; edge = np.clip(arm * (ss(.146, .147, along + n1) * (1 - ss(.200, .201, along + n1))) + (y < .8) * ss(.436, .437, y + n1) * (1 - ss(.496, .497, y + n1)), 0, 1) * Mc['cv']; a = b['color']; L = lum(a); k = np.clip(L / np.maximum(blur(L, 20), .02), .75, 1.25)[..., None]
    a = over(a, np.ones_like(a) * hexc('#37d5ea') * k, soft(edge, 1)); a = over(a, np.ones_like(a) * hexc('#c9d0d8') * k, soft(m, 1)); 
    # wear: a little grease at the pockets and the knees, dust at the cuffs
    dirt = np.clip(noisef(8, 60, .5) - .35, 0, 1) * Mc['cv'] * (.35 + ss(.7, .45, y) * .5); a = a * (1 - dirt[..., None] * .30); b['color'] = a; b['gloss'] = np.clip(b['gloss'] + soft(m, 1) * .5, 0, 1); BB.save_tex('leva_body', b, 1024, 1024)
    V, U, F = belt(p, 1.005 * .98, 1.062 * .98); si, sw = weights_from(p, V); C['parts'] = dict(body=p, gear=dict(pos=V, nrm=nrmls(V, F), uv=np.c_[U[:, 0], U[:, 1]], si=si, sw=sw, idx=F, morphs={}))
    V, U, F = patch(p, .098, 1.335 * .98, .118, .069); si, sw = weights_from(p, V); C['parts']['patch'] = dict(pos=V, nrm=nrmls(V, F), uv=U, si=si, sw=sw, idx=F, morphs={}); gear_textures(); BB.stage('leva', C, dict(body='leva_body', gear='leva_gear', patch='leva_patch'), dict(tone=[.8, .8, .8])); print('belt', V.shape)
if __name__ == '__main__': run()
