// 006: the street furniture of a Manhattan corner in 1990, in the Glossy Toy look. Every builder returns a group
// standing on y = 0 with its front toward +z unless it says otherwise. Held props (newspaper, hot dog) get the ink line.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, signTex, rng } from '@kit/toy/parts.js';

export const FONT = '800 {s}px Poppins, "Arial Black", sans-serif';
const font = (s) => FONT.replace('{s}', s);
const memo = new Map();
const once = (k, f) => (memo.has(k) ? memo.get(k) : (memo.set(k, f()), memo.get(k)));

// ---- signs -----------------------------------------------------------------------
export const streetSignTex = (text) => once('ss' + text, () => canvasTex(512, 128, (c, w, h) => {
  c.fillStyle = '#1f6b45'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#f4efe2'; c.lineWidth = 7; c.strokeRect(9, 9, w - 18, h - 18);
  c.fillStyle = '#f4efe2'; c.font = font(76); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 5);
}));
// Earth Day banner for a lamp post: a green cloth with a globe and the date
export const bannerTex = (top = 'EARTH DAY', bottom = '1990') => once('bn' + top + bottom, () => canvasTex(256, 512, (c, w, h) => {
  c.fillStyle = '#2f8a4c'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, 18); c.fillRect(0, h - 18, w, 18);
  // the globe
  c.fillStyle = '#3a8fd0'; c.beginPath(); c.arc(w / 2, 210, 78, 0, 6.283); c.fill();
  c.fillStyle = '#7fc35a';
  for (const [x, y, rx, ry] of [[-26, -30, 30, 22], [24, 10, 26, 34], [-14, 40, 18, 14], [30, -40, 14, 10]]) { c.beginPath(); c.ellipse(w / 2 + x, 210 + y, rx, ry, 0.4, 0, 6.283); c.fill(); }
  c.strokeStyle = '#f4efe2'; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, 210, 78, 0, 6.283); c.stroke();
  c.fillStyle = '#f4efe2'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = font(46); c.fillText(top.split(' ')[0], w / 2, 64); c.fillText(top.split(' ')[1] || '', w / 2, 112);
  c.font = font(78); c.fillText(bottom, w / 2, 380);
  c.font = font(30); c.fillText('APRIL 22', w / 2, 448);
}));

// A sawhorse road barrier: striped board on two A-frame legs, a ROAD CLOSED sign on top. Long axis along x.
export function barricade(len = 2.4, { sign = true } = {}) {
  const g = new THREE.Group();
  const stripe = once('stripe', () => canvasTex(512, 64, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e2622c';
    for (let x = -64; x < w; x += 64) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 32, h); c.lineTo(x + 64, 0); c.lineTo(x + 32, 0); c.fill(); }
  }, { repeat: [1, 1] }));
  const board = mapped(stripe, 0.4, { roughness: 0.35 });
  g.add(M(rbox(len, 0.24, 0.06, 0.02), board, { at: [0, 0.95, 0] }));
  g.add(M(rbox(len * 0.9, 0.18, 0.05, 0.02), board, { at: [0, 0.5, 0] }));
  const leg = paint('#e9e4d8', { roughness: 0.4 });
  for (const s of [-1, 1]) {
    for (const f of [-1, 1]) g.add(M(rbox(0.07, 1.12, 0.06, 0.015), leg, { at: [s * (len / 2 - 0.18), 0.52, f * 0.16], rot: [f * 0.28, 0, 0] }));
    g.add(M(rbox(0.12, 0.06, 0.52, 0.015), iron(), { at: [s * (len / 2 - 0.18), 0.03, 0] }));
    g.add(M(cyl(0.08, 0.08, 14), glow('#ffb347', 2.2), { at: [s * (len / 2 - 0.1), 1.12, 0], cast: false })); // warning lamps
    g.add(M(cyl(0.09, 0.03, 14), iron(), { at: [s * (len / 2 - 0.1), 1.07, 0] }));
  }
  if (sign) {
    const t = signTex(['ROAD', 'CLOSED'], { w: 512, h: 256, bg: '#f4efe2', fg: '#c2242a', border: '#c2242a', font: 'Poppins, Arial Black, sans-serif' });
    const p = M(rbox(1.1, 0.56, 0.04, 0.02), paint('#f4efe2'), { at: [0, 1.4, 0] });
    p.add(M(new THREE.PlaneGeometry(1.04, 0.5), mapped(t, 0.5), { at: [0, 0, 0.022], cast: false }));
    p.add(M(new THREE.PlaneGeometry(1.04, 0.5), mapped(t, 0.5), { at: [0, 0, -0.022], rot: [0, Math.PI, 0], cast: false }));
    g.add(p);
    g.add(M(rbox(0.05, 0.3, 0.04, 0.01), steel(), { at: [0, 1.12, 0] }));
  }
  return g;
}
export function cone(h = 0.7) {
  return G(
    M(lathe([[0.05, h], [0.2, 0.06], [0, 0.06]], 18), paint('#ef6a2a', { roughness: 0.35 })),
    M(new THREE.CylinderGeometry(0.135, 0.165, 0.1, 18, 1, true), paint('#f4efe2', { side: THREE.DoubleSide }), { at: [0, h * 0.55, 0] }),
    M(rbox(0.46, 0.06, 0.46, 0.02), matte('#1d1c22', 0.7), { at: [0, 0.03, 0] }),
  );
}

