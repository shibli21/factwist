// 024 place: THE TYNE MOUTH, a granite pier with a lighthouse at its end, the North Sea beyond (+z).
//   flight 3 (CUT.s3)  the first trials, 1894 to 1895: Turbinia with one screw churns past slowly; on the pier the
//                      officer laughs at Parsons and his stopwatch
//   flight 7 (CUT.s7)  later: a turbine destroyer lies alongside; the officer and Parsons on the pier; her hull turns
//                      to x-ray and shows the turbines inside
// The pier runs along x with its top at y = 3, its sea face at z = 3.5. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, crate, drum, lampPole, forestHill, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, glint } from '@kit/toy/fx.js';
import { xrayMat } from '@kit/toy/labels.js';
import { makeSea, wake, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeTurbinia, makeDestroyer, makeRowboat, makeBuoy, T_L, D_L } from '../ships.js';
import { turbineUnit } from '../machines.js';
import { PARSONS, OFFICER, MECH2, rider, stopwatch, WATCH_GRIP, telescope, SCOPE_GRIP } from '../crew.js';
import timing from '../timing.json';
import { rt } from '../retime.js';

const { W, CUT } = timing;
const NORTH = { ...MOOD.GOLDEN, hazeD: 0.0035, sat: 1.1, sunI: 3.2, envI: 0.8, top: '#8ea0c0', hor: '#d9d3d6', exposure: 0.9 };
const SUN = sunAt(NORTH, 24, 30);
const SUN7 = sunAt(NORTH, 40, 22);
const PY = 3, PZ = 3.5; // pier top, pier sea face
const BOAT_Z = 24;
const tX = (t) => -40 + 3.6 * (t - CUT.s3); // the slow first boat
const DX = 32, DZ = 7.6; // the destroyer alongside

