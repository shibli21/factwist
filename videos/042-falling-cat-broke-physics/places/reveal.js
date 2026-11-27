// 042 place: the REVEAL. A dark showroom where the bending model is shown with a big glossy toy cat in two halves
// (front teal, back orange) floating over a lit plinth. A row of gold knobs marks the spine; a glowing ring round the
// waist carries a gold marker that shows which way the body is bent. ONE flight (CUT.s7), orbiting:
//   "Here is the trick."                                   the model, curled forward, back down
//   "The front and back can move against each other."      front and back light up in turn and flex at the waist
//   "The spine bends in a sequence, to one side, then back, then to the other side."
//                                                          the bend travels round the waist (the back bend smaller)
//                                                          while the whole body rolls over
//   "By the time the body returns to its starting shape, the cat has its feet pointing down."
//                                                          bent forward again, as at the start; feet down
// Small models on two pedestals behind show the start (back down) and the end (feet down) in the same shape.
// This is the Kane and Scher bending model, one of the two models still argued over: the pill says "A BENDING MODEL".
// Pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, glow, canvasTex, mapped } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCat, fallPose, smooth } from '../cat.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const STAGE = {
  sunDir: dir(30, 48), sun: '#e6ecff', sunI: 3.6,
  top: '#26346e', hor: '#5a74c4', gnd: '#1a2040', glow: 0.5, disc: 0, envI: 1.5,
  haze: '#1e2a5a', hazeD: 0.01, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.9, exposure: 1.18, sat: 1.1,
};
const C = [0, 2.25, 0]; // the model's body centre
const L = 1.7;
// the bend's direction round the waist, keyed to the words (0 forward, pi/2 one side, pi back, 3pi/2 other side)
const DIR_T = [W.spine + 0.1, W.side - 0.05, W.back3, W.side2 - 0.05, W.returns + 0.6];
const DIR_V = [0, Math.PI / 2, Math.PI, 1.5 * Math.PI, TAU];
function dirAt(t) {
  if (t <= DIR_T[0]) return 0;
  for (let i = 0; i < DIR_T.length - 1; i++) if (t < DIR_T[i + 1]) return DIR_V[i] + (DIR_V[i + 1] - DIR_V[i]) * smooth((t - DIR_T[i]) / (DIR_T[i + 1] - DIR_T[i]));
  return TAU;
}
// "front and back can move against each other": a flex at the waist, side to side and back
const flex = (t) => { const u = (t - W.front + 0.1) / (W.spine - W.front - 0.1); return u <= 0 || u >= 1 ? 0 : Math.sin(u * TAU * 1.5) * Math.sin(Math.PI * u); };

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy panels with a pale grid; a back wall; soft blue columns of light
  g.add(M(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#2c3c7e'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(150,190,250,0.55)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [30, 20] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(60, 20), matte('#26346e', 1), { at: [0, 10, -7], cast: false }));
  for (const x of [-5, -2.5, 2.5, 5]) g.add(M(cyl(0.12, 6, 12), glow('#3a6ad8', 0.9), { at: [x, 3, -6.5], cast: false }));

  // the plinth: a lathe-turned base with a brass band and a glowing rim
  const plinth = G(M(lathe([[0, 0], [1.4, 0], [1.4, 0.12], [1.2, 0.22], [0.35, 0.28], [0.18, 0.5], [0.15, 1.0], [0, 1.0]], 48), paint('#22346a', { roughness: 0.2 })));
  plinth.add(M(new THREE.TorusGeometry(1.4, 0.045, 10, 64), brass(0.18), { at: [0, 0.12, 0], rot: [Math.PI / 2, 0, 0] }));
  plinth.add(M(new THREE.TorusGeometry(1.25, 0.02, 8, 64), glow('#7fd8ff', 2.4), { at: [0, 0.23, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  plinth.add(M(cyl(0.3, 0.04, 32), glow('#ffd27a', 1.6), { at: [0, 1.02, 0], cast: false }));
  g.add(plinth);

  // the model
  const cat = makeCat({ L, front: '#27b0c4', back: '#f08a3a', spine: true });
  cat.g.position.set(...C);
  cat.g.rotation.y = Math.PI / 2;
  g.add(cat.g);
  // the ring round the waist and its marker (they roll with the body)
  const ring = M(new THREE.TorusGeometry(0.255, 0.008, 8, 64), glow('#9fe6ff', 2.0), { cast: false });
  const marker = M(new THREE.SphereGeometry(0.03, 16, 12), glow('#ffd27a', 4), { cast: false });
  cat.rollG.add(ring, marker);
  // front and back light up in turn on their words
  const halfMats = (grp) => { const s = new Set(); grp.traverse((o) => { if (o.isMesh && o.material?.emissive && !o.userData.hull) s.add(o.material); }); return [...s]; };
  const fMats = halfMats(cat.frontG), bMats = halfMats(cat.backG);
  const fEm = new THREE.Color('#27b0c4'), bEm = new THREE.Color('#f08a3a');

  // two small pedestals behind: START (back down) and END (feet down), the same shape
  const peds = [[-2.9, 'START', 0], [2.9, 'END', 1]].map(([x, word, s]) => {
    const p = G(M(rbox(0.7, 1.2, 0.7, 0.04), paint('#22346a', { roughness: 0.2 }), { at: [0, 0.6, 0] }), M(rbox(0.74, 0.05, 0.74, 0.01), brass(0.2), { at: [0, 1.22, 0] }));
    p.add(M(new THREE.PlaneGeometry(0.6, 0.2), mapped(F.labelTex([word], { w: 256, h: 84, bg: '#141a33', fg: '#ffffff', border: '#7fc4f0' }), 0.4), { at: [0, 0.95, 0.356], cast: false }));
    const mini = makeCat({ L: 0.5, front: '#29b2c6', back: '#f28c3c', lite: true });
    mini.fall({ ...fallPose(s), reach: 0 });
    mini.g.position.set(0, 1.75, 0);
    mini.g.rotation.y = Math.PI / 2;
    p.add(mini.g);
    at(p, x, 0, -2.6);
    g.add(p);
    return { p, mini };
  });
  timed.push((t) => peds.forEach(({ mini }, i) => { mini.g.rotation.y = Math.PI / 2 + 0.25 * Math.sin(t * 0.6 + i * 2); }));

  timed.push((t) => {
    const d = dirAt(t), u = d / TAU;
    const reach = smooth((t - (W.feet3 - 0.5)) / 0.6);
    const p = fallPose(0);
    const bend = (0.52 + 0.26 * Math.cos(d)) * (1 - 0.35 * reach);
    const fl = flex(t);
    cat.fall({
      roll: Math.PI * (1 + smooth(u)), dir: d + fl * 1.0, bend: bend + 0.12 * Math.abs(fl),
      tuck: 0.35 * Math.sin(Math.PI * u), reach, hold: 0.4 * (1 - smooth(u * 4)), t,
    });
    cat.g.position.set(C[0], C[1] + 0.04 * Math.sin(t * 1.4), C[2]);
    cat.g.rotation.y = Math.PI / 2 + 0.06 * Math.sin(t * 0.5);
    marker.position.set(Math.sin(d + fl) * 0.255, -Math.cos(d + fl) * 0.255, 0);
    marker.scale.setScalar(1 + 0.35 * Math.sin(t * 9) ** 2);
    const fk = Math.max(0, 1 - Math.abs(t - W.front - 0.3) / 0.6), bk = Math.max(0, 1 - Math.abs(t - W.back2 - 0.3) / 0.6);
    fMats.forEach((m) => { m.emissive.copy(fEm); m.emissiveIntensity = 0.9 * fk; });
    bMats.forEach((m) => { m.emissive.copy(bEm); m.emissiveIntensity = 0.9 * bk; });
  });
  const stars = glint([{ at: [C[0], C[1] + 0.3, C[2]], size: 0.6, t0: W.feet3 + 0.1 }, { at: [1.3, 0.25, 0.4], size: 0.5, t0: W.trick }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    // ONE flight: a slow orbit from the front three-quarter round to the front-left, rising a little at the end
    { name: 'reveal: the bending model: front and back, the sequence, feet down', from: CUT.s7, to: CUT.s8, in: 'flash', mood: STAGE, shadow: 10, hazeD: 0.008,
      T: [CUT.s7, W.front, W.spine, W.side, W.side2, W.starting, W.feet3, CUT.s8],
      pos: [[4.4, 3.3, 5.2], [4.3, 3.1, 4.8], [4.4, 3.0, 4.4], [4.6, 2.9, 4.1], [4.7, 3.0, 4.2], [4.3, 3.4, 4.7], [3.8, 3.7, 5.1], [3.6, 3.8, 5.3]],
      look: [[0.2, 2.15, 0], [0.1, 2.2, 0], [0, 2.2, 0], [0, 2.2, 0], [0, 2.2, 0], [0, 2.1, 0], [0, 2.05, 0], [0, 2.05, 0]],
      fov: [38, 36, 36, 35, 35, 36, 37, 37], focusOn: [0, 2.2, 0], K: 50, band: 0.06 },
  ];
  const labels = [
    ['A BENDING MODEL', { at: [0, 3.25, 0], from: W.trick - 0.1, to: W.front - 0.1, size: 0.05 }],
    ['FRONT', { at: [0.75, 2.75, 0], from: W.front, to: W.spine - 0.1, size: 0.05, rim: '#27b0c4' }],
    ['BACK', { at: [-0.75, 2.75, 0], from: W.back2, to: W.spine - 0.1, size: 0.05, rim: '#f08a3a' }],
    ['1 · ONE SIDE', { at: [0, 3.2, 0], from: W.one - 0.05, to: W.back3 - 0.08, size: 0.052, rim: '#ffd27a' }],
    ['2 · BACK', { at: [0, 3.2, 0], from: W.back3, to: W.other2 - 0.15, size: 0.052, rim: '#ffd27a' }],
    ['3 · OTHER SIDE', { at: [0, 3.2, 0], from: W.other2 - 0.05, to: W.returns - 0.2, size: 0.052, rim: '#ffd27a' }],
    ['SAME SHAPE', { at: [0, 3.2, 0], from: W.starting, to: W.feet3 - 0.15, size: 0.052, icon: 'tick' }],
    ['FEET DOWN', { at: [0, 3.2, 0], from: W.feet3, to: CUT.s8 - 0.05, size: 0.058, icon: 'tick' }],
  ];
  return {
    g, shots, labels,
    update(t) {
      for (const f of timed) f(t);
    },
  };
}
