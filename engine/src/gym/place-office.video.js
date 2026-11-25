// Gym scene: place 3 of 005-v2, Wald's office, on the real video's clock (1995 frames at 30 fps), so a frame number
// here is the same frame in the finished video. The camera is the office's own five shots; outside them it holds the
// nearest shot's first or last view.
//   bunx remotion still src/index.jsx gym-place-office out-gym/office/f0700.png --frame=700 --gl=angle   (in engine/)
import { makeShots } from '../kit/toy/camera.js';
import { buildOffice, officeShots } from '../../../videos/005-missing-bullet-holes-v2/places/office.js';

const FPS = 30, FRAMES = 1995;
const cam = makeShots(officeShots());
const S = cam.shots, EPS = 0.21; // stay clear of the joins, so a held view shows no whip or flash

// DEBUG-BEGIN (temporary overview cameras on frames 0..11)
import * as THREE from 'three';
const DBG = [
  [[0, 2.7, 8.6], [0, 1.3, -1], 50], [[0, 3.3, 4.6], [0, 0, -0.6], 72], [[-2.7, 2.0, 3.6], [2, 1, -1], 55], [[2.7, 2.0, 3.6], [-2.5, 1, -1], 55],
  [[-0.2, 2.5, 0.7], [-0.2, 0.85, -0.75], 50], [[-1.0, 1.5, 3.2], [-2.6, 1.2, 0.6], 40], [[1.1, 1.3, 4.0], [2.1, 0.9, 1.3], 40], [[1.0, 1.5, 2.8], [2.1, 1.4, -0.3], 45],
  [[-0.6, 1.6, 1.0], [-2.2, 1.2, -2.3], 50], [[0.4, 1.7, 0.9], [2.2, 1.6, -2.5], 50], [[-0.2, 1.5, 2.2], [-0.2, 1.3, -1.5], 40], [[-0.25, 1.6, -0.2], [-0.05, 2.0, -2.6], 55],
];
// DEBUG-END
function cameraAt(t) {
  const di = Math.round(t * FPS);
  if (di < DBG.length) { const [p, l, f] = DBG[di]; const pos = new THREE.Vector3(...p), look = new THREE.Vector3(...l); return { pos, look, fov: f, focus: 5, K: 0, mood: S[0].mood, shadow: 8.5, hazeD: 0.018 }; }
  let tt = t;
  if (t < S[0].from) tt = S[0].from + EPS;
  const a = S[3], b = S[4];
  if (t >= a.to && t < b.from) tt = t - a.to < b.from - t ? a.to - EPS : b.from + EPS;
  if (t >= b.to) tt = b.to - EPS;
  return cam.cameraAt(tt);
}
function buildWorld() {
  const o = buildOffice();
  return { g: o.g, update: o.update };
}

export default { id: 'gym-place-office', look: 'toy', fps: FPS, frames: FRAMES, buildWorld, cameraAt };
