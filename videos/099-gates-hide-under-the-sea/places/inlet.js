// 099 place: THE INLET. One harbour mouth into the lagoon: 68 m of water between two harbour banks, ships going in and out.
// One flight (timing.json CUT.inlet, 15.25 to 23.24):
//   "But Venice needs its harbour open, because ships come in every day": a ferry and a container ship pass through the mouth
//   "so you can't build a wall": a red x-ray wall rises across the channel, the ferry brakes in front of it; NO WALL
//   "So you build gates that lie flat on the seabed, out of sight": the gate wall vanishes, and a row of steel gates drops
//   into place on the seabed, one after another, under the water; the ferry sails on over them
import * as THREE from 'three';
import { paint, matte, iron, glass, mapped } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { xray } from '@kit/toy/labels.js';
import { sm, back, makeShip, makeGateRow, makeLandBlock, dressLand, makeBricola, makeLighthouse, rocks, GW, GL, GT, PITCH } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const day = (az, el, hazeD = 0.0013) => ({ ...sunAt(MOOD.DAY, az, el), sunI: 2.7, haze: '#d4e3ee', gnd: '#bcd3e2', hazeD });
const SEA = 0.25, BED = -5, N = 18, X0 = -(N - 1) * PITCH / 2;
const T_WALL = W.wall - 0.55, T_WALL_OFF = W.gates - 0.35;

// the ferry: runs in at 11 m/s, brakes in front of the ghost wall (it stops at z = 31), then creeps on over the gates
function ferryZ(t) {
  const t0 = CUT.inlet, tb = W.wall - 1.0, tstop = tb + 1.3, tgo = W.gates - 0.1;
  const v = 11, a = v / 1.3, zStop = 31.5, zb = zStop + v * 1.3 / 2;
  if (t < tb) return zb + v * (tb - t) + 0; // before braking: moving at 11 m/s toward -z
  if (t < tstop) { const s = t - tb; return zb - (v * s - 0.5 * a * s * s); }
  if (t < tgo) return zStop;
  const s = t - tgo; return zStop - Math.min(6, 2.4 * s) * s * 0.5 - Math.max(0, s - 2.5) * 0; // eases away from rest
}

