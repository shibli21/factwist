// 052 place: the CONCRETE BARGE YARD (CUT.s3): where Hadley's idea came from.
// A concrete barge on a slipway, bow to the lake: its bow half is cast, its stern half is still in timber forms with
// the rebar cage standing out of them, and two workers on the staging beside it pour and tamp the concrete. A mixer
// turns, a derrick hangs over the forms. Hadley walks up the yard beside it toward us carrying his model boat, stops,
// and on "float the road" points out over the lake (to the right of the frame, past the quay).
//   near   sacks and a barrow at the sides, then Hadley arriving
//   middle the barge and its forms (left), the workers on the staging
//   far    the lake beyond the slipway, the far shore
// Space: the yard at y = 0; the lake at y = -0.8 for z < -14 and for x > 8 (z < 6). The camera looks toward -z.
import * as THREE from 'three';
import { paint, matte, mapped, iron, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, plankTex, pebbles, tufts, signTex, crate, drum, forestHill, tree } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { HADLEY, POURERS, concreteBarge, modelBoat, concrete } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = { ...sunAt(MOOD.GOLDEN, 25, 34), top: '#7f9cc8', hor: '#dcd6d0', gnd: '#8a8076', hazeD: 0.0035, sat: 1.1 };
const WATER = -0.8;
const SL = -2.2; // the slipway's middle x; the barge lies along z on it
const fwd = (yaw, d) => [Math.sin(yaw) * d, Math.cos(yaw) * d];

