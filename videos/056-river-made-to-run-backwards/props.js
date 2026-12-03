// 056 props: the people, the textures, and the things the kit lacks: brick warehouses, the iron swing bridge, a tug and
// a schooner, the water-intake crib on the lake, flow arrows and leaves for the river, the steam shovel and the dump
// carts of the great cut, a cableway, the St. Louis courthouse, a Mississippi steamboat, the canal's lift gates, rain.
// Nothing here moves by itself: the places drive everything from t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, plankTex, signTex, rng } from '@kit/toy/parts.js';

const TAU = Math.PI * 2;

// ---- people ---------------------------------------------------------------------------------------------------
export const WOMAN = { costume: { kind: 'dress', color: '#3f6a8a', print: '#f3e6cc', cardigan: '#a8452f' }, hat: 'straw', hatOpt: { color: '#e9cf8a', band: '#a8452f' }, hair: 'bun', hairColor: '#5a3420' };
export const DIGGERS = [
  { costume: { kind: 'overalls', denim: '#4b6b96', shirt: '#e8dcc0' }, hat: 'cap', hatOpt: { color: '#5a4a3a' }, hairColor: '#3a2a20', moustache: true },
  { costume: { kind: 'worker', shirt: '#b8784a', braces: '#3a2a22', check: '#9a5a36' }, hat: 'flat', hatOpt: { color: '#3f4a5a' }, hairColor: '#5a3a22' },
  { costume: { kind: 'overalls', denim: '#6a5a44', shirt: '#d8c8a0' }, hat: 'cap', hatOpt: { color: '#2f3f5a' }, hairColor: '#2a2018', beard: 'goatee' },
];
export const BOATMAN = { costume: { kind: 'worker', shirt: '#4a7a5a', braces: '#2a2420', check: '#3a5a46' }, hat: 'straw', hatOpt: { color: '#d9b86a', band: '#3a2a22' }, hairColor: '#3a2a20' };
export const FARMER = { costume: { kind: 'overalls', denim: '#3f5f8a', shirt: '#c8463a' }, hat: 'straw', hatOpt: { color: '#e2c472', band: '#7a3a2a' }, hair: 'balding', hairColor: '#cfc8bc', beard: 'full', beardColor: '#d8d2c8', wrinkles: true, boots: '#3a2a20' };
export const SURVEYOR = { costume: { kind: 'waistcoat', vest: '#5a4a3a', shirt: '#f1ebdd' }, hat: 'bowler', hatOpt: { color: '#2a2628' }, hair: 'short', hairColor: '#6a4020', shoes: '#2a2420' };
export const NAVVIES = [
  { costume: { kind: 'worker', shirt: '#8a5a3a', braces: '#2a2420', check: '#6a4a2a' }, hat: 'flat', hatOpt: { color: '#4a4048' }, hairColor: '#2a2018', moustache: true },
  { costume: { kind: 'overalls', denim: '#5a6a7a', shirt: '#d8c8a0' }, hat: 'cap', hatOpt: { color: '#7a3a2a' }, hairColor: '#4a3020' },
];
export const LAWYER = { costume: { kind: 'suit', jacket: '#2a2f4a', tie: '#a32a36', shirt: '#f4efe4' }, hat: 'topper', hatOpt: { color: '#1d1b22', band: '#3a2a30' }, hairColor: '#3a2a20', moustache: { style: 'handlebar', color: '#3a2a20' }, shoes: '#1d1a20' };
export const GATEMEN = [
  { costume: { kind: 'worker', shirt: '#6a3a3a', braces: '#2a2420', check: '#4a2a2a' }, hat: 'cap', hatOpt: { color: '#2f3f5a' }, hairColor: '#3a2a20', scarf: '#c8463a', moustache: true },
  { costume: { kind: 'overalls', denim: '#3f5a7a', shirt: '#c8b89a' }, hat: 'flat', hatOpt: { color: '#5a4a3a' }, hairColor: '#5a3a22', scarf: '#e0b04a' },
  { costume: { kind: 'worker', shirt: '#3a5a4a', braces: '#2a2420', check: '#2a4a3a' }, hat: 'cap', hatOpt: { color: '#6a5a44' }, hairColor: '#2a2018', scarf: '#3f6a9a', beard: 'goatee' },
];
export const OFFICIAL = { costume: { kind: 'suit', jacket: '#3a3440', tie: '#e0b04a', shirt: '#f4efe4' }, hat: 'bowler', hatOpt: { color: '#1d1b22' }, hairColor: '#8a8078', moustache: { style: 'walrus', color: '#9a9088' }, wrinkles: true, scarf: '#7a2a30' };

