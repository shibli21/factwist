// 020 props: the Vino Sano grape brick (the hero, in its wrapper with twine, seal, flavour tag and the warning sheet),
// the warning sheet itself, open crates of bricks, a butter block, a stake-bed truck, a cash register, a telegraph
// key and sounder, a fermenting jug, a desk calendar, a balance scale, a law book. All geometry and canvas, no imports.
// Sizes are toy scale beside a 1.64 m stickman (the brick is drawn twice real size so it reads in a hand).
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, plankTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

export const BL = 0.24, BH = 0.1, BD = 0.12; // the brick: length (x), height, depth
export const FLAVOURS = {
  SHERRY: '#d08a2e', CLARET: '#8e2338', PORT: '#5a1f4a', MUSCATEL: '#9a8a2e', CHAMPAGNE: '#d9b85a',
};
export const GRAPE = '#5b1d4c';
export const HEAVY = 'Poppins, "Arial Black", sans-serif';
const INKC = '#2a2430';
const memo = new Map();
const once = (k, f) => (memo.has(k) ? memo.get(k) : (memo.set(k, f()), memo.get(k)));

// ---- textures -----------------------------------------------------------------------
const fit = (c, text, x, y, size, maxW, font = HEAVY, weight = '800') => {
  c.font = `${weight} ${size}px ${font}`;
  const m = c.measureText(text).width;
  if (m > maxW) c.font = `${weight} ${(size * maxW) / m}px ${font}`;
  c.fillText(text, x, y);
};
function grapes(c, x, y, s, col = '#6a2458') {
  c.fillStyle = '#4f7a3c';
  c.beginPath(); c.ellipse(x + s * 0.5, y - s * 0.55, s * 0.5, s * 0.25, -0.4, 0, 6.283); c.fill();
  c.fillStyle = col;
  for (const [dx, dy] of [[0, 0], [0.5, 0], [1, 0], [0.25, 0.42], [0.75, 0.42], [0.5, 0.84]]) { c.beginPath(); c.arc(x + dx * s * 0.9, y + dy * s * 0.9, s * 0.26, 0, 6.283); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.35)';
  for (const [dx, dy] of [[0, 0], [0.5, 0], [1, 0], [0.25, 0.42], [0.75, 0.42], [0.5, 0.84]]) { c.beginPath(); c.arc(x + dx * s * 0.9 - s * 0.08, y + dy * s * 0.9 - s * 0.08, s * 0.07, 0, 6.283); c.fill(); }
}
// the long side of the wrapper: cream paper, a coloured band with the brand and the flavour
export const wrapFront = (flav = 'CLARET') => once('wf' + flav, () => canvasTex(512, 220, (c, w, h) => {
  c.fillStyle = '#f1e6cc'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(140,110,70,0.08)';
  const r = rng(flav.length * 7);
  for (let i = 0; i < 30; i++) c.fillRect(r() * w, r() * h, 30 + r() * 80, 2);
  c.fillStyle = GRAPE; c.fillRect(0, h * 0.18, w, h * 0.5);
  c.fillStyle = FLAVOURS[flav] || '#8e2338'; c.fillRect(0, h * 0.68, w, h * 0.2);
  c.fillStyle = '#f6c35a'; c.fillRect(0, h * 0.18, w, 6); c.fillRect(0, h * 0.68 - 6, w, 6);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#fbf3de'; fit(c, 'VINO SANO', w * 0.56, h * 0.44, 92, w * 0.66);
  grapes(c, w * 0.07, h * 0.3, 50, '#c25a9a');
  c.fillStyle = '#fbf3de'; fit(c, flav, w / 2, h * 0.785, 34, w * 0.8);
  c.fillStyle = INKC; fit(c, 'GRAPE BRICK  ·  CALIFORNIA', w / 2, h * 0.09, 26, w * 0.9, HEAVY, '700');
  c.fillStyle = INKC; fit(c, 'NON-ALCOHOLIC CONCENTRATE', w / 2, h * 0.95, 22, w * 0.9, HEAVY, '700');
}));
const wrapTop = (flav) => once('wt' + flav, () => canvasTex(512, 256, (c, w, h) => {
  c.fillStyle = '#efe3c8'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(120,90,60,0.25)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, h * 0.5); c.lineTo(w, h * 0.5); c.stroke(); // the paper's overlap seam
  c.fillStyle = FLAVOURS[flav] || '#8e2338';
  c.fillRect(0, 0, w, 18); c.fillRect(0, h - 18, w, 18);
  c.fillStyle = INKC; c.textAlign = 'center'; c.textBaseline = 'middle';
  fit(c, 'ONE POUND', w * 0.3, h * 0.3, 40, w * 0.5);
  fit(c, flav, w * 0.7, h * 0.72, 46, w * 0.5);
}));
const wrapEnd = () => once('we', () => canvasTex(128, 128, (c, w, h) => {
  c.fillStyle = '#e9dcbf'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(120,90,60,0.4)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(w / 2, h * 0.45); c.lineTo(w, 0); c.moveTo(0, h); c.lineTo(w / 2, h * 0.55); c.lineTo(w, h); c.stroke();
}));
// The warning sheet: what the buyer must NOT do (no quantities: see script.md, left out on purpose)
export const warningTex = () => once('warn', () => canvasTex(512, 640, (c, w, h) => {
  c.fillStyle = '#f6efdc'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#b3262a'; c.lineWidth = 12; c.strokeRect(16, 16, w - 32, h - 32);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#b3262a'; fit(c, 'WARNING', w / 2, 82, 96, w - 80);
  c.fillStyle = INKC; fit(c, 'TO KEEP IT LAWFUL:', w / 2, 150, 34, w - 80, HEAVY, '700');
  const rows = ['DO NOT DISSOLVE', 'IN WATER', 'DO NOT ADD SUGAR', 'DO NOT SHAKE IT', 'EVERY DAY', 'OR IT MAY FERMENT!'];
  const ys = [232, 280, 360, 440, 488, 576];
  rows.forEach((t, i) => {
    c.fillStyle = i === 5 ? '#b3262a' : INKC;
    fit(c, t, w / 2 + 30, ys[i], i === 5 ? 44 : 40, w - 150);
  });
  // a red cross by each "do not"
  c.strokeStyle = '#b3262a'; c.lineWidth = 9; c.lineCap = 'round';
  for (const y of [232, 360, 440]) { c.beginPath(); c.moveTo(46, y - 18); c.lineTo(80, y + 18); c.moveTo(80, y - 18); c.lineTo(46, y + 18); c.stroke(); }
}));
export const WARN_ROWS = [232, 360, 440].map((y) => y / 640); // where the three "do not" rows sit (share of height from the top)

