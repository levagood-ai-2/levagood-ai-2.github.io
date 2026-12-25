"""Motion capture for the cast: convert the clips, keep the bones we use, take the travel out of the walks, pack as 16-bit quaternions."""
import os, sys, json, subprocess, numpy as np; from where import WORK; from glb import GLB, mat2quat, quat2mat, ortho, qmul; import people as P
AN = P.RB + 'Animations/all_animations_max_motextr_'; TMP = WORK + 'anim/'; os.makedirs(TMP, exist_ok=True)
CL = {   # name: (file, folder, frames per second to keep, loop)
 'f_walk': ('f_walk_neutral_01', 'xy', 24), 'f_walk2': ('f_walk_neutral_03', 'xy', 24), 'f_stroll': ('f_walk_stroll_01', 'xy', 24), 'f_cool': ('f_walk_cool_01', 'xy', 24), 'f_fast': ('f_walk_fast_01', 'xy', 24), 'f_slow': ('f_walk_slow_01', 'xy', 20), 'm_walk': ('m_walk_neutral_01', 'xy', 24), 'm_stroll': ('m_walk_stroll_01', 'xy', 24), 'm_cool': ('m_walk_cool_01', 'xy', 24), 'm_fast': ('m_walk_fast_01', 'xy', 24),
 'f_jog': ('f_run_slow_01', 'xy', 24), 'f_run': ('f_run_neutral_01', 'xy', 24), 'f_sprint': ('f_run_fast_01', 'xy', 24), 'm_jog': ('m_run_slow_01', 'xy', 24), 'm_run': ('m_run_neutral_01', 'xy', 24), 'm_sprint': ('m_run_fast_01', 'xy', 24),
 'f_idle1': ('f_idle_neutral_01', 'static', 10), 'f_idle2': ('f_idle_neutral_04', 'static', 10), 'f_idle3': ('f_idle_breathe_01', 'static', 10), 'm_idle1': ('m_idle_neutral_01', 'static', 10), 'm_idle2': ('m_idle_neutral_04', 'static', 10), 'm_idle3': ('m_idle_breathe_01', 'static', 10),
 'f_look': ('f_idle_look_around_01', 'static', 12), 'm_look': ('m_idle_look_around_01', 'static', 12), 'f_wait': ('f_idle_waiting_01', 'static', 12), 'm_wait': ('m_idle_waiting_01', 'static', 12), 'f_stretch': ('f_idle_stretch_arms_01', 'static', 12), 'f_hair': ('f_idle_touch_hair_01', 'static', 12), 'm_stretch': ('m_idle_stretch_arms_01', 'static', 12), 'm_scratch': ('m_idle_scratch_head_01', 'static', 12), 'f_leg': ('f_idle_shake_leg_01', 'static', 12),
 'f_talk1': ('f_gestic_talk_neutral_01', 'static', 12), 'f_talk2': ('f_gestic_talk_excited_01', 'static', 12), 'f_talk3': ('f_gestic_talk_relaxed_01', 'static', 12), 'm_talk1': ('m_gestic_talk_neutral_01', 'static', 12), 'm_talk2': ('m_gestic_talk_relaxed_01', 'static', 12), 'f_listen': ('f_gestic_listen_neutral_01', 'static', 10), 'm_listen': ('m_gestic_listen_neutral_01', 'static', 10), 'f_laugh': ('f_gestic_laugh_loud', 'static', 14), 'm_laugh': ('m_gestic_laugh_loud', 'static', 14), 'f_shrug': ('f_gestic_shrug_01', 'static', 14),
 'f_sit1': ('f_sit_chair_idle_neutral_01', 'static', 8), 'f_sit2': ('f_sit_chair_idle_relaxed_01', 'static', 8), 'm_sit1': ('m_sit_chair_idle_neutral_01', 'static', 8), 'm_sit2': ('m_sit_chair_idle_relaxed_01', 'static', 8), 'm_sit3': ('m_sit_chair_idle_look_around', 'static', 8),
 'f_wave': ('f_wave_01', 'static', 16), 'm_wave': ('m_wave_01', 'static', 16), 'f_cheer': ('f_cheer_01', 'static', 16), 'm_cheer': ('m_cheer_01', 'static', 16), 'f_clap': ('f_claphands_01', 'static', 16), 'f_dance': ('f_dancing_neutral', 'static', 16), 'm_dance': ('m_dancing_cool', 'static', 16), 'f_silly': ('f_dancing_silly', 'static', 16),
 'f_drink': ('f_drink_idle', 'static', 8), 'm_drink': ('m_drink_idle', 'static', 8), 'f_text': ('f_cell_phone_textmessage', 'static', 8), 'm_photo': ('m_take_picture', 'static', 12), 'm_crouch': ('m_crouch_idle', 'static', 8), 'f_crouch': ('f_crouch_idle', 'static', 8), 'm_work': ('m_work_mid', 'static', 10)}