// ---- textures --------------------------------------------------------------------------------------------------
export function brickTex(base = '#a35a3c', seed = 1, rows = 10, { mortar = '#d9c9ae', soot = 0 } = {}) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = mortar; c.fillRect(0, 0, w, h);
    const bh = h / rows, bw = bh * 2.15;
    for (let y = 0; y < rows; y++) for (let x = -1; x < w / bw + 1; x++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.035, (r() - 0.5) * 0.12, (r() - 0.5) * 0.14);
      c.fillStyle = '#' + col.getHexString();
      const x0 = x * bw + (y % 2 ? bw / 2 : 0) + 2.5, y0 = y * bh + 2.5;
      c.beginPath(); c.roundRect(x0, y0, bw - 5, bh - 5, 3); c.fill();
      c.fillStyle = 'rgba(255,240,220,0.10)'; c.fillRect(x0 + 3, y0 + 2, bw - 12, 3);
    }
    if (soot) for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(20,16,18,${soot * r() * 0.25})`; c.beginPath(); c.ellipse(r() * w, r() * h, 10 + r() * 40, 6 + r() * 20, 0, 0, TAU); c.fill(); }
  }, { repeat: [1, 1] });
}
export function earthTex(base = '#b08a52', seed = 1, { grit = '#6a5a44', n = 420, strata = 10 } = {}) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      col.set(r() > 0.5 ? grit : base).offsetHSL(0, (r() - 0.5) * 0.1, (r() - 0.5) * 0.18);
      c.fillStyle = '#' + col.getHexString();
      const s = 2 + r() * 9;
      c.beginPath(); c.ellipse(r() * w, r() * h, s, s * (0.5 + r() * 0.5), r() * 3, 0, TAU); c.fill();
    }
    c.strokeStyle = 'rgba(40,30,20,0.18)'; c.lineWidth = 3;
    for (let i = 0; i < strata; i++) { const y = r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 30, w * 0.6, y + (r() - 0.5) * 30, w, y); c.stroke(); }
  }, { repeat: [1, 1] });
}
// layered grey limestone with drill marks (the rock walls of the great cut)
export function rockTex(seed = 1, base = '#8f8c92') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    let y = 0;
    while (y < h) {
      const bh = 18 + r() * 40;
      col.set(base).offsetHSL(0, (r() - 0.5) * 0.04, (r() - 0.5) * 0.16);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(0, y, w, bh);
      c.fillStyle = 'rgba(30,26,34,0.35)'; c.fillRect(0, y + bh - 3, w, 3);
      for (let x = 0; x < w;) { const bw = 30 + r() * 90; c.fillStyle = 'rgba(30,26,34,0.22)'; c.fillRect(x, y, 2, bh); x += bw; }
      y += bh;
    }
    c.strokeStyle = 'rgba(30,26,34,0.3)'; c.lineWidth = 3;
    for (let i = 0; i < 40; i++) { const x = r() * w, y0 = r() * h; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + (r() - 0.5) * 4, y0 + 40 + r() * 50); c.stroke(); } // drill marks
  }, { repeat: [1, 1] });
}
export function pavingTex(base = '#9a9088', seed = 1) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#5a524e'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) {
      col.set(base).offsetHSL(0, (r() - 0.5) * 0.05, (r() - 0.5) * 0.1);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(x * 128 + (y % 2 ? 64 : 0) + 3, y * 64 + 3, 122, 58);
      c.fillRect(x * 128 + (y % 2 ? 64 : 0) + 3 - 512, y * 64 + 3, 122, 58);
    }
  }, { repeat: [1, 1] });
}
export function fieldTex(seed = 1, base = '#8a9a4e') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) { col.set(base).offsetHSL(0.01 * (r() - 0.5), (r() - 0.5) * 0.1, (r() - 0.5) * 0.12); c.fillStyle = '#' + col.getHexString(); c.fillRect(0, (i * h) / 16, w, h / 16 - 3); }
    for (let i = 0; i < 900; i++) { c.fillStyle = r() > 0.5 ? 'rgba(255,250,210,0.12)' : 'rgba(30,40,20,0.12)'; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2); }
  }, { repeat: [1, 1] });
}

// ---- small helpers ----------------------------------------------------------------------------------------------
export function rod(a, b, r = 0.025, mat = matte('#2a2228', 0.7), seg = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const m = M(cyl(r, len, seg), mat, { cast: false });
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
export function bollard() {
  return G(M(lathe([[0.2, 0], [0.2, 0.5], [0.16, 0.62], [0.24, 0.7], [0.24, 0.78], [0, 0.82]], 18), iron(0.35)), M(band(0.205, 0.05, 0.015, 18), brass(0.25), { at: [0, 0.45, 0] }));
}
export function barrel(s = 1, seed = 1) {
  const c = G(M(lathe([[0.24, 0], [0.29, 0.18], [0.3, 0.32], [0.29, 0.46], [0.24, 0.64], [0, 0.64]].map(([a, b]) => [a * s, b * s]), 16), mapped(plankTex('#9a6a3c', 31 + seed, 10), 0.6)));
  for (const k of [0.08, 0.32, 0.56]) c.add(M(band(0.27 * s + (k === 0.32 ? 0.025 : 0), 0.04, 0.012, 16), iron(), { at: [0, k * s, 0] }));
  return c;
}
export function gasLamp(h = 3.6) {
  const g = new THREE.Group();
  g.add(M(cyl(0.07, h, 10, 0.09), iron(0.4), { at: [0, h / 2, 0] }), M(cyl(0.14, 0.3, 10), iron(0.4), { at: [0, 0.15, 0] }));
  g.add(M(cyl(0.2, 0.42, 6, 0.13), new THREE.MeshPhysicalMaterial({ color: '#fff0c8', emissive: '#ffb64a', emissiveIntensity: 0.6, roughness: 0.1, transparent: true, opacity: 0.85 }), { at: [0, h + 0.2, 0] }));
  g.add(M(new THREE.ConeGeometry(0.26, 0.22, 6), iron(0.4), { at: [0, h + 0.52, 0] }), M(new THREE.SphereGeometry(0.05, 8, 6), brass(0.25), { at: [0, h + 0.66, 0] }));
  return g;
}
export function lifebuoy(r = 0.32) {
  const g = new THREE.Group();
  for (let k = 0; k < 4; k++) g.add(M(new THREE.TorusGeometry(r, 0.07, 8, 16, TAU / 4), paint(k % 2 ? '#f4efe2' : '#d8382c'), { rot: [0, 0, (k * TAU) / 4] }));
  return g;
}
// a pick and a shovel (held tools carry the ink line)
export function pick() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.018, 0.85, 8), matte('#a8794a', 0.8), { at: [0, 0.0, 0] }), 0.009));
  g.add(ink(M(pipe([[-0.26, 0.38, 0], [0, 0.45, 0], [0.26, 0.38, 0]], 0.02, 8, 12), iron(0.4)), 0.009));
  return g;
}
export const PICK_GRIP = { pos: [0, -0.3, 0.02], rot: [0, 0, 0] };
export function shovel() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.02, 1.2, 8), matte('#a8794a', 0.8), { at: [0, 0.3, 0] }), 0.011));
  g.add(ink(M(rbox(0.24, 0.3, 0.03, 0.04), steel(0.35), { at: [0, -0.4, 0.02], rot: [0.2, 0, 0] }), 0.011));
  g.add(ink(M(rbox(0.18, 0.04, 0.04, 0.01), matte('#a8794a', 0.8), { at: [0, 0.92, 0] }), 0.01));
  return g;
}
export const SHOVEL_GRIP = { pos: [0, -0.25, 0.03], rot: [0.3, 0, 0] };
export function pitchfork() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.02, 1.55, 8), matte('#b08a52', 0.8), { at: [0, 0.0, 0] }), 0.01));
  g.add(ink(M(rbox(0.3, 0.03, 0.03, 0.01), steel(0.4), { at: [0, 0.8, 0] }), 0.008));
  for (const x of [-0.13, -0.045, 0.045, 0.13]) g.add(ink(M(cyl(0.008, 0.3, 6, 0.012), steel(0.35), { at: [x, 0.96, 0] }), 0.006));
  return g;
}
export function satchel() {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.36, 0.26, 0.12, 0.04), paint('#6a3a22', { roughness: 0.5 }), { at: [0, -0.18, 0] }), 0.008));
  g.add(ink(M(new THREE.TorusGeometry(0.07, 0.012, 6, 12, Math.PI), matte('#4a2a18', 0.6), { at: [0, -0.04, 0] }), 0.006));
  g.add(M(rbox(0.06, 0.04, 0.02, 0.01), brass(0.25), { at: [0, -0.1, 0.065] }));
  return g;
}
export function wheelbarrow(load = '#7a5a3a') {
  const g = new THREE.Group(), wood = paint('#8a5a34', { roughness: 0.5 });
  g.add(M(rbox(0.6, 0.32, 0.9, 0.04), paint('#5a7a8a', { roughness: 0.4 }), { at: [0, 0.48, 0] }));
  g.add(M(new THREE.SphereGeometry(0.3, 12, 8, 0, TAU, 0, Math.PI / 2), matte(load, 1), { at: [0, 0.62, 0], scale: [0.95, 0.45, 1.4] }));
  g.add(M(new THREE.TorusGeometry(0.2, 0.05, 8, 18), iron(0.4), { at: [0, 0.2, 0.62], rot: [0, Math.PI / 2, 0] }));
  for (const s of [-1, 1]) { g.add(rod([s * 0.24, 0.42, 0.55], [s * 0.3, 0.55, -0.95], 0.025, wood)); g.add(rod([s * 0.2, 0.36, -0.2], [s * 0.2, 0, -0.3], 0.025, wood)); }
  return g;
}
export function spoilHeap(w = 3, h = 1.2, color = '#8a6a44', seed = 1) {
  const r = rng(seed), g = new THREE.Group(), m = matte(color, 1);
  g.add(M(new THREE.SphereGeometry(1, 16, 10, 0, TAU, 0, Math.PI / 2), m, { scale: [w / 2, h, w / 2.6] }));
  for (let i = 0; i < 8; i++) g.add(M(new THREE.DodecahedronGeometry(0.12 + r() * 0.12, 0), matte('#8a8690', 0.9), { at: [(r() - 0.5) * w, 0.05, (r() - 0.5) * w * 0.6], rot: [r() * 3, r() * 3, 0] }));
  return g;
}
export function fence(len = 12, seed = 1) {
  const g = new THREE.Group(), wood = matte('#8a6a4a', 0.9), r = rng(seed);
  const n = Math.round(len / 2.4);
  for (let i = 0; i <= n; i++) g.add(M(rbox(0.14, 1.2, 0.14, 0.02), wood, { at: [-len / 2 + (i * len) / n, 0.6, 0], rot: [0, 0, (r() - 0.5) * 0.06] }));
  for (const y of [0.45, 0.95]) for (let i = 0; i < n; i++) g.add(M(rbox(len / n + 0.3, 0.09, 0.07, 0.02), wood, { at: [-len / 2 + ((i + 0.5) * len) / n, y + (r() - 0.5) * 0.05, 0.08], rot: [0, 0, (r() - 0.5) * 0.04] }));
  return g;
}
export function haystack(s = 1) {
  const g = new THREE.Group(), hay = matte('#d9b45a', 0.95);
  g.add(M(lathe([[1.4, 0], [1.6, 0.6], [1.5, 1.4], [1.0, 2.2], [0.3, 2.7], [0, 2.8]].map(([a, b]) => [a * s, b * s]), 18), hay));
  g.add(M(cyl(0.04, 0.8 * s, 6), matte('#6a4a30'), { at: [0, 3.1 * s, 0] }));
  return g;
}

// ---- warehouses and the city -------------------------------------------------------------------------------------
export function warehouse({ w = 12, h = 10, d = 10, brick = '#9a4a34', roof = '#4a4a56', seed = 1, floors = 4, sign = null } = {}) {
  const g = new THREE.Group();
  const bt = brickTex(brick, seed, 10); bt.repeat.set(w / 2.6, h / 2.6);
  g.add(M(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.75 }), { at: [0, h / 2, 0] }));
  g.add(M(rbox(w + 0.4, 0.5, d + 0.4, 0.06), matte('#c9bca8', 0.7), { at: [0, h + 0.25, 0] }));
  g.add(M(rbox(w * 0.8, 0.6, d * 0.8, 0.06), matte(roof, 0.6), { at: [0, h + 0.75, 0] }));
  const winM = matte('#2a2830', 0.35), sill = matte('#e9dcc0', 0.7);
  const cols = Math.max(2, Math.round(w / 2.4));
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const x = -w / 2 + (c + 0.5) * (w / cols), y = 1.6 + f * ((h - 2.4) / floors);
    if (c === Math.floor(cols / 2)) { g.add(M(rbox(1.3, 1.9, 0.12, 0.02), paint('#3f5a4c', { roughness: 0.5 }), { at: [x, y + 0.2, d / 2 + 0.04] })); continue; }
    g.add(M(new THREE.PlaneGeometry(0.9, 1.3), winM, { at: [x, y + 0.3, d / 2 + 0.02], cast: false }), M(rbox(1.1, 0.1, 0.16, 0.02), sill, { at: [x, y - 0.4, d / 2 + 0.06] }));
  }
  const cx = -w / 2 + (Math.floor(cols / 2) + 0.5) * (w / cols);
  g.add(M(rbox(0.25, 0.25, 1.6, 0.03), paint('#5a3a26'), { at: [cx, h - 0.3, d / 2 + 0.8] }), rod([cx, h - 0.4, d / 2 + 1.5], [cx, h - 3.5, d / 2 + 1.5], 0.02));
  if (sign) g.add(M(new THREE.PlaneGeometry(w * 0.7, 1.0), mapped(signTex([sign], { w: 640, h: 96, bg: '#e9dcc0', fg: '#3a2a30', border: null }), 0.5), { at: [0, h - 1.1, d / 2 + 0.03], cast: false }));
  return g;
}
// a tall timber grain elevator with a cupola on top
export function grainElevator(seed = 1, label = 'ELEVATOR A') {
  const g = new THREE.Group();
  const wood = mapped(plankTex('#8a5a3a', seed, 14, [3, 4]), 0.75);
  g.add(M(new THREE.BoxGeometry(14, 22, 12), wood, { at: [0, 11, 0] }));
  g.add(M(new THREE.CylinderGeometry(0.1, 9.5, 5, 4, 1), matte('#4a4450', 0.6), { at: [0, 24.5, 0], rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.86] }));
  g.add(M(new THREE.BoxGeometry(5, 6, 4), wood, { at: [0, 25, 0] }), M(new THREE.CylinderGeometry(0.1, 3.8, 2.2, 4, 1), matte('#4a4450', 0.6), { at: [0, 29.1, 0], rot: [0, Math.PI / 4, 0] }));
  g.add(M(new THREE.PlaneGeometry(10, 1.6), mapped(signTex([label], { w: 640, h: 104, bg: '#e9dcc0', fg: '#3a2a30', border: null }), 0.5), { at: [0, 18, 6.03], cast: false }));
  for (let y = 3; y < 20; y += 4) for (const x of [-4, 0, 4]) g.add(M(new THREE.PlaneGeometry(1, 1.4), matte('#2a2830', 0.4), { at: [x, y, 6.02], cast: false }));
  // a loading spout leaning down to the water
  g.add(rod([5, 16, 6], [7.5, 4, 11], 0.25, steel(0.4)));
  return g;
}

// ---- the iron swing bridge: two trusses on a centre pier, a tender's hut on top, railings, lamps ------------------
// Lies across z (the river runs along x), centred on its pier; the deck top at y = deckY.
export function swingBridge({ L = 34, Wd = 6, deckY = 2.2, color = '#4a5a6a' } = {}) {
  const g = new THREE.Group(), steelM = paint(color, { roughness: 0.4 }), dark = iron(0.4);
  // the pivot pier: a round stone drum in the water with a fender ring
  g.add(M(cyl(3.2, deckY + 2.5, 28), matte('#a8a092', 0.85), { at: [0, (deckY - 2.5) / 2 - 0.4, 0] }));
  g.add(M(new THREE.TorusGeometry(3.3, 0.18, 8, 32), matte('#5a4434', 0.9), { at: [0, 0.15, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(2.4, 0.4, 24), brass(0.3), { at: [0, deckY - 0.55, 0] })); // the turntable ring
  // deck
  g.add(M(rbox(Wd, 0.35, L, 0.05), mapped(plankTex('#8a6a48', 5, 10, [1, 6]), 0.8), { at: [0, deckY, 0] }));
  g.add(M(rbox(Wd + 0.3, 0.5, L, 0.05), steelM, { at: [0, deckY - 0.4, 0] }));
  // two trusses: top chord rising to the middle, verticals and diagonals
  const top = (z) => deckY + 1.4 + 3.2 * (1 - Math.pow(Math.abs(z) / (L / 2), 1.6));
  for (const s of [-1, 1]) {
    const x = s * (Wd / 2 + 0.1), n = 10;
    const pts = [];
    for (let i = 0; i <= n; i++) { const z = -L / 2 + (i * L) / n; pts.push([x, top(z), z]); }
    g.add(M(pipe(pts, 0.14, 6, 60), steelM));
    g.add(rod([x, deckY + 0.2, -L / 2], [x, deckY + 0.2, L / 2], 0.13, steelM));
    for (let i = 0; i <= n; i++) {
      const z = -L / 2 + (i * L) / n;
      g.add(rod([x, deckY + 0.2, z], [x, top(z), z], 0.09, steelM));
      if (i < n) { const z2 = z + L / n; g.add(rod([x, deckY + 0.2, i < n / 2 ? z : z2], [x, top(i < n / 2 ? z2 : z), i < n / 2 ? z2 : z], 0.06, dark)); }
    }
    // railing along the deck edge, inside the truss
    g.add(rod([s * (Wd / 2 - 0.3), deckY + 1.1, -L / 2], [s * (Wd / 2 - 0.3), deckY + 1.1, L / 2], 0.04, dark));
    for (let i = 0; i <= 16; i++) g.add(rod([s * (Wd / 2 - 0.3), deckY + 0.18, -L / 2 + (i * L) / 16], [s * (Wd / 2 - 0.3), deckY + 1.1, -L / 2 + (i * L) / 16], 0.025, dark));
  }
  // cross bracing over the middle and the tender's hut on top
  for (let i = -2; i <= 2; i++) g.add(rod([-Wd / 2, top(i * 3), i * 3], [Wd / 2, top(i * 3), i * 3], 0.07, steelM));
  const hut = G(M(rbox(3.0, 2.2, 3.0, 0.06), paint('#d9cbb0', { roughness: 0.5 }), { at: [0, 1.1, 0] }), M(new THREE.ConeGeometry(2.4, 1.2, 4), paint('#8a3a2a'), { at: [0, 2.8, 0], rot: [0, Math.PI / 4, 0] }));
  for (const s of [-1, 1]) hut.add(M(new THREE.PlaneGeometry(1.6, 0.9), matte('#2a3440', 0.3), { at: [0, 1.4, s * 1.52], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  hut.add(M(cyl(0.05, 1.4, 6), dark, { at: [1.2, 3.6, 0] }), M(new THREE.PlaneGeometry(0.8, 0.5), paint('#c8202e', { side: THREE.DoubleSide }), { at: [1.6, 4.0, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(at(hut, 0, top(0) + 0.05, 0));
  // gas lamps at both ends
  for (const z of [-L / 2 + 0.6, L / 2 - 0.6]) for (const s of [-1, 1]) g.add(at(gasLamp(2.2), s * (Wd / 2 - 0.5), deckY + 0.18, z));
  return g;
}

// ---- boats -------------------------------------------------------------------------------------------------------
// a harbour tug along x (bow at +x), waterline at y = 0. userData.stackTop: where the smoke leaves the funnel.
export function tug({ hull = '#2a3a4a', trim = '#c8463a', cabin = '#e9dcc0', name = 'O. B. GREEN' } = {}) {
  const g = new THREE.Group();
  const hullG = new THREE.Group();
  hullG.add(M(rbox(9, 1.6, 3.2, 0.6), paint(hull, { roughness: 0.3 }), { at: [0, 0.3, 0] }));
  hullG.add(M(new THREE.ConeGeometry(1.6, 2.6, 4, 1), paint(hull, { roughness: 0.3 }), { at: [5.6, 0.3, 0], rot: [0, 0, -Math.PI / 2], scale: [0.8, 1, 1] }));
  hullG.add(M(rbox(11.2, 0.22, 3.4, 0.08), paint(trim, { roughness: 0.35 }), { at: [0.6, 1.15, 0] }));
  g.add(hullG);
  g.add(M(rbox(10.4, 0.1, 2.9, 0.04), mapped(plankTex('#c9a874', 9, 8, [2, 1]), 0.7), { at: [0.4, 1.12, 0] }));
  g.add(M(rbox(4.2, 1.6, 2.2, 0.1), paint(cabin, { roughness: 0.4 }), { at: [-0.4, 2.0, 0] }), M(rbox(4.6, 0.14, 2.6, 0.04), paint('#3a3a44'), { at: [-0.4, 2.86, 0] }));
  g.add(M(rbox(1.8, 1.2, 1.8, 0.08), paint(cabin, { roughness: 0.4 }), { at: [0.9, 3.5, 0] }), M(rbox(2.1, 0.12, 2.1, 0.03), paint('#3a3a44'), { at: [0.9, 4.16, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(1.4, 0.5), matte('#22303a', 0.3), { at: [0.9, 3.65, s * 0.92], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) g.add(M(new THREE.CircleGeometry(0.2, 14), brass(0.25), { at: [-1.8 + i * 1.2, 2.1, s * 1.11], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  g.add(M(cyl(0.45, 2.6, 18), paint('#1d1b22', { roughness: 0.3 }), { at: [-0.9, 4.1, 0] }), M(band(0.46, 0.5, 0.03, 18), paint(trim), { at: [-0.9, 4.9, 0] }));
  g.add(M(cyl(0.07, 0.5, 8), brass(0.2), { at: [-0.3, 3.3, 0.4] }));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(M(new THREE.TorusGeometry(0.28, 0.1, 8, 14), matte('#1d1b22', 0.8), { at: [-3 + i * 2, 0.7, s * 1.62], rot: [0, 0, 0] }));
  g.add(M(new THREE.PlaneGeometry(3, 0.42), mapped(signTex([name], { w: 512, h: 72, bg: null, fg: '#f2d48a', border: null }), 0.4, { transparent: true }), { at: [2.2, 0.62, 1.62], cast: false }));
  g.userData.stackTop = [-0.9, 5.5, 0];
  return g;
}
// a lake schooner, sails furled, along x
export function schooner({ hull = '#e9e1cf', stripe = '#2f5a7a', mast = 16, seed = 1 } = {}) {
  const g = new THREE.Group();
  g.add(M(rbox(20, 2.4, 5, 1.0), paint(hull, { roughness: 0.3 }), { at: [0, 0.4, 0], scale: [1, 1, 1] }));
  g.add(M(new THREE.ConeGeometry(2.5, 5, 4, 1), paint(hull, { roughness: 0.3 }), { at: [11.6, 0.4, 0], rot: [0, 0, -Math.PI / 2], scale: [0.95, 1, 1] }));
  g.add(M(rbox(22.4, 0.3, 5.1, 0.1), paint(stripe), { at: [0.8, 1.5, 0] }));
  g.add(M(rbox(19.5, 0.1, 4.4, 0.05), mapped(plankTex('#c9a874', 4 + seed, 10, [3, 1]), 0.7), { at: [0, 1.62, 0] }));
  const spar = paint('#b88a52', { roughness: 0.45 });
  for (const mx of [-4, 4]) {
    g.add(M(cyl(0.22, mast, 10, 0.12), spar, { at: [mx, 1.6 + mast / 2, 0] }));
    g.add(M(cyl(0.1, 8, 8).rotateZ(Math.PI / 2), spar, { at: [mx - 4, 3.4, 0] }));
    g.add(M(cyl(0.38, 7.5, 10).rotateZ(Math.PI / 2), paint('#f1ead8', { roughness: 0.7, clearcoat: 0.1 }), { at: [mx - 4, 3.75, 0], scale: [1, 1, 0.7] }));
    for (const s of [-1, 1]) g.add(rod([mx, 1.7, s * 2.3], [mx, 1.6 + mast * 0.85, 0], 0.02));
  }
  g.add(rod([10, 2.2, 0], [15.5, 3.5, 0], 0.12, spar), rod([15.5, 3.5, 0], [4, 1.6 + mast, 0], 0.025));
  g.add(M(rbox(2.4, 0.8, 2.2, 0.08), paint('#7a3a2a', { roughness: 0.4 }), { at: [-7, 2.0, 0] }));
  return g;
}

// ---- the water-intake crib: a round crib of timber and stone two miles out, a keeper's house on top --------------
export function intakeCrib() {
  const g = new THREE.Group();
  const st = brickTex('#a8a092', 3, 8, { mortar: '#6a645e' }); st.repeat.set(10, 1);
  g.add(M(cyl(6, 5, 40), new THREE.MeshStandardMaterial({ map: st, roughness: 0.85 }), { at: [0, 0.5, 0] }));
  g.add(M(new THREE.TorusGeometry(6.05, 0.3, 8, 40), matte('#5a4434', 0.9), { at: [0, 0.4, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(6.3, 0.35, 40), matte('#c9c2b4', 0.7), { at: [0, 3.15, 0] }));
  // the keeper's house: an octagon with a red roof, a lantern and a flagpole
  const house = new THREE.Group();
  house.add(M(cyl(3, 3.2, 8), paint('#e9dcc0', { roughness: 0.45 }), { at: [0, 1.6, 0] }));
  house.add(M(new THREE.ConeGeometry(3.6, 2.2, 8), paint('#b8402c', { roughness: 0.35 }), { at: [0, 4.3, 0] }));
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + TAU / 16; house.add(M(new THREE.PlaneGeometry(0.9, 1.1), matte('#2a3440', 0.3), { at: [Math.sin(a) * 2.79, 1.9, Math.cos(a) * 2.79], rot: [0, a, 0], cast: false })); }
  house.add(M(cyl(0.6, 1.1, 8), new THREE.MeshPhysicalMaterial({ color: '#fff0c8', emissive: '#ffc060', emissiveIntensity: 0.4, roughness: 0.1 }), { at: [0, 5.9, 0] }), M(new THREE.ConeGeometry(0.8, 0.7, 8), paint('#1d1b22'), { at: [0, 6.8, 0] }));
  house.add(M(cyl(0.06, 5, 6), matte('#e9e1cf'), { at: [2.2, 5.6, 1.6] }), M(new THREE.PlaneGeometry(1.4, 0.8), paint('#c8202e', { side: THREE.DoubleSide }), { at: [2.9, 7.6, 1.6], cast: false }));
  g.add(at(house, 0, 3.3, 0));
  // railings round the rim, a davit with a rowing boat, ladders down the side, lifebuoys
  for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; g.add(rod([Math.sin(a) * 5.9, 3.3, Math.cos(a) * 5.9], [Math.sin(a) * 5.9, 4.3, Math.cos(a) * 5.9], 0.04, iron(0.4))); }
  g.add(M(new THREE.TorusGeometry(5.9, 0.05, 6, 48), iron(0.4), { at: [0, 4.3, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const a of [0.5, 2.6, 4.4]) g.add(at(lifebuoy(0.35), Math.sin(a) * 6.32, 2.2, Math.cos(a) * 6.32, a));
  g.add(rod([4.2, 3.3, 4.2], [5.5, 6.0, 5.5], 0.08, iron(0.4)), rod([5.5, 6.0, 5.5], [6.6, 5.4, 6.6], 0.08, iron(0.4)));
  // the big pipe mouths under the water line, dark
  g.add(M(new THREE.CircleGeometry(1.0, 20), matte('#16110e', 1), { at: [0, -0.4, 6.02], cast: false }));
  g.add(M(new THREE.PlaneGeometry(5, 0.9), mapped(signTex(['2 MILE CRIB'], { w: 512, h: 92, bg: '#efe6d0', fg: '#3a2430', border: '#3a2430' }), 0.5), { at: [0, 2.2, 6.05], cast: false }));
  return g;
}

// ---- flow arrows and floating things ------------------------------------------------------------------------------
// A flat chevron lying on the water, pointing +x. Glowing, so it reads on any water.
export function arrowGeo(len = 2.4, w = 1.8, t = 0.55) {
  const s = new THREE.Shape();
  s.moveTo(len / 2, 0); s.lineTo(-len / 2 + t, w / 2); s.lineTo(-len / 2, w / 2); s.lineTo(len / 2 - t, 0); s.lineTo(-len / 2, -w / 2); s.lineTo(-len / 2 + t, -w / 2); s.closePath();
  const geo = new THREE.ShapeGeometry(s);
  geo.rotateX(-Math.PI / 2);
  return geo;
}
export function leaf(color = '#d98a2a', s = 0.35) {
  const sh = new THREE.Shape();
  sh.moveTo(0, -s); sh.quadraticCurveTo(s * 0.7, 0, 0, s); sh.quadraticCurveTo(-s * 0.7, 0, 0, -s);
  const geo = new THREE.ShapeGeometry(sh); geo.rotateX(-Math.PI / 2);
  return M(geo, matte(color, 0.6, { side: THREE.DoubleSide }), { cast: false });
}
export function iceFloe(w = 2.4, d = 1.6, seed = 1) {
  const r = rng(seed), s = new THREE.Shape(), n = 9;
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, k = 0.75 + r() * 0.35; i ? s.lineTo(Math.cos(a) * w / 2 * k, Math.sin(a) * d / 2 * k) : s.moveTo(Math.cos(a) * w / 2 * k, Math.sin(a) * d / 2 * k); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.05, bevelSegments: 1 });
  geo.rotateX(-Math.PI / 2);
  return M(geo, new THREE.MeshPhysicalMaterial({ color: '#eef6fa', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }), { cast: false });
}

// ---- the great cut: a steam shovel, dump carts, a cableway tower ---------------------------------------------------
// The steam shovel stands on rail trucks along x (its boom reaches +x); userData.dig(a) swings the dipper:
// a = 0 tucked in, 1 reaching out and up (a full scoop). userData.stack: the funnel top, for its smoke.
export function steamShovel({ color = '#b8402c', seed = 1 } = {}) {
  const g = new THREE.Group(), body = paint(color, { roughness: 0.35 }), dark = iron(0.4), wood = mapped(plankTex('#6a4a30', seed, 6), 0.8);
  // the car on two rail trucks
  g.add(M(rbox(9, 1.0, 3.2, 0.08), wood, { at: [0, 1.4, 0] }));
  for (const x of [-3, 3]) {
    g.add(M(rbox(2.2, 0.5, 2.6, 0.05), dark, { at: [x, 0.75, 0] }));
    for (const dx of [-0.6, 0.6]) for (const s of [-1, 1]) g.add(M(cyl(0.45, 0.16, 18).rotateX(Math.PI / 2), dark, { at: [x + dx, 0.45, s * 0.75] }));
  }
  // the house: boiler and engine under a curved roof, open at the side
  g.add(M(rbox(5, 3.2, 3.2, 0.08), body, { at: [-1.6, 3.5, 0] }));
  g.add(M(rbox(5.4, 0.25, 3.6, 0.06), paint('#3a3440'), { at: [-1.6, 5.2, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(1.3, 1.1), matte('#22303a', 0.3), { at: [-0.4, 3.9, s * 1.61], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(3.2, 0.6), mapped(signTex(['BUCYRUS'], { w: 512, h: 96, bg: null, fg: '#f2d48a', border: null }), 0.4, { transparent: true }), { at: [-2.2, 2.4, 1.62], cast: false }));
  g.add(M(cyl(0.38, 3.2, 16), paint('#1d1b22', { roughness: 0.3 }), { at: [-3.2, 6.8, 0] }), M(band(0.39, 0.4, 0.03, 16), brass(0.25), { at: [-3.2, 8.2, 0] }));
  g.add(M(cyl(0.9, 2.4, 18).rotateX(Math.PI / 2), steel(0.3), { at: [-2.2, 3.1, 0] }));
  g.add(M(cyl(0.08, 0.5, 8), brass(0.2), { at: [-1.2, 5.55, 0.6] }), M(new THREE.SphereGeometry(0.1, 8, 6), brass(0.2), { at: [-1.2, 5.85, 0.6] }));
  // the A-frame and the boom, guyed back
  g.add(rod([1.5, 1.9, -1.2], [2.5, 7.5, 0], 0.16, dark), rod([1.5, 1.9, 1.2], [2.5, 7.5, 0], 0.16, dark));
  const boom = new THREE.Group();
  boom.position.set(2.4, 2.4, 0);
  boom.rotation.z = 0.62;
  boom.add(M(rbox(8, 0.6, 0.7, 0.08), body, { at: [4, 0, 0] }));
  boom.add(M(cyl(0.35, 0.9, 14).rotateX(Math.PI / 2), brass(0.3), { at: [8, 0, 0] }));
  g.add(boom);
  const tip = new THREE.Vector3(2.4 + 8 * Math.cos(0.62), 2.4 + 8 * Math.sin(0.62), 0);
  g.add(rod([2.5, 7.5, 0], tip.toArray(), 0.05, dark), rod([-3.8, 2.0, 0], [2.5, 7.5, 0], 0.06, dark));
  // the dipper stick and bucket, hinged on the boom halfway out
  const pivot = new THREE.Vector3(2.4 + 4 * Math.cos(0.62), 2.4 + 4 * Math.sin(0.62), 0);
  const stick = new THREE.Group();
  stick.position.copy(pivot);
  stick.add(M(rbox(0.35, 6, 0.35, 0.05), paint('#6a4a30', { roughness: 0.5 }), { at: [0, -2.4, 0] }));
  const bucket = new THREE.Group();
  bucket.position.set(0, -5.4, 0);
  bucket.add(M(rbox(1.6, 1.5, 1.7, 0.12), dark, { at: [0.3, 0, 0] }));
  bucket.add(M(new THREE.SphereGeometry(0.9, 12, 8, 0, TAU, 0, Math.PI / 2), matte('#8a6a44', 1), { at: [0.3, 0.7, 0], scale: [0.85, 0.4, 0.95] }));
  for (let k = 0; k < 4; k++) bucket.add(M(new THREE.ConeGeometry(0.1, 0.4, 6), steel(0.3), { at: [1.2, -0.6, -0.6 + k * 0.4], rot: [0, 0, -Math.PI / 2] }));
  stick.add(bucket);
  g.add(stick);
  // the hoist chain from the boom tip to the bucket (updated with the dig)
  const chain = M(cyl(0.05, 1, 6), dark, { cast: false });
  g.add(chain);
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  g.userData.dig = (a) => {
    stick.rotation.z = -0.9 + 1.7 * a; // tucked under the boom .. thrust out ahead
    bucket.rotation.z = -0.4 + 0.7 * a;
    bucket.getWorldPosition(tmpA); g.worldToLocal(tmpA);
    tmpB.copy(tip);
    chain.position.copy(tmpA).add(tmpB).multiplyScalar(0.5);
    chain.scale.set(1, tmpA.distanceTo(tmpB), 1);
    chain.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tmpB.clone().sub(tmpA).normalize());
  };
  g.userData.stack = [-3.2, 8.5, 0];
  g.userData.dig(0.5);
  return g;
}
// a small wooden side-tipping dump cart on four iron wheels, heaped with spoil
export function dumpCart({ load = '#8a6a44', seed = 1 } = {}) {
  const g = new THREE.Group(), dark = iron(0.4);
  g.add(M(rbox(2.2, 0.25, 1.3, 0.04), dark, { at: [0, 0.6, 0] }));
  for (const x of [-0.7, 0.7]) for (const s of [-1, 1]) g.add(M(cyl(0.32, 0.1, 14).rotateX(Math.PI / 2), dark, { at: [x, 0.33, s * 0.55] }));
  g.add(M(rbox(2.3, 0.9, 1.5, 0.05), mapped(plankTex('#9a6a3c', seed, 5), 0.75), { at: [0, 1.2, 0] }));
  g.add(M(new THREE.SphereGeometry(1, 12, 8, 0, TAU, 0, Math.PI / 2), matte(load, 1), { at: [0, 1.62, 0], scale: [1.05, 0.45, 0.68] }));
  for (const x of [-1.16, 1.16]) g.add(M(rbox(0.06, 0.95, 1.55, 0.02), dark, { at: [x, 1.2, 0] }));
  return g;
}
// a timber lattice tower for the cableway across the cut
export function cablewayTower(h = 16) {
  const g = new THREE.Group(), wood = paint('#8a6a44', { roughness: 0.55 });
  const legs = [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]];
  for (const [x, z] of legs) g.add(rod([x, 0, z], [x * 0.4, h, z * 0.4], 0.18, wood));
  for (let y = 2; y < h; y += 3) {
    const k = 1 - (y / h) * 0.6;
    for (let i = 0; i < 4; i++) { const [x1, z1] = legs[i], [x2, z2] = legs[(i + 1) % 4]; g.add(rod([x1 * k, y, z1 * k], [x2 * k, y, z2 * k], 0.08, wood)); }
  }
  g.add(M(rbox(2.4, 0.4, 2.4, 0.04), wood, { at: [0, h + 0.2, 0] }), M(cyl(0.45, 0.3, 16).rotateX(Math.PI / 2), iron(0.4), { at: [0, h + 0.7, 0] }));
  return g;
}
// a powder hut: a small hut with a red flag and a DANGER board
export function powderHut() {
  const g = new THREE.Group();
  g.add(M(rbox(2.4, 2.0, 2.0, 0.05), mapped(plankTex('#7a5a3a', 12, 6), 0.8), { at: [0, 1.0, 0] }), M(rbox(2.8, 0.15, 2.4, 0.03), matte('#4a4450'), { at: [0, 2.08, 0] }));
  g.add(M(new THREE.PlaneGeometry(1.6, 0.6), mapped(signTex(['DANGER', 'POWDER'], { w: 384, h: 144, bg: '#efe6d0', fg: '#b8202a', border: '#b8202a' }), 0.5), { at: [0, 1.3, 1.02], cast: false }));
  g.add(M(cyl(0.04, 2.4, 6), matte('#5a4434'), { at: [1.3, 2.2, 0.8] }), M(new THREE.PlaneGeometry(0.8, 0.5), paint('#d8202a', { side: THREE.DoubleSide }), { at: [1.7, 3.2, 0.8], cast: false }));
  return g;
}

// ---- St. Louis: the domed courthouse, a steamboat, the river's water-intake tower -----------------------------------
// The courthouse faces +z; its front steps run down from the portico (floor y = podium) to y = 0 at z = d/2 + steps.
export function courthouse() {
  const g = new THREE.Group(), stone = matte('#e2d6bc', 0.6), dark = matte('#2a3440', 0.35), trim = matte('#c9bca8', 0.6);
  const P = 1.6; // podium
  g.add(M(rbox(30, P, 18, 0.06), matte('#c9bca8', 0.7), { at: [0, P / 2, 0] }));
  g.add(M(rbox(28, 9, 16, 0.08), stone, { at: [0, P + 4.5, 0] }));
  g.add(M(rbox(28.6, 0.6, 16.6, 0.08), trim, { at: [0, P + 9.3, 0] }));
  for (let f = 0; f < 2; f++) for (let i = 0; i < 9; i++) { const x = -12 + i * 3; if (Math.abs(x) < 6) continue; g.add(M(new THREE.PlaneGeometry(1.1, 2.0), dark, { at: [x, P + 2.4 + f * 4, 8.02], cast: false }), M(rbox(1.5, 0.18, 0.2, 0.02), trim, { at: [x, P + 1.3 + f * 4, 8.08] })); }
  // the portico: six columns and a pediment, the door behind
  const portZ = 8 + 2.6;
  g.add(M(rbox(13, 0.5, 5.4, 0.05), trim, { at: [0, P + 0.25, 8 + 2.4] }));
  for (let i = 0; i < 6; i++) { const x = -5.5 + i * 2.2; g.add(M(cyl(0.42, 7.4, 18, 0.48), stone, { at: [x, P + 0.5 + 3.7, portZ] }), M(rbox(1.1, 0.4, 1.1, 0.04), trim, { at: [x, P + 8.4, portZ] }), M(rbox(1.1, 0.3, 1.1, 0.04), trim, { at: [x, P + 0.65, portZ] })); }
  g.add(M(rbox(13.4, 1.0, 5.8, 0.06), trim, { at: [0, P + 9.1, 8 + 2.5] }));
  const ped = new THREE.Shape(); ped.moveTo(-6.8, 0); ped.lineTo(6.8, 0); ped.lineTo(0, 2.6); ped.closePath();
  g.add(M(new THREE.ExtrudeGeometry(ped, { depth: 5.6, bevelEnabled: false }), stone, { at: [0, P + 9.6, 8 - 0.3] }));
  g.add(M(rbox(3, 4.6, 0.2, 0.04), paint('#5a3a26', { roughness: 0.4 }), { at: [0, P + 2.3, 8.05] }));
  g.add(M(new THREE.PlaneGeometry(6.4, 0.8), mapped(signTex(['COURT HOUSE'], { w: 640, h: 80, bg: '#e2d6bc', fg: '#3a2a30', border: null }), 0.5), { at: [0, P + 9.1, 8 + 5.42], cast: false }));
  // the drum and the dome, a lantern on top
  g.add(M(cyl(5.2, 5, 32), stone, { at: [0, P + 12.1, -1] }));
  for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; g.add(M(cyl(0.22, 4.4, 10), trim, { at: [Math.sin(a) * 5.3, P + 12.1, -1 + Math.cos(a) * 5.3] })); }
  g.add(M(new THREE.SphereGeometry(5.4, 32, 16, 0, TAU, 0, Math.PI / 2), paint('#4a7a6a', { roughness: 0.35 }), { at: [0, P + 14.6, -1], scale: [1, 1.15, 1] }));
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; g.add(M(new THREE.TorusGeometry(5.42, 0.06, 6, 40, Math.PI / 2), brass(0.3), { at: [0, P + 14.6, -1], rot: [0, a, Math.PI / 2], scale: [1, 1.15, 1] })); }
  g.add(M(cyl(1.0, 2.2, 12), stone, { at: [0, P + 21.9, -1] }), M(new THREE.SphereGeometry(1.1, 14, 8, 0, TAU, 0, Math.PI / 2), paint('#4a7a6a'), { at: [0, P + 23, -1] }), M(new THREE.SphereGeometry(0.3, 10, 8), brass(0.2), { at: [0, P + 24.3, -1] }));
  // flagpole with the flag
  g.add(M(cyl(0.08, 8, 8), matte('#e9e1cf'), { at: [-11, P + 13.3, 7] }), M(new THREE.PlaneGeometry(2.4, 1.4), paint('#c8202e', { side: THREE.DoubleSide }), { at: [-9.7, P + 16.6, 7], cast: false }));
  g.userData.podium = P;
  g.userData.portZ = portZ;
  return g;
}
// a Mississippi side-wheel steamboat along x, waterline at y = 0. userData.wheels(t) turns the paddles; userData.stacks.
export function steamboat({ name = 'BELLE OF ST. LOUIS' } = {}) {
  const g = new THREE.Group(), white = paint('#f1ead8', { roughness: 0.4 }), red = paint('#b8402c', { roughness: 0.35 }), dark = iron(0.4);
  g.add(M(rbox(34, 1.6, 9, 0.5), paint('#e9e1cf', { roughness: 0.35 }), { at: [0, 0.3, 0] }));
  g.add(M(new THREE.ConeGeometry(4.5, 7, 4, 1), paint('#e9e1cf', { roughness: 0.35 }), { at: [19.5, 0.3, 0], rot: [0, 0, -Math.PI / 2], scale: [0.4, 1, 1] }));
  g.add(M(rbox(36, 0.22, 9.4, 0.06), red, { at: [0.5, 1.12, 0] }));
  for (const [y, w, d] of [[2.6, 26, 9.6], [5.6, 18, 7.6]]) {
    g.add(M(rbox(w, 2.4, d, 0.08), white, { at: [-2, y, 0] }), M(rbox(w + 1.4, 0.2, d + 1.2, 0.04), white, { at: [-2, y + 1.3, 0] }));
    for (let i = 0; i < Math.floor(w / 1.6); i++) for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(0.8, 1.2), matte('#2a3440', 0.35), { at: [-2 - w / 2 + 1 + i * 1.6, y + 0.1, s * (d / 2 + 0.01)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
    for (let i = 0; i <= 16; i++) for (const s of [-1, 1]) g.add(rod([-2 - (w + 1.2) / 2 + (i * (w + 1.2)) / 16, y + 1.4, s * (d / 2 + 0.55)], [-2 - (w + 1.2) / 2 + (i * (w + 1.2)) / 16, y + 2.2, s * (d / 2 + 0.55)], 0.03, white));
  }
  g.add(M(rbox(4, 2.2, 4, 0.08), white, { at: [4, 8.4, 0] }), M(rbox(4.6, 0.2, 4.6, 0.04), red, { at: [4, 9.6, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(3.4, 0.9), matte('#2a3440', 0.3), { at: [4, 8.7, s * 2.02], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  const stacks = [];
  for (const s of [-1, 1]) {
    g.add(M(cyl(0.6, 12, 16), paint('#1d1b22', { roughness: 0.3 }), { at: [9, 8, s * 1.8] }));
    g.add(M(new THREE.CylinderGeometry(1.1, 0.6, 1.2, 12), paint('#1d1b22', { roughness: 0.3 }), { at: [9, 14.4, s * 1.8] }), M(band(0.62, 0.4, 0.04, 16), brass(0.25), { at: [9, 12.5, s * 1.8] }));
    stacks.push([9, 15.2, s * 1.8]);
  }
  // the side wheels in their boxes, with the name on the box
  const wheels = [];
  for (const s of [-1, 1]) {
    const box = M(new THREE.CylinderGeometry(4, 4, 1.6, 24, 1, false, 0, Math.PI), red, { at: [-2, 1.4, s * 5.6], rot: [Math.PI / 2, 0, Math.PI / 2] });
    g.add(box);
    g.add(M(new THREE.PlaneGeometry(6.4, 0.9), mapped(signTex([name], { w: 640, h: 90, bg: null, fg: '#f2d48a', border: null }), 0.4, { transparent: true }), { at: [-2, 3.3, s * 6.42], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
    const wh = new THREE.Group();
    wh.position.set(-2, 1.4, s * 5.6);
    for (let k = 0; k < 10; k++) wh.add(M(rbox(0.3, 7.2, 1.3, 0.03), paint('#5a3a26', { roughness: 0.5 }), { rot: [0, 0, (k / 10) * Math.PI] }));
    wh.add(M(cyl(0.4, 1.5, 12).rotateX(Math.PI / 2), dark));
    g.add(wh);
    wheels.push(wh);
  }
  g.add(M(rbox(0.2, 6, 0.2, 0.02), paint('#f1ead8'), { at: [14, 4.5, 0] }), M(new THREE.PlaneGeometry(1.6, 1), paint('#2a4a8a', { side: THREE.DoubleSide }), { at: [14.8, 7, 0], cast: false }));
  g.userData.wheels = (t) => wheels.forEach((w) => (w.rotation.z = -t * 1.2));
  g.userData.stacks = stacks;
  return g;
}
// the river's water-intake tower: a round stone tower standing in the water, a conical roof
export function intakeTower() {
  const g = new THREE.Group();
  const st = brickTex('#c9bca8', 5, 14, { mortar: '#8a8070' }); st.repeat.set(6, 3);
  g.add(M(cyl(4.5, 14, 32, 5.2), new THREE.MeshStandardMaterial({ map: st, roughness: 0.8 }), { at: [0, 5, 0] }));
  g.add(M(cyl(5.0, 0.6, 32), matte('#a8a092', 0.7), { at: [0, 12.3, 0] }));
  g.add(M(new THREE.ConeGeometry(5.2, 5, 32), paint('#b8402c', { roughness: 0.35 }), { at: [0, 15.1, 0] }));
  g.add(M(cyl(0.6, 1.6, 10), new THREE.MeshPhysicalMaterial({ color: '#fff0c8', emissive: '#ffc060', emissiveIntensity: 0.3, roughness: 0.1 }), { at: [0, 18.2, 0] }), M(new THREE.ConeGeometry(0.8, 0.8, 10), paint('#1d1b22'), { at: [0, 19.3, 0] }));
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; g.add(M(new THREE.PlaneGeometry(0.9, 1.6), matte('#2a3440', 0.35), { at: [Math.sin(a) * 4.55, 9, Math.cos(a) * 4.55], rot: [0, a, 0], cast: false })); }
  g.add(M(new THREE.TorusGeometry(5.3, 0.25, 8, 32), matte('#5a4434', 0.9), { at: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.PlaneGeometry(6, 1.1), mapped(signTex(['WATER WORKS'], { w: 640, h: 110, bg: '#efe6d0', fg: '#3a2430', border: '#3a2430' }), 0.5), { at: [0, 6.3, 4.86], cast: false }));
  return g;
}

// ---- the canal's lift gate: two stone towers, a walkway with three hand wheels, a timber gate that rises --------------
// Across z (the canal runs along x), centred at x = 0. The water upstream (x > 0) at y = up, the bed at y = bed.
// userData.lift(k) raises the gate (0 shut .. 1 up); userData.wheel(i) is wheel i's group (turn it by rotation.x).
export function liftGate({ span = 14, bed = -4, top = 3.4, wheelZ = null, hub = 1.0, wr = 0.55 } = {}) {
  const g = new THREE.Group(), stone = brickTex('#a8a092', 9, 8, { mortar: '#6a645e' }); stone.repeat.set(2, 4);
  const stoneM = new THREE.MeshStandardMaterial({ map: stone, roughness: 0.85 }), dark = iron(0.4);
  for (const s of [-1, 1]) {
    g.add(M(new THREE.BoxGeometry(4, top - bed + 3, 4), stoneM, { at: [0, (top + 3 + bed) / 2, s * (span / 2 + 2)] }));
    g.add(M(rbox(4.6, 0.5, 4.6, 0.06), matte('#c9c2b4', 0.7), { at: [0, top + 3.25, s * (span / 2 + 2)] }));
    g.add(M(new THREE.ConeGeometry(3.2, 1.6, 4), paint('#5a4a56'), { at: [0, top + 4.3, s * (span / 2 + 2)], rot: [0, Math.PI / 4, 0] }));
  }
  // the gate: planks in an iron frame, sliding in grooves
  const gate = new THREE.Group();
  const gh = top - bed;
  gate.add(M(new THREE.BoxGeometry(0.5, gh, span), mapped(plankTex('#6a4a30', 21, 12, [1, 3]), 0.8), { at: [0, gh / 2, 0] }));
  for (let y = 0.4; y < gh; y += 1.5) gate.add(M(rbox(0.62, 0.18, span, 0.03), dark, { at: [0, y, 0] }));
  for (const z of [-span / 2 + 0.2, -span / 6, span / 6, span / 2 - 0.2]) gate.add(M(rbox(0.6, gh, 0.22, 0.03), dark, { at: [0, gh / 2, z] }));
  gate.position.y = bed;
  g.add(gate);
  // the walkway over the top on two iron beams, a railing on the far side, and three hand wheels on pedestals at the
  // near edge (+x), each with a rack rod down to the gate
  const wy = top + 3, ww = 3.0, wx = 0.6;
  g.add(M(rbox(ww, 0.3, span + 8, 0.05), mapped(plankTex('#8a6a48', 4, 12, [1, 4]), 0.8), { at: [wx, wy, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.3, 0.6, span + 8, 0.04), dark, { at: [wx + s * 1.2, wy - 0.45, 0] }));
  g.add(rod([wx - ww / 2 + 0.1, wy + 1.0, -span / 2 - 4], [wx - ww / 2 + 0.1, wy + 1.0, span / 2 + 4], 0.04, dark));
  for (let i = 0; i <= 12; i++) g.add(rod([wx - ww / 2 + 0.1, wy + 0.15, -span / 2 - 4 + (i * (span + 8)) / 12], [wx - ww / 2 + 0.1, wy + 1.0, -span / 2 - 4 + (i * (span + 8)) / 12], 0.03, dark));
  const wheels = [];
  for (const z of wheelZ || [-span / 3, 0, span / 3]) {
    g.add(M(rbox(0.2, hub, 0.2, 0.04), dark, { at: [1.95, wy + 0.15 + hub / 2 - 0.05, z] }));
    g.add(M(rbox(0.22, gh + 3.2, 0.26, 0.03), steel(0.35), { at: [0.36, wy + 0.3 - (gh + 3.2) / 2 + 0.6, z] }));
    g.add(rod([0.36, wy + 0.6, z], [1.95, wy + 0.6, z], 0.04, dark));
    // the wheel lies flat on top of its pedestal (a capstan-style hand wheel); it turns about y
    const w = new THREE.Group();
    w.position.set(1.95, wy + 0.15 + hub, z);
    w.add(M(new THREE.TorusGeometry(wr, 0.05, 8, 24), paint('#c8463a', { roughness: 0.35 }), { rot: [Math.PI / 2, 0, 0] }));
    for (let k = 0; k < 3; k++) w.add(M(rbox(0.05, 0.05, wr * 2, 0.01), paint('#c8463a'), { rot: [0, (k / 3) * Math.PI, 0] }));
    w.add(M(cyl(0.1, 0.16, 10), brass(0.25), { at: [0, 0.02, 0] }));
    g.add(w);
    wheels.push(w);
  }
  g.add(M(new THREE.PlaneGeometry(5, 0.9), mapped(signTex(['SANITARY DISTRICT'], { w: 640, h: 110, bg: '#efe6d0', fg: '#3a2430', border: '#3a2430' }), 0.5), { at: [2.03, top + 1.6, span / 2 + 2], rot: [0, Math.PI / 2, 0], cast: false }));
  g.userData.lift = (k) => (gate.position.y = bed + k * (gh + 0.6));
  g.userData.wheels = wheels;
  g.userData.walkY = wy + 0.15;
  g.userData.hubY = wy + 0.15 + hub;
  return g;
}

// ---- rain: thin bright streaks falling through a box, slanted by the wind (a pure function of t) -----------------------
export function rain({ box = [-40, 40, 0, 30, -20, 40], count = 2600, speed = 16, len = 0.9, wind = [0.25, 0.1], color = '#d8e2ee', opacity = 0.55, seed = 3 } = {}) {
  const r = rng(seed), [x0, x1, y0, y1, z0, z1] = box, H = y1 - y0;
  const drops = Array.from({ length: count }, () => ({ x: x0 + r() * (x1 - x0), z: z0 + r() * (z1 - z0), ph: r() * H, sp: speed * (0.85 + r() * 0.3) }));
  const pos = new Float32Array(count * 6);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  lines.userData.floats = true;
  return {
    g: lines,
    update(t) {
      drops.forEach((d, i) => {
        const fall = (((d.ph + t * d.sp) % H) + H) % H, y = y1 - fall, drift = fall / d.sp;
        const x = d.x + wind[0] * d.sp * drift, z = d.z + wind[1] * d.sp * drift;
        pos.set([x, y, z, x - wind[0] * len, y + len, z - wind[1] * len], i * 6);
      });
      geo.attributes.position.needsUpdate = true;
    },
  };
}
