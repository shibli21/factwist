// 043 place: THE PLAYROOM of a day-care centre in Haifa, 1998 (one room standing for the centres). Warm and bright:
// the red schoolhouse clock (the hero), the cork board by the door where the fine notice hangs, cubbies and coats,
// a little table with blocks, the rug with a toy train. Four flights and the loop, each at another time of day or year:
//   s1 (CUT.s1)   the hook: close on the notice, back to the door banging open at 4:21 as a late parent hurries in
//   s3 (CUT.s3)   before the study: 4:12, no notice; the teacher waits at the little table with a child
//   s5 (CUT.s5)   the notice's terms; the manager taps it and says her line; the clock passes 4:10 and the door bangs open
//   s7 (CUT.s7)   three months later: she takes the notice down, on schedule, smiles at the empty board; the door bangs open
//   back (CUT.back) the loop: the last line cuts back to the notice and flies into flight 1's first pose; the place plays
//                 at t - CUT.end, its state just before frame 0 (door shut, notice up, 4:20)
// Local space: floor y = 0, back wall z = -3 (door at x = -2.7, cork board, clock, cubbies), cameras at +z.
// Staged for the tall frame: door, board and clock sit side by side in 3.2 m of wall, so one pull-back holds all three.
// The children are always safe and happy: they play while the teacher waits with them.
import * as THREE from 'three';
import { paint, matte, glow } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import {
  M, at, rbox, F, sm, seg, upright, roomShell, haifaView, schoolClock, setClock, corkBoard, notice, kidArt, kidTable, kidChair,
  blockTower, toyTrain, kidPainting, ball, rockingHorse, cubbies, toyBox, bunting, plant, frieze, calendar,
  TEACHER, MANAGER, PARENT_A, PARENT_B, CHILD_A,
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
export const CLOCK = [-0.35, 2.38];
const TABLE = [0.45, -1.35];
const SEAT_T = { at: [0.15, 0, -1.92], yaw: 0.12 }; // the teacher on a kid's chair behind the table, facing us
const SEAT_C = { at: [1.12, 0, -1.4], yaw: -1.45 }; // child A at the end of the table, facing her
const TRAIN = [2.35, -0.75];
const MGR_AT = [-0.98, 0, -2.6], MGR_YAW = -0.45; // beside the board, turned to the lens: she presents the notice, never her back
const HALL = [-4.0, 0, -3.95]; // out of sight in the hall behind the wall
const WIDE = [-1.6, 1.42, 4.4], WIDE_LOOK = [-1.6, 1.2, -3.0]; // the wide that holds door, board and clock
// the door bangs open into the room: [when, how long it stays open]
const BANGS = [[2.72, 3.0], [W.door - 0.04, 0.3], [W.open + 0.05, 1.2], [W.they - 0.06, 1.2]];
const doorOpen = (t) => {
  let u = 0;
  for (const [t0, hold] of BANGS) {
    const d = t - t0;
    if (d <= 0) continue;
    const k = d < 0.16 ? 1 - (1 - d / 0.16) ** 3 : d < 0.16 + hold ? 1 + 0.07 * Math.exp(-(d - 0.16) * 9) * Math.cos((d - 0.16) * 28) : 1 - sm(seg(d, 0.16 + hold, 0.66 + hold));
    u = Math.max(u, k);
  }
  return u;
};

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
  g.add(M(new THREE.BoxGeometry(1.0, 0.02, 0.3), F.wood('#b98a58', 6), { at: [DOOR_X, 0.0, BACK - 0.1], cast: false })); // the threshold
  // the door leaf: hinged on the right, shut until a late parent bangs it open into the room (doorOpen)
  const leaf = new THREE.Group();
  leaf.position.set(DOOR_X + 0.5, 0, BACK - 0.04);
  const blue = paint('#2f6fb0'), blue2 = paint('#3f82c4');
  leaf.add(M(rbox(1.0, 2.18, 0.06, 0.02), blue, { at: [-0.5, 1.09, 0] }));
  for (const y of [0.62, 1.58]) leaf.add(M(rbox(0.72, 0.72, 0.02, 0.02), blue2, { at: [-0.5, y, 0.035] }));
  leaf.add(M(rbox(0.9, 0.16, 0.012, 0.01), F.wood('#c9a06a', 4), { at: [-0.5, 0.12, 0.036] }));
  for (const z of [0.07, -0.07]) leaf.add(M(new THREE.SphereGeometry(0.045, 12, 10), F.wood('#c9a06a', 3), { at: [-0.9, 1.02, z] }));
  g.add(leaf);
  timed.push((t) => { leaf.rotation.y = (Math.PI / 2) * 0.98 * doorOpen(t); });

  // ---- the back wall ----
  const board = corkBoard(1.0, 0.7);
  room.wall(BOARD[0], BOARD[1], board);
  const note = notice(0.3);
  const NOTE_AT = [BOARD[0] + board.userData.slot[0], BOARD[1] + board.userData.slot[1], BACK + board.userData.slot[2] + 0.004];
  note.position.set(...NOTE_AT);
  g.add(note);
  const clock = schoolClock({ r: 0.34 });
  room.wall(CLOCK[0], CLOCK[1], clock);
  room.wall(1.05, 1.72, calendar('1998', 'HAIFA', { hi: '#3f8a6a' }), 0.012);
  const cub = cubbies(5, 2);
  room.wall(2.55, 0, cub);
  room.wall(0.4, 2.32, kidArt(0.42, 0.32, 11, '#e04a3c'), 0);
  room.wall(1.05, 2.42, kidArt(0.36, 0.28, 12, '#2f8fd0'), 0);
  room.wall(0.4, 1.72, kidArt(0.32, 0.26, 13, '#3fae5a'), 0);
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
  g.add(at(kidChair('#2f8fd0'), SEAT_T.at[0], 0, SEAT_T.at[2] - 0.04, SEAT_T.yaw), at(kidChair('#e04a3c'), SEAT_C.at[0] + 0.04, 0, SEAT_C.at[2], SEAT_C.yaw), at(kidChair('#3fae5a'), 0.75, 0, -0.85, Math.PI - 0.2));
  g.add(at(blockTower(5, 5), TABLE[0] + 0.05, 0.5, TABLE[1] + 0.02), at(F.paperStack({ w: 0.24, d: 0.3, h: 0.02, seed: 4 }), TABLE[0] - 0.32, 0.5, TABLE[1] + 0.1, 0.3));
  for (let i = 0; i < 5; i++) g.add(M(rbox(0.012, 0.012, 0.14, 0.004), paint(['#e04a3c', '#2f8fd0', '#3fae5a', '#f0b83a', '#8a5aa0'][i]), { at: [TABLE[0] - 0.4 + i * 0.03, 0.51, TABLE[1] - 0.15], rot: [0, 0.2 * i, 0] })); // crayons
  g.add(at(toyTrain(2), TRAIN[0] - 0.2, 0, TRAIN[1] + 0.3, 0.35), at(ball('#e04a3c', 0.11), 1.9, 0, 0.35), at(ball('#2f8fd0', 0.08), -1.4, 0, 0.6));
  g.add(at(rockingHorse('#e2622c'), -3.1, 0, 1.1, 0.7), at(toyBox('#2f8fd0'), 1.95, 0, -1.95, -0.15));
  g.add(at(blockTower(9, 3), -0.9, 0, 0.2));

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  const teacher = cast.add('teacher', makeStickman(TEACHER), { at: [-1.02, 0, -2.3], yaw: 0.2, face: 'calm' });
  const kidA = cast.add('kidA', makeStickman(CHILD_A), { at: [-0.56, 0, -2.0], yaw: 0.1, face: 'happy' });
  const mgr = cast.add('manager', makeStickman(MANAGER), { at: MGR_AT, yaw: -0.5, face: 'calm' });
  const pA = cast.add('parentA', makeStickman(PARENT_A), { at: HALL, yaw: Math.PI / 2, face: 'worried' });
  const pB = cast.add('parentB', makeStickman(PARENT_B), { at: HALL, yaw: Math.PI / 2, face: 'worried' });
  const clockAt = [CLOCK[0], CLOCK[1], BACK + 0.1];
  const noteAt = [NOTE_AT[0], NOTE_AT[1], NOTE_AT[2]];
  const US = [-1.3, 1.5, 4.4]; // toward the lens
  const INTO = [DOOR_X, 0, -3.75]; // the hall side of the doorway
  // glances that keep a face within about 40 degrees of the lens (a head turned to the wall reads as its back)
  const TO_BOARD = [MGR_AT[0] - 1.25, 1.3, MGR_AT[2] + 1.1], UP_RIGHT = [MGR_AT[0] + 1.0, 2.7, MGR_AT[2] + 1.5], TO_DOOR = [-2.45, 1.4, -1.0];

  // s1 the hook (4:21, notice up): the teacher and kid A wait under the clock; on "So" the door bangs open and parent A hurries in
  teacher.at(0.6).lookAt(TO_DOOR, { dur: 2.0 });
  teacher.at(2.8).lookAt(pA, { dur: 1.4 }).face('calm');
  kidA.at(2.78).lookAt(TO_DOOR, { dur: 1.5 }).face('surprised');
  kidA.at(3.25).wave({ hand: 'R', dur: 0.9 }).face('happy');
  pA.at(2.25).walkTo(INTO, { speed: 2.4 }).then.walkTo([-2.6, 0, -1.75], { speed: 2.4, yaw: 0.5 });

  // s3 before the study (4:12, no notice): the teacher sits at the little table with kid A and waits; nobody else
  teacher.at(CUT.s3 - 0.02).sit({ ...SEAT_T, seat: 0.33, feet: 0.62, blend: 0.01 }).face('calm');
  kidA.at(CUT.s3 - 0.02).sit({ ...SEAT_C, seat: 0.3, blend: 0.01 }).face('happy');
  pA.at(CUT.s3 - 0.02).stand({ at: HALL, yaw: Math.PI / 2 });
  teacher.at(CUT.s3 + 0.05).lookAt(kidA, { dur: W.ranLate - CUT.s3 - 0.15 });
  teacher.at(W.ranLate - 0.1).lookAt(clockAt, { dur: 0.8 }).face('think');
  teacher.at(W.wait - 0.25).lookAt(kidA, { dur: 20 }).face('happy');
  teacher.at(W.wait - 0.1).reach([TABLE[0] - 0.05, 0.62, TABLE[1] + 0.02], { hand: 'L', hold: 1.0 });
  kidA.at(CUT.s3 + 0.15).reach([TABLE[0] + 0.3, 0.6, TABLE[1] + 0.02], { hand: 'R', hold: 1.4 });
  kidA.at(W.wait + 0.1).lookAt(teacher, { dur: 2 }).nod(2);

  // s5 the notice (4:05, then the minutes run past 4:10): she taps it, says nobody likes paying a fine; then they come in late
  mgr.at(CUT.s5 - 0.02).stand({ at: MGR_AT, yaw: MGR_YAW }).face('calm');
  mgr.at(CUT.s5 + 0.1).lookAt(TO_BOARD, { dur: W.tapped - CUT.s5 });
  mgr.at(W.tapped - 0.3).tap(noteAt, [W.tapped + 0.1, W.notice2 + 0.08], { hand: 'R' });
  mgr.at(W.tapped).lookAt(US, { dur: 0.9 }).face('happy');
  mgr.at(W.nobody - 0.5).turnTo(-0.15, { dur: 0.4 });
  mgr.at(W.nobody - 0.3).lookAt(US, { dur: 2.7 }).face('smug');
  mgr.at(W.nobody - 0.05).says(1.15).handsOnHips({ dur: 2.3 });
  mgr.at(W.theyll - 0.05).says(0.8);
  mgr.at(W.clock - 0.1).lookAt(UP_RIGHT, { dur: 1.6 }).face('think');
  mgr.at(W.door - 0.02).lookAt(TO_DOOR, { dur: 1.4 }).face('shock');
  mgr.at(W.door + 0.12).gasp(0.8);
  pA.at(CUT.s5 - 0.02).stand({ at: HALL, yaw: Math.PI / 2 }).face('worried');
  // the first is well into the room, clear of the doorway, before the second bursts in
  pB.at(W.door - 0.66).walkTo(INTO, { speed: 2.8 }).then.walkTo([-2.75, 0, -2.0], { speed: 2.8 }).then.walkTo([-1.85, 0, -1.0], { speed: 2.8, yaw: 0.5 });
  pA.at(W.open - 0.66).walkTo(INTO, { speed: 2.4 }).then.walkTo([-2.78, 0, -2.05], { speed: 2.4, yaw: 0.5 });

  // s7 three months later (4:17): she takes the notice down, on schedule, smiles at the empty board, says her line; then the door
  mgr.at(CUT.s7 - 0.02).stand({ at: [-0.45, 0, -2.6], yaw: MGR_YAW }).face('calm');
  pA.at(CUT.s7 - 0.02).stand({ at: HALL, yaw: Math.PI / 2 });
  pB.at(CUT.s7 - 0.02).stand({ at: HALL, yaw: Math.PI / 2 }).face('worried');
  const T_REACH = mgr.at(CUT.s7 + 0.3).walkTo(MGR_AT, { speed: 1.0, yaw: MGR_YAW }).then.t;
  const GRIP = { pos: [0.12, -0.2, 0.04], spin: upright(mgr.actor, [0.12, -0.2, 0.04], -0.15) }; // held by its top corner
  const T_TAKE = Math.max(T_REACH + 0.1, W.dropped - 0.25);
  // carried low at her side, below the caption zone
  mgr.at(T_TAKE).pickUp(note, { hand: 'R', dur: 0.4, grip: GRIP, carry: [0.4, -0.52, 0.28] });
  mgr.at(CUT.s7 + 0.1).lookAt(TO_BOARD, { dur: W.planned - CUT.s7 });
  // she steps clear of the board, so the empty spot shows beside her, and smiles at it
  const CLEAR = [-0.66, 0, -2.55], TO_SPOT = [CLEAR[0] - 1.1, 1.3, CLEAR[2] + 0.85];
  mgr.at(W.planned - 0.1).walkTo(CLEAR, { speed: 0.9, yaw: MGR_YAW });
  mgr.at(W.manager2 - 0.15).lookAt(TO_SPOT, { dur: 1.6 }).face('happy');
  mgr.at(W.now - 0.5).turnTo(-0.15, { dur: 0.4 });
  mgr.at(W.now - 0.05).lookAt(US, { dur: 1.3 }).says(1.1);
  mgr.at(W.normal).nod(1);
  pB.at(W.they - 0.8).walkTo(INTO, { speed: 2.4 }).then.walkTo([-2.7, 0, -1.9], { speed: 2.4, yaw: 0.7 });
  mgr.at(W.they + 0.02).lookAt(TO_DOOR, { dur: 1.2 }).face('shock');
  // the notice hangs on the board until she takes it down in s7 (hidden in s3, before the study, and after s7)
  cast.attach(note, -10, null, { place: NOTE_AT, stage: g });

  const patch = M(new THREE.PlaneGeometry(0.3, 0.4), matte('#d9b07a', 0.9), { at: [NOTE_AT[0], NOTE_AT[1], NOTE_AT[2] - 0.003], cast: false });
  g.add(patch);
  for (const sx of [-1, 1]) patch.add(at(F.pin('#2f5d8a'), sx * 0.126, 0.18, 0.004)); // its two pins stay in the board
  timed.push((t) => { patch.visible = t >= T_TAKE + 0.2 && t < CUT.s8; });

  // dust under every footfall (a very light one: it is a tiled floor)
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.16, color: '#e8dcc4', life: 0.4, spread: 0.14, opacity: 0.18, seed: Math.round(e.t * 100) });

  for (const [t0] of BANGS) dust.burst(t0 + 0.15, [DOOR_X + 0.5, 0.06, BACK + 0.95], { count: 5, size: 0.22, color: '#e8dcc4', life: 0.5, spread: 0.2, opacity: 0.22, seed: Math.round(t0 * 100) });
  timed.push((t) => {
    let z = 0;
    for (const [t0] of BANGS) { const d = t - t0 - 0.16; if (d > 0 && d < 1) z += 0.022 * Math.exp(-d * 7) * Math.sin(d * 24); }
    clock.rotation.z = z;
  });

  // the clock: each flight is another time of day (t < 0 is the loop shot, running on into frame 0)
  const clockMins = (t) => {
    if (t < CUT.s2) return 16 * 60 + 20.5 + (t - CUT.s1) * 0.3;
    if (t < CUT.s4) return 16 * 60 + 11.5 + (t - CUT.s3) * 0.3;
    if (t < CUT.s6) return 16 * 60 + 5 + (Math.min(t, W.but) - CUT.s5) * 0.3 + 15.6 * sm(seg(t, W.but, CUT.s6 + 0.4)); // the minutes run on past 4:10
    return 16 * 60 + 17 + (t - CUT.s7) * 0.3;
  };
  timed.push((t) => setClock(clock, clockMins(t), t));

  const shots = [
    // the hook: close on the notice, then straight back to the wide as the door bangs open under the clock at 4:21
    { name: 'room: the fine notice; the door bangs open, a late parent hurries in', from: CUT.s1, to: CUT.s2, in: 'cut', mood: ROOM, shadow: 9, pace: 'push',
      T: [CUT.s1, W.fining + 0.2, W.more - 0.05, W.cameLate, CUT.s2],
      pos: [[-1.5, 1.3, -1.85], [-1.51, 1.31, -1.5], [WIDE[0], WIDE[1], 3.95], [WIDE[0], WIDE[1], 4.3], WIDE],
      look: [[-1.53, 1.24, -2.96], [-1.53, 1.24, -2.96], WIDE_LOOK, WIDE_LOOK, WIDE_LOOK],
      fov: [32, 32, 46, 46, 46], focus: [1.1, 1.45, 7.0, 7.3, 7.4], K: [45, 45, 55, 55, 55], band: 0.06 },
    // before the study: the clock at 4:12 over the teacher waiting at the little table with the child; a slow push in
    { name: 'room: 4:12, the teacher waits with a child', from: CUT.s3, to: CUT.s4, in: 'cut', mood: ROOM, shadow: 9, pace: 'push',
      T: [CUT.s3, W.teacher, CUT.s4],
      pos: [[0.3, 1.5, 3.9], [0.32, 1.5, 3.3], [0.33, 1.5, 3.1]],
      look: [[0.25, 1.25, -3.0], [0.27, 1.2, -3.0], [0.27, 1.2, -3.0]],
      fov: 40, focus: [5.9, 5.3, 5.1], K: 55, band: 0.06 },
    // the notice's terms close, back to the manager's tap and her line, then back to the wide: the clock runs, the door bangs
    { name: 'room: AFTER 4:10, 10 SHEKELS; nobody likes paying a fine; the door kept banging open', from: CUT.s5, to: CUT.s6, in: 'cut', mood: ROOM, shadow: 9, pace: 'push',
      T: [CUT.s5, W.pay, W.manager + 0.25, W.theyll, W.tenPast2 + 0.3, W.door, CUT.s6],
      pos: [[-1.5, 1.3, -1.85], [-1.5, 1.3, -1.7], [-1.2, 1.42, 0.55], [-1.2, 1.42, 0.35], [-1.55, 1.42, 3.9], [WIDE[0], WIDE[1], 4.3], WIDE],
      look: [[-1.53, 1.26, -2.96], [-1.53, 1.26, -2.96], [-1.2, 1.3, -2.8], [-1.2, 1.3, -2.8], WIDE_LOOK, WIDE_LOOK, WIDE_LOOK],
      fov: [32, 32, 40, 40, 46, 46, 46], focus: [1.1, 1.25, 3.0, 2.8, 6.9, 7.3, 7.4], K: [45, 45, 55, 55, 55, 55, 55], band: 0.08 },
    // three months later: in on her taking the notice down and smiling at the empty board, then back as the door bangs open
    { name: 'room: three months later, the notice comes down on schedule; they did not go back to normal', from: CUT.s7, to: CUT.s8, in: 'flash', mood: ROOM, shadow: 9, pace: 'push',
      T: [CUT.s7, W.dropped, W.empty, W.normal, W.didnt + 0.2, CUT.s8],
      pos: [[-1.25, 1.45, 2.3], [-1.12, 1.42, 0.8], [-1.02, 1.42, 0.6], [-1.02, 1.42, 0.48], [WIDE[0], WIDE[1], 4.25], WIDE],
      look: [[-1.2, 1.3, -3.0], [-1.12, 1.3, -2.8], [-1.02, 1.3, -2.8], [-1.02, 1.3, -2.8], WIDE_LOOK, WIDE_LOOK],
      fov: [40, 41, 42, 42, 46, 46], focus: [4.9, 3.4, 3.1, 3.0, 7.2, 7.4], K: 55, band: 0.08 },
  ];
  // the loop: the last line cuts back to the notice and flies into flight 1's first pose (frame 0)
  const back = loopBack(shots[0], CUT.back, CUT.end - 1 / 30, { lead: 0.7, name: 'loop: back to the fine notice, frame 0' });
  back.focus = [0.86, 1.1]; // sharp on the notice the whole way in
  shots.push(back);
  const DOOR_PILL = [DOOR_X, 2.5, BACK + 0.12];
  const labels = [
    ['FINE: 10 SHEKELS', { at: [NOTE_AT[0], NOTE_AT[1] + 0.26, NOTE_AT[2]], from: W.fining, to: W.lateParents + 0.12, size: 0.05, rim: '#ff6b5a' }],
    ['MORE LATE PICKUPS', { at: DOOR_PILL, from: W.more, to: CUT.s2 - 0.05, size: 0.048, icon: 'tri', rim: '#f6c35a' }],
    ['A PARENT IS LATE', { at: [CLOCK[0] + 0.1, CLOCK[1] - 1.22, BACK + 0.2], from: W.parent, to: W.teacher - 0.05, size: 0.05, rim: '#f6c35a' }],
    ['A TEACHER WAITS', { at: [SEAT_T.at[0] + 0.3, 1.78, SEAT_T.at[2]], from: W.teacher, to: CUT.s4 - 0.05, size: 0.05, rim: '#49d67c' }],
    ['AFTER 4:10', { at: [NOTE_AT[0], NOTE_AT[1] + 0.27, NOTE_AT[2]], from: W.tenPast, to: W.manager, size: 0.055, rim: '#f6c35a' }],
    ['10 SHEKELS', { at: [NOTE_AT[0], NOTE_AT[1] - 0.27, NOTE_AT[2]], from: W.shekels, to: W.manager, size: 0.055, rim: '#ff6b5a' }],
    ['PAST 4:10', { at: [CLOCK[0] - 0.8, CLOCK[1] + 0.15, BACK + 0.12], from: W.tenPast2, to: W.door, size: 0.05, rim: '#ff6b5a' }],
    ['MORE LATE PICKUPS', { at: DOOR_PILL, from: W.door + 0.1, to: CUT.s6 - 0.05, size: 0.048, icon: 'tri', rim: '#f6c35a' }],
    ['3 MONTHS LATER', { at: [CLOCK[0] - 0.8, CLOCK[1] + 0.15, BACK + 0.12], from: CUT.s7 + 0.1, to: W.fine3, size: 0.055, rim: '#7fc4f0' }],
    ['FINE ENDS, AS PLANNED', { at: [NOTE_AT[0] + 0.1, 2.0, BACK + 0.12], from: W.dropped + 0.25, to: W.manager2 + 0.3, size: 0.046, rim: '#7fc4f0' }],
    ['STILL LATE', { at: DOOR_PILL, from: W.didnt, to: CUT.s8 - 0.03, size: 0.055, icon: 'tri', rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - CUT.end : gt; // the loop shot shows this place just before frame 0
      const inS5 = t >= CUT.s5 && t < CUT.s6, inS7 = t >= CUT.s7 && t < CUT.s8;
      mgr.actor.g.visible = inS5 || inS7;
      pA.actor.g.visible = t < CUT.s2 || inS5;
      pB.actor.g.visible = inS5 || inS7;
      note.visible = !(t >= CUT.s3 && t < CUT.s4) && !(t >= CUT.s8);
      for (const f of timed) f(t);
      cast.update(t);
      dust.update(t);
    },
  };
}
