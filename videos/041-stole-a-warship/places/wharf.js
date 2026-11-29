// 041 place: the CHARLESTON WATERFRONT. One long timber wharf along z = 5.6 (the water is on -z), warehouses behind
// it, the city's roofs and steeples beyond. The Planter moors with her port side (+z) to the wharf. Three visits:
//   flight 1 (CUT.s1)  night, spot A (x = 0): Smalls takes the captain's straw hat, puts it on, and the steamer moves off
//   flight 2 (CUT.s2)  day, spot A: Smalls at the wheel, the name on the paddle box, soldiers' cargo, the crew at work
//                      (an earlier time than flight 1: the join is a whip)
//   flight 2b (CUT.s2b) night, spot A: the three white officers walk down the gangway and off along the wharf
//   flight 4 (CUT.s4)  night, spot B (x = XB): the Planter comes in to a second wharf; the families walk aboard
//   loop (CUT.s9)      the video loops (timing.json "loop": true): the last line cuts back here, the camera flies into
//                      flight 1's first pose (loopBack) and the place plays at t - LENGTH, its state just before frame 0
// The people aboard are in the ship's own cast (they move with her); the captain and the families are on the wharf.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, band, pipe, crate, sandbags, lampPole, pebbles, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt, dir } from '@kit/toy/env.js';
import { smoke, puffs, glint } from '@kit/toy/fx.js';
import { makeSea, wake, bob } from '@kit/toy/water.js';
import { makeCast } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import { makePlanter, HD } from '../ships.js';
import { actor, SMALLS, SMALLS_COAT, SMALLS_HAT, CAPTAIN, CREW, WOMEN, KIDS, SOLDIER, SOLDIER2, strawHat, HAT_ON_HEAD, HAT_IN_HAND, lantern, LANTERN_GRIP, smallCrate, CRATE_GRIP, glide } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const END = timing.frames / timing.fps;
const OFFICER = (cap, hair, m) => ({ ...CAPTAIN, hat: 'peaked', hatOpt: { color: cap, band: '#1d1c22' }, hairColor: hair, moustache: m, wrinkles: false });

// moonlit early hours: a cool blue key from the camera side, lamps doing the rest; and a clear golden day
export const NIGHT = {
  sunDir: dir(20, 34), sun: '#b4c2ff', sunI: 1.9,
  top: '#1d2552', hor: '#5f62a0', gnd: '#191b30', glow: 0.7, disc: 4, envI: 0.95,
  haze: '#3c4174', hazeD: 0.0055, charTint: '#d4dcff', charShadow: [0.52, 0.54, 0.74],
  bloom: 0.9, exposure: 1.3, sat: 1.05,
};
const N1 = sunAt(NIGHT, 330, 30); // flight 1: the camera is on the wharf side, forward of the pilothouse
const N4 = sunAt(NIGHT, 60, 32);
const DAY = sunAt({ ...MOOD.GOLDEN, hazeD: 0.004, sunI: 3.1 }, 25, 30);

export const XB = -230; // the second wharf
const WZ = 5.6, WY = 1.55; // wharf edge and deck height
const between = (t, a, b) => t >= a && t < b;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

// where the Planter is: moored at A (moving off at the end of flight 1), then coming in to B in flight 4
const ARR = { t0: 15.35, T: 17.95, D: 12 };
export function shipX(t) {
  if (t < CUT.s2) return t > 2.18 ? 0.55 * (t - 2.18) ** 2 : 0;
  if (t < CUT.s4 - 0.5) return 0;
  const u = clamp01((t - ARR.t0) / (ARR.T - ARR.t0));
  return XB - ARR.D * (1 - u) ** 2;
}
const shipV = (t) => (shipX(t + 0.05) - shipX(t - 0.05)) / 0.1;

