"""Turn library avatars into the park's cast: take a body and a head, fit the head onto the body's skeleton, set the size, soften the face, hang the hair on its own bones."""
import os, sys, json, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from glb import GLB, ortho, mat2quat, quat2mat
CONV = '/home/claude/work/conv/'; RB = '/home/claude/microsoft/microsoft-rocketbox/Assets/'; F2G = '/home/claude/work/node_modules/fbx2gltf/bin/Linux/FBX2glTF'
SIDE = lambda s: ['clav' + s, 'arm' + s, 'fore' + s, 'hand' + s] + ['f%d%d%s' % (f, k, s) for f in range(5) for k in range(3)] + ['thigh' + s, 'calf' + s, 'foot' + s, 'toe' + s]
BONES = ['pelvis', 'spine', 'spine1', 'spine2', 'neck', 'head', 'eyeL', 'eyeR', 'lidL', 'lidR', 'lowL', 'lowR', 'jaw'] + SIDE('L') + SIDE('R')
def src(n):
    f = {'pelvis': 'Pelvis', 'spine': 'Spine', 'spine1': 'Spine1', 'spine2': 'Spine2', 'neck': 'Neck', 'head': 'Head', 'eyeL': 'LEye', 'eyeR': 'REye', 'lidL': 'LEyeBlinkTop', 'lidR': 'REyeBlinkTop', 'lowL': 'LEyeBlinkBottom', 'lowR': 'REyeBlinkBottom', 'jaw': 'MJaw'}
    if n in f: return 'Bip01 ' + f[n]
    s = n[-1]; b = n[:-1]; m = {'clav': 'Clavicle', 'arm': 'UpperArm', 'fore': 'Forearm', 'hand': 'Hand', 'thigh': 'Thigh', 'calf': 'Calf', 'foot': 'Foot', 'toe': 'Toe0'}
    if b in m: return 'Bip01 %s %s' % (s, m[b])
    return 'Bip01 %s Finger%s%s' % (s, b[1], '' if b[2] == '0' else b[2])
SRC = {src(b): b for b in BONES}
PARENT = {}
MORPHS = {'blinkL': [('AK_09', 1)], 'blinkR': [('AK_10', 1)], 'squint': [('AK_19', 1), ('AK_20', 1)], 'wide': [('AK_21', 1), ('AK_22', 1)], 'browUp': [('AK_03', .6), ('AK_04', 1), ('AK_05', 1)], 'browDown': [('AK_01', 1), ('AK_02', 1)], 'browIn': [('AK_03', 1)],
          'smile': [('AK_44', 1), ('AK_45', 1), ('AK_07', .35), ('AK_08', .35)], 'grin': [('AK_44', .50), ('AK_45', .50), ('AK_28', .35), ('AK_29', .35), ('AK_48', .50), ('AK_49', .50), ('AK_34', .30), ('AK_35', .30), ('AK_46', .25), ('AK_47', .25), ('AK_07', .55), ('AK_08', .55)], 'lift': [('AK_48', 1), ('AK_49', 1)], 'open': [('AK_25', 1)], 'purse': [('AK_38', 1)], 'wideM': [('AK_46', 1), ('AK_47', 1)], 'vO': [('AA_VI_13', 1)], 'vE': [('AA_VI_11', 1)], 'vF': [('AA_VI_02', 1)], 'vM': [('AA_VI_01', 1)]}
