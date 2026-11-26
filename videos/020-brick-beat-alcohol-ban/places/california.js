// 020 place: CALIFORNIA. Two spots in one file, each shown only in its own flight:
//   SHED    x = 0     s3  the Vino Sano packing shed among vineyards: the press turns out a solid block, a brick beside
//                         a pound of butter, wrapped bricks sorted into sherry and claret
//   WIRE    x = 120   s8  a telegraph office: the operator keys a telegram while Karl Offer, the national manager,
//                         writes that he alone is responsible and asks to be included in any indictments
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, copper, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, scatter, corrugatedTex, plankTex, concreteTex, grassTex, tufts, pebbles, tree, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt, dir } from '@kit/toy/env.js';
import { smoke, puffs, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeBrick, bareBrick, butterBlock, brickCrate, makeTruck, telegraphKey, poster, FLAVOURS, GRAPE, BL, BH, BD, HEAVY } from '../props.js';
import { buildRoom, backdrop } from '../room.js';
import { track, handAt } from '../track.js';
import { WORKER, WORKER2, FOREMAN, OFFER, OPERATOR } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const SUNNY = sunAt(MOOD.DAY, 18, 22);
export const WIRE_MOOD = {
  ...MOOD.ROOM, sunDir: dir(-160, 30), sun: '#ffe0b0', sunI: 3.6,
  top: '#9a8468', hor: '#f0dcb4', gnd: '#5c4636', glow: 1.1, disc: 0, envI: 0.95,
  haze: '#d8bc94', hazeD: 0.01, charTint: '#fff6e2', charShadow: [0.84, 0.8, 0.82], bloom: 0.6, exposure: 1.08, sat: 1.1,
};
const TH = 0.85; // packing table height
const WX = 120; // the telegraph office

