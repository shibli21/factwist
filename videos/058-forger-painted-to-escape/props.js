// 058 props: the people, paintings and objects the places share.
//   people looks     HAN (van Meegeren: thin, grey hair, small moustache, waistcoat), OFFICER, GUARD, EXPERT,
//                    INVESTIGATOR, CLERK, REPORTER, WITNESS, JUDGE, SCIENTIST
//   paintings        drawWindowGirl (the "Vermeer": an original figure by a window, not a copy of any real picture),
//                    drawDoctors (the new picture he paints under guard, done 0..1), drawPortrait (his photo)
//   painting()       a canvas in a frame; easel props: palette, brush, paint pot, rag
//   roomShell()      a room open at the front, with windows and a wall() hook (after 047's)
//   lab and court    spiritLamp, needleTool, swab, microscope, scalpel, gavel, notebook, pressCamera
//   reveal           bakeliteJar, oven, layerSlab (the giant cutaway of the paint layers)
// Everything is built once; the places move it as a pure function of time.
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, signTex, plankTex, crate } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const sm = (x) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ---- people ----
export const HAN = { costume: { kind: 'waistcoat', vest: '#4a5a3a', shirt: '#f1ead8' }, hair: 'side', hairColor: '#b9b4ae', moustache: { style: 'pencil', color: '#8a847c' }, wrinkles: true };
export const OFFICER = { costume: { kind: 'uniform', cloth: '#2f3a52' }, hat: 'peaked', hatOpt: { color: '#232a3c' }, hair: 'short', hairColor: '#3a2a20', moustache: { style: 'chevron', color: '#3a2a20' } };
export const GUARD = { costume: { kind: 'uniform', cloth: '#34405a' }, hat: 'peaked', hatOpt: { color: '#262d40' }, hair: 'short', hairColor: '#5a4030' };
export const EXPERT = { costume: { kind: 'labcoat', coat: '#ece6d6', shirt: '#8fb3d9' }, hair: 'balding', hairColor: '#6a5a4c', glasses: true, wrinkles: true, beard: 'goatee', beardColor: '#6a5a4c' };
export const INVESTIGATOR = { costume: { kind: 'suit', jacket: '#6a6248', tie: '#8a3a2c' }, hat: 'fedora', hatOpt: { color: '#4a4232' }, hair: 'short', hairColor: '#4a3626' };
export const CLERK = { costume: { kind: 'suit', jacket: '#3e4a5e', tie: '#c4a040' }, hair: 'side', hairColor: '#2e2620', glasses: true };
export const REPORTER = { costume: { kind: 'suit', jacket: '#7a5a3e', tie: '#2f4a6a' }, hat: 'fedora', hatOpt: { color: '#5a4630' }, hair: 'short', hairColor: '#2a2420' };
export const REPORTER2 = { costume: { kind: 'suit', jacket: '#4a5a6a', tie: '#a83a32' }, hat: 'fedora', hatOpt: { color: '#2e3440' }, hair: 'short', hairColor: '#5a4030' };
export const WITNESS = { costume: { kind: 'suit', jacket: '#2e2e36', tie: '#6a2a3a' }, hair: 'balding', hairColor: '#8a7a6a', glasses: true, wrinkles: true };
export const WITNESS2 = { costume: { kind: 'dress', color: '#5a6a8a', cardigan: '#8a4a5a' }, hair: 'bun', hairColor: '#5a4030', glasses: true };
export const JUDGE = { costume: { kind: 'robe', color: '#1e1e26', sash: '#f4efe2', trim: '#f4efe2' }, hair: 'balding', hairColor: '#d6d2ca', wrinkles: true, glasses: true };
export const SCIENTIST = { costume: { kind: 'labcoat', coat: '#f1ede2', shirt: '#c9a24a' }, hair: 'side', hairColor: '#2a2420', glasses: true, moustache: { style: 'pencil', color: '#2a2420' } };

// ---- small helpers ----
const grad = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, s]) => g.addColorStop(k, s)); return g; };
// ink on a held prop's meshes (the house rule: what a stickman holds carries the ink line)
export const inked = (g, thick = 0.008) => { g.traverse((o) => { if (o.isMesh && !o.userData.hull && !o.userData.noInk) ink(o, thick); }); return g; };

