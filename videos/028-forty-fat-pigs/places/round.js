// 028 place: the keep with its NEW ROUND CORNER. Two flights, the time jumps between them (so the same place twice):
//   s10 the 1220s: masons on a scaffold finish the round tower, a block goes up on the hoist   "The castle was repaired. That corner was rebuilt round."
//   s11 today: a mown lawn, visitors; one points up at the round corner among three square ones   "One corner still gives the game away."
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pebbles, tufts, forestHill, grassTex, signTex, lampPole, tree, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeKeep, stoneMat } from '../keep.js';
import { flag, curtain, house, cathedral, mallet, barrel, woodStack, cart, DARKW, OAKW } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const HITS = [0.33, 0.73, 1.13, 1.53].map((d) => CUT.s10 + d); // the mallet strikes
const SUN10 = sunAt(MOOD.GOLDEN, 40, 30), SUN11 = sunAt(MOOD.DAY, 50, 40);

function stGeorge() {
  return canvasTex(384, 256, (c, w, h) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8202e'; c.fillRect(w / 2 - 26, 0, 52, h); c.fillRect(0, h / 2 - 26, w, 52); });
}
function mowTex() {
  return canvasTex(256, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#6f9a48' : '#7faa52'; c.fillRect(0, (i * h) / 8, w, h / 8 + 1); } const r = rng(3); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(40,70,30,${r() * 0.15})`; c.fillRect(r() * w, r() * h, 2, 3); } }, { repeat: [1, 1] });
}

export function buildRound() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- two grounds: a worn building site (1220s) and a mown lawn with paths (today) ----
  const site = new THREE.Group(), today = new THREE.Group();
  g.add(site, today);
  site.add(M(new THREE.PlaneGeometry(900, 900), mapped(grassTex(11, '#7a8a4c', [220, 220]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.03, 0], cast: false }));
  site.add(M(new THREE.CircleGeometry(12, 32), matte('#9a8466', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [11, 0.005, 11], cast: false }));
  site.add(pebbles([4, 6, 20, 20], 3000, 3, ['#cbbd9f', '#b5a68a', '#d8cdb4']), tufts([-30, -10, 40, 40], 6000, 6));
  // the masons' yard: dressed blocks, a banker (bench), a lime pit, a cart of stone
  for (let i = 0; i < 9; i++) site.add(M(rbox(0.9, 0.5, 0.6, 0.04), stoneMat('#c4b69a', 7), { at: [13 + (i % 3) * 1.1, 0.25 + Math.floor(i / 3) * 0.5, 14.5 + (i % 2) * 0.1] }));
  site.add(M(rbox(1.8, 0.8, 0.8, 0.04), OAKW(), { at: [16.5, 0.4, 10.5] }), at(cart({ load: 'stones' }), 19, 0, 15, 0.6), at(woodStack(10, 5), 9, 0, 16, 0.3), at(barrel(), 17.6, 0, 12.2));
  site.add(M(cyl(1.2, 0.3, 20), matte('#efeae0', 0.4), { at: [14, 0.1, 8.5] }));
  const lawnT = mowTex(); lawnT.repeat.set(30, 30);
  today.add(M(new THREE.PlaneGeometry(900, 900), mapped(grassTex(12, '#79a24e', [220, 220]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.03, 0], cast: false }));
  today.add(M(new THREE.PlaneGeometry(120, 120), mapped(lawnT, 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.002, 0], cast: false }));
  today.add(M(new THREE.PlaneGeometry(3, 60), matte('#d8cdb4', 0.95), { rot: [-Math.PI / 2, 0, -0.75], at: [16, 0.006, 22], cast: false }));
  today.add(pebbles([10, 12, 26, 34], 2600, 5, ['#e2d8c2', '#cbbd9f', '#b8ab92']));
  const sign = G(M(rbox(1.6, 1.0, 0.08, 0.02), mapped(signTex(['ROCHESTER', 'CASTLE'], { w: 512, h: 320, bg: '#24412e', fg: '#f2ead6', border: '#f2ead6' }), 0.5), { at: [0, 1.4, 0] }));
  for (const s of [-1, 1]) sign.add(M(cyl(0.05, 1.0, 8), paint('#24412e'), { at: [s * 0.6, 0.5, 0] }));
  today.add(at(sign, 19.5, 0, 17.4, -0.6), at(lampPole(4.2, false), 22, 0, 13, Math.PI / 2), at(tree(8, 3), 30, 0, 4), at(tree(9, 4), -18, 0, 20), at(tree(7, 5), 34, 0, 22));
  const bench = G(M(rbox(1.8, 0.08, 0.5, 0.02), OAKW(), { at: [0, 0.45, 0] }), M(rbox(1.8, 0.4, 0.06, 0.02), OAKW(), { at: [0, 0.75, -0.24] }));
  for (const s of [-1, 1]) bench.add(M(rbox(0.08, 0.45, 0.5, 0.02), paint('#2a2a30'), { at: [s * 0.8, 0.22, 0] }));
  today.add(at(bench, 23, 0, 18.5, -0.9));
  const bin = M(cyl(0.3, 0.8, 16), paint('#2a4a36'), { at: [24.2, 0.4, 16.4] });
  today.add(bin);

  // ---- the keep, twice: under repair, and finished as it stands today ----
  const building = makeKeep({ corner: 'round', repair: true, top: 22, scaffold: true, seed: 5 });
  const done = makeKeep({ corner: 'round', repair: true, seed: 5 });
  g.add(building.g, done.g);
  const hoist = building.g.children.find((c) => c.userData.hoist)?.userData.hoist;
  const fl = flag({ w: 2.6, h: 1.7, tex: stGeorge(), pole: 4.5, seed: 4 });
  at(fl.g, -6.3, 28, -6.3, 0.4);
  done.g.add(fl.g);
  timed.push((t) => fl.update(t));
  const town = new THREE.Group();
  for (let i = 0; i < 10; i++) town.add(at(house({ w: 5, d: 4, h: 4, seed: 70 + i, roof: i % 2 ? '#8a4a36' : '#6a4a3a' }), -40 + (i % 5) * 11, 0, -40 - Math.floor(i / 5) * 14, 0.2 * i));
  town.add(at(cathedral(), 50, 0, -36));
  g.add(town, curtain([[-30, -26], [2, -34], [30, -22]], { closed: false, seed: 9 }));
  const ridge = forestHill({ w: 400, h: 70, d: 150, trees: 16000, seed: 55, size: 0.42 });
  at(ridge, -60, -6, -260, 0.2);
  g.add(ridge);

  // ---- s10: masons ----
  const MASON = (c) => ({ costume: { kind: 'overalls', denim: c, shirt: '#e9d9b8', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#e9dfc6', band: '#8a6a46' }, hair: 'short', hairColor: '#5a3a24', moustache: true });
  const RR = 2.8, C = [6, 6];
  const onDeck = (a, r = RR + 0.55, y = 22.05) => [C[0] + Math.sin(a) * r, y, C[1] + Math.cos(a) * r];
  // on top of the new course, facing out over the edge they are dressing
  const m1 = add('m1', MASON('#7a6a4a'), { at: onDeck(0.45, 1.5, 22), yaw: 0.45, face: 'stern' });
  const m2 = add('m2', MASON('#5a6a7a'), { at: onDeck(1.25, 1.3, 22), yaw: 1.0, face: 'calm' });
  const mal = mallet();
  g.add(mal);
  cast.attach(mal, -10, m1.actor.sockets.handR, { pos: [0, 0, 0.02], rot: [1.2, 0, 0] });
  const strike = onDeck(0.45, RR - 0.35);
  strike[1] = 22.15;
  m1.at(CUT.s10 - 0.3).hammer(strike, { times: HITS, hand: 'R', lift: 0.5 }).lookAt(strike, { dur: 0.7 }).after(0.75).lookAt([13.4, 23.8, 16.2], { dur: 1.6 });
  m1.at(HITS[3] + 0.15).lookAt([22, 16, 26], { dur: 0.6 }).face('happy');
  m2.at(CUT.s10).lookAt([hoist ? hoist.x : 10, 23, hoist ? hoist.z : 10], { dur: 1.4 });
  m2.at(W.rebuilt - 0.2).point([C[0], 23, C[1]], { hand: 'L', hold: 0.6 }).face('happy');
  const boss = add('boss', { costume: { kind: 'robe', color: '#2f5d50', sash: '#c9a24a', trim: '#e9dfc6' }, hair: 'side', hairColor: '#6a4a2a' }, { at: [15.4, 0, 12.6], yaw: -2.4, face: 'calm' });
  boss.at(CUT.s10).lookAt([6, 22, 6], { dur: 2 });
  boss.at(W.repaired - 0.3).nod(2);

  // ---- s11: visitors ----
  const v1 = add('v1', { costume: { kind: 'plain', color: '#e0703a', button: '#f4efe2' }, hair: 'side', hairColor: '#3a2418', glasses: true }, { at: [17.2, 0, 19.6], yaw: 0.55, face: 'happy' });
  const v2 = add('v2', { costume: { kind: 'dress', color: '#3f7fb0', cardigan: '#e2c24a' }, hair: 'bun', hairColor: '#7a3a22' }, { at: [18.4, 0, 20.4], yaw: 0.75, face: 'happy' });
  const v3 = add('v3', { D: 0.46, costume: { kind: 'plain', color: '#49a36a', button: '#f4efe2' }, hair: 'tuft', hairColor: '#c98a3a' }, { at: [16.2, 0, 20.6], yaw: 0.6, face: 'happy' });
  const phone = G(M(rbox(0.08, 0.15, 0.012, 0.01), paint('#1d1c22', { roughness: 0.2 })));
  g.add(phone);
  cast.attach(phone, -10, v2.actor.sockets.handR, { pos: [0, 0.03, 0.03] });
  v2.at(-10).carry({ hand: 'R', carry: [0.3, 0.42, 0.8] });
  v1.at(CUT.s11).lookAt([21, 1.8, 25.2], { dur: 2.5 });
  v1.at(W.oneCorner + 0.05).point([7.6, 22, 7.6], { hand: 'R', hold: 2.0 }).says(1.4);
  v2.at(CUT.s11).lookAt([19.2, 2.1, 21.6], { dur: 3 });
  v3.at(CUT.s11 + 0.3).lookAt([21, 1.8, 25.2], { dur: 2 }).after(1.1).cheer(1.2);

  const dust = puffs();
  g.add(dust.g);
  for (const tt of HITS) dust.burst(tt, strike, { count: 4, size: 0.35, spread: 0.4, life: 0.8, color: ['#efe6d0', '#c9bda4'], opacity: 0.6, seed: Math.round(tt * 10) });
  timed.push((t) => {
    dust.update(t);
    if (hoist) { // the block rides up the rope to the top of the scaffold
      const y = Math.min(hoist.top - 1.2, 8 + (t - CUT.s10) * 3.2);
      hoist.block.position.set(hoist.x, y, hoist.z);
      hoist.rope.position.set(hoist.x, (hoist.top + y + 0.25) / 2, hoist.z);
      hoist.rope.scale.y = Math.max(0.1, hoist.top - y - 0.25);
    }
  });

  const shots = [
    { name: 'round: the masons finish the round tower', from: CUT.s10, to: CUT.s11, in: 'flash', mood: SUN10, shadow: 22,
      T: [CUT.s10, 48.4, CUT.s11],
      pos: [[13.6, 23.5, 16.4], [12.4, 23.9, 15.2], [11.8, 24.6, 14.0]], look: [[7.3, 22.8, 8.4], [7.5, 22.9, 8.1], [7.3, 22.6, 7.6]],
      fov: [34, 33, 34], focus: [9.6, 8.1, 7.2], K: 60, band: 0.04 },
    { name: 'round: today, the round corner among the square ones', from: CUT.s11, to: CUT.end, in: 'flash', mood: SUN11, shadow: 26,
      T: [CUT.s11, 50.3, 51.0, CUT.end],
      pos: [[20.6, 1.8, 25.0], [21.4, 2.2, 25.4], [25, 5.5, 30], [30, 8, 32]], look: [[17.2, 1.4, 19.8], [16.8, 2.6, 18.6], [8, 11, 7], [2, 13, 1]],
      fov: [34, 36, 42, 44], focus: [6.0, 7.5, 28, 42], K: [70, 60, 45, 40], band: 0.04 },
  ];
  const labels = [
    ['REBUILT ROUND', { at: [6.4, 27.5, 6.4], from: W.thatCorner, to: CUT.s11 - 0.05, size: 0.055, icon: 'tick' }],
    ['THE ROUND CORNER', { at: [10.2, 17, 10.2], from: W.oneCorner + 0.1, to: CUT.end, size: 0.055, rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const old = t < CUT.s11;
      site.visible = building.g.visible = old;
      today.visible = done.g.visible = !old;
      for (const r of cast.roles) r.actor.g.visible = r.name.startsWith('v') ? !old : old;
      phone.visible = !old;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
