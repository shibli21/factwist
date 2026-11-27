// 026 place: the FLIGHT SURGEON'S ROOM at Crissy Field, 1926. A big bright examination room with the spinning
// (Barany) chair in the middle of a checker linoleum floor, dressed on all four walls because the camera circles.
// Four visits, one flight each:
//   flight 1 (CUT.s1)  the hook: the chair spins; the camera chases round and locks on, so Ocker seems still
//   flight 4 (CUT.s4)  the surgeon pushes the chair; Ocker cannot tell it is moving; he felt this in the cloud
//   flight 6 (CUT.s6)  spun again with the shoebox at his eyes: the box goes see-through on the needle; he calls the turn
//   flight 9 (CUT.s9)  the last line: the chair spins, he looks perfectly still
// Local space: floor y = 0, the chair's axis at x = z = 0, walls at +-R. Actors on the chair live in its turning
// group (their positions are in the chair's space). Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { baranyChair, shoebox, stopwatch, profile, orbitAngle, rotY, smooth, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;

// light: a high soft sun through skylights (the walls and ceiling do not cast), warm and clean
export const EXAM = {
  ...MOOD.ROOM, sunDir: dir(30, 64), sun: '#fff0da', sunI: 2.5,
  top: '#d9cdb6', hor: '#f2e6cc', gnd: '#6a5a4a', glow: 0.6, disc: 0, envI: 1.05,
  haze: '#e6d8bc', hazeD: 0.006, charTint: '#fff8ea', charShadow: [0.8, 0.78, 0.8], bloom: 0.5, exposure: 0.92, sat: 1.1,
};
const R = 5.6, H = 3.7;

// ---- the chair's turn, for the whole video (rad/s; + = Ocker turns to his left) ----
const PUSH1 = W.spun - 0.1, PUSH2 = W.spunAgain - 0.1;
export const SPIN = profile([
  [-1, 2.5], [CUT.s2 + 0.3, 2.5], [CUT.s2 + 0.8, 0],
  [PUSH1 + 0.15, 0], [PUSH1 + 0.95, 2.5], [CUT.s5 + 0.2, 2.5], [CUT.s5 + 0.8, 0],
  [PUSH2 + 0.15, 0], [PUSH2 + 0.95, 2.2], [CUT.s7 + 0.2, 2.2], [CUT.s7 + 0.8, 0],
  [CUT.s9 - 1.2, 0], [CUT.s9 - 0.4, 2.5],
]);
const TH0 = 0.4; // the chair's angle at t = 0
const th = (t) => TH0 + SPIN.angle(t);

