// 030 place: La Condamine's STUDY (a salon full of instruments). Two visits, one flight each:
//   flight 4 (CUT.s4)  La Condamine at his table, writing; he looks up and points at his slate (a ticket costs a
//                      thousandth of its bond); Voltaire comes in; two friends join: "got a group together"
//   flight 9 (CUT.s9)  later: Voltaire holds up a ticket under a magnifying glass: "the writer had read the small print"
// Local space: floor y = 0, back wall at z = -3.4, side walls at x = -4 and +4, cameras at +z.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { candelabrum, flames, frenchWindow, panelRoom, person, quill, magnifier, slip, ticketTex, bondPile, bookTower, gold, ROYAL, CLARET, SERIF } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;

export const SALON_MOOD = {
  ...MOOD.ROOM, sunDir: dir(24, 38), sun: '#ffe6c4', sunI: 3.0,
  top: '#a0a6b8', hor: '#f2e2c4', gnd: '#5a4a3a', glow: 1.0, disc: 0, envI: 0.9,
  haze: '#d8c4a6', hazeD: 0.01, charTint: '#fff4e4', charShadow: [0.82, 0.78, 0.84], bloom: 0.6, exposure: 0.92, sat: 1.1,
};
const TABLE = { x: 0.1, z: -1.5, w: 1.7, d: 0.9, h: 0.8 };
const SLATE = { x: -1.75, z: -1.7 };
const PAPER = [TABLE.x - 0.1, TABLE.h + 0.004, TABLE.z + 0.15];

function slateDraw(c, w, h) {
  c.fillStyle = 'rgba(236,240,226,0.92)'; c.textBaseline = 'middle';
  c.font = `52px ${F.CHALK}`;
  c.fillText('bond 1000 livres', 40, h * 0.18);
  c.fillText('ticket = 1/1000', 40, h * 0.36);
  c.fillStyle = 'rgba(240,214,122,0.95)';
  c.fillText('= 1 livre', 80, h * 0.52);
  c.fillStyle = 'rgba(236,240,226,0.92)';
  c.fillText('1 ticket = 1 chance', 40, h * 0.72);
  c.strokeStyle = 'rgba(231,161,168,0.95)'; c.lineWidth = 6;
  c.beginPath(); c.ellipse(w * 0.45, h * 0.72, w * 0.43, h * 0.11, 0, 0, TAU); c.stroke();
}
function sumsTex() {
  return canvasTex(384, 512, (c, w, h) => {
    c.fillStyle = '#f3ead2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.font = `40px ${F.CHALK}`;
    c.fillText('1000 → 1', 30, 90); c.fillText('100 → 1/10', 30, 170); c.fillText('= same slip', 30, 250);
    c.strokeStyle = '#b3262a'; c.lineWidth = 5; c.beginPath(); c.moveTo(20, 280); c.lineTo(330, 280); c.stroke();
    c.fillStyle = 'rgba(42,36,48,0.6)'; for (let y = 320; y < h - 30; y += 26) c.fillRect(30, y, 260 + (y % 3) * 20, 5);
  });
}

