// 008, the city limit and the rat farm (x = 300), shot 9.
import * as THREE from 'three';
import {
  INK, toon, toonMap, flat, woodTex, plasterTex, mudTex, Batch, crate, barrel, canopyTree, foregroundCanopy,
  meadowTex,
} from '@kit/kit.js';
import { makeCharacter, walkPose } from '@kit/char.js';
import { HANOI, clamp01, label, lerp, makeRat, people, scurry, smooth, placeKit } from './common.js';
import timing from '../timing.json';

const { W } = timing;

export function buildFarm() {
  const { g: FM, regChar, anims, update } = placeKit('farm');
  const { inspectorSet, townA, townB } = people();
  function cageInto(B, x, y, z, s = 1) {
    const iron = '#55606a';
    B.box(toonMap(woodTex('#8a6440', 6, 1)), 0.62 * s, 0.05 * s, 0.46 * s, x, y + 0.025 * s, z, { hull: 0.01 });
    B.box(toonMap(woodTex('#8a6440', 6, 1)), 0.62 * s, 0.05 * s, 0.46 * s, x, y + 0.42 * s, z, { hull: 0.01 });
    for (let i = 0; i < 7; i++) for (const dz of [-0.21, 0.21]) B.box(iron, 0.02 * s, 0.38 * s, 0.02 * s, x + (-0.28 + i * 0.093) * s, y + 0.22 * s, z + dz * s, { noEdge: true });
    for (const dx of [-0.29, 0.29]) for (let i = 0; i < 4; i++) B.box(iron, 0.02 * s, 0.38 * s, 0.02 * s, x + dx * s, y + 0.22 * s, z + (-0.14 + i * 0.093) * s, { noEdge: true });
  }
  const cart = new THREE.Group();
  const cartRats = [];
  {
    const B = new Batch();
    B.box(toonMap(meadowTex('#7fb04c', 7, [14, 9])), 60, 0.2, 40, 303, -0.1, -4, { noEdge: true });
    B.box(toonMap(mudTex('#c9aa7a', 5, [10, 2])), 60, 0.04, 4.2, 303, 0.02, 0.6, { noEdge: true }); // dirt road
    for (const [dx, r] of [[-24, 36], [6, 44], [34, 38]]) B.sph('#a9c79a', r, 303 + dx, -r * 0.8, -60, { ws: 16, hs: 9 });
    // city-limit post, a low wall, a striped barrier raised
    const wood = toonMap(woodTex('#7a5234', 4, 1));
    B.box(wood, 0.14, 2.7, 0.14, 297.0, 1.35, -1.0, { hull: 0.02 });
    B.box(flat(INK), 1.9, 0.9, 0.06, 297.0, 2.3, -0.92, { noEdge: true });
    B.plane(label(['HANOI', 'CITY LIMIT'], { w: 900, h: 420, bg: '#efe2c0' }), 1.8, 0.8, 297.0, 2.3, -0.88);
    B.box(toonMap(plasterTex('#e2c27c', 6)), 6.5, 1.3, 0.5, 293.6, 0.65, -1.7, { hull: 0.02 });
    B.box(toonMap(plasterTex('#e2c27c', 6)), 0.8, 2.6, 0.8, 296.4, 1.3, -1.9, { hull: 0.02 });
    B.box('#b5452f', 1.0, 0.16, 1.0, 296.4, 2.68, -1.9, { hull: 0.02 });
    // the shed: posts, slanted thatch roof, bamboo back wall, pens
    const SX = 306.2;
    for (const dx of [-2.3, 2.3]) for (const dz of [-1.6, 1.0]) B.box(wood, 0.16, dz < 0 ? 2.5 : 3.0, 0.16, SX + dx, (dz < 0 ? 2.5 : 3.0) / 2, dz, { hull: 0.02 });
    B.box(toonMap(woodTex('#c9a85a', 9, 8)), 5.4, 0.16, 3.4, SX, 2.95, -0.3, { rx: 0.19, hull: 0.03 });
    B.box(toonMap(woodTex('#b9a06a', 11, 10)), 4.7, 2.3, 0.08, SX, 1.15, -1.62, { noEdge: true });
    for (let row = 0; row < 2; row++) for (let i = 0; i < 3; i++) {
      const px = SX - 1.5 + i * 1.5, pz = -0.9 + row * 1.1, pw = toonMap(woodTex('#a9794d', 6 + i, 2));
      B.box(pw, 1.3, 0.34, 0.06, px, 0.17, pz + 0.42, { hull: 0.012 });
      B.box(pw, 1.3, 0.34, 0.06, px, 0.17, pz - 0.42, { noEdge: true });
      B.box(pw, 0.06, 0.34, 0.84, px - 0.65, 0.17, pz, { hull: 0.012 });
      B.box(pw, 0.06, 0.34, 0.84, px + 0.65, 0.17, pz, { hull: 0.012 });
      B.box(toon('#d9b86a'), 1.22, 0.03, 0.78, px, 0.03, pz, { noEdge: true });
    }
    for (const dx of [-1.9, 1.9]) B.box(wood, 0.08, 1.0, 0.08, SX + dx, 3.55, 1.0, { noEdge: true });
    B.box(flat(INK), 2.5, 0.72, 0.06, SX, 3.75, 1.04, { noEdge: true });
    B.plane(label(['RAT FARM'], { w: 900, h: 250, bg: '#f5be32' }), 2.4, 0.62, SX, 3.75, 1.08);
    barrel(B, 309.3, 0, 0.4, 1.1);
    crate(B, 309.6, 0, -0.8, 0.8, 0.3);
    FM.add(B.build());
    const T = new Batch();
    for (const [x, z, s] of [[294, -6, 41], [301.5, -7, 42], [311, -5, 43], [316, -8, 44]]) canopyTree(FM, T, x, 0, z, { h: 4.8, seed: s, leanX: ((s % 3) - 1) * 0.5, canopyScale: 3.4 });
    FM.add(T.build());
    foregroundCanopy(FM, 296.6, 4.4, 4.2, { scale: 2.8, seed: 37 });
    // cart of cages
    const C = new Batch();
    C.box(wood, 2.2, 0.1, 1.2, 0, 0.62, 0, { hull: 0.02 });
    for (const dz of [-0.66, 0.66]) { C.cyl(toonMap(woodTex('#6a4a34', 5, 1)), 0.5, 0.5, 0.08, 0.2, 0.5, dz, { rx: Math.PI / 2, seg: 16, hull: 0.02 }); C.cyl('#3a3540', 0.1, 0.1, 0.1, 0.2, 0.5, dz, { rx: Math.PI / 2, seg: 8, noEdge: true }); }
    for (const dz of [-0.5, 0.5]) C.box(wood, 1.4, 0.06, 0.06, -1.7, 0.72, dz, { rz: -0.12, hull: 0.012 });
    [[-0.6, 0.67, -0.25], [0.15, 0.67, -0.25], [0.85, 0.67, -0.2], [-0.25, 0.67, 0.3], [0.5, 0.67, 0.3], [0.1, 1.14, 0.0]].forEach(([x, y, z]) => cageInto(C, x, y, z, 1));
    cart.add(C.build());
    [[-0.6, 0.72, -0.25], [0.15, 0.72, -0.25], [0.85, 0.72, -0.2], [-0.25, 0.72, 0.3], [0.5, 0.72, 0.3], [0.1, 1.19, 0.0]].forEach(([x, y, z], i) => {
      const r = makeRat(cart, { col: i, s: 0.9 });
      r.g.position.set(x, y, z);
      cartRats.push(r);
    });
    FM.add(cart);
  }
  const penRats = Array.from({ length: 18 }, (_, i) => makeRat(FM, { col: i, s: 0.8 + (i % 3) * 0.12 }));
  const puller = regChar(FM, makeCharacter(townB), 299, 0.04, 0.6, 0.3, (t) => { puller.pose({ ...walkPose(t * 2.2), armR: { x: 0.45, y: 0.8, bend: 1 }, armL: { x: 0.35, y: 0.78, bend: 1 }, mouth: 'smile', blink: false }); });
  const inspector = regChar(FM, makeCharacter(inspectorSet), 303.4, 0.04, 1.5, 0.3, (t) => {
    const shock = smooth((t - W.farms + 0.3) / 0.3);
    inspector.pose({ hip: 0.008 * Math.sin(t * 2.3), lean: -0.06 * shock, head: 0.08, armR: { x: 0.45, y: lerp(0.8, 1.45, shock), bend: 1 }, armL: { x: -0.4, y: lerp(0.8, 1.25, shock), bend: -1 }, mouth: shock > 0.5 ? 'open' : 'smile', blink: false });
  });
  const farmer = regChar(FM, makeCharacter(townA), 309.0, 0.04, 1.3, -0.3, (t) => {
    farmer.pose({ hip: 0.008 * Math.sin(t * 2.1), head: 0.06, armR: { x: 0.5, y: 1.05 + 0.04 * Math.sin(t * 3), bend: -1 }, armL: { x: -0.5, y: 1.05 + 0.04 * Math.sin(t * 3 + 1), bend: 1 }, mouth: 'grin', blink: Math.abs((t % 2.6) - 1.2) < 0.07 });
  });
  anims.push((t) => {
    const cx = lerp(300.6, 297.9, clamp01((t - 53.6) / 3.2));
    cart.position.set(cx, 0.04, 0.6);
    cart.rotation.z = 0.012 * Math.sin(t * 14);
    puller.g.position.x = cx - 2.35;
    cartRats.forEach((r, i) => { r.g.rotation.y = Math.sin(t * 2.5 + i * 1.7) * 1.2 + i; r.inner.rotation.z = 0.06 * Math.sin(t * 15 + i); });
    penRats.forEach((r, i) => {
      const px = 306.2 - 1.5 + (i % 3) * 1.5, pz = -0.9 + (Math.floor(i / 3) % 2) * 1.1, a = t * (1.6 + (i % 4) * 0.4) * (i % 2 ? 1 : -1) + i * 1.9;
      scurry(r, t, px + 0.36 * Math.cos(a), 0.05, pz + 0.2 * Math.sin(a), 1, i);
      r.g.rotation.y = -a - (i % 2 ? Math.PI / 2 : -Math.PI / 2);
    });
  });

  const shots = [
    {
      name: 'place 6 (shot 9): the cart of cages at the city limit, then fly out to the rat farm and the inspector',
      from: 53.90, to: 60.00,
      T: [53.90, 55.20, 56.40, 57.80, 60.00],
      pos: [[299.4, 1.5, 4.4], [298.6, 1.45, 4.2], [301.5, 2.0, 5.6], [305.2, 1.8, 5.2], [305.8, 1.65, 4.6]],
      look: [[299.0, 1.0, 0.5], [298.2, 1.0, 0.4], [302.5, 1.3, 0.0], [305.8, 1.3, 0.0], [306.0, 1.3, -0.2]],
      focus: [4.0, 3.9, 5.6, 5.2, 4.8], K: [7, 7, 7, 7, 7], light: HANOI, shadow: 22, fogD: [30, 150],
    },
  ];
  return { g: FM, update, shots };
}
