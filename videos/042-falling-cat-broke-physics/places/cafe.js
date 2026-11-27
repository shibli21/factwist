// 042 place: a Paris CAFÉ terrace in the afternoon sun: a cream stone front with tall glowing windows, a striped
// awning, marble tables and bistro chairs, bay trees in tubs, an advertising column, a lamp post, cobbles. A sceptic
// in a top hat holds court at a table; his friend sits and laughs.
//   flight 4 (CUT.s4)  "There was an easy answer. It pushes off the hands, a sceptic could say. Give it a little turn
//                      at the start, and of course it'll keep turning. That was a good answer for anything shaped like
//                      a solid block."
// The sceptic is dramatised (a composite); the objection is on record in Marey's note. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { parisLamp, blockTop, plateTex, SCEPTIC, FRIEND, HEAVY } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const SUN = sunAt(MOOD.GOLDEN, -40, 34);
const FZ = -3.2; // the café front
const TABLE = [0.15, 0, 0.1];
const BLOCK_AT = [TABLE[0] + 0.12, 0.74, TABLE[2] - 0.1];
const SPIN0 = W.turn; // the flick
// the block's angle: a flick, then it keeps turning, slowing only a little (a pure function of t)
const spin = (t) => (t < SPIN0 ? 0 : 7.5 * (1 - Math.exp(-(t - SPIN0) * 0.12)) / 0.12);

