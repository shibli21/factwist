// 054 place: the TRACK on the plateau. One long raised bank along x with the single line on top, rows of finned
// steel pipes at the foot of the bank, the brown-olive plateau, low hills and the snow peaks behind. Two spots:
//   HOOK  x = 0      flight 1 (CUT.s1), dusk: a low shot along the row of pipes toward the peaks; no people, no train
//                    loop (CUT.back): the last line cuts back here and flies into flight 1's first pose (loopBack); the
//                    place plays at t - LENGTH, so frame 0 follows the last frame with nothing changed
//   NOON  x = X2     flight 7 (CUT.s7), July 2006: a train runs past on the bank toward us, then the camera pushes along
//                    the row of pipes to one bare cap ("Nothing plugs them in")
// Space: the bank runs along x (centre z = 0), the pipes stand at z = +-PZ. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pebbles, tufts, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { loopBack } from '@kit/stage/flight.js';
import { plateauGround, peaks, railBank, pipeRow, train, gravelTex, DRY, FOOT_HW, RAIL_Y, CAR_L } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const PZ = FOOT_HW + 0.5; // the pipe rows' distance from the centre line
const X2 = -450; // the noon spot
const DUSKY = sunAt({ ...MOOD.DUSK, exposure: 1.3, sunI: 2.6, envI: 0.95, glow: 2.6, hazeD: 0.0042, top: '#3f4a86', hor: '#e8a27e', sat: 1.12 }, 60, 9);
const NOON = sunAt({ ...MOOD.DAY, hazeD: 0.0032, top: '#4a86d0', sat: 1.12 }, 120, 40);
const SPEED = 30, PASS = W.trains + 0.1; // the train's nose passes the camera (x = X2 + 8) at PASS

// low rolling hills between the line and the peaks
function hills(seed, x0, x1, z, color = '#8d7d5c') {
  const g = new THREE.Group(), r = rng(seed), mat = matte(color, 1);
  for (let x = x0; x < x1; x += 60 + r() * 60) g.add(M(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat, { at: [x, -1, z - r() * 80], scale: [70 + r() * 60, 14 + r() * 22, 40 + r() * 30], cast: false }));
  return g;
}
function kmPost(n) {
  return G(M(rbox(0.22, 1.1, 0.12, 0.03), paint('#f2f0e6', { roughness: 0.3 }), { at: [0, 0.55, 0] }), M(new THREE.PlaneGeometry(0.18, 0.5), mapped(signTex([String(n)], { w: 96, h: 256, bg: '#f2f0e6', fg: '#2a2430', border: null, pad: 0.06 }), 0.5), { at: [0, 0.7, 0.065], cast: false }), M(rbox(0.24, 0.12, 0.14, 0.02), matte('#2a2430', 0.6), { at: [0, 1.06, 0] }));
}
function signalMast() {
  const g = new THREE.Group();
  g.add(M(cyl(0.08, 4.4, 12), steel(0.35), { at: [0, 2.2, 0] }), M(rbox(0.6, 0.3, 0.6, 0.03), matte('#a7a39a', 0.9), { at: [0, 0.15, 0] }));
  g.add(M(rbox(0.42, 1.0, 0.18, 0.08), paint('#1d1e24', { roughness: 0.3 }), { at: [0, 4.5, 0.05] }));
  for (const [y, c] of [[4.8, '#3cff8a'], [4.5, '#3a2e16'], [4.2, '#3a1616']]) g.add(M(new THREE.CircleGeometry(0.1, 16), c === '#3cff8a' ? glow(c, 3) : paint(c), { at: [0, y, 0.15], cast: false }));
  return g;
}
function relayHut() {
  return G(M(rbox(2.4, 2.2, 2.0, 0.05), paint('#e6e0d0', { roughness: 0.4 }), { at: [0, 1.1, 0] }), M(rbox(2.6, 0.18, 2.2, 0.04), paint('#3a5a8a', { roughness: 0.3 }), { at: [0, 2.28, 0] }), M(rbox(0.8, 1.6, 0.05, 0.02), paint('#3a5a8a'), { at: [0.4, 0.85, 1.02] }));
}
function boulders(seed, area, n) {
  const g = new THREE.Group(), r = rng(seed), [x0, z0, x1, z1] = area, mat = new THREE.MeshStandardMaterial({ color: '#7d7480', roughness: 0.9, flatShading: true });
  for (let i = 0; i < n; i++) { const s = 0.2 + r() * 0.7; g.add(M(new THREE.DodecahedronGeometry(s, 0), mat, { at: [x0 + r() * (x1 - x0), s * 0.35, z0 + r() * (z1 - z0)], rot: [r() * 3, r() * 3, r() * 3], scale: [1, 0.65, 1.1] })); }
  return g;
}

