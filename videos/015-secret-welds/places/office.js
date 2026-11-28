// 015 place: WILLIAM LEMESSURIER'S OFFICE, 1978. One visit (s3, 15.10-26.64), one flight:
//   on the phone with the student, sure of his tower: he pats the desk model ("was sure it was safe")
//   hangs up and runs the sums again (pad, calculator)
//   the two sheets on the desk: the builder's sheet with BOLTED joints, his own drawing with WELDED ones
//   "by his numbers": he switches on a desk fan aimed at the model's corner; the model shakes, a joint pops, and it
//   tips over into his hand on "down"
// Local space: floor y = 0, back wall (ribbon window) at z = -2.6, side walls at x = -3.2 and +3.2, open toward +z.
// LeMessurier sits behind the desk facing +z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { sparks, puffs } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeTower, T } from '../tower.js';
import { shell, box } from '../room.js';
import { handset, textTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);

export const LEM = { costume: { kind: 'suit', jacket: '#4a5a7a', tie: '#c44140', shirt: '#f4efe2' }, hair: 'short', hairColor: '#cfc9c0', glasses: true };
// a warm afternoon room; the key comes in from the open front, high and to the left
export const ROOM_MOOD = {
  ...MOOD.ROOM, sunDir: dir(-28, 48), sun: '#ffe2b8', sunI: 2.5,
  top: '#a88868', hor: '#ecd4ac', gnd: '#5c4636', glow: 1.0, disc: 0, envI: 0.85,
  haze: '#d6b48c', hazeD: 0.012, charTint: '#fff4de', charShadow: [0.8, 0.76, 0.8], bloom: 0.5, exposure: 0.74, sat: 1.12,
};

const TOP = 0.85, DESK = { x: 0, z: -1.0, w: 2.1, d: 1.0 };
const SEAT = [0, 0, -1.72];
const MODEL = { x: 0.62, z: -0.92, s: 0.0034 }; // the desk model of the tower: 0.74 m tall
const FAN = [0.92, TOP, -0.62]; // on the desk (its edge is at x = 1.05)
const EASEL = [-1.35, 0, -1.95]; // the easel with the two drawings, to his right
const CRADLE = [-0.78, TOP + 0.16, -0.86];
// times
const T_HANG = W.again - 1.45; // he puts the phone down
const T_FAN = W.numbers + 0.25; // he switches the fan on
const T_POP = [W.tear + 0.1, W.apart + 0.05]; // joints pop at the model's foot
const T_TIP = W.bring + 0.05; // the model starts to go over
export { T_FAN, T_POP, T_TIP, T_HANG };

