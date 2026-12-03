// 056 place: ST. LOUIS, on the Mississippi. Two visits:
//   s6 (CUT.s6)  1900: a Missouri lawyer on the cobbled levee shakes his fist upriver ("Missouri said Chicago would pour
//                its sewage into St. Louis's water"); the camera rises from the water's edge to show the courthouse
//                dome and the city's water tower; on "rushed to court" he runs up the levee to the courthouse steps
//   s9 (CUT.s9)  1906: he comes out of the courthouse, stops on the top step and shakes his head (MISSOURI LOSES)
//   near   the lawyer on the levee (s6) / on the portico (s9)
//   middle the levee, the street, the courthouse steps
//   far    the courthouse with its dome, the water tower, the city
// Space: the river at x > 0 (water y = 0); the levee rises from the water's edge to the street at y = ST (x = -10);
// the courthouse faces the river (+x); its steps run from the street (x = SX) up to the portico (y = PF).
import * as THREE from 'three';
import { paint, matte, mapped, iron, steel, brass } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, tufts, tree, signTex, rng, plankTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { LAWYER, pavingTex, brickTex, warehouse, courthouse, steamboat, gasLamp, barrel, bollard, satchel, rod } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const ST = 3.6, LV = 10; // the street's height; the levee runs from x = 0 up to x = -LV
const SX = -14, STEP = 0.3, RUN = 0.45, NSTEP = 7, PF = ST + NSTEP * STEP; // the steps' foot, rise, run; the portico floor
const PX = SX - NSTEP * RUN; // where the portico floor begins
const CX = PX - 13.1; // the courthouse's centre (its portico front is 13.1 m ahead of it)
const SUN = { ...sunAt(MOOD.GOLDEN, 75, 28), hazeD: 0.006 };
const LATE = { ...sunAt(MOOD.OVERCAST, 80, 40), sunI: 1.1, hazeD: 0.008 };

// the ground along x: the water's edge, the levee, the street, the steps, the portico
export const groundY = (x) => {
  if (x > 0) return 0.6;
  if (x > -LV) return 0.6 + ((-x) / LV) * (ST - 0.6);
  if (x > SX) return ST;
  if (x > PX) return ST + STEP * Math.min(NSTEP, Math.ceil((SX - x) / RUN - 1e-6));
  return PF;
};

