// The animation framework, part 2: the action library. Each action is written once, in terms of the skeleton's own
// measurements (leg length, arm length, shoulder height), so it works on every skin.
//
// Movement   stand  walkTo  runTo  turnTo  sit  kneel  climbTo  fall
// Hands      point  wave  pickUp  carry  putDown  pour  pullLever  hammer  write   (+ hold, tap, handsOnHips, foldArms, reach, strokeChin)
// Reactions  laugh  shrug  flinch  facepalm  cheer  nod  shakeHead  gasp
// Head/face  lookAt  face(name)  says(dur)       (face and says live on the cursor itself, in timeline.js)
//
// Default motion style (measured on the target): a scissor walk on straight legs, one sharp elbow, a lean of the whole
// body for emphasis, expressions that swap in one frame. Added on top: a little anticipation and overshoot on gestures.
import * as THREE from 'three';
import { defineAction, ease, back, antic } from './timeline.js';
import { hangTarget, shoulderAt } from './core.js';

const TAU = Math.PI * 2;
const frac = (x) => x - Math.floor(x);
const lerp = (a, b, k) => a + (b - a) * k;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _s = new THREE.Vector3();
const M = (spec) => ({ arm: spec.armUp + spec.armLo, leg: spec.legLen, shY: spec.hipY + spec.shoulder[1], headY: spec.hipY + spec.head[1], sx: spec.shoulder[0] });

// move a hand toward a point in the actor's space by weight w (w may overshoot a little)
function hand(P, spec, side, to, w) {
  const cur = P['hand' + side] || hangTarget(spec, P, side);
  P['hand' + side] = [lerp(cur[0], to[0], w), lerp(cur[1], to[1], w), lerp(cur[2], to[2], w)];
}
const sides = (h) => (h === 'both' ? ['L', 'R'] : [h || 'R']);
const sgn = (side) => (side === 'L' ? 1 : -1);
// the nearer hand for a target on one side of the body
const pickSide = (o, local) => o.hand || (local.x >= 0 ? 'L' : 'R');
// reaching past arm's length: lean the body toward the target, and bend down for low things
function leanTo(P, spec, local, w) {
  const m = M(spec), sh = shoulderAt(spec, P, local.x >= 0 ? 'L' : 'R', _s);
  const far = Math.max(0, sh.distanceTo(local) - m.arm * 0.92);
  if (far <= 0) return;
  const k = Math.min(1, far / (m.arm * 0.9)) * w;
  const dz = local.z - sh.z, dx = local.x - sh.x, dy = local.y - sh.y, h = Math.hypot(dx, dz) || 1e-6;
  P.pitch += 0.75 * k * (dz / Math.max(h, 0.2)) * (dy < 0 ? 1 : 0.6);
  P.roll += 0.4 * k * (dx / Math.max(h, 0.2));
  // a low target: a standing body crouches; a seated one leans further forward instead (crouching sank 101's waiter
  // 20 cm through his stool when he reached for a saw on the floor)
  if (dy < -m.arm * 0.6) {
    const need = Math.min(m.leg * 0.45, -dy - m.arm * 0.6) * w;
    if (P.seated) P.pitch += Math.min(0.5, need / Math.max(0.2, m.shY - P.hip - spec.hipY + m.leg)) * 1.6;
    else { P.hip -= need; P.bowL = [0.3, 0, 1]; P.bowR = [-0.3, 0, 1]; }
  }
}

// ---- movement -----------------------------------------------------------------------
// keep planted legs straight: the pelvis rides at the height the more stretched leg allows
function ride(P, spec, crouch = 0) {
  let d2 = 0;
  for (const s of ['L', 'R']) {
    const f = P['foot' + s];
    if (f[1] > 1e-4) continue;
    d2 = Math.max(d2, (f[2] - P.shift[1]) ** 2 + (f[0] - P.shift[0] - sgn(s) * spec.hip[0]) ** 2);
  }
  P.hip = Math.sqrt(Math.max(0.01, spec.legLen ** 2 - d2)) + spec.ankle - spec.hip[1] - spec.hipY - crouch;
}
function gait(P, spec, phase, o) {
  const { half, duty, lift, crouch = 0, swing = 0.1 } = o;
  for (const s of ['L', 'R']) {
    const f = frac(phase + (s === 'R' ? 0.5 : 0));
    let z, y = 0;
    if (f < duty) z = half - (2 * half * f) / duty;
    else {
      const u = (f - duty) / (1 - duty);
      z = -half + 2 * half * (0.5 - 0.5 * Math.cos(Math.PI * u));
      y = lift * Math.sin(Math.PI * u);
    }
    P['foot' + s] = [sgn(s) * spec.stance * 0.75, y, z];
    P['toe' + s] = sgn(s) * 0.12;
  }
  ride(P, spec, crouch);
  const c = Math.cos(phase * TAU);
  P.swingL = -swing * c;
  P.swingR = swing * c;
  P.roll += 0.025 * Math.sin(phase * TAU);
}
const still = (s) => ({ dur: 0, init() {}, root: () => s, pose() {} });

// stand({ at: [x, y, z], yaw, face: target })   stand still (optionally somewhere else: an instant move, for a cut)
defineAction('stand', (cur, o = {}) => {
  cur.base({
    blendIn: o.blend ?? 0.3,
    solid: true, // (contact.js: a standing body is kept out of the set)
    init(s0, role) {
      this.s = { ...s0 };
      if (o.at) { this.s.x = o.at[0]; this.s.y = o.at[1] ?? 0; this.s.z = o.at[2]; }
      if (o.yaw !== undefined) this.s.yaw = o.yaw;
      if (o.facing) { const w = role.stagePos(o.facing, this.t0, _a); this.s.yaw = Math.atan2(w.x - this.s.x, w.z - this.s.z); }
      this.dur = 0;
    },
    root() { return this.s; },
    pose() {},
  });
});

function travel(cur, target, o, style) {
  cur.base({
    blendIn: 0.2,
    solid: true,
    init(s0, role) {
      const m = M(role.spec), w = role.stagePos(target, this.t0, _a);
      this.s0 = { ...s0 };
      this.to = { x: w.x, y: o.keepY ? s0.y : w.y, z: w.z };
      const dx = this.to.x - s0.x, dz = this.to.z - s0.z;
      this.dist = Math.hypot(dx, dz);
      this.heading = this.dist > 1e-3 ? Math.atan2(dx, dz) : s0.yaw;
      this.speed = o.speed ?? style.speed * m.leg;
      this.dur = this.dist / this.speed + 0.12;
      this.half = style.half * m.leg;
      this.cycle = (2 * this.half) / (style.duty * this.speed); // seconds per two steps
      let dy = this.heading - s0.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      this.turn = dy;
      this.endYaw = o.yaw ?? this.heading;
      // footfalls, for dust and sound
      const n = Math.floor((this.dur / this.cycle) * 2);
      const ground = role.groundAt;
      for (let i = 1; i <= n; i++) {
        const k = Math.min(1, ((i * this.cycle) / 2) / this.dur);
        const sx = lerp(s0.x, this.to.x, k), sz = lerp(s0.z, this.to.z, k);
        const sy = ground ? ground(sx, sz) : lerp(s0.y, this.to.y, k);
        role.stepEvents.push({ t: this.t0 + (i * this.cycle) / 2, kind: style.kind, pos: [sx, sy, sz] });
      }
    },
    // distance covered: eases away and eases in, so feet never slide at either end
    gone(lt) {
      const T = this.dur, a = Math.min(0.22, T / 3), x = Math.min(Math.max(lt, 0), T);
      const v = this.dist / (T - a);
      if (x < a) return (v * x * x) / (2 * a);
      if (x > T - a) return this.dist - (v * (T - x) ** 2) / (2 * a);
      return v * (x - a / 2);
    },
    root(lt) {
      const k = this.dist > 1e-6 ? this.gone(lt) / this.dist : 1;
      const turnK = ease(lt / 0.22);
      let yaw = this.s0.yaw + this.turn * turnK;
      if (lt > this.dur - 0.25 && o.yaw !== undefined) {
        let d = this.endYaw - this.heading;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        yaw = this.heading + d * ease((lt - (this.dur - 0.25)) / 0.25);
      }
      return { x: lerp(this.s0.x, this.to.x, k), y: lerp(this.s0.y, this.to.y, k), z: lerp(this.s0.z, this.to.z, k), yaw };
    },
    pose(lt, P, role) {
      if (lt >= this.dur) return; // arrived: stand
      const phase = (this.gone(lt) * style.duty) / (2 * this.half) + 0.25; // one cycle (two steps) covers 2 * half / duty
      const edge = Math.min(1, lt / 0.15, (this.dur - lt) / 0.15);
      gait(P, role.spec, phase, { ...style, half: this.half * edge, lift: style.lift * role.spec.legLen * edge, crouch: style.crouch * role.spec.legLen * edge, swing: style.swing * edge });
      P.pitch += style.pitch * edge;
      if (style.pump) {
        const m = M(role.spec), c = Math.cos(phase * TAU);
        for (const s of ['L', 'R']) {
          const k = s === 'L' ? -c : c;
          hand(P, role.spec, s, [sgn(s) * (m.sx + 0.04), m.shY - m.arm * 0.42 + P.hip + m.arm * 0.16 * k, m.arm * (0.2 + 0.42 * k)], edge);
          P['pole' + s] = [sgn(s) * 0.3, -0.3, -1];
        }
        P.bowL = [0, 0, 1]; P.bowR = [0, 0, 1];
      }
    },
  });
}
// walkTo(target, { speed (m/s), yaw (facing on arrival), keepY })   scissor walk on straight legs
defineAction('walkTo', (cur, target, o = {}) => travel(cur, target, o, { kind: 'step', speed: 1.75, half: 0.4, duty: 0.56, lift: 0.07, crouch: 0, swing: 0.11, pitch: 0.04 }));
// runTo(target, { speed, yaw })   legs bow into arcs, arms pump, body leans in
defineAction('runTo', (cur, target, o = {}) => travel(cur, target, o, { kind: 'run', speed: 5.6, half: 0.5, duty: 0.4, lift: 0.2, crouch: 0.1, swing: 0, pitch: 0.3, pump: true }));

