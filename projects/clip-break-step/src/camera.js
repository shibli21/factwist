// Timing (from the real narration), camera plan and the monotone cubic time warp.
import * as THREE from 'three';

export const FPS = 30;
export const FRAMES = 1035;
// shot cuts on real sentence boundaries (sentence_times.json)
export const CUTS = [0, 5.4, 8.7, 11.8, 14.9, 19.3, 24.3, 27.9, 31.2, 34.5];
export const DIPS = [19.3, 24.3, 27.9]; // dip to cream only where the place or time really changes
export const DIP = 0.4;

// word beats (s) read from sentence_times.json
export const W = {
  y1831: 0.3, bridge1: 3.28, perfect: 6.6, bounce: 10.18, funny: 12.92, whistled: 13.6,
  snapped: 16.38, dropped: 17.92, river: 18.7, swing: 23.76, together: 26.28, newRule: 30.38, outOfStep: 32.96,
};
export const V = 1.0; // march speed, m/s (2 steps a second, 0.5 m a step)
export const X0 = -5.9; // front rank x at t = 0
export const HERO_T = 14.9; // the camera lets go of the hero here

export function warpU(T, t) { // T = beat times per path key; returns path position 0..1
  const n = T.length; if (t <= T[0]) return 0; if (t >= T[n - 1]) return 1;
  const sec = []; for (let i = 0; i < n - 1; i++) sec.push((1 / (n - 1)) / (T[i + 1] - T[i]));
  const m = [0]; for (let i = 1; i < n - 1; i++) m.push(2 * sec[i - 1] * sec[i] / (sec[i - 1] + sec[i])); m.push(0);
  let i = 0; while (t > T[i + 1]) i++;
  const h = T[i + 1] - T[i], x = (t - T[i]) / h, x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * (i / (n - 1)) + (x3 - 2 * x2 + x) * h * m[i] + (-2 * x3 + 3 * x2) * ((i + 1) / (n - 1)) + (x3 - x2) * h * m[i + 1];
}

const WARM = { key: '#ffe6c0', keyI: 2.0, sky: '#fff3dc', gnd: '#a08672', hemiI: 1.4, fog: '#efe0c0', dome: '#ffffff' };
const COOL = { key: '#cfe0ff', keyI: 1.75, sky: '#dfeaff', gnd: '#7f8fa0', hemiI: 1.45, fog: '#cbd9e2', dome: '#b9cfee' };
const GOLD = { key: '#ffd9a0', keyI: 2.1, sky: '#fff0d2', gnd: '#a88a6a', hemiI: 1.4, fog: '#f2dfb8', dome: '#fff1dc' };

