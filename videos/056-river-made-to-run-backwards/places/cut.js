// 056 place: THE GREAT CUT, 1892 to 1899 (CUT.s5). The new canal being dug through a ridge: a vast trench along x,
// grey rock walls below, clay slopes above, steam shovels on rails, trains of dump carts, a cableway over the top. One
// long flight from low in the trench, up and along it, to the farmer at the rim:
//   "So in 1892, Chicago began a far bigger canal"  a steam shovel swings its dipper close by; 1892
//   "It cut through a ridge of clay and solid rock"   the camera rises: the clay slopes over the rock walls
//   "Dynamite blasted the last 15 miles"              a blast far down the cut; LAST 15 MILES: ROCK
//   "A farmer watched the steam shovels and laughed" the camera lands on the farmer at his fence on the rim; he laughs
//   "Rivers don't run uphill, son."                   he wags a finger at us
// Space: the trench floor at y = 0, z = -10..10; rock walls to y = 7, clay slopes to the rim at y = RIM (|z| = 16).
import * as THREE from 'three';
import { paint, matte, mapped, iron, steel, brass } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, band, crate, pebbles, tufts, tree, signTex, rng, plankTex, forestHill } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import {
  FARMER, SURVEYOR, NAVVIES, earthTex, rockTex, fieldTex, steamShovel, dumpCart, cablewayTower, powderHut, fence, haystack,
  pitchfork, shovel, SHOVEL_GRIP, spoilHeap, barrel, rod,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const RIM = 12, X0 = 90, LEN = 360;
const SUN = { ...sunAt(MOOD.GOLDEN, 80, 34), haze: '#c2b6a6', hazeD: 0.0055 };
const BLAST = [-150, 1, 0], BT = W.dynamite + 0.3;
const FM = [-50.5, RIM, 17.6], FMY = 2.55; // the farmer, facing the cut and the camera

// a cross-section [z, y] extruded along x from X0 back to X0 - LEN
function slab(pts, mat) {
  const s = new THREE.Shape();
  pts.forEach(([u, v], i) => (i ? s.lineTo(u, v) : s.moveTo(u, v)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: LEN, bevelEnabled: false, curveSegments: 1 });
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let k = 0; k < p.count; k++) uv.setXY(k, (p.getZ(k) + p.getX(k) * 0.3) / 7, p.getY(k) / 7);
  geo.rotateY(-Math.PI / 2);
  geo.translate(X0, 0, 0);
  geo.computeVertexNormals();
  return M(geo, mat);
}

