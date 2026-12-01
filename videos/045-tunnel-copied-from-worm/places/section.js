// 045 place: the SECTION. The Thames cut open like a cake, in the world: the river in a glass-faced channel between
// its two banks, a brig moored on it, and under the riverbed layers of gravel, soft wet sand and clay. 1807: a miner
// digs a heading (the driftway) out from a shaft on the left bank; the soft roof gives way and muddy river water bursts
// in, twice ("flooded twice"); the heading fills and they run, leaving it. Then the camera rises through the soft ground
// to the whole river on top. ONE flight (CUT.s2).
// Space: the cut face is the plane z = 0, facing +z (the camera side). River surface y = 7, riverbed y = 0.5.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, glow, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pebbles, tufts, forestHill, grassTex, plankTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { waterJet } from '@kit/toy/jet.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { MINERS, earthTex, brig, warehouse, lantern } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 24, 30);
const SURF = 7, BED = 0.5, BANK = 8, RW = 16; // river surface, riverbed, bank top, river half-width
const HX0 = -37.5, HX1 = -3, HY0 = -6.6, HY1 = -3.8, HD = 3; // the heading: x range, floor, roof, depth into the face
const FALL = W.flooded - 0.15, FALL2 = W.twice - 0.05; // the two floods

// a flat face of the cut, from a polygon [[x, y], ...] in the z = 0 plane, with its own soil texture
function face(pts, tex, rough = 0.9) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const geo = new THREE.ShapeGeometry(s);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 6, uv.getY(i) / 6);
  return M(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: rough }), { cast: false });
}
// a block of a layer going back from the face (so its top and end show when the camera rises)
const slab = (x0, x1, y0, y1, mat, z0 = -0.02, d = 60) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, d), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, z0 - d / 2], cast: false });

