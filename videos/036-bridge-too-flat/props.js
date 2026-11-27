// 036 props: a Thames sailing barge, a rowing boat, an early broad-gauge locomotive and carriages, held props (maul,
// telescope, drawing roll), riverside dressing (houses, a church, a hut, timber and brick stacks, a derrick crane, a
// wheelbarrow, a sign), an in-world dimension marker, and rain. Everything is geometry made in code.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, copper, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, rng, signTex, scatter } from '@kit/toy/parts.js';
import { brickTex, timberMat, GAUGE } from './bridge.js';

const TAU = Math.PI * 2;

// ---- held props (inked, like the people) ----
export function maul() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.02, 0.62, 8), matte('#a8794a', 0.8), { at: [0, 0.2, 0] }), 0.012));
  g.add(ink(M(cyl(0.085, 0.28, 14), matte('#7a5232', 0.75), { at: [0, 0.52, 0], rot: [0, 0, Math.PI / 2] }), 0.012));
  for (const s of [-1, 1]) g.add(M(cyl(0.088, 0.03, 14), iron(0.4), { at: [s * 0.12, 0.52, 0], rot: [0, 0, Math.PI / 2] }));
  return g;
}
export const MAUL_GRIP = { pos: [0, -0.05, 0.02], rot: [1.25, 0, 0] };
export function telescope() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.032, 0.26, 14), brass(0.18), { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.1] }), 0.01));
  g.add(ink(M(cyl(0.024, 0.2, 12), brass(0.22), { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.3] }), 0.01));
  g.add(M(cyl(0.036, 0.05, 14), matte('#2a2026', 0.6), { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.04] }));
  return g;
}
export function drawingRoll() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.04, 0.6, 14), matte('#efe6cf', 0.8), { rot: [0, 0, Math.PI / 2] }), 0.01));
  g.add(M(cyl(0.042, 0.03, 14), matte('#b3262a', 0.7), { rot: [0, 0, Math.PI / 2], at: [0.1, 0, 0] }));
  return g;
}

