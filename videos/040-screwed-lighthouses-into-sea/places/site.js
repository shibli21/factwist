// 040 place: the SITE, North Wharf Bank off Fleetwood, where the Wyre light stands. Four flights, each a different time:
//   hook     (CUT.hook)     1839, low tide: men walk a capstan round, screwing a pile into the sand; Mitchell, with his
//                           stick and his guide, keeps a hand on a finished pile
//   capstan  (CUT.capstan)  the same work: the men at the bars, then up to see the ring of piles going in one by one
//   thin     (CUT.thin)     the finished light at high tide, by day: from high above the legs look thin; down to the
//                           sailor in a rowing boat, pointing at them, with Mitchell in the stern
//   lit      (CUT.lit)      1840, dusk: the lamp comes on; up to the lantern, high above the water; down to the waves
//                           rolling between the legs
// The lighthouse centre is the origin, the sand at y = 0; Fleetwood's shore is far off along -z. The tide (sea level)
// and the set change only at the joins. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, plankTex, rng } from '@kit/toy/parts.js';
import { aim, even } from '../path.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { makeSailShip, rod } from '../ship.js';
import { makeScrewLight, screwPile, capstanHead, sheerLegs, pileOnSkids, sandGround, beachScatter, tidePool, waveTrain, rowBoat, walkingStick, lowHills, pileXZ, MITCHELL, GUIDE, SAILOR, HANDS } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;

const SUN = sunAt(MOOD.GOLDEN, 35, 22);
const SUN_HI = sunAt(MOOD.GOLDEN, 40, 30);
const NOON = sunAt({ ...MOOD.DAY, hazeD: 0.0032 }, 50, 40);
const DUSK = sunAt({ ...MOOD.DUSK, hazeD: 0.0034, sunI: 2.1, exposure: 1.08, top: '#3e4478', hor: '#b98a92', gnd: '#2a3050' }, 38, 9);
const LOW = -0.35, HIGH = 2.4;
const building = (t) => t < CUT.thin; // piles going in; after the join the light is finished
const seaY = (t) => (building(t) ? LOW : HIGH);
// the capstan: one steady turn, the same function drives the bars, the pile and the men's feet
const OMEGA = 0.36, CAP = pileXZ(1), BAR_R = 2.4;
const theta = (t) => 0.4 + OMEGA * t;
const sinkT = (t) => (t < 20 ? t : t - CUT.capstan); // the pile goes down a little in each flight
const barY = (t) => 0.86 - 0.008 * sinkT(t);
// sand: a broad low bank that drops away into the sea about 55 m out
const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const sandH = (x, z) => { const d = Math.hypot(x, z * 1.15); return 0.05 * Math.sin(x * 0.13) * Math.cos(z * 0.11) + 0.03 * Math.sin(x * 0.5 + z * 0.3) - 3.2 * smooth(40, 105, d) - 0.04; };

