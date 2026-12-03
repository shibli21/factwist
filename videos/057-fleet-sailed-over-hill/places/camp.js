// 057 place: the Ottoman SIEGE CAMP before the land walls, spring 1453 (flight 2, CUT.s2).
// "You see, in 1453, Sultan Mehmed the Second had Constantinople under siege. He was 21."
// Mehmed steps out of his tent on "Sultan" and stands tall; janissaries at the door; rows of tents, siege lines and
// the city's land walls far off. The camera pushes from the wide camp to him. Everything is a pure function of t.
import * as THREE from 'three';
import { mapped, matte, paint } from '@kit/toy/mat.js';
import { M, at, rbox, cyl, rng, pebbles, tufts } from '@kit/toy/parts.js';
import { rug } from '@kit/toy/furniture.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { fire, smoke, puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { MEHMED, JANISSARY, CREW, tent, brazier, chest, mapTable, cannonballs, cart, wallRun, roundTower, terrain, smooth, pennant, logPile, rock, placed, mergeGeometries } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 35, 26);
const H = (x, z) => 0.6 * Math.sin(x * 0.05 + 1) * Math.cos(z * 0.04) * smooth(9, 26, Math.hypot(x, z - 2));
const camp = (x, z, y) => (Math.hypot(x, z - 2) < 7 ? '#a8946a' : (Math.sin(x * 0.3) * Math.cos(z * 0.25) > 0.55 ? '#9a8a5e' : '#86945a'));

