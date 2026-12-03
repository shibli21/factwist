// 059 place: EASTER ISLAND, two spots in one place (two flights, a whip between them: a real jump across the island).
//   COAST   x = 0     flight 2 (CUT.s2)  a long stone platform (ahu) on a grassy rise above a rocky shore, nine moai on
//                                        it with their backs to the sea; a toppled one and a fallen topknot in front;
//                                        more platforms far along the coast. The camera comes down off the slope and
//                                        pushes in on the row ("The islanders call them moai")
//   QUARRY  x = 400   flight 3 (CUT.s3)  the tuff slope of the quarry: half-carved statues still lying in the rock, heads
//                                        standing buried to the shoulders on the slope below, three carvers chipping
//                                        with stone picks, and high up a giant still in its niche (80+ TONS)
// Everything is a pure function of t.
import * as THREE from 'three';
import { matte, mapped, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pebbles, tufts, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeSea } from '@kit/toy/water.js';
import { makeCast, makeStickman } from '@kit/actor';
import { CARVERS, KIDS, ELDER, moai, terrain, smooth, rock, bush, mergeGeometries, placed, tuffTex, chips } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const QX = 400; // the quarry spot
const SUN = sunAt(MOOD.GOLDEN, 120, 26); // the sun over the sea, from the right
const SUNQ = sunAt(MOOD.GOLDEN, 60, 30);

