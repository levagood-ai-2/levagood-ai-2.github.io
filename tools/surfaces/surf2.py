exec(open('surf.py').read().split("# 1. the deck")[0])
# asphalt that has been through winters: worn gray stone in black binder, sealed cracks, a few oil drips. One repeat is 5 m.
S2 = S; st = spec(.05, 160, 512, seed=71); st2 = spec(.3, 70, 300, seed=72); mid = spec(1.7, 5, 60, seed=73); big = spec(2.5, 1, 9, seed=74)
stone = ss(.35, 1.5, st)[..., None]; dark = ss(.6, 1.9, -st)[..., None]; base = hx('#77756f') * (1 + big * .045 + mid * .035)[..., None]; col = base * (1 + st2 * .05)[..., None]; col = col * (1 - stone * .38) + np.array([.66, .645, .61]) * stone * .38; col = col * (1 - dark * .34)
ck = cracks(3, 23, w=1.6); seal = np.clip(wrapblur(ck, 1.8) * 2.6, 0, 1); hair = cracks(4, 31, w=1.0); col = col * (1 - seal * .62)[..., None]; col = col * (1 - np.clip(wrapblur(hair, .6), 0, 1) * .35)[..., None]
R3 = np.random.RandomState(9); oil = np.zeros((S, S), np.float32); [cv2.circle(oil, (int(R3.rand() * S), int(R3.rand() * S)), int(R3.uniform(5, 26)), float(R3.uniform(.3, .9)), -1, cv2.LINE_AA) for _ in range(16)]; oil = wrapblur(oil, 5); col = col * (1 - oil * .34)[..., None]
save('asphalt', col, st * .30 + st2 * .22 - seal * .8 - wrapblur(hair, .7) * 1.6, .55, 82, 52, 1024)
print({f: os.path.getsize(OUT + f) for f in sorted(os.listdir(OUT)) if 'asph' in f})
