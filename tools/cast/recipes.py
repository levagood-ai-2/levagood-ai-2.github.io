"""Who wears what: one recipe per texture set."""
import numpy as np, cv2
from paint import *
import people as P
F_IT = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
def uvmask(av, part, sel=None, facial=False):
    p = P.avatar(av, facial)['parts'][part]; m = np.zeros((W, W), np.uint8); uv = p['uv']; tri = p['idx']
    if sel is not None: tri = tri[sel(p)[tri].all(1)]
    for t in tri: cv2.fillConvexPoly(m, np.round(uv[t] % 1.0001 * (W - 1)).astype(np.int32), 1)
    return cv2.dilate(m, np.ones((3, 3), np.uint8)).astype(np.float32)
def seeded(n): return np.random.RandomState(n)
def freckles(a, m, n, seed, cx=0.5, cy=0.335, sx=0.085, sy=0.035, color=(0.62, 0.36, 0.22), amt=0.42):
    """a dusting across the nose and cheeks: small, uneven, never dots"""
    r = seeded(seed); L = np.zeros((W, W), np.float32)
    for _ in range(n):
        x = cx + r.normal() * sx; y = cy + r.normal() * sy; s = r.uniform(1.3, 3.4) * (0.7 + r.rand() * 0.6); ang = r.uniform(0, 180); cv2.ellipse(L, (int(x * W), int(y * W)), (max(1, int(s * 1.3)), max(1, int(s))), ang, 0, 360, float(r.uniform(0.25, 1)), -1, cv2.LINE_AA)
    L = blur(L, 1.5) * m; return a * (1 - (L * amt)[..., None]) + (a * np.array(color, np.float32) * 1.15) * (L * amt)[..., None]
def nrm(av, part): return rgb(tga(av, part + '_normal'))
def gloss(av, part): return lum(rgb(tga(av, part + '_spec')))
# ---------- bodies ----------
def isl(av, part, pts):
    p = P.avatar(av)['parts'][part]; keep = P.island_at(p, pts); return uvmask(av, part, lambda q: keep)
def kid_masks():
    A = 'Male_Child_02'; a = rgb(tga(A, 'body_color')); H = hsv(a); v = uvmask(A, 'body'); front = isl(A, 'body', [(.5, .7), (.5, .2)]); sleeve = isl(A, 'body', [(.86, .5), (.14, .5)]); shorts = isl(A, 'body', [(.14, .1), (.86, .1)]); legs = isl(A, 'body', [(.14, .33), (.86, .33)]); arms = isl(A, 'body', [(.14, .8), (.86, .8)]); neck = isl(A, 'body', [(.5, .455)])
    foot = isl(A, 'body', [(.30, .96), (.70, .96), (.30, .88), (.70, .88), (.30, .905), (.70, .905)]); sole = np.clip(v - front - sleeve - shorts - legs - arms - neck - foot, 0, 1); prn = ((H[..., 1] < .50) & (H[..., 2] > .55)).astype(np.float32) * box(.38, .54, .62, .74)
    collar = clean(((H[..., 0] > 5) & (H[..., 0] < 26) & (H[..., 1] > .55) & (H[..., 2] > .45)).astype(np.float32) * neck, 3, 5); shirt = np.clip(front + sleeve + collar, 0, 1); skn = clean(((H[..., 0] < 34) & (H[..., 1] > .36) & (H[..., 2] > .13)).astype(np.float32) * foot, 5, 9)
    skin = np.clip(neck - collar + legs + arms + skn, 0, 1) * (1 - shirt); return a, v, dict(shirt=shirt, shorts=shorts, skin=skin, shoe=np.clip(foot - skn + sole, 0, 1), prn=prn * front, legs=legs, arms=arms, neck=neck)
_kid = None
def kid(shirt, shorts, skin, shoe, extra=None, printed=False):
    global _kid
    if _kid is None: _kid = kid_masks()
    a, v, M = _kid; a = a.copy(); _ = shorts
    if not printed: a8 = (np.clip(a, 0, 1) * 255).astype(np.uint8); a = cv2.inpaint(a8, cv2.dilate((M['prn'] > .3).astype(np.uint8), np.ones((9, 9), np.uint8)), 9, cv2.INPAINT_TELEA).astype(np.float32) / 255
    s = soft(M['shirt'], 1.2); L = lum(a)
    if isinstance(shirt, str): a = dye(a, s, shirt, 0.8)
    elif shirt is not None: r = float((L * M['shirt']).sum() / M['shirt'].sum()); k = np.clip(L / r, .3, 1.7)[..., None] ** .8; a = a * (1 - s[..., None]) + np.clip(shirt * k, 0, 1) * s[..., None]
    if shorts is not None: a = dye(a, soft(M['shorts'], 1.0), shorts, 0.75) if isinstance(shorts, str) else over(a, np.clip(shorts * (np.clip(L / float((L * M['shorts']).sum() / M['shorts'].sum()), .3, 1.7)[..., None] ** .8), 0, 1), soft(M['shorts'], 1))
    if skin is not None: a = reskin(a, soft(M['skin'], 1.0), skin, .5, .10, 30)
    if shoe is not None: a = dye(a, soft(M['shoe'], 1.0), shoe, 0.7)
    if extra: a = extra(a, M)
    g = gloss('Male_Child_02', 'body'); g = g * (1 - M['skin']) * .8 + M['skin'] * .42
    return dict(color=background(a, v), gloss=g, skin=M['skin'], tintA=M['shirt'], tintB=M['shorts'], normal=nrm('Male_Child_02', 'body'), v=v)
def em_extra(a, M):
    # the team shirt: white piping down the sides, LEVAGOOD SWIM across the chest, the heart on the sleeve
    L = lum(a); side = np.maximum(box(.352, .53, .366, .87), box(.634, .53, .648, .87)) * M['shirt']; a = over(a, np.ones_like(a) * hexc('#dfe9f5') * np.clip(L / .12, .6, 1.25)[..., None], soft(side, 1) * .92)
    t = np.maximum(text_layer('LEVAGOOD', .5, .606, .029, F_IT, 0, .0018), text_layer('SWIM', .5, .634, .018, F_IT, 0, .008)) * M['shirt']; a = over(a, np.ones_like(a) * hexc('#f2f6fb'), t * .94)
    h, l = heart_layer(.5, .565, .03); a = over(a, np.ones_like(a) * hexc('#FF2E88'), h); a = over(a, np.ones_like(a) * hexc('#FF96C8'), l)
    st = np.maximum(box(.0, .196, .30, .212), box(.70, .196, 1, .212)) * M['shorts']; return over(a, np.ones_like(a) * hexc('#3f8fe0') * np.clip(L / .12, .6, 1.25)[..., None], soft(st, 1) * .9)
# ---------- heads ----------
FACE_ISLAND = {}
HAIR_BITS = {'Female_Adult_15': (2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14)}
def head_masks(av, hair_fn):
    a = rgb(tga(av, 'head_color')); H = hsv(a); v = uvmask(av, 'head'); il_ = P.islands(P.avatar(av)['parts']['head']); big = np.bincount(il_).argmax(); lower = box(0, .60, .345, 1) * (1 - uvmask(av, 'head', lambda p: il_ == big)); eye = np.zeros((W, W), np.float32); cv2.circle(eye, (int(.263 * W), int(.9325 * W)), int(.047 * W), 1, -1); mouth = box(0, .61, .20, 1) * (1 - box(.195, .84, 1, 1)); top = v * (1 - lower)
    hair = clean(hair_fn(a, H) * top, 3, 9)
    if av in HAIR_BITS: hair = np.maximum(hair, hair_islands(av, HAIR_BITS[av])); a = even_light(a, soft(hair, 3))
    return a, H, v, dict(eye=eye, mouth=mouth * v, hair=hair, top=top, skin=np.clip(top - soft(hair, 2), 0, 1))
def eyes(a, m, color):
    """repaint the iris, keep its fibers and the photographed glint"""
    cx, cy = .263 * W, .9325 * W; yy, xx = np.mgrid[0:W, 0:W]; r = np.hypot(xx - cx, yy - cy) / W; ir = np.clip((.0205 - r) / .002, 0, 1) * np.clip((r - .0068) / .0015, 0, 1); return dye(a, ir.astype(np.float32), color, 1.15)
