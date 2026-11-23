// "The Building That Turned Around": three places in one scene.
//   SITE (around the world origin): the telephone building turns about its rear right corner, which IS the origin.
//     prog 0 = footprint x -9..0, z 0..10, front (sign, door) facing +z; prog 1 = front facing -x.
//   BOARDROOM at x = BX, OPERATORS' ROOM at x = OX.
// Everything is driven by t (seconds); story() says how far the building has turned at any time.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, brickTex, woodTex, mudTex, plasterTex, signTex,
  Batch, boxMesh, cylMesh, building, lampPost, barrel, crate, cribStack, hullMat,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { W, SH, PHI, BX, OX, P_WHY } from './camera.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;
const frac = (x) => x - Math.floor(x);
const hash = (n) => frac(Math.sin(n * 127.1 + 3.7) * 43758.5453);

const BW = 9, BD = 10, BASE = 0.86, LIFT = 0.1; // building width, depth, height of its underside, how far the jacks lift it
const STONE = '#b9ad98', IRON = '#59666b', TIMBER = '#b98954';
const JX = [-8.5, -7.5, -6.5]; // jacks along the front, building frame
const RW = 14.6, A0 = 98 * DEG; // curved plank walk: radius, and the angle of its street end
const RAMP_LEN = 3.9, RAMP_A = Math.atan2(BD + RAMP_LEN, -4.5); // foot of the door ramp, building frame

// ---- the story clock: how far it has turned (0..1), how far it is lifted (0..1), and who is on site
export function story(t) {
  if (t < SH.setup) return { prog: 0.1 + 0.012 * (t / SH.setup), lift: 1, before: false, crew: 'push' };
  if (t < SH.push) return { prog: 0, lift: smooth((t - (W.lifted - 0.15)) / 1.1), before: true, crew: t >= SH.lift ? 'lift' : 'none' };
  if (t < SH.why) return { prog: 0.007 * smooth((t - (W.began - 0.1)) / 3), lift: 1, before: false, crew: 'push' };
  if (t < SH.hoses) return { prog: P_WHY - 0.0015 + 0.0006 * (t - SH.why), lift: 1, before: false, crew: 'none' };
  if (t < SH.door) return { prog: 0.2 + 0.3 * ((t - SH.hoses) / (SH.door - SH.hoses)), lift: 1, before: false, crew: 'none' };
  if (t < SH.last) return { prog: 0.548 + 0.0045 * (t - SH.door), lift: 1, before: false, crew: 'none', walkers: true };
  return { prog: 0.66 + 0.34 * smooth((t - SH.last) / (W.month + 0.2 - SH.last)), lift: 1, before: false, crew: 'none' };
}

const noCast = (m) => { m.userData.noCast = true; return m; };
const circleMat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
const _up = new THREE.Vector3(0, 1, 0);
function rod(B, mat, r, a, b, hull = 0) { // a thin cylinder between two points
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), dir = Bv.clone().sub(A), len = dir.length();
  const m = new THREE.Matrix4().compose(A.clone().add(Bv).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize()), new THREE.Vector3(1, 1, 1));
  B.add(new THREE.CylinderGeometry(r, r, len, 6), mat, m);
  if (hull) B.add(new THREE.CylinderGeometry(r + hull, r + hull, len, 6), hullMat, m);
}
function signBoard(B, lines, w, h, x, y, z, o = {}) { // ink backing and a painted face, facing +z before o.ry / o.M
  const { ry = 0, M = null, ...texO } = o;
  const base = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
  const m = M ? M.clone().multiply(base) : base;
  B.box(flat(INK), w + 0.12, h + 0.12, 0.06, 0, 0, 0, { M: m, noEdge: true });
  B.plane(toonMap(signTex(lines, { w: 1024, h: Math.round((1024 * h) / w), ...texO })), w, h, 0, 0, 0.04, { M: m });
}
function makeHose(color, r) {
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), toon(color));
  mesh.castShadow = true;
  const hull = new THREE.Mesh(new THREE.BufferGeometry(), hullMat);
  const grp = new THREE.Group();
  grp.add(mesh, hull);
  mesh.frustumCulled = hull.frustumCulled = false;
  return {
    grp,
    set(pts) {
      const c = new THREE.CatmullRomCurve3(pts);
      mesh.geometry.dispose();
      hull.geometry.dispose();
      mesh.geometry = new THREE.TubeGeometry(c, 72, r, 7);
      hull.geometry = new THREE.TubeGeometry(c, 72, r + 0.014, 7);
    },
  };
}
const idle = (t, ph, o = {}) => ({
  hip: 0.012 * Math.sin(t * 3.1 + ph), head: 0.05 * Math.sin(t * 1.3 + ph), mouth: 'smile', blink: frac(t / 2.7 + ph * 0.37) < 0.05,
  armL: { hang: -0.1 }, armR: { hang: 0.12 }, ...o,
});

