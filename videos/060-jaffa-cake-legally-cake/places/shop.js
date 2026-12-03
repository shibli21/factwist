// 060 place: A BRITISH GROCER'S (no real shop). One tall shelf unit stacked in the tall frame: cakes on the top three
// shelves (CAKES: NO VAT), chocolate biscuits on the bottom two (CHOCOLATE BISCUITS: VAT). In front of it, at the
// right, a tasting table where the assistant halves a Jaffa Cake on a board, and its layers light up in turn.
// One flight (CUT.shop to CUT.office): the shelves top to bottom, then down and in to the board.
// Local space: floor y = 0, back wall z = BACK, the camera at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, signTex, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  ASSISTANT, jaffa, knife, carton, cakeDome, swissRoll, priceTag, shelfUnit, roomShell, streetView, seg, sm, lerp, TAU,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SHOP = {
  ...MOOD.ROOM, sunDir: dir(-30, 48), sun: '#fff6e6', sunI: 2.2, top: '#c9d6dc', hor: '#f0ece0', gnd: '#6a6a66', envI: 1.15,
  haze: '#e4e2da', hazeD: 0.004, charTint: '#fffaf0', charShadow: [0.74, 0.74, 0.8], bloom: 0.45, exposure: 0.95, sat: 1.15,
};
const BACK = -3.0;
const SHELF_Z = BACK + 0.24;
const TABLE = [0.62, 0, -0.62], TOP = 0.86;
const BOARD = [TABLE[0] - 0.05, TOP, TABLE[2] + 0.06];

