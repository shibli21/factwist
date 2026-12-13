// 101 place: the engineers' site office in Pisa, the next morning. Warm amber room, the leaning tower in the window.
// John Burland slides a drawing across the desk (a tube pulling soil from under the tower's high side); the worker on
// the other side stares, then: "You want to dig under a falling tower?"
//
//   buildOffice() -> { g, update(t), shots }     two flights: the pitch (CUT.office) and the worker (CUT.worker)
//
// Local space: floor y = 0, back wall (with the window) at z = -3, the camera side +z. The desk runs along x at z = 0;
// Burland stands behind it (z < 0) facing +z, the worker in front of it (z > 0), turned toward him.
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);

export const ROOM = { ...MOOD.R_ROOM, sunDir: dir(200, 26), sunI: 3.4 }; // the morning sun comes through the window

// the drawing: the tower on its ground, a tube going in under the high side, an arrow pulling soil out
function drawingTex() {
  return canvasTex(768, 1024, (c, w, h) => {
    c.fillStyle = '#e9f0f6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(40,90,150,0.18)'; c.lineWidth = 2;
    for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    const ink = '#1d3f73';
    c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 7;
    // ground line and soil
    c.beginPath(); c.moveTo(30, 640); c.lineTo(w - 30, 640); c.stroke();
    c.fillStyle = 'rgba(140,100,60,0.25)'; c.fillRect(30, 640, w - 60, 300);
    // the tower, leaning right
    c.save(); c.translate(430, 640); c.rotate(0.16);
    c.strokeStyle = ink; c.lineWidth = 7; c.strokeRect(-90, -520, 180, 520);
    for (let k = 1; k < 8; k++) { c.beginPath(); c.moveTo(-90, -k * 65); c.lineTo(90, -k * 65); c.stroke(); }
    c.restore();
    // the tube, angled in under the high (left) side
    c.lineWidth = 12; c.strokeStyle = '#c0392b';
    c.beginPath(); c.moveTo(80, 560); c.lineTo(330, 760); c.stroke();
    // the arrow: soil comes OUT
    c.fillStyle = '#c0392b'; c.font = '900 64px Poppins, Arial Black, sans-serif'; c.textAlign = 'center';
    c.fillText('SOIL OUT', 230, 900);
    c.beginPath(); c.moveTo(250, 700); c.lineTo(120, 600); c.lineTo(150, 650); c.moveTo(120, 600); c.lineTo(175, 612); c.stroke();
    c.fillStyle = ink; c.font = '900 52px Poppins, Arial Black, sans-serif';
    c.fillText('NORTH', 140, 90); c.fillText('SOUTH', 620, 90);
    c.font = '800 36px Poppins, Arial Black, sans-serif';
    c.fillText('J.B.', w - 80, h - 40);
  });
}

// the window view: the tower outside in morning light, a painted backdrop
function viewTex() {
  return canvasTex(1024, 1024, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#5f97e0'); sky.addColorStop(0.7, '#cfe2f4'); sky.addColorStop(1, '#e8d9b8');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    c.fillStyle = '#6a9a4a'; c.fillRect(0, h * 0.82, w, h);
    c.save(); c.translate(w * 0.55, h * 0.84); c.rotate(0.095);
    c.fillStyle = '#f3ede2'; c.fillRect(-90, -640, 180, 640);
    c.fillStyle = '#c9bfae';
    for (let k = 0; k < 8; k++) c.fillRect(-96, -k * 78 - 70, 192, 10);
    for (let k = 1; k < 7; k++) for (let j = 0; j < 7; j++) { c.fillStyle = '#8c8290'; c.fillRect(-80 + j * 24, -k * 78 - 56, 10, 40); }
    c.restore();
    c.fillStyle = '#efe5d6'; c.fillRect(0, h * 0.7, w * 0.3, h * 0.14);
  });
}