// =====================================================================================================
// SITE
// =====================================================================================================
function buildSite(g) {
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
  return { update };
}

// =====================================================================================================
// BOARDROOM
// =====================================================================================================
function room(B, cx, cz, w, d, h, wallMat, floorMat) {
  B.box(floorMat, w, 0.2, d, cx, -0.1, cz, { noEdge: true });
  B.box(wallMat, 0.3, h, d, cx - w / 2 - 0.15, h / 2, cz);
  B.box(wallMat, 0.3, h, d, cx + w / 2 + 0.15, h / 2, cz);
  B.plane(flat('#e9dcc0'), w + 0.6, d + 0.6, cx, h, cz, { rx: Math.PI / 2 });
}

function buildBoardroom(g) {
  const B = new Batch();
  const wall = noCast(toonMap(plasterTex('#d6c59d', 5, '#ccb98e')));
  const floorM = toonMap(woodTex('#b98f5e', 3, 6, [5, 4]));
  room(B, BX, 0, 16, 12, 5, wall, floorM);
  B.box(wall, 16, 5, 0.3, BX, 2.5, -3.35);
  B.box(noCast(toonMap(woodTex('#7a5338', 4, 3, [8, 1]))), 16, 1.15, 0.1, BX, 0.575, -3.15);
  B.box('#6a4530', 16, 0.1, 0.16, BX, 1.2, -3.14);
  for (const x of [BX - 4.6, BX + 4.6]) { // tall windows
    B.plane(flat('#cfe4e0'), 1.7, 2.4, x, 2.8, -3.18);
    B.box('#6a4530', 1.9, 0.12, 0.12, x, 4.06, -3.16);
    B.box('#6a4530', 1.9, 0.12, 0.16, x, 1.56, -3.14);
    for (const dx of [-0.9, 0, 0.9]) B.box('#6a4530', 0.1, 2.5, 0.1, x + dx, 2.8, -3.16);
    B.box('#6a4530', 1.8, 0.07, 0.08, x, 2.8, -3.16, { noEdge: true });
  }
  // framed city map (its title is a label inside the world)
  B.box('#6a4530', 2.5, 1.6, 0.08, BX - 0.9, 2.75, -3.16, { hull: 0.02 });
  B.plane(toonMap(tex(640, 400, (c, w, h) => {
    const r = rng(15);
    c.fillStyle = '#efe2c0'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#b9a987'; c.lineWidth = 5;
    for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(i * 70, 70); c.lineTo(i * 70 + (r() - 0.5) * 16, h); c.stroke(); }
    for (let j = 1; j < 6; j++) { c.beginPath(); c.moveTo(0, 60 + j * 58); c.lineTo(w, 60 + j * 58 + (r() - 0.5) * 16); c.stroke(); }
    c.strokeStyle = '#7fa6ac'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 330); c.bezierCurveTo(200, 250, 380, 390, w, 300); c.stroke();
    c.fillStyle = '#b5372c'; c.beginPath(); c.arc(330, 215, 13, 0, TAU); c.fill();
    c.fillStyle = INK; c.font = 'bold 44px Georgia'; c.textAlign = 'center'; c.fillText('INDIANAPOLIS', w / 2, 48);
  })), 2.3, 1.4, BX - 0.9, 2.75, -3.11);

  // table
  const tableM = toonMap(woodTex('#8c5a3c', 6, 3, [2, 1]));
  B.box(tableM, 4.4, 0.08, 1.3, BX - 0.2, 0.78, 0, { hull: 0.02 });
  for (const [x, z] of [[-2.2, -0.5], [1.8, -0.5], [-2.2, 0.5], [1.8, 0.5]]) B.box('#6a4530', 0.12, 0.74, 0.12, BX + x, 0.37, z, { hull: 0.015 });
  // the model of the block on a green board
  B.box(toonMap(tex(256, 160, (c, w, h) => {
    c.fillStyle = '#8fae84'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e6dcc0'; c.lineWidth = 12;
    c.strokeRect(22, 20, w - 44, h - 40);
    c.beginPath(); c.moveTo(w * 0.62, 20); c.lineTo(w * 0.62, h - 20); c.stroke();
  })), 1.5, 0.04, 0.85, BX + 0.2, 0.84, -0.18, { hull: 0.012 });
  for (const [x, z, w, h, d, col] of [[-0.42, -0.45, 0.2, 0.2, 0.18, '#d9c9a3'], [-0.4, 0.05, 0.22, 0.14, 0.2, '#c9a25a'], [0.78, -0.4, 0.18, 0.26, 0.2, '#c98f6a'], [0.8, 0.02, 0.2, 0.16, 0.22, '#d9c9a3']]) B.box(col, w, h, d, BX + 0.2 + x, 0.86 + h / 2, -0.18 + z, { hull: 0.008 });
  // nameplate
  const NM = new THREE.Matrix4().makeTranslation(BX + 1.05, 0.82, -0.03).multiply(new THREE.Matrix4().makeRotationX(-0.3));
  B.box('#6a4530', 0.68, 0.05, 0.12, BX + 1.05, 0.845, -0.05, { hull: 0.01 });
  signBoard(B, ['K. VONNEGUT', 'ARCHITECT'], 0.6, 0.18, 0, 0.13, 0, { M: NM, bg: '#2f5a5a', fg: '#f3e6c2', seed: 12, pad: 0.14, worn: false });
  // candlestick telephone, papers
  const px = BX - 2.0, pz = 0.2;
  B.cyl('#2b2a30', 0.09, 0.11, 0.04, px, 0.84, pz, { hull: 0.01 });
  B.cyl('#2b2a30', 0.02, 0.025, 0.3, px, 1.0, pz, { hull: 0.008, seg: 8 });
  B.cyl('#2b2a30', 0.045, 0.03, 0.07, px, 1.17, pz + 0.03, { rx: Math.PI / 2, hull: 0.008, seg: 10 });
  B.cyl('#2b2a30', 0.03, 0.04, 0.16, px + 0.09, 1.02, pz, { hull: 0.008, seg: 8 });
  B.box('#f3ead6', 0.3, 0.008, 0.4, BX + 1.7, 0.826, -0.1, { ry: 0.2, hull: 0.006 });
  B.box('#f3ead6', 0.3, 0.008, 0.4, BX - 1.75, 0.826, -0.25, { ry: -0.3, hull: 0.006 });
  g.add(B.build());

  // the brick block: knocked over, stood up, turned about its corner
  const BK = { x: BX + 0.15, z: -0.28, w: 0.24, h: 0.4, d: 0.3 };
  const turn = new THREE.Group(), tip = new THREE.Group();
  const block = boxMesh(toonMap(brickTex('#a9573f', 5)), BK.w, BK.h, BK.d, 0.01);
  block.position.set(-BK.w / 2, BK.h / 2, BK.d / 2);
  const roofCap = boxMesh('#e6d6b4', BK.w + 0.02, 0.03, BK.d + 0.02, 0.006);
  roofCap.position.set(-BK.w / 2, BK.h + 0.015, BK.d / 2);
  tip.add(block, roofCap);
  turn.add(tip);
  turn.position.set(BK.x + BK.w / 2, 0.86, BK.z - BK.d / 2);
  g.add(turn);
  // the dinner plate
  const plate = new THREE.Group();
  const pl = cylMesh('#f3ead6', 0.16, 0.1, 0.03, 0.01, 22);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.012, 6, 22), flat('#3d6fa5'));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.017;
  const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 10), flat('#3d6fa5'));
  dot.position.set(0.06, 0.017, 0);
  plate.add(pl, rim, dot);
  const PLX = BX - 1.0, PLZ = 0.25;
  g.add(plate);

  const mgrA = makeCharacter(makeSet({ seed: 51, jacket: '#3d4a5c', trousers: '#2f3a44', tie: '#b5372c', hair: '#8a8d92', look: 0.9 }));
  const mgrB = makeCharacter(makeSet({ seed: 52, jacket: '#6b4a3a', trousers: '#4a3a34', tie: '#5a8a6a', hair: '#c9c2b6', skin: '#f1d3b0', look: 0.9 }));
  const arch = makeCharacter(makeSet({ seed: 53, jacket: '#2f7d74', trousers: '#3f4a5c', tie: '#f2b632', hair: '#4a2f22', glasses: true, look: -0.9 }));
  mgrA.g.position.set(BX - 0.6, 0, -0.8);
  mgrB.g.position.set(BX - 1.15, 0, -0.85);
  arch.g.position.set(BX + 0.95, 0, -0.8);
  g.add(mgrA.g, mgrB.g, arch.g);

  const camV = new THREE.Vector3();
  function update(t, camPos) {
    camV.copy(camPos);
    const second = t >= SH.idea; // the second visit: shots 5 and 6
    arch.g.visible = second;
    // block
    const fall = clamp01((t - W.knock - 0.08) / 0.4), up = smooth((t - W.dont) / 0.55), tn = smooth((t - W.turn + 0.1) / 0.9);
    const bounce = fall >= 1 ? 0.06 * Math.exp(-(t - W.knock - 0.48) * 9) * Math.abs(Math.sin((t - W.knock - 0.48) * 22)) : 0;
    tip.rotation.z = -(Math.PI / 2) * (fall * fall - bounce) * (1 - up);
    turn.rotation.y = (Math.PI / 2) * tn;
    // plate: spun on "dinner plate", wobbles down
    const ps = t - (W.plate - 0.75);
    const spin = ps > 0 ? 26 * (1 - Math.exp(-ps * 0.9)) : 0, wob = ps > 0 ? 0.32 * Math.exp(-ps * 0.55) * smooth(ps / 0.15) : 0;
    plate.position.set(PLX, 0.835 + 0.16 * Math.sin(wob), PLZ);
    plate.rotation.set(wob * Math.cos(spin), spin * 0.3, wob * Math.sin(spin));

    const laugh = t >= W.laughed - 0.25 && t < SH.cup, lb = Math.sin(t * 19);
    // manager A: knocks the block over, later laughs
    const reach = smooth((t - (W.knock - 0.45)) / 0.4) * (1 - smooth((t - W.knock - 0.5) / 0.5));
    if (laugh) mgrA.pose({ hip: 0.02 * Math.abs(lb), lean: 0.05 * Math.sin(t * 6), head: 0.1 + 0.05 * lb, mouth: lb > 0 ? 'open' : 'grin', armR: { x: 0.14, y: 0.8, bend: 1 }, armL: { x: -0.1, y: 0.78, bend: -1 }, blink: lb > 0.2 });
    else mgrA.pose(idle(t, 0.3, { lean: -0.1 * reach, armR: { x: lerp(0.2, 0.6, reach), y: lerp(0.5, 1.02, reach), bend: 1 }, mouth: !second && t > W.knock ? 'grin' : 'smile', head: second ? -0.08 : 0.04 }));
    // manager B: laughs and spins the plate
    const pr = smooth((t - (W.plate - 1.3)) / 0.4) * (1 - smooth((ps - 0.25) / 0.5));
    if (laugh) mgrB.pose({ hip: 0.02 * Math.abs(Math.sin(t * 17)), lean: -0.04 * Math.sin(t * 5.5), head: -0.1 + 0.05 * Math.sin(t * 17), mouth: Math.sin(t * 17) > 0 ? 'open' : 'grin', armR: { x: lerp(0.16, 0.42, pr), y: lerp(0.8, 0.95, pr), bend: 1 }, armL: { x: -0.12, y: 0.8, bend: -1 }, blink: Math.sin(t * 17) > 0.3 });
    else mgrB.pose(idle(t, 1.9, { mouth: !second && t > W.knock + 0.3 ? 'grin' : 'smile' }));
    // the architect: stands the block up, turns it
    const ar = smooth((t - (W.dont - 0.6)) / 0.5) * (1 - smooth((t - W.turn - 1.0) / 0.5));
    const ty = lerp(0.95, 1.12, up);
    arch.pose(idle(t, 3.1, {
      lean: 0.1 * ar, head: 0.06 * ar, mouth: t > W.turn + 0.8 ? 'grin' : t > W.dont - 0.2 && t < W.turn + 0.8 && Math.sin(t * 14) > 0 ? 'o' : 'smile',
      armL: { x: lerp(-0.2, -0.56 - 0.08 * tn, ar), y: lerp(0.5, ty, ar), bend: -1 },
    }));
    for (const c of [mgrA, mgrB, arch]) c.face(camV, 0, 0.6, 0.25);
  }
  return { update };
}

