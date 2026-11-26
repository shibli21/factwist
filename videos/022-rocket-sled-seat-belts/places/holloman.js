// 022 place: the HOLLOMAN TRACK, New Mexico, December 1954, a clear winter day. Sonic Wind No. 1 starts at x = 0 and
// runs +x; the water brake trough lies at the far end.
//   flight 5 (CUT.s5)  the officer watches from the blockhouse; Stapp buckles up again; the nine rockets fire; the camera
//                      rides beside the sled to 632 mph; the scoop hits the water and it stops in under a second and a
//                      half; Stapp is still in his seat, his eyes shut: for a while he cannot see
// The camera rides with the sled (adjust), so the flight is written relative to it. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, steel, mapped, glow } from '@kit/toy/mat.js';
import { M, at, rbox, cyl, signTex, ladder, lampPole, windsock, poleLine, drum, crate, sandbags } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, fire, glint, sparks } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { RAIL, desertGround, track, trough, range, shrubs, stones, yucca, blockhouse, distanceBoard, cameraTower, barrier, rocketCart } from '../desert.js';
import { makeSled } from '../sled.js';
import { STAPP_54, OFFICER, MECH } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;

// a cold clear December day: a lower sun than noon, a deep blue sky, crisp white sand
const WINTER = {
  ...MOOD.DAY, sun: '#fff0dc', sunI: 2.6, top: '#4f86c8', hor: '#d9e6f0', gnd: '#7a7468', glow: 1.3, disc: 22, envI: 1.0,
  haze: '#cfdbe6', hazeD: 0.0045, charTint: '#fffaf2', charShadow: [0.64, 0.66, 0.76], bloom: 0.42, exposure: 0.94, sat: 1.12,
};
const SUN_A = sunAt(WINTER, 118, 28);

// the run: rockets from FIRE to the brake, then the water brake stops it in 1.4 s
const B5 = [W.buckle - 0.1, W.buckle + 0.55]; // he buckles up again
const FIRE = W.five - 0.12;
const TB = W.stopped2 - 0.2; // the scoop hits the water
const VMAX = 70, BURN = TB - FIRE, ACC = VMAX / BURN, STOP = 1.4, DEC = VMAX / STOP;
const XB = 0.5 * ACC * BURN * BURN; // where the brake begins
export const XEND = XB + VMAX * STOP - 0.5 * DEC * STOP * STOP;
export const sledX = (t) => {
  if (t < FIRE) return 0;
  if (t < TB) return 0.5 * ACC * (t - FIRE) ** 2;
  const s = Math.min(t - TB, STOP);
  return XB + VMAX * s - 0.5 * DEC * s * s;
};
// the camera is carried a little past the stop and settles back: the jolt on screen
const over = (t) => (t < TB ? 0 : 5 * (t - TB) * Math.exp(-2.2 * (t - TB)));
// his eyes after the stop: shut, a squeeze open now and then, shut again
const SHUT = ['closed', 'worried', 'flat'];
const BLINKS = [[TB + 0.5, SHUT], [W.still + 0.05, ['half', 'worried', 'flat']], [W.still + 0.25, SHUT], [W.while - 0.15, ['wide', 'worried', 'wavy']], [W.while + 0.05, SHUT], [W.see - 0.05, ['half', 'worried', 'wavy']], [W.see + 0.12, SHUT]];

