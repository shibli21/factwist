// 037 place: THE WORKSHOP, a back room at night with blankets over the windows. Three flights:
//   s1  (CUT.s1)  the hook: Günter sews the patchwork at the machine, Peter guides the fabric, the heap of panels
//   s4  (CUT.s4)  the warning: round the map table, Doris lifts the model balloon up, and sets it down on the EAST side
//   s6  (CUT.s6)  the Wetzels come back; the heap is far bigger: a bigger balloon
// Local space: floor y = 0, back wall z = BACK, cameras at +z. People face +z unless they act on something.
import * as THREE from 'three';
import { paint, matte, mapped, steel, brass, glow, canvasTex, copper } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, lathe, crate, plankTex, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  TAU, seg, lerp, sm, FONT, PETER, DORIS, GUNTER, PETRA,
  makeBalloon, sewingMachine, fabricHeap, fabricStrip, bolt, mapTex, roomShell, TAFFETA,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const WORK = {
  ...MOOD.ROOM, sunDir: dir(24, 56), sun: '#ffd9a6', sunI: 2.3,
  top: '#8a6a50', hor: '#e8c89a', gnd: '#4d3a2e', glow: 0.6, disc: 0, envI: 1.0,
  haze: '#c9a57c', hazeD: 0.004, charTint: '#fff2da', charShadow: [0.66, 0.6, 0.62], bloom: 0.6, exposure: 1.0, sat: 1.1,
};
const BACK = -3;
const TOP = 0.7; // the sewing table
const SEW = [0.0, 0, -0.95]; // the sewing table's centre
const MACH = [-0.05, TOP, -0.95]; // the machine on it (built at 1.8 times its own size, to suit the big heads)
const MS = 1.35;
const NEEDLE = [MACH[0] + 0.17 * MS, TOP + 0.05 * MS, MACH[2]];
const MAPT = [2.6, 0, 0.25], MTOP = 0.8; // the map table
const MODEL_AT = [2.98, MTOP + 0.005, 0.1]; // the model balloon stands on the WEST half to begin with
// a held prop kept upright in its holder's own frame, whatever the hand is doing
const _uq = new THREE.Quaternion(), _uq2 = new THREE.Quaternion();
const upright = (actor) => (p) => { p.parent.updateWorldMatrix(true, false); const inv = p.parent.getWorldQuaternion(_uq2).invert(); actor.g.getWorldQuaternion(_uq); p.quaternion.copy(inv.multiply(_uq)); };
const EAST_AT = [2.3, MTOP + 0.005, 0.36];

