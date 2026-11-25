// 011, the finished ice house at golden hour (x = 600) and the fridge in the sand (x = 640).
import * as THREE from 'three';
import { rng, toonMap, flat, woodTex, Batch, boxMesh } from '@kit/kit.js';
import {
  FX, GOLD, IX, PZ, T12B, addDome, addPorch, at, blinkAt, clamp01, horizon, makePuffs, palm, people, plaque,
  sandGround, show, smooth, turban, wallCourses, placeKit,
} from './common.js';
import timing from '../timing.json';

const { W } = timing;

export function buildIceHouse() {
  const { g: IH, actor, anims, late, update } = placeKit('icehouse');
  const { bldSmug } = people();
  const fridgeDoor = new THREE.Group();
  {
    sandGround(IH, IX + 20, 0, '#e8c88c', 5);
    const B = new Batch();
    horizon(B, IX + 20, 0, 13, ['#d8a884', '#c79a9a', '#e0b488']);
    addDome(B, IX, PZ); addPorch(B, IX, PZ + 5.5);
    addDome(B, FX - 7.5, -22); addPorch(B, FX - 7.5, -16.5);
    for (const px of [-0.5, 0.5]) B.box(toonMap(woodTex('#7a5636', 6, 1)), 0.08, 0.5, 0.08, IX + px, 2.85, PZ + 5.3, { noEdge: true });
    const r = rng(6);
    for (let i = 0; i < 24; i++) B.sph(i % 2 ? '#c9b08a' : '#b89c78', 0.08 + r() * 0.12, IX + (r() - 0.5) * 16, 0.03, 12 + r() * 8, { sy: 0.6, sx: 1.2, sz: 1, hull: 0.012 });
    for (let i = 0; i < 12; i++) B.sph(i % 2 ? '#c9b08a' : '#b89c78', 0.05 + r() * 0.08, FX + (r() - 0.5) * 5, 0.02, -1.5 + r() * 3.5, { sy: 0.6, sx: 1.2, sz: 1, hull: 0.01 });
    // the fridge: a small white cabinet, a fixed name strip above the door, shelves and a tray of ice inside
    const white = '#f4f1e8', inside = flat('#e4f5ff');
    B.box(white, 0.7, 1.3, 0.04, FX, 0.7, -0.6, { hull: 0.018 });
    for (const s of [-1, 1]) B.box(white, 0.04, 1.3, 0.62, FX + s * 0.33, 0.7, -0.31, { hull: 0.018 });
    B.box(white, 0.7, 0.05, 0.62, FX, 1.325, -0.31, { hull: 0.018 });
    B.box(white, 0.7, 0.06, 0.62, FX, 0.08, -0.31, { hull: 0.018 });
    B.box(white, 0.7, 0.26, 0.05, FX, 1.2, 0.0, { hull: 0.018 });
    B.plane(inside, 0.62, 1.2, FX, 0.7, -0.57);
    for (const s of [-1, 1]) B.plane(inside, 0.56, 1.2, FX + s * 0.305, 0.7, -0.3, { ry: -s * Math.PI / 2 });
    for (const y of [0.42, 0.72]) B.box('#cfe4ee', 0.62, 0.025, 0.5, FX, y, -0.32, { noEdge: true });
    B.box('#3f8fc0', 0.5, 0.07, 0.3, FX, 0.77, -0.22, { hull: 0.012 });
    for (let i = 0; i < 8; i++) B.box(i % 2 ? '#eefaff' : '#cfeaff', 0.095, 0.095, 0.095, FX - 0.18 + (i % 4) * 0.12, 0.845, -0.29 + Math.floor(i / 4) * 0.13, { ry: (r() - 0.5) * 0.5, hull: 0.008 });
    for (const [x, z] of [[-0.28, -0.08], [0.28, -0.08], [-0.28, -0.54], [0.28, -0.54]]) B.cyl('#3a3640', 0.03, 0.03, 0.06, FX + x, 0.025, z, { seg: 8, noEdge: true });
    IH.add(B.build());
    wallCourses(IH, IX, 0);
    wallCourses(IH, FX - 7.5, -28.5);
    palm(IH, IX - 5.6, 12.6, { h: 5.8, lean: 0.5, seed: 21 });
    palm(IH, IX + 5.4, 13.6, { h: 6.4, lean: -0.5, seed: 22 });
    palm(IH, IX + 8.5, 6.0, { h: 6.8, lean: -0.3, seed: 23 });
    palm(IH, FX + 4.6, -3.4, { h: 5.2, lean: -0.5, seed: 24 });
    palm(IH, FX - 6.0, -6.5, { h: 5.6, lean: 0.4, seed: 25 });
    palm(IH, FX + 6.5, -12, { h: 6.4, lean: -0.3, seed: 26 });
    // open door leaf of the ice house
    const leaf = boxMesh(toonMap(woodTex('#7a5636', 8, 4)), 1.1, 1.94, 0.07, 0.015);
    leaf.position.set(IX - 0.56 + 0.55 * Math.cos(1.9), 0.98, PZ + 5.54 + 0.55 * Math.sin(1.9)); leaf.rotation.y = -1.9;
    IH.add(leaf);
    // fridge door
    const fl = boxMesh(white, 0.7, 1.0, 0.05, 0.015);
    fl.position.set(0.35, 0, 0);
    const handle = boxMesh('#8a9096', 0.035, 0.36, 0.04, 0.008);
    handle.position.set(0.62, 0.1, 0.045);
    fridgeDoor.add(fl, handle);
    fridgeDoor.position.set(FX - 0.35, 0.565, 0.0);
    IH.add(fridgeDoor);
  }
  const signY = plaque(IH, ['YAKHCHAL'], 2.3, 0.6, IX, 3.2, PZ + 5.32, { bg: '#fbf6e6' });
  plaque(IH, ['YAKHCHAL'], 0.62, 0.19, FX, 1.2, 0.03, { bg: '#1f8a88', fg: '#fbf6e6' });
  const fMist = makePuffs(IH, 6, '#f2fbff', 0.12, 0.5);
  anims.push((t) => {
    show(signY, t, W.yakhchal, 0.3);
    const open = smooth((t - W.word + 0.15) / 0.6);
    fridgeDoor.rotation.y = -2.0 * open;
    fMist.forEach((m, i) => {
      const dt = t - W.word - 0.2 - i * 0.12, u = clamp01(dt / 1.6);
      m.visible = dt > 0;
      m.position.set(FX - 0.22 + i * 0.09, 0.42 - 0.3 * u, 0.05 + 0.5 * u);
      m.scale.setScalar(0.6 + 1.6 * u);
    });
  });
  const bld3 = actor(IH, bldSmug, (t, c) => {
    c.g.visible = t < T12B;
    c.g.position.set(IX - 1.45, 0, PZ + 6.4);
    c.pose({ hip: 0.008 * Math.sin(t * 2.4), head: 0.08, armR: { x: 0.44, y: 1.2, bend: 1 }, armL: { hang: -0.35, bendHang: -1.0 }, mouth: 'grin', blink: blinkAt(t, 3.3) });
    return 0;
  });
  turban(bld3);

  const shots = [
    {
      name: 'ice house (shot 12a): the finished dome and wall at golden hour, in to YAKHCHAL over the door',
      from: 62.13, to: 65.20,
      T: [62.13, 63.30, 64.40, 65.20],
      pos: at(IX, [[2.4, 1.6, 20.6], [1.2, 1.7, 17.4], [0.6, 1.6, 16.2], [0.3, 1.5, 15.4]]),
      look: at(IX, [[0.0, 3.6, 10.5], [0.0, 2.6, 12.0], [0.0, 2.2, 12.2], [0.0, 1.6, 12.3]]),
      focus: [10.0, 5.5, 4.2, 3.2], K: [7, 7, 7, 6], light: GOLD, shadow: 20, fogD: [40, 190],
    },
    {
      name: 'fridge (shot 12b): pull out of a small fridge in the sand with the same word on it; rest as its door opens on a tray of ice',
      from: 65.20, to: 68.77,
      T: [65.20, 66.70, 68.40],
      pos: at(FX, [[0.95, 1.2, 3.3], [0.6, 1.0, 2.3], [0.45, 0.95, 1.85]]),
      look: at(FX, [[0.0, 0.85, 0], [0.0, 0.82, 0], [0.02, 0.8, 0]]),
      focus: [3.4, 2.4, 1.9], K: [6, 6, 5], light: GOLD, shadow: 14, fogD: [40, 190],
    },
  ];
  return { g: IH, update, shots };
}
