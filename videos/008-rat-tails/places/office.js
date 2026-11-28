// 008 place: the RAT BOUNTY OFFICE in Hanoi, 1902. A lamp-lit colonial office with a long counter, the official
// behind it, a basket of tails on the counter and a door to the bright street on the right.
//   flight 1 (CUT.s1-s2)  hook: a tail on the counter, a cent paid, then rats run along the counter
//   flight 4 (CUT.s4-s5)  the clever idea, the queue walks in, a tail laid down, the old rat catcher laughs and
//                         speaks, a sack of tails is poured in, the official is delighted
// Both flights are one push from the front of the room toward the counter (the camera on the line x = -1.3, looking
// -z): the official behind the counter far, the basket and the tail near the counter's top, the people who come to the
// counter in front of it, so everything of a flight sits in a column about 2 m wide and the camera only pushes.
// Local space: floor y = 0, back wall z = -3.2, side walls x = -4.2 / +4.2, the fourth wall is missing (cameras at +z).
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeRat, ratRun, ratTail } from '@kit/toy/animals.js';
import { makeCast, makeStickman } from '@kit/actor';
import { OFFICIAL, HUNTER, OLD, conicalHat, beard, stoop, cane, coin, basket, basketHeap, cage, sack, posterTex, flag, shutteredWindow, pottedPalm, plasterTex, drawRat, HEAVY } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const between = (t, a, b) => t >= a && t < b;

export const OFFICE_MOOD = {
  ...MOOD.ROOM, sunDir: dir(200, 30), sun: '#ffd8a0', sunI: 4.2,
  top: '#a08060', hor: '#ecd4ac', gnd: '#5c4636', glow: 1.2, disc: 0, envI: 0.8,
  haze: '#d6b48c', hazeD: 0.014, charTint: '#fff4de', charShadow: [0.84, 0.8, 0.8], bloom: 0.6, exposure: 1.02, sat: 1.12,
};

const X0 = -4.2, X1 = 4.2, ZB = -3.2, ZF = 9, H = 3.8, WT = 0.24;
const DOOR = { z0: 0.8, z1: 2.1, h: 2.6 };
const CT = { x0: -3.0, x1: 1.4, z: -0.62, d: 0.62, h: 0.84 }; // the counter
const TOP = CT.h;
const BASKET = [-2.2, TOP, -0.66];
const OFF = { pos: [-1.55, 0, -1.12], yaw: 0 };
const ON_COUNTER = [-1.25, TOP + 0.005, -0.42]; // where a tail is laid down

function tileFloorTex() {
  return canvasTex(512, 512, (c, w, h) => {
    const n = 4, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const cx = x * s + s / 2, cy = y * s + s / 2;
      c.fillStyle = '#d9c9a6'; c.fillRect(x * s, y * s, s, s);
      c.fillStyle = '#9a3a2e'; c.beginPath(); c.moveTo(cx, y * s + 10); c.lineTo(x * s + s - 10, cy); c.lineTo(cx, y * s + s - 10); c.lineTo(x * s + 10, cy); c.closePath(); c.fill();
      c.fillStyle = '#2f4a5a'; c.beginPath(); c.arc(cx, cy, s * 0.17, 0, TAU); c.fill();
      c.fillStyle = '#d9c9a6'; c.beginPath(); c.arc(cx, cy, s * 0.07, 0, TAU); c.fill();
      for (const [ox, oy] of [[0, 0], [s, 0], [0, s], [s, s]]) { c.fillStyle = '#2f4a5a'; c.beginPath(); c.arc(x * s + ox, y * s + oy, s * 0.12, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(60,40,30,0.35)'; c.lineWidth = 3; c.strokeRect(x * s, y * s, s, s);
    }
  });
}
function portraitTex(c, w, h) {
  c.fillStyle = '#5a6a5a'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#efe0c0'; c.beginPath(); c.ellipse(w / 2, h * 0.4, w * 0.2, h * 0.17, 0, 0, TAU); c.fill();
  c.fillStyle = '#2a2a3a'; c.beginPath(); c.moveTo(w * 0.15, h); c.quadraticCurveTo(w / 2, h * 0.5, w * 0.85, h); c.fill();
  c.fillStyle = '#3a2a1e'; c.fillRect(w * 0.38, h * 0.47, w * 0.24, h * 0.03);
}
function ledgerTex() {
  return canvasTex(512, 340, (c, w, h) => {
    c.fillStyle = '#f2ead6'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(w / 2 - 3, 0, 6, h);
    c.strokeStyle = 'rgba(90,110,150,0.4)'; c.lineWidth = 2;
    for (let y = 40; y < h; y += 22) { c.beginPath(); c.moveTo(14, y); c.lineTo(w - 14, y); c.stroke(); }
    c.strokeStyle = '#2a2430'; c.lineWidth = 3;
    const r = rng(5);
    for (let y = 40; y < h - 10; y += 22) for (const x0 of [20, w / 2 + 16]) { // tallies: five-bar gates
      let x = x0;
      for (let k = 0; k < 4 + Math.floor(r() * 3); k++) { for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + i * 6, y - 3); c.lineTo(x + i * 6, y - 17); c.stroke(); } c.beginPath(); c.moveTo(x - 3, y - 5); c.lineTo(x + 22, y - 15); c.stroke(); x += 34; }
    }
  });
}

