// 099: the video's own props and helpers: Venetian houses, a campanile, a basilica, bridges, gondolas, ships, bricole
// (the wooden mooring posts of the lagoon), a tide pole, a lighthouse, cranes, land blocks and the instanced gate row.
// Everything is a pure function of time. Distances are in metres (the gates are drawn smaller than the real 20 m ones).
import * as THREE from 'three';
import { paint, matte, brass, steel, iron, glass, glow, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, G, rbox, cyl, lathe, rng, grassTex } from '@kit/toy/parts.js';
import { hullGeometry, bandTex } from '@kit/toy/hull.js';

export const sm = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export const back = (x) => { if (x <= 0) return 0; if (x >= 1) return 1; const c = 1.7, y = x - 1; return 1 + (c + 1) * y * y * y + c * y * y; };
// keys [[t, value], ...]: smooth steps between neighbouring keys (a pure function of t)
export function keyed(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, va] = keys[i], [b, vb] = keys[i + 1];
    if (t <= b) return va + (vb - va) * sm((t - a) / (b - a));
  }
  return keys[keys.length - 1][1];
}

// ---------------------------------------------------------------- Venetian houses
const _fac = new Map();
export function facadeMat(wall) {
  if (!_fac.has(wall)) {
    _fac.set(wall, mapped(canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = wall; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(0,0,0,0.07)'; c.fillRect(0, h * 0.88, w, h * 0.12);
      c.fillStyle = 'rgba(255,255,255,0.4)'; for (const y of [0.335, 0.645]) c.fillRect(0, h * y, w, 5);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) {
        const x = w * (0.17 + k * 0.33), y = h * (0.05 + r * 0.31), ww = 30, hh = r === 2 ? 52 : 54;
        c.fillStyle = '#f6f0e2'; c.fillRect(x - ww / 2 - 4, y - 4, ww + 8, hh + 8);
        if (r === 2 && k === 1) { // a doorway on the ground floor
          c.fillStyle = '#5a3d28'; c.beginPath(); c.moveTo(x - ww / 2, y + hh + 8); c.lineTo(x - ww / 2, y + 16); c.arc(x, y + 16, ww / 2, Math.PI, 0); c.lineTo(x + ww / 2, y + hh + 8); c.fill();
          continue;
        }
        c.fillStyle = '#2a3850'; c.beginPath(); c.moveTo(x - ww / 2, y + hh); c.lineTo(x - ww / 2, y + 14); c.arc(x, y + 14, ww / 2, Math.PI, 0); c.lineTo(x + ww / 2, y + hh); c.fill();
        if (r === 1) { c.fillStyle = '#3d6b4f'; c.fillRect(x - ww / 2 - 13, y + 8, 9, hh - 6); c.fillRect(x + ww / 2 + 4, y + 8, 9, hh - 6); }
        c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x - 1, y + 14, 2, hh - 14);
      }
    }), 0.62));
  }
  return _fac.get(wall);
}
const _roof = new Map();
const roofMat = (col) => { if (!_roof.has(col)) _roof.set(col, paint(col, { roughness: 0.5 })); return _roof.get(col); };

export function makeVHouse({ w = 9, d = 8, h = 11, wall = '#e9c9a0', roof = '#b9532f', lite = false } = {}) {
  const g = new THREE.Group();
  g.add(M(new THREE.BoxGeometry(w, h, d), facadeMat(wall), { at: [0, h / 2, 0] }));
  const rh = 2.2;
  const cone = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4); cone.rotateY(Math.PI / 4);
  g.add(M(cone, roofMat(roof), { at: [0, h + rh / 2, 0], scale: [w + 0.9, rh, d + 0.9] }));
  if (lite) return g;
  g.add(M(rbox(w + 0.9, 0.3, d + 0.9, 0.05), matte('#f0e8d6', 0.7), { at: [0, h + 0.1, 0] }));
  g.add(M(rbox(0.9, 1.6, 0.9, 0.05), matte('#a8644a', 0.8), { at: [w * 0.25, h + rh * 0.7, d * 0.15] }), M(cyl(0.34, 0.35, 10), matte('#8a4a38', 0.8), { at: [w * 0.25, h + rh * 0.7 + 1.0, d * 0.15] }));
  g.add(M(rbox(2.4, 0.12, 2.0, 0.02), matte('#a07a4e', 0.8), { at: [-w * 0.25, h + 1.3, -d * 0.1] })); // a wooden roof terrace (altana)
  return g;
}