_cache = {}
def avatar(name, facial=False):
    key = (name, facial)
    if key in _cache: return _cache[key]
    p = CONV + name + ('_facial' if facial else '') + '.glb'
    if not os.path.exists(p):
        import glob, subprocess
        f = glob.glob(RB + 'Avatars/*/' + name + '/Export/' + name + ('_facial' if facial else '') + '.fbx')[0]; subprocess.run([F2G, '--binary', '--input', f, '--output', p[:-4]], capture_output=True)
    g = GLB(p); g.name = [n.replace('Bip02', 'Bip01') for n in g.name]; W = {}; skin = g.j['skins'][0]; jn = [g.name[i] for i in skin['joints']]; ibm = g.acc(skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
    for i, n in enumerate(g.name):
        if n in SRC: W[SRC[n]] = g.w(i)
        if n in SRC and SRC[n] not in PARENT:
            q = g.parent[i]
            while q >= 0 and g.name[q] not in SRC: q = g.parent[q]
            PARENT[SRC[n]] = SRC[g.name[q]] if q >= 0 else None
    # every joint of the file, folded into one of ours
    fold = []
    for i in skin['joints']:
        n = g.name[i]; q = i
        if n in ('Bip01 MTongue', 'Bip01 LMouthBottom', 'Bip01 RMouthBottom', 'Bip01 MBottomLip'): fold.append(BONES.index('jaw')); continue
        while q >= 0 and g.name[q] not in SRC: q = g.parent[q]
        fold.append(BONES.index(SRC[g.name[q]]) if q >= 0 else 0)
    WJ = np.stack([g.w(i) @ ibm[k] for k, i in enumerate(skin['joints'])]); parts = {}
    for m in g.j['meshes']:
        for pr in m['primitives']:
            mat = g.j['materials'][pr['material']]['name']; k = 'head' if 'head' in mat else 'hair' if 'opacity' in mat else 'body'; a = pr['attributes']
            pos = g.acc(a['POSITION']).astype(float); nrm = g.acc(a['NORMAL']).astype(float); jj = g.acc(a['JOINTS_0']).astype(int); ww = g.acc(a['WEIGHTS_0']).astype(float); ww /= np.maximum(ww.sum(1, keepdims=True), 1e-9)
            T = np.einsum('vk,vkij->vij', ww, WJ[jj]); P = np.einsum('vij,vj->vi', T[:, :3, :3], pos) + T[:, :3, 3]; N = np.einsum('vij,vj->vi', T[:, :3, :3], nrm); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
            D = np.zeros((len(P), len(BONES)))
            for c in range(jj.shape[1]): np.add.at(D, (np.arange(len(P)), np.array(fold)[jj[:, c]]), ww[:, c])
            q = dict(pos=P, nrm=N, uv=g.acc(a['TEXCOORD_0']).astype(float).copy(), w=D, idx=g.acc(pr['indices']).reshape(-1, 3).astype(int), morphs={})
            if facial and k in ('head', 'hair') and pr.get('targets'):
                tn = [g.j['accessors'][t['POSITION']].get('name', '').split('.')[-1] for t in pr['targets']]
                for mk, lst in MORPHS.items():
                    d = np.zeros_like(P)
                    for pre, wt in lst:
                        i = [x for x, nme in enumerate(tn) if nme.startswith(pre)]
                        if i: d += wt * np.einsum('vij,vj->vi', T[:, :3, :3], g.acc(pr['targets'][i[0]]['POSITION']).astype(float))
                    q['morphs'][mk] = d
                if k == 'head': even_faces(q)
            parts[k] = q
    _cache[key] = dict(W=W, parts=parts, name=name); return _cache[key]
def even_faces(q):
    """the library's smiles are a little lopsided: give both sides of the face the same one"""
    il = islands(q); m = np.where(il == np.bincount(il).argmax())[0]; p = q['pos'][m] - [np.median(q['pos'][m][:, 0]) * 0, 0, 0]; u = q['uv'][m] % 1.0001; a = np.concatenate([p * [1, 1, 1], u * .35], 1); b = np.concatenate([p * [-1, 1, 1], np.stack([1 - u[:, 0], u[:, 1]], 1) * .35], 1); j = np.array([np.argmin(((a - x) ** 2).sum(1)) for x in b]); far = np.sqrt(((a[j] - b) ** 2).sum(1)); w = smooth(1 - (far - .003) / .006)[:, None]
    for k in ('smile', 'grin', 'lift', 'open', 'purse', 'wideM', 'squint', 'wide', 'browUp', 'browDown', 'browIn', 'vO', 'vE', 'vF', 'vM'):
        d = q['morphs'].get(k)
        if d is not None: d[m] = d[m] * (1 - w * .5) + d[m][j] * [-1, 1, 1] * w * .5
def rebind(part, WA, WB, S):
    """move a part from one skeleton's rest pose to another's; S[b] is an extra scale about bone b"""
    M = np.zeros((len(BONES), 4, 4))
    for i, b in enumerate(BONES):
        A = WA.get(b); Bm = WB.get(b)
        if A is None or Bm is None: M[i] = np.eye(4); continue
        a = np.eye(4); a[:3, :3] = ortho(A); a[:3, 3] = A[:3, 3]; c = np.eye(4); c[:3, :3] = ortho(Bm) * S.get(b, 1.0); c[:3, 3] = Bm[:3, 3]; M[i] = c @ np.linalg.inv(a)
    T = np.einsum('vb,bij->vij', part['w'], M); o = dict(part); o['pos'] = np.einsum('vij,vj->vi', T[:, :3, :3], part['pos']) + T[:, :3, 3]
    n = np.einsum('vij,vj->vi', T[:, :3, :3], part['nrm']); o['nrm'] = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); o['morphs'] = {k: np.einsum('vij,vj->vi', T[:, :3, :3], d) for k, d in part['morphs'].items()}; return o
