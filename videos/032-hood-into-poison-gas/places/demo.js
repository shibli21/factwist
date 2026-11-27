// 032 place: the DEMONSTRATION, a few years earlier (remembered by the police officer). A cobbled yard in Cleveland
// on a sunny day: a canvas tent pouring smoke, Morgan beside it in his hood with the tail hanging, firefighters and a
// police officer watching, a hose reel, a hydrant, brick walls behind. One flight:
//   4 (CUT.s4)  from the officer's face (he remembers) round to Morgan at the smoking tent showing the hood
// The exact place and date of the demonstration he saw are not recorded: nothing here names them.
// Local space: ground at y = 0, the camera side is +z. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, drum, crate, ladder, lampPole, tree, signTex, scatter } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, fire, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { wearHood, bucket, coil } from '../props.js';
import { MORGAN, POLICE, WORKER3, HOODED } from './deck.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 28, 30);
const FIREMAN = { costume: { kind: 'uniform', cloth: '#22304e', shirt: '#d8d4c8', tie: '#1c2238', ribbons: false, belt: '#1a1a22' }, hat: 'fireman', hatOpt: { color: '#1f1d24' }, moustache: true, hairColor: '#4a3020' };
const FIREMAN2 = { costume: { kind: 'uniform', cloth: '#2a3858', shirt: '#d8d4c8', tie: '#1c2238', ribbons: false, belt: '#1a1a22' }, hat: 'fireman', hatOpt: { color: '#8a2a24' }, hairColor: '#2a2020' };
const LADY = { costume: { kind: 'dress', color: '#7a4a6a' }, hair: 'bun', hairColor: '#3a2a22' };

function cobbleTex() {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#5a5058'; c.fillRect(0, 0, w, h);
    const r = rng(4);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const v = 0.8 + r() * 0.35, col = new THREE.Color('#9a8e8c').multiplyScalar(v);
      c.fillStyle = '#' + col.getHexString();
      c.beginPath(); c.ellipse(x * 32 + 16 + (y % 2) * 16, y * 32 + 16, 13, 12, 0, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.ellipse(x * 32 + 13 + (y % 2) * 16, y * 32 + 12, 6, 4, 0, 0, 6.283); c.fill();
    }
  }, { repeat: [30, 30] });
}
function brickWall(w, h, base = '#a0583e') {
  return canvasTex(512, 512, (c, W2, H2) => {
    c.fillStyle = '#7a6a60'; c.fillRect(0, 0, W2, H2);
    const r = rng(3);
    for (let row = 0; row < 32; row++) for (let i = -1; i < 9; i++) {
      const col = new THREE.Color(base).offsetHSL(0, 0, (r() - 0.5) * 0.08);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(i * 64 + (row % 2) * 32 + 2, row * 16 + 2, 60, 12);
    }
  }, { repeat: [w / 4, h / 4] });
}