export function buildStLouis() {
  const g = new THREE.Group(), timed = [];

  // ---- the Mississippi: broad and brown-green ----
  const sea = makeSea({ size: 1200, color: '#5a6a4a', swell: 50, ripple: 7, chop: 0.6, patches: 0.08, rough: 0.25, flow: [[0.0, 0.02], [0.0, 0.035]] });
  sea.mesh.position.set(600, 0, 0);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  // ---- the levee: a cobbled slope; the street; the steps up to the courthouse ----
  const cob = pavingTex('#9a8a78', 5); cob.repeat.set(4, 60);
  const lev = new THREE.PlaneGeometry(Math.hypot(LV, ST - 0.6), 300);
  g.add(M(lev, mapped(cob, 0.8), { rot: [-Math.PI / 2, 0, 0], at: [-LV / 2, (ST + 0.6) / 2, 0], cast: false }).rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -Math.atan2(ST - 0.6, LV)));
  g.add(M(new THREE.BoxGeometry(LV + 2, 3, 300), matte('#5a5048', 1), { at: [-LV / 2 + 1, -1.2, 0] }));
  g.add(M(new THREE.BoxGeometry(2, 1.2, 300), matte('#7a7068', 0.9), { at: [1, 0, 0] }));
  const pave = pavingTex('#a8a090', 8); pave.repeat.set(20, 60);
  g.add(M(new THREE.BoxGeometry(200, ST + 3, 300), new THREE.MeshStandardMaterial({ color: '#6a6058', roughness: 1 }), { at: [-LV - 100, (ST - 3) / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(200, 300), mapped(pave, 0.75), { rot: [-Math.PI / 2, 0, 0], at: [-LV - 100, ST + 0.01, 0], cast: false }));
  const stepM = matte('#d6cab0', 0.65);
  for (let i = 1; i <= NSTEP; i++) g.add(M(new THREE.BoxGeometry(RUN * (NSTEP - i + 1) + 0.02, STEP, 14), stepM, { at: [SX - RUN * (i - 1) - (RUN * (NSTEP - i + 1)) / 2, ST + STEP * (i - 0.5), 0] }));
  // ---- the courthouse, facing the river ----
  const ch = courthouse();
  g.add(at(ch, CX, ST, 0, Math.PI / 2));
  // a notice board by the door (CASE DISMISSED in 1906)
  const board = G(M(rbox(1.5, 1.1, 0.08, 0.02), mapped(plankTex('#5a3a26', 3, 4), 0.7), { at: [0, 0, 0] }), M(new THREE.PlaneGeometry(1.3, 0.9), mapped(signTex(['MISSOURI v.', 'ILLINOIS', { t: 'DISMISSED', color: '#b8202a' }], { w: 384, h: 280, bg: '#f2ead6', fg: '#2a2430', border: null }), 0.6), { at: [0, 0, 0.045], cast: false }));
  board.rotation.y = Math.PI / 2;
  board.position.set(PX - 2.0, PF + 1.6, 3.3); // (on the front of a column)
  g.add(board);
  timed.push((t) => (board.visible = t >= CUT.s9));
  // ---- the street: warehouses either side of the courthouse square, lamps, trees ----
  const r = rng(7);
  for (const s of [-1, 1]) for (let z = 22, i = 0; z < 140; i++) {
    const w = 10 + r() * 6, h = 9 + r() * 8;
    g.add(at(warehouse({ w, h, d: 10, brick: ['#9a4a34', '#a8633e', '#b0704a', '#c9a27a'][i % 4], seed: 60 + i + (s > 0 ? 20 : 0), floors: Math.round(h / 3.2), sign: i === 0 && s > 0 ? 'COTTON EXCHANGE' : null }), -LV - 12, ST, s * (z + w / 2), Math.PI / 2));
    z += w + 2;
  }
  for (const z of [-14, -8, 8, 14]) g.add(at(gasLamp(3.6), SX + 1.2, ST, z));
  for (const z of [-30, -20, 20, 30]) g.add(at(tree(7, 40 + z), CX + 4, ST, z));
  // the city's water tower: a tall white column on the bluff behind
  const wt = new THREE.Group();
  wt.add(M(rbox(5, 4, 5, 0.1), matte('#d6cab0', 0.65), { at: [0, 2, 0] }), M(cyl(1.7, 40, 24, 1.9), paint('#f1ead8', { roughness: 0.4 }), { at: [0, 24, 0] }));
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; wt.add(M(cyl(0.08, 40, 6), matte('#e2d6bc', 0.6), { at: [Math.sin(a) * 1.78, 24, Math.cos(a) * 1.78] })); }
  wt.add(M(cyl(2.6, 1.6, 24, 2.0), paint('#f1ead8'), { at: [0, 44.8, 0] }), M(cyl(1.4, 2.6, 16), matte('#e2d6bc', 0.6), { at: [0, 47, 0] }), M(new THREE.SphereGeometry(1.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), brass(0.3), { at: [0, 48.3, 0] }));
  g.add(at(wt, CX - 40, ST, -8));
  // city blocks beyond, a church spire
  const cr = rng(19), cols = ['#a8633e', '#b9a58a', '#9a4a34', '#d6c8ae', '#8a6a54'];
  for (let i = 0; i < 50; i++) { const w = 8 + cr() * 10, h = 8 + cr() * 16; g.add(M(rbox(w, h, w, 0.2), paint(cols[i % 5], { roughness: 0.55, clearcoat: 0.25 }), { at: [CX - 30 - cr() * 160, ST + h / 2, (cr() - 0.5) * 260], cast: false })); }
  g.add(M(rbox(5, 24, 5, 0.1), matte('#c9bca8', 0.7), { at: [CX - 60, ST + 12, 40] }), M(new THREE.ConeGeometry(3.6, 16, 4), matte('#5a5a66', 0.6), { at: [CX - 60, ST + 32, 40], rot: [0, Math.PI / 4, 0] }));
  // ---- on the levee: cotton bales, barrels, crates, bollards, a dray ----
  const bale = (s) => G(M(rbox(1.2, 0.9, 0.8, 0.12), matte('#efe6d4', 0.9), { at: [0, 0.45, 0] }), ...[-0.35, 0, 0.35].map((x) => M(rbox(0.04, 0.94, 0.84, 0.01), iron(0.4), { at: [x, 0.45, 0] })));
  const onLevee = (obj, x, z, yaw = 0) => { const y = groundY(x); obj.position.set(x, y, z); obj.rotation.set(0, yaw, -Math.atan2(ST - 0.6, LV)); return obj; };
  for (const [x, z, y] of [[-6.5, -4.2, 0.2], [-6.6, -5.4, 0.1], [-7.8, -4.6, 0.3], [-3.5, 8.2, 0.4], [-4.8, 9.0, 0.1]]) g.add(onLevee(bale(), x, z, y));
  for (const [x, z] of [[-2.5, -3.0], [-3.1, -2.4], [-8.5, 6.2]]) g.add(onLevee(barrel(1, Math.round(x * 10)), x, z));
  g.add(onLevee(crate(0.8, 4), -5.2, 6.4, 0.3), onLevee(crate(0.7, 5), -5.4, 7.2, 0.1));
  for (let z = -40; z <= 40; z += 8) g.add(at(bollard(), 0.4, 0.6, z));
  // ---- a side-wheel steamboat moored bow-on to the levee, upriver ----
  const boat = steamboat({});
  boat.userData.floats = true;
  g.add(boat);
  const bsm = boat.userData.stacks.map((p, i) => { const s = smoke({ at: [p[2] * -1 + 18, p[1], -p[0] - 16], rate: 5, life: 5, rise: 2.0, drift: [1.2, 0.4], size: [1, 5], color: ['#5a5560', '#b8b2bc'], opacity: 0.45, seed: 40 + i }); g.add(s.g); return s; });
  timed.push((t) => { const b = bob(t, 6, 0.2); boat.position.set(18, b.y, -16); boat.rotation.set(b.roll, Math.PI, b.pitch); boat.userData.wheels(t); bsm.forEach((s) => s.update(t)); });

  // ---- the people ----
  const cast = makeCast(g, { ground: (x) => groundY(x) });
  const L1 = [-11, 0, 2.4];
  const law1 = cast.add('lawyer1900', makeStickman(LAWYER), { at: [L1[0], groundY(L1[0]), L1[2]], yaw: 1.25, face: 'angry' });
  const bag1 = satchel(); bag1.userData.floats = true; g.add(bag1);
  law1.at(-10).hold(bag1, { hand: 'L', grip: { pos: [0, -0.02, 0] }, carry: [0.55, -0.85, 0.05] });
  law1.at(CUT.s6 - 1).lookAt([20, 3, -40], { dur: W.missouri - CUT.s6 + 0.6 });
  // he shakes his fist upriver (toward Chicago), then at us, then runs up the levee to the courthouse
  law1.at(W.downstream - 0.1).point([30, 6, -40], { hand: 'R', hold: 1.4 }).face('angry');
  law1.at(W.said - 0.1).lookAt([-1.3, 4.65, 5.9], { dur: 2.7 }).says(2.6);
  law1.at(W.sewage2 - 0.2).point([-1.5, 4.8, 5.6], { hand: 'R', hold: 1.0 });
  law1.at(W.rushed - 0.1).runTo([PX - 1.2, PF, 1.0], { speed: 5.2 });
  // 1906: out of the door, a few steps to the top of the stairs, a sad shake of the head
  const law2 = cast.add('lawyer1906', makeStickman(LAWYER), { at: [PX - 4.2, PF, 0.0], yaw: Math.PI / 2, face: 'sad' });
  const bag2 = satchel(); bag2.userData.floats = true; g.add(bag2);
  law2.at(-10).hold(bag2, { hand: 'L', grip: { pos: [0, -0.02, 0] }, carry: [0.55, -0.85, 0.05] });
  law2.at(CUT.s9 - 0.6).walkTo([PX - 0.4, PF, 0.0], { speed: 1.2, yaw: Math.PI / 2 + 0.25 });
  law2.at(CUT.s9).lookAt([SX + 2.4, ST + 1.75, 2.0], { dur: 4 }).face('sad');
  law2.at(W.lost - 0.2).shakeHead(2).face('sad');
  law2.at(W.y1906).facepalm(0.9);
  // footfall dust on the levee
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' || e.kind === 'run') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.2, color: '#b9ae9e', life: 0.5, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  const shots = [
    { name: 'stlouis: Missouri says the sewage will reach St. Louis; the lawyer rushes to court', from: CUT.s6, to: CUT.s7, in: 'whip', mood: SUN, shadow: 50, pace: 'push',
      T: [CUT.s6, W.missouri, W.stlouis, W.rushed, CUT.s7],
      pos: [[-0.5, 4.6, 6.2], [-1.3, 4.65, 5.9], [-2.2, 5.6, 5.6], [-3.0, 6.0, 5.2], [-3.6, 6.2, 4.9]],
      look: [[-11, 4.3, 2.4], [-11.1, 4.35, 2.4], [-16, 7.4, 2.3], [-16, 7.6, 2.4], [-16, 7.6, 2.3]],
      fov: [34, 34, 40, 40, 40], focus: [11.2, 10.4, 30, 28, 27], K: [45, 45, 30, 30, 30], band: 0.03 },
    { name: 'stlouis: 1906, Missouri loses; the lawyer on the courthouse steps', from: CUT.s9, to: CUT.s10, in: 'cut', mood: LATE, shadow: 40, pace: 'push',
      T: [CUT.s9, W.lost, CUT.s10],
      pos: [[SX + 3.4, ST + 1.7, 2.4], [SX + 2.4, ST + 1.75, 2.0], [SX + 2.2, ST + 1.75, 1.9]],
      look: [[PX - 1.2, PF + 1.0, 0.1], [PX - 0.5, PF + 1.0, 0.1], [PX - 0.4, PF + 1.0, 0.1]],
      fov: [38, 38, 38], focus: [8.6, 7.0, 6.8], K: 40, band: 0.05 },
  ];
  const labels = [
    ['MISSOURI', { at: (t) => { const p = law1.headStage ? law1.headStage(t) : null; return p ? [p.x, p.y + 0.75, p.z] : [L1[0], 4.6, L1[2]]; }, from: W.missouri - 0.05, to: W.stlouis - 0.15, size: 0.05 }],
    ['ST. LOUIS', { at: [PX - 2, PF + 10.5, 0], from: W.stlouis, to: CUT.s7 - 0.05, size: 0.045 }],
    ['1906 · MISSOURI LOSES', { at: [PX - 0.5, PF + 2.7, 0.0], from: W.lost - 0.05, to: CUT.s10 - 0.05, size: 0.045, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const late = t >= CUT.s9 - 1;
      law1.actor.g.visible = !late; bag1.visible = !late;
      law2.actor.g.visible = late; bag2.visible = late;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