function dirtTex(seed) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#9a8a70'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) { const k = r(); c.fillStyle = k > 0.5 ? `rgba(255,245,225,${0.04 + r() * 0.06})` : `rgba(60,48,36,${0.05 + r() * 0.08})`; c.beginPath(); c.ellipse(r() * w, r() * h, 2 + r() * 16, 2 + r() * 9, r() * 3, 0, 6.283); c.fill(); }
    for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(140,140,140,${0.1 + r() * 0.12})`; c.beginPath(); c.ellipse(r() * w, r() * h, 20 + r() * 40, 10 + r() * 20, r() * 3, 0, 6.283); c.fill(); } // cement spills
  }, { repeat: [1, 1] });
}

export function buildYard() {
  const g = new THREE.Group(), timed = [];

  // ---- ground, quay walls, lake ----
  const dt = dirtTex(3); dt.repeat.set(6, 12);
  g.add(M(new THREE.PlaneGeometry(60, 120), mapped(dt, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [-22, 0, 46], cast: false }));
  const dt2 = dirtTex(4); dt2.repeat.set(6, 5);
  g.add(M(new THREE.PlaneGeometry(60, 50), mapped(dt2, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [38, 0.002, 31], cast: false }));
  const sea = makeSea({ size: 900, color: '#2a6e7a', swell: 80, ripple: 9, chop: 0.2, rough: 0.28, patches: 0.04 });
  sea.mesh.position.set(0, WATER, 0);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const wallM = concrete(61, [6, 1], '#a39e94', 0.8);
  g.add(M(new THREE.BoxGeometry(40, 3, 1), wallM, { at: [-31, -1.5, -14.5] }), M(new THREE.BoxGeometry(1, 3, 21), wallM, { at: [8.5, -1.5, -4] }), M(new THREE.BoxGeometry(60, 3, 1), wallM, { at: [38, -1.5, 6.5] }));
  for (let z = -12; z < 6; z += 4.5) g.add(M(cyl(0.18, 0.5, 10), iron(0.4), { at: [7.6, 0.25, z] }));
  // the slipway: a concrete ramp with two rails and sleepers, running down into the water
  const slopeA = Math.atan2(2.4, 26);
  const ramp = new THREE.Group();
  ramp.position.set(SL, 0, -14);
  ramp.rotation.x = slopeA;
  g.add(ramp);
  ramp.add(M(new THREE.BoxGeometry(8, 0.4, 26), concrete(62, [2, 4], '#9a968c', 0.8), { at: [0, -0.2, -13] }));
  for (const x of [-1.6, 1.6]) ramp.add(M(new THREE.BoxGeometry(0.16, 0.14, 26), steel(0.3), { at: [x, 0.07, -13] }));
  for (let z = -1; z > -26; z -= 1.2) ramp.add(M(rbox(4.2, 0.1, 0.3, 0.02), mapped(plankTex('#6a4a30', 9, 1), 0.8), { at: [0, 0.03, z] }));
  g.add(M(new THREE.BoxGeometry(8, 0.4, 20), concrete(63, [2, 3], '#9a968c', 0.8), { at: [SL, -0.19, -4] })); // the slipway head on land
  for (const x of [-1.6, 1.6]) g.add(M(new THREE.BoxGeometry(0.16, 0.14, 20), steel(0.3), { at: [SL + x, 0.07, -4] }));

  // ---- the barge on its cradle, bow to the lake; its stern half still in timber forms ----
  const barge = concreteBarge({ L: 16, Wd: 5, H: 3.2, seed: 5, base: '#a7abae' });
  barge.rotation.y = Math.PI / 2; // (bow, its +x, toward -z)
  barge.position.set(SL, 0.75, -6);
  g.add(barge);
  for (const z of [-12, -8, -4, 0]) g.add(M(rbox(4.6, 0.75, 0.5, 0.03), mapped(plankTex('#7a5a3e', 30 + z, 2), 0.85), { at: [SL, 0.375, z] }));
  // shores (struts) leaning on its far side
  for (const z of [-5, -1.5, 1.5]) g.add(M(rbox(0.16, 3.2, 0.16, 0.02), mapped(plankTex('#8a6a48', 40 + z, 1), 0.85), { at: [SL - 3.4, 1.4, z], rot: [0, 0, -0.45] }));
  // the forms round the stern half: boards, posts; the rebar cage standing out; wet concrete inside
  const form = mapped(plankTex('#b08a58', 51, 8, [2, 1]), 0.8);
  const FZ0 = -13.2, FZ1 = -6.8, FW = 5.6, FH = 4.4, FC = (FZ0 + FZ1) / 2, FL = FZ1 - FZ0;
  for (const s of [-1, 1]) {
    g.add(M(new THREE.BoxGeometry(0.14, FH, FL), form, { at: [SL + s * (FW / 2), FH / 2, FC] }));
    for (let z = FZ0 + 0.4; z < FZ1; z += 1.3) g.add(M(rbox(0.2, FH + 0.3, 0.2, 0.02), mapped(plankTex('#7a5a3e', 70 + Math.round(z * 10), 1), 0.85), { at: [SL + s * (FW / 2 + 0.17), (FH + 0.3) / 2, z] }));
  }
  g.add(M(new THREE.BoxGeometry(FW + 0.3, FH, 0.14), form, { at: [SL, FH / 2, FZ1 + 0.07] }), M(new THREE.BoxGeometry(FW + 0.3, FH, 0.14), form, { at: [SL, FH / 2, FZ0 - 0.07] }));
  const wet = M(new THREE.BoxGeometry(FW - 0.2, 1, FL - 0.1), new THREE.MeshPhysicalMaterial({ color: '#8f8d88', roughness: 0.25, clearcoat: 0.6 }), { cast: false });
  g.add(wet);
  timed.push((t) => { const h = FH - 0.9 + 0.25 * ease((t - W.barges) / 4); wet.scale.y = h - 2; wet.position.set(SL, 2 + (h - 2) / 2, FC); });
  const rust = matte('#8a4a2a', 0.65);
  for (let z = FZ0 + 0.25; z < FZ1; z += 0.45) for (const x of [-FW / 2 + 0.35, FW / 2 - 0.35]) g.add(M(cyl(0.025, 1.6, 5), rust, { at: [SL + x, FH + 0.3, z] }));
  for (const y of [FH, FH + 0.55, FH + 1.0]) for (const x of [-FW / 2 + 0.35, FW / 2 - 0.35]) g.add(M(cyl(0.022, FL - 0.4, 5).rotateX(Math.PI / 2), rust, { at: [SL + x, y, FC] }));
  // the staging along the forms' near side, where the workers stand, and its ladder
  const STX = SL + FW / 2 + 0.9, ST = 3.1; // the staging's middle x and its top
  g.add(M(rbox(1.7, 0.12, FL + 1.6, 0.02), mapped(plankTex('#a8804e', 81, 3, [1, 6]), 0.8), { at: [STX, ST, FC] }));
  for (let z = FZ0 - 0.6; z <= FZ1 + 0.8; z += 1.9) for (const dx of [-0.55, 0.55]) g.add(M(cyl(0.06, ST, 8), steel(0.35), { at: [STX + dx, ST / 2, z] }));
  g.add(M(cyl(0.035, FL + 1.6, 6).rotateX(Math.PI / 2), steel(0.35), { at: [STX + 0.6, ST + 1.0, FC] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.035, 2.6, 6), matte('#9a7a52'), { at: [STX + 1.1, 1.2, FZ1 + 0.3 + s * 0.22], rot: [0, 0, -0.35] }));

  // ---- the mixer: a drum on a frame that turns ----
  const mixer = new THREE.Group();
  at(mixer, 6.6, 0, -9.5, -0.9);
  g.add(mixer);
  for (const s of [-1, 1]) mixer.add(M(rbox(0.12, 1.4, 0.12, 0.02), paint('#c44140'), { at: [s * 0.7, 0.7, 0] }));
  mixer.add(M(rbox(1.7, 0.1, 1.0, 0.02), paint('#c44140'), { at: [0, 0.05, 0] }));
  for (const s of [-1, 1]) mixer.add(M(cyl(0.3, 0.12, 14).rotateZ(Math.PI / 2), matte('#1c1a1e', 0.8), { at: [s * 0.95, 0.3, 0.4] }));
  const drumG = new THREE.Group();
  drumG.position.set(0, 1.45, 0);
  drumG.rotation.z = 0.5;
  mixer.add(drumG);
  const spinG = new THREE.Group();
  drumG.add(spinG);
  spinG.add(M(new THREE.LatheGeometry([[0.2, -0.65], [0.55, -0.35], [0.6, 0], [0.55, 0.35], [0.28, 0.62]].map(([x, y]) => new THREE.Vector2(x, y)), 18), paint('#e0b23a', { side: THREE.DoubleSide }), {}));
  for (let k = 0; k < 6; k++) spinG.add(M(new THREE.BoxGeometry(0.04, 0.9, 0.08), paint('#c49a2a'), { at: [Math.sin(k) * 0.6, 0, Math.cos(k) * 0.6], rot: [0, k, 0] }));
  mixer.add(M(rbox(0.5, 0.4, 0.4, 0.04), paint('#3a5a3a'), { at: [0, 1.2, -0.45] }));
  timed.push((t) => { spinG.rotation.y = t * 2.2; });
  const exhaust = smoke({ at: [6.9, 1.9, -9.9], rate: 4, life: 2.4, rise: 0.8, drift: [0.2, 0.05], size: [0.2, 0.9], color: ['#d8d2d6', '#a9a3af'], opacity: 0.35, seed: 4 });
  g.add(exhaust.g);
  timed.push((t) => exhaust.update(t));

  // ---- dressing: barrows, sacks of cement, rebar bundles, timber, a shed and its sign, drums, crates, a derrick ----
  const barrow = () => G(M(new THREE.CylinderGeometry(0.4, 0.25, 0.4, 4, 1, true).rotateY(Math.PI / 4), paint('#5a7a8a', { side: THREE.DoubleSide }), { at: [0, 0.55, 0], scale: [1.4, 1, 1] }), M(cyl(0.2, 0.08, 14).rotateX(Math.PI / 2), matte('#1c1a1e'), { at: [0.7, 0.2, 0] }), M(cyl(0.025, 1.6, 6).rotateZ(Math.PI / 2 + 0.2), matte('#8a6a48'), { at: [-0.2, 0.55, 0.22] }), M(cyl(0.025, 1.6, 6).rotateZ(Math.PI / 2 + 0.2), matte('#8a6a48'), { at: [-0.2, 0.55, -0.22] }));
  g.add(at(barrow(), 2.9, 0, -4.0, 2.4), at(barrow(), 6.6, 0, 4.4, 0.6));
  const sack = (seed) => M(rbox(0.6, 0.22, 0.4, 0.1), matte(seed % 2 ? '#d8ccb0' : '#cfc1a2', 0.95), {});
  const sacks = new THREE.Group();
  for (let i = 0; i < 9; i++) sacks.add(at(sack(i), (i % 3) * 0.62 - 0.6, 0.11 + Math.floor(i / 3) * 0.22, (i % 2) * 0.05, (i % 3) * 0.1));
  g.add(at(sacks, 2.2, 0, 5.0, 0.3));
  const timber = new THREE.Group();
  for (let k = 0; k < 4; k++) for (let j = 0; j < 4 - k; j++) timber.add(M(rbox(3.6, 0.22, 0.22, 0.02), mapped(plankTex('#9a7a52', 90 + k * 4 + j, 1), 0.85), { at: [0, 0.11 + k * 0.22, j * 0.24 + k * 0.12] }));
  g.add(at(timber, 5.4, 0, -10.5, 1.4));
  const bars = new THREE.Group();
  for (let k = 0; k < 14; k++) bars.add(M(cyl(0.018, 5, 5).rotateZ(Math.PI / 2), rust, { at: [0, 0.06 + (k % 3) * 0.04, (k - 7) * 0.035] }));
  g.add(at(bars, 6.8, 0, 1.2, 1.4));
  g.add(at(drum('#2f5a7a'), 6.4, 0, -1.2), at(drum('#c44140'), 6.9, 0, -0.6), at(crate(0.8, 3), 6.6, 0, -3.4, 0.3), at(crate(0.6, 4), 5.8, 0, 6.8));
  const shed = G(M(rbox(5, 3, 4, 0.05), mapped(plankTex('#7a6a5a', 101, 12, [2, 1]), 0.85), { at: [0, 1.5, 0] }), M(new THREE.BoxGeometry(5.6, 0.2, 4.6), paint('#4a4a56'), { at: [0, 3.1, 0], rot: [0, 0, 0.12] }), M(new THREE.PlaneGeometry(0.9, 0.8), glow('#ffd99a', 0.9), { at: [-1.2, 1.7, 2.01], cast: false }));
  shed.add(M(new THREE.PlaneGeometry(4.2, 0.9), mapped(signTex(['CONCRETE SHIP CO.'], { w: 640, h: 136 }), 0.6), { at: [0, 2.55, 2.02], cast: false }));
  g.add(at(shed, 3.4, 0, -12.0));
  // the derrick beside the forms: a mast, a jib over them, a hook on a rope
  const der = new THREE.Group();
  at(der, SL - 4.6, 0, 3.5);
  g.add(der);
  der.add(M(cyl(0.18, 10, 10), mapped(plankTex('#6a4a30', 111, 1), 0.85), { at: [0, 5, 0] }));
  der.add(M(cyl(0.12, 6.4, 8), mapped(plankTex('#7a5a3e', 112, 1), 0.85), { at: [2.3, 6.4, -1.0], rot: [0.4, 0, -1.05] }));
  der.add(M(cyl(0.02, 3.4, 4), matte('#2a2228'), { at: [4.6, 6.2, -2.0] }), M(new THREE.TorusGeometry(0.15, 0.04, 6, 12, Math.PI * 1.4), iron(0.4), { at: [4.6, 4.45, -2.0] }));
  g.add(pebbles([-14, -13, 7.5, 14], 900, 5, ['#8a8478', '#7a7468', '#9a9488', '#6a645c']), tufts([-14, 9, 7.5, 16], 500, 2));
  // far: the far shore, a tug on the lake
  g.add(at(forestHill({ w: 500, h: 30, d: 80, trees: 4000, seed: 12, size: 1.3, base: '#3a5a3a' }), 20, WATER - 4, -210));
  g.add(at(forestHill({ w: 300, h: 24, d: 70, trees: 2500, seed: 13, size: 1.2, base: '#3a5a3a' }), 220, WATER - 4, -60));
  for (const [x, z, h] of [[-11, 12, 8], [-14, -6, 9]]) g.add(at(tree(h, x + z + 40), x, 0, z));
  const tug = G(M(rbox(6, 1.4, 2.2, 0.4), paint('#2a2830'), { at: [0, 0.4, 0] }), M(rbox(2.4, 1.6, 1.8, 0.1), paint('#e9e1cf'), { at: [-0.5, 1.8, 0] }), M(cyl(0.3, 1.6, 12), paint('#c44140'), { at: [0.3, 3.2, 0] }));
  g.add(tug);
  const tugX = (t) => 30 - t * 0.6;
  timed.push((t) => { const b = bob(t, 6, 1); tug.position.set(tugX(t), WATER + b.y, -55); tug.rotation.set(b.roll, Math.PI + 0.1, b.pitch); });
  const tugSmoke = smoke({ at: (t) => [tugX(t) - 0.3, WATER + 4.2, -55], rate: 3, life: 4, rise: 1, drift: [0.6, 0.1], size: [0.5, 2.4], color: ['#d8d2d6', '#a9a3af'], opacity: 0.35, seed: 8 });
  g.add(tugSmoke.g);
  timed.push((t) => tugSmoke.update(t));

  // ---- the workers on the staging: one pours a bucket into the forms, one tamps with a rod ----
  const onStaging = (x, z) => Math.abs(x - STX) < 0.85 && z > FZ0 - 0.8 && z < FZ1 + 0.8;
  const cast = makeCast(g, { ground: (x, z) => (onStaging(x, z) ? ST + 0.06 : 0) });
  const w1 = cast.add('pourer', makeStickman(POURERS[0]), { at: [STX - 0.35, ST + 0.06, FZ1 - 0.4], yaw: -Math.PI / 2 + 0.55, face: 'calm' });
  // a second worker down in the yard by the barrow, his shovel in hand, watches Hadley go by
  const w2 = cast.add('digger', makeStickman(POURERS[1]), { at: [2.5, 0, -4.4], yaw: 0.7, face: 'calm' });
  const bucket = G(M(cyl(0.16, 0.3, 14, 0.12), steel(0.35), { at: [0, -0.15, 0] }), M(new THREE.CircleGeometry(0.15, 14), matte('#8f8d88'), { at: [0, -0.02, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(bucket);
  const IN = [SL + FW / 2 - 0.25, FH + 0.15, FZ1 - 0.6];
  w1.at(-5).hold(bucket, { hand: 'R', grip: { pos: [0, 0.05, 0.05] }, carry: [0.45, -0.2, 0.5] });
  w1.at(W.concrete - 0.6).pour(bucket, IN, { hand: 'R', dur: 2.4, tilt: 1.6 }).lookAt(IN, { dur: 2.4 });
  w1.at(W.y1921).lookAt([STX + 2, 3.0, 8], { dur: 1.5 }).face('happy');
  const TAMP = [SL + FW / 2 + 0.2, FH + 0.15, FZ0 + 1.0];
  const rod = M(cyl(0.025, 1.8, 6), iron(0.4), {});
  g.add(rod);
  w2.at(-5).hold(rod, { hand: 'R', grip: { pos: [0, 0.0, 0.03], rot: [0.2, 0, 0] }, carry: [0.4, -0.1, 0.5] });
  w2.at(CUT.s3 - 1).lookAt(() => { const r = had.rootAt(CUT.s3 + 1); return [r.x, 1.6, r.z]; }, { dur: 2 });
  w2.at(W.so).lookAt([5.5, 1.8, 8], { dur: 1.2 }).face('smug');
  // a stream of concrete from the bucket while it is tipped
  const pourM = new THREE.MeshPhysicalMaterial({ color: '#8f8d88', roughness: 0.3, clearcoat: 0.6 });
  const stream = M(cyl(0.05, 1, 8, 0.07), pourM, { cast: false });
  stream.userData.floats = true;
  g.add(stream);
  const v = new THREE.Vector3();
  timed.push((t) => {
    const k = ease((t - (W.concrete - 0.1)) / 0.4) * ease((W.concrete + 1.6 - t) / 0.3);
    stream.visible = k > 0.02;
    if (!stream.visible) return;
    bucket.updateWorldMatrix(true, false);
    v.set(0, 0, 0.1); bucket.localToWorld(v); g.updateWorldMatrix(true, false); g.worldToLocal(v);
    const top = v.y, bot = FH - 0.7;
    stream.position.set(v.x, (top + bot) / 2, v.z);
    stream.scale.set(k, Math.max(0.05, top - bot), k);
  });
  const splat = puffs();
  g.add(splat.g);
  for (let k = 0; k < 6; k++) splat.burst(W.concrete + 0.05 + k * 0.25, [IN[0], FH - 0.6, IN[2]], { count: 4, size: 0.18, spread: 0.3, life: 0.5, rise: 0.1, color: ['#a8a69e', '#8f8d88'], opacity: 0.8, seed: 50 + k });
  timed.push((t) => splat.update(t));

  // ---- Hadley walks up the yard beside the barge with his model, stops facing us, and points over the lake ----
  const START = [4.6, 0, -7.5], STOP = [4.4, 0, 2.6], STOP_YAW = 0.3;
  const had = cast.add('hadley', makeStickman(HADLEY), { at: START, yaw: 0, face: 'calm' });
  had.at(CUT.s3 - 1.2).walkTo(STOP, { speed: 1.65, yaw: STOP_YAW });
  had.at(W.engineer).lookAt([5.2, 2.4, 9], { dur: 2.4 }).face('calm');
  had.at(W.world).lookAt([5.0, 2.2, 7.2], { dur: 1 }).face('smug');
  const ACROSS = [40, 5, -12]; // the open lake past the quay, to the right of the frame
  had.at(W.float - 0.15).point(ACROSS, { hand: 'L', hold: 1.5 }).lookAt([9, 2.3, 6.5], { dur: 0.5 }).face('happy');
  had.at(W.concrete2 - 0.05).lookAt([5.0, 2.1, 6.8], { dur: 0.5 }).face('smug');
  // the model rides in front of him; on "float the road" it is lifted and his right hand alone holds it
  const boat = modelBoat({ L: 0.62, Wd: 0.3, H: 0.2, number: '7' });
  boat.userData.floats = true; // (in his hands)
  boat.userData.carried = true; // (his hands hold its ends; they do not bump into it)
  g.add(boat);
  const lift = (t) => ease((t - (W.float - 0.45)) / 0.45);
  const boatAt = (t) => {
    const r = had.rootAt(t), k = lift(t), [fx, fz] = fwd(r.yaw, 0.32 + 0.04 * k), [sx, sz] = fwd(r.yaw - Math.PI / 2, 0.14 * k);
    return { p: [r.x + fx + sx, r.y + 0.86 + 0.06 * k, r.z + fz + sz], yaw: r.yaw };
  };
  const end = (s) => (t) => { const { p, yaw } = boatAt(t), [ex, ez] = fwd(yaw + s * Math.PI / 2, 0.33); return [p[0] + ex, p[1] + 0.1, p[2] + ez]; };
  had.at(-10).reach(end(-1), { hand: 'R' });
  had.at(-10).reach(end(1), { hand: 'L', hold: 10 + W.float - 0.35 });
  timed.push((t) => { const { p, yaw } = boatAt(t); boat.position.set(...p); boat.rotation.set(0, yaw + Math.PI / 2, 0); });
  // dust at his footfalls
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#b9ae9e', life: 0.55, spread: 0.2, opacity: 0.32, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  const shots = [
    { name: 'yard: the concrete barge and its forms; Hadley walks up and points over the lake', from: CUT.s3, to: CUT.s4, in: 'cut', mood: SUN, shadow: 30, pace: 'push',
      T: [CUT.s3, W.barges, W.y1921, W.float, CUT.s4],
      pos: [[5.6, 3.5, 13.5], [5.5, 3.2, 12.0], [5.3, 2.5, 9.2], [5.1, 2.1, 7.2], [5.1, 2.08, 7.0]],
      look: [[2.0, 2.6, -8], [2.4, 2.3, -6], [3.8, 1.1, -1], [3.8, 0.95, 2.2], [3.8, 0.95, 2.3]],
      fov: [46, 46, 44, 44, 44], focus: [21, 18, 10, 5, 4.8], K: 40, band: 0.05 },
  ];
  const labels = [
    ['HOMER HADLEY', { at: (t) => { const r = had.rootAt(t); return [r.x + 0.2, r.y + 2.4, r.z]; }, from: W.homer, to: W.barges - 0.1, size: 0.05 }],
    ['WWI CONCRETE BARGES', { at: [SL + 1.5, 5.2, -6], from: W.barges, to: W.so - 0.1, size: 0.045 }],
    ['1921', { at: (t) => { const r = had.rootAt(t); return [r.x - 0.9, r.y + 2.3, r.z]; }, from: W.y1921, to: CUT.s4 - 0.05, size: 0.06 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