CAP = {'idle': 9, 'wait': 12, 'talk': 12, 'listen': 8, 'laugh': 5, 'sit': 10, 'cheer': 5, 'clap': 5, 'dance': 10, 'silly': 8, 'drink': 10, 'text': 9, 'photo': 8, 'work': 9, 'crouch': 7, 'stretch': 8}; ONCE = ('stretch', 'hair', 'scratch', 'shrug', 'wave', 'laugh', 'photo', 'look', 'leg'); STILL = ('idle', 'wait', 'listen', 'sit', 'drink', 'crouch', 'walk', 'stroll', 'cool', 'fast', 'slow', 'jog', 'run', 'sprint', 'look', 'leg')
KEEP = [b for b in P.BONES if b[:3] not in ('eye', 'lid', 'low', 'jaw')]
P.avatar('Female_Adult_08'); PAR = P.PARENT
def slerp(a, b, t):
    d = (a * b).sum(-1, keepdims=True); b = np.where(d < 0, -b, b); q = a * (1 - t) + b * t; return q / np.linalg.norm(q, axis=-1, keepdims=True)
def load(name):
    f, folder, fps = CL[name]; out = TMP + f.replace(' ', '_')
    if not os.path.exists(out + '.glb'): subprocess.run([P.F2G, '--binary', '--input', AN + folder + '/' + f + '.max.fbx', '--output', out], capture_output=True)
    g = GLB(out + '.glb'); g.name = [n.replace('Bip02', 'Bip01') for n in g.name]; a = g.j['animations'][0]; tr = {}; T = None
    for c in a['channels']: s = a['samplers'][c['sampler']]; t = g.acc(s['input'])[:, 0]; tr[(c['target']['node'], c['target']['path'])] = (t, g.acc(s['output']).astype(float)); T = t if T is None or len(t) > len(T) else T
    n = len(T); L = {}
    def samp(i, path, dflt):
        k = (i, path)
        if k not in tr: return np.repeat(np.array(dflt, float)[None], n, 0)
        t, v = tr[k]
        if len(t) == n: return v
        return np.stack([np.interp(T, t, v[:, j]) for j in range(v.shape[1])], 1)
    Rg, Pg = [None] * len(g.nodes), [None] * len(g.nodes)       # world, frame by frame
    def world(i):
        if Rg[i] is None:
            nd = g.nodes[i]; r = samp(i, 'rotation', nd.get('rotation', [0, 0, 0, 1])); r = r / np.linalg.norm(r, axis=1, keepdims=True); p = samp(i, 'translation', nd.get('translation', [0, 0, 0])); q = g.parent[i]
            if q < 0: Rg[i], Pg[i] = r, p
            else:
                RR, PP = world(q); Rg[i] = qmul(RR, r); v = np.concatenate([p, np.zeros((n, 1))], 1); c = RR * np.array([-1, -1, -1, 1]); Pg[i] = PP + qmul(qmul(RR, v), c)[:, :3]
        return Rg[i], Pg[i]
    idx = {P.SRC[nm]: i for i, nm in enumerate(g.name) if nm in P.SRC}; W = {b: world(idx[b])[0] for b in KEEP}; root = world(idx['pelvis'])[1]
    dur = float(T[-1] - T[0]); trav = root[-1] - root[0]; speed = float(np.hypot(trav[0], trav[2]) / dur) if folder == 'xy' else 0.0
    if folder == 'xy': root = root - np.outer((T - T[0]) / dur, [trav[0], 0, trav[2]])
    root = root - [root[:, 0].mean(), 0, root[:, 2].mean()]
    feet = min(world(idx[b])[1][:, 1].min() for b in ('footL', 'footR'))
    m = max(2, int(round(dur * fps))); ts = np.linspace(T[0], T[-1], m + 1); k = np.clip(np.searchsorted(T, ts, 'right') - 1, 0, n - 2); u = ((ts - T[k]) / (T[k + 1] - T[k]))[:, None]
    cap = CAP.get(name.split('_')[1].rstrip('0123456789'), 9.0)
    if dur > cap * 1.15:      # long takes: find the stretch that closes on itself best, and keep only that
        H = np.concatenate([W[b][::3] for b in ('spine2', 'head', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'thighL', 'thighR', 'calfL', 'calfR')], 1); R3 = root[::3]; dt = float(T[1] - T[0]) * 3; best = (1e9, 0, 1); lo, hi = int(cap * .7 / dt), int(cap / dt)
        for s0 in range(0, len(H) - lo - 2, 2):
            e = np.arange(s0 + lo, min(len(H) - 1, s0 + hi)); 
            if not len(e): continue
            d = np.abs(H[e] - H[s0]).sum(1) + 12 * np.abs(R3[e] - R3[s0]).sum(1) + 2.0 * np.abs((H[e] - H[e - 1]) - (H[s0 + 1] - H[s0])).sum(1); j = int(d.argmin())
            if d[j] < best[0]: best = (float(d[j]), s0, int(e[j]))
        a0, a1 = T[0] + best[1] * dt, T[0] + best[2] * dt; dur = float(a1 - a0); m = int(round(dur * fps)); ts = np.linspace(a0, a1, m + 1); k = np.clip(np.searchsorted(T, ts, 'right') - 1, 0, n - 2); u = ((ts - T[k]) / (T[k + 1] - T[k]))[:, None]
    # the end leans into the beginning, so the loop has no seam
    seam = np.clip(1 - (ts[-1] - ts) / min(.6, dur * .25), 0, 1); seam = (seam * seam * (3 - 2 * seam) * (1 if name.split('_')[1].rstrip('0123456789') not in ONCE else 0))[:, None]
    local = []
    for b in KEEP:
        w = slerp(W[b][k], W[b][k + 1], u); p = PAR[b]
        if p: pw = slerp(W[p][k], W[p][k + 1], u); w = qmul(pw * np.array([-1, -1, -1, 1]), w)
        w = slerp(w, np.repeat(w[:1], len(w), 0), seam)
        for i in range(1, len(w)):
            if (w[i] * w[i - 1]).sum() < 0: w[i] = -w[i]
        local.append(w)
    pos = root[k] * (1 - u) + root[k + 1] * u; pos = pos * (1 - seam) + pos[:1] * seam; return dict(q=np.stack(local, 1), p=pos, dur=dur, speed=speed, hip=float(root[:, 1].mean()), feet=float(feet))
