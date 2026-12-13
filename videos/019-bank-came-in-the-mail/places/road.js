// 019 v2 place: the LAST ROAD into Vernal, in a saturated Ricks day (MOOD.R_DAY). A dirt road climbing an orange
// sandstone canyon at 10 per cent, junipers and sage, a telegraph line. Two takes, one continuous visit, reached by the
// video's one hard cut (CUT.road):
//   road  (CUT.road)   wide down the canyon to the U.S. MAIL truck grinding uphill ("road", "truck"), a swoop down to
//                      its drive chain as it snaps in a burst of sparks ("snapped ... chain")
//   crash (CUT.crash)  flies on: the driver hauls on the brake and it fails ("brakes failed"); the truck rolls back,
//                      turns over ("over") and catches fire ("fire"); round to the driver up the road, dazed, stars
//                      round his head ("the driver was fine"); past him to the burning wreck and the bricks in the road
//                      ("most of the bricks were lost")
// Everything is a pure function of t: the truck's pose comes from truckPose(t) and is applied to a ghost rig to find
// where the crates and the fire are at any time.
// Local space: the road runs along x (uphill toward +x), its centre line at z = 0, y = G * x; the drop is on +z.
import * as THREE from 'three';
import { paint, matte, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, G as GRP, at, rbox, cyl, rng, tufts, pebbles, poleLine, tree } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { fire, smoke, puffs, sparks, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeMailTruck, TRUCK, CRATE, DRIVER, sageBrush, signPost, dirtTex, clamp01, smooth, lerp, PRESSED } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.R_DAY, 38, 30);
const G = 0.1; // the grade
const roadY = (x) => G * x;
const PITCH = Math.atan(G);
// the ground: flat across the road, a cut bank rising on -z, the drop falling away on +z
export function ground(x, z) {
  const y0 = roadY(x);
  if (z < -2.6) return y0 + Math.min(14, (-z - 2.6) * 0.55 + Math.max(0, -z - 9) * 0.9);
  if (z > 2.6) return y0 - Math.min(1.6, (z - 2.6) * 0.42) - Math.max(0, z - 6.4) * 0.06;
  return y0;
}

// ---- the truck's motion ----
export const SNAP_T = W.snapped; // the chain breaks, the truck stops
export const PULL_T = W.brakes - 0.25; // the driver grabs the brake lever as the take opens and hauls it on "brakes"
const ROLL_T = W.failed + 0.12; // it starts to roll back
export const TIP_T = W.turned - 0.02; // it goes over the edge
export const LAND_T = W.over + 0.36; // it lands on its side (a sound is placed here)
export const FIRE_T = W.caught;
const OUT_T = W.snapped + 0.4; // the driver is out on the road (the camera is on the chain)
const roadT = () => W.backwards; // (where he watches the truck from)
const leverK = (t) => 0.62 * clamp01((t - PULL_T - 0.3) / 0.35); // the hand brake's lever angle
const X0 = -13; // where the truck is when the flight starts
function climbX(t) {
  const T = SNAP_T - CUT.road, u = clamp01((t - CUT.road) / T);
  return X0 + -X0 * (u * (2 - u * 0.85)) / 1.15; // grinding uphill, slowing as the chain goes
}
const ROLL_A = 3.4;
function rollX(t) { const s = Math.max(0, t - ROLL_T); return -0.5 * ROLL_A * s * s; }
export function truckPose(t) {
  let x = t < SNAP_T ? climbX(t) : 0, z = 0, yaw = 0, tip = 0, drop = 0, pitch = PITCH;
  if (t >= ROLL_T) {
    const tt = Math.min(t, TIP_T + 0.25);
    x = rollX(tt);
    const v = smooth((tt - (W.backwards - 0.05)) / (TIP_T - W.backwards + 0.15));
    yaw = -0.42 * v; // the rear swings in toward the cut bank
    z = -0.7 * v;
  }
  if (t >= TIP_T) {
    const s = t - TIP_T, D = LAND_T - TIP_T;
    const k = s < D ? (s / D) ** 2 : 1 + 0.05 * Math.sin((s - D) * 16) * Math.exp(-(s - D) * 6);
    tip = -1.42 * k; // over onto its left side, against the bank: wheels and chassis toward us
    drop = 0;
  }
  return { x, y: roadY(x) - drop, z, yaw, tip, pitch };
}
// a rig: R (position, yaw) > P (pitch) > V (pivot on the -z tyres, tip) > body
function rig() {
  const R = new THREE.Group(), P = new THREE.Group(), V = new THREE.Group(), B = new THREE.Group();
  R.add(P); P.add(V); V.add(B);
  V.position.z = -(TRUCK.TRACK + 0.08); // the pivot: the left (-z) tyres
  B.position.z = TRUCK.TRACK + 0.08;
  return { R, P, V, B };
}
function pose(r, t) {
  const p = truckPose(t);
  r.R.position.set(p.x, p.y, p.z);
  r.R.rotation.set(0, p.yaw, 0);
  r.P.rotation.set(0, 0, p.pitch);
  r.V.rotation.set(p.tip, 0, 0);
  return p;
}