export function buildIsland() {
  const g = new THREE.Group(), timed = [];

  // ================= COAST =================
  // the land rises gently inland (+z) from the cliff edge at z = -14; the sea below
  const coastH = (x, z) => (z < -14 ? -3 - smooth(-14, -22, z) * 2 : 0.4 * smooth(-14, -11, z) + 0.06 * (z + 11) * smooth(-11, 40, z) + 0.6 * Math.sin(x * 0.05) * smooth(10, 60, z));
  const land = terrain([-120, -40, 120, 120], coastH, { n: 150, col: (x, z, y, sl) => (z < -13.5 ? '#5a5660' : sl > 0.6 ? '#8a8a5a' : Math.sin(x * 0.09) + Math.cos(z * 0.11) > 0.6 ? '#8aa05a' : '#7d9a4e'), seed: 11 });
  g.add(land);
  const sea = makeSea({ size: 1200, color: '#2a7a8a', swell: 30, ripple: 6, chop: 1.0, patches: 0.08 });
  sea.mesh.position.set(0, -4.2, -500);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  // black lava rocks along the shore and surf foam against them
  const r = rng(21);
  for (let i = 0; i < 60; i++) g.add(at(rock(0.8 + r() * 1.6, 100 + i, ['#3a3640', '#4a4650', '#2f2c34'][i % 3]), -110 + i * 3.8 + r() * 2, -4.3 + r() * 1.2, -17 - r() * 6));
  const foamM = new THREE.MeshBasicMaterial({ color: '#f2f6f6', transparent: true, opacity: 0.55, depthWrite: false });
  const foam = [];
  for (let i = 0; i < 18; i++) { const f = M(new THREE.CircleGeometry(1, 14), foamM, { rot: [-Math.PI / 2, 0, 0], at: [-100 + i * 12, -4.15, -21 - (i % 3)], scale: [6, 1.8, 1], cast: false }); foam.push(f); g.add(f); }
  timed.push((t) => foam.forEach((f, i) => { const k = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.7); f.scale.set(5 + 2 * k, 1.4 + 0.8 * k, 1); f.material.opacity = 0.55; }));
  // the ahu: a long platform of fitted basalt blocks, a paved ramp of round stones in front
  const AHU = { x0: -13, x1: 13, z: -4, d: 3.2, h: 1.3 };
  const blocks = [], br = rng(31);
  for (let x = AHU.x0; x < AHU.x1; x += 1.3) for (let y = 0; y < AHU.h; y += 0.45) blocks.push(placed(new THREE.BoxGeometry(1.26 + br() * 0.06, 0.43, 0.5), [x + 0.65 + ((y / 0.45) % 2) * 0.3, y + 0.22, AHU.z + AHU.d / 2 - 0.2], [0, (br() - 0.5) * 0.04, 0]));
  g.add(M(mergeGeometries(blocks), mapped(tuffTex(41, '#5a5662'), 0.85)));
  g.add(M(rbox(AHU.x1 - AHU.x0 + 0.6, AHU.h, AHU.d, 0.08), mapped(tuffTex(42, '#625e68'), 0.9), { at: [0, AHU.h / 2, AHU.z] }));
  const poro = [];
  for (let i = 0; i < 140; i++) poro.push(placed(new THREE.SphereGeometry(0.22, 8, 6), [AHU.x0 + br() * (AHU.x1 - AHU.x0), 0.08 + br() * 0.06, AHU.z + AHU.d / 2 + 0.3 + br() * 2.6], [br(), br(), br()], [1.2, 0.6, 1]));
  g.add(M(mergeGeometries(poro), matte('#55525c', 0.7)));
  // nine moai on the platform, their backs to the sea
  const ROW = [[-11, 5.4, 1, false], [-8.3, 6.0, 2, true], [-5.6, 5.0, 3, false], [-2.8, 6.4, 4, false], [0, 5.6, 5, true], [2.8, 6.1, 6, false], [5.6, 5.2, 7, true], [8.3, 5.8, 8, false], [11, 5.0, 9, false]];
  for (const [x, h, seed, pk] of ROW) {
    const m = moai({ h, base: false, eyes: true, pukao: pk, seed, stone: ['#86745f', '#7d6e60', '#8a7866'][seed % 3] });
    g.add(at(m, x, AHU.h, AHU.z + 0.1, (seed % 3 - 1) * 0.04));
  }
  // toppled in front: one moai face-down on the grass, its topknot rolled away
  const fallen = moai({ h: 5.2, base: false, seed: 12 });
  g.add(at(fallen, 7.5, 0.62, 4.5));
  fallen.rotation.set(Math.PI / 2, 0, 0.35);
  g.add(M(cyl(0.7, 0.6, 22, 0.75), mapped(tuffTex(13, '#a5523a'), 0.9), { at: [-6.5, 0.72, 6.0], rot: [Math.PI / 2, 0, 0.6] }));
  // stone garden circles (manavai) and loose rocks on the plaza slope
  for (const [cx, cz, rad] of [[-16, 10, 1.4], [16, 13, 1.2], [-4, 18, 1.0]]) for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.add(at(rock(0.3, 200 + i + cx, '#4a4650'), cx + Math.cos(a) * rad, 0.1 + 0.06 * (cz + 11) * smooth(-11, 40, cz), cz + Math.sin(a) * rad)); }
  for (let i = 0; i < 30; i++) { const x = -40 + r() * 80, z = 6 + r() * 40; g.add(at(rock(0.2 + r() * 0.5, 300 + i, ['#4a4650', '#6a6470', '#5a5662'][i % 3]), x, coastH(x, z) + 0.05, z)); }
  for (let i = 0; i < 12; i++) { const x = -45 + r() * 90, z = 12 + r() * 50; g.add(at(bush(0.7 + r() * 0.6, 400 + i, ['#6a8a44', '#7d9a4e', '#5a7a3a']), x, coastH(x, z), z)); }
  g.add(tufts([-40, -12, 40, 40], 4000, 13, null, ['#8aa05a', '#7d9a4e', '#a0a862', '#6f8a46']), pebbles([-20, 0, 20, 14], 900, 14, ['#4a4650', '#5a5662', '#6a6470', '#3a3640']));
  // more platforms far along the coast: rows of small moai, for "nearly a thousand"
  for (const [x0, z0, n] of [[-70, -6, 6], [-40, -8, 4], [45, -7, 5], [80, -5, 7], [110, -9, 3]]) {
    g.add(M(rbox(n * 2.2 + 1, 1, 2.5, 0.05), mapped(tuffTex(50 + n, '#5a5662'), 0.9), { at: [x0, 0.5, z0] }));
    for (let i = 0; i < n; i++) g.add(at(moai({ h: 4 + ((i * 7) % 3) * 0.6, base: false, eyes: true, seed: 60 + i + n }), x0 - (n - 1) * 1.1 + i * 2.2, 1, z0, 0));
  }
  // two islanders on the plaza for scale
  const cast = makeCast(g, { ground: (x, z) => (x > 400 - 100 ? qGround(x - QX, z) : coastH(x, z)) });
  const w1 = cast.add('walker1', makeStickman({ ...ELDER, wrinkles: false, beard: 'none', hairColor: '#2a1c16', hair: 'short', costume: { kind: 'robe', color: '#c4925a', sash: '#2f6a5a', trim: '#efe2c4' } }), { at: [-3.5, 0, 7.5], yaw: 1.4 });
  w1.at(CUT.s2 - 1).walkTo([1.5, 0, 6.8], { speed: 1.0 });
  w1.at(CUT.s2 + 1.5).lookAt([0, 6, -4], { dur: 3 });
  const w2 = cast.add('walker2', makeStickman(KIDS[0]), { at: [-4.2, 0, 8.2], yaw: 1.4 });
  w2.at(CUT.s2 - 1).walkTo([0.6, 0, 7.6], { speed: 0.95 });
  w2.at(CUT.s2 + 1.8).lookAt([0, 6, -4], { dur: 3 }).face('wide');

  // ================= QUARRY =================
  // the slope rises toward -z: the foot at z = 6, the rock face steepening to the niches up high
  const qGround = (x, z) => { const u = Math.max(0, 6 - z); return 0.3 * u + 0.002 * u * u + 0.25 * Math.sin(x * 0.4) * smooth(2, 12, u); };
  const slopeAt = (x, z) => Math.atan2(qGround(x, z - 1) - qGround(x, z + 1), 2);
  const qland = terrain([-60, -70, 60, 40], qGround, { n: 150, col: (x, z, y, sl) => (sl > 0.75 ? '#8a7a62' : sl > 0.5 ? '#93845e' : Math.sin(x * 0.2 + z * 0.1) > 0.5 ? '#8a9a52' : '#7d9450'), seed: 17, rough: 0.92 });
  qland.position.x = QX;
  g.add(qland);
  const Q = new THREE.Group();
  Q.position.x = QX;
  g.add(Q);
  // a statue lying on its back along the slope, head uphill, its back still part of the hill; the carvers' channels
  const lyingAt = (x, z, h, seed, stone) => {
    const m = moai({ h, base: false, seed, stone });
    const y = qGround(x, z), sl = slopeAt(x, z);
    m.rotation.set(-Math.PI / 2 + sl, 0, 0);
    m.position.set(x, y - 0.06 * h, z + h * 0.45 * Math.cos(sl));
    m.position.y = qGround(x, z + h * 0.45 * Math.cos(sl)) - 0.06 * h;
    Q.add(m);
    for (const s of [1, -1]) Q.add(M(rbox(0.7, 0.8, h * 1.05, 0.2), mapped(tuffTex(95, '#7a6a56'), 0.9), { at: [x + s * (0.24 * h + 0.75), y + 0.1, z - 0.05 * h], rot: [sl, 0, 0] }));
    return { x, z, h, y };
  };
  const N = lyingAt(-1.0, -26, 16, 99, '#8a7866'); // the giant, with the carvers at work on it
  lyingAt(9.5, -31, 8.5, 92);
  lyingAt(-11.5, -33, 9, 93);
  // heads standing on the slope, buried to the shoulders, at odd angles
  const HEADS = [[7.2, -16, 7.2, -0.3], [-7.8, -18, 6.6, 0.3], [9.8, -22, 8.0, -0.2], [-10.5, -24, 7.4, 0.35], [4.6, -11.5, 6.8, -0.1], [-5.2, -12.5, 7.0, 0.2]];
  for (const [x, z, h, yaw] of HEADS) {
    const m = moai({ h, base: false, eyes: false, seed: 70 + Math.round(x * 3) });
    at(m, x, qGround(x, z) - h * 0.5, z, yaw);
    m.rotation.x = -0.08;
    Q.add(m);
  }
  // chips and boulders round the slope, stone picks lying about
  for (let i = 0; i < 40; i++) { const x = -14 + r() * 28, z = -30 + r() * 36; if (Math.abs(x + 1) < 5.5 && z < -18) continue; Q.add(at(rock(0.12 + r() * 0.4, 500 + i, ['#8a7a66', '#7a6a56', '#9a8a72'][i % 3]), x, qGround(x, z) + 0.05, z)); }
  const toki = (seed) => { const rr = rng(seed); return G(M(new THREE.DodecahedronGeometry(0.11, 0), new THREE.MeshStandardMaterial({ color: '#3a3640', roughness: 0.6, flatShading: true }), { scale: [1.6, 0.8, 0.9], rot: [0, rr(), 0] })); };
  for (const [x, z] of [[3.0, -21.6], [-5.2, -22.4], [1.4, -19.6], [5.6, -24.6]]) Q.add(at(toki(600 + Math.round(x * 10)), x, qGround(x, z) + 0.06, z, x));
  Q.add(tufts([-30, -40, 30, 20], 3400, 23, null, ['#8a9a52', '#7d9450', '#a0a862', '#93845e']), pebbles([-12, -24, 12, 0], 1600, 24, ['#8a7a66', '#7a6a56', '#9a8a72', '#6a5e52']));
  for (let i = 0; i < 12; i++) { const x = -26 + r() * 52, z = -30 + r() * 40; if (Math.abs(x) < 9) continue; Q.add(at(bush(0.6 + r() * 0.5, 700 + i, ['#6a8a44', '#7d9a4e', '#5a7a3a']), x, qGround(x, z), z)); }
  // the carvers at the nearest half-carved statue: chipping its side free with stone picks
  const carve = [[N.x + 3.35, N.z - 1.0, -1.25], [N.x - 3.35, N.z - 3.0, 1.35], [N.x + 3.35, N.z - 4.8, -1.75]];
  const chipK = chips({ count: 8, size: 0.05, color: '#9a8a72' });
  Q.add(chipK.g);
  const dust = puffs();
  Q.add(dust.g);
  carve.forEach(([x, z, yaw], i) => {
    const role = cast.add(`carver${i}`, makeStickman(CARVERS[i]), { at: [QX + x, 0, z], yaw, face: 'stern' });
    role.at(-10).kneel();
    const tool = toki(800 + i);
    tool.userData.floats = true;
    Q.add(tool);
    role.at(-10).hold(tool, { hand: 'R' });
    const hx = N.x + Math.sign(x - N.x) * 2.75, hit = [QX + hx, qGround(hx, z) + 0.25, z];
    const times = [];
    for (let k = 0; k < 9; k++) times.push(CUT.s3 + 0.15 + i * 0.21 + k * 0.62);
    role.at(CUT.s3 - 0.2).hammer(hit, { times, hand: 'R' });
    for (const tt of times) { chipK.burst(tt, [hit[0] - QX, hit[1], hit[2]], { dir: [Math.sign(x - N.x), 0.6, 0.3], speed: 1.6, seed: Math.round(tt * 100), floor: hit[1] - 0.1 }); dust.burst(tt, [hit[0] - QX, hit[1], hit[2]], { count: 3, size: 0.22, color: '#c9b48a', life: 0.6, spread: 0.2, opacity: 0.4, seed: Math.round(tt * 100) + 7 }); }
  });
  chipK.update(-1);
  timed.push((t) => { chipK.update(t); dust.update(t); });

  // ---- the flights ----
  const shots = [
    // from up the slope, down and in on the row of moai with the sea behind them
    { name: 'island: nearly a thousand giant statues; they call them moai', from: CUT.s2, to: CUT.s3, in: 'cut', mood: SUN, shadow: 50, pace: 'push',
      T: [CUT.s2, W.nearly, W.statues, W.moai, CUT.s3],
      pos: [[5.5, 11.5, 40], [4.6, 8.6, 31], [3.6, 6.0, 23], [2.2, 4.4, 16.5], [2.0, 4.3, 15.8]],
      look: [[0, 3.0, -6], [0, 3.3, -6], [0, 3.8, -5], [0, 4.6, -4], [0, 4.6, -4]],
      fov: [44, 42, 40, 40, 40], focusOn: [0, 4, -3.8], K: [40, 50, 60, 70, 70], band: 0.03 },
    // the quarry: the carvers at the half-carved statue, then up the slope past the buried heads to the giant
    { name: 'quarry: carved at one quarry, far from where they stand; some over 80 tons', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: SUNQ, shadow: 40, pace: 'push',
      T: [CUT.s3, W.quarry, W.stand, W.eighty, CUT.s4],
      pos: [[QX + 5.2, 14.4, -19.6], [QX + 5.8, 15.0, -18.0], [QX + 7.2, 16.6, -14.4], [QX + 8.4, 18.2, -11.0], [QX + 8.6, 18.4, -10.4]],
      look: [[QX + 1.4, 12.4, -27.2], [QX + 1.3, 12.5, -27.6], [QX + 0.8, 13.0, -28.8], [QX + 0.3, 13.6, -30.0], [QX + 0.3, 13.6, -30.2]],
      fov: [44, 44, 46, 48, 48], focusOn: [QX + 1.4, 12.4, -27.2], K: [55, 55, 60, 60, 60], band: 0.03 },
  ];
  const labels = [
    ['EASTER ISLAND', { at: [0, 9.5, -4], from: W.easter, to: W.nearly - 0.05, size: 0.06 }],
    ['NEARLY 1,000 MOAI', { at: [0, 8.8, -4], from: W.nearly, to: W.the - 0.05, size: 0.055 }],
    ['MOAI', { at: [0, 7.6, -4], from: W.moai - 0.05, to: CUT.s3 - 0.05, size: 0.07, rim: '#ffd25a' }],
    ['ONE QUARRY', { at: [QX + 3.5, 15.5, -24], from: W.one, to: W.far - 0.05, size: 0.055 }],
    ['FAR FROM THE COAST', { at: [QX + 1, 18, -26], from: W.far, to: W.some - 0.05, size: 0.05 }],
    ['80+ TONS', { at: [QX - 1, 17, -31], from: W.eighty - 0.05, to: CUT.s4 - 0.05, size: 0.07, rim: '#ffd25a' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
