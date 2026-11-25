// 012, place: the Pantheon from the square. Built in its own coordinates; scene.js puts it at x = 100; moved unchanged from the old scene.js.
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

const GOLDEN = { key: '#ffd08a', keyI: 2.2, sky: '#ffe2bc', gnd: '#b08a6a', hemiI: 1.4, fog: '#f6dcb4', dome: '#ffdcae' };

export function buildPantheon(S) {
  const { builderSets, foremanSet, scholarSet, masonSet, touristSets, workerSets, sciSets, resSets, asstSets, lumpy, plainConc, brick } = S;
  // =============================================================================
  // THE PANTHEON (x = 100)
  // =============================================================================
  const { p: PAN, regChar, multi, blink, anims, update } = makePlace('pantheon');
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 150), toonMap(stoneTex('#dccba8', 2, [50, 38])));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -15); ground.receiveShadow = true;
    PAN.add(ground);
    const B = new Batch();
    const marble = toon('#efe6d0'), granite = toon('#c9c0b4'), brickW = toonMap(romanBrickTex('#d09a6c'));
    const RZ = -17.5;
    // porch: steps, columns, entablature, pediment
    for (let i = 0; i < 3; i++) B.box(marble, 14.2 - i * 0.5, 0.17, 7.4 - i * 0.5, 0, 0.085 + i * 0.17, -6.0, { hull: 0.02 });
    const colX = [...Array(8)].map((_, i) => (i - 3.5) * 1.66);
    for (const [xs, z] of [[colX, -3.5], [[colX[0], colX[2], colX[5], colX[7]], -5.6], [[colX[0], colX[2], colX[5], colX[7]], -7.6]]) {
      for (const x of xs) {
        B.box(marble, 0.98, 0.22, 0.98, x, 0.62, z, { hull: 0.015 });
        B.cyl(granite, 0.36, 0.43, 5.5, x, 3.48, z, { seg: 12, hull: 0.03 });
        B.box(marble, 1.02, 0.34, 1.02, x, 6.4, z, { hull: 0.015 });
      }
    }
    B.box(marble, 13.4, 0.95, 6.4, 0, 7.045, -6.1, { hull: 0.03 });
    {
      const s = new THREE.Shape();
      s.moveTo(-7.0, 0); s.lineTo(7.0, 0); s.lineTo(0, 2.6); s.closePath();
      const geo = indexed(new THREE.ExtrudeGeometry(s, { depth: 6.6, bevelEnabled: false }));
      const m = TM(0, 7.52, -9.4);
      B.edge(geo, m, 30); B.add(geo, marble, m);
      const s2 = new THREE.Shape();
      s2.moveTo(-5.6, 0); s2.lineTo(5.6, 0); s2.lineTo(0, 2.05); s2.closePath();
      B.add(new THREE.ShapeGeometry(s2), toon('#d9cdb4'), TM(0, 7.7, -2.78));
    }
    B.box(brickW, 11.6, 10.4, 3.2, 0, 5.2, -10.2, { hull: 0.04 });
    // rotunda and dome
    B.cyl(brickW, 8.0, 8.0, 7.6, 0, 3.8, RZ, { seg: 40, hull: 0.05, noEdge: true });
    for (const y of [3.7, 7.6]) B.cyl(marble, 8.22, 8.22, 0.32, 0, y, RZ, { seg: 40, noEdge: true });
    [8.35, 7.95, 7.6, 7.3].forEach((r, k) => B.cyl('#b4b7ba', r, r + 0.12, 0.5, 0, 8.0 + k * 0.5, RZ, { seg: 40, hull: 0.03, noEdge: true }));
    const dM = TM(0, 9.5, RZ, { sx: 1, sy: 0.78, sz: 1 });
    B.add(new THREE.SphereGeometry(7.2, 44, 12, 0, TAU, 0.19, Math.PI / 2 - 0.19), toonMap(concTex('dome', { base: '#b6b8ba', agg: 40, seed: 12 })), dM.clone());
    B.add(new THREE.SphereGeometry(7.3, 44, 12, 0, TAU, 0.19, Math.PI / 2 - 0.19), hullMat, dM.clone());
    const oy = 9.5 + 7.2 * 0.78 * Math.cos(0.19);
    B.add(new THREE.CircleGeometry(1.37, 28), flat('#33293a'), TM(0, oy - 0.06, RZ, { rx: -Math.PI / 2 }));
    B.add(new THREE.TorusGeometry(1.42, 0.13, 8, 28), toon('#cfd1d2'), TM(0, oy + 0.02, RZ, { rx: Math.PI / 2 }));
    // lamp posts and far hills
    for (const x of [-8.6, 8.6]) lampPost(B, x, 0, 1.5, 3.6);
    for (const [dx, dz, r] of [[-70, -110, 50], [-10, -120, 60], [60, -110, 52]]) B.sph('#d9c9a0', r, dx, -r * 0.8, dz, { ws: 16, hs: 9 });
    PAN.add(B.build());
    // the houses round the square
    for (const [x, z, ry, seed, col, fl] of [[-16.5, 1.5, Math.PI / 2, 5, '#e3a45c', 3], [16.5, 1.5, -Math.PI / 2, 6, '#e8b96e', 3], [-18.5, -13, Math.PI / 2, 7, '#d98e5a', 4], [18.5, -13, -Math.PI / 2, 8, '#e3a45c', 4]]) {
      const h = building({ W: 11, D: 10, floors: fl, brick: col, trim: '#f6e6c4', seed, roof: false, doorColor: '#5a7a66' });
      h.position.set(x, 0, z); h.rotation.y = ry;
      PAN.add(h);
    }
    // the city behind the rotunda, seen when the camera comes over the dome
    for (const [x, z, seed, col, fl] of [[-21, -36, 15, '#e8b96e', 4], [-8, -40, 16, '#d98e5a', 5], [5, -38, 17, '#e3a45c', 4], [18, -41, 18, '#ecc98a', 5], [31, -35, 19, '#d98e5a', 4], [-33, -42, 20, '#e3a45c', 5]]) {
      const h = building({ W: 12, D: 10, floors: fl, brick: col, trim: '#f6e6c4', seed, roof: false, doorColor: '#5a7a66' });
      h.position.set(x, 0, z);
      PAN.add(h);
    }
    const sign = plaque(['PANTHEON'], 7.4, 0.72, { bg: '#f3e8cc', frame: '#8a7458', border: false, pad: 0.1 });
    sign.position.set(0, 7.045, -2.86);
    PAN.add(sign);
  }
  [[-0.85, 2.0, 0, 0.15], [0.75, 2.3, 1, -0.15], [3.7, -0.6, 2, -0.3], [-3.9, -0.4, 3, 0.3], [5.6, 1.6, 0, -0.4], [-6.0, 2.6, 2, 0.4], [1.9, -1.7, 3, 0]].forEach(([x, z, k, yaw], i) => {
    regChar(PAN, touristSets[k], x, 0, z, yaw, (t, c) => {
      const pt = i === 1 ? smooth((t - 5.4) / 0.4) : 0;
      c.pose({ hip: 0.008 * Math.sin(t * 2.3 + i), head: (i % 2 ? 0.14 : -0.14) + 0.03 * Math.sin(t * 1.2 + i), lean: i % 2 ? -0.04 : 0.04,
        armR: i === 1 ? { x: lerp(0.3, 0.5, pt), y: lerp(0.9, 1.6, pt), bend: 1 } : { hang: 0.12 }, armL: i === 0 ? { x: -0.3, y: 1.12, bend: -1 } : { hang: -0.12 },
        mouth: i % 3 === 1 ? 'o' : 'smile', blink: blink(t + i, 2.8, 1.2) });
    });
  });

  const shots = [
    {
      name: 'place 2 (shot 2): from the visitors at the porch, back to read PANTHEON, then up and over the dome to its round hole',
      from: 4.88, to: 12.47,
      T: [4.88, 6.30, 8.00, 9.90, 11.40, 12.47],
      pos: [[1.2, 1.5, 6.0], [0.8, 2.2, 8.5], [0.3, 4.5, 10.5], [3.5, 13.5, 3.0], [3.0, 20.0, -5.5], [2.4, 21.5, -8.0]],
      look: [[0, 2.6, 0], [0, 4.5, -3], [0, 6.6, -3.5], [0, 10.5, -17.5], [0, 13.0, -17.5], [0, 14.0, -17.5]],
      focus: [5.0, 9.0, 13.5, 20.0, 14.0, 12.0], K: [7, 7, 7, 7, 7, 7], light: GOLDEN, shadow: 26, fogD: [50, 210],
    },
  ];
  return { g: PAN, update, shots };
}
