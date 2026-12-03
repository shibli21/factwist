// 052 place: THE REVEAL (CUT.s8): one pontoon, cut open, floating on a clear lake. One continuous flight.
//   "A hollow concrete box"            its road deck swings open on a hinge at the far end: it is hollow
//   "weighs less than the water ..."   a small red arrow (its weight) presses down; four big blue arrows (the water
//                                      it pushes aside) push up under it; the lake is see-through so they show
//   "96 sealed cells"                  the walls of its 8 x 12 cells light up
//   "One hole floods one cell"         a hole opens in the side wall; water jets into that one cell and fills it; the
//                                      pontoon barely dips
//   "workers took out the watertight doors"   the yellow doors in every cell wall slide away into the walls
//   "the storm's water ran from cell to cell" rain; the water spreads from cell to cell and the pontoon settles low
// Space: the water at y = 0. The pontoon (pontoon space: x across, 10 m; z along, 24 m; y up from its bottom, 4.4 m)
// floats with its bottom at y = -2.2. The camera starts low at its near corner and rises to look down into the cells.
import * as THREE from 'three';
import { paint, matte, mapped, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, forestHill } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { puffs } from '@kit/toy/fx.js';
import { waterJet } from '@kit/toy/jet.js';
import { ease } from '@kit/actor';
import { concrete, arrow, rain } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LIGHT = { ...sunAt(MOOD.DAY, 70, 40), top: '#5d92d0', hazeD: 0.003 };
const PW = 10, PL = 24, PH = 4.4, DRAFT = 2.2, NX = 8, NZ = 12, CW = PW / NX, CL = PL / NZ;
const FLOOR = 0.3, WALL = 0.12, OUTER = 0.25, DOOR_H = 3.0;
const HOLE = [7, 9]; // the cell with the hole: next to the +x side wall, near the camera's end
const cx = (ix) => -PW / 2 + (ix + 0.5) * CW, cz = (iz) => -PL / 2 + (iz + 0.5) * CL;
const cl = (u) => Math.max(0, Math.min(1, u));

