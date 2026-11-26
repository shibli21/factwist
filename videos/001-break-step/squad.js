// A squad of soldiers in rows, cast from one call. The actor framework has no crowd system, so this casts each
// soldier as an ordinary stickman, each on its own "rider" group so the scene can carry it (a bouncing deck lifts it,
// a time jump moves the whole squad on). Video-local: 001 only.
//
//   const sq = castSquad(cast, g, { name: 'r', rows: 8, cols: 4, front: [-31, 0, 0], look: RIFLE });
//   sq.march(3.0, 29.3, { speed: 0.857 })          every soldier walks the same distance at the same speed: in step
//   sq.at(2, 3)                                     the role in row 2 (0 = front), file 3 (0 = far side, -z)
//   each frame, before cast.update(t):  sq.ride(t, (x, z) => dy, dx)
//
// A soldier's role works in its rider's space: rider.position = (dx, dy, 0), so a target in place space is
// (x - dx, y - dy, z) to it; sq.toRider(p) does that for the current frame.
import * as THREE from 'three';
import { makeStickman } from '@kit/actor';

const HAIR = ['#3a2a20', '#6a4428', '#22201e', '#8a5a2e', '#4a3020', '#2b2420', '#a0703a'];

export function castSquad(cast, parent, { name = 's', rows = 4, cols = 4, front = [0, 0, 0], dx = 1.0, dz = 0.8, yaw = Math.PI / 2, look = {}, face = 'stern', seed = 1 } = {}) {
  const list = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = r * cols + c, h = (k * 7 + seed * 3) % HAIR.length;
    const rider = new THREE.Group();
    parent.add(rider);
    const actor = makeStickman({ ...look, hairColor: HAIR[h], moustache: (k * 5 + seed) % 4 === 0 });
    rider.add(actor.g);
    const at = [front[0] - r * dx, front[1], front[2] + (c - (cols - 1) / 2) * dz];
    const role = cast.add(`${name}${r}_${c}`, actor, { at, yaw, face, seed: k * 3.1 + seed });
    list.push({ role, rider, row: r, col: c, home: at, dx: 0, dy: 0 });
  }
  const api = {
    list,
    roles: list.map((s) => s.role),
    at: (r, c) => list[r * cols + c].role,
    of: (role) => list.find((s) => s.role === role),
    // all walk `dist` metres on along +x from where they stand at t0, at one speed: one shared cadence
    march(t0, dist, { speed = 0.857, only = null } = {}) {
      for (const s of list) {
        if (only && !only(s)) continue;
        const p = s.role.rootAt(t0);
        s.role.at(t0).walkTo([p.x + dist, p.y, p.z], { speed, yaw: Math.PI / 2 });
      }
      return api;
    },
    // carry every soldier: dx is added to x (a time jump), dy(x, z) is the ground under it in place space
    ride(t, dy, dx = 0) {
      for (const s of list) {
        const p = s.role.rootAt(t);
        s.dx = dx;
        s.dy = dy ? dy(p.x + dx, p.z, s) : 0;
        s.rider.position.set(s.dx, s.dy, 0);
      }
    },
    // where a soldier stands in place space
    world(s, t) { const p = s.role.rootAt(t); return [p.x + s.dx, p.y + s.dy, p.z]; },
    show(on) { for (const s of list) s.rider.visible = on; },
  };
  return api;
}

// Footfall clock of a walkTo (actions.js `travel`, walk style): the time of the k-th footfall of a walk that starts
// at t0, covers `dist` at `speed`, for a skin with leg length `leg`. Every soldier on one cue shares it, so the deck
// bounce and the cue sheet can be locked to the boots. Returns { t0: first footfall, P: seconds between footfalls }.
export function marchClock(t0, dist, speed, leg = 0.6) {
  const half = 0.4 * leg, duty = 0.56, a = 0.22;
  const T = dist / speed + 0.12, v = dist / (T - a); // steady speed of `gone` between the ease in and out
  const stepLen = half / duty; // distance between footfalls (two per cycle of 2 * half / duty)
  const first = (0.25 * 2 * half) / duty; // the right foot lands when the walk phase reaches 0.5
  return { t0: t0 + a / 2 + first / v, P: stepLen / v };
}
