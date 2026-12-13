// 102 place: Voigt's prison cell, cold grey-blue, the back wall covered in chalk tally marks. Two visits:
//   flight 2 (CUT.cell): "Berlin, 1906. Wilhelm Voigt had spent decades in prison." A wide on the calendar over his
//     head, a push down to him tapping a heel onto a boot at his cobbler's bench, and on into the tally marks.
//   flight 15 (CUT.cell2): "Ten days later, an old cellmate turned him in. The shoemaker never captured that town."
//     From the corridor: the cellmate points him out, the guard flings the barred door shut on "in", and the push
//     through the bars lands on Voigt, back at his bench, shrugging.
//
// Local space: the cell's floor y = 0, its back wall at z = -2.5, its barred front at z = +1 (the door in it, hinged at
// x = 0.95); the corridor runs along +z outside it. Voigt sits at (0, -1.7) facing +z.
import * as THREE from 'three';
import { paint, matte, mapped, metal, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, rng, pebbles } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { LOOK, plasterTex, brickTex, inked, seg, ease } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const CELL = { ...sunAt(MOOD.R_COLD, 18, 42), sunI: 2.0, top: '#2f5296', hor: '#9cc4e6', sat: 1.3 };
const BZ = -2.5, FZ = 1.0;

function tallyTex() {
  const r = rng(21);
  return canvasTex(1024, 768, (c, w, h) => {
    const base = plasterTex('#7f93ad', 4).image;
    c.drawImage(base, 0, 0, w, h);
    c.strokeStyle = 'rgba(248,248,240,0.92)'; c.lineCap = 'round';
    for (let row = 0; row < 7; row++) for (let col = 0; col < 9; col++) {
      const x0 = 40 + col * 108 + (r() - 0.5) * 14, y0 = 40 + row * 100 + (r() - 0.5) * 10;
      if (x0 > 390 && x0 < 640 && y0 < 330) continue; // the calendar hangs here
      c.lineWidth = 6 + r() * 2;
      for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x0 + k * 16, y0); c.lineTo(x0 + k * 16 + (r() - 0.5) * 6, y0 + 62); c.stroke(); }
      c.beginPath(); c.moveTo(x0 - 8, y0 + 50); c.lineTo(x0 + 62, y0 + 10); c.stroke();
    }
    c.fillStyle = 'rgba(248,248,240,0.95)'; c.font = '900 58px "Comic Sans MS", "Segoe Print", cursive';
    c.fillText('1864', 70, 740); c.fillText('1891', 760, 740);
  });
}
function calendarTex() {
  return canvasTex(512, 640, (c, w, h) => {
    c.fillStyle = '#f6f0de'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c8262e'; c.fillRect(0, 0, w, 170);
    c.fillStyle = '#fff4dc'; c.textAlign = 'center'; c.font = '900 96px "Arial Black", sans-serif'; c.fillText('BERLIN', w / 2, 125);
    c.fillStyle = '#26202a'; c.font = '900 190px "Arial Black", sans-serif'; c.fillText('1906', w / 2, 370);
    c.font = '700 30px Arial, sans-serif';
    for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) c.fillText(String(j * 7 + i + 1), 50 + i * 68, 450 + j * 48);
    c.fillStyle = '#26202a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(70 + i * 75, 18, 9, 0, 7); c.fill(); }
  });
}