const BRICK = () => canvasTex(128, 256, (c, w, h) => {
  c.fillStyle = '#b4513b'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(70,24,16,0.28)';
  for (let y = 0; y < h; y += 8) { c.fillRect(0, y, w, 1.5); for (let x = (y / 8) % 2 ? 6 : 0; x < w; x += 12) c.fillRect(x, y, 1.5, 8); }
  c.fillStyle = 'rgba(255,230,200,0.12)'; c.fillRect(0, 0, 10, h);
});
export function makeCampanile(H = 40) {
  const g = new THREE.Group(), s = 5.2, sh = H * 0.7;
  g.add(M(new THREE.BoxGeometry(s, sh, s), mapped(BRICK(), 0.7), { at: [0, sh / 2, 0] }));
  for (const [x, z] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) g.add(M(rbox(0.5, sh, 0.5, 0.05), matte('#d9cdb4', 0.7), { at: [x * s / 2, sh / 2, z * s / 2] }));
  g.add(M(rbox(s + 0.6, 0.5, s + 0.6, 0.06), matte('#e6dcc4', 0.7), { at: [0, sh, 0] }));
  const bh = H * 0.1, by = sh + 0.25 + bh / 2; // the belfry: pale stone with four arched openings
  g.add(M(rbox(s, bh, s, 0.06), matte('#e9dfc6', 0.65), { at: [0, by, 0] }));
  for (const [rx, rz, ry] of [[0, 1, 0], [0, -1, 0], [1, 0, Math.PI / 2], [-1, 0, Math.PI / 2]]) {
    g.add(M(rbox(1.9, bh * 0.62, 0.3, 0.1), matte('#2a2c3a', 0.8), { at: [rx * (s / 2 + 0.02), by - 0.1, rz * (s / 2 + 0.02)], rot: [0, ry, 0], cast: false }));
    g.add(M(cyl(0.95, 0.3, 14), matte('#2a2c3a', 0.8), { at: [rx * (s / 2 + 0.02), by + bh * 0.3 - 0.1, rz * (s / 2 + 0.02)], rot: [Math.PI / 2, 0, ry], cast: false }));
  }
  const ty = sh + 0.25 + bh + 0.9;
  g.add(M(rbox(s - 0.6, 1.8, s - 0.6, 0.08), matte('#e6dcc4', 0.65), { at: [0, ty, 0] }));
  const cone = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4); cone.rotateY(Math.PI / 4);
  g.add(M(cone, paint('#4f9a7a', { roughness: 0.4 }), { at: [0, ty + 0.9 + H * 0.07, 0], scale: [s - 0.2, H * 0.14, s - 0.2] }));
  g.add(M(new THREE.SphereGeometry(0.34, 10, 8), brass(0.2), { at: [0, ty + 0.9 + H * 0.14 + 0.4, 0] }), M(rbox(1.5, 0.08, 0.25, 0.02), brass(0.2), { at: [0, ty + 0.9 + H * 0.14 + 0.4, 0] })); // the golden angel
  return g;
}