export function buildSection() {
  const g = new THREE.Group(), timed = [];
  const tex = {
    top: earthTex('#8a6a46', 3, { grit: '#5a4630' }),
    gravel: earthTex('#8a8c94', 4, { grit: '#5a5c66', n: 900 }),
    sand: earthTex('#c9a066', 5, { grit: '#9a7040', n: 600 }),
    clay: earthTex('#6f7f94', 6, { grit: '#4a5a6e', n: 300 }),
    dark: earthTex('#8a6a40', 7, { grit: '#5a4428' }),
  };
  for (const t of Object.values(tex)) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  // ---- the layers on the cut face ----
  g.add(face([[-70, -14], [70, -14], [70, -7], [-70, -7]], tex.clay));
  g.add(face([[-70, -7], [70, -7], [70, -1.5], [HX0 + 4.5, -1.5], [HX0 + 4.5, HY1], [HX1, HY1], [HX1, HY0], [HX0, HY0], [HX0, -1.5], [-70, -1.5]], tex.sand));
  g.add(face([[-70, -1.5], [HX0, -1.5], [HX0, BED], [-70, BED]], tex.gravel), face([[HX0 + 4.5, -1.5], [70, -1.5], [70, BED], [HX0 + 4.5, BED]], tex.gravel));
  g.add(face([[-70, BED], [HX0, BED], [HX0, BANK], [-70, BANK]], tex.top), face([[HX0 + 4.5, BED], [-RW, BED], [-RW - 1.5, BANK], [HX0 + 4.5, BANK]], tex.top), face([[RW, BED], [70, BED], [70, BANK], [RW + 1.5, BANK]], tex.top));
  // the same layers as blocks behind the face, with grassy bank tops
  const mats = Object.fromEntries(Object.entries(tex).map(([k, t]) => [k, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })]));
  // (the sand, gravel and left bank start behind the heading's back wall, so the holes in the face show the heading)
  const BEHIND = -HD - 0.05;
  g.add(slab(-70, 70, -14, -7, mats.clay), slab(-70, 70, -7, -1.5, mats.sand, BEHIND), slab(-70, 70, -1.5, BED, mats.gravel, BEHIND));
  g.add(slab(-70, -RW, BED, BANK, mats.top, BEHIND), slab(RW, 70, BED, BANK, mats.top));
  g.add(M(new THREE.PlaneGeometry(RW * 2 + 3, 60), mats.gravel, { rot: [-Math.PI / 2, 0, 0], at: [0, BED + 0.01, -30], cast: false }));
  // the solid between the face and the heading's back wall, beside the holes
  g.add(slab(-70, HX0, -7, BANK, mats.sand, -0.02, HD), slab(HX1, 70, -7, -1.5, mats.sand, -0.02, HD), slab(HX0 + 4.5, HX1, -7, HY0, mats.sand, -0.02, HD), slab(HX0 + 4.5, HX1, HY1, -1.5, mats.sand, -0.02, HD), slab(HX0 + 4.5, 70, -1.5, BED, mats.gravel, -0.02, HD), slab(HX0 + 4.5, -RW, BED, BANK, mats.top, -0.02, HD));
  // the soft layer and gravel are hollowed where the heading and the shaft go back: cover those with dark soil walls
  const inner = new THREE.MeshStandardMaterial({ map: tex.dark, roughness: 0.95, side: THREE.DoubleSide });
  g.add(M(new THREE.PlaneGeometry(HX1 - HX0, HY1 - HY0), inner, { at: [(HX0 + HX1) / 2, (HY0 + HY1) / 2, -HD], cast: false }));
  g.add(M(new THREE.PlaneGeometry(HX1 - HX0, HD), inner, { at: [(HX0 + HX1) / 2, HY1, -HD / 2], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(HD, HY1 - HY0), inner, { at: [HX1, (HY0 + HY1) / 2, -HD / 2], rot: [0, -Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(4.5, BANK - HY0), inner, { at: [HX0 + 2.25, (BANK + HY0) / 2, -HD], cast: false }));
  for (const x of [HX0, HX0 + 4.5]) g.add(M(new THREE.PlaneGeometry(HD, BANK - (x === HX0 ? HY0 : HY1)), inner, { at: [x, (BANK + (x === HX0 ? HY0 : HY1)) / 2, -HD / 2], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(HX1 - HX0, HD), mapped(plankTex('#8a6a44', 12, 10, [8, 1]), 0.8), { at: [(HX0 + HX1) / 2, HY0 + 0.01, -HD / 2], rot: [-Math.PI / 2, 0, 0], cast: false }));
  // the shaft's timber lining, a ladder, and props and caps along the heading
  const timber = mapped(plankTex('#9a7048', 13, 2), 0.7);
  for (let x = HX0 + 6; x < HX1 - 0.8; x += 2.6) {
    for (const z of [-0.3, -HD + 0.3]) g.add(M(rbox(0.22, HY1 - HY0, 0.22, 0.03), timber, { at: [x, (HY0 + HY1) / 2, z] }));
    g.add(M(rbox(0.26, 0.24, HD, 0.03), timber, { at: [x, HY1 - 0.12, -HD / 2] }));
  }
  for (let y = HY0; y < BANK; y += 1.6) g.add(M(rbox(4.5, 0.2, 0.2, 0.03), timber, { at: [HX0 + 2.25, y + 0.3, -HD + 0.1] }));
  for (let y = HY0 + 0.3; y < BANK + 1; y += 0.35) g.add(M(rbox(0.7, 0.05, 0.06, 0.01), timber, { at: [HX0 + 0.9, y, -HD + 0.35] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.07, BANK - HY0 + 1, 0.07, 0.01), timber, { at: [HX0 + 0.9 + s * 0.33, (BANK + HY0 + 1) / 2, -HD + 0.35] }));
  // a windlass over the shaft on the bank, a bucket, a barrow and spoil in the heading, lanterns on the props
  g.add(M(rbox(0.2, 1.4, 0.2, 0.03), timber, { at: [HX0 + 0.5, BANK + 0.7, -1.5] }), M(rbox(0.2, 1.4, 0.2, 0.03), timber, { at: [HX0 + 4.0, BANK + 0.7, -1.5] }), M(cyl(0.25, 3.6, 14).rotateZ(Math.PI / 2), paint('#c44140'), { at: [HX0 + 2.25, BANK + 1.3, -1.5] }));
  g.add(M(cyl(0.015, BANK - HY0 - 1, 4), matte('#2a2228'), { at: [HX0 + 2.25, (BANK + HY0 + 2.3) / 2, -1.5], cast: false }), M(cyl(0.3, 0.45, 12, 0.24), steel(0.4), { at: [HX0 + 2.25, HY0 + 1.2, -1.5] }));
  const barrow = G(M(rbox(0.9, 0.35, 0.6, 0.05), paint('#3f6f8a'), { at: [0, 0.45, 0] }), M(new THREE.TorusGeometry(0.18, 0.05, 6, 12), matte('#2a2228'), { at: [0.55, 0.2, 0], rot: [0, 0, 0] }), M(rbox(0.9, 0.04, 0.04, 0.01), paint('#8a6a44'), { at: [-0.6, 0.5, 0.22] }), M(rbox(0.9, 0.04, 0.04, 0.01), paint('#8a6a44'), { at: [-0.6, 0.5, -0.22] }), M(new THREE.SphereGeometry(0.32, 10, 6), mats.sand, { at: [0, 0.62, 0], scale: [1.2, 0.4, 0.8] }));
  g.add(at(barrow, HX0 + 9, HY0, -1.6, 0.2));
  const spoil = M(new THREE.SphereGeometry(0.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.sand, { at: [HX0 + 13, HY0, -2.2], scale: [1.4, 0.6, 0.8] });
  g.add(spoil);
  const lamps = [];
  for (const x of [HX0 + 6, HX0 + 16.4, HX1 - 3.5]) {
    const l = lantern();
    at(l, x + 0.25, HY1 - 0.55, -0.6);
    g.add(l);
    const pl = new THREE.PointLight('#ffc070', 4, 7, 2);
    pl.position.set(x + 0.3, HY1 - 0.7, -0.3);
    g.add(pl);
    lamps.push(pl);
  }

  // ---- the river: a glass-faced channel of water, the bed's pebbles under it, a brig on top ----
  g.add(M(new THREE.PlaneGeometry(RW * 2 + 1, SURF - BED), new THREE.MeshPhysicalMaterial({ color: '#3a8fa8', roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.6, envMapIntensity: 1.6 }), { at: [0, (SURF + BED) / 2, 0.01], cast: false }));
  g.add(M(new THREE.BoxGeometry(RW * 2, SURF - BED, 58), new THREE.MeshStandardMaterial({ color: '#2a6a7a', transparent: true, opacity: 0.35, side: THREE.BackSide, depthWrite: false }), { at: [0, (SURF + BED) / 2, -29.1], cast: false }));
  g.add(pebbles([-RW, -40, RW, -0.3], 2600, 5, ['#7d7884', '#6b6672', '#8a8590', '#5f6a6a']).translateY(BED));
  for (let i = 0; i < 10; i++) { const r = rng(40 + i); g.add(M(new THREE.ConeGeometry(0.15, 1.4 + r() * 1.6, 5), matte('#3f6a3a', 0.8), { at: [-RW + 2 + r() * (RW * 2 - 4), BED + 0.7, -0.6 - r() * 2], rot: [0, 0, (r() - 0.5) * 0.3] })); }
  const sea = makeSea({ size: 60, color: '#2f6f80', swell: 14, ripple: 4, chop: 0.7 });
  sea.mesh.position.set(0, SURF, -29);
  g.add(sea.mesh);
  const ship = brig({ L: 13, B: 3.8, name: 'ROSE', hull: '#2f3a5a', stripe: '#f0b83a', mast: 10, seed: 6 });
  g.add(ship);
  // banks: grass, small houses and warehouses, trees, a far wooded rise
  for (const s of [-1, 1]) {
    const gr = grassTex(3 + s, '#73894c', [20, 20]);
    g.add(M(new THREE.PlaneGeometry(54, 60), mapped(gr, 1), { rot: [-Math.PI / 2, 0, 0], at: [s * (RW + 27.5), BANK + 0.01, -30], cast: false }));
    g.add(tufts([s > 0 ? RW + 2 : -68, -40, s > 0 ? 68 : -RW - 2, -0.4], 1400, 8 + s).translateY(BANK));
  }
  const r = rng(77);
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1, x = s * (RW + 5 + r() * 20), wh = warehouse({ w: 6 + r() * 4, h: 5 + r() * 5, d: 6, brick: ['#a35a3c', '#b8704a', '#9a5a4a'][i % 3], seed: 90 + i, floors: 2 });
    at(wh, x, BANK, -10 - r() * 26, s > 0 ? -Math.PI / 2 : Math.PI / 2);
    g.add(wh);
  }
  g.add(at(forestHill({ w: 200, h: 40, d: 60, trees: 9000, seed: 12, size: 0.5 }), 0, BANK - 3, -110));

  // ---- the miner and his mate ----
  const cast = makeCast(g);
  const miner = cast.add('miner', makeStickman(MINERS[0]), { at: [HX1 - 0.5, HY0, -1.3], yaw: 0.67, face: 'stern' });
  const mate = cast.add('mate', makeStickman(MINERS[1]), { at: [HX0 + 8.2, HY0, -1.2], yaw: 1.3, face: 'calm' });
  const pick = G(ink(M(cyl(0.016, 0.62, 8), paint('#a8794a', { roughness: 0.5 }), { at: [0, 0.2, 0] }), 0.01), ink(M(new THREE.TorusGeometry(0.2, 0.025, 6, 14, Math.PI * 0.8), steel(0.3), { at: [0, 0.5, 0], rot: [0, Math.PI / 2, -Math.PI * 0.4 + Math.PI / 2] }), 0.01));
  g.add(pick);
  cast.attach(pick, -10, miner.actor.sockets.handR, { pos: [0, 0, 0.02], rot: [1.3, 0, 0] });
  const FACE = [HX1 - 0.12, HY0 + 1.4, -0.95]; // (QA r1-2: he faces the wall and the camera, three-quarter)
  miner.at(CUT.s2 - 0.6).hammer(FACE, { times: [7.05, 7.45, 7.85, 8.25, 8.65], hand: 'R', lift: 0.6 }).lookAt(FACE, { dur: 2.2 });
  miner.at(FALL - 0.05).flinch(0.6).lookAt([HX1 - 1.2, HY1, -1.2], { dur: 0.4 }).face('shock');
  miner.at(FALL + 0.45).runTo([HX0 + 14, HY0, -0.9], { speed: 4.2 });
  mate.at(CUT.s2 - 1).lookAt(miner, { dur: 6 });
  mate.at(FALL + 0.1).gasp(1.0);
  mate.at(FALL2 + 0.2).wave({ hand: 'R', dur: 0.8, high: 0.9 });
  mate.at(W.gave - 0.1).runTo([HX0 + 2.6, HY0, -1.3], { speed: 3.6 });

  // ---- the roof comes down: lumps fall from the soft roof at the face, a heap grows, dust rolls out ----
  const lumps = [], lr = rng(9);
  for (let i = 0; i < 14; i++) {
    const s = 0.18 + lr() * 0.22, m = M(new THREE.DodecahedronGeometry(s, 0), mats.sand);
    const x = HX1 - 0.4 - lr() * 3.2, z = -0.5 - lr() * 2.2;
    lumps.push({ m, x, z, s, t0: FALL + lr() * 0.5, y1: HY0 + s * 0.6, spin: lr() * 4 });
    g.add(m);
  }
  const heap = M(new THREE.SphereGeometry(1.4, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mats.sand, { at: [HX1 - 1.4, HY0, -1.5], scale: [1.3, 0.01, 1] });
  g.add(heap);
  const sag = M(new THREE.SphereGeometry(1.6, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mats.sand, { at: [HX1 - 1.6, HY1 + 0.02, -1.5], scale: [1.2, 0.01, 0.9], cast: false });
  g.add(sag);
  // the water: a jet of muddy river through the fallen roof, then a second one further back; the heading fills
  const JET0 = [FALL + 0.15, FALL2];
  const jets = [[HX1 - 1.6, JET0[0], -1.6], [HX1 - 6.4, JET0[1], -1.2]].map(([x, t0, z], i) => {
    const j = waterJet({ from: [x, HY1 - 0.05, z], to: [x - 1.4 - i * 0.6, HY0 + 0.1, z + 0.5], arc: 0.25, r: [0.16, 0.34], on: [t0, Infinity], speed: 7, color: '#6e5c36', mist: 0.8, drops: 1.2, seed: 21 + i });
    j.g.userData.floats = true; // a jet of water (an effect)
    g.add(j.g);
    return j;
  });
  const lump2 = M(new THREE.SphereGeometry(0.9, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mats.sand, { at: [HX1 - 6.4, HY1 + 0.02, -1.3], scale: [1.1, 0.01, 0.8], cast: false });
  g.add(lump2);
  const pool = M(new THREE.PlaneGeometry(HX1 - HX0 - 4.6, HD - 0.1), new THREE.MeshPhysicalMaterial({ color: '#7f6f4a', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: 0.9 }), { rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(pool);
  const level = (t) => HY0 + 0.03 + 0.55 * ease((t - FALL - 0.3) / 1.4) + 0.75 * ease((t - FALL2 - 0.2) / 2.2);
  const dust = puffs();
  g.add(dust.g);
  for (let k = 0; k < 6; k++) dust.burst(FALL + 0.1 + k * 0.12, [HX1 - 1.0 - k * 0.45, HY0 + 0.3, -1.4], { count: 6, size: 0.9, color: '#c9a46a', life: 1.6, spread: 1.1, rise: 0.3, opacity: 0.55, seed: 30 + k });
  for (const e of cast.events()) if (e.kind === 'step' || e.kind === 'run') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#c9a46a', life: 0.5, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  timed.push((t) => {
    for (const o of lumps) {
      const s = t - o.t0;
      let y = HY1 - o.s * 0.3, rot = 0;
      if (s > 0) { const fall = HY1 - 4.9 * s * s; y = Math.max(o.y1, fall); rot = s * o.spin; }
      o.m.position.set(o.x, y, o.z);
      o.m.rotation.set(rot, rot * 0.7, 0);
      o.m.visible = false; // (the loop rewrite tells the flood with water; the sand lumps are not shown)
    }
    const k = Math.min(1, Math.max(0, (t - FALL) / 0.9));
    heap.scale.y = 0.01 + 0.55 * k;
    heap.visible = false;
    sag.scale.y = 0.01 + 0.4 * k; // the roof bellies down where the lumps came from
    lump2.scale.y = 0.01 + 0.35 * Math.min(1, Math.max(0, (t - FALL2 + 0.1) / 0.4));
    jets.forEach((j, i) => { j.g.visible = t > JET0[i] - 0.05; j.update(t); });
    pool.visible = t > FALL + 0.35;
    pool.position.set((HX0 + 4.5 + HX1) / 2, level(t), -HD / 2);
    dust.update(t);
    sea.update(t);
    const b = bob(t, 6, 0.6);
    ship.position.set(5, SURF + b.y, -14);
    ship.rotation.set(b.roll, Math.PI / 2 + 0.55, b.pitch);
    lamps.forEach((l, i) => { l.intensity = 4 * (0.92 + 0.08 * Math.sin(t * 9 + i * 2.1)); });
  });

  const shots = [
    { name: 'section: 1807, the driftway floods twice; soft ground, the river on top', from: CUT.s2, to: CUT.s3, in: 'cut', mood: SUN, shadow: 40,
      T: [CUT.s2, W.y1807, W.flooded, W.gave, W.whole, CUT.s3],
      pos: [[-5.4, -4.2, 6.6], [-5.6, -4.5, 6.2], [-6.0, -4.6, 6.0], [-3.0, -3.2, 10.5], [-0.8, 2.2, 22], [-0.2, 3.0, 24.5]],
      look: [[-3.5, -5.4, -1.4], [-3.5, -5.4, -1.4], [-3.9, -5.3, -1.4], [-4.0, -3.6, -2], [-0.8, 2.4, -4], [-0.2, 3.2, -5]],
      fov: [30, 30, 32, 36, 38, 38], focus: [8.2, 7.8, 7.6, 13, 21, 23], K: [70, 70, 70, 90, 110, 110], band: 0.04 },
  ];
  const labels = [
    ['1807', { at: [-5.4, -2.6, 0.4], from: W.y1807 - 0.05, to: W.flooded - 0.1, size: 0.06 }],
    ['FLOODED TWICE', { at: [-5.4, -2.6, 0.4], from: W.flooded - 0.05, to: W.gave - 0.1, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['ABANDONED', { at: [-5.4, -2.6, 0.4], from: W.gave - 0.05, to: W.soft - 0.1, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['SOFT GROUND', { at: [-4.5, -0.9, 0.4], from: W.soft, to: W.whole - 0.1, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['THE RIVER ABOVE', { at: [0, 8.6, 0], from: W.whole - 0.05, to: CUT.s3 - 0.05, size: 0.05 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