function drawingTex(kind) {
  return canvasTex(512, 384, (c, w, h) => {
    c.fillStyle = kind === 'welded' ? '#dbe7f2' : '#f1ead6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = kind === 'welded' ? 'rgba(40,80,140,0.25)' : 'rgba(120,100,60,0.2)'; c.lineWidth = 1;
    for (let x = 0; x < w; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y < h; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    const ink2 = kind === 'welded' ? '#1f4a8a' : '#3a3036';
    c.strokeStyle = ink2; c.fillStyle = ink2; c.lineWidth = 10; c.lineCap = 'round';
    // two beams meeting at a joint
    c.beginPath(); c.moveTo(40, 300); c.lineTo(250, 190); c.lineTo(470, 300); c.stroke();
    c.lineWidth = 4;
    c.strokeRect(205, 160, 90, 64);
    if (kind === 'welded') {
      // weld beads: a zig-zag all round the plate
      c.lineWidth = 5; c.strokeStyle = '#c44140';
      c.beginPath();
      for (let i = 0; i <= 18; i++) c.lineTo(205 + i * 5, 156 + (i % 2) * 8);
      c.stroke();
      c.beginPath();
      for (let i = 0; i <= 18; i++) c.lineTo(205 + i * 5, 222 + (i % 2) * 8);
      c.stroke();
    } else {
      for (const x of [220, 240, 260, 280]) for (const y of [176, 208]) { c.beginPath(); c.arc(x, y, 7, 0, 6.283); c.fill(); }
    }
    c.font = '800 54px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center';
    c.fillStyle = kind === 'welded' ? '#1f4a8a' : '#b3262a';
    c.fillText(kind === 'welded' ? 'WELDED' : 'BOLTED', w / 2, 86);
    c.font = '800 22px Poppins, "Arial Black", sans-serif'; c.fillStyle = '#5a5050';
    c.fillText(kind === 'welded' ? 'DESIGN: W. LEMESSURIER' : 'AS BUILT', w / 2, 120);
    c.fillText('JOINT DETAIL', w / 2, 360);
  });
}
function boardTex() {
  return canvasTex(768, 512, (c, w, h) => {
    c.fillStyle = '#2e4a3c'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(236,240,226,0.9)'; c.strokeStyle = 'rgba(236,240,226,0.9)'; c.lineWidth = 5; c.lineCap = 'round';
    c.font = `50px ${F.CHALK}`;
    c.fillText('M = w L² / 8', 40, 80);
    c.fillText('F = 1.4 × P', 40, 160);
    c.fillStyle = 'rgba(240,214,122,0.95)';
    c.fillText('WIND 45° ?', 40, 240);
    // a little tower on stilts
    c.strokeRect(470, 70, 160, 230);
    c.beginPath(); c.moveTo(550, 300); c.lineTo(550, 420); c.moveTo(480, 300); c.lineTo(620, 300); c.stroke();
    c.beginPath(); c.moveTo(470, 300); c.lineTo(550, 190); c.lineTo(630, 300); c.stroke();
    c.beginPath(); c.moveTo(380, 380); c.lineTo(450, 340); c.stroke();
    c.beginPath(); c.moveTo(450, 340); c.lineTo(430, 340); c.moveTo(450, 340); c.lineTo(440, 356); c.stroke();
  });
}
const PICS = {
  tower(c, w, h) { c.fillStyle = '#a9c4de'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9cfd6'; c.fillRect(w * 0.35, h * 0.12, w * 0.3, h * 0.62); c.fillStyle = '#7d8ea8'; for (let y = h * 0.15; y < h * 0.72; y += 8) c.fillRect(w * 0.35, y, w * 0.3, 3); c.fillStyle = '#8a8f98'; c.fillRect(w * 0.47, h * 0.74, w * 0.06, h * 0.2); c.beginPath(); c.moveTo(w * 0.35, h * 0.12); c.lineTo(w * 0.65, h * 0.02); c.lineTo(w * 0.65, h * 0.12); c.fill(); },
  bridge(c, w, h) { c.fillStyle = '#e8d8c0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a3036'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, h * 0.7); c.quadraticCurveTo(w / 2, h * 0.25, w, h * 0.7); c.stroke(); c.beginPath(); c.moveTo(0, h * 0.72); c.lineTo(w, h * 0.72); c.stroke(); for (let x = 10; x < w; x += 16) { c.beginPath(); c.moveTo(x, h * 0.72); c.lineTo(x, h * 0.7 - Math.sin((x / w) * Math.PI) * h * 0.45 * 0.95 + 4); c.stroke(); } },
  diploma(c, w, h) { c.fillStyle = '#f1e9d3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a6a2e'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#3b3542'; c.fillRect(w * 0.25, h * 0.2, w * 0.5, h * 0.08); for (let i = 0; i < 5; i++) c.fillRect(w * 0.2, h * (0.38 + i * 0.08), w * 0.6, h * 0.025); c.fillStyle = '#a3322e'; c.beginPath(); c.arc(w * 0.75, h * 0.82, w * 0.07, 0, 6.28); c.fill(); },
};

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  const { g: room } = shell({ x0: -3.2, x1: 3.2, zb: -2.6, zf: 7, h: 3.2, wall: '#cdbfa6', ribbon: { y0: 1.0, y1: 2.45 }, floor: mapped(F.parquetTex('#9a6a3c', 7), 0.35), seed: 9 });
  room.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  g.add(room);
  g.add(at(F.rug(3.6, 2.6, { seed: 6, field: '#2f4a6a', border: '#7a3530' }), 0, 0, -0.2));

  // ---- the desk and what is on it ----
  g.add(at(F.desk({ w: DESK.w, d: DESK.d, h: TOP, base: F.WALNUT }), DESK.x, 0, DESK.z));
  const chair = F.swivelChair({ seat: 0.55 });
  at(chair, SEAT[0], 0, SEAT[2] - 0.04, Math.PI);
  g.add(chair);
  const onDesk = (o, x, z, ry = 0, y = TOP) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  onDesk(F.bankersLamp(), 0.95, -1.38, -0.4);
  const phone = onDesk(F.telephone(), -0.78, -0.86, 0.3);
  const cradleSet = phone.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.16) < 1e-3);
  onDesk(F.calculator(), -0.42, -1.2, 0.15);
  onDesk(F.paperStack({ w: 0.3, d: 0.4, h: 0.1, seed: 12 }), 0.62, -1.3, -0.2);
  onDesk(F.cup('#c44140'), 0.38, -1.36, 0.3);
  onDesk(F.slideRule(0.3), -0.75, -1.32, 0.3);
  const pad = F.sheet(F.typedTex({ seed: 41, lines: 9, paper: '#f3eccc' }), 0.3, 0.38);
  pad.position.set(-0.08, TOP + 0.004, -1.12); pad.rotation.y = 0.1;
  g.add(pad);
  // the two sheets
  // the two drawings pinned side by side on an easel to his right: the builder's (BOLTED) and his own (WELDED)
  const easel = F.easel({ w: 1.0, h: 1.3, bottom: 0.75 });
  at(easel, EASEL[0], 0, EASEL[2], 0.35);
  g.add(easel);
  const brd = easel.userData.board;
  const sheetB = F.card(drawingTex('bolted'), 0.46, 0.345, { rough: 0.8 }), sheetA = F.card(drawingTex('welded'), 0.46, 0.345, { rough: 0.8 });
  sheetB.position.set(-0.245, 0.05, 0.014); sheetA.position.set(0.245, 0.05, 0.014);
  sheetB.rotation.z = 0.03; sheetA.rotation.z = -0.02;
  brd.add(sheetA, sheetB);
  for (const x of [-0.245, 0.245]) brd.add(at(F.pin('#b3262a'), x, 0.2, 0.016));
  g.updateMatrixWorld(true);
  const SB = sheetB.getWorldPosition(new THREE.Vector3()).toArray(), SA = sheetA.getWorldPosition(new THREE.Vector3()).toArray();
  // the fan, aimed at the model's corner
  const fan = F.deskFan({ color: '#2f6a8a' });
  fan.position.set(...FAN);
  fan.rotation.y = -Math.PI / 2 - 0.35;
  g.add(fan);
  // the model on a baseboard; it pivots on the edge toward him (it tips toward -x)
  const base = M(rbox(0.26, 0.03, 0.26, 0.01), F.wood('#b98a55', 4), { at: [MODEL.x, TOP + 0.015, MODEL.z] });
  g.add(base);
  const pivot = new THREE.Group();
  pivot.position.set(MODEL.x - 0.075, TOP + 0.03, MODEL.z);
  g.add(pivot);
  const model = makeTower({ detail: false, church: true });
  model.scale.setScalar(MODEL.s);
  model.position.set(0.075, 0, 0);
  model.rotation.y = -0.6;
  pivot.add(model);
  const modelTop = new THREE.Object3D();
  modelTop.position.set(0.075, T.PEAK * MODEL.s * 0.7, 0);
  pivot.add(modelTop);

  // ---- round the room ----
  const bc = F.bookcase({ w: 2.0, h: 2.4, d: 0.36, shelves: 5, seed: 8 });
  at(bc, -3.0, 0, -0.6, Math.PI / 2);
  g.add(bc);
  const bb = F.blackboard({ w: 1.5, h: 1.0, draw: (c, w, h) => { const t = boardTex(); c.drawImage(t.image, 0, 0, w, h); } });
  at(bb, -1.95, 1.85, -2.58);
  g.add(bb);
  for (const [x, i] of [[2.0, 1], [2.6, 2]]) g.add(at(F.filingCabinet({ seed: i, color: '#5a6b7a' }), x, 0, -2.27));
  g.add(at(F.wallClock(0.22), 2.3, 2.55, -2.58));
  const onRight = (o, y, z) => { o.position.set(3.2, y, z); o.rotation.y = -Math.PI / 2; g.add(o); };
  onRight(F.framed(0.6, 0.8, PICS.tower, { gilt: false }), 1.9, -1.4);
  onRight(F.framed(0.8, 0.5, PICS.bridge, { seed: 3 }), 1.9, -0.2);
  onRight(F.framed(0.45, 0.35, PICS.diploma, { gilt: true }), 2.0, 0.9);
  // a drafting table on the right, with a T-square and a rolled drawing
  const dt = new THREE.Group();
  dt.add(M(rbox(1.2, 0.04, 0.8, 0.01), matte('#e9e4d8', 0.6), { at: [0, 0.95, 0], rot: [0.45, 0, 0] }));
  dt.add(M(new THREE.PlaneGeometry(0.9, 0.6), mapped(drawingTex('welded'), 0.8), { at: [0, 0.975, 0.0], rot: [-Math.PI / 2 + 0.45, 0, 0], cast: false }));
  for (const [x, z] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) dt.add(M(cyl(0.025, 0.9, 8), steel(0.3), { at: [x, 0.45, z] }));
  dt.add(M(rbox(0.06, 0.02, 0.85, 0.005), F.wood('#b98a55', 2), { at: [-0.35, 1.0, 0.02], rot: [0.45, 0, 0] }), M(rbox(0.9, 0.012, 0.04, 0.004), F.wood('#b98a55', 2), { at: [0, 1.04, -0.12], rot: [0.45, 0, 0] }));
  dt.add(M(cyl(0.04, 0.9, 12), matte('#dbe7f2', 0.7), { at: [0, 0.82, 0.5], rot: [0, 0, Math.PI / 2] }));
  at(dt, 2.3, 0, 0.6, -0.6);
  g.add(dt);
  g.add(at(F.coatStand({ coat: '#6a5a4a' }), -2.6, 0, 1.4));
  g.add(at(F.wasteBasket({ seed: 3 }), 1.15, 0, -1.5));
  g.add(at(F.sideChair(), -1.6, 0, 0.5, 0.6));
  const plant = G(M(lathe([[0, 0], [0.16, 0], [0.2, 0.36], [0, 0.36]], 18), paint('#b5633c', { roughness: 0.5 })));
  const pr = rng(7);
  for (let i = 0; i < 9; i++) plant.add(M(new THREE.IcosahedronGeometry(0.16 + pr() * 0.08, 0), matte(['#4f7a3c', '#6a8f45'][i % 2], 0.8), { at: [(pr() - 0.5) * 0.35, 0.5 + pr() * 0.45, (pr() - 0.5) * 0.35] }));
  g.add(at(plant, -2.7, 0, -2.2));
  // a name plate on the desk front
  const plate = M(new THREE.PlaneGeometry(0.5, 0.11), new THREE.MeshStandardMaterial({ map: textTex(['W. LEMESSURIER'], { w: 512, h: 112, bg: '#2a2430', fg: '#f2d79a', border: '#f2b24a' }), roughness: 0.3 }), { at: [0.0, TOP + 0.06, -0.47], rot: [-0.3, 0, 0], cast: false });
  g.add(plate, M(rbox(0.54, 0.13, 0.04, 0.01), brass(0.25), { at: [0.0, TOP + 0.055, -0.49], rot: [-0.3, 0, 0] }));
  // a desk lamp glow
  const ll = new THREE.PointLight('#ffe0a8', 1.2, 4, 2);
  ll.position.set(0.9, TOP + 0.5, -1.15);
  const fill = new THREE.PointLight('#ffe6c4', 3.0, 9, 2);
  fill.position.set(0.8, 2.8, 1.8);
  g.add(ll, fill);

  // ---- LeMessurier ----
  const cast = makeCast(g);
  const lem = cast.add('lem', makeStickman(LEM), { at: SEAT, yaw: 0, face: 'happy' });
  lem.at(-10).sit({ seat: 0.55, feet: 0.4 });
  const hs = handset();
  hs.scale.setScalar(1.5);
  g.add(hs);
  cast.attach(hs, -10, lem.actor.sockets.handR, { pos: [0, 0, 0.02], rot: [0.2, 0, 0.3] });
  lem.at(-10).carry({ hand: 'R', carry: [0.55, 0.62, 0.1], pole: [-1, -0.6, 0] });
  lem.at(CUT.s3).lookAt([0.6, 1.3, 2.5], { dur: 1.3 });
  lem.at(W.engineer - 0.1).says(1.9);
  lem.at(W.sure - 0.4).lookAt(modelTop, { dur: 1.0 }).face('smug');
  lem.at(W.sure - 0.35).tap([MODEL.x - 0.08, TOP + 0.38, MODEL.z + 0.06], [W.sure, W.sure + 0.35], { hand: 'L', after: 0.25 });
  lem.at(T_HANG).putDown(hs, CRADLE, { hand: 'R', rot: [0, 0.3, Math.PI / 2] });
  lem.at(T_HANG).face('think');
  // the sums
  lem.at(T_HANG + 0.45).write([-0.06, TOP + 0.02, -1.12], { hand: 'R', dur: W.learned - T_HANG - 0.6 });
  lem.at(W.sums - 0.2).tap([-0.42, TOP + 0.06, -1.2], [W.sums + 0.05, W.sums + 0.3, W.again + 0.1], { hand: 'L', after: 0.2 });
  // the two sheets: the builder's (bolted) on his left, his own (welded) on his right
  // he turns to the easel: points at the builder's sheet (BOLTED), then at his own drawing (WELDED)
  lem.at(W.learned - 0.2).lookAt(SB, { dur: W.welded - W.learned });
  lem.at(W.bolted - 0.35).point(SB, { hand: 'R', hold: 0.6 });
  lem.at(W.welded - 0.15).lookAt(SA, { dur: 1.1 });
  lem.at(W.welded - 0.3).point(SA, { hand: 'R', hold: 0.7 });
  lem.at(W.joints).face('worried');
  lem.at(W.drawn - 0.1).face('shock');
  lem.at(W.drawn + 0.1).lookAt([0.6, 1.4, 2.8], { dur: 0.7 });
  // the fan, the model shakes, it goes over
  lem.at(T_FAN - 0.4).tap([FAN[0] - 0.08, TOP + 0.05, FAN[2] + 0.05], [T_FAN], { hand: 'L', after: 0.3 });
  lem.at(T_FAN - 0.3).lookAt(modelTop, { dur: T_TIP - T_FAN + 1.4 }).face('worried');
  lem.at(T_TIP + 0.2).reach(modelTop, { hand: 'L', hold: 1.4, in: 0.25 });
  lem.at(T_TIP + 0.25).face('shock');
  lem.at(W.down + 0.25).lookAt([0.8, 1.3, 2.6], { dur: 0.8 });

  // ---- the model, the fan, the pops (pure functions of t) ----
  const sp = sparks(), dust = puffs();
  g.add(sp.g, dust.g);
  const foot = [MODEL.x + 0.07, TOP + 0.06, MODEL.z + 0.05];
  T_POP.forEach((tp, i) => {
    sp.burst(tp, foot, { count: 12, speed: 1.4, life: 0.35, streak: 0.03, width: 0.006, gravity: 4, seed: 30 + i });
    dust.burst(tp, foot, { count: 4, size: 0.06, color: '#d8d2cc', life: 0.5, spread: 0.05, opacity: 0.5, seed: 40 + i });
  });
  timed.push((t) => {
    const spin = clamp01((t - T_FAN) / 0.6);
    fan.userData.blades.rotation.z = t < T_FAN ? 0 : (t - T_FAN) * (6 + 26 * spin);
    const gust = clamp01((t - W.strongStorm + 0.1) / 0.6);
    const shake = gust * (0.02 + 0.03 * clamp01((t - T_POP[0]) / 0.3)) * Math.sin(t * 41) + gust * 0.04;
    const tip = 0.62 * ease(seg(t, T_TIP, T_TIP + 0.5));
    const caught = t > T_TIP + 0.55 ? 0.03 * Math.sin((t - T_TIP - 0.55) * 18) * Math.exp(-(t - T_TIP - 0.55) * 6) : 0;
    pivot.rotation.z = shake + tip + caught;
    hs.visible = true;
    if (cradleSet) cradleSet.visible = t >= T_HANG + 0.36;
    sp.update(t);
    dust.update(t);
  });

  const shots = [{
    // ONE flight: on the phone with the model, over the pad, down over the two sheets, back out to the fan and the model
    name: 'office: sure it was safe; the sums; bolted, not welded; the model goes over', from: CUT.s3, to: CUT.s4, in: 'whip', pace: 'push', dir: 1,
    mood: ROOM_MOOD, shadow: 5, hazeD: 0.012, band: 0.04,
    T: [CUT.s3, W.safe, W.ran, W.again + 0.3, W.learned + 0.4, W.bolted, W.welded + 0.3, W.drawn + 0.25, T_FAN + 0.2, T_POP[0], T_TIP + 0.2, CUT.s4],
    pos: [[1.0, 1.45, 2.4], [0.75, 1.45, 2.0], [0.35, 1.75, 1.95], [0.05, 1.85, 1.7], [-0.3, 1.55, 1.8], [-0.4, 1.55, 1.75], [-0.2, 1.58, 1.8], [0.5, 1.7, 1.75], [1.35, 1.55, 1.9], [1.5, 1.5, 1.85], [1.5, 1.5, 1.95], [1.4, 1.5, 2.15]],
    look: [[0.15, 1.12, -1.2], [0.2, 1.1, -1.15], [-0.1, 1.0, -1.2], [-0.15, 0.97, -1.2], [-0.4, 1.3, -1.4], [-0.45, 1.3, -1.4], [-0.3, 1.2, -1.35], [0.2, 1.1, -1.25], [0.25, 1.15, -1.1], [0.25, 1.15, -1.1], [0.2, 1.15, -1.15], [0.2, 1.15, -1.2]],
    fov: [36, 34, 36, 36, 50, 50, 50, 42, 38, 37, 38, 38],
    focus: [3.85, 3.4, 3.3, 3.1, 3.45, 3.4, 3.4, 3.1, 3.4, 3.45, 3.5, 3.7], K: 50,
  }];
  const labels = [
    ['BOLTED', { at: [SB[0] + 0.15, SB[1] + 0.3, SB[2] + 0.05], from: W.bolted, to: W.drawn + 0.4, icon: 'x', rim: '#ff6b5a', size: 0.05 }],
    ['DRAWN: WELDED', { at: [SA[0] - 0.3, SA[1] - 0.33, SA[2] + 0.05], from: W.welded, to: W.drawn + 0.4, icon: 'tick', size: 0.045 }],
    ['BY HIS NUMBERS', { at: [MODEL.x + 0.1, TOP + 0.95, MODEL.z], from: W.numbers - 0.05, to: W.tear, size: 0.042 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
