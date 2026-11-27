// 038 place: THE FAMILY KITCHEN. A sunny cream-and-teal kitchen with an enamel stove, a sink under the window, jars on
// a shelf, an icebox, and the table in the middle. Two flights, years apart:
//   s2 (CUT.s2)  childhood: little Donald cracks his fingers at the table; his mother, rolling pastry across it, stops and
//                warns him (dramatised line): ARTHRITIS?
//   s4 (CUT.s4)  adulthood (YEARS LATER): grown-up Donald at a family tea, cracking away; two aunts and his
//                mother-in-law wag their fingers at him in turn
// Local space: floor y = 0, back wall z = BACK, cameras at +z.
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { smoke } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  G, M, at, rbox, cyl, lathe, F, paint, matte, mapped, brass, steel, glass, glow, canvasTex, rng, ink,
  TAU, seg, sm, FONT, LEFT_C, BOY, MOTHER, UNGER_MID, AUNT1, AUNT2, MIL,
  popFx, roomShell, streetView, plant,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const KITCHEN = {
  ...MOOD.ROOM, sunDir: dir(-30, 42), sun: '#fff2d6', sunI: 2.6,
  top: '#b8c8c0', hor: '#f4ead0', gnd: '#5a4a3a', glow: 0.7, disc: 0, envI: 1.05,
  haze: '#e6dcc0', hazeD: 0.006, charTint: '#fff8ea', charShadow: [0.8, 0.78, 0.8], bloom: 0.5, exposure: 0.92, sat: 1.12,
};
const BACK = -3.0;
const TAB = { x: 0, z: -0.95, w: 1.5, d: 0.9, h: 0.76 };
const BOY_AT = [0.78, 0, -0.22], MUM_AT = [-0.3, 0, -1.62];
const DON_AT = [0.85, 0, -0.2];
const A1 = [-0.62, 0, -1.62], A2 = [-1.05, 0, -0.5], ML = [0.02, 0, -1.68];
export const BOY_POPS = [8.55, 9.45, 10.35, W.cracking + 0.05];
export const DON_POPS = [26.6, 27.7, 28.9, 29.9];

