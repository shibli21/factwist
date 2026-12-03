// 054 place: the PLATEAU before the railway. Two spots on one bare plateau under the snow peaks:
//   PASS     x = 0     flight 2 (CUT.s2), 2001: survey stakes run up to the pass; a surveyor at his instrument, a
//                      labourer driving a stake, a third man far up the line with a ranging pole; a cairn with the
//                      pass sign. The camera pushes up the stake line and rises toward the sign and the peaks.
//   STATION  x = SX    flight 3 (CUT.s3), 1988: the end of the line. An old green coach, a water tower, a buffer stop;
//                      Paul Theroux on a bench writes in his notebook, then points his pen at the Kunlun Range behind
//                      him; "the mountains were not the worst part": the camera sinks to the frost-cracked ground.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, glass, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pebbles, tufts, rng, signTex, plankTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { plateauGround, peaks, earthTex, gravelTex, DRY, GAUGE, stake, theodolite, oldCoach, waterTower, bufferStop, bench, notebook, drumsRow, wheelbarrow, THEROUX, SURVEYOR, LABOURER } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SX = 600; // the station spot
const HIGH = sunAt({ ...MOOD.DAY, hazeD: 0.0026, top: '#3f7ed0', sunI: 2.4, sat: 1.12 }, 25, 42);
const OLD = sunAt({ ...MOOD.GOLDEN, hazeD: 0.0018, exposure: 1.08, sat: 1.1 }, 35, 26);

function cairn(seed) {
  const g = new THREE.Group(), r = rng(seed), mat = new THREE.MeshStandardMaterial({ color: '#8a8290', roughness: 0.9, flatShading: true });
  for (let i = 0; i < 26; i++) { const k = i / 26, s = 0.28 + r() * 0.2; g.add(M(new THREE.DodecahedronGeometry(s, 0), mat, { at: [(r() - 0.5) * 2.2 * (1 - k), k * 1.5 + 0.2, (r() - 0.5) * 2.2 * (1 - k)], rot: [r() * 3, r() * 3, r() * 3], scale: [1, 0.7, 1] })); }
  return g;
}
function passSign() {
  const g = new THREE.Group();
  for (const x of [-1.2, 1.2]) g.add(M(rbox(0.16, 3.2, 0.16, 0.03), steel(0.35), { at: [x, 1.6, 0] }));
  g.add(M(rbox(3.0, 1.5, 0.08, 0.05), paint('#2f5aa0', { roughness: 0.3 }), { at: [0, 2.7, 0] }));
  g.add(M(new THREE.PlaneGeometry(2.8, 1.3), mapped(signTex(['TANGGULA PASS', '5072 M'], { w: 512, h: 240, bg: '#2f5aa0', fg: '#f4f1e8', border: '#f4f1e8' }), 0.4), { at: [0, 2.7, 0.045], cast: false }));
  return g;
}
// an earth bank being built, along z from z0 to z1 (no track yet), with tyre ruts
function earthBank(z0, z1, h = 1.2) {
  const s = new THREE.Shape();
  s.moveTo(-4.4, 0); s.lineTo(-2.4, h); s.lineTo(2.4, h); s.lineTo(4.4, 0); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: z0 - z1, bevelEnabled: false });
  geo.translate(0, 0, z1);
  const t = earthTex(5, '#9a8058'); t.repeat.set(0.3, 0.3);
  return M(geo, mapped(t, 0.95), { cast: false });
}
function dumpTruck(color = '#d0602a') {
  const g = new THREE.Group(), body = paint(color, { roughness: 0.25 });
  g.add(M(rbox(2.2, 1.7, 2.3, 0.15), body, { at: [2.4, 1.75, 0] }), M(rbox(0.06, 0.8, 1.9, 0.03), glass('#24303a', 0.9), { at: [3.52, 2.15, 0], cast: false }));
  g.add(M(rbox(4.0, 1.2, 2.4, 0.08), paint('#8a8a90', { roughness: 0.4 }), { at: [-0.9, 1.75, 0] }), M(new THREE.SphereGeometry(1.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mapped(earthTex(6, '#9a8058'), 0.95), { at: [-0.9, 2.3, 0], scale: [1.5, 0.4, 0.9] }));
  g.add(M(rbox(6.4, 0.35, 1.4, 0.05), iron(0.5), { at: [0.6, 0.95, 0] }));
  for (const x of [2.6, -0.6, -2.0]) for (const s of [-1, 1]) g.add(M(cyl(0.55, 0.4, 20).rotateX(Math.PI / 2), matte('#1d1c22', 0.7), { at: [x, 0.55, s * 1.05] }), M(cyl(0.28, 0.42, 14).rotateX(Math.PI / 2), steel(0.3), { at: [x, 0.55, s * 1.06] }));
  return g;
}
// a frost-cracked patch of ground: a pale icy crust with dark cracks
function frostPatch(seed) {
  const tex = canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed);
    const gr = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(226,236,246,0.95)'); gr.addColorStop(0.7, 'rgba(206,216,228,0.75)'); gr.addColorStop(1, 'rgba(206,216,228,0)');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(40,34,40,0.8)'; c.lineWidth = 3;
    for (let i = 0; i < 14; i++) { let x = w / 2 + (r() - 0.5) * 60, y = h / 2 + (r() - 0.5) * 60; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; c.lineTo(x, y); } c.stroke(); }
  });
  return M(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.15, clearcoat: 1, depthWrite: false }), { rot: [-Math.PI / 2, 0, 0], cast: false });
}

