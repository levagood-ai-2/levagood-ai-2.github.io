"""Everybody dressed to swim: plain bodies with a neutral suit on them. The style, the pattern and the colors are drawn in the game (pool/park-suits.js).
Run after build.py: python3 suits_build.py [name ...]"""
import sys; WANT = sys.argv[1:]; sys.argv = sys.argv[:1]
import build as BLD; from build import *
def on(n): return not WANT or n in WANT
GRAY = '#8f8f8f'; TF, TM = [.80, .57, .44], [.80, .56, .43]
def plain(t, bare):      # nothing left of the outfit it came with but its folds
    t = dict(t); t['gloss'] = t['gloss'] * bare + (1 - bare) * .34; return t
def bf(skin):
    """bare skin and one plain one-piece, cut exactly where the game cuts it (the 'one' style in park-suits.js), with nothing left of the suit this body came with"""
    A = 'Sports_Female_01'; t = swimsuit(GRAY, GRAY, skin); a = rgb(tga(A, 'body_color')); H = hsv(a); v = uvmask(A, 'body'); q, cov = posmap(P.avatar(A)['parts']['body']); x, y, z = np.abs(q[..., 0]), q[..., 1], q[..., 2]; hip, sh = .9233, 1.38; own = np.clip(cv2.dilate(clean(((H[..., 0] > 290) & (H[..., 1] > .35)).astype(np.float32) * v, 3, 25), np.ones((7, 7))) + box(.30, .78, .70, 1) * v, 0, 1)
    fr = ss(-.05, .01, z); nl = sh - .030 - .028 * fr + ss(.015, .080, x) * .080; hole = .1105 - x + np.maximum(0, sh - .040 - y) * 1.15; bd = np.minimum(np.minimum(nl - y, hole), .205 - x); st = np.minimum(.0265 - np.abs(x - .084), np.minimum(y - sh + .18, sh + .12 - y)); d = np.minimum(np.maximum(bd, st), y - (hip - .112 + ss(.05, .17, x) * .030)); m = np.clip(blur((d > .0035).astype(np.float32) * v * (cov > .3), 1.2), 0, 1)
    old = np.clip(1 - t['skin'], 0, 1) * v; sk = hexc(skin) if isinstance(skin, str) else np.asarray(skin, np.float32); c = t['color']; ok = np.clip(v - np.clip(old + own, 0, 1), 0, 1); near = blur3(c * ok[..., None], 60) / np.maximum(blur(ok, 60), .02)[..., None]; w = np.clip(blur(ok, 60) * 4, 0, 1)[..., None]; fill = near * w + sk * (1 - w)
    c = over(c, fill, np.clip(blur(np.clip(old + own, 0, 1), 2) * 1.3, 0, 1)); c = over(c, np.ones_like(c) * hexc(GRAY), m); nm = t['normal']; flat = np.zeros_like(nm); flat[..., 0] = flat[..., 1] = .5; flat[..., 2] = 1; nm = over(nm, flat, np.clip(blur(np.clip(old + own, 0, 1), 3) * 1.2, 0, 1) * .92)
    return dict(t, color=c, normal=nm, tintA=m, tintB=m * 0, skin=np.clip(v - m, 0, 1), gloss=t['gloss'] * np.clip(v - np.clip(old + own, 0, 1), 0, 1) + np.clip(old + own, 0, 1) * .34)
bm = lambda skin: (lambda t: plain(t, t['skin']))(trunks(GRAY, skin))
shared = {}
def body_tex(kind):
    if kind not in shared: t = (bf(TF) if kind == 'f' else bm(TM)); shared[kind] = t; save_tex(kind + '_bare', t, 1024, 1024)
    return shared[kind]
def swimmer2(n, kind, A, size=1.0, dark=.2, hero=False, **kw):
    """one body, somebody's head. The body's skin is tinted to match when the game puts them together."""
    av = 'Sports_Female_01' if kind == 'f' else 'Sports_Male_01'; h = head_std(A, hdark(dark), neck=A != av) if 'h' not in kw else kw.pop('h'); T = body_tex(kind); save_tex(n + '_head', h, 512 if not hero else 1024, 512, 84, 256); C = P.compose(dict(body=av, head=A, size=size, **kw)); tex = dict(body=kind + '_bare', head=n + '_head')
    if 'hair' in C['parts']: save_tex(n + '_hair', hair_layer(A, None), 512, 0, 82); tex['hair'] = n + '_hair'
    s = seam(C, C['nbib'], h, T) if C.get('nbib') else None; print('  ', n, 'seam', s is not None); stage(n, C, tex, dict(tone=hx(s[0] if s else h['tone']), body=hx(s[1]) if s else (TF if kind == 'f' else TM), suit='F' if kind == 'f' else 'M'))
