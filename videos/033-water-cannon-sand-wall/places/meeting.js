// 033 place: the MEETING ROOM. A planning room with the sand-table model of the canal on a big table.
// Three flights:
//   CUT.s1  the hook: Youssef raises a jug of water over the model wall; the others stare
//   CUT.s4  the meeting: he sets the jug down; the officer looks at the model, "That's a wall", "You want to use water?"
//   CUT.s7  memory: the camera down at the model's water line, the wall standing tall, the officer looking down at it
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { sandModel, jug, MODEL_SCALE } from '../props.js';
import { buildRoom, canalMapTex, waterIdeaDraw } from '../room.js';
import { OFFICER, KHAKI } from './canal.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const ROOM = sunAt(MOOD.ROOM, 35, 48);
const MEMORY = { ...sunAt(MOOD.ROOM, 20, 30), exposure: 0.98, sat: 1.02 };

export const YOUSSEF = { costume: { kind: 'uniform', cloth: '#9a8a5e', shirt: '#d8c79a', tie: '#4a3a22', ribbons: false }, hair: 'side', hairColor: '#2b2420', glasses: true, moustache: true };
const OFF2 = { costume: { kind: 'uniform', cloth: KHAKI, shirt: '#d8c79a', tie: '#5b4a2e', ribbons: false }, hat: 'peaked', hatOpt: { color: '#8a7448', band: '#4a3a22' }, glasses: true };
const OFF3 = { costume: { kind: 'uniform', cloth: '#a89060', shirt: '#d8c79a', tie: '#5b4a2e', ribbons: false }, hair: 'short', hairColor: '#3a2a20' };

const T0 = [0, 0, -0.6]; // the table's centre on the floor
export const TOP = 0.84; // table top
const MC = [T0[0], TOP + 0.04, T0[2]]; // the model's tray top
// a point on the model given in real canal metres (x along, z across, y up), as the room sees it
// the model is turned so its canal runs toward the camera: model +z (the west bank) is room -x, the wall is on the right
const mp = (x, y, z) => [MC[0] - z * MODEL_SCALE, MC[1] + 0.04 + y * MODEL_SCALE, MC[2] + x * MODEL_SCALE];