// ---- paintings ----
// The "Vermeer": a woman in a yellow jacket reading a letter by a leaded window, a map on the wall, a chair. Made up.
export function drawWindowGirl(c, w, h) {
  c.fillStyle = grad(c, 0, 0, w, 0, [[0, '#b9ae92'], [0.5, '#8d846c'], [1, '#4a4236']]); c.fillRect(0, 0, w, h);
  // the window on the left: leaded panes, light pouring in
  c.fillStyle = grad(c, 0, 0, w * 0.32, 0, [[0, '#e8e2c8'], [1, '#b8b08e']]); c.fillRect(w * 0.04, h * 0.08, w * 0.24, h * 0.5);
  c.strokeStyle = 'rgba(70,60,48,0.7)'; c.lineWidth = w * 0.006;
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(w * 0.04, h * (0.08 + i * 0.1)); c.lineTo(w * 0.28, h * (0.13 + i * 0.1)); c.stroke(); c.beginPath(); c.moveTo(w * 0.04, h * (0.13 + i * 0.1)); c.lineTo(w * 0.28, h * (0.08 + i * 0.1)); c.stroke(); }
  // a map on the back wall
  c.fillStyle = '#c9b47e'; c.fillRect(w * 0.42, h * 0.1, w * 0.5, h * 0.3);
  c.fillStyle = '#8a7a4e'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(w * (0.5 + (i % 4) * 0.1), h * (0.18 + Math.floor(i / 4) * 0.12), w * 0.04, h * 0.025, i, 0, TAU); c.fill(); }
  c.strokeStyle = '#3a2a1a'; c.lineWidth = w * 0.012; c.strokeRect(w * 0.42, h * 0.1, w * 0.5, h * 0.3);
  // the floor tiles
  c.fillStyle = '#3a3430'; c.fillRect(0, h * 0.82, w, h * 0.18);
  c.fillStyle = '#d8d0bc'; for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) c.fillRect(w * i * 0.1, h * (0.82 + j * 0.06), w * 0.1, h * 0.06);
  // the woman: blue skirt, yellow jacket with a white fur trim, pale face turned to the letter
  c.fillStyle = '#2f4f8a'; c.beginPath(); c.moveTo(w * 0.42, h * 0.56); c.lineTo(w * 0.62, h * 0.56); c.lineTo(w * 0.7, h * 0.88); c.lineTo(w * 0.36, h * 0.88); c.fill();
  c.fillStyle = '#e8b83a'; c.beginPath(); c.ellipse(w * 0.52, h * 0.5, w * 0.11, h * 0.1, 0, 0, TAU); c.fill();
  c.fillStyle = '#f4efe2'; c.fillRect(w * 0.41, h * 0.57, w * 0.22, h * 0.02);
  c.fillStyle = '#f0d2b0'; c.beginPath(); c.arc(w * 0.46, h * 0.33, w * 0.055, 0, TAU); c.fill();
  c.fillStyle = '#6a4a2a'; c.beginPath(); c.arc(w * 0.47, h * 0.31, w * 0.055, Math.PI * 1.05, Math.PI * 2.1); c.fill();
  c.fillStyle = '#f4efe2'; c.save(); c.translate(w * 0.38, h * 0.47); c.rotate(-0.3); c.fillRect(-w * 0.05, -h * 0.03, w * 0.1, h * 0.07); c.restore(); // the letter
  // a chair with lion-head finials, a table with a blue cloth
  c.fillStyle = '#5a2a22'; c.fillRect(w * 0.76, h * 0.52, w * 0.12, h * 0.3); c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(w * 0.77, h * 0.5, w * 0.018, 0, TAU); c.arc(w * 0.87, h * 0.5, w * 0.018, 0, TAU); c.fill();
  c.fillStyle = '#3a4a7a'; c.fillRect(w * 0.0, h * 0.62, w * 0.3, h * 0.2);
  // a soft varnish glow
  c.fillStyle = 'rgba(255,220,150,0.08)'; c.fillRect(0, 0, w, h);
}
// The picture he paints under guard: robed figures round a table, a boy at the centre. Made up. done 0..1: how far it is.
export function drawDoctors(c, w, h, done = 1) {
  c.fillStyle = '#e8dfc8'; c.fillRect(0, 0, w, h);
  // the charcoal underdrawing, always there
  c.strokeStyle = 'rgba(60,50,44,0.55)'; c.lineWidth = w * 0.006;
  const heads = [[0.5, 0.3], [0.24, 0.36], [0.76, 0.34], [0.33, 0.6], [0.68, 0.62]];
  for (const [x, y] of heads) { c.beginPath(); c.arc(w * x, h * y, w * 0.06, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(w * (x - 0.1), h * (y + 0.24)); c.quadraticCurveTo(w * x, h * (y + 0.04), w * (x + 0.1), h * (y + 0.24)); c.stroke(); }
  c.strokeRect(w * 0.2, h * 0.74, w * 0.6, h * 0.08);
  // the paint goes on from the top left
  const k = clamp01(done);
  c.save(); c.beginPath(); c.rect(0, 0, w, h * (0.1 + 0.95 * k)); c.clip();
  c.fillStyle = grad(c, 0, 0, w, h, [[0, '#4a3a2a'], [0.6, '#2a2420'], [1, '#1a1614']]); c.fillRect(0, 0, w, h);
  const robes = ['#8a2a22', '#2f4a6a', '#c9a24a', '#4a5a3a', '#6a3a5a'];
  heads.forEach(([x, y], i) => {
    c.fillStyle = robes[i]; c.beginPath(); c.moveTo(w * (x - 0.12), h * (y + 0.3)); c.quadraticCurveTo(w * x, h * (y + 0.02), w * (x + 0.12), h * (y + 0.3)); c.fill();
    c.fillStyle = '#e2b892'; c.beginPath(); c.arc(w * x, h * y, w * 0.055, 0, TAU); c.fill();
    c.fillStyle = i === 0 ? '#c9a24a' : '#e8e2d6'; c.beginPath(); c.arc(w * x, h * (y - 0.02), w * 0.058, Math.PI, TAU); c.fill();
  });
  c.fillStyle = '#d8ccb0'; c.fillRect(w * 0.2, h * 0.74, w * 0.6, h * 0.08);
  c.fillStyle = 'rgba(255,230,170,0.18)'; c.beginPath(); c.arc(w * 0.5, h * 0.3, w * 0.16, 0, TAU); c.fill();
  c.restore();
}
// His photo for the investigators' board: grey hair, thin moustache, a collar and tie
export function drawPortrait(c, w, h) {
  c.fillStyle = '#e9e2d0'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#8a8478'; c.fillRect(w * 0.08, h * 0.06, w * 0.84, h * 0.72);
  c.fillStyle = '#2e2a28'; c.beginPath(); c.moveTo(w * 0.18, h * 0.78); c.quadraticCurveTo(w * 0.5, h * 0.48, w * 0.82, h * 0.78); c.fill();
  c.fillStyle = '#f2ece0'; c.beginPath(); c.moveTo(w * 0.42, h * 0.62); c.lineTo(w * 0.58, h * 0.62); c.lineTo(w * 0.5, h * 0.74); c.fill();
  c.fillStyle = '#d8cfc2'; c.beginPath(); c.ellipse(w * 0.5, h * 0.4, w * 0.17, h * 0.2, 0, 0, TAU); c.fill();
  c.fillStyle = '#b8b4ae'; c.beginPath(); c.ellipse(w * 0.48, h * 0.25, w * 0.18, h * 0.08, -0.1, Math.PI * 0.95, Math.PI * 2.05); c.fill();
  c.fillStyle = '#2a2622'; for (const x of [0.43, 0.57]) { c.beginPath(); c.arc(w * x, h * 0.39, w * 0.018, 0, TAU); c.fill(); }
  c.fillRect(w * 0.43, h * 0.48, w * 0.14, h * 0.012);
  c.strokeStyle = '#4a4440'; c.lineWidth = w * 0.01; c.beginPath(); c.arc(w * 0.5, h * 0.5, w * 0.05, 0.3, Math.PI - 0.3); c.stroke();
  c.fillStyle = '#2a2430'; c.font = `bold ${Math.round(h * 0.09)}px Poppins, Arial Black, sans-serif`; c.textAlign = 'center'; c.fillText('H. van MEEGEREN', w * 0.5, h * 0.9);
}
// a receipt / bill of sale: a typed slip with a red total
export function drawReceipt(seed) {
  return (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#f2ead4'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.font = `bold ${Math.round(h * 0.11)}px Poppins, Arial Black, sans-serif`; c.fillText(['SALE', 'BILL', 'PAID'][seed % 3], w * 0.08, h * 0.17);
    c.fillStyle = 'rgba(42,36,48,0.55)'; for (let y = h * 0.3; y < h * 0.8; y += h * 0.09) c.fillRect(w * 0.08, y, w * (0.5 + r() * 0.35), h * 0.03);
    c.fillStyle = '#b3262a'; c.fillRect(w * 0.5, h * 0.84, w * 0.4, h * 0.06);
  };
}

// a canvas in a frame (faces +z, centre at 0)
export function painting(w, h, draw, { gilt = true, frame = '#5a3a24', canvas = null } = {}) {
  const g = new THREE.Group(), t = 0.05, fm = gilt ? brass(0.35) : matte(frame, 0.6);
  if (gilt !== null) for (const s of [-1, 1]) {
    g.add(M(rbox(t, h + t * 2, 0.05, 0.012), fm, { at: [s * (w / 2 + t / 2), 0, 0.02] }));
    g.add(M(rbox(w + t * 2, t, 0.05, 0.012), fm, { at: [0, s * (h / 2 + t / 2), 0.02] }));
  }
  const tex = canvas || canvasTex(512, Math.round((512 * h) / w), draw);
  const face = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3, color: '#dedad2' });
  g.add(M(new THREE.BoxGeometry(w, h, 0.03), [matte('#d9cfb8'), matte('#d9cfb8'), matte('#d9cfb8'), matte('#d9cfb8'), face, matte('#bfb39a')], { at: [0, 0, 0.015] }));
  g.userData = { w, h, tex, face, front: 0.031 };
  return g;
}
// a canvas whose picture is redrawn as it is painted: setDone(k) (cached by step, a pure function of k)
export function liveCanvas(w, h, draw, steps = 24) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = Math.round((512 * h) / w);
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  let last = -1;
  const setDone = (k) => {
    const s = Math.round(clamp01(k) * steps);
    if (s === last) return;
    last = s;
    ctx.clearRect(0, 0, cv.width, cv.height);
    draw(ctx, cv.width, cv.height, s / steps);
    tex.needsUpdate = true;
  };
  setDone(0);
  return { tex, setDone };
}

