// 050 place: the MID-ATLANTIC, World War Two (CUT.atlantic to CUT.lab). One flight, staged in depth:
//   near   a U-boat's periscope slicing the swell, its wake behind it
//   middle the convoy steaming across: three cargo ships and a corvette; on "sinking" one ship is hit, smokes and lists
//          (no people are shown)
//   far    a dotted line on the sea, the limit of the land planes; a patrol plane flies out from the coast, reaches the
//          line on "couldn't reach them", banks and turns back; on the coast behind it a shipyard with empty slipways
// The camera pushes from the periscope over the convoy and lifts toward the plane and the coast.
// Sea at y = 0. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, at, rbox, cyl, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, propDisc } from '@kit/toy/fx.js';
import { makeSea, wake, bob } from '@kit/toy/water.js';
import { ease } from '@kit/actor';
import { cargoShip, corvette, periscope, toyPlane } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const GREY = { ...sunAt(MOOD.OVERCAST, 40, 38), sunI: 1.5, hazeD: 0.0026, top: '#7c8494', hor: '#b9bcc6' };
const SPEED = 2.6; // the convoy's speed, m/s along +x
const LINE_Z = -112, COAST_Z = -175;

export function buildAtlantic() {
  const g = new THREE.Group(), timed = [];
  const sea = makeSea({ size: 1600, color: '#3a5f6e', seed: 5, swell: 30, ripple: 6, chop: 0.75, patches: 0.12 });
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));

  // ---- the convoy ----
  const ships = [
    { o: cargoShip({ L: 34, hull: '#2a2c34', house: '#d8d0bc', fband: '#c9a23a', seed: 1 }), x0: -20, z: -38, seed: 1 },
    { o: cargoShip({ L: 30, hull: '#3a3530', house: '#cfc6b0', funnel: '#2e2e34', fband: '#b3262a', seed: 2 }), x0: 22, z: -44, seed: 2 },
    { o: cargoShip({ L: 32, hull: '#2c3038', house: '#dcd4c0', fband: '#2f5f9e', seed: 3 }), x0: -2, z: -62, seed: 3, hit: true },
    { o: corvette({ L: 24 }), x0: 40, z: -24, seed: 4 },
  ];
  const HIT = W.sinking - 0.05;
  for (const s of ships) { g.add(s.o); s.o.userData.floats = true; }
  const shipX = (s, t) => s.x0 + SPEED * (t - 6);
  const listK = (t) => ease((t - HIT - 0.3) / 3.2);
  timed.push((t) => {
    for (const s of ships) {
      const b = bob(t, s.seed, 0.8);
      s.o.position.set(shipX(s, t), b.y - (s.hit ? 0.9 * listK(t) : 0), s.z);
      s.o.rotation.set(b.roll + (s.hit ? 0.17 * listK(t) : 0), 0, b.pitch + (s.hit ? -0.03 * listK(t) : 0));
    }
  });
  // smoke from every funnel; the hit ship burns amidships
  for (const s of ships) {
    const st = s.o.userData.stack;
    const sm = smoke({ at: (b) => [shipX(s, b) + st[0], st[1] - (s.hit ? 0.9 * listK(b) : 0), s.z + st[2]], rate: 7, life: 4.5, rise: 1.6, drift: [-3.2, 0.4], size: [1.2, 5], color: ['#4a4650', '#9a98a2'], opacity: 0.45, seed: 30 + s.seed });
    g.add(sm.g); timed.push((t) => sm.update(t));
  }
  const hitShip = ships[2];
  const burn = smoke({ at: (b) => [shipX(hitShip, b) + 4, 3.2 - 0.9 * listK(b), hitShip.z + 1.5], rate: 12, life: 5, rise: 2.4, drift: [-3, 0.6], size: [2, 9], color: ['#26222a', '#6a6670'], opacity: 0.75, seed: 51, from: HIT });
  g.add(burn.g); timed.push((t) => burn.update(t));
  const boom = puffs();
  g.add(boom.g);
  boom.burst(HIT, [shipX(hitShip, HIT) + 4, 1.0, hitShip.z + 4.2], { count: 10, size: 3.2, spread: 3, life: 2.2, rise: 1.4, color: ['#f4f2ee', '#c9ccd2'], opacity: 0.85, seed: 61, flash: 3.5 });
  boom.burst(HIT + 0.05, [shipX(hitShip, HIT) + 4, 0.2, hitShip.z + 4.6], { count: 12, size: 2.2, spread: 2.2, life: 1.6, rise: 4.5, color: '#eef4f6', opacity: 0.8, seed: 62 });
  timed.push((t) => boom.update(t));
  for (const s of ships) {
    const w1 = wake({ path: (b) => [shipX(s, b) + s.o.userData.L * 0.48, 0, s.z], len: 3.4, width: (a, sp) => 1.2 + 0.4 * sp * a, style: 'arms', refSpeed: 2.5, opacity: 0.75, tile: 9 });
    const w2 = wake({ path: (b) => [shipX(s, b) - s.o.userData.L * 0.48, 0, s.z], len: 4, width: [1.6, 5], style: 'churn', refSpeed: 2.5, opacity: 0.7, tile: 7 });
    g.add(w1.g, w2.g); timed.push((t) => { w1.update(t); w2.update(t); });
  }

  // ---- the periscope, near ----
  const scope = periscope();
  g.add(scope);
  const scopeX = (t) => 0.6 + 0.9 * (t - CUT.atlantic);
  timed.push((t) => { const b = bob(t, 9, 0.6); scope.position.set(scopeX(t), -0.3 + b.y * 0.3, 14); scope.rotation.z = b.roll; });
  const sw = wake({ path: (b) => [scopeX(b) + 0.15, 0, 14], len: 3, width: [0.25, 1.4], style: 'arms', refSpeed: 0.6, opacity: 0.9, tile: 3 });
  g.add(sw.g); timed.push((t) => sw.update(t));

  // ---- the range line: red dashes on the sea, a buoy at each end ----
  const dashM = glow('#ff6a5a', 1.6);
  for (let x = -160; x <= 160; x += 9) g.add(M(new THREE.BoxGeometry(5, 0.08, 0.9), dashM, { at: [x, 0.06, LINE_Z + 0.004 * x * x * 0.02], cast: false }));
  for (const x of [-40, 60]) {
    const buoy = new THREE.Group();
    buoy.add(M(cyl(0.9, 1.6, 14, 1.2), paint('#d9342c'), { at: [0, 0.4, 0] }), M(cyl(0.08, 2.4, 6), steel(), { at: [0, 2.2, 0] }), M(new THREE.SphereGeometry(0.3, 10, 8), paint('#f2efe6'), { at: [0, 3.4, 0] }));
    buoy.userData.floats = true;
    at(buoy, x, 0, LINE_Z);
    g.add(buoy);
    timed.push((t) => { const b = bob(t, x, 1); buoy.position.y = b.y; buoy.rotation.z = b.roll * 4; });
  }

  // ---- the coast: low green-grey hills, a shipyard with gantry cranes over empty slipways ----
  const land = new THREE.Group();
  const r = rng(7);
  const hillM = matte('#6f7a66', 0.95), cliffM = matte('#8a8478', 0.95);
  land.add(M(new THREE.BoxGeometry(700, 6, 80), cliffM, { at: [0, 2, -40] }));
  for (let i = 0; i < 16; i++) land.add(M(new THREE.SphereGeometry(30 + r() * 30, 16, 8), hillM, { at: [-340 + i * 45 + r() * 20, 2, -70 - r() * 30], scale: [1.4, 0.35 + r() * 0.25, 1] }));
  const yard = new THREE.Group();
  const shedM = paint('#8a7a6a', { roughness: 0.6 });
  for (let i = 0; i < 4; i++) {
    // an empty slipway: a sloping concrete ramp with keel blocks and nothing on it
    yard.add(M(rbox(9, 0.8, 52, 0.1), matte('#a8a296', 0.9), { at: [i * 16 - 24, 4.4, 24], rot: [0.07, 0, 0] }));
    for (let k = 0; k < 8; k++) yard.add(M(rbox(1.4, 0.8, 1.2, 0.05), matte('#6a5a48', 0.8), { at: [i * 16 - 24, 5.2 - k * 0.37, 2 + k * 6], rot: [0.07, 0, 0] }));
  }
  // two gantry cranes over the slips
  for (const x of [-16, 16]) {
    const gc = new THREE.Group(), cm = paint('#c9a23a', { roughness: 0.4 });
    for (const s of [-1, 1]) for (const z of [0, 40]) gc.add(M(rbox(1.2, 30, 1.2, 0.1), cm, { at: [s * 7, 19, z] }));
    for (const s of [-1, 1]) gc.add(M(rbox(1.4, 1.6, 42, 0.1), cm, { at: [s * 7, 34, 20] }));
    gc.add(M(rbox(16, 1.2, 1.4, 0.1), cm, { at: [0, 34.5, 18] }), M(cyl(0.12, 14, 6), steel(), { at: [0, 27, 18] }), M(rbox(1.6, 1.2, 1.6, 0.1), matte('#3a3a40', 0.6), { at: [0, 20, 18] }));
    at(gc, x, 0, 4);
    yard.add(gc);
  }
  for (let i = 0; i < 3; i++) yard.add(M(rbox(14, 9, 16, 0.2), shedM, { at: [-50 + i * 16, 8.5, -6] }));
  const sign = M(new THREE.PlaneGeometry(22, 5), mapped(signTex(['SHIPYARD', 'NO STEEL'], { w: 512, h: 128, bg: '#efe6d0', fg: '#2a2430' }), 0.7), { at: [-34, 15.2, 2.2], cast: false });
  yard.add(sign);
  yard.position.set(30, 0, -20);
  land.add(yard);
  land.position.set(0, 0, COAST_Z);
  g.add(land);

  // ---- the patrol plane: out from the coast, to the line, a bank and back ----
  const plane = new THREE.Group(), body = toyPlane({ span: 22, body: '#4f5f52', wing: '#5c6c5a', discs: true });
  body.rotation.y = Math.PI / 2; // (its nose to -z of the wrapper; the wrapper's -z is turned along the path)
  plane.add(body);
  const discs = [-0.22, 0.22].map((z) => { const d = propDisc(1.8, '#24262e'); d.g.position.set(0.2 * 22, -0.005 * 22, z * 22); body.add(d.g); return d; });
  plane.userData.floats = true;
  g.add(plane);
  const T0 = 5.6, T1 = W.reach - 0.25, T2 = CUT.lab + 0.4;
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(70, 34, COAST_Z + 20), new THREE.Vector3(40, 30, LINE_Z - 40), new THREE.Vector3(22, 27, LINE_Z - 6),
    new THREE.Vector3(4, 26, LINE_Z - 10), new THREE.Vector3(-4, 28, LINE_Z - 40), new THREE.Vector3(6, 32, COAST_Z + 10),
  ], false, 'centripetal');
  // u along the path: the outward leg to the turn by T1, the turn and the start of the way home by T2
  const uAt = (t) => (t < T1 ? 0.5 * Math.max(0, (t - T0) / (T1 - T0)) : 0.5 + 0.5 * Math.min(1, (t - T1) / (T2 - T1)));
  const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  timed.push((t) => {
    const u = uAt(t), u2 = Math.min(1, u + 0.01);
    path.getPointAt(u, _p); path.getPointAt(u2, _q);
    if (u2 - u < 0.005) { path.getPointAt(u - 0.01, _q); _q.subVectors(_p, _q).add(_p); }
    plane.position.copy(_p);
    _m.lookAt(_q, _p, UP); // (+z of the wrapper points back along the path, so its -z leads)
    plane.quaternion.setFromRotationMatrix(_m);
    const bank = 0.75 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.38) / 0.36)));
    plane.rotateZ(-bank);
    for (const d of discs) d.update(t);
  });

  const shots = [
    { name: 'Atlantic: the periscope, the convoy, the plane that turns back', from: CUT.atlantic, to: CUT.lab, in: 'cut', mood: GREY, shadow: 60, pace: 'push',
      T: [CUT.atlantic, W.uboats + 0.2, W.mid + 0.3, W.reach, CUT.lab],
      pos: [[3.2, 2.0, 22], [3.1, 2.5, 18.5], [2.9, 4.6, 8.5], [2.6, 9.5, -4], [2.5, 10.5, -8]],
      look: [[1.6, 1.4, 13], [1.4, 2.0, 2], [0, 5, -50], [6, 19, -112], [8, 17, -150]],
      fov: [38, 40, 42, 40, 40], focus: [8.5, 30, 45, 120, 150], K: 12, band: 0.05 },
  ];
  const labels = [
    ['WORLD WAR TWO', { at: [0, 16, -45], from: W.ww2, to: W.mid, size: 0.055 }],
    ['U-BOAT', { at: (t) => [scopeX(t) - 0.2, 2.8, 14], from: W.uboats, to: W.mid - 0.2, size: 0.05, icon: 'dot' }],
    ['OUT OF RANGE', { at: [14, 18, LINE_Z], from: W.reach - 0.1, to: W.steel - 0.15, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['STEEL SHORT', { at: [10, 40, COAST_Z - 10], from: W.steel, to: CUT.lab - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
void canvasTex;