// ---- drawings ----------------------------------------------------------------------
function floorTex() {
  return canvasTex(512, 512, (c, w, h) => {
    const n = 4, s = w / n, r = rng(5);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      c.fillStyle = (i + j) % 2 ? '#e9dfc6' : '#2f6e5e'; c.fillRect(i * s, j * s, s, s);
      for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(${(i + j) % 2 ? '120,100,70' : '230,240,230'},0.06)`; c.fillRect(i * s + r() * s, j * s + r() * s, 2 + r() * 8, 1 + r() * 3); }
    }
    c.strokeStyle = 'rgba(40,30,20,0.35)'; c.lineWidth = 2;
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke(); c.beginPath(); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); }
  }, { repeat: [2 * R / 2, 2 * R / 2] });
}
function wallTex() {
  return canvasTex(1024, 692, (c, w, h) => {
    const y = (m) => h - (m / H) * h, r = rng(8);
    c.fillStyle = '#efe5cf'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(150,120,80,${0.02 + r() * 0.03})`; c.fillRect(r() * w, r() * h, 3 + r() * 10, 3 + r() * 10); }
    c.fillStyle = '#3f7a68'; c.fillRect(0, y(1.15), w, h - y(1.15)); // green dado
    c.fillStyle = '#2f5f51'; c.fillRect(0, y(1.15), w, 10); // its rail
    c.fillStyle = '#5a4030'; c.fillRect(0, y(0.16), w, h - y(0.16)); // skirting
    c.fillStyle = '#d8ccb0'; c.fillRect(0, y(3.05), w, 8); // picture rail
    c.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = 0; x < w; x += 128) c.fillRect(x, y(1.15) + 10, 3, h); // dado boards
  }, { repeat: [(2 * R) / 5.6, 1] });
}
function eyeChart(c, w, h) {
  c.fillStyle = '#f6f1e3'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#1e1a22'; c.textAlign = 'center';
  const rows = [['E', 0.22], ['F P', 0.13], ['T O Z', 0.09], ['L P E D', 0.065], ['P E C F D', 0.05], ['E D F C Z P', 0.04], ['F E L O P Z D', 0.032], ['D E F P O T E C', 0.026]];
  let y = h * 0.04;
  for (const [t, s] of rows) { y += s * h * 1.25; c.font = `800 ${s * h}px Poppins, "Arial Black", sans-serif`; c.fillText(t, w / 2, y); }
  c.strokeStyle = '#c2242a'; c.lineWidth = 3; c.beginPath(); c.moveTo(w * 0.08, h * 0.71); c.lineTo(w * 0.92, h * 0.71); c.stroke();
}
function planePhoto(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fb3c6'); g.addColorStop(1, '#e3dccb');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#3c3a40';
  c.fillRect(w * 0.12, h * 0.42, w * 0.76, h * 0.04); c.fillRect(w * 0.16, h * 0.6, w * 0.68, h * 0.04); // wings
  c.beginPath(); c.moveTo(w * 0.28, h * 0.52); c.lineTo(w * 0.86, h * 0.5); c.lineTo(w * 0.86, h * 0.56); c.lineTo(w * 0.3, h * 0.58); c.fill();
  c.fillRect(w * 0.33, h * 0.44, 4, h * 0.18); c.fillRect(w * 0.67, h * 0.44, 4, h * 0.18);
  c.fillRect(w * 0.82, h * 0.38, w * 0.05, h * 0.14);
  c.fillStyle = '#5a5244'; c.fillRect(0, h * 0.8, w, h * 0.2);
}
function certificate(c, w, h) {
  c.fillStyle = '#f2e8cf'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#9a7a3a'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28);
  c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.font = `800 ${h * 0.11}px Poppins, "Arial Black", sans-serif`; c.fillText('FLIGHT SURGEON', w / 2, h * 0.3);
  c.fillStyle = 'rgba(42,36,48,0.5)'; for (let i = 0; i < 5; i++) c.fillRect(w * 0.18, h * (0.45 + i * 0.08), w * 0.64, 5);
  c.fillStyle = '#b3262a'; c.beginPath(); c.arc(w * 0.78, h * 0.82, h * 0.08, 0, TAU); c.fill();
}
// what the window looks out on: the field, the bay and the hills across it (unlit backdrop)
function outsideTex() {
  return canvasTex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h * 0.6); g.addColorStop(0, '#8fb0d4'); g.addColorStop(1, '#f0dcc0');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#8c8a7c'; c.beginPath(); c.moveTo(0, h * 0.5); for (let x = 0; x <= w; x += 32) c.lineTo(x, h * (0.44 - 0.06 * Math.sin(x * 0.006) - 0.03 * Math.sin(x * 0.019))); c.lineTo(w, h * 0.55); c.lineTo(0, h * 0.55); c.fill();
    c.fillStyle = '#6e9cbf'; c.fillRect(0, h * 0.53, w, h * 0.08);
    c.fillStyle = '#7f9a58'; c.fillRect(0, h * 0.61, w, h);
    c.fillStyle = '#b9ad98'; c.fillRect(w * 0.1, h * 0.48, w * 0.22, h * 0.14); c.fillStyle = '#6f7f8c'; c.beginPath(); c.ellipse(w * 0.21, h * 0.48, w * 0.11, h * 0.05, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#f2b632'; c.fillRect(w * 0.55, h * 0.6, w * 0.16, h * 0.012); c.fillStyle = '#566a3a'; c.fillRect(w * 0.6, h * 0.6, w * 0.08, h * 0.03);
  });
}