function stoneTex() {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#e6d6b8'; c.fillRect(0, 0, w, h);
    const r = rng(7);
    c.strokeStyle = 'rgba(150,126,96,0.45)'; c.lineWidth = 3;
    for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 64) % 2 ? 0 : 64; x < w; x += 128) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 64); c.stroke(); } }
    for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${170 + r() * 50},${150 + r() * 40},${110 + r() * 40},0.25)`; c.fillRect(r() * w, r() * h, 3, 3); }
  }, { repeat: [4, 3] });
}
function cobbleTex() {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#6f6a72'; c.fillRect(0, 0, w, h);
    const r = rng(12);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const v = 120 + r() * 50;
      c.fillStyle = `rgb(${v},${v - 6},${v + 4})`;
      c.beginPath(); c.roundRect(x * 32 + (y % 2) * 16 + 2, y * 32 + 2, 28, 28, 8); c.fill();
    }
  }, { repeat: [14, 10] });
}

// a round marble table on a cast-iron foot (top at 0.72)
function bistroTable() {
  const g = new THREE.Group();
  g.add(M(cyl(0.38, 0.035, 32), paint('#eeeae2', { roughness: 0.2 }), { at: [0, 0.72, 0] }));
  g.add(M(new THREE.TorusGeometry(0.38, 0.012, 8, 40), brass(0.25), { at: [0, 0.72, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.03, 0.7, 12), iron(0.4), { at: [0, 0.36, 0] }));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; g.add(M(pipe([[0, 0.12, 0], [Math.cos(a) * 0.28, 0.02, Math.sin(a) * 0.28]], 0.02, 6, 6), iron(0.4))); }
  return g;
}
// a bistro chair: woven seat, bent-wood back (seat 0.46)
function bistroChair(seed = 1) {
  const g = new THREE.Group(), bw = F.wood('#5a3420', 90 + seed, 0.4, 0.5);
  const weave = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#e9d9b0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c0453e'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) c.fillRect(i * 16, j * 16, 16, 16); });
  g.add(M(cyl(0.21, 0.04, 24), mapped(weave, 0.7), { at: [0, 0.46, 0] }));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.785; g.add(M(pipe([[Math.cos(a) * 0.16, 0.45, Math.sin(a) * 0.16], [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2]], 0.016, 6, 4), bw)); }
  g.add(M(pipe([[-0.17, 0.46, -0.12], [-0.19, 0.8, -0.2], [0, 0.92, -0.24], [0.19, 0.8, -0.2], [0.17, 0.46, -0.12]], 0.018, 6, 24), bw));
  g.add(M(new THREE.TorusGeometry(0.17, 0.012, 6, 24), bw, { at: [0, 0.25, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
const cupSaucer = () => G(M(cyl(0.07, 0.01, 20), paint('#f4f0e8'), { at: [0, 0.005, 0] }), M(lathe([[0, 0], [0.035, 0], [0.045, 0.06], [0.042, 0.065], [0, 0.065]], 16), paint('#f4f0e8')), M(cyl(0.038, 0.004, 16), matte('#5a3420', 0.3), { at: [0, 0.058, 0] }));

export function buildCafe() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const timed = [];

  // ---- the street and the pavement ----
  g.add(M(new THREE.PlaneGeometry(60, 40), mapped(cobbleTex(), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.01, 6], cast: false }));
  const pave = M(new THREE.PlaneGeometry(24, 5.4), mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9bfae'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,108,96,0.5)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }, { repeat: [24, 5] }), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.005, FZ + 2.7], cast: false });
  g.add(pave);
  g.add(M(rbox(24, 0.14, 0.24, 0.02), matte('#a49a8c', 0.8), { at: [0, 0.07, FZ + 5.4] })); // kerb

  // ---- the café front: stone, tall windows with warm light, a door, the sign, the awning ----
  const stone = mapped(stoneTex(), 0.85);
  g.add(M(new THREE.BoxGeometry(16, 9, 0.4), stone, { at: [0, 4.5, FZ - 0.2] }));
  const frame = paint('#2f4a3e', { roughness: 0.35 });
  for (const x of [-4.2, -1.6, 1.6, 4.2]) {
    g.add(M(rbox(2.0, 2.4, 0.1, 0.02), frame, { at: [x, 1.6, FZ + 0.02] }));
    g.add(M(new THREE.PlaneGeometry(1.8, 2.2), new THREE.MeshPhysicalMaterial({ color: '#f6c27a', emissive: '#c98a3a', emissiveIntensity: 0.55, roughness: 0.05, clearcoat: 1 }), { at: [x, 1.6, FZ + 0.08], cast: false }));
    for (const s of [-0.3, 0.3]) g.add(M(rbox(0.04, 2.2, 0.04, 0.01), frame, { at: [x + s, 1.6, FZ + 0.1] }));
    // shelves of bottles seen inside
    for (let i = 0; i < 5; i++) g.add(M(cyl(0.05, 0.28, 10), glass(['#3f6a3a', '#7a2a2a', '#c49a3a'][i % 3], 0.85), { at: [x - 0.6 + i * 0.3, 1.2, FZ + 0.06], cast: false }));
  }
  g.add(M(rbox(1.3, 2.6, 0.1, 0.02), F.wood('#6a3c24', 91, 0.4, 0.5), { at: [0, 1.3, FZ + 0.04] }));
  g.add(M(new THREE.SphereGeometry(0.04, 10, 8), brass(0.2), { at: [0.45, 1.25, FZ + 0.12] }));
  g.add(M(new THREE.PlaneGeometry(5.6, 0.75), mapped(F.labelTex(['CAFÉ DU MATIN'], { w: 1024, h: 140, bg: '#2f4a3e', fg: '#f2c86a', border: '#c9a44a' }), 0.3, { metalness: 0.2 }), { at: [0, 3.3, FZ + 0.03], cast: false }));
  // balconies and windows on the floors above
  for (const y of [5.0, 7.2]) for (const x of [-4.2, -1.6, 1.6, 4.2]) {
    g.add(M(rbox(1.1, 1.6, 0.08, 0.01), paint('#4a6488'), { at: [x, y, FZ + 0.02] }));
    g.add(M(rbox(1.5, 0.08, 0.5, 0.01), iron(0.4), { at: [x, y - 0.85, FZ + 0.25] }));
    for (let k = 0; k < 7; k++) g.add(M(cyl(0.012, 0.6, 6), iron(0.4), { at: [x - 0.66 + k * 0.22, y - 0.55, FZ + 0.48] }));
    g.add(M(rbox(1.5, 0.04, 0.04, 0.01), iron(0.4), { at: [x, y - 0.25, FZ + 0.48] }));
  }
  // the awning: red and cream stripes sloping out over the terrace, a scalloped valance
  const stripe = canvasTex(512, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#f1e8d6' : '#c4413b'; c.fillRect(i * 32, 0, 32, h); } });
  const aw = M(new THREE.PlaneGeometry(11, 2.4), new THREE.MeshPhysicalMaterial({ map: stripe, roughness: 0.6, side: THREE.DoubleSide }), { at: [0, 3.0, FZ + 1.1], rot: [-Math.PI / 2 + 0.42, 0, 0] });
  g.add(aw);
  for (let i = 0; i < 22; i++) g.add(M(new THREE.CircleGeometry(0.25, 12, 0, Math.PI), new THREE.MeshPhysicalMaterial({ color: i % 2 ? '#f1e8d6' : '#c4413b', roughness: 0.6, side: THREE.DoubleSide }), { at: [-5.25 + i * 0.5, 2.5, FZ + 2.2], rot: [0, 0, Math.PI], cast: false }));
  for (const x of [-5.4, 5.4]) g.add(M(cyl(0.025, 1.3, 8), iron(0.4), { at: [x, 2.4, FZ + 1.6], rot: [0.9, 0, 0] }));

  // ---- terrace: tables, chairs, cups, a newspaper, a bottle; bay trees in tubs; menu board; column; lamp ----
  const table = bistroTable();
  at(table, ...TABLE);
  g.add(table);
  g.add(at(cupSaucer(), TABLE[0] - 0.18, 0.74, TABLE[2] + 0.05), at(cupSaucer(), TABLE[0] + 0.1, 0.74, TABLE[2] - 0.2));
  const paper = M(new THREE.PlaneGeometry(0.3, 0.4), mapped(F.typedTex({ seed: 5, head: 'LE MATIN', lines: 12 }), 0.8), { rot: [-Math.PI / 2, 0, 0.5], at: [TABLE[0] - 0.12, 0.742, TABLE[2] - 0.12], cast: false });
  g.add(paper);
  g.add(M(new THREE.PlaneGeometry(0.16, 0.08), mapped(plateTex(3), 0.7), { rot: [-Math.PI / 2, 0, 0.5], at: [TABLE[0] - 0.1, 0.744, TABLE[2] - 0.06], cast: false }));
  const top = blockTop(0.15);
  at(top.g, ...BLOCK_AT);
  g.add(top.g);
  timed.push((t) => { top.block.rotation.y = spin(t); });
  const chairF = bistroChair(1);
  at(chairF, TABLE[0] - 0.7, 0, TABLE[2] - 0.1, 1.2);
  g.add(chairF);
  g.add(at(bistroChair(2), TABLE[0] + 0.72, 0, TABLE[2] - 0.2, -1.2));
  for (const [x, z, s] of [[-3.0, -1.4, 3], [3.2, -1.2, 4], [-3.4, 1.4, 5], [3.6, 1.2, 6]]) {
    g.add(at(bistroTable(), x, 0, z));
    g.add(at(bistroChair(s), x + 0.55, 0, z + 0.2, -1.6), at(bistroChair(s + 4), x - 0.55, 0, z - 0.1, 1.5));
    g.add(at(cupSaucer(), x + 0.1, 0.74, z));
  }
  const wine = G(M(lathe([[0, 0], [0.04, 0], [0.04, 0.2], [0.015, 0.26], [0.014, 0.32], [0, 0.32]], 14), glass('#3f6a3a', 0.85)), M(cyl(0.016, 0.03, 10), matte('#c4413b', 0.5), { at: [0, 0.32, 0] }));
  g.add(at(wine, 3.25, 0.74, -1.1));
  for (const x of [-2.1, 2.2, -5.6, 5.6]) {
    const tub = G(M(rbox(0.5, 0.5, 0.5, 0.03), F.wood('#2f4a3e', 92, 0.4, 0.4), { at: [0, 0.25, 0] }));
    for (const y of [0.1, 0.4]) tub.add(M(rbox(0.52, 0.04, 0.52, 0.01), brass(0.3), { at: [0, y, 0] }));
    tub.add(M(cyl(0.025, 0.7, 8), F.wood('#5a3a22', 93, 0.6, 0), { at: [0, 0.85, 0] }), M(new THREE.SphereGeometry(0.42, 18, 14), paint('#4f7a3a', { roughness: 0.55 }), { at: [0, 1.45, 0] }));
    g.add(at(tub, x, 0, FZ + 0.5));
  }
  // menu board
  const menu = F.blackboard({ w: 0.7, h: 0.9, draw: (c, w, h) => { c.fillStyle = 'rgba(240,236,220,0.92)'; c.font = `${h * 0.12}px ${F.CHALK}`; c.fillText('Café  15c', w * 0.1, h * 0.25); c.fillText('Crème  20c', w * 0.1, h * 0.45); c.fillText('Vin  30c', w * 0.1, h * 0.65); } });
  at(menu, -1.25, 0, FZ + 0.9, 0.25);
  g.add(menu);
  // an advertising column with posters, a lamp post
  const col = G(M(cyl(0.6, 3.0, 28), mapped(canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#2f4a3e'; c.fillRect(0, 0, w, h);
    const ps = [['#f2c86a', 'THÉÂTRE'], ['#e8dcc4', 'CIRQUE'], ['#c4413b', 'OPÉRA'], ['#7fb0d8', 'EXPOSITION']];
    ps.forEach(([bg, txt], i) => { c.fillStyle = bg; c.fillRect(20 + i * 250, 40, 220, h - 80); c.fillStyle = '#2a2026'; c.font = `44px ${HEAVY}`; c.fillText(txt, 32 + i * 250, 120); for (let k = 0; k < 6; k++) c.fillRect(36 + i * 250, 170 + k * 40, 150 - k * 12, 14); });
  }), 0.7), { at: [0, 1.5, 0] }), M(lathe([[0.66, 0], [0.7, 0.1], [0.5, 0.5], [0.1, 0.9], [0, 0.95]], 24), paint('#2f4a3e'), { at: [0, 3.0, 0] }), M(cyl(0.68, 0.2, 28), paint('#2f4a3e'), { at: [0, 0.1, 0] }));
  g.add(at(col, 4.6, 0, 1.6));
  g.add(at(parisLamp(3.6), -4.4, 0, 2.2));

  // ---- the people: the sceptic stands at the table, his friend sits ----
  const sc = cast.add('sceptic', makeStickman(SCEPTIC), { at: [TABLE[0] - 0.1, 0, TABLE[2] - 0.62], yaw: 0.15, face: 'smug' });
  const fr = cast.add('friend', makeStickman(FRIEND), { at: [TABLE[0] - 0.7, 0, TABLE[2] - 0.1], yaw: 1.05, face: 'calm' });
  fr.at(-1).sit({ seat: 0.48, lean: 0.06, feet: 0.4 });
  fr.at(-1).lookAt(sc, { dur: 100 });
  sc.at(-1).handsOnHips({ dur: W.pushes - 0.35 + 1 });
  sc.at(-1).lookAt([1.4, 1.6, 4.0], { dur: 100 });
  sc.at(W.easy - 0.15).says(0.9).nod(1);
  // "It pushes off the hands": both palms shove forward from the chest, twice
  for (const [tt, k] of [[W.pushes - 0.15, 0], [W.hands - 0.25, 1]]) {
    sc.at(tt).reach([TABLE[0] + 0.15 + 0.02 * k, 1.22, TABLE[2] - 0.12], { hand: 'L', hold: 0.5, in: 0.12 });
    sc.at(tt).reach([TABLE[0] - 0.35 + 0.02 * k, 1.22, TABLE[2] - 0.14], { hand: 'R', hold: 0.5, in: 0.12 });
  }
  sc.at(W.pushes - 0.1).says(1.4).face('smug');
  fr.at(W.hands + 0.1).laugh(1.4);
  // "Give it a little turn at the start": he flicks the block on its spindle; it keeps turning
  sc.at(W.give - 0.1).lookAt(BLOCK_AT, { dur: 1.6 }).face('think');
  sc.at(W.turn - 0.35).tap([BLOCK_AT[0] + 0.07, BLOCK_AT[1] + 0.13, BLOCK_AT[2] + 0.04], [W.turn], { hand: 'R', after: 0.35 });
  sc.at(W.start - 0.1).says(1.4).face('smug').lookAt([1.4, 1.6, 4.0], { dur: 2.2 });
  sc.at(W.keep - 0.2).point(BLOCK_AT, { hand: 'R', hold: 1.4 });
  fr.at(W.keep).lookAt(BLOCK_AT, { dur: 1.8 }).face('happy');
  // "a good answer for anything shaped like a solid block"
  sc.at(W.good - 0.2).shrug(1.0).face('smug');
  sc.at(W.solid - 0.3).point(BLOCK_AT, { hand: 'R', hold: 1.0 });
  fr.at(W.good + 0.3).nod(2);

  const stars = glint([{ at: [BLOCK_AT[0], BLOCK_AT[1] + 0.2, BLOCK_AT[2]], size: 0.3, t0: W.turn + 0.2, every: 0.9 }, { at: [4.6, 3.05, 1.6], size: 0.5, t0: 21.0 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    // ONE flight: from the street to the table, in on the sceptic's push, down to the spinning block, back out
    { name: 'café: the sceptic: it pushes off the hands; give it a turn and it keeps turning', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: SUN, shadow: 12,
      T: [CUT.s4, W.pushes, W.sceptic, W.turn, W.keep, W.good, CUT.s5],
      pos: [[1.6, 2.1, 6.2], [0.75, 1.75, 4.3], [0.55, 1.7, 3.8], [0.7, 1.45, 2.7], [0.85, 1.5, 2.7], [1.0, 1.6, 3.8], [1.05, 1.6, 4.1]],
      look: [[0.0, 1.35, 0.3], [0.0, 1.35, 0.6], [0.0, 1.3, 0.6], [0.2, 1.0, -0.2], [0.2, 1.1, -0.25], [0.1, 1.15, 0.0], [0.15, 1.1, 0.4]],
      fov: [38, 36, 36, 34, 34, 36, 37], focus: [6.0, 3.8, 3.3, 2.65, 2.7, 3.6, 4.0], K: 60, band: 0.05 },
  ];
  const labels = [
    ['PUSHES OFF THE HANDS?', { at: [TABLE[0] - 0.1, 2.15, TABLE[2] - 0.6], from: W.pushes, to: W.sceptic - 0.05, size: 0.044 }],
    ['A SCEPTIC', { at: [TABLE[0] - 0.1, 2.15, TABLE[2] - 0.6], from: W.sceptic, to: W.give - 0.15, size: 0.05 }],
    ['KEEPS TURNING', { at: [BLOCK_AT[0] + 0.05, BLOCK_AT[1] + 0.45, BLOCK_AT[2]], from: W.keep, to: W.good - 0.1, size: 0.05 }],
    ['SOLID BLOCK', { at: [BLOCK_AT[0], BLOCK_AT[1] + 0.55, BLOCK_AT[2]], from: W.solid, to: CUT.s5 - 0.05, size: 0.052, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
