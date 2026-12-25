"""Repaint the library's photo textures for the park's cast. Everything keeps its photographed light and folds; only the color, the print and the age change."""
import numpy as np, cv2, os, glob
from where import RB
W = 2048
def tga(av, kind, group=None):
    f = glob.glob(RB + 'Avatars/*/' + av + '/Textures/*' + kind + '*.tga') or glob.glob(RB + 'Animals/' + av + '/Textures/*' + kind + '*.tga')
    f = sorted(f, key=len)[0]; from PIL import Image; im = Image.open(f); im = im if im.size == (W, W) else im.resize((W, W), Image.LANCZOS); return np.asarray(im)   # RGB(A)
def rgb(im): return im[:, :, :3].astype(np.float32) / 255
def lum(a): return a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
def hexc(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
def blur(m, s): return cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)
def box(x0, y0, x1, y1): m = np.zeros((W, W), np.float32); m[int(y0 * W):int(y1 * W), int(x0 * W):int(x1 * W)] = 1; return m
def poly(pts): m = np.zeros((W, W), np.uint8); cv2.fillPoly(m, [np.round(np.array(pts) * W).astype(np.int32)], 1); return m.astype(np.float32)
def hsv(a): return cv2.cvtColor(np.clip(a, 0, 1).astype(np.float32), cv2.COLOR_RGB2HSV)   # h 0..360, s, v 0..1
def soft(m, s=1.5): return np.clip(blur(m, s), 0, 1)
def clean(m, o=3, c=7):
    m = (m > 0.5).astype(np.uint8); k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, k(o)); return cv2.morphologyEx(m, cv2.MORPH_CLOSE, k(c)).astype(np.float32)
def mean_in(a, m): w = m[..., None]; return (a * w).sum((0, 1)) / max(1e-6, m.sum())
def dye(a, m, color, contrast=1.0, ref=None, lift=0.0):
    """dye cloth or hair: keep the light, change the color. contrast < 1 flattens the folds a little (light colors need it)."""
    c = hexc(color) if isinstance(color, str) else np.asarray(color, np.float32); L = lum(a); r = ref or max(1e-3, float((L * m).sum() / max(1, m.sum()))); k = np.power(np.clip(L / r, 0.02, 4), contrast) + lift; out = np.clip(c * k[..., None], 0, 1)
    # bright spots go toward white the way real cloth does, instead of clipping
    over = np.clip(k - 1.15, 0, 1)[..., None] * 0.35; out = out * (1 - over) + over * np.maximum(out, 0.9 * k[..., None].clip(0, 1)); return a * (1 - m[..., None]) + np.clip(out, 0, 1) * m[..., None]
def reskin(a, m, color, detail=0.75, broad=0.3, s=40, red=0.0):
    """another skin tone over the same pores, creases and veins"""
    c = hexc(color) if isinstance(color, str) else np.asarray(color, np.float32); L = lum(a) + 1e-3; w = blur(m, s) + 1e-3; B = blur(L * m, s) / w; r = float((L * m).sum() / max(1, m.sum())); hp = np.clip(L / np.maximum(B, 1e-3), 0.5, 1.6); lo = np.clip(B / r, 0.4, 2.2)
    k = np.power(hp, detail) * np.power(lo, broad); out = c * k[..., None]; dark = np.clip(1 - k, 0, 1)[..., None]; out = out * (1 + dark * np.array([0.10, -0.06, -0.10]) * (1 + red)); return a * (1 - m[..., None]) + np.clip(out, 0, 1) * m[..., None]
def over(a, layer, alpha): return a * (1 - alpha[..., None]) + layer * alpha[..., None]
def background(a, valid, it=24):
    """bleed the colors past the edges of each island, so small mip levels never pull in black"""
    out = a.copy(); v = (valid > 0.5).astype(np.float32); acc = out * v[..., None]; w = v.copy()
    for s in (2, 4, 8, 16, 32, 64): b = blur(w, s); f = np.stack([blur(acc[..., i], s) for i in range(3)], -1) / np.maximum(b, 1e-4)[..., None]; fill = (v < 0.5) & (b > 0.004); out[fill] = f[fill]; v = np.maximum(v, fill.astype(np.float32)); acc = out * v[..., None]; w = v
    return out