function stove() {
  const g = new THREE.Group(), en = paint('#f2ecdc', { roughness: 0.2 }), blk = paint('#1d1c22', { roughness: 0.3 }), chrome = steel(0.12);
  g.add(M(rbox(1.0, 0.82, 0.66, 0.04), en, { at: [0, 0.49, 0] }));
  for (const x of [-0.45, 0.45]) for (const z of [-0.28, 0.28]) g.add(M(cyl(0.03, 0.1, 10), blk, { at: [x, 0.05, z] }));
  g.add(M(rbox(1.0, 0.04, 0.66, 0.015), blk, { at: [0, 0.92, 0] }));
  for (const [x, z] of [[-0.25, -0.15], [0.25, -0.15], [-0.25, 0.15], [0.25, 0.15]]) {
    g.add(M(new THREE.TorusGeometry(0.09, 0.014, 8, 24), steel(0.3), { at: [x, 0.945, z], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(cyl(0.05, 0.01, 16), matte('#3a3640', 0.6), { at: [x, 0.942, z] }));
  }
  g.add(M(rbox(0.62, 0.42, 0.03, 0.02), en, { at: [-0.12, 0.45, 0.34] }), M(rbox(0.5, 0.03, 0.04, 0.012), chrome, { at: [-0.12, 0.68, 0.37] }));
  g.add(M(new THREE.PlaneGeometry(0.3, 0.16), glass('#2a2430', 0.6), { at: [-0.12, 0.47, 0.357], cast: false }));
  g.add(M(rbox(0.24, 0.42, 0.03, 0.02), en, { at: [0.36, 0.45, 0.34] }), M(cyl(0.012, 0.2, 8), chrome, { at: [0.36, 0.45, 0.37] }));
  for (let i = 0; i < 5; i++) g.add(M(cyl(0.025, 0.035, 14), blk, { at: [-0.36 + i * 0.18, 0.81, 0.345], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(1.0, 0.36, 0.06, 0.02), en, { at: [0, 1.1, -0.3] }), M(rbox(1.02, 0.03, 0.08, 0.01), chrome, { at: [0, 1.29, -0.3] }));
  return g;
}
function pot(color = '#c44140') {
  return G(M(lathe([[0, 0], [0.15, 0], [0.16, 0.02], [0.16, 0.18], [0.17, 0.19], [0, 0.19]], 28), paint(color)), M(cyl(0.012, 0.22, 8), steel(0.2), { at: [0.25, 0.15, 0], rot: [0, 0, Math.PI / 2] }), M(cyl(0.155, 0.02, 28), paint(color), { at: [0, 0.2, 0] }), M(new THREE.SphereGeometry(0.025, 10, 8), brass(0.2), { at: [0, 0.225, 0] }));
}
function kettle() {
  return G(M(lathe([[0, 0], [0.11, 0], [0.13, 0.06], [0.12, 0.14], [0.06, 0.2], [0.02, 0.21], [0, 0.21]], 24), steel(0.12)), M(new THREE.TorusGeometry(0.08, 0.012, 8, 20, Math.PI), matte('#1d1c22', 0.5), { at: [0, 0.22, 0] }), M(cyl(0.018, 0.14, 8, 0.01), steel(0.12), { at: [0.14, 0.12, 0], rot: [0, 0, -0.9] }));
}
function cabinet(w, colorTop = '#e9e1cd') {
  const g = new THREE.Group(), body = paint('#4f8a8a', { roughness: 0.35 });
  g.add(M(rbox(w, 0.86, 0.6, 0.02), body, { at: [0, 0.43, 0] }), M(rbox(w + 0.04, 0.05, 0.64, 0.01), paint(colorTop, { roughness: 0.25 }), { at: [0, 0.885, 0.01] }));
  const n = Math.max(1, Math.round(w / 0.5));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w / n) * (i + 0.5);
    g.add(M(rbox(w / n - 0.06, 0.66, 0.02, 0.01), paint('#5fa0a0', { roughness: 0.3 }), { at: [x, 0.42, 0.305] }), M(cyl(0.018, 0.02, 10), brass(0.2), { at: [x + (i % 2 ? -1 : 1) * (w / n / 2 - 0.08), 0.62, 0.32], rot: [Math.PI / 2, 0, 0] }));
  }
  return g;
}
function sink() {
  const g = cabinet(1.2);
  g.add(M(rbox(0.7, 0.18, 0.45, 0.04), paint('#ffffff', { roughness: 0.12 }), { at: [0, 0.83, 0] }), M(rbox(0.6, 0.1, 0.36, 0.03), matte('#9aa6aa', 0.3), { at: [0, 0.87, 0] }));
  g.add(M(cyl(0.02, 0.3, 10), steel(0.1), { at: [0, 1.06, -0.24] }), M(pipe([[0, 1.2, -0.24], [0, 1.26, -0.2], [0, 1.24, -0.08], [0, 1.18, -0.05]], 0.018, 8, 12), steel(0.1)));
  for (const x of [-0.1, 0.1]) g.add(M(cyl(0.03, 0.04, 10), paint(x < 0 ? '#c44140' : '#2f5d8a'), { at: [x, 1.04, -0.24] }));
  return g;
}
const pipe = (pts, r, a, b) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), b, r, a);
function jar(c, h = 0.22, seed = 1) {
  return G(M(cyl(0.07, h, 16), glass('#e6f2f4', 0.35), { at: [0, h / 2, 0], cast: false }), M(cyl(0.062, h * 0.7, 16), matte(c, 0.7), { at: [0, h * 0.36, 0] }), M(cyl(0.075, 0.04, 16), paint(['#c44140', '#2f5d8a', '#f0b83a'][seed % 3]), { at: [0, h + 0.02, 0] }));
}
function iceBox() {
  const g = new THREE.Group(), wd = F.wood(F.OAK, 31);
  g.add(M(rbox(0.8, 1.5, 0.6, 0.03), wd, { at: [0, 0.75, 0] }));
  for (const [y, h] of [[1.12, 0.6], [0.42, 0.66]]) {
    g.add(M(rbox(0.66, h, 0.03, 0.02), F.wood(F.OAK, 32), { at: [0, y, 0.31] }));
    for (const yy of [y - h * 0.3, y + h * 0.3]) g.add(M(rbox(0.06, 0.08, 0.03, 0.01), brass(0.2), { at: [-0.3, yy, 0.33] }));
    g.add(M(rbox(0.05, 0.14, 0.05, 0.015), brass(0.15), { at: [0.27, y, 0.34] }));
  }
  return g;
}
function chair(c = '#c44140') {
  const g = new THREE.Group(), wd = paint(c, { roughness: 0.3 });
  g.add(M(rbox(0.44, 0.05, 0.42, 0.015), wd, { at: [0, 0.46, 0] }));
  for (const x of [-0.18, 0.18]) for (const z of [-0.17, 0.17]) g.add(M(cyl(0.02, 0.46, 8), wd, { at: [x, 0.23, z] }));
  for (const x of [-0.18, 0.18]) g.add(M(cyl(0.02, 0.5, 8), wd, { at: [x, 0.72, -0.18] }));
  g.add(M(rbox(0.42, 0.1, 0.03, 0.01), wd, { at: [0, 0.92, -0.18] }), M(rbox(0.42, 0.05, 0.03, 0.01), wd, { at: [0, 0.74, -0.18] }));
  return g;
}
function clothTex() {
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(196,65,64,0.55)';
    for (let i = 0; i < 8; i += 2) { c.fillRect(i * 32, 0, 32, h); c.fillRect(0, i * 32, w, 32); }
  }, { repeat: [3, 2] });
}
function cake() {
  return G(M(cyl(0.16, 0.12, 28), paint('#f6d0c8', { roughness: 0.3 }), { at: [0, 0.08, 0] }), M(cyl(0.2, 0.02, 28), paint('#fbf7ee', { roughness: 0.2 }), { at: [0, 0.01, 0] }), M(cyl(0.165, 0.025, 28), paint('#fbf7ee'), { at: [0, 0.15, 0] }), ...[0, 1, 2, 3, 4, 5].map((i) => M(new THREE.SphereGeometry(0.022, 10, 8), paint('#c44140'), { at: [Math.cos(i * 1.05) * 0.11, 0.175, Math.sin(i * 1.05) * 0.11] })));
}
function teacup(c = '#2f5d8a') {
  return G(M(cyl(0.07, 0.01, 18), paint('#fbf7ee'), { at: [0, 0.005, 0] }), M(lathe([[0, 0], [0.03, 0], [0.045, 0.05], [0.048, 0.06], [0, 0.06]], 18), paint('#fbf7ee'), { at: [0, 0.01, 0] }), M(new THREE.TorusGeometry(0.015, 0.004, 6, 12), paint('#fbf7ee'), { at: [0.05, 0.045, 0] }), M(cyl(0.046, 0.008, 18), paint(c), { at: [0, 0.058, 0] }));
}

