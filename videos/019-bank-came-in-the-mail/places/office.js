// 019 place: Coltharp's OFFICE at the old bank, 1916. A warm papered room: the bank's iron safe, a desk with a sample
// box of pressed brick from Salt Lake City, a framed drawing of the new front, a parcel-post notice on the wall.
// ONE flight (CUT.s3): Coltharp admires a glossy pressed brick, the freight agent slaps down his bill (expensive),
// then Coltharp turns to the parcel-post notice.
// Local space: floor y = 0, back wall z = -2.6, side walls x = -3.2 and 3.2, open toward +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, plankTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint, puffs } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { room, streetView, poster, pressedBrick, COLTHARP_IN, AGENT, PRESSED, STONE, HEAVY, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const OFFICE_MOOD = {
  ...MOOD.ROOM, sunDir: dir(18, 46), sun: '#ffdcae', sunI: 2.6,
  top: '#a88868', hor: '#ecd4ac', gnd: '#5c4636', glow: 1.0, disc: 0, envI: 0.85,
  haze: '#d6b48c', hazeD: 0.012, charTint: '#fff4de', charShadow: [0.8, 0.76, 0.78], bloom: 0.55, exposure: 1.02, sat: 1.1,
};
const ZB = -2.6, X1 = 3.2;
const NOTICE = [-1.5, 1.75, -2.585]; // the parcel-post notice on the back wall, left of the window
const CARD_AT = [-0.42, 0.85 + 0.004, -0.95]; // the parcel-post rate card on the desk
const DESK = { x: 0, z: -0.7, h: 0.85 };
const TOP = DESK.h;
export const SLAP_T = W.private + 0.12; // the bill hits the desk (a sound is placed here)

