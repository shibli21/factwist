// 006, place 3 (x = 120): Braess at his chalkboard, the plaque D. BRAESS 1968.
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { INK, rng, toon, toonMap, flat, woodTex, plasterTex, Batch } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import timing from '../timing.json';
import { ROOM, charSets, diagramTex, label } from './common.js';

const { W } = timing;

export function buildStudy() {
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
  // PLACE 3 (x = 120): Braess at the chalkboard
  // =============================================================================
  const ST = place('study');
  {
    const B = new Batch();
    const wall = toonMap(plasterTex('#d9c8a4', 5)), wood = toonMap(woodTex('#7a5234', 4, 3));
    B.box(toonMap(woodTex('#a9794d', 8, 6, [4, 4])), 10, 0.2, 9, 120, -0.1, 1.5, { noEdge: true });
    B.box(wall, 10, 4.4, 0.3, 120, 2.2, -2.3, { noEdge: true });
    B.box(wall, 0.3, 4.4, 9, 115.2, 2.2, 1.5, { noEdge: true });
    B.box(wall, 0.3, 4.4, 9, 124.8, 2.2, 1.5, { noEdge: true });
    B.box(toon('#efe6d0'), 10, 0.2, 9, 120, 4.5, 1.5, { noEdge: true });
    B.box(wood, 9.6, 0.24, 0.1, 120, 0.12, -2.12, { noEdge: true });
    B.box(wood, 3.5, 2.4, 0.1, 120, 1.75, -2.1, { hull: 0.02 });
    B.plane(new THREE.MeshBasicMaterial({ map: diagramTex() }), 3.3, 2.2, 120, 1.75, -2.04);
    B.box(wood, 3.3, 0.06, 0.2, 120, 0.56, -2.0, { noEdge: true });
    B.box(flat(INK), 2.5, 0.52, 0.05, 120, 3.3, -2.1, { noEdge: true });
    B.plane(label(['D. BRAESS  1968'], { w: 1100, h: 210, bg: '#e9d49a' }), 2.42, 0.44, 120, 3.3, -2.06);
    // desk with books, a lamp, a bookcase
    B.box(toonMap(woodTex('#a9794d', 6, 2)), 1.7, 0.08, 0.8, 117.6, 0.8, -1.2, { hull: 0.02 });
    for (const dx of [-0.75, 0.75]) B.box(wood, 0.08, 0.78, 0.7, 117.6 + dx, 0.39, -1.2, { hull: 0.012 });
    for (let i = 0; i < 4; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354', '#2f6f6a'][i], 0.36, 0.07, 0.26, 117.4, 0.875 + i * 0.07, -1.2, { ry: (i - 1) * 0.12, noEdge: true });
    B.cyl('#2f6f6a', 0.1, 0.24, 0.2, 118.1, 1.3, -1.25, { seg: 12, hull: 0.012 });
    B.cyl('#2f6f6a', 0.02, 0.02, 0.44, 118.1, 1.06, -1.25, { seg: 6 });
    B.sph(flat('#fff0b8'), 0.08, 118.1, 1.22, -1.25);
    B.box(wood, 1.6, 3.0, 0.5, 123.3, 1.5, -1.85, { hull: 0.02 });
    const r = rng(5);
    for (let s = 0; s < 4; s++) for (let i = 0; i < 6; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354', '#2f6f6a', '#b5452f'][Math.floor(r() * 5)], 0.2, 0.42 + r() * 0.12, 0.3, 122.72 + i * 0.23, 0.52 + s * 0.7, -1.6, { noEdge: true });
    ST.add(B.build());
  }
  const braess1 = regChar(ST, makeCharacter(braessSet), 121.45, 0, -1.2, -0.25, (t) => {
    const tap = Math.max(0, Math.sin((t - W.braess) * 8)) * 0.05;
    braess1.pose({ hip: 0.008 * Math.sin(t * 2.4), head: 0.08, lean: 0.03, armL: { x: -0.52 - tap, y: 1.5 + tap, bend: 1 }, armR: { hang: 0.12 }, mouth: 'smile', blink: Math.abs((t % 3.1) - 1.2) < 0.07 });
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
      name: 'place 3 (shot 5): pull out of Braess at his chalkboard, rise to the plaque D. BRAESS 1968',
      from: 21.55, to: 27.00,
      T: [21.55, 23.30, 25.00, 27.00],
      pos: [[120.7, 1.6, 1.3], [120.3, 1.7, 2.6], [119.9, 2.0, 2.5], [120.0, 2.4, 1.9]],
      look: [[121.3, 1.45, -1.0], [120.6, 1.6, -1.6], [120.0, 2.2, -2.0], [120.0, 2.95, -2.0]],
      focus: [2.4, 4.2, 4.5, 3.9], K: [5, 5, 5, 5], light: ROOM, shadow: 12, fogD: [30, 90],
    },
  ];
  return { g: ST, update, shots };
}
