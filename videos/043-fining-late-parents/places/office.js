// 043 place: THE ECONOMISTS' OFFICE (not named: a university office with a window on Haifa). A model of ten day-care
// houses on a hillside board stands on the big table; the tally board of late pickups per week hangs on the back wall.
// Three flights:
//   s4 (CUT.s4)  Uri Gneezy and Aldo Rustichini at the model; on "six centres" six houses raise a red FINE flag
//   s6 (CUT.s6)  the board fills in, weeks 1 to 16: the six fined centres climb, the four others stay flat
//   s8 (CUT.s8)  four more weeks, the fine gone: the red bars stay high
// Local space: floor y = 0, back wall z = -3, cameras at +z. The two stand behind the table facing us, or at the board.
// The bar heights follow the shape of the paper's Figure 1 with no numbers on them (the script gives no multiplier).
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  at, F, seg, roomShell, haifaView, townModel, tallyBoard, computer, calendar, plant,
  GNEEZY, RUSTICHINI,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const OFFICE = {
  ...MOOD.ROOM, sunDir: dir(22, 50), sun: '#fff4e2', sunI: 2.4,
  top: '#c9d6dc', hor: '#eef0ea', gnd: '#6a6a66', glow: 0.6, disc: 0, envI: 1.05,
  haze: '#e4e6e0', hazeD: 0.006, charTint: '#fffaf0', charShadow: [0.78, 0.78, 0.84], bloom: 0.45, exposure: 0.84, sat: 1.12,
};
const BACK = -3;
const TB = [-1.3, -0.9], TOPY = 0.78; // the model table
const BOARD = [0.75, 1.55];
const GZ = { at: [-1.78, 0, -1.78], yaw: 0.22 }, RU = { at: [-0.86, 0, -1.8], yaw: -0.22 };
const GZ_B = { at: [-1.0, 0, -2.3], yaw: 0.65 }, RU_B = { at: [2.2, 0, -2.25], yaw: -0.75 };

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -4.0, x1: 4.0, back: BACK, front: 5.5, h: 3.0, wall: '#d6e2e6', dado: '#5f7f8c', floor: '#c9b48a', floor2: '#b89f74', holes: [{ x: -2.55, w: 1.5, y0: 1.0, y1: 2.45, kind: 'window' }], view: haifaView(11), ceiling: '#eef0ec', seed: 6 });
  g.add(room.g);

  // ---- the model on the big table ----
  const table = F.smallTable({ w: 1.9, d: 1.3, h: TOPY, base: '#9a6a3c' });
  g.add(at(table, TB[0], 0, TB[1]));
  const model = townModel();
  model.g.position.set(TB[0], TOPY + 0.03, TB[1]);
  g.add(model.g);
  g.add(at(F.cup('#c44140'), TB[0] + 0.82, TOPY, TB[1] + 0.48), at(F.paperStack({ w: 0.24, d: 0.32, h: 0.04, seed: 3 }), TB[0] - 0.75, TOPY, TB[1] + 0.45, 0.3));
  // ---- the tally board ----
  const tally = tallyBoard();
  room.wall(BOARD[0], BOARD[1], tally.g, 0.03);
  // ---- round the room ----
  const desk = F.desk({ w: 1.5, d: 0.75, h: 0.8 });
  desk.position.set(-2.55, 0, -2.5);
  g.add(desk);
  g.add(at(computer(), -2.75, 0.8, -2.55, 0.15), at(F.telephone(), -2.05, 0.8, -2.4, -0.3), at(F.paperStack({ w: 0.3, d: 0.4, h: 0.12, seed: 8 }), -2.15, 0.8, -2.75, 0.1));
  g.add(at(F.swivelChair({ seat: 0.5, pad: '#2f5d8a' }), -2.95, 0, -1.75, Math.PI + 0.4));
  const bc = F.bookcase({ w: 1.8, h: 2.3, d: 0.36, shelves: 5, seed: 12 });
  bc.position.set(3.8, 0, -0.9);
  bc.rotation.y = -Math.PI / 2;
  g.add(bc);
  for (const [i, x] of [[1, 2.75], [2, 3.35]]) { const fc = F.filingCabinet({ color: '#7f8b93', seed: i }); fc.position.set(x, 0, BACK + 0.33); g.add(fc); }
  g.add(at(F.globe({ r: 0.2 }), 3.35, 1.4, BACK + 0.33));
  const wc = F.wallClock(0.22);
  room.wall(2.95, 2.45, wc);
  room.wall(-1.25, 2.2, calendar('1998', 'JAN-JUN', { hi: '#2f5d8a' }), 0.012);
  room.wall(-3.55, 1.65, F.framed(0.5, 0.65, (c, w, h) => { c.fillStyle = '#efe7d2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#27344f'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40; c.lineTo(w * (0.1 + u * 0.8), h * (0.8 - 0.6 * u * u)); } c.stroke(); c.beginPath(); c.moveTo(w * 0.1, h * 0.2); c.lineTo(w * 0.9, h * 0.8); c.strokeStyle = '#a3322e'; c.stroke(); }, { seed: 5 }), 0);
  g.add(at(F.coatStand({ coat: '#5a6a7c', scarf: '#c44140', hat: '#3a3a44' }), 3.4, 0, 1.3), at(plant(4, 1.1), -3.55, 0, 0.9), at(F.wasteBasket({ color: '#5f7f8c', seed: 6 }), -1.9, 0, -2.6));
  g.add(at(F.rug(3.6, 2.4, { seed: 9, field: '#2f4a6a', border: '#c9a24a', cream: '#efe3c4' }), -0.4, 0, 0.2));
  const sc = F.sideChair({ pad: '#2f5d8a' });
  g.add(at(sc, -3.2, 0, 1.9, 0.8));

  // ---- the people ----
  const cast = makeCast(g);
  const gz = cast.add('gneezy', makeStickman(GNEEZY), { at: GZ.at, yaw: GZ.yaw, face: 'calm' });
  const ru = cast.add('rustichini', makeStickman(RUSTICHINI), { at: RU.at, yaw: RU.yaw, face: 'calm' });
  const MODEL_C = [TB[0], TOPY + 0.12, TB[1] - 0.1];
  // s4: names, then the idea: what if lateness came with a fine; six houses raise their flags
  gz.at(W.uri - 0.25).lookAt([-1.2, 1.5, 4], { dur: 1.0 }).face('calm');
  ru.at(W.aldo - 0.2).lookAt([-1.2, 1.5, 4], { dur: 1.0 }).face('smug');
  gz.at(W.rustichini).lookAt(ru, { dur: 0.9 });
  ru.at(W.see2 - 0.2).lookAt(MODEL_C, { dur: 4.6 }).face('think');
  gz.at(W.see2 - 0.1).point(MODEL_C, { hand: 'L', hold: 1.4 }).lookAt(MODEL_C, { dur: 4.4 }).face('think');
  gz.at(W.six2 - 0.4).reach([TB[0] - 0.3, TOPY + 0.2, TB[1] - 0.3], { hand: 'L', hold: 1.2 });
  ru.at(W.notice - 0.2).nod(2).face('happy');
  // s6: at the board; Rustichini points at the flat blue row
  gz.at(CUT.s6 - 0.02).stand(GZ_B);
  ru.at(CUT.s6 - 0.02).stand(RU_B);
  gz.at(CUT.s6 + 0.1).lookAt([BOARD[0] - 0.5, 1.9, BACK], { dur: 3.4 }).face('think');
  ru.at(CUT.s6 + 0.1).lookAt([BOARD[0] + 0.3, 1.9, BACK], { dur: W.comparable - CUT.s6 - 0.2 }).face('think');
  ru.at(W.comparable - 0.1).point([BOARD[0] + 0.5, 1.0, BACK], { hand: 'R', hold: 1.6 }).lookAt([BOARD[0] + 0.5, 1.0, BACK], { dur: 1.1 });
  ru.at(W.shift - 0.2).lookAt([1.2, 1.5, 4], { dur: 1.4 }).face('smug');
  // s8: four more weeks: he follows the new bars as they come in; then turns to us
  gz.at(CUT.s8 - 0.02).stand(GZ_B).face('think');
  ru.at(CUT.s8 - 0.02).stand({ at: [2.45, 0, -2.2], yaw: -0.8 }).face('think');
  const T17 = W.counting; // the four new weeks grow in one after another
  ru.at(CUT.s8 + 0.1).lookAt([BOARD[0] + tally.X0 + 18 * tally.PITCH, BOARD[1] + 0.75, BACK], { dur: W.still - CUT.s8 - 0.3 });
  ru.at(T17 - 0.2).point([BOARD[0] + 0.95, 2.1, BACK], { hand: 'R', hold: 1.6 });
  ru.at(W.still - 0.1).lookAt([1.2, 1.5, 4], { dur: 1.2 }).face('worried');
  gz.at(W.gone).nod(2);

  // the flags on the model and the bars on the board
  timed.push((t) => {
    for (let i = 0; i < 6; i++) model.flagUp(i, t >= CUT.s5 ? 1 : seg(t, W.six2 + i * 0.16, W.six2 + i * 0.16 + 0.35));
    for (let row = 0; row < 2; row++) for (let k = 0; k < 20; k++) {
      let u = 0;
      if (k < 16) u = t < CUT.s6 ? 0 : seg(t, CUT.s6 + 0.05 + k * 0.06, CUT.s6 + 0.35 + k * 0.06);
      else u = t < CUT.s8 ? 0 : seg(t, T17 + (k - 16) * 0.3, T17 + (k - 16) * 0.3 + 0.4);
      tally.grow(row, k, u);
    }
    wc.userData.hands.m.rotation.z = -t * 0.3;
    wc.userData.hands.h.rotation.z = -1.2 - t * 0.025;
    wc.userData.hands.s.rotation.z = -t * 1.0;
  });

  // where the board's things are, in place space
  const B = (x, y) => [BOARD[0] + x, BOARD[1] + y, BACK + 0.12];
  const colX = (k) => tally.X0 + k * tally.PITCH;
  const shots = [
    // the two economists at their model; down over the model as six houses raise their flags
    { name: 'office: Gneezy and Rustichini; six centres get a fine', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: OFFICE, shadow: 9,
      T: [CUT.s4, W.aldo, W.see2, W.fine1, W.six2 + 0.6, CUT.s5],
      pos: [[-1.6, 2.3, 3.9], [-1.4, 2.3, 3.6], [-1.3, 2.35, 3.0], [-1.2, 2.55, 2.2], [-1.15, 2.5, 2.0], [-1.18, 2.48, 1.9]],
      look: [[-1.3, 1.05, -1.6], [-1.32, 1.05, -1.6], [-1.3, 1.02, -1.45], [-1.3, 1.12, -1.25], [-1.3, 1.12, -1.2], [-1.3, 1.12, -1.2]],
      fov: [34, 34, 34, 37, 37, 37], focus: [5.6, 5.3, 4.7, 3.7, 3.5, 3.4], K: 55, band: 0.05 },
    // the board fills in along the red row, then down to the flat blue row and Rustichini
    { name: 'office: the board, six centres climb, four stay flat', from: CUT.s6, to: CUT.s7, in: 'whip', dir: 1, mood: OFFICE, shadow: 9,
      T: [CUT.s6, W.comparable, W.noFine + 0.2, W.shift, CUT.s7],
      pos: [[0.6, 1.75, 3.4], [0.75, 1.7, 3.1], [1.65, 1.4, 1.8], [1.72, 1.42, 2.4], [1.75, 1.42, 2.6]],
      look: [[0.7, 1.6, -2.95], [0.8, 1.55, -2.95], [1.75, 1.15, -2.7], [1.78, 1.2, -2.6], [1.78, 1.2, -2.6]],
      fov: [38, 38, 36, 36, 36], focus: [6.3, 6.0, 4.4, 4.9, 5.1], K: 55, band: 0.05 },
    // four more weeks: in close on the new bars, both rows, then back for the verdict
    { name: 'office: four more weeks, the fine gone, still high', from: CUT.s8, to: CUT.s9, in: 'whip', dir: -1, mood: OFFICE, shadow: 9,
      T: [CUT.s8, W.another, W.gone, W.still, CUT.s9],
      pos: [[0.7, 1.75, 2.6], [1.3, 2.05, 0.9], [1.4, 1.55, 0.85], [1.45, 1.6, 2.7], [1.45, 1.6, 3.0]],
      look: [[1.0, 1.7, -2.9], [1.5, 1.95, -2.95], [1.52, 1.3, -2.95], [1.6, 1.5, -2.7], [1.6, 1.5, -2.7]],
      fov: [34, 32, 32, 36, 36], focus: [5.6, 3.8, 3.7, 5.3, 5.7], K: 55, band: 0.05 },
  ];
  const labels = [
    ['URI GNEEZY', { at: [GZ.at[0] - 0.1, 1.95, GZ.at[2]], from: W.uri, to: W.see2 - 0.1, size: 0.042, rim: '#7fc4f0' }],
    ['ALDO RUSTICHINI', { at: [RU.at[0] + 0.15, 2.12, RU.at[2]], from: W.aldo, to: W.see2 - 0.1, size: 0.042, rim: '#7fc4f0' }],
    ['WHAT IF IT COST A FINE?', { at: [TB[0], 1.75, TB[1] - 0.6], from: W.see2, to: W.six2 - 0.1, size: 0.044, rim: '#f6c35a' }],
    ['6 CENTRES: A FINE', { at: [TB[0], 1.42, TB[1] - 0.5], from: W.six2, to: CUT.s5 - 0.05, size: 0.05, rim: '#ff6b5a', icon: 'dot' }],
    ['NO SUCH RISE', { at: B(colX(14), -0.2), from: W.shift, to: CUT.s7 - 0.05, size: 0.05, rim: '#49d67c', icon: 'tick' }],
    ['+4 WEEKS', { at: B(colX(17.5), 0.86), from: W.another, to: W.gone - 0.1, size: 0.055, rim: '#f6c35a' }],
    ['FINE GONE', { at: B(colX(17.5), 0.86), from: W.gone, to: W.still - 0.1, size: 0.055, rim: '#7fc4f0' }],
    ['STILL HIGHER', { at: B(colX(17.5), 0.88), from: W.still, to: CUT.s9 - 0.05, size: 0.055, rim: '#ff6b5a', icon: 'tri' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