export function makeBasilica() {
  const g = new THREE.Group(), W = 34, D = 14, H = 11;
  const tex = canvasTex(512, 128, (c, w, h) => {
    c.fillStyle = '#efe6d2'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) {
      const x = w * (0.1 + i * 0.2), r = i === 2 ? 36 : 28;
      c.fillStyle = '#d6a43c'; c.beginPath(); c.moveTo(x - r, h); c.lineTo(x - r, 54); c.arc(x, 54, r, Math.PI, 0); c.lineTo(x + r, h); c.fill();
      c.fillStyle = '#5a3d28'; c.beginPath(); c.moveTo(x - r * 0.45, h); c.lineTo(x - r * 0.45, 70); c.arc(x, 70, r * 0.45, Math.PI, 0); c.lineTo(x + r * 0.45, h); c.fill();
    }
    c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, 0, w, 6);
  });
  g.add(M(new THREE.BoxGeometry(W, H, D), [matte('#e9e0cc', 0.7), matte('#e9e0cc', 0.7), matte('#e9e0cc', 0.7), matte('#e9e0cc', 0.7), mapped(tex, 0.6), matte('#e9e0cc', 0.7)], { at: [0, H / 2, 0] }));
  for (let i = 0; i < 5; i++) {
    const x = -W * 0.4 + i * W * 0.2, big = i === 2, r = big ? 3.6 : 2.7, y0 = H + (big ? 2.6 : 1.6);
    g.add(M(cyl(r * 0.85, 2.6, 18), matte('#efe6d2', 0.6), { at: [x, H + 1.3, -1.2] }));
    g.add(M(lathe([[0, 0], [r, 0], [r * 1.12, r * 0.45], [r * 0.9, r * 0.95], [r * 0.4, r * 1.35], [0.0, r * 1.6]], 24), paint('#d8e0dc', { roughness: 0.35 }), { at: [x, H + 2.4, -1.2] }));
    g.add(M(cyl(0.1, 1.6, 6), brass(0.2), { at: [x, H + 2.4 + r * 1.6 + 0.6, -1.2] }), M(new THREE.SphereGeometry(0.22, 8, 6), brass(0.2), { at: [x, H + 2.4 + r * 1.6 + 1.4, -1.2] }));
  }
  g.add(M(rbox(W + 1, 0.5, D + 1, 0.08), matte('#cfc6b0', 0.8), { at: [0, 0.25, 0] }));
  return g;
}

export function makeBridge(L = 8, wd = 3.6) {
  const sh = new THREE.Shape(), n = 14, thick = 0.5, hgt = 1.5;
  for (let i = 0; i <= n; i++) { const x = -L / 2 + L * i / n, y = 0.4 + hgt * Math.sin(Math.PI * i / n); i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  for (let i = n; i >= 0; i--) { const x = -L / 2 + L * i / n, y = 0.4 + hgt * Math.sin(Math.PI * i / n) - thick; sh.lineTo(x, Math.max(-1.2, y - 1.0 * Math.sin(Math.PI * i / n))); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: wd, bevelEnabled: false });
  geo.translate(0, 0, -wd / 2);
  const g = new THREE.Group();
  g.add(M(geo, matte('#e7dec9', 0.7)));
  for (const s of [-1, 1]) {
    const pts = []; for (let i = 0; i <= n; i++) pts.push([-L / 2 + L * i / n, 0.4 + hgt * Math.sin(Math.PI * i / n) + 0.35]);
    for (let i = 0; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; g.add(M(rbox(Math.hypot(x1 - x0, y1 - y0) + 0.05, 0.14, 0.18, 0.03), matte('#d9cfb6', 0.7), { at: [(x0 + x1) / 2, (y0 + y1) / 2, s * (wd / 2 - 0.12)], rot: [0, 0, Math.atan2(y1 - y0, x1 - x0)], cast: false })); }
  }
  return g;
}