// ---- the brick -------------------------------------------------------------------------
const boxGeo = once('bgeo', () => new THREE.BoxGeometry(BL, BH, BD));
const wrapMats = (flav) => once('wm' + flav, () => {
  const f = mapped(wrapFront(flav), 0.78), t = mapped(wrapTop(flav), 0.8), e = mapped(wrapEnd(), 0.85);
  return [e, e, t, matte('#e6d8ba', 0.85), f, f];
});
// opts: flavour, detail (twine, seal, tag, emblem), sheet (the warning tucked under the twine), inked (held props)
export function makeBrick({ flavour = 'CLARET', detail = true, sheet = false, inked = false } = {}) {
  const g = new THREE.Group();
  const body = M(boxGeo, wrapMats(flavour), { at: [0, BH / 2, 0] });
  g.add(body);
  if (inked) ink(body, 0.005);
  g.userData.body = body;
  if (!detail) return g;
  // folded end flaps, a little proud of the ends
  const flap = once('flap', () => new THREE.BoxGeometry(0.004, BH * 0.7, BD * 0.5));
  for (const s of [-1, 1]) g.add(M(flap, matte('#e2d3b2', 0.85), { at: [s * (BL / 2 + 0.002), BH * 0.5, 0], rot: [0.12 * s, 0, 0] }));
  // twine: one loop round the length, one round the width
  const tw = matte('#c49a5e', 0.9), T = 0.006;
  const strip = (w, h, d, x, y, z) => g.add(M(new THREE.BoxGeometry(w, h, d), tw, { at: [x, y, z], cast: false }));
  strip(T, T, BD + 2 * T, 0, BH + T / 2, 0); strip(T, T, BD + 2 * T, 0, -T / 2 + 0.001, 0);
  strip(T, BH, T, 0, BH / 2, BD / 2 + T / 2); strip(T, BH, T, 0, BH / 2, -BD / 2 - T / 2);
  strip(BL + 2 * T, T, T, 0, BH + T / 2, 0); strip(BL + 2 * T, T, T, 0, -T / 2 + 0.001, 0);
  strip(T, BH, T, BL / 2 + T / 2, BH / 2, 0); strip(T, BH, T, -BL / 2 - T / 2, BH / 2, 0);
  // a red wax seal where the twine crosses, a gold foil seal on the front
  g.add(M(cyl(0.02, 0.008, 16), paint('#b3262a', { roughness: 0.4 }), { at: [0, BH + 0.008, 0] }));
  g.add(M(cyl(0.013, 0.009, 12), paint('#9a1e22', { roughness: 0.4 }), { at: [0, BH + 0.013, 0] }));
  g.add(M(cyl(0.022, 0.003, 20), brass(0.22), { at: [BL * 0.38, BH * 0.43, BD / 2 + 0.002], rot: [Math.PI / 2, 0, 0], cast: false }));
  // flavour tag on a string from the twine
  const tag = F.card(F.labelTex([flavour], { w: 128, h: 80, bg: '#f4ecd6', fg: FLAVOURS[flavour] || INKC, border: '#8a6a3c' }), 0.05, 0.032, { double: true });
  tag.position.set(BL / 2 + 0.012, BH * 0.35, BD / 2 + 0.012);
  tag.rotation.set(0, 0.5, 0.3);
  g.add(tag, M(pipe([[BL / 2 + 0.003, BH, BD / 2 - 0.002], [BL / 2 + 0.012, BH * 0.7, BD / 2 + 0.01], [BL / 2 + 0.014, BH * 0.5, BD / 2 + 0.012]], 0.0018, 4, 8), tw, { cast: false }));
  // a little bunch of grapes and a leaf on the lid
  const gp = paint('#6a2458', { roughness: 0.3 });
  for (const [dx, dz] of [[0, 0], [0.012, 0], [0.006, 0.01], [-0.006, 0.01], [0.018, 0.01], [0.006, 0.02]]) g.add(M(once('gsph', () => new THREE.SphereGeometry(0.0065, 8, 6)), gp, { at: [-BL * 0.32 + dx, BH + 0.004, -BD * 0.18 + dz], cast: false }));
  g.add(M(once('leaf', () => new THREE.SphereGeometry(0.012, 8, 6)), matte('#4f7a3c', 0.7), { at: [-BL * 0.32, BH + 0.003, -BD * 0.3], scale: [1.3, 0.25, 0.7], cast: false }));
  if (sheet) {
    const s = warnSheet(0.15, 0.188);
    s.position.set(0.035, BH + T + 0.002, 0.012);
    s.rotation.y = -0.18;
    g.add(s);
    g.userData.sheet = s;
  }
  return g;
}
// the warning sheet as a loose flat page (top of the text toward -z)
export function warnSheet(w = 0.2, d = 0.25) {
  return F.sheet(warningTex(), w, d);
}
// the sheet held up to read (faces +z, upright)
export function warnCard(w = 0.2, h = 0.25) {
  const m = F.card(warningTex(), w, h, { double: true, rough: 0.75 });
  ink(m, 0.004);
  return m;
}
// the concentrate itself, unwrapped: a glossy dark purple block with a pressed brand on top
export function bareBrick() {
  const g = new THREE.Group();
  g.add(M(rbox(BL * 0.96, BH * 0.96, BD * 0.96, 0.01), paint(GRAPE, { roughness: 0.22 }), { at: [0, BH * 0.48, 0] }));
  g.add(M(rbox(BL * 0.6, 0.006, BD * 0.4, 0.002), paint('#4a1640', { roughness: 0.3 }), { at: [0, BH * 0.96, 0], cast: false }));
  return g;
}
// a pound of butter: a pale yellow block on its paper
export function butterBlock() {
  const g = new THREE.Group();
  g.add(M(rbox(BL * 0.98, BH * 0.98, BD * 0.98, 0.012), paint('#f3dc7a', { roughness: 0.4, clearcoat: 0.4 }), { at: [0, BH * 0.49, 0] }));
  g.add(M(new THREE.BoxGeometry(BL * 1.25, 0.003, BD * 1.3), matte('#f1ead8', 0.8), { at: [0, 0.0015, 0], cast: false }));
  const lab = F.card(F.labelTex(['1 LB', 'BUTTER'], { w: 192, h: 128, bg: '#f6f0dc', fg: '#2f5a9a', border: '#2f5a9a' }), 0.1, 0.066);
  lab.position.set(0, BH * 0.5, BD * 0.49 + 0.003);
  g.add(lab);
  return g;
}

