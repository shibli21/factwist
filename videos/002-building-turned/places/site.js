// 002, the site round the world origin, with the boardroom (places/boardroom.js) inside it: the telephone building that turns about its rear right corner, the street, jacks, crew, hoses. Built in world coordinates (origin [0, 0, 0] in scene.js), as before.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, brickTex, woodTex, mudTex, plasterTex, signTex,
  Batch, boxMesh, cylMesh, building, lampPost, barrel, crate, cribStack, hullMat,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import { buildBoardroom } from './boardroom.js';
import {
  PHI, L, BX, OX, P_HOOK, P_WHY, P_DOOR, TAU, DEG, clamp01, smooth, lerp, frac, hash, BW, BD, BASE, LIFT, STONE, IRON, TIMBER, JX, RW, A0, RAMP_LEN, RAMP_A, story, noCast, circleMat, _up, rod, signBoard, makeHose, idle, room,
} from './layout.js';

const { W, CUT: SH } = timing;
const h = (x, y, z) => L(P_HOOK, x, y, z), w = (x, y, z) => L(P_WHY, x, y, z), d = (x, y, z) => L(P_DOOR, x, y, z);
const SITE = { shadow: 30, fogD: [40, 190] }, ROOM = { shadow: 12, fogD: [40, 190] };