// jogTo(target, { speed, yaw })   a run that always keeps one foot on the ground (no flight phase): a footballer's
// running, arms pumping, body leaning in. Added for 048 (runTo's airborne strides read as floating feet in spatialcheck)
defineAction('jogTo', (cur, target, o = {}) => travel(cur, target, o, { kind: 'run', speed: 4.6, half: 0.46, duty: 0.53, lift: 0.13, crouch: 0.08, swing: 0, pitch: 0.24, pump: true }));

// turnTo(yaw | target, { dur })   turn on the spot
defineAction('turnTo', (cur, to, o = {}) => {
  cur.base({
    blendIn: 0.1,
    solid: true,
    init(s0, role) {
      this.s0 = { ...s0 };
      let yaw = typeof to === 'number' ? to : (() => { const w = role.stagePos(to, this.t0, _a); return Math.atan2(w.x - s0.x, w.z - s0.z); })();
      let d = yaw - s0.yaw;
      this.d = Math.atan2(Math.sin(d), Math.cos(d));
      this.dur = o.dur ?? 0.3 + Math.abs(this.d) * 0.12;
    },
    root(lt) { return { ...this.s0, yaw: this.s0.yaw + this.d * ease(lt / this.dur) }; },
    pose(lt, P, role) {
      if (lt >= this.dur) return;
      const k = Math.sin(Math.PI * Math.min(1, lt / this.dur)), L = role.spec.legLen;
      P.footL[1] = 0.05 * L * Math.max(0, Math.sin(TAU * lt / this.dur));
      P.footR[1] = 0.05 * L * Math.max(0, -Math.sin(TAU * lt / this.dur));
      P.twist += -this.d * 0.15 * k;
    },
  });
});

// sit({ seat: height of the seat, at, yaw, lean, hands: 'lap' | 'side' })   lower onto a seat; legs go forward, hands in the lap
// (contact.js snaps the seat to the cushion under the actor and moves the feet until the drawn legs clear the seat)
defineAction('sit', (cur, o = {}) => {
  cur.base({
    blendIn: o.blend ?? 0.4,
    init(s0) {
      this.s = { ...s0 };
      if (o.at) { this.s.x = o.at[0]; this.s.y = o.at[1] ?? 0; this.s.z = o.at[2]; }
      if (o.yaw !== undefined) this.s.yaw = o.yaw;
      this.dur = this.blendIn;
    },
    root() { return this.s; },
    pose(lt, P, role) {
      const spec = role.spec, L = spec.legLen, seat = o.seat ?? L * 0.9;
      P.hip = seat - spec.hipY;
      P.footL = [spec.stance * 0.8, o.feetY ?? 0, L * (o.feet ?? 0.45)];
      P.footR = [-spec.stance * 0.8, o.feetY ?? 0, L * (o.feet ?? 0.45)];
      P.bowL = [0.15, 1, 0.6]; P.bowR = [-0.15, 1, 0.6];
      P.toeL = 0.1; P.toeR = -0.1;
      P.pitch = o.lean ?? 0.04;
      P.seated = true; // (reactions read it: a seated person cannot hop)
      // hands rest in the lap (hanging at the sides, they went down through the seat and the armrests); hands: 'side' keeps them hanging
      if (o.hands !== 'side') {
        const lapY = P.hip + spec.hipY + L * 0.13, lapZ = L * 0.4;
        P.handL = [spec.hip[0] + L * 0.05, lapY, lapZ];
        P.handR = [-spec.hip[0] - L * 0.05, lapY, lapZ];
        P.poleL = [0.8, -0.3, -0.6]; P.poleR = [-0.8, -0.3, -0.6];
      }
    },
  });
});

// kneel({ at, yaw })   down on one knee
defineAction('kneel', (cur, o = {}) => {
  cur.base({
    blendIn: 0.4,
    init(s0) {
      this.s = { ...s0 };
      if (o.at) { this.s.x = o.at[0]; this.s.y = o.at[1] ?? 0; this.s.z = o.at[2]; }
      if (o.yaw !== undefined) this.s.yaw = o.yaw;
      this.dur = 0.4;
    },
    root() { return this.s; },
    pose(lt, P, role) {
      const spec = role.spec, L = spec.legLen;
      P.hip = L * 0.5 - spec.hipY + spec.ankle;
      P.footL = [spec.stance, 0, L * 0.42];
      P.footR = [-spec.stance, 0, -L * 0.4];
      P.bowL = [0, 0.6, 1]; P.bowR = [0, -0.2, 1];
      P.pitch = 0.14;
    },
  });
});

// ride({ seat, bars: [halfWidth, y, z], crank: [y, z], r, angle: (t) => radians, lean })   ride a bicycle (added for 017)
// On the saddle, hands on the bars, feet going round the cranks. All positions are in the actor's own space (+z ahead).
// Put the actor in the bicycle's group (cast.add after bike.add(actor.g)) and move the bicycle: the rider goes with it.
// angle(t) is the crank angle at video time t (pure function of t); feet are half a turn apart.
defineAction('ride', (cur, o = {}) => {
  cur.base({
    blendIn: o.blend ?? 0.3,
    ignoreGround: true,
    contact: false, // (on the bicycle: contact.js leaves the rider alone)
    init(s0) { this.s = { ...s0 }; this.dur = 0; },
    root() { return this.s; },
    pose(lt, P, role) {
      const spec = role.spec, L = spec.legLen, t = this.t0 + lt;
      const seat = o.seat ?? L * 1.02, [bx, by, bz] = o.bars || [0.18, L * 1.55, L * 0.7], [ky, kz] = o.crank || [L * 0.45, L * 0.15], r = o.r ?? L * 0.27;
      const a = o.angle ? o.angle(t) : 0;
      P.hip = seat - spec.hipY;
      P.footL = [spec.stance * 0.85, ky + r * Math.cos(a), kz + r * Math.sin(a)];
      P.footR = [-spec.stance * 0.85, ky - r * Math.cos(a), kz - r * Math.sin(a)];
      P.bowL = [0.12, 1, 0.9]; P.bowR = [-0.12, 1, 0.9];
      P.toeL = 0.05; P.toeR = -0.05;
      P.handL = [bx, by, bz]; P.handR = [-bx, by, bz];
      P.gripL = P.gripR = 1;
      P.poleL = [1, -0.6, -0.2]; P.poleR = [-1, -0.6, -0.2];
      P.pitch = o.lean ?? 0.22;
    },
  });
});

// climbTo(target, { dur })   hand over hand up a ladder or a step (the actor faces what it climbs)
defineAction('climbTo', (cur, target, o = {}) => {
  cur.base({
    blendIn: 0.2,
    ignoreGround: true,
    contact: false,
    init(s0, role) {
      const w = role.stagePos(target, this.t0, _a);
      this.s0 = { ...s0 };
      this.to = { x: w.x, y: w.y, z: w.z, yaw: o.yaw ?? s0.yaw };
      this.dur = o.dur ?? Math.max(0.5, Math.hypot(w.x - s0.x, w.y - s0.y, w.z - s0.z) / (role.spec.legLen * 1.5));
      this.n = Math.max(2, Math.round(this.dur / 0.3));
      for (let i = 1; i <= this.n; i++) role.stepEvents.push({ t: this.t0 + (i * this.dur) / this.n, kind: 'rung', pos: [lerp(s0.x, w.x, i / this.n), lerp(s0.y, w.y, i / this.n), lerp(s0.z, w.z, i / this.n)] });
    },
    root(lt) {
      const k = ease(lt / this.dur);
      return { x: lerp(this.s0.x, this.to.x, k), y: lerp(this.s0.y, this.to.y, k), z: lerp(this.s0.z, this.to.z, k), yaw: lerp(this.s0.yaw, this.to.yaw, k) };
    },
    pose(lt, P, role) {
      if (lt >= this.dur) return;
      const spec = role.spec, m = M(spec), ph = (lt / this.dur) * this.n * 0.5, e = Math.min(1, lt / 0.15, (this.dur - lt) / 0.15);
      for (const s of ['L', 'R']) {
        const u = Math.sin(TAU * (ph + (s === 'R' ? 0.5 : 0)));
        hand(P, spec, s, [sgn(s) * m.sx * 0.9, m.shY + m.arm * (0.45 + 0.22 * u), m.arm * 0.55], e);
        P['grip' + s] = e;
        P['pole' + s] = [sgn(s) * 0.8, -0.6, -0.2];
        P['foot' + s] = [sgn(s) * spec.stance * 0.8, Math.max(0, -u) * m.leg * 0.22 * e, m.leg * 0.12 * e];
        P['bow' + s] = [sgn(s) * 0.5, 0, 1];
      }
      P.pitch += 0.12 * e;
      P.hip -= m.leg * 0.06 * e;
    },
  });
});

