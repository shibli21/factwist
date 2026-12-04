// 099 place: THE BARRIER. The three openings into the lagoon, 78 gates across them, the open sea on the +z side (choppy, its level
// is outsideLevel(t)) and the calm lagoon on the -z side (always 0.25 m). Two flights (timing.json CUT):
//   barrier 34.12  "one gate is not enough, so you build seventy-eight": all four rows of gates are dropped onto the seabed
//                  at once and a counter climbs to 78; "they rise together"; they sink again ("you can't raise them for every
//                  tide"); a tide pole shows the forecast marker climbing to 110 CM; the gates rise once more
//   aerial 46.22   "In October 2020, they rose for the first time, and the sea stayed outside": from high above, the gates
//                  stand up and the sea outside stands higher than the lagoon; MOSE and VENICE; and at the end the gates
//                  lie down as the tide goes and stand up again as it comes
// The rows: Lido has two (21 and 20), Malamocco 19, Chioggia 18 = 78 gates (the split is never printed).
import * as THREE from 'three';
import { paint, matte, iron, mapped, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, tree } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { sm, back, keyed, makeGateRow, makeLandBlock, dressLand, makeShip, makeBricola, makeTidePole, makeVHouse, makeCampanile, makeBasilica, rocks, PITCH, GT } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const day = (az, el, hazeD = 0.0009) => ({ ...sunAt(MOOD.DAY, az, el), sunI: 2.7, haze: '#d4e3ee', gnd: '#bcd3e2', hazeD });
const BED = -5, IN = 0.25;

// the sea outside (m above the datum): calm, up for a test, down again, the forecast tide, 2020, and the last tide
const OUT = [[0, IN], [40.7, IN], [41.5, 0.95], [41.9, 0.95], [42.9, IN], [45.2, IN], [46.0, 1.4], [46.2, 1.4], [46.21, IN], [48.4, IN], [49.4, 1.5], [54.2, 1.5], [55.4, IN], [55.7, IN], [56.7, 1.55]];
export const outsideLevel = (t) => keyed(OUT, t);
// the gates' tilt, 0 = flat .. 1 = upright (the same for every gate; each has a tiny delay so the rise ripples)
const UP = [[0, 0], [40.04, 0], [41.2, 1], [41.9, 1], [42.9, 0], [45.0, 0], [45.9, 1], [46.2, 1], [46.21, 0], [47.72, 0], [48.9, 1], [54.3, 1], [55.3, 0], [55.7, 0], [56.5, 1]];
const tilt = (t, d = 0) => 1.43 * keyed(UP, t - d);

const ROWS = [ // [centre x, z, count]
  [-105, 0, 21], [-105, -14, 20], [0, 0, 19], [100, 0, 18],
];

