// 006: a small traffic simulation, run ONCE at build time and then read back as a pure function of t.
// Cars drive along lanes (polylines on the ground, [x, z] points). A car keeps a gap to the car ahead in its lane, waits
// at the end of a lane until the next one has room, and leaves at the end of its last lane. Lanes chain end to start.
//
//   const sim = runSim({
//     lanes: { a: { pts: [[x, z], ...], speed: (t, n) => m/s }, ... },     n = cars on the lane now
//     spawns: [{ t, lane }],                                               cars enter at the start of `lane`
//     next: (car, laneId, t) => laneId | null,                             where a car goes at the end of a lane
//     t0, t1, len (car length), gap (bumper gap), hz (steps a second)
//   });
//   sim.cars[i].at(t) -> null (not on the road) | { x, z, yaw, s (metres driven), stopped }
// yaw is for a car whose nose points along +x (rotation.y = yaw).
export function runSim({ lanes, spawns, next, t0, t1, len = 0.6, gap = 0.15, hz = 60 }) {
  const L = {};
  for (const [id, o] of Object.entries(lanes)) {
    const pts = o.pts, segs = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dz);
      segs.push({ a: pts[i], dx, dz, l, s0: total });
      total += l;
    }
    L[id] = { id, idx: Object.keys(L).length, segs, length: total, speed: o.speed, cars: [] };
  }
  const pointOn = (lane, s) => {
    let k = lane.segs.length - 1;
    for (let i = 0; i < lane.segs.length; i++) if (s <= lane.segs[i].s0 + lane.segs[i].l) { k = i; break; }
    const sg = lane.segs[k], u = sg.l ? Math.min(1, Math.max(0, (s - sg.s0) / sg.l)) : 0;
    return [sg.a[0] + sg.dx * u, sg.a[1] + sg.dz * u, Math.atan2(-sg.dz, sg.dx)];
  };
  const dt = 1 / hz, N = Math.ceil((t1 - t0) * hz) + 1;
  const cars = spawns.map((sp, i) => ({ i, sp, lane: null, s: 0, odo: 0, done: false, waiting: true, rec: new Float32Array(N * 5).fill(NaN), first: -1 }));
  const room = (lane, need) => lane.cars.every((c) => c.s >= need); // nobody within `need` of the lane's start
  const STEP = len + gap;
  for (let k = 0; k < N; k++) {
    const t = t0 + k * dt;
    // spawns in order: a car enters when its lane's start is clear
    for (const c of cars) {
      if (!c.waiting || c.sp.t > t || c.done) continue;
      const lane = L[typeof c.sp.lane === 'function' ? c.sp.lane(t) : c.sp.lane];
      if (!room(lane, STEP)) continue;
      c.waiting = false;
      c.lane = lane;
      c.s = 0;
      lane.cars.push(c);
    }
    // move: front cars first, so a follower sees where its leader is now
    for (const lane of Object.values(L)) {
      lane.cars.sort((a, b) => b.s - a.s);
      const v = lane.speed(t, lane.cars.length);
      for (let j = 0; j < lane.cars.length; j++) {
        const c = lane.cars[j];
        let limit = Infinity;
        if (j > 0) limit = lane.cars[j - 1].s - STEP;
        let ns = Math.min(c.s + v * dt, Math.max(c.s, limit));
        if (ns >= lane.length) {
          const nid = next(c, lane.id, t);
          if (nid == null) { c.done = true; c.leave = true; ns = lane.length; }
          else {
            const nl = L[nid], over = ns - lane.length;
            if (room(nl, STEP + over)) { c.pending = { nl, over }; ns = lane.length; } else ns = lane.length;
          }
        }
        c.odo += ns - c.s;
        c.s = ns;
      }
    }
    // lane changes after everyone has moved
    for (const c of cars) {
      if (c.leave) { c.lane.cars.splice(c.lane.cars.indexOf(c), 1); c.leave = false; c.lane = null; continue; }
      if (!c.pending) continue;
      const { nl, over } = c.pending;
      c.pending = null;
      if (!room(nl, STEP + over)) continue;
      c.lane.cars.splice(c.lane.cars.indexOf(c), 1);
      c.lane = nl;
      c.s = over;
      c.odo += over;
      nl.cars.push(c);
    }
    for (const c of cars) {
      if (!c.lane) continue;
      const [x, z, yaw] = pointOn(c.lane, c.s);
      const o = k * 5;
      c.rec[o] = x; c.rec[o + 1] = z; c.rec[o + 2] = yaw; c.rec[o + 3] = c.odo; c.rec[o + 4] = c.lane.idx;
      if (c.first < 0) c.first = k;
    }
  }
  const ids = Object.keys(L);
  const lerpAng = (a, b, u) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * u; };
  return {
    lanes: L,
    cars: cars.map((c) => ({
      spawn: c.sp,
      at(t) {
        const f = (t - t0) * hz;
        if (f < 0 || f > N - 1) return null;
        const k = Math.floor(f), u = f - k, o = k * 5, o2 = Math.min(N - 1, k + 1) * 5;
        if (Number.isNaN(c.rec[o])) return null;
        if (Number.isNaN(c.rec[o2])) return { x: c.rec[o], z: c.rec[o + 1], yaw: c.rec[o + 2], s: c.rec[o + 3], lane: ids[c.rec[o + 4]] };
        return {
          x: c.rec[o] + (c.rec[o2] - c.rec[o]) * u, z: c.rec[o + 1] + (c.rec[o2 + 1] - c.rec[o + 1]) * u,
          yaw: lerpAng(c.rec[o + 2], c.rec[o2 + 2], u), s: c.rec[o + 3] + (c.rec[o2 + 3] - c.rec[o + 3]) * u,
          stopped: Math.abs(c.rec[o2 + 3] - c.rec[o + 3]) < 1e-4, lane: ids[c.rec[o + 4]],
        };
      },
    })),
  };
}
