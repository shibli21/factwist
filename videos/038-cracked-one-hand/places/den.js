// 038 place: UNGER'S DEN, the test. A warm book-lined room with a long white table, and on it the hero: two giant
// glossy articulated hands on stands, LEFT (orange, cracked) and RIGHT (blue, left alone), a tear-off pad on the wall
// between them. The hands stand in for his own two hands. Three flights:
//   s3 (CUT.s3)  the rule: young Donald puts his rule card down; the left hand pops twice; the right is left alone and
//                pops once by itself; "one person": he stands between them, pointing at both
//   s5 (CUT.s5)  fifty years: the pad runs YEAR 1 to 50 while the left hand keeps popping; old Unger walks in and checks
//                both hands: no arthritis in either
//   s9 (CUT.s9)  the last word: old Unger beside the left hand, which pops one last time as he cracks his knuckles
// Local space: floor y = 0, back wall z = BACK, cameras at +z. The hands' backs face the cameras.
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  G, M, at, rbox, cyl, lathe, F, paint, matte, mapped, brass, steel, glow, canvasTex, ink,
  TAU, seg, sm, FONT, LEFT_C, RIGHT_C, UNGER_OLD, UNGER_YOUNG,
  handModel, crackAt, popTimes, popFx, roomShell, streetView, flipPad, heldCard, upright, plant, armchair,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const DEN = {
  ...MOOD.ROOM, sunDir: dir(-22, 40), sun: '#ffe6c4', sunI: 2.6,
  top: '#b49a80', hor: '#f0dcbc', gnd: '#5a4636', glow: 0.7, disc: 0, envI: 1.0,
  haze: '#d9bf9c', hazeD: 0.006, charTint: '#fff6e6', charShadow: [0.8, 0.76, 0.8], bloom: 0.5, exposure: 0.9, sat: 1.12,
};
const BACK = -3.0;
const TABLE = { z: -1.0, top: 0.8, w: 3.4, d: 0.9 };
const HS = 0.72; // the hands' scale
const HX = 0.85; // each hand's distance from the middle
const HY = TABLE.top + 0.04;
const D0 = [0, 0, -0.12], DL = [-0.42, 0, -0.18], DR = [0.42, 0, -0.18]; // where the people stand
const OLD_IN = [2.9, 0, -0.35];
// crack times: every time the giant left hand pops (index first, then the others 0.07 s apart)
export const LEFT_POPS = [W.twice - 0.05, W.day + 0.05, 30.95, 31.55, 32.15, 32.75, 33.35, W.word - 0.1];
export const RIGHT_POPS = [W.themselves];
const PAD_T0 = CUT.s5 + 0.2, PAD_T1 = W.fifty2 + 0.1; // YEAR 1 to 50