// ---- dressing built here ----------------------------------------------------------
function couch() {
  const g = new THREE.Group(), leather = paint('#7a3b34', { roughness: 0.45, clearcoat: 0.4 });
  g.add(M(rbox(1.9, 0.14, 0.7, 0.05), leather, { at: [0, 0.68, 0] }));
  g.add(M(rbox(0.5, 0.12, 0.6, 0.05), leather, { at: [-0.72, 0.8, 0], rot: [0, 0, 0.25] }));
  g.add(M(rbox(1.95, 0.06, 0.72, 0.02), F.wood(F.OAK, 12), { at: [0, 0.58, 0] }));
  for (const x of [-0.9, 0.9]) for (const z of [-0.3, 0.3]) g.add(M(cyl(0.025, 0.58, 10), steel(0.25), { at: [x, 0.29, z] }), M(new THREE.SphereGeometry(0.035, 10, 8), brass(0.2), { at: [x, 0.02, z] }));
  g.add(M(rbox(1.2, 0.02, 0.72, 0.01), matte('#f4efe2', 0.9), { at: [0.25, 0.755, 0] })); // a paper sheet on it
  g.add(M(rbox(0.36, 0.1, 0.45, 0.05), matte('#f1ede2', 0.9), { at: [-0.65, 0.92, 0], rot: [0, 0, 0.25] })); // pillow
  return g;
}
function medCabinet(seed = 3) {
  const g = new THREE.Group(), white = paint('#ece7da', { roughness: 0.3 }), r = rng(seed);
  g.add(M(rbox(1.0, 1.9, 0.4, 0.02), white, { at: [0, 0.95, 0] }));
  g.add(M(new THREE.BoxGeometry(0.9, 1.4, 0.02), matte('#cfc7b4', 0.8), { at: [0, 1.15, -0.17] }));
  for (const y of [0.55, 0.9, 1.25, 1.6]) {
    g.add(M(rbox(0.9, 0.02, 0.34, 0.005), glass('#dfeef0', 0.5), { at: [0, y, 0.02] }));
    for (let i = 0; i < 6; i++) {
      const col = ['#6b3b2a', '#2f6e5e', '#c9a24a', '#2a4a7a', '#efe6d0', '#8a2f2a'][Math.floor(r() * 6)], hh = 0.1 + r() * 0.12;
      g.add(M(lathe([[0.035, 0], [0.04, 0.01], [0.04, hh * 0.7], [0.02, hh * 0.85], [0.015, hh], [0, hh]], 12), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 }), { at: [-0.38 + i * 0.15, y + 0.01, (r() - 0.5) * 0.1] }));
    }
  }
  g.add(M(new THREE.PlaneGeometry(0.9, 1.4), glass('#e6f2f4', 0.16), { at: [0, 1.15, 0.205], cast: false, receive: false }));
  g.add(M(rbox(0.02, 1.42, 0.03, 0.006), white, { at: [0, 1.15, 0.21] }));
  for (const x of [-0.06, 0.06]) g.add(M(cyl(0.012, 0.06, 8), brass(0.2), { at: [x, 1.15, 0.225], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(0.9, 0.36, 0.02, 0.01), white, { at: [0, 0.22, 0.205] }));
  // a red cross on the top drawer
  g.add(M(new THREE.PlaneGeometry(0.2, 0.06), paint('#c4302b'), { at: [0, 0.22, 0.216], cast: false }), M(new THREE.PlaneGeometry(0.06, 0.2), paint('#c4302b'), { at: [0, 0.22, 0.217], cast: false }));
  return g;
}
function beamScale() {
  const g = new THREE.Group(), enamel = paint('#ece7da', { roughness: 0.3 });
  g.add(M(rbox(0.5, 0.08, 0.6, 0.02), enamel, { at: [0, 0.04, 0] }), M(rbox(0.44, 0.012, 0.5, 0.004), matte('#2a2a30', 0.8), { at: [0, 0.085, 0.02] }));
  g.add(M(cyl(0.03, 1.4, 12), enamel, { at: [0, 0.75, -0.25] }));
  g.add(M(rbox(0.6, 0.05, 0.04, 0.01), brass(0.2), { at: [0.12, 1.42, -0.22] }), M(rbox(0.05, 0.08, 0.06, 0.01), steel(0.3), { at: [0.25, 1.42, -0.22] }));
  g.add(M(pipe([[0, 1.45, -0.25], [0, 1.9, -0.25], [0, 1.95, -0.15]], 0.012, 6, 8), steel(0.3)));
  return g;
}
function sink() {
  const g = new THREE.Group(), white = paint('#f1ede4', { roughness: 0.18 });
  g.add(M(lathe([[0, 0], [0.3, 0.02], [0.32, 0.16], [0.29, 0.17], [0.27, 0.04], [0, 0.03]], 28), white, { at: [0, 0.78, 0.1], scale: [1, 1, 0.75] }));
  g.add(M(cyl(0.07, 0.78, 14, 0.1), white, { at: [0, 0.39, 0.0] }));
  for (const s of [-1, 1]) g.add(M(pipe([[s * 0.12, 0.95, -0.12], [s * 0.12, 1.02, -0.06], [s * 0.1, 1.0, 0.02]], 0.014, 6, 8), steel(0.2)), M(cyl(0.03, 0.02, 10), steel(0.2), { at: [s * 0.12, 1.06, -0.12] }));
  g.add(F.framed(0.5, 0.65, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#d8e4ea'); gr.addColorStop(1, '#9fb0ba'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }, { gilt: true }).translateY(1.55).translateZ(-0.14));
  g.add(M(rbox(0.6, 0.02, 0.12, 0.006), glass('#e6f2f4', 0.4), { at: [0, 1.17, -0.1] }));
  g.add(M(cyl(0.025, 0.12, 10), paint('#2f6e5e'), { at: [0.2, 1.24, -0.1] }), M(cyl(0.02, 0.09, 10), paint('#c9a24a'), { at: [-0.2, 1.23, -0.1] }));
  return g;
}
function trolley() {
  const g = new THREE.Group(), white = paint('#ece7da', { roughness: 0.3 });
  for (const y of [0.35, 0.85]) g.add(M(rbox(0.7, 0.03, 0.45, 0.01), white, { at: [0, y, 0] }), M(rbox(0.72, 0.04, 0.47, 0.01), steel(0.3), { at: [0, y - 0.02, 0] }));
  for (const x of [-0.33, 0.33]) for (const z of [-0.2, 0.2]) g.add(M(cyl(0.012, 0.85, 8), steel(0.25), { at: [x, 0.45, z] }), M(new THREE.TorusGeometry(0.03, 0.012, 6, 12), matte('#1c1b20', 0.7), { at: [x, 0.03, z], rot: [0, Math.PI / 2, 0] }));
  g.add(M(rbox(0.36, 0.02, 0.24, 0.006), steel(0.2), { at: [-0.1, 0.88, 0] }));
  for (let i = 0; i < 3; i++) g.add(M(pipe([[-0.2 + i * 0.06, 0.9, -0.08], [-0.2 + i * 0.06, 0.9, 0.08]], 0.005, 4, 2), steel(0.2))); // instruments on a tray
  g.add(M(pipe([[0.15, 0.89, -0.1], [0.15, 0.89, 0.06], [0.2, 0.89, 0.1]], 0.006, 4, 6), steel(0.2)), M(new THREE.TorusGeometry(0.03, 0.006, 6, 14), steel(0.2), { at: [0.2, 0.89, 0.13], rot: [Math.PI / 2, 0, 0] })); // tuning fork
  g.add(M(lathe([[0.05, 0], [0.05, 0.12], [0.02, 0.16], [0.015, 0.2], [0, 0.2]], 12), new THREE.MeshPhysicalMaterial({ color: '#6b3b2a', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 }), { at: [0.24, 0.865, -0.12] }));
  g.add(F.paperStack({ w: 0.22, d: 0.3, h: 0.05, seed: 4 }).translateY(0.37));
  return g;
}
function headMirror() {
  const g = new THREE.Group();
  g.add(ink(M(new THREE.TorusGeometry(0.3, 0.012, 6, 32), matte('#2a2430', 0.8), { rot: [Math.PI / 2 - 0.25, 0, 0] }), 0.004));
  const disc = G(M(cyl(0.07, 0.012, 24), steel(0.08), { rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(0.07, 0.008, 6, 24), brass(0.2)));
  disc.position.set(0, 0.07, 0.3);
  disc.rotation.x = -0.35;
  g.add(disc);
  return g;
}

// a wall chart of the ear: the outer ear, the canal, and the three loops of the inner ear
function earChart(c, w, h) {
  c.fillStyle = '#f2ead6'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.font = `800 ${h * 0.07}px Poppins, "Arial Black", sans-serif`; c.fillText('THE EAR', w / 2, h * 0.1);
  c.lineWidth = w * 0.02; c.strokeStyle = '#c98a6a'; c.fillStyle = '#efc2a4';
  c.beginPath(); c.ellipse(w * 0.25, h * 0.5, w * 0.12, h * 0.22, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#d89a7a'; c.fillRect(w * 0.3, h * 0.48, w * 0.25, h * 0.05);
  c.strokeStyle = '#c9a24a'; c.lineWidth = w * 0.025;
  for (const [x, y, rx, ry] of [[0.68, 0.36, 0.1, 0.07], [0.62, 0.42, 0.06, 0.1], [0.74, 0.44, 0.08, 0.06]]) { c.beginPath(); c.ellipse(w * x, h * y, w * rx, h * ry, 0.4, 0, TAU); c.stroke(); }
  c.strokeStyle = '#3f7a68'; c.beginPath(); for (let a = 0; a < 14; a += 0.2) { const r = w * 0.012 * a; c.lineTo(w * 0.66 + Math.cos(a) * r * 0.6, h * 0.62 + Math.sin(a) * r * 0.6); } c.stroke();
  c.fillStyle = 'rgba(42,36,48,0.45)'; for (let i = 0; i < 4; i++) c.fillRect(w * 0.12, h * (0.8 + i * 0.04), w * 0.76, 4);
}
function bayMap(c, w, h) {
  c.fillStyle = '#e9dfc4'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#8fb3c8'; c.beginPath(); c.moveTo(0, h * 0.35); c.bezierCurveTo(w * 0.3, h * 0.3, w * 0.45, h * 0.42, w * 0.55, h * 0.4); c.bezierCurveTo(w * 0.7, h * 0.38, w * 0.75, h * 0.6, w * 0.8, h); c.lineTo(w, h); c.lineTo(w, 0); c.lineTo(0, 0); c.fill();
  c.strokeStyle = '#7a5a38'; c.lineWidth = 3; c.strokeRect(10, 10, w - 20, h - 20);
  c.fillStyle = '#c4302b'; c.beginPath(); c.arc(w * 0.42, h * 0.46, 8, 0, TAU); c.fill();
  c.fillStyle = 'rgba(80,60,40,0.4)'; for (let i = 0; i < 9; i++) { c.fillRect(w * (0.1 + (i % 3) * 0.12), h * (0.6 + Math.floor(i / 3) * 0.1), w * 0.08, h * 0.06); }
}
// a wall shelf on brackets with jars, books and a model
function shelf(seed = 1, w = 1.2) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(rbox(w, 0.04, 0.26, 0.01), F.wood(F.WALNUT, 80 + seed), { at: [0, 0, 0.13] }));
  for (const x of [-w * 0.38, w * 0.38]) g.add(M(rbox(0.03, 0.18, 0.2, 0.008), brass(0.3), { at: [x, -0.1, 0.1] }));
  g.add(F.bookRow(-w * 0.45, -w * 0.05, { seed, depth: 0.2 }).translateY(0.02).translateZ(0.13));
  for (let i = 0; i < 4; i++) {
    const col = ['#6b3b2a', '#2f6e5e', '#c9a24a', '#2a4a7a'][Math.floor(r() * 4)], hh = 0.1 + r() * 0.1;
    g.add(M(lathe([[0.04, 0], [0.045, 0.01], [0.045, hh * 0.75], [0.025, hh * 0.9], [0.02, hh], [0, hh]], 14), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.88 }), { at: [w * 0.05 + i * 0.11, 0.02, 0.13] }));
  }
  return g;
}