// a gondola along x (bow +x), waterline at y = 0
export function makeGondola() {
  const g = new THREE.Group(), L = 11;
  const h = hullGeometry({ L, half: (u) => 0.5 * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, Math.max(0.04, u)))), top: (u) => 0.32 + 1.1 * (Math.pow(u, 7) + Math.pow(1 - u, 9)), keel: () => -0.18, fullness: 0.5, camber: 0.02 });
  g.add(M(h.geo, paint('#ffffff', { map: bandTex(h.ymin, h.ymax, [[-9, '#17141a'], [0.0, '#17141a'], [1.5, '#2a242c']]), side: THREE.DoubleSide, roughness: 0.2 })));
  g.add(M(h.deck, matte('#241a1c', 0.5, { side: THREE.DoubleSide })));
  g.add(M(rbox(2.0, 0.34, 0.9, 0.06), paint('#8c1f2c'), { at: [-0.4, 0.5, 0] }), M(rbox(0.5, 0.5, 0.9, 0.06), paint('#8c1f2c'), { at: [-1.6, 0.7, 0] }));
  g.add(M(rbox(0.1, 0.9, 0.3, 0.03), steel(0.25), { at: [L / 2 - 0.35, 1.0, 0] }), M(rbox(0.06, 0.5, 0.2, 0.02), steel(0.25), { at: [L / 2 - 0.3, 1.3, 0] }));
  g.add(M(rbox(0.3, 0.3, 0.2, 0.04), brass(0.25), { at: [-L / 2 + 1.6, 0.55, 0.4] }));
  g.userData.floats = true;
  return g;
}

// bricola: three wooden mooring posts bound together, standing in the shallows (a lagoon landmark)
export function makeBricola(H = 3.2) {
  const g = new THREE.Group(), wood = matte('#6a4a30', 0.8);
  for (const [x, z, t] of [[0, 0.12, 0.05], [-0.12, -0.08, -0.07], [0.12, -0.08, 0.04]]) g.add(M(cyl(0.1, H, 8), wood, { at: [x, H / 2 - 1.0, z], rot: [t, 0, t * 0.7] }));
  g.add(M(cyl(0.2, 0.18, 10), iron(0.5), { at: [0, H * 0.55 - 1.0, 0] }), M(cyl(0.2, 0.12, 10), iron(0.5), { at: [0, H * 0.25 - 1.0, 0] }));
  g.userData.floats = true;
  return g;
}

// the tide pole: a white post banded every 25 cm, with metre numbers; z-facing
export function makeTidePole(H = 3.6, base = 0) {
  const tex = canvasTex(128, 1024, (c, w, h) => {
    c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, w, h);
    const per = h / (H / 0.25);
    for (let i = 0; i * per < h; i++) { c.fillStyle = i % 2 ? '#c93a35' : '#27406b'; c.fillRect(0, h - (i + 1) * per, w * 0.55, per * 0.5); }
    c.fillStyle = '#17203a'; c.font = '800 40px Poppins, Arial Black, sans-serif'; c.textAlign = 'center';
    for (let m = 1; m <= Math.floor(H); m++) c.fillText(String(m), w * 0.78, h - (m / H) * h + 14);
  });
  const g = new THREE.Group();
  g.add(M(rbox(0.6, H, 0.3, 0.04), mapped(tex, 0.5), { at: [0, base + H / 2, 0] }));
  g.add(M(rbox(1.2, 0.5, 1.0, 0.05), matte('#8a8576', 0.9), { at: [0, base - 0.2, 0] }));
  return g;
}

export function makeLighthouse(H = 22) {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const y0 = (i / 4) * H * 0.86, y1 = ((i + 1) / 4) * H * 0.86, r0 = 2.8 - i * 0.22, r1 = 2.8 - (i + 1) * 0.22;
    g.add(M(new THREE.CylinderGeometry(r1, r0, y1 - y0, 24), paint(i % 2 ? '#c93a35' : '#f6f2ea', { roughness: 0.4 }), { at: [0, (y0 + y1) / 2 + 0.5, 0] }));
  }
  const top = H * 0.86 + 0.5;
  g.add(M(cyl(2.4, 0.4, 24), iron(0.4), { at: [0, top + 0.2, 0] }), M(cyl(1.3, 2.4, 18), glass('#ffe9a8', 0.6), { at: [0, top + 1.6, 0], cast: false }), M(new THREE.SphereGeometry(0.7, 12, 10), glow('#ffd98a', 4), { at: [0, top + 1.6, 0], cast: false }));
  g.add(M(new THREE.ConeGeometry(1.8, 1.5, 18), paint('#27406b'), { at: [0, top + 3.5, 0] }), M(rbox(6.5, 0.7, 6.5, 0.1), matte('#8a8576', 0.9), { at: [0, 0.35, 0] }));
  return g;
}