def text_layer(txt, cx, cy, h, font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', rot=0, spacing=0, squeeze=1.0):
    from PIL import Image, ImageDraw, ImageFont
    S = W; im = Image.new('L', (S, S), 0); d = ImageDraw.Draw(im); f = ImageFont.truetype(font, int(h * S)); 
    if spacing: ws = [d.textlength(ch, font=f) + spacing * S for ch in txt]; x = S / 2 - sum(ws) / 2; [d.text((x + sum(ws[:i]), S / 2), ch, fill=255, font=f, anchor='lm') for i, ch in enumerate(txt)]
    else: d.text((S / 2, S / 2), txt, fill=255, font=f, anchor='mm')
    a = np.asarray(im).astype(np.float32) / 255; M = cv2.getRotationMatrix2D((S / 2, S / 2), rot, 1.0); M[0] *= 1; 
    if squeeze != 1.0: Q = np.array([[squeeze, 0, S / 2 * (1 - squeeze)], [0, 1, 0]]); a = cv2.warpAffine(a, Q, (S, S))
    M[0, 2] += cx * S - S / 2; M[1, 2] += cy * S - S / 2; return cv2.warpAffine(a, M, (S, S), flags=cv2.INTER_LINEAR)
HEART = ["001110001110000", "011111111111000"]
def heart_layer(cx, cy, w, rot=0):
    """the pixel heart from the logo"""
    rows = "2 0 6 1;10 0 6 1;1 1 16 1;1 2 16 1;0 3 18 1;0 4 18 1;1 5 18 1;0 6 17 1;0 7 18 1;1 8 16 1;1 9 16 1;1 10 16 1;2 11 14 1;3 12 12 1;4 13 12 1;4 14 10 1;6 15 6 1;7 16 4 1;8 17 2 1".split(';'); lite = "2 2 4 1;2 3 4 1;2 4 4 1;3 5 4 1".split(';')
    a = np.zeros((180, 190), np.float32); b = a.copy()
    for r in rows: x, y, ww, h = map(int, r.split()); a[y * 10:(y + h) * 10, x * 10:(x + ww) * 10] = 1
    for r in lite: x, y, ww, h = map(int, r.split()); b[y * 10:(y + h) * 10, x * 10:(x + ww) * 10] = 1
    s = w * W / 190; M = cv2.getRotationMatrix2D((95, 90), rot, s); M[0, 2] += cx * W - 95; M[1, 2] += cy * W - 90; return cv2.warpAffine(a, M, (W, W), flags=cv2.INTER_AREA), cv2.warpAffine(b, M, (W, W), flags=cv2.INTER_AREA)
def floral(seed=5, scale=1.0):
    """a tropical print: hibiscus, plumeria and leaves on teal, drawn big and layered like a real swim print"""
    import cairocffi as cairo
    S = W; surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, S, S); c = cairo.Context(surf); rnd = np.random.RandomState(seed); C = lambda h, a=1: c.set_source_rgba(*hexc(h), a); C('#12808a'); c.paint()
    def leaf(x, y, L, wd, rot, col):
        c.save(); c.translate(x, y); c.rotate(rot); c.move_to(0, 0); c.curve_to(L * .3, -wd, L * .7, -wd * .8, L, 0); c.curve_to(L * .7, wd * .8, L * .3, wd, 0, 0); C(col); c.fill(); C('#ffffff', .22); c.set_line_width(L * .02); c.move_to(L * .04, 0); c.line_to(L * .95, 0); c.stroke()
        for k in range(1, 7): t = k / 7.5; c.move_to(L * t, 0); c.line_to(L * (t + .1), wd * .55 * (1 - abs(t - .45))); c.move_to(L * t, 0); c.line_to(L * (t + .1), -wd * .55 * (1 - abs(t - .45))); c.set_line_width(L * .011); c.stroke()
        c.restore()
    def flower(x, y, R, col, col2, n=5):
        r0 = rnd.rand() * 6
        for i in range(n):
            c.save(); c.translate(x, y); c.rotate(r0 + i * 2 * np.pi / n); c.move_to(0, 0); c.curve_to(R * .25, -R * .62, R * .95, -R * .62, R, -R * .1); c.curve_to(R * 1.04, R * .15, R * .8, R * .6, R * .3, R * .42); c.close_path(); g = cairo.RadialGradient(0, 0, 0, 0, 0, R); g.add_color_stop_rgba(0, *hexc(col2), 1); g.add_color_stop_rgba(.45, *hexc(col), 1); g.add_color_stop_rgba(1, *np.clip(hexc(col) * 1.12, 0, 1), 1); c.set_source(g); c.fill_preserve(); C('#ffffff', .25); c.set_line_width(R * .02); c.stroke(); c.restore()
        c.arc(x, y, R * .13, 0, 7); C('#f7d154'); c.fill()
        for i in range(6): a = r0 + i; c.arc(x + np.cos(a) * R * .2, y + np.sin(a) * R * .2, R * .035, 0, 7); C('#f9e08a'); c.fill()
    pts = []; tries = 0; step = 178 * scale
    while tries < 5000:
        x, y = rnd.rand(2) * S; tries += 1
        if all(min(abs(x - a), S - abs(x - a)) ** 2 + min(abs(y - b), S - abs(y - b)) ** 2 > step ** 2 for a, b in pts): pts.append((x, y))
    for ox in (-S, 0, S):
        for oy in (-S, 0, S):
            r2 = np.random.RandomState(seed + 1); keep = rnd.get_state()
            for i, (x, y) in enumerate(pts):
                if not (-300 < x + ox < S + 300 and -300 < y + oy < S + 300): [r2.rand() for _ in range(9)]; continue
                for k in range(3): leaf(x + ox, y + oy, (110 + r2.rand() * 60) * scale, (26 + r2.rand() * 14) * scale, r2.rand() * 6.28, ['#0b5f6b', '#2fa39b', '#1d6e5e', '#57c2b0'][int(r2.rand() * 4) % 4])
            for i, (x, y) in enumerate(pts):
                if -300 < x + ox < S + 300 and -300 < y + oy < S + 300: rnd.seed(1000 + i); flower(x + ox, y + oy, (62 + (i * 37 % 40)) * scale, *[('#ff7f9f', '#c8385f'), ('#fff1e0', '#ffc46b'), ('#ff9a62', '#e2543a'), ('#f7f3ff', '#f08bb0')][i % 4])
            rnd.set_state(keep)
    buf = np.frombuffer(surf.get_data(), np.uint8).reshape(S, S, 4)[:, :, 2::-1].astype(np.float32) / 255; return buf.copy()