if on('guards'):
    for n, A in (('gm1', 'Sports_Male_04'), ('gm2', 'Male_Adult_16'), ('gm3', 'Male_Adult_12')): swimmer2(n, 'm', A, hero=True)
    for n, A in (('gf1', 'Sports_Female_02'), ('gf2', 'Female_Adult_17'), ('gf3', 'Female_Party_02')): swimmer2(n, 'f', A, size=.97, hero=True)
if on('crowd'):
    swimmer2('p2', 'm', 'Sports_Male_01'); swimmer2('p3', 'm', 'Male_Adult_12', dark=.12); swimmer2('p11', 'm', 'Male_Adult_01'); swimmer2('p18', 'm', 'Male_Adult_16', size=.98); swimmer2('p19', 'm', 'Male_Adult_14', size=.99)
    swimmer2('p4', 'f', 'Sports_Female_01', dark=.12); swimmer2('p5', 'f', 'Female_Party_02', dark=.12); swimmer2('p16', 'f', 'Female_Adult_17', size=.98)
if on('crowd') or on('k4'):      # a girl with pigtails
    A = C1; a, H, v, M = head_masks(A, hdark(.2)); a = even_neck(a, A); hb = finish_head(a, A, M); hb['tone'] = tone(a, M['skin']); save_tex('k4_head', hb, 512, 512, 84, 256); save_tex('k4_body', kid(GRAY, GRAY, hb['tone'], '#d8dde4'), 1024, 512, 82, 256); C = P.compose(dict(body=K, head=A, size=.96, bib=BIB)); tx = dict(body='k4_body', head='k4_head')
    if 'hair' in C['parts']: save_tex('k4_hair', hair_layer(A, None), 512, 0, 82); tx['hair'] = 'k4_hair'
    stage('k4', C, tx, dict(tone=hx(hb['tone']), suit='K'))
if on('nutty'):       # nobody by the pool wears a hat, the man at the stand included
    swimmer2('nutty', 'm', 'Male_Adult_08', size=.98, dark=.2, hero=True, facial=True)
