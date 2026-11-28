// 004 place: THE CROSSING, January 1830. Rocket draws a carriage of directors over the finished floating line on
// Chat Moss; a crowd on a plank stand cheers; the camera rides alongside, then rises to see the line run across the
// bog while the two costs come up (Giles's estimate, then what it really cost).
// The train runs along +x on the line at z = 0. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, plankTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { BOG } from './moss.js';
import { smoke, puffs, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { STEPHENSON, NAVVY, DIRECTOR, LOCAL } from '../crew.js';
import { bogGround, pools, heather, cotton, birch, farBelt, floatLine, peg, tarBarrel, turfStack, hut, signBoard, RAIL_Y } from '../bog.js';
import { makeRocket, makeCarriage } from '../rocket.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt({ ...BOG, hazeD: 0.0055, sat: 1.28 }, 115, 15);
const V = 4.3, X0 = -9.5; // m/s, and where the loco is at the cut (it enters the still frame from the left about 2 s in)
// Rocket rolls in and eases to a stop in front of the stand (x = 7.5, about 39.5 s), so it stays in the picture for the two sums
const T1 = 4.35, DEC = 0.8;
export const locoX = (t) => { const u = Math.min(t - CUT.s7, T1), d = Math.max(0, u - (T1 - DEC)); return X0 + V * (u - (d * d) / (2 * DEC)); };
const CAR = -5.55; // the carriage behind the tender

// A person riding on something: posed by hand every frame (they never walk), parented to the vehicle.
function rider(parent, look, pos, yaw, seated) {
  const a = makeStickman(look);
  a.g.position.set(...pos);
  a.g.rotation.y = yaw;
  parent.add(a.g);
  const s = a.spec, arm = s.armUp + s.armLo, shY = s.hipY + s.shoulder[1];
  return {
    a,
    pose(t, { face = 'happy', head = [0, 0, 0], wave = null, waveHand = 'R', handL = null, handR = null } = {}) {
      const p = a.rest();
      if (seated) {
        p.hip = seated - s.hipY;
        p.footL = [s.stance * 0.8, 0, s.legLen * 0.45]; p.footR = [-s.stance * 0.8, 0, s.legLen * 0.45];
        p.bowL = [0.15, 1, 0.6]; p.bowR = [-0.15, 1, 0.6];
      }
      p.head = head;
      p.face = face;
      if (handL) p.handL = handL;
      if (handR) p.handR = handR;
      if (wave !== null && wave > 0) {
        const sg = waveHand === 'L' ? 1 : -1, k = Math.min(1, wave);
        p['hand' + waveHand] = [sg * (s.shoulder[0] + arm * (0.42 + 0.2 * Math.sin(t * 11))) , shY + p.hip + arm * (0.15 + 0.6 * k), arm * 0.15];
        p['pole' + waveHand] = [sg, -0.4, -0.2];
      }
      p.blink = (Math.floor((t + pos[0]) / 3.1) * 3.1 - pos[0] + 0.7 < t && t < Math.floor((t + pos[0]) / 3.1) * 3.1 - pos[0] + 0.8) ? 1 : 0;
      p.time = t;
      a.setPose(p);
    },
  };
}

export function buildCrossing() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];

  // ---- the moss, the line, the drains either side ----
  const ground = bogGround(900, 600, 9);
  ground.position.set(20, 0, -80);
  g.add(ground);
  const belt = farBelt(380, 12);
  at(belt, 20, -1, -150);
  g.add(belt);
  const line = floatLine(220, { seed: 4 });
  line.position.x = -80;
  g.add(line);
  const drainMat = new THREE.MeshPhysicalMaterial({ color: '#232b2c', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6 });
  for (const s of [-1, 1]) {
    g.add(M(new THREE.PlaneGeometry(220, 0.55), drainMat, { rot: [-Math.PI / 2, 0, 0], at: [30, 0.01, s * 2.6], cast: false }));
    g.add(M(new THREE.PlaneGeometry(220, 0.8), matte('#3a2e24', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [30, 0.005, s * 2.6], cast: false }));
  }
  const keep = (x, z) => Math.abs(z) > 3.1 && !(x > -9 && x < 15 && z < -4 && z > -9.5);
  g.add(heather([-60, -60, 110, 30], 9000, 51, keep), cotton([-50, -40, 100, 24], 1400, 52, keep), pools([-60, -70, 110, 30], 60, 53, keep, [0.7, 3.4]));
  const r = rng(55);
  for (let i = 0; i < 30; i++) g.add(at(birch(3 + r() * 4, 60 + i), -60 + r() * 170, 0, -70 + r() * 50, r() * 6));
  for (let x = -40; x < 120; x += 12) g.add(M(rbox(0.14, 0.7, 0.14, 0.02), paint('#efe9dc', { roughness: 0.5 }), { at: [x, 0.35, 3.3] }));
  g.add(at(hut(14), -24, 0, -14, 0.3), at(turfStack(4, 15), -16, 0, -9, 0.2), at(tarBarrel(true), 18, 0, -4.2, 0.4), at(tarBarrel(), 19, 0, -4.6), at(tarBarrel(), 19.7, 0, -4.2));
  g.add(at(signBoard(['CHAT MOSS'], { w: 2.4, h: 0.8, post: 1.5 }), 26, 0, -5.5, 0.2));
  for (let i = 0; i < 6; i++) g.add(at(peg(i % 2 ? '#c44140' : '#e3b23a'), 30 + i * 4, 0, 3.6));
  // the stand: a plank deck behind the far drain, poles with bunting
  g.add(M(rbox(22, 0.12, 4.6, 0.03), mapped(plankTex('#9a7a52', 61, 12, [1, 1]), 0.85), { at: [3, 0.06, -6.8] }));
  const poles = [-7.5, -0.5, 6.5, 13.5];
  for (const x of poles) g.add(M(cyl(0.06, 3.4, 8), matte('#6a4e38', 0.85), { at: [x, 1.7, -4.7] }), M(new THREE.SphereGeometry(0.09, 10, 8), brass(0.2), { at: [x, 3.45, -4.7] }));
  const flagCols = ['#c44140', '#f0b83a', '#efe9dc', '#2f5d8a'];
  for (let k = 0; k < poles.length - 1; k++) {
    const a = poles[k], b = poles[k + 1], n = 9;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, x = a + (b - a) * u, y = 3.3 - 0.55 * Math.sin(Math.PI * u);
      const f = new THREE.Shape(); f.moveTo(-0.17, 0); f.lineTo(0.17, 0); f.lineTo(0, -0.34); f.closePath();
      g.add(M(new THREE.ShapeGeometry(f), matte(flagCols[(i + k) % 4], 0.7, { side: THREE.DoubleSide }), { at: [x, y, -4.7], cast: false }));
    }
  }
  // the crowd on the stand
  const crowdLooks = [DIRECTOR[0], LOCAL[0], NAVVY[1], DIRECTOR[2], LOCAL[1], NAVVY[3], DIRECTOR[3], NAVVY[0]];
  const crowd = crowdLooks.map((lk, i) => add('c' + i, lk, { at: [-5.5 + i * 2.1 + (i % 2) * 0.3, 0.12, -5.6 - (i % 3) * 0.7], yaw: 0.1 * (i % 3), face: 'happy' }));
  crowd.forEach((c, i) => {
    const pass = CUT.s7 + (c.root0.x - X0 + 0.5) / V; // when the loco passes this person
    c.at(CUT.s7 - 1).lookAt((t) => [locoX(t), 1.8, 0]);
    if (i % 3 === 1) c.at(pass - 0.6).wave({ hand: 'R', dur: 2.2 }); else c.at(pass - 0.3 + (i % 2) * 0.2).cheer(1.8);
  });

  // ---- the train ----
  const loco = makeRocket();
  const coach = makeCarriage();
  const train = new THREE.Group();
  train.add(loco);
  coach.position.x = CAR;
  train.add(coach);
  train.position.y = RAIL_Y;
  g.add(train);
  const LU = loco.userData;
  const steph = rider(loco, STEPHENSON, [LU.foot[0] + 0.1, LU.foot[1], 0.32], 0.15, 0);
  const driver = rider(loco, { ...NAVVY[2], scarf: '#c44140' }, [LU.foot[0] - 0.12, LU.foot[1], -0.3], Math.PI / 2, 0);
  const seats = coach.userData.seats;
  const riders = [0, 1, 2, 3].map((i) => rider(coach, DIRECTOR[i], [seats[i][0], 0.66, seats[i][2]], (i < 2 ? 1 : -1) * Math.PI / 2 * 0.55 + (i % 2 ? 0 : 0), 0.33));
  timed.push((t) => {
    const x = locoX(t);
    train.position.x = x;
    const run = x - X0 + 40;
    LU.roll(run);
    coach.userData.roll(run);
    const k = Math.max(0, Math.min(1, (t - (W.rocket - 0.1)) / 0.25)) * (t < 40.07 ? 1 : Math.max(0, 1 - (t - 40.07) / 0.3));
    steph.pose(t, { face: t > W.rocket - 0.1 ? 'laugh' : 'happy', head: [0.35, -0.05, 0], wave: k, waveHand: 'L' });
    driver.pose(t, { face: 'stern', head: [-0.25, 0, 0], handR: [-0.1, 1.05, 0.5], handL: [0.12, 1.0, 0.45] });
    riders.forEach((rd, i) => rd.pose(t, { face: t > W.across - 0.3 ? 'laugh' : 'happy', head: [(i < 2 ? -0.75 : 0.75), -0.05, 0], wave: i === 1 || i === 3 ? Math.max(0, Math.min(1, (t - W.across + 0.4 + i * 0.1) / 0.3)) : 0, waveHand: i < 2 ? 'R' : 'L' }));
  });

  // ---- effects: chimney smoke trailing back, safety-valve steam, glints on the brass ----
  const chim = smoke({ at: (b) => [locoX(b) + LU.chimney[0], RAIL_Y + LU.chimney[1], 0], rate: 16, life: 3.2, rise: 0.7, drift: [-0.6, -0.4], size: [0.35, 2.6], grow: 0.55, color: ['#f1ede8', '#b8b1ba'], opacity: 0.62, from: CUT.s7 - 4, seed: 8 });
  const valve = smoke({ at: (b) => [locoX(b) + LU.valve[0], RAIL_Y + LU.valve[1], 0], rate: 10, life: 0.9, rise: 1.4, drift: [-0.4, 0], size: [0.1, 0.7], soft: true, color: '#ffffff', opacity: 0.45, from: CUT.s7 - 2, seed: 9 });
  const stars = glint([
    { at: (t) => [locoX(t) - 0.42, RAIL_Y + 1.95, 0.12], size: 0.7, t0: 35.88, every: 1.9 },
    { at: (t) => [locoX(t) + 0.12, RAIL_Y + 1.6, 0.46], size: 0.5, t0: 37.47, every: 2.3 },
    { at: (t) => [locoX(t) + 0.75, RAIL_Y + 0.62, 0.72], size: 0.45, t0: 38.36, every: 2.7 },
  ]);
  const puff = puffs();
  for (let k = 0; k < 22; k++) { const t0 = CUT.s7 + k * 0.38; puff.burst(t0, [locoX(t0) + 0.2, RAIL_Y + 0.9, (k % 2 ? 1 : -1) * 0.95], { count: 2, size: 0.35, color: '#ffffff', life: 0.7, spread: 0.3, opacity: 0.4, rise: 0.4, seed: 70 + k }); }
  g.add(chim.g, valve.g, stars.g, puff.g);
  timed.push((t) => { chim.update(t); valve.update(t); stars.update(t); puff.update(t); });

  // ---- the flight: rides with the train (adjust adds its x), then rises over the moss ----
  const shots = [
    { name: 'crossing: January 1830, Rocket rolls straight across; 270,000 said, 28,000 spent', from: CUT.s7, to: CUT.s8, in: 'flash', mood: SUN, shadow: 22,
      // the camera stays by the line and pushes in; Rocket crosses the still frame (it is not chased), then the camera lifts to the two sums
      T: [CUT.s7, W.rocket + 0.2, 40.07, W.n28, CUT.s8],
      pos: [[3.2, 1.35, 8.6], [3.4, 1.4, 6.6], [4.6, 1.6, 7.0], [7.0, 3.0, 9.0], [7.2, 3.2, 8.4]],
      look: [[3.0, 1.6, 0], [3.0, 1.6, 0], [5.0, 1.7, 0], [6.8, 2.4, -1], [7.0, 2.4, -1]],
      fov: [36, 36, 44, 42, 42], focus: [8.6, 6.6, 7.0, 9.5, 8.8], K: [90, 100, 110, 70, 70], pace: 'push', band: 0.04 },
  ];
  const labels = [
    ['JANUARY 1830', { at: [3.0, RAIL_Y + 3.1, 0], from: W.january, to: W.rocket - 0.1, size: 0.06 }],
    ['ROCKET', { at: (t) => [locoX(t) + 0.2, RAIL_Y + 2.5, 0.4], from: W.rocket, to: W.across - 0.2, size: 0.062, icon: 'tri' }],
    ['GILES: £270,000', { at: [6.3, 3.9, -1.5], from: W.n270, to: W.n28 - 0.1, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['ACTUAL: £28,000', { at: [7.7, 3.2, -1.5], from: W.n28, to: CUT.s8 - 0.05, size: 0.064, icon: 'tick', rim: '#49d67c' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
