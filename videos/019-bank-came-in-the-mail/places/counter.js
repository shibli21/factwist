// 019 v2 place: the POST OFFICE COUNTER, Vernal, 1916, a warm amber Ricks room (MOOD.R_ROOM): mustard paper, a blue
// dado, pigeonholes and mail sacks, a brass grille, a platform scale on the counter, crates lining the floor by the door.
// Two takes, one continuous visit (the second flies on from the first):
//   counter (CUT.counter)  high over an open crate on the scale: ten bricks a crate, each wrapped in paper; Coltharp
//                          lays the tenth in ("wrapped in paper") and the needle swings to 50 ("50 pounds"); up to the
//                          LIMIT 50 LBS sign ("the most the mail allowed")
//   clerk   (CUT.clerk)    the clerk peers over his glasses at the crate ("eyed"), then at Coltharp: "That's a
//                          package. Where's the rest of the bank?", pointing at the crates by the door
// Local space: floor y = 0, back wall z = -2.8, side walls x = -3.4 and 3.4, counter along x at z = -0.6.
import * as THREE from 'three';
import { paint, matte, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint, puffs, smoke } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman, back } from '@kit/actor';
import { room, streetView, poster, mailCrate, pileSpots, crateStack, wrappedBrick, CRATE, COLTHARP, CLERK, POSTAL, HEAVY, TAU, clamp01 } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const PO_ROOM = sunAt(MOOD.R_ROOM, -22, 46);
const ZB = -2.8, X0 = -3.4, X1 = 3.4;
const CH = 0.76, CZ = -0.6; // counter height (under the stickman's 0.96 m shoulder) and its line
const SCALE = [1.25, CH, CZ + 0.16]; // the platform scale on the counter, near its front edge (within Coltharp's reach)
const PLAT = 0.16; // platform height above the counter
const ON = [SCALE[0], CH + PLAT, SCALE[2] + 0.02]; // where the crate stands on the scale
const CRATE_YAW = 0.12;
export const DROP_T = W.fifty - 0.08; // the tenth brick lands in the crate (a sound is placed here)
const SIGN = [1.25, 2.62, CZ - 0.55]; // the LIMIT 50 LBS sign hanging over the scale

