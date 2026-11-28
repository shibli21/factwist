// 015 place: LEXINGTON AVENUE at the Citicorp Center, New York, 1978. The tower stands at the origin (tower.js) on the
// east half of its block; Lexington runs along z at x = 38 (traffic south, toward +z), 53rd Street along x at z = 36,
// 54th Street at z = -36. The church sits under the tower's north-east corner (x 6..26, z -24..-6).
// Two visits:
//   s2  3.70-15.10   "You see, in 1978..." to "...a student questioned the design": low by the plaza, up the east stilt,
//                    out over Lexington and 53rd to the hanging corner, along the avenue to the church, down to a
//                    student on the phone at the corner of 54th
//   s9  53.70-end    the same avenue in the morning: a news-stand with no papers ("on strike"), then up the tower
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, glow } from '@kit/toy/mat.js';
import { M, at } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint, smoke } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeTower, graniteTex, T } from '../tower.js';
import { buildCity, AVE, ST53, ST54, CURB, AVES, STS, AW, SW } from '../city.js';

// the surface under a foot: the kerbed slab of a block, or the road between the blocks (the cast crosses 54th Street)
const streetGround = (x, z) => {
  for (let i = 0; i < AVES.length - 1; i++) for (let j = 0; j < STS.length - 1; j++) {
    if (x >= AVES[i] + AW && x <= AVES[i + 1] - AW && z >= STS[j] + SW && z <= STS[j + 1] - SW) return CURB;
  }
  return 0;
};
import { lampPost, trafficLight, cornerSign, hydrant, mailbox, trashCan, bench, planter, flagPole, phoneBooth, newsStand, paperBundle, handset, notebook, textTex, coffeeCup } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
const SUN = sunAt({ ...MOOD.DAY, exposure: 0.8 }, 108, 30);
const MORNING = sunAt({ ...MOOD.GOLDEN, exposure: 1.2 }, 112, 34);
const CAB = '#f2c12e';
const COLORS = [CAB, '#c44140', CAB, '#2f6fb0', '#e9e4d8', CAB, '#2f8a4c', '#6b4a8a', CAB, '#8a5a34'];

export const STUDENT = { costume: { kind: 'plain', color: '#e2622c', button: '#f4efe2' }, hair: 'tuft', hairColor: '#5b3a26', glasses: true };
const WALKERS = [
  { costume: { kind: 'suit', jacket: '#3f5488', tie: '#c44140' }, hair: 'side', hairColor: '#2b2420' },
  { costume: { kind: 'plain', color: '#2f8a4c', button: '#f6c35a' }, hair: 'bun', hairColor: '#7a4a2a' },
  { costume: { kind: 'suit', jacket: '#8a5a34', tie: '#2f6fb0' }, hat: 'fedora', hatOpt: { color: '#4a3a30' } },
  { costume: { kind: 'plain', color: '#c44140' }, hair: 'side', hairColor: '#c9a060' },
  { costume: { kind: 'suit', jacket: '#5c6a48', tie: '#f0b83a' }, hair: 'short', hairColor: '#1c1a20', glasses: true },
  { costume: { kind: 'plain', color: '#7a3b6c' }, hair: 'bun', hairColor: '#2b2420' },
];

// cars down Lexington, one lane each, every car a pure function of t
function traffic(g, lanes, span = 220) {
  const cars = [];
  lanes.forEach(([lx, v, gap], li) => {
    const n = Math.floor((2 * span) / gap);
    for (let k = 0; k < n; k++) {
      const c = makeCar({ color: COLORS[(k * 3 + li * 5) % COLORS.length], kind: (k + li) % 3 === 0 ? 'cab' : 'sedan', detail: Math.abs(k * gap - span) < 120 });
      c.rotation.y = -Math.PI / 2; // nose toward +z
      g.add(c);
      cars.push({ c, x: AVE + lx, v, z0: k * gap + ((k * 7 + li * 3) % 5) * 1.3 });
    }
  });
  return (t) => {
    for (const o of cars) {
      const z = (((o.z0 + o.v * t) % (2 * span)) + 2 * span) % (2 * span) - span;
      o.c.position.set(o.x, 0, z);
      o.c.userData.roll(o.v * t);
    }
  };
}

