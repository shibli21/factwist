// 040 place: the QUAY, an unnamed harbour of the 1830s (stone quay, warehouses, a brig alongside). Two flights:
//   quay   (CUT.quay)   from the quay's edge, out over the harbour to a brig wrecked on a sandbank offshore ("in the
//                       1830s, sandbanks were wrecking ships"); Mitchell and his guide walk the quay behind the camera
//   quay2  (CUT.quay2)  further along the quay: Mitchell, at a table, has his hands on a model of a light on iron legs
//                       in a tray of sand and turns a hand-sized screw pile into it; the guide holds up the patent and
//                       points at a screw mooring on the quay; Mitchell traces a raised-line plan with a drawing tool
// The quay top is at y = QY for z < 0; the quay wall drops to the sea (y = 0) at z = 0; the sea is z > 0.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, crate, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, glint, puffs } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { makeSailShip, rod, WALNUT } from '../ship.js';
import { makeScrewLight, screwPile, sandGround, rippleTex, waveTrain, rowBoat, walkingStick, patentSheet, handPile, lowHills, MITCHELL, GUIDE, SAILOR, HANDS } from '../props.js';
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
  for (const x of [-10, -2, 6, 16.1, 24]) g.add(at(bollard(), x, QY, -0.6));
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
  // flotsam round the grounded brig: crates and a spar bobbing, each in a ring of foam
  const flot = [[14.5, 82, 0], [24, 81, 1], [21, 78.5, 2], [12.5, 86, 3]].map(([x, z, i]) => {
    const f = i === 3 ? M(cyl(0.12, 5, 8).rotateZ(Math.PI / 2), paint('#b88a52', { roughness: 0.5 })) : crate(0.9, 40 + i);
    const ring = M(new THREE.TorusGeometry(i === 3 ? 2.2 : 1.0, 0.12, 6, 20), new THREE.MeshStandardMaterial({ color: '#eef3f2', roughness: 0.8, transparent: true, opacity: 0.8 }), { rot: [Math.PI / 2, 0, 0], scale: [1, i === 3 ? 0.4 : 1, 1], cast: false });
    g.add(f, ring);
    return { f, ring, x, z, i };
  });
  timed.push((t) => { for (const o of flot) { const b = bob(t, 20 + o.i, 0.8); o.f.position.set(o.x, -0.35 + b.y, o.z); o.f.rotation.set(b.roll * 2, o.i, b.pitch * 2); o.ring.position.set(o.x, 0.02, o.z); } });
  const spray = smoke({ at: [22, 1.0, 96], rate: 6, life: 1.6, rise: 1.4, drift: [0.4, 0.5], size: [0.8, 3.2], color: ['#ffffff', '#e2ecee'], opacity: 0.45, soft: true, seed: 3 });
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
  mitchell.at(W.sandbanks - 0.15).lookAt([19, 3, 90], { dur: 1.6 }).face('worried');
  guide.at(W.y1830s).lookAt(mitchell, { dur: 0.8 }).after(0.6).lookAt([19, 3, 90], { dur: 1.2 });
  guide.at(W.wrecking - 0.1).point([19, 4, 90], { hand: 'L', hold: 0.9 });

  // ================= flight 2: the model, the screw pile, the patent, the moorings, the raised-line plan =================
  const table = trestleTable();
  at(table, TABLE[0], QY, TABLE[2], 0);
  g.add(table);
  const TT = QY + 0.86; // the table top
  // the tray of sand with the model light on iron legs in it, on the back half of the table's left end
  const tray = G(M(rbox(0.9, 0.16, 0.6, 0.02), mapped(plankTex('#6a4a2c', 33, 4), 0.7), { at: [0, 0.08, 0] }), M(new THREE.PlaneGeometry(0.82, 0.52), new THREE.MeshPhysicalMaterial({ map: rippleTex(14, '#d8c296', [1, 1]), roughness: 0.7 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.155, 0], cast: false }));
  const MX = 11.55, TZ = -2.29;
  at(tray, MX, TT, TZ, 0);
  g.add(tray);
  const model = makeScrewLight({ detail: false });
  model.scale.setScalar(0.042);
  model.position.set(MX, TT + 0.155, TZ);
  g.add(model);
  model.userData.setLit(0.4);
  // also on the table: a coil of line, a rolled drawing, a lamp, an inkwell
  g.add(at(G(M(new THREE.TorusGeometry(0.08, 0.02, 6, 16), ropeM, { rot: [Math.PI / 2, 0, 0], at: [0, 0.02, 0] })), TABLE[0] + 0.75, TT, TABLE[2] + 0.28));
  g.add(M(cyl(0.035, 0.6, 10).rotateZ(Math.PI / 2), paint('#efe6d0', { roughness: 0.7 }), { at: [TABLE[0] + 0.6, TT + 0.035, TABLE[2] - 0.25], rot: [0, 0.3, 0] }));
  const lamp = G(M(cyl(0.07, 0.04, 12), brass(0.2)), M(cyl(0.055, 0.14, 12), new THREE.MeshPhysicalMaterial({ color: '#fff2d0', roughness: 0.05, transparent: true, opacity: 0.6 }), { at: [0, 0.09, 0] }), M(new THREE.SphereGeometry(0.025, 8, 6), glow('#ffd58a', 3), { at: [0, 0.08, 0], cast: false }), M(cyl(0.03, 0.06, 10), brass(0.2), { at: [0, 0.19, 0] }));
  g.add(at(lamp, TABLE[0] + 0.85, TT, TABLE[2] - 0.15));
  g.add(at(G(M(cyl(0.035, 0.05, 10), matte('#1d1c22', 0.3), { at: [0, 0.025, 0] }), M(cyl(0.004, 0.16, 5), paint('#e9e0cc'), { at: [0.02, 0.09, 0], rot: [0, 0, -0.4] })), TABLE[0] + 0.32, TT, TABLE[2] - 0.32));
  // the plan on the near half of the table: an elevation of the light drawn in raised lines, which he reads by touch
  const PX = 11.62, PZ = -1.8, PW = 0.5, PH = 0.3;
  const planTex = canvasTex(500, 300, (c, w, h) => {
    c.fillStyle = '#f2e9d2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16);
    const raised = (pts, lw = 5) => {
      for (const [col, dx, dy, k] of [['rgba(40,30,20,0.55)', 2, 2.5, 1.5], ['#2f4a8a', 0, 0, 1], ['rgba(255,255,255,0.55)', -1, -1, 0.35]]) {
        c.strokeStyle = col; c.lineWidth = lw * k; c.lineCap = 'round'; c.beginPath();
        pts.forEach(([x, y], i) => (i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy))); c.stroke();
      }
    };
    c.setLineDash([10, 8]); c.strokeStyle = '#6a8ab0'; c.lineWidth = 2; c.beginPath(); c.moveTo(30, 170); c.lineTo(470, 170); c.stroke(); c.setLineDash([]);
    raised([[30, 232], [470, 232]], 3);
    raised([[170, 252], [205, 110]]); raised([[250, 256], [250, 110]]); raised([[330, 252], [295, 110]]);
    raised([[180, 110], [320, 110]]); raised([[205, 110], [250, 160], [295, 110]], 3);
    raised([[215, 110], [215, 72], [285, 72], [285, 110]]); raised([[236, 72], [236, 48], [264, 48], [264, 72]], 4);
    raised([[232, 48], [250, 34], [268, 48]], 4);
    for (const x of [170, 250, 330]) { c.strokeStyle = '#2f4a8a'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, 254, 24, 6, 0, 0, Math.PI * 2); c.stroke(); }
    c.fillStyle = '#2a2430'; c.font = '700 18px Georgia, serif'; c.fillText('WYRE', 380, 60);
  });
  g.add(M(new THREE.PlaneGeometry(PW, PH), mapped(planTex, 0.85), { rot: [-Math.PI / 2, 0, 0], at: [PX, TT + 0.003, PZ], cast: false }));
  for (const [dx, dz] of [[-0.23, -0.13], [0.23, -0.13], [0.23, 0.13]]) g.add(M(cyl(0.022, 0.014, 14), brass(0.22), { at: [PX + dx, TT + 0.007, PZ + dz] }));
  // the modified drawing tool: a brass handle with a toothed wheel at its tip (it rolls a raised line he can feel)
  const tool = G(ink(M(cyl(0.008, 0.14, 8), brass(0.2), { at: [0, 0.085, 0] }), 0.004), M(cyl(0.011, 0.035, 8), paint('#2a2430', { roughness: 0.4 }), { at: [0, 0.165, 0] }), ink(M(cyl(0.015, 0.004, 16).rotateZ(Math.PI / 2), steel(0.3), { at: [0, 0.015, 0] }), 0.003));
  g.add(tool);
  const cv = (x, y) => [PX + (x / 500 - 0.5) * PW, PZ + (y / 300 - 0.5) * PH];
  const PATH = [cv(170, 252), cv(205, 110), cv(320, 110)];
  const segL = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])), totL = segL[0] + segL[1];
  const pathAt = (u) => { let d = Math.min(1, Math.max(0, u)) * totL, i = 0; if (d > segL[0]) { d -= segL[0]; i = 1; } const a = PATH[i], b = PATH[i + 1], k = d / segL[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const traceU = (t) => (t - (W.drew - 0.05)) / (CUT.capstan + 0.6 - W.drew);
  const REST = [11.42, TT + 0.012, -1.66], qRest = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.4, Math.PI / 2)), qTrace = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.45));
  const _q = new THREE.Quaternion(), _v = new THREE.Vector3();
  const toolPose = (t) => {
    const b = ease((t - (W.blind2 + 0.25)) / (W.drew - 0.1 - (W.blind2 + 0.25))), p = pathAt(traceU(t));
    _q.slerpQuaternions(qRest, qTrace, b);
    return { pos: [REST[0] + (p[0] - REST[0]) * b, REST[1] + (TT + 0.003 - REST[1]) * b + 0.06 * Math.sin(Math.PI * b), REST[2] + (p[1] - REST[2]) * b], q: _q };
  };
  const toolHandle = (t) => { const { pos, q } = toolPose(t); _v.set(0, 0.11, 0).applyQuaternion(q); return [pos[0] + _v.x, pos[1] + _v.y, pos[2] + _v.z]; };
  const fingers = (t) => { const p = pathAt(traceU(t) + 0.22); return [p[0] - 0.01, TT + 0.012, p[1] + 0.02]; };
  timed.push((t) => { const { pos, q } = toolPose(t); tool.position.set(...pos); tool.quaternion.copy(q); });
  // Mitchell's stick leans on the table here; he needs both hands
  const stick2 = walkingStick(0.42);
  at(stick2, TABLE[0] - 1.3, QY + 0.44, TABLE[2] + 0.45, 0);
  stick2.rotation.z = Math.PI - 0.1;
  g.add(stick2);
  // a screw mooring on the quay by the table, its chain in a heap: the patented screw was made for ships' moorings
  const MOOR = [11.85, QY, -3.3];
  const moor = screwPile({ top: 1.3, bur: 0.5, r: 0.055, blade: 0.3, pitch: 0.16, collars: [1.2] });
  moor.position.set(MOOR[0], QY + 0.52, MOOR[2]);
  moor.rotation.z = 0.18; // leaning on the crate behind it
  g.add(moor);
  const linkGeo = new THREE.TorusGeometry(0.06, 0.016, 6, 14), linkMat = steel(0.4);
  for (let i = 0; i < 34; i++) {
    const a = i * 0.62, rr = 0.1 + 0.012 * i;
    const l = M(linkGeo, linkMat, { at: i < 6 ? [MOOR[0] - 0.21 + i * 0.03, QY + 1.62 - i * 0.26, MOOR[2] + 0.06] : [MOOR[0] - 0.55 + rr * Math.cos(a), QY + 0.03 + 0.016 * Math.floor(i / 9), MOOR[2] + 0.2 + rr * Math.sin(a)], scale: [1.4, 1, 1] });
    l.rotation.set(i % 2 ? Math.PI / 2 : 0, a, i % 2 ? 0 : Math.PI / 2);
    g.add(l);
  }
  g.add(at(crate(0.7, 15), MOOR[0] + 0.15, QY, MOOR[2] - 0.55, 0.2));
  // Mitchell stands at the table's end, the model and the plan by his hands (he finds them by touch)
  const M2 = [10.95, QY, -1.98];
  const mitch2 = add('mitch2', MITCHELL, { at: M2, yaw: 1.4, face: 'calm' });
  // a hand-sized screw pile standing in the tray: on "screw" his fingers turn it and it goes down into the sand
  const hp = handPile();
  const HP = [MX - 0.3, TT + 0.155 + 0.2, TZ + 0.18];
  g.add(hp);
  const voice = [13.0, QY + 1.4, 1.2];
  mitch2.at(CUT.quay2 - 1).lookAt(voice, { dur: 3 });
  mitch2.at(W.proposed - 0.3).reach([MX - 0.17, TT + 0.48, TZ + 0.1], { hand: 'L', hold: 1.9 }).face('happy');
  mitch2.at(W.proposed).says(1.3);
  mitch2.at(W.iron - 0.25).reach([MX - 0.08, TT + 0.3, TZ + 0.12], { hand: 'L', hold: 1.1 });
  const hpTop = () => [HP[0], hp.position.y + 0.25, HP[2]];
  mitch2.at(W.screw - 0.4).reach(hpTop, { hand: 'L', hold: 1.5 });
  mitch2.at(W.screw).lookAt([13, QY + 1.6, 4], { dur: 1.4 }).face('smug');
  mitch2.at(W.patented - 0.2).lookAt([12.6, QY + 1.5, 1.5], { dur: 2.2 }).face('happy');
  mitch2.at(W.blind2 - 0.3).reach(toolHandle, { hand: 'R', hold: CUT.capstan + 2 - W.blind2 });
  mitch2.at(W.blind2 - 0.2).lookAt([PX, TT + 0.3, PZ], { dur: 4.5 }).face('think');
  mitch2.at(W.drew - 0.2).reach(fingers, { hand: 'L', hold: CUT.capstan + 2 - W.drew });
  mitch2.at(W.modified).face('happy');
  const guide2 = add('guide2', GUIDE, { at: [12.4, QY, -3.0], yaw: -0.12, face: 'calm' });
  const pat = patentSheet();
  g.add(pat);
  cast.attach(pat, -10, guide2.actor.sockets.handL, { pos: [0, 0.03, 0.05], rot: [-0.3, 0, 0] });
  guide2.at(-5).carry({ hand: 'L', carry: [0.4, -0.45, 0.4] });
  guide2.at(CUT.quay2 - 1).lookAt(mitch2, { dur: 3 });
  guide2.at(W.patented - 0.4).carry({ hand: 'L', carry: [0.3, 0.12, 0.7] }).lookAt([12.4, QY + 1.6, 3], { dur: 1.2 }).face('happy');
  guide2.at(W.patented - 0.2).says(0.8);
  guide2.at(W.anchoring - 0.2).point([MOOR[0] + 0.1, QY + 1.4, MOOR[2]], { hand: 'R', hold: 1.0 });
  guide2.at(W.blind2 - 0.2).carry({ hand: 'L', carry: [0.4, -0.45, 0.4] }).lookAt(mitch2, { dur: 2 }).face('calm');

  // which pair is on screen
  const show = { mitchell: (t) => t < CUT.bank, guide: (t) => t < CUT.bank, mitch2: (t) => t >= CUT.quay2, guide2: (t) => t >= CUT.quay2 };

  // ================= effects =================
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.18, color: '#b0a9a0', life: 0.45, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [MX, TT + 0.68, TZ + 0.05], size: 0.35, t0: W.iron + 0.2 }, { at: [MOOR[0] - 0.05, QY + 1.0, MOOR[2] + 0.1], size: 0.4, t0: W.anchoring + 0.2 }, { at: [PX - 0.02, TT + 0.05, PZ + 0.05], size: 0.25, t0: W.modified + 0.1 }]);
  g.add(stars.g);
  timed.push((t) => {
    dust.update(t);
    stars.update(t);
    const turn = Math.max(0, Math.min(t, W.foot + 0.4) - (W.screw - 0.05));
    hp.position.set(HP[0], HP[1] - 0.045 * turn, HP[2]);
    hp.userData.spin.rotation.y = -turn * 6;
  });

  const hd = (r) => (t) => { const p = r.rootAt(t); return [p.x, p.y + 2.05, p.z]; };
  const shots = [
    { name: 'quay: in the 1830s, sandbanks were wrecking ships; out over the harbour to a wreck on a sandbank', from: CUT.quay, to: CUT.bank, in: 'whip', dir: -1, mood: SUN_A, shadow: 20, pace: 'push',
      T: [CUT.quay, W.sandbanks, W.wrecking + 0.2, CUT.bank],
      pos: [[15.6, 2.45, -2.6], [16.5, 3.2, 14], [17.6, 3.6, 34], [18.1, 3.7, 44]],
      look: [[19, 2.0, 90], [19, 2.3, 90], [19, 2.6, 90], [19, 2.6, 90]],
      fov: [30, 30, 30, 30], focus: [92, 76, 56, 46], K: [40, 40, 40, 40], band: 0.04 },
    { name: 'quay: Mitchell proposes iron legs with a screw at each foot; the patent; moorings; he draws by touch', from: CUT.quay2, to: CUT.capstan, in: 'whip', dir: 1, mood: SUN_B, shadow: 18, pace: 'push', K: 90, band: 0.04,
      T: [CUT.quay2, W.iron, W.foot, W.anchoring, W.drew, CUT.capstan],
      pos: [[11.9, 3.65, 3.7], [11.8, 3.55, 3.05], [11.75, 3.5, 2.8], [11.7, 3.55, 2.95], [11.5, 3.45, 1.85], [11.35, 3.4, 1.3]],
      look: [[11.75, 3.2, -2.3], [11.7, 3.15, -2.3], [11.65, 3.1, -2.3], [11.6, 3.2, -2.5], [11.42, 2.9, -2.0], [11.3, 2.85, -1.95]],
      fov: [46, 44, 44, 46, 43, 42], focus: [6.0, 5.4, 5.1, 5.5, 3.9, 3.3] },
  ];
  const labels = [
    ['1830s', { at: [-1.2, QY + 3.0, -2.4], from: W.y1830s, to: W.sandbanks + 0.3, size: 0.065 }],
    ['SHIPWRECKS', { at: [19, 9, 90], from: W.wrecking, to: CUT.bank - 0.06, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['ALEXANDER MITCHELL', { at: hd(mitch2), from: W.alexander, to: W.thin - 0.2, size: 0.042 }],
    ['IRON LEGS', { at: [MX - 0.05, TT + 1.0, TZ], from: W.iron, to: W.screw - 0.2, size: 0.05, icon: 'tick' }],
    ['SCREW AT EACH FOOT', { at: [HP[0] + 0.3, TT + 0.42, HP[2] + 0.05], from: W.screw, to: W.patented - 0.2, size: 0.045 }],
    ['PATENTED 1833', { at: [12.45, QY + 2.35, -3.0], from: W.patented, to: W.anchoring - 0.15, size: 0.05 }],
    ['SHIP MOORINGS', { at: [MOOR[0] + 0.1, QY + 2.2, MOOR[2]], from: W.anchoring, to: W.blind2 - 0.15, size: 0.05 }],
    ['MODIFIED TOOLS', { at: [11.85, QY + 1.95, -1.95], from: W.modified, to: CUT.capstan - 0.06, size: 0.05 }],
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