export function buildOffice() {
  const g = new THREE.Group();
  const timed = [];
  const plaster = mapped(plasterTex('#e6d6b0', 3), 0.92), dado = paint('#4a6a52', { roughness: 0.5, clearcoat: 0.3 }), ceilM = matte('#efe4c8', 0.95);
  const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

  // ---- floor, walls, ceiling ----
  const ft = tileFloorTex();
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
  ft.repeat.set(8.4 / 1.6, (ZF - ZB) / 1.6);
  g.add(M(new THREE.PlaneGeometry(8.4, ZF - ZB), new THREE.MeshPhysicalMaterial({ map: ft, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.18 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (ZF + ZB) / 2], cast: false }));
  // back wall with two tall window openings
  const WINX = [-2.7, 2.1], WW = 1.0, WS = 0.75, WTOP = 2.85;
  let x = X0 - WT;
  for (const wx of WINX) { g.add(box(x, wx - WW / 2, 0, H + 0.2, ZB - WT, ZB, plaster)); g.add(box(wx - WW / 2, wx + WW / 2, 0, WS, ZB - WT, ZB, plaster), box(wx - WW / 2, wx + WW / 2, WTOP, H + 0.2, ZB - WT, ZB, plaster)); x = wx + WW / 2; }
  g.add(box(x, X1 + WT, 0, H + 0.2, ZB - WT, ZB, plaster));
  g.add(box(X0 - WT, X0, 0, H + 0.2, ZB - WT, ZF, plaster));
  g.add(box(X1, X1 + WT, 0, H + 0.2, ZB - WT, DOOR.z0, plaster), box(X1, X1 + WT, 0, H + 0.2, DOOR.z1, ZF, plaster), box(X1, X1 + WT, DOOR.h, H + 0.2, DOOR.z0, DOOR.z1, plaster));
  g.add(box(X0 - WT, X1 + 2, H, H + 0.2, ZB - WT, ZF, ceilM));
  // dado: painted panelling up to 1.1 m, with a rail
  g.add(box(X0, X1, 0, 1.1, ZB, ZB + 0.03, dado, { cast: false }), box(X0, X1, 1.08, 1.16, ZB, ZB + 0.06, paint('#2f4a3a', { roughness: 0.4 }), { cast: false }));
  g.add(box(X0, X0 + 0.03, 0, 1.1, ZB, ZF, dado, { cast: false }), box(X0, X0 + 0.06, 1.08, 1.16, ZB, ZF, paint('#2f4a3a', { roughness: 0.4 }), { cast: false }));
  g.add(box(X1 - 0.03, X1, 0, 1.1, ZB, DOOR.z0, dado, { cast: false }), box(X1 - 0.03, X1, 0, 1.1, DOOR.z1, ZF, dado, { cast: false }));
  g.add(box(X0, X1, H - 0.12, H, ZB, ZB + 0.1, matte('#d9c9a6', 0.8), { cast: false }));
  // windows: green shutters open on a bright yard (a glowing backdrop), so the sun throws light through them
  for (const wx of WINX) {
    const w = at(shutteredWindow(WW, WTOP - WS, { color: '#2f6a4e' }), wx, WS, ZB + 0.02);
    w.children[0].visible = false; // no dark opening: the yard shows through
    g.add(w);
    const yardGlow = M(new THREE.PlaneGeometry(WW + 0.6, WTOP - WS + 0.6), glow('#f6e4b8', 1.15), { at: [wx, (WS + WTOP) / 2, ZB - WT - 0.6], cast: false, receive: false });
    yardGlow.userData.floats = true; // the bright yard seen through the window (a backdrop)
    g.add(yardGlow);
    const yardTrees = M(new THREE.PlaneGeometry(WW * 0.9, 1.2), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#f6e4b8'; c.fillRect(0, 0, w, h); c.fillStyle = '#7fa060'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(10 + i * 16, 90 - (i % 3) * 10, 22, 0, TAU); c.fill(); } c.fillStyle = '#5f8048'; c.fillRect(0, 100, w, 28); }), fog: false }), { at: [wx, WS + 0.6, ZB - WT - 0.5], cast: false, receive: false });
    yardTrees.userData.floats = true;
    g.add(yardTrees);
  }
  // the door: an opening on the bright street, with the door leaf swung back against the wall
  g.add(M(new THREE.PlaneGeometry(3, 3.2), glow('#fbe7bf', 1.25), { at: [X1 + 1.6, 1.6, (DOOR.z0 + DOOR.z1) / 2], rot: [0, -Math.PI / 2, 0], cast: false, receive: false }));
  g.add(M(new THREE.PlaneGeometry(6, 6), matte('#c9b48a', 0.95), { at: [X1 + 1.5, 0.01, 1.5], rot: [-Math.PI / 2, 0, 0], cast: false }));
  // the door leaf, swung right back flat against the wall
  const leaf = M(rbox(0.07, DOOR.h - 0.05, DOOR.z1 - DOOR.z0, 0.02), paint('#4a3426', { roughness: 0.4 }), { at: [X1 - 0.08, DOOR.h / 2, DOOR.z1 + 0.1 + (DOOR.z1 - DOOR.z0) / 2] });
  g.add(leaf);
  for (const [y0, y1] of [[0.3, 1.2], [1.4, 2.4]]) g.add(M(rbox(0.02, y1 - y0, 0.9, 0.01), paint('#5a3e2c', { roughness: 0.4 }), { at: [X1 - 0.12, (y0 + y1) / 2, DOOR.z1 + 0.1 + (DOOR.z1 - DOOR.z0) / 2] }));
  g.add(box(X1 - 0.12, X1, 0, DOOR.h + 0.1, DOOR.z0 - 0.1, DOOR.z0, paint('#2f4a3a', { roughness: 0.4 })), box(X1 - 0.12, X1, 0, DOOR.h + 0.1, DOOR.z1, DOOR.z1 + 0.1, paint('#2f4a3a', { roughness: 0.4 })), box(X1 - 0.12, X1, DOOR.h, DOOR.h + 0.12, DOOR.z0 - 0.1, DOOR.z1 + 0.1, paint('#2f4a3a', { roughness: 0.4 })));

  // ---- the counter (hero): panelled front, brass rail, brass foot rail, a cash box, coin stacks, ledger, bell,
  // balance scale, stamp, inkwell and pen, a poster on its front, a basket of tails at its end ----
  const counter = new THREE.Group();
  g.add(counter);
  const cw = CT.x1 - CT.x0, cx = (CT.x0 + CT.x1) / 2, wd = F.wood(F.WALNUT, 81), wd2 = F.wood('#7a4c2e', 82);
  counter.add(M(rbox(cw, CT.h - 0.06, CT.d, 0.02), wd, { at: [cx, (CT.h - 0.06) / 2, CT.z] }));
  counter.add(M(rbox(cw + 0.12, 0.06, CT.d + 0.12, 0.02), wd2, { at: [cx, CT.h - 0.03, CT.z] }));
  const n = 7;
  for (let i = 0; i < n; i++) counter.add(M(rbox(cw / n - 0.12, 0.5, 0.03, 0.01), wd2, { at: [CT.x0 + (cw * (i + 0.5)) / n, 0.42, CT.z + CT.d / 2 + 0.01] }));
  counter.add(M(rbox(cw, 0.1, 0.05, 0.01), wd2, { at: [cx, 0.05, CT.z + CT.d / 2 + 0.02] }));
  counter.add(M(cyl(0.022, cw, 10), brass(0.2), { at: [cx, 0.22, CT.z + CT.d / 2 + 0.16], rot: [0, 0, Math.PI / 2] })); // foot rail
  for (let i = 0; i < 5; i++) counter.add(M(cyl(0.015, 0.2, 6), brass(0.25), { at: [CT.x0 + 0.2 + (i * (cw - 0.4)) / 4, 0.14, CT.z + CT.d / 2 + 0.1], rot: [0.7, 0, 0] }));
  counter.add(M(cyl(0.012, cw, 8), brass(0.2), { at: [cx, TOP + 0.03, CT.z + CT.d / 2 + 0.05], rot: [0, 0, Math.PI / 2] })); // edge bead
  // poster on the front: 1 CENT PER TAIL
  const poster = F.card(posterTex([{ t: 'REWARD', size: 70, color: '#a3322e' }, { t: '', rat: true }, { t: '1 CENT', size: 96 }, { t: 'PER TAIL', size: 60 }]), 0.5, 0.68);
  poster.position.set(-0.35, 0.42, CT.z + CT.d / 2 + 0.03);
  poster.scale.setScalar(0.85);
  counter.add(poster);
  // cash box with coins
  const cash = G(M(rbox(0.36, 0.12, 0.26, 0.01), paint('#2f4a3a', { roughness: 0.3 }), { at: [0, 0.06, 0] }), M(rbox(0.37, 0.02, 0.27, 0.005), brass(0.25), { at: [0, 0.125, 0] }));
  const lid = M(rbox(0.36, 0.02, 0.26, 0.01), paint('#2f4a3a', { roughness: 0.3 }), { at: [0, 0.13, -0.13] });
  lid.geometry = lid.geometry.clone().translate(0, 0, -0.13);
  lid.position.set(0, 0.13, -0.13);
  lid.rotation.x = -1.9;
  cash.add(lid, M(rbox(0.05, 0.04, 0.02, 0.005), brass(0.2), { at: [0, 0.08, 0.135] }));
  for (let i = 0; i < 6; i++) for (let k = 0; k < 2 + (i % 3); k++) cash.add(M(cyl(0.03, 0.007, 16), brass(0.18), { at: [-0.12 + (i % 3) * 0.12, 0.125 + k * 0.008, -0.05 + Math.floor(i / 3) * 0.1], cast: false }));
  at(cash, -0.95, TOP, -0.7, 0.1);
  counter.add(cash);
  for (const [x, z, h] of [[-0.62, -0.42, 6], [-0.55, -0.5, 9], [-0.68, -0.52, 4]]) for (let k = 0; k < h; k++) counter.add(M(cyl(0.03, 0.007, 16), brass(0.18), { at: [x, TOP + 0.004 + k * 0.0075, z], cast: k === h - 1 }));
  // ledger, open
  const ledger = G(M(rbox(0.6, 0.03, 0.4, 0.008), paint('#6a2a26', { roughness: 0.5 }), { at: [0, 0.015, 0] }), M(new THREE.PlaneGeometry(0.56, 0.37), mapped(ledgerTex(), 0.8), { at: [0, 0.032, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  at(ledger, 0.05, TOP, -0.68, -0.08);
  counter.add(ledger);
  counter.add(at(F.inkwell(), 0.5, TOP, -0.82), at(F.fountainPen(), 0.3, TOP + 0.04, -0.55, 0.6), at(F.rubberStamp({ w: 0.12, d: 0.08 }), 0.62, TOP, -0.5, 0.3), at(F.inkPad(0.18, 0.1), 0.78, TOP, -0.68));
  // counter bell
  counter.add(at(G(M(lathe([[0, 0], [0.06, 0], [0.06, 0.012], [0, 0.012]], 20), matte('#2a2026', 0.5)), M(new THREE.SphereGeometry(0.05, 18, 10, 0, TAU, 0, Math.PI / 2), brass(0.12), { at: [0, 0.012, 0] }), M(cyl(0.006, 0.02, 6), steel(), { at: [0, 0.07, 0] })), -1.7, TOP, -0.45));
  // balance scale
  const scale = G(M(lathe([[0, 0], [0.12, 0], [0.1, 0.03], [0.02, 0.05], [0.02, 0.42], [0, 0.42]], 20), brass(0.2)));
  scale.add(M(rbox(0.5, 0.018, 0.02, 0.005), brass(0.2), { at: [0, 0.43, 0] }));
  for (const s of [-1, 1]) { scale.add(M(lathe([[0, 0], [0.1, 0.0], [0.11, 0.025], [0.1, 0.028]], 20), brass(0.18), { at: [s * 0.24, 0.24, 0] })); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; scale.add(M(cyl(0.003, 0.19, 4), steel(), { at: [s * 0.24 + Math.cos(a) * 0.05, 0.34, Math.sin(a) * 0.05], rot: [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25], cast: false })); } }
  at(scale, 1.05, TOP, -0.72, 0.2);
  counter.add(scale);
  counter.add(at(F.paperStack({ w: 0.26, d: 0.34, h: 0.08, seed: 4 }), 1.15, TOP, -0.45, -0.3), at(F.tray('IN', 2), 0.62, TOP, -0.92, 0.1));
  // the basket of tails, and its heap (the heap's size is a function of t)
  const bk = basket(0.3, 0.36, { seed: 3 });
  at(bk, ...BASKET);
  g.add(bk);
  const heap = basketHeap(0.3, 0.36, 260, 7);
  at(heap, ...BASKET);
  g.add(heap);
  const HEAP_T = [CUT.s4, W.poured, W.poured + 1.5]; // empty-ish, the pour starts, the pour ends
  const heapCount = (t) => (t < CUT.s4 - 1 ? 235 : t < W.tail ? 14 : t < HEAP_T[1] ? 18 : Math.round(18 + 200 * ease((t - HEAP_T[1]) / (HEAP_T[2] - HEAP_T[1]))));
  timed.push((t) => heap.userData.show(heapCount(t)));
  // a few tails lying loose on the counter by the basket
  for (let i = 0; i < 4; i++) { const tl = ratTail({ seed: 20 + i, len: 0.26 }); at(tl, -2.15 + i * 0.07, TOP + 0.001, -0.42 - i * 0.05, i * 1.3); g.add(tl); }

  // ---- the back of the room: sign, portrait, clock, calendar, flag, filing cabinets, shelves, a palm ----
  g.add(M(new THREE.PlaneGeometry(2.4, 0.5), mapped(signTex(['RAT BOUNTY OFFICE'], { w: 1024, h: 210, bg: '#2a2026', fg: '#f0c860', border: '#f0c860' }), 0.5), { at: [-0.3, 2.95, ZB + 0.02], cast: false }));
  g.add(at(F.framed(0.5, 0.62, portraitTex, { gilt: true }), -0.3, 1.95, ZB + 0.01));
  const clock = F.wallClock(0.22);
  clock.position.set(0.85, 2.1, ZB + 0.01);
  g.add(clock);
  const cal = F.card(canvasTex(256, 360, (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#a3322e'; c.fillRect(0, 0, w, 110); c.fillStyle = '#f6efdc'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `86px ${HEAVY}`; c.fillText('1902', w / 2, 58); c.fillStyle = '#2a2430'; c.font = `40px ${HEAVY}`; c.fillText('JUIN', w / 2, 150); for (let d = 0; d < 30; d++) c.fillRect(24 + (d % 7) * 31, 190 + Math.floor(d / 7) * 34, 20, 16); }), 0.34, 0.48);
  cal.position.set(-1.35, 1.95, ZB + 0.012);
  g.add(cal);
  const fl = flag({ h: 2.6, w: 0.9 });
  at(fl, 3.7, 0, ZB + 0.4, -0.6);
  fl.rotation.z = 0.08;
  g.add(fl);
  g.add(M(cyl(0.12, 0.08, 16), matte('#3a2a20'), { at: [3.7, 0.04, ZB + 0.4] }));
  for (const [i, xx] of [[1, -3.75], [2, -3.2]]) { const fc = F.filingCabinet({ seed: i, color: '#5a6a52' }); fc.position.set(xx, 0, ZB + 0.33); g.add(fc); }
  const bc = F.bookcase({ w: 1.5, h: 2.3, d: 0.36, shelves: 5, seed: 8 });
  bc.position.set(X0 + 0.19, 0, -1.2);
  bc.rotation.y = Math.PI / 2;
  g.add(bc);
  g.add(at(pottedPalm(1.3, 4), 3.6, 0, -2.4), at(pottedPalm(1.0, 6), X0 + 0.45, 0, 1.0));
  g.add(at(F.coatStand({ coat: '#ece5d3', scarf: '#27344f', hat: '#efe6cc' }), -3.6, 0, -1.9, 0.6));
  g.add(at(F.wasteBasket({ seed: 4 }), -2.0, 0, -1.6));
  g.add(at(F.desk({ w: 1.4, d: 0.7, h: 0.78 }), 1.2, 0, -2.4, 0), at(F.typewriter(), 1.1, 0.78, -2.4, 0.15), at(F.paperStack({ w: 0.3, d: 0.4, h: 0.12, seed: 9 }), 1.65, 0.78, -2.5, 0.2));
  // a bench for those who wait, on the right wall
  const bench = G(M(rbox(1.7, 0.06, 0.42, 0.015), F.wood(F.OAK, 83), { at: [0, 0.46, 0] }), M(rbox(1.7, 0.4, 0.05, 0.015), F.wood(F.OAK, 84), { at: [0, 0.78, -0.2] }));
  for (const s of [-1, 1]) for (const z of [-0.17, 0.17]) bench.add(M(rbox(0.05, 0.46, 0.05, 0.01), F.wood(F.WALNUT, 85), { at: [s * 0.78, 0.23, z] }));
  at(bench, X1 - 0.3, 0, -1.6, -Math.PI / 2);
  g.add(bench);
  // the punkah: a cloth fan on a rod across the ceiling, swung by a cord (it swings with time)
  const punkah = new THREE.Group();
  punkah.position.set(-0.6, H - 0.35, -0.4);
  g.add(punkah);
  punkah.add(M(cyl(0.025, 3.4, 8), F.wood(F.WALNUT, 86), { rot: [0, 0, Math.PI / 2] }));
  const cloth = M(rbox(3.3, 0.55, 0.02, 0.01), paint('#efe6cf', { roughness: 0.8, clearcoat: 0 }), { at: [0, -0.3, 0] });
  punkah.add(cloth, M(rbox(3.34, 0.05, 0.03, 0.01), paint('#a3322e', { roughness: 0.6 }), { at: [0, -0.58, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.006, 0.35, 4), matte('#3a2a20'), { at: [-0.6 + s * 1.5, H - 0.18, -0.4], cast: false }));
  timed.push((t) => { punkah.rotation.x = 0.28 * Math.sin(t * 2.2); });
  const pend = F.pendant({ drop: 0.6 });
  pend.position.set(1.6, H, 0.8);
  g.add(pend);
  g.add(at(F.rug(2.6, 1.6, { seed: 5, field: '#7a3530' }), 1.6, 0, 1.6, 0.05));
  // the room's own light: the pendant, a fill from the open side, the bright door
  const pl = new THREE.PointLight('#ffdcae', 5, 10, 2);
  pl.position.set(1.6, H - 0.7, 0.8);
  const fill = new THREE.PointLight('#ffe8c8', 4, 12, 2);
  fill.position.set(-0.5, 2.6, 3.2);
  const dl = new THREE.PointLight('#fff0d0', 5, 7, 2);
  dl.position.set(X1 - 0.4, 1.8, 1.45);
  g.add(pl, fill, dl);

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 }); // feet rest on the tiled floor (ground.js)
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const official = add('official', OFFICIAL, { at: OFF.pos, yaw: OFF.yaw, face: 'smug' });
  // hook: one hunter at the counter
  const h0 = add('h0', HUNTER[0], { at: [-1.0, 0, 0.12], yaw: -1.15, face: 'calm' });
  conicalHat(h0.actor);
  // the queue that walks in from the street on "let the whole city hunt"
  const IN = [X1 + 1.2, 0, 1.45];
  const h1 = add('h1', HUNTER[1], { at: IN, yaw: -Math.PI / 2, face: 'calm' });
  const h2 = add('h2', HUNTER[2], { at: [-2.75, 0, 0.1], yaw: 0.7, face: 'happy' });
  const h3 = add('h3', HUNTER[3], { at: [IN[0] + 1.8, 0, 1.5], yaw: -Math.PI / 2, face: 'calm' });
  const h4 = add('h4', HUNTER[4], { at: [IN[0] + 2.7, 0, 1.4], yaw: -Math.PI / 2, face: 'calm' });
  for (const r of [h1, h3]) conicalHat(r.actor);
  conicalHat(h4.actor, '#d4c08a');
  // the old rat catcher, at the far end of the counter with his trap
  const old = add('old', OLD, { at: [-0.4, 0, 0.1], yaw: -0.55, face: 'smug' });
  beard(old.actor);
  stoop(old, -10, 1.35);

  // props in hands
  const pay = coin(), tail0 = ratTail({ seed: 3, len: 0.27, ink: true });
  g.add(pay, tail0);
  pay.userData.floats = tail0.userData.floats = true; // held, then laid on the counter
  const TAIL_GRIP = { pos: [0, 0.03, 0.02], rot: [Math.PI / 2, 0, 0] };
  tail0.position.set(...ON_COUNTER); // the hook's tail starts on the counter
  // hook: he takes a coin from the box, lays it by the tail on "cent"; then drops the tail in the basket on "tail"
  cast.attach(pay, -10, official.actor.sockets.handL, { pos: [0, 0.02, 0.02] });
  official.at(-1).lookAt(h0);
  official.at(W.cent - 0.57).reach([-1.0, TOP + 0.12, -0.7], { hand: 'L', hold: 0.3 });
  official.at(W.cent - 0.24).reach([-0.95, TOP + 0.08, -0.36], { hand: 'L', hold: 0.32 });
  cast.attach(pay, W.cent, null, { place: [-0.92, TOP + 0.004, -0.34] });
  official.at(W.cent - 0.22).lookAt(() => [-0.95, TOP, -0.35], { dur: 0.8 });
  h0.at(-1).lookAt([-2.6, 1.3, 3.2]);
  h0.at(W.cent + 0.18).lookAt(() => [-0.92, TOP, -0.3], { dur: 0.6 });
  h0.at(W.cent + 0.33).reach([-0.92, TOP + 0.02, -0.28], { hand: 'R', hold: 0.32 });
  cast.attach(pay, W.cent + 0.65, h0.actor.sockets.handR, { pos: [0, 0.02, 0.02] });
  h0.at(W.cent + 0.73).carry({ hand: 'R', carry: [0.3, -0.25, 0.4] });
  h0.at(W.cent + 0.88).face('happy');
  official.at(W.tail0 - 0.67).pickUp(tail0, { hand: 'R', grip: TAIL_GRIP, dur: 0.3 });
  official.at(W.tail0 - 0.32).putDown(tail0, [BASKET[0] + 0.05, BASKET[1] + 0.42, BASKET[2]], { hand: 'R', dur: 0.32 });
  official.at(W.tail0 - 0.32).lookAt(() => [BASKET[0], TOP + 0.4, BASKET[2]], { dur: 0.9 });
  official.at(W.tail0 + 0.58).lookAt([0.5, 1.3, 2.6], { dur: 0.6 }).face('smug');
  // "ended up with more rats": rats run along the counter, he jumps back
  official.at(W.moreRats).flinch(0.7).lookAt(() => [0.0, TOP, -0.45], { dur: 0.7 });
  h0.at(W.moreRats + 0.05).gasp(0.6);
  // flight 4: the clever idea
  official.at(CUT.s4 - 0.5).lookAt([0.5, 1.6, 3], { dur: 0.6 });
  official.at(W.official).point([-1.3, 2.7, -0.9], { hand: 'L', hold: 0.9 }).face('smug');
  official.at(W.hunt - 0.6).point([X1, 1.5, 1.45], { hand: 'R', hold: 1.6 }).lookAt([X1, 1.5, 1.45], { dur: 1.7 });
  official.at(W.bodies - 0.15).shakeHead(2).face('stern');
  official.at(W.tail - 0.65).lookAt(() => [-1.2, TOP + 0.3, -0.4], { dur: 0.6 }).face('smug');
  official.at(W.tail).lookAt(h1, { dur: 0.8 });
  official.at(W.old).lookAt(old, { dur: 3.3 });
  official.at(W.rats + 0.2).shrug(0.9);
  official.at(W.poured - 0.1).lookAt(() => [BASKET[0], TOP + 0.4, BASKET[2]], { dur: 1.4 });
  official.at(W.delighted - 0.5).cheer(1.2).lookAt([0.2, 1.6, 3.4], { dur: 1.6 });
  // the queue walks in and lines up
  h1.at(W.hunt - 0.34).walkTo([-0.9, 0, 0.06], { speed: 2.0, yaw: -1.5 });
  h1.at(W.laughed).turnTo(-1.2);
  h3.at(W.oneCent + 0.3).walkTo([-0.05, 0, 0.8], { speed: 1.4, yaw: -1.7 });
  h4.at(W.oneCent + 0.9).walkTo([0.6, 0, 1.55], { speed: 1.3, yaw: -1.7 });
  const tail1 = ratTail({ seed: 9, len: 0.27, ink: true }), bag = sack();
  g.add(tail1, bag);
  tail1.userData.floats = bag.userData.floats = true; // carried, laid down, poured
  cast.attach(tail1, -10, h1.actor.sockets.handL, TAIL_GRIP);
  h1.at(-10).carry({ hand: 'L', carry: [0.3, -0.3, 0.42] });
  h1.at(W.tail - 0.42).putDown(tail1, ON_COUNTER, { hand: 'L', dur: 0.4 });
  h1.at(W.tail).lookAt(official);
  cast.attach(bag, -10, h2.actor.sockets.handR, { pos: [0, -0.02, 0.03], rot: [Math.PI, 0, 0] });
  h2.at(-10).carry({ hand: 'R', carry: [0.45, -0.35, 0.4] });
  h2.at(HEAP_T[1] - 0.35).pour(bag, [BASKET[0], BASKET[1] + 0.25, BASKET[2]], { hand: 'R', dur: HEAP_T[2] - HEAP_T[1] + 0.6, grip: { pos: [0, -0.02, 0.03], rot: [Math.PI, 0, 0] }, tilt: 1.9 });
  h3.at(W.old).lookAt(old, { dur: 3.5 });
  h4.at(W.laughed).laugh(1.2);
  // the old man: laughs, then says his line to the official, pointing at the tail on the counter
  const stick = cane(0.4), trap = cage(0.3, 0.2, 0.22);
  g.add(stick, trap);
  stick.userData.floats = trap.userData.floats = true; // held by the old rat catcher
  cast.attach(stick, -10, old.actor.sockets.handR, { pos: [0, 0.01, 0] });
  cast.attach(trap, -10, old.actor.sockets.handL, { pos: [0, 0.27, 0.0], rot: [Math.PI, 0, 0] });
  const trapRat = makeRat({ size: 0.16, seed: 4 });
  at(trapRat.g, 0, 0.012, 0);
  trap.add(trapRat.g);
  timed.push((t) => trapRat.pose({ t }));
  old.at(-10).lookAt(official);
  old.at(W.old - 0.3).lookAt([-1.6, 1.3, 2.4], { dur: W.paying - W.old - 0.1 });
  old.at(W.laughed - 0.1).laugh(1.0);
  old.at(W.paying - 0.1).says(W.rats + 0.32 - W.paying);
  old.at(W.tails - 0.3).point(() => [-1.2, TOP + 0.05, -0.42], { hand: 'R', hold: 0.95 });
  old.at(W.notRats - 0.05).shakeHead(2).face('smug');
  old.at(W.poured + 0.2).lookAt(() => [BASKET[0], TOP + 0.4, BASKET[2]], { dur: 2 }).face('deadpan');

  // tails pouring out of the sack: each falls from the sack's mouth into the basket (pure function of t)
  const falling = Array.from({ length: 16 }, (_, i) => { const m = ratTail({ seed: 40 + i, len: 0.24 + (i % 3) * 0.02 }); m.userData.floats = true; g.add(m); return m; });
  const _v = new THREE.Vector3();
  timed.push((t) => {
    const on = between(t, HEAP_T[1], HEAP_T[2] + 0.4);
    falling.forEach((m, i) => { m.visible = false; });
    if (!on) return;
    bag.updateWorldMatrix(true, false);
    const mouth = bag.localToWorld(_v.set(0, -0.36, 0));
    g.worldToLocal(mouth);
    falling.forEach((m, i) => {
      const period = 0.4, b = HEAP_T[1] + (i * period) / falling.length;
      if (t < b) return;
      const u = ((t - b) % period) / period;
      if (t - u * period > HEAP_T[2]) return;
      m.visible = true;
      m.position.set(mouth.x + (BASKET[0] - mouth.x) * u + Math.sin(i * 2.3) * 0.05, mouth.y + (BASKET[1] + 0.4 - mouth.y) * u, mouth.z + (BASKET[2] - mouth.z) * u + Math.cos(i * 1.7) * 0.05);
      m.rotation.set(i + t * 6, i * 1.3, t * 4 + i);
    });
  });

  // ---- rats: "ended up with more rats" (hook) ----
  // the rats come out of the dark at the left end and run along the counter across the frame, to the door
  const RAT_PATH = [[-4.6, 0, 1.6], [CT.x0 - 0.3, 0, -0.1], [CT.x0 - 0.05, TOP, -0.36], [-1.9, TOP + 0.002, -0.33], [-0.2, TOP + 0.002, -0.32], [0.4, TOP + 0.002, -0.36], [CT.x1 + 0.12, TOP, -0.42], [CT.x1 + 0.22, 0, -0.42], [2.3, 0, 0.5]];
  const rats = [0, 1, 2, 3].map((i) => { const r = makeRat({ size: 0.36, seed: 10 + i, fur: ['#7f7477', '#6e6468', '#8a7c76', '#76706e'][i] }); r.g.userData.floats = true; g.add(r.g); return r; });
  const RAT_T = [W.moreRats - 1.2, W.moreRats - 1.02, W.moreRats - 0.86, W.moreRats - 0.64];
  timed.push((t) => rats.forEach((r, i) => {
    if (t > CUT.s2 + 1) { r.g.visible = false; return; }
    // a little sideways offset per rat, so they run in a ragged line
    const p = RAT_PATH.map(([x, y, z]) => [x, y, z + (i % 2 ? 0.06 : -0.05)]);
    if (!r._p) r._p = p;
    ratRun(r, t, { path: r._p, t0: RAT_T[i], speed: 3.0, before: 'hide' });
  }));

  // ---- effects: dust at footfalls on the tiles, a glint on the brass ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.18, color: '#d9c4a0', life: 0.45, spread: 0.15, opacity: 0.22, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [1.05, TOP + 0.44, -0.72], size: 0.35, t0: W.cent + 0.18 }, { at: [-0.62, TOP + 0.05, -0.42], size: 0.25, t0: W.oneCent + 0.2 }, { at: [1.05, TOP + 0.44, -0.72], size: 0.35, t0: W.delighted }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); fl.userData.update(t * 0.3); });

  // ---- flights ----
  const base = { mood: OFFICE_MOOD, shadow: 9, hazeD: 0.014, band: 0.035 };
  const shots = [
    // flight 1: one push from the front of the room: a wide view of the counter, in to the coin on "cent", to the basket on
    // "tail", and the rats cross the counter on "more rats" (they cross a still frame; the camera does not chase them)
    { ...base, name: 'office: a cent for a tail, then rats on the counter', from: CUT.s1, to: CUT.s2, in: 'cut',
      T: [CUT.s1, W.cent, W.tail0, W.moreRats, CUT.s2],
      pos: [[-1.70, 1.95, 8.0], [-1.70, 1.85, 7.2], [-1.75, 1.8, 6.5], [-1.75, 1.78, 6.0], [-1.75, 1.78, 5.8]],
      look: [[-1.80, 0.95, -0.5], [-1.75, 0.95, -0.45], [-2.00, 1.0, -0.6], [-1.85, 0.95, -0.5], [-1.80, 0.95, -0.5]],
      fov: [36, 36, 35, 35, 35], focus: [8.5, 7.7, 7.1, 6.5, 6.3], K: 40, pace: 'push', band: 0.05 },
    // flight 4: one push from the front of the room, the same line: the official far behind the counter, the queue and the
    // old rat catcher at the counter's front; the camera is on the line x = -1.3 and slides about half a metre
    { ...base, name: 'office: the clever idea, the queue, the old rat catcher, tails pour in', from: CUT.s4, to: CUT.s5, in: 'cut',
      T: [CUT.s4, W.hunt, W.tail, W.old, W.notRats, W.poured, W.delighted, CUT.s5],
      pos: [[-1.75, 1.9, 8.4], [-1.65, 1.85, 7.8], [-1.45, 1.8, 7.1], [-1.25, 1.78, 6.7], [-1.25, 1.75, 6.4], [-1.55, 1.75, 6.1], [-1.75, 1.72, 5.8], [-1.75, 1.72, 5.6]],
      look: [[-1.80, 1.2, -0.9], [-1.65, 1.1, -0.6], [-1.45, 1.0, -0.4], [-1.15, 1.05, -0.2], [-1.15, 1.05, -0.2], [-1.75, 1.0, -0.5], [-1.90, 1.2, -0.8], [-1.90, 1.2, -0.8]],
      fov: [36, 36, 36, 36, 36, 36, 36, 36], focus: [9.3, 8.4, 7.6, 7.0, 6.7, 6.3, 6.4, 6.2], K: 40, pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['1 CENT', { at: [-0.92, TOP + 0.6, -0.3], from: W.cent, to: W.tail0 - 0.05, size: 0.05, rim: '#f6c35a' }],
    ['MORE RATS', { at: [-1.5, 2.3, -1.1], from: W.moreRats, to: CUT.s2 - 0.05, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['1 CENT A RAT', { at: [3.0, 2.0, 1.4], from: W.oneCent, to: W.bodies - 0.1, size: 0.055, rim: '#f6c35a' }],
    ['JUST THE TAIL', { at: [-1.2, TOP + 0.4, -0.42], from: W.tail, to: W.old + 0.1, size: 0.05, icon: 'tick' }],
    ['THOUSANDS', { at: [BASKET[0] + 0.1, TOP + 0.95, BASKET[2]], from: W.thousand, to: CUT.s5 - 0.05, size: 0.06, icon: 'tri' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const hook = t < CUT.s2 + 0.5;
      const show = { official: true, old: !hook, h0: hook, h1: !hook, h2: !hook, h3: !hook, h4: !hook };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      tail0.visible = hook;
      pay.visible = hook;
      trap.visible = stick.visible = !hook;
      cast.update(t);
      for (const f of timed) f(t);
      const mins = 10 * 60 + 12 + t / 60, hands = clock.userData.hands;
      hands.s.rotation.z = -((t % 60) / 60) * TAU;
      hands.m.rotation.z = -((mins % 60) / 60) * TAU;
      hands.h.rotation.z = -((mins / 60) / 12) * TAU;
    },
  };
}