// how far the pontoon has settled (m) and its tilt, at t
const dip = (t) => 0.12 * ease((t - W.floods) / 0.9) + 1.9 * ease((t - (W.storms - 0.4)) / 2.4);
const tilt = (t) => 0.05 * ease((t - (W.storms - 0.4)) / 2.4);
// the water in cell (ix, iz), as a height above its floor
function level(ix, iz, t) {
  if (ix === HOLE[0] && iz === HOLE[1]) return (DRAFT - FLOOR + 0.1) * ease((t - (W.hole + 0.15)) / 1.0) + (PH - DRAFT - 0.55) * ease((t - W.storms) / 2);
  const d = Math.hypot(ix - HOLE[0], iz - HOLE[1]);
  return (PH - FLOOR - 0.45) * ease((t - (W.storms - 0.1 + d * 0.13)) / 1.0);
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];

  // ---- the lake: see-through, so what is under the water shows; a sandy bed far below; hills ----
  const sea = makeSea({ size: 700, color: '#2a86a6', swell: 80, ripple: 9, chop: 0.3, rough: 0.2, patches: 0.04 });
  sea.mat.transparent = true;
  sea.mat.opacity = 0.45;
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  g.add(M(new THREE.PlaneGeometry(400, 400), matte('#5f8a8e', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -14, 0], cast: false }));
  const br = rng(3);
  for (let i = 0; i < 40; i++) g.add(M(new THREE.IcosahedronGeometry(0.6 + br() * 1.4, 0), matte('#4f7276', 1), { at: [-30 + br() * 60, -13.6, -30 + br() * 60], cast: false }));
  g.add(at(forestHill({ w: 500, h: 40, d: 120, trees: 4000, seed: 31, size: 1.5, base: '#3a5a3a' }), 0, -4, -260));
  g.add(at(forestHill({ w: 300, h: 30, d: 120, trees: 2500, seed: 32, size: 1.4, base: '#3a5a3a' }), -260, -4, -60));

  // ---- the pontoon ----
  const pon = new THREE.Group();
  g.add(pon);
  pon.userData.floats = true;
  const shell = concrete(81, [3, 1], '#a9adb0', 0.7);
  pon.add(M(new THREE.BoxGeometry(PW, FLOOR, PL), shell, { at: [0, FLOOR / 2, 0] }));
  for (const s of [-1, 1]) {
    pon.add(M(new THREE.BoxGeometry(OUTER, PH, PL), shell, { at: [s * (PW / 2 - OUTER / 2), PH / 2, 0] }));
    pon.add(M(new THREE.BoxGeometry(PW, PH, OUTER), shell, { at: [0, PH / 2, s * (PL / 2 - OUTER / 2)] }));
  }
  // a red water line and a white draft scale on the outside
  for (const s of [-1, 1]) {
    pon.add(M(new THREE.BoxGeometry(0.02, 0.18, PL + 0.02), paint('#b2302c', { roughness: 0.35 }), { at: [s * (PW / 2 + 0.01), DRAFT, 0], cast: false }));
    pon.add(M(new THREE.BoxGeometry(PW + 0.02, 0.18, 0.02), paint('#b2302c', { roughness: 0.35 }), { at: [0, DRAFT, s * (PL / 2 + 0.01)], cast: false }));
  }
  const draftTex = canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#f4efe2'; for (let k = 0; k < 9; k++) { const y = h - 12 - k * 28; c.fillRect(8, y, k % 2 ? 22 : 40, 6); } });
  pon.add(M(new THREE.PlaneGeometry(0.4, 3.6), mapped(draftTex, 0.5, { transparent: true }), { at: [PW / 2 + 0.02, 2.2, 10.6], rot: [0, Math.PI / 2, 0], cast: false }));

  // the cell walls: pieces round a doorway in every wall between two cells (one instanced mesh), and the doors
  const pieces = [], doors = [];
  const top = PH - DOOR_H - FLOOR;
  for (let k = 1; k < NX; k++) { // walls along z, at x = const
    const x = -PW / 2 + k * CW;
    for (let iz = 0; iz < NZ; iz++) {
      const z0 = -PL / 2 + iz * CL, dw = 0.55, side = (CL - dw) / 2;
      pieces.push([x, FLOOR + (PH - FLOOR) / 2, z0 + side / 2, WALL, PH - FLOOR, side]);
      pieces.push([x, FLOOR + (PH - FLOOR) / 2, z0 + CL - side / 2, WALL, PH - FLOOR, side]);
      pieces.push([x, FLOOR + DOOR_H + top / 2, z0 + CL / 2, WALL, top, dw]);
      doors.push({ at: [x, FLOOR + DOOR_H / 2, z0 + CL / 2], size: [0.07, DOOR_H, dw], slide: [0, 0, -(dw + 0.04)], cell: [k - 0.5, iz] });
    }
  }
  for (let k = 1; k < NZ; k++) { // walls along x, at z = const
    const z = -PL / 2 + k * CL;
    for (let ix = 0; ix < NX; ix++) {
      const x0 = -PW / 2 + ix * CW, dw = 0.3, side = (CW - dw) / 2;
      pieces.push([x0 + side / 2, FLOOR + (PH - FLOOR) / 2, z, side, PH - FLOOR, WALL]);
      pieces.push([x0 + CW - side / 2, FLOOR + (PH - FLOOR) / 2, z, side, PH - FLOOR, WALL]);
      pieces.push([x0 + CW / 2, FLOOR + DOOR_H + top / 2, z, dw, top, WALL]);
      doors.push({ at: [x0 + CW / 2, FLOOR + DOOR_H / 2, z], size: [dw, DOOR_H, 0.07], slide: [-(dw + 0.04), 0, 0], cell: [ix, k - 0.5] });
    }
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3();
  const box = new THREE.BoxGeometry(1, 1, 1);
  const wallIM = new THREE.InstancedMesh(box, matte('#b9bcbe', 0.75), pieces.length);
  pieces.forEach(([x, y, z, sx, sy, sz], k) => wallIM.setMatrixAt(k, m4.compose(p3.set(x, y, z), q, s3.set(sx, sy, sz))));
  wallIM.castShadow = wallIM.receiveShadow = true;
  pon.add(wallIM);
  // glowing lines along the wall tops: they light up on "96 sealed cells"
  const rims = [];
  for (let k = 1; k < NX; k++) rims.push([-PW / 2 + k * CW, PH + 0.02, 0, 0.09, 0.05, PL - 0.5]);
  for (let k = 1; k < NZ; k++) rims.push([0, PH + 0.02, -PL / 2 + k * CL, PW - 0.5, 0.05, 0.09]);
  const rimIM = new THREE.InstancedMesh(box, glow('#8fe0ff', 2.2), rims.length);
  rimIM.castShadow = false;
  pon.add(rimIM);
  timed.push((t) => {
    const k = ease((t - (W.n96 - 0.15)) / 0.4) * (1 - 0.7 * ease((t - W.one2) / 0.8));
    rims.forEach(([x, y, z, sx, sy, sz], i) => rimIM.setMatrixAt(i, m4.compose(p3.set(x, y, z), q, s3.set(sx * Math.max(0.001, k), sy, sz * Math.max(0.001, k)))));
    rimIM.instanceMatrix.needsUpdate = true;
    rimIM.visible = k > 0.002;
  });
  // the doors: watertight yellow panels; they slide away into the walls, the cells nearest the hole first
  const doorIM = new THREE.InstancedMesh(box, paint('#f0b83a', { roughness: 0.3 }), doors.length);
  doorIM.castShadow = true;
  pon.add(doorIM);
  timed.push((t) => {
    doors.forEach((d, i) => {
      const dd = Math.hypot(d.cell[0] - HOLE[0], d.cell[1] - HOLE[1]);
      const u = ease((t - (W.took - 0.1 + dd * 0.06)) / 0.5);
      doorIM.setMatrixAt(i, m4.compose(p3.set(d.at[0] + d.slide[0] * u, d.at[1], d.at[2] + d.slide[2] * u), q, s3.set(...d.size)));
    });
    doorIM.instanceMatrix.needsUpdate = true;
  });
  // the water in the cells
  const waterIM = new THREE.InstancedMesh(box, paint('#2f8fd0', { roughness: 0.08, emissive: '#1f6fb0', emissiveIntensity: 0.35 }), NX * NZ);
  waterIM.castShadow = false;
  pon.add(waterIM);
  timed.push((t) => {
    let k = 0;
    for (let ix = 0; ix < NX; ix++) for (let iz = 0; iz < NZ; iz++) {
      const h = Math.max(0.001, Math.min(PH - FLOOR - 0.05, level(ix, iz, t)));
      waterIM.setMatrixAt(k++, m4.compose(p3.set(cx(ix), FLOOR + h / 2, cz(iz)), q, s3.set(CW - WALL - 0.02, h, CL - WALL - 0.02)));
    }
    waterIM.instanceMatrix.needsUpdate = true;
  });
  // the hole in the +x wall of the holed cell (a dark ring opens), and the jet of lake water through it
  const HX = PW / 2 + 0.005, HY = 1.0, HZ = cz(HOLE[1]);
  const hole = M(new THREE.CircleGeometry(0.34, 24), matte('#0e0c10', 1), { at: [HX, HY, HZ], rot: [0, Math.PI / 2, 0], cast: false });
  const holeRim = M(new THREE.RingGeometry(0.34, 0.46, 24), matte('#6a645c', 1), { at: [HX + 0.002, HY, HZ], rot: [0, Math.PI / 2, 0], cast: false });
  pon.add(hole, holeRim);
  timed.push((t) => { const k = ease((t - (W.hole - 0.1)) / 0.3); hole.visible = holeRim.visible = k > 0.01; hole.scale.setScalar(Math.max(0.01, k)); holeRim.scale.setScalar(Math.max(0.01, k)); });
  // an orange outline round the holed cell while it floods alone
  const hc = new THREE.Group(), hm = glow('#ffb04a', 2.4);
  for (const s of [-1, 1]) hc.add(M(new THREE.BoxGeometry(0.1, 0.06, CL), hm, { at: [s * CW / 2, 0, 0], cast: false }), M(new THREE.BoxGeometry(CW, 0.06, 0.1), hm, { at: [0, 0, s * CL / 2], cast: false }));
  hc.position.set(cx(HOLE[0]), PH + 0.05, cz(HOLE[1]));
  pon.add(hc);
  timed.push((t) => { const k = ease((t - (W.hole - 0.1)) / 0.3) * (1 - ease((t - W.but3) / 0.5)); hc.visible = k > 0.01; hc.scale.set(Math.max(0.01, k), 1, Math.max(0.01, k)); });
  const jet = waterJet({ from: [HX - 0.3, HY, HZ], to: [cx(HOLE[0]) - 0.2, FLOOR + 0.2, HZ], arc: 0.2, r: [0.12, 0.3], on: [W.hole + 0.05, W.rest], speed: 8, color: '#bfe6f2', mist: 0.6, drops: 0.6, seed: 4 });
  pon.add(jet.g);
  timed.push((t) => jet.update(t));

  // ---- the lid: the road deck, hinged at the far end; it swings open on "hollow" ----
  const lid = new THREE.Group();
  lid.position.set(0, PH, -PL / 2);
  pon.add(lid);
  const deckM = concrete(82, [3, 1], '#bcb8ae', 0.75);
  lid.add(M(new THREE.BoxGeometry(PW + 0.6, 0.3, PL), deckM, { at: [0, 0.15, PL / 2] }));
  const road = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#3d3b42'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8c24a'; c.fillRect(w / 2 - 7, 0, 4, h); c.fillRect(w / 2 + 3, 0, 4, h); c.fillStyle = '#e9e4d6'; for (const x of [w * 0.25, w * 0.75]) for (let y = 10; y < h; y += 80) c.fillRect(x - 2, y, 5, 44); });
  lid.add(M(new THREE.PlaneGeometry(PW - 2.4, PL), mapped(road, 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.305, PL / 2], cast: false }));
  for (const s of [-1, 1]) {
    lid.add(M(new THREE.BoxGeometry(1.2, 0.25, PL), concrete(83, [1, 3], '#c9c5bb', 0.7), { at: [s * (PW / 2 - 0.6), 0.42, PL / 2] }));
    lid.add(M(new THREE.BoxGeometry(0.1, 0.1, PL), paint('#d8d4c6', { roughness: 0.4 }), { at: [s * (PW / 2 + 0.1), 1.2, PL / 2] }));
    for (let z = 0.5; z < PL; z += 2.5) lid.add(M(new THREE.BoxGeometry(0.1, 0.75, 0.1), paint('#d8d4c6', { roughness: 0.4 }), { at: [s * (PW / 2 + 0.1), 0.85, z] }));
  }
  // a big hinge at the far end
  for (const x of [-3, 0, 3]) lid.add(M(cyl(0.18, 1.2, 14).rotateZ(Math.PI / 2), paint('#3a3a44', { roughness: 0.4 }), { at: [x, 0.0, -0.05] }));
  timed.push((t) => { lid.rotation.x = -1.75 * ease((t - (W.hollow - 0.1)) / 1.1); });

  // ---- the arrows: its weight (red, down, small) and the water pushing up (blue, big) ----
  const wArrow = arrow('#ff5a4a', 2.4, 0.16);
  wArrow.rotation.x = Math.PI; // (points down)
  wArrow.userData.floats = true; // (a diagram arrow)
  g.add(wArrow);
  const up = [[-2.8, -6], [2.8, -6], [-2.8, 6], [2.8, 6]].map(([x, z]) => { const a = arrow('#4ac8ff', 2.6, 0.22); a.userData.floats = true; g.add(a); return { a, x, z }; });
  timed.push((t) => {
    const yb = -DRAFT - dip(t);
    const kw = ease((t - (W.weighs - 0.15)) / 0.4) * (1 - ease((t - (W.each - 0.2)) / 0.5));
    wArrow.visible = kw > 0.01;
    wArrow.scale.setScalar(2.2 * Math.max(0.01, kw));
    wArrow.position.set(0, yb + PH + 3.2 + 0.15 * Math.sin(t * 5), 0);
    const ku = ease((t - (W.water2 - 0.15)) / 0.45) * (1 - ease((t - (W.each - 0.2)) / 0.5));
    up.forEach((o, i) => {
      o.a.visible = ku > 0.01;
      o.a.scale.set(3.4 * Math.max(0.01, ku), 3.4 * Math.max(0.01, ku), 3.4 * Math.max(0.01, ku));
      o.a.position.set(o.x, yb - 3.7 + 0.18 * Math.sin(t * 4 + i), o.z);
    });
  });

  // ---- rain, from "workers took out the doors" (the storm) ----
  const rainFx = rain({ box: [-14, 14, -2, 26, -18, 18], count: 3000, speed: 18, len: 1.0, wind: [0.12, 0.05], color: '#dfe8f0', opacity: 0.5, seed: 12 });
  g.add(rainFx.g);
  timed.push((t) => { const k = ease((t - (W.so2 - 0.4)) / 0.8); rainFx.g.visible = k > 0.01; rainFx.g.material.opacity = 0.5 * k; if (rainFx.g.visible) rainFx.update(t); });
  const drips = puffs();
  g.add(drips.g);
  timed.push((t) => drips.update(t));

  // the pontoon floats, bobs a little, dips when the cell floods, settles low when they all do
  timed.push((t) => {
    const b = bob(t, 5, 0.3);
    pon.position.set(0, -DRAFT - dip(t) + b.y, 0);
    pon.rotation.set(b.pitch + tilt(t) * 0.6, 0, b.roll - tilt(t));
  });

  const shots = [
    { name: 'reveal: a hollow concrete box floats; 96 sealed cells; one hole; the doors out; cell to cell', from: CUT.s8, to: CUT.back, in: 'cut', foreground: true, mood: LIGHT, shadow: 40, pace: 'push',
      T: [CUT.s8, W.weighs, W.floats, W.n96, W.floods, W.but3, W.watertight, W.ran, CUT.back],
      pos: [[18, 3.2, 27], [15, 2.6, 23], [12, 6, 22], [9, 13.5, 18], [7.5, 11.5, 11], [7.0, 12.2, 11.5], [7.2, 13.5, 14], [8, 17, 23], [8.2, 17.2, 23.5]],
      look: [[0, -2.6, 0], [0, -2.8, 1], [0.6, 0, 1.4], [2.4, 0.8, 3.2], [4.3, 0.2, 7.2], [4.0, 0.3, 6.8], [2.5, 0.5, 5], [0, -0.5, 0], [0, -0.6, 0]],
      fov: [42, 42, 42, 44, 40, 40, 44, 44, 44], focus: [33, 28, 25, 23, 12.5, 13, 17, 29, 29.5], K: 25, band: 0.03 },
  ];
  const labels = [
    ['HOLLOW', { at: [0, 3.2, 0], from: W.hollow + 0.2, to: W.weighs - 0.05, size: 0.05 }],
    ['LIGHTER THAN THE WATER IT PUSHES ASIDE', { at: [0, 5.5, 4], from: W.water2, to: W.each - 0.1, size: 0.038, rim: '#4ac8ff' }],
    ['96 SEALED CELLS', { at: [1, 5.5, 0], from: W.n96, to: W.one2 - 0.1, size: 0.05 }],
    ['ONE HOLE: ONE CELL', { at: [cx(HOLE[0]) + 0.6, PH - DRAFT + 0.4, cz(HOLE[1])], from: W.hole, to: W.rest - 0.05, size: 0.045, rim: '#ffb04a' }],
    ['STILL FLOATS', { at: [2.6, 3.0, 6.0], from: W.rest, to: W.but3 + 0.3, size: 0.045, icon: 'tick', rim: '#7ee08a' }],
    ['DOORS REMOVED', { at: [0.5, 4.6, 2.5], from: W.watertight, to: W.ran - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