// a harbour gantry crane (yellow), reaching along +x
export function makeCrane(H = 18) {
  const g = new THREE.Group(), yel = paint('#f0b83a'), dk = iron(0.4);
  for (const [x, z] of [[-1.6, -1.6], [-1.6, 1.6], [1.6, -1.6], [1.6, 1.6]]) g.add(M(rbox(0.4, H, 0.4, 0.04), yel, { at: [x, H / 2, z] }));
  for (const y of [H * 0.3, H * 0.6, H * 0.95]) for (const z of [-1.6, 1.6]) g.add(M(rbox(3.6, 0.3, 0.3, 0.03), yel, { at: [0, y, z] }));
  g.add(M(rbox(30, 0.9, 1.4, 0.08), yel, { at: [8, H + 0.6, 0] }), M(rbox(10, 0.9, 1.4, 0.08), yel, { at: [-8, H + 0.6, 0] }), M(rbox(3, 2, 2.4, 0.1), paint('#c93a35'), { at: [0, H + 1.8, 0] }));
  g.add(M(cyl(0.05, 9, 6), steel(0.3), { at: [16, H - 4.0, 0] }), M(rbox(1.2, 0.6, 1.4, 0.05), dk, { at: [16, H - 8.6, 0] }), M(rbox(2.2, 1.6, 0.6, 0.05), paint('#2f6fa8'), { at: [-14, H + 1.6, 0] }));
  g.add(M(rbox(7, 1.2, 4, 0.1), matte('#7d7d86', 0.8), { at: [0, 0.6, 0] }));
  return g;
}

export function makeShed({ w = 14, d = 8, h = 5, wall = '#cfd6d9', roof = '#4a6a8a', dish = false } = {}) {
  const g = new THREE.Group();
  g.add(M(rbox(w, h, d, 0.12), paint(wall, { roughness: 0.5 }), { at: [0, h / 2, 0] }), M(rbox(w + 0.6, 0.5, d + 0.6, 0.08), paint(roof), { at: [0, h + 0.25, 0] }));
  for (let i = 0; i < Math.floor(w / 3.2); i++) g.add(M(rbox(1.6, 1.3, 0.1, 0.03), glass('#9fd0e8', 0.7), { at: [-w / 2 + 2 + i * 3.2, h * 0.58, d / 2 + 0.05], cast: false }));
  g.add(M(rbox(1.8, 2.6, 0.12, 0.03), matte('#3a4a6a', 0.7), { at: [w / 2 - 2, 1.3, d / 2 + 0.06] }));
  if (dish) g.add(M(new THREE.SphereGeometry(1.4, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), paint('#f4f1ea'), { at: [-w / 3, h + 1.6, 0], rot: [-0.9, 0, 0.3] }), M(cyl(0.12, 1.6, 6), steel(0.3), { at: [-w / 3, h + 0.9, 0] }));
  return g;
}