// The pose a body lies in: the tilt and pelvis height at which both the head and the belly (or the back) just touch
// the floor. A big toon head holds the body up off the floor, so a fixed 86-degree tilt sank the head and the hat 26 cm
// into the ground (the prototype's tripping kid, 2026-12-05). Worked out from the skin's measurements, so it fits any body.
// The head is the head with everything on it (hat, hair, beard): spec.headBox, measured by the skin, as an ellipsoid.
export function lyingPose(spec, dir = 1) {
  const R = spec.headR ?? 0.29, rz = (spec.torso?.r ?? 0.23) * 0.9, yb = (spec.torso?.h ?? 0.48) * 0.4;
  const hb = spec.headBox || { c: [0, 0, 0], h: [R, R, R] };
  const cy = spec.head[1] + hb.c[1], cz = (spec.head[2] + hb.c[2]) * dir;
  // the lowest point of the head (as an ellipsoid) and of the belly, for a body tilted by p, pelvis on the floor
  const headLow = (p) => cy * Math.cos(p) - cz * Math.sin(p) - Math.hypot(hb.h[1] * Math.cos(p), hb.h[2] * Math.sin(p));
  // the body: the skin's own outline ([depth radius, height] up the torso), else one point on the belly
  const prof = spec.torso?.profile || [[rz, yb]];
  const bellyLow = (p) => Math.min(...prof.map(([r, y]) => y * Math.cos(p) - r * Math.sin(p)));
  // tilt until the two touch the floor together (bisection: the head's low point falls faster than the belly's)
  let lo = 0.6, hi = 1.55;
  if (headLow(hi) - bellyLow(hi) > 0) lo = hi; // (a small head: lie flat on the belly)
  for (let i = 0; i < 40 && hi - lo > 1e-4; i++) { const m = (lo + hi) / 2; if (headLow(m) - bellyLow(m) > 0) lo = m; else hi = m; }
  const p = lo;
  const clear = (q) => -Math.min(headLow(q), bellyLow(q)) + 0.005; // the pelvis height that keeps a body tilted by q off the floor
  return { pitch: p, height: clear(p), clear };
}
// fall({ back, dur })   topple forward (or backward) and stay down, the head and body resting on the floor
defineAction('fall', (cur, o = {}) => {
  cur.base({
    blendIn: 0.05,
    contact: false, // (a fall lands on the floor on purpose)
    init(s0, role) { this.s = { ...s0 }; this.dur = o.dur ?? 0.55; this.lie = lyingPose(role.spec, o.back ? -1 : 1); },
    root() { return this.s; },
    pose(lt, P, role) {
      const spec = role.spec, m = M(spec), k = Math.min(1, (lt / this.dur) ** 2), dir = o.back ? -1 : 1;
      const bounce = lt > this.dur ? Math.max(0, 0.06 * Math.sin((lt - this.dur) * 18) * Math.exp(-(lt - this.dur) * 9)) : 0;
      P.pitch = dir * (this.lie.pitch * k - bounce);
      // (the pelvis comes down as the body tips, never faster than the tilt allows: no frame dips into the floor)
      P.hip = Math.max(-(spec.hipY - this.lie.height) * k, this.lie.clear(Math.abs(P.pitch)) - spec.hipY);
      P.shift = [0, dir * m.leg * 0.25 * k];
      // feet trail behind on the floor, within the legs' reach of the hips (timeline.js keeps planted legs from
      // stretching by pulling the hips down: feet out of reach dragged a lying body into the floor)
      const hipH = spec.hipY + P.hip + spec.hip[1], reach = Math.sqrt(Math.max(0, (m.leg * 0.96) ** 2 - hipH * hipH));
      P.footL = [spec.stance, 0, P.shift[1] - dir * Math.min(reach, m.leg * 0.75) * k]; P.footR = [-spec.stance, 0, P.shift[1] - dir * Math.min(reach * 0.92, m.leg * 0.6) * k];
      // arms flung out ahead, the hands flat on the floor and the elbows out to the sides (not down through the floor)
      const hr = spec.handR ?? 0.04;
      for (const s of ['L', 'R']) { hand(P, spec, s, [sgn(s) * m.arm * 0.75, hr + 0.005 + m.arm * 0.7 * (1 - k), dir * (m.leg * 0.4 + m.arm * 0.6 * k)], Math.min(1, lt / 0.12)); P['pole' + s] = [sgn(s), 0.5 * k, 0]; }
      // legs arc up off the floor if they bend at all
      P.bowL = [0.1, k, 1 - k]; P.bowR = [-0.1, k, 1 - k];
      P._face = lt < this.dur ? 'shock' : o.face || 'worried';
    },
  });
});

// ---- hands ----------------------------------------------------------------------------
const armCh = (h) => sides(h).map((s) => 'arm' + s);

// point(target, { hand, hold })   a straight arm at something
defineAction('point', (cur, target, o = {}) => {
  let side = o.hand;
  cur.over({
    dur: o.hold ?? 1.2, ch: side ? armCh(side) : ['armL', 'armR'], in: 0.26,
    fn(P, w, lt, ctx) {
      const local = ctx.role.toLocal(target, ctx.t, _a), spec = ctx.spec, m = M(spec);
      const s = side || (side = pickSide(o, local));
      const sh = shoulderAt(spec, P, s, _s);
      _b.subVectors(local, sh);
      const d = _b.length();
      _b.multiplyScalar(Math.min(d, m.arm * 0.985) / (d || 1));
      hand(P, spec, s, [sh.x + _b.x, sh.y + _b.y, sh.z + _b.z], w);
      P.twist += 0.12 * w * Math.sign(local.x || 1) * Math.min(1, Math.abs(local.x));
      P.pitch += 0.05 * w;
    },
  });
});

// wave({ hand, dur, high })   hand up, side to side
defineAction('wave', (cur, o = {}) => {
  const s = o.hand || 'R';
  cur.over({
    dur: o.dur ?? 1.5, ch: armCh(s),
    fn(P, w, lt, ctx) {
      const m = M(ctx.spec);
      hand(P, ctx.spec, s, [sgn(s) * (m.sx + m.arm * (0.45 + 0.22 * Math.sin(lt * 11))), m.shY + m.arm * (o.high ?? 0.75), m.arm * 0.12], w);
      P['pole' + s] = [sgn(s), -0.4, -0.2];
    },
  });
});

// reach(target, { hand, hold })   put a hand on something and keep it there
defineAction('reach', (cur, target, o = {}) => {
  let side = o.hand;
  cur.over({
    dur: o.hold ?? Infinity, ch: side ? armCh(side) : ['armL', 'armR'], in: o.in ?? 0.28,
    fn(P, w, lt, ctx) {
      const local = ctx.role.toLocal(target, ctx.t, _a);
      const s = side || (side = pickSide(o, local));
      leanTo(P, ctx.spec, local, Math.min(1, Math.max(0, w)));
      hand(P, ctx.spec, s, [local.x, local.y, local.z], w);
      P['grip' + s] = o.grip === false ? 0 : w;
      P['touch' + s] = w; // (contact.js / spatialcheck: how far this hand has arrived where it is meant to touch)
    },
  });
});

// hold(prop, { hand, grip: { pos, rot }, carry: [x, y, z] in arm lengths })   the prop is in the hand from now on
defineAction('hold', (cur, prop, o = {}) => {
  const s = o.hand || 'R', role = cur.role;
  role.cast.attach(prop, cur.t, role.actor.sockets['hand' + s], o.grip);
  carryCue(cur, s, o);
});
function carryCue(cur, s, o = {}) {
  cur.over({
    dur: Infinity, ch: armCh(s), in: o.in ?? 0.3,
    fn(P, w, lt, ctx) {
      const m = M(ctx.spec), c = o.carry || [0.42, -0.38, 0.52];
      hand(P, ctx.spec, s, [sgn(s) * m.sx * c[0] * 2.4, m.shY + P.hip + m.arm * c[1], m.arm * c[2]], w);
      P['pole' + s] = o.pole || [sgn(s) * 0.9, -0.5, -0.2];
      P['grip' + s] = Math.min(1, Math.max(0, w));
    },
  });
}
// carry({ hand, carry })   keep whatever is in the hand at chest height (use after pickUp when walking on)
defineAction('carry', (cur, o = {}) => carryCue(cur, o.hand || 'R', o));

