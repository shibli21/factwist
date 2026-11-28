// 018 place: the PRESS HALL of Waterlow and Sons, London. Three visits, each one flight:
//   flight 1  (CUT.s1)   the hook: Reis holds up the forged contract while the press runs out sheets of notes
//   flight 3  (CUT.s3)   the foreman checks a printed sheet (500 ESCUDOS); up to the WATERLOW & SONS sign
//   flight 11 (CUT.s11)  the last line: the stack of notes (REAL), the contract in Reis's hand (FAKE)
// Reis was never in the press hall (Marang dealt with Waterlow): here he stands for the idea, see script.md.
// Local space: floor y = 0, the press centred at the origin with its front toward +z, the back wall at z = -5,
// side walls at x = -10 and +10; the camera side (+z) is open, so the sun comes in from the front.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, scatter, rng, drum, crate, ladder, plankTex, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { puffs, glint, smoke } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { printingPress, contract, noteBrick, sheetTex, paperRoll, bankCrate, SHEET_W, SHEET_D } from '../props.js';
import { REIS, PRINTER, FEEDER, FOREMAN } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
export const HALL = {
  ...MOOD.ROOM, sunDir: dir(28, 40), sun: '#ffe2b8', sunI: 2.5,
  top: '#8a7a6a', hor: '#e8d2b0', gnd: '#4d3a2e', glow: 0.9, disc: 0, envI: 0.95,
  haze: '#c8ab88', hazeD: 0.006, charTint: '#fff3dc', charShadow: [0.64, 0.6, 0.66], bloom: 0.55, exposure: 1.02, sat: 1.08,
};
const ZB = -5, X0 = -10, X1 = 10, H = 7;
const CONTRACT_GRIP = { pos: [0.02, 0.17, 0.05], rot: [-0.15, 0.25, 0.6] };

