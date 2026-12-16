// The camera: one flight per shot, joined by whips, flashes, pushes, dips or hard cuts. The look's camera habits
// are in PROFILE. Pure function of time: cameraAt(t) can be called for any t in any order.
//
// shot: {
//   name, from, to,                 seconds; the shot is on screen from `from` until the next shot's `from`
//   origin: [x, y, z],              where the shot's place sits; pos / look / focusOn are relative to it (makeWorld sets it)
//   pos: [[x,y,z], ...], look: [[x,y,z], ...]   the flight, as points the camera and its aim pass through
//   T: [t, ...]                     optional: the time each point is reached (default: evenly spread over from..to)
//   fov: n | [n0, n1, ...],         vertical field of view, keyed along the flight
//   focusOn: [x,y,z] | focus: n | [..],   what stays sharp; K = blur strength (n or keyed); band = sharp zone (1/m)
//   mood, shadow, hazeD              the light (env.js MOOD), the shadow box size and the haze
//   in: 'cut' | 'dissolve' | 'whip' | 'flash' | 'push' | 'fly',   how the picture arrives at this shot; dir = +1 / -1
//                                   whip direction; w = the dissolve's length (s, default 0.3), centred on `from`
//   in: 'fly' (2026-12-06, the Ricks Clips join, research/RicksClips3000/camera-v2.md): the camera travels from where
//                                   the shot before it ended to this shot's own flight, through the world, fast in the
//                                   middle and settling as it arrives, with heavy motion blur; over the shot's first `w`
//                                   seconds (default 0.7). `arc` lifts the path in the middle (metres, default 12% of
//                                   the distance, 0 = straight). Both shots must be in one world: the same place, or
//                                   places of a continuous world (makeWorld({ continuous: true })).
//   adjust(t, pos, look)            optional nudge after the flight is evaluated (e.g. ride along with a walker)
//   pace: 'push'                    optional, the Ricks Clips camera (measured 2026-11-27, research/RicksClips3000/camera.md):
//                                   each leg from one point to the next starts with speed and decelerates into its beat,
//                                   like a push-in that lands; default: one steady glide through every point
//   drift: 0..1                     with pace 'push': the share of plain gliding mixed in, so no beat fully stops (0.15)
//   pace: 'flow'                    smooth, timed arrivals with moving handles through the blend
//   carry: [0..1, ...]              optional speed at each key, relative to the neighbouring legs
// }
// join: { at, type: 'whip' | 'flash' | 'push' | 'dip' | 'dissolve', dir?, w?, amp? }   extra joins that are not a shot's `in`
//   dissolve (2026-12-05, the Ricks Clips join): both shots are drawn in the frames of the window and cross-faded
//   (frame.js drawFrame, via blendAt); a dissolve join `at` must be a shot's `from`
//   whip: the aim swings round the vertical (amp radians at the join), leaving one way and arriving from the other
//   flash: a white flash; push: the camera crashes forward with a zoom blur; dip: a dip to the background colour
import * as THREE from 'three';

// Each look's camera habits. `ease`: 'glide' keeps moving through the first and last points, 'settle' eases into them.
export const PROFILE = {
  toy: {
    ease: 'glide', curve: 'catmullrom', clamp: true, fov: 34, focus: 8, K: 60, band: 0.03, shadow: 20,
    whip: { w: 0.2, amp: 0.9, pow: 2 }, flash: { w: 0.16, pow: 1.4 }, push: { w: 0.3, amp: 1.6, pow: 2.2 }, dip: { w: 0.4 }, dissolve: { w: 0.3 },
    fly: { w: 0.7, arc: 0.12 },
  },
};

// The fly's time curve: 0..1 over the window, quick to reach speed, then a long settle (Ricks Clips: the world streaks
// past, then the camera eases onto its subject). Its slope peaks near x = 0.3.
// Speed rises linearly to its peak at x = a, then falls as (1 - s)^2 to zero at x = 1.
const FA = 0.3, FV = 1 / (FA / 2 + (1 - FA) / 3);
export const flyEase = (x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x < FA) return (FV * x * x) / (2 * FA);
  const s = (x - FA) / (1 - FA);
  return (FV * FA) / 2 + ((FV * (1 - FA)) / 3) * (1 - (1 - s) ** 3);
};
// the fly's speed (0..1 of its peak) at x, for the motion blur
export const flySpeed = (x) => (x <= 0 || x >= 1 ? 0 : x < FA ? x / FA : (1 - (x - FA) / (1 - FA)) ** 2);