export function buildCamp() {
  const g = new THREE.Group(), timed = [];
  g.add(terrain([-260, -260, 260, 120], H, { n: 140, col: camp, seed: 7 }));
  g.add(pebbles([-14, -6, 14, 14], 900, 3), tufts([-30, -20, 30, 20], 1500, 4, (x, z) => Math.hypot(x, z - 2) > 5));

  // ---- Mehmed's tent: red and gold, the door facing +z; a rug, brazier, map table, chest ----
  const big = tent({ r: 3.6, h: 2.6, roof: 2.4, cloth: '#f0e2c4', stripe: '#b3262a', trim: '#e8b13a', top: '#b02a2e', door: 0.42 });
  g.add(big);
  g.add(at(rug(3.2, 2.2, { seed: 4, field: '#8a2a2a', border: '#2a3a5a', cream: '#e9d6a6' }), 0, 0.01, 4.6));
  const br = brazier();
  g.add(at(br, 2.9, 0, 5.4));
  const fl = fire({ at: [2.9, 0.95, 5.4], size: 0.35, seed: 3, smokeSize: [0.6, 2.2] });
  g.add(fl.g); timed.push((t) => fl.update(t));
  g.add(at(mapTable(), -3.0, 0, 5.6, 0.2), at(chest(0.9, 2), -4.4, 0, 2.2, 0.9), at(chest(0.7, 3), 4.4, 0, 2.4, -0.8));
  for (const [x, z] of [[-3.9, 6.6], [-2.1, 6.7]]) g.add(M(rbox(0.6, 0.18, 0.6, 0.08), paint('#2f4f8a', { roughness: 0.6 }), { at: [x, 0.09, z] }));
  // standards: plain red banners on tall poles flanking the door
  for (const s of [1, -1]) {
    g.add(M(cyl(0.06, 5.2, 8), matte('#4a3226', 0.6), { at: [s * 4.6, 2.6, 4.0] }), M(new THREE.SphereGeometry(0.14, 10, 8), paint('#e8b13a'), { at: [s * 4.6, 5.25, 4.0] }));
    const b = pennant('#c4302a', { w: 1.8, h: 1.1, seed: s + 3, tail: false, amp: 0.14 });
    b.position.set(s * 4.6, 4.5, 4.0);
    g.add(b); timed.push((t) => b.userData.update(t));
  }

  // ---- the camp: rows of tents, wagons, cannonball piles, log piles, campfires ----
  const r = rng(5);
  const cloths = [['#efe4cc', '#2f6a8a', '#e0b04a', '#2f6a8a'], ['#efe4cc', '#3f7a4a', '#e0b04a', '#3f7a4a'], ['#e9dcc0', '#b3262a', '#e0b04a', '#8a2a2a'], ['#efe4cc', '#7a4a8a', '#d9a640', '#5a3a6a']];
  for (let row = 0; row < 6; row++) for (let i = -8; i <= 8; i++) {
    const x = i * 9 + (row % 2) * 4.5 + (r() - 0.5) * 2, z = -12 - row * 11 + (r() - 0.5) * 3;
    if (Math.abs(x) < 7 && row === 0) continue;
    const c = cloths[(i + row + 20) % 4];
    g.add(at(tent({ r: 2.0 + r() * 0.5, h: 1.7, roof: 1.6, cloth: c[0], stripe: c[1], trim: c[2], top: c[3] }), x, H(x, z), z, (r() - 0.5) * 0.6));
  }
  for (const [x, z] of [[-14, 10], [16, 8], [-22, -4], [24, -6], [12, 16], [-12, 18]]) g.add(at(tent({ r: 2.1, h: 1.7, roof: 1.5, cloth: '#efe4cc', stripe: '#2f6a8a', trim: '#e0b04a', top: '#2f6a8a' }), x, H(x, z), z, r() * 6));
  g.add(at(cart(3), 9.5, H(9.5, 3), 3, -0.5), at(cart(4), -10, H(-10, -2), -2, 0.7));
  g.add(at(cannonballs(7, 1), 7.5, H(7.5, 8), 8), at(cannonballs(6, 2), -8.2, H(-8.2, 7), 7));
  g.add(at(logPile(6, 2), 13, H(13, 12), 12, 0.4), at(rock(0.9, 3), -16, H(-16, 13), 13));
  // siege lines: a long earth bank with a timber palisade between the camp and the walls
  const bank = M(rbox(320, 2.2, 6, 0.8), matte('#8a7a54', 1), { at: [0, 0.4, -95], cast: false });
  g.add(bank);
  const stakes = [];
  for (let x = -150; x < 150; x += 1.1) stakes.push(placed(cyl(0.16, 2.6, 6), [x, 2.2, -93.4], [0.12, 0, 0]));
  g.add(M(mergeGeometries(stakes), matte('#7a5a3a', 0.9), { cast: false }));
  // the city's land walls far off: a long double wall with square towers, the city's roofs and domes beyond
  const lw = wallRun(420, { h: 13, d: 5, seed: 31 });
  at(lw, 0, 0, -150);
  g.add(lw);
  for (let x = -200; x <= 200; x += 26) g.add(at(roundTower({ r: 4.2, h: 18, banner: (x / 26) % 3 === 0 ? '#5e3c86' : null, seed: 40 + x }), x, 0, -149));
  const front = wallRun(420, { h: 6, d: 2.4, seed: 32 });
  at(front, 0, 0, -138);
  g.add(front);
  for (const [x, s] of [[-40, 1.4], [30, 1.1], [100, 0.9]]) {
    g.add(M(new THREE.SphereGeometry(10 * s, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), paint('#8a96a6', { roughness: 0.35 }), { at: [x, 14, -185], cast: false }), M(new THREE.CylinderGeometry(10 * s, 11 * s, 14, 24), matte('#e9dcc0', 0.8), { at: [x, 7, -185], cast: false }));
  }
  // campfire smoke rising over the tents
  const smokes = [[-18, -30], [22, -50], [-40, -60], [6, -72]].map(([x, z], i) => { const s = smoke({ at: [x, 1, z], rate: 3, life: 6, rise: 1.3, drift: [0.4, 0.1], size: [1, 4.5], color: ['#d8d2d6', '#a9a3af'], opacity: 0.3, seed: 11 + i }); g.add(s.g); return s; });
  timed.push((t) => smokes.forEach((s) => s.update(t)));

  // ---- people ----
  const cast = makeCast(g, { ground: H });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const mehmed = add('mehmed', MEHMED, { at: [0.7, 0, -1.4], yaw: 0, face: 'stern' });
  mehmed.at(W.sultan - 0.9).walkTo([0.3, 0, 3.0], { speed: 1.4, yaw: 0.06 });
  mehmed.at(W.mehmed + 0.6).lookAt([2.6, 2.4, 12], { dur: 3 }).face('stern');
  mehmed.at(W.constantinople - 0.1).point([-2, 6, -140], { hand: 'R', hold: 1.3 }).lookAt([-3, 4, -20], { dur: 0.7 });
  mehmed.at(W.siege + 0.2).lookAt([1.4, 2.2, 10], { dur: 2 }).face('smug');
  mehmed.at(W.was21 - 0.2).handsOnHips({ dur: 1.4 });
  const jan = [[-2.3, 3.0, 0.15], [2.3, 3.0, -0.15]].map(([x, z, yaw], i) => add('jan' + i, JANISSARY[i + 1], { at: [x, 0, z], yaw, face: 'stern' }));
  jan.forEach((j, i) => { j.at(W.sultan - 0.2).lookAt(mehmed, { dur: 3 }); j.at(W.sultan + 0.3).nod(1); });
  // camp life in the middle distance: two men carry on, one walks across
  const w1 = add('walker', CREW[2], { at: [-11, 0, -5], yaw: 1.4 });
  w1.at(CUT.s2 - 1).walkTo([9, 0, -6.5], { speed: 1.5 });
  const w2 = add('talker', CREW[4], { at: [8.5, 0, -2.5], yaw: -2.2, face: 'talk' });
  w2.at(CUT.s2).lookAt([6.5, 1.6, -3.8], { dur: 9 });
  const w3 = add('listener', CREW[1], { at: [6.8, 0, -4.0], yaw: 0.9, face: 'calm' });
  w3.at(CUT.s2 + 1.5).nod(2);

  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#c9b48a', life: 0.55, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  const shots = [
    { name: 'camp: the siege camp; Mehmed steps out of his tent', from: CUT.s2, to: CUT.s3, in: 'cut', mood: SUN, shadow: 26, pace: 'push',
      T: [CUT.s2, W.sultan, W.constantinople, W.n21, CUT.s3],
      pos: [[5.5, 8.6, 25.0], [3.4, 5.2, 16.5], [2.3, 3.7, 12.6], [1.5, 2.85, 9.9], [1.45, 2.8, 9.6]],
      look: [[0.2, 2.4, 3.9], [0.2, 2.1, 3.9], [0.2, 1.9, 3.6], [0.1, 1.75, 2.6], [0.1, 1.75, 2.7]],
      fov: [38, 36, 34, 34, 34], focusOn: [0.1, 1.6, 3.0], K: 70, band: 0.04 },
  ];
  const labels = [
    ['1453', { at: [-6, 12, -150], from: W.y1453 - 0.05, to: W.mehmed - 0.1, size: 0.07 }],
    ['MEHMED II', { at: [1.6, 3.0, 3.0], from: W.mehmed, to: W.was21 - 0.1, size: 0.055 }],
    ['AGE 21', { at: [1.6, 3.0, 3.0], from: W.n21 - 0.05, to: CUT.s3 - 0.05, size: 0.065 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
