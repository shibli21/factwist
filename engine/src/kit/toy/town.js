// The Ricks Clips toy town (2026-12-05, from the stickman prototype gym-stickman-proto): saturated set pieces with the
// world's thin ink line. Facades with windows, shutters, awnings and a sign; paving, lamps, planters, benches, a hydrant,
// a mailbox, a cafe table with a parasol. Any video may use them: import { facade, ... } from '@kit/toy/town.js'.
import * as THREE from 'three';
import { paint, matte, steel, glass, glow, canvasTex, ink, mapped } from './mat.js';
import { M, rbox, cyl, lampPole, tree, crate, rng } from './parts.js';

const L = 0.012; // the world's thin ink line (Ricks: about 5 px at 1080 wide)
const inked = (m, w = L) => ink(m, w);

export function paverTex(base = '#d98c5f', seed = 1, repeat = [10, 10]) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#7a4a34'; c.fillRect(0, 0, w, h);
    const n = 8, s = w / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const off = j % 2 ? s / 2 : 0, col = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.08);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(i * s + off + 3, j * s + 3, s - 6, s - 6);
      c.fillStyle = 'rgba(255,240,220,0.18)'; c.fillRect(i * s + off + 3, j * s + 3, s - 6, 5);
    }
  }, { repeat });
}
const awningTex = (a, b) => canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? b : a; c.fillRect(i * 32, 0, 32, h); } });
const signTexture = (text, bg, fg) => canvasTex(512, 128, (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16);
  c.fillStyle = fg; c.font = '800 76px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, w / 2, h / 2 + 5);
});

// one shop front: a coloured block with two floors of windows, shutters, an awning and a sign over the door
export function facade({ w = 5, h = 6, d = 1.2, color = '#f2b53a', trim = '#fff4dc', shutter = '#2f8f7a', awning = ['#e8452c', '#fff4dc'], sign = null, signBg = '#1e2a6e', signFg = '#ffd23a', seed = 1 } = {}) {
  const g = new THREE.Group();
  g.add(inked(M(rbox(w, h, d, 0.06), paint(color, { roughness: 0.55, clearcoat: 0.2 }), { at: [0, h / 2, -d / 2] })));
  g.add(inked(M(rbox(w + 0.2, 0.28, d + 0.2, 0.05), paint(trim, { roughness: 0.4 }), { at: [0, h + 0.1, -d / 2] })));
  const winM = glass('#3a6fd8', 0.85), frameM = paint(trim, { roughness: 0.35 }), shM = paint(shutter, { roughness: 0.45 });
  const lit = glow('#ffd88a', 1.4);
  const r = rng(seed);
  for (const fy of [h * 0.62]) for (const fx of [-w * 0.28, w * 0.28]) {
    g.add(inked(M(rbox(0.95, 1.25, 0.08, 0.03), frameM, { at: [fx, fy, 0.03] })));
    g.add(M(rbox(0.78, 1.08, 0.04), r() > 0.6 ? lit : winM, { at: [fx, fy, 0.07], cast: false }));
    g.add(M(rbox(0.06, 1.08, 0.05), frameM, { at: [fx, fy, 0.1], cast: false }));
    for (const s of [-1, 1]) g.add(inked(M(rbox(0.42, 1.25, 0.06, 0.02), shM, { at: [fx + s * 0.72, fy, 0.05], rot: [0, s * 0.18, 0] })));
    g.add(inked(M(rbox(1.1, 0.12, 0.3, 0.03), frameM, { at: [fx, fy - 0.68, 0.14] })));
    for (let k = 0; k < 3; k++) g.add(M(new THREE.SphereGeometry(0.11, 12, 10), paint(['#e8452c', '#ff8fb8', '#ffd23a'][k], { roughness: 0.4 }), { at: [fx - 0.3 + k * 0.3, fy - 0.55, 0.2] }));
  }
  // ground floor: a door and a big shop window under a striped awning
  g.add(inked(M(rbox(1.0, 2.1, 0.1, 0.03), paint('#5a2f22', { roughness: 0.4 }), { at: [-w * 0.25, 1.05, 0.04] })));
  g.add(M(new THREE.SphereGeometry(0.05, 10, 8), steel(0.2), { at: [-w * 0.25 + 0.36, 1.05, 0.12] }));
  g.add(inked(M(rbox(w * 0.38, 1.6, 0.08, 0.03), frameM, { at: [w * 0.2, 1.25, 0.03] })));
  g.add(M(rbox(w * 0.34, 1.42, 0.04), lit, { at: [w * 0.2, 1.25, 0.07], cast: false }));
  const aw = M(new THREE.PlaneGeometry(w * 0.9, 1.0), new THREE.MeshStandardMaterial({ map: awningTex(...awning), roughness: 0.6, side: THREE.DoubleSide }), { at: [0, 2.55, 0.45], rot: [-1.0, 0, 0] });
  g.add(aw);
  g.add(inked(M(rbox(w * 0.9, 0.08, 0.12, 0.03), paint(awning[0]), { at: [0, 2.12, 0.86] })));
  if (sign) {
    const sm = new THREE.MeshStandardMaterial({ map: signTexture(sign, signBg, signFg), roughness: 0.4 });
    g.add(inked(M(rbox(w * 0.6, 0.62, 0.1, 0.03), paint(signBg), { at: [0, h * 0.39, 0.05] })));
    const p = M(new THREE.PlaneGeometry(w * 0.58, 0.58), sm, { at: [0, h * 0.39, 0.105], cast: false });
    p.userData.noCollide = true;
    g.add(p);
  }
  return g;
}