// Camera paths for multi-beat takes (2026-12-06). Each returns points for a shot's `pos` (and `look`), to be given a
// `T` time per point on its beat word.
//   orbit([cx, cy, cz], { r, y, from, to, n, lookY }): an arc round a point at radius r and height y, from angle `from`
//     to `to` (degrees; 0 = on the +z side, 90 = on the +x side), n points; look stays on the centre (at lookY).
//   crane(pos, look, { rise, n }): the same aim, the camera rising (or falling, rise < 0) by `rise` metres.
export function orbit(c, { r, y, from, to, n = 4, lookY = c[1] }) {
  const pos = [], look = [];
  for (let i = 0; i < n; i++) {
    const a = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180;
    pos.push([c[0] + r * Math.sin(a), y, c[2] + r * Math.cos(a)]);
    look.push([c[0], lookY, c[2]]);
  }
  return { pos, look };
}
export function crane(p, l, { rise, n = 3 }) {
  const pos = [], look = [];
  for (let i = 0; i < n; i++) { pos.push([p[0], p[1] + (rise * i) / (n - 1), p[2]]); look.push([...l]); }
  return { pos, look };
}

// Monotone cubic time warp through beat times T -> 0..1.
export function warp(T, t, ease = 'glide') {
  const n = T.length;
  if (t <= T[0]) return 0;
  if (t >= T[n - 1]) return 1;
  const y = (i) => i / (n - 1);
  const sec = [];
  for (let i = 0; i < n - 1; i++) sec.push((y(i + 1) - y(i)) / (T[i + 1] - T[i]));
  const m = [ease === 'settle' ? 0 : sec[0]];
  for (let i = 1; i < n - 1; i++) m.push((2 * sec[i - 1] * sec[i]) / (sec[i - 1] + sec[i]));
  m.push(ease === 'settle' ? 0 : sec[n - 2]);
  let i = 0;
  while (t > T[i + 1]) i++;
  const h = T[i + 1] - T[i], x = (t - T[i]) / h, x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * y(i) + (x3 - 2 * x2 + x) * h * m[i] + (-2 * x3 + 3 * x2) * y(i + 1) + (x3 - x2) * h * m[i + 1];
}

// The push pace: on every leg the speed rises over its first 12%, then falls steadily to a crawl (8%) at the next point,
// so the camera arrives on each beat already slowing, and leaves it with a new push. Never backwards; the same curve
// points as warp(). (Ricks Clips: moving at a cut, settling at the end of a shot, peaks about 2 to 3 times the median.)
const PA = 0.12, PE = 0.08, PAREA = PA / 2 + ((1 - PA) * (1 + PE)) / 2;
const pushLeg = (x) => (x < PA ? (x * x) / (2 * PA) : PA / 2 + (x - PA) - ((1 - PE) * (x - PA) ** 2) / (2 * (1 - PA))) / PAREA;
export function warpPush(T, t) {
  const n = T.length;
  if (t <= T[0]) return 0;
  if (t >= T[n - 1]) return 1;
  let i = 0;
  while (t > T[i + 1]) i++;
  return (i + pushLeg((t - T[i]) / (T[i + 1] - T[i]))) / (n - 1);
}

// Monotone cubic with a shared derivative in seconds on either side of a beat.
// The harmonic slope keeps short approach legs from pulling the next leg too fast.
export function warpFlow(T, t, carry) {
  const n = T.length;
  if (t <= T[0]) return 0;
  if (t >= T[n-1]) return 1;
  const slope = k => (carry?.[k] ?? (k === 0 ? .85 : k === n-1 ? .42 : .19))
    * (k === 0 ? 1/(T[1]-T[0]) : k === n-1 ? 1/(T[k]-T[k-1]) : 2/(T[k+1]-T[k-1]));
  let i = 0;
  while (t > T[i+1]) i++;
  const h = T[i+1]-T[i], x = (t-T[i])/h;
  return (i + x*x*(3-2*x) + h*x*(1-x)*((1-x)*slope(i)-x*slope(i+1))) / (n-1);
}

// Shape-preserving lens and focus interpolation. Reversals have a flat tangent.
function smoothKey(a,u) {
  if (!Array.isArray(a) || a.length < 3) return keyed(a,u);
  const s = (a.length-1)*u, i = Math.min(Math.floor(s),a.length-2), x = s-i;
  const slope = k => {
    if (!k) return a[1]-a[0];
    if (k === a.length-1) return a[k]-a[k-1];
    const l = a[k]-a[k-1], r = a[k+1]-a[k];
    return l*r > 0 ? 2*l*r/(l+r) : 0;
  };
  return a[i]+(a[i+1]-a[i])*x*x*(3-2*x)+x*(1-x)*((1-x)*slope(i)-x*slope(i+1));
}

export const keyed = (a, u) => {
  if (typeof a === 'number') return a;
  if (a.length === 1) return a[0];
  const x = u * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x));
  return a[i] + (a[i + 1] - a[i]) * (x - i);
};