// Traffic light on a mast: pole, mast arm along +x, a signal head facing +z with the lamp `on` lit.
export function trafficLight({ arm = 4, on = 'green' } = {}) {
  const g = new THREE.Group(), pole = paint('#3c4a3f', { roughness: 0.45 });
  g.add(M(cyl(0.12, 5.4, 14, 0.09), pole, { at: [0, 2.7, 0] }), M(cyl(0.2, 0.3, 14), pole, { at: [0, 0.15, 0] }));
  g.add(M(cyl(0.07, arm, 10), pole, { at: [arm / 2, 5.2, 0], rot: [0, 0, Math.PI / 2] }));
  const head = (x, y, face) => {
    const h = new THREE.Group();
    h.position.set(x, y, 0);
    h.rotation.y = face;
    h.add(M(rbox(0.42, 1.15, 0.36, 0.06), paint('#e2b23a', { roughness: 0.35 })));
    [['red', '#ff3a2a', 0.36], ['amber', '#ffb43a', 0], ['green', '#4cff8a', -0.36]].forEach(([n, col, yy]) => {
      h.add(M(cyl(0.13, 0.06, 18), n === on ? glow(col, 3) : matte('#2a2830', 0.4), { at: [0, yy, 0.19], rot: [Math.PI / 2, 0, 0], cast: false }));
      h.add(M(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 18, 1, true, -Math.PI / 2, Math.PI), matte('#1d1c22', 0.7, { side: THREE.DoubleSide }), { at: [0, yy + 0.06, 0.26], rot: [Math.PI / 2, 0, 0] }));
    });
    return h;
  };
  g.add(head(arm - 0.3, 4.55, 0), head(0, 3.3, 0));
  return g;
}
// NYC-style cobra-head street lamp with an optional banner pair. Lamp head over +x.
export function streetLamp({ banner = null, h = 7 } = {}) {
  const g = new THREE.Group(), pole = paint('#3c4a3f', { roughness: 0.45 });
  g.add(M(lathe([[0.22, 0], [0.22, 0.5], [0.13, 0.7], [0.1, h], [0, h]], 16), pole));
  g.add(M(pipe([[0, h - 0.4, 0], [0.4, h + 0.25, 0], [1.6, h + 0.35, 0]], 0.05, 8, 20), pole));
  g.add(M(lathe([[0, 0], [0.32, 0.02], [0.28, 0.16], [0, 0.2]], 16), pole, { at: [1.85, h + 0.2, 0], rot: [0, 0, 0.08], scale: [1.3, 1, 1] }));
  g.add(M(new THREE.SphereGeometry(0.2, 12, 6, 0, 6.3, Math.PI / 2, Math.PI / 2), glow('#ffe6b0', 1.4), { at: [1.85, h + 0.21, 0], scale: [1.3, 0.4, 1], cast: false }));
  if (banner) {
    const tex = bannerTex(...banner);
    for (const s of [-1, 1]) {
      g.add(M(cyl(0.025, 1.0, 6), steel(0.3), { at: [s * 0.55, h - 1.3, 0], rot: [0, 0, Math.PI / 2] }));
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
      for (const f of [0, Math.PI]) g.add(M(new THREE.PlaneGeometry(0.85, 1.7), mat, { at: [s * 0.55, h - 2.15, f ? -0.004 : 0.004], rot: [0, f, 0] }));
    }
  }
  return g;
}
// The corner pole sign: two green blades on a short post (text along x and along z).
export function cornerSign(a = 'W 42 ST', b = null) {
  const g = new THREE.Group();
  g.add(M(cyl(0.06, 3.6, 10), paint('#3c4a3f'), { at: [0, 1.8, 0] }));
  const blade = (txt, y, ry) => {
    const m = M(rbox(1.7, 0.42, 0.04, 0.02), paint('#1f6b45'), { at: [0, y, 0], rot: [0, ry, 0] });
    const mat = new THREE.MeshStandardMaterial({ map: streetSignTex(txt), roughness: 0.4 });
    m.add(M(new THREE.PlaneGeometry(1.64, 0.4), mat, { at: [0, 0, 0.022], cast: false }), M(new THREE.PlaneGeometry(1.64, 0.4), mat, { at: [0, 0, -0.022], rot: [0, Math.PI, 0], cast: false }));
    return m;
  };
  g.add(blade(a, 3.7, 0));
  if (b) g.add(blade(b, 3.2, Math.PI / 2));
  g.add(M(cyl(0.08, 0.06, 10), brass(0.3), { at: [0, 3.95, 0] }));
  return g;
}
export function hydrant(color = '#c9302c') {
  const p = paint(color, { roughness: 0.3 });
  return G(
    M(lathe([[0.17, 0], [0.17, 0.08], [0.12, 0.1], [0.12, 0.62], [0.16, 0.64], [0.14, 0.72], [0.08, 0.82], [0.04, 0.86], [0, 0.86]], 18), p),
    M(cyl(0.06, 0.4, 12), p, { at: [0, 0.48, 0], rot: [Math.PI / 2, 0, 0] }),
    M(cyl(0.07, 0.05, 6), brass(0.3), { at: [0, 0.48, 0.21], rot: [Math.PI / 2, 0, 0] }),
    M(cyl(0.07, 0.05, 6), brass(0.3), { at: [0, 0.48, -0.21], rot: [Math.PI / 2, 0, 0] }),
    M(cyl(0.035, 0.06, 5), brass(0.3), { at: [0, 0.88, 0] }),
  );
}
export function mailbox() {
  const blue = paint('#2f4f9a', { roughness: 0.35 });
  const g = G(M(rbox(0.55, 0.85, 0.5, 0.04), blue, { at: [0, 0.65, 0] }), M(cyl(0.275, 0.5, 20, 0.275), blue, { at: [0, 1.08, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 1] }));
  g.add(M(rbox(0.36, 0.05, 0.04, 0.01), matte('#1d1c22', 0.6), { at: [0, 1.05, 0.255] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.05, 0.25, 0.05, 0.01), blue, { at: [x * 0.22, 0.12, z * 0.2] }));
  return g;
}
export function newsBox(color = '#d23b32', label = 'NEWS') {
  const g = G(M(rbox(0.5, 0.75, 0.42, 0.03), paint(color, { roughness: 0.35 }), { at: [0, 0.62, 0] }), M(rbox(0.04, 0.25, 0.42, 0.01), steel(), { at: [0, 0.12, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.4, 0.3), glass('#cfe3ec', 0.6), { at: [0, 0.72, 0.215], cast: false }));
  g.add(M(new THREE.PlaneGeometry(0.42, 0.12), mapped(signTex([label], { w: 256, h: 72, bg: '#f4efe2', fg: '#1c1a20', border: null, font: 'Poppins, Arial Black, sans-serif' }), 0.6), { at: [0, 0.94, 0.216], cast: false }));
  return g;
}
export function trashCan() {
  const g = G(M(new THREE.CylinderGeometry(0.3, 0.24, 0.85, 16, 1, true), paint('#3f6a4c', { roughness: 0.5, side: THREE.DoubleSide, wireframe: false }), { at: [0, 0.43, 0] }));
  for (const y of [0.05, 0.43, 0.85]) g.add(M(new THREE.TorusGeometry(y > 0.6 ? 0.3 : y > 0.2 ? 0.27 : 0.24, 0.018, 6, 20), paint('#3f6a4c'), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.SphereGeometry(0.26, 12, 8, 0, 6.3, 0, 1.2), matte('#e9e1cd', 0.9), { at: [0, 0.72, 0], scale: [1, 0.5, 1] }));
  return g;
}
export function bench(len = 1.9) {
  const g = new THREE.Group(), slat = paint('#3f6a4c', { roughness: 0.4 }), frame = iron();
  for (let i = 0; i < 3; i++) g.add(M(rbox(len, 0.05, 0.13, 0.015), slat, { at: [0, 0.48, -0.15 + i * 0.15] }));
  for (let i = 0; i < 2; i++) g.add(M(rbox(len, 0.13, 0.04, 0.015), slat, { at: [0, 0.68 + i * 0.17, -0.27], rot: [-0.18, 0, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.06, 0.48, 0.42, 0.015), frame, { at: [s * (len / 2 - 0.15), 0.24, -0.02] }));
    g.add(M(rbox(0.06, 0.5, 0.05, 0.015), frame, { at: [s * (len / 2 - 0.15), 0.72, -0.3], rot: [-0.18, 0, 0] }));
  }
  g.userData.seat = 0.5;
  return g;
}
// Hot dog cart: steel box on wheels, striped umbrella, a sign.
export function hotdogCart() {
  const g = new THREE.Group();
  g.add(M(rbox(1.6, 0.8, 0.8, 0.05), steel(0.25), { at: [0, 0.75, 0] }));
  g.add(M(rbox(1.62, 0.12, 0.82, 0.03), paint('#c44140'), { at: [0, 1.0, 0] }));
  g.add(M(new THREE.PlaneGeometry(1.2, 0.3), mapped(signTex(['HOT DOGS'], { w: 512, h: 128, bg: '#f6c35a', fg: '#c2242a', border: null, font: 'Poppins, Arial Black, sans-serif' }), 0.5), { at: [0, 0.66, 0.405], cast: false }));
  for (const z of [-0.3, 0.3]) g.add(M(new THREE.TorusGeometry(0.28, 0.06, 8, 18), matte('#1d1c22', 0.8), { at: [-0.5, 0.3, z] }), M(cyl(0.08, 0.1, 10), steel(), { at: [-0.5, 0.3, z], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(0.1, 0.35, 0.1, 0.02), steel(), { at: [0.7, 0.18, 0] }));
  g.add(M(cyl(0.03, 1.6, 8), steel(), { at: [0.2, 1.8, 0] }));
  const umb = new THREE.Group();
  umb.position.set(0.2, 2.55, 0);
  for (let i = 0; i < 8; i++) umb.add(M(new THREE.ConeGeometry(1.2, 0.45, 2, 1, true, (i / 8) * 6.283, 6.283 / 8), paint(i % 2 ? '#f4efe2' : '#2f6fb0', { side: THREE.DoubleSide, roughness: 0.5 })));
  g.add(umb);
  for (let i = 0; i < 2; i++) g.add(M(cyl(0.12, 0.06, 14), steel(0.2), { at: [-0.3 + i * 0.4, 1.09, 0.1] }));
  return g;
}
// Pavement clock on a column (a New York sidewalk clock), faces toward +z and -z, hands at h:m.
export function streetClock(h = 11, m = 55) {
  const g = new THREE.Group(), col = paint('#2f3e34', { roughness: 0.4 });
  g.add(M(lathe([[0.3, 0], [0.3, 0.3], [0.16, 0.45], [0.13, 3.2], [0.22, 3.3], [0, 3.32]], 18), col));
  const face = once('clockface', () => canvasTex(256, 256, (c, w) => {
    c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(w / 2, w / 2, 124, 0, 6.283); c.fill();
    c.fillStyle = '#1c1a20';
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; c.beginPath(); c.arc(w / 2 + Math.sin(a) * 100, w / 2 - Math.cos(a) * 100, i % 3 ? 5 : 9, 0, 6.283); c.fill(); }
  }));
  for (const s of [-1, 1]) {
    const f = new THREE.Group();
    f.position.set(0, 3.75, s * 0.09);
    f.rotation.y = s > 0 ? 0 : Math.PI;
    f.add(M(new THREE.CircleGeometry(0.4, 32), mapped(face, 0.5), { cast: false }));
    f.add(M(new THREE.TorusGeometry(0.42, 0.04, 8, 32), brass(0.2)));
    const hand = (len, wid, a) => { const p = new THREE.Group(); p.rotation.z = -a; p.add(M(rbox(wid, len, 0.01, 0.004), matte('#1c1a20', 0.5), { at: [0, len / 2 - 0.03, 0.012], cast: false })); f.add(p); };
    hand(0.24, 0.04, ((h % 12) + m / 60) / 12 * 6.283);
    hand(0.34, 0.025, (m / 60) * 6.283);
    g.add(f);
  }
  g.add(M(cyl(0.44, 0.16, 32), col, { at: [0, 3.75, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.SphereGeometry(0.09, 10, 8), brass(0.2), { at: [0, 4.25, 0] }));
  return g;
}
// A planter box with a little street tree.
export function planterTree(seed = 1, hgt = 4.2) {
  const r = rng(seed), g = new THREE.Group();
  g.add(M(rbox(1.1, 0.45, 1.1, 0.04), matte('#8f8a86', 0.9), { at: [0, 0.22, 0] }), M(rbox(0.96, 0.05, 0.96, 0.02), matte('#4a3628', 1), { at: [0, 0.44, 0] }));
  g.add(M(cyl(0.08, hgt * 0.55, 8, 0.05), matte('#5c4636', 0.95), { at: [0, hgt * 0.3, 0] }));
  const greens = ['#5f8f43', '#79a34c', '#4e7d3a'];
  for (let i = 0; i < 6; i++) {
    const s = hgt * (0.13 + r() * 0.08);
    g.add(M(new THREE.IcosahedronGeometry(s, 1), new THREE.MeshStandardMaterial({ color: greens[i % 3], roughness: 1, flatShading: true }), { at: [(r() - 0.5) * hgt * 0.3, hgt * (0.62 + r() * 0.25), (r() - 0.5) * hgt * 0.3] }));
  }
  return g;
}
// A fold-out stall for the Earth Day fair: table with a green cloth, a canopy, a sign, leaflets and pot plants.
export function stall(label = 'RECYCLE', color = '#2f8a4c', seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(rbox(2.0, 0.06, 0.9, 0.02), matte('#e9e1cd', 0.8), { at: [0, 0.8, 0] }));
  g.add(M(rbox(2.04, 0.7, 0.92, 0.02), matte(color, 0.85), { at: [0, 0.48, 0] }));
  for (const x of [-0.95, 0.95]) for (const z of [-0.6, 0.6]) g.add(M(cyl(0.03, 2.4, 8), steel(), { at: [x, 1.2, z] }));
  const can = M(rbox(2.3, 0.08, 1.5, 0.03), paint(color, { roughness: 0.45 }), { at: [0, 2.42, 0] });
  g.add(can);
  for (let i = 0; i < 8; i++) g.add(M(new THREE.ConeGeometry(0.15, 0.2, 3), paint(i % 2 ? '#f4efe2' : color), { at: [-1.0 + i * 0.29, 2.3, 0.75], rot: [Math.PI, 0, 0] }));
  g.add(M(new THREE.PlaneGeometry(1.6, 0.36), mapped(signTex([label], { w: 512, h: 116, bg: '#f4efe2', fg: color, border: null, font: 'Poppins, Arial Black, sans-serif' }), 0.6), { at: [0, 2.1, 0.62], cast: false }));
  for (let i = 0; i < 3; i++) g.add(M(rbox(0.25, 0.02, 0.33, 0.005), matte(['#f4efe2', '#f6c35a', '#7fc4f0'][i], 0.7), { at: [-0.6 + i * 0.32, 0.84, 0.15], rot: [0, (r() - 0.5) * 0.4, 0] }));
  for (const x of [0.55, 0.8]) g.add(M(cyl(0.09, 0.14, 12, 0.07), matte('#b5643c', 0.8), { at: [x, 0.9, 0] }), M(new THREE.IcosahedronGeometry(0.13, 1), new THREE.MeshStandardMaterial({ color: '#5f8f43', roughness: 1, flatShading: true }), { at: [x, 1.05, 0] }));
  return g;
}
// A balloon on a string, tied at y = 0 (for a stall or a hand).
export function balloon(color = '#e2622c', len = 1.4) {
  return G(M(new THREE.SphereGeometry(0.22, 16, 12), paint(color, { roughness: 0.15 }), { at: [0, len + 0.24, 0], scale: [1, 1.15, 1] }), M(cyl(0.004, len, 4), matte('#e9e1cd', 0.5), { at: [0, len / 2, 0], cast: false }));
}
// Rooftop water tower: a wooden tank with steel hoops and a cone roof on a steel stand.
export function waterTower(r = 2.2, h = 4) {
  const g = new THREE.Group(), wood = matte('#8a6448', 0.9), st = iron(0.5);
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(cyl(0.12, 3, 8), st, { at: [x * r * 0.6, 1.5, z * r * 0.6] }));
  g.add(M(rbox(r * 1.6, 0.15, r * 1.6, 0.02), st, { at: [0, 3.05, 0] }));
  g.add(M(cyl(r, h, 20, r * 1.04), wood, { at: [0, 3.1 + h / 2, 0] }));
  for (let i = 0; i < 4; i++) g.add(M(new THREE.TorusGeometry(r * (1.01 + 0.01 * i), 0.05, 6, 24), st, { at: [0, 3.5 + i * (h / 4), 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.ConeGeometry(r * 1.08, 1.6, 20), wood, { at: [0, 3.1 + h + 0.8, 0] }));
  return g;
}

// ---- held props ------------------------------------------------------------------
export function newspaper(head = '42ND ST CLOSED!') {
  const g = new THREE.Group();
  const tex = once('np' + head, () => canvasTex(512, 360, (c, w, h) => {
    c.fillStyle = '#efe9da'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1c1a20'; c.font = font(30); c.fillText('THE DAILY', 24, 40);
    c.fillRect(20, 52, w - 40, 5);
    c.font = font(head.length > 12 ? 54 : 70); c.fillText(head, 20, 128);
    c.fillStyle = '#7a7480';
    for (let y = 160; y < h - 20; y += 22) { c.fillRect(20, y, w / 2 - 40, 9); c.fillRect(w / 2 + 10, y, w / 2 - 30, 9); }
  }));
  g.add(ink(M(rbox(0.5, 0.36, 0.01, 0.004), matte('#efe9da', 0.9)), 0.008));
  g.add(M(new THREE.PlaneGeometry(0.48, 0.34), mapped(tex, 0.9), { at: [0, 0, 0.006], cast: false }));
  return g;
}
export function hotdog() {
  return G(
    ink(M(new THREE.CapsuleGeometry(0.035, 0.16, 4, 10), matte('#e6b46a', 0.8), { rot: [0, 0, Math.PI / 2] }), 0.006),
    M(new THREE.CapsuleGeometry(0.02, 0.2, 4, 8), paint('#b84a32'), { at: [0, 0.025, 0], rot: [0, 0, Math.PI / 2] }),
  );
}