if on('rangers') or on('glenn') or on('doc'):     # Ranger Glenn and Ranger Doc: two retired policemen, older men who never quit lifting. One uniform between them; the sunglasses are made in the game
    B5 = 'Police_Male_05'
    def patch_art(S=512):      # the shoulder patch: a pine, the sun and the water on green, with a gold edge
        from PIL import ImageDraw, ImageFont
        im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); q = lambda pts: [(x * S, y * S) for x, y in pts]; sh = [(.10, .06), (.90, .06), (.93, .20), (.93, .52), (.84, .74), (.66, .89), (.5, .97), (.34, .89), (.16, .74), (.07, .52), (.07, .20)]; ins = lambda k: [(.5 + (x - .5) * k, .5 + (y - .5) * k) for x, y in sh]
        d.polygon(q(sh), fill='#c9a24a'); d.polygon(q(ins(.90)), fill='#1f3d2a'); d.polygon(q(ins(.80)), outline='#c9a24a', width=4); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 58); G = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 74)
        d.text((S / 2, .195 * S), 'LEVAGOOD', font=F, fill='#f2e6c4', anchor='mm'); d.text((S / 2, .315 * S), 'RANGER', font=G, fill='#ffffff', anchor='mm'); d.ellipse(q([(.36, .42), (.64, .70)]), fill='#e8b84b'); d.polygon(q([(.5, .39), (.585, .55), (.545, .55), (.62, .68), (.38, .68), (.455, .55), (.415, .55)]), fill='#123021'); d.rectangle(q([(.478, .67), (.522, .73)]), fill='#5b3d25'); d.arc(q([(.22, .70), (.42, .82)]), 200, 340, fill='#8fd0e6', width=12); d.arc(q([(.40, .70), (.60, .82)]), 200, 340, fill='#8fd0e6', width=12); d.arc(q([(.58, .70), (.78, .82)]), 200, 340, fill='#8fd0e6', width=12); return np.asarray(im).astype(np.float32) / 255
    def badge_art(S=512):      # a gold shield with a star on it
        from PIL import ImageDraw, ImageFont
        im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); q = lambda pts: [(x * S, y * S) for x, y in pts]; sh = [(.5, .02), (.62, .10), (.80, .07), (.86, .22), (.84, .52), (.72, .78), (.5, .97), (.28, .78), (.16, .52), (.14, .22), (.20, .07), (.38, .10)]; ins = lambda k: [(.5 + (x - .5) * k, .5 + (y - .5) * k) for x, y in sh]
        d.polygon(q(sh), fill='#8a6620'); d.polygon(q(ins(.94)), fill='#c0943a'); d.polygon(q(ins(.80)), outline='#7d5b1c', width=7); st = [(.5 + (.20 if i % 2 == 0 else .085) * np.sin(i * np.pi / 5), .50 - (.20 if i % 2 == 0 else .085) * np.cos(i * np.pi / 5)) for i in range(10)]; d.polygon(q(st), fill='#ecd48c', outline='#6d4e16'); d.text((S / 2, .245 * S), 'RANGER', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 62), fill='#4a3510', anchor='mm'); return np.asarray(im).astype(np.float32) / 255
    def uniform():
        a = rgb(tga(B5, 'body_color')); PB = P.avatar(B5)['parts']['body']; il = P.islands(PB); WJ = P.avatar(B5)['W']; q = PB['pos']; at = lambda ids: uvmask(B5, 'body', lambda p: np.isin(il, ids)); cen = np.array([q[il == i].mean(0) for i in range(il.max() + 1)]); n_ = np.bincount(il); uvc = np.array([PB['uv'][il == i].mean(0) for i in range(il.max() + 1)])
        side = np.abs(uvc[:, 0] - .5); arms = [i for i in range(len(n_)) if n_[i] > 400]; legs = [i for i in range(len(n_)) if uvc[i, 1] < .30 and side[i] > .25]; shoes = [i for i in range(len(n_)) if cen[i, 1] < .10]; ep = [i for i in range(len(n_)) if .13 < side[i] < .21 and .48 < uvc[i, 1] < .60 and cen[i, 1] > 1.4]; tee = [i for i in range(len(n_)) if n_[i] < 60 and side[i] < .06 and 1.40 < cen[i, 1] < 1.50]; shirt = [i for i in range(len(n_)) if i not in arms + legs + shoes + ep + tee and cen[i, 1] > 1.0]
        sk, lg, so, eb, te, sh = (np.clip(at(x), 0, 1) for x in (arms, legs, shoes, ep, tee, shirt)); H = hsv(a)
        a = dye(a, sh, '#a4977b', .85, lift=.02); L = lum(a); belt = lg * box(0, 0, 1, .0235); a = dye(a, np.clip(lg - belt, 0, 1), '#3a4534', .55, lift=.05); gold = eb * ((H[..., 2] > .35) & (H[..., 1] > .3)); a = over(a, np.ones_like(a) * hexc('#2c3b2b'), blur(np.clip(eb - gold, 0, 1), 1)); bu = belt * (L > .16); a = over(a, np.ones_like(a) * hexc('#c9a552') * np.clip(L * 1.5, .35, 1.2)[..., None], bu * .85); a = over(a, a * np.array([1.5, 1.0, .72]) + np.array([.030, .017, .009]), so)
        pm, cov = posmap(PB); X = pm[..., :3]; NN = pm[..., 3:]
        def where(p, m): D = ((X - p) ** 2).sum(-1) + (cov * m < .5) * 9; j = np.unravel_index(D.argmin(), D.shape); return np.array([j[1], j[0]], np.float32)
        def stick(a, art, c, up, w, m):      # art laid on the cloth: c the middle on the body, up which way is up there, w how wide in meters
            o = where(c, m); e = where(c + up * .03, m) - o; r = max(1e-3, np.linalg.norm(e)); px = r / .03 * w; e = e / r; S = art.shape[0]; k = px / S; rt = np.array([-e[1], e[0]]); pr = where(c + np.cross(up, NN[int(o[1]), int(o[0])]) * .02, m) - o; rt = rt if rt @ pr > 0 else -rt; T = np.array([[rt[0] * k, -e[0] * k, 0], [rt[1] * k, -e[1] * k, 0]], np.float32); T[:, 2] = o - T[:, :2] @ np.array([S / 2, S / 2]); wp = cv2.warpAffine(cv2.GaussianBlur(art, (0, 0), max(.1, .45 / k)), T, (W, W), flags=cv2.INTER_LINEAR); al = wp[..., 3] * m; print('   patch at', (o / W).round(3), 'px', round(float(px), 1)); return a * (1 - al[..., None]) + np.clip(wp[..., :3], 0, 1) * al[..., None], al
        deco = np.zeros((W, W), np.float32)
        for s_, sg in (('L', 1), ('R', -1)):
            A, B = WJ['arm' + s_][:3, 3], WJ['fore' + s_][:3, 3]; d = (B - A) / np.linalg.norm(B - A); o = np.array([-d[1] * sg, d[0] * sg, 0.0]); o /= np.linalg.norm(o); o = o if o[0] * sg > 0 else -o; a, al = stick(a, patch_art(), A + d * .088 + o * .075, -d, .082, sh); deco = np.maximum(deco, al)
        a, al = stick(a, badge_art(), np.array([.098, 1.392, .125]), np.array([0, 1., 0]), .050, sh); deco = np.maximum(deco, al); t = pack(a, B5, 'body', sk, np.clip(sh, 0, 1), np.clip(lg, 0, 1)); t['gloss'] = np.clip(t['gloss'] * (1 - al) + al * .8, 0, 1); return t
    body = uniform(); save_tex('rg_body', body, 1024, 1024)
    def buff(C, k=1.0, waist=-.012):      # shoulders, chest, back, neck and arms of a man who still does his push-ups
        J = {b: np.array(C['joints'][b][0], np.float64) for b in C['bones']}; bn = C['bones']; z = J['pelvis'][1] / .895; sm = P.smooth; bump = lambda x, c, w: np.exp(-((x - c) / w) ** 2); hy, sy = J['pelvis'][1], J['armL'][1]; out = .021 * k * z; nk, hd = J['neck'], J['head']
        def wt(p, names): ids = [bn.index(n) for n in names if n in bn]; return (np.isin(p['si'], ids) * p['sw']).sum(1) / 255.
        lim = {s_: ['arm' + s_, 'fore' + s_, 'hand' + s_] + ['f%d%d%s' % (i, j, s_) for i in range(5) for j in range(3)] for s_ in 'LR'}
        for key, p in C['parts'].items():
            v = p['pos'] = p['pos'].astype(np.float64); tot = np.zeros(len(v)); v0 = v.copy()
            if key == 'body':
                for s_ in 'LR':
                    for a_, b_, amt, c, w_ in (('arm', 'fore', .25, .40, .42), ('fore', 'hand', .19, .22, .40)):
                        A, B = J[a_ + s_], J[b_ + s_]; d = B - A; L_ = np.linalg.norm(d); d = d / L_; t = ((v0 - A) @ d) / L_; ax = A + np.outer(t * L_, d); v += (v0 - ax) * (amt * k * bump(t, c, w_) * wt(p, [a_ + s_]))[:, None]
                for s_ in 'LR':
                    m = wt(p, lim[s_]); sg = 1 if s_ == 'L' else -1; v[:, 0] += sg * out * m; tot += m
                u = (v0[:, 1] - hy) / (sy - hy); b_ = 1 - np.clip(tot, 0, 1); hi = sm((u - .35) / .6); v[:, 0] += np.sign(v0[:, 0]) * np.minimum(np.abs(v0[:, 0]) / (.17 * z), 1) * out * hi * b_
                ch = bump(u, .78, .27); fr = v0[:, 2] > -.01; v[:, 2] += (v0[:, 2] + .01) * ch * b_ * k * np.where(fr, .115, .085); v[:, 0] += v0[:, 0] * ch * b_ * .035 * k; mid = bump(u, .22, .2) * b_; v[:, 2] += (v0[:, 2] + .005) * mid * waist * 1.6; v[:, 0] += v0[:, 0] * mid * waist
                th = wt(p, ['thighL', 'thighR']); v[:, 0] += v0[:, 0] * 0
            y = v0[:, 1]; s1 = sm((y - (nk[1] - .055 * z)) / (.045 * z)) * (1 - sm((y - (hd[1] + .005 * z)) / (.050 * z))) * (1 - np.clip(tot, 0, 1)); r_ = np.hypot(v0[:, 0], v0[:, 2] - nk[2]); s1 = s1 * (1 - sm((r_ - .095 * z) / (.05 * z))); v[:, 0] += v0[:, 0] * s1 * .085 * k; v[:, 2] += (v0[:, 2] - nk[2] - .005) * s1 * .07 * k
        for s_, sg in (('L', 1), ('R', -1)):
            for b in lim[s_]:
                if b in C['joints']: C['joints'][b] = (np.array(C['joints'][b][0]) + [sg * out, 0, 0], C['joints'][b][1])
            c_ = 'clav' + s_; C['joints'][c_] = (np.array(C['joints'][c_][0]) + [sg * out * .3, 0, 0], C['joints'][c_][1])
    def dress_(n, C, h):
        s = seam(C, C['nbib'], h, body) if C.get('nbib') else None; tx = dict(body='rg_body', head=n + '_head'); q = body['skin'] > .6; bt = hx(s[1]) if s else hx(np.median(body['color'][q], 0))
        if 'hair' in C['parts']: tx['hair'] = n + '_hair'
        stage(n, C, tx, dict(tone=hx(s[0] if s else h['tone']), body=bt))
    def strands(a, m, s=2.2): L = lum(a); return np.clip(L / np.maximum(blur(L * m, s * 4) / np.maximum(blur(m, s * 4), .02), .02), .4, 2.2)
    G3, D5 = 'Male_Adult_03', 'Male_Adult_05'
    GH = np.clip(poly([(0, 0), (.47, 0), (.47, .115), (.445, .135), (.405, .150), (.365, .148), (.350, .160), (.345, .185), (.332, .215), (.325, .250), (.316, .280), (.310, .310), (.306, .345), (.291, .352), (.284, .315), (.272, .297), (.24, .293), (.21, .302), (.196, .325), (.186, .360), (.172, .400), (.10, .435), (0, .455)]) + poly([(1, 0), (.53, 0), (.53, .115), (.548, .120), (.58, .126), (.625, .138), (.638, .158), (.632, .190), (.640, .215), (.655, .245), (.668, .275), (.674, .305), (.690, .345), (.706, .366), (.716, .355), (.716, .322), (.735, .314), (.755, .297), (.782, .300), (.800, .328), (.808, .365), (.825, .400), (.90, .435), (1, .455)]), 0, 1)
    DH = np.clip(poly([(0, 0), (.485, 0), (.475, .110), (.455, .125), (.42, .141), (.352, .146), (.338, .156), (.340, .185), (.340, .215), (.333, .250), (.322, .282), (.318, .310), (.316, .338), (.300, .342), (.296, .312), (.283, .298), (.25, .292), (.215, .300), (.200, .312), (.190, .335), (.183, .370), (.170, .398), (0, .412)]) + poly([(1, 0), (.515, 0), (.525, .110), (.548, .125), (.58, .141), (.650, .146), (.664, .158), (.660, .188), (.660, .215), (.667, .250), (.677, .285), (.681, .315), (.684, .338), (.699, .342), (.703, .314), (.72, .303), (.755, .300), (.785, .306), (.800, .322), (.808, .352), (.816, .392), (.83, .406), (1, .412)]), 0, 1)
    if on('glenn') or on('rangers'):      # white hair, white brows, an outdoor face with some years on it
        f = {}
        def post(a, M):
            m = blur(GH, 5) * uvmask(G3, 'head'); d = strands(a, GH); lo = blur(lum(a) * GH, 40) / np.maximum(blur(GH, 40), .02); w = hexc('#d6d4ce') * (np.power(d, .85) * np.clip(np.power(lo / .5, .30), .72, 1.12) * .93)[..., None]; a = over(a, np.clip(w, 0, .93), np.clip(m * 1.05, 0, 1) * np.clip(.80 + (d - .9) * .6, .62, 1))
            bz = poly([(.372, .235), (.43, .228), (.476, .240), (.476, .262), (.43, .254), (.375, .278)]) + poly([(.628, .235), (.57, .228), (.524, .240), (.524, .262), (.57, .254), (.625, .278)]); L = lum(a); hd = np.clip(np.abs(L - blur(L, 6)) * 14, 0, 1); a = over(a, np.ones_like(a) * hexc('#c9c5bc') * np.clip(.75 + (L - blur(L, 4)) * 5, .55, 1.15)[..., None], np.clip(blur(bz, 7) * (.35 + .75 * blur(hd, 1.2)), 0, .85))
            sk = soft(np.clip(M['top'] - GH, 0, 1), 3); a = tan(a, sk, mean_in(a, sk) * np.array([.955, 1.035, 1.075]), 1); a, f['n'] = wrinkles(a, nrm(G3, 'head'), M, .95); return a
        h = head_std(G3, lambda a, H: GH, None, None, None, part=9, post=post, neck=True); h['normal'] = f['n']; C = P.compose(dict(body=B5, head=G3, facial=True, size=.995, collar=True)); buff(C, 1.0); hm = C['parts']['head']; hm['pos'] = hm['pos'] + (.62 * hm['morphs']['smile'] + .30 * hm['morphs']['squint']).astype(hm['pos'].dtype)      # a kind face, even when he isn't smiling
        save_tex('glenn_head', h, 1024, 512, 84, 256); hl = hair_layer(G3, None); q = strands(hl['color'], np.clip(hl['alpha'] * 2, 0, 1)); hl['color'] = np.clip(hexc('#dcdad4') * (np.power(q, .7) * .95)[..., None], 0, .95); save_tex('glenn_hair', hl, 512, 0, 82); dress_('glenn', C, h)
    if on('doc') or on('rangers'):        # dark hair with some gray in it, brown eyes, olive skin, a full mustache. The head came with a beard: he shaves
        f = {}; LIP = poly([(.447, .400), (.468, .389), (.488, .3855), (.5, .389), (.512, .3855), (.532, .389), (.553, .400), (.530, .412), (.5, .418), (.470, .412)])
        BE = poly([(.286, .338), (.326, .322), (.345, .368), (.372, .398), (.408, .418), (.418, .400), (.432, .380), (.450, .362), (.470, .353), (.5, .3565), (.530, .353), (.550, .362), (.568, .380), (.582, .400), (.592, .418), (.625, .405), (.652, .380), (.668, .350), (.676, .322), (.714, .338), (.716, .385), (.732, .430), (.737, .462), (.716, .497), (.680, .522), (.640, .548), (.600, .570), (.550, .594), (.50, .600), (.45, .586), (.40, .568), (.36, .544), (.32, .522), (.285, .497), (.266, .460), (.272, .420), (.288, .382)])
        MU = poly([(.426, .400), (.432, .385), (.448, .368), (.470, .3575), (.490, .3560), (.5, .3580), (.510, .3560), (.530, .3575), (.552, .368), (.568, .385), (.574, .400), (.564, .4035), (.550, .3965), (.532, .3870), (.512, .3835), (.5, .3860), (.488, .3835), (.468, .3870), (.450, .3965), (.436, .4035)])
        def post(a, M):
            b = rgb(tga(G3, 'head_color')); nb = nrm(G3, 'head'); n = nrm(D5, 'head'); L0 = lum(a); v = uvmask(D5, 'head'); be = np.clip(BE - LIP * .0, 0, 1); w = np.clip(blur(cv2.dilate(be, np.ones((9, 9))), 6), 0, 1) * (1 - np.clip(blur(LIP, 2.5), 0, 1)); hz = np.clip(blur(DH, 3), 0, 1)
            ok = np.clip(v - cv2.dilate(be, np.ones((31, 31))) - cv2.dilate(DH, np.ones((25, 25))) - cv2.dilate(LIP, np.ones((9, 9))) - box(.195, .28, .285, .43) - box(.715, .28, .81, .43) - box(.375, .22, .625, .315) - box(.455, .28, .545, .365), 0, 1) * box(.18, .15, .82, .66); wd = lambda im: cv2.resize(blur3(cv2.resize(im, (256, 256), interpolation=cv2.INTER_AREA).reshape(256, 256, -1).repeat(3 if im.ndim == 2 else 1, -1), 30), (W, W), interpolation=cv2.INTER_CUBIC); near = (blur3(a * ok[..., None], 70) + .02 * wd(a * ok[..., None])) / np.maximum(blur(ok, 70)[..., None] + .02 * wd(ok), 1e-5); near = near * .75 + mean_in(a, ok) * .25; det = np.clip(b / np.maximum(blur3(b, 26), .05), .80, 1.22); a = a * (1 - w[..., None]) + np.clip(near * det, 0, 1) * w[..., None]
            wn = np.clip(blur(cv2.dilate(be, np.ones((9, 9))), 8), 0, 1)[..., None]; n = n * (1 - wn) + nb * wn; n = n * 2 - 1; n /= np.linalg.norm(n, axis=-1, keepdims=True); n = n * .5 + .5
            skin = np.clip(v * M['top'] - hz, 0, 1); a = tan(a, soft(skin, 3), np.array([.602, .444, .330], np.float32), 1.0); a = eyes(a, M, '#4b2e1b')
            # he shaves, and by the afternoon it shows
            r = seeded(7); st = blur((r.rand(W, W) > .988).astype(np.float32), .8) * 3.2; jaw = blur(poly([(.30, .39), (.36, .405), (.42, .43), (.58, .43), (.64, .405), (.70, .39), (.70, .47), (.62, .545), (.5, .575), (.38, .545), (.30, .47)]) + poly([(.45, .355), (.55, .355), (.57, .39), (.43, .39)]), 14); a = a * (1 - np.clip(st, 0, 1) * jaw * .30)[..., None] * (1 - (jaw * .07)[..., None] * np.array([1.0, .7, .45]))
            # the hair: dark, with gray through it, more of it over the ears
            d = strands(a, DH, 1.6); hs = blur(DH, 2) * v; a = over(a, a * np.array([.80, .74, .70]), hs); side = blur(box(.0, .24, .345, .42) + box(.655, .24, 1, .42), 34); gr = np.clip((d - 1.00) * 4.2, 0, 1) * (.46 + .54 * side) + side * .38; a = over(a, np.ones_like(a) * hexc('#aaa69f') * np.clip(.42 + .42 * d, .4, 1.15)[..., None], np.clip(gr, 0, .86) * hs)
            a = brows(a, '#2c221c', .50)
            # the mustache: his own, darker, and thicker with hairs laid down and out from the middle
            H1 = np.zeros((W, W), np.float32); H2 = np.zeros((W, W), np.float32); r = seeded(11)
            for i in range(4200):
                u = r.rand() ** .9; sd = 1 if r.rand() < .5 else -1; x0 = .5 + sd * (.003 + u * .066); top = .3575 + .030 * u ** 1.9; dep = .026 - .012 * u; y0 = top + r.rand() * dep; ln = .010 + r.rand() * .010; an = 1.30 - .95 * u + r.normal() * .17; x1 = x0 + sd * np.cos(an) * ln; y1 = y0 + np.sin(an) * ln; c = (int(x0 * W * 8), int(y0 * W * 8)); e_ = (int(x1 * W * 8), int(y1 * W * 8)); cv2.line(H2 if r.rand() < .045 else H1, c, e_, float(.55 + r.rand() * .45), 1 if r.rand() < .75 else 2, cv2.LINE_AA, 3)
            soft_ = np.clip(blur(MU, 4) * 1.25 - .12, 0, 1); a = over(a, np.ones_like(a) * hexc('#261d18'), soft_ * .93); a = over(a, np.ones_like(a) * hexc('#0c0908'), np.clip(H1, 0, 1) * np.clip(blur(MU, 5) * 1.7, 0, 1) * .85); a = over(a, np.ones_like(a) * hexc('#9a938b'), np.clip(H2, 0, 1) * np.clip(blur(MU, 5) * 1.7, 0, 1) * .60)
            a, n = wrinkles(a, n, M, .80); n = n * 2 - 1; hh = blur(np.clip(H1 + H2, 0, 1), .9) * np.clip(blur(MU, 5) * 1.3, 0, 1); n[..., 0] -= cv2.Sobel(hh, cv2.CV_32F, 1, 0, ksize=3) * .5; n[..., 1] += cv2.Sobel(hh, cv2.CV_32F, 0, 1, ksize=3) * .5; n /= np.linalg.norm(n, axis=-1, keepdims=True); f['n'] = n * .5 + .5; return a
        def thick(parts, WB):     # it stands off the lip
            p = parts['head']; w = sample(np.clip(blur(MU, 8) * 1.3, 0, 1), p['uv'])[:, None] * (p['pos'][:, 2:3] > WB['head'][2, 3] + .07); p['pos'] = p['pos'] + p['nrm'] * w * .0050
        h = head_std(D5, lambda a, H: DH, None, None, None, part=9, post=post, neck=True); h['normal'] = f['n']; C = P.compose(dict(body=B5, head=D5, facial=True, size=.970, fix=thick, collar=True)); buff(C, 1.12)
        save_tex('doc_head', h, 1024, 512, 86, 256); hl = hair_layer(D5, None); q = strands(hl['color'], np.clip(hl['alpha'] * 2, 0, 1)); g_ = np.clip((q - 1.04) * 3.2, 0, .80)[..., None]; hl['color'] = np.clip(hl['color'] * np.array([.74, .72, .72]) * (1 - g_) + hexc('#a29e97') * np.clip(.4 + .4 * q, .4, 1.1)[..., None] * g_, 0, 1); save_tex('doc_hair', hl, 512, 0, 82); dress_('doc', C, h)