// ---- an open crate of bricks, stencilled ----
export function brickCrate({ seed = 1, flavour = 'CLARET', full = true, w = 0.6, h = 0.34, d = 0.46, stencil = true } = {}) {
  const g = new THREE.Group(), wd = mapped(plankTex('#b08a5a', seed, 4), 0.85), dk = matte('#7a5a38', 0.85), t = 0.025;
  g.add(M(new THREE.BoxGeometry(w, t, d), wd, { at: [0, t / 2, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(new THREE.BoxGeometry(w, h, t), wd, { at: [0, h / 2, s * (d / 2 - t / 2)] }));
    g.add(M(new THREE.BoxGeometry(t, h, d - 2 * t), wd, { at: [s * (w / 2 - t / 2), h / 2, 0] }));
  }
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(M(new THREE.BoxGeometry(0.04, h + 0.01, 0.04), dk, { at: [x * (w / 2 - 0.01), h / 2, z * (d / 2 - 0.01)] }));
  if (stencil) {
    const st = F.card(F.labelTex(['VINO SANO', flavour], { w: 256, h: 128, bg: '#b08a5a', fg: '#3a2418', pad: 0.12 }), w * 0.62, h * 0.62);
    st.position.set(0, h / 2, d / 2 + 0.002);
    g.add(st);
  }
  if (full) {
    const r = rng(seed * 13);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
      const b = makeBrick({ flavour, detail: false });
      b.position.set((i - 0.5) * (BL + 0.02), h - BH * 0.75 + r() * 0.01, (j - 1) * (BD + 0.015));
      b.rotation.y = (r() - 0.5) * 0.08;
      g.add(b);
    }
  }
  g.userData.size = { w, h, d };
  return g;
}

// ---- a stake-bed truck, nose along +x, wheels on y = 0, 5.2 m long ----
export function makeTruck({ color = '#2f4a3c', bed = '#8a6a42' } = {}) {
  const g = new THREE.Group(), body = paint(color), chrome = steel(0.18), tyre = matte('#1d1c22', 0.85), dark = matte('#17161c', 0.6);
  g.add(M(rbox(5.0, 0.22, 1.3, 0.04), iron(0.5), { at: [0, 0.62, 0] })); // chassis
  // cab
  g.add(M(rbox(1.3, 1.1, 1.8, 0.12), body, { at: [1.15, 1.35, 0] }));
  g.add(M(rbox(1.36, 0.08, 1.86, 0.03), body, { at: [1.15, 1.93, 0] }));
  g.add(M(rbox(0.06, 0.5, 1.5, 0.02), glass('#bfe0ee', 0.5), { at: [1.82, 1.55, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.8, 0.44, 0.04, 0.02), glass('#bfe0ee', 0.5), { at: [1.2, 1.55, s * 0.91] }));
  // hood, grille, lamps, bumper, fenders
  g.add(M(rbox(1.2, 0.7, 1.3, 0.12), body, { at: [2.4, 1.12, 0] }));
  g.add(M(rbox(0.08, 0.66, 1.0, 0.02), chrome, { at: [3.0, 1.1, 0] }));
  for (let i = 0; i < 9; i++) g.add(M(new THREE.BoxGeometry(0.02, 0.56, 0.02), dark, { at: [3.04, 1.1, -0.4 + i * 0.1], cast: false }));
  for (const s of [-1, 1]) {
    g.add(M(cyl(0.12, 0.12, 16), chrome, { at: [2.95, 1.55, s * 0.55], rot: [0, 0, Math.PI / 2] }));
    g.add(M(new THREE.CircleGeometry(0.1, 16), glow('#fff4d0', 1.3), { at: [3.015, 1.55, s * 0.55], rot: [0, Math.PI / 2, 0], cast: false }));
    g.add(M(rbox(0.9, 0.12, 0.5, 0.06), body, { at: [2.45, 0.85, s * 0.78] })); // front fender
    g.add(M(rbox(0.6, 0.06, 0.32, 0.02), matte('#2a2a30', 0.7), { at: [1.55, 0.72, s * 0.95] })); // running board
  }
  g.add(M(rbox(0.12, 0.16, 1.9, 0.04), chrome, { at: [3.1, 0.62, 0] }));
  // bed with stakes and slats
  const wd = mapped(plankTex(bed, 7, 6), 0.85);
  g.add(M(new THREE.BoxGeometry(3.3, 0.08, 1.9), wd, { at: [-1.25, 0.8, 0] }));
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) g.add(M(new THREE.BoxGeometry(0.07, 0.75, 0.07), matte('#5a4028', 0.8), { at: [-2.85 + i * 0.8, 1.2, s * 0.92] }));
    for (const y of [1.05, 1.4]) g.add(M(new THREE.BoxGeometry(3.3, 0.1, 0.04), wd, { at: [-1.25, y, s * 0.93] }));
  }
  g.add(M(new THREE.BoxGeometry(0.05, 0.75, 1.9), wd, { at: [0.38, 1.2, 0] }));
  // wheels: two at the front, four at the back
  const wheels = [];
  for (const [x, z] of [[2.4, 0.82], [2.4, -0.82], [-1.6, 0.82], [-1.6, -0.82], [-2.3, 0.82], [-2.3, -0.82]]) {
    const w = new THREE.Group();
    w.add(M(new THREE.TorusGeometry(0.34, 0.12, 10, 22), tyre));
    w.add(M(cyl(0.22, 0.16, 18), chrome, { rot: [Math.PI / 2, 0, 0] }));
    w.add(M(cyl(0.08, 0.2, 10), paint('#c44140'), { rot: [Math.PI / 2, 0, 0] }));
    at(w, x, 0.46, z * 1.05);
    g.add(w);
    wheels.push(w);
  }
  g.add(M(new THREE.CircleGeometry(0.07, 12), glow('#ff3a2a', 1.2), { at: [-2.92, 0.75, 0.7], rot: [0, -Math.PI / 2, 0], cast: false }));
  g.userData.roll = (d) => { for (const w of wheels) w.rotation.z = -d / 0.46; };
  g.userData.bedY = 0.84; // top of the bed
  g.add(F.blob(5.6, 2.2, { opacity: 0.45 }));
  return g;
}