// ---- boats ----
// A Thames sailing barge: flat black hull with a red rubbing band, leeboards, hatches under a tarpaulin, a cabin with a
// stove pipe, a spritsail and foresail in tan, tiller and rope coils. Bow toward +x; waterline y = 0.
export function makeBarge({ len = 14, beam = 3.6 } = {}) {
  const g = new THREE.Group(), hullM = paint('#24212a', { roughness: 0.4 }), H = 1.5;
  const sh = new THREE.Shape();
  sh.moveTo(-len / 2, -beam / 2); sh.lineTo(len / 2 - 2.6, -beam / 2);
  sh.quadraticCurveTo(len / 2, -beam / 2 + 0.2, len / 2, 0); sh.quadraticCurveTo(len / 2, beam / 2 - 0.2, len / 2 - 2.6, beam / 2);
  sh.lineTo(-len / 2, beam / 2); sh.lineTo(-len / 2, -beam / 2);
  const hull = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 });
  hull.rotateX(-Math.PI / 2);
  g.add(M(hull, hullM, { at: [0, -0.7, 0] }));
  // deck and rubbing band
  const deck = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false });
  deck.rotateX(-Math.PI / 2); deck.scale(0.97, 1, 0.94);
  g.add(M(deck, mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#9a7a56'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,40,30,0.4)'; c.lineWidth = 2; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, { repeat: [0.2, 0.6] }), 0.8), { at: [0, H - 0.66, 0] }));
  const strake = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false });
  strake.rotateX(-Math.PI / 2); strake.scale(1.012, 1, 1.03);
  g.add(M(strake, paint('#b8342c'), { at: [0, H - 0.95, 0] }));
  // hatch with a tarpaulin, cabin, stove pipe
  g.add(M(rbox(6.0, 0.6, 2.4, 0.15), matte('#4d5a44', 0.9), { at: [0.8, H - 0.3, 0] }));
  for (const x of [-1.6, 0, 1.6, 3.2]) g.add(M(rbox(0.06, 0.62, 2.45, 0.02), matte('#2a2420', 0.9), { at: [x - 0.5, H - 0.3, 0] }));
  g.add(M(rbox(2.2, 0.8, 2.3, 0.08), paint('#d9c99e', { roughness: 0.4 }), { at: [-len / 2 + 1.8, H - 0.25, 0] }));
  g.add(M(rbox(2.3, 0.1, 2.4, 0.03), paint('#2f6b3a'), { at: [-len / 2 + 1.8, H + 0.17, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.4, 0.3, 0.02, 0.01), glass(), { at: [-len / 2 + 1.8, H - 0.15, s * 1.16] }));
  g.add(M(cyl(0.07, 0.8, 10), iron(0.4), { at: [-len / 2 + 2.4, H + 0.6, 0.6] }), M(cyl(0.1, 0.1, 10), iron(0.4), { at: [-len / 2 + 2.4, H + 1.0, 0.6] }));
  // leeboards
  for (const s of [-1, 1]) {
    const lb = new THREE.Shape();
    lb.moveTo(-0.4, 0); lb.lineTo(0.4, 0); lb.quadraticCurveTo(0.9, -2.0, 0, -2.6); lb.quadraticCurveTo(-0.9, -2.0, -0.4, 0);
    const geo = new THREE.ExtrudeGeometry(lb, { depth: 0.1, bevelEnabled: false });
    g.add(M(geo, timberMat('#5a3a26', 41), { at: [2.6, H - 0.45, s * (beam / 2 + 0.08)], rot: [0, s > 0 ? 0 : Math.PI, 0] }));
  }
  // mast, sprit, sails
  const MX = 2.8, MH = 7.4; // the mast kept low (Thames barges lower theirs for bridges)
  g.add(M(cyl(0.12, MH, 12, 0.08), timberMat('#a07a4c', 43), { at: [MX, H + MH / 2 - 0.3, 0] }));
  g.add(M(cyl(0.07, 6.6, 10), timberMat('#a07a4c', 44), { at: [MX - 2.0, H + 3.8, 0], rot: [0, 0, 0.62] }));
  const sailM = new THREE.MeshStandardMaterial({ color: '#a8552e', roughness: 0.85, side: THREE.DoubleSide });
  const sail = (pts, bow = 0.25) => {
    const geo = new THREE.BufferGeometry();
    const [a, b, c, d] = pts.map((p) => new THREE.Vector3(...p)), n = 8, P = [], I = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const u = i / n, v = j / n;
      const p = a.clone().lerp(b, u).lerp(d.clone().lerp(c, u), v);
      p.z += Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * bow;
      P.push(p.x, p.y, p.z);
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = i * (n + 1) + j; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals();
    return M(geo, sailM);
  };
  g.add(sail([[MX - 0.1, H + 1.2, 0.05], [MX - 0.1, H + MH - 1.0, 0.05], [MX - 4.2, H + 6.4, 0.3], [MX - 3.8, H + 1.4, 0.3]], 0.4));
  g.add(sail([[MX + 0.2, H + MH - 2.2, 0], [len / 2 - 0.2, H + 0.3, 0], [MX + 0.6, H + 1.1, 0.2], [MX + 0.3, H + 4.2, 0.1]], 0.3));
  // stays
  const rope = matte('#3a3028', 0.9);
  g.add(M(pipe([[MX, H + MH - 0.4, 0], [len / 2 + 0.5, H - 0.2, 0]], 0.02, 4, 4), rope));
  for (const s of [-1, 1]) g.add(M(pipe([[MX, H + MH - 1.2, 0], [MX - 1.2, H - 0.1, s * (beam / 2)]], 0.018, 4, 4), rope));
  // tiller and rope coils
  g.add(M(cyl(0.05, 1.8, 8), timberMat('#a07a4c', 45), { at: [-len / 2 + 0.2, H + 0.25, 0], rot: [0, 0, Math.PI / 2 - 0.2] }));
  for (const x of [len / 2 - 2.2, -1.8]) g.add(M(new THREE.TorusGeometry(0.28, 0.07, 8, 18), matte('#c9a86a', 0.8), { at: [x, H - 0.6, 1.0], rot: [Math.PI / 2, 0, 0] }));
  g.userData = { deckY: H - 0.6, tiller: [-len / 2 + 1.0, H - 0.6, 0.5] };
  return g;
}
const glass = () => new THREE.MeshPhysicalMaterial({ color: '#bfe0ee', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.6 });