// One camera path may carry several shots (no cut inside it). Positions are world coordinates.
export const PATHS = [
  { name: 'shots 1-2: signpost, crane to the bridge, down beside the column', from: 0, to: 8.7,
    T: [0, 1.3, 3.4, 5.8, 8.5],
    pos: [[-19.4, 4.5, 7.6], [-19.1, 4.65, 7.8], [-17.8, 6.2, 10.8], [-7.6, 3.85, 5.5], [-5.6, 3.72, 5.0]],
    look: [[-17.5, 4.85, 3.6], [-17.3, 4.85, 3.4], [-8.0, 4.2, 0], [-10.8, 3.95, 0.2], [-8.9, 3.95, 0.2]],
    focus: [4.3, 4.6, 11, 5.6, 5.4], K: [7, 7, 8, 7, 7], light: WARM, shadow: 26, fogD: [30, 170] },
  { name: 'shot 3: side view from the riverbank', from: 8.7, to: 11.8,
    T: [8.7, 10.2, 11.6],
    pos: [[-10.6, 0.95, 9.6], [-9.0, 1.05, 8.9], [-7.5, 1.15, 8.3]],
    look: [[-1.5, 3.9, 0], [-1, 4.0, 0], [-0.5, 4.0, 0]],
    focus: [11, 10.5, 10], K: [10, 10, 10], light: WARM, shadow: 26, fogD: [30, 170] },
  { name: 'shots 4-5: whistler close, up to the bolt, down to the falling deck', from: 11.8, to: 19.3,
    T: [11.8, 14.9, 16.2, 16.95, 18.1, 19.0], follow: true,
    pos: [[10.1, 4.75, 2.15], [10.2, 4.7, 2.13], [12.25, 9.15, 3.3], [12.1, 9.1, 3.55], [10.4, 4.6, 7.6], [10.0, 3.2, 8.6]],
    look: [[8.65, 4.5, 1.2], [9.1, 4.5, 1.2], [13.55, 8.55, 2.3], [13.4, 8.45, 2.3], [12.2, 2.0, 0.8], [11.7, 0.5, 0.8]],
    focus: [1.7, 1.6, 1.9, 2.0, 7, 8], K: [5, 5, 6, 6, 9, 9], light: WARM, shadow: 18, fogD: [30, 170] },
  { name: 'shot 6: the swing on the bank, bridge behind', from: 19.3, to: 24.3,
    T: [19.3, 21.7, 24.0],
    pos: [[-22.4, 4.1, 15.5], [-21.9, 4.15, 15.0], [-21.4, 4.2, 14.5]],
    look: [[-19.6, 4.3, 11], [-19.5, 4.3, 11], [-19.4, 4.35, 11]],
    focus: [5.2, 4.7, 4.3], K: [9, 9, 9], light: COOL, shadow: 24, fogD: [30, 150] },
  { name: 'shot 7: crane up over the broken bridge', from: 24.3, to: 27.9,
    T: [24.3, 26.3, 27.6],
    pos: [[5.5, 1.8, 12.5], [5.0, 4.8, 14.5], [4.6, 7.6, 16.4]],
    look: [[10.8, 1.2, 3.0], [10.6, 1.3, 3.6], [10.4, 1.4, 4.2]],
    focus: [10, 12, 14], K: [10, 10, 10], light: WARM, shadow: 26, fogD: [35, 170] },
  { name: 'shots 8-9: officer nails up the notice, push in on BREAK STEP', from: 27.9, to: 34.5,
    T: [27.9, 30.5, 32.2, 34.0],
    pos: [[18.5, 4.55, 6.9], [17.9, 4.6, 6.5], [20.2, 4.9, 8.4], [19.5, 4.8, 7.3]],
    look: [[16.5, 4.4, 3.8], [16.6, 4.5, 3.8], [16.6, 4.5, 2.6], [17.1, 4.6, 3.0]],
    focus: [3.7, 3.4, 5.6, 4.4], K: [6, 6, 5, 5], light: GOLD, shadow: 18, fogD: [30, 170] },
];
for (const s of PATHS) {
  s.posCurve = new THREE.CatmullRomCurve3(s.pos.map((p) => new THREE.Vector3(...p)));
  s.lookCurve = new THREE.CatmullRomCurve3(s.look.map((p) => new THREE.Vector3(...p)));
}

export function shotIndex(t) {
  let i = 0;
  while (i < CUTS.length - 2 && t >= CUTS[i + 1]) i++;
  return i;
}
const keyed = (a, u) => {
  const x = u * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x));
  return a[i] + (a[i + 1] - a[i]) * (x - i);
};
export function cameraAt(t) {
  let p = PATHS[0];
  for (const q of PATHS) if (t >= q.from) p = q;
  const u = warpU(p.T, t);
  const pos = p.posCurve.getPoint(u), look = p.lookCurve.getPoint(u);
  if (p.follow && t < HERO_T) {
    // ride along with the marching hero, easing off so the speed is continuous at HERO_T
    const d = HERO_T - t, te = 0.4, sh = -V * (d - te * (1 - Math.exp(-d / te)));
    pos.x += sh;
    look.x += sh;
  }
  let dip = 0;
  for (const c of DIPS) dip = Math.max(dip, 1 - Math.abs(t - c) / (DIP / 2));
  return { path: p, shot: shotIndex(t), pos, look, focus: keyed(p.focus, u), K: keyed(p.K, u), dip: Math.max(0, dip) };
}
