# Fit one pinhole camera to the SVG drawing, then back-project its named objects onto the platform and the ground.
# World (metres, as in the 3D scene): track along x at z = 0, rails' top at y = RAIL_Y; y up; camera on the +z side.
# Uses: the two rail lines, the centres of the sleepers (evenly spaced along x), the yellow platform line, the
# visitor's height (1.75 m, standing on the platform). Writes fit.json with the camera and every object's position.
import re, json, sys, numpy as np
from scipy.optimize import least_squares

SVG, BOX = sys.argv[1], sys.argv[2]
W, H = 1024, 1536
s = open(SVG, encoding='utf8').read()
X = lambda x, y: (1.5003663003663 * x - 256.56263736264, 1.5 * y)   # inner drawing -> canvas (from the SVG's own transform)
seg = s[s.index('id="foreground-railway"'):]
quads = [list(map(float, re.findall(r'-?\d+\.?\d*', m.group(1)))) for m in re.finditer(r'd="M(\d[^"]*?)Z"', seg[:6000])]
sleepers = []
for q in quads:
    if len(q) == 8:
        pts = np.array([X(q[i], q[i + 1]) for i in range(0, 8, 2)])
        sleepers.append(pts.mean(0))
sleepers = np.array(sorted(sleepers, key=lambda p: p[0]))
# drop the doubled shadow copies (two quads per sleeper, a few px apart)
keep = [sleepers[0]]
for p in sleepers[1:]:
    if np.hypot(*(p - keep[-1])) > 12: keep.append(p)
sleepers = np.array(keep)
railL = [X(171, 1015), X(853, 479)]
railR = [X(322, 1024), X(853, 538)]
yellow = [X(371, 693), X(853, 439)]
foot, head = np.array([553.5, 809.0]), np.array([553.5, 650.0])
RAIL_Y, VIS = 0.34, 1.75

def cam(p):
    cx, cy, cz, yaw, pitch, f = p[:6]
    fw = np.array([np.sin(yaw) * np.cos(pitch), np.sin(pitch), -np.cos(yaw) * np.cos(pitch)])  # yaw 0 looks along -z
    rt = np.cross(fw, [0, 1, 0]); rt /= np.linalg.norm(rt)
    up = np.cross(rt, fw)
    return np.array([cx, cy, cz]), fw, rt, up, f
def proj(p, P):
    c, fw, rt, up, f = cam(p)
    d = np.asarray(P, float) - c
    z = d @ fw
    return np.stack([W / 2 + f * (d @ rt) / z, H / 2 - f * (d @ up) / z], -1)
def ray(p, uv):
    c, fw, rt, up, f = cam(p)
    v = fw + rt * (uv[0] - W / 2) / f + up * (H / 2 - uv[1]) / f
    return c, v / np.linalg.norm(v)
def on_plane(p, uv, y):
    c, v = ray(p, uv)
    return c + v * ((y - c[1]) / v[1])
def line_dist(a, b, q):
    a, b, q = map(np.asarray, (a, b, q))
    n = np.array([b[1] - a[1], a[0] - b[0]]); n /= np.linalg.norm(n)
    return (q - a) @ n

# params: camera 6, gauge G, sleeper spacing d, first sleeper x0, platform top PH, yellow-line z YZ
def resid(p):
    G, d, x0, PH, YZ = p[6:]
    r = []
    xs = x0 + d * np.arange(len(sleepers))
    P = proj(p, np.stack([xs, np.full_like(xs, RAIL_Y - 0.1), np.zeros_like(xs)], -1))
    r += list(((P - sleepers) / 4).ravel())
    for xa in (-12, -4, 4, 12):
        for line, zz in ((railL, G / 2), (railR, -G / 2)):
            r.append(line_dist(*line, proj(p, [xa, RAIL_Y, zz])) / 3)
        r.append(line_dist(*yellow, proj(p, [xa, PH, YZ])) / 3)
    fp = on_plane(p, foot, PH)
    r.append((proj(p, fp + [0, VIS, 0])[1] - head[1]) / 2)
    return np.array(r)

p0 = np.array([-20, 8, 9, 2.1, -0.3, 1600, 1.4, 0.85, -12, 0.95, -3.7])
best = None
LO = [-60, 2, 0, 0.5, -1.2, 560, 0.8, 0.4, -40, 0.5, -6]
HI = [10, 30, 40, 3.0, 0.0, 3300, 2.0, 1.5, 10, 1.5, -1.5]
for yaw in (1.7, 2.2):
    for f in (1000, 2000):
        q = p0.copy(); q[3] = yaw; q[5] = f
        try:
            r = least_squares(resid, q, bounds=(LO, HI), x_scale='jac', max_nfev=600)
        except Exception as e:
            continue
        if best is None or r.cost < best.cost: best = r
p = best.x
res = resid(p)
print('fit rms (px):', round(float(np.sqrt(np.mean((res * 3) ** 2))), 1), ' worst:', round(float(np.abs(res * 3).max()), 1))
c, fw, rt, up, f = cam(p)
fov = np.degrees(2 * np.arctan(H / 2 / f))
G, d, x0, PH, YZ = p[6:]
print('camera', np.round(c, 2), 'look dir', np.round(fw, 3), 'vfov', round(fov, 1), 'G', round(G, 2), 'sleeper', round(d, 2), 'PH', round(PH, 2), 'yellow z', round(YZ, 2))

# back-project every measured object: bottom-centre onto its floor (platform or ground), height from its top
boxes = {}
for line in open(BOX, encoding='utf8'):
    k, *v = line.split()
    boxes[k] = list(map(float, v))
floor = lambda k: 0.0 if any(t in k for t in ('water-tower', 'trees', 'foreground', 'rear')) and 'lamp' not in k else PH
out = {}
for k, (l, t, r_, b) in boxes.items():
    y0 = floor(k)
    P = on_plane(p, [(l + r_) / 2, b], y0)
    # the height of a vertical segment from P whose top projects to the box top
    hs = np.linspace(0, 15, 1501)
    tops = proj(p, np.stack([np.full_like(hs, P[0]), y0 + hs, np.full_like(hs, P[2])], -1))[:, 1]
    hgt = float(hs[np.argmin(np.abs(tops - t))])
    # width across the view at that depth
    wpx = (r_ - l); depth = (P - c) @ fw
    out[k] = {'at': [round(float(P[0]), 2), round(float(y0), 2), round(float(P[2]), 2)], 'h': round(hgt, 2), 'w': round(float(wpx * depth / f), 2)}
json.dump({'camera': {'pos': [round(float(v), 3) for v in c], 'look': [round(float(v), 3) for v in c + fw * 20], 'fov': round(float(fov), 2)},
           'G': round(float(G), 3), 'sleeper': round(float(d), 3), 'x0': round(float(x0), 3), 'PH': round(float(PH), 3), 'yellowZ': round(float(YZ), 3), 'objects': out},
          open('fit.json', 'w'), indent=1)
for k, v in out.items():
    if '/' not in k: print(f'{k:40s} at {v["at"]}  h {v["h"]}  w {v["w"]}')
