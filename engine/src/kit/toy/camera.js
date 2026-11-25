// "Glossy toy" look, part 6: the shot list. One entry per shot; the camera never stops inside a shot, and shots are
// joined by a whip pan, a white flash or a hard cut (measured on the target: 9 whips, 5 flashes, 2 cuts in 16 shots).
//
// shot: {
//   name, from, to,                 seconds
//   origin: [x, y, z],              where this shot's place sits in the world; pos / look / focusOn are relative to it
//   pos: [[x,y,z], ...], look: [[x,y,z], ...]   the flight, as points the camera and its aim pass through
//   T: [t, ...]                     optional: the time each point is reached (default: evenly spread)
//   fov: n | [n0, n1],              vertical field of view (a pair zooms through the shot)
//   focusOn: [x,y,z] | focus: n,    what stays sharp; K = blur strength; band = sharp zone (1/m)
//   mood, shadow, hazeD,
//   in: 'cut' | 'whip' | 'flash',   how the picture arrives at this shot; dir = +1 / -1 whip direction
// }
import * as THREE from 'three';

// Monotone time warp through beat times T -> 0..1, without stopping at either end.
function warp(T, t) {
  const n = T.length;
  if (t <= T[0]) return 0;
  if (t >= T[n - 1]) return 1;
  const y = (i) => i / (n - 1);
  const sec = [];
  for (let i = 0; i < n - 1; i++) sec.push((y(i + 1) - y(i)) / (T[i + 1] - T[i]));
  const m = [sec[0]];
  for (let i = 1; i < n - 1; i++) m.push((2 * sec[i - 1] * sec[i]) / (sec[i - 1] + sec[i]));
  m.push(sec[n - 2]);
  let i = 0;
  while (t > T[i + 1]) i++;
  const h = T[i + 1] - T[i], x = (t - T[i]) / h, x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * y(i) + (x3 - 2 * x2 + x) * h * m[i] + (-2 * x3 + 3 * x2) * y(i + 1) + (x3 - x2) * h * m[i + 1];
}
const _Y = new THREE.Vector3(0, 1, 0);
const keyed = (a, u) => {
  if (typeof a === 'number') return a;
  const x = u * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x));
  return a[i] + (a[i + 1] - a[i]) * (x - i);
};

export function makeShots(shots, { whipW = 0.2, flashW = 0.16, whipAmp = 0.9 } = {}) {
  for (const s of shots) {
    s.o = new THREE.Vector3(...(s.origin || [0, 0, 0]));
    const pts = (a) => (a.length === 1 ? [a[0], a[0]] : a).map((p) => new THREE.Vector3(...p).add(s.o));
    s.posC = new THREE.CatmullRomCurve3(pts(s.pos), false, 'catmullrom', 0.5);
    s.lookC = new THREE.CatmullRomCurve3(pts(s.look), false, 'catmullrom', 0.5);
    const n = Math.max(2, s.pos.length);
    if (!s.T) s.T = Array.from({ length: n }, (_, i) => s.from + ((s.to - s.from) * i) / (n - 1));
    if (s.focusOn) s.focusV = new THREE.Vector3(...s.focusOn).add(s.o);
  }
  function shotIndex(t) {
    let i = 0;
    while (i < shots.length - 1 && t >= shots[i + 1].from) i++;
    return i;
  }
  function cameraAt(t) {
    const i = shotIndex(t), s = shots[i];
    const u = warp(s.T, Math.min(Math.max(t, s.from), s.to));
    const pos = s.posC.getPoint(u), look = s.lookC.getPoint(u);
    let whip = 0, whipDir = 1, flash = 0;
    // the join before this shot and the join after it
    for (const [b, type, dir] of [[s.from, s.in, s.dir], [s.to, shots[i + 1]?.in, shots[i + 1]?.dir]]) {
      if (!type || type === 'cut') continue;
      const dt = t - b, w = type === 'whip' ? whipW : flashW;
      if (Math.abs(dt) >= w) continue;
      const k = Math.pow(1 - Math.abs(dt) / w, type === 'whip' ? 2 : 1.4);
      if (type === 'whip') {
        // the pan carries across the join in one screen direction: it leaves one way and arrives from the other
        const off = look.clone().sub(pos).applyAxisAngle(_Y, whipAmp * k * (dt < 0 ? -1 : 1) * (dir ?? 1));
        look.copy(pos).add(off);
        whip = Math.max(whip, k);
        whipDir = dir ?? 1;
      } else flash = Math.max(flash, k);
    }
    const focus = s.focusV ? pos.distanceTo(s.focusV) : keyed(s.focus ?? 8, u);
    return {
      pos, look, fov: keyed(s.fov ?? 34, u), focus, K: keyed(s.K ?? 60, u), band: s.band ?? 0.03,
      mood: s.mood, shadow: s.shadow ?? 20, hazeD: s.hazeD, whip, whipDir, flash, shot: i, name: s.name, u,
    };
  }
  return { cameraAt, shotIndex, shots };
}