export function buildExam() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const timed = [];
  const self = { g };

  // ---- the room shell (nothing in it casts a shadow, so the high sun lights the floor like skylights) ----
  const floor = M(new THREE.PlaneGeometry(2 * R, 2 * R), new THREE.MeshPhysicalMaterial({ map: floorTex(), roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 }), { rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(floor);
  const wt = wallTex();
  for (const [x, z, ry] of [[0, -R, 0], [R, 0, -Math.PI / 2], [0, R, Math.PI], [-R, 0, Math.PI / 2]]) g.add(M(new THREE.PlaneGeometry(2 * R, H), mapped(wt, 0.85), { at: [x, H / 2, z], rot: [0, ry, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(2 * R, 2 * R), matte('#f1e8d4', 0.95), { at: [0, H, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  for (const [x, z, ry] of [[0, -R + 0.05, 0], [R - 0.05, 0, -Math.PI / 2], [0, R - 0.05, Math.PI], [-R + 0.05, 0, Math.PI / 2]]) g.add(M(rbox(2 * R, 0.12, 0.08, 0.02), F.wood(F.WALNUT, 3), { at: [x, H - 0.06, z], rot: [0, ry, 0], cast: false })); // cornice
  for (const x of [-2.6, 0, 2.6]) g.add(M(rbox(0.25, 0.18, 2 * R, 0.02), matte('#e6dcc4', 0.9), { at: [x, H - 0.09, 0], cast: false })); // ceiling beams
  // put a thing on a wall: wall N/E/S/W, u along it, y up, off out from the wall
  const wall = (obj, w, u, y = 0, off = 0) => {
    const P = { N: [u, y, -R + off, 0], E: [R - off, y, u, -Math.PI / 2], S: [-u, y, R - off, Math.PI], W: [-R + off, y, -u, Math.PI / 2] }[w];
    obj.position.set(P[0], P[1], P[2]); obj.rotation.y = P[3]; g.add(obj); return obj;
  };
  // N: the window onto the field, a radiator under it, the eye chart, a clock
  wall(F.sashWindow({ w: 2.1, sill: 0.95, top: 3.0, blind: 2.6, wall: 0.24 }), 'N', -1.6, 0, 0);
  const out = M(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: outsideTex(), fog: false }), { at: [-1.6, 2.0, -R - 2.5], cast: false, receive: false });
  out.material.color.setScalar(0.92);
  g.add(out);
  wall(F.radiator({ w: 1.4 }), 'N', -1.6, 0.12, 0.12);
  wall(F.framed(0.62, 0.95, eyeChart, { frame: F.WALNUT }), 'N', 1.4, 1.75, 0.04);
  wall(F.wallClock(0.26), 'N', 3.3, 2.6, 0.03);
  wall(F.bookcase({ w: 1.5, h: 2.3, seed: 4 }), 'N', 3.8, 0, 0.2);
  wall(F.pendant({ drop: 0.9, r: 0.17 }), 'N', 0, H, 2.2);
  // E: the surgeon's desk, a filing cabinet, a certificate, a coat stand
  wall(F.desk({ w: 1.8, d: 0.9, seed: 7 }), 'E', -0.6, 0, 0.5);
  wall(F.swivelChair({}), 'E', -0.6, 0, 1.25).rotation.y += Math.PI + 0.4;
  wall(F.bankersLamp({}), 'E', -1.25, 0.85, 0.35);
  wall(F.telephone(), 'E', 0.05, 0.85, 0.4);
  wall(F.typewriter({ seed: 9 }), 'E', -0.55, 0.85, 0.5);
  wall(F.paperStack({ seed: 6, h: 0.06 }), 'E', -1.0, 0.85, 0.75);
  wall(F.framed(0.8, 0.6, certificate, { gilt: true }), 'E', -0.6, 1.9, 0.03);
  wall(F.framed(0.7, 0.5, planePhoto, { frame: F.EBONY }), 'E', 0.6, 2.05, 0.03);
  wall(F.filingCabinet({ seed: 2 }), 'E', 1.6, 0, 0.33);
  wall(F.coatStand({ coat: '#6b4226', scarf: '#f2efe6', hat: '#5e3a22' }), 'E', 3.0, 0, 0.6);
  wall(F.filingCabinet({ seed: 5, color: '#4f6a5c', h: 1.1, drawers: 3 }), 'E', -2.3, 0, 0.33);
  wall(F.globe({}), 'E', -2.3, 1.1, 0.33);
  wall(F.pendant({ drop: 0.9, r: 0.17 }), 'E', 0, H, 2.2);
  // S: the door with its plate, a side chair, a waste basket, a photograph, a radiator
  const plate = signTex(['FLIGHT', 'SURGEON'], { w: 512, h: 256, bg: '#efe6d0', fg: '#2a2430', border: null });
  wall(F.officeDoor({ w: 1.0, h: 2.3, open: 0.0, plateTex: plate }), 'S', -2.4, 0, 0);
  wall(M(new THREE.PlaneGeometry(1.0, 2.3), matte('#5a4636', 0.8), { at: [0, 1.15, -0.13], cast: false }), 'S', -2.4, 0, 0.02);
  wall(F.sideChair({}), 'S', -0.9, 0, 0.35);
  wall(F.sideChair({ pad: '#2f4a3b' }), 'S', 0.0, 0, 0.35);
  wall(F.framed(0.9, 0.6, planePhoto, { frame: F.WALNUT, seed: 3 }), 'S', -0.45, 1.85, 0.03);
  wall(F.wasteBasket({}), 'S', 0.7, 0, 0.3);
  wall(F.radiator({ w: 1.2 }), 'S', 2.0, 0.12, 0.12);
  wall(F.framed(0.55, 0.75, certificate, { gilt: true, seed: 5 }), 'S', 2.0, 1.75, 0.03);
  wall(F.pendant({ drop: 0.9, r: 0.17 }), 'S', 0, H, 2.2);
  // W: the couch, the medicine cabinet, the scale, the sink and mirror
  wall(couch(), 'W', 0.2, 0, 0.45);
  wall(medCabinet(), 'W', -2.2, 0, 0.22);
  wall(beamScale(), 'W', 2.1, 0, 0.45);
  wall(sink(), 'W', 3.4, 0, 0.25);
  wall(F.framed(0.7, 0.95, eyeChart, { frame: F.EBONY }), 'W', 0.2, 1.85, 0.03);
  wall(F.pendant({ drop: 0.9, r: 0.17 }), 'W', 0, H, 2.2);
  // more on the walls, up high (the camera sees the far wall all the way round)
  wall(F.framed(0.75, 1.0, earChart, { frame: F.WALNUT, seed: 7 }), 'N', 0.0, 2.1, 0.03);
  wall(shelf(3, 1.1), 'N', -3.9, 1.75, 0);
  wall(F.framed(0.6, 0.45, planePhoto, { frame: F.EBONY, seed: 9 }), 'N', -3.9, 2.45, 0.03);
  wall(shelf(5, 1.0), 'E', 1.6, 2.0, 0);
  wall(F.framed(0.9, 0.7, bayMap, { frame: F.OAK, seed: 4 }), 'E', 3.1, 2.3, 0.03);
  wall(F.framed(0.5, 0.65, earChart, { frame: F.EBONY, seed: 8 }), 'E', -2.3, 2.15, 0.03);
  wall(shelf(7, 1.2), 'S', 1.0, 2.25, 0);
  wall(F.wallClock(0.22), 'S', -1.3, 2.75, 0.03);
  wall(F.framed(0.6, 0.8, certificate, { gilt: true, seed: 6 }), 'W', -3.8, 1.9, 0.03);
  wall(shelf(9, 1.1), 'W', 2.6, 2.0, 0);
  wall(F.framed(0.7, 0.5, bayMap, { frame: F.WALNUT, seed: 2 }), 'W', -2.2, 2.45, 0.03);
  // round the chair: the instrument trolley and a stool
  const tr = trolley();
  at(tr, -3.2, 0, -3.2, 0.8);
  g.add(tr);
  const stool = G(M(cyl(0.2, 0.05, 20), paint('#2f6e5e'), { at: [0, 0.62, 0] }), M(cyl(0.025, 0.6, 8), steel(0.25), { at: [0, 0.31, 0] }), M(lathe([[0.22, 0], [0.2, 0.03], [0.04, 0.06], [0, 0.06]], 20), steel(0.3)));
  at(stool, 3.3, 0, 3.1);
  g.add(stool);
  g.add(at(F.rug(2.4, 1.6, { seed: 3 }), -3.2, 0.004, 3.4, 0.2));

  // ---- the chair ----
  const chair = baranyChair();
  g.add(chair.g);
  timed.push((t) => { chair.spin.rotation.y = th(t); });

  // ---- people ----
  // Ocker sits in the chair's turning group, so he turns with it
  const OCKER = { costume: { kind: 'flight', leather: '#6b4226' }, hair: 'side', hairColor: '#3a2a20', scarf: '#f2efe6' };
  const ockA = makeStickman(OCKER);
  chair.spin.add(ockA.g);
  const ocker = cast.add('ocker', ockA, { at: [0, 0, -0.07], yaw: 0, face: 'calm' });
  ocker.at(-10).sit({ seat: chair.seat, feetY: chair.footY, feet: 0.48 });
  const ARM = (s) => [s * 0.29, chair.seat + 0.24, 0.13];
  const restHands = (t) => { ocker.at(t).reach(ARM(1), { hand: 'L' }); ocker.at(t).reach(ARM(-1), { hand: 'R' }); };
  restHands(-10);
  const SHUT = ['closed', 'none', 'flat'];
  ocker.at(-10).face(SHUT);
  ocker.at(W.thought - 0.1).face(['closed', 'one', 'smirk']);
  ocker.at(CUT.s4 - 0.5).face(SHUT);
  ocker.at(W.couldnt).shrug(1.15, { face: ['closed', 'worried', 'flat'] });
  ocker.at(W.couldnt + 1.1).face(['closed', 'worried', 'flat']);
  ocker.at(W.felt - 0.1).face(['closed', 'worried', 'wavy']);
  // flight 6: the box at his eyes, both hands on it; on "called" the left hand lets go and points the way he turns
  const box = shoebox({});
  box.position.set(0, 1.26, 0.42);
  chair.spin.add(box);
  box.visible = false;
  const BOXT = CUT.s6 - 0.6;
  ocker.at(BOXT).reach([0.115, 1.31, 0.4], { hand: 'L', in: 0.01 });
  ocker.at(BOXT).reach([-0.115, 1.31, 0.4], { hand: 'R', in: 0.01 });
  ocker.at(BOXT).face('stern');
  const POINT_T = W.called - 0.15;
  ocker.at(POINT_T).point([1.6, 1.45, 0.5], { hand: 'L', hold: CUT.s7 - POINT_T - 0.1 });
  ocker.at(POINT_T + 0.1).face('smug').says(1.3);
  restHands(CUT.s7 + 0.5);
  ocker.at(CUT.s7 + 0.5).face(SHUT);
  ocker.at(CUT.s9 - 0.5).face(['closed', 'none', 'smirk']);

  // the surgeon, Capt. Myers: white coat, head mirror, a stopwatch in his left hand
  const SURGEON = { costume: { kind: 'labcoat', shirt: '#8fb3d9', tie: '#3d4a66' }, hair: 'side', hairColor: '#4a4038', glasses: true, moustache: true };
  const handleAt = (t) => rotY(new THREE.Vector3(0, 0, -1.0), [0, 0, 0], th(t)); // where to stand behind the push handle
  const OUT1 = 4.5, OUT_A = (t) => th(t) + Math.PI + 0.45; // where he waits: out past the camera's circle
  const outAt = (t, a = OUT_A(t)) => [Math.sin(a) * OUT1, 0, Math.cos(a) * OUT1];
  const p0 = outAt(0, 2.45);
  const surgeon = cast.add('surgeon', makeStickman(SURGEON), { at: p0, yaw: Math.atan2(-p0[0], -p0[2]), face: 'calm' });
  const sw = stopwatch(), mirror = headMirror();
  g.add(sw, mirror);
  cast.attach(sw, -10, surgeon.actor.sockets.handL, { pos: [0, 0.02, 0.03], rot: [0.3, 0, 0] });
  cast.attach(mirror, -10, surgeon.actor.sockets.head, { pos: [0, 0.14, 0], rot: [0, 0, 0] });
  surgeon.at(-10).carry({ hand: 'L', carry: [0.3, 0.15, 0.62] });
  surgeon.at(-10).lookAt([0, 1.35, 0]);
  // flight 4: behind the chair, a push on the handle, then out to watch
  const pushVisit = (T0, PUSH, waitA) => {
    const hp = handleAt(T0 - 0.3);
    surgeon.at(T0 - 0.4).stand({ at: [hp.x, 0, hp.z], facing: [0, 0, 0] });
    surgeon.at(T0 - 0.4).lookAt([0, 1.3, 0]).face('calm');
    surgeon.at(PUSH - 0.35).reach(chair.grip, { hand: 'R', hold: 0.75 });
    const away = [Math.sin(waitA) * OUT1, 0, Math.cos(waitA) * OUT1];
    surgeon.at(PUSH + 0.5).walkTo(away, { speed: 1.9 }).then.turnTo([0, 0, 0], { dur: 0.4 });
    surgeon.at(PUSH + 0.5).lookAt([0, 1.3, 0], { dur: 6 });
    return away;
  };
  const hp1 = handleAt(CUT.s4);
  pushVisit(CUT.s4, PUSH1, Math.atan2(hp1.x, hp1.z) + 0.55);
  surgeon.at(W.felt).face('think');
  const hp2 = handleAt(CUT.s6);
  pushVisit(CUT.s6, PUSH2, Math.atan2(hp2.x, hp2.z) + 0.55);
  surgeon.at(W.called + 0.5).nod(2).face('happy');
  const p9 = outAt(0, 2.45);
  surgeon.at(CUT.s9 - 0.6).stand({ at: p9, facing: [0, 0, 0] });
  surgeon.at(CUT.s9 - 0.6).lookAt([0, 1.35, 0]).face('calm');

  // ---- the box: on his face only in flight 6; see-through on "nothing to see but the needle" ----
  const XR0 = W.nothing - 0.2, XR1 = W.eyesOn + 0.25;
  timed.push((t) => {
    box.visible = t > BOXT && t < CUT.s7 + 0.3;
    if (!box.visible) return;
    const k = smooth((t - XR0) / 0.45) * (1 - smooth((t - XR1) / 0.5));
    box.userData.setXray(k);
    box.userData.setLit(1);
    box.userData.dial.userData.setTurn(-SPIN.omega(t) / 2.2); // the needle swings to his left as the chair turns that way
  });

  // ---- glints on the brass of the chair ----
  const stars = glint([
    { at: (t) => rotY(new THREE.Vector3(0, 0.5, 0.135), [0, 0, 0], th(t)).toArray(), size: 0.22, t0: 1.3, every: 2.5 },
    { at: [0, 0.035, 0.44], size: 0.25, t0: CUT.s4 + 0.6, every: 3.1 },
  ]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  // ---- the flights: path points are round the chair's axis; adjust() turns them by the camera angle ----
  const turnCam = (psi) => (t, pos, look) => {
    const C = self.origin || [0, 0, 0], a = psi(t);
    rotY(pos, C, a);
    rotY(look, C, a);
  };
  // flight 1: the chair spins past a near-still camera; from "thought" locked to the chair, so he seems to stop
  const L1 = W.thought - 0.1;
  const psi1 = orbitAngle({ psi0: th(L1) - 0.2 + 0.05 * L1, t0: 0, wf: -0.05, th, lock: L1, dur: 0.8 });
  // flight 4: a slow orbit while the surgeon pushes; from "Ocker couldn't tell" locked on
  const L4 = W.chair + 0.05;
  const psi4 = orbitAngle({ psi0: th(CUT.s4) + 0.75, t0: CUT.s4, wf: 0.32, th, lock: L4, dur: 0.9 });
  // flight 6: locked on from the start of the turn
  const L6 = PUSH2 + 0.9;
  const psi6 = orbitAngle({ psi0: th(CUT.s6) + 0.7, t0: CUT.s6, wf: 0.25, th, lock: L6, dur: 0.9 });
  // flight 9: watching it spin, then locked on for "his ears said otherwise"
  const L9 = CUT.s9 + 0.75;
  const psi9 = orbitAngle({ psi0: th(L9) - 0.5 - 0.2 * (L9 - CUT.s9), t0: CUT.s9, wf: 0.2, th, lock: L9, dur: 0.8, rel: -0.15 });

  const FOC = [0, 1.15, 0];
  const shots = [
    { name: 'exam: he spins with his eyes shut and thinks it stopped', from: CUT.s1, to: CUT.s2, in: 'cut', mood: EXAM, shadow: 7,
      T: [0, 1.2, L1, W.stopped, CUT.s2], adjust: turnCam(psi1),
      pos: [[0.2, 1.75, 3.95], [0.2, 1.65, 3.8], [0.15, 1.55, 3.6], [0.1, 1.5, 3.35], [0.05, 1.47, 3.2]],
      look: [[0, 1.0, 0], [0, 1.02, 0], [0, 1.08, 0.05], [0, 1.12, 0.05], [0, 1.13, 0.05]],
      fov: [40, 39, 37, 36, 35.5], focusOn: FOC, K: 70, band: 0.05 },
    { name: 'exam: the surgeon spins him; he cannot tell', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: EXAM, shadow: 7,
      T: [CUT.s4, PUSH1, L4, W.couldnt + 0.4, W.felt, CUT.s5], adjust: turnCam(psi4),
      pos: [[0.4, 1.7, 3.9], [0.35, 1.65, 3.8], [0.3, 1.55, 3.55], [0.25, 1.5, 3.4], [0.2, 1.47, 3.1], [0.15, 1.45, 2.85]],
      look: [[0.3, 1.15, -0.35], [0.3, 1.12, -0.3], [0, 1.08, 0], [0, 1.12, 0.05], [0, 1.15, 0.05], [0, 1.17, 0.05]],
      fov: [43, 42, 37, 36, 35, 34], focusOn: FOC, K: 70, band: 0.05 },
    { name: 'exam: spun again; nothing to see but the needle; he calls the turn', from: CUT.s6, to: CUT.s7, in: 'flash', mood: EXAM, shadow: 7,
      T: [CUT.s6, PUSH2 + 0.3, L6 + 0.2, W.nothing, W.needle3, W.eyesOn + 0.3, W.called + 0.1, W.turned, CUT.s7], adjust: turnCam(psi6),
      pos: [[0.4, 1.7, 3.9], [0.4, 1.62, 3.65], [1.6, 1.9, 1.5], [0.95, 2.08, 0.4], [0.88, 2.04, 0.36], [1.5, 1.7, 1.2], [0.9, 1.5, 2.6], [0.7, 1.5, 3.0], [0.6, 1.5, 3.1]],
      look: [[0, 1.05, 0], [0, 1.1, 0.1], [0, 1.22, 0.35], [0, 1.27, 0.47], [0, 1.27, 0.47], [0, 1.26, 0.35], [0.2, 1.2, 0.2], [0.15, 1.15, 0.1], [0.1, 1.15, 0.05]],
      fov: [40, 38, 36, 32, 31, 35, 36, 36, 36], focus: [3.9, 3.6, 2.2, 1.25, 1.2, 1.7, 2.75, 3.05, 3.15], K: [70, 70, 70, 45, 45, 60, 70, 70, 70], band: 0.05 },
    { name: 'exam: the chair was spinning; his ears said otherwise', from: CUT.s9, to: CUT.end, in: 'flash', mood: EXAM, shadow: 7,
      T: [CUT.s9, L9, CUT.end], adjust: turnCam(psi9),
      pos: [[0.4, 1.85, 3.95], [0.2, 1.6, 3.6], [0.1, 1.5, 3.3]],
      look: [[0, 1.0, 0], [0, 1.08, 0.05], [0, 1.13, 0.05]],
      fov: [40, 37, 35], focusOn: FOC, K: 70, band: 0.05 },
  ];
  const labels = [
    ["CAN'T TELL", { at: [0, 2.05, 0], from: W.couldnt + 0.05, to: W.felt - 0.1, icon: 'x', rim: '#ff6b5a', size: 0.05 }],
    ['TURNING LEFT', { at: (t) => rotY(new THREE.Vector3(0, 1.6, 0.42), [0, 0, 0], th(t)).toArray(), from: W.needle3 - 0.2, to: W.eyesOn + 0.35, size: 0.045 }],
    ['LEFT', { at: [0, 2.0, 0], from: W.direction, to: CUT.s7 - 0.05, icon: 'tick', size: 0.055 }],
  ];

  Object.assign(self, {
    cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
    events: () => cast.events(),
  });
  return self;
}