function safe() {
  const g = new THREE.Group(), body = paint('#2f4a3a', { roughness: 0.3 });
  g.add(M(rbox(1.0, 1.35, 0.85, 0.05), body, { at: [0, 0.78, 0] }));
  g.add(M(rbox(0.82, 1.08, 0.04, 0.02), paint('#2a4234', { roughness: 0.25 }), { at: [0, 0.8, 0.43] }));
  const gold = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#2a4234'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9b24a'; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#e6c25a'; c.font = `30px ${HEAVY}`; c.textAlign = 'center'; c.fillText('BANK OF', w / 2, 52); c.fillText('VERNAL', w / 2, 92); });
  g.add(M(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshStandardMaterial({ map: gold, roughness: 0.4 }), { at: [0, 1.15, 0.455], cast: false }));
  g.add(M(cyl(0.11, 0.05, 28), brass(0.15), { at: [-0.12, 0.72, 0.47], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.TorusGeometry(0.1, 0.018, 8, 20), brass(0.15), { at: [0.22, 0.72, 0.47] }));
  for (let i = 0; i < 3; i++) g.add(M(cyl(0.012, 0.18, 8), brass(0.2), { at: [0.22, 0.72, 0.47], rot: [0, 0, (i * Math.PI) / 3] }));
  for (const [x, z] of [[-0.42, -0.35], [0.42, -0.35], [-0.42, 0.35], [0.42, 0.35]]) g.add(M(cyl(0.06, 0.1, 12), iron(), { at: [x, 0.05, z] }));
  g.add(M(rbox(0.16, 0.05, 0.03, 0.01), brass(0.2), { at: [-0.12, 0.98, 0.46] }));
  return g;
}
function sampleBox() {
  const g = new THREE.Group(), wd = mapped(plankTex('#c39a62', 31, 3), 0.75);
  g.add(M(rbox(0.72, 0.03, 0.36, 0.008), wd, { at: [0, 0.015, 0] }));
  for (const s of [-1, 1]) { g.add(M(rbox(0.72, 0.14, 0.025, 0.006), wd, { at: [0, 0.07, s * 0.168] })); g.add(M(rbox(0.025, 0.14, 0.36, 0.006), wd, { at: [s * 0.348, 0.07, 0] })); }
  for (let i = 0; i < 2; i++) g.add(M(rbox(0.3, 0.1, 0.14, 0.012), paint(PRESSED, { roughness: 0.3 }), { at: [-0.16 + i * 0.32, 0.08, -0.03], rot: [0, (i - 0.5) * 0.1, 0] }));
  const lab = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a3a2e'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#7a3a2e'; c.font = `34px ${HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SALT LAKE PRESSED BRICK CO.', w / 2, h / 2 + 2); });
  g.add(M(new THREE.PlaneGeometry(0.66, 0.12), new THREE.MeshStandardMaterial({ map: lab, roughness: 0.7 }), { at: [0, 0.075, 0.182], cast: false }));
  return g;
}
// the architect's drawing of the new front, as it will be built
function elevation(c, w, h) {
  c.fillStyle = '#e9e4d4'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(60,80,110,0.15)'; c.lineWidth = 1;
  for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  const X = (u) => w * 0.14 + u * w * 0.72, Y = (v) => h * 0.9 - v * h * 0.72;
  c.fillStyle = '#b8382b'; c.fillRect(X(0), Y(1), X(1) - X(0), Y(0) - Y(1));
  c.strokeStyle = 'rgba(80,20,20,0.35)'; c.lineWidth = 1;
  for (let v = 0; v < 1; v += 0.025) { c.beginPath(); c.moveTo(X(0), Y(v)); c.lineTo(X(1), Y(v)); c.stroke(); }
  c.fillStyle = STONE;
  c.fillRect(X(-0.03), Y(0.47), X(1.06) - X(-0.03), 6); c.fillRect(X(-0.05), Y(0.92), X(1.1) - X(-0.05), 10);
  c.fillRect(X(0.1), Y(0.86), X(0.9) - X(0.1), 18);
  c.fillStyle = '#3a4a5a';
  for (const u of [0.12, 0.72]) c.fillRect(X(u), Y(0.4), w * 0.72 * 0.16, h * 0.72 * 0.28);
  c.fillRect(X(0.42), Y(0.36), w * 0.72 * 0.16, h * 0.72 * 0.36);
  for (const u of [0.15, 0.43, 0.71]) c.fillRect(X(u), Y(0.78), w * 0.72 * 0.12, h * 0.72 * 0.22);
  c.fillStyle = '#2a2430'; c.font = `22px ${HEAVY}`; c.textAlign = 'center'; c.fillText('BANK OF VERNAL: NEW FRONT', w / 2, h * 0.08 + 6);
}
function rateCard() {
  const tex = canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#efe4c4'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#3a5f8a'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#3a5f8a'; c.font = `44px ${HEAVY}`; c.textAlign = 'center'; c.fillText('PARCEL', w / 2, 70); c.fillText('POST', w / 2, 118);
    c.fillStyle = '#2a2430'; c.font = `18px ${HEAVY}`; c.fillText('RATES BY ZONE', w / 2, 158);
    for (let i = 0; i < 6; i++) { c.fillRect(34, 182 + i * 22, 90, 8); c.fillRect(150, 182 + i * 22, 70, 8); }
  });
  return ink(M(rbox(0.26, 0.34, 0.006, 0.002, 1), [matte('#efe4c4'), matte('#efe4c4'), matte('#efe4c4'), matte('#efe4c4'), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }), matte('#efe4c4')]), 0.006);
}
function freightBill() {
  const tex = canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#f2ead2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#7a2f2b'; c.font = `30px ${HEAVY}`; c.textAlign = 'center'; c.fillText('FREIGHT BILL', w / 2, 40);
    c.fillStyle = '#2a2430'; c.font = `16px ${HEAVY}`; c.fillText('SALT LAKE CITY TO VERNAL', w / 2, 70);
    c.strokeStyle = 'rgba(40,36,48,0.6)'; c.lineWidth = 2;
    for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(20, 100 + i * 26); c.lineTo(w - 70, 100 + i * 26); c.stroke(); c.fillRect(w - 60, 92 + i * 26, 40, 8); }
    c.fillStyle = '#b3262a'; c.font = `44px ${HEAVY}`; c.fillText('$ $ $', w / 2, 310);
    c.strokeStyle = '#b3262a'; c.lineWidth = 4; c.strokeRect(30, 272, w - 60, 54);
  });
  const m = M(new THREE.PlaneGeometry(0.26, 0.34), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }), { cast: true });
  m.geometry = m.geometry.clone();
  return m;
}

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  g.add(room({ X0: -3.2, X1, ZB, ZF: 6, H: 3.4, paper: '#5c6e52', stripe: '#677a5c', floor: '#8a6a44', seed: 3 }));
  // window with the street behind, radiator under it
  const view = streetView(1.9, 2.3);
  view.position.set(-0.4, 2.0, ZB + 0.02);
  g.add(view);
  const win = F.sashWindow({ w: 1.7, sill: 0.95, top: 2.95, blind: 2.6, wall: 0.24, color: '#d6cbb2', curtain: '#7a3530' });
  win.position.set(-0.4, 0, ZB + 0.25);
  g.add(win);
  g.add(at(F.radiator({ w: 1.2 }), -0.4, 0, ZB + 0.18));
  // the safe, the wall clock and the 1916 calendar on the left; the drawing of the new front and the coat stand on the right
  g.add(at(safe(), -2.35, 0, ZB + 0.55, 0.15));
  const clock = F.wallClock(0.22);
  clock.position.set(-2.3, 2.55, ZB + 0.01);
  g.add(clock);
  const cal = F.framed(0.5, 0.66, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a2f2b'; c.font = `70px ${HEAVY}`; c.textAlign = 'center'; c.fillText('1916', w / 2, 90); c.fillStyle = '#2a2430'; c.font = `28px ${HEAVY}`; c.fillText('MAY', w / 2, 140); for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) c.fillRect(30 + k * 46, 170 + r * 50, 26, 22); }, { seed: 2 });
  cal.position.set(-3.185, 1.9, -0.9);
  cal.rotation.y = Math.PI / 2;
  g.add(cal);
  const draw = F.framed(1.0, 0.8, elevation, { gilt: true, seed: 4 });
  draw.position.set(1.25, 1.95, ZB + 0.01);
  g.add(draw);
  g.add(at(F.coatStand({ coat: '#4a3c30', scarf: '#2f4a3a', hat: '#4a3c30' }), 2.55, 0, ZB + 0.45));
  // the left wall: a bookcase of ledgers; the right wall: filing cabinet and the parcel-post notice
  const bc = F.bookcase({ w: 1.5, h: 2.3, seed: 4 });
  at(bc, 3.0, 0, 0.5, -Math.PI / 2);
  g.add(bc);
  const fc = F.filingCabinet({ color: '#566b5c', seed: 3 });
  at(fc, 2.86, 0, -1.6, -Math.PI / 2);
  g.add(fc);
  const notice = poster([['PARCEL', 0.2, '#3a5f8a'], ['POST', 0.2, '#3a5f8a'], ['SEND IT BY MAIL', 0.075], ['UP TO 50 POUNDS', 0.075, '#7a2f2b']], {
    w: 0.95, h: 1.3, draw: (c, w, h, y) => {
      c.fillStyle = '#c39a62'; c.fillRect(w * 0.3, y + 10, w * 0.4, h * 0.2); c.strokeStyle = '#6a4a2a'; c.lineWidth = 8; c.strokeRect(w * 0.3, y + 10, w * 0.4, h * 0.2);
      c.beginPath(); c.moveTo(w * 0.5, y + 10); c.lineTo(w * 0.5, y + 10 + h * 0.2); c.moveTo(w * 0.3, y + 10 + h * 0.1); c.lineTo(w * 0.7, y + 10 + h * 0.1); c.stroke();
    },
  });
  notice.position.set(NOTICE[0], NOTICE[1], NOTICE[2]);
  g.add(notice);
  g.add(M(rbox(0.08, 0.04, 0.04, 0.01), brass(0.2), { at: [NOTICE[0], NOTICE[1] + 0.63, NOTICE[2] + 0.02] }));
  // rug, desk, chairs, the things on the desk
  const rg = F.rug(3.2, 2.2, { seed: 5, field: '#7a3530', border: '#27344f' });
  rg.position.set(0, 0.004, -0.7);
  g.add(rg);
  const desk = F.desk({ w: 1.9, d: 1.0, h: DESK.h, seed: 5 });
  at(desk, DESK.x, 0, DESK.z);
  g.add(desk);
  g.add(at(F.swivelChair({ seat: 0.55 }), 0, 0, -1.45));
  g.add(at(F.sideChair({}), 1.6, 0, 0.6, -2.4));
  g.add(at(F.wasteBasket({ seed: 2 }), -1.25, 0, -1.1));
  const box = sampleBox();
  at(box, -0.41, TOP, -0.42, 0.08);
  g.add(box);
  const lamp = F.bankersLamp({ lit: true });
  at(lamp, 0.62, TOP, -0.95, -0.3);
  g.add(lamp);
  g.add(at(F.inkwell(), 0.12, TOP, -1.0, 0.1), at(F.telephone(), -0.72, TOP, -0.95, 0.4));
  g.add(at(F.paperStack({ seed: 3 }), 0.55, TOP, -0.45, -0.2));
  const ledger = G(M(rbox(0.36, 0.06, 0.48, 0.01), paint('#7a2f2b', { roughness: 0.5 }), { at: [0, 0.03, 0] }), M(rbox(0.34, 0.05, 0.46, 0.005), matte('#efe6cf'), { at: [0.01, 0.03, 0] }));
  at(ledger, -0.15, TOP, -0.98, 0.15);
  g.add(ledger);
  // a warm fill from the lamp
  const pl = new THREE.PointLight('#ffd9a0', 2.2, 4.5, 2);
  pl.position.set(0.62, TOP + 0.35, -0.85);
  g.add(pl);

  // ================= people =================
  const card = rateCard();
  card.position.set(...CARD_AT);
  card.rotation.set(-Math.PI / 2, 0, 0.3);
  g.add(card);
  const col = cast.add('coltharp', makeStickman(COLTHARP_IN), { at: [0, 0, -1.45], yaw: 0, face: 'calm' });
  const brick = pressedBrick();
  g.add(brick);
  col.at(-10).sit({ seat: 0.55 });
  col.at(-10).hold(brick, { hand: 'R', grip: { pos: [0, 0, 0.06], rot: [0.2, 0.3, 0] }, carry: [0.1, 0.02, 0.85] });
  col.at(-10).lookAt([-0.05, 1.3, -0.95], { dur: Infinity }).face('happy');
  col.at(W.salt - 0.2).point([-0.41, TOP + 0.1, -0.42], { hand: 'L', hold: 1.1 }).lookAt([-0.5, TOP, -0.4], { dur: 1.0 });
  col.at(W.newFront - 0.15).lookAt([1.25, 1.95, ZB], { dur: 0.75 });
  col.at(W.freight - 0.05).lookAt([0.55, TOP, -0.5], { dur: 0.6 }).face('worried');
  col.at(W.expensive - 0.05).gasp(0.7);
  // then he takes the parcel-post rate card off the desk and holds it up to us
  col.at(W.then - 0.3).pickUp(card, { hand: 'L', grip: { pos: [0, 0.1, 0.03], rot: [0, 0, 0] }, carry: [0.32, -0.08, 0.8] }).lookAt(CARD_AT, { dur: 0.6 }).face('think');
  col.at(W.checked + 0.1).lookAt([0.6, 1.7, 3.0], { dur: Infinity }).face('smug');

  const agent = cast.add('agent', makeStickman(AGENT), { at: [1.1, 0, -0.62], yaw: -0.85, face: 'stern' });
  const bill = freightBill();
  g.add(bill);
  agent.at(-10).hold(bill, { hand: 'R', grip: { pos: [0, 0.12, 0.03], rot: [0.2, 0, 0] }, carry: [0.25, -0.15, 0.7] });
  agent.at(-10).lookAt(col, { dur: Infinity });
  agent.at(SLAP_T - 0.36).putDown(bill, [0.55, TOP + 0.003, -0.5], { hand: 'R', rot: [-Math.PI / 2, 0, 0.25] });
  agent.at(SLAP_T + 0.4).handsOnHips().face('smug');
  agent.at(W.private - 0.1).says(0.9);

  // ---- effects: glints on the pressed brick, a puff of dust off the desk at the slap ----
  const stars = glint([{ at: () => brick.getWorldPosition(new THREE.Vector3()).sub(g.position).toArray(), size: 0.3, t0: W.fine + 0.1 }, { at: () => brick.getWorldPosition(new THREE.Vector3()).sub(g.position).toArray(), size: 0.22, t0: W.pressed + 0.25 }]);
  g.add(stars.g);
  const dust = puffs();
  g.add(dust.g);
  dust.burst(SLAP_T, [0.55, TOP + 0.03, -0.5], { count: 5, size: 0.18, color: '#efe2c8', life: 0.6, spread: 0.25, opacity: 0.4, seed: 4 });
  timed.push((t) => { stars.update(t); dust.update(t); });

  const shots = [
    // ONE flight: in on the brick in his hand, across to the sample box, back for the agent's bill, round to the notice
    { name: 'office: fine pressed bricks; private freight was expensive; parcel post', from: CUT.s3, to: CUT.s4, in: 'cut', mood: OFFICE_MOOD, shadow: 8,
      T: [CUT.s3, W.pressed + 0.2, W.salt + 0.3, W.newFront + 0.2, W.expensive, W.checked, CUT.s4],
      pos: [[0.35, 1.7, 5.2], [0.35, 1.68, 4.8], [0.35, 1.66, 4.5], [0.35, 1.64, 4.2], [0.35, 1.62, 3.95], [0.35, 1.6, 3.7], [0.35, 1.6, 3.6]],
      look: [[0.35, 1.2, -0.9], [0.35, 1.2, -0.9], [0.3, 1.2, -0.9], [0.3, 1.22, -0.95], [0.3, 1.22, -0.95], [0.3, 1.25, -1.0], [0.3, 1.25, -1.0]],
      fov: [48, 48, 47, 46, 46, 45, 45], focus: [6.1, 5.7, 5.4, 5.1, 4.9, 4.7, 4.6], K: [70, 70, 70, 70, 70, 70, 70], pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['SALT LAKE CITY', { at: [-0.5, TOP + 0.42, -0.42], from: W.salt, to: W.newFront - 0.1, size: 0.05 }],
    ['EXPENSIVE', { at: [0.55, TOP + 0.4, -0.5], from: W.expensive, to: W.then - 0.05, icon: 'x', rim: '#ff6b5a', size: 0.055 }],
    ['PARCEL POST', { at: () => card.getWorldPosition(new THREE.Vector3()).sub(g.position).add(new THREE.Vector3(0.5, 0.62, 0.2)).toArray(), from: W.parcel, to: CUT.s4 - 0.05, icon: 'tick', size: 0.055 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
    events: () => cast.events(),
  };
}
