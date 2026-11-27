// 022 place: the MUROC TRACK, California desert, late 1940s, at golden hour. The sled starts at x = 0 and runs +x.
//   flight 1 (CUT.s1)  the hook: Stapp, already in the seat, pulls the harness down and clicks it shut
//   flight 3 (CUT.s3)  the officer points at the dummy ("That's what we put on the sled, Doctor"); Stapp climbs aboard,
//                      buckles up, and the sled fires down the track
// The rider lives in the sled's group, so he rides with it. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, steel } from '@kit/toy/mat.js';
import { M, at, rbox, cyl, pipe, sandbags, ladder, lampPole, windsock, poleLine, drum, crate } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, fire, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { RAIL, desertGround, track, range, mesa, shrubs, stones, joshua, yucca, blockhouse, distanceBoard, cameraTower, barrier, rocketCart } from '../desert.js';
import { makeSled, makeDummy } from '../sled.js';
import { STAPP, OFFICER, MECH } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;

const SUN = sunAt(MOOD.GOLDEN, 58, 24);
const SUN_HI = sunAt(MOOD.GOLDEN, 40, 30);
const WALK3 = W.doctor2 - 0.15; // Stapp sets off for the sled
const BOARD = [1.2, -RAIL, -1.2]; // where he climbs in (sled space, far side)
const FIRE_T = W.aboard + 2.5; // the rockets light, once he is buckled (between "again" and "and")
const ACC = 40; // m/s^2 down the track
export const sledX = (t) => (t < FIRE_T ? 0 : 0.5 * ACC * (t - FIRE_T) ** 2);
// the harness: open until his hands bring it down, buckled on "strapped" (flight 1); open again, then buckled after he climbs in (flight 3)
const B1 = [W.strapped - 0.1, W.strapped + 0.75];
const B3 = [WALK3 + 2.75, WALK3 + 3.25]; // walk (about 2 s), climb (0.6 s), then the straps
const harnessK = (t) => {
  if (t < CUT.s2) return Math.min(1, Math.max(0, (t - B1[0]) / (B1[1] - B1[0])));
  if (t < CUT.s3) return 1;
  return Math.min(1, Math.max(0, (t - B3[0]) / (B3[1] - B3[0])));
};

