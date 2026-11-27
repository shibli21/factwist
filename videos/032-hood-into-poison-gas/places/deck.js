// 032 place: the DECK of the water-intake crib out on Lake Erie, round the head of the shaft. A plank deck inside the
// crib's stone wall, the headframe and sheave over the shaft, the lift cage, the winch house, lamps; the lake all round
// and Cleveland low on the horizon. Four flights, one per visit:
//   1 (CUT.s1)  the hook: Morgan and Frank in hoods ride the cage down; the camera goes down the shaft with them
//   5 (CUT.s5)  they send for Morgan; he and Frank arrive with hoods; a man at the shaft stares; the rescuers on
//               blankets; Morgan asks for volunteers and two step forward
//   7 (CUT.s7)  the watcher sees the cage come up with a survivor
//   9 (CUT.s9)  the crew with their hoods off; the survivor in a blanket, alive; the cage brings one more man
// Local space: deck at y = 0, the shaft's middle at the origin, its open side (and the cage's) toward +z, the camera
// side. The lake surface is at y = -3.5. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, drum, crate, lampPole, plankTex, signTex, scatter } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, glint } from '@kit/toy/fx.js';
import { makeSea } from '@kit/toy/water.js';
import { makeCast, makeStickman } from '@kit/actor';
import { wearHood, heldHood, HOOD_GRIP, HOOD_CARRY, makeCage, setRope, headframe, lantern, LANTERN_GRIP, coil, lifebuoy, blanket, shoulderBlanket, stretcher, bucket, pick, shovel, skyline, smooth, between } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 30, 20);
const WATER = -3.5, WALL_R = 15, SHAFT = 1.6;

export const MORGAN = { costume: { kind: 'suit', jacket: '#3b3f52', shirt: '#efe8d8', tie: '#7a2b2a' }, hair: 'short', hairColor: '#1d1614', moustache: true, skin: '#c58e64' };
export const FRANK = { costume: { kind: 'suit', jacket: '#5a4a3a', shirt: '#efe8d8', tie: '#2f4a6a' }, hat: 'cap', hatOpt: { color: '#4a3c30', band: '#2a221c' }, hairColor: '#1d1614', skin: '#b57f58' };
export const POLICE = { costume: { kind: 'uniform', cloth: '#26315a', shirt: '#d8d4c8', tie: '#1c2238', ribbons: false, belt: '#1a1a22' }, hat: 'peaked', hatOpt: { color: '#1f2848', band: '#151a30' }, moustache: true, hairColor: '#4a3020' };
export const WORKER = { costume: { kind: 'overalls', denim: '#46628a', shirt: '#d9c9a8' }, hat: 'cap', hatOpt: { color: '#5a4a3a', band: '#3a2e24' }, hairColor: '#5a3a24' };
export const WORKER2 = { costume: { kind: 'overalls', denim: '#6a5a48', shirt: '#b9c9d9', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#3a4c6c' }, hairColor: '#2b2420', moustache: true };
export const WORKER3 = { costume: { kind: 'plain', color: '#8a6a4a', button: '#e9dfc4' }, hat: 'cap', hatOpt: { color: '#6a6a5a' }, hairColor: '#7a4a2a' };
export const DOUBTER = { costume: { kind: 'overalls', denim: '#3a4a6a', shirt: '#e3c9a0', kerchief: '#e3b23a' }, hat: 'cap', hatOpt: { color: '#2e2a30', band: '#8a5a2a' }, hairColor: '#3a2a20', moustache: true };
export const HOODED = (look) => ({ ...look, hat: undefined, hatOpt: undefined, hair: 'none' });
export const SURVIVOR = { costume: { kind: 'suit', jacket: '#4a4a44', shirt: '#d8d2c0', tie: '#3a3a30' }, hair: 'side', hairColor: '#6a5a4a', moustache: true };

// cage height (y of its floor) at time t: down in the hook, up in flight 7, up again at the end
export function cageY(t) {
  if (t < CUT.s2 + 0.5) return t < 0.55 ? 0 : -0.5 * 0.95 * (t - 0.55) ** 2;
  if (t < CUT.s7 - 0.3) return t < CUT.s4 ? -40 : 0; // waiting at the deck while Morgan arrives
  if (t < CUT.s8 + 1) return -8.5 * (1 - smooth((t - (W.lift - 1.2)) / 2.4)); // comes up, arrives just after "come back up"
  return t < W.lift2 - 1.8 ? -30 : -9 * (1 - smooth((t - (W.lift2 - 1.8)) / 2.3));
}

function stoneTex(repeat) {
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#6e6670'; c.fillRect(0, 0, w, h);
    const r = rng(7);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
      const x = i * 90 + (row % 2) * 45 + r() * 8, y = row * 64;
      const v = 0.85 + r() * 0.3, col = new THREE.Color('#8f8792').multiplyScalar(v);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 3, y + 3, 84, 58);
      c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(x + 3, y + 3, 84, 6);
    }
  }, { repeat });
}