function pigeonholes() {
  const g = new THREE.Group(), wd = F.wood('#8a4a22', 41), r = rng(7);
  const cols = 9, rows = 7, cw = 0.26, ch = 0.2, d = 0.32, W2 = cols * cw, H2 = rows * ch;
  g.add(M(rbox(W2 + 0.1, H2 + 0.1, 0.03, 0.01), wd, { at: [0, H2 / 2, -d / 2] }));
  for (let i = 0; i <= cols; i++) g.add(M(rbox(0.02, H2, d, 0.004, 1), wd, { at: [-W2 / 2 + i * cw, H2 / 2, 0] }));
  for (let j = 0; j <= rows; j++) g.add(M(rbox(W2, 0.02, d, 0.004, 1), wd, { at: [0, j * ch, 0] }));
  g.add(M(rbox(W2 + 0.16, 0.08, d + 0.06, 0.01), wd, { at: [0, H2 + 0.04, 0.01] }));
  const papers = ['#fff4dc', '#ffd9a0', '#cfe2ff', '#ffe0e8'];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    if (r() < 0.3) continue;
    const n = 1 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) g.add(M(new THREE.BoxGeometry(cw * 0.7, 0.012, d * 0.7), matte(papers[(i + j + k) % 4], 0.8), { at: [-W2 / 2 + (i + 0.5) * cw + (r() - 0.5) * 0.03, j * ch + 0.02 + k * 0.014, (r() - 0.5) * 0.03], rot: [0, (r() - 0.5) * 0.2, 0], cast: false }));
    if (r() < 0.25) g.add(M(new THREE.BoxGeometry(cw * 0.55, ch * 0.6, 0.01), matte(papers[(i * 3 + j) % 4], 0.8), { at: [-W2 / 2 + (i + 0.5) * cw, j * ch + ch * 0.35, 0.02], rot: [0.12, 0, 0], cast: false }));
  }
  return g;
}
function mailSack(seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  const s = 0.9 + r() * 0.25;
  g.add(M(lathe([[0, 0], [0.24, 0.02], [0.3, 0.22], [0.27, 0.5], [0.14, 0.66], [0.05, 0.72], [0.07, 0.8], [0, 0.82]], 18), matte('#e8d8a8', 0.95), { scale: [s, s * (0.85 + r() * 0.3), s * 0.85] }));
  const lab = canvasTex(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = POSTAL; c.font = `46px ${HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('U.S. MAIL', w / 2, h / 2); });
  g.add(M(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshStandardMaterial({ map: lab, transparent: true, roughness: 0.9 }), { at: [0, 0.3 * s, 0.27 * s], rot: [-0.08, 0, 0], cast: false }));
  g.add(M(new THREE.TorusGeometry(0.06, 0.014, 6, 14), brass(0.3), { at: [0, 0.74 * s, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  return g;
}
function platformScale() {
  const g = new THREE.Group(), body = paint('#1f8a5a', { roughness: 0.25 });
  g.add(M(rbox(0.8, 0.1, 0.55, 0.02), body, { at: [0, 0.05, 0] }));
  g.add(M(rbox(0.72, 0.03, 0.48, 0.008), brass(0.22), { at: [0, PLAT - 0.015, 0] }));
  for (const [x, z] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]]) g.add(M(cyl(0.02, 0.05, 8), steel(0.3), { at: [x, 0.115, z] }));
  g.add(M(rbox(0.12, 0.5, 0.1, 0.02), body, { at: [0, 0.35, -0.24] }));
  const face = new THREE.Group();
  face.position.set(0, 0.75, -0.22);
  g.add(face);
  face.add(M(cyl(0.24, 0.08, 36), body, { rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(0.235, 0.018, 8, 36), brass(0.18), { at: [0, 0, 0.04] }));
  const tex = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#fff8e8'; c.beginPath(); c.arc(128, 128, 126, 0, TAU); c.fill();
    c.strokeStyle = '#2a2430'; c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `22px ${HEAVY}`;
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.75 + 1.5 * (i / 10)); c.lineWidth = i % 2 ? 2 : 4; c.beginPath(); c.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); c.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); c.stroke(); if (i % 2 === 0) c.fillText(String(i * 5), 128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); }
    c.fillStyle = '#c8302a'; c.beginPath(); c.arc(128, 128, 118, Math.PI * 2.1, Math.PI * 2.25); c.arc(128, 128, 96, Math.PI * 2.25, Math.PI * 2.1, true); c.fill(); // (the red band at 50)
    c.font = `26px ${HEAVY}`; c.fillText('LB', 128, 190);
  });
  face.add(M(new THREE.CircleGeometry(0.215, 36), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }), { at: [0, 0, 0.041], cast: false }));
  const needle = new THREE.Group();
  needle.position.z = 0.05;
  needle.add(M(rbox(0.014, 0.17, 0.006, 0.003, 1), paint('#c8302a'), { at: [0, 0.07, 0], cast: false }), M(cyl(0.02, 0.012, 12), brass(0.2), { rot: [Math.PI / 2, 0, 0], cast: false }));
  face.add(needle);
  g.userData.needle = needle;
  return g;
}
function stove() {
  const g = new THREE.Group(), ir = iron(0.45);
  g.add(M(lathe([[0, 0], [0.3, 0], [0.32, 0.1], [0.26, 0.2], [0.34, 0.5], [0.3, 0.8], [0.22, 0.9], [0, 0.92]], 24), ir, { at: [0, 0.18, 0] }));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; g.add(M(cyl(0.03, 0.2, 8), ir, { at: [Math.cos(a) * 0.22, 0.1, Math.sin(a) * 0.22] })); }
  g.add(M(cyl(0.08, 2.2, 12), ir, { at: [0, 2.2, 0] }));
  g.add(M(new THREE.TorusGeometry(0.33, 0.02, 8, 24), brass(0.25), { at: [0, 0.68, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.CircleGeometry(0.08, 16), glow('#ff9a4a', 2), { at: [0, 0.5, 0.31], cast: false }));
  return g;
}
// the stencil on the crate's front: what is in it
function crateStencil() {
  const tex = canvasTex(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(30,42,110,0.92)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `44px ${HEAVY}`; c.fillText('10 BRICKS', w / 2, 44); c.font = `34px ${HEAVY}`; c.fillText('50 LB', w / 2, 94); });
  return M(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.8 }), { cast: false });
}

export function buildCounter() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  g.add(room({ X0, X1, ZB, ZF: 6, H: 3.5, paper: '#eab44a', stripe: '#f2c45e', dado: '#1e3a9e', floor: '#a8703c', seed: 6 }));
  // the counter: panelled front, a dark top, a brass grille over its left half
  const wd = F.wood('#8a4a22', 12);
  g.add(M(rbox(4.6, CH - 0.06, 0.7, 0.02), wd, { at: [-0.4, (CH - 0.06) / 2, CZ] }));
  g.add(M(rbox(4.75, 0.06, 0.82, 0.015), F.wood('#4a2614', 13), { at: [-0.4, CH - 0.03, CZ] }));
  for (let i = 0; i < 6; i++) g.add(M(rbox(0.62, 0.6, 0.03, 0.01), F.wood('#a85a2a', 14 + i), { at: [-2.3 + i * 0.76, 0.5, CZ + 0.36] }));
  const grille = new THREE.Group();
  for (let i = 0; i < 18; i++) grille.add(M(cyl(0.012, 0.9, 8), brass(0.2), { at: [-2.55 + i * 0.1, CH + 0.45, CZ - 0.28] }));
  grille.add(M(rbox(1.9, 0.08, 0.05, 0.01), brass(0.22), { at: [-1.7, CH + 0.92, CZ - 0.28] }), M(rbox(1.9, 0.05, 0.05, 0.01), brass(0.22), { at: [-1.7, CH + 0.02, CZ - 0.28] }));
  const windowSign = signTex(['PARCEL POST'], { w: 512, h: 96, bg: POSTAL, fg: '#fff4dc', border: '#fff4dc', pad: 0.18 });
  const dk = matte('#2a2430');
  grille.add(M(rbox(1.0, 0.2, 0.03, 0.01), [dk, dk, dk, dk, new THREE.MeshStandardMaterial({ map: windowSign, roughness: 0.6 }), dk], { at: [-1.7, CH + 1.06, CZ - 0.28] }));
  g.add(grille);
  // on the counter: the scale, the stamp and ink pad, a ledger, sheets of stamps, an inkwell
  const scale = platformScale();
  at(scale, SCALE[0], CH, SCALE[2]);
  g.add(scale);
  const stamp = F.rubberStamp({ w: 0.18, d: 0.1 });
  at(stamp, -0.45, CH, CZ + 0.15, 0.3);
  g.add(stamp);
  g.add(at(F.inkPad(0.22, 0.12), -0.2, CH, CZ + 0.05, 0.2));
  const ledger = G(M(rbox(0.42, 0.05, 0.3, 0.01), paint('#c8302a', { roughness: 0.4 }), { at: [0, 0.025, 0] }), M(rbox(0.4, 0.045, 0.28, 0.005), matte('#fff4dc'), { at: [0.01, 0.026, 0] }));
  at(ledger, -1.0, CH, CZ - 0.05, -0.15);
  g.add(ledger);
  const sheetT = canvasTex(256, 192, (c, w, h) => { c.fillStyle = '#fff8e8'; c.fillRect(0, 0, w, h); const cols = ['#e8322d', '#1f8a5a']; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { c.fillStyle = cols[(i + j) % 2]; c.fillRect(10 + i * 40, 10 + j * 44, 32, 36); } });
  g.add(at(F.card(sheetT, 0.28, 0.2, { flat: true, rough: 0.7 }), -0.1, CH + 0.002, CZ + 0.15, 0.25));
  g.add(at(F.inkwell(), -1.2, CH, CZ, 0.1));
  // behind the counter: the pigeonholes under the office's sign, a clock, the rates poster, a flag
  const ph = pigeonholes();
  at(ph, -0.6, 1.1, ZB + 0.2);
  g.add(ph);
  g.add(M(rbox(2.8, 0.42, 0.06, 0.02), new THREE.MeshStandardMaterial({ map: signTex(['U.S. POST OFFICE  ·  VERNAL, UTAH'], { w: 1024, h: 150, bg: POSTAL, fg: '#fff4dc', border: '#fff4dc', pad: 0.2 }), roughness: 0.5 }), { at: [-0.6, 2.85, ZB + 0.06] }));
  g.add(M(rbox(2.6, 1.1, 0.5, 0.02), F.wood('#8a4a22', 22), { at: [-0.6, 0.55, ZB + 0.3] }));
  const clock = F.wallClock(0.22);
  clock.position.set(2.3, 2.75, ZB + 0.01);
  g.add(clock);
  const pp = poster([['PARCEL', 0.2, POSTAL], ['POST', 0.2, POSTAL], ['RATES BY ZONE', 0.08], ['UP TO 50 POUNDS', 0.075, '#c8302a']], { w: 0.85, h: 1.15 });
  pp.position.set(2.15, 1.6, ZB + 0.01);
  g.add(pp);
  const flag = canvasTex(256, 160, (c, w, h2) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#fff4ee' : '#d8282e'; c.fillRect(0, (i * h2) / 13, w, h2 / 13 + 1); } c.fillStyle = '#1e3a9e'; c.fillRect(0, 0, w * 0.42, (h2 * 7) / 13); });
  g.add(M(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshStandardMaterial({ map: flag, roughness: 0.7 }), { at: [-2.6, 2.5, ZB + 0.02], cast: false }));
  // the LIMIT sign hanging over the scale on two chains
  const signM = new THREE.MeshStandardMaterial({ map: signTex([{ t: 'PARCEL POST', size: 0.2, color: '#fff4dc' }, { t: 'LIMIT 50 LBS', size: 0.34, color: '#ffd23a' }], { w: 512, h: 256, bg: '#c8302a', fg: '#fff4dc', border: '#fff4dc', pad: 0.1 }), roughness: 0.35 });
  const ed = paint('#c8302a');
  const limit = M(rbox(0.9, 0.45, 0.04, 0.02), [ed, ed, ed, ed, signM, ed], { at: SIGN });
  limit.userData.floats = true; // (on its chains)
  g.add(limit);
  for (const s of [-1, 1]) g.add(M(cyl(0.006, 3.5 - SIGN[1] - 0.22, 6), steel(0.3), { at: [SIGN[0] + s * 0.38, (3.5 + SIGN[1] + 0.22) / 2, SIGN[2]] }));
  // the left wall: a window on the street, the stove and a bench; the right wall: the door, crates lining the floor
  const view = streetView(1.5, 1.9);
  view.position.set(X0 + 0.02, 1.85, 0.4);
  view.rotation.y = Math.PI / 2;
  g.add(view);
  const win = F.sashWindow({ w: 1.3, sill: 0.95, top: 2.8, wall: 0.24, color: '#fff4dc', curtain: '#c8302a' });
  win.position.set(X0 + 0.25, 0, 0.4);
  win.rotation.y = Math.PI / 2;
  g.add(win);
  g.add(at(stove(), -2.6, 0, 2.0));
  const bench = G(M(rbox(1.6, 0.06, 0.4, 0.015), F.wood('#a85a2a', 51), { at: [0, 0.46, 0] }), M(rbox(1.6, 0.4, 0.05, 0.015), F.wood('#a85a2a', 52), { at: [0, 0.75, -0.18] }), ...[-0.7, 0.7].map((x) => M(rbox(0.06, 0.46, 0.36, 0.01), F.wood('#8a4a22', 53), { at: [x, 0.23, 0] })));
  at(bench, X0 + 0.35, 0, 2.6, Math.PI / 2);
  g.add(bench);
  const door = F.officeDoor({ w: 1.0, h: 2.3, open: 0.0, base: POSTAL });
  door.position.set(X1 - 0.02, 0, 1.2);
  door.rotation.y = -Math.PI / 2;
  g.add(door);
  const lining = crateStack([...pileSpots([2.75, 0, -1.6], 2, 2, 3, { seed: 4, yaw: 0.1 }), ...pileSpots([2.95, 0, 2.6], 1, 2, 2, { seed: 5, yaw: -0.2 }), ...pileSpots([-2.6, 0, 0.6], 2, 2, 3, { seed: 6, yaw: 0.05 })], { seed: 2 });
  g.add(lining.g);
  g.add(at(mailSack(1), -2.6, 0, -1.6, 0.4), at(mailSack(2), -2.2, 0, -1.9, -0.3), at(mailSack(3), -2.85, 0, -1.1, 0.9));
  g.add(at(F.wasteBasket({ seed: 4, color: '#c8302a' }), -1.6, 0, -1.4));
  for (const x of [-1.8, 0.4]) { const p = F.pendant({ drop: 0.8, r: 0.2, lit: true }); p.position.set(x, 3.5, -0.4); p.userData.floats = true; g.add(p); } // (hung from the ceiling)
  const pl = new THREE.PointLight('#ffc98c', 2.2, 5, 2);
  pl.position.set(0.6, 2.6, -0.2);
  g.add(pl);

  // ---- the crate on the scale: nine wrapped bricks showing in its top layer's four, a slot for the tenth ----
  const crate = mailCrate({ open: true, seed: 3 });
  at(crate, ON[0], ON[1], ON[2], CRATE_YAW);
  g.add(crate);
  const sten = crateStencil();
  sten.position.set(-0.13, CRATE[1] * 0.52, CRATE[2] / 2 + 0.014);
  crate.add(sten);
  const slot = crate.children.find((o) => o.userData.brick === 0); // (the end nearest Coltharp, on its left)
  slot.visible = false;
  crate.updateMatrixWorld(true);
  const SLOT = slot.getWorldPosition(new THREE.Vector3()).sub(g.position).toArray();
  const tenth = wrappedBrick();
  g.add(tenth);

  // ================= people =================
  const clerk = cast.add('clerk', makeStickman(CLERK), { at: [-1.0, 0, -1.85], yaw: 0.45, face: 'calm' });
  clerk.at(W.most + 0.3).walkTo([-0.1, 0, -1.25], { speed: 1.4, yaw: 0.45 });
  const col = cast.add('coltharp', makeStickman(COLTHARP), { at: [0.85, 0, 0.1], yaw: 1.4, face: 'calm' }); // (left of the crate, facing the camera's side)
  col.at(-10).hold(tenth, { hand: 'L', grip: { pos: [0, 0, 0.05], rot: [0, 0, 0] }, carry: [0.4, 0.05, 0.8] });
  col.at(W.ten - 0.1).carry({ hand: 'L', carry: [0.5, 0.2, 0.85] }); // (he holds the tenth up to show it)
  col.at(-10).lookAt([1.25, 1.1, -0.38], { dur: Infinity });
  col.at(W.ten).lookAt([2.6, 1.6, 2.8], { dur: 0.3 }).face('smug');
  col.at(W.wrapped).face('happy'); // (he keeps his eyes on us while he lays it in)
  col.at(W.paper - 0.25).putDown(tenth, [SLOT[0], SLOT[1] + 0.2, SLOT[2]], { hand: 'L', rot: [0, Math.PI / 2 + CRATE_YAW, Math.PI / 2], dur: DROP_T - 0.05 - (W.paper - 0.25) });
  cast.attach(tenth, DROP_T, null, { place: SLOT, stage: g, rot: [0, Math.PI / 2 + CRATE_YAW, Math.PI / 2] }); // (he lets go over its slot; it drops in)
  col.at(DROP_T + 0.1).lookAt([1.25, CH + 0.75, CZ - 0.05], { dur: 0.6 }).face('happy');
  col.at(DROP_T + 0.3).walkTo([1.3, 0, 0.5], { speed: 0.9, yaw: -0.15 }); // (a step back from the counter, to the lens)
  col.at(W.clerk).lookAt([1.0, 1.6, 3.5], { dur: Infinity }).face('calm'); // (he smiles at us while the clerk mocks him)
  col.at(W.package + 0.1).face('smug');
  col.at(W.rest + 0.15).handsOnHips();
  col.at(W.rest + 0.05).face(['iris', 'one', 'side']); // (round eyes, one eyebrow up, mouth to one side at 'the rest of the bank'; a shrug lifts his feet off the floor)

  clerk.at(-10).lookAt([-0.9, 1.0, -2.3], { dur: Infinity });
  clerk.at(W.most + 0.3).lookAt([ON[0], ON[1] + 0.2, ON[2]], { dur: 0.5 }).face('deadpan');
  clerk.at(W.eyed - 0.1).lookAt([ON[0] + 0.1, ON[1] + 0.25, ON[2]], { dur: 0.3 }).face('think');
  clerk.at(W.thats - 0.1).lookAt(col, { dur: 0.35 }).face('deadpan');
  clerk.at(W.thats - 0.02).says(W.package + 0.35 - W.thats);
  clerk.at(W.wheres - 0.02).says(W.bank3 + 0.25 - W.wheres).face('stern');
  clerk.at(W.wheres + 0.05).point([3.0, 1.0, 1.4], { hand: 'R', hold: 1.0 });

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  dust.burst(DROP_T, [SLOT[0], SLOT[1] + 0.08, SLOT[2] + 0.1], { count: 5, size: 0.16, color: '#fff0d2', life: 0.6, spread: 0.25, opacity: 0.4, seed: 3 });
  const steam = smoke({ at: [-2.6, 3.4, 2.0], rate: 3, life: 2, rise: 0.4, size: [0.1, 0.5], opacity: 0.12, seed: 9 });
  g.add(steam.g);
  const stars = glint([{ at: [SCALE[0] - 0.12, CH + 0.92, SCALE[2] - 0.17], size: 0.25, t0: W.pounds + 0.05 }, { at: [SIGN[0] + 0.36, SIGN[1] + 0.2, SIGN[2] + 0.04], size: 0.3, t0: W.allowed }]);
  g.add(stars.g);
  const needle = scale.userData.needle;
  timed.push((t) => {
    dust.update(t); steam.update(t); stars.update(t);
    // the needle: at 45 with nine bricks, over to 50 with an overshoot and a wobble as the tenth lands
    const k = t < DROP_T ? 0 : back(clamp01((t - DROP_T) / 0.3)) + 0.04 * Math.sin((t - DROP_T) * 18) * Math.exp(-(t - DROP_T) * 4);
    const lb = 45 + 5 * k;
    needle.rotation.z = Math.PI * 0.75 - (lb / 50) * Math.PI * 1.5;
  });

  const shots = [
    // TEN TO A CRATE: high over the open crate ("crate", "ten"), down to his hand laying the tenth in ("paper"), the
    // dial swinging to 50 ("50 pounds"), up to the LIMIT sign ("allowed")
    { name: 'counter: each crate held ten, wrapped in paper, fifty pounds, the most the mail allowed', from: CUT.counter, to: CUT.clerk, in: 'whip', dir: 1, mood: PO_ROOM, shadow: 9,
      T: [CUT.counter, W.crate + 0.1, W.ten + 0.15, W.wrapped + 0.1, W.pounds, W.allowed + 0.08, CUT.clerk],
      // (an arc at 3.2 m round Coltharp and the crate, so his head stays under 40% of the frame; then in on the dial from the left)
      pos: [[3.4, 2.05, 2.0], [3.1, 2.0, 2.4], [2.75, 2.0, 2.7], [2.4, 1.95, 2.9], [2.5, 1.75, 3.35], [1.95, 2.3, 3.25], [1.95, 2.31, 3.27]],
      look: [[1.05, 1.08, -0.3], [1.05, 1.1, -0.3], [1.0, 1.18, -0.2], [1.0, 1.15, -0.3], [1.05, 1.5, -0.6], [1.25, 2.62, -1.15], [1.25, 2.62, -1.15]],
      fov: [42, 42, 42, 42, 42, 42, 42], focus: [3.3, 3.2, 3.1, 3.2, 4.1, 4.4, 4.4], K: [60, 80, 100, 120, 110, 80, 80], band: 0.05, pace: 'push', drift: 0.04 },
    // THE CLERK: on to the clerk peering over his glasses ("eyed"), out to the two of them ("package"), round as he
    // points at the door ("rest of the bank")
    { name: "counter: a clerk eyed the first crate; that's a package; where's the rest of the bank?", from: CUT.clerk, to: CUT.piled, in: 'fly', w: 0.4, mood: PO_ROOM, shadow: 9,
      T: [CUT.clerk, W.eyed + 0.15, W.package + 0.1, W.rest + 0.15, CUT.piled],
      pos: [[0.85, 1.7, 2.3], [0.65, 1.62, 2.4], [1.0, 1.65, 3.5], [1.6, 1.6, 3.45], [1.65, 1.6, 3.4]],
      look: [[0.0, 1.35, -1.2], [-0.07, 1.35, -1.25], [0.6, 1.15, -0.4], [0.65, 1.15, -0.35], [0.67, 1.15, -0.35]],
      fov: [40, 40, 46, 46, 46], focus: [3.2, 3.6, 4.0, 3.8, 3.75], K: [80, 90, 70, 70, 70], band: 0.05, pace: 'push', drift: 0.04 },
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