export function buildMeeting() {
  const g = new THREE.Group(), timed = [];
  const { g: room } = buildRoom({ x0: -4.2, x1: 4.2, zb: -3.0, zf: 6, h: 3.3, wall: '#dccba4' });
  g.add(room);

  // ---- the table and the model ----
  const tw = F.wood('#6a3c24', 31);
  const table = G(M(rbox(2.5, 0.07, 1.7, 0.02), tw, { at: [0, TOP - 0.035, 0] }), M(rbox(2.3, 0.12, 1.5, 0.02), F.wood('#5a321e', 32), { at: [0, TOP - 0.12, 0] }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) table.add(M(lathe([[0.05, 0], [0.04, 0.1], [0.055, 0.3], [0.035, 0.5], [0.045, TOP - 0.18], [0.05, TOP - 0.07]], 14), tw, { at: [sx * 1.1, 0, sz * 0.7] }));
  at(table, T0[0], 0, T0[2]);
  g.add(table);
  const model = sandModel({ len: 1.5, wid: 2.0, seed: 4 });
  at(model, MC[0], MC[1], MC[2], -Math.PI / 2);
  g.add(model);
  // on the table: tea glasses on saucers, papers, a pointer, a notebook, a pencil cup, a little SUEZ CANAL card
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#e9d9b0', roughness: 0.05, transmission: 0.0, transparent: true, opacity: 0.55, clearcoat: 1 });
  const tea = (x, z) => G(M(cyl(0.06, 0.01, 18), paint('#f4efe2'), { at: [0, 0.005, 0] }), M(cyl(0.03, 0.08, 14, 0.024), glassM, { at: [0, 0.05, 0] }), M(cyl(0.027, 0.04, 14, 0.023), matte('#8a3a1a', 0.3), { at: [0, 0.03, 0] }));
  for (const [x, z] of [[1.05, 0.55], [-1.12, 0.6], [1.12, -0.62], [-0.2, 0.74]]) g.add(at(tea(x, z), T0[0] + x, TOP, T0[2] + z));
  g.add(at(F.paperStack({ w: 0.3, d: 0.4, h: 0.03, seed: 3 }), T0[0] + 0.62, TOP, T0[2] + 0.7, 0.2), at(F.paperStack({ w: 0.3, d: 0.4, h: 0.02, seed: 4 }), T0[0] - 0.7, TOP, T0[2] - 0.72, -0.3));
  const ptr = F.pointer(0.7); ptr.rotation.set(0, 0.4, Math.PI / 2); g.add(at(ptr, T0[0] + 0.3, TOP + 0.012, T0[2] + 0.78)); ptr.rotation.set(Math.PI / 2, 0, 1.2);
  const card = M(new THREE.PlaneGeometry(0.34, 0.1), mapped(signTex(['SUEZ CANAL'], { w: 512, h: 150, bg: '#f4efe2', fg: '#2a2430' }), 0.7), { at: [0, 0.06, 0], cast: false });
  const cardG = G(card, M(rbox(0.36, 0.12, 0.012, 0.004), matte('#f4efe2', 0.7), { at: [0, 0.06, -0.008] }));
  cardG.rotation.x = -0.25;
  g.add(at(cardG, MC[0] + 0.55, TOP + 0.05, MC[2] + 0.66));

  // ---- the room ----
  g.add(at(F.rug(4.2, 3.0, { seed: 2, field: '#7a3530', border: '#27344f' }), T0[0], 0.004, T0[2]));
  // back wall: the map, the blackboard with the idea, a clock, framed photographs
  const map = F.framed(1.9, 1.25, (c, w, h) => c.drawImage(canalMapTex().image, 0, 0, w, h), { frame: F.WALNUT });
  g.add(at(map, -1.3, 1.95, -2.98));
  const bb = F.blackboard({ w: 1.7, h: 1.1, draw: waterIdeaDraw, seed: 3 });
  g.add(at(bb, 1.75, 1.75, -2.98));
  const clock = F.wallClock(0.22);
  g.add(at(clock, 0.35, 2.75, -2.98));
  clock.userData.hands.h.rotation.z = -2.1; clock.userData.hands.m.rotation.z = -4.4;
  const photo = (seed, draw) => F.framed(0.42, 0.32, draw, { seed });
  g.add(at(photo(5, (c, w, h) => { c.fillStyle = '#c9b892'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a6a54'; c.fillRect(0, h * 0.62, w, h * 0.38); c.fillStyle = '#5a4a3a'; c.fillRect(w * 0.1, h * 0.35, w * 0.8, h * 0.3); }), -3.3, 2.2, -2.98));
  g.add(at(photo(6, (c, w, h) => { c.fillStyle = '#b7c4c9'; c.fillRect(0, 0, w, h); c.fillStyle = '#6a7a6a'; c.beginPath(); c.moveTo(0, h); c.lineTo(w * 0.4, h * 0.4); c.lineTo(w, h); c.fill(); }), 3.3, 2.25, -2.98));
  // corners: filing cabinets, a bookcase, a coat stand, a desk with a lamp, a telephone, a typewriter and a fan
  g.add(at(F.filingCabinet({ color: '#5f6b56', seed: 2 }), -3.7, 0, -2.6), at(F.filingCabinet({ color: '#5f6b56', seed: 3, h: 1.1, drawers: 3 }), -3.1, 0, -2.6));
  const bc = F.bookcase({ w: 1.4, h: 2.2, seed: 4 });
  g.add(at(bc, -4.0, 0, 0.8, Math.PI / 2));
  g.add(at(F.coatStand({ coat: KHAKI, scarf: '#5b4a2e', hat: '#8a7448' }), 3.7, 0, -2.4));
  const desk = F.desk({ w: 1.6, d: 0.8, seed: 5 });
  g.add(at(desk, 3.3, 0, 0.6, -Math.PI / 2));
  const dt = desk.userData.top ?? 0.85;
  g.add(at(F.bankersLamp({ lit: true }), 3.45, dt, 0.25, -Math.PI / 2), at(F.telephone(), 3.3, dt, 1.05, -1.2), at(F.typewriter({ seed: 3 }), 3.25, dt, 0.6, -Math.PI / 2), at(F.deskFan({ color: '#3f5a4c' }), 3.5, dt, 1.3, -2.2));
  // chairs pushed back round the table, a waste basket, two pendants over the table, a ceiling fan
  for (const [x, z, ry] of [[-1.55, 0.95, 0.6], [1.55, 0.95, -0.5], [-1.7, -1.4, 2.5], [0.1, 1.25, 0.1]]) g.add(at(F.sideChair({ pad: '#5a3a2a' }), T0[0] + x, 0, T0[2] + z, ry));
  g.add(at(F.wasteBasket({ seed: 3 }), 2.6, 0, -2.6));
  for (const x of [-0.8, 0.8]) g.add(at(F.pendant({ drop: 0.9, r: 0.17 }), x, 3.3, T0[2]));
  const fan = new THREE.Group();
  fan.add(M(cyl(0.02, 0.4, 8), brass(0.3), { at: [0, -0.2, 0] }), M(cyl(0.12, 0.12, 18), paint('#3f5a4c'), { at: [0, -0.44, 0] }));
  const blades = new THREE.Group();
  for (let k = 0; k < 4; k++) blades.add(M(rbox(0.7, 0.012, 0.13, 0.005), F.wood('#7a4c2e', 70 + k), { at: [0.42 * Math.cos((k * Math.PI) / 2), 0, 0.42 * Math.sin((k * Math.PI) / 2)], rot: [0, -(k * Math.PI) / 2, 0.06] }));
  blades.position.y = -0.5;
  fan.add(blades);
  g.add(at(fan, 0, 3.3, 1.6));
  timed.push((t) => { blades.rotation.y = t * 3.2; });
  // a window with the blind down on the left wall, glowing with the afternoon
  const win = G(M(rbox(0.08, 1.6, 1.5, 0.02), F.wood('#e2d7bd', 80), { at: [0, 0, 0] }), M(new THREE.PlaneGeometry(1.32, 1.42), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#f4dfb0'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(160,120,70,0.5)'; c.lineWidth = 2; for (let y = 4; y < h; y += 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }), fog: false }), { at: [0.045, 0, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(at(win, -4.15, 1.75, -1.4));

  // ---- people ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const you = add('youssef', YOUSSEF, { at: [-1.55, 0, -0.5], yaw: 1.25, face: 'calm' });
  const off = add('officer', OFFICER, { at: [1.55, 0, -0.75], yaw: -1.25, face: 'calm' });
  const o2 = add('o2', OFF2, { at: [0.5, 0, -1.8], yaw: -0.15, face: 'calm' });
  const o3 = add('o3', OFF3, { at: [-0.45, 0, -1.8], yaw: 0.15, face: 'calm' });
  const j = jug();
  g.add(j);
  cast.attach(j, -10, you.actor.sockets.handR, { pos: [0.0, -0.06, 0.05], rot: [0, -0.4, 0] });
  you.at(-10).carry({ hand: 'R', carry: [0.4, -0.3, 0.5] });
  const WALL_M = mp(-3, 6, -6); // the model wall's crest, near Youssef
  // hook: up goes the jug, over the model wall
  you.at(0.35).reach([-0.98, 1.15, -0.2], { hand: 'R', hold: 2.6 }).lookAt(WALL_M, { dur: 2.6 }).face('smug');
  you.at(1.6).lookAt([0.4, 1.4, 3], { dur: 1.4 });
  off.at(-1).lookAt(j, { dur: 3.6 });
  off.at(0.9).face('wide');
  o2.at(-1).lookAt(j).face('wide', 3);
  o3.at(-1).lookAt(j).face('wide', 3);
  // the meeting: he sets the jug down beside the model and shows the wall; the officer looks, says it is a wall
  you.at(CUT.s4 - 0.3).reach([-0.98, 1.15, -0.2], { hand: 'R', hold: 0.5 });
  you.at(W.brought - 0.05).putDown(j, [-0.95, TOP, 0.18], { hand: 'R' }).lookAt(WALL_M, { dur: 1.2 });
  you.at(W.meeting - 0.3).point(WALL_M, { hand: 'L', hold: 1.4 }).face('calm');
  you.at(W.canal + 0.1).lookAt(off, { dur: 4.5 });
  off.at(CUT.s4 - 1).lookAt(you);
  off.at(W.looked2 - 0.1).lookAt(mp(1, 5, -6), { dur: 1.2 });
  off.at(W.thats - 0.15).point(mp(2, 6, -5), { hand: 'L', hold: 1.2 }).face('stern').lookAt([0.6, 1.5, 3], { dur: 1.2 });
  off.at(W.thats).says(1.2);
  off.at(W.you - 0.1).lookAt(you, { dur: 1.4 }).point([-0.95, TOP + 0.15, 0.18], { hand: 'R', hold: 1.2 }).laugh(1.3);
  off.at(W.you).says(1.2);
  o2.at(CUT.s4 - 1).lookAt(you).face('calm');
  o2.at(W.thats + 0.2).lookAt(off, { dur: 2 }).nod(2);
  o3.at(CUT.s4 - 1).lookAt(mp(0, 5, -4)).face('think');
  o3.at(W.water2 - 0.2).lookAt(you, { dur: 1.2 }).face('wide');
  // memory: the officer alone at the model, looking down at its wall
  off.at(CUT.s7 - 0.5).lookAt(mp(1, 9, -7), { dur: 3.2, eyes: 1 }).face('think');

  // ---- flights ----
  const shots = [
    { name: 'meeting: the jug over the model wall', from: CUT.s1, to: CUT.s2, in: 'cut', mood: ROOM, shadow: 9,
      T: [CUT.s1, W.water + 0.2, W.fortress, CUT.s2],
      pos: [[0.9, 2.7, 5.6], [0.5, 2.55, 5.0], [0.1, 2.35, 4.3], [0.0, 2.3, 4.1]],
      look: [[-0.6, 1.3, -0.8], [-0.8, 1.35, -0.7], [-0.9, 1.35, -0.6], [-0.9, 1.35, -0.6]],
      fov: [34, 32, 30, 30], focus: [7.0, 6.4, 5.6, 5.4], K: 70, band: 0.05 },
    { name: 'meeting: "That\'s a wall. You want to use water?"', from: CUT.s4, to: CUT.s5, in: 'whip', dir: -1, mood: ROOM, shadow: 9,
      T: [CUT.s4, W.meeting, W.officer, W.thats, W.you, CUT.s5],
      pos: [[-2.4, 2.7, 5.6], [-1.4, 2.5, 5.3], [0.6, 2.35, 4.9], [1.0, 2.2, 4.3], [0.6, 2.4, 5.6], [0.55, 2.4, 5.8]],
      look: [[-0.2, 1.2, -1.0], [-0.2, 1.2, -1.0], [0.8, 1.3, -0.9], [1.1, 1.35, -0.8], [0.45, 1.25, -0.5], [0.4, 1.25, -0.5]],
      fov: [38, 36, 34, 30, 36, 36], focus: [7.4, 6.9, 6.3, 5.8, 6.4, 6.5], K: 70, band: 0.05 },
    { name: 'meeting (memory): the model wall standing tall', from: CUT.s7, to: CUT.s8, in: 'whip', dir: 1, mood: MEMORY, shadow: 6,
      T: [CUT.s7, W.standing, W.model2, CUT.s8],
      pos: [[-0.75, 1.62, 0.35], [-0.55, 1.4, 0.1], mp(9, 3, 12), mp(8, 1.6, 10)],
      look: [[1.25, 1.25, -0.74], [1.0, 1.2, -0.72], mp(-1, 7, -8), mp(-1, 8, -8)],
      fov: [36, 38, 44, 46], focus: [2.2, 1.9, 0.75, 0.6], K: [45, 45, 40, 40], band: 0.1 },
  ];
  return {
    g, cast, shots,
    update(t) {
      const memory = t >= CUT.s7 - 0.5;
      for (const r of cast.roles) r.actor.g.visible = r.name === 'officer' || !memory;
      j.visible = !memory;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