// ---- the painter's things ----
export function brush(len = 0.26, tip = '#5a432f') {
  return inked(G(M(cyl(0.0085, len * 0.72, 8, 0.006), paint('#b5342c'), { at: [0, len * 0.36, 0] }), M(cyl(0.01, len * 0.1, 10), brass(0.25), { at: [0, len * 0.77, 0] }), M(new THREE.ConeGeometry(0.011, len * 0.18, 10), matte(tip, 0.7), { at: [0, len * 0.91, 0] })), 0.004);
}
export function palette() {
  const g = new THREE.Group(), r = rng(4);
  const sh = new THREE.Shape(); sh.absellipse(0, 0, 0.2, 0.14, 0, TAU);
  const hole = new THREE.Path(); hole.absellipse(-0.12, 0.04, 0.025, 0.025, 0, TAU); sh.holes.push(hole);
  g.add(M(new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }).rotateX(-Math.PI / 2), F.wood('#b98a55', 7, 0.5, 0.4)));
  ['#f4f1ea', '#5a432f', '#c44140', '#e8b83a', '#2f4f8a', '#8a2a22'].forEach((col, i) => g.add(M(new THREE.SphereGeometry(0.018, 10, 6, 0, TAU, 0, Math.PI / 2), paint(col), { at: [-0.04 + i * 0.045 - (i > 2 ? 0.12 : 0), 0.008, -0.06 + (i > 2 ? 0.09 : 0) + r() * 0.01], scale: [1, 0.5, 1], cast: false })));
  return g;
}
export function paintTube(color = '#c44140', seed = 1) {
  const g = new THREE.Group();
  g.add(M(cyl(0.012, 0.08, 12, 0.014).rotateZ(Math.PI / 2), metal('#c9ccd0', 0.35), { at: [0, 0.014, 0] }));
  g.add(M(rbox(0.04, 0.012, 0.026, 0.004), paint(color), { at: [0.0, 0.016, 0] }));
  g.add(M(cyl(0.007, 0.014, 8).rotateZ(Math.PI / 2), paint('#1a1a1e'), { at: [-0.046, 0.014, 0] }));
  g.rotation.y = seed * 0.7;
  return g;
}
export function paintPot(color = '#c44140', seed = 1) {
  const g = new THREE.Group();
  g.add(M(cyl(0.05, 0.09, 20), metal('#8a8e92', 0.4), { at: [0, 0.045, 0] }), M(new THREE.CircleGeometry(0.046, 20), paint(color), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.082, 0], cast: false }));
  g.add(M(new THREE.TorusGeometry(0.05, 0.005, 6, 20), steel(0.3), { rot: [Math.PI / 2, 0, 0], at: [0, 0.09, 0] }));
  g.add(M(rbox(0.07, 0.04, 0.004, 0.002), matte(seed % 2 ? '#f4efe2' : '#e8d8a8', 0.6), { at: [0, 0.045, 0.051], cast: false }));
  return g;
}
export function brushJar(seed = 1) {
  const jar = G(M(cyl(0.055, 0.14, 18), glass('#cfe6ee', 0.4), { at: [0, 0.07, 0], cast: false }), M(cyl(0.05, 0.05, 16), matte('#8a7a5a', 0.4), { at: [0, 0.03, 0], cast: false }));
  for (let i = 0; i < 5; i++) { const b = brush(0.28, ['#5a432f', '#f4f1ea', '#c44140', '#2f4f8a', '#e8b83a'][(i + seed) % 5]); b.rotation.set((i - 2) * 0.12, 0, (i - 2) * 0.1); b.position.set((i - 2) * 0.01, 0.02, 0); jar.add(b); }
  return jar;
}
export function rag(color = '#d9cfb8', seed = 1) {
  const geo = new THREE.PlaneGeometry(0.3, 0.24, 8, 8), p = geo.attributes.position, r = rng(seed);
  for (let i = 0; i < p.count; i++) p.setZ(i, (r() - 0.5) * 0.03 + 0.02 * Math.sin(p.getX(i) * 30));
  geo.computeVertexNormals(); geo.rotateX(-Math.PI / 2);
  return M(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide }), { at: [0, 0.012, 0] });
}
// a mahl stick: a long cane with a padded ball end (props lean on things)
export function mahlStick(len = 1.1) {
  return G(M(cyl(0.008, len, 8), F.wood('#8a6a40', 3), { at: [0, len / 2, 0] }), M(new THREE.SphereGeometry(0.025, 12, 8), matte('#d9cfb8', 0.9), { at: [0, len, 0] }));
}