export function buildSite() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ================= sand, sea, far shore =================
  const sand = sandGround({ size: 320, seg: 160, height: sandH, seed: 3 });
  g.add(sand);
  const sea = makeSea({ size: 1800, color: '#1d6f7c', seed: 5, swell: 30, ripple: 5, chop: 0.9 });
  g.add(sea.mesh);
  timed.push((t) => {
    sea.mesh.position.y = seaY(t);
    sea.update(t);
    const c = t >= CUT.lit ? 0.28 : 0.9; // a calmer, glassier sea at dusk, so it reads as water against the orange sky
    sea.mat.normalScale.set(0.6 * c, 0.6 * c);
    sea.mat.clearcoatNormalScale.set(0.7 * c, 0.7 * c);
  });
  // Fleetwood's low shore far off: dunes, a row of new houses (lit windows at dusk), the fells beyond in haze
  const shore = lowHills({ w: 1600, h: 16, d: 160, n: 16, seed: 21 });
  at(shore, 0, -6, -720);
  const fells = lowHills({ w: 2400, h: 120, d: 300, n: 9, seed: 22, color: '#6a7a80', color2: '#5e6e76' });
  at(fells, 200, -10, -1250);
  g.add(shore, fells);
  const r = rng(40), houses = new THREE.Group(), lit = [];
  const winMat = new THREE.MeshStandardMaterial({ color: '#3a3a44', emissive: new THREE.Color('#ffc56a'), emissiveIntensity: 0, roughness: 0.5 });
  for (let i = 0; i < 30; i++) {
    const w = 8 + r() * 8, h = 7 + r() * 7, x = -160 + i * 11 + r() * 3, col = ['#e9dcc4', '#d9c9ae', '#c9b8a0', '#e2d0b2', '#b9a890'][i % 5];
    houses.add(M(rbox(w, h, 8, 0.3), matte(col, 0.9), { at: [x, h / 2, 0], cast: false }));
    houses.add(M(rbox(w + 0.6, 2.2, 8.6, 0.3), matte(['#6a5a62', '#7a4a3a', '#5a5f6e'][i % 3], 0.85), { at: [x, h + 1, 0], cast: false }));
    for (let k = 0; k < 2; k++) houses.add(M(new THREE.PlaneGeometry(1.4, 1.8), winMat, { at: [x - w * 0.22 + k * w * 0.44, h * 0.55, 4.05], cast: false }));
  }
  at(houses, -430, 0, -560, 0.69); // Fleetwood, behind the light as the dusk flight sees it
  g.add(houses);
  lit.push(winMat);
  // a brig at anchor beyond the bank (sails furled), and a smaller one further off
  const brig = makeSailShip({ L: 20, B: 6, masts: [[3.2, 15], [-3.4, 16]], name: 'MARGARET', hull: '#2a2a34', stripe: '#e3b23a', sails: 'furled', seed: 4, boat: false });
  at(brig, 95, 0, -95, 0.6);
  brig.scale.setScalar(0.9);
  const brig2 = makeSailShip({ L: 18, B: 5.6, masts: [[2.8, 13.5], [-3, 14.5]], name: 'ELIZA', hull: '#5a2a24', stripe: '#f2ead6', sails: 'set', seed: 6, boat: false });
  at(brig2, -170, 0, -260, -0.3);
  g.add(brig, brig2);
  timed.push((t) => {
    const b = bob(t, 3, 0.5), b2 = bob(t, 8, 0.6);
    brig.position.y = seaY(t) - 0.4 + b.y; brig.rotation.set(b.roll, 0.6, b.pitch);
    brig2.position.y = seaY(t) - 0.4 + b2.y; brig2.rotation.set(b2.roll, -0.3, b2.pitch);
  });

  // ================= the building site (low tide) =================
  const site = new THREE.Group();
  g.add(site);
  // finished lower piles (the centre one first, then the ring), each with a coupling flange to take the next length
  const DONE = [6, 0, 2, 3];
  for (const i of DONE) { const [x, z] = pileXZ(i); site.add(at(screwPile({ top: 3.0, collars: [0.08, 2.92] }), x, 0, z)); }
  // the pile being turned: the capstan head clamped on it, both turning; it sinks a little as it screws in
  const turnPile = screwPile({ top: 3.4, collars: [0.08] });
  const cap = capstanHead(3.0);
  turnPile.position.set(CAP[0], 0, CAP[1]);
  site.add(turnPile, cap);
  timed.push((t) => {
    const s = 0.01 * sinkT(t);
    turnPile.position.y = -s;
    turnPile.rotation.y = -theta(t);
    cap.position.set(CAP[0], barY(t), CAP[1]);
    cap.rotation.y = -theta(t);
  });
  // sheer legs standing ready over the next pile's mark (at the back, out of the way of the bars)
  const NEXT = pileXZ(4);
  const sl = sheerLegs(7.4, 2.6);
  at(sl, NEXT[0], 0, NEXT[1], 0.5);
  site.add(sl);
  const ropeM = matte('#c9b28a', 0.9);
  site.add(rod([NEXT[0], 6.8, NEXT[1]], [NEXT[0] + 0.1, 2.4, NEXT[1]], 0.025, ropeM), M(new THREE.TorusGeometry(0.14, 0.035, 6, 12), steel(0.35), { at: [NEXT[0] + 0.1, 2.3, NEXT[1]] }));
  // the next two piles waiting on skids, and stakes with flags where they will go
  site.add(at(pileOnSkids(9, 1), 10.5, 0, 7.5, 0.25), at(pileOnSkids(9, 2), 11.2, 0, 10.0, 0.18));
  for (const i of [4, 5]) {
    const [x, z] = pileXZ(i);
    site.add(G(M(cyl(0.035, 1.4, 6), paint('#e9dcc0'), { at: [x, 0.7, z] }), M(new THREE.PlaneGeometry(0.4, 0.26), paint('#c23a30', { side: THREE.DoubleSide }), { at: [x + 0.2, 1.28, z], cast: false })));
  }
  // timber, barrels, rope, tools, a beached boat, an anchor, a lantern on a post, buckets, a sledge
  const plank = mapped(plankTex('#a8865a', 9, 3), 0.85);
  for (let k = 0; k < 6; k++) site.add(M(rbox(4.5, 0.18, 0.3, 0.03), plank, { at: [-9.2 + (k % 3) * 0.02, 0.1 + Math.floor(k / 3) * 0.19, 6.2 + (k % 3) * 0.34], rot: [0, 0.3, 0] }));
  const barrel = (x, z, seed) => { const b = G(M(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 16), mapped(plankTex('#8a5a34', seed, 10), 0.7), { at: [0, 0.4, 0] })); for (const y of [0.12, 0.68]) b.add(M(new THREE.TorusGeometry(0.31, 0.02, 6, 20), steel(0.4), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] })); return at(b, x, 0, z); };
  site.add(barrel(-7.2, 9.3, 3), barrel(-6.6, 9.8, 4), barrel(6.8, 12.6, 5));
  const coil = (x, z, s = 1) => { const c = new THREE.Group(); for (let i = 0; i < 4; i++) c.add(M(new THREE.TorusGeometry((0.34 - i * 0.05) * s, 0.045 * s, 6, 20), ropeM, { at: [0, (0.045 + i * 0.07) * s, 0], rot: [Math.PI / 2, 0, 0] })); return at(c, x, 0, z); };
  site.add(coil(-5.6, 7.4), coil(5.2, 10.6, 1.2), coil(-1.6, 11.2, 0.9));
  const toolbox = G(M(rbox(0.8, 0.36, 0.4, 0.03), paint('#2f5d50'), { at: [0, 0.18, 0] }), M(rbox(0.5, 0.05, 0.05, 0.02), steel(0.3), { at: [0, 0.42, 0] }), M(rbox(0.36, 0.03, 0.06, 0.01), steel(0.3), { at: [0.1, 0.37, 0.12], rot: [0, 0.4, 0] }));
  site.add(at(toolbox, 4.6, 0, 9.2, -0.4), at(crate(0.7, 6), -8.4, 0, 9.6, 0.3), at(crate(0.55, 7), -8.0, 0.7, 9.6, -0.2));
  for (const [x, z, c] of [[3.8, 10.2, '#c44140'], [4.2, 10.6, '#1981a0']]) site.add(M(new THREE.CylinderGeometry(0.17, 0.13, 0.32, 14, 1, true), paint(c, { side: THREE.DoubleSide }), { at: [x, 0.16, z] }));
  const workBoat = rowBoat('#a33a2e');
  at(workBoat, -13.5, 0.12, 13, 0.7);
  workBoat.rotation.z = 0.12;
  site.add(workBoat);
  const anchor = G(M(cyl(0.06, 1.6, 8), steel(0.45), { at: [0, 0.8, 0] }), M(new THREE.TorusGeometry(0.5, 0.06, 6, 14, Math.PI), steel(0.45), { at: [0, 0.2, 0], rot: [0, 0, Math.PI] }), M(cyl(0.05, 1.1, 6).rotateX(Math.PI / 2), paint(WALNUT_), { at: [0, 1.4, 0] }));
  anchor.rotation.set(0, 0.6, 1.25);
  site.add(at(anchor, -11.6, 0.15, 10.6, 0.6));
  const post = G(M(cyl(0.06, 2.6, 8), paint('#a07848'), { at: [0, 1.3, 0] }), M(cyl(0.16, 0.4, 8), glow('#ffd58a', 1.4), { at: [0.3, 2.3, 0] }), M(new THREE.ConeGeometry(0.2, 0.2, 8), brass(0.2), { at: [0.3, 2.6, 0] }), M(rbox(0.4, 0.04, 0.04, 0.01), steel(), { at: [0.15, 2.55, 0] }));
  site.add(at(post, -6.2, 0, 4.2, 0.4));
  const sledge = G(M(rbox(2.2, 0.12, 1.0, 0.03), plank, { at: [0, 0.32, 0] }), M(rbox(2.4, 0.1, 0.1, 0.04), paint('#6a4a2c'), { at: [0, 0.08, 0.42] }), M(rbox(2.4, 0.1, 0.1, 0.04), paint('#6a4a2c'), { at: [0, 0.08, -0.42] }));
  for (const x of [-0.9, 0.9]) for (const z of [-0.42, 0.42]) sledge.add(M(rbox(0.1, 0.28, 0.1, 0.02), paint('#6a4a2c'), { at: [x, 0.2, z] }));
  sledge.add(M(cyl(0.22, 0.5, 12).rotateZ(Math.PI / 2), paint('#3a3d48', { metalness: 0.4 }), { at: [0.3, 0.6, 0] }));
  site.add(at(sledge, 8.6, 0, 4.0, -0.5));
  // tide pools, shells, weed and stones round the work
  for (const [x, z, a, b] of [[-3, 10, 1.6, 0.8], [7, 6.5, 1.2, 0.7], [-10, 2, 2.4, 1.1], [14, -4, 3, 1.4], [-18, -8, 3.5, 1.6], [3, -9, 2, 1]]) { const p = tidePool(a, b); p.position.x = x; p.position.z = z; p.position.y = sandH(x, z) + 0.02; site.add(p); }
  site.add(beachScatter([-26, -18, 26, 22], { n: 2600, seed: 7, y: sandH }));

  // ================= the finished light (high tide) =================
  const light = makeScrewLight();
  g.add(light);
  const waves = waveTrain({ sea, n: 4, x0: -36, x1: 36, z: -3, len: 46, speed: 3.6, height: 0.85, back: 2.8, front: 1.2, foam: 0.95, seed: 2, y: seaY });
  g.add(waves.g);
  // foam rings round each leg at the water line
  const foam = new THREE.MeshStandardMaterial({ color: '#eef3f2', roughness: 0.8, transparent: true, opacity: 0.85 });
  const rings = [];
  for (let i = 0; i < 7; i++) { const [x, z] = pileXZ(i); const m = M(new THREE.TorusGeometry(0.28, 0.07, 6, 18), foam, { at: [x, HIGH + 0.02, z], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.4], cast: false }); g.add(m); rings.push(m); }
  timed.push((t) => {
    const on = !building(t);
    light.visible = waves.g.visible = on;
    site.visible = !on;
    rings.forEach((m, i) => { m.visible = on; m.scale.set(1 + 0.15 * Math.sin(t * 3 + i), 1 + 0.15 * Math.sin(t * 3 + i), 0.4); });
    if (on) waves.update(t);
    const k = t < CUT.lit ? 0 : ease((t - W.cameOn) / 0.45);
    light.userData.setLit(k);
    winMat.emissiveIntensity = t >= CUT.lit ? 1.4 : 0;
  });
  // the rowing boat by the legs (flight "thin"): the sailor stands in it, the legs behind him; bow toward the camera
  const boat = rowBoat('#2f6a8a');
  const BOAT = [6.5, 7.5], BOAT_YAW = -1.358;
  g.add(boat);
  timed.push((t) => {
    boat.visible = t >= CUT.thin && t < CUT.lit;
    const b = bob(t, 4, 0.5);
    boat.position.set(BOAT[0], HIGH - 0.06 + b.y, BOAT[1]);
    boat.rotation.set(b.roll, BOAT_YAW, b.pitch);
  });
  const crew = makeCast(boat);
  const legMark = new THREE.Object3D();
  legMark.position.set(2.2, 9.0, 3.8); // up among the legs, out to his right
  g.add(legMark);
  const sailorA = makeStickman(SAILOR);
  boat.add(sailorA.g);
  // he faces the camera (world yaw 0.235), the legs behind him; he points up and out to his right, where they rise in the
  // picture (an arm pointing straight back at them would hide behind his head)
  const sailor = crew.add('sailor', sailorA, { at: [0.5, -0.03, 0], yaw: 0.235 - BOAT_YAW, face: 'smug' });
  const camMark = new THREE.Object3D();
  camMark.position.set(8.0, HIGH + 1.0, 13.0);
  g.add(camMark);
  sailor.at(CUT.thin).lookAt(legMark, { dur: 2.2 });
  const legLocal = [-0.42, 6.0, 3.02]; // up and to his right, in the boat's own space (the boat only bobs)
  sailor.at(W.point - 0.25).point(legLocal, { hand: 'R', hold: 1.5 }).face('smug');
  sailor.at(W.say - 0.3).lookAt(camMark, { dur: 3.4 });
  sailor.at(W.say).says(2.9).face('laugh');
  sailor.at(W.allYouveGot).shrug(1.0);
  sailor.at(W.between - 0.15).point(legLocal, { hand: 'R', hold: 1.5 }).face('smug');

  // ================= the people at the work (flights hook and capstan) =================
  // four men walk the bars round; each walks just behind his bar and pushes it with both hands
  const DEL = 0.16;
  const barPt = (k, rr) => (t) => { const a = theta(t) + (k * Math.PI) / 2; return [CAP[0] + rr * Math.cos(a), barY(t) + (k % 2) * 0.12 - 0.06, CAP[1] + rr * Math.sin(a)]; };
  HANDS.forEach((look, k) => {
    const a0 = theta(0) + (k * Math.PI) / 2 - DEL;
    const m = add('man' + k, look, { at: [CAP[0] + BAR_R * Math.cos(a0), 0, CAP[1] + BAR_R * Math.sin(a0)], yaw: 0, face: 'stern' });
    m.at(-5).walkRound({ centre: CAP, r: BAR_R, angle: theta, off: (k * Math.PI) / 2 - DEL, lean: 0.14, dur: 40 });
    m.at(-5).reach(barPt(k, BAR_R - 0.26), { in: 0.01 }).reach(barPt(k, BAR_R + 0.24), { in: 0.01 });
    return m;
  });
  // Mitchell: his left hand on a finished pile, his stick in his right; his guide at his right side
  const MP = [-5.0, 0, 2.75];
  const mitchell = add('mitchell', MITCHELL, { at: MP, yaw: 0.15, face: 'calm' });
  const stick = walkingStick(0.42);
  g.add(stick);
  cast.attach(stick, -10, mitchell.actor.sockets.handR, { pos: [0, 0.01, 0] });
  const touch = [pileXZ(2)[0] - 0.12, 1.0, pileXZ(2)[1] + 0.05];
  mitchell.at(-5).reach(touch, { hand: 'L' });
  mitchell.at(0.2).lookAt([CAP[0], 1.2, CAP[1]], { dur: 2 });
  mitchell.at(1.3).nod(1);
  mitchell.at(CUT.capstan).lookAt([CAP[0], 1.2, CAP[1]], { dur: 3 });
  mitchell.at(W.pile - 0.2).nod(1).face('happy');
  const guide = add('guide', GUIDE, { at: [-5.68, 0, 2.55], yaw: 0.3, face: 'calm' });
  const mShoulder = [-5.18, 0.93, 2.74]; // Mitchell's right shoulder
  guide.at(-5).reach(mShoulder, { hand: 'L' });
  guide.at(0.1).lookAt([CAP[0], 1.3, CAP[1]], { dur: 2 });
  guide.at(CUT.capstan).lookAt([CAP[0], 1.3, CAP[1]], { dur: 1.4 }).after(1.6).lookAt(mitchell, { dur: 1.2 });

  // ================= effects =================
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' && e.t > -1 && e.t < CUT.thin) dust.burst(e.t, [e.pos[0], 0.03, e.pos[2]], { count: 2, size: 0.18, color: '#bfa882', life: 0.45, spread: 0.15, opacity: 0.28, seed: Math.round(e.t * 100) });
  const stars = glint([
    { at: [CAP[0] + 0.3, 1.4, CAP[1] + 0.3], size: 0.6, t0: 1.7 },
    { at: [0.9, DY_LANTERN(light) + 0.9, 0.8], size: 1.2, t0: CUT.thin + 0.9 },
    { at: [-0.4, DY_LANTERN(light) + 1.6, 0.9], size: 0.9, t0: 33.9 },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  // ================= the flights =================
  const LY = light.userData.lanternY;
  const shots = [
    even({ name: 'site: a blind engineer screwed a lighthouse into a sandbank', from: CUT.hook, to: CUT.quay, in: 'cut', mood: SUN, shadow: 18,
      T: [CUT.hook, 0.85, 1.6, CUT.quay],
      pos: [[-4.7, 1.65, 8.0], [-4.0, 1.9, 9.2], [-2.0, 2.9, 12.4], [-0.8, 4.8, 14.4]],
      look: [aim([-4.7, 1.65, 8.0], [-5.1, 1.2, 2.6], 5.4), aim([-4.0, 1.9, 9.2], [-4.2, 1.1, 2.8], 6.4), aim([-2.0, 2.9, 12.4], [-1.0, 0.9, 5.2], 7.6), aim([-0.8, 4.8, 14.4], [-1.2, 1.1, 3.0], 12)],
      fov: [34, 34, 34, 36], focus: [5.4, 6.4, 7.6, 12], K: [80, 80, 80, 90], band: 0.04 }, 2),
    { name: 'site: men walk the capstan round, one pile after another', from: CUT.capstan, to: CUT.thin, in: 'whip', dir: 1, mood: SUN, shadow: 18,
      T: [CUT.capstan, W.capstan, W.pile, CUT.thin],
      pos: [[-6.2, 1.7, 9.4], [-6.0, 2.4, 10.6], [-6.8, 5.6, 13.6], [-7.4, 7.6, 15.4]],
      look: [[-1.2, 0.9, 6.0], [-0.6, 0.9, 5.2], [0, 0.8, 3.2], [0, 0.8, 2.2]],
      fov: [33, 34, 36, 38], focus: [6.1, 7.4, 12.5, 15.4], K: [80, 80, 90, 100], band: 0.04 },
    even({ name: 'site: from above the finished legs look thin; the sailor points at them', from: CUT.thin, to: CUT.lit, in: 'flash', mood: NOON, shadow: 28,
      T: [CUT.thin, W.thin, 34.9, W.point - 0.1, W.allYouveGot, CUT.lit],
      pos: [[17, 33, 21], [13, 26, 16.5], [10, 12, 14.5], [8.4, 3.5, 13.6], [8.0, 3.35, 13.0], [7.6, 3.25, 12.4]],
      look: [aim([17, 33, 21], [0, 6, 0], 12), aim([13, 26, 16.5], [0, 4, 0], 12), aim([10, 12, 14.5], [5, 4, 5], 9), aim([8.4, 3.5, 13.6], [6.0, 4.8, 6.6], 7), aim([8.0, 3.35, 13.0], [6.0, 4.8, 6.8], 6.5), aim([7.6, 3.25, 12.4], [6.0, 4.8, 6.9], 6)],
      fov: [32, 34, 34, 34, 33, 32], focus: [34, 28, 14, 5.4, 5.0, 4.6], K: [40, 40, 50, 80, 90, 90], band: 0.035 }, 4),
    even({ name: 'site: 1840, the Wyre light comes on; high above the water; waves between the legs', from: CUT.lit, to: CUT.reveal, in: 'flash', mood: DUSK, shadow: 34,
      T: [CUT.lit, W.cameOn + 0.3, W.high, W.waves, CUT.reveal],
      pos: [[36, 7, 42], [30, 6.6, 36], [15, 6.4, 18], [12.5, 6.2, 15.5], [10.6, 5.8, 13.6]],
      look: [aim([36, 7, 42], [0, 9, 0], 14), aim([30, 6.6, 36], [0, 10, 0], 14), aim([15, 6.4, 18], [0, LY - 1, 0], 12), aim([12.5, 6.2, 15.5], [0.5, 2.6, 0.5], 12), aim([10.6, 5.8, 13.6], [0.4, 2.5, 0.2], 12)],
      fov: [30, 30, 38, 38, 36], focus: [55, 47, 26, 15.5, 13.6], K: [30, 30, 50, 70, 80], band: 0.04 }, 4),
  ];
  const head = (r0) => (t) => { const p = r0.rootAt(t); return [p.x, p.y + 1.95, p.z]; };
  const labels = [
    ['BLIND ENGINEER', { at: head(mitchell), from: W.blind, to: 0.85, size: 0.045 }],
    ['THIN?', { at: [1.2, 5.5, 3.5], from: W.thin, to: W.thin + 1.25, size: 0.06, rim: '#ff6b5a' }],
    ['1840', { at: [0, LY + 3.4, 0], from: W.y1840, to: W.high - 0.3, size: 0.07 }],
    ['WYRE LIGHT', { at: [0, DY_DECK(light) - 1.6, 0], from: W.wyre, to: W.high - 0.3, size: 0.05 }],
    ['OFF FLEETWOOD', { at: [-430, 34, -560], from: W.fleetwood, to: W.high + 0.2, size: 0.045, icon: 'dot' }],
    ['WAVES PASS THROUGH', { at: [0.4, 5.6, 1.0], from: W.roll, to: CUT.reveal - 0.06, size: 0.045, icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      const work = building(t);
      for (const ro of cast.roles) ro.actor.g.visible = work;
      cast.update(t);
      if (!work && t < CUT.lit) crew.update(t);
    },
  };
}
const WALNUT_ = '#6a3c24';
const DY_LANTERN = (l) => l.userData.lanternY;
const DY_DECK = (l) => l.userData.deckY;
