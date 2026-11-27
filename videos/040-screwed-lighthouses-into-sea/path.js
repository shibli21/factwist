// 040 camera helpers. The stage's flight curve is a Catmull-Rom spline through the points: a short segment next to a
// long one makes the camera loop or swing away (it did, at the probe and on the quay). So:
//   aim(p, subject, d)  a look point d metres from the camera toward the subject: look points then move about as far as
//                       the camera does, whatever the subject's distance
//   even(shot, max)     splits every segment longer than `max` metres (camera or look) into equal straight parts, with
//                       times, fov, focus and K interpolated, so neighbouring segments are of similar length
const sub = (a, b) => a.map((v, i) => b[i] - v);
const len = (v) => Math.hypot(...v);
export const aim = (p, s, d = 8) => { const v = sub(p, s), l = len(v) || 1; return p.map((x, i) => x + (v[i] * d) / l); };
const lerp = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);

export function even(shot, max = 3) {
  const n = shot.pos.length, keys = ['fov', 'focus', 'K'].filter((k) => Array.isArray(shot[k]) && shot[k].length === n);
  const T = shot.T || shot.pos.map((_, i) => shot.from + ((shot.to - shot.from) * i) / (n - 1));
  const out = { pos: [shot.pos[0]], look: [shot.look[0]], T: [T[0]] };
  for (const k of keys) out[k] = [shot[k][0]];
  for (let i = 0; i < n - 1; i++) {
    const L = Math.max(len(sub(shot.pos[i], shot.pos[i + 1])), len(sub(shot.look[i], shot.look[i + 1])));
    const parts = Math.max(1, Math.ceil(L / max));
    for (let j = 1; j <= parts; j++) {
      const f = j / parts;
      out.pos.push(lerp(shot.pos[i], shot.pos[i + 1], f));
      out.look.push(lerp(shot.look[i], shot.look[i + 1], f));
      out.T.push(lerp(T[i], T[i + 1], f));
      for (const k of keys) out[k].push(lerp(shot[k][i], shot[k][i + 1], f));
    }
  }
  return { ...shot, ...out };
}
