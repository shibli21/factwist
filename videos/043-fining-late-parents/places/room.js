// 043 place: THE PLAYROOM of a day-care centre in Haifa, 1998 (one room standing for the centres). Warm and bright:
// the red schoolhouse clock (the hero), the cork board by the door where the fine notice hangs, cubbies and coats,
// a little table with blocks, the rug with a toy train. Four flights, each at another time of day or year:
//   s1 (CUT.s1)  the hook: 4:21, the notice is up, a late parent hurries in
//   s3 (CUT.s3)  before the study: 4:12, no notice; the teacher waits at the little table with a child
//   s5 (CUT.s5)  the notice is up: AFTER 4:10, 10 SHEKELS; the manager's line; then late parents come in anyway
//   s7 (CUT.s7)  three months later: the manager takes the notice down, on schedule, and hopes for normal
// Local space: floor y = 0, back wall z = -3 (door at x = -2.7, cork board, clock, cubbies), cameras at +z.
// The children are always safe and happy: they play while the teacher waits with them.
import * as THREE from 'three';
import { paint, matte, glow } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, at, rbox, F, upright, roomShell, haifaView, schoolClock, setClock, corkBoard, notice, kidArt, kidTable, kidChair,
  blockTower, toyTrain, kidPainting, ball, rockingHorse, cubbies, toyBox, bunting, plant, frieze, calendar,
  TEACHER, MANAGER, PARENT_A, PARENT_B, CHILD_A, CHILD_B,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const ROOM = {
  ...MOOD.ROOM, sunDir: dir(28, 48), sun: '#fff0d8', sunI: 2.3,
  top: '#d8c8a8', hor: '#f4e6cc', gnd: '#6a5a48', glow: 0.6, disc: 0, envI: 1.05,
  haze: '#efe0c4', hazeD: 0.005, charTint: '#fff8ec', charShadow: [0.74, 0.72, 0.78], bloom: 0.45, exposure: 0.86, sat: 1.12,
};
const BACK = -3;
const DOOR_X = -2.7;
export const BOARD = [-1.55, 1.3]; // x, y of the cork board's centre on the back wall
export const CLOCK = [0.15, 2.25];
const TABLE = [0.65, -1.35];
const SEAT_T = { at: [0.35, 0, -1.92], yaw: 0.12 }; // the teacher on a kid's chair behind the table, facing us
const SEAT_C = { at: [1.32, 0, -1.4], yaw: -1.45 }; // child A at the end of the table, facing her
const TRAIN = [2.35, -0.75];
const MGR_AT = [-0.85, 0, -2.45];
const HALL = [-4.0, 0, -3.95]; // out of sight in the hall behind the wall

