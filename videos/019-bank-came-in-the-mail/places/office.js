// 019 v2 place: Coltharp's OFFICE at the old bank, 1916, a warm amber Ricks room (MOOD.R_ROOM): teal paper, the
// bank's green safe, a desk with a sample box of pressed brick from Salt Lake City, the framed drawing of the new front.
// Two visits:
//   office  (CUT.office)   the 1916 calendar ("1916"), across to Coltharp at his desk ("Coltharp"), in on the glossy
//                          pressed brick in his hand ("pressed"), round to the drawing of the new front ("bank of Vernal")
//   office2 (CUT.office2)  the freight agent slaps down his bill ("freight"); down to two piles of coins on the desk,
//                          the FREIGHT pile growing past twice the PARCEL POST one ("twice", "mail"); up to Coltharp
//                          holding up the parcel-post rate card, smug ("mailed")
// Local space: floor y = 0, back wall z = -2.6, side walls x = -3.2 and 3.2, open toward +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, plankTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint, puffs } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { room, streetView, poster, pressedBrick, COLTHARP_IN, AGENT, PRESSED, STONE, POSTAL, HEAVY, clamp01 } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const OFFICE = sunAt(MOOD.R_ROOM, 25, 48);
const ZB = -2.6, X1 = 3.2;
const DESK = { x: 0, z: -0.7, h: 0.72 }; // (low: the stickman's seated shoulder is at about 0.83 m)
const TOP = DESK.h;
const SEAT = 0.45;
export const SLAP_T = W.freight; // the bill hits the desk (a sound is placed here)
const CAL = [-2.0, 1.95, ZB + 0.01], DRAW = [1.35, 1.95, ZB + 0.01];
const CARD_Z = -0.33, COIN_F = [0.24, TOP, CARD_Z - 0.045], COIN_P = [-0.24, TOP, CARD_Z - 0.045]; // the two piles of coins, at the back of their cards (the words in front stay clear)
const COL2 = [-0.45, 0, -2.02]; // (office2: Coltharp stands at the window, reading the parcel-post rate card)