export function buildKitchen() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -3.8, x1: 3.8, back: BACK, front: 9, h: 3.0, wall: '#f3e6bc', dado: '#4f8a8a', floor: '#efe6d0', floor2: '#c9574e', boards: false, windows: [{ x: -1.35, w: 1.4, y0: 1.2, y1: 2.45, curtain: '#c44140' }], view: streetView(21, { top: '#9fd0f0' }), seed: 8, panels: false });
  g.add(room.g);

  // ---- the back wall: counter and sink, stove, icebox, shelf with jars ----
  g.add(at(cabinet(1.0), -2.7, 0, BACK + 0.32), at(sink(), -1.35, 0, BACK + 0.32), at(cabinet(0.6), -0.45, 0, BACK + 0.32));
  g.add(at(stove(), 0.75, 0, BACK + 0.36), at(pot(), 0.5, 0.94, BACK + 0.25), at(kettle(), 1.0, 0.94, BACK + 0.45, 0.4));
  g.add(at(iceBox(), 2.0, 0, BACK + 0.32), at(cabinet(1.0), 3.15, 0, BACK + 0.32));
  const steam = smoke({ at: [0.5, 1.2, BACK + 0.25], rate: 4, life: 2.2, rise: 0.5, drift: [0.05, 0.02], size: [0.08, 0.45], color: ['#ffffff', '#efeae4'], opacity: 0.35, seed: 5 });
  g.add(steam.g);
  timed.push((t) => steam.update(t));
  g.add(M(rbox(1.7, 0.04, 0.24, 0.01), F.wood(F.PINE, 5), { at: [-2.7, 1.9, BACK + 0.12] }), M(rbox(1.3, 0.04, 0.24, 0.01), F.wood(F.PINE, 6), { at: [2.6, 1.85, BACK + 0.12] }));
  ['#e9c98a', '#c44140', '#6aa45a', '#f6efe0', '#8a5a34'].forEach((c, i) => g.add(at(jar(c, 0.18 + (i % 2) * 0.06, i), -3.35 + i * 0.32, 1.92, BACK + 0.12)));
  for (let i = 0; i < 4; i++) g.add(M(cyl(0.12, 0.015, 24), paint(['#2f5d8a', '#fbf7ee', '#c44140', '#fbf7ee'][i], { roughness: 0.2 }), { at: [2.15 + i * 0.25, 2.0, BACK + 0.08], rot: [Math.PI / 2 - 0.15, 0, 0] }));
  g.add(at(G(M(rbox(0.3, 0.14, 0.16, 0.06), paint('#c9733a', { roughness: 0.6 }), { at: [0, 0.07, 0] })), -2.9, 0.91, BACK + 0.35, 0.3));
  g.add(at(G(M(new THREE.SphereGeometry(0.16, 20, 10, 0, TAU, Math.PI / 2, Math.PI / 2), paint('#f0b83a'), { at: [0, 0.16, 0], rot: [Math.PI, 0, 0] }), M(new THREE.SphereGeometry(0.05, 12, 8), paint('#c44140'), { at: [0, 0.18, 0] }), M(new THREE.SphereGeometry(0.05, 12, 8), paint('#6aa45a'), { at: [0.06, 0.17, 0.04] }), M(new THREE.SphereGeometry(0.05, 12, 8), paint('#f0b83a'), { at: [-0.05, 0.17, 0.03] })), -0.45, 0.91, BACK + 0.35));
  g.add(at(jar('#f6efe0', 0.25, 2), 3.05, 0.91, BACK + 0.35));
  const clock = F.wallClock(0.18);
  room.wall(-0.25, 2.3, clock);
  g.add(at(plant(9, 0.8, '#2f5d8a'), -1.85, 1.2, BACK + 0.15), at(F.radio(), 3.35, 0.91, BACK + 0.4, -0.3));
  g.add(at(F.rug(3.0, 2.2, { seed: 9, field: '#c9a24a', border: '#2f5d8a', cream: '#f6efe0' }), 0.1, 0.004, -0.7), at(chair('#6aa45a'), 2.1, 0, 1.6, -0.9), at(F.wasteBasket({ color: '#4f8a8a' }), 2.6, 0, -1.8));
  g.add(at(plant(11, 1.2), 3.4, 0, 0.3), at(F.rug(1.6, 1.0, { seed: 3, field: '#2f5d8a', border: '#c44140' }), -1.35, 0.003, BACK + 1.1));

  // ---- the table ----
  const table = new THREE.Group();
  at(table, TAB.x, 0, TAB.z);
  g.add(table);
  table.add(M(rbox(TAB.w, 0.05, TAB.d, 0.015), F.wood(F.OAK, 51), { at: [0, TAB.h - 0.025, 0] }));
  table.add(M(rbox(TAB.w - 0.1, 0.006, TAB.d - 0.1, 0.003), mapped(clothTex(), 0.7), { at: [0, TAB.h + 0.003, 0], cast: false }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) table.add(M(cyl(0.035, TAB.h - 0.05, 10, 0.025), F.wood(F.OAK, 52), { at: [x * (TAB.w / 2 - 0.08), (TAB.h - 0.05) / 2, z * (TAB.d / 2 - 0.08)] }));
  g.add(at(chair(), -1.15, 0, -1.45, 0.5), at(chair('#2f5d8a'), 1.15, 0, -1.5, -0.5), at(chair('#f0b83a'), -1.3, 0, 0.15, 2.6));
  // childhood: pastry, a rolling pin, flour; adulthood: a cake and teacups
  const pastry = M(cyl(0.26, 0.012, 32), paint('#f3dcae', { roughness: 0.6 }), { at: [-0.2, TAB.h + 0.012, -1.05] });
  pastry.scale.z = 0.7;
  const flour = M(cyl(0.38, 0.003, 32), matte('#ffffff', 0.95), { at: [-0.2, TAB.h + 0.007, -1.05] });
  const pin = G(M(cyl(0.035, 0.32, 16), F.wood(F.PINE, 9), { rot: [0, 0, Math.PI / 2] }), ...[-1, 1].map((s) => M(cyl(0.015, 0.1, 8), F.wood(F.WALNUT, 9), { at: [s * 0.21, 0, 0], rot: [0, 0, Math.PI / 2] })));
  ink(pin.children[0], 0.008);
  const bowl = G(M(lathe([[0, 0], [0.08, 0], [0.16, 0.1], [0.17, 0.11], [0, 0.11]], 24), paint('#fbf7ee', { roughness: 0.2 })), M(cyl(0.15, 0.01, 24), matte('#f3dcae', 0.8), { at: [0, 0.09, 0] }));
  at(bowl, 0.45, TAB.h, -1.2);
  const child = G(pastry, flour, pin, bowl);
  g.add(child);
  const adult = G(at(cake(), -0.05, TAB.h, -1.0), at(teacup(), -0.5, TAB.h, -1.15), at(teacup('#c44140'), 0.35, TAB.h, -1.2), at(teacup('#6aa45a'), -0.62, TAB.h, -0.75), at(teacup('#f0b83a'), 0.55, TAB.h, -0.7), at(G(M(lathe([[0, 0], [0.08, 0], [0.11, 0.08], [0.09, 0.16], [0.03, 0.2], [0, 0.2]], 20), paint('#2f5d8a'))), 0.15, TAB.h, -1.35));
  g.add(adult);
  const PIN = (t) => [-0.2 + 0.12 * Math.sin((t - CUT.s2) * 4.2) * (t < W.cracking ? 1 : Math.max(0, 1 - (t - W.cracking) / 0.3)), TAB.h + 0.06, -1.15];
  timed.push((t) => {
    const p = PIN(t);
    pin.position.set(p[0], p[1], p[2]);
    pin.children[0].rotation.x = (p[0] + 0.2) / 0.035;
    child.visible = t < CUT.s3;
    adult.visible = t >= CUT.s4;
  });

  // ---- the people ----
  const cast = makeCast(g);
  const boy = cast.add('boy', makeStickman(BOY), { at: BOY_AT, yaw: -0.25, face: 'calm' });
  const mum = cast.add('mother', makeStickman(MOTHER), { at: MUM_AT, yaw: 0.1, face: 'calm' });
  // childhood: he cracks away; she rolls pastry, stops, and warns him
  boy.at(CUT.s2 - 0.3).crackKnuckles({ pops: BOY_POPS, dur: W.cracking + 0.5 - CUT.s2 + 0.3, face: 'happy' }).lookAt([1.2, 1.1, 5], { dur: 2.5 });
  boy.at(W.mother).lookAt([-1.4, 1.0, 1.3], { dur: W.keep - W.mother });
  mum.at(CUT.s2 - 0.3).reach((t) => { const p = PIN(t); return [p[0] - 0.2, p[1] + 0.02, p[2] + 0.02]; }, { hand: 'R', hold: W.cracking - CUT.s2 + 0.6 }).reach((t) => { const p = PIN(t); return [p[0] + 0.2, p[1] + 0.02, p[2] + 0.02]; }, { hand: 'L', hold: W.cracking - CUT.s2 + 0.6 });
  mum.at(CUT.s2 - 0.3).lookAt([-0.2, TAB.h, -1.05], { dur: W.told - CUT.s2 + 0.3 }).face('calm');
  mum.at(W.told).lookAt([1.0, 1.5, 5], { dur: 1.2 }).face('worried');
  mum.at(W.cracking - 0.1).lookAt(boy, { dur: 3.5 }).face('stern');
  mum.at(W.keep - 0.15).point(boy, { hand: 'R', hold: W.arthritis - W.keep + 0.4 }).says(W.arthritis - W.keep + 0.45);
  mum.at(W.arthritis - 0.4).shakeHead(2);
  boy.at(W.keep + 0.15).flinch(0.6);
  boy.at(W.donald2 + 0.2).face('worried').lookAt([1.0, 1.2, 5], { dur: 1.5 });
  boy.at(W.arthritis - 0.05).gasp(0.8);

  // adulthood: grown-up Donald cracks his knuckles at the tea table; the aunts, then the mother-in-law, warn him
  const don = cast.add('donald', makeStickman(UNGER_MID), { at: DON_AT, yaw: -0.4, face: 'calm' });
  const a1 = cast.add('aunt1', makeStickman(AUNT1), { at: A1, yaw: 0.2, face: 'calm' });
  const a2 = cast.add('aunt2', makeStickman(AUNT2), { at: A2, yaw: 0.9, face: 'calm' });
  const ml = cast.add('mil', makeStickman(MIL), { at: ML, yaw: -0.1, face: 'calm' });
  don.at(CUT.s4 - 0.2).crackKnuckles({ pops: DON_POPS, dur: CUT.s5 - CUT.s4 + 0.2, face: 'smug' }).lookAt([0.8, 1.5, 5.5], { dur: 2 });
  don.at(W.aunts).lookAt([-1.6, 1.4, 1.4], { dur: 0.8 }).after(0.85).lookAt([-0.6, 1.5, 3], { dur: 1.2 }).after(1.3).lookAt([0.8, 1.5, 5.5], { dur: 1 });
  for (const a of [a1, a2]) a.at(CUT.s4).lookAt(don, { dur: 6 }).face('worried');
  ml.at(CUT.s4).lookAt([0.3, TAB.h, -1.2], { dur: W.motherInLaw - CUT.s4 - 0.4 }).face('calm');
  a1.at(W.aunts - 0.1).point(don, { hand: 'L', hold: 1.4 }).says(0.7).face('stern');
  a2.at(W.aunts + 0.05).point(don, { hand: 'L', hold: 1.3 }).shakeHead(2).face('stern');
  ml.at(W.motherInLaw - 0.4).lookAt(don, { dur: 2 });
  ml.at(W.motherInLaw - 0.1).point(don, { hand: 'L', hold: 1.4 }).says(0.9).face('angry');

  // ---- the pops: a glint and a ring at the cracking hands ----
  const hp = { boy: new THREE.Vector3(), donald: new THREE.Vector3() };
  const pops = popFx([...BOY_POPS.map((t) => ({ t, pos: () => [hp.boy.x, hp.boy.y, hp.boy.z + 0.05], size: 0.13 })), ...DON_POPS.map((t) => ({ t, pos: () => [hp.donald.x, hp.donald.y, hp.donald.z + 0.05], size: 0.15 }))]);
  g.add(pops.g);

  const shots = [
    { name: 'kitchen: his mother warns him', from: CUT.s2, to: CUT.s3, in: 'flash', mood: KITCHEN, shadow: 8,
      T: [CUT.s2, W.happen, W.cracking, W.keep + 0.2, W.arthritis, CUT.s3],
      pos: [[1.7, 1.5, 6.0], [1.35, 1.45, 5.7], [1.1, 1.3, 5.1], [0.45, 1.4, 5.4], [0.7, 1.28, 4.9], [0.75, 1.26, 4.7]],
      look: [[0.15, 1.05, -0.9], [0.25, 1.05, -0.8], [0.5, 0.95, -0.45], [0.15, 1.1, -0.95], [0.45, 0.98, -0.5], [0.5, 0.98, -0.45]],
      fov: [32, 32, 31, 31, 30, 30], focusOn: [0.3, 1.0, -0.7], K: 50, band: 0.05 },
    { name: 'kitchen, years later: the aunts and the mother-in-law', from: CUT.s4, to: CUT.s5, in: 'whip', dir: -1, mood: KITCHEN, shadow: 8,
      T: [CUT.s4, W.aunts + 0.1, W.motherInLaw + 0.2, CUT.s5],
      pos: [[-0.2, 1.6, 7.6], [-0.4, 1.55, 7.2], [0.05, 1.55, 7.1], [0.15, 1.5, 6.8]],
      look: [[0.0, 1.1, -0.9], [-0.15, 1.1, -0.95], [0.05, 1.1, -0.95], [0.1, 1.08, -0.9]],
      fov: [30, 30, 30, 29.5], focusOn: [0.1, 1.1, -1.0], K: 50, band: 0.05 },
  ];
  const labels = [
    ['ARTHRITIS?', { at: [BOY_AT[0], 1.6, BOY_AT[2]], from: W.arthritis - 0.05, to: CUT.s3 - 0.04, size: 0.065, icon: 'x', rim: '#ff6b5a' }],
    ['YEARS LATER', { at: [0.1, 2.15, -1.0], from: CUT.s4 + 0.1, to: W.aunts - 0.25, size: 0.055, rim: '#f6c35a' }],
    ['AUNTS', { at: [-0.8, 2.0, -1.05], from: W.aunts, to: CUT.s5 - 0.05, size: 0.055, rim: '#6aa45a' }],
    ['MOTHER-IN-LAW', { at: [0.1, 2.12, -1.68], from: W.motherInLaw, to: CUT.s5 - 0.05, size: 0.05, rim: '#4fb0c0' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const young = t < CUT.s3;
      boy.actor.g.visible = mum.actor.g.visible = young;
      don.actor.g.visible = a1.actor.g.visible = a2.actor.g.visible = ml.actor.g.visible = !young;
      for (const f of timed) f(t);
      cast.update(t);
      boy.actor.sockets.handL.getWorldPosition(hp.boy); g.worldToLocal(hp.boy);
      don.actor.sockets.handL.getWorldPosition(hp.donald); g.worldToLocal(hp.donald);
      pops.update(t);
      clock.userData.hands.m.rotation.z = -t * 0.5;
      clock.userData.hands.h.rotation.z = -t * 0.04 - (young ? 0 : 1.3);
    },
  };
}
