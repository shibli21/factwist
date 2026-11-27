// 030 place: a PARIS STREET in 1729, with a bond seller's stall and a notary's door. Two visits, one flight each:
//   flight 2 (CUT.s2)  Paris, 1729: the bonds have lost their value (the arrow on the seller's board swings down);
//                      a bond is a promise to pay; a passer-by waves the offered bond away
//   flight 5 (CUT.s5)  later: La Condamine buys cheap bonds in bulk onto a handcart; Voltaire comes out of the
//                      notary's with a tower of ticket books
// Local space: ground y = 0, the house fronts at z = -4 facing +z, the street along x, cameras at +z.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pebbles, rng, signTex, crate } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { puffs, smoke, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { parisFacade, stall, handcart, barrel, streetLantern, cobbleTex, bondStack, bondPile, bondTex, bookTower, person, SERIF, ROYAL } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

const SUN = sunAt(MOOD.GOLDEN, 38, 30);
const STALL = { x: 0.6, z: -2.2 };
const NOTARY = { x: 5.4, z: -3.7 };

export function buildStreet() {
  const g = new THREE.Group(), timed = [];
  // ---- ground: cobbles, a stone kerb and gutter, scatter ----
  g.add(M(new THREE.PlaneGeometry(90, 60), mapped(cobbleTex(3, [70, 46]), 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 10], cast: false }));
  g.add(M(rbox(60, 0.14, 0.5, 0.03), matte('#b8ab92', 0.8), { at: [0, 0.07, -3.6] }));
  g.add(M(new THREE.PlaneGeometry(60, 0.4), matte('#3a3640', 0.3), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, 2.2], cast: false }));
  g.add(pebbles([-14, -3.2, 14, 6], 1400, 5, ['#6b6672', '#8a7a6a', '#5a5562', '#a89a86']));
  // straw and leaves in the gutter
  const r = rng(12);
  for (let i = 0; i < 60; i++) g.add(M(new THREE.PlaneGeometry(0.12, 0.03), matte(['#c9a85a', '#a88a4a', '#8a6a3a'][i % 3], 0.9, { side: THREE.DoubleSide }), { rot: [-Math.PI / 2, 0, r() * 3], at: [-12 + r() * 24, 0.006, 1.9 + r() * 0.6], cast: false }));

  // ---- the houses: a row along the street, a gap for a side street, and a far row and towers through it ----
  const houses = [[-11.5, 7, 3, 1, '#e2d6bc'], [-4.2, 7.4, 3, 2, '#e8dcc6'], [3.4, 7.6, 3, 3, '#ddd0b4', true], [10.6, 6.6, 3, 4, '#e6d8be']];
  for (const [x, w, fl, seed, col, door] of houses) { const h = parisFacade({ w, floors: fl, seed, color: col, door }); at(h, x, 0, -4); g.add(h); }
  const far = parisFacade({ w: 12, floors: 4, seed: 7, color: '#cfc2a8' });
  at(far, 18, 0, -26);
  g.add(far);
  // two square towers far off in the haze, and a slate spire
  for (const x of [-30, -22]) g.add(M(rbox(5, 34, 5, 0.1), matte('#b9ad9a', 0.9), { at: [x, 17, -90] }), M(rbox(5.6, 0.8, 5.6, 0.1), matte('#a89c8a', 0.9), { at: [x, 34.4, -90] }));
  g.add(M(new THREE.ConeGeometry(2.2, 14, 8), matte('#5c6474', 0.6), { at: [30, 32, -110] }), M(rbox(4, 25, 4, 0.1), matte('#c2b6a0', 0.9), { at: [30, 12.5, -110] }));
  // shop sign over the notary's door, and a hanging iron sign
  const nsign = M(new THREE.PlaneGeometry(2.0, 0.5), mapped(signTex(['NOTAIRE'], { w: 768, h: 192, bg: '#2a2026', fg: '#f2c86a', border: '#f2c86a', font: SERIF }), 0.4), { at: [NOTARY.x - 0.25, 3.25, -3.93], cast: false });
  g.add(nsign);
  const bracket = G(M(rbox(0.9, 0.05, 0.05, 0.01), iron(), { at: [0.45, 0, 0] }), M(new THREE.PlaneGeometry(0.6, 0.45), mapped(signTex(['RENTES'], { w: 384, h: 288, bg: '#7a2f2b', fg: '#f1e8d2', border: '#f2c86a', font: SERIF }), 0.5, { side: THREE.DoubleSide }), { at: [0.6, -0.3, 0], rot: [0, Math.PI / 2, 0] }));
  at(bracket, -1.1, 3.6, -3.95, -Math.PI / 2);
  g.add(bracket);

  // ---- the stall: the seller's board with an arrow that swings down when the bonds lose value ----
  const st = stall({ w: 2.4, sign: signTex(['RENTES', 'HÔTEL DE VILLE'], { w: 512, h: 232, bg: '#f1e8d2', fg: '#3a2a22', border: '#7a2f2b', font: SERIF }) });
  at(st, STALL.x, 0, STALL.z);
  g.add(st);
  for (let i = 0; i < 3; i++) { const p = bondPile(3 + i, 20 + i); at(p, STALL.x - 0.8 + i * 0.5, 1.06, STALL.z + 0.05, 0.2 * i); g.add(p); }
  const board = new THREE.Group();
  at(board, STALL.x + 1.7, 0, STALL.z + 0.4, -0.35);
  g.add(board);
  board.add(M(cyl(0.035, 1.3, 8), F.wood('#5a3a24', 64), { at: [0, 0.65, 0] }), M(rbox(0.9, 0.9, 0.05, 0.02), F.wood('#6a4428', 65), { at: [0, 1.6, 0] }));
  board.add(M(new THREE.PlaneGeometry(0.8, 0.8), mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#26302a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f1e8d2'; c.textAlign = 'center'; c.font = `700 40px ${SERIF}`; c.fillText('PRIX', w / 2, 46); c.strokeStyle = 'rgba(241,232,210,0.5)'; c.lineWidth = 3; c.beginPath(); c.arc(w / 2, h * 0.6, 80, 0, TAU); c.stroke(); }), 0.8), { at: [0, 1.6, 0.03], cast: false }));
  const arrow = new THREE.Group();
  arrow.position.set(0, 1.55, 0.05);
  board.add(arrow);
  const ash = new THREE.Shape();
  ash.moveTo(-0.03, -0.02); ash.lineTo(0.03, -0.02); ash.lineTo(0.03, 0.2); ash.lineTo(0.08, 0.2); ash.lineTo(0, 0.3); ash.lineTo(-0.08, 0.2); ash.lineTo(-0.03, 0.2);
  arrow.add(M(new THREE.ExtrudeGeometry(ash, { depth: 0.015, bevelEnabled: false }), paint('#d9342c'), { cast: false }));
  timed.push((t) => { const k = ease((t - W.lost) / 0.7); arrow.rotation.z = -0.5 - (Math.PI - 0.0) * k + (k >= 1 ? 0.06 * Math.sin((t - W.lost - 0.7) * 14) * Math.exp(-(t - W.lost - 0.7) * 4) : 0); });

  // ---- dressing: barrels, crates, a lantern, a bench, a cart wheel, pots of flowers, a well ----
  g.add(at(barrel(0.9, 0.32, 1), -3.2, 0, -3.0), at(barrel(0.9, 0.32, 2), -2.6, 0, -3.3), at(barrel(0.8, 0.28, 3), 8.2, 0, -3.2));
  g.add(at(crate(0.6, 5, '#a9855a'), -3.6, 0, -2.3, 0.3), at(crate(0.5, 6, '#9a7a4a'), -3.5, 0.6, -2.35, -0.2), at(crate(0.6, 7, '#a9855a'), 7.4, 0, -2.9, 0.1));
  g.add(at(streetLantern(3.4), -5.6, 0, -2.6), at(streetLantern(3.4), 9.2, 0, -2.4));
  const benchS = G(M(rbox(1.6, 0.08, 0.4, 0.02), F.wood('#7a5a3a', 66), { at: [0, 0.45, 0] }), ...[-0.65, 0.65].map((x) => M(rbox(0.08, 0.45, 0.36, 0.01), F.wood('#5a3a24', 67), { at: [x, 0.22, 0] })));
  g.add(at(benchS, -7.8, 0, -3.0));
  for (const [x, c] of [[-8.6, '#c44140'], [2.0, '#f0b83a'], [6.8, '#c44140']]) { const pot = G(M(cyl(0.22, 0.4, 16, 0.18), paint('#b5633c', { roughness: 0.5 }), { at: [0, 0.2, 0] })); for (let i = 0; i < 9; i++) pot.add(M(new THREE.SphereGeometry(0.08, 8, 6), paint(i % 3 ? '#4f7a3c' : c, { roughness: 0.5 }), { at: [Math.cos(i) * 0.12, 0.45 + (i % 3) * 0.06, Math.sin(i) * 0.12] })); at(pot, x, 0, -3.55); g.add(pot); }
  const well = G(M(cyl(0.6, 0.8, 20), mapped(canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#b8ab92'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,76,60,0.5)'; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, { repeat: [4, 1] }), 0.9), { at: [0, 0.4, 0] }), M(new THREE.TorusGeometry(0.6, 0.06, 8, 24), matte('#a89a80', 0.8), { at: [0, 0.8, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) well.add(M(rbox(0.08, 1.4, 0.08, 0.02), iron(), { at: [s * 0.55, 1.5, 0] }));
  well.add(M(new THREE.TorusGeometry(0.55, 0.03, 6, 16, Math.PI), iron(), { at: [0, 2.2, 0] }));
  g.add(at(well, -6.8, 0, -0.8));
  const cartF = handcart({ color: '#6a4a2a' });
  at(cartF, 7.0, 0, -0.6, 0.6);
  g.add(cartF);
  // smoke from two chimneys
  const ch = [smoke({ at: [-14.3, 16.5, -5.5], rate: 4, life: 5, rise: 1.0, drift: [0.5, 0.1], size: [0.4, 2.4], color: ['#e8e0e4', '#c9c2cc'], opacity: 0.28, seed: 3 }), smoke({ at: [12.6, 16.2, -5.5], rate: 4, life: 5, rise: 1.0, drift: [0.5, 0.1], size: [0.4, 2.4], color: ['#e8e0e4', '#c9c2cc'], opacity: 0.28, seed: 5 })];
  ch.forEach((c) => g.add(c.g));

  // ---- the handcart the group loads in flight 5 ----
  const cart = handcart({ color: '#8a5a34' });
  at(cart, -1.2, 0, -0.9, 0.25);
  g.add(cart);
  const cartPile = bondPile(5, 31);
  at(cartPile, -1.3, 0.64, -0.85, 0.3);
  g.add(cartPile);
  const cartPile2 = bondPile(3, 34);
  at(cartPile2, -0.8, 0.64, -0.75, -0.2);
  g.add(cartPile2);

  // ---- the people ----
  const cast = makeCast(g);
  const add = (name, key, o, extra) => cast.add(name, person(makeStickman, key, extra), o);
  const holder = add('holder', 'holder', { at: [-0.25, 0, -0.75], yaw: 0.75, face: 'worried' });
  const seller = add('seller', 'seller', { at: [1.75, 0, -1.35], yaw: -0.8, face: 'calm' });
  const passer = add('passer', 'passer', { at: [4.6, 0, 0.9], yaw: -Math.PI / 2, face: 'calm' });
  const cond = add('condamine', 'condamine', { at: [-0.4, 0, 0.1], yaw: 0.5, face: 'smug' });
  const friend = add('friendA', 'friendA', { at: [-2.1, 0, -0.1], yaw: 0.7, face: 'happy' });
  const volt = add('voltaire', 'voltaire', { at: [NOTARY.x, 0, NOTARY.z + 0.25], yaw: -0.4, face: 'smug' });

  // flight 2: the holder shows a bond; the seller shakes his head; the arrow swings down; the passer-by waves it away
  const bond = F.sheet(bondTex(5), 0.24, 0.32);
  g.add(bond);
  cast.attach(bond, -10, holder.actor.sockets.handR, { pos: [0, 0.07, 0.14], rot: [-1.35, 0, 0] });
  holder.at(-10).carry({ hand: 'R', carry: [0.4, 0.2, 0.6] });
  holder.at(CUT.s2).lookAt(seller, { dur: 2.0 });
  seller.at(CUT.s2).lookAt(holder).after(W.lost - CUT.s2 - 0.1).shakeHead(2).face('stern');
  holder.at(W.value).lookAt([1.6, 1.4, 6.5], { dur: 1.6 }).face('worried');
  holder.at(W.promises - 0.3).point([0.6, 1.55, 6], { hand: 'R', hold: 1.4 });
  passer.at(6.6).walkTo([0.9, 0, -0.85], { speed: 1.5, yaw: -0.8 });
  holder.at(W.people - 0.1).turnTo(1.2, { dur: 0.4 }).lookAt(passer, { dur: 1.6 });
  holder.at(W.people + 0.2).point(passer, { hand: 'R', hold: 1.1 }).face('happy');
  passer.at(W.faith - 0.3).lookAt(holder, { dur: 0.6 }).shakeHead(2).face('stern');
  passer.at(W.faith + 0.55).walkTo([0.5, 0, 0.5], { speed: 1.4 }).then.walkTo([-6, 0, 1.6], { speed: 1.4 });
  holder.at(W.promises2 - 0.3).shrug(1.0).face('sad');
  seller.at(W.faith).lookAt(passer, { dur: 1.5 });

  // flight 5: the seller loads one more bundle onto the cart; La Condamine points at the heap; Voltaire comes out of
  // the notary's with books of tickets
  const load = bondStack({ h: 0.12, seed: 90 });
  const LOAD_FROM = [STALL.x + 0.7, 1.06, STALL.z + 0.2], LOAD_TO = [-0.8, 0.64 + cartPile2.userData.h + 0.005, -0.75];
  at(load, ...LOAD_FROM);
  g.add(load);
  seller.at(CUT.s5 - 1).stand({ at: [1.55, 0, -1.2], yaw: -0.4 });
  seller.at(CUT.s5 - 0.5).pickUp(load, { hand: 'R', dur: 0.35 }).then.walkTo([0.3, 0, -0.55], { speed: 1.6, yaw: -1.2 }).then.putDown(load, LOAD_TO, { hand: 'R' });
  cond.at(CUT.s5).lookAt([-1.1, 0.9, -0.85], { dur: 1.0 });
  cond.at(W.cheap - 0.1).point([-1.1, 0.95, -0.85], { hand: 'L', hold: 1.4 }).face('smug');
  cond.at(W.bulk).lookAt([1.0, 1.6, 6], { dur: 1.2 });
  friend.at(CUT.s5).lookAt(cond).after(W.bulk - CUT.s5).nod(2);
  const books = bookTower(6, 3);
  g.add(books);
  cast.attach(books, -10, volt.actor.sockets.handR, { pos: [0.12, 0.05, 0.12], rot: [-1.5, 0, 0] });
  volt.at(-10).carry({ hand: 'R', carry: [0.15, -0.1, 0.62] });
  volt.at(W.voltaire2 - 1.2).walkTo([3.3, 0, -0.5], { speed: 1.6, yaw: -0.35 });
  volt.at(W.books).lookAt([3.0, 1.6, 6], { dur: 1 }).face('smug');

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 3, size: 0.2, color: '#b9ae9e', life: 0.55, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  dust.burst(CUT.s5 + 1.4, [LOAD_TO[0], LOAD_TO[1], LOAD_TO[2]], { count: 6, size: 0.22, color: '#efe4cc', life: 0.6, spread: 0.3, opacity: 0.35, seed: 4 });
  const stars = glint([{ at: [-5.6, 3.7, -2.6], size: 0.4, t0: 5.0 }, { at: [STALL.x + 0.85, 1.2, STALL.z + 0.2], size: 0.3, t0: CUT.s5 + 0.9 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); ch.forEach((c) => c.update(t)); });

  const shots = [
    { name: 'street: Paris 1729, the bonds lose value, a promise to pay, no faith', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN, shadow: 12, band: 0.04,
      T: [CUT.s2, W.y1729 + 0.2, W.lost + 0.3, W.promises, W.payBack + 0.3, W.people, W.faith + 0.2, CUT.s3],
      pos: [[5.5, 4.6, 10.5], [4.0, 3.4, 9.0], [2.6, 2.3, 7.2], [1.3, 1.85, 5.3], [0.9, 1.8, 5.0], [1.9, 1.8, 5.6], [2.4, 1.75, 6.3], [2.2, 1.7, 6.6]],
      look: [[0.6, 2.4, -2.6], [0.6, 1.9, -2.2], [0.9, 1.4, -1.5], [0.15, 1.25, -0.6], [0.05, 1.25, -0.6], [0.4, 1.15, -0.3], [0.2, 1.1, 0.0], [0.1, 1.1, 0.0]],
      fov: [36, 34, 33, 30, 29, 32, 33, 33], focus: [14.6, 12.0, 9.4, 6.0, 5.7, 6.2, 6.5, 6.8], K: 60 },
    { name: 'street: cheap bonds in bulk; whole books of tickets', from: CUT.s5, to: CUT.s6, in: 'whip', dir: -1, mood: SUN, shadow: 12, band: 0.04,
      T: [CUT.s5, W.cheap + 0.2, W.bulk + 0.2, W.hold, W.books, CUT.s6],
      pos: [[-0.9, 1.9, 5.6], [-0.6, 1.85, 5.4], [1.6, 1.9, 5.4], [3.6, 1.85, 4.2], [3.5, 1.75, 4.0], [3.5, 1.75, 3.7]],
      look: [[-0.8, 1.1, -0.6], [-0.7, 1.1, -0.5], [2.6, 1.3, -1.6], [4.4, 1.2, -2.1], [3.4, 1.2, -0.6], [3.4, 1.2, -0.5]],
      fov: [32, 31, 33, 32, 31, 31], focus: [6.2, 5.9, 7.4, 6.4, 4.6, 4.2], K: 70 },
  ];
  const labels = [
    ['PARIS, 1729', { at: [STALL.x, 3.3, STALL.z], from: W.y1729 - 0.05, to: W.lost - 0.15, size: 0.055, rim: '#f6c35a' }],
    ['LOST VALUE', { at: [STALL.x + 0.4, 2.2, STALL.z + 0.8], from: W.lost + 0.2, to: W.promises - 0.4, size: 0.052, icon: 'x', rim: '#ff6b5a' }],
    ['A PROMISE TO PAY', { at: [-0.1, 1.9, -0.3], from: W.promises, to: W.people - 0.2, size: 0.048 }],
    ['CHEAP BONDS', { at: [-1.1, 1.75, -0.85], from: W.cheap, to: W.voltaire2, size: 0.05, icon: 'tri', rim: '#f6c35a' }],
    ['BOOKS OF TICKETS', { at: (t) => { const p = volt.rootAt(t); return [p.x, 2.25, p.z]; }, from: W.books - 0.05, to: CUT.s6 - 0.03, size: 0.045 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const v2 = t < CUT.s4, v5 = t >= CUT.s4;
      const show = { holder: v2, seller: true, passer: v2, condamine: v5, friendA: v5, voltaire: v5 };
      for (const rr of cast.roles) rr.actor.g.visible = !!show[rr.name];
      bond.visible = v2;
      cart.visible = cartPile.visible = cartPile2.visible = load.visible = v5;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