export function buildMuroc() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const timed = [];

  // ---- ground, track, far layers ----
  g.add(desertGround({ base: '#dcc6a4', seed: 4, cracks: true, x0: -300, x1: 600, z0: -420, z1: 260 }));
  g.add(track(-30, 320, { seed: 3 }));
  g.add(range({ x0: -320, x1: 620, z: -300, h: 70, seed: 5, colors: ['#9a8aa6', '#8a7c99', '#a597ae'] }));
  g.add(at(mesa({ w: 70, h: 12, d: 30, seed: 2, color: '#c09a7a', cap: '#aa8466' }), -60, 0, -150), at(mesa({ w: 46, h: 9, d: 24, seed: 4, color: '#b8927a', cap: '#a07e66' }), 90, 0, -170));
  g.add(shrubs([-120, -120, 320, 60], 2600, 3), stones([-40, -14, 60, 14], 1600, 4));
  const jt = [[-14, -16, 5.2, 1], [9, -22, 4.4, 2], [26, -13, 4.8, 3], [-28, -30, 5.6, 4], [44, -26, 4.2, 5], [-6, 18, 5.0, 6], [22, 26, 4.6, 7], [70, -18, 5.0, 8], [110, -24, 4.8, 9], [140, 20, 5.2, 10]];
  jt.forEach(([x, z, h, s]) => g.add(at(joshua(h, s), x, 0, z, s)));
  [[5.5, 6.8, 1], [-4, 7.5, 2], [11, 5.5, 3], [-11, 4.4, 4], [16, 7.6, 5]].forEach(([x, z, s]) => g.add(at(yucca(0.9, s), x, 0, z)));
  g.add(at(blockhouse({ w: 8, d: 5, h: 3, sign: ['MUROC', 'CALIFORNIA'], seed: 2 }), 3.5, 0, -12.5, 0.0));
  g.add(at(windsock(6), 12, 0, -12, 0.3), at(lampPole(5, false), -2.5, 0, -7.5, 0.4));
  g.add(poleLine([-60, 0, -18], [260, 0, -18], 14, 6.5));
  [[40, '500 FT'], [80, '1000 FT'], [120, '1500 FT'], [160, '2000 FT']].forEach(([x, s]) => g.add(at(distanceBoard(s), x, 0, 3.4)));
  g.add(at(cameraTower(3.2), -5.5, 0, -5.5, 0.1), at(cameraTower(3.0), 60, 0, -5.5, 0));
  g.add(at(barrier(3.0), 214, 0, 0, Math.PI / 2));
  g.add(at(rocketCart(3, 1), -5.5, 0, 4.6, 0.25));
  g.add(at(drum('#c44140'), -0.4, 0, -7.6), at(drum('#1981a0'), 0.2, 0, -7.2), at(drum('#f0b83a'), -0.7, 0, -6.8), at(crate(0.7, 3), 7.2, 0, -7.6, 0.2), at(crate(0.6, 5), 7.4, 0.7, -7.6, -0.3));
  g.add(at(sandbags(5, 2, 7), 8.6, 0, -5.0, 0.1), at(ladder(2.6), 6.2, 0, -8.6, 0.2));
  // a toolbox and a fire extinguisher by the start
  const toolbox = M(rbox(0.6, 0.28, 0.3, 0.03), paint('#c44140'), { at: [3.2, 0.14, 2.2] });
  g.add(toolbox, M(rbox(0.5, 0.04, 0.26, 0.01), steel(0.3), { at: [3.2, 0.3, 2.2] }));
  g.add(M(cyl(0.11, 0.6, 16), paint('#d9342c'), { at: [-2.6, 0.3, 2.4] }), M(cyl(0.03, 0.12, 8), matte('#1c1b20'), { at: [-2.6, 0.66, 2.4] }));

  // ---- the sled ----
  const sled = makeSled({ kind: 'gee', seed: 3 });
  g.add(sled);
  const U = sled.userData, harness = U.harness;

  // ---- the dummy on its dolly (on the far side of the track, by the officer) ----
  const dolly = new THREE.Group();
  dolly.add(M(rbox(0.9, 0.08, 0.8, 0.02), paint('#5c6a48', { roughness: 0.5 }), { at: [0, 0.3, 0] }));
  for (const x of [-0.35, 0.35]) for (const z of [-0.3, 0.3]) dolly.add(M(new THREE.TorusGeometry(0.1, 0.045, 8, 14), matte('#1c1b20', 0.8), { at: [x, 0.13, z] }), M(cyl(0.05, 0.1, 10), steel(), { at: [x, 0.13, z], rot: [Math.PI / 2, 0, 0] }));
  dolly.add(M(rbox(0.06, 0.6, 0.5, 0.02), matte('#3d4652', 0.6), { at: [0, 0.95, -0.3], rot: [0, Math.PI / 2, 0] }));
  dolly.add(M(pipe([[-0.4, 0.34, -0.36], [-0.4, 1.1, -0.42], [0.4, 1.1, -0.42], [0.4, 0.34, -0.36]], 0.02, 8, 30), steel()));
  const dummy = makeDummy({ seated: true });
  dummy.position.y = 0.34;
  dolly.add(dummy);
  at(dolly, 2.45, 0, -2.55, 0.35);
  g.add(dolly);

  // ---- people ----
  // Stapp lives in the sled's group (sled space: the rail top is y = 0, the ground y = -RAIL)
  const stappA = makeStickman(STAPP);
  sled.add(stappA.g);
  const stapp = cast.add('stapp', stappA, { at: U.rider.at, yaw: U.rider.yaw, face: 'calm' });
  const tongue = (side) => (t) => U.fromRider(harness.tongue(side, harnessK(t)));
  const GRIP = { L: U.fromRider([0.42, U.rider.seat + 0.25, 0.33]), R: U.fromRider([-0.42, U.rider.seat + 0.25, 0.33]) };
  // flight 1: already seated; pulls both straps down onto the buckle, then takes the grips
  stapp.at(-10).sit({ seat: U.rider.seat, blend: 0 });
  stapp.at(B1[0] - 0.35).reach(tongue('L'), { hand: 'L', hold: B1[1] - B1[0] + 0.45 }).reach(tongue('R'), { hand: 'R', hold: B1[1] - B1[0] + 0.45 });
  stapp.at(B1[1] + 0.25).reach(GRIP.L, { hand: 'L', hold: CUT.s2 - B1[1] }).reach(GRIP.R, { hand: 'R', hold: CUT.s2 - B1[1] });
  stapp.at(0).lookAt(U.fromRider([0, U.rider.seat + 0.1, 0.4]), { dur: B1[1] + 0.1 });
  stapp.at(B1[1] + 0.2).lookAt([6, 2.2, 5.5], { dur: CUT.s2 - B1[1] }).face('stern');
  // flight 3: on the far side of the track beside the officer; he walks to the sled, climbs in and buckles up
  const G0 = -RAIL;
  stapp.at(CUT.s3 - 0.05).stand({ at: [4.75, G0, -2.85], yaw: -0.45, blend: 0 }).face('calm');
  stapp.at(CUT.s3).lookAt([3.9, 1.6, -1.6], { dur: W.pointed - CUT.s3 + 0.1 });
  stapp.at(W.pointed + 0.1).lookAt(() => dummy.userData.head, { dur: 1.2 });
  stapp.at(W.thats + 0.1).lookAt([3.9, 1.6, -1.4], { dur: WALK3 - W.thats });
  stapp.at(W.doctor2 - 0.55).shakeHead(1).face('stern');
  stapp.at(WALK3).walkTo(BOARD, { speed: 2.1, yaw: 0.2 }).then.climbTo(U.rider.at, { dur: 0.6, yaw: U.rider.yaw }).then.sit({ seat: U.rider.seat });
  stapp.at(B3[0] - 0.3).reach(tongue('L'), { hand: 'L', hold: B3[1] - B3[0] + 0.4 }).reach(tongue('R'), { hand: 'R', hold: B3[1] - B3[0] + 0.4 });
  stapp.at(B3[1] + 0.2).reach(GRIP.L, { hand: 'L' }).reach(GRIP.R, { hand: 'R' });
  stapp.at(B3[1] + 0.1).lookAt([30, 1.6, 0]);

  const officer = cast.add('officer', makeStickman(OFFICER), { at: [3.55, 0, -3.35], yaw: -0.15, face: 'stern' });
  officer.at(CUT.s3).lookAt([4.4, 1.6, -1.6], { dur: W.pointed - CUT.s3 });
  officer.at(W.pointed - 0.2).point(() => dummy.userData.head, { hand: 'R', hold: 1.7 }).lookAt(() => dummy.userData.head, { dur: 1.4 });
  officer.at(W.thats - 0.1).lookAt(() => stapp, { dur: WALK3 - W.thats + 0.8 }).face('smug').says(W.doctor2 - W.thats + 0.3);
  officer.at(W.thats + 0.2).point([1.2, 1.0, -0.2], { hand: 'L', hold: 1.1 });
  officer.at(WALK3 + 0.3).handsOnHips({ dur: 1.6 }).face('shock', 1.3);
  officer.at(W.aboard + 0.9).walkTo([-1.2, 0, -5.2], { speed: 1.6, yaw: 0.25 });

  const mech = cast.add('mech', makeStickman(MECH), { at: [2.75, 0, -1.55], yaw: -0.95, face: 'calm' });
  // flight 1: checks the straps, then a wave
  mech.at(0).lookAt(() => stapp, { dur: 3.5 });
  mech.at(0.3).point(U.fromRider([0, U.rider.seat + 0.1, 0.3]).map((v, i) => v + [0, RAIL, 0][i]), { hand: 'R', hold: 1.2 });
  mech.at(W.rocket).wave({ hand: 'L', dur: 1.3 }).face('happy');
  // flight 3: working on the rockets from the far side, then off the track to the blockhouse
  mech.at(CUT.s3 - 0.05).stand({ at: [-1.15, 0, -1.5], yaw: 0.15, blend: 0 }).face('calm');
  mech.at(CUT.s3).tap([-1.15, 1.0, -0.62], [CUT.s3 + 0.4, CUT.s3 + 0.9, CUT.s3 + 1.4, CUT.s3 + 1.9], { hand: 'R' }).lookAt([-1.15, 1.0, -0.6], { dur: 2.5 });
  mech.at(W.thats).lookAt(() => officer, { dur: 2 }).laugh(1.2);
  mech.at(W.aboard + 0.3).walkTo([-3.2, 0, -4.2], { speed: 1.7, yaw: 0.3 });

  // ---- effects ----
  const DUST = '#c9b89c';
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') {
    const p = e.who === 'stapp' ? [e.pos[0], e.pos[1] + RAIL, e.pos[2]] : e.pos;
    if (p[1] < 0.2) dust.burst(e.t, [p[0], p[1] + 0.04, p[2]], { count: 3, size: 0.26, color: DUST, life: 0.6, spread: 0.22, opacity: 0.32, seed: Math.round(e.t * 100) });
  }
  // the rockets: flames at every nozzle, a white smoke trail and dust thrown up off the bed
  const noz = U.nozzles;
  const fireAt = (n) => (t) => [sledX(t) + n[0], RAIL + n[1], n[2]];
  const flames = noz.map((n, i) => fire({ at: fireAt(n), size: 0.6, from: FIRE_T, to: CUT.s4 + 0.5, drift: [-6, 0], lick: 0.5, rise: 0.3, seed: i + 3, smoke: false, rate: 40 }));
  flames.forEach((f) => g.add(f.g));
  const trail = smoke({ at: (t) => [sledX(t) - 2.4, RAIL + 0.5, 0], rate: 40, life: 3.2, rise: 0.7, drift: [0.4, 0.3], size: [0.8, 5.2], color: ['#f4f0ec', '#c9c2c4'], opacity: 0.72, from: FIRE_T, to: CUT.s4 + 0.5, seed: 11, spread: 0.45 });
  const kick = smoke({ at: (t) => [sledX(t) - 1.2, 0.3, 0], rate: 22, life: 2.4, rise: 0.4, drift: [0, 0.6], size: [0.6, 3.6], color: ['#d8c6a6', '#bfae94'], opacity: 0.5, from: FIRE_T + 0.15, to: CUT.s4 + 0.5, seed: 12, spread: 0.6 });
  // a little vapour off the nozzles while the mechanic arms them (flight 1)
  const vapour = smoke({ at: [U.tail - 0.2, RAIL + 0.55, 0], rate: 5, life: 2.2, rise: 0.4, drift: [-0.3, 0.2], size: [0.2, 1.2], color: '#ece8ea', opacity: 0.35, from: W.rocket - 0.3, to: CUT.s2, seed: 13, soft: true });
  g.add(trail.g, kick.g, vapour.g);
  const stars = glint([
    { at: [U.rider.at[0] + 0.25, RAIL + U.rider.seat + 0.48, 0.0], size: 0.35, t0: B1[1] + 0.02, dur: 0.35 },
    { at: [1.9, RAIL + 0.5, 0.62], size: 0.5, t0: 2.6 },
    { at: (t) => [sledX(t) + 1.2, RAIL + 0.3, 0.84], size: 0.7, t0: W.again - 0.3 },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); flames.forEach((f) => f.update(t)); trail.update(t); kick.update(t); vapour.update(t); stars.update(t); });

  // ---- cameras ----
  const shots = [
    // ONE flight: close on the buckle as it shuts, then back and up to the rockets and the rails stretching away
    { name: 'muroc: he straps himself to a rocket sled', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 14,
      T: [CUT.s1, B1[1] + 0.05, W.rocket + 0.3, CUT.s2],
      pos: [[3.15, 2.0, 2.2], [3.35, 2.1, 2.5], [5.2, 2.8, 4.4], [6.6, 3.3, 6.0]],
      look: [[0.95, 1.6, 0.0], [0.9, 1.6, 0.05], [0.1, 1.3, 0.1], [-0.8, 1.15, 0.0]],
      fov: [31, 31, 32, 34], focusOn: [0.9, 1.7, 0.0], K: [50, 60, 80, 90], band: 0.04 },
    // ONE flight: across the track to the officer, the dummy and Stapp; he walks to the sled and climbs in; the camera
    // rises as the rockets fire and chases the sled down the track
    { name: 'muroc: that is what we put on the sled; he climbs aboard and rides', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: SUN_HI, shadow: 22,
      T: [CUT.s3, W.pointed + 0.4, W.thats + 0.8, WALK3 + 0.9, W.aboard + 1.1, B3[1], FIRE_T + 0.4, CUT.s4],
      pos: [[3.5, 1.7, 5.3], [3.1, 1.65, 4.9], [4.5, 1.75, 5.0], [3.9, 1.8, 4.7], [5.0, 2.3, 4.2], [6.0, 2.8, 5.0], [6.4, 3.0, 6.6], [7.4, 3.4, 7.6]],
      look: [[3.0, 1.2, -2.8], [2.9, 1.1, -2.9], [4.1, 1.35, -3.0], [2.6, 1.3, -1.8], [1.0, 1.5, -0.2], [0.6, 1.4, 0.0], [-0.2, 1.3, 0.0], [-0.6, 1.25, 0.0]],
      fov: [32, 31, 31, 32, 31, 32, 34, 34], focus: [8.1, 7.8, 8.0, 6.8, 5.8, 7.2, 9.0, 10.4], K: [80, 80, 80, 80, 80, 90, 100, 110], band: 0.04,
      // once the rockets fire the camera rides beside the sled
      adjust: (t, pos, look) => { const x = sledX(t); pos.x += x; look.x += x; } },
  ];
  const labels = [
    ['CALIFORNIA', { at: (t) => [sledX(t) + 1.3, 3.25, 0.4], from: W.california, to: CUT.s4 - 0.05, icon: 'dot', size: 0.06 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const f1 = t < CUT.s2, f3 = between(t, CUT.s3, CUT.s4);
      sled.position.set(sledX(t), RAIL, 0);
      harness.set(harnessK(t));
      dolly.visible = !f1;
      const show = { stapp: true, officer: f3, mech: true };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
