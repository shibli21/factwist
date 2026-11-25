// 013, the vestry hall of St James's parish (shots 5-6). Built in world coordinates (origin [0, 0, 0] in scene.js), as before.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex, brickTex, stoneTex, ironTex,
  Batch, barrel, crate, lampPost,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import {
  TAU, clamp01, smooth, lerp, pop, V3, blinkAt, _tc, once, label, wbox, settTex, flagTex, slateTex, shutterTex, hazeWindowTex, portraitTex, pageTex, listTex, earthTex, STREETS, BREW, WORK, mapTex, distSeg, barPiles, makePump, makeBucket, BRICKS, STUCCO, DOORS, SHUT, brickM, stuccoM, house, staticShutters, plaque, showAt, castSets,
} from './props.js';

const { W } = timing;
const CANDLE = { key: '#ffd49a', keyI: 1.9, sky: '#ffe6bd', gnd: '#8a5f44', hemiI: 1.45, fog: '#e6c896', dome: '#ffe2b4' };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const path = (p) => ({ ...p, focus: p.pos.map((q, i) => dist(q, p.look[i])), K: p.pos.map(() => p.k) });

export function buildHall() {
  const g = new THREE.Group();
  const chars = [], anims = [];
  const regChar = (parent, set, x, y, z, baseYaw, fn, scale = 1) => {
    const c = makeCharacter(set);
    c.g.position.set(x, y, z);
    c.g.scale.setScalar(scale);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent });
    return c;
  };
  // keep a held thing upright whatever the arm does; a walker's legs must step the way he travels on screen
  const upright = (c, s, prop, tilt = 0) => { prop.rotation.z = -(c.arms[s].sh.rotation.z + c.arms[s].el.rotation.z) + tilt; };
  const stepDir = (c, dirX) => { c.body.scale.x = dirX * Math.cos(c.root.rotation.y) < 0 ? -1 : 1; };
  const sets = castSets();

  // =============================================================================
  // THE VESTRY HALL (x = 100)
  // =============================================================================
  const HL = g; HL.name = 'hall';
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.78), new THREE.MeshBasicMaterial({ map: listTex(), side: THREE.DoubleSide }));
  const MX = [99.3, 100.5, 101.7, 102.9];
  {
    const B = new Batch();
    const wall = toonMap(plasterTex('#c7a56a', 5)), wood = toonMap(woodTex('#7a5234', 4, 3)), woodD = toonMap(woodTex('#5a3a26', 7, 2)), woodL = toonMap(woodTex('#a9794d', 6, 2));
    B.box(toonMap(woodTex('#a9794d', 8, 6, [6, 5])), 12.4, 0.2, 10.4, 100.5, -0.1, 1, { noEdge: true });
    B.box(toon('#8a3c34'), 7.4, 0.02, 3.6, 100.6, 0.012, -0.9, { noEdge: true });
    B.box(toon('#e0b354'), 7.0, 0.022, 3.2, 100.6, 0.014, -0.9, { noEdge: true });
    B.box(toon('#8a3c34'), 6.7, 0.024, 2.9, 100.6, 0.016, -0.9, { noEdge: true });
    wbox(B, wall, 12.4, 5.4, 0.3, 100.5, 2.7, -4.15, { noEdge: true });
    wbox(B, wall, 0.3, 5.4, 10.4, 94.35, 2.7, 1, { noEdge: true });
    wbox(B, wall, 0.3, 5.4, 10.4, 106.65, 2.7, 1, { noEdge: true });
    B.box(toon('#efe2c4'), 12.4, 0.2, 10.4, 100.5, 5.4, 1, { noEdge: true });
    for (const z of [-2.4, 0.6]) B.box(woodD, 12.4, 0.3, 0.34, 100.5, 5.15, z, { noEdge: true });
    // panelling
    B.box(wood, 12.1, 1.5, 0.08, 100.5, 0.75, -3.97, { noEdge: true });
    B.box(woodD, 12.1, 0.12, 0.14, 100.5, 1.54, -3.94, { noEdge: true });
    B.box(woodD, 12.1, 0.2, 0.12, 100.5, 0.1, -3.94, { noEdge: true });
    for (let x = 94.9; x < 106.3; x += 0.95) B.box(woodD, 0.08, 1.3, 0.1, x, 0.8, -3.94, { noEdge: true });
    for (const sx of [94.52, 106.48]) B.box(wood, 0.08, 1.5, 10, sx, 0.75, 1, { noEdge: true });
    // the door and its plate
    B.box(toonMap(woodTex('#6a4630', 12, 2)), 1.3, 2.4, 0.1, 96.3, 1.2, -3.92, { hull: 0.02 });
    for (const [px, py, ph] of [[-0.31, 1.7, 1.0], [0.31, 1.7, 1.0], [-0.31, 0.6, 0.8], [0.31, 0.6, 0.8]]) B.box(woodD, 0.46, ph, 0.03, 96.3 + px, py, -3.86, { noEdge: true });
    B.sph('#e2b852', 0.06, 96.78, 1.15, -3.82, { hull: 0.01 });
    B.box(woodD, 1.6, 0.14, 0.16, 96.3, 2.47, -3.9, { noEdge: true });
    B.box(flat(INK), 2.72, 0.84, 0.05, 96.3, 3.0, -3.93, { noEdge: true });
    B.plane(label(["ST JAMES'S PARISH", 'BOARD OF GUARDIANS'], { w: 1000, h: 300, bg: '#2f5a5a', fg: '#f3e6c2', pad: 0.14 }), 2.62, 0.76, 96.3, 3.0, -3.9);
    // the window on the yellow haze
    B.plane(new THREE.MeshBasicMaterial({ map: hazeWindowTex() }), 2.0, 2.5, 103.3, 2.85, -3.985);
    for (const dx of [-1.02, 0, 1.02]) B.box(woodD, dx ? 0.12 : 0.07, 2.6, 0.12, 103.3 + dx, 2.85, -3.93, { hull: dx ? 0.012 : 0 });
    for (const y of [1.6, 2.85, 4.1]) B.box(woodD, 2.16, y === 2.85 ? 0.07 : 0.12, 0.12, 103.3, y, -3.93, { hull: y === 2.85 ? 0 : 0.012 });
    B.box(woodD, 2.4, 0.08, 0.3, 103.3, 1.52, -3.86, { hull: 0.012 });
    for (const dx of [-1.32, 1.32]) B.box('#8a2f3a', 0.4, 3.0, 0.14, 103.3 + dx, 2.9, -3.86, { hull: 0.02, noEdge: true });
    B.box('#7a2a34', 3.2, 0.3, 0.2, 103.3, 4.42, -3.84, { hull: 0.02 });
    // portrait and sconces
    B.box('#d9a93c', 1.5, 1.9, 0.08, 99.9, 3.35, -3.93, { hull: 0.02 });
    B.plane(new THREE.MeshBasicMaterial({ map: portraitTex() }), 1.26, 1.66, 99.9, 3.35, -3.88);
    for (const x of [98.2, 101.6]) {
      B.box('#d9a93c', 0.16, 0.3, 0.1, x, 2.5, -3.9, { hull: 0.012 });
      B.cyl('#f4ecd8', 0.035, 0.035, 0.3, x, 2.72, -3.78, { seg: 8, hull: 0.01 });
      B.sph(flat('#ffe9a8'), 0.06, x, 2.93, -3.78, { sx: 0.8, sy: 1.4, sz: 0.8 });
    }
    // the long table
    B.box(woodL, 5.1, 0.1, 1.2, 100.9, 0.79, -1.3, { hull: 0.02 });
    B.box(toon('#3f7a5c'), 4.8, 0.02, 0.92, 100.9, 0.85, -1.3, { noEdge: true });
    B.box(wood, 4.8, 0.3, 0.06, 100.9, 0.6, -0.78, { noEdge: true });
    for (const dx of [-2.4, 2.4]) for (const dz of [-0.48, 0.48]) B.box(wood, 0.12, 0.76, 0.12, 100.9 + dx, 0.38, -1.3 + dz, { hull: 0.012 });
    for (const x of [99.9, 101.1]) { // candelabra
      B.cyl('#d9a93c', 0.1, 0.14, 0.05, x, 0.885, -1.3, { seg: 10, hull: 0.01 });
      B.cyl('#d9a93c', 0.025, 0.03, 0.3, x, 1.03, -1.3, { seg: 6 });
      B.box('#d9a93c', 0.46, 0.03, 0.03, x, 1.16, -1.3, { noEdge: true });
      for (const d of [-0.22, 0, 0.22]) { B.cyl('#f4ecd8', 0.03, 0.03, 0.2, x + d, 1.28, -1.3, { seg: 8, hull: 0.008 }); B.sph(flat('#ffe9a8'), 0.045, x + d, 1.43, -1.3, { sx: 0.8, sy: 1.5, sz: 0.8 }); }
    }
    for (const [x, z, ry] of [[99.3, -1.15, 0.2], [101.3, -1.2, -0.15], [102.7, -1.1, 0.3]]) B.box('#fbf6e6', 0.3, 0.012, 0.4, x, 0.868, z, { ry, noEdge: true });
    B.cyl('#2b2a30', 0.05, 0.06, 0.08, 101.0, 0.9, -1.55, { seg: 8, hull: 0.01 });
    B.cyl('#9fdcf2', 0.09, 0.11, 0.3, 100.9, 1.01, -1.25, { seg: 10, hull: 0.012 }); // water jug
    for (const x of MX) { B.box(woodD, 0.62, 1.6, 0.08, x, 0.95, -2.85, { hull: 0.02 }); B.box('#8a2f3a', 0.46, 0.5, 0.03, x, 1.35, -2.8, { noEdge: true }); }
    // chandelier
    B.cyl(flat(INK), 0.012, 0.012, 1.6, 100.9, 4.5, -1.7, { seg: 5, noEdge: true });
    B.add(new THREE.TorusGeometry(0.8, 0.035, 6, 24), toon('#d9a93c'), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(100.9, 3.6, -1.7));
    for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; B.cyl('#f4ecd8', 0.03, 0.03, 0.22, 100.9 + 0.8 * Math.cos(a), 3.74, -1.7 + 0.8 * Math.sin(a), { seg: 8 }); B.sph(flat('#ffe9a8'), 0.05, 100.9 + 0.8 * Math.cos(a), 3.9, -1.7 + 0.8 * Math.sin(a), { sx: 0.8, sy: 1.5, sz: 0.8 }); }
    for (let i = 0; i < 3; i++) B.box('#d9a93c', 1.6, 0.03, 0.03, 100.9, 3.6, -1.7, { ry: (i * Math.PI) / 3, noEdge: true });
    HL.add(B.build({ cast: false }));
    HL.add(paper);
  }
  const SNX = 97.9;
  const snowIn = regChar(HL, sets.snowIn, SNX, 0, -1.2, 0, (t) => {
    const lay = smooth((t - W.shut + 0.3) / 0.3), sad = smooth((t - W.nobody) / 0.5), hit = t > W.picture;
    snowIn.pose({ hip: 0.006 * Math.sin(t * 2.3) - 0.02 * sad, lean: 0.04 * lay - 0.05 * sad, head: lerp(0.05, -0.14, sad), armR: { x: lerp(0.3, 0.55, lay), y: lerp(1.1, 0.95, lay), bend: 1 }, armL: { hang: -0.12 },
      mouth: sad > 0.4 ? 'o' : t < W.shut + 0.3 && (t * 4.5) % 1 < 0.5 ? 'open' : hit ? 'o' : 'smile', blink: blinkAt(t) });
  });
  const glass = new THREE.Group();
  { const b = new Batch(); b.cyl('#bfe9f7', 0.045, 0.035, 0.13, 0, 0.02, 0, { seg: 10, hull: 0.008 }); b.cyl(flat('#7fd0ee'), 0.04, 0.034, 0.09, 0, 0.005, 0.001, { seg: 10, noEdge: true }); glass.add(b.build()); glass.scale.setScalar(1.5); }
  const members = MX.map((x, i) => {
    const c = regChar(HL, [sets.m1, sets.m2, sets.m3, sets.m4][i], x, 0, -2.25, 0, (t) => {
      const lf = smooth((t - W.picture + 0.3 - i * 0.12) / 0.35), ha = lf * Math.abs(Math.sin(t * 9 + i * 1.3));
      const p = { hip: 0.03 * ha, lean: 0.06 * lf * Math.sin(t * 3.1 + i * 2), head: 0.13 * lf * Math.sin(t * 6.5 + i * 1.9), armL: { hang: -0.1 }, armR: { hang: 0.1 },
        mouth: lf > 0.5 ? (Math.sin(t * 9 + i * 1.3) > 0 ? 'open' : 'grin') : 'smile', blink: lf < 0.5 && blinkAt(t, 2.6 + i * 0.3, 1.0) };
      if (i === 0) p.armL = { x: -0.2, y: 0.92 + 0.03 * ha, bend: -1 };
      if (i === 1) { const up = smooth((t - W.theWater + 0.35) / 0.35); p.armR = { x: lerp(0.3, 0.42, up), y: lerp(0.95, 1.62, up) + 0.02 * Math.sin(t * 8) * up, bend: 1 }; }
      if (i === 2) p.armR = { x: 0.16, y: 0.95 + 0.04 * ha, bend: 1 };
      if (i === 3) { const up = smooth((t - W.everyone) / 0.4); p.armR = up > 0.02 ? { x: lerp(0.3, 0.56, up), y: lerp(1.0, 1.52, up) + 0.03 * Math.sin(t * 7) * up, bend: 1 } : { hang: 0.1 }; }
      c.pose(p);
      if (i === 1) upright(c, 1, glass);
    });
    return c;
  });
  members[1].arms[1].hand.add(glass);
  anims.push((t) => {
    const u = smooth((t - W.shut + 0.25) / 0.3);
    paper.position.set(lerp(SNX + 0.36, 98.85, u), lerp(1.05, 0.875, u) + 0.1 * Math.sin(Math.PI * u), lerp(-1.17, -1.2, u));
    paper.rotation.set(lerp(0, -Math.PI / 2, u), 0, lerp(0.1, 0.25, u), 'YXZ');
  });

  // ---- the camera
  const shots = [

    path({
      name: 'place 2 (shots 5-6): pull out of the door plate, down to Snow and his list, along the laughing board, the glass, the window, back to Snow',
      from: 22.48, to: 31.52,
      T: [22.48, 24.10, 25.70, 27.00, 28.90, 30.40, 31.52],
      pos: [[96.6, 2.5, 0.3], [97.9, 1.6, 2.0], [99.4, 1.55, 0.7], [100.5, 1.6, 0.6], [102.2, 1.75, 1.0], [99.1, 1.6, 1.8], [98.8, 1.55, 1.4]],
      look: [[96.3, 2.85, -4.0], [98.1, 1.15, -1.3], [99.7, 1.3, -2.25], [100.5, 1.4, -2.25], [103.0, 1.95, -3.2], [98.8, 1.3, -1.6], [98.6, 1.3, -1.6]],
      k: 5, light: CANDLE, shadow: 12, fogD: [30, 90],
    }),
  ];

  const camV = new THREE.Vector3();
  function update(t, camPos) {
    camV.copy(camPos);
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn } of chars) {
      const by = typeof baseYaw === 'function' ? baseYaw(t) : baseYaw;
      c.face(camV, by);
      if (fn) fn(t);
      c.face(camV, by);
    }
  }
  return { g, update, shots };
}
