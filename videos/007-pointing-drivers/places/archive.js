// 007 place: a RAILWAY OFFICE in 1913, lamp-lit. An official sits at his desk over the big book of rules for train
// crews; it already says CALL OUT EVERY SIGNAL. On "1913" the pill and the calendar; on "added pointing later" he
// writes a new line in the margin: AND POINT AT IT. Through the window a semaphore signal and a steam engine.
// ONE flight (CUT.s7 to s8). Local space: floor y = 0, back wall at z = -2.6, side walls at x = +-3, the camera at +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { smoke, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import timing from '../timing.json';

const { W, CUT } = timing;
const ZB = -2.6, X0 = -3, X1 = 3, H = 3.4;
const DESK = { x: 0, z: -0.75, w: 1.9, d: 1.0, h: 0.8 };
const SEAT = [0, 0, -1.5];
const T_WRITE = W.added - 0.15;
export const OFFICE_1913 = {
  ...MOOD.ROOM, sunDir: dir(24, 34), sun: '#ffd9a6', sunI: 2.6,
  top: '#7a6048', hor: '#e8c99c', gnd: '#4d3a2e', glow: 0.8, disc: 0, envI: 0.9,
  haze: '#c9a57c', hazeD: 0.012, charTint: '#fff0d4', charShadow: [0.7, 0.64, 0.66], bloom: 0.62, exposure: 1.06, sat: 1.08,
};
const INKC = '#2a2430';

function pageTex(right) {
  return canvasTex(512, 680, (c, w, h) => {
    const r = rng(right ? 5 : 4);
    c.fillStyle = '#f1e8d0'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(140,100,50,0.08)'; for (let i = 0; i < 30; i++) c.fillRect(r() * w, r() * h, 30 + r() * 90, 4 + r() * 10);
    c.fillStyle = INKC; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (!right) {
      c.font = `46px ${F.HEAVY}`; c.fillText('RULES FOR', w / 2, 90); c.fillText('TRAIN CREWS', w / 2, 145);
      c.fillStyle = '#a3322e'; c.fillRect(70, 185, w - 140, 6);
      c.fillStyle = INKC;
      for (let i = 0; i < 12; i++) c.fillRect(56, 230 + i * 34, 120 + r() * 270, 9);
    } else {
      c.font = `30px ${F.HEAVY}`; c.textAlign = 'left'; c.fillText('RULE 1', 50, 80);
      c.font = `40px ${F.HEAVY}`; c.fillText('CALL OUT', 50, 140); c.fillText('EVERY SIGNAL', 50, 190);
      for (let i = 0; i < 6; i++) c.fillRect(50, 240 + i * 34, 120 + r() * 250, 9);
    }
  });
}
// the line he adds, in his hand
function addedTex() {
  return canvasTex(512, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#1d3a8a'; c.font = `64px ${F.CHALK}`; c.textBaseline = 'middle';
    c.save(); c.translate(20, h / 2); c.rotate(-0.04); c.fillText('+ AND POINT AT IT', 0, 0); c.restore();
  });
}
function calTex() {
  return canvasTex(384, 520, (c, w, h) => {
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#a3322e'; c.fillRect(0, 0, w, 150);
    c.fillStyle = '#f6efdc'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `120px ${F.HEAVY}`; c.fillText('1913', w / 2, 80);
    c.fillStyle = INKC;
    for (let d = 0; d < 31; d++) c.fillRect(30 + (d % 7) * 48, 190 + Math.floor(d / 7) * 60, 30, 26);
  });
}
function locoPicture(c, w, h) {
  c.fillStyle = '#d9cfb6'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#2a2430';
  c.fillRect(w * 0.18, h * 0.45, w * 0.55, h * 0.2); // boiler
  c.fillRect(w * 0.62, h * 0.3, w * 0.2, h * 0.35); // cab
  c.fillRect(w * 0.24, h * 0.3, w * 0.06, h * 0.15); // chimney
  for (const x of [0.28, 0.45, 0.62]) { c.beginPath(); c.arc(w * x, h * 0.72, h * 0.08, 0, 6.283); c.fill(); }
  c.fillStyle = '#a3322e'; c.fillRect(w * 0.12, h * 0.6, w * 0.1, h * 0.06);
  c.fillStyle = 'rgba(42,36,48,0.35)'; c.beginPath(); c.arc(w * 0.3, h * 0.18, h * 0.1, 0, 6.283); c.fill();
}
function mapPicture(c, w, h) {
  c.fillStyle = '#e9e0c8'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#2a2430'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(w * 0.1, h * 0.8); c.bezierCurveTo(w * 0.3, h * 0.5, w * 0.5, h * 0.7, w * 0.9, h * 0.2); c.stroke();
  c.strokeStyle = '#a3322e'; c.beginPath(); c.moveTo(w * 0.2, h * 0.2); c.bezierCurveTo(w * 0.4, h * 0.4, w * 0.6, h * 0.3, w * 0.8, h * 0.85); c.stroke();
  c.fillStyle = '#2a2430'; for (const [x, y] of [[0.1, 0.8], [0.42, 0.6], [0.9, 0.2], [0.2, 0.2], [0.8, 0.85], [0.5, 0.42]]) { c.beginPath(); c.arc(w * x, h * y, 10, 0, 6.283); c.fill(); }
}

