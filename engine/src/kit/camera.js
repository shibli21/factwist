// Camera maths shared by every video: the monotone cubic time warp, light presets and the path evaluator.
import * as THREE from 'three';

export function warpU(T, t) { // T = beat times per path key; returns path position 0..1
  const n = T.length; if (t <= T[0]) return 0; if (t >= T[n - 1]) return 1;
  const sec = []; for (let i = 0; i < n - 1; i++) sec.push((1 / (n - 1)) / (T[i + 1] - T[i]));
  const m = [0]; for (let i = 1; i < n - 1; i++) m.push(2 * sec[i - 1] * sec[i] / (sec[i - 1] + sec[i])); m.push(0);
  let i = 0; while (t > T[i + 1]) i++;
  const h = T[i + 1] - T[i], x = (t - T[i]) / h, x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * (i / (n - 1)) + (x3 - 2 * x2 + x) * h * m[i] + (-2 * x3 + 3 * x2) * ((i + 1) / (n - 1)) + (x3 - x2) * h * m[i + 1];
}

// Light presets per location or mood. A path names one as its `light`.
export const LIGHT = {
  DAY: { key: '#fff4d8', keyI: 2.15, sky: '#bce4ff', gnd: '#c4ab7e', hemiI: 1.55, fog: '#cceeff', dome: '#ffffff' },
  SUNSET: { key: '#ffbe78', keyI: 2.1, sky: '#e6a0b0', gnd: '#6b4860', hemiI: 1.35, fog: '#f2a878', dome: '#ffc8a0' },
  NIGHT: { key: '#ffcf7d', keyI: 1.55, sky: '#5574a8', gnd: '#1e2842', hemiI: 1.15, fog: '#1c2a48', dome: '#354b78' },
  BLUEPRINT: { key: '#d6f0ff', keyI: 1.85, sky: '#7ec0e8', gnd: '#1b314f', hemiI: 1.4, fog: '#182b46', dome: '#254166' },
  WARM: { key: '#ffe6c0', keyI: 2.0, sky: '#fff3dc', gnd: '#a08672', hemiI: 1.4, fog: '#efe0c0', dome: '#fff4e0' },
  COOL: { key: '#cfe0ff', keyI: 1.75, sky: '#dfeaff', gnd: '#7f8fa0', hemiI: 1.45, fog: '#cbd9e2', dome: '#b9cfee' },
  GOLD: { key: '#ffd9a0', keyI: 2.1, sky: '#fff0d2', gnd: '#a88a6a', hemiI: 1.4, fog: '#f2dfb8', dome: '#fff1dc' },
};

// paths: [{ name, from, to, T: beat times, pos: [[x,y,z]...], look: [[x,y,z]...], focus: [...], K: [...], light, shadow, fogD }]
// One path may carry several shots (no cut inside it). `adjust(path, t, pos, look)` lets a video nudge the camera (e.g. follow a walker).
// transitions: [{ at, type: 'push' | 'whip', amp, w, dir }] — Ricks Clips-style kinetic cuts (no fades):
//   push: the camera crashes forward into its subject with a zoom blur, and the next path starts close and pulls back out.
//   whip: a fast pan (amp radians) with a horizontal motion smear that continues across the cut in the same screen direction.
const _Y = new THREE.Vector3(0, 1, 0);
export function makeCameraPlan({ cuts, dips = [], dip = 0.4, paths, adjust, transitions = [] }) {
  for (const s of paths) {
    s.posCurve = new THREE.CatmullRomCurve3(s.pos.map((p) => new THREE.Vector3(...p)));
    s.lookCurve = new THREE.CatmullRomCurve3(s.look.map((p) => new THREE.Vector3(...p)));
  }
  function shotIndex(t) {
    let i = 0;
    while (i < cuts.length - 2 && t >= cuts[i + 1]) i++;
    return i;
  }
  const keyed = (a, u) => {
    const x = u * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x));
    return a[i] + (a[i + 1] - a[i]) * (x - i);
  };
  function cameraAt(t) {
    let p = paths[0];
    for (const q of paths) if (t >= q.from) p = q;
    const u = warpU(p.T, t);
    const pos = p.posCurve.getPoint(u), look = p.lookCurve.getPoint(u);
    if (adjust) adjust(p, t, pos, look);
    let d = 0;
    for (const c of dips) d = Math.max(d, 1 - Math.abs(t - c) / (dip / 2));
    let zoomBlur = 0, whip = 0, focus = keyed(p.focus, u);
    for (const tr of transitions) {
      const w = tr.w ?? 0.3, dt = t - tr.at;
      if (Math.abs(dt) >= w) continue;
      const k = Math.pow(dt < 0 ? 1 + dt / w : 1 - dt / w, 2.2); // 0 at the window edges, 1 at the cut
      if (tr.type === 'push') {
        const off = look.clone().sub(pos), dist = off.length();
        const a = Math.min(tr.amp ?? 1.6, dist * 0.72) * k;
        pos.addScaledVector(off.normalize(), a);
        focus = Math.max(0.6, focus - a);
        zoomBlur = Math.max(zoomBlur, k);
      } else {
        const off = look.clone().sub(pos).applyAxisAngle(_Y, (tr.amp ?? 0.8) * k * (dt < 0 ? 1 : -1) * (tr.dir ?? 1));
        look.copy(pos).add(off);
        whip = Math.max(whip, k);
      }
    }
    return { path: p, shot: shotIndex(t), pos, look, focus, K: keyed(p.K, u), dip: Math.max(0, d), zoomBlur, whip };
  }
  return { cameraAt, shotIndex };
}
