// 006, place 5 (x = 240): Seoul: a deck section lifts off the elevated highway over the stream.
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { INK, toonMap, flat, woodTex, Batch, building, canopyTree, foregroundCanopy, stoneTex, meadowTex, waterTex } from '@kit/kit.js';
import { makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import { V3, charSets, label, pavingTex, smooth } from './common.js';

const { W } = timing;

export function buildSeoul() {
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
  // PLACE 5 (x = 240): Seoul
  // =============================================================================
  const SE = place('seoul');
  const KX = 240;
  const deck = new THREE.Group();
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 110), toonMap(pavingTex(21, [40, 30])));
    ground.rotation.x = -Math.PI / 2; ground.position.set(KX, 0, -10); ground.receiveShadow = true;
    SE.add(ground);
    const B = new Batch();
    const stone = toonMap(stoneTex('#b9b2a2', 3, [8, 1]));
    // sunken stream with stone banks, stepping stones and planted edges
    B.box(toonMap(waterTex('#3cc0e0', 4, [10, 1])), 80, 0.05, 3.4, KX, 0.06, -1.0, { noEdge: true });
    for (const s of [-1, 1]) { B.box(stone, 80, 0.5, 0.5, KX, 0.25, -1.0 + s * 1.95, { hull: 0.02 }); B.box(toonMap(meadowTex('#6fa647', 6, [20, 1])), 80, 0.06, 1.0, KX, 0.04, -1.0 + s * 2.7, { noEdge: true }); }
    for (let i = 0; i < 6; i++) B.cyl(stone, 0.32, 0.36, 0.22, KX - 2.4 + i * 0.1, 0.12, -2.3 + i * 0.5, { seg: 8, hull: 0.02 });
    // remaining highway: piers and deck either side of the gap
    const conc = toonMap(stoneTex('#c4c0b6', 8, [3, 1]));
    for (const px of [-15, -9, -3, 3, 9, 15]) {
      B.box(conc, 0.9, 4.9, 0.9, KX + px, 2.45, -1.0, { hull: 0.03 });
      B.box(conc, 1.1, 0.5, 4.4, KX + px, 5.0, -1.0, { hull: 0.03 });
    }
    for (const [x0, x1] of [[-21, -3.1], [3.1, 21]]) {
      B.box(conc, x1 - x0, 0.55, 4.6, KX + (x0 + x1) / 2, 5.52, -1.0, { hull: 0.03 });
      for (const s of [-1, 1]) B.box('#8a8f92', x1 - x0, 0.4, 0.14, KX + (x0 + x1) / 2, 6.0, -1.0 + s * 2.2, { noEdge: true });
    }
    for (const x of [-3.1, 3.1]) for (let i = 0; i < 5; i++) B.cyl('#7a4a34', 0.03, 0.03, 0.5, KX + x + (x < 0 ? 0.2 : -0.2), 5.5 - i * 0.02, -2.6 + i * 0.8, { rz: Math.PI / 2 + (i - 2) * 0.1, seg: 5, noEdge: true }); // cut rebar
    // crane: tracked base, cab, lattice boom reaching over the gap
    const cy = '#f5be32';
    B.box('#3a3440', 3.2, 0.7, 2.2, KX + 4.6, 0.35, -8.0, { hull: 0.03 });
    B.box(cy, 2.4, 1.4, 1.9, KX + 4.9, 1.4, -8.0, { hull: 0.03 });
    B.box('#a8dcec', 0.9, 0.8, 1.0, KX + 3.9, 1.6, -7.2, { hull: 0.02 });
    {
      const a = V3(KX + 4.6, 2.0, -8.0), b = V3(KX, 12.6, -1.0), d = b.clone().sub(a), len = d.length();
      const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize());
      const M = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V3(1, 1, 1));
      B.box(cy, 0.42, len, 0.42, 0, 0, 0, { M, hull: 0.03 });
      for (let i = -5; i <= 5; i++) B.box(flat(INK), 0.44, 0.05, 0.44, 0, i * len / 11, 0, { M, noEdge: true });
    }
    // sign, benches, a bridge railing
    B.box(toonMap(woodTex('#7a5234', 4, 1)), 0.12, 2.3, 0.12, KX - 1.5, 1.15, 1.7, { hull: 0.015 });
    B.box(flat(INK), 1.7, 0.72, 0.06, KX - 1.5, 2.45, 1.72, { noEdge: true });
    B.plane(label(['SEOUL'], { w: 800, h: 320, bg: '#2f6f9a', fg: '#fbf6e6' }), 1.6, 0.62, KX - 1.5, 2.45, 1.76);
    B.box(toonMap(woodTex('#a9794d', 6, 2)), 1.5, 0.08, 0.45, KX + 3.0, 0.45, 2.4, { hull: 0.015 });
    for (const dx of [-0.6, 0.6]) B.box('#55606a', 0.06, 0.45, 0.4, KX + 3.0 + dx, 0.22, 2.4, { noEdge: true });
    for (const [x, z, s] of [[-7, 3.2, 71], [7.5, 3.6, 72], [-12, -5.5, 73], [13, -5.0, 74]]) canopyTree(SE, B, KX + x, 0, z, { h: 3.6, seed: s, leanX: (s % 2 ? 0.4 : -0.4), canopyScale: 2.6 });
    SE.add(B.build());
    const bricks = ['#b9c4cc', '#d9c9a8', '#a8b8c8', '#c8b0a0', '#b0c0b0'];
    for (let i = 0; i < 6; i++) {
      const b = building({ W: 10, D: 8, floors: 6 + (i * 3) % 5, seed: 80 + i, brick: bricks[i % bricks.length], trim: '#f0ece0' });
      b.position.set(KX - 28 + i * 11.2, 0, -18 - (i % 2) * 2);
      SE.add(b);
    }
    foregroundCanopy(SE, KX - 2.6, 4.4, 6.6, { scale: 3.0, seed: 39 });
    // the section being lifted, on four cables
    const d = new Batch();
    d.box(conc, 6.0, 0.55, 4.6, 0, 0, 0, { hull: 0.03 });
    for (const s of [-1, 1]) d.box('#8a8f92', 6.0, 0.4, 0.14, 0, 0.48, s * 2.2, { noEdge: true });
    for (const sx of [-2.4, 2.4]) for (const sz of [-1.8, 1.8]) {
      const a = V3(sx, 0.3, sz), b = V3(0, 5.6, 0), dd = b.clone().sub(a), len = dd.length();
      const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), dd.clone().normalize());
      d.cyl('#2b2a30', 0.025, 0.025, len, 0, 0, 0, { M: new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V3(1, 1, 1)), seg: 5, noEdge: true });
    }
    d.cyl('#2b2a30', 0.03, 0.03, 3.0, 0, 7.1, 0, { seg: 5, noEdge: true });
    deck.add(d.build());
    SE.add(deck);
  }
  anims.push((t) => {
    const u = smooth((t - W.tore + 0.2) / 3.2);
    deck.position.set(KX, 5.52 + 1.7 * u, -1.0);
    deck.rotation.y = 0.12 * u + 0.015 * Math.sin(t * 1.7) * u;
    deck.rotation.z = 0.02 * Math.sin(t * 2.3) * u;
  });
  const st1 = regChar(SE, makeCharacter(strollA), KX + 0.2, 0.06, 1.3, 0.1, (t) => {
    st1.g.position.x = KX - 0.4 + (t - 54) * 0.28;
    st1.pose({ ...walkPose(t * 1.3, 0.6), mouth: 'smile', blink: Math.abs((t % 2.6) - 1.2) < 0.07 });
  });
  const st2 = regChar(SE, makeCharacter(strollB), KX + 1.0, 0.06, 1.7, -0.1, (t) => {
    st2.g.position.x = KX + 0.45 + (t - 54) * 0.28;
    st2.pose({ ...walkPose(t * 1.3 + 0.4, 0.6), armR: { x: 0.45, y: 1.3, bend: 1 }, mouth: 'grin', blink: Math.abs((t % 3.2) - 1.5) < 0.07 });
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
      name: 'place 5 (shot 10): a deck section lifts off the elevated highway; down to the stream where people stroll',
      from: 53.90, to: 60.20,
      T: [53.90, 55.40, 57.40, 60.20],
      pos: [[238.8, 1.5, 7.2], [239.4, 1.7, 8.2], [240.6, 1.6, 6.8], [240.9, 1.5, 5.4]],
      look: [[240.0, 5.3, -1.0], [240.0, 6.6, -1.0], [240.4, 2.8, 0.0], [240.6, 1.35, 1.0]],
      focus: [9.5, 10.5, 7.0, 4.5], K: [8, 8, 7, 7], light: LIGHT.DAY, shadow: 24, fogD: [30, 130],
    },
  ];
  return { g: SE, update, shots };
}