// a semaphore signal: a lattice post, a red arm with a white band and a lamp spectacle
function semaphore() {
  const g = new THREE.Group(), post = paint('#e8e2d2', { roughness: 0.4 });
  g.add(M(rbox(0.22, 7, 0.22, 0.03), post, { at: [0, 3.5, 0] }));
  g.add(M(new THREE.ConeGeometry(0.2, 0.4, 4), paint('#2a2430'), { at: [0, 7.2, 0] }));
  const arm = new THREE.Group();
  arm.position.set(0.15, 6.0, 0.1);
  arm.rotation.z = 0.7; // lowered: "clear"
  arm.add(M(rbox(1.8, 0.3, 0.05, 0.02), paint('#c8312c', { roughness: 0.3 }), { at: [0.95, 0, 0] }), M(rbox(0.12, 0.31, 0.06, 0.01), paint('#f4f1e8'), { at: [1.5, 0, 0] }));
  arm.add(M(new THREE.TorusGeometry(0.14, 0.03, 8, 20), iron(0.4), { at: [-0.15, -0.3, 0.02] }), M(new THREE.CircleGeometry(0.12, 18), glow('#3cff8a', 1.4), { at: [-0.15, -0.3, 0.03], cast: false }));
  g.add(arm);
  for (let y = 0.6; y < 6; y += 0.4) g.add(M(rbox(0.3, 0.03, 0.03, 0.01), iron(0.4), { at: [0, y, -0.14] }));
  return g;
}
function steamEngine() {
  const g = new THREE.Group(), blk = paint('#1c1b22', { roughness: 0.25 }), red = paint('#a8282c', { roughness: 0.3 });
  g.add(M(cyl(0.75, 5.2, 28), blk, { at: [0, 2.1, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(rbox(2.2, 2.6, 2.4, 0.1), blk, { at: [-3.2, 2.4, 0] }));
  g.add(M(cyl(0.28, 1.0, 16, 0.22), blk, { at: [1.9, 3.2, 0] }), M(new THREE.SphereGeometry(0.4, 16, 10), brass(0.2), { at: [0.2, 2.9, 0] }));
  g.add(M(rbox(5.6, 0.25, 2.5, 0.05), red, { at: [-0.6, 1.25, 0] }));
  for (const x of [-1.6, -0.1, 1.4]) for (const z of [-1.0, 1.0]) g.add(M(cyl(0.6, 0.12, 24), red, { at: [x, 0.7, z], rot: [Math.PI / 2, 0, 0] }));
  for (const x of [-0.3, 0.5]) g.add(M(new THREE.TorusGeometry(0.75, 0.04, 8, 32), brass(0.2), { at: [x, 2.1, 0], rot: [0, Math.PI / 2, 0] }));
  return g;
}

export function buildArchive() {
  const g = new THREE.Group(), timed = [];
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  // floor boards, plaster over dark panelling, a picture rail
  const fl = F.parquetTex('#8a5a32', 7).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(4, 5); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(X1 - X0 + 0.5, 9), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.16 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.8], cast: false }));
  const plaster = matte('#d6c9a8', 0.9), panel = F.wood('#5a3420', 711, 0.4, 0.6);
  const WIN = { x: 1.55, w: 1.5, sill: 0.95, top: 2.75 };
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0, wx0, 0, H, ZB - 0.24, ZB, plaster), box(wx1, X1, 0, H, ZB - 0.24, ZB, plaster), box(wx0, wx1, 0, WIN.sill, ZB - 0.24, ZB, plaster), box(wx0, wx1, WIN.top, H, ZB - 0.24, ZB, plaster));
  g.add(box(X0 - 0.24, X0, 0, H, ZB, 5, plaster), box(X1, X1 + 0.24, 0, H, ZB, 5, plaster));
  g.add(box(X0, X1, 0, 1.0, ZB, ZB + 0.05, panel), box(X0, X0 + 0.05, 0, 1.0, ZB, 5, panel), box(X1 - 0.05, X1, 0, 1.0, ZB, 5, panel));
  g.add(box(X0, X1, 2.5, 2.55, ZB, ZB + 0.06, F.wood('#4a2a18', 712)));
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: WIN.top - 0.25, wall: 0.24, curtain: '#3a5a4a' });
  win.position.set(WIN.x, 0, ZB);
  g.add(win);
  // outside: a yard with a semaphore and a steam engine, then the town
  const outside = new THREE.Group();
  outside.position.set(WIN.x, 0, ZB - 0.3);
  g.add(outside);
  outside.add(M(new THREE.PlaneGeometry(60, 40), matte('#9a8f7a', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.5, -20], cast: false }));
  outside.add(at(semaphore(), -0.6, -0.5, -7));
  outside.add(at(steamEngine(), 2.5, -0.5, -12, 0.3));
  const city = F.cityBackdrop({ seed: 13 });
  city.position.set(0, -0.5, -16);
  outside.add(city);
  const puffsUp = smoke({ at: [WIN.x + 2.5 + 1.9 * Math.cos(0.3), 2.9, ZB - 0.3 - 12 - 1.9 * Math.sin(0.3)], rate: 4, life: 4, rise: 1.2, drift: [0.4, 0.1], size: [0.6, 2.6], color: ['#e8e2e6', '#b9b3bf'], opacity: 0.5, seed: 3 });
  g.add(puffsUp.g);

  // ---- the desk and the book ----
  const desk = F.desk({ w: DESK.w, d: DESK.d, h: DESK.h });
  desk.position.set(DESK.x, 0, DESK.z);
  g.add(desk);
  const TOP = DESK.h;
  const book = new THREE.Group();
  book.position.set(0, TOP + 0.03, -0.6);
  g.add(book);
  book.add(M(rbox(0.86, 0.05, 0.6, 0.02), matte('#4a2018', 0.6), { at: [0, -0.01, 0] }));
  for (const s of [-1, 1]) {
    const pg = M(new THREE.PlaneGeometry(0.4, 0.54), mapped(pageTex(s > 0), 0.8), { at: [s * 0.205, 0.02 + 0.006, 0], rot: [-Math.PI / 2, 0, s * -0.04], cast: false });
    book.add(pg, M(rbox(0.4, 0.03, 0.54, 0.01), matte('#efe6cc', 0.85), { at: [s * 0.205, 0.005, 0], rot: [0, 0, s * -0.04] }));
  }
  book.add(M(cyl(0.012, 0.56, 8), matte('#4a2018', 0.6), { at: [0, 0.03, 0], rot: [Math.PI / 2, 0, 0] }));
  book.add(M(rbox(0.02, 0.005, 0.5, 0.002), paint('#a3322e'), { at: [0.06, 0.04, 0], cast: false })); // ribbon
  // the line he writes: revealed left to right while he writes
  const added = M(new THREE.PlaneGeometry(0.36, 0.09).translate(0.18, 0, 0), new THREE.MeshStandardMaterial({ map: addedTex(), transparent: true, alphaTest: 0.2, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -3 }), { at: [0.03, 0.035, 0.12], rot: [-Math.PI / 2, 0, 0], cast: false });
  book.add(added);
  const PEN_AT = [0.03 + 0.18, TOP + 0.07, -0.6 + 0.12];
  timed.push((t) => { const k = Math.min(1, Math.max(0, (t - T_WRITE - 0.2) / 0.9)); added.visible = k > 0.01; added.scale.x = Math.max(0.01, k); added.material.map.repeat.x = Math.max(0.01, k); });
  g.add(at(F.inkwell(), -0.55, TOP, -0.95, 0.2), at(F.paperStack({ w: 0.3, d: 0.38, h: 0.12, seed: 11 }), 0.66, TOP, -0.95, -0.2), at(F.tray('IN', 4), -0.68, TOP, -0.42, 0.1));
  const lamp = F.bankersLamp();
  lamp.position.set(0.65, TOP, -0.42);
  lamp.rotation.y = -0.4;
  g.add(lamp);
  // a brass hand lantern and a telegraph key
  g.add(at(G(M(cyl(0.08, 0.2, 16), brass(0.2), { at: [0, 0.1, 0] }), M(cyl(0.075, 0.12, 16), glow('#ffd27a', 1.2), { at: [0, 0.26, 0], cast: false }), M(lathe([[0.08, 0], [0.04, 0.08], [0, 0.1]], 16), brass(0.2), { at: [0, 0.32, 0] }), M(new THREE.TorusGeometry(0.05, 0.008, 6, 16), brass(0.2), { at: [0, 0.44, 0] })), -0.82, TOP, -0.78));
  g.add(at(G(M(rbox(0.2, 0.03, 0.12, 0.01), F.wood('#5a3420', 713), { at: [0, 0.015, 0] }), M(rbox(0.14, 0.012, 0.02, 0.004), brass(0.2), { at: [0, 0.05, 0], rot: [0, 0, 0.08] }), M(cyl(0.02, 0.02, 12), matte('#1c1b22', 0.6), { at: [0.07, 0.065, 0] })), 0.42, TOP, -1.0, -0.3));
  const chair = F.swivelChair({ seat: 0.55 });
  chair.position.set(SEAT[0], 0, SEAT[2] - 0.04);
  g.add(chair);
  // round the room: bookcase, filing cabinet, wall clock, the 1913 calendar, a picture of an engine, a line map,
  // coat stand, rug, a pendant lamp
  const bc = F.bookcase({ w: 1.5, h: 2.2, d: 0.34, shelves: 5, seed: 9 });
  bc.position.set(-2.0, 0, ZB + 0.2);
  g.add(bc);
  g.add(at(F.filingCabinet({ seed: 3 }), 2.6, 0, ZB + 0.33, 0));
  const clock = F.wallClock(0.22);
  clock.position.set(-0.3, 2.35, ZB);
  g.add(clock);
  const cal = F.card(calTex(), 0.36, 0.49, { rough: 0.8 });
  cal.position.set(0.45, 1.72, ZB + 0.012);
  g.add(cal);
  g.add(at(F.framed(0.8, 0.55, locoPicture, { gilt: true }), -0.75, 1.65, ZB));
  const mp = F.framed(0.9, 0.7, mapPicture, { seed: 2 });
  mp.position.set(X1, 1.7, -0.6); mp.rotation.y = -Math.PI / 2;
  g.add(mp);
  const cs = F.coatStand({ coat: '#2a2430', scarf: '#a3322e', hat: '#1c1b22' });
  cs.position.set(-2.5, 0, 0.6);
  g.add(cs);
  g.add(at(F.rug(2.6, 2.0, { seed: 5 }), 0, 0, -0.6, 0));
  const pend = F.pendant({ drop: 0.7 });
  pend.position.set(0, H, -0.3);
  pend.userData.floats = true; // hangs from the ceiling on its cord
  g.add(pend);
  g.add(at(F.sideChair(), 1.6, 0, 0.5, -0.6));
  const L1 = new THREE.PointLight('#ffdcae', 4, 6, 2);
  L1.position.set(0, H - 0.75, -0.3);
  const L2 = new THREE.PointLight('#fff0c2', 1.2, 2.5, 2);
  L2.position.set(0.6, TOP + 0.4, -0.45);
  g.add(L1, L2);

  // ---- the official ----
  const cast = makeCast(g);
  const off = cast.add('official', makeStickman({ costume: { kind: 'uniform', cloth: '#1c1b22', shirt: '#f2f0ea', tie: '#1c1b22', belt: '#1c1b22', ribbons: false }, hat: 'peaked', hatOpt: { color: '#1c1b22', band: '#c9a23a' }, moustache: true, hairColor: '#2b2420', glasses: true }), { at: SEAT, yaw: 0, face: 'stern' });
  off.at(-10).sit({ seat: 0.55 });
  off.at(CUT.s7 - 1).write([-0.1, TOP + 0.05, -0.62], { dur: 1.1, hand: 'R' });
  off.at(CUT.s7 + 0.1).lookAt([0.9, 1.3, 2.4], { dur: W.rules - CUT.s7 - 0.4 });
  off.at(W.rules - 0.3).tap([0.25, TOP + 0.06, -0.62], [W.rules], { hand: 'R', after: 0.3 }).lookAt([0.2, TOP, -0.6], { dur: 0.6 });
  off.at(W.y1913 + 0.05).lookAt([0.9, 1.3, 2.4], { dur: 0.6 }).face('smug', 0.7).nod(1);
  off.at(T_WRITE).write(PEN_AT, { dur: 1.2, hand: 'R' }).face('think');
  off.at(T_WRITE + 0.15).lookAt([0.9, 1.3, 2.4], { dur: 1.3 }); // writes with his eyes up at us, so the cap does not hide his face
  off.at(W.rules + 0.4).lookAt([0.9, 1.3, 2.4], { dur: 0.8 });
  const pen = F.fountainPen();
  g.add(pen);
  cast.attach(pen, -10, off.actor.sockets.handR, { pos: [0, 0.03, 0.02], rot: [0.4, 0, 0] });
  const stars = glint([{ at: [-0.82, TOP + 0.3, -0.78], size: 0.25, t0: W.japans + 0.3 }, { at: [0.2, TOP + 0.1, -0.5], size: 0.2, t0: T_WRITE + 1.0 }]);
  g.add(stars.g);
  timed.push((t) => { puffsUp.update(t); stars.update(t); const mins = 9 * 60 + 15 + t / 60, hd = clock.userData.hands; hd.s.rotation.z = -((t % 60) / 60) * 6.283; hd.m.rotation.z = -((mins % 60) / 60) * 6.283; hd.h.rotation.z = -((mins / 60) / 12) * 6.283; });

  const shots = [{
    name: 'office, 1913: the rule book says call; pointing is added later', from: CUT.s7, to: CUT.s8, in: 'whip', mood: OFFICE_1913, shadow: 6, hazeD: 0.012,
    T: [CUT.s7, W.y1913, W.later, CUT.s8],
    pos: [[1.6, 1.25, 3.8], [1.3, 1.12, 2.6], [1.1, 1.05, 2.1], [1.0, 1.05, 1.85]],
    look: [[0, 1.2, -1.0], [0.05, 1.15, -0.8], [0.1, 1.12, -0.6], [0.12, 1.1, -0.55]],
    fov: [34, 34, 36, 36], focus: [4.9, 3.6, 2.1, 1.7], K: 44, band: 0.05, pace: 'push',
  }];
  const labels = [
    ['1913', { at: [0.45, 2.15, ZB + 0.2], from: W.y1913 - 0.05, to: CUT.s8 - 0.05, size: 0.07 }],
    ['POINTING: LATER', { at: [0.95, TOP + 0.6, -0.5], from: W.pointing3 - 0.05, to: CUT.s8 - 0.05, icon: 'tick', rim: '#ffd27a', size: 0.045 }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
