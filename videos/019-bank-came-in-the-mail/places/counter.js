// 019 place: the POST OFFICE COUNTER, Vernal, 1916. Pigeonholes and mail sacks, a brass grille, a platform scale on
// the counter, crates already lining the floor by the door. ONE flight (CUT.s4): Coltharp sets the first crate on the
// scale; the clerk eyes it ("That's a package"), asks where the rest will go and points at the door; in on the open
// crate: Coltharp lifts out a paper-wrapped brick, ten to a crate, and the clerk stamps the label.
// Local space: floor y = 0, back wall z = -2.8, side walls x = -3.4 and 3.4, counter along x at z = -0.6.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, plankTex, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint, puffs, smoke } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman, back } from '@kit/actor';
import { room, streetView, poster, mailCrate, pileSpots, crateStack, wrappedBrick, CRATE, COLTHARP, CLERK, POSTAL, HEAVY, TAU, clamp01 } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const PO_MOOD = {
  ...MOOD.ROOM, sunDir: dir(-24, 44), sun: '#ffdcae', sunI: 2.5,
  top: '#9a8a74', hor: '#e8d6b4', gnd: '#5c4a3a', glow: 1.0, disc: 0, envI: 0.9,
  haze: '#d2b894', hazeD: 0.012, charTint: '#fff4de', charShadow: [0.8, 0.77, 0.8], bloom: 0.55, exposure: 1.02, sat: 1.08,
};
const ZB = -2.8, X0 = -3.4, X1 = 3.4;
const CH = 1.05, CZ = -0.6; // counter height and its line
const SCALE = [1.0, CH, CZ]; // the platform scale on the counter
const PLAT = 0.16; // platform height above the counter
export const LAND_T = W.first + 0.05; // the crate lands on the scale (a sound is placed here)
export const STAMP_T = W.crate2 + 0.02; // the clerk stamps the label
const LIFT_T = W.wrapped - 0.1; // Coltharp lifts a wrapped brick out