// pickUp(prop, { hand, grip, dur })   reach for it, take it, bring it to the chest
defineAction('pickUp', (cur, prop, o = {}) => {
  const role = cur.role, dur = o.dur ?? 0.36;
  const w0 = role.stagePos(prop, cur.t, new THREE.Vector3());
  let s = o.hand;
  if (!s) { role.poseAt(cur.t); s = pickSide(o, role.toLocal(w0, cur.t, _a)); }
  cur.over({
    dur, ch: armCh(s), in: dur * 0.85, out: 0.05,
    fn(P, w, lt, ctx) {
      const local = ctx.role.toLocal(w0, ctx.t, _a);
      leanTo(P, ctx.spec, local, Math.min(1, Math.max(0, w)));
      hand(P, ctx.spec, s, [local.x, local.y, local.z], w);
      P['touch' + s] = w;
    },
  });
  role.cast.attach(prop, cur.t + dur, role.actor.sockets['hand' + s], o.grip);
  role.events.push({ t: cur.t + dur, kind: 'grab', pos: w0.toArray() });
  const c2 = cur.after(dur);
  carryCue(c2, s, { ...o, in: 0.3 });
  cur.end = cur.t + dur + 0.3;
  cur._hand = s;
});

// putDown(prop, world position, { hand, rot, dur })   set it down there and let go
defineAction('putDown', (cur, prop, where, o = {}) => {
  const role = cur.role, dur = o.dur ?? 0.36, to = role.stagePos(where, cur.t, new THREE.Vector3());
  let s = o.hand;
  cur.over({
    dur: dur + 0.12, ch: s ? armCh(s) : ['armL', 'armR'], in: dur, out: 0.3,
    fn(P, w, lt, ctx) {
      const local = ctx.role.toLocal(to, ctx.t, _a);
      if (!s) s = pickSide(o, local);
      leanTo(P, ctx.spec, local, Math.min(1, Math.max(0, w)));
      hand(P, ctx.spec, s, [local.x, local.y, local.z], w);
      P['grip' + s] = lt < dur ? 1 : 0;
      P['touch' + s] = w;
    },
  });
  role.cast.attach(prop, cur.t + dur, null, { place: to.toArray(), stage: role.stage, rot: o.rot });
  role.events.push({ t: cur.t + dur, kind: 'drop', pos: to.toArray() });
  cur.end = cur.t + dur + 0.3;
});

// pour(prop, target, { hand, dur, grip, tilt })   lift what is held over the target and tip it
defineAction('pour', (cur, prop, target, o = {}) => {
  const s = o.hand || 'R', role = cur.role, dur = o.dur ?? 2;
  const grip = o.grip || {}, base = new THREE.Euler(...(grip.rot || [0, 0, 0]));
  role.cast.attach(prop, cur.t, role.actor.sockets['hand' + s], {
    ...grip,
    spin(p, lt) {
      const k = ease(lt / 0.5) * ease((dur - lt) / 0.4);
      p.rotation.set(base.x + (o.tilt ?? 1.5) * k, base.y, base.z);
    },
  });
  cur.over({
    dur, ch: ['armL', 'armR', 'body'], in: 0.4, out: 0.35,
    fn(P, w, lt, ctx) {
      const local = ctx.role.toLocal(target, ctx.t, _a), m = M(ctx.spec);
      local.y += m.arm * 0.55;
      leanTo(P, ctx.spec, local, Math.min(1, Math.max(0, w)) * 0.8);
      hand(P, ctx.spec, s, [local.x, local.y, local.z], w);
      const o2 = s === 'L' ? 'R' : 'L';
      hand(P, ctx.spec, o2, [local.x + sgn(o2) * m.arm * 0.3, local.y - m.arm * 0.12, local.z], w);
      P.gripL = P.gripR = Math.min(1, Math.max(0, w));
    },
  });
  role.cast.attach(prop, cur.t + dur, role.actor.sockets['hand' + s], grip);
});

// pullLever(handle position, { hand, dir: [x, y, z], dist, dur, hold })   grab, pull in one straight line, hold
defineAction('pullLever', (cur, handle, o = {}) => {
  let s = o.hand;
  const dur = o.dur ?? 0.5, hold = o.hold ?? 0.8, dir = new THREE.Vector3(...(o.dir || [0, 0, -1])).normalize(), dist = o.dist ?? 0.35;
  cur.role.events.push({ t: cur.t + 0.3 + dur, kind: 'hit', pos: cur.role.stagePos(handle, cur.t, new THREE.Vector3()).toArray() });
  cur.over({
    dur: 0.3 + dur + hold, ch: ['armL', 'armR', 'body'], in: 0.3,
    fn(P, w, lt, ctx) {
      const k = back((lt - 0.3) / dur);
      const wpos = ctx.role.stagePos(handle, ctx.t, _b).addScaledVector(dir, dist * k);
      const local = ctx.role.toLocal(wpos, ctx.t, _a);
      if (!s) s = pickSide(o, local);
      leanTo(P, ctx.spec, local, Math.min(1, Math.max(0, w)));
      hand(P, ctx.spec, s, [local.x, local.y, local.z], w);
      P['grip' + s] = Math.min(1, Math.max(0, w));
      P.pitch -= 0.14 * k * w;
    },
  });
  cur._lever = (t) => back((t - cur.t - 0.3) / dur); // 0..1 lever travel, for the scene to move the lever with
});

// hammer(target, { hand, hits, rate, lift })   strike a point several times; the strike times go to role.events
// Also the base of tap (light, one finger) and of a rubber stamp.
defineAction('hammer', (cur, target, o = {}) => {
  let s = o.hand;
  const times = o.times ? o.times.map((x) => x - cur.t) : Array.from({ length: o.hits ?? 3 }, (_, i) => 0.3 + i * (1 / (o.rate ?? 2.4)));
  const last = times[times.length - 1], lift = o.lift ?? 0.55;
  const wp = cur.role.stagePos(target, cur.t, new THREE.Vector3());
  for (const x of times) cur.role.events.push({ t: cur.t + x, kind: 'hit', pos: wp.toArray() });
  cur.over({
    dur: last + (o.after ?? 0.25), ch: s ? armCh(s) : ['armL', 'armR'], in: Math.min(0.25, times[0] * 0.8),
    fn(P, w, lt, ctx) {
      const local = ctx.role.toLocal(target, ctx.t, _a), m = M(ctx.spec);
      if (!s) s = pickSide(o, local);
      // height above the target: a slow lift, then down fast onto it at each strike time
      let up = 0;
      if (lt > last) up = 0.3 * ease((lt - last) / 0.2);
      else for (let i = 0; i < times.length; i++) {
        const t0 = i ? times[i - 1] : times[0] - 0.3, t1 = times[i];
        if (lt >= t0 && lt <= t1) up = Math.sin(Math.PI * ((lt - t0) / (t1 - t0)) ** 1.8);
      }
      leanTo(P, ctx.spec, local, Math.min(1, Math.max(0, w)) * 0.7);
      hand(P, ctx.spec, s, [local.x, local.y + m.arm * lift * up, local.z - m.arm * 0.12 * up], w);
      P['grip' + s] = o.grip === false ? 0 : Math.min(1, Math.max(0, w));
      if (up < 0.05) P['touch' + s] = w;
    },
  });
});
// tap(target, [times])   poke at something at exact times (seconds on the video clock)
defineAction('tap', (cur, target, times, o = {}) => cur.hammer(target, { times, lift: 0.22, grip: false, after: 0.5, ...o }));

// write(point on the paper, { hand, dur })   small quick strokes, head down
defineAction('write', (cur, where, o = {}) => {
  const s = o.hand || 'R';
  cur.over({
    dur: o.dur ?? 2, ch: [...armCh(s), 'head'], in: 0.3,
    fn(P, w, lt, ctx) {
      const local = ctx.role.toLocal(where, ctx.t, _a), m = M(ctx.spec);
      leanTo(P, ctx.spec, local, Math.min(1, Math.max(0, w)) * 0.6);
      // strokes at about 3 Hz: faster ones (8 to 13 Hz) alias at 30 fps and shook the head and hat brim frame to frame,
      // which read as a flickering face in close-ups (027 QA, 2026-11-27)
      hand(P, ctx.spec, s, [local.x + m.arm * 0.06 * Math.sin(lt * 6.5) + m.arm * 0.1 * Math.sin(lt * 1.9), local.y + m.arm * 0.01 * Math.abs(Math.sin(lt * 9.5)), local.z + m.arm * 0.03 * Math.sin(lt * 5.3)], w);
      P['grip' + s] = Math.min(1, Math.max(0, w));
      P['touch' + s] = w;
      P.head[1] += 0.3 * w;
      P.pitch += 0.06 * w;
    },
  });
});