export function planter(color = '#e8452c', seed = 1) {
  const g = new THREE.Group();
  g.add(inked(M(cyl(0.3, 0.5, 20, 0.24), paint(color, { roughness: 0.4 }), { at: [0, 0.25, 0] })));
  const r = rng(seed);
  for (let i = 0; i < 4; i++) g.add(inked(M(new THREE.SphereGeometry(0.28 - i * 0.03, 16, 12), paint(['#3fa34d', '#52b85a', '#2f8a42'][i % 3], { roughness: 0.6 }), { at: [(r() - 0.5) * 0.3, 0.7 + i * 0.12, (r() - 0.5) * 0.3] })));
  return g;
}
export function bench(color = '#2f8f7a') {
  const g = new THREE.Group(), wood = paint('#c97b3e', { roughness: 0.5 }), iron = paint(color, { roughness: 0.35 });
  for (let i = 0; i < 3; i++) g.add(inked(M(rbox(1.6, 0.05, 0.12, 0.02), wood, { at: [0, 0.46, -0.16 + i * 0.15] })));
  for (let i = 0; i < 2; i++) g.add(inked(M(rbox(1.6, 0.12, 0.05, 0.02), wood, { at: [0, 0.7 + i * 0.16, -0.26], rot: [-0.15, 0, 0] })));
  for (const x of [-0.7, 0.7]) g.add(inked(M(rbox(0.06, 0.46, 0.45, 0.02), iron, { at: [x, 0.23, -0.05] })));
  return g;
}
export function hydrant() {
  const g = new THREE.Group(), red = paint('#e8322d', { roughness: 0.25 });
  g.add(inked(M(cyl(0.13, 0.55, 18), red, { at: [0, 0.3, 0] })));
  g.add(inked(M(new THREE.SphereGeometry(0.14, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), red, { at: [0, 0.57, 0] })));
  for (const s of [-1, 1]) g.add(inked(M(cyl(0.06, 0.12, 12), red, { at: [s * 0.16, 0.38, 0], rot: [0, 0, Math.PI / 2] })));
  g.add(inked(M(cyl(0.18, 0.06, 18), red, { at: [0, 0.05, 0] })));
  return g;
}
export function mailbox() {
  const g = new THREE.Group(), blue = paint('#2a5fd0', { roughness: 0.3 });
  g.add(inked(M(rbox(0.5, 0.8, 0.45, 0.1), blue, { at: [0, 0.75, 0] })));
  g.add(inked(M(rbox(0.3, 0.05, 0.05, 0.01), matte('#16141a'), { at: [0, 0.98, 0.23] })));
  for (const x of [-0.18, 0.18]) g.add(inked(M(rbox(0.06, 0.35, 0.3, 0.01), blue, { at: [x, 0.18, 0] })));
  return g;
}
export function cafeTable(color = '#ffd23a') {
  const g = new THREE.Group();
  g.add(inked(M(cyl(0.4, 0.04, 24), paint(color, { roughness: 0.3 }), { at: [0, 0.72, 0] })));
  g.add(inked(M(cyl(0.03, 0.7, 10), steel(0.2), { at: [0, 0.36, 0] })));
  g.add(inked(M(cyl(0.22, 0.03, 18), steel(0.2), { at: [0, 0.015, 0] })));
  g.add(inked(M(cyl(0.06, 0.12, 14, 0.05), paint('#ffffff', { roughness: 0.2 }), { at: [0.1, 0.8, 0.05] })));
  // a parasol
  g.add(inked(M(cyl(0.02, 1.6, 8), steel(0.2), { at: [0, 1.3, 0] })));
  g.add(inked(M(new THREE.ConeGeometry(0.95, 0.35, 12, 1, true), new THREE.MeshStandardMaterial({ map: awningTex('#e8452c', '#fff4dc'), roughness: 0.6, side: THREE.DoubleSide }), { at: [0, 2.15, 0] })));
  return g;
}
export function streetLamp() {
  const g = new THREE.Group(), iron = paint('#1f2a44', { roughness: 0.3 });
  g.add(inked(M(cyl(0.06, 3.4, 12), iron, { at: [0, 1.7, 0] })));
  g.add(inked(M(cyl(0.16, 0.25, 14), iron, { at: [0, 0.12, 0] })));
  g.add(inked(M(rbox(0.32, 0.4, 0.32, 0.05), glass('#ffe9a8', 0.6), { at: [0, 3.55, 0] })));
  g.add(M(new THREE.SphereGeometry(0.1, 12, 10), glow('#ffd88a', 2.2), { at: [0, 3.55, 0], cast: false }));
  g.add(inked(M(new THREE.ConeGeometry(0.26, 0.2, 4), iron, { at: [0, 3.85, 0], rot: [0, Math.PI / 4, 0] })));
  return g;
}
export function paving(w, d, base = '#d98c5f', seed = 1) {
  return M(new THREE.PlaneGeometry(w, d), mapped(paverTex(base, seed, [w / 3, d / 3]), 0.7), { rot: [-Math.PI / 2, 0, 0], cast: false });
}
export { tree, crate };