export function buildShop() {
  const g = new THREE.Group(), timed = [];
  const tiles = canvasTex(256, 256, (c, w) => { const n = 8, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? '#e9e2d0' : '#3f6a7a'; c.fillRect(i * s, j * s, s, s); } }, { repeat: [3, 4] });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping;
  const room = roomShell({ x0: -2.6, x1: 2.6, back: BACK, front: 4.5, h: 3.2, wall: '#d7e6dc', dado: '#3f6a7a', seed: 6, floorMat: new THREE.MeshPhysicalMaterial({ map: tiles, roughness: 0.3, clearcoat: 0.5 }), holes: [{ x: -2.0, w: 0.9, y0: 1.1, y1: 2.5, kind: 'window' }], view: streetView(7) });
  g.add(room.g);

  // ---- the shelf unit: cakes on top, chocolate biscuits below ----
  const unit = shelfUnit({ w: 1.9, h: 2.2, d: 0.42, back: '#9cc0d0' });
  at(unit.g, 0, 0, SHELF_Z); g.add(unit.g);
  const [y0, y1, y2, y3, y4] = unit.y;
  const r = rng(5);
  const row = (y, make, n, x0 = -0.82, x1 = 0.82) => { for (let i = 0; i < n; i++) { const o = make(i); at(o, lerp(x0, x1, n > 1 ? i / (n - 1) : 0.5), y, SHELF_Z + 0.02 + (r() - 0.5) * 0.04, (r() - 0.5) * 0.12); g.add(o); } };
  const cakeCol = ['#e9b0c0', '#f4e0a0', '#c97a4a', '#f2f0e8'];
  row(y4, (i) => cakeDome(cakeCol[i % 4], i + 1), 4, -0.66, 0.66);
  row(y3, (i) => (i % 2 ? swissRoll(i) : carton({ w: 0.26, h: 0.18, d: 0.14, color: ['#c44140', '#e2a52c', '#7a4a8a'][i % 3], band: '#fbf2e2', word: ['SPONGE', 'FRUIT CAKE', 'MADEIRA'][i % 3] })), 5);
  row(y2, (i) => carton({ w: 0.24, h: 0.2, d: 0.14, color: ['#e2622c', '#2f6a8a', '#c44140', '#5a8a3a'][i % 4], band: '#f6d88a', word: ['CAKE', 'SPONGE', 'CAKE', 'BUNS'][i % 4] }), 6);
  row(y1, (i) => carton({ w: 0.22, h: 0.12, d: 0.12, color: ['#3a2016', '#5a2a1e', '#2f4a6a'][i % 3], band: '#e9c46a', word: 'CHOC' }), 7);
  row(y0, (i) => carton({ w: 0.26, h: 0.14, d: 0.12, color: ['#4a2418', '#2f2a4a', '#6a2a2a'][i % 3], band: '#f0b83a', word: 'BISCUITS' }), 6);
  // shelf tickets and two header boards
  for (const [y, i] of [[y4, 0], [y3, 1], [y2, 2], [y1, 3], [y0, 4]]) for (const x of [-0.55, 0.1, 0.6]) { const p = priceTag(['42p', '55p', '39p', '28p', '64p'][(i + Math.round(x * 10)) % 5], i < 3 ? '#f6e7a8' : '#f6c3a8'); p.position.set(x, y - 0.03, SHELF_Z + 0.218); g.add(p); }
  const head = (txt, y, bg) => { const m = M(new THREE.PlaneGeometry(1.1, 0.2), mapped(signTex([txt], { w: 640, h: 120, bg, fg: '#2a2430', border: '#2a2430' }), 0.6), { at: [0, y, SHELF_Z + 0.23], cast: false }); g.add(m); };
  head('CAKES', 2.36, '#f6e7a8');
  g.add(M(rbox(1.14, 0.24, 0.04, 0.01), paint('#2a2430'), { at: [0, 2.36, SHELF_Z + 0.205] }));
  // side shelving down the left wall, a fridge at the right, baskets, a till
  const side = shelfUnit({ w: 1.6, h: 1.8, d: 0.4, back: '#9cc0d0', shelves: [0.12, 0.6, 1.08, 1.56] });
  at(side.g, -2.38, 0, -1.1, Math.PI / 2); g.add(side.g);
  for (const [k, y] of side.y.entries()) for (let i = 0; i < 5; i++) { const o = carton({ w: 0.2, h: 0.16, d: 0.12, color: ['#c44140', '#2f6a8a', '#e2a52c', '#5a8a3a', '#7a4a8a'][(i + k) % 5], band: '#fbf2e2', word: ['TEA', 'JAM', 'OATS', 'RICE', 'SOUP'][(i + k) % 5] }); at(o, -2.38, y, -1.8 + i * 0.35, Math.PI / 2); g.add(o); }
  const fridge = G(M(rbox(0.9, 1.9, 0.7, 0.03), paint('#eef0f0'), { at: [0, 0.95, 0] }), M(rbox(0.8, 1.5, 0.02, 0.01), glass('#cfe6f0', 0.4), { at: [0, 1.05, 0.36], cast: false }), M(rbox(0.72, 1.4, 0.02, 0.01), glow('#e8f4ff', 0.9), { at: [0, 1.05, 0.3], cast: false }), M(cyl(0.015, 0.6, 8), steel(0.2), { at: [0.36, 1.1, 0.4] }));
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) fridge.add(M(cyl(0.05, 0.18, 12), paint(['#f4f1ea', '#e2a52c', '#c44140'][i]), { at: [-0.27 + k * 0.18, 0.55 + i * 0.45, 0.15] }));
  at(fridge, 2.1, 0, -2.4); g.add(fridge);
  const basket = () => G(M(rbox(0.46, 0.22, 0.32, 0.03), paint('#c44140', { roughness: 0.4 }), { at: [0, 0.11, 0] }), M(new THREE.TorusGeometry(0.16, 0.012, 6, 16, Math.PI), steel(0.3), { at: [0, 0.22, 0], rot: [0, Math.PI / 2, 0] }));
  for (let i = 0; i < 4; i++) g.add(at(basket(), -1.6, i * 0.12, 0.6, 0.1));
  const till = G(M(rbox(0.36, 0.24, 0.32, 0.03), paint('#5a5f66'), { at: [0, 0.12, 0] }), M(rbox(0.32, 0.1, 0.06, 0.01), matte('#1c1a20'), { at: [0, 0.3, -0.08], rot: [-0.4, 0, 0] }));
  const counter = G(M(rbox(1.3, 0.9, 0.6, 0.03), F.wood('#8a5a34', 21, 0.4, 0.5), { at: [0, 0.45, 0] }), M(rbox(1.36, 0.04, 0.66, 0.01), paint('#e9e2d0'), { at: [0, 0.92, 0] }));
  counter.add(at(till, 0.3, 0.94, 0));
  at(counter, -1.55, 0, -2.2); g.add(counter);
  room.wall(1.3, 2.45, F.card(F.labelTex(['FRESH TODAY'], { w: 320, h: 128, bg: '#f6c35a', fg: '#2a2430', border: '#2a2430' }), 0.5, 0.2, { flat: true }), 0.012);
  room.wall(-1.0, 2.6, F.wallClock(0.18), 0.02);
  for (const x of [-1.2, 0, 1.2]) g.add(at(F.pendant({ drop: 0.6, r: 0.18 }), x, 3.2, -1.2));

  // ---- the tasting table, a board, the Jaffa Cake that is halved ----
  const table = F.smallTable({ w: 0.9, d: 0.6, h: TOP, shelf: true, base: '#b88a52' });
  at(table, ...TABLE); g.add(table);
  const cloth = M(rbox(0.94, 0.01, 0.64, 0.004), matte('#f4ead6', 0.9), { at: [TABLE[0], TOP + 0.004, TABLE[2]] });
  g.add(cloth);
  const board = G(M(rbox(0.34, 0.02, 0.24, 0.006), F.wood('#c9a070', 22, 0.5, 0.5), { at: [0, 0.01, 0] }), M(cyl(0.012, 0.022, 10).rotateX(Math.PI / 2), F.wood('#8a5a34', 23), { at: [-0.19, 0.01, 0] }));
  at(board, BOARD[0], TOP + 0.009, BOARD[2]); g.add(board);
  const BT = TOP + 0.029; // board top
  const backH = jaffa(0.055, { half: 'back' }), frontH = jaffa(0.055, { half: 'back' });
  g.add(at(backH, BOARD[0] - 0.04, BT, BOARD[2]), frontH);
  // a plate of whole ones, a cake stand, napkins
  const plate = G(M(cyl(0.11, 0.015, 28), paint('#f4f1ea'), { at: [0, 0.0075, 0] }));
  for (let i = 0; i < 4; i++) { const j = jaffa(0.04); at(j, Math.cos(i * 1.6) * 0.05, 0.015, Math.sin(i * 1.6) * 0.05, i); plate.add(j); }
  g.add(at(plate, TABLE[0] + 0.28, TOP + 0.009, TABLE[2] - 0.12));
  g.add(at(cakeDome('#f4e0a0', 9), TABLE[0] - 0.32, TOP + 0.009, TABLE[2] - 0.15));
  g.add(M(rbox(0.12, 0.01, 0.12, 0.003), matte('#c44140', 0.9), { at: [TABLE[0] + 0.3, TOP + 0.014, TABLE[2] + 0.17], rot: [0, 0.3, 0] }));
  // the halves: whole until the knife; then the front half slides right and turns so both cut faces look at us
  const split = (t) => sm(seg(t, W.jaffa + 0.25, W.jaffa + 0.75));
  timed.push((t) => {
    const k = split(t);
    frontH.position.set(BOARD[0] - 0.04 + 0.13 * k, BT, BOARD[2] + 0.02 * Math.sin(Math.PI * k) + 0.004 * k);
    frontH.rotation.y = Math.PI * (1 + k);
  });

  // ---- the assistant: holds the knife, halves it ----
  const cast = makeCast(g);
  const asst = cast.add('asst', makeStickman(ASSISTANT), { at: [TABLE[0] + 0.12, 0, TABLE[2] - 0.62], yaw: -0.15, face: 'happy' });
  const kn = knife(0.22); g.add(kn);
  cast.attach(kn, -10, asst.actor.sockets.handR, 'tool');
  asst.at(-10).carry({ hand: 'R', carry: [0.4, -0.45, 0.5] });
  asst.at(-10).lookAt([0.3, 1.5, 2.6], { dur: 10 + W.chocolate });
  asst.at(W.chocolate).lookAt([BOARD[0], BT, BOARD[2]], { dur: 3.4 }).face('calm');
  asst.at(W.jaffa - 0.5).hammer([BOARD[0] - 0.02, BT + 0.1, BOARD[2] + 0.02], { hand: 'R', times: [W.jaffa + 0.22], lift: 0.4, after: 0.35 });
  asst.at(W.sponge - 0.2).reach([BOARD[0] - 0.14, BT + 0.02, BOARD[2] + 0.06], { hand: 'L', hold: 0.6 });
  asst.at(W.sponge + 0.6).lookAt([0.62, 1.3, 0.4], { dur: 3 }).face('happy');

  const shots = [
    // the shelves, top (cakes) to bottom (chocolate biscuits); then down and in to the board, where the layers light up
    { name: 'shop: cakes pay no VAT, chocolate biscuits do; a Jaffa Cake halved', from: CUT.shop, to: CUT.office, in: 'whip', dir: 1, mood: SHOP, shadow: 8, pace: 'push',
      T: [CUT.shop, W.novat, W.biscuits, W.jaffa + 0.5, W.sponge + 0.2, CUT.office],
      pos: [[0.1, 1.9, 2.7], [0.08, 1.85, 2.3], [0.06, 1.45, 2.15], [0.55, 1.25, 0.55], [0.56, 1.13, 0.05], [0.56, 1.12, -0.02]],
      look: [[0.0, 1.75, SHELF_Z], [0.0, 1.62, SHELF_Z], [0.0, 1.05, SHELF_Z], [0.56, 0.98, BOARD[2]], [0.58, 0.93, BOARD[2]], [0.58, 0.93, BOARD[2]]],
      fov: [38, 36, 38, 34, 32, 32], focus: [5.6, 5.1, 4.9, 1.6, 0.8, 0.75], K: [50, 50, 55, 55, 60, 60], band: 0.06 },
  ];
  const L = (dx, dy) => [BOARD[0] - 0.04 + dx, BT + dy, BOARD[2] + 0.02];
  const labels = [
    ['CAKES: NO VAT', { at: [0, 2.08, SHELF_Z + 0.3], from: W.novat, to: W.jaffa - 0.1, size: 0.05, rim: '#49d67c', icon: 'tick' }],
    ['CHOCOLATE BISCUITS: VAT', { at: [0, 0.82, SHELF_Z + 0.3], from: W.biscuits, to: W.jaffa - 0.1, size: 0.046, rim: '#ff6b5a', icon: 'x' }],
    ['SPONGE', { at: L(-0.1, 0.005), from: W.sponge, to: CUT.office - 0.06, size: 0.04, rim: '#f6c35a' }],
    ['ORANGE JAM', { at: L(-0.1, 0.03), from: W.orange, to: CUT.office - 0.06, size: 0.04, rim: '#ff9a3a' }],
    ['CHOCOLATE', { at: L(-0.1, 0.055), from: W.chocolate2, to: CUT.office - 0.06, size: 0.04, rim: '#b0785a' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