// swing(target, { at, wind, lift, back, rebound, after, hand, both })   one big overhead blow (a sledgehammer, an axe):
// the hand winds up over the shoulder for `wind` seconds, comes down fast onto `target` (a hand position) at the video
// time `at`, bounces back by `rebound` (share of an arm) and settles. both: the other hand grips just below it.
// The body leans back on the windup and into the blow. The strike time goes to role.events as a 'hit'.
defineAction('swing', (cur, target, o = {}) => {
  const ts = (o.at ?? cur.t + (o.wind ?? 0.7) + 0.12) - cur.t, wind = o.wind ?? 0.7, fall = o.fall ?? 0.13, after = o.after ?? 0.5;
  const lift = o.lift ?? 0.9, bk = o.back ?? 0.35, reb = o.rebound ?? 0.25;
  let s = o.hand;
  cur.role.events.push({ t: cur.t + ts, kind: 'hit', pos: cur.role.stagePos(target, cur.t + ts, new THREE.Vector3()).toArray() });
  cur.over({
    dur: ts + after, ch: o.both ? ['armL', 'armR', 'body'] : [...armCh(s || 'R'), 'body'], in: 0.01, easeIn: (x) => Math.min(1, Math.max(0, x)), out: 0.3,
    fn(P, w, lt, ctx) {
      const local = ctx.role.toLocal(target, ctx.t, _a), m = M(ctx.spec);
      if (!s) s = pickSide(o, local);
      const sh = shoulderAt(ctx.spec, P, s, _s);
      const top = [sh.x * 0.4, sh.y + m.arm * lift, sh.z - m.arm * bk];
      let pos, lean = 0, wk = w;
      const t0 = ts - fall - wind, t1 = ts - fall;
      if (lt < t1) { const k = ease((lt - t0) / wind); pos = top; wk = w * k; lean = -0.16 * k; } // from whatever the arm was doing up to the top
      else if (lt < ts) { const k = ((lt - t1) / fall) ** 2; pos = [lerp(top[0], local.x, k), lerp(top[1], local.y, k), lerp(top[2], local.z, k)]; lean = lerp(-0.16, 0.2, k); }
      else { const b = Math.sin(Math.PI * Math.min(1, (lt - ts) / (after * 0.7))) * Math.exp(-(lt - ts) * 2); pos = [local.x, local.y + m.arm * reb * b, local.z - m.arm * reb * 0.3 * b]; lean = 0.2 * (1 - ease((lt - ts) / after)); }
      hand(P, ctx.spec, s, pos, wk);
      P['pole' + s] = [sgn(s) * 0.9, -0.25, -0.45];
      P['grip' + s] = Math.min(1, Math.max(0, w));
      if (o.both) {
        const s2 = s === 'L' ? 'R' : 'L';
        hand(P, ctx.spec, s2, [pos[0] - sgn(s) * m.sx * 0.15, pos[1] - m.arm * 0.12, pos[2] - m.arm * 0.06], wk);
        P['pole' + s2] = [sgn(s2) * 0.9, -0.25, -0.45];
        P['grip' + s2] = Math.min(1, Math.max(0, w));
      }
      P.pitch += lean * w;
      P.hip -= (lt > ts - 0.05 && lt < ts + 0.3 ? 0.03 * Math.sin(Math.PI * (lt - ts + 0.05) / 0.35) : 0) * w;
    },
  });
});

// handsOnHips({ dur })
defineAction('handsOnHips', (cur, o = {}) => {
  cur.over({
    dur: o.dur ?? Infinity, ch: ['armL', 'armR'],
    fn(P, w, lt, ctx) {
      const m = M(ctx.spec);
      for (const s of ['L', 'R']) {
        hand(P, ctx.spec, s, [sgn(s) * m.sx * 1.32, ctx.spec.hipY + P.hip + m.arm * 0.08, m.arm * 0.08], w);
        P['pole' + s] = [sgn(s), 0, -0.3];
      }
    },
  });
});

// foldArms({ dur })   arms crossed over the chest, each hand tucked toward the other elbow, elbows out (a stern stance)
defineAction('foldArms', (cur, o = {}) => {
  cur.over({
    dur: o.dur ?? Infinity, ch: ['armL', 'armR'], in: 0.3,
    fn(P, w, lt, ctx) {
      const m = M(ctx.spec);
      for (const s of ['L', 'R']) {
        hand(P, ctx.spec, s, [-sgn(s) * m.sx * 0.7, m.shY + P.hip - m.arm * (s === 'L' ? 0.34 : 0.4), m.arm * (s === 'L' ? 0.3 : 0.36)], w);
        P['pole' + s] = [sgn(s), -0.4, 0.5];
      }
    },
  });
});

// ---- head ------------------------------------------------------------------------------
// lookAt(target, { dur, eyes })   turn the head (and the eyes a little further) toward something
defineAction('lookAt', (cur, target, o = {}) => {
  cur.over({
    dur: o.dur ?? Infinity, ch: ['head'], in: 0.2, easeIn: back,
    fn(P, w, lt, ctx) {
      const l = ctx.role.toLocal(target, ctx.t, _a), m = M(ctx.spec);
      const yaw = Math.atan2(l.x, l.z) - P.twist, pitch = -Math.atan2(l.y - (m.headY + P.hip), Math.hypot(l.x, l.z));
      const cy = Math.max(-1.15, Math.min(1.15, yaw)), cp = Math.max(-0.6, Math.min(0.6, pitch));
      P.head[0] += cy * w;
      P.head[1] += cp * w;
      P.look = [Math.max(-0.25, Math.min(0.25, (yaw - cy) + cy * 0.12)) * w, 0];
    },
  });
});
// nod(times)   shakeHead(times)
defineAction('nod', (cur, n = 2, o = {}) => {
  const dur = n * 0.34;
  cur.over({ dur, ch: ['headBob'], in: 0.05, out: 0.1, fn(P, w, lt) { P.head[1] += 0.3 * w * Math.max(0, Math.sin((lt / 0.34) * TAU - 0.4)) ; } });
});
defineAction('shakeHead', (cur, n = 2, o = {}) => {
  const dur = n * 0.4;
  cur.over({ dur, ch: ['headBob'], in: 0.05, out: 0.1, fn(P, w, lt) { P.head[0] += 0.48 * w * Math.sin((lt / 0.4) * TAU); } });
});

// ---- reactions: whole-body, with their own face for as long as they last ---------------------
const react = (name, dflt, ch, fn) => defineAction(name, (cur, dur = dflt, o = {}) => {
  cur.over({ dur, ch, in: o.in ?? 0.14, out: 0.2, o, fn(P, w, lt, ctx, c) { fn(P, w, lt, ctx, o, dur); } });
});
react('laugh', 1.5, ['body', 'headBob'], (P, w, lt, ctx, o) => {
  if (w > 0.4) P._face = 'laugh';
  const b = Math.sin(lt * 31);
  P.hip += 0.012 * w * b;
  P.pitch -= 0.1 * w;
  P.head[1] -= 0.22 * w + 0.05 * w * b;
  P.roll += 0.03 * w * Math.sin(lt * 15.5);
});
react('shrug', 1.1, ['armL', 'armR', 'body'], (P, w, lt, ctx, o) => {
  const m = M(ctx.spec);
  for (const s of ['L', 'R']) {
    hand(P, ctx.spec, s, [sgn(s) * (m.sx + m.arm * 0.62), m.shY + P.hip + m.arm * 0.12, m.arm * 0.16], w);
    P['pole' + s] = [sgn(s) * 0.5, -1, -0.1];
  }
  P.hip += 0.018 * w;
  P.head[2] += 0.14 * w;
  if (w > 0.4 && o.face !== false) P._face = o.face || 'smug';
});
react('flinch', 0.6, ['armL', 'armR', 'body'], (P, w, lt, ctx, o) => {
  const m = M(ctx.spec);
  P.pitch -= 0.26 * w;
  P.hip -= 0.03 * w;
  for (const s of ['L', 'R']) hand(P, ctx.spec, s, [sgn(s) * m.sx * 0.8, m.shY + m.arm * 0.28, m.arm * 0.55], w);
  if (w > 0.3) P._face = 'shock';
});
react('facepalm', 1.4, ['armR', 'head'], (P, w, lt, ctx, o) => {
  const m = M(ctx.spec);
  hand(P, ctx.spec, 'R', [-m.sx * 0.2, m.headY + P.hip - ctx.spec.head[1] * 0.02, ctx.spec.head[2] + (ctx.spec.headR || m.arm * 0.5) * 0.98], w);
  P.poleR = [-1, -0.4, 0];
  P.head[1] += 0.28 * w;
  if (w > 0.5) P._face = 'deadpan';
  if (w > 0.5) P.blink = 1;
});
// strokeChin(dur): a hand to the chin (or to the front of a beard: the skin says where, in spec.chin), stroking down it
react('strokeChin', 1.8, ['armR', 'head'], (P, w, lt, ctx, o) => {
  const sp = ctx.spec, m = M(sp), c = sp.chin || [0, -0.37 * (sp.headR || m.arm * 0.5) * 2, 0.45 * (sp.headR || m.arm * 0.5) * 2];
  const stroke = 0.5 - 0.5 * Math.cos(lt * 5.5); // down and up
  hand(P, sp, 'R', [-m.sx * 0.12, m.headY + P.hip + c[1] - 0.12 * (sp.headR || 0.1) * stroke, sp.head[2] + c[2]], w);
  P.poleR = [-0.7, -0.7, 0.8]; // the elbow down and forward, so the forearm comes to the chin from in front
  P.head[0] -= 0.12 * w;
  if (w > 0.5) P._face = 'think';
});
react('cheer', 1.4, ['armL', 'armR', 'body'], (P, w, lt, ctx, o) => {
  const m = M(ctx.spec), b = Math.abs(Math.sin(lt * 9));
  for (const s of ['L', 'R']) {
    hand(P, ctx.spec, s, [sgn(s) * (m.sx + m.arm * 0.45), m.shY + P.hip + m.arm * (0.72 + 0.1 * b), m.arm * 0.08], w);
    P['pole' + s] = [sgn(s), -0.2, -0.2];
  }
  // a little hop on the spot; seated, the seat and the feet stay put and only the body bounces (027's audience lifted
  // off the floor, spatialcheck 2026-11-27)
  if (P.seated) P.pitch -= 0.05 * w * b;
  else { P.hip += 0.03 * w * b; P.footL[1] += 0.03 * w * b; P.footR[1] += 0.03 * w * b; }
  if (w > 0.4) P._face = 'laugh';
});
react('gasp', 0.9, ['body', 'armL', 'armR'], (P, w, lt, ctx, o) => {
  const m = M(ctx.spec);
  P.hip += 0.02 * w;
  P.pitch -= 0.1 * w;
  for (const s of ['L', 'R']) hand(P, ctx.spec, s, [sgn(s) * (m.sx + m.arm * 0.3), m.shY + P.hip - m.arm * 0.62, m.arm * 0.22], w);
  if (w > 0.3) P._face = 'shock';
});