// ---------------------------------------------------------------- ships (lie along x, bow +x, waterline at y = 0)
const winTex = () => canvasTex(256, 64, (c, w, h) => {
  c.fillStyle = '#f4f0e6'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#27406b'; for (let i = 0; i < 16; i++) c.fillRect(i * 16 + 3, 14, 10, 14), c.fillRect(i * 16 + 3, 38, 10, 12);
});
export function makeShip({ kind = 'ferry', L = 44, hull = '#c93a35', seed = 1 } = {}) {
  const g = new THREE.Group(), R = rng(seed), half = L * 0.105;
  const taper = (u) => (u > 0.8 ? 1 - Math.pow((u - 0.8) / 0.2, 2) * 0.88 : u < 0.05 ? 0.8 + (u / 0.05) * 0.2 : 1);
  const topH = kind === 'container' ? 4.2 : 4.6;
  const h = hullGeometry({ L, half: (u) => half * taper(u), top: (u) => topH + 0.9 * Math.pow(u, 3), keel: (u) => -3.0 + 0.8 * u, fullness: 0.55, camber: 0.03 });
  g.add(M(h.geo, paint('#ffffff', { map: bandTex(h.ymin, h.ymax, [[-9, '#8c2a24'], [-0.2, hull], [topH - 0.3, '#f2efe4']]), side: THREE.DoubleSide, roughness: 0.3 })));
  g.add(M(h.deck, matte('#6f7a82', 0.7, { side: THREE.DoubleSide })));
  if (kind === 'container') {
    const cols = ['#c93a35', '#2f6fa8', '#e8742a', '#2f7d5b', '#f0b83a', '#7a4fb0', '#8fb0c4'];
    for (let b = 0; b < 6; b++) for (const z of [-1, 0, 1]) {
      const hh = 1 + Math.floor(R() * 3), x = -L * 0.12 + b * 4.7 - 3;
      for (let k = 0; k < hh; k++) g.add(M(rbox(4.4, 2.3, 2.7, 0.05), paint(cols[Math.floor(R() * cols.length)], { roughness: 0.5 }), { at: [x + L * 0.14, topH + 1.2 + k * 2.35, z * 2.85] }));
    }
    g.add(M(rbox(6, 9, 11, 0.15), paint('#f2efe4'), { at: [-L / 2 + 6, topH + 4.5, 0] }), M(rbox(6.4, 2.4, 11.4, 0.1), mapped(winTex(), 0.5), { at: [-L / 2 + 6, topH + 8.6, 0] }), M(cyl(0.8, 3, 12), paint('#27406b'), { at: [-L / 2 + 3.5, topH + 11, 0] }));
  } else {
    for (let i = 0; i < 4; i++) {
      const lw = L * (0.62 - i * 0.1), lh = 2.5;
      g.add(M(rbox(lw, lh, half * 1.8 - i * 0.7, 0.18), mapped(winTex(), 0.5), { at: [-L * 0.06 - i * 1.6, topH + lh / 2 + i * lh, 0], scale: [1, 1, 1] }));
      g.add(M(rbox(lw + 0.5, 0.25, half * 1.9 - i * 0.7, 0.05), matte('#e6e2d8', 0.6), { at: [-L * 0.06 - i * 1.6, topH + lh + i * lh, 0] }));
    }
    g.add(M(cyl(1.5, 4.5, 16), paint('#e8742a'), { at: [-L * 0.18, topH + 14, 0] }), M(cyl(1.55, 0.7, 16), paint('#17161c'), { at: [-L * 0.18, topH + 16.1, 0] }));
    g.add(M(rbox(3.4, 2, half * 1.4, 0.1), paint('#f2efe4'), { at: [L * 0.2, topH + 10.8, 0] }), M(cyl(0.1, 4, 6), steel(0.3), { at: [L * 0.2, topH + 13.5, 0] }));
    for (let i = 0; i < 4; i++) for (const z of [-1, 1]) g.add(M(rbox(2.2, 0.8, 0.9, 0.2), paint('#e8742a'), { at: [-L * 0.3 + i * 4.4, topH + 12.6, z * half * 0.95] }));
  }
  g.userData.floats = true;
  return g;
}

// ---------------------------------------------------------------- land blocks: concrete sides, a grass top
export function makeLandBlock(x0, x1, z0, z1, { top = 1.2, bottom = -5.5, grass = '#7a9650', seed = 3 } = {}) {
  const g = new THREE.Group(), w = x1 - x0, d = z1 - z0;
  g.add(M(new THREE.BoxGeometry(w, top - bottom, d), matte('#cfc8b6', 0.85), { at: [(x0 + x1) / 2, (top + bottom) / 2, (z0 + z1) / 2], cast: false }));
  const gt = grassTex(seed, grass, [Math.max(1, w / 14), Math.max(1, d / 14)]);
  g.add(M(new THREE.PlaneGeometry(w, d), mapped(gt, 0.95), { at: [(x0 + x1) / 2, top + 0.02, (z0 + z1) / 2], rot: [-Math.PI / 2, 0, 0], cast: false }));
  return g;
}

