// 102 place: the town treasury, warm amber and bottle green: a polished counter, an iron safe, money bags. "The
// treasurer handed over the cash, but demanded a receipt. Voigt signed it with his old prison warden's name."
// Across the counter: the treasurer slides the cash box over, then slaps a receipt pad down and taps it; the captain
// signs ("v. Malzahn, PRISON WARDEN" appears under his pen) and the treasurer stamps it RECEIVED, satisfied.
// One push down the counter from the two men to the receipt.
//
// Local space: floor y = 0; the counter runs along z at x = 0 (top 0.95); the treasurer at +x facing -x, the captain
// at -x facing +x; the camera at the near end.
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, signTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { LOOK, dressCaptain, coin, plasterTex, inked, signBoard, seg, ease, lerp3 } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const TREASURY = { ...sunAt(MOOD.R_ROOM, 10, 46), sunI: 2.0, sat: 1.2, exposure: 0.9, bloom: 0.7 };
const TOP = 0.95, BZ = -3.0;
const REC = [0.0, TOP + 0.003, 0.0]; // where the receipt lies once slapped down

function receiptTex() {
  return canvasTex(512, 380, (c, w, h) => {
    c.fillStyle = '#fbf5e2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#26202a'; c.textAlign = 'center'; c.font = '900 52px "Arial Black", sans-serif'; c.fillText('RECEIPT', w / 2, 66);
    c.font = '700 26px Arial, sans-serif'; c.fillText('TOWN TREASURY OF KÖPENICK', w / 2, 104); c.fillText('THE CASH, RECEIVED IN FULL', w / 2, 140);
    c.fillRect(60, 290, w - 120, 3); c.textAlign = 'left'; c.font = '700 22px Arial, sans-serif'; c.fillText('SIGNED', 60, 318);
    c.strokeStyle = '#26202a'; c.lineWidth = 3; c.strokeRect(10, 10, w - 20, h - 20);
  });
}
function signatureTex() {
  return canvasTex(512, 200, (c, w, h) => {
    c.fillStyle = '#1d2a6a'; c.font = 'italic 700 66px "Segoe Script", "Brush Script MT", "Comic Sans MS", cursive'; c.textAlign = 'center';
    c.fillText('v. Malzahn', w / 2, 92);
    c.font = '900 34px "Arial Black", sans-serif'; c.fillStyle = '#c8262e'; c.fillText('PRISON WARDEN', w / 2, 168);
  }, { srgb: true });
}
function stampTex() {
  return canvasTex(400, 160, (c, w, h) => {
    c.translate(w / 2, h / 2); c.rotate(-0.12);
    c.strokeStyle = 'rgba(30,110,60,0.9)'; c.lineWidth = 10; c.strokeRect(-w * 0.44, -h * 0.38, w * 0.88, h * 0.76);
    c.fillStyle = 'rgba(30,110,60,0.92)'; c.font = '900 60px "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RECEIVED', 0, 4);
  });
}