// handsUp(dur, { face, high })   both hands up beside the head, palms out (a surrender, an arrest); added for 020
react('handsUp', 2.0, ['armL', 'armR', 'body'], (P, w, lt, ctx, o) => {
  const m = M(ctx.spec);
  for (const s of ['L', 'R']) {
    hand(P, ctx.spec, s, [sgn(s) * (m.sx + m.arm * 0.3), m.shY + P.hip + m.arm * (o.high ?? 0.6), m.arm * 0.06], w);
    P['pole' + s] = [sgn(s), -0.7, -0.2];
  }
  P.pitch -= 0.05 * w;
  if (w > 0.3 && o.face !== false) P._face = o.face || 'worried';
});

// coverEars(dur, { face })   both hands clapped over the ears, head ducked, a wince (a loud bang); added for 029
react('coverEars', 1.6, ['armL', 'armR', 'body', 'headBob'], (P, w, lt, ctx, o) => {
  const m = M(ctx.spec), R = ctx.spec.headR || m.arm * 0.5, hz = ctx.spec.head[2];
  for (const s of ['L', 'R']) {
    hand(P, ctx.spec, s, [sgn(s) * R * 1.02, m.headY + P.hip - R * 0.08, hz - R * 0.05], w);
    P['pole' + s] = [sgn(s), -0.3, 0.2];
  }
  P.head[1] += 0.12 * w;
  P.pitch += 0.06 * w;
  P.hip -= 0.02 * w * (0.6 + 0.4 * Math.sin(lt * 18) * Math.exp(-lt * 3));
  if (w > 0.3 && o.face !== false) P._face = o.face || 'angry';
});
// binoculars(dur, { face })   both hands up in front of the eyes, as if holding binoculars or a camera; put the prop in
// the right hand with hold() or cast.attach(); added for 029
react('binoculars', 2.0, ['armL', 'armR'], (P, w, lt, ctx, o) => {
  const m = M(ctx.spec), R = ctx.spec.headR || m.arm * 0.5, hz = ctx.spec.head[2];
  for (const s of ['L', 'R']) {
    hand(P, ctx.spec, s, [sgn(s) * R * 0.3, m.headY + P.hip - R * 0.12, hz + R * 1.35], w);
    P['pole' + s] = [sgn(s), -0.8, -0.1];
  }
  if (w > 0.3 && o.face) P._face = o.face;
});

// clutchBelly(dur, { face })   both hands pressed on the stomach, hunched forward (feeling sick); added for 034
react('clutchBelly', 2.0, ['armL', 'armR', 'body', 'headBob'], (P, w, lt, ctx, o) => {
  const m = M(ctx.spec);
  for (const s of ['L', 'R']) {
    hand(P, ctx.spec, s, [sgn(s) * m.sx * 0.32, ctx.spec.hipY + P.hip + m.arm * 0.3, m.arm * 0.44], w);
    P['pole' + s] = [sgn(s), -0.5, -0.3];
  }
  P.pitch += 0.2 * w;
  P.hip -= 0.025 * w;
  P.head[1] += 0.08 * w;
  P.roll += 0.035 * w * Math.sin(lt * 2.4);
  if (w > 0.3 && o.face !== false) P._face = o.face || 'sad';
});
// salute(dur, { hand, face })   a military salute: the hand's edge snapped up to the brow over the eye on its side, the
// elbow out to the side, chest up (dur may be Infinity: held); the face only changes if `face` is given; added for 102
defineAction('salute', (cur, dur = 2.0, o = {}) => {
  const s = o.hand || 'R';
  cur.over({
    dur, ch: [...armCh(s), 'body'], in: o.in ?? 0.16, out: 0.25,
    fn(P, w, lt, ctx) {
      const m = M(ctx.spec), R = ctx.spec.headR || m.arm * 0.5, hz = ctx.spec.head[2];
      hand(P, ctx.spec, s, [sgn(s) * R * 0.72, m.headY + P.hip + R * 0.3, hz + R * 0.8], w);
      P['pole' + s] = [sgn(s), 0.1, 0.35];
      P.pitch -= 0.04 * w;
      if (w > 0.3 && o.face) P._face = o.face;
    },
  });
});
// drink(prop, { hand, dur, grip: { pos }, tilt })   bring what is held up to the mouth, tip it and the head back,
// then lower it to where it was carried. While it lasts the prop is kept upright in the actor's own frame and tipped
// toward the face by up to `tilt` radians (negative = rim toward the face); added for 034
const _dq = new THREE.Quaternion(), _dq2 = new THREE.Quaternion(), _de = new THREE.Euler();
defineAction('drink', (cur, prop, o = {}) => {
  const s = o.hand || 'R', role = cur.role, dur = o.dur ?? 1.4, grip = o.grip || {}, tip = o.tilt ?? -1.2;
  const tipK = (lt) => ease((lt - 0.3) / 0.3) * ease((dur - 0.25 - lt) / 0.3);
  role.cast.attach(prop, cur.t, role.actor.sockets['hand' + s], {
    ...grip,
    spin(p, lt) {
      p.parent.updateWorldMatrix(true, false);
      const inv = p.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
      role.actor.g.getWorldQuaternion(_dq);
      p.position.set(...(grip.pos || [0, 0, 0])).applyQuaternion(_dq).applyQuaternion(inv); // the grip offset, in the actor's frame
      _dq.multiply(_dq2.setFromEuler(_de.set(tip * tipK(lt), 0, 0)));
      p.quaternion.copy(inv.multiply(_dq));
    },
  });
  cur.over({
    dur, ch: ['arm' + s, 'head'], in: 0.3, out: 0.35,
    fn(P, w, lt, ctx) {
      const m = M(ctx.spec), R = ctx.spec.headR || m.arm * 0.5, hz = ctx.spec.head[2], k = tipK(lt);
      hand(P, ctx.spec, s, [sgn(s) * R * 0.3, m.headY + P.hip - R * (0.75 - 0.2 * k), hz + R * (1.25 - 0.15 * k)], w);
      P['pole' + s] = [sgn(s), -0.7, -0.2];
      P['grip' + s] = 1;
      P.head[1] -= 0.32 * k * w;
      P.pitch -= 0.05 * k * w;
    },
  });
  role.cast.attach(prop, cur.t + dur, role.actor.sockets['hand' + s], grip);
  cur.end = cur.t + dur;
});

// crackKnuckles({ hand, dur, pops: [video times], face })   both hands together in front of the chest, the other hand
// pressing the knuckles of `hand` (default 'L'); before each pop time a squeeze builds, and on it the hands snap apart a
// little and the shoulders jolt. Pure function of t; added for 038
defineAction('crackKnuckles', (cur, o = {}) => {
  const s = o.hand || 'L', other = s === 'L' ? 'R' : 'L', dur = o.dur ?? 1.4;
  const pops = (o.pops || [cur.t + dur * 0.45]).map((p) => p - cur.t);
  cur.over({
    dur, ch: ['armL', 'armR', 'body'], in: o.in ?? 0.25, out: 0.3,
    fn(P, w, lt, ctx) {
      const m = M(ctx.spec);
      let k = 0, snap = 0;
      for (const p of pops) {
        const d = lt - p;
        if (d > -0.16 && d <= 0) k = Math.max(k, 1 + d / 0.16);
        if (d > 0 && d < 0.35) snap = Math.max(snap, Math.exp(-d * 12));
      }
      const y = m.shY + P.hip - m.arm * 0.5, z = m.arm * 0.52, cx = sgn(s) * m.sx * 0.18;
      hand(P, ctx.spec, s, [cx, y - 0.01 * k + 0.015 * snap, z - 0.02 * k], w);
      hand(P, ctx.spec, other, [cx - sgn(s) * m.sx * (0.3 - 0.12 * k + 0.18 * snap), y + 0.01 + 0.02 * snap, z + 0.05 - 0.03 * k + 0.03 * snap], w);
      P['pole' + s] = [sgn(s), -0.6, -0.3];
      P['pole' + other] = [-sgn(s), -0.6, -0.3];
      P.pitch += (0.06 + 0.04 * k) * w;
      P.hip -= 0.012 * k * w;
      P.roll += 0.03 * snap * w * sgn(s);
      if (w > 0.3 && o.face) P._face = o.face;
    },
  });
});

