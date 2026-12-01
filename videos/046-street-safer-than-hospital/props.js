// 046: the people and the props shared by the places. Everything is built in code (no models or images).
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, band, lathe, rng, signTex } from '@kit/toy/parts.js';

// ---------------- people ----------------
// Semmelweis was 28 in 1846: dark hair already going back, a moustache and side whiskers (portraits of the 1850s)
export const SEMMEL = { costume: { kind: 'suit', jacket: '#2c3550', tie: '#8a2a2a', shirt: '#f4efe2' }, hair: 'balding', hairColor: '#3a281c', sideburns: true, moustache: { style: 'chevron', color: '#3a281c' } };
// Jakob Kolletschka: an older professor, beard and glasses
export const JAKOB = { costume: { kind: 'labcoat', coat: '#ece6d6', shirt: '#f4efe2', tie: '#2c3550' }, hair: 'side', hairColor: '#6e5a48', beard: 'full', beardColor: '#6e5a48', glasses: true, wrinkles: true };
export const STUDENTS = [
  { costume: { kind: 'suit', jacket: '#5a3a2a', tie: '#2c5a3a' }, hair: 'curly', hairColor: '#5a3a22' },
  { costume: { kind: 'suit', jacket: '#3f4f3a', tie: '#7a2a3a' }, hair: 'side', hairColor: '#26201c', moustache: { style: 'pencil', color: '#26201c' } },
  { costume: { kind: 'waistcoat', vest: '#6a4a6a', shirt: '#f4efe2' }, hair: 'short', hairColor: '#8c6239' },
];
export const MIDWIVES = [
  { costume: { kind: 'dress', color: '#3f6a8a', cardigan: null, collar: '#f8f4ea', print: '#e8e2d2' }, hair: 'bun', hairColor: '#5a3a22' },
  { costume: { kind: 'dress', color: '#5a7a5a', cardigan: null, collar: '#f8f4ea', print: '#e8e2d2' }, hair: 'bun', hairColor: '#8c6239', freckles: true },
];
export const MOTHERS = [
  { costume: { kind: 'dress', color: '#a8505a', cardigan: '#6a3a4a', print: '#f3e6c8' }, hair: 'long', hairColor: '#3b281c' },
  { costume: { kind: 'dress', color: '#c48a3a', cardigan: '#5a4a6a', print: '#f8efdc' }, hair: 'bun', hairColor: '#26201c' },
  { costume: { kind: 'dress', color: '#6a7aa8', cardigan: '#a8505a', print: '#f3e6c8' }, hair: 'long', hairColor: '#8c6239' },
  { costume: { kind: 'dress', color: '#8a5a8a', cardigan: '#3f5a74', print: '#f8efdc' }, hair: 'bun', hairColor: '#5a3a22' },
];
export const PORTER = { costume: { kind: 'uniform', cloth: '#3f4a6a', shirt: '#e9e0c8', tie: '#2a2430' }, hat: 'peaked', moustache: { style: 'walrus', color: '#6e6a68' }, wrinkles: true };
export const PROFS = [
  { costume: { kind: 'suit', jacket: '#1f2230', tie: '#f4efe2' }, hair: 'balding', hairColor: '#9a9490', beard: 'full', beardColor: '#9a9490', wrinkles: true, glasses: true },
  { costume: { kind: 'suit', jacket: '#3a2a2a', tie: '#c9a24a' }, hair: 'side', hairColor: '#cfc8c0', moustache: { style: 'handlebar', color: '#cfc8c0' }, wrinkles: true },
];
export const SURGEON = { costume: { kind: 'plain', color: '#3f9a92', button: '#3f9a92' }, hair: 'short', hairColor: '#26201c' };

// a seated mother cradles a baby: it sits in one hand (held, so it moves with her) and the other hand supports it
export function cradle(role, b, t0 = -5, side = 'R') {
  role.at(t0).hold(b, { hand: side, grip: { pos: [side === 'R' ? 0.1 : -0.1, 0.03, 0.02], rot: [0, side === 'R' ? 0.4 : -0.4, 0] }, carry: [0.12, -0.55, 0.5] });
}

