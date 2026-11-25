// 015, the night office floor: the plywood box round a steel joint, the 8 PM clock, the welders. Built round its own origin (scene.js places it), as before; camera positions are local.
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
const NIGHTFLOOR = { key: '#a9c4ff', keyI: 1.5, sky: '#7f9be0', gnd: '#2a3560', hemiI: 1.35, fog: '#1c2a52', dome: '#2c4070' };

export function buildNightFloor() {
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
  // 1. NIGHT OFFICE FLOOR (x = 0)
  // =============================================================================
  const NF = g; NF.name = 'nightfloor';
  const boxGlow = new THREE.MeshBasicMaterial({ color: '#cfe6ff' });
  const halos = [];
  {
    const S = new Batch(); // the room shell casts no shadow, so the key light reaches inside
    S.box(toonMap(speckTex('#45609c', 3, [7, 5])), 14.6, 0.2, 10.6, 0, -0.1, 0, { noEdge: true });
    S.box(toon('#b4c2e0'), 14.6, 0.2, 10.6, 0, 3.55, 0, { noEdge: true });
    const wallM = toon('#93a8d6');
    for (const sx of [-7.15, 7.15]) S.box(wallM, 0.3, 3.7, 10.6, sx, 1.75, 0, { noEdge: true });
    S.box(wallM, 14.6, 1.0, 0.3, 0, 0.5, -5.15, { noEdge: true });
    S.box(wallM, 14.6, 0.8, 0.3, 0, 3.1, -5.15, { noEdge: true });
    for (let x = -7; x <= 7.01; x += 2.33) S.box(toon('#7f92c4'), 0.22, 1.8, 0.36, x, 1.85, -5.13, { noEdge: true });
    S.plane(new THREE.MeshBasicMaterial({ map: skyTex(true) }), 18, 5.6, 0, 2.3, -6.6);
    for (const x of [-5, -2.5, 0, 2.5, 5]) for (const z of [-3.2, -0.6, 2]) S.box(flat('#7f93c8'), 1.3, 0.04, 0.5, x, 3.43, z, { noEdge: true });
    NF.add(S.build({ cast: false }));

    const B = new Batch();
    const pier = toon('#7f8fb8'), ply = toonMap(woodTex('#dcb878', 7, 2)), batten = toonMap(woodTex('#c79a58', 9, 1));
    // pier with the clock
    B.box(pier, 1.2, 3.45, 0.5, -3.2, 1.725, -3.6, { hull: 0.02 });
    B.cyl('#2f3a52', 0.46, 0.46, 0.07, -3.2, 2.45, -3.32, { rx: Math.PI / 2, seg: 26, hull: 0.015, noEdge: true });
    B.add(new THREE.CircleGeometry(0.41, 30), new THREE.MeshBasicMaterial({ map: clockTex() }), TM(-3.2, 2.45, -3.275));
    B.box(flat(INK), 0.8, 0.31, 0.03, -3.2, 1.76, -3.335, { noEdge: true });
    B.plane(basicLabel(['8 PM'], { w: 600, h: 220, bg: '#f5be32' }), 0.74, 0.25, -3.2, 1.76, -3.31);
    // empty desks
    let sd = 1;
    for (const [x, z] of [[-5.3, -1.5], [-3.3, -1.5], [-5.3, 0.7], [-3.3, 0.7], [4.9, 0.4], [5.3, -2.0], [-6.0, -3.6]]) officeDesk(B, x, z, sd++);
    // the plywood box round the steel joint (door in its left side)
    const BXc = 2.0, BZc = -2.9;
    B.box(toon('#8f9fc4'), 0.5, 3.45, 0.5, BXc, 1.725, BZc, { noEdge: true }); // the steel column it hides, seen above the box
    for (const [x0, x1] of [[0.8, 1.985], [2.015, 3.2]]) B.box(ply, x1 - x0, 2.62, 0.05, (x0 + x1) / 2, 1.39, -1.8, { hull: 0.012 });
    B.box(ply, 0.05, 2.62, 2.2, 3.2, 1.39, BZc, { hull: 0.012 });
    B.box(ply, 2.4, 2.62, 0.05, BXc, 1.39, -4.0, { hull: 0.012 });
    B.box(ply, 0.05, 2.62, 0.6, 0.8, 1.39, -3.7, { hull: 0.012 });
    B.box(ply, 0.05, 2.62, 0.6, 0.8, 1.39, -2.1, { hull: 0.012 });
    B.box(ply, 0.05, 0.62, 1.0, 0.8, 2.39, BZc, { hull: 0.012 });
    B.box(ply, 2.5, 0.05, 2.3, BXc, 2.72, BZc, { hull: 0.012 });
    for (const y of [0.45, 1.4, 2.4]) B.box(batten, 2.42, 0.1, 0.05, BXc, y, -1.75, { hull: 0.008 });
    for (const x of [0.85, 3.15]) B.box(batten, 0.1, 2.62, 0.05, x, 1.39, -1.75, { hull: 0.008 });
    for (const [x, z] of [[0.85, -1.85], [3.15, -1.85], [0.85, -3.95], [3.15, -3.95], [2.0, -1.85]]) B.box('#8a6a48', 0.16, 0.08, 0.16, x, 0.04, z, { noEdge: true });
    // gas bottles on a trolley and the welding cable
    B.cyl('#2f7a78', 0.13, 0.13, 1.3, -0.2, 0.7, -4.2, { seg: 12, hull: 0.015 });
    B.cyl('#b5452f', 0.13, 0.13, 1.3, 0.12, 0.7, -4.25, { seg: 12, hull: 0.015 });
    B.box('#39445c', 0.8, 0.06, 0.4, -0.05, 0.04, -4.2, { hull: 0.01 });
    for (let i = 0; i < 9; i++) B.cyl('#20242e', 0.03, 0.03, 0.42, -0.1 + i * 0.12, 0.035, -3.9 + 0.11 * i + 0.1 * Math.sin(i * 1.3), { rz: Math.PI / 2, ry: -0.7 + 0.3 * Math.sin(i), seg: 6, noEdge: true });
    // foreground: a coat stand and a plant, soft in the bokeh
    B.cyl('#39445c', 0.03, 0.04, 1.8, 3.9, 0.9, 1.0, { seg: 8, hull: 0.012 });
    B.box('#b5452f', 0.4, 0.8, 0.12, 3.95, 1.3, 1.0, { rz: 0.05, hull: 0.015, noEdge: true });
    NF.add(B.build());

    const inner = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.62, 2.1), boxGlow);
    inner.position.set(BXc, 1.31, BZc);
    NF.add(inner);
    for (const [w, h, x, y, z, rx, ry, col, op] of [
      [4.6, 3.0, 2.0, 0.02, -0.8, -Math.PI / 2, 0, '#9fd0ff', 0.75], [3.4, 1.2, 2.0, 0.25, -1.72, 0, 0, '#cfe8ff', 0.8],
      [2.6, 2.6, -0.2, 0.02, -2.9, -Math.PI / 2, 0, '#9fd0ff', 0.6], [0.5, 3.0, 2.0, 1.4, -1.74, 0, 0, '#e8f4ff', 0.7],
    ]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), addMat(col, op));
      m.position.set(x, y, z); m.rotation.set(rx, ry, 0);
      m.userData.op = op;
      NF.add(m); halos.push(m);
    }
  }
  const sparks1 = makeSparks(NF, 40, 7);
  const walkTo = (c, t, t0, t1, x0, x1, extra = {}) => {
    const u = clamp01((t - t0) / (t1 - t0)), x = lerp(x0, x1, u);
    c.g.position.x = x;
    c.pose({ ...walkPose(x * 1.0), mouth: 'smile', blink: false, ...extra });
  };
  const weld1 = regChar(NF, makeCharacter(welderA), -3.6, 0, -2.9, 0.5, (t) => walkTo(weld1, t, 0.2, 3.3, -3.6, 1.9));
  addMask(weld1, false);
  const weld2 = regChar(NF, makeCharacter(welderB), -5.0, 0, -2.9, 0.5, (t) => walkTo(weld2, t, 1.6, 4.8, -4.0, 1.6, { armR: { hang: 0.08 } }));
  addMask(weld2, true);
  handItem(weld2, 1, '#b5452f', 0.3, 0.2, -0.12);
  anims.push((t) => {
    const arc = smooth((t - 3.2) / 0.4);
    const fl = 0.5 + 0.5 * Math.sin(t * 47) * Math.sin(t * 31 + 1) + 0.25 * Math.sin(t * 113);
    boxGlow.color.set('#9fc4f0').lerp(new THREE.Color('#ffffff'), arc * clamp01(0.55 + 0.45 * fl));
    for (const m of halos) m.material.opacity = m.userData.op * (0.25 + 0.75 * arc * clamp01(0.6 + 0.4 * fl));
    runSparks(sparks1, t, t > 3.4, [2.0, 0.07, -1.8], 0.55, [1.0, 1.3, 1.9]);
  });

  // ---- the camera (positions local to this place)
  const shots = [

    {
      name: 'place 1 (shot 1): the 8 PM clock over empty desks, along the aisle with the welders, down to the sparks under the plywood box',
      from: 0.00, to: 7.00,
      T: [0.00, 1.60, 3.20, 5.00, 7.00],
      pos: [[-3.7, 1.55, 0.3], [-1.9, 1.5, 1.2], [-0.4, 1.5, 1.9], [1.5, 1.35, 1.7], [2.2, 0.95, 0.9]],
      look: [[-3.2, 2.05, -3.6], [-1.0, 1.4, -2.9], [0.3, 1.35, -2.9], [1.9, 1.25, -2.0], [2.1, 0.8, -1.8]],
      focus: [4.0, 4.2, 4.4, 3.8, 2.8], K: [5, 5, 5, 5, 5], light: NIGHTFLOOR, shadow: 12, fogD: [30, 90],
    },
  ];

  function update(t, camPos) {
    camV.copy(camPos);
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn } of chars) {
      if (fn) fn(t);
      if (c.g.visible) c.face(camV, baseYaw);
    }
    for (const s of sparks1) if (s.m.visible) s.m.lookAt(camV);
  }
  return { g, update, shots };
}
