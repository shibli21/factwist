// 021 place: the institute's GARDEN, a sunny April day. One flight (CUT.garden):
//   "The chemist, George de Hevesy, wanted to bury it. Bohr said no. It could be dug up."
//   Hevesy kneels at a tulip bed with a trowel and Laue's medal, beaming ("George"), and digs ("bury"); behind him Bohr
//   shakes his head ("no") and points at the hole ("dug up"); Hevesy's face falls.
// Local space: ground y = 0; the institute's back wall at z = ZB; Hevesy kneels at the origin facing +z (the camera).
import * as THREE from 'three';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { bench, tree, planter } from '@kit/toy/town.js';
import { grassTex } from '@kit/toy/parts.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeMedal } from '../props.js';
import { LOOK, plasterTex, signBoard, M, G, at, rbox, cyl, lathe, rng, paint, matte, mapped, metal, steel, glass, inked, seg, sm, lerp, TAU } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const GARDEN = { ...sunAt(MOOD.R_DAY, 20, 42), sunI: 2.8, sat: 1.32 };
const ZB = -6.5;
const HOLE = [-0.2, 0.0, 0.33];
const DIG = [W.bury - 0.45, W.bury, W.bury + 0.38];

function tulip(color, h, seed) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(cyl(0.006, h, 5), matte('#3f8a3a', 0.6), { at: [0, h / 2, 0], rot: [(r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.2], cast: false }));
  g.add(M(new THREE.ConeGeometry(0.03, 0.12, 6), matte('#4f9a3a', 0.6), { at: [0.02, 0.08, 0], rot: [0, 0, -0.5], cast: false }));
  g.add(M(lathe([[0.001, 0], [0.025, 0.01], [0.032, 0.035], [0.028, 0.06], [0.02, 0.065]], 10), paint(color, { roughness: 0.35 }), { at: [0, h, 0] }));
  return g;
}

