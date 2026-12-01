// 034 place: PERTH, early 1980s. Outside Royal Perth Hospital on a bright day: a doctor tells a businessman with an
// ulcer that it is stress and acid, then hands him the antacid: a pill, he feels better, then the pain comes back.
// ONE flight (CUT.s2): down from the hospital's sign to the two of them.
// Local space: ground y = 0, the building's front at z = FRONT, the road at z = ROAD, cameras at +z.
import * as THREE from 'three';
import { paint, matte, mapped, steel, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { pebbles, tufts, concreteTex, grassTex, signTex, rng, lampPole, tree } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeCast, makeStickman } from '@kit/actor';
import { M, G, at, rbox, cyl, lathe, pipe, TAU, FONT, GP, PATIENT, reagent, upright } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.DAY, 38, 48);
const FRONT = -11, ROAD = 7.5;
const DOC = [-0.4, 0, 0.1], PAT = [0.4, 0, 0.28];

// a palm: a ringed, gently curved trunk and a crown of drooping fronds
function palm(h = 6, seed = 1) {
  const g = new THREE.Group(), r = rng(seed), lean = (r() - 0.5) * 0.5;
  const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push([Math.sin(u * 1.4) * lean * h * 0.15, u * h, 0]); }
  g.add(M(pipe(pts, 0.17, 10, 30), matte('#9a7a5a', 0.9)));
  for (let i = 1; i < 12; i++) { const u = i / 12; g.add(M(new THREE.TorusGeometry(0.175, 0.025, 6, 14), matte('#7a5e44', 0.9), { at: [Math.sin(u * 1.4) * lean * h * 0.15, u * h, 0], rot: [Math.PI / 2, 0, 0] })); }
  const top = new THREE.Vector3(Math.sin(1.4) * lean * h * 0.15, h, 0);
  for (let k = 0; k < 11; k++) {
    const a = (k / 11) * TAU + r() * 0.3, len = 2.0 + r() * 0.8, fr = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; fr.push([top.x + Math.cos(a) * len * u, top.y + 0.5 * Math.sin(u * 2.2) - u * u * 1.3, top.z + Math.sin(a) * len * u]); }
    const leaf = M(pipe(fr, 0.06, 6, 24), matte(['#4f8a3c', '#3f7a34', '#6a9a48'][k % 3], 0.8));
    leaf.scale.set(1, 1, 1);
    g.add(leaf);
    for (let i = 2; i < 8; i++) { const p = fr[i]; g.add(M(new THREE.ConeGeometry(0.16, 0.7, 4), matte('#5a9442', 0.85), { at: [p[0], p[1] - 0.2, p[2]], rot: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9], cast: false })); }
  }
  for (let i = 0; i < 4; i++) g.add(M(new THREE.SphereGeometry(0.12, 8, 6), matte('#c98a3a', 0.6), { at: [top.x + Math.cos(i * 1.7) * 0.2, h - 0.25, Math.sin(i * 1.7) * 0.2] }));
  return g;
}
// the hospital front: a long block of pale panels and window bands, an entrance canopy with the sign on it
function hospital() {
  const g = new THREE.Group(), W0 = 34, H0 = 13;
  const face = canvasTex(1024, 400, (c, w, h) => {
    c.fillStyle = '#e8dcc4'; c.fillRect(0, 0, w, h);
    for (let row = 0; row < 4; row++) {
      const y = 40 + row * 92;
      c.fillStyle = '#c9b896'; c.fillRect(0, y - 12, w, 8);
      for (let col = 0; col < 26; col++) {
        const x = 12 + col * 39;
        const sky = c.createLinearGradient(0, y, 0, y + 56); sky.addColorStop(0, '#9ec6e6'); sky.addColorStop(1, '#4f7a9a');
        c.fillStyle = sky; c.fillRect(x, y, 30, 56);
        c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + 3, y + 3, 8, 50);
        c.fillStyle = '#7a8a90'; c.fillRect(x + 14, y, 2, 56);
        if ((col * 7 + row * 3) % 5 === 0) { c.fillStyle = '#e9e2cf'; c.fillRect(x, y, 30, 20); }
      }
    }
  });
  g.add(M(rbox(W0, H0, 9, 0.2), mapped(face, 0.7), { at: [0, H0 / 2, -4.5] }));
  g.add(M(rbox(W0 + 0.6, 0.5, 9.6, 0.1), paint('#c9b896', { roughness: 0.5 }), { at: [0, H0 + 0.2, -4.5] })); // roof parapet
  for (const x of [-12, 12]) g.add(M(rbox(3.6, 2.2, 2.6, 0.1), paint('#b9c2c6', { roughness: 0.5 }), { at: [x, H0 + 1.3, -5] })); // plant rooms
  // the entrance: a recessed glass front, a deep canopy on columns, steps, and the sign on the canopy's fascia
  g.add(M(rbox(9, 3.2, 0.2, 0.04), glass('#9ec6e6', 0.55), { at: [0, 1.6, 0.12], cast: false }));
  for (let i = -4; i <= 4; i++) g.add(M(rbox(0.08, 3.2, 0.12, 0.02), steel(0.3), { at: [i * 1.1, 1.6, 0.2] }));
  g.add(M(rbox(2.2, 2.4, 0.06, 0.02), glass('#cfe6f4', 0.4), { at: [0, 1.2, 0.3], cast: false }), M(rbox(0.05, 0.6, 0.06, 0.02), steel(0.2), { at: [0.15, 1.1, 0.36] }));
  g.add(M(rbox(11, 0.5, 4.2, 0.08), paint('#2f6d8a', { roughness: 0.35 }), { at: [0, 3.65, 2.0] }));
  for (const x of [-5, -1.8, 1.8, 5]) g.add(M(cyl(0.16, 3.4, 16), paint('#eef0ea', { roughness: 0.3 }), { at: [x, 1.7, 3.8] }));
  g.add(M(new THREE.PlaneGeometry(10.2, 0.42), mapped(signTex(['ROYAL PERTH HOSPITAL'], { w: 2048, h: 84, bg: '#2f6d8a', fg: '#ffffff', border: null, pad: 0.05 }), 0.5), { at: [0, 3.65, 4.12], cast: false }));
  for (let i = 0; i < 3; i++) g.add(M(rbox(9 - i * 0.3, 0.15, 1.6 - i * 0.5, 0.02), concreteMat, { at: [0, 0.075 + i * 0.15, 3.0 - i * 0.3] }));
  // a flagpole and a low brick wall with a planting bed
  g.add(M(cyl(0.06, 10, 10), steel(0.25), { at: [-8.5, 5, 5] }), M(new THREE.SphereGeometry(0.12, 10, 8), paint('#f2b24a'), { at: [-8.5, 10.05, 5] }));
  return g;
}
let concreteMat = null;

