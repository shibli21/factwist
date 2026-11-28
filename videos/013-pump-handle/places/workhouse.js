// 013 place: the YARD of St James's workhouse, Poland Street, round the corner from Broad Street. One flight
// (CUT.s7 to s8): inmates queue at the workhouse's own pump ("had its own well"); the camera rises up the many-windowed
// front ("five hundred and thirty-five people"); down to the matron and Snow with his list ("only five died").
// Local space: the building's front at z = -4 facing +z, yard walls at x = -6 and +6, the gate side toward +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, signTex, pebbles, tufts, crate } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, glint, puffs } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { SNOW, INMATE, MATRON, makePump, pumpStream, terraceHouse, barrel, bucket, heldBucket, waterButt, handcart, listSheet, brickTex, flagTex, settTex, roofline, rep } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const YARD = sunAt(MOOD.GOLDEN, 32, 30);
const FRONT = -4, PS = 0.75;
const PUMP = [0, 0, -1.7];
const P = (x, y, z) => [PUMP[0] + x * PS, PUMP[1] + y * PS, PUMP[2] + z * PS];

export function buildWorkhouse() {
  const g = new THREE.Group(), timed = [];
  // ---- ground: flags round the pump, setts elsewhere, scatter ----
  g.add(M(new THREE.PlaneGeometry(14, 12), mapped(rep(settTex('#86808a', 61), 14 / 1.6, 12 / 1.6), 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.5], cast: false }));
  g.add(M(new THREE.PlaneGeometry(5, 3.2), mapped(rep(flagTex(62), 2.5, 1.6), 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, -2.2], cast: false }));
  g.add(pebbles([-5.5, -3.8, 5.5, 5], 900, 63, ['#5a5258', '#6a6066', '#7a7078']));
  const small = (area, n, seed, colors, s) => { const m = tufts(area.map((v) => v / s), n, seed, null, colors); m.scale.setScalar(s); return m; };
  g.add(small([-5.8, -3.95, 5.8, -3.7], 400, 64, ['#6a7a44', '#5a6a3c', '#7a8a4a'], 0.4), small([-5.9, -3.5, -5.6, 5], 300, 65, ['#6a7a44', '#5a6a3c'], 0.4));
  // ---- the workhouse: a long pale-brick front, three floors of windows, a sign over the door, a clock ----
  for (let i = 0; i < 3; i++) g.add(at(terraceHouse({ w: 5.0, floors: 3, fh: 3.0, base: '#b8a48a', door: i === 1 ? '#2a3a2a' : '#3a3a3a', seed: 100 + i, side: i === 0 ? 1 : -1 }), -5 + i * 5, 0, FRONT));
  g.add(M(new THREE.PlaneGeometry(4.2, 0.6), mapped(signTex(["ST JAMES'S WORKHOUSE", 'POLAND STREET'], { w: 1024, h: 148, bg: '#2a2a32', fg: '#f0e6c8', border: '#c9a040' }), 0.45), { at: [0, 3.35, FRONT + 0.12], cast: false }));
  const clk = F.wallClock(0.4);
  clk.position.set(0, 7.2, FRONT + 0.12);
  clk.userData.floats = true; // on the wall
  g.add(clk);
  g.add(at(roofline({ w: 30, seed: 66, h: 15, church: false }), 0, 0, -16));
  // yard walls with a gate, and a bell on a bracket
  const wall = mapped(rep(brickTex('#8a4a36', 67), 12 / 1.9, 3 / 1.9), 0.86);
  for (const x of [-6, 6]) g.add(M(new THREE.BoxGeometry(0.4, 3, 12), wall, { at: [x, 1.5, 2] }), M(rbox(0.5, 0.12, 12, 0.02), matte('#c8c0b0', 0.7), { at: [x, 3.06, 2] }));
  const gate = new THREE.Group();
  at(gate, 5.8, 0, 3.5, -Math.PI / 2);
  for (let i = 0; i < 14; i++) gate.add(M(cyl(0.02, 2.4, 6), iron(0.45), { at: [-1.3 + i * 0.2, 1.2, 0] }), M(new THREE.ConeGeometry(0.04, 0.12, 6), iron(0.45), { at: [-1.3 + i * 0.2, 2.45, 0] }));
  for (const y of [0.3, 2.1]) gate.add(M(rbox(2.7, 0.06, 0.04, 0.01), iron(0.45), { at: [0, y, 0] }));
  g.add(gate);
  const bell = G(M(lathe([[0.001, 0], [0.16, 0.0], [0.13, 0.08], [0.09, 0.26], [0.04, 0.3], [0.001, 0.3]], 20), brass(0.18)), M(rbox(0.5, 0.05, 0.05, 0.01), iron(0.4), { at: [-0.2, 0.33, 0] }));
  at(bell, -4.0, 3.4, FRONT + 0.4);
  bell.userData.floats = true; // on its bracket
  g.add(bell);
  // ---- the workhouse pump (its own well), grey-blue, with its trough ----
  const pump = makePump({ color: '#3e5a6e', plate: 'WORKHOUSE', scale: PS });
  at(pump, ...PUMP);
  g.add(pump);
  const { pivot } = pump.userData;
  const stream = pumpStream(pump);
  const handleA = (t) => 0.08 + 0.3 * Math.sin(t * 5.0);
  timed.push((t) => { pivot.rotation.z = handleA(t); stream(Math.max(0, Math.sin(t * 5.0 - 0.9))); });
  const knobAt = (t) => { const a = handleA(t), k = pump.userData.knob, b = pump.userData.boss; return P(b.x + k.x * Math.cos(a) - k.y * Math.sin(a), b.y + k.x * Math.sin(a) + k.y * Math.cos(a), b.z); };
  // dressing: washing line with sheets, benches, barrels, a water butt, a handcart, buckets, crates, sacks of potatoes
  for (const x of [-5.5, -2.5]) g.add(M(cyl(0.05, 2.4, 8), matte('#6a4a2a', 0.8), { at: [x, 1.2, 1.8] }));
  g.add(M(pipe([[-5.5, 2.3, 1.8], [-4, 2.1, 1.8], [-2.5, 2.3, 1.8]], 0.008, 4, 12), matte('#d9d0bc', 0.8)));
  for (let i = 0; i < 3; i++) { const sh = M(new THREE.PlaneGeometry(0.8, 1.0, 6, 6), matte(['#efe8d8', '#dfe4e8', '#e9dcc0'][i], 0.9, { side: THREE.DoubleSide }), { at: [-5.0 + i * 0.95, 1.7, 1.8] }); g.add(sh); timed.push((t) => { sh.rotation.x = 0.08 * Math.sin(t * 1.7 + i); }); }
  for (const [x, z, ry] of [[-3.8, -3.5, 0], [3.8, -3.5, 0]]) { const b = G(M(rbox(1.8, 0.06, 0.4, 0.015), mapped(F.woodTex('#8a6a44', 68), 0.7), { at: [0, 0.45, 0] })); for (const s of [-1, 1]) b.add(M(rbox(0.06, 0.45, 0.35, 0.01), mapped(F.woodTex('#7a5a3a', 69), 0.7), { at: [s * 0.75, 0.225, 0] })); at(b, x, 0, z, ry); g.add(b); }
  g.add(at(barrel({ seed: 71 }), 4.8, 0, -3.2), at(barrel({ seed: 72, color: '#8a5a32' }), 5.4, 0, -2.7), at(waterButt(), -5.3, 0, -3.3), at(handcart(), 4.3, 0, 1.0, -0.6));
  g.add(at(crate(0.55, 73), 3.0, 0, -3.4, 0.2), at(crate(0.45, 74), 3.05, 0.55, -3.4, -0.3));
  for (const [x, z] of [[-1.2, -1.1], [1.5, -2.6], [2.0, -2.2]]) g.add(at(bucket({ water: x < 0 }), x, 0, z, x));
  const sack = (x, z, ry) => g.add(M(new THREE.SphereGeometry(0.3, 14, 10), matte('#a8946a', 0.95), { at: [x, 0.25, z], scale: [1, 0.8, 0.75], rot: [0, ry, 0.1] }));
  sack(2.4, -3.5, 0.2); sack(2.0, -3.6, 1.1);

  // ---- people ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const pumper = add('i0', INMATE[0], { at: [P(1.25, 0, -0.55)[0] + 0.05, 0, P(0, 0, -0.65)[2]], yaw: -0.35, face: 'calm' });
  pumper.at(-1).reach(knobAt, { hand: 'R', in: 0.01 }).lookAt(P(0, 0.5, 0.8));
  // the queue with jugs and buckets
  const Q = [[-1.0, -0.6, 0.5], [-1.55, 0.3, 0.6], [-2.1, 1.2, 0.7]];
  const queue = Q.map(([x, z, yaw], i) => { const r = add('q' + i, INMATE[i + 1], { at: [x, 0, z], yaw, face: ['calm', 'deadpan', 'calm'][i] }); const b = heldBucket(); g.add(b); cast.attach(b, -10, r.actor.sockets.handR, { pos: [0, -0.02, 0.0], rot: [Math.PI, 0, 0] }); r.at(-1).lookAt(P(0, 1.2, 0)); return r; });
  queue[0].at(W.own - 0.2).lookAt([1.0, 1.6, 3.6], { dur: 1.4 }).face('happy');
  queue[1].at(W.n535 + 0.2).nod(2);
  const matron = add('matron', MATRON, { at: [1.5, 0, -0.15], yaw: 0.15, face: 'stern' });
  const ledger = G(M(rbox(0.22, 0.3, 0.03, 0.006), matte('#5a2a2a', 0.6)));
  g.add(ledger);
  cast.attach(ledger, -10, matron.actor.sockets.handL, { pos: [0, 0.1, 0.03], rot: [-0.4, 0, 0] });
  matron.at(-1).carry({ hand: 'L', carry: [0.4, -0.1, 0.55] }).lookAt([1.2, 1.4, 1.6]);
  const snow = add('snow', SNOW, { at: [0.9, 0, 0.5], yaw: -0.3, face: 'calm' });
  const list = listSheet();
  g.add(list);
  cast.attach(list, -10, snow.actor.sockets.handL, { pos: [0, 0.1, 0.03], rot: [-0.3, 0, 0] });
  snow.at(-1).carry({ hand: 'L', carry: [0.38, -0.2, 0.55] }).lookAt([1.3, 1.4, 1.8]);
  matron.at(W.n535 - 0.3).lookAt([1.0, 1.5, 2.2], { dur: 2.5 }).says(1.5);
  matron.at(W.onlyFive - 0.2).point(snow, { hand: 'R', hold: 0.6 });
  snow.at(W.n535 - 0.1).write([0.95, 1.05, 0.95], { hand: 'R', dur: 0.8 }).lookAt([0.9, 1.0, 0.9], { dur: 0.8 });
  snow.at(W.onlyFive - 0.2).lookAt([1.2, 1.5, 4.5], { dur: 1.2 }).face('think');
  snow.at(W.died3 + 0.15).lookAt([1.1, 1.6, 4.0], { dur: 1 }).face('smug');

  // ---- effects ----
  const splash = puffs();
  g.add(splash.g);
  for (let k = Math.ceil((CUT.s7 * 5 - 0.9) / (Math.PI * 2)); (0.9 + k * Math.PI * 2) / 5.0 < CUT.s8; k++) splash.burst((0.9 + k * Math.PI * 2) / 5.0, P(0, 0.42, 0.75), { count: 4, size: 0.1, color: '#e6f4f8', life: 0.4, spread: 0.12, rise: 0.4, opacity: 0.5, seed: 50 + k });
  const chim = [-3.4, 2.6].map((x, i) => smoke({ at: [x, 11.6, FRONT - 0.8], rate: 3, life: 6, rise: 0.8, drift: [0.4, -0.1], size: [0.4, 2.4], color: ['#c9c2c8', '#a8a2ae'], opacity: 0.3, seed: 80 + i }));
  chim.forEach((c) => g.add(c.g));
  const stars = glint([{ at: P(0, 2.66, 0), size: 0.4, t0: W.own + 0.1 }, { at: [-4.0, 3.5, FRONT + 0.4], size: 0.3, t0: W.n535 + 0.3 }]);
  g.add(stars.g);
  timed.push((t) => { splash.update(t); chim.forEach((c) => c.update(t)); stars.update(t); });

  const shots = [{
    // one push from the gate: the front of the workhouse and the pump far, the queue left, the matron and Snow near
    name: 'workhouse yard: its own well; 535 people; only five died', from: CUT.s7, to: CUT.s8, in: 'cut', mood: YARD, shadow: 16,
    T: [CUT.s7, W.own, W.n535 + 0.3, W.onlyFive, CUT.s8],
    pos: [[0.5, 3.2, 6.8], [0.7, 2.4, 5.8], [0.95, 1.9, 4.8], [1.1, 1.65, 3.8], [1.15, 1.62, 3.4]],
    look: [[0.2, 2.8, -2.6], [0.5, 2.2, -2.2], [0.85, 1.7, -1.6], [1.15, 1.4, -0.2], [1.2, 1.4, -0.1]],
    fov: [46, 42, 38, 40, 40], focus: [9.5, 8.0, 6.6, 4.4, 4.2], K: [50, 54, 58, 60, 60], pace: 'push', band: 0.05,
  }];
  const labels = [
    ['OWN WELL', { at: P(0, 3.3, 0), from: W.own, to: W.n535 - 0.05, size: 0.055, icon: 'tick' }],
    ['535 PEOPLE', { at: [0, 4.9, FRONT + 0.3], from: W.n535 + 0.05, to: W.onlyFive - 0.1, size: 0.06 }],
    ['ONLY 5 DIED', { at: [1.2, 2.25, 0.0], from: W.onlyFive + 0.1, to: CUT.s8 - 0.03, size: 0.06, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
