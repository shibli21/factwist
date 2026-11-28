// 016 place: the DMV office in Los Angeles, spring 1979. A long counter across the hall, the clerk behind it, sun
// through the front windows, his orange Datsun in the lot outside. Two visits:
//   s2   3.7    Barbour walks in and up to the counter; he fills in the form (SAILING, BOATING, NO PLATE); the clerk
//               hands him his new plates and he turns to show them off
//   s4   23.8   later: the clerk reads his letter, looks up and shrugs: just change your plates
// Local space: the counter runs along x at z = 0 (customers at +z), the back wall at z = -4, the front wall with the
// doors at z = 6.5. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, signTex, rng, concreteTex, tufts } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { makeDatsun, plateProp, plateSlab, palmTree, pen, FONT, HAND, once } from '../props.js';
import { BARBOUR, CLERK, WALKERS } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const fd = (P, L) => P.map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1], p[2] - L[i][2]));
const between = (t, a, b) => t >= a && t < b;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;

export const DMV_MOOD = {
  ...MOOD.ROOM, sunDir: dir(18, 30), sun: '#ffe2b0', sunI: 3.6,
  top: '#c9cdb8', hor: '#efe3c8', gnd: '#6a6250', glow: 0.8, disc: 0, envI: 0.8,
  haze: '#d9cdb0', hazeD: 0.012, charTint: '#fff6e2', charShadow: [0.8, 0.78, 0.8], bloom: 0.5, exposure: 0.66, sat: 1.14,
};

const X0 = -6, X1 = 6, ZB = -4, ZF = 6.5, H = 3.4, WT = 0.24;
const TOPY = 1.06; // counter top
const FORM = { x: 0.12, z: 0.17 }; // the application form on the counter, top toward -z (readable from the customer side)
const BAR = { x: 0.5, z: 0.8 }; // where Barbour stands at the counter
const CLK = { x: -0.15, z: -0.78 }; // the clerk
// times
const ARRIVE = W.datsun + 0.14; // he reaches the counter (his walking speed is set to make it)
const LINES = [[W.sailing - 0.12, W.sailing + 0.42], [W.boating - 0.05, W.boating + 0.45], [W.wrote1 - 0.1, W.noPlate1 + 0.42]];
const HAND_T = [W.exactly - 0.55, W.exactly + 0.05, W.exactly + 0.35]; // clerk lifts the plate, holds it out, Barbour takes it
const SHOW = W.plates1 - 0.45; // he turns to us with it

const formTex = () => once('form', () => canvasTex(512, 680, (c, w, h) => {
  c.fillStyle = '#f3efe1'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#2f6f73'; c.fillRect(0, 0, w, 92);
  c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = FONT(30); c.fillText('STATE OF CALIFORNIA', w / 2, 30);
  c.font = FONT(26); c.fillText('DEPARTMENT OF MOTOR VEHICLES', w / 2, 66);
  c.fillStyle = '#2a2430'; c.font = FONT(34); c.fillText('PERSONALIZED PLATE', w / 2, 140);
  c.font = FONT(22); c.fillText('LIST YOUR CHOICES IN ORDER', w / 2, 180);
  c.textAlign = 'left';
  ['1ST CHOICE', '2ND CHOICE', '3RD CHOICE'].forEach((l, i) => {
    const y = 270 + i * 120;
    c.fillStyle = '#2a2430'; c.font = FONT(24); c.fillText(l, 34, y - 36);
    c.strokeStyle = '#2f6f73'; c.lineWidth = 3; c.strokeRect(34, y - 16, w - 68, 70);
  });
  c.fillStyle = '#8a8478';
  for (let i = 0; i < 4; i++) c.fillRect(34, 610 + i * 14, 300 + (i % 2) * 120, 5);
}));
const inkTex = (text) => once('ink' + text, () => canvasTex(512, 96, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  c.fillStyle = '#1d2f8a'; c.font = HAND(60); c.textBaseline = 'middle'; c.fillText(text, 24, h / 2 + 4);
}));
const linoTex = () => canvasTex(256, 256, (c, w, h) => {
  const r = rng(4);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
    c.fillStyle = (i + k) % 2 ? '#d9cdb2' : '#c4b28e'; c.fillRect(i * 64, k * 64, 64, 64);
    for (let n = 0; n < 30; n++) { c.fillStyle = `rgba(90,70,50,${r() * 0.08})`; c.fillRect(i * 64 + r() * 64, k * 64 + r() * 64, 2 + r() * 6, 1 + r() * 3); }
  }
  c.strokeStyle = 'rgba(80,60,40,0.25)'; c.lineWidth = 1; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); }
}, { repeat: [12, 11] });
const posterTex = (lines, bg, fg) => signTex(lines, { w: 256, h: 360, bg, fg, border: fg, font: 'Poppins, Arial Black, sans-serif' });
const letterTex = () => once('envDMV', () => canvasTex(512, 256, (c, w, h) => {
  c.fillStyle = '#f6f1e4'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#2a2430'; c.font = HAND(30); c.textBaseline = 'middle';
  c.fillText('R. Barbour, Los Angeles', 24, 40);
  c.font = HAND(44); c.fillText('To: the DMV', 150, 150);
  c.font = HAND(30); c.fillText('re: NO PLATE', 170, 205);
  c.strokeStyle = '#2f6fb0'; c.lineWidth = 4; c.strokeRect(w - 84, 18, 62, 74); c.fillStyle = '#2f6fb0'; c.fillRect(w - 76, 26, 46, 58);
}));