// granite blocks
function graniteTex(seed, repeat) {
  const r = rng(seed);
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#7d7a76'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 6; y++) for (let x = -1; x < 6; x++) {
      const v = 140 + r() * 40;
      c.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
      c.fillRect((x + (y % 2) * 0.5) * 96 + 3, y * 44 + 3, 90, 38);
    }
  }, { repeat });
}
function lobsterPot(seed) {
  const g = new THREE.Group(), wood = matte('#8a6a44', 0.85), net = matte('#3a4a52', 0.8);
  g.add(M(rbox(0.7, 0.06, 0.45, 0.01), wood, { at: [0, 0.03, 0] }));
  for (const x of [-0.28, 0, 0.28]) g.add(M(new THREE.TorusGeometry(0.22, 0.015, 6, 16, Math.PI), wood, { at: [x, 0.05, 0], rot: [0, Math.PI / 2, 0] }));
  g.add(M(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 16, 1, true, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#3a4a52', roughness: 0.9, wireframe: true }), { at: [0, 0.05, 0] }));
  g.rotation.y = seed;
  void net;
  return g;
}

export function buildTyne() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ================= sea, pier, lighthouse, headland =================
  const sea = makeSea({ size: 1200, color: '#1f6f7c', seed: 7, swell: 36, ripple: 4.2, chop: 1.0 });
  sea.mesh.position.z = 300;
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const gran = mapped(graniteTex(2, [30, 1]), 0.9);
  g.add(M(rbox(140, PY + 2, 7, 0.1), gran, { at: [-50, PY / 2 - 1, 0] }));
  g.add(M(new THREE.PlaneGeometry(140, 7), mapped(graniteTex(5, [40, 2]), 0.85), { at: [-50, PY + 0.005, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(rbox(140, 1.2, 1.0, 0.08), mapped(graniteTex(3, [30, 0.3]), 0.9), { at: [-50, PY + 0.6, -3.0] })); // parapet on the river side
  // the lighthouse at the pier head
  const lh = new THREE.Group();
  lh.add(M(cyl(4.8, PY + 1.5, 40), gran, { at: [0, (PY + 1.5) / 2 - 1, 0] }));
  lh.add(M(lathe([[2.6, 0], [2.2, 10], [1.9, 16], [0, 16]], 32), paint('#ece6d8', { roughness: 0.4 }), { at: [0, PY, 0] }));
  lh.add(M(new THREE.TorusGeometry(2.25, 0.12, 8, 32), paint('#b23a2e'), { at: [0, PY + 9.5, 0], rot: [Math.PI / 2, 0, 0] }));
  lh.add(M(cyl(2.3, 0.25, 32), paint('#2a2a32'), { at: [0, PY + 16, 0] }), M(cyl(1.4, 2.2, 16), glow('#ffe9b0', 1.4), { at: [0, PY + 17.2, 0] }), M(new THREE.ConeGeometry(1.7, 1.6, 16), paint('#b23a2e'), { at: [0, PY + 19.1, 0] }));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; lh.add(M(cyl(0.05, 2.2, 6), brass(0.25), { at: [Math.cos(a) * 1.45, PY + 17.2, Math.sin(a) * 1.45] })); }
  lh.add(M(new THREE.TorusGeometry(2.3, 0.05, 6, 32), steel(0.3), { at: [0, PY + 16.9, 0], rot: [Math.PI / 2, 0, 0] }));
  lh.add(M(rbox(1.0, 1.9, 0.2, 0.05), paint('#2f5d50'), { at: [0, PY + 0.95, 2.45] }));
  at(lh, 24, 0, 0);
  g.add(lh);
  // the headland with the priory ruins, the far shore
  const head = forestHill({ w: 420, h: 40, d: 140, trees: 2600, seed: 12, size: 1.5, base: '#5c7448' });
  at(head, -210, -3, -260);
  g.add(head);
  const ruin = new THREE.Group(), stone = matte('#b8ab94', 0.9);
  for (let i = 0; i < 5; i++) {
    ruin.add(M(rbox(2, 14 - i * 1.2, 2, 0.1), stone, { at: [i * 7, 7 - i * 0.6, 0] }));
    if (i < 4) ruin.add(M(new THREE.TorusGeometry(2.6, 0.7, 8, 16, Math.PI), stone, { at: [i * 7 + 3.5, 11 - i * 1.2, 0] }));
  }
  ruin.add(M(rbox(30, 5, 2, 0.1), stone, { at: [14, 2.5, -6] }));
  at(ruin, -190, 34, -220, 0.3);
  g.add(ruin);
  const south = forestHill({ w: 600, h: 18, d: 90, trees: 1800, seed: 13, size: 1.6, base: '#5c7448' });
  at(south, 120, -3, -260);
  g.add(south);

  // ================= pier dressing =================
  const bollard = () => G(M(lathe([[0.22, 0], [0.2, 0.4], [0.28, 0.5], [0.26, 0.6], [0, 0.62]], 18), iron(0.4)));
  for (const x of [-60, -52, -44, -36, -28, -20, -12, 10, 16]) g.add(at(bollard(), x, PY, PZ - 0.5));
  for (const x of [-34, -14, 12]) { const l = lampPole(4.2, false); at(l, x, PY, -2.2, Math.PI / 2); g.add(l); }
  const rope = (x, z) => g.add(M(new THREE.TorusGeometry(0.34, 0.1, 8, 20), matte('#c9b28a', 0.9), { at: [x, PY + 0.09, z], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.7] }));
  rope(-3.5, 1.6); rope(7.6, 2.2); rope(-22, 2.0);
  for (let i = 0; i < 5; i++) g.add(at(lobsterPot(i), -8.5 + (i % 3) * 0.75, PY + (i > 2 ? 0.28 : 0), -1.6 + Math.floor(i / 3) * 0.5));
  g.add(at(crate(0.7, 21), 5.4, PY, -1.6, 0.3), at(crate(0.55, 22), 5.5, PY + 0.7, -1.6, -0.2), at(drum('#c44140'), 6.6, PY, -2.0), at(drum('#1981a0'), -11.6, PY, -2.0));
  const bench = G(M(rbox(1.8, 0.08, 0.45, 0.02), matte('#7a5a3a', 0.8), { at: [0, 0.45, 0] }), M(rbox(1.8, 0.4, 0.06, 0.02), matte('#7a5a3a', 0.8), { at: [0, 0.75, -0.2] }));
  for (const x of [-0.8, 0.8]) bench.add(M(rbox(0.08, 0.45, 0.45, 0.02), iron(0.4), { at: [x, 0.22, 0] }));
  at(bench, -6, PY, -2.2);
  g.add(bench);
  const buoyPost = G(M(cyl(0.06, 1.6, 8), paint('#e9e1cc'), { at: [0, 0.8, 0] }), M(new THREE.TorusGeometry(0.3, 0.08, 10, 24), matte('#d9342c', 0.6), { at: [0, 1.2, 0.08] }));
  at(buoyPost, -12, PY, 2.9);
  g.add(buoyPost);
  const sg = M(new THREE.PlaneGeometry(2.6, 0.9), new THREE.MeshStandardMaterial({ map: signTex(['TYNE PIER'], { w: 512, h: 176, bg: '#2f5d50', fg: '#f6c35a', border: '#f6c35a' }), roughness: 0.5 }), { at: [-9, PY + 1.25, -2.48], cast: false });
  g.add(sg);
  // a small hand crane
  const hc = G(M(cyl(0.18, 2.6, 12), paint('#2f5d50'), { at: [0, 1.3, 0] }), M(cyl(0.08, 3.4, 8), paint('#2f5d50'), { at: [0.9, 2.6, 0], rot: [0, 0, -1.0] }), M(cyl(0.015, 1.4, 4), iron(0.5), { at: [2.25, 2.7, 0] }));
  at(hc, -18, PY, -1.0, -0.4);
  g.add(hc);
  // boats in the water off the pier, a buoy
  const craft = [];
  [[-14, 8.5, 0.3, '#2b5a8a'], [-20, 9.4, -0.2, '#b23a2e'], [-48, 9, 0.5, '#2f8f58']].forEach(([x, z, ry, c]) => { const b = makeRowboat(c); at(b, x, 0, z, ry); g.add(b); craft.push(b); });
  for (const [x, z, c] of [[36, 30, '#d9342c'], [-30, 40, '#2f8f58'], [60, 60, '#d9342c']]) { const b = makeBuoy(c); at(b, x, 0, z); g.add(b); craft.push(b); }
  timed.push((t) => craft.forEach((o, i) => { const b = bob(t, 20 + i, 1.2); o.position.y = b.y; o.rotation.x = b.roll; o.rotation.z = b.pitch; }));

  // ================= the first Turbinia: one shaft, all spin and froth =================
  const turb = makeTurbinia({ shafts: 1 });
  g.add(turb);
  const crew = rider(turb, { costume: { kind: 'suit', jacket: '#3a3a44', tie: '#1d1c22' }, hat: 'cap', hatOpt: { color: '#2a2a32' }, hairColor: '#4a3020', moustache: true }, [turb.userData.conn[0] + 0.4, turb.userData.conn[1] - 0.55, 0], Math.PI / 2, 0.55);
  timed.push((t) => {
    turb.visible = t < CUT.s4 + 0.5;
    const b = bob(t, 3, 1.3);
    turb.position.set(tX(t), b.y - 0.15, BOAT_Z);
    turb.rotation.set(b.roll * 1.5, 0, b.pitch * 1.5 - 0.02 + 0.01 * Math.sin(t * 9)); // shaking, stern down
    crew.pose(t, { face: 'worried', head: [0.4, 0, 0] });
  });
  const stern = (b) => [tX(b) - T_L / 2 + 0.6, 0, BOAT_Z];
  const churn = wake({ path: stern, len: 3.6, width: [1.6, 5.5], style: 'churn', refSpeed: 2.5, opacity: 1, tile: 5 });
  const arms = wake({ path: (b) => [tX(b) + T_L / 2 - 0.6, 0, BOAT_Z], len: 3, width: (a, s) => 1.3 + 0.3 * s * a, style: 'arms', refSpeed: 5, opacity: 0.6 });
  const boil = smoke({ at: (b) => [tX(b) - T_L / 2 - 0.4, 0.2, BOAT_Z], rate: 34, life: 1.3, rise: 1.6, drift: [-1.4, 0], size: [0.5, 2.6], color: ['#ffffff', '#e2ecef'], opacity: 0.6, soft: true, spread: 0.8, seed: 9 });
  const fsm = smoke({ at: (b) => [tX(b) + turb.userData.funnelTop[0], turb.userData.funnelTop[1], BOAT_Z], rate: 14, life: 3.2, rise: 1.5, drift: [0.4, -0.6], size: [0.7, 4.0], color: ['#3a3640', '#8a8692'], opacity: 0.55, seed: 10 });
  for (const f of [churn, arms, boil, fsm]) { g.add(f.g); timed.push((t) => { f.g.visible = t < CUT.s4 + 0.5; if (f.g.visible) f.update(t); }); }

  // ================= the destroyer alongside (flight 7) =================
  const dest = makeDestroyer({ seed: 5 });
  at(dest, DX, 0, DZ, Math.PI); // bow toward -x, her port side to the sea (+z)
  g.add(dest);
  const dHull = dest.userData.hull;
  dHull.material = dHull.material.clone();
  dHull.material.alphaHash = true;
  const turtle = dest.userData.turtle;
  turtle.material = turtle.material.clone();
  turtle.material.alphaHash = true;
  const xr = new THREE.Mesh(dHull.geometry, xrayMat('#59d8ff', { gain: 2.4, fill: 0.14 }));
  xr.renderOrder = 6;
  dest.add(xr);
  const insides = new THREE.Group(), gold = xrayMat('#ffd27a', { gain: 1.6, fill: 0.12 });
  [12, 16, 20].forEach((x, i) => {
    const u = turbineUnit({ len: 2.2, R: 0.5 + i * 0.05 });
    u.position.set(x, 0.9, 0);
    insides.add(u);
    const ux = turbineUnit({ len: 2.25, R: 0.53 + i * 0.05 });
    ux.traverse((o) => { if (o.isMesh) { o.material = gold; o.castShadow = false; } });
    ux.position.set(x, 0.9, 0);
    insides.add(ux);
  });
  dest.add(insides);
  for (const f of dest.userData.flags) timed.push((t) => f.userData.update(t));
  const dsm = dest.userData.funnelTops.map((p, i) => smoke({ at: [DX - p[0], p[1], DZ], rate: 3, life: 4, rise: 1.2, drift: [0.6, 0.2], size: [0.6, 3.0], color: ['#6a6670', '#a8a4ae'], opacity: 0.25, seed: 70 + i }));
  dsm.forEach((s) => g.add(s.g));
  const XR = W.bought - 0.1;
  timed.push((t) => {
    const on = t >= CUT.s7 - 0.5;
    dest.visible = on;
    if (!on) return;
    const b = bob(t, 8, 0.35);
    dest.position.y = b.y;
    dest.rotation.x = b.roll;
    const k = Math.min(1, Math.max(0, (t - XR) / 0.45)), e = k * k * (3 - 2 * k);
    dHull.material.opacity = turtle.material.opacity = 1 - 0.85 * e; // alphaHash: dithered see-through in the opaque pass (a transparent physical material hung the renderer here)
    xr.visible = e > 0;
    xr.material.uniforms.uOpacity.value = e;
    gold.uniforms.uOpacity.value = e;
    insides.visible = e > 0;
    dsm.forEach((s) => s.update(t));
  });

  // ================= people =================
  const officer = add('officer', OFFICER, { at: [2.05, PY, 2.3], yaw: -0.25, face: 'smug' });
  const parsons = add('parsons', PARSONS, { at: [0.9, PY, 2.1], yaw: 0.2, face: 'calm' });
  const watch = stopwatch(), scope = telescope();
  g.add(watch, scope);
  cast.attach(watch, -10, parsons.actor.sockets.handR, WATCH_GRIP);
  cast.attach(scope, -10, officer.actor.sockets.handL, SCOPE_GRIP);
  const boatAt = (t) => [tX(t) + 2, 1.5, BOAT_Z];
  // flight 3: Parsons times the run, the officer watches, laughs, points, turns to him, shrugs
  parsons.at(CUT.s3 - 1).carry({ hand: 'R', carry: [0.3, 0.05, 0.42] }).lookAt(boatAt, { dur: 6.2 });
  parsons.at(W.short - 0.2).lookAt(() => parsons.actor.sockets.handR, { dur: 1.6 }).face('worried');
  parsons.at(W.laughed).lookAt([3.4, 4.5, 8], { dur: 2.6 }).face('worried'); // toward him, face still to us
  officer.at(CUT.s3 - 1).carry({ hand: 'L', carry: [-0.36, -0.5, 0.3] }).lookAt(boatAt, { dur: 6.3 });
  officer.at(W.laughed - 0.15).laugh(1.2);
  officer.at(W.spinning - 0.3).point(boatAt, { hand: 'R', hold: 1.0 }).lookAt([2.6, 4.6, 10], { dur: 0.9 });
  officer.at(W.allThat).says(W.speed2 + 0.3 - W.allThat);
  officer.at(W.mrParsons).lookAt([0.2, 4.5, 7], { dur: 1.4 }).face('smug');
  officer.at(W.wheres - 0.1).shrug(0.9);
  parsons.at(W.speed2 + 0.1).face('sad');
  // flight 7: later. They stand by the destroyer: the officer shrugs, Parsons is pleased
  const DOCK = { o: [-3.4, PY, 2.4], p: [-4.6, PY, 2.2] };
  const o7 = add('officer7', OFFICER, { at: DOCK.o, yaw: -0.3, face: 'deadpan' });
  const p7 = add('parsons7', PARSONS, { at: DOCK.p, yaw: 0.35, face: 'smug' });
  o7.at(CUT.s7).lookAt([DX - 10, 4, DZ], { dur: 2.4 });
  p7.at(CUT.s7).lookAt([DX - 10, 4, DZ], { dur: 2.0 });
  o7.at(W.couldnt - 0.1).lookAt([-2.5, 4.6, 9.6], { dur: 1.2 }).shrug(1.0).face('deadpan');
  p7.at(W.catchHim).lookAt([-1.6, 4.5, 8], { dur: 1.0 }).face('happy');
  p7.at(W.bought - 0.2).lookAt([16, 2, DZ], { dur: 2 }).face('smug').nod(2);
  o7.at(W.bought).lookAt([16, 2, DZ], { dur: 2 }).face('wide');
  const sailor = add('hand', MECH2, { at: [-9, PY, -1.0], yaw: 0.2, face: 'calm' });
  sailor.at(CUT.s7).lookAt([DX, 3, DZ], { dur: 9 });

  // ================= effects =================
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.2, color: '#a8a296', life: 0.5, spread: 0.18, opacity: 0.25, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [24, PY + 17.2, 1.5], size: 1.2, t0: rt(19.6), every: 2.2 }, { at: [17, 2.2, DZ - 3.3], size: 0.6, t0: W.bought + 0.3 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  const shots = [
    { name: 'tyne: the first trials; all that spin and froth, too slow; the officer laughs at Parsons', from: CUT.s3, to: CUT.s4, in: 'whip', dir: -1, mood: SUN, shadow: 20,
      T: [CUT.s3, W.spun, W.short, rt(22.3), W.naval, W.mrParsons, CUT.s4],
      pos: [[tX(CUT.s3) - 26, 2.4, BOAT_Z + 9], [tX(W.spun) - 21, 2.0, BOAT_Z + 6.5], [tX(W.short) - 6, 7.5, BOAT_Z + 20], [-5, 6.4, 22], [3.0, 5.0, 13.4], [2.0, 4.75, 11.0], [1.6, 4.6, 10.3]],
      look: [[tX(CUT.s3) - 6, 1.0, BOAT_Z], [tX(W.spun) - 13, 0.8, BOAT_Z], [tX(W.short) + 2, 1.0, BOAT_Z], [0, 3.6, 2.3], [1.5, 4.0, 2.3], [1.45, 3.95, 2.25], [1.45, 3.95, 2.2]],
      fov: [32, 30, 34, 33, 32, 31, 31], focus: [21, 10, 26, 20, 11.2, 8.8, 8.1], K: [70, 80, 60, 70, 90, 90, 90], band: 0.035 },
    { name: 'tyne: the navy ordered turbine destroyers; it could not catch him, so it bought his engine', from: CUT.s7, to: CUT.end, in: 'flash', mood: SUN7, shadow: 22,
      T: [CUT.s7, W.order, rt(54.95), W.couldnt, W.catchHim + 0.3, W.hisEngine, CUT.end],
      pos: [[62, 4.4, 28], [30, 4.6, 26], [8, 7.5, 20], [-2.4, 4.7, 10.6], [-2.0, 4.75, 11.0], [5, 6.8, 27], [8, 7, 28.5]],
      look: [[44, 3.2, DZ], [14, 3.0, DZ], [-2, 3.8, 3.5], [-4.0, 3.95, 2.3], [-3.7, 3.95, 2.3], [16, 1.6, DZ], [17, 1.4, DZ]],
      fov: [34, 34, 32, 31, 31, 34, 34], focus: [24, 22, 13, 8.4, 8.8, 19, 19], K: [60, 60, 70, 90, 90, 70, 70], band: 0.035 },
  ];
  const labels = [
    ['FIRST TRIALS', { at: (t) => [tX(t) - 7, 5.4, BOAT_Z], from: W.firstTried, to: W.spun - 0.2, size: 0.052, rim: '#f6c35a' }],
    ['TOO SLOW', { at: (t) => [tX(t) + 2, 5.6, BOAT_Z], from: W.short, to: W.naval - 0.2, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['TURBINE DESTROYERS', { at: [9, 8, DZ], from: W.order, to: W.couldnt - 0.2, size: 0.05, icon: 'tick' }],
    ['PARSONS TURBINES', { at: [16, 4.2, DZ], from: W.hisEngine - 0.25, to: CUT.end, size: 0.05, rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const late = t >= CUT.s7 - 0.5;
      const show = { officer: !late, parsons: !late, officer7: late, parsons7: late, hand: late };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
void D_L; void glow; void steel;
