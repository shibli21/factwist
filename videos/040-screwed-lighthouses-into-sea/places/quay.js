// 040 place: the QUAY, an unnamed harbour of the 1830s (stone quay, warehouses, a brig alongside). Two flights:
//   quay   (CUT.quay)   Mitchell walks the quay with his stick and his guide ("in the 1830s, Alexander Mitchell");
//                       he stops and turns his head to the sea; out past them to a wreck on a sandbank offshore
//   quay2  (CUT.quay2)  further along the quay: the sailor on a crate asks what a storm will do; Mitchell, at a table,
//                       has his hands on a model of a light on iron legs in a tray of sand; the guide holds up the
//                       patent; Mitchell turns a hand-sized screw pile in his fingers
// The quay top is at y = QY for z < 0; the quay wall drops to the sea (y = 0) at z = 0; the sea is z > 0.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, crate, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, glint, puffs } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeSailShip, rod, WALNUT } from '../ship.js';
import { makeScrewLight, sandGround, rippleTex, waveTrain, rowBoat, walkingStick, patentSheet, handPile, lowHills, MITCHELL, GUIDE, SAILOR, HANDS } from '../props.js';
import { aim, even } from '../path.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const QY = 1.6;
const HARBOUR = { ...MOOD.GOLDEN, hazeD: 0.0045, sat: 1.14, exposure: 1.1, sunI: 3.6 };
const SUN_A = sunAt(HARBOUR, 125, 26);
const SUN_B = sunAt(HARBOUR, 25, 28);
const TABLE = [12.2, QY, -2.1];

