// 012, place: the ruin field. Built in its own coordinates; scene.js puts it at x = 320; moved unchanged from the old scene.js.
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

const MORNING = { key: '#fff0dc', keyI: 1.95, sky: '#d6ecff', gnd: '#b9b08a', hemiI: 1.6, fog: '#e4f0f4', dome: '#eaf5ff' };

export function buildRuins(S) {
  const { builderSets, foremanSet, scholarSet, masonSet, touristSets, workerSets, sciSets, resSets, asstSets, lumpy, plainConc, brick } = S;
  // =============================================================================
  // THE RUIN FIELD (x = 320)
  // =============================================================================
  const { p: RUIN, regChar, multi, blink, anims, update } = makePlace('ruins');
  const RW = [ // x, z (front face), w, h, depth, stamp y, stamp width, seed
    { x: -1.35, z: 0.5, w: 2.7, h: 2.75, d: 0.7, sy: 1.85, sw: 1.55, seed: 3 },
    { x: 1.05, z: -2.25, w: 3.3, h: 3.5, d: 0.8, sy: 2.3, sw: 2.0, seed: 5 },
    { x: -0.7, z: -5.75, w: 5.0, h: 5.0, d: 0.9, sy: 3.45, sw: 2.7, seed: 9 },
  ];
  const stamps = [];
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 140), toonMap(meadowTex('#7fb552', 7, [22, 14])));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -10); ground.receiveShadow = true;
    RUIN.add(ground);
    const B = new Batch();
    for (const [dx, dz, r] of [[-70, -95, 48], [-15, -104, 56], [45, -98, 50]]) B.sph('#b9d3a6', r, dx, -r * 0.78, dz, { ws: 16, hs: 9 });
    for (const [dx, dz, r] of [[-45, -60, 30], [20, -64, 34]]) B.sph('#98c47c', r, dx, -r * 0.74, dz, { ws: 16, hs: 9 });
    RW.forEach((q, k) => {
      const pts = jagged(q.w, q.h, q.seed, 6 + k);
      shapeWall(B, lumpy, pts, q.d, q.x, q.z, k === 2 ? [{ x: 1.55, y: 0.5, w: 1.1, h: 1.5 }] : []);
      // what is left of the brick facing, and fallen blocks
      for (let i = 0; i < 2 + k; i++) tbox(B, brick, q.w * (0.5 - i * 0.12), 0.34, 0.12, q.x - q.w / 2 + (q.w * (0.5 - i * 0.12)) / 2, 0.17 + i * 0.34, q.z + 0.06, 1, { hull: 0.015, uo: i * 0.4 });
      const r = rng(q.seed * 7);
      let n = 0;
      while (n < 12 + k * 6) {
        const x = (r() - 0.5) * (q.w - 0.3), y = 0.3 + r() * (q.h * 0.56 - 0.3);
        if (Math.abs(y - q.sy) < 0.38 && Math.abs(x) < q.sw / 2 + 0.1) continue;
        if (k === 2 && Math.abs(x - 1.55) < 0.7 && y < 2.7) continue;
        if (y < 0.34 * (2 + k) && x < 0.1) continue;
        addLump(B, q.x + x, y, q.z, (0.035 + r() * 0.03) * (1 + k * 0.35));
        n++;
      }
      for (let i = 0; i < 3; i++) B.sph('#a5a29a', 0.16 + r() * 0.14, q.x + (r() - 0.5) * (q.w + 1.2), 0.1, q.z + 0.5 + r() * 0.6, { sx: 1.3, sy: 0.7, sz: 1, hull: 0.02 });
    });
    // broken columns and a far wall
    for (const [x, z, h] of [[3.6, -4.2, 2.6], [-3.9, -3.4, 1.5], [4.4, -7.6, 4.2], [-4.6, -8.2, 3.4], [3.2, 0.2, 0.7]]) {
      B.cyl('#e3dccb', 0.3, 0.34, h, x, h / 2, z, { seg: 12, hull: 0.03 });
      B.box('#e3dccb', 0.86, 0.2, 0.86, x, 0.1, z, { hull: 0.02 });
    }
    B.cyl('#e3dccb', 0.3, 0.3, 1.6, -3.2, 0.3, 1.3, { rz: Math.PI / 2, ry: 0.5, seg: 12, hull: 0.03 });
    shapeWall(B, plainConc, jagged(9, 4.2, 31, 9), 0.9, 7.5, -12, [{ x: -1.5, y: 0.5, w: 1.6, h: 1.8 }, { x: 1.5, y: 0.5, w: 1.6, h: 1.8 }]);
    shapeWall(B, plainConc, jagged(6, 3.4, 37, 7), 0.9, -9.5, -11);
    for (const [x, z, h] of [[-7, -9, 7.4], [8.8, -6, 6.8], [-11, -14, 8]]) {
      B.cyl('#7a5a40', 0.12, 0.16, 1.0, x, 0.5, z, { seg: 7, hull: 0.02 });
      B.cyl('#2f6b45', 0.04, 0.95, h, x, 1.0 + h / 2, z, { seg: 9, hull: 0.04, noEdge: true });
    }
    for (const [x, z, s, h] of [[-5.6, -11, 71, 6.4], [3.4, -12.5, 72, 7.2], [10, -10, 73, 6], [-13, -7, 74, 5.6]]) canopyTree(RUIN, B, x, 0, z, { h, seed: s, leanX: ((s % 3) - 1) * 0.5, canopyScale: 4.6 });
    RUIN.add(B.build());
    foregroundCanopy(RUIN, -0.6, 7.0, 0.6, { scale: 5.2, seed: 81 });
    foregroundCanopy(RUIN, -3.6, 4.4, 2.2, { scale: 2.6, seed: 82, ry: 0.3 });
    RW.forEach((q, k) => {
      const s = plaque(['POOR MIXING'], q.sw, q.sw * 0.3, { bg: '#fff3e6', fg: '#d8312a', frame: '#d8312a', pad: 0.16 });
      s.position.set(q.x + (k === 2 ? -0.75 : 0), q.sy, q.z + 0.05);
      s.rotation.z = [-0.1, 0.08, -0.06][k];
      RUIN.add(s);
      stamps.push(s);
    });
  }
  anims.push((t) => stamps.forEach((s, k) => {
    const u = clamp01((t - [W.blamed, W.lazy, W.mixing][k] + 0.06) / 0.14);
    s.visible = u > 0;
    s.scale.setScalar(u >= 1 ? 1 + 0.06 * Math.exp(-(t - [W.blamed, W.lazy, W.mixing][k]) * 9) : lerp(2.2, 1, u));
  }));
  const clipboard = (c, x = -0.3) => {
    const cl = new THREE.Group(), b = new Batch();
    b.box(toonMap(woodTex('#b98a54', 3, 1)), 0.26, 0.34, 0.02, 0, 0, 0, { hull: 0.012 });
    b.box('#fbf6e6', 0.22, 0.28, 0.012, 0, -0.01, 0.012, { noEdge: true });
    b.box('#8a8f92', 0.1, 0.035, 0.03, 0, 0.16, 0.012, { noEdge: true });
    cl.add(b.build({ cast: false }));
    cl.position.set(x, 0.95, 0.05); cl.rotation.z = x < 0 ? 0.12 : -0.12;
    c.body.add(cl);
  };
  [[0.5, 0.95, -0.25], [2.25, -1.3, -0.2], [2.45, -5.2, -0.2]].forEach(([x, z, yaw], k) => {
    const at = [W.blamed, W.lazy, W.mixing][k];
    const c = regChar(RUIN, sciSets[k], x, 0, z, yaw, (t, cc) => {
      const pt = smooth((t - at + 0.3) / 0.25), write = Math.sin(t * 11 + k) * 0.03 * (1 - pt), shake = t > at ? Math.sin((t - at) * 14) * 0.08 * Math.exp(-(t - at) * 2) : 0;
      const side = k === 1 ? 1 : -1; // which way the wall is
      cc.pose({ hip: 0.008 * Math.sin(t * 2.3 + k), lean: -0.04 * side, head: 0.1 * side * (1 - pt) + shake,
        armR: side > 0 ? { x: lerp(0.1 + write, 0.6, pt), y: lerp(1.0 + Math.abs(write), 1.45, pt), bend: 1 } : { x: 0.26, y: 0.95, bend: 1 },
        armL: side < 0 ? { x: lerp(-0.1 - write, -0.6, pt), y: lerp(1.0 + Math.abs(write), 1.45, pt), bend: -1 } : { x: -0.26, y: 0.95, bend: -1 },
        mouth: pt > 0.5 ? 'open' : 'smile', blink: blink(t + k, 2.7, 1.1) });
    });
    clipboard(c, k === 1 ? -0.28 : 0.28);
  });

  const shots = [
    {
      name: 'place 6 (shot 7): the ruin field — past the first wall and its lumps, up to see all three as POOR MIXING lands on each',
      from: 29.68, to: 34.29,
      T: [29.68, 31.00, 32.40, 33.40, 34.29],
      pos: [[-4.2, 1.6, 3.8], [-2.6, 1.7, 3.6], [0.3, 2.5, 4.0], [0.0, 3.2, 5.6], [-0.3, 3.0, 5.0]],
      look: [[-1.5, 1.5, 0.5], [-0.9, 1.6, 0.3], [0.4, 1.9, -2.6], [-0.2, 2.1, -2.2], [-0.3, 2.2, -2.2]],
      focus: [4.0, 3.6, 6.0, 8.0, 8.4], K: [7, 7, 7, 7, 7], light: MORNING, shadow: 20, fogD: [30, 150],
    },
  ];
  return { g: RUIN, update, shots };
}