export function buildPerth() {
  const g = new THREE.Group(), timed = [];
  concreteMat = mapped(concreteTex(6, 3), 0.85);
  // ground: lawn, the forecourt and path, the footpath and the road
  g.add(M(new THREE.PlaneGeometry(400, 300), mapped(grassTex(4, '#7f9a4c', [100, 75]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.03, 0], cast: false }));
  const pave = canvasTex(256, 256, (c, w, h) => { const r = rng(21); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 214 + r() * 22; c.fillStyle = `rgb(${v},${v - 12},${v - 30})`; c.fillRect(x * 32 + ((y % 2) * 16), y * 32, 31, 31); } c.fillStyle = '#a8977a'; for (let y = 0; y < 8; y++) c.fillRect(0, y * 32 + 31, w, 1); }, { repeat: [7, 6] });
  const court = M(new THREE.PlaneGeometry(14, 12), mapped(pave, 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -3], cast: false });
  g.add(court);
  const foot = M(new THREE.PlaneGeometry(120, 3), mapped(concreteTex(7, 3), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.01, ROAD - 3.4], cast: false });
  foot.material.map.repeat.set(40, 1);
  g.add(foot);
  const tar = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a4650'; c.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 900; i++) { const v = 60 + r() * 40; c.fillStyle = `rgba(${v},${v - 4},${v + 8},0.25)`; c.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 3); } }, { repeat: [40, 2] });
  g.add(M(new THREE.PlaneGeometry(160, 7), mapped(tar, 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.005, ROAD + 0.6], cast: false }));
  for (let i = 0; i < 26; i++) g.add(M(new THREE.PlaneGeometry(2.4, 0.15), matte('#f0ead8', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-60 + i * 5, 0.009, ROAD + 0.6], cast: false }));
  g.add(M(rbox(160, 0.15, 0.25, 0.03), paint('#d9d4c4', { roughness: 0.6 }), { at: [0, 0.07, ROAD - 1.9] })); // kerb
  const lawn = (x, z) => !(Math.abs(x) < 7 && z > -9 && z < 3) && z < ROAD - 5;
  g.add(tufts([-30, -10, 30, ROAD - 5], 6000, 5, lawn));
  // the hospital, palms, trees behind, the low city beyond
  const hosp = hospital();
  at(hosp, 0, 0, FRONT);
  g.add(hosp);
  for (const [x, z, h, s] of [[-6.2, -6, 7, 1], [6.4, -6.5, 7.5, 2], [-9.5, -1, 6, 3], [10, -0.5, 6.4, 4], [-4.2, 3.4, 5.4, 5], [4.6, 3.8, 5.8, 6]]) g.add(at(palm(h, s), x, 0, z));
  for (const [x, z, s] of [[-16, -8, 7], [17, -7, 8], [-21, 2, 9], [22, 1, 10]]) g.add(at(tree(8, s), x, 0, z));
  const r = rng(12);
  for (let i = 0; i < 22; i++) { const x = -110 + i * 10 + r() * 4, h = 8 + r() * 26; g.add(M(rbox(7 + r() * 5, h, 6, 0.2), paint(['#cfc6b4', '#b8c0c4', '#d8cdb8', '#a9b3ba'][i % 4], { roughness: 0.6 }), { at: [x, h / 2, -70 - r() * 30], cast: false })); }
  // street things: lamps, a bench, a bin, a bus stop sign, two parked cars and one moving past
  for (const x of [-9, 9]) g.add(at(lampPole(5.5, false), x, 0, ROAD - 2.6, Math.PI));
  const bench = G(M(rbox(1.8, 0.06, 0.45, 0.02), paint('#2f6d8a'), { at: [0, 0.45, 0] }), M(rbox(1.8, 0.4, 0.05, 0.02), paint('#2f6d8a'), { at: [0, 0.7, -0.2] }));
  for (const x of [-0.75, 0.75]) bench.add(M(rbox(0.06, 0.45, 0.4, 0.01), steel(0.3), { at: [x, 0.22, 0] }));
  g.add(at(bench, -3.4, 0, ROAD - 3.2, Math.PI), at(G(M(cyl(0.25, 0.8, 16), paint('#3f7a44'), { at: [0, 0.4, 0] }), M(cyl(0.27, 0.06, 16), steel(0.3), { at: [0, 0.82, 0] })), 3.0, 0, ROAD - 3.4));
  g.add(M(cyl(0.04, 2.6, 8), steel(0.3), { at: [5.2, 1.3, ROAD - 2.4] }), M(new THREE.PlaneGeometry(0.6, 0.4), mapped(signTex(['BUS', { t: 'STOP', size: 0.6 }], { w: 256, h: 170, bg: '#f2c83a', border: '#2a2430' }), 0.6), { at: [5.2, 2.45, ROAD - 2.37], cast: false }));
  g.add(at(makeCar({ color: '#c44140' }), -6.5, 0, ROAD - 0.9, Math.PI / 2), at(makeCar({ color: '#e9e2cf' }), 8.5, 0, ROAD - 0.9, Math.PI / 2));
  const mover = makeCar({ color: '#2f6d8a' });
  g.add(mover);
  timed.push((t) => { at(mover, -30 + (t - CUT.s2) * 9, 0, ROAD + 2.2, Math.PI / 2); });
  // planters by the steps with red flowers
  for (const x of [-3.6, 3.6]) {
    const p = G(M(rbox(1.6, 0.5, 0.8, 0.05), paint('#b5633c', { roughness: 0.5 }), { at: [0, 0.25, 0] }));
    for (let i = 0; i < 12; i++) p.add(M(new THREE.SphereGeometry(0.11, 8, 6), matte(i % 3 ? '#d9342c' : '#f0c84a', 0.7), { at: [-0.65 + (i % 6) * 0.26, 0.6, i < 6 ? -0.15 : 0.15] }), M(new THREE.IcosahedronGeometry(0.13, 0), matte('#4f7a3c', 0.8), { at: [-0.6 + (i % 6) * 0.25, 0.5, i < 6 ? 0.1 : -0.1] }));
    g.add(at(p, x, 0, FRONT + 6.4));
  }

  // ---- the people: a doctor and a businessman with a stomach ulcer ----
  const cast = makeCast(g);
  const doc = cast.add('doctor', makeStickman(GP), { at: DOC, yaw: 0.3, face: 'calm' });
  const pat = cast.add('patient', makeStickman(PATIENT), { at: PAT, yaw: -0.2, face: 'worried' });
  const bag = G(M(rbox(0.42, 0.3, 0.1, 0.03), paint('#5a3a22', { roughness: 0.4 }), { at: [0, -0.18, 0] }), M(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI), steel(0.2), { at: [0, -0.02, 0] }));
  g.add(bag);
  cast.attach(bag, -10, pat.actor.sockets.handR, { spin: upright(pat.actor, [0, -0.02, 0], 0, Math.PI / 2) });
  const bottle = reagent('ANTACID', '#f0f0ea', { h: 0.24, r: 0.06, band: '#2f6d8a', fill: 0.8 });
  g.add(bottle);
  cast.attach(bottle, -10, doc.actor.sockets.handL, { spin: upright(doc.actor, [0, -0.1, 0.02]) });
  doc.at(-10).carry({ hand: 'L', carry: [0.35, -0.35, 0.45] });
  pat.at(W.ulcers - 0.45).clutchBelly(0.9, { face: 'sad' });
  pat.at(W.ulcers).says(0.6);
  doc.at(CUT.s2).lookAt(pat, { dur: 100 });
  doc.at(W.stress - 0.35).point(() => { pat.rootAt(W.stress); return [PAT[0], 1.6, PAT[2]]; }, { hand: 'R', hold: 0.75 }).says(0.9).face('smug');
  doc.at(W.acid - 0.3).carry({ hand: 'L', carry: [0.15, 0.05, 0.95] });
  const TOWARD = [DOC[0] + 0.1, 1.6, 2.6]; // between the doctor and the camera: his face stays to the lens (QA r2-1)
  pat.at(W.stress + 0.1).lookAt(TOWARD, { dur: W.pills - W.stress - 0.3 });
  // "Pills could heal an ulcer": he takes the bottle, swallows a pill and brightens; "but it often came back"
  const GIVE = [0.0, 1.02, 0.42]; // where the bottle changes hands
  doc.at(W.pills - 0.45).reach(GIVE, { hand: 'L', hold: 0.5 });
  pat.at(W.pills - 0.3).lookAt(TOWARD, { dur: 0.9 }).reach([GIVE[0] + 0.03, GIVE[1], GIVE[2]], { hand: 'L', hold: 0.25 });
  cast.attach(bottle, W.pills, pat.actor.sockets.handL, { spin: upright(pat.actor, [0, -0.1, 0.02]) });
  pat.at(W.pills + 0.02).carry({ hand: 'L', carry: [0.35, -0.15, 0.6] });
  doc.at(W.pills + 0.4).carry({ hand: 'L', carry: [0.3, -0.45, 0.3] });
  pat.at(W.pills + 0.2).drink(bottle, { hand: 'L', dur: 0.6, tilt: -1.2 });
  pat.at(W.heal).face('happy').lookAt([0.3, 1.6, 6], { dur: 0.8 });
  pat.at(W.came - 0.25).clutchBelly(CUT.s3 - W.came + 0.6, { face: 'sad' });
  doc.at(W.came).face('worried');

  const stars = glint([{ at: [-8.5, 10.05, FRONT + 5], size: 0.6, t0: CUT.s2 + 0.3, dur: 0.4 }, { at: [-6.5, 1.3, ROAD - 0.2], size: 0.5, t0: W.y1982, dur: 0.35 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [{
    name: 'Perth: down from the hospital sign to the doctor and his patient', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN, shadow: 22,
    T: [CUT.s2, W.doctors, W.stress, CUT.s3], pace: 'push',
    pos: [[0.85, 4.4, 13.6], [0.8, 3.2, 11], [0.6, 2.1, 8.0], [0.5, 1.95, 7.0]],
    look: [[0.1, 3.7, FRONT + 3], [0.1, 2.2, -2], [0.05, 1.25, 0.2], [0.05, 1.22, 0.2]],
    fov: [34, 32, 30, 30], focus: [26, 13, 7.9, 6.85], K: [90, 80, 60, 55], band: 0.04,
  }];
  const labels = [
    ['1982', { at: [0, 4.6, FRONT + 4], from: W.y1982, to: W.ulcers - 0.3, size: 0.07, rim: '#f6c35a' }],
    ['STRESS', { at: [PAT[0] + 0.3, 2.15, PAT[2]], from: W.stress, to: W.pills + 0.2, size: 0.055, rim: '#ff6b5a' }],
    ['ACID', { at: [DOC[0] - 0.2, 2.15, DOC[2]], from: W.acid - 0.2, to: W.heal - 0.05, size: 0.055, rim: '#f6c35a' }],
    ['ULCER HEALED', { at: [PAT[0] + 0.1, 2.15, PAT[2]], from: W.heal, to: W.came - 0.1, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ['CAME BACK', { at: [PAT[0] + 0.1, 2.15, PAT[2]], from: W.came, to: CUT.s3 - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
