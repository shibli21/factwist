// 045 place: TODAY. The same brick passages, sooty now, with rails, cables and lights; a modern train rushes up the
// left passage toward us and past. ONE short flight (CUT.s8). Tunnel space as in props.js.
import * as THREE from 'three';
import { paint, matte, steel, iron, glow } from '@kit/toy/mat.js';
import { M, at, rbox, cyl } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { PW, WH, PX, twinTunnel, modernTrain } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LIT = {
  sunDir: dir(10, 20), sun: '#e8eeff', sunI: 2.0,
  top: '#4a5468', hor: '#8a8a96', gnd: '#2a2a32', glow: 0.3, disc: 0, envI: 1.1,
  haze: '#4a4a58', hazeD: 0.016, charTint: '#eef2ff', charShadow: [0.62, 0.64, 0.72], bloom: 0.9, exposure: 1.35, sat: 1.1,
};
const L = -PX;
const SPEED = 26, ARRIVE = CUT.s8 + 1.55; // the train's nose passes z = 0 at ARRIVE

export function buildToday() {
  const g = new THREE.Group();
  g.add(twinTunnel(16, -120, { openings: [-6, -18, -30, -42, -54, -66, -78], brick: '#9a5a40', soot: 0.9, floor: 'rail', seed: 13 }));
  // track: two rails on sleepers in a concrete bed, and a third rail on insulators
  for (const s of [-1, 1]) {
    const xc = s * PX;
    g.add(M(rbox(PW - 0.6, 0.12, 136, 0.02), matte('#7a7a80', 0.8), { at: [xc, 0.06, -52] }));
    for (const dx of [-0.72, 0.72]) g.add(M(rbox(0.08, 0.14, 136, 0.01), steel(0.22), { at: [xc + dx, 0.19, -52] }));
    for (let z = 15; z > -120; z -= 0.7) g.add(M(rbox(2.2, 0.08, 0.22, 0.01), matte('#9a9a9e', 0.8), { at: [xc, 0.14, z], cast: false }));
    g.add(M(rbox(0.07, 0.08, 136, 0.01), steel(0.4), { at: [xc + s * 1.25, 0.26, -52] }));
    // cable trays along the outer wall, a strip of lights, small green signs
    for (let k = 0; k < 4; k++) g.add(M(cyl(0.035, 136, 6).rotateX(Math.PI / 2), matte(['#1c1c22', '#2a2a30', '#1c1c22', '#3a2a22'][k], 0.5), { at: [xc + s * (PW / 2 - 0.12), 1.6 + k * 0.09, -52] }));
    g.add(M(rbox(0.06, 0.06, 136, 0.01), glow('#f2f6ff', 2.2), { at: [xc + s * (PW / 2 - 0.08), 2.6, -52], cast: false }));
    for (let z = 10; z > -110; z -= 18) g.add(M(new THREE.PlaneGeometry(0.4, 0.2), glow('#2fbf6a', 1.6), { at: [xc + s * (PW / 2 - 0.03), 1.9, z], rot: [0, -s * Math.PI / 2, 0], cast: false }));
    for (let z = 8; z > -110; z -= 12) { const pl = new THREE.PointLight('#e6eeff', 3.5, 9, 2); pl.position.set(xc, 2.6, z); if (z > -40) g.add(pl); }
  }
  // a signal by the track
  const sig = new THREE.Group();
  sig.add(M(rbox(0.3, 0.7, 0.2, 0.04), matte('#1c1c22', 0.5), { at: [0, 0, 0] }), M(new THREE.CircleGeometry(0.08, 14), glow('#3aff7a', 4), { at: [0, 0.15, 0.11], cast: false }), M(new THREE.CircleGeometry(0.08, 14), matte('#3a1a1a', 0.5), { at: [0, -0.12, 0.11], cast: false }));
  at(sig, L + 1.55, 2.2, -4);
  sig.userData.floats = true; // fixed to the tunnel wall
  g.add(sig);
  const train = modernTrain({ cars: 2 });
  g.add(train);
  const beam = new THREE.SpotLight('#fff6dc', 0, 40, 0.5, 0.6, 1.5);
  g.add(beam, beam.target);
  const shots = [
    { name: 'today: a train runs through the tunnel', from: CUT.s8, to: CUT.s9, in: 'cut', mood: LIT, shadow: 20, hazeD: 0.016,
      T: [CUT.s8, CUT.s9],
      pos: [[L + 1.45, 1.6, 9.0], [L + 1.5, 1.5, 6.6]],
      look: [[L - 0.1, 1.9, -20], [L - 0.2, 1.9, -20]],
      fov: [34, 36], focus: [16, 6], K: 50, band: 0.05 },
  ];
  const labels = [['TODAY', { at: [L + 0.4, WH + 0.5, -8], from: W.trains + 0.15, to: CUT.s9 - 0.05, size: 0.065 }]];
  return {
    g, shots, labels,
    update(t) {
      const z = SPEED * (t - ARRIVE);
      train.position.set(L, 0.2, z);
      beam.position.set(L, 1.6, z + 0.3);
      beam.target.position.set(L, 0.5, z + 20);
      beam.intensity = 60;
    },
  };
}
