// 101 place: a warm cafe in Pisa, for the reveal's analogy (the calm, amber colour world; Ricks Clips switches colour for
// the explanation). A table whose two south legs are short tilts, like the tower; a souvenir tower on it leans with it.
// You can't make the short legs longer, but the waiter trims the long ones with a saw, and the table (and the souvenir)
// stand level.
//
//   buildCafe() -> { g, update(t), shots }     one flight (CUT.cafe to CUT.section)
//
// Local space: floor y = 0, the table at the origin, its short legs on the +x side. The camera side is +z.
import * as THREE from 'three';
import { paint, matte, mapped, metal, steel, brass, glass, canvasTex } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { M, G, at, lathe, rbox, cyl, signTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);

export const CAFE = { ...MOOD.R_ROOM, sunDir: dir(150, 34), sunI: 2.6, sat: 1.3 };

const LONG = 0.8, SHORT = 0.66, HALF = 0.42; // leg lengths; half the table's width (x) and depth (z)
const SAW = [W.trim - 0.25, W.long + 0.2]; // the saw cuts
const tagTex = (txt, bg) => signTex([txt], { w: 256, h: 110, bg, fg: '#1d1a22', border: '#1d1a22' });

export function buildCafe() {
  const g = new THREE.Group();
  const cast = makeCast(g, { ground: () => 0 });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- the room: checkered floor, a counter with an espresso machine, shelves, an awning-striped wall ----
  const tiles = canvasTex(256, 256, (c, w, h) => {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? '#2a2430' : '#efe6d4'; c.fillRect(x * 64, y * 64, 64, 64); }
  }, { repeat: [8, 8] });
  g.add(M(new THREE.PlaneGeometry(16, 16), mapped(tiles, 0.35, { color: '#ffffff' }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const stripe = canvasTex(512, 256, (c, w, h) => { for (let x = 0; x < w; x += 64) { c.fillStyle = (x / 64) % 2 ? '#e9d9b6' : '#c9493a'; c.fillRect(x, 0, 64, h); } }, { repeat: [3, 1] });
  g.add(M(new THREE.PlaneGeometry(16, 1.0), mapped(stripe, 0.7), { at: [0, 3.2, -4] }));
  g.add(M(new THREE.PlaneGeometry(16, 3.2), matte('#e3b56c', 0.85), { at: [0, 1.6, -4.01] }));
  g.add(M(new THREE.PlaneGeometry(16, 1.0), matte('#7a3a2a', 0.6), { at: [0, 0.5, -3.99] }));
  // the counter and its machine
  const counter = G(
    M(rbox(4.2, 1.05, 0.8, 0.04), F.wood('#6e4127', 3), { at: [0, 0.525, 0] }),
    M(rbox(4.4, 0.06, 0.95, 0.02), paint('#f0ece4', { roughness: 0.2 }), { at: [0, 1.08, 0] }),
  );
  const machine = G(
    M(rbox(0.9, 0.55, 0.5, 0.06), metal('#c9ccd2', 0.15), { at: [0, 0.28, 0] }),
    M(rbox(0.95, 0.08, 0.55, 0.03), brass(0.18), { at: [0, 0.6, 0] }),
    M(lathe([[0, 0], [0.12, 0], [0.12, 0.25], [0.06, 0.32], [0, 0.32]], 20), brass(0.18), { at: [0.2, 0.64, 0] }),
    M(new THREE.SphereGeometry(0.09, 16, 12), metal('#c9372c', 0.25), { at: [-0.25, 0.7, 0] }),
  );
  at(machine, -0.9, 1.11, -0.05);
  counter.add(machine);
  for (let i = 0; i < 5; i++) counter.add(at(F.cup(['#c43a2f', '#2a7ab8', '#f2d23c', '#3a8a4a', '#ffffff'][i]), 0.3 + i * 0.22, 1.11, 0.15));
  at(counter, -2.2, 0, -3.2);
  g.add(counter);
  // shelves with jars and bottles
  for (let s = 0; s < 2; s++) {
    g.add(M(rbox(3.4, 0.05, 0.3, 0.01), F.wood('#6e4127', 5 + s), { at: [2.6, 1.6 + s * 0.6, -3.85] }));
    for (let i = 0; i < 9; i++) {
      const col = ['#3a8a4a', '#c9493a', '#e2a52c', '#2a7ab8', '#7a3a8a'][(i + s) % 5];
      g.add(M(cyl(0.07, 0.3 + (i % 3) * 0.08, 12), glass(col, 0.75), { at: [1.1 + i * 0.36, 1.78 + s * 0.6 + (i % 3) * 0.04, -3.85] }));
    }
  }
  // a framed print of the tower on the wall, and a menu board
  const print = F.framed(0.8, 1.0, (c, w, h) => { c.fillStyle = '#9fc6e8'; c.fillRect(0, 0, w, h); c.save(); c.translate(w * 0.5, h * 0.92); c.rotate(0.1); c.fillStyle = '#f4efe6'; c.fillRect(-w * 0.12, -h * 0.75, w * 0.24, h * 0.75); c.restore(); }, { gilt: true, seed: 2 });
  at(print, 3.6, 2.4, -3.95); g.add(print);
  const menu = F.blackboard({ w: 1.0, h: 1.3, draw: (c, w, h) => { c.fillStyle = '#f4f1e6'; c.font = `900 ${h * 0.1}px Poppins, Arial Black, sans-serif`; c.textAlign = 'center'; c.fillText('CAFFE', w / 2, h * 0.2); c.font = `700 ${h * 0.07}px Poppins, sans-serif`; ['ESPRESSO', 'CAPPUCCINO', 'GELATO', 'TORTA'].forEach((s, i) => c.fillText(s, w / 2, h * (0.38 + i * 0.14))); }, seed: 5 });
  at(menu, 1.6, 1.4, -3.95); g.add(menu);
  // more tables and chairs behind
  for (const [x, z, r] of [[-3.6, -0.8, 0.3], [3.4, -1.4, -0.4], [-2.4, 2.6, 0.1]]) {
    const tb = G(M(cyl(0.38, 0.04, 24), paint('#f0ece4', { roughness: 0.25 }), { at: [0, 0.74, 0] }), M(cyl(0.04, 0.72, 10), metal('#2a2430', 0.3), { at: [0, 0.36, 0] }), M(cyl(0.22, 0.03, 18), metal('#2a2430', 0.3), { at: [0, 0.015, 0] }));
    at(tb, x, 0, z, r); g.add(tb);
    const ch = F.sideChair({ seat: 0.46 }); at(ch, x + 0.6, 0, z + 0.2, -1.2); g.add(ch);
  }
  g.add(M(new THREE.PlaneGeometry(16, 16), matte('#3a2418', 0.8), { rot: [Math.PI / 2, 0, 0], at: [0, 3.6, 0], cast: false })); // the ceiling
  const pend = F.pendant({ drop: 0.9, lit: true }); at(pend, 0, 3.6, 0); g.add(pend);
  const lampL = new THREE.PointLight('#ffcf8a', 22, 8, 1.8); lampL.position.set(0, 2.6, 0.2); g.add(lampL);

  // ---- the hero table: a marble top on four iron legs; the two +x legs are short ----
  const table = new THREE.Group(); // turns about the +x edge, where the short legs stand
  const top = new THREE.Group();
  top.add(M(rbox(HALF * 2 + 0.16, 0.05, HALF * 2 + 0.16, 0.02), paint('#f3eee6', { roughness: 0.2, clearcoat: 0.8 }), { at: [0, 0, 0] }));
  top.add(M(rbox(HALF * 2 + 0.2, 0.025, HALF * 2 + 0.2, 0.01), brass(0.22), { at: [0, -0.03, 0] }));
  const legs = {};
  for (const [k, x, z] of [['nf', -HALF, HALF], ['nb', -HALF, -HALF], ['sf', HALF, HALF], ['sb', HALF, -HALF]]) {
    const leg = new THREE.Group();
    leg.add(M(cyl(0.025, 1, 10), metal('#2a2430', 0.3), { at: [0, -0.5, 0] }));
    leg.add(M(new THREE.SphereGeometry(0.035, 10, 8), brass(0.2), { at: [0, -1, 0] }));
    leg.position.set(x, -0.04, z);
    top.add(leg);
    legs[k] = leg;
  }
  // tags on the front legs, the words of the analogy
  const tagS = M(new THREE.PlaneGeometry(0.2, 0.086), mapped(tagTex('SHORT', '#f2d23c'), 0.6), { at: [HALF, -0.3, HALF + 0.04] });
  const tagL = M(new THREE.PlaneGeometry(0.2, 0.086), mapped(tagTex('LONG', '#f2a23c'), 0.6), { at: [-HALF, -0.3, HALF + 0.04] });
  top.add(tagS, tagL);
  // a souvenir tower and an espresso cup on the table
  const souvenir = new THREE.Group();
  const sv = new THREE.Group();
  sv.add(M(cyl(0.035, 0.24, 16), paint('#f3eee4', { roughness: 0.3 }), { at: [0, 0.12, 0] }));
  for (let k = 0; k < 7; k++) sv.add(M(cyl(0.039, 0.008, 16), paint('#c9bfae'), { at: [0, 0.03 + k * 0.033, 0] }));
  sv.position.x = -0.035; souvenir.add(sv); souvenir.position.set(0.035, 0.025, 0);
  const svBase = new THREE.Group(); svBase.add(souvenir); svBase.position.set(0.06, 0.025, -0.05);
  top.add(svBase);
  const esp = F.cup('#c43a2f'); at(esp, -0.18, 0.025, 0.12); top.add(esp);
  table.add(top);
  g.add(table);
  // the saw (moves along the long front leg's cut) and its sawdust
  const saw = G(
    M(rbox(0.36, 0.08, 0.006, 0.004), steel(0.25), { at: [0, 0, 0] }),
    M(rbox(0.11, 0.07, 0.03, 0.015), F.wood('#9a5a2a', 2), { at: [0.22, 0.02, 0] }),
  );
  saw.userData.floats = true; // (in the waiter's hand)
  // where the saw is at t: back and forth along the long leg, lower as the cut goes in (its handle is 0.22 m toward -x)
  const sawAt = (t) => {
    const sawing = t > SAW[0] - 0.3 && t < SAW[1] + 0.2, k = Math.sin((t - SAW[0]) * 24);
    return [-HALF - 0.02 + (sawing ? 0.12 * k : 0.1), 0.34 + (LONG - SHORT) * (1 - ease(seg(t, SAW[0] + 0.2, SAW[1]))) * 0.5, HALF + 0.05];
  };
  g.add(saw);

  // ---- the waiter (he sits on a low stool to saw) ----
  const stoolW = G(M(cyl(0.16, 0.04, 16), F.wood('#9a5a2a', 4), { at: [0, 0.3, 0] }), ...[0, 1, 2].map((i) => M(cyl(0.015, 0.3, 6), metal('#2a2430', 0.3), { at: [Math.cos(i * 2.1) * 0.12, 0.15, Math.sin(i * 2.1) * 0.12] })));
  at(stoolW, -1.0, 0, 0.5);
  g.add(stoolW);
  const waiter = add('waiter', { costume: { kind: 'waistcoat', vest: '#1d1a22' }, hair: 'side', moustache: { style: 'handlebar', color: '#2a1d16' }, hairColor: '#2a1d16' }, { at: [-1.0, 0, 0.5], yaw: Math.PI / 2, face: 'calm' }); // (beside the front long leg, turned to it: three-quarter to the lens)
  waiter.at(CUT.cafe).lookAt([0, 0.8, 0], { dur: 2 });
  waiter.at(W.longer - 0.9).point([HALF, 0.3, HALF], { hand: 'R', hold: 1.0 }).face('think');
  waiter.at(W.longer + 0.2).shrug(0.8);
  waiter.at(-5).sit({ seat: 0.355, lean: 0.45 });
  // (the top of the handle, worked out from t: reading the saw's matrix gave the hand last frame's saw, and frames render out of order)
  waiter.at(SAW[0] - 0.75).reach((tt) => { const p = sawAt(tt); return [p[0] - 0.22, p[1] + 0.08, p[2]]; }, { hand: 'R', hold: SAW[1] - SAW[0] + 0.95, in: 0.15 }).face('smug');

  // ---- the flight ----
  const shots = [
    // 11. THE CAFE: a push in from the door to the table, landing on it at "table", then down the short leg, across to
    // the saw at "trim", and up to the souvenir standing level
    { name: 'cafe: a table with one short leg', from: CUT.cafe, to: CUT.section, in: 'dissolve', mood: CAFE, shadow: 6, hazeD: 0.005,
      T: [CUT.cafe, W.table, W.leg, W.trim, W.trim + 0.42, W.long + 0.3, CUT.section],
      pos: [[1.4, 1.9, 5.2], [0.9, 1.4, 2.6], [0.9, 0.9, 1.9], [1.4, 1.15, 3.0], [1.2, 1.3, 2.9], [0.5, 1.35, 2.2], [0.48, 1.35, 2.13]],
      look: [[-0.4, 1.0, -1.2], [0.0, 0.75, 0.0], [0.4, 0.55, 0.3], [-0.45, 0.42, 0.47], [0.1, 0.78, 0.9], [0.05, 0.95, 0.0], [0.05, 0.96, 0.0]],
      fov: [46, 50, 52, 44, 56, 34, 34], focus: [6.7, 2.8, 1.85, 3.3, 3.0, 2.14, 2.07], K: [60, 80, 90, 90, 90, 100, 100], band: 0.06, pace: 'push' },
  ];

  const tiltOf = (t) => {
    const trimmed = ease(seg(t, SAW[0] + 0.2, SAW[1]));
    const longNow = LONG - (LONG - SHORT) * trimmed;
    return { longNow, angle: Math.atan2(longNow - SHORT, HALF * 2) };
  };
  function update(t) {
    const { longNow, angle } = tiltOf(t);
    // the short legs touch the floor; the top turns about their line by `angle`, so the long legs touch too
    legs.nf.scale.y = legs.nb.scale.y = longNow;
    legs.sf.scale.y = legs.sb.scale.y = SHORT;
    table.position.set(HALF, SHORT + 0.04, 0);
    top.position.set(-HALF, 0, 0);
    table.rotation.z = -angle;
    // the souvenir stands straight up in the table's frame, so it leans with the table
    svBase.rotation.z = 0;
    // the saw: back and forth along the long front leg, near the floor
    saw.visible = t > SAW[0] - 0.6;
    saw.position.set(...sawAt(t));
    saw.rotation.set(0, Math.PI, 0); // (the handle toward the waiter, at the table's left side)
    cast.update(t);
  }
  return { g, update, shots, cast };
}