// ---- rooms ----
export function roomShell({ x0 = -4.5, x1 = 4.5, back = -3, front = 5, h = 3.2, wall = '#cdbfa6', dado = '#7a5a40', floor = '#8a5a34', windows = [], view = null, ceiling = '#e8e0d0', seed = 1, floorMat = null } = {}) {
  const g = new THREE.Group();
  g.add(M(new THREE.PlaneGeometry(x1 - x0, front - back), floorMat || F.wood(floor, 30 + seed, 0.45, 0.5), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (back + front) / 2], cast: false }));
  const wm = paint(wall, { roughness: 0.8, clearcoat: 0.05 }), dm = F.wood(dado, 40 + seed, 0.5, 0.5);
  const box = (a, b, y0, y1, z0, z1, m) => g.add(M(new THREE.BoxGeometry(b - a, y1 - y0, z1 - z0), m, { at: [(a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2] }));
  const T = 0.2, holes = [...windows].sort((a, b) => a.x - b.x);
  let cx = x0 - T;
  for (const wdw of holes) {
    const a = wdw.x - wdw.w / 2, b = wdw.x + wdw.w / 2;
    box(cx, a, 0, h, back - T, back, wm); box(a, b, 0, wdw.y0, back - T, back, wm); box(a, b, wdw.y1, h, back - T, back, wm);
    cx = b;
  }
  box(cx, x1 + T, 0, h, back - T, back, wm);
  box(x0 - T, x0, 0, h, back, front, wm);
  box(x1, x1 + T, 0, h, back, front, wm);
  g.add(M(new THREE.BoxGeometry(x1 - x0, 1.0, 0.03), dm, { at: [(x0 + x1) / 2, 0.5, back + 0.015] }));
  for (const s of [x0, x1]) g.add(M(new THREE.BoxGeometry(0.03, 1.0, front - back), dm, { at: [s + (s === x0 ? 0.015 : -0.015), 0.5, (back + front) / 2] }));
  g.add(M(rbox(x1 - x0, 0.05, 0.05, 0.01), dm, { at: [(x0 + x1) / 2, 1.02, back + 0.04] }), M(rbox(x1 - x0, 0.04, 0.04, 0.01), dm, { at: [(x0 + x1) / 2, h - 0.5, back + 0.02] }));
  g.add(M(new THREE.PlaneGeometry(x1 - x0 + 0.4, front - back), matte(ceiling, 0.9), { rot: [Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, h, (back + front) / 2], cast: false }));
  g.add(M(rbox(x1 - x0, 0.12, 0.12, 0.02), paint('#efe8d8'), { at: [(x0 + x1) / 2, h - 0.06, back + 0.06] }));
  for (const wdw of holes) {
    const ww = wdw.w, wh = wdw.y1 - wdw.y0, wy = (wdw.y0 + wdw.y1) / 2;
    if (view) g.add(M(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: view, fog: false }), { at: [wdw.x, wy, back - T - 0.02], cast: false }));
    const fm = paint('#efe8d8', { roughness: 0.4 });
    for (const dx of [-ww / 2, 0, ww / 2]) g.add(M(rbox(0.05, wh, 0.06, 0.01), fm, { at: [wdw.x + dx, wy, back - 0.05] }));
    for (const dy of [-wh / 2, -wh / 6, wh / 6, wh / 2]) g.add(M(rbox(ww, 0.04, 0.06, 0.01), fm, { at: [wdw.x, wy + dy, back - 0.05] }));
    g.add(M(rbox(ww + 0.2, 0.05, 0.22, 0.01), fm, { at: [wdw.x, wdw.y0, back + 0.05] }));
  }
  const wallAt = (x, y, o, dz = 0) => { o.position.set(x, y, back + dz); g.add(o); return o; };
  return { g, wall: wallAt };
}
// what a window looks out on: canal houses with stepped gables over the water (no real place)
export function canalView(seed = 9, { top = '#a9c4dc', low = '#eef0e6', night = false } = {}) {
  return canvasTex(512, 380, (c, w, h) => {
    c.fillStyle = grad(c, 0, 0, 0, h, night ? [[0, '#101a34'], [1, '#2a3a5c']] : [[0, top], [1, low]]); c.fillRect(0, 0, w, h);
    const r = rng(seed);
    const cols = ['#8a3a2a', '#5a3a2e', '#7a5a3a', '#3e4a52', '#9a6a4a', '#6a2e2a'];
    let x = -10;
    while (x < w) {
      const bw = 60 + r() * 40, bh = h * (0.45 + r() * 0.25), col = cols[Math.floor(r() * cols.length)];
      c.fillStyle = night ? '#1a1a2a' : col;
      c.beginPath(); c.moveTo(x, h * 0.85); c.lineTo(x, h - bh); c.lineTo(x + bw * 0.2, h - bh); c.lineTo(x + bw * 0.2, h - bh - 18); c.lineTo(x + bw * 0.4, h - bh - 18); c.lineTo(x + bw * 0.5, h - bh - 40); c.lineTo(x + bw * 0.6, h - bh - 18); c.lineTo(x + bw * 0.8, h - bh - 18); c.lineTo(x + bw * 0.8, h - bh); c.lineTo(x + bw, h - bh); c.lineTo(x + bw, h * 0.85); c.fill();
      c.fillStyle = night ? '#f0c060' : '#e8e2d0';
      for (let yy = h - bh + 20; yy < h * 0.8; yy += 34) for (let xx = x + 10; xx < x + bw - 16; xx += 22) if (!night || r() < 0.4) c.fillRect(xx, yy, 12, 18);
      x += bw + 2;
    }
    c.fillStyle = night ? '#1a2a44' : '#5a7a8a'; c.fillRect(0, h * 0.85, w, h * 0.15);
    c.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 20; i++) c.fillRect(r() * w, h * (0.87 + r() * 0.1), 20 + r() * 30, 2);
  });
}