const DMV_POS = [[1.5, 1.75, -3.3], [1.25, 1.75, -3.0], [0.95, 1.85, -2.3], [0.5, 1.95, -1.65], [0.45, 2.0, -1.55], [0.6, 1.9, -2.0], [0.65, 1.92, -2.6], [0.62, 1.92, -2.7]];
const DMV_LOOK = [[1.4, 1.2, 5.0], [1.1, 1.2, 3.4], [0.6, 1.25, 1.4], [0.2, 1.08, 0.3], [0.15, 1.07, 0.25], [0.35, 1.3, 0.55], [0.4, 1.35, 0.7], [0.4, 1.35, 0.7]];
export function buildDMV() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];
  const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

  // ---- the room ----
  const wall = matte('#9fb08c', 0.92), low = paint('#7a8f6a', { roughness: 0.5, clearcoat: 0.3 }), ceil = matte('#ece6d6', 0.95);
  const floor = M(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), new THREE.MeshPhysicalMaterial({ map: linoTex(), roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (ZF + ZB) / 2], cast: false });
  g.add(floor);
  g.add(box(X0 - WT, X1 + WT, 0, H, ZB - WT, ZB, wall), box(X0 - WT, X0, 0, H, ZB, ZF, wall), box(X1, X1 + WT, 0, H, ZB, ZF, wall));
  g.add(box(X0 - WT, X1 + WT, H, H + 0.2, ZB - WT, ZF + WT, ceil));
  // the front wall with two windows and a pair of glass doors
  const OPEN = [[-5.6, -0.2, 0.9, 2.8], [1.0, 3.0, 0, 2.55], [3.4, 5.6, 0.9, 2.8]];
  let x = X0;
  for (const [a, b, y0, y1] of OPEN) { g.add(box(x, a, 0, H, ZF, ZF + WT, wall)); if (y0 > 0) g.add(box(a, b, 0, y0, ZF, ZF + WT, wall)); g.add(box(a, b, y1, H, ZF, ZF + WT, wall)); x = b; }
  g.add(box(x, X1, 0, H, ZF, ZF + WT, wall));
  const alu = steel(0.3);
  for (const [a, b, y0, y1] of OPEN) {
    g.add(M(new THREE.PlaneGeometry(b - a, y1 - y0), glass('#cfe6f0', 0.16), { at: [(a + b) / 2, (y0 + y1) / 2, ZF + 0.12], cast: false }));
    for (const xx of [a, b, (a + b) / 2]) g.add(M(rbox(0.07, y1 - y0, 0.1, 0.01), alu, { at: [xx, (y0 + y1) / 2, ZF + 0.12] }));
    for (const yy of [y0, y1]) g.add(M(rbox(b - a, 0.07, 0.1, 0.01), alu, { at: [(a + b) / 2, yy, ZF + 0.12] }));
  }
  for (const xx of [1.6, 2.4]) g.add(M(rbox(0.5, 0.05, 0.05, 0.02), steel(0.2), { at: [xx, 1.05, ZF + 0.05] })); // push bars
  // wainscot band all round
  g.add(box(X0, X1, 0, 1.0, ZB, ZB + 0.03, low), box(X0, X0 + 0.03, 0, 1.0, ZB, ZF, low), box(X1 - 0.03, X1, 0, 1.0, ZB, ZF, low));
  // fluorescent panels in the ceiling
  for (const xx of [-3.5, 0, 3.5]) for (const zz of [-2, 1.5, 4.5]) g.add(M(rbox(1.2, 0.04, 0.5, 0.01), glow('#fff6e0', 1.4), { at: [xx, H - 0.02, zz], cast: false }));

  // ---- outside: the lot, his Datsun, palms ----
  const lot = M(new THREE.PlaneGeometry(80, 40), mapped(concreteTex(9, 3), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.01, ZF + 20], cast: false });
  lot.material.map.repeat.set(20, 10);
  g.add(lot);
  for (let i = 0; i < 8; i++) g.add(M(new THREE.PlaneGeometry(0.14, 5), matte('#f4efe2', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-9 + i * 3, 0.004, ZF + 6.5], cast: false }));
  const car = makeDatsun();
  at(car, -2.7, 0, ZF + 4.6, 0.15);
  g.add(car);
  g.add(at(makeDatsun({ color: '#f4efe2', detail: false, plates: false }), 5.8, 0, ZF + 5.2, -0.1));
  for (const [px, pz, h, s] of [[-7, ZF + 9, 10, 11], [3.5, ZF + 12, 12, 12], [9, ZF + 7, 9, 13], [-12, ZF + 14, 11, 14]]) g.add(at(palmTree(h, s), px, 0, pz));
  g.add(M(rbox(30, 5, 6, 0.1), matte('#e6d2b4', 0.9), { at: [0, 2.5, ZF + 22] }), M(rbox(30, 0.3, 6.4, 0.05), paint('#b8563a'), { at: [0, 5.1, ZF + 22] }));
  g.add(tufts([-14, ZF + 15, 14, ZF + 18.5], 900, 3));

  // ---- the counter ----
  const wood = F.wood(F.OAK, 31), top = paint('#e9dcc0', { roughness: 0.3 });
  g.add(M(rbox(9.2, 1.0, 0.62, 0.02), wood, { at: [-0.4, 0.5, 0] }), M(rbox(9.4, 0.06, 0.82, 0.02), top, { at: [-0.4, TOPY - 0.03, 0] }));
  g.add(M(rbox(9.4, 0.04, 0.04, 0.01), brass(0.2), { at: [-0.4, TOPY - 0.01, 0.42] }));
  for (let i = 0; i < 9; i++) g.add(M(rbox(0.86, 0.7, 0.02, 0.02), F.wood('#8a5a34', 40 + i), { at: [-4.5 + i * 1.02, 0.5, 0.32], cast: false }));
  // window numbers on posts, and a little brass bell
  for (const [nx, n] of [[-3.4, '2'], [0.15, '3'], [3.0, '4']]) {
    g.add(M(cyl(0.02, 0.5, 8), brass(0.2), { at: [nx - 0.55, TOPY + 0.25, -0.2] }));
    const s = M(rbox(0.36, 0.3, 0.03, 0.02), paint('#2f6f73'), { at: [nx - 0.55, TOPY + 0.62, -0.2] });
    s.add(M(new THREE.PlaneGeometry(0.32, 0.26), mapped(signTex([n], { w: 128, h: 128, bg: '#2f6f73', fg: '#f4efe2', border: null }), 0.5), { at: [0, 0, 0.017], cast: false }));
    s.add(M(new THREE.PlaneGeometry(0.32, 0.26), mapped(signTex([n], { w: 128, h: 128, bg: '#2f6f73', fg: '#f4efe2', border: null }), 0.5), { at: [0, 0, -0.017], rot: [0, Math.PI, 0], cast: false }));
    g.add(s);
  }
  g.add(at(G(M(lathe([[0, 0], [0.06, 0], [0.06, 0.01], [0.045, 0.05], [0.01, 0.07], [0, 0.07]], 16), brass(0.15)), M(new THREE.SphereGeometry(0.012, 8, 6), brass(0.15), { at: [0, 0.075, 0] })), 1.2, TOPY, 0.25));
  // on the counter: form pads, a pen holder, an IN tray, a rubber stamp and pad
  g.add(at(F.paperStack({ w: 0.24, d: 0.32, h: 0.04, seed: 3 }), -1.2, TOPY, 0.15, 0.1), at(F.tray('IN', 2), -0.85, TOPY, -0.25, 0.1));
  g.add(at(F.rubberStamp({ w: 0.2, d: 0.1 }), -0.55, TOPY, -0.2, 0.3), at(F.inkPad(0.22, 0.12), -0.3, TOPY, -0.25, 0));
  g.add(at(F.telephone(), -2.2, TOPY, -0.2, 0.4), at(F.cup('#c44140'), 2.1, TOPY, -0.2));
  // the hanging sign over window 3
  const hang = new THREE.Group();
  hang.position.set(0.0, 2.8, -0.1);
  g.add(hang);
  const hs = signTex(['PLATES'], { w: 512, h: 160, bg: '#f4efe2', fg: '#2f6f73', border: '#2f6f73', font: 'Poppins, Arial Black, sans-serif' });
  hang.add(M(rbox(1.6, 0.5, 0.05, 0.03), paint('#f4efe2')));
  for (const s of [1, -1]) hang.add(M(new THREE.PlaneGeometry(1.52, 0.44), mapped(hs, 0.5), { at: [0, 0, s * 0.027], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  for (const s of [-1, 1]) hang.add(M(cyl(0.008, 0.6, 6), steel(), { at: [s * 0.65, 0.55, 0] }));

  // ---- behind the counter ----
  const signBig = signTex(['DEPARTMENT OF', 'MOTOR VEHICLES'], { w: 1024, h: 300, bg: '#2f6f73', fg: '#f4efe2', border: '#f6c35a', font: 'Poppins, Arial Black, sans-serif' });
  g.add(M(rbox(4.6, 1.3, 0.06, 0.03), paint('#2f6f73'), { at: [-0.3, 2.6, ZB + 0.04] }), M(new THREE.PlaneGeometry(4.5, 1.25), mapped(signBig, 0.5), { at: [-0.3, 2.6, ZB + 0.075], cast: false }));
  // sample plates on a board, a rack of blank plates
  const board = M(rbox(2.2, 1.0, 0.04, 0.02), F.wood(F.WALNUT, 9), { at: [3.6, 1.75, ZB + 0.03] });
  g.add(board);
  ['SAMPLE', 'ABC 123', 'SURF UP', 'MY VW', '1979', 'GO BEARS'].forEach((p, i) => { const s = plateSlab(p, { w: 0.6, h: 0.3, sticker: false }); s.position.set(3.0 + (i % 3) * 0.6 + (i % 3) * 0.02, 1.95 - Math.floor(i / 3) * 0.38, ZB + 0.06); s.scale.setScalar(0.92); g.add(s); });
  const rack = new THREE.Group();
  at(rack, 3.9, 0, ZB + 0.45);
  g.add(rack);
  for (const y of [0.3, 0.75, 1.2]) rack.add(M(rbox(1.6, 0.04, 0.5, 0.01), steel(0.35), { at: [0, y, 0] }));
  for (const xx of [-0.78, 0.78]) rack.add(M(rbox(0.04, 1.3, 0.5, 0.01), steel(0.35), { at: [xx, 0.65, 0] }));
  for (const y of [0.32, 0.77]) for (let i = 0; i < 4; i++) rack.add(M(rbox(0.32, 0.12 + (i % 2) * 0.05, 0.3, 0.01), paint('#1b2a66', { roughness: 0.4 }), { at: [-0.55 + i * 0.37, y + 0.08, 0] }));
  // the clerk's desk, typewriter, chair; filing cabinets; a clock; a calendar; a water cooler; a plant
  const desk = F.desk({ w: 1.6, d: 0.8, h: 0.78 });
  at(desk, -2.2, 0, -2.6, 0);
  g.add(desk);
  g.add(at(F.typewriter(), -2.4, 0.78, -2.6, 0.2), at(F.bankersLamp(), -1.7, 0.78, -2.85, -0.3), at(F.paperStack({ w: 0.28, d: 0.36, h: 0.1, seed: 8 }), -1.75, 0.78, -2.4, 0.2));
  g.add(at(F.swivelChair({ seat: 0.5 }), -2.2, 0, -1.9, Math.PI));
  for (let i = 0; i < 4; i++) g.add(at(F.filingCabinet({ seed: i + 2, color: ['#6a7a6c', '#7a6a5c', '#6a7a6c', '#5c6a7a'][i] }), -5.5 + i * 0.6, 0, ZB + 0.35));
  const clock = F.wallClock(0.28);
  clock.position.set(-3.6, 2.75, ZB + 0.01);
  g.add(clock);
  g.add(M(new THREE.PlaneGeometry(0.5, 0.7), mapped(signTex([{ t: 'APRIL', size: 0.55 }, { t: '1979', size: 0.9 }], { w: 256, h: 360, bg: '#f4efe2', fg: '#a3322e', border: '#a3322e' }), 0.8), { at: [2.0, 1.9, ZB + 0.01], cast: false }));
  const cooler = G(M(rbox(0.4, 1.0, 0.4, 0.03), paint('#e9e4d8', { roughness: 0.4 }), { at: [0, 0.5, 0] }), M(cyl(0.16, 0.42, 18), glass('#9fd0ea', 0.55), { at: [0, 1.22, 0], cast: false }), M(rbox(0.08, 0.05, 0.06, 0.01), paint('#2f6fb0'), { at: [0.1, 0.86, 0.21] }), M(rbox(0.08, 0.05, 0.06, 0.01), paint('#c44140'), { at: [-0.1, 0.86, 0.21] }));
  g.add(at(cooler, X0 + 0.4, 0, 2.6));
  const plant = (x, z, s) => { const pl = at(G(M(lathe([[0, 0], [0.2, 0], [0.25, 0.45], [0, 0.45]], 18), paint('#c9602c', { roughness: 0.5 })), ...[0, 1, 2, 3, 4, 5, 6].map((i) => M(new THREE.IcosahedronGeometry(0.22, 1), new THREE.MeshStandardMaterial({ color: i % 2 ? '#4f7a3c' : '#5f8a44', roughness: 1, flatShading: true }), { at: [Math.cos(i) * 0.2, 0.6 + (i % 3) * 0.2, Math.sin(i) * 0.2] }))), x, 0, z, 0); pl.scale.setScalar(s); g.add(pl); };
  plant(X1 - 0.5, ZF - 0.5, 1.2); plant(X0 + 0.5, ZF - 0.5, 1.1); plant(5.4, ZB + 0.5, 1.0);
  // ---- customer side: waiting chairs, queue posts, a number machine, posters, a brochure rack ----
  for (let i = 0; i < 5; i++) {
    const ch = new THREE.Group();
    at(ch, X0 + 0.45, 0, 0.9 + i * 0.62, Math.PI / 2);
    ch.add(M(rbox(0.5, 0.06, 0.5, 0.06), paint(['#e2622c', '#f0b83a', '#2f6fb0', '#e2622c', '#2f8a4c'][i], { roughness: 0.3 }), { at: [0, 0.46, 0] }), M(rbox(0.5, 0.5, 0.06, 0.06), paint(['#e2622c', '#f0b83a', '#2f6fb0', '#e2622c', '#2f8a4c'][i], { roughness: 0.3 }), { at: [0, 0.75, -0.24], rot: [-0.12, 0, 0] }));
    for (const s of [-1, 1]) ch.add(M(pipe([[s * 0.22, 0, 0.2], [s * 0.22, 0.43, 0.15], [s * 0.22, 0.43, -0.2], [s * 0.22, 0, -0.22]], 0.014, 6, 16), steel(0.25)));
    g.add(ch);
  }
  for (let i = 0; i < 4; i++) {
    g.add(at(G(M(lathe([[0, 0], [0.16, 0], [0.16, 0.03], [0.03, 0.06], [0.025, 0.9], [0.05, 0.95], [0, 1.0]], 16), brass(0.2))), -3.2 + i * 1.2, 0, 1.6));
    if (i < 3) g.add(M(pipe([[-3.2 + i * 1.2, 0.9, 1.6], [-2.6 + i * 1.2, 0.72, 1.6], [-2.0 + i * 1.2, 0.9, 1.6]], 0.02, 6, 12), matte('#a3262a', 0.5)));
  }
  const ticket = G(M(cyl(0.03, 1.1, 10), steel(0.3), { at: [0, 0.55, 0] }), M(rbox(0.26, 0.3, 0.2, 0.05), paint('#c44140'), { at: [0, 1.25, 0] }), M(new THREE.PlaneGeometry(0.22, 0.12), mapped(signTex(['TAKE A', 'NUMBER'], { w: 256, h: 140, bg: '#f4efe2', fg: '#c44140', border: null }), 0.5), { at: [0, 1.28, 0.101], cast: false }));
  g.add(at(ticket, 3.6, 0, 3.0, -0.5));
  const serving = G(M(rbox(0.9, 0.36, 0.08, 0.03), paint('#1c1a20')), M(new THREE.PlaneGeometry(0.8, 0.28), new THREE.MeshBasicMaterial({ map: signTex(['NOW SERVING 42'], { w: 512, h: 160, bg: '#1c1a20', fg: '#ff5a3a', border: null }), color: new THREE.Color(1.6, 1.6, 1.6) }), { at: [0, 0, 0.041], cast: false }));
  at(serving, 1.9, 2.95, ZB + 0.08);
  g.add(serving);
  const posters = [[['DRIVE', '55'], '#f0b83a', '#2a2430', X0 + 0.02, 1.9, -1.8, Math.PI / 2], [['BUCKLE', 'UP'], '#2f6fb0', '#f4efe2', X0 + 0.02, 1.9, -0.6, Math.PI / 2], [['RENEW', 'BY MAIL'], '#2f8a4c', '#f4efe2', X1 - 0.02, 1.9, 2.4, -Math.PI / 2], [['SMOG', 'CHECK'], '#c44140', '#f4efe2', X1 - 0.02, 1.9, 3.8, -Math.PI / 2]];
  for (const [l, bg, fg, px, py, pz, ry] of posters) g.add(at(M(new THREE.PlaneGeometry(0.7, 0.98), mapped(posterTex(l, bg, fg), 0.7), { cast: false }), px, py, pz, ry));
  // a calendar and a LOS ANGELES sign on the inside of the front wall, by the doors
  const la = signTex(['LOS ANGELES', 'FIELD OFFICE'], { w: 512, h: 200, bg: '#f4efe2', fg: '#2f6f73', border: '#2f6f73', font: 'Poppins, Arial Black, sans-serif' });
  g.add(M(new THREE.PlaneGeometry(1.7, 0.66), mapped(la, 0.6), { at: [2.0, 2.95, ZF - 0.01], rot: [0, Math.PI, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(0.5, 0.7), mapped(signTex([{ t: 'APRIL', size: 0.55 }, { t: '1979', size: 0.9 }], { w: 256, h: 360, bg: '#f4efe2', fg: '#a3322e', border: '#a3322e' }), 0.8), { at: [4.5, 0.55, ZF - 0.01], rot: [0, Math.PI, 0], cast: false }));
  const brochures = G(M(rbox(0.6, 1.2, 0.25, 0.02), F.wood(F.OAK, 12), { at: [0, 0.6, 0] }));
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) brochures.add(M(rbox(0.22, 0.28, 0.02, 0.005), paint(['#f0b83a', '#2f6fb0', '#c44140', '#2f8a4c', '#f4efe2', '#e2622c'][i * 2 + k]), { at: [-0.14 + k * 0.28, 0.5 + i * 0.32, 0.13], rot: [-0.15, 0, 0] }));
  g.add(at(brochures, X1 - 0.2, 0, 0.9, -Math.PI / 2));
  g.add(at(F.wasteBasket({ seed: 3 }), 0.9, 0, 3.4));

  // ---- the form, the ink lines, the pen, the plate ----
  const form = F.sheet(formTex(), 0.36, 0.48);
  form.position.set(FORM.x, TOPY + 0.004, FORM.z);
  form.rotation.y = Math.PI - 0.08; // faces the clerk's side, where the camera reads it
  g.add(form);
  const words = ['SAILING', 'BOATING', 'NO PLATE'].map((wd, i) => {
    const tex = inkTex(wd);
    tex.repeat.set(0, 1);
    const m = M(new THREE.PlaneGeometry(0.3, 0.056), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }), { cast: false });
    m.rotation.x = -Math.PI / 2;
    const g2 = new THREE.Group();
    g2.add(m);
    form.add(g2);
    // form-local (after the sheet's own rotateX): x across, z down the page; boxes at 270 + i*120 px of 680
    const zz = -0.24 + ((270 + i * 120 + 19) / 680) * 0.48;
    g2.position.set(-0.13, 0.002, zz);
    return { m, g2, tex };
  });
  const penP = pen();
  g.add(penP);
  const penRest = { pos: [FORM.x + 0.25, TOPY + 0.012, FORM.z + 0.05], rot: [Math.PI / 2, 0, 0.7] };
  const plate = plateProp('NO PLATE');
  g.add(plate);
  const PLATE_REST = [CLK.x - 0.45, TOPY + 0.012, -0.22];
  const letter = F.sheet(letterTex(), 0.36, 0.18);
  letter.position.set(0.5, TOPY + 0.004, 0.18);
  letter.rotation.y = 0.15;
  g.add(letter);
  const reply = F.sheet(F.typedTex({ seed: 7, head: 'DMV', lines: 12 }), 0.3, 0.4);
  g.add(reply);

  // ---- people ----
  const b = add('barbour', BARBOUR, { at: [1.5, 0, ZF - 0.7], yaw: Math.PI, face: 'happy' });
  b.at(CUT.s2 + 0.15).walkTo([BAR.x, 0, BAR.z], { yaw: Math.PI + 0.15, speed: Math.hypot(1.5 - BAR.x, ZF - 0.7 - BAR.z) / (ARRIVE - CUT.s2 - 0.27) });
  b.at(ARRIVE - 0.2).lookAt([CLK.x, 1.5, CLK.z], { dur: 0.9 }).says(0.6);
  b.at(ARRIVE + 0.35).pickUp(penP, { hand: 'R', grip: { pos: [0, 0, 0.02], rot: [-0.4, 0, 0] } });
  const lineAt = (i) => { const z = FORM.z + 0.24 - ((270 + i * 120 + 19) / 680) * 0.48; return [FORM.x, TOPY + 0.02, z]; };
  LINES.forEach(([a, e], i) => b.at(a - 0.15).write(lineAt(i), { hand: 'R', dur: e - a + 0.15 }));
  b.at(W.third - 0.1).face('think');
  b.at(W.so - 0.1).face('smug');
  b.at(LINES[2][1] + 0.2).putDown(penP, penRest.pos, { hand: 'R', rot: penRest.rot });
  b.at(LINES[2][1] + 0.4).lookAt([CLK.x, 1.4, CLK.z], { dur: 1.0 }).face('happy');
  b.at(HAND_T[2] - 0.3).reach(() => plateAt(HAND_T[2] - 0.01), { hand: 'R', hold: 0.5 });
  b.at(SHOW).carry({ hand: 'R', carry: [0.12, 0.34, 0.72] }).carry({ hand: 'L', carry: [0.12, 0.34, 0.72] });
  b.at(SHOW + 0.1).lookAt([1.5, 1.5, -1.3], { dur: 2 }).face('happy');
  b.at(SHOW + 0.3).nod(2);
  const clerk = add('clerk', CLERK, { at: [CLK.x, 0, CLK.z], yaw: 0.25, face: 'deadpan' });
  clerk.at(CUT.s2).lookAt([2.0, 1.4, 4.0], { dur: 2.5 });
  clerk.at(W.losAngeles).lookAt(b, { dur: 3.0 });
  clerk.at(ARRIVE).point([FORM.x, TOPY, FORM.z], { hand: 'L', hold: 0.7 });
  clerk.at(ARRIVE + 0.9).lookAt([FORM.x, TOPY, FORM.z], { dur: LINES[2][1] - ARRIVE - 0.9 });
  clerk.at(W.third).face('wide');
  clerk.at(LINES[2][1] - 0.1).face('deadpan').nod(1);
  clerk.at(HAND_T[0] - 0.36).reach(PLATE_REST, { hand: 'R', hold: 0.36 });
  clerk.at(HAND_T[0]).reach([BAR.x - 0.2, TOPY + 0.32, 0.25], { hand: 'R', hold: HAND_T[2] - HAND_T[0] + 0.05 });
  clerk.at(HAND_T[2] + 0.3).lookAt(b, { dur: 2 }).face('smug');
  // s4: the clerk alone with his letter
  const clerk4 = add('clerk4', CLERK, { at: [CLK.x + 0.1, 0, CLK.z + 0.05], yaw: 0, face: 'deadpan' });
  clerk4.at(CUT.s4 - 1).reach([0.42, TOPY + 0.02, 0.1], { hand: 'R', hold: 100 }).reach([0.0, TOPY + 0.02, -0.05], { hand: 'L', hold: 100 });
  clerk4.at(CUT.s4 - 1).lookAt([0.45, TOPY + 0.3, 0.6], { dur: W.answer - CUT.s4 + 0.6 });
  clerk4.at(W.answer - 0.1).lookAt([0.2, 1.6, 3.6], { dur: 3 }).face('smug');
  clerk4.at(W.change - 0.35).shrug(1.1).says(0.95);
  // a man waiting in the chairs and a woman in line, for life
  const w1 = add('w1', WALKERS[2], { at: [X0 + 0.55, 0, 1.5], yaw: Math.PI / 2, face: 'calm' });
  w1.at(-10).sit({ seat: 0.47 });
  w1.at(CUT.s2).lookAt([2.0, 1.4, 4.0], { dur: 4 });
  const w2 = add('w2', WALKERS[1], { at: [-2.6, 0, 2.3], yaw: Math.PI - 0.3, face: 'calm' });
  w2.at(CUT.s2 + 1).lookAt(b, { dur: 5 });

  // the plate: rests face down by the clerk, rides in her hand, then in both of his hands, face to us
  const _h = new THREE.Vector3(), _h2 = new THREE.Vector3();
  const local = (o, out) => { o.getWorldPosition(out); return g.worldToLocal(out); };
  function plateAt(t) {
    if (t < HAND_T[0]) return PLATE_REST;
    return [lerp(PLATE_REST[0], BAR.x - 0.2, smooth((t - HAND_T[0]) / 0.5)), lerp(PLATE_REST[1], TOPY + 0.32, smooth((t - HAND_T[0]) / 0.5)), lerp(PLATE_REST[2], 0.25, smooth((t - HAND_T[0]) / 0.5))];
  }
  function placePlate(t) {
    plate.visible = between(t, CUT.s2, CUT.s3);
    if (!plate.visible) return;
    if (t < HAND_T[0]) { plate.position.set(...PLATE_REST); plate.rotation.set(Math.PI / 2, 0.3, 0); return; }
    if (t < HAND_T[2]) {
      local(clerk.actor.sockets.handR, _h);
      const k = smooth((t - HAND_T[0]) / 0.35);
      plate.position.set(lerp(PLATE_REST[0], _h.x, k), lerp(PLATE_REST[1], _h.y + 0.1, k), lerp(PLATE_REST[2], _h.z, k));
      plate.rotation.set(Math.PI / 2 - (Math.PI / 2) * k, 0.3 * (1 - k), 0); // turned up to face Barbour's side
      return;
    }
    local(b.actor.sockets.handR, _h);
    if (t > SHOW) { local(b.actor.sockets.handL, _h2); _h.lerp(_h2, smooth((t - SHOW) / 0.3) * 0.5); }
    plate.position.set(_h.x, _h.y + 0.06, _h.z);
    plate.rotation.set(0, b.rootAt(t).yaw, 0);
  }
  // the reply letter in the clerk's hands (s4)
  function placeReply(t) {
    letter.visible = between(t, CUT.s4, CUT.s5);
    reply.visible = false;
    if (!letter.visible) return;
    local(clerk4.actor.sockets.handR, _h); local(clerk4.actor.sockets.handL, _h2); _h.lerp(_h2, 0.5);
    reply.position.set(_h.x, _h.y + 0.03, _h.z + 0.04);
    reply.rotation.set(-1.05, 0, 0);
  }
  timed.push((t) => {
    form.visible = between(t, CUT.s2, CUT.s3);
    LINES.forEach(([a, e], i) => {
      const k = clamp01((t - a) / (e - a));
      const w = words[i];
      w.m.visible = k > 0;
      w.tex.repeat.set(Math.max(k, 0.001), 1);
      w.m.scale.x = Math.max(k, 0.001);
      w.m.position.x = 0.15 * Math.max(k, 0.001);
    });
  });

  // ---- the flights ----
  const shots = [
    // ONE push from behind the counter along the line to the doors: Barbour walks toward us down the lens, the camera
    // creeps in over the form (it faces this side), and ends on him holding the plate; the look hardly turns
    { name: 'dmv: spring 1979, he walks in; SAILING, BOATING, NO PLATE; his new plates', from: CUT.s2, to: CUT.s3, in: 'cut', mood: DMV_MOOD, shadow: 9, hazeD: 0.01,
      T: [CUT.s2, W.losAngeles, W.datsun - 0.3, W.sailing - 0.25, LINES[2][0], HAND_T[0] + 0.3, SHOW + 0.15, CUT.s3],
      pos: DMV_POS, look: DMV_LOOK,
      fov: [34, 34, 34, 36, 38, 40, 42, 42], focus: fd(DMV_POS, DMV_LOOK), K: 50, pace: 'push', band: 0.05 },
    { name: 'dmv: his letter; just change your plates', from: CUT.s4, to: CUT.s5, in: 'cut', dir: -1, mood: DMV_MOOD, shadow: 9, hazeD: 0.01,
      T: [CUT.s4, W.dmv + 0.2, W.answer, CUT.s5],
      pos: [[1.0, 1.4, 1.9], [0.8, 1.45, 2.1], [0.5, 1.5, 2.6], [0.4, 1.5, 2.9]],
      look: [[0.2, 1.22, -0.6], [0.2, 1.25, -0.6], [0.05, 1.2, -0.7], [0.0, 1.2, -0.7]],
      fov: [32, 34, 34, 33], focus: [0.9, 1.9, 3.0, 3.3], K: [50, 50, 50, 50], pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['SPRING 1979', { at: [1.6, 2.6, 5.6], from: W.spring, to: W.special, size: 0.052 }],
    ['ROBERT BARBOUR', { at: (t) => { const r = b.rootAt(t); return [r.x, 2.05, r.z]; }, from: W.robert, to: W.datsun + 0.2, size: 0.048 }],
    ['NO 3RD CHOICE', { at: [FORM.x + 0.2, TOPY + 0.2, FORM.z - 0.1], from: W.third, to: LINES[2][0], size: 0.05, icon: 'x', rim: '#ff6b5a' }],
  ];

  const VIS = { barbour: [CUT.s2, CUT.s3], clerk: [CUT.s2, CUT.s3], clerk4: [CUT.s4, CUT.s5], w1: [CUT.s2, CUT.s3], w2: [CUT.s2, CUT.s3] };
  return {
    g, cast, shots, labels,
    update(t) {
      for (const r of cast.roles) { const v = VIS[r.name]; r.actor.g.visible = !!v && between(t, v[0], v[1]); }
      penP.visible = between(t, CUT.s2, CUT.s3);
      for (const f of timed) f(t);
      cast.update(t);
      g.updateMatrixWorld(true);
      placePlate(t);
      placeReply(t);
      const mins = 10 * 60 + 12 + t / 60, hands = clock.userData.hands;
      if (hands) { hands.s.rotation.z = -((t % 60) / 60) * Math.PI * 2; hands.m.rotation.z = -((mins % 60) / 60) * Math.PI * 2; hands.h.rotation.z = -((mins / 60) / 12) * Math.PI * 2; }
    },
  };
}
