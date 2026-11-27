// 022 place: the DRIVE, a quiet American street in the later 1950s at golden hour. Stapp, older, in a suit, behind the
// wheel of a two-tone convertible with a lap belt, in ONE flight (CUT.s7):
//   close on his shut eyes; they open ("his sight came back"); back to the car ("seat belts in cars"); he lifts the
//   belt and shows it ("the fastest man on Earth"); in on the buckle as it clicks shut ("strapped in")
// The car's nose is +x and the driver sits on its -z side; every camera stands on the -z side. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, brass, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, concreteTex, grassTex, tree, lampPole, tufts, pebbles, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeStickman, makeCast } from '@kit/actor';
import { ribbon } from '../sled.js';
import { STAPP_OLD } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 150, 24);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const sm = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

// times
const OPEN_T = W.came - 0.02; // his eyes open
const LIFT = [W.seatBelts - 0.25, W.seatBelts + 0.35]; // he lifts the belt to show it
const ACROSS = [W.wanted - 0.1, W.strapped2]; // and pulls it across to the buckle
export const CLICK_T = W.strapped2; // the buckle clicks

// ---- the car: a two-tone 1950s convertible, nose along +x, wheels on y = 0 ----
const CL = 4.6, CW = 1.9;
function convertible({ body = '#c8323a', top = '#f3ead8' } = {}) {
  const g = new THREE.Group();
  const paintB = paint(body), paintT = paint(top), chrome = steel(0.14), tyre = matte('#1d1c22', 0.85), white = matte('#f4f1e8', 0.6);
  // lower body with a cream sweep along the side
  g.add(M(rbox(CL, 0.55, CW, 0.22, 4), paintB, { at: [0, 0.62, 0] }));
  g.add(M(rbox(CL - 0.3, 0.16, CW + 0.01, 0.06), paintT, { at: [-0.1, 0.78, 0] }));
  // hood, front fenders with chrome-ringed headlamp pods, a hood ornament
  g.add(M(rbox(1.45, 0.12, CW - 0.2, 0.06), paintB, { at: [1.5, 0.92, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(1.3, 0.3, 0.36, 0.14), paintB, { at: [1.55, 0.88, s * (CW / 2 - 0.15)] }));
    g.add(M(cyl(0.15, 0.08, 22), white, { at: [CL / 2 + 0.06, 0.86, s * (CW / 2 - 0.17)], rot: [0, 0, Math.PI / 2] }));
    g.add(M(new THREE.TorusGeometry(0.155, 0.025, 8, 24), chrome, { at: [CL / 2 + 0.1, 0.86, s * (CW / 2 - 0.17)], rot: [0, Math.PI / 2, 0] }));
    // tail fins with red lamps
    g.add(M(rbox(0.9, 0.34, 0.12, 0.05), paintB, { at: [-CL / 2 + 0.45, 1.0, s * (CW / 2 - 0.08)], rot: [0, 0, 0.12] }));
    g.add(M(rbox(0.06, 0.22, 0.1, 0.02), glow('#ff3a26', 1.6), { at: [-CL / 2 + 0.02, 0.98, s * (CW / 2 - 0.08)], cast: false }));
    // a chrome spear along the side, door seams and handles
    g.add(M(rbox(2.8, 0.035, 0.02, 0.01), chrome, { at: [0.2, 0.72, s * (CW / 2 + 0.01)] }));
    g.add(M(rbox(0.02, 0.48, 0.01, 0.004), matte('#7a1c22', 0.6), { at: [0.25, 0.62, s * (CW / 2 + 0.005)] }), M(rbox(0.02, 0.48, 0.01, 0.004), matte('#7a1c22', 0.6), { at: [-0.95, 0.62, s * (CW / 2 + 0.005)] }));
    g.add(M(rbox(0.16, 0.035, 0.03, 0.012), chrome, { at: [-0.75, 0.84, s * (CW / 2 + 0.02)] }));
  }
  g.add(M(pipe([[CL / 2 - 0.25, 0.98, 0], [CL / 2 - 0.1, 1.06, 0], [CL / 2 + 0.02, 1.02, 0]], 0.02, 8, 10), chrome));
  // bumpers, grille, plates
  for (const s of [-1, 1]) g.add(M(rbox(0.18, 0.18, CW + 0.08, 0.08), chrome, { at: [s * (CL / 2 + 0.08), 0.42, 0] }));
  g.add(M(rbox(0.04, 0.24, 1.0, 0.02), matte('#17161c', 0.6), { at: [CL / 2 + 0.01, 0.66, 0] }));
  for (let i = 0; i < 4; i++) g.add(M(rbox(0.03, 0.025, 1.02, 0.01), chrome, { at: [CL / 2 + 0.03, 0.58 + i * 0.055, 0] }));
  const plate = mapped(canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#f2c12e'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c2a5a'; c.font = '800 60px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1 9 5 6', w / 2, h / 2 + 4); }), 0.5);
  g.add(M(new THREE.PlaneGeometry(0.42, 0.21), plate, { at: [CL / 2 + 0.18, 0.44, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  // windscreen in a chrome frame
  g.add(M(rbox(0.05, 0.46, CW - 0.1, 0.02), glass('#bfe0ee', 0.28), { at: [0.6, 1.17, 0], rot: [0, 0, 0.32], cast: false }));
  g.add(M(pipe([[0.52, 0.93, -CW / 2 + 0.06], [0.67, 1.4, -CW / 2 + 0.06], [0.67, 1.4, CW / 2 - 0.06], [0.52, 0.93, CW / 2 - 0.06]], 0.022, 8, 40), chrome));
  // inside: floor, dashboard with a speedometer, the steering wheel, a bench seat front and back
  g.add(M(rbox(2.6, 0.06, CW - 0.2, 0.02), matte('#3a2e2c', 0.85), { at: [-0.3, 0.38, 0] }));
  g.add(M(rbox(0.25, 0.22, CW - 0.18, 0.05), paintB, { at: [0.42, 0.9, 0] }));
  g.add(M(cyl(0.09, 0.03, 20), white, { at: [0.29, 0.94, -0.42], rot: [0, 0, Math.PI / 2] }), M(new THREE.TorusGeometry(0.09, 0.012, 6, 20), chrome, { at: [0.28, 0.94, -0.42], rot: [0, Math.PI / 2, 0] }));
  const wheel = G(M(new THREE.TorusGeometry(0.19, 0.018, 8, 28), matte('#efe6d0', 0.4)), M(cyl(0.012, 0.36, 6), chrome, { rot: [0, 0, Math.PI / 2] }), M(cyl(0.04, 0.04, 14), chrome, { rot: [Math.PI / 2, 0, 0] }));
  wheel.position.set(-0.04, 1.0, -0.42);
  wheel.rotation.set(0, Math.PI / 2, 0.55);
  wheel.rotateX(0);
  g.add(wheel, M(cyl(0.025, 0.5, 8), steel(0.3), { at: [0.18, 0.9, -0.42], rot: [0, 0, 1.0] }));
  const seatM = paint('#f3ead8', { roughness: 0.45, clearcoat: 0.3 }), seatR = paint('#c8323a', { roughness: 0.45, clearcoat: 0.3 });
  for (const [x, w] of [[-0.55, 1.0], [-1.5, 0.9]]) {
    g.add(M(rbox(0.6, 0.14, CW - 0.22, 0.06), seatM, { at: [x, 0.73, 0] }));
    g.add(M(rbox(0.14, 0.55, CW - 0.22, 0.06), seatM, { at: [x - 0.33, 1.02, 0], rot: [0, 0, 0.1] }));
    for (let i = 0; i < 5; i++) g.add(M(rbox(0.15, 0.5, 0.03, 0.01), seatR, { at: [x - 0.25, 1.02, -0.66 + i * 0.33], rot: [0, 0, 0.1], cast: false }));
  }
  // wheels: whitewall tyres and big hub caps
  const wheels = [];
  for (const x of [-1.45, 1.4]) for (const s of [-1, 1]) {
    const w = new THREE.Group();
    w.position.set(x, 0.38, s * (CW / 2 - 0.12));
    w.add(M(cyl(0.38, 0.26, 26), tyre, { rot: [Math.PI / 2, 0, 0] }));
    w.add(M(new THREE.TorusGeometry(0.27, 0.05, 8, 26), white, { at: [0, 0, s * 0.13] }));
    w.add(M(lathe([[0, 0.02], [0.2, 0.01], [0.21, 0], [0, -0.06]], 22), chrome, { at: [0, 0, s * 0.14], rot: [s * Math.PI / 2, 0, 0] }));
    g.add(w);
    wheels.push(w);
  }
  // the wheel arches, dark under the body
  for (const x of [-1.45, 1.4]) for (const s of [-1, 1]) g.add(M(cyl(0.42, 0.04, 22, 0.42), matte('#1d1c22', 0.9), { at: [x, 0.42, s * (CW / 2 + 0.002)], rot: [Math.PI / 2, 0, 0], cast: false, scale: [1, 1, 1] }));
  g.userData = { driver: { at: [-0.5, 0.41, -0.42], seat: 0.4, yaw: Math.PI / 2 } };
  return g;
}

// a 1950s house front: clapboard walls, a porch with posts, a door, windows with shutters, a low roof
function house(seed = 1, wall = '#e6d6b8', trim = '#f4efe2', roof = '#6a4a42', door = '#2f5d50') {
  const g = new THREE.Group();
  const clap = mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = wall; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(80,60,40,0.18)'; c.lineWidth = 3; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, { repeat: [4, 2] }), 0.8);
  g.add(M(rbox(10, 3.2, 6, 0.04), clap, { at: [0, 1.6, -3] }));
  const r = new THREE.ConeGeometry(7.4, 1.8, 4);
  r.rotateY(Math.PI / 4);
  g.add(M(r, matte(roof, 0.8), { at: [0, 4.05, -3], scale: [1.0, 1, 0.62] }));
  g.add(M(rbox(4.2, 0.2, 1.8, 0.03), matte('#b9b0a2', 0.8), { at: [-1.0, 0.1, 0.9] }));
  for (const x of [-2.9, 0.9]) g.add(M(cyl(0.08, 2.7, 10), paint(trim, { roughness: 0.5 }), { at: [x, 1.55, 1.6] }));
  g.add(M(rbox(4.2, 0.18, 1.9, 0.03), paint(trim, { roughness: 0.5 }), { at: [-1.0, 2.95, 0.85] }));
  g.add(M(rbox(1.0, 2.1, 0.08, 0.02), paint(door, { roughness: 0.35 }), { at: [-1.0, 1.15, 0.02] }), M(new THREE.SphereGeometry(0.04, 10, 8), brass(0.2), { at: [-0.65, 1.1, 0.08] }));
  for (const x of [-3.4, 1.6, 3.6]) {
    g.add(M(rbox(1.1, 1.2, 0.06, 0.02), glass('#a9cfe0', 0.6), { at: [x, 1.7, 0.02], cast: false }), M(rbox(1.2, 0.06, 0.1, 0.01), paint(trim), { at: [x, 1.08, 0.05] }));
    for (const s of [-1, 1]) g.add(M(rbox(0.32, 1.25, 0.05, 0.01), paint(door, { roughness: 0.4 }), { at: [x + s * 0.74, 1.7, 0.04] }));
  }
  g.add(M(cyl(0.3, 1.2, 12), matte('#8a5a44', 0.8), { at: [3.0, 4.2, -3.5] }));
  return g;
}

export function buildDrive() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const timed = [];

  // ---- the street ----
  const road = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a4650'; c.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 900; i++) { const v = 60 + r() * 40; c.fillStyle = `rgba(${v},${v - 4},${v + 6},0.3)`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); } }, { repeat: [40, 3] });
  g.add(M(new THREE.PlaneGeometry(160, 9), mapped(road, 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.0, -0.2], cast: false }));
  for (let i = 0; i < 22; i++) g.add(M(new THREE.PlaneGeometry(2.4, 0.14), matte('#efd27a', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-60 + i * 6, 0.006, -2.6], cast: false }));
  const walk = mapped(concreteTex(5, 1.5), 0.85);
  walk.map.repeat.set(60, 1);
  for (const z of [5.0, -5.6]) {
    g.add(M(new THREE.BoxGeometry(160, 0.16, 2.2), walk, { at: [0, 0.08, z] }));
    g.add(M(new THREE.BoxGeometry(160, 0.18, 0.2), matte('#cfc8bc', 0.8), { at: [0, 0.09, z + (z > 0 ? -1.15 : 1.15)] }));
  }
  g.add(M(new THREE.PlaneGeometry(160, 40), mapped(grassTex(4, '#6f8f48', [80, 20]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.02, 26.1], cast: false }));
  g.add(M(new THREE.PlaneGeometry(160, 20), mapped(grassTex(5, '#6f8f48', [80, 10]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.02, -16.7], cast: false }));
  g.add(tufts([-30, 6.2, 30, 14], 2600, 6), pebbles([-20, -4.4, 20, 4.2], 900, 7, ['#5c5864', '#6a6672', '#7a7682']));
  // houses, fences, trees, a lamp post, a mailbox, a hydrant, a parked car
  g.add(at(house(1), -3.0, 0, 15.5, 0), at(house(2, '#cfe0dc', '#f4efe2', '#5a4a5a', '#c44140'), 10.5, 0, 16.5, 0), at(house(3, '#f0d9c0', '#f4efe2', '#4a5a6a', '#3f5488'), -16, 0, 16, 0));
  const fence = new THREE.Group(), pk = paint('#f4efe2', { roughness: 0.5 });
  for (let i = 0; i < 70; i++) fence.add(M(rbox(0.09, 0.85, 0.04, 0.01), pk, { at: [-24 + i * 0.6, 0.6, 0] }));
  for (const y of [0.4, 0.8]) fence.add(M(rbox(42, 0.06, 0.04, 0.01), pk, { at: [-3, y + 0.15, -0.04] }));
  at(fence, 0, 0, 6.6);
  g.add(fence);
  [[-8, 9, 7, 1], [4.5, 9.5, 6, 2], [16, 9, 7.5, 3], [-20, 9.5, 6.5, 4]].forEach(([x, z, h, s]) => g.add(at(tree(h, s), x, 0, z)));
  g.add(at(lampPole(4.6, false), 3.5, 0, 4.3, Math.PI));
  const mbox = G(M(cyl(0.05, 1.0, 8), matte('#5a4638', 0.8), { at: [0, 0.5, 0] }), M(rbox(0.5, 0.3, 0.22, 0.1), paint('#3f5488'), { at: [0, 1.1, 0] }), M(rbox(0.04, 0.2, 0.06, 0.01), paint('#d9342c'), { at: [0.12, 1.32, 0.12] }));
  g.add(at(mbox, -1.8, 0.16, 4.4, 0.0));
  const hyd = G(M(cyl(0.14, 0.6, 14), paint('#d9342c'), { at: [0, 0.3, 0] }), M(new THREE.SphereGeometry(0.15, 14, 10), paint('#d9342c'), { at: [0, 0.62, 0] }), M(cyl(0.06, 0.4, 10), paint('#d9342c'), { at: [0, 0.4, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(at(hyd, 2.6, 0.16, -4.8));
  const parked = makeCar({ color: '#2f8a8a', roof: '#f4efe2' });
  g.add(at(parked, -7.8, 0, 2.2, 0));
  const parked2 = makeCar({ color: '#e0b040', roof: '#f4efe2' });
  g.add(at(parked2, 9.5, 0, 2.3, Math.PI));
  // a sign on the corner
  g.add(M(cyl(0.04, 2.4, 8), matte('#5a4638', 0.8), { at: [7.0, 1.2, 4.3] }), M(new THREE.PlaneGeometry(1.4, 0.34), mapped(signTex(['MAPLE ST'], { w: 384, h: 96, bg: '#2f6a44', fg: '#f4efe2', border: '#f4efe2' }), 0.6), { at: [7.0, 2.3, 4.32], cast: false }));

  // ---- the car and its driver ----
  const car = convertible();
  g.add(car);
  const D = car.userData.driver;
  const s = D.seat;
  const stappA = makeStickman(STAPP_OLD);
  car.add(stappA.g);
  const stapp = cast.add('stapp', stappA, { at: D.at, yaw: D.yaw, face: 'calm' });
  const fromR = ([x, y, z]) => [D.at[0] + z, D.at[1] + y, D.at[2] - x];
  // the lap belt: an outer half with the tongue, an inner half with the buckle lying on the seat
  const outer = ribbon({ seg: 14, w: 0.05, color: '#3a3330' }), inner = ribbon({ seg: 8, w: 0.05, color: '#3a3330' });
  const beltG = new THREE.Group();
  beltG.position.set(...D.at);
  beltG.rotation.y = D.yaw;
  beltG.add(outer, inner);
  car.add(beltG);
  const buckle = G(M(rbox(0.11, 0.07, 0.025, 0.01), steel(0.14)), M(rbox(0.06, 0.03, 0.01, 0.004), brass(0.2), { at: [0, 0, 0.015] }));
  const tongueM = M(rbox(0.07, 0.05, 0.012, 0.005), steel(0.14));
  beltG.add(buckle, tongueM);
  const A_OUT = [0.32, s + 0.02, -0.08], A_IN = [-0.32, s + 0.02, -0.08];
  const P_HANG = [0.36, s - 0.25, 0.06], P_SHOW = [0.3, s + 0.5, 0.3], P_SHUT = [0.035, s + 0.1, 0.22];
  const BK = [-0.035, s + 0.1, 0.22];
  const tongueAt = (t) => {
    const a = sm((t - LIFT[0]) / (LIFT[1] - LIFT[0])), b = sm((t - ACROSS[0]) / (ACROSS[1] - ACROSS[0]));
    const p = P_HANG.map((v, i) => v + (P_SHOW[i] - v) * a);
    return p.map((v, i) => v + (P_SHUT[i] - v) * b);
  };
  const buckleUp = (t) => sm((t - ACROSS[0] + 0.2) / 0.5); // his right hand lifts the buckle off the seat
  timed.push((t) => {
    const p = tongueAt(t), u = buckleUp(t);
    const mid = [(A_OUT[0] + p[0]) / 2 + 0.04, Math.min(A_OUT[1], p[1]) - 0.06 + 0.12 * (p[2] > 0.15 ? 1 : 0), (A_OUT[2] + p[2]) / 2 + 0.06];
    outer.userData.update([A_OUT, mid, p], [0, s + 0.05, -0.05]);
    tongueM.position.set(...p);
    const bk = [-0.2 + (BK[0] + 0.2) * u, s + 0.03 + (BK[1] - s - 0.03) * u, 0.1 + (BK[2] - 0.1) * u];
    inner.userData.update([A_IN, [(A_IN[0] + bk[0]) / 2, s + 0.04, (A_IN[2] + bk[2]) / 2 + 0.03], bk], [0, s + 0.05, -0.05]);
    buckle.position.set(...bk);
    buckle.rotation.x = -1.3 * (1 - u);
  });
  // eyes shut, then open; then he shows us the belt and buckles it
  stapp.at(-10).sit({ seat: s, blend: 0 });
  stapp.at(-10).reach(fromR([-0.13, s + 0.22, 0.42]), { hand: 'R', hold: LIFT[0] - CUT.s7 + 9.5 }).reach(fromR([0.13, s + 0.24, 0.42]), { hand: 'L', hold: LIFT[0] - CUT.s7 + 9.3 });
  stapp.at(-10).face(['closed', 'none', 'flat']);
  stapp.at(OPEN_T).face('wide');
  stapp.at(W.came + 0.25).face('happy');
  stapp.at(CUT.s7).lookAt([1.6, 1.6, -1.9], { dur: W.came - CUT.s7 + 0.1 });
  stapp.at(W.came - 0.05).lookAt([3.0, 1.75, -4.0], { dur: LIFT[0] - W.came + 0.2 });
  stapp.at(LIFT[0] - 0.3).reach((t) => fromR(tongueAt(t)), { hand: 'L', hold: ACROSS[1] - LIFT[0] + 0.55 }).face('calm');
  stapp.at(LIFT[1] - 0.2).lookAt((t) => fromR(tongueAt(t)), { dur: W.fastest - LIFT[1] });
  stapp.at(W.fastest - 0.1).lookAt([2.6, 1.7, -3.4], { dur: ACROSS[0] - W.fastest + 0.1 }).face('smug');
  stapp.at(ACROSS[0] - 0.4).reach((t) => { const u = buckleUp(t); return fromR([-0.2 + (BK[0] + 0.2) * u - 0.02, s + 0.03 + (BK[1] - s - 0.03) * u, 0.1 + (BK[2] - 0.1) * u + 0.02]); }, { hand: 'R', hold: CUT.end - ACROSS[0] + 1 });
  stapp.at(ACROSS[0]).lookAt(fromR([0, s + 0.1, 0.3]), { dur: CLICK_T - ACROSS[0] + 0.25 });
  stapp.at(CLICK_T + 0.3).lookAt([1.2, 1.5, -1.6]).face('happy');

  // ---- effects ----
  const stars = glint([
    { at: () => { const p = fromR(BK); return [p[0], p[1] + 0.02, p[2] - 0.03]; }, size: 0.28, t0: CLICK_T + 0.02, dur: 0.4 },
    { at: [2.36, 0.88, -0.92], size: 0.5, t0: W.push },
    { at: [-0.9, 0.73, -0.97], size: 0.4, t0: W.cars + 0.2 },
  ]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  // ---- the flight ----
  const head = fromR([0, s + 0.74, 0.03]);
  const lap = fromR([0, s + 0.1, 0.22]);
  const shots = [
    { name: 'drive: his sight came back; seat belts in cars; strapped in', from: CUT.s7, to: CUT.end, in: 'flash', mood: SUN, shadow: 14,
      T: [CUT.s7, W.came + 0.2, W.push, W.seatBelts + 0.3, W.fastest + 0.3, W.wanted, CLICK_T + 0.1, CUT.end],
      pos: [[1.55, 1.7, -1.85], [1.7, 1.75, -2.1], [3.4, 2.4, -4.6], [3.2, 2.25, -4.2], [2.4, 2.0, -3.3], [1.5, 1.8, -2.4], [1.0, 1.58, -1.7], [0.92, 1.55, -1.6]],
      look: [[head[0], head[1] - 0.05, head[2]], [head[0], head[1] - 0.1, head[2]], [-0.3, 1.05, -0.1], [-0.4, 1.1, -0.3], [-0.45, 1.15, -0.4], [lap[0], lap[1] + 0.12, lap[2]], [lap[0], lap[1] + 0.02, lap[2]], [lap[0], lap[1], lap[2]]],
      fov: [28, 29, 34, 33, 31, 29, 27, 27], focusOn: [-0.4, 1.1, -0.42], K: [50, 50, 80, 80, 70, 60, 45, 45], band: 0.06 },
  ];
  const labels = [
    ['SEAT BELTS', { at: [0.2, 2.25, -0.3], from: W.seatBelts, to: W.fastest - 0.1, icon: 'tick', size: 0.06 }],
    ['FASTEST MAN ON EARTH', { at: [-0.3, 2.45, -0.4], from: W.fastest, to: W.wanted - 0.05, rim: '#ffb84a', size: 0.045 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
