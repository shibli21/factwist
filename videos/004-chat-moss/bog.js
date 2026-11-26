// 004's bog kit: the ground of Chat Moss and everything that stands on it. Moss and heather ground, dark pools,
// heather clumps, cotton grass, birch scrub, the floating line (heather mat, gravel, sleepers, rails), and the works'
// dressing: survey pegs, planks, spades, a wheelbarrow, stacked turf, tar barrels, woven hurdles, heather bundles,
// a navvies' hut, a surveyor's level, signs. Every builder returns a group standing on y = 0.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, copper, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, tufts, forestHill, plankTex, signTex, rng } from '@kit/toy/parts.js';

export const MAT_H = 0.1, GRAVEL_H = 0.12, SLEEPER_H = 0.1, RAIL_H = 0.1;
export const RAIL_Y = MAT_H + GRAVEL_H + SLEEPER_H + RAIL_H; // top of the rails above the moss
export const GAUGE = 1.2; // between the rails (toy scale)

const cache = new Map();
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

// ---- ground --------------------------------------------------------------------
export function mossTex(seed = 1, repeat = [40, 40]) {
  return memo('moss' + seed + repeat, () => {
    const r = rng(seed), col = new THREE.Color();
    return canvasTex(1024, 1024, (c, w, h) => {
      c.fillStyle = '#6f6a3c'; c.fillRect(0, 0, w, h);
      const patches = ['#8c8644', '#5b6431', '#7a5636', '#6c4f56', '#44372a', '#96904e', '#5f4a40'];
      for (let i = 0; i < 520; i++) {
        col.set(patches[Math.floor(r() * patches.length)]).offsetHSL(0, (r() - 0.5) * 0.08, (r() - 0.5) * 0.06);
        c.fillStyle = `rgba(${(col.r * 255) | 0},${(col.g * 255) | 0},${(col.b * 255) | 0},${0.18 + r() * 0.3})`;
        const x = r() * w, y = r() * h;
        for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { c.beginPath(); c.ellipse(x + dx, y + dy, 18 + r() * 70, 12 + r() * 46, r() * 3, 0, 6.283); c.fill(); }
      }
      for (let i = 0; i < 9000; i++) { // speckle: moss heads, heather sprigs, peat crumbs
        col.set(patches[Math.floor(r() * patches.length)]).offsetHSL(0, 0, (r() - 0.4) * 0.16);
        c.fillStyle = '#' + col.getHexString();
        c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4);
      }
    }, { repeat });
  });
}
export function bogGround(w = 900, d = 700, seed = 1) {
  return M(new THREE.PlaneGeometry(w, d), mapped(mossTex(seed, [w / 9, d / 9]), 0.95), { rot: [-Math.PI / 2, 0, 0], cast: false });
}
// Dark still pools that mirror the sky. area: [x0, z0, x1, z1]; keep(x, z) may exclude spots.
const poolMat = () => memo('pool', () => new THREE.MeshPhysicalMaterial({ color: '#232b2c', roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.7 }));
const rimMat = () => memo('poolrim', () => matte('#3a2e24', 0.9));
export function pools(area, n = 20, seed = 1, keep = null, size = [0.8, 3.2]) {
  const r = rng(seed), g = new THREE.Group(), [x0, z0, x1, z1] = area;
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
    if (keep && !keep(x, z)) continue;
    const R = size[0] + r() * (size[1] - size[0]), s = new THREE.Shape(), k = 11;
    const rad = Array.from({ length: k }, () => R * (0.7 + r() * 0.5));
    for (let j = 0; j <= k; j++) { const a = (j / k) * 6.283, rr = rad[j % k]; j ? s.lineTo(Math.cos(a) * rr * 1.5, Math.sin(a) * rr) : s.moveTo(rr * 1.5, 0); }
    const geo = new THREE.ShapeGeometry(s, 3);
    const rot = r() * 3;
    g.add(M(geo, rimMat(), { at: [x, 0.006, z], rot: [-Math.PI / 2, 0, rot], scale: [1.12, 1.12, 1], cast: false }));
    g.add(M(geo, poolMat(), { at: [x, 0.012, z], rot: [-Math.PI / 2, 0, rot], cast: false }));
  }
  return g;
}
// Low rounded heather and moss hummocks.
export function heather(area, n = 2000, seed = 1, keep = null, scale = 1) {
  const r = rng(seed), [x0, z0, x1, z1] = area;
  return scatter(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, flatShading: true }), n, (i, d) => {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), s = (0.07 + r() * r() * 0.26) * scale;
    if (keep && !keep(x, z)) return false;
    d.position.set(x, s * 0.25, z);
    d.rotation.y = r() * 6;
    d.scale.set(s * (1 + r() * 0.6), s * (0.45 + r() * 0.35), s * (1 + r() * 0.5));
  }, { colors: ['#6b4a58', '#7c5a62', '#5a4a36', '#86685a', '#56602e', '#74703a', '#5f3f4a'] });
}
// Cotton grass: pale seed heads on short stalks, over grass tufts.
export function cotton(area, n = 600, seed = 1, keep = null) {
  const r = rng(seed), [x0, z0, x1, z1] = area, pts = [];
  for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (!keep || keep(x, z)) pts.push([x, z, 0.28 + r() * 0.18]); }
  const g = new THREE.Group();
  g.add(scatter(new THREE.SphereGeometry(0.045, 6, 5), matte('#f4f1e6', 0.9), pts.length, (i, d) => { d.position.set(pts[i][0], pts[i][2], pts[i][1]); d.scale.set(1, 1.3, 1); }));
  g.add(scatter(cyl(0.006, 1, 4), matte('#9a9a5a', 0.9), pts.length, (i, d) => { d.position.set(pts[i][0], pts[i][2] / 2, pts[i][1]); d.scale.set(1, pts[i][2], 1); }));
  g.add(tufts(area, Math.round(n * 1.6), seed + 3, keep, ['#9a9450', '#7f7a3e', '#a8a058', '#6f7038']));
  return g;
}
const birchTex = () => memo('birch', () => {
  const r = rng(5);
  return canvasTex(128, 256, (c, w, h) => {
    c.fillStyle = '#ebe7dc'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(40,34,36,${0.5 + r() * 0.4})`; c.fillRect(r() * w, r() * h, 6 + r() * 30, 2 + r() * 4); }
  });
});
// A small birch: white trunk with dark marks, yellow-green crown.
export function birch(hgt = 4, seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  g.add(M(cyl(0.09, hgt * 0.75, 8, 0.05), mapped(birchTex(), 0.7), { at: [0, hgt * 0.375, 0] }));
  for (let i = 0; i < 6; i++) {
    const s = hgt * (0.13 + r() * 0.08);
    g.add(M(new THREE.IcosahedronGeometry(s, 1), new THREE.MeshStandardMaterial({ color: ['#a2a64e', '#8e9a46', '#b6ac5a', '#7d8a40'][i % 4], roughness: 1, flatShading: true }), { at: [(r() - 0.5) * hgt * 0.3, hgt * (0.62 + r() * 0.3), (r() - 0.5) * hgt * 0.3] }));
  }
  return g;
}
// The far layer: a low wooded rise in the haze.
export function farBelt(w = 300, seed = 1) {
  return forestHill({ w, h: 14, d: 80, trees: 16000, seed, size: 0.32, base: '#3d5232' });
}

// ---- the floating line ------------------------------------------------------------
export const gravelTex = () => memo('gravel', () => {
  const r = rng(12);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#8b8378'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const v = 90 + r() * 90; c.fillStyle = `rgb(${v},${v - 6},${v - 14})`; c.beginPath(); c.ellipse(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3, r() * 3, 0, 6.283); c.fill(); }
  }, { repeat: [8, 1] });
});
export const matTex = () => memo('mattex', () => {
  const r = rng(13);
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#5a4038'; c.fillRect(0, 0, w, h);
    c.lineCap = 'round';
    for (let i = 0; i < 900; i++) { // twigs of heather and brushwood
      const x = r() * w, y = r() * h, a = (r() - 0.5) * 1.2, l = 10 + r() * 30;
      c.strokeStyle = ['#7a5a4a', '#8a6a52', '#4a3430', '#6e5060', '#9a7a5a'][i % 5]; c.lineWidth = 1.5 + r() * 2.5;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
  }, { repeat: [6, 1] });
});
export const sleeperMat = () => memo('sleeper', () => mapped(plankTex('#6a4e38', 21, 1), 0.85));
export const railMat = () => memo('rail', () => new THREE.MeshStandardMaterial({ color: '#4a4650', roughness: 0.32, metalness: 0.85 }));
// The line from x = 0 to x = len along +x, centred on z = 0: the heather-and-brushwood mat, a gravel bed, cross
// sleepers and two iron rails on chairs. Rail tops at RAIL_Y.
export function floatLine(len = 100, { mat = true, matW = 3.4, seed = 1 } = {}) {
  const g = new THREE.Group();
  if (mat) {
    const t = matTex().clone(); t.needsUpdate = true; t.repeat.set(len / 2.4, 1);
    g.add(M(rbox(len, MAT_H, matW, 0.04), mapped(t, 0.95), { at: [len / 2, MAT_H / 2 - 0.02, 0] }));
  }
  const gt = gravelTex().clone(); gt.needsUpdate = true; gt.repeat.set(len / 3, 1);
  g.add(M(rbox(len, GRAVEL_H, 2.5, 0.05), mapped(gt, 0.95), { at: [len / 2, MAT_H + GRAVEL_H / 2 - 0.02, 0] }));
  const n = Math.floor(len / 0.85);
  g.add(scatter(rbox(0.24, SLEEPER_H, 1.9, 0.02), sleeperMat(), n, (i, d) => { d.position.set(0.4 + i * 0.85, MAT_H + GRAVEL_H + SLEEPER_H / 2 - 0.01, 0); d.rotation.y = ((i * 37) % 7 - 3) * 0.006; }, { cast: true }));
  g.add(scatter(rbox(0.16, 0.05, 0.12, 0.01), iron(0.5), n * 2, (i, d) => { d.position.set(0.4 + Math.floor(i / 2) * 0.85, MAT_H + GRAVEL_H + SLEEPER_H + 0.015, (i % 2 ? 1 : -1) * GAUGE / 2); }, { cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(len, RAIL_H, 0.07, 0.015), railMat(), { at: [len / 2, RAIL_Y - RAIL_H / 2, s * GAUGE / 2] }));
  return g;
}

// ---- dressing ----------------------------------------------------------------------
export function peg(flag = '#e3b23a', h = 1.1) {
  const g = G(M(rbox(0.05, h, 0.05, 0.01), matte('#c9a874', 0.8), { at: [0, h / 2 - 0.15, 0] }));
  const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0.3, -0.08); f.lineTo(0, -0.18); f.closePath();
  g.add(M(new THREE.ShapeGeometry(f), matte(flag, 0.7, { side: THREE.DoubleSide }), { at: [0.025, h - 0.18, 0], cast: false }));
  return g;
}
export function plank(len = 3, w = 0.32) {
  return M(rbox(len, 0.05, w, 0.012), mapped(plankTex('#9a7a52', 31, 1), 0.85), { at: [0, 0.025, 0] });
}
export function spade(lean = 0.2) {
  const g = new THREE.Group();
  g.add(M(cyl(0.022, 0.9, 8), matte('#9a6a3e', 0.7), { at: [0, 0.75, 0] }));
  g.add(M(rbox(0.22, 0.05, 0.04, 0.01), matte('#9a6a3e', 0.7), { at: [0, 1.2, 0] }));
  g.add(M(rbox(0.2, 0.3, 0.02, 0.01), steel(0.35), { at: [0, 0.2, 0] }));
  g.rotation.z = lean;
  return g;
}
// held tools carry the ink line, like the people
export function heldSpade() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.02, 0.95, 8), matte('#9a6a3e', 0.7)), 0.01));
  g.add(ink(M(rbox(0.19, 0.27, 0.02, 0.01), steel(0.35), { at: [0, -0.6, 0] }), 0.01));
  return g;
}
export function wheelbarrow(color = '#b5463c') {
  const g = new THREE.Group();
  const tray = M(lathe([[0.05, 0], [0.42, 0.02], [0.5, 0.3]], 4), paint(color, { roughness: 0.5, side: THREE.DoubleSide }), { at: [0, 0.38, 0], rot: [0, Math.PI / 4, 0], scale: [1.3, 1, 0.9] });
  g.add(tray);
  g.add(M(new THREE.TorusGeometry(0.18, 0.04, 8, 18), matte('#2a2420', 0.8), { at: [0.62, 0.18, 0] }));
  g.add(M(cyl(0.03, 0.12, 10), brass(0.3), { at: [0.62, 0.18, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(pipe([[0.62, 0.18, s * 0.05], [0.1, 0.42, s * 0.28], [-0.75, 0.52, s * 0.3]], 0.025, 6, 12), matte('#8a6a42', 0.8)));
    g.add(M(cyl(0.022, 0.38, 6), matte('#8a6a42', 0.8), { at: [-0.25, 0.2, s * 0.25] }));
  }
  return g;
}
// Cut peat drying in a stack: dark bricks of turf.
export function turfStack(rows = 4, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), mats = ['#3e2e24', '#4a3628', '#352820'].map((c) => matte(c, 0.95));
  for (let y = 0; y < rows; y++) for (let i = 0; i < rows - y + 2; i++) {
    g.add(M(rbox(0.36, 0.13, 0.2, 0.03), mats[Math.floor(r() * 3)], { at: [(i - (rows - y + 1) / 2) * 0.38 + (r() - 0.5) * 0.04, 0.065 + y * 0.13, (r() - 0.5) * 0.04], rot: [0, (r() - 0.5) * 0.2 + (y % 2) * 0.05, 0] }));
  }
  return g;
}
// Empty tar barrel (the drains were lined with them): black, iron hoops, a tar drip.
export function tarBarrel(lying = false) {
  const g = new THREE.Group(), h = 0.85, rr = 0.3;
  const body = M(lathe([[0, 0], [rr * 0.86, 0], [rr, h * 0.5], [rr * 0.86, h], [0, h]], 24), paint('#211d22', { roughness: 0.3 }));
  g.add(body);
  for (const y of [0.08, 0.28, h - 0.28, h - 0.08]) g.add(M(new THREE.TorusGeometry(rr * (0.9 + 0.1 * Math.sin((y / h) * Math.PI)), 0.016, 6, 24), iron(0.45), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  if (lying) { g.rotation.z = Math.PI / 2; g.position.y = rr; }
  return G(g);
}
const hurdleTex = () => memo('hurdle', () => canvasTex(256, 128, (c, w, h) => {
  c.fillStyle = '#4a3a2a'; c.fillRect(0, 0, w, h);
  c.lineWidth = 7; c.lineCap = 'round';
  for (let y = 8; y < h; y += 13) for (let x = 0; x < w; x += 32) { // woven over and under the stakes
    c.strokeStyle = ((x / 32 + y / 13) | 0) % 2 ? '#a07c52' : '#8a6a46';
    c.beginPath(); c.moveTo(x, y + 3); c.quadraticCurveTo(x + 16, y - 3, x + 32, y + 3); c.stroke();
  }
  c.strokeStyle = '#6a4a30'; c.lineWidth = 9;
  for (let x = 16; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
}));
// A woven hurdle (a wattle gate of hazel rods), lying flat, about 2.6 by 1.2.
export function hurdle(w = 2.6, d = 1.2) {
  const g = new THREE.Group();
  g.add(M(rbox(w, 0.06, d, 0.02), mapped(hurdleTex(), 0.9), { at: [0, 0.03, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.035, d + 0.1, 6), matte('#6a4a30', 0.85), { at: [s * w / 2, 0.04, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
// A bound bundle of heather and brushwood.
export function heatherBundle(seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  for (let i = 0; i < 18; i++) g.add(M(cyl(0.018, 1.1, 4), matte(['#6e5060', '#7a5a4a', '#5a4038'][i % 3], 0.9), { at: [(r() - 0.5) * 0.08, 0.16 + (r() - 0.5) * 0.16, (r() - 0.5) * 0.2], rot: [0, 0, Math.PI / 2 + (r() - 0.5) * 0.2] }));
  for (const x of [-0.25, 0.25]) g.add(M(new THREE.TorusGeometry(0.17, 0.02, 6, 16), matte('#c9a874', 0.8), { at: [x, 0.16, 0], rot: [0, Math.PI / 2, 0] }));
  return g;
}
// The navvies' hut: plank walls, a turf roof, a stovepipe, a door.
export function hut(seed = 1) {
  const g = new THREE.Group(), wall = mapped(plankTex('#8a6c4c', seed, 8, [1, 1]), 0.9);
  g.add(M(rbox(3.2, 2.0, 2.4, 0.04), wall, { at: [0, 1.0, 0] }));
  const roof = new THREE.Shape(); roof.moveTo(-1.9, 0); roof.lineTo(0, 1.1); roof.lineTo(1.9, 0); roof.closePath();
  const rg = new THREE.ExtrudeGeometry(roof, { depth: 2.8, bevelEnabled: false }); rg.translate(0, 0, -1.4);
  g.add(M(rg, matte('#4a5a2e', 0.95), { at: [0, 2.0, 0] }));
  g.add(M(rbox(0.8, 1.5, 0.06, 0.02), matte('#5a3a24', 0.8), { at: [0.6, 0.75, 1.22] }), M(new THREE.SphereGeometry(0.04, 8, 6), brass(0.3), { at: [0.9, 0.8, 1.27] }));
  g.add(M(rbox(0.6, 0.5, 0.06, 0.02), new THREE.MeshStandardMaterial({ color: '#2a2430', emissive: '#ffcf8a', emissiveIntensity: 0.25 }), { at: [-0.8, 1.2, 1.22] }));
  g.add(M(cyl(0.09, 1.4, 10), iron(0.5), { at: [-1.0, 3.0, -0.4] }), M(cyl(0.13, 0.12, 10), iron(0.5), { at: [-1.0, 3.7, -0.4] }));
  return g;
}
// The surveyor's level on its tripod: a brass telescope.
export function levelTripod() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.283; g.add(M(pipe([[0, 1.3, 0], [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45]], 0.02, 6, 4), matte('#9a6a3e', 0.7))); }
  g.add(M(cyl(0.1, 0.05, 16), brass(0.25), { at: [0, 1.33, 0] }));
  g.add(M(cyl(0.045, 0.6, 14, 0.035), brass(0.18), { at: [0, 1.43, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(cyl(0.05, 0.04, 14), steel(0.2), { at: [0.3, 1.43, 0], rot: [0, 0, Math.PI / 2] }));
  return g;
}
// A painted sign board on two posts. lines as for signTex.
export function signBoard(lines, { w = 2.2, h = 0.8, post = 1.6, bg = '#efe6d0', fg = '#2a2430', lean = 0 } = {}) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) g.add(M(rbox(0.08, post + h, 0.08, 0.01), matte('#6a4e38', 0.85), { at: [s * (w / 2 - 0.15), (post + h) / 2 - 0.2, 0] }));
  g.add(M(rbox(w, h, 0.06, 0.015), matte('#6a4e38', 0.85), { at: [0, post + h / 2 - 0.2, -0.01] }));
  g.add(M(new THREE.PlaneGeometry(w - 0.1, h - 0.1), mapped(signTex(lines, { w: 1024, h: Math.round((1024 * h) / w), bg, fg, border: fg }), 0.7), { at: [0, post + h / 2 - 0.2, 0.025], cast: false }));
  g.rotation.z = lean;
  return g;
}
// A wooden tip wagon on four small iron wheels; userData.body is the box that tips (pivot at its front edge, +x).
export function tipWagon(color = '#8a5a3a') {
  const g = new THREE.Group(), wood = mapped(plankTex(color, 41, 4), 0.85);
  for (const x of [-0.45, 0.45]) for (const z of [-0.6, 0.6]) {
    g.add(M(cyl(0.2, 0.08, 14), iron(0.4), { at: [x, RAIL_Y + 0.2, z], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(cyl(0.06, 0.1, 10), brass(0.3), { at: [x, RAIL_Y + 0.2, z * 1.08], rot: [Math.PI / 2, 0, 0] }));
  }
  g.add(M(rbox(1.5, 0.12, 1.1, 0.02), iron(0.5), { at: [0, RAIL_Y + 0.34, 0] }));
  const pivot = new THREE.Group();
  pivot.position.set(0.7, RAIL_Y + 0.42, 0);
  g.add(pivot);
  const box = new THREE.Group();
  box.position.set(-0.7, 0, 0);
  pivot.add(box);
  box.add(M(rbox(1.5, 0.08, 1.2, 0.02), wood, { at: [0, 0.04, 0] }));
  for (const s of [-1, 1]) box.add(M(rbox(1.5, 0.5, 0.07, 0.02), wood, { at: [0, 0.3, s * 0.6] }), M(rbox(0.07, 0.5, 1.2, 0.02), wood, { at: [s * 0.74, 0.3, 0] }));
  for (const s of [-1, 1]) box.add(M(rbox(1.56, 0.06, 0.09, 0.01), iron(0.45), { at: [0, 0.52, s * 0.6] }));
  g.userData = { pivot, box };
  return g;
}
// A lumpy heap of peat spoil (a wagon load). Origin at its base centre.
export function spoil(seed = 1, s = 1) {
  const r = rng(seed), g = new THREE.Group(), mats = ['#4a3628', '#3e2e24', '#5a4430'].map((c) => matte(c, 0.95));
  for (let i = 0; i < 9; i++) g.add(M(new THREE.IcosahedronGeometry(0.28 * s * (0.7 + r() * 0.5), 1), mats[i % 3], { at: [(r() - 0.5) * 0.8 * s, 0.12 * s + r() * 0.2 * s, (r() - 0.5) * 0.7 * s], scale: [1.2, 0.7, 1] }));
  return g;
}
