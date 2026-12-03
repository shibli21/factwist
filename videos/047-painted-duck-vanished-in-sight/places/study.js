// 047 place: ROOSEVELT'S STUDY, 1911 (the video's one flash: a jump in time). Dark green walls, bookcases, mounted
// antlers, a globe, a green-shaded lamp. One visit (CUT.s6): Roosevelt, standing behind his desk, reads Thayer's
// flamingo plate, scoffs, slaps it ("Flamingos?"), laughs; then the stack of his printed pages grows on the desk.
// Depth plan: Roosevelt behind the desk (upper middle), the open book and the page stack on the desk in front (low,
// near). The camera starts on him and slides down and in to the stack for "over 100 pages".
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, F, paint, matte, mapped, brass, glass, canvasTex, signTex, rng, TAU, seg, sm,
  ROOSEVELT, roomShell, treeView, openBook, drawPlatePage, drawText, bookPile, painting,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LAMP = {
  ...MOOD.ROOM, sunDir: dir(-30, 46), sun: '#ffe0b0', sunI: 2.3, top: '#7a6a5a', hor: '#d8b890', gnd: '#3a2e26', envI: 0.95,
  haze: '#b89a7a', hazeD: 0.004, charTint: '#fff0d8', charShadow: [0.64, 0.6, 0.66], bloom: 0.6, exposure: 0.95, sat: 1.08,
};
const BACK = -2.6;
const DESK = [0, 0, -0.75];
const TR = [0.0, 0, -1.42];