// ---- the packing shed's props ----
function palmTree(h = 6, seed = 1) {
  const g = new THREE.Group(), r = rng(seed), pts = [];
  for (let i = 0; i <= 8; i++) pts.push([Math.sin(i * 0.25) * 0.25 * (i / 8), (i / 8) * h, 0]);
  g.add(M(pipe(pts, 0.17, 10, 40), matte('#8a6a4a', 0.9)));
  for (let i = 0; i < 9; i++) g.add(M(new THREE.TorusGeometry(0.19, 0.03, 6, 14), matte('#6a5038', 0.9), { at: [pts[i][0], pts[i][1], 0], rot: [Math.PI / 2, 0, 0] }));
  const top = pts[8];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + r() * 0.3, l = 2.2 + r() * 0.6;
    g.add(M(pipe([top, [top[0] + Math.cos(a) * l * 0.5, top[1] + 0.6, Math.sin(a) * l * 0.5], [top[0] + Math.cos(a) * l, top[1] - 0.6 - r() * 0.5, Math.sin(a) * l]], 0.09, 5, 14), matte(['#4f7a3c', '#5f8a44', '#3f6a34'][i % 3], 0.75), { scale: [1, 1, 1] }));
  }
  return g;
}
// rows of vines on stakes with a wire, as instanced bushes
function vineyard(x0, x1, z0, z1, gap = 2.2, seed = 3) {
  const g = new THREE.Group(), r = rng(seed), rows = [];
  for (let z = z0; z <= z1; z += gap) rows.push(z);
  const n = rows.length * Math.floor((x1 - x0) / 1.1);
  const bush = new THREE.IcosahedronGeometry(0.55, 1);
  const cols = ['#4f7a3c', '#5f8a44', '#6a9a48', '#3f6a34'];
  g.add(scatter(bush, matte('#ffffff', 0.8), n, (i, d) => {
    const row = rows[i % rows.length], k = Math.floor(i / rows.length);
    d.position.set(x0 + k * 1.1 + r() * 0.2, 0.75, row + (r() - 0.5) * 0.15);
    d.scale.set(1 + r() * 0.3, 0.75 + r() * 0.2, 0.7);
    return cols[Math.floor(r() * 4)];
  }, { cast: true, colors: cols }));
  // purple bunches peeking out
  g.add(scatter(new THREE.SphereGeometry(0.12, 8, 6), paint('#5b1d4c', { roughness: 0.3 }), n, (i, d) => { const row = rows[i % rows.length], k = Math.floor(i / rows.length); d.position.set(x0 + k * 1.1 + 0.3, 0.45 + r() * 0.2, row + 0.36); d.scale.set(1, 1.3, 1); }));
  g.add(scatter(cyl(0.035, 1.3, 6), matte('#8a6a4a', 0.9), rows.length * Math.floor((x1 - x0) / 3.3), (i, d) => { d.position.set(x0 + Math.floor(i / rows.length) * 3.3, 0.65, rows[i % rows.length]); }, { cast: true }));
  for (const z of rows) g.add(M(new THREE.BoxGeometry(x1 - x0, 0.01, 0.01), steel(0.4), { at: [(x0 + x1) / 2, 1.15, z], cast: false }));
  return g;
}
// a hand press: an iron frame with a big screw and a lever, a mould tray beneath
function makePress() {
  const g = new THREE.Group(), ir = paint('#2f4a5c', { roughness: 0.4 }), b = brass(0.2);
  g.add(M(rbox(0.9, 0.12, 0.6, 0.02), ir, { at: [0, 0.06, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.1, 1.0, 0.12, 0.02), ir, { at: [s * 0.38, 0.6, 0] }));
  g.add(M(rbox(0.9, 0.14, 0.18, 0.02), ir, { at: [0, 1.12, 0] }));
  const screw = new THREE.Group();
  screw.position.set(0, 1.12, 0);
  screw.add(M(cyl(0.035, 0.7, 12), steel(0.25), { at: [0, -0.05, 0] }));
  for (let i = 0; i < 10; i++) screw.add(M(new THREE.TorusGeometry(0.04, 0.008, 6, 12), steel(0.25), { at: [0, -0.3 + i * 0.05, 0], rot: [Math.PI / 2, 0, 0] }));
  const lever = G(M(cyl(0.022, 1.1, 10), steel(0.2), { at: [0, 0.32, 0], rot: [0, 0, Math.PI / 2] }), M(new THREE.SphereGeometry(0.06, 12, 8), paint('#c44140'), { at: [0.56, 0.32, 0] }), M(new THREE.SphereGeometry(0.06, 12, 8), paint('#c44140'), { at: [-0.56, 0.32, 0] }));
  screw.add(lever);
  g.add(screw);
  const plate = M(rbox(0.36, 0.05, 0.24, 0.01), steel(0.3));
  g.add(plate);
  g.add(M(rbox(0.42, 0.1, 0.3, 0.015), brass(0.25), { at: [0, 0.17, 0] })); // the mould
  g.add(M(rbox(0.3, 0.06, 0.18, 0.01), paint(GRAPE, { roughness: 0.25 }), { at: [0, 0.21, 0] }));
  g.userData.set = (k) => { // k: 0 up .. 1 pressed
    screw.rotation.y = k * Math.PI * 1.5;
    plate.position.set(0, 0.62 - 0.35 * k, 0);
    screw.position.y = 1.12 + 0.0;
    screw.children[0].position.y = -0.05 - 0.25 * k;
  };
  g.userData.lever = lever;
  g.userData.set(0);
  return g;
}
// a copper kettle where juice is boiled down (the concentrate), with steam
function kettle() {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [0.55, 0], [0.7, 0.2], [0.75, 0.6], [0.7, 0.95], [0.6, 1.0], [0, 1.0]], 32), copper(0.3), { at: [0, 0.5, 0] }));
  g.add(M(new THREE.TorusGeometry(0.64, 0.03, 8, 32), brass(0.2), { at: [0, 1.5, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const a of [0, 2.1, 4.2]) g.add(M(cyl(0.05, 0.6, 8), iron(0.4), { at: [Math.cos(a) * 0.55, 0.3, Math.sin(a) * 0.55] }));
  g.add(M(new THREE.CircleGeometry(0.6, 28), paint('#3a0f2c', { roughness: 0.15 }), { at: [0, 1.46, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(cyl(0.45, 0.25, 16), matte('#3a3036', 0.8), { at: [0, 0.12, 0] }), M(new THREE.CircleGeometry(0.3, 16), glow('#ff8a3a', 2), { at: [0, 0.2, 0.42], cast: false }));
  return g;
}
// a wooden lug box of grapes
function grapeLug(seed = 1) {
  const g = new THREE.Group(), r = rng(seed), wd = mapped(plankTex('#b08a5a', seed, 3), 0.85);
  g.add(M(new THREE.BoxGeometry(0.6, 0.04, 0.4), wd, { at: [0, 0.02, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.6, 0.22, 0.02), wd, { at: [0, 0.11, s * 0.19] }), M(new THREE.BoxGeometry(0.02, 0.22, 0.4), wd, { at: [s * 0.29, 0.11, 0] }));
  g.add(scatter(new THREE.SphereGeometry(0.035, 8, 6), paint('#5b1d4c', { roughness: 0.25 }), 70, (i, d) => { d.position.set((r() - 0.5) * 0.5, 0.17 + r() * 0.08, (r() - 0.5) * 0.32); }, { cast: true }));
  return g;
}
function telegramTex() {
  return canvasTex(512, 640, (c, w, h) => {
    c.fillStyle = '#f3e8c8'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c9a24a'; c.fillRect(0, 0, w, 92);
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `800 64px ${HEAVY}`; c.fillText('TELEGRAM', w / 2, 50);
    c.textAlign = 'left'; c.font = `700 28px "Courier New", monospace`;
    const lines = ['TO: ATTY GEN MITCHELL', '    WASHINGTON DC', '', 'I ALONE AM', 'RESPONSIBLE STOP', 'INCLUDE ME IN ANY', 'INDICTMENTS STOP', '', '      KARL OFFER'];
    lines.forEach((l, i) => { c.font = `700 ${i >= 3 && i <= 6 ? 38 : 28}px "Courier New", monospace`; c.fillText(l, 30, 140 + i * 52); });
    c.strokeStyle = '#2a2430'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(280, 600); c.bezierCurveTo(320, 560, 360, 620, 400, 585); c.bezierCurveTo(430, 565, 450, 600, 480, 590); c.stroke();
  });
}

export function buildCalifornia() {
  const g = new THREE.Group(), timed = [];
  const shed = new THREE.Group(), wire = new THREE.Group();
  g.add(shed, wire);

  // ================= the packing shed =================
  shed.add(M(new THREE.PlaneGeometry(400, 300), mapped(grassTex(4, '#b8a060', [100, 80]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, -40], cast: false }));
  // golden hills with oaks, the far layer
  const hr = rng(9);
  for (let i = 0; i < 7; i++) {
    const hill = M(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), matte(['#c9a75e', '#b8954f', '#d4b46a'][i % 3], 0.95), { at: [-90 + i * 30, -2, -70 - hr() * 20], scale: [26 + hr() * 10, 10 + hr() * 9, 14], cast: false });
    shed.add(hill);
  }
  for (let i = 0; i < 26; i++) shed.add(at(tree(4 + hr() * 3, 20 + i, ['#4f6a38', '#5d7a44', '#6a7e48']), -70 + hr() * 140, 0, -38 - hr() * 22));
  shed.add(vineyard(-26, 26, 6, 24, 2.4, 3), vineyard(-30, -9, -22, -9, 2.4, 4), vineyard(9, 30, -22, -9, 2.4, 5));
  for (const [x, z, h] of [[-9, 4, 7], [9.5, 3.5, 6.2], [-13, -6, 7.5], [13, -7, 6.8]]) shed.add(at(palmTree(h, x * 3), x, 0, z));
  // the shed: slab, posts, trusses, corrugated roof, the brand on the fascia
  const SW = 14, SD = 8;
  const slab = concreteTex(3, 3).clone();
  slab.wrapS = slab.wrapT = THREE.RepeatWrapping; slab.repeat.set(4, 2.5); slab.needsUpdate = true;
  shed.add(M(new THREE.BoxGeometry(SW + 1, 0.2, SD + 1), new THREE.MeshStandardMaterial({ map: slab, color: '#f4e2c4', roughness: 0.85 }), { at: [0, 0.1, -1] }));
  const timber = F.wood('#8a6a42', 501);
  for (let i = 0; i <= 4; i++) for (const z of [-SD / 2 - 1, SD / 2 - 1]) shed.add(M(rbox(0.25, 4.2, 0.25, 0.03), timber, { at: [-SW / 2 + (i * SW) / 4, 2.3, z] }));
  for (let i = 0; i <= 4; i++) {
    shed.add(M(rbox(0.18, 0.3, SD + 0.4, 0.02), timber, { at: [-SW / 2 + (i * SW) / 4, 4.3, -1] }));
    shed.add(M(pipe([[-SW / 2 + (i * SW) / 4, 4.4, -SD / 2 - 1], [-SW / 2 + (i * SW) / 4, 5.6, -1], [-SW / 2 + (i * SW) / 4, 4.4, SD / 2 - 1]], 0.08, 6, 6), timber));
  }
  const roofT = corrugatedTex('#9aa4aa', 3, 24, [6, 2]);
  for (const s of [-1, 1]) shed.add(M(new THREE.BoxGeometry(SW + 1.4, 0.06, SD / 2 + 1.2), mapped(roofT, 0.5, { metalness: 0.5 }), { at: [0, 5.0, -1 + s * (SD / 4 + 0.35)], rot: [s * 0.3, 0, 0] }));
  const fascia = F.card(signTex([{ t: 'VINO SANO', size: 0.95, color: '#fbf3de' }, { t: 'GRAPE CONCENTRATE · CALIFORNIA', size: 0.42, color: '#f6c35a' }], { w: 1024, h: 256, bg: GRAPE, fg: '#fbf3de', border: '#f6c35a', font: HEAVY }), 7.2, 1.8);
  fascia.position.set(0, 5.7, SD / 2 - 0.4);
  fascia.rotation.x = -0.3;
  shed.add(fascia, M(rbox(7.5, 1.95, 0.12, 0.04), timber, { at: [0, 5.7, SD / 2 - 0.47], rot: [-0.3, 0, 0] }));
  // back wall of planks, with a chalk board and shelves of cartons
  shed.add(M(new THREE.BoxGeometry(SW, 3.6, 0.15), mapped(plankTex('#9a7a50', 7, 10, [3, 1]), 0.85), { at: [0, 2.0, -SD / 2 - 1.1] }));
  const board = F.blackboard({ w: 1.6, h: 1.0, draw: (c, w, h) => { c.fillStyle = 'rgba(236,240,226,0.9)'; c.font = `${h * 0.16}px ${F.CHALK}`; c.fillText('ORDERS:', 30, h * 0.22); c.fillText('NEW YORK  ✓', 30, h * 0.46); c.fillText('CHICAGO  ✓', 30, h * 0.66); c.fillText('BOSTON', 30, h * 0.86); } });
  at(board, -4.2, 2.3, -SD / 2 - 1.0);
  shed.add(board);
  // the long packing table
  const tw = F.wood('#a88456', 502);
  shed.add(M(rbox(9, 0.08, 1.1, 0.02), tw, { at: [0, TH - 0.04, -1.2] }));
  for (const x of [-4.3, -1.5, 1.5, 4.3]) for (const z of [-1.65, -0.75]) shed.add(M(rbox(0.09, TH - 0.08, 0.09, 0.01), tw, { at: [x, (TH - 0.08) / 2 + 0.2, z] }));
  shed.add(M(rbox(8.6, 0.04, 0.9, 0.01), tw, { at: [0, 0.45, -1.2] }));
  // 1) the press, at x = -3
  const press = makePress();
  press.scale.setScalar(0.62);
  at(press, -1.95, TH, -1.35, 0);
  shed.add(press);
  const PRESS_T = W.solid - 0.5, PRESS_UP = W.block + 0.05; // the screw comes down, then up: the block is out
  timed.push((t) => press.userData.set(sm((t - PRESS_T) / 0.5) * (1 - sm((t - PRESS_UP) / 0.35))));
  // the new block slides out of the mould onto the table
  const fresh = bareBrick();
  shed.add(fresh);
  timed.push((t) => { const k = sm((t - PRESS_UP) / 0.4); fresh.position.set(-1.95 + 0.55 * k, TH + 0.08 * (1 - k), -1.35 + 0.35 * k); fresh.visible = t > PRESS_UP - 0.05; fresh.scale.setScalar(t > PRESS_UP ? 1 : 0.8); });
  // trays of bare bricks cooling
  for (let i = 0; i < 6; i++) { const b = bareBrick(); at(b, -3.1 + (i % 3) * 0.28, TH, -1.55 + Math.floor(i / 3) * 0.16, 0); shed.add(b); }
  // 2) the comparison board: a brick and a pound of butter side by side with a ruler, at x = -0.4
  const cmp = new THREE.Group();
  at(cmp, -0.4, TH, -1.0, 0);
  shed.add(cmp);
  cmp.add(M(rbox(0.8, 0.03, 0.42, 0.01), F.wood(F.OAK, 503), { at: [0, 0.015, 0] }));
  const cb = makeBrick({ flavour: 'CLARET', inked: false });
  at(cb, -0.17, 0.03, 0, 0);
  const bu = butterBlock();
  at(bu, 0.17, 0.03, 0, 0);
  cmp.add(cb, bu);
  cmp.add(M(new THREE.BoxGeometry(0.7, 0.008, 0.04), paint('#e9d6a0', { roughness: 0.5 }), { at: [0, 0.034, 0.17], cast: false }));
  for (let i = 0; i <= 14; i++) cmp.add(M(new THREE.BoxGeometry(0.003, 0.002, i % 2 ? 0.012 : 0.022), matte('#2a2430'), { at: [-0.35 + i * 0.05, 0.039, 0.165], cast: false }));
  // 3) the wrapping station at x = +2: paper, twine, a pile of warning sheets, wrapped bricks
  shed.add(at(F.paperStack({ w: 0.4, d: 0.3, h: 0.05, seed: 7, color: '#efe3c8' }), 0.55, TH, -1.45, 0.1));
  shed.add(M(cyl(0.08, 0.12, 16), matte('#c49a5e', 0.9), { at: [0.85, TH + 0.06, -1.6] }));
  for (let i = 0; i < 4; i++) shed.add(at(makeBrick({ flavour: ['SHERRY', 'CLARET'][i % 2], detail: i < 2 }), 0.42 + (i % 2) * 0.28, TH + Math.floor(i / 2) * (BH + 0.01), -0.95, 0.05 * i));
  const wrapping = makeBrick({ flavour: 'SHERRY', inked: true, sheet: true });
  shed.add(wrapping);
  // bins of wrapped bricks by flavour, along the table end and on the floor
  const BIN = { SHERRY: [1.4, -1.0], CLARET: [2.15, -1.0] };
  for (const [f, [x, z]] of Object.entries(BIN)) {
    const bin = brickCrate({ seed: x * 10, flavour: f, w: 0.62, h: 0.2, d: 0.5, stencil: false });
    at(bin, x, TH, z, 0);
    shed.add(bin);
    const tag = F.card(F.labelTex([f], { w: 384, h: 96, bg: FLAVOURS[f], fg: '#fbf3de', border: '#f6c35a' }), 0.6, 0.15);
    tag.position.set(x, TH + 0.12, z + 0.26);
    shed.add(tag);
  }
  ['PORT', 'MUSCATEL', 'CHAMPAGNE', 'CLARET', 'SHERRY', 'PORT'].forEach((f, i) => shed.add(at(brickCrate({ seed: 90 + i, flavour: f }), 4.9 + (i % 2) * 0.66, Math.floor(i / 2) * 0.345 + 0.2, -2.6 + (i % 3) * 0.05, 0.05 * i)));
  // grapes, the kettle, sacks, a hand truck, the delivery truck outside
  for (let i = 0; i < 6; i++) shed.add(at(grapeLug(i + 1), -5.6 + (i % 2) * 0.66, 0.2 + Math.floor(i / 2) * 0.24, -1.4 + (i % 3) * 0.05, 0.05 * i));
  const ket = kettle();
  at(ket, -5.0, 0.2, -3.7, 0);
  shed.add(ket);
  const steam = smoke({ at: [-5.0, 1.75, -3.7], rate: 6, life: 3, rise: 0.8, drift: [0.15, 0.1], size: [0.4, 1.8], color: ['#f4f0ec', '#d8d2d6'], opacity: 0.35, seed: 3, soft: true });
  shed.add(steam.g);
  timed.push((t) => steam.update(t));
  const truck = makeTruck({ color: '#3f6a8a' });
  at(truck, 9.5, 0, 4.0, Math.PI * 0.92);
  shed.add(truck);
  for (let i = 0; i < 4; i++) shed.add(at(brickCrate({ seed: 120 + i, flavour: ['CLARET', 'SHERRY'][i % 2] }), 9.0 + (i % 2) * 0.66 - 1.2, truck.userData.bedY + Math.floor(i / 2) * 0.345, 4.0 + 0.1, 0));
  shed.add(pebbles([-12, 2.5, 12, 6], 1800, 11, ['#a8946e', '#bba67e', '#8e7c5c']), tufts([-30, 3, 30, 30], 3000, 6, (x, z) => Math.abs(((z - 6) % 2.4) - 1.2) > 0.6));

  // ---- the workers ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const presser = add('presser', WORKER, { at: [-2.6, 0.2, -1.9], yaw: 0.7, face: 'calm' });
  const foreman = add('foreman', FOREMAN, { at: [-0.95, 0.2, -1.95], yaw: 0.35, face: 'smug' });
  const wrapper = add('wrapper', WORKER2, { at: [1.75, 0.2, -1.95], yaw: 0.05, face: 'happy' });
  const LEV = (s) => (t) => { const a = press.userData.set ? sm((t - PRESS_T) / 0.5) * (1 - sm((t - PRESS_UP) / 0.35)) * Math.PI * 1.5 : 0; return [-1.95 + s * 0.35 * Math.cos(a), TH + 0.89 - 0.2 * sm((t - PRESS_T) / 0.5) * (1 - sm((t - PRESS_UP) / 0.35)), -1.35 - s * 0.35 * Math.sin(a) * 0.3]; };
  presser.at(PRESS_T - 0.35).reach(LEV(-1), { hand: 'R', hold: PRESS_UP - PRESS_T + 0.5 });
  presser.at(PRESS_T - 0.4).lookAt([-1.95, TH + 0.3, -1.35], { dur: 0.7 });
  presser.at(PRESS_UP - 0.1).lookAt([-2.0, 1.7, 4], { dur: 1.6 }).face('happy');
  foreman.at(W.size - 0.35).point([-0.57, TH + 0.12, -1.0], { hand: 'L', hold: 0.6 });
  foreman.at(W.butter - 0.2).point([-0.23, TH + 0.12, -1.0], { hand: 'L', hold: 0.8 });
  foreman.at(W.size - 0.4).lookAt([-0.4, TH + 0.1, -1.0], { dur: 1.2 });
  foreman.at(W.butter + 0.35).lookAt([1.5, 1.6, 5], { dur: 1.2 }).nod(2);
  // the wrapper puts a sherry brick in its bin, then a claret one
  const T_W1 = W.sherry - 0.55, T_W2 = W.claret - 0.45;
  const claret = makeBrick({ flavour: 'CLARET', inked: true });
  shed.add(claret);
  wrapper.at(T_W1 - 0.45).reach([1.1, TH + 0.12, -1.45], { hand: 'R', hold: 0.4 });
  wrapper.at(T_W1).carry({ hand: 'R', carry: [0.3, -0.05, 0.6] });
  wrapper.at(T_W1 + 0.35).reach([1.4, TH + 0.25, -1.05], { hand: 'R', hold: 0.35 });
  wrapper.at(T_W2 - 0.35).reach([2.4, TH + 0.12, -1.5], { hand: 'L', hold: 0.3 });
  wrapper.at(T_W2 + 0.0).reach([2.15, TH + 0.25, -1.05], { hand: 'L', hold: 0.5 });
  wrapper.at(T_W1 - 0.5).lookAt([1.6, TH + 0.3, -1.2], { dur: 1.6 });
  wrapper.at(W.claret - 0.1).lookAt([1.7, 1.7, 4], { dur: 1 });
  const sherryTr = track(wrapping, [
    { t: -10, at: [1.1, TH, -1.5], rot: [0, 0.1, 0] },
    { t: T_W1, hand: wrapper, side: 'R', off: [0, -0.05, 0.03], rot: [0, 0.2, 0], blend: 0.15 },
    { t: T_W1 + 0.65, at: [1.4, TH + 0.12, -1.02], rot: [0, 0.05, 0], blend: 0.2 },
  ]);
  const claretTr = track(claret, [
    { t: -10, at: [2.4, TH, -1.55], rot: [0, -0.2, 0] },
    { t: T_W2 - 0.05, hand: wrapper, side: 'L', off: [0, -0.05, 0.03], rot: [0, -0.2, 0], blend: 0.15 },
    { t: T_W2 + 0.45, at: [2.15, TH + 0.12, -1.02], rot: [0, -0.05, 0], blend: 0.2 },
  ]);

  // ================= the telegraph office =================
  wire.position.x = WX;
  const { g: room } = buildRoom({ x0: -3.4, x1: 3.4, zb: -2.8, zf: 5, h: 3.3, wall: '#d8c9a4', floor: '#9a6a3c', dado: '#4a3a2a', holes: [{ wall: 'back', a: 0.9, b: 2.7, y0: 0.95, y1: 2.85 }] });
  wire.add(room);
  const win = F.sashWindow({ w: 1.8, sill: 0.95, top: 2.85, blind: 2.5, wall: 0.24, curtain: '#2f6f8a' });
  at(win, 1.8, 0, -2.8);
  wire.add(win);
  const outside = backdrop(8, 5, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h * 0.6); sky.addColorStop(0, '#7fb0dc'); sky.addColorStop(1, '#f6e2b8');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c9a75e'; c.beginPath(); c.moveTo(0, h * 0.62); c.quadraticCurveTo(w * 0.3, h * 0.48, w * 0.6, h * 0.6); c.quadraticCurveTo(w * 0.8, h * 0.52, w, h * 0.6); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    c.fillStyle = '#e9d6b4'; c.fillRect(0, h * 0.72, w, h * 0.28);
    for (const [x, s] of [[0.3, 1], [0.62, 0.8], [0.85, 1.1]]) { // palms
      c.strokeStyle = '#7a5a3a'; c.lineWidth = 12 * s; c.beginPath(); c.moveTo(w * x, h * 0.8); c.quadraticCurveTo(w * x + 20, h * 0.5, w * x + 6, h * (0.42 - 0.08 * s)); c.stroke();
      c.strokeStyle = '#4f7a3c'; c.lineWidth = 10 * s;
      for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; c.beginPath(); c.moveTo(w * x + 6, h * (0.42 - 0.08 * s)); c.quadraticCurveTo(w * x + 6 + Math.cos(a) * 60 * s, h * (0.36 - 0.08 * s), w * x + 6 + Math.cos(a) * 110 * s, h * (0.44 - 0.08 * s) + Math.abs(Math.sin(a)) * 30); c.stroke(); }
    }
  });
  outside.position.set(1.8, 2.0, -6);
  wire.add(outside);
  // the counter with a brass grille, the operator's desk behind it with the key
  const cw = F.wood(F.WALNUT, 520);
  wire.add(M(rbox(3.2, 1.0, 0.6, 0.02), cw, { at: [-1.3, 0.5, -0.7] }), M(rbox(3.3, 0.05, 0.7, 0.01), paint('#e6e0d2', { roughness: 0.2 }), { at: [-1.3, 1.02, -0.7] }));
  for (let i = 0; i < 4; i++) wire.add(M(rbox(0.6, 0.6, 0.02, 0.01), F.wood('#5a3a22', 521 + i), { at: [-2.5 + i * 0.8, 0.5, -0.39] }));
  const grille = new THREE.Group();
  for (let i = 0; i <= 16; i++) { const x = -2.85 + i * 0.2; if (x > -1.45 && x < -0.55) continue; grille.add(M(cyl(0.008, 0.8, 6), brass(0.2), { at: [x, 1.45, -0.75], cast: false })); }
  grille.add(M(new THREE.TorusGeometry(0.45, 0.02, 8, 24, Math.PI), brass(0.2), { at: [-1.0, 1.4, -0.75] }));
  grille.add(M(rbox(3.2, 0.06, 0.05, 0.01), brass(0.2), { at: [-1.3, 1.86, -0.75] }), M(rbox(3.2, 0.04, 0.05, 0.01), brass(0.2), { at: [-1.3, 1.06, -0.75] }));
  const sign = F.card(signTex(['TELEGRAMS'], { w: 768, h: 128, bg: '#2f4a3c', fg: '#f6c35a', border: '#f6c35a', font: HEAVY }), 1.8, 0.3);
  sign.position.set(-1.3, 2.1, -0.74);
  grille.add(sign);
  wire.add(grille);
  // the window in the grille is open where the operator sits; the key sits on the counter there
  const key = telegraphKey();
  at(key, -1.0, 1.045, -0.85, 0);
  wire.add(key);
  // battery jars, pigeonholes with forms, a clock, a calendar, a map, a bench, a palm, a fan, wires out of the window
  for (let i = 0; i < 5; i++) { wire.add(M(cyl(0.09, 0.22, 16), glass('#cfe6ea', 0.45), { at: [-3.0 + i * 0.22, 1.16, -2.55], cast: false }), M(cyl(0.05, 0.2, 10), copper(0.35), { at: [-3.0 + i * 0.22, 1.16, -2.55] }), M(cyl(0.012, 0.08, 6), brass(0.2), { at: [-3.0 + i * 0.22, 1.32, -2.55] })); }
  wire.add(M(rbox(1.3, 0.05, 0.4, 0.01), cw, { at: [-2.55, 1.04, -2.55] }), M(rbox(1.3, 1.0, 0.04, 0.01), cw, { at: [-2.55, 0.5, -2.35] }));
  const holes = new THREE.Group();
  holes.add(M(rbox(1.4, 1.0, 0.35, 0.02), cw, { at: [0, 0, 0] }));
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { holes.add(M(new THREE.BoxGeometry(0.24, 0.2, 0.3), matte('#3a2418', 0.9), { at: [-0.56 + i * 0.28, -0.33 + j * 0.22, 0.03] })); if ((i + j) % 2 === 0) holes.add(M(new THREE.BoxGeometry(0.2, 0.12, 0.02), matte('#f3e8c8', 0.85), { at: [-0.56 + i * 0.28, -0.36 + j * 0.22, 0.16], rot: [-0.3, 0, 0] })); }
  at(holes, -1.4, 2.25, -2.6);
  wire.add(holes);
  const clock = F.wallClock(0.24);
  at(clock, 0.2, 2.65, -2.8, 0);
  clock.userData.hands.h.rotation.z = -((2 + 40 / 60) / 12) * Math.PI * 2;
  wire.add(clock);
  const cal = F.card(canvasTex(256, 330, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#b3262a'; c.fillRect(0, 0, w, 96); c.fillStyle = '#f4efe2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 50px ${HEAVY}`; c.fillText('AUGUST', w / 2, 50); c.fillStyle = '#2a2430'; c.font = `800 80px ${HEAVY}`; c.fillText('1931', w / 2, 160); for (let i = 0; i < 28; i++) c.fillRect(24 + (i % 7) * 31, 220 + Math.floor(i / 7) * 26, 20, 12); }), 0.3, 0.39);
  at(cal, 0.25, 1.95, -2.79, 0);
  wire.add(cal);
  const onRight = (o, y, z) => { o.position.set(3.4, y, z); o.rotation.y = -Math.PI / 2; wire.add(o); return o; };
  onRight(poster([{ t: 'WIRE IT', size: 0.16 }, { t: 'FAST', size: 0.2, color: '#b3262a' }, { t: 'COAST TO COAST', size: 0.08 }], { w: 0.7, h: 0.9, bg: '#f1e6cc', fg: '#2f4a3c', seed: 7 }), 1.9, -1.2);
  onRight(F.framed(1.2, 0.8, (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9d8c2'; c.beginPath(); c.moveTo(w * 0.06, h * 0.25); c.lineTo(w * 0.9, h * 0.18); c.lineTo(w * 0.94, h * 0.5); c.lineTo(w * 0.7, h * 0.85); c.lineTo(w * 0.3, h * 0.8); c.lineTo(w * 0.08, h * 0.6); c.fill(); c.strokeStyle = '#b3262a'; c.lineWidth = 3; for (const [a, b] of [[[0.12, 0.45], [0.9, 0.3]], [[0.12, 0.45], [0.88, 0.45]], [[0.12, 0.45], [0.5, 0.75]]]) { c.beginPath(); c.moveTo(w * a[0], h * a[1]); c.lineTo(w * b[0], h * b[1]); c.stroke(); } c.fillStyle = '#2a2430'; c.font = `800 22px ${HEAVY}`; c.fillText('WIRES', 14, 26); }, { seed: 9 }), 1.9, 1.0);
  // the writing stand where Offer writes his telegram (right side, facing +z)
  const stand = new THREE.Group();
  stand.add(M(rbox(1.1, 0.05, 0.55, 0.01), cw, { at: [0, 1.1, 0], rot: [0.25, 0, 0] }), M(rbox(1.0, 1.05, 0.06, 0.01), cw, { at: [0, 0.55, -0.22] }));
  for (const x of [-0.5, 0.5]) stand.add(M(rbox(0.06, 1.1, 0.5, 0.01), cw, { at: [x, 0.55, 0] }));
  stand.add(at(F.inkwell(), -0.38, 1.16, -0.12, 0), M(rbox(0.3, 0.02, 0.2, 0.004), matte('#f3e8c8', 0.85), { at: [0.33, 1.14, -0.05], rot: [0.25, 0, 0] }));
  at(stand, 1.9, 0, 0.5, Math.PI);
  wire.add(stand);
  const form = F.card(telegramTex(), 0.36, 0.45);
  form.rotation.order = 'YXZ';
  form.rotation.set(-Math.PI / 2 + 0.25, 0, 0);
  form.position.set(1.9, 1.15, 0.47);
  wire.add(form);
  const bench = G(M(rbox(1.4, 0.06, 0.4, 0.015), F.wood(F.OAK, 530), { at: [0, 0.45, 0] }), M(rbox(1.4, 0.35, 0.05, 0.015), F.wood(F.OAK, 531), { at: [0, 0.72, -0.18] }));
  for (const x of [-0.6, 0.6]) bench.add(M(rbox(0.06, 0.45, 0.36, 0.01), F.wood(F.OAK, 532), { at: [x, 0.225, 0] }));
  at(bench, -2.6, 0, 1.4, Math.PI / 2);
  wire.add(bench);
  wire.add(at(F.coatStand({ coat: '#c9b58e', scarf: '#5b1d4c', hat: '#e9dcc0' }), 3.0, 0, 1.9), at(F.wasteBasket({ seed: 7 }), 2.85, 0, -0.2));
  const pot = G(M(lathe([[0, 0], [0.2, 0], [0.26, 0.38], [0.28, 0.42], [0, 0.4]], 20), paint('#b5633c', { roughness: 0.4 })));
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28; pot.add(M(pipe([[0, 0.4, 0], [Math.cos(a) * 0.3, 1.1, Math.sin(a) * 0.3], [Math.cos(a) * 0.6, 0.9, Math.sin(a) * 0.6]], 0.03, 5, 10), matte('#4f7a3c', 0.8))); }
  wire.add(at(pot, 0.3, 0, -2.4));
  const fan = F.pendant({ drop: 0.6 });
  fan.position.set(0, 3.3, 0.5);
  wire.add(fan);
  // the wire runs from the key up the wall, along insulators, out of the window
  wire.add(M(pipe([[-0.85, 1.06, -0.95], [-0.7, 1.4, -2.75], [-0.5, 3.0, -2.75], [0.9, 3.05, -2.75], [1.2, 2.8, -2.95], [1.4, 2.7, -3.5]], 0.008, 4, 60), matte('#1c1a20', 0.5), { cast: false }));
  for (const x of [-0.5, 0.3]) wire.add(M(lathe([[0.03, 0], [0.05, 0.04], [0.03, 0.08], [0, 0.08]], 12), glass('#7ab8a8', 0.8), { at: [x, 3.02, -2.72], rot: [Math.PI / 2, 0, 0] }));
  const pl = new THREE.PointLight('#ffdcae', 4, 9, 2);
  pl.position.set(0, 2.6, 0.6);
  wire.add(pl);
  // the people: the operator at the key behind the grille; Offer at the stand
  const op = add('op', OPERATOR, { at: [WX - 1.0, 0, -1.45], yaw: 0.15, face: 'calm' });
  const offer = add('offer', OFFER, { at: [WX + 1.95, 0, -0.22], yaw: -0.1, face: 'stern' });
  // the operator keys the message: dots and dashes from "telegram" to "indictments"
  const KEYS = [];
  { const r = rng(31); let t = W.telegram - 0.2; while (t < W.indictments + 0.3) { const long = r() < 0.4; KEYS.push([t, long ? 0.22 : 0.08]); t += (long ? 0.22 : 0.08) + 0.08 + r() * 0.06; } }
  const keyDown = (t) => KEYS.some(([a, d]) => t >= a && t < a + d);
  timed.push((t) => key.userData.press(keyDown(t) ? 1 : 0));
  const knob = () => { const v = key.userData.knob; return [WX - 1.0 + v.x, 1.045 + v.y + (0), -0.85 + v.z]; };
  op.at(CUT.s8 - 0.3).reach((t) => { const p = knob(); return [p[0], p[1] + 0.03 + (keyDown(t) ? -0.02 : 0.01), p[2]]; }, { hand: 'R', hold: CUT.s9 - CUT.s8 + 0.5 });
  op.at(CUT.s8 - 0.3).lookAt([WX - 0.3, 1.7, 3.0], { dur: 1.6 }).face('smug');
  op.at(W.karl).lookAt([WX - 1.0, 1.05, -0.85], { dur: 3 });
  // Offer writes, puts his hand on his chest on "claimed responsibility", then taps the form on "included"
  offer.at(CUT.s8 - 0.2).write([WX + 1.85, 1.17, 0.42], { hand: 'R', dur: W.karl - CUT.s8 + 0.2 });
  offer.at(W.karl - 0.1).lookAt([WX + 0.2, 1.55, 3.6], { dur: W.claimed - W.karl + 0.6 });
  offer.at(W.claimed - 0.25).reach(() => { const p = offer.rootAt(W.claimed); return [p.x - 0.05 * Math.sin(p.yaw), 1.0, p.z + 0.16]; }, { hand: 'R', hold: 1.3 }).face('stern');
  offer.at(W.claimed).says(W.indictments - W.claimed + 0.4);
  offer.at(W.included - 0.3).tap([WX + 1.95, 1.17, 0.45], [W.included, W.included + 0.35], { hand: 'L' });
  offer.at(W.included - 0.3).lookAt([WX + 1.9, 1.6, 3.0], { dur: 1.2 });
  offer.at(W.indictments - 0.2).lookAt([WX + 0.2, 1.55, 3.6], { dur: 1 }).nod(1);

  // ---- effects: steam, dust of footfalls, glints ----
  const stars = glint([{ at: [-1.95, TH + 0.75, -1.35], size: 0.5, t0: PRESS_UP + 0.1 }, { at: [WX - 0.95, 1.13, -0.85], size: 0.35, t0: W.telegram + 0.2 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    { name: 'california: Vino Sano, a solid block the size of a pound of butter, in sherry and claret', from: CUT.s3, to: CUT.s4, in: 'whip', dir: -1, mood: SUNNY, shadow: 18,
      T: [CUT.s3, W.vinoSano + 0.2, W.block + 0.1, W.butter + 0.1, W.sherry, CUT.s4],
      pos: [[-3.5, 2.6, 21], [-2.2, 2.4, 9.0], [-2.25, 1.95, 3.9], [-0.6, 1.95, 3.7], [1.55, 1.95, 3.8], [1.75, 1.95, 3.9]],
      look: [[0, 3.6, 0], [-1.6, 2.6, 0.0], [-2.2, 1.45, -1.5], [-0.65, 1.45, -1.3], [1.7, 1.42, -1.3], [1.8, 1.42, -1.3]],
      fov: [38, 36, 34, 34, 34, 34], focus: [21.3, 9.2, 5.5, 5.0, 5.2, 5.3], K: [70, 70, 60, 60, 60, 60], band: 0.04 },
    { name: 'telegraph office: a telegram from California; Karl Offer claims responsibility', from: CUT.s8, to: CUT.s9, in: 'whip', dir: 1, mood: WIRE_MOOD, shadow: 9, hazeD: 0.01,
      T: [CUT.s8, W.telegram + 0.45, W.california2 + 0.25, W.national, W.responsibility + 0.4, W.included + 0.2, CUT.s9],
      pos: [[WX - 0.5, 1.75, 2.7], [WX - 0.55, 1.72, 2.4], [WX - 0.1, 1.75, 3.1], [WX + 1.2, 1.65, 4.6], [WX + 1.6, 1.65, 4.2], [WX + 1.9, 1.66, 3.0], [WX + 1.9, 1.65, 2.85]],
      look: [[WX - 1.0, 1.3, -1.0], [WX - 1.0, 1.28, -1.0], [WX + 0.6, 1.9, -2.6], [WX + 1.9, 1.3, -0.2], [WX + 1.9, 1.3, -0.2], [WX + 1.9, 1.35, 0.3], [WX + 1.9, 1.35, 0.3]],
      fov: [34, 34, 36, 36, 34, 34, 34], focus: [3.7, 3.45, 6.3, 4.9, 4.5, 2.7, 2.55], K: [70, 70, 70, 60, 60, 70, 70], band: 0.05 },
  ];
  const labels = [
    ['CALIFORNIA', { at: [-3.0, 6.6, -6], from: W.california, to: W.vinoSano - 0.1, rim: '#f6c35a', size: 0.065 }],
    ['VINO SANO', { at: [-1.2, 3.7, 4.0], from: W.vinoSano, to: W.solid - 0.2, rim: '#c25a9a', size: 0.065 }],
    ['SOLID GRAPE CONCENTRATE', { at: [-2.0, TH + 1.05, -1.3], from: W.block, to: W.size - 0.2, rim: '#c25a9a', size: 0.045 }],
    ['ABOUT 1 LB OF BUTTER', { at: [-0.4, TH + 0.55, -1.0], from: W.size, to: W.flavours - 0.1, rim: '#f6c35a', size: 0.048 }],
    ['SHERRY', { at: [1.4, TH + 0.5, -1.0], from: W.sherry, to: CUT.s4 - 0.03, rim: FLAVOURS.SHERRY, size: 0.055 }],
    ['CLARET', { at: [2.15, TH + 0.8, -1.0], from: W.claret, to: CUT.s4 - 0.03, rim: '#d94a6a', size: 0.055 }],
    ['TELEGRAM', { at: [WX - 1.0, 1.75, -0.85], from: W.telegram, to: W.california2 - 0.05, rim: '#f6c35a', size: 0.06 }],
    ['FROM CALIFORNIA', { at: [WX + 1.2, 2.5, -2.6], from: W.california2, to: W.karl - 0.05, rim: '#f6c35a', size: 0.05 }],
    ['KARL OFFER', { at: [WX + 1.95, 2.3, -0.2], from: W.karl, to: W.national - 0.05, rim: '#7fc4f0', size: 0.06 }],
    ['NATIONAL MANAGER', { at: [WX + 1.95, 2.3, -0.2], from: W.national, to: W.claimed - 0.05, rim: '#7fc4f0', size: 0.05 }],
    ['CLAIMS RESPONSIBILITY', { at: [WX + 1.95, 2.25, -0.2], from: W.claimed, to: W.included - 0.15, rim: '#f6c35a', size: 0.045 }],
    ['INCLUDE ME', { at: [WX + 1.9, 1.98, 0.1], from: W.included, to: CUT.s9 - 0.03, rim: '#ff6b5a', icon: 'x', size: 0.06 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const atWire = between(t, CUT.s8 - 0.5, CUT.s9 + 0.5);
      shed.visible = !atWire;
      wire.visible = atWire;
      const show = { presser: !atWire, foreman: !atWire, wrapper: !atWire, op: atWire, offer: atWire };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      for (const f of timed) f(t);
      cast.update(t);
      sherryTr(t); claretTr(t);
      clock.userData.hands.s.rotation.z = -((t % 60) / 60) * Math.PI * 2;
    },
  };
}
