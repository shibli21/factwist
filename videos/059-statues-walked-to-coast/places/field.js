// 059 place: the TEST FIELD. The grey concrete copy (3 m) on a dirt track that runs along +z, eighteen people on three
// ropes tied round its head: seven on the left rope (+x), seven on the right (-x), four on the back rope (-z). The side
// teams pull in turns, the copy rocks onto one base edge, the other swings forward: it walks. Visits:
//   HOOK   CUT.s1     a low front three-quarter on the copy, tilted onto its left edge, the left team leaning back
//   REVEAL CUT.s9     one flight: the lean, the curved base, the two teams pulling side to side, the pivot and the step,
//                     the back rope, rock-step, and a rise to see the track behind (100 m)
//   LOOP   CUT.back   the closing shot flies into the hook's first pose; the place plays at t - LENGTH (its state just
//                     before frame 0), so the copy and its teams are where frame 0 has them
// The walk is gaitAt(tau) (props.js), a pure function of a walk clock tau that pauses in the reveal while the lean and
// the base are shown (the copy slows to a stop upright, then walks on). Everything is a pure function of t.
import * as THREE from 'three';
import { matte, mapped, paint, glow, steel } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pebbles, tufts, grassTex, tree, crate, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeCast, makeStickman } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import { CREW, moai, gaitAt, walkRig, sagRope, glowArrow, aimAt, glowLine, dirtTex, flag, cooler, ropeCoil, tripodLevel, rock, bush, terrain, smooth } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LENGTH = CUT.end;
const H = 3.0; // the copy's height
const GAIT = { P: 2.44, A: 0.1, Y: 0.24, hw: 0.2 * H };
const HALF = GAIT.P / 2, STEP = 2 * GAIT.hw * Math.sin(GAIT.Y), V = STEP / HALF; // m per rock-step, m/s
const SUN = sunAt(MOOD.GOLDEN, 75, 20); // a low warm sun from the right of the hook camera
const SUN2 = sunAt(MOOD.GOLDEN, 85, 24);

// the walk clock: real time, except that it slows to a stop upright (a zero crossing) for the lean and the base, and
// starts again on "two rope teams pull"
const D = 0.6, TA = 39.5 * HALF + D / 2, TB = W.two2 - 0.05;
const ramp = (x) => x * x * x - (x * x * x * x) / 2; // the integral of smoothstep
function lost(t) {
  if (t <= TA - D) return 0;
  if (t <= TA) return D * ramp((t - TA + D) / D);
  if (t <= TB) return D / 2 + (t - TA);
  if (t <= TB + D) { const x = (t - TB) / D; return D / 2 + (TB - TA) + D * (x - ramp(x)); }
  return D + (TB - TA);
}
export const tau = (t) => t - lost(t);

