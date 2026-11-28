// The animation core: ONE skeleton and ONE pose format for every character, whatever it looks like.
//
//   pose  ->  core (this file) solves the joints  ->  a skin draws them
//
// The core knows nothing about looks. A skin (kit/actor/skins/*.js) gives the bone lengths (`spec`) and draws
// whatever it likes on the solved joints: ink lines and a ball head, a pill-bean cut-out, a robot, an animal on two
// legs. Actions and timing (kit/actor/timeline.js, actions.js) only ever produce poses, so every action works on
// every skin.
//
// Space: the actor's own. Feet on y = 0, facing +z, the actor's left hand at +x. Lengths in metres, angles in radians.
import * as THREE from 'three';

const Y = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
const _inv = new THREE.Matrix4();

// Two-bone reach with a pole: the middle joint (elbow, knee) goes to the side the pole points.
export function solveTwoBone(S, T, la, lb, pole, outMid, outEnd) {
  _a.subVectors(T, S);
  let d = _a.length();
  if (d < 1e-5) { _a.set(0, -1, 0); d = 1e-5; }
  _a.multiplyScalar(1 / d);
  d = Math.min(d, (la + lb) * 0.9995);
  d = Math.max(d, Math.abs(la - lb) + 1e-4);
  outEnd.copy(S).addScaledVector(_a, d);
  const cosA = Math.min(1, Math.max(-1, (la * la + d * d - lb * lb) / (2 * la * d)));
  const sinA = Math.sqrt(1 - cosA * cosA);
  _b.copy(pole).addScaledVector(_a, -pole.dot(_a));
  if (_b.lengthSq() < 1e-8) _b.set(_a.y, -_a.x, 0.3);
  _b.normalize();
  outMid.copy(S).addScaledVector(_a, la * cosA).addScaledVector(_b, la * sinA);
  return d;
}

// spec (given by the skin), all in metres:
//   hipY      pelvis height when standing
//   legLen    hip socket to ankle
//   ankle     ankle height above the sole
//   armUp, armLo   shoulder to elbow, elbow to hand
//   shoulder  [x, y, z] of the LEFT shoulder in body space (the right one is mirrored)
//   hip       [x, y, z] of the LEFT hip socket in body space
//   head      [x, y, z] of the head centre in body space
//   stance    half the distance between the feet when standing

// A fresh neutral pose. Every field is a number, an array of numbers, or a name, so poses can be blended.
export function restPose(spec) {
  return {
    hip: 0, shift: [0, 0], // pelvis: height offset, and x / z offset
    pitch: 0, roll: 0, twist: 0, // body: lean forward, lean to its left, turn to its left
    head: [0, 0, 0], // yaw (to its left), pitch (down), roll
    handL: null, handR: null, // [x, y, z] target, or null to hang at the side
    swingL: 0, swingR: 0, // when hanging: swing forward (m)
    poleL: [0.7, -0.4, -0.6], poleR: [-0.7, -0.4, -0.6], // which way the elbow points
    gripL: 0, gripR: 0, // 1 = the hand is closed round something
    footL: [spec.stance, 0, 0], footR: [-spec.stance, 0, 0], // sole positions
    toeL: 0.3, toeR: -0.3, // foot yaw
    bowL: [0, 0, 1], bowR: [0, 0, 1], // which way a bent leg bends (knee direction)
    face: 'calm', blink: 0, look: [0, 0], // expression name, eyelids, eye direction (yaw, pitch)
    talk: 0, // 0..1 mouth open while "speaking"
    time: 0, vel: [0, 0, 0], // the clock and the actor's own velocity (its space), for a skin's trailing parts
  };
}