// walkRound({ centre: [x, z], r, angle: (t) => radians, off, y, lean, dur })   walk round and round a circle (men pushing
// a capstan's bars). The actor stands at centre + r * (cos a, sin a), a = angle(t) + off, facing the way round, and
// steps in time with the distance covered, so feet never slide. angle(t) is a pure function of video time that only
// grows or only shrinks (the place turns its capstan with the same function). Put the hands on the bar with reach().
// Footfalls go to cast.events() for the first `dur` seconds (default 12). Added for 040
defineAction('walkRound', (cur, o = {}) => {
  const [cx, cz] = o.centre || [0, 0], r = o.r ?? 2, y = o.y ?? 0, off = o.off ?? 0, ang = o.angle || (() => 0);
  const st = { half: 0.34, duty: 0.56, lift: 0.07, crouch: 0.03, swing: 0 };
  cur.base({
    blendIn: o.blend ?? 0.3,
    init(s0, role) {
      this.dur = Infinity;
      this.a0 = ang(this.t0);
      this.half = st.half * role.spec.legLen;
      const stride = this.half / st.duty, span = o.dur ?? 12;
      let k = 1;
      for (let lt = 0; lt <= span; lt += 1 / 60) {
        if (Math.abs(ang(this.t0 + lt) - this.a0) * r < k * stride) continue;
        const a = ang(this.t0 + lt) + off;
        role.stepEvents.push({ t: this.t0 + lt, kind: 'step', pos: [cx + r * Math.cos(a), y, cz + r * Math.sin(a)] });
        k++;
      }
    },
    root(lt) {
      const t = this.t0 + lt, a = ang(t) + off, d = Math.sign(ang(t + 0.05) - ang(t - 0.05)) || 1;
      return { x: cx + r * Math.cos(a), y, z: cz + r * Math.sin(a), yaw: Math.atan2(-Math.sin(a) * d, Math.cos(a) * d) };
    },
    pose(lt, P, role) {
      const gone = Math.abs(ang(this.t0 + lt) - this.a0) * r, L = role.spec.legLen;
      gait(P, role.spec, (gone * st.duty) / (2 * this.half) + 0.25, { ...st, half: this.half, lift: st.lift * L, crouch: st.crouch * L });
      P.pitch += o.lean ?? 0.22;
    },
  });
});

// kick(target, { at, foot, wind, after })   a football kick: the foot draws back, swings through the ball at the video
// time `at` (target = where the ball is then, for the 'hit' event), follows through high and comes back down. The body
// leans over the ball on the backswing and back on the follow-through; the arms go out for balance. Added for 048
defineAction('kick', (cur, target, o = {}) => {
  const s = o.foot || 'R', wind = o.wind ?? 0.4, after = o.after ?? 0.6, ts = (o.at ?? cur.t + wind + 0.1) - cur.t;
  const pos = target ? cur.role.stagePos(target, cur.t + ts, new THREE.Vector3()).toArray() : null;
  if (pos) cur.role.events.push({ t: cur.t + ts, kind: 'hit', pos });
  // [local time, foot z, foot y (in leg lengths), lean]
  const K = [[ts - wind - 0.1, 0, 0, 0], [ts - 0.12, -0.5, 0.3, 0.08], [ts, 0.32, 0.1, 0.02], [ts + 0.22, 0.62, 0.5, -0.16], [ts + after, 0.04, 0, 0]];
  const at = (lt) => {
    if (lt <= K[0][0]) return K[0];
    for (let i = 0; i < K.length - 1; i++) {
      if (lt > K[i + 1][0]) continue;
      const u = ease((lt - K[i][0]) / (K[i + 1][0] - K[i][0]));
      return [lt, ...[1, 2, 3].map((j) => lerp(K[i][j], K[i + 1][j], u))];
    }
    return K[K.length - 1];
  };
  cur.over({
    dur: ts + after, ch: ['leg' + s, 'body', 'armL', 'armR'], in: 0.12, out: 0.2,
    fn(P, w, lt, ctx) {
      const sp = ctx.spec, L = sp.legLen, m = M(sp), [, z, y, lean] = at(lt), f = P['foot' + s];
      P['foot' + s] = [lerp(f[0], sgn(s) * sp.stance * 0.5, w), lerp(f[1], y * L, w), lerp(f[2], z * L, w)];
      P['bow' + s] = [0, -0.2, 1];
      P['toe' + s] = sgn(s) * 0.05;
      P.pitch += lean * w;
      const k = Math.min(1, Math.abs(z) * 2) * w;
      for (const h of ['L', 'R']) {
        const fwd = h === s ? -1 : 1; // the arm opposite the kicking leg swings forward
        hand(P, sp, h, [sgn(h) * (m.sx + m.arm * 0.5), m.shY + P.hip - m.arm * 0.35, fwd * m.arm * 0.3 * Math.sign(z || 1)], k);
        P['pole' + h] = [sgn(h), -0.4, -0.3];
      }
    },
  });
});

// shuffleTo(target, { speed, yaw })   walk to a point while keeping the body turned to `yaw` (default: as it stands):
// side steps and back steps, short and planted, for a rope team that follows what it pulls. The feet step along the
// way travelled, seen from the body. Footfalls go to cast.events() like a walk's. Added for 059
defineAction('shuffleTo', (cur, target, o = {}) => {
  const style = { kind: 'step', speed: 0.9, half: 0.22, duty: 0.6, lift: 0.05, swing: 0.04 };
  cur.base({
    blendIn: 0.2,
    solid: true,
    init(s0, role) {
      const m = M(role.spec), w = role.stagePos(target, this.t0, _a);
      this.s0 = { ...s0 };
      this.to = { x: w.x, y: s0.y, z: w.z };
      const dx = this.to.x - s0.x, dz = this.to.z - s0.z;
      this.dist = Math.hypot(dx, dz);
      this.yaw = o.yaw ?? s0.yaw;
      this.a = (this.dist > 1e-3 ? Math.atan2(dx, dz) : this.yaw) - this.yaw; // the way travelled, in the body's own frame
      this.speed = o.speed ?? style.speed * m.leg;
      this.dur = this.dist / this.speed + 0.12;
      this.half = style.half * m.leg;
      const cycle = (2 * this.half) / (style.duty * this.speed), n = Math.floor((this.dur / cycle) * 2), ground = role.groundAt;
      for (let i = 1; i <= n; i++) {
        const k = Math.min(1, ((i * cycle) / 2) / this.dur), sx = lerp(s0.x, this.to.x, k), sz = lerp(s0.z, this.to.z, k);
        role.stepEvents.push({ t: this.t0 + (i * cycle) / 2, kind: 'step', pos: [sx, ground ? ground(sx, sz) : s0.y, sz] });
      }
    },
    gone(lt) {
      const T = this.dur, a = Math.min(0.22, T / 3), x = Math.min(Math.max(lt, 0), T), v = this.dist / (T - a);
      if (x < a) return (v * x * x) / (2 * a);
      if (x > T - a) return this.dist - (v * (T - x) ** 2) / (2 * a);
      return v * (x - a / 2);
    },
    root(lt) {
      const k = this.dist > 1e-6 ? this.gone(lt) / this.dist : 1;
      let d = this.yaw - this.s0.yaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      return { x: lerp(this.s0.x, this.to.x, k), y: this.s0.y, z: lerp(this.s0.z, this.to.z, k), yaw: this.s0.yaw + d * ease(lt / 0.3) };
    },
    pose(lt, P, role) {
      if (lt >= this.dur) return;
      const phase = (this.gone(lt) * style.duty) / (2 * this.half) + 0.25;
      const edge = Math.min(1, lt / 0.15, (this.dur - lt) / 0.15);
      gait(P, role.spec, phase, { ...style, half: this.half * edge, lift: style.lift * role.spec.legLen * edge, swing: style.swing * edge });
      const sa = Math.sin(this.a), ca = Math.cos(this.a);
      for (const s of ['L', 'R']) { const f = P['foot' + s]; P['foot' + s] = [f[0] + f[2] * sa, f[1], f[2] * ca]; }
    },
  });
});

// haul(target, { hand, gap, lean, pull: (t) => 0..1, hold, in })   both hands on a rope, the `hand` (default 'R') at
// `target` (a point or a function of t: where the rope passes the actor), the other `gap` metres further along it toward
// the body; the body leans back away from the rope by up to `lean` radians, as much as pull(t) says (a team that pulls
// in turns). The hands stay within the arms' reach. Added for 059
const _hc = new THREE.Vector3();
defineAction('haul', (cur, target, o = {}) => {
  const front = o.hand || 'R', rear = front === 'R' ? 'L' : 'R', gap = o.gap ?? 0.3;
  cur.over({
    dur: o.hold ?? Infinity, ch: ['armL', 'armR'], in: o.in ?? 0.3,
    fn(P, w, lt, ctx) {
      const sp = ctx.spec, m = M(sp), k = Math.min(1, Math.max(0, o.pull ? o.pull(ctx.t) : 1));
      P.pitch -= (o.lean ?? 0.28) * k * w;
      const local = ctx.role.toLocal(target, ctx.t, _a);
      for (const s of [front, rear]) {
        const sh = shoulderAt(sp, P, s, _s);
        _b.copy(local);
        if (s === rear) { _hc.set(0, sh.y, 0).sub(local).setY(0); const d = _hc.length() || 1; _b.addScaledVector(_hc, Math.min(gap, d * 0.5) / d); }
        _b.sub(sh);
        const d = _b.length();
        _b.multiplyScalar(Math.min(d, m.arm * 0.97) / (d || 1)).add(sh);
        hand(P, sp, s, [_b.x, _b.y, _b.z], w);
        P['grip' + s] = w;
        P['touch' + s] = w;
      }
    },
  });
});