// ---- the expert's test ----
// spirit lamp: a glass bowl of alcohol, a brass collar, a wick and a small blue-yellow flame (flame: userData.flame)
export function spiritLamp() {
  const g = new THREE.Group();
  g.add(M(lathe([[0.001, 0], [0.06, 0.005], [0.075, 0.04], [0.06, 0.08], [0.025, 0.095], [0.02, 0.11]]), glass('#bfe6f0', 0.5), { cast: false }));
  g.add(M(lathe([[0.001, 0.0], [0.055, 0.004], [0.068, 0.035], [0.001, 0.035]]), new THREE.MeshPhysicalMaterial({ color: '#7ab8d0', roughness: 0.05, transmission: 0, transparent: true, opacity: 0.55, depthWrite: false }), { at: [0, 0.004, 0], cast: false }));
  g.add(M(cyl(0.024, 0.02, 16), brass(0.2), { at: [0, 0.115, 0] }), M(cyl(0.006, 0.02, 8), matte('#efe6d0', 0.9), { at: [0, 0.135, 0] }));
  const flame = G(M(new THREE.SphereGeometry(0.014, 12, 8), glow('#ffcf6a', 3.5), { at: [0, 0.165, 0], scale: [1, 2.4, 1], cast: false }), M(new THREE.SphereGeometry(0.009, 10, 6), glow('#7ab0ff', 3), { at: [0, 0.152, 0], scale: [1, 1.6, 1], cast: false }));
  flame.userData.floats = true;
  g.add(flame);
  g.userData = { flame, top: 0.17 };
  return g;
}
// the needle in a turned wooden holder, along +y, the point at +y (len): held at the bottom
export function needleTool(len = 0.2) {
  const g = new THREE.Group();
  g.add(M(cyl(0.009, len * 0.55, 12, 0.007), F.wood('#6a4428', 2), { at: [0, len * 0.275, 0] }));
  g.add(M(cyl(0.008, len * 0.06, 12), brass(0.2), { at: [0, len * 0.58, 0] }));
  const tip = M(cyl(0.0007, len * 0.4, 6, 0.0022), steel(0.15), { at: [0, len * 0.8, 0] });
  g.add(tip);
  inked(g, 0.004);
  // the hot end glows (setHeat 0..1)
  const hotM = new THREE.MeshBasicMaterial({ color: '#ff6a2a', transparent: true, opacity: 0, fog: false });
  const hot = M(cyl(0.0012, len * 0.16, 6, 0.0026), hotM, { at: [0, len * 0.92, 0], cast: false });
  hot.userData.noInk = true;
  g.add(hot);
  g.userData = { len, setHeat: (k) => { hotM.opacity = clamp01(k); hotM.color.set('#ff6a2a').multiplyScalar(1 + 2.5 * k); hot.visible = k > 0.01; } };
  g.userData.setHeat(0);
  return g;
}
// a cotton swab on a stick, along +y
export function swab(len = 0.16) {
  return inked(G(M(cyl(0.003, len, 6), F.wood('#d8c49a', 5), { at: [0, len / 2, 0] }), M(new THREE.SphereGeometry(0.011, 10, 8), matte('#f8f6f0', 1), { at: [0, len, 0], scale: [1, 1.5, 1] })), 0.004);
}
// a brown bottle with a paper label: ALCOHOL
export function bottle(label = 'ALCOHOL', color = '#6a3a1e') {
  const g = new THREE.Group();
  g.add(M(lathe([[0.001, 0], [0.04, 0.002], [0.042, 0.12], [0.03, 0.15], [0.013, 0.17], [0.013, 0.2], [0.001, 0.2]]), new THREE.MeshPhysicalMaterial({ color, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.85 })));
  g.add(M(cyl(0.015, 0.02, 12), matte('#2a2228', 0.6), { at: [0, 0.205, 0] }));
  g.add(M(new THREE.CylinderGeometry(0.0425, 0.0425, 0.06, 20, 1, true, -0.9, 1.8), mapped(signTex([label], { w: 256, h: 96, bg: '#efe6d0', fg: '#2a2430', border: null }), 0.7), { at: [0, 0.07, 0], cast: false }));
  return g;
}
export function microscope() {
  const g = new THREE.Group(), blk = paint('#1e2430', { roughness: 0.3 });
  g.add(M(rbox(0.2, 0.03, 0.26, 0.01), blk, { at: [0, 0.015, 0] }));
  g.add(M(pipe([[0, 0.03, -0.09], [0, 0.18, -0.1], [0, 0.3, -0.05]], 0.025, 10, 12), blk));
  g.add(M(rbox(0.14, 0.012, 0.12, 0.004), steel(0.25), { at: [0, 0.13, 0.02] }));
  g.add(M(cyl(0.022, 0.2, 16), blk, { at: [0, 0.3, 0.0], rot: [-0.3, 0, 0] }));
  g.add(M(cyl(0.016, 0.06, 14), brass(0.2), { at: [0, 0.41, -0.035], rot: [-0.3, 0, 0] }));
  g.add(M(cyl(0.028, 0.03, 16), steel(0.2), { at: [0, 0.2, 0.03] }), M(cyl(0.008, 0.05, 10), brass(0.2), { at: [0, 0.18, 0.04] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.022, 0.012, 16).rotateZ(Math.PI / 2), steel(0.2), { at: [s * 0.04, 0.2, -0.09] }));
  g.add(M(rbox(0.07, 0.003, 0.024, 0.001), glass('#e6f4f8', 0.7), { at: [0, 0.138, 0.02], cast: false }));
  g.add(M(new THREE.CircleGeometry(0.03, 16), glow('#fff2d0', 1.6), { at: [0, 0.07, 0.0], rot: [-Math.PI / 2 + 0.3, 0, 0], cast: false }));
  return g;
}
export function scalpel() {
  const g = new THREE.Group();
  g.add(M(rbox(0.012, 0.1, 0.006, 0.002), steel(0.2), { at: [0, 0.05, 0] }));
  const bl = new THREE.Shape(); bl.moveTo(0, 0); bl.lineTo(0.008, 0); bl.quadraticCurveTo(0.008, 0.03, -0.004, 0.04); bl.lineTo(0, 0);
  g.add(M(new THREE.ExtrudeGeometry(bl, { depth: 0.001, bevelEnabled: false }), steel(0.1), { at: [-0.004, 0.1, -0.0005] }));
  return inked(g, 0.003);
}
export function gavel() {
  const g = new THREE.Group(), w = F.wood('#5a2e1a', 7, 0.3, 0.4);
  g.add(M(cyl(0.008, 0.2, 10), w, { at: [0, 0.1, 0] }));
  g.add(M(cyl(0.03, 0.11, 18).rotateZ(Math.PI / 2), w, { at: [0, 0.21, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.032, 0.012, 18).rotateZ(Math.PI / 2), brass(0.2), { at: [s * 0.042, 0.21, 0] }));
  return inked(g, 0.005);
}
export function soundBlock() {
  return G(M(cyl(0.07, 0.03, 24), F.wood('#5a2e1a', 9, 0.3, 0.4), { at: [0, 0.015, 0] }), M(new THREE.TorusGeometry(0.07, 0.004, 6, 24), brass(0.2), { rot: [Math.PI / 2, 0, 0], at: [0, 0.03, 0] }));
}
// a small notebook, held open (along +y out of the hand)
export function notebook(color = '#5a2a2a') {
  const g = new THREE.Group();
  g.add(M(rbox(0.1, 0.14, 0.008, 0.003), paint(color, { roughness: 0.5 }), { at: [0, 0.07, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.09, 0.13), mapped(canvasTex(128, 180, (c, w, h) => { c.fillStyle = '#f4efe0'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(40,40,60,0.6)'; for (let y = 16; y < h - 10; y += 14) c.fillRect(10, y, w * (0.5 + ((y * 7) % 30) / 100), 3); }), 0.8), { at: [0, 0.07, 0.0045], cast: false }));
  return inked(g, 0.004);
}
// a press camera with a flash reflector; userData.flash (a glow disc) and setFlash(k)
export function pressCamera() {
  const g = new THREE.Group(), blk = paint('#1c1c22', { roughness: 0.35 });
  g.add(M(rbox(0.13, 0.11, 0.09, 0.012), blk, { at: [0, 0, 0] }));
  g.add(M(cyl(0.032, 0.05, 18).rotateX(Math.PI / 2), steel(0.2), { at: [0, 0, 0.07] }), M(new THREE.CircleGeometry(0.026, 18), glass('#304060', 0.9), { at: [0, 0, 0.096], cast: false }));
  g.add(M(rbox(0.12, 0.03, 0.06, 0.006), F.wood('#5a3a24', 3), { at: [0, -0.075, 0] }));
  const refl = M(lathe([[0.012, 0], [0.06, 0.04], [0.065, 0.042]], 24).rotateX(Math.PI / 2), metal('#d8dade', 0.15, { side: THREE.DoubleSide }), { at: [0.1, 0.07, 0.01] });
  g.add(refl, M(cyl(0.008, 0.08, 8), steel(0.3), { at: [0.1, 0.03, -0.02] }));
  inked(g, 0.005);
  const flashM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: false });
  const flash = M(new THREE.SphereGeometry(0.05, 16, 12), flashM, { at: [0.1, 0.07, 0.05], cast: false });
  flash.userData.noInk = true; flash.userData.floats = true;
  g.add(flash);
  g.userData = { setFlash: (k) => { flashM.opacity = clamp01(k); flashM.color.setScalar(1 + 5 * k); flash.scale.setScalar(0.6 + 1.6 * k); flash.visible = k > 0.01; } };
  g.userData.setFlash(0);
  return g;
}

// ---- the reveal ----
// a glass jar of amber Bakelite resin with a paper label; userData.resin (the amber body)
export function bakeliteJar(s = 1) {
  const g = new THREE.Group();
  const resin = new THREE.MeshPhysicalMaterial({ color: '#d98a1e', roughness: 0.05, clearcoat: 1, transmission: 0, transparent: true, opacity: 0.92, emissive: '#6a2a04', emissiveIntensity: 0.35 });
  g.add(M(cyl(0.085 * s, 0.16 * s, 24), resin, { at: [0, 0.08 * s, 0] }));
  g.add(M(cyl(0.09 * s, 0.2 * s, 24), glass('#f0f4f2', 0.25), { at: [0, 0.1 * s, 0], cast: false }));
  g.add(M(cyl(0.075 * s, 0.03 * s, 24), brass(0.25), { at: [0, 0.215 * s, 0] }));
  g.add(M(new THREE.CylinderGeometry(0.0905 * s, 0.0905 * s, 0.07 * s, 24, 1, true, -0.8, 1.6), mapped(signTex(['BAKELITE'], { w: 256, h: 96, bg: '#efe6d0', fg: '#2a2430', border: '#8a2a22' }), 0.7), { at: [0, 0.1 * s, 0], cast: false }));
  g.userData = { resin };
  return g;
}
// the oven: an iron box with a hinged door (userData.door rotates round x at the bottom edge), a thermometer dial
// (userData.dial turns, setHeat 0..1 lights the coils and the window), a rack inside, a stand and a flue
export function oven({ w = 1.5, h = 1.1, d = 0.8 } = {}) {
  const g = new THREE.Group(), body = paint('#2a2c34', { roughness: 0.35 }), trim = brass(0.25);
  const Y0 = 0.5; // on a stand
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(M(cyl(0.035, Y0, 10), iron(), { at: [sx * (w / 2 - 0.08), Y0 / 2, sz * (d / 2 - 0.08)] }));
  g.add(M(rbox(w + 0.06, 0.05, d + 0.06, 0.015), iron(), { at: [0, Y0, 0] }));
  // the box: back, sides, top, bottom (open front)
  const T = 0.06;
  g.add(M(rbox(w, T, d, 0.02), body, { at: [0, Y0 + T / 2, 0] }), M(rbox(w, T, d, 0.02), body, { at: [0, Y0 + h - T / 2, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(T, h, d, 0.02), body, { at: [s * (w / 2 - T / 2), Y0 + h / 2, 0] }));
  g.add(M(rbox(w, h, T, 0.02), body, { at: [0, Y0 + h / 2, -d / 2 + T / 2] }));
  // the inside glows: firebrick, coils
  const brick = new THREE.MeshStandardMaterial({ color: '#7a3a24', roughness: 0.9, emissive: '#ff4a10', emissiveIntensity: 0 });
  g.add(M(new THREE.PlaneGeometry(w - 2 * T - 0.01, h - 2 * T - 0.01), brick, { at: [0, Y0 + h / 2, -d / 2 + T + 0.005], cast: false }));
  const coilM = new THREE.MeshBasicMaterial({ color: '#3a2a26', fog: false });
  for (const y of [Y0 + T + 0.06, Y0 + h - T - 0.06]) g.add(M(pipe(Array.from({ length: 13 }, (_, i) => [-w / 2 + T + 0.08 + i * ((w - 2 * T - 0.16) / 12), y, -d / 2 + T + 0.04 + (i % 2) * 0.05]), 0.012, 6, 60), coilM, { cast: false }));
  // the rack
  const rackY = Y0 + 0.32;
  for (let i = 0; i < 9; i++) g.add(M(cyl(0.006, d - 0.12, 6).rotateX(Math.PI / 2), steel(0.3), { at: [-w / 2 + T + 0.1 + i * ((w - 2 * T - 0.2) / 8), rackY, 0.0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.008, w - 2 * T, 6).rotateZ(Math.PI / 2), steel(0.3), { at: [0, rackY, s * (d / 2 - 0.08)] }));
  // brass trim round the opening, rivets
  for (const s of [-1, 1]) g.add(M(rbox(0.05, h + 0.04, 0.04, 0.01), trim, { at: [s * (w / 2 + 0.005), Y0 + h / 2, d / 2] }), M(rbox(w + 0.06, 0.05, 0.04, 0.01), trim, { at: [0, Y0 + (s > 0 ? h : 0), d / 2] }));
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.012, 8, 6), trim, { at: [s * (w / 2 + 0.01), Y0 + 0.12 + i * 0.17, d / 2 + 0.02] }));
  // the door, hinged at the bottom front edge, opens down toward +z
  const door = new THREE.Group();
  door.position.set(0, Y0, d / 2 + 0.03);
  door.add(M(rbox(w - 0.02, h - 0.02, 0.05, 0.02), body, { at: [0, (h - 0.02) / 2, 0] }));
  const winM = new THREE.MeshBasicMaterial({ color: '#2a1a14', fog: false });
  door.add(M(rbox(w * 0.5, h * 0.32, 0.01, 0.01), winM, { at: [0, h * 0.62, 0.027], cast: false }));
  door.add(M(rbox(w * 0.56, 0.035, 0.03, 0.01), trim, { at: [0, h * 0.62 + h * 0.17, 0.03] }), M(rbox(w * 0.56, 0.035, 0.03, 0.01), trim, { at: [0, h * 0.62 - h * 0.17, 0.03] }));
  door.add(M(cyl(0.018, w * 0.6, 12).rotateZ(Math.PI / 2), trim, { at: [0, h * 0.9, 0.08] }));
  for (const s of [-1, 1]) door.add(M(cyl(0.012, 0.06, 8).rotateX(Math.PI / 2), trim, { at: [s * w * 0.3, h * 0.9, 0.05] }));
  g.add(door);
  // the thermometer dial on the right side panel's front, and a flue on top
  const dial = new THREE.Group();
  dial.position.set(w / 2 + 0.06, Y0 + h * 0.75, d / 2 - 0.12);
  dial.rotation.y = Math.PI / 2;
  dial.add(M(cyl(0.11, 0.03, 32).rotateX(Math.PI / 2), trim), M(new THREE.CircleGeometry(0.095, 32), mapped(canvasTex(256, 256, (c, W, H) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#2a2430'; c.lineWidth = 4; c.font = 'bold 30px Poppins, Arial Black, sans-serif'; c.fillStyle = '#2a2430'; c.textAlign = 'center';
    for (let i = 0; i <= 6; i++) { const a = Math.PI * (1.25 - i * 0.25); c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * 100, H / 2 - Math.sin(a) * 100); c.lineTo(W / 2 + Math.cos(a) * 82, H / 2 - Math.sin(a) * 82); c.stroke(); if (i % 2 === 0) c.fillText(String(i * 25), W / 2 + Math.cos(a) * 62, H / 2 - Math.sin(a) * 62 + 10); }
    c.fillStyle = '#c4302a'; c.beginPath(); c.arc(W / 2 + Math.cos(Math.PI * -0.25) * 92, H / 2 - Math.sin(Math.PI * -0.25) * 92, 8, 0, TAU); c.fill();
  }), 0.5), { at: [0, 0, 0.016], cast: false }));
  const pointer = new THREE.Group();
  pointer.position.z = 0.02;
  pointer.add(M(rbox(0.008, 0.08, 0.004, 0.002), paint('#c4302a'), { at: [0, 0.035, 0], cast: false }), M(cyl(0.01, 0.01, 10).rotateX(Math.PI / 2), trim, { cast: false }));
  dial.add(pointer);
  g.add(dial, M(cyl(0.1, 1.2, 16), iron(), { at: [w * 0.3, Y0 + h + 0.6, -d * 0.2] }), M(cyl(0.13, 0.06, 16), trim, { at: [w * 0.3, Y0 + h + 0.03, -d * 0.2] }));
  g.add(M(cyl(0.04, 0.1, 12), trim, { at: [-w * 0.3, Y0 + h + 0.05, 0] }));
  // the inside light
  const lamp = new THREE.PointLight('#ff7a30', 0, 3.5, 2);
  lamp.position.set(0, Y0 + h * 0.5, 0);
  g.add(lamp);
  const setHeat = (k) => {
    k = clamp01(k);
    brick.emissiveIntensity = 0.9 * k;
    coilM.color.set('#3a2a26').lerp(new THREE.Color('#ff6a1a'), k).multiplyScalar(1 + 3 * k);
    winM.color.set('#2a1a14').lerp(new THREE.Color('#ff8a3a'), k).multiplyScalar(1 + 1.5 * k);
    pointer.rotation.z = Math.PI * (0.75 - 1.1 * k); // 0 at the 0 mark, k = 1 at 110 (the dial reads 0 to 150)
    lamp.intensity = 6 * k;
  };
  setHeat(0);
  g.userData = { door, dial, setHeat, rackY, Y0, w, h, d, front: d / 2 + 0.06 };
  return g;
}
export { G, M, at, rbox, cyl, lathe, pipe, F, paint, matte, mapped, metal, brass, steel, iron, glass, glow, canvasTex, signTex, plankTex, rng, crate, ink };