export function buildOffice() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- the room ----
  const wallTex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#e7c88f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(150,100,50,${Math.random() * 0.06})`; c.fillRect(Math.random() * w, Math.random() * h, 30, 30); }
  }, { repeat: [3, 2] });
  const wall = mapped(wallTex, 0.9);
  g.add(M(new THREE.PlaneGeometry(14, 4), wall, { at: [0, 2, -3] }));
  g.add(M(new THREE.PlaneGeometry(9, 4), wall, { at: [-6, 2, 1.5], rot: [0, Math.PI / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(9, 4), wall, { at: [6, 2, 1.5], rot: [0, -Math.PI / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(14, 10), mapped(F.parquetTex('#9a6438', 2), 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.5], cast: false }));
  g.add(M(new THREE.PlaneGeometry(14, 10), matte('#efe3cc'), { rot: [Math.PI / 2, 0, 0], at: [0, 4, 1.5], cast: false }));
  // the window, with the tower outside
  const win = F.sashWindow({ w: 2.2, sill: 0.95, top: 3.0, blind: 2.7, wall: 0.24, color: '#f0e6d2', curtain: '#a23a2c' });
  at(win, 1.2, 0, -3);
  g.add(win);
  g.add(M(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: viewTex(), fog: false }), { at: [1.2, 1.9, -6.5], cast: false }));
  // a light shaft from the window

  // ---- the desk and what is on it ----
  const desk = F.desk({ w: 2.2, d: 1.0, h: 0.82, leather: '#2f4a3b', seed: 5 });
  at(desk, -0.2, 0, 0);
  g.add(desk);
  const TOP = 0.82;
  const drawing = F.card(drawingTex(), 0.46, 0.6, { rough: 0.7, flat: true });
  g.add(drawing);
  const lampD = F.bankersLamp({ lit: true }); at(lampD, -1.0, TOP, -0.25, 0.3); g.add(lampD);
  const phone = F.telephone(); at(phone, 0.6, TOP, -0.3, -0.4); g.add(phone);
  const cupD = F.cup('#2a7ab8'); at(cupD, 0.85, TOP, -0.15); g.add(cupD);
  const stack = F.paperStack({ seed: 9, h: 0.1 }); at(stack, -0.7, TOP, 0.15, 0.2); g.add(stack);
  const rule = F.slideRule(0.32); at(rule, 0.75, TOP, 0.12, 0.6); g.add(rule);
  const calc = F.calculator(); at(calc, -0.35, TOP, -0.32, 0.1); g.add(calc);
  // the back wall: a blackboard with the tower's lean chart, a bookcase, a clock, a framed old print of the tower
  const bb = F.blackboard({ w: 2.0, h: 1.2, draw: (c, w, h) => {
    c.strokeStyle = '#f4f1e6'; c.lineWidth = 6; c.fillStyle = '#f4f1e6';
    c.beginPath(); c.moveTo(60, h - 60); c.lineTo(w - 60, h - 60); c.moveTo(60, h - 60); c.lineTo(60, 60); c.stroke();
    c.strokeStyle = '#ff8a7a'; c.beginPath(); c.moveTo(60, h - 120);
    for (let x = 0; x < w - 120; x += 30) c.lineTo(60 + x, h - 120 - x * 0.45 - 10 * Math.sin(x * 0.05)); c.stroke();
    c.font = `900 ${h * 0.12}px Poppins, Arial Black, sans-serif`; c.fillText('LEAN', 90, 110);
  }, seed: 3 });
  at(bb, -2.6, 1.0, -2.95);
  g.add(bb);
  const bc = F.bookcase({ w: 1.5, h: 2.3, seed: 4 }); at(bc, 4.6, 0, -2.75); g.add(bc);
  const clock = F.wallClock(0.24); at(clock, -0.9, 3.0, -2.97); g.add(clock);
  const fc = F.filingCabinet({ color: '#596b5e', seed: 2 }); at(fc, -5.2, 0, -2.4, 0.4); g.add(fc);
  const cs = F.coatStand({ coat: '#2f3a4a', scarf: '#c49a3a', hat: '#3a3030' }); at(cs, 5.2, 0, 0.8); g.add(cs);
  const helmetRack = G(...['#f2d23c', '#ffffff', '#f2662a'].map((c, i) => M(new THREE.SphereGeometry(0.17, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), paint(c), { at: [i * 0.42, 0, 0] })));
  at(helmetRack, 3.2, 1.8, -2.9); g.add(helmetRack);
  g.add(M(rbox(1.5, 0.04, 0.26, 0.01), F.wood('#6e4127'), { at: [3.62, 1.78, -2.85] }));
  const rugR = F.rug(3.4, 2.4, { seed: 6, field: '#7a3530' }); at(rugR, -0.2, 0, 0.6); g.add(rugR);
  const chairB = F.swivelChair({ seat: 0.5 }); at(chairB, -1.6, 0, -1.3, Math.PI - 0.5); g.add(chairB);
  const pend = F.pendant({ drop: 0.8, lit: true }); at(pend, -0.2, 4, 0); g.add(pend);
  const warm = new THREE.PointLight('#ffcf8a', 18, 9, 1.8); warm.position.set(-0.2, 3.0, 0.4); g.add(warm);

  // ---- the people ----
  const burland = add('burland', { costume: { kind: 'suit', jacket: '#4a5468', tie: '#a8322c' }, hair: 'side', hairColor: '#8a8580', glasses: true, wrinkles: true }, { at: [-0.25, 0, -0.66], yaw: 0, face: 'calm' });
  const worker = add('worker', { costume: { kind: 'worker', shirt: '#d8692a' }, hat: 'helmet', hatOpt: { color: '#f2d23c' }, hair: 'short', moustache: true }, { at: [0.95, 0, 1.05], yaw: -2.6, face: 'calm' });
  const DRAW_FROM = [-0.26, TOP + 0.004, -0.36], DRAW_TO = [0.25, TOP + 0.004, 0.24];
  const SLIDE = [W.pushed - 0.15, W.pushed + 0.75];
  burland.at(CUT.office).lookAt(worker, { dur: 2 });
  burland.at(SLIDE[0] - 0.25).reach((tt) => {
    const k = ease(seg(tt, SLIDE[0], SLIDE[1]));
    return [DRAW_FROM[0] + (DRAW_TO[0] - DRAW_FROM[0]) * k, TOP + 0.16, DRAW_FROM[2] + (DRAW_TO[2] - DRAW_FROM[2]) * k];
  }, { hand: 'R', hold: 0.45 }).face('smug'); // a shove: the drawing slides on across the desk by itself
  burland.at(W.take - 0.1).point([0.25, TOP, 0.24], { hand: 'L', hold: 1.3 }).says(1.4);
  burland.at(W.youWant).face('calm').nod(2);
  worker.at(CUT.office).lookAt(burland, { dur: 2 });
  worker.at(W.soil).lookAt([0.25, TOP, 0.24], { dur: 1.2 });
  worker.at(W.stared - 0.1).lookAt(burland, { dur: 0.4 }).face('wide');
  worker.at(W.youWant - 0.05).gasp(1.4).face('shock').says(1.5);

  // ---- the flights ----
  const shots = [
    // 7. THE PITCH: a push in over the desk, landing on the drawing on "under it"
    { name: 'office: an idea that sounded mad', from: CUT.office, to: CUT.worker, in: 'dissolve', mood: ROOM, shadow: 8, hazeD: 0.006,
      T: [CUT.office, W.burland, W.pushed + 0.6, W.underIt, CUT.worker],
      pos: [[-3.4, 2.2, 3.4], [-2.8, 2.1, 2.6], [-1.9, 2.0, 1.7], [-0.5, 1.75, 0.95], [-0.45, 1.74, 0.9]],
      look: [[-0.3, 1.3, -0.6], [-0.3, 1.3, -0.6], [0.0, 1.0, 0.0], [0.22, TOP - 0.22, 0.32], [0.22, TOP - 0.22, 0.32]],
      fov: [48, 50, 50, 44, 44], focus: [5.5, 4.6, 3.2, 1.36, 1.3], K: [60, 80, 90, 110, 110], band: 0.06, pace: 'push' },
    // 8. THE WORKER: a cut to his face from Burland's side of the desk, a slow push in on "falling tower"
    { name: 'office: you want to dig under a falling tower?', from: CUT.worker, to: CUT.drills, in: 'cut', mood: ROOM, shadow: 8, hazeD: 0.006,
      T: [CUT.worker, W.youWant, W.towerQ, CUT.drills],
      pos: [[-3.2, 2.05, 1.9], [-3.0, 1.9, 1.0], [-2.75, 1.8, 0.1], [-2.7, 1.8, 0.0]],
      look: [[0.95, 1.55, 1.05], [0.95, 1.55, 1.05], [0.95, 1.5, 1.05], [0.95, 1.5, 1.05]],
      fov: [44, 42, 40, 40], focusOn: [0.95, 1.55, 1.05], K: [110, 120, 130, 130], band: 0.03, pace: 'push' },
  ];

  function update(t) {
    const k = ease(seg(t, SLIDE[0], SLIDE[1]));
    drawing.position.set(DRAW_FROM[0] + (DRAW_TO[0] - DRAW_FROM[0]) * k, TOP + 0.004, DRAW_FROM[2] + (DRAW_TO[2] - DRAW_FROM[2]) * k);
    drawing.rotation.set(-Math.PI / 2, 0, 0.3 - 0.3 * k);
    cast.update(t);
  }
  return { g, update, shots, cast };
}
