// 099 place: VENICE. A toy lagoon city of pale houses, a campanile, a domed basilica, canals and bridges, seen from the water.
// The sea level is a pure function of time (lvl()). Two flights (timing.json CUT):
//   venice 0      "every winter the sea walks in": the sea climbs over the piazza, then goes; "So you raise the squares and
//                 the pavements": the paving rises in three slabs, then the pavements beside the canals rise
//   flood  8.23   "in 1966 the water rose almost two metres": a tide pole at the quay, the sea climbs to 194 CM, over every
//                 raised slab; a glowing line marks it
// Datum: y = 0 is the sea's mean level; the unraised paving is at y = 1.0, raised paving at 1.6.
import * as THREE from 'three';
import { paint, matte, brass, iron, mapped, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, tree, lampPole, pebbles } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { sm, back, keyed, makeVHouse, makeCampanile, makeBasilica, makeBridge, makeGondola, makeBricola, makeTidePole } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const day = (az, el, hazeD = 0.0016) => ({ ...sunAt(MOOD.DAY, az, el), sunI: 2.7, haze: '#d4e3ee', gnd: '#bcd3e2', hazeD });

// the sea: calm, a winter flood that comes and goes, then the 1966 flood
const LV = [[0, 0.25], [4.2, 0.25], [5.3, 1.22], [5.8, 1.22], [6.5, 0.25], [8.23, 0.25], [9.3, 0.5], [10.0, 0.5], [12.0, 1.94], [15.3, 1.94]];
export const lvl = (t) => keyed(LV, t);

const PAVE_Y = 1.0, STEP = 0.2;
const pavingTex = () => canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = '#d9d2c0'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
    c.fillStyle = (i + j) % 2 ? '#c7bfa9' : '#e4ddcb'; c.fillRect(i * 32, j * 32, 32, 32);
  }
  c.strokeStyle = '#8a8470'; c.lineWidth = 3; c.beginPath();
  for (let i = 0; i <= 16; i += 4) { c.moveTo(i * 32, 0); c.lineTo(i * 32, h); c.moveTo(0, i * 32); c.lineTo(w, i * 32); }
  c.stroke();
}, { repeat: [10, 9] });

