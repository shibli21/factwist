// 042: the cat. A glossy toy cat in two halves (front and back) joined at the waist, so a fall can be posed with the
// bending model: the whole body rolls about its long axis while the bend between the halves travels round the waist.
//
//   const cat = makeCat({ L: 0.7, ink: true });       // nose toward +z, back toward +y; g's origin is the body centre
//   cat.stand({ walk, phase, t, look })               // on its feet: the body centre is cat.standY above the ground
//   cat.fall({ roll, dir, bend, tuck, reach, t })     // in the air: roll about the long axis, bend direction and size
//   fallPose(s)                                       // the righting sequence, s = 0 (back down) .. 1 (feet down)
//
// Pure functions: stand() and fall() set every joint from their arguments; nothing is stepped frame to frame.
import * as THREE from 'three';
import { paint, glow, ink as inkLine } from '@kit/toy/mat.js';
import { M } from '@kit/toy/parts.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

export const CAT = { fur: '#fbf8f4', patch: '#ec8a3a', skin: '#f2a0a6', eye: '#58b04a', pupil: '#141016' };

const BALL = new THREE.SphereGeometry(1, 28, 18);
const BALL_LO = new THREE.SphereGeometry(1, 14, 10);
const CAPG = new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, 1.05);
const SADDLE = new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, 0.95);
const EAR = new THREE.ConeGeometry(0.062, 0.11, 14);
const EAR_IN = new THREE.ConeGeometry(0.04, 0.075, 12);
const UPPER = new THREE.CylinderGeometry(0.042, 0.038, 0.18, 12);
const LOWER = new THREE.CylinderGeometry(0.036, 0.032, 0.17, 12);
const WHISK = new THREE.CylinderGeometry(0.003, 0.002, 0.15, 4);
const TAIL_N = 8, TAIL_SEG = 0.085;
const tailGeo = [];
for (let i = 0; i < TAIL_N; i++) {
  const r0 = 0.042 - i * 0.0022, r1 = 0.042 - (i + 1) * 0.0022;
  const s = new THREE.CylinderGeometry(r1, r0, TAIL_SEG + 0.012, 10);
  s.rotateX(-Math.PI / 2); // along -z
  s.translate(0, 0, -TAIL_SEG / 2);
  tailGeo.push(s);
}