// ---- a brass cash register on the counter ----
export function cashRegister() {
  const g = new THREE.Group(), b = brass(0.24), dk = matte('#2a2026', 0.6);
  g.add(M(rbox(0.46, 0.12, 0.4, 0.02), F.wood(F.WALNUT, 51), { at: [0, 0.06, 0] })); // drawer base
  g.add(M(rbox(0.06, 0.02, 0.16, 0.006), b, { at: [0, 0.07, 0.205] }));
  g.add(M(new THREE.BoxGeometry(0.44, 0.22, 0.32), b, { at: [0, 0.23, -0.02], rot: [-0.25, 0, 0] }));
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) {
    g.add(M(cyl(0.017, 0.03, 10), paint('#f4efe2', { roughness: 0.3 }), { at: [-0.16 + k * 0.064, 0.2 + r * 0.05, 0.12 - r * 0.012], rot: [-0.25 + Math.PI / 2, 0, 0] }));
  }
  g.add(M(rbox(0.36, 0.14, 0.1, 0.02), b, { at: [0, 0.42, -0.1] }));
  const sign = F.card(F.labelTex(['$ 1.00'], { w: 192, h: 96, bg: '#f4efe2', fg: '#1c1a20' }), 0.18, 0.08);
  sign.position.set(0, 0.43, -0.047);
  g.add(sign);
  g.add(M(cyl(0.012, 0.14, 8), b, { at: [0.26, 0.3, 0.02], rot: [0, 0, -0.5] }), M(new THREE.SphereGeometry(0.03, 12, 8), dk, { at: [0.3, 0.36, 0.02] })); // crank
  return g;
}

