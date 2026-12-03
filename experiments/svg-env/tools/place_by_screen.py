# Place the SVG's objects under OUR camera: each object's bottom-centre in the SVG is cast onto the floor it stands on
# (platform top PH or the ground), so in our render it lands where the SVG draws it. Prints position, height and width.
import sys, numpy as np
W, H = 1024, 1536
POS, LOOK, VFOV, PH = np.array([-23.9, 8.5, 8.9]), np.array([-4.6, 2.3, -3.6]), 34.5, 0.95
f = H / 2 / np.tan(np.radians(VFOV / 2))
fw = (LOOK - POS) / np.linalg.norm(LOOK - POS)
rt = np.cross(fw, [0, 1, 0]); rt /= np.linalg.norm(rt); up = np.cross(rt, fw)
def ground(u, v, y):
    d = fw + rt * (u - W / 2) / f + up * (H / 2 - v) / f
    return POS + d * ((y - POS[1]) / d[1])
def proj(P):
    d = P - POS; z = d @ fw
    return np.array([W / 2 + f * (d @ rt) / z, H / 2 - f * (d @ up) / z])
for line in open(sys.argv[1], encoding='utf8'):
    k, l, t, r, b = line.split(); l, t, r, b = map(float, (l, t, r, b))
    if '/' in k: continue
    gnd = any(s in k for s in ('water-tower', 'trees:', 'foreground-garden:', 'foreground-shrubs:', 'railPost', 'rear-fence'))
    y = 0.0 if gnd else PH
    P = ground((l + r) / 2, b, y)
    hs = np.linspace(0, 15, 1501)
    tops = np.array([proj(P + [0, h, 0])[1] for h in hs])
    hgt = hs[np.argmin(np.abs(tops - t))]
    wid = (r - l) * ((P - POS) @ fw) / f
    print(f'{k:36s} at [{P[0]:6.2f}, {y:4.2f}, {P[2]:6.2f}]  h {hgt:5.2f}  w {wid:5.2f}')