if __name__ == '__main__':
    st = WORK + 'stage/'; info = {}; blob = b''
    for n in CL:
        try: c = load(n)
        except Exception as e: print('SKIP', n, e); continue
        still = n.split('_')[1].rstrip('0123456789') in STILL; body = [i for i, b in enumerate(KEEP) if not (b[0] == 'f' and b[1].isdigit())]; fing = [i for i, b in enumerate(KEEP) if b[0] == 'f' and b[1].isdigit()]; Q = np.round(c['q'] * 32767).astype(np.int16); q = Q[:, body].tobytes() + (Q[len(Q) // 2:len(Q) // 2 + 1, fing] if still else Q[:, fing]).tobytes(); p = np.round(c['p'] * 10000).astype(np.int16).tobytes(); info[n] = dict(o=len(blob), f=int(c['q'].shape[0]), dur=round(c['dur'], 4), sp=round(c['speed'], 4), hip=round(c['hip'], 4), feet=round(c['feet'], 4), ff=1 if still else 0); blob += q + p
    body_first = [b for b in KEEP if not (b[0] == 'f' and b[1].isdigit())] + [b for b in KEEP if b[0] == 'f' and b[1].isdigit()]
    json.dump(dict(bones=body_first, clips=info), open(st + 'clips.json', 'w')); open(st + 'clips.bin', 'wb').write(blob); import gzip; print(len(info), 'clips', len(blob), 'bytes', len(gzip.compress(blob, 6)), 'gz'); print({k: v['dur'] for k, v in info.items() if v['dur'] > 6})