export function buildCell() {
  const g = new THREE.Group();
  // ---- the cell ----
  const stone = mapped(plasterTex('#6f7f98', 2, [2, 1]), 0.92);
  g.add(M(new THREE.PlaneGeometry(9, 9), mapped(brickTex('#5f6878', 9, [6, 6], '#3a4250'), 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1], cast: false }));
  g.add(M(new THREE.PlaneGeometry(3.2, 3.2), mapped(tallyTex(), 0.95), { at: [0, 1.6, BZ] }));
  g.add(M(new THREE.PlaneGeometry(3.6, 3.2), stone, { at: [-1.6, 1.6, -0.75], rot: [0, Math.PI / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(3.6, 3.2), stone, { at: [1.6, 1.6, -0.75], rot: [0, -Math.PI / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(3.2, 3.6), matte('#4a5468'), { at: [0, 3.2, -0.75], rot: [Math.PI / 2, 0, 0], cast: false }));
  // the high barred window and its cold shaft of light
  const win = new THREE.Group();
  win.add(inked(M(rbox(0.9, 0.62, 0.2, 0.02), matte('#4a5468'), { at: [0, 0, -0.04] })));
  win.add(M(new THREE.PlaneGeometry(0.76, 0.48), glow('#cfe8ff', 1.6), { at: [0, 0, 0.065], cast: false }));
  for (let i = 0; i < 5; i++) win.add(inked(M(cyl(0.014, 0.5, 8), metal('#2a2e38', 0.4), { at: [-0.3 + i * 0.15, 0, 0.09] }), 0.006));
  at(win, 1.05, 2.55, BZ + 0.02);
  g.add(win);
  g.add(at(F.lightShaft({ from: [0.7, 1.4, 2.32, 2.78], dirn: [-0.35, -0.75, 0.55], len: 3.2, color: '#bfe0ff', opacity: 0.05 }), 0, 0, BZ + 0.1));
  // the calendar over his head, hung on a nail
  g.add(inked(M(rbox(0.66, 0.82, 0.02, 0.01), paint('#3a2a22'), { at: [0, 2.1, BZ + 0.012] }), 0.008));
  g.add(M(new THREE.PlaneGeometry(0.62, 0.78), new THREE.MeshStandardMaterial({ map: calendarTex(), roughness: 0.8 }), { at: [0, 2.1, BZ + 0.025], cast: false }));
  // the plank bunk with a grey blanket, a shelf of finished boots, a bucket, a jug and a tin cup
  const bunk = new THREE.Group(), wd = F.wood('#7a5a3a', 3);
  bunk.add(inked(M(rbox(0.8, 0.08, 1.9, 0.02), wd, { at: [0, 0.45, 0] })));
  bunk.add(inked(M(rbox(0.82, 0.07, 1.6, 0.04), matte('#6e7684', 0.95), { at: [0, 0.525, 0.12] })));
  bunk.add(inked(M(rbox(0.5, 0.1, 0.3, 0.05), matte('#d8d4c8', 0.9), { at: [0, 0.55, -0.75] })));
  for (const z of [-0.85, 0.85]) bunk.add(inked(M(rbox(0.06, 0.45, 0.06, 0.01), wd, { at: [0.3, 0.225, z] })));
  at(bunk, -1.15, 0, -1.2);
  g.add(bunk);
  const shelf = new THREE.Group();
  shelf.add(inked(M(rbox(1.0, 0.04, 0.28, 0.01), wd, { at: [0, 0, 0] })));
  const boot = (col) => { const b = new THREE.Group(), m = paint(col, { roughness: 0.3 }); b.add(inked(M(rbox(0.09, 0.22, 0.11, 0.04), m, { at: [0, 0.11, -0.02] }), 0.006)); b.add(inked(M(rbox(0.09, 0.07, 0.24, 0.035), m, { at: [0, 0.035, 0.04] }), 0.006)); b.add(M(rbox(0.095, 0.02, 0.25, 0.01), matte('#2a1d16'), { at: [0, 0.01, 0.04] })); return b; };
  for (let i = 0; i < 4; i++) shelf.add(at(boot(['#3a2418', '#1a1418', '#5a3420', '#2a1d16'][i]), -0.36 + i * 0.24, 0.02, 0, 0.1 * i));
  at(shelf, 1.58 - 0.16, 1.5, -1.3, -Math.PI / 2);
  g.add(shelf);
  const bucket = G(inked(M(cyl(0.16, 0.32, 18, 0.13), metal('#7a8290', 0.4), { at: [0, 0.16, 0] })), M(new THREE.TorusGeometry(0.16, 0.008, 6, 20, Math.PI), steel(), { at: [0, 0.33, 0] }));
  at(bucket, 1.2, 0, 0.3); g.add(bucket);
  const jug = inked(M(cyl(0.08, 0.26, 16, 0.1), paint('#c9b48a', { roughness: 0.4 }), { at: [0, 0.13, 0] }));
  at(jug, -1.25, 0, 0.35); g.add(jug);
  // ---- the cobbler's corner: a stool, a low bench with a boot on its last, nails, leather, tools ----
  const stool = G(inked(M(cyl(0.18, 0.05, 18), F.wood('#9a6a3c', 2), { at: [0, 0.415, 0] })), ...[0, 1, 2].map((i) => inked(M(cyl(0.02, 0.4, 6), F.wood('#6a4a2c', 2), { at: [Math.cos(i * 2.1) * 0.12, 0.195, Math.sin(i * 2.1) * 0.12] }), 0.006)));
  at(stool, -0.5, 0, -1.95);
  g.add(stool);
  const bench = new THREE.Group(), bw = F.wood('#8a5a32', 6);
  bench.add(inked(M(rbox(0.5, 0.05, 0.42, 0.01), bw, { at: [0, 0.475, 0] })));
  for (const [x, z] of [[-0.21, -0.17], [0.21, -0.17], [-0.21, 0.17], [0.21, 0.17]]) bench.add(inked(M(rbox(0.04, 0.45, 0.04, 0.01), bw, { at: [x, 0.225, z] }), 0.006));
  const last = boot('#5a3420'); last.position.set(0.06, 0.5, 0.02); last.rotation.y = 0.5; bench.add(last);
  for (let i = 0; i < 9; i++) bench.add(M(cyl(0.004, 0.025, 5), steel(0.3), { at: [-0.15 + (i % 3) * 0.02, 0.512, -0.12 + Math.floor(i / 3) * 0.02] }));
  bench.add(M(rbox(0.16, 0.006, 0.12, 0.002), matte('#a5642e', 0.7), { at: [-0.12, 0.503, 0.12], rot: [0, 0.4, 0] }));
  bench.add(M(cyl(0.006, 0.14, 6), steel(0.3), { at: [0.18, 0.51, -0.1], rot: [0, 0, Math.PI / 2] })); // an awl
  at(bench, -1.06, 0, -1.8);
  g.add(bench);
  const hammerP = G(M(cyl(0.012, 0.22, 8), F.wood('#c9a070', 1), { at: [0, 0.0, 0] }), inked(M(cyl(0.022, 0.09, 10), steel(0.25), { at: [0, 0.11, 0], rot: [0, 0, Math.PI / 2] }), 0.005));
  g.add(hammerP);
  // ---- the bars and the door, the corridor beyond ----
  const bars = new THREE.Group(), iron = metal('#2a2e38', 0.35);
  for (let x = -1.55; x <= 0.06; x += 0.14) bars.add(inked(M(cyl(0.018, 3.0, 8), iron, { at: [x, 1.5, FZ] }), 0.006));
  for (const y of [0.15, 0.72, 2.3]) bars.add(inked(M(rbox(1.7, 0.06, 0.05, 0.01), iron, { at: [-0.75, y, FZ] }), 0.006));
  bars.add(inked(M(rbox(0.7, 3.0, 0.06, 0.01), iron, { at: [1.3, 1.5, FZ] }), 0.006)); // a solid post on the hinge side
  g.add(bars);
  const door = new THREE.Group(); // hinged at x = 0.95; its bars run from the hinge toward -x
  for (let i = 0; i < 6; i++) door.add(inked(M(cyl(0.018, 2.4, 8), iron, { at: [-0.1 - i * 0.14, 1.25, 0] }), 0.006));
  for (const y of [0.12, 0.7, 2.4]) door.add(inked(M(rbox(0.86, 0.06, 0.05, 0.01), iron, { at: [-0.43, y, 0] }), 0.006));
  door.add(inked(M(rbox(0.1, 0.16, 0.08, 0.01), metal('#8a7a4a', 0.3), { at: [-0.8, 1.05, 0.04] }), 0.006)); // the lock
  door.position.set(0.95, 0, FZ);
  door.userData.floats = true; // (a hung door clears the floor)
  g.add(door);
  // the corridor: brick walls, a lamp, a ring of keys, a bench, the next cell's bars
  g.add(M(new THREE.PlaneGeometry(10, 3.4), mapped(brickTex('#6a6f80', 4, [5, 2], '#3a3e4a'), 0.9), { at: [0, 1.7, 4.2], rot: [0, Math.PI, 0] }));
  for (let x = -4.4; x <= -1.75; x += 0.14) g.add(inked(M(cyl(0.018, 3.0, 8), iron, { at: [x, 1.5, FZ] }), 0.006));
  g.add(M(new THREE.PlaneGeometry(0.2, 3.2), stone, { at: [-1.65, 1.6, FZ + 0.01] }));
  const lamp = G(inked(M(rbox(0.22, 0.3, 0.22, 0.03), metal('#2a2e38', 0.3), { at: [0, 0, 0] })), M(new THREE.SphereGeometry(0.09, 12, 10), glow('#ffd59a', 3), { at: [0, -0.02, 0.05], cast: false }));
  at(lamp, 1.3, 2.4, FZ + 0.15);
  g.add(lamp);
  const lampL = new THREE.PointLight('#ffd09a', 6, 6, 1.8); lampL.position.set(1.3, 2.2, FZ + 0.6); g.add(lampL);
  const keys = new THREE.Group();
  keys.add(M(new THREE.TorusGeometry(0.07, 0.008, 6, 20), metal('#c9a24a', 0.25), { at: [0, 0, 0] }));
  for (let i = 0; i < 4; i++) keys.add(M(rbox(0.014, 0.12, 0.004, 0.002), metal('#c9a24a', 0.25), { at: [-0.04 + i * 0.027, -0.1, 0.004], rot: [0, 0, (i - 1.5) * 0.15] }));
  at(keys, 1.3, 1.45, FZ + 0.04);
  g.add(keys);
  const cbench = G(inked(M(rbox(1.2, 0.05, 0.34, 0.01), F.wood('#6a4a2c', 4), { at: [0, 0.44, 0] })), ...[-0.5, 0.5].map((x) => inked(M(rbox(0.05, 0.42, 0.3, 0.01), F.wood('#6a4a2c', 4), { at: [x, 0.21, 0] }), 0.006)));
  at(cbench, -2.7, 0, 3.75);
  g.add(cbench);
  g.add(pebbles([-3, 1.3, 3, 4], 120, 5, ['#4a505e', '#5a6070', '#3e4450']));

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  const voigt = cast.add('voigt', makeStickman(LOOK.prison), { at: [-0.5, 0, -1.95], yaw: 0.2, face: 'deadpan' });
  voigt.at(-10).sit({ seat: 0.44 });
  voigt.at(-10).hold(hammerP, { hand: 'R', grip: { pos: [0, 0.03, 0], rot: [0, 0, 0] } });
  const BOOT = [-1.0, 0.8, -1.78];
  voigt.at(2.4).hammer(BOOT, { hand: 'R', hits: 3, rate: 2.2, lift: 0.18 });
  voigt.at(W.shoemaker - 0.2).lookAt([0.2, 1.4, 3], { dur: 2.2 }).face('deadpan');
  voigt.at(W.prison - 0.2).face('sad');
  // ten days later, back on the same stool
  voigt.at(51).face('deadpan');
  voigt.at(51).hammer(BOOT, { hand: 'R', hits: 3, rate: 2.0, lift: 0.16 });
  voigt.at(W.in + 0.1).lookAt([0.3, 1.4, 4], { dur: 3 });
  voigt.at(W.never - 0.1).shrug(1.0).face('smug');
  const mate = cast.add('mate', makeStickman({ costume: { kind: 'plain', color: '#8f8a7a' }, hat: 'flat', hatOpt: { color: '#4a4440' }, hair: 'tuft', hairColor: '#3a2a22', beard: 'goatee', beardColor: '#3a2a22' }), { at: [-0.72, 0, 2.35], yaw: 0.5, face: 'smug' });
  mate.at(W.cellmate - 0.2).point([-0.5, 1.0, -1.9], { hand: 'L', hold: 0.85 }).face('smug').says(0.8);
  mate.at(W.turned).face('happy').walkTo([-2.4, 0, 2.7], { speed: 1.4 }); // off to collect his reward, out of the push's way
  const guard = cast.add('guard', makeStickman({ costume: { kind: 'uniform', cloth: '#2a3550', tabs: '#c8262e', belt: '#17151b', ribbons: false }, hat: 'pickelhaube', moustache: { style: 'handlebar', color: '#3a2a22' }, hair: 'short', boots: '#17151b' }), { at: [1.07, 0, 1.73], yaw: -1.17, face: 'stern' });
  const SHUT = [W.in - 0.34, W.in]; // the door is flung at the first time and bangs shut at the second
  const doorAngle = (t) => { if (t < SHUT[0]) return 1.25; if (t < SHUT[1]) return 1.25 * (1 - ((t - SHUT[0]) / (SHUT[1] - SHUT[0])) ** 2); const u = t - SHUT[1]; return 0.12 * Math.exp(-u * 9) * Math.abs(Math.sin(u * 22)); };
  const handle = (t) => { const a = doorAngle(t); return [0.95 - 0.8 * Math.cos(a) + 0.12 * Math.sin(a), 1.05, FZ + 0.8 * Math.sin(a) + 0.12 * Math.cos(a)]; }; // (the hand on the outside of the lock)
  guard.at(SHUT[0] - 0.45).reach(handle, { hand: 'R', hold: 0.45, in: 0.25 }).face('stern');
  guard.at(W.in + 0.3).lookAt([-0.5, 1.0, -1.9], { dur: 2 });

  const shots = [
    // 2. "He's a shoemaker who spent decades in prison." The same face, in a leather apron at his cobbler's bench under
    // the BERLIN 1906 calendar ("shoemaker"); the push goes on up into the tally marks ("prison")
    { name: 'cell: a shoemaker who spent decades in prison', from: CUT.cell, to: CUT.phone, in: 'dissolve', mood: CELL, shadow: 7, hazeD: 0.004,
      T: [CUT.cell, W.shoemaker, W.prison, CUT.phone],
      pos: [[0.32, 1.45, 1.55], [0.3, 1.45, 1.15], [0.75, 1.95, -0.6], [0.76, 1.96, -0.7]], // through the open doorway (x 0.06 to 0.95), clear of the fixed bars
      look: [[-0.3, 1.3, BZ], [-0.35, 1.25, BZ], [0.8, 1.9, BZ], [0.81, 1.91, BZ]],
      fov: [48, 48, 44, 44], focus: [3.6, 3.0, 1.55, 1.45], K: [50, 70, 110, 110], band: 0.06, pace: 'push', tight: true },
    // 15. "Ten days later, an old cellmate turned him in. The shoemaker never captured that town." From the corridor:
    // the cellmate points, the guard bangs the door shut on "in", the push lands on Voigt through the bars
    { name: 'cell: an old cellmate turned him in', from: CUT.cell2, to: CUT.final, in: 'dissolve', mood: CELL, shadow: 9, hazeD: 0.004, foreground: true,
      T: [CUT.cell2, W.cellmate, W.in, W.never, CUT.final],
      pos: [[0.05, 1.55, 6.4], [-0.1, 1.5, 5.4], [-0.22, 1.38, 4.4], [-0.5, 1.2, 1.36], [-0.5, 1.2, 1.32]],
      look: [[-0.2, 1.25, 1.2], [-0.4, 1.3, 1.9], [-0.28, 1.2, 0.9], [-0.5, 1.12, -1.95], [-0.5, 1.12, -1.95]],
      fov: [48, 50, 56, 44, 44], focus: [4.8, 3.4, 3.6, 3.3, 3.27], K: [50, 70, 70, 120, 120], band: 0.05, pace: 'push' },
  ];

  function update(t) {
    door.rotation.y = doorAngle(t);
    cast.update(t);
  }
  return { g, cast, shots, update };
}