export function buildStreet() {
  const g = new THREE.Group();
  const cast = makeCast(g, { ground: streetGround });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];
  const { g: city } = buildCity();
  g.add(city);
  const tower = makeTower();
  g.add(tower);

  // ---- the plaza under the tower: granite paving, planters, benches, flags, the name on a low wall ----
  const pave = new THREE.MeshStandardMaterial({ map: graniteTex('#a49ea2', 21).clone(), roughness: 0.55 });
  pave.map.repeat.set(24, 24); pave.map.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(56, 56), pave, { rot: [-Math.PI / 2, 0, 0], at: [0, CURB + 0.005, 0], cast: false }));
  for (const [x, z, s] of [[24, 12, 1], [24, -2, 2], [10, 24, 3], [-6, 24, 4], [24, 22, 5], [-14, 24, 6]]) g.add(at(planter(s, 4.2 + (s % 3) * 0.6), x, CURB, z));
  for (const [x, z, ry] of [[25.5, 6, -Math.PI / 2], [25.5, -4.5, -Math.PI / 2], [4, 25.5, 0], [-10, 25.5, 0]]) g.add(at(bench(2.2), x, CURB, z, ry));
  for (const [x, z, c] of [[26.5, 26.5, '#2f5f9e'], [24.5, 26.5, '#c44140'], [26.5, 24.5, '#f4efe2']]) g.add(at(flagPole(10, c), x, CURB, z, 0.6));
  const nameWall = new THREE.Group();
  nameWall.add(M(new THREE.BoxGeometry(0.6, 1.1, 7), new THREE.MeshStandardMaterial({ map: graniteTex('#6f6a72', 12), roughness: 0.5 }), { at: [0, 0.55, 0] }));
  nameWall.add(M(new THREE.PlaneGeometry(6.4, 0.8), new THREE.MeshStandardMaterial({ map: textTex(['CITICORP CENTER'], { w: 1024, h: 128, bg: '#2a2a33', fg: '#e9edf2', border: null }), roughness: 0.3, metalness: 0.4 }), { at: [0.31, 0.6, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  at(nameWall, 26.6, CURB, 13.5);
  g.add(nameWall);

  // ---- street furniture along Lexington and the corners ----
  for (const z of [-24, -8, 8, 24]) g.add(at(lampPost(), 30.6, CURB, z, Math.PI / 2));
  for (const z of [-24, -8, 8, 24]) g.add(at(lampPost(), 45.4, CURB, z, -Math.PI / 2));
  g.add(at(trafficLight('green'), 30.4, CURB, 30.4, Math.PI / 2), at(trafficLight('red'), 45.6, CURB, 30.6, Math.PI), at(trafficLight('green'), 30.4, CURB, -30.4, Math.PI / 2), at(trafficLight('red'), 45.6, CURB, -30.6, 0));
  g.add(at(cornerSign('LEXINGTON AV', 'E 53 ST'), 30.2, CURB, 29.6, -Math.PI / 2), at(cornerSign('LEXINGTON AV', 'E 54 ST'), 30.2, CURB, -29.6, -Math.PI / 2));
  g.add(at(hydrant(), 30.5, CURB, 18), at(hydrant('#e2b23a'), 45.5, CURB, -14), at(mailbox(), 30.3, CURB, 27, Math.PI / 2), at(trashCan(), 30.4, CURB, -14.5), at(trashCan(), 30.4, CURB, 21), at(trashCan(), 45.6, CURB, 4));
  const booth = phoneBooth();
  at(booth, 29.75, CURB, -24.7, -Math.PI / 2 + 0.3);
  g.add(booth);
  const stand = newsStand();
  at(stand, 29.6, CURB, 10.5, Math.PI / 2); // its counter faces the avenue (+x)
  g.add(stand);
  for (const [z, s] of [[8.4, 1], [8.0, 2]]) g.add(at(paperBundle(s), 30.4, CURB, z));
  // a banner for the year on the corner lamp
  const banner = M(new THREE.PlaneGeometry(1.0, 2.0), new THREE.MeshStandardMaterial({ map: textTex(['NEW', 'YORK', { t: '1978', color: '#c44140' }], { w: 256, h: 512, bg: '#f4efe0', fg: '#2a2430', border: '#2f5f9e' }), roughness: 0.7, side: THREE.DoubleSide }), { at: [30.6, 5.2, 24.7], rot: [0, Math.PI / 2, 0], cast: false });
  banner.userData.floats = true; g.add(banner); // hangs from the corner lamp
  // parked cars along the far kerb, and the traffic
  for (const [z, col, kind] of [[-20, '#2f6fb0', 'sedan'], [-12, CAB, 'cab'], [0, '#c44140', 'sedan'], [14, '#e9e4d8', 'sedan'], [21, CAB, 'cab']]) g.add(at(makeCar({ color: col, kind }), AVE + 5.9, 0, z, -Math.PI / 2));
  timed.push(traffic(g, [[0.2, 9.5, 19], [2.2, 8.4, 23], [4.0, 10.2, 21]]));
  // cars along 53rd and 54th, toward -x, far from the corners
  const cross = [];
  for (const [z, v, x0] of [[ST53 + 2, 7, 0], [ST54 - 2, 8, 40]]) for (let k = 0; k < 6; k++) {
    const c = makeCar({ color: COLORS[(k * 7 + 1) % COLORS.length], kind: k % 2 ? 'cab' : 'sedan', detail: false });
    c.rotation.y = Math.PI;
    g.add(c);
    cross.push({ c, z, v, x0: x0 + k * 37 });
  }
  timed.push((t) => { for (const o of cross) { let x = (((o.x0 - o.v * t) % 240) + 240) % 240 - 120; if (Math.abs(x - AVE) < 9) x += 18; o.c.position.set(x, 0, o.z); o.c.userData.roll(o.v * t); } });
  // a steam vent on the avenue
  const steam = smoke({ at: [AVE - 1, 0.2, 2], rate: 7, life: 3, rise: 1.4, drift: [0.4, 0.1], size: [0.5, 2.6], color: ['#f4f1f4', '#d8d3dc'], opacity: 0.35, seed: 6 });
  g.add(steam.g);
  timed.push((t) => steam.update(t));

  // ================= people, visit s2 =================
  const walks = [
    // [look, from, to, start, speed]
    [0, [29.4, CURB, 30], [29.4, CURB, 15], CUT.s2 - 0.95, 1.25],
    [1, [24, CURB, -2], [24, CURB, 34], CUT.s2 - 1.75, 1.1],
    [2, [22.5, CURB, 26], [5, CURB, 26], CUT.s2 - 0.75, 1.15],
    [3, [29.0, CURB, 16], [29.0, CURB, 40], CUT.s2 - 1.55, 1.2],
    [4, [12, CURB, 24.5], [27, CURB, 24.5], CUT.s2 - 0.35, 1.05],
    [5, [46.6, CURB, 26], [46.6, CURB, -30], CUT.s2 - 1.75, 1.2],
    [0, [46.4, CURB, -36], [46.4, CURB, 10], CUT.s2 - 0.55, 1.3],
    [3, [29.6, CURB, -18], [29.6, CURB, 4], CUT.s2 + 5.45, 1.15],
    [4, [30.0, CURB, -40], [30.0, CURB, -12], CUT.s2 + 6.05, 1.2],
  ];
  const s2People = walks.map(([li, from, to, t0, v], i) => {
    const p = add('w' + i, WALKERS[li], { at: from, yaw: Math.atan2(to[0] - from[0], to[2] - from[2]), face: i % 2 ? 'happy' : 'calm' });
    p.at(t0).walkTo(to, { speed: v });
    return 'w' + i;
  });
  // the student at the corner of 54th, on the phone, his notebook open: he points back up at the tower
  const STU = [29.75, CURB, -27.1], CAM_END = [34, 1.7, -19];
  const stu = add('student', STUDENT, { at: STU, yaw: Math.atan2(CAM_END[0] - STU[0], CAM_END[2] - STU[2]) + 0.25, face: 'think' });
  const hs = handset(), nb = notebook();
  g.add(hs, nb);
  cast.attach(hs, -10, stu.actor.sockets.handR, { pos: [0, 0, 0.02], rot: [0.2, 0, 0.3] });
  cast.attach(nb, -10, stu.actor.sockets.handL, { pos: [0, 0.03, 0.05], rot: [-0.9, 0, 0] });
  stu.at(-10).carry({ hand: 'R', carry: [0.55, 0.6, 0.1], pole: [-1, -0.6, 0] });
  stu.at(-10).carry({ hand: 'L', carry: [0.3, -0.3, 0.55] });
  stu.at(CUT.s2).lookAt([31, 0.9, -25.6], { dur: 9.9 });
  stu.at(W.student - 0.3).lookAt([16, 34, -14], { dur: 0.9 });
  stu.at(W.questioned - 0.15).point([18, 30, -18], { hand: 'L', hold: 0.9 }).face('worried');
  stu.at(W.questioned + 0.55).lookAt(CAM_END, { dur: 1.2 });
  stu.at(W.student).says(1.4);

  // ================= people, visit s9: the morning, no papers =================
  const vendor = add('vendor', { costume: { kind: 'plain', color: '#7a5a3a' }, hat: 'cap', hatOpt: { color: '#2f3540' }, moustache: true }, { at: [31.0, CURB, 11.75], yaw: Math.PI / 2 - 0.15, face: 'deadpan' });
  vendor.at(CUT.s9).handsOnHips();
  vendor.at(W.strike - 0.25).shrug(1.1).face('deadpan');
  const reader = add('reader', WALKERS[4], { at: [30.0, CURB, 2.0], yaw: 0, face: 'calm' });
  const cup = coffeeCup();
  g.add(cup);
  cast.attach(cup, -10, reader.actor.sockets.handR, { pos: [0, 0.02, 0.03] });
  reader.at(-10).carry({ hand: 'R', carry: [0.4, -0.25, 0.5] });
  reader.at(CUT.s9 - 1.5).walkTo([31.25, CURB, 9.6], { speed: 1.2, yaw: 1.3 });
  reader.at(W.newspapers + 0.1).lookAt([29.9, 1.4, 10.6], { dur: 1.1 });
  reader.at(W.strike - 0.1).shakeHead(2).face('worried');
  reader.at(W.full).lookAt([37, 1.6, 13], { dur: 1.5 });
  const late = [[2, [29.2, CURB, -10], [29.2, CURB, 30], CUT.s9 - 2.37, 1.25], [1, [46.4, CURB, 30], [46.4, CURB, -10], CUT.s9 - 1.87, 1.2], [5, [24, CURB, 20], [24, CURB, -10], CUT.s9 - 0.87, 1.1]];
  const s9People = late.map(([li, from, to, t0, v], i) => {
    const p = add('m' + i, WALKERS[li], { at: from, yaw: Math.atan2(to[0] - from[0], to[2] - from[2]), face: 'calm' });
    p.at(t0).walkTo(to, { speed: v });
    return 'm' + i;
  });

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 2, size: 0.2, color: '#b9b0b4', life: 0.5, spread: 0.15, opacity: 0.2, seed: Math.round(e.t * 100) });
  const stars = glint([
    { at: [20, 27.4, 20], size: 2.6, t0: 11.35 },
    { at: [20.1, 60, -20.1], size: 3.0, t0: 13.12 },
    { at: [20, 140, 20.2], size: 5, t0: 62.04 },
    { at: [20.2, 26, 4], size: 1.6, t0: 8.22 },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  // ---- flights ----
  const shots = [
    // ONE flight: low by the plaza, up the east stilt, out over the corner of 53rd to see the corners hang, along
    // Lexington to the church under the north-east corner, and down to the student on the phone
    { name: 'street: 1978, the Citicorp Center on its stilts; the church; a student calls', from: CUT.s2, to: CUT.s3, in: 'cut', pace: 'push', mood: SUN, shadow: 60, hazeD: 0.0028,
      T: [CUT.s2, W.citicorp, W.four, W.nine + 0.3, W.notCorners + 0.4, (W.notCorners + W.church) / 2 + 0.3, W.church + 0.2, W.corner + 0.4, W.student, CUT.s3],
      pos: [[32, 3, 80], [32, 3, 70], [32, 3, 52], [32.5, 3, 42], [33, 3.5, 30], [34, 3, 16], [34.5, 3, 8], [35, 2.6, -2], [35, 2.0, -12], [34, 1.7, -19]],
      look: [[19, 30, 0], [19, 35, 0], [19, 14, 2], [19, 15, 0], [20, 27, -18], [23, 12, -15], [26, 4, -14], [27, 3.5, -20], [29.7, 1.8, -27], [29.7, 1.8, -27]],
      fov: [52, 52, 50, 50, 50, 50, 48, 44, 38, 36], focus: [95, 85, 62, 50, 55, 28, 22, 20, 15, 8], K: [30, 25, 20, 16, 14, 18, 20, 30, 50, 60], band: 0.03 },
    // ONE flight: the morning: the news-stand with no papers, then up the tower to its crown
    { name: 'street: the newspapers were on strike; hidden for seventeen years', from: CUT.s9, to: CUT.end, in: 'cut', pace: 'push', mood: MORNING, shadow: 40, hazeD: 0.0026,
      T: [CUT.s9, W.strike + 0.3, W.full + 0.5, W.seventeen + 0.3, CUT.end],
      pos: [[36.0, 1.65, 13.0], [36.6, 1.65, 13.2], [40.0, 3.0, 14.5], [43.0, 8, 17], [44, 14, 19]],
      look: [[30.6, 1.6, 10.7], [30.6, 1.6, 10.7], [29.5, 5, 10.2], [25, 17, 8], [18, 38, 4]],
      fov: [38, 37, 42, 52, 54], focus: [7.4, 8.0, 14, 55, 90], K: [80, 80, 50, 14, 10], band: 0.03 },
  ];
  const labels = [
    ['NEW YORK 1978', { at: [30.6, 7.0, 24.7], from: W.y1978, to: W.stood, size: 0.05 }],
    ['9 STOREYS', { at: [21.2, 17, 3.6], from: W.nine, to: W.middle - 0.3, size: 0.05 }],
    ['NOT THE CORNERS', { at: [20, 22, 20], from: W.notCorners, to: W.church - 0.4, icon: 'x', rim: '#ff6b5a', size: 0.048 }],
    ['ON STRIKE', { at: [30.3, 3.0, 10.4], from: W.strike, to: W.full + 0.2, icon: 'x', rim: '#ff6b5a', size: 0.055 }],
    ['HIDDEN UNTIL 1995', { at: [20, 52, 20], from: W.seventeen - 0.05, to: CUT.end + 1, size: 0.05 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const s2 = t < CUT.s3, s9 = t >= CUT.s9;
      const show = { student: s2, vendor: s9, reader: s9 };
      for (const n of s2People) show[n] = s2;
      for (const n of s9People) show[n] = s9;
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      hs.visible = nb.visible = s2;
      cup.visible = s9;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
