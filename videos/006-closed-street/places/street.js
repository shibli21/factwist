// 006, place 1 (x = 0): 42nd Street, Manhattan: the barrier closes, the cabs stop short, W 42 ST, EARTH DAY 1990.
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { INK, toonMap, flat, Batch, lampPost, foregroundCanopy } from '@kit/kit.js';
import { makeCharacter, walkPose } from '@kit/char.js';
import timing from '../timing.json';
import { CITY, canyon, carGroup, charSets, clamp01, label, lerp, smooth, stripeTex } from './common.js';

const { W } = timing;

export function buildStreet() {
  const chars = [], anims = [];
  const place = (name) => { const p = new THREE.Group(); p.name = name; return p; };
  const regChar = (parent, c, x, y, z, baseYaw = 0, fn = null) => {
    c.g.position.set(x, y, z);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent });
    return c;
  };
  const { workerA, workerB, cabbieStern, cabbieWide, braessSet, strollA, strollB } = charSets();

  // =============================================================================
  // PLACE 1 (x = 0): 42nd Street
  // =============================================================================
  const NY = place('ny');
  canyon(NY, 0, 8.4, 3);
  {
    const B = new Batch();
    lampPost(B, -4.7, 0.2, 0.7, 4.2);
    B.box(flat(INK), 1.66, 0.52, 0.05, -4.7 + 0.95, 3.35, 0.72, { noEdge: true });
    B.plane(label(['W 42 ST'], { w: 900, h: 270, bg: '#2f7a4a', fg: '#fbf6e6' }), 1.58, 0.45, -4.7 + 0.95, 3.35, 0.76);
    lampPost(B, 4.7, 0.2, -12, 4.2);
    // banner across the street
    B.box(flat(INK), 7.5, 1.36, 0.04, 0, 6.5, -5.0, { noEdge: true });
    B.plane(label(['EARTH DAY 1990'], { w: 1400, h: 250, bg: '#5aa66a', fg: '#fbf6e6' }), 7.36, 1.24, 0, 6.5, -4.96);
    for (const s of [-1, 1]) B.box('#e9e2d0', 2.4, 0.03, 0.03, s * 4.9, 7.0, -5.0, { rz: s * 0.25, noEdge: true });
    // fire hydrant, bin, newspaper box
    B.cyl('#d8402f', 0.14, 0.17, 0.6, 5.2, 0.5, 2.6, { hull: 0.02, seg: 10 });
    B.sph('#d8402f', 0.15, 5.2, 0.82, 2.6, { hull: 0.02 });
    B.cyl('#55606a', 0.26, 0.22, 0.8, -5.3, 0.6, 3.4, { hull: 0.02, seg: 12 });
    NY.add(B.build());
    foregroundCanopy(NY, 3.6, 5.2, 6.4, { scale: 3.0, seed: 33 });
  }
  // the two barrier halves, dragged in by the workers
  const mkBarrier = (withSign) => {
    const grp = new THREE.Group(), b = new Batch();
    const st = toonMap(stripeTex());
    for (const y of [0.55, 0.98]) { b.box(flat(INK), 3.5, 0.3, 0.07, 0, y, 0, { noEdge: true }); b.plane(st, 3.4, 0.24, 0, y, 0.04); }
    for (const sx of [-1.45, 1.45]) for (const sz of [-1, 1]) b.box('#e9e2d0', 0.09, 1.25, 0.09, sx, 0.6, sz * 0.28, { rx: sz * 0.22, hull: 0.012 });
    if (withSign) {
      b.box('#e9e2d0', 0.09, 0.9, 0.09, 0, 1.55, -0.02, { noEdge: true });
      b.box(flat(INK), 2.5, 0.92, 0.06, 0, 2.2, 0, { noEdge: true });
      b.plane(label(['42 ST', 'CLOSED'], { w: 900, h: 320, bg: '#f0782a', fg: '#fbf6e6' }), 2.4, 0.82, 0, 2.2, 0.035);
    }
    grp.add(b.build());
    NY.add(grp);
    return grp;
  };
  const barL = mkBarrier(false), barR = mkBarrier(true);
  const dragU = (t) => smooth((t - 0.1) / 1.35);
  const wkA = regChar(NY, makeCharacter(workerA), -6, 0.06, 1.0, 0.2, (t) => {
    const u = dragU(t);
    wkA.g.position.x = lerp(-6.4, -2.7, u);
    if (u < 1) wkA.pose({ ...walkPose(t * 2.6), armR: { x: 0.45, y: 0.95, bend: 1 }, mouth: 'smile', blink: false });
    else wkA.pose({ hip: 0.008 * Math.sin(t * 2.4), armR: { x: 0.4, y: 0.98, bend: 1 }, armL: { hang: -0.12 }, head: 0.06, mouth: 'smile', blink: Math.abs((t % 2.9) - 1.3) < 0.07 });
  });
  const wkB = regChar(NY, makeCharacter(workerB), 6, 0.06, 1.0, -0.2, (t) => {
    const u = dragU(t), stop = smooth((t - 1.5) / 0.4);
    wkB.g.position.x = lerp(6.4, 3.3, u);
    if (u < 1) wkB.pose({ ...walkPose(t * 2.6 + 0.5), armL: { x: -0.45, y: 0.95, bend: -1 }, mouth: 'smile', blink: false });
    else wkB.pose({ hip: 0.008 * Math.sin(t * 2.2), armL: { x: -0.4, y: 0.98, bend: -1 }, armR: { x: 0.5, y: lerp(0.9, 1.55, stop), bend: 1 }, head: -0.05, mouth: 'grin', blink: Math.abs((t % 3.1) - 1.5) < 0.07 });
  });
  // cabs that stop short
  const cabs = [[-2.0, -3.2, 0], [2.0, -3.6, 0.25], [-2.0, -8.4, 0.4], [2.0, -9.2, 0.55], [-2.0, -13.8, 0.7], [2.0, -14.8, 0.8]].map(([x, z, d], i) => {
    const c = carGroup(i === 3 ? '#3f7fb5' : '#f5c518', i !== 3);
    NY.add(c);
    return { c, x, z, d };
  });
  anims.push((t) => {
    const u = dragU(t);
    barL.position.set(lerp(-5.6, -1.78, u), 0.06, 0.2);
    barR.position.set(lerp(5.6, 1.78, u), 0.06, 0.2);
    for (const k of cabs) {
      const a = clamp01((t - k.d * 0.4) / 1.7), e = 1 - Math.pow(1 - a, 2.4);
      k.c.position.set(k.x, 0.06, lerp(k.z - 9, k.z, e));
      k.c.rotation.x = a < 1 ? 0.05 * Math.sin(a * Math.PI) * a : 0.012 * Math.exp(-(t - 1.7 - k.d * 0.4) * 5) * Math.sin(t * 20);
    }
  });

  // ---- update: only while this place is on screen
  const camV = new THREE.Vector3();
  function update(t, camPos) {
    camV.copy(camPos);
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn } of chars) {
      if (fn) fn(t);
      c.face(camV, baseYaw);
    }
  }

  const shots = [
    {
      name: 'place 1 (shots 1-2): the barrier closes in front of the cabs, crane up past W 42 ST to the EARTH DAY 1990 banner',
      from: 0.00, to: 9.45,
      T: [0.00, 1.60, 3.84, 5.30, 7.40, 9.45],
      pos: [[2.6, 1.15, 6.4], [1.2, 1.2, 5.6], [-0.6, 1.4, 5.8], [-2.4, 2.7, 4.6], [-1.5, 4.4, 5.6], [-0.4, 5.2, 6.4]],
      look: [[0.6, 1.6, 0.0], [0.8, 1.7, 0.0], [0.4, 1.7, -1.0], [-4.3, 3.3, 0.6], [-1.5, 5.6, -5.0], [0.0, 6.3, -5.0]],
      focus: [5.6, 4.8, 5.2, 4.4, 10.5, 11.5], K: [7, 7, 7, 7, 8, 8], light: CITY, shadow: 22, fogD: [30, 120],
    },
  ];
  return { g: NY, update, shots };
}
