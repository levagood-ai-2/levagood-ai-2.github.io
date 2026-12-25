"""Build the whole cast: python3 build.py [name ...]. Writes arrays to stage/, textures to out/."""
import sys, os, json, time; from where import WORK; from recipes import *; from comb import comb, sheet_tex, card_tex; from glb import ortho, mat2quat
from PIL import Image
OUT = WORK + 'out/'; ST = WORK + 'stage/'; os.makedirs(OUT, exist_ok=True); os.makedirs(ST, exist_ok=True); want = sys.argv[1:] if __name__ == '__main__' else ['nobody']
def on(n): return not want or n in want
def save_tex(name, t, size, nsize, q=86, msize=512):
    c = (np.clip(t['color'], 0, 1) * 255 + .5).astype(np.uint8)
    if 'alpha' in t:
        im = Image.fromarray(np.dstack([c, (t['alpha'] * 255).astype(np.uint8)])).resize((size, size), Image.LANCZOS); im.save(OUT + name + '.webp', quality=min(q, 78 if 'normal' in t else 70), method=6, alpha_quality=60 if 'normal' in t else 45)
        if 'normal' not in t: return
    else: Image.fromarray(c).resize((size, size), Image.LANCZOS).save(OUT + name + '.webp', quality=q, method=6)
    if 'normal' in t:
        n = cv2.resize(t['normal'].astype(np.float32), (nsize, nsize), interpolation=cv2.INTER_AREA) * 2 - 1; n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-4); Image.fromarray(((n * .5 + .5) * 255 + .5).astype(np.uint8)).save(OUT + name + '_n.avif', quality=48 if name in ('ari_body', 'luke_body') else 60, subsampling='4:4:4', speed=4)
    if 'skin' in t: Image.fromarray((np.clip(np.dstack([t['gloss'], t['skin'], t['tintA']]), 0, 1) * 255).astype(np.uint8)).resize((msize, msize), Image.LANCZOS).save(OUT + name + '_m.webp', quality=88, method=6)
def stage(name, C, tex, info):
    J = C['joints']; b = C['bones']; meta = dict(name=name, bones=b, parent=C['parent'], parts={}, info=info); np.array([J[k][0] for k in b], np.float32).tofile(ST + name + '.jp'); np.array([J[k][1] for k in b], np.float32).tofile(ST + name + '.jq')
    for k, p in C['parts'].items():
        for a, t in (('pos', np.float32), ('nrm', np.float32), ('uv', np.float32), ('si', np.uint8), ('sw', np.uint8)): p[a].astype(t).tofile(ST + f'{name}.{k}.{a}')
        p['idx'].astype(np.uint32).tofile(ST + f'{name}.{k}.idx'); mor = [m for m, d in p['morphs'].items() if np.abs(d).max() > 1e-5]
        for m in mor: p['morphs'][m].astype(np.float32).tofile(ST + f'{name}.{k}.m.{m}')
        meta['parts'][k] = dict(nv=len(p['pos']), nt=len(p['idx']), morphs=mor, tex=tex[k])
    e = lambda k: [round(float(v), 4) for v in J[k][0]] if k in J else None
    meta['info'].update(eyeL=e('eyeL'), eyeR=e('eyeR'), head=e('head'), hip=round(float(J.get('pelvis', J.get('Pelvis'))[0][1]), 4), top=round(float(max(p['pos'][:, 1].max() for p in C['parts'].values())), 4)); json.dump(meta, open(ST + name + '.json', 'w')); print('  ', name, {k: (v['nv'], v['nt']) for k, v in meta['parts'].items()}, flush=True)
hx = lambda c: [round(float(x), 4) for x in np.asarray(c)]
def tuck_ears(parts, WB):
    p = parts['head']; h = WB['head'][:3, 3]; d = p['pos'] - h; m = P.smooth((np.abs(d[:, 0]) - .040) / .012) * P.smooth(1 - np.abs(d[:, 1] - .062) / .050) * P.smooth(1 - np.abs(d[:, 2] + .012) / .050); p['pos'][:, 0] -= np.sign(d[:, 0]) * m * .016