export function buildTreasury() {
  const g = new THREE.Group();
  // ---- the room ----
  const wall = mapped(plasterTex('#2f6a4a', 9, [3, 1]), 0.9);
  g.add(M(new THREE.PlaneGeometry(10, 10), mapped(F.parquetTex('#9a6438', 3), 0.55), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(10, 4), wall, { at: [0, 2, BZ] }));
  for (const x of [-2.6, 2.6]) g.add(M(new THREE.PlaneGeometry(10, 4), wall, { at: [x, 2, 0], rot: [0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(10, 1.0), F.wood('#5a3420', 4), { at: [0, 0.5, BZ + 0.01] }));
  g.add(M(new THREE.PlaneGeometry(10, 10), matte('#f2e6c8'), { at: [0, 3.6, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(at(signBoard(['TOWN TREASURY'], 1.6, 0.36, { bg: '#f3e2b8', fg: '#2a1e18', border: '#b8862c' }), 0, 2.9, BZ + 0.03));
  // the safe: black iron, gold lettering and lining, a brass wheel
  const safe = new THREE.Group();
  safe.add(inked(M(rbox(1.0, 1.5, 0.8, 0.06), paint('#1d1b22', { roughness: 0.2 }), { at: [0, 0.75, 0] })));
  safe.add(M(rbox(0.86, 1.3, 0.02, 0.02), paint('#2a2830', { roughness: 0.3 }), { at: [0, 0.78, 0.41] }));
  safe.add(M(new THREE.PlaneGeometry(0.6, 0.16), new THREE.MeshStandardMaterial({ map: signTex(['CASH'], { w: 256, h: 64, bg: '#1d1b22', fg: '#f2c14a', border: '#f2c14a' }), roughness: 0.4 }), { at: [0, 1.25, 0.425], cast: false }));
  const wheel = G(M(new THREE.TorusGeometry(0.12, 0.015, 8, 24), brass(0.15)), ...[0, 1, 2].map((i) => M(rbox(0.26, 0.02, 0.02, 0.005), brass(0.15), { rot: [0, 0, (i * Math.PI) / 3] })));
  wheel.position.set(0.15, 0.8, 0.44); safe.add(wheel);
  safe.add(M(cyl(0.04, 0.03, 16), brass(0.15), { at: [-0.2, 0.8, 0.44], rot: [Math.PI / 2, 0, 0] }));
  at(safe, 1.6, 0, BZ + 0.6, -0.3); g.add(safe);
  // money bags, ledgers on a shelf, scales, a clock, a window, lamps
  const bag = (x, z, s) => { const b = G(inked(M(new THREE.SphereGeometry(0.2 * s, 16, 12), matte('#c9a86a', 0.9), { at: [0, 0.18 * s, 0], scale: [1, 0.9, 1] })), M(cyl(0.05 * s, 0.1 * s, 10, 0.08 * s), matte('#c9a86a'), { at: [0, 0.38 * s, 0] }), M(new THREE.PlaneGeometry(0.14 * s, 0.14 * s), new THREE.MeshStandardMaterial({ map: signTex(['M'], { w: 64, h: 64, bg: '#c9a86a', fg: '#7a2a1a', border: null }), roughness: 0.8 }), { at: [0, 0.2 * s, 0.2 * s], cast: false })); at(b, x, 0, z); g.add(b); };
  bag(2.1, -1.2, 1.0); bag(1.75, -0.95, 0.8); bag(2.2, -0.7, 0.7);
  const shelf = new THREE.Group();
  shelf.add(inked(M(rbox(1.6, 0.04, 0.3, 0.01), F.wood('#5a3420', 2), { at: [0, 0, 0] })));
  for (let i = 0; i < 9; i++) shelf.add(inked(M(rbox(0.12, 0.34, 0.24, 0.01), paint(['#7a1a1a', '#1e3a6a', '#2f5a3a', '#6a4a1a'][i % 4], { roughness: 0.5 }), { at: [-0.7 + i * 0.16, 0.19, 0] }), 0.005));
  at(shelf, -1.2, 2.0, BZ + 0.2); g.add(shelf);
  const scales = new THREE.Group();
  scales.add(inked(M(cyl(0.012, 0.4, 8), brass(0.2), { at: [0, 0.2, 0] }), 0.004));
  scales.add(inked(M(rbox(0.4, 0.012, 0.012, 0.004), brass(0.2), { at: [0, 0.4, 0] }), 0.004));
  for (const s of [-1, 1]) scales.add(inked(M(cyl(0.07, 0.015, 16, 0.05), brass(0.15), { at: [s * 0.18, 0.28, 0] }), 0.004));
  scales.add(M(cyl(0.08, 0.02, 16), F.wood('#5a3420', 3), { at: [0, 0.01, 0] }));
  const clock = F.wallClock(0.24); at(clock, -0.3, 2.85, BZ + 0.02); g.add(clock);
  const win = F.sashWindow({ w: 1.1, sill: 1.0, top: 2.7, blind: 2.4, wall: 0.2, color: '#f2e6c8', curtain: '#7a1a1a' });
  at(win, -1.6, 0, BZ); g.add(win);
  g.add(M(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ color: '#a8d4f0', fog: false }), { at: [-1.6, 1.8, BZ - 0.6], cast: false }));
  const pend = F.pendant({ drop: 0.8, lit: true }); at(pend, 0, 3.6, -0.3); g.add(pend);
  const warm = new THREE.PointLight('#ffcf8a', 8, 7, 1.8); warm.position.set(0, 2.6, 0); g.add(warm);
  // ---- the counter: polished wood, a brass rail, the green lamp, coin stacks, ledgers, the cash box ----
  const counter = new THREE.Group(), cw = F.wood('#6a3a1e', 11);
  counter.add(inked(M(rbox(0.5, TOP - 0.05, 2.6, 0.03), cw, { at: [0, (TOP - 0.05) / 2, 0] })));
  counter.add(inked(M(rbox(0.6, 0.05, 2.7, 0.02), F.wood('#8a4a22', 12), { at: [0, TOP - 0.025, 0] })));
  for (const z of [-1.0, -0.2, 0.6]) counter.add(M(rbox(0.52, 0.5, 0.02, 0.01), F.wood('#5a2e16', 13), { at: [0, 0.45, z] }));
  g.add(at(counter, 0, 0, -0.4));
  const lamp = F.bankersLamp({ lit: true }); at(lamp, 0.05, TOP, -1.3, Math.PI / 2); g.add(lamp);
  const lampL = new THREE.PointLight('#a8ff9a', 2, 3, 2); lampL.position.set(0.05, TOP + 0.4, -1.1); g.add(lampL);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3 + i; k++) { const c = coin(); at(c, 0.12 - i * 0.06, TOP + k * 0.006, -0.95 + (i % 2) * 0.05); g.add(c); }
  at(scales, -0.1, TOP, -1.65); g.add(scales);
  const ledger = F.paperStack({ seed: 3, h: 0.05, color: '#e6dcc0' }); at(ledger, 0.05, TOP, 0.75, 0.2); g.add(ledger);
  const box = new THREE.Group();
  box.add(inked(M(rbox(0.3, 0.16, 0.22, 0.02), paint('#2a5a3a', { roughness: 0.25 }), { at: [0, 0.08, 0] }), 0.006));
  for (const x of [-0.14, 0.14]) for (const z of [-0.1, 0.1]) box.add(M(rbox(0.03, 0.165, 0.03, 0.008), brass(0.18), { at: [x, 0.083, z] }));
  box.add(inked(M(new THREE.TorusGeometry(0.04, 0.008, 6, 14, Math.PI), brass(0.18), { at: [0, 0.165, 0] }), 0.003));
  box.add(M(new THREE.PlaneGeometry(0.16, 0.06), new THREE.MeshStandardMaterial({ map: signTex(['CASH'], { w: 128, h: 48, bg: '#f3e2b8', fg: '#2a1e18', border: null }), roughness: 0.6 }), { at: [0, 0.09, 0.111], cast: false }));
  g.add(box);
  const BOX = [[0.1, TOP, -0.55], [-0.08, TOP, -0.45]];
  const SLIDE = [W.handed - 0.1, W.cash];
  const boxAt = (t) => lerp3(BOX[0], BOX[1], ease(seg(t, SLIDE[0], SLIDE[1])));
  // the receipt pad: slapped down on "receipt"; the signature shows under the pen (a cover slides off it); the stamp
  const pad = new THREE.Group();
  pad.add(M(rbox(0.2, 0.012, 0.15, 0.003), matte('#e8dcc0', 0.8), { at: [0, 0.006, 0] }));
  const recM = M(new THREE.PlaneGeometry(0.2, 0.148), new THREE.MeshStandardMaterial({ map: receiptTex(), roughness: 0.8 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.0125, 0], cast: false });
  pad.add(recM);
  const sig = M(new THREE.PlaneGeometry(0.16, 0.0625), new THREE.MeshStandardMaterial({ map: signatureTex(), transparent: true, roughness: 0.8, depthWrite: false }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.0135, 0.025], cast: false });
  sig.renderOrder = 3; pad.add(sig);
  const cover = M(new THREE.PlaneGeometry(1, 0.064), new THREE.MeshStandardMaterial({ color: '#fbf5e2', roughness: 0.8 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.0145, 0.025], cast: false });
  cover.renderOrder = 4; pad.add(cover);
  const stampM = M(new THREE.PlaneGeometry(0.11, 0.044), new THREE.MeshStandardMaterial({ map: stampTex(), transparent: true, roughness: 0.8, depthWrite: false }), { rot: [-Math.PI / 2, 0, 0.1], at: [0.07, 0.0155, -0.055], cast: false });
  stampM.renderOrder = 5; pad.add(stampM);
  pad.userData.floats = true; // (in the treasurer's hand while he slaps it down)
  g.add(pad);
  const PAD = [[0.13, TOP + 0.003, -0.28], REC];
  const SLAP = [W.receipt - 0.35, W.receipt - 0.05];
  const padAt = (t) => { const k = seg(t, SLAP[0], SLAP[1]); const p = lerp3(PAD[0], PAD[1], ease(k)); p[1] += Math.sin(Math.PI * k) * 0.06; return p; };
  const WRITE = [W.signed - 0.05, W.prison2 + 0.05];
  const STAMP_T = W.name;
  const stamp = F.rubberStamp({ w: 0.1, d: 0.07 });
  const REST = [0.2, TOP, -0.45]; // where it waits on the counter
  stamp.userData.floats = true; // (in the treasurer's fist once picked up)
  stamp.userData.carried = true;
  g.add(stamp);
  const pen = F.fountainPen({ color: '#1e2a6e' });
  g.add(pen);

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  const tre = cast.add('treasurer', makeStickman(LOOK.treasurer), { at: [0.5, 0, -0.3], yaw: -Math.PI / 2 + 0.3, face: 'worried' });
  tre.at(SLIDE[0] - 0.3).reach((t) => { const p = boxAt(t); return [p[0] + 0.2, p[1] + 0.1, p[2]]; }, { hand: 'R', hold: SLIDE[1] - SLIDE[0] + 0.45, in: 0.3 });
  tre.at(W.but - 0.1).face('stern');
  tre.at(SLAP[0] - 0.3).reach((t) => { const p = padAt(t); return [p[0] + 0.06, p[1] + 0.06, p[2]]; }, { hand: 'L', hold: SLAP[1] - SLAP[0] + 0.5, in: 0.25 });
  tre.at(W.receipt + 0.3).tap([REC[0] + 0.04, REC[1], REC[2] - 0.04], [W.receipt + 0.55, W.receipt + 0.85], { hand: 'L' });
  tre.at(W.demanded2).says(W.receipt + 0.35 - W.demanded2);
  tre.at(STAMP_T - 0.9).reach([REST[0], REST[1] + 0.24, REST[2]], { hand: 'R', hold: 0.5, in: 0.28 });
  tre.at(STAMP_T - 0.45).hammer([REC[0] + 0.07, TOP + 0.24, REC[2] - 0.055], { hand: 'R', times: [STAMP_T], lift: 0.22 });
  tre.at(STAMP_T + 0.3).face('happy');
  const capt = cast.add('voigt', makeStickman(LOOK.voigt), { at: [-0.48, 0, -0.02], yaw: Math.PI / 2 - 0.15, face: 'smug' });
  dressCaptain(cast, capt, g);
  capt.at(-10).hold(pen, { hand: 'R', grip: 'pen' });
  capt.at(W.cash + 0.05).nod(1);
  capt.at(WRITE[0] - 0.2).write([REC[0], REC[1] + 0.02, REC[2] + 0.025], { hand: 'R', dur: WRITE[1] - WRITE[0] }).face('smug');
  capt.at(WRITE[1]).lookAt(tre, { dur: 1.2 });
  capt.at(WRITE[1] + 0.05).handsOnHips({ dur: 1.0 }); // (his pen hand leaves the receipt)

  const shots = [
    // 11. down the counter: the cash box slides over on "cash", the pad slaps down on "receipt", the push ends on the
    // signature as "warden's" is said, and the stamp lands on "name"
    { name: 'treasury: a receipt signed with the prison warden\'s name', from: CUT.treasury, to: CUT.guard, in: 'dissolve', mood: TREASURY, shadow: 7, hazeD: 0.004,
      T: [CUT.treasury, W.cash, W.receipt, W.warden, CUT.guard],
      pos: [[0.0, 1.9, 3.6], [0.0, 1.85, 2.7], [0.0, 1.75, 1.45], [0.0, 1.52, 0.48], [0.0, 1.52, 0.46]],
      look: [[0, 1.15, -0.4], [0, 1.1, -0.4], [0.0, TOP + 0.05, -0.03], [0.0, TOP, -0.01], [0.0, TOP, -0.01]],
      fov: [46, 44, 42, 34, 34], focus: [4.1, 3.2, 1.65, 0.79, 0.77], K: [50, 60, 70, 60, 60], band: 0.08, pace: 'push', tight: true },
  ];
  const _h = new THREE.Vector3();
  function update(t) {
    box.position.set(...boxAt(t));
    pad.position.set(...padAt(t));
    const w = ease(seg(t, WRITE[0], WRITE[1]));
    cover.scale.x = 0.16 * (1 - w) + 1e-4;
    cover.position.x = 0.08 - 0.08 * (1 - w); // its right edge stays put; it shrinks toward it as the pen moves on
    stampM.visible = t >= STAMP_T;
    cast.update(t);
    if (t < STAMP_T - 0.55) stamp.position.set(...REST);
    else { tre.actor.sockets.handR.getWorldPosition(_h); g.worldToLocal(_h); stamp.position.set(_h.x, _h.y - 0.24, _h.z); }
  }
  return { g, cast, shots, update };
}
