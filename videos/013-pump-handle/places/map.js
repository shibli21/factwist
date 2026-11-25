// 013, the giant paper map with a black bar for each death (shots 8-10). Built in world coordinates (origin [0, 0, 0] in scene.js), as before.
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
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const path = (p) => ({ ...p, focus: p.pos.map((q, i) => dist(q, p.look[i])), K: p.pos.map(() => p.k) });

export function buildMap() {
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
  // THE MAP (x = 200)
  // =============================================================================
  const MP = g; MP.name = 'map';
  const MPX = 200;
  const bars = [];
  let barMesh;
  {
    const B = new Batch();
    B.box(toon('#1b3350'), 90, 0.2, 80, MPX, -0.16, -6, { noEdge: true });
    B.box(toon('#1f3a5c'), 90, 40, 0.4, MPX, 20, -30, { noEdge: true });
    B.box('#e2d2a8', 18.3, 0.06, 22.3, MPX, 0, -1, { hull: 0.02, noEdge: true });
    B.plane(toonMap(mapTex()), 18, 22, MPX, 0.034, -1, { rx: -Math.PI / 2 });
    // giant desk things round the sheet
    B.cyl('#2b4a7a', 1.5, 1.7, 2.6, MPX + 6.5, 1.3, -15.5, { seg: 18, hull: 0.05 });
    B.cyl('#2b4a7a', 0.6, 0.9, 0.8, MPX + 6.5, 3.0, -15.5, { seg: 14, hull: 0.05 });
    B.cyl('#b98a54', 0.5, 0.56, 0.5, MPX + 6.5, 3.6, -15.5, { seg: 12, hull: 0.04 });
    B.cyl('#f1e6c8', 0.9, 0.9, 13, MPX - 3, 0.9, -15.2, { rz: Math.PI / 2, seg: 16, hull: 0.05 });
    B.cyl('#d9c9a0', 0.7, 0.7, 10, MPX - 1.5, 2.3, -15.6, { rz: Math.PI / 2, ry: 0.06, seg: 16, hull: 0.05 });
    for (let i = 0; i < 3; i++) B.box(['#8a3c34', '#2f6f6a', '#c08a2e'][i], 6 - i * 0.3, 1.1, 8, MPX + 13.5, 0.55 + i * 1.12, -9 + i * 0.3, { ry: 0.15 * (i - 1), hull: 0.05 });
    B.cyl('#d9a93c', 1.6, 1.9, 0.5, MPX - 12.5, 0.25, -11, { seg: 18, hull: 0.05 });
    B.cyl('#f4ecd8', 0.8, 0.8, 5.5, MPX - 12.5, 3.2, -11, { seg: 14, hull: 0.05 });
    B.sph(flat('#ffe9a8'), 0.5, MPX - 12.5, 6.6, -11, { sx: 0.8, sy: 1.7, sz: 0.8 });
    B.cyl('#e0b354', 0.26, 0.26, 10, MPX + 11.2, 0.3, 3.5, { rx: Math.PI / 2, ry: 0.2, seg: 8, hull: 0.03 });
    B.cyl('#f1e6c8', 0.9, 0.9, 12, MPX - 12, 0.9, 4, { rx: Math.PI / 2, ry: -0.12, seg: 16, hull: 0.05 });
    // the brewery: a toy block with no bars on it
    const bx = MPX + 3.0, bz = -2.3;
    wbox(B, brickM('#c2714a', 3), 2.3, 1.3, 1.9, bx, 0.68, bz, { hull: 0.03 });
    B.cyl('#5d6a80', 0, 1.72, 0.8, bx, 1.72, bz, { seg: 4, ry: Math.PI / 4, hull: 0.03 });
    B.cyl('#a8563e', 0.16, 0.2, 1.9, bx + 0.85, 1.6, bz - 0.6, { seg: 10, hull: 0.02 });
    for (const dx of [-0.7, 0, 0.7]) { B.plane(flat(INK), 0.4, 0.5, bx + dx, 0.8, bz + 0.962); B.plane(flat('#f7d27e'), 0.32, 0.42, bx + dx, 0.8, bz + 0.97); }
    for (const [dx, dz] of [[-1.05, 1.25], [-0.68, 1.3], [1.0, 1.3]]) barrel(B, bx + dx, 0.035, bz + dz, 0.62);
    // the workhouse: a big block round a yard, with its own pump
    const wx = MPX - 2.0, st = toonMap(stoneTex('#cdbb92', 7, [2, 1]));
    B.box(st, 4.6, 1.7, 1.1, wx, 0.88, -7.9, { hull: 0.03 });
    for (const dx of [-1.85, 1.85]) B.box(st, 0.9, 1.5, 1.9, wx + dx, 0.78, -6.4, { hull: 0.03 });
    B.box('#5d6a80', 4.7, 0.1, 1.2, wx, 1.78, -7.9, { noEdge: true });
    for (const dx of [-1.85, 1.85]) B.box('#5d6a80', 1.0, 0.1, 2.0, wx + dx, 1.58, -6.4, { noEdge: true });
    for (let i = 0; i < 7; i++) { B.plane(flat(INK), 0.3, 0.42, wx - 1.8 + i * 0.6, 1.1, -7.342); B.plane(flat('#8fa9c4'), 0.24, 0.36, wx - 1.8 + i * 0.6, 1.1, -7.335); }
    for (const dx of [-1.85, 1.85]) for (const y of [0.5, 1.05]) { B.plane(flat(INK), 0.3, 0.36, wx + dx, y, -5.442); B.plane(flat('#8fa9c4'), 0.24, 0.3, wx + dx, y, -5.435); }
    MP.add(B.build());
    const tp = makePump({ base: false });
    tp.g.scale.setScalar(0.62); tp.g.position.set(MPX, 0.035, 0);
    MP.add(tp.g);
    const yp = makePump({ base: false });
    yp.g.scale.setScalar(0.42); yp.g.position.set(wx, 0.035, -6.75);
    MP.add(yp.g);
    // the bars
    const r = rng(8);
    for (const p of barPiles()) for (let k = 0; k < p.n; k++) {
      bars.push({ x: MPX + p.x, y: 0.092 + k * 0.118, z: p.z, ry: p.ry + (r() - 0.5) * 0.14, at: k === 0 ? W.blackBar + r() * 0.9 : W.pileUp - 0.25 + k * 0.13 + r() * 0.1 });
    }
    for (let i = 0; i < 5; i++) bars.push({ x: wx - 0.84 + i * 0.42, y: 0.092, z: -5.75, ry: 0, at: W.blackBar + 0.4 + i * 0.1, five: i });
    barMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.11, 0.5), toon('#3a3442'), bars.length);
    barMesh.castShadow = true; barMesh.receiveShadow = true; barMesh.frustumCulled = false;
    MP.add(barMesh);
  }
  const lblPump = plaque(MP, ['PUMP'], 1.25, 0.5, MPX, 2.05, 0, { rx: -0.25 });
  const lblBrew = plaque(MP, ['BREWERY'], 2.1, 0.5, MPX + 3.0, 1.6, -1.28, { bg: '#f8f2e0', rx: -0.2 });
  const lbl70 = plaque(MP, ['70 MEN'], 1.7, 0.62, MPX + 2.25, 3.05, -2.3, { rx: -0.2 });
  const lbl0 = plaque(MP, ['0'], 0.85, 0.85, MPX + 4.0, 3.05, -2.3, { bg: '#3a3442', fg: '#fbf6e6', rx: -0.2, pad: 0.1 });
  const lblWork = plaque(MP, ['WORKHOUSE'], 2.7, 0.52, MPX - 2.0, 2.2, -7.9, { bg: '#f8f2e0', rx: -0.3 });
  const lblWell = plaque(MP, ['OWN WELL'], 1.5, 0.44, MPX - 2.0, 1.32, -6.7, { bg: '#8fd4ee', rx: -0.3 });
  const lbl535 = plaque(MP, ['535'], 1.4, 0.8, MPX - 3.1, 3.3, -7.9, { rx: -0.3 });
  const lbl5 = plaque(MP, ['5'], 0.85, 0.85, MPX - 0.9, 3.3, -7.9, { bg: '#3a3442', fg: '#fbf6e6', rx: -0.3, pad: 0.1 });
  const fiveRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.26, 40), flat('#f5be32'));
  fiveRing.rotation.x = -Math.PI / 2; fiveRing.position.set(MPX - 2.0, 0.05, -5.75); fiveRing.scale.set(1, 0.42, 1);
  MP.add(fiveRing);
  const mug = () => { const b = new Batch(); b.cyl('#e0a52e', 0.07, 0.06, 0.15, 0, 0.02, 0, { seg: 10, hull: 0.01 }); b.cyl('#fff6e6', 0.078, 0.07, 0.05, 0, 0.11, 0, { seg: 10, noEdge: true }); const m = b.build(); m.scale.setScalar(1.3); return m; };
  [[4.55, -2.75], [4.65, -1.95], [4.5, -1.15]].forEach(([x, z], i) => {
    const mg = mug();
    const c = regChar(MP, sets.brewer, MPX + x, 0.035, z, 0, (t) => {
      const up = smooth((t - W.beer + 0.35 - i * 0.08) / 0.3), cheer = up * Math.abs(Math.sin(t * 6 + i));
      c.pose({ hip: 0.03 * cheer, lean: 0.04 * Math.sin(t * 2 + i), head: 0.06 * Math.sin(t * 1.6 + i * 2), armR: { x: 0.32, y: lerp(1.0, 1.62, up) + 0.04 * cheer, bend: 1 }, armL: { hang: -0.12 }, mouth: up > 0.5 ? 'grin' : 'smile', blink: blinkAt(t, 2.7 + i * 0.3, 1.1) });
      upright(c, 1, mg);
    }, 0.72);
    c.arms[1].hand.add(mg);
  });
  const _o = new THREE.Object3D();
  anims.push((t) => {
    if (!MP.visible) return;
    bars.forEach((b, i) => {
      const u = pop((t - b.at) / 0.16), hop = b.five !== undefined ? 0.1 * Math.max(0, Math.sin((t - W.five - b.five * 0.07) * 9)) * (t > W.five && t < W.five + 0.9 ? 1 : 0) : 0;
      _o.position.set(b.x, b.y + hop, b.z); _o.rotation.set(0, b.ry, 0); _o.scale.setScalar(Math.max(u, 0.0001)); _o.updateMatrix();
      barMesh.setMatrixAt(i, _o.matrix);
    });
    barMesh.instanceMatrix.needsUpdate = true;
    showAt(lblPump, t, W.onePump - 0.15); showAt(lblBrew, t, W.brewery); showAt(lbl70, t, W.seventy); showAt(lbl0, t, W.notOne + 0.15);
    showAt(lblWork, t, W.workhouse); showAt(lblWell, t, W.ownWell); showAt(lbl535, t, W.n535); showAt(lbl5, t, W.five);
    if (t > 51.5) for (const l of [lblPump, lblBrew, lbl70, lbl0]) { const k = 1 - smooth((t - 51.5) / 0.25); l.visible = k > 0.01; l.scale.setScalar(Math.max(k, 0.001)); } // cleared before the flight to the workhouse
    const u = pop((t - W.five) / 0.3); fiveRing.visible = u > 0.01; fiveRing.scale.set(u, 0.42 * u, 1);
  });

  // ---- the camera
  const shots = [

    path({
      name: 'place 3 (shots 8-10): pull out of the toy pump to the whole map, down as the bars pile up, across to the brewery, over to the workhouse',
      from: 39.25, to: 56.97,
      T: [39.25, 41.20, 43.00, 44.80, 46.40, 48.80, 51.40, 53.20, 55.00, 56.97],
      pos: [[200.3, 1.7, 3.2], [200.4, 8.6, 7.6], [200.8, 6.0, 6.2], [200.9, 2.7, 4.3], [201.9, 3.1, 4.8], [203.0, 3.0, 4.3], [203.3, 2.8, 3.8], [198.6, 3.8, 0.6], [198.0, 3.2, -1.9], [197.9, 3.0, -2.4]],
      look: [[200.0, 0.9, 0.0], [200.2, 0.0, 2.4], [200.3, 0.3, 1.0], [200.2, 0.8, 0.0], [202.2, 0.8, -1.2], [203.2, 1.0, -1.9], [203.3, 1.1, -1.9], [198.0, 0.8, -6.5], [198.0, 0.9, -6.8], [198.0, 0.9, -6.9]],
      k: 5, light: LIGHT.BLUEPRINT, shadow: 16, fogD: [40, 140],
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