// ---- a telegraph key and a sounder on a board ----
export function telegraphKey() {
  const g = new THREE.Group(), b = brass(0.2);
  g.add(M(rbox(0.32, 0.03, 0.14, 0.008), F.wood(F.EBONY, 52), { at: [0, 0.015, 0] }));
  const lever = new THREE.Group();
  lever.position.set(-0.02, 0.07, 0);
  lever.add(M(rbox(0.22, 0.014, 0.022, 0.005), b, { at: [0.06, 0, 0] }));
  lever.add(M(cyl(0.028, 0.012, 18), matte('#1c1a20', 0.4), { at: [0.17, 0.012, 0] }));
  lever.add(M(cyl(0.006, 0.02, 8), b, { at: [0.17, 0.004, 0] }));
  g.add(lever);
  g.add(M(rbox(0.05, 0.05, 0.05, 0.006), b, { at: [-0.04, 0.05, 0] })); // pivot block
  for (const x of [-0.12, 0.12]) g.add(M(cyl(0.014, 0.03, 10), b, { at: [x, 0.045, 0.045] }), M(cyl(0.01, 0.012, 10), b, { at: [x, 0.062, 0.045] })); // binding posts
  g.add(M(cyl(0.008, 0.03, 8), steel(0.2), { at: [0.06, 0.045, 0] })); // contact
  // the sounder: two coils and an armature on a stand
  const snd = new THREE.Group();
  snd.position.set(0, 0, -0.22);
  snd.add(M(rbox(0.26, 0.03, 0.14, 0.008), F.wood(F.WALNUT, 53), { at: [0, 0.015, 0] }));
  for (const x of [-0.04, 0.04]) snd.add(M(cyl(0.026, 0.08, 16), paint('#1c1a20', { roughness: 0.4 }), { at: [x, 0.07, 0] }), M(cyl(0.028, 0.012, 16), b, { at: [x, 0.113, 0] }));
  snd.add(M(rbox(0.03, 0.14, 0.03, 0.006), b, { at: [-0.1, 0.1, 0] }));
  const arm = new THREE.Group();
  arm.position.set(-0.1, 0.15, 0);
  arm.add(M(rbox(0.2, 0.018, 0.03, 0.005), b, { at: [0.1, 0, 0] }));
  snd.add(arm);
  g.add(snd);
  g.userData.press = (k) => { lever.rotation.z = -0.1 * k; arm.rotation.z = -0.08 * k; };
  g.userData.knob = new THREE.Vector3(0.15, 0.09, 0); // where a finger presses, in the key's space
  return g;
}