// ---- the quay's own props --------------------------------------------------------------------------------------
function settTex(seed = 1) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#5a4e48'; c.fillRect(0, 0, w, h);
    const n = 10, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n * 1.6; x++) {
      const v = 128 + r() * 50, bx = x * s * 0.62 + (y % 2) * s * 0.31, by = y * s;
      c.fillStyle = `rgb(${v + 14},${v - 2},${v - 16})`;
      c.beginPath(); c.roundRect(bx + 3, by + 3, s * 0.62 - 6, s - 6, 8); c.fill();
    }
  }, { repeat: [12, 6] });
}
function brickTex(base = '#9a4a34', seed = 1) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#c9b8a0'; c.fillRect(0, 0, w, h);
    const bh = 24, bw = 64;
    for (let y = 0; y < h / bh; y++) for (let x = -1; x < w / bw + 1; x++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(x * bw + (y % 2) * bw / 2 + 2, y * bh + 2, bw - 4, bh - 4);
    }
  }, { repeat: [4, 3] });
}
function warehouse({ w = 14, h = 10, d = 9, base = '#9a4a34', roof = '#4a4a56', label = null, seed = 1 } = {}) {
  const g = new THREE.Group();
  g.add(M(new THREE.BoxGeometry(w, h, d), mapped(brickTex(base, seed), 0.9), { at: [0, h / 2, 0] }));
  const rg = new THREE.CylinderGeometry(0.01, d * 0.62, 2.6, 4, 1);
  rg.rotateY(Math.PI / 4); rg.scale(w / (d * 0.88), 1, 1);
  g.add(M(rg, matte(roof, 0.7), { at: [0, h + 1.3, 0] }));
  const win = matte('#2a2a36', 0.4), sill = paint('#e9e0cc', { roughness: 0.5 });
  for (let f = 0; f < 3; f++) for (let i = 0; i < Math.floor(w / 3); i++) {
    const x = -w / 2 + 1.6 + i * 3, y = 2.8 + f * 2.7;
    if (f === 0 && Math.abs(x) < 2) continue;
    g.add(M(new THREE.PlaneGeometry(1.2, 1.6), win, { at: [x, y, d / 2 + 0.01], cast: false }), M(rbox(1.5, 0.15, 0.2, 0.03), sill, { at: [x, y - 0.88, d / 2 + 0.05] }));
  }
  g.add(M(new THREE.PlaneGeometry(2.8, 3.6), paint('#2f5d50', { roughness: 0.5 }), { at: [0, 1.8, d / 2 + 0.02], cast: false }));
  g.add(M(rbox(0.25, 0.25, 1.6, 0.04), paint(WALNUT), { at: [0, h - 0.6, d / 2 + 0.8] }), M(cyl(0.02, 3, 4), matte('#c9b28a'), { at: [0, h - 2.2, d / 2 + 1.5] }));
  if (label) g.add(M(new THREE.PlaneGeometry(w * 0.6, 1.1), mapped(signTex([label], { w: 768, h: 128, bg: '#efe6d0', fg: '#2a2430', border: '#2a2430' }), 0.6), { at: [0, h - 1.5, d / 2 + 0.03], cast: false }));
  return g;
}
const bollard = () => G(M(lathe([[0.2, 0], [0.2, 0.5], [0.16, 0.56], [0.24, 0.66], [0.24, 0.72], [0, 0.74]], 18), paint('#2a2a32', { roughness: 0.4, metalness: 0.4 })));
function barrel(s = 1, seed = 1) {
  const b = G(M(lathe([[0.26, 0], [0.31, 0.2], [0.32, 0.4], [0.31, 0.6], [0.26, 0.8], [0, 0.8]].map(([a, y]) => [a * s, y * s]), 16), mapped(plankTex('#8a5a34', seed, 10), 0.7)));
  for (const y of [0.1, 0.7]) b.add(M(new THREE.TorusGeometry(0.29 * s, 0.018, 6, 20), steel(0.4), { at: [0, y * s, 0], rot: [Math.PI / 2, 0, 0] }));
  return b;
}
const sack = (c = '#b89a6a') => M(new THREE.SphereGeometry(0.32, 12, 8), matte(c, 0.95), { scale: [1, 0.62, 0.8] });
function lampPost() {
  const g = G(M(cyl(0.08, 3.4, 10, 0.06), paint('#1f2a30', { roughness: 0.4 }), { at: [0, 1.7, 0] }), M(cyl(0.16, 0.3, 10), paint('#1f2a30'), { at: [0, 0.15, 0] }));
  g.add(M(cyl(0.22, 0.5, 6, 0.16), new THREE.MeshPhysicalMaterial({ color: '#f6e6b8', roughness: 0.1, emissive: '#ffcf80', emissiveIntensity: 0.25 }), { at: [0, 3.65, 0] }), M(new THREE.ConeGeometry(0.3, 0.3, 6), paint('#1f2a30'), { at: [0, 4.05, 0] }));
  return g;
}
function netRack() {
  const g = new THREE.Group(), pole = paint('#a07848', { roughness: 0.6 });
  for (const x of [-1.4, 1.4]) g.add(M(cyl(0.05, 2.2, 6), pole, { at: [x, 1.1, 0] }));
  g.add(rod([-1.5, 2.1, 0], [1.5, 2.1, 0], 0.04, pole));
  const net = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#3a4a3e'; c.lineWidth = 3; for (let i = -h; i < w; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); c.beginPath(); c.moveTo(i + h, 0); c.lineTo(i, h); c.stroke(); } });
  g.add(M(new THREE.PlaneGeometry(2.8, 1.8, 8, 4), new THREE.MeshStandardMaterial({ map: net, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.9 }), { at: [0, 1.15, 0], cast: false }));
  return g;
}
function lobsterPot(seed = 1) {
  const g = new THREE.Group();
  g.add(M(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 12, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#8a6a44', wireframe: true }), { rot: [0, 0, Math.PI / 2], at: [0, 0.02, 0] }));
  g.add(M(rbox(0.62, 0.04, 0.62, 0.01), mapped(plankTex('#8a6a44', seed, 4), 0.85), { at: [0, 0.02, 0] }));
  return g;
}
function trestleTable() {
  const g = new THREE.Group(), w = mapped(plankTex('#9a7048', 23, 5), 0.75);
  g.add(M(rbox(2.2, 0.08, 1.0, 0.02), w, { at: [0, 0.82, 0] }));
  for (const x of [-0.85, 0.85]) for (const s of [-1, 1]) g.add(M(rbox(0.07, 0.9, 0.07, 0.02), paint('#6a4a2c'), { at: [x, 0.42, s * 0.3], rot: [s * 0.25, 0, 0] }));
  g.add(M(rbox(1.8, 0.06, 0.06, 0.02), paint('#6a4a2c'), { at: [0, 0.3, 0] }));
  return g;
}

export function buildQuay() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ================= sea, quay, town =================
  const sea = makeSea({ size: 1600, color: '#1f6e7e', seed: 7, swell: 26, ripple: 5, chop: 0.8 });
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const top = M(new THREE.BoxGeometry(80, QY + 2, 40), [mapped(settTex(2), 0.85), mapped(settTex(2), 0.85), mapped(settTex(2), 0.85), mapped(settTex(2), 0.85), mapped(settTex(2), 0.85), mapped(settTex(2), 0.85)], { at: [10, QY / 2 - 1, -20] });
  top.material.forEach((m) => { m.map = m.map.clone(); m.map.needsUpdate = true; });
  g.add(top);
  // the quay wall face (big dressed stones, green weed at the bottom) and a granite coping along the edge
  const wallTex = canvasTex(512, 256, (c, w, h) => {
    const r = rng(5);
    c.fillStyle = '#6a6470'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = -1; x < 7; x++) { const v = 115 + r() * 50; c.fillStyle = `rgb(${v},${v - 6},${v - 10})`; c.fillRect(x * 80 + (y % 2) * 40 + 3, y * 64 + 3, 74, 58); }
    const gr = c.createLinearGradient(0, h * 0.6, 0, h); gr.addColorStop(0, 'rgba(60,90,50,0)'); gr.addColorStop(1, 'rgba(50,80,40,0.85)');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
  }, { repeat: [16, 1] });
  g.add(M(new THREE.PlaneGeometry(80, QY + 2), mapped(wallTex, 0.85), { at: [10, QY / 2 - 1, 0.01], cast: false }));
  g.add(M(rbox(80, 0.22, 0.7, 0.05), matte('#a9a4ac', 0.7), { at: [10, QY + 0.05, -0.3] }));
  // stone steps down to the water at x = -6
  for (let i = 0; i < 7; i++) g.add(M(rbox(1.4, 0.24, 0.5, 0.04), matte('#9a949e', 0.8), { at: [-6.5, QY - 0.12 - i * 0.24, 0.25 + i * 0.32] }));
  // warehouses along the back, a chandler's sign, a crane
  g.add(at(warehouse({ w: 16, h: 10, d: 9, base: '#9a4a34', label: 'SHIP CHANDLER', seed: 2 }), -6, QY, -16), at(warehouse({ w: 14, h: 12, d: 9, base: '#a7623e', roof: '#5a4a56', label: 'BONDED STORES', seed: 3 }), 10, QY, -17), at(warehouse({ w: 18, h: 9, d: 9, base: '#8a4a3a', seed: 4 }), 27, QY, -16));
  const crane = new THREE.Group(), cw = paint('#7a5232', { roughness: 0.55 });
  crane.add(M(rbox(0.5, 5, 0.5, 0.06), cw, { at: [0, 2.5, 0] }), rod([0, 1.2, 0], [3.8, 4.8, 0], 0.12, cw), rod([0, 4.9, 0], [3.8, 4.8, 0], 0.04, matte('#c9b28a')), M(cyl(0.4, 0.5, 14).rotateX(Math.PI / 2), paint('#2f5d50'), { at: [0.5, 1.0, 0] }), rod([3.8, 4.7, 0], [3.8, 2.6, 0], 0.025, matte('#c9b28a')), M(new THREE.TorusGeometry(0.15, 0.04, 6, 12, Math.PI * 1.5), steel(0.4), { at: [3.8, 2.45, 0] }));
  at(crane, 4.5, QY, -3.8, -1.4);
  g.add(crane);
  // along the quay: bollards, coils, barrels, crates, sacks, a handcart, a lamp, nets, pots
  const ropeM = matte('#c9b28a', 0.9);
  const coil = (x, z, s = 1) => { const c = new THREE.Group(); for (let i = 0; i < 4; i++) c.add(M(new THREE.TorusGeometry((0.34 - i * 0.05) * s, 0.045 * s, 6, 20), ropeM, { at: [0, (0.045 + i * 0.07) * s, 0], rot: [Math.PI / 2, 0, 0] })); return at(c, x, QY, z); };
  for (const x of [-10, -2, 6, 16, 24]) g.add(at(bollard(), x, QY, -0.6));
  g.add(coil(-1.2, -1.0), coil(7.0, -0.9, 0.9), coil(16.8, -1.2, 1.1));
  g.add(at(barrel(1, 3), -8.5, QY, -3.2), at(barrel(1, 4), -7.9, QY, -3.6), at(barrel(1, 5), -8.3, QY, -4.2), at(barrel(1, 6), 19.0, QY, -3.4));
  g.add(at(crate(0.8, 9), -4.2, QY, -4.4, 0.2), at(crate(0.7, 10), -3.4, QY, -4.6, -0.1), at(crate(0.6, 11), -3.9, QY + 0.8, -4.5, 0.4));
  for (const [x, z, c] of [[1.8, -4.2, '#b89a6a'], [2.4, -4.4, '#a88a5a'], [2.1, -3.8, '#c2ad86']]) { const sk = sack(c); sk.position.set(x, QY + 0.18, z); g.add(sk); }
  const cart = G(M(rbox(1.6, 0.1, 0.9, 0.02), mapped(plankTex('#9a7048', 31, 4), 0.8), { at: [0, 0.6, 0] }), M(new THREE.TorusGeometry(0.42, 0.06, 8, 20), paint('#6a4a2c'), { at: [0.2, 0.42, 0.5] }), M(new THREE.TorusGeometry(0.42, 0.06, 8, 20), paint('#6a4a2c'), { at: [0.2, 0.42, -0.5] }), rod([-0.8, 0.62, 0.35], [-2.0, 0.25, 0.35], 0.04, paint('#6a4a2c')), rod([-0.8, 0.62, -0.35], [-2.0, 0.25, -0.35], 0.04, paint('#6a4a2c')));
  cart.add(at(barrel(0.8, 12), 0.2, 0.65, 0));
  g.add(at(cart, 21.5, QY, -4.2, 0.4));
  g.add(at(lampPost(), -9.0, QY, -3.6), at(lampPost(), 19.6, QY, -5.0));
  g.add(at(netRack(), 23, QY, -5.6, 0.1), at(lobsterPot(2), 16.2, QY, -3.4, 0.4), at(lobsterPot(3), 16.6, QY + 0.04, -4.1, -0.3), at(lobsterPot(4), 9.0, QY, -0.9, 0.2));
  // the brig alongside (west end) and boats at the steps
  const brig = makeSailShip({ L: 22, B: 6.4, masts: [[3.4, 17], [-3.6, 18]], name: 'HOPE', hull: '#24232b', stripe: '#d9b25a', sails: 'furled', seed: 2 });
  at(brig, -18, -0.4, 4.4, Math.PI);
  g.add(brig);
  const dinghy = rowBoat('#a33a2e'), dinghy2 = rowBoat('#2f6a8a');
  g.add(dinghy, dinghy2);
  timed.push((t) => {
    const b = bob(t, 2, 0.35), b1 = bob(t, 5, 1), b2 = bob(t, 9, 1);
    brig.position.y = -0.4 + b.y; brig.rotation.set(b.roll, Math.PI, b.pitch);
    dinghy.position.set(-4.2, -0.05 + b1.y, 2.2); dinghy.rotation.set(b1.roll, 0.15, b1.pitch);
    dinghy2.position.set(3.0, -0.05 + b2.y, 3.4); dinghy2.rotation.set(b2.roll, -0.3, b2.pitch);
  });
  // a breakwater with a small harbour light far across, low hills behind the town
  const bw = new THREE.Group();
  for (let i = 0; i < 26; i++) bw.add(M(rbox(6, 2.4, 5, 0.4), matte(i % 2 ? '#8a8490' : '#7c7682', 0.85), { at: [i * 5.8, 0.6, 0] }));
  bw.add(M(cyl(1.2, 6, 14), paint('#efe8da'), { at: [151, 3.6, 0] }), M(cyl(1.4, 1.2, 14), paint('#c23a30'), { at: [151, 7.2, 0] }));
  at(bw, -60, 0, 170, -0.12);
  g.add(bw);
  g.add(at(lowHills({ w: 700, h: 40, d: 120, n: 9, seed: 12, color: '#6a7d52', color2: '#5e7250' }), 0, -2, -140));

  // ================= the bank offshore, with a wreck on it =================
  const bank = sandGround({ size: 120, seg: 60, seed: 9, height: (x, z) => { const d = Math.hypot(x / 1.8, z); return 0.9 - 0.03 * d * d / 20 + 0.08 * Math.sin(x * 0.3); }, tile: 6 });
  bank.position.set(22, -0.6, 92);
  g.add(bank);
  const wreck = makeSailShip({ L: 20, B: 6, masts: [[3.2, 15], [-3.4, 16]], name: 'ANN', hull: '#3a3038', stripe: '#9a8a6a', sails: 'furled', seed: 8, boat: false });
  at(wreck, 19, -0.4, 90, 0.8);
  wreck.rotation.z = 0.32; // heeled over, aground
  g.add(wreck);
  const surf = waveTrain({ sea, n: 4, x0: -10, x1: 10, z: 0, len: 70, speed: 2.4, height: 0.7, foam: 1, seed: 4 });
  at(surf.g, 22, 0, 66, Math.PI / 2 + 0.05);
  g.add(surf.g);
  timed.push((t) => surf.update(t));
  const spray = smoke({ at: [17, 1.0, 84], rate: 6, life: 1.6, rise: 1.4, drift: [0.4, 0.5], size: [0.8, 3.2], color: ['#ffffff', '#e2ecee'], opacity: 0.45, soft: true, seed: 3 });
  g.add(spray.g);
  timed.push((t) => spray.update(t));

  // ================= flight 1: Mitchell and his guide walk the quay =================
  const mitchell = add('mitchell', MITCHELL, { at: [-4.2, QY, -1.75], yaw: Math.PI / 2, face: 'calm' });
  const stick = walkingStick(0.42);
  g.add(stick);
  cast.attach(stick, -10, mitchell.actor.sockets.handR, { pos: [0, 0.01, 0] });
  // the guide walks on his left, a hand under his arm
  const guide = add('guide', GUIDE, { at: [-4.1, QY, -2.5], yaw: Math.PI / 2, face: 'calm' });
  const STOP = [-0.4, QY, -1.75];
  mitchell.at(CUT.quay - 0.6).walkTo(STOP, { speed: 0.95, yaw: 1.2 });
  guide.at(CUT.quay - 0.6).walkTo([-0.5, QY, -2.5], { speed: 0.97, yaw: 1.3 });
  const elbow = (t) => { const r = mitchell.rootAt(t), lx = 0.24, ly = 0.72, lz = 0.02; return [r.x + lx * Math.cos(r.yaw) + lz * Math.sin(r.yaw), r.y + ly, r.z - lx * Math.sin(r.yaw) + lz * Math.cos(r.yaw)]; };
  guide.at(-5).reach(elbow, { hand: 'R' });
  mitchell.at(CUT.quay).lookAt([6, QY + 1.5, 2], { dur: 2.2 });
  mitchell.at(W.problem - 0.15).lookAt([19, 3, 90], { dur: 2.4 }).face('worried');
  guide.at(W.mitchell).lookAt(mitchell, { dur: 1.2 }).after(1.2).lookAt([19, 3, 90], { dur: 2 });
  guide.at(W.sunk - 0.1).point([19, 4, 90], { hand: 'L', hold: 1.1 });

  // ================= flight 2: the sailor, the model, the patent =================
  const table = trestleTable();
  at(table, TABLE[0], QY, TABLE[2], 0);
  g.add(table);
  const TT = QY + 0.86; // the table top
  // the tray of sand with the model light on iron legs in it
  const tray = G(M(rbox(0.9, 0.16, 0.6, 0.02), mapped(plankTex('#6a4a2c', 33, 4), 0.7), { at: [0, 0.08, 0] }), M(new THREE.PlaneGeometry(0.82, 0.52), new THREE.MeshPhysicalMaterial({ map: rippleTex(14, '#d8c296', [1, 1]), roughness: 0.7 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.155, 0], cast: false }));
  const MX = TABLE[0] - 0.7; // the model sits at the table's left end, by Mitchell
  at(tray, MX, TT, TABLE[2], 0);
  g.add(tray);
  const model = makeScrewLight({ detail: false });
  model.scale.setScalar(0.042);
  model.position.set(MX, TT + 0.155, TABLE[2]);
  g.add(model);
  model.userData.setLit(0.4);
  // also on the table: a coil of line, a screw mooring model, dividers, a rolled drawing, a lamp, an inkwell
  g.add(at(G(M(new THREE.TorusGeometry(0.08, 0.02, 6, 16), ropeM, { rot: [Math.PI / 2, 0, 0], at: [0, 0.02, 0] })), TABLE[0] + 0.55, TT, TABLE[2] + 0.25));
  g.add(M(cyl(0.035, 0.6, 10).rotateZ(Math.PI / 2), paint('#efe6d0', { roughness: 0.7 }), { at: [TABLE[0] + 0.6, TT + 0.035, TABLE[2] - 0.25], rot: [0, 0.3, 0] }));
  const lamp = G(M(cyl(0.07, 0.04, 12), brass(0.2)), M(cyl(0.055, 0.14, 12), new THREE.MeshPhysicalMaterial({ color: '#fff2d0', roughness: 0.05, transparent: true, opacity: 0.6 }), { at: [0, 0.09, 0] }), M(new THREE.SphereGeometry(0.025, 8, 6), glow('#ffd58a', 3), { at: [0, 0.08, 0], cast: false }), M(cyl(0.03, 0.06, 10), brass(0.2), { at: [0, 0.19, 0] }));
  g.add(at(lamp, TABLE[0] + 0.85, TT, TABLE[2] - 0.15));
  g.add(at(G(M(cyl(0.035, 0.05, 10), matte('#1d1c22', 0.3), { at: [0, 0.025, 0] }), M(cyl(0.004, 0.16, 5), paint('#e9e0cc'), { at: [0.02, 0.09, 0], rot: [0, 0, -0.4] })), TABLE[0] + 0.32, TT, TABLE[2] - 0.32));
  // Mitchell's stick leans on the table here; he needs both hands
  const stick2 = walkingStick(0.42);
  at(stick2, TABLE[0] - 1.18, QY + 0.44, TABLE[2] + 0.1, 0);
  stick2.rotation.z = Math.PI - 0.1;
  g.add(stick2);
  // a crate for the sailor, a net over it
  g.add(at(crate(0.5, 15), 14.7, QY, -1.35, 0.3));
  // Mitchell stands at the table's end, the model by his left hand (he finds it by touch)
  const M2 = [10.6, QY, -2.15];
  const mitch2 = add('mitch2', MITCHELL, { at: M2, yaw: 1.15, face: 'calm' });
  // a hand-sized screw pile standing in the tray: on "screw" his fingers turn it and it goes down into the sand
  const hp = handPile();
  const HP = [MX - 0.3, TT + 0.155 + 0.2, TABLE[2] + 0.2];
  g.add(hp);
  mitch2.at(CUT.quay2).lookAt([14.7, QY + 1.2, -1.2], { dur: 3.4 });
  mitch2.at(W.proposed - 0.3).reach([MX - 0.12, TT + 0.62, TABLE[2] + 0.02], { hand: 'L', hold: 3.0 }).face('happy');
  mitch2.at(W.proposed).says(1.4).lookAt([14.7, QY + 1.2, -1.2], { dur: 2.6 });
  mitch2.at(W.down - 0.25).reach([MX - 0.05, TT + 0.24, TABLE[2] + 0.12], { hand: 'L', hold: 1.4 });
  const hpTop = (t) => [HP[0], hp.position.y + 0.25, HP[2]];
  mitch2.at(W.screw - 0.45).reach(hpTop, { hand: 'L', hold: 1.6 });
  mitch2.at(W.screw - 0.1).lookAt([13, QY + 1.6, 4], { dur: 1.6 }).face('smug');
  const guide2 = add('guide2', GUIDE, { at: [12.9, QY, -2.95], yaw: -0.35, face: 'calm' });
  const pat = patentSheet();
  g.add(pat);
  cast.attach(pat, -10, guide2.actor.sockets.handL, { pos: [0, 0.03, 0.05], rot: [-0.3, 0, 0] });
  guide2.at(-5).carry({ hand: 'L', carry: [0.4, -0.45, 0.4] });
  guide2.at(CUT.quay2).lookAt([14.7, QY + 1.2, -1.2], { dur: 3 });
  guide2.at(W.patented - 0.4).carry({ hand: 'L', carry: [0.3, 0.12, 0.7] }).lookAt([13, QY + 1.6, 4], { dur: 1.6 }).face('happy');
  guide2.at(W.patented - 0.2).says(0.8);
  guide2.at(W.screw - 0.3).carry({ hand: 'L', carry: [0.4, -0.45, 0.4] }).lookAt(mitch2, { dur: 1.2 });
  const sailor = add('sailor', SAILOR, { at: [14.7, QY, -1.35], yaw: 0.05, face: 'smug' });
  sailor.at(-5).sit({ seat: 0.5 });
  sailor.at(CUT.quay2).lookAt([16.6, 3.0, 3.4], { dur: 2.4 }); // he asks it of us
  sailor.at(W.sailor).says(3.2);
  sailor.at(W.what - 0.15).shrug(0.9);
  sailor.at(W.storm - 0.25).point([24, 6, 40], { hand: 'L', hold: 1.2 }).face('worried');
  sailor.at(W.hold - 0.2).lookAt(mitch2, { dur: 3 }).face('smug');
  sailor.at(W.legs).lookAt(model, { dur: 2 });

  // which pair is on screen
  const show = { mitchell: (t) => t < CUT.bank, guide: (t) => t < CUT.bank, mitch2: (t) => t >= CUT.quay2, guide2: (t) => t >= CUT.quay2, sailor: (t) => t >= CUT.quay2 };

  // ================= effects =================
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.18, color: '#b0a9a0', life: 0.45, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [MX, TT + 0.68, TABLE[2] + 0.05], size: 0.35, t0: W.iron + 0.2 }, { at: [TABLE[0] + 0.85, TT + 0.2, TABLE[2] - 0.12], size: 0.3, t0: 27.9 }]);
  g.add(stars.g);
  timed.push((t) => {
    dust.update(t);
    stars.update(t);
    const turn = Math.max(0, Math.min(t, W.place + 0.3) - (W.screw - 0.05));
    hp.position.set(HP[0], HP[1] - 0.045 * turn, HP[2]);
    hp.userData.spin.rotation.y = -turn * 6;
  });

  const hd = (r) => (t) => { const p = r.rootAt(t); return [p.x, p.y + 2.05, p.z]; };
  const shots = [
    even({ name: 'quay: in the 1830s, Alexander Mitchell; out to a wreck on a sandbank', from: CUT.quay, to: CUT.bank, in: 'whip', dir: -1, mood: SUN_A, shadow: 20,
      T: [CUT.quay, W.mitchell, W.problem + 0.3, W.sunk + 0.05, CUT.bank],
      pos: [[4.4, 3.0, 1.0], [3.3, 3.0, 0.4], [2.3, 3.3, -0.5], [1.4, 4.0, -2.4], [0.8, 4.6, -3.6]],
      look: [[-2.0, QY + 1.0, -1.6], [-1.3, QY + 1.0, -1.7], aim([2.3, 3.3, -0.5], [-0.6, QY + 1.1, -1.6], 3.2), aim([1.4, 4.0, -2.4], [19, 2.5, 90], 7), aim([0.8, 4.6, -3.6], [19, 1.5, 90], 9)],
      fov: [34, 33, 33, 30, 28], focus: [6.6, 5.0, 3.4, 60, 90], K: [80, 80, 80, 40, 30], band: 0.04 }, 2.5),
    (() => {
      const SAIL = [14.7, 2.45, -1.35], MOD = [MX, TT + 0.3, -2.1], GUI = [12.8, 3.0, -2.8], HAND = [MX + 0.1, TT + 0.3, -2.0];
      const keys = [
        [CUT.quay2, [16.6, 3.0, 3.4], SAIL, 32, 5.1], [W.storm, [16.1, 3.1, 3.5], SAIL, 32, 5.0], [22.4, [14.6, 3.1, 3.0], [13, 2.6, -1.8], 32, 5.0],
        [W.proposed + 0.2, [12.9, 3.1, 2.6], [11.0, 2.8, -2.0], 34, 5.0], [W.legs, [12.8, 3.1, 2.7], [11.05, 2.8, -2.1], 33, 5.2], [W.down + 0.3, [12.5, 3.0, 2.2], [11.1, 2.7, -2.1], 32, 4.6],
        [W.patented + 0.2, [13.4, 3.1, 2.0], GUI, 32, 4.9], [W.screw + 0.2, [12.3, 3.05, 2.2], [10.95, 2.7, -2.0], 33, 4.4], [CUT.capstan, [12.0, 3.0, 2.0], [10.95, 2.7, -2.0], 32, 4.2],
      ];
      return even({ name: 'quay: the sailor asks about storms; the model on iron legs; the patent; the screw', from: CUT.quay2, to: CUT.capstan, in: 'whip', dir: 1, mood: SUN_B, shadow: 18, K: 90, band: 0.04,
        T: keys.map((k) => k[0]), pos: keys.map((k) => k[1]), look: keys.map((k) => aim(k[1], k[2], 5)), fov: keys.map((k) => k[3]), focus: keys.map((k) => k[4]) }, 1.6);
    })(),
  ];
  const labels = [
    ['1830s', { at: [-1.2, QY + 3.0, -2.4], from: W.y1830s, to: W.problem, size: 0.065 }],
    ['ALEXANDER MITCHELL', { at: hd(mitchell), from: W.alexander, to: W.sunk - 0.2, size: 0.042 }],
    ['SHIPWRECKS', { at: [19, 9, 90], from: W.sunk, to: CUT.bank - 0.06, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['A SAILOR', { at: hd(sailor), from: W.sailor, to: W.storm - 0.3, size: 0.045 }],
    ['IRON LEGS', { at: [MX - 0.05, TT + 1.0, TABLE[2]], from: W.iron, to: W.down - 0.1, size: 0.05, icon: 'tick' }],
    ['PATENTED 1833', { at: [12.9, QY + 2.3, -2.9], from: W.patented, to: W.screw - 0.2, size: 0.05 }],
    ['SCREW PILE', { at: [MX - 0.3, TT + 0.8, TABLE[2] + 0.2], from: W.screw, to: CUT.capstan - 0.06, size: 0.05 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      for (const ro of cast.roles) ro.actor.g.visible = show[ro.name](t);
      cast.update(t);
    },
  };
}
void ink; void HANDS;
