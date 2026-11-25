// 004, place 2 (x = 160): the Parliament committee room, 1825, with Giles and the £270,000 board.
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { INK, toonMap, flat, woodTex, signTex, cylMesh } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import { TAU, TM, V3, _up, chalkboardTex, charSets, fadeTex, lerp, makePlace, portraitTex, rod, routeMapTex, smooth } from './common.js';

const { W, CUT: CUTS } = timing;

export function buildParliament() {
  const { g, B, chars, regChar, regIn } = makePlace();
  const { stephensonSet, gilesSet, surveyorSet, navvyA, navvyB, dirA, dirB, dirC } = charSets();

  // ===========================================================================
  // LOCATION 3 (x = 160): Parliament committee chamber 1825 (Shots 4-5a)
  // ===========================================================================
  const PX = 160;
  const wallWood = toonMap(woodTex('#6b4832', 31, 6));
  const panelWood = toonMap(woodTex('#80583a', 34, 2));
  const floorWood = toonMap(woodTex('#8c6340', 32, 8, [3, 3]));
  B.box(floorWood, 13, 0.12, 9.5, PX, -0.06, 0.5, { noEdge: true });
  // patterned carpet runner under the table
  B.box('#7a2f2a', 5.2, 0.012, 3.0, PX - 0.6, 0.006, 1.1, { noEdge: true });
  B.box('#c9a456', 5.0, 0.014, 2.8, PX - 0.6, 0.007, 1.1, { noEdge: true });
  B.box('#8c3a30', 4.8, 0.016, 2.6, PX - 0.6, 0.008, 1.1, { noEdge: true });
  B.box('#d9c8a2', 13, 5.0, 0.22, PX, 2.5, -2.55, { noEdge: true });
  B.box(wallWood, 13, 1.9, 0.28, PX, 0.95, -2.48, { hull: 0.02 });
  B.box('#8b623f', 13, 0.12, 0.34, PX, 1.92, -2.45);
  B.box('#5a3b26', 13, 0.16, 0.32, PX, 0.08, -2.4); // skirting
  // coffered raised panels on the walnut wainscot
  for (let x = PX - 6.0; x <= PX + 6.01; x += 1.0) {
    B.box(panelWood, 0.78, 1.3, 0.05, x, 0.98, -2.32, { hull: 0.006 });
    B.box(wallWood, 0.62, 1.12, 0.03, x, 0.98, -2.29, { noEdge: true });
  }
  // plaster pilasters with capitals, walnut pilasters below
  for (const dx of [-4.75, -2.05, 2.05, 4.75]) {
    B.box('#e2d2ad', 0.38, 2.9, 0.16, PX + dx, 3.45, -2.36, { hull: 0.01 });
    B.box('#cdbb92', 0.26, 2.7, 0.02, PX + dx, 3.45, -2.27, { noEdge: true });
    B.box('#e8dcc0', 0.54, 0.18, 0.26, PX + dx, 4.86, -2.33, { hull: 0.01 });
    B.box('#e8dcc0', 0.48, 0.14, 0.22, PX + dx, 2.06, -2.33);
    B.box(wallWood, 0.38, 1.9, 0.12, PX + dx, 0.95, -2.27, { hull: 0.01 });
    // brass wall sconce with a glowing globe
    B.box('#c9973c', 0.06, 0.06, 0.26, PX + dx, 2.62, -2.15, { noEdge: true });
    B.cyl('#c9973c', 0.06, 0.04, 0.08, PX + dx, 2.66, -2.04, { seg: 10 });
    B.sph(flat('#fff1c4'), 0.09, PX + dx, 2.78, -2.04, { ws: 10, hs: 8, noEdge: true });
  }
  // carved cornice & flat painted ceiling with beams
  B.box('#8b623f', 13, 0.22, 0.4, PX, 4.98, -2.32, { hull: 0.01 });
  B.box('#efe4c8', 13, 0.1, 0.52, PX, 5.12, -2.28);
  B.box(flat('#e9dcbc'), 13, 0.15, 9.5, PX, 5.25, 0.5, { noEdge: true });
  for (let dz = -1.5; dz <= 4.6; dz += 2.0) B.box(flat('#b89a6c'), 13, 0.14, 0.24, PX, 5.12, dz, { noEdge: true });
  for (const sg of [-1, 1]) B.box(wallWood, 0.24, 5.25, 9.5, PX + sg * 6.4, 2.62, 0.5, { noEdge: true });
  // tall Gothic-arched mullioned windows
  const arch = new THREE.CircleGeometry(0.72, 18, 0, Math.PI);
  for (const wx of [-3.4, 3.4]) {
    B.box(flat('#fff2cc'), 1.44, 1.9, 0.05, PX + wx, 2.95, -2.4, { noEdge: true });
    B.add(arch.clone(), flat('#fff2cc'), TM(PX + wx, 3.9, -2.395));
    B.add(new THREE.RingGeometry(0.66, 0.8, 18, 1, 0, Math.PI), '#5c3e2a', TM(PX + wx, 3.9, -2.37));
    for (const sx of [-0.76, 0.76]) B.box('#5c3e2a', 0.1, 1.95, 0.12, PX + wx + sx, 2.95, -2.37);
    B.box('#5c3e2a', 1.7, 0.12, 0.16, PX + wx, 1.98, -2.36);
    for (const sx of [-0.24, 0.24]) B.box('#5c3e2a', 0.06, 2.6, 0.1, PX + wx + sx, 3.25, -2.36, { noEdge: true });
    B.box('#5c3e2a', 1.44, 0.06, 0.1, PX + wx, 3.35, -2.36, { noEdge: true });
    // heavy velvet curtains tied back
    for (const sx of [-1, 1]) B.box('#7a2a2c', 0.24, 2.9, 0.12, PX + wx + sx * 0.95, 3.0, -2.28, { rz: sx * 0.04, hull: 0.012 });
  }
  // framed oil portraits & a framed county map
  for (const [dx, seed] of [[-5.62, 1], [5.62, 2]]) {
    B.box('#b48a3a', 0.86, 1.06, 0.06, PX + dx, 3.2, -2.34, { hull: 0.012 });
    B.plane(toonMap(portraitTex(seed)), 0.7, 0.88, PX + dx, 3.2, -2.305);
  }
  B.box('#b48a3a', 1.12, 0.74, 0.05, PX - 6.25, 3.0, -0.6, { ry: Math.PI / 2, hull: 0.01 });
  B.plane(toonMap(routeMapTex()), 1.0, 0.62, PX - 6.22, 3.0, -0.6, { ry: Math.PI / 2 });
  // wall plaque PARLIAMENT — 1825
  B.box('#b48a3a', 2.66, 1.0, 0.05, PX, 2.95, -2.41, { hull: 0.01 });
  B.box(flat(INK), 2.52, 0.88, 0.06, PX, 2.95, -2.38, { noEdge: true });
  B.plane(toonMap(signTex(['PARLIAMENT — 1825'], { w: 1024, h: 340, bg: '#2f4e4d', fg: '#f4e5be', seed: 33 })), 2.4, 0.76, PX, 2.95, -2.34);

  // warm god-ray shafts from the windows
  const rayMat = new THREE.MeshBasicMaterial({ map: fadeTex('ray', '255,236,190', 0.55), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  for (const wx of [-3.4, 3.4]) {
    const dir = V3(0.32, -0.55, 0.77).normalize();
    const start = V3(PX + wx, 3.1, -2.3);
    for (const spin of [0, Math.PI / 2]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 6.2), rayMat);
      const q = new THREE.Quaternion().setFromUnitVectors(_up, dir.clone().negate());
      m.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(_up, spin));
      m.position.copy(start).addScaledVector(dir, 3.1);
      g.add(m);
    }
  }

  // ornate brass chandelier
  {
    const cxp = PX - 0.3, cyp = 3.75, czp = -0.2;
    B.cyl('#8a6a2c', 0.015, 0.015, 5.2 - cyp - 0.15, cxp, (5.2 + cyp + 0.15) / 2, czp, { seg: 6, noEdge: true });
    B.cyl('#c9973c', 0.1, 0.16, 0.3, cxp, cyp, czp, { hull: 0.012, seg: 12 });
    B.sph('#c9973c', 0.09, cxp, cyp - 0.22, czp, { hull: 0.01, ws: 10, hs: 8 });
    B.add(new THREE.TorusGeometry(0.5, 0.025, 6, 28), '#c9973c', TM(cxp, cyp - 0.05, czp, { rx: Math.PI / 2 }));
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU, ax = cxp + Math.cos(a) * 0.5, az = czp + Math.sin(a) * 0.5;
      rod(B, '#c9973c', 0.018, [cxp, cyp - 0.05, czp], [ax, cyp - 0.05, az], { seg: 6, noEdge: true });
      B.cyl('#c9973c', 0.04, 0.05, 0.06, ax, cyp, az, { seg: 8 });
      B.sph(flat('#fff3c4'), 0.075, ax, cyp + 0.1, az, { ws: 10, hs: 8, noEdge: true });
    }
  }

  // green baize table with ledgers, quill & inkstand, sealed parchment rolls, brass gavel
  B.box('#6b4830', 3.4, 0.12, 1.3, PX - 0.6, 0.78, 1.35, { hull: 0.02 });
  B.box('#2e5c45', 3.25, 0.03, 1.18, PX - 0.6, 0.85, 1.35);
  B.box('#c9a456', 3.4, 0.03, 0.02, PX - 0.6, 0.79, 2.0, { noEdge: true });
  for (const [lx, lz] of [[-1.5, -0.5], [1.5, -0.5], [-1.5, 0.5], [1.5, 0.5]]) {
    B.cyl('#5a3b26', 0.05, 0.07, 0.78, PX - 0.6 + lx, 0.39, 1.35 + lz, { seg: 10, hull: 0.01 });
    B.sph('#5a3b26', 0.08, PX - 0.6 + lx, 0.5, 1.35 + lz, { ws: 8, hs: 6 });
  }
  for (const [lx, lz, ry, c, n] of [[-1.85, 1.2, -0.12, '#7a2e26', 3], [-0.25, 1.55, 0.2, '#3f4f3a', 2]]) {
    for (let i = 0; i < n; i++) {
      B.box(c, 0.38, 0.07, 0.28, PX + lx + i * 0.01, 0.9 + i * 0.075, 1.0 + lz - 1.0, { ry: ry + i * 0.06, hull: 0.008 });
      B.box('#e8dcc0', 0.36, 0.05, 0.26, PX + lx + i * 0.01 + 0.012, 0.9 + i * 0.075, 1.0 + lz - 1.0, { ry: ry + i * 0.06, noEdge: true });
      B.box('#c9a456', 0.04, 0.075, 0.285, PX + lx + i * 0.01 - 0.14, 0.9 + i * 0.075, 1.0 + lz - 1.0, { ry: ry + i * 0.06, noEdge: true });
    }
  }
  B.box('#f2e6c8', 0.42, 0.02, 0.32, PX - 1.25, 0.875, 1.6, { ry: 0.15, hull: 0.006 });
  B.box('#c9973c', 0.26, 0.03, 0.16, PX - 0.8, 0.88, 1.25, { hull: 0.006 });
  B.cyl('#d4a644', 0.05, 0.06, 0.09, PX - 0.86, 0.93, 1.25, { hull: 0.008, seg: 10 });
  B.cyl(flat('#1a1416'), 0.035, 0.035, 0.01, PX - 0.86, 0.98, 1.25, { seg: 10, noEdge: true });
  B.cyl('#f4efe4', 0.004, 0.03, 0.36, PX - 0.8, 1.08, 1.22, { rz: 0.45, rx: -0.2, seg: 5 });
  for (const [dx, dz] of [[0.35, 1.05], [0.5, 1.2]]) {
    B.cyl('#efe2c0', 0.04, 0.04, 0.42, PX + dx, 0.9, dz, { rz: Math.PI / 2, ry: 0.3, seg: 10, hull: 0.008 });
    B.cyl('#b23a2c', 0.03, 0.03, 0.02, PX + dx, 0.9, dz + 0.042, { rx: Math.PI / 2, seg: 8, noEdge: true });
  }
  B.cyl('#7a4a2a', 0.018, 0.018, 0.3, PX + 0.65, 0.89, 1.65, { rz: Math.PI / 2, ry: -0.6, seg: 6 });
  B.cyl('#c9973c', 0.045, 0.045, 0.13, PX + 0.53, 0.9, 1.57, { rx: Math.PI / 2, ry: -0.6, seg: 10, hull: 0.008 });
  // carved committee chairs behind the MPs
  for (const [cx, cz, ry] of [[PX - 2.2, -1.65, 0.3], [PX - 3.25, -1.9, 0.45], [PX + 3.3, -1.7, -0.3]]) {
    const M = TM(cx, 0, cz, { ry });
    B.box('#6b4830', 0.52, 0.07, 0.5, 0, 0.48, 0, { M, hull: 0.01 });
    B.box('#7a2f2a', 0.46, 0.05, 0.44, 0, 0.53, 0.01, { M, noEdge: true });
    for (const [lx, lz] of [[-0.22, -0.21], [0.22, -0.21], [-0.22, 0.21], [0.22, 0.21]]) B.box('#5a3b26', 0.05, 0.48, 0.05, lx, 0.24, lz, { M });
    B.box('#6b4830', 0.52, 0.72, 0.06, 0, 0.9, -0.23, { M, hull: 0.01 });
    B.box('#7a2f2a', 0.38, 0.5, 0.02, 0, 0.9, -0.195, { M, noEdge: true });
    for (const sx of [-0.25, 0.25]) B.sph('#c9973c', 0.04, sx, 1.3, -0.23, { M, ws: 8, hs: 6 });
  }

  // turned-wood easel & £270,000 chalkboard right of Giles
  const ex = PX + 1.68, ez = -1.05;
  for (const [dx, rz] of [[-0.52, -0.14], [0.52, 0.14]]) {
    B.box('#7a5434', 0.09, 2.35, 0.09, ex + dx, 1.16, ez - 0.2, { rz, rx: -0.1, hull: 0.014 });
  }
  B.box('#7a5434', 0.09, 2.25, 0.09, ex, 1.12, ez - 0.8, { rx: 0.25, hull: 0.014 });
  B.sph('#c9973c', 0.05, ex - 0.36, 2.34, ez - 0.32, { ws: 8, hs: 6 });
  B.sph('#c9973c', 0.05, ex + 0.36, 2.34, ez - 0.32, { ws: 8, hs: 6 });
  const boardM = new THREE.Matrix4().makeRotationY(-0.18).multiply(new THREE.Matrix4().makeRotationX(-0.08)).setPosition(ex, 1.58, ez + 0.06);
  B.box('#7a5434', 1.76, 1.36, 0.08, 0, 0, -0.02, { M: boardM, hull: 0.02 });
  B.plane(toonMap(chalkboardTex()), 1.62, 1.22, 0, 0, 0.028, { M: boardM });
  B.box('#7a5434', 1.7, 0.05, 0.14, 0, -0.72, 0.06, { M: boardM, hull: 0.008 });
  for (const sx of [-0.45, -0.32, 0.3]) B.cyl(flat('#f4efe0'), 0.014, 0.014, 0.1, sx, -0.68, 0.08, { M: boardM, rz: Math.PI / 2, seg: 6 });
  B.box('#3a3a3e', 0.18, 0.06, 0.07, 0.55, -0.67, 0.08, { M: boardM, hull: 0.006 });
  B.box('#c9b58a', 0.18, 0.02, 0.07, 0.55, -0.635, 0.08, { M: boardM, noEdge: true });

  const giles = regChar(makeCharacter(gilesSet), PX - 0.65, 0, -0.35, 0.12, (t) => {
    const laugh = smooth((t - W.mocked + 0.2) / 0.6) * (1 - smooth((t - W.cost270 + 1.5) / 0.8));
    const pointBoard = smooth((t - W.cost270 + 1.1) / 0.7);
    const stepX = lerp(PX - 0.65, PX - 0.15, pointBoard);
    giles.g.position.set(stepX, 0, -0.35 - 0.15 * pointBoard);
    const chuckle = Math.sin(t * 14) * 0.06 * laugh;
    giles.pose({
      hip: 0.025 * Math.abs(Math.sin(t * 7)) * laugh,
      lean: -0.08 * laugh - 0.05 * pointBoard,
      head: -0.12 * laugh + chuckle,
      armR: pointBoard > 0.2
        ? { x: 0.44, y: 0.98 + 0.04 * Math.sin(t * 9), bend: 1 }
        : { hang: 0.35 + 0.18 * laugh + 0.08 * Math.sin(t * 11) * laugh, bendHang: 0.25 },
      armL: { hang: -0.25 - 0.25 * laugh, bendHang: 0.3 },
      mouth: laugh > 0.2 ? 'grin' : pointBoard > 0.3 ? 'open' : 'smile',
      blink: Math.abs((t % 3.2) - 1.1) < 0.08,
    });
  });
  const scrollMesh = cylMesh('#efe2c0', 0.032, 0.032, 0.34, 0.01, 10);
  scrollMesh.rotation.z = Math.PI / 2;
  giles.arms[1].hand.add(scrollMesh);

  const mp1 = regChar(makeCharacter(dirB), PX - 2.15, 0, -0.95, 0.38, (t) => {
    const react = smooth((t - W.noEngineer) / 0.8);
    mp1.pose({
      head: 0.1 * Math.sin(t * 3.5) * react,
      armR: { hang: 0.15, bendHang: 0.3 },
      armL: { hang: -0.15, bendHang: 0.2 },
      mouth: react > 0.4 ? 'o' : 'smile',
    });
  });
  const mp2 = regChar(makeCharacter(dirA), PX - 3.2, 0, -1.4, 0.5, (t) => {
    const react = smooth((t - W.mocked) / 0.8);
    mp2.pose({
      hip: 0.015 * Math.abs(Math.sin(t * 6)) * react,
      head: -0.08 * react + 0.05 * Math.sin(t * 9) * react,
      armR: { hang: 0.35 + 0.4 * react, bendHang: 0.9 * react },
      armL: { hang: -0.2, bendHang: 0.3 },
      mouth: react > 0.3 ? 'grin' : 'smile',
      blink: Math.abs((t % 2.9) - 1.4) < 0.08,
    });
  });


  g.add(B.build());

  // ---- frame update driven purely by t (seconds)
  function update(t, cameraPos) {
    for (const ch of chars) {
      if (ch.fn) ch.fn(t);
      ch.c.face(cameraPos, ch.baseYaw, 0.7, 0.45);
    }
  }

  const shots = [
    {
      name: 'place 3 (shots 4-5a): down from the plaque onto Giles, close on the laugh, pan to the MPs, swing to the £270,000 board',
      from: 17.25, to: 28.73,
      T: [17.25, 18.80, 20.30, 21.80, 24.60, 26.68, 28.73],
      pos: [[160.0, 2.4, 3.6], [159.6, 1.75, 2.9], [159.1, 1.6, 2.4], [158.3, 1.6, 2.5], [160.2, 1.7, 2.8], [161.0, 1.65, 2.4], [161.4, 1.62, 1.7]],
      look: [[160.0, 2.6, -2.3], [159.4, 1.45, -0.35], [159.35, 1.5, -0.4], [157.4, 1.4, -1.0], [160.6, 1.55, -0.8], [161.55, 1.6, -0.95], [161.65, 1.58, -0.95]],
      focus: [6.0, 3.3, 2.8, 3.6, 3.6, 3.4, 2.7], K: [5, 5, 5, 5, 5, 5, 5], light: LIGHT.WARM, shadow: 14, fogD: [24, 90],
    },
  ];
  return { g, update, shots };
}