function brickTex() {
  const r = rng(18);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#8a8076'; c.fillRect(0, 0, w, h);
    const bw = 64, bh = 24;
    for (let y = 0, row = 0; y < h; y += bh, row++) for (let x = row % 2 ? -bw / 2 : 0; x < w; x += bw) {
      const v = r();
      c.fillStyle = `rgb(${150 + v * 40},${70 + v * 22},${52 + v * 16})`;
      c.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      c.fillStyle = 'rgba(255,230,200,0.08)'; c.fillRect(x + 3, y + 3, bw - 8, 4);
    }
  }, { repeat: [10, 3.5] });
}
// a tall arched window with iron glazing bars, glowing with daylight (the sun comes from the front)
function hallWindow(w = 2.2, h = 4.2) {
  const g = new THREE.Group();
  const sky = glow('#dfe8f2', 1.15);
  g.add(M(new THREE.PlaneGeometry(w, h - w / 2), sky, { at: [0, (h - w / 2) / 2, 0.01], cast: false }));
  g.add(M(new THREE.CircleGeometry(w / 2, 24, 0, Math.PI), sky, { at: [0, h - w / 2, 0.01], cast: false }));
  const bar = iron(0.5);
  for (let i = 1; i < 4; i++) g.add(M(new THREE.BoxGeometry(0.05, h, 0.05), bar, { at: [-w / 2 + (i * w) / 4, h / 2, 0.04], cast: false }));
  for (let j = 1; j < 6; j++) g.add(M(new THREE.BoxGeometry(w, 0.05, 0.05), bar, { at: [0, (j * (h - w / 2)) / 6, 0.04], cast: false }));
  g.add(M(rbox(w + 0.4, 0.16, 0.3, 0.02), matte('#d8cdb6', 0.8), { at: [0, -0.06, 0.12] }));
  g.add(M(new THREE.TorusGeometry(w / 2 + 0.1, 0.1, 8, 24, Math.PI), matte('#d8cdb6', 0.8), { at: [0, h - w / 2, 0.05], cast: false }));
  return g;
}
// a guillotine paper cutter: a table, two iron columns, a slanting blade, a hand wheel
function guillotine() {
  const g = new THREE.Group(), fr = paint('#3f6a4a', { roughness: 0.3 });
  g.add(M(rbox(1.3, 0.9, 0.9, 0.03), fr, { at: [0, 0.45, 0] }), M(rbox(1.4, 0.06, 1.0, 0.01), steel(0.3), { at: [0, 0.93, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.14, 1.0, 0.2, 0.02), fr, { at: [s * 0.62, 1.45, -0.2] }));
  g.add(M(rbox(1.4, 0.16, 0.24, 0.02), fr, { at: [0, 1.98, -0.2] }));
  g.add(M(new THREE.BoxGeometry(1.24, 0.22, 0.02), steel(0.15), { at: [0, 1.35, -0.12], rot: [0, 0, 0.08] }));
  const wheel = G(M(new THREE.TorusGeometry(0.3, 0.025, 8, 24), iron()), M(cyl(0.05, 0.08, 12), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 4; i++) wheel.add(M(cyl(0.015, 0.58, 6), iron(), { rot: [0, 0, (i * Math.PI) / 4] }));
  wheel.position.set(0.85, 1.4, 0.05); wheel.rotation.y = Math.PI / 2;
  g.add(wheel, M(rbox(0.5, 0.1, 0.36, 0.01), matte('#f2efe2', 0.7), { at: [-0.1, 1.01, 0.1] }));
  return g;
}
const local = (g, o, d) => g.worldToLocal(o.getWorldPosition(new THREE.Vector3())).toArray().map((v, i) => v + d[i]);
const sheetCard = () => { const m = mapped(sheetTex(), 0.6, { side: THREE.DoubleSide }); return ink(M(new THREE.BoxGeometry(SHEET_W * 0.8, SHEET_D * 0.8, 0.003), m), 0.004); };

export function buildPress() {
  const g = new THREE.Group(), timed = [];
  // ---- the hall ----
  const pt = plankTex('#8a6440', 4, 7);
  pt.wrapS = pt.wrapT = THREE.RepeatWrapping; pt.repeat.set(10, 7); pt.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 16), new THREE.MeshPhysicalMaterial({ map: pt, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 3], cast: false }));
  const brick = mapped(brickTex(), 0.9);
  g.add(M(new THREE.BoxGeometry(X1 - X0 + 0.6, H, 0.3), brick, { at: [0, H / 2, ZB - 0.15] }));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.3, H, 13), brick, { at: [s * (X1 + 0.15), H / 2, ZB + 6.5] }));
  g.add(M(new THREE.BoxGeometry(X1 - X0, 0.9, 0.36), matte('#5a4a3e', 0.85), { at: [0, 0.45, ZB + 0.03] })); // dado
  g.add(M(new THREE.BoxGeometry(X1 - X0, 0.2, 4.6), matte('#6a5a4e', 0.9), { at: [0, H + 0.1, ZB + 2.3], cast: false }));
  for (const x of [-8.0, -4.8, 4.8, 8.0]) g.add(at(hallWindow(2.0, 3.6), x, 1.4, ZB + 0.01));
  // roof trusses and the line shaft that drives the press
  const tm = iron(0.5);
  for (const z of [-3.6, -0.6, 2.4]) {
    g.add(M(new THREE.BoxGeometry(X1 - X0, 0.18, 0.14), tm, { at: [0, 6.4, z] }));
    for (let i = -4; i <= 4; i++) g.add(M(new THREE.BoxGeometry(0.08, 1.0, 0.08), tm, { at: [i * 2.2, 6.85, z], rot: [0, 0, i % 2 ? 0.6 : -0.6] }));
  }
  g.add(M(cyl(0.05, X1 - X0, 12), steel(0.3), { at: [0, 5.25, -1.16], rot: [0, 0, Math.PI / 2] }));
  for (const x of [-6, -2, 2, 6]) g.add(M(new THREE.BoxGeometry(0.08, 1.2, 0.08), tm, { at: [x, 5.85, -1.16] }));
  for (const x of [-5, 0, 5]) g.add(M(cyl(0.18, 0.14, 20), steel(0.3), { at: [x, 5.25, -1.16], rot: [0, 0, Math.PI / 2] }));
  for (const x of [-5.5, 2.4, 5.5]) { const p = F.pendant({ drop: 2.2, r: 0.26 }); p.position.set(x, 6.4, 1.2); g.add(p); }
  for (const x of [-5.5, 2.4, 5.5]) { const L = new THREE.PointLight('#ffdcae', 3.2, 9, 2); L.position.set(x, 3.9, 1.3); g.add(L); }
  // the big sign on the back wall
  const sign = M(new THREE.PlaneGeometry(4.6, 0.95), mapped(signTex([{ t: 'WATERLOW & SONS LTD' }, { t: 'PRINTERS  ·  LONDON', size: 0.55 }], { w: 1024, h: 208, bg: '#1d3a5a', fg: '#f2d38a', border: '#f2d38a', pad: 0.1 }), 0.3), { at: [1.3, 4.5, ZB + 0.07], cast: false });
  g.add(sign, M(rbox(4.8, 1.12, 0.08, 0.03), brass(0.25), { at: [1.3, 4.5, ZB + 0.0] }));
  // ---- the press ----
  const press = printingPress();
  g.add(press);
  timed.push((t) => press.userData.update(t));
  // ---- dressing: paper rolls, the Bank's crates, a trolley of bricks, a workbench, the guillotine, ink drums ----
  for (const [x, z, y] of [[-6.6, -1.6, 0.32], [-6.6, -0.6, 0.32], [-6.6, -1.1, 0.8]]) g.add(at(paperRoll(), x, y, z));
  for (const [x, z, y, s] of [[5.6, -0.8, 0, 1], [6.3, -0.7, 0, 2], [5.9, -0.75, 0.48, 3], [6.8, 0.3, 0, 4], [4.9, 0.4, 0, 5]]) g.add(at(bankCrate(0.6, s), x, y, z, (s % 2) * 0.2 - 0.1));
  const trolley = new THREE.Group();
  trolley.add(M(rbox(1.2, 0.06, 0.7, 0.01), F.wood(F.OAK, 31), { at: [0, 0.6, 0] }), M(rbox(1.2, 0.04, 0.7, 0.01), F.wood(F.OAK, 32), { at: [0, 0.2, 0] }));
  for (const x of [-0.56, 0.56]) for (const z of [-0.31, 0.31]) trolley.add(M(cyl(0.02, 0.6, 6), steel(), { at: [x, 0.4, z] }), M(new THREE.TorusGeometry(0.06, 0.025, 6, 12), matte('#1c1b20', 0.8), { at: [x, 0.07, z], rot: [0, Math.PI / 2, 0] }));
  trolley.add(M(pipe([[0.6, 0.6, -0.3], [0.8, 1.0, -0.3], [0.8, 1.0, 0.3], [0.6, 0.6, 0.3]], 0.02, 6, 20), steel()));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) { const b = noteBrick({ h: 0.06 }); b.position.set(-0.4 + i * 0.34, 0.63 + k * 0.062, -0.24 + j * 0.16); trolley.add(b); }
  g.add(at(trolley, 3.2, 0, 1.6, -0.25));
  const bench = new THREE.Group();
  bench.add(M(rbox(2.2, 0.08, 0.8, 0.02), F.wood(F.WALNUT, 33), { at: [0, 0.9, 0] }));
  for (const x of [-1, 1]) for (const z of [-0.34, 0.34]) bench.add(M(rbox(0.08, 0.9, 0.08, 0.01), F.wood(F.WALNUT, 34), { at: [x, 0.45, z] }));
  bench.add(M(rbox(0.3, 0.18, 0.2, 0.02), iron(0.4), { at: [-0.8, 1.03, 0.2] }), M(cyl(0.02, 0.3, 6), steel(), { at: [-0.8, 1.15, 0.36], rot: [0, 0, Math.PI / 2] })); // vice
  for (let i = 0; i < 3; i++) bench.add(M(rbox(0.5, 0.012, 0.32, 0.004), mapped(canvasTex(128, 80, (c, w, h) => { c.fillStyle = '#c9602c'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,220,170,0.5)'; for (let y = 4; y < h; y += 6) { c.beginPath(); c.moveTo(4, y); c.lineTo(w - 4, y); c.stroke(); } }), 0.25, { metalness: 0.8 }), { at: [-0.1 + i * 0.12, 0.95 + i * 0.013, -0.05 + i * 0.02], rot: [0, 0.1 * i, 0] }));
  bench.add(at(F.bankersLamp(), 0.8, 0.94, -0.2, -0.3), at(F.paperStack({ w: 0.4, d: 0.3, h: 0.1, seed: 4 }), 0.35, 0.94, 0.15, 0.2));
  g.add(at(bench, -4.6, 0, -3.6));
  g.add(at(guillotine(), 4.4, 0, -3.4, -0.2));
  g.add(at(drum('#2a3a7a', 0.9, 0.3), -3.6, 0, 1.6), at(drum('#c44140', 0.9, 0.3), -4.2, 0, 1.9), at(drum('#2a3a7a', 0.7, 0.26), -3.9, 0.9, 1.75));
  g.add(at(ladder(3.4), 7.6, 0, -4.6, 0.1));
  // fire buckets on a rack, a wall clock, a notice board, a stool, a sack of rags
  const rack = G(M(rbox(1.6, 0.08, 0.2, 0.01), F.wood(F.OAK, 35), { at: [0, 1.4, 0] }));
  for (let i = 0; i < 4; i++) rack.add(M(new THREE.CylinderGeometry(0.15, 0.11, 0.3, 16), paint('#d9342c', { roughness: 0.2 }), { at: [-0.6 + i * 0.4, 1.2, 0.12] }), M(new THREE.TorusGeometry(0.11, 0.008, 6, 12, Math.PI), iron(), { at: [-0.6 + i * 0.4, 1.38, 0.12] }));
  g.add(at(rack, -8.0, 0, ZB + 0.2));
  const clock = F.wallClock(0.4); clock.position.set(4.8, 4.9, ZB); g.add(clock);
  const notices = F.framed(1.2, 0.9, (c, w, h) => { c.fillStyle = '#7a5a3a'; c.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 6; i++) { c.fillStyle = ['#f3ecd6', '#e9dcae', '#f6f0e0'][i % 3]; const x = 20 + (i % 3) * (w / 3.2), y = 20 + Math.floor(i / 3) * (h / 2.1); c.fillRect(x, y, w / 3.6, h / 2.5); c.fillStyle = '#3b3542'; for (let k = 0; k < 5; k++) c.fillRect(x + 10, y + 18 + k * 16, w / 3.6 - 24 - r() * 30, 5); } }, { seed: 6 });
  notices.position.set(-4.6, 2.4, ZB); g.add(notices);
  g.add(at(F.sideChair({ pad: '#3f5a4c' }), 2.6, 0, -3.8, 0.4), at(F.wasteBasket({ seed: 4 }), -3.2, 0, -3.9, 0));
  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 }) // feet rest on the floor (ground.js);
  const reis = cast.add('reis', makeStickman(REIS), { at: [0.7, 0, 1.8], yaw: 0, face: 'smug' });
  const printer = cast.add('printer', makeStickman(PRINTER), { at: [1.5, 0, -1.15], yaw: -0.15, face: 'calm' });
  const feeder = cast.add('feeder', makeStickman(FEEDER), { at: [-2.4, 0, -0.1], yaw: 1.0, face: 'calm' });
  const foreman = cast.add('foreman', makeStickman(FOREMAN), { at: [1.45, 0, 1.75], yaw: -0.25, face: 'think' });
  // Reis: the contract held up (flights 1 and 11)
  const con = contract();
  g.add(con);
  cast.attach(con, -10, reis.actor.sockets.handR, CONTRACT_GRIP);
  reis.at(-10).carry({ hand: 'R', carry: [0.3, 0.12, 0.7] });
  reis.at(0).lookAt([1.2, 1.9, 6.5], { dur: 0.6 });
  reis.at(W.fortune - 0.3).nod(1); // (the stack is behind him: he thumbs back at it on "money" and keeps his face to us)
  reis.at(W.money0 - 0.2).point(press.userData.stackTop(W.money0), { hand: 'L', hold: 0.6 });
  reis.at(CUT.s11).lookAt([1.6, 1.5, 6], { dur: 1.2 }).face('smug');
  reis.at(W.paperwork - 0.35).turnTo(0.2, { dur: 0.3 }).lookAt([-0.4, 1.6, 7], { dur: 1.2 });
  // the feeder lays each sheet on the board; the printer squares the stack
  const P = 1.3;
  const feedT = [], squareT = [];
  for (let k = 0; k * P < CUT.end + 1; k++) { feedT.push(k * P + 0.05); squareT.push(k * P + 1.2); }
  feeder.at(-0.4).tap([-1.75, 1.16, 0.05], feedT, { hand: 'L', after: 0.22, lift: 0.12 }).lookAt([-1.5, 1.15, 0.05]);
  printer.at(-0.4).tap(() => press.userData.stackTop(0).map((v, i) => v + [0.1, 0.05, -0.12][i]), squareT, { hand: 'R', after: 0.2, lift: 0.1 }).lookAt([1.2, 1.0, 0]);
  printer.at(CUT.s11 - 0.1).lookAt([3.4, 1.6, 6], { dur: 1 }).face('happy');
  // the foreman checks a printed sheet against the light (flight 3)
  const card = sheetCard();
  g.add(card);
  cast.attach(card, -10, foreman.actor.sockets.handL, { pos: [0.02, 0.13, 0.04], rot: [-0.25, -0.2, 0.05] });
  foreman.at(-10).carry({ hand: 'L', carry: [-0.15, 0.12, 0.66] });
  foreman.at(CUT.s3).lookAt([1.2, 1.55, 2.4], { dur: 1.2 }).face('think');
  foreman.at(W.five + 0.2).nod(1).face('calm');
  foreman.at(W.london1).lookAt([3.6, 1.7, 6], { dur: 1 }).face('smug');
  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.16, color: '#c9b49a', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  const steam = smoke({ at: [-0.78, 2.2, 0], rate: 2, life: 2.4, rise: 0.4, drift: [0.15, 0.05], size: [0.15, 0.7], color: ['#e9e2d6', '#d6cfc6'], opacity: 0.12, seed: 8 });
  g.add(steam.g);
  const stars = glint([
    { at: [0.0, 1.85, 0.4], size: 0.5, t0: W.contract + 0.3 }, { at: [0.62, 1.86, 0.7], size: 0.35, t0: W.printed },
    { at: [1.22, 1.0, 0.0], size: 0.5, t0: W.real3 }, { at: [0, 5.6, ZB + 0.1], size: 0.6, t0: W.waterlow + 0.1 },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); steam.update(t); stars.update(t); });

  const top = press.userData.stackTop;
  const shots = [
    // ONE push down one line of sight (no pan, no cut): Reis and the contract near, the press and its stack of new notes
    // behind him; the camera looks down over his hat, lands on the contract, then on the stack ("money"). Depth plan:
    // near Reis (z 3.4), middle the printer, far the stack (z 0). REIS stands in the line of the lens, not beside it.
    { name: 'press: the forged contract, and real money pouring out', from: CUT.s1, to: CUT.s2, in: 'cut', mood: HALL, shadow: 7,
      T: [CUT.s1, W.contract + 0.4, W.money0 + 0.2, CUT.s2],
      pos: [[1.0, 2.5, 9.6], [1.0, 2.3, 8.0], [1.0, 2.15, 6.6], [1.0, 2.1, 6.3]],
      look: [[1.0, 1.4, 1.0], [1.0, 1.4, 1.0], [1.0, 1.4, 1.0], [1.0, 1.4, 1.0]],
      fov: [38, 36, 36, 36], focus: [8.0, 6.4, 4.9, 4.6], K: [50, 50, 50, 50], pace: 'push', band: 0.05 },
    // ONE push: the foreman with a printed sheet near, the WATERLOW sign far above him on the back wall
    { name: 'press: 500-escudo notes, printed in London by Waterlow and Sons', from: CUT.s3, to: CUT.s4, in: 'cut', mood: HALL, shadow: 8,
      T: [CUT.s3, W.five + 0.3, W.printed, W.waterlow, CUT.s4],
      pos: [[1.3, 1.8, 11.0], [1.3, 1.8, 10.2], [1.3, 1.85, 9.4], [1.3, 1.9, 8.4], [1.3, 1.9, 8.0]],
      look: [[1.3, 2.7, -0.6], [1.3, 2.7, -0.6], [1.3, 2.7, -0.6], [1.3, 2.8, -0.6], [1.3, 2.8, -0.6]],
      fov: [42, 42, 42, 42, 42], focus: [9.2, 8.4, 7.6, 13.4, 13.0], K: [50, 50, 55, 70, 70], pace: 'push', band: 0.05 },
    // ONE push: the same line as the hook, the stack (REAL) behind Reis's contract (FAKE); focus racks near on "paperwork"
    { name: 'press: the money was real, only the paperwork was fake', from: CUT.s11, to: CUT.end, in: 'cut', mood: HALL, shadow: 7,
      T: [CUT.s11, W.real3 + 0.3, W.paperwork, CUT.end],
      pos: [[1.0, 2.4, 9.4], [1.0, 2.3, 8.2], [1.0, 2.15, 6.8], [1.0, 2.1, 6.5]],
      look: [[1.0, 1.4, 1.0], [1.0, 1.4, 1.0], [1.0, 1.4, 1.0], [1.0, 1.4, 1.0]],
      fov: [38, 36, 36, 36], focus: [9.0, 8.6, 5.0, 4.8], K: [50, 50, 50, 50], pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['FORGED', { at: () => local(g, con, [0.5, 0.3, 0.1]), from: W.contract + 0.1, to: W.fortune - 0.2, icon: 'x', rim: '#ff6b5a', size: 0.05 }],
    ['REAL MONEY', { at: (t) => top(t).map((v, i) => v + [0, 0.5, 0][i]), from: W.real0 - 0.05, to: CUT.s2 - 0.05, icon: 'tick', size: 0.05 }],
    ['500 ESCUDOS', { at: [1.15, 2.0, 2.2], from: W.five, to: W.printed + 0.2, size: 0.055 }],
    ['REAL', { at: (t) => top(t).map((v, i) => v + [0, 0.5, 0][i]), from: W.real3 - 0.1, to: W.only, icon: 'tick', size: 0.06 }],
    ['FAKE', { at: () => local(g, con, [0.1, 0.55, 0.12]), from: W.paperwork - 0.05, to: CUT.end, icon: 'x', rim: '#ff6b5a', size: 0.06 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const show = { reis: !between(t, CUT.s2, CUT.s11), foreman: between(t, CUT.s3, CUT.s4), printer: true, feeder: true };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      for (const f of timed) f(t);
      cast.update(t);
      con.visible = show.reis;
      card.visible = show.foreman;
    },
  };
}