def finish_head(a, av, M, gl=None):
    g = gloss(av, 'head'); g = np.clip(g, 0, 1); g = g * .55 + .2; g = g * (1 - M['eye']) + M['eye']; return dict(color=background(a, uvmask(av, 'head')), gloss=g, skin=soft(M['skin'], 1.5), tintA=M['hair'], tintB=M['eye'], normal=nrm(av, 'head'), v=uvmask(av, 'head'))
def hair_dark(a, H): return ((lum(a) < .30) & (H[..., 1] < .62)).astype(np.float32)
def hair08(a, H):
    m = clean((lum(a) < .36).astype(np.float32) * (1 - box(.385, .13, .655, .50)), 5, 21); return m
def hair_child(a, H):
    # blond on fair skin: drawn by hand along the hairline
    m = poly([(0, 0), (.5, 0), (.515, .115), (.45, .125), (.40, .16), (.345, .205), (.30, .255), (.235, .325), (.205, .315), (.20, .385), (.14, .42), (.0, .37)]); r = poly([(1, 0), (.5, 0), (.515, .115), (.58, .15), (.64, .185), (.69, .235), (.745, .305), (.775, .315), (.80, .385), (.86, .42), (1, .37)]); t = poly([(.53, .92), (.56, .72), (.70, .62), (1, .60), (1, 1), (.53, 1)]); return np.clip(blur(m + r + t, 7), 0, 1)
def hair_layer(av, color, contrast=1.0, lift=0.0):
    im = tga(av, 'opacity_color'); a = rgb(im); al = im[:, :, 3].astype(np.float32) / 255; m = np.ones((W, W), np.float32); r = float((lum(a) * al).sum() / max(1, al.sum())); return dict(color=dye(background(a, (al > .3)), m, color, contrast, r, lift) if color else background(a, al > .3), alpha=al)

def dyehair(a, m, color, contrast=.9, lift=.03, ref=None, part=.42, cap=None):
    """hair color: the scalp in the parting stays scalp"""
    if cap: L0 = lum(a); r0 = float((L0 * m).sum() / max(1, m.sum())); a = a * (1 - m[..., None]) + (a * np.minimum(1, cap * r0 / np.maximum(L0, 1e-3))[..., None]) * m[..., None]
    L = lum(a); skinny = np.clip((L - part) / .12, 0, 1) * np.clip((hsv(a)[..., 1] - .22) / .1, 0, 1); mm = m * (1 - skinny * .85); r = ref or float((L * mm).sum() / max(1, mm.sum())); return dye(a, mm, color, contrast, r, lift)
def tone(a, m):
    """the skin color at the neck, to match the body to"""
    return mean_in(a, m * box(.36, .46, .64, .60)) * .35 + mean_in(a, m * np.maximum(box(.40, .33, .455, .38), box(.545, .33, .60, .38))) * .65
def sample(m, uv): return m[np.clip((uv[:, 1] * W).astype(int), 0, W - 1), np.clip((uv[:, 0] * W).astype(int), 0, W - 1)]
# ---------- the grown-ups ----------
def pack(a, av, part, skin, tA, tB, gl=None, clothgloss=.8): 
    v = uvmask(av, part); g = gloss(av, part) if gl is None else gl; g = g * (1 - skin) * clothgloss + skin * .42; return dict(color=background(a, v), gloss=np.clip(g, 0, 1), skin=soft(skin, 1), tintA=tA, tintB=tB, normal=nrm(av, part), v=v)
def skinhue(H, a): return ((H[..., 0] > 8) & (H[..., 0] < 36) & (H[..., 1] > .20) & (H[..., 1] < .66) & (H[..., 2] > .48)).astype(np.float32)
def tan(a, m, color, k=1.0):
    """shift a whole complexion toward another tone, keep the face"""
    c = np.asarray(color if not isinstance(color, str) else hexc(color), np.float32); q = np.power(c / np.maximum(mean_in(a, m), 1e-3), k); return a * (1 - m[..., None]) + np.clip(a * q, 0, 1) * m[..., None]
def tunic(top, pants, skin, shoe, band='#d9b24a'):
    A = 'Female_Adult_03'; a = rgb(tga(A, 'body_color')); H = hsv(a); v = uvmask(A, 'body'); a2 = a.copy(); t = blur(np.where(np.hypot(np.mgrid[0:W, 0:W][1] / W - .285, np.mgrid[0:W, 0:W][0] / W - .405) < .052, 1, 0), 10); a = over(a, a[:, ::-1], t)      # no tattoo on a mom
    H = hsv(a); pur = clean(((H[..., 0] > 250) & (H[..., 0] < 330) & (H[..., 1] > .25)).astype(np.float32) * v, 3, 15); wr = pur * np.maximum(box(0, .28, .10, .52), box(.90, .28, 1, .52)); pur = pur * (1 - wr); sk = clean(skinhue(H, a) * v * (1 - pur), 3, 13); pn = np.maximum(box(0, .56, .31, 1), box(.69, .56, 1, 1)) * v * (1 - pur) * (1 - sk); sh = np.maximum(box(.17, 0, .33, .32), box(.67, 0, .83, .32)) * v * (1 - sk) * (1 - pur)
    a = dye(a, soft(pur), top, .55); a = dye(a, soft(pn), pants, .7); a = dye(a, soft(wr), band, .8); a = dye(a, soft(sh), shoe, .7); a = reskin(a, soft(sk), skin, .8, .45, 40); return pack(a, A, 'body', sk, pur, pn)
def cardigan(knit, blouse, pants, skin, shoe):
    A = 'Female_Adult_09'; a = rgb(tga(A, 'body_color')); H = hsv(a); L = lum(a); v = uvmask(A, 'body'); mid = np.maximum(box(.0, .27, 1, .52), box(.30, 0, .70, 1)) * v; wh = clean(((L > .42) & (H[..., 1] < .16)).astype(np.float32) * v, 5, 11); hands = np.maximum(box(0, 0, .19, .255), box(.81, 0, 1, .255)) * v; hands = hands * clean((L > .40).astype(np.float32), 5, 15)
    ch = isl(A, 'body', [(.5, .51)]) * skinhue(H, a); sk = np.clip(hands + clean(ch, 3, 9), 0, 1); pn = np.maximum(box(0, .53, .305, 1), box(.695, .53, 1, 1)) * v; sh = np.maximum(box(.17, 0, .33, .30), box(.67, 0, .83, .30)) * v * (1 - hands) * (1 - wh); knitm = mid * (1 - wh) * (1 - sk) * (1 - pn) * (1 - sh)
    a = dye(a, soft(knitm), knit, .7); a = dye(a, soft(wh * (1 - sh)), blouse, .8); a = dye(a, soft(pn), pants, .55, lift=.05); a = reskin(a, soft(sk), skin, .85, .5, 40); a = dye(a, soft(sh), shoe, .6); return pack(a, A, 'body', sk, knitm, pn)
def tank_m(top, side, shorts, skin=None, word='GUARD', wordcol='#ffffff', num=None):
    A = 'Sports_Male_04'; a = rgb(tga(A, 'body_color')); H = hsv(a); L = lum(a); v = uvmask(A, 'body'); ctr = box(.31, 0, .69, 1) * v; blue = clean(((H[..., 0] > 195) & (H[..., 0] < 235) & (H[..., 1] > .4)).astype(np.float32) * ctr, 3, 11); darkb = clean((blur(L, 3) < .62 * float((L * blue).sum() / blue.sum()) + .035).astype(np.float32) * blue, 7, 21); srt = np.maximum(box(0, 0, .305, .1885), box(.695, 0, 1, .1885)) * v; sock = np.maximum(box(0, .432, .31, .478), box(.69, .432, 1, .478)) * v; sk = clean(skinhue(H, a) * v * (1 - blue) * (1 - srt), 5, 15)
    r = float((L * blue).sum() / blue.sum()); a = dye(a, soft(blue * (1 - darkb)), side, .8, r * 1.05); a = dye(a, soft(darkb), top, .8, r * .62); a = dye(a, soft(srt), shorts, .6)
    if skin is not None: a = reskin(a, soft(sk), skin, .85, .5, 40)
    if word: c = np.ones_like(a) * hexc(wordcol) * .94; a = over(a, c, text_layer(word, .5, .655, .046, F_IT, 0, .002) * .93); a = over(a, c, text_layer(word, .5, .165, .046, F_IT, 180, .002) * .93)
    return pack(a, A, 'body', sk, blue, srt)
