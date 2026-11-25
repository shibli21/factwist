// 004, place 4 (x = 396..421): the museum cutaways: tar-barrel drains, the layered raft, the snowshoe test.
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { INK, rng, toon, toonMap, flat, woodTex, signTex, hullMat, Batch, boxMesh } from '@kit/kit.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import { beam, charSets, gravelMat, heatherMatM, ironMat, lerp, makeArrowMesh, makePlace, makeRing, peatSurfaceTex, signPost, sleeperMat, smooth, stoneMat, strataMat, tarBarrelMesh, twigMat, waterMat, woodPlank, wovenHurdleGroup } from './common.js';

const { W, CUT: CUTS } = timing;

export function buildMuseum() {
  const { g, B, chars, regChar, regIn } = makePlace();
  const { stephensonSet, gilesSet, surveyorSet, navvyA, navvyB, dirA, dirB, dirC } = charSets();

  const cutTopMat = toonMap(peatSurfaceTex(62, [4, 2]));
  // ===========================================================================
  // LOCATION 6 (x = 396..421): Museum cutaway dioramas (Shots 9, 10, 11)
  // ===========================================================================
  const heatherMat = heatherMatM();
  const gravelM = gravelMat();
  const strata = strataMat(0.07);
  const crustStrata = strataMat(0.22);
  const plinthWood = toonMap(woodTex('#5a3b26', 71, 3));

  const studioFloor = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), flat('#cad7df'));
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.position.set(409, -2.4, 0);
  g.add(studioFloor);
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(90, 18), flat('#d6e3ea'));
  backdrop.position.set(409, 6.6, -9);
  g.add(backdrop);

  const grassEdge = (x0, x1, y, z, seed, n = 60) => {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0);
      B.cyl(i % 3 ? '#7fa04c' : '#9cbc58', 0.002, 0.016, 0.1 + r() * 0.1, x, y + 0.06, z + (r() - 0.5) * 0.08, { rz: (r() - 0.5) * 0.7, rx: 0.3 + r() * 0.4, seg: 3, noEdge: true });
      if (i % 7 === 0) B.sph('#b47aac', 0.03, x, y + 0.08, z, { ws: 5, hs: 4, noEdge: true });
    }
  };
  const plinth = (x, w, d, top) => {
    B.box(plinthWood, w + 0.36, 0.36, d + 0.36, x, top - 0.18, 0, { hull: 0.02 });
    B.box('#c9973c', w + 0.4, 0.04, 0.03, x, top - 0.02, d / 2 + 0.2, { noEdge: true });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.box('#d4a644', 0.12, 0.38, 0.12, x + sx * (w / 2 + 0.17), top - 0.18, sz * (d / 2 + 0.17), { hull: 0.008 });
  };

  // --- Shot 9 (x = 396): Cutaway 1 — tar-barrel side drains ---
  const C9 = 396;
  plinth(C9, 5.6, 3.2, -2.2);
  B.box(strata, 5.6, 2.2, 3.2, C9, -1.1, 0, { hull: 0.03 });
  B.box(crustStrata, 1.85, 0.72, 3.2, C9, 0.36, 0, { hull: 0.025 });
  B.box(cutTopMat, 1.88, 0.08, 3.22, C9, 0.74, 0);
  grassEdge(C9 - 0.92, C9 + 0.92, 0.74, 1.6, 901);
  for (const sg of [-1, 1]) {
    B.box(crustStrata, 0.96, 0.72, 3.2, C9 + sg * 2.32, 0.36, 0, { hull: 0.022 });
    B.box(cutTopMat, 0.98, 0.08, 3.22, C9 + sg * 2.32, 0.74, 0);
    grassEdge(C9 + sg * 2.32 - 0.48, C9 + sg * 2.32 + 0.48, 0.74, 1.6, 902 + sg, 30);
    // stone-edged trench lips
    for (const lx of [C9 + sg * 0.94, C9 + sg * 1.83]) {
      for (let z = -1.45; z <= 1.46; z += 0.32) B.box(stoneMat(), 0.14, 0.1, 0.3, lx, 0.79, z, { hull: 0.006 });
    }
  }
  signPost(B, C9, 0.72, -1.75, ['TAR-BARREL', 'DRAINS'], null, 0, 0.92);
  // catch trough at the front where the drains run out
  B.box(woodPlank(), 4.2, 0.06, 0.5, C9, -0.55, 2.0, { hull: 0.01 });
  for (const sz of [1.76, 2.24]) B.box(woodPlank(), 4.2, 0.2, 0.05, C9, -0.45, sz, { hull: 0.008 });
  for (const sx of [-1, 1]) B.box(woodPlank(), 0.05, 0.2, 0.5, C9 + sx * 2.1, -0.45, 2.0, { hull: 0.008 });
  B.box(waterMat(), 4.1, 0.02, 0.42, C9, -0.43, 2.0, { noEdge: true });
  for (const sx of [-1.6, 1.6]) beam(B, ironMat(), 0.05, 0.05, [C9 + sx, -0.58, 2.2], [C9 + sx, -1.2, 1.62]);

  const drainBarrels = [];
  for (const sg of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const tb = tarBarrelMesh(0.96, 0.32);
      tb.rotation.y = Math.PI / 2;
      tb.position.set(C9 + sg * 1.38, 0.34, -0.98 + k * 0.98);
      g.add(tb);
      drainBarrels.push({ tb, targetY: 0.34, idx: k + (sg > 0 ? 0.4 : 0) });
    }
  }
  const drainStreams = [-1, 1].map((sg) => {
    const grp = new THREE.Group();
    const sm = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.21, 1.25, 12), toon('#62a0b8'));
    const hi = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.2, 8), toon('#d8f0f6'));
    hi.position.set(0.05, 0, 0.06);
    grp.add(sm, hi);
    grp.rotation.x = Math.PI / 2 - 0.18;
    grp.position.set(C9 + sg * 1.38, 0.12, 1.92);
    g.add(grp);
    return grp;
  });
  const troughRings = [-1, 1].map((sg) => makeRing(g, C9 + sg * 1.38, -0.41, 2.0, 0.06, 0.1, '#e6f4f8'));

  // --- Shot 10 (x = 408): Cutaway 2 — layered floating raft ---
  const C10 = 408;
  plinth(C10, 6.2, 3.2, -2.5);
  B.box(strata, 6.2, 2.5, 3.2, C10, -1.25, 0, { hull: 0.03 });
  B.box(cutTopMat, 6.22, 0.06, 3.22, C10, 0.01, 0);
  grassEdge(C10 - 3.1, C10 + 3.1, 0.02, 1.6, 1001, 80);
  signPost(B, C10, 0, -1.85, ['FLOATING RAFT'], null, 0, 1.02);

  const lyrHeather = new THREE.Group();
  const htB = new Batch();
  htB.box(heatherMat, 4.6, 0.20, 2.6, 0, 0, 0, { hull: 0.02 });
  {
    const r = rng(1002);
    for (let i = 0; i < 26; i++) {
      const hx = -2.15 + (i % 13) * 0.36, hz = i < 13 ? 1.24 : -1.24;
      htB.sph(i % 2 ? '#8f5d84' : '#6f7e48', 0.15, hx, 0.08, hz + (i % 2 ? 0.05 : -0.04), { sx: 1.1, sy: 0.85, hull: 0.014, ws: 7, hs: 5 });
    }
    for (let i = 0; i < 40; i++) htB.sph(i % 3 ? '#c58abb' : '#e0a8d4', 0.04, -2.2 + r() * 4.4, 0.13, -1.2 + r() * 2.4, { ws: 5, hs: 4, noEdge: true });
  }
  lyrHeather.add(htB.build());
  g.add(lyrHeather);
  const lyrBranches = new THREE.Group();
  const brB = new Batch();
  for (let i = 0; i < 11; i++) {
    brB.cyl(twigMat(), 0.07, 0.08, 2.5, -2.0 + i * 0.4, 0.08, 0, { rx: Math.PI / 2, ry: (i % 3 - 1) * 0.08, hull: 0.014, seg: 8 });
    brB.cyl('#d9b98a', 0.06, 0.06, 0.012, -2.0 + i * 0.4, 0.08, 1.255, { rx: Math.PI / 2, seg: 8, noEdge: true });
    if (i % 2) brB.cyl(twigMat(), 0.02, 0.03, 0.5, -2.0 + i * 0.4 + 0.12, 0.12, 0.5, { rz: -1.0, seg: 5, noEdge: true });
  }
  for (const bz of [-0.8, 0.8]) brB.box('#c9a66a', 4.4, 0.05, 0.06, 0, 0.16, bz);
  lyrBranches.add(brB.build());
  g.add(lyrBranches);
  const lyrHurdles = new THREE.Group();
  const hLeft = wovenHurdleGroup(2.25, 2.45, 0.14); hLeft.position.set(-1.05, 0, 0);
  const hRight = wovenHurdleGroup(2.25, 2.45, 0.14); hRight.position.set(1.05, 0.06, 0);
  lyrHurdles.add(hLeft, hRight);
  g.add(lyrHurdles);
  const lyrGravel = new THREE.Group();
  {
    const gb = new Batch();
    gb.box(gravelM, 3.5, 0.26, 2.35, 0, 0, 0, { hull: 0.02 });
    const r = rng(1003);
    for (let i = 0; i < 30; i++) gb.sph(['#847a6b', '#b5aa97', '#6c6458', '#c6bcab'][i % 4], 0.05 + r() * 0.04, -1.7 + r() * 3.4, 0.13, -1.1 + r() * 2.2, { sy: 0.6, ws: 6, hs: 4, noEdge: true });
    lyrGravel.add(gb.build());
  }
  g.add(lyrGravel);
  const lyrSleepers = new THREE.Group();
  const slB = new Batch();
  for (let z = -0.85; z <= 0.86; z += 0.56) {
    slB.box(sleeperMat(), 2.45, 0.14, 0.24, 0, 0.07, z, { hull: 0.015 });
    for (const rx of [-0.72, 0.72]) slB.box('#3f474b', 0.17, 0.06, 0.18, rx, 0.17, z);
  }
  lyrSleepers.add(slB.build());
  g.add(lyrSleepers);
  const lyrRails = new THREE.Group();
  const rlB = new Batch();
  for (const rx of [-0.72, 0.72]) {
    rlB.box('#445056', 0.1, 0.13, 2.45, rx, 0.07, 0, { hull: 0.016 });
    rlB.box('#c3ccd0', 0.09, 0.025, 2.45, rx, 0.145, 0, { noEdge: true });
  }
  lyrRails.add(rlB.build());
  g.add(lyrRails);

  // --- Shot 11 (x = 421): Cutaway 3 — snowshoe weight-spread exhibit ---
  const C11 = 421;
  for (const [tx, lbl, bg] of [[C11 - 1.34, 'NARROW', '#c95a46'], [C11 + 1.34, 'WIDE RAFT', '#3e6e58']]) {
    plinth(tx, 2.36, 2.6, -2.4);
    B.box(strata, 2.36, 2.4, 2.6, tx, -1.2, 0, { hull: 0.03 });
    B.box(cutTopMat, 2.38, 0.06, 2.62, tx, 0.01, 0);
    grassEdge(tx - 1.18, tx + 1.18, 0.02, 1.3, 1100 + Math.round(tx), 40);
    // glass front pane with brass frame rails
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 2.4), new THREE.MeshBasicMaterial({ color: '#dff2f8', transparent: true, opacity: 0.16, depthWrite: false }));
    glass.position.set(tx, -1.2, 1.335);
    g.add(glass);
    B.box('#d4a644', 2.44, 0.05, 0.05, tx, 0.04, 1.34, { hull: 0.006 });
    B.box('#d4a644', 2.44, 0.05, 0.05, tx, -2.4, 1.34, { hull: 0.006 });
    for (const sx of [-1, 1]) B.box('#d4a644', 0.05, 2.45, 0.05, tx + sx * 1.2, -1.2, 1.34, { hull: 0.006 });
    B.box(flat(INK), 1.84, 0.54, 0.05, tx, -1.88, 1.32, { noEdge: true });
    B.plane(toonMap(signTex([lbl], { w: 720, h: 220, bg, fg: '#fbf3e0', seed: 91 })), 1.74, 0.44, tx, -1.88, 1.36);
  }
  B.box(flat('#1f1812'), 0.78, 1.36, 0.08, C11 - 1.34, -0.66, 1.29, { noEdge: true });
  const narrowWeight = boxMesh(ironMat(), 0.64, 0.82, 0.84, 0.025);
  {
    const stencil = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.26), toonMap(signTex(['10 TON'], { w: 400, h: 200, bg: '#3a4248', fg: '#f2ca63', seed: 92, border: false, pad: 0.18 })));
    stencil.position.set(0, 0.05, 0.425);
    narrowWeight.add(stencil);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 18), toon('#5a666b'));
    ring.position.set(0, 0.52, 0);
    const ringH = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.045, 8, 18), hullMat);
    ringH.position.copy(ring.position);
    narrowWeight.add(ring, ringH);
  }
  narrowWeight.position.set(C11 - 1.34, 0.5, 0.92);
  g.add(narrowWeight);
  const narrowArrow = makeArrowMesh('#e25140', 0.92);
  narrowArrow.position.set(C11 - 1.34, -0.45, 1.42);
  g.add(narrowArrow);
  const compRings = [0, 1].map(() => makeRing(g, C11 - 1.34, 0.045, 0.92, 0.48, 0.56, '#5d4a36'));

  const wideRaftUnit = new THREE.Group();
  const wrH = wovenHurdleGroup(2.12, 2.1, 0.15);
  wideRaftUnit.add(wrH);
  const miniLoco = new THREE.Group();
  const mlB = new Batch();
  mlB.box('#353c42', 1.42, 0.16, 0.88, 0, 0.25, 0, { hull: 0.018 });
  mlB.cyl('#e2b23b', 0.32, 0.32, 1.1, 0.05, 0.62, 0, { rz: Math.PI / 2, hull: 0.022, seg: 16 });
  for (const bx of [-0.25, 0.25]) mlB.cyl('#d9a441', 0.335, 0.335, 0.05, 0.05 + bx, 0.62, 0, { rz: Math.PI / 2, seg: 16 });
  mlB.cyl('#30353a', 0.10, 0.12, 0.82, 0.45, 1.12, 0, { hull: 0.018, seg: 10 });
  mlB.cyl('#d9a441', 0.15, 0.1, 0.1, 0.45, 1.56, 0, { hull: 0.01, seg: 10 });
  mlB.box('#30353a', 0.45, 0.60, 0.74, -0.50, 0.62, 0, { hull: 0.018 });
  for (const sz of [-0.46, 0.46]) {
    mlB.cyl('#e2b23b', 0.22, 0.22, 0.06, 0.38, 0.24, sz, { rx: Math.PI / 2, seg: 14, hull: 0.01 });
    mlB.cyl('#e2b23b', 0.14, 0.14, 0.06, -0.42, 0.18, sz, { rx: Math.PI / 2, seg: 12, hull: 0.01 });
  }
  miniLoco.add(mlB.build());
  wideRaftUnit.add(miniLoco);
  wideRaftUnit.position.set(C11 + 1.34, 0.04, 0);
  g.add(wideRaftUnit);
  const spreadArrows = [-0.74, -0.37, 0, 0.37, 0.74].map((dx) => {
    const ar = makeArrowMesh('#f2ca63', 0.62);
    ar.position.set(C11 + 1.34 + dx, -0.84, 1.39);
    ar.rotation.z = dx * 0.44;
    g.add(ar);
    return ar;
  });


  g.add(B.build());

  // ---- frame update driven purely by t (seconds)
  function update(t, cameraPos) {

    // Shot 9: tar barrels drop into the side ditches, water runs out into the trough
    drainBarrels.forEach(({ tb, targetY, idx }) => {
      const u = smooth((t - (W.sideDitches + idx * 0.28)) / 0.65);
      tb.position.y = lerp(2.6, targetY, u);
      tb.scale.setScalar(0.2 + 0.8 * u);
      tb.visible = u > 0.02;
    });
    const stU = smooth((t - W.tarBarrels - 0.15) / 0.65);
    drainStreams.forEach((s, i) => {
      s.visible = stU > 0.02;
      s.scale.set(1, Math.max(0.05, stU), 1);
      s.position.y = 0.12 + Math.sin(t * 9 + i) * 0.02;
    });
    troughRings.forEach((rg, i) => {
      const f = ((t * 1.6 + i * 0.5) % 1);
      rg.scale.setScalar(0.6 + f * 3.0);
      rg.material.opacity = stU * 0.8 * (1 - f);
    });

    // Shot 10: layered raft builds on each material's word
    const placeLayer = (obj, tStart, baseY) => {
      const u = smooth((t - tStart + 0.18) / 0.55);
      obj.visible = u > 0.01;
      obj.position.set(C10, lerp(baseY + 2.4, baseY, u), 0);
      obj.scale.setScalar(0.35 + 0.65 * u);
    };
    placeLayer(lyrHeather, W.heather, 0.12);
    placeLayer(lyrBranches, W.branches, 0.25);
    placeLayer(lyrHurdles, W.hurdles, 0.37);
    placeLayer(lyrGravel, W.gravel, 0.64);
    placeLayer(lyrSleepers, W.sleepers, 0.78);
    placeLayer(lyrRails, W.rails, 0.93);

    // Shot 11: snowshoe narrow vs wide load test
    const dropU = smooth((t - W.snowshoe + 0.15) / 1.25);
    narrowWeight.position.y = lerp(1.05, -0.78, dropU);
    narrowArrow.visible = dropU > 0.12;
    narrowArrow.position.y = lerp(0.10, -1.18, dropU);
    narrowArrow.scale.setScalar(0.45 + 0.55 * dropU);
    compRings.forEach((rg, i) => {
      const f = ((t * 1.2 + i * 0.5) % 1);
      rg.scale.setScalar(1 + f * 1.4);
      rg.material.opacity = (dropU > 0.35 ? 1 : 0) * 0.7 * (1 - f);
    });
    const raftU = smooth((t - W.wideRaft + 0.25) / 0.9);
    wideRaftUnit.position.y = 0.04 - 0.14 * raftU + 0.02 * Math.sin(t * 5) * raftU;
    const arrU = smooth((t - W.spread + 0.1) / 0.7);
    spreadArrows.forEach((ar) => {
      ar.visible = arrU > 0.02;
      ar.scale.setScalar(0.2 + 0.8 * arrU);
    });
    for (const ch of chars) {
      if (ch.fn) ch.fn(t);
      ch.c.face(cameraPos, ch.baseYaw, 0.7, 0.45);
    }
  }

  const shots = [
    {
      name: 'place 6 (shots 9-11): pull out of the drain cutaway, glide past the raft exhibit to the snowshoe tanks',
      from: 50.65, to: 68.54,
      T: [50.65, 54.10, 55.80, 57.20, 58.02, 62.44, 63.50, 64.60, 68.54],
      pos: [[395.3, 1.6, 4.4], [395.6, 2.4, 6.6], [396.4, 2.0, 5.6], [403.0, 2.6, 7.4], [406.6, 2.1, 6.6], [407.8, 1.85, 5.7], [414.5, 2.0, 7.4], [419.9, 1.6, 6.6], [421.0, 1.4, 6.0]],
      look: [[396.0, 0.2, 0.0], [396.0, 0.4, 0.0], [396.2, 0.2, 0.6], [407.0, 0.5, 0.0], [408.0, 0.55, 0.0], [408.0, 0.7, 0.0], [419.0, -0.1, 0.0], [421.0, -0.5, 0.0], [421.0, -0.6, 0.0]],
      focus: [4.7, 6.9, 5.5, 7.8, 6.9, 5.9, 8.0, 7.0, 6.4], K: [7, 7, 7, 7, 7, 6, 7, 7, 7], light: LIGHT.COOL, shadow: 18, fogD: [22, 95],
    },
  ];
  return { g, update, shots };
}