// The closing shot of a looping video (timing.json "loop": true): it flies into the opening shot's first pose from a
// little behind it, along the opening's own direction of travel, and reaches that pose at `to` (the video's length).
// So the last frame is one step before frame 0, moving the same way: the replay joins with no visible jump.
// Put it in the opening place's `shots`, after its opening shot: shots: [open, loopBack(open, CUT.back, LENGTH)].
// `lead` is how far behind (a share of the opening's first leg) the closing shot starts.
const first = (v) => (Array.isArray(v) ? v[0] : v);
export function loopBack(open, from, to, { lead = 0.5, name } = {}) {
  const back = (a) => {
    const [p0, p1 = p0] = a;
    return [p0.map((x, k) => x + (x - p1[k]) * lead), p0];
  };
  const { T, adjust, carry, ...rest } = open;
  return {
    ...rest, name: name ?? `${open.name ?? 'open'}-loop`, from, to, T: [from, to],
    pos: back(open.pos), look: back(open.look),
    fov: first(open.fov), focus: first(open.focus), K: first(open.K), in: 'cut',
  };
}

const _Y = new THREE.Vector3(0, 1, 0);

const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _Z = new THREE.Vector3(0, 0, -1);

// canFly(a, b): whether shot b may fly in from shot a (one world); makeWorld supplies it
export function makeFlight(shots, { look = 'toy', joins = [], canFly = (a, b) => a.place === b.place } = {}) {
  const P = PROFILE[look];
  if (!P) throw new Error(`Unknown look "${look}"`);
  shots = [...shots].sort((a, b) => a.from - b.from);
  for (const s of shots) {
    s.o = new THREE.Vector3(...(s.origin || [0, 0, 0]));
    const pts = (a) => (a.length === 1 ? [a[0], a[0]] : a).map((p) => new THREE.Vector3(...p).add(s.o));
    s.posC = new THREE.CatmullRomCurve3(pts(s.pos), false, P.curve, 0.5);
    s.lookC = new THREE.CatmullRomCurve3(pts(s.look), false, P.curve, 0.5);
    const n = Math.max(2, s.pos.length);
    if (!s.T) s.T = Array.from({ length: n }, (_, i) => s.from + ((s.to - s.from) * i) / (n - 1));
    if (s.pace === 'flow') {
      if (s.T.length !== n || s.look.length !== n || s.pos.length !== n ||
          s.T[0] !== s.from || s.T[n-1] !== s.to ||
          s.T.some((t,i) => !Number.isFinite(t) || (i && t <= s.T[i-1])) ||
          (s.carry != null && (!Array.isArray(s.carry) || s.carry.length !== n ||
           s.carry.some(k => !Number.isFinite(k) || k <= 0 || k > 1)))) {
        throw new Error('Invalid flow keys in '+s.name+' (match T, pos, look, carry and shot bounds, with 0 < carry <= 1)');
      }
    }
    if (s.focusOn) s.focusV = new THREE.Vector3(...s.focusOn).add(s.o);
  }
  // every join: the shots' own `in`, then the extra ones
  const all = [];
  shots.forEach((s, i) => {
    if (s.in === 'fly') {
      if (i === 0) throw new Error(`Shot "${s.name}" flies in, but it is the first shot`);
      if (!canFly(shots[i - 1], s)) throw new Error(`Shot "${s.name}" flies in from "${shots[i - 1].name}", which is not in the same world (use one place, or makeWorld({ continuous: true }))`);
      s.flyW = Math.min(s.w ?? P.fly.w, s.to - s.from);
      return;
    }
    if (i > 0 && s.in && s.in !== 'cut') all.push({ at: s.from, type: s.in, dir: s.dir, w: s.w });
  });
  all.push(...joins);
  for (const j of all) if (!P[j.type]) throw new Error(`Unknown join type "${j.type}"`);
  // dissolves: the shot that leaves and the one that arrives, and the window round the join
  const dissolves = all.filter((j) => j.type === 'dissolve').map((j) => {
    const k = shots.findIndex((s) => Math.abs(s.from - j.at) < 1e-6);
    if (k < 1) throw new Error(`A dissolve at ${j.at} s must be at a shot's start (and not the first shot)`);
    return { at: j.at, w: j.w ?? P.dissolve.w, out: k - 1, in: k };
  });
  // In a dissolve's window: { out, in, a } (shot indexes, and the share of the incoming shot, eased); else null.
  function blendAt(t) {
    for (const d of dissolves) {
      const x = (t - (d.at - d.w / 2)) / d.w;
      if (x > 0 && x < 1) return { out: d.out, in: d.in, a: x * x * (3 - 2 * x) };
    }
    return null;
  }

  function shotIndex(t) {
    let i = 0;
    while (i < shots.length - 1 && t >= shots[i + 1].from) i++;
    return i;
  }

  // force: draw shot `force` at time t (a dissolve draws both of its shots); its flight holds its end poses outside it
  // a shot's own flight at t, without any join
  function base(i, t) {
    const s = shots[i];
    const tc = P.clamp ? Math.min(Math.max(t, s.from), s.to) : t;
    const dr = s.drift ?? 0.15;
    const flow = s.pace === 'flow';
    const u = flow ? warpFlow(s.T,tc,s.carry) : s.pace === 'push' ? (1 - dr) * warpPush(s.T, tc) + dr * warp(s.T, tc, P.ease) : warp(s.T, tc, P.ease);
    const pos = s.posC.getPoint(u), look = s.lookC.getPoint(u);
    const sample = flow ? smoothKey : keyed;
    let focus = sample(s.focus ?? P.focus,u), fov = sample(s.fov ?? P.fov,u);
    // During the overlap the outgoing and incoming views both travel. Continue
    // the edge tangent for at most 200 ms, without sampling an adjacent set.
    if (flow && tc !== t) {
      const h = Math.sign(tc-t)*Math.min(.001,(s.to-s.from)/4);
      const edge = warpFlow(s.T,tc+h,s.carry);
      const k = Math.min(.2,Math.abs(t-tc))/Math.abs(h);
      for (const [p,curve] of [[pos,s.posC],[look,s.lookC]]) p.addScaledVector(p.clone().sub(curve.getPoint(edge)),k);
      fov = Math.min(150,Math.max(5,fov+k*(fov-sample(s.fov ?? P.fov,edge))));
      focus = Math.max(.05,focus+k*(focus-sample(s.focus ?? P.focus,edge)));
    }
    if (s.adjust) s.adjust(t, pos, look);
    if (s.focusV) focus = pos.distanceTo(s.focusV);
    return { u, pos, look, focus, fov };
  }

  function cameraAt(t, force = null) {
    const i = force ?? shotIndex(t), s = shots[i];
    let { u, pos, look, focus, fov } = base(i, t);
    let fly = 0;
    if (s.flyW && t < s.from + s.flyW) {
      // the fly: from the pose the shot before ended on, through the world, onto this shot's own (moving) flight
      const x = Math.max(0, (t - s.from) / s.flyW), e = flyEase(x);
      const a = base(i - 1, s.from);
      const dist = a.pos.distanceTo(pos), lift = s.arc ?? P.fly.arc * dist;
      const da = a.look.clone().sub(a.pos), db = look.clone().sub(pos);
      _qa.setFromUnitVectors(_Z, da.clone().normalize());
      _qb.setFromUnitVectors(_Z, db.clone().normalize());
      _qa.slerp(_qb, Math.min(1, e * 1.15)); // the aim turns a little ahead of the travel, as a pilot looks where he goes
      const d = da.length() + (db.length() - da.length()) * e;
      pos = a.pos.clone().lerp(pos, e);
      pos.y += lift * Math.sin(Math.PI * e);
      look = pos.clone().add(_Z.clone().applyQuaternion(_qa).multiplyScalar(d));
      fov = a.fov + (fov - a.fov) * e;
      focus = a.focus + (focus - a.focus) * e;
      fly = flySpeed(x);
    }
    let whip = 0, whipDir = 1, flash = 0, zoomBlur = 0, dip = 0;
    for (const j of all) {
      const st = P[j.type], w = j.w ?? st.w, dt = t - j.at;
      if (j.type === 'dissolve') continue;
      if (j.type === 'dip') { dip = Math.max(dip, 1 - Math.abs(dt) / (w / 2)); continue; }
      if (Math.abs(dt) >= w) continue;
      const k = Math.pow(1 - Math.abs(dt) / w, st.pow); // 0 at the window edges, 1 at the join
      if (j.type === 'whip') {
        const off = look.clone().sub(pos).applyAxisAngle(_Y, (j.amp ?? st.amp) * k * (dt < 0 ? -1 : 1) * (j.dir ?? 1));
        look.copy(pos).add(off);
        whip = Math.max(whip, k);
        whipDir = j.dir ?? 1;
      } else if (j.type === 'push') {
        const off = look.clone().sub(pos), dist = off.length();
        const a = Math.min(j.amp ?? st.amp, dist * 0.72) * k;
        pos.addScaledVector(off.normalize(), a);
        focus = Math.max(0.6, focus - a);
        zoomBlur = Math.max(zoomBlur, k);
      } else flash = Math.max(flash, k);
    }
    return {
      path: s, shot: i, name: s.name, u, pos, look,
      fov, focus, K: keyed(s.K ?? P.K, u), band: s.band ?? P.band,
      mood: s.mood, shadow: s.shadow ?? P.shadow, hazeD: s.hazeD,
      whip, whipDir, flash, zoomBlur, dip, fly,
    };
  }
  return { cameraAt, shotIndex, blendAt, shots };
}
