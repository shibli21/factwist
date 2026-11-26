// 015: small props. Street furniture for 1978 Lexington Avenue (lamp posts, traffic lights, a phone booth, a news-stand,
// hydrants, benches, planters, trash cans, a mailbox, corner signs) and the things people hold or use (a telephone
// handset, a folder, a notebook, a welding torch, a welding machine, a work lamp, gas bottles, a plywood enclosure,
// a notice). Everything is geometry and canvas textures made in code. Held props carry the ink line.
import * as THREE from 'three';
import { paint, matte, mapped, steel, metal, brass, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, plankTex, rng, signTex } from '@kit/toy/parts.js';

export const FONT = '800 {s}px Poppins, "Arial Black", sans-serif';
const cache = new Map();
const once = (k, f) => cache.get(k) || (cache.set(k, f()), cache.get(k));
export const textTex = (lines, o = {}) => once('tt' + JSON.stringify(lines) + JSON.stringify(o), () => signTex(lines, { font: 'Poppins, "Arial Black", sans-serif', ...o }));

// ---- street -------------------------------------------------------------------------------------------------
export function lampPost(h = 7.5) {
  const g = new THREE.Group(), m = paint('#3c4a46', { roughness: 0.4 });
  g.add(M(cyl(0.16, 0.8, 12, 0.22), m, { at: [0, 0.4, 0] }), M(cyl(0.08, h, 10, 0.11), m, { at: [0, h / 2, 0] }));
  g.add(M(pipe([[0, h - 0.2, 0], [0, h + 0.3, 0.5], [0, h + 0.2, 1.6]], 0.06, 8, 20), m));
  g.add(M(rbox(0.4, 0.18, 0.7, 0.05), m, { at: [0, h + 0.12, 1.75] }), M(rbox(0.3, 0.06, 0.55, 0.03), glow('#fff1cc', 1.4), { at: [0, h + 0.02, 1.75], cast: false }));
  return g;
}
export function trafficLight(on = 'green') {
  const g = new THREE.Group(), m = paint('#2f3a34', { roughness: 0.4 });
  g.add(M(cyl(0.1, 3.4, 10), m, { at: [0, 1.7, 0] }));
  const head = G(M(rbox(0.42, 1.2, 0.36, 0.06), paint('#e2b23a', { roughness: 0.35 })));
  ['red', 'amber', 'green'].forEach((c, i) => {
    const col = { red: '#ff4a3a', amber: '#ffb03a', green: '#4af08a' }[c];
    head.add(M(new THREE.CircleGeometry(0.12, 16), c === on ? glow(col, 2.2) : matte('#2a2530', 0.4), { at: [0, 0.36 - i * 0.36, 0.185], cast: false }));
    head.add(M(rbox(0.3, 0.05, 0.16, 0.02), paint('#e2b23a'), { at: [0, 0.5 - i * 0.36, 0.25] }));
  });
  head.position.y = 3.9;
  g.add(head);
  return g;
}
// green corner sign on a post: two blades at right angles
export function cornerSign(a = 'LEXINGTON AV', b = 'E 53 ST') {
  const g = new THREE.Group(), m = paint('#2f3a34');
  g.add(M(cyl(0.06, 3.4, 8), m, { at: [0, 1.7, 0] }));
  const blade = (t, y, ry) => { const s = M(rbox(1.6, 0.34, 0.04, 0.02), new THREE.MeshStandardMaterial({ map: textTex([t], { w: 512, h: 110, bg: '#1f6a46', fg: '#f4f1e6', border: null, pad: 0.1 }), roughness: 0.4 }), { at: [0, y, 0] }); const p = new THREE.Group(); p.add(s); p.rotation.y = ry; s.position.x = 0.8; return p; };
  g.add(blade(a, 3.25, 0), blade(b, 2.85, Math.PI / 2));
  return g;
}
export function hydrant(color = '#c9302c') {
  const m = paint(color, { roughness: 0.32 });
  const g = G(M(lathe([[0, 0], [0.2, 0], [0.2, 0.08], [0.15, 0.1], [0.15, 0.6], [0.17, 0.62], [0.17, 0.68], [0.1, 0.8], [0.04, 0.85], [0, 0.85]], 16), m));
  for (const s of [-1, 1]) g.add(M(cyl(0.06, 0.12, 10), m, { at: [s * 0.2, 0.5, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(cyl(0.07, 0.1, 10), brass(0.3), { at: [0, 0.48, 0.18], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
export function mailbox() {
  const m = paint('#2f5f9e', { roughness: 0.35 });
  const g = G(M(rbox(0.5, 0.9, 0.5, 0.06), m, { at: [0, 0.75, 0] }), M(cyl(0.25, 0.5, 16, 0.25), m, { at: [0, 1.2, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.5] }));
  g.add(M(rbox(0.34, 0.06, 0.04, 0.01), matte('#1c1a20'), { at: [0, 1.05, 0.26] }));
  for (const x of [-0.2, 0.2]) for (const z of [-0.2, 0.2]) g.add(M(cyl(0.03, 0.3, 6), matte('#22202a'), { at: [x, 0.15, z] }));
  return g;
}
export function trashCan() {
  const m = paint('#3f5a4c', { roughness: 0.5 });
  const g = G(M(lathe([[0, 0], [0.26, 0], [0.3, 0.9], [0, 0.9]], 18), m));
  for (const y of [0.25, 0.6]) g.add(M(new THREE.TorusGeometry(0.29, 0.015, 6, 20), steel(0.4), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
export function bench(len = 2) {
  const g = new THREE.Group(), w = plankTex('#9a6a3c', 3, 4), mat = mapped(w, 0.6), iron = paint('#26282e', { roughness: 0.4 });
  for (let i = 0; i < 3; i++) g.add(M(rbox(len, 0.05, 0.13, 0.015), mat, { at: [0, 0.46, -0.14 + i * 0.14] }));
  for (let i = 0; i < 2; i++) g.add(M(rbox(len, 0.12, 0.04, 0.015), mat, { at: [0, 0.68 + i * 0.16, -0.27], rot: [-0.18, 0, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.06, 0.45, 0.5, 0.02), iron, { at: [s * (len / 2 - 0.15), 0.23, -0.04] }), M(rbox(0.06, 0.5, 0.06, 0.02), iron, { at: [s * (len / 2 - 0.15), 0.7, -0.27] }));
  return g;
}
export function planter(seed = 1, hgt = 4.5) {
  const r = rng(seed), g = new THREE.Group();
  g.add(M(rbox(1.6, 0.55, 1.6, 0.06), matte('#8f8a8e', 0.7), { at: [0, 0.28, 0] }));
  g.add(M(cyl(0.12, hgt * 0.55, 8, 0.08), matte('#5a4434', 0.9), { at: [0, hgt * 0.3, 0] }));
  const greens = ['#5d8a44', '#6f9a4a', '#4f7a3c'];
  for (let i = 0; i < 6; i++) g.add(M(new THREE.IcosahedronGeometry(hgt * (0.17 + r() * 0.08), 1), new THREE.MeshStandardMaterial({ color: greens[i % 3], roughness: 1, flatShading: true }), { at: [(r() - 0.5) * hgt * 0.3, hgt * (0.62 + r() * 0.28), (r() - 0.5) * hgt * 0.3] }));
  return g;
}
export function flagPole(h = 9, color = '#2f5f9e') {
  const g = G(M(cyl(0.06, h, 8), steel(0.2), { at: [0, h / 2, 0] }), M(new THREE.SphereGeometry(0.12, 10, 8), brass(0.2), { at: [0, h + 0.1, 0] }));
  const flag = M(new THREE.PlaneGeometry(1.8, 1.1, 8, 1), new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide }), { at: [0.95, h - 0.7, 0] });
  const p = flag.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3) * 0.12);
  flag.geometry.computeVertexNormals();
  g.add(flag);
  return g;
}
// a glass phone booth with a coin phone and a hanging handset cord
export function phoneBooth() {
  const g = new THREE.Group(), fr = paint('#9aa2ad', { roughness: 0.3, metalness: 0.5 });
  for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) g.add(M(rbox(0.07, 2.3, 0.07, 0.02), fr, { at: [x, 1.15, z] }));
  g.add(M(rbox(1.15, 0.3, 1.15, 0.05), fr, { at: [0, 2.4, 0] }));
  g.add(M(new THREE.PlaneGeometry(1.0, 0.24), new THREE.MeshBasicMaterial({ map: textTex(['TELEPHONE'], { w: 512, h: 128, bg: '#f4f1e6', fg: '#2f5f9e', border: null }) }), { at: [0, 2.4, 0.58], cast: false }));
  for (const [x, z, ry] of [[0, -0.5, 0], [-0.5, 0, Math.PI / 2], [0.5, 0, Math.PI / 2]]) g.add(M(new THREE.PlaneGeometry(0.95, 1.6), glass('#cfe4ee', 0.28), { at: [x, 1.3, z], rot: [0, ry, 0], cast: false }));
  const phone = G(M(rbox(0.26, 0.42, 0.14, 0.03), steel(0.3)), M(rbox(0.16, 0.12, 0.02, 0.01), matte('#22202a'), { at: [0, 0.06, 0.075] }));
  phone.position.set(0, 1.45, -0.42);
  g.add(phone);
  g.userData.cradle = [0.1, 1.52, -0.32];
  return g;
}
// the news-stand: a green wooden kiosk with racks and a hand-lettered strike notice; papers can be shown or not
export function newsStand() {
  const g = new THREE.Group(), wd = paint('#2f6a4c', { roughness: 0.45 }), tr = paint('#e2d6bc', { roughness: 0.5 });
  g.add(M(rbox(2.8, 2.3, 1.6, 0.06), wd, { at: [0, 1.15, 0] }), M(rbox(3.2, 0.2, 2.0, 0.05), tr, { at: [0, 2.4, 0.1] }));
  g.add(M(rbox(3.0, 0.5, 0.04, 0.02), new THREE.MeshStandardMaterial({ map: textTex(['NEWS'], { w: 512, h: 96, bg: '#c44140', fg: '#f4f1e6', border: null }) }), { at: [0, 2.15, 0.82] }));
  // the open counter with empty racks
  g.add(M(rbox(2.4, 1.0, 0.05, 0.02), matte('#1d2420', 0.8), { at: [0, 1.45, 0.79] }));
  for (const y of [0.55, 0.85]) g.add(M(rbox(2.6, 0.04, 0.3, 0.01), tr, { at: [0, y, 0.95], rot: [0.3, 0, 0] }));
  const notice = M(new THREE.PlaneGeometry(1.2, 0.8), new THREE.MeshStandardMaterial({ map: textTex(['NO PAPERS', 'STRIKE'], { w: 512, h: 340, bg: '#f4efe0', fg: '#b3262a', border: '#2a2430' }), roughness: 0.8 }), { at: [0.55, 1.45, 0.83], rot: [0, 0, 0.05], cast: false });
  g.add(notice);
  // magazines only (the papers are on strike)
  const cols = ['#f0b83a', '#2f6fb0', '#c44140', '#7a3b6c', '#2f8a4c'];
  for (let i = 0; i < 6; i++) g.add(M(rbox(0.26, 0.34, 0.02, 0.005), matte(cols[i % 5], 0.6), { at: [-1.05 + i * 0.2, 0.7, 1.02], rot: [-0.3, 0, (i % 2 ? 0.05 : -0.04)], cast: false }));
  g.userData.notice = [0.55, 1.6, 0.9];
  return g;
}
// bundled stacks of unsold old papers, tied with string
export function paperBundle(seed = 1) {
  const r = rng(seed);
  const g = G(M(rbox(0.5, 0.3, 0.36, 0.02), matte('#e6dfcd', 0.85), { at: [0, 0.15, 0] }));
  g.add(M(rbox(0.52, 0.012, 0.04, 0.004), matte('#a87c4a', 0.8), { at: [0, 0.3, 0] }), M(rbox(0.04, 0.012, 0.38, 0.004), matte('#a87c4a', 0.8), { at: [0, 0.3, 0] }));
  g.rotation.y = (r() - 0.5) * 0.4;
  return g;
}

// ---- held ---------------------------------------------------------------------------------------------------
export function handset() {
  const bk = paint('#16151a', { roughness: 0.18 }), g = new THREE.Group();
  g.add(ink(M(pipe([[0, -0.1, 0], [0.02, -0.05, 0], [0.02, 0.05, 0], [0, 0.1, 0]], 0.017, 10, 20), bk), 0.008));
  for (const s of [-1, 1]) g.add(ink(M(cyl(0.034, 0.03, 14), bk, { at: [0.02, s * 0.105, 0], rot: [0, 0, Math.PI / 2] }), 0.008));
  return g;
}
export function folder(color = '#b3262a') {
  const g = G(ink(M(rbox(0.25, 0.33, 0.025, 0.008), matte(color, 0.6)), 0.01));
  g.add(M(new THREE.PlaneGeometry(0.16, 0.06), new THREE.MeshBasicMaterial({ map: textTex(['CONFIDENTIAL'], { w: 256, h: 96, bg: '#f4efe0', fg: '#2a2430', border: null }) }), { at: [0, 0.08, 0.014], cast: false }));
  return g;
}
export function notebook() {
  return G(ink(M(rbox(0.16, 0.22, 0.02, 0.006), matte('#2f6fb0', 0.6)), 0.01), M(rbox(0.15, 0.21, 0.022, 0.004), matte('#f4efe0', 0.8), { at: [0.006, 0, 0] }));
}
export function torch() {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.05, 0.2, 0.05, 0.015), matte('#2a2530', 0.6)), 0.008));
  g.add(ink(M(cyl(0.012, 0.16, 8), steel(0.3), { at: [0, 0.17, 0.02], rot: [0.4, 0, 0] }), 0.006));
  g.userData.tip = [0, 0.24, 0.05];
  return g;
}
export function cageLamp(h = 1.9) {
  const g = new THREE.Group(), m = paint('#e2a52c', { roughness: 0.4 });
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; g.add(M(cyl(0.015, 0.7, 6), matte('#22202a'), { at: [Math.cos(a) * 0.25, 0.3, Math.sin(a) * 0.25], rot: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5] })); }
  g.add(M(cyl(0.025, h, 8), steel(0.3), { at: [0, h / 2, 0] }));
  const head = G(M(cyl(0.12, 0.22, 14, 0.2), m, { rot: [Math.PI / 2, 0, 0] }), M(new THREE.CircleGeometry(0.17, 16), glow('#fff4d6', 3), { at: [0, 0, 0.115], cast: false }));
  head.position.y = h;
  head.rotation.x = 0.5;
  g.add(head);
  g.userData.head = head;
  return g;
}
export function weldingMachine() {
  const g = new THREE.Group(), m = paint('#3a6ea8', { roughness: 0.35 });
  g.add(M(rbox(0.7, 0.75, 0.5, 0.05), m, { at: [0, 0.55, 0] }));
  g.add(M(rbox(0.5, 0.25, 0.02, 0.02), matte('#1c1a20', 0.5), { at: [0, 0.75, 0.26] }));
  for (const x of [-0.12, 0.12]) g.add(M(cyl(0.05, 0.05, 14), steel(0.3), { at: [x, 0.75, 0.28], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.CircleGeometry(0.04, 10), glow('#ff5a3a', 2), { at: [0.22, 0.86, 0.265], cast: false }));
  for (const x of [-0.28, 0.28]) g.add(M(new THREE.TorusGeometry(0.1, 0.04, 8, 14), matte('#1c1b20', 0.8), { at: [x, 0.1, 0.18], rot: [0, Math.PI / 2, 0] }));
  g.add(M(pipe([[-0.3, 0.9, -0.2], [-0.3, 1.25, -0.2], [0.3, 1.25, -0.2], [0.3, 0.9, -0.2]], 0.02, 6, 20), steel(0.3)));
  return g;
}
export function gasBottles() {
  const g = new THREE.Group();
  [['#2f6a4c', -0.17], ['#c44140', 0.17]].forEach(([c, x]) => {
    g.add(M(lathe([[0, 0], [0.14, 0], [0.14, 1.15], [0.1, 1.27], [0.04, 1.3], [0, 1.3]], 18), paint(c, { roughness: 0.3 }), { at: [x, 0.08, 0] }));
    g.add(M(cyl(0.025, 0.1, 8), brass(0.25), { at: [x, 1.42, 0] }));
  });
  g.add(M(rbox(0.7, 0.06, 0.4, 0.02), paint('#2a2530'), { at: [0, 0.05, 0] }), M(pipe([[0, 0.05, -0.18], [0, 1.0, -0.2], [0, 1.1, -0.1]], 0.02, 6, 20), paint('#2a2530')));
  return g;
}
// cables on the floor between two points (a gentle snake)
export function cable(a, b, r = 0.02, color = '#1c1a20', seed = 1) {
  const q = rng(seed), pts = [];
  for (let i = 0; i <= 8; i++) { const k = i / 8; pts.push([a[0] + (b[0] - a[0]) * k + (i > 0 && i < 8 ? (q() - 0.5) * 0.4 : 0), (a[1] + (b[1] - a[1]) * k) + 0.02, a[2] + (b[2] - a[2]) * k + (i > 0 && i < 8 ? (q() - 0.5) * 0.4 : 0)]); }
  return M(pipe(pts, r, 6, 60), matte(color, 0.6), { cast: false });
}
// plywood enclosure round a joint: three walls and a lid, open toward +z; w x h x d, its foot at y = 0
export function plywoodBox({ w = 1.7, h = 2.0, d = 1.1, open = true } = {}) {
  const g = new THREE.Group(), ply = plankTex('#c9a26a', 31, 3, [1, 1]), m = mapped(ply, 0.75);
  const edge = matte('#a8824e', 0.8);
  const t = 0.04;
  g.add(M(new THREE.BoxGeometry(w, h, t), m, { at: [0, h / 2, -d / 2] }));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(t, h, d), m, { at: [s * w / 2, h / 2, 0] }));
  g.add(M(new THREE.BoxGeometry(w + t, t, d + t), m, { at: [0, h, 0] }));
  for (const s of [-1, 1]) for (const y of [0.02, h]) g.add(M(rbox(0.06, 0.06, d, 0.01), edge, { at: [s * w / 2, y, 0] }));
  // the front: a lower skirt always there, the upper flap closes the box (hidden when open)
  g.add(M(new THREE.BoxGeometry(w, 0.45, t), m, { at: [0, 0.225, d / 2] }));
  const flap = M(new THREE.BoxGeometry(w, h - 0.45, t), m, { at: [0, 0.45 + (h - 0.45) / 2, d / 2] });
  flap.visible = !open;
  g.add(flap);
  g.userData = { flap, front: [0, h * 0.62, d / 2 + 0.02] };
  return g;
}
export function noticeCard() {
  return M(new THREE.PlaneGeometry(0.62, 0.8), new THREE.MeshStandardMaterial({ map: textTex([{ t: 'NOTICE', color: '#b3262a', size: 0.9 }, 'WIND BRACING', 'BEING', 'STRENGTHENED', { t: 'MANAGEMENT', size: 0.5 }], { w: 384, h: 512, bg: '#f6f1e2', fg: '#2a2430', border: '#2a2430' }), roughness: 0.8 }), { cast: false });
}
// coffee cup for the morning
export function coffeeCup() {
  return G(ink(M(lathe([[0, 0], [0.035, 0], [0.045, 0.1], [0, 0.1]], 14), matte('#f4efe2', 0.6)), 0.006), M(new THREE.TorusGeometry(0.046, 0.006, 6, 16), matte('#2f6fb0', 0.6), { at: [0, 0.07, 0], rot: [Math.PI / 2, 0, 0] }));
}
