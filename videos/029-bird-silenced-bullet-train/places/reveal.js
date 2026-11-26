// 029 place: the REVEAL. A dark showroom with two toy tunnels on glossy plinths, each an x-ray: a see-through hill over
// a see-through bore, with the air inside drawn as hundreds of little beads.
//   tunnel A (near, z = +ZA)  the blunt test train runs in along +x; the beads pile up in one thin bright wall in front of
//                             its nose ("shoves the air all at once"); the wall races down the bore ("travels to the far
//                             opening") and bursts out of the far portal: a flash, a ring, the dial into the red
//   tunnel B (far, z = -ZA)   the long-nosed train runs in along -x; the beads bunch up gently over a long stretch, a soft
//                             glow; it slides out of the far end as a small puff; the dial stays in the green
// ONE flight (CUT.s7): a wide on both; down to A's mouth; along A with the wave; the burst; up and across to B's mouth;
// along B to its gentle exit. Pills: BLUNT NOSE, PRESSURE WAVE, TAPERED NOSE, GENTLER.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xray, xrayMat } from '@kit/toy/labels.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeBulletTrain } from '../train.js';
import { noiseMeter } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(20, 50), sun: '#dfe8ff', sunI: 2.9,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.01, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.0, sat: 1.08,
};
const L = 22, ZA = 3.6, Y = 1.0, R = 1.0, SC = 0.2, BC = Y + 0.5; // bore length, tunnel offsets, plinth top, bore radius, train scale, bore centre
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

// ---- times ----
const EA = W.shoves; // the blunt nose reaches A's mouth
const noseA = (t) => 2.4 * (t - EA);
const GO_A = W.tunnel - 0.1, OUT_A = W.pressureWave - 0.1; // the wall leaves the nose / bursts out of the far end
const frontA = (t) => (t < GO_A ? noseA(t) + 0.25 : Math.min(L + 0.6, noseA(GO_A) + 0.25 + (L - noseA(GO_A) - 0.25) * ((t - GO_A) / (OUT_A - GO_A))));
const powerA = (t) => smooth((t - EA) / Math.max(0.3, W.allAtOnce - EA)); // builds by "all at once"
const EB = W.tapered + 0.2; // the long nose reaches B's mouth (B runs toward -x, its mouth at x = L)
const noseB = (t) => (t < EB - 2.2 ? L + 2.4 * 2.2 : L - 2.4 * (t - EB));
const GO_B = W.pushes, OUT_B = W.wave2 + 0.45;
const frontB = (t) => (t < GO_B ? noseB(t) - 1.2 : Math.max(-1.5, noseB(GO_B) - 1.2 - (noseB(GO_B) - 1.2) * ((t - GO_B) / (OUT_B - GO_B))));
const powerB = (t) => smooth((t - EB) / 1.2);
export const BURST = OUT_A; // a sound is placed on it
export const PUFF = OUT_B;

