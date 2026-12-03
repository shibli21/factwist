// 049 place: the RIVER TAFF at Pontypridd, one valley for every outdoor flight. The bridge site is at x = 0 (the bridge
// crosses the river along z); the river runs along x, water at y = 0, fields at y = 4. Visits:
//   hook    CUT.hook    under the finished bridge, from the water: Edwards on the bank looks up at the biggest hole
//   table   CUT.table   1746, upstream on the near bank (x = -30): the officials pay him; the bare river behind
//   flood   CUT.flood   bridge 1 (three arches); two years later the flood rises and sweeps it away (physics)
//   arch2   CUT.arch2   bridge 2 on its timber centring, one arch, no piers; it falls (physics)
//   arch3   CUT.arch3   bridge 3 stands in the sun for six weeks; its crown stones pop up and it falls (physics)
//   built   CUT.built   bridge 4 with its six holes: three each side, nine feet, 140 feet
//   loop    CUT.back    back under the finished bridge, landing on frame 0's picture (timing.json "loop": true)
// Everything is a pure function of t; the falls are baked once with @kit/physics (prepare: initPhysics in video.js).
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, scatter, tufts, forestHill, tree, signTex } from '@kit/toy/parts.js';
import { placeOn } from '@kit/toy/anchors.js';
import * as F from '@kit/toy/furniture.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import { bakePhysics } from '@kit/physics';
import {
  BW, HALF, END, BANK, deck, intr, HOLES, landY, screenPin, grainTex, bridge4, archPieces, bridge1, bridge1Deck, centring,
  cottage, chapel, rowingBoat, heron, stoneWall, log, person, EDWARDS, OFFICIAL_A, OFFICIAL_B, WALKER,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LENGTH = CUT.end;
const TBL = [-30, BANK, 29.4]; // the table, upstream on the near bank
const STONE = [3.6, 22.4, 0.75]; // x, z, top: a flat stone at the water's edge under the biggest hole (the hook)
const between = (t, a, b) => t >= a && t < b;
const MORNING = { ...sunAt(MOOD.GOLDEN, 70, 26), hazeD: 0.006 };
const DAYL = sunAt(MOOD.DAY, 35, 40);
const STORM = { ...sunAt(MOOD.OVERCAST, 20, 50), top: '#5d606c', hor: '#8a8b94', haze: '#7d808a', hazeD: 0.012, sunI: 0.75, exposure: 0.98 };
const DULL = sunAt(MOOD.OVERCAST, 40, 55);
const SUNNY = sunAt(MOOD.DAY, 60, 34);
const AFTERNOON = { ...sunAt(MOOD.GOLDEN, 60, 30), hazeD: 0.007 };

// ---- the flood: the water rises 3 m and turns brown, two years after bridge 1 ----
const FLOOD_H = 3.0;
const flood = (t) => (between(t, CUT.flood, CUT.arch2) ? ease((t - (W.about - 0.1)) / 1.3) : 0);
// the river's flow, faster in the flood (its phase is the integral of its speed, so it stays a pure function of t)
const phase = (t) => t + 2.5 * Math.max(0, Math.min(t, CUT.arch2) - (W.about + 0.5)) * (t > CUT.flood ? 1 : 0);

export function buildRiver() {
  const g = new THREE.Group(), timed = [];
  // the valley floor, bridge 4's road for the two people who cross it, and the flat stone Edwards stands on in the hook
  // (QA round 2)
  const ground = (x, z) => (Math.hypot(x - STONE[0], z - STONE[1]) < 0.6 ? STONE[2] : Math.abs(x) < BW / 2 - 0.3 && Math.abs(z) < END - 0.5 ? deck(z) + 0.027 : landY(x, z));
  {
    const st = M(cyl(0.68, 1.6, 9), new THREE.MeshStandardMaterial({ color: '#8a857c', roughness: 0.9, flatShading: true }), { at: [STONE[0], STONE[2] - 0.8, STONE[1]], rot: [0, 0.4, 0] });
    g.add(st);
  }
  const cast = makeCast(g, { ground });

  // ================= the valley =================
  // the land: one mesh, fine across the banks, coloured by height (river bed, wet stones, earth bank, grass)
  {
    const nx = 120, zs = [];
    for (let z = -140; z <= 140; z += Math.abs(z) < 34 ? 0.5 : 2) zs.push(z);
    const pos = [], col = [], uv = [], idx = [], c = new THREE.Color(), r = rng(5);
    const grass = new THREE.Color('#6f8a48'), earth = new THREE.Color('#7a6650'), wet = new THREE.Color('#4a4640'), bed = new THREE.Color('#3a3a34');
    for (let j = 0; j < zs.length; j++) for (let i = 0; i <= nx; i++) {
      const x = -300 + (600 * i) / nx, z = zs[j], y = landY(x, z), az = Math.abs(z);
      pos.push(x, y, z); uv.push(x / 10, z / 10);
      if (y < -0.3) c.copy(bed); else if (y < 0.5) c.copy(wet); else if (az < 25.5) c.copy(earth).lerp(grass, Math.max(0, (y - 2.6) / 1.4)); else c.copy(grass);
      c.offsetHSL(0, 0, (r() - 0.5) * 0.04);
      col.push(c.r, c.g, c.b);
      if (i && j) { const a = j * (nx + 1) + i; idx.push(a - nx - 2, a - 1, a - nx - 1, a - nx - 1, a - 1, a); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const tex = grainTex(3); tex.repeat.set(1, 1);
    g.add(M(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map: tex, roughness: 0.95 }), { cast: false }));
  }
  // the river
  const sea = makeSea({ size: 700, color: '#3d6a64', swell: 22, ripple: 5, chop: 0.9, patches: 0.06, flow: [[0.03, 0.002], [0.05, -0.004]] });
  g.add(sea.mesh);
  // (the map is dark teal; the flood multiplies it to a muddy brown, and the water loses most of its sky gloss: QA round 2
  // saw the flood as calm grey water)
  const clear = new THREE.Color('#ffffff'), mud = new THREE.Color(8.5, 1.5, 0.45); // (linear: the map is about 0.05, 0.14, 0.12)
  timed.push((t) => {
    sea.update(phase(t));
    const f = flood(t);
    sea.mesh.position.y = FLOOD_H * f;
    sea.mat.color.copy(clear).lerp(mud, f);
    sea.mat.clearcoat = 1 - 0.6 * f; sea.mat.envMapIntensity = 1.1 * (1 - 0.75 * f); sea.mat.roughness = 0.16 + 0.5 * f;
  });
  // wooded hills down the valley and on both sides; a chapel and cottages on the far bank, more on the near one
  g.add(at(forestHill({ w: 380, h: 70, d: 120, trees: 9000, seed: 3, size: 0.9 }), 0, -6, -150));
  g.add(at(forestHill({ w: 260, h: 60, d: 120, trees: 6000, seed: 7, size: 0.9 }), -220, -6, -10, Math.PI / 2));
  g.add(at(forestHill({ w: 260, h: 55, d: 120, trees: 6000, seed: 9, size: 0.9 }), 230, -6, 30, Math.PI / 2));
  g.add(at(forestHill({ w: 380, h: 60, d: 120, trees: 9000, seed: 11, size: 0.9 }), 0, -6, 170, Math.PI));
  const homes = [[-24, -36, 0.1, 1], [-12, -44, -0.05, 2], [14, -38, 0.08, 3], [27, -47, -0.1, 4], [40, -36, 0.05, 5], [-40, -50, 0.1, 6], [22, 44, Math.PI, 7], [36, 50, Math.PI + 0.1, 8], [-50, 46, Math.PI - 0.06, 9]];
  for (const [x, z, y, s] of homes) g.add(at(cottage({ seed: s, door: ['#2f5a6a', '#8a3a2e', '#3a6a3a', '#6a4a8a'][s % 4] }), x, BANK, z, y));
  g.add(at(chapel({ seed: 12 }), -2, BANK, -62, 0.05));
  // the road over the crossing on both banks, with dry stone walls; trees along the banks
  const road = (z0, z1) => {
    const v = [], idx = [], n = 60;
    for (let i = 0; i <= n; i++) { const z = z0 + ((z1 - z0) * i) / n; for (const x of [-2.4, 2.4]) v.push(x, landY(x, z) + 0.035, z); if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    return M(geo, matte('#9a8a72', 0.95), { cast: false });
  };
  g.add(road(27.6, 110), road(-110, -27.6));
  for (const s of [-1, 1]) for (const x of [-3.2, 3.2]) g.add(stoneWall([x, s * (s > 0 ? 42 : 30)], [x, s * 95], 1.0, 7 + (x > 0 ? 1 : 0) + (s > 0 ? 2 : 0)));
  g.add(stoneWall([-8, 40], [-60, 40], 1.0, 22));
  const tr = rng(41);
  for (let i = 0; i < 46; i++) {
    const side = i % 2 ? 1 : -1, x = -120 + tr() * 240, z = side * (27 + tr() * 30);
    if (Math.abs(x) < 9 || (side > 0 && Math.abs(x - TBL[0]) < 9 && z < 40) || (side > 0 && x > 2 && x < 45 && z < 48)) continue;
    g.add(at(tree(6 + tr() * 5, 50 + i), x, BANK, z));
  }
  for (const [x, z, h] of [[-12, 25.5, 8], [-46, 26, 9], [46, -26.5, 8], [-18, -26.5, 9], [16, -27, 7]]) g.add(at(tree(h, 90 + x), x, landY(x, z), z));
  // the water's edge: pebbles and stones, reeds, ferns; grass tufts on the fields
  const er = rng(13);
  const edge = [];
  for (let i = 0; i < 2600; i++) { const x = -100 + er() * 200, s = er() < 0.5 ? 1 : -1, z = s * (20.4 + er() * 2.6); if (Math.abs(x) < 2.2) continue; edge.push([x, z]); }
  g.add(scatter(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), edge.length, (i, d) => {
    const [x, z] = edge[i], s = 0.05 + er() * 0.22;
    d.position.set(x, landY(x, z) + s * 0.2, z); d.rotation.set(er() * 6, er() * 6, er() * 6); d.scale.set(s * 1.2, s * 0.6, s);
  }, { cast: true, colors: ['#7a756e', '#8c867c', '#6a665e', '#9a9286', '#5e5a54'] }));
  const reedGeo = new THREE.ConeGeometry(0.025, 1, 4); reedGeo.translate(0, 0.5, 0);
  const reeds = [];
  for (let i = 0; i < 1600; i++) { const x = -110 + er() * 220, s = er() < 0.5 ? 1 : -1, z = s * (21.4 + er() * 1.6); if (Math.abs(x) < 4 || (s > 0 && x > 3 && x < 12)) continue; reeds.push([x, z]); }
  g.add(scatter(reedGeo, new THREE.MeshStandardMaterial({ roughness: 0.8 }), reeds.length, (i, d) => {
    const [x, z] = reeds[i], h = 0.6 + er() * 0.9;
    d.position.set(x, landY(x, z), z); d.rotation.set((er() - 0.5) * 0.3, 0, (er() - 0.5) * 0.3); d.scale.set(1, h, 1);
  }, { colors: ['#7d8a44', '#6a7a3a', '#94984e', '#5f6e36'] }));
  for (const s of [-1, 1]) g.add(at(Object.assign(new THREE.Group(), { userData: { floats: true } }).add(tufts([-120, 0, 120, 60], 5000, 30 + s, (x, z) => Math.abs(x) > 3, ['#6f8a48', '#7d9a4e', '#5f7d40', '#8fa85a'])), 0, BANK, s > 0 ? 26.4 : -86.4)); // (grass blades on the flat fields)
  // a heron on a stone in the shallows, a rowing boat pulled up, a log pile, a footpath sign
  g.add(M(new THREE.IcosahedronGeometry(0.55, 1), new THREE.MeshStandardMaterial({ color: '#7d786e', roughness: 0.9, flatShading: true }), { at: [10.5, -0.05, 20.2], scale: [1.4, 0.55, 1] }));
  const her = heron(); at(her, 10.5, 0.24, 20.2, -1.9); g.add(her);
  timed.push((t) => { her.rotation.x = 0.06 * Math.sin(t * 1.3) + 0.04 * Math.sin(t * 0.47 + 1); });
  g.add(at(rowingBoat(3, '#2f6a8a'), 19, BANK, 28.5, 0.3));
  for (let k = 0; k < 4; k++) g.add(at(log(2.6, 0.22, k), -16, BANK + 0.22 + (k > 2 ? 0.38 : 0), 31 + (k % 3) * 0.46, 0.02 * k));
  const sign = G(M(cyl(0.05, 1.6, 6), paint('#6a4a30'), { at: [0, 0.8, 0] }), M(new THREE.PlaneGeometry(1.0, 0.4), mapped(signTex(['PONTYPRIDD'], { w: 384, h: 150, bg: '#efe6d0', fg: '#3a2430', border: '#3a2430' }), 0.6), { at: [0, 1.4, 0.06], cast: false }));
  g.add(at(sign, 4.2, BANK, 31, 0.3));

  // ================= the bridges =================
  const b4 = bridge4();
  g.add(b4);
  const b1 = bridge1();
  g.add(b1.ends); b1.pieces.forEach((p) => g.add(p));
  const b2 = archPieces({ parapet: false });
  g.add(b2.ends); b2.pieces.forEach((p) => g.add(p));
  const cen = centring();
  cen.forEach((p) => g.add(p));
  const b3 = archPieces();
  g.add(b3.ends); b3.pieces.forEach((p) => g.add(p));
  // scaffold poles and a ladder by bridge 2's near abutment, a stack of cut stones on the bank
  const scaff = new THREE.Group();
  for (const z of [22.5, 24.5]) for (const x of [-2.6, 2.6]) scaff.add(M(cyl(0.07, 9, 6), paint('#b08a52'), { at: [x, landY(x, z) + 4.5, z] }));
  for (const y of [3, 5.5, 8]) for (const x of [-2.6, 2.6]) scaff.add(M(cyl(0.05, 2.3, 6).rotateX(Math.PI / 2), paint('#b08a52'), { at: [x, y, 23.5] }));
  const blocks = new THREE.Group();
  for (let k = 0; k < 9; k++) blocks.add(M(rbox(0.9, 0.5, 0.6, 0.04), matte(['#b3a48c', '#a8977c', '#bfae92'][k % 3], 0.8), { at: [(k % 3) * 0.95, 0.25 + Math.floor(k / 3) * 0.5, (k % 2) * 0.1], rot: [0, (k % 3) * 0.05, 0] }));
  at(blocks, 6.5, BANK, 29.5, 0.3);
  scaff.add(blocks);
  g.add(scaff);

  // ---- the physics: colliders are the valley floor near the crossing and the abutments ----
  const physGround = (() => {
    const v = [], idx = [], nx = 40, nz = 120;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = -30 + (70 * i) / nx, z = -30 + (60 * j) / nz;
      v.push(x, landY(x, z), z);
      if (i && j) { const a = j * (nx + 1) + i; idx.push(a - nx - 2, a - 1, a - nx - 1, a - nx - 1, a - 1, a); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(idx);
    return geo;
  })();
  const colliders = [{ shape: 'trimesh', geometry: physGround, friction: 0.7 }];
  for (const s of [-1, 1]) colliders.push({ shape: 'box', size: [BW, 4.5, END - HALF - 0.1], at: [0, 2.0, s * (HALF + END) / 2 + s * 0.05] });
  const body = (p, id, o = {}) => ({ id, mesh: p, shape: 'box', size: p.userData.size.map((v) => Math.max(0.2, v * 0.94)), at: p.userData.rest, mass: o.mass ?? 1, friction: 0.6, restitution: 0.05, linearDamping: o.damp ?? 0.1, angularDamping: o.adamp ?? 0.3 });
  // bridge 1: the flood pushes the pieces downstream (+x)
  const T1 = W.swept - 0.15;
  const sim1 = bakePhysics({
    duration: CUT.arch2 - T1 + 0.2, fps: 60, colliders,
    bodies: b1.pieces.map((p, i) => body(p, 'b1_' + i, { damp: 0.9, adamp: 0.8 })),
    impulses: b1.pieces.map((p, i) => ({ t: (p.userData.pier ? 0 : 0.12) + 0.03 * (i % 3), body: 'b1_' + i, impulse: [p.userData.pier ? 4.5 : 6.5, p.userData.pier ? 0.5 : 1.2, -0.04 * p.userData.rest[2]], point: [p.userData.rest[0], p.userData.rest[1] + 1.2, p.userData.rest[2]] })),
  });
  // bridge 2: the centring gives way under the finished arch
  const T2 = W.fell - 0.12;
  const sim2c = bakePhysics({
    duration: CUT.arch3 - T2 + 0.2, fps: 60, colliders,
    bodies: cen.map((p, i) => body(p, 'c_' + i, { mass: 0.6 })),
    impulses: cen.map((p, i) => ({ t: 0.02 * i, body: 'c_' + i, impulse: [i % 2 ? 1.4 : -1.1, 0, 0], point: [0, p.userData.rest[1] + 3, p.userData.rest[2]] })),
  });
  const sim2 = bakePhysics({
    duration: CUT.arch3 - T2 + 0.2, fps: 60, colliders,
    bodies: b2.pieces.map((p, i) => body(p, 'b2_' + i)),
    impulses: b2.pieces.map((p, i) => ({ t: 0.18 + 0.015 * Math.abs(i - 7), body: 'b2_' + i, impulse: [0.6 * Math.sin(i * 1.7), -0.8, -0.18 * p.userData.rest[2] / 10] })),
  });
  // bridge 3: the crown stones are squeezed up and out, then the heavy sides fall in
  const crown = b3.pieces.filter((p) => Math.abs((p.userData.z[0] + p.userData.z[1]) / 2) < 3);
  const sides = b3.pieces.filter((p) => !crown.includes(p));
  const T3a = W.squeezed - 0.25, T3b = W.archfell - 0.62;
  const sim3a = bakePhysics({
    duration: CUT.cottage - T3a + 0.2, fps: 60, colliders,
    bodies: crown.map((p, i) => body(p, 'cr_' + i)),
    impulses: crown.map((p, i) => ({ t: 0.04 * i, body: 'cr_' + i, impulse: [i === 1 ? 2.6 : (i ? 1.2 : -1.4), i === 1 ? 6.6 : 5.6, (i - 1) * 0.6], torque: [i === 1 ? 0.4 : -0.3, 0, (i - 1) * 0.2] })),
  });
  const sim3b = bakePhysics({
    duration: CUT.cottage - T3b + 0.2, fps: 60, colliders,
    bodies: sides.map((p, i) => body(p, 'sd_' + i)),
    impulses: sides.map((p, i) => { const z = p.userData.rest[2]; return { t: 0.03 * (6 - Math.min(6, Math.abs(z) / 3)), body: 'sd_' + i, impulse: [0.4 * Math.sin(i), -0.5, -Math.sign(z) * 1.1], point: [0, p.userData.rest[1] + 1.5, z] }; }),
  });
  // splashes where each piece hits the water, found from the baked tracks
  const splashes = [puffs(), puffs(), puffs()]; // one per bridge, shown only in its own visit
  splashes.forEach((p) => g.add(p.g));
  const tmp = new THREE.Vector3();
  const findSplashes = (splash, sim, ids, t0, tmax, water = () => 0) => {
    for (const id of ids) {
      let prev = null;
      for (let k = 0; k <= sim.duration * 30 && t0 + k / 30 < tmax - 0.2; k++) {
        const tt = k / 30, p = sim.sample(id, tt, tmp).pos, w = water(t0 + tt);
        if (prev !== null && prev > w + 0.6 && p.y <= w + 0.6) {
          for (let j = 0; j < 3; j++) splash.burst(t0 + tt + j * 0.06, [p.x + (j - 1) * 0.6, w + 0.1, p.z], { count: 9, size: 0.9, color: ['#f2f4f2', '#dfe6e6'], life: 1.1, spread: 1.4, rise: 2.6, opacity: 0.85, seed: Math.round((t0 + tt) * 97) + j });
          break;
        }
        prev = p.y;
      }
    }
  };
  findSplashes(splashes[0], sim1, b1.pieces.map((_, i) => 'b1_' + i), T1, CUT.arch2, (t) => FLOOD_H * flood(t));
  findSplashes(splashes[1], sim2, b2.pieces.map((_, i) => 'b2_' + i), T2, CUT.arch3);
  findSplashes(splashes[2], sim3a, crown.map((_, i) => 'cr_' + i), T3a, CUT.cottage);
  findSplashes(splashes[2], sim3b, sides.map((_, i) => 'sd_' + i), T3b, CUT.cottage);
  // stone dust where the crown lets go, and where bridge 2 cracks
  const dust = puffs();
  g.add(dust.g);
  for (let k = 0; k < 5; k++) dust.burst(T3a + 0.05 + k * 0.05, [(k - 2) * 0.6, deck(0) - 0.4, (k - 2) * 1.4], { count: 6, size: 0.7, color: ['#d8cdb8', '#c4b8a2'], life: 1.4, spread: 1.0, rise: 1.0, opacity: 0.6, seed: 300 + k });
  for (let k = 0; k < 6; k++) dust.burst(T3b + 0.05 + k * 0.04, [0, 7 + (k % 3), (k % 2 ? 1 : -1) * (5 + k * 1.5)], { count: 6, size: 0.9, color: ['#d8cdb8', '#c4b8a2'], life: 1.6, spread: 1.2, rise: 0.8, opacity: 0.55, seed: 320 + k });
  for (let k = 0; k < 6; k++) dust.burst(T2 + 0.1 + k * 0.05, [0, intr((k - 2.5) * 5) - 0.3, (k - 2.5) * 5], { count: 6, size: 0.9, color: ['#d8cdb8', '#c9a874'], life: 1.5, spread: 1.2, rise: 0.6, opacity: 0.55, seed: 340 + k });
  timed.push((t) => { splashes.forEach((p, i) => { p.g.visible = between(t, [CUT.flood, CUT.arch2, CUT.arch3][i], [CUT.arch2, CUT.arch3, CUT.cottage][i]); p.update(t); }); dust.update(t); });
  // debris in the flood: logs and branches drifting down from upstream, under the arches
  const drift = [];
  // (they ride the flood in from off the left of the frame, through the arches, and out toward the lens: QA round 2 saw
  // no debris; before, they set off 34 m upstream and never reached the bridge inside the flight)
  for (let k = 0; k < 8; k++) { const l = log(2 + (k % 3) * 0.7, 0.16 + (k % 2) * 0.06, k); l.userData.floats = true; g.add(l); drift.push({ l, z: [-3, 2.5, 12, -12.5, 5, 15, -1, 10][k], t0: W.about + 0.05 + k * 0.17, v: 7 + (k % 3) * 0.9 }); }
  timed.push((t) => {
    const f = flood(t);
    for (const d of drift) {
      d.l.visible = f > 0.05 && t < CUT.arch2;
      const b = bob(t, d.z + 30, 1);
      d.l.position.set(-8.5 + d.v * (t - d.t0), FLOOD_H * f + 0.05 + b.y * 0.3, d.z + Math.sin(t * 0.7 + d.z) * 0.4);
      d.l.rotation.set(b.roll, 0.6 + d.z * 0.1 + t * 0.15, b.pitch);
    }
  });

  // ================= the people =================
  const add = (name, look, o) => cast.add(name, typeof look.costume === 'object' || look.look ? person(look) : makeStickman(look), o);
  // ---- hook: Edwards at the water's edge right under the biggest hole, turned to the camera, face tilted up to the
  // arch above him (QA round 2: he was off the left edge with his back to us; the hole is behind him from the lens)
  const edH = add('edHook', EDWARDS, { at: [STONE[0], STONE[2], STONE[1]], yaw: 1.75, face: 'calm' });
  edH.at(-10).lookAt([3.1, 9.5, 21.4], { dur: 100 });
  edH.at(-10).handsOnHips();

  // ---- table: 1746, the officials pay him; the bare river behind ----
  const tbl = new THREE.Group();
  at(tbl, TBL[0], TBL[1], TBL[2]);
  g.add(tbl);
  // (QA round 2: the table narrowed and the three people drawn together, so one push holds them all in the tall frame)
  const table = F.smallTable({ w: 1.9, d: 0.9, h: 0.76, shelf: false });
  tbl.add(table);
  const offA = add('offA', OFFICIAL_A, { at: [TBL[0] - 0.42, BANK, TBL[2] - 0.72], yaw: 0.1, face: 'calm' });
  const offB = add('offB', OFFICIAL_B, { at: [TBL[0] + 0.36, BANK, TBL[2] - 0.72], yaw: -0.1, face: 'smug' });
  for (const [x, yaw] of [[-0.42, 0.1], [0.36, -0.1]]) { const ch = F.sideChair({ seat: 0.45 }); at(ch, x, 0, -0.72, yaw); tbl.add(ch); }
  offA.at(-10).sit({ seat: 0.45, blend: 0 });
  offB.at(-10).sit({ seat: 0.45, blend: 0 });
  // on the table: a purse and stacks of coins, the contract with its seal, a quill and an inkpot
  const T_TOP = 0.76;
  const gold = paint('#e9b43a', { roughness: 0.25, metalness: 0.6 });
  const coins = new THREE.Group();
  for (let s = 0; s < 5; s++) for (let k = 0; k < 4 + (s % 3); k++) coins.add(M(cyl(0.035, 0.008, 16), gold, { at: [(s % 3) * 0.085, 0.004 + k * 0.0085, Math.floor(s / 3) * 0.085] }));
  at(coins, -0.3, T_TOP, -0.24);
  tbl.add(coins);
  const purse = G(M(new THREE.SphereGeometry(0.1, 16, 12), matte('#7a3a2e', 0.8), { at: [0, 0.08, 0], scale: [1, 0.85, 1] }), M(cyl(0.03, 0.06, 10, 0.05), matte('#6a2e24', 0.8), { at: [0, 0.18, 0] }), M(new THREE.TorusGeometry(0.035, 0.008, 6, 14), brass(0.3), { at: [0, 0.16, 0], rot: [Math.PI / 2, 0, 0] }));
  at(purse, 0.02, T_TOP, 0.05);
  tbl.add(purse);
  const contractTex = canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#f2ead6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3a2a2e'; c.font = 'bold 22px Georgia, serif'; c.textAlign = 'center'; c.fillText('AGREEMENT', w / 2, 40);
    c.fillStyle = 'rgba(60,40,40,0.55)'; for (let y = 70; y < 230; y += 16) c.fillRect(26, y, w - 52 - (y % 3) * 12, 4);
    c.fillStyle = '#b3262a'; c.font = 'bold 26px Georgia, serif'; c.fillText('SEVEN YEARS', w / 2, 270);
    c.strokeStyle = '#3a2a2e'; c.lineWidth = 2; c.beginPath(); c.moveTo(40, 315); c.lineTo(140, 308); c.stroke();
  });
  const contract = M(new THREE.PlaneGeometry(0.3, 0.4), mapped(contractTex, 0.8), { rot: [-Math.PI / 2, 0, 0], cast: false });
  contract.userData.floats = true;
  tbl.add(contract);
  const seal = M(cyl(0.035, 0.012, 14), paint('#b3262a'), { cast: false });
  seal.userData.floats = true;
  tbl.add(seal);
  // the contract slides across the table to Edwards on "but"
  const conAt = (t) => { const k = ease((t - (W.but - 0.2)) / 0.7); return [0.2 + 0.5 * k, T_TOP + 0.003, -0.1 + 0.2 * k]; };
  timed.push((t) => { const p = conAt(t); contract.position.set(...p); contract.rotation.z = -0.15 + 0.35 * ease((t - (W.but - 0.2)) / 0.7); seal.position.set(p[0] + 0.09, p[1] + 0.006, p[2] + 0.13); });
  const pot = F.inkwell(); placeOn(pot, table, 0.6, -0.3); tbl.add(pot);
  const quill = G(M(cyl(0.006, 0.26, 6).rotateZ(1.2), matte('#efe9dc', 0.6), { at: [0, 0.06, 0] }), M(new THREE.PlaneGeometry(0.2, 0.05), matte('#f6f2e8', 0.7, { side: THREE.DoubleSide }), { at: [0.04, 0.08, 0], rot: [0, 0, 0.37] }));
  at(quill, 0.67, T_TOP + 0.02, -0.2, 0.4);
  quill.userData.floats = true; // (it rests in the inkpot)
  tbl.add(quill);
  tbl.add(at(F.paperStack({ seed: 4, h: 0.04 }), -0.72, T_TOP, -0.2, 0.2));
  // Edwards stands at the right end of the table; onlookers and a cart behind
  // (at the table's right end, side-on, turned a little to the camera; he looks at the officials only on their words and
  // otherwise at the money and the contract in front of him, so his face stays to the lens: QA round 2 saw the back of
  // his head when he looked across at them)
  const edT = add('edTable', EDWARDS, { at: [TBL[0] + 1.22, BANK, TBL[2] - 0.15], yaw: -1.15, face: 'calm' });
  edT.at(-10).lookAt([TBL[0] + 0.4, BANK + 1.5, TBL[2] + 1.4], { dur: 4.6 }).face('calm');
  edT.at(W.officials).lookAt(offB, { dur: 1.2 }).face('calm');
  edT.at(W.paid + 0.1).lookAt([TBL[0] - 0.25, BANK + T_TOP, TBL[2] - 0.2], { dur: 2.5 });
  edT.at(W.taff - 0.1).lookAt([TBL[0] + 0.3, BANK + 1.4, TBL[2] + 1.2], { dur: 1.2 });
  edT.at(W.but - 0.1).lookAt(() => { const p = conAt(W.stand); return [TBL[0] + p[0], TBL[1] + p[1], TBL[2] + p[2]]; }, { dur: 2.2 }).face('worried');
  offA.at(W.paid - 0.2).tap(() => [TBL[0] - 0.22, BANK + T_TOP + 0.05, TBL[2] - 0.2], [W.p500, W.p500 + 0.3, W.pounds + 0.2], { hand: 'R' }).lookAt([TBL[0] - 0.22, BANK + T_TOP, TBL[2] - 0.2], { dur: 1.6 });
  offA.at(W.bridge2).lookAt(edT, { dur: 3 }).face('smug');
  offB.at(W.officials - 0.3).lookAt(edT, { dur: 3.5 });
  offB.at(W.taff).nod(1).lookAt(edT, { dur: 1.0 });
  offB.at(W.stand - 0.15).point(() => { const p = conAt(W.stand); return [TBL[0] + p[0], TBL[1] + p[1] + 0.02, TBL[2] + p[2]]; }, { hand: 'L', hold: 1.2 }).lookAt(edT, { dur: 1.4 }).face('stern');
  offB.at(W.seven).says(0.7);
  const onl = add('onlooker', WALKER, { at: [TBL[0] - 1.5, BANK, TBL[2] - 2.2], yaw: 0.4, face: 'calm' });
  onl.at(-10).foldArms();
  onl.at(W.paid).lookAt(coins, { dur: 3 });
  const onl2 = add('onlooker2', { costume: { kind: 'dress', color: '#3f5f8a', apron: '#efe6d0' }, hair: 'bun', hairColor: '#7a4a2a', shoes: '#3a2a20' }, { at: [TBL[0] + 0.9, BANK, TBL[2] - 2.6], yaw: -0.2, face: 'happy' });
  onl2.at(W.p500 + 0.2).gasp(0.8);

  // ---- the bank by the crossing: Edwards watches bridges 1, 2 and 3 (a new role each visit, the cuts hide the change) ----
  const edF = add('edFlood', EDWARDS, { at: [10.55, BANK, 26.2], yaw: 0.4, face: 'happy' }); // (self-review: he was half off the left edge)
  edF.at(-10).lookAt([2, 5.6, 20], { dur: W.swept + 10 }); // (toward the bridge, his face in profile)
  edF.at(-10).handsOnHips(); // (proud, then the flood)
  edF.at(W.flood - 0.2).face('worried');
  edF.at(W.swept).handsUp(1.2, { face: 'shock', high: 1 }).lookAt([13.6, 6.0, 34.2], { dur: 3 });
  edF.at(W.away + 0.1).face('sad');
  const edA2 = add('edArch2', EDWARDS, { at: [10.42, landY(10.42, 25.57), 25.57], yaw: 0.4, face: 'smug' }); // (QA round 2: clear of the falling centring in the frame)
  edA2.at(-10).lookAt([3, 8, 21], { dur: W.fell + 10.1 });
  edA2.at(-10).foldArms();
  edA2.at(W.fell + 0.1).handsUp(0.95, { face: 'shock', high: 1 }).lookAt([14, 5.8, 33.2], { dur: 3 });
  edA2.at(W.cross).facepalm(1.4);
  const edA3 = add('edArch3', EDWARDS, { at: [11.4, BANK, 26.1], yaw: 0.3, face: 'happy' }); // (QA round 2: he leaves through the bottom edge, not the corner)
  edA3.at(-10).lookAt([3, 9, 20], { dur: W.archfell + 9.9 });
  edA3.at(-10).handsOnHips();
  edA3.at(W.squeezed + 0.1).flinch(0.8);
  edA3.at(W.archfell + 0.05).handsUp(1.3, { face: 'shock', high: 1 }).lookAt([12, 7.8, 29], { dur: 2 });
  // ---- built: a farmer and a woman with a basket walk over bridge 4's crown while the camera pulls back and comes in ----
  // (they walk only on the flatter middle of the steep road, where a flat foot meets it within a few centimetres)
  const farmer = add('farmer', WALKER, { at: [-0.45, deck(6.8), 6.8], yaw: Math.PI, face: 'calm' });
  farmer.at(CUT.built - 0.5).walkTo([-0.45, deck(-7), -7], { speed: 0.95 });
  const wife = add('wife', { costume: { kind: 'dress', color: '#8a3a4a', apron: '#efe6d0' }, hair: 'bun', hairColor: '#5a3a24', shoes: '#3a2a20' }, { at: [0.45, deck(8.2), 8.2], yaw: Math.PI, face: 'happy' });
  wife.at(CUT.built - 0.5).walkTo([0.45, deck(-6), -6], { speed: 0.95 });
  // ================= the flights =================
  const shots = [
    // the hook: low from the water, the biggest hole above, Edwards small on the bank; a slow push up toward the hole
    { name: 'hook: the holes in the bridge', from: CUT.hook, to: CUT.table, in: 'cut', mood: MORNING, shadow: 40,
      T: [CUT.hook, CUT.table],
      pos: [[18.5, 1.15, 21.0], [15.6, 1.9, 20.8]],
      look: [[1.8, 6.0, 20.6], [1.8, 6.4, 20.4]],
      fov: [50, 47], focusOn: [4.6, 2.6, 22.5], K: 40, band: 0.08 },
    // 1746 at the table: close on Edwards, back to the officials and the coins, up to the river behind them
    { name: 'table: the officials pay him', from: CUT.table, to: CUT.flood, in: 'cut', mood: DAYL, shadow: 14,
      // (QA round 2: re-staged in depth on one diagonal line, Edwards near, the officials and coins behind him, the river
      // beyond; the camera pushes along it and rises over their hats to the river, no sideways pan)
      T: [CUT.table, W.y27, W.p500 + 0.3, W.taff + 0.2, CUT.flood],
      pos: [[TBL[0] + 0.5, BANK + 1.8, TBL[2] + 4.1], [TBL[0] + 0.48, BANK + 1.76, TBL[2] + 3.75], [TBL[0] + 0.42, BANK + 1.68, TBL[2] + 3.3], [TBL[0] + 0.38, BANK + 2.15, TBL[2] + 3.05], [TBL[0] + 0.37, BANK + 2.2, TBL[2] + 2.95]],
      look: [[TBL[0] + 0.4, BANK + 1.3, TBL[2] - 0.4], [TBL[0] + 0.4, BANK + 1.25, TBL[2] - 0.4], [TBL[0] + 0.38, BANK + 1.05, TBL[2] - 0.4], [TBL[0] - 0.3, BANK + 1.0, TBL[2] - 6.5], [TBL[0] - 0.35, BANK + 1.0, TBL[2] - 7]],
      fov: [46, 46, 46, 46, 46], focusOn: [TBL[0] + 0.4, BANK + 1.2, TBL[2] - 0.3], K: [60, 60, 55, 40, 40], band: 0.05 },
    // bridge 1 in the flood
    { name: 'flood: the three-arch bridge is swept away', from: CUT.flood, to: CUT.arch2, in: 'whip', mood: STORM, shadow: 40, foreground: true, // (the swept pieces cross the view on purpose)
      T: [CUT.flood, W.three, W.flood, CUT.arch2],
      pos: [[15.0, 6.6, 36.5], [13.6, 6.3, 34.2], [12.4, 6.0, 32.4], [12.0, 5.9, 31.8]],
      look: [[2.4, 4.2, -2], [2.3, 4.0, -3], [2.2, 3.8, -3.5], [2.2, 3.8, -3.6]],
      fov: 44, focusOn: [2, 4.5, 2], K: 30, band: 0.08 },
    // bridge 2 on its centring, and its fall
    { name: 'arch2: one arch, no piers, and it falls', from: CUT.arch2, to: CUT.arch3, in: 'cut', mood: DULL, shadow: 40,
      T: [CUT.arch2, W.huge, W.piers, W.fell, CUT.arch3],
      pos: [[16.8, 5.0, 37.5], [15.4, 5.4, 35.2], [14.1, 5.8, 33.0], [13.1, 6.0, 31.4], [12.7, 6.1, 30.7]], // (QA round 2: a steadier push)
      look: [[2.4, 6.5, -1], [2.3, 6.8, -1.5], [2.2, 6.5, -2.5], [2.2, 5.5, -3], [2.2, 5.2, -3]],
      fov: 46, focusOn: [2, 7, 1], K: 30, band: 0.08 },
    // bridge 3: it stands in the sun; push in on the crown as it is squeezed out, back as it falls
    { name: 'arch3: six weeks, then the crown pops and it falls', from: CUT.arch3, to: CUT.cottage, in: 'cut', mood: SUNNY, shadow: 40,
      T: [CUT.arch3, W.stood, W.weeks, W.squeezed, W.archfell, CUT.cottage],
      pos: [[15.5, 6.0, 35.5], [14.0, 6.4, 33.0], [12.8, 7.4, 30.6], [11.8, 8.4, 28.2], [12.0, 7.8, 29.0], [12.1, 7.7, 29.3]],
      look: [[2.2, 7, -1], [2.2, 7.6, -1], [2.1, 9.2, 0], [2.0, 11.6, 0], [2.2, 7.5, -1], [2.2, 7.2, -1.2]],
      fov: [44, 44, 40, 30, 48, 48], focusOn: [2, 10, 1], K: 30, band: 0.08 },
    // bridge 4: close on the three holes of the near side, then back to the whole span
    { name: 'built: three holes on each side, 140 feet', from: CUT.built, to: CUT.reveal, in: 'whip', mood: AFTERNOON, shadow: 60, hazeD: 0.0035, // (QA round 2: less haze, so the valley keeps its colour at 60 m)
      T: [CUT.built, W.biggest, W.a140, W.longest + 0.2, CUT.reveal],
      // (a straight pull back from the near holes to the whole span on "140 feet", then a push in on the crown, where a
      // farmer and a woman are walking over: QA round 2 found the slow pull over an empty bridge dragging)
      pos: [[14.5, 7.8, 18.6], [18.0, 7.9, 18.1], [40.0, 9.0, 14.0], [66.0, 10.5, 9.2], [33.0, 10.6, 3.5]],
      look: [[1.8, 8.2, 16.6], [1.8, 8.0, 16.4], [0, 7.5, 9], [0, 7.2, 2], [0, 10.4, 0.8]],
      fov: [40, 40, 44, 48, 40], focusOn: [0, 10, 4], K: 20, band: 0.1 },
  ];
  shots.push(loopBack(shots[0], CUT.back, CUT.end - 1 / 30, { lead: 0.35, name: 'loop: back under the holes, frame 0' }));

  // (title pills held at one place of the frame: QA round 2 found them clamped into the corners and on the officials' hats)
  const pinT = (sx, sy) => screenPin(shots[1], sx, sy), pinB = (sx, sy) => screenPin(shots[5], sx, sy);
  const labels = [
    ['1746', { at: pinT(0.05, 0.62), from: W.y1746, to: W.william - 0.1, size: 0.06 }],
    ['WILLIAM EDWARDS, 27', { at: pinT(0, 0.62), from: W.william, to: W.officials - 0.1, size: 0.05 }],
    ['£500', { at: pinT(-0.2, 0.55), from: W.p500, to: W.taff - 0.2, size: 0.06, icon: 'tri' }],
    ['RIVER TAFF', { at: pinT(0, 0.5), from: W.taff - 0.05, to: W.stand - 0.1, size: 0.05 }],
    ['MUST STAND 7 YEARS', { at: pinT(0, 0.62), from: W.seven - 0.05, to: CUT.flood - 0.05, size: 0.05, rim: '#ff6b5a' }],
    ['BRIDGE 1: THREE ARCHES', { at: [0, 9.2, -6], from: W.three, to: W.about - 0.1, size: 0.05 }],
    ['FLOOD', { at: [-2, 7.5, -8], from: W.flood, to: CUT.arch2 - 0.05, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['ONE ARCH, NO PIERS', { at: [0, 15.5, -2], from: W.huge - 0.1, to: W.fell - 0.1, size: 0.05 }],
    ['FELL', { at: [0, 12.5, -4], from: W.fell + 0.1, to: CUT.arch3 - 0.05, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['STOOD 6 WEEKS', { at: [0, 16.0, -2], from: W.six2 - 0.1, to: W.then - 0.1, size: 0.05, icon: 'tick' }],
    ['SQUEEZED OUT', { at: [0, 15.2, -1.5], from: W.squeezed, to: CUT.cottage - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['3 HOLES EACH SIDE', { at: pinB(0, 0.58), from: W.three2, to: W.biggest - 0.1, size: 0.05 }],
    ['9 FT', { at: [BW / 2 + 0.4, HOLES[0][1] + 1.9, HOLES[0][0]], from: W.nine, to: W.its - 0.1, size: 0.06 }],
    ['140 FT SPAN', { at: [0, 16.5, 0], from: W.a140, to: W.longest - 0.1, size: 0.055 }],
    ['LONGEST IN BRITAIN', { at: pinB(0, 0.62), from: W.longest, to: CUT.reveal - 0.05, size: 0.05, icon: 'tick' }],
    ['~40 YEARS', { at: pinB(0, 0.48), from: W.y40 - 0.05, to: CUT.reveal - 0.05, size: 0.05 }],
  ];

  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - CUT.end : gt; // the loop shot shows this place just before frame 0
      const v4 = t < CUT.table || t >= CUT.built;
      b4.visible = v4;
      const v1 = between(t, CUT.flood, CUT.arch2), v2 = between(t, CUT.arch2, CUT.arch3), v3 = between(t, CUT.arch3, CUT.cottage);
      b1.ends.visible = v1; b1.pieces.forEach((p) => (p.visible = v1));
      b2.ends.visible = v2; b2.pieces.forEach((p) => (p.visible = v2)); cen.forEach((p) => (p.visible = v2)); scaff.visible = v2;
      b3.ends.visible = v3; b3.pieces.forEach((p) => (p.visible = v3));
      tbl.visible = between(t, CUT.table, CUT.flood);
      if (v1) sim1.apply(t - T1);
      if (v2) { sim2.apply(t - T2); sim2c.apply(t - T2); }
      if (v3) { sim3a.apply(t - T3a); sim3b.apply(t - T3b); }
      const show = {
        edHook: t < CUT.table, edTable: tbl.visible, offA: tbl.visible, offB: tbl.visible, onlooker: tbl.visible, onlooker2: tbl.visible,
        edFlood: v1, edArch2: v2, edArch3: v3, farmer: t >= CUT.built, wife: t >= CUT.built,
      };
      for (const ro of cast.roles) ro.actor.g.visible = !!show[ro.name];
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
