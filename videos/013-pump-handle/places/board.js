// 013 place: the GENERAL BOARD OF HEALTH, Whitehall, 1855. One flight (CUT.s9 to s10):
//   three officials go through the reports ("studied it all"); the chairman writes the conclusion in the report on its
//   stand ("and wrote:"), and the camera pushes in on the page as it appears: "we see no reason to adopt this belief".
// Local space: floor y = 0, back wall at z = -2.6, side walls at x = -3.4 and +3.4, cameras at +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { OFFICIAL, room, fireplace, candlestick, HEAVY } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const BOARD_LIGHT = {
  ...MOOD.ROOM, sunDir: dir(22, 40), sun: '#fff0d8', sunI: 2.7,
  top: '#6a7088', hor: '#dcd0b8', gnd: '#3a3438', glow: 0.6, disc: 0, envI: 1.0,
  haze: '#8a8478', hazeD: 0.01, charTint: '#fff6e6', charShadow: [0.68, 0.66, 0.72], bloom: 0.6, exposure: 1.06, sat: 1.08,
};
const ZB = -2.6, X0 = -3.4, X1 = 3.4, H = 3.8;
const DESK = { z: -1.15, h: 0.8 };
const STAND = [0.55, DESK.h, -0.98]; // the reading stand's foot on the desk
const TILT = 0.95; // how far the page leans back from upright

