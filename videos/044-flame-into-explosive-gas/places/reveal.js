// 044 places: the REVEAL, one showroom stage built twice as two places (two flights joined by a cut on "Fire"):
//   buildReveal('lamp') CUT.s7 to s8, buildReveal('tube') CUT.s8 to back. The stage holds
//   an x-ray of Stephenson's better lamp on a plinth, its three narrow air tubes glowing copper: air (blue beads) comes
//   in only through the tubes; then gas (green beads) too; the flame flares inside the glass, then shrinks and goes out
//   as the air is used up; and
//   a giant cut-open model of one narrow metal tube between a glass box "inside the lamp" (left) and a box of mine gas
//   (right). Fire trying to get back out spreads across the box and squeezes into the tube; the metal walls soak up its
//   heat (orange beads flow into the walls, the walls glow); the flame dies before it gets through. The gas stays dark.
// Only wall cooling is shown: nothing about air speed. Local space: floor y = 0, cameras at +z look toward -z.
import * as THREE from 'three';
import { paint, matte, brass, copper, steel, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { dir } from '@kit/toy/env.js';
import { xray, xrayMat } from '@kit/toy/labels.js';
import { smoke, fire } from '@kit/toy/fx.js';
import { M, G, at, rbox, cyl, lathe, band, TAU, seg, sm, hash, geordieLamp, flameMesh, flicker, gasJet } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(20, 48), sun: '#e6eeff', sunI: 3.0,
  top: '#2a3a6a', hor: '#5a72b0', gnd: '#1a2244', glow: 0.5, disc: 0, envI: 1.5,
  haze: '#1c2650', hazeD: 0.01, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8], bloom: 0.9, exposure: 1.25, sat: 1.08,
};
const LAMP_X = -3.2;
const Y = 1.2; // the tube's axis height
const R = 0.32, WALL = 0.07; // inner radius and wall thickness of the giant tube
const X0 = 0.6, X1 = 4.6; // the tube runs from X0 to X1 along x
const BOX0 = [-1.5, X0], BOX1 = [X1, X1 + 2.0]; // the two glass boxes
// the flame front: across the box toward the tube, into it, slowing as the walls take its heat, dying before X1
const FA = W.fire - 0.1, FB = W.squeeze, FC = W.reaches - 0.2; // into the box; into the tube; dead
const FX = (t) => {
  const a = FA, b = FB, c = FC;
  const F0 = X0 - 0.75; // where the fire starts in the lamp box: in the part of it the camera sees
  if (t < a) return F0;
  if (t < b) return F0 + (X0 + 0.15 - F0) * sm((t - a) / (b - a));
  const u = Math.min(1, (t - b) / (c - b));
  return X0 + 0.15 + (2.1) * (1 - (1 - u) * (1 - u));
};
const STRENGTH = (t) => 1 - sm((t - W.walls) / (FC - W.walls)); // 1 = a full flame, 0 = out
const INSIDE = (t) => FX(t) > X0; // the front is in the tube
// the x-ray lamp's flame: steady; flares when the gas comes in and burns; shrinks and dies as the air is used up
const XFLAME = (t) => {
  if (t < W.burned2 - 0.1) return 1;
  if (t < W.used) return 1 + 0.85 * sm((t - W.burned2 + 0.1) / 0.4);
  return 1.85 * (1 - sm((t - W.used) / (W.fire - W.used)));
};
// air and gas into the lamp: beads that come in from outside, through the three tubes, up to the flame (lamp space)
const TUBE_A = [0, 1, 2].map((i) => (i / 3) * TAU + 1.0);
const tubePath = (a) => [[Math.cos(a) * 0.17, -0.6, Math.sin(a) * 0.17], [Math.cos(a) * 0.09, -0.53, Math.sin(a) * 0.09], [Math.cos(a) * 0.1, -0.49, Math.sin(a) * 0.1], [Math.cos(a) * 0.06, -0.455, Math.sin(a) * 0.06], [Math.cos(a) * 0.015, -0.43, Math.sin(a) * 0.015]];
const AIR0 = W.air2 - 0.5, AIR1 = W.used + 0.2, GAS0 = W.gas5 - 0.15, GAS1 = W.used + 0.4, BLIFE = 1.0;