// ---------------------------------------------------------------- the gates: one instanced row, any angle
export const GW = 2.4, GL = 10, GT = 1.0, PITCH = 2.6;
export function makeGateRow(spots) {
  const n = spots.length, g = new THREE.Group();
  const parts = [
    [rbox(GW, GT, GL, 0.1).translate(0, 0, GL / 2), paint('#f0a21a', { roughness: 0.34 })],
    [new THREE.BoxGeometry(GW + 0.05, GT + 0.05, 0.5).translate(0, 0, GL * 0.34), paint('#b9650e')],
    [new THREE.BoxGeometry(GW + 0.05, GT + 0.05, 0.5).translate(0, 0, GL * 0.68), paint('#b9650e')],
    [new THREE.BoxGeometry(GW + 0.05, GT + 0.06, 0.4).translate(0, 0, GL - 0.2), matte('#2a2c34', 0.6)],
    [cyl(0.3, GW + 0.5, 12).rotateZ(Math.PI / 2), brass(0.25)],
  ];
  const meshes = parts.map(([geo, mat]) => {
    const im = new THREE.InstancedMesh(geo, mat, n);
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    g.add(im);
    return im;
  });
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  return {
    g, n,
    // theta: the tilt up from lying flat (radians); lift: metres above its place; vis: built yet?
    set(i, theta, lift = 0, vis = true) {
      const sp = spots[i];
      e.set(-theta, sp.yaw || 0, 0, 'YXZ'); q.setFromEuler(e);
      p.set(sp.x, sp.y + lift, sp.z); s.setScalar(vis ? 1 : 0.0001);
      m.compose(p, q, s);
      for (const im of meshes) im.setMatrixAt(i, m);
    },
    commit() { for (const im of meshes) im.instanceMatrix.needsUpdate = true; },
  };
}

// a sign with a number drawn on it, for the counter (a canvas texture redrawn from t: still a pure function of t)
export function makeCounter(label = 'GATES', w = 7, h = 3.4) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
  const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  let last = -1;
  const draw = (n) => {
    if (n === last) return; last = n;
    c.clearRect(0, 0, 512, 256);
    c.fillStyle = '#10182e'; c.beginPath(); c.roundRect(4, 4, 504, 248, 40); c.fill();
    c.strokeStyle = '#f2b24a'; c.lineWidth = 10; c.stroke();
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 150px Poppins, Arial Black, sans-serif'; c.fillText(String(n), 256, 160);
    c.fillStyle = '#f2b24a'; c.font = '800 54px Poppins, Arial Black, sans-serif'; c.fillText(label, 256, 228);
    tex.needsUpdate = true;
  };
  draw(0);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false, side: THREE.DoubleSide }));
  m.castShadow = false; m.userData.draw = draw;
  return m;
}