def tank_f(top, pants, skin=None, word='GUARD', trim=None):
    A = 'Sports_Female_02'; a = rgb(tga(A, 'body_color')); H = hsv(a); L = lum(a); v = uvmask(A, 'body'); ctr = box(.30, 0, .70, .82) * v; gry = clean(((H[..., 1] < .14) & (L > .08)).astype(np.float32) * ctr, 3, 11); pn = np.maximum(box(0, .515, .335, 1), box(.665, .515, 1, 1)) * v * (1 - gry); sk = clean(skinhue(H, a) * v * (1 - gry) * (1 - np.maximum(box(.20, 0, .335, .165), box(.665, 0, .80, .165))), 5, 15)
    a = dye(a, soft(gry), top, .6); a = dye(a, soft(pn), pants, .7, lift=.05)
    if skin is not None: a = reskin(a, soft(sk), skin, .85, .5, 40)
    if word: c = np.ones_like(a) * .95; a = over(a, c, text_layer(word, .5, .645, .030, F_IT, 0, .002) * .93); a = over(a, c, text_layer(word, .5, .135, .030, F_IT, 180, .002) * .93)
    return pack(a, A, 'body', sk, gry, pn)
def hoodie(main, panel, dark, word=None):
    A = 'Male_Adult_17'; a = rgb(tga(A, 'body_color')); H = hsv(a); L = lum(a); v = uvmask(A, 'body'); blue = clean(((H[..., 0] > 200) & (H[..., 0] < 235) & (H[..., 1] > .55)).astype(np.float32) * v, 3, 9); ctr = box(.31, 0, .69, 1) * v; pal = clean(((L > .32) & (H[..., 1] < .15)).astype(np.float32) * ctr * (1 - box(.0, .80, 1, 1)), 3, 11); blk = clean(((L < .05) & (H[..., 1] < .5)).astype(np.float32) * ctr, 3, 9); hands = np.maximum(box(0, .84, .25, 1), box(.75, .84, 1, 1)) * v; sk = clean(skinhue(H, a) * hands, 5, 15); jn = np.maximum(box(0, 0, .31, .43), box(.69, 0, 1, .43)) * v
    a = dye(a, soft(blue), main, .75); a = dye(a, soft(pal), panel, .8); a = dye(a, soft(blk), dark, .5)
    if word: c = np.ones_like(a) * hexc('#d7263b'); a = over(a, c, text_layer(word[0], .555, .640, .026, F_IT, 0, .001) * .93); a = over(a, c, text_layer(word[1], .555, .668, .026, F_IT, 0, .001) * .93)
    return pack(a, A, 'body', sk, blue, jn)
def coveralls(main, collar, boots, gloves, belt=None):
    """leva's work clothes: the gardener's coveralls, dyed pool blue, with the name patch and the heart"""
    A = 'Gardener_Male_01'; a = rgb(tga(A, 'body_color')); H = hsv(a); L = lum(a); v = uvmask(A, 'body'); yel = clean(((H[..., 0] > 32) & (H[..., 0] < 60) & (H[..., 1] > .6)).astype(np.float32) * v, 5, 25); boot = np.maximum(yel, np.maximum(box(.205, .86, .42, 1), box(.58, .86, .795, 1)) * v); boot = np.maximum(boot, np.maximum(box(.0, .335, .27, .437), box(.73, .335, 1, .437)) * v); glv = np.maximum(box(0, .795, .235, 1), box(.765, .795, 1, 1)) * v * (1 - boot); wh = clean(((L > .30) & (H[..., 1] < .12)).astype(np.float32) * box(.30, .36, .70, .84) * v, 3, 9); sole = np.maximum(box(.23, .68, .34, .86), box(.66, .68, .77, .86)) * v; cv = np.clip(v - boot - glv - wh - sole, 0, 1)
    a = dye(a, soft(cv), main, .85, lift=.03); a = dye(a, soft(boot), boots, .7); a = dye(a, soft(glv), gloves, .75); a = dye(a, soft(wh), collar, .6); return pack(a, A, 'body', np.zeros((W, W), np.float32), cv, boot, None, .9), dict(cv=cv, wh=wh)
def head_std(av, hairfn, hair=None, skin=None, eye=None, contrast=.9, lift=.03, part=.42, k=1.0, post=None, neck=False, cap=None):
    a, H, v, M = head_masks(av, hairfn)
    if hair: a = dyehair(a, soft(M['hair'], 2), hair, contrast, lift, part=part, cap=cap)
    if skin is not None: a = tan(a, soft(M['skin'], 3), skin, k)
    if eye: a = eyes(a, M, eye)
    if post: a = post(a, M)
    if neck: a = even_neck(a, av)
    d = finish_head(a, av, M); d['tone'] = tone(a, M['skin']); return d
def hdark(t=.27, keep=None):
    def f(a, H): m = (lum(blur3(a, 3)) < t).astype(np.float32); return m * (1 - (keep if keep is not None else box(.36, .22, .64, .56)))
    return f