// the smoke tent: a canvas wall tent with a pitched roof, guy ropes and pegs, the front flap tied back
function tent() {
  const g = new THREE.Group(), cv = matte('#e4dcc4', 0.85, { side: THREE.DoubleSide }), W0 = 3.2, D0 = 2.8, H0 = 1.8;
  g.add(M(new THREE.PlaneGeometry(W0, H0), cv, { at: [0, H0 / 2, -D0 / 2] }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(D0, H0), cv, { at: [s * W0 / 2, H0 / 2, 0], rot: [0, Math.PI / 2, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(W0 * 0.32, H0), cv, { at: [s * W0 * 0.34, H0 / 2, D0 / 2] }));
  const half = W0 / 2, rh = 1.1, sl = Math.hypot(half, rh);
  for (const s of [-1, 1]) { const roof = G(M(new THREE.PlaneGeometry(sl + 0.2, D0 + 0.3), cv, { rot: [-Math.PI / 2, 0, 0] })); roof.position.set(s * half / 2, H0 + rh / 2, 0); roof.rotation.z = -s * Math.atan2(rh, half); g.add(roof); }
  // gables
  const gab = new THREE.Shape([new THREE.Vector2(-half, 0), new THREE.Vector2(half, 0), new THREE.Vector2(0, rh)]);
  for (const z of [-D0 / 2, D0 / 2]) g.add(M(new THREE.ShapeGeometry(gab), cv, { at: [0, H0, z] }));
  // the flap tied back, poles, ropes, pegs
  for (const s of [-1, 1]) g.add(M(new THREE.ConeGeometry(0.22, H0, 3), matte('#d8ceb2', 0.85), { at: [s * 0.55, H0 / 2, D0 / 2 + 0.08], rot: [0, 0, s * 0.08] }));
  g.add(M(cyl(0.04, H0 + rh + 0.4, 8), matte('#7a5a3a', 0.8), { at: [0, (H0 + rh + 0.4) / 2, D0 / 2 + 0.02] }));
  for (const s of [-1, 1]) for (const z of [-0.9, 0.9]) {
    g.add(M(pipe([[s * half, H0, z], [s * (half + 1.1), 0.05, z]], 0.008, 4, 2), matte('#c9b48a', 0.9)));
    g.add(M(cyl(0.03, 0.3, 6), matte('#7a5a3a', 0.8), { at: [s * (half + 1.1), 0.1, z] }));
  }
  // a dark doorway inside
  g.add(M(new THREE.PlaneGeometry(1.0, H0 - 0.05), matte('#2a2426', 1), { at: [0, H0 / 2, D0 / 2 - 0.3], cast: false }));
  return g;
}
// a hose reel cart: two big red wheels, a drum wound with hose, a handle, a brass nozzle
function hoseReel() {
  const g = new THREE.Group(), red = paint('#c4302b', { roughness: 0.3 });
  for (const z of [-0.6, 0.6]) {
    g.add(M(new THREE.TorusGeometry(0.75, 0.05, 8, 32), red, { at: [0, 0.78, z] }));
    for (let i = 0; i < 6; i++) g.add(M(rbox(0.04, 1.5, 0.04, 0.01), red, { at: [0, 0.78, z], rot: [0, 0, (i * Math.PI) / 6] }));
    g.add(M(cyl(0.1, 0.12, 14), brass(0.2), { at: [0, 0.78, z], rot: [Math.PI / 2, 0, 0] }));
  }
  g.add(M(cyl(0.42, 1.0, 24), matte('#d9c9a0', 0.8), { at: [0, 0.78, 0], rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 6; i++) g.add(M(new THREE.TorusGeometry(0.43, 0.04, 6, 24), matte('#c9b48a', 0.8), { at: [0, 0.78, -0.42 + i * 0.17] }));
  g.add(M(pipe([[0.1, 0.78, 0], [1.2, 0.9, 0], [1.6, 0.9, 0]], 0.03, 6, 10), red));
  g.add(M(cyl(0.05, 0.4, 10, 0.02), brass(0.2), { at: [0.5, 0.36, 0.55], rot: [0, 0, 1.3] }));
  return g;
}
function hydrant() {
  const g = new THREE.Group(), red = paint('#c4302b', { roughness: 0.3 });
  g.add(M(lathe([[0.16, 0], [0.16, 0.1], [0.12, 0.12], [0.12, 0.6], [0.15, 0.62], [0.13, 0.7], [0.08, 0.8], [0, 0.82]], 18), red));
  for (const s of [-1, 1]) g.add(M(cyl(0.05, 0.14, 10), brass(0.2), { at: [s * 0.15, 0.45, 0], rot: [0, 0, Math.PI / 2] }));
  return g;
}

export function buildDemo() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];

  // ---- the yard: cobbles, a curb, brick walls behind with windows, trees, poles ----
  g.add(M(new THREE.PlaneGeometry(200, 200), mapped(cobbleTex(), 0.8), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const wallA = M(new THREE.PlaneGeometry(40, 12), mapped(brickWall(40, 12), 0.9), { at: [0, 6, -7], cast: false });
  g.add(wallA);
  const wallB = M(new THREE.PlaneGeometry(30, 14), mapped(brickWall(30, 14, '#8a5a48'), 0.9), { at: [-16, 7, 4], rot: [0, Math.PI / 2, 0], cast: false });
  g.add(wallB);
  for (let i = 0; i < 9; i++) for (const y of [3.2, 6.6, 10]) {
    const x = -16 + i * 4;
    g.add(M(rbox(1.3, 1.9, 0.12, 0.03), paint('#e9dfc4'), { at: [x, y, -6.94] }), M(new THREE.PlaneGeometry(1.05, 1.65), matte(i % 3 ? '#3a4a5a' : '#5a6a7a', 0.2), { at: [x, y, -6.86], cast: false }));
    g.add(M(rbox(1.5, 0.14, 0.3, 0.02), matte('#c9b8a0', 0.8), { at: [x, y - 1.05, -6.85] }));
  }
  // a painted sign on the wall and a striped awning over a door
  g.add(M(new THREE.PlaneGeometry(7, 1.2), mapped(signTex([{ t: 'HARDWARE & SUPPLY' }], { w: 1024, h: 170, bg: '#2f5d50', fg: '#f1e6c8', border: '#f1e6c8' }), 0.7), { at: [6, 8.4, -6.9], cast: false }));
  const aw = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f1ede4' : '#2f6a5a'; c.fillRect(i * 32, 0, 32, h); } });
  g.add(M(new THREE.PlaneGeometry(4, 1.4), mapped(aw, 0.8, { side: THREE.DoubleSide }), { at: [-6, 4.6, -6.3], rot: [-0.9, 0, 0] }));
  g.add(M(rbox(1.6, 2.6, 0.15, 0.02), paint('#5a3a2a'), { at: [-6, 1.3, -6.92] }));
  const tr = rng(8);
  for (let i = 0; i < 4; i++) g.add(at(tree(6 + tr() * 2, 50 + i), -12 + i * 7.5 + tr(), 0, -5.2, tr() * 6));
  g.add(at(lampPole(4.8, false), 5.5, 0, 3.8, Math.PI), at(lampPole(4.8, false), -6.5, 0, 2.6, 0));
  // curb along the front of the walls
  g.add(M(rbox(40, 0.18, 1.6, 0.03), matte('#a8a0a0', 0.85), { at: [0, 0.09, -6.2] }));

  // ---- the tent, pouring smoke; a smudge pot of burning tar beside it ----
  const tn = tent();
  at(tn, 2.6, 0, -1.6, -0.25);
  g.add(tn);
  const pot = G(M(cyl(0.3, 0.5, 16, 0.25), iron(0.45), { at: [0, 0.25, 0] }), M(new THREE.TorusGeometry(0.3, 0.03, 6, 18), iron(0.4), { at: [0, 0.5, 0], rot: [Math.PI / 2, 0, 0] }));
  at(pot, 4.9, 0, -0.6);
  g.add(pot);
  const potFire = fire({ at: [4.9, 0.55, -0.6], size: 0.5, seed: 3, smoke: false });
  g.add(potFire.g);
  const tSmoke = [
    smoke({ at: [2.75, 1.4, -0.2], rate: 10, life: 4.5, rise: 0.8, drift: [0.4, 0.6], size: [0.6, 2.8], color: ['#3e3638', '#7a7076'], opacity: 0.6, seed: 4 }),
    smoke({ at: [2.6, 3.0, -1.6], rate: 6, life: 5, rise: 1.2, drift: [0.6, 0.2], size: [0.6, 3.2], color: ['#4a4244', '#8a8086'], opacity: 0.45, seed: 5 }),
    smoke({ at: [4.9, 0.9, -0.6], rate: 7, life: 4, rise: 1.4, drift: [0.4, 0.1], size: [0.3, 2.0], color: ['#2a2426', '#6a6066'], opacity: 0.55, seed: 6 }),
  ];
  tSmoke.forEach((s) => g.add(s.g));
  // fire gear and dressing round the yard
  g.add(at(hoseReel(), 6.4, 0, 1.8, -0.5), at(hydrant(), 6.6, 0, -2.8), at(ladder(3.2), 7.6, 0, -3.6, 0.2), at(bucket('#c4302b'), 4.2, 0, 0.6), at(bucket('#c4302b'), 4.45, 0, 0.9), at(bucket(), 1.0, 0, -0.4));
  g.add(at(drum('#5d6b74'), -3.2, 0, -3.8), at(crate(0.7, 12), -4.2, 0, -3.6, 0.3), at(crate(0.5, 13), -4.1, 0.7, -3.6, -0.1), at(coil(0.36, 5, '#c9a86a'), 5.6, 0, -1.2));
  const bench = G(M(rbox(2.2, 0.08, 0.5, 0.02), matte('#8a6a48', 0.8), { at: [0, 0.48, 0] }), ...[-0.9, 0.9].map((x) => M(rbox(0.08, 0.48, 0.45, 0.01), iron(0.4), { at: [x, 0.24, 0] })));
  g.add(at(bench, -5.2, 0, -1.8, 0.2));
  // a pennant line strung from the lamp to the wall
  const pts = [], n = 14;
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([5.5 + (-1 - 5.5) * u, 4.6 - Math.sin(u * Math.PI) * 0.7 + (5.5 - 4.6) * u * 0, 3.8 + (-6.8 - 3.8) * u]); }
  g.add(M(pipe(pts, 0.01, 4, 40), matte('#3a3036', 0.8), { cast: false }));
  for (let i = 1; i < n; i++) g.add(M(new THREE.ConeGeometry(0.16, 0.4, 3), matte(['#c4302b', '#f1ede4', '#26407e'][i % 3], 0.8), { at: [pts[i][0], pts[i][1] - 0.2, pts[i][2]], rot: [Math.PI, 0, 0] }));
  const rs = rng(19);
  g.add(scatter(new THREE.IcosahedronGeometry(0.05, 0), matte('#5a5048', 0.95), 300, (i, o) => { o.position.set((rs() - 0.5) * 20, 0.02, -5 + rs() * 12); o.scale.setScalar(0.5 + rs()); }, { colors: ['#5a5048', '#7a6e62', '#4a423c'] }));

  // ---- people ----
  // Morgan in his hood, out of the tent, showing the tail; firefighters watch; the officer in front
  const MG = [2.05, 0, 0.75];
  const mg = add('mg', HOODED(MORGAN), { at: MG, yaw: -0.85, face: 'smug' });
  wearHood(mg.actor);
  mg.at(-10).lookAt([0.4, 1.5, 4.6], { dur: Infinity });
  mg.at(W.garrett - 0.2).wave({ hand: 'R', dur: 1.0 });
  mg.at(W.demonstrate).point([MG[0] + 0.55, 0.12, MG[2] - 0.3], { hand: 'L', hold: 1.3 }).lookAt([MG[0] + 0.6, 0.2, MG[2] - 0.2], { dur: 1.0 });
  mg.at(W.hood2 + 0.3).lookAt([0.2, 1.5, 5], { dur: 1.4 }).nod(1);
  const f1 = add('fire1', FIREMAN, { at: [3.35, 0, 0.35], yaw: -0.7, face: 'stern' });
  const f2 = add('fire2', FIREMAN2, { at: [4.15, 0, 0.9], yaw: -0.9, face: 'calm' });
  const by = add('lady', LADY, { at: [0.35, 0, 0.35], yaw: 0.9, face: 'wide' });
  f1.at(-10).lookAt(mg, { dur: Infinity });
  f2.at(-10).lookAt(mg, { dur: Infinity });
  f1.at(W.firefighters - 0.3).nod(2).face('smug');
  f2.at(W.hood2).gasp(0.8);
  by.at(-10).lookAt(mg, { dur: Infinity });
  const of = add('officer', POLICE, { at: [-0.7, 0, 3.4], yaw: 0.25, face: 'calm' });
  of.at(-10).lookAt([-0.4, 1.5, 7], { dur: 1.2 });
  of.at(W.remembered - 0.2).face('think').lookAt([0.2, 1.7, 7], { dur: Infinity });
  of.at(W.morgan).nod(1);
  const kid = add('boy', { costume: { kind: 'plain', color: '#c9a040' }, hat: 'cap', hatOpt: { color: '#5a4a3a' }, D: 0.48 }, { at: [0.95, 0, -0.05], yaw: 0.7, face: 'happy' });
  kid.at(-10).lookAt(mg, { dur: Infinity });

  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 3, size: 0.2, color: '#b9ae9e', life: 0.5, spread: 0.2, opacity: 0.25, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [2.05, 1.85, 1.05], size: 0.6, t0: W.garrett + 0.3 }, { at: [6.4, 1.2, 2.3], size: 0.5, t0: CUT.s4 + 1, every: 2.5 }]);
  g.add(stars.g);
  timed.push((t) => { potFire.update(t); tSmoke.forEach((s) => s.update(t)); dust.update(t); stars.update(t); });

  const shots = [
    { name: 'demo: the officer remembers Morgan showing his hood to firefighters', from: CUT.s4, to: CUT.s5, in: 'flash', mood: SUN, shadow: 16,
      T: [CUT.s4, W.remembered + 0.3, W.inventor, W.garrett + 0.2, W.demonstrate + 0.3, W.firefighters, CUT.s5],
      pos: [[-0.75, 1.55, 6.6], [-0.4, 1.6, 7.2], [0.6, 1.7, 7.4], [1.5, 1.7, 6.0], [1.0, 1.4, 4.8], [1.6, 1.5, 5.6], [1.8, 1.55, 5.9]],
      look: [[-0.7, 1.35, 3.4], [-0.55, 1.3, 3.2], [1.0, 1.25, 1.8], [2.0, 1.2, 0.9], [1.85, 0.75, 0.6], [2.3, 1.15, 0.9], [2.3, 1.15, 0.95]],
      fov: [32, 32, 34, 34, 36, 38, 38], focus: [3.3, 4.0, 5.8, 5.2, 4.2, 4.7, 4.9], K: 80, band: 0.05 },
  ];
  const labels = [
    ['GARRETT MORGAN', { at: [MG[0], 2.4, MG[2]], from: W.garrett, to: W.demonstrate - 0.1, size: 0.05 }],
    ['SAFETY HOOD', { at: [MG[0] - 0.1, 2.25, MG[2]], from: W.hood2, to: CUT.s5 - 0.05, size: 0.05, rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
    events: () => cast.events(),
  };
}
