// 004 place: TODAY. The same line across Chat Moss nearly two hundred years on: concrete sleepers, wide portal masts
// carrying the wires, a two-car electric train running over the floating road. A walker on a boardwalk looks down at
// the soft moss, then waves at the train. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, scatter, plankTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { bogGround, pools, heather, cotton, birch, farBelt, gravelTex, railMat, signBoard, GAUGE, MAT_H, GRAVEL_H, SLEEPER_H, RAIL_H, RAIL_Y } from '../bog.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt({ ...MOOD.DAY, exposure: 0.9, sat: 1.15 }, 130, 30);
const V = 13, PASS = 58.53; // the nose passes x = 0 at PASS
export const noseX = (t) => V * (t - PASS);
const CAR_L = 9.2;

// One car of a modern electric unit: white body, blue skirt and window band, yellow cab front, bogies, pantograph.
function car({ cab = true, panto = false } = {}) {
  const g = new THREE.Group(), L = CAR_L, Wd = 2.3, H = 2.6, base = 0.75;
  const white = paint('#eef0f2'), blue = paint('#2c4a9a'), dark = glass('#1a2430', 0.85);
  g.add(M(rbox(L, H, Wd, 0.32), white, { at: [-L / 2, base + H / 2, 0] }));
  g.add(M(rbox(L + 0.02, 0.55, Wd + 0.02, 0.2), blue, { at: [-L / 2, base + 0.3, 0] }));
  g.add(M(rbox(L - 1.4, 0.7, Wd + 0.03, 0.1), dark, { at: [-L / 2 - 0.2, base + 1.55, 0], cast: false }));
  for (const s of [-1, 1]) for (const x of [-2.6, -6.6]) g.add(M(rbox(1.2, 1.9, 0.04, 0.05), paint('#2c4a9a'), { at: [x, base + 1.15, s * (Wd / 2 + 0.005)] }), M(rbox(0.04, 1.6, 0.05, 0.01), steel(0.3), { at: [x, base + 1.15, s * (Wd / 2 + 0.03)] }));
  if (cab) {
    g.add(M(rbox(1.2, H - 0.1, Wd - 0.04, 0.5), paint('#f2c22e'), { at: [-0.35, base + H / 2 - 0.05, 0] }));
    g.add(M(rbox(0.5, 0.9, Wd - 0.3, 0.2), dark, { at: [0.12, base + 1.7, 0], rot: [0, 0, 0.35], cast: false }));
    for (const s of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.09, 12, 8), glow('#fff6dc', 4), { at: [0.27, base + 0.6, s * 0.75], cast: false }));
    g.add(M(rbox(0.3, 0.3, 0.9, 0.05), iron(0.5), { at: [0.2, base + 0.1, 0] }));
  }
  for (const x of [-1.8, -L + 1.8]) {
    g.add(M(rbox(2.4, 0.4, 1.6, 0.06), iron(0.5), { at: [x, 0.55, 0] }));
    for (const dx of [-0.7, 0.7]) for (const s of [-1, 1]) g.add(M(cyl(0.38, 0.12, 18), steel(0.3), { at: [x + dx, 0.38, s * GAUGE / 2], rot: [Math.PI / 2, 0, 0] }));
  }
  if (panto) {
    const p = new THREE.Group();
    p.add(M(pipe([[0, 0, -0.4], [0.6, 0.55, 0], [0, 1.0, 0.4]], 0.03, 6, 10), iron(0.4)), M(pipe([[0, 0, 0.4], [0.6, 0.55, 0], [0, 1.0, -0.4]], 0.03, 6, 10), iron(0.4)), M(rbox(0.12, 0.06, 1.4, 0.02), steel(0.3), { at: [0, 1.02, 0] }));
    at(p, -L / 2, base + H, 0);
    g.add(p);
  }
  return g;
}