// ---- the fermenting jug for the reveal: glass, juice inside that darkens, bubbles, a cork with an airlock ----
export function makeJug() {
  const g = new THREE.Group();
  const prof = [[0, 0], [0.34, 0], [0.4, 0.06], [0.44, 0.3], [0.44, 0.62], [0.36, 0.82], [0.2, 0.94], [0.12, 1.0], [0.12, 1.12], [0.14, 1.14]];
  const shell = M(lathe(prof, 40), glass('#e6f4f6', 0.16), { cast: false });
  shell.renderOrder = 5;
  g.add(shell);
  g.add(M(lathe([[0, 0], [0.345, 0], [0.4, 0.06], [0.42, 0.1], [0, 0.1]], 40), glass('#cfe6ea', 0.5), { cast: false }));
  // the juice: a lathe up to the fill line, its colour driven by time
  const juiceMat = new THREE.MeshPhysicalMaterial({ color: '#b5527e', roughness: 0.1, transmission: 0, transparent: true, opacity: 0.88, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4, depthWrite: true });
  const juice = M(lathe([[0, 0.02], [0.33, 0.02], [0.39, 0.07], [0.425, 0.3], [0.425, 0.62], [0, 0.62]], 40), juiceMat, { cast: false });
  g.add(juice);
  const surf = M(new THREE.CircleGeometry(0.424, 40), juiceMat, { at: [0, 0.62, 0], rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(surf);
  // cork, airlock tube with a little water bulb
  g.add(M(cyl(0.11, 0.1, 18, 0.13), matte('#b98a55', 0.9), { at: [0, 1.17, 0] }));
  g.add(M(pipe([[0, 1.2, 0], [0, 1.38, 0], [0.08, 1.46, 0], [0.16, 1.38, 0], [0.16, 1.3, 0], [0.24, 1.26, 0], [0.3, 1.34, 0], [0.3, 1.46, 0]], 0.022, 10, 60), glass('#e6f4f6', 0.45), { cast: false }));
  // label on the shoulder
  const lab = F.card(F.labelTex(['GRAPE JUICE'], { w: 256, h: 96, bg: '#f4ecd6', fg: GRAPE, border: '#8a6a3c' }), 0.42, 0.16);
  lab.position.set(0, 0.44, 0.447);
  g.add(lab);
  // bubbles: instanced spheres, each rising on its own loop, a pure function of t
  const N = 60, bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1 }), N);
  bub.castShadow = false;
  bub.frustumCulled = false;
  g.add(bub);
  const seeds = Array.from({ length: N }, (_, i) => { const r = rng(i * 31 + 7); return [r() * 6.283, Math.sqrt(r()) * 0.34, 0.5 + r() * 0.7, r(), 0.008 + r() * 0.012]; });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const c0 = new THREE.Color('#e08ab0'), c1 = new THREE.Color('#4a0418');
  g.userData.set = (t, k, fizz) => { // k: 0 juice .. 1 wine; fizz: 0..1 bubble amount
    juiceMat.color.copy(c0).lerp(c1, k);
    juiceMat.opacity = 0.85 + 0.15 * k;
    for (let i = 0; i < N; i++) {
      const [a, r, v, ph, sz] = seeds[i];
      const on = i < N * fizz;
      const y = ((t * v * 0.3 + ph) % 1) * 0.58 + 0.04;
      p.set(Math.cos(a + t * 0.3) * r, y, Math.sin(a + t * 0.3) * r);
      s.setScalar(on ? sz * (0.6 + y) : 0);
      bub.setMatrixAt(i, m4.compose(p, q, s));
    }
    bub.instanceMatrix.needsUpdate = true;
  };
  g.userData.set(0, 0, 0);
  return g;
}

