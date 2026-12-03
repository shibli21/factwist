// 059 place: the WORKSHOP YARD (flight 8, CUT.s8). The grey concrete copy stands fresh from its mould on a concrete pad:
// the two halves of the mould open beside it, a scaffold, a cement mixer, sacks, a wheelbarrow, a measuring staff (3 M).
// The two scientists stand either side of it (name pills on their names). A moai expert walks in at the front with a
// clipboard and calls the test "a stunt and not an experiment". Behind, three of the crew pick up the ropes anyway. The
// camera pushes in on the copy, pulls back as the expert walks in, then pushes past her to the ropes. Pure function of t.
import * as THREE from 'three';
import { matte, mapped, paint, steel } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, drum, pebbles, tufts, rng, concreteTex, signTex, tree } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { HUNT, LIPO, EXPERT, CREW, moai, sagRope, mixer, wheelbarrow, sack, scaffold, mouldHalf, staff, clipboard, ropeCoil, terrain, smooth, rock, bush } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 60, 32);
const H = 3.0;

export function buildYard() {
  const g = new THREE.Group(), timed = [];
  const land = terrain([-90, -120, 90, 50], (x, z) => smooth(16, 70, Math.hypot(x, z + 6)) * (4 + 3 * Math.sin(x * 0.05)), { n: 100, col: (x, z) => (Math.sin(x * 0.2) + Math.cos(z * 0.17) > 0.6 ? '#86995a' : '#7d9450'), seed: 71 });
  g.add(land);
  const pad = M(new THREE.PlaneGeometry(14, 12), mapped(concreteTex(72, 4), 0.86), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.015, -1], cast: false });
  pad.material.map.repeat.set(3.5, 3);
  g.add(pad);
  g.add(pebbles([-9, -9, 9, 7], 1200, 73, ['#8a8478', '#9a948a', '#7a7468', '#a8a296']));
  // the copy, fresh from the mould (no walking here), the rope collars on its head
  const copy = moai({ h: H, copy: true, base: true, seed: 2 });
  const holder = new THREE.Group();
  holder.position.z = 0.6 * 0.9; // it already leans forward on its curved front edge
  holder.rotation.x = 0.1;
  copy.position.z = -0.6 * 0.9;
  holder.add(copy);
  g.add(holder);
  const C = copy.userData.collar;
  const colAt = (k) => { copy.updateMatrix(); holder.updateMatrix(); return new THREE.Vector3(...C[k]).applyMatrix4(copy.matrix).applyMatrix4(holder.matrix).toArray(); };
  // the open mould, scaffold, mixer, sacks, wheelbarrow, staff, drums, crates, a workbench, a hose, a floodlight
  g.add(at(mouldHalf(3.1, 4), -2.6, 0, -1.2, 0.5), at(mouldHalf(3.1, 5), 2.7, 0, -1.4, -0.5));
  g.add(at(scaffold(1.6, 1.2, 3.4), -4.6, 0, -3.6, 0.2));
  g.add(at(mixer(), 4.4, 0, 0.6, -0.8));
  const sacks = new THREE.Group();
  for (let i = 0; i < 7; i++) sacks.add(at(sack(i, '#d9cfb8'), (i % 3) * 0.66 - 0.66, Math.floor(i / 3) * 0.18, (i % 2) * 0.1, (i % 2) * 0.2));
  g.add(at(sacks, -4.2, 0, 1.2, 0.3));
  g.add(at(wheelbarrow('#3f8a5a'), 3.0, 0, 2.6, -2.2));
  g.add(at(staff(3.2), 1.05, 0, 0.55));
  g.add(at(drum('#c44140'), 5.6, 0, -1.5), at(drum('#2f6a8a'), 6.2, 0, -1.1), at(crate(0.7, 31), -5.8, 0, -0.6, 0.4), at(crate(0.6, 32), -5.6, 0.7, -0.6, 0.1));
  const bench = G(M(rbox(1.8, 0.06, 0.7, 0.01), paint('#c9a050', { roughness: 0.5 }), { at: [0, 0.86, 0] }));
  for (const [x, z] of [[0.8, 0.3], [-0.8, 0.3], [0.8, -0.3], [-0.8, -0.3]]) bench.add(M(rbox(0.05, 0.86, 0.05, 0.01), steel(), { at: [x, 0.43, z] }));
  bench.add(M(rbox(0.36, 0.12, 0.18, 0.02), paint('#c44140'), { at: [-0.4, 0.95, 0] }), M(cyl(0.02, 0.4, 6).rotateZ(Math.PI / 2), steel(), { at: [0.3, 0.91, 0.1] }), M(rbox(0.3, 0.04, 0.12, 0.01), paint('#2f6a8a'), { at: [0.5, 0.91, -0.15] }));
  g.add(at(bench, 3.8, 0, -4.0, -0.3));
  const hose = new THREE.Group();
  for (let i = 0; i < 4; i++) hose.add(M(new THREE.TorusGeometry(0.34 - i * 0.02, 0.025, 6, 22), paint('#3f8a5a'), { at: [0, 0.025 + i * 0.05, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(hose, 5.4, 0, 2.8));
  const flood = G(M(cyl(0.05, 4.2, 8), steel(), { at: [0, 2.1, 0] }), M(rbox(0.5, 0.35, 0.2, 0.03), paint('#e2a52c'), { at: [0, 4.1, 0.1], rot: [0.4, 0, 0] }), M(rbox(1.0, 0.1, 1.0, 0.02), paint('#2f3f5a'), { at: [0, 0.05, 0] }));
  g.add(at(flood, -6.2, 0, -5.0, 0.6));
  const sign = G(M(new THREE.PlaneGeometry(2.2, 0.8), mapped(signTex(['WALKING TEST', 'CREW YARD'], { w: 512, h: 186, bg: '#efe6d0', fg: '#2f3f5a', border: '#2f3f5a' }), 0.6), { at: [0, 1.6, 0.03], cast: false }), M(rbox(2.3, 0.9, 0.05, 0.01), paint('#2f3f5a'), { at: [0, 1.6, 0] }));
  for (const s of [1, -1]) sign.add(M(cyl(0.04, 2.0, 6), steel(), { at: [s * 1.0, 1.0, -0.05] }));
  g.add(at(sign, 0.8, 0, -7.2));
  const truck = makeCar({ color: '#e9e2cf', kind: 'sedan' });
  g.add(at(truck, -8.2, 0, -6.5, 0.8));
  // a fence of posts and wire along the back of the yard; trees and hills beyond
  for (let x = -12; x <= 12; x += 2) g.add(M(cyl(0.05, 1.4, 6), matte('#6a5a44', 0.8), { at: [x, 0.7, -9] }));
  for (const y of [0.5, 0.95, 1.3]) g.add(M(cyl(0.008, 24, 4).rotateZ(Math.PI / 2), steel(0.5), { at: [0, y, -9], cast: false }));
  const r = rng(77);
  for (let i = 0; i < 14; i++) { const x = -40 + r() * 80, z = -14 - r() * 30; g.add(at(tree(6 + r() * 4, 1600 + i), x, 0, z)); }
  for (let i = 0; i < 14; i++) { const x = (r() < 0.5 ? -1 : 1) * (8 + r() * 20), z = -8 + r() * 20; g.add(at(rock(0.2 + r() * 0.4, 1650 + i, '#6a6470'), x, 0.05, z)); }
  for (let i = 0; i < 8; i++) { const x = (r() < 0.5 ? -1 : 1) * (9 + r() * 20), z = -12 + r() * 16; g.add(at(bush(0.6 + r() * 0.5, 1700 + i), x, 0, z)); }
  g.add(tufts([-30, -9, -7.2, 10], 1600, 78), tufts([7.2, -9, 30, 10], 1600, 79));

  // ---- the three ropes: tied at the head, lying out on the ground until the crew pick them up ----
  const ROPES = { L: { end: [3.6, 0.0, -4.2] }, R: { end: [-3.6, 0.0, -4.2] }, B: { end: [0.4, 0.0, -6.0] } };
  const PICK = W.picked - 0.15;
  const lift = (t) => ease((t - PICK) / 0.7);
  const ropes = {};
  for (const k of ['L', 'R', 'B']) { ropes[k] = sagRope(0.028, '#d6b77a', 12); g.add(ropes[k]); }
  // until lifted the free end lies on the ground and the rope hangs from the head to the ground: a deep sag; then the
  // crew's hands take the end up to waist height and pull it nearly straight
  const endAt = (k, t) => { const e = ROPES[k].end, u = lift(t); return [e[0] * (1 - 0.1 * u), 0.04 + 0.92 * u, e[2] * (1 - 0.08 * u)]; };
  const sagAt = (k, t) => 1.05 - 0.9 * lift(t);

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0.015 });
  const hunt = cast.add('hunt', makeStickman(HUNT), { at: [-1.25, 0, 1.05], yaw: 0.35, face: 'calm' });
  const lipo = cast.add('lipo', makeStickman(LIPO), { at: [1.55, 0, 1.0], yaw: -0.45, face: 'calm' });
  hunt.at(-1).lookAt([0.6, 1.6, 8], { dur: 100 });
  lipo.at(-1).lookAt([0.6, 1.6, 8], { dur: 100 });
  hunt.at(W.built - 0.1).reach(() => colAt('R').map((v, i) => v + [-0.05, -0.5, 0.15][i]), { hand: 'L', hold: 1.4 });
  lipo.at(W.metres - 0.2).reach([1.08, 1.75, 0.55], { hand: 'R', hold: 1.6 }); // a hand on the staff at the copy's height
  hunt.at(W.tons2 - 0.3).face('smile');
  // the expert walks in from the right, turns to face us between them and the camera, and says her line
  const exp = cast.add('expert', makeStickman(EXPERT), { at: [5.2, 0, 6.2], yaw: -2.0, face: 'stern' });
  const board = clipboard();
  board.userData.floats = true;
  g.add(board);
  exp.at(-10).hold(board, { hand: 'L', carry: [0.3, -0.25, 0.5] });
  exp.at(W.a4 - 1.3).walkTo([2.05, 0, 4.25], { speed: 1.5, yaw: -0.25 });
  exp.at(W.expert + 0.2).lookAt([0.9, 1.7, 9.5], { dur: 100 });
  exp.at(W.a5 - 0.05).says(W.experiment + 0.3 - W.a5).face('smug');
  exp.at(W.stunt - 0.05).point([0.0, 1.8, 0.0], { hand: 'R', hold: 1.2 });
  hunt.at(W.called).lookAt(exp, { dur: 3.0 }).face('worried');
  lipo.at(W.called + 0.15).lookAt(exp, { dur: 3.0 });
  lipo.at(W.experiment).face('stern');
  hunt.at(W.they6).lookAt([0.6, 1.6, 8], { dur: 100 }).face('smug');
  lipo.at(W.they6 + 0.1).lookAt(() => endAt('L', 47.4), { dur: 100 });
  // three of the crew behind pick up the free ends of the ropes
  const crew = [['L', 7, [3.95, 0, -4.55], -2.4], ['R', 2, [-3.95, 0, -4.55], 2.4], ['B', 5, [0.85, 0, -6.45], -2.8]].map(([k, i, p, yaw]) => {
    const role = cast.add(`crew${k}`, makeStickman(CREW[i]), { at: p, yaw, face: 'calm' });
    role.at(PICK - 0.5).reach((t) => endAt(k, t), { hand: 'R', hold: 20 });
    role.at(PICK - 0.4).lookAt([0, 2.4, 0], { dur: 100 });
    return role;
  });
  void crew;
  // dust on the expert's steps
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.05, e.pos[2]], { count: 2, size: 0.18, color: '#bdb6aa', life: 0.5, spread: 0.18, opacity: 0.25, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  const shots = [
    { name: 'yard: Terry Hunt and Carl Lipo, the concrete copy; the expert: a stunt; the ropes picked up', from: CUT.s8, to: CUT.s9, in: 'cut', mood: SUN, shadow: 18, pace: 'push',
      T: [CUT.s8, W.lipo, W.copy, W.metres, W.four, W.leading, W.stunt, W.picked, CUT.s9],
      pos: [[0.6, 1.95, 9.2], [0.55, 1.85, 7.6], [0.35, 2.4, 5.0], [0.55, 2.0, 5.8], [0.55, 1.95, 6.2], [1.3, 1.85, 9.9], [1.25, 1.8, 9.4], [0.9, 2.0, 7.4], [0.85, 2.0, 7.1]],
      look: [[0.1, 1.45, 0.4], [0.15, 1.5, 0.4], [0.0, 2.35, 0.1], [0.3, 1.6, 0.3], [0.3, 1.6, 0.3], [0.9, 1.45, 2.4], [1.0, 1.45, 2.6], [0.2, 1.35, -1.2], [0.2, 1.35, -1.4]],
      fov: [44, 42, 40, 42, 42, 46, 46, 46, 46], focusOn: [0.3, 1.4, 1.5], K: [60, 60, 50, 60, 60, 60, 60, 60, 60], band: 0.04 },
  ];
  const labels = [
    ['TERRY HUNT', { at: [-1.25, 2.2, 1.05], from: W.terry, to: W.built - 0.05, size: 0.05 }],
    ['CARL LIPO', { at: [1.55, 2.4, 1.0], from: W.carl, to: W.built - 0.05, size: 0.05 }],
    ['CONCRETE COPY', { at: [0, 3.5, 0.2], from: W.concrete, to: W.three2 - 0.05, size: 0.05 }],
    ['3 M', { at: [1.05, 3.35, 0.55], from: W.three2, to: W.over2 - 0.05, size: 0.06, rim: '#ffd25a' }],
    ['4+ TONS', { at: [0, 2.6, 0.6], from: W.over2, to: W.a4 - 0.05, size: 0.06, rim: '#ffd25a', icon: 'tri' }],
    ['"A STUNT"', { at: [2.05, 2.25, 4.25], from: W.stunt, to: W.they6 - 0.05, size: 0.055, rim: '#ff6b5a' }],
    ['ANYWAY', { at: [0, 1.5, -4.5], from: W.anyway - 0.05, to: CUT.s9 - 0.05, size: 0.05, icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      for (const k of ['L', 'R', 'B']) ropes[k].userData.set(colAt(k), endAt(k, t), sagAt(k, t), 0.03);
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