// Where a hanging hand is, for a given pose (so a hanging arm can blend into a reaching one).
const _m = new THREE.Matrix4(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
function bodyMatrix(spec, p, out) {
  _e.set(p.pitch, p.twist, -p.roll);
  _q.setFromEuler(_e);
  _p.set(p.shift[0], spec.hipY + p.hip, p.shift[1]);
  return out.compose(_p, _q, _s);
}
// Where a shoulder is for a given pose, in the actor's space.
export function shoulderAt(spec, p, side, out = new THREE.Vector3()) {
  bodyMatrix(spec, p, _m);
  return out.set((side === 'L' ? 1 : -1) * spec.shoulder[0], spec.shoulder[1], spec.shoulder[2]).applyMatrix4(_m);
}
// Where a hip socket is for a given pose, in the actor's space.
export function hipAt(spec, p, side, out = new THREE.Vector3()) {
  bodyMatrix(spec, p, _m);
  return out.set((side === 'L' ? 1 : -1) * spec.hip[0], spec.hip[1], spec.hip[2]).applyMatrix4(_m);
}
// The drawn line of a knee-less leg (the stickman's): straight when it reaches, else one smooth arc of the leg's length,
// bowed toward `bow`. pts: N + 1 Vector3s, filled in place. The skin draws it and kit/actor/contact.js tests it, so what
// is tested is what is drawn.
const _la = new THREE.Vector3(), _lb = new THREE.Vector3(), _lc = new THREE.Vector3();
export function legArc(hp, ank, bow, L, pts) {
  const N = pts.length - 1, c = hp.distanceTo(ank);
  if (c >= L * 0.998) { for (let i = 0; i <= N; i++) pts[i].lerpVectors(hp, ank, i / N); return pts; }
  const hgt = Math.sqrt((3 * c * (L - c)) / 8);
  _la.subVectors(ank, hp).multiplyScalar(1 / (c || 1e-6));
  _lc.copy(bow).addScaledVector(_la, -bow.dot(_la));
  if (_lc.lengthSq() < 1e-8) _lc.set(0, 0, 1);
  _lc.normalize();
  _lb.addVectors(hp, ank).multiplyScalar(0.5).addScaledVector(_lc, hgt * 2);
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t;
    pts[i].set(0, 0, 0).addScaledVector(hp, u * u).addScaledVector(_lb, 2 * u * t).addScaledVector(ank, t * t);
  }
  return pts;
}
export function hangTarget(spec, p, side, out = []) {
  const sx = side === 'L' ? 1 : -1;
  bodyMatrix(spec, p, _m);
  _a.set(sx * spec.shoulder[0], spec.shoulder[1], spec.shoulder[2]).applyMatrix4(_m);
  out[0] = _a.x + sx * (spec.hangOut ?? 0.05) * (spec.armUp + spec.armLo); // a skin may hold its arms further out (spec.hangOut)
  out[1] = _a.y - (spec.armUp + spec.armLo) * 0.985;
  out[2] = _a.z + 0.03 * (spec.armUp + spec.armLo) + (p['swing' + side] || 0);
  return out;
}

// Blend two poses: k = 0 gives a, k = 1 gives b. Names (face) switch in one frame at k = 0.5...
// except that a face change is meant to snap, so it takes b's as soon as k > 0.
const lerp = (x, y, k) => x + (y - x) * k;
export function blendPose(spec, a, b, k, out = {}) {
  if (k <= 0) return Object.assign(out, a);
  if (k >= 1) return Object.assign(out, b);
  for (const key of Object.keys(a)) {
    const x = a[key], y = b[key];
    if (key === 'handL' || key === 'handR') {
      if (!x && !y) { out[key] = null; continue; }
      const side = key.slice(-1);
      const hx = x || hangTarget(spec, a, side), hy = y || hangTarget(spec, b, side);
      out[key] = [lerp(hx[0], hy[0], k), lerp(hx[1], hy[1], k), lerp(hx[2], hy[2], k)];
    } else if (Array.isArray(x)) out[key] = x.map((v, i) => lerp(v, y[i], k));
    else if (typeof x === 'number') out[key] = lerp(x, y, k);
    else out[key] = y; // names snap
  }
  return out;
}

