// 044 place: the REVEAL (one flight, CUT.s9). A showroom stage with
//   an x-ray of Stephenson's better lamp turning on a plinth, its three narrow air tubes glowing copper; and
//   a giant cut-open model of one narrow metal tube between a glass box "inside the lamp" (left) and a box of mine gas
//   (right). A flame front spreads through the box, its heat running ahead of it; it enters the tube; the metal walls
//   draw the heat out of it (orange beads flow into the walls, the walls glow); the flame shrinks and dies before it
//   gets through. The mine gas on the far side stays dark.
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
const FX = (t) => {
  const a = W.flame4 - 0.2, b = W.narrow, c = W.through - 0.25;
  if (t < a) return BOX0[0] + 0.25;
  if (t < b) return BOX0[0] + 0.25 + (X0 + 0.15 - BOX0[0] - 0.25) * sm((t - a) / (b - a));
  const u = Math.min(1, (t - b) / (c - b));
  return X0 + 0.15 + (2.1) * (1 - (1 - u) * (1 - u));
};
const STRENGTH = (t) => 1 - sm((t - W.walls) / (W.through - 0.25 - W.walls)); // 1 = a full flame, 0 = out
const INSIDE = (t) => FX(t) > X0; // the front is in the tube

export function buildReveal() {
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
  const SIZES = [[0.55, W.flame4 - 0.4, W.narrow + 0.2], [0.3, W.narrow, W.walls + 0.7], [0.15, W.walls + 0.5, W.through - 0.35]];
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
    spin.rotation.y = 0.4 + 0.22 * (t - CUT.s9);
    fl.scale.set(1, flicker(t, 3, 0.1), 1);
    tubeMat.uniforms.uGain.value = 1.4 + 0.8 * Math.max(0, Math.sin((t - W.narrow) * 5)) * (t > W.narrow - 0.3 && t < W.walls + 1.0 ? 1 : 0);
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
    burnt.visible = bw > 0.05 && t > W.flame4 - 0.2;
    burnt.scale.set(bw, 1, 1); burnt.position.set(bx0 + bw / 2, Y, 0);
    burnt.material.opacity = 0.22 * (1 - 0.5 * seg(t, W.walls, W.through));
    // the hot walls: a band round the front that trails behind it and cools after the flame is out
    const hk = inT ? (0.4 + 0.6 * seg(t, W.walls - 0.5, W.walls + 0.3)) : 0;
    const cool = 1 - seg(t, W.through - 0.2, W.through + 1.0);
    const hx0 = X0 + 0.02, hx1 = Math.max(hx0 + 0.01, x);
    hot.scale.set(hx1 - hx0, 1, 1);
    hot.position.set((hx0 + hx1) / 2, Y, 0);
    hot.material.opacity = 0.75 * Math.max(hk * Math.max(k, 0.5), (t > W.through - 0.2 ? cool * 0.5 : 0));
    // heat beads
    const i0 = Math.ceil((t - LIFE) * RATE), i1 = Math.floor(t * RATE);
    let n = 0;
    for (let i = i0; i <= i1 && n < N; i++) {
      const b = i / RATE, age = t - b, u = age / LIFE;
      if (b < W.flame4 - 0.3 || b > W.through - 0.15) continue;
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
    flameLight.intensity = 5 * k * flicker(t, 2, 0.15) * (t > W.flame4 - 0.3 ? 1 : 0);
    gas.update(t);
  });

  const shots = [
    // ONE flight: round the x-ray lamp (its tubes glow), across to the box as the flame front spreads, low along the cut
    // tube while the walls take its heat, and back out as it dies before the far end
    { name: 'reveal: the walls take the heat', from: CUT.s9, to: CUT.s10, in: 'flash', mood: STAGE, shadow: 12, hazeD: 0.01,
      T: [CUT.s9, W.flame4 + 0.3, W.narrow, W.walls + 0.4, W.flame5, CUT.s10],
      pos: [[LAMP_X + 0.9, 3.2, 7.6], [-0.6, 2.4, 7.0], [1.0, 1.9, 5.6], [2.0, 1.6, 4.0], [2.7, 1.55, 3.9], [4.2, 2.1, 7.4]],
      look: [[LAMP_X + 0.2, 2.4, 0], [-0.3, 1.35, 0], [1.2, 1.25, 0], [2.0, 1.2, 0], [2.7, 1.2, 0], [4.4, 1.2, 0]],
      fov: [33, 33, 32, 30, 30, 34], focus: [8.6, 7.2, 5.6, 4.0, 3.9, 7.5], K: 50, band: 0.06 },
  ];
  const fxAt = (dy) => (t) => [Math.min(FX(t), X1 - 0.3), Y + dy, 0];
  const labels = [
    ["STEPHENSON'S LAMP", { at: [LAMP_X + 0.3, 3.85, 0], from: CUT.s9 + 0.1, to: W.trick, size: 0.046, rim: '#f6c35a' }],
    ['NARROW TUBES', { at: [LAMP_X + 0.5, 1.5, 0.6], from: W.here + 0.3, to: W.flame4 - 0.3, size: 0.046, rim: '#ff9a4a' }],
    ['INSIDE THE LAMP', { at: [-0.1, Y + 1.05, 0], from: W.flame4, to: W.narrow - 0.1, size: 0.042 }],
    ['HEAT', { at: fxAt(0.6), from: W.heat, to: W.narrow - 0.1, size: 0.055, icon: 'dot', rim: '#ff9a4a' }],
    ['NARROW METAL TUBE', { at: [1.5, Y + 0.65, 0], from: W.narrow, to: W.walls - 0.1, size: 0.046, rim: '#ff9a4a' }],
    ['WALLS TAKE THE HEAT', { at: fxAt(0.6), from: W.walls, to: W.before - 0.1, size: 0.046, icon: 'tri', rim: '#ff9a4a' }],
    ['MINE GAS', { at: [(BOX1[0] + BOX1[1]) / 2, Y + 1.05, 0], from: W.before - 0.2, to: CUT.s10 - 0.05, size: 0.045, rim: '#8fe0a8' }],
    ['FLAME STOPS', { at: [3.0, Y + 0.65, 0], from: W.through - 0.1, to: CUT.s10 - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];
  return {
    g, shots, labels,
    update(t) {
      for (const f of timed) f(t);
    },
  };
}