export function buildStudy() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -3.6, x1: 3.6, back: BACK, front: 4, h: 3.4, wall: '#4a6a56', dado: '#5a3a24', floor: '#6a4428', windows: [{ x: 2.1, w: 1.4, y0: 1.0, y1: 2.8 }], view: treeView(7, { top: '#b9c8d8', low: '#f2e6cc' }), seed: 5 });
  g.add(room.g);
  g.add(at(F.rug(3.6, 2.6, { seed: 7, field: '#7a2e2a', border: '#2a3450', cream: '#d9c8a2' }), 0, 0.004, -0.4));
  // the desk and what is on it
  const desk = F.desk({ w: 1.9, d: 0.95, h: 0.8, base: F.WALNUT, leather: '#2f4a3b', seed: 4 });
  at(desk, ...DESK);
  g.add(desk);
  const TOP = 0.8;
  const book = openBook(drawText, drawPlatePage, { w: 0.5, d: 0.36, thick: 0.03, cover: '#3a2a4a' });
  at(book, -0.1, TOP, -0.88, 0.05);
  g.add(book);
  const PLATE = [-0.1 + 0.13, TOP + 0.045, -0.88];
  g.add(at(F.bankersLamp({ green: '#0f8048' }), -0.7, TOP, -0.95, 0.3), at(F.inkwell(), 0.62, TOP, -1.0), at(F.fountainPen(), 0.3, TOP, -0.5, 0.6));
  g.add(at(bookPile(3, 2, 0.3), -0.68, TOP, -0.5, 0.3), at(F.cup('#2f4a6a'), 0.72, TOP, -0.95));
  // the stack of printed pages: it grows on "over 100 pages" (1911, 113 pages)
  const stack = new THREE.Group();
  at(stack, 0.42, TOP, -0.78, -0.15);
  g.add(stack);
  const sheets = [];
  for (let i = 0; i < 24; i++) {
    const s = M(rbox(0.3, 0.006, 0.4, 0.002), matte(i % 2 ? '#efe6d0' : '#e6dcc4', 0.8), { at: [((i * 37) % 7 - 3) * 0.003, 0.003 + i * 0.0062, ((i * 53) % 5 - 2) * 0.003], rot: [0, ((i * 29) % 9 - 4) * 0.01, 0] });
    stack.add(s); sheets.push(s);
  }
  const title = F.card(canvasTex(300, 400, (c, w, h) => {
    c.fillStyle = '#efe6d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2430'; c.textAlign = 'center';
    c.font = `800 ${w * 0.075}px Poppins, sans-serif`; c.fillText('REVEALING AND', w / 2, h * 0.16); c.fillText('CONCEALING', w / 2, h * 0.24); c.fillText('COLORATION', w / 2, h * 0.32);
    c.font = `700 ${w * 0.055}px Poppins, sans-serif`; c.fillText('T. ROOSEVELT', w / 2, h * 0.44); c.fillText('1911', w / 2, h * 0.52);
    c.fillStyle = 'rgba(42,32,38,0.5)'; for (let y = h * 0.62; y < h * 0.94; y += h * 0.04) c.fillRect(w * 0.12, y, w * 0.76, h * 0.012);
  }), 0.28, 0.38, { flat: true, rough: 0.7 });
  stack.add(title);
  const grow = (t) => 0.15 + 0.85 * sm(seg(t, W.printed - 0.2, W.pages + 0.3));
  timed.push((t) => {
    const n = Math.max(3, Math.round(sheets.length * grow(t)));
    sheets.forEach((s, i) => { s.visible = i < n; });
    title.position.y = 0.0065 + n * 0.0062;
  });
  // behind him: bookcases, the antlers, a framed print, the window; a globe and a chair; a stuffed bird on a shelf
  g.add(at(F.bookcase({ w: 1.5, h: 2.5, shelves: 5, seed: 3 }), -2.4, 0, BACK + 0.2), at(F.bookcase({ w: 1.2, h: 2.5, shelves: 5, seed: 8 }), 0.4, 0, BACK + 0.2));
  const antlers = G(M(rbox(0.36, 0.42, 0.04, 0.02), F.wood('#5a3a24', 9), { at: [0, 0, 0.02] }), M(new THREE.SphereGeometry(0.1, 14, 10), matte('#7a5a3a', 0.8), { at: [0, 0.02, 0.1], scale: [1, 1.2, 1] }));
  for (const s of [-1, 1]) {
    antlers.add(M(new THREE.TorusGeometry(0.32, 0.022, 6, 16, 1.6), matte('#e8dcc0', 0.6), { at: [s * 0.08, 0.1, 0.12], rot: [0, 0, s > 0 ? 0.1 : Math.PI - 1.7] }));
    for (let k = 0; k < 3; k++) antlers.add(M(new THREE.ConeGeometry(0.018, 0.16, 6), matte('#e8dcc0', 0.6), { at: [s * (0.16 + k * 0.08), 0.32 + k * 0.05, 0.12], rot: [0, 0, -s * 0.3] }));
  }
  room.wall(-1.0, 2.75, antlers, 0.02);
  room.wall(-0.9, 1.75, painting(0.6, 0.45, (c, w, h) => { c.fillStyle = '#c9b88a'; c.fillRect(0, 0, w, h); c.fillStyle = '#6a5a3a'; c.beginPath(); c.moveTo(0, h * 0.7); c.lineTo(w * 0.3, h * 0.35); c.lineTo(w * 0.55, h * 0.6); c.lineTo(w * 0.8, h * 0.3); c.lineTo(w, h * 0.7); c.lineTo(w, h); c.lineTo(0, h); c.fill(); }), 0.02);
  g.add(at(F.globe({ r: 0.24, seed: 2 }), 1.6, 0, -1.1), at(F.sideChair({ seat: 0.5, base: F.WALNUT, pad: '#7a3b34' }), -1.5, 0, -0.9, 0.6));
  const eagle = G(M(new THREE.SphereGeometry(0.12, 16, 12), matte('#5a4030', 0.7), { at: [0, 0.14, 0], scale: [1, 1.3, 0.9] }), M(new THREE.SphereGeometry(0.07, 14, 10), matte('#f4f1ea', 0.6), { at: [0, 0.32, 0.02] }), M(new THREE.ConeGeometry(0.025, 0.06, 8).rotateX(Math.PI / 2), paint('#e0b04a'), { at: [0, 0.31, 0.09] }), M(cyl(0.1, 0.04, 16), F.wood('#3a2a1a', 3), { at: [0, 0.02, 0] }));
  g.add(at(eagle, 0.15, 2.52, BACK + 0.25));
  g.add(at(F.wallClock(0.2), 2.9, 2.2, BACK + 0.02), at(F.coatStand({ coat: '#3a3a40', scarf: '#7a2a2a', hat: '#2a2428' }), 3.1, 0, -0.6), at(F.wasteBasket({ color: '#3a4a3a', seed: 3 }), 1.1, 0, -1.4));
  g.add(at(F.radiator({ w: 1.0 }), 2.1, 0, BACK + 0.12));

  // ---- Roosevelt ----
  const cast = makeCast(g);
  const tr = cast.add('roosevelt', makeStickman(ROOSEVELT), { at: TR, yaw: 0, face: 'think' });
  tr.at(CUT.s6 - 1).lookAt(PLATE, { dur: W.scoffed - CUT.s6 + 0.8 }).face('think');
  tr.at(W.president).face('smug');
  tr.at(W.scoffed - 0.1).lookAt([0.2, 1.5, 3], { dur: 0.8 }).face('smug');
  tr.at(W.flamingos3 - 0.35).tap(PLATE, [W.flamingos3, W.flamingos3 + 0.3], { hand: 'R' });
  tr.at(W.flamingos3 - 0.1).says(0.7);
  tr.at(W.wildest - 0.1).laugh(1.3);
  tr.at(W.wildest).says(1.9);
  tr.at(W.absurdities + 0.5).face('smug').lookAt([0.4, 1.0, -0.2], { dur: 2.0 });
  tr.at(W.printed - 0.4).reach(() => [0.42, TOP + 0.03 + 0.15 * grow(W.pages + 0.3), -0.85], { hand: 'L', hold: 1.6 });
  tr.at(W.pages + 0.4).foldArms({ dur: 2.4 }).lookAt([0.4, 1.5, 2.6], { dur: 1.4 }).face('smug');

  const shots = [
    { name: "study, 1911: Roosevelt scoffs; his 113 pages", from: CUT.s6, to: CUT.s7, in: 'flash', mood: LAMP, shadow: 7, pace: 'push',
      T: [CUT.s6, W.scoffed, W.flamingos3, W.absurdities, W.y1911, W.pages, CUT.s7],
      pos: [[0.35, 1.62, 2.4], [0.3, 1.58, 2.0], [0.22, 1.52, 1.55], [0.2, 1.5, 1.45], [0.35, 1.45, 1.35], [0.38, 1.42, 1.15], [0.38, 1.42, 1.1]],
      look: [[0.0, 1.12, -1.4], [0.0, 1.1, -1.4], [-0.02, 1.02, -1.2], [0.0, 1.05, -1.4], [0.25, 1.05, -1.0], [0.28, 1.02, -0.9], [0.28, 1.02, -0.9]],
      fov: [34, 34, 36, 34, 42, 44, 44], focus: [3.9, 3.4, 2.8, 2.9, 2.5, 2.3, 2.25], K: 50, band: 0.05 },
  ];
  const labels = [
    ['THEODORE ROOSEVELT', { at: [TR[0], 2.05, TR[2]], from: W.theodore, to: W.president - 0.22, size: 0.048 }],
    ['FORMER PRESIDENT', { at: [TR[0], 2.05, TR[2]], from: W.president, to: W.flamingos3 - 0.15, size: 0.045, rim: '#f6c35a' }],
    ['1911', { at: [0.55, 1.45, -0.75], from: W.y1911, to: W.pages - 0.1, size: 0.07, rim: '#f6c35a' }],
    ['113 PAGES', { at: [0.5, 1.28, -0.7], from: W.pages - 0.05, to: CUT.s7 - 0.05, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