export function rowingBoat(color = '#2f6b8a') {
  const g = new THREE.Group();
  const geo = lathe([[0, -0.38], [0.5, -0.32], [0.72, -0.05], [0.75, 0.2], [0.7, 0.2], [0.66, -0.02], [0.46, -0.27], [0, -0.32]], 24);
  g.add(M(geo, paint(color), { scale: [3.0, 1, 1] }));
  g.add(M(new THREE.TorusGeometry(0.73, 0.04, 6, 32), matte('#8a6238', 0.7), { at: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0], scale: [3.0, 1, 1] }));
  for (const x of [-0.9, 0, 0.9]) g.add(M(rbox(0.3, 0.05, 1.3, 0.02), timberMat('#a07a4c', 46), { at: [x, 0.05, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.025, 2.6, 6), timberMat('#c29a64', 47), { at: [0.2, 0.18, s * 0.4], rot: [0, 0.1 * s, Math.PI / 2] }));
  return g;
}

// ---- railway ----
function wheel(R, spokes, color) {
  const g = new THREE.Group();
  g.add(M(new THREE.TorusGeometry(R - 0.05, 0.06, 10, 40), steel(0.3)));
  g.add(M(new THREE.TorusGeometry(R - 0.13, 0.04, 8, 40), paint(color)));
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * TAU;
    g.add(M(rbox(0.055, R - 0.16, 0.05, 0.01), paint(color), { at: [Math.cos(a) * (R - 0.12) / 2, Math.sin(a) * (R - 0.12) / 2, 0], rot: [0, 0, a - Math.PI / 2] }));
  }
  g.add(M(cyl(R * 0.2, 0.14, 18), paint(color), { rot: [Math.PI / 2, 0, 0] }), M(cyl(R * 0.1, 0.18, 14), brass(0.18), { rot: [Math.PI / 2, 0, 0] }));
  return g;
}
// An early broad-gauge express engine in our own design: green boiler with brass bands, a tall copper-capped chimney,
// a brass dome, a big single driving wheel with a brass splasher, red buffer beam, and a four-wheeled tender.
// Chimney end toward +x; y = 0 is the rail top. userData.roll(dist) turns the wheels.
export function makeLoco() {
  const g = new THREE.Group(), Z = GAUGE / 2;
  const grn = paint('#2f6b3a'), blk = paint('#1d1c22', { roughness: 0.3 }), red = paint('#a8342c');
  const BY = 2.0, BR = 0.7;
  for (const s of [-1, 1]) g.add(M(rbox(5.4, 0.3, 0.12, 0.03), blk, { at: [0, 0.95, s * 0.95] }));
  g.add(M(rbox(0.16, 0.42, 2.9, 0.04), red, { at: [2.75, 1.0, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.13, 0.26, 14), blk, { at: [2.95, 1.0, s * 0.95], rot: [0, 0, Math.PI / 2] }), M(cyl(0.09, 0.04, 14), brass(0.2), { at: [3.1, 1.0, s * 0.95], rot: [0, 0, Math.PI / 2] }));
  g.add(M(cyl(BR, 3.4, 40), grn, { at: [0.6, BY, 0], rot: [0, 0, Math.PI / 2] }));
  for (const x of [-0.7, 0.4, 1.5]) g.add(M(band(BR, 0.1, 0.015), brass(0.16), { at: [x, BY, 0], rot: [0, 0, -Math.PI / 2] }));
  g.add(M(cyl(BR + 0.04, 0.6, 40), blk, { at: [2.4, BY, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(cyl(0.12, 0.05, 16), brass(0.2), { at: [2.72, BY, 0], rot: [0, 0, Math.PI / 2] }));
  // chimney with copper cap, dome, safety valve
  g.add(M(lathe([[0.22, 0], [0.18, 0.1], [0.17, 1.3], [0.2, 1.36]], 24), blk, { at: [2.4, BY + BR - 0.08, 0] }));
  g.add(M(lathe([[0.2, 0], [0.28, 0.12], [0.3, 0.26], [0.26, 0.3], [0.2, 0.22]], 24), copper(0.25), { at: [2.4, BY + BR + 1.26, 0] }));
  g.add(M(lathe([[0.32, 0], [0.32, 0.12], [0.28, 0.3], [0.16, 0.45], [0.04, 0.5], [0, 0.5]], 28), brass(0.14), { at: [0.2, BY + BR - 0.06, 0] }));
  g.add(M(cyl(0.06, 0.3, 10), brass(0.2), { at: [-0.9, BY + BR + 0.12, 0] }));
  // firebox with a raised brass-edged top, cab spectacle plate
  g.add(M(rbox(1.2, 1.7, 1.7, 0.08), grn, { at: [-1.6, 1.9, 0] }));
  g.add(M(rbox(1.25, 0.08, 1.75, 0.02), brass(0.2), { at: [-1.6, 2.78, 0] }));
  g.add(M(rbox(0.1, 1.3, 2.0, 0.03), grn, { at: [-2.25, 2.45, 0] }));
  g.add(M(rbox(0.9, 0.08, 2.1, 0.02), iron(0.5), { at: [-2.7, 1.1, 0] }));
  // wheels: a single big driver with a brass-lined splasher, small leading and trailing wheels
  const ws = [];
  const addW = (x, R, n) => { for (const s of [-1, 1]) { const w = wheel(R, n, '#2f6b3a'); w.position.set(x, R, s * Z); if (s < 0) w.rotation.y = Math.PI; g.add(w); ws.push([w, s, R]); } };
  addW(0.4, 1.2, 16); addW(2.0, 0.6, 10); addW(-1.4, 0.6, 10);
  for (const s of [-1, 1]) {
    const sp = new THREE.CylinderGeometry(1.3, 1.3, 0.3, 30, 1, true, 0, Math.PI);
    sp.rotateX(Math.PI / 2); sp.rotateZ(-Math.PI / 2);
    g.add(M(sp, grn, { at: [0.4, 1.2, s * (Z + 0.05)], rot: [0, 0, Math.PI / 2] }));
    g.add(M(new THREE.TorusGeometry(1.3, 0.03, 6, 30, Math.PI), brass(0.2), { at: [0.4, 1.2, s * (Z + 0.21)] }));
  }
  // name plate
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(1.0, 0.24), mapped(signTex(['G W R'], { w: 512, h: 128, bg: '#2a2026', fg: '#f6c35a', border: '#f6c35a' }), 0.4, { metalness: 0.3 }), { at: [0.4, 2.62, s * (Z + 0.3)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  // tender
  const t = new THREE.Group();
  t.position.x = -4.6;
  g.add(t);
  t.add(M(rbox(3.4, 1.3, 2.5, 0.06), grn, { at: [0, 1.6, 0] }), M(rbox(3.45, 0.08, 2.55, 0.02), brass(0.2), { at: [0, 2.28, 0] }));
  const coal = matte('#18161b', 0.5), r = rng(9);
  for (let i = 0; i < 14; i++) t.add(M(new THREE.IcosahedronGeometry(0.15 + r() * 0.1, 0), coal, { at: [-1.2 + r() * 2.4, 2.3 + r() * 0.15, (r() - 0.5) * 2.0] }));
  for (const x of [-1.0, 1.0]) for (const s of [-1, 1]) { const w = wheel(0.6, 10, '#1d1c22'); w.position.set(x, 0.6, s * Z); if (s < 0) w.rotation.y = Math.PI; t.add(w); ws.push([w, s, 0.6]); }
  g.userData = { roll: (d) => { for (const [w, s, R] of ws) w.rotation.z = -s * (d / R); }, chimney: [2.4, BY + BR + 1.6, 0], len: 8.6 };
  return g;
}
// A first-class carriage of the time: three compartments with door windows, cream upper panels, brown lower, a roof
// with lamps, and four wheels.
export function makeCoach(seed = 1) {
  const g = new THREE.Group(), Z = GAUGE / 2, L = 6.4;
  const brown = paint('#5a2e24', { roughness: 0.35 }), cream = paint('#e9dcc0', { roughness: 0.35 });
  g.add(M(rbox(L, 0.25, 2.6, 0.03), paint('#1d1c22', { roughness: 0.4 }), { at: [0, 1.0, 0] }));
  g.add(M(rbox(L, 0.9, 2.8, 0.05), brown, { at: [0, 1.6, 0] }), M(rbox(L, 0.8, 2.8, 0.05), cream, { at: [0, 2.45, 0] }));
  g.add(M(rbox(L + 0.2, 0.2, 3.0, 0.08), matte('#3a3438', 0.6), { at: [0, 2.95, 0] }));
  for (let k = 0; k < 3; k++) {
    const x = -L / 3 + (k * L) / 3;
    for (const s of [-1, 1]) {
      g.add(M(rbox(0.6, 0.5, 0.02, 0.02), new THREE.MeshPhysicalMaterial({ color: '#2a3446', roughness: 0.08, clearcoat: 1 }), { at: [x, 2.45, s * 1.41] }));
      g.add(M(rbox(0.04, 1.6, 0.03, 0.01), brass(0.25), { at: [x - 0.5, 2.0, s * 1.42] }), M(rbox(0.04, 1.6, 0.03, 0.01), brass(0.25), { at: [x + 0.5, 2.0, s * 1.42] }));
    }
    g.add(M(cyl(0.12, 0.2, 12), brass(0.2), { at: [x, 3.12, 0] }));
  }
  const ws = [];
  for (const x of [-1.9, 1.9]) for (const s of [-1, 1]) { const w = wheel(0.55, 10, '#3a2a22'); w.position.set(x, 0.55, s * Z); if (s < 0) w.rotation.y = Math.PI; g.add(w); ws.push([w, s, 0.55]); }
  for (const s of [-1, 1]) g.add(M(cyl(0.1, 0.3, 12), matte('#2a2026', 0.6), { at: [s * (L / 2 + 0.15), 1.0, 0.9], rot: [0, 0, Math.PI / 2] }), M(cyl(0.1, 0.3, 12), matte('#2a2026', 0.6), { at: [s * (L / 2 + 0.15), 1.0, -0.9], rot: [0, 0, Math.PI / 2] }));
  g.userData = { roll: (d) => { for (const [w, s, R] of ws) w.rotation.z = -s * (d / R); }, len: L + 0.6 };
  return g;
}

// ---- riverside dressing ----
export function house({ w = 6, d = 5, h = 5, seed = 1, wall = '#d8c3a0', roof = '#6a4a44', brick = false } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const wm = brick ? new THREE.MeshStandardMaterial({ map: brickTex(seed + 20, '#a85a40', 1.5), roughness: 0.85 }) : matte(wall, 0.85);
  g.add(M(new THREE.BoxGeometry(w, h, d), wm, { at: [0, h / 2, 0] }));
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2 - 0.3, 0); sh.lineTo(w / 2 + 0.3, 0); sh.lineTo(0, h * 0.55); sh.lineTo(-w / 2 - 0.3, 0);
  const rf = new THREE.ExtrudeGeometry(sh, { depth: d + 0.6, bevelEnabled: false });
  rf.translate(0, 0, -d / 2 - 0.3);
  g.add(M(rf, matte(roof, 0.75), { at: [0, h, 0] }));
  g.add(M(rbox(0.7, 1.6, 0.7, 0.04), matte('#8a5a44', 0.8), { at: [w * 0.25, h + h * 0.4, 0] }));
  const win = paint('#2a3446', { roughness: 0.15 }), frame = matte('#f1ead8', 0.7);
  const nx = Math.max(1, Math.floor(w / 2));
  for (let i = 0; i < nx; i++) for (const y of [h * 0.3, h * 0.72]) {
    const x = -w / 2 + (w * (i + 0.5)) / nx;
    g.add(M(rbox(0.9, 1.1, 0.06, 0.02), frame, { at: [x, y, d / 2 + 0.02] }), M(rbox(0.7, 0.9, 0.06, 0.02), win, { at: [x, y, d / 2 + 0.04] }));
  }
  g.add(M(rbox(1.0, 2.0, 0.1, 0.03), paint(['#2f6b3a', '#7a2a32', '#27344f'][Math.floor(r() * 3)]), { at: [w / 2 - 1.0, 1.0, d / 2 + 0.03] }));
  return g;
}
export function church() {
  const g = new THREE.Group(), stone = matte('#cbbd9e', 0.85);
  g.add(M(new THREE.BoxGeometry(12, 7, 7), stone, { at: [0, 3.5, 0] }));
  const sh = new THREE.Shape(); sh.moveTo(-3.8, 0); sh.lineTo(3.8, 0); sh.lineTo(0, 3.4); sh.lineTo(-3.8, 0);
  const rf = new THREE.ExtrudeGeometry(sh, { depth: 12.4, bevelEnabled: false }); rf.rotateY(Math.PI / 2); rf.translate(-6.2, 0, 0);
  g.add(M(rf, matte('#5a5560', 0.7), { at: [0, 7, 0] }));
  g.add(M(new THREE.BoxGeometry(3.6, 14, 3.6), stone, { at: [-7.5, 7, 0] }));
  g.add(M(new THREE.ConeGeometry(2.4, 9, 4), matte('#5a5560', 0.7), { at: [-7.5, 18.5, 0], rot: [0, Math.PI / 4, 0] }));
  g.add(M(new THREE.CircleGeometry(0.8, 20), paint('#e9dcc0'), { at: [-7.5, 11.5, 1.82] }));
  return g;
}
export function hut() {
  const g = new THREE.Group(), w = timberMat('#7a5a3c', 51);
  g.add(M(new THREE.BoxGeometry(4, 2.6, 3), w, { at: [0, 1.3, 0] }));
  g.add(M(rbox(4.6, 0.15, 3.8, 0.03), matte('#3a3438', 0.7), { at: [0, 2.7, 0], rot: [0.12, 0, 0] }));
  g.add(M(rbox(0.9, 1.9, 0.08, 0.02), timberMat('#5a3a26', 52), { at: [0.9, 0.95, 1.52] }));
  g.add(M(rbox(0.8, 0.6, 0.06, 0.02), paint('#2a3446', { roughness: 0.15 }), { at: [-0.8, 1.6, 1.52] }));
  g.add(M(cyl(0.08, 1.0, 8), iron(0.4), { at: [-1.4, 3.1, -0.5] }));
  return g;
}
export function timberStack(n = 8, len = 4, seed = 1) {
  const g = new THREE.Group(), r = rng(seed), m = timberMat(TIMBER_C, seed);
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / 4), col = i % 4;
    g.add(M(new THREE.BoxGeometry(len, 0.3, 0.3), m, { at: [(r() - 0.5) * 0.2, 0.15 + row * 0.31, col * 0.34 - 0.5], rot: [0, (r() - 0.5) * 0.04, 0] }));
  }
  return g;
}
const TIMBER_C = '#b0834f';
export function brickPallet(seed = 1) {
  const g = new THREE.Group();
  g.add(M(rbox(1.4, 0.15, 1.0, 0.02), timberMat('#8a6238', seed), { at: [0, 0.08, 0] }));
  const t = brickTex(seed + 30, '#b65a3c', 0.9).clone(); t.repeat.set(1.4, 1.2); t.needsUpdate = true;
  g.add(M(new THREE.BoxGeometry(1.3, 0.9, 0.9), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }), { at: [0, 0.6, 0] }));
  return g;
}
export function wheelbarrow() {
  const g = new THREE.Group(), w = timberMat('#9a7048', 61);
  g.add(M(rbox(1.0, 0.35, 0.7, 0.03), w, { at: [0, 0.6, 0] }));
  g.add(M(new THREE.TorusGeometry(0.22, 0.05, 8, 18), iron(0.4), { at: [0.7, 0.25, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.03, 1.6, 6), w, { at: [-0.1, 0.55, s * 0.3], rot: [0, 0, Math.PI / 2 + 0.2] }), M(cyl(0.025, 0.4, 6), w, { at: [-0.3, 0.25, s * 0.3] }));
  return g;
}
// A timber derrick crane: mast, jib, guy ropes, a hook and a hanging bucket.
export function derrick(h = 9) {
  const g = new THREE.Group(), w = timberMat('#a07a4c', 71), rope = matte('#3a3028', 0.9);
  g.add(M(cyl(0.18, h, 10, 0.14), w, { at: [0, h / 2, 0] }));
  g.add(M(cyl(0.13, h * 0.9, 10), w, { at: [h * 0.32, h * 0.45, 0], rot: [0, 0, -0.75] }));
  for (const a of [0.6, 2.6, 4.4]) g.add(M(pipe([[0, h, 0], [Math.cos(a) * h * 0.9, 0, Math.sin(a) * h * 0.9]], 0.025, 4, 4), rope, { cast: false }));
  const tip = [h * 0.32 + Math.sin(0.75) * h * 0.45, h * 0.45 + Math.cos(0.75) * h * 0.45, 0];
  g.add(M(pipe([[0, h * 0.95, 0], tip], 0.03, 4, 4), rope));
  g.add(M(pipe([tip, [tip[0], tip[1] - 3.5, 0]], 0.02, 4, 4), rope));
  g.add(M(lathe([[0.3, 0], [0.4, 0.6], [0.42, 0.6], [0, 0.05]], 16), iron(0.45), { at: [tip[0], tip[1] - 4.1, 0] }));
  g.add(M(cyl(0.5, 0.4, 14), iron(0.45), { at: [0, 0.2, 0] }));
  return g;
}
export function signPost(lines, { w = 2.4, h = 0.9, post = 2.4 } = {}) {
  const g = new THREE.Group(), wd = timberMat('#6e4d34', 81);
  for (const s of [-1, 1]) g.add(M(rbox(0.12, post + h, 0.12, 0.02), wd, { at: [s * (w / 2 - 0.15), (post + h) / 2, 0] }));
  g.add(M(rbox(w, h, 0.08, 0.02), wd, { at: [0, post + h / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(w - 0.12, h - 0.12), mapped(signTex(lines, { w: 512, h: Math.round((512 * h) / w), bg: '#efe6d0', fg: '#2a2430', border: '#7a2a32' }), 0.7), { at: [0, post + h / 2, 0.045], cast: false }));
  return g;
}
export function mooringPost() {
  const g = new THREE.Group();
  g.add(M(cyl(0.16, 2.2, 10), timberMat('#5a3a26', 91), { at: [0, 0.6, 0] }), M(cyl(0.18, 0.08, 10), iron(0.4), { at: [0, 1.6, 0] }));
  return g;
}
export function reeds(area, n = 300, seed = 1) {
  const r = rng(seed), [x0, z0, x1, z1] = area;
  const geo = new THREE.ConeGeometry(0.05, 1.4, 4); geo.translate(0, 0.7, 0);
  return scatter(geo, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), n, (i, d) => {
    d.position.set(x0 + r() * (x1 - x0), 0, z0 + r() * (z1 - z0));
    d.rotation.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3);
    d.scale.set(1, 0.6 + r() * 0.9, 1);
  }, { colors: ['#7d9a4e', '#8fa85a', '#a3a85a', '#6a8a44'] });
}

// ---- in-world marks ----
// A dimension marker: a bright line from a to b with arrowheads and end ticks, growing out from the middle.
// update(k): 0 hidden .. 1 fully drawn.
export function dimension(a, b, { color = '#ffd36a', r = 0.07, tick = 0.7, normal = [0, 0, 1] } = {}) {
  const g = new THREE.Group(), A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), mid = A.clone().add(Bv).multiplyScalar(0.5);
  const dir = Bv.clone().sub(A), len = dir.length(); dir.normalize();
  const mat = glow(color, 2.2);
  const line = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), mat);
  const heads = [0, 1].map(() => new THREE.Mesh(new THREE.ConeGeometry(r * 3, r * 8, 12), mat));
  const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(...normal)).normalize();
  const ticks = [A, Bv].map((p) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.8, tick, 8), mat); m.position.copy(p); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), side); return m; });
  g.add(line, ...heads, ...ticks);
  const up = new THREE.Vector3(0, 1, 0);
  g.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  return {
    g,
    update(k) {
      g.visible = k > 0.001;
      if (!g.visible) return;
      const half = (len / 2) * Math.min(1, k);
      line.position.copy(mid); line.scale.set(1, Math.max(0.001, 2 * half - r * 12), 1); line.quaternion.setFromUnitVectors(up, dir);
      heads[0].position.copy(mid).addScaledVector(dir, half - r * 4); heads[0].quaternion.setFromUnitVectors(up, dir);
      heads[1].position.copy(mid).addScaledVector(dir, -half + r * 4); heads[1].quaternion.setFromUnitVectors(up, dir.clone().negate());
      for (const t of ticks) t.scale.setScalar(k >= 1 ? 1 : 0.001);
    },
  };
}