def smooth(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def compose(cfg):
    """cfg: body, head (avatar names), size (whole person), hs (head scale), ns (neck thickness), face (list of [bone, dx,dy,dz, radius, scale]), hair (chains), facial"""
    B = avatar(cfg['body']); Hn = cfg.get('head') or cfg['body']; A = avatar(Hn, cfg.get('facial', False)); WB = {k: v.copy() for k, v in B['W'].items()}; WA = A['W']; hs = cfg.get('hs', 1.0)
    if Hn != cfg['body']:
        # keep the body down to the base of the neck; everything above it hangs the way it did on its own body
        nk = np.eye(4); nk[:3, :3] = ortho(WB['neck']); nk[:3, 3] = WB['neck'][:3, 3]; a = np.eye(4); a[:3, :3] = ortho(WA['neck']); a[:3, 3] = WA['neck'][:3, 3]
        # stand the head the way it stood: use A's own neck and head orientation, moved to B's neck
        for b in ('head', 'eyeL', 'eyeR', 'lidL', 'lidR', 'lowL', 'lowR', 'jaw'):
            if b not in WA: continue
            m = np.eye(4); m[:3, :3] = ortho(WA[b]); m[:3, 3] = nk[:3, 3] + (WA[b][:3, 3] - a[:3, 3]) * hs + np.array(cfg.get('hoff', [0, 0, 0])); WB[b] = m
        nn = np.eye(4); nn[:3, :3] = ortho(WA['neck']); nn[:3, 3] = nk[:3, 3]; WB['neck'] = nn
    S = {b: hs for b in ('head', 'eyeL', 'eyeR', 'lidL', 'lidR', 'lowL', 'lowR', 'jaw')}; S['neck'] = cfg.get('ns', hs)
    parts = {'body': dict(B['parts']['body'])}
    for k in ('head', 'hair'):
        if k in A['parts']: parts[k] = rebind(A['parts'][k], WA, WB, S if Hn != cfg['body'] or hs != 1 else {}) if Hn != cfg['body'] else dict(A['parts'][k])
    if cfg.get('drop') is not None:      # leave out pieces of the head (a ponytail that a new hairstyle replaces)
        parts['head'] = cut(parts['head'], ~island_at(parts['head'], cfg['drop']))
    if Hn != cfg['body'] and not cfg.get('collar'): join_neck(parts, B, WB, cfg)      # collar: the shirt covers the place where they meet
    if cfg.get('wig'):
        w = cfg['wig']; Q = avatar(w['av'], cfg.get('facial', False)); QW = Q['W']; hd = WB['head'][:3, 3]; qh = QW['head'][:3, 3]; sc = w.get('hs', 1.0); off = np.array(w.get('off', [0, 0, 0]))
        def fit(p):
            o = dict(p); o['pos'] = (p['pos'] - qh) * np.array(w.get('sc3', [1, 1, 1])) * sc + hd + off; o['morphs'] = {k: np.zeros_like(d) for k, d in p['morphs'].items()}; return o
        sh = Q['parts']['head']; sh = cut(sh, np.isin(islands(sh), w['sym']) if 'sym' in w else island_at(sh, w['shell'])); hc = Q['parts']['hair']; eyes_ = [QW['eyeL'][:3, 3], QW['eyeR'][:3, 3]]
        if w.get('nolash', True): hc = cut(hc, np.min([np.linalg.norm(hc['pos'] - e, axis=1) for e in eyes_], 0) > .032)
        if 'sym' in w:       # a center part: one side of the hair, and the same side in a mirror
            il = islands(hc); cx = np.array([hc['pos'][il == i][:, 0].mean() for i in range(il.max() + 1)]); mn = np.array([hc['pos'][il == i][:, 0].min() for i in range(il.max() + 1)]); hc = cut(hc, (cx[il] > .022) & (mn[il] > -.030))
            def twin(p):
                m = {k: (v.copy() if isinstance(v, np.ndarray) else v) for k, v in p.items()}; m['pos'][:, 0] *= -1; m['nrm'][:, 0] *= -1; m['idx'] = m['idx'][:, ::-1]; sw = {i: BONES.index(b[:-1] + ('R' if b[-1] == 'L' else 'L')) for i, b in enumerate(BONES) if b[-1] in 'LR' and b[:-1] + ('R' if b[-1] == 'L' else 'L') in BONES}; ww = m['w'].copy()
                for i, j in sw.items(): m['w'][:, j] = ww[:, i]
                m['morphs'] = {k: d * [-1, 1, 1] for k, d in p['morphs'].items()}; return join(p, m)
            sh, hc = twin(sh), twin(hc)
        parts['shell'] = fit(sh); parts['hair'] = fit(hc)
        if 'mask' in w:      # tuck this head's own hair in under the new hair
            p = parts['head']; m = w['mask'](p['uv'])[:, None]; c = hd + np.array([0, .085, -.01]); d = p['pos'] - c; p['pos'] = c + d * (1 - w.get('tuck', .05) * m)
    # softer, younger, rounder: swell or shrink the face around a point, eyes and lids together
    for bone, dx, dy, dz, rad, sc in cfg.get('face', []):
        for sd in ((1, -1) if dx or bone in ('eyeL',) else (1,)):
            c = WB[bone if bone != 'eyeL' or sd > 0 else 'eyeR'][:3, 3] + np.array([dx * sd, dy, dz])
            for k in ('head', 'hair', 'shell'):
                if k not in parts: continue
                p = parts[k]; d = p['pos'] - c; r = np.linalg.norm(d, axis=1); f = smooth(1 - r / rad)[:, None]; s = np.array(sc) if isinstance(sc, (list, tuple)) else np.array([sc] * 3); p['pos'] = p['pos'] + d * (s - 1) * f
    if cfg.get('fix'): cfg['fix'](parts, WB)
    if cfg.get('cami') and 'bib' not in parts:
        hp = parts['head']; il = islands(hp); q = cut(hp, (il == np.bincount(il).argmax()) & (hp['pos'][:, 1] < WB['neck'][:3, 3][1] + .02)); cfg['cami'](parts, q, WB)
    if 'bib' in parts:
        q = parts.pop('bib')
        if cfg.get('cami'): cfg['cami'](parts, q, WB)
        cfg['nbib'] = len(q['pos']); parts['head'] = join(parts['head'], q)
    # size
    z = cfg.get('size', 1.0); order = [b for b in BONES if b in WB]
    for p in parts.values(): p['pos'] = p['pos'] * z; p['morphs'] = {k: d * z for k, d in p['morphs'].items()}
    joints = {}
    for b in order: R = ortho(WB[b]); joints[b] = (WB[b][:3, 3] * z, mat2quat(R))
    par = {b: PARENT[b] for b in order}; bones = list(order)
    # hair that swings: chains of two bones hung from the nape and the sides; every hair vertex below the ears hands itself over to the nearest chain
    for ch in cfg.get('hair', []):
        h = joints['head'][0]; p0 = h + np.array(ch['at']) * z; L = ch['len'] * z; nm = ch['name']
        for i in range(2): joints[nm + str(i)] = (p0 + np.array([0, -L * 0.5 * i, 0]), np.array([0, 0, 0, 1.0])); par[nm + str(i)] = 'head' if i == 0 else nm + '0'; bones.append(nm + str(i))
    nb = len(bones)
    for k, p in parts.items():
        w = np.zeros((len(p['pos']), nb)); w[:, [bones.index(b) for b in order]] = p['w'][:, [BONES.index(b) for b in order]]
        if cfg.get('hair') and k in ('head', 'hair', 'shell'):
            is_hair = np.ones(len(w)) if k in ('hair', 'shell') else cfg['hairmask'](p['uv']); ps = p['pos']; tot = np.zeros(len(w)); acc = []
            for ch in cfg['hair']:
                a = joints[ch['name'] + '0'][0]; L = ch['len'] * z; t = (a[1] - ps[:, 1]) / L; d = np.hypot(ps[:, 0] - a[0], (ps[:, 2] - a[2])); g = np.exp(-(d / (ch.get('rad', 0.06) * z)) ** 2) + 1e-6; acc.append((g, t)); tot += g
            sw = np.zeros((len(w), nb)); keep = np.ones(len(w))
            for ch, (g, t) in zip(cfg['hair'], acc):
                e = smooth(t * 1.15) * ch.get('k', 1.0); e2 = smooth((t - 0.35) / 0.65); share = g / tot; sw[:, bones.index(ch['name'] + '0')] += share * e * (1 - e2); sw[:, bones.index(ch['name'] + '1')] += share * e * e2; keep -= share * e
            m = is_hair[:, None]; w = w * (1 - m) + (w * np.clip(keep, 0, 1)[:, None] + sw) * m
        # the four strongest, as bytes
        top = np.argsort(-w, 1)[:, :4]; tw = np.take_along_axis(w, top, 1); tw /= np.maximum(tw.sum(1, keepdims=True), 1e-9); q = np.floor(tw * 255 + 0.5).astype(int); q[:, 0] += 255 - q.sum(1); p['si'] = top.astype(np.uint8); p['sw'] = np.clip(q, 0, 255).astype(np.uint8)
    return dict(nbib=cfg.get('nbib', 0), bones=bones, parent=[(-1 if par[b] is None else bones.index(par[b])) for b in bones], joints=joints, parts=parts)
def islands(p):
    """which connected patch of the texture each vertex belongs to"""
    n = len(p['uv']); par = np.arange(n)
    def f(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    for a, b, c in p['idx']: ra, rb, rc = f(a), f(b), f(c); par[ra] = rb; par[f(rb)] = f(rc)
    r = np.array([f(i) for i in range(n)]); u, inv = np.unique(r, return_inverse=True); return inv
def island_at(p, pts):
    """vertices of the patches nearest these texture points"""
    isl = islands(p); keep = set()
    for u, v in pts: keep.add(isl[np.argmin((p['uv'][:, 0] - u) ** 2 + (p['uv'][:, 1] - v) ** 2)])
    return np.isin(isl, list(keep))
def cut(p, keep):
    """keep only the triangles whose corners are all in keep"""
    t = keep[p['idx']].all(1); used = np.unique(p['idx'][t]); m = -np.ones(len(keep), int); m[used] = np.arange(len(used)); o = {k: (v[used] if isinstance(v, np.ndarray) and len(v) == len(keep) and k != 'idx' else v) for k, v in p.items()}; o['idx'] = m[p['idx'][t]]; o['morphs'] = {k: d[used] for k, d in p['morphs'].items()}; return o
def clip(p, f):
    """keep the part of a mesh where f >= 0, cutting the triangles that straddle the line so the edge comes out clean"""
    at = {k: v for k, v in p.items() if isinstance(v, np.ndarray) and k != 'idx' and len(v) == len(f)}; mo = p['morphs']; n = len(f); add = []; seen = {}; T = []
    def mid(a, b):
        k = (min(a, b), max(a, b))
        if k not in seen: a, b = k; seen[k] = n + len(add); add.append((a, b, f[a] / (f[a] - f[b])))
        return seen[k]
    for t in p['idx']:
        s = [f[v] >= 0 for v in t]; c = sum(s)
        if c == 3: T.append(list(t))
        elif c == 1: i = s.index(True); a, b, d = t[i], t[(i + 1) % 3], t[(i + 2) % 3]; T.append([a, mid(a, b), mid(a, d)])
        elif c == 2: i = s.index(False); a, b, d = t[i], t[(i + 1) % 3], t[(i + 2) % 3]; x, y = mid(a, b), mid(a, d); T += [[x, b, d], [x, d, y]]
    ia = np.array([q[0] for q in add], int); ib = np.array([q[1] for q in add], int); w = np.array([q[2] for q in add])[:, None] if add else np.zeros((0, 1)); ext = lambda v: np.vstack([v, v[ia] * (1 - w) + v[ib] * w]) if len(add) else v
    o = {k: ext(v) for k, v in at.items()}; T = np.array(T, int).reshape(-1, 3); used = np.unique(T); m = -np.ones(n + len(add), int); m[used] = np.arange(len(used)); o = {k: v[used] for k, v in o.items()}; o['idx'] = m[T]; o['morphs'] = {k: ext(d)[used] for k, d in mo.items()}; o['nrm'] = o['nrm'] / np.maximum(np.linalg.norm(o['nrm'], axis=1, keepdims=True), 1e-9); return o
def join(a, b):
    n0 = len(a['pos']); return dict(pos=np.vstack([a['pos'], b['pos']]), nrm=np.vstack([a['nrm'], b['nrm']]), uv=np.vstack([a['uv'], b['uv']]), w=np.vstack([a['w'], b['w']]), idx=np.vstack([a['idx'], b['idx'] + n0]), morphs={k: np.vstack([d, b['morphs'].get(k, np.zeros_like(b['pos']))]) for k, d in a['morphs'].items()})
def near(P, Q, V, s):
    """values V at points Q, spread smoothly to points P"""
    out = np.zeros((len(P), V.shape[1])); 
    for i in range(0, len(P), 400): d = ((P[i:i + 400, None] - Q[None]) ** 2).sum(-1); w = np.exp(-(d - d.min(1, keepdims=True)) / s ** 2); out[i:i + 400] = w @ V / w.sum(1, keepdims=True)
    return out
def girth(mesh, P, zc):
    """how far out the surface of mesh is from the neck's axis, at each point's height and angle (nan where there is none)"""
    A, B_, C = (mesh['pos'][mesh['idx'][:, i]] for i in range(3)); e1, e2 = B_ - A, C - A; out = np.full(len(P), np.nan)
    for i, p in enumerate(P):
        d = np.array([p[0], 0, p[2] - zc]); L = np.linalg.norm(d); d /= max(L, 1e-9); o = np.array([0, p[1], zc]); h = np.cross(d, e2); a = (e1 * h).sum(1); ok = np.abs(a) > 1e-12; f = 1 / np.where(ok, a, 1); q = o - A; u = f * (q * h).sum(1); r = np.cross(q, e1); v = f * (d * r).sum(1); t = f * (e2 * r).sum(1); m = ok & (u >= -1e-4) & (v >= -1e-4) & (u + v <= 1.0002) & (t > .005)
        if m.any(): out[i] = t[m][np.argmin(np.abs(t[m] - L))]
    return out
def join_neck(parts, B, WB, cfg):
    """a borrowed head on a body: the body keeps its own chest and the root of its neck, the head brings the rest, and they meet in a clean ring at the collarbones with the same girth, the same shading and the same skin"""
    hp = parts['head']; o = B['parts']['head']; nj = WB['neck'][:3, 3]; il = islands(o); main = np.bincount(il).argmax(); o = cut(o, il == main); k = np.linalg.norm(WB['head'][:3, 3] - nj) / .070 if False else (1.0 if nj[1] > 1.35 else .82)
    zb = nj[2] - .02; flat = lambda p: nj[1] + cfg.get('ringy', .012) * k - .40 * (p[:, 2] - zb); zc = np.median(o['pos'][(np.abs(o['pos'][:, 1] - flat(o['pos'])) < .012)][:, 2]); rr = np.hypot(o['pos'][:, 0], o['pos'][:, 2] - zc)[np.abs(o['pos'][:, 1] - flat(o['pos'])) < .010]; rn = np.percentile(rr, 35); ring = lambda p: flat(p) + np.minimum(.020 * k, 1.3 * np.maximum(0, np.hypot(p[:, 0], p[:, 2] - zc) - rn * 1.12));      # the cut climbs away from the neck, so the shoulders always belong to the body
    hi = islands(hp); hm = np.bincount(hi).argmax(); sk = hi == hm; sk = sk & (cfg['hairmask'](hp['uv']) < .5) if 'hairmask' in cfg else sk; P0 = hp['pos'].copy(); neck_fit(hp, o, WB, nj[1] + .050 * k, o['pos'][:, 1].min()); hp['pos'] = np.where(sk[:, None], hp['pos'], P0); T = .011 * k
    d0 = ring(hp['pos']) - hp['pos'][:, 1]; ii = np.where(sk & (d0 > -.034 * k) & (d0 < T * 1.6) & (np.hypot(hp['pos'][:, 0], hp['pos'][:, 2] - zc) < .085 * k))[0]; g = girth(o, hp['pos'][ii], zc); v = hp['pos'][ii] - [0, 0, zc]; r = np.hypot(v[:, 0], v[:, 2]); w = smooth(1 + np.minimum(0, d0[ii]) / (.034 * k)); fac = np.where(np.isnan(g), 1, 1 + (g / np.maximum(r, 1e-6) - 1) * w); hp['pos'][ii, 0] = v[:, 0] * fac; hp['pos'][ii, 2] = zc + v[:, 2] * fac      # the same girth to the millimeter where the two meet
    def squeeze(p, d, amt): s = smooth((d - .0045 * k) / T)[:, None] * amt; ax = np.array([[0, 0, zc]]); v = p * [1, 0, 1]; return p - (v - ax) * s
    d = ring(hp['pos']) - hp['pos'][:, 1]; hp['pos'] = np.where(sk[:, None], squeeze(hp['pos'], d, .10), hp['pos']); rh = np.hypot(hp['pos'][:, 0], hp['pos'][:, 2] - zc); f = np.where(sk, np.minimum(T * 1.3 - d, np.maximum(1.45 * rn - rh, hp['pos'][:, 1] - flat(hp['pos']) - .036 * k)), 1.0)
    e = o['pos'][:, 1] - ring(o['pos']); q = dict(o); q['pos'] = squeeze(o['pos'], e, .10); q['morphs'] = {m: np.zeros_like(o['pos']) for m in hp['morphs']}; q = clip(q, T * 1.3 - e)
    # shade both sides of the ring alike
    r2 = np.abs(q['pos'][:, 1] - ring(q['pos'])) < .05 * k; bn = near(hp['pos'], q['pos'][r2], q['nrm'][r2], .010); s = (smooth(1 - np.abs(np.minimum(0, d)) / (.040 * k)) * sk)[:, None]; n = hp['nrm'] * (1 - s) + bn * s; hp['nrm'] = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); hp = clip(hp, f)
    u0, v0, su, sv = cfg.get('bib', (.5, .60, .9, .5)); q['uv'] = np.stack([u0 + q['pos'][:, 0] * su, v0 - (q['pos'][:, 1] - nj[1]) * sv + np.maximum(0, -q['pos'][:, 2]) * .2], 1); parts['bib'] = q; parts['head'] = hp
def neck_fit(new, old, WB, y_top, y_low, reach=0.03):
    """shape a borrowed neck to the collar it has to come out of: match the old neck's girth at every height and angle, fading out under the jaw"""
    nj = WB['neck'][:3, 3]
    def prof(p):
        P = p['pos']; m = P[:, 1] < y_top + 0.02; c = P[m]; th = np.arctan2(c[:, 0], c[:, 2] - zc); r = np.hypot(c[:, 0], c[:, 2] - zc); return th, c[:, 1], r
    zc = np.median(old['pos'][(old['pos'][:, 1] > y_low) & (old['pos'][:, 1] < y_low + 0.06)][:, 2]); to, yo, ro = prof(old); tn, yn, rn = prof(new)
    P = new['pos']; sel = np.where(P[:, 1] < y_top)[0]; out = P.copy()
    def look(t, y, T, Y, R):
        d = (np.angle(np.exp(1j * (T - t))) / 0.35) ** 2 + ((Y - y) / 0.02) ** 2; w = np.exp(-d); return (w * R).sum() / max(1e-9, w.sum()) if w.sum() > 1e-6 else None
    for i in sel:
        t = np.arctan2(P[i, 0], P[i, 2] - zc); r = np.hypot(P[i, 0], P[i, 2] - zc); a = look(t, max(P[i, 1], y_low), to, yo, ro); b = look(t, P[i, 1], tn, yn, rn)
        if a is None or b is None: continue
        w = smooth((y_top - P[i, 1]) / (y_top - y_low)); k = 1 + (a / b * 1.02 - 1) * w; out[i, 0] = P[i, 0] * k; out[i, 2] = zc + (P[i, 2] - zc) * k
    new['pos'] = out