// ---- the wharf and the town ------------------------------------------------------------------------------------
function cottonBale(seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  const t = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#e9e1cf'; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(150,130,100,${0.1 + r() * 0.15})`; c.fillRect(r() * w, r() * h, 2 + r() * 6, 1 + r() * 2); } });
  g.add(M(rbox(1.3, 0.75, 0.8, 0.12), mapped(t, 0.95), { at: [0, 0.375, 0] }));
  for (const x of [-0.42, -0.14, 0.14, 0.42]) g.add(M(rbox(0.04, 0.78, 0.83, 0.01), iron(0.5), { at: [x, 0.375, 0] }));
  return g;
}
function barrel(col = '#7a5236') {
  return G(M(lathe([[0, 0], [0.28, 0], [0.34, 0.4], [0.28, 0.82], [0, 0.82]], 18), matte(col, 0.8)), M(band(0.31, 0.05, 0.015, 18), iron(), { at: [0, 0.18, 0] }), M(band(0.31, 0.05, 0.015, 18), iron(), { at: [0, 0.64, 0] }));
}
function bollard() {
  return G(M(lathe([[0, 0], [0.2, 0], [0.18, 0.4], [0.26, 0.5], [0.24, 0.58], [0, 0.6]], 16), iron(0.4)));
}
// a brick warehouse with a pitched roof, arched doors and a painted name
function warehouse(w, d, h, { brick = '#9a5a44', roof = '#5a5862', label = null, seed = 1 } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const tex = canvasTex(256, 128, (c, ww, hh) => {
    c.fillStyle = brick; c.fillRect(0, 0, ww, hh);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = r() * 0.18 - 0.09; c.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 230 : 0},${v > 0 ? 210 : 0},${Math.abs(v)})`; c.fillRect(x * 16 + (y % 2) * 8, y * 8, 15, 7); }
    for (let i = 0; i < 4; i++) { const x = 18 + i * 60; c.fillStyle = '#2a2026'; c.fillRect(x, 70, 30, 58); c.beginPath(); c.arc(x + 15, 70, 15, Math.PI, 0); c.fill(); c.fillStyle = '#3f6f73'; c.fillRect(x + 2, 76, 12, 52); c.fillRect(x + 16, 76, 12, 52); }
    for (let i = 0; i < 4; i++) { const x = 22 + i * 60; c.fillStyle = '#2a2026'; c.fillRect(x, 20, 22, 26); c.strokeStyle = '#d9c9ae'; c.lineWidth = 3; c.strokeRect(x, 20, 22, 26); }
  });
  g.add(M(rbox(w, h, d, 0.1), mapped(tex, 0.9), { at: [0, h / 2, 0] }));
  const roofG = new THREE.CylinderGeometry(d * 0.62, d * 0.62, w + 0.4, 3, 1).rotateZ(Math.PI / 2);
  g.add(M(roofG, matte(roof, 0.75), { at: [0, h + d * 0.3, 0], scale: [1, 0.55, 1] }));
  if (label) g.add(M(new THREE.PlaneGeometry(w * 0.7, 0.9), mapped(signTex([label], { w: 512, h: 72, bg: '#efe6d0', fg: '#2a2430' }), 0.6), { at: [0, h - 0.9, -d / 2 - 0.02], rot: [0, Math.PI, 0], cast: false }));
  return g;
}
// the city's roofs and three steeples (St Michael's is the tall white one), far behind the warehouses
function skyline(seed = 7) {
  const r = rng(seed), g = new THREE.Group();
  const cols = ['#e7d3b6', '#d8c2c8', '#c9d6c2', '#e9dcc4', '#d6b9a0', '#c4ccd6', '#efe0c2'];
  for (let i = 0; i < 60; i++) {
    const w = 6 + r() * 7, h = 7 + r() * 8, x = -330 + i * 8 + r() * 3, z = 44 + r() * 30;
    g.add(M(rbox(w, h, 8, 0.2), matte(cols[i % cols.length], 0.9), { at: [x, WY + h / 2, z], cast: false }));
    g.add(M(new THREE.CylinderGeometry(5, 5, w + 0.3, 3, 1).rotateZ(Math.PI / 2), matte(['#5a5862', '#7a4a3a', '#4f5a5e'][i % 3], 0.8), { at: [x, WY + h + 1.2, z], scale: [1, 0.5, 1], cast: false }));
  }
  const steeple = (x, z, hgt) => {
    const s = new THREE.Group(), white = paint('#f2eee4', { roughness: 0.4 });
    s.add(M(rbox(7, hgt * 0.35, 7, 0.2), white, { at: [0, hgt * 0.175, 0] }));
    s.add(M(cyl(2.8, hgt * 0.18, 8), white, { at: [0, hgt * 0.44, 0] }), M(cyl(2.2, hgt * 0.14, 8), white, { at: [0, hgt * 0.6, 0] }));
    s.add(M(new THREE.ConeGeometry(1.8, hgt * 0.3, 8), matte('#4a4f5a', 0.6), { at: [0, hgt * 0.82, 0] }), M(new THREE.SphereGeometry(0.5, 8, 6), brass(0.2), { at: [0, hgt * 0.98, 0] }));
    for (let k = 0; k < 4; k++) s.add(M(new THREE.CircleGeometry(1.1, 16), matte('#f6efe0', 0.5), { at: [Math.sin((k * Math.PI) / 2) * 3.52, hgt * 0.3, Math.cos((k * Math.PI) / 2) * 3.52], rot: [0, (k * Math.PI) / 2, 0], cast: false }));
    at(s, x, WY, z);
    g.add(s);
  };
  steeple(-20, 66, 58); steeple(-120, 72, 44); steeple(70, 70, 40); steeple(-250, 64, 46);
  return g;
}

export function buildWharf() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ================= water, wharf, town =================
  const sea = makeSea({ size: 1400, color: '#1f5f6e', seed: 5, swell: 30, ripple: 5, chop: 0.6 });
  sea.mesh.position.set(-100, 0, -300);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const X0 = -300, X1 = 60;
  const deck = plankTex('#8f6e4c', 4, 10, [1, 1]);
  deck.repeat.set((X1 - X0) / 4, 30 / 4);
  g.add(M(rbox(X1 - X0, 0.3, 30, 0.04), mapped(deck, 0.8), { at: [(X0 + X1) / 2, WY - 0.15, WZ + 15] }));
  g.add(M(rbox(X1 - X0, 0.2, 0.3, 0.04), matte('#6a4a30', 0.8), { at: [(X0 + X1) / 2, WY - 0.05, WZ + 0.1] })); // edge beam
  // piles along the edge, two rows, and a fender log
  const pileG = cyl(0.2, 4.2, 10);
  const piles = new THREE.InstancedMesh(pileG, matte('#4a3628', 0.9), 2 * Math.ceil((X1 - X0) / 2.4));
  { const d = new THREE.Object3D(); let k = 0; for (let x = X0; x < X1; x += 2.4) for (const z of [WZ + 0.2, WZ + 2.6]) { d.position.set(x, WY - 2.2, z); d.updateMatrix(); piles.setMatrixAt(k++, d.matrix); } piles.count = k; piles.castShadow = true; }
  g.add(piles);
  g.add(M(cyl(0.16, X1 - X0, 8).rotateZ(Math.PI / 2), matte('#5a4030', 0.85), { at: [(X0 + X1) / 2, 0.6, WZ + 0.05] }));
  // street, warehouses, the town
  g.add(M(new THREE.PlaneGeometry(X1 - X0 + 400, 300), matte('#7d7670', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [(X0 + X1) / 2, WY - 0.02, WZ + 30 + 150], cast: false }));
  const wh = [];
  for (let i = 0; i < 14; i++) {
    const w = 18 + (i % 3) * 4, x = X0 + 10 + i * 26;
    const b = warehouse(w, 12, 7 + (i % 2) * 2, { brick: ['#9a5a44', '#8a5040', '#a8664a', '#b07a5a'][i % 4], seed: i + 2, label: i === 11 ? 'COTTON' : i === 2 ? 'SHIP STORES' : null });
    at(b, x, WY, WZ + 26 + (i % 2), 0);
    g.add(b);
    wh.push(b);
  }
  g.add(skyline());
  // the far shore across the harbour (low trees and a lighthouse) on the -z side
  const shore = new THREE.Group();
  const r = rng(12);
  shore.add(M(new THREE.PlaneGeometry(1400, 60), matte('#4b5a46', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.4, -560], cast: false }));
  for (let i = 0; i < 140; i++) shore.add(M(new THREE.IcosahedronGeometry(3 + r() * 4, 0), new THREE.MeshStandardMaterial({ color: ['#3f5a3c', '#4c6a42', '#35503a'][i % 3], roughness: 1, flatShading: true }), { at: [-700 + i * 10 + r() * 6, 2 + r() * 3, -540 - r() * 30], cast: false }));
  g.add(shore);

  // ================= dressing on the wharf (spot A and spot B) =================
  const props = [];
  const put = (o, x, z, ry = 0, y = WY) => { at(o, x, y, z, ry); g.add(o); props.push(o); return o; };
  for (const [sx, n] of [[0, 1], [XB, 2]]) {
    // bales, barrels, crates, sacks, a hand cart, bollards, coils, lamps, a derrick, a sign
    [[-6, 13, 0.1], [-4.6, 13.2, -0.1], [-5.3, 13.1, 0, 0.78], [9.5, 16, 0.2], [11, 16.3, 0]].forEach(([x, z, ry, y = 0], k) => put(cottonBale(k + n * 7), sx + x, z, ry, WY + y));
    [[14.2, 9.2, '#7a5236'], [14.9, 9.6, '#6a4a3a'], [14.4, 10.3, '#8a6040'], [-9.5, 9.4, '#7a5236']].forEach(([x, z, c]) => put(barrel(c), sx + x, z));
    [[16.5, 12, 0.3, 0.8, 1], [17.2, 12.6, -0.2, 0.7, 2], [16.8, 12.3, 0.1, 0.6, 3, 0.8]].forEach(([x, z, ry, s, seed, y = 0]) => put(crate(s, seed + n), sx + x, z, ry, WY + y));
    put(sandbags(5, 2, 3 + n), sx - 12, 11, 0.2);
    for (let x = -16; x <= 20; x += 9) put(bollard(), sx + x, WZ + 0.7);
    put(G(M(new THREE.TorusGeometry(0.35, 0.09, 8, 20), matte('#c9b28a', 0.9), { rot: [Math.PI / 2, 0, 0], at: [0, 0.09, 0], scale: [1, 1, 0.7] })), sx + 2.2, WZ + 1.1);
    for (const x of [-14, 4, 22]) put(lampPole(4.6, true), sx + x, WZ + 1.6, Math.PI);
    // hand cart
    const cart = G(M(rbox(1.6, 0.1, 0.9, 0.02), matte('#8a6040', 0.8), { at: [0, 0.55, 0] }), M(cyl(0.035, 1.4, 6).rotateZ(Math.PI / 2 - 0.3), matte('#6a4a30', 0.8), { at: [1.3, 0.75, 0.35] }), M(cyl(0.035, 1.4, 6).rotateZ(Math.PI / 2 - 0.3), matte('#6a4a30', 0.8), { at: [1.3, 0.75, -0.35] }));
    for (const s of [1, -1]) cart.add(M(new THREE.TorusGeometry(0.42, 0.05, 8, 18), matte('#3a2a22', 0.8), { at: [0, 0.42, s * 0.5] }));
    cart.add(at(barrel('#8a6040'), -0.3, 0.6, 0));
    put(cart, sx + 12.5, 13.5, 0.4);
    // a wooden derrick (cargo crane)
    const der = G(M(cyl(0.18, 8, 8), matte('#6a4a30', 0.85), { at: [0, 4, 0] }), M(cyl(0.12, 7, 8), matte('#7a5a3a', 0.85), { at: [1.8, 3.8, 0], rot: [0, 0, -0.55] }), M(pipe([[0, 8, 0], [3.6, 6.8, 0]], 0.02, 4, 4), iron(), { cast: false }), M(pipe([[3.6, 6.8, 0], [3.6, 3.2, 0]], 0.015, 4, 4), iron(), { cast: false }), M(rbox(0.3, 0.3, 0.2, 0.04), iron(0.4), { at: [3.6, 3.1, 0] }));
    put(der, sx - 18, WZ + 3.2, 0.5);
    const sgn = signTex([n === 1 ? 'WHARF 3' : 'NORTH WHARF'], { w: 512, h: 128, bg: '#2f4a5a', fg: '#f2e6c8', border: '#f2e6c8' });
    put(G(M(cyl(0.08, 3.2, 8), matte('#5a4030', 0.85), { at: [-1.2, 1.6, 0] }), M(cyl(0.08, 3.2, 8), matte('#5a4030', 0.85), { at: [1.2, 1.6, 0] }), M(new THREE.PlaneGeometry(2.6, 0.65), mapped(sgn, 0.6), { at: [0, 2.9, 0.06], cast: false })), sx + 24, 10.5, 0);
  }
  // wood chips and gravel on the wharf
  const grit = pebbles([X0 + 5, WZ + 1, X1 - 5, WZ + 24], 4200, 6, ['#6a5a48', '#7a6a58', '#5a4a3a', '#8a7a62']);
  grit.position.y = WY;
  g.add(grit);

  // ================= the Planter and her people =================
  const ship = makePlanter({ seed: 1 });
  g.add(ship);
  const U = ship.userData;
  const sc = makeCast(ship); // people aboard: positions are in the ship's own space
  const dy = U.deckY;
  // gangplanks: spot A (day, forward, for cargo) and spot B (night, for the families)
  const plank = (x) => G(M(rbox(0.9, 0.08, 3.0, 0.02), matte('#9a7a54', 0.8)), M(rbox(0.06, 0.06, 3.0, 0.01), matte('#6a4a30', 0.8), { at: [0.42, 0.06, 0] }), M(rbox(0.06, 0.06, 3.0, 0.01), matte('#6a4a30', 0.8), { at: [-0.42, 0.06, 0] }));
  const plankA = plank(); at(plankA, 7.6, WY + 0.02, WZ - 1.2); g.add(plankA);
  const plankB = G(plank(), plank()); plankB.children[0].position.set(XB + 4.6, WY + 0.02, WZ - 0.6); plankB.children[1].position.set(XB + 2.0, WY + 0.02, WZ - 0.6); plankB.children.forEach((c) => { c.scale.z = 0.5; }); g.add(plankB);

  // --- flight 1 (night, A): Smalls takes the hat from the ledge in the pilothouse, puts it on, takes the wheel ---
  const S = U.wheelSpot, HH = U.helmHands;
  const s1 = sc.add('smalls1', actor(SMALLS_COAT), { at: [S[0] + 0.1, HD, 0.12], yaw: Math.PI / 2, face: 'deadpan' });
  const hat = strawHat();
  const LEDGE = [3.72, HD + 0.99, 0.82];
  hat.position.set(...LEDGE);
  hat.rotation.set(0, 0.4, 0);
  hat.position.y += 0.01;
  ship.add(hat);
  // the hat group sits at a head centre; on the ledge its brim must rest on the ledge: lift it by the brim height
  hat.children[0].position.y = -0.484 * 0.6 * 0.34;
  s1.at(0).lookAt(LEDGE, { dur: 1.3 });
  s1.at(0.45).pickUp(hat, { hand: 'R', dur: 0.4, grip: HAT_IN_HAND });
  // the hat goes up in his hand and settles onto his head (glided between the hand and the head, so it never jumps)
  const ON = [1.45, W.hat - 0.04];
  s1.at(1.25).reach([S[0] + 0.2, HD + 1.72, 0.32], { hand: 'R', hold: ON[1] - 1.25 + 0.05, in: 0.35 });
  sc.attach(hat, ON[0], null, { place: LEDGE });
  sc.attach(hat, ON[1], s1.actor.sockets.head, HAT_ON_HEAD);
  const hatOn = glide(hat, ship, [s1.actor.sockets.handR, HAT_IN_HAND], [s1.actor.sockets.head, HAT_ON_HEAD], ON[0], ON[1]);
  s1.at(1.6).lookAt([HH[0] + 3, HD + 1.6, 0], { dur: 3 });
  s1.at(2.15).reach([HH[0], HH[1] + 0.3, 0.3], { hand: 'R', hold: 2, in: 0.3 }).reach([HH[0], HH[1] + 0.3, -0.3], { hand: 'L', hold: 2, in: 0.3 });
  s1.at(W.steamer - 0.3).face('think');
  timed.push((t) => { hat.children[0].position.y = t < W.hat - 0.08 && t < 0.79 ? -0.484 * 0.6 * 0.34 : 0; });

  // --- flight 2 (day, A): Smalls at the wheel; the cargo and the soldiers; the crew at work ---
  const s2 = sc.add('smalls2', actor(SMALLS), { at: [S[0], HD, 0], yaw: Math.PI / 2, face: 'calm' });
  s2.at(CUT.s2 - 1).reach([HH[0], HH[1] + 0.3, 0.3], { hand: 'R' }).reach([HH[0], HH[1] + 0.3, -0.3], { hand: 'L' });
  s2.at(CUT.s2).lookAt([12, 3.5, 5], { dur: 1.8 });
  s2.at(W.smalls - 0.1).lookAt([9, 5.6, 9], { dur: 2.2 }).face('calm');
  s2.at(W.charleston - 1.4).lookAt([14, 2.8, 0.5], { dur: 3 });
  // the captain beside the pilothouse, in the straw hat Smalls will later wear
  const capt = sc.add('capt', actor(CAPTAIN), { at: [1.2, HD, 1.9], yaw: 0.75, face: 'stern' });
  capt.at(-5).handsOnHips().lookAt([8, 2.4, 2]);
  capt.at(W.smalls + 0.3).lookAt([8, 2.6, 7], { dur: 2.5 });
  // soldiers' cargo on the foredeck: two soldiers with their crates, by the plank
  const STACK = [13.0, -1.2];
  [[0, 0, 0.75, 4], [0.8, 0.05, 0.7, 5], [0.35, 0.0, 0.6, 6, 0.75]].forEach(([dx, dz, s, seed, y = 0]) => { const c = crate(s, seed, '#8f7a58'); at(c, STACK[0] + dx, dy(STACK[0]) + y, STACK[1] + dz, 0.1 * seed); ship.add(c); props.push(c); });
  [[10.7, 2.7, 0.7, 7], [11.4, 2.5, 0.6, 8]].forEach(([x, z, s, seed]) => { const c = crate(s, seed, '#8f7a58'); at(c, x, dy(x), z, 0.3); ship.add(c); props.push(c); });
  const sol1 = sc.add('sol1', actor(SOLDIER), { at: [8.7, dy(8.7), 2.2], yaw: 0.25, face: 'stern' });
  const sol2 = sc.add('sol2', actor(SOLDIER2), { at: [9.9, dy(9.9), 2.75], yaw: -0.35, face: 'deadpan' });
  sol1.at(-5).handsOnHips().lookAt([STACK[0], 1.8, STACK[1]]);
  sol1.at(W.confederate - 0.2).lookAt([10, 3.4, 9], { dur: 1.4 });
  sol1.at(W.steamer2 + 0.1).point([STACK[0], dy(13) + 0.9, STACK[1]], { hand: 'R', hold: 1.3 });
  sol2.at(-5).lookAt([10.8, 2.0, 2.7]);
  sol2.at(W.steamer2 - 0.1).lookAt([10, 3.4, 9], { dur: 1.2 }).after(0.4).nod(2);
  // the crew: two carry crates forward to the stack, one coils a line at the bow, one hauls on the halyard
  const crewCarry = (name, look, from, to, put, tw, look2) => {
    const ro = sc.add(name, actor(look), { at: from, yaw: Math.PI / 2, face: 'calm' });
    const cr = smallCrate('#9a7a54');
    ship.add(cr);
    sc.attach(cr, -10, ro.actor.sockets.handR, CRATE_GRIP);
    ro.at(-10).carry({ hand: 'R', carry: [0.25, -0.42, 0.6] });
    ro.at(tw).walkTo(to, { speed: 1.2, yaw: Math.PI / 2 });
    ro.at(W.charleston - 0.1).lookAt(look2, { dur: 1.5 });
    return [ro, cr];
  };
  const [c0, crate0] = crewCarry('c0', CREW[0], [7.6, dy(7.6), -1.4], [11.8, dy(11.8), -1.3], null, W.charleston - 2.4, [17, 4, -2]);
  const [c3, crate3] = crewCarry('c3', CREW[3], [6.6, dy(6.6), -0.2], [10.9, dy(10.9), -0.3], null, W.charleston - 2.0, [17, 4, -2]);
  const c1 = sc.add('c1', actor(CREW[1]), { at: [14.7, dy(14.7), 0.5], yaw: Math.PI / 2 - 0.5, face: 'calm' });
  c1.at(-5).kneel();
  c1.at(W.charleston - 0.3).lookAt([17, 4, -2], { dur: 1.5 });
  const c2 = sc.add('c2', actor(CREW[2]), { at: [9.6, dy(9.6), -0.75], yaw: Math.PI / 2 - 0.4, face: 'calm' });
  [0, 1.1, 2.2, 3.3, 4.4].forEach((k) => c2.at(W.confederate - 0.2 + k).pullLever([10.1, dy(10.1) + 1.75, -0.2], { hand: 'R', dir: [0, -1, 0], dist: 0.45, dur: 0.4, hold: 0.3 }));
  void c0; void c3;

  // --- flight 2b (night, A): the three white officers go ashore down the gangway; Smalls watches from the pilothouse ---
  const sO = sc.add('smallsO', actor(SMALLS), { at: [S[0] + 0.1, HD, 0.4], yaw: Math.PI / 2 + 0.5, face: 'deadpan' });
  sO.at(CUT.s2b - 1).lookAt((t) => [7.6, 2.2, 3.5 + Math.max(0, t - CUT.s2b) * 1.3], { dur: 4 });
  sO.at(W.ashore).face('think');
  const officers = [['offA', OFFICER('#2a2a34', '#8a7a6a', true), 0], ['offB', OFFICER('#3a3430', '#4a3a2a', false), 0.45], ['offC', OFFICER('#30343c', '#6a5040', true), 0.9]].map(([name, look, d], i) => {
    // single file down the gangway, then abreast along the wharf toward the camera, all three in frame
    const lane = 7.6 + (i - 1) * 0.3; // staggered across the plank
    const ro = cast.add(name, actor(look), { at: [lane, dy(7.6), 2.4 - i * 0.7], yaw: 0, face: i === 0 ? 'smug' : 'calm' });
    ro.at(CUT.s2b - 1.4 + d).walkTo([lane, dy(7.6), WZ - 2.4], { speed: 1.6 }).then.walkTo([lane, WY, WZ + 0.6], { speed: 1.6 }).then.walkTo([6.8 + i * 0.9, WY, WZ + 5.4], { speed: 1.5 });
    ro.at(W.three + 0.2 + d * 0.3).lookAt([8.5 - i * 0.4, 2.4, 12], { dur: 2 });
    return ro;
  });
  void officers;

  // --- flight 4 (night, B): the Planter comes in; the families walk aboard ---
  const s4 = sc.add('smalls4', actor(SMALLS_HAT), { at: [S[0], HD, 0], yaw: Math.PI / 2, face: 'stern' });
  s4.at(CUT.s4 - 2).reach([HH[0], HH[1] + 0.3, 0.3], { hand: 'R' }).reach([HH[0], HH[1] + 0.3, -0.3], { hand: 'L' });
  s4.at(CUT.s4).lookAt([0, 3, 14], { dur: 3 });
  s4.at(W.picked + 0.4).lookAt([7, 2.6, 2], { dur: 3 }).face('calm');
  const helper = sc.add('helper', actor(CREW[0]), { at: [11.6, dy(11.6), -0.6], yaw: -2.0, face: 'calm' });
  helper.at(W.picked - 0.3).wave({ hand: 'R', dur: 1.1, high: 0.5 }).face('happy');
  helper.at(CUT.s4).lookAt([5.0, 2.2, 6.0], { dur: 4 });
  const deckHand = sc.add('deckhand', actor(CREW[2]), { at: [0.1, 1.56, 3.1], yaw: 0.9, face: 'worried' });
  deckHand.at(CUT.s4).lookAt([2, 2.2, 8], { dur: 2 }).after(1.6).wave({ hand: 'L', dur: 1.0, high: 0.5 });
  // the families wait at the wharf's edge in two short queues, cross on two planks once she is in, and gather forward
  const PLX = [4.6, 2.0];
  // [look, plank, order on that plank, where they wait (x), where they stop aboard (x, z)]
  const fam = [
    [WOMEN[0], 0, 0, 4.4, [5.0, 2.6]], [KIDS[0], 0, 1, 5.1, [5.7, 3.0]], [WOMEN[1], 0, 2, 5.8, [6.2, 2.4]], [KIDS[2], 0, 3, 6.5, [5.5, 2.0]],
    [WOMEN[2], 1, 0, 2.3, [2.3, 3.8]], [KIDS[1], 1, 1, 1.6, [1.6, 4.4]], [WOMEN[3], 1, 2, 0.9, [1.1, 3.7]], [WOMEN[4], 1, 3, 3.1, [3.0, 4.4]],
  ];
  const famRoles = fam.map(([look, pk, q, wx, [fx, fz]], i) => {
    const px = XB + PLX[pk];
    const ro = cast.add('fam' + i, actor(look), { at: [XB + wx, WY, 6.25 + (i % 2) * 0.35], yaw: Math.PI + (pk ? 0.25 : -0.2), face: 'worried' });
    const tc = ARR.T + 0.05 + q * 0.3 + pk * 0.15;
    ro.at(CUT.s4 - 1).lookAt((t) => [shipX(t) + 3, 4.8, 0], { dur: Math.max(0.5, tc - CUT.s4 + 0.6) });
    ro.at(tc).walkTo([px, WY, 5.8], { speed: 2.0 }).then.walkTo([px, 1.57, pk ? 4.6 : 3.3], { speed: 1.9 }).then.walkTo([XB + fx, dy(fx), fz], { speed: 1.6, yaw: 1.25 + (i % 3 - 1) * 0.2 });
    ro.at(W.sixteen + 0.3 + (i % 3) * 0.12).face('calm').lookAt([XB + 10.5, 5.2, 4.6], { dur: 2 });
    return ro;
  });
  const lamp = lantern();
  g.add(lamp);
  cast.attach(lamp, -10, famRoles[0].actor.sockets.handL, LANTERN_GRIP);
  famRoles[0].at(-10).carry({ hand: 'L', carry: [0.4, -0.5, 0.35] });

  // ---- effects: funnel smoke, paddle wheels, the wake, footfalls ----
  const ST = U.stackTops;
  const smokeOp = (b) => (b < CUT.s2 ? (b > 2.2 ? 0.55 : 0.32) : b < CUT.s4 ? 0.22 : 0.5); // (b < 0: the loop, as before frame 0)
  const stacks = ST.map((p, i) => smoke({ at: (b) => [shipX(b) + p[0], p[1], p[2]], rate: 9, life: 4.5, rise: 1.4, drift: [-1.4, -0.6], size: [0.8, 4.4], color: ['#3a3640', '#8a8694'], opacity: smokeOp, seed: 11 + i }));
  stacks.forEach((s) => { g.add(s.g); timed.push((t) => s.update(t)); });
  const wakeB = wake({ path: (b) => [shipX(b) + 16, 0, 0], len: 3.5, width: (a, sp) => 1.4 + 0.3 * sp * a, style: 'arms', refSpeed: 6, opacity: 0.75, from: CUT.s4 - 1 });
  const wakeS = wake({ path: (b) => [shipX(b) - 15, 0, 0], len: 3, width: [2.0, 6], style: 'churn', refSpeed: 5, opacity: 0.8, from: CUT.s4 - 1 });
  [wakeB, wakeS].forEach((w) => { g.add(w.g); timed.push((t) => { w.g.visible = t >= CUT.s4; if (w.g.visible) w.update(t); }); });
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.18, color: '#8a7a68', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  const steam = puffs();
  g.add(steam.g);
  for (let k = 0; k < 6; k++) { const tb = 2.2 + k * 0.12; steam.burst(tb, [shipX(tb) - 3.0, HD + 5.25, 0], { count: 2, size: 0.45 + k * 0.05, color: '#f4f2ee', life: 1.4, spread: 0.25, opacity: 0.6, seed: 120 + k }); }
  timed.push((t) => steam.update(t));
  const stars = glint([{ at: (t) => [shipX(t) + 3.0, HD + 2.7, 0], size: 0.5, t0: 3.0 }, { at: [-3, 4.2, 5.2], size: 0.7, t0: W.planter + 0.1 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });
  timed.push((t) => {
    const x = shipX(t), b = bob(t, 3, t < CUT.s4 ? 0.12 : 0.25);
    ship.position.set(x, b.y * 0.4, 0);
    ship.rotation.set(b.roll * 0.3, 0, b.pitch * 0.3);
    const spin = t < CUT.s2 ? Math.max(0, t - 2.14) ** 2 * 0.9 : t < CUT.s4 ? 0 : (shipX(t) - XB) / 2.5;
    U.wheels.forEach((w) => { w.rotation.z = -spin; });
    U.setNight(t < CUT.s2 || t >= CUT.s2b ? 1 : 0);
  });

  // ================= flights (place space) =================
  const F1 = [CUT.s1, 0.9, W.hat, 2.75, CUT.s2];
  const F2 = [CUT.s2, 5.0, 7.0, CUT.s2b];
  const F4 = [CUT.s4, W.slipped, W.picked + 0.3, W.wharf2, W.sixteen + 0.4, W.children, CUT.s5];
  const F2b = [CUT.s2b, W.three, W.officers + 0.3, W.ashore + 0.2, CUT.s3];
  const shots = [
    { name: 'wharf: he puts on the captain hat and takes the steamer', from: CUT.s1, to: CUT.s2, in: 'cut', mood: N1, shadow: 14,
      T: F1,
      pos: [[6.4, 5.6, 2.1], [6.25, 5.62, 2.0], [6.3, 5.75, 2.3], [9.8, 7.2, 7.6], [14, 8.8, 12.5]],
      look: [[3.25, 5.15, 0.35], [3.2, 5.25, 0.3], [3.2, 5.35, 0.2], [2.6, 5.2, 0], [1.4, 5.4, 0]],
      fov: [31, 30, 30, 33, 36], focus: [3.5, 3.4, 3.5, 9.9, 16.5], K: [70, 70, 70, 90, 100], band: 0.04 },
    { name: 'wharf (day, earlier): Smalls at the wheel; the Planter; Confederate cargo; the enslaved crew', from: CUT.s2, to: CUT.s2b, in: 'whip', dir: -1, mood: DAY, shadow: 22,
      T: F2,
      pos: [[7.0, 5.85, 2.3], [6.8, 5.8, 2.25], [8.5, 6.4, 13.5], [10.0, 4.2, 10.5]],
      look: [[3.1, 5.2, 0.2], [3.1, 5.25, 0.2], [0.5, 3.6, 2.0], [8.6, 2.6, 2.2]],
      fov: [30, 28, 40, 34], focus: [4.6, 4.1, 14.0, 8.4], K: [70, 70, 60, 80], band: 0.04 },
    { name: 'wharf (night, second wharf): she comes in and the families walk aboard; sixteen people', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: N4, shadow: 18,
      T: F4,
      pos: [[XB + 7.6, 4.3, -2.8], [XB + 7.2, 4.2, -2.6], [XB + 7.0, 4.3, -2.2], [XB + 8.5, 4.8, 1.5], [XB + 10.6, 5.4, 4.6], [XB + 11.2, 5.6, 5.1], [XB + 11.3, 5.6, 5.2]],
      look: [[XB + 3.6, 2.4, 7.0], [XB + 3.6, 2.4, 6.6], [XB + 3.6, 2.2, 4.8], [XB + 3.8, 2.0, 3.8], [XB + 3.6, 2.1, 3.3], [XB + 3.6, 2.1, 3.2], [XB + 3.6, 2.1, 3.2]],
      fov: [32, 32, 33, 34, 35, 36, 36], focus: [10.6, 10.0, 7.8, 5.3, 7.6, 8.2, 8.3], K: [70, 70, 70, 80, 80, 80, 80], band: 0.04 },
    { name: 'wharf (night): the three white officers go ashore', from: CUT.s2b, to: CUT.s3, in: 'whip', dir: 1, mood: N1, shadow: 16,
      T: [CUT.s2b, W.three + 0.3, W.ashore, CUT.s3],
      pos: [[10.6, 2.75, 10.6], [10.5, 2.7, 11.4], [10.4, 2.65, 12.1], [10.3, 2.65, 12.5]],
      look: [[7.9, 2.3, 4.4], [8.0, 2.2, 5.6], [8.1, 2.1, 6.7], [8.1, 2.1, 7.2]],
      fov: [36, 36, 36, 36], focus: [7.0, 6.4, 6.0, 5.9], K: [70, 70, 70, 70], band: 0.04 },
  ];
  shots.push(loopBack(shots[0], CUT.s9, CUT.end, { lead: 1.0, name: 'loop: back into the pilothouse, frame 0' }));

  const labels = [
    ['CAPTAIN\'S HAT', { at: (t) => [shipX(t) + 3.4, HD + 2.35, 0.5], from: W.hat + 0.05, to: W.steamer - 0.05, size: 0.048, rim: '#f6c35a' }],
    ['ROBERT SMALLS', { at: [3.4, HD + 1.0, 0.9], from: W.smalls - 0.05, to: W.steered - 0.1, size: 0.05 }],
    ['CHARLESTON, 1862', { at: [3.1, HD + 3.2, 0.2], from: W.y1862 - 0.05, to: W.robert - 0.1, size: 0.042, rim: '#f6c35a' }],
    ['THE PLANTER', { at: [-3, 5.4, 4.6], from: W.planter, to: 7.3, size: 0.052, rim: '#f6c35a' }],
    ['CONFEDERATE STEAMER', { at: [9.4, 3.75, 2.4], from: W.confederate - 0.05, to: CUT.s2b - 0.1, size: 0.042, rim: '#9aa0aa' }],
    ['3 OFFICERS ASHORE', { at: [7.8, 4.1, 5.8], from: W.officers, to: CUT.s3 - 0.05, size: 0.048, rim: '#f6c35a' }],
    ['16 PEOPLE ABOARD', { at: [XB + 4.0, 3.9, 3.2], from: W.sixteen + 0.05, to: CUT.s5 - 0.05, size: 0.05, rim: '#f6c35a' }],
  ];

  const ON1 = ['smalls1'], ON2 = ['smalls2', 'sol1', 'sol2', 'capt', 'c0', 'c1', 'c2', 'c3'], ON3 = ['smallsO', 'offA', 'offB', 'offC'], ON4 = ['smalls4', 'helper', 'deckhand', ...fam.map((_, i) => 'fam' + i)];
  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.s9 ? gt - END : gt; // the loop: the closing shot shows this place just before frame 0
      const k = t < CUT.s2 ? 1 : t < CUT.s2b ? 2 : t < CUT.s4 ? 3 : 4;
      const on = k === 1 ? ON1 : k === 2 ? ON2 : k === 3 ? ON3 : ON4;
      for (const ro of [...cast.roles, ...sc.roles]) ro.actor.g.visible = on.includes(ro.name);
      hat.visible = k === 1;
      crate0.visible = crate3.visible = k === 2;
      lamp.visible = k === 4;
      plankA.visible = k === 2 || k === 3;
      plankB.visible = k === 4;
      for (const f of timed) f(t);
      cast.update(t);
      sc.update(t);
      hatOn(t);
    },
  };
}
void glow; void paint; void between; void shipV;