// one bore's air: rows of beads; a wave at `front` moving along `sgn` with width w and push A
function airBeads(z, sgn, { w, A, color }) {
  const NX = 110, rings = [[0.6, 0.0], [-0.6, 0.0], [0, 0.78], [0.45, 0.55], [-0.45, 0.55]]; // beads round the train, not in front of it
  const n = NX * rings.length;
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), n);
  im.castShadow = im.receiveShadow = false;
  im.frustumCulled = false;
  const rest = [], d = new THREE.Object3D(), c = new THREE.Color(), base = new THREE.Color('#3a5288'), hot = new THREE.Color(color);
  for (let i = 0; i < NX; i++) for (const [dz, dy] of rings) rest.push([0.1 + (i / (NX - 1)) * (L - 0.2) + (dy * 0.37) % 0.07, BC + dy * R, z + dz * R]);
  const setAt = (t, front, power) => {
    rest.forEach((p, k) => {
      const s = (sgn * (front - p[0])) / w; // > 0 behind the front
      const push = A * power * smooth(s + 0.5);
      const comp = power * Math.exp(-s * s * 2.2); // how squeezed the air is here
      d.position.set(p[0] + sgn * push, p[1], p[2]);
      d.scale.setScalar(1 + 1.1 * comp);
      d.updateMatrix();
      im.setMatrixAt(k, d.matrix);
      im.setColorAt(k, c.copy(base).lerp(hot, clamp01(comp * 1.1)).multiplyScalar(1 + 2.6 * comp));
    });
    im.instanceMatrix.needsUpdate = true;
    im.instanceColor.needsUpdate = true;
  };
  return { im, setAt };
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy panels with a lit grid; a navy back wall
  g.add(M(new THREE.PlaneGeometry(160, 80), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [80, 40] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [9, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(160, 40), matte('#0b1024', 1), { at: [9, 20, -16], cast: false }));

  const tunnels = [
    { z: ZA, nose: 'blunt', sgn: 1, beads: { w: 0.3, A: 0.22, color: '#ff8a3a' } },
    { z: -ZA, nose: 'long', sgn: -1, beads: { w: 3.2, A: 0.22, color: '#7fe6ff' } },
  ].map((o) => {
    const grp = new THREE.Group();
    g.add(grp);
    // the plinth: a long glossy navy block with a brass edge and a track on top
    grp.add(M(rbox(L + 14, Y, 3.6, 0.08), paint('#22346a', { roughness: 0.2 }), { at: [L / 2, Y / 2, o.z] }));
    grp.add(M(rbox(L + 14.1, 0.05, 3.65, 0.02), brass(0.18), { at: [L / 2, Y, o.z] }));
    for (const s of [-1, 1]) grp.add(M(new THREE.BoxGeometry(L + 13.5, 0.03, 0.03), steel(0.2), { at: [L / 2, Y + 0.03, o.z + s * 0.15] }));
    // the bore (x-ray tube) and the hill over it (x-ray dome); real concrete portals at both ends
    grp.add(M(new THREE.CylinderGeometry(R, R, L, 40, 1, true), xrayMat('#59d8ff', { gain: 0.8, fill: 0.03 }), { at: [L / 2, BC, o.z], rot: [0, 0, Math.PI / 2], cast: false }));
    const hill = M(new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), xrayMat('#7dffb0', { gain: 0.16, fill: 0.0 }), { at: [L / 2, Y, o.z], scale: [L / 2 + 0.3, 2.7, 1.9], cast: false });
    grp.add(hill);
    // the two mouths: a glossy collar with a brass ring (no headwall, so nothing hides the bore)
    for (const x of [0, L]) {
      grp.add(M(new THREE.CylinderGeometry(R * 1.12, R * 1.12, 0.35, 40, 1, true), paint('#8a8f9a', { roughness: 0.4, side: THREE.DoubleSide }), { at: [x, BC, o.z], rot: [0, 0, Math.PI / 2] }));
      grp.add(M(new THREE.TorusGeometry(R * 1.12, 0.06, 10, 48), brass(0.18), { at: [x + (x ? 0.18 : -0.18), BC, o.z], rot: [0, Math.PI / 2, 0] }));
    }
    // the dial at the far end of the run
    const meter = noiseMeter();
    meter.scale.setScalar(0.8);
    at(meter, o.sgn > 0 ? L + 3.0 : -3.0, 0, o.z + 2.3, o.sgn > 0 ? -0.5 : 0.5);
    grp.add(meter);
    // the model train on the track
    const tr = makeBulletTrain({ nose: o.nose, cars: 2 });
    tr.scale.setScalar(SC);
    tr.rotation.y = o.sgn > 0 ? 0 : Math.PI;
    grp.add(tr);
    const air = airBeads(o.z, o.sgn, o.beads);
    grp.add(air.im);
    // the glowing face of the wave
    const face = M(new THREE.CylinderGeometry(R * 0.95, R * 0.95, o.sgn > 0 ? 0.08 : 3.2, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(o.beads.color).multiplyScalar(o.sgn > 0 ? 2.6 : 1.0), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), { rot: [0, 0, Math.PI / 2], cast: false });
    grp.add(face);
    return { ...o, tr, air, face, meter };
  });
  const [A, B] = tunnels;

  // the burst out of A, the puff out of B
  const fx = puffs();
  g.add(fx.g);
  fx.burst(BURST, [L + 1.0, BC, ZA], { count: 18, size: 1.4, color: ['#fff1dc', '#ff9a5a'], life: 1.4, spread: 3.2, rise: 0.3, drift: [2.2, 0, 0], opacity: 0.85, seed: 7, flash: 2.2, flashColor: '#ffd2a0' });
  fx.burst(PUFF, [-0.8, BC, -ZA], { count: 5, size: 0.6, color: '#cfefff', life: 1.0, spread: 0.6, rise: 0.15, drift: [-0.5, 0, 0], opacity: 0.4, seed: 8 });
  const ring = M(new THREE.TorusGeometry(1, 0.05, 8, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd2a0').multiplyScalar(2.2), transparent: true, opacity: 0, depthWrite: false, fog: false }), { at: [L + 0.6, BC, ZA], rot: [0, Math.PI / 2, 0], cast: false });
  g.add(ring);
  const stars = glint([{ at: [L + 0.5, BC + 0.2, ZA], size: 3.0, t0: BURST + 0.02, dur: 0.35 }, { at: (t) => [noseB(t) - 0.4, Y + 0.6, -ZA], size: 1.0, t0: W.tapered + 0.1 }]);
  g.add(stars.g);

  timed.push((t) => {
    const xa = noseA(t), xb = noseB(t);
    A.tr.position.set(xa, Y + 0.07, ZA);
    A.tr.userData.roll(xa / SC);
    B.tr.position.set(xb, Y + 0.07, -ZA);
    B.tr.userData.roll(-xb / SC);
    const fa = frontA(t), pa = powerA(t) * (t < OUT_A + 0.4 ? 1 : Math.max(0, 1 - (t - OUT_A - 0.4) / 0.6));
    A.air.setAt(t, fa, powerA(t));
    A.face.visible = pa > 0.01 && fa < L + 0.5;
    A.face.position.set(fa, BC, ZA);
    A.face.material.opacity = 0.38 * pa;
    const fb = frontB(t), pb = powerB(t) * (t < OUT_B + 0.3 ? 1 : Math.max(0, 1 - (t - OUT_B - 0.3) / 0.6));
    B.air.setAt(t, fb, powerB(t));
    B.face.visible = pb > 0.01 && fb > -1.2;
    B.face.position.set(fb + 1.6, BC, -ZA);
    B.face.material.opacity = 0.28 * pb;
    // dials: A swings into the red at the burst; B barely moves
    A.meter.userData.setLevel(0.12 + 0.9 * smooth((t - BURST) / 0.15) * (1 - 0.15 * smooth((t - BURST - 1.5) / 1)) + 0.02 * Math.sin(t * 20) * (t > BURST ? Math.exp(-(t - BURST) * 2) : 0));
    B.meter.userData.setLevel(0.12 + 0.28 * smooth((t - PUFF) / 0.4));
    const a = t - BURST;
    ring.visible = a > 0 && a < 0.8;
    if (ring.visible) { ring.scale.setScalar(1.0 + a * 9); ring.material.opacity = 0.7 * (1 - a / 0.8); }
    fx.update(t);
    stars.update(t);
  });

  const shots = [
    { name: 'reveal: the blunt nose shoves the air all at once; the long nose pushes it aside gradually', from: CUT.s7, to: CUT.s8, in: 'flash', mood: STAGE, shadow: 16, hazeD: 0.01,
      T: [CUT.s7, W.trick + 0.2, W.blunt + 0.3, W.allAtOnce + 0.2, W.travels, W.pressureWave + 0.15, W.tapered - 0.3, W.pushes + 0.1, W.gradually, CUT.s8],
      pos: [[-10, 9, 1.5], [-8.5, 8.5, 3.0], [6.5, 7.5, ZA + 7.5], [7.5, 7.2, ZA + 7.2], [17, 7.2, ZA + 7.0], [L + 5, 6.8, ZA + 7.2], [L + 3, 8.5, 2], [16.5, 7.0, -ZA + 7.6], [4, 7.0, -ZA + 7.6], [-5.2, 6.8, -ZA + 7.4]],
      look: [[11, 0.6, 0], [11, 0.8, 0], [0, 1.2, ZA], [2.5, 1.2, ZA], [11, 1.2, ZA], [L - 1, 1.2, ZA], [L + 0.5, 1.2, -ZA], [19.5, 1.2, -ZA], [8.4, 1.2, -ZA], [-0.5, 1.2, -ZA]],
      fov: [36, 35, 32, 32, 32, 32, 34, 32, 32, 32], focus: [22, 20, 11.7, 11.2, 11.3, 11.5, 9.2, 11.5, 11.4, 11.0], K: [30, 30, 35, 35, 35, 35, 35, 35, 35, 35], band: 0.06 },
  ];
  const labels = [
    ['BLUNT NOSE', { at: (t) => [noseA(t) - 0.6, Y + 2.0, ZA], from: W.blunt, to: W.tunnel - 0.2, size: 0.05, rim: '#ff8a5a' }],
    ['PRESSURE WAVE', { at: [L - 0.6, Y + 2.9, ZA], from: W.pressureWave - 0.05, to: W.tapered - 0.5, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['TAPERED NOSE', { at: (t) => [noseB(t) + 1.2, Y + 2.0, -ZA], from: W.tapered - 0.05, to: W.gradually, size: 0.05, rim: '#5ff0ff' }],
    ['GENTLER', { at: [-0.6, Y + 2.8, -ZA], from: OUT_B + 0.05, to: CUT.s8 - 0.03, size: 0.06, icon: 'tick', rim: '#49d67c' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