export function buildToday() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const ground = bogGround(800, 500, 21);
  ground.position.set(0, 0, -60);
  g.add(ground);
  const belt = farBelt(360, 22);
  at(belt, 0, -1, -150);
  g.add(belt);
  // the line: ballast, concrete sleepers, steel rails (on the old floating road underneath)
  const gt = gravelTex().clone(); gt.needsUpdate = true; gt.repeat.set(70, 1);
  g.add(M(rbox(260, GRAVEL_H + MAT_H, 3.0, 0.08), mapped(gt, 0.95), { at: [0, (GRAVEL_H + MAT_H) / 2 - 0.02, 0] }));
  g.add(scatter(rbox(0.26, SLEEPER_H, 2.1, 0.02), matte('#b9b4ac', 0.8), 400, (i, d) => { d.position.set(-130 + i * 0.65, MAT_H + GRAVEL_H + SLEEPER_H / 2 - 0.01, 0); }, { cast: true }));
  for (const s of [-1, 1]) g.add(M(rbox(260, RAIL_H, 0.07, 0.015), railMat(), { at: [0, RAIL_Y - RAIL_H / 2, s * GAUGE / 2] }));
  // wide portal masts: two legs well away from the track, a beam across, the wire hung below it
  const mast = steel(0.35), MZ = 4.2, WIRE_Y = 5.4;
  for (let x = -88; x <= 104; x += 16) {
    for (const s of [-1, 1]) g.add(M(rbox(0.22, 6.6, 0.22, 0.03), mast, { at: [x, 3.3, s * MZ] }), M(rbox(0.6, 0.15, 0.6, 0.03), matte('#9a958c', 0.8), { at: [x, 0.07, s * MZ] }));
    g.add(M(rbox(0.22, 0.3, MZ * 2 + 0.3, 0.03), mast, { at: [x, 6.5, 0] }));
    g.add(M(cyl(0.02, 1.0, 6), iron(0.4), { at: [x, 5.95, 0] }));
  }
  g.add(M(cyl(0.025, 200, 6), iron(0.4), { at: [0, WIRE_Y, 0], rot: [0, 0, Math.PI / 2], cast: false }), M(cyl(0.02, 200, 6), iron(0.4), { at: [0, WIRE_Y + 0.5, 0], rot: [0, 0, Math.PI / 2], cast: false }));
  // drains, a fence, the moss
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(260, 0.7), new THREE.MeshPhysicalMaterial({ color: '#2a3434', roughness: 0.06, clearcoat: 1, envMapIntensity: 1.6 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.01, s * 3.0], cast: false }));
  for (let x = -60; x < 60; x += 3) g.add(M(rbox(0.1, 1.0, 0.1, 0.02), matte('#8a6a4a', 0.85), { at: [x, 0.5, -5.6] }));
  for (const y of [0.45, 0.85]) g.add(M(cyl(0.008, 120, 4), steel(0.4), { at: [0, y, -5.6], rot: [0, 0, Math.PI / 2], cast: false }));
  const keep = (x, z) => Math.abs(z) > 3.5 && !(x > -3 && x < 6 && z > 3.6 && z < 7.6) && Math.abs(z + 5.6) > 0.3;
  g.add(heather([-50, -50, 60, 26], 7000, 71, keep), cotton([-50, -40, 60, 22], 1400, 72, keep), pools([-60, -60, 60, 30], 50, 73, keep, [0.8, 3.0]));
  const r = rng(75);
  for (let i = 0; i < 34; i++) g.add(at(birch(3 + r() * 5, 80 + i), -70 + r() * 140, 0, -60 + r() * 48, r() * 6));
  for (let i = 0; i < 8; i++) g.add(at(birch(3 + r() * 2.5, 120 + i), -30 + r() * 40, 0, 10 + r() * 8, r() * 6));
  // the boardwalk and its sign
  const bw = mapped(plankTex('#8a6c4c', 77, 6, [1, 1]), 0.85);
  g.add(M(rbox(9, 0.12, 1.4, 0.02), bw, { at: [1.5, 0.12, 5.6] }));
  for (const x of [-2.6, 0, 2.6, 5.4]) for (const z of [4.95, 6.25]) g.add(M(rbox(0.1, 0.25, 0.1, 0.02), matte('#6a4e38', 0.85), { at: [x, 0.08, z] }));
  g.add(at(signBoard(['CHAT MOSS', { t: 'RAILWAY SINCE 1830', size: 0.55 }], { w: 2.2, h: 1.0, post: 1.3, bg: '#2f5a3a', fg: '#f4efe2' }), -2.4, 0, 6.6, 0.35));
  // the train
  const train = new THREE.Group();
  const c1 = car({ cab: true, panto: true }), c2 = car({ cab: true });
  c2.rotation.y = Math.PI; c2.position.x = -2 * CAR_L - 0.4;
  train.add(c1, c2);
  train.position.y = RAIL_Y;
  g.add(train);
  timed.push((t) => { train.position.x = noseX(t); });
  // the walker
  const walker = cast.add('walker', makeStickman({ costume: { kind: 'plain', color: '#d0603a' }, hat: 'cap', hatOpt: { color: '#2f4a6a', band: '#2a2420' }, hairColor: '#5a3a22', scarf: '#2f5d8a' }), { at: [1.8, 0.18, 5.4], yaw: -0.35, face: 'calm' });
  walker.at(CUT.s9).lookAt((t) => [noseX(t) + 2, 1.8, 0], { dur: 1.9 });
  walker.at(W.hold - 0.3).lookAt([-1.2, 0.2, 9.0], { dur: 0.7 }).face('wide');
  // waves at the cars still coming past (towards camera-left), so the face stays on the camera side
  walker.at(W.carries - 0.3).lookAt([-6, 2.0, 4.5], { dur: 2 }).wave({ hand: 'R', dur: 1.6 }).face('happy');
  const stars = glint([{ at: (t) => [noseX(t) + 0.25, RAIL_Y + 1.35, 0.75], size: 1.0, t0: 56.24, every: 1.6 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));
  const shots = [
    { name: 'today: nearly two hundred years later the bog still carries trains', from: CUT.s9, to: CUT.end, in: 'whip', dir: 1, mood: SUN, shadow: 20, hazeD: 0.006,
      T: [CUT.s9, W.hold, PASS, CUT.end],
      // camera on the side the train comes from: the walker watches it come towards us, then it sweeps past behind him
      // aims keep the walker just right of centre, so the cars sweep past behind him on "trains"
      pos: [[-5.6, 1.25, 10.8], [-4.6, 1.4, 10.8], [-4.0, 1.6, 11.0], [-3.6, 1.8, 11.2]],
      look: [[-0.17, 1.4, 6.38], [0.51, 1.2, 6.01], [0.77, 1.5, 5.88], [0.9, 1.7, 5.83]],
      fov: [30, 29, 30, 32], focusOn: [1.8, 1.4, 5.4], K: 70, pace: 'push', band: 0.04 },
  ];
  const labels = [
    ['NEARLY 200 YEARS LATER', { at: [1.6, 3.4, 4.0], from: W.n200, to: W.hold - 0.3, size: 0.048 }],
    ['STILL FLOATING', { at: [1.2, 3.4, 4.4], from: W.carries, to: CUT.end, size: 0.062, icon: 'tick' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
