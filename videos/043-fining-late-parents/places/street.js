// 043 place: THE STREET in Haifa, 1998: a one-storey day-care of pale stone on a hillside street, the bay below, blocks
// of flats climbing the slope behind. Two flights:
//   s2 (CUT.s2)  1998, Haifa: from high over the roofs and the bay down to the door; OPEN 7:30 - 16:00
//   s9 (CUT.s9)  for the rest of the study: parents still hurry in late; through the big window the teacher is still waiting
// Local space: the building's front at z = 0 facing +z, the pavement to z = 2.6, the road to z = 9; the hill rises to -z,
// the ground falls to the sea at +z. Inside the building, behind the big window, a small lit room with the teacher.
import * as THREE from 'three';
import { paint, matte, mapped, glow, canvasTex } from '@kit/toy/mat.js';
import { pebbles, tufts, tree, lampPole, concreteTex, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, at, rbox, cyl, F, dayCare, yard, palm, flats, setClock, kidTable, kidChair, blockTower, cubbies, bunting, kidArt, schoolClock,
  TEACHER, PARENT_A, PARENT_B, PARENT_C, CHILD_A, CHILD_B,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN2 = sunAt(MOOD.GOLDEN, 35, 30);
const SUN9 = sunAt(MOOD.GOLDEN, 22, 20);
// ground height: flat street, the hill climbing behind, falling away toward the sea in front
const H = (x, z) => (z < -8 ? (-z - 8) * 0.42 + 0.6 * Math.sin(x * 0.07) * Math.min(1, (-z - 8) / 10) : z > 13 ? -Math.min(7.5, (z - 13) * 0.55) : 0);

export function buildStreet() {
  const g = new THREE.Group(), timed = [];
  // ---- ground: one sheet with the hill and the drop, a road, pavements, kerbs ----
  const geo = new THREE.PlaneGeometry(260, 220, 130, 110);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, -50);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i)) - 0.02);
  geo.computeVertexNormals();
  const grass = canvasTex(256, 256, (c, w, h) => { const r = rng(6); c.fillStyle = '#86a25a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = ['#7a9a50', '#98b064', '#6f8e4a', '#a8a46c'][i % 4]; c.fillRect(r() * w, r() * h, 3, 3); } }, { repeat: [60, 50] });
  g.add(M(geo, mapped(grass, 0.95), { cast: false }));
  const road = M(new THREE.PlaneGeometry(120, 6.4), matte('#55545c', 0.75), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.005, 5.8], cast: false });
  g.add(road);
  for (let x = -58; x < 60; x += 4) g.add(M(new THREE.PlaneGeometry(1.8, 0.12), matte('#efe8d4', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [x, 0.012, 5.8], cast: false }));
  const pave = mapped(concreteTex(3, 3), 0.85);
  pave.map.repeat.set(40, 1.2);
  g.add(M(new THREE.BoxGeometry(120, 0.12, 2.6), pave, { at: [0, 0.06, 1.3], cast: false }), M(new THREE.BoxGeometry(120, 0.12, 2.2), pave, { at: [0, 0.06, 10.1], cast: false }));
  for (const z of [2.62, 8.98]) g.add(M(rbox(120, 0.16, 0.16, 0.03), paint('#d9d4c4', { roughness: 0.6 }), { at: [0, 0.08, z], cast: false }));
  g.add(pebbles([-20, 11.5, 20, 13], 400, 3), tufts([-30, 11.4, 30, 13.5], 900, 4), tufts([-30, -14, 30, -8.5], 1400, 5));
  // the sea below, and a far shore
  g.add(M(new THREE.PlaneGeometry(1200, 700), new THREE.MeshPhysicalMaterial({ color: '#3f86b0', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.1 }), { rot: [-Math.PI / 2, 0, 0], at: [0, -7.4, 360], cast: false }));
  const shore = M(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), matte('#8a9a7a', 1), { scale: [260, 14, 40], at: [80, -7.5, 420], cast: false });
  g.add(shore);

  // ---- the day-care: the hero ----
  const dc = dayCare();
  g.add(dc);
  const { DOOR, clock } = dc.userData;
  const yd = yard();
  g.add(at(yd, -8.2, 0.12, 1.0));
  // a low wall and gate between the yard and the pavement, a bench, bins, a bus stop, lamps, palms, bushes
  g.add(M(rbox(3.6, 0.5, 0.3, 0.04), paint('#e6d8b8', { roughness: 0.7 }), { at: [6.6, 0.25, 0.4] }));
  const bench = new THREE.Group();
  bench.add(M(rbox(1.4, 0.06, 0.4, 0.02), F.wood('#9a6a3c', 5), { at: [0, 0.45, 0] }), M(rbox(1.4, 0.3, 0.05, 0.02), F.wood('#9a6a3c', 6), { at: [0, 0.65, -0.18] }));
  for (const x of [-0.6, 0.6]) bench.add(M(rbox(0.06, 0.45, 0.36, 0.01), paint('#2f5d50'), { at: [x, 0.22, 0] }));
  g.add(at(bench, 3.6, 0.12, 1.9, Math.PI));
  for (const [x, c] of [[5.0, '#3f8a5a'], [5.5, '#2f6fb0']]) g.add(M(cyl(0.24, 0.8, 16), paint(c), { at: [x, 0.52, 0.5] }), M(cyl(0.26, 0.06, 16), paint('#22232a'), { at: [x, 0.95, 0.5] }));
  const stop = new THREE.Group();
  stop.add(M(cyl(0.04, 2.6, 8), paint('#d9d4c4'), { at: [0, 1.3, 0] }), M(new THREE.PlaneGeometry(0.5, 0.5), mapped(signTex(['BUS', { t: '37', size: 1.2 }], { w: 256, h: 256, bg: '#2f6fb0', fg: '#ffffff', border: '#ffffff' }), 0.5), { at: [0, 2.4, 0.05], cast: false }));
  g.add(at(stop, 9.5, 0.12, 2.3));
  for (const x of [-6.5, 7.2, 18]) g.add(at(lampPole(4.4, false), x, 0.12, 2.35, Math.PI / 2));
  for (const [x, z, h, s] of [[-5.3, 1.6, 6, 1], [8.6, 1.4, 5.4, 2], [-13, 10.6, 6.5, 3], [10.5, 10.4, 5.2, 4], [16, 10.8, 6, 5], [-24, 1.8, 6, 6]]) g.add(at(palm(h, s), x, 0.12, z));
  for (let i = 0; i < 10; i++) { const x = -4.4 + i * 0.9; if (Math.abs(x - DOOR.x) < 0.9 || (x > 0.2 && x < 2.8)) continue; g.add(M(new THREE.IcosahedronGeometry(0.32, 1), new THREE.MeshStandardMaterial({ color: i % 3 ? '#4f8a44' : '#d8508a', roughness: 0.75, flatShading: true }), { at: [x, 0.35, 0.3] })); }
  const car1 = makeCar({ color: '#e2622c' }), car2 = makeCar({ color: '#f6f1e4' }), car3 = makeCar({ color: '#2f6fb0', kind: 'sedan' });
  g.add(at(car1, -10, 0, 3.6), at(car2, 12, 0, 3.6, Math.PI), at(car3, 20, 0, 8.0, Math.PI));
  // across the road: a low stone wall with railings, and the view down to the bay
  g.add(M(rbox(120, 0.7, 0.35, 0.04), paint('#e6d8b8', { roughness: 0.7 }), { at: [0, 0.35, 11.4] }));
  for (let x = -40; x <= 40; x += 0.5) g.add(M(cyl(0.015, 0.5, 4), paint('#2f5d50'), { at: [x, 0.95, 11.4] }));
  g.add(M(cyl(0.025, 80, 6), paint('#2f5d50'), { at: [0, 1.2, 11.4], rot: [0, 0, Math.PI / 2] }));
  // rooftops of the next street down, between us and the sea
  for (let i = 0; i < 14; i++) { const x = -45 + i * 7 + (i % 3) * 1.5, z = 20 + (i % 4) * 5; g.add(at(flats(5 + (i % 3), 4 + (i % 4) * 2, 5, i + 3), x, H(x, z) - 0.5, z, (i % 5) * 0.08)); }
  // the hillside behind: rows of pale blocks of flats, trees and cypresses
  const r = rng(8);
  for (let row = 0; row < 7; row++) for (let i = 0; i < 9; i++) {
    const z = -13 - row * 10 - r() * 3, x = -48 + i * 12 + r() * 5 + (row % 2) * 5;
    if (row === 0 && Math.abs(x) < 9) continue;
    g.add(at(flats(5 + r() * 3, 6 + r() * 8, 6, row * 9 + i), x, H(x, z) - 0.6, z, (r() - 0.5) * 0.2));
  }
  for (let i = 0; i < 40; i++) { const z = -10 - r() * 70, x = -50 + r() * 100; g.add(at(i % 2 ? tree(5 + r() * 3, i) : M(new THREE.ConeGeometry(0.7, 5, 8), matte('#3f6a34', 0.85), { at: [0, 2.5, 0] }), x, H(x, z), z)); }
  const carmel = M(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), matte('#6f8a5a', 1), { scale: [220, 50, 60], at: [0, 20, -150], cast: false });
  g.add(carmel);

  // ---- inside, behind the big window: a lit corner of the playroom ----
  const inner = new THREE.Group();
  inner.add(M(new THREE.PlaneGeometry(8.4, 5.4), matte('#d6dcc0', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.01, -3.0], cast: false }));
  inner.add(M(new THREE.PlaneGeometry(8.4, 3.4), paint('#f3e4c2', { roughness: 0.8 }), { at: [0, 1.7, -5.65], cast: false }));
  inner.add(M(new THREE.PlaneGeometry(8.4, 1.0), paint('#7fbca8', { roughness: 0.6 }), { at: [0, 0.5, -5.64], cast: false }));
  const cb = cubbies(5, 7);
  cb.position.set(1.4, 0, -5.65);
  inner.add(cb);
  const ic = schoolClock({ r: 0.26 });
  ic.position.set(0.0, 2.35, -5.65);
  inner.add(ic);
  inner.add(at(kidArt(0.4, 0.3, 41, '#e04a3c'), 2.6, 2.3, -5.65), at(kidArt(0.36, 0.28, 42, '#3fae5a'), -1.2, 2.2, -5.65));
  inner.add(bunting([-2.5, 2.9, -5.5], [3.5, 2.9, -5.5], 14, 0.2));
  const TAB = [0.95, -1.6];
  inner.add(at(kidTable({ w: 0.9, d: 0.6, h: 0.5, top: '#e04a3c' }), TAB[0], 0, TAB[1]), at(kidChair('#2f8fd0'), TAB[0] - 0.35, 0, TAB[1] - 0.5, 0.35), at(blockTower(12, 4), TAB[0] + 0.1, 0.5, TAB[1]));
  const lamp = new THREE.PointLight('#ffdcae', 12, 8, 2);
  lamp.position.set(1.0, 2.6, -0.9);
  const fill = new THREE.PointLight('#fff0dc', 9, 4, 2);
  fill.position.set(1.0, 1.6, -0.45);
  inner.add(fill);
  inner.add(lamp, M(rbox(1.0, 0.04, 0.3, 0.01), glow('#fff8ea', 1.5), { at: [1.4, 3.37, -2.0], cast: false }));
  g.add(inner);

  // ---- the people ----
  const cast = makeCast(g);
  const mum = cast.add('mum', makeStickman(PARENT_C), { at: [-0.3, 0.12, 1.1], yaw: Math.PI / 2, face: 'happy' });
  const kid = cast.add('kid', makeStickman(CHILD_B), { at: [-0.75, 0.12, 1.25], yaw: Math.PI / 2, face: 'happy' });
  const pA = cast.add('parentA', makeStickman(PARENT_A), { at: [-6.6, 0.12, 1.5], yaw: Math.PI / 2, face: 'worried' });
  const pB = cast.add('parentB', makeStickman(PARENT_B), { at: [5.4, 0.12, 1.7], yaw: -Math.PI / 2, face: 'worried' });
  const teacher = cast.add('teacher', makeStickman(TEACHER), { at: [TAB[0] - 0.35, 0, TAB[1] - 0.46], yaw: 0.35, face: 'calm' });
  const kidA = cast.add('kidA', makeStickman(CHILD_A), { at: [1.36, 0, -0.8], yaw: 0.0, face: 'calm' });
  // s2: a mother and her child leave on time, before four, and walk off along the pavement
  mum.at(CUT.s2).walkTo([7.5, 0.12, 1.2], { speed: 1.05 });
  kid.at(CUT.s2).walkTo([7.1, 0.12, 1.4], { speed: 1.05 });
  mum.at(CUT.s2 + 0.5).lookAt(kid, { dur: 1.4 });
  kid.at(CUT.s2 + 0.3).lookAt(mum, { dur: 3 });
  // s9: two parents hurry in late from both ends of the street; inside, the teacher sits waiting and a child watches the window
  pA.at(CUT.s9 - 0.3).walkTo([-1.75, 0.12, 1.05], { speed: 2.3, yaw: 1.3 });
  pB.at(CUT.s9 + 0.1).walkTo([-0.55, 0.12, 1.15], { speed: 2.3, yaw: -1.3 });
  pA.at(W.high).lookAt(pB, { dur: 1 });
  pB.at(W.high + 0.1).lookAt(pA, { dur: 1 });
  teacher.at(-10).sit({ at: [TAB[0] - 0.35, 0, TAB[1] - 0.46], yaw: 0.35, seat: 0.33, feet: 0.62, blend: 0.01 });
  teacher.at(CUT.s9).lookAt([1.36, 0.8, -0.8], { dur: W.teacher - CUT.s9 - 0.1 });
  teacher.at(W.teacher).lookAt([1.6, 1.4, 4], { dur: 3 }).face('calm');
  teacher.at(W.waiting - 0.1).nod(1);
  kidA.at(CUT.s9 + 0.3).reach([1.25, 0.62, -0.34], { hand: 'R', hold: 4 });
  kidA.at(W.teacher - 0.2).lookAt(teacher, { dur: 1.2 });
  kidA.at(W.waiting).lookAt([1.6, 1.5, 4], { dur: 2 }).face('happy');

  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 3, size: 0.2, color: '#d6ccb8', life: 0.5, spread: 0.16, opacity: 0.26, seed: Math.round(e.t * 100) });

  timed.push((t) => {
    const late = t >= CUT.s9;
    setClock(clock, late ? 16 * 60 + 22.5 + (t - CUT.s9) * 0.3 : 15 * 60 + 58.5 + (t - CUT.s2) * 0.35, t);
    setClock(ic, 16 * 60 + 22.5 + (t - CUT.s9) * 0.3, t);
  });

  const shots = [
    // 1998, Haifa: high over the roofs looking down to the bay, round and down to the day-care's door and its hours
    { name: 'street: Haifa 1998, the day-care, OPEN 7:30 - 16:00', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN2, shadow: 30, hazeD: 0.0025,
      T: [CUT.s2, W.y1998 + 0.2, W.haifa + 0.2, W.problem, W.closed, CUT.s3],
      pos: [[7, 15, 36], [5.5, 12, 28], [4.5, 6.5, 17], [3.2, 3.0, 10.0], [0.4, 1.75, 5.0], [-0.45, 1.6, 3.9]],
      look: [[0, 11, -30], [0, 7.5, -24], [-0.3, 2.6, -2], [-0.6, 1.9, -0.5], [-1.1, 1.45, -0.3], [-1.18, 1.4, -0.25]],
      fov: [36, 36, 35, 34, 32, 31], focus: [70, 50, 19, 10.8, 5.6, 4.4], K: [8, 12, 30, 40, 40, 40], band: 0.04 },
    // the rest of the study: down the pavement with the late parents, over to the big window, the teacher still waiting
    { name: 'street: late pickups stayed high, the teacher still waiting', from: CUT.s9, to: CUT.s10, in: 'whip', dir: -1, mood: SUN9, shadow: 22, hazeD: 0.003,
      T: [CUT.s9, W.study, W.high, W.teacher, CUT.s10],
      pos: [[-2.4, 1.75, 7.0], [-0.9, 1.7, 6.8], [0.3, 1.7, 6.6], [1.0, 1.45, 3.5], [1.0, 1.42, 3.1]],
      look: [[-5.0, 1.1, 1.3], [-3.0, 1.1, 1.1], [-0.8, 1.15, 0.9], [1.0, 1.0, -1.5], [1.0, 0.98, -1.6]],
      fov: [34, 34, 38, 33, 32], focus: [6.5, 6.1, 5.8, 5.4, 4.9], K: 50, band: 0.05 },
  ];
  const labels = [
    ['1998', { at: [0, 7.5, -3], from: W.y1998, to: W.haifa - 0.1, size: 0.07, rim: '#f6c35a' }],
    ['HAIFA, ISRAEL', { at: [0, 6.2, -3], from: W.haifa, to: W.problem + 0.1, size: 0.055, rim: '#7fc4f0' }],
    ['CLOSES AT 4:00', { at: [DOOR.x - 0.05, 1.75, 0.2], from: W.closed, to: CUT.s3 - 0.05, size: 0.05, rim: '#f6c35a' }],
    ['STILL LATE', { at: [-1.7, 2.45, 1.0], from: W.late4, to: W.teacher - 0.2, size: 0.055, icon: 'tri', rim: '#f6c35a' }],
    ['STILL WAITING', { at: [0.95, 2.0, -0.4], from: W.waiting - 0.15, to: CUT.s10 - 0.05, size: 0.05, rim: '#49d67c' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const s9 = t >= CUT.s9;
      mum.actor.g.visible = kid.actor.g.visible = !s9;
      pA.actor.g.visible = pB.actor.g.visible = s9;
      for (const f of timed) f(t);
      cast.update(t);
      dust.update(t);
    },
  };
}
