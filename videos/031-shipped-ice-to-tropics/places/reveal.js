// 031 place: the REVEAL. A dark showroom with a glossy cut-open model of the Tuscany's hold, in ONE flight (CUT.s9):
//   the blocks slide together (packed tightly), dried tan bark rises round the sides and bottom and hay drops on top,
//   two heat lamps throw glowing heat at it that slows and dies in the bark, a few outer blocks shrink (some melted),
//   the rest stay solid. The camera orbits the model. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, plankTex } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { ease } from '@kit/actor';
import { iceSkin, iceCore, barkTex, hayTex, WALNUT } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(20, 48), sun: '#e8eeff', sunI: 3.0,
  top: '#16204a', hor: '#3a508e', gnd: '#10142a', glow: 0.5, disc: 0, envI: 1.45,
  haze: '#121a3a', hazeD: 0.01, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.9, exposure: 1.08, sat: 1.1,
};
const NX = 9, NY = 6, NZ = 3, B = 0.48;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // ---- the showroom ----
  g.add(M(new THREE.PlaneGeometry(120, 80), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#1c2856'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(140,180,240,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [60, 40] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(120, 40), matte('#121a3e', 1), { at: [0, 20, -16], cast: false }));
  // a round plinth with a brass rim
  g.add(M(lathe([[0, 0], [5.2, 0], [5.2, 0.22], [5.0, 0.3], [0, 0.3]], 64), paint('#26386e', { roughness: 0.2 }), { at: [0, 0, -1.9] }));
  g.add(M(new THREE.TorusGeometry(5.2, 0.05, 10, 80), brass(0.18), { at: [0, 0.22, -1.9], rot: [Math.PI / 2, 0, 0] }));

  const model = new THREE.Group();
  model.position.y = 0.95;
  g.add(model);
  const L = 3.8; // the slice of hold, front face (the cut) at z = 0

  // ---- the hull, cut open: a U of thick planking, ribs, a cream band, a cap rail, a short piece of deck at the back ----
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.0, 4.2); hullShape.lineTo(-3.0, 0.85); hullShape.quadraticCurveTo(-3.0, -0.6, -1.6, -0.6); hullShape.lineTo(1.6, -0.6);
  hullShape.quadraticCurveTo(3.0, -0.6, 3.0, 0.85); hullShape.lineTo(3.0, 4.2); hullShape.lineTo(2.75, 4.2); hullShape.lineTo(2.75, 0.85);
  hullShape.quadraticCurveTo(2.75, -0.35, 1.6, -0.35); hullShape.lineTo(-1.6, -0.35); hullShape.quadraticCurveTo(-2.75, -0.35, -2.75, 0.85); hullShape.lineTo(-2.75, 4.2); hullShape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: L, bevelEnabled: false, curveSegments: 16 });
  hullGeo.translate(0, 0, -L);
  const planks = plankTex('#7a4a2c', 5, 10, [1, 1]);
  planks.repeat.set(0.4, 0.4);
  model.add(M(hullGeo, paint('#ffffff', { map: planks, roughness: 0.35, clearcoat: 0.6 })));
  // the cut face of the planking, picked out in pale wood so the slice reads
  const faceGeo = new THREE.ShapeGeometry(hullShape, 16);
  model.add(M(faceGeo, paint('#e0b57a', { roughness: 0.35 }), { at: [0, 0, 0.004], cast: false }));
  for (const z of [-0.9, -2.0, -3.1]) {
    const rib = new THREE.ExtrudeGeometry(hullShape, { depth: 0.16, bevelEnabled: false, curveSegments: 12 });
    const m = M(rib, paint(WALNUT, { roughness: 0.4 }), { at: [0, 0, z], scale: [1.035, 1.02, 1] });
    m.position.y = -0.03;
    model.add(m);
  }
  for (const s of [-1, 1]) {
    model.add(M(rbox(0.14, 0.22, L + 0.1, 0.04), paint('#efe6d0', { roughness: 0.3 }), { at: [s * 3.06, 3.3, -L / 2] }));
    model.add(M(rbox(0.42, 0.14, L + 0.2, 0.04), paint(WALNUT, { roughness: 0.35 }), { at: [s * 2.88, 4.25, -L / 2] }));
    model.add(M(rbox(0.12, 1.0, L + 0.05, 0.03), copperish(), { at: [s * 3.05, 0.35, -L / 2] }));
    for (let i = 0; i < 6; i++) model.add(M(new THREE.SphereGeometry(0.035, 8, 6), brass(0.2), { at: [s * 3.08, 3.3, -0.3 - i * 0.6] }));
  }
  model.add(M(rbox(6.0, 0.16, 1.2, 0.03), mapped(plankTex('#c9a874', 7, 8), 0.7), { at: [0, 4.12, -L + 0.6] }));
  model.add(M(rbox(6.0, 0.24, 0.24, 0.04), paint(WALNUT), { at: [0, 3.95, -L + 1.3] }));

  // ---- the ice: instanced blocks, front three rows; they slide together on "packed" ----
  const skin = new THREE.InstancedMesh(rbox(B, B, B, 0.025), iceSkin(), NX * NY * NZ);
  const core = new THREE.InstancedMesh(new THREE.BoxGeometry(B * 0.6, B * 0.55, B * 0.6), iceCore(), NX * NY * NZ);
  skin.renderOrder = 2; core.renderOrder = 1;
  skin.castShadow = true;
  model.add(core, skin);
  const blocks = [];
  for (let ix = 0; ix < NX; ix++) for (let iy = 0; iy < NY; iy++) for (let iz = 0; iz < NZ; iz++) {
    const outer = ix === 0 || ix === NX - 1 || iy === NY - 1 || iy === 0;
    blocks.push({ ix, iy, iz, melt: outer && hash(ix * 31 + iy * 7 + iz) < 0.55 ? 0.62 + 0.2 * hash(ix + iy * 3 + iz * 5) : outer ? 0.9 : 1 });
  }
  const PACK0 = W.blocks2, PACK1 = W.together + 0.1, MELT0 = W.melted - 0.3, MELT1 = W.melted + 0.7;
  const dm = new THREE.Object3D();
  timed.push((t) => {
    const gap = 0.012 + 0.16 * (1 - ease((t - PACK0) / (PACK1 - PACK0)));
    const mk = ease((t - MELT0) / (MELT1 - MELT0));
    blocks.forEach((b, i) => {
      const s = 1 - (1 - b.melt) * mk;
      const x = (b.ix - (NX - 1) / 2) * (B + gap), y = 0.08 + B / 2 + b.iy * (B + gap * 0.6), z = -B / 2 - 0.02 - b.iz * (B + gap);
      dm.position.set(x, y - (1 - s) * B * 0.5, z);
      dm.rotation.set(0, (1 - ease((t - PACK0) / (PACK1 - PACK0))) * (hash(i) - 0.5) * 0.3, 0);
      dm.scale.set(s, s, s);
      dm.updateMatrix();
      skin.setMatrixAt(i, dm.matrix);
      core.setMatrixAt(i, dm.matrix);
    });
    skin.instanceMatrix.needsUpdate = core.instanceMatrix.needsUpdate = true;
  });
  // meltwater in the bottom course: a thin glossy film that spreads
  const film = M(rbox(4.5, 0.03, 1.5, 0.01), new THREE.MeshPhysicalMaterial({ color: '#8fd0e6', roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.55, emissive: '#2f7a9a', emissiveIntensity: 0.3 }), { at: [0, 0.07, -0.76], cast: false });
  model.add(film);

  // ---- the bark: rises round the sides and under the stack; the hay drops on top ----
  const barkShape = new THREE.Shape();
  barkShape.moveTo(-2.75, 3.3); barkShape.lineTo(-2.75, 0.85); barkShape.quadraticCurveTo(-2.75, -0.35, -1.6, -0.35); barkShape.lineTo(1.6, -0.35);
  barkShape.quadraticCurveTo(2.75, -0.35, 2.75, 0.85); barkShape.lineTo(2.75, 3.3); barkShape.lineTo(2.31, 3.3); barkShape.lineTo(2.31, 0.06); barkShape.lineTo(-2.31, 0.06); barkShape.lineTo(-2.31, 3.3); barkShape.closePath();
  const barkGeo = new THREE.ExtrudeGeometry(barkShape, { depth: L - 0.03, bevelEnabled: false, curveSegments: 14 });
  barkGeo.translate(0, 0.35, -L + 0.0);
  const bt = barkTex(6, [1, 1]);
  bt.repeat.set(0.9, 0.9);
  const bark = M(barkGeo, mapped(bt, 1), { cast: false });
  bark.position.set(0, -0.35, 0.012);
  model.add(bark);
  const hay = M(rbox(4.62, 0.36, L - 0.03, 0.05), mapped(hayTex(3, [2, 1]), 1), { cast: false });
  model.add(hay);
  const BARK0 = W.around, BARK1 = W.dried, HAY0 = W.tanneries - 0.2, HAY1 = W.tanneries + 0.35;
  timed.push((t) => {
    const k = ease((t - BARK0) / (BARK1 - BARK0));
    bark.visible = k > 0.005;
    bark.scale.y = Math.max(0.005, k);
    const h = ease((t - HAY0) / (HAY1 - HAY0));
    hay.visible = h > 0;
    hay.position.set(0, 3.2 + 2.2 * (1 - h) + 0.06 * Math.sin(Math.PI * Math.min(1, (t - HAY1) / 0.25)) * (t > HAY1 ? 1 : 0), -L / 2 + 0.012);
    film.scale.set(1, 1, 0.3 + 0.7 * ease((t - MELT0) / (MELT1 - MELT0)));
    film.visible = t > MELT0;
  });

  // ---- the heat: two brass heat lamps throw glowing motes at the hull; in the bark they slow down and die ----
  const lamp = (s) => {
    const l = new THREE.Group();
    l.add(M(cyl(0.06, 3.4, 10), iron(), { at: [0, 1.7, 0] }), M(cyl(0.45, 0.08, 20), iron(), { at: [0, 0.04, 0] }));
    const head = G(M(lathe([[0.2, -0.3], [0.75, 0.25], [0.8, 0.3], [0.2, 0.3]], 32), brass(0.2), { rot: [0, 0, -Math.PI / 2] }), M(new THREE.CircleGeometry(0.72, 32), glow('#ff8a3a', 2.4), { at: [0.27, 0, 0], rot: [0, Math.PI / 2, 0], cast: false }));
    head.position.y = 2.6;
    l.add(head);
    l.scale.x = s;
    return at(l, s * -6.2, 0.3, -0.6);
  };
  g.add(lamp(-1), lamp(1));
  const N = 110;
  const motes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), glow('#ff7a34', 3.2), N);
  motes.castShadow = false;
  g.add(motes);
  const H0 = W.padding - 0.5;
  const PER = 2.8;
  // distance travelled in from the lamp face (x = 5.6) after tau seconds: fast in air, slower in the hull, crawling in bark
  const DIST = (tau) => {
    const air = 2.6, hull = 0.25, a = 2.4, h = 0.6, b = 0.16;
    if (tau < air / a) return a * tau;
    if (tau < air / a + hull / h) return air + h * (tau - air / a);
    return air + hull + b * (tau - air / a - hull / h);
  };
  timed.push((t) => {
    for (let i = 0; i < N; i++) {
      const side = i % 2 ? 1 : -1, lucky = i % 9 === 0;
      const start = H0 + hash(i * 3.1) * PER, born = t >= start;
      const tau = born ? ((t - start) % PER) : 0;
      const d = DIST(tau), x = side * (5.6 - d), y = model.position.y + 0.2 + hash(i * 5.7) * 3.6, z = 0.08 + hash(i * 9.3) * 0.25;
      let s = 0.07 + 0.03 * hash(i * 1.3);
      const inBark = d - 2.85;
      if (inBark > 0) s *= lucky ? 0.8 : Math.max(0, 1 - inBark / (0.18 + 0.2 * hash(i * 2.2)));
      if (d > 3.3) s = 0; // nothing gets past the bark wall except a lucky few, which fade at the ice
      if (!born) s = 0;
      dm.position.set(x, y, z); dm.rotation.set(0, 0, 0); dm.scale.setScalar(Math.max(1e-4, s)); dm.updateMatrix();
      motes.setMatrixAt(i, dm.matrix);
    }
    motes.instanceMatrix.needsUpdate = true;
  });

  const shots = [
    // ONE flight: front and high on the model, in as the blocks pack, round to the left wall for the bark and the heat,
    // across the face for the melt, and back out to the right
    { name: 'reveal: packed tight, bark and hay, the heat slowed', from: CUT.s9, to: CUT.s10, in: 'flash', mood: STAGE, shadow: 14, hazeD: 0.01,
      T: [CUT.s9, W.packed, W.bark, W.slowed + 0.3, W.melted, W.solid, CUT.s10],
      pos: [[-4.2, 5.2, 13.0], [-3.0, 4.5, 10.6], [-6.2, 3.6, 7.4], [-6.0, 3.0, 5.8], [1.2, 4.6, 9.8], [4.2, 5.0, 11.8], [4.5, 5.1, 12.2]],
      look: [[0, 2.8, -0.8], [0, 2.7, -0.6], [-2.6, 2.6, -0.4], [-3.4, 2.5, -0.2], [0.4, 2.8, -0.5], [0, 2.9, -0.8], [0, 2.9, -0.8]],
      fov: [46, 42, 40, 38, 42, 46, 46], focus: [13.7, 11.0, 8.4, 6.2, 10.4, 12.6, 13.0], K: 60, band: 0.06 },
  ];
  const labels = [
    ['PACKED TIGHT', { at: [0, 5.55, 0.2], from: W.packed, to: W.around - 0.05, size: 0.05 }],
    ["DRIED TANNER'S BARK", { at: [-2.5, 5.2, 0.2], from: W.bark, to: W.slowed - 0.15, size: 0.045 }],
    ['HEAT SLOWED', { at: [-4.4, 4.6, 0.3], from: W.slowed, to: W.some - 0.1, size: 0.05, icon: 'tri', rim: '#ff9a5a' }],
    ['SOME MELTED', { at: [1.6, 5.4, 0.2], from: W.melted, to: CUT.s10 - 0.04, size: 0.045, icon: 'dot', rim: '#ff9a5a' }],
    ['STILL SOLID', { at: [0, 0.6, 0.9], from: W.still - 0.1, to: CUT.s10 - 0.04, size: 0.055, icon: 'tick', rim: '#6be08f' }],
  ];
  return {
    g, shots, labels,
    update(t) { for (const f of timed) f(t); },
  };
}
function copperish() { return new THREE.MeshPhysicalMaterial({ color: '#c0703c', roughness: 0.3, metalness: 0.6, clearcoat: 0.6 }); }