// the winch house: corrugated walls, a big open door with the steam winch drum inside, lit windows, a stack
function winchHouse() {
  const g = new THREE.Group(), wall = paint('#8a5a44', { roughness: 0.5 }), trim = paint('#e9dfc4', { roughness: 0.4 });
  const W0 = 6.4, D0 = 4.2, H0 = 3.6;
  for (const [w, d, x, z] of [[W0, 0.15, 0, -D0 / 2], [0.15, D0, -W0 / 2, 0], [0.15, D0, W0 / 2, 0]]) g.add(M(rbox(w, H0, d, 0.02), wall, { at: [x, H0 / 2, z] }));
  // front wall with a wide door opening and a window
  g.add(M(rbox(1.6, H0, 0.15, 0.02), wall, { at: [-W0 / 2 + 0.8, H0 / 2, D0 / 2] }), M(rbox(1.8, H0, 0.15, 0.02), wall, { at: [W0 / 2 - 0.9, H0 / 2, D0 / 2] }), M(rbox(3.0, 0.8, 0.15, 0.02), wall, { at: [0.1, H0 - 0.4, D0 / 2] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.12, H0 - 0.8, 0.2, 0.02), trim, { at: [0.1 + s * 1.5, (H0 - 0.8) / 2, D0 / 2 + 0.03] }));
  g.add(M(rbox(3.2, 0.14, 0.22, 0.02), trim, { at: [0.1, H0 - 0.8, D0 / 2 + 0.03] }));
  g.add(M(new THREE.PlaneGeometry(0.9, 0.8), glow('#ffcf86', 1.6), { at: [W0 / 2 - 0.9, 2.2, D0 / 2 + 0.08], cast: false }));
  g.add(M(rbox(1.05, 0.95, 0.06, 0.02), trim, { at: [W0 / 2 - 0.9, 2.2, D0 / 2 + 0.06] }));
  for (const x of [-0.2, 0.2]) g.add(M(rbox(0.04, 0.82, 0.04, 0.01), trim, { at: [W0 / 2 - 0.9 + x, 2.2, D0 / 2 + 0.1] }));
  // inside: warm light, the winch drum with rope, a flywheel
  g.add(M(new THREE.PlaneGeometry(W0 - 0.3, H0 - 0.2), glow('#6a4a32', 1.0), { at: [0, H0 / 2, -D0 / 2 + 0.1], cast: false }));
  const drumG = G(M(cyl(0.55, 1.6, 24), iron(0.4), { rot: [0, 0, Math.PI / 2] }), M(cyl(0.58, 1.5, 24), matte('#9a8a6a', 0.8), { rot: [0, 0, Math.PI / 2] }));
  for (const x of [-0.85, 0.85]) drumG.add(M(cyl(0.75, 0.08, 28), paint('#c4302b'), { at: [x, 0, 0], rot: [0, 0, Math.PI / 2] }));
  at(drumG, 0.1, 1.0, 0.2);
  g.add(drumG);
  const fly = new THREE.Group();
  fly.add(M(new THREE.TorusGeometry(0.8, 0.08, 8, 30), iron(0.35)));
  for (let i = 0; i < 6; i++) fly.add(M(rbox(0.06, 1.5, 0.05, 0.01), iron(0.35), { rot: [0, 0, (i * Math.PI) / 6] }));
  at(fly, -1.6, 1.2, 0.4, Math.PI / 2);
  g.add(fly);
  // roof and stack
  g.add(M(rbox(W0 + 0.6, 0.16, D0 + 0.6, 0.03), paint('#4f5a66', { roughness: 0.45 }), { at: [0, H0 + 0.08, 0] }));
  g.add(M(cyl(0.22, 3.2, 14), iron(0.45), { at: [-2.2, H0 + 1.6, -1.0] }), M(cyl(0.3, 0.2, 14), iron(0.45), { at: [-2.2, H0 + 3.2, -1.0] }));
  const sign = signTex([{ t: 'CRIB No. 5' }], { w: 512, h: 128, bg: '#e9dfc4', fg: '#2a2430' });
  g.add(M(new THREE.PlaneGeometry(2.4, 0.6), mapped(sign, 0.6), { at: [0.1, H0 - 0.4, D0 / 2 + 0.09], cast: false }));
  g.userData.fly = fly;
  return g;
}

// a pipe railing round three sides of the shaft (the front is open for the cage)
function shaftRail() {
  const g = new THREE.Group(), y = paint('#e3b23a', { roughness: 0.35 }), e = SHAFT + 0.25;
  const run = (a, b) => g.add(M(pipe([a, b], 0.03, 8, 2), y));
  for (const h of [0.55, 1.05]) { run([-e, h, -e], [e, h, -e]); run([-e, h, -e], [-e, h, e]); run([e, h, -e], [e, h, e]); }
  for (const [x, z] of [[-e, -e], [e, -e], [-e, e], [e, e], [-e, 0], [e, 0], [0, -e]]) g.add(M(cyl(0.035, 1.08, 8), y, { at: [x, 0.54, z] }), M(cyl(0.06, 0.04, 10), steel(0.3), { at: [x, 0.02, z] }));
  return g;
}