// the report's two pages; the right one ends with the conclusion
function pageTex(right) {
  return canvasTex(512, 720, (c, w, h) => {
    c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.textAlign = 'center';
    const lines = (y0, n, wid = 380) => { for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(42,36,48,0.42)'; c.fillRect((w - wid) / 2 + (i % 3) * 6, y0 + i * 30, wid - (i % 4) * 30, 9); } };
    if (!right) {
      c.font = `44px ${HEAVY}`; c.fillStyle = '#2a2430'; c.fillText('GENERAL BOARD', w / 2, 90); c.fillText('OF HEALTH', w / 2, 142);
      c.font = `30px ${HEAVY}`; c.fillText('CHOLERA OF 1854', w / 2, 210); c.fillStyle = '#a3322e'; c.fillText('REPORT · 1855', w / 2, 256);
      lines(310, 12);
    } else {
      lines(60, 9);
      c.fillStyle = '#2a2430'; c.font = `40px ${HEAVY}`;
      ['AFTER CAREFUL', 'INQUIRY, WE SEE', 'NO REASON TO', 'ADOPT THIS', 'BELIEF.'].forEach((t, i) => c.fillText(t, w / 2, 380 + i * 54));
    }
  });
}

export function buildBoard() {
  const { g } = room({ X0, X1, ZB, H, paper: '#2e4a5a', stripe: '#345466', dado: '#2a1e1a', floor: '#5a3a28', seed: 41 });
  const timed = [];
  // ---- walls: a tall window, the fireplace, the board's name, a map of London, bookcases ----
  const win = F.sashWindow({ w: 1.4, sill: 0.95, top: 3.1, blind: 2.85, wall: 0.2, curtain: '#7a2a2a' });
  win.position.set(-2.0, 0, ZB);
  g.add(win);
  g.add(M(new THREE.PlaneGeometry(1.5, 2.2), matte('#cfd8e0', 1, { emissive: new THREE.Color('#dfe6ee'), emissiveIntensity: 0.7 }), { at: [-2.0, 2.0, ZB - 0.21], cast: false }));
  g.add(F.lightShaft({ from: [-2.7, -1.3, 1.0, 3.0], dirn: [0.35, -0.7, 1], len: 4.5, opacity: 0.04 }).translateZ(ZB + 0.02));
  const fp = fireplace({ marble: '#d8d0c8' });
  at(fp, 1.6, 0, ZB + 0.18);
  g.add(fp);
  g.add(at(candlestick(false), 1.15, 1.22, ZB + 0.3), at(candlestick(false), 2.05, 1.22, ZB + 0.3));
  const clk = F.wallClock(0.15);
  clk.position.set(1.6, 1.37, ZB + 0.3); // on the mantel
  g.add(clk);
  g.add(M(new THREE.PlaneGeometry(2.2, 0.36), mapped(signTex(['GENERAL BOARD OF HEALTH'], { w: 1024, h: 168, bg: '#1e1a20', fg: '#f0c860', border: '#c9a040' }), 0.4), { at: [0, 3.25, ZB + 0.02], cast: false }));
  const lmap = F.framed(1.1, 0.8, (c, w, h) => { c.fillStyle = '#e9dcc0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a8aa0'; c.lineWidth = 18; c.beginPath(); c.moveTo(0, h * 0.7); c.bezierCurveTo(w * 0.3, h * 0.5, w * 0.6, h * 0.9, w, h * 0.6); c.stroke(); c.fillStyle = '#2a2430'; c.font = `${h * 0.12}px ${HEAVY}`; c.fillText('LONDON', w * 0.08, h * 0.2); }, { gilt: true, seed: 5 });
  lmap.position.set(1.6, 2.35, ZB);
  g.add(lmap);
  for (const [z, s] of [[-1.7, 11], [0.2, 12]]) g.add(at(F.bookcase({ w: 1.5, h: 2.4, seed: s }), X0 + 0.2, 0, z, Math.PI / 2));
  g.add(at(F.globe(), X1 - 0.6, 0, -2.0), at(F.coatStand({ coat: '#2a2a2a', scarf: '#2e4a6a', hat: '#1d1c24' }), X1 - 0.5, 0, -0.4));
  g.add(at(F.rug(4.2, 2.8, { seed: 13, field: '#5a2a2a', border: '#2a3a4a' }), 0, 0, -1.0));
  for (const [x, z, s] of [[-2.6, 0.2, 1], [-2.3, 0.5, 2], [2.4, -1.9, 3]]) g.add(at(F.paperStack({ w: 0.34, d: 0.44, h: 0.16 + s * 0.04, seed: 70 + s }), x, 0, z, s * 0.3));
  const st = F.smallTable({ w: 0.7, d: 0.5, h: 0.7 });
  at(st, 2.6, 0, 0.3);
  g.add(st, at(F.cup('#2e4a6a'), 2.5, 0.7, 0.3), at(F.inkPad(), 2.7, 0.7, 0.25));
  const L1 = new THREE.PointLight('#fff0d8', 3, 6, 2); L1.position.set(0, 2.6, -0.4);
  g.add(L1);

  // ---- the desk, its papers, Snow's book, the report on its reading stand ----
  const desk = F.desk({ w: 2.4, d: 1.0, h: DESK.h, seed: 9 });
  desk.position.set(0, 0, DESK.z);
  g.add(desk);
  g.add(at(F.inkwell(), 0.75, DESK.h, -1.35, 0.2), at(F.fountainPen(), 0.6, DESK.h + 0.01, -1.2, 0.8), at(candlestick(true), -0.95, DESK.h, -1.45));
  for (let i = 0; i < 4; i++) g.add(at(F.paperStack({ w: 0.3, d: 0.4, h: 0.06 + i * 0.03, seed: 80 + i }), -0.9 + (i % 2) * 0.05, DESK.h + i * 0.0, -0.95 - (i % 2) * 0.2, 0.1 * i));
  const snowBook = (title) => { const b = G(ink(M(rbox(0.2, 0.27, 0.04, 0.006), matte('#5a3a2a', 0.6)), 0.006)); b.add(M(new THREE.PlaneGeometry(0.16, 0.12), mapped(signTex(title, { w: 256, h: 192, bg: '#efe2c0', fg: '#2a2430', border: '#2a2430' }), 0.6), { at: [0, 0.04, 0.021], cast: false })); return b; };
  const book = snowBook(['SNOW', 'ON CHOLERA', '1855']);
  g.add(book);
  // the stand: a slanted board with a lip, and the open report on it
  const stand = new THREE.Group();
  stand.position.set(...STAND);
  g.add(stand);
  const tilt = new THREE.Group();
  tilt.rotation.x = -TILT;
  stand.add(tilt);
  tilt.add(M(rbox(0.9, 0.62, 0.03, 0.01), F.wood('#5a3020', 751), { at: [0, 0.31, -0.02] }));
  stand.add(M(rbox(0.9, 0.04, 0.06, 0.01), brass(0.2), { at: [0, 0.03, 0.05] }), M(rbox(0.08, 0.12, 0.3, 0.01), F.wood('#5a3020', 752), { at: [0, 0.06, -0.2] }));
  const pageW = 0.4, pageH = 0.56;
  const pages = [-1, 1].map((s) => { const m = M(new THREE.PlaneGeometry(pageW, pageH), mapped(pageTex(s > 0), 0.75), { at: [s * (pageW / 2 + 0.005), 0.31, 0.003], rot: [0, -s * 0.06, 0], cast: false }); tilt.add(m); return m; });
  // the conclusion appears as he writes it: a paper-coloured cover over its lines shrinks from left to right
  const LINE_Y = pageH * (0.5 - 475 / 720); // the conclusion's middle, in the page's own space
  const cover = M(new THREE.PlaneGeometry(1, 1), matte('#f4ecd8', 0.75), { cast: false });
  cover.geometry.translate(-0.5, 0, 0);
  cover.position.set(0.185, LINE_Y, 0.0015);
  pages[1].add(cover);
  const WR0 = W.wrote - 0.1, WR1 = W.belief + 0.15;
  timed.push((t) => { const k = clamp01((t - WR0) / (WR1 - WR0)); cover.visible = k < 0.999; cover.scale.set(Math.max(0.001, 0.37 * (1 - k)), 0.21, 1); });
  const PAGE_PT = (k) => { const v = new THREE.Vector3(pageW / 2 + 0.005 - 0.13 + 0.26 * k, 0.31 + LINE_Y, 0.02); v.applyAxisAngle(new THREE.Vector3(1, 0, 0), -TILT); return [STAND[0] + v.x, STAND[1] + v.y, STAND[2] + v.z]; };

  // ---- people ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const chair = add('chair', OFFICIAL[0], { at: [-0.25, 0, -1.78], yaw: 0, face: 'stern' });
  chair.at(-10).sit({ seat: 0.54, lean: 0.12 });
  g.add(at(F.swivelChair({ seat: 0.54 }), -0.25, 0, -1.86));
  const left = add('left', OFFICIAL[1], { at: [-1.4, 0, -1.25], yaw: 0.45, face: 'deadpan' });
  const right = add('right', OFFICIAL[2], { at: [1.45, 0, -1.55], yaw: -0.5, face: 'deadpan' });
  right.at(-10).sit({ seat: 0.5 });
  g.add(at(F.sideChair({ pad: '#2e4a6a' }), 1.5, 0, -1.65, -0.5));
  const stack = F.paperStack({ w: 0.26, d: 0.34, h: 0.08, seed: 91 });
  g.add(stack);
  cast.attach(stack, -10, left.actor.sockets.handL, { pos: [0, 0.06, 0.06], rot: [-1.2, 0, 0] });
  left.at(-1).carry({ hand: 'L', carry: [0.3, -0.12, 0.62] }).lookAt(stack);
  left.at(W.studied - 0.3).tap(stack, [W.studied - 0.05, W.studied + 0.3, W.studied + 0.65], { hand: 'R' });
  left.at(W.noReason).lookAt([0.3, 1.6, 3.5], { dur: 1.6 }).face('smug');
  cast.attach(book, -10, right.actor.sockets.handR, { pos: [0, 0.08, 0.04], rot: [-1.0, 0, 0] });
  right.at(-1).carry({ hand: 'R', carry: [0.45, -0.05, 0.65] }).lookAt(book);
  right.at(W.studied + 0.3).shakeHead(2);
  right.at(W.noReason - 0.2).lookAt(chair, { dur: 1.4 }).face('smug');
  chair.at(-1).lookAt([0.3, 1.45, 1.5]);
  // he writes the conclusion in the minute book in front of him; the printed report on the stand fills in with it
  const minutes = G(M(rbox(0.46, 0.04, 0.34, 0.008), matte('#2a3a5a', 0.6)), M(rbox(0.44, 0.03, 0.32, 0.004), matte('#f4ecd8', 0.8), { at: [0, 0.01, 0] }));
  at(minutes, -0.2, DESK.h + 0.02, -1.38, 0.05);
  g.add(minutes);
  chair.at(WR0 - 0.2).write([-0.15, DESK.h + 0.06, -1.36], { hand: 'R', dur: WR1 - WR0 + 0.2 }).lookAt([0.35, 1.05, -0.9], { dur: WR1 - WR0 + 0.2 });
  chair.at(WR1 + 0.1).lookAt([0.4, 1.35, 0.5], { dur: 1.2 }).face('smug').nod(1);

  const stars = glint([{ at: [0.75, DESK.h + 0.12, -1.35], size: 0.18, t0: W.studied }, { at: PAGE_PT(1), size: 0.15, t0: WR1 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [{
    name: 'board of health: studied it all; we see no reason to adopt this belief', from: CUT.s9, to: CUT.s10, in: 'cut', mood: BOARD_LIGHT, shadow: 8, hazeD: 0.01,
    T: [CUT.s9, W.studied, W.wrote, W.noReason, W.belief, CUT.s10],
    pos: [[1.1, 2.1, 5.8], [0.9, 1.9, 4.6], [0.8, 1.7, 3.4], [0.76, 1.6, 3.0], [0.74, 1.55, 2.5], [0.74, 1.55, 2.3]],
    look: [[0.45, 1.15, -1.3], [0.5, 1.12, -1.3], [0.6, 1.05, -1.25], [0.74, 0.95, -1.15], [0.74, 0.88, -1.1], [0.74, 0.85, -1.1]],
    fov: [34, 33, 34, 38, 38, 38], focus: [7.2, 6.0, 4.9, 4.2, 3.7, 3.5], K: [44, 48, 56, 64, 66, 66], pace: 'push', band: 0.07,
  }];
  const labels = [
    ['BOARD OF HEALTH · 1855', { at: [0, 2.6, -1.4], from: W.government - 0.05, to: W.wrote - 0.2, size: 0.05 }],
    ['REJECTED', { at: [0.74, 1.8, -1.0], from: W.adopt, to: CUT.s10 - 0.03, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
