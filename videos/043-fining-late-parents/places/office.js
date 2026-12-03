// 043 place: THE ECONOMISTS' OFFICE (not named: a university office with a window on Haifa). A model of ten day-care
// houses on a hillside board stands on the big table; the tally board of late pickups per week hangs on the back wall.
// Three flights:
//   s4 (CUT.s4)  Uri Gneezy and Aldo Rustichini at the model, testing a fix; on "six centres" six houses raise a red FINE flag
//   s6 (CUT.s6)  the board fills in, weeks 1 to 16: the fined centres climb for four weeks, then stay up; the others stay flat
//   s8 (CUT.s8)  four more weeks, the fine gone: the red bars stay higher than the blue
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
const GZ_B = { at: [-1.0, 0, -2.3], yaw: 0.65 }, RU_B = { at: [2.15, 0, -2.2], yaw: -0.75 };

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
  // s4: names, then the test of a fix; six houses raise their flags as the notice goes up
  gz.at(W.uri - 0.25).lookAt([-1.2, 1.5, 4], { dur: 1.0 }).face('calm');
  ru.at(W.aldo - 0.2).lookAt([-1.2, 1.5, 4], { dur: 1.0 }).face('smug');
  gz.at(W.rustichini + 0.3).lookAt(ru, { dur: 0.7 });
  ru.at(W.test - 0.5).lookAt(MODEL_C, { dur: 3.4 }).face('think');
  gz.at(W.test - 0.4).point(MODEL_C, { hand: 'L', hold: 1.1 }).lookAt(MODEL_C, { dur: 3.2 }).face('think');
  gz.at(W.six2 - 0.35).reach([TB[0] - 0.42, TOPY + 0.22, TB[1] - 0.52], { hand: 'L', hold: 1.2 });
  ru.at(W.notice).nod(2).face('happy');
  // s6: at the board; Rustichini follows the red row as it climbs, then points at the flat blue row
  gz.at(CUT.s6 - 0.02).stand(GZ_B);
  ru.at(CUT.s6 - 0.02).stand(RU_B);
  gz.at(CUT.s6 + 0.1).lookAt([BOARD[0] - 0.5, 1.9, BACK], { dur: 4.6 }).face('think');
  ru.at(CUT.s6 + 0.1).lookAt([BOARD[0] + 0.3, 1.9, BACK], { dur: W.centres - CUT.s6 - 0.2 }).face('think');
  ru.at(W.centres - 0.15).point([BOARD[0] + 0.5, 1.0, BACK], { hand: 'R', hold: 1.7 }).lookAt([BOARD[0] + 0.5, 1.0, BACK], { dur: 1.2 });
  ru.at(W.nothing).lookAt([1.2, 1.5, 4], { dur: 1.3 }).face('smug');
  // s8: four more weeks: he follows the new bars as they come in; then turns to us
  gz.at(CUT.s8 - 0.02).stand(GZ_B).face('think');
  ru.at(CUT.s8 - 0.02).stand(RU_B).face('think');
  const T17 = W.counted; // the four new weeks grow in one after another
  ru.at(CUT.s8 + 0.1).lookAt([BOARD[0] + tally.X0 + 18 * tally.PITCH, BOARD[1] + 0.75, BACK], { dur: W.higher - CUT.s8 - 0.3 });
  ru.at(W.higher + 0.2).point([BOARD[0] + 0.95, 2.0, BACK], { hand: 'R', hold: 1.4 }); // after the close-up, so his hand stays out of it
  ru.at(W.higher - 0.1).lookAt([1.2, 1.5, 4], { dur: 1.6 }).face('worried');
  gz.at(W.higher + 0.3).nod(2);

  // the flags on the model and the bars on the board. Weeks 1 to 4 are there at once, 5 to 8 climb on "climbed for
  // three or four weeks", 9 to 16 fill in on "then stayed up"; 17 to 20 in s8.
  const barAt = (k) => (k < 4 ? CUT.s6 + 0.05 + k * 0.07 : k < 8 ? W.climbed + (k - 4) * 0.33 : W.then - 0.12 + (k - 8) * 0.075);
  timed.push((t) => {
    for (let i = 0; i < 6; i++) model.flagUp(i, t >= CUT.s5 ? 1 : seg(t, W.six2 + i * 0.16, W.six2 + i * 0.16 + 0.35));
    for (let row = 0; row < 2; row++) for (let k = 0; k < 20; k++) {
      let u = 0;
      if (k < 16) u = t < CUT.s6 ? 0 : seg(t, barAt(k), barAt(k) + 0.3);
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
    // the two economists at their model; a push down over the model as six houses raise their flags
    { name: 'office: Gneezy and Rustichini test a fix; six centres get a notice', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: OFFICE, shadow: 9, pace: 'push',
      T: [CUT.s4, W.aldo, W.test, W.six2, W.wentUp, CUT.s5],
      pos: [[-1.5, 2.3, 3.9], [-1.4, 2.3, 3.5], [-1.3, 2.35, 3.0], [-1.22, 2.5, 2.3], [-1.18, 2.5, 2.0], [-1.18, 2.48, 1.9]],
      look: [[-1.3, 1.05, -1.6], [-1.32, 1.05, -1.6], [-1.3, 1.02, -1.45], [-1.3, 1.1, -1.25], [-1.3, 1.12, -1.2], [-1.3, 1.12, -1.2]],
      fov: [34, 34, 34, 37, 37, 37], focus: [5.6, 5.2, 4.7, 3.8, 3.5, 3.4], K: 55, band: 0.05 },
    // the board, both rows stacked in the tall frame: a push in as the red row climbs and stays up, then back and a
    // little right to take in Rustichini pointing at the flat blue row (the rows sit high: captions run below them)
    { name: 'office: the board; the fined centres climb, then stay up; the others stay flat', from: CUT.s6, to: CUT.s7, in: 'cut', mood: OFFICE, shadow: 9, pace: 'push',
      T: [CUT.s6, W.weeks, W.stayedUp + 0.2, W.noFine + 0.2, W.changed, CUT.s7],
      pos: [[0.8, 1.35, 3.0], [0.82, 1.35, 2.55], [0.83, 1.35, 2.45], [1.08, 1.35, 3.4], [1.15, 1.35, 3.6], [1.15, 1.35, 3.65]],
      look: [[0.78, 1.0, -2.95], [0.8, 1.0, -2.95], [0.81, 1.0, -2.95], [1.08, 1.0, -2.95], [1.15, 1.0, -2.95], [1.15, 1.0, -2.95]],
      fov: 44, focus: [5.9, 5.5, 5.4, 6.3, 6.5, 6.6], K: 45, band: 0.06 },
    // four more weeks: close on weeks 17 to 20 of both rows, then back to the same wide for the verdict
    { name: 'office: four more weeks, the fine gone, still higher', from: CUT.s8, to: CUT.s9, in: 'cut', mood: OFFICE, shadow: 9, pace: 'push',
      T: [CUT.s8, W.fourMore, W.weeks2 + 0.3, W.higher + 0.5, W.noFine2, CUT.s9],
      pos: [[1.5, 1.42, -0.3], [1.5, 1.42, -0.68], [1.5, 1.42, -0.72], [1.2, 1.36, 3.2], [1.15, 1.35, 3.6], [1.15, 1.35, 3.65]],
      look: [[1.5, 1.4, -2.95], [1.5, 1.4, -2.95], [1.5, 1.4, -2.95], [1.2, 1.02, -2.95], [1.15, 1.0, -2.95], [1.15, 1.0, -2.95]],
      fov: 44, focus: [2.6, 2.25, 2.2, 6.1, 6.5, 6.6], K: 45, band: 0.06 },
  ];
  const labels = [
    ['URI GNEEZY', { at: [GZ.at[0] - 0.1, 1.95, GZ.at[2]], from: W.uri, to: W.test - 0.4, size: 0.042, rim: '#7fc4f0' }],
    ['ALDO RUSTICHINI', { at: [RU.at[0] + 0.15, 2.12, RU.at[2]], from: W.aldo, to: W.test - 0.4, size: 0.042, rim: '#7fc4f0' }],
    ['TESTING A FIX', { at: [TB[0], 1.75, TB[1] - 0.6], from: W.test - 0.3, to: W.six2 - 0.1, size: 0.046, rim: '#f6c35a' }],
    ['6 OF 10 CENTRES: A FINE', { at: [TB[0], TOPY + 0.42, TB[1] + 0.25], from: W.six2, to: CUT.s5 - 0.05, size: 0.046, rim: '#ff6b5a', icon: 'dot' }],
    ['3 TO 4 WEEKS UP', { at: B(colX(5.5), 0.86), from: W.three, to: W.then - 0.05, size: 0.05, rim: '#ff6b5a', icon: 'tri' }],
    ['STAYED UP', { at: B(colX(11.5), 0.9), from: W.stayedUp - 0.1, to: W.centres - 0.1, size: 0.05, rim: '#ff6b5a' }],
    ['NO SUCH RISE', { at: B(colX(13), -0.22), from: W.nothing, to: CUT.s7 - 0.05, size: 0.05, rim: '#49d67c', icon: 'tick' }],
    ['+4 WEEKS', { at: B(colX(17.5), 0.86), from: W.fourMore, to: W.latePickups2 - 0.1, size: 0.055, rim: '#f6c35a' }],
    ['FINE GONE', { at: B(colX(17.5), 0.86), from: W.latePickups2, to: W.higher - 0.1, size: 0.055, rim: '#7fc4f0' }],
    ['STILL HIGHER', { at: B(colX(17.5), 0.88), from: W.higher, to: CUT.s9 - 0.05, size: 0.055, rim: '#ff6b5a', icon: 'tri' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