// =====================================================================================================
// OPERATORS' ROOM
// =====================================================================================================
function buildOperators(g) {
  const B = new Batch();
  const wall = noCast(toonMap(plasterTex('#c3ccb6', 8, '#b9c3ab')));
  const floorM = toonMap(tex(256, 256, (c, w, h) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#c9bb9c' : '#b3a586'; c.fillRect(i * 64, j * 64, 64, 64); }
    wear(c, w, h, rng(4), { stains: 5, chips: 6, scratches: 8 });
  }, [7, 6]));
  const WX = OX - 2.3; // inner face of the left wall
  room(B, OX + 4.85, -0.5, 14.3, 9, 5, wall, floorM);
  // back wall with two real window openings
  const ZB = -5.15;
  B.box(wall, 14.3, 1.0, 0.3, OX + 4.85, 0.5, ZB);
  B.box(wall, 14.3, 1.7, 0.3, OX + 4.85, 4.15, ZB);
  for (const [x0, x1] of [[WX, OX - 1.6], [OX + 0.6, OX + 1.5], [OX + 3.7, OX + 12]]) B.box(wall, x1 - x0, 2.3, 0.3, (x0 + x1) / 2, 2.15, ZB);
  for (const xc of [OX - 0.5, OX + 2.6]) {
    B.box('#6a4530', 2.3, 0.1, 0.4, xc, 1.02, ZB + 0.04);
    B.box('#6a4530', 2.3, 0.1, 0.34, xc, 3.28, ZB);
    for (const dx of [-1.1, 0, 1.1]) B.box('#6a4530', 0.09, 2.3, 0.34, xc + dx, 2.15, ZB);
    B.box('#6a4530', 2.2, 0.07, 0.3, xc, 2.3, ZB, { noEdge: true });
  }
  // switchboards along the left wall
  const boardTex = tex(256, 256, (c, w, h) => {
    const r = rng(19);
    c.fillStyle = '#4a3326'; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 7; j++) {
      c.fillStyle = '#e6d6b4'; c.fillRect(14, 14 + j * 34, w - 28, 6);
      for (let i = 0; i < 12; i++) {
        c.fillStyle = '#c9a25a'; c.beginPath(); c.arc(24 + i * 19, 34 + j * 34, 6, 0, TAU); c.fill();
        c.fillStyle = r() < 0.3 ? '#b5372c' : '#1e1516'; c.beginPath(); c.arc(24 + i * 19, 34 + j * 34, 3.4, 0, TAU); c.fill();
      }
    }
  });
  const UZ = [0, -1.3, -2.6, -3.9];
  const cab = toonMap(woodTex('#6a4530', 9, 2));
  const lampOn = flat('#ffcf5a'), lampOff = flat('#4a3a30');
  const lamps = [];
  const cordC = ['#b5372c', '#2f7d74', '#2b2a30', '#c9a25a'];
  UZ.forEach((z, u) => {
    B.box(cab, 0.38, 2.2, 1.24, WX + 0.19, 1.1, z, { hull: 0.025 });
    B.plane(toonMap(boardTex), 1.1, 1.05, WX + 0.385, 1.45, z, { ry: Math.PI / 2 });
    B.box(cab, 0.6, 0.07, 1.24, WX + 0.66, 0.82, z, { hull: 0.02 });
    B.box(cab, 0.08, 0.8, 1.24, WX + 0.42, 0.4, z);
    for (let k = 0; k < 4; k++) {
      const cz = z - 0.42 + k * 0.28;
      rod(B, toon(cordC[(k + u) % 4]), 0.012, [WX + 0.6, 0.86, cz], [WX + 0.39, 1.15 + hash(u * 7 + k) * 0.7, cz + (hash(u * 3 + k) - 0.5) * 0.3], 0.006);
      B.cyl('#c9a25a', 0.02, 0.02, 0.05, WX + 0.6, 0.88, cz, { seg: 8 });
    }
    for (let k = 0; k < 6; k++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 0.07), lampOn);
      m.position.set(WX + 0.395, 2.06, z - 0.42 + k * 0.168);
      g.add(m);
      lamps.push({ m, id: u * 6 + k });
    }
    B.box(flat(INK), 0.02, 0.13, 1.1, WX + 0.385, 2.06, z, { noEdge: true });
    // stool
    B.cyl('#8c5a3c', 0.19, 0.17, 0.06, OX - 1.15, 0.57, z, { hull: 0.015 });
    B.cyl(IRON, 0.035, 0.05, 0.54, OX - 1.15, 0.27, z, { hull: 0.012, seg: 8 });
    B.cyl(IRON, 0.2, 0.22, 0.03, OX - 1.15, 0.015, z, { seg: 12 });
  });
  // the coffee cup on the hero's shelf
  const CX = OX - 1.52, CZ = 0.26, CY = 0.855;
  B.cyl('#f3ead6', 0.12, 0.09, 0.016, CX, CY + 0.008, CZ, { hull: 0.008, seg: 20 });
  B.cyl('#f3ead6', 0.07, 0.058, 0.12, CX, CY + 0.076, CZ, { hull: 0.01, seg: 20 });
  B.cyl('#b5372c', 0.0715, 0.069, 0.022, CX, CY + 0.1, CZ, { noEdge: true, seg: 20 });
  B.cyl(flat('#4a2c1a'), 0.06, 0.06, 0.004, CX, CY + 0.137, CZ, { noEdge: true, seg: 20 });
  B.box('#f3ead6', 0.02, 0.07, 0.05, CX, CY + 0.08, CZ + 0.088, { hull: 0.008 });
  // wall clock and a notice
  B.cyl('#f3ead6', 0.3, 0.3, 0.05, OX + 1.05, 3.9, ZB + 0.2, { rx: Math.PI / 2, hull: 0.03, seg: 24 });
  B.box(flat(INK), 0.03, 0.2, 0.01, OX + 1.05, 3.98, ZB + 0.24, { noEdge: true });
  B.box(flat(INK), 0.14, 0.03, 0.01, OX + 1.11, 3.9, ZB + 0.24, { noEdge: true });
  g.add(B.build());

  // the street outside the windows: a painted row of buildings that slides once the building turns
  const cityTex = tex(1024, 512, (c, w, h) => {
    const r = rng(8);
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#9cc2c6'); gr.addColorStop(0.7, '#f1e3c4');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    let x = 0;
    const cols = ['#c98f6a', '#b7705a', '#c9a25a', '#9a6a5a', '#a9573f', '#d9c9a3'];
    while (x < w) {
      const bw = Math.min(w - x, 70 + r() * 90), bh = 170 + r() * 250;
      c.fillStyle = cols[Math.floor(r() * 6)]; c.fillRect(x, h - bh, bw, bh);
      c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(x, h - bh, bw, bh + 12);
      for (let wy = h - bh + 22; wy < h - 30; wy += 46) for (let wx = x + 14; wx < x + bw - 24; wx += 30) {
        c.fillStyle = r() < 0.35 ? '#f7d27e' : '#5d6874'; c.fillRect(wx, wy, 16, 26);
        c.lineWidth = 3; c.strokeRect(wx, wy, 16, 26);
      }
      x += bw;
    }
  }, [3, 1]);
  const city = new THREE.Mesh(new THREE.PlaneGeometry(60, 10), new THREE.MeshBasicMaterial({ map: cityTex }));
  city.position.set(OX + 2, 3.4, -11);
  g.add(city);

  // steam off the coffee
  const steam = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), circleMat('#ffffff', 0.5));
    g.add(m);
    steam.push(m);
  }

  const opBase = { hat: 'none', trousers: '#5a4636', look: -0.9 };
  const opSets = [
    makeSet({ ...opBase, seed: 61, jacket: '#2f7d74', tie: '#f2b632', hair: '#7a3b22', skin: '#f6e1c8' }),
    makeSet({ ...opBase, seed: 62, jacket: '#b5483a', tie: '#f3ead6', hair: '#2e2420', skin: '#e8c39e' }),
    makeSet({ ...opBase, seed: 63, jacket: '#8a6f9a', tie: '#d8b25a', hair: '#c79a4a', skin: '#f1d3b0', glasses: true }),
    makeSet({ ...opBase, seed: 64, jacket: '#c9a25a', tie: '#3d4a5c', hair: '#4a2f22', skin: '#f6e1c8' }),
  ];
  const ops = UZ.map((z, i) => {
    const c = makeCharacter(opSets[i]);
    c.g.position.set(OX - 1.15, 0, z);
    g.add(c.g);
    return c;
  });

  const camV = new THREE.Vector3();
  function update(t, camPos) {
    camV.copy(camPos);
    const quiet = t >= W.quiet && t < SH.idea; // "the city's phones go quiet"
    const watching = t >= SH.cup && t < SH.lift, after = t >= SH.nothing;
    for (const l of lamps) l.m.material = !quiet && hash(l.id * 3.1 + Math.floor(t * 1.6 + l.id * 0.37)) > 0.55 ? lampOn : lampOff;
    cityTex.offset.x = after ? (t - SH.nothing + 2) * 0.012 : 0;
    steam.forEach((m, i) => {
      const k = frac(t * 0.45 + i / 4);
      m.position.set(CX + 0.02 * Math.sin(k * 6 + i * 2), CY + 0.15 + 0.3 * k, CZ + 0.012 * Math.cos(k * 5 + i));
      m.scale.setScalar(0.7 + 1.6 * k);
      m.material.opacity = 0.5 * Math.sin(Math.PI * k);
    });
    ops.forEach((c, i) => {
      const blink = frac(t / 2.8 + i * 0.31) < 0.05;
      const step = Math.floor(t * 0.9 + i * 0.43), u = smooth(frac(t * 0.9 + i * 0.43) / 0.35);
      const y0 = 1.12 + 0.34 * hash(step * 1.7 + i), y1 = 1.12 + 0.34 * hash((step + 1) * 1.7 + i);
      const plug = { x: -0.5, y: lerp(y0, y1, u), bend: -1 };
      const sit = { legHang: [-1.35, -1.25], kneeHang: [1.3, 1.2] };
      let p;
      if (quiet) p = { ...sit, head: -0.08, mouth: 'o', armL: { x: -0.42, y: 1.0, bend: -1 }, armR: { x: 0.1, y: 0.75, bend: 1 } };
      else if (i === 0 && watching) { // the hero leans in and stares at her cup
        const k = smooth((t - SH.cup - 0.6) / 1.2);
        p = { ...sit, lean: 0.2 * k, head: 0.2 * k + 0.015 * Math.sin(t * 2.1), hip: 0.004 * Math.sin(t * 2.6), mouth: frac(t * 0.35) < 0.5 ? 'smile' : 'o', armL: { x: lerp(-0.5, -0.3, k), y: lerp(1.2, 0.9, k), bend: -1 }, armR: { x: lerp(0.1, -0.12, k), y: lerp(0.75, 0.9, k), bend: 1 } };
      } else if (i === 0 && after) { // nothing happened: a shrug, then back to work
        const sh = smooth((t - W.happened + 0.25) / 0.3) * (1 - smooth((t - W.happened - 1.5) / 0.5));
        const back = smooth((t - W.happened - 1.6) / 0.6);
        p = { ...sit, lean: 0.2 * (1 - smooth((t - SH.nothing - 0.8) / 0.8)), head: -0.1 * sh, hip: 0.03 * sh, mouth: back > 0.5 ? 'grin' : sh > 0.3 ? 'o' : 'smile',
          armL: sh > 0.01 ? { x: -0.42, y: lerp(0.9, 1.3, sh), bend: 1 } : { x: plug.x, y: lerp(0.95, plug.y, back), bend: -1 },
          armR: { x: lerp(0.1, 0.44, sh), y: lerp(0.78, 1.3, sh), bend: -1 } };
      } else p = { ...sit, head: 0.04 * Math.sin(t * 1.4 + i), hip: 0.006 * Math.sin(t * 2.4 + i), mouth: 'smile', armL: plug, armR: { x: -0.1, y: 0.86, bend: 1 } };
      p.blink = blink;
      c.pose(p);
      c.face(camV, -0.15, 0.6, 0.25);
    });
  }
  return { update };
}

export function buildWorld() {
  const g = new THREE.Group();
  const parts = [buildSite(g), buildBoardroom(g), buildOperators(g)];
  return { g, update(t, camPos) { for (const p of parts) p.update(t, camPos); } };
}