function pigeonholes() {
  const g = new THREE.Group(), wd = F.wood('#7a4a2a', 41), r = rng(7);
  const cols = 9, rows = 7, cw = 0.26, ch = 0.2, d = 0.32, W2 = cols * cw, H2 = rows * ch;
  g.add(M(rbox(W2 + 0.1, H2 + 0.1, 0.03, 0.01), wd, { at: [0, H2 / 2, -d / 2] }));
  for (let i = 0; i <= cols; i++) g.add(M(rbox(0.02, H2, d, 0.004, 1), wd, { at: [-W2 / 2 + i * cw, H2 / 2, 0] }));
  for (let j = 0; j <= rows; j++) g.add(M(rbox(W2, 0.02, d, 0.004, 1), wd, { at: [0, j * ch, 0] }));
  g.add(M(rbox(W2 + 0.16, 0.08, d + 0.06, 0.01), wd, { at: [0, H2 + 0.04, 0.01] }));
  const papers = ['#f2ecdc', '#e9dcc0', '#dfe6ee', '#f4e6c8'];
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
  g.add(M(lathe([[0, 0], [0.24, 0.02], [0.3, 0.22], [0.27, 0.5], [0.14, 0.66], [0.05, 0.72], [0.07, 0.8], [0, 0.82]], 18), matte('#cbbf9f', 0.95), { scale: [s, s * (0.85 + r() * 0.3), s * 0.85] }));
  const lab = canvasTex(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#3a5f8a'; c.font = `46px ${HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('U.S. MAIL', w / 2, h / 2); });
  g.add(M(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshStandardMaterial({ map: lab, transparent: true, roughness: 0.9 }), { at: [0, 0.3 * s, 0.27 * s], rot: [-0.08, 0, 0], cast: false }));
  g.add(M(new THREE.TorusGeometry(0.06, 0.014, 6, 14), brass(0.3), { at: [0, 0.74 * s, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  return g;
}
function platformScale() {
  const g = new THREE.Group(), body = paint('#2f4a3a', { roughness: 0.3 });
  g.add(M(rbox(0.8, 0.1, 0.55, 0.02), body, { at: [0, 0.05, 0] }));
  g.add(M(rbox(0.72, 0.03, 0.48, 0.008), brass(0.22), { at: [0, PLAT - 0.015, 0] }));
  for (const [x, z] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]]) g.add(M(cyl(0.02, 0.05, 8), steel(0.3), { at: [x, 0.115, z] }));
  // dial tower at the back, facing +z
  g.add(M(rbox(0.12, 0.5, 0.1, 0.02), body, { at: [0, 0.35, -0.24] }));
  const face = new THREE.Group();
  face.position.set(0, 0.75, -0.22);
  g.add(face);
  face.add(M(cyl(0.24, 0.08, 36), body, { rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(0.235, 0.018, 8, 36), brass(0.18), { at: [0, 0, 0.04] }));
  const tex = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(128, 128, 126, 0, TAU); c.fill();
    c.strokeStyle = '#2a2430'; c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `22px ${HEAVY}`;
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.75 + 1.5 * (i / 10)); c.lineWidth = i % 2 ? 2 : 4; c.beginPath(); c.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); c.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); c.stroke(); if (i % 2 === 0) c.fillText(String(i * 5), 128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); }
    c.fillStyle = '#b3262a'; c.font = `24px ${HEAVY}`; c.fillText('LB', 128, 190);
  });
  face.add(M(new THREE.CircleGeometry(0.215, 36), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), { at: [0, 0, 0.041], cast: false }));
  const needle = new THREE.Group();
  needle.position.z = 0.05;
  needle.add(M(rbox(0.012, 0.17, 0.006, 0.003, 1), paint('#b3262a'), { at: [0, 0.07, 0], cast: false }), M(cyl(0.02, 0.012, 12), brass(0.2), { rot: [Math.PI / 2, 0, 0], cast: false }));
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
function stampMark() {
  const tex = canvasTex(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = c.fillStyle = 'rgba(160,30,40,0.92)'; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); c.font = `44px ${HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VERNAL', w / 2, 48); c.font = `30px ${HEAVY}`; c.fillText('1916', w / 2, 92); });
  return M(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -3 }), { cast: false });
}

export function buildCounter() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  g.add(room({ X0, X1, ZB, ZF: 6, H: 3.5, paper: '#c9b994', stripe: '#bfae88', dado: '#5a3a26', floor: '#7a5a3c', seed: 6 }));
  // the counter: panelled front, a dark top, a brass grille over its left half
  const wd = F.wood('#6a3c24', 12);
  g.add(M(rbox(4.6, CH - 0.06, 0.7, 0.02), wd, { at: [-0.4, (CH - 0.06) / 2, CZ] }));
  g.add(M(rbox(4.75, 0.06, 0.82, 0.015), F.wood('#3a2218', 13), { at: [-0.4, CH - 0.03, CZ] }));
  for (let i = 0; i < 6; i++) g.add(M(rbox(0.62, 0.6, 0.03, 0.01), F.wood('#7a4a2a', 14 + i), { at: [-2.3 + i * 0.76, 0.5, CZ + 0.36] }));
  const grille = new THREE.Group();
  for (let i = 0; i < 18; i++) grille.add(M(cyl(0.012, 0.9, 8), brass(0.2), { at: [-2.55 + i * 0.1, CH + 0.45, CZ - 0.28] }));
  grille.add(M(rbox(1.9, 0.08, 0.05, 0.01), brass(0.22), { at: [-1.7, CH + 0.92, CZ - 0.28] }), M(rbox(1.9, 0.05, 0.05, 0.01), brass(0.22), { at: [-1.7, CH + 0.02, CZ - 0.28] }));
  const windowSign = signTex(['PARCEL POST'], { w: 512, h: 96, bg: POSTAL, fg: '#f4ecd8', border: '#f4ecd8', pad: 0.18 });
  grille.add(M(rbox(1.0, 0.2, 0.03, 0.01), [matte('#2a2430'), matte('#2a2430'), matte('#2a2430'), matte('#2a2430'), new THREE.MeshStandardMaterial({ map: windowSign, roughness: 0.6 }), matte('#2a2430')], { at: [-1.7, CH + 1.06, CZ - 0.28] }));
  g.add(grille);
  // on the counter: the scale, the stamp and ink pad, a ledger, stamps, a pen
  const scale = platformScale();
  at(scale, SCALE[0], CH, SCALE[2]);
  g.add(scale);
  const stamp = F.rubberStamp({ w: 0.18, d: 0.1 });
  stamp.traverse((o) => { if (o.isMesh && !o.userData.hull) o.castShadow = true; });
  at(stamp, -0.45, CH, CZ + 0.15, 0.3);
  g.add(stamp);
  g.add(at(F.inkPad(0.22, 0.12), -0.2, CH, CZ + 0.05, 0.2));
  const ledger = G(M(rbox(0.42, 0.05, 0.3, 0.01), paint('#3a5f8a', { roughness: 0.5 }), { at: [0, 0.025, 0] }), M(rbox(0.4, 0.045, 0.28, 0.005), matte('#efe6cf'), { at: [0.01, 0.026, 0] }));
  at(ledger, -1.0, CH, CZ - 0.05, -0.15);
  g.add(ledger);
  const sheetT = canvasTex(256, 192, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); const cols = ['#c44140', '#3a7a4a']; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { c.fillStyle = cols[(i + j) % 2]; c.fillRect(10 + i * 40, 10 + j * 44, 32, 36); } });
  g.add(at(F.card(sheetT, 0.28, 0.2, { flat: true, rough: 0.7 }), -0.1, CH + 0.002, CZ + 0.15, 0.25));
  g.add(at(F.inkwell(), -1.2, CH, CZ, 0.1));
  // behind the counter: the pigeonholes under a sign, a wall clock; left wall: window, stove and bench; right: the door
  const ph = pigeonholes();
  at(ph, -0.6, 1.1, ZB + 0.2);
  g.add(ph);
  g.add(M(rbox(2.8, 0.42, 0.06, 0.02), new THREE.MeshStandardMaterial({ map: signTex(['U.S. POST OFFICE  ·  VERNAL, UTAH'], { w: 1024, h: 150, bg: POSTAL, fg: '#f4ecd8', border: '#f4ecd8', pad: 0.2 }), roughness: 0.5 }), { at: [-0.6, 2.85, ZB + 0.06] }));
  g.add(M(rbox(2.6, 1.1, 0.5, 0.02), F.wood('#6a3c24', 22), { at: [-0.6, 0.55, ZB + 0.3] }));
  const clock = F.wallClock(0.22);
  clock.position.set(1.7, 2.55, ZB + 0.01);
  g.add(clock);
  const pp = poster([['PARCEL', 0.2, POSTAL], ['POST', 0.2, POSTAL], ['RATES BY ZONE', 0.08], ['UP TO 50 POUNDS', 0.075, '#7a2f2b']], { w: 0.85, h: 1.15 });
  pp.position.set(1.65, 1.6, ZB + 0.01);
  g.add(pp);
  const flag = canvasTex(256, 160, (c, w, h2) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4efe2' : '#b8282e'; c.fillRect(0, (i * h2) / 13, w, h2 / 13 + 1); } c.fillStyle = '#2c3a6a'; c.fillRect(0, 0, w * 0.42, (h2 * 7) / 13); });
  g.add(M(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshStandardMaterial({ map: flag, roughness: 0.7 }), { at: [2.75, 2.5, ZB + 0.02], cast: false }));
  const view = streetView(1.5, 1.9);
  view.position.set(X0 + 0.02, 1.85, 0.4);
  view.rotation.y = Math.PI / 2;
  g.add(view);
  const win = F.sashWindow({ w: 1.3, sill: 0.95, top: 2.8, wall: 0.24, color: '#e6dcc4', curtain: '#3a5f8a' });
  win.position.set(X0 + 0.25, 0, 0.4);
  win.rotation.y = Math.PI / 2;
  g.add(win);
  g.add(at(stove(), -2.6, 0, 2.0));
  const bench = G(M(rbox(1.6, 0.06, 0.4, 0.015), F.wood('#7a4a2a', 51), { at: [0, 0.46, 0] }), M(rbox(1.6, 0.4, 0.05, 0.015), F.wood('#7a4a2a', 52), { at: [0, 0.75, -0.18] }), ...[-0.7, 0.7].map((x) => M(rbox(0.06, 0.46, 0.36, 0.01), F.wood('#6a3c24', 53), { at: [x, 0.23, 0] })));
  at(bench, X0 + 0.35, 0, 2.6, Math.PI / 2);
  g.add(bench);
  // the door on the right wall, and crates already lining the floor beside it
  const door = F.officeDoor({ w: 1.0, h: 2.3, open: 0.0, base: '#3a5f8a' });
  door.position.set(X1 - 0.02, 0, 1.2);
  door.rotation.y = -Math.PI / 2;
  g.add(door);
  const lining = crateStack([...pileSpots([2.7, 0, -1.6], 2, 2, 3, { seed: 4, yaw: 0.1 }), ...pileSpots([2.9, 0, 2.6], 1, 2, 2, { seed: 5, yaw: -0.2 }), ...pileSpots([-2.6, 0, 0.6], 2, 2, 3, { seed: 6, yaw: 0.05 })], { seed: 2 });
  g.add(lining.g);
  g.add(at(mailSack(1), -2.6, 0, -1.6, 0.4), at(mailSack(2), -2.2, 0, -1.9, -0.3), at(mailSack(3), -2.85, 0, -1.1, 0.9));
  g.add(at(F.wasteBasket({ seed: 4 }), -1.6, 0, -1.4));
  for (const x of [-1.8, 0.6]) { const p = F.pendant({ drop: 0.8, r: 0.2, lit: true }); p.position.set(x, 3.5, -0.4); g.add(p); }
  const pl = new THREE.PointLight('#ffd9a0', 2.0, 5, 2);
  pl.position.set(0.6, 2.6, -0.2);
  g.add(pl);

  // ================= people =================
  const clerk = cast.add('clerk', makeStickman(CLERK), { at: [0.3, 0, -1.25], yaw: 0.3, face: 'deadpan' });
  const col = cast.add('coltharp', makeStickman(COLTHARP), { at: [1.75, 0, 0.2], yaw: -0.55, face: 'calm' });
  const crate = mailCrate({ open: true, seed: 3 });
  g.add(crate);
  // the brick he lifts out is the crate's fourth: swap it for a loose one when the crate lands
  const inner = crate.children.filter((o) => o.userData.brick !== undefined);
  const swap = inner[3];
  const loose = wrappedBrick();
  g.add(loose);
  const ON = [SCALE[0], CH + PLAT, SCALE[2] + 0.02];
  col.at(-10).hold(crate, { hand: 'R', grip: { pos: [0.08, -0.1, 0.12], rot: [0, 0, 0] }, carry: [0.05, -0.22, 0.72] });
  col.at(-10).lookAt(clerk, { dur: Infinity });
  col.at(LAND_T - 0.36).putDown(crate, ON, { hand: 'R', rot: [0, 0.12, 0] });
  if (swap) loose.position.set(ON[0] + swap.position.x * Math.cos(0.12), ON[1] + swap.position.y, ON[2] - swap.position.x * Math.sin(0.12));
  loose.rotation.set(0, Math.PI / 2 + 0.12, Math.PI / 2);
  col.at(W.package + 0.1).face('smug');
  col.at(W.other).shrug(0.9);
  col.at(LIFT_T).pickUp(loose, { hand: 'L', grip: { pos: [0, 0, 0.05], rot: [0, 0, 0] }, carry: [0.25, 0.1, 0.8] });
  col.at(LIFT_T + 0.4).lookAt(loose, { dur: 1.0 }).after(1.0).lookAt([1.25, 1.8, 3.0]);

  clerk.at(-10).lookAt(col, { dur: 0.5 });
  clerk.at(W.eyed - 0.05).lookAt(() => [ON[0], ON[1] + 0.2, ON[2]], { dur: 1.0 }).face('think');
  clerk.at(W.thats - 0.05).lookAt(col, { dur: Infinity }).face('deadpan');
  clerk.at(W.thats - 0.02).says(0.5);
  clerk.at(W.where - 0.02).says(1.55).face('stern');
  clerk.at(W.where + 0.15).point([3.0, 1.2, 1.0], { hand: 'R', hold: 1.3 });
  // the stamp: off the counter, onto the crate's label
  const LABEL = [ON[0] + 0.04, ON[1] + CRATE[1] * 0.55, ON[2] + CRATE[2] / 2 + 0.03];
  clerk.at(W.each - 0.05).pickUp(stamp, { hand: 'R', grip: { pos: [0, 0.02, 0.05], rot: [Math.PI, 0, 0] } });
  clerk.at(W.each + 0.3).lookAt(LABEL, { dur: Infinity });
  clerk.at(STAMP_T - 0.5).hammer([LABEL[0], LABEL[1] + 0.1, LABEL[2] + 0.04], { times: [STAMP_T], hand: 'R', lift: 0.4 });
  const mark = stampMark();
  mark.position.set(LABEL[0] + 0.02, LABEL[1] - 0.06, LABEL[2] - 0.012);
  mark.rotation.z = 0.06;
  g.add(mark);

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  dust.burst(LAND_T, [ON[0], ON[1] + 0.05, ON[2] + 0.2], { count: 6, size: 0.2, color: '#efe2c8', life: 0.6, spread: 0.35, opacity: 0.4, seed: 3 });
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.18, color: '#d8c8a8', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 50) });
  const steam = smoke({ at: [-2.6, 3.4, 2.0], rate: 3, life: 2, rise: 0.4, size: [0.1, 0.5], opacity: 0.12, seed: 9 });
  g.add(steam.g);
  const stars = glint([{ at: [SCALE[0] - 0.12, CH + 0.92, SCALE[2] - 0.17], size: 0.25, t0: LAND_T + 0.35 }]);
  g.add(stars.g);
  const needle = scale.userData.needle;
  timed.push((t) => {
    dust.update(t); steam.update(t); stars.update(t);
    // the needle: 0 until the crate lands, then over to 50 with an overshoot and a wobble
    const k = t < LAND_T ? 0 : back(clamp01((t - LAND_T) / 0.35)) + 0.03 * Math.sin((t - LAND_T) * 18) * Math.exp(-(t - LAND_T) * 4);
    needle.rotation.z = Math.PI * 0.75 - k * Math.PI * 1.5;
    if (swap) swap.visible = t < LAND_T + 0.01;
    loose.visible = t >= LAND_T + 0.01;
    mark.visible = t >= STAMP_T;
  });

  const shots = [
    // ONE flight: the clerk, the crate on the scale, his two lines, the door with its crates, in on the open crate
    { name: 'counter: that\'s a package; ten to a crate', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: PO_MOOD, shadow: 9,
      T: [CUT.s4, W.first, W.thats, W.where + 0.2, W.other, W.wrapped, W.ten, CUT.s5],
      pos: [[1.0, 1.9, 6.6], [1.0, 1.9, 5.8], [1.0, 1.95, 5.1], [1.0, 2.0, 4.6], [1.0, 2.05, 4.2], [1.0, 2.1, 3.9], [1.0, 2.15, 3.6], [1.0, 2.2, 3.4]],
      look: [[1.0, 1.35, -0.6], [1.0, 1.35, -0.6], [1.0, 1.35, -0.6], [1.0, 1.35, -0.6], [1.0, 1.3, -0.6], [1.0, 1.25, -0.55], [1.0, 1.22, -0.5], [1.0, 1.2, -0.5]],
      fov: [48, 48, 48, 48, 48, 49, 50, 50], focus: [7.2, 6.4, 5.7, 5.2, 4.7, 4.1, 3.5, 3.3], K: [70, 70, 70, 70, 70, 60, 60, 60], pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['10 BRICKS = 50 LB', { at: [ON[0] + 0.3, ON[1] + 0.55, ON[2] + 0.35], from: W.ten, to: CUT.s5 - 0.05, size: 0.052, rim: '#f6c35a' }],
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