function table(w, d, h, seed = 1) {
  const g = new THREE.Group(), top = mapped(plankTex('#9a7650', seed, 5), 0.7), leg = paint('#6a4a32', { roughness: 0.5 });
  g.add(M(rbox(w, 0.05, d, 0.01), top, { at: [0, h - 0.025, 0] }));
  g.add(M(rbox(w - 0.1, 0.08, d - 0.1, 0.01), leg, { at: [0, h - 0.09, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.06, h - 0.05, 0.06, 0.01), leg, { at: [x * (w / 2 - 0.06), (h - 0.05) / 2, z * (d / 2 - 0.06)] }));
  return g;
}
function stool(h = 0.48) {
  const g = new THREE.Group(), wd = paint('#7a5236', { roughness: 0.5 });
  g.add(M(cyl(0.18, 0.04, 18), wd, { at: [0, h - 0.02, 0] }));
  for (let k = 0; k < 3; k++) { const a = (k * TAU) / 3; g.add(M(cyl(0.02, h, 6), wd, { at: [Math.cos(a) * 0.12, h / 2, Math.sin(a) * 0.12], rot: [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12] })); }
  return g;
}
function shelves(w = 2.2, h = 2.1, seed = 3) {
  const g = new THREE.Group(), wd = mapped(plankTex('#8a6a48', seed, 3), 0.8), r = rng(seed);
  for (const x of [-w / 2, w / 2]) g.add(M(rbox(0.05, h, 0.42, 0.01), wd, { at: [x, h / 2, 0] }));
  const n = Math.floor((h - 0.3) / 0.55) + 1;
  for (let k = 0; k < n; k++) {
    const y = 0.3 + k * 0.55;
    g.add(M(rbox(w, 0.04, 0.42, 0.01), wd, { at: [0, y, 0] }));
    // rolls of cloth on the lower shelves, boxes and jars higher up
    if (k < n - 1) for (let i = 0; i < 4; i++) { const b = bolt(TAFFETA[Math.floor(r() * TAFFETA.length)], w * 0.42, 0.085); b.position.set(-w / 4 + (i % 2) * w / 2, y + 0.11 + Math.floor(i / 2) * 0.17, -0.08 + (i % 2) * 0.12); g.add(b); }
    else for (let i = 0; i < 6; i++) g.add(M(rbox(0.25, 0.2 + r() * 0.12, 0.3, 0.02), paint(['#c9a66a', '#7a8a6a', '#b5463c', '#d8cdb5'][i % 4], { roughness: 0.6 }), { at: [-w / 2 + 0.2 + i * 0.36, y + 0.13, 0] }));
  }
  return g;
}
function pegboard() {
  const g = new THREE.Group();
  g.add(M(rbox(1.6, 0.9, 0.03, 0.01), mapped(canvasTex(256, 144, (c, w, h) => { c.fillStyle = '#b89a72'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a4430'; for (let y = 8; y < h; y += 14) for (let x = 8; x < w; x += 14) { c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); } }), 0.8)));
  const tool = (x, y, kind) => {
    if (kind === 0) g.add(G(M(cyl(0.012, 0.22, 6), matte('#c8362e', 0.6), { at: [x, y - 0.08, 0.04] }), M(rbox(0.09, 0.04, 0.03, 0.006), steel(0.3), { at: [x, y + 0.05, 0.04] }))); // hammer
    if (kind === 1) g.add(M(rbox(0.03, 0.26, 0.012, 0.004), steel(0.25), { at: [x, y, 0.04] })); // saw blade
    if (kind === 2) g.add(G(M(cyl(0.01, 0.18, 6), steel(0.2), { at: [x, y, 0.04] }), M(cyl(0.018, 0.08, 8), paint('#f2c33c'), { at: [x, y + 0.12, 0.04] }))); // screwdriver
    if (kind === 3) g.add(M(new THREE.TorusGeometry(0.07, 0.012, 6, 20), matte('#2a2a30', 0.6), { at: [x, y, 0.04] })); // a coil of hose
    if (kind === 4) g.add(M(rbox(0.14, 0.05, 0.02, 0.006), steel(0.25), { at: [x, y, 0.04], rot: [0, 0, 0.5] })); // spanner
  };
  for (let i = 0; i < 9; i++) tool(-0.65 + i * 0.16, 0.05 + (i % 2) * 0.12, i % 5);
  return g;
}
// the paper pattern for one gore, pinned to the wall
const goreTex = () => canvasTex(256, 512, (c, w, h) => {
  c.fillStyle = '#efe6cc'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#2a2430'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(w / 2, 20); c.bezierCurveTo(w * 0.95, h * 0.3, w * 0.9, h * 0.6, w * 0.6, h - 20); c.lineTo(w * 0.4, h - 20); c.bezierCurveTo(w * 0.1, h * 0.6, w * 0.05, h * 0.3, w / 2, 20); c.stroke();
  c.setLineDash([10, 8]); c.beginPath(); c.moveTo(w / 2, 30); c.lineTo(w / 2, h - 30); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#c8362e'; c.font = `800 30px ${FONT}`; c.textAlign = 'center'; c.fillText('GORE', w / 2, h * 0.45); c.fillText('x 1', w / 2, h * 0.52);
});

export function buildWorkshop() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -4.4, x1: 4.6, back: BACK, front: 5.5, h: 2.75, windows: [{ x: -2.7, w: 1.3, y0: 1.1, y1: 2.1, color: '#6a3a3a' }, { x: 2.4, w: 1.3, y0: 1.1, y1: 2.1, color: '#3a4a6a' }], seed: 5 });
  g.add(room.g);
  g.add(at(F.rug(2.6, 1.8, { seed: 3, field: '#5a3a5a', border: '#27344f', cream: '#d9c8a2' }), -0.2, 0.004, 0.2));

  // ---- the hero: the sewing table, the machine, the fabric running through it onto the heap ----
  g.add(at(table(1.3, 0.7, TOP, 2), ...SEW));
  const mach = sewingMachine();
  at(mach, ...MACH);
  mach.scale.setScalar(MS);
  g.add(mach);
  const strip = fabricStrip([[NEEDLE[0], TOP + 0.004, -1.28], [NEEDLE[0], TOP + 0.006, -0.95], [NEEDLE[0] - 0.03, TOP + 0.006, -0.66], [NEEDLE[0] - 0.06, TOP - 0.04, -0.57], [NEEDLE[0] - 0.12, 0.35, -0.46], [-0.0, 0.03, -0.2], [-0.25, 0.06, 0.15], [-0.45, 0.3, 0.35]], { width: 0.42, seed: 8 });
  g.add(strip);
  for (const [x, z, c] of [[-0.45, -0.75, '#e98a2c'], [-0.38, -0.82, '#2f6fb6'], [-0.5, -0.86, '#c8362e']]) g.add(M(lathe([[0.012, 0], [0.026, 0.004], [0.024, 0.05], [0.028, 0.054], [0.012, 0.054]], 16), matte(c, 0.6), { at: [x, TOP, z], scale: 1.7 }));
  const scissors = G(M(rbox(0.16, 0.006, 0.018, 0.003), steel(0.15), { rot: [0, 0.2, 0] }), M(rbox(0.16, 0.006, 0.018, 0.003), steel(0.15), { rot: [0, -0.2, 0], at: [0, 0.006, 0] }), M(new THREE.TorusGeometry(0.025, 0.007, 6, 14), paint('#1f1d24'), { at: [-0.09, 0.004, 0.03], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(0.025, 0.007, 6, 14), paint('#1f1d24'), { at: [-0.09, 0.004, -0.03], rot: [Math.PI / 2, 0, 0] }));
  scissors.scale.setScalar(1.7);
  g.add(at(scissors, 0.5, TOP + 0.004, -0.72, 0.4));
  g.add(M(cyl(0.045, 0.02, 16), paint('#f2c33c'), { at: [-0.5, TOP + 0.01, -1.12] })); // tape measure
  const heap = fabricHeap({ w: 1.5, d: 1.1, h: 0.62, n: 70, seed: 4 });
  at(heap, -0.75, 0, 0.55);
  g.add(heap);
  const big = fabricHeap({ w: 3.0, d: 1.9, h: 1.0, n: 170, seed: 9 }); // the second, bigger balloon (flight s6 only)
  at(big, -1.75, 0, 0.35);
  g.add(big);
  g.add(at(stool(0.6), SEW[0] + 0.3, 0, -1.62), at(stool(0.48), 3.65, 0, -0.9));

  // ---- the map table (flight s4) ----
  g.add(at(table(1.6, 0.95, MTOP, 7), ...MAPT));
  g.add(M(new THREE.PlaneGeometry(1.4, 0.82), mapped(mapTex(), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [MAPT[0], MTOP + 0.003, MAPT[2] + 0.05], cast: false }));
  const model = makeBalloon({ R: 4.2, H: 12, seed: 11 });
  model.g.scale.setScalar(0.038);
  at(model.g, ...MODEL_AT);
  g.add(model.g);
  g.add(at(F.cup('#c8362e'), 3.25, MTOP, 0.55), at(F.cup('#1981a0'), 2.0, MTOP, 0.6), M(cyl(0.006, 0.15, 6), paint('#2f6fb6'), { at: [3.1, MTOP + 0.008, 0.1], rot: [0, 0.4, Math.PI / 2] }));

  // ---- round the walls ----
  g.add(at(shelves(2.2, 2.1, 3), -0.1, 0, BACK + 0.25));
  room.wall(-2.75, 0, shelves(1.3, 0.95, 6), 0.25);
  room.wall(3.4, 1.55, pegboard(), 0.02);
  room.wall(1.45, 1.7, F.card(goreTex(), 0.5, 1.0), 0.02);
  room.wall(-1.55, 2.2, F.wallClock(0.2), 0.0);
  g.add(at(F.radio(), 1.3, 1.28, BACK + 0.25, 0));
  // a side bench under the pegboard with the burner being made: a coil of copper pipe, a gas bottle, a vice
  g.add(at(table(1.6, 0.6, 0.86, 11), 3.5, 0, BACK + 0.4));
  const coil = []; for (let k = 0; k <= 50; k++) { const a = (k / 50) * TAU * 3; coil.push([Math.cos(a) * 0.12, (k / 50) * 0.14, Math.sin(a) * 0.12]); }
  g.add(at(G(M(pipe(coil, 0.012, 6, 140), copper(0.3))), 3.1, 0.87, BACK + 0.4));
  g.add(M(rbox(0.16, 0.12, 0.12, 0.02), paint('#3f6a8a'), { at: [3.9, 0.92, BACK + 0.35] }), M(cyl(0.012, 0.2, 6), steel(0.2), { at: [3.9, 1.02, BACK + 0.42], rot: [0, 0, Math.PI / 2] }));
  for (const [x, c] of [[4.2, '#c8362e'], [3.8, '#d8d2c2']]) g.add(M(lathe([[0, 0], [0.15, 0], [0.16, 0.03], [0.16, 0.56], [0.13, 0.64], [0.05, 0.68], [0, 0.7]], 20), paint(c), { at: [x, 0, BACK + 1.1] }));
  g.add(at(F.coatStand({ coat: '#5a6a7a', scarf: '#c8362e', hat: '#3a3440' }), -4.0, 0, -1.9));
  g.add(at(crate(0.6, 3), -3.7, 0, 1.4, 0.3), at(crate(0.45, 5), -3.6, 0.6, 1.42, -0.2), at(crate(0.55, 7), 4.1, 0, 1.6, 0.4));
  g.add(at(F.wasteBasket({ color: '#5a4a3a' }), 1.15, 0, -1.3));
  // two lamps hanging over the tables, with their light
  for (const [x, z, i] of [[0.1, -0.9, 3.4], [2.6, 0.9, 2.6]]) {
    const p = F.pendant({ drop: 0.75, r: 0.17 });
    at(p, x, 2.75, z);
    if (x < 1) g.add(p); // the map table's lamp hangs out of shot: only its light is seen
    const pl = new THREE.PointLight('#ffd9a0', i, 7, 1.6);
    pl.position.set(x, 1.85, z);
    g.add(pl);
  }

  // ---- the people ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  // flight s1: Günter at the machine, Peter guiding the fabric
  const gun1 = add('gun1', GUNTER, { at: [SEW[0] + 0.3, 0, -1.6], yaw: 0, face: 'think' });
  gun1.at(-1).sit({ seat: 0.62 });
  const SEWT = Array.from({ length: 10 }, (_, i) => 0.25 + i * 0.32);
  gun1.at(0).tap([NEEDLE[0] + 0.2, TOP + 0.02, NEEDLE[2] + 0.08], SEWT, { hand: 'L', lift: 0.12 });
  gun1.at(0).tap([NEEDLE[0] - 0.14, TOP + 0.02, NEEDLE[2] + 0.1], SEWT.map((x) => x + 0.16), { hand: 'R', lift: 0.12 });
  gun1.at(-0.5).lookAt([0.6, 1.9, 2.4], { dur: 4 });
  gun1.at(2.4).face('happy');
  const pet1 = add('pet1', PETER, { at: [0.78, 0, -0.32], yaw: -0.45, face: 'calm' });
  pet1.at(-1).reach([NEEDLE[0] + 0.02, TOP + 0.03, -0.62], { hand: 'R' }).lookAt([NEEDLE[0], TOP, -0.7], { dur: 2.0 });
  pet1.at(2.2).lookAt([0.4, 1.6, 4], { dur: 1.4 }).face('smug');

  // flight s4: the map table. Doris speaks the warning; Peter, Günter and Petra listen.
  const dor4 = add('dor4', DORIS, { at: [2.62, 0, -0.42], yaw: 0, face: 'worried' });
  const pet4 = add('pet4', PETER, { at: [1.75, 0, 0.5], yaw: 0.95, face: 'think' });
  const gun4 = add('gun4', GUNTER, { at: [3.7, 0, 0.6], yaw: -1.1, face: 'calm' });
  const ptr4 = add('ptr4', PETRA, { at: [4.0, 0, -0.15], yaw: -0.9, face: 'calm' });
  const LIFT = W.getting - 0.45, HIGH = [3.22, 1.78, -0.32], LOW = [3.0, 1.12, 0.05];
  dor4.at(CUT.s4 - 0.5).lookAt([3.4, 1.7, 2.8], { dur: LIFT - CUT.s4 + 0.4 });
  dor4.at(W.family - 0.2).pickUp(model.g, { hand: 'L', dur: 0.4, grip: { spin: upright(dor4.actor) } });
  dor4.at(LIFT).reach(HIGH, { hand: 'L', hold: W.come - LIFT - 0.1 }).lookAt([3.2, 1.6, 3.0], { dur: W.come - LIFT });
  dor4.at(W.come - 0.1).reach(LOW, { hand: 'L', hold: W.wrong - W.come - 0.35 });
    dor4.at(W.come + 0.3).lookAt(EAST_AT, { dur: W.wrong - W.come - 0.2 }).after(W.wrong - W.come - 0.2).lookAt([3.0, 1.7, 2.8], { dur: 1.5 });
  dor4.at(W.wrong - 0.45).putDown(model.g, EAST_AT, { hand: 'L', dur: 0.4 });
  dor4.at(W.wrong + 0.1).tap([EAST_AT[0] + 0.04, MTOP + 0.02, EAST_AT[2] + 0.08], [W.side + 0.05], { hand: 'R' });
  dor4.at(W.said - 0.05).says(W.side - W.said + 0.3);
  // where the model is (for the others to watch it), as a function of t
  const modelAt = (t) => {
    if (t < W.family + 0.2) return MODEL_AT;
    if (t < LIFT) return [lerp(MODEL_AT[0], 2.72, seg(t, W.family, W.family + 0.5)), lerp(MODEL_AT[1], 1.2, seg(t, W.family, W.family + 0.5)), 0.0];
    if (t < W.come) return [lerp(2.72, HIGH[0], seg(t, LIFT, LIFT + 0.4)), lerp(1.2, HIGH[1], seg(t, LIFT, LIFT + 0.4)), lerp(0.0, HIGH[2], seg(t, LIFT, LIFT + 0.4))];
    if (t < W.wrong - 0.45) return [lerp(HIGH[0], LOW[0], seg(t, W.come, W.come + 0.4)), lerp(HIGH[1], LOW[1], seg(t, W.come, W.come + 0.4)), lerp(HIGH[2], LOW[2], seg(t, W.come, W.come + 0.4))];
    return EAST_AT;
  };
  for (const r of [pet4, gun4, ptr4]) r.at(CUT.s4 - 0.5).lookAt(modelAt, { dur: 6.4 });
  pet4.at(W.what).face('worried');
  gun4.at(W.half).face('worried').after(0.1).nod(1);
  ptr4.at(W.wrong).gasp(0.8);
  pet4.at(CUT.s4 - 0.5).handsOnHips();

  // flight s6: the Wetzels come back; Doris sews, Peter at the big heap
  const dor6 = add('dor6', DORIS, { at: [SEW[0] + 0.3, 0, -1.6], yaw: 0, face: 'happy' });
  dor6.at(CUT.s6 - 1).sit({ seat: 0.62 });
  const SEW6 = Array.from({ length: 9 }, (_, i) => CUT.s6 + 0.2 + i * 0.34);
  dor6.at(CUT.s6 - 0.1).tap([NEEDLE[0] + 0.2, TOP + 0.02, NEEDLE[2] + 0.08], SEW6, { hand: 'L', lift: 0.12 });
  dor6.at(CUT.s6 - 0.1).lookAt(NEEDLE, { dur: 1.1 }).after(1.1).lookAt([-2.2, 1.4, 1.0], { dur: 2.2 });
  const pet6 = add('pet6', PETER, { at: [0.3, 0, 1.55], yaw: -0.5, face: 'calm' });
  pet6.at(CUT.s6 - 0.2).lookAt([-2.6, 1.5, -0.4], { dur: 3.5 });
  pet6.at(W.joined - 0.1).wave({ hand: 'L', dur: 1.0 }).face('happy');
  pet6.at(W.worked + 0.1).point([-1.6, 0.9, 0.4], { hand: 'R', hold: 1.2 }).lookAt([0.6, 2.2, 4.6], { dur: 1.6 }).face('smug');
  const gun6 = add('gun6', GUNTER, { at: [-3.7, 0, -0.7], yaw: 0.6, face: 'happy' });
  const ptr6 = add('ptr6', PETRA, { at: [-4.1, 0, -1.5], yaw: 0.6, face: 'happy' });
  gun6.at(CUT.s6 - 0.2).walkTo([-2.1, 0, 1.6], { speed: 1.5, yaw: 0.6 });
  ptr6.at(CUT.s6 - 0.05).walkTo([-2.75, 0, 1.25], { speed: 1.5, yaw: 0.7 });
  gun6.at(W.again).lookAt(pet6, { dur: 2 }).after(0.6).point([-1.7, 1.0, 0.4], { hand: 'L', hold: 1.0 });
  ptr6.at(W.again + 0.2).lookAt([-1.7, 0.8, 0.4], { dur: 2 });

  // a glint on the machine's chrome as the camera passes
  const stars = glint([{ at: [MACH[0] - 0.23, TOP + 0.33, MACH[2] + 0.04], size: 0.14, t0: 1.1 }, { at: [MACH[0] + 0.17, TOP + 0.22, MACH[2] + 0.06], size: 0.1, t0: CUT.s6 + 1.4 }]);
  g.add(stars.g);
  timed.push((t) => {
    stars.update(t);
    // the machine runs while someone sews: the handwheel turns and the fabric feeds through
    const sewing = t < CUT.s2 + 0.3 || (t > CUT.s6 - 0.3 && t < CUT.s7 + 0.3);
    mach.userData.wheel.rotation.x = sewing ? t * 9 : 0;
    strip.userData.feed(sewing ? t * 0.07 : 0);
    const v6 = t >= CUT.s6 - 0.5;
    heap.visible = !v6;
    big.visible = v6;
  });

  const shots = [
    // ONE flight: on the needle and the patchwork, back and up to Günter, Peter and the heap
    { name: 'workshop: the balloon they sewed themselves', from: CUT.s1, to: CUT.s2, in: 'cut', mood: WORK, shadow: 6,
      T: [CUT.s1, 1.3, W.sewn, CUT.s2],
      pos: [[0.7, 2.05, 1.0], [0.65, 2.1, 1.8], [0.45, 2.1, 2.95], [0.4, 2.1, 3.35]],
      look: [[0.0, 1.08, -1.1], [0.0, 1.05, -1.0], [0.1, 0.92, -0.55], [0.1, 0.9, -0.5]],
      fov: [36, 37, 40, 41], focus: [2.2, 2.9, 3.6, 4.0], K: [45, 55, 60, 60], band: 0.05 },
    // ONE flight: on the map table, up with the model, back down to where she sets it: the wrong side
    { name: 'workshop: what if we come down on the wrong side?', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: WORK, shadow: 6,
      T: [CUT.s4, W.family + 0.3, W.up, W.problem, W.come, W.wrong, CUT.s5],
      pos: [[2.7, 2.05, 3.1], [2.6, 1.95, 2.95], [2.45, 1.85, 2.9], [2.35, 1.8, 2.8], [2.35, 1.7, 2.6], [2.85, 1.7, 2.7], [2.95, 1.72, 2.8]],
      look: [[2.85, 1.0, -0.1], [2.85, 1.1, -0.15], [2.9, 1.4, -0.25], [2.9, 1.4, -0.25], [2.8, 1.1, -0.1], [2.45, 1.05, 0.0], [2.42, 1.05, 0.0]],
      fov: [40, 40, 40, 39, 38, 38, 38], focus: [3.5, 3.4, 3.3, 3.2, 2.9, 2.8, 2.9], K: 50, band: 0.06 },
    // ONE flight: the Wetzels walk in beside the big heap; up to see how much bigger it is
    { name: 'workshop: the Wetzels join again; a bigger balloon', from: CUT.s6, to: CUT.s7, in: 'whip', dir: -1, mood: WORK, shadow: 7,
      T: [CUT.s6, W.again, W.worked + 0.4, CUT.s7],
      pos: [[0.9, 1.7, 4.4], [0.7, 1.95, 4.5], [0.65, 2.35, 4.6], [0.6, 2.42, 4.6]],
      look: [[-2.3, 1.05, 1.0], [-1.85, 0.95, 0.8], [-0.95, 0.75, 0.1], [-0.85, 0.72, 0.05]],
      fov: [40, 42, 46, 47], focus: [4.9, 4.6, 4.3, 4.1], K: 45, band: 0.06 },
  ];
  const labels = [
    ['SEWN AT HOME', { at: [-0.35, 1.1, 0.5], from: W.sewn - 0.05, to: CUT.s2 - 0.05, size: 0.06 }],
    ['GETTING UP', { at: [2.95, 2.3, -0.3], from: W.up, to: W.problem + 0.3, size: 0.052, icon: 'tick' }],
    ['WHICH SIDE?', { at: [2.55, 1.5, 0.1], from: W.wrong - 0.1, to: CUT.s5 - 0.04, size: 0.06, rim: '#ff6b5a', icon: 'dot' }],
    ['THE WETZELS', { at: [-1.7, 2.15, 1.4], from: W.wetzels2, to: W.worked, size: 0.055 }],
    ['BIGGER BALLOON', { at: [-0.95, 1.55, 0.4], from: W.worked + 0.25, to: CUT.s7 - 0.04, size: 0.06, icon: 'tri' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const show = { gun1: t < CUT.s2 + 0.5, pet1: t < CUT.s2 + 0.5, dor4: t > CUT.s4 - 1 && t < CUT.s5 + 0.5, pet4: t > CUT.s4 - 1 && t < CUT.s5 + 0.5, gun4: t > CUT.s4 - 1 && t < CUT.s5 + 0.5, ptr4: t > CUT.s4 - 1 && t < CUT.s5 + 0.5, dor6: t > CUT.s6 - 1, pet6: t > CUT.s6 - 1, gun6: t > CUT.s6 - 1, ptr6: t > CUT.s6 - 1 };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