export function buildSite() {
  const g = new THREE.Group();
  const B = new Batch();

  // ---- ground, streets, pavements
  B.box(toonMap(mudTex('#cdbf9f', 41, [30, 30])), 260, 1, 260, 0, -0.5, 0, { noEdge: true });
  const street = toonMap(mudTex('#8f8779', 42, [1, 14]));
  const street2 = toonMap(mudTex('#8f8779', 42, [14, 1]));
  B.box(street2, 260, 0.04, 8.5, 0, 0.02, 22.75, { noEdge: true });
  B.box(street, 8.5, 0.04, 260, -22.75, 0.021, 0, { noEdge: true });
  const walk = toonMap(mudTex('#d8ccb2', 44, [20, 1])), walkZ = toonMap(mudTex('#d8ccb2', 44, [1, 20]));
  B.box(walk, 148.5, 0.14, 2.7, 55.75, 0.07, 17.15);
  B.box(walk, 260, 0.14, 2.7, 0, 0.07, 28.35);
  B.box(walkZ, 2.7, 0.14, 148.5, -17.15, 0.07, -55.75);
  B.box(walkZ, 2.7, 0.14, 260, -28.35, 0.07, 0);

  // ---- the turning pad (half disc on the -x side), its ring tracks, the curved plank walk around it
  const padG = new THREE.CylinderGeometry(13.8, 13.8, 0.1, 56, 1, false, Math.PI - 0.12, Math.PI + 0.24);
  const padM = new THREE.Matrix4().makeTranslation(0, 0.05, 0);
  B.edge(padG, padM, 50);
  B.add(padG, toonMap(mudTex('#dccfb2', 43, [3, 3])), padM);
  const RINGS = [1.6, 3.1, 4.6, 6.1, 7.6, 9.1, 10.6, 12.1, 13.3];
  for (const r of RINGS) {
    const n = Math.ceil((Math.PI * r) / 1.5);
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 + ((i + 0.5) / n) * Math.PI;
      B.box(i % 2 ? '#a87a48' : TIMBER, (Math.PI * r) / n + 0.02, 0.12, 0.3, r * Math.cos(a), 0.16, r * Math.sin(a), { ry: Math.PI / 2 - a });
    }
  }
  const plank = toonMap(woodTex('#c39b69', 7, 5));
  const nW = 44, aW0 = 96 * DEG, aW1 = 207 * DEG;
  for (let i = 0; i < nW; i++) {
    const a = aW0 + ((i + 0.5) / nW) * (aW1 - aW0);
    B.box(plank, (RW * (aW1 - aW0)) / nW + 0.02, 0.07, 1.4, RW * Math.cos(a), 0.135, RW * Math.sin(a), { ry: Math.PI / 2 - a });
  }
  B.box(plank, 1.4, 0.07, 2.2, -1.2, 0.135, 15.2, { ry: 0.6 }); // plank path from the walk to the pavement

  // ---- hoarding sign for the new headquarters (shot 2)
  for (const x of [1.95, 4.45]) B.cyl('#8c6843', 0.08, 0.1, 3.0, x, 1.5, 14.84, { hull: 0.022 });
  signBoard(B, ['INDIANA BELL', 'NEW HEADQUARTERS', '1930'], 2.8, 1.6, 3.2, 2.05, 14.9, { seed: 4 });

  // ---- manhole the pipes and cables come out of
  B.box(toonMap(brickTex('#a9573f', 9)), 1.5, 0.42, 0.8, -2.5, 0.21, 11.9, { hull: 0.03 });
  B.box(IRON, 1.3, 0.05, 0.6, -2.5, 0.445, 11.9, { hull: 0.015 });

  // ---- dressing
  lampPost(B, -11.5, 0.14, 16.3);
  lampPost(B, 7.0, 0.14, 16.3);
  lampPost(B, -16.6, 0.14, 9.5);
  lampPost(B, -16.6, 0.14, -13);
  barrel(B, 1.6, 0, 12.6);
  barrel(B, 2.3, 0, 12.2);
  crate(B, 1.2, 0, 10.8, 0.7, 0.3);
  crate(B, 2.2, 0, 9.6, 0.8, -0.2);
  cribStack(B, 1.6, 6.4, { rollers: false });
  cribStack(B, 1.7, 3.2, { rollers: false });
  cribStack(B, 1.6, -4.0, { rollers: false });
  for (let i = 0; i < 5; i++) B.cyl('#b4bec0', 0.12, 0.12, 1.0, 1.1 + (i % 3) * 0.26 + (i > 2 ? 0.13 : 0), 0.12 + (i > 2 ? 0.21 : 0), 8.1, { rx: Math.PI / 2, hull: 0.02, seg: 12 });
  g.add(B.build());

  // ---- the city around the lot
  for (const [o, x, z, ry] of [
    [{ W: 9, D: 12, floors: 4, brick: '#c98f6a', seed: 71 }, 8.4, 6, -Math.PI / 2],
    [{ W: 9, D: 14, floors: 7, brick: '#9a6a5a', seed: 72 }, 8.6, -9, -Math.PI / 2],
    [{ W: 10, D: 9, floors: 5, brick: '#b7705a', seed: 73 }, -31, -24, 0],
    [{ W: 9, D: 9, floors: 8, brick: '#c9a25a', seed: 74 }, -20, -25, 0],
    [{ W: 10, D: 9, floors: 4, brick: '#a9573f', seed: 75 }, -9, -24, 0],
    [{ W: 9, D: 9, floors: 7, brick: '#c98f6a', seed: 76 }, 2, -25, 0],
    [{ W: 10, D: 9, floors: 5, brick: '#b7705a', seed: 77 }, 19, -24, 0],
    [{ W: 10, D: 9, floors: 6, brick: '#c9a25a', seed: 78 }, 19, 5, -Math.PI / 2],
    [{ W: 10, D: 9, floors: 5, brick: '#9a6a5a', seed: 79 }, -34.5, -8, Math.PI / 2],
    [{ W: 10, D: 9, floors: 3, brick: '#c98f6a', seed: 80 }, -34.5, 6, Math.PI / 2],
    [{ W: 10, D: 9, floors: 4, brick: '#b7705a', seed: 81 }, -15, 34.5, Math.PI],
    [{ W: 10, D: 9, floors: 6, brick: '#c9a25a', seed: 82 }, -2, 34.5, Math.PI],
  ]) {
    const b = building({ roof: false, litRatio: 0.15, ...o });
    b.position.set(x, 0, z);
    b.rotation.y = ry;
    g.add(b);
  }

  // ---- the old foundation: seen only before the building rolls
  const skirt = new THREE.Group();
  const SK = new Batch();
  SK.box(toonMap(brickTex(STONE, 3)), BW + 0.16, 0.66, BD + 0.16, -BW / 2, 0.33, BD / 2, { hull: 0.03 });
  skirt.add(SK.build());
  g.add(skirt);

  // ---- the lifting jacks along the front (shot 8a); the rams rise with the building
  const liftRig = new THREE.Group();
  const LJ = new Batch();
  const rams = [], cranks = [];
  for (const x of [...JX, -2.6, -1.4]) {
    LJ.box('#4f5a5e', 0.5, 0.08, 0.5, x, 0.14, BD + 0.3, { hull: 0.02 });
    LJ.cyl(IRON, 0.1, 0.16, 0.3, x, 0.33, BD + 0.3, { hull: 0.02 });
    const ram = new THREE.Group();
    const th = cylMesh('#b9c2c2', 0.055, 0.055, 0.34, 0.014, 10);
    th.position.y = 0.45;
    const cap = boxMesh('#4f5a5e', 0.34, 0.06, 0.34, 0.016);
    cap.position.y = 0.63;
    ram.add(th, cap);
    ram.position.set(x, 0, BD + 0.3);
    liftRig.add(ram);
    rams.push(ram);
    const crank = new THREE.Group();
    const bar = cylMesh('#3f474a', 0.022, 0.022, 0.56, 0.012, 8);
    bar.rotation.z = Math.PI / 2;
    crank.add(bar);
    crank.position.set(x, 0.56, BD + 0.3);
    liftRig.add(crank);
    cranks.push(crank);
  }
  liftRig.add(LJ.build());
  g.add(liftRig);

  // ---- everything that turns: rot (the pivot) > car (lifted by the jacks) > building, timbers, rollers, ramp
  const rot = new THREE.Group();
  const car = new THREE.Group();
  rot.add(car);
  g.add(rot);
  const bld = building({
    W: BW, D: BD, floors: 6, gh: 3.0, brick: '#a9573f', seed: 5, litRatio: 0.8,
    sign: { w: 4.4, h: 1.25, lines: ['INDIANA BELL', 'TELEPHONE CO.'] },
  });
  bld.position.set(-BW / 2, BASE, BD / 2);
  car.add(bld);

  const R = new Batch();
  for (const r of RINGS) { // rollers ride the ring tracks, each one pointing at the pivot
    const n = Math.ceil(((Math.PI / 2) * r) / 1.0);
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 + ((i + 0.5) / n) * (Math.PI / 2), x = r * Math.cos(a), z = r * Math.sin(a);
      if (x < -BW + 0.35 || x > -0.35 || z < 0.35 || z > BD - 0.35) continue;
      R.cyl('#b4bec0', 0.17, 0.17, 1.0, x, 0.39 - LIFT, z, { rz: Math.PI / 2, ry: -a, hull: 0.02, seg: 12 });
    }
  }
  const tA = toonMap(woodTex(TIMBER, 11, 2)), tB = toonMap(woodTex('#a87a48', 12, 2));
  for (let z = 0.5; z < BD; z += 1.5) R.box(tA, BW + 0.3, 0.2, 0.3, -BW / 2, 0.56, z); // lower layer, along x
  for (let x = -8.5; x < 0; x += 1.0) R.box(tB, 0.3, 0.2, BD + 1.2, x, 0.76, BD / 2); // upper layer, along z, ends stick out
  R.box(tA, BW + 0.3, 0.2, 0.3, -BW / 2, 0.76, BD + 0.75); // the sill the push jacks bear on
  // the door ramp: hinged at the door, its wheeled foot rides the curved plank walk
  const alpha = Math.atan((BASE - 0.2) / RAMP_LEN), rl = Math.hypot(RAMP_LEN, BASE - 0.2);
  const RM = new THREE.Matrix4().makeTranslation(-4.5, BASE, BD).multiply(new THREE.Matrix4().makeRotationX(alpha));
  R.box(plank, 1.5, 0.07, rl, 0, -0.035, rl / 2, { M: RM, hull: 0.02 });
  for (const sx of [-1, 1]) {
    for (const z of [0.12, rl * 0.35, rl * 0.68, rl - 0.1]) R.box('#8c6843', 0.07, 0.95, 0.07, sx * 0.72, 0.47, z, { M: RM, hull: 0.015 });
    R.box('#a98052', 0.06, 0.06, rl, sx * 0.72, 0.95, rl / 2, { M: RM, hull: 0.012 });
    R.box('#a98052', 0.04, 0.04, rl, sx * 0.72, 0.5, rl / 2, { M: RM, noEdge: true });
    R.cyl(IRON, 0.08, 0.08, 0.1, sx * 0.6, -0.11, rl - 0.12, { M: RM, rz: Math.PI / 2, hull: 0.015, seg: 12 });
  }
  car.add(R.build());

  // push jacks: screw, body and a raked brace; the levers are worked by the crew
  const pushRig = new THREE.Group();
  const PR = new Batch();
  const levers = [];
  for (const x of JX) {
    PR.cyl('#b9c2c2', 0.055, 0.055, 0.8, x, 0.76, BD + 1.3, { rx: Math.PI / 2, hull: 0.014, seg: 10 });
    PR.box(IRON, 0.28, 0.3, 0.44, x, 0.76, BD + 1.9, { hull: 0.02 });
    PR.box(tB, 0.26, 0.26, 1.5, x, 0.42, BD + 2.7, { rx: 0.5, hull: 0.02 });
    PR.cyl('#8c6843', 0.06, 0.07, 0.7, x, 0.2, BD + 3.35, { rx: -0.25, hull: 0.02, seg: 8 });
    const lv = new THREE.Group();
    const bar = boxMesh('#3f474a', 0.05, 0.8, 0.05, 0.014);
    bar.position.y = 0.4;
    lv.add(bar);
    lv.position.set(x, 0.9, BD + 1.9);
    pushRig.add(lv);
    levers.push(lv);
  }
  pushRig.add(PR.build());
  car.add(pushRig);

  // people at the windows: flat head-and-shoulders shapes just inside the glass
  const bustTex = tex(128, 112, (c, w, h) => {
    c.fillStyle = '#4a3336';
    c.beginPath(); c.ellipse(w / 2, h * 1.05, w * 0.4, h * 0.5, 0, 0, TAU); c.fill();
    c.beginPath(); c.arc(w / 2, h * 0.36, h * 0.27, 0, TAU); c.fill();
  });
  const bustMat = new THREE.MeshBasicMaterial({ map: bustTex, alphaTest: 0.5, side: THREE.DoubleSide });
  const bustGeo = new THREE.PlaneGeometry(0.72, 0.63);
  const busts = [];
  const br = rng(77);
  for (const s of [{ w: BW, ry: 0, pos: [0, 0, BD / 2] }, { w: BD, ry: Math.PI / 2, pos: [BW / 2, 0, 0] }, { w: BD, ry: -Math.PI / 2, pos: [-BW / 2, 0, 0] }]) {
    const side = new THREE.Group();
    side.rotation.y = s.ry;
    side.position.set(...s.pos);
    const nb = Math.max(1, Math.floor((s.w - 1.6) / 1.7) + 1);
    for (let f = 0; f < 6; f++) for (let b = 0; b < nb; b++) {
      const x = (b - (nb - 1) / 2) * 1.7;
      if (s.ry === 0 && f === 0 && Math.abs(x) < 2.7) continue; // behind the sign
      if (br() > 0.6) continue;
      const m = new THREE.Mesh(bustGeo, bustMat);
      m.position.set(x + (br() - 0.5) * 0.2, 3.0 + f * 1.95 + 0.38 + 0.31, -0.3);
      m.userData = { x: m.position.x, ph: br() * 9 };
      side.add(m);
      busts.push(m);
    }
    bld.add(side);
  }

  // ---- hoses and cables from the manhole to the front wall
  const hoses = [makeHose('#2f3a44', 0.075), makeHose('#b5483a', 0.055), makeHose('#c9b48a', 0.06)];
  for (const h of hoses) g.add(h.grp);

  // ---- the snail and the measuring board (shot 10), placed in the building's frame at that moment
  const snailSet = new THREE.Group();
  snailSet.rotation.y = PHI(P_WHY);
  const boardG = new THREE.Group();
  const SB = new Batch();
  SB.cyl('#8c6843', 0.045, 0.055, 1.0, 0, 0.5, -0.05, { hull: 0.018, seg: 8 });
  signBoard(SB, ['15 INCHES', 'AN HOUR'], 1.0, 0.6, 0, 0.98, 0, { seed: 21, bg: '#f1e4c3', fg: '#b5372c', font: '"Arial Black", Impact, sans-serif', weight: '900', pad: 0.12 });
  boardG.add(SB.build());
  boardG.rotation.y = -Math.PI / 2;
  boardG.position.set(-9.55, 0.1, 7.95);
  snailSet.add(boardG);
  const snail = new THREE.Group();
  const SN = new Batch();
  SN.sph('#e2c08c', 0.05, 0, 0.035, -0.02, { sx: 0.9, sy: 0.62, sz: 3.2, hull: 0.012, ws: 12, hs: 8 });
  const shellTex = tex(128, 128, (c, w, h) => {
    c.fillStyle = '#b5713f'; c.fillRect(0, 0, w, h);
    c.strokeStyle = INK; c.lineWidth = 9;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, i * 26 - 10); c.lineTo(w, i * 26 + 16); c.stroke(); }
  });
  SN.sph(toonMap(shellTex), 0.085, 0, 0.125, 0.03, { sx: 0.7, sy: 1, sz: 1, hull: 0.014, ws: 14, hs: 10 });
  for (const sx of [-1, 1]) {
    SN.cyl('#e2c08c', 0.008, 0.011, 0.11, sx * 0.022, 0.1, -0.15, { rx: -0.35, hull: 0.007, seg: 6 });
    SN.sph(flat(INK), 0.016, sx * 0.022, 0.155, -0.17, {});
  }
  snail.add(SN.build());
  snailSet.add(snail);
  g.add(snailSet);

  // ---- the banner the last shot rests on
  const banner = new THREE.Group();
  const BN = new Batch();
  for (const z of [-6.35, -2.65]) BN.cyl('#8c6843', 0.07, 0.09, 3.5, -16.6, 1.89, z, { hull: 0.022, seg: 8 });
  banner.add(BN.build());
  const clothGeo = new THREE.PlaneGeometry(3.6, 1.05);
  clothGeo.translate(0, -0.525, 0);
  const cloth = new THREE.Group();
  const face = new THREE.Mesh(clothGeo, new THREE.MeshBasicMaterial({ map: signTex(['TURNED 90°'], { w: 1024, h: 300, bg: '#f1e4c3', fg: '#b5372c', font: '"Arial Black", Impact, sans-serif', weight: '900', pad: 0.14, seed: 23 }), side: THREE.DoubleSide }));
  const backing = new THREE.Mesh(new THREE.PlaneGeometry(3.74, 1.19).translate(0, -0.525, -0.01), new THREE.MeshBasicMaterial({ color: INK, side: THREE.DoubleSide }));
  cloth.add(backing, face);
  cloth.rotation.y = -Math.PI / 2;
  cloth.position.set(-16.62, 3.5, -4.5);
  banner.add(cloth);
  g.add(banner);

  // ---- people on site
  const crewBase = { hat: 'cap', hatColor: '#5b6f8a', jacket: '#4f7fb5', trousers: '#3f4a5c', tie: '#3f4a5c', look: -0.9 };
  const crew = [
    makeCharacter(makeSet({ ...crewBase, seed: 31, skin: '#f1d3b0', hair: '#4a2f22' })),
    makeCharacter(makeSet({ ...crewBase, seed: 32, skin: '#e8c39e', hair: '#2e2420', jacket: '#5a8a6a', hatColor: '#6b5a44' })),
    makeCharacter(makeSet({ ...crewBase, seed: 33, skin: '#f6e1c8', hair: '#c79a4a', jacket: '#c9793a' })),
  ];
  for (const c of crew) rot.add(c.g);
  const townSets = [
    makeSet({ seed: 41, hat: 'bowler', hatColor: '#3a3336', jacket: '#6b4a3a', trousers: '#4a3a34', tie: '#b5483a', look: -0.9 }),
    makeSet({ seed: 42, hat: 'top', hatColor: '#2b2a30', jacket: '#3d4a5c', trousers: '#8a8d92', tie: '#d8b25a', hair: '#8a8d92', glasses: true, look: 0.9 }),
    makeSet({ seed: 43, hat: 'none', jacket: '#2f7d74', trousers: '#5a4636', tie: '#f2b632', hair: '#7a3b22', skin: '#f1d3b0', look: -0.9 }),
    makeSet({ seed: 44, hat: 'bowler', hatColor: '#5a4636', jacket: '#8a6f9a', trousers: '#3f4a5c', tie: '#f3ead6', hair: '#2e2420', skin: '#e8c39e', look: 0.9 }),
    makeSet({ seed: 45, hat: 'cap', hatColor: '#7a5338', jacket: '#c9a25a', trousers: '#5a4636', tie: '#5a4636', hair: '#c79a4a', look: -0.9 }),
  ];
  const watchers = [[-12.4, 16.9, 0], [-13.3, 17.4, 1], [-9.6, 17.0, 3], [-17.3, 12.6, 4], [-17.0, 11.4, 2], [-17.2, -9.4, 0], [5.6, 17.1, 4]].map(([x, z, k], i) => {
    const c = makeCharacter(townSets[k]);
    c.g.position.set(x, 0.14, z);
    g.add(c.g);
    return { c, ph: i * 1.7 };
  });
  const walkers = [];
  for (let i = 0; i < 14; i++) {
    const c = makeCharacter(townSets[(i * 2 + 1) % 5]);
    g.add(c.g);
    walkers.push({ c, i, out: i % 3 === 2 });
  }

  // ---- where a walker is, s metres along the way from the pavement to the door
  const P0 = [3.4, 0.14, 17.0], P1 = [-0.4, 0.14, 16.0], PA = [RW * Math.cos(A0), 0.17, RW * Math.sin(A0)];
  const l1 = Math.hypot(P1[0] - P0[0], P1[2] - P0[2]), l2 = Math.hypot(PA[0] - P1[0], PA[2] - P1[2]);
  function wayAt(s, prog) {
    const phi = PHI(prog), c = Math.cos(phi), sn = Math.sin(phi);
    const ag = RAMP_A - phi, l3 = RW * (ag - A0), l4 = RAMP_LEN + 0.1;
    if (s < l1) return [lerp(P0[0], P1[0], s / l1), 0.14, lerp(P0[2], P1[2], s / l1)];
    s -= l1;
    if (s < l2) return [lerp(P1[0], PA[0], s / l2), lerp(0.14, 0.17, s / l2), lerp(P1[2], PA[2], s / l2)];
    s -= l2;
    if (s < l3) { const a = A0 + s / RW; return [RW * Math.cos(a), 0.17, RW * Math.sin(a)]; }
    s = Math.min(l4, s - l3);
    const z = BD + RAMP_LEN - s, y = lerp(0.2, BASE, clamp01(s / RAMP_LEN)) + LIFT;
    return [-4.5 * c + z * sn, y, 4.5 * sn + z * c];
  }
  const wayLen = (prog) => l1 + l2 + RW * (RAMP_A - PHI(prog) - A0) + RAMP_LEN + 0.1;

  const camV = new THREE.Vector3();
  function update(t, camPos) {
    const S = story(t), phi = PHI(S.prog), cph = Math.cos(phi), sph = Math.sin(phi);
    camV.copy(camPos);
    rot.rotation.y = phi;
    car.position.y = LIFT * S.lift;
    skirt.visible = liftRig.visible = S.before;
    pushRig.visible = !S.before;
    for (const m of busts) m.position.x = m.userData.x + 0.05 * Math.sin(t * 1.1 + m.userData.ph);

    // lifting jacks: cranks turn, rams and building rise together
    const turning = S.crew === 'lift';
    rams.forEach((r, i) => { r.position.y = LIFT * S.lift; cranks[i].rotation.y = turning ? (t - SH.lift) * 3.2 + i * 1.3 : i * 1.3; });
    // push levers: pumped from just before "began to push"
    const pumping = S.crew === 'push';
    levers.forEach((lv, i) => { lv.rotation.z = pumping ? -0.45 - 0.3 * Math.sin((t * 1.5 + i * 0.31) * TAU) : -0.3; });

    // crew: three men, at the lifting jacks (shot 8a) or the push levers
    crew.forEach((c, i) => {
      c.g.visible = S.crew !== 'none';
      if (!c.g.visible) return;
      c.g.rotation.y = -phi;
      const blink = frac(t / 2.9 + i * 0.4) < 0.05;
      if (S.crew === 'lift') {
        c.g.position.set(JX[i] + 0.42, 0.1, BD + 1.1);
        const a = (t - SH.lift) * 3.2 + i * 1.3;
        c.pose({
          hip: -0.2 + 0.015 * Math.sin(a), lean: 0.12, legs: { L: { x: -0.14, y: 0 }, R: { x: 0.16, y: 0 } },
          armL: { x: -0.42 + 0.25 * Math.cos(a), y: 0.68 + 0.04 * Math.sin(a), bend: -1 },
          armR: { x: -0.3 + 0.25 * Math.cos(a), y: 0.72 + 0.04 * Math.sin(a), bend: -1 },
          head: 0.08, mouth: S.lift > 0.6 ? 'grin' : 'smile', blink,
        });
      } else {
        c.g.position.set(JX[i] + 0.62, 0.1, BD + 1.95);
        const th = levers[i].rotation.z, tx = -Math.sin(th) * 0.78 - 0.62, ty = 0.9 + Math.cos(th) * 0.78 - 0.1 + LIFT;
        const k = (-th - 0.15) / 0.6;
        c.pose({
          hip: -0.05 - 0.05 * k, lean: 0.05 + 0.12 * k, legs: { L: { x: -0.16, y: 0 }, R: { x: 0.2, y: 0 } },
          armL: { x: tx, y: ty + 0.05 + 0.05 * k, bend: -1 }, armR: { x: tx + 0.06, y: ty - 0.08 + 0.05 * k, bend: -1 },
          head: 0.05, mouth: k > 0.6 ? 'o' : 'smile', blink,
        });
      }
      c.face(camV, 0, 0.6, 0.3);
    });

    // townspeople watching from the pavements
    for (const w of watchers) {
      w.c.pose(idle(t, w.ph, { head: 0.1 + 0.05 * Math.sin(t * 0.9 + w.ph), mouth: hash(w.ph) > 0.5 ? 'o' : 'smile' }));
      w.c.face(camV);
    }

    // people going in and out over the ramp (shot 12)
    const Lw = wayLen(S.prog);
    for (const w of walkers) {
      w.c.g.visible = !!S.walkers;
      if (!S.walkers) continue;
      let s = frac((t * 1.05 + w.i * (Lw / 14) + 3.0) / Lw) * Lw;
      if (w.out) s = Lw - s;
      const p = wayAt(s, S.prog), q = wayAt(s + (w.out ? -0.2 : 0.2), S.prog);
      w.c.g.visible = s < Lw - 0.25 && s > 0.3;
      w.c.g.position.set(p[0], p[1], p[2]);
      const fx = p[0] - camV.x, fz = p[2] - camV.z; // screen right = (-fz, 0, fx)
      const dir = (q[0] - p[0]) * -fz + (q[2] - p[2]) * fx >= 0 ? 1 : -1;
      const pose = walkPose(t * 1.05 + w.i * 0.37);
      pose.mouth = 'smile';
      pose.blink = frac(t / 2.6 + w.i * 0.3) < 0.05;
      w.c.pose(pose);
      w.c.face(camV, 0, 0.6, 0.3);
      w.c.root.scale.x = dir;
    }

    // hoses: one end on the manhole, the other on the front wall; the loops open out as the wall leaves
    hoses.forEach((h, k) => {
      const ax = -2.9 + k * 0.4, az = 11.9, lx = -2.9 + k * 0.4, lz = BD + 0.03;
      const bx = lx * cph + lz * sph, bz = -lx * sph + lz * cph, by = BASE + LIFT * S.lift + 0.45 - k * 0.12;
      const nx = sph, nz = cph; // the front wall's outward direction
      const gx = bx + nx * 0.55, gz = bz + nz * 0.55; // where the hose reaches the ground
      const dx = gx - ax, dz = gz - (az + 0.5), dist = Math.hypot(dx, dz) || 1e-3, px = -dz / dist, pz = dx / dist;
      const amp = Math.min(1.5, 0.33 * Math.sqrt(Math.max(0, 22 - dist))) * (0.85 + 0.15 * k), waves = 2.5 + 0.5 * k;
      const pts = [new THREE.Vector3(ax, 0.47, az), new THREE.Vector3(ax, 0.42, az + 0.3), new THREE.Vector3(ax, 0.3, az + 0.5)];
      for (let j = 1; j < 24; j++) {
        const s = j / 24, wv = amp * Math.sin(Math.PI * s) * Math.sin(TAU * waves * s + k * 2.1);
        pts.push(new THREE.Vector3(ax + dx * s + px * wv, 0.3 + 0.012 * k, az + 0.5 + dz * s + pz * wv));
      }
      pts.push(new THREE.Vector3(gx, 0.3, gz), new THREE.Vector3(bx + nx * 0.2, by - 0.25, bz + nz * 0.2), new THREE.Vector3(bx, by, bz));
      h.set(pts);
    });

    // snail and board
    const inWhy = t >= SH.why && t < SH.hoses;
    snailSet.visible = inWhy;
    if (inWhy) {
      const d = t - SH.why, pulse = Math.sin(d * 5.5);
      snail.position.set(-10.15, 0.22, 8.95 - 0.06 * d - 0.006 * pulse);
      snail.scale.set(1.5, 1.5 * (1 - 0.04 * pulse), 1.5 * (1 + 0.07 * pulse));
      const k = clamp01((t - W.fifteen + 0.1) / 0.3), ov = 1 + 0.18 * Math.sin(Math.PI * k);
      boardG.visible = t > W.fifteen - 0.1;
      boardG.scale.setScalar(Math.max(0.01, smooth(k) * ov));
    }

    // banner unfurls on "ninety"
    banner.visible = t >= SH.last;
    const u = smooth((t - W.ninety) / 0.5);
    cloth.scale.y = Math.max(0.02, u);
    cloth.rotation.x = 0.03 * Math.sin(t * 2.3) * u;
  }

  // ---- the camera (world coordinates)
  const shots = [
    { name: 'shot 1 hook: crew at the push jacks, crane up the front to the sign and windows', from: SH.hook, to: SH.setup,
      T: [0, 2.2, 4.8],
      pos: [h(-9.9, 0.7, 14.5), h(-9.6, 1.6, 14.9), h(-8.0, 4.6, 17.4)],
      look: [h(-7.7, 0.8, 11.5), h(-7.2, 1.8, 10.8), h(-4.8, 6.5, 10)],
      focus: [3.4, 4.5, 8.5], K: [6, 6, 7], light: LIGHT.WARM, ...SITE },
    { name: 'shot 2 setup: hoarding sign, crane up and across to the old building', from: SH.setup, to: SH.plan,
      T: [5.16, 6.6, 9.6, 10.9],
      pos: [[4.5, 2.0, 18.9], [4.0, 2.2, 19.3], [-3.4, 5.2, 23.0], [-4.4, 5.8, 23.8]],
      look: [[3.2, 2.05, 14.9], [3.0, 2.1, 14.9], [-4.2, 5.2, 9.5], [-4.5, 5.8, 9]],
      focus: [4.1, 4.5, 13, 14.5], K: [7, 7, 8, 8], light: LIGHT.WARM, ...SITE },
    { name: 'shot 8a lift: track along the jacks as the building rises off its foundation', from: SH.lift, to: SH.push,
      T: [33.35, 34.9, 36.0],
      pos: [[-10.2, 0.8, 12.9], [-9.5, 0.8, 12.6], [-9.3, 0.85, 12.7]],
      look: [[-7.8, 0.7, 10.5], [-7.6, 0.72, 10.45], [-7.5, 0.75, 10.4]],
      focus: [3.2, 2.9, 2.6], K: [6, 6, 6], light: LIGHT.WARM, shadow: 16, fogD: [40, 190] },
    { name: 'shot 8b push: low by the rollers, rise as the crew push', from: SH.push, to: SH.nothing,
      T: [36.1, 37.3, 38.2],
      pos: [[-10.2, 0.45, 13.4], [-9.8, 0.6, 14.0], [-9.2, 0.85, 14.8]],
      look: [[-7.8, 0.55, 10.6], [-7.6, 0.7, 10.8], [-7.4, 0.9, 11.0]],
      focus: [3.4, 3.8, 4.2], K: [6, 6, 6], light: LIGHT.WARM, shadow: 16, fogD: [40, 190] },
    { name: 'shot 10 why: ground level, the snail passes the building beside the measuring board', from: SH.why, to: SH.hoses,
      T: [44.15, 46.4, 49.0],
      pos: [w(-11.9, 0.42, 9.6), w(-11.5, 0.42, 9.0), w(-11.3, 0.4, 8.8)],
      look: [w(-10.1, 0.6, 8.7), w(-10.0, 0.62, 8.45), w(-10.1, 0.55, 8.35)],
      focus: [2.0, 1.8, 1.4], K: [5, 5, 4], light: LIGHT.COOL, shadow: 14, fogD: [40, 190] },
    { name: 'shot 11 hoses: look down on the hoses and cables paying out', from: SH.hoses, to: SH.door,
      T: [49.28, 51.2, 53.0],
      pos: [[-0.6, 3.0, 15.2], [-1.4, 3.6, 15.6], [-2.4, 4.3, 15.9]],
      look: [[-4.0, 0.4, 10.6], [-5.0, 0.5, 9.6], [-6.2, 0.6, 8.6]],
      focus: [6.5, 7.5, 8.8], K: [8, 8, 8], light: LIGHT.COOL, shadow: 22, fogD: [40, 190] },
    { name: 'shot 12 door: push toward the ramp and the front door', from: SH.door, to: SH.last,
      T: [53.16, 55.6, 58.3],
      pos: [d(-8.8, 1.9, 16.8), d(-8.3, 1.9, 16.2), d(-7.8, 1.9, 15.6)],
      look: [d(-4.6, 1.3, 12.4), d(-4.5, 1.4, 12.0), d(-4.5, 1.5, 11.6)],
      focus: [6.0, 5.5, 5.0], K: [6, 6, 6], light: LIGHT.COOL, shadow: 18, fogD: [40, 190] },
    { name: 'shot 13 last: high over the street as the turn finishes, down to rest on the banner', from: SH.last, to: SH.end,
      T: [58.5, 60.4, 61.5],
      pos: [[-25, 9, 7], [-24.5, 6, -1.5], [-21.3, 3.1, -3.6]],
      look: [[-6, 6, 0], [-13, 4.2, -4.2], [-16.6, 3.0, -4.5]],
      focus: [20, 13, 4.8], K: [8, 7, 5], light: LIGHT.GOLD, ...SITE },
  ];
  // The boardroom (x = BX) is part of this place: its shots see the site's ground below its floor.
  const boardroom = buildBoardroom();
  g.add(boardroom.g);
  return {
    g,
    update(t, camPos) { update(t, camPos); boardroom.update(t, camPos); },
    shots: [...shots, ...boardroom.shots],
  };
}
