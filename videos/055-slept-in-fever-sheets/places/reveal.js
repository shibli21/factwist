// 055 place: the REVEAL, a studio cutaway. Near: a tiny bed with a stained sheet ("nothing here"). Middle: a sick man
// sitting up in bed, a giant glossy mosquito biting his hand. Far: a healthy man; between them, the 12-day dial.
// One flight (s8, 52.2): from the tiny sheet, a push to the bite. The mosquito's body turns see-through: glowing yellow
// specks (the fever) go up its proboscis into its belly, wait, move forward to its head, and when it has flown to the
// healthy man they go down the proboscis into his hand.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xrayMat } from '@kit/toy/labels.js';
import { makeCast, makeStickman } from '@kit/actor';
import { SICK, HEALTHY, cot, mosquito, flap, dayDial, linenTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const STUDIO = {
  sunDir: dir(30, 48), sun: '#fff4e6', sunI: 2.6,
  top: '#8a92c4', hor: '#e4dcec', gnd: '#5a5670', glow: 1.0, disc: 0, envI: 1.0,
  haze: '#c4bcd8', hazeD: 0.004, charTint: '#fffaf2', charShadow: [0.62, 0.62, 0.76], bloom: 0.6, exposure: 1.05, sat: 1.08,
};
const S = 1.0; // the mosquito's scale
const BEDP = [-0.6, 0.0]; // the sick man's cot centre
const HEAL = [-1.85, -3.1]; // the healthy man
const MINI = [-0.75, 2.85]; // the tiny bed
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export function buildReveal() {
  const g = new THREE.Group();
  // floor and a curved backdrop
  const ft = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d8d2e2'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,80,120,0.25)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo((i * w) / 4, 0); c.lineTo((i * w) / 4, h); c.moveTo(0, (i * h) / 4); c.lineTo(w, (i * h) / 4); c.stroke(); } }, { repeat: [12, 12] });
  g.add(M(new THREE.PlaneGeometry(30, 30), new THREE.MeshPhysicalMaterial({ map: ft, roughness: 0.25, clearcoat: 0.6 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -3], cast: false }));
  const cyc = M(new THREE.CylinderGeometry(11, 11, 12, 48, 1, true, Math.PI * 0.55, Math.PI * 0.9), matte('#b8b0d8', 0.95, { side: THREE.BackSide }), { at: [0, 6, -1], cast: false });
  g.add(cyc);
  // a round glossy platform under the scene
  g.add(M(cyl(4.2, 0.06, 64), paint('#ece6f4', { roughness: 0.2 }), { at: [-0.8, 0.03, -1.3], cast: false }));
  const Y0 = 0.06;
  const cast = makeCast(g, { ground: () => Y0 });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- the tiny bed with the stained sheet ----
  const mini = cot({ seed: 77, stained: true, blanket: '#8f8270' });
  mini.scale.setScalar(0.38);
  at(mini, MINI[0], Y0, MINI[1], 0.5);
  g.add(mini);
  // ---- the sick man's bed ----
  const bed = cot({ seed: 81, stained: true, blanket: '#c9b8a0' });
  at(bed, BEDP[0], Y0, BEDP[1]);
  g.add(bed);
  const TOP = Y0 + bed.userData.top;
  const HAND = [BEDP[0] - 0.42, TOP + 0.15, BEDP[1] + 0.28]; // his right hand, held out over the bed's edge
  const sick = add('sick', SICK, { at: [BEDP[0], 0, BEDP[1] - 0.2], yaw: 0, face: 'sad' });
  sick.at(-5).sit({ seat: TOP - Y0, feetY: TOP - Y0, feet: 1.0, lean: -0.28 });
  sick.at(-5).reach(HAND, { hand: 'R', hold: 100 });
  sick.at(-5).lookAt([0.2, 1.4, 4], { dur: 100 });
  sick.at(W.picks - 0.3).lookAt(HAND, { dur: 2.5 }).face('worried');
  // ---- the healthy man, his left hand out ----
  const HH = [HEAL[0] + 0.28, Y0 + 0.86, HEAL[1] + 0.22];
  const heal = add('heal', HEALTHY, { at: [HEAL[0], 0, HEAL[1]], yaw: 0.15, face: 'calm' });
  heal.at(-5).reach(HH, { hand: 'L', hold: 100 });
  heal.at(-5).lookAt([0.0, 1.5, 3], { dur: 100 });
  heal.at(W.bite - 0.2).lookAt(HH, { dur: 3 }).face('shock');
  // ---- the 12-day dial ----
  const dial = dayDial({ r: 0.4 });
  at(dial, -2.5, Y0, -3.6, 0.3);
  g.add(dial);
  const DIAL0 = W.about, DIAL1 = W.bite - 0.1;

  // ---- the giant mosquito ----
  const mq = mosquito({ S, detail: true });
  mq.userData.floats = true;
  g.add(mq);
  const tipL = mq.userData.tip.clone(); // proboscis tip, local (unscaled)
  // hover beside the sick hand facing +x, then fly round to the healthy hand facing -x
  const pose1 = { p: new THREE.Vector3(HAND[0] - tipL.z * S, HAND[1] - tipL.y * S, HAND[2]), yaw: Math.PI / 2 };
  const pose2 = { p: new THREE.Vector3(HH[0] + 0.06 + tipL.z * S, HH[1] - tipL.y * S, HH[2]), yaw: -Math.PI / 2 };
  const F0 = W.about - 0.05, F1 = W.bite - 0.05;
  const mqAt = (t, out) => {
    const u = ease((t - F0) / (F1 - F0));
    out.lerpVectors(pose1.p, pose2.p, u);
    out.y += Math.sin(u * Math.PI) * 1.5 + 0.025 * Math.sin(t * 5.3);
    out.z += Math.sin(u * Math.PI) * 0.6;
    return pose1.yaw + (pose2.yaw - pose1.yaw - 2 * Math.PI) * u; // turn round through the back (it faces away from us mid-flight)
  };
  // x-ray: body, head and proboscis turn see-through on "rides inside"
  const XR = W.rides - 0.1;
  const xm = xrayMat('#ffd86a', { gain: 1.4, fill: 0.1 });
  const swap = [];
  mq.userData.body.traverse((o) => { if (o.isMesh && o.material?.color && o.material.color.getHexString() === '1d1a22') swap.push([o, o.material]); });
  // the specks: the fever. In the sick hand, up the proboscis into the belly, forward to the head, down into the new hand
  const N = 16, specks = [];
  for (let i = 0; i < N; i++) { const s = M(new THREE.SphereGeometry(0.022, 10, 8), glow('#ffd23a', 4.5), { cast: false }); s.userData.floats = s.userData.noCollide = true; g.add(s); specks.push(s); }
  const tipLoc = tipL.clone(), headLoc = new THREE.Vector3(0, 0.17, 0.16), bellyLoc = new THREE.Vector3(0, 0.18, -0.24), frontLoc = new THREE.Vector3(0, 0.2, 0.08);
  const path = (pts, u) => { const n = pts.length - 1, x = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(x), f = x - i; return pts[i].clone().lerp(pts[i + 1], f); };
  const jiggle = (i, t, r) => new THREE.Vector3(r * Math.sin(t * (2 + hash(i)) + i), r * Math.sin(t * (2.6 + hash(i + 1)) + i * 2), r * Math.cos(t * (2.2 + hash(i + 2)) + i * 3));
  const _p = new THREE.Vector3();
  function placeSpecks(t) {
    mq.updateMatrixWorld(true);
    const L = (v) => g.worldToLocal(mq.localToWorld(v.clone()));
    for (let i = 0; i < N; i++) {
      const s = specks[i], d = hash(i + 20) * 0.45;
      const up0 = W.picks - 0.1 + d, up1 = up0 + 0.9; // up the proboscis into the belly
      const fw0 = W.about + 0.2 + d * 0.6, fw1 = fw0 + 0.8; // forward to the head (the twelve days)
      const dn0 = W.passes - 0.1 + d, dn1 = dn0 + 0.7; // down into the new hand
      if (t < up0) _p.set(HAND[0], HAND[1], HAND[2]).add(jiggle(i, t, 0.07));
      else if (t < up1) _p.copy(L(path([tipLoc, headLoc, bellyLoc], ease((t - up0) / (up1 - up0)))));
      else if (t < fw0) _p.copy(L(bellyLoc.clone().add(jiggle(i, t, 0.045))));
      else if (t < fw1) _p.copy(L(bellyLoc.clone().lerp(frontLoc, ease((t - fw0) / (fw1 - fw0))).add(jiggle(i, t, 0.03))));
      else if (t < dn0) _p.copy(L(frontLoc.clone().add(jiggle(i, t, 0.03))));
      else if (t < dn1) _p.copy(L(path([frontLoc, headLoc, tipLoc], ease((t - dn0) / (dn1 - dn0)))));
      else _p.set(HH[0], HH[1], HH[2]).add(jiggle(i, t, 0.07));
      s.position.copy(_p);
    }
  }

  const shots = [
    { name: 'reveal: the fever does not sit on things; it rides inside a mosquito; about twelve days later its bite passes it on', from: CUT.s8, to: CUT.s9, in: 'cut', mood: STUDIO, shadow: 10, hazeD: 0.004, pace: 'push',
      T: [CUT.s8, W.sit, W.mosq4, W.sick, W.days + 0.3, CUT.s9],
      pos: [[-0.55, 1.15, 4.6], [-0.6, 1.12, 4.3], [-0.9, 1.5, 3.95], [-0.95, 1.48, 3.7], [-1.55, 2.05, 1.4], [-1.6, 2.1, 1.0]],
      look: [[-0.75, 0.42, MINI[1]], [-0.75, 0.42, MINI[1]], [-1.1, 0.95, 0.3], [-1.12, 0.92, 0.3], [-1.65, 1.05, -2.5], [-1.7, 1.0, -3.0]],
      fov: [40, 38, 40, 38, 40, 40], focus: [2.1, 1.8, 3.4, 3.0, 4.0, 4.2], K: 55, band: 0.04 },
  ];
  const labels = [
    ['NOTHING HERE', { at: [MINI[0], 0.85, MINI[1]], from: W.doesnt, to: W.rides - 0.1, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['PICKS IT UP', { at: [HAND[0] - 0.2, HAND[1] + 0.75, HAND[2]], from: W.picks, to: W.about - 0.1, size: 0.05 }],
    ['~12 DAYS', { at: [-2.5, 2.3, -3.6], from: W.about, to: W.bite - 0.1, size: 0.055 }],
    ['PASSES IT ON', { at: [HH[0] + 0.4, HH[1] + 1.0, HH[2]], from: W.passes, to: CUT.s9 - 0.05, size: 0.05, icon: 'dot', rim: '#ff6b5a' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const yaw = mqAt(t, mq.position);
      mq.rotation.set(0, yaw, 0);
      const flying = t > F0 - 0.2 && t < F1 + 0.15 ? 1 : 0.35;
      flap(mq, t, flying, 0);
      for (const [o, m] of swap) o.material = t >= XR ? xm : m;
      dial.userData.hand.rotation.z = -ease((t - DIAL0) / (DIAL1 - DIAL0)) * (11 / 12) * Math.PI * 2;
      cast.update(t);
      placeSpecks(t);
    },
  };
}
