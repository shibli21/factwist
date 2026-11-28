// 014 place: the bridge company's office, 1883 to 1884 (dramatised: the office, the official and the cards are
// invented; the offer, the refusal and the later yes are sourced). ONE flight (CUT.s4 to s5):
//   Barnum sweeps in and points at his Jumbo poster; the official shakes his head and holds up NO, then laughs
//   ("a circus stunt, on a bridge?"); the calendar flips from 1883 to 1884; the official turns the card to YES
// Local space: floor y = 0, back wall (with the window and the bridge outside) at z = -2.6, side walls at x = -3.2
// and +3.2; the fourth wall is missing and the camera stands at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeBrooklynBridge } from '../bridge.js';
import { BARNUM, OFFICIAL, posterTex, HEAVY } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

export const OFFICE = {
  ...MOOD.ROOM, sunDir: dir(28, 48), sun: '#ffdcb0', sunI: 2.4,
  top: '#9a7a5c', hor: '#ecd2a8', gnd: '#5c4636', glow: 0.8, disc: 0, envI: 0.9,
  haze: '#d6b48c', hazeD: 0.012, charTint: '#fff4de', charShadow: [0.8, 0.76, 0.8], bloom: 0.55, exposure: 1.05, sat: 1.1,
};
const X0 = -3.2, X1 = 3.2, ZB = -2.6, H = 3.6, WT = 0.24;
const WIN = { x: -0.4, w: 1.9, sill: 0.95, top: 3.1, blind: 2.6 };
const DESK = { x: 0, z: -0.95, w: 1.9, d: 1.0, h: 0.85 };
const CAL = [1.2, 1.85, ZB + 0.03];   // on the wall just right of the official's head: one push reaches both
const FLIP = [W.yearLater, W.yearLater + 0.45]; // the 1883 page flips over
const TURN = [W.yes - 0.5, W.yes - 0.2];              // the card turns from NO to YES
const INKC = '#2a2430';