export function buildField() {
  const g = new THREE.Group(), timed = [];

  // ---- the land: grass, the dirt track, low hills ----
  const land = terrain([-160, -200, 160, 80], (x, z) => {
    const far = smooth(30, 120, Math.hypot(x * 0.8, z + 10));
    return far * (6 + 5 * Math.sin(x * 0.03 + 1) + 4 * Math.cos(z * 0.025)) - 0.02;
  }, { n: 140, col: (x, z, y) => (y > 6 ? '#6f8a46' : Math.sin(x * 0.11) + Math.cos(z * 0.13) > 0.7 ? '#86995a' : '#7d9450'), seed: 3 });
  g.add(land);
  g.add(M(new THREE.PlaneGeometry(4.6, 140), mapped(dirtTex(3, '#ad8a5e', [2, 60]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.012, -20], cast: false }));
  // worn step marks along the track, and the verges
  const r = rng(5);
  for (let z = -60; z < 50; z += 0.3) for (const s of [1, -1]) if (r() < 0.55) g.add(M(new THREE.CircleGeometry(0.12 + r() * 0.1, 8), matte('#8a6a48', 0.95), { rot: [-Math.PI / 2, 0, r() * 3], at: [s * (0.5 + r() * 0.2), 0.016, z], scale: [1.6, 1, 1], cast: false }));
  g.add(pebbles([-2.2, -60, 2.2, 50], 1400, 7, ['#7a6a5a', '#8a7a6a', '#6a5e52', '#9a8a76']));
  g.add(tufts([-30, -60, -2.4, 40], 2600, 5), tufts([2.4, -60, 30, 40], 2600, 6));
  // marker flags every 10 m with distance boards
  for (let z = -40, i = 0; z <= 40; z += 10, i++) {
    g.add(at(flag(i % 2 ? '#e0b04a' : '#e0453a', 1.3, i), 2.7, 0, z), at(flag(i % 2 ? '#e0b04a' : '#e0453a', 1.3, i + 9), -2.7, 0, z));
    const board = G(M(new THREE.PlaneGeometry(0.6, 0.36), mapped(signTex([`${z + 40} M`], { w: 256, h: 150 }), 0.7), { at: [0, 0.62, 0.03], cast: false }), M(rbox(0.66, 0.42, 0.04, 0.01), paint('#2f3f5a'), { at: [0, 0.62, 0] }), M(cyl(0.025, 0.5, 6), steel(), { at: [0, 0.25, 0] }));
    g.add(at(board, 3.3, 0, z + 0.4, -0.5));
  }
  // the crew's base on the right of the track: a canopy over a table, the water cooler, crates, coils, a tripod camera
  const base = new THREE.Group();
  base.position.set(7.5, 0, 6.5);
  base.rotation.y = -0.4;
  g.add(base);
  const canopyTex = signTex([''], { w: 256, h: 64, bg: '#f4efe2', border: null });
  for (const [x, z] of [[1.4, 1.2], [-1.4, 1.2], [1.4, -1.2], [-1.4, -1.2]]) base.add(M(cyl(0.03, 2.3, 8), steel(), { at: [x, 1.15, z] }));
  base.add(M(rbox(3.0, 0.08, 2.6, 0.02), paint('#2f6a8a'), { at: [0, 2.3, 0] }));
  for (let i = 0; i < 6; i++) base.add(M(new THREE.PlaneGeometry(0.5, 0.26), paint(i % 2 ? '#f4efe2' : '#2f6a8a', { side: THREE.DoubleSide }), { at: [-1.25 + i * 0.5, 2.15, 1.31], cast: false }));
  void canopyTex;
  base.add(M(rbox(1.6, 0.05, 0.7, 0.01), paint('#e9e2cf'), { at: [0, 0.74, 0] }));
  for (const [x, z] of [[0.7, 0.3], [-0.7, 0.3], [0.7, -0.3], [-0.7, -0.3]]) base.add(M(cyl(0.02, 0.74, 6), steel(), { at: [x, 0.37, z] }));
  base.add(at(cooler(), 1.2, 0, 0.6), at(crate(0.6, 3), -1.6, 0, 0.4, 0.3), at(crate(0.5, 4), -1.6, 0.6, 0.4, 0.1), at(ropeCoil(0.32), 0.3, 0, 1.6), at(ropeCoil(0.26), -0.5, 0, 1.8));
  for (let i = 0; i < 4; i++) base.add(M(cyl(0.04, 0.12, 12), paint(['#c44140', '#e0b04a', '#2f6a8a', '#3f8a5a'][i]), { at: [-0.5 + i * 0.22, 0.83, 0.1] }));
  const cam = tripodLevel();
  cam.add(M(rbox(0.28, 0.2, 0.18, 0.03), matte('#1d1c22', 0.5), { at: [0, 1.62, 0] }), M(cyl(0.07, 0.14, 14).rotateX(Math.PI / 2), matte('#2a2a30', 0.4), { at: [0, 1.62, 0.15] }));
  g.add(at(cam, 4.4, 0, 9.5, -0.6));
  const truck = makeCar({ color: '#c44140', kind: 'sedan' });
  g.add(at(truck, -10, 0, -16, 0.5));
  const truck2 = makeCar({ color: '#2f6a8a', kind: 'sedan' });
  g.add(at(truck2, 13, 0, -26, -0.3));
  // rocks, bushes and trees round the field for the middle and far layers
  const rr = rng(9);
  for (let i = 0; i < 26; i++) { const x = (rr() < 0.5 ? -1 : 1) * (6 + rr() * 26), z = -50 + rr() * 70; g.add(at(rock(0.3 + rr() * 0.7, 30 + i, ['#7a7480', '#8a8478', '#6a6470'][i % 3]), x, 0.1, z)); }
  for (let i = 0; i < 18; i++) { const x = (rr() < 0.5 ? -1 : 1) * (8 + rr() * 30), z = -60 + rr() * 60; g.add(at(bush(0.8 + rr() * 0.8, 50 + i), x, 0, z)); }
  for (let i = 0; i < 14; i++) { const x = (i % 2 ? -1 : 1) * (18 + rr() * 30), z = -70 + rr() * 60; g.add(at(tree(6 + rr() * 4, 70 + i), x, 0, z)); }

  // ---- the copy and its walk ----
  const model = moai({ h: H, copy: true, base: true, seed: 2 });
  const rig = walkRig(model, { lean: 0.1 });
  g.add(rig.g);
  const C = model.userData.collar;
  const gaitT = (t) => gaitAt(tau(t), GAIT);
  const avgZ = (t) => (tau(t) / HALF) * STEP;
  // the three ropes and where they end (with the last hauler, who moves with the copy's steady pace)
  const ROPES = {
    L: { from: 'L', end: [4.3, 0.95, -5.0], f: [0.42, 0.5, 0.58, 0.67, 0.76, 0.86, 0.97], team: [0, 1, 2, 3, 4, 5, 6], perp: [0.78, 0.62] },
    R: { from: 'R', end: [-4.3, 0.95, -5.0], f: [0.42, 0.5, 0.58, 0.67, 0.76, 0.86, 0.97], team: [7, 8, 9, 10, 11, 12, 13], perp: [-0.78, 0.62] },
    B: { from: 'B', end: [0, 0.95, -8.6], f: [0.52, 0.66, 0.8, 0.95], team: [14, 15, 16, 17], perp: [1, 0] },
  };
  const pull = { L: (t) => 0.5 + 0.5 * Math.cos((2 * Math.PI * tau(t)) / GAIT.P), R: (t) => 0.5 - 0.5 * Math.cos((2 * Math.PI * tau(t)) / GAIT.P), B: () => 0.75 };
  const sagOf = (k) => (t) => (k === 'B' ? 0.05 : 0.03 + 0.42 * Math.pow(1 - pull[k](t), 1.6));
  const ropeMeshes = {};
  let poseT = NaN;
  const poseAt = (t) => { if (t !== poseT) { rig.set(gaitT(t)); poseT = t; } };
  const headAt = (k, t) => { poseAt(t); return rig.toPlace(C[ROPES[k].from]); };
  const endAt = (k, t) => { const e = ROPES[k].end; return [e[0], e[1], e[2] + avgZ(t)]; };
  const ropePt = (k, t, f) => ropeMeshes[k].userData.point(headAt(k, t), endAt(k, t), sagOf(k)(t), f);
  for (const k of ['L', 'R', 'B']) { ropeMeshes[k] = sagRope(0.028, '#d6b77a', 12); g.add(ropeMeshes[k]); }

  // ---- the eighteen ----
  const cast = makeCast(g, { ground: () => 0 });
  const roles = [];
  const A0 = { L: [C.L[0], C.L[1], C.L[2] + 0.2], R: [C.R[0], C.R[1], C.R[2] + 0.2], B: [C.B[0], C.B[1], C.B[2] + 0.2] };
  for (const k of ['L', 'R', 'B']) {
    const R0 = ROPES[k];
    R0.f.forEach((f, j) => {
      const i = R0.team[j], e = R0.end;
      const px = A0[k][0] + (e[0] - A0[k][0]) * f + R0.perp[0] * 0.3, pz = A0[k][2] + (e[2] - A0[k][2]) * f + R0.perp[1] * 0.3;
      const yaw = Math.atan2(A0[k][0] - px, A0[k][2] - pz);
      // the rope is on this hauler's left (L) or right (R) side, seen from the body
      const lx = Math.cos(yaw) * (-R0.perp[0]) - Math.sin(yaw) * (-R0.perp[1]);
      const hand = lx >= 0 ? 'L' : 'R';
      const role = cast.add(`c${i}`, makeStickman(CREW[i]), { at: [px, 0, pz + avgZ(-3.4)], yaw, face: j === 0 ? 'stern' : 'calm' });
      const P = (t) => [px, 0, pz + avgZ(t)];
      // the hook and the loop: walking along from before -2.85 s to after 3.66 s
      role.at(-3.4).shuffleTo(P(4.4), { speed: V, yaw });
      // the reveal: from before the cut to the pause, then on from "two rope teams pull"
      role.at(46.6).stand({ at: P(46.6), yaw }).then.shuffleTo(P(TA), { speed: V, yaw });
      role.at(TB).shuffleTo(P(63.8), { speed: V, yaw });
      role.at(-20).haul((t) => ropePt(k, t, f), { hand, gap: 0.32, lean: k === 'B' ? 0.2 : 0.34, pull: pull[k] });
      roles.push({ role, k, j, i });
    });
  }
  // looks: they watch the copy's head; the front haulers grit their teeth on their team's pull
  for (const { role, k, j } of roles) {
    role.at(-10).lookAt((t) => headAt(k, t), { dur: 100 });
    if (j === 0 && k !== 'B') role.at(-10).face('angry');
  }

  // ---- the reveal overlays (they ride on the copy) ----
  const { hw, bf, bd } = model.userData;
  // the lean: the copy's own axis (cyan) against the true vertical (white), from the front edge it rocks on
  const axis = glowLine([[0, 0.05, bf * 0.9], [0, H * 1.08, bf * 0.9]], { r: 0.022, color: '#59d8ff', gain: 2.6 });
  model.add(axis);
  const vert = glowLine([[0, 0.05, bf * 0.9], [0, H * 1.08, bf * 0.9]], { r: 0.016, color: '#ffffff', gain: 1.6 });
  rig.g.add(vert);
  const fwdArrow = glowArrow(0.9, { r: 0.05, color: '#59d8ff' });
  aimAt(fwdArrow, [0, H * 0.86, 0.45], [0, -0.15, 1]);
  model.add(fwdArrow);
  // the curved front edge of the base, glowing gold
  const rim = [];
  for (let i = 0; i <= 30; i++) { const a = Math.PI * (i / 30); rim.push([Math.cos(a) * hw * 1.01, 0.05, -bd + Math.sin(a) * (bd + bf) * 1.01]); }
  const rimLine = glowLine(rim, { r: 0.03, color: '#ffd25a', gain: 3 });
  model.add(rimLine);
  // the pull arrows: out along each side rope from the head, while that team pulls
  const pullArrows = { L: glowArrow(1.3, { r: 0.06 }), R: glowArrow(1.3, { r: 0.06 }) };
  g.add(pullArrows.L, pullArrows.R);
  // the pivot: a glowing dot on the corner it stands on; and an arrow on the side that swings forward
  const dot = G(M(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 20), glow('#ff6b5a', 3), { cast: false }), M(new THREE.TorusGeometry(0.24, 0.025, 6, 24), glow('#ffd25a', 2.4), { rot: [Math.PI / 2, 0, 0], cast: false }));
  dot.traverse((o) => { o.userData.floats = true; o.userData.noOcclude = true; });
  rig.g.add(dot);
  const swing = glowArrow(0.9, { r: 0.055, color: '#7fe08a' });
  rig.g.add(swing);
  // the back rope lit up: it stops the tip
  const backGlow = sagRope(0.05, '#ffd25a', 12, glow('#ffd25a', 2.2));
  g.add(backGlow);
  const showFor = (t, a, b) => t >= a && t < b;

  // ---- dust: under each step of the base, and the haulers' feet ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.18, color: '#c2a47a', life: 0.5, spread: 0.18, opacity: 0.25, seed: Math.round(e.t * 100) });
  // the base lands at the end of every swing (u = 0.5): a puff at the corner that comes down
  const landTimes = [];
  for (let k = -4; k <= 4; k++) landTimes.push((k + 0.5) * HALF);
  for (let k = 38; k <= 53; k++) landTimes.push((k + 0.5) * HALF);
  const landings = [];
  for (const tw of landTimes) {
    // the real time at which the walk clock reaches tw
    let t = tw; for (let i = 0; i < 6; i++) t += tw - tau(t);
    if (t > CUT.s9 - 1 && tau(t) > TA - D / 2 - 0.01 && t < TB + D) continue; // (not while it stands still)
    const s = gaitAt(tw, GAIT), side = -s.side, zc = s.z;
    for (const zz of [0.25, -0.1]) dust.burst(t, [side * GAIT.hw * 0.9, 0.05, zc + zz], { count: 3, size: 0.3, color: '#c2a47a', life: 0.7, spread: 0.3, opacity: 0.35, seed: Math.round(t * 100) + (zz > 0 ? 1 : 2) });
    landings.push(t);
  }
  g.userData.landings = landings;

  // ---- the flights ----
  // ride along with the copy's steady pace, so it stays in the frame as it walks
  const ride = (dt = 0) => (t, pos, look) => { const dz = avgZ(t + dt); pos.z += dz; look.z += dz; };
  const open = {
    name: 'field: eighteen people, three ropes, and it walks', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 26, pace: 'push',
    T: [CUT.s1, W.ropes, CUT.s2],
    pos: [[2.1, 1.15, 7.9], [1.85, 1.2, 6.9], [1.7, 1.25, 6.3]],
    look: [[0.15, 1.9, -1.6], [0.12, 1.95, -1.5], [0.1, 2.0, -1.4]],
    fov: [50, 48, 47], focusOn: [0, 1.7, 0.2], K: 60, band: 0.04, adjust: ride(),
  };
  const az = (deg, d, y, lx = 0, ly = 1.6, lz = 0) => { const a = (deg * Math.PI) / 180; return [lx + Math.sin(a) * d, y, lz + Math.cos(a) * d]; };
  const reveal = {
    name: 'field reveal: the lean, the curved base, two teams, the pivot, the back rope, rock-step, 100 m', from: CUT.s9, to: CUT.back, in: 'cut', mood: SUN2, shadow: 30, pace: 'push',
    T: [CUT.s9, W.leans + 0.3, W.curved + 0.2, W.side + 0.1, W.lifts + 0.3, W.swings + 0.3, W.stops + 0.1, W.step + 0.2, W.hundred, CUT.back],
    pos: [az(60, 9.5, 2.2), az(57, 6.8, 2.0), az(52, 4.4, 0.9), az(42, 9.5, 2.6), az(38, 6.4, 1.5), az(35, 5.6, 1.2), az(31, 7.2, 2.8), az(27, 7.4, 2.3), az(22, 10.5, 5.0), az(20, 11.0, 5.3)],
    look: [[0, 1.6, -0.5], [0, 1.7, 0], [0, 0.6, 0.3], [-0.3, 1.2, -2.0], [0, 0.8, 0], [0, 0.7, 0.2], [0, 1.3, -2.2], [0, 1.4, -1.0], [0, 0.6, -8], [0, 0.5, -8.5]],
    fov: [44, 40, 42, 50, 46, 46, 48, 46, 50, 50], focusOn: [0, 1.4, 0], K: [60, 60, 50, 70, 55, 55, 70, 60, 80, 80], band: 0.04, adjust: ride(),
  };
  const back = loopBack(open, CUT.back, LENGTH, { lead: 0.5, name: 'loop: back to the eighteen and the copy, frame 0' });
  back.adjust = (t, pos, look) => { const dz = avgZ(t - LENGTH); pos.z += dz; look.z += dz; };
  const shots = [open, reveal, back];

  const head = (k) => (t) => { const p = headAt(k, t); return [p[0], p[1] + 0.5, p[2]]; };
  const labels = [
    ['18 PEOPLE', { at: (t) => [3.2, 1.6, -3.4 + avgZ(t)], from: W.people, to: CUT.s2 - 0.05, size: 0.05 }],
    ['3 ROPES', { at: (t) => [-1.0, 3.3, -1.0 + avgZ(t)], from: W.ropes, to: CUT.s2 - 0.05, size: 0.05 }],
    ['LEANS FORWARD', { at: (t) => [0.2, H + 0.35, 0.6 + avgZ(t)], from: W.leans, to: W.curved - 0.15, size: 0.05 }],
    ['CURVED FRONT EDGE', { at: (t) => [0, 0.5, bf + 0.6 + avgZ(t)], from: W.curved, to: W.two2 - 0.1, size: 0.05, rim: '#ffd25a' }],
    ['PULL', { at: (t) => endAt('L', t).map((v, i) => v + [0, 1.2, 0][i]), from: W.pull, to: W.each - 0.05, size: 0.05 }],
    ['PULL', { at: (t) => endAt('R', t).map((v, i) => v + [0, 1.2, 0][i]), from: W.pull + 0.6, to: W.each - 0.05, size: 0.05 }],
    ['ROCK', { at: (t) => [0, 0.9, avgZ(t) + 1.2], from: W.rock, to: W.swings - 0.1, size: 0.055, rim: '#ff6b5a' }],
    ['STEP', { at: (t) => [0, 0.9, avgZ(t) + 1.2], from: W.swings, to: W.a9 - 0.05, size: 0.055, rim: '#7fe08a' }],
    ['STOPS THE TIP', { at: (t) => endAt('B', t).map((v, i) => v + [0, 1.6, 2.2][i]), from: W.stops - 0.1, to: W.rock2 - 0.05, size: 0.05, rim: '#ffd25a', icon: 'tick' }],
    ['100 M', { at: (t) => [0, 1.0, avgZ(t) - 9], from: W.hundred, to: CUT.back - 0.05, size: 0.06 }],
    ['UNDER 1 HOUR', { at: (t) => [0, 0.2, avgZ(t) - 14], from: W.under, to: CUT.back - 0.05, size: 0.05 }],
  ];
  void head;

  return {
    g, cast, shots, labels, rig,
    update(gt) {
      const t = gt >= CUT.back ? gt - LENGTH : gt; // the loop shot shows this place just before frame 0
      poseT = NaN; poseAt(t);
      for (const k of ['L', 'R', 'B']) ropeMeshes[k].userData.set(headAt(k, t), endAt(k, t), sagOf(k)(t));
      // overlays, each on its words
      const s = gaitT(t);
      axis.visible = vert.visible = fwdArrow.visible = showFor(t, W.leans - 0.1, W.curved - 0.1);
      rimLine.visible = showFor(t, W.curved - 0.05, W.two2 + 0.3);
      for (const k of ['L', 'R']) {
        const a = pullArrows[k], p = pull[k](t), h = headAt(k, t), e = endAt(k, t), dir = [e[0] - h[0], e[1] - h[1], e[2] - h[2]];
        const n = Math.hypot(...dir), from = [h[0] + (dir[0] / n) * 0.5, h[1] + (dir[1] / n) * 0.5 + 0.25, h[2] + (dir[2] / n) * 0.5];
        aimAt(a, from, dir);
        a.visible = showFor(t, W.pull - 0.1, W.each) && p > 0.55;
        a.scale.setScalar(0.6 + 0.6 * p);
      }
      const onPivot = showFor(t, W.rock - 0.1, W.a9);
      dot.visible = onPivot && Math.abs(s.u) < 0.42;
      dot.position.set(s.side * GAIT.hw * 0.9, 0.03, 0.2);
      swing.visible = onPivot && t >= W.swings - 0.3 && Math.abs(s.u) < 0.42;
      aimAt(swing, [-s.side * GAIT.hw * 0.9, 0.35, -0.2], [0, 0, 1]);
      backGlow.visible = showFor(t, W.stops - 0.15, W.rock2 - 0.1);
      if (backGlow.visible) backGlow.userData.set(headAt('B', t), endAt('B', t), sagOf('B')(t));
      dust.update(t);
      cast.update(t);
    },
  };
}
