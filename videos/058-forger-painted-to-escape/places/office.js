// 058 place: THE INTERROGATION ROOM, 1945. A cold grey police room. One flight (CUT.s3 to CUT.s4), staged in depth for
// the tall frame: the table nearest us, Han seated behind it facing us, the officer standing at his shoulder, also
// toward us, so both faces show without a turn:
//   "treason"            the officer slams the file shut on the table
//   "death penalty"      in on Han's worried face
//   "confessed"          he stands; "I painted the picture!" with a hand on his chest
//   "laughed", "You?"    the officer laughs and points at him; "a Vermeer" he taps the photo of the picture
// Local space: floor y = 0, back wall z = BACK, cameras at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import { placeOn } from '@kit/toy/anchors.js';
import {
  M, G, at, rbox, cyl, F, paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, signTex, rng, TAU, seg, sm, lerp,
  HAN, OFFICER, GUARD, roomShell, drawWindowGirl,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const COLD = {
  ...MOOD.OVERCAST, sunDir: dir(-40, 45), sun: '#e8eef4', sunI: 1.9, top: '#8a96a0', hor: '#c4ccd0', gnd: '#4a5052', envI: 1.15,
  haze: '#a8b0b4', hazeD: 0.004, charTint: '#f2f6f8', charShadow: [0.66, 0.7, 0.78], bloom: 0.4, exposure: 1.02, sat: 1.04,
};
const BACK = -3.0;
const TABLE = [0, 0, -0.25];
const HAN_SEAT = [0, 0, -0.95];
const OFF = [0.64, 0, -1.0], OFF_YAW = -0.32;
const FILE = [0.42, 0, -0.45];

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -3.2, x1: 3.2, back: BACK, front: 5, h: 3.3, wall: '#a9b4a8', dado: '#4a5a52', floor: '#6a5a4a', windows: [{ x: -1.7, w: 1.2, y0: 1.2, y1: 2.6 }], view: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c8d4dc'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a5a4a'; c.fillRect(0, h * 0.4, w * 0.45, h * 0.6); c.fillStyle = '#6a4a3e'; c.fillRect(w * 0.55, h * 0.3, w * 0.45, h * 0.7); }), ceiling: '#d8dcd8', seed: 7 });
  g.add(room.g);
  // bars over the window
  for (let i = 0; i < 6; i++) g.add(M(cyl(0.012, 1.4, 8), iron(), { at: [-2.2 + i * 0.2, 1.9, BACK + 0.12] }));
  g.add(F.lightShaft({ from: [-2.3, -1.1, 1.2, 2.6], dirn: [0.5, -0.6, 0.6], len: 3.6, opacity: 0.03, color: '#e8f0ff' }).translateZ(BACK));

  // ---- the table, the chairs ----
  const table = new THREE.Group();
  const top = F.wood('#6a4a30', 14, 0.45, 0.5);
  const TW = 1.3, TD = 0.75, TH = 0.76;
  table.add(M(rbox(TW, 0.05, TD, 0.01), top, { at: [0, TH - 0.025, 0] }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) table.add(M(rbox(0.05, TH - 0.05, 0.05, 0.01), F.wood('#5a3a24', 15), { at: [sx * (TW / 2 - 0.06), (TH - 0.05) / 2, sz * (TD / 2 - 0.06)] }));
  table.add(M(rbox(TW - 0.1, 0.08, 0.03, 0.01), F.wood('#5a3a24', 15), { at: [0, TH - 0.09, TD / 2 - 0.06] }));
  table.userData.top = TH;
  at(table, ...TABLE); g.add(table);
  const chair = F.sideChair({ seat: 0.45 });
  at(chair, HAN_SEAT[0], 0, HAN_SEAT[2] - 0.1, 0); g.add(chair);
  const ch2 = F.sideChair({ seat: 0.45 }); at(ch2, 1.9, 0, -2.2, -0.6); g.add(ch2);
  // on the table: the file (its cover slams shut on "treason"), the photo of the picture, a lamp, an ashtray, a cup
  const file = new THREE.Group();
  const manila = paint('#d8b878', { roughness: 0.6, clearcoat: 0.1 });
  file.add(M(rbox(0.3, 0.012, 0.38, 0.004), manila, { at: [0, 0.006, 0] }));
  file.add(M(rbox(0.27, 0.01, 0.35, 0.003), matte('#f2ecdc', 0.8), { at: [0, 0.016, 0] }));
  file.add(M(new THREE.PlaneGeometry(0.22, 0.28), mapped(F.typedTex({ seed: 4, head: 'DOSSIER', sub: 'H. van M.' }), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.022, 0], cast: false }));
  const cover = new THREE.Group(); cover.position.set(-0.15, 0.02, 0);
  cover.add(M(rbox(0.3, 0.008, 0.38, 0.003), manila, { at: [0.15, 0, 0] }));
  cover.add(M(new THREE.PlaneGeometry(0.2, 0.07), mapped(signTex(['TREASON'], { w: 256, h: 90, bg: '#d8b878', fg: '#b3262a', border: '#b3262a' }), 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0.15, 0.005, -0.08], cast: false }));
  file.add(cover);
  at(file, FILE[0], TH, FILE[2], -0.15); g.add(file);
  timed.push((t) => { const k = sm(seg(t, W.treason - 0.12, W.treason)); cover.rotation.z = lerp(Math.PI - 0.05, 0, k); });
  const photo = F.card(canvasTex(200, 240, drawWindowGirl), 0.2, 0.24, { flat: true });
  at(photo, TABLE[0] + 0.16, TH + 0.003, TABLE[2] - 0.12, 0.25); g.add(photo);
  g.add(at(F.bankersLamp({ green: '#2f5a6a' }), TABLE[0] - 0.48, TH, TABLE[2] - 0.2, 0.5));
  const lampL = new THREE.PointLight('#ffe4b8', 1.6, 3.5, 2); lampL.position.set(TABLE[0] - 0.48, TH + 0.4, TABLE[2] - 0.2); g.add(lampL);
  g.add(at(G(M(cyl(0.06, 0.02, 18), glass('#d0d8dc', 0.6), { at: [0, 0.01, 0] }), M(cyl(0.004, 0.06, 6), matte('#f4efe0', 0.9), { at: [0.03, 0.02, 0], rot: [0, 0, 1.4] })), TABLE[0] - 0.25, TH, TABLE[2] + 0.22));
  g.add(at(F.cup('#2f5a6a'), TABLE[0] + 0.52, TH, TABLE[2] + 0.18));
  g.add(at(F.fountainPen(), TABLE[0] + 0.1, TH + 0.006, TABLE[2] + 0.25, 1.3).rotateX(-Math.PI / 2));

  // ---- round the room ----
  g.add(at(F.filingCabinet({ color: '#5a6a6a', seed: 4 }), 2.5, 0, BACK + 0.35), at(F.filingCabinet({ color: '#5a6a6a', seed: 5, h: 1.1, drawers: 3 }), 1.9, 0, BACK + 0.35));
  room.wall(0.25, 2.55, at(F.wallClock(0.2), 0, 0, 0), 0.01);
  g.add(at(F.coatStand({ coat: '#2f3a52', scarf: '#5a6a6a', hat: '#232a3c' }), -2.7, 0, -1.6));
  g.add(at(F.radiator({ w: 1.1, color: '#b8c0b8' }), -1.7, 0, BACK + 0.12));
  g.add(at(F.wasteBasket({ color: '#4a5a52', seed: 6 }), 1.3, 0, -2.4));
  const side = F.smallTable({ w: 0.9, d: 0.5, h: 0.72 }); at(side, -2.4, 0, -0.2, Math.PI / 2); g.add(side);
  side.add(at(F.typewriter({ seed: 9 }), 0, side.userData.top, 0, 0), at(F.paperStack({ w: 0.22, d: 0.3, h: 0.06, seed: 8 }), 0.3, side.userData.top, 0.05));
  // a notice board and a wanted poster, a map
  const nb = new THREE.Group();
  nb.add(M(rbox(1.1, 0.8, 0.03, 0.01), matte('#a07a50', 0.95), { at: [0, 0, 0.015] }));
  for (let i = 0; i < 5; i++) nb.add(F.card(F.typedTex({ seed: 20 + i, lines: 10 }), 0.2, 0.27, {}).translateX(-0.4 + i * 0.2).translateY((i % 2) * 0.15 - 0.05).translateZ(0.034).rotateZ((i - 2) * 0.05));
  room.wall(1.05, 1.75, nb, 0.02);
  room.wall(-0.85, 1.9, F.framed(0.7, 0.5, (c, w, h) => { c.fillStyle = '#d8d0b0'; c.fillRect(0, 0, w, h); c.fillStyle = '#8aa8b8'; c.beginPath(); c.ellipse(w * 0.3, h * 0.5, w * 0.25, h * 0.35, 0.3, 0, TAU); c.fill(); c.strokeStyle = '#5a6a7a'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(w * 0.5, h * i / 6); c.lineTo(w, h * (i + 1) / 6); c.stroke(); } }), 0.02);
  const pend = F.pendant({ drop: 0.85 }); at(pend, 0.1, 3.3, -0.6); g.add(pend);
  const pl = new THREE.PointLight('#fff4e0', 2.6, 5.5, 2); pl.position.set(0.1, 2.35, -0.6); g.add(pl);

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  const han = cast.add('han', makeStickman(HAN), { at: HAN_SEAT, yaw: 0, face: 'worried' });
  han.at(-20).sit({ seat: 0.45, at: HAN_SEAT, yaw: 0 });
  han.at(-20).lookAt([0.45, 1.5, 0.6], { dur: W.treason - 0.3 + 20 }); // down at the table, at the file
  han.at(W.treason - 0.1).flinch(0.5);
  han.at(W.treason + 0.3).lookAt([0.1, 1.35, 3.0], { dur: W.confessed - W.treason });
  han.at(W.death - 0.1).face('worried');
  han.at(W.confessed - 0.2).stand({ blend: 0.55 }).face('stern');
  han.at(W.confessed + 0.1).lookAt([0.15, 1.6, 3.0], { dur: 6 });
  const chest = () => { const p = han.actor.g.position; return [p.x - 0.02, p.y + 1.02, p.z + 0.2]; };
  han.at(W.ipainted - 0.2).reach(chest, { hand: 'R', hold: 1.1 }).face('angry').says(0.9);
  han.at(W.laughed + 0.1).face('worried');
  han.at(W.you).lookAt([0.55, 1.6, 0.0], { dur: 2.2 });

  const off = cast.add('officer', makeStickman(OFFICER), { at: OFF, yaw: OFF_YAW, face: 'stern' });
  off.at(-20).handsOnHips({ dur: W.treason - 0.8 + 20 });
  off.at(-20).lookAt([0.05, 1.15, 0.35], { dur: Infinity }); // (at Han from a point in front of him: the officer's face stays toward us)
  off.at(W.treason - 0.55).hammer([FILE[0] + 0.02, TH + 0.05, FILE[2]], { hand: 'R', times: [W.treason], lift: 0.45, grip: false, after: 0.4 });
  off.at(W.selling - 0.1).says(1.6);
  off.at(W.penalty + 0.3).foldArms({ dur: W.laughed - W.penalty - 0.4 });
  off.at(W.laughed - 0.05).laugh(0.75);
  off.at(W.you - 0.12).point(han, { hand: 'L', hold: 0.6 }).face('smug').says(0.35);
  off.at(W.experts - 0.55).walkTo([0.42, 0, -0.86], { speed: 1.0, yaw: -0.35 });
  off.at(W.experts - 0.1).tap([TABLE[0] + 0.16, TH + 0.01, TABLE[2] - 0.12], [W.vermeer2], { hand: 'R' }).says(1.3);

  const guard = cast.add('guard', makeStickman(GUARD), { at: [-1.1, 0, -2.45], yaw: 0.3, face: 'stern' });
  guard.at(-20).foldArms();

  const shots = [
    { name: 'police room: treason, the death penalty, "I painted the picture!", the officer laughs', from: CUT.s3, to: CUT.s4, in: 'cut', mood: COLD, shadow: 8, pace: 'push',
      T: [CUT.s3, W.treason, W.death, W.confessed + 0.4, W.picture, W.laughed + 0.3, W.vermeer2, CUT.s4],
      pos: [[0.6, 1.62, 2.55], [0.5, 1.56, 2.2], [0.22, 1.56, 2.3], [0.2, 1.7, 2.6], [0.2, 1.72, 2.5], [0.42, 1.75, 2.55], [0.4, 1.7, 2.42], [0.4, 1.7, 2.38]],
      look: [[0.35, 1.0, -0.6], [0.35, 0.98, -0.55], [0.1, 1.1, -0.9], [0.15, 1.3, -0.95], [0.15, 1.3, -0.95], [0.35, 1.3, -0.95], [0.25, 1.15, -0.7], [0.25, 1.15, -0.7]],
      fov: [42, 42, 42, 42, 42, 42, 42, 42], focus: [3.2, 2.8, 3.25, 3.55, 3.45, 3.5, 3.15, 3.1], K: 40, band: 0.08 },
  ];
  const labels = [
    ['SOLD TO THE ENEMY', { at: [TABLE[0] - 0.2, 1.45, TABLE[2] - 0.1], from: W.treasure, to: W.treason - 0.1, size: 0.045 }],
    ['TREASON', { at: [FILE[0], 1.25, FILE[2]], from: W.treason, to: W.death - 0.1, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['DEATH PENALTY', { at: [HAN_SEAT[0] - 0.05, 1.82, HAN_SEAT[2]], from: W.death, to: W.confessed - 0.1, size: 0.05, rim: '#ff6b5a' }],
    ['EXPERTS: A REAL VERMEER', { at: [TABLE[0] - 0.15, 1.2, TABLE[2] + 0.05], from: W.experts, to: CUT.s4 - 0.03, size: 0.042, rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
