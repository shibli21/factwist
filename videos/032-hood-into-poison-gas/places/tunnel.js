// 032 place: the TUNNEL under the lake. A brick-lined bore about three metres across with a rail track, lamps on the
// crown and an air pipe on the wall; the heading (the rock face being dug) at x = HEAD; the bottom of the shaft at x = 0
// with the lift cage and the shaft rising to a square of sky. Two flights:
//   3 (CUT.s3)  at the heading two miners dig; gas catches fire and explodes; the camera is thrown back along the tunnel
//               through the smoke to the shaft, looks up it (the surface far away), and the cage brings two rescuers
//               down; they walk out into the gas and are overcome
//   6 (CUT.s6)  four men in hoods walk in through the gas; they reach a man who is still alive
// Local space: floor at y = 0, the tunnel runs along x (the heading toward -x), the camera looks along it.
// Deaths are not shown: the blast fills the frame with fire and smoke before the camera is thrown back.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, rng, plankTex, scatter } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, fire, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { wearHood, makeCage, setRope, lantern, LANTERN_GRIP, muckCar, pick, shovel, bucket, brickTex, smooth, between } from '../props.js';
import { MORGAN, FRANK, WORKER, WORKER2, WORKER3, HOODED } from './deck.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const HEAD = -34, R = 1.6, CY = 0.9, SHAFT = 1.6, TOP = 24;
// a warm, hazy underground light: the key comes from the camera side so faces are lit
const UNDER = { ...MOOD.ROOM, top: '#9a8aa0', hor: '#c9a888', gnd: '#3a2a22', haze: '#6a5848', hazeD: 0.028, sunI: 2.0, envI: 0.9, bloom: 0.85, charTint: '#ffeacc' };
const LIT = sunAt(UNDER, 80, 38);
const LIT_B = sunAt(UNDER, -80, 38);
const MINER = { costume: { kind: 'overalls', denim: '#5a5048', shirt: '#c9b48a' }, hat: 'helmet', hatOpt: { color: '#8a6a3a' }, hairColor: '#3a2a20' };
const MINER2 = { costume: { kind: 'overalls', denim: '#4a5a6a', shirt: '#d9c9a8', kerchief: '#c44140' }, hat: 'helmet', hatOpt: { color: '#6a5a3a' }, hairColor: '#2a2420', moustache: true };
const ALIVE = { costume: { kind: 'suit', jacket: '#4a4a44', shirt: '#d8d2c0', tie: '#3a3a30' }, hair: 'side', hairColor: '#6a5a4a', moustache: true };

// the cage in the shaft bottom: comes down with the rescuers in flight 3, waits at the bottom in flight 6
const cageY = (t) => (t < CUT.s4 ? TOP - 6 - (TOP - 6) * smooth((t - 9.4) / 3.0) : 0);
const ARRIVE = 12.4;

function rockTex() {
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#5a4c44'; c.fillRect(0, 0, w, h);
    const r = rng(9);
    for (let i = 0; i < 160; i++) { const v = 60 + r() * 50; c.fillStyle = `rgba(${v + 20},${v},${v - 6},0.5)`; c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 26, 4 + r() * 16, r() * 3, 0, 6.283); c.fill(); }
  }, { repeat: [2, 1] });
}