// o: { L (overall scale, about nose-to-rump in metres), fur, patch, front, back (colours of the two halves, for the
//      reveal model), ink (an ink line, for the real cat), spine (a row of glowing knobs along the back), lite (fewer parts) }
export function makeCat(o = {}) {
  const L = o.L ?? 0.7;
  const fur = paint(o.fur || CAT.fur, { roughness: 0.42, clearcoatRoughness: 0.3 });
  const frontC = o.front ? paint(o.front, { roughness: 0.3 }) : fur;
  const backC = o.back ? paint(o.back, { roughness: 0.3 }) : fur;
  const patch = paint(o.patch || CAT.patch, { roughness: 0.42, clearcoatRoughness: 0.3 });
  const skin = paint(CAT.skin, { roughness: 0.4 });
  const eyeM = paint(o.eye || CAT.eye, { roughness: 0.1, clearcoatRoughness: 0.02 });
  const pupM = paint(CAT.pupil, { roughness: 0.08, clearcoatRoughness: 0.02 });
  const whM = paint('#3a3034', { roughness: 0.6, clearcoat: 0 });
  const line = o.ink ? 0.014 : 0;
  const inked = (m, k = 1) => (line ? inkLine(m, line * k) : m);
  const lite = !!o.lite;

  const g = new THREE.Group();
  const scaleG = new THREE.Group();
  scaleG.scale.setScalar(L);
  g.add(scaleG);
  const rollG = new THREE.Group();
  scaleG.add(rollG);
  const frontG = new THREE.Group(), backG = new THREE.Group();
  rollG.add(frontG, backG);
  // the waist bridges the two halves
  rollG.add(inked(M(BALL, o.front ? frontC : fur, { scale: [0.166, 0.172, 0.18] })));

  // ---- front half: chest, head, front legs ----
  frontG.add(inked(M(BALL, frontC, { at: [0, 0.008, 0.13], scale: [0.166, 0.174, 0.26] })));
  if (!o.front) frontG.add(M(BALL, fur, { at: [0, -0.04, 0.29], scale: [0.11, 0.12, 0.1] })); // the white bib
  const head = new THREE.Group();
  head.position.set(0, 0.13, 0.42);
  head.scale.setScalar(1.15);
  frontG.add(head);
  head.add(inked(M(BALL, frontC, { scale: [0.152, 0.136, 0.14] })));
  if (!o.front) head.add(M(CAPG, patch, { scale: [0.155, 0.139, 0.143], rot: [-0.55, 0, 0] })); // ginger top and back of the head
  for (const s of [-1, 1]) {
    head.add(M(BALL, o.front ? frontC : fur, { at: [s * 0.036, -0.05, 0.112], scale: [0.048, 0.04, 0.04] })); // muzzle
    head.add(M(BALL, eyeM, { at: [s * 0.062, 0.022, 0.111], scale: [0.034, 0.04, 0.02], cast: false }));
    head.add(M(BALL_LO, pupM, { at: [s * 0.064, 0.022, 0.127], scale: [0.011, 0.031, 0.008], cast: false }));
    head.add(M(BALL_LO, glow('#ffffff', 1.5), { at: [s * 0.055, 0.04, 0.13], scale: 0.008, cast: false, receive: false }));
    const ear = new THREE.Group();
    ear.position.set(s * 0.082, 0.112, -0.01);
    ear.rotation.set(-0.15, 0, -s * 0.38);
    ear.add(inked(M(EAR, o.front ? frontC : patch)), M(EAR_IN, skin, { at: [0, -0.008, 0.022], cast: false }));
    head.add(ear);
    if (!lite) for (let k = 0; k < 3; k++) {
      const w = M(WHISK, whM, { cast: false, receive: false });
      w.position.set(s * 0.1, -0.05 + 0.012 * (k - 1), 0.11);
      w.rotation.set(0, 0, s * (Math.PI / 2 + 0.16 * (k - 1)));
      head.add(w);
    }
  }
  head.add(M(BALL_LO, skin, { at: [0, -0.02, 0.142], scale: [0.022, 0.016, 0.014] })); // nose

  // ---- back half: hips, saddle patch, back legs, tail ----
  backG.add(inked(M(BALL, backC, { at: [0, 0, -0.14], scale: [0.17, 0.176, 0.27] })));
  if (!o.back) backG.add(M(SADDLE, patch, { at: [0, 0.006, -0.16], scale: [0.174, 0.18, 0.23], rot: [-0.1, 0, 0] }));
  const tailRoot = new THREE.Group();
  tailRoot.position.set(0, 0.07, -0.39);
  backG.add(tailRoot);
  const tail = [];
  let parent = tailRoot;
  tailGeo.forEach((geo, i) => {
    const j = new THREE.Group();
    if (i) j.position.z = -TAIL_SEG;
    parent.add(j);
    j.add(inked(M(geo, o.back ? backC : i % 2 ? patch : fur, { cast: i < 5 }), 0.8));
    tail.push(j);
    parent = j;
  });
  parent.add(M(BALL_LO, o.back ? backC : fur, { at: [0, 0, -TAIL_SEG], scale: 0.026 }));

  // legs: [x, y, z, front?] hinged at the shoulder or hip; each has a knee and a paw
  const legs = [];
  for (const [x, y, z, front] of [[0.085, -0.11, 0.26, 1], [-0.085, -0.11, 0.26, 1], [0.092, -0.1, -0.25, 0], [-0.092, -0.1, -0.25, 0]]) {
    const hip = new THREE.Group();
    hip.position.set(x, y, z);
    (front ? frontG : backG).add(hip);
    const mat = front ? frontC : backC;
    hip.add(inked(M(UPPER, mat, { at: [0, -0.09, 0] }), 0.7));
    const knee = new THREE.Group();
    knee.position.y = -0.18;
    hip.add(knee);
    knee.add(inked(M(LOWER, mat, { at: [0, -0.085, 0] }), 0.7));
    const paw = M(BALL, o.front || o.back ? mat : fur, { at: [0, -0.17, 0.012], scale: [0.046, 0.032, 0.056] });
    knee.add(inked(paw, 0.7));
    legs.push({ hip, knee, paw, front, side: x > 0 ? 1 : -1 });
  }

  // optional: the spine as a row of glowing knobs along the back (for the reveal model)
  const knobs = [];
  if (o.spine) {
    const kg = glow(o.spine === true ? '#ffd27a' : o.spine, 2.2);
    for (let i = 0; i < 6; i++) {
      const z = 0.03 + i * 0.055, yTop = 0.174 * Math.sqrt(Math.max(0, 1 - ((z - 0.13) / 0.26) ** 2)) + 0.012;
      frontG.add(M(BALL_LO, kg, { at: [0, yTop, z], scale: 0.024, cast: false }));
      const zb = -0.03 - i * 0.055, yb = 0.176 * Math.sqrt(Math.max(0, 1 - ((zb + 0.14) / 0.27) ** 2)) + 0.012;
      backG.add(M(BALL_LO, kg, { at: [0, yb, zb], scale: 0.024, cast: false }));
    }
    rollG.add(M(BALL_LO, kg, { at: [0, 0.172, 0], scale: 0.024, cast: false }));
  }

  const _ax = new THREE.Vector3();
  const setTail = (fn) => tail.forEach((j, i) => { const [x, y] = fn(i); j.rotation.set(x, y, 0); });
  const setHead = (yaw = 0, pitch = 0) => head.rotation.set(pitch, yaw, 0);

  const cat = {
    g, rollG, frontG, backG, head, legs, tail, knobs, L,
    standY: 0.48 * L, // body centre above the ground when standing
    stride: 0.42 * L, // ground covered by one gait cycle
    // on its feet. walk 0..1, phase: gait cycles so far, t: clock for the idle, look: [yaw, pitch] of the head
    stand({ walk = 0, phase = 0, t = 0, look = [0, 0], tailUp = 1, crouch = 0 } = {}) {
      const a = phase * TAU, w = clamp01(walk);
      rollG.rotation.set(0, 0, 0);
      rollG.position.set(0, 0.012 * w * Math.abs(Math.sin(a * 2)) + 0.004 * Math.sin(t * 2.2) * (1 - w) - crouch * 0.1, 0);
      frontG.quaternion.identity();
      backG.quaternion.identity();
      frontG.rotation.x = 0.03 * crouch;
      for (const l of legs) {
        const p = a + (l.front ? 0 : Math.PI) + (l.side > 0 ? 0 : Math.PI);
        l.hip.rotation.set(0.42 * w * Math.sin(p) - 0.35 * crouch * (l.front ? 1 : -1) + (l.front ? 0 : -0.3), 0, 0);
        l.knee.rotation.x = l.front ? 0.35 * w * Math.max(0, Math.cos(p)) + 0.5 * crouch : 0.45 + 0.35 * w * Math.max(0, Math.cos(p)) - 0.6 * crouch;
      }
      setTail((i) => [0.2 * tailUp + 0.02 + (i > 5 ? -0.25 * tailUp : 0), 0.1 * Math.sin(t * 2.1 - i * 0.55) * (0.4 + i * 0.12)]);
      setHead(look[0], look[1]);
      return cat;
    },
    // in the air. roll: turn about the long axis (pi = back down, 2 pi = feet down); dir: where the bend points, in
    // the body (0 = toward the belly, a forward curl; pi/2 = to one side; pi = toward the back); bend: radians between
    // the halves; tuck 0..1 folds the legs; reach 0..1 stretches them out for the landing; hold 0..1 gathers the paws
    // (held up by a person)
    fall({ roll = Math.PI, dir = 0, bend = 0.7, tuck = 0, reach = 0, hold = 0, t = 0, look = [0, 0] } = {}) {
      rollG.rotation.set(0, 0, roll);
      rollG.position.set(0, 0, 0);
      _ax.set(Math.cos(dir), Math.sin(dir), 0);
      frontG.quaternion.setFromAxisAngle(_ax, bend / 2);
      backG.quaternion.setFromAxisAngle(_ax, -bend / 2);
      for (const l of legs) {
        const f = l.front ? 1 : -1;
        // held: paws gathered together straight out of the belly; tuck: folded; reach: straight, spread for landing
        const hx = -0.55 * f * tuck + (-0.28 * f) * reach;
        l.hip.rotation.set(hx, 0, -l.side * (0.2 * hold - 0.18 * reach));
        l.knee.rotation.x = f * (-1.3 * tuck) * (1 - reach) + (l.front ? 0.12 : -0.12) * reach;
      }
      const sw = 0.25 * Math.sin(t * 3.1);
      setTail((i) => [0.06 + 0.05 * Math.sin(t * 2 - i * 0.6), (sw + 0.1 * Math.sin(dir)) * (0.3 + i * 0.1)]);
      setHead(look[0], look[1]);
      return cat;
    },
    // where a paw is, in the space of `space` (an Object3D up the parent chain); call after a pose
    pawIn(i, space, out = new THREE.Vector3()) {
      space.updateWorldMatrix(true, true);
      legs[i].paw.getWorldPosition(out);
      return space.worldToLocal(out);
    },
  };
  cat.stand();
  return cat;
}

// The righting sequence of the bending model, s = 0 (back down, curled forward) .. 1 (feet down, the same shape).
// The bend travels once round the waist: forward, to one side, back (smaller), to the other side, forward again,
// while the whole body rolls half a turn. Near the end the legs stretch out for the landing.
export function fallPose(s, t = 0) {
  const u = clamp01(s);
  const dir = TAU * smooth(u);
  const reach = smooth((u - 0.78) / 0.22);
  const bend = (0.52 + 0.26 * Math.cos(dir)) * (1 - 0.75 * reach);
  return { roll: Math.PI * (1 + smooth(u)), dir, bend, tuck: Math.sin(Math.PI * clamp01(u * 1.15)), reach, hold: 0, t };
}