const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });
function wainscot(len, hgt = 1.0) {
  const g = new THREE.Group(), wd = F.wood('#70442a', 301), dk = F.wood('#5c3722', 302);
  g.add(M(new THREE.BoxGeometry(len, hgt, 0.03), wd, { at: [len / 2, hgt / 2, 0.015] }));
  g.add(M(rbox(len, 0.16, 0.05, 0.012, 1), dk, { at: [len / 2, 0.08, 0.035] }), M(rbox(len, 0.06, 0.07, 0.014, 1), dk, { at: [len / 2, hgt, 0.035] }));
  const n = Math.max(1, Math.round(len / 0.62)), step = len / n;
  for (let i = 0; i <= n; i++) g.add(M(rbox(0.07, hgt - 0.24, 0.02, 0.006, 1), dk, { at: [Math.min(len - 0.035, Math.max(0.035, i * step)), hgt / 2 + 0.05, 0.04], cast: false }));
  return g;
}
function calendarPage(year) {
  return canvasTex(384, 520, (c, w, h) => {
    const r = rng(year);
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#a3322e'; c.fillRect(0, 0, w, 150);
    c.fillStyle = '#f6efdc'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `118px ${HEAVY}`; c.fillText(String(year), w / 2, 82);
    for (let m = 0; m < 12; m++) {
      const x0 = 26 + (m % 3) * 114, y0 = 176 + Math.floor(m / 3) * 86;
      c.fillStyle = '#a3322e'; c.fillRect(x0, y0, 104, 9);
      c.fillStyle = INKC;
      const off = Math.floor(r() * 7);
      for (let d = 0; d < 30; d++) { const k = d + off; c.fillRect(x0 + 3 + (k % 7) * 14.4, y0 + 17 + Math.floor(k / 7) * 12, 8, 6); }
    }
  });
}
function bridgeDrawing(c, w, h) {
  c.fillStyle = '#e9efe9'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(40,70,120,0.18)'; c.lineWidth = 1;
  for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.strokeStyle = '#27407a'; c.lineWidth = 3;
  const deck = h * 0.62;
  c.beginPath(); c.moveTo(10, deck); c.lineTo(w - 10, deck); c.stroke();
  for (const tx of [w * 0.25, w * 0.75]) { c.strokeRect(tx - 14, h * 0.2, 28, h * 0.68); c.beginPath(); c.moveTo(tx - 8, deck); c.lineTo(tx - 8, h * 0.36); c.lineTo(tx, h * 0.3); c.lineTo(tx + 8, h * 0.36); c.lineTo(tx + 8, deck); c.stroke(); }
  c.beginPath(); c.moveTo(10, deck - 4); c.quadraticCurveTo(w * 0.12, h * 0.3, w * 0.25, h * 0.2); c.quadraticCurveTo(w * 0.5, h * 0.95, w * 0.75, h * 0.2); c.quadraticCurveTo(w * 0.88, h * 0.3, w - 10, deck - 4); c.stroke();
  c.lineWidth = 1;
  for (let x = 20; x < w - 20; x += 9) { c.beginPath(); c.moveTo(x, deck); c.lineTo(x, deck - 30 * Math.abs(Math.sin(x / 40))); c.stroke(); }
  c.fillStyle = '#27407a'; c.font = `22px ${HEAVY}`; c.textAlign = 'center'; c.fillText('EAST RIVER BRIDGE', w / 2, h * 0.9);
}
function portrait(c, w, h) {
  c.fillStyle = '#5a4a3a'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#e8dcc4'; c.beginPath(); c.ellipse(w / 2, h * 0.42, w * 0.22, h * 0.2, 0, 0, TAU); c.fill();
  c.fillStyle = '#2a2026'; c.beginPath(); c.ellipse(w / 2, h * 0.92, w * 0.4, h * 0.3, 0, 0, TAU); c.fill();
  c.fillStyle = '#d9d2c8'; c.beginPath(); c.ellipse(w / 2, h * 0.56, w * 0.16, h * 0.1, 0, 0, Math.PI); c.fill();
  c.fillStyle = INKC; for (const dx of [-0.07, 0.07]) { c.beginPath(); c.arc(w * (0.5 + dx), h * 0.4, 4, 0, TAU); c.fill(); }
}
// the card the official holds up: NO on one face, YES on the other
function signCard() {
  const g = new THREE.Group();
  const face = (txt, bg) => signTex([txt], { w: 384, h: 256, bg, fg: '#fbf6ea', border: '#fbf6ea', font: HEAVY });
  g.add(M(rbox(0.46, 0.31, 0.012, 0.004), paint('#efe6cf', { roughness: 0.6 }), { cast: false }));
  g.add(M(new THREE.PlaneGeometry(0.44, 0.29), mapped(face('NO', '#b8323a'), 0.6), { at: [0, 0, 0.007], cast: false }));
  g.add(M(new THREE.PlaneGeometry(0.44, 0.29), mapped(face('YES', '#2f8a4e'), 0.6), { at: [0, 0, -0.007], rot: [0, Math.PI, 0], cast: false }));
  return g;
}

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  const plaster = matte('#b5a98e', 0.92), trim = F.wood('#5c3722', 304);
  // ---- floor and walls ----
  const fl = F.parquetTex('#a2683a', 7).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(4, 4); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(7, 7), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.14 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0.9], cast: false }));
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0 - WT, wx0, 0, H, ZB - WT, ZB, plaster), box(wx1, X1 + WT, 0, H, ZB - WT, ZB, plaster));
  g.add(box(wx0, wx1, 0, WIN.sill, ZB - WT, ZB, plaster), box(wx0, wx1, WIN.top, H, ZB - WT, ZB, plaster));
  g.add(box(X0 - WT, X0, 0, H, ZB - WT, 4.4, plaster), box(X1, X1 + WT, 0, H, ZB - WT, 4.4, plaster));
  for (const [x, z, ry, len] of [[X0, ZB, 0, wx0 - 0.1 - X0], [wx1 + 0.1, ZB, 0, X1 - wx1 - 0.1], [X0, 4.4, Math.PI / 2, 4.4 - ZB], [X1, ZB, -Math.PI / 2, 4.4 - ZB]]) g.add(at(wainscot(len), x, 0, z, ry));
  for (const y of [2.75, H - 0.08]) { g.add(box(X0, X1, y - 0.04, y + 0.04, ZB, ZB + 0.04, trim, { cast: false })); for (const x of [X0, X1 - 0.04]) g.add(box(x, x + 0.04, y - 0.04, y + 0.04, ZB, 4.4, trim, { cast: false })); }
  // ---- the window and the bridge outside it ----
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: WIN.blind, wall: WT });
  win.position.set(WIN.x, 0, ZB);
  g.add(win);
  const city = F.cityBackdrop({ seed: 14, near: -70, far: -140 });
  city.position.set(WIN.x, 0, ZB - WT);
  g.add(city);
  const view = makeBrooklynBridge({ seed: 2, flags: true });
  view.g.scale.setScalar(0.11);
  view.g.position.set(WIN.x + 110 * 0.11 + 0.6, -0.2, -38);
  view.g.rotation.y = -0.25;
  g.add(view.g);
  // ---- the desk and what is on it ----
  const desk = F.desk({ w: DESK.w, d: DESK.d, h: DESK.h });
  desk.position.set(DESK.x, 0, DESK.z);
  g.add(desk);
  const onDesk = (o, x, z, ry = 0) => { o.position.set(DESK.x + x, DESK.h, DESK.z + z); o.rotation.y = ry; g.add(o); return o; };
  onDesk(F.inkwell(), 0.45, -0.1, -0.3);
  onDesk(F.fountainPen(), 0.3, 0.12, 0.6);
  onDesk(F.paperStack({ w: 0.3, d: 0.4, h: 0.12, seed: 8 }), -0.6, -0.05, 0.15);
  onDesk(F.paperStack({ w: 0.34, d: 0.44, h: 0.04, seed: 9 }), 0.05, 0.12, -0.08);
  onDesk(F.tray('IN', 5), 0.68, -0.25, -0.1);
  // an oil lamp: brass foot, glass font, a glowing chimney
  const lamp = G(M(lathe([[0, 0], [0.09, 0], [0.1, 0.02], [0.04, 0.06], [0.035, 0.14], [0.08, 0.2], [0.085, 0.26], [0.03, 0.3], [0, 0.3]], 20), brass(0.22)));
  lamp.add(M(lathe([[0.03, 0], [0.05, 0.05], [0.045, 0.16], [0.03, 0.22], [0.032, 0.26]], 16), glow('#ffd79a', 2.2), { at: [0, 0.3, 0], cast: false }));
  onDesk(lamp, -0.72, -0.3);
  // a rolled plan of the bridge
  onDesk(G(M(cyl(0.04, 0.6, 14), matte('#e2ddcf', 0.8), { rot: [0, 0, Math.PI / 2] }), M(cyl(0.041, 0.04, 14), matte('#27407a', 0.7), { at: [0.12, 0, 0], rot: [0, 0, Math.PI / 2] })), -0.25, 0.3, 0.2).position.y += 0.04;
  const chair = F.swivelChair({ seat: 0.55 });
  chair.position.set(DESK.x, 0, DESK.z - 0.85);
  g.add(chair);
  const visitor = F.sideChair({ seat: 0.5 });
  visitor.position.set(-1.9, 0, 0.3);
  visitor.rotation.y = 0.9;
  g.add(visitor);
  // ---- the room: bookcase, filing cabinets, clock, pictures, coat stand, rug, globe, waste basket ----
  const bc = F.bookcase({ w: 1.5, h: 2.3, seed: 4 });
  bc.position.set(X1 - 0.2, 0, -1.4); bc.rotation.y = -Math.PI / 2; g.add(bc);
  const fc = F.filingCabinet({ w: 0.55, h: 1.35, color: '#4f5f52', seed: 6 });
  fc.position.set(X0 + 0.4, 0, ZB + 0.38); g.add(fc);
  const fc2 = F.filingCabinet({ w: 0.55, h: 1.35, color: '#4f5f52', seed: 7 });
  fc2.position.set(X0 + 0.98, 0, ZB + 0.38); g.add(fc2);
  const clock = F.wallClock(0.22); clock.position.set(1.15, 2.45, ZB + 0.02); g.add(clock);
  const plan = F.framed(1.0, 0.62, bridgeDrawing, { seed: 2 }); plan.position.set(2.45, 1.75, ZB + 0.01); g.add(plan);
  const port = F.framed(0.42, 0.56, portrait, { gilt: true, seed: 3 }); port.position.set(X0 + 0.02, 1.85, -0.9); port.rotation.y = Math.PI / 2; g.add(port);
  const cs = F.coatStand({ coat: '#3d4a66', scarf: '#a3322e', hat: '#2a2622' }); cs.position.set(X0 + 0.5, 0, 1.4); g.add(cs);
  const rg = F.rug(3.2, 2.2, { seed: 5 }); rg.position.set(0.2, 0.003, 0.2); g.add(rg);
  const tbl = F.smallTable({ w: 0.8, d: 0.5 }); tbl.position.set(X1 - 0.55, 0, 0.9); tbl.rotation.y = -Math.PI / 2; g.add(tbl);
  const gl = F.globe({ r: 0.2 }); gl.position.set(X1 - 0.55, 0.7, 0.9); g.add(gl);
  const wb = F.wasteBasket({}); wb.position.set(0.95, 0, -0.35); g.add(wb);
  const plate = M(new THREE.PlaneGeometry(0.9, 0.26), mapped(signTex(['BRIDGE TRUSTEES'], { w: 512, h: 148, bg: '#2a2026', fg: '#f2c86a', border: '#f2c86a', font: HEAVY }), 0.5), { at: [-2.3, 2.45, ZB + 0.02], cast: false });
  g.add(plate);
  // ---- the calendar: 1884 under, 1883 on top on a hinge at its top edge ----
  const calW = 0.5, calH = 0.68;
  g.add(M(new THREE.PlaneGeometry(calW, calH), mapped(calendarPage(1884), 0.8), { at: [CAL[0], CAL[1], CAL[2]], cast: false }));
  const hinge = new THREE.Group();
  hinge.position.set(CAL[0], CAL[1] + calH / 2, CAL[2] + 0.006);
  g.add(hinge);
  const page = M(new THREE.PlaneGeometry(calW, calH), new THREE.MeshStandardMaterial({ map: calendarPage(1883), roughness: 0.8, side: THREE.DoubleSide }), { at: [0, -calH / 2, 0], cast: false });
  hinge.add(page);
  g.add(M(cyl(0.012, calW + 0.04, 8), brass(0.3), { at: [CAL[0], CAL[1] + calH / 2 + 0.01, CAL[2] + 0.01], rot: [0, 0, Math.PI / 2] }));
  timed.push((t) => { const k = smooth((t - FLIP[0]) / (FLIP[1] - FLIP[0])); hinge.rotation.x = -k * Math.PI * 0.94; page.visible = k < 0.999; });
  // ---- Barnum's poster on an easel ----
  const ea = F.easel({ w: 1.0, h: 1.3, bottom: 0.55 });
  ea.position.set(-0.55, 0, -0.05); ea.rotation.y = 0.4; g.add(ea);
  const poster = F.card(posterTex('JUMBO', 'THE GIANT OF ELEPHANTS'), 0.86, 1.2, { rough: 0.7 });
  const pg = new THREE.Group();
  pg.position.set(-0.55, 0, -0.05); pg.rotation.y = 0.4; g.add(pg);
  const ptilt = new THREE.Group(); ptilt.rotation.x = -0.12; pg.add(ptilt);
  poster.position.set(0, 0.55 + 0.62, 0.03); ptilt.add(poster);

  // ---- the people ----
  const cast = makeCast(g);
  const off = cast.add('official', makeStickman(OFFICIAL), { at: [DESK.x, 0, DESK.z - 0.82], yaw: 0, face: 'stern' });
  off.at(-1).sit({ seat: 0.55, lean: 0.06 });
  const barnum = cast.add('barnum', makeStickman(BARNUM), { at: [1.3, 0, -0.5], yaw: -0.45, face: 'happy' });
  const POSTER_AT = [-0.5, 1.35, 0.05];
  barnum.at(CUT.s4).lookAt([1.45, 1.5, 2.6], { dur: 1.1 });
  barnum.at(W.showman - 0.05).wave({ hand: 'L', dur: 1.0 });
  barnum.at(W.offered - 0.15).point(POSTER_AT, { hand: 'R', hold: 1.7 }).lookAt(POSTER_AT, { dur: 1.0 }).face('smug');
  barnum.at(W.offered - 0.1).says(2.3);
  barnum.at(W.star + 0.4).lookAt(off, { dur: 10 });
  barnum.at(W.turned + 0.1).face('worried');
  barnum.at(W.stunt).face('deadpan');
  barnum.at(W.yes - 0.2).cheer(1.2);
  off.at(CUT.s4).lookAt(barnum, { dur: 1.4 }).face('calm');
  off.at(W.offered + 0.3).lookAt(POSTER_AT, { dur: 1.2 }).face('stern');
  off.at(W.turned - 0.25).shakeHead(3);
  // the card: lifted from the desk, held up toward Barnum (NO), lowered; held up again and turned (YES)
  const sign = signCard();
  sign.position.set(DESK.x + 0.3, DESK.h + 0.006, DESK.z + 0.05);
  sign.rotation.set(-Math.PI / 2, 0, 0.3);
  g.add(sign);
  const qInv = new THREE.Quaternion(), qW = new THREE.Quaternion(), eW = new THREE.Euler();
  cast.attach(sign, W.turned - 0.3, off.actor.sockets.handR, {
    pos: [0, 0.2, 0.02],
    spin(prop, lt, t) {
      // face the room (+z), a little toward Barnum, turned over between TURN[0] and TURN[1]
      prop.parent.updateWorldMatrix(true, false);
      prop.parent.getWorldQuaternion(qInv).invert();
      eW.set(-0.08, 0.3 + Math.PI * smooth((t - TURN[0]) / (TURN[1] - TURN[0])), 0);
      qW.setFromEuler(eW);
      prop.quaternion.copy(qInv).multiply(qW);
    },
  });
  off.at(W.turned - 0.3).point([1.05, 1.5, -1.05], { hand: 'R', hold: 2.0 });
  off.at(W.circus - 0.2).laugh(1.3);
  off.at(W.circus - 0.1).says(1.2);
  
  off.at(W.yearLater - 0.3).lookAt(CAL, { dur: 0.9 });
  off.at(TURN[0] - 0.35).point([1.05, 1.5, -1.05], { hand: 'R', hold: 1.4 }).lookAt(barnum, { dur: 2 }).face('happy');
  off.at(W.yes).nod(2);
  off.at(W.yes - 0.3).says(0.6);

  // ---- camera: ONE flight ----
  const shots = [{
    name: 'office: Barnum offers Jumbo, NO, a circus stunt on a bridge?, the calendar turns, YES', from: CUT.s4, to: CUT.s5, in: 'cut', mood: OFFICE, shadow: 6, hazeD: 0.012,
    T: [CUT.s4, W.offered - 0.1, W.star + 0.4, W.turned - 0.1, W.onABridge, W.yearLater - 0.25, W.yearLater + 0.3, W.yes - 0.45, CUT.s5],
    pos: [[1.45, 1.5, 2.6], [0.9, 1.55, 4.6], [0.8, 1.5, 4.0], [0.35, 1.45, 2.4], [0.15, 1.4, 2.15], [0.5, 1.5, 1.9], [0.6, 1.55, 1.8], [0.8, 1.55, 3.0], [0.9, 1.55, 3.2]],
    look: [[1.2, 1.4, -0.4], [0.85, 1.25, -0.5], [0.8, 1.25, -0.6], [0.15, 1.35, -1.5], [0.0, 1.3, -1.6], [0.5, 1.65, -2.5], [0.65, 1.7, -2.6], [0.6, 1.5, -1.0], [0.6, 1.45, -0.9]],
    fov: [36, 42, 42, 36, 36, 48, 50, 48, 48], focus: [2.4, 5.2, 4.6, 3.9, 3.8, 4.1, 4.1, 3.4, 3.5], K: 80, band: 0.05,
  }];
  const labels = [
    ['P. T. BARNUM', { at: () => { const p = barnum.rootAt(W.showman); return [p.x, 2.35, p.z]; }, from: W.barnum - 0.1, to: W.offered + 0.4, size: 0.055, rim: '#ffd27a' }],
    ['NO', { at: [-0.35, 2.15, -1.0], from: W.turned + 0.1, to: W.onABridge, size: 0.07, icon: 'x', rim: '#ff6b5a' }],
    ['YES', { at: [-0.35, 2.15, -1.0], from: TURN[1] + 0.05, to: CUT.s5 - 0.02, size: 0.07, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      view.update(t);
      cast.update(t);
    },
  };
}