// ---- a desk calendar whose day flips (a pure function of the day shown) ----
export function flipCalendar() {
  const g = new THREE.Group();
  g.add(M(rbox(0.5, 0.5, 0.12, 0.02), F.wood(F.WALNUT, 61), { at: [0, 0.25, 0] }));
  g.add(M(rbox(0.06, 0.04, 0.04, 0.01), brass(0.2), { at: [-0.12, 0.52, 0] }), M(rbox(0.06, 0.04, 0.04, 0.01), brass(0.2), { at: [0.12, 0.52, 0] }));
  const pages = [];
  for (let d = 1; d <= 21; d++) {
    const tex = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#f6efdc'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#b3262a'; c.fillRect(0, 0, w, 64);
      c.fillStyle = '#f6efdc'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `800 42px ${HEAVY}`; c.fillText('DAY', w / 2, 34);
      c.fillStyle = INKC; c.font = `800 150px ${HEAVY}`; c.fillText(String(d), w / 2, 160);
    });
    const pg = F.card(tex, 0.42, 0.42);
    pg.position.set(0, 0.27, 0.062);
    pg.visible = d === 1;
    g.add(pg);
    pages.push(pg);
  }
  // a page lifting off: hinged at the top
  const flip = new THREE.Group();
  flip.position.set(0, 0.48, 0.065);
  const fp = F.card(pages[0].material.map, 0.42, 0.42, { double: true });
  fp.position.set(0, -0.21, 0);
  flip.add(fp);
  g.add(flip);
  g.userData.day = (x) => { // x: a real number of days from 1 to 21; the fractional part turns the page
    const d = Math.max(1, Math.min(21, Math.floor(x))), f = x - Math.floor(x);
    pages.forEach((p, i) => { p.visible = i === Math.min(20, d); });
    const turning = d < 21 && x < 21;
    flip.visible = turning;
    fp.material.map = pages[d - 1].material.map;
    flip.rotation.x = -Math.min(1, f / 0.6) * 2.6;
    if (!turning) pages.forEach((p, i) => { p.visible = i === 20; });
  };
  g.userData.day(1);
  return g;
}

