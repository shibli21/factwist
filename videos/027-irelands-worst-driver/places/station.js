// 027 place: the police station office, 2007. Lino floor, pale green walls, two sash windows onto the town, a
// corkboard with a map of Ireland whose strings lead to slips with different addresses, filing cabinets, a door to
// the traffic division. Three flights:
//   flight 4 (CUT.s4)  the officer types; record after record reads PRAWO JAZDY; the printer feeds the pile
//   flight 6 (CUT.s6)  he flicks through the records ("Here he is again. And here."); the strings on the board lead
//                      everywhere; an officer from the traffic division comes in with a slip; he looks at the pile
//   flight 7 (CUT.s7)  June (a time jump, so the same room again after a flash): the internal note on the window desk,
//                      the licence card, and a slip put down beside it: the same two words
// Local space: floor y = 0, back wall at z = -3.2, side walls at x = -4.2 and +4.2; the fourth wall is missing and
// every camera stands at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease, back } from '@kit/actor';
import { computer, printer, slipTex, slip, licenceTex, licenceCard, typedTex, calendarTex, ticketBook, islandShape, geo, TOWNS, ADDRS, OFFENCES, FONT } from '../props.js';
import { DESKCOP, TRAFFIC } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const between = (t, a, b) => t >= a && t < b;

// light: the sun comes in from the open front, a little from the right, so faces toward +z are lit
const ROOM = { ...MOOD.ROOM, sunDir: dir(28, 38), sun: '#fff0d8', sunI: 2.3, top: '#a8b0a8', hor: '#efe2c8', gnd: '#6a6458', glow: 0.8, envI: 1.0, haze: '#d8d0bc', hazeD: 0.006, charTint: '#fffaf0', charShadow: [0.7, 0.68, 0.72], bloom: 0.5, exposure: 1.02, sat: 1.06 };
// June, late in the day: lower, warmer
const JUNE = { ...ROOM, sunDir: dir(-24, 26), sun: '#ffcf96', sunI: 2.6, top: '#9a8a7a', hor: '#f2cf9e', haze: '#e0bf94', charTint: '#fff2dc', bloom: 0.6 };

const X0 = -4.2, X1 = 4.2, ZB = -3.2, ZF = 6, H = 3.0, WT = 0.2;
const DA = { x: -0.95, z: -1.15, w: 1.8, d: 0.85, h: 0.78 }; // the records desk
const DB = { x: 2.25, z: -1.65, w: 1.5, d: 0.8, h: 0.78 };   // the window desk (June)
const TOP = DA.h;
const SEAT = [-1.05, 0, -1.78];
const MON = { at: [-0.32, TOP, -1.4], yaw: -1.15 };
const KB = { at: [-0.66, TOP, -1.45], yaw: -1.15 };
const STACK = [-1.18, TOP, -1.12];  // the records he flicks through
const PILE = [-1.62, TOP, -0.88];   // the pile of slips
const PRN = { at: [-1.6, TOP, -1.42], yaw: 0.35 };
const DOOR = { z0: 0.55, z1: 1.55, h: 2.2 };
const CARD_AT = [1.96, DB.h + 0.006, -1.8], SLIP_AT = [1.785, DB.h + 0.008, -1.8];
const MEMO_AT = [2.62, DB.h + 0.004, -1.78];

// times
const TYPE_T = [];
for (let t = CUT.s4 - 0.3; t < CUT.s5; t += 0.21) TYPE_T.push(+t.toFixed(3));
const rowsAt = (t) => (t < CUT.s4 ? 0 : t < CUT.s6 - 0.5 ? 2 + (t - CUT.s4) * 4.4 : 2 + (CUT.s6 - 0.5 - CUT.s4) * 4.4);
const FEED = [W.same, W.computer - 0.2];
const FLIP_T = [0, 1, 2, 3, 4, 5, 6].map((i) => W.flicked - 0.15 + i * 0.16);
const T_IN = W.someone - 0.9; // the traffic officer steps in at the door

function corkTex() {
  return canvasTex(1024, 640, (c, w, h) => {
    const r = rng(5);
    c.fillStyle = '#c49a64'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) { const v = r(); c.fillStyle = v < 0.5 ? 'rgba(120,80,40,0.3)' : 'rgba(240,210,160,0.3)'; c.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3); }
    // a paper map of Ireland in the middle
    c.fillStyle = '#e9f1f4'; c.fillRect(360, 60, 300, 420);
    c.strokeStyle = '#8aa6b8'; c.lineWidth = 3; c.strokeRect(360, 60, 300, 420);
    const pts = islandShape(52).getPoints();
    c.fillStyle = '#9cc46a'; c.strokeStyle = '#4f7a3c'; c.lineWidth = 4;
    c.beginPath(); pts.forEach((p, i) => { const x = 510 + p.x, y = 270 - p.y; if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#1f3a6e'; c.font = FONT(26); c.fillText('IRELAND', 380, 465);
  });
}