export function buildVenice() {
  const g = new THREE.Group(), timed = [];
  const R = rng(11);
  // ---- the lagoon floor and the sea ----
  g.add(M(new THREE.PlaneGeometry(3400, 3400), matte('#b7a982', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, -4.1, -300], cast: false }));
  const sea = makeSea({ size: 3400, swell: 60, ripple: 26, color: '#2a97b8', chop: 0.12, patches: 0.0, rough: 0.08, env: 1.0, flow: [[0.004, 0.011], [-0.012, 0.02]] });
  sea.mat.transparent = true; sea.mat.opacity = 0.74; sea.mat.depthWrite = false;
  sea.mesh.position.z = -300;
  g.add(sea.mesh);
  timed.push((t) => { sea.update(t); sea.mesh.position.y = lvl(t); });

  // ---- the blocks (solid bases the city stands on) ----
  const blockMat = matte('#cdc4ae', 0.85);
  const block = (x0, x1, z0, z1) => { const b = M(new THREE.BoxGeometry(x1 - x0, PAVE_Y + 4, z1 - z0), blockMat, { at: [(x0 + x1) / 2, (PAVE_Y - 4) / 2, (z0 + z1) / 2], cast: false }); g.add(b); return b; };
  block(-28, 28, -54, -4); block(-120, -36, -128, -4); block(36, 120, -128, -4); block(-28, 28, -128, -60);
  block(-280, -128, -260, -20); block(128, 280, -260, -20);
  // the quay's stone edge: a coping and iron mooring rings along the waterfront
  for (const [x0, x1] of [[-120, -36], [-28, 28], [36, 120]]) g.add(M(rbox(x1 - x0, 0.3, 0.7, 0.05), matte('#efe8d6', 0.6), { at: [(x0 + x1) / 2, PAVE_Y + 0.1, -4.2] }));
  for (let x = -112; x <= 112; x += 14) if (Math.abs(x) > 32) g.add(M(new THREE.TorusGeometry(0.2, 0.05, 6, 12), iron(0.5), { at: [x, PAVE_Y - 0.4, -3.95], cast: false }));

  // ---- the paving: three slabs that rise on "raise the squares", and the pavement strips that rise on "the pavements" ----
  const pave = pavingTex();
  const slabs = [0, 1, 2].map((i) => {
    const m = M(new THREE.BoxGeometry(56, STEP, 50), mapped(pave, 0.8), { at: [0, PAVE_Y - STEP / 2 - 0.01, -29] });
    m.receiveShadow = true; g.add(m); return m;
  });
  g.add(M(new THREE.PlaneGeometry(56, 50), mapped(pave, 0.8), { at: [0, PAVE_Y + 0.004, -29], rot: [-Math.PI / 2, 0, 0], cast: false }));
  const T_SLAB = [W.raise + 0.15, W.squares + 0.55, W.squares + 1.1];
  timed.push((t) => slabs.forEach((m, i) => { const k = back((t - T_SLAB[i]) / 0.55); m.position.y = PAVE_Y - STEP / 2 - 0.01 + (i + 1) * STEP * k * 1.0; m.visible = t >= T_SLAB[i]; }));
  // the unraised paving on the side blocks and the strips along the canals
  const sideMat = mapped(pave, 0.8);
  const strips = [];
  for (const [x0, x1, z0, z1] of [[-120, -36, -128, -4], [36, 120, -128, -4], [-28, 28, -128, -60]]) {
    g.add(M(new THREE.BoxGeometry(x1 - x0, 0.02, z1 - z0), matte('#d3cbb6', 0.85), { at: [(x0 + x1) / 2, PAVE_Y + 0.005, (z0 + z1) / 2], cast: false }));
  }
  for (const [x, w, z0, z1] of [[-37.6, 3.2, -128, -4], [37.6, 3.2, -128, -4], [-120 + 1.6, 3.2, -128, -4], [120 - 1.6, 3.2, -128, -4]]) {
    const m = M(new THREE.BoxGeometry(w, STEP * 3, z1 - z0), sideMat, { at: [x, PAVE_Y - STEP * 1.5 - 0.01, (z0 + z1) / 2] });
    g.add(m); strips.push(m);
  }
  for (const z of [-5.8, -61.5]) for (const [x0, x1] of [[-120, -36], [36, 120], [-28, 28]]) {
    if (z < -50 && x0 === -28) continue;
    const m = M(new THREE.BoxGeometry(x1 - x0, STEP * 3, 3.2), sideMat, { at: [(x0 + x1) / 2, PAVE_Y - STEP * 1.5 - 0.01, z] });
    g.add(m); strips.push(m);
  }
  const T_STRIP = W.pavements;
  timed.push((t) => strips.forEach((m, i) => { const k = back((t - T_STRIP - (i % 3) * 0.06) / 0.6); m.position.y = PAVE_Y - STEP * 1.5 - 0.01 + 3 * STEP * k; m.visible = t >= T_STRIP - 0.05; }));

  // ---- the houses ----
  const walls = ['#ecd2ad', '#f0c7a6', '#e9d9a8', '#f2e4c8', '#e6b99a', '#d9dcc4', '#f0d0b0'], roofs = ['#b9532f', '#a8452d', '#c2603a', '#8f4a36'];
  const houses = [];
  const house = (x, z, o = {}) => {
    const h = makeVHouse({ w: 8 + R() * 3.5, d: 8 + R() * 3, h: 9 + R() * 5, wall: walls[Math.floor(R() * walls.length)], roof: roofs[Math.floor(R() * roofs.length)], ...o });
    h.position.set(x, PAVE_Y, z);
    h.rotation.y = o.ry ?? (R() < 0.5 ? 0 : Math.PI);
    g.add(h); houses.push(h); return h;
  };
  for (const sx of [-1, 1]) {
    for (let col = 0; col < 5; col++) for (let row = 0; row < 7; row++) house(sx * (44 + col * 12.5), -12 - row * 13.5, { lite: row > 3 && col > 2 });
    for (let col = 0; col < 8; col++) for (let row = 0; row < 6; row++) house(sx * (136 + col * 13), -30 - row * 14, { lite: true });
  }
  for (let i = 0; i < 5; i++) house(-20 + i * 10, -66 - (i % 2) * 14, { lite: i % 2 === 1 });
  // the long rows beside the piazza (four houses each side)
  for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) house(sx * 23.5, -12 - i * 9.5, { w: 9, d: 9, h: 11 + (i % 2), ry: 0 });
  // the campanile, the basilica, flag poles, lamps, tables
  const camp = makeCampanile(42); at(camp, 16, PAVE_Y, -24); g.add(camp);
  const bas = makeBasilica(); at(bas, 0, PAVE_Y, -46); g.add(bas);
  for (const x of [-20, 0, 20]) {
    g.add(M(cyl(0.13, 11, 8), iron(0.4), { at: [x, PAVE_Y + 5.5, -8] }), M(new THREE.PlaneGeometry(2.6, 1.5), new THREE.MeshStandardMaterial({ color: x === 0 ? '#c93a35' : '#f2b24a', side: THREE.DoubleSide, roughness: 0.7 }), { at: [x + 1.4, PAVE_Y + 10.2, -8] }));
  }
  for (let i = 0; i < 8; i++) { const lp = lampPole(4.6, true); at(lp, (i % 2 ? 1 : -1) * 15, PAVE_Y, -12 - Math.floor(i / 2) * 9, 0); g.add(lp); }
  for (let i = 0; i < 12; i++) {
    const x = -22 + (i % 6) * 8.5, z = -14 - Math.floor(i / 6) * 7 - (i % 3);
    g.add(M(cyl(0.5, 0.06, 12), matte('#f2efe4', 0.5), { at: [x, PAVE_Y + 0.95, z] }), M(cyl(0.05, 0.9, 6), iron(0.4), { at: [x, PAVE_Y + 0.5, z] }), M(cyl(0.9, 0.04, 14), paint(i % 2 ? '#c93a35' : '#2f6fa8'), { at: [x, PAVE_Y + 2.0, z] }), M(cyl(0.04, 2.0, 6), iron(0.4), { at: [x, PAVE_Y + 1.0, z] }));
  }
  g.add(pebbles([-26, -52, 26, -6], 600, 4, ['#bdb49e', '#cfc7b1', '#a99f88']));
  // bridges over the two side canals
  for (const x of [-32, 32]) for (const z of [-30, -78]) { const b = makeBridge(8, 3.8); b.position.set(x, PAVE_Y + 0.6, z); g.add(b); }
  // a few trees in the side gardens, and the low green islands of the lagoon out in front
  for (let i = 0; i < 10; i++) { const tr = tree(6 + R() * 3, i + 5); at(tr, (i % 2 ? 1 : -1) * (46 + R() * 60), PAVE_Y, -90 - R() * 25, R() * 6); g.add(tr); }
  for (const [x, z, s] of [[-120, 110, 30], [150, 160, 40], [40, 260, 50], [-220, 240, 60]]) {
    g.add(M(new THREE.CylinderGeometry(s, s * 1.3, 4.6, 24), matte('#7a9650', 0.95), { at: [x, -1.6, z], cast: false }));
    for (let i = 0; i < 5; i++) { const tr = tree(6 + R() * 3, i + 20 + x); at(tr, x + (R() - 0.5) * s, 0.7, z + (R() - 0.5) * s, R() * 6); g.add(tr); }
  }

  // ---- bricole, gondolas, the tide pole ----
  const bric = [];
  for (let i = 0; i < 14; i++) { const b = makeBricola(); const x = -70 + i * 10 + R() * 4, z = 8 + (i % 3) * 7 + R() * 5; b.position.set(x, 0, z); g.add(b); bric.push(b); }
  timed.push((t) => bric.forEach((b) => { b.position.y = lvl(t) - 0.15; }));
  const gond = [];
  for (const [x, z0, v, ph] of [[-32, -20, 2.2, 0], [32, -100, -1.6, 2], [32, -50, 1.8, 4], [-32, -90, -2.0, 1]]) { const gd = makeGondola(); gd.rotation.y = v > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(gd); gond.push({ gd, x, z0, v, ph }); }
  for (const [x, z, ry, ph] of [[-30, -2.2, 0.05, 0.3], [-8, 3.6, 0.1, 1.1], [14, 3.0, -0.08, 2.1], [8, 18, 1.2, 3.1], [-44, 14, 0.4, 0.8]]) { const gd = makeGondola(); g.add(gd); gond.push({ gd, x, z0: z, v: 0, ph, ry }); }
  timed.push((t) => gond.forEach(({ gd, x, z0, v, ph, ry }) => {
    const b = bob(t, ph + 2, 0.5);
    gd.position.set(x + (v ? 0 : 0.3 * Math.sin(t * 0.4 + ph)), lvl(t) + 0.02 + b.y * 0.15, v ? z0 + v * t : z0);
    if (v) gd.rotation.set(b.pitch * 0.2, v > 0 ? Math.PI / 2 : -Math.PI / 2, b.roll * 0.2, 'YXZ'); else gd.rotation.set(b.pitch * 0.2, ry, b.roll * 0.2, 'YXZ');
  }));
  const pole = makeTidePole(3.6, 0);
  at(pole, 0, 0, -3.1, 0);
  g.add(pole);
  // the glowing 194 CM line: it sweeps out across the frontage on "two metres"
  const line = M(new THREE.BoxGeometry(1, 0.1, 0.1), glow('#ffd23a', 2.4), { cast: false });
  line.userData.floats = true;
  g.add(line);
  const bar = M(new THREE.BoxGeometry(1.5, 0.12, 0.34), glow('#ffd23a', 2.8), { cast: false });
  bar.userData.floats = true;
  g.add(bar);
  timed.push((t) => {
    const k = sm((t - (W.two - 0.1)) / 0.7), on = t >= W.two - 0.1 && t < CUT.inlet;
    line.visible = bar.visible = on;
    line.scale.x = Math.max(0.01, 70 * k); line.position.set(0, 1.94, -3.4);
    bar.position.set(0.45, 1.94, -3.0);
  });

  // ---- flights ----
  const shots = [
    { name: 'venice: from the water to the piazza; the sea walks in; the squares are raised', from: CUT.venice, to: CUT.flood, in: 'cut', mood: day(-35, 38), shadow: 90, hazeD: 0.0014,
      T: [CUT.venice, 3.4, 5.0, 6.9, 8.0, CUT.flood],
      pos: [[34, 5.5, 74], [22, 4.2, 56], [10, 3.2, 38], [4, 3.2, 24], [2, 3.8, 15], [0, 4.6, 12]],
      look: [[0, 15, -40], [4, 13, -36], [0, 5, -22], [0, 2.4, -16], [0, 2.4, -14], [0, 2.4, -14]],
      fov: [40, 40, 40, 40, 40, 40], focus: [110, 90, 62, 42, 32, 28], K: 40, band: 0.014, pace: 'push', drift: 0.2 },
    { name: 'flood: the tide pole at the quay; the sea climbs to 194 CM over every slab', from: CUT.flood, to: CUT.inlet, in: 'cut', mood: day(60, 34), shadow: 90, hazeD: 0.0014,
      T: [CUT.flood, 10.0, 11.5, 13.2, CUT.inlet],
      pos: [[-12, 3.4, 9], [-9, 3.5, 6.4], [-6.5, 3.6, 5.2], [-3, 5, 10], [6, 8, 28]],
      look: [[0, 1.4, -3.1], [0, 1.6, -3.1], [0, 2.0, -3.1], [0, 2.2, -10], [0, 3.5, -18]],
      fov: [38, 36, 34, 40, 44], focus: [15, 10, 7, 20, 40], K: 40, band: 0.012, pace: 'push', drift: 0.15 },
  ];
  const labels = [
    ['1966', { at: [0, 4.4, -3.1], from: W.y1966, to: W.two - 0.05, size: 0.07, rim: '#f2b24a' }],
    ['194 CM', { at: [0, 4.2, -3.1], from: W.two, to: CUT.inlet - 0.05, size: 0.074, rim: '#f2b24a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
