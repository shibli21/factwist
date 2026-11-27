// 044 place: the PITHEAD at Killingworth, out in the evening sun. Two spots, two flights:
//   SHAFT  (CUT.s4)  October 1815: Stephenson stands in the corf at the shaft with his lit lamp; a pitman warns him
//                    ("fire is fire"); on "down" the corf sinks into the shaft with him
//   CABIN  (CUT.s6)  November 1815: the better lamp; miners take lamps from the lamp cabin's counter
// Local space: ground y = 0, the shaft at the origin (the rope hangs at x = 0, z = 0), cameras at +z look toward -z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { tufts, pebbles, forestHill, grassTex, concreteTex, tree } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, lathe, rng, plankTex, seg, STEPH, PITMAN, MINER1, MINER2, MINER3, hang, geordieLamp, headframe, corf,
  engineHouse, coalHeap, lampCabin, fence, tub, board, bucket, propPile, brickTex,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 32, 19);
const SUN2 = sunAt(MOOD.GOLDEN, -28, 24);
const CABIN = [14, 0, -1.2];
const DROP = (t) => { const s = Math.max(0, t - W.down); return -2.2 * s * s / (0.6 + s); }; // the corf sinks

function cottage(seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  const w = 5 + r() * 2;
  g.add(M(new THREE.BoxGeometry(w, 2.6, 3.2), new THREE.MeshStandardMaterial({ map: brickTex(['#9a6a52', '#8e5e48', '#a8745a'][seed % 3], seed, [2, 1]), roughness: 0.85 }), { at: [0, 1.3, 0] }));
  const roof = new THREE.Shape(); roof.moveTo(-w / 2 - 0.2, 0); roof.lineTo(w / 2 + 0.2, 0); roof.lineTo(0, 1.3); roof.closePath();
  const rg = new THREE.ExtrudeGeometry(roof, { depth: 3.6, bevelEnabled: false }); rg.translate(0, 0, -1.8);
  g.add(M(rg, matte('#4e4e5c', 0.6), { at: [0, 2.6, 0] }));
  g.add(M(rbox(0.5, 1.0, 0.5, 0.02), new THREE.MeshStandardMaterial({ map: brickTex('#8a5a44', seed + 3), roughness: 0.85 }), { at: [w / 2 - 0.8, 3.7, 0] }));
  for (const x of [-w / 4, w / 4]) g.add(M(rbox(0.7, 0.8, 0.06, 0.02), glow('#ffd28a', 0.9), { at: [x, 1.4, 1.62], cast: false }));
  g.add(M(rbox(0.8, 1.7, 0.08, 0.02), mapped(plankTex('#5a6a7a', seed, 4), 0.8), { at: [0, 0.85, 1.62] }));
  return g;
}