// An actor = the core skeleton + one skin.
// skin: { spec, build({ g, body, head }), draw(J, pose) }
// Returns { g, body, head, sockets: { handL, handR, head, body }, setPose(p), rest(), spec, J }.
export function makeActor(skin) {
  const spec = skin.spec;
  const g = new THREE.Group(); // place and turn the actor with this
  const body = new THREE.Group(); // pelvis: leans and turns
  const head = new THREE.Group();
  body.rotation.order = 'YXZ';
  head.rotation.order = 'YXZ';
  head.position.set(spec.head[0], spec.head[1], spec.head[2]);
  g.userData.actor = true; // (kit/actor/contact.js: a person is never part of the set another person touches)
  g.add(body);
  body.add(head);
  const sockets = { head, body };
  const V = () => new THREE.Vector3();
  const J = { S: { L: V(), R: V() }, E: { L: V(), R: V() }, H: { L: V(), R: V() }, hip: { L: V(), R: V() }, knee: { L: V(), R: V() }, ank: { L: V(), R: V() }, bow: { L: V(), R: V() }, toe: { L: 0, R: 0 }, bend: { L: 0, R: 0 } };
  for (const s of ['L', 'R']) {
    const sock = new THREE.Group(); // a prop held in this hand is added here; +y runs along the forearm, out of the hand
    g.add(sock);
    sockets['hand' + s] = sock;
  }
  skin.build({ g, body, head });
  const tgt = V(), pole = V(), sole = V();
  let last = null;

  function setPose(p) {
    last = p;
    body.position.set(p.shift[0], spec.hipY + p.hip, p.shift[1]);
    body.rotation.set(p.pitch, p.twist, -p.roll);
    head.rotation.set(p.head[1], p.head[0], p.head[2]);
    body.updateMatrix();
    const hasTorso = !!spec.torso;
    if (hasTorso) _inv.copy(body.matrix).invert();
    for (const s of ['L', 'R']) {
      const sx = s === 'L' ? 1 : -1;
      // arm
      J.S[s].set(sx * spec.shoulder[0], spec.shoulder[1], spec.shoulder[2]).applyMatrix4(body.matrix);
      const h = p['hand' + s];
      if (h) tgt.set(h[0], h[1], h[2]);
      else {
        const L = spec.armUp + spec.armLo;
        tgt.set(J.S[s].x + sx * (spec.hangOut ?? 0.05) * L, J.S[s].y - L * 0.985, J.S[s].z + 0.03 * L + (p['swing' + s] || 0));
      }
      const pl = p['pole' + s];
      pole.set(pl[0], pl[1], pl[2]);
      solveTwoBone(J.S[s], tgt, spec.armUp, spec.armLo, pole, J.E[s], J.H[s]);
      // torso clearance: if the solved elbow penetrates the torso shell, swing the pole outward on the arm's own side
      if (hasTorso) {
        _c.copy(J.E[s]).applyMatrix4(_inv);
        const minR = spec.torso.r + 0.02;
        if (_c.y > -0.02 && _c.y < spec.torso.h + 0.02 && Math.hypot(_c.x, _c.z) < minR) {
          pole.set(sx * 1.0, Math.min(0, pl[1] * 0.3), pl[2] * 0.35);
          solveTwoBone(J.S[s], tgt, spec.armUp, spec.armLo, pole, J.E[s], J.H[s]);
        }
      }
      const sock = sockets['hand' + s];
      sock.position.copy(J.H[s]);
      _a.subVectors(J.H[s], J.E[s]).normalize();
      sock.quaternion.setFromUnitVectors(Y, _a);
      // leg
      J.hip[s].set(sx * spec.hip[0], spec.hip[1], spec.hip[2]).applyMatrix4(body.matrix);
      const f = p['foot' + s];
      sole.set(f[0], f[1] + spec.ankle, f[2]);
      const b = p['bow' + s];
      J.bow[s].set(b[0], b[1], b[2]);
      const reach = solveTwoBone(J.hip[s], sole, spec.legLen / 2, spec.legLen / 2, J.bow[s], J.knee[s], J.ank[s]);
      J.bend[s] = 1 - reach / spec.legLen; // 0 = straight leg
      J.toe[s] = p['toe' + s] || 0;
    }
    skin.draw(J, p);
  }

  const actor = { g, body, head, sockets, setPose, rest: () => restPose(spec), spec, J, skin, get pose() { return last; } };
  setPose(restPose(spec));
  return actor;
}