export function buildTunnel() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];

  // ---- the bore: brick lining (no shadows, so the light reaches in), a plank floor, rails, sleepers ----
  const L = -SHAFT - HEAD + 1; // from the heading to the shaft (the shaft bottom has no crown)
  const bore = new THREE.CylinderGeometry(R, R, L, 40, 1, true);
  bore.rotateZ(Math.PI / 2);
  const brick = new THREE.MeshStandardMaterial({ map: brickTex([L / 1.6, 3]), roughness: 0.85, side: THREE.BackSide });
  g.add(M(bore, brick, { at: [HEAD - 1 + L / 2, CY, 0], cast: false }));
  // beyond the shaft the bore runs on a few metres to a timber bulkhead
  const bore2 = new THREE.CylinderGeometry(R, R, 6, 40, 1, true);
  bore2.rotateZ(Math.PI / 2);
  g.add(M(bore2, new THREE.MeshStandardMaterial({ map: brickTex([4, 3]), roughness: 0.85, side: THREE.BackSide }), { at: [SHAFT + 3, CY, 0], cast: false }));
  g.add(M(new THREE.CircleGeometry(R, 32), mapped(plankTex('#6a4a30', 8, 6), 0.85), { at: [SHAFT + 5.9, CY, 0], rot: [0, -Math.PI / 2, 0], cast: false }));
  const fw = 2 * Math.sqrt(R * R - CY * CY);
  const floorM = mapped(plankTex('#5a4636', 12, 5), 0.9);
  floorM.map.repeat.set(40, 1); floorM.map.wrapS = floorM.map.wrapT = THREE.RepeatWrapping;
  g.add(M(new THREE.PlaneGeometry(L + 11, fw), floorM, { rot: [-Math.PI / 2, 0, 0], at: [HEAD + (L + 11) / 2 - 1, 0, 0], cast: false }));
  // rails and sleepers
  const railM = steel(0.35);
  for (const z of [-0.33, 0.33]) g.add(M(rbox(L + 6, 0.06, 0.05, 0.01), railM, { at: [HEAD + (L + 6) / 2, 0.06, z], cast: false }));
  const slp = new THREE.BoxGeometry(0.16, 0.05, 1.0);
  g.add(scatter(slp, matte('#4a3626', 0.9), Math.round(L / 0.7), (i, o) => { o.position.set(HEAD + 0.5 + i * 0.7, 0.025, 0); }, { colors: ['#4a3626', '#5a4430', '#3e2e22'] }));
  // water in the gutter, glossy
  for (let i = 0; i < 9; i++) g.add(M(new THREE.CircleGeometry(0.4 + (i % 3) * 0.2, 20), new THREE.MeshPhysicalMaterial({ color: '#2a3036', roughness: 0.05, clearcoat: 1 }), { rot: [-Math.PI / 2, 0, 0], at: [HEAD + 3 + i * 3.6, 0.008, (i % 2 ? 1 : -1) * 0.95], scale: [1.8, 1, 1], cast: false }));
  // grit on the floor
  const rs = rng(5);
  g.add(scatter(new THREE.IcosahedronGeometry(0.04, 0), matte('#4a3e36', 0.95), 1400, (i, o) => { o.position.set(HEAD + rs() * L, 0.02, (rs() - 0.5) * fw * 0.95); o.scale.setScalar(0.4 + rs() * 1.4); o.rotation.set(rs() * 3, rs() * 3, 0); }, { colors: ['#4a3e36', '#5e5048', '#3a302a', '#6e6052'] }));
  // the air pipe along the upper wall, on brackets, with flanges
  const PZ = -1.05, PY = 2.0;
  g.add(M(cyl(0.13, L - 0.4, 16), paint('#4a6a5a', { roughness: 0.4 }), { at: [HEAD - 1 + (L - 0.4) / 2, PY, PZ], rot: [0, 0, Math.PI / 2] }));
  g.add(M(cyl(0.17, 0.12, 16), iron(0.4), { at: [-SHAFT - 0.3, PY, PZ], rot: [0, 0, Math.PI / 2] }));
  for (let x = HEAD + 1; x < SHAFT + 4; x += 3) {
    if (Math.abs(x) < SHAFT + 0.3) continue;
    g.add(M(cyl(0.17, 0.06, 16), iron(0.4), { at: [x, PY, PZ], rot: [0, 0, Math.PI / 2] }));
    g.add(M(rbox(0.06, 0.4, 0.06, 0.01), iron(0.4), { at: [x + 0.4, PY + 0.2, PZ - 0.12] }));
  }
  // lamps on the crown every 4.5 m, on a cable
  g.add(M(cyl(0.012, L - 0.4, 6), matte('#1c1a1e', 0.6), { at: [HEAD - 1 + (L - 0.4) / 2, CY + R - 0.12, 0.3], rot: [0, 0, Math.PI / 2], cast: false }));
  const bulbs = [];
  for (let x = HEAD + 2.5; x < SHAFT + 4; x += 4.5) {
    if (Math.abs(x) < SHAFT + 0.4) continue;
    const b = M(new THREE.SphereGeometry(0.075, 12, 10), glow('#ffd59a', 4.5), { at: [x, CY + R - 0.28, 0.3], cast: false });
    g.add(b, M(cyl(0.05, 0.08, 10, 0.09), iron(0.4), { at: [x, CY + R - 0.2, 0.3], cast: false }));
    bulbs.push({ b, x });
  }
  // timber sets near the heading: posts and caps
  for (let x = HEAD + 1.2; x < HEAD + 9; x += 1.6) {
    for (const z of [-1.18, 1.18]) g.add(M(rbox(0.18, 1.9, 0.18, 0.02), matte('#7a5a3a', 0.8), { at: [x, 0.95, z], rot: [z > 0 ? 0.25 : -0.25, 0, 0] }));
    g.add(M(rbox(0.2, 0.2, 2.5, 0.02), matte('#6a4a30', 0.8), { at: [x, 2.0, 0] }));
  }
  // the heading: a rough rock face
  const face = M(new THREE.SphereGeometry(R * 1.05, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), mapped(rockTex(), 0.95), { at: [HEAD - 0.2, CY, 0], rot: [0, 0, Math.PI / 2], scale: [0.35, 1, 1], cast: false });
  face.material.side = THREE.DoubleSide;
  g.add(face);
  const rubble = rng(13);
  g.add(scatter(new THREE.DodecahedronGeometry(0.16, 0), matte('#5e5048', 0.95), 40, (i, o) => { o.position.set(HEAD + 0.3 + rubble() * 1.6, 0.06, (rubble() - 0.5) * 2.2); o.scale.setScalar(0.5 + rubble() * 1.2); o.rotation.set(rubble() * 3, rubble() * 3, 0); }, { colors: ['#5e5048', '#6e6052', '#4e4038'] }));
  // the muck car, tools, buckets, a lantern on a nail, a water cask
  g.add(at(muckCar(), HEAD + 7.4, 0, 0, 0));
  const tools = [pick(), shovel(), shovel()];
  tools.forEach((p, i) => { at(p, HEAD + 6.4 + i * 0.3, 0, 1.0, 0.1); p.rotation.x = 0.35; g.add(p); });
  g.add(at(bucket(), HEAD + 7.2, 0, -0.95), at(bucket('#c44140'), -6.2, 0, 0.95), at(bucket(), -12.6, 0, -0.95));
  const cask = G(M(cyl(0.28, 0.6, 18), matte('#8a6a44', 0.8), { at: [0, 0.3, 0] }), M(new THREE.TorusGeometry(0.285, 0.015, 6, 20), iron(0.4), { at: [0, 0.12, 0], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(0.285, 0.015, 6, 20), iron(0.4), { at: [0, 0.48, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(cask, -15.4, 0, -0.9));
  for (const x of [-7.4, -19.0]) { const l = lantern({ lit: true }); at(l, x, 1.5, -1.25); g.add(l); }
  // a second muck car, empty, near the shaft
  g.add(at(muckCar(), -21.5, 0, 0, 0));
  // a sign by the shaft
  const sg = M(new THREE.PlaneGeometry(0.9, 0.45), mapped(canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#e9dfc4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2430'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#2a2430'; c.font = '800 46px Poppins, Arial Black, sans-serif'; c.textAlign = 'center'; c.fillText('SHAFT', w / 2, 70); c.font = '700 26px Poppins, Arial, sans-serif'; c.fillText('NO SMOKING', w / 2, 106); }), 0.6), { at: [-2.4, 1.75, -1.2], rot: [0, 0.35, 0], cast: false });
  g.add(sg);

  // ---- the shaft bottom and the shaft up to the sky ----
  const lining = mapped(plankTex('#7a5a3e', 21, 6), 0.9);
  lining.map.repeat.set(1, 16); lining.map.wrapS = lining.map.wrapT = THREE.RepeatWrapping;
  lining.side = THREE.DoubleSide;
  const H = TOP + 0.2;
  for (const [x, z, ry, open] of [[0, -SHAFT, 0], [0, SHAFT, Math.PI], [SHAFT, 0, -Math.PI / 2]]) g.add(M(new THREE.PlaneGeometry(2 * SHAFT, H), lining, { at: [x, H / 2, z], rot: [0, ry, 0], cast: false }));
  // the -x wall of the shaft starts above the tunnel mouth
  g.add(M(new THREE.PlaneGeometry(2 * SHAFT, H - 2.5), lining, { at: [-SHAFT, 2.5 + (H - 2.5) / 2, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(2 * SHAFT, 2 * SHAFT), floorM, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.002, 0], cast: false }));
  for (let i = 1; i * 2.6 < TOP; i++) g.add(M(rbox(2 * SHAFT, 0.22, 0.18, 0.02), matte('#5a4230', 0.85), { at: [0, i * 2.6, -SHAFT + 0.09], cast: false }), M(rbox(0.18, 0.22, 2 * SHAFT, 0.02), matte('#5a4230', 0.85), { at: [SHAFT - 0.09, i * 2.6, 0], cast: false }));
  for (const z of [-1.52, 0.12]) g.add(M(rbox(0.2, H, 0.1, 0.02), matte('#6a4a30', 0.8), { at: [0, H / 2, z], cast: false })); // the cage's guides
  for (let i = 1; i * 4.4 < TOP; i++) g.add(M(new THREE.SphereGeometry(0.07, 10, 8), glow('#ffcf86', 3.5), { at: [SHAFT - 0.14, i * 4.4, -SHAFT + 0.14], cast: false }));
  // the top: a ring of deck round the opening, three men leaning over the rail looking down
  for (const [w, d, x, z] of [[12, 4, 0, -SHAFT - 2], [12, 4, 0, SHAFT + 2], [4, 2 * SHAFT, -SHAFT - 2, 0], [4, 2 * SHAFT, SHAFT + 2, 0]]) g.add(M(new THREE.PlaneGeometry(w, d), matte('#6a5442', 0.9), { rot: [Math.PI / 2, 0, 0], at: [x, TOP, z], cast: false }));
  const tops = [[-SHAFT - 0.25, 0.95, 1.57], [SHAFT + 0.25, 0.85, -1.57], [0.4, SHAFT + 0.25, Math.PI]].map(([x, z, yaw], i) => {
    const r = add('top' + i, [WORKER, WORKER2, WORKER3][i], { at: [x, TOP, z], yaw, face: 'worried', idle: 0 });
    r.at(-10).lookAt([0, 0, 0], { dur: Infinity });
    return r;
  });

  // ---- the cage, turned so its open side faces down the tunnel (-x) ----
  const cage = makeCage({ rope: 10, w: 1.55 });
  cage.rotation.y = -Math.PI / 2;
  cage.position.z = -0.78; // one side of the shaft: the other half stays open, so the sky shows up it
  g.add(cage);
  timed.push((t) => { const y = cageY(t); cage.position.y = y; setRope(cage, y, TOP + 1); });

  // ================= flight 3 =================
  // two miners at the heading, facing it, picks swinging
  const m1 = add('miner1', MINER, { at: [HEAD + 3.0, 0, 0.42], yaw: -1.8, face: 'stern' });
  const m2 = add('miner2', MINER2, { at: [HEAD + 3.25, 0, -0.45], yaw: -1.35, face: 'stern' });
  const p1 = pick(), p2 = pick();
  g.add(p1, p2);
  const PICK_GRIP = { pos: [0, 0.05, 0], rot: [0, 0, 0] };
  cast.attach(p1, -10, m1.actor.sockets.handR, PICK_GRIP);
  cast.attach(p2, -10, m2.actor.sockets.handR, PICK_GRIP);
  m1.at(CUT.s3 - 0.6).swing([HEAD + 2.2, 0.9, 0.4], { at: CUT.s3 + 0.35, both: true });
  m2.at(CUT.s3 - 0.2).swing([HEAD + 2.45, 0.8, -0.4], { at: CUT.s3 + 0.7, both: true });
  m1.at(W.fire - 0.05).flinch(1.2);
  m2.at(W.fire).flinch(1.2);
  m1.at(W.fire - 0.1).lookAt([HEAD, 1.4, 0], { dur: 1.2 });
  // two rescuers come down in the cage and walk out into the gas (cage space: +z is down the tunnel)
  const ra = add('resA', WORKER, { at: [0.35, 0, 0.25], yaw: 0, face: 'stern' });
  const rb = add('resB', WORKER2, { at: [-0.4, 0, -0.2], yaw: 0, face: 'stern' });
  for (const r of [ra, rb]) cage.add(r.actor.g);
  const la = lantern(), lb = lantern();
  g.add(la, lb);
  cast.attach(la, -10, ra.actor.sockets.handR, LANTERN_GRIP);
  cast.attach(lb, -10, rb.actor.sockets.handL, LANTERN_GRIP);
  ra.at(-10).carry({ hand: 'R', carry: [0.5, -0.3, 0.6] });
  rb.at(-10).carry({ hand: 'L', carry: [0.5, -0.3, 0.6] });
  ra.at(-10).lookAt([0, 1.5, 6], { dur: Infinity });
  rb.at(-10).lookAt([0, 1.5, 6], { dur: Infinity });
  // world (x, z) -> cage (z, -x)
  ra.at(ARRIVE + 0.15).walkTo([1.2, 0, 2.9], { speed: 1.4 });
  rb.at(ARRIVE + 0.35).walkTo([0.4, 0, 2.45], { speed: 1.4 });
  ra.at(W.some - 0.1).lookAt([1.2, 1.2, 6], { dur: 1 }).face('worried');
  ra.at(W.overcome - 0.85).gasp(0.6).then.kneel();
  ra.at(W.overcome).lookAt([0.4, 0.2, 5], { dur: Infinity });
  rb.at(W.overcome - 0.5).gasp(0.6);
  rb.at(W.overcome - 0.05).sit({ seat: 0.14, lean: 0.25, feet: 0.75 });
  rb.at(W.overcome + 0.2).face('sad');

  // ================= flight 6: four in hoods walk in; a man still alive =================
  const HX0 = -4.2;
  const team = [['mD', HOODED(MORGAN), 0.45, 0, [-9.35, 0, 0.3]], ['fD', HOODED(FRANK), -0.45, 0.5, [-8.4, 0, -0.45]], ['vE', HOODED(WORKER), 0.35, 1.5, [-7.2, 0, 0.4]], ['vF', HOODED(WORKER2), -0.4, 1.9, [-6.7, 0, -0.4]]].map(([n, look, z, back, to]) => {
    const r = add(n, look, { at: [HX0 + back, 0, z], yaw: -Math.PI / 2, face: 'stern' });
    wearHood(r.actor);
    r.at(CUT.s6 - 1.6).walkTo(to, { speed: 1.5, yaw: -Math.PI / 2 });
    r.at(-10).lookAt([HX0 - 8, 1.3, z * 0.5], { dur: Infinity });
    return r;
  });
  const [mD, fD] = team;
  const ld = lantern();
  g.add(ld);
  cast.attach(ld, -10, mD.actor.sockets.handR, LANTERN_GRIP);
  mD.at(-10).carry({ hand: 'R', carry: [0.5, -0.3, 0.6] });
  const lf = lantern();
  g.add(lf);
  cast.attach(lf, -10, fD.actor.sockets.handL, LANTERN_GRIP);
  fD.at(-10).carry({ hand: 'L', carry: [0.5, -0.3, 0.6] });
  // the man against the wall, still alive
  const AL = [-10.3, 0, 0.88];
  const al = add('alive', ALIVE, { at: AL, yaw: Math.PI + 0.75, face: 'sad' });
  al.at(-10).sit({ seat: 0.13, lean: 0.15, feet: 0.75 });
  al.at(-10).lookAt([-12.5, 0.5, -0.4], { dur: Infinity });
  mD.at(W.reached - 0.1).lookAt(al, { dur: Infinity });
  mD.at(W.reached + 0.35).turnTo(-0.95, { dur: 0.3 }).then.kneel();
  mD.at(W.men2 + 0.6).reach([AL[0] + 0.15, 0.75, AL[2] - 0.15], { hand: 'L', hold: 1.6 });
  fD.at(W.reached + 0.2).lookAt(al, { dur: Infinity });
  al.at(W.alive - 0.55).lookAt(mD, { dur: Infinity }).face('worried');
  al.at(W.alive - 0.3).wave({ hand: 'R', dur: 1.0 });

  // ---- effects: the blast (fire and smoke), the gas, dust ----
  const BLAST = W.fire - 0.05;
  const flames = fire({ at: (b) => [HEAD + 0.6 + Math.min(9, (b - BLAST) * 9), CY + 0.9 - 0.2 * Math.sin((b - BLAST) * 7), 0.1 * Math.sin(b * 13)], size: 1.6, from: BLAST, to: BLAST + 1.25, seed: 4, rate: 70, smoke: false });
  g.add(flames.g);
  const boom = puffs();
  g.add(boom.g);
  boom.burst(W.exploded - 0.05, [HEAD + 2.2, 1.2, 0], { count: 14, size: 2.2, color: ['#ffb060', '#4a3a36'], life: 1.6, spread: 2.4, rise: 0.4, opacity: 0.9, flash: 3.2, seed: 5, drift: [5, 0, 0] });
  boom.burst(W.fire, [HEAD + 1.0, 1.4, 0], { count: 8, size: 1.4, color: ['#ffd090', '#5a4a40'], life: 1.0, spread: 1.2, opacity: 0.8, flash: 1.6, seed: 6, drift: [4, 0, 0] });
  // dust and grit falling at the shaft bottom after the blast
  for (let k = 0; k < 6; k++) boom.burst(W.happened - 0.4 + k * 0.5, [-0.2 + (k % 3) * 0.3, 2.6 + k * 0.3, -0.2], { count: 4, size: 0.4, color: '#8a7a6a', life: 1.4, spread: 0.6, rise: -0.6, opacity: 0.35, seed: 20 + k });
  for (const e of cast.events()) if (e.kind === 'step') boom.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 3, size: 0.2, color: '#8a7a6a', life: 0.5, spread: 0.2, opacity: 0.25, seed: Math.round(e.t * 100) });
  // the smoke rolling down the tunnel after the blast, toward the shaft
  const roll = smoke({ at: (b) => [HEAD + 1.5 + Math.min(26, (b - W.exploded) * 11), 1.6, 0], rate: 30, life: 3.0, rise: -0.05, drift: [1.5, 0], size: [1.4, 3.2], color: ['#4e4440', '#7a706a'], opacity: 0.6, from: W.exploded - 0.05, to: 10.6, seed: 7, spread: 0.6 });
  g.add(roll.g);
  // the gas that hangs in the tunnel afterward: yellow-grey, low, slow
  const gas = [-14, -10.5, -7.5, -1.5, 0.5].map((x, i) => smoke({ at: [x, 1.6, (i % 2 ? 0.7 : -0.7)], rate: 3, life: 7, rise: 0.04, drift: [0.15, 0.05], size: [1.4, 3.0], color: ['#b8b07a', '#9a9470'], opacity: 0.12, from: 11.3, seed: 30 + i, soft: true }));
  gas.forEach((s) => g.add(s.g));
  const stars = glint([{ at: () => [0.5, cageY(W.rescuers) + 2.2, 0.95], size: 0.6, t0: W.wentDown + 0.2 }]);
  g.add(stars.g);
  timed.push((t) => {
    flames.update(t); boom.update(t); roll.update(t); gas.forEach((s) => s.update(t)); stars.update(t);
    // the lamps near the heading go out in the blast
    for (const { b, x } of bulbs) b.visible = !(t > W.exploded && t < CUT.s4 && x < HEAD + 14);
  });

  const shots = [
    // ONE flight: at the face looking back at the miners; the fire rolls past; thrown back to the shaft; up the shaft;
    // down to the rescuers walking out into the gas
    { name: 'tunnel: gas catches fire and explodes; the surface cannot see; rescuers overcome', from: CUT.s3, to: CUT.s4, in: 'cut', mood: LIT, shadow: 10, hazeD: 0.014,
      T: [CUT.s3, W.fire, W.exploded + 0.15, 9.3, W.surface + 0.3, W.happened, W.rescuers + 0.2, W.wentDown + 0.6, W.some + 0.2, W.overcome + 0.4, CUT.s4],
      pos: [[HEAD + 0.5, 1.4, 0.05], [HEAD + 0.55, 1.4, 0.05], [HEAD + 1.4, 1.3, 0], [-16, 1.4, 0], [-3.2, 1.3, 0.3], [-0.25, 1.0, 0.85], [-3.4, 1.3, 0.7], [-4.0, 1.2, 0.4], [-5.2, 1.2, 0.1], [-5.6, 1.15, 0.1], [-5.65, 1.15, 0.1]],
      look: [[HEAD + 3.1, 1.1, 0], [HEAD + 3.1, 1.15, 0], [HEAD + 8, 1.3, 0], [-5, 1.4, 0], [0.2, 4.0, 0.6], [0.7, 30, 0.95], [0.0, 2.2, -0.6], [-0.4, 1.2, -0.5], [-2.3, 0.8, 0.0], [-2.5, 0.65, 0.0], [-2.5, 0.65, 0.0]],
      fov: [44, 44, 46, 48, 50, 50, 46, 40, 40, 40, 40], focus: [2.6, 2.6, 5, 10, 6, 20, 3.6, 3.8, 3.0, 3.0, 3.0], K: 50, band: 0.06 },
    // ONE flight backing away down the tunnel ahead of the four in hoods, to the man against the wall
    { name: 'tunnel: four in hoods walk in; a man still alive', from: CUT.s6, to: CUT.s7, in: 'cut', mood: LIT_B, shadow: 10, hazeD: 0.016,
      T: [CUT.s6, W.wentIn + 0.3, W.reached, W.men2 + 0.4, W.alive, CUT.s7],
      pos: [[-11.6, 1.4, -0.4], [-12.4, 1.4, -0.5], [-13.4, 1.4, -0.6], [-13.8, 1.42, -0.6], [-14.0, 1.45, -0.6], [-14.05, 1.45, -0.6]],
      look: [[-5.5, 1.25, 0.1], [-6.8, 1.15, 0.2], [-9.8, 0.9, 0.55], [-9.9, 0.8, 0.6], [-9.95, 0.8, 0.6], [-9.95, 0.8, 0.6]],
      fov: [38, 38, 40, 40, 40, 40], focus: [5.6, 5.0, 4.0, 4.0, 4.1, 4.1], K: 50, band: 0.06 },
  ];

  const show3 = ['miner1', 'miner2', 'resA', 'resB', 'top0', 'top1', 'top2'];
  return {
    g, cast, shots,
    update(t) {
      const v3 = t < (CUT.s4 + CUT.s6) / 2;
      for (const r of cast.roles) r.actor.g.visible = show3.includes(r.name) === v3;
      for (const l of [la, lb]) l.visible = v3;
      for (const l of [ld, lf]) l.visible = !v3;
      for (const f of timed) f(t);
      cast.update(t);
    },
    events: () => cast.events(),
  };
}