def camisole(tex, top=-.094, wide=.096, curve=3.0):
    """a plain top under the sundress: the chest gets cloth up to a scoop neckline"""
    sk, cl = tex['skin'], tex['tintA']; dt = cv2.distanceTransform((cl > .9).astype(np.uint8), cv2.DIST_L2, 5); cy, cx = np.unravel_index(dt.argmax(), dt.shape); R = dt.max() / W * .62
    def f(parts, q, WB):
        bp = parts['body']; nj = WB['neck'][:3, 3]; out = []
        for p, ok in ((q, np.ones(len(q['pos']), bool)), (bp, sample(sk, bp['uv']) > .5)):
            v = p['pos']; x, y, z = v[:, 0], v[:, 1] - nj[1], v[:, 2] - nj[2]; line = top + curve * x * x + .010 * P.smooth((np.abs(x) - .05) / .05); keep = ok & (z > .045) & (y > -.26) & (y < line + .05) & (np.abs(x) < .125); t = P.cut(p, keep)
            if not len(t['idx']): continue
            x, y = t['pos'][:, 0], t['pos'][:, 1] - nj[1]; t = P.clip(t, top + curve * x * x + .010 * P.smooth((np.abs(x) - .05) / .05) - y); t = P.clip(t, wide - np.abs(t['pos'][:, 0])); t['pos'] = t['pos'] + t['nrm'] * .0045; x, y = t['pos'][:, 0], t['pos'][:, 1] - nj[1]; t['uv'] = np.stack([cx / W + x / .135 * R, cy / W - (y + .17) / .10 * R * .75], 1); t['morphs'] = {k: np.zeros_like(t['pos']) for k in bp['morphs']}; out.append(t); print('   camisole', len(t['idx']))
        # the body has its own skin under the borrowed chest: sink it so only one shows
        v = bp['pos']; idx = np.where((sample(sk, bp['uv']) > .5) & (v[:, 1] > nj[1] - .16) & (v[:, 1] < nj[1] + .03))[0]; Q = q['pos']; edge = {}
        for t in q['idx']:
            for a, c in ((0, 1), (1, 2), (2, 0)): e = (min(t[a], t[c]), max(t[a], t[c])); edge[e] = edge.get(e, 0) + 1
        rim = np.unique([i for e, n in edge.items() if n == 1 for i in e])
        for i in idx:
            dq = np.linalg.norm(Q - v[i], axis=1).min(); dr = np.linalg.norm(Q[rim] - v[i], axis=1).min()
            if dq < .022 and dr > .004: bp['pos'][i] = v[i] - bp['nrm'][i] * min(.012, dr * .8)
        for t in out: parts['body'] = P.join(parts['body'], t)
    return f
A8, C1, K = 'Female_Adult_08', 'Female_Child_01', 'Male_Child_02'
HP = [(.4, .88), (.2, .76), (.18, .45), (.14, .25), (.57, .07), (.85, .42), (.75, .82), (.84, .2), (.29, .1)]; PT = [(.9, .78), (.8, .93), (.7, .8), (.63, .96)]; BIB = (.5, .60, .9, .5)
t0 = time.time()
if on('em') or on('mel'):
    a, H, v, M = head_masks(C1, hair_child); hm = blur(M['hair'], 5)
FAIR = np.array([.870, .655, .535], np.float32)      # both girls are fair
def long_hair(base, light, k, seed, ends=.5):
    """the straight dark hair that came with one of the library's people, taken to light brown with the sun in it"""
    h8, _, _, M8 = head_masks(A8, hair08); m8 = hair_islands(A8, (0, 1, 2, 3, 4, 5, 17, 18, 19)); h8 = even_light(h8, m8, 44, .6); s8 = gold(dyehair(h8, m8, base, 1.05, .03, part=2), m8, light, k, seed); in8 = cv2.erode(m8, np.ones((25, 25), np.uint8)); s8 = parting(s8, '#c79a7c'); sh = dict(color=background(s8, in8), normal=nrm(A8, 'head'), gloss=m8 * .5, skin=m8 * 0, tintA=np.ones((W, W), np.float32), alpha=feather())
    cards = hair_layer(A8, base, 1.05, .03); yy = np.mgrid[0:W, 0:W][0] / W; tips = np.clip((yy - .28) / .5, 0, 1) * ends; cards['color'] = gold(cards['color'], np.ones((W, W), np.float32), light, k, seed + 1, tips=tips.astype(np.float32)); return sh, cards