// ---------------- textures ----------------
export function cobbleTex(seed = 1, base = '#8a8078') {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#4a4440'; c.fillRect(0, 0, w, h);
    const rows = 10, cols = 8, ch = h / rows, cw = w / cols;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols + 1; i++) {
      const x = i * cw + (j % 2) * cw * 0.5 - cw * 0.5, y = j * ch;
      const v = 0.82 + r() * 0.3;
      const col = new THREE.Color(base).multiplyScalar(v);
      c.fillStyle = '#' + col.getHexString();
      c.beginPath(); c.roundRect(x + 3, y + 3, cw - 6, ch - 6, 10); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.roundRect(x + 7, y + 6, cw - 22, (ch - 6) * 0.35, 8); c.fill();
    }
  }, { repeat: [1, 1] });
}
export function plasterTex(base = '#e2c98e', seed = 1) {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(90,60,30,0.07)'; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); }
  });
}
export function tileTex(a = '#e8e4da', b = '#d8d2c4', seed = 1, n = 4) {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed), s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * s, j * s, s, s); }
    c.strokeStyle = 'rgba(80,70,60,0.35)'; c.lineWidth = 3;
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); }
    for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(60,50,40,0.06)'; c.fillRect(r() * w, r() * h, 2, 2); }
  });
}
export function boardsTex(base = '#9a6a42', seed = 1) {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed), n = 6, s = w / n;
    for (let i = 0; i < n; i++) {
      const col = new THREE.Color(base).multiplyScalar(0.85 + r() * 0.3);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(i * s, 0, s, h);
      c.strokeStyle = 'rgba(40,20,10,0.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke();
      for (let k = 0; k < 6; k++) { c.strokeStyle = 'rgba(60,30,10,0.12)'; c.lineWidth = 1.5; c.beginPath(); const x = i * s + r() * s; c.moveTo(x, 0); c.bezierCurveTo(x + 6, h * 0.3, x - 6, h * 0.6, x + 3, h); c.stroke(); }
    }
  });
}

// ---------------- the city ----------------
// A Viennese house front: plaster, a cornice, rows of tall windows with pediments, a door. Its face is at z = 0, facing +z.
export function houseFront({ w = 9, h = 11, color = '#e2c98e', trim = '#f4ead2', floors = 3, seed = 1, door = true, shop = null } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const tex = plasterTex(color, seed); tex.repeat.set(w / 3, h / 3);
  g.add(M(new THREE.BoxGeometry(w, h, 1.2), mapped(tex, 0.9), { at: [0, h / 2, -0.6] }));
  const trimM = matte(trim, 0.7), winM = new THREE.MeshPhysicalMaterial({ color: '#2a3446', roughness: 0.08, metalness: 0.2, clearcoat: 1 });
  g.add(M(rbox(w + 0.3, 0.35, 0.3, 0.05), trimM, { at: [0, h - 0.2, 0.1] }), M(rbox(w + 0.1, 0.18, 0.18, 0.04), trimM, { at: [0, 3.4, 0.06] }));
  g.add(M(rbox(w, 1.0, 0.12, 0.03), matte(new THREE.Color(color).multiplyScalar(0.82).getStyle(), 0.9), { at: [0, 0.5, 0.04] }));
  const cols = Math.max(2, Math.round(w / 2.2)), fh = (h - 3.8) / floors;
  for (let f = 0; f < floors; f++) for (let i = 0; i < cols; i++) {
    const x = -w / 2 + (i + 0.5) * (w / cols), y = 3.9 + f * fh + fh * 0.45;
    g.add(M(rbox(0.85, 1.35, 0.08, 0.02), winM, { at: [x, y, 0.02] }));
    g.add(M(rbox(1.05, 0.12, 0.16, 0.02), trimM, { at: [x, y - 0.74, 0.08] }), M(rbox(1.1, 0.16, 0.16, 0.03), trimM, { at: [x, y + 0.8, 0.08] }));
    g.add(M(rbox(0.04, 1.3, 0.04, 0.01), trimM, { at: [x, y, 0.07] }), M(rbox(0.82, 0.04, 0.04, 0.01), trimM, { at: [x, y + 0.2, 0.07] }));
    if (r() < 0.4) g.add(M(rbox(0.9, 0.18, 0.3, 0.04), paint('#b84a3a', { roughness: 0.5 }), { at: [x, y - 0.62, 0.24] })); // a flower box
  }
  if (door) {
    const dx = (r() - 0.5) * w * 0.4;
    g.add(M(rbox(1.3, 2.4, 0.1, 0.03), paint('#4a2e22', { roughness: 0.45 }), { at: [dx, 1.2, 0.03] }), M(rbox(1.6, 0.2, 0.2, 0.04), trimM, { at: [dx, 2.55, 0.08] }), M(new THREE.SphereGeometry(0.05, 10, 8), brass(0.2), { at: [dx + 0.45, 1.15, 0.12] }));
  }
  if (shop) {
    g.add(M(new THREE.PlaneGeometry(2.6, 0.5), mapped(signTex([shop], { w: 768, h: 150, bg: '#2a3a2e', fg: '#f2d48a', border: '#f2d48a' }), 0.5), { at: [w * 0.25, 3.0, 0.05], cast: false }));
  }
  return g;
}