function longTable() {
  const g = new THREE.Group(), top = paint('#f4f1ea', { roughness: 0.18 }), chrome = steel(0.15);
  g.add(M(rbox(TABLE.w, 0.07, TABLE.d, 0.03), top, { at: [0, TABLE.top - 0.035, 0] }));
  g.add(M(rbox(TABLE.w - 0.1, 0.1, TABLE.d - 0.1, 0.02), paint('#2f5d8a', { roughness: 0.35 }), { at: [0, TABLE.top - 0.12, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    g.add(M(cyl(0.035, TABLE.top - 0.12, 14), chrome, { at: [x * (TABLE.w / 2 - 0.12), (TABLE.top - 0.12) / 2, z * (TABLE.d / 2 - 0.1)] }));
    g.add(M(cyl(0.05, 0.04, 14), brass(0.2), { at: [x * (TABLE.w / 2 - 0.12), 0.02, z * (TABLE.d / 2 - 0.1)] }));
  }
  g.add(M(rbox(TABLE.w - 0.3, 0.03, TABLE.d - 0.25, 0.01), paint('#f4f1ea', { roughness: 0.3 }), { at: [0, 0.22, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(TABLE.w - 0.2, 0.02, 0.02, 0.008), brass(0.2), { at: [0, TABLE.top - 0.035, s * (TABLE.d / 2 + 0.003)] }));
  return g;
}
function ruleTex() {
  return canvasTex(400, 300, (c, w, h) => {
    c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.font = `800 44px ${FONT}`; c.fillText('MY RULE', w / 2, 56);
    c.textAlign = 'left'; c.font = `800 34px ${FONT}`;
    c.fillStyle = LEFT_C; c.fillText('LEFT: CRACK', 30, 130); c.fillText('2x A DAY', 30, 168);
    c.fillStyle = RIGHT_C; c.fillText('RIGHT: LEAVE', 30, 232); c.fillText('ALONE', 30, 270);
  });
}
function mug() {
  return G(M(cyl(0.05, 0.11, 18), paint('#c44140'), { at: [0, 0.055, 0] }), M(new THREE.TorusGeometry(0.03, 0.009, 8, 14), paint('#c44140'), { at: [0.055, 0.06, 0], rot: [0, 0, 0] }), M(cyl(0.044, 0.005, 16), matte('#3a2418', 0.4), { at: [0, 0.1, 0] }));
}
function pencilJar() {
  const g = G(M(cyl(0.045, 0.12, 16), brass(0.25), { at: [0, 0.06, 0] }));
  ['#f0b83a', '#c44140', '#2f5d8a', '#3f8a5a'].forEach((c, i) => g.add(M(cyl(0.006, 0.2, 6), paint(c), { at: [Math.cos(i * 1.7) * 0.018, 0.14, Math.sin(i * 1.7) * 0.018], rot: [Math.sin(i) * 0.15, 0, Math.cos(i) * 0.15] })));
  return g;
}
function magnifier() {
  return G(M(new THREE.TorusGeometry(0.06, 0.009, 8, 24), brass(0.2), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.012, 0] }), M(cyl(0.056, 0.004, 24), new THREE.MeshPhysicalMaterial({ color: '#dff0f4', roughness: 0.02, transparent: true, opacity: 0.4 }), { at: [0, 0.012, 0] }), M(cyl(0.012, 0.13, 8), F.wood(F.WALNUT, 3), { at: [0.12, 0.012, 0], rot: [0, 0, Math.PI / 2] }));
}

export function buildDen() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -4.2, x1: 4.2, back: BACK, front: 9, h: 3.3, wall: '#e9d8b4', dado: '#7a4a30', floor: '#9a6a3c', windows: [{ x: -2.85, w: 1.3, y0: 1.05, y1: 2.55, curtain: '#7a3b34' }], view: streetView(4), seed: 6 });
  g.add(room.g);

  // ---- the hero: the table and the two hands ----
  g.add(at(longTable(), 0, 0, TABLE.z));
  const L = handModel({ color: LEFT_C, side: 'L', label: 'LEFT' }), R = handModel({ color: RIGHT_C, side: 'R', label: 'RIGHT' });
  for (const [h, x] of [[L, -HX], [R, HX]]) { h.scale.setScalar(HS); at(h, x, HY, TABLE.z); g.add(h); }
  // a coloured mat under each hand
  for (const [c, x] of [[LEFT_C, -HX], [RIGHT_C, HX]]) g.add(M(cyl(0.38, 0.012, 32), paint(c, { roughness: 0.4 }), { at: [x, TABLE.top + 0.006, TABLE.z] }));
  // on the table: a notebook, a mug, a pencil jar, a magnifier, a little stack of journals
  const book = G(M(rbox(0.3, 0.025, 0.22, 0.006), paint('#2f5d8a', { roughness: 0.5 }), { at: [0, 0.012, 0] }), M(rbox(0.28, 0.005, 0.2, 0.002), matte('#f6f1e2', 0.8), { at: [0, 0.027, 0] }));
  g.add(at(book, 0.05, TABLE.top, TABLE.z + 0.18, 0.15), at(mug(), 1.45, TABLE.top, TABLE.z + 0.15), at(pencilJar(), -1.48, TABLE.top, TABLE.z + 0.05), at(magnifier(), 0.32, TABLE.top, TABLE.z - 0.15, 0.4));
  g.add(at(F.paperStack({ w: 0.26, d: 0.34, h: 0.07, seed: 3 }), -0.3, TABLE.top, TABLE.z - 0.2, -0.2));

  // ---- the pad on the wall between the hands ----
  const padNum = (t) => (t < CUT.s4 ? 1 + Math.max(0, t - CUT.s3) / 1.15 : t < CUT.s9 ? 1 + 49 * sm(seg(t, PAD_T0, PAD_T1)) : 50);
  const pad = flipPad({ w: 0.72, h: 0.88, word: (t) => (t < CUT.s4 ? 'DAY' : 'YEAR'), num: padNum, color: '#c44140' });
  at(pad.g, 0, 2.95, BACK);
  g.add(pad.g);
  timed.push((t) => pad.update(t));

  // ---- round the walls ----
  g.add(at(F.bookcase({ w: 1.5, h: 2.4, seed: 4 }), 3.1, 0, BACK + 0.2), at(F.bookcase({ w: 1.1, h: 2.4, seed: 9 }), -3.6 + 0.2, 0, -1.2, Math.PI / 2));
  const clock = F.wallClock(0.2);
  room.wall(1.35, 2.55, clock);
  room.wall(-1.3, 2.05, F.framed(0.5, 0.4, (c, w, h) => { c.fillStyle = '#f3ecd8'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.font = `800 ${w * 0.1}px ${FONT}`; c.fillText('DOCTOR OF', w / 2, h * 0.34); c.fillText('MEDICINE', w / 2, h * 0.52); c.fillStyle = '#b3262a'; c.beginPath(); c.arc(w * 0.5, h * 0.78, h * 0.1, 0, TAU); c.fill(); }, { gilt: true }));
  room.wall(1.45, 1.75, F.framed(0.42, 0.32, (c, w, h) => { c.fillStyle = '#9fc3e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#5f8a4c'; c.beginPath(); c.moveTo(0, h); c.lineTo(w * 0.3, h * 0.45); c.lineTo(w * 0.55, h * 0.7); c.lineTo(w * 0.8, h * 0.35); c.lineTo(w, h); c.fill(); }));
  g.add(at(F.radiator({ w: 1.1 }), -2.85, 0, BACK + 0.12));
  g.add(at(F.filingCabinet({ color: '#5f7f6c', seed: 3 }), 1.95, 0, BACK + 0.35), at(F.radio(), 1.95, 1.4, BACK + 0.35));
  g.add(at(armchair('#7a3b34'), -3.1, 0, 1.2, 0.9), at(F.smallTable({ w: 0.55, d: 0.45, h: 0.6 }), -3.45, 0, 0.1), at(F.bankersLamp(), -3.45, 0.6, 0.1));
  g.add(at(F.globe(), 3.3, 0, 0.9), at(F.coatStand({ coat: '#5f6f74', scarf: '#c44140', hat: '#3d4a66' }), 3.65, 0, 2.2));
  g.add(at(plant(3, 1.3), -3.75, 0, BACK + 0.45), at(plant(7, 1.0, '#2f5d8a'), 2.55, 0, -1.4));
  g.add(at(F.rug(5, 3.2, { seed: 4, field: '#2f4a6a', border: '#7a3530' }), 0, 0.003, 0.2));
  g.add(at(F.sideChair({ pad: '#2f5d8a' }), 1.9, 0, 2.6, -0.7), at(F.wasteBasket({ color: '#7a4a30' }), -1.95, 0, -1.3));

  // ---- the people ----
  const cast = makeCast(g);
  const don = cast.add('donald', makeStickman(UNGER_YOUNG), { at: D0, yaw: 0, face: 'calm' });
  const old = cast.add('unger', makeStickman(UNGER_OLD), { at: OLD_IN, yaw: -1.4, face: 'calm' });
  const card = heldCard(ruleTex(), 0.32, 0.24);
  g.add(card);
  const CARD_GRIP = { spin: upright(don.actor, [0, 0.13, 0.03], 0) };
  cast.attach(card, -10, don.actor.sockets.handR, CARD_GRIP);
  don.at(-10).carry({ hand: 'R', carry: [0.25, -0.05, 0.78] });
  const pt = (h, i) => { h.updateMatrixWorld(true); return h.localToWorld(new THREE.Vector3(...h.userData.knuckle(i))).toArray(); };
  g.updateMatrixWorld(true);
  const LK = [0, 1, 2, 3].map((i) => pt(L, i)), RK = [0, 1, 2, 3].map((i) => pt(R, i));
  const LMID = [-HX, HY + 1.5 * HS, TABLE.z + 0.08], RMID = [HX, HY + 1.5 * HS, TABLE.z + 0.08];
  // a glance toward each hand that keeps the face toward the cameras (the hands stand behind the people)
  const LOOK_L = [-1.4, 1.75, 0.9], LOOK_R = [1.4, 1.75, 0.9];

  // flight s3: the rule
  don.at(CUT.s3).lookAt([0.6, 1.5, 5], { dur: 1.2 }).face('calm');
  don.at(W.rule - 0.2).nod(1).face('smug');
  don.at(W.rule + 0.25).putDown(card, [0.62, TABLE.top + 0.01, TABLE.z + 0.28], { hand: 'R', rot: [-Math.PI / 2, 0, 0] });
  don.at(W.crack + 0.05).walkTo(DL, { yaw: -0.3 });
  don.at(W.crack + 0.3).lookAt(LOOK_L, { dur: 0.9 });
  don.at(W.twice - 0.55).crackKnuckles({ pops: [W.twice - 0.05, W.day + 0.05], dur: 1.4, face: 'smug' }).lookAt([0.2, 1.5, 5], { dur: 1.2 });
  don.at(W.leave - 0.15).walkTo(DR, { yaw: 0.3 }).lookAt([0.3, 1.6, 6], { dur: 0.6 });
  don.at(W.right - 0.1).lookAt(LOOK_R, { dur: 1.6 }).handsOnHips({ dur: 1.5 });
  don.at(W.alone - 0.1).shakeHead(2).face('stern');
  don.at(W.themselves + 0.08).gasp(0.9).lookAt(LOOK_R, { dur: 0.6 });
  don.at(W.one - 0.25).walkTo(D0, { yaw: 0 });
  don.at(W.one + 0.4).lookAt([0, 1.6, 6], { dur: 2.5 }).face('happy');
  don.at(W.same - 0.1).point(LMID, { hand: 'R', hold: CUT.s4 - W.same }).point(RMID, { hand: 'L', hold: CUT.s4 - W.same });

  // flight s5: fifty years, then he checks
  const T_IN = W.fifty2 - 0.3;
  old.at(T_IN).walkTo(DL, { yaw: -0.35 }).lookAt([0.3, 1.6, 6], { dur: W.then - T_IN - 0.2 });
  // "then he checked": he holds up his own two hands and looks them over
  const OWN = () => { const r = old.rootAt(W.then); return [r.x + Math.sin(r.yaw) * 0.5, 0.95, r.z + Math.cos(r.yaw) * 0.5]; };
  old.at(W.then - 0.1).crackKnuckles({ pops: [], dur: 1.3, face: 'think' }).lookAt(OWN, { dur: 1.3 });
  old.at(W.no + 0.25).lookAt([-0.3, 1.5, 6], { dur: 1.0 }).face('happy').point(LMID, { hand: 'R', hold: 0.9 });
  old.at(W.none - 0.25).walkTo(DR, { yaw: 0.35 }).lookAt(LOOK_R, { dur: 0.6 });
  old.at(W.none + 0.15).point(RMID, { hand: 'L', hold: 0.9 });
  old.at(W.right2 - 0.05).lookAt([0.3, 1.5, 5], { dur: 1.0 }).face('happy').nod(1);
  // flight s9: the last word, at the left hand
  old.at(CUT.s9).stand({ at: DL, yaw: -0.3 }).face('smug');
  old.at(CUT.s9).lookAt([-0.5, 1.5, 5], { dur: 3 });
  old.at(W.left4 - 0.1).crackKnuckles({ pops: [W.word - 0.1], dur: 1.6, face: 'smug' });

  // ---- the hands' acting, and the pops ----
  timed.push((t) => {
    const l = crackAt(t, LEFT_POPS), r = crackAt(t, RIGHT_POPS, { fingers: [2], depth: 0.35 });
    L.userData.pose(l.curl, l.pull);
    R.userData.pose(r.curl, r.pull);
  });
  const fxList = [];
  for (const p of LEFT_POPS) [0, 1, 2, 3].forEach((i) => fxList.push({ t: p + i * 0.07, pos: LK[i], size: 0.2 }));
  fxList.push({ t: RIGHT_POPS[0] + 2 * 0.07, pos: RK[2], size: 0.24 });
  const pops = popFx(fxList);
  g.add(pops.g);
  timed.push((t) => pops.update(t));
  timed.push((t) => { clock.userData.hands.m.rotation.z = -t * 0.5; clock.userData.hands.h.rotation.z = -t * 0.04 - (t > CUT.s4 ? 2 : 0); });

  const shots = [
    { name: 'den: the rule, left and right', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: DEN, shadow: 9,
      T: [CUT.s3, W.rule, W.crack + 0.5, W.day + 0.2, W.right + 0.3, W.themselves + 0.2, W.same, CUT.s4],
      pos: [[0.8, 1.6, 6.3], [0.5, 1.65, 6.1], [-0.9, 1.75, 6.0], [-0.7, 1.75, 5.8], [0.85, 1.75, 5.9], [0.95, 1.75, 5.6], [0.25, 2.0, 7.4], [0.05, 2.05, 7.8]],
      look: [[0.05, 1.15, -0.2], [0.0, 1.2, -0.2], [-0.6, 1.38, -0.5], [-0.6, 1.4, -0.5], [0.6, 1.4, -0.5], [0.62, 1.42, -0.6], [0.0, 1.5, -0.6], [0.0, 1.5, -0.6]],
      fov: [30, 30, 30, 30, 30, 30, 34, 34], focusOn: [0, 1.4, -0.4], K: 55, band: 0.05 },
    { name: 'den: fifty years, and he checks', from: CUT.s5, to: CUT.s6, in: 'flash', mood: DEN, shadow: 9,
      T: [CUT.s5, W.fifty2, W.then, W.no + 0.3, W.none + 0.2, CUT.s6],
      pos: [[0.0, 2.25, 6.2], [-0.1, 2.05, 7.0], [-0.6, 1.75, 6.0], [-0.5, 1.75, 5.8], [0.75, 1.75, 5.9], [0.85, 1.75, 5.7]],
      look: [[0.0, 2.1, -1.6], [0.0, 1.8, -1.2], [-0.48, 1.36, -0.5], [-0.48, 1.4, -0.5], [0.55, 1.4, -0.5], [0.56, 1.4, -0.5]],
      fov: [36, 35, 30, 30, 30, 30], focusOn: [0, 1.5, -0.6], K: 55, band: 0.05 },
    { name: 'den: his left hand had the last word', from: CUT.s9, to: CUT.end, in: 'flash', mood: DEN, shadow: 9,
      T: [CUT.s9, CUT.end],
      pos: [[-1.25, 1.7, 6.0], [-0.95, 1.65, 5.4]],
      look: [[-0.6, 1.35, -0.5], [-0.6, 1.38, -0.5]],
      fov: [31, 30], focusOn: [-0.5, 1.45, -0.4], K: 55, band: 0.05 },
  ];
  const labels = [
    ['THE RULE', { at: [0.55, 1.75, -0.1], from: W.so + 0.15, to: W.rule + 0.45, size: 0.055, rim: '#f6c35a' }],
    ['AT LEAST TWICE A DAY', { at: [-HX, 2.62, TABLE.z], from: W.twice - 0.1, to: W.leave + 0.1, size: 0.046, rim: LEFT_C }],
    ['HANDS OFF', { at: [HX, 2.62, TABLE.z], from: W.right, to: W.cracked2 - 0.15, size: 0.055, rim: RIGHT_C, icon: 'x' }],
    ['RARELY, BY ITSELF', { at: [HX, 2.62, TABLE.z], from: W.cracked2, to: W.one - 0.1, size: 0.05, rim: RIGHT_C }],
    ['ONE PERSON', { at: [0, 2.08, -0.1], from: W.one, to: CUT.s4 - 0.05, size: 0.052, rim: '#f6c35a' }],
    ['SAME AGE', { at: [-HX, 2.62, TABLE.z], from: W.age, to: CUT.s4 - 0.05, size: 0.048, rim: LEFT_C }],
    ['SAME LIFE', { at: [HX, 2.62, TABLE.z], from: W.life, to: CUT.s4 - 0.05, size: 0.048, rim: RIGHT_C }],
    ['50 YEARS', { at: [0, 1.85, BACK + 0.2], from: W.fifty2, to: W.then - 0.1, size: 0.07, rim: '#f6c35a' }],
    ['NO ARTHRITIS', { at: [-HX, 2.62, TABLE.z], from: W.no, to: CUT.s6 - 0.05, size: 0.05, rim: LEFT_C, icon: 'tick' }],
    ['NO ARTHRITIS', { at: [HX, 2.62, TABLE.z], from: W.none, to: CUT.s6 - 0.05, size: 0.05, rim: RIGHT_C, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      don.actor.g.visible = t < CUT.s4;
      old.actor.g.visible = t >= CUT.s5;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