def plain_brow(n):
    """no strands of the old hair pressed into the forehead"""
    m = blur(poly([(.5, .06), (.36, .13), (.29, .20), (.255, .27), (.235, .335), (.262, .335), (.305, .275), (.36, .238), (.42, .222), (.5, .218), (.58, .222), (.64, .238), (.695, .275), (.738, .335), (.765, .335), (.745, .27), (.71, .20), (.64, .13)]), 6)[..., None]; return n * (1 - m) + (blur3(n, 14) * .4 + np.array([.5, .5, 1.], np.float32) * .6) * m
def girl_face(hair, iris, brow, seed, nf, amt, cheek):
    fc = poly([(.5, .166), (.435, .172), (.385, .196), (.345, .232), (.312, .272), (.286, .312), (.20, .40), (.10, .47), (0, .50), (0, 1), (1, 1), (1, .50), (.90, .47), (.80, .40), (.714, .312), (.688, .272), (.655, .232), (.615, .196), (.565, .172)]); side_ = blur(poly([(.15, .10), (.497, .10), (.497, .23), (.37, .25), (.30, .33), (.23, .37), (.15, .37)]), 7)[..., None] * (np.arange(W) < W * .5)[None, :, None]; a1 = a * (1 - side_) + a[:, ::-1] * side_; e = tan(a1, soft(M['skin'], 3), FAIR, .85); hl = np.clip(blur((1 - fc) * M['top'], 15) * 1.15 - .08, 0, 1); band = np.clip(soft(M['hair'], 2) * (1 - fc) + hl, 0, 1) * v; e = dyehair(e, band, hair, .9, part=2); e = e * (1 - .15 * band[..., None]); fh = blur(poly([(.5, .150), (.42, .158), (.365, .185), (.325, .222), (.300, .262), (.300, .290), (.345, .262), (.40, .232), (.5, .222), (.60, .232), (.655, .262), (.700, .290), (.700, .262), (.675, .222), (.635, .185), (.58, .158)]), 8) * soft(M['top'], 2); e = over(e, FAIR * np.clip(blur(lum(e), 40) / .66, .86, 1.10)[..., None] * (1 + .007 * noisef(seed + 3, 3))[..., None], np.clip(fh * 1.05, 0, 1)); e = eyes2(e, *iris); e = brows(e, brow); e = cheeks(e, soft(M['skin'], 3), cheek); e = freckles(e, M['skin'], nf, seed, amt=amt); e = freckles(e, M['skin'], nf // 2, seed + 9, cy=.338, sx=.034, sy=.020, amt=amt); return even_neck(e, C1)
if on('em'):
    # the older one: long, light brown, parted in the middle, real waves in it; gray-blue eyes
    CH = [dict(name='hb', at=[0, .02, -.085], len=.30, rad=.06), dict(name='hl', at=[.062, .03, -.01], len=.30, rad=.055), dict(name='hr', at=[-.062, .03, -.01], len=.30, rad=.055)]; HE = '#583f2d'
    C = P.compose(dict(body=K, head=C1, facial=True, hs=1.0, size=1.10, drop=PT, bib=BIB, fix=comb(dict(end=(.255, .30), wave=.0105, turns=3.1, vol=.009, rows=30, cards=40, mask=lambda uv: sample(hm, uv)), 4), hair=CH, hairmask=lambda uv: np.zeros(len(uv)), face=[['eyeL', .012, -.052, .0, .05, [.93, 1, 1]], ['jaw', 0, -.03, .05, .06, [.95, 1.04, 1]]]))
    e = girl_face(HE, ('#6f8796', '#8c8a6c'), '#4b3626', 8, 60, .20, .07); tn = tone(e, M['skin']); hd = finish_head(e, C1, M); hd['normal'] = plain_brow(hd['normal']); sh, hc = sheet_tex(4, '#33231a', '#6d5039', '#b18e63', .55, .62), card_tex(4, '#3a281d', '#775840', '#bd9a6d', .55, .66)
    save_tex('em_body', match_skin(C, C['nbib'], hd, kid('#1c2750', '#1f2a55', tn, '#2a3350', em_extra)), 1024, 1024); save_tex('em_head', hd, 2048, 1024, 84); save_tex('em_shell', sh, 1024, 512, 82, 256); save_tex('em_hair', hc, 1024, 0, 84)
    stage('em', C, dict(body='em_body', head='em_head', shell='em_shell', hair='em_hair'), dict(tone=hx(tn), hair=HE, soft=1, comb=1))
if on('mel'):
    # the younger one: straight, golden brown, just past the shoulders; hazel eyes, strong brows, freckles
    CM = [dict(name='hb', at=[0, .02, -.085], len=.17, rad=.05), dict(name='hl', at=[.062, .03, -.02], len=.17, rad=.045), dict(name='hr', at=[-.062, .03, -.02], len=.17, rad=.045)]; HM = '#583e28'
    C = P.compose(dict(body=K, head=C1, facial=True, hs=1.0, size=.98, drop=PT, bib=BIB, fix=comb(dict(end=(.150, .165), wave=.0018, turns=1.2, vol=.006, rows=17, cards=38, fan=(.060, .104), mask=lambda uv: sample(hm, uv)), 11), hair=CM, hairmask=lambda uv: np.zeros(len(uv)), face=[['jaw', 0, -.02, .05, .075, [1.05, 1.0, 1.0]]]))
    m = girl_face(HM, ('#6d6a46', '#94703a'), '#3b2818', 3, 230, .50, .04); tm = tone(m, M['skin']); mh = finish_head(m, C1, M); mh['normal'] = plain_brow(mh['normal']); sh, hc = sheet_tex(11, '#352415', '#735235', '#b08a57', .55, .45), card_tex(11, '#3c2918', '#7d5a3b', '#bb9560', .55, .5)
    save_tex('mel_body', match_skin(C, C['nbib'], mh, kid(floral(5, .52), '#12707a', tm, '#e0608c')), 1024, 1024); save_tex('mel_head', mh, 2048, 1024, 84); save_tex('mel_shell', sh, 1024, 512, 82, 256); save_tex('mel_hair', hc, 1024, 0, 84); stage('mel', C, dict(body='mel_body', head='mel_head', shell='mel_shell', hair='mel_hair'), dict(tone=hx(tm), hair=HM, soft=1, comb=1))
CHY = [dict(name='hb', at=[0, .0, -.09], len=.24, rad=.07), dict(name='hl', at=[.07, .02, -.02], len=.22, rad=.05), dict(name='hr', at=[-.07, .02, -.02], len=.22, rad=.05)]
if on('yen'):
    # the girls' mom: long, straight, nearly black hair parted in the middle, hazel-green eyes, a white knit sweater and jeans
    HY = '#1d1512'; my = hair_islands(A8, (0, 1, 2, 3, 4, 5, 17, 18, 19)); SY = np.array([.862, .672, .552], np.float32)
    def post(a, M): lk = blur(poly([(.632, .165), (.70, .15), (.76, .30), (.745, .46), (.70, .44), (.665, .40), (.655, .30), (.640, .24)]), 7)[..., None]; a = a * (1 - lk) + a[:, ::-1] * lk; a = eyes2(a, '#71764f', '#9c8544'); return brows(a, '#2a1d15', .45)
    h = head_std(A8, lambda a, H: my, HY, SY, None, .95, .02, part=2, post=post, neck=True); tb = knit14('#f3f0e8', '#41618f', '#6b4c38', h['tone'])
    CY = [dict(name='hb', at=[0, .0, -.09], len=.34, rad=.07), dict(name='hl', at=[.07, .02, -.01], len=.34, rad=.06), dict(name='hr', at=[-.07, .02, -.01], len=.34, rad=.06)]; HA = P.avatar(A8, True)['parts']['head']; ILA = P.islands(HA); DROP = [tuple(HA['uv'][np.where(ILA == i)[0][0]]) for i in (0, 1, 2, 3, 4, 5, 17, 18, 19)]
    C = P.compose(dict(body='Female_Adult_14', head=A8, facial=True, size=.97, drop=DROP, fix=comb(dict(end=(.275, .31), wave=.003, turns=1.4, vol=.005, hug=.001, rows=26, cards=40, skull=A8, ears=0, fan=(.062, .118), clear=.010, tilt=.4), 21), hair=CY, hairmask=lambda uv: np.zeros(len(uv))))
    save_tex('yen_shell', sheet_tex(21, '#0c0807', '#1f1511', '#43302a', .30, .3, '#a87f68'), 1024, 512, 82, 256)
    save_tex('yen_body', match_skin(C, C['nbib'], h, tb) if 'nbib' in C else tb, 1024, 1024); save_tex('yen_head', h, 2048, 1024, 84); save_tex('yen_hair', card_tex(21, '#0e0908', '#241913', '#4a372a', .30, .3), 1024, 0, 84); stage('yen', C, dict(body='yen_body', head='yen_head', shell='yen_shell', hair='yen_hair'), dict(tone=hx(h['tone']), hair=HY, soft=1, comb=1))
if on('gma'):
    A = 'Female_Adult_09'; f = {}; keep = np.clip(poly([(.36, .19), (.42, .15), (.5, .14), (.58, .15), (.64, .19), (.67, .30), (.70, .28), (.79, .30), (.80, .42), (1, .5), (1, .62), (0, .62), (0, .5), (.20, .42), (.21, .30), (.30, .28), (.33, .30)]), 0, 1)
    def post(a, M): a = tan(a, soft(M['skin'], 3), mean_in(a, M['skin']) * np.array([1.04, 1.02, 1.03]), 1); a, f['n'] = wrinkles(a, nrm(A, 'head'), M, .85); return a
    h = head_std(A, lambda a, H: np.maximum(1 - keep, (lum(blur3(a, 3)) < .25) * (1 - box(.355, .2, .645, .56))), '#a9a9ae', None, '#5b7fa6', .6, .06, part=2, post=post); h['normal'] = f['n']
    GH = P.avatar(A, True)['parts']['head']; GI = P.islands(GH); save_tex('gma_body', cardigan('#a9cbe8', '#dcdde0', '#a59570', h['tone'], '#dedbd3'), 1024, 1024); save_tex('gma_head', h, 2048, 1024, 84); save_tex('gma_shell', sheet_tex(31, '#77777d', '#a9a9ae', '#e2e2e6', .55, .4, rag=.3), 1024, 512, 82, 256); save_tex('gma_hair', card_tex(31, '#7d7d83', '#b0b0b5', '#e8e8ec', .55, .4, rag=.35), 1024, 0, 84)
    stage('gma', P.compose(dict(body=A, facial=True, size=.93, drop=[tuple(GH['uv'][np.where(GI == i)[0][0]]) for i in (0, 1)], fix=comb(dict(a0=36, a1=130, az=(98, 186), el=(-6, -30), bulge=(6, 0), end=(.012, .040), split=0, vol=.015, hug=.003, wave=.005, mask=lambda uv: sample(blur(1 - keep, 6), uv), own=.05, turns=1.3, rows=9, cols=40, cards=52, w0=.028, fly=.006, len=(.95, 1.02), line=False, ears=0, clear=.006), 31))), dict(body='gma_body', head='gma_head', shell='gma_shell', hair='gma_hair'), dict(tone=hx(h['tone']), hair='#a9a9ae', soft=1, comb=1))
if on('nutty'):
    A = 'Male_Adult_17'; a, H, v, M = head_masks(A, hdark()); cap = np.clip(box(0, 0, .31, .235) + box(.67, 0, 1, .235) + box(.18, .62, 1, 1) * (1 - box(0, .6, .26, .83)), 0, 1) * v; a = dye(a, soft(cap), '#b81c2f', .8, lift=.10); h = finish_head(a, A, M); h['tone'] = tone(a, M['skin'])
    save_tex('nutty_body', hoodie('#c42236', '#e9e6dc', '#6d1420', ('NUTTY', 'DIP')), 1024, 1024); save_tex('nutty_head', h, 1024, 1024); stage('nutty', P.compose(dict(body=A, facial=True, size=.98)), dict(body='nutty_body', head='nutty_head'), dict(tone=hx(h['tone'])))
# the guards: two uniforms, three heads each; the uniform's skin is tinted to whoever wears it
if on('guards'):
    TM, TF = [.80, .56, .43], [.80, .57, .44]; BM, BF = tank_m('#b91a29', '#c81f2e', '#bd1b2a', TM), tank_f('#c01c2b', '#1f2638', TF); save_tex('gm_body', BM, 1024, 1024); save_tex('gf_body', BF, 1024, 1024)
    for n, bd, A in (('gm1', 'Sports_Male_04', 'Sports_Male_04'), ('gm2', 'Sports_Male_04', 'Male_Adult_16'), ('gm3', 'Sports_Male_04', 'Male_Adult_12'), ('gf1', 'Sports_Female_02', 'Sports_Female_02'), ('gf2', 'Sports_Female_02', 'Female_Adult_17'), ('gf3', 'Sports_Female_02', 'Female_Party_02')):
        g = 'gm' in n; h = head_std(A, hdark(.2), neck=A != bd); save_tex(n + '_head', h, 1024, 512, 84, 256); C = P.compose(dict(body=bd, head=A, size=1.0 if g else .97, **({} if g else dict(cami=camisole(BF, -.088, .098, 2.6))))); tex = dict(body=n[:2] + '_body', head=n + '_head')
        if 'hair' in C['parts']: save_tex(n + '_hair', hair_layer(A, None), 512, 0, 84); tex['hair'] = n + '_hair'
        s = seam(C, C['nbib'], h, BM if g else BF) if C['nbib'] else None; stage(n, C, tex, dict(tone=hx(s[0] if s else h['tone']), body=hx(s[1]) if s else (TM if g else TF)))
if on('leva'):
    b, Mc = coveralls('#1d4bbb', '#dfe4ec', '#20273a', '#cfd4dc'); save_tex('leva_body', b, 1024, 1024); C = P.compose(dict(body='Gardener_Male_01', size=.98)); C['parts'] = dict(body=C['parts']['body']); stage('leva', C, dict(body='leva_body'), dict(tone=[.8, .8, .8]))
# the people who come to swim
ONLY = [q for q in os.environ.get('ONLYP', '').split(',') if q]
if on('crowd'):
    def person(n, av, body=None, head=None, size=1.0, btex=None, htex=None, hs=1.0, **kw):
        if ONLY and n not in ONLY: return
        A = head or av; h = htex or head_std(A, hdark(.2)); save_tex(n + '_head', h, 512, 512, 84, 256); save_tex(n + '_body', btex or pack(rgb(tga(av, 'body_color')), av, 'body', np.zeros((W, W), np.float32), np.zeros((W, W), np.float32), np.zeros((W, W), np.float32)), 1024, 512, 82, 256); C = P.compose(dict(body=av, head=A, size=size, hs=hs, **kw)); tex = dict(body=n + '_body', head=n + '_head')
        if 'hair' in C['parts']: save_tex(n + '_hair', hair_layer(A, None), 512, 0, 82); tex['hair'] = n + '_hair'
        stage(n, C, tex, dict(tone=hx(h['tone'])))
    def skinmask(av):
        a = rgb(tga(av, 'body_color')); H = hsv(a); v = uvmask(av, 'body'); return a, v, clean(skinhue(H, a) * v, 7, 15)
    a, v, sk = skinmask('Male_Adult_01'); person('p1', 'Male_Adult_01', btex=pack(a, 'Male_Adult_01', 'body', sk, v * 0, v * 0))
    def swimmer(n, av, A, sh, tr, top=None, dark=.2):      # paint once to measure the seam, once more with this head's own skin
        h = head_std(A, hdark(dark), neck=A != av); tone_ = h['tone']
        if A != av: C = P.compose(dict(body=av, head=A)); s = seam(C, C['nbib'], h, swimset(av, sh, tr, h['tone'], None)); tone_ = np.clip(h['tone'] * s[0] / np.maximum(s[1], .02), 0, 1) if s else tone_
        person(n, av, head=A, btex=swimset(av, sh, tr, tone_, top), htex=h)
    swimmer('p2', 'Sports_Male_01', 'Sports_Male_01', '#1f5fa8', '#f0efe8'); swimmer('p3', 'Sports_Male_01', 'Male_Adult_12', '#d07a26', '#f7ead0', dark=.12)
    swimmer('p4', 'Sports_Female_01', 'Sports_Female_01', '#1b2647', '#e8eef5', '#2a86a0', .12); swimmer('p5', 'Sports_Female_01', 'Female_Party_02', '#23233a', '#f3e3c8', '#b03a5c', .12)
    a, v, sk = skinmask('Female_Adult_17'); person('p6', 'Female_Adult_17', btex=pack(a, 'Female_Adult_17', 'body', sk, v * 0, v * 0))
    a, v, sk = skinmask('Female_Adult_06'); person('p7', 'Female_Adult_06', btex=pack(a, 'Female_Adult_06', 'body', sk, v * 0, v * 0))
    a, v, sk = skinmask('Male_Adult_16'); person('p8', 'Male_Adult_16', btex=pack(a, 'Male_Adult_16', 'body', sk, v * 0, v * 0))
    a, v, sk = skinmask('Male_Adult_14'); person('p9', 'Male_Adult_14', btex=pack(a, 'Male_Adult_14', 'body', sk, v * 0, v * 0))
    a, H, v, M = head_masks('Male_Child_01', hdark(.2)); a = even_neck(a, 'Male_Child_01'); hb = finish_head(a, 'Male_Child_01', M); hb['tone'] = tone(a, M['skin']); person('k1', K, head='Male_Child_01', btex=kid('#2f7fc4', '#d9b45a', hb['tone'], '#3a3f4a'), htex=hb, bib=BIB, size=.95)
    a, H, v, M = head_masks(K, hdark(.05)); hb = finish_head(a, K, M); hb['tone'] = tone(a, M['skin']); q = kid(None, None, None, None, printed=True); person('k2', K, btex=q, htex=hb, size=1.0)
    a, v, sk = skinmask('Female_Child_02'); person('k3', 'Female_Child_02', btex=pack(a, 'Female_Child_02', 'body', sk, v * 0, v * 0), size=1.0)
if on('dogs'):
    for n, fn, z in (('ari', paint_ari, 1.0), ('luke', paint_luke, .82)):
        q, tex = fn(); p = q['part']; top = np.argsort(-p['w'], 1)[:, :4]; tw = np.take_along_axis(p['w'], top, 1); tw /= tw.sum(1, keepdims=True); b = np.floor(tw * 255 + .5).astype(int); b[:, 0] += 255 - b.sum(1); p['si'] = top.astype(np.uint8); p['sw'] = b.astype(np.uint8); p['pos'] = p['pos'] * z; save_tex(n + '_body', tex, 1024, 512)
        stage(n, dict(bones=q['names'], parent=q['parent'], joints={m: (q['W'][i][:3, 3] * z, mat2quat(ortho(q['W'][i]))) for i, m in enumerate(q['names'])}, parts=dict(body=p)), dict(body=n + '_body'), dict(dog=1))
print('done', round(time.time() - t0, 1))
