// 038 place: the REVEAL. A dark showroom with a giant cut-away finger joint on a plinth: the rounded head of one bone,
// the cupped base of the next, white cartilage on both, the joint fluid between them, and the capsule round it cut open
// at the front. Beside it an MRI scanner whose bore shows a scan of the joint. ONE flight (CUT.s8):
//   "later researchers" (the 2015 MRI study; one volunteer, not Unger): the joint
//   "as the bones separated": the right bone slides away; "a tiny space opened in the fluid": a bubble-like cavity grows
//   "their MRI showed that space forming right when the joint cracked": the joint closes again while the camera goes to
//   the scanner, then it cracks once more: the dark space appears on the scan with a pop at the same moment
// Local space: the joint's axis runs along x at height AX; cameras at +z.
import * as THREE from 'three';
import { dir } from '@kit/toy/env.js';
import {
  G, M, at, rbox, cyl, lathe, paint, matte, mapped, brass, steel, glow, canvasTex, rng,
  TAU, seg, sm, FONT, popFx,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(20, 50), sun: '#e6ecff', sunI: 3.0,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.35,
  haze: '#0b1024', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.9, exposure: 1.02, sat: 1.1,
};
const AX = 1.75; // the joint's axis height
const MRI = [4.2, 2.1, -1.2]; // the scanner's bore centre
const RESET = [52.45, 52.95]; // the joint closes again (the camera is on its way to the scanner)
const CRACK = W.cracked3; // the second separation: the space forms on the scan at the crack
export const REVEAL_POP = CRACK;

const gapAt = (t) => {
  const a = sm(seg(t, W.separated - 0.1, W.separated + 0.5)) * (1 - sm(seg(t, RESET[0], RESET[1])));
  const b = sm(seg(t, CRACK - 0.25, CRACK - 0.02));
  return 0.05 + 0.27 * Math.max(a, b);
};
const cavityAt = (t) => {
  const a = sm(seg(t, W.space - 0.15, W.opened + 0.35)) * (1 - sm(seg(t, RESET[0], RESET[1] - 0.1)));
  const s = t - CRACK, b = s < 0 ? 0 : Math.min(1, s / 0.08) * (1 + 0.25 * Math.exp(-s * 6) * Math.sin(s * 30));
  return Math.max(a, b);
};