// A gas street lamp on a cast-iron post
export function gasLamp(lit = true) {
  const g = new THREE.Group();
  g.add(M(cyl(0.12, 0.3, 12, 0.18), iron(), { at: [0, 0.15, 0] }), M(cyl(0.05, 3.2, 10), iron(), { at: [0, 1.85, 0] }), M(band(0.06, 0.08, 0.02, 16), brass(0.3), { at: [0, 1.0, 0] }));
  g.add(M(rbox(0.36, 0.06, 0.36, 0.02), iron(), { at: [0, 3.5, 0] }), M(new THREE.ConeGeometry(0.3, 0.26, 4), iron(), { at: [0, 4.08, 0], rot: [0, Math.PI / 4, 0] }));
  g.add(M(new THREE.CylinderGeometry(0.2, 0.14, 0.42, 4, 1, true), glass('#fff2c8', 0.5), { at: [0, 3.74, 0], rot: [0, Math.PI / 4, 0] }));
  if (lit) g.add(M(new THREE.SphereGeometry(0.08, 12, 8), glow('#ffcf80', 3), { at: [0, 3.72, 0], cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(0.5, 0.04, 0.04, 0.01), iron(), { at: [s * 0.2, 3.25, 0], rot: [0, 0, s * 0.3] }));
  return g;
}

// A two-wheeled handcart with a straw mattress, a blanket and a basket
export function handcart(seed = 1, { open = false } = {}) {
  const g = new THREE.Group();
  const wood = mapped(boardsTex('#9a6a42', seed), 0.7);
  g.add(M(rbox(1.7, 0.1, 1.0, 0.02), wood, { at: [0, 0.6, 0] }));
  for (const s of open ? [-1] : [-1, 1]) g.add(M(rbox(1.7, 0.22, 0.06, 0.02), wood, { at: [0, 0.74, s * 0.5] }));
  g.add(M(rbox(0.06, 0.22, 1.0, 0.02), wood, { at: [-0.84, 0.74, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(new THREE.TorusGeometry(0.42, 0.05, 8, 22), paint('#5a3a26', { roughness: 0.5 }), { at: [0.1, 0.42, s * 0.6] }));
    g.add(M(cyl(0.06, 0.1, 10).rotateX(Math.PI / 2), iron(), { at: [0.1, 0.42, s * 0.6] }));
    for (let k = 0; k < 4; k++) g.add(M(rbox(0.82, 0.03, 0.03, 0.01), paint('#5a3a26'), { at: [0.1, 0.42, s * 0.6], rot: [0, 0, (k * Math.PI) / 4] }));
    g.add(M(rbox(1.3, 0.06, 0.06, 0.02), paint('#6a4a30'), { at: [1.45, 0.72, s * 0.36], rot: [0, 0, 0.12] }));
  }
  g.add(M(cyl(0.04, 1.0, 8).rotateX(Math.PI / 2), iron(), { at: [0.1, 0.42, 0] }));
  g.add(M(rbox(1.55, 0.12, 0.9, 0.05), matte('#d8c088', 0.95), { at: [0, 0.7, 0] })); // straw mattress
  g.add(M(rbox(0.9, 0.06, 0.95, 0.03), matte('#7a3a4a', 0.9), { at: [0.25, 0.79, 0] })); // blanket
  const basket = G(M(cyl(0.2, 0.22, 14, 0.16), matte('#b08a52', 0.85), { at: [0, 0.11, 0] }), M(new THREE.TorusGeometry(0.15, 0.015, 6, 14), matte('#8a6a3a', 0.8), { at: [0, 0.3, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(at(basket, -0.55, 0.65, -0.28));
  g.userData.seat = 0.76;
  return g;
}

// A swaddled baby: a bundle in a white wrap with a pink face
export function baby() {
  const g = new THREE.Group();
  g.add(M(new THREE.CapsuleGeometry(0.07, 0.16, 6, 12).rotateZ(Math.PI / 2), matte('#f4efe6', 0.8), { at: [0, 0, 0] }));
  g.add(M(new THREE.SphereGeometry(0.058, 14, 10), paint('#f2c0a8', { roughness: 0.5 }), { at: [0.13, 0.02, 0.02] }));
  g.add(M(new THREE.TorusGeometry(0.065, 0.02, 6, 14), matte('#e9a4b4', 0.8), { at: [0.1, 0.02, 0], rot: [0, Math.PI / 2, 0] }));
  g.scale.setScalar(1.7); // toy scale beside the big-headed stickmen, so the baby reads in a wide shot
  return g;
}

// ---------------- the hospital ----------------
// An iron hospital bed: painted frame, brass knobs, mattress, pillow, blanket, a fever chart hanging on the foot.
// It stands with its head at -z, foot at +z; empty: a folded sheet and no blanket.
export function bed({ seed = 1, empty = false, blanket = '#c9d4e0' } = {}) {
  const g = new THREE.Group(), frame = paint('#e9e6de', { roughness: 0.35 });
  const L = 2.0, Wd = 0.95, top = 0.62;
  for (const [x, z, hh] of [[-1, -1, 1.15], [1, -1, 1.15], [-1, 1, 0.9], [1, 1, 0.9]]) {
    g.add(M(cyl(0.025, hh, 10), frame, { at: [x * Wd / 2, hh / 2, z * L / 2] }));
    g.add(M(new THREE.SphereGeometry(0.045, 12, 8), brass(0.2), { at: [x * Wd / 2, hh + 0.02, z * L / 2] }));
    g.add(M(cyl(0.035, 0.05, 10), matte('#2a2228', 0.6), { at: [x * Wd / 2, 0.025, z * L / 2] }));
  }
  for (const [z, hh] of [[-1, 1.15], [1, 0.9]]) {
    g.add(M(cyl(0.02, Wd, 8).rotateZ(Math.PI / 2), frame, { at: [0, hh - 0.05, z * L / 2] }), M(cyl(0.02, Wd, 8).rotateZ(Math.PI / 2), frame, { at: [0, top - 0.08, z * L / 2] }));
    for (let i = 1; i < 6; i++) g.add(M(cyl(0.012, hh - top + 0.05, 6), frame, { at: [-Wd / 2 + (i * Wd) / 6, (hh + top - 0.12) / 2, z * L / 2] }));
  }
  for (const s of [-1, 1]) g.add(M(cyl(0.02, L, 8).rotateX(Math.PI / 2), frame, { at: [s * Wd / 2, top - 0.08, 0] }));
  g.add(M(rbox(Wd - 0.04, 0.16, L - 0.06, 0.06), matte('#f2eee4', 0.9), { at: [0, top, 0] }));
  g.add(M(rbox(0.6, 0.12, 0.34, 0.06), matte('#fbf8f0', 0.85), { at: [0, top + 0.12, -L / 2 + 0.25] }));
  if (empty) {
    g.add(M(rbox(0.5, 0.08, 0.36, 0.03), matte('#f8f4ea', 0.85), { at: [0, top + 0.12, 0.3] }), M(rbox(0.5, 0.06, 0.34, 0.03), matte('#c9d4e0', 0.85), { at: [0, top + 0.19, 0.3] }));
  } else {
    g.add(M(rbox(Wd - 0.02, 0.06, L * 0.62, 0.03), matte(blanket, 0.85), { at: [0, top + 0.1, L * 0.17] }));
    g.add(M(rbox(Wd - 0.02, 0.02, 0.18, 0.01), matte('#f8f4ea', 0.85), { at: [0, top + 0.135, -L * 0.13] }));
  }
  // the fever chart on the foot rail
  const chart = G(M(rbox(0.26, 0.34, 0.02, 0.01), matte('#6a4a30', 0.6)), M(new THREE.PlaneGeometry(0.22, 0.28), mapped(chartTex(seed), 0.8), { at: [0, -0.01, 0.012], cast: false }));
  g.add(at(chart, 0.18, 0.66, L / 2 + 0.03));
  g.userData.top = top + 0.08;
  return g;
}
function chartTex(seed) {
  return canvasTex(128, 160, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(60,80,120,0.4)'; c.lineWidth = 1;
    for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(8, 20 + i * 16); c.lineTo(w - 8, 20 + i * 16); c.stroke(); }
    c.strokeStyle = '#b02a2a'; c.lineWidth = 3; c.beginPath();
    for (let i = 0; i < 8; i++) { const x = 12 + i * 14, y = 100 - r() * 60; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
    c.stroke();
  });
}

// The chlorine basin: a stand with a white bowl, a jug, a labelled bottle, a scrubbing brush and a towel on a rail
export function basin() {
  const g = new THREE.Group(), wood = paint('#6a4a30', { roughness: 0.45 });
  for (const [x, z] of [[-0.3, -0.22], [0.3, -0.22], [-0.3, 0.22], [0.3, 0.22]]) g.add(M(cyl(0.025, 0.9, 8), wood, { at: [x, 0.45, z] }));
  g.add(M(rbox(0.72, 0.05, 0.56, 0.02), wood, { at: [0, 0.9, 0] }), M(rbox(0.66, 0.03, 0.5, 0.01), wood, { at: [0, 0.25, 0] }));
  g.add(M(lathe([[0.0, 0], [0.16, 0.0], [0.24, 0.06], [0.27, 0.14], [0.28, 0.16], [0.26, 0.16], [0.23, 0.08], [0.0, 0.03]], 32), paint('#f4f2ec', { roughness: 0.15 }), { at: [0, 0.925, 0] }));
  g.add(M(new THREE.CircleGeometry(0.23, 28), new THREE.MeshPhysicalMaterial({ color: '#cfe8d8', roughness: 0.02, transmission: 0, clearcoat: 1, transparent: true, opacity: 0.85 }), { at: [0, 1.04, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(band(0.28, 0.02, 0.006, 32), brass(0.2), { at: [0, 1.08, 0] }));
  const jug = G(M(lathe([[0, 0], [0.08, 0], [0.1, 0.08], [0.08, 0.2], [0.065, 0.26], [0.08, 0.3], [0, 0.3]], 20), paint('#f4f2ec', { roughness: 0.15 })), M(new THREE.TorusGeometry(0.06, 0.012, 6, 12, Math.PI), paint('#f4f2ec'), { at: [-0.09, 0.17, 0], rot: [0, 0, Math.PI / 2] }), M(band(0.1, 0.02, 0.004, 20), paint('#3f6a8a'), { at: [0, 0.08, 0] }));
  g.add(at(jug, -0.3, 0.275, 0.05));
  const bottle = G(M(cyl(0.05, 0.2, 14), glass('#7fb88a', 0.7), { at: [0, 0.1, 0] }), M(cyl(0.02, 0.06, 10), glass('#7fb88a', 0.7), { at: [0, 0.23, 0] }), M(cyl(0.024, 0.03, 10), matte('#6a4a30'), { at: [0, 0.27, 0] }), M(new THREE.PlaneGeometry(0.08, 0.08), mapped(signTex(['CHLORINE'], { w: 256, h: 160, bg: '#f4efe2', fg: '#2a4a3a', border: '#2a4a3a' }), 0.7), { at: [0, 0.1, 0.051], cast: false }));
  g.add(at(bottle, 0.25, 0.925, 0.12));
  g.add(at(G(M(rbox(0.12, 0.03, 0.05, 0.01), paint('#8a5a34')), M(rbox(0.1, 0.03, 0.04, 0.005), matte('#e9dcb8', 0.9), { at: [0, -0.025, 0] })), -0.24, 0.94, 0.17, 0.4));
  // towel rail on the side, a towel over it
  g.add(M(cyl(0.012, 0.5, 8).rotateX(Math.PI / 2), brass(0.25), { at: [0.38, 0.78, 0] }), M(rbox(0.02, 0.32, 0.36, 0.01), matte('#f8f4ea', 0.9), { at: [0.39, 0.64, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.4, 0.2), mapped(signTex(['WASH HANDS'], { w: 512, h: 200, bg: '#f4efe2', fg: '#2a2430', border: '#2a2430' }), 0.7), { at: [0, 0.6, 0.23], cast: false }));
  g.userData.bowl = [0, 1.02, 0];
  return g;
}

// A post-mortem table: a stone slab on iron legs, a sheet over a still shape (never anything shown), a tray of
// instruments, a bucket. Long side along x.
export function autopsyTable() {
  const g = new THREE.Group();
  g.add(M(rbox(2.1, 0.12, 0.85, 0.03), paint('#b8b6ae', { roughness: 0.3 }), { at: [0, 0.86, 0] }));
  g.add(M(rbox(2.14, 0.04, 0.89, 0.01), steel(0.3), { at: [0, 0.79, 0] }));
  for (const [x, z] of [[-0.9, -0.32], [0.9, -0.32], [-0.9, 0.32], [0.9, 0.32]]) g.add(M(cyl(0.04, 0.78, 10), iron(), { at: [x, 0.39, z] }));
  g.add(M(rbox(1.9, 0.04, 0.04, 0.01), iron(), { at: [0, 0.2, 0.32] }), M(rbox(1.9, 0.04, 0.04, 0.01), iron(), { at: [0, 0.2, -0.32] }));
  // the sheet: a soft long shape, a fold hanging over the near side
  g.add(M(new THREE.CapsuleGeometry(0.22, 1.3, 6, 16).rotateZ(Math.PI / 2), matte('#f4f0e6', 0.92), { at: [0, 1.0, -0.04], scale: [1, 0.55, 1] }));
  g.add(M(rbox(1.75, 0.03, 0.78, 0.02), matte('#f4f0e6', 0.92), { at: [0, 0.94, -0.02] }), M(rbox(1.7, 0.2, 0.02, 0.01), matte('#ece6d8', 0.92), { at: [0, 0.84, 0.41] }));
  // the instrument tray at the near right corner
  const tray = G(M(rbox(0.36, 0.025, 0.2, 0.008), steel(0.2)));
  for (let i = 0; i < 4; i++) tray.add(M(rbox(0.2, 0.008, 0.012, 0.003), steel(0.15), { at: [-0.04, 0.018, -0.06 + i * 0.04] }), M(rbox(0.07, 0.014, 0.016, 0.005), paint('#2a2228'), { at: [0.1, 0.02, -0.06 + i * 0.04] }));
  g.add(at(tray, 0.78, 0.935, 0.22));
  g.add(at(G(M(cyl(0.16, 0.32, 16, 0.13), steel(0.35)), M(new THREE.TorusGeometry(0.16, 0.012, 6, 18), steel(0.3), { at: [0, 0.16, 0], rot: [Math.PI / 2, 0, 0] })), -1.35, 0.16, 0.25));
  g.userData.top = 0.92;
  return g;
}

// Shelves of specimen jars, books and bottles
export function jarShelf({ w = 1.8, h = 2.2, seed = 1 } = {}) {
  const g = new THREE.Group(), r = rng(seed), wood = paint('#5a3a26', { roughness: 0.5 });
  g.add(M(rbox(w, h, 0.05, 0.02), wood, { at: [0, h / 2, -0.17] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.05, h, 0.38, 0.02), wood, { at: [s * w / 2, h / 2, 0] }));
  for (let k = 0; k < 4; k++) {
    const y = 0.3 + k * 0.55;
    g.add(M(rbox(w, 0.04, 0.38, 0.01), wood, { at: [0, y, 0] }));
    for (let x = -w / 2 + 0.16; x < w / 2 - 0.12; x += 0.2 + r() * 0.08) {
      const hh = 0.16 + r() * 0.16, rad = 0.05 + r() * 0.03;
      const kind = r();
      if (kind < 0.55) g.add(M(cyl(rad, hh, 14), glass(['#d8e8c0', '#e8d8b0', '#c8dce0'][Math.floor(r() * 3)], 0.55), { at: [x, y + 0.02 + hh / 2, 0.02] }), M(cyl(rad + 0.008, 0.03, 14), brass(0.3), { at: [x, y + 0.035 + hh, 0.02] }));
      else if (kind < 0.8) g.add(M(rbox(0.05, hh + 0.08, 0.24, 0.01), paint(['#7a2a2a', '#2a4a6a', '#3a5a3a', '#6a5a2a'][Math.floor(r() * 4)], { roughness: 0.5 }), { at: [x, y + 0.06 + hh / 2, 0], rot: [0, 0, (r() - 0.5) * 0.1] }));
      else g.add(M(cyl(rad * 0.7, hh, 10), glass('#5a3a22', 0.75), { at: [x, y + 0.02 + hh / 2, 0.02] }));
    }
  }
  return g;
}

// A standing desk with an open ledger: the ward's register of births and deaths
export function lectern() {
  const g = new THREE.Group(), wood = paint('#6a4228', { roughness: 0.4 });
  g.add(M(rbox(0.7, 0.05, 0.5, 0.02), wood, { at: [0, 1.1, 0], rot: [0.28, 0, 0] }));
  g.add(M(rbox(0.6, 1.05, 0.06, 0.02), wood, { at: [0, 0.55, -0.12] }), M(rbox(0.6, 0.06, 0.45, 0.02), wood, { at: [0, 0.03, -0.02] }));
  g.add(M(rbox(0.72, 0.03, 0.03, 0.01), brass(0.25), { at: [0, 1.0, 0.24] }));
  const book = G(M(rbox(0.56, 0.03, 0.38, 0.01), paint('#5a2a2a', { roughness: 0.5 })), M(new THREE.PlaneGeometry(0.52, 0.34), mapped(ledgerTex(), 0.8), { at: [0, 0.017, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(at(book, 0, 1.135, 0.01));
  book.rotation.x = 0.28;
  g.userData.page = [0.05, 1.16, 0.02];
  return g;
}
function ledgerTex() {
  return canvasTex(512, 340, (c, w, h) => {
    const r = rng(3);
    c.fillStyle = '#f4ecd6'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(80,60,40,0.25)'; c.fillRect(w / 2 - 2, 0, 4, h);
    c.strokeStyle = 'rgba(90,110,150,0.4)'; c.lineWidth = 1;
    for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(10, 20 + i * 19); c.lineTo(w - 10, 20 + i * 19); c.stroke(); }
    c.font = '16px "Courier New", monospace';
    for (let s = 0; s < 2; s++) for (let i = 0; i < 15; i++) {
      c.fillStyle = '#3a2a2a'; c.fillRect(20 + s * 256, 30 + i * 19, 90 + r() * 60, 3);
      if (r() < 0.45) { c.fillStyle = '#a82020'; c.fillText('+', 200 + s * 256, 38 + i * 19); }
    }
  });
}

// A gold question mark, a solid glossy hook and dot, standing on a small brass base. About 1.6 tall.
export function questionMark() {
  const g = new THREE.Group(), gold = new THREE.MeshPhysicalMaterial({ color: '#f6c35a', metalness: 1, roughness: 0.16, clearcoat: 1 });
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.12, 18, 40, Math.PI * 1.45), gold);
  hook.rotation.z = -Math.PI * 0.45;
  hook.position.y = 1.15;
  g.add(hook);
  g.add(M(cyl(0.12, 0.42, 20), gold, { at: [0.0, 0.62, 0] }), M(new THREE.SphereGeometry(0.12, 18, 12), gold, { at: [0, 0.41, 0] }));
  g.add(M(new THREE.SphereGeometry(0.15, 20, 14), gold, { at: [0, 0.08, 0] }));
  g.userData.floats = true;
  return g;
}
