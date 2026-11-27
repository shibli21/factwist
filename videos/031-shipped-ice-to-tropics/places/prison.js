// 031 place: the DEBTORS' PRISON, Boston. One visit, one flight (CUT.s6):
//   close on the ledger's loss, back out through the open cell door to Tudor slumped at his little table behind the bars,
//   and on "But Tudor kept at it" he takes up the pen and writes. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, crate, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint, smoke } from '@kit/toy/fx.js';
import { makeRat, ratRun } from '@kit/toy/animals.js';
import { lightShaft, inkwell, fountainPen, paperStack, wallClock } from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { ledger, barrel, WALNUT } from '../props.js';
import { TUDOR } from './boston.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const CELL = { ...MOOD.ROOM, sunI: 2.1, top: '#a08a74', hor: '#e8d2b0', haze: '#c9b090', hazeD: 0.003, envI: 1.1, exposure: 1.06 };
const SUN = sunAt(CELL, 18, 46);
const TUDOR_CELL = { ...TUDOR, hat: undefined, scarf: undefined, costume: { kind: 'suit', jacket: '#3a4566', tie: '#7a2a2a', shirt: '#ece4d2' } };

export function buildPrison() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const r = rng(13);

  // ---- the room: stone floor, brick walls with a plaster band, the bars across the front ----
  const flagTex = canvasTex(512, 512, (c, w, h) => {
    const rr = rng(2), col = new THREE.Color();
    c.fillStyle = '#6f665e'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 128) for (let x = (y / 128) % 2 ? -64 : 0; x < w; x += 128) { col.set('#b3a796').offsetHSL(0, (rr() - 0.5) * 0.06, (rr() - 0.5) * 0.12); c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 4, y + 4, 120, 120); }
  }, { repeat: [6, 6] });
  g.add(M(new THREE.PlaneGeometry(14, 14), mapped(flagTex, 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.5], cast: false }));
  const brick = canvasTex(512, 512, (c, w, h) => {
    const rr = rng(5), col = new THREE.Color();
    c.fillStyle = '#c9b8a2'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 20) for (let x = (y / 20) % 2 ? -20 : 0; x < w; x += 40) { col.set('#b8664a').offsetHSL((rr() - 0.5) * 0.03, (rr() - 0.5) * 0.12, (rr() - 0.5) * 0.14); c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 1.5, y + 1.5, 37, 17); }
  }, { repeat: [3, 2] });
  const wallM = mapped(brick, 0.9);
  g.add(M(rbox(5, 3.6, 0.3, 0.02), wallM, { at: [0, 1.8, -3.35] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.3, 3.6, 8.4, 0.02), wallM, { at: [s * 2.45, 1.8, 0.7] }));
  g.add(M(rbox(4.6, 0.5, 0.04, 0.01), matte('#e6dcc8', 0.9), { at: [0, 3.35, -3.18] }));
  // the high barred window and its warm shaft of light
  g.add(M(rbox(1.1, 0.75, 0.32, 0.02), matte('#f6ead0', 1), { at: [-0.6, 2.75, -3.33] }), M(new THREE.PlaneGeometry(1.0, 0.65), glow('#fff2d0', 1.4), { at: [-0.6, 2.75, -3.17], cast: false }));
  for (let i = 0; i < 5; i++) g.add(M(cyl(0.02, 0.75, 6), iron(), { at: [-1.0 + i * 0.2, 2.75, -3.14] }));
  const shaft = lightShaft({ from: [-1.1, -0.1, 2.4, 3.1], dirn: [0.3, -0.9, 0.9], len: 4, color: '#ffe0a8', opacity: 0.05, sheets: 6 });
  shaft.position.z = -3.16;
  g.add(shaft);
  // the bars, with the door standing open on its hinges at the right
  const ironM = iron(0.35);
  for (let x = -2.25; x <= 2.3; x += 0.2) { if (x > -0.3 && x < 0.8) continue; g.add(M(cyl(0.025, 3.4, 8), ironM, { at: [x, 1.7, 0.2] })); }
  for (const y of [0.15, 1.9, 3.3]) for (const [x0, x1] of [[-2.3, -0.3], [0.8, 2.3]]) g.add(M(rbox(x1 - x0, 0.06, 0.06, 0.01), ironM, { at: [(x0 + x1) / 2, y, 0.2] }));
  g.add(M(rbox(1.1, 0.08, 0.08, 0.01), ironM, { at: [0.25, 2.35, 0.2] }));
  const door = new THREE.Group();
  for (let i = 0; i < 5; i++) door.add(M(cyl(0.025, 2.2, 8), ironM, { at: [-0.1 - i * 0.2, 1.15, 0] }));
  for (const y of [0.15, 1.15, 2.2]) door.add(M(rbox(1.0, 0.06, 0.06, 0.01), ironM, { at: [-0.5, y, 0] }));
  door.add(M(rbox(0.16, 0.22, 0.08, 0.02), brass(0.25), { at: [-0.92, 1.15, 0.03] }));
  door.position.set(0.8, 0, 0.2);
  door.rotation.y = 2.4;
  g.add(door);
  // the corridor outside: a keyring on a hook, a lamp, the gaoler's stool, a bucket
  const keys = G(M(new THREE.TorusGeometry(0.08, 0.012, 6, 16), brass(0.2)), M(rbox(0.03, 0.16, 0.01, 0.005), brass(0.2), { at: [0.02, -0.12, 0] }), M(rbox(0.03, 0.14, 0.01, 0.005), brass(0.2), { at: [-0.03, -0.11, 0.01], rot: [0, 0, 0.3] }));
  at(keys, 2.28, 1.55, 1.3, -Math.PI / 2);
  g.add(keys, M(cyl(0.015, 0.1, 6), iron(), { at: [2.29, 1.64, 1.3], rot: [0, 0, Math.PI / 2] }));
  const lamp = G(M(cyl(0.11, 0.26, 8), glow('#ffcf7a', 1.8)), M(new THREE.ConeGeometry(0.15, 0.14, 8), brass(0.2), { at: [0, 0.2, 0] }), M(cyl(0.13, 0.03, 8), brass(0.2), { at: [0, -0.14, 0] }), M(rbox(0.36, 0.03, 0.03, 0.01), iron(), { at: [0.16, 0.25, 0] }));
  at(lamp, -2.1, 2.3, 1.1, Math.PI);
  g.add(lamp);
  const stool = (x, z) => at(G(M(cyl(0.2, 0.05, 14), paint(WALNUT, { roughness: 0.5 }), { at: [0, 0.46, 0] }), ...[0, 2.1, 4.2].map((a) => M(cyl(0.022, 0.46, 6), paint(WALNUT), { at: [Math.cos(a) * 0.13, 0.23, Math.sin(a) * 0.13] }))), x, 0, z);
  g.add(stool(-1.6, 1.9));
  g.add(at(G(M(lathe([[0.16, 0], [0.2, 0.32], [0.19, 0.32], [0.15, 0.02], [0, 0.02]], 16), paint('#7a7f86', { roughness: 0.4, side: THREE.DoubleSide })), M(new THREE.TorusGeometry(0.17, 0.008, 5, 16, Math.PI), iron(), { at: [0, 0.32, 0] })), 1.7, 0, 1.6));

  // ---- inside the cell: a cot with a blanket, a table, a stool, a jug and cup, a candle, the ledger, his hat on a peg ----
  const cot = G(M(rbox(1.8, 0.1, 0.8, 0.02), paint(WALNUT, { roughness: 0.5 }), { at: [0, 0.42, 0] }), M(rbox(1.7, 0.12, 0.72, 0.05), matte('#c9bfa8', 0.95), { at: [0, 0.52, 0] }), M(rbox(1.0, 0.06, 0.74, 0.03), matte('#5a2e2e', 0.9), { at: [0.3, 0.6, 0] }), M(rbox(0.4, 0.14, 0.5, 0.06), matte('#e9e2d2', 0.95), { at: [-0.62, 0.64, 0] }));
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) cot.add(M(rbox(0.06, 0.42, 0.06, 0.01), paint(WALNUT), { at: [a * 0.85, 0.21, b * 0.35] }));
  at(cot, -1.25, 0, -2.75);
  g.add(cot);
  const TBL = [0.6, -1.05];
  const table = G(M(rbox(1.1, 0.06, 0.6, 0.02), paint('#7a4a2c', { roughness: 0.45 }), { at: [0, 0.74, 0] }));
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) table.add(M(rbox(0.06, 0.72, 0.06, 0.01), paint('#7a4a2c'), { at: [a * 0.48, 0.36, b * 0.24] }));
  at(table, TBL[0], 0, TBL[1]);
  g.add(table, stool(TBL[0], TBL[1] - 0.6));
  const book = ledger();
  at(book, TBL[0] - 0.05, 0.77, TBL[1] + 0.03, 0);
  g.add(book);
  const candle = G(M(cyl(0.05, 0.03, 12), brass(0.2)), M(cyl(0.03, 0.18, 10), matte('#f2ead6', 0.6), { at: [0, 0.1, 0] }), M(new THREE.SphereGeometry(0.022, 8, 6), glow('#ffd27a', 4), { at: [0, 0.22, 0], scale: [1, 1.6, 1] }));
  at(candle, TBL[0] + 0.42, 0.77, TBL[1] - 0.12);
  g.add(candle);
  const ink = inkwell();
  at(ink, TBL[0] + 0.36, 0.77, TBL[1] + 0.12);
  g.add(ink);
  const pen = fountainPen();
  at(pen, TBL[0] + 0.34, 0.86, TBL[1] + 0.1);
  pen.rotation.z = 0.4;
  g.add(pen);
  const jug = G(M(lathe([[0.1, 0], [0.13, 0.08], [0.12, 0.22], [0.07, 0.3], [0.08, 0.34], [0, 0.34]], 16), paint('#c9b89a', { roughness: 0.4 })), M(new THREE.TorusGeometry(0.06, 0.015, 5, 10, Math.PI), paint('#c9b89a'), { at: [0.12, 0.2, 0], rot: [0, 0, -Math.PI / 2] }));
  at(jug, TBL[0] - 0.42, 0.77, TBL[1] - 0.15);
  g.add(jug, M(cyl(0.045, 0.09, 12, 0.05), steel(0.35), { at: [TBL[0] - 0.25, 0.815, TBL[1] - 0.2] }));
  g.add(at(paperStack({ w: 0.24, d: 0.3, h: 0.05, seed: 4 }), TBL[0] - 1.8, 0.66, -2.65, 0.3));
  // a peg rail on the back wall with his top hat and coat; a clock; a pail; straw on the floor; a crate of letters
  g.add(M(rbox(1.4, 0.08, 0.06, 0.01), paint(WALNUT), { at: [1.2, 1.9, -3.18] }));
  for (let i = 0; i < 4; i++) g.add(M(cyl(0.018, 0.12, 6), paint(WALNUT), { at: [0.7 + i * 0.33, 1.9, -3.12], rot: [Math.PI / 2, 0, 0] }));
  const hat = G(M(cyl(0.16, 0.3, 18, 0.17), paint('#1f1c24', { roughness: 0.35 }), { at: [0, 0.15, 0] }), M(cyl(0.25, 0.02, 20), paint('#1f1c24'), { at: [0, 0.0, 0] }), M(cyl(0.165, 0.05, 18), paint('#3a3040'), { at: [0, 0.04, 0] }));
  at(hat, 1.03, 1.93, -3.03);
  hat.rotation.x = 0.25;
  g.add(hat);
  g.add(M(rbox(0.5, 0.9, 0.12, 0.08), matte('#4a5a7a', 0.9), { at: [1.36, 1.5, -3.08] }), M(new THREE.TorusGeometry(0.06, 0.012, 5, 10), brass(0.2), { at: [1.36, 1.9, -3.0] }));
  const clock = wallClock(0.2);
  at(clock, -1.5, 2.4, -3.18);
  g.add(clock);
  for (let i = 0; i < 70; i++) { const x = -2.1 + r() * 1.8, z = -3.1 + r() * 1.0; g.add(M(cyl(0.006, 0.18, 3), matte('#d6b45a', 0.9), { at: [x, 0.01, z], rot: [Math.PI / 2, r() * 3, r() * 3], cast: false })); }
  g.add(at(crate(0.45, 9), 1.85, 0, -2.85, 0.2), at(barrel(0.6, 11), 1.9, 0, -2.2));
  g.add(M(new THREE.TorusGeometry(0.09, 0.018, 6, 14), iron(), { at: [-2.28, 0.5, -1.6], rot: [0, Math.PI / 2, 0] }), M(cyl(0.012, 0.5, 5), iron(), { at: [-2.28, 0.25, -1.55] }));
  // a rat noses along the back wall
  const rat = makeRat({ size: 0.22, seed: 3 });
  g.add(rat.g);
  const ratT = { path: [[-2.0, 0, -3.0], [-1.0, 0, -2.95], [-0.3, 0, -3.05]], t0: CUT.s6 + 0.6, speed: 0.6 };

  // ---- Tudor at the table: slumped, then the pen ----
  const tudor = cast.add('tudor', makeStickman(TUDOR_CELL), { at: [TBL[0], 0, TBL[1] - 0.6], yaw: 0, face: 'sad' });
  tudor.at(-1).sit({ seat: 0.5, at: [TBL[0], 0, TBL[1] - 0.6], yaw: 0, lean: 0.12 });
  tudor.at(-1).lookAt([TBL[0] - 0.05, 0.75, TBL[1] + 0.05], { dur: W.but - CUT.s6 + 1 });
  tudor.at(W.lost + 0.2).reach([TBL[0] - 0.3, 0.8, TBL[1] - 0.05], { hand: 'L', hold: 3.0 });
  tudor.at(W.years).shakeHead(2);
  tudor.at(W.debtors).face('worried');
  tudor.at(W.but - 0.05).face('stern').lookAt([0.3, 1.6, 1.6], { dur: 0.45 });
  tudor.at(W.but + 0.1).pickUp(pen, { hand: 'R', dur: 0.3 });
  tudor.at(W.kept - 0.05).write([TBL[0] + 0.12, 0.79, TBL[1] + 0.0], { hand: 'R', dur: 1.0 });
  tudor.at(W.kept + 0.3).face('smug');

  const flame = smoke({ at: [TBL[0] + 0.42, 1.02, TBL[1] - 0.12], rate: 3, life: 1.2, rise: 0.35, drift: [0.03, 0], size: [0.02, 0.12], color: '#cfc6c0', opacity: 0.18, seed: 5, soft: true });
  g.add(flame.g);
  const stars = glint([{ at: [-0.92, 1.15, 0.85], size: 0.35, t0: W.prison - 0.1 }, { at: [2.28, 1.45, 1.28], size: 0.3, t0: W.landed }]);
  g.add(stars.g);

  const shots = [
    // ONE flight: close on the ledger's loss; back out through the open door to the bars; he takes up the pen
    { name: "prison: he lost money, and landed in debtors' prison; but he kept at it", from: CUT.s6, to: CUT.s7, in: 'flash', mood: SUN, shadow: 9, hazeD: 0.003,
      T: [CUT.s6, W.money + 0.2, W.years + 0.3, W.prison, CUT.s7],
      pos: [[0.8, 1.45, 0.45], [0.75, 1.5, 0.5], [0.45, 1.6, 0.6], [0.1, 1.72, 1.75], [0.3, 1.62, 1.45]],
      look: [[0.58, 0.95, -1.2], [0.58, 0.98, -1.3], [0.58, 1.05, -1.4], [0.45, 1.05, -1.4], [0.55, 1.08, -1.4]],
      fov: [40, 38, 38, 40, 38], focus: [1.65, 1.85, 2.1, 3.2, 2.9], K: [60, 60, 60, 60, 60], band: 0.05 },
  ];
  const labels = [
    ['LOSS', { at: [TBL[0] - 0.4, 1.2, TBL[1] + 0.1], from: W.lost, to: W.years, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ["DEBTORS' PRISON", { at: [0.25, 2.55, 0.2], from: W.debtors, to: W.but - 0.05, size: 0.05 }],
    ['KEPT AT IT', { at: [TBL[0], 1.9, TBL[1] - 0.6], from: W.kept, to: CUT.s7 - 0.04, size: 0.05, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      ratRun(rat, t, ratT);
      flame.update(t); stars.update(t);
    },
  };
}