def blur3(a, s): return np.stack([blur(a[..., i], s) for i in range(3)], -1)
def wrinkles(a, n, M, amt=1.0):
    """an old, kind face: lines across the forehead, at the corners of the eyes, from the nose to the mouth; a little less color"""
    L = np.zeros((W, W), np.float32); r = seeded(4)
    def line(pts, w, s): p = np.array(pts, np.float32) * W; p = cv2.approxPolyDP(p, 0, False).reshape(-1, 2); cv2.polylines(L, [np.round(p * 8).astype(np.int32)], False, float(s), int(w), cv2.LINE_AA, 3)
    def curve(x0, y0, x1, y1, b, n=18): t = np.linspace(0, 1, n); nx, ny = -(y1 - y0), x1 - x0; return [(x0 + (x1 - x0) * q + nx * b * np.sin(np.pi * q) + r.normal() * .0006, y0 + (y1 - y0) * q + ny * b * np.sin(np.pi * q) + r.normal() * .0006) for q in t]
    for y, w in ((.150, .55), (.168, .75), (.186, .7), (.203, .5)): line(curve(.40 + r.rand() * .02, y, .60 - r.rand() * .02, y, -.03), 5, w)
    for sd in (-1, 1):
        X = lambda x: .5 + sd * x
        for i, (dy, ln) in enumerate(((-.016, .036), (-.004, .044), (.008, .042), (.020, .032))): line(curve(X(.108), .282 + dy * .5, X(.108 + ln), .282 + dy * 1.7, .05 * sd), 4, .75)
        for i in range(3): line(curve(X(.045 + i * .006), .306 + i * .010, X(.105 - i * .006), .300 + i * .011, .16 * sd), 4, .55 - i * .1)
        line(curve(X(.040), .355, X(.068), .425, -.10 * sd), 9, .95); line(curve(X(.058), .425, X(.056), .462, -.10 * sd), 6, .6); line(curve(X(.012), .232, X(.014), .262, 0), 5, .6)
        for i in range(5): line(curve(X(.008 + i * .009), .392, X(.010 + i * .0095), .405, 0), 3, .4)
        for i in range(5): line(curve(X(.02), .50 + i * .018, X(.20 - i * .01), .47 + i * .02, .06 * sd), 5, .5)
    fine = blur(r.normal(size=(W, W)).astype(np.float32), 2.2) * 3; H = blur(L, 2.2) + .10 * fine * M['skin']; H = H * soft(M['skin'], 3) * amt; a = a * (1 - (blur(L, 1.6) * .30 * amt * M['skin'])[..., None]) + (blur(L, 1.6) * .30 * amt * M['skin'])[..., None] * a * np.array([.78, .60, .55])
    gx = cv2.Sobel(H, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(H, cv2.CV_32F, 0, 1, ksize=3); q = n * 2 - 1; q[..., 0] += gx * .55; q[..., 1] -= gy * .55; q /= np.linalg.norm(q, axis=-1, keepdims=True); return a, q * .5 + .5
import numba
@numba.njit(cache=True)
def _ras(uv, idx, val, S, out, cov):
    for t in range(len(idx)):
        a, b, c = idx[t]; ax, ay = uv[a] * S; bx, by = uv[b] * S; cx, cy = uv[c] * S; d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
        if abs(d) < 1e-9: continue
        for y in range(max(0, int(min(ay, by, cy)) - 1), min(S, int(max(ay, by, cy)) + 2)):
            for x in range(max(0, int(min(ax, bx, cx)) - 1), min(S, int(max(ax, bx, cx)) + 2)):
                px, py = x + .5, y + .5; w1 = ((px - ax) * (cy - ay) - (cx - ax) * (py - ay)) / d; w2 = ((bx - ax) * (py - ay) - (px - ax) * (by - ay)) / d; w0 = 1 - w1 - w2
                if w0 < -.02 or w1 < -.02 or w2 < -.02: continue
                for k in range(val.shape[1]): out[y, x, k] = w0 * val[a, k] + w1 * val[b, k] + w2 * val[c, k]
                cov[y, x] = 1
def posmap(p, S=1024):
    """where on the body every texel is, and which way it faces: lets paint follow the anatomy instead of the texture sheet"""
    out = np.zeros((S, S, 6), np.float32); cov = np.zeros((S, S), np.float32); _ras(p['uv'].astype(np.float64) % 1.00001, p['idx'].astype(np.int64), np.hstack([p['pos'], p['nrm']]).astype(np.float64), S, out, cov)
    o = np.stack([background(out[..., i:i + 1].repeat(3, -1), cov)[..., 0] if S == W else out[..., i] for i in range(6)], -1); return cv2.resize(o, (W, W), interpolation=cv2.INTER_LINEAR), cv2.resize(cov, (W, W))
def noisef(seed, s, amp=1.0): n = blur(seeded(seed).normal(size=(W // 4, W // 4)).astype(np.float32), s / 4); n = cv2.resize(n / (n.std() + 1e-6), (W, W), interpolation=cv2.INTER_CUBIC); return n * amp
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def swimsuit(color, trim, skin=None):
    """a plain one-piece, painted on by anatomy: scoop neck, wide straps, full seat"""
    A = 'Sports_Female_01'; p = P.avatar(A)['parts']['body']; a = rgb(tga(A, 'body_color')); H = hsv(a); L = lum(a); v = uvmask(A, 'body'); q, cov = posmap(p); x, y, z = np.abs(q[..., 0]), q[..., 1], q[..., 2]; pink = clean(((H[..., 0] > 290) & (H[..., 1] > .35)).astype(np.float32) * v, 3, 15)
    W_ = P.avatar(A)['W']; hip = W_['pelvis'][1, 3]; sh = W_['armL'][1, 3]; front = ss(-.02, .03, z - (-.02)); neck = sh - .055 - .06 * front + ss(.02, .10, x) * .10; body_ = (x < .20).astype(np.float32) * (1 - ss(.165, .185, x) * ss(sh - .13, sh - .06, y)); suit = ss(-.004, .004, neck - y) * body_; strap = ss(.055, .062, x) * (1 - ss(.098, .105, x)) * (y > sh - .14) * (y < sh + .06); leg = ss(0, .006, y - (hip - .085 + ss(.03, .17, x) * .10)); suit = np.maximum(suit, strap) * leg * (cov > .3); suit = np.maximum(suit, pink); suit = np.clip(blur(suit, 1.2), 0, 1); suit *= v
    if skin is not None: a = reskin(a, np.clip(v - suit, 0, 1), skin, .9, .7, 40)
    B = blur(L, 14); k = np.clip(L / np.maximum(B, .05), .7, 1.3) ** .5; a = over(a, np.clip(np.ones_like(a) * hexc(color) * k[..., None], 0, 1), suit); edge = np.clip(cv2.dilate(suit, np.ones((9, 9))) - cv2.erode(suit, np.ones((9, 9))), 0, 1) * suit; a = over(a, np.ones_like(a) * hexc(trim), soft(edge, 1) * .8)
    r = pack(a, A, 'body', np.clip(v - suit, 0, 1), suit, suit * 0); nm = r['normal']; flat = np.stack([blur(nm[..., i], 14) for i in range(3)], -1); r['normal'] = over(nm, flat, suit); return r
def trunks(color, skin=None):
    A = 'Sports_Male_01'; a = rgb(tga(A, 'body_color')); H = hsv(a); v = uvmask(A, 'body'); t = np.maximum(box(0, .03, .30, .145), box(.70, .03, 1, .145)) * v; sk = clean(skinhue(H, a) * v * (1 - clean((lum(a) < .33).astype(np.float32) * t, 3, 9)), 5, 15); s = np.clip(v - sk, 0, 1) * t; a = dye(a, soft(s), color, .5)
    if skin is not None: a = reskin(a, soft(np.clip(v - s, 0, 1)), skin, .9, .7, 40)
    return pack(a, A, 'body', np.clip(v - s, 0, 1), s, s)
# ---------- the dogs ----------
def animal(av):
    P.convert(av, av)
    f = P.CONV + av + '.glb'; g = P.GLB(f); s = g.j['skins'][0]; ibm = g.acc(s['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); jn = s['joints']; WJ = np.stack([g.w(i) @ ibm[k] for k, i in enumerate(jn)]); pr = g.j['meshes'][0]['primitives'][0]; a = pr['attributes']; pos = g.acc(a['POSITION']).astype(float); n = g.acc(a['NORMAL']).astype(float); jj = g.acc(a['JOINTS_0']).astype(int); ww = g.acc(a['WEIGHTS_0']).astype(float); ww /= ww.sum(1, keepdims=True); T = np.einsum('vk,vkij->vij', ww, WJ[jj]); Ps = np.einsum('vij,vj->vi', T[:, :3, :3], pos) + T[:, :3, 3]; N = np.einsum('vij,vj->vi', T[:, :3, :3], n); N /= np.linalg.norm(N, axis=1, keepdims=True)
    names = [g.name[i].split(' ', 1)[1] for i in jn]; keep = [i for i in range(len(g.nodes)) if i in jn]; par = []
    for i in jn:
        q = g.parent[i]
        while q >= 0 and q not in jn: q = g.parent[q]
        par.append(jn.index(q) if q >= 0 else -1)
    w = np.zeros((len(Ps), len(jn)))
    for c in range(jj.shape[1]): np.add.at(w, (np.arange(len(Ps)), jj[:, c]), ww[:, c])
    return dict(names=names, parent=par, W=[g.w(i) for i in jn], part=dict(pos=Ps, nrm=N, uv=g.acc(a['TEXCOORD_0']).astype(float), w=w, idx=g.acc(pr['indices']).reshape(-1, 3).astype(int), morphs={}))
def furbump(av): return lum(rgb(tga(av, 'bump')))
def bump2n(h, k): gx = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3); n = np.dstack([-gx * k, gy * k, np.ones_like(h)]); n /= np.linalg.norm(n, axis=-1, keepdims=True); return n * .5 + .5
def paint_ari():
    """a corn-red and white beagle: the saddle, the ears and the mask go red; the legs, the blaze, the chest and the tail tip stay white"""
    A = 'Dog_Beagle_01'; an = animal(A); p = an['part']; a = rgb(tga(A, 'color')); H = hsv(a); L = lum(a); q, cov = posmap(p); v = (cov > .3).astype(np.float32); x, y, z = q[..., 0], q[..., 1], q[..., 2]; ny = q[..., 4]
    spot = clean((((H[..., 1] > .34) & (H[..., 0] < 45)) | (L < .16)).astype(np.float32) * v, 5, 15) * (1 - box(.42, .74, .58, 1) * (L < .35)); zlo, zhi = np.percentile(z[v > 0], [2, 98]); t = (z - zlo) / (zhi - zlo); n1 = noisef(3, 26, .018) + noisef(4, 9, .007)
    saddle = ss(.245, .275, y + n1 + ss(.55, .75, t) * -.03 + ss(.28, .10, t) * -.02) * ss(.13, .19, t + n1 * .6) * (1 - ss(.63, .70, t + n1)) * v; red = np.clip(np.maximum(blur(spot, 2.5), blur(saddle, 2.5)), 0, 1)
    fur = np.clip(L / np.maximum(blur(L, 9), .05), .72, 1.3); tonev = 1 + noisef(9, 60, .05); base = hexc('#87522f'); deep = hexc('#5f361c'); mixd = np.clip(ss(.30, .40, y) * .35 + noisef(12, 40, .08), 0, 1)[..., None]; col = (base * (1 - mixd) + deep * mixd) * (fur * tonev)[..., None]
    white = np.clip(a * 1.0, 0, 1); white = np.clip(np.stack([blur(L, 1)] * 3, -1) * np.array([1.06, 1.02, .95]) * 1.05, 0, 1); keepdark = clean(((L < .13)).astype(np.float32) * v, 3, 7) * ((t > .82) | (y < .03)); out = white * (1 - red[..., None]) + np.clip(col, 0, 1) * red[..., None]; eyes_nose = np.clip(blur(((L < .14) & (t > .80)).astype(np.float32), 1.5) * 1.3, 0, 1); out = over(out, a, eyes_nose); mouth = box(.42, .77, .58, 1); out = over(out, a, mouth); yy, xx = np.mgrid[0:W, 0:W] / W; ey = np.maximum(1 - ss(.012, .020, np.hypot(xx - .389, (yy - .106) * 1.2)), 1 - ss(.012, .020, np.hypot(xx - .611, (yy - .106) * 1.2))); out = over(out, a, ey); eyes_nose = np.maximum(eyes_nose, ey)
    h = furbump(A); return an, dict(color=background(out, v), normal=bump2n(blur(h, 1), 3.0), gloss=np.clip(.25 + eyes_nose * .7 + mouth * .4, 0, 1), skin=v * 0, tintA=red, tintB=eyes_nose, v=v)
def paint_luke():
    """tan, a white chest, white socks, a white blaze, pale blue eyes"""
    A = 'Dog_GermanShepard_01'; an = animal(A); p = an['part']; a = rgb(tga(A, 'color')); H = hsv(a); L = lum(a); q, cov = posmap(p); v = (cov > .3).astype(np.float32); x, y, z = q[..., 0], q[..., 1], q[..., 2]; ny, nz = q[..., 4], q[..., 5]; t = (z - z[v > 0].min()) / np.ptp(z[v > 0]); n1 = noisef(5, 22, .016) + noisef(6, 8, .006)
    B = blur(L, 16); fur = np.clip((L + .035) / np.maximum(B + .035, .05), .62, 1.45) ** .8; shade = np.clip((B - .05) / .45, 0, 1); tn = hexc('#a9793f') * (1 - shade[..., None]) + hexc('#d3ab74') * shade[..., None]; col = tn * fur[..., None]
    wh = hexc('#f0ebe2') * np.clip(fur, .8, 1.18)[..., None]; sock = 1 - ss(.115, .15, y + n1); chest = ss(.60, .66, t) * (1 - ss(.86, .90, t)) * ss(.10, -.25, ny + n1 * 4 - ss(.0, .6, nz) * .45) * (y < .66); belly = ss(-.35, -.65, ny + n1 * 3) * (y > .2); hd = t > .80; blaze = (1 - ss(.010, .017, np.abs(x) + n1 * .3)) * hd * (ny > .05); muzz = ss(.952, .972, t + n1 * .4) * (ny < .55) * (y < .72); white = np.clip(np.maximum.reduce([sock, chest, belly, blaze, muzz * .85]), 0, 1); white = blur(white, 2.5); out = col * (1 - white[..., None]) + wh * white[..., None]
    mouth = np.clip(box(0, 0, .38, .10) + box(0, .905, .38, 1), 0, 1); dark = clean((L < .055).astype(np.float32) * v, 3, 5) * (t > .90) * (nz > -.2); nose = clean(((t > .977) & (y > np.percentile(y[(t > .977) & (v > 0)], 38))).astype(np.float32) * v, 3, 9); out = over(out, np.ones_like(out) * hexc('#15110f') * np.clip(fur, .7, 1.3)[..., None], soft(nose, 4)); out = over(out, a, mouth)
    for (ex, ey) in ((.0905, .3805), (.0905, .616)):      # eyes: dark rims, pale blue iris
        yy, xx = np.mgrid[0:W, 0:W] / W; r = np.hypot(xx - ex, yy - ey); rim = (1 - ss(.0085, .0125, r)) * .85; out = over(out, a * .55, rim); ir = 1 - ss(.0070, .0082, r); pu = 1 - ss(.0030, .0038, r); out = over(out, np.ones_like(out) * hexc('#9cc7e4'), ir * .92); out = over(out, np.zeros_like(out), pu); gl = 1 - ss(.0012, .002, np.hypot(xx - ex - .0025, yy - ey - (.0025 if ey < .5 else -.0025))); out = over(out, np.ones_like(out), gl * .9)
    h = furbump(A); return an, dict(color=background(np.clip(out, 0, 1), v), normal=bump2n(blur(h, 1), 3.0), gloss=np.clip(.25 + mouth * .4 + soft(nose, 4) * .5, 0, 1), skin=v * 0, tintA=v * 0, tintB=v * 0, v=v)

def even_neck(a, av, amt=.9):
    """take the painted shadow off a neck, so it matches the chest it is joined to: the real light will put a shadow back"""
    A = P.avatar(av); p = A['parts']['head']; il = P.islands(p); p = P.cut(p, il == np.bincount(il).argmax()); pm, cov = posmap(p); hd = A['W']['head'][:3, 3]; nj = A['W']['neck'][:3, 3]; k = 1.0 if nj[1] > 1.35 else .82
    y = pm[..., 1]; z = pm[..., 2]; under = hd[1] + (-.004 - .10 * np.maximum(0, z - hd[2] - .02) * 0) * k; m = ss(under, under - .040 * k, y) * (cov > .5); m = blur(m, 6) * (cov > .5); face = ((y > hd[1] + .03 * k) & (y < hd[1] + .11 * k) & (z > hd[2] + .02) & (cov > .5)).astype(np.float32); H = hsv(a); face *= (H[..., 0] < 40) & (H[..., 2] > .35); t = mean_in(a, face); nk = (m > .6).astype(np.float32); lo = blur3(a * nk[..., None], 60) / np.maximum(blur(nk, 60), 1e-3)[..., None]; want = mean_in(a, nk) * .35 + t * .60; b = a * (want / np.maximum(lo, .05)); return a * (1 - (m * amt)[..., None]) + np.clip(b, 0, 1) * (m * amt)[..., None]

def match_skin(C, bib_n, head, body, amt=1.0):
    """the arms and shoulders take the color of the chest they join: compare the two textures along the seam and shift the body's skin by the difference"""
    hp, bp = C['parts']['head'], C['parts']['body']; q = hp['pos'][-bib_n:]; quv = hp['uv'][-bib_n:]; P0 = bp['pos']; d = np.array([np.min(((P0 - v) ** 2).sum(1)) for v in q]); j = np.array([np.argmin(((P0 - v) ** 2).sum(1)) for v in q]); ok = np.sqrt(d) < .006
    if ok.sum() < 6: print('   no seam to match'); return body
    A = np.array([sample(blur3(head['color'], 6), quv[ok])]).reshape(-1, 3); b6 = blur3(body['color'], 6); sk = sample(body['skin'], bp['uv'][j[ok]]) > .5; B = sample(b6, bp['uv'][j[ok]])
    if sk.sum() < 5: print('   seam is under cloth'); return body
    r = np.median(A[sk], 0) / np.maximum(np.median(B[sk], 0), .02); print('   skin shift', r.round(3)); m = soft(body['skin'], 1.5)[..., None] * amt; body = dict(body); body['color'] = np.clip(body['color'] * (1 + (r - 1) * m), 0, 1); return body

def hair_islands(av, ids):
    """the exact outline of loose hair pieces on the texture"""
    p = P.avatar(av)['parts']['head']; il = P.islands(p); m = np.zeros((W, W), np.uint8)
    for t in p['idx']:
        if il[t[0]] in ids: cv2.fillPoly(m, [np.round(p['uv'][t] * W).astype(np.int32)], 1)
    return cv2.dilate(m, np.ones((9, 9), np.uint8)).astype(np.float32)
def even_light(a, m, s=36, k=.9):
    """hair photographed in patches of different brightness: bring them to one level, keep the strands"""
    L = lum(a); lo = blur(L * m, s) / np.maximum(blur(m, s), 1e-3); ref = float((L * m).sum() / max(1, m.sum())); f = (ref / np.maximum(lo, .02)) ** k; return a * (1 + (np.clip(f, .15, 4) - 1) * m)[..., None]

def seam(C, bib_n, head, body):
    """the two skin colors either side of the collar line"""
    hp, bp = C['parts']['head'], C['parts']['body']; q = hp['pos'][-bib_n:]; quv = hp['uv'][-bib_n:]; D = np.array([((bp['pos'] - v) ** 2).sum(1) for v in q]); j = D.argmin(1); ok = np.sqrt(D.min(1)) < .012; sk = sample(body['skin'], bp['uv'][j]) > .5; ok &= sk
    if ok.sum() < 5: return None
    A = np.median(sample(blur3(head['color'], 6), quv[ok]), 0); B = np.median(sample(blur3(body['color'], 6), bp['uv'][j[ok]]), 0); print('   seam', A.round(3), B.round(3)); return A, B

def swimset(A, shorts, trim, skin=None, top=None):
    """swim shorts to the middle of the thigh, and a short-sleeved swim shirt if there is one: painted on by anatomy"""
    p = P.avatar(A)['parts']['body']; a = rgb(tga(A, 'body_color')); H = hsv(a); L = lum(a); v = uvmask(A, 'body'); q, cov = posmap(p); x, y, z = np.abs(q[..., 0]), q[..., 1], q[..., 2]; J = P.avatar(A)['W']; hip = J['pelvis'][1, 3]; s = J['armL'][:3, 3]; e = J['foreL'][:3, 3]; ax = (e - s)[:2]; t = ((x - s[0]) * ax[0] + (y - s[1]) * ax[1]) / (ax ** 2).sum(); wide = s[0] + .018
    old = clean(((H[..., 0] > 290) & (H[..., 1] > .35)).astype(np.float32) * v, 3, 15) if 'Female' in A else v * 0; ns = noisef(4, 40, .004); hem = hip - .255 + ns; waist = hip + .075 + .012 * np.cos(q[..., 0] * 9)
    inside = blur(cov, 2) > .02; sh = ss(hem - .002, hem + .002, y) * (1 - ss(waist - .002, waist + .002, y)) * (x < .24); out = [(np.clip(sh, 0, 1), shorts)]; line = lambda d, w=.0045: 1 - ss(w * .6, w, np.abs(d)); tr = line(y - hem - .008) * (x < .24)
    if top: st = ss(waist - .012, waist - .008, y) * np.where(x > wide, 1 - ss(.44, .455, t + ns * 2), 1); out = [(sh * (1 - st), shorts), (np.clip(st, 0, 1), top)]; tr = np.maximum(tr, np.maximum(line(y - waist + .002), line((t + ns * 2 - .43) * np.linalg.norm(e - s)) * (x > wide)))
    else: tr = np.maximum(tr, line(y - waist + .009) * (x < .24))
    tot = v * 0
    if skin is not None: a = reskin(a, v * (1 - old), skin, .9, .7, 40)
    B = blur(L, 14); k = np.clip(L / np.maximum(B, .05), .85, 1.15) ** .3; k = k * (1 - old) + old; bump = noisef(9, 14, .5) * .5 + noisef(12, 34, .5) * .7; k = k * (1 + bump * .022)
    for m, c in out: m = np.clip(blur(m, 1.1), 0, 1) * inside; a = over(a, np.clip(np.ones_like(a) * hexc(c) * k[..., None], 0, 1), m); tot = np.maximum(tot, m)
    a = over(a, np.ones_like(a) * hexc(trim), soft(tr * inside, 1) * .8 * tot)
    # a stripe down the side
    side = ss(.004, .0, np.abs(z - J['thighL'][2, 3] - .004) - .010) * (x > .06) * out[0][0] * (y < waist - .02); a = over(a, np.ones_like(a) * hexc(trim), soft(side * v, 1) * .85)
    r = pack(a, A, 'body', np.clip(v - np.maximum(tot, cv2.dilate(old, np.ones((15, 15)))), 0, 1), tot, tot * 0); nm = r['normal']; flat = np.stack([blur(nm[..., i], 16) for i in range(3)], -1); wr = bump2n(bump, 5.0); f = flat * 2 - 1; w = wr * 2 - 1; f = f + np.dstack([w[..., 0], w[..., 1], w[..., 2] * 0]) * .8; f /= np.linalg.norm(f, axis=-1, keepdims=True); r['normal'] = over(nm, f * .5 + .5, tot); return r

# ---------- long hair, cut and curled ----------
def subdivide(p):
    """split every triangle in four, so a lock of hair can bend"""
    e = {}; n = len(p['pos']); add = []; T = []
    def mid(a, b):
        k = (min(a, b), max(a, b))
        if k not in e: e[k] = n + len(add); add.append(k)
        return e[k]
    for a, b, c in p['idx']: x, y, z = mid(a, b), mid(b, c), mid(c, a); T += [[a, x, z], [x, b, y], [z, y, c], [x, y, z]]
    A = np.array(add); o = {k: (np.vstack([v, (v[A[:, 0]] + v[A[:, 1]]) / 2]) if isinstance(v, np.ndarray) and k != 'idx' and len(v) == n else v) for k, v in p.items()}; o['nrm'] = o['nrm'] / np.maximum(np.linalg.norm(o['nrm'], axis=1, keepdims=True), 1e-9); o['idx'] = np.array(T); o['morphs'] = {k: np.vstack([d, (d[A[:, 0]] + d[A[:, 1]]) / 2]) for k, d in p['morphs'].items()}; return o
def cut_and_curl(length=1.0, wave=0.0, turns=1.5, y0=.0, clear=.009, lift=0.0, fine=False, front=.05, ears=True, long=.5, full=False, flat=True, start=.055):
    """length: how long the part below the jaw is next to how it came; wave: how wide the curls are at the ends (meters)"""
    from scipy.spatial import cKDTree
    def f(parts, WB):
        ears and tuck_ears_(parts, WB); hd = WB['head'][:3, 3]; top = hd[1] + y0; body = parts['body']; tree = cKDTree(body['pos'])
        for key in ('shell', 'hair'):
            p = parts[key]
            if key == 'shell' and flat:       # close to the head along the front, no lump where the part starts
                sk = parts['head']; tr = cKDTree(sk['pos']); q0 = p['pos']; dd, jj = tr.query(q0); nn0 = sk['nrm'][jj]; g0 = ((q0 - sk['pos'][jj]) * nn0).sum(1); wf = P.smooth((q0[:, 2] - hd[2] - .030) / .035) * P.smooth((q0[:, 1] - hd[1] - .080) / .025); p['pos'] = q0 - nn0 * (np.clip(g0 - .0065, -.02, .05) * wf)[:, None]
            if key == 'hair' and full:       # more hair in front: the same locks again, a little to the side
                i0 = P.islands(p); zc = np.array([p['pos'][i0 == i][:, 2].max() - hd[2] for i in range(i0.max() + 1)]); f0 = P.cut(p, zc[i0] > -.005)
                for ox, oz in ((-.007, .007), (.006, .012))[:1 if fine else 2]: c0 = {k: (x.copy() if isinstance(x, np.ndarray) else x) for k, x in f0.items()}; ig = P.islands(c0); yt = np.array([c0['pos'][ig == i][:, 1].max() for i in range(ig.max() + 1)])[ig]; go = P.smooth((yt - c0['pos'][:, 1] - .02) / .11); c0['pos'][:, 0] += np.sign(c0['pos'][:, 0]) * ox * go; c0['pos'][:, 2] += oz * go; p = P.join(p, c0)
                parts[key] = p
            if fine: p = parts[key] = subdivide(p)
            if fine and key == 'hair':       # the locks by the face are the ones you see up close: twice as smooth
                i1 = P.islands(p); zc = np.array([p['pos'][i1 == i][:, 2].max() - hd[2] for i in range(i1.max() + 1)]); fr1 = zc[i1] > -.005; p = parts[key] = P.join(P.cut(p, ~fr1), subdivide(P.cut(p, fr1)))
            sel = np.ones(len(p['pos']), bool)
            v = p['pos']; il = P.islands(p); low = np.maximum(0, top - v[:, 1]) * sel; L = max(.05, np.percentile(low[low > 0], 98) if (low > 0).any() else .1); t = np.clip(low / L, 0, 1.15);             # each lock goes the way it started: the ones by the face come down in front of the shoulder, the rest go behind it
            z0 = np.array([np.average(v[il == i, 2] - hd[2], weights=1e-4 + np.exp(-low[il == i] / .03)) for i in range(il.max() + 1)])[il] if key == 'hair' else v[:, 2] - hd[2]; drop = P.smooth((hd[1] - .02 - v[:, 1]) / .13); fw = P.smooth((z0 + .022) / .030); v[:, 1] -= low * (length - 1) * (1 + fw * long); v[:, 2] += drop * (fw * front - (1 - fw) * .022); v[:, 0] -= np.sign(v[:, 0]) * drop * fw * np.maximum(0, np.abs(v[:, 0]) - .078) * .55
            if wave:
                r = seeded(5); card = key == 'hair'; ph = v[:, 0] * 62 + v[:, 2] * 30 + (r.uniform(-.9, .9, il.max() + 1)[il] if card else 0); tw = r.uniform(.92, 1.08, il.max() + 1)[il] if card else 1.0; a = ph + t * turns * tw * 6.283; k = wave * P.smooth(t / .55) * (1.0 if card else .8) * sel; v[:, 0] += k * (np.sin(a) - np.sin(ph)) * P.smooth(np.abs(v[:, 0]) / .03) - np.sign(v[:, 0]) * (1 - fw) * wave * .5 * t; v[:, 2] += k * .8 * (np.cos(a) - np.cos(ph))
            G = .006; bx = body['pos']; ix = np.round((bx[:, 0] + .4) / G).astype(int); iy = np.round((bx[:, 1] - hd[1] + .7) / G).astype(int); ok = (ix >= 0) & (ix < 134) & (iy >= 0) & (iy < 134); F = np.full((134, 134), -9., np.float32); B = np.full((134, 134), 9., np.float32); np.maximum.at(F, (iy[ok], ix[ok]), bx[ok, 2]); np.minimum.at(B, (iy[ok], ix[ok]), bx[ok, 2]); F = cv2.dilate(F, np.ones((9, 9))); B = cv2.erode(B, np.ones((9, 9))); F = np.where(F > -5, F, np.nan); B = np.where(B < 5, B, np.nan)
            jx = np.clip(np.round((v[:, 0] + .4) / G).astype(int), 0, 133); jy = np.clip(np.round((v[:, 1] - hd[1] + .7) / G).astype(int), 0, 133); lowr = P.smooth((hd[1] - start - v[:, 1]) / .045); zf = F[jy, jx]; zb = B[jy, jx]; fr = fw > .45; need = np.where(np.isnan(zf), 0, np.maximum(0, zf + clear - v[:, 2])); v[:, 2] += np.where(fr, np.clip(need, 0, .13) * lowr, 0); need = np.where(np.isnan(zb), 0, np.maximum(0, v[:, 2] - (zb - clear))); v[:, 2] -= np.where(~fr, np.clip(need, 0, .09) * lowr, 0)
            for _ in range(3):      # over the shoulders, not through them
                d, j = tree.query(v); n = body['nrm'][j]; g = ((v - body['pos'][j]) * n).sum(1); m = (v[:, 1] < hd[1] - .035) & (d < .09) & sel; push = np.where(m, np.clip(clear - g, 0, .05), 0); v += n * (push * .75)[:, None]
            # new shape, new shading
            fn = np.cross(v[p['idx'][:, 1]] - v[p['idx'][:, 0]], v[p['idx'][:, 2]] - v[p['idx'][:, 0]]); nn = np.zeros_like(v); [np.add.at(nn, p['idx'][:, i], fn) for i in range(3)]; nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9); w = P.smooth(t * 2)[:, None] * .6; flip = np.sign((nn * p['nrm']).sum(1, keepdims=True)); q = p['nrm'] * (1 - w) + nn * flip * w; p['nrm'] = q / np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-9); p['pos'] = v
    return f
def tuck_ears_(parts, WB):
    p = parts['head']; h = WB['head'][:3, 3]; d = p['pos'] - h; m = P.smooth((np.abs(d[:, 0]) - .040) / .012) * P.smooth(1 - np.abs(d[:, 1] - .062) / .050) * P.smooth(1 - np.abs(d[:, 2] + .012) / .050); p['pos'][:, 0] -= np.sign(d[:, 0]) * m * .016
def gold(a, m, color, k=.5, seed=4, s=10, tips=None):
    """light in the strands: the ones that already catch it go lighter, more of it in some places than others, and more toward the ends"""
    L = lum(a); n = L / np.maximum(blur(L, s), 1e-3); st = np.clip((n - .96) / .26, 0, 1); q = np.clip(.62 + noisef(seed, 46) * .34, .15, 1.15); w = np.clip(st * q * k + (tips if tips is not None else 0) * (.35 + .65 * st) * .55, 0, .92) * m; r = float((L * m).sum() / max(1, m.sum())); return over(a, np.clip(hexc(color) * np.clip(L / max(r, 1e-3), .55, 1.5)[..., None], 0, 1), w)
def eyes2(a, outer, inner):
    """two colors: a ring of one with the other around the pupil"""
    cx, cy = .263 * W, .9325 * W; yy, xx = np.mgrid[0:W, 0:W]; r = np.hypot(xx - cx, yy - cy) / W; ir = np.clip((.0205 - r) / .002, 0, 1) * np.clip((r - .0068) / .0015, 0, 1); a = dye(a, ir.astype(np.float32), outer, 1.12); c = np.clip((.0140 - r) / .0045, 0, 1) * ir * .75; return dye(a, c.astype(np.float32), inner, 1.1)
def brows(a, color, k=.6):
    m = poly([(.36, .235), (.47, .235), (.47, .265), (.36, .275)]) + poly([(.53, .235), (.64, .235), (.64, .275), (.53, .265)]); h = np.clip((blur(lum(a), 14) - lum(a)) * 9, 0, 1) * blur(m, 9); return over(a, hexc(color) * np.clip(lum(a) / .45, .6, 1.3)[..., None], np.clip(h * k, 0, .9))
def cheeks(a, m, k=.12):
    yy, xx = np.mgrid[0:W, 0:W] / W; b = sum(np.exp(-(((xx - cx) / .055) ** 2 + ((yy - .345) / .040) ** 2)) for cx in (.405, .595)) * m; return np.clip(a * (1 + (np.array([1.03, .82, .80], np.float32) - 1) * (b * k * 4)[..., None]), 0, 1)

def knit14(yarn, jeans, boots, skin):
    """a white open-knit sweater and blue jeans"""
    av = 'Female_Adult_14'; a = rgb(tga(av, 'body_color')); v = uvmask(av, 'body'); L = lum(a); H = hsv(a); sk = clean(skinhue(H, a) * np.clip(box(0, 0, .19, .27) + box(.81, 0, 1, .27), 0, 1) * v, 3, 15)
    jn = clean(((a[..., 2] > a[..., 0] * 1.02) & (L < .36)).astype(np.float32) * np.clip(box(0, .55, .305, 1) + box(.69, .55, 1, 1) + box(.17, 0, .315, .30) + box(.69, 0, .84, .30), 0, 1) * v, 3, 9) * (1 - sk); jn = np.maximum(jn, np.clip(box(0, .56, .303, 1) + box(.697, .56, 1, 1), 0, 1) * v)
    bt = np.clip(box(.15, 0, .318, .30) + box(.685, 0, .85, .30), 0, 1) * v * (1 - jn) * (1 - sk); wool = np.clip(v - sk - jn - bt, 0, 1); dark = clean((L < .20).astype(np.float32) * wool, 3, 9); wool2 = wool * (1 - dark)
    yy, xx = np.mgrid[0:W, 0:W].astype(np.float32); s = .024 * W; p, q = (xx + yy * .82) / s, (xx - yy * .82) / s; ln = lambda u, w: np.exp(-((np.abs(u - np.round(u)) / .075) ** 2)) * (.5 + .5 * np.cos(w * 6.283 * 5)) ** 2; hole = np.clip(ln(p, q) + ln(q, p), 0, 1)
    c = dye(a, soft(wool2, 1), yarn, .62, None, .02); c = c * (1 - (hole * soft(wool2, 2) * .30)[..., None] * np.array([.8, .9, 1.0], np.float32)); c = c * (1 - soft(dark, 1)[..., None]) + hexc(yarn) * .90 * soft(dark, 1)[..., None]; c = dye(c, soft(jn, 1), jeans, 1.0, None, .05); c = over(c, hexc(boots) * (.72 + .5 * np.clip(blur(L, 3) / .10, 0, 1.2))[..., None], soft(bt, 1.5)); c = reskin(c, soft(sk, 1), skin)
    o = pack(np.clip(c, 0, 1), av, 'body', sk, wool2, jn, clothgloss=.35); return o

def parting(a, color, k=.55):
    """the thin line of scalp where the hair is parted, from the hairline back to the crown"""
    q = P.avatar('Female_Adult_08'); p = q['parts']['head']; hd = q['W']['head'][:3, 3]; il = P.islands(p); L = np.zeros((W, W), np.uint8)
    for t in p['idx']:
        for i in range(3):
            u, w = t[i], t[(i + 1) % 3]; A, B = p['pos'][u] - hd, p['pos'][w] - hd
            if il[u] == 18 and abs(A[0]) < .003 and abs(B[0]) < .003 and min(A[2], B[2]) > -.035: cv2.line(L, tuple(np.round(p['uv'][u] * W).astype(int).tolist()), tuple(np.round(p['uv'][w] * W).astype(int).tolist()), 255, 9, cv2.LINE_AA)
    return over(a, hexc(color) * np.ones_like(a), np.clip(blur(L / 255., 2.2) * k, 0, 1))

def hairline(parts, WB, reach=.013, back=.024):
    """hair doesn't start at a line. Along the front edge, a row of fine ends lies down on the forehead so it fades in"""
    from scipy.spatial import cKDTree
    sh, hd = parts['shell'], WB['head'][:3, 3]; v = sh['pos'] - hd; key = np.round(v * 2000).astype(int); u, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.reshape(-1); T = inv[sh['idx']]; pos = np.zeros((len(u), 3)); pos[inv] = v; cnt = {}; own = {}
    for t, tt in enumerate(T):
        for i in range(3): e = (min(tt[i], tt[(i + 1) % 3]), max(tt[i], tt[(i + 1) % 3])); cnt[e] = cnt.get(e, 0) + 1; own[e] = t
    skin = parts['head']; tree = cKDTree(skin['pos'] - hd); out = []
    for side in (1, -1):
        E = [e for e, n in cnt.items() if n == 1 and min(pos[e[0], 0] * side, pos[e[1], 0] * side) > -.004 and max(abs(pos[e[0], 0]), abs(pos[e[1], 0])) > .004 and pos[list(e), 1].mean() > .045 and pos[list(e), 2].mean() > .012]
        if not E: continue
        nb = {}; [(nb.setdefault(a, []).append(b), nb.setdefault(b, []).append(a)) for a, b in E]; st = min(nb, key=lambda i: abs(pos[i, 0]) - pos[i, 1] * .2); ch = [st]; seen = {st}
        while True:
            nx = [n for n in nb[ch[-1]] if n not in seen]
            if not nx: break
            ch.append(nx[0]); seen.add(nx[0])
        if len(ch) < 3: continue
        Q = pos[ch]; d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); n = max(6, int(d[-1] / .009)); q = np.linspace(0, d[-1], n + 1); C = np.stack([np.interp(q, d, Q[:, i]) for i in range(3)], 1); C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
        cen = np.array([0, .085, -.02]); N = C - cen; N /= np.linalg.norm(N, axis=1, keepdims=True); tg = np.gradient(C, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); O = np.cross(N, tg); O /= np.linalg.norm(O, axis=1, keepdims=True); O *= np.sign((O * [0, -.4, 1]).sum(1, keepdims=True) + 1e-9)       # toward the face
        rows = []
        for k, (dist, up) in enumerate([(-back, .0040), (-back * .35, .0042), (reach * .35, .0030), (reach, .0016)]):
            W0 = C + O * dist
            if dist > 0: dd, j = tree.query(W0); W0 = W0 - (((W0 - (skin['pos'][j] - hd)) * skin['nrm'][j]).sum(1, keepdims=True) - up) * skin['nrm'][j]
            else: W0 = W0 + N * up
            rows.append(W0)
        R0 = np.array(rows); uu = .215 + (q * 2.0) % .27; vv = [.900, .925, .955, .985]; m = n + 1; pp = R0.reshape(-1, 3) + hd; nn = np.tile(N, (4, 1)); uv = np.array([[uu[i], vv[k]] for k in range(4) for i in range(m)]); ix = []
        for k in range(3):
            for i in range(m - 1):
                if abs(uu[i + 1] - uu[i]) > .1: continue
                a, b, c, e = k * m + i, k * m + i + 1, (k + 1) * m + i, (k + 1) * m + i + 1; ix += [[a, c, b], [b, c, e]]
        w = np.zeros((len(pp), parts['hair']['w'].shape[1])); w[:, P.BONES.index('head')] = 1; out.append(dict(pos=pp, nrm=nn, uv=uv, w=w, idx=np.array(ix), morphs={k: np.zeros_like(pp) for k in parts['hair']['morphs']}))
    for o in out: parts['hair'] = P.join(parts['hair'], o)
    print('   hairline', [len(o['idx']) for o in out])

def feather(width=34, notch=True):
    """the front edge of the hair as see-through strands instead of a line, and the part opening up between the two sides: how solid the hair is, over the texture"""
    q = P.avatar('Female_Adult_08'); p = q['parts']['head']; hd = q['W']['head'][:3, 3]; il = P.islands(p); keep = np.isin(il, (3, 5, 18)); T = p['idx'][keep[p['idx']].all(1)]; v = p['pos'] - hd; key = np.round(v * 2000).astype(int); u, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.reshape(-1); cnt = {}; E = {}
    for t in T:
        for i in range(3): a, b = t[i], t[(i + 1) % 3]; e = (min(inv[a], inv[b]), max(inv[a], inv[b])); cnt[e] = cnt.get(e, 0) + 1; E[e] = (a, b)
    L = np.full((W, W), 255, np.uint8)
    for e, n in cnt.items():
        a, b = E[e]
        if n == 1 and max(v[a][0], v[b][0]) > .004 and (v[a][1] + v[b][1]) / 2 > .078 and (v[a][2] + v[b][2]) / 2 > .020: cv2.line(L, tuple(np.round(p['uv'][a] * W).astype(int).tolist()), tuple(np.round(p['uv'][b] * W).astype(int).tolist()), 0, 3)
    d = cv2.distanceTransform(L, cv2.DIST_L2, 5); lu = lum(rgb(tga('Female_Adult_08', 'head_color'))); st = np.clip((lu / np.maximum(blur(lu, 7), 1e-3) - .72) / .56, 0, 1); r = seeded(9).rand(W // 4, W // 4).astype(np.float32); r = cv2.resize(cv2.GaussianBlur(r, (0, 0), 1.4), (W, W), interpolation=cv2.INTER_CUBIC); r = np.clip((r - .5) * 3.2 + .5, 0, 1)
    edge = width * (.10 + .55 * st + .45 * r); al = np.clip((d - edge) / 7 + .5, 0, 1).astype(np.float32)
    if notch:
        t18 = P.cut(p, il == 18); pm, cov = posmap(t18); x, y, z = np.abs(pm[..., 0]), pm[..., 1] - hd[1], pm[..., 2] - hd[2]; line = .189 - 1.30 * x + .002 * (r - .5) + .003 * (st - .5); k = np.clip((y - line) / .0050 + .5, 0, 1); near0 = (x < .060) & (z > .015) & (cov > .5); al = np.where(near0, np.minimum(al, k), al)
    return al.astype(np.float32)