export function buildCut() {
  const g = new THREE.Group(), timed = [];

  // ---- the trench: floor, rock walls, clay slopes, the fields on the rim ----
  const floorT = earthTex('#8f8578', 2, { grit: '#6a6460', n: 700 }); floorT.repeat.set(LEN / 8, 3);
  g.add(M(new THREE.PlaneGeometry(LEN, 21), mapped(floorT, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [X0 - LEN / 2, 0, 0], cast: false }));
  const rockM = mapped(rockTex(3), 0.85), clayM = mapped(earthTex('#b07a48', 4, { grit: '#8a5a36', n: 600, strata: 18 }), 0.95);
  for (const s of [-1, 1]) {
    g.add(slab([[s * 10, 0], [s * 10.5, 7], [s * 170, 7], [s * 170, -3], [s * 10, -3]], rockM));
    g.add(slab([[s * 10.5, 7], [s * 16, RIM], [s * 170, RIM], [s * 170, 7]], clayM));
    const fld = fieldTex(6 + (s > 0 ? 1 : 0), s > 0 ? '#9aa654' : '#8a9a4e'); fld.repeat.set(LEN / 40, 4);
    g.add(M(new THREE.PlaneGeometry(LEN, 150), mapped(fld, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [X0 - LEN / 2, RIM + 0.02, s * (16.2 + 75)], cast: false }));
  }
  g.add(pebbles([X0 - LEN, -9, X0, 9], 3000, 4, ['#7a7480', '#8a8490', '#6a6470', '#9a9088']));
  g.add(tufts([-120, 16.5, 80, 40], 2600, 8, null, ['#8a9a4e', '#9aa85a', '#7a8a44', '#a8b060']), tufts([-120, -40, 80, -16.5], 2600, 9, null, ['#8a9a4e', '#9aa85a', '#7a8a44', '#a8b060']));
  // fallen rock and spoil heaps on the floor
  const fr = rng(12);
  for (let i = 0; i < 40; i++) { const s = 0.4 + fr() * 1.1; g.add(M(new THREE.DodecahedronGeometry(s, 0), matte(['#8a8690', '#9a948e', '#7a7480'][i % 3], 0.9), { at: [X0 - fr() * LEN, s * 0.5, (fr() < 0.5 ? -1 : 1) * (7 + fr() * 2.5)], rot: [fr() * 3, fr() * 3, 0] })); }
  for (const [x, z] of [[30, -7.5], [-8, 7.5], [-70, -7], [-110, 7]]) g.add(at(spoilHeap(5, 1.8, '#9a8a78', Math.abs(x)), x, 0, z));

  // ---- rails along the floor and a train of dump carts creeping along them ----
  for (const z of [4.6, 6.0]) g.add(rod([X0, 0.12, z], [X0 - LEN, 0.12, z], 0.06, steel(0.3)));
  g.add(M(new THREE.PlaneGeometry(LEN, 2.6), mapped(plankTex('#6a4a30', 3, 120, [1, 1]), 0.9), { rot: [-Math.PI / 2, 0, Math.PI / 2], at: [X0 - LEN / 2, 0.03, 5.3], cast: false }));
  const carts = [];
  for (let i = 0; i < 6; i++) { const c = dumpCart({ seed: i, load: i % 2 ? '#9a8a78' : '#b07a48' }); g.add(c); carts.push(c); }
  // a little saddle-tank engine pulling them
  const loco = new THREE.Group();
  loco.add(M(rbox(3.6, 1.6, 1.8, 0.2), paint('#2a3a4a', { roughness: 0.3 }), { at: [0, 1.3, 0] }), M(rbox(1.4, 1.8, 1.9, 0.08), paint('#2a3a4a'), { at: [-1.6, 2.2, 0] }), M(rbox(1.7, 0.12, 2.1, 0.03), paint('#1d1b22'), { at: [-1.6, 3.15, 0] }));
  loco.add(M(cyl(0.22, 1.1, 12), paint('#1d1b22'), { at: [1.3, 2.6, 0] }), M(band(0.23, 0.12, 0.02), brass(0.25), { at: [1.3, 3.0, 0] }));
  for (const x of [-1.0, 0.2, 1.3]) for (const s of [-1, 1]) loco.add(M(cyl(0.38, 0.12, 16).rotateX(Math.PI / 2), paint('#b8402c'), { at: [x, 0.45, s * 0.75] }));
  g.add(loco);
  const locoSmoke = smoke({ at: (b) => [trainX(b) + 1.3, 3.3, 5.3], rate: 8, life: 3, rise: 1.4, drift: [0.6, 0.3], size: [0.5, 2.6], color: ['#efe9ec', '#b8b2bc'], opacity: 0.5, seed: 21 });
  g.add(locoSmoke.g);
  const trainX = (t) => -4 + 1.6 * (t - CUT.s5);
  timed.push((t) => {
    const x = trainX(t);
    loco.position.set(x, 0, 5.3);
    carts.forEach((c, i) => c.position.set(x - 4 - i * 2.8, 0, 5.3));
    locoSmoke.update(t);
  });

  // ---- steam shovels digging ----
  const shovels = [
    { s: steamShovel({ color: '#b8402c', seed: 1 }), at: [42, -3.4], yaw: Math.PI / 2 + 0.25, ph: 0 },
    { s: steamShovel({ color: '#c8862c', seed: 2 }), at: [-16, 3.0], yaw: -Math.PI / 2 - 0.2, ph: 1.7 },
    { s: steamShovel({ color: '#3f6a8a', seed: 3 }), at: [-80, -3.2], yaw: Math.PI / 2, ph: 3.1 },
  ];
  const stacks = [];
  for (const o of shovels) {
    at(o.s, o.at[0], 0, o.at[1], o.yaw);
    g.add(o.s);
    const st = o.s.userData.stack, c = Math.cos(o.yaw), sn = Math.sin(o.yaw);
    const wp = [o.at[0] + st[0] * c + st[2] * sn, st[1], o.at[1] - st[0] * sn + st[2] * c];
    const sm = smoke({ at: wp, rate: 7, life: 4, rise: 1.8, drift: [0.8, 0.4], size: [0.6, 3.8], color: ['#f2eef0', '#aaa4ae'], opacity: 0.5, seed: 30 + stacks.length });
    g.add(sm.g);
    stacks.push(sm);
  }
  // the dig cycle: thrust out and up (scoop), swing back, about every 3.2 s
  const dig = (t, ph) => { const u = (((t + ph) / 3.2) % 1 + 1) % 1; return u < 0.45 ? ease(u / 0.45) : 1 - ease((u - 0.45) / 0.55); };
  timed.push((t) => { shovels.forEach((o) => o.s.userData.dig(dig(t, o.ph))); stacks.forEach((s) => s.update(t)); });

  // ---- the cableway over the cut, its skip running across ----
  const tw1 = cablewayTower(16), tw2 = cablewayTower(16);
  g.add(at(tw1, 14, RIM, 24), at(tw2, 14, RIM, -24));
  g.add(rod([14, RIM + 16.7, 24], [14, RIM + 16.7, -24], 0.06, iron(0.4)));
  const skip = G(M(rbox(1.6, 1.1, 1.6, 0.05), iron(0.4), { at: [0, -2.2, 0] }), rod([0, -1.6, 0], [0, 0, 0], 0.04, iron(0.4)), M(cyl(0.25, 0.4, 12).rotateX(Math.PI / 2), brass(0.3)));
  skip.userData.floats = true; // (hung from the cable)
  g.add(skip);
  timed.push((t) => skip.position.set(14, RIM + 16.6, -20 + 40 * (0.5 + 0.5 * Math.sin((t - CUT.s5) * 0.35))));

  // ---- the dynamite blast far down the cut, rock flying ----
  const blast = puffs();
  g.add(blast.g);
  blast.burst(BT, BLAST, { count: 34, size: 11, spread: 9, life: 3.6, rise: 3.0, color: ['#efe6da', '#8a8078'], opacity: 0.9, seed: 3, flash: 16 });
  blast.burst(BT + 0.15, [BLAST[0] + 4, 2, 3], { count: 14, size: 5, spread: 5, life: 3.0, rise: 3, color: ['#c9b8a0', '#7a6e64'], opacity: 0.7, seed: 7 });
  const plume = smoke({ at: [BLAST[0], 4, 0], rate: 10, life: 5, rise: 3.2, drift: [1.6, 0.5], size: [5, 16], color: ['#cfc6be', '#8a8290'], opacity: 0.55, seed: 11, from: BT, to: BT + 2.0 });
  g.add(plume.g);
  const rocks = [], rr = rng(23);
  for (let i = 0; i < 24; i++) {
    const m = M(new THREE.DodecahedronGeometry(0.4 + rr() * 0.6, 0), matte('#8a8690', 0.9), { cast: false });
    m.userData.floats = true; // (flying)
    g.add(m);
    const a = rr() * Math.PI * 2, sp = 8 + rr() * 10;
    rocks.push({ m, vx: Math.cos(a) * sp * 0.6, vz: Math.sin(a) * sp * 0.5, vy: 10 + rr() * 12, spin: rr() * 6 });
  }
  timed.push((t) => {
    blast.update(t); plume.update(t);
    const dt = t - BT;
    for (const k of rocks) {
      const y = BLAST[1] + k.vy * dt - 4.9 * dt * dt;
      k.m.visible = dt > 0 && y > 0;
      k.m.position.set(BLAST[0] + k.vx * dt, y, BLAST[2] + k.vz * dt);
      k.m.rotation.set(k.spin * dt, k.spin * dt * 0.7, 0);
    }
  });

  // ---- on the rim: the farmer's fence, his farm behind, the surveyor's level, a powder hut, trees ----
  g.add(at(fence(60, 4), -40, RIM, 17.0));
  g.add(at(powderHut(), 20, RIM, -20, 0.3));
  const barn = new THREE.Group();
  barn.add(M(rbox(10, 6, 7, 0.06), paint('#a8342a', { roughness: 0.5 }), { at: [0, 3, 0] }));
  const roofS = new THREE.Shape(); roofS.moveTo(-3.8, 0); roofS.lineTo(3.8, 0); roofS.lineTo(0, 3.2); roofS.closePath();
  barn.add(M(new THREE.ExtrudeGeometry(roofS, { depth: 10.6, bevelEnabled: false }), matte('#4a4450', 0.6), { at: [5.3, 6, 0], rot: [0, -Math.PI / 2, 0] }));
  barn.add(M(rbox(3, 3.6, 0.12, 0.02), paint('#e9dcc0', { roughness: 0.5 }), { at: [0, 1.8, 3.52] }), M(rbox(3.2, 0.2, 0.14, 0.02), paint('#e9dcc0'), { at: [0, 3.6, 3.53] }));
  g.add(at(barn, -64, RIM, 44, 0.3));
  g.add(at(haystack(1.2), -44, RIM, 34), at(haystack(1.0), -36, RIM, 40), at(haystack(1.1), -72, RIM, 30));
  // a farm windmill turning
  const mill = new THREE.Group();
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) mill.add(rod([x * 1.2, 0, z * 1.2], [x * 0.25, 10, z * 0.25], 0.08, steel(0.4)));
  const rotor = new THREE.Group();
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; rotor.add(M(rbox(0.3, 1.7, 0.04, 0.01), paint('#e9e1cf', { roughness: 0.4 }), { at: [Math.sin(a), Math.cos(a), 0], rot: [0, 0, -a] })); }
  rotor.position.set(0, 10.2, 0.6);
  mill.add(rotor, M(rbox(0.3, 0.3, 1.4, 0.03), steel(0.4), { at: [0, 10.2, -0.3] }), M(new THREE.PlaneGeometry(1.4, 1.0), paint('#c8463a', { side: THREE.DoubleSide }), { at: [0, 10.2, -1.2], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(at(mill, -46, RIM, 28, 0.5));
  timed.push((t) => (rotor.rotation.z = -t * 1.6));
  const tr = rng(41);
  for (let i = 0; i < 30; i++) { const s = tr() < 0.5 ? -1 : 1; g.add(at(tree(6 + tr() * 5, 50 + i), 70 - tr() * 300, RIM, s * (30 + tr() * 50))); }
  g.add(at(forestHill({ w: 600, h: 18, d: 120, trees: 2400, seed: 9, size: 1.5, base: '#4a6a44' }), -420, RIM - 6, 0, Math.PI / 2));
  // the farmer's pitchfork leaning on the fence, a bucket, a milk churn
  const fork = pitchfork(); fork.rotation.set(-0.25, 0, 0.1); g.add(at(fork, FM[0] - 1.2, RIM + 0.78, 17.35));
  g.add(at(barrel(0.9, 9), FM[0] + 3.2, RIM, 19.2));

  // ---- the people ----
  const cast = makeCast(g, { ground: (x, z) => (Math.abs(z) <= 10.2 ? 0 : RIM) });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const farmer = add('farmer', FARMER, { at: FM, yaw: FMY, face: 'calm' });
  // hands on the fence rail, watching the shovels below; he laughs, then wags a finger at us
  farmer.at(-10).reach([FM[0] - 0.32, RIM + 0.98, 17.1], { hand: 'L' });
  farmer.at(-10).reach([FM[0] + 0.32, RIM + 0.98, 17.1], { hand: 'R', hold: W.laughed - 0.4 + 10 });
  farmer.at(CUT.s5).lookAt([-16, 4, 3], { dur: W.laughed - CUT.s5 - 0.2 });
  farmer.at(W.watched).face('smug');
  farmer.at(W.laughed - 0.05).laugh(1.0).face('laugh');
  farmer.at(W.rivers - 0.15).lookAt([-44.8, 14.3, 15.2], { dur: 4 }).face('smug');
  farmer.at(W.rivers - 0.05).point([-46.5, 14.2, 14.6], { hand: 'R', hold: 1.2 }).says(1.3);
  farmer.at(W.son - 0.05).nod(1);
  const surveyor = add('surveyor', SURVEYOR, { at: [-58.5, RIM, 19.6], yaw: 2.0, face: 'calm' });
  const tripod = new THREE.Group();
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; tripod.add(rod([Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4], [0, 1.3, 0], 0.02, matte('#b08a52', 0.8))); }
  tripod.add(M(cyl(0.06, 0.4, 12).rotateZ(Math.PI / 2), brass(0.25), { at: [0, 1.42, 0] }));
  g.add(at(tripod, -58.17, RIM, 19.45, 2.0));
  surveyor.at(-10).reach([-58.24, RIM + 1.46, 19.5], { hand: 'R' });
  surveyor.at(-10).lookAt([-40, 2, 3], { dur: 40 });
  surveyor.at(W.laughed + 0.2).lookAt(farmer, { dur: 2.0 });
  // navvies down in the cut by the first shovel
  const n0 = add('navvy0', NAVVIES[0], { at: [47.5, 0, -7.4], yaw: 1.2, face: 'calm' });
  const n1 = add('navvy1', NAVVIES[1], { at: [36.0, 0, -8.2], yaw: 0.9, face: 'calm' });
  const sh0 = shovel(), sh1 = shovel();
  for (const p of [sh0, sh1]) { p.userData.floats = true; g.add(p); }
  n0.at(-10).hold(sh0, { hand: 'R', grip: SHOVEL_GRIP, carry: [0.4, -0.55, 0.35] });
  n1.at(-10).hold(sh1, { hand: 'R', grip: SHOVEL_GRIP, carry: [0.4, -0.55, 0.35] });
  for (const s of [21.9, 22.9, 23.9, 24.9, 25.9]) n0.at(s - 0.5).swing([47.5 + 0.55, 0.85, -7.4 + 0.2], { at: s, wind: 0.36, both: true, hand: 'R', after: 0.3 });
  for (const s of [22.3, 23.4, 24.5, 25.6]) n1.at(s - 0.5).swing([36.0 + 0.45, 0.85, -8.2 + 0.35], { at: s, wind: 0.36, both: true, hand: 'R', after: 0.3 });
  n0.at(W.y1892).face('happy');

  const shots = [
    { name: 'cut: the great cut, 1892; up and along it to the farmer, who laughs', from: CUT.s5, to: CUT.s6, in: 'cut', mood: SUN, shadow: 70, pace: 'push',
      T: [CUT.s5, W.bigger, W.clay, W.blasted, W.blasted + 1.0, W.farmer, W.laughed, CUT.s6],
      pos: [[68, 3.4, 2.5], [54, 9, 6], [34, 13, 7], [8, 16, 4.5], [-9, 16.8, 5.0], [-25.7, 17.2, 6.0], [-43.0, 14.5, 14.0], [-44.6, 14.25, 14.9]],
      look: [[44, 3.2, 1.5], [0, 4, -2], [-40, 5, -3], [-140, 7, 0], [-78, 11.5, 11], [FM[0] + 0.6, 13.5, FM[2] - 0.3], [FM[0], 13.3, FM[2]], [FM[0] - 0.15, 13.25, FM[2] + 0.07]],
      fov: [42, 42, 40, 38, 38, 38, 38, 38], focus: [28, 55, 75, 150, 60, 25, 8.4, 6.7], K: [30, 25, 25, 20, 25, 30, 45, 45], band: 0.03 },
  ];
  const labels = [
    ['1892', { at: [38, 9, -5], from: W.y1892, to: W.bigger + 0.4, size: 0.06 }],
    ['CLAY + SOLID ROCK', { at: [-22, 8, 1], from: W.clay - 0.05, to: W.dynamite - 0.1, size: 0.05 }],
    ['LAST 15 MILES: ROCK', { at: [BLAST[0], 18, 0], from: W.last - 0.05, to: W.farmer - 0.15, size: 0.045 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