export function buildGarden() {
  const g = new THREE.Group(), timed = [];
  g.add(M(new THREE.PlaneGeometry(40, 30), mapped(grassTex(4, '#5fae3a', [30, 22]), 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  // the institute: warm ochre plaster, white windows, a door, a red-tiled roof edge
  const wallM = mapped(plasterTex('#f2c25a', 3, [4, 2]), 0.9);
  g.add(inked(M(new THREE.BoxGeometry(22, 8, 0.4), wallM, { at: [0, 4, ZB - 0.2], cast: false }), 0.02));
  g.add(inked(M(rbox(22.6, 0.5, 1.0, 0.05), paint('#c8452c', { roughness: 0.5 }), { at: [0, 8.1, ZB + 0.1], cast: false }), 0.02));
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
    const x = -7.5 + i * 3, y = 1.9 + j * 3.1;
    if (i === 2 && j === 0) continue;
    g.add(inked(M(rbox(1.2, 1.7, 0.1, 0.03), paint('#fbf6ea', { roughness: 0.4 }), { at: [x, y, ZB + 0.05] })));
    g.add(M(rbox(1.0, 1.5, 0.06, 0.02), glass('#3a6fd8', 0.85), { at: [x, y, ZB + 0.08], cast: false }));
    g.add(M(rbox(0.05, 1.5, 0.08, 0.01), paint('#fbf6ea'), { at: [x, y, ZB + 0.11], cast: false }));
    g.add(inked(M(rbox(1.4, 0.1, 0.25, 0.02), paint('#fbf6ea'), { at: [x, y - 0.9, ZB + 0.15] })));
  }
  g.add(inked(M(rbox(1.3, 2.4, 0.12, 0.03), paint('#2f6a4a', { roughness: 0.35 }), { at: [-1.5, 1.2, ZB + 0.06] })));
  g.add(M(new THREE.SphereGeometry(0.05, 10, 8), metal('#f2c14a', 0.2), { at: [-1.05, 1.15, ZB + 0.16] }));
  // a gravel path along the wall, a hedge, trees, a bench, planters, a wheelbarrow, a watering can, a bird bath
  g.add(M(new THREE.PlaneGeometry(22, 1.6), matte('#e6d2a8'), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.003, ZB + 1.3], cast: false }));
  for (const x of [-8, -6.4, 5.6, 7.2]) g.add(inked(M(rbox(1.5, 1.1, 0.8, 0.3), paint('#3f8a3a', { roughness: 0.6 }), { at: [x, 0.55, ZB + 0.9] }), 0.015));
  const t1 = tree(5.5, 3, ['#3fa34d', '#52b85a', '#6cc86a']); at(t1, -5.5, 0, -3.8); g.add(t1);
  const t2 = tree(6.5, 8, ['#3fa34d', '#52b85a', '#6cc86a']); at(t2, 6.0, 0, -4.2); g.add(t2);
  const bn = bench('#2f6a8a'); at(bn, 3.2, 0, ZB + 1.0); g.add(bn);
  g.add(at(planter('#e8452c', 2), -3.6, 0, ZB + 0.8), at(planter('#2a5fd0', 3), 1.9, 0, ZB + 0.8));
  const wb = new THREE.Group();
  wb.add(inked(M(new THREE.BoxGeometry(0.6, 0.25, 0.45), paint('#2a5fd0', { roughness: 0.3 }), { at: [0, 0.42, 0] }), 0.008));
  wb.add(inked(M(new THREE.TorusGeometry(0.15, 0.04, 8, 18), matte('#2a2a30'), { at: [0.4, 0.15, 0], rot: [0, 0, 0] }), 0.006));
  for (const s of [-1, 1]) wb.add(inked(M(cyl(0.018, 0.9, 6), paint('#8a5a32'), { at: [-0.3, 0.42, s * 0.2], rot: [0, 0, Math.PI / 2 - 0.25] }), 0.006));
  wb.add(M(new THREE.SphereGeometry(0.2, 10, 8), matte('#5a3a22'), { at: [0, 0.55, 0], scale: [1.2, 0.4, 0.9] }));
  at(wb, -2.3, 0, -1.6, 0.6); g.add(wb);
  const can = G(inked(M(cyl(0.11, 0.24, 16), paint('#3fa39a', { roughness: 0.3 }), { at: [0, 0.12, 0] }), 0.006), M(cyl(0.015, 0.3, 8), paint('#3fa39a'), { at: [0.17, 0.2, 0], rot: [0, 0, -1.0] }), M(new THREE.TorusGeometry(0.08, 0.012, 6, 12, Math.PI), paint('#3fa39a'), { at: [0, 0.26, 0], rot: [0, 0, 0] }));
  at(can, 1.25, 0, 0.55, -0.4); g.add(can);
  const bath = G(inked(M(lathe([[0.001, 0], [0.18, 0], [0.08, 0.1], [0.07, 0.65], [0.3, 0.72], [0.32, 0.78], [0.001, 0.74]], 24), paint('#e6e2d8', { roughness: 0.4 })), 0.008), M(cyl(0.27, 0.01, 24), glass('#7ac8f0', 0.7), { at: [0, 0.76, 0], cast: false }));
  at(bath, 2.6, 0, -2.2); g.add(bath);
  // a bicycle leaning on the wall (it is Copenhagen)
  const bike = new THREE.Group(), fr = paint('#c8262e', { roughness: 0.3 });
  for (const x of [-0.5, 0.5]) bike.add(inked(M(new THREE.TorusGeometry(0.33, 0.02, 8, 28), matte('#1e1c22'), { at: [x, 0.33, 0] }), 0.006));
  bike.add(inked(M(cyl(0.02, 0.75, 6), fr, { at: [0, 0.55, 0], rot: [0, 0, Math.PI / 2] }), 0.005), inked(M(cyl(0.02, 0.6, 6), fr, { at: [-0.22, 0.45, 0], rot: [0, 0, 0.9] }), 0.005), inked(M(cyl(0.02, 0.55, 6), fr, { at: [0.3, 0.5, 0], rot: [0, 0, -0.5] }), 0.005));
  bike.add(M(rbox(0.2, 0.05, 0.08, 0.02), matte('#2a2a30'), { at: [-0.32, 0.8, 0] }), M(cyl(0.012, 0.5, 6), steel(), { at: [0.42, 0.95, 0], rot: [Math.PI / 2, 0, 0] }));
  at(bike, 4.8, 0, ZB + 0.45, 0.04); bike.rotation.x = -0.12; g.add(bike);
  // the tulip bed with a hole dug in it
  const soil = M(new THREE.CircleGeometry(1, 28), matte('#5a3a22', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0.1, 0.004, 0.9], scale: [1.4, 0.6, 1], cast: false });
  g.add(soil);
  const r = rng(12);
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU, rr = 0.25 + Math.sqrt(r()) * 0.75, x = 0.1 + Math.cos(a) * rr * 1.35, z = 0.9 + Math.sin(a) * rr * 0.55;
    if (Math.hypot(x - HOLE[0], (z - HOLE[2]) * 1.6) < 0.32 || z < 0.36) continue;
    g.add(at(tulip(['#e8322d', '#ffd23a', '#ff6fa8', '#ff8a1f'][i % 4], 0.22 + r() * 0.14, i), x, 0, z));
  }
  const holeM = M(new THREE.CircleGeometry(0.11, 20), matte('#2a1a10', 1), { rot: [-Math.PI / 2, 0, 0], at: [HOLE[0], 0.006, HOLE[2]], cast: false });
  g.add(holeM);
  const mound = M(new THREE.SphereGeometry(0.1, 14, 10), matte('#6a4428', 0.95), { at: [HOLE[0] - 0.22, 0.0, HOLE[2] + 0.04], scale: [1.2, 0.45, 0.9] });
  g.add(mound);
  timed.push((t) => { const k = sm(seg(t, DIG[0], DIG[2] + 0.2)); holeM.scale.setScalar(0.3 + 0.7 * k); mound.scale.set(1.2 * (0.3 + 0.7 * k), 0.45 * (0.3 + 0.7 * k), 0.9 * (0.3 + 0.7 * k)); });

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  const hev = cast.add('hevesy', makeStickman(LOOK.hevesy), { at: [0, 0, 0], yaw: 0.05, face: 'happy' });
  const trowel = G(inked(M(new THREE.ConeGeometry(0.04, 0.11, 4), steel(0.25), { at: [0, -0.09, 0], rot: [Math.PI, 0, 0], scale: [1, 1, 0.3] }), 0.004), M(cyl(0.006, 0.05, 6), steel(0.3), { at: [0, -0.02, 0] }), inked(M(cyl(0.014, 0.1, 8), paint('#c8642a', { roughness: 0.35 }), { at: [0, 0.05, 0] }), 0.004));
  trowel.userData.floats = true;
  g.add(trowel);
  const medal = makeMedal({ name: 'MAX VON LAUE' });
  medal.userData.floats = true;
  g.add(medal);
  hev.at(-1).kneel();
  hev.at(-1).hold(trowel, { hand: 'R', grip: 'tool' });
  hev.at(-1).hold(medal, { hand: 'L', grip: { pos: [0, 0.03, 0.04], rot: [0, 0, 0] }, carry: [0.4, -0.12, 0.62] });
  hev.at(-1).lookAt([0.3, 1.0, 3.0], { dur: W.george + 1.2 });
  hev.at(W.george).face('happy');
  hev.at(DIG[0]).hammer([HOLE[0] - 0.02, 0.26, HOLE[2] - 0.06], { hand: 'R', times: DIG, lift: 0.25 });
  hev.at(DIG[0]).lookAt([HOLE[0], 0.0, HOLE[2]], { dur: 1.3 });
  hev.at(W.bohr2 - 0.05).lookAt([1.2, 1.1, 0.9], { dur: 3 }).face('wide'); // (a sideways glance toward Bohr: his face stays to the lens)
  hev.at(W.no + 0.1).face('worried');
  hev.at(W.dug + 0.05).face('sad').gag('sweat', { dur: 0.9 });
  const bohr = cast.add('bohr', makeStickman(LOOK.bohr), { at: [0.6, 0, -1.5], yaw: -0.25, face: 'calm' });
  bohr.at(-1).lookAt([0.05, 0.7, 0.2], { dur: 10 });
  bohr.at(W.bohr2 - 0.2).face('stern').shakeHead(3);
  bohr.at(W.dug - 0.35).point([HOLE[0], 0.05, HOLE[2]], { hand: 'R', hold: 1.0 });
  // soil flies on each dig
  const dirt = puffs();
  DIG.forEach((t0, i) => dirt.burst(t0 + 0.02, [HOLE[0], 0.05, HOLE[2]], { count: 5, size: 0.07, color: ['#6a4428', '#8a5a32'], life: 0.5, spread: 0.12, rise: 0.4, opacity: 0.8, seed: 20 + i }));
  g.add(dirt.g);
  timed.push((t) => dirt.update(t));

  const shots = [
    // 4. low in the grass: Hevesy beaming with the medal ("George"), digging ("bury"); the push rises to Bohr behind
    // him shaking his head ("no") and pointing at the hole ("dug up")
    { name: 'garden: Hevesy wants to bury it; Bohr says no', from: CUT.garden, to: CUT.acid, in: 'dissolve', mood: GARDEN, shadow: 9, hazeD: 0.002,
      T: [CUT.garden, W.george, W.bury, W.no, CUT.acid],
      pos: [[0.35, 0.95, 3.6], [0.32, 0.95, 3.25], [0.32, 0.9, 2.95], [0.5, 1.2, 2.75], [0.52, 1.22, 2.6]],
      look: [[0.0, 0.75, 0.1], [0.0, 0.75, 0.1], [0.03, 0.72, 0.1], [0.28, 0.93, -0.65], [0.28, 0.92, -0.63]],
      fov: [44, 44, 48, 48, 48], focus: [3.5, 3.15, 2.8, 3.8, 3.6], K: [50, 55, 55, 50, 50], band: 0.04, pace: 'push' },
  ];
  return { g, cast, shots, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
