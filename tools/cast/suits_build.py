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
if on('rangers'):     # tan shirts and green trousers. The hats and badges are made in the game
    def uniform(av, pants, shirt, skinlim):
        a = rgb(tga(av, 'body_color')); H = hsv(a); v = uvmask(av, 'body'); sk = clean(skinhue(H, a) * v * skinlim(v), 7, 15); p = np.clip(pants * v - sk, 0, 1); t = np.clip(shirt * v - sk - p, 0, 1); belt = clean(((lum(a) < .16) * p).astype(np.float32) * box(0, .5, 1, .60), 3, 9) if av == 'Female_Adult_13' else p * 0
        a = dye(a, soft(np.clip(t, 0, 1)), '#b9a67c', .75, lift=.04); a = dye(a, soft(np.clip(p - belt, 0, 1)), '#33452f', .55, lift=.06); return pack(a, av, 'body', sk, t, p)
    A = 'Male_Adult_08'; body = uniform(A, box(0, 0, .305, .43) + box(.715, 0, 1, .43), box(.29, 0, .71, .94) + box(0, .43, .31, .735) + box(.69, .43, 1, .735), lambda v: box(0, .70, .30, 1) + box(.70, .70, 1, 1)); h = head_std('Male_Adult_05', hdark(.2), neck=True)
    C = P.compose(dict(body=A, head='Male_Adult_05', facial=True, size=1.0)); s = seam(C, C['nbib'], h, body) if C.get('nbib') else None
    save_tex('rgm_body', body, 1024, 1024); save_tex('rgm_head', h, 1024, 512, 84, 256); tx = dict(body='rgm_body', head='rgm_head')
    if 'hair' in C['parts']: save_tex('rgm_hair', hair_layer('Male_Adult_05', None), 512, 0, 82); tx['hair'] = 'rgm_hair'
    stage('rgm', C, tx, dict(tone=hx(h['tone'])))
    A = 'Female_Adult_13'; body = uniform(A, box(0, .50, .30, .98) + box(.69, .50, 1, .98), box(.30, 0, .70, .78) + box(0, .24, .30, .50) + box(.70, .24, 1, .50), lambda v: box(0, 0, .30, .52) + box(.70, 0, 1, .52) + box(.42, .30, .58, .52)); h = head_std(A, hdark(.2)); C = P.compose(dict(body=A, head=A, facial=True, size=1.0))
    save_tex('rgf_body', body, 1024, 1024); save_tex('rgf_head', h, 1024, 512, 84, 256); tx = dict(body='rgf_body', head='rgf_head')
    if 'hair' in C['parts']: save_tex('rgf_hair', hair_layer(A, None), 512, 0, 82); tx['hair'] = 'rgf_hair'
    stage('rgf', C, tx, dict(tone=hx(h['tone'])))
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