export function buildTrack() {
  const g = new THREE.Group(), timed = [];
  g.add(plateauGround(2000, 1600, 3));
  g.add(railBank(-760, 260, { seed: 4 }));
  g.add(peaks({ x0: -1400, x1: 600, z: -520, n: 16, hMin: 110, hMax: 240, seed: 7 }));
  g.add(peaks({ x0: -1400, x1: 600, z: -900, n: 12, hMin: 180, hMax: 330, seed: 8, snow: 0.58 }));
  g.add(hills(9, -900, 400, -170), hills(10, -900, 400, 260, '#8a7a58'));
  // a drainage ditch along each foot of the bank, culverts, kilometre posts, the far signal and a relay hut
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(1000, 0.8), new THREE.MeshPhysicalMaterial({ color: '#5a5048', roughness: 0.5 }), { rot: [-Math.PI / 2, 0, 0], at: [-250, 0.012, s * (FOOT_HW + 1.8)], cast: false }));
  for (const x of [-60, -400, -520]) for (const s of [-1, 1]) g.add(M(cyl(0.45, 0.6, 18).rotateX(Math.PI / 2), matte('#b9b4aa', 0.8), { at: [x, 0.3, s * (FOOT_HW + 0.2)] }));
  for (const [x, n] of [[-34, 1427], [-134, 1428], [-234, 1429], [X2 - 22, 1432], [X2 + 78, 1431]]) g.add(at(kmPost(n), x, 0, PZ + 1.0, 0));
  g.add(at(signalMast(), -95, 0, -(FOOT_HW + 1.2), 0), at(signalMast(), X2 - 70, 0, -(FOOT_HW + 1.2), 0));
  g.add(at(relayHut(), -170, 0, -(FOOT_HW + 7), 0.3), at(relayHut(), X2 - 120, 0, PZ + 9, -0.2));
  // fence posts (concrete, no wire) a little way out, stones and boulders, dry grass
  for (let x = -700; x < 200; x += 3) for (const s of [-1, 1]) if (Math.abs(x - X2) > 2 || s < 0) g.add(M(rbox(0.1, 0.9, 0.1, 0.02), matte('#c9c4b8', 0.8), { at: [x, 0.45, s * 14] }));
  g.add(boulders(11, [-90, 9, 20, 40], 40), boulders(12, [X2 - 90, 9, X2 + 20, 40], 40), boulders(13, [-200, -40, 40, -12], 40));
  const keep = (x, z) => Math.abs(z) > FOOT_HW + 0.1 && Math.abs(z - (FOOT_HW + 1.8)) > 0.5;
  g.add(tufts([-70, -30, 16, 40], 5000, 14, keep, DRY), tufts([X2 - 70, -30, X2 + 16, 40], 5000, 15, keep, DRY));
  g.add(pebbles([-70, 4, 16, 30], 2500, 16, ['#8a7a68', '#7d7884', '#a09078', '#6b6672']), pebbles([X2 - 70, 4, X2 + 16, 30], 2500, 17, ['#8a7a68', '#7d7884', '#a09078', '#6b6672']));
  // snow patches in hollows (dusk)
  for (const [x, z, s] of [[-14, 12, 2.2], [-40, 18, 3.4], [-6, 26, 2.6], [-70, 10, 3]]) g.add(M(new THREE.CircleGeometry(s, 20), new THREE.MeshPhysicalMaterial({ color: '#eef2f8', roughness: 0.35, clearcoat: 0.5 }), { rot: [-Math.PI / 2, 0, 0], at: [x, 0.02, z], scale: [1.6, 1, 1], cast: false }));

  // ---- the pipes ----
  const rowA = pipeRow(-150, 30, PZ), rowB = pipeRow(-150, 30, -PZ);
  const rowC = pipeRow(X2 - 140, X2 + 20, PZ), rowD = pipeRow(X2 - 140, X2 + 20, -PZ);
  g.add(rowA, rowB, rowC, rowD);
  // frost glints on the fin stacks near the camera (a pure function of t, so they run on across the loop seam)
  const gl = glint(rowA.userData.tops.filter((p) => p[0] > -40).map((p, i) => ({ at: [p[0] + 0.12, p[1] - 0.1 * (i % 3), p[2] + 0.12], size: 0.32, t0: -40 + i * 0.73, every: 2.9 + (i % 3) * 0.4, color: '#e6f2ff' })));
  g.add(gl.g);
  timed.push((t) => gl.update(t));

  // ---- the train (noon only) ----
  const tr = train({ cars: 4 });
  g.add(tr);
  const dust = puffs();
  g.add(dust.g);
  for (let k = 0; k < 12; k++) dust.burst(PASS - 2.4 + k * 0.32, [X2 + 8 - SPEED * (2.4 - k * 0.32) - 6, RAIL_Y - 0.2, 1.6], { count: 3, size: 0.9, color: '#c9b89a', life: 1.4, spread: 1.0, rise: 0.2, opacity: 0.25, drift: [SPEED * 0.1, 0, 0.6], seed: 40 + k });
  timed.push((t) => {
    const x = X2 + 8 + SPEED * (t - PASS);
    tr.position.set(x, RAIL_Y, 0);
    tr.visible = t > CUT.s7 - 1 && t < CUT.s8 && x - tr.userData.len < X2 + 60;
    dust.update(t);
  });

  // ---- the flights ----
  const shots = [
    // dusk: low beside the first pipe, along the row toward the peaks; a slow push
    { name: 'track: steel pipes beside the railway, to keep the ground frozen', from: CUT.s1, to: CUT.s2, in: 'cut', mood: DUSKY, shadow: 30, hazeD: 0.0042, pace: 'push',
      T: [CUT.s1, W.frozen, CUT.s2],
      pos: [[5.6, 1.15, 8.3], [4.5, 1.22, 8.05], [4.15, 1.25, 7.98]],
      look: [[-40, 3.6, 1.0], [-40, 3.6, 1.2], [-40, 3.6, 1.25]],
      fov: [36, 35, 35], focusOn: [1.6, 1.4, 6.1], K: 55, band: 0.03 },
    // noon, 2006: the train comes on along the bank and past; then a push along the row to one bare cap
    { name: 'track: July 2006, the first trains; rows of pipes, nothing plugs them in', from: CUT.s7, to: CUT.s8, in: 'whip', dir: 1, mood: NOON, shadow: 40, hazeD: 0.0032, pace: 'push', foreground: true, // (the row of pipes is the subject, seen in depth)
      T: [CUT.s7, W.trains, W.places, W.nothing, CUT.s8],
      pos: [[X2 + 10, 1.5, 11.5], [X2 + 9.4, 1.55, 11.1], [X2 + 6.4, 1.6, 9.6], [X2 + 3.0, 1.85, 8.3], [X2 + 2.7, 1.88, 8.2]],
      look: [[X2 - 30, 2.6, 2.0], [X2 - 30, 2.6, 2.4], [X2 - 30, 2.4, 3.0], [X2 - 30, 2.5, 4.4], [X2 - 30, 2.5, 4.45]],
      fov: [34, 34, 34, 32, 32], focusOn: [X2, 2.2, PZ + 0.3], K: 55, band: 0.04 },
  ];
  shots.push(loopBack(shots[0], CUT.back, CUT.end - 1 / 30, { lead: 0.8, name: 'loop: back to the pipes at dusk, frame 0' }));
  const labels = [
    ['JULY 2006', { at: [X2 - 14, RAIL_Y + 5.2, 0], from: W.july, to: W.places - 0.1, size: 0.06 }],
    ['NO POWER', { at: [X2 - 8, 2.85, PZ + 0.4], from: W.nothing, to: CUT.s8 - 0.05, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - CUT.end : gt; // the loop shot shows this place just before frame 0
      for (const f of timed) f(t);
    },
  };
}
