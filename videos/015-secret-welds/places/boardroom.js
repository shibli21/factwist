// 015, the bank's boardroom: CITICORP. Built round its own origin (scene.js places it), as before; camera positions are local.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex,
  Batch, boxMesh, building, canopyTree, stoneTex, edgeLines,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import {
  TAU, clamp01, smooth, lerp, pop, V3, show, TM, _tc, once, indexed, basicLabel, paintLabel, makeTag, speckTex, paveTex, towerTex, windowTex, skyTex, clockTex, glowTex, addMat, maskTex, spiralTex, COAST, mapTex, cityMapTex, calendarTex, sheetTex, sketchTex, padTex, shutterTex, wedgeGeo, addTower, sparkA, sparkB, makeSparks, runSparks, officeDesk, pendant, addMask, handItem, people,
} from './props.js';

const { W } = timing;
const BOARD = { key: '#e6eeff', keyI: 1.9, sky: '#dfeaff', gnd: '#7484a0', hemiI: 1.5, fog: '#cbd9e2', dome: '#b9cfee' };

export function buildBoardroom() {
  const g = new THREE.Group();
  const chars = [], anims = [];
  const regChar = (pl, c, x, y, z, baseYaw = 0, fn = null, holder = null) => {
    c.g.position.set(x, y, z);
    (holder || pl).add(c.g);
    chars.push({ c, baseYaw, fn, parent: pl });
    return c;
  };
  const camV = new THREE.Vector3();
  const { engHappy, engCalm, engWide, engStern, welderA, welderB, pedSets, studentSet, bankerSets, fcWide, fcHappy } = people();

  // =============================================================================
  // 4. THE BOARDROOM (x = 300)
  // =============================================================================
  const BR = g; BR.name = 'boardroom';
  const brPad = new THREE.Group();
  {
    const S = new Batch();
    const panel = toonMap(woodTex('#7a5a44', 4, 1, [4, 1])), upper = toon('#cdd9ec');
    S.box(toonMap(speckTex('#4a5f8a', 9, [5, 5])), 8.6, 0.2, 8.6, 0, -0.1, 0.4, { noEdge: true });
    S.box(upper, 8.6, 4.4, 0.3, 0, 2.2, -3.75, { noEdge: true });
    S.box(panel, 8.6, 1.3, 0.08, 0, 0.65, -3.57, { noEdge: true });
    for (const sx of [-4.25, 4.25]) { S.box(upper, 0.3, 4.4, 8.6, sx, 2.2, 0.4, { noEdge: true }); S.box(panel, 0.08, 1.3, 8.6, sx * 0.975, 0.65, 0.4, { noEdge: true }); }
    S.box(toon('#eef2f8'), 8.6, 0.2, 8.6, 0, 4.4, 0.4, { noEdge: true });
    for (const z of [-1.6, 1.0]) S.box(toon('#b9c6dc'), 8.6, 0.24, 0.3, 0, 4.2, z, { noEdge: true });
    BR.add(S.build({ cast: false }));
    const B = new Batch();
    const tableW = toonMap(woodTex('#8a5a3c', 5, 2));
    B.box(tableW, 2.9, 0.08, 1.0, 1.15, 0.78, -2.0, { hull: 0.02 });
    B.box(toonMap(woodTex('#6a4630', 4, 1)), 2.6, 0.72, 0.06, 1.15, 0.38, -1.58, { hull: 0.015 });
    for (const dx of [-1.35, 1.35]) B.box(toonMap(woodTex('#6a4630', 4, 1)), 0.1, 0.74, 0.86, 1.15 + dx, 0.37, -2.0, { hull: 0.015 });
    for (const x of [0.4, 1.15, 1.9]) { B.box('#8a3c34', 0.6, 1.5, 0.1, x, 0.85, -3.1, { hull: 0.015 }); B.box('#fbf6e6', 0.26, 0.012, 0.34, x, 0.826, -2.2, { ry: (x - 1) * 0.2, noEdge: true }); }
    B.cyl('#a8dcec', 0.07, 0.09, 0.24, 2.3, 0.94, -1.85, { seg: 10, hull: 0.008 });
    // the sign
    B.box(flat(INK), 3.0, 0.78, 0.06, 1.15, 3.1, -3.56, { noEdge: true });
    B.plane(paintLabel(['CITICORP'], { w: 1000, h: 250, bg: '#274a8a', fg: '#fff6e6' }), 2.88, 0.66, 1.15, 3.1, -3.52);
    // framed picture, tall window with curtains, pendants
    B.box(flat(INK), 1.1, 1.4, 0.05, -2.2, 2.4, -3.56, { noEdge: true });
    B.plane(new THREE.MeshBasicMaterial({ map: skyTex(false) }), 1.0, 1.3, -2.2, 2.4, -3.52);
    for (const dx of [-0.75, 0.75]) B.box('#274a8a', 0.4, 3.2, 0.12, -2.2 + dx, 2.3, -3.45, { hull: 0.015, noEdge: true });
    pendant(B, 0.5, 3.3, -2.0, '#274a8a', 4.3); pendant(B, 1.8, 3.3, -2.0, '#274a8a', 4.3);
    B.cyl('#8a5a3c', 0.3, 0.26, 0.5, -3.2, 0.25, -2.9, { seg: 12, hull: 0.015 });
    BR.add(B.build());
    canopyTree(BR, new Batch(), 0, 0, 0, {}); // (unused crown guard removed below)
    BR.remove(BR.children[BR.children.length - 1]);
    const pb = new Batch();
    pb.box('#8a6a3c', 0.3, 0.02, 0.4, 0, 0, 0, { noEdge: true });
    pb.plane(new THREE.MeshBasicMaterial({ map: padTex() }), 0.28, 0.38, 0, 0.012, 0, { rx: -Math.PI / 2 });
    brPad.add(pb.build());
    BR.add(brPad);
  }
  const engB = regChar(BR, makeCharacter(engStern), -1.0, 0, -1.5, 0.9, (t) => {
    const give = smooth((t - W.told + 0.35) / 0.35), back = smooth((t - W.told - 0.25) / 0.4);
    engB.pose({ hip: 0.008 * Math.sin(t * 2.3), lean: -0.1 * give * (1 - back), head: lerp(0.1, -0.06, give),
      armR: { x: lerp(0.3, 0.6, give * (1 - back)), y: lerp(1.05, 0.95, give), bend: 1 }, armL: { hang: -0.1 }, mouth: t > W.instead ? 'open' : 'o', blink: Math.abs((t % 2.4) - 0.8) < 0.07 });
  });
  const bankers = [0.4, 1.15, 1.9].map((x, i) => {
    const c = regChar(BR, makeCharacter(bankerSets[i]), x, 0, -2.75, -0.9, (t) => {
      const inn = smooth((t - W.bank + 0.2 - i * 0.08) / 0.4);
      c.pose({ hip: 0.006 * Math.sin(t * 2.1 + i), lean: 0.14 * inn, head: 0.1 * inn + 0.03 * Math.sin(t * 1.5 + i), armR: { x: 0.25, y: lerp(0.95, 1.0, inn), bend: 1 }, armL: { x: -0.3, y: 0.95, bend: -1 }, mouth: inn > 0.5 ? 'o' : 'smile', blink: Math.abs((t % 2.9) - 1.0 - i * 0.4) < 0.07 });
    });
    return c;
  });
  anims.push((t) => {
    const u = smooth((t - W.told + 0.3) / 0.3);
    // from his hand to the table, landing on "told"
    brPad.position.set(lerp(-0.68, 0.1, u), lerp(1.08, 0.835, u * u), lerp(-1.45, -1.9, u));
    brPad.rotation.set(lerp(1.2, 0, u), 0.3, 0);
  });

  // ---- the camera (positions local to this place)
  const shots = [

    {
      name: 'place 4 (shot 8): close on the engineer, pull back and round as he lays the pad before the bankers under the CITICORP sign',
      from: 33.36, to: 36.73,
      T: [33.36, 34.70, 35.80, 36.73],
      pos: [[0.3, 1.5, -0.4], [-0.3, 1.65, 1.3], [-0.4, 1.8, 2.0], [-0.4, 1.8, 1.7]],
      look: [[-1.0, 1.45, -1.5], [0.3, 1.65, -2.6], [0.38, 1.72, -3.0], [0.4, 1.76, -3.0]],
      focus: [1.8, 3.0, 4.2, 4.0], K: [5, 5, 6, 6], light: BOARD, shadow: 12, fogD: [30, 90],
    },
  ];

  function update(t, camPos) {
    camV.copy(camPos);
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn } of chars) {
      if (fn) fn(t);
      if (c.g.visible) c.face(camV, baseYaw);
    }
  }
  return { g, update, shots };
}