export function buildPlateau() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  g.add(plateauGround(2400, 1600, 21));
  g.add(peaks({ x0: -700, x1: 1300, z: -420, n: 18, hMin: 120, hMax: 260, seed: 22 }));
  g.add(peaks({ x0: SX - 520, x1: SX + 60, z: -280, n: 7, hMin: 90, hMax: 150, seed: 26, snow: 0.62 }));
  g.add(peaks({ x0: -700, x1: 1300, z: -760, n: 12, hMin: 200, hMax: 360, seed: 23, snow: 0.58 }));
  for (const [x, z, sx, sy] of [[-60, -150, 90, 22], [70, -190, 120, 30], [SX - 80, -170, 110, 12], [SX + 90, -210, 130, 34]]) g.add(M(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), matte('#8f7f5e', 1), { at: [x, -1, z], scale: [sx, sy, 50], cast: false }));

  // ================= PASS, 2001 =================
  for (let z = 6; z > -60; z -= 4) g.add(at(stake(z % 8 ? '#e0402e' : '#f2c22e'), 0.05, 0, z, 0.3));
  g.add(earthBank(-18, -140));
  g.add(at(dumpTruck(), -9, 0, -30, 0.5), at(dumpTruck('#2f6fb0'), 10, 0, -60, -2.4));
  g.add(at(cairn(3), -3.4, 0, -36), at(passSign(), -3.4, 1.5, -36.6, 0.15));
  g.add(at(drumsRow(), 4.2, 0, -12, -0.4), at(wheelbarrow('#c4402e'), -2.6, 0, -9.5, 2.2));
  // a pile of more stakes and a coil of line beside the instrument
  for (let k = 0; k < 6; k++) g.add(M(rbox(0.06, 1.0, 0.06, 0.01), mapped(plankTex('#c9a070', 9, 1), 0.8), { at: [2.6 + k * 0.08, 0.05 + (k % 2) * 0.07, -4.4], rot: [Math.PI / 2, 0, 0.1 * k] }));
  g.add(M(new THREE.TorusGeometry(0.22, 0.04, 8, 20), paint('#f2c22e'), { at: [2.4, 0.04, -3.6], rot: [Math.PI / 2, 0, 0] }));
  const keepP = (x, z) => Math.abs(x) > 0.5 || z > 6;
  g.add(tufts([-30, -60, 30, 14], 5500, 24, keepP, DRY), pebbles([-20, -40, 20, 12], 2600, 25, ['#8a7a68', '#7d7884', '#a09078', '#6b6672']));
  const theo = theodolite();
  at(theo, 1.0, 0, -7.2, 0);
  g.add(theo);
  const surveyor = add('surveyor', SURVEYOR, { at: [1.55, 0, -7.05], yaw: -0.75, face: 'think' });
  surveyor.at(-5).lookAt([0.9, 1.58, -7.2], { dur: W.china - 0.2 + 5 });
  surveyor.at(-5).reach([1.12, 1.5, -7.12], { hand: 'R', hold: 4.2 });
  surveyor.at(W.china - 0.2).lookAt([1.2, 1.9, 4.0], { dur: 2.2 }).face('happy');
  surveyor.at(W.tibetan + 0.1).point([-3.4, 3.5, -36], { hand: 'L', hold: 1.6 }).lookAt([0.9, 1.9, 2.5], { dur: 3.0 }).face('happy');
  // a labourer drives a stake in on the line, facing us
  const lab = add('labourer', LABOURER, { at: [-0.45, 0, -6.3], yaw: 1.0, face: 'stern' });
  const mallet = G(ink(M(cyl(0.018, 0.55, 8), mapped(plankTex('#b08a52', 2, 1), 0.7), { at: [0, 0.18, 0] }), 0.01), ink(M(rbox(0.12, 0.12, 0.24, 0.02), paint('#5a4234', { roughness: 0.5 }), { at: [0, 0.44, 0] }), 0.01));
  g.add(mallet);
  cast.attach(mallet, -10, lab.actor.sockets.handR, 'tool');
  lab.at(-1).hammer([0.05, 1.0, -6.0], { times: [0.35, 1.15, 1.95, 2.75, W.china + 0.1, W.china + 0.9, W.tibetan - 0.2, W.tibetan + 0.6], hand: 'R', lift: 0.55 }).lookAt([0.05, 0.9, -6.0], { dur: 6.5 });
  lab.at(W.climb).lookAt([3.0, 2.0, 3.0], { dur: 2.5 }).face('calm');
  // far up the line, a man holds a ranging pole for the instrument
  const far = add('poleman', LABOURER, { at: [5.4, 0, -24], yaw: -0.2, face: 'calm' });
  const rod = G(...Array.from({ length: 5 }, (_, i) => M(cyl(0.025, 0.5, 8), paint(i % 2 ? '#f4f1e8' : '#e0402e'), { at: [0, 0.25 + i * 0.5, 0] })));
  g.add(rod);
  cast.attach(rod, -10, far.actor.sockets.handR, { grip: 'point', rot: [0, 0, 0], pos: [0, -1.0, 0.05] });
  far.at(-5).reach([5.3, 1.1, -23.6], { hand: 'R', hold: 30 });
  far.at(W.highest).wave({ hand: 'L', dur: 1.2 });

  // ================= STATION, 1988 =================
  const S = (x, y, z) => [SX + x, y, z];
  // the old line: wooden sleepers and rails along x, ending at the buffer stop
  const bt = gravelTex(31, '#8a8478'); bt.repeat.set(20, 1);
  g.add(M(rbox(94, 0.25, 3.2, 0.05), mapped(bt, 0.95), { at: S(-39, 0.12, 0) }));
  for (let x = -84; x < 4.5; x += 0.7) g.add(M(rbox(0.24, 0.12, 2.4, 0.02), mapped(plankTex('#6a4e38', 21, 1), 0.85), { at: S(x, 0.3, 0) }));
  for (const z of [-GAUGE / 2, GAUGE / 2]) g.add(M(rbox(89, 0.12, 0.08, 0.01), iron(0.45), { at: S(-40, 0.42, z) }));
  g.add(at(bufferStop(), SX + 5.2, 0.24, 0, 0));
  const coach = oldCoach();
  at(coach, SX - 12, 0.36, 0);
  g.add(coach);
  g.add(at(oldCoach('#5a3a2e'), SX - 30, 0.36, 0));
  g.add(at(waterTower(), SX - 17, 0, -8.5));
  // a low platform of packed earth with a stone edge, the bench, a lamp, a sack pile and a station bell
  g.add(M(rbox(26, 0.4, 4.2, 0.04), mapped(earthTex(33, '#9a8a6a'), 0.95), { at: S(-6, 0.2, 4.0) }), M(rbox(26, 0.42, 0.3, 0.04), matte('#a8a2a0', 0.8), { at: S(-6, 0.21, 1.95) }));
  const BY = 0.4; // the platform top
  const bn = bench(1.8);
  at(bn, SX + 1.6, BY, 4.6, 0);
  g.add(bn);
  g.add(G(M(cyl(0.06, 3.2, 10), iron(0.4), { at: S(-3.5, BY + 1.6, 5.4) }), M(rbox(0.36, 0.5, 0.36, 0.04), glass('#fff0c0', 0.6), { at: S(-3.5, BY + 3.3, 5.4) }), M(new THREE.ConeGeometry(0.3, 0.25, 4), iron(0.4), { at: S(-3.5, BY + 3.66, 5.4), rot: [0, 0.785, 0] })));
  for (let k = 0; k < 5; k++) g.add(M(new THREE.SphereGeometry(0.32, 12, 8), matte(['#c9b48a', '#b9a47a'][k % 2], 0.9), { at: S(-7 + (k % 3) * 0.6, BY + 0.25 + Math.floor(k / 3) * 0.4, 5.2 + (k % 2) * 0.2), scale: [1.3, 0.7, 0.9] }));
  g.add(G(M(rbox(0.1, 2.2, 0.1, 0.02), iron(0.4), { at: S(-1.2, BY + 1.1, 5.8) }), M(new THREE.SphereGeometry(0.16, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), paint('#c9a04a', { metalness: 0.6, roughness: 0.3 }), { at: S(-1.2, BY + 2.2, 5.8), rot: [Math.PI, 0, 0] })));
  // a suitcase by the bench
  g.add(M(rbox(0.6, 0.42, 0.22, 0.04), paint('#8a4a2a', { roughness: 0.35 }), { at: S(2.85, BY + 0.21, 4.9) }), M(rbox(0.18, 0.04, 0.04, 0.01), matte('#2a2228'), { at: S(2.85, BY + 0.45, 4.9) }));
  // frost-cracked ground in front of the platform; tufts, pebbles
  const fp = frostPatch(35);
  fp.position.set(SX + 2.2, 0.02, 8.2);
  g.add(fp);
  const keepS = (x, z) => z > 6.4 || z < -2.5;
  g.add(tufts([SX - 40, -20, SX + 30, 20], 5000, 36, keepS, DRY), pebbles([SX - 20, 6.4, SX + 15, 16], 2000, 37, ['#8a7a68', '#7d7884', '#a09078', '#6b6672']));

  const ther = add('theroux', THEROUX, { at: S(1.35, BY, 4.72), yaw: 0.25, face: 'think' });
  ther.at(-5).sit({ seat: 0.46 });
  const book = notebook();
  book.userData.floats = true; // on his knee
  const BOOK = S(1.42, BY + 0.62, 4.98);
  book.position.set(...BOOK);
  book.rotation.set(0.15, 0.25, 0);
  g.add(book);
  const pen = G(ink(M(cyl(0.008, 0.15, 8), paint('#1d1c22'), { at: [0, 0.06, 0] }), 0.006));
  g.add(pen);
  cast.attach(pen, -10, ther.actor.sockets.handR, 'pen');
  const PEAK = S(-75, 80, -15); // up and to his right, toward the range
  ther.at(CUT.s3 - 1).write([BOOK[0] - 0.04, BOOK[1] + 0.03, BOOK[2]], { hand: 'R', dur: W.kunlun - 0.3 - (CUT.s3 - 1) }).lookAt([BOOK[0], BOOK[1], BOOK[2]], { dur: W.theroux - CUT.s3 + 1 });
  ther.at(W.theroux).lookAt([SX + 6, 2.6, 13], { dur: 1.0 }).face('smug');
  ther.at(W.kunlun - 0.25).point(PEAK, { hand: 'R', hold: 2.4 }).lookAt([SX + 5, 2.4, 13], { dur: 2.6 }).face('smug');
  ther.at(W.never).shakeHead(2).face('smug');
  ther.at(W.lhasa + 0.3).lookAt([SX + 6, 2.6, 13], { dur: 3 }).face('happy');

  // dust on footfalls, chimney smoke from the coach stove
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'hit') dust.burst(e.t, e.pos, { count: 3, size: 0.25, color: '#c9b48a', life: 0.6, spread: 0.25, opacity: 0.35, seed: Math.round(e.t * 100) });
  const sm = smoke({ at: S(-12, 4.4, 0.6), rate: 3, life: 4, rise: 0.8, drift: [0.6, -0.2], size: [0.3, 1.6], color: ['#e8e2e0', '#b0aab4'], opacity: 0.35, seed: 3 });
  g.add(sm.g);
  timed.push((t) => { dust.update(t); sm.update(t); });

  const shots = [
    // 2001: up the stake line past the labourer and the surveyor, rising toward the pass sign and the peaks
    { name: 'plateau: 2001, surveying the pass at 5,072 m', from: CUT.s2, to: CUT.s3, in: 'cut', mood: HIGH, shadow: 30, hazeD: 0.0026, pace: 'push',
      T: [CUT.s2, W.y2001, W.tibetan, W.m5072, W.highest, CUT.s3],
      pos: [[1.05, 1.4, 4.6], [1.0, 1.42, 3.9], [0.95, 1.6, 2.4], [0.6, 2.2, -0.6], [0.3, 2.55, -3.2], [0.28, 2.6, -3.6]],
      look: [[0.5, 1.05, -5.0], [0.5, 1.05, -5.0], [0.6, 1.3, -8], [-1.6, 2.6, -30], [-3.0, 3.1, -36], [-3.1, 3.1, -36.5]],
      fov: [38, 38, 38, 34, 30, 30], focus: [7.4, 6.8, 8.4, 30, 33, 33], K: 55, band: 0.03 },
    // 1988: the end of the line; push to Theroux writing, he points his pen at the range; down to the frozen ground
    { name: 'plateau: 1988, Theroux at the end of the line', from: CUT.s3, to: CUT.s4, in: 'cut', mood: OLD, shadow: 26, hazeD: 0.004, pace: 'push',
      T: [CUT.s3, W.theroux, W.kunlun, W.lhasa, W.worst, CUT.s4],
      pos: [S(6.8, 2.0, 14.6), S(4.9, 1.75, 10.8), S(4.6, 1.9, 10.6), S(4.45, 1.95, 10.3), S(4.2, 2.0, 9.8), S(4.15, 2.0, 9.7)],
      look: [S(0.6, 1.5, 2.5), S(1.3, 1.4, 4.6), S(0.6, 3.0, 2.0), S(0.6, 3.0, 2.0), S(0.5, 3.1, 1.8), S(0.5, 3.1, 1.8)],
      fov: [36, 32, 40, 40, 40, 40], focusOn: S(1.35, 1.2, 4.75), K: 55, band: 0.03 },
  ];
  const labels = [
    ['2001', { at: [1.0, 2.6, -4.5], from: W.y2001, to: W.climb - 0.15, size: 0.07 }],
    ['5,072 M', { at: [-3.4, 5.4, -36.6], from: W.m5072, to: W.highest - 0.1, size: 0.07, icon: 'tri' }],
    ['HIGHEST RAILWAY ON EARTH', { at: [-3.4, 5.4, -36.6], from: W.highest, to: CUT.s3 - 0.05, size: 0.05 }],
    ['PAUL THEROUX · 1988', { at: S(1.3, 2.45, 4.6), from: W.paul, to: W.kunlun - 0.15, size: 0.05 }],
    ['KUNLUN RANGE', { at: S(-90, 70, -160), from: W.kunlun, to: W.but - 0.05, size: 0.06, icon: 'tri' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
