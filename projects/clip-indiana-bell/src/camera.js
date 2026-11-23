// Timing, camera plan and the monotone cubic time warp.
import * as THREE from 'three';

export const FPS = 30;
export const FRAMES = 450;
export const CUTS = [0, 4.0, 7.3, 12.2, 15.0]; // shot boundaries (s)
export const DIP = 0.4; // dip to cream at location changes (s)
export const LOC = { street: 0, office: 60, lot: 140 };

// Estimated sentence windows (no voice-over yet; 3.35 words per second inside the given shots).
export const SENTENCES = [
  { text: 'In 1930, this eleven-thousand-ton building had to move.', start: 0.0, end: 3.3 },
  { text: 'But six hundred people inside kept working.', start: 4.1, end: 6.2 },
  { text: 'So engineers put it on rollers, and turned it ninety degrees.', start: 7.4, end: 10.7 },
  { text: 'Fifteen inches an hour.', start: 10.95, end: 12.1 },
  { text: 'Nobody felt a thing.', start: 12.3, end: 13.4 },
  { text: 'The phones never even stopped ringing.', start: 13.5, end: 15.0 },
];
// Word beats used by the worlds: "turned" 9.5 s, "Fifteen" 10.95 s.

export function warpU(T, t) { // T = beat times per path key; returns path position 0..1
  const n = T.length; if (t <= T[0]) return 0; if (t >= T[n - 1]) return 1;
  const sec = []; for (let i = 0; i < n - 1; i++) sec.push((1 / (n - 1)) / (T[i + 1] - T[i]));
  const m = [0]; for (let i = 1; i < n - 1; i++) m.push(2 * sec[i - 1] * sec[i] / (sec[i - 1] + sec[i])); m.push(0);
  let i = 0; while (t > T[i + 1]) i++;
  const h = T[i + 1] - T[i], x = (t - T[i]) / h, x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * (i / (n - 1)) + (x3 - 2 * x2 + x) * h * m[i] + (-2 * x3 + 3 * x2) * ((i + 1) / (n - 1)) + (x3 - x2) * h * m[i + 1];
}

// pos / look are local to the location; focus = focus distance (m); K = blur strength.
export const SHOTS = [
  { loc: 'street', T: [0, 2.0, 3.7],
    pos: [[1.3, 2.3, 11.5], [1.0, 1.95, 7.8], [0.5, 1.5, 4.7]],
    look: [[0, 4.4, 0], [0.05, 3.4, 0], [0.2, 2.35, 0]],
    focus: [9.5, 6, 3.4], K: [15, 8, 6],
    fog: ['#efe0c0', 20, 95], light: [-9, 15, 10], shadow: 16 },
  { loc: 'office', T: [4.0, 5.6, 7.1],
    pos: [[-0.3, 1.44, 2.15], [0.05, 1.42, 2.08], [0.4, 1.42, 2.15]],
    look: [[0.12, 1.2, -0.1], [0.13, 1.2, -0.1], [0.14, 1.2, -0.1]],
    focus: [1.9, 1.9, 1.9], K: [6, 6, 6],
    fog: ['#f1e3c4', 16, 80], light: [-3.5, 6, 5], shadow: 6 },
  { loc: 'lot', T: [7.3, 9.4, 11.9],
    pos: [[-1.6, 1.5, 11.6], [-0.4, 5.2, 14.6], [2.2, 10.5, 17.2]],
    look: [[0, 1.25, 8.2], [0, 3.2, 3], [0.2, 4.4, 1.5]],
    focus: [3.5, 9, 12.5], K: [9, 9, 8],
    fog: ['#eedcb6', 30, 150], light: [-12, 20, 12], shadow: 22 },
  { loc: 'office', T: [12.2, 13.4, 14.6],
    pos: [[0.3, 1.42, 1.75], [0.0, 1.36, 1.2], [-0.3, 1.3, 0.8]],
    look: [[-0.15, 1.15, -0.4], [-0.22, 1.13, -0.4], [-0.3, 1.12, -0.42]],
    focus: [1.6, 1.2, 0.9], K: [5, 4, 4],
    fog: ['#f1e3c4', 16, 80], light: [-3.5, 6, 5], shadow: 6 },
];
for (const s of SHOTS) {
  s.posCurve = new THREE.CatmullRomCurve3(s.pos.map((p) => new THREE.Vector3(...p)));
  s.lookCurve = new THREE.CatmullRomCurve3(s.look.map((p) => new THREE.Vector3(...p)));
}

export function shotIndex(t) {
  let i = 0;
  while (i < SHOTS.length - 1 && t >= CUTS[i + 1]) i++;
  return i;
}
const keyed = (a, u) => {
  const x = u * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x));
  return a[i] + (a[i + 1] - a[i]) * (x - i);
};
export function cameraAt(t) {
  const i = shotIndex(t), s = SHOTS[i], u = warpU(s.T, t), ox = LOC[s.loc];
  const pos = s.posCurve.getPoint(u), look = s.lookCurve.getPoint(u);
  pos.x += ox;
  look.x += ox;
  let dip = 0;
  for (let k = 1; k < CUTS.length - 1; k++) dip = Math.max(dip, 1 - Math.abs(t - CUTS[k]) / (DIP / 2));
  return { i, shot: s, pos, look, focus: keyed(s.focus, u), K: keyed(s.K, u), dip: Math.max(0, dip) };
}