export function buildDeck() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];

  // ---- the lake, the crib wall, the deck ----
  const sea = makeSea({ size: 2400, color: '#24486a', swell: 30, ripple: 8, chop: 0.9, patches: 0.12 });
  sea.mesh.position.y = WATER;
  g.add(sea.mesh);
  const city = skyline({ seed: 5, w: 1400, n: 70, hMin: 6, hMax: 38 });
  at(city, 0, WATER, -760);
  g.add(city);
  const city2 = skyline({ seed: 9, w: 900, n: 40, hMin: 5, hMax: 26 });
  at(city2, 120, WATER, 780, Math.PI);
  g.add(city2);
  // stone crib wall from the water up to a parapet
  const wallM = mapped(stoneTex([22, 2]), 0.9);
  g.add(M(new THREE.CylinderGeometry(WALL_R + 0.4, WALL_R + 0.9, 4.6, 64, 1, true), wallM, { at: [0, WATER + 2.3 - 0.3, 0], cast: false }));
  g.add(M(new THREE.CylinderGeometry(WALL_R, WALL_R, 1.0, 64, 1, true), new THREE.MeshStandardMaterial({ map: stoneTex([22, 1]), roughness: 0.9, side: THREE.DoubleSide }), { at: [0, 0.5, 0], cast: false }));
  g.add(M(lathe([[WALL_R - 0.05, 0], [WALL_R + 0.5, 0], [WALL_R + 0.5, 0.18], [WALL_R - 0.05, 0.18]], 64), matte('#a8a0a8', 0.85), { at: [0, 1.0, 0], cast: false }));
  // the deck: planks round a square hole for the shaft
  const deckM = (w, d, s) => { const m = mapped(plankTex('#9a7a56', s, 8), 0.85); m.map.repeat.set(w / 2.4, d / 2.4); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; return m; };
  const E = WALL_R + 0.2;
  for (const [x0, z0, x1, z1, s] of [[-E, -E, E, -SHAFT, 11], [-E, SHAFT, E, E, 12], [-E, -SHAFT, -SHAFT, SHAFT, 13], [SHAFT, -SHAFT, E, SHAFT, 14]]) {
    const w = x1 - x0, d = z1 - z0;
    g.add(M(new THREE.PlaneGeometry(w, d), deckM(w, d, s), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], cast: false }));
  }
  // a steel collar round the shaft mouth
  for (const [w, d, x, z] of [[2 * SHAFT + 0.3, 0.15, 0, -SHAFT - 0.07], [2 * SHAFT + 0.3, 0.15, 0, SHAFT + 0.07], [0.15, 2 * SHAFT, -SHAFT - 0.07, 0], [0.15, 2 * SHAFT, SHAFT + 0.07, 0]]) g.add(M(rbox(w, 0.08, d, 0.02), iron(0.4), { at: [x, 0.04, z], cast: false }));
  // hazard stripe on the open front edge
  const haz = canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#e3b23a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c1b20'; for (let x = -32; x < w; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, h); c.lineTo(x + 32, 0); c.lineTo(x + 16, 0); c.fill(); } }, { repeat: [4, 1] });
  g.add(M(new THREE.PlaneGeometry(2 * SHAFT, 0.3), mapped(haz, 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.085, SHAFT + 0.07], cast: false }));
  // the shaft: timber-lined walls going down, ring beams, two guide timbers
  const lining = mapped(plankTex('#7a5a3e', 21, 6), 0.9);
  lining.map.repeat.set(1, 14); lining.map.wrapS = lining.map.wrapT = THREE.RepeatWrapping;
  lining.side = THREE.DoubleSide;
  const DEEP = 44;
  for (const [x, z, ry] of [[0, -SHAFT, 0], [0, SHAFT, Math.PI], [-SHAFT, 0, Math.PI / 2], [SHAFT, 0, -Math.PI / 2]]) g.add(M(new THREE.PlaneGeometry(2 * SHAFT, DEEP), lining, { at: [x, -DEEP / 2, z], rot: [0, ry, 0], cast: false }));
  for (let i = 1; i < 18; i++) for (const [w, d, x, z] of [[2 * SHAFT, 0.18, 0, -SHAFT + 0.09], [0.18, 2 * SHAFT, -SHAFT + 0.09, 0], [0.18, 2 * SHAFT, SHAFT - 0.09, 0]]) g.add(M(rbox(w, 0.22, d, 0.02), matte('#5a4230', 0.85), { at: [x, -i * 2.4, z], cast: false }));
  for (const x of [-1.13, 1.13]) g.add(M(rbox(0.12, DEEP, 0.2, 0.02), matte('#6a4a30', 0.8), { at: [x, -DEEP / 2 + 0.1, 0], cast: false }));
  for (let i = 1; i < 9; i++) g.add(M(new THREE.SphereGeometry(0.07, 10, 8), glow('#ffcf86', 3.5), { at: [-SHAFT + 0.12, -i * 4.8 + 1.2, -SHAFT + 0.12], cast: false }));

  // ---- the headframe, the cage, the rope ----
  const hf = headframe({ span: 4.6, h: 8.2 });
  g.add(hf);
  const cage = makeCage({ rope: 10 });
  g.add(cage);
  // the second rope runs from the sheave to the winch house drum
  const WH = [-8.6, 0, -4.2];
  const ropeB = (() => { const A = new THREE.Vector3(0, 8.2 + 1.2, -0.95), B = new THREE.Vector3(WH[0] + 0.3, 1.1, WH[2] + 0.4), m = M(cyl(0.022, A.distanceTo(B), 8), steel(0.45)); m.position.addVectors(A, B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m; })();
  g.add(ropeB);
  timed.push((t) => {
    const y = cageY(t);
    cage.position.y = y;
    cage.visible = y > -32;
    setRope(cage, y, hf.userData.top);
    hf.userData.wheel.rotation.z = -y / 0.95;
  });
  g.add(shaftRail());

  // ---- the winch house, lamps and dressing ----
  const wh = winchHouse();
  at(wh, WH[0], 0, WH[2], 0.45);
  g.add(wh);
  timed.push((t) => { wh.userData.fly.rotation.z = -cageY(t) * 0.6; });
  const stack = smoke({ at: [WH[0] - 2.2 * Math.cos(0.45) - 1.0 * Math.sin(0.45), 7.0, WH[2] + 2.2 * Math.sin(0.45) - 1.0 * Math.cos(0.45)], rate: 5, life: 6, rise: 1.2, drift: [0.7, 0.3], size: [0.5, 3.2], color: ['#bdb3bb', '#8f8898'], opacity: 0.32, seed: 3 });
  g.add(stack.g);
  // a store shed at the stair head, right
  const shed = new THREE.Group();
  shed.add(M(rbox(2.4, 2.5, 2.2, 0.03), paint('#5f7a6a', { roughness: 0.5 }), { at: [0, 1.25, 0] }), M(rbox(2.8, 0.14, 2.6, 0.02), paint('#4f5a66'), { at: [0, 2.56, 0], rot: [0.1, 0, 0] }));
  shed.add(M(rbox(0.9, 1.9, 0.06, 0.02), paint('#c4a06a'), { at: [-0.5, 0.95, 1.12] }), M(new THREE.SphereGeometry(0.04, 8, 6), brass(0.2), { at: [-0.15, 0.95, 1.17] }));
  shed.add(M(new THREE.PlaneGeometry(1.2, 0.36), mapped(signTex([{ t: 'STORES' }], { w: 256, h: 80 }), 0.6), { at: [0.5, 2.0, 1.12], cast: false }));
  at(shed, 9.6, 0, 1.2, -0.2);
  g.add(shed);
  // stair head through the wall, right front, with a handrail
  for (const z of [5.2, 6.6]) g.add(M(pipe([[10.6, 0, z], [10.6, 1.0, z], [12.6, 1.0, z]], 0.03, 8, 12), paint('#e3b23a', { roughness: 0.35 })));
  g.add(at(lampPole(4.6, true), 4.6, 0, -2.2, Math.PI), at(lampPole(4.6, true), -4.0, 0, -2.6, 0), at(lampPole(4.6, true), -6.4, 0, 6.2, 0.4), at(lampPole(4.6, true), 6.8, 0, 6.6, Math.PI - 0.3));
  g.add(at(drum('#c44140'), 7.4, 0, -1.2), at(drum('#1981a0'), 8.0, 0, -0.7), at(drum('#f0b83a'), 7.6, 0, -0.1), at(crate(0.7, 4), 8.3, 0, -2.0, 0.3), at(crate(0.5, 5), 8.3, 0.7, -2.0, -0.2));
  g.add(at(crate(0.7, 6), -5.6, 0, -0.8, 0.2), at(crate(0.6, 7), -6.2, 0, -0.2, -0.3), at(drum('#5d6b74'), -6.6, 0, 0.6), at(coil(0.38, 5), 3.2, 0, -2.6), at(coil(0.32, 4, '#b9985a'), -2.8, 0, -2.9));
  // lifebuoys on the parapet, a stretcher, buckets, picks and shovels against the shed, lanterns on a crate
  for (const a of [0.55, -0.7, 2.4]) { const lb = lifebuoy(); lb.position.set(Math.sin(a) * (WALL_R - 0.1), 0.62, Math.cos(a) * (WALL_R - 0.1)); lb.rotation.y = a; g.add(lb); }
  const str = stretcher();
  at(str, -1.4, 0, 6.6, 0.3);
  g.add(str);
  g.add(at(bucket(), 2.6, 0, 2.1), at(bucket('#c44140'), -3.0, 0, 2.2), at(bucket(), -5.5, 0, 4.9));
  const leaners = [pick(), shovel(), pick()];
  leaners.forEach((p, i) => { at(p, 10.6 + i * 0.35, 0, 2.45, -0.2); p.rotation.z = 0.12 - i * 0.08; g.add(p); });
  for (let i = 0; i < 3; i++) { const l = lantern({ lit: i !== 1 }); at(l, 8.1 + i * 0.22, 0.97, -1.85); g.add(l); }
  // blankets for the men who came up first, a water barrel, a telephone box on a post
  g.add(at(blanket(1.6, 0.9, '#6f7488', 2), -4.4, 0, 3.6, 0.3), at(blanket(1.5, 0.85, '#7a6a5a', 3), -5.6, 0, 2.7, -0.4), at(blanket(1.2, 0.8, '#5a6a7a', 4), -3.0, 0, 3.3, 0.8));
  const phone = G(M(cyl(0.06, 1.4, 8), matte('#5b4636', 0.8), { at: [0, 0.7, 0] }), M(rbox(0.36, 0.5, 0.2, 0.03), paint('#2f5d50'), { at: [0, 1.45, 0.08] }), M(cyl(0.035, 0.16, 8), iron(0.4), { at: [0.12, 1.5, 0.2], rot: [0.3, 0, 0] }));
  g.add(at(phone, 2.2, 0, -2.4, 0.2));
  // ground scatter: grit, rope ends and nails on the planks
  const grit = new THREE.IcosahedronGeometry(0.03, 0), rs = rng(17);
  g.add(scatter(grit, matte('#5a5048', 0.95), 900, (i, o) => { const a = rs() * 6.283, d = 2.2 + rs() * 11; o.position.set(Math.cos(a) * d, 0.01, Math.sin(a) * d); o.scale.setScalar(0.5 + rs() * 1.5); o.rotation.set(rs() * 3, rs() * 3, 0); }, { colors: ['#5a5048', '#6e6258', '#4a423c', '#8a7a68'] }));

  // ================= flight 1: the hook =================
  const mA = add('mA', HOODED(MORGAN), { at: [-0.3, 0, 0.18], yaw: 0.85, face: 'stern' });
  const fA = add('fA', HOODED(FRANK), { at: [0.42, 0, -0.42], yaw: -0.1, face: 'stern' });
  for (const r of [mA, fA]) { cage.add(r.actor.g); wearHood(r.actor); }
  const lA = lantern();
  g.add(lA);
  cast.attach(lA, -10, mA.actor.sockets.handR, LANTERN_GRIP);
  mA.at(-10).carry({ hand: 'R', carry: [0.5, -0.6, 0.4] });
  mA.at(-10).lookAt([0.9, 1.5, 2.6], { dur: 2.2 });
  mA.at(2.3).lookAt([0.5, 1.2, 1.5], { dur: 2 });
  fA.at(-10).lookAt([1.0, 1.2, 2.5], { dur: 4 });

  // ================= flight 5: they send for Morgan; he arrives; the doubter; the volunteers =================
  const off = add('police', POLICE, { at: [4.0, 0, 4.4], yaw: 0.25, face: 'stern' });
  const run = add('runner', WORKER3, { at: [4.9, 0, 3.6], yaw: -0.75, face: 'worried' });
  off.at(-10).lookAt([5.4, 1.5, 10], { dur: Infinity });
  off.at(W.sent - 0.3).point([9, 1.4, 6], { hand: 'R', hold: 1.0 }).says(0.9);
  run.at(-10).lookAt(off, { dur: 10 + W.sent + 0.6 });
  run.at(W.sent + 0.3).nod(1);
  run.at(W.sent + 0.75).runTo([13.0, 0, 3.8], { speed: 4.6 });
  // Morgan and Frank walk in from the far side of the deck with the hoods, toward the camera
  const MB = [1.4, 0, 4.4], FB = [2.4, 0, 4.9];
  const mB = add('mB', MORGAN, { at: [6.0, 0, -3.6], yaw: -0.4, face: 'calm' });
  const fB = add('fB', FRANK, { at: [7.0, 0, -3.3], yaw: -0.4, face: 'calm' });
  const hoods = [heldHood(), heldHood(), heldHood(), heldHood()];
  hoods.forEach((h) => g.add(h));
  [[mB, 'R'], [mB, 'L'], [fB, 'R'], [fB, 'L']].forEach(([r, s], i) => { cast.attach(hoods[i], -10, r.actor.sockets['hand' + s], HOOD_GRIP); r.at(-10).carry({ hand: s, carry: HOOD_CARRY }); });
  mB.at(W.arrived - 3.1).walkTo(MB, { speed: 1.75, yaw: -0.45 });
  fB.at(W.arrived - 2.8).walkTo(FB, { speed: 1.75, yaw: -0.3 });
  mB.at(W.arrived - 3).lookAt([4.0, 1.5, 10], { dur: 4.6 });
  fB.at(W.frank - 0.3).lookAt([4.2, 1.6, 10], { dur: 1.6 }).face('smug');
  // the man at the shaft turns, stares, points at the hood
  const dt = add('doubter', DOUBTER, { at: [-0.85, 0, 2.6], yaw: -2.4, face: 'calm' });
  dt.at(-10).lookAt([0, -2, 0], { dur: Infinity });
  dt.at(W.man - 0.25).turnTo(0.95, { dur: 0.45 });
  dt.at(W.man + 0.1).lookAt(mB, { dur: 3.4 }).face('wide');
  mB.at(W.man + 0.2).lookAt([0.4, 1.4, 8], { dur: 3.4 });
  dt.at(W.want - 0.25).point(() => [MB[0] - 0.2, 0.75, MB[2]], { hand: 'L', hold: 1.4 }).says(1.6).face('smug');
  dt.at(W.wearing + 0.1).shakeHead(2);
  // the men brought up first, on blankets: they sit slumped, gasping; a worker kneels with them
  const r1 = add('r1', WORKER, { at: [-4.3, 0, 3.75], yaw: 0.4, face: 'sad' });
  const r2 = add('r2', WORKER2, { at: [-5.55, 0, 2.85], yaw: 0.55, face: 'worried' });
  const hp = add('helper', WORKER3, { at: [-3.35, 0, 2.95], yaw: -0.45, face: 'worried' });
  r1.at(-10).sit({ seat: 0.13, lean: 0.12, feet: 0.75 });
  r2.at(-10).sit({ seat: 0.13, lean: 0.18, feet: 0.8 });
  hp.at(-10).kneel();
  r1.at(-10).lookAt([-2.6, 1.2, 8.5], { dur: Infinity });
  r2.at(-10).lookAt([-4.6, 0.3, 8], { dur: Infinity });
  for (const tt of [W.earlier + 0.2, W.barely - 0.1, W.breathe + 0.2]) r1.at(tt).gasp(0.7);
  r2.at(W.broughtUp - 0.3).gasp(0.9).after(1.4).gasp(0.8);
  hp.at(-10).lookAt(r1, { dur: Infinity });
  hp.at(W.barely - 0.3).reach([-4.15, 0.62, 3.65], { hand: 'R', hold: 1.6 });
  // two volunteers step up when Morgan asks
  const v1 = add('v1', WORKER, { at: [5.6, 0, 2.0], yaw: -0.6, face: 'stern' });
  const v2 = add('v2', WORKER2, { at: [6.3, 0, 2.6], yaw: -0.6, face: 'stern' });
  mB.at(W.now - 0.3).turnTo(0.35, { dur: 0.45 });
  mB.at(W.now - 0.1).lookAt([3.2, 1.5, 5.6], { dur: 2.9 }).says(2.3);
  mB.at(W.volunteers - 0.1).point([0.3, -1.0, 0.5], { hand: 'R', hold: 1.1 });
  v1.at(W.now - 0.3).walkTo([3.45, 0, 5.55], { speed: 1.8, yaw: -0.45 });
  v2.at(W.now).walkTo([4.2, 0, 5.0], { speed: 1.8, yaw: -0.4 });
  v1.at(W.volunteers + 1.2).nod(1);
  v2.at(W.backDown).nod(1);

  // ================= flight 7: the cage comes up with a survivor =================
  const wt = add('watcher', DOUBTER, { at: [-1.95, 0, 0.85], yaw: 1.35, face: 'worried' });
  wt.at(-10).lookAt(() => [0, cageY(36.3) + 1, 0.2], { dur: Infinity });
  wt.at(W.lift + 0.2).lookAt(() => [0.2, cageY(W.lift + 1.4) + 1.0, 0.3], { dur: 1.8 });
  wt.at(W.comeUp + 0.3).gasp(0.9);
  wt.at(W.someone - 0.2).lookAt([0.35, 0.6, 0.3], { dur: 1.6 }).nod(1).face('calm');
  const vC = add('vC', HOODED(WORKER), { at: [-0.45, 0, -0.1], yaw: 0.45, face: 'stern' });
  const sv = add('surv', SURVIVOR, { at: [0.38, 0, 0.18], yaw: -0.35, face: 'sad' });
  for (const r of [vC, sv]) cage.add(r.actor.g);
  wearHood(vC.actor);
  const lC = lantern();
  g.add(lC);
  cast.attach(lC, -10, vC.actor.sockets.handL, LANTERN_GRIP);
  vC.at(-10).carry({ hand: 'L', carry: [0.5, -0.6, 0.4] });
  vC.at(-10).lookAt(sv, { dur: Infinity });
  vC.at(W.comeUp + 0.5).lookAt([2.0, 1.3, 4.0], { dur: 1.5 });
  vC.at(W.survivor - 0.5).reach(() => [0.3, 0.68, 0.12], { hand: 'R', hold: 2.6 });
  sv.at(-10).sit({ seat: 0.12, lean: 0.2, feet: 0.7 });
  sv.at(-10).lookAt([0.6, 0.1, 1.2], { dur: Infinity });
  sv.at(W.someone + 0.1).lookAt([1.8, 1.0, 3.6], { dur: 1.6 }).face('worried');

  // ================= flight 9: the crew, the survivor in a blanket, one more man =================
  const S9 = [-3.0, 0, 3.35];
  const s9 = add('s9', SURVIVOR, { at: S9, yaw: 0.35, face: 'sad' });
  const seat9 = crate(0.45, 31);
  at(seat9, S9[0], 0, S9[2] - 0.15, 0.35);
  g.add(seat9);
  s9.at(-10).sit({ seat: 0.46, lean: 0.1, feet: 0.5 });
  s9.actor.sockets.body.add(shoulderBlanket(0.6, '#6f7488'));
  const mC = add('mC', MORGAN, { at: [-2.1, 0, 3.8], yaw: -0.35, face: 'calm' });
  const fC = add('fC', FRANK, { at: [2.1, 0, 3.3], yaw: -0.15, face: 'calm' });
  const v9 = add('v9', WORKER2, { at: [2.95, 0, 3.75], yaw: -0.3, face: 'calm' });
  const h9 = [heldHood(), heldHood(), heldHood()];
  h9.forEach((h) => g.add(h));
  [[mC, 'L'], [fC, 'R'], [v9, 'L']].forEach(([r, s], i) => { cast.attach(h9[i], -10, r.actor.sockets['hand' + s], HOOD_GRIP); r.at(-10).carry({ hand: s, carry: HOOD_CARRY }); });
  fC.at(-10).lookAt([1.7, 1.6, 9], { dur: Infinity });
  v9.at(-10).lookAt([1.6, 1.6, 9], { dur: Infinity });
  fC.at(W.hoods2 - 0.2).lookAt([0.2, -1, 0.3], { dur: 1.6 });
  v9.at(W.danger - 0.3).nod(1);
  mC.at(-10).lookAt([-2.2, 1.5, 9], { dur: Infinity });
  mC.at(W.man2 - 0.2).reach(() => [S9[0] + 0.22, 0.95, S9[2] + 0.05], { hand: 'R', hold: 3.6 });
  mC.at(W.man2).lookAt(s9, { dur: 2.2 });
  s9.at(-10).lookAt([-2.4, 0.3, 8], { dur: Infinity });
  s9.at(W.gone).lookAt([-2.6, 1.6, 8], { dur: 1.6 }).face('calm');
  s9.at(W.somebody - 0.1).lookAt(mC, { dur: 1.6 }).nod(1);
  mC.at(W.cameBack + 0.3).nod(1).face('happy');
  // in the cage: the other volunteer, hooded, and one more man
  const vD = add('vD', HOODED(WORKER), { at: [-0.45, 0, -0.1], yaw: 0.45, face: 'stern' });
  const om = add('more', WORKER3, { at: [0.38, 0, 0.18], yaw: -0.3, face: 'sad' });
  for (const r of [vD, om]) cage.add(r.actor.g);
  wearHood(vD.actor);
  om.at(-10).sit({ seat: 0.12, lean: 0.12, feet: 0.7 });
  om.at(-10).lookAt([1.2, 1.1, 4.0], { dur: Infinity });
  vD.at(-10).lookAt(om, { dur: Infinity });
  vD.at(W.oneMore - 0.5).reach(() => [0.3, 0.68, 0.12], { hand: 'R', hold: 2 });
  mC.at(W.lift2 + 0.2).lookAt([0, 1.0, 0.4], { dur: 3 });
  fC.at(W.lift2 + 0.1).lookAt([0, 1.0, 0.4], { dur: 3 });

  // ---- effects: footfall dust, steam from the winch, star glints on brass ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' || e.kind === 'run') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#a89a8a', life: 0.55, spread: 0.2, opacity: 0.28, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [0, 8.2 + 1.2, 0], size: 0.9, t0: CUT.s5 + 1.2, every: 4 }, { at: () => [0.95, cageY(W.comeUp) + 2.3, 0.85], size: 0.7, t0: W.comeUp + 0.6 }, { at: [-0.1, 1.06, 2.6], size: 0.5, t0: CUT.s9 + 1.4, every: 3.5 }]);
  g.add(stars.g);
  timed.push((t) => { sea.update(t); stack.update(t); dust.update(t); stars.update(t); });

  // ---- flights (positions in this place's space) ----
  const shots = [
    // ONE flight that rides down with the cage: Morgan's face through the hood window, then round to the tail
    { name: 'deck: Morgan in his hood rides the cage down the shaft', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 12,
      T: [CUT.s1, 1.3, 2.3, CUT.s2],
      pos: [[1.2, 1.6, 3.5], [1.1, 1.5, 2.5], [1.3, 1.35, 1.45], [1.32, 1.2, 1.42]],
      look: [[-0.2, 1.42, 0.25], [-0.25, 1.35, 0.2], [-0.35, 1.0, 0.0], [-0.4, 0.8, -0.1]],
      fov: [36, 40, 46, 48], focus: [3.5, 2.6, 2.1, 2.1], K: 40, band: 0.1, adjust: (t, pos, look) => { const y = cageY(t); pos.y += y; look.y += y; } },
    // ONE flight along the deck: the officer, Morgan and Frank walking in, the doubter, the men on blankets, the volunteers
    { name: 'deck: they send for him; he arrives; the man stares; volunteers', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: SUN, shadow: 16,
      T: [CUT.s5, W.sent + 0.6, W.arrived + 0.6, W.hoods, W.stared, W.wearing, W.broughtUp, W.barely + 0.3, W.now + 0.4, CUT.s6],
      pos: [[4.3, 1.6, 10.0], [4.4, 1.65, 10.2], [3.9, 1.7, 10.4], [2.6, 1.65, 10.6], [1.6, 1.6, 9.6], [1.4, 1.55, 9.3], [-2.3, 1.5, 8.6], [-2.6, 1.45, 8.4], [2.4, 1.65, 11.0], [2.6, 1.65, 11.2]],
      look: [[4.4, 1.05, 4.1], [4.5, 1.0, 3.6], [3.3, 1.05, 2.4], [1.95, 1.1, 4.5], [0.3, 1.1, 3.4], [0.2, 1.1, 3.3], [-4.85, 0.72, 3.3], [-4.9, 0.7, 3.3], [2.55, 1.05, 4.7], [2.6, 1.05, 4.7]],
      fov: [34, 34, 34, 36, 38, 38, 34, 34, 38, 38], focus: [5.9, 6.6, 8.0, 6.1, 6.3, 6.1, 4.8, 4.6, 6.9, 7.1], K: 80, band: 0.05 },
    // ONE low flight at the shaft mouth: the watcher, the cage rising into view with the survivor
    { name: 'deck: the watcher sees the cage come up with a survivor', from: CUT.s7, to: CUT.s8, in: 'whip', dir: -1, mood: SUN, shadow: 10,
      T: [CUT.s7, W.lift, W.comeUp + 0.5, W.survivor, W.someone, CUT.s8],
      pos: [[1.4, 1.3, 5.2], [1.6, 1.15, 4.9], [1.9, 1.05, 4.6], [1.95, 1.0, 4.45], [2.0, 1.0, 4.3], [2.02, 1.0, 4.25]],
      look: [[-1.7, 1.05, 0.9], [-1.3, 0.8, 0.9], [-0.25, 0.85, 0.5], [-0.15, 0.8, 0.45], [-0.25, 0.8, 0.5], [-0.25, 0.8, 0.5]],
      fov: [36, 38, 40, 40, 40, 40], focus: [4.9, 4.4, 3.8, 3.6, 3.6, 3.5], K: 60, band: 0.06 },
    // ONE flight: the crew with their hoods off, across to the survivor in his blanket, then down to the cage
    { name: 'deck: the crew, the survivor in a blanket, one more man', from: CUT.s9, to: CUT.end, in: 'whip', dir: 1, mood: SUN, shadow: 14,
      T: [CUT.s9, W.danger, W.man2 + 0.3, W.cameBack + 0.4, W.lift2 + 0.4, W.oneMore + 0.3, CUT.end],
      pos: [[2.9, 1.65, 9.6], [2.6, 1.65, 9.2], [-1.9, 1.45, 8.2], [-2.05, 1.4, 7.6], [0.6, 1.5, 6.8], [1.0, 1.3, 5.2], [1.05, 1.28, 5.0]],
      look: [[2.5, 1.1, 3.5], [2.4, 1.05, 3.5], [-2.4, 0.98, 3.5], [-2.4, 0.95, 3.45], [0.6, 0.9, 2.9], [-0.05, 0.8, 0.3], [-0.05, 0.8, 0.3]],
      fov: [34, 34, 34, 34, 38, 38, 38], focus: [6.0, 5.6, 4.7, 4.1, 5.6, 4.4, 4.2], K: 70, band: 0.05 },
  ];
  const labels = [
    ['GARRETT & FRANK MORGAN', { at: (t) => { const a = mB.rootAt(t), b = fB.rootAt(t); return [(a.x + b.x) / 2, 2.25, (a.z + b.z) / 2]; }, from: W.frank, to: W.man - 0.1, size: 0.034 }],
  ];

  // which actors each visit shows
  const showFor = (t) => {
    if (t < CUT.s2) return ['mA', 'fA'];
    if (t < CUT.s6) return ['police', 'runner', 'mB', 'fB', 'doubter', 'r1', 'r2', 'helper', 'v1', 'v2'];
    if (t < CUT.s8) return ['watcher', 'vC', 'surv'];
    return ['s9', 'mC', 'fC', 'v9', 'vD', 'more'];
  };
  return {
    g, cast, shots, labels,
    update(t) {
      const on = new Set(showFor(t));
      for (const r of cast.roles) r.actor.g.visible = on.has(r.name);
      hoods.forEach((h) => { h.visible = t >= CUT.s5 - 1 && t < CUT.s6; });
      h9.forEach((h) => { h.visible = t >= CUT.s9 - 1; });
      seat9.visible = t >= CUT.s9 - 1;
      lA.visible = t < CUT.s2;
      lC.visible = between(t, CUT.s7 - 1, CUT.s8);
      for (const f of timed) f(t);
      cast.update(t);
    },
    events: () => cast.events(),
  };
}