// ---------------------------------------------------------------- larger scatter and the dressing of a harbour land block
import { at, scatter, tufts, tree, lampPole } from '@kit/toy/parts.js';
export function rocks(area, n, seed, y = 0, size = 1, cols = ['#8b8678', '#a29c8b', '#77736a', '#b3ad9a']) {
  const r = rng(seed), [x0, z0, x1, z1] = area;
  return scatter(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, flatShading: true }), n, (i, d) => {
    const s = (0.5 + r() * 1.1) * size;
    d.position.set(x0 + r() * (x1 - x0), y + s * 0.3, z0 + r() * (z1 - z0));
    d.rotation.set(r() * 6, r() * 6, r() * 6);
    d.scale.set(s * (0.9 + r() * 0.6), s * 0.7, s * (0.9 + r() * 0.6));
  }, { cast: true, colors: cols });
}
export function grassBlades(area, n, seed, y) {
  const t = tufts(area, n, seed, null, ['#7d9a4e', '#6a8a44', '#8fa85a', '#5f7d40']);
  t.position.y = y; t.userData.floats = true; // an instanced sheet: its geometry sits at the origin
  return t;
}
const stack = (cols, seed) => { // a stack of shipping containers
  const R = rng(seed), g = new THREE.Group();
  for (let i = 0; i < 3; i++) for (let k = 0; k < 1 + Math.floor(R() * 3); k++) g.add(M(rbox(5.8, 2.4, 2.4, 0.05), paint(cols[Math.floor(R() * cols.length)], { roughness: 0.5 }), { at: [0, 1.2 + k * 2.4, i * 2.5] }));
  return g;
};
// side: +1 for the land on the +x side of a channel (the water is at x0), -1 for the -x side (the water is at x1)
export function dressLand(g, { x0, x1, z0, z1, top = 1.2, seed = 5, side = 1, lighthouseAt = null } = {}) {
  const R = rng(seed), wx = side > 0 ? x0 : x1, midx = (x0 + x1) / 2;
  g.add(rocks([wx - 3 * side, z0 + 4, wx + 2 * side, z1 - 4], 160, seed + 1, top - 0.3, 1.5)); // a rock apron along the water
  g.add(grassBlades([x0 + 2, z0 + 2, x1 - 2, z1 - 2], 7000, seed + 2, top));
  g.add(rocks([x0 + 2, z0 + 2, x1 - 2, z1 - 2], 40, seed + 4, top, 0.9));
  // a quay road beside the water with dashes and lamps
  g.add(M(new THREE.PlaneGeometry(8, z1 - z0 - 10), matte('#5d5e66', 0.85), { at: [wx + 9 * side, top + 0.06, (z0 + z1) / 2], rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (let z = z0 + 12; z < z1 - 8; z += 8) g.add(M(new THREE.PlaneGeometry(0.3, 3.2), matte('#efe8d0', 0.8), { at: [wx + 9 * side, top + 0.075, z], rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (let z = z0 + 20; z < z1 - 10; z += 24) { const lp = lampPole(7, true); at(lp, wx + 14 * side, top, z, side > 0 ? Math.PI : 0); lp.scale.setScalar(1.5); g.add(lp); }
  // sheds, a control building with a dish, containers, tanks, a crane and trees
  const sheds = [[20, 0.2, 14, 8, 5, '#cfd6d9', '#4a6a8a'], [34, -0.6, 16, 9, 6, '#e8d8b8', '#8f4a36'], [50, 0.1, 12, 8, 5, '#cfd6d9', '#2f6fa8']];
  sheds.forEach(([dx, rz, w, d, h, wall, roof], i) => { const s = makeShed({ w, d, h, wall, roof, dish: i === 0 }); at(s, wx + side * (dx + 14), top, z0 + 40 + i * 44 + R() * 8, side > 0 ? -Math.PI / 2 : Math.PI / 2); g.add(s); });
  for (let i = 0; i < 4; i++) { const c = stack(['#c93a35', '#2f6fa8', '#e8742a', '#2f7d5b', '#f0b83a'], seed + 10 + i); at(c, wx + side * (26 + (i % 2) * 7), top, z0 + 30 + i * 18, side > 0 ? 0 : Math.PI); g.add(c); }
  for (let i = 0; i < 3; i++) g.add(M(cyl(4, 7, 20), paint(i % 2 ? '#e9e4d8' : '#c93a35'), { at: [wx + side * 70, top + 3.5, z0 + 30 + i * 11] }), M(cyl(4.1, 0.4, 20), iron(0.4), { at: [wx + side * 70, top + 7.2, z0 + 30 + i * 11] }));
  const cr = makeCrane(16); at(cr, wx + side * 4.5, top, z0 + 60, side > 0 ? 0 : Math.PI); g.add(cr);
  const cr2 = makeCrane(14); at(cr2, wx + side * 4.5, top, z1 - 70, side > 0 ? 0 : Math.PI); g.add(cr2);
  for (let i = 0; i < 24; i++) { const tr = tree(7 + R() * 5, seed + 30 + i); at(tr, midx + (R() - 0.5) * (x1 - x0 - 20), top, z0 + 10 + R() * (z1 - z0 - 20), R() * 6); if (Math.abs(tr.position.x - wx) > 20) g.add(tr); }
  if (lighthouseAt) { const lh = makeLighthouse(24); at(lh, lighthouseAt[0], top, lighthouseAt[1], 0); g.add(lh); }
  return g;
}
