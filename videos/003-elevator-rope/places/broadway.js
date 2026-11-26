// 003 place: BROADWAY, 1857. The cream cast-iron front of E. V. Haughwout & Co., with its corner cut open like a
// doll's house to show the first safe passenger lift rising inside, a lady and a gentleman aboard.
//   shot 7 (51.0 to 53.9), ONE flight: from the street and the shop's name up the front to the rising car.
// Local space: pavement y = 0.15, the front at z = 0 facing +z; the open corner from x = 4 to 9.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, crate, drum, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { wood, WALNUT, rug } from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { ironFront, brickFront, cobbleTex, flagTex, streetLamp, handcart, STOREY } from '../city.js';
import { makeRope } from '../hoist.js';
import { makeCrowd } from '../crowd.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.DAY, 30, 42);
const X0 = 4.2, X1 = 9.2, CX = 6.7, CZ = -2.2; // the open corner and the shaft's centre
const carY = (t) => 0.3 + Math.max(0, Math.min(1, (t - CUT.s7 - 0.3) / 2.6)) ** 1.2 * 6.6;

export function buildBroadway() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  // street
  g.add(M(new THREE.PlaneGeometry(120, 12), mapped(cobbleTex(11), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 6.5], cast: false }));
  g.add(M(new THREE.PlaneGeometry(120, 3.4), mapped(flagTex(12), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.15, 1.7], cast: false }));
  g.add(M(rbox(120, 0.16, 0.2, 0.02), matte('#8a8290', 0.8), { at: [0, 0.08, 3.4] }));
  // the iron front, and its neighbours in brick
  const front = ironFront({ w: 12.4, storeys: 5, seed: 3 });
  at(front, X0 - 6.2, 0.15, 0);
  g.add(front);
  for (const [x, c, sg] of [[-12, '#8a4a3a', 'SILKS'], [-20.2, '#9a5444', 'CHINA & GLASS'], [17.5, '#7d4636', 'PIANOS']]) g.add(at(brickFront({ w: 8, storeys: 5, color: c, seed: x + 40, sign: sg }), x, 0.15, -0.6));
  // the shop's name across the ground floor
  g.add(M(rbox(9, 0.75, 0.12, 0.02), mapped(signTex(['E. V. HAUGHWOUT & CO.'], { w: 1024, h: 96, bg: '#1d2238', fg: '#f6d37a', border: '#f2b24a', pad: 0.1 }), 0.45), { at: [X0 - 6.2, 3.0, 0.35] }));
  // the cut-open corner: floors, a cream back wall, red carpet, columns along the cut edge
  const H = 5 * STOREY;
  g.add(M(rbox(X1 - X0, H, 0.2, 0.02), paint('#efe6cf', { roughness: 0.5 }), { at: [(X0 + X1) / 2, H / 2 + 0.15, -4.6] }));
  g.add(M(rbox(0.3, H, 4.8, 0.02), paint('#efe6cf', { roughness: 0.5 }), { at: [X1 + 0.15, H / 2 + 0.15, -2.3] }));
  for (let f = 0; f <= 5; f++) {
    const y = 0.15 + f * STOREY;
    for (const [a, b] of [[X0, CX - 1.1], [CX + 1.1, X1]]) g.add(M(rbox(b - a, 0.3, 4.6, 0.02), paint('#e6dcc6', { roughness: 0.5 }), { at: [(a + b) / 2, y - 0.15, -2.3] }));
    g.add(M(rbox(2.2, 0.3, 1.2, 0.02), paint('#e6dcc6', { roughness: 0.5 }), { at: [CX, y - 0.15, -0.6] }));
    g.add(M(rbox(2.2, 0.3, 1.0, 0.02), paint('#e6dcc6', { roughness: 0.5 }), { at: [CX, y - 0.15, -4.1] }));
    if (f < 5) {
      for (const [a, b] of [[X0 + 0.1, CX - 1.15], [CX + 1.15, X1 - 0.1]]) g.add(M(new THREE.PlaneGeometry(b - a, 4.4), matte('#8a2a30', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [(a + b) / 2, y + 0.005, -2.3], cast: false }));
      g.add(M(rbox(X1 - X0, 0.3, 0.12, 0.02), brass(0.25), { at: [(X0 + X1) / 2, y + STOREY - 0.15, 0.02] }));
      // a counter and a display on each floor
      g.add(at(G(M(rbox(1.2, 0.9, 0.5, 0.03), wood(WALNUT, f + 2), { at: [0, 0.45, 0] }), M(rbox(1.2, 0.4, 0.46, 0.01), glass('#cfe6f0', 0.3), { at: [0, 1.1, 0], cast: false })), X1 - 0.9, y, -3.7));
      g.add(at(G(M(cyl(0.22, 1.1, 14), wood(WALNUT, 9), { at: [0, 0.55, 0] }), M(new THREE.SphereGeometry(0.2, 14, 10), paint(['#c44140', '#2b4d8c', '#f0b83a', '#2f5d50', '#e9e0cc'][f]), { at: [0, 1.3, 0] })), X0 + 0.7, y, -3.8));
    }
  }
  for (let f = 0; f < 5; f++) g.add(M(lathe([[0.15, 0], [0.12, 0.2], [0.11, STOREY - 0.6], [0.18, STOREY - 0.4], [0.22, STOREY - 0.3]], 14), paint('#efe6cf', { roughness: 0.38 }), { at: [X1 + 0.1, 0.15 + f * STOREY, 0.14] }));
  g.add(M(rbox(X1 - X0 + 0.6, 0.6, 0.7, 0.04), paint('#efe6cf', { roughness: 0.38 }), { at: [(X0 + X1) / 2, H + 0.4, 0.2] }));
  // the shaft: brass corner posts and a grille, open to us
  for (const [x, z] of [[CX - 1.05, -1.3], [CX + 1.05, -1.3], [CX - 1.05, -3.6], [CX + 1.05, -3.6]]) g.add(M(cyl(0.05, H, 10), brass(0.2), { at: [x, H / 2 + 0.15, z] }));
  for (let f = 0; f <= 5; f++) g.add(M(rbox(2.2, 0.06, 0.06, 0.01), brass(0.2), { at: [CX, 0.15 + f * STOREY + 1.05, -3.62] }));
  // the car: a walnut cabin with a brass grille, a bench and a lamp, on its rope
  const car = new THREE.Group();
  g.add(car);
  const cw = wood('#7a4428', 6);
  car.add(M(rbox(1.9, 0.12, 2.0, 0.02), cw, { at: [CX, 0, -2.45] }));
  car.add(M(rbox(1.9, 0.12, 2.0, 0.02), cw, { at: [CX, 2.3, -2.45] }));
  car.add(M(rbox(1.9, 2.3, 0.08, 0.02), cw, { at: [CX, 1.15, -3.45] }));
  for (const s of [-1, 1]) car.add(M(rbox(0.08, 2.3, 2.0, 0.02), cw, { at: [CX + s * 0.95, 1.15, -2.45] }));
  for (let i = 0; i < 9; i++) car.add(M(cyl(0.012, 2.2, 6), brass(0.2), { at: [CX - 0.85 + i * 0.21, 1.15, -1.47] }));
  car.add(M(rbox(1.9, 0.05, 0.05, 0.01), brass(0.2), { at: [CX, 1.0, -1.47] }), M(rbox(1.9, 0.08, 0.08, 0.01), brass(0.18), { at: [CX, 2.2, -1.47] }));
  car.add(M(rbox(1.5, 0.08, 0.45, 0.02), matte('#7a2a30', 0.8), { at: [CX, 0.5, -3.15] }));
  car.add(M(new THREE.SphereGeometry(0.12, 12, 10), glow('#ffe2a8', 2.4), { at: [CX, 2.1, -2.45], cast: false }));
  car.add(M(lathe([[0.1, 2.3], [0.16, 2.6], [0.04, 2.7]], 12), brass(0.2), { at: [CX, 0, -2.45] }));
  const rope = makeRope(6, 0.04);
  g.add(rope.g);
  timed.push((t) => { const y = carY(t); car.position.y = y; rope.set([[CX, y + 2.7 + 0.15, -2.45], [CX, H + 0.1, -2.45]], { smooth: false }); });
  // passengers ride in the car
  const ccast = makeCast(car);
  const LADY = { costume: { kind: 'plain', color: '#7a3b5a', button: '#f4efe2' }, hair: 'bun', hairColor: '#5b3a26' };
  const GENT = { costume: { kind: 'suit', jacket: '#2f4a3b', tie: '#e0b040' }, hat: 'topper', hatOpt: { color: '#24283a' }, hair: 'side', hairColor: '#2b2420', moustache: true };
  const lady = ccast.add('lady', makeStickman(LADY), { at: [CX - 0.4, 0.06, -2.2], yaw: 0.25, face: 'happy' });
  const gent = ccast.add('gent', makeStickman(GENT), { at: [CX + 0.42, 0.06, -2.35], yaw: -0.2, face: 'smug' });
  lady.at(CUT.s7).lookAt([CX - 2, 1.5, 3], { dur: 1.2 }).after(1.4).lookAt(gent, { dur: 1.2 });
  lady.at(52.6).wave({ hand: 'R', dur: 1.2 });
  gent.at(CUT.s7).lookAt([CX + 1, 2.5, 4], { dur: 3 });
  gent.at(52.9).nod(2);
  // the street: lamps, a cart, people on the pavement looking up
  for (const lx of [-8, 3.4, 13]) g.add(at(streetLamp(false), lx, 0.15, 3.0));
  g.add(at(handcart(6), -3.5, 0, 5.2, -0.4), at(crate(0.7, 21), 11.2, 0.15, 1.2, 0.3), at(drum('#7a5a3a', 0.8, 0.3), 11.9, 0.15, 1.5));
  const walk = makeCrowd(cast, [[1.2, 1.8, -0.4], [2.0, 2.3, -0.9], [-1.5, 2.0, 0.6], [9.8, 2.2, -0.6]], { seed: 57, y: 0.15, prefix: 's' });
  walk.each((p, j) => { p.at(CUT.s7 - 1).lookAt([CX, 4 + j, -2]); if (j > 0.5) p.at(52.8).point([CX, 4.5, -2], { hold: 1 }); });
  const stars = glint([{ at: () => [CX + 0.95, carY(52.5) + 2.2, -1.47], size: 0.5, t0: 52.6 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    { name: 'broadway 1857: the first safe passenger lift', from: CUT.s7, to: CUT.s8, in: 'flash', mood: SUN, shadow: 18,
      T: [CUT.s7, W.newYork2, W.first, W.passenger, CUT.s8],
      pos: [[1.0, 1.9, 10.5], [0.6, 2.4, 9.4], [5.0, 4.2, 8.6], [6.2, 6.0, 6.6], [6.4, 7.0, 5.8]],
      look: [[-0.6, 3.2, 0], [-1.4, 3.0, 0], [5.4, 4.2, -2.0], [6.6, 6.3, -2.4], [6.7, 7.6, -2.4]],
      fov: [38, 38, 36, 34, 34], focus: [10.8, 10.4, 11.0, 9.2, 8.4], K: [60, 60, 70, 80, 80], band: 0.04 },
  ];
  const labels = [
    ['1857', { at: [0.4, 5.0, 0.4], from: W.three, to: 52.3, size: 0.08 }],
    ['FIRST SAFE PASSENGER LIFT', { at: (t) => [CX, carY(t) + 3.1, -1.4], from: W.first, to: CUT.s8 - 0.05, size: 0.04, icon: 'tick', rim: '#49d67c' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); ccast.update(t); } };
}
