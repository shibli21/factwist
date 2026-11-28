// 017 place: the notary's OFFICE of Andre-Francois Raffray in Arles. Two visits, one flight each:
//   flight 3 (CUT.s3)  1965: she signs the life sale; 2,500 francs a month; he lifts the key; 90 and 47; he does the
//                      maths on his pad; "a bargain"
//   flight 6 (CUT.s6)  about 1990: Raffray, grey now, adds one more envelope to the towers of them
// Local space: floor y = 0, back wall (with the window) at z = -3.0, side walls at x = -3.4 and +3.4, the fourth wall
// missing: every camera stands at +z and looks toward -z. Raffray sits behind the desk facing +z; Calment sits at its
// left end, turned three-quarters to the camera. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { envelope, envelopePile, flatKey, wallCalendar, arlesSkyline } from '../props.js';
import { CALMENT, RAFFRAY } from '../cast.js';
import { pullBack } from '../pull.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const X0 = -3.4, X1 = 3.4, ZB = -3.0, ZF = 7, H = 3.4, WT = 0.24;
const WIN = { x: 1.25, w: 1.7, sill: 0.9, top: 2.95 };
const DESK = { x: 0, z: -0.95, w: 1.9, d: 1.0, h: 0.85 };
const TOP = DESK.h;
const between = (t, a, b) => t >= a && t < b;
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// a bright afternoon: the sun comes in through the window behind the desk, from the right
export const OFFICE_MOOD = {
  ...MOOD.ROOM, sunDir: dir(205, 28), sun: '#ffe0b4', sunI: 4.4,
  top: '#9aa08a', hor: '#efdcb4', gnd: '#5a4a3a', glow: 1.2, disc: 0, envI: 0.8,
  haze: '#d8c09a', hazeD: 0.012, charTint: '#fff4e0', charShadow: [0.84, 0.8, 0.84], bloom: 0.6, exposure: 1.05, sat: 1.08,
};
const OFFICE_90 = { ...OFFICE_MOOD, sunDir: dir(225, 20), sun: '#ffcf96', exposure: 1.05 };

const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

function wainscot(len, hgt = 1.0) {
  const g = new THREE.Group(), wd = F.wood('#5c3a24', 401), dk = F.wood('#4a2e1c', 402);
  g.add(M(new THREE.BoxGeometry(len, hgt, 0.03), wd, { at: [len / 2, hgt / 2, 0.015] }));
  g.add(M(rbox(len, 0.14, 0.05, 0.012, 1), dk, { at: [len / 2, 0.07, 0.035] }), M(rbox(len, 0.06, 0.07, 0.014, 1), dk, { at: [len / 2, hgt, 0.035] }));
  const n = Math.max(1, Math.round(len / 0.7));
  for (let i = 0; i < n; i++) g.add(M(rbox(len / n - 0.16, hgt - 0.4, 0.014, 0.006, 1), F.wood('#6a4428', 403 + i), { at: [(i + 0.5) * (len / n), hgt / 2 + 0.03, 0.035], cast: false }));
  return g;
}
// green damask wallpaper
const paperTex = canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#3f5f4c'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(220,200,140,0.16)';
  for (const [x, y] of [[64, 64], [192, 192], [192, 64], [64, 192]]) { c.beginPath(); c.ellipse(x, y, 22, 34, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, y - 40, 8, 12, 0, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(220,200,140,0.1)'; c.lineWidth = 3; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
}, { repeat: [10, 5] });