export function buildPithead() {
  const g = new THREE.Group(), timed = [];
  // ---- ground: grass, a cinder bank round the shaft, a track to the lamp cabin ----
  g.add(M(new THREE.PlaneGeometry(500, 500), mapped(grassTex(4, '#74884a', [120, 120]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, 0], cast: false }));
  const bank = M(new THREE.PlaneGeometry(30, 14), new THREE.MeshStandardMaterial({ map: concreteTex(5, 3), color: '#e8dccc', roughness: 0.95 }), { rot: [-Math.PI / 2, 0, 0], at: [6, 0, -0.5], cast: false });
  bank.material.map.repeat.set(5, 3);
  g.add(bank);
  g.add(pebbles([-8, -6, 20, 6], 1600, 3, ['#4a4448', '#5e5658', '#6e6460', '#3a363c']), tufts([-20, 6.5, 26, 16], 2400, 7), tufts([-20, -22, 26, -7.2], 2400, 8));
  g.add(at(forestHill({ w: 160, h: 34, d: 90, trees: 16000, seed: 5, size: 0.4 }), 6, -3, -95));
  for (let i = 0; i < 5; i++) g.add(at(cottage(i + 1), -14 + i * 8.5, 0, -28 - (i % 2) * 2, (i % 2 ? 0.05 : -0.04)));
  for (const [x, z, s] of [[-18, -14, 7], [22, -16, 8], [26, -9, 6]]) g.add(at(tree(s, x * 3 + 1), x, 0, z));

  // ---- the shaft: a stone collar over a dark hole; the headframe over it ----
  g.add(M(lathe([[1.05, 0], [1.4, 0], [1.4, 0.42], [1.32, 0.48], [1.05, 0.48]], 36), new THREE.MeshStandardMaterial({ map: brickTex('#8a8278', 9, [4, 1]), roughness: 0.85 })));
  g.add(M(new THREE.CylinderGeometry(1.05, 1.05, 14, 32, 1, true), matte('#2a2420', 0.95, { side: THREE.BackSide }), { at: [0, -6.9, 0], cast: false }));
  g.add(M(new THREE.CircleGeometry(1.05, 32), matte('#0c0a0c', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -13, 0], cast: false }));
  const hf = headframe(7.5);
  g.add(hf);
  hf.remove(hf.userData.rope);
  const rope = M(cyl(0.022, 1, 6), matte('#3a3028', 0.7), { cast: false });
  g.add(rope);
  const TOP = hf.userData.top[1];
  // the corf, with Stephenson standing in it (he rides it down: he is on its own stage)
  const cf = corf(0.5, 0.62);
  const ride = new THREE.Group();
  ride.add(cf);
  g.add(ride);
  const rideCast = makeCast(ride);
  const st = rideCast.add('steph', makeStickman(STEPH), { at: [0, 0.06, 0.02], yaw: 0.75, face: 'calm' });
  const lamp = geordieLamp({ better: false, lightI: 2.2, seed: 11 });
  ride.add(lamp);
  st.at(-10).hold(lamp, { hand: 'L', grip: { spin: hang(0, 0.6) }, carry: [0.5, 0.05, 0.62] });

  // ---- round the bank ----
  const eh = engineHouse();
  g.add(at(eh, -8.0, 0, -5.0, 0.5));
  const chimney = smoke({ at: [-8.0 - 4.2 * Math.cos(0.5) - 1.5 * Math.sin(0.5), 14.6, -5.0 + 4.2 * Math.sin(0.5) - 1.5 * Math.cos(0.5)], rate: 6, life: 6, rise: 1.2, drift: [0.9, 0.2], size: [0.8, 4.0], color: ['#6a6266', '#a8a0a6'], opacity: 0.5, seed: 4 });
  g.add(chimney.g);
  g.add(at(coalHeap(2.6, 1.5, 9), 7.0, 0, -6.5), at(coalHeap(3.2, 1.9, 11), 10.5, 0, -10));
  // a wagonway from the shaft toward the heaps, with tubs on it
  for (const s of [-1, 1]) g.add(M(rbox(10, 0.06, 0.06, 0.01), steel(0.35), { at: [7, 0.06, -2.2 + s * 0.34], cast: false }));
  for (let x = 2.2; x < 12; x += 0.6) g.add(M(rbox(0.14, 0.05, 0.95, 0.01), matte('#5a4434', 0.85), { at: [x, 0.025, -2.2], cast: false }));
  g.add(at(tub({ seed: 2 }), 3.6, 0, -2.2, Math.PI / 2), at(tub({ seed: 4 }), 5.0, 0, -2.2, Math.PI / 2), at(tub({ seed: 6, coal: false }), 9.2, 0, -2.2, Math.PI / 2));
  g.add(fence([-14, -12], [24, -12], 22));
  const sign = new THREE.Group();
  sign.add(at(board(['KILLINGWORTH', { t: 'COLLIERY', size: 0.6 }], 1.7, 0.7, { bg: '#f1e2b8' }), 0, 1.9, 0));
  for (const x of [-0.75, 0.75]) sign.add(M(rbox(0.1, 2.0, 0.1, 0.02), matte('#5a4030', 0.85), { at: [x, 1.0, -0.06] }));
  g.add(at(sign, -3.4, 0, 1.2, 0.35));
  g.add(at(propPile(7, 2.2, 5), 2.9, 0, 1.9, 0.3), at(bucket(), 2.2, 0, 0.9), at(propPile(6, 2.0, 7), -3.0, 0, -2.6, 1.2));
  const wheelbarrow = G(M(rbox(0.7, 0.3, 0.5, 0.03), mapped(plankTex('#7a5a3a', 61, 4), 0.8), { at: [0, 0.45, 0] }), M(new THREE.TorusGeometry(0.18, 0.04, 8, 18), iron(0.4), { at: [0.5, 0.2, 0], rot: [0, 0, 0] }), M(cyl(0.02, 1.2, 6), matte('#6a4a30', 0.8), { at: [-0.2, 0.45, 0.2], rot: [0, 0, Math.PI / 2 - 0.25] }), M(cyl(0.02, 1.2, 6), matte('#6a4a30', 0.8), { at: [-0.2, 0.45, -0.2], rot: [0, 0, Math.PI / 2 - 0.25] }));
  g.add(at(wheelbarrow, -1.9, 0, -2.2, 0.8));

  // ---- the lamp cabin ----
  const lc = lampCabin(6);
  at(lc.g, ...CABIN);
  g.add(lc.g);
  const counterY = 0.8 + 0.545; // the lamps stand ready on a trestle table in front of the cabin
  const table = G(M(rbox(1.7, 0.06, 0.6, 0.02), mapped(plankTex('#a07a50', 71, 4), 0.8), { at: [0, 0.77, 0] }), ...[[-0.75, -0.25], [0.75, -0.25], [-0.75, 0.25], [0.75, 0.25]].map(([x, z]) => M(rbox(0.06, 0.74, 0.06, 0.01), matte('#6a4a30', 0.85), { at: [x, 0.37, z] })));
  g.add(at(table, CABIN[0] + 0.25, 0, CABIN[2] + 2.15));
  const onCounter = [0, 1, 2, 3].map((i) => {
    const l = geordieLamp({ better: true, light: false, seed: 20 + i });
    l.userData.setFlame(0, 0);
    at(l, CABIN[0] - 0.35 + i * 0.4, counterY, CABIN[2] + 2.15);
    g.add(l);
    return l;
  });
  const cabinLight = new THREE.PointLight('#ffd8a0', 3, 5, 2); cabinLight.position.set(CABIN[0], 2.4, CABIN[2] - 1.2); g.add(cabinLight);
  g.add(at(coalHeap(1.6, 0.9, 13), CABIN[0] + 4.2, 0, CABIN[2] - 2.6), at(bucket(), CABIN[0] - 2.6, 0, CABIN[2] + 0.8), at(propPile(5, 1.8, 15), CABIN[0] + 3.0, 0, CABIN[2] + 0.6, 0.2));

  // ---- people at the shaft ----
  const cast = makeCast(g);
  const pit = cast.add('pitman', makeStickman(PITMAN), { at: [1.55, 0, -0.85], yaw: -0.55, face: 'stern' });
  const lampW = () => { const v = new THREE.Vector3(); lamp.getWorldPosition(v); g.worldToLocal(v); return [v.x, v.y - 0.3, v.z]; };
  pit.at(CUT.s4).lookAt(st, { dur: W.down - CUT.s4 + 1.4 });
  pit.at(W.pitman - 0.1).point(lampW, { hand: 'R', hold: 1.0 });
  pit.at(W.told - 0.2).says(W.arguing - W.told + 0.7);
  pit.at(W.fire - 0.05).shakeHead(2).face('stern');
  pit.at(W.catches - 0.35).handsUp(1.15, { face: 'shock', high: 0.75 });
  pit.at(W.arguing - 0.2).laugh(1.1);
  pit.at(W.october).handsOnHips().face('worried');
  pit.at(W.down + 0.2).shakeHead(2);
  st.at(CUT.s4).lookAt(pit, { dur: W.october - CUT.s4 }).face('calm');
  st.at(W.fire2 - 0.1).lookAt([1.2, 1.6, 8], { dur: W.when - W.fire2 + 0.9 }).face('smug');
  st.at(W.catches + 0.6).lookAt(pit, { dur: W.october - W.catches - 0.6 });
  st.at(W.october + 0.05).lookAt([-1.2, 1.9, 8], { dur: 1.0 });
  st.at(W.first - 0.1).lookAt(() => lamp, { dur: 0.9 }).face('happy');
  st.at(W.down - 0.15).lookAt([0.5, 2.6, 3.6], { dur: 2 }).face('smug');

  // ---- people at the lamp cabin (November) ----
  const st2 = cast.add('steph2', makeStickman(STEPH), { at: [CABIN[0] - 1.3, 0, CABIN[2] + 2.5], yaw: 0.3, face: 'happy' });
  const better = geordieLamp({ better: true, lightI: 2.0, seed: 12 });
  g.add(better);
  st2.at(-10).hold(better, { hand: 'L', grip: { spin: hang(0, 0.5) }, carry: [0.5, 0.2, 0.62] });
  st2.at(W.better - 0.35).carry({ hand: 'L', carry: [0.7, 0.5, 0.55], in: 0.4 }).lookAt(() => better, { dur: 1.2 }).face('smug');
  st2.at(W.miners2).lookAt([CABIN[0] + 1.0, 1.4, CABIN[2] + 1.0], { dur: 1.2 });
  st2.at(W.choosing + 0.2).lookAt([CABIN[0] - 2.4, 1.5, 8], { dur: 2 }).face('happy');
  const lm = cast.add('lampman', makeStickman({ ...MINER3, costume: { kind: 'overalls', denim: '#4a4a5a', shirt: '#efe6cf', kerchief: '#c44140' } }), { at: [CABIN[0] + 0.1, 0.12, CABIN[2] - 0.75], yaw: 0, face: 'happy' });
  lm.at(W.miners2 - 0.4).point([CABIN[0] + 0.3, counterY - 0.3, CABIN[2] + 2.15], { hand: 'R', hold: 1.0 });
  const mA = cast.add('mA', makeStickman(MINER1), { at: [CABIN[0] + 4.4, 0, CABIN[2] + 1.4], yaw: -1.5, face: 'calm' });
  const mB = cast.add('mB', makeStickman(MINER2), { at: [CABIN[0] + 5.6, 0, CABIN[2] + 1.5], yaw: -1.5, face: 'calm' });
  const A_AT = [CABIN[0] + 0.05, 0, CABIN[2] + 1.4], B_AT = [CABIN[0] + 0.85, 0, CABIN[2] + 1.45];
  mA.at(W.came + 0.2).walkTo(A_AT, { speed: 1.5, yaw: 0.05 });
  mB.at(W.came + 0.5).walkTo(B_AT, { speed: 1.6, yaw: -0.05 });
  const PICK_T = W.choosing - 0.25;
  mA.at(PICK_T).pickUp(onCounter[1], { hand: 'R', grip: { spin: hang(0, 0.5) }, dur: 0.35 });
  mB.at(PICK_T + 0.3).pickUp(onCounter[2], { hand: 'L', grip: { spin: hang(0, 0.5) }, dur: 0.35 });
  mA.at(PICK_T + 0.6).lookAt(() => onCounter[1], { dur: 0.8 }).face('happy');
  mB.at(PICK_T + 0.9).lookAt([CABIN[0] - 1.0, 1.5, 9], { dur: 1.5 }).face('happy');
  mA.at(PICK_T + 0.75).carry({ hand: 'R', carry: [0.5, 0.35, 0.6], in: 0.4 });
  mB.at(PICK_T + 1.0).carry({ hand: 'L', carry: [0.5, 0.35, 0.6], in: 0.4 });

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.24, color: '#a89a8a', life: 0.6, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [0, TOP, -0.0], size: 0.5, t0: CUT.s4 + 0.6, dur: 0.35 }, { at: () => { const v = new THREE.Vector3(); better.getWorldPosition(v); g.worldToLocal(v); return [v.x, v.y - 0.1, v.z]; }, size: 0.2, t0: W.better + 0.2, dur: 0.35 }]);
  g.add(stars.g);
  const _a = new THREE.Vector3();
  timed.push((t) => {
    const y = DROP(t);
    ride.position.y = y;
    hf.userData.wheel.rotation.z = y / 0.8;
    // the rope from the sheave's front edge down to the corf's ring
    const bot = y + 0.62 + 0.5 * 1.02 + 0.06, len = TOP - bot;
    rope.scale.y = len; rope.position.set(0, bot + len / 2, 0);
    lamp.userData.setFlame(1, t);
    better.userData.setFlame(1, t);
    dust.update(t); chimney.update(t); stars.update(t);
  });

  const shots = [
    // October: the pitman's warning at the shaft; on "down" the camera cranes over to look down the shaft after him
    { name: 'pithead: fire is fire; he goes down for the trial', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: SUN, shadow: 14,
      T: [CUT.s4, W.fire2, W.october, W.down, CUT.s5],
      pos: [[1.9, 2.1, 8.6], [1.5, 1.95, 8.0], [1.0, 1.9, 7.4], [0.6, 1.8, 4.8], [0.3, 1.6, 3.4]],
      look: [[0.85, 1.4, 0.3], [0.8, 1.35, 0.3], [0.5, 1.3, 0.1], [0.1, 0.7, 0.0], [0.0, -0.3, 0.0]],
      fov: [33, 32, 32, 33, 36], focus: [8.4, 7.8, 7.4, 4.6, 3.6], K: 70, band: 0.04 },
    // November: the better lamp at the lamp cabin; miners come for their lamps
    { name: 'pithead: the better lamp; miners choose it', from: CUT.s6, to: CUT.s7, in: 'flash', mood: SUN2, shadow: 14,
      T: [CUT.s6, W.better, CUT.s7],
      pos: [[CABIN[0] - 2.6, 1.95, CABIN[2] + 10.0], [CABIN[0] - 1.8, 1.85, CABIN[2] + 9.6], [CABIN[0] - 1.0, 1.8, CABIN[2] + 9.6]],
      look: [[CABIN[0] - 1.0, 1.4, CABIN[2] + 2.0], [CABIN[0] - 0.7, 1.35, CABIN[2] + 1.9], [CABIN[0] - 0.45, 1.3, CABIN[2] + 1.7]],
      fov: [33, 32, 32], focus: [8.2, 7.8, 7.7], K: 70, band: 0.04 },
  ];
  const labels = [
    ['A PITMAN', { at: [1.55, 2.25, -0.85], from: W.pitman, to: W.fire - 0.1, size: 0.05 }],
    ['FIRE IS FIRE', { at: [1.55, 2.25, -0.85], from: W.fire, to: W.when - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['OCTOBER 1815', { at: [0.55, 2.5, 0.0], from: W.october, to: W.first - 0.05, size: 0.06, rim: '#f6c35a' }],
    ['FIRST LAMP', { at: lampW, from: W.first, to: CUT.s5 - 0.05, size: 0.05, icon: 'dot', rim: '#f6c35a' }],
    ['NOVEMBER 1815', { at: [CABIN[0] - 0.6, 2.75, CABIN[2] + 2.1], from: W.came, to: W.better - 0.05, size: 0.055, rim: '#f6c35a' }],
    ['BETTER LAMP', { at: [CABIN[0] - 1.3, 2.45, CABIN[2] + 2.5], from: W.better, to: W.miners2 - 0.1, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ['SOME MINERS CHOSE IT', { at: [CABIN[0] - 0.15, 2.5, CABIN[2] + 1.45], from: W.choosing, to: CUT.s7 - 0.05, size: 0.045, icon: 'tick', rim: '#49d67c' }],
  ];
  const update = (t) => {
    const cabin = t >= CUT.s6;
    st.actor.g.visible = ride.visible = !cabin;
    pit.actor.g.visible = !cabin;
    for (const r of [st2, lm, mA, mB]) r.actor.g.visible = cabin;
    better.visible = cabin;
    for (const f of timed) f(t);
    cast.update(t);
    rideCast.update(t);
  };
  return { g, cast, shots, labels, update };
}
