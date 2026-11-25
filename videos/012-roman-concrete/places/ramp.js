// 012, place: the modern car ramp. Built in its own coordinates; scene.js puts it at x = 240; moved unchanged from the old scene.js.
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, sandTex, meadowTex, waterTex, stoneTex,
  Batch, boxMesh, crate, canopyTree, foregroundCanopy, building, lampPost,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import {
  W, TAU, clamp01, smooth, lerp, pop, V3, kf, show, TM, _tc, once, indexed, overlay, glass, concTex, romanBrickTex, tileTex, signMat, plaque, tbox, shapeWall, jagged, lumpInk, lumpWhite, addLump, lumpMesh, makeTrail, makePuffs, sparkle, makeChunk, miniPantheon,
  makePlace,
} from './layout.js';

const OVERCAST = { key: '#e6eaf0', keyI: 1.45, sky: '#dfe6ee', gnd: '#8f959c', hemiI: 1.65, fog: '#cdd5dc', dome: '#bcc5cf' };

export function buildRamp(S) {
  const { builderSets, foremanSet, scholarSet, masonSet, touristSets, workerSets, sciSets, resSets, asstSets, lumpy, plainConc, brick } = S;
  // =============================================================================
  // THE MODERN RAMP (x = 240)
  // =============================================================================
  const { p: RAMP, regChar, multi, blink, anims, update } = makePlace('ramp');
  const modern = toonMap(concTex('modern', { base: '#b3b5b4', agg: 30, seed: 21 }));
  let chunk = null, rampCracks = [], builtPlate = null;
  const rampDust = makePuffs(RAMP, 8, '#d9d9d4', 0.22, false);
  Object.assign(rampDust[0].children[0].material, { transparent: true, opacity: 0.7, depthWrite: false });
  const rubble = [];
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 140), toonMap(concTex('asphalt', { base: '#7f858b', agg: 60, seed: 22 })));
    ground.material.map.repeat.set(40, 28);
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -10); ground.receiveShadow = true;
    RAMP.add(ground);
    const B = new Batch();
    for (let x = -30; x <= 30; x += 5) B.box(flat('#f3ecd8'), 2.4, 0.02, 0.2, x, 0.02, 4.2, { noEdge: true });
    B.box(toon('#a9adb0'), 70, 0.16, 3.0, 0, 0.08, -3.4, { noEdge: true });
    // piers
    for (const x of [-11, 0, 11]) {
      tbox(B, modern, 1.4, 4.3, 1.4, x, 2.15, 0, 2, { hull: 0.035 });
      tbox(B, modern, 3.4, 0.7, 1.9, x, 4.65, 0, 2, { hull: 0.035 });
    }
    RAMP.add(B.build());
    // the deck, tilted a little so it reads as a ramp
    const deck = new THREE.Group();
    deck.rotation.z = 0.045;
    const D = new Batch();
    tbox(D, modern, 30, 0.75, 4.4, 0, 5.38, -0.1, 2, { hull: 0.035 });
    tbox(D, modern, 15.1, 0.75, 0.6, -7.45, 5.38, 2.4, 2, { noEdge: true });
    tbox(D, modern, 13.1, 0.75, 0.6, 8.45, 5.38, 2.4, 2, { noEdge: true });
    tbox(D, modern, 1.8, 0.2, 0.6, 1.0, 5.655, 2.4, 2, { noEdge: true });
    tbox(D, modern, 30, 0.85, 0.25, 0, 6.18, 2.55, 2, { hull: 0.03 });
    D.box(flat('#f3ecd8'), 30, 0.06, 0.26, 0, 6.3, 2.56, { noEdge: true });
    D.box(flat('#5a3324'), 1.8, 0.55, 0.02, 1.0, 5.28, 2.115, { noEdge: true }); // the hole the chunk leaves
    for (const [y, z] of [[5.12, 2.3], [5.3, 2.5], [5.44, 2.25], [5.2, 2.62]]) D.cyl('#c8632a', 0.04, 0.04, 1.9, 1.0, y, z, { rz: Math.PI / 2, seg: 7, hull: 0.012 });
    for (const x of [-9, -3, 4, 10]) lampPost(D, x, 6.6, 0.5, 3.0);
    deck.add(D.build());
    chunk = new THREE.Group();
    { const cb = new Batch(); tbox(cb, modern, 1.8, 0.55, 0.6, 0, 0, 0, 2, { hull: 0.03 }); chunk.add(cb.build()); }
    deck.add(chunk);
    RAMP.add(deck);
    // cracks: down the pier, and along the deck edge to the chunk
    const cm = overlay(INK);
    rampCracks = [
      makeTrail(RAMP, [[0.45, 4.25], [0.3, 3.8], [0.52, 3.35], [0.36, 2.9], [0.55, 2.4], [0.3, 1.95], [0.45, 1.5], [0.2, 1.0], [0.3, 0.4]], 0.05, cm, 0.71),
      makeTrail(RAMP, [[0.3, 3.8], [0.0, 3.6], [-0.2, 3.75], [-0.5, 3.5]], 0.04, cm, 0.71),
      makeTrail(deck, [[-1.2, 5.7], [-0.8, 5.5], [-0.4, 5.62], [0.1, 5.56], [0.15, 5.1]], 0.05, cm, 2.71),
      makeTrail(deck, [[2.3, 5.72], [2.0, 5.5], [1.9, 5.56], [1.85, 5.05]], 0.05, cm, 2.71),
    ];
    builtPlate = plaque(['BUILT 1975'], 1.12, 0.56, { bg: '#3f6257', fg: '#f3e6c2', frame: '#2a4038' });
    builtPlate.position.set(-0.08, 2.85, 0.74);
    RAMP.add(builtPlate);
    // CLOSED tape between two posts
    const T = new Batch();
    for (const x of [-2.25, -0.15]) { T.cyl('#e8392c', 0.05, 0.05, 1.95, x, 0.975, 1.9, { seg: 8, hull: 0.015 }); T.cyl('#3a3340', 0.2, 0.24, 0.1, x, 0.05, 1.9, { seg: 10, hull: 0.012 }); }
    T.box(flat(INK), 2.14, 0.34, 0.012, -1.2, 1.7, 1.9, { noEdge: true });
    T.plane(signMat(['CLOSED'], { w: 1024, h: 150, bg: '#f5c518', fg: INK, border: false, pad: 0.08 }), 2.1, 0.3, -1.2, 1.7, 1.91);
    // a car, far blocks, trees
    T.box('#d8402f', 3.6, 0.7, 1.6, 5.2, 0.75, -3.0, { hull: 0.03 });
    T.box('#b9d7e4', 1.9, 0.6, 1.4, 5.0, 1.4, -3.0, { hull: 0.03 });
    for (const dx of [-1.15, 1.15]) T.cyl('#2f2b33', 0.36, 0.36, 1.7, 5.2 + dx, 0.36, -3.0, { rx: Math.PI / 2, seg: 14, hull: 0.02 });
    RAMP.add(T.build());
    for (const [x, z, s, h] of [[-7, -7, 51, 4.6], [7.5, -8, 52, 5], [-14, -5, 53, 4.4]]) { const tb = new Batch(); canopyTree(RAMP, tb, x, 0, z, { h, seed: s, canopyScale: 3.4, dark: '#2c5a44', mid: '#4f8a5c', light: '#93bf6a' }); RAMP.add(tb.build()); }
    for (const [x, z, seed, fl] of [[-13, -20, 61, 6], [2, -24, 62, 8], [16, -19, 63, 5]]) {
      const h = building({ W: 11, D: 9, floors: fl, brick: '#a9b0b6', trim: '#d5dade', dark: '#4a5058', seed, roof: false, door: false });
      h.position.set(x, 0, z);
      RAMP.add(h);
    }
    for (let i = 0; i < 5; i++) { const m = boxMesh(modern, 0.22 + (i % 3) * 0.08, 0.16 + (i % 2) * 0.06, 0.2, 0.015); RAMP.add(m); rubble.push(m); }
  }
  const CHUNK0 = V3(1.0, 5.28, 2.4), CH_LAND = 0.3;
  const fallT = Math.sqrt((CHUNK0.y + CHUNK0.x * 0.045 - CH_LAND) / 8);
  anims.push((t) => {
    rampCracks[0].set((t - 15.45) / 1.1);
    rampCracks[1].set((t - 16.0) / 0.5);
    rampCracks[2].set((t - 16.2) / 0.75);
    rampCracks[3].set((t - 16.45) / 0.5);
    const dt = Math.max(0, t - W.crumble), landed = dt >= fallT, f = Math.min(dt, fallT);
    chunk.position.set(CHUNK0.x - 0.15 * f, CHUNK0.y - 8 * f * f, CHUNK0.z + 0.2 * f);
    chunk.rotation.set(1.3 * f, 0, -(landed ? 0.045 + 0.2 : 0.5 * f));
    const lt = dt - fallT;
    rampDust.forEach((d, i) => {
      d.visible = lt > 0 && lt < 1.1;
      if (!d.visible) return;
      const a = (i / 8) * TAU;
      d.position.set(0.9 + Math.cos(a) * (0.5 + lt * 1.1), 0.25 + lt * 0.5 + 0.2 * Math.sin(i), 2.4 + Math.sin(a) * 0.5 * (0.5 + lt));
      d.scale.setScalar((0.6 + lt * 1.5) * (1 - lt / 1.1) + 0.01);
    });
    rubble.forEach((m, i) => {
      const u = Math.max(0, lt), a = (i / 5) * TAU + 0.6, d = Math.min(u, 0.45);
      m.visible = lt > 0;
      m.position.set(0.9 + Math.cos(a) * (0.5 + d * 2.2), Math.max(0.09, 0.3 + 2.4 * d - 9 * d * d), 2.5 + Math.abs(Math.sin(a)) * (0.3 + d * 1.2));
      m.rotation.set(d * 7 + i, d * 5, i);
    });
  });
  multi(RAMP, workerSets, 0.9, 0, 2.3, -0.2, (t, c) => {
    const j = smooth((t - W.crumble + 0.05) / 0.4), hop = Math.sin(Math.PI * clamp01((t - W.crumble + 0.05) / 0.4));
    c.g.position.set(lerp(0.9, 2.25, j), 0.35 * hop, lerp(2.3, 2.7, j));
    const look = smooth((t - 16.2) / 0.4);
    c.pose({ hip: 0.008 * Math.sin(t * 2.5), lean: lerp(0, -0.12, j), head: lerp(0.02, -0.16, look) + 0.1 * j,
      armR: j > 0.05 ? { x: 0.5, y: 1.45, bend: 1 } : { hang: 0.12 }, armL: j > 0.05 ? { x: -0.5, y: 1.5, bend: -1 } : look > 0.5 ? { x: -0.4, y: 1.5, bend: -1 } : { hang: -0.12 },
      legs: hop > 0.05 ? { L: { x: -0.12, y: 0.1 * hop }, R: { x: 0.14, y: 0.16 * hop } } : null,
      mouth: j > 0.05 ? 'open' : look > 0.5 ? 'o' : 'smile', blink: false });
  }, (t) => (t > 16.3 ? 1 : 0));

  const shots = [
    {
      name: 'place 4 (shot 4): the modern ramp — along the tape to the pier, up the crack to the chunk as it drops, down to the worker',
      from: 15.07, to: 18.63,
      T: [15.07, 16.60, 17.50, 18.63],
      pos: [[-1.3, 1.7, 6.4], [-0.3, 1.85, 7.2], [0.5, 1.9, 7.6], [0.95, 1.9, 7.5]],
      look: [[-0.6, 2.3, 1.0], [0.0, 2.9, 1.2], [0.5, 3.0, 1.4], [0.95, 2.5, 1.6]],
      focus: [5.4, 5.8, 5.6, 5.0], K: [6, 6, 6, 6], light: OVERCAST, shadow: 18, fogD: [30, 140],
    },
  ];
  return { g: RAMP, update, shots };
}
