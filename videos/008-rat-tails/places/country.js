// 008 place: the COUNTRYSIDE outside Hanoi. Rice paddies, a dirt road to town, a farm with bamboo pens.
//   flight 7 (CUT.s7-s8)  a man pushes a hand cart of straw-covered baskets toward town across the road in front of the
//                         farm; a rat looks out of one (SMUGGLED IN); the camera pushes toward the farm on the line x = 7
//                         (the cart crosses the picture in front of the pens, nothing is chased): pens full of rats, a
//                         woman feeding them (RAT FARMS, JUST FOR TAILS)
// Local space: the road runs along x at z = 0 to 2.6; paddies either side; the farm at x = 6 to 11, z = -3 to -7.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, signTex, tufts, pebbles, forestHill, scatter, tree, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { makeRat, ratRun } from '@kit/toy/animals.js';
import { makeCast, makeStickman } from '@kit/actor';
import { groundMax, boxGround } from '@kit/actor/ground.js';
import { HUNTER, conicalHat, handcart, basket, straw, cage, sack, streetTree, plasterTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const SUN = sunAt(MOOD.GOLDEN, 40, 26);
const ROAD = [0, 2.6];
const PENS = [[6.6, -3.6], [8.5, -3.4], [7.5, -5.2]];

export function buildCountry() {
  const g = new THREE.Group();
  const timed = [];
  // ---- ground: the road, dikes, paddies of water with rows of rice ----
  const road = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#b8966a'; c.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 1500; i++) { const v = 140 + r() * 50; c.fillStyle = `rgba(${v},${v - 24},${v - 50},0.4)`; c.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 3); } c.fillStyle = 'rgba(90,60,40,0.18)'; c.fillRect(0, h * 0.3, w, 18); c.fillRect(0, h * 0.68, w, 18); }, { repeat: [20, 1] });
  g.add(M(new THREE.BoxGeometry(120, 0.3, ROAD[1] - ROAD[0]), mapped(road, 0.95), { at: [0, 0.0, (ROAD[0] + ROAD[1]) / 2], cast: false }));
  const water = new THREE.MeshPhysicalMaterial({ color: '#7c9a8a', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.6 });
  g.add(M(new THREE.PlaneGeometry(120, 80), water, { rot: [-Math.PI / 2, 0, 0], at: [0, -0.1, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(120, 80), matte('#5a4a34', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.3, 0], cast: false }));
  // dikes: low earth banks dividing the paddies
  const dike = matte('#8a7a52', 0.95);
  for (const z of [-12, -24, 8, 16]) g.add(M(rbox(120, 0.25, 0.6, 0.1), dike, { at: [0, -0.05, z] }));
  for (const x of [-30, -14, 2, 18, 34]) for (const [z0, z1] of [[-24, 0], [2.6, 16]]) g.add(M(rbox(0.6, 0.25, z1 - z0, 0.1), dike, { at: [x, -0.05, (z0 + z1) / 2] }));
  // rice: rows of little green tufts standing in the water, kept off the road and the farm
  const keep = (x, z) => !(z > -0.6 && z < 3.2) && !(x > 4.5 && x < 12.5 && z < -1.5 && z > -8.5) && Math.abs((x + 30) % 16 - 0) > 0.6;
  g.add(tufts([-40, -30, 40, -0.8], 9000, 21, keep, ['#7fae4a', '#8fbe56', '#6f9e40', '#9ac860']), tufts([-40, 3.3, 40, 18], 6000, 22, keep, ['#7fae4a', '#8fbe56', '#6f9e40', '#9ac860']));
  // the far layer: palms and bamboo by a village, blue hills, the city gate far down the road
  const fr = rng(31);
  for (let i = 0; i < 16; i++) g.add(at(streetTree(5 + fr() * 4, 300 + i), -30 + i * 4.2 + fr() * 2, -0.2, -28 - fr() * 6));
  for (let i = 0; i < 10; i++) g.add(at(tree(6 + fr() * 3, 400 + i, ['#4f7a3c', '#6f9a4a', '#86a85a']), -26 + i * 6 + fr() * 2, -0.2, 22 + fr() * 6));
  g.add(at(forestHill({ w: 220, h: 30, d: 60, trees: 9000, seed: 6, size: 0.6, base: '#3f6a4a' }), 0, -2, -80));
  const gate = new THREE.Group();
  at(gate, 46, 0, 1.3, -Math.PI / 2);
  g.add(gate);
  const stone = mapped(plasterTex('#b8ac94', 40), 0.9);
  gate.add(M(new THREE.BoxGeometry(9, 5, 3), stone, { at: [0, 2.5, 0] }), M(new THREE.BoxGeometry(5, 2.4, 2.6), stone, { at: [0, 6.2, 0] }));
  gate.add(M(new THREE.ConeGeometry(4.2, 1.6, 4), matte('#7a3a2a', 0.7), { at: [0, 8.2, 0], rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.55] }));
  gate.add(M(new THREE.PlaneGeometry(2.4, 3.4), matte('#1e1618', 1), { at: [0, 1.7, 1.52], cast: false }));
  // a sign post by the road: HANOI 3 KM
  const sign = G(M(cyl(0.05, 1.9, 8), matte('#6a4a30'), { at: [0, 0.95, 0] }), M(new THREE.PlaneGeometry(1.2, 0.34), mapped(signTex(['HANOI 3 KM'], { w: 512, h: 146, bg: '#efe6d0', fg: '#2a2430', border: '#2a2430' }), 0.6, { side: THREE.DoubleSide }), { at: [0.35, 1.7, 0.03], cast: false }));
  g.add(at(sign, 2.0, 0.15, 0.3, 0.2));

  // ---- the farm: a thatched hut, bamboo pens full of rats, sacks of feed ----
  const farm = new THREE.Group();
  g.add(farm);
  farm.add(M(new THREE.BoxGeometry(8, 0.35, 6.5), matte('#8a7a52', 0.95), { at: [8.5, 0.0, -5.0] }));
  const hut = new THREE.Group();
  at(hut, 10.6, 0.17, -7.0, -0.25);
  farm.add(hut);
  hut.add(M(new THREE.BoxGeometry(3.4, 2.2, 2.6), mapped(plasterTex('#c9b08a', 41), 0.9), { at: [0, 1.1, 0] }));
  const thatch = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9a860'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(110,80,30,0.45)'; c.lineWidth = 2; const r = rng(4); for (let i = 0; i < 400; i++) { const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 6, y + 18 + r() * 10); c.stroke(); } }, { repeat: [3, 2] });
  const roofG = new THREE.ConeGeometry(3.0, 1.8, 4);
  roofG.rotateY(Math.PI / 4);
  roofG.scale(1.25, 1, 0.98);
  hut.add(M(roofG, mapped(thatch, 0.9), { at: [0, 3.0, 0] }));
  hut.add(M(new THREE.PlaneGeometry(0.9, 1.7), matte('#1e1618', 1), { at: [0.6, 0.85, 1.31], cast: false }));
  for (const s of [-1, 1]) hut.add(M(cyl(0.06, 2.3, 6), matte('#8a6a40'), { at: [s * 1.75, 1.15, 1.4] }));
  const pens = [];
  for (const [x, z] of PENS) {
    const p = cage(1.6, 0.55, 1.0, { color: '#c9a35a' });
    at(p, x, 0.17, z, 0.1);
    farm.add(p);
    // feed troughs
    p.add(M(rbox(0.8, 0.08, 0.14, 0.02), matte('#6a4a2a'), { at: [0, 0.05, 0.3] }));
    const rats = [];
    for (let i = 0; i < 10; i++) {
      const r = makeRat({ size: 0.26, seed: 800 + pens.length * 10 + i, fur: ['#7f7477', '#6e6468', '#8a7c76', '#9a8e88'][i % 4] });
      p.add(r.g);
      const cx = -0.45 + (i % 4) * 0.3, cz = -0.25 + Math.floor(i / 4) * 0.4, rad = 0.12 + (i % 3) * 0.05;
      const path = [];
      for (let k = 0; k <= 16; k++) { const a = i + (k / 16) * TAU * (i % 2 ? 1 : -1); path.push([cx + Math.cos(a) * rad, 0.014, cz + Math.sin(a) * rad]); }
      rats.push({ r, path, t0: CUT.s7 + (i % 3) * 0.3, speed: 0.25 + (i % 3) * 0.12 });
    }
    pens.push(rats);
  }
  timed.push((t) => pens.forEach((rats) => rats.forEach((o) => ratRun(o.r, t, o))));
  farm.add(at(sack('#c7b48a'), 9.9, 0.55, -4.9), at(sack('#b8a47a'), 10.3, 0.55, -4.6), at(basket(0.32, 0.3, { seed: 12 }), 5.6, 0.17, -5.6));
  // a sign the farmer painted: RAT TAILS, chalked on a board
  const board = G(M(cyl(0.04, 1.3, 6), matte('#6a4a30'), { at: [0, 0.65, 0] }), M(new THREE.PlaneGeometry(0.9, 0.45), mapped(signTex(['TAILS'], { w: 256, h: 128, bg: '#2a2026', fg: '#f0e6d0', border: '#8a6a44' }), 0.7, { side: THREE.DoubleSide }), { at: [0, 1.25, 0.03], cast: false }));
  farm.add(at(board, 5.4, 0.17, -3.0, 0.3));
  // chickens? no: ducks on the paddy, a buffalo would be too much. A woodpile and water jars by the hut.
  for (const [x, z] of [[11.8, -5.0], [12.2, -5.5]]) farm.add(at(G(M(lathe([[0, 0], [0.26, 0.05], [0.32, 0.36], [0.26, 0.62], [0.16, 0.7], [0, 0.7]], 18), paint('#7a4a30', { roughness: 0.4 }))), x, 0.17, z));

  // ---- the smuggler and his cart ----
  const cast = makeCast(g, { ground: groundMax(boxGround({ x: 0, z: 1.3, w: 120, d: 2.6, top: 0.15 }), boxGround({ x: 8.5, z: -5, w: 8, d: 6.5, top: 0.175 })) }); // the road and the farm yard
  const sm = cast.add('smuggler', makeStickman(HUNTER[1]), { at: [2.0, 0.15, 1.4], yaw: Math.PI / 2, face: 'smug' });
  conicalHat(sm.actor, '#d8c48c');
  sm.at(CUT.s7 - 0.1).walkTo([16, 0.15, 1.4], { speed: 2.6 }); // brisk: he and the cart are across the picture and gone before the pens matter
  const cart = handcart('#8a6a44');
  g.add(cart);
  const load = new THREE.Group();
  cart.add(load);
  const B = cart.userData.bedY + 0.02;
  const baskets = [[-0.3, -0.35], [0.3, -0.35], [-0.3, 0.35], [0.3, 0.35], [0, 0.0]].map(([x, z], i) => { const b = basket(0.24, 0.32, { seed: 20 + i }); at(b, x, B + (i === 4 ? 0.3 : 0), z + 0.1); load.add(b); return b; });
  const st = straw(1.1, 1.3, 5);
  st.position.set(0, B + 0.3, 0.1);
  load.add(st);
  load.add(M(new THREE.TorusGeometry(0.7, 0.012, 4, 30), matte('#6a4a2a'), { at: [0, B + 0.3, 0.1], rot: [0, 0, Math.PI / 2], scale: [1, 0.6, 1] }));
  // the rat that looks out of the top basket
  const peek = makeRat({ size: 0.3, seed: 850 });
  load.add(peek.g);
  const PEEK = [W.smuggled + 0.3, W.countryside + 0.3];
  timed.push((t) => {
    const r = sm.rootAt(t);
    cart.position.set(r.x + 1.95, 0.15, r.z);
    cart.rotation.y = Math.PI / 2;
    cart.children.slice(0, 2).forEach((w) => { w.rotation.x = (r.x - 2.0) / 0.45; });
    const up = Math.min(1, Math.max(0, (t - PEEK[0]) / 0.35)) * Math.min(1, Math.max(0, (PEEK[1] - t) / 0.35));
    peek.g.visible = up > 0.02;
    peek.g.position.set(0, B + 0.5 + 0.17 * up, 0.08);
    peek.g.rotation.set(-0.5 * up, -0.9 + 0.4 * Math.sin(t * 2), 0);
    peek.pose({ t });
  });
  sm.at(-10).reach((t) => { const r = sm.rootAt(t); return [r.x + 0.15, 0.15 + 0.72, r.z + 0.4]; }, { hand: 'L', hold: Infinity });
  sm.at(-10).reach((t) => { const r = sm.rootAt(t); return [r.x + 0.15, 0.15 + 0.72, r.z - 0.4]; }, { hand: 'R', hold: Infinity });
  sm.at(W.countryside - 0.3).lookAt([3, 1.4, 6], { dur: 1.4 }).face('smug');
  // the farmer: scatters feed into the pens
  const farmer = cast.add('farmer', makeStickman({ ...HUNTER[2], hair: 'bun', hairColor: '#1c1618' }), { at: [7.6, 0.17, -4.25], yaw: -0.5, face: 'happy' });
  conicalHat(farmer.actor, '#e2d0a0', 0.4);
  const feed = basket(0.16, 0.14, { seed: 30 });
  feed.userData.floats = true; // carried by the farmer
  g.add(feed);
  cast.attach(feed, -10, farmer.actor.sockets.handL, { pos: [0, 0.05, 0.04], rot: [Math.PI, 0, 0] });
  farmer.at(-10).carry({ hand: 'L', carry: [0.4, -0.3, 0.5] });
  for (const [tt, x, z] of [[W.outside + 0.6, 6.8, -3.7], [W.breeding + 0.3, 8.3, -3.6], [W.theirTails - 0.2, 7.5, -4.9]]) farmer.at(tt).tap([x, 0.85, z], [tt + 0.3], { hand: 'R', lift: 0.25 });
  farmer.at(W.outside + 0.3).lookAt([7.6, 0.4, -3.8], { dur: 2.2 });
  farmer.at(W.theirTails - 0.3).lookAt([5, 1.4, 2], { dur: 1.5 }).face('smug');
  // the feed: grains thrown into the pens
  const grain = puffs();
  g.add(grain.g);
  for (const [tt, x, z] of [[W.outside + 0.6, 6.8, -3.7], [W.breeding + 0.3, 8.3, -3.6], [W.theirTails - 0.2, 7.5, -4.9]]) grain.burst(tt + 0.3, [x, 0.6, z + 0.2], { count: 6, size: 0.12, color: '#f0e0a0', life: 0.7, spread: 0.35, rise: -0.6, opacity: 0.8, seed: Math.round(tt * 10) });
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 2, size: 0.22, color: '#c9a878', life: 0.55, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  const chim = smoke({ at: [10.6, 4.0, -7.0], rate: 4, life: 4, rise: 0.9, drift: [0.4, 0.1], size: [0.3, 1.6], color: ['#e2dcdc', '#c4bec6'], opacity: 0.35, seed: 9 });
  g.add(chim.g);
  timed.push((t) => { grain.update(t); dust.update(t); chim.update(t); });

  const shots = [
    { name: 'country: smuggled in from the countryside, then the rat farm', from: CUT.s7, to: CUT.s8, in: 'whip', dir: 1, mood: SUN, shadow: 16,
      T: [CUT.s7, W.smuggled, W.countryside, W.outside, W.breeding, W.theirTails, CUT.s8],
      pos: [[7.0, 1.9, 9.8], [7.1, 1.85, 9.0], [7.2, 1.8, 8.2], [7.3, 1.75, 7.6], [7.4, 1.7, 6.9], [7.5, 1.65, 6.4], [7.5, 1.65, 6.2]],
      look: [[6.6, 0.9, 1.4], [6.7, 0.9, 1.4], [6.9, 0.9, 0.0], [7.1, 0.8, -3.0], [7.4, 0.8, -4.0], [7.6, 0.95, -4.1], [7.6, 0.95, -4.1]],
      fov: [34, 34, 33, 32, 30, 29, 29], focus: [8.4, 7.6, 8.2, 10.6, 10.9, 10.5, 10.3], K: 50, pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['SMUGGLED IN', { at: () => [cart.position.x, 1.8, cart.position.z], from: W.smuggled + 0.2, to: W.countryside + 0.2, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['RAT FARMS', { at: [6.6, 1.75, -4.2], from: W.breeding, to: CUT.s8 - 0.05, size: 0.06, rim: '#f6c35a' }],
    ['JUST FOR TAILS', { at: [7.2, 0.95, -3.0], from: W.theirTails, to: CUT.s8 - 0.05, size: 0.05, icon: 'tri' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}
