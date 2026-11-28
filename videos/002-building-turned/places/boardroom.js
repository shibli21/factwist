// 002 place: the BOARDROOM of Indiana Bell, 1930. One visit (s3, 13.74 to 22.06):
//   the architect, Kurt Vonnegut Senior, stands over a model of the building on the site plan. "Don't knock it down"
//   (he shakes his head); "turn it around" (he turns the model a quarter turn). The managers laugh; one spins a dinner
//   plate on the table: "You can't spin a brick building like a dinner plate."
// Local space: floor y = 0, the table along x at the middle, the window wall at z = -3.2; cameras stand at +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, lathe, rbox, cyl, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { makeBuilding } from '../building.js';
import { dinnerPlate, plans } from '../props.js';
import { OFFICE_MOOD } from './office.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

const BOARD_MOOD = { ...OFFICE_MOOD, sunDir: dir(155, 24), sunI: 3.8 };
const X0 = -4, X1 = 4, ZB = -3.2, ZF = 6, H = 3.3, WT = 0.24;
const TOP = 0.82;
const MODEL = { x: -0.3, z: 0.05, s: 0.0135 };
const PLATE = [0.32, TOP + 0.002, -0.05];
export const ARCH = { costume: { kind: 'suit', jacket: '#4a4a52', tie: '#2b4d8c', square: '#f6f1e6' }, hair: 'side', hairColor: '#6a6460', glasses: true, moustache: true };
const MAN1 = { costume: { kind: 'suit', jacket: '#2f3a52', tie: '#c44140' }, hair: 'short', hairColor: '#3a2a20', moustache: true };
const MAN2 = { costume: { kind: 'suit', jacket: '#5a4a3c', tie: '#f0b83a' }, hair: 'bald' };
const MAN3 = { costume: { kind: 'suit', jacket: '#3d5a4c', tie: '#c44140' }, hair: 'side', hairColor: '#a8703a', glasses: true };