// ---- a brass balance scale; userData.tip(a) tilts the beam (a > 0: the left pan goes down) ----
export function balanceScale({ span = 1.6, h = 1.9, left = 'INTENT', right = 'WARNED OFF' } = {}) {
  const g = new THREE.Group(), b = brass(0.18);
  g.add(M(lathe([[0, 0], [0.5, 0], [0.5, 0.06], [0.42, 0.12], [0.16, 0.16], [0, 0.16]], 40), F.wood(F.EBONY, 71), {}));
  g.add(M(new THREE.TorusGeometry(0.5, 0.025, 8, 40), b, { at: [0, 0.06, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(lathe([[0.07, 0], [0.05, 0.2], [0.04, h - 0.2], [0.06, h - 0.1], [0, h]], 24), b, { at: [0, 0.16, 0] }));
  g.add(M(new THREE.SphereGeometry(0.09, 16, 12), b, { at: [0, h + 0.18, 0] }));
  const beam = new THREE.Group();
  beam.position.set(0, h + 0.1, 0);
  g.add(beam);
  beam.add(M(rbox(span * 2, 0.07, 0.08, 0.03), b));
  beam.add(M(new THREE.ConeGeometry(0.05, 0.26, 12), b, { at: [0, 0.16, 0] })); // the pointer
  const pans = [];
  for (const [s, word] of [[-1, left], [1, right]]) {
    beam.add(M(new THREE.SphereGeometry(0.05, 12, 8), b, { at: [s * span, 0, 0] }));
    const hang = new THREE.Group();
    hang.position.set(s * span, 0, 0);
    beam.add(hang);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; hang.add(M(pipe([[0, 0, 0], [Math.cos(a) * 0.42, -0.9, Math.sin(a) * 0.42]], 0.008, 6, 4), b, { cast: false })); }
    hang.add(M(lathe([[0, -0.98], [0.46, -0.92], [0.48, -0.9], [0.46, -0.9], [0, -0.95]], 40), b));
    const sign = F.card(F.labelTex([word], { w: 384, h: 96, bg: '#141a33', fg: '#ffffff', border: s < 0 ? '#ff6b5a' : '#49d67c' }), 0.8, 0.2, { emissive: 0.25 });
    sign.position.set(0, -1.12, 0.3);
    hang.add(sign);
    pans.push(hang);
  }
  g.userData.tip = (a) => { beam.rotation.z = a; for (const p of pans) p.rotation.z = -a; };
  g.userData.beam = beam;
  g.userData.pans = pans;
  return g;
}

// ---- a big open law book on a lectern ----
export function lawBook() {
  const g = new THREE.Group();
  const wd = F.wood(F.WALNUT, 81);
  g.add(M(rbox(0.5, 0.06, 0.5, 0.02), wd, { at: [0, 0.03, 0] }), M(rbox(0.12, 1.1, 0.12, 0.02), wd, { at: [0, 0.6, 0] }));
  const top = new THREE.Group();
  top.position.set(0, 1.18, 0);
  top.rotation.x = 0.45;
  g.add(top);
  top.add(M(rbox(1.3, 0.04, 0.85, 0.01), wd));
  const cover = matte('#6e1f22', 0.6);
  for (const s of [-1, 1]) {
    top.add(M(rbox(0.62, 0.02, 0.8, 0.008), cover, { at: [s * 0.32, 0.03, 0], rot: [0, 0, -s * 0.06] }));
    top.add(M(new THREE.BoxGeometry(0.58, 0.06, 0.74), matte('#efe6cf', 0.8), { at: [s * 0.3, 0.07, 0], rot: [0, 0, -s * 0.06] }));
  }
  const pageTex = (lines) => canvasTex(384, 512, (c, w, h) => {
    c.fillStyle = '#f6efdc'; c.fillRect(0, 0, w, h);
    c.fillStyle = INKC; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach(([t, y, sz, col]) => { c.fillStyle = col || INKC; fit(c, t, w / 2, y, sz, w - 50); });
    c.fillStyle = 'rgba(42,36,48,0.55)';
    const r = rng(lines.length * 5);
    for (let i = 0; i < 9; i++) { const y = 330 + i * 18; c.fillRect(30, y, (w - 60) * (0.6 + r() * 0.4), 5); }
  });
  const L = F.card(pageTex([['NATIONAL', 60, 50], ['PROHIBITION', 118, 50], ['ACT', 176, 50], ['1919', 250, 44, '#b3262a']]), 0.55, 0.72);
  L.rotation.x = -Math.PI / 2; L.position.set(-0.3, 0.104, 0); L.rotation.z = 0; L.rotation.y = 0;
  const R = F.card(pageTex([['SECTION 29', 64, 54, '#b3262a'], ['FRUIT JUICE', 140, 46], ['MADE AT HOME', 196, 42], ['FOR USE AT HOME', 252, 38]]), 0.55, 0.72);
  R.rotation.x = -Math.PI / 2; R.position.set(0.3, 0.104, 0);
  top.add(L, R);
  top.add(M(new THREE.BoxGeometry(0.03, 0.004, 0.9), paint('#c44140'), { at: [0.05, 0.11, 0.05], cast: false })); // ribbon
  g.userData.page = R;
  g.userData.top = top;
  return g;
}

// ---- a framed poster / sign drawn with lines of text ----
export function poster(lines, { w = 0.6, h = 0.8, bg = '#f1e6cc', fg = GRAPE, frame = F.WALNUT, grapesAt = null, seed = 1 } = {}) {
  return F.framed(w, h, (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const n = lines.length;
    lines.forEach((l, i) => { const o = typeof l === 'string' ? { t: l } : l; c.fillStyle = o.color || fg; fit(c, o.t, W / 2, H * (0.16 + (0.7 * (i + 0.5)) / n) + (grapesAt ? H * 0.12 : 0) * 0, (o.size || 0.12) * H, W * 0.86); });
    if (grapesAt) grapes(c, W * grapesAt[0], H * grapesAt[1], W * 0.12, '#8a2e6a');
  }, { frame, seed });
}