function safe() {
  const g = new THREE.Group(), body = paint('#1f8a5a', { roughness: 0.25 });
  g.add(M(rbox(1.0, 1.35, 0.85, 0.05), body, { at: [0, 0.78, 0] }));
  g.add(M(rbox(0.82, 1.08, 0.04, 0.02), paint('#18704a', { roughness: 0.2 }), { at: [0, 0.8, 0.43] }));
  const gold = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#18704a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd23a'; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#ffd23a'; c.font = `30px ${HEAVY}`; c.textAlign = 'center'; c.fillText('BANK OF', w / 2, 52); c.fillText('VERNAL', w / 2, 92); });
  g.add(M(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshStandardMaterial({ map: gold, roughness: 0.4 }), { at: [0, 1.15, 0.455], cast: false }));
  g.add(M(cyl(0.11, 0.05, 28), brass(0.15), { at: [-0.12, 0.72, 0.47], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.TorusGeometry(0.1, 0.018, 8, 20), brass(0.15), { at: [0.22, 0.72, 0.47] }));
  for (let i = 0; i < 3; i++) g.add(M(cyl(0.012, 0.18, 8), brass(0.2), { at: [0.22, 0.72, 0.47], rot: [0, 0, (i * Math.PI) / 3] }));
  for (const [x, z] of [[-0.42, -0.35], [0.42, -0.35], [-0.42, 0.35], [0.42, 0.35]]) g.add(M(cyl(0.06, 0.1, 12), iron(), { at: [x, 0.05, z] }));
  return g;
}
function sampleBox() {
  const g = new THREE.Group(), wd = mapped(plankTex('#e0aa62', 31, 3), 0.75);
  g.add(M(rbox(0.72, 0.03, 0.36, 0.008), wd, { at: [0, 0.015, 0] }));
  for (const s of [-1, 1]) { g.add(M(rbox(0.72, 0.14, 0.025, 0.006), wd, { at: [0, 0.07, s * 0.168] })); g.add(M(rbox(0.025, 0.14, 0.36, 0.006), wd, { at: [s * 0.348, 0.07, 0] })); }
  for (let i = 0; i < 2; i++) g.add(M(rbox(0.3, 0.1, 0.14, 0.012), paint(PRESSED, { roughness: 0.3 }), { at: [-0.16 + i * 0.32, 0.08, -0.03], rot: [0, (i - 0.5) * 0.1, 0] }));
  const lab = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#fff4dc'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8302a'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#c8302a'; c.font = `34px ${HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SALT LAKE PRESSED BRICK CO.', w / 2, h / 2 + 2); });
  g.add(M(new THREE.PlaneGeometry(0.66, 0.12), new THREE.MeshStandardMaterial({ map: lab, roughness: 0.7 }), { at: [0, 0.075, 0.182], cast: false }));
  return g;
}
// the architect's drawing of the new front, as it will be built
function elevation(c, w, h) {
  c.fillStyle = '#f4efe0'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(40,80,160,0.18)'; c.lineWidth = 1;
  for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  const X = (u) => w * 0.14 + u * w * 0.72, Y = (v) => h * 0.88 - v * h * 0.66;
  c.fillStyle = PRESSED; c.fillRect(X(0), Y(1), X(1) - X(0), Y(0) - Y(1));
  c.strokeStyle = 'rgba(80,20,20,0.35)'; c.lineWidth = 1;
  for (let v = 0; v < 1; v += 0.025) { c.beginPath(); c.moveTo(X(0), Y(v)); c.lineTo(X(1), Y(v)); c.stroke(); }
  c.fillStyle = STONE;
  c.fillRect(X(-0.03), Y(0.47), X(1.06) - X(-0.03), 6); c.fillRect(X(-0.05), Y(0.92), X(1.1) - X(-0.05), 10);
  c.fillRect(X(0.1), Y(0.86), X(0.9) - X(0.1), 18);
  c.fillStyle = '#2a3a6a';
  for (const u of [0.12, 0.72]) c.fillRect(X(u), Y(0.4), w * 0.72 * 0.16, h * 0.66 * 0.28);
  c.fillRect(X(0.42), Y(0.36), w * 0.72 * 0.16, h * 0.66 * 0.36);
  for (const u of [0.15, 0.43, 0.71]) c.fillRect(X(u), Y(0.78), w * 0.72 * 0.12, h * 0.66 * 0.22);
  c.fillStyle = '#1e2a6e'; c.font = `30px ${HEAVY}`; c.textAlign = 'center'; c.fillText('BANK OF VERNAL', w / 2, h * 0.1 + 8);
  c.font = `18px ${HEAVY}`; c.fillText('THE NEW FRONT  ·  PRESSED BRICK', w / 2, h * 0.17 + 8);
}
function rateCard() {
  const tex = canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#fff4dc'; c.fillRect(0, 0, w, h);
    c.strokeStyle = POSTAL; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = POSTAL; c.font = `44px ${HEAVY}`; c.textAlign = 'center'; c.fillText('PARCEL', w / 2, 70); c.fillText('POST', w / 2, 118);
    c.fillStyle = '#2a2430'; c.font = `18px ${HEAVY}`; c.fillText('RATES BY ZONE', w / 2, 158);
    for (let i = 0; i < 6; i++) { c.fillRect(34, 182 + i * 22, 90, 8); c.fillRect(150, 182 + i * 22, 70, 8); }
  });
  const edge = matte('#fff4dc');
  return ink(M(rbox(0.26, 0.34, 0.006, 0.002, 1), [edge, edge, edge, edge, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }), edge]), 0.006);
}
function freightBill() {
  const tex = canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#fff4dc'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c8302a'; c.font = `30px ${HEAVY}`; c.textAlign = 'center'; c.fillText('FREIGHT BILL', w / 2, 40);
    c.fillStyle = '#2a2430'; c.font = `16px ${HEAVY}`; c.fillText('SALT LAKE CITY TO VERNAL', w / 2, 70);
    c.strokeStyle = 'rgba(40,36,48,0.6)'; c.lineWidth = 2;
    for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(20, 100 + i * 26); c.lineTo(w - 70, 100 + i * 26); c.stroke(); c.fillRect(w - 60, 92 + i * 26, 40, 8); }
    c.fillStyle = '#c8302a'; c.font = `44px ${HEAVY}`; c.fillText('$ $ $', w / 2, 310);
    c.strokeStyle = '#c8302a'; c.lineWidth = 4; c.strokeRect(30, 272, w - 60, 54);
  });
  const m = M(new THREE.PlaneGeometry(0.26, 0.34), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }), { cast: true });
  m.geometry = m.geometry.clone();
  return m;
}
// a card laid on the desk, lettered, that a pile of coins stands on
function pileCard(text, color) {
  const tex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#fff4dc'; c.fillRect(0, 0, w, h); c.strokeStyle = color; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = color; c.font = `${text.length > 8 ? 32 : 40}px ${HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h * 0.76, w * 0.84); });
  return F.card(tex, 0.4, 0.2, { flat: true, rough: 0.7 });
}

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  g.add(room({ X0: -3.2, X1, ZB, ZF: 6, H: 3.4, paper: '#2a8f7e', stripe: '#36a08c', dado: '#8a2a2a', floor: '#b4783e', seed: 3 }));
  // the window with the street behind, the radiator under it
  const view = streetView(1.9, 2.3);
  view.position.set(-0.4, 2.0, ZB + 0.02);
  g.add(view);
  const win = F.sashWindow({ w: 1.7, sill: 0.95, top: 2.95, blind: 2.6, wall: 0.24, color: '#fff4dc', curtain: '#c8302a' });
  win.position.set(-0.4, 0, ZB + 0.25);
  g.add(win);
  g.add(at(F.radiator({ w: 1.2, color: '#ffd23a' }), -0.4, 0, ZB + 0.18));
  // left: the safe, the clock and the big 1916 calendar; right: the drawing of the new front and the coat stand
  g.add(at(safe(), -2.35, 0, ZB + 0.55, 0.15));
  const clock = F.wallClock(0.22);
  clock.position.set(-2.95 + 0.0, 2.75, ZB + 0.01);
  g.add(clock);
  const cal = F.framed(0.62, 0.8, (c, w, h) => { c.fillStyle = '#fff4dc'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8302a'; c.fillRect(0, 0, w, h * 0.12); c.fillStyle = '#fff4dc'; c.font = `${h * 0.062}px ${HEAVY}`; c.textAlign = 'center'; c.fillText('VERNAL MERCANTILE', w / 2, h * 0.088, w * 0.9); c.fillStyle = '#c8302a'; c.font = `${h * 0.22}px ${HEAVY}`; c.fillText('1916', w / 2, h * 0.38); c.fillStyle = '#1e2a6e'; c.font = `${h * 0.07}px ${HEAVY}`; c.fillText('MAY', w / 2, h * 0.48); for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { c.fillStyle = k === 0 ? '#c8302a' : '#2a2430'; c.fillRect(w * 0.1 + k * w * 0.115, h * 0.55 + r * h * 0.085, w * 0.07, h * 0.05); } }, { seed: 2, frame: '#c8902a' });
  cal.position.set(...CAL);
  g.add(cal);
  const draw = F.framed(1.0, 0.8, elevation, { gilt: true, seed: 4 });
  draw.position.set(...DRAW);
  g.add(draw);
  g.add(at(F.coatStand({ coat: '#5a3a26', scarf: '#ffd23a', hat: '#5a3a26' }), 2.6, 0, ZB + 0.45));
  // the right wall: a bookcase of ledgers, the filing cabinet; on the back wall, the parcel-post notice
  const bc = F.bookcase({ w: 1.5, h: 2.3, seed: 4 });
  at(bc, 3.0, 0, 0.5, -Math.PI / 2);
  g.add(bc);
  g.add(at(F.filingCabinet({ color: '#2a6fd0', seed: 3 }), 2.86, 0, -1.6, -Math.PI / 2));
  const notice = poster([['PARCEL', 0.2, POSTAL], ['POST', 0.2, POSTAL], ['SEND IT BY MAIL', 0.075], ['UP TO 50 POUNDS', 0.075, '#c8302a']], { w: 0.7, h: 0.95 });
  notice.position.set(0.15 + 0.0, 2.15, ZB + 0.012);
  notice.position.x = 0.75;
  g.add(notice);
  // rug, desk, chairs and what is on the desk
  const rg = F.rug(3.2, 2.2, { seed: 5, field: '#c8302a', border: '#1e2a6e', cream: '#ffd23a' });
  rg.position.set(0, 0.004, -0.7);
  g.add(rg);
  const desk = F.desk({ w: 1.9, d: 1.0, h: DESK.h, seed: 5, leather: '#1f8a5a' });
  at(desk, DESK.x, 0, DESK.z);
  g.add(desk);
  g.add(at(F.swivelChair({ seat: SEAT, pad: '#c8302a' }), 0, 0, -1.5));
  g.add(at(F.sideChair({ pad: '#2a6fd0' }), -1.75, 0, 0.5, 2.3));
  g.add(at(F.wasteBasket({ seed: 2, color: '#2a6fd0' }), -1.3, 0, -1.2));
  g.add(at(sampleBox(), -0.55, TOP, -0.98, 0.1));
  g.add(at(F.bankersLamp({ lit: true }), 0.7, TOP, -1.0, -0.3));
  g.add(at(F.inkwell(), 0.32, TOP, -1.05, 0.1), at(F.telephone(), -0.8, TOP, -0.55, 0.5));
  g.add(at(F.paperStack({ seed: 3 }), 0.72, TOP, -0.52, -0.2));
  const plate = F.labelTex([{ t: 'W. H. COLTHARP', size: 0.34, color: '#2a1a10' }, { t: 'DIRECTOR', size: 0.22, color: '#2a1a10' }], { w: 512, h: 128, bg: '#f2b24a', fg: '#2a1a10' });
  const nameplate = G(M(rbox(0.5, 0.11, 0.05, 0.01), F.wood(F.WALNUT, 8), { at: [0, 0.055, 0] }), M(new THREE.PlaneGeometry(0.46, 0.09), new THREE.MeshStandardMaterial({ map: plate, roughness: 0.25, metalness: 0.6 }), { at: [0, 0.07, 0.027], rot: [-0.3, 0, 0], cast: false }));
  at(nameplate, 0.05, TOP, -0.95, 0); // (at the back, before him; the front of the desk is for the coins)
  g.add(nameplate);
  // the two coin piles on their cards: PARCEL POST stays low, FREIGHT grows past twice it on "twice"
  const cards = G(at(pileCard('FREIGHT', '#c8302a'), COIN_F[0], TOP + 0.002, CARD_Z), at(pileCard('PARCEL POST', POSTAL), COIN_P[0], TOP + 0.002, CARD_Z));
  g.add(cards);
  const COIN_H = 0.016, NF = 16, NP = 7, coinM = brass(0.18);
  const coinGeo = new THREE.CylinderGeometry(0.058, 0.058, COIN_H * 0.92, 24);
  const coins = new THREE.InstancedMesh(coinGeo, coinM, NF + NP);
  coins.castShadow = true;
  coins.frustumCulled = false;
  g.add(coins);
  const COIN_T = (i) => W.twice - 0.35 + (i - NP) * 0.055; // (the freight coins past the sixth drop in, one after another)
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const setCoins = (t) => {
    for (let i = 0; i < NP + NF; i++) {
      const freight = i >= NP, k = freight ? i - NP : i, base = freight ? COIN_F : COIN_P;
      let y = TOP + 0.004 + COIN_H * (k + 0.5);
      if (freight && k >= NP) {
        const u = (t - COIN_T(k)) / 0.16;
        if (u < 0) { coins.setMatrixAt(i, ZERO); continue; }
        y += 0.9 * (1 - clamp01(u)) ** 2;
      }
      _q.setFromAxisAngle(_p.set(0, 1, 0), k * 0.7);
      coins.setMatrixAt(i, _m.compose(_p.set(base[0] + Math.sin(k * 2.1) * 0.003, y, base[2] + Math.cos(k * 1.7) * 0.003), _q, _s));
    }
    coins.instanceMatrix.needsUpdate = true;
  };
  // a warm fill from the banker's lamp
  const pl = new THREE.PointLight('#ffc98c', 2.4, 4.5, 2);
  pl.position.set(0.7, TOP + 0.4, -0.9);
  g.add(pl);

  // ================= people =================
  const card = rateCard();
  card.position.set(-0.2, 0.975, -2.3); // (on the window sill until he takes it up, between the visits)
  card.rotation.set(-Math.PI / 2, 0, 0.3);
  g.add(card);
  const col = cast.add('coltharp', makeStickman(COLTHARP_IN), { at: [0, 0, -1.5], yaw: 0, face: 'happy' });
  const brick = pressedBrick();
  g.add(brick);
  col.at(-10).sit({ seat: SEAT });
  col.at(-10).hold(brick, { hand: 'R', grip: { pos: [0, 0, 0.06], rot: [0.2, 0.3, 0] }, carry: [0.12, 0.05, 0.8] });
  col.at(-10).lookAt(brick, { dur: Infinity });
  col.at(W.coltharp - 0.3).lookAt([0.3, 1.5, 2.2], { dur: 0.3 }).face('smug');
  col.at(W.fine).carry({ hand: 'R', carry: [0.4, 0.2, 0.88] }); // (raised to the light, beside his face)
  col.at(W.fine + 0.05).lookAt(brick, { dur: Infinity }).face('happy');
  col.at(W.bank2 - 0.4).lookAt([DRAW[0], DRAW[1], DRAW[2]], { dur: 0.5 }).face('smug');
  // (between the visits he sets the brick down by the lamp)
  col.at(CUT.map + 0.3).putDown(brick, [0.3, TOP + 0.05, -1.0], { hand: 'R', rot: [0, 0.4, 0], dur: 0.3 });
  col.at(CUT.office2 - 0.5).stand({ at: COL2, yaw: 1.6 }); // (turned toward the agent, listening)
  col.at(CUT.office2 - 0.5).hold(card, { hand: 'R', grip: { pos: [0, 0.1, 0.03], rot: [0, 0, 0] }, carry: [0.3, 0.1, 0.8] });
  col.at(CUT.office2 - 0.5).lookAt(card, { dur: Infinity }).face('think');
  col.at(W.so - 0.15).turnTo(0.1, { dur: 0.4 });
  col.at(W.so).carry({ hand: 'R', carry: [0.55, 0.0, 0.8] }); // (beside him, under his face)
  col.at(W.so + 0.1).lookAt([-0.3, 1.45, 1.3], { dur: 0.35 }).face('smug');
  const agent = cast.add('agent', makeStickman(AGENT), { at: [1.3, 0, -0.5], yaw: -0.6, face: 'smug' });
  const bill = freightBill();
  g.add(bill);
  agent.at(-10).hold(bill, { hand: 'R', grip: { pos: [0, 0.12, 0.03], rot: [0.2, 0, 0] }, carry: [0.3, 0.1, 0.72] });
  agent.at(-10).lookAt(col, { dur: Infinity });
  agent.at(W.private - 0.1).says(0.9);
  agent.at(SLAP_T - 0.3).putDown(bill, [0.72, TOP + 0.06, -0.72], { hand: 'R', rot: [-Math.PI / 2, 0, 0.25], dur: 0.3 });
  agent.at(SLAP_T + 0.45).handsOnHips();
  agent.at(W.twice).face('laugh');
  agent.at(W.mailed - 0.1).face('shock');

  // ---- effects: glints on the pressed brick, a puff off the desk at the slap ----
  const brickAt = () => brick.getWorldPosition(new THREE.Vector3()).sub(g.position).toArray();
  const LAMP_GLINT = '#ffc46a'; // (the banker's lamp caught in the glaze)
  const stars = glint([{ at: brickAt, size: 0.3, t0: W.fine + 0.1, color: LAMP_GLINT }, { at: brickAt, size: 0.26, t0: W.pressed + 0.25, color: LAMP_GLINT }, { at: brickAt, size: 0.2, t0: W.pressed + 0.6, color: LAMP_GLINT },{ at: [COIN_F[0], TOP + 0.2, COIN_F[2]], size: 0.22, t0: W.twice + 0.5 }]);
  g.add(stars.g);
  const dust = puffs();
  g.add(dust.g);
  dust.burst(SLAP_T, [0.72, TOP + 0.03, -0.72], { count: 5, size: 0.18, color: '#fff0d2', life: 0.6, spread: 0.25, opacity: 0.4, seed: 4 });
  timed.push((t) => {
    const second = t >= CUT.office2;
    agent.actor.g.visible = bill.visible = second;
    // the cards and coins are laid out between the visits (switched while the map is on screen, so nothing pops in a take)
    cards.visible = coins.visible = t >= (CUT.map + CUT.office2) / 2;
    setCoins(t);
    stars.update(t); dust.update(t);
  });

  const shots = [
    // 1916: on the calendar, across to Coltharp at his desk, in on the pressed brick, round to the drawing
    { name: 'office: in 1916 William Coltharp wanted fine pressed bricks for the bank of Vernal', from: CUT.office, to: CUT.map, in: 'dissolve', mood: OFFICE, shadow: 8,
      T: [CUT.office, W.y1916 + 0.12, W.coltharp + 0.1, W.pressed + 0.12, W.bank2 + 0.1, CUT.map],
      pos: [[-1.5, 1.79, 0.75], [-1.7, 1.86, -0.25], [0.35, 1.55, 2.4], [0.25, 1.42, 1.7], [0.75, 1.62, 0.95], [0.78, 1.62, 0.78]],
      look: [[-2.0, 1.9, ZB], [-2.0, 1.92, ZB], [0.0, 1.0, -1.3], [0.06, 1.1, -1.15], [1.32, 1.9, ZB], [1.33, 1.9, ZB]],
      fov: [42, 40, 44, 44, 42, 42], focus: [3.1, 2.4, 3.7, 2.85, 3.6, 3.4], K: [70, 90, 60, 90, 70, 70], band: 0.05, pace: 'push', drift: 0.04 },
    // FREIGHT: the agent slaps his bill down ("freight"), down to the coins, FREIGHT growing ("twice"), across to the
    // low PARCEL POST pile ("mail"), up to Coltharp holding up the rate card ("mailed")
    { name: 'office: private freight cost over twice as much as the mail; so he mailed the bricks', from: CUT.office2, to: CUT.counter, in: 'dissolve', mood: OFFICE, shadow: 8,
      T: [CUT.office2, W.freight + 0.1, W.twice + 0.15, W.mail2 + 0.1, W.mailed + 0.1, CUT.counter],
      pos: [[1.75, 1.75, 3.4], [0.9, 1.75, 2.45], [0.0, 1.78, 1.25], [-0.12, 1.74, 1.2], [-0.3, 1.5, 1.5], [-0.3, 1.5, 1.35]],
      look: [[0.95, 1.1, -0.55], [0.72, 0.85, -0.7], [0.0, 0.8, -0.33], [-0.2, 0.8, -0.33], [-0.45, 1.2, -2.0], [-0.45, 1.2, -2.0]], // (the coins from above, the people off to the sides and out of the frame)
      fov: [46, 44, 46, 46, 46, 46], focus: [4.1, 3.4, 1.9, 1.85, 3.5, 3.4], K: [60, 80, 110, 110, 70, 70], band: 0.05, pace: 'push', drift: 0.04 },
  ];
  return {
    g, cast, shots,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
    events: () => cast.events(),
  };
}