export function buildSalon() {
  const g = new THREE.Group(), timed = [];
  const X0 = -4.0, X1 = 4.0, ZB = -3.4, H = 4.0;
  g.add(panelRoom({ X0, X1, ZB, ZF: 8, H, wall: '#bfd0d8', gilt: '#c99a3a', floor: '#a06a3c', seed: 31 }));
  const view = (c, w, h) => { c.fillStyle = 'rgba(90,120,90,0.6)'; c.beginPath(); c.ellipse(w * 0.3, h * 0.85, w * 0.5, h * 0.2, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(120,130,150,0.5)'; c.fillRect(w * 0.55, h * 0.6, w * 0.3, h * 0.4); };
  g.add(at(frenchWindow({ w: 1.2, h: 2.4, sill: 0.8, view, curtain: '#7a3a5a' }), 1.6, 0, ZB));
  // the slate on its easel, with La Condamine's sums
  const slate = F.blackboard({ w: 1.3, h: 0.95, draw: slateDraw, seed: 2 });
  const easel = F.easel({ w: 1.3, h: 1.9, bottom: 0.7, base: F.PINE });
  at(easel, SLATE.x, 0, SLATE.z, 0.45);
  g.add(easel);
  at(slate, SLATE.x + 0.05, 1.22, SLATE.z + 0.1, 0.45);
  slate.rotation.x = -0.12;
  g.add(slate);
  // a telescope on a tripod by the window, a globe, a bookcase, a harpsichord-like spinet, a map, a clock
  const scope = new THREE.Group();
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; scope.add(M(pipe([[0, 1.2, 0], [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45]], 0.018, 6, 4), F.wood('#6a3c24', 33))); }
  const tube = G(M(cyl(0.07, 1.1, 18, 0.05), brass(0.18), { rot: [0, 0, Math.PI / 2] }), M(cyl(0.075, 0.06, 18), steel(0.25), { at: [0.5, 0, 0], rot: [0, 0, Math.PI / 2] }), M(cyl(0.035, 0.2, 12), brass(0.2), { at: [-0.62, 0, 0], rot: [0, 0, Math.PI / 2] }));
  tube.position.set(0, 1.28, 0); tube.rotation.set(0, 0.5, 0.45);
  scope.add(tube, M(new THREE.SphereGeometry(0.05, 12, 8), brass(0.2), { at: [0, 1.22, 0] }));
  at(scope, 2.9, 0, -2.3, -0.4);
  g.add(scope);
  g.add(at(F.globe({ r: 0.26, seed: 9 }), -3.0, 0, -0.9));
  const bc = F.bookcase({ w: 1.6, h: 2.6, d: 0.36, base: F.WALNUT, seed: 12 });
  at(bc, -0.9, 0, ZB + 0.2);
  g.add(bc);
  const map = F.framed(1.2, 0.85, (c, w, h) => { c.fillStyle = '#e8dcb8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a8ab0'; c.lineWidth = 3; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, h * i / 6); c.lineTo(w, h * i / 6); c.stroke(); c.beginPath(); c.moveTo(w * i / 6, 0); c.lineTo(w * i / 6, h); c.stroke(); } c.fillStyle = '#8a9a6a'; c.beginPath(); c.ellipse(w * 0.35, h * 0.45, w * 0.18, h * 0.25, 0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(w * 0.7, h * 0.5, w * 0.14, h * 0.3, -0.3, 0, TAU); c.fill(); }, { gilt: true });
  at(map, X1 - 0.03, 2.3, -1.2, -Math.PI / 2);
  g.add(map);
  g.add(at(F.wallClock(0.2), 3.0, 3.1, ZB + 0.02));
  const spinet = new THREE.Group();
  spinet.add(M(rbox(1.5, 0.22, 0.55, 0.03), paint('#2f5a4a', { roughness: 0.25 }), { at: [0, 0.85, 0] }), M(rbox(1.3, 0.03, 0.16, 0.01), matte('#f3ead2', 0.5), { at: [0, 0.97, 0.18] }));
  for (let i = 0; i < 26; i++) spinet.add(M(rbox(0.024, 0.02, 0.09, 0.004, 1), matte('#1a1416', 0.4), { at: [-0.62 + i * 0.05, 0.99, 0.15], cast: false }));
  for (const x of [-0.65, 0.65]) for (const z of [-0.2, 0.2]) spinet.add(M(lathe([[0.03, 0], [0.045, 0.2], [0.025, 0.55], [0.04, 0.74]], 10), gold(0.25), { at: [x, 0, z] }));
  at(spinet, 2.6, 0, -0.4, -Math.PI / 2 + 0.2);
  g.add(spinet);
  g.add(at(F.rug(3.2, 2.4, { seed: 7, field: '#2f4a6a', border: '#7a3530' }), 0.1, 0.006, -0.8));
  const arm = (x, z, ry) => { const ch = F.sideChair({ seat: 0.5, base: F.WALNUT, pad: '#2f5a4a' }); at(ch, x, 0, z, ry); g.add(ch); };
  arm(-1.0, -0.6, 0.6); arm(1.2, -2.25, Math.PI);

  // ---- the table and its things ----
  const tb = new THREE.Group();
  at(tb, TABLE.x, 0, TABLE.z);
  g.add(tb);
  tb.add(M(rbox(TABLE.w, 0.06, TABLE.d, 0.02), F.wood('#7a4426', 34, 0.35, 0.8), { at: [0, TABLE.h - 0.03, 0] }), M(rbox(TABLE.w - 0.1, 0.12, TABLE.d - 0.1, 0.01), F.wood('#5a3220', 35), { at: [0, TABLE.h - 0.12, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) tb.add(M(lathe([[0.03, 0], [0.05, 0.06], [0.025, 0.3], [0.04, 0.55], [0.05, 0.68]], 12), F.wood('#5a3220', 36), { at: [x * (TABLE.w / 2 - 0.08), 0, z * (TABLE.d / 2 - 0.08)] }));
  const sums = F.sheet(sumsTex(), 0.34, 0.45);
  sums.position.set(...PAPER); sums.rotation.y = 0.08;
  g.add(sums);
  const on = (o, x, z, ry = 0) => { o.position.set(TABLE.x + x, TABLE.h, TABLE.z + z); o.rotation.y = ry; g.add(o); return o; };
  on(F.inkwell(), 0.45, -0.2, -0.3);
  on(candelabrum(0.45, 5), -0.62, -0.22);
  on(F.paperStack({ w: 0.26, d: 0.34, h: 0.06, seed: 31 }), 0.6, 0.12, 0.3);
  on(bondPile(2, 51), -0.5, 0.2, -0.2);
  on(bookTower(3, 9, false), 0.25, -0.25, 0.4);
  const q = quill(); g.add(q);

  // flames and lamps
  const l1 = new THREE.PointLight('#ffd9a0', 4, 8, 2); l1.position.set(0.2, 2.8, 0.8);
  g.add(l1);
  g.updateMatrixWorld(true);
  const pts = [];
  g.traverse((o) => { if (o.userData.flames) for (const p of o.userData.flames) pts.push(o.localToWorld(new THREE.Vector3(...p)).toArray()); });
  const fl = flames(pts, { size: 1.1 });
  g.add(fl.g);

  // ---- the people ----
  const cast = makeCast(g);
  const add = (name, key, o, extra) => cast.add(name, person(makeStickman, key, extra), o);
  const cond = add('condamine', 'condamine', { at: [TABLE.x - 0.05, 0, TABLE.z - 0.72], yaw: 0, face: 'calm' });
  const volt = add('voltaire', 'voltaire', { at: [3.4, 0, 0.9], yaw: -2.0, face: 'happy' });
  const fa = add('friendA', 'friendA', { at: [-3.6, 0, 1.2], yaw: 2.0, face: 'happy' });
  const fb = add('friendB', 'friendB', { at: [-3.9, 0, 2.0], yaw: 2.0, face: 'happy' });
  cast.attach(q, -10, cond.actor.sockets.handR, { pos: [0, 0.03, 0.02], rot: [0.3, 0, 0] });
  // flight 4
  cond.at(CUT.s4 - 1).write(PAPER, { dur: W.laCondamine - CUT.s4 + 0.85 }).lookAt(PAPER, { dur: W.laCondamine - CUT.s4 + 0.85 });
  cond.at(W.laCondamine - 0.1).lookAt([0.3, 1.6, 6], { dur: 1.6 }).face('think');
  cond.at(W.rather).face('smug');
  cond.at(W.bigger - 0.3).point([SLATE.x + 0.05, 1.3, SLATE.z + 0.1], { hand: 'L', hold: 1.4 });
  cond.at(W.friend).lookAt(volt, { dur: 1.2 });
  cond.at(W.group).lookAt([0.3, 1.6, 6], { dur: 1 }).nod(2).face('happy');
  volt.at(W.friend - 1.75).walkTo([1.15, 0, -0.75], { speed: 1.6, yaw: -0.55 });
  volt.at(W.voltaire - 0.1).wave({ hand: 'R', dur: 1.0 }).lookAt([0.6, 1.6, 6], { dur: 1.4 });
  fa.at(W.together - 1.6).walkTo([-1.15, 0, -0.35], { speed: 1.9, yaw: 0.45 });
  fb.at(W.together - 2.0).walkTo([-0.45, 0, 0.25], { speed: 2.0, yaw: 0.2 });
  fa.at(W.together).cheer(0.9);
  fb.at(W.together + 0.1).lookAt(cond, { dur: 1 });
  // flight 9: Voltaire alone at the table with a ticket and a magnifying glass
  const ticket = slip({ w: 0.22, d: 0.11, tex: ticketTex(7, { num: '1729' }) });
  const lens = magnifier();
  g.add(ticket, lens);
  volt.at(CUT.s9 - 1).stand({ at: [TABLE.x + 0.05, 0, TABLE.z + 0.85], yaw: 0.05 });
  volt.at(CUT.s9 - 0.9).hold(ticket, { hand: 'L', grip: { pos: [0, 0.08, 0.01], rot: [0, -Math.PI / 2, 0] }, carry: [0.18, 0.18, 0.78] });
  volt.at(CUT.s9 - 0.9).hold(lens, { hand: 'R', grip: { pos: [0, 0.0, 0.0], rot: [-0.9, 0, 0] }, carry: [0.32, 0.02, 0.72] });
  volt.at(CUT.s9 - 0.9).lookAt([0.1, 1.25, -0.3], { dur: 1.5 }).face('think');
  volt.at(W.read - 0.2).lookAt([0.2, 1.6, 6], { dur: 1.6 }).face('smug');
  volt.at(W.print).nod(1);

  const stars = glint([{ at: [TABLE.x + 0.2, 1.4, TABLE.z + 1.1], size: 0.4, t0: W.small2 }]);
  g.add(stars.g);
  timed.push((t) => { fl.update(t); stars.update(t); });

  const shots = [
    { name: 'salon: La Condamine sees a bigger reason; Voltaire; a group', from: CUT.s4, to: CUT.s5, in: 'flash', mood: SALON_MOOD, shadow: 7, band: 0.04,
      T: [CUT.s4, W.laCondamine + 0.2, W.bigger, W.voltaire, W.together, CUT.s5],
      pos: [[0.6, 2.2, 4.4], [0.3, 2.0, 4.6], [-0.7, 1.9, 4.5], [0.7, 1.85, 5.0], [0.2, 2.1, 6.9], [0.2, 2.1, 7.1]],
      look: [[0.05, 1.15, -1.9], [0.0, 1.25, -2.0], [-0.8, 1.3, -1.8], [0.5, 1.2, -1.2], [0.0, 1.15, -0.9], [0.0, 1.15, -0.9]],
      fov: [32, 31, 33, 33, 36, 36], focus: [6.4, 6.6, 6.4, 6.2, 7.8, 8.0], K: 70 },
    { name: 'salon: the writer had read the small print', from: CUT.s9, to: CUT.end, in: 'whip', dir: 1, mood: SALON_MOOD, shadow: 6, band: 0.05,
      T: [CUT.s9, W.read, W.small2, CUT.end],
      pos: [[0.9, 1.9, 4.1], [0.5, 1.75, 3.4], [0.3, 1.6, 2.6], [0.28, 1.58, 2.4]],
      look: [[0.15, 1.2, -0.6], [0.15, 1.25, -0.6], [0.15, 1.25, -0.6], [0.15, 1.25, -0.6]],
      fov: [32, 31, 30, 30], focus: [4.8, 4.0, 3.2, 3.0], K: 80 },
  ];
  const labels = [
    ['LA CONDAMINE', { at: [TABLE.x, 2.25, TABLE.z - 0.72], from: W.laCondamine - 0.05, to: W.voltaire - 0.6, size: 0.05 }],
    ['MATHEMATICIAN', { at: [TABLE.x, 2.02, TABLE.z - 0.72], from: W.mathematician, to: W.voltaire - 0.6, size: 0.036, rim: '#f6c35a' }],
    ['VOLTAIRE', { at: (t) => { const p = volt.rootAt(t); return [p.x, 2.2, p.z]; }, from: W.voltaire - 0.05, to: CUT.s5 - 0.05, size: 0.05, rim: '#f6c35a' }],
    ['SMALL PRINT', { at: [TABLE.x + 0.3, 1.75, TABLE.z + 1.0], from: W.small2 - 0.1, to: CUT.end, size: 0.05, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const v4 = t < CUT.s9 - 0.5;
      const show = { condamine: v4, voltaire: true, friendA: v4, friendB: v4 };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      q.visible = v4;
      ticket.visible = lens.visible = !v4;
      sums.visible = true;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