// the pad Raffray does his sums on: written, and a blank sheet that slides off it as he writes
const sumsTex = canvasTex(384, 512, (c, w, h) => {
  c.fillStyle = '#f6f0de'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(80,120,170,0.35)'; c.lineWidth = 2; for (let y = 60; y < h; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.fillStyle = '#1d2a5a'; c.font = `46px ${F.CHALK}`;
  c.fillText('2 500 F', 40, 120);
  c.fillText('x 12 mois', 40, 200);
  c.fillText('x 3 ans ?', 40, 280);
  c.lineWidth = 5; c.strokeStyle = '#1d2a5a'; c.beginPath(); c.moveTo(30, 310); c.lineTo(330, 310); c.stroke();
  c.fillStyle = '#b3262a'; c.font = `52px ${F.CHALK}`; c.fillText('= 90 000 F', 40, 380);
  c.strokeStyle = '#b3262a'; c.lineWidth = 5; c.beginPath(); c.ellipse(190, 368, 175, 52, -0.04, 0, TAU); c.stroke();
});
function contractTex() {
  return F.typedTex({ seed: 61, head: ['VENTE', 'EN VIAGER'], sub: 'ARLES, 1965', lines: 12, headSize: 0.07 });
}
function plateTex() {
  return signTex([{ t: 'Me A.-F. RAFFRAY', size: 0.8 }, { t: 'NOTAIRE', size: 0.62 }], { w: 512, h: 160, bg: '#2a2026', fg: '#f2c86a', border: '#f2c86a', pad: 0.14 });
}
// a notary's safe: green-black enamel with gold lines, a brass dial and handle, hinges, a maker's plate, feet
function safe() {
  const g = new THREE.Group(), body = paint('#23362c', { roughness: 0.3 }), gold = brass(0.2);
  g.add(M(rbox(0.85, 1.15, 0.7, 0.04), body, { at: [0, 0.65, 0] }));
  const face = canvasTex(256, 340, (c, w, h) => { c.fillStyle = '#23362c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9b45a'; c.lineWidth = 4; c.strokeRect(16, 16, w - 32, h - 32); c.lineWidth = 2; c.strokeRect(26, 26, w - 52, h - 52); for (const [x, y] of [[26, 26], [w - 26, 26], [26, h - 26], [w - 26, h - 26]]) { c.beginPath(); c.arc(x, y, 9, 0, TAU); c.stroke(); } });
  g.add(M(new THREE.PlaneGeometry(0.75, 1.02), mapped(face, 0.35), { at: [0, 0.66, 0.352], cast: false }));
  g.add(M(cyl(0.09, 0.04, 28), gold, { at: [0.05, 0.85, 0.37], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.03, 0.06, 12), gold, { at: [0.05, 0.85, 0.4], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(pipe([[0.05, 0.6, 0.36], [0.05, 0.6, 0.44], [0.2, 0.6, 0.44], [0.2, 0.6, 0.36]], 0.018, 8, 12), gold));
  for (const y of [0.3, 1.0]) g.add(M(cyl(0.025, 0.14, 10), gold, { at: [-0.41, y, 0.34] }));
  g.add(M(rbox(0.26, 0.08, 0.01, 0.004), gold, { at: [0, 1.1, 0.355] }));
  for (const x of [-0.34, 0.34]) for (const z of [-0.26, 0.26]) g.add(M(new THREE.SphereGeometry(0.05, 10, 8), gold, { at: [x, 0.04, z] }));
  g.add(F.blob(1.1, 1.0, { opacity: 0.45 }));
  return g;
}
const MAP = (c, w, h) => { // a framed old map of Arles: the Rhone, the arena, streets
  c.fillStyle = '#eadcb8'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#6a8ab0'; c.lineWidth = 22; c.beginPath(); c.moveTo(w * 0.1, 0); c.bezierCurveTo(w * 0.3, h * 0.4, w * 0.05, h * 0.6, w * 0.25, h); c.stroke();
  c.strokeStyle = 'rgba(90,60,40,0.55)'; c.lineWidth = 3; const q = rng(4);
  for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(w * (0.3 + q() * 0.6), h * q()); c.lineTo(w * (0.3 + q() * 0.6), h * q()); c.stroke(); }
  c.strokeStyle = '#8a4a2a'; c.lineWidth = 6; c.beginPath(); c.ellipse(w * 0.65, h * 0.4, w * 0.1, h * 0.07, 0, 0, TAU); c.stroke();
  c.fillStyle = '#5a3a26'; c.font = `24px ${F.HEAVY}`; c.fillText('ARLES', w * 0.55, h * 0.9);
};

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  const wallM = mapped(paperTex, 0.9), ceil = matte('#e6dcc6', 0.95);

  // ---- shell: parquet, papered walls with panelling, a ceiling with a cornice ----
  const fl = F.parquetTex('#9a6236', 7).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(8 / 1.6, (ZF - ZB) / 1.6); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(8, ZF - ZB), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 1.1 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (ZF + ZB) / 2], cast: false }));
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0 - WT, wx0, 0, H + 0.2, ZB - WT, ZB, wallM), box(wx1, X1 + WT, 0, H + 0.2, ZB - WT, ZB, wallM), box(wx0, wx1, 0, WIN.sill, ZB - WT, ZB, wallM), box(wx0, wx1, WIN.top, H + 0.2, ZB - WT, ZB, wallM));
  g.add(box(X0 - WT, X0, 0, H + 0.2, ZB - WT, ZF, wallM), box(X1, X1 + WT, 0, H + 0.2, ZB - WT, ZF, wallM), box(X0 - WT, X1 + WT, H, H + 0.2, ZB - WT, ZF, ceil));
  for (const [x, z, ry, len] of [[X0, ZB, 0, wx0 - 0.1 - X0], [wx1 + 0.1, ZB, 0, X1 - wx1 - 0.1], [X0, ZF, Math.PI / 2, ZF - ZB], [X1, ZB, -Math.PI / 2, ZF - ZB]]) g.add(at(wainscot(len), x, 0, z, ry));
  g.add(at(wainscot(WIN.w + 0.2, 0.8), wx0 - 0.1, 0, ZB, 0));
  const trim = F.wood('#4a2e1c', 404);
  g.add(box(X0, X1, H - 0.14, H, ZB, ZB + 0.1, trim, { cast: false }), box(X0, X0 + 0.1, H - 0.14, H, ZB, ZF, trim, { cast: false }), box(X1 - 0.1, X1, H - 0.14, H, ZB, ZF, trim, { cast: false }));

  // ---- window and Arles beyond ----
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: 2.55, wall: WT, color: '#e6dcc6', curtain: '#7a2f2b' });
  win.position.set(WIN.x, 0, ZB);
  g.add(win);
  const sky = arlesSkyline({ seed: 13, n: 12, span: 60, z: -18 });
  sky.position.set(WIN.x, -6, ZB);
  g.add(sky);
  g.add(at(F.radiator({ w: 1.2 }), WIN.x, 0, ZB + 0.12));

  // ---- the desk and what is on it ----
  const desk = F.desk({ w: DESK.w, d: DESK.d, h: DESK.h, base: F.WALNUT, leather: '#7a2f2b' });
  at(desk, DESK.x, 0, DESK.z);
  g.add(desk);
  const on = (o, x, z, ry = 0, y = TOP) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  const lamp = on(F.bankersLamp(), 0.72, -1.3, -0.4);
  on(F.telephone(), -0.62, -1.3, 0.4);
  on(F.tray('IN', 5), 0.82, -0.75, -0.1);
  on(F.inkwell(), -0.1, -1.32, 0);
  on(F.calculator({ color: '#5a4a3a' }), 0.68, -1.28, -0.2); // (clear of the key and the 1990 pile, which are within his reach)
  on(F.rubberStamp({ w: 0.2, d: 0.08 }), -0.38, -1.35, 0.3);
  on(F.paperStack({ w: 0.28, d: 0.36, h: 0.09, seed: 9 }), -0.75, -0.85, 0.15);
  const nameBlock = G(M(rbox(0.52, 0.14, 0.06, 0.02), F.wood('#4a2e1c', 405), { at: [0, 0.07, 0] }), M(new THREE.PlaneGeometry(0.48, 0.12), mapped(plateTex(), 0.35), { at: [0, 0.075, 0.031], cast: false }));
  on(nameBlock, 0.05, -0.53, 0);
  // the contract, with a red wax seal and a ribbon, turned toward her
  const CONTRACT = { x: -0.55, z: -0.72, ry: 0.65 }; // (within her left hand's reach from the side chair)
  const contract = F.sheet(contractTex(), 0.32, 0.42);
  on(contract, CONTRACT.x, CONTRACT.z, CONTRACT.ry, TOP + 0.004);
  const seal = G(M(cyl(0.032, 0.008, 16), paint('#b3262a', { roughness: 0.35 })), M(rbox(0.024, 0.002, 0.09, 0.001), paint('#b3262a'), { at: [0.02, -0.002, 0.05], rot: [0, 0.4, 0] }));
  seal.position.set(CONTRACT.x + 0.08, TOP + 0.01, CONTRACT.z + 0.14);
  g.add(seal);
  // the pad (written sheet under a blank one that slides off as he writes)
  const PAD = { x: -0.05, z: -1.2 }; // (in front of him: his arms are 0.6 m long, the desk 1 m deep)
  g.add(M(rbox(0.24, 0.012, 0.32, 0.004), matte('#7a5a3a', 0.7), { at: [PAD.x, TOP + 0.006, PAD.z] }));
  const sums = M(new THREE.PlaneGeometry(0.22, 0.3), mapped(sumsTex, 0.8), { at: [PAD.x, TOP + 0.014, PAD.z], rot: [-Math.PI / 2, 0, Math.PI], cast: false });
  g.add(sums);
  const blank = M(new THREE.PlaneGeometry(0.22, 0.3), matte('#f6f0de', 0.85), { at: [PAD.x, TOP + 0.016, PAD.z], rot: [-Math.PI / 2, 0, Math.PI], cast: false });
  g.add(blank);
  // the key and the envelope
  const key = flatKey();
  key.position.set(0.4, TOP + 0.012, -1.15);
  key.rotation.set(-Math.PI / 2, 0, 0.6);
  g.add(key);
  const env = envelope();
  env.position.set(-0.33, TOP + 0.006, -1.12);
  env.rotation.y = 0.2;
  g.add(env);
  const pen = F.fountainPen();
  pen.position.set(0.17, TOP + 0.012, -1.3);
  pen.rotation.set(Math.PI / 2, 0, 0.9);
  g.add(pen);
  const pen2 = F.fountainPen({ color: '#7a2f2b' });
  g.add(pen2);

  // ---- the room: bookcase of law books, safe, filing cabinet, coat stand, globe, pictures, calendar, clock, rug ----
  const bc = F.bookcase({ w: 2.2, h: 2.5, d: 0.38, shelves: 5, seed: 8 });
  bc.position.set(X0 + 0.2, 0, -1.2); bc.rotation.y = Math.PI / 2;
  g.add(bc);
  g.add(at(safe(), X1 - 0.55, 0, ZB + 0.5, -0.5));
  const fc = F.filingCabinet({ seed: 3, color: '#4a5a4a' });
  fc.position.set(-1.25, 0, ZB + 0.33);
  g.add(fc);
  g.add(at(F.coatStand({ coat: '#6a6a72', scarf: '#2f5f9e', hat: '#3a3a40' }), X1 - 0.55, 0, 1.3, -0.4));
  g.add(at(F.globe(), -2.4, 0, 0.9));
  g.add(at(F.sideChair({ pad: '#2f4a3b' }), 1.8, 0, 0.4, -0.5));
  g.add(at(F.framed(0.8, 0.6, MAP, { gilt: true }), -0.5, 2.05, ZB));
  const diploma = (c, w, h) => { const q = rng(7); c.fillStyle = '#f1e9d3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a6a2e'; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#3b3542'; c.fillRect(w * 0.26, h * 0.16, w * 0.48, h * 0.07); for (let i = 0; i < 6; i++) { const ww = w * (0.4 + q() * 0.32); c.fillRect((w - ww) / 2, h * (0.32 + i * 0.07), ww, h * 0.022); } c.fillStyle = '#a3322e'; c.beginPath(); c.arc(w * 0.74, h * 0.8, w * 0.07, 0, TAU); c.fill(); };
  g.add(at(F.framed(0.42, 0.32, diploma, { gilt: true }), X1, 2.05, -1.6, -Math.PI / 2));
  g.add(at(F.framed(0.42, 0.32, diploma, { seed: 4 }), X1, 2.05, -0.9, -Math.PI / 2));
  const clock = F.wallClock(0.24);
  clock.position.set(-1.9, 2.55, ZB);
  g.add(clock);
  const cal65 = wallCalendar(1965, 'MARS'), cal90 = wallCalendar(1990, 'NOVEMBRE');
  for (const c of [cal65, cal90]) { c.position.set(-1.25, 2.05, ZB + 0.02); g.add(c); }
  g.add(at(F.rug(3.6, 2.4, { seed: 5, field: '#7a3530', border: '#27344f' }), 0, 0, -0.6));
  g.add(at(F.wasteBasket({ seed: 3 }), 1.25, 0, -0.55));
  const palm = G(M(lathe([[0, 0], [0.16, 0], [0.22, 0.42], [0, 0.42]], 16), paint('#2f5f9e', { roughness: 0.3 })));
  const pr = rng(3);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; palm.add(M(pipe([[0, 0.4, 0], [Math.cos(a) * 0.3, 1.0 + pr() * 0.3, Math.sin(a) * 0.3], [Math.cos(a) * 0.6, 0.9 + pr() * 0.2, Math.sin(a) * 0.6]], 0.03, 5, 10), matte('#4f8a3c', 0.85))); }
  g.add(at(palm, 2.7, 0, -1.4));
  for (const px of [-0.6, 1.6]) { const p = F.pendant({ drop: 0.8 }); p.position.set(px, H, -0.2); g.add(p); }
  const pl = new THREE.PointLight('#ffdcae', 4.5, 9, 2); pl.position.set(-0.6, H - 0.85, -0.1);
  const pl2 = new THREE.PointLight('#ffe8c8', 3.5, 9, 2); pl2.position.set(0.8, 2.4, 2.6);
  const ll = new THREE.PointLight('#fff0c2', 0.7, 3, 2); ll.position.copy(lamp.userData.bulb).applyAxisAngle(new THREE.Vector3(0, 1, 0), lamp.rotation.y).add(lamp.position);
  g.add(pl, pl2, ll);

  // ---- envelope towers for 1990: piles on the desk, a tray and the floor ----
  const towers = new THREE.Group();
  g.add(towers);
  const pile = envelopePile(600);
  towers.add(pile);
  const _o = new THREE.Object3D(), pr2 = rng(31);
  let n = 0;
  for (const [x, y, z, cnt] of [[0.36, TOP, -1.12, 30], [-0.75, TOP, -1.25, 50], [1.35, 0, -1.45, 110], [1.75, 0, -1.0, 90], [-1.6, 0, -1.9, 120], [1.2, 0, -2.2, 100]]) {
    for (let k = 0; k < cnt && n < 600; k++, n++) {
      _o.position.set(x + (pr2() - 0.5) * 0.03, y + 0.004 + k * 0.009, z + (pr2() - 0.5) * 0.03);
      _o.rotation.set(0, (pr2() - 0.5) * 0.4, 0);
      _o.updateMatrix();
      pile.setMatrixAt(n, _o.matrix);
    }
  }
  pile.count = n;
  pile.instanceMatrix.needsUpdate = true;
  const TOWER_TOP = [0.36, TOP + 30 * 0.009 + 0.01, -1.12]; // (the pile within his left hand's reach)
  const env90 = envelope();
  g.add(env90);

  // ---- the people ----
  const cast = makeCast(g);
  const SEAT_R = [0.05, 0, -1.62], SEAT_C = [-1.15, 0, -0.3];
  const chairR = F.swivelChair({ seat: 0.55, pad: '#7a2f2b' }); at(chairR, SEAT_R[0], 0, SEAT_R[2] - 0.03, 0); g.add(chairR);
  const chairC = F.sideChair({ pad: '#7a3b34' }); at(chairC, SEAT_C[0], 0, SEAT_C[2], 0.85); g.add(chairC);
  // 1965
  const raf = cast.add('raf', makeStickman(RAFFRAY[47]), { at: SEAT_R, yaw: 0, face: 'calm' });
  const cal = cast.add('cal', makeStickman(CALMENT[90]), { at: SEAT_C, yaw: 0.85, face: 'calm' });
  raf.at(-10).sit({ seat: 0.54, lean: 0.12, blend: 0 });
  cal.at(-10).sit({ seat: 0.54, lean: 0.1, blend: 0 });
  // she signs the contract
  const SIGN = [CONTRACT.x + 0.02, TOP + 0.01, CONTRACT.z + 0.08];
  cast.attach(pen2, -10, cal.actor.sockets.handL, { pos: [0, 0.02, 0.02], rot: [-0.5, 0, 0] }); // (the desk is on her left)
  cal.at(CUT.s3 - 0.3).write(SIGN, { hand: 'L', dur: W.lawyer2 - CUT.s3 }).lookAt(SIGN, { dur: W.lawyer2 - CUT.s3 + 0.2 });
  cal.at(W.lawyer2 + 0.1).putDown(pen2, [CONTRACT.x - 0.14, TOP + 0.012, CONTRACT.z + 0.14], { hand: 'L', dur: 0.35, rot: [Math.PI / 2, 0, 1.2] });
  cal.at(W.lawyer2 + 0.4).lookAt([-0.2, 1.25, 1.6], { dur: 2.0 }); // between him and us: her face stays three-quarters
  raf.at(CUT.s3).lookAt(SIGN, { dur: W.lawyer2 - CUT.s3 });
  raf.at(W.raffray - 0.2).lookAt([0.3, 1.3, 4], { dur: 1.0 }).nod(1).face('smug');
  raf.at(W.frenchWay - 0.25).point([CONTRACT.x, TOP + 0.05, CONTRACT.z], { hand: 'L', hold: 0.9 }).lookAt(cal, { dur: 1.2 });
  raf.at(W.frenchWay).says(0.5);
  // he takes the envelope, sets it down as far as he reaches and slides it across the desk to her end
  const ENV_DOWN = [-0.72, TOP + 0.008, -0.6], ENV_DROP = [-0.3, TOP + 0.008, -1.08];
  raf.at(W.pay2 - 0.55).pickUp(env, { hand: 'R', grip: { pos: [0.02, 0, 0.05], rot: [0.2, 0.3, 1.35] }, dur: 0.32 });
  raf.at(W.francs - 0.45).putDown(env, ENV_DROP, { hand: 'R', dur: 0.45, rot: [0, 0.9, 0] }).lookAt(cal, { dur: 2.6 });
  raf.at(W.pay2).says(1.6);
  // she takes it, smiling
  const envHome = env.position.clone();
  env.position.set(...ENV_DOWN); // pickUp reaches for where the prop is now: where he put it down
  cal.at(W.long - 0.3).pickUp(env, { hand: 'L', grip: { pos: [0.02, 0, 0.05], rot: [0.2, 0.3, 1.35] }, dur: 0.38, carry: [0.32, -0.26, 0.55] });
  env.position.copy(envHome);
  const SLIDE0 = W.francs + 0.05, SLIDE1 = W.francs + 0.5, TAKE = W.long - 0.3 + 0.38;
  timed.push((t) => { if (t >= SLIDE0 && t < TAKE) { const k = ease((t - SLIDE0) / (SLIDE1 - SLIDE0)); env.position.set(ENV_DROP[0] + (ENV_DOWN[0] - ENV_DROP[0]) * k, ENV_DROP[1], ENV_DROP[2] + (ENV_DOWN[2] - ENV_DROP[2]) * k); } });
  cal.at(W.long + 0.2).lookAt([0.2, 1.25, 4.2], { dur: 1.2 }).face('smug');
  // the key: he lifts it on "flat", looks at it
  const KEY_GRIP = { pos: [0, 0.02, 0.03], rot: [0.3, 0, 0] };
  raf.at(W.flatHis - 0.45).pickUp(key, { hand: 'L', grip: KEY_GRIP, dur: 0.35, carry: [0.22, 0.05, 0.62] });
  raf.at(W.flatHis).lookAt(() => key, { dur: 1.2 }).face('smug');
  // 90 and 47: each looks at the other
  cal.at(W.ninety2 - 0.3).lookAt(raf, { dur: 1.4 });
  raf.at(W.fortySeven - 0.3).lookAt([0.3, 1.3, 4.2], { dur: 0.8 });
  // he does the maths on his pad, with the key still in his other hand
  cast.attach(pen, W.maths - 0.35, raf.actor.sockets.handR, { pos: [0, 0.02, 0.02], rot: [-0.5, 0, 0] });
  raf.at(W.maths - 0.35).write([PAD.x, TOP + 0.02, PAD.z], { hand: 'R', dur: W.atMost - W.maths + 0.3 }).lookAt([PAD.x, TOP, PAD.z], { dur: W.atMost - W.maths + 0.4 }).face('think');
  const WRITE0 = W.maths - 0.1, WRITE1 = W.atMost;
  raf.at(W.atMost + 0.1).lookAt([0.3, 1.3, 4.2], { dur: 1.2 }).face('smug');
  raf.at(W.bargain - 0.1).says(0.5).nod(1);
  cal.at(W.bargain - 0.3).lookAt([-0.2, 1.2, 4.4], { dur: 1 }).face('smug');
  // about 1990: Raffray, grey, tops up the tower with one more envelope
  const raf90 = cast.add('raf90', makeStickman(RAFFRAY[72]), { at: SEAT_R, yaw: 0, face: 'deadpan' });
  raf90.at(-10).sit({ seat: 0.57, lean: 0.16, blend: 0 });
  cast.attach(env90, -10, raf90.actor.sockets.handL, { pos: [0.02, 0, 0.05], rot: [0.2, 0.3, 1.35] });
  raf90.at(-10).carry({ hand: 'L', carry: [0.35, -0.2, 0.55] });
  raf90.at(W.envelopes2 - 0.4).putDown(env90, TOWER_TOP, { hand: 'L', dur: 0.45, rot: [0, 0.2, 0] }).lookAt(TOWER_TOP, { dur: 0.9 });
  raf90.at(W.kept).lookAt([0.6, 1.3, 4], { dur: 1.2 }).face('worried');

  // ---- effects: glints on the key and the brass ----
  const stars = glint([{ at: () => key.getWorldPosition(new THREE.Vector3()).sub(g.getWorldPosition(new THREE.Vector3())).toArray(), size: 0.22, t0: W.his }, { at: [X1 - 0.5, 0.85, ZB + 0.9], size: 0.25, t0: CUT.s3 + 1.0 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  function update(t) {
    const f3 = between(t, CUT.s3, CUT.s4), f6 = between(t, CUT.s6, CUT.s7);
    cal65.visible = !f6; cal90.visible = f6;
    towers.visible = f6;
    raf.actor.g.visible = cal.actor.g.visible = f3;
    raf90.actor.g.visible = env90.visible = f6;
    env.visible = key.visible = contract.visible = seal.visible = pen2.visible = !f6;
    // the blank sheet slides off the pad as he writes, showing the sums under it
    const k = ease((t - WRITE0) / (WRITE1 - WRITE0));
    blank.scale.set(1, 1 - k, 1);
    blank.position.z = PAD.z - 0.15 * k;
    blank.visible = k < 0.99;
    const mins = 15 * 60 + 5 + t / 60, hands = clock.userData.hands;
    hands.s.rotation.z = -((t % 60) / 60) * TAU; hands.m.rotation.z = -((mins % 60) / 60) * TAU; hands.h.rotation.z = -((mins / 60) / 12) * TAU;
    cast.update(t);
    for (const f of timed) f(t);
  }
  update(0);

  const AX = [-0.6, -0.6, -0.5, -0.55, -0.6, -0.7, -0.45, -0.55, -0.4, -0.45, -0.55];
  const OPOS = AX.map((x, i) => [x - 0.05, 1.5, [5.0, 4.9, 4.6, 4.4, 4.2, 4.1, 4.0, 4.2, 3.7, 3.6, 4.1][i]]);
  const OLOOK = AX.map((x, i) => [x, [1.0, 1.0, 1.1, 1.05, 1.0, 1.05, 1.1, 1.1, 1.0, 1.05, 1.1][i], [-0.8, -0.8, -1.0, -0.9, -0.8, -0.7, -1.0, -0.9, -0.9, -0.9, -0.9][i]]);
  const OFOV = [44, 44, 42, 42, 42, 40, 42, 44, 40, 42, 44];
  const shots = [
    // ONE flight, one line of sight from the front of the desk: she (near, left), the contract and the envelope (the desk),
    // he (far, behind it) are all within a metre and a half of the aim, so the push only drifts the aim a little
    // and lands on each beat with the fov: her pen on the contract, him, the contract, the envelope, her, the key,
    // both of them, the pad, both again for "a bargain"
    { name: 'office: the life sale; 2,500 francs a month; 90 and 47; a bargain', from: CUT.s3, to: CUT.s4, in: 'cut', mood: OFFICE_MOOD, pace: 'push', shadow: 8, hazeD: 0.012, band: 0.05,
      T: [CUT.s3, (W.sold + W.lawyer2) / 2, W.raffray + 0.2, W.frenchWay + 0.2, W.francs + 0.3, W.long + 0.2, W.flatHis + 0.3, W.fortySeven, W.maths + 0.5, W.atMost, CUT.s4],
      pos: OPOS, look: OLOOK, fov: OFOV, focus: OPOS.map((p, i) => Math.hypot(p[0] - OLOOK[i][0], p[1] - OLOOK[i][1], p[2] - OLOOK[i][2])), K: 40 },
    // ONE flight: a quick push in on the grey Raffray and his towers of envelopes
    { name: 'office: about 1990, the envelopes kept going out', from: CUT.s6, to: CUT.s7, in: 'cut', mood: OFFICE_90, pace: 'push', shadow: 8, hazeD: 0.012, band: 0.03,
      T: [CUT.s6, W.kept, CUT.s7],
      pos: [[-0.9, 1.75, 3.8], [-0.6, 1.65, 3.3], [-0.5, 1.6, 3.1]],
      look: [[0.2, 1.0, -1.2], [0.15, 1.0, -1.2], [0.15, 1.0, -1.25]],
      fov: [38, 36, 35], focus: [5.0, 4.5, 4.3], K: [40, 42, 44] },
  ];
  pullBack(shots[1], 0.95);
  const labels = [
    ['A.-F. RAFFRAY', { at: [SEAT_R[0], 2.05, SEAT_R[2]], from: W.raffray, to: W.frenchWay - 0.1, size: 0.046 }],
    ['EN VIAGER', { at: [CONTRACT.x, TOP + 0.45, CONTRACT.z], from: W.frenchWay, to: W.pay2 - 0.1, size: 0.05, rim: '#f6c35a' }],
    ['2,500 F A MONTH', { at: [ENV_DOWN[0] - 0.2, TOP + 0.6, ENV_DOWN[2]], from: W.francs, to: W.long - 0.2, size: 0.05, rim: '#f6c35a' }],
    ['FOR LIFE', { at: [SEAT_C[0], 1.95, SEAT_C[2]], from: W.long, to: W.flatHis - 0.2, size: 0.048 }],
    ['90', { at: [SEAT_C[0], 1.95, SEAT_C[2]], from: W.ninety2, to: W.maths - 0.05, size: 0.07, rim: '#f6c35a' }],
    ['47', { at: [SEAT_R[0], 2.05, SEAT_R[2]], from: W.fortySeven, to: W.maths - 0.05, size: 0.07 }],
    ['A FEW YEARS', { at: [PAD.x, TOP + 0.5, PAD.z], from: W.few, to: W.bargain - 0.15, size: 0.05 }],
    ['A BARGAIN', { at: [-0.3, 2.05, -1.0], from: W.bargain, to: CUT.s4 - 0.02, size: 0.058, icon: 'tick', rim: '#49d67c' }],
  ];
  return { g, cast, shots, labels, update, events: () => cast.events() };
}
