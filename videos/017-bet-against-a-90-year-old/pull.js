// Move a flight's camera points back along their line of sight: pos = look + (pos - look) * k, with the focus
// distances scaled to match. k is one number or one per point. Used to tune framing (people at 35 to 50% of the
// frame height) without rewriting every point.
export function pullBack(shot, k) {
  const kk = (i) => (Array.isArray(k) ? k[i] : k);
  shot.pos = shot.pos.map((p, i) => p.map((v, j) => shot.look[i][j] + (v - shot.look[i][j]) * kk(i)));
  if (Array.isArray(shot.focus)) shot.focus = shot.focus.map((f, i) => f * kk(i));
  else if (typeof shot.focus === 'number') shot.focus *= kk(0);
  return shot;
}
