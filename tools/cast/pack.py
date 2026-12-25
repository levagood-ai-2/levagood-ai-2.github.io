"""stage/ -> pool/cast/: two geometry packs (main cast, crowd), the clips, and a manifest"""
import os, json, glob, gzip, subprocess, numpy as np, shutil
from where import WORK, HERE
ST = WORK + 'stage/'; OUT = WORK + 'out/'
def rd(n, t): return np.fromfile(ST + n, t)
names = sorted(os.path.basename(f)[:-5] for f in glob.glob(ST + '*.json') if 'clips' not in f and 'lod' not in f); jobs = []
for n in names:
    M = json.load(open(ST + n + '.json'))
    for k, p in M['parts'].items():
        f = ST + f'{n}.{k}.'; jobs.append(dict(pos=f + 'pos', uv=f + 'uv', nrm=f + 'nrm', idx=f + 'idx', out=f + 'lod', ratios=([.45, .14] if M['info'].get('comb') else [.55, .7]) if k in ('hair', 'shell') else [.42, .13], err=.6 if M['info'].get('comb') and k in ('hair', 'shell') else .12))
json.dump(jobs, open(ST + 'lod.json', 'w')); print(subprocess.run(['node', HERE + 'lod.mjs', ST + 'lod.json'], capture_output=True, text=True).stdout[-300:])
CROWD = [n for n in names if n[0] in 'pk' and n[1:].isdigit()]; man = dict(people={}, packs={})
for pk, group in (('main', [n for n in names if n not in CROWD]), ('crowd', CROWD)):
    blob = bytearray()
    def put(a):
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(np.ascontiguousarray(a).tobytes()); return [o, int(a.size)]
    for n in group:
        M = json.load(open(ST + n + '.json')); e = dict(pack=pk, bones=M['bones'], parent=M['parent'], info=M['info'], jp=put(rd(n + '.jp', np.float32)), jq=put(rd(n + '.jq', np.float32)), parts={})
        for k, p in M['parts'].items():
            f = f'{n}.{k}.'; pos = rd(f + 'pos', np.float32); q = float(np.abs(pos).max()) / 32767; nr = rd(f + 'nrm', np.float32).reshape(-1, 3); uv = rd(f + 'uv', np.float32); uv = uv - np.floor(uv.min() + 1e-6) if uv.min() < -1e-3 and k != 'gear' else uv; sw = rd(f + 'sw', np.uint8)
            L = [rd(f + 'idx', np.uint32)] + [rd(f + 'lod%d' % i, np.uint32) for i in range(2)]
            d = dict(q=q, pos=put(np.round(pos / q).astype(np.int16)), nrm=put(np.concatenate([np.round(nr * 127), np.zeros((len(nr), 1))], 1).astype(np.int8)), uv=put(np.round(np.clip(uv, 0, 1) * 65535).astype(np.uint16)) if k != 'gear' else put(uv.astype(np.float32)), uvf=1 if k == 'gear' else 0, si=put(rd(f + 'si', np.uint8)), sw=put(sw), idx=[put(x.astype(np.uint16)) for x in L], tex=p['tex'])
            if p['morphs']:
                ms = [rd(f + 'm.' + m, np.float32) for m in p['morphs']]; mq = max(float(np.abs(x).max()) for x in ms) / 32767; d['morphs'] = p['morphs']; d['mq'] = mq; d['m'] = put(np.concatenate([np.round(x / mq).astype(np.int16) for x in ms]))
            e['parts'][k] = d
        man['people'][n] = e
    z = gzip.compress(bytes(blob), 9); open(OUT + f'cast-{pk}.bin.gz', 'wb').write(z); man['packs'][pk] = len(blob); print(pk, len(group), 'people', len(blob), '->', len(z))
c = json.load(open(ST + 'clips.json')); man['clips'] = c['clips']; man['clipBones'] = c['bones']; open(OUT + 'clips.bin.gz', 'wb').write(gzip.compress(open(ST + 'clips.bin', 'rb').read(), 9)); json.dump(man, open(OUT + 'cast.json', 'w'), separators=(',', ':'))
print('manifest', os.path.getsize(OUT + 'cast.json'), 'total', round(sum(os.path.getsize(f) for f in glob.glob(OUT + '*')) / 1e6, 2), 'MB'); print({n: [len(e['parts'][k]['idx']) and e['parts'][k]['idx'][2][1] // 3 for k in e['parts']] for n, e in man['people'].items()})