if on('girls'):       # Em and Mel keep the suits they were drawn in; these are the plain ones underneath every other choice
    Mk = kid_masks()[2]; z = np.dstack([Mk['shirt'], Mk['shorts'], np.clip(Mk['arms'] + Mk['legs'], 0, 1)]); Image.fromarray((np.clip(z, 0, 1) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(OUT + 'kid_zones.webp', quality=90, method=6)
    for n in ('em', 'mel'):
        m = json.load(open(ST + n + '.json')); tn = np.array(m['info']['tone']); t = kid(GRAY, GRAY, tn, '#2a3350' if n == 'em' else '#e0608c'); old = np.asarray(Image.open(OUT + n + '_body.webp').convert('RGB').resize((W, W), Image.LANCZOS)).astype(np.float32) / 255; sk = soft(t['skin'], 1.5)[..., None]
        t['color'] = t['color'] * (1 - sk) + old * sk; Image.fromarray((np.clip(t['color'], 0, 1) * 255 + .5).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS).save(OUT + n + '_suit.webp', quality=86, method=6); m['info']['suit'] = 'K'; m['info']['alt'] = n + '_suit'; json.dump(m, open(ST + n + '.json', 'w')); print('  ', n, 'plain suit')
if on('yen'):
    HY = '#1d1512'; my = hair_islands(A8, (0, 1, 2, 3, 4, 5, 17, 18, 19)); SY = np.array([.862, .672, .552], np.float32)
    def post(a, M): lk = blur(poly([(.632, .165), (.70, .15), (.76, .30), (.745, .46), (.70, .44), (.665, .40), (.655, .30), (.640, .24)]), 7)[..., None]; a = a * (1 - lk) + a[:, ::-1] * lk; a = eyes2(a, '#71764f', '#9c8544'); return brows(a, '#2a1d15', .45)
    h = head_std(A8, lambda a, H: my, HY, SY, None, .95, .02, part=2, post=post, neck=True); CY = [dict(name='hb', at=[0, .0, -.09], len=.34, rad=.07), dict(name='hl', at=[.07, .02, -.01], len=.34, rad=.06), dict(name='hr', at=[-.07, .02, -.01], len=.34, rad=.06)]; HA = P.avatar(A8, True)['parts']['head']; ILA = P.islands(HA); DROP = [tuple(HA['uv'][np.where(ILA == i)[0][0]]) for i in (0, 1, 2, 3, 4, 5, 17, 18, 19)]
    C = P.compose(dict(body='Sports_Female_01', head=A8, facial=True, size=.945, drop=DROP, fix=comb(dict(end=(.275, .31), wave=.003, turns=1.4, vol=.005, hug=.001, rows=26, cards=40, skull=A8, ears=0, fan=(.062, .118), clear=.010, tilt=.4), 21), hair=CY, hairmask=lambda uv: np.zeros(len(uv))))
    t = bf(h['tone']); save_tex('yen_body', match_skin(C, C['nbib'], h, t) if C.get('nbib') else t, 1024, 1024); save_tex('yen_head', h, 2048, 1024, 84); stage('yen', C, dict(body='yen_body', head='yen_head', shell='yen_shell', hair='yen_hair'), dict(tone=hx(h['tone']), hair=HY, soft=1, comb=1, suit='F'))
if on('gma'):
    A = 'Female_Adult_09'; GH0 = P.avatar(A, True)['parts']['head']; GI0 = P.islands(GH0); f = {}; keep = np.clip(poly([(.36, .19), (.42, .15), (.5, .14), (.58, .15), (.64, .19), (.67, .30), (.70, .28), (.79, .30), (.80, .42), (1, .5), (1, .62), (0, .62), (0, .5), (.20, .42), (.21, .30), (.30, .28), (.33, .30)]), 0, 1)
    def post(a, M): a = tan(a, soft(M['skin'], 3), mean_in(a, M['skin']) * np.array([1.04, 1.02, 1.03]), 1); a, f['n'] = wrinkles(a, nrm(A, 'head'), M, .85); return a
    pm, cov = posmap(P.cut(GH0, GI0 == np.bincount(GI0).argmax())); hj = P.avatar(A, True)['W']['head'][1, 3]; throat = soft(((pm[..., 1] < hj - .055) & (cov > .5) & (pm[..., 2] > -.2)).astype(np.float32), 4); keep = np.maximum(keep, throat)
    h = head_std(A, lambda a, H: np.maximum(1 - keep, (lum(blur3(a, 3)) < .25) * (1 - box(.355, .2, .645, .56))), '#a9a9ae', None, '#5b7fa6', .6, .06, part=2, post=post, neck=True); h['normal'] = f['n']; GH = P.avatar(A, True)['parts']['head']; GI = P.islands(GH)
    C = P.compose(dict(body='Sports_Female_01', head=A, facial=True, size=.905, drop=[tuple(GH['uv'][np.where(GI == i)[0][0]]) for i in (0, 1)], fix=comb(dict(a0=36, a1=130, az=(98, 186), el=(-6, -30), bulge=(6, 0), end=(.012, .040), split=0, vol=.015, hug=.003, wave=.005, mask=lambda uv: sample(blur(1 - keep, 6), uv), own=.05, turns=1.3, rows=9, cols=40, cards=52, w0=.028, fly=.006, len=(.95, 1.02), line=False, ears=0, clear=.006), 31)))
    # a grandmother's build: softer through the middle
    b = C['parts']['body']; hy = C['joints']['pelvis'][0][1]; v = b['pos']; t_ = np.clip(1 - np.abs(v[:, 1] - hy - .10) / .36, 0, 1) * (np.abs(v[:, 0]) < .24); v[:, 0] *= 1 + .12 * t_; v[:, 2] = -.01 + (v[:, 2] + .01) * (1 + .20 * t_)
    t = bf(h['tone']); save_tex('gma_body', match_skin(C, C['nbib'], h, t) if C.get('nbib') else t, 1024, 1024); save_tex('gma_head', h, 2048, 1024, 84); stage('gma', C, dict(body='gma_body', head='gma_head', shell='gma_shell', hair='gma_hair'), dict(tone=hx(h['tone']), hair='#a9a9ae', soft=1, comb=1, suit='F', wide=1.12))
print('suited', round(time.time() - t0, 1))