export function buildReveal(part = 'lamp') {
  const g = new THREE.Group(), timed = [];
  // dark glossy floor with a grid, a back wall with a soft lit panel
  const floor = M(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#2a3870'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(150,190,250,0.55)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [40, 20] }), roughness: 0.25, metalness: 0.3 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false });
  g.add(floor);
  g.add(M(new THREE.PlaneGeometry(80, 24), matte('#1e2a5a', 1), { at: [0, 12, -6], cast: false }));
  g.add(M(new THREE.PlaneGeometry(10, 3.4), glow('#3c58a8', 0.8), { at: [1.5, 2.6, -5.9], cast: false }));
  for (let i = 0; i < 9; i++) g.add(M(cyl(0.06, 0.6, 12), glow('#7fb4ff', 1.6), { at: [-5 + i * 1.6, 0.3, -4.4], cast: false }));

  // ================= the x-ray lamp on its plinth =================
  const plinth = new THREE.Group();
  at(plinth, LAMP_X, 0, 0);
  g.add(plinth);
  plinth.add(M(lathe([[0, 0], [1.0, 0], [1.0, 0.1], [0.85, 0.18], [0.2, 0.22], [0.1, 0.4], [0.08, 0.9], [0, 0.9]], 40), paint('#22346a', { roughness: 0.2 })));
  plinth.add(M(new THREE.TorusGeometry(1.0, 0.035, 10, 48), brass(0.18), { at: [0, 0.1, 0], rot: [Math.PI / 2, 0, 0] }));
  const spin = new THREE.Group();
  spin.position.y = 0.9 + 0.6 * 4.2;
  spin.scale.setScalar(4.2);
  plinth.add(spin);
  const xl = geordieLamp({ better: true, light: false, seed: 31 });
  spin.add(xl);
  const tubeMeshes = [];
  xl.traverse((o) => { if (o.isMesh && o.geometry.type === 'TubeGeometry') tubeMeshes.push(o); });
  const flameX = xl.userData.flame;
  flameX.parent.remove(flameX);
  xray(xl, '#59d8ff', { gain: 0.9, fill: 0.04 });
  const tubeMat = xrayMat('#ff9a4a', { gain: 1.4, fill: 0.12 });
  for (const m of tubeMeshes) m.material = tubeMat;
  const fl = flameMesh(0.075);
  fl.position.set(0, -0.415, 0);
  xl.add(fl);
  const NB = 70, BRATE = NB / BLIFE / 1.6;
  const airMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#8fd0ff').multiplyScalar(2.2), transparent: true, depthWrite: false });
  const gasMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#8fe0a8').multiplyScalar(2.2), transparent: true, depthWrite: false });
  const airB = new THREE.InstancedMesh(new THREE.SphereGeometry(0.009, 8, 6), airMat, NB), gasB = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 8, 6), gasMat, NB);
  airB.frustumCulled = gasB.frustumCulled = false;
  xl.add(airB, gasB);
  const paths = TUBE_A.map(tubePath);
  const along = (P, u) => { const n = P.length - 1, x = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(x), k = x - i; return [0, 1, 2].map((j) => P[i][j] + (P[i + 1][j] - P[i][j]) * k); };
  const xm = new THREE.Matrix4(), xq = new THREE.Quaternion(), xs = new THREE.Vector3(), xp = new THREE.Vector3();
  const beadsIn = (t) => {
    let na = 0, ng = 0;
    const i0 = Math.ceil((t - BLIFE) * BRATE), i1 = Math.floor(t * BRATE);
    for (let i = i0; i <= i1; i++) {
      const b = i / BRATE, u = (t - b) / BLIFE, gasy = hash(i + 11) < 0.45;
      const [t0, t1] = gasy ? [GAS0, GAS1] : [AIR0, AIR1];
      if (b < t0 || b > t1) continue;
      const q = along(paths[((i % 3) + 3) % 3], u);
      xp.set(q[0], q[1], q[2]);
      const z = Math.sin(Math.PI * Math.min(1, u * 1.15)) * (u > 0.92 ? (1 - u) / 0.08 : 1);
      xs.setScalar(Math.max(0.001, z));
      xm.compose(xp, xq, xs);
      if (gasy) { if (ng < NB) gasB.setMatrixAt(ng++, xm); } else if (na < NB) airB.setMatrixAt(na++, xm);
    }
    airB.count = na; gasB.count = ng;
    airB.instanceMatrix.needsUpdate = gasB.instanceMatrix.needsUpdate = true;
  };
  const xLight = new THREE.PointLight('#ffb060', 4, 6, 2);
  xLight.position.set(0, 0.9 + 2.6, 0.6);
  plinth.add(xLight);

  // ================= the tube model =================
  const tube = new THREE.Group();
  g.add(tube);
  // the tube, cut open on the camera side: an outer and an inner surface, the cut faces, copper rings at the ends
  const len = X1 - X0, a0 = 0.75, a1 = TAU - 1.5; // leave the front (toward +z) open: theta = 0 faces +z once turned
  const shell = (r, side) => { const geo = new THREE.CylinderGeometry(r, r, len, 48, 1, true, a0, a1); geo.rotateZ(Math.PI / 2); return M(geo, new THREE.MeshPhysicalMaterial({ color: '#d0743a', roughness: 0.28, metalness: 0.85, clearcoat: 0.6, side }), { at: [(X0 + X1) / 2, Y, 0] }); };
  tube.add(shell(R + WALL, THREE.FrontSide), shell(R, THREE.BackSide));
  // the two cut edges (thin strips the colour of bright metal)
  for (const a of [a0, a0 + a1]) {
    const c = new THREE.Vector3(0, Math.sin(a) * (R + WALL / 2), Math.cos(a) * (R + WALL / 2));
    const strip = M(rbox(len, WALL, 0.012, 0.004), new THREE.MeshPhysicalMaterial({ color: '#f0a070', roughness: 0.2, metalness: 0.9 }), { at: [(X0 + X1) / 2, Y + c.y, c.z] });
    strip.rotation.x = -a + Math.PI / 2;
    tube.add(strip);
  }
  for (const x of [X0, X1]) tube.add(M(band(R + WALL, 0.12, 0.03), brass(0.2), { at: [x, Y, 0], rot: [0, 0, Math.PI / 2] }));
  // stands under the tube
  for (const x of [X0 + 0.8, X1 - 0.8]) tube.add(M(cyl(0.05, Y - R - WALL, 12), brass(0.2), { at: [x, (Y - R - WALL) / 2, 0] }), M(cyl(0.25, 0.04, 24), brass(0.2), { at: [x, 0.02, 0] }));
  // the walls glow where they have taken heat: a strip of light that follows the front and lingers
  const hotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff6a2a').multiplyScalar(2.2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const hotGeo = new THREE.CylinderGeometry(R + 0.006, R + 0.006, 1, 40, 1, true, a0, a1); hotGeo.rotateZ(Math.PI / 2);
  const hot = new THREE.Mesh(hotGeo, hotMat);
  tube.add(hot);

  // ================= the glass boxes =================
  const boxM = glass('#cfe6f2', 0.14);
  const box = (x0, x1, label) => {
    const b = new THREE.Group(), w = x1 - x0, h = 1.6, d = 1.4;
    b.add(M(new THREE.BoxGeometry(w, h, d), boxM, { at: [(x0 + x1) / 2, Y, 0], cast: false }));
    for (const [sx, sy] of [[0, -1], [0, 1]]) b.add(M(rbox(w + 0.04, 0.05, d + 0.04, 0.01), brass(0.22), { at: [(x0 + x1) / 2, Y + sy * h / 2, 0] }));
    for (const x of [x0, x1]) for (const z of [-d / 2, d / 2]) b.add(M(rbox(0.05, h, 0.05, 0.01), brass(0.22), { at: [x, Y, z] }));
    b.add(M(rbox(w + 0.3, 0.12, d + 0.3, 0.03), paint('#22346a', { roughness: 0.2 }), { at: [(x0 + x1) / 2, Y - h / 2 - 0.06, 0] }));
    b.add(M(cyl(0.08, Y - h / 2 - 0.12, 12), brass(0.2), { at: [(x0 + x1) / 2, (Y - h / 2 - 0.12) / 2, 0] }));
    void label;
    return b;
  };
  g.add(box(BOX0[0], BOX0[1], 'lamp'), box(BOX1[0], BOX1[1], 'gas'));
  // the mine gas on the far side: pale green wisps that drift in the box
  const gas = gasJet({ at: (b) => [BOX1[0] + 0.4 + hash(Math.round(b * 7)) * 1.2, Y - 0.5 + hash(Math.round(b * 7) + 3) * 0.9, -0.3 + hash(Math.round(b * 7) + 5) * 0.6], drift: [0.02, 0.02], rate: 10, size: [0.2, 0.7], opacity: 0.4, life: 3, seed: 13 });
  g.add(gas.g);

  // ================= the flame front and its heat =================
  // a sheet of flame across the box (and then the bore): a flat glowing disc that faces along x, with tongues
  const front = new THREE.Group();
  g.add(front);
  // a glowing slab across the passage (seen side-on it is a bright band), and real flames licking along it. The
  // flames are emitted in the front's own space, so the whole front moves and shrinks as one.
  const slabGeo = new THREE.CylinderGeometry(1, 1, 0.14, 40); slabGeo.rotateZ(Math.PI / 2);
  const slab = new THREE.Mesh(slabGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8a2a').multiplyScalar(2.4), transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  const coreGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.06, 40); coreGeo.rotateZ(Math.PI / 2);
  const core = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0b0').multiplyScalar(2.6), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
  front.add(slab, core);
  // sprites keep their size whatever the group's scale, so the flames get smaller in three steps: in the box, entering
  // the tube, and dying in it (each particle lives 0.38 s, so the steps blend)
  const SIZES = [[0.55, FA - 0.2, FB + 0.2], [0.3, FB, W.walls + 0.7], [0.15, W.walls + 0.5, FC - 0.1]];
  const flames = [];
  [[0, 0], [0.55, 0.3], [-0.5, 0.35], [0.25, -0.5], [-0.3, -0.45], [0.7, -0.2], [-0.7, 0.0]].forEach(([dy, dz], i) => SIZES.forEach(([size, from, to], j) => {
    const f = fire({ at: [0.05, dy, dz], size, smoke: false, seed: 40 + i * 3 + j, rate: 36, life: 0.38, from, to });
    front.add(f.g);
    flames.push(f);
  }));
  // the burnt side behind the front: a warm haze that fades
  const burnt = M(new THREE.BoxGeometry(1, 1.5, 1.3), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff7a3a').multiplyScalar(0.6), transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }), { cast: false, receive: false });
  g.add(burnt);
  // heat: orange beads that run out of the front. In the box they run on ahead of it (the heat that lights the next
  // layer of gas); in the tube they run sideways into the walls.
  const N = 90;
  const beadMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffae4a').multiplyScalar(3), transparent: true, depthWrite: false });
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), beadMat, N);
  beads.frustumCulled = false;
  g.add(beads);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
  const LIFE = 0.55, RATE = N / LIFE;

  const flameLight = new THREE.PointLight('#ff9a4a', 5, 4, 2);
  g.add(flameLight);

  timed.push((t) => {
    // the x-ray lamp turns slowly; its tubes pulse
    spin.rotation.y = 0.4 + 0.16 * (t - CUT.s7);
    const xf = XFLAME(t);
    fl.visible = xf > 0.02;
    fl.scale.set(Math.max(0.01, 0.75 + 0.25 * Math.min(xf, 1.4)), Math.max(0.01, xf * flicker(t, 3, 0.1)), Math.max(0.01, 0.75 + 0.25 * Math.min(xf, 1.4)));
    xLight.intensity = 4 * Math.min(1.6, xf);
    beadsIn(t);
    tubeMat.uniforms.uGain.value = 1.4 + 0.8 * Math.max(0, Math.sin((t - W.narrow) * 5)) * (t > W.narrow - 0.3 && t < W.burned2 ? 1 : 0);
    const x = FX(t), k = STRENGTH(t), inT = INSIDE(t);
    const r = inT ? R * 0.95 : 0.72; // the front fills the box, then the bore
    front.position.set(x, Y, 0);
    front.visible = k > 0.02;
    const s = r * (0.35 + 0.65 * k);
    front.scale.set(Math.max(0.05, 0.6 + 0.4 * k), s, s); // the flames shrink with it; the front stays one slab thick
    slab.material.opacity = 0.7 * k; core.material.opacity = 0.8 * k;
    for (const f of flames) f.update(t);
    // burnt gas behind the front (only in the box)
    const bx0 = BOX0[0] + 0.05, bx1 = Math.min(x, X0) - 0.02, bw = Math.max(0.001, bx1 - bx0);
    burnt.visible = bw > 0.05 && t > FA;
    burnt.scale.set(bw, 1, 1); burnt.position.set(bx0 + bw / 2, Y, 0);
    burnt.material.opacity = 0.22 * (1 - 0.5 * seg(t, W.walls, FC));
    // the hot walls: a band round the front that trails behind it and cools after the flame is out
    const hk = inT ? (0.4 + 0.6 * seg(t, W.walls - 0.5, W.walls + 0.3)) : 0;
    const cool = 1 - seg(t, FC, FC + 1.2);
    const hx0 = X0 + 0.02, hx1 = Math.max(hx0 + 0.01, x);
    hot.scale.set(hx1 - hx0, 1, 1);
    hot.position.set((hx0 + hx1) / 2, Y, 0);
    hot.material.opacity = 0.75 * Math.max(hk * Math.max(k, 0.5), (t > FC ? cool * 0.5 : 0));
    // heat beads
    const i0 = Math.ceil((t - LIFE) * RATE), i1 = Math.floor(t * RATE);
    let n = 0;
    for (let i = i0; i <= i1 && n < N; i++) {
      const b = i / RATE, age = t - b, u = age / LIFE;
      if (b < FA - 0.1 || b > FC + 0.1) continue;
      const kb = STRENGTH(b), xb = FX(b), inside = INSIDE(b);
      if (kb < 0.05) continue;
      const a = hash(i) * TAU, rr = (inside ? R * 0.8 : 0.6) * Math.sqrt(hash(i + 7));
      let px, py, pz;
      if (!inside) { px = xb + 0.05 + u * 0.55; py = Math.cos(a) * rr; pz = Math.sin(a) * rr; } // ahead of the front: heat that lights the next gas
      else { const d = rr + (R - rr) * u; px = xb - 0.05 * u; py = Math.cos(a) * d; pz = Math.sin(a) * d; } // out to the wall
      p.set(px, Y + py, pz);
      const z = (1 - u) * (0.6 + 0.6 * hash(i + 3)) * Math.max(0.3, kb);
      sc.setScalar(Math.max(0.001, z));
      beads.setMatrixAt(n++, m4.compose(p, q, sc));
    }
    beads.count = n;
    beads.instanceMatrix.needsUpdate = true;
    flameLight.position.set(x + 0.2, Y, 0.6);
    flameLight.intensity = 5 * k * flicker(t, 2, 0.15) * (t > FA - 0.1 ? 1 : 0);
    gas.update(t);
  });

  const L = LAMP_X;
  const shots = part === 'lamp' ? [
    // the x-ray lamp: in on its tubes as the air comes in, then the gas; close on the flare; ease back as it starves
    { name: 'reveal: air and gas in through the tubes; it burns inside', from: CUT.s7, to: CUT.s8, in: 'cut', mood: STAGE, shadow: 12, hazeD: 0.01,
      T: [CUT.s7, W.narrow, W.burned2, CUT.s8],
      pos: [[L + 0.9, 2.5, 7.2], [L + 0.55, 1.6, 3.7], [L + 0.35, 1.8, 3.4], [L + 0.45, 1.75, 3.9]],
      look: [[L + 0.1, 2.0, 0], [L, 1.42, 0], [L, 1.62, 0], [L + 0.05, 1.6, 0]],
      fov: [33, 30, 30, 31], focus: [7.3, 3.7, 3.4, 3.9], K: 50, band: 0.06, pace: 'push' },
  ] : [
    // the cut-open tube: the fire in the lamp box, into the tube, low along it while the walls take its heat, and out
    // past the gas box, still dark
    { name: 'reveal: the walls soak up the heat; the flame dies', from: CUT.s8, to: CUT.back, in: 'cut', mood: STAGE, shadow: 12, hazeD: 0.01,
      T: [CUT.s8, W.squeeze, W.walls, W.dies, CUT.back],
      pos: [[-2.6, 2.05, 3.9], [-2.1, 1.9, 3.1], [-1.4, 1.72, 2.35], [-0.9, 1.62, 2.15], [-0.6, 1.7, 2.4]],
      look: [[1.5, 1.2, 0], [2.1, 1.2, 0], [2.6, 1.2, 0], [3.0, 1.2, 0], [3.4, 1.2, 0]],
      fov: [33, 32, 31, 30, 31], focus: [3.3, 3.6, 3.9, 3.9, 4.0], K: 50, band: 0.06, pace: 'push' },
  ];
  const fxAt = (dy) => (t) => [Math.min(FX(t), X1 - 0.3), Y + dy, 0];
  const labels = part === 'lamp' ? [
    ["STEPHENSON'S LAMP", { at: [L + 0.95, 2.45, 0], from: CUT.s7 + 0.1, to: W.air2 - 0.1, size: 0.046, rim: '#f6c35a' }],
    ['AIR IN: NARROW TUBES', { at: [L + 0.75, 1.15, 0.5], from: W.air2, to: W.gas5 - 0.1, size: 0.044, rim: '#8fd0ff' }],
    ['GAS GETS IN TOO', { at: [L + 0.75, 1.15, 0.5], from: W.gas5, to: W.burned2 - 0.1, size: 0.046, rim: '#8fe0a8' }],
    ['BURNS INSIDE', { at: [L + 0.75, 2.05, 0.5], from: W.burned2, to: W.used - 0.1, size: 0.05, icon: 'dot', rim: '#ff9a4a' }],
    ['AIR USED UP', { at: [L + 0.75, 2.05, 0.5], from: W.used, to: CUT.s8 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
  ] : [
    ['INSIDE THE LAMP', { at: [-0.45, Y + 0.8, 0], from: CUT.s8 + 0.2, to: W.squeeze - 0.15, size: 0.042 }],
    ['NARROW METAL TUBE', { at: [1.5, Y + 0.65, 0], from: W.squeeze, to: W.walls - 0.1, size: 0.046, rim: '#ff9a4a' }],
    ['WALLS SOAK UP HEAT', { at: fxAt(0.6), from: W.walls, to: W.dies - 0.15, size: 0.046, icon: 'tri', rim: '#ff9a4a' }],
    ['FLAME DIES', { at: [3.0, Y + 0.65, 0], from: W.dies - 0.1, to: W.reaches - 0.15, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ['MINE GAS', { at: [(BOX1[0] + BOX1[1]) / 2, Y + 1.05, 0], from: W.reaches - 0.1, to: CUT.back - 0.05, size: 0.045, rim: '#8fe0a8' }],
  ];
  return {
    g, shots, labels,
    update(t) {
      for (const f of timed) f(t);
    },
  };
}