export function buildHolloman() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const timed = [];

  // ---- ground, track, far layers ----
  g.add(desertGround({ base: '#cdbfa4', seed: 7, x0: -300, x1: 700, z0: -420, z1: 420 }));
  g.add(track(-30, 320, { seed: 6 }));
  g.add(at(trough(XB - 2, XEND + 14), 0, 0, 0));
  g.add(range({ x0: -300, x1: 700, z: 300, h: 120, seed: 11, colors: ['#7f87a8', '#6f789c', '#8a90ae'], n: 16, snow: true }));
  g.add(range({ x0: -300, x1: 700, z: -320, h: 60, seed: 12, colors: ['#9b93ad', '#8d86a2', '#a59eb5'], n: 20 }));
  // low white dunes in the middle distance
  const dune = new THREE.MeshStandardMaterial({ color: '#efe9de', roughness: 1 });
  [[20, 40, 18, 2.4], [70, 55, 24, 3.0], [130, 42, 20, 2.2], [190, 60, 26, 3.4], [-30, 50, 20, 2.6], [250, 46, 22, 2.8], [100, -48, 22, 2.4], [40, -60, 26, 3.0], [170, -55, 20, 2.6]].forEach(([x, z, r, h]) => g.add(M(new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), dune, { at: [x, 0, z], scale: [r, h, r * 0.55], cast: false })));
  g.add(shrubs([-60, -60, 320, 60], 2400, 8, ['#8a9a62', '#9aa46c', '#7a8a56', '#b0aa78']), stones([-20, -14, 220, 14], 2200, 9, ['#cfc8ba', '#bdb5a6', '#e0d9cc', '#a89f92']));
  for (let i = 0; i < 26; i++) g.add(at(yucca(0.8 + (i % 3) * 0.2, 20 + i), -10 + i * 9.5 + (i % 2) * 3, 0, i % 2 ? 6.5 + (i % 5) : -6.5 - (i % 4)));
  g.add(at(blockhouse({ w: 8, d: 5, h: 3, seed: 6, door: '#c44140' }), -3.2, 0, -12.6, 0.15));
  // a sign board by the blockhouse, small enough to read in a tall frame
  const board = new THREE.Group();
  for (const x of [-1.0, 1.0]) board.add(M(cyl(0.06, 2.6, 8), matte('#5a4638', 0.9), { at: [x, 1.3, 0] }));
  board.add(M(rbox(2.5, 0.95, 0.06, 0.02), matte('#2a2430', 0.6), { at: [0, 2.2, 0] }), M(new THREE.PlaneGeometry(2.4, 0.86), mapped(signTex(['HOLLOMAN AFB', 'NEW MEXICO'], { w: 640, h: 230 }), 0.7), { at: [0, 2.2, 0.035], cast: false }));
  g.add(at(board, -2.6, 0, -9.2, 0.55));
  g.add(at(windsock(6), 4, 0, -14, 0.4), at(lampPole(5, false), 2.5, 0, -9.5, 0.3));
  g.add(poleLine([-60, 0, 20], [300, 0, 20], 18, 6.5), poleLine([-60, 0, -22], [300, 0, -22], 18, 6.5));
  for (let i = 1; i <= 8; i++) g.add(at(distanceBoard(`${i * 500} FT`, i), i * 22, 0, -3.4, Math.PI));
  for (let i = 0; i < 6; i++) g.add(at(cameraTower(3.0 + (i % 2) * 0.6), 12 + i * 32, 0, 6.5, Math.PI));
  g.add(at(barrier(3.0), XEND + 16, 0, 0, Math.PI / 2), at(barrier(3.0), XEND + 16.5, 0, 3.2, Math.PI / 2));
  g.add(at(rocketCart(3, 4), -5.5, 0, -4.8, -0.3), at(drum('#c44140'), 1.0, 0, -9.0), at(drum('#1981a0'), 1.6, 0, -8.7), at(crate(0.7, 21), -6.8, 0, -8.6, 0.3), at(sandbags(6, 2, 22), 6.5, 0, -6.2, -0.2), at(ladder(2.4), -1.2, 0, -10.2, 0.2));
  // a water tank on legs beside the brake section, with a hose to the trough
  const tank = new THREE.Group();
  tank.add(M(cyl(1.4, 2.2, 28), paint('#c9ccd0', { roughness: 0.3 }), { at: [0, 4.2, 0] }), M(new THREE.ConeGeometry(1.5, 0.6, 28), paint('#8a9096', { roughness: 0.4 }), { at: [0, 5.6, 0] }));
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) tank.add(M(cyl(0.07, 3.1, 8), steel(0.35), { at: [x * 0.9, 1.55, z * 0.9] }));
  tank.add(M(new THREE.PlaneGeometry(1.6, 0.5), mapped(signTex2('WATER'), 0.6), { at: [0, 4.2, 1.405], cast: false }));
  at(tank, XB + 18, 0, -8);
  g.add(tank);

  // ---- the sled ----
  const sled = makeSled({ kind: 'sonic', seed: 9 });
  g.add(sled);
  const U = sled.userData, harness = U.harness;
  const harnessK = (t) => Math.min(1, Math.max(0, (t - B5[0]) / (B5[1] - B5[0])));

  // ---- people ----
  const stappA = makeStickman(STAPP_54);
  sled.add(stappA.g);
  const stapp = cast.add('stapp', stappA, { at: U.rider.at, yaw: U.rider.yaw, face: 'calm' });
  const tongue = (side) => (t) => U.fromRider(harness.tongue(side, harnessK(t)));
  const GRIP = { L: U.fromRider([0.42, U.rider.seat + 0.25, 0.33]), R: U.fromRider([-0.42, U.rider.seat + 0.25, 0.33]) };
  stapp.at(-10).sit({ seat: U.rider.seat, blend: 0 });
  stapp.at(CUT.s5).lookAt([-6, 1.0, -8], { dur: B5[0] - CUT.s5 - 0.3 });
  stapp.at(B5[0] - 0.35).reach(tongue('L'), { hand: 'L', hold: B5[1] - B5[0] + 0.45 }).reach(tongue('R'), { hand: 'R', hold: B5[1] - B5[0] + 0.45 }).lookAt(U.fromRider([0, U.rider.seat + 0.1, 0.4]), { dur: B5[1] - B5[0] + 0.4 }).face('stern');
  stapp.at(B5[1] + 0.2).reach(GRIP.L, { hand: 'L', hold: W.while - B5[1] - 0.2 }).reach(GRIP.R, { hand: 'R' });
  stapp.at(B5[1] + 0.25).lookAt([40, 1.6, 0], { dur: TB - B5[1] + 0.4 });
  stapp.at(FIRE + 0.1).face('angry');
  stapp.at(TB).nod(1).face('shock');
  for (const [t0, f] of BLINKS) stapp.at(t0).face(f);
  stapp.at(W.still - 0.2).lookAt([5, 0.6, -2.5], { dur: 1.2 });
  stapp.at(W.seat2 - 0.1).lookAt([4, 1.6, 2.5], { dur: 1.0 });
  // one hand comes up in front of his eyes and wavers: he cannot see it
  const wave = (t) => U.fromRider([0.06 + 0.07 * Math.sin((t - W.while) * 7), U.rider.seat + 0.72, 0.36]);
  stapp.at(W.while - 0.25).reach(wave, { hand: 'L', grip: false, hold: CUT.s6 - W.while + 0.5 });
  stapp.at(W.while).lookAt([3, 2.2, 0.4], { dur: CUT.s6 - W.while });

  const officer = cast.add('officer', makeStickman(OFFICER), { at: [-1.4, 0, -7.7], yaw: 0.7, face: 'stern' });
  officer.at(CUT.s5).handsOnHips().lookAt(() => stapp);
  officer.at(W.watched - 0.2).nod(1);
  officer.at(B5[1]).face('worried');
  const crew = cast.add('crew', makeStickman(MECH), { at: [2.3, 0, -1.5], yaw: -0.9, face: 'calm' });
  crew.at(CUT.s5).lookAt(() => stapp, { dur: 2.0 });
  crew.at(W.watched - 0.1).walkTo([5.6, 0, -7.2], { speed: 1.9, yaw: -0.6 });
  crew.at(W.watched + 3.0).lookAt(() => stapp);

  // ---- effects ----
  const dust = puffs(), drops = sparks({ gain: 3 });
  g.add(dust.g, drops.g);
  for (const e of cast.events()) if (e.kind === 'step' && e.who !== 'stapp') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 3, size: 0.24, color: '#e2dccf', life: 0.55, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  const fireAt = (n) => (t) => [sledX(t) + n[0], RAIL + n[1], n[2]];
  const flames = U.nozzles.map((n, i) => fire({ at: fireAt(n), size: 0.75, from: FIRE, to: TB - 0.05, drift: [-8, 0], lick: 0.6, rise: 0.2, seed: 30 + i, smoke: false, rate: 60, life: 0.3 }));
  flames.forEach((f) => g.add(f.g));
  const trail = smoke({ at: (t) => [sledX(t) + U.tail - 0.6, RAIL + 0.8, 0], rate: 46, life: 3.6, rise: 0.8, drift: [0.3, -0.4], size: [0.9, 6.0], color: ['#d8d0cc', '#8e868c'], opacity: 0.85, from: FIRE, to: TB, seed: 31, spread: 0.45 });
  const kick = smoke({ at: (t) => [sledX(t) - 1.0, 0.3, 0], rate: 26, life: 2.6, rise: 0.4, drift: [0, -0.5], size: [0.7, 4.2], color: ['#c2b296', '#a89a82'], opacity: 0.55, from: FIRE + 0.2, to: TB, seed: 32, spread: 0.6 });
  // the water brake: spray thrown up and forward from the scoop, a cloud of mist that hangs after the stop
  const scoopAt = (t) => [sledX(t) + U.scoop[0], RAIL + 0.1, 0];
  const spray = smoke({ at: scoopAt, rate: 60, life: 1.5, rise: 3.0, drift: [3.0, 0.0], size: [0.5, 3.0], color: ['#ffffff', '#bfe0ee'], opacity: 0.62, from: TB, to: TB + STOP, seed: 33, spread: 0.7, soft: false });
  const mist = smoke({ at: [XEND + 2.5, RAIL + 1.2, 2.0], rate: 6, life: 5, rise: 0.35, drift: [0.4, 0.5], size: [1.2, 3.2], color: ['#f4f8fa', '#dfe8ee'], opacity: 0.22, from: TB + STOP - 0.3, to: CUT.s6 + 1, seed: 34, soft: true });
  g.add(trail.g, kick.g, spray.g, mist.g);
  dust.burst(TB, [XB + U.scoop[0], RAIL + 0.6, 0], { count: 12, size: 2.2, color: ['#ffffff', '#cfe6f0'], life: 1.4, spread: 2.2, rise: 1.6, drift: [8, 0, 0], opacity: 0.85, seed: 35 });
  for (let k = 0; k < 7; k++) drops.burst(TB + k * 0.18, [sledX(TB + k * 0.18) + U.scoop[0], RAIL + 0.3, 0], { count: 26, speed: 9, life: 0.9, gravity: 9.8, color: ['#ffffff', '#a9d8ee'], streak: 0.06, width: 0.03, dir: [0.6, 1, 0], cone: 0.8, drift: [VMAX * (1 - (k * 0.18) / STOP) * 0.6, 0, 0], seed: 40 + k });
  const stars = glint([
    { at: [U.rider.at[0] + 0.25, RAIL + U.rider.seat + 0.48, 0], size: 0.32, t0: B5[1] + 0.02, dur: 0.35 },
    { at: (t) => [sledX(t) + 1.6, RAIL + 0.55, -0.8], size: 0.8, t0: W.thirtyTwo + 0.1 },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); drops.update(t); flames.forEach((f) => f.update(t)); trail.update(t); kick.update(t); spray.update(t); mist.update(t); stars.update(t); });

  // ---- the camera: positions relative to the sled (which stands at x = 0 until it fires) ----
  const R = U.rider.at, HY = RAIL + R[1] + U.rider.seat + 0.74; // the rider's head height
  const shots = [
    { name: 'holloman: 1954, he buckles up again; 632 mph; the stop; he cannot see', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: SUN_A, shadow: 26, hazeD: 0.0045,
      T: [CUT.s5, W.newMexico + 0.2, W.watched + 0.1, W.buckle + 0.3, FIRE + 0.1, FIRE + 1.0, W.thirtyTwo, TB, TB + 0.6, W.stapp3 + 0.2, W.while, CUT.s6],
      pos: [[1.4, 1.75, -2.6], [1.0, 1.8, -3.0], [3.3, 2.2, -2.9], [2.9, 2.15, -1.55], [3.6, 2.4, -3.4], [5.0, 2.6, -6.4], [4.8, 2.6, -6.8], [4.2, 2.6, -7.2], [4.4, 2.7, -7.0], [3.6, 2.4, -2.6], [3.15, 2.3, -1.65], [3.0, 2.28, -1.5]],
      look: [[-1.3, 1.5, -7.6], [-1.6, 1.6, -8.4], [1.0, 1.75, 0.0], [1.0, HY - 0.25, 0.0], [0.4, 1.5, 0.0], [-0.25, 1.4, 0.0], [-0.2, 1.4, 0.0], [0.4, 1.4, 0.0], [0.7, 1.5, 0.0], [1.0, HY - 0.1, 0.0], [1.0, HY - 0.05, 0.0], [1.0, HY - 0.05, 0.0]],
      fov: [32, 33, 31, 29, 34, 40, 40, 37, 34, 30, 29, 29], focus: [6.0, 6.8, 3.6, 2.1, 4.4, 7.6, 7.5, 7.6, 7.4, 3.6, 2.7, 2.55], K: [70, 80, 60, 50, 80, 110, 110, 100, 90, 60, 55, 55], band: 0.05,
      adjust: (t, pos, look) => { const x = sledX(t) + over(t); pos.x += x; look.x += x; } },
  ];
  const labels = [
    ['DECEMBER 1954', { at: [-2.4, 3.6, -9.0], from: W.december, to: W.watched - 0.2, size: 0.055 }],
    ['NEW MEXICO', { at: [-2.4, 3.05, -9.0], from: W.newMexico, to: W.watched - 0.2, icon: 'dot', size: 0.05 }],
    ['632 MPH', { at: (t) => [sledX(t) + 0.6, RAIL + 2.6, 0], from: W.thirtyTwo, to: TB - 0.05, rim: '#ffb84a', size: 0.075 }],
    ['UNDER 1.5 SECONDS', { at: (t) => [sledX(t) + 0.8, RAIL + 2.7, 0], from: W.under, to: W.stapp3 - 0.1, icon: 'x', rim: '#ff6b5a', size: 0.055 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      sled.position.set(sledX(t), RAIL, 0);
      harness.set(harnessK(t));
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}

function signTex2(text) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 80;
  const x = c.getContext('2d');
  x.fillStyle = '#c9ccd0'; x.fillRect(0, 0, 256, 80);
  x.fillStyle = '#2a3a6a'; x.font = '800 54px Poppins, "Arial Black", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 128, 44);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