// The names of everything defined here, for the gym.

// ---- in a car (kit/toy/car.js makeDriveCar; added 2026-12-05 for the stickman prototype) ------------------------------
// The driver lives in the car's body (makeCast(car.userData.rig.cabin)), so he dips, pitches and rolls with it.
//   d.at(t).walkTo(R.outside, { yaw: Math.PI }).then.getIn({ car }).then.drive({ car, sway, steer })
// A point in the car's space (relative to the seat root) -> the actor's space, for an actor turned to `yaw`.
function carLocal(p, yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c];
}
function getInCue(R, o) {
  return {
    blendIn: 0, // (its first frame is exactly the standing pose at rig.outside, so nothing jumps)
    ignoreGround: true,
    contact: false,
    init(s0, role) {
      this.dur = o.dur ?? 1.7;
      const [x, y, z] = R.seatRoot;
      this.s = { x, y, z };
      const out = R.outside[2] - z;
      this.k = { out, edge: out * 0.5, FY: y - R.outside[1], st: role.spec.stance, pedal: [R.pedal.position.x - x - 0.02, R.pedal.position.y - y - 0.01] };
      role.events.push({ t: this.t0 + this.dur * 0.38, kind: 'sit', pos: [x, y, z] });
    },
    yawAt(lt) {
      const u = Math.min(1, Math.max(0, lt / this.dur));
      return u < 0.4 ? Math.PI : Math.PI - (Math.PI / 2) * ease((u - 0.4) / 0.45);
    },
    root(lt) { return { ...this.s, yaw: this.yawAt(lt) }; },
    pose(lt, P, role) {
      const spec = role.spec, k = this.k, u = Math.min(1, Math.max(0, lt / this.dur)), yaw = this.yawAt(lt);
      const a = ease(Math.min(1, u / 0.4)), b = ease(Math.max(0, Math.min(1, (u - 0.4) / 0.45)));
      // the pelvis: from over the kerb, back onto the seat's edge, then across onto the seat
      const pz = u < 0.4 ? lerp(k.out, k.edge, a) : lerp(k.edge, 0, b);
      const pel = carLocal([0, 0, pz], yaw);
      P.shift = [pel[0], pel[2]];
      P.hip = lerp(-k.FY, R.seatH - spec.hipY, a);
      P.pitch = (u < 0.4 ? 0.36 * Math.sin(Math.PI * a) : 0) + 0.14 * Math.sin(Math.PI * b) + 0.04 * b;
      P.head = [0, 0.18 * Math.sin(Math.PI * Math.min(1, u / 0.5)), 0];
      // the feet: planted outside while he sits, then up over the sill and onto the pedals, the near one first
      for (const [side, sx, lag] of [['L', -1, 0], ['R', 1, 0.12]]) {
        const start = [sx * k.st, -k.FY, k.out + 0.03]; // (facing -z, the left foot is at -x)
        const end = [k.pedal[0], k.pedal[1], (side === 'L' ? -1 : 1) * 0.09];
        const e = ease(Math.max(0, Math.min(1, (u - 0.42 - lag) / 0.4)));
        const p = [lerp(start[0], end[0], e), lerp(start[1], end[1], e) + 0.2 * Math.sin(Math.PI * e), lerp(start[2], end[2], e)];
        P['foot' + side] = carLocal(p, yaw);
      }
      P.bowL = [0.15, 1, 0.6]; P.bowR = [-0.15, 1, 0.6];
      P.toeL = 0.1; P.toeR = -0.1;
      P.seated = u > 0.3;
      if (u > 0.3) { // hands come to the lap as he settles
        const w = ease((u - 0.3) / 0.5), L = spec.legLen, lapY = P.hip + spec.hipY + L * 0.13, hy = spec.hipY + P.hip + 0.12;
        P.handL = [lerp(spec.shoulder[0] + 0.08, spec.hip[0] + L * 0.05, w), lerp(hy, lapY, w), lerp(0.05, L * 0.4, w)];
        P.handR = [lerp(-spec.shoulder[0] - 0.08, -spec.hip[0] - L * 0.05, w), lerp(hy, lapY, w), lerp(0.05, L * 0.4, w)];
      }
    },
  };
}
// getIn({ car, dur })   from standing at rig.outside with his back to the car (yaw PI): sit down onto the seat's edge,
// ducking under the roof, then swivel to face forward, lifting the legs in over the sill onto the pedals
defineAction('getIn', (cur, o = {}) => { cur.base(getInCue(o.car.userData.rig, o)); });
// getOut({ car, dur })   getIn backwards: swivel out, feet down over the sill, stand up at rig.outside (back to the car)
defineAction('getOut', (cur, o = {}) => {
  const R = o.car.userData.rig, inner = getInCue(R, o);
  cur.base({
    blendIn: 0.25,
    ignoreGround: true,
    contact: false,
    init(s0, role) {
      inner.t0 = this.t0;
      inner.init(s0, role);
      role.events.pop(); // (no 'sit' on the way out)
      this.dur = inner.dur;
    },
    root(lt) {
      if (lt >= this.dur) { const [x, y, z] = R.outside; return { x, y, z, yaw: Math.PI }; }
      return inner.root(this.dur - lt);
    },
    pose(lt, P, role) { if (lt < this.dur) inner.pose(this.dur - lt, P, role); },
  });
});

// drive({ car, sway: (t) => [forward, sideways] (body lean, already sprung by the caller), steer: (t) => rad, look })
// On the seat, hands on the wheel at ten and two (they turn with it), feet on the pedals. The body leans back when the
// car speeds up, forward when it brakes, out of a turn when it corners, and the head looks into the turn.
defineAction('drive', (cur, o = {}) => {
  const R = o.car.userData.rig;
  cur.base({
    blendIn: o.blend ?? 0.35,
    ignoreGround: true,
    contact: false,
    init() { const [x, y, z] = R.seatRoot; this.s = { x, y, z, yaw: R.yaw }; this.dur = 0; },
    root() { return this.s; },
    pose(lt, P, role) {
      const spec = role.spec, t = this.t0 + lt;
      const [x, y] = R.seatRoot;
      P.hip = R.seatH - spec.hipY;
      const pz = R.pedal.position.x - x - 0.02, py = R.pedal.position.y - y - 0.01;
      P.footL = [0.09, py, pz]; P.footR = [-0.09, py, pz];
      P.bowL = [0.2, 1, 0.5]; P.bowR = [-0.2, 1, 0.5];
      P.toeL = 0.05; P.toeR = -0.05;
      P.seated = true;
      const [fw, sd] = o.sway ? o.sway(t) : [0, 0];
      P.pitch = 0.06 - 0.05 * fw;
      P.roll = -0.06 * sd;
      const st = o.steer ? o.steer(t) : 0;
      P.head = [st * 1.6 + (o.look ? o.look(t) : 0), -0.02 + 0.015 * fw, 0.05 * sd];
      for (const s of ['L', 'R']) {
        const l = role.toLocal(s === 'L' ? R.gripL : R.gripR, t, _a);
        P['hand' + s] = [l.x, l.y, l.z];
        P['grip' + s] = 1;
      }
      P.poleL = [0.9, -0.7, -0.1]; P.poleR = [-0.9, -0.7, -0.1];
    },
  });
});

// honk({ car, hand, presses: [t, ...] })   a hand leaves the wheel and thumps the horn at each time ('honk' events)
const _hn = new THREE.Vector3(), _h0 = new THREE.Vector3();
defineAction('honk', (cur, o = {}) => {
  const R = o.car.userData.rig, s = o.hand || 'R';
  const presses = o.presses || [cur.t + 0.25];
  const end = Math.max(...presses) + 0.3;
  for (const p of presses) cur.role.events.push({ t: p, kind: 'honk', pos: R.seatRoot.slice() });
  cur.over({
    dur: end - cur.t, ch: ['arm' + s], in: 0.16, out: 0.25,
    fn(P, w, lt, ctx) {
      const t = ctx.t;
      let press = 0;
      for (const p of presses) { const d = (t - p) / 0.12; if (d > -1 && d < 1) press = Math.max(press, 1 - Math.abs(d)); }
      // the horn, and a point 7 cm back off it along the column (where the hand hovers between presses)
      R.horn.getWorldPosition(_h0);
      _hn.set(0, 0, 0.07 * (1 - press)).applyQuaternion(R.wheel.getWorldQuaternion(new THREE.Quaternion())).add(_h0);
      const st = ctx.role.stage;
      if (st) { st.updateWorldMatrix(true, false); st.worldToLocal(_hn); }
      const l = ctx.role.toLocal(_hn, t, _a);
      hand(P, ctx.spec, s, [l.x, l.y, l.z], w);
      P['grip' + s] = 0;
      P['pole' + s] = [sgn(s) * 0.9, -0.6, -0.2];
    },
  });
});

export const ACTION_NAMES = ['stand', 'walkTo', 'runTo', 'turnTo', 'sit', 'kneel', 'climbTo', 'fall', 'point', 'wave', 'pickUp', 'carry', 'putDown', 'pour', 'pullLever', 'hammer', 'write', 'laugh', 'shrug', 'flinch', 'facepalm', 'cheer', 'nod', 'shakeHead', 'gasp'];
export { antic, back, ease };