function sandstoneTex(seed = 1) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    const bands = ['#c9875e', '#b8744f', '#d79a6a', '#a8684a', '#c98e64', '#e0a878'];
    let y = 0;
    while (y < h) { const bh = 14 + r() * 40; c.fillStyle = bands[Math.floor(r() * bands.length)]; c.fillRect(0, y, w, bh); y += bh; }
    for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '90,50,30' : '250,220,180'},${0.05 + r() * 0.08})`; c.fillRect(r() * w, r() * h, 2 + r() * 10, 1 + r() * 3); }
  }, { repeat: [3, 1] });
}

export function buildRoad() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ---- terrain and road ----
  const geo = new THREE.PlaneGeometry(200, 90, 200, 90);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();
  g.add(M(geo, mapped(dirtTex(9, [60, 28], '#b8956e', false), 0.95), { cast: false }));
  const rg = new THREE.PlaneGeometry(200, 5.2, 100, 1);
  rg.rotateX(-Math.PI / 2);
  const rp = rg.attributes.position;
  for (let i = 0; i < rp.count; i++) rp.setY(i, roadY(rp.getX(i)) + 0.02);
  rg.computeVertexNormals();
  g.add(M(rg, mapped(dirtTex(4, [40, 1], '#a98c68', true), 0.95), { cast: false }));
  // the cut bank: sandstone ledges stepping up on -z, boulders, junipers, sage, and the far canyon wall
  const ss = mapped(sandstoneTex(3), 0.9);
  const r = rng(12);
  for (let i = 0; i < 26; i++) {
    const x = -46 + i * 4 + r() * 2, z = -5 - r() * 3, w = 3 + r() * 4, h = 1.2 + r() * 2.2;
    g.add(M(rbox(w, h, 2.4 + r() * 2, 0.25), ss, { at: [x, ground(x, z) + h / 2 - 0.3, z], rot: [0, (r() - 0.5) * 0.3, 0] }));
  }
  for (let i = 0; i < 12; i++) {
    const x = -50 + i * 9 + r() * 3, z = -16 - r() * 4, w = 8 + r() * 6, h = 8 + r() * 8;
    g.add(M(rbox(w, h, 5, 0.6), ss, { at: [x, ground(x, z) + h / 2 - 2, z], rot: [0, (r() - 0.5) * 0.2, 0], cast: false }));
  }
  const far = mapped(sandstoneTex(7), 0.9);
  far.map.repeat.set(12, 1);
  g.add(M(rbox(260, 40, 10, 2), far, { at: [0, 4, -60], cast: false }));
  g.add(M(rbox(260, 18, 10, 2), far, { at: [0, -12, 60], cast: false }));
  const boulder = new THREE.DodecahedronGeometry(0.6, 0);
  for (let i = 0; i < 40; i++) {
    const x = -40 + r() * 70, z = (r() < 0.6 ? -3.0 - r() * 6 : 3.2 + r() * 6), s = 0.4 + r() * 1.1;
    if (z > 2 && x > -9 && x < 2) continue; // keep the crash ground clear
    g.add(M(boulder, matte(['#b8744f', '#c9875e', '#9a6a4a'][i % 3], 0.95, { flatShading: true }), { at: [x, ground(x, z) + s * 0.3, z], rot: [r() * 3, r() * 3, r() * 3], scale: [s, s * 0.7, s] }));
  }
  for (let i = 0; i < 22; i++) {
    const x = -45 + r() * 80, z = r() < 0.5 ? -4 - r() * 10 : 5 + r() * 10;
    if (z > 2 && x > -10 && x < 14) continue; // the crash ground and the camera's path
    const tr = tree(2.4 + r() * 2.4, i + 3, ['#4f6a3a', '#5d7a44', '#3f5a32']);
    g.add(at(tr, x, ground(x, z), z));
  }
  g.add(sageBrush([-60, -14, 60, -3], 700, 4, (x, z) => ground(x, z)), sageBrush([-60, 3, 60, 22], 700, 6, (x, z) => ((x > -10 && x < 3 && z < 7) || (x > -2 && x < 14 && z > 4 && z < 15) ? false : ground(x, z))));
  g.add(pebbles([-30, -2.4, 20, 2.4], 1500, 5, ['#8a7058', '#9a8066', '#6f5a4a', '#b09478']));
  const poleM = matte('#5a4638', 0.9);
  for (let x = -44; x <= 44; x += 11) { const y = ground(x, -3.5), arm = M(rbox(0.09, 0.09, 1.3, 0.01), poleM, { at: [x, y + 6.0, -3.5] }); arm.userData.floats = true; g.add(M(cyl(0.09, 6.5, 8, 0.06), poleM, { at: [x, y + 3.25, -3.5] }), arm); } // (the cross-arm is nailed to the pole's top)
  const sign = signPost(['VERNAL'], { w: 1.4, h: 0.45, post: 1.7, color: '#efe6d0' });
  at(sign, 9, ground(9, -3.2), -3.2, 0.2);
  g.add(sign);
  for (let i = 0; i < 6; i++) { const x = 6 + i * 3; g.add(M(rbox(0.12, 1.0, 0.12, 0.02), matte('#7a5a3c', 0.85), { at: [x, ground(x, 2.8) + 0.4, 2.8] })); }

  // ---- the truck, its ghost for working out where things are, the crates that fly ----
  const truck = makeMailTruck({ color: '#d8342a', seed: 9 });
  const live = rig();
  live.B.add(truck);
  g.add(live.R);
  const ghost = rig();
  ghost.B.add(new THREE.Object3D());
  const gp = new THREE.Group(); // ghost parent (stands in for g at the origin)
  gp.add(ghost.R);
  const localAt = (t, v) => { pose(ghost, t); ghost.R.updateMatrixWorld(true); return v.clone().applyMatrix4(ghost.B.matrixWorld); };
  // crates that come off: the top layer on the downhill (+z) side and the middle row's top
  const flying = truck.userData.load.filter((c) => c.l === 1 && (c.i <= 1 || c.j === 2)); // the top layer at the back and along our side
  const r2 = rng(31);
  const SPILL_T = TIP_T + 0.18;
  const flights = flying.map((c, n) => {
    truck.remove(c.g);
    c.g.userData.floats = true; // (thrown through the air; at rest on the road after)
    g.add(c.g);
    const start = localAt(SPILL_T, c.local.clone().add(new THREE.Vector3(0, CRATE[1] / 2, 0)));
    const lx = start.x - 1.2 - r2() * 3.2, lz = 0.4 + r2() * 2.6; // thrown out of the back onto the road as it goes over
    const end = new THREE.Vector3(lx, ground(lx, lz) + CRATE[1] / 2, lz);
    return { c, ry: c.g.rotation.y, start, end, dur: 0.42 + r2() * 0.25, spin: [(r2() - 0.5) * 5, (r2() - 0.5) * 4, (r2() - 0.5) * 5], rest: [0, r2() * 3, (r2() - 0.5) * 0.4], burst: n % 3 === 0 };
  });
  // loose bricks thrown from the crates that burst
  const BR = 36, brickIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.1, 0.14), paint(PRESSED, { roughness: 0.35 }), BR);
  brickIM.castShadow = true;
  brickIM.frustumCulled = false;
  g.add(brickIM);
  const bursts = flights.filter((f) => f.burst);
  const bricks = Array.from({ length: BR }, (_, i) => {
    const f = bursts[i % bursts.length], a = r2() * 6.283, d = 0.4 + r2() * 1.8;
    const ex = f.end.x + Math.cos(a) * d, ez = f.end.z + Math.abs(Math.sin(a)) * d;
    const bx = ex + Math.cos(a) * 0.35, bz = ez + Math.abs(Math.sin(a)) * 0.35; // (one small bounce on, the same way: no new random draws)
    return { f, end: new THREE.Vector3(ex, ground(ex, ez) + 0.05, ez), end2: new THREE.Vector3(bx, ground(bx, bz) + 0.05, bz), rot: [r2() * 3, r2() * 3, r2() * 3], t0: SPILL_T + f.dur, dur: 0.3 + r2() * 0.3 };
  });
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

  // ---- the driver: in a carrier that follows his seat until the truck stops, then stays put ----
  const carrier = new THREE.Group();
  g.add(carrier);
  const seat = new THREE.Vector3(...truck.userData.seat).add(new THREE.Vector3(0.1, 0, 0)); // (forward on the cushion: the shins clear the seat box)
  const seatAt = (t) => localAt(Math.min(t, SNAP_T), seat);
  const C0 = seatAt(SNAP_T); // the carrier's resting place
  const drv = makeStickman(DRIVER);
  carrier.add(drv.g);
  const driver = cast.add('driver', drv, { at: [0, 0, 0], yaw: Math.PI / 2, face: 'calm' });
  const local = (x, y, z) => [x - C0.x, y - C0.y, z - C0.z];
  const leverMid = localAt(SNAP_T, new THREE.Vector3(0.72, 1.45, 0.86));
  driver.at(-10).sit({ seat: 0.45 });
  driver.at(-10).reach([0.3, 0.74, 0.12], { hand: 'R', hold: OUT_T + 9.95 });
  driver.at(-10).reach([0.3, 0.74, -0.08], { hand: 'L', hold: OUT_T + 9.95 });
  driver.at(-10).lookAt([3, 1.0, 0]).face('calm');
  driver.at(SNAP_T).face('shock');
  // while the camera is down at the chain he is out on the road by the hand brake (it is outside the cab, on the right)
  const OUT = local(0.78, roadY(0.78) + 0.02, 1.3), BACK = local(1.75, roadY(1.75) + 0.02, 2.15); // (the road's surface is 2 cm over roadY)
  driver.at(OUT_T).stand({ at: OUT, yaw: Math.PI / 2 });
  driver.at(OUT_T).lookAt(local(leverMid.x, leverMid.y, leverMid.z), { dur: Infinity }).face('worried');
  // (his hand rides the lever's grip as he hauls it back; it does nothing)
  const leverAt = (t) => { const r = leverK(t), q = localAt(SNAP_T, new THREE.Vector3(0.72 - 0.42 * Math.sin(r), 0.95 + 0.42 * Math.cos(r), 0.92)); return local(q.x, q.y, q.z); };
  driver.at(PULL_T).reach(leverAt, { hand: 'L', hold: 0.85, in: 0.25 }).face('shock');
  driver.at(W.failed - 0.12).lookAt(local(4.7, roadY(4.7) + 1.5, 2.1), { dur: 0.6 }); // (to the lens: it does nothing)
  // it rolls away from him; he backs off, turns to us, and as it goes over he falls flat on his back
  driver.at(ROLL_T + 0.25).walkTo(BACK, { speed: 2.0, yaw: 0.15 });
  driver.at(ROLL_T + 0.3).lookAt(() => { const q = localAt(Math.min(roadT(), TIP_T), new THREE.Vector3(-0.8, 1.2, 0)); return local(q.x, q.y, q.z); }, { dur: Infinity });
  driver.at(W.over - 0.05).face('shock').gag('alert', { dur: 0.6 });
  driver.at(W.over + 0.08).fall({ back: true, dur: 0.45 });
  driver.at(W.fine2 - 0.12).face('happy').gag('stars', { dur: 1.5 });
  driver.at(W.most2 + 0.1).face('sad');
  const LIE = new THREE.Vector3(1.75, roadY(1.75) + 0.3, 1.35); // (where he lies, across the road, head toward -z)

  // ---- effects: exhaust, the snap, the lever, the landing, the fire ----
  const dust = puffs(), sp = sparks();
  g.add(dust.g, sp.g);
  const sprocketW = localAt(SNAP_T, new THREE.Vector3(...truck.userData.chainMid));
  sp.burst(SNAP_T, sprocketW.toArray(), { count: 22, speed: 4.5, life: 0.5, streak: 0.05, dir: [-0.3, 0.6, 1], cone: 0.6, seed: 2 });
  sp.burst(SNAP_T + 0.06, sprocketW.toArray(), { count: 10, speed: 3, life: 0.4, streak: 0.04, dir: [0, 0.4, 1], cone: 0.8, seed: 5 });
  dust.burst(SNAP_T + 0.05, [sprocketW.x, roadY(sprocketW.x) + 0.1, sprocketW.z], { count: 5, size: 0.4, color: '#c9b598', life: 0.8, spread: 0.6, opacity: 0.45, seed: 4 });
  // wheels kick dust as it climbs and as it rolls back
  for (let k = 0; k < 24; k++) { const tt = CUT.road + k * 0.13; if (tt < SNAP_T - 0.1) { const x = climbX(tt) - 1.6; dust.burst(tt, [x, roadY(x) + 0.1, 1.0], { count: 2, size: 0.5, color: '#c9b598', life: 0.9, spread: 0.4, opacity: 0.3, seed: 10 + k }); } }
  for (let k = 0; k < 10; k++) { const tt = ROLL_T + 0.3 + k * 0.1; if (tt < TIP_T) { const q = localAt(tt, new THREE.Vector3(-1.6, 0.1, 1.0)); dust.burst(tt, q.toArray(), { count: 3, size: 0.6, color: '#c9b598', life: 1.0, spread: 0.5, opacity: 0.4, seed: 40 + k }); } }
  const landC = localAt(LAND_T, new THREE.Vector3(0, 0.3, 0));
  dust.burst(LAND_T, [landC.x, ground(landC.x, landC.z) + 0.3, landC.z + 0.6], { count: 14, size: 1.4, color: '#c9b598', life: 1.6, spread: 2.2, opacity: 0.6, seed: 77 });
  for (const f of flights) dust.burst(SPILL_T + f.dur, f.end.toArray(), { count: 4, size: 0.5, color: '#c9b598', life: 0.8, spread: 0.5, opacity: 0.45, seed: Math.round(f.end.x * 13) });
  for (const e of cast.events()) if (e.kind === 'step' || e.kind === 'run') { const w = new THREE.Vector3(...e.pos).add(C0); dust.burst(e.t, [w.x, w.y + 0.04, w.z], { count: 3, size: 0.25, color: '#c9b598', life: 0.5, spread: 0.2, opacity: 0.35, seed: Math.round(e.t * 100) }); }
  const exhaust = smoke({ at: (b) => localAt(Math.min(b, SNAP_T), new THREE.Vector3(-0.3, 0.45, -0.7)).toArray(), rate: 10, life: 1.8, rise: 0.5, drift: [-0.6, 0.2], size: [0.15, 1.0], color: ['#6a6670', '#a9a4ac'], opacity: 0.45, from: CUT.road - 1, to: SNAP_T, seed: 6 });
  const engine = localAt(FIRE_T, new THREE.Vector3(1.9, 1.0, 0));
  const bed = localAt(FIRE_T, new THREE.Vector3(-1.2, 1.4, 0));
  const flame1 = fire({ at: engine.toArray(), size: 1.3, from: FIRE_T, drift: [0.4, -0.7], rise: 1.1, smokeSize: [0.5, 2.0], seed: 3 });
  const flame2 = fire({ at: bed.toArray(), size: 1.7, from: FIRE_T + 0.22, drift: [0.4, -0.7], rise: 1.2, smokeSize: [0.5, 2.0], seed: 8 });
  const flame3 = fire({ at: [bed.x - 1.0, bed.y - 0.2, bed.z + 0.3], size: 1.0, from: FIRE_T + 0.5, drift: [0.4, -0.7], rise: 0.8, seed: 11, smoke: false });
  g.add(exhaust.g, flame1.g, flame2.g, flame3.g);
  const flicker = new THREE.PointLight('#ff8a3a', 0, 14, 2);
  flicker.position.copy(engine).add(new THREE.Vector3(0, 0.8, 1));
  g.add(flicker);
  const stars = glint([{ at: () => localAt(W.truck, new THREE.Vector3(2.65, 1.1, 0.5)).toArray(), size: 0.5, t0: W.truck - 0.1 }]);
  g.add(stars.g);
  const lever = truck.userData.lever;

  timed.push((t) => {
    const pz = pose(live, t);
    truck.userData.roll(t < SNAP_T ? climbX(t) - X0 : rollX(t) - X0);
    truck.userData.snap(t >= SNAP_T);
    // the brake lever comes back as he hauls on it, and does nothing
    lever.rotation.z = leverK(t);
    const s = seatAt(t);
    carrier.position.copy(t < SNAP_T ? s : C0);
    live.R.updateMatrixWorld(true);
    // flying crates: ride the truck until the spill, then arc out and tumble to rest
    for (const f of flights) {
      if (t < SPILL_T) {
        pose(ghost, t);
        ghost.R.updateMatrixWorld(true);
        _m.makeRotationY(f.ry).setPosition(f.c.local);
        _m.premultiply(ghost.B.matrixWorld).decompose(f.c.g.position, f.c.g.quaternion, _s);
      } else {
        const u = clamp01((t - SPILL_T) / f.dur), arc = Math.sin(Math.PI * u);
        f.c.g.position.lerpVectors(f.start, f.end, u);
        f.c.g.position.y += 1.2 * arc - CRATE[1] / 2;
        f.c.g.rotation.set(f.rest[0] * u + f.spin[0] * arc, f.ry + f.rest[1] * u + f.spin[1] * arc, f.rest[2] * u + f.spin[2] * arc);
      }
    }
    for (let i = 0; i < BR; i++) {
      const b = bricks[i], u = (t - b.t0) / b.dur;
      if (u < 0) { brickIM.setMatrixAt(i, ZERO); continue; }
      const k = clamp01(u), v = clamp01((u - 1) / 0.6); // (v: the bounce after it lands, 0.6 of its flight time)
      if (u <= 1) { _p.lerpVectors(b.f.end, b.end, k); _p.y += 0.7 * k * (1 - k) * 2; } else { _p.lerpVectors(b.end, b.end2, v); _p.y += 0.16 * 4 * v * (1 - v); }
      _q.setFromEuler(_e.set(b.rot[0] * (k + 0.4 * v), b.rot[1], b.rot[2] * (k + 0.4 * v)));
      brickIM.setMatrixAt(i, _m.compose(_p, _q, _s.set(1, 1, 1)));
    }
    brickIM.instanceMatrix.needsUpdate = true;
    flicker.intensity = t < FIRE_T ? 0 : (6 + 2.5 * Math.sin(t * 23) + 1.5 * Math.sin(t * 37)) * clamp01((t - FIRE_T) / 0.4);
    dust.update(t); sp.update(t); exhaust.update(t); flame1.update(t); flame2.update(t); flame3.update(t); stars.update(t);
  });

  // ---- the takes ----
  const CH = sprocketW;
  const shots = [
    // THE CHAIN: wide down the canyon onto the climbing truck ("road", "truck"), then a swoop down beside it to the
    // drive chain as it snaps ("snapped") and hangs loose ("chain")
    { name: 'road: on the last road in, a truck of bricks snapped its drive chain', from: CUT.road, to: CUT.crash, in: 'cut', mood: SUN, shadow: 26,
      T: [CUT.road, W.road + 0.1, W.truck + 0.1, W.snapped + 0.1, W.chain + 0.05, CUT.crash],
      pos: [[16.5, 4.6, 9.5], [13.2, 3.4, 7.8], [8.6, 2.0, 5.6], [CH.x + 1.7, CH.y + 0.25, CH.z + 2.7], [CH.x + 1.45, CH.y + 0.2, CH.z + 2.35], [CH.x + 1.42, CH.y + 0.2, CH.z + 2.3]],
      look: [[-7, 0.2, 0], [-7.5, 0.4, 0.4], [-3.0, 1.1, 0.4], [CH.x - 0.1, CH.y + 0.05, CH.z], [CH.x - 0.1, CH.y, CH.z], [CH.x - 0.1, CH.y, CH.z]],
      fov: [50, 46, 42, 40, 40, 40], focus: [25, 22, 12, 3.2, 2.8, 2.75], K: [20, 25, 40, 90, 100, 100], band: 0.05, pace: 'push', drift: 0.04 },
    // THE CRASH: up to the driver hauling on the useless brake ("brakes failed"), back and up as the truck rolls
    // ("rolled backwards") and turns over ("over"), onto the fire ("fire"); round to the dazed driver ("driver ...
    // fine"), and past him to the wreck and the bricks in the road ("lost")
    { name: 'road: the brakes failed; it rolled backwards, turned over and caught fire; the driver was fine; most bricks lost', from: CUT.crash, to: CUT.coming, in: 'fly', w: 0.35, mood: SUN, shadow: 26,
      T: [CUT.crash, W.failed + 0.1, W.backwards + 0.2, W.over + 0.2, W.fire + 0.15, W.fine2 + 0.05, W.lost + 0.05, CUT.coming],
      pos: [[CH.x + 2.6, CH.y + 0.6, CH.z + 3.5], [4.8, 1.5, 2.3], [6.6, 2.7, 7.6], [5.0, 2.6, 8.4], [3.3, 2.2, 7.6], [LIE.x + 4.6, LIE.y + 1.7, LIE.z + 1.1], [-1.0, 1.8, 3.9], [-1.1, 1.8, 3.8]],
      look: [[0.2, 1.1, 0.9], [0.8, 1.35, 1.25], [-3.0, 0.9, 0.0], [-5.8, 0.6, -0.3], [-6.3, 0.8, -0.4], [LIE.x, LIE.y + 0.1, LIE.z], [-6.6, 0.5, -0.5], [-6.6, 0.5, -0.5]],
      fov: [50, 46, 46, 46, 44, 42, 44, 44], focus: [3.4, 4.1, 11, 13, 12, 4.9, 6.6, 6.5], K: [60, 70, 40, 40, 40, 70, 50, 50], band: 0.05, pace: 'push', drift: 0.04 },
  ];
  return {
    g, cast, shots,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
    events: () => cast.events(),
  };
}