// Rain: thin bright streaks falling through a box, slanted by the wind. A pure function of t.
export function rain({ box = [-40, 40, 0, 30, -20, 40], count = 2600, speed = 16, len = 0.9, wind = [0.25, 0.1], color = '#d8e2ee', opacity = 0.55, seed = 3 } = {}) {
  const r = rng(seed), [x0, x1, y0, y1, z0, z1] = box, H = y1 - y0;
  const drops = Array.from({ length: count }, () => ({ x: x0 + r() * (x1 - x0), z: z0 + r() * (z1 - z0), ph: r() * H, sp: speed * (0.85 + r() * 0.3) }));
  const pos = new Float32Array(count * 6);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  return {
    g: lines,
    update(t) {
      drops.forEach((d, i) => {
        const fall = (d.ph + t * d.sp) % H, y = y1 - fall, drift = fall / d.sp;
        const x = d.x + wind[0] * d.sp * drift, z = d.z + wind[1] * d.sp * drift;
        pos.set([x, y, z, x - wind[0] * len, y + len, z - wind[1] * len], i * 6);
      });
      geo.attributes.position.needsUpdate = true;
    },
  };
}

// A presentation model of one flat arch on a baseboard, with its timber frame underneath (for the boardroom table).
// About 1.3 m long; origin on the table top, centred.
export function archModel() {
  const g = new THREE.Group();
  const SP = 1.0, RS = 0.19, Y0 = 0.08, TH = 0.06, WD = 0.32, L = 0.75;
  g.add(M(rbox(1.5, 0.05, 0.6, 0.012), timberMat('#6a3c24', 101), { at: [0, 0.025, 0] }));
  g.add(M(new THREE.PlaneGeometry(1.36, 0.46), matte('#4f7d8a', 0.3), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.052, 0], cast: false })); // the river, painted
  const sh = new THREE.Shape();
  sh.moveTo(-L, 0.05); sh.lineTo(-SP / 2, 0.05); sh.lineTo(-SP / 2, Y0);
  for (let i = 1; i < 24; i++) { const th = Math.PI - (Math.PI * i) / 24; sh.lineTo((SP / 2) * Math.cos(th), Y0 + RS * Math.sin(th)); }
  sh.lineTo(SP / 2, Y0); sh.lineTo(SP / 2, 0.05); sh.lineTo(L, 0.05); sh.lineTo(L, Y0 + RS + TH + 0.04); sh.lineTo(-L, Y0 + RS + TH + 0.04); sh.lineTo(-L, 0.05);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: WD, bevelEnabled: false });
  geo.translate(0, 0, -WD / 2);
  const bt = brickTex(77, '#b65a3c', 0.25);
  g.add(M(geo, new THREE.MeshStandardMaterial({ map: bt, roughness: 0.7 })));
  g.add(M(rbox(1.52, 0.02, WD + 0.04, 0.005), matte('#d9ccb1', 0.7), { at: [0, Y0 + RS + TH + 0.05, 0] }));
  // the timber frame under it: posts and a curved lagging strip
  const tm = timberMat('#c29a64', 103);
  for (const x of [-0.36, -0.18, 0, 0.18, 0.36]) {
    const y = Y0 + RS * Math.sqrt(Math.max(0, 1 - (x / (SP / 2)) ** 2));
    for (const z of [-0.1, 0.1]) g.add(M(new THREE.BoxGeometry(0.018, y - 0.06, 0.018), tm, { at: [x, 0.05 + (y - 0.06) / 2, z] }));
  }
  const lag = [];
  for (let i = 0; i <= 20; i++) { const x = -0.46 + (0.92 * i) / 20; lag.push([x, Y0 + RS * Math.sqrt(Math.max(0, 1 - (x / (SP / 2)) ** 2)) - 0.012]); }
  const lsh = new THREE.Shape();
  lag.forEach(([x, y], i) => (i ? lsh.lineTo(x, y) : lsh.moveTo(x, y)));
  for (let i = lag.length - 1; i >= 0; i--) lsh.lineTo(lag[i][0], lag[i][1] - 0.02);
  const lg = new THREE.ExtrudeGeometry(lsh, { depth: WD - 0.02, bevelEnabled: false });
  lg.translate(0, 0, -(WD - 0.02) / 2);
  g.add(M(lg, tm));
  g.userData = { timber: [0.18, Y0 + RS * 0.9 - 0.04, 0.16] };
  return g;
}
