// 059 place: the ARCHAEOLOGIST'S CAMP (flight 5, CUT.s5). A dig on the island: tents, a trench with a string grid, sieves,
// a survey level. Behind a field table the archaeologist smiles at us; on the table a model moai lies on its back on a
// sledge over four little logs. "Statues don't walk. They were dragged, lying flat on logs.": on "dragged" he slides the
// sledge along the logs, on "logs" he taps them. The camera pushes from his face down to the model. Pure function of t.
import * as THREE from 'three';
import { matte, mapped, paint, brass, steel, glass } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, pebbles, tufts, rng, plankTex, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { ARCH, CARVERS, moai, ridgeTent, sledge, tripodLevel, staff, rock, bush, terrain, smooth, dirtTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 50, 30);
const TH = 0.86; // the table top

export function buildCamp() {
  const g = new THREE.Group();
  const land = terrain([-80, -120, 80, 40], (x, z) => smooth(12, 60, -z) * (4 + 3 * Math.sin(x * 0.05)) + 0.15 * Math.sin(x * 0.3) * smooth(6, 14, Math.hypot(x, z)), { n: 110, col: (x, z) => (Math.hypot(x + 3, z + 3) < 4.5 ? '#9a7a54' : Math.sin(x * 0.2) + Math.cos(z * 0.17) > 0.6 ? '#86995a' : '#7d9450'), seed: 41 });
  g.add(land);
  // the field table: planks on trestles, a map, a lamp, a mug, a notebook, brushes
  const table = new THREE.Group();
  const top = M(rbox(1.9, 0.06, 0.95, 0.015), mapped(plankTex('#b98a55', 7, 6), 0.7), { at: [0, TH - 0.03, 0] });
  table.add(top);
  for (const s of [1, -1]) {
    table.add(M(rbox(0.06, TH - 0.06, 0.06, 0.01), matte('#6a4a30', 0.8), { at: [s * 0.8, (TH - 0.06) / 2, 0.38], rot: [0, 0, s * 0.06] }), M(rbox(0.06, TH - 0.06, 0.06, 0.01), matte('#6a4a30', 0.8), { at: [s * 0.8, (TH - 0.06) / 2, -0.38], rot: [0, 0, s * 0.06] }));
    table.add(M(rbox(0.06, 0.06, 0.8, 0.01), matte('#6a4a30', 0.8), { at: [s * 0.8, 0.3, 0] }));
  }
  g.add(table);
  const map = M(new THREE.PlaneGeometry(0.62, 0.44), mapped(signTex(['RAPA NUI', 'SURVEY'], { w: 384, h: 272, bg: '#e9dcb8', fg: '#6a4a30', border: '#6a4a30' }), 0.8), { rot: [-Math.PI / 2, 0, 0.12], at: [-0.55, TH + 0.002, -0.12], cast: false });
  g.add(map);
  const lamp = G(M(cyl(0.08, 0.04, 14), paint('#2f5a3a'), { at: [0, 0.02, 0] }), M(cyl(0.06, 0.16, 14), glass('#fff2c8', 0.6), { at: [0, 0.12, 0] }), M(cyl(0.07, 0.03, 14), paint('#2f5a3a'), { at: [0, 0.215, 0] }), M(new THREE.TorusGeometry(0.06, 0.008, 6, 14, Math.PI), steel(), { at: [0, 0.26, 0] }));
  g.add(at(lamp, 0.72, TH, -0.25));
  g.add(at(G(M(cyl(0.045, 0.1, 14), paint('#c44140'), { at: [0, 0.05, 0] }), M(new THREE.TorusGeometry(0.03, 0.008, 6, 12), paint('#c44140'), { at: [0.05, 0.05, 0], rot: [0, 0, Math.PI / 2] })), 0.55, TH, 0.18));
  g.add(at(G(M(rbox(0.2, 0.025, 0.28, 0.005), paint('#3f5a8a'), { at: [0, 0.0125, 0] })), -0.15, TH, -0.3, 0.2));
  for (let i = 0; i < 2; i++) g.add(M(cyl(0.012, 0.22, 6).rotateZ(Math.PI / 2), paint(['#e0b04a', '#2f6a8a'][i]), { at: [0.25 + i * 0.05, TH + 0.012, -0.32], rot: [0, 0.3 + i * 0.4, 0] }));
  // the model: a moai lying on its back on a sledge, over four rollers
  const LOGS = [-0.27, -0.09, 0.09, 0.27];
  const logs = LOGS.map((x) => { const l = M(cyl(0.022, 0.34, 10).rotateX(Math.PI / 2), mapped(plankTex('#7a5a3a', 31, 2), 0.8), { at: [x, TH + 0.022, 0.12] }); g.add(l); return l; });
  const sled = new THREE.Group();
  const sl = sledge(5, 1.6);
  sl.scale.setScalar(0.124);
  sled.add(sl);
  const model = moai({ h: 0.52, base: false, seed: 160 });
  model.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'YXZ');
  model.position.set(0.26, 0.088, 0);
  sled.add(model);
  g.add(sled);
  const SLIDE = 0.16;
  const sledX = (t) => -0.06 + SLIDE * ease((t - W.dragged) / 0.7);
  // the sledge sits on the rollers; the rollers turn as it slides
  const placeSled = (t) => {
    const x = sledX(t);
    sled.position.set(x, TH + 0.044, 0.12);
    logs.forEach((l) => { l.rotation.z = -(x + 0.06) / 0.022; });
  };
  placeSled(0);
  // the dig: a trench with a string grid, spoil heap, sieve on legs, buckets, a wheelbarrow of earth, a shovel
  g.add(M(new THREE.PlaneGeometry(4.5, 3.0), mapped(dirtTex(44, '#8a6a48', [2, 1.4]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [-4.0, 0.02, -2.8], cast: false }));
  g.add(M(rbox(3.6, 0.5, 2.2, 0.05), matte('#5a4632', 0.95), { at: [-4.0, -0.2, -2.8] }));
  for (let i = 0; i <= 6; i++) g.add(M(cyl(0.006, 2.3, 4).rotateX(Math.PI / 2), matte('#f4efe2', 0.6), { at: [-5.8 + i * 0.6, 0.08, -2.8], cast: false }), M(cyl(0.02, 0.3, 5), matte('#c9a050'), { at: [-5.8 + i * 0.6, 0.1, -1.65] }));
  g.add(M(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), matte('#8a6a48', 1), { at: [-7.0, 0, -4.6], scale: [1.4, 0.7, 1.1] }));
  const sieve = G(M(rbox(0.8, 0.08, 0.6, 0.01), mapped(plankTex('#b98a55', 8, 3), 0.7), { at: [0, 0.8, 0] }), M(new THREE.PlaneGeometry(0.74, 0.54), matte('#8a8478', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.78, 0], cast: false }));
  for (const [x, z] of [[0.35, 0.25], [-0.35, 0.25], [0.35, -0.25], [-0.35, -0.25]]) sieve.add(M(cyl(0.02, 0.8, 6), matte('#6a4a30'), { at: [x, 0.4, z] }));
  g.add(at(sieve, -2.4, 0, -0.9, 0.3));
  const bucket = (c) => G(M(cyl(0.16, 0.3, 14, 0.13), paint(c), { at: [0, 0.15, 0] }), M(new THREE.TorusGeometry(0.16, 0.008, 5, 14, Math.PI), steel(), { at: [0, 0.3, 0] }));
  g.add(at(bucket('#2f6a8a'), -2.0, 0, 0.3), at(bucket('#c44140'), -1.6, 0, 0.55), at(bucket('#e0b04a'), -5.0, 0, -0.9));
  g.add(at(G(M(cyl(0.02, 1.2, 6), matte('#8a6a44'), { at: [0, 0.6, 0] }), M(rbox(0.22, 0.28, 0.02, 0.01), steel(), { at: [0, 0.02, 0] })), -6.0, 0.15, -1.2, 0.3));
  g.add(at(tripodLevel(), 2.6, 0, -1.4, -0.5), at(staff(2.6), 3.6, 0, -2.6));
  // tents, crates, a jeep, a flag on a pole
  g.add(at(ridgeTent({ w: 2.4, d: 3.0, h: 2.0, cloth: '#cdbb8a' }), -2.2, 0, -5.6, 0.25), at(ridgeTent({ w: 2.2, d: 2.6, h: 1.8, cloth: '#b8a878', trim: '#5a6a3a' }), 3.4, 0, -6.2, -0.35));
  g.add(at(crate(0.6, 5), 1.6, 0, -1.1, 0.2), at(crate(0.5, 6), 1.6, 0.6, -1.1, 0.5), at(crate(0.7, 7), -1.4, 0, -2.2, 0.1));
  const jeep = makeCar({ color: '#5a6a3a', kind: 'sedan' });
  g.add(at(jeep, 7.5, 0, -4.5, -0.9));
  const r = rng(7);
  for (let i = 0; i < 24; i++) { const x = -30 + r() * 60, z = -30 + r() * 26; if (Math.hypot(x, z) < 7) continue; g.add(at(rock(0.2 + r() * 0.5, 900 + i, ['#4a4650', '#6a6470', '#5a5662'][i % 3]), x, 0.05, z)); }
  for (let i = 0; i < 12; i++) { const x = (i % 2 ? -1 : 1) * (9 + r() * 20), z = -8 - r() * 30; g.add(at(bush(0.7 + r() * 0.5, 950 + i), x, 0, z)); }
  g.add(tufts([-20, -14, 20, 6], 2400, 43), pebbles([-6, -4, 4, 2], 600, 44));
  // moai far off on the hillside, a reminder of what is at stake
  for (let i = 0; i < 4; i++) g.add(at(moai({ h: 6, base: false, eyes: true, seed: 170 + i }), -14 + i * 3, 4.5 + 3 * Math.sin(-14 * 0.05 + i * 0.15), -36, 0.2));

  // ---- the archaeologist, and a student at the trench ----
  const cast = makeCast(g, { ground: () => 0 });
  const arch = cast.add('arch', makeStickman(ARCH), { at: [0.05, 0, -0.62], yaw: 0, face: 'calm' });
  arch.at(-2).lookAt([0.4, 1.6, 4.5], { dur: 100 });
  arch.at(W.smiled - 0.1).face('smug');
  arch.at(W.statues3 - 0.1).says(W.logs + 0.25 - (W.statues3 - 0.1));
  arch.at(W.walk - 0.1).shakeHead(2);
  // on "dragged" his right hand pushes the back of the sledge along the rollers; on "logs" his left taps them
  const sledBack = (t) => [sledX(t) - 0.33, TH + 0.1, 0.12];
  arch.at(W.dragged - 0.45).reach(sledBack, { hand: 'R', hold: 1.6 });
  arch.at(W.lying - 0.1).lookAt([0.05, TH, 0.12], { dur: 1.0 });
  arch.at(W.on).tap([0.2, TH + 0.04, 0.2], [W.logs, W.logs + 0.3], { hand: 'L' });
  arch.at(W.logs + 0.15).lookAt([0.4, 1.6, 4.5], { dur: 100 });
  const student = cast.add('student', makeStickman({ ...CARVERS[0], costume: { kind: 'plain', color: '#2f6a8a' }, hat: 'cap', hatOpt: { color: '#e0b04a' }, shoes: '#3a2a20' }), { at: [-3.6, 0, -2.0], yaw: 2.2, face: 'calm' });
  student.at(-10).kneel();
  student.at(CUT.s5).tap([-4.1, 0.08, -2.5], [CUT.s5 + 0.6, CUT.s5 + 1.4, CUT.s5 + 2.2, CUT.s5 + 3.0, CUT.s5 + 3.8], { hand: 'R' });

  const shots = [
    { name: 'camp: statues do not walk; dragged, lying flat on logs', from: CUT.s5, to: CUT.s6, in: 'cut', mood: SUN, shadow: 16, pace: 'push',
      T: [CUT.s5, W.smiled + 0.2, W.dragged, W.logs + 0.2, CUT.s6],
      pos: [[0.7, 1.75, 4.6], [0.55, 1.65, 3.6], [0.45, 1.55, 2.6], [0.3, 1.45, 1.75], [0.28, 1.43, 1.65]],
      look: [[0.0, 1.35, -0.4], [0.0, 1.35, -0.4], [0.02, 1.15, -0.1], [0.05, 0.95, 0.1], [0.05, 0.95, 0.1]],
      fov: [42, 40, 40, 40, 40], focusOn: [0.0, 1.0, 0.0], K: 70, band: 0.05 },
  ];
  const labels = [
    ['ON LOGS', { at: [0.1, TH + 0.35, 0.3], from: W.logs - 0.05, to: CUT.s6 - 0.05, size: 0.055, icon: 'tri' }],
    ['DRAGGED', { at: [0.4, TH + 0.5, 0.2], from: W.dragged, to: W.lying - 0.05, size: 0.05 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      placeSled(t);
      cast.update(t);
    },
  };
}