export function buildRoom() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -4.2, x1: 4.2, back: BACK, front: 5.5, h: 3.0, wall: '#f3e4c2', dado: '#7fbca8', floor: '#d6dcc0', floor2: '#efd9a4', holes: [{ x: DOOR_X, w: 1.0, y0: 0, y1: 2.2, kind: 'door' }, { x: 2.65, w: 1.4, y0: 1.6, y1: 2.6, kind: 'window' }], view: haifaView(4), seed: 3 });
  g.add(room.g);
  // the hall behind the door: floor, walls, a lamp, coat pegs
  const hallM = paint('#e6d8b8', { roughness: 0.8 });
  g.add(M(new THREE.BoxGeometry(3.4, 0.02, 2.6), matte('#b9ae94', 0.7), { at: [-3.0, 0.0, -4.5], cast: false }));
  g.add(M(new THREE.BoxGeometry(3.4, 3.0, 0.1), hallM, { at: [-3.0, 1.5, -5.85] }), M(new THREE.BoxGeometry(0.1, 3.0, 2.8), hallM, { at: [-1.3, 1.5, -4.5] }), M(new THREE.BoxGeometry(3.4, 0.1, 2.8), hallM, { at: [-3.0, 3.0, -4.5] }));
  const hl = new THREE.PointLight('#ffe2b8', 2.2, 5, 2);
  hl.position.set(-2.7, 2.6, -4.6);
  g.add(hl, M(new THREE.SphereGeometry(0.1, 12, 8), glow('#ffe8c0', 1.6), { at: [-2.7, 2.85, -4.6], cast: false }));
  for (let i = 0; i < 4; i++) g.add(M(rbox(0.24, 0.4, 0.08, 0.06), paint(['#e04a3c', '#2f8fd0', '#f0b83a', '#3fae5a'][i]), { at: [-3.7 + i * 0.35, 1.2, -5.75] }));
  // the door leaf, swung wide into the hall
  const leaf = new THREE.Group();
  leaf.position.set(DOOR_X - 0.5, 0, BACK - 0.2);
  leaf.rotation.y = 1.45;
  leaf.add(M(rbox(0.06, 2.18, 1.0, 0.02), paint('#2f6fb0'), { at: [0, 1.09, -0.5] }), M(new THREE.SphereGeometry(0.035, 10, 8), F.wood('#c9a06a', 3), { at: [0.05, 1.0, -0.88] }));
  g.add(leaf);

  // ---- the back wall ----
  const board = corkBoard(1.0, 0.7);
  room.wall(BOARD[0], BOARD[1], board);
  const note = notice(0.3);
  const NOTE_AT = [BOARD[0] + board.userData.slot[0], BOARD[1] + board.userData.slot[1], BACK + board.userData.slot[2] + 0.004];
  note.position.set(...NOTE_AT);
  g.add(note);
  const clock = schoolClock({ r: 0.34 });
  room.wall(CLOCK[0], CLOCK[1], clock);
  room.wall(1.0, 1.72, calendar('1998', 'HAIFA', { hi: '#3f8a6a' }), 0.012);
  const cub = cubbies(5, 2);
  room.wall(2.55, 0, cub);
  room.wall(-0.55, 2.32, kidArt(0.42, 0.32, 11, '#e04a3c'), 0);
  room.wall(1.05, 2.42, kidArt(0.36, 0.28, 12, '#2f8fd0'), 0);
  room.wall(-0.55, 1.7, kidArt(0.32, 0.26, 13, '#3fae5a'), 0);
  const fz = frieze(3.2, 0.2);
  fz.position.set(-2.55, 2.75, BACK + 0.01);
  g.add(fz);
  const fz2 = frieze(2.4, 0.2);
  fz2.position.set(2.85, 2.78, BACK + 0.01);
  g.add(fz2);
  g.add(bunting([-4.15, 2.8, 0.6], [-1.0, 2.88, -2.95], 12, 0.25), bunting([4.15, 2.8, 0.6], [1.2, 2.88, -2.95], 12, 0.25));
  // side walls: a picture-book case on the left, a window seat of cushions, an easel on the right
  const bc = F.bookcase({ w: 1.3, h: 1.35, d: 0.32, shelves: 3, base: '#c9a06a', seed: 7 });
  bc.position.set(-4.02, 0, -1.0);
  bc.rotation.y = Math.PI / 2;
  g.add(bc);
  const easel = F.easel({ w: 0.8, h: 1.3, bottom: 0.5 });
  easel.position.set(3.45, 0, -0.75);
  easel.rotation.y = -0.6;
  g.add(easel);
  const art = kidPainting(0.6, 0.6, 31);
  art.position.set(0, 0.05, 0.02);
  easel.userData.board.add(art);
  g.add(at(plant(3, 1.1), 3.75, 0, 0.9), at(plant(5, 0.8, '#2f8fd0'), -3.75, 0, -2.6));
  g.add(at(F.wasteBasket({ color: '#e2622c', seed: 3 }), -3.7, 0, 0.9));
  for (const [x, z, c] of [[-3.3, -0.2, '#e04a3c'], [-2.85, 0.15, '#f0b83a']]) { // bean bags
    const bag = M(new THREE.SphereGeometry(0.3, 20, 14), paint(c, { roughness: 0.5 }), { at: [x, 0.16, z] });
    bag.scale.set(1, 0.55, 1);
    g.add(bag);
  }

  // ---- the floor: rug, table, toys ----
  g.add(at(F.rug(3.4, 2.4, { seed: 4, field: '#3f7fb0', border: '#f0b83a', cream: '#fbf3e0' }), 0.3, 0, -0.55));
  const table = kidTable({ w: 1.05, d: 0.66, h: 0.5, top: '#f0b83a' });
  g.add(at(table, TABLE[0], 0, TABLE[1]));
  g.add(at(kidChair('#2f8fd0'), SEAT_T.at[0], 0, SEAT_T.at[2] - 0.04, SEAT_T.yaw), at(kidChair('#e04a3c'), SEAT_C.at[0] + 0.04, 0, SEAT_C.at[2], SEAT_C.yaw), at(kidChair('#3fae5a'), 0.95, 0, -0.85, Math.PI - 0.2));
  g.add(at(blockTower(5, 5), TABLE[0] + 0.05, 0.5, TABLE[1] + 0.02), at(F.paperStack({ w: 0.24, d: 0.3, h: 0.02, seed: 4 }), TABLE[0] - 0.32, 0.5, TABLE[1] + 0.1, 0.3));
  for (let i = 0; i < 5; i++) g.add(M(rbox(0.012, 0.012, 0.14, 0.004), paint(['#e04a3c', '#2f8fd0', '#3fae5a', '#f0b83a', '#8a5aa0'][i]), { at: [TABLE[0] - 0.4 + i * 0.03, 0.51, TABLE[1] - 0.15], rot: [0, 0.2 * i, 0] })); // crayons
  g.add(at(toyTrain(2), TRAIN[0] - 0.2, 0, TRAIN[1] + 0.3, 0.35), at(ball('#e04a3c', 0.11), 1.9, 0, 0.35), at(ball('#2f8fd0', 0.08), -1.4, 0, 0.6));
  g.add(at(rockingHorse('#e2622c'), -3.1, 0, 1.1, 0.7), at(toyBox('#2f8fd0'), 1.95, 0, -1.95, -0.15));
  g.add(at(blockTower(9, 3), -0.9, 0, 0.2));

  // ---- the people ----
  const cast = makeCast(g);
  const teacher = cast.add('teacher', makeStickman(TEACHER), { at: [0.9, 0, -2.1], yaw: 0.3, face: 'calm' });
  const kidA = cast.add('kidA', makeStickman(CHILD_A), { at: [1.35, 0, -2.0], yaw: -0.2, face: 'happy' });
  const kidB = cast.add('kidB', makeStickman(CHILD_B), { at: [TRAIN[0], 0, TRAIN[1]], yaw: 0.5, face: 'happy' });
  const mgr = cast.add('manager', makeStickman(MANAGER), { at: MGR_AT, yaw: -0.5, face: 'calm' });
  const pA = cast.add('parentA', makeStickman(PARENT_A), { at: HALL, yaw: Math.PI / 2, face: 'worried' });
  const pB = cast.add('parentB', makeStickman(PARENT_B), { at: HALL, yaw: Math.PI / 2, face: 'worried' });
  const clockAt = [CLOCK[0], CLOCK[1], BACK + 0.1];
  const noteAt = [NOTE_AT[0], NOTE_AT[1], NOTE_AT[2]];

  // kid B plays with the train on the rug in every flight
  kidB.at(-10).kneel({ at: [TRAIN[0], 0, TRAIN[1]], yaw: -0.75 });
  kidB.at(-10).reach([TRAIN[0] - 0.3, 0.12, TRAIN[1] + 0.22], { hand: 'R', hold: Infinity });

  // s1 the hook (4:21, notice up): the teacher waits by the cubbies with kid A; parent A hurries in late
  teacher.at(0.25).lookAt(clockAt, { dur: 1.1 }).face('think');
  teacher.at(1.55).lookAt(pA, { dur: 1.6 }).face('calm');
  kidA.at(0.6).lookAt(pA, { dur: 2.6 });
  pA.at(0.0).walkTo([DOOR_X, 0, -3.9], { speed: 2.2 }).then.walkTo([-2.3, 0, -2.0], { speed: 2.2 }).then.walkTo([-0.9, 0, -1.6], { speed: 2.0, yaw: 0.9 });
  pA.at(2.4).wave({ hand: 'R', dur: 0.8 });

  // s3 before the study (4:12, no notice): the teacher sits at the little table with kid A and waits; nobody else
  teacher.at(CUT.s3 - 0.02).sit({ ...SEAT_T, seat: 0.33, feet: 0.62, blend: 0.01 }).face('calm');
  kidA.at(CUT.s3 - 0.02).sit({ ...SEAT_C, seat: 0.3, blend: 0.01 }).face('happy');
  pA.at(CUT.s3 - 0.02).stand({ at: HALL, yaw: Math.PI / 2 });
  teacher.at(CUT.s3 + 0.1).lookAt(kidA, { dur: W.late2 - CUT.s3 - 0.2 });
  teacher.at(W.late2 - 0.1).lookAt(clockAt, { dur: 0.9 }).face('think');
  teacher.at(W.stay - 0.2).lookAt(kidA, { dur: 20 }).face('happy');
  teacher.at(W.stay).reach([TABLE[0] - 0.05, 0.62, TABLE[1] + 0.02], { hand: 'L', hold: 1.0 });
  kidA.at(CUT.s3 + 0.2).reach([TABLE[0] + 0.12, 0.6, TABLE[1] + 0.05], { hand: 'R', hold: 1.4 });
  kidA.at(W.stay + 0.3).lookAt(teacher, { dur: 2 }).nod(2);

  // s5 the notice (4:03 to 4:22): the manager reads it, says nobody likes a fine, points to the door; then they come in late
  mgr.at(CUT.s5 - 0.02).stand({ at: MGR_AT, yaw: -0.45 }).face('calm');
  mgr.at(CUT.s5 + 0.1).lookAt(noteAt, { dur: W.looked + 0.9 - CUT.s5 });
  mgr.at(W.looked).tap(noteAt, [W.looked + 0.3, W.looked + 0.62], { hand: 'R' });
  mgr.at(W.said).lookAt([0.2, 1.5, 4], { dur: 3.3 }).face('smug').says(0.3);
  mgr.at(W.nobody - 0.1).says(1.0).handsOnHips({ dur: 1.4 });
  mgr.at(W.ought - 0.1).says(1.8);
  mgr.at(W.door - 0.6).point([DOOR_X, 1.1, BACK], { hand: 'R', hold: 1.0 }).lookAt([DOOR_X, 1.3, BACK], { dur: 0.9 });
  mgr.at(W.instead).lookAt(pB, { dur: 2.0 }).face('shock');
  mgr.at(W.more2 + 0.05).gasp(0.8);
  pA.at(CUT.s5 - 0.02).stand({ at: HALL, yaw: Math.PI / 2 }).face('worried');
  pB.at(W.door - 0.25).walkTo([DOOR_X, 0, -3.9], { speed: 2.3 }).then.walkTo([-2.2, 0, -1.7], { speed: 2.3, yaw: 0.7 });
  pA.at(W.door + 0.55).walkTo([DOOR_X - 0.05, 0, -3.9], { speed: 2.3 }).then.walkTo([-2.75, 0, -2.25], { speed: 2.3, yaw: 0.4 });
  pB.at(W.late3).lookAt(mgr, { dur: 1 });

  // s7 three months later (4:02): the manager walks over and takes the notice down, on schedule; she hopes for normal
  mgr.at(CUT.s7 - 0.02).stand({ at: [-0.3, 0, -2.62], yaw: -0.9 }).face('calm');
  pA.at(CUT.s7 - 0.02).stand({ at: HALL, yaw: Math.PI / 2 });
  pB.at(CUT.s7 - 0.02).stand({ at: HALL, yaw: Math.PI / 2 });
  const T_REACH = mgr.at(CUT.s7 + 0.3).walkTo([-0.72, 0, -2.42], { speed: 1.0, yaw: -0.55 }).then.t;
  const GRIP = { pos: [0, -0.18, 0.05], spin: upright(mgr.actor, [0.0, -0.06, 0.05], -0.15) };
  const T_TAKE = Math.max(T_REACH + 0.1, W.fines - 0.1);
  mgr.at(T_TAKE).pickUp(note, { hand: 'R', dur: 0.4, grip: GRIP, carry: [0.32, -0.12, 0.62] });
  mgr.at(T_TAKE - 0.5).lookAt(noteAt, { dur: 1.2 });
  mgr.at(W.manager2 - 0.2).turnTo(0.35, { dur: 0.5 }).face('happy');
  mgr.at(W.surely - 0.1).lookAt([0.4, 1.5, 4], { dur: 3 }).says(1.9);
  mgr.at(W.normal).nod(2);
  // between s5 and s7 the notice is back on the board; after s7 it stays off (it is not seen again here)
  cast.attach(note, -10, null, { place: NOTE_AT, stage: g });

  // dust under every footfall (a very light one: it is a tiled floor)
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.16, color: '#e8dcc4', life: 0.4, spread: 0.14, opacity: 0.18, seed: Math.round(e.t * 100) });

  // the clock: each flight is another time of day
  const clockMins = (t) => {
    if (t < CUT.s2) return 16 * 60 + 20.5 + (t - CUT.s1) * 0.3;
    if (t < CUT.s4) return 16 * 60 + 11.5 + (t - CUT.s3) * 0.3;
    if (t < CUT.s6) return 16 * 60 + 3 + (t - CUT.s5) * 2.0; // a fast clock: the minutes run on while the manager talks
    return 16 * 60 + 1.5 + (t - CUT.s7) * 0.3;
  };
  timed.push((t) => setClock(clock, clockMins(t), t));

  const shots = [
    // the hook: close on the notice, back and round to the door as a parent hurries in, up to the clock at 4:21
    { name: 'room: the fine notice, a late parent hurries in', from: CUT.s1, to: CUT.s2, in: 'cut', mood: ROOM, shadow: 9,
      T: [CUT.s1, W.fining + 0.2, W.more, CUT.s2],
      pos: [[-1.15, 1.42, -1.75], [-1.0, 1.5, -0.6], [-0.2, 1.75, 2.9], [0.15, 1.8, 3.8]],
      look: [[-1.53, 1.32, -2.96], [-1.45, 1.3, -2.8], [-0.7, 1.45, -2.3], [-0.45, 1.55, -2.2]],
      fov: [32, 32, 35, 36], focus: [1.3, 2.3, 5.4, 6.1], K: 55, band: 0.05 },
    // before the study: down from the clock at 4:12 to the teacher waiting at the little table with the child
    { name: 'room: 4:12, the teacher waits with a child', from: CUT.s3, to: CUT.s4, in: 'whip', dir: -1, mood: ROOM, shadow: 9,
      T: [CUT.s3, W.parent + 0.2, W.late2 + 0.4, W.stay, CUT.s4],
      pos: [[0.35, 2.05, -0.9], [0.5, 1.95, -0.1], [0.8, 1.7, 1.6], [0.9, 1.45, 2.6], [0.92, 1.42, 2.9]],
      look: [[0.15, 2.2, -2.9], [0.2, 2.0, -2.7], [0.6, 1.2, -2.0], [0.7, 0.84, -1.65], [0.7, 0.82, -1.65]],
      fov: [32, 32, 34, 36, 36], focus: [2.0, 2.7, 3.7, 4.2, 4.5], K: 55, band: 0.05 },
    // the notice up: its terms close, back to the manager's line, then the door as two parents come in late
    { name: 'room: AFTER 4:10, 10 SHEKELS; nobody likes a fine; more parents came late', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: ROOM, shadow: 9,
      T: [CUT.s5, W.shekels, W.manager + 0.3, W.nobody, W.door - 0.4, W.instead, CUT.s6],
      pos: [[-1.5, 1.32, -1.95], [-1.5, 1.3, -1.6], [-1.05, 1.5, 2.1], [-0.65, 1.58, 2.9], [-1.05, 1.62, 3.3], [-1.35, 1.66, 3.6], [-1.42, 1.68, 3.7]],
      look: [[-1.53, 1.3, -2.96], [-1.5, 1.3, -2.9], [-1.15, 1.2, -2.55], [-1.05, 1.15, -2.5], [-1.45, 1.12, -2.35], [-1.55, 1.1, -2.2], [-1.58, 1.1, -2.2]],
      fov: [32, 32, 34, 34, 36, 38, 38], focus: [1.01, 1.36, 4.7, 5.4, 5.7, 5.8, 5.9], K: [40, 40, 55, 55, 55, 55, 55], band: 0.1 },
    // three months later: the calendar and the clock, over to the manager taking the notice down, close on her hope
    { name: 'room: three months later, the notice comes down on schedule', from: CUT.s7, to: CUT.s8, in: 'flash', mood: ROOM, shadow: 9,
      T: [CUT.s7, W.fines, W.down + 0.3, W.surely, CUT.s8],
      pos: [[1.4, 2.0, 2.5], [0.4, 1.75, 2.6], [-0.2, 1.62, 2.8], [-0.35, 1.55, 3.0], [-0.4, 1.52, 2.7]],
      look: [[0.0, 1.55, -2.9], [-0.4, 1.4, -2.6], [-0.85, 1.2, -2.45], [-0.8, 1.15, -2.4], [-0.8, 1.15, -2.4]],
      fov: [36, 34, 33, 32, 31], focus: [4.4, 5.0, 5.4, 5.5, 5.2], K: 55, band: 0.05 },
  ];
  const labels = [
    ['FINE: 10 SHEKELS', { at: [BOARD[0], BOARD[1] + 0.42, BACK + 0.1], from: W.fining, to: W.more - 0.1, size: 0.05, rim: '#ff6b5a' }],
    ['MORE LATE PICKUPS', { at: [-1.0, 2.15, -2.0], from: W.more, to: CUT.s2 - 0.05, size: 0.048, icon: 'tri', rim: '#f6c35a' }],
    ['A PARENT IS LATE', { at: [CLOCK[0], CLOCK[1] - 0.5, BACK + 0.2], from: W.parent, to: W.stay - 0.1, size: 0.05, rim: '#f6c35a' }],
    ['A TEACHER STAYS', { at: [SEAT_T.at[0] + 0.4, 1.6, SEAT_T.at[2]], from: W.stay, to: CUT.s4 - 0.05, size: 0.05, rim: '#49d67c' }],
    ['AFTER 4:10', { at: [NOTE_AT[0], NOTE_AT[1] + 0.3, NOTE_AT[2]], from: W.tenPast, to: W.manager, size: 0.055, rim: '#f6c35a' }],
    ['10 SHEKELS', { at: [NOTE_AT[0], NOTE_AT[1] - 0.28, NOTE_AT[2]], from: W.shekels, to: W.manager + 0.2, size: 0.055, rim: '#ff6b5a' }],
    ['MORE PARENTS LATE', { at: [-1.9, 2.15, -2.1], from: W.more2, to: CUT.s6 - 0.05, size: 0.048, icon: 'tri', rim: '#f6c35a' }],
    ['3 MONTHS LATER', { at: [0.4, 2.3, -2.6], from: CUT.s7 + 0.1, to: W.fines, size: 0.055, rim: '#7fc4f0' }],
    ['FINE ENDS, AS PLANNED', { at: [-0.75, 2.05, -2.4], from: W.down, to: W.surely - 0.1, size: 0.046, rim: '#7fc4f0' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const inS5 = t >= CUT.s5 && t < CUT.s6, inS7 = t >= CUT.s7 && t < CUT.s8;
      mgr.actor.g.visible = inS5 || inS7;
      pA.actor.g.visible = t < CUT.s2 || inS5;
      pB.actor.g.visible = inS5;
      note.visible = !(t >= CUT.s3 && t < CUT.s4) && !(t >= CUT.s8);
      for (const f of timed) f(t);
      cast.update(t);
      dust.update(t);
    },
  };
}