export function buildBarrier() {
  const g = new THREE.Group(), timed = [];
  const R = rng(17);
  // seabed, sills, the two seas, the land
  g.add(M(new THREE.PlaneGeometry(3400, 3400), matte('#86bdb0', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, BED - 0.02, -200], cast: false }));
  const seaOut = makeSea({ size: 3000, swell: 44, ripple: 20, color: '#2a96b8', chop: 0.8, patches: 0.1, rough: 0.1, env: 1.0, flow: [[0.01, 0.02], [-0.02, 0.03]], seed: 5 });
  seaOut.mat.transparent = true; seaOut.mat.opacity = 0.55; seaOut.mat.depthWrite = false;
  seaOut.mesh.position.z = 1500;
  g.add(seaOut.mesh);
  const seaIn = makeSea({ size: 3000, swell: 70, ripple: 30, color: '#34a3c0', chop: 0.1, patches: 0.0, rough: 0.07, env: 1.0, flow: [[0.003, 0.008], [-0.008, 0.012]], seed: 3 });
  seaIn.mat.transparent = true; seaIn.mat.opacity = 0.72; seaIn.mat.depthWrite = false;
  seaIn.mesh.position.z = -1500;
  g.add(seaIn.mesh);
  timed.push((t) => { seaOut.update(t); seaOut.mesh.position.y = outsideLevel(t); seaIn.update(t); seaIn.mesh.position.y = IN; });
  const LIDO = [-132.3, -77.7], MAL = [-24.7, 24.7], CHI = [76.6, 123.4];
  for (const [x0, x1] of [LIDO, MAL, CHI]) {
    g.add(M(new THREE.BoxGeometry(x1 - x0 + 6, 0.3, 36), matte('#a9a594', 0.85), { at: [(x0 + x1) / 2, BED + 0.1, -2] }));
    g.add(rocks([x0 + 2, -8, x1 - 2, 14], 200, 11 + Math.round(x0), BED, 0.8, ['#a29c8b', '#8b8678', '#b3ad9a']));
  }
  const blocks = [[-420, LIDO[0], 1], [LIDO[1], MAL[0], 1], [MAL[1], CHI[0], 1], [CHI[1], 420, 1]];
  blocks.forEach(([x0, x1], i) => {
    g.add(makeLandBlock(x0, x1, -150, 230, { top: 3.0, bottom: BED - 1, seed: 7 + i }));
    dressLand(g, { top: 3.0, x0, x1, z0: -150, z1: 230, seed: 40 + i * 9, side: i % 2 ? -1 : 1, lighthouseAt: i === 1 ? [(x0 + x1) / 2, 215] : null });
  });
  for (const [x0, x1] of [[LIDO[1], MAL[0]], [MAL[1], CHI[0]]]) g.add(M(rbox(x1 - x0, 5.4, 60, 0.5), matte('#a39d8c', 0.9), { at: [(x0 + x1) / 2, 0.0, 255] }));
  // bricole lines marking the channels
  const bric = [];
  for (const cx of [-105, 0, 100]) for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const b = makeBricola(); at(b, cx + s * (cx === 0 ? 20 : 24), 0, 24 + i * 14); g.add(b); bric.push(b); }
  timed.push((t) => bric.forEach((b) => { b.position.y = outsideLevel(t) - 0.15; }));

  // ---- the gates ----
  const spots = [], info = [];
  ROWS.forEach(([cx, z, n], r) => { for (let i = 0; i < n; i++) { spots.push({ x: cx + (i - (n - 1) / 2) * PITCH, y: BED + GT / 2 + 0.3, z, yaw: 0 }); info.push({ r, k: i }); } });
  const row = makeGateRow(spots);
  g.add(row.g);
  const T0 = W.n78 - 0.2, DT = 0.168;
  const t0 = info.map(({ k, r }) => T0 + k * DT + r * 0.012);
    timed.push((t) => {
    for (let i = 0; i < spots.length; i++) {
      const s = (t - t0[i]) / 0.4, k = back(s), d = (info[i].k % 7) * 0.025 + info[i].r * 0.04;
      row.set(i, t >= t0[i] ? tilt(t, d) : 0, 9 * (1 - k), t >= t0[i]);
    }
    row.commit();
  });

  // foam where the open sea breaks on the standing gates
  const foamTex = canvasTex(256, 64, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 520; i++) { c.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * ((i * 37) % 10) / 10})`; c.beginPath(); c.ellipse((i * 97) % w, (i * 53) % h, 3 + (i % 6), 2 + (i % 3), 0, 0, 6.3); c.fill(); } });
  const foams = ROWS.map(([cx, z, n]) => { const m = M(new THREE.PlaneGeometry(n * PITCH + 4, 4.5), new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, depthWrite: false, fog: false }), { at: [cx, 0.3, z + 2.6], rot: [-Math.PI / 2, 0, 0], cast: false }); m.userData.floats = true; g.add(m); return m; });
  timed.push((t) => foams.forEach((m, i) => { const k = sm((tilt(t, 0) / 1.43 - 0.8) / 0.2) * (outsideLevel(t) > 0.6 ? 1 : 0); m.visible = k > 0.01 && ROWS[i][1] === 0; m.position.y = outsideLevel(t) + 0.08; m.material.opacity = 0.9 * k; }));

  // ---- the tide pole, the forecast marker, the 110 CM line ----
  const pole = makeTidePole(3.6, 0);
  at(pole, -80.4, 0, 14, 0);
  g.add(pole);
  g.add(M(rbox(0.3, 6.5, 0.3, 0.04), iron(0.4), { at: [-80.4, -2.9, 14] }));
  const mark = G(M(new THREE.BoxGeometry(2.4, 0.14, 0.3), glow('#ffd23a', 2.6), { cast: false }), M(new THREE.BoxGeometry(0.16, 0.7, 0.3), glow('#ffd23a', 2.6), { at: [-1.1, 0, 0], cast: false }));
  mark.userData.floats = true;
  g.add(mark);
  const line = M(new THREE.BoxGeometry(1, 0.1, 0.1), glow('#ffd23a', 2.4), { cast: false });
  line.userData.floats = true;
  g.add(line);
  timed.push((t) => {
    const y = keyed([[W.forecast, 0.55], [W.n110 + 0.25, 1.1]], t), on = t >= W.forecast - 0.2 && t < CUT.aerial;
    mark.visible = line.visible = on;
    mark.position.set(-79.2, y, 14.3);
    const k = sm((t - (W.n110 - 0.1)) / 0.7);
    line.scale.x = Math.max(0.01, 60 * k); line.position.set(-80.4 + 30 * k, 1.1, 14.3);
    line.visible = on && t >= W.n110 - 0.1;
  });

  // ---- ships outside waiting and one in the lagoon ----
  const ships = [[-60, 150, 0.5, 'ferry', '#c93a35', 2], [40, 210, 2.6, 'container', '#27406b', 4], [150, 120, 1.6, 'ferry', '#2f7d5b', 6], [-30, -130, 1.2, 'container', '#a8452d', 9], [70, -90, 0.2, 'ferry', '#27406b', 8]];
  const shipObjs = ships.map(([x, z, ry, kind, hull, seed]) => { const s = makeShip({ kind, L: kind === 'ferry' ? 30 : 36, hull, seed }); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s); return { s, x, z, ry, out: z > 0 }; });
  timed.push((t) => shipObjs.forEach(({ s, x, z, ry, out }, i) => { const b = bob(t, i + 1, out ? 1.2 : 0.4); s.position.set(x, (out ? outsideLevel(t) : IN) + 0.05 + b.y * 0.15, z); s.rotation.set(b.pitch * (out ? 0.5 : 0.15), ry, b.roll * (out ? 0.5 : 0.15), 'YXZ'); }));

  // ---- Venice on the far side of the lagoon ----
  const cityZ = -430;
  g.add(M(new THREE.BoxGeometry(520, 6, 90), matte('#cdc4ae', 0.85), { at: [0, -1.6, cityZ - 20], cast: false }));
  const walls = ['#ecd2ad', '#f0c7a6', '#e9d9a8', '#f2e4c8', '#e6b99a', '#d9dcc4'], roofs = ['#b9532f', '#a8452d', '#c2603a', '#8f4a36'];
  for (let i = 0; i < 90; i++) { const h = makeVHouse({ w: 18 + R() * 8, d: 14 + R() * 8, h: 16 + R() * 10, wall: walls[i % 6], roof: roofs[i % 4], lite: true }); h.position.set(-240 + (i % 30) * 16.5 + R() * 4, 1.4, cityZ - 6 - Math.floor(i / 30) * 22 - R() * 6); g.add(h); }
  const camp = makeCampanile(96); at(camp, 30, 1.4, cityZ - 40); camp.scale.setScalar(1.4); g.add(camp);
  const bas = makeBasilica(); at(bas, -40, 1.4, cityZ - 30); bas.scale.setScalar(1.8); g.add(bas);
  for (const [x, z, s] of [[-200, -330, 40], [210, -300, 50], [-260, -250, 34]]) { g.add(M(new THREE.CylinderGeometry(s, s * 1.3, 4.6, 24), matte('#7a9650', 0.95), { at: [x, -1.6, z], cast: false })); for (let i = 0; i < 5; i++) { const tr = tree(8 + R() * 3, i + 20 + x); at(tr, x + (R() - 0.5) * s, 0.7, z + (R() - 0.5) * s, R() * 6); tr.scale.setScalar(1.6); g.add(tr); } }

  // ---- flights ----
  const shots = [
    { name: 'barrier: the gates are dropped in and counted; they rise together; the forecast marker; the pole', from: CUT.barrier, to: CUT.aerial, in: 'cut', mood: day(-25, 40), shadow: 200, hazeD: 0.0007,
      T: [CUT.barrier, 36.0, 38.0, 40.0, 41.6, 43.0, 44.4, CUT.aerial],
      pos: [[-30, 150, 260], [-24, 135, 235], [-12, 120, 210], [0, 70, 130], [-45, 42, 106], [-78, 24, 74], [-86, 8, 40], [-87, 6, 32]],
      look: [[0, 0, -10], [0, 0, -6], [0, 0, 0], [0, 2, 0], [-60, 2, 4], [-79, 1.8, 10], [-80.4, 1.8, 14], [-80.4, 1.8, 14]],
      fov: [50, 50, 50, 50, 48, 44, 40, 38], focus: [300, 270, 245, 150, 98, 62, 26, 20], K: 60, band: 0.02, pace: 'push', drift: 0.2 },
    { name: 'aerial: 2020, the gates stand up, the sea stays outside; MOSE and VENICE; the last tide', from: CUT.aerial, to: CUT.end, in: 'cut', mood: day(60, 44), shadow: 220, hazeD: 0.0006,
      T: [CUT.aerial, 48.6, 51.2, 53.6, 55.6, CUT.end],
      pos: [[10, 95, 175], [0, 110, 200], [0, 128, 225], [-20, 135, 235], [-12, 115, 205], [-8, 105, 190]],
      look: [[0, 0, -20], [0, 0, -30], [0, 0, -60], [0, 0, -70], [0, 0, -40], [0, 0, -30]],
      fov: [50, 50, 50, 50, 50, 50], focus: [200, 225, 260, 270, 235, 215], K: 60, band: 0.02, pace: 'push', drift: 0.2 },
  ];
  // the counter: one pill per step of the count, each shown until the next (4 gates drop in at every step)
  const counts = [], steps = [];
  for (let k = 0; k < 21; k++) { counts.push(ROWS.reduce((a, [, , n]) => a + Math.min(n, k + 1), 0)); steps.push(T0 + k * DT + 0.06); }
  const counter = counts.map((n, k) => (n === 78 && k === counts.indexOf(78) ? null : [String(n), { at: [-105, 17, 4], from: steps[k], to: counts[k + 1] === 78 || k === 20 ? steps[k + 1] ?? steps[k] + DT : steps[k + 1], size: 0.085, rim: '#f2b24a' }])).filter(Boolean);
  const k78 = counts.indexOf(78);
  const labels = [
    ...counter,
    ['78 GATES', { at: [-105, 17, 4], from: steps[k78], to: W.three + 1.6, size: 0.075, rim: '#f2b24a' }],
    ['3 OPENINGS', { at: [0, 16, 6], from: W.three, to: W.together + 0.2, size: 0.07, rim: '#7fc4f0' }],
    ['110 CM', { at: [-80.4, 5.2, 14], from: W.n110, to: CUT.aerial - 0.05, size: 0.074, rim: '#f2b24a' }],
    ['2020', { at: [-20, 24, 0], from: W.y2020, to: W.rose2 + 1.4, size: 0.07, rim: '#f2b24a' }],
    ['SEA STAYS OUT', { at: [0, 22, 20], from: W.outside - 0.4, to: W.mose - 0.1, size: 0.062, rim: '#49d67c', icon: 'tick' }],
    ['MOSE', { at: [0, 26, 0], from: W.mose, to: W.venice - 0.05, size: 0.08, rim: '#f2b24a' }],
    ['VENICE', { at: [0, 70, -440], from: W.venice, to: W.built - 0.15, size: 0.08 }],
    ['ONLY WHEN THE SEA COMES', { at: [0, 24, 0], from: W.sea - 0.6, to: CUT.end - 0.05, size: 0.056, rim: '#7fc4f0' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