export function buildStation() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ---- floor, walls, ceiling ----
  const lino = canvasTex(256, 256, (c, w, h) => {
    const r = rng(2);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#c7cfcf' : '#b2bdc0'; c.fillRect(i * 128, j * 128, 128, 128); }
    for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '60,70,80'},0.12)`; c.fillRect(r() * w, r() * h, 2, 2); }
    c.strokeStyle = 'rgba(80,90,100,0.35)'; c.lineWidth = 2; c.strokeRect(0, 0, w, h); c.strokeRect(128, 0, 0.5, h);
  }, { repeat: [(X1 - X0) / 1.2, (ZF - ZB) / 1.2] });
  g.add(M(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), new THREE.MeshPhysicalMaterial({ map: lino, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (ZF + ZB) / 2], cast: false }));
  const wallM = matte('#d9dcc2', 0.9), dadoM = paint('#6f8f86', { roughness: 0.5, clearcoat: 0.3 }), ceilM = matte('#ecebe2', 0.95);
  const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });
  const WINS = [{ x: -2.75, w: 1.3 }, { x: 2.6, w: 1.3 }], SILL = 0.95, WTOP = 2.45;
  // back wall, built round the two windows
  let x = X0 - WT;
  for (const wn of WINS) {
    const a = wn.x - wn.w / 2, b = wn.x + wn.w / 2;
    g.add(box(x, a, 0, H + 0.1, ZB - WT, ZB, wallM), box(a, b, 0, SILL, ZB - WT, ZB, wallM), box(a, b, WTOP, H + 0.1, ZB - WT, ZB, wallM));
    x = b;
  }
  g.add(box(x, X1 + WT, 0, H + 0.1, ZB - WT, ZB, wallM));
  // side walls (they do not cast: the sun comes in over them), the left one with the doorway
  g.add(box(X0 - WT, X0, 0, H + 0.1, ZB, DOOR.z0, wallM, { cast: false }), box(X0 - WT, X0, 0, H + 0.1, DOOR.z1, ZF, wallM, { cast: false }), box(X0 - WT, X0, DOOR.h, H + 0.1, DOOR.z0, DOOR.z1, wallM, { cast: false }));
  g.add(box(X1, X1 + WT, 0, H + 0.1, ZB, ZF, wallM, { cast: false }));
  g.add(box(X0 - 2.2, X1 + WT, H, H + 0.12, ZB - WT, ZF, ceilM, { cast: false }));
  // dado: a painted lower band and a rail, on the three walls
  for (const [x0, x1, z0, z1] of [[X0, X1, ZB, ZB + 0.02], [X0, X0 + 0.02, ZB, DOOR.z0], [X0, X0 + 0.02, DOOR.z1, ZF], [X1 - 0.02, X1, ZB, ZF]]) {
    g.add(box(x0, x1, 0, 0.95, z0, z1, dadoM, { cast: false }), box(x0 - (x1 - x0 < 0.1 ? 0.02 : 0), x1 + (x1 - x0 < 0.1 ? 0.02 : 0), 0.95, 1.0, z0, z1 + (z1 - z0 < 0.1 ? 0.02 : 0), paint('#e9e4d4', { roughness: 0.4 }), { cast: false }));
  }
  // corridor beyond the door, with the division's sign on its far wall
  const cor = matte('#cfcdb4', 0.95);
  g.add(box(X0 - 2.0, X0 - WT, 0, 0.02, -0.6, 2.8, matte('#9aa4a8', 0.6), { cast: false }), box(X0 - 2.1, X0 - 2.0, 0, H, -0.6, 2.8, cor), box(X0 - 2.1, X0 - WT, 0, H, -0.7, -0.6, cor), box(X0 - 2.1, X0 - WT, 0, H, 2.8, 2.9, cor));
  g.add(at(M(new THREE.PlaneGeometry(1.4, 0.36), mapped(signTex(['TRAFFIC DIVISION'], { w: 1024, h: 260, bg: '#1f3a6e', fg: '#ffffff', border: '#f6c35a' }), 0.4), { cast: false }), X0 - 1.99, 2.0, 1.05, Math.PI / 2));
  const door = F.officeDoor({ w: DOOR.z1 - DOOR.z0, h: DOOR.h, open: 1.55, plateTex: signTex(['TRAFFIC', 'DIVISION'], { w: 512, h: 256, bg: '#e9e4d4', fg: '#1f3a6e', border: '#1f3a6e' }), hinge: 1, wall: WT });
  door.position.set(X0, 0, (DOOR.z0 + DOOR.z1) / 2);
  door.rotation.y = Math.PI / 2;
  g.add(door);
  g.add(at(M(new THREE.PlaneGeometry(1.1, 0.26), mapped(signTex(['TRAFFIC DIVISION  >'], { w: 1024, h: 240, bg: '#1f3a6e', fg: '#ffffff', border: '#f6c35a' }), 0.4), { cast: false }), X0 + 0.015, DOOR.h + 0.32, (DOOR.z0 + DOOR.z1) / 2, Math.PI / 2));
  const cl = new THREE.PointLight('#fff2d6', 2.2, 5, 2);
  cl.position.set(X0 - 1.0, 2.4, 1.1);
  g.add(cl);

  // ---- windows, the town outside, radiators ----
  for (const wn of WINS) {
    const win = F.sashWindow({ w: wn.w, sill: SILL, top: WTOP, blind: WTOP - 0.25, wall: WT, curtain: '#3f5a74' });
    win.position.set(wn.x, 0, ZB);
    g.add(win);
    const rad = F.radiator({ w: wn.w - 0.2 });
    rad.position.set(wn.x, 0, ZB + 0.1);
    g.add(rad);
  }
  const town = F.cityBackdrop({ seed: 27, skyTop: '#86a6c8', skyLow: '#f2dcb2' });
  town.position.set(0, 0, ZB - WT);
  g.add(town);

  // ---- the corkboard: a map of Ireland, pins, and strings to slips with different addresses ----
  const CB = { x: -0.25, y: 1.85, w: 2.0, h: 1.25 };
  const board = new THREE.Group();
  board.position.set(CB.x, CB.y, ZB + 0.03);
  g.add(board);
  board.add(M(rbox(CB.w + 0.1, CB.h + 0.1, 0.04, 0.015), F.wood(F.OAK, 41)), M(new THREE.PlaneGeometry(CB.w, CB.h), mapped(corkTex(), 0.9), { at: [0, 0, 0.021], cast: false }));
  const mapPt = (lon, lat) => { const [mx, my] = geo(lon, lat); return [(-1 + (510 + mx * 52) / 512) * (CB.w / 2), ((320 - (270 - my * 52)) / 320) * (CB.h / 2), 0.03]; };
  const SL = [[-0.88, 0.42], [-0.88, -0.05], [-0.88, -0.45], [0.86, 0.45], [0.86, 0.0], [0.86, -0.42], [-0.45, -0.52], [0.45, -0.5]];
  const strMat = matte('#d2322a', 0.6);
  SL.forEach(([sx, sy], i) => {
    const s2 = slip(slipTex({ addr: ADDRS[(i * 5) % ADDRS.length], offence: OFFENCES[i % OFFENCES.length], date: `0${(i % 9) + 1}/07`, seed: 20 + i }), 0.17);
    s2.position.set(sx * CB.w / 2 * 0.98 + (sx > 0 ? -0.03 : 0.03), sy * CB.h / 2 * 0.9 + (sy > 0 ? -0.06 : 0.06), 0.028);
    s2.rotation.z = (i % 3 - 1) * 0.06;
    s2.scale.setScalar(0.85);
    board.add(s2);
    const t = TOWNS[[1, 2, 5, 0, 8, 4, 9, 3][i]], p = mapPt(t[1], t[2]);
    board.add(M(new THREE.SphereGeometry(0.022, 10, 8), paint('#d2322a', { roughness: 0.2 }), { at: [p[0], p[1], 0.045] }));
    board.add(M(new THREE.SphereGeometry(0.018, 10, 8), paint('#f2c12e', { roughness: 0.2 }), { at: [s2.position.x, s2.position.y + 0.12, 0.045] }));
    board.add(M(pipe([[p[0], p[1], 0.045], [(p[0] + s2.position.x) / 2, (p[1] + s2.position.y + 0.12) / 2 - 0.02, 0.05], [s2.position.x, s2.position.y + 0.12, 0.045]], 0.004, 4, 12), strMat, { cast: false }));
  });

  // ---- the records desk: computer, keyboard, printer, the pile, the stack ----
  const deskA = F.desk({ w: DA.w, d: DA.d, h: DA.h, base: F.OAK, leather: '#3a4a5a', seed: 9 });
  deskA.position.set(DA.x, 0, DA.z);
  g.add(deskA);
  const comp = computer({ rows: 60 });
  at(comp, MON.at[0], MON.at[1], MON.at[2], MON.yaw);
  g.add(comp);
  const kb = comp.userData.kb;
  g.add(kb);
  at(kb, KB.at[0], KB.at[1], KB.at[2], KB.yaw);
  const prn = printer();
  at(prn, PRN.at[0], PRN.at[1], PRN.at[2], PRN.yaw);
  g.add(prn);
  // the pile: dozens of slips, a little skewed, the top one readable
  const pile = new THREE.Group();
  at(pile, PILE[0], PILE[1], PILE[2], 0.3);
  g.add(pile);
  const pr = rng(12), sheetGeo = new THREE.BoxGeometry(0.16, 0.0055, 0.24);
  const pileMats = ['#fbf7ea', '#f2ecd8', '#f7f0de', '#efe6cf'].map((c) => matte(c, 0.85));
  for (let i = 0; i < 70; i++) pile.add(M(sheetGeo, pileMats[i % 4], { at: [(pr() - 0.5) * 0.03, 0.003 + i * 0.006, (pr() - 0.5) * 0.03], rot: [0, (pr() - 0.5) * 0.25, 0], cast: i % 10 === 0 }));
  const topSlip = slip(slipTex({ addr: '8 Mill Lane, Limerick', offence: 'SPEEDING', date: '02/07', seed: 31 }), 0.16);
  topSlip.rotation.x = -Math.PI / 2;
  topSlip.position.set(0, 0.003 + 70 * 0.006 + 0.002, 0);
  pile.add(topSlip);
  // the stack of printed records he flicks through: sheets turn over at their far edge
  const flips = [];
  for (let i = 0; i < 9; i++) {
    const hinge = new THREE.Group();
    hinge.position.set(STACK[0], STACK[1] + 0.004 + (8 - i) * 0.0025, STACK[2] - 0.15);
    g.add(hinge);
    const sh = F.sheet(typedTex({ head: 'RECORD', sub: 'NAME: PRAWO JAZDY  /  ' + ADDRS[i % ADDRS.length].toUpperCase(), lines: 12, seed: 40 + i }), 0.22, 0.3);
    sh.position.set(0, 0, 0.15);
    hinge.add(sh);
    flips.push({ hinge, t0: FLIP_T[i] ?? 1e9, i });
  }
  timed.push((t) => {
    for (const f of flips) { const k = ease(clamp01((t - f.t0) / 0.2)); f.hinge.rotation.x = -Math.PI * 0.97 * k; f.hinge.position.y = STACK[1] + 0.004 + (k > 0.5 ? 0.03 + f.i * 0.0025 : (8 - f.i) * 0.0025) + (k > 0 && k < 1 ? 0.03 * Math.sin(k * Math.PI) : 0); } // (each sheet keeps its own height in either pile: one shared height laid all nine in one plane, and they flickered)
  });
  // phone, mug, ticket books, a tray, a lamp
  const onA = (o, x, z, ry = 0, y = TOP) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  onA(F.telephone(), -0.2, -0.88, -0.4);
  onA(F.cup('#c44140'), -0.55, -0.85, 0.6);
  for (let i = 0; i < 4; i++) { const b = ticketBook(); b.rotation.set(-Math.PI / 2, 0, 0.2 * i); b.position.set(-0.95 + i * 0.01, TOP + 0.012 + i * 0.02, -0.82); g.add(b); }
  onA(F.tray('IN', 4), -1.68, -1.0, 0.15, TOP + 0.0);
  const chairA = F.swivelChair({ seat: 0.5, pad: '#2a3a5a' });
  chairA.position.set(SEAT[0], 0, SEAT[2] - 0.04);
  chairA.rotation.y = 0.1;
  g.add(chairA);

  // ---- the window desk (June): the note, the licence card, a lamp, a tray, a plant ----
  const deskB = F.desk({ w: DB.w, d: DB.d, h: DB.h, base: F.WALNUT, leather: '#2f4a3b', seed: 13 });
  deskB.position.set(DB.x, 0, DB.z);
  g.add(deskB);
  const memo = F.sheet(typedTex({ head: 'INTERNAL NOTE', sub: 'TRAFFIC DIVISION  -  JUNE 2007', lines: 13, seed: 77, hot: [[2, 'PRAWO JAZDY: 50+ IDENTITIES'], [6, 'PRAWO JAZDY = DRIVING LICENCE'], [7, '(POLISH) - NOT A NAME']] }), 0.3, 0.41);
  memo.position.set(...MEMO_AT);
  memo.rotation.y = -0.12;
  g.add(memo);
  const card = licenceCard(licenceTex({ surname: 'NOWAK', first: 'ANNA', face: 1 }), 0.15);
  card.rotation.set(-Math.PI / 2, 0, 0.06);
  card.position.set(...CARD_AT);
  g.add(card);
  const lampB = F.bankersLamp();
  lampB.position.set(X1 - 0.33, 1.4, -2.55);
  lampB.rotation.y = -0.4;
  g.add(lampB);
  g.add(at(F.cup('#1981a0'), DB.x - 0.55, DB.h, DB.z + 0.22, 0.3), at(F.paperStack({ w: 0.22, d: 0.3, h: 0.05, seed: 21 }), DB.x + 0.05, DB.h, DB.z - 0.2, -0.1));
  const chairB = F.swivelChair({ seat: 0.5 });
  chairB.position.set(DB.x + 1.15, 0, DB.z - 0.45); // pushed back to the end of the desk: she stands where it was (spatialcheck)
  chairB.rotation.y = -1.2;
  g.add(chairB);
  // the calendar: 2007 until the June flight, then JUNE 2007 (it changes behind the flash)
  // a standing desk calendar on the window desk
  const CAL = [2.9, DB.h, -1.38]; // on the front edge of the desk: no hand can cover it (027 QA)
  const calA = F.card(calendarTex('2007'), 0.24, 0.33, { rough: 0.8 }), calB = F.card(calendarTex('JUNE 2007'), 0.24, 0.33, { rough: 0.8 });
  for (const c of [calA, calB]) { c.position.set(CAL[0], CAL[1] + 0.175, CAL[2] + 0.012); c.rotation.x = -0.25; g.add(c); }
  g.add(M(rbox(0.26, 0.35, 0.02, 0.006), paint('#1f6f4a', { roughness: 0.4 }), { at: [CAL[0], CAL[1] + 0.175, CAL[2]], rot: [-0.25, 0, 0] }), M(rbox(0.26, 0.02, 0.14, 0.006), paint('#1f6f4a', { roughness: 0.4 }), { at: [CAL[0], CAL[1] + 0.01, CAL[2] - 0.03] }));

  // ---- round the walls ----
  for (const [i, z] of [[1, -2.55], [2, -1.95], [3, -1.35]]) { const fc = F.filingCabinet({ seed: i, color: '#7d8a96' }); fc.position.set(X1 - 0.33, 0, z); fc.rotation.y = -Math.PI / 2; g.add(fc); }
  const shelf = F.bookcase({ w: 1.5, h: 2.0, d: 0.34, shelves: 4, base: F.PINE, seed: 8 });
  shelf.position.set(X0 + 0.2, 0, -1.9);
  shelf.rotation.y = Math.PI / 2;
  g.add(shelf);
  const clock = F.wallClock(0.22);
  clock.position.set(-1.85, 2.55, ZB);
  g.add(clock);
  const stand = F.coatStand({ coat: '#d9e83a', scarf: '#24304f', hat: '#24304f' });
  stand.position.set(X1 - 0.5, 0, 0.4);
  g.add(stand);
  // a water cooler
  const cooler = G(M(rbox(0.34, 0.95, 0.34, 0.03), paint('#e9e4d8', { roughness: 0.35 }), { at: [0, 0.475, 0] }), M(lathe([[0, 0], [0.15, 0], [0.16, 0.05], [0.16, 0.36], [0.06, 0.44], [0.05, 0.5], [0, 0.5]], 20), glass('#8ec8e8', 0.55), { at: [0, 0.95, 0] }), M(rbox(0.06, 0.05, 0.05, 0.01), paint('#2f6fb0'), { at: [-0.07, 0.72, 0.18] }), M(rbox(0.06, 0.05, 0.05, 0.01), paint('#d2322a'), { at: [0.07, 0.72, 0.18] }));
  g.add(at(cooler, X1 - 0.35, 0, 1.6, -Math.PI / 2));
  // a plant
  const plant = G(M(lathe([[0, 0], [0.16, 0], [0.2, 0.34], [0.21, 0.36], [0, 0.36]], 18), paint('#b5633c', { roughness: 0.5 })));
  const pr2 = rng(4);
  for (let i = 0; i < 20; i++) plant.add(M(new THREE.SphereGeometry(0.1 + pr2() * 0.06, 10, 8), matte(['#4f7a3c', '#3f6a34', '#6a8f45'][i % 3], 0.8), { at: [(pr2() - 0.5) * 0.4, 0.5 + pr2() * 0.7, (pr2() - 0.5) * 0.4] }));
  g.add(at(plant, -3.7, 0, -2.75));
  g.add(at(F.wasteBasket({ seed: 3 }), -0.05, 0, -0.55, 0.2), at(F.wasteBasket({ seed: 5, color: '#5a4a3c' }), 1.3, 0, -1.2));
  // a noticeboard of notices on the right wall
  const nb = G(M(rbox(0.04, 0.9, 1.3, 0.01), F.wood(F.OAK, 44)));
  const pr3 = rng(9);
  for (let i = 0; i < 7; i++) nb.add(M(new THREE.PlaneGeometry(0.24, 0.32), mapped(typedTex({ head: ['ROSTER', 'NOTICE', 'MEMO', 'TRAINING', 'ROTA', 'CHECKPOINT', 'LOST'][i], sub: '2007', lines: 7, seed: 60 + i }), 0.8), { at: [-0.025, -0.22 + (i % 2) * 0.42 + (pr3() - 0.5) * 0.04, -0.5 + Math.floor(i / 2) * 0.33], rot: [0, -Math.PI / 2, (pr3() - 0.5) * 0.08], cast: false }));
  g.add(at(nb, X1 - 0.01, 1.75, -0.2));
  // strip lights in the ceiling
  for (const [lx, lz] of [[-1.0, -1.0], [2.0, -1.0], [-1.0, 1.8], [2.0, 1.8]]) {
    g.add(M(rbox(1.3, 0.06, 0.24, 0.02), paint('#e9e4d8', { roughness: 0.4 }), { at: [lx, H - 0.04, lz], cast: false }), M(new THREE.PlaneGeometry(1.2, 0.16), glow('#fffbe8', 1.6), { at: [lx, H - 0.075, lz], rot: [Math.PI / 2, 0, 0], cast: false }));
    const pl = new THREE.PointLight('#fff4e0', 2.0, 6, 2);
    pl.position.set(lx, H - 0.4, lz);
    g.add(pl);
  }

  // ---- the people ----
  const desk = cast.add('desk', makeStickman(DESKCOP), { at: SEAT, yaw: 0, face: 'calm' });
  const traffic = cast.add('traffic', makeStickman(TRAFFIC), { at: [X0 - 0.75, 0, 1.05], yaw: Math.PI / 2, face: 'think' });
  const screenPt = () => { const a = MON.yaw; return [MON.at[0] + Math.sin(a) * 0.05, TOP + 0.4, MON.at[2] + Math.cos(a) * 0.05]; };
  const CAM = [-1.0, 1.5, 2.4]; // where the camera is while they speak to us
  // flight 4: seated, typing, eyes on the screen
  desk.at(-5).sit({ seat: 0.5, lean: 0.1 });
  const keyL = [KB.at[0] + 0.02, TOP + 0.04, KB.at[2] - 0.08], keyR = [KB.at[0] - 0.12, TOP + 0.04, KB.at[2] - 0.02];
  desk.at(CUT.s4 - 0.6).tap(keyL, TYPE_T.filter((_, i) => i % 2 === 0), { hand: 'L', lift: 0.12, after: 0.2 });
  desk.at(CUT.s4 - 0.6).tap(keyR, TYPE_T.filter((_, i) => i % 2 === 1), { hand: 'R', lift: 0.12, after: 0.2 });
  desk.at(CUT.s4 - 0.6).lookAt(screenPt, { dur: CUT.s5 - CUT.s4 + 0.6 }).face('think');
  desk.at(W.computer - 0.3).face('worried');
  // flight 6: flicking, "Here he is again. And here.", the pile, the question
  desk.at(CUT.s6 - 0.5).lookAt([STACK[0], TOP + 0.3, STACK[2] + 0.3], { dur: W.here1 - CUT.s6 + 0.3 }).face('think');
  desk.at(FLIP_T[0] - 0.3).tap([STACK[0], TOP + 0.03, STACK[2] + 0.12], FLIP_T.slice(0, 6), { hand: 'R', lift: 0.15, after: 0.15 });
  desk.at(W.here1 - 0.25).point([STACK[0] + 0.05, TOP + 0.02, STACK[2] - 0.2], { hand: 'R', hold: 0.9 }).lookAt(CAM, { dur: 0.9 }).face('wide');
  desk.at(W.here1 - 0.1).says(0.85);
  desk.at(W.here2 - 0.3).point([STACK[0] - 0.08, TOP + 0.02, STACK[2] - 0.28], { hand: 'L', hold: 0.7 }).lookAt([STACK[0], TOP, STACK[2] - 0.25], { dur: 0.7 });
  desk.at(W.here2 - 0.15).says(0.4);
  desk.at(W.addresses).lookAt(CAM, { dur: 1.6 }).shakeHead(3).face('worried');
  desk.at(T_IN + 0.6).lookAt(traffic, { dur: W.looked - T_IN - 0.6 }).face('think');
  desk.at(W.looked - 0.1).lookAt([PILE[0], TOP + 0.3, PILE[2]], { dur: W.who - W.looked + 0.1 }).face('wide');
  desk.at(W.pile).face('shock');
  desk.at(W.who - 0.15).lookAt(CAM, { dur: 2 }).shrug(1.3, { face: 'worried' });
  desk.at(W.who - 0.05).says(W.booking - W.who + 0.4);
  // the traffic officer: in at the door, to the corner of the desk, slip up, her line
  const tslip = slip(slipTex({ addr: '27 Bridge St, Sligo', offence: 'SPEEDING', date: '05/07', seed: 50 }), 0.15);
  g.add(tslip);
  traffic.at(-10).hold(tslip, { hand: 'L', grip: { pos: [0, 0.02, 0.06], rot: [0, 0, 0] }, carry: [0.32, -0.36, 0.5] });
  const T_AT = traffic.at(T_IN).walkTo([X0 + 0.6, 0, 1.0], { speed: 1.6 }).then.walkTo([-2.15, 0, -1.5], { speed: 1.5, yaw: 0.25 }) /* to the end of his desk: turning to him shows her profile */.then.t;
  traffic.at(W.noticed - 0.1).carry({ hand: 'L', carry: [0.25, 0.08, 0.62] });
  const slipName = () => { tslip.updateWorldMatrix(true, false); const v = new THREE.Vector3(-0.02, 0.07, 0.01).applyMatrix4(tslip.matrixWorld); g.updateWorldMatrix(true, false); return g.worldToLocal(v).toArray(); };
  traffic.at(W.thisThing - 0.1).point(slipName, { hand: 'R', hold: 1.8 });
  traffic.at(W.noticed).lookAt(CAM, { dur: 1.4 }).face('think');
  traffic.at(W.thisThing + 1.3).lookAt([-0.9, 1.45, 0.4], { dur: 2.6 }).face('wide'); // half to him, half to us: her face stays on screen
  traffic.at(W.thisThing - 0.05).says(W.notName - W.thisThing + 0.35);
  traffic.at(W.who).lookAt([-0.9, 1.45, 0.4], { dur: 1.5 }).face('worried');

  // flight 7 (June): both stand at the window desk; she shows the note, he puts the slip beside the card
  const hslip = slip(slipTex({ addr: '14 Main St, Cork', offence: 'SPEEDING', date: '06/07', seed: 51 }), 0.15);
  g.add(hslip);
  hslip.visible = false;
  desk.at(CUT.s7 - 0.05).stand({ at: [1.72, 0, -2.3], yaw: 0.1, blend: 0 });
  traffic.at(CUT.s7 - 0.05).stand({ at: [2.85, 0, -2.33], yaw: -0.15, blend: 0 });
  desk.at(CUT.s7 - 0.05).hold(hslip, { hand: 'R', grip: { pos: [0, 0.02, 0.06], rot: [0, 0, 0] }, carry: [0.3, -0.3, 0.5] });
  desk.at(CUT.s7).lookAt(() => [MEMO_AT[0], MEMO_AT[1], MEMO_AT[2]], { dur: W.prawo - CUT.s7 }).face('think');
  traffic.at(CUT.s7).lookAt(() => [MEMO_AT[0], MEMO_AT[1], MEMO_AT[2]], { dur: 2.0 }).face('calm');
  traffic.at(W.fifty2 - 0.3).tap([MEMO_AT[0] - 0.05, MEMO_AT[1] + 0.01, MEMO_AT[2] - 0.08], [W.fifty2, W.fifty2 + 0.35], { hand: 'R', lift: 0.18, after: 0.4 });
  traffic.at(W.name2 - 0.2).lookAt(desk, { dur: 1.6 }).says(1.2);
  traffic.at(W.driving - 0.3).point([CARD_AT[0], CARD_AT[1] + 0.02, CARD_AT[2]], { hand: 'R', hold: 1.2 }).lookAt([CARD_AT[0], CARD_AT[1], CARD_AT[2]], { dur: 1.2 });
  const SLIP_PUT = W.put + 0.25;
  desk.at(W.put - 0.15).putDown(hslip, SLIP_AT, { hand: 'R', dur: 0.4, rot: [-Math.PI / 2, 0, -0.04] });
  desk.at(W.put - 0.3).lookAt([CARD_AT[0], CARD_AT[1], CARD_AT[2]], { dur: CUT.s8 - W.put + 0.3 }).face('wide');
  traffic.at(W.slips).lookAt([CARD_AT[0], CARD_AT[1], CARD_AT[2]], { dur: 2 }).after(0.5).nod(2);
  desk.at(W.card - 0.1).face('shock');

  // ---- time ----
  timed.push((t) => {
    comp.userData.setRows(rowsAt(t), t > W.computer - 0.4 && t < CUT.s6 ? Math.floor(rowsAt(t)) - 1 : -1);
    prn.userData.feed(clamp01((t - FEED[0]) / (FEED[1] - FEED[0])));
    const june = t >= CUT.s7;
    calA.visible = !june; calB.visible = june;
    hslip.visible = june;
    tslip.visible = !june;
    const mins = 10 * 60 + 12 + t / 60, hands = clock.userData.hands;
    hands.s.rotation.z = -((t % 60) / 60) * Math.PI * 2;
    hands.m.rotation.z = -(((june ? mins + 400 : mins) % 60) / 60) * Math.PI * 2;
    hands.h.rotation.z = -(((june ? mins + 400 : mins) / 60) / 12) * Math.PI * 2;
  });

  // ---- flights ----
  const shots = [
    // ONE flight, a straight push along the line the screen faces, onto the list with the same name on every row
    { name: 'station: the same name in the police computer', from: CUT.s4, to: CUT.s5, in: 'cut', mood: ROOM, shadow: 9, hazeD: 0.006,
      T: [CUT.s4, W.name + 0.3, CUT.s5],
      pos: [[-1.67, 1.45, 0.17], [-1.17, 1.35, -0.4], [-0.9, 1.29, -0.71]],
      look: [[-0.36, 1.18, -1.32], [-0.36, 1.18, -1.32], [-0.36, 1.18, -1.32]],
      fov: [36, 33, 31], focus: [2.0, 1.25, 0.75], K: [40, 50, 60], pace: 'push', band: 0.04 },
    // ONE flight in front of the records desk, no swing: him flicking, closer for "Here he is again", up a little to the
    // strings on the board behind him; back and left as she walks in from the left to the end of his desk (her profile,
    // not her back, when she turns to him); a little toward her for her line; a straight push onto his worried face
    { name: 'station: here he is again; this might not be a name; who have we been booking?', from: CUT.s6, to: CUT.s7, in: 'cut', mood: ROOM, shadow: 9, hazeD: 0.006,
      T: [CUT.s6, W.here1, W.addresses + 0.2, W.oneMan + 0.4, W.noticed, W.thisThing + 0.2, W.notName, W.looked + 0.3, W.who, CUT.s7],
      pos: [[-0.55, 1.5, 1.75], [-0.68, 1.45, 1.15], [-0.85, 1.5, 1.4], [-0.85, 1.52, 1.55], [-1.35, 1.55, 2.6], [-1.45, 1.5, 2.3], [-1.46, 1.5, 2.2], [-1.27, 1.45, 1.6], [-1.15, 1.37, -0.08], [-1.14, 1.36, -0.18]],
      look: [[-0.8, 1.3, -1.8], [-0.97, 1.25, -1.8], [-0.98, 1.6, -2.6], [-0.96, 1.68, -2.8], [-1.55, 1.2, -1.6], [-1.6, 1.25, -1.55], [-1.58, 1.25, -1.55], [-1.2, 1.2, -1.7], [-1.05, 1.25, -1.78], [-1.05, 1.25, -1.78]],
      fov: [36, 36, 38, 38, 47, 46, 46, 40, 33, 33], focus: [3.55, 2.95, 3.4, 3.6, 4.2, 3.8, 3.7, 3.3, 1.7, 1.6], K: 44, pace: 'push', band: 0.04 },
    // ONE flight at the window desk, only pushes and pulls: the calendar (now on the desk's front edge, clear of hands);
    // down to the memo as she taps its number; back to a two-shot with both faces whole for the name; down to the card
    // for "driving licence"; the slip laid beside it; in on the card, into the push join
    { name: 'station, June: the note; Prawo Jazdy means driving licence; the slip beside the card', from: CUT.s7, to: CUT.s8, in: 'flash', mood: JUNE, shadow: 9, hazeD: 0.006,
      T: [CUT.s7, W.note + 0.3, W.fifty2 - 0.15, W.prawo + 0.3, W.polish2 - 0.2, W.licence + 0.3, W.put + 0.5, W.card, CUT.s8],
      pos: [[2.9, 1.42, -0.3], [2.63, 1.3, -0.05], [2.62, 1.29, -0.15], [2.4, 1.98, 2.15], [2.38, 1.96, 2.0], [2.05, 1.45, 0.2], [1.93, 1.27, -0.82], [1.93, 1.2, -1.12], [1.93, 1.18, -1.2]],
      look: [[2.8, 0.98, -1.75], [2.63, 0.8, -1.78], [2.62, 0.82, -1.78], [2.42, 1.0, -2.0], [2.4, 1.02, -2.0], [1.95, 0.86, -1.8], [1.93, 0.8, -1.8], [1.94, 0.79, -1.8], [1.94, 0.79, -1.8]],
      fov: [34, 23, 23, 48, 47, 40, 35, 32, 32], focus: [1.17, 1.8, 1.7, 4.35, 4.2, 2.15, 1.3, 0.75, 0.7], K: [40, 46, 50, 40, 40, 46, 55, 70, 70], pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['SAME NAME', { at: [-0.4, 1.42, -1.3], from: W.name, to: CUT.s5 - 0.02, size: 0.05, rim: '#f6c35a' }],
    ['50+ IDENTITIES', { at: [2.64, 1.02, -1.8], from: W.fifty2, to: W.name2 + 0.4, size: 0.05, rim: '#f6c35a' }],
    ['PRAWO JAZDY', { at: [2.25, 2.15, -2.3], from: W.prawo, to: W.driving - 0.1, size: 0.055, rim: '#f6c35a' }],
    ['= DRIVING LICENCE', { at: [2.2, 0.93, -1.5], from: W.driving, to: W.put + 0.3, size: 0.05, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      traffic.actor.g.visible = t >= T_IN - 0.1;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