const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });
// the site plan under the model: the lot, the two streets, a north arrow, the new tower's outline dashed in red
function planTex() {
  return canvasTex(768, 560, (c, w, h) => {
    c.fillStyle = '#dfe9ef'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(40,70,110,0.18)'; c.lineWidth = 1.5;
    for (let x = 0; x < w; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y < h; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = '#b9c6d0'; c.fillRect(0, h * 0.8, w, h * 0.2); c.fillRect(w * 0.86, 0, w * 0.14, h);
    c.fillStyle = '#2a3a5a'; c.font = '800 26px Poppins, "Arial Black", sans-serif';
    c.fillText('MERIDIAN ST.', 24, h * 0.92);
    c.save(); c.translate(w * 0.95, h * 0.55); c.rotate(-Math.PI / 2); c.fillText('NEW YORK ST.', -80, 8); c.restore();
    c.setLineDash([16, 10]); c.strokeStyle = '#c2242a'; c.lineWidth = 5; c.strokeRect(w * 0.1, h * 0.08, w * 0.7, h * 0.66); c.setLineDash([]);
    c.fillStyle = '#2a3a5a'; c.font = '800 22px Poppins, "Arial Black", sans-serif'; c.fillText('INDIANA BELL · SITE PLAN · 1930', 24, 34);
    c.beginPath(); c.moveTo(w * 0.08, h * 0.2); c.lineTo(w * 0.06, h * 0.28); c.lineTo(w * 0.1, h * 0.28); c.closePath(); c.fill();
  });
}
function portraitTex(seed) {
  const r = rng(seed);
  return (c, w, h) => {
    c.fillStyle = '#4a3a2e'; c.fillRect(0, 0, w, h);
    const gr = c.createRadialGradient(w / 2, h * 0.4, 5, w / 2, h * 0.4, w * 0.6); gr.addColorStop(0, '#7a6048'); gr.addColorStop(1, '#3a2a22');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e8d2b0'; c.beginPath(); c.arc(w / 2, h * 0.38, w * 0.2, 0, TAU); c.fill();
    c.fillStyle = r() < 0.5 ? '#2a2026' : '#6a6460'; c.beginPath(); c.arc(w / 2, h * 0.31, w * 0.2, Math.PI, TAU); c.fill();
    c.fillStyle = '#1f1c24'; c.fillRect(w * 0.22, h * 0.6, w * 0.56, h * 0.4);
    c.fillStyle = '#f2ece0'; c.beginPath(); c.moveTo(w * 0.42, h * 0.6); c.lineTo(w * 0.5, h * 0.75); c.lineTo(w * 0.58, h * 0.6); c.fill();
  };
}

export function buildBoardroom() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const panel = F.wood('#6a4026', 401), dark = F.wood('#4e2e1c', 402);

  // ---- room ----
  g.add(M(new THREE.PlaneGeometry(8.4, ZF - ZB + 0.4), new THREE.MeshPhysicalMaterial({ map: (() => { const t = F.parquetTex('#7a4a2a', 9).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 6); t.needsUpdate = true; return t; })(), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (ZF + ZB) / 2], cast: false }));
  const wallM = matte('#8a6a52', 0.9);
  const WX = 1.7, WW = 1.6, SILL = 0.9, TOPW = 2.8;
  g.add(box(X0 - WT, WX - WW / 2, 0, H + 0.2, ZB - WT, ZB, wallM), box(WX + WW / 2, X1 + WT, 0, H + 0.2, ZB - WT, ZB, wallM));
  g.add(box(WX - WW / 2, WX + WW / 2, 0, SILL, ZB - WT, ZB, wallM), box(WX - WW / 2, WX + WW / 2, TOPW, H + 0.2, ZB - WT, ZB, wallM));
  g.add(box(X0 - WT, X0, 0, H + 0.2, ZB - WT, ZF, wallM), box(X1, X1 + WT, 0, H + 0.2, ZB - WT, ZF, wallM), box(X0 - WT, X1 + WT, H, H + 0.2, ZB - WT, ZF, matte('#e2d8bf', 0.95)));
  // full-height panelling with raised panels on the back wall
  g.add(box(X0, WX - WW / 2 - 0.1, 0, 2.4, ZB, ZB + 0.04, panel, { cast: false }), box(WX + WW / 2 + 0.1, X1, 0, 2.4, ZB, ZB + 0.04, panel, { cast: false }));
  for (let i = 0; i < 6; i++) { const x = X0 + 0.45 + i * 0.75; if (x > WX - WW / 2 - 0.5 && x < WX + WW / 2 + 0.5) continue; g.add(box(x - 0.28, x + 0.28, 0.25, 1.0, ZB + 0.04, ZB + 0.07, dark, { cast: false }), box(x - 0.28, x + 0.28, 1.2, 2.2, ZB + 0.04, ZB + 0.07, dark, { cast: false })); }
  g.add(box(X0, X1, 2.38, 2.46, ZB, ZB + 0.09, dark, { cast: false }), box(X0, X1, H - 0.18, H, ZB, ZB + 0.12, dark, { cast: false }));
  for (const s of [X0, X1]) g.add(box(s - 0.04, s + 0.04, 0, 2.4, ZB, ZF, panel, { cast: false }));
  const city = F.cityBackdrop({ seed: 33, eye: 18, near: -8, far: -70 });
  city.position.set(WX, 0, ZB - WT);
  g.add(city);
  const win = F.sashWindow({ w: WW, sill: SILL, top: TOPW, blind: 2.5, wall: WT, curtain: '#2f4a3b' });
  win.position.set(WX, 0, ZB);
  g.add(win);
  const sd = BOARD_MOOD.sunDir.clone().multiplyScalar(-1);
  const shaft = F.lightShaft({ from: [WX - WW / 2 + 0.05, WX + WW / 2 - 0.05, SILL + 0.2, 2.5], dirn: [sd.x, sd.y, sd.z], len: 5, opacity: 0.04 });
  shaft.position.set(0, 0, ZB);
  g.add(shaft);
  // portraits of past presidents, a wall map, a clock
  for (const [x, s] of [[-3.1, 3], [-1.9, 4]]) g.add(at(F.framed(0.6, 0.78, portraitTex(s), { gilt: true }), x, 1.75, ZB + 0.04));
  const mapT = (c, w, h) => { c.fillStyle = '#e8e0c8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a7a5a'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, i * h / 12); c.lineTo(w, i * h / 12); c.stroke(); c.beginPath(); c.moveTo(i * w / 12, 0); c.lineTo(i * w / 12, h); c.stroke(); } c.fillStyle = '#c2242a'; c.beginPath(); c.arc(w * 0.5, h * 0.5, 9, 0, TAU); c.fill(); c.strokeStyle = '#2b4d8c'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, h * 0.7); c.bezierCurveTo(w * 0.3, h * 0.6, w * 0.5, h * 0.9, w, h * 0.75); c.stroke(); c.fillStyle = '#2a2430'; c.font = '800 30px Poppins, sans-serif'; c.fillText('INDIANAPOLIS', w * 0.25, 40); };
  const map = F.framed(1.3, 1.0, mapT, { seed: 5 });
  map.position.set(X0, 1.7, 0.3);
  map.rotation.y = Math.PI / 2;
  g.add(map);
  const clock = F.wallClock(0.22);
  clock.position.set(3.3, 2.7, ZB + 0.04);
  g.add(clock);
  const chand = F.pendant({ drop: 0.9, r: 0.24 });
  chand.position.set(0, H, 0);
  g.add(chand);
  const pl = new THREE.PointLight('#ffdcae', 5, 8, 2);
  pl.position.set(0, H - 1.0, 0.2);
  g.add(pl);

  // ---- the table, chairs, things on it ----
  const tableM = F.wood('#5c2f1c', 403);
  g.add(M(rbox(3.4, 0.07, 1.3, 0.03), tableM, { at: [0, TOP - 0.035, 0] }));
  g.add(M(rbox(3.44, 0.03, 1.34, 0.01), brass(0.3), { at: [0, TOP - 0.075, 0] }));
  for (const sx of [-1, 1]) g.add(M(lathe([[0.1, 0], [0.14, 0.05], [0.07, 0.15], [0.09, 0.4], [0.06, 0.7], [0.1, 0.78]], 18), tableM, { at: [sx * 1.1, 0, 0] }));
  g.add(M(rbox(2.4, 0.08, 0.12, 0.02), tableM, { at: [0, 0.3, 0] }));
  const chairAt = (x, z, ry) => { const c = F.sideChair({ seat: 0.52, pad: '#7a3b34' }); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); return c; };
  chairAt(0.98, -1.0, 0); chairAt(0.28, -1.0, 0); chairAt(1.95, 0.1, -Math.PI / 2); chairAt(-1.85, 0.0, Math.PI / 2); chairAt(0.1, 1.05, Math.PI);
  // the site plan with the model on it
  const plan = M(new THREE.BoxGeometry(0.96, 0.02, 0.7), [matte('#c9b48e'), matte('#c9b48e'), mapped(planTex(), 0.7), matte('#c9b48e'), matte('#c9b48e'), matte('#c9b48e')], { at: [MODEL.x, TOP + 0.01, MODEL.z] });
  plan.scale.set(0.62, 1, 0.62);
  g.add(plan);
  const model = new THREE.Group();
  const mb = makeBuilding({ detail: false, seed: 3 });
  mb.position.y = 0.35 * 1; // stands on its grillage
  model.add(mb);
  model.scale.setScalar(MODEL.s);
  model.position.set(MODEL.x, TOP + 0.02, MODEL.z);
  g.add(model);
  const grip = new THREE.Object3D(); // the corner the architect turns it by
  grip.position.set(12, 14, 8);
  model.add(grip);
  // the nameplate, papers, rolled plans, water carafe and glasses, ashtray, a telephone, the dinner plate
  const np = F.card(F.labelTex(['K. VONNEGUT', 'ARCHITECT'], { w: 320, h: 112, bg: '#2a2430', fg: '#f2d27a', border: '#c89a3e' }), 0.34, 0.12, { rough: 0.4 });
  np.position.set(-0.25, TOP + 0.07, -0.3);
  np.rotation.set(-0.3, 0.12, 0);
  g.add(np, M(rbox(0.36, 0.06, 0.06, 0.01), brass(0.25), { at: [-0.25, TOP + 0.03, -0.32] }));
  const roll = plans();
  roll.rotation.set(0, 0.4, Math.PI / 2);
  roll.position.set(-1.3, TOP + 0.04, -0.35);
  g.add(roll);
  g.add(at(F.paperStack({ w: 0.3, d: 0.4, h: 0.04, seed: 4 }), 0.55, TOP, -0.4, 0.2), at(F.paperStack({ w: 0.3, d: 0.4, h: 0.03, seed: 5 }), -1.4, TOP, 0.3, -0.3));
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#cfe6f0', roughness: 0.04, transparent: true, opacity: 0.4, clearcoat: 1 });
  g.add(M(lathe([[0, 0], [0.07, 0.0], [0.08, 0.1], [0.05, 0.2], [0.03, 0.26], [0.035, 0.28]], 18), glassM, { at: [0.3, TOP, 0.35] }));
  for (const [gx, gz] of [[0.45, 0.42], [-0.6, 0.4], [1.4, -0.3]]) g.add(M(lathe([[0, 0], [0.035, 0], [0.04, 0.1]], 14), glassM, { at: [gx, TOP, gz] }));
  g.add(M(lathe([[0, 0], [0.09, 0], [0.1, 0.03], [0.06, 0.02], [0, 0.02]], 18), brass(0.3), { at: [1.35, TOP, 0.35] }));
  g.add(at(F.telephone(), -1.45, TOP, -0.35, 0.5));
  const plate = dinnerPlate();
  plate.position.set(...PLATE);
  g.add(plate);
  // a silver tray with a coffee pot (the morning meeting)
  g.add(M(cyl(0.22, 0.02, 24), F.wood ? brass(0.2) : brass(0.2), { at: [1.35, TOP + 0.01, -0.35] }), M(lathe([[0, 0], [0.08, 0], [0.09, 0.12], [0.06, 0.22], [0.04, 0.25], [0, 0.26]], 18), steel(0.12), { at: [1.35, TOP + 0.02, -0.35] }));

  // ---- people ----
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const arch = add('arch', ARCH, { at: [-0.3, 0, -0.85], yaw: 0.1, face: 'calm' });
  const m1 = add('m1', MAN1, { at: [0.32, 0, -0.95], yaw: 0, face: 'smug' });
  const m2 = add('m2', MAN2, { at: [0.98, 0, -0.95], yaw: 0.15, face: 'stern' });
  const m3 = add('m3', MAN3, { at: [1.88, 0, 0.1], yaw: -Math.PI / 2, face: 'calm' });
  m1.at(-5).sit({ seat: 0.52, lean: 0.08 }); m2.at(-5).sit({ seat: 0.52, lean: 0.05 }); m3.at(-5).sit({ seat: 0.52, lean: 0.05 });
  m1.at(-5).lookAt(arch); m2.at(-5).lookAt(arch); m3.at(-5).lookAt(arch);
  arch.at(CUT.s3 - 1).lookAt(() => [MODEL.x, TOP + 0.3, MODEL.z], { dur: W.kurt - CUT.s3 + 0.4 });
  arch.at(W.kurt - 0.1).lookAt([0.2, 1.5, 3], { dur: 1.6 });
  arch.at(W.said - 0.2).point([-0.3, 2.0, 0.6], { hand: 'L', hold: 0.9 }).says(0.9).face('smug');
  m2.at(W.strange - 0.1).face('worried'); m3.at(W.strange).face('think'); m1.at(W.strange).face('deadpan');
  arch.at(W.dont - 0.05).shakeHead(2).says(0.75);
  // he turns the model a quarter turn, by its corner
  const TURN0 = W.turn - 0.15, TURN1 = W.around + 0.35;
  arch.at(TURN0 - 0.35).reach(() => grip.getWorldPosition(new THREE.Vector3()).sub(g.getWorldPosition(new THREE.Vector3())).toArray(), { hand: 'R', hold: TURN1 - TURN0 + 0.4, in: 0.3 }).lookAt(() => [MODEL.x + 0.4, TOP + 0.6, MODEL.z + 1.2], { dur: 1.6 });
  arch.at(W.turn - 0.05).says(0.8);
  arch.at(TURN1 + 0.4).face('smug').lookAt([0.4, 1.4, 3], { dur: 1.2 });
  // the managers laugh; one spins the plate
  m1.at(W.laughed - 0.1).laugh(1.3); m2.at(W.laughed - 0.05).laugh(1.4); m3.at(W.laughed).laugh(1.1);
  m2.at(W.laughed + 0.1).lookAt([0.5, 1.4, 3], { dur: 1.2 });
  const SPIN0 = W.spin - 0.05;
  m1.at(SPIN0 - 0.3).tap([PLATE[0] + 0.16, PLATE[1] + 0.03, PLATE[2] + 0.06], [SPIN0], { hand: 'L', lift: 0.2, after: 0.2 });
  m1.at(W.spin - 0.25).lookAt([PLATE[0], PLATE[1], PLATE[2]], { dur: 1.0 }).after(1.1).lookAt([0.6, 1.4, 3], { dur: 1.4 });
  m1.at(W.spin - 0.2).says(1.9).face('smug');
  m1.at(W.plate - 0.1).point([PLATE[0], PLATE[1] + 0.05, PLATE[2]], { hand: 'L', hold: 0.8 }).face('laugh');
  m3.at(W.plate).laugh(0.9);
  arch.at(W.spin).lookAt(() => [PLATE[0], PLATE[1], PLATE[2]], { dur: 2 }).face('deadpan');

  function update(t) {
    const k = ease(seg(t, TURN0, TURN1));
    model.rotation.y = -k * Math.PI / 2;
    // the plate: spun on "spin", wobbles round and settles
    const s = t - SPIN0;
    if (s < 0) { plate.rotation.set(0, 0, 0); plate.position.y = PLATE[1]; }
    else {
      const spin = 14 * (1 - Math.exp(-s * 0.9)) / 0.9;
      const wob = 0.22 * Math.min(1, s * 3) * Math.exp(-s * 0.6) * (s < 2.4 ? 1 : Math.max(0, 1 - (s - 2.4) / 0.5));
      const ph = s * (6 + s * 4);
      plate.rotation.set(wob * Math.sin(ph), spin, wob * Math.cos(ph));
      plate.position.y = PLATE[1] + 0.2 * wob * 0.1;
    }
    const mins = 9 * 60 + 5 + t / 60;
    clock.userData.hands.m.rotation.z = -((mins % 60) / 60) * TAU;
    clock.userData.hands.h.rotation.z = -((mins / 60) / 12) * TAU;
    cast.update(t);
  }
  update(0);

  const shots = [
    // ONE push down the table (x about 0): the architect and the model, then both managers, then the plate; the plate and
    // its manager were moved onto the line of the lens (x 0.32) beside the architect, so nothing needs a swing
    { name: 'boardroom: the architect turns it around; the managers laugh; a plate', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: BOARD_MOOD, shadow: 7, hazeD: 0.014,
      T: [CUT.s3, W.kurt, W.strange, W.turn, W.around + 0.4, W.laughed + 0.2, W.spin, W.plate, CUT.s4],
      pos: [[-0.2, 1.57, 4.2], [-0.2, 1.54, 3.8], [-0.2, 1.51, 3.4], [-0.2, 1.49, 3.1], [-0.2, 1.49, 3.0], [0.1, 1.48, 2.9], [0.42, 1.46, 2.7], [0.42, 1.46, 2.6], [0.42, 1.45, 2.55]],
      look: [[-0.3, 1.1, -0.6], [-0.3, 1.15, -0.6], [-0.3, 1.15, -0.6], [-0.3, 1.1, -0.5], [-0.3, 1.1, -0.5], [0.0, 1.2, -0.8], [0.32, 1.05, -0.45], [0.32, 1.05, -0.45], [0.32, 1.05, -0.45]],
      fov: [52, 50, 48, 48, 48, 50, 48, 48, 48], focus: [4.82, 4.42, 4.02, 3.62, 3.52, 3.71, 3.18, 3.08, 3.03], K: [40, 46, 46, 60, 60, 50, 56, 56, 56], pace: 'push', band: 0.03 },
  ];
  const labels = [['KURT VONNEGUT SR.', { at: [-0.3, 1.95, -0.85], from: W.kurt, to: W.dont - 0.2, size: 0.05 }]];
  return { g, cast, shots, labels, update };
}
