// 012, place: inside the dome, the year counter. Built in its own coordinates; scene.js puts it at x = 170; moved unchanged from the old scene.js.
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

const DOME_IN = { key: '#ffdca0', keyI: 1.7, sky: '#ffe9c8', gnd: '#9a7654', hemiI: 1.55, fog: '#ead2a8', dome: '#fff0d2' };

export function buildDome(S) {
  const { builderSets, foremanSet, scholarSet, masonSet, touristSets, workerSets, sciSets, resSets, asstSets, lumpy, plainConc, brick } = S;
  // =============================================================================
  // INSIDE THE DOME (x = 170)
  // =============================================================================
  const { p: DIN, regChar, multi, blink, anims, update } = makePlace('dome-inside');
  const counterMats = ['100', '400', '700', '1,000', '1,300', '1,500', '1,700', '1,800', '1,850', '1,900'].map((n) => signMat([n, 'YEARS'], { w: 1024, h: 500, bg: '#e9dcc0', fg: INK, pad: 0.1 }));
  let counterFace = null;
  {
    const B = new Batch();
    const wallT = once('pwall', () => tex(2048, 512, (c, w, h) => {
      c.fillStyle = '#ead9b4'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#c99f72'; c.fillRect(0, h * 0.36, w, h * 0.07); c.fillRect(0, 0, w, h * 0.05);
      const cols = ['#b5604c', '#e3b85a', '#8fae84', '#d9c9a6'];
      for (let i = 0; i < 32; i++) {
        const x = (i / 32) * w, pw = w / 32;
        c.fillStyle = '#f6ecd2'; c.fillRect(x + 4, h * 0.05, 12, h * 0.31); c.fillRect(x + 4, h * 0.43, 12, h * 0.57);
        c.fillStyle = cols[i % 4]; c.fillRect(x + 22, h * 0.1, pw - 28, h * 0.22);
        c.fillStyle = cols[(i + 2) % 4]; c.fillRect(x + 22, h * 0.5, pw - 28, h * 0.4);
        c.strokeStyle = 'rgba(43,35,44,0.45)'; c.lineWidth = 3; c.strokeRect(x + 22, h * 0.1, pw - 28, h * 0.22); c.strokeRect(x + 22, h * 0.5, pw - 28, h * 0.4);
      }
    }));
    const coffT = once('coff', () => tex(2048, 1024, (c, w, h) => {
      c.fillStyle = '#d6ccb8'; c.fillRect(0, 0, w, h);
      const n = 28, cw = w / n;
      for (let j = 0; j < 5; j++) {
        const y0 = h * (0.2 + j * 0.16), ch = h * 0.13;
        for (let i = 0; i < n; i++) {
          c.fillStyle = '#a79c8a'; c.fillRect(i * cw + cw * 0.12, y0, cw * 0.76, ch);
          c.fillStyle = '#8d8274'; c.fillRect(i * cw + cw * 0.24, y0 + ch * 0.16, cw * 0.52, ch * 0.68);
          c.strokeStyle = 'rgba(43,35,44,0.5)'; c.lineWidth = 3; c.strokeRect(i * cw + cw * 0.12, y0, cw * 0.76, ch);
        }
      }
    }));
    B.add(new THREE.CylinderGeometry(8, 8, 7.5, 48, 1, true), toonMap(wallT, { side: THREE.BackSide }), TM(0, 3.75, 0));
    B.add(new THREE.SphereGeometry(8, 48, 14, 0, TAU, 0.2, Math.PI / 2 - 0.2), toonMap(coffT, { side: THREE.BackSide }), TM(0, 7.5, 0));
    B.add(new THREE.TorusGeometry(1.6, 0.14, 8, 28), toon('#efe6d0'), TM(0, 7.5 + 8 * Math.cos(0.2), 0, { rx: Math.PI / 2 }));
    B.add(new THREE.CircleGeometry(8, 48), toonMap(tileTex('#e6d6b4', '#c98f6a', 8, 'pfloor')), TM(0, 0, 0, { rx: -Math.PI / 2 }));
    // the niche that holds the counter
    const marble = toon('#efe6d0');
    for (const dx of [-2.35, 2.35]) { B.cyl('#c98f6a', 0.26, 0.3, 5.2, 0.6 + dx, 2.9, -7.2, { seg: 12, hull: 0.03 }); B.box(marble, 0.8, 0.3, 0.8, 0.6 + dx, 0.15, -7.2, { hull: 0.02 }); B.box(marble, 0.8, 0.3, 0.8, 0.6 + dx, 5.65, -7.2, { hull: 0.02 }); }
    B.box(marble, 5.8, 0.5, 1.0, 0.6, 6.05, -7.25, { hull: 0.03 });
    B.box(toon('#cdbfa6'), 4.0, 2.2, 0.3, 0.6, 4.2, -7.6, { hull: 0.04 });
    B.box(marble, 4.4, 0.9, 0.9, 0.6, 0.45, -7.3, { hull: 0.03 });
    DIN.add(B.build({ cast: false }));
    counterFace = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.76), counterMats[0]);
    counterFace.position.set(0.6, 4.2, -7.44);
    DIN.add(counterFace);
    // the beam of sun from the round hole, and its pool on the floor
    const top = V3(0, 15.2, 0), foot = V3(-3.4, 0.03, 0.6), dir = foot.clone().sub(top);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.2, dir.length(), 24, 1, true), glass('#fff1c0', 0.3));
    beam.position.copy(top).addScaledVector(dir, 0.5);
    beam.quaternion.setFromUnitVectors(V3(0, -1, 0), dir.clone().normalize());
    const pool = new THREE.Mesh(new THREE.CircleGeometry(2.25, 28), glass('#fff6d2', 0.6));
    pool.rotation.x = -Math.PI / 2; pool.position.set(foot.x, 0.03, foot.z); pool.scale.set(1.15, 1, 1);
    DIN.add(beam, pool);
  }
  anims.push((t) => {
    const u = clamp01((t - 12.55) / (W.y1900 + 0.3 - 12.55));
    counterFace.material = counterMats[Math.min(counterMats.length - 1, Math.floor(u * (counterMats.length - 0.001)))];
    const k = t - (W.y1900 + 0.3);
    counterFace.scale.setScalar(k > 0 ? 1 + 0.08 * Math.exp(-k * 5) * Math.cos(k * 16) : 1);
  });
  [[-0.55, -6.1, 1, 0.15], [1.8, -6.2, 0, -0.15], [-4.6, -3.6, 2, 0.3]].forEach(([x, z, k, yaw], i) => regChar(DIN, touristSets[k], x, 0, z, yaw, (t, c) => {
    c.pose({ hip: 0.008 * Math.sin(t * 2.2 + i), head: i ? 0.16 : -0.16, lean: i ? -0.03 : 0.03,
      armR: i === 0 ? { x: 0.52, y: 1.62, bend: 1 } : { hang: 0.12 }, armL: i === 1 ? { x: -0.5, y: 1.55, bend: -1 } : { hang: -0.12 }, mouth: 'o', blink: blink(t + i, 2.4, 1.0) });
  }));

  const shots = [
    {
      name: 'place 3 (shot 3): inside — down the beam of sun from the round hole to the stone year counter',
      from: 12.47, to: 15.07,
      T: [12.47, 13.50, 15.07],
      pos: [[1.2, 1.6, 4.6], [1.0, 1.9, 2.4], [0.7, 2.3, -0.8]],
      look: [[-0.6, 9.5, -1.5], [0.3, 5.6, -6.5], [0.6, 4.0, -7.6]],
      focus: [9.0, 9.0, 6.8], K: [5, 5, 5], light: DOME_IN, shadow: 14, fogD: [40, 120],
    },
  ];
  return { g: DIN, update, shots };
}