function scanTex() {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#05060a'; c.fillRect(0, 0, w, h);
    const r = rng(4);
    for (let i = 0; i < 2500; i++) { const v = 20 + r() * 40; c.fillStyle = `rgba(${v},${v},${v},0.5)`; c.fillRect(r() * w, r() * h, 2, 2); }
    // soft tissue of the finger, then the two bones meeting, the bright fluid line between them
    c.fillStyle = '#5a5a60'; c.beginPath(); c.roundRect(20, 170, 472, 172, 86); c.fill();
    c.fillStyle = '#b8b8be';
    c.beginPath(); c.moveTo(20, 215); c.lineTo(200, 220); c.quadraticCurveTo(250, 200, 252, 256); c.quadraticCurveTo(250, 312, 200, 292); c.lineTo(20, 297); c.fill();
    c.beginPath(); c.moveTo(492, 220); c.lineTo(310, 222); c.quadraticCurveTo(268, 205, 266, 230); c.quadraticCurveTo(262, 256, 266, 282); c.quadraticCurveTo(268, 307, 310, 290); c.lineTo(492, 292); c.fill();
    c.strokeStyle = '#f2f6ff'; c.lineWidth = 5; c.beginPath(); c.moveTo(258, 200); c.quadraticCurveTo(264, 256, 258, 312); c.stroke();
    c.fillStyle = '#e8f0ff'; c.font = `700 22px ${FONT}`; c.fillText('MRI', 26, 40); c.font = `600 16px ${FONT}`; c.fillText('FINGER JOINT', 26, 64);
  });
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor, back wall, a row of soft blue light bars
  g.add(M(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 20] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 30), matte('#0b1024', 1), { at: [2, 15, -7], cast: false }));
  for (let i = 0; i < 14; i++) g.add(M(cyl(0.05, 2.6, 10), glow('#5f8ae6', 1.3), { at: [-8 + i * 1.6, 1.3, -5], cast: false }));

  // ---- the plinth and cradles ----
  g.add(M(rbox(6.8, 0.36, 1.8, 0.08), paint('#22346a', { roughness: 0.2 }), { at: [0.2, 0.18, 0] }));
  g.add(M(rbox(6.9, 0.05, 1.9, 0.02), brass(0.2), { at: [0.2, 0.37, 0] }));
  g.add(M(new THREE.PlaneGeometry(1.4, 0.24), mapped(canvasTex(512, 88, (c, w, h) => { c.fillStyle = '#1a1d22'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2c86a'; c.font = `800 52px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FINGER JOINT', w / 2, h / 2 + 3); }), 0.4, { metalness: 0.2 }), { at: [0.2, 0.2, 0.905], cast: false }));
  for (const x of [-2.3, 2.5]) {
    g.add(M(cyl(0.06, AX - 0.65, 12), brass(0.2), { at: [x, 0.37 + (AX - 0.65) / 2, 0] }));
    g.add(M(new THREE.TorusGeometry(0.34, 0.04, 8, 24, Math.PI), brass(0.2), { at: [x, AX, 0], rot: [0, Math.PI / 2, Math.PI] }));
  }

  // ---- the bones (lathes along y, turned to lie along x) ----
  const bone = paint('#efe2c4', { roughness: 0.3 }), cart = paint('#f8fbff', { roughness: 0.08 });
  const along = (geo) => { geo.rotateZ(-Math.PI / 2); return geo; };
  const left = new THREE.Group();
  left.position.y = AX;
  g.add(left);
  left.add(M(along(lathe([[0, -3.0], [0.26, -3.0], [0.3, -2.9], [0.27, -1.7], [0.29, -1.0], [0.4, -0.6], [0.5, -0.32], [0.49, -0.16], [0.39, -0.05], [0.2, 0], [0, 0.005]], 40)), bone));
  left.add(M(along(lathe([[0.512, -0.3], [0.5, -0.16], [0.4, -0.045], [0.2, 0.012], [0, 0.018]], 40)), cart));
  const right = new THREE.Group();
  right.position.y = AX;
  g.add(right);
  right.add(M(along(lathe([[0, 0.13], [0.25, 0.07], [0.42, 0.01], [0.5, 0.05], [0.5, 0.22], [0.38, 0.5], [0.27, 0.95], [0.25, 2.5], [0.29, 2.7], [0, 2.72]], 40)), bone));
  right.add(M(along(lathe([[0, 0.118], [0.25, 0.058], [0.42, -0.002], [0.508, 0.045], [0.508, 0.08]], 40)), cart));
  // bone texture spots: little pits on the shafts
  const r = rng(9);
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? right : left, x = i % 2 ? 0.9 + r() * 1.6 : -2.6 + r() * 1.6, a = r() * Math.PI - Math.PI * 0.1;
    side.add(M(new THREE.SphereGeometry(0.018, 8, 6), matte('#c9b48e', 0.7), { at: [x, Math.cos(a) * 0.27, Math.sin(a) * 0.27], cast: false }));
  }
  // ---- the fluid, the capsule (back half), the cavity ----
  const fluidM = new THREE.MeshPhysicalMaterial({ color: '#8fe6ff', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.22, emissive: '#3fb8e8', emissiveIntensity: 0.25, depthWrite: false });
  const fluid = M(cyl(0.46, 1, 40), fluidM, { cast: false });
  fluid.rotation.z = Math.PI / 2;
  fluid.renderOrder = 3;
  g.add(fluid);
  const capM = new THREE.MeshPhysicalMaterial({ color: '#f29aae', roughness: 0.3, clearcoat: 0.6, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false });
  const capGeo = new THREE.CylinderGeometry(0.74, 0.74, 1, 40, 1, true, Math.PI * 0.35, Math.PI * 1.3);
  const cap = M(capGeo, capM, { cast: false });
  cap.rotation.z = Math.PI / 2;
  cap.renderOrder = 2;
  g.add(cap);
  const rimM = paint('#e07a92', { roughness: 0.3 });
  const rims = [0, 1].map(() => { const m = M(new THREE.TorusGeometry(0.74, 0.035, 8, 40), rimM, { cast: false }); g.add(m); return m; });
  const cavM = new THREE.MeshPhysicalMaterial({ color: '#dff4ff', roughness: 0.02, clearcoat: 1, metalness: 0.1, emissive: '#8fd8ff', emissiveIntensity: 1.1 });
  const cavity = M(new THREE.SphereGeometry(1, 28, 18), cavM, { cast: false });
  const halo = M(new THREE.SphereGeometry(1.25, 24, 14), new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: 0.22, depthWrite: false, fog: false }), { cast: false });
  g.add(cavity, halo);
  timed.push((t) => {
    const gap = gapAt(t), k = cavityAt(t);
    right.position.x = gap;
    const x0 = -0.18, x1 = gap + 0.2;
    fluid.position.set((x0 + x1) / 2, AX, 0);
    fluid.scale.set(1, x1 - x0, 1);
    cap.position.set(gap / 2, AX, 0);
    cap.scale.set(1, gap + 1.9, 1);
    rims.forEach((m, i) => { m.position.set(i ? gap + 0.95 : -0.95, AX, 0); m.rotation.set(0, Math.PI / 2, 0); });
    cavity.visible = halo.visible = k > 0.01;
    const R = 0.17 * k;
    cavity.position.set(gap / 2 + 0.04, AX + 0.05, 0.22);
    cavity.scale.setScalar(Math.max(0.001, R));
    halo.position.copy(cavity.position);
    halo.scale.setScalar(Math.max(0.001, R));
  });

  // ---- the MRI scanner: a glossy ring with a blue-lit bore; the scan shows in the bore ----
  const mri = new THREE.Group();
  at(mri, MRI[0], 0, MRI[2]);
  g.add(mri);
  mri.add(M(lathe([[1.15, -0.55], [1.9, -0.55], [2.05, -0.4], [2.1, 0], [2.05, 0.4], [1.9, 0.55], [1.15, 0.55], [1.15, -0.55]], 64), paint('#f4f6f8', { roughness: 0.15 }), { at: [0, MRI[1], 0], rot: [Math.PI / 2, 0, 0] }));
  mri.add(M(new THREE.TorusGeometry(1.15, 0.05, 10, 64), glow('#6ec8ff', 2.2), { at: [0, MRI[1], 0.56], cast: false }));
  mri.add(M(new THREE.TorusGeometry(1.98, 0.04, 10, 64), paint('#2f5d8a'), { at: [0, MRI[1], 0.5] }));
  mri.add(M(rbox(3.0, 0.8, 1.3, 0.1), paint('#e6eaee', { roughness: 0.2 }), { at: [0, 0.4, 0] }));
  mri.add(M(rbox(0.8, 0.12, 2.6, 0.04), paint('#dfe6ec', { roughness: 0.2 }), { at: [0, 0.95, 1.5] }), M(rbox(0.6, 0.85, 0.6, 0.06), paint('#c9d2da', { roughness: 0.3 }), { at: [0, 0.45, 2.2] }));
  for (const s of [-1, 1]) mri.add(M(rbox(0.32, 0.16, 0.04, 0.02), glow(s < 0 ? '#59d8ff' : '#49d67c', 1.6), { at: [s * 1.45, MRI[1] + 1.25, 0.52], cast: false }));
  // the scan in the bore, and the dark space that appears on it
  const scan = M(new THREE.CircleGeometry(1.1, 48), new THREE.MeshBasicMaterial({ map: scanTex(), fog: false }), { at: [0, MRI[1], 0.2], cast: false });
  mri.add(scan);
  const dot = M(new THREE.CircleGeometry(0.06, 24), new THREE.MeshBasicMaterial({ color: '#000000', fog: false }), { at: [0.03, MRI[1], 0.205], cast: false });
  mri.add(dot);
  timed.push((t) => {
    const k = Math.max(0, cavityAt(t) * (t > RESET[1] ? 1 : 0));
    dot.visible = k > 0.01;
    dot.scale.set(Math.max(0.01, k), Math.max(0.01, k) * 1.3, 1);
  });
  const pops = popFx([{ t: CRACK, pos: [MRI[0] + 0.03, MRI[1], MRI[2] + 0.3], size: 0.5 }, { t: CRACK, pos: [0.2, AX + 0.05, 0.4], size: 0.4 }]);
  g.add(pops.g);
  timed.push((t) => pops.update(t));

  const shots = [{
    name: 'reveal: the joint separates, a space opens, the MRI sees it at the crack', from: CUT.s8, to: CUT.s9, in: 'flash', mood: STAGE, shadow: 10, hazeD: 0.01,
    T: [CUT.s8, W.bones, W.opened + 0.2, W.fluid + 0.2, W.mri, W.forming, CUT.s9],
    pos: [[0.6, 3.1, 8.2], [0.1, 2.9, 6.4], [0.15, 2.55, 4.4], [0.45, 2.65, 4.8], [2.8, 2.6, 8.4], [3.4, 2.45, 7.6], [3.6, 2.4, 7.2]],
    look: [[0.1, 1.7, 0], [0.1, 1.72, 0], [0.18, 1.78, 0.1], [0.12, 1.72, 0.1], [3.6, 2.0, -1.1], [4.1, 2.1, -1.2], [4.2, 2.1, -1.2]],
    fov: [34, 33, 31, 32, 34, 33, 32], focus: [8.4, 6.6, 4.3, 4.7, 9.8, 8.9, 8.5], K: 55, band: 0.06,
  }];
  const labels = [
    ['LATER RESEARCH, 2015', { at: [0.1, 3.05, 0], from: W.here + 0.1, to: W.bones - 0.1, size: 0.05, rim: '#59d8ff' }],
    ['BONE', { at: [-1.4, 2.45, 0.2], from: W.bones, to: W.tiny - 0.05, size: 0.055, rim: '#efe2c4' }],
    ['BONE', { at: [1.6, 2.45, 0.2], from: W.bones + 0.1, to: W.tiny - 0.05, size: 0.055, rim: '#efe2c4' }],
    ['TINY SPACE', { at: [0.25, 2.35, 0.3], from: W.space, to: W.fluid - 0.1, size: 0.055, icon: 'dot', rim: '#59d8ff' }],
    ['JOINT FLUID', { at: [0.1, 1.0, 0.6], from: W.fluid, to: W.mri - 0.4, size: 0.055, rim: '#8fe6ff' }],
    ['MRI', { at: [MRI[0], MRI[1] + 1.4, MRI[2] + 0.6], from: W.mri, to: CUT.s9 - 0.05, size: 0.065, rim: '#59d8ff' }],
    ['AT THE CRACK', { at: [MRI[0], MRI[1] - 0.85, MRI[2] + 0.8], from: CRACK, to: CUT.s9 - 0.03, size: 0.055, icon: 'dot', rim: '#ff6b5a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