export function buildInlet() {
  const g = new THREE.Group(), timed = [];
  // seabed, the sill the gates lie on, the sea, the land on both sides
  g.add(M(new THREE.PlaneGeometry(3000, 3000), matte('#86bdb0', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, BED - 0.02, 0], cast: false }));
  g.add(M(new THREE.BoxGeometry(2 * Math.abs(X0) + 4, 0.3, 17), matte('#a9a594', 0.85), { at: [0, BED + 0.12, 4.5] }));
  g.add(rocks([-36, -6, 36, 16], 240, 3, BED, 0.8, ['#a29c8b', '#8b8678', '#b3ad9a']));
  const sea = makeSea({ size: 3000, swell: 60, ripple: 26, color: '#2a97b8', chop: 0.14, patches: 0.0, rough: 0.08, env: 1.0, flow: [[0.004, 0.011], [-0.012, 0.02]] });
  sea.mat.transparent = true; sea.mat.opacity = 0.58; sea.mat.depthWrite = false;
  g.add(sea.mesh);
  timed.push((t) => { sea.update(t); sea.mesh.position.y = SEA; });
  g.add(makeLandBlock(-260, X0 - 1.6, -150, 220, { top: 1.2, bottom: BED - 1, seed: 3 }), makeLandBlock(-X0 + 1.6, 260, -150, 220, { top: 1.2, bottom: BED - 1, seed: 4 }));
  dressLand(g, { x0: -260, x1: X0 - 1.6, z0: -150, z1: 220, seed: 21, side: -1, lighthouseAt: [X0 - 20, 205] });
  dressLand(g, { x0: -X0 + 1.6, x1: 260, z0: -150, z1: 220, seed: 31, side: 1, lighthouseAt: [-X0 + 20, 205] });
  // a stone mole stretching out to sea on each side, and bricole marking the channel
  for (const s of [-1, 1]) g.add(M(rbox(8, 3.4, 90, 0.5), matte('#a39d8c', 0.9), { at: [s * (-X0 + 6), 0.0, 175] }), rocks([s * (-X0 + 1), 130, s * (-X0 + 11), 222], 120, 7 + s, 1.0, 1.4));
  const bric = [];
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { const b = makeBricola(); at(b, s * 21.5, SEA - 0.15, 24 + i * 13 + (s > 0 ? 6 : 0)); g.add(b); bric.push(b); }
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const b = makeBricola(); at(b, s * 21.5, SEA - 0.15, -14 - i * 13 - (s > 0 ? 6 : 0)); g.add(b); bric.push(b); }

  // ---- the ships ----
  const ferry = makeShip({ kind: 'ferry', L: 30, hull: '#c93a35', seed: 2 });
  g.add(ferry);
  const cargo = makeShip({ kind: 'container', L: 34, hull: '#27406b', seed: 4 });
  g.add(cargo);
  const small = makeShip({ kind: 'ferry', L: 20, hull: '#2f7d5b', seed: 6 });
  small.scale.setScalar(0.8);
  g.add(small);
  timed.push((t) => {
    const b = bob(t, 3, 0.4);
    ferry.position.set(-8, SEA + 0.05 + b.y * 0.1, ferryZ(t)); ferry.rotation.set(b.pitch * 0.15, Math.PI / 2, b.roll * 0.15, 'YXZ');
    cargo.position.set(10.5, SEA + 0.05 + b.y * 0.1, 30 - 11 * (t - CUT.inlet)); cargo.rotation.set(b.pitch * 0.12, Math.PI / 2, b.roll * 0.12, 'YXZ');
    small.position.set(-17, SEA + 0.05 + b.y * 0.12, -40 + 6.5 * (t - CUT.inlet)); small.rotation.set(0, -Math.PI / 2, b.roll * 0.2, 'YXZ');
  });

  // ---- the red x-ray wall that cannot be built ----
  const wall = G(M(rbox(2 * Math.abs(X0) + 8, 20, 1.2, 0.1), matte('#999', 0.5)));
  wall.position.set(0, 4.5, 14);
  const wmat = xray(wall, '#ff4a3a', { gain: 2.0, fill: 0.08 });
  g.add(wall);
  timed.push((t) => {
    const k = sm((t - T_WALL) / 0.55), off = 1 - sm((t - T_WALL_OFF) / 0.35);
    wmat.uniforms.uOpacity.value = k * off;
    wall.visible = t >= T_WALL && off > 0.01;
    wall.scale.y = Math.max(0.01, 0.2 + 0.8 * k);
    wall.position.y = BED + 0.5 + 10 * wall.scale.y;
  });

  // ---- the gates, dropped onto the seabed one after another ----
  const spots = Array.from({ length: N }, (_, i) => ({ x: X0 + i * PITCH, y: BED + GT / 2 + 0.3, z: 0, yaw: 0 }));
  const row = makeGateRow(spots);
  g.add(row.g);
  const T0 = W.gates + 0.1, DT = 0.085;
  timed.push((t) => {
    for (let i = 0; i < N; i++) {
      const s = (t - (T0 + i * DT)) / 0.4, k = back(s);
      row.set(i, 0, 7 * (1 - k), t >= T0 + i * DT);
    }
    row.commit();
  });

  // ---- flight ----
  const shots = [
    { name: 'inlet: ships pass through the mouth; the wall that cannot be built; the gates laid on the seabed', from: CUT.inlet, to: CUT.reveal, in: 'cut', mood: day(150, 36), shadow: 130, hazeD: 0.0012,
      T: [CUT.inlet, 17.3, 19.3, 20.9, 22.2, CUT.reveal],
      pos: [[16, 28, 112], [20, 26, 92], [28, 24, 68], [34, 30, 52], [26, 34, 42], [18, 36, 40]],
      look: [[-2, 2, 30], [-2, 2, 24], [0, 2, 14], [0, -3, 5], [0, -3, 5], [0, -3, 5]],
      fov: [46, 46, 46, 46, 46, 46], focus: [125, 100, 74, 62, 52, 50], K: 40, band: 0.012, pace: 'push', drift: 0.15 },
  ];
  const labels = [
    ['SHIPS EVERY DAY', { at: [-8, 14, 30], from: W.ships, to: W.wall - 0.1, size: 0.058, rim: '#7fc4f0' }],
    ['NO WALL', { at: [0, 13, 14], from: W.wall, to: W.gates - 0.1, size: 0.074, rim: '#ff6b5a', icon: 'x' }],
    ['ON THE SEABED', { at: [0, -0.5, 4], from: W.flat, to: CUT.reveal - 0.05, size: 0.06, rim: '#f2b24a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
