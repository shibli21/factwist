// 040 place: the BANK, a bare sandbank at low tide (flight CUT.bank, one long flight):
//   high over the breakers on its edge ("dangerous enough to need a light"); down to a man probing it: his iron rod
//   slides into the soft sand ("soft enough"); he looks round, there is no rock ("no handy rock"); along the bank to a
//   ship aground on it ("a ship could go aground there"); on to a stone tower that sinks and leans as the sand gives
//   way under it ("the sand couldn't carry the weight of a stone tower": what would happen, shown, not a real tower).
// The bank is an ellipse of sand round (25, 0), the sea at y = SEA all round it; the breakers roll in from -x.
import * as THREE from 'three';
import { paint, matte, mapped, steel, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, plankTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, glint } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { makeSailShip, rod } from '../ship.js';
import { sandGround, beachScatter, tidePool, waveTrain, stoneTower, lowHills, HANDS } from '../props.js';
import { aim, even } from '../path.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SEA = -0.3;
const SUN = sunAt({ ...MOOD.DAY, hazeD: 0.004 }, 20, 34);
const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const sandH = (x, z) => { const d = Math.hypot((x - 25) / 55, z / 30); return 0.05 * Math.sin(x * 0.17) * Math.cos(z * 0.13) + 0.03 * Math.sin(x * 0.6 + z * 0.4) - 3.2 * smooth(0.8, 1.25, d); };
const TOWER = [55, 0, -6], SHIP = [30, -23];
const sinkT = (t) => smooth(W.couldnt - 0.1, W.tower + 0.2, t); // the tower goes down from "couldn't" to "tower"
const ROD = [-0.21, 0.4]; // where the probe goes in, in front of the man
const rodDown = (t) => 0.82 * ease((t - (W.soft - 0.15)) / 1.0);

export function buildBank() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ================= sea, sand, far coast =================
  const sea = makeSea({ size: 1600, color: '#1c6f80', seed: 11, swell: 28, ripple: 5, chop: 0.9 });
  sea.mesh.position.y = SEA;
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  g.add(sandGround({ size: 260, seg: 160, height: sandH, seed: 6, tile: 7 }));
  g.add(at(lowHills({ w: 1400, h: 26, d: 180, n: 12, seed: 31 }), 200, -6, -640));
  g.add(at(lowHills({ w: 1600, h: 80, d: 300, n: 9, seed: 32, color: '#6a7a7e', color2: '#5e6e74' }), 900, -10, -200, Math.PI / 2));
  // the breakers on the bank's west edge, and surf further round
  const breakers = waveTrain({ sea, n: 5, x0: -80, x1: -26, z: 0, len: 80, speed: 3.2, height: 0.75, back: 3, front: 1.2, foam: 1, seed: 6, y: () => SEA });
  g.add(breakers.g);
  const surf = waveTrain({ sea, n: 4, x0: -30, x1: -5, z: 0, len: 90, speed: 2.6, height: 0.6, foam: 1, seed: 8, y: () => SEA });
  at(surf.g, 30, 0, -20, -Math.PI / 2);
  g.add(surf.g);
  timed.push((t) => { breakers.update(t); surf.update(t); });
  const spray = [[-24, 4], [-22, -14], [-25, 18]].map(([x, z], i) => smoke({ at: [x, SEA + 0.6, z], rate: 5, life: 1.5, rise: 1.6, drift: [1.2, 0.2], size: [0.8, 3.0], color: ['#ffffff', '#e2ecee'], opacity: 0.45, soft: true, seed: 20 + i }));
  spray.forEach((s) => { g.add(s.g); timed.push((t) => s.update(t)); });
  // a brig standing well off the bank, sailing slowly past
  const brig = makeSailShip({ L: 20, B: 6, masts: [[3.2, 15], [-3.4, 16]], name: 'ELIZA', hull: '#5a2a24', stripe: '#f2ead6', sails: 'set', seed: 6, boat: false });
  g.add(brig);
  timed.push((t) => { const b = bob(t, 6, 0.6); brig.position.set(-120 + 2.2 * t, SEA - 0.4 + b.y, 70); brig.rotation.set(b.roll - 0.05, 0.12, b.pitch); });

  // ================= the bank: pools, scatter, a few marks =================
  for (const [x, z, a, b] of [[-6, 6, 2.2, 1.1], [8, -5, 1.6, 0.8], [18, 8, 3, 1.4], [36, 4, 2.6, 1.2], [46, -14, 2, 1], [-10, -8, 2.6, 1.2], [26, -8, 1.8, 0.9]]) { const p = tidePool(a, b); p.position.set(x, sandH(x, z) + 0.02, z); g.add(p); }
  g.add(beachScatter([-14, -16, 14, 14], { n: 1800, seed: 3, y: sandH }), beachScatter([20, -30, 62, 14], { n: 2200, seed: 4, y: sandH }));

  // ================= the probe =================
  const man = cast.add('prober', makeStickman(HANDS[1]), { at: [0, 0, 0], yaw: -0.49, face: 'calm' });
  const probe = G(ink(M(cyl(0.022, 1.8, 8), steel(0.35), { at: [0, 0.9, 0] }), 0.01), ink(M(rbox(0.3, 0.04, 0.04, 0.01), steel(0.35), { at: [0, 1.78, 0] }), 0.008), M(new THREE.ConeGeometry(0.022, 0.08, 8), steel(0.35), { at: [0, -0.04, 0], rot: [Math.PI, 0, 0] }));
  g.add(probe);
  const TIP0 = -0.2;
  timed.push((t) => probe.position.set(ROD[0], TIP0 - rodDown(t), ROD[1]));
  const onRod = (h) => (t) => [ROD[0], TIP0 - rodDown(t) + h, ROD[1]];
  man.at(-5).reach(onRod(1.5), { hand: 'R', hold: W.soft + 1.3 + 5 }).reach(onRod(1.22), { hand: 'L', hold: W.soft + 1.3 + 5 });
  man.at(CUT.bank).lookAt(onRod(1.0), { dur: W.soft + 1.4 - CUT.bank }).face('think');
  man.at(W.soft - 0.15).face('shock', 0.9);
  man.at(W.there - 0.1).lookAt([-6, 1.4, 4], { dur: 0.6 }).after(0.6).lookAt([8, 1.4, 6], { dur: 0.6 });
  man.at(W.rock - 0.2).shrug(1.0).face('worried').lookAt([-4.5, 1.6, 8], { dur: 1.2 });
  const footprints = new THREE.Group();
  for (let i = 0; i < 9; i++) footprints.add(M(new THREE.CircleGeometry(0.07, 10), matte('#9a8460', 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0.8 + i * 0.55, 0.012, 1.1 + (i % 2) * 0.22 + i * 0.25], scale: [1, 1.6, 1], cast: false }));
  g.add(footprints);
  // his kit on the sand: a bag of tools, a coil of line, marker pegs
  g.add(at(G(M(rbox(0.6, 0.3, 0.3, 0.08), matte('#7a5a3a', 0.8), { at: [0, 0.15, 0] }), M(rbox(0.5, 0.04, 0.04, 0.01), steel(), { at: [0, 0.34, 0] })), 1.2, 0, -0.9, 0.5));
  for (const [x, z] of [[2.6, -1.2], [3.4, 0.6], [-1.8, -1.6]]) g.add(G(M(cyl(0.03, 0.9, 6), paint('#e9dcc0'), { at: [x, 0.45, z] }), M(new THREE.PlaneGeometry(0.3, 0.2), paint('#c23a30', { side: THREE.DoubleSide }), { at: [x + 0.15, 0.82, z], cast: false })));

  // ================= the ship aground =================
  const ship = makeSailShip({ L: 22, B: 6.4, masts: [[3.4, 17], [-3.6, 18]], name: 'JANE', hull: '#2e2a34', stripe: '#c9a24a', sails: 'furled', seed: 3, boat: false });
  at(ship, SHIP[0], -1.1, SHIP[1], 0.5);
  ship.rotation.z = -0.05;
  ship.rotation.x = 0.3; // heeled over on the sand
  g.add(ship);
  for (const [x, z, r] of [[33.5, -16, 0.4], [35.2, -15.2, -0.3], [27, -15, 0.8]]) g.add(at(crate(0.8, Math.round(x)), x, sandH(x, z) - 0.1, z, r));
  g.add(M(cyl(0.16, 9, 8), paint('#b88a52', { roughness: 0.5 }), { at: [24, sandH(24, -14) + 0.12, -14], rot: [0, 0.7, Math.PI / 2 - 0.05] })); // a broken spar
  const shipSpray = smoke({ at: [SHIP[0] + 2, 0.4, SHIP[1] - 5], rate: 6, life: 1.4, rise: 1.6, drift: [0.6, -0.4], size: [0.8, 3], color: ['#ffffff', '#e2ecee'], opacity: 0.5, soft: true, seed: 9 });
  g.add(shipSpray.g);
  timed.push((t) => shipSpray.update(t));

  // ================= the stone tower that sinks =================
  const tower = stoneTower();
  g.add(tower);
  const ring = M(new THREE.TorusGeometry(2.6, 0.5, 8, 28), new THREE.MeshPhysicalMaterial({ color: '#c8b088', roughness: 0.7, clearcoat: 0.3 }), { rot: [Math.PI / 2, 0, 0], at: [TOWER[0], 0, TOWER[2]], scale: [1, 1, 0.3], cast: false });
  g.add(ring);
  timed.push((t) => {
    const k = sinkT(t);
    tower.position.set(TOWER[0] + 0.35 * k, -2.6 * k, TOWER[2] + 0.2 * k);
    tower.rotation.set(0.05 * k, 0, -0.17 * k);
    ring.scale.set(1 + 0.15 * k, 1 + 0.15 * k, 0.15 + 0.85 * k);
    ring.position.y = -0.05 + 0.18 * k;
  });
  const dust = puffs();
  g.add(dust.g);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, tt = W.couldnt + 0.05 + i * 0.12; dust.burst(tt, [TOWER[0] + 2.7 * Math.cos(a), 0.2, TOWER[2] + 2.7 * Math.sin(a)], { count: 4, size: 0.9, color: '#cdb38a', life: 1.4, spread: 0.9, opacity: 0.5, seed: 30 + i }); }
  for (let i = 0; i < 6; i++) dust.burst(W.weight + i * 0.15, [TOWER[0] + 2.4 * Math.cos(i * 1.1), 0.1, TOWER[2] + 2.4 * Math.sin(i * 1.1)], { count: 3, size: 0.7, color: '#cdb38a', life: 1.2, spread: 0.6, opacity: 0.45, seed: 50 + i });
  dust.burst(W.soft + 0.05, [ROD[0], 0.05, ROD[1]], { count: 5, size: 0.22, color: '#bfa882', life: 0.8, spread: 0.2, opacity: 0.4, seed: 7 });
  const stars = glint([{ at: [TOWER[0] - 1.2, 10.4, TOWER[2] + 1.4], size: 0.8, t0: W.sand - 0.3 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  // one steady flight: points a few metres apart (see path.js), the aim kept 8 m ahead toward each subject
  const BRK = [-22, 0, 2], MAN = [0, 0.95, 0.2], SHP = [SHIP[0], 3.5, SHIP[1]], TWR = [TOWER[0], 4.5, TOWER[2]];
  const keys = [
    [CUT.bank, [-34, 15, 30], BRK, 34, 40, 30], [7.9, [-24, 10, 22], BRK, 34, 30, 35], [W.light, [-14, 6, 14], [-6, 0.4, 0], 34, 20, 40],
    [9.3, [-7, 2.6, 8.5], MAN, 33, 11, 60], [W.soft + 0.3, [-3.8, 2.1, 6.2], MAN, 33, 7.0, 80], [11.2, [-2.2, 2.0, 6.5], MAN, 33, 6.6, 80],
    [W.rock - 0.4, [-0.2, 2.2, 6.9], MAN, 33, 6.7, 80], [W.rock + 0.5, [1.6, 2.6, 7.2], MAN, 33, 7.2, 80], [W.ship - 0.4, [7, 3.6, 6.6], SHP, 34, 30, 50],
    [W.ship + 0.2, [14, 4.6, 5.6], SHP, 34, 31, 50], [15.3, [21, 4.8, 6], SHP, 34, 30, 50], [15.9, [28, 4.8, 8], TWR, 34, 30, 50],
    [W.sand, [35, 4.6, 11], TWR, 34, 26, 50], [17.5, [40, 4.3, 13], TWR, 33, 24, 50], [CUT.quay2, [44, 4.0, 14.5], TWR, 32, 22, 50],
  ];
  const shots = [even({ name: 'bank: dangerous enough to need a light, soft enough to be a terrible place; no rock; a ship aground; a stone tower sinks', from: CUT.bank, to: CUT.quay2, in: 'whip', dir: -1, mood: SUN, shadow: 26, band: 0.04,
    T: keys.map((k) => k[0]), pos: keys.map((k) => k[1]), look: keys.map((k) => aim(k[1], k[2])), fov: keys.map((k) => k[3]), focus: keys.map((k) => k[4]), K: keys.map((k) => k[5]) }, 4)];
  const labels = [
    ['NEEDS A LIGHT', { at: [-24, 3.5, 2], from: W.light, to: W.soft - 0.3, size: 0.05, icon: 'dot' }],
    ['SOFT SAND', { at: [ROD[0] + 0.1, 1.95, ROD[1]], from: W.soft + 0.3, to: W.there - 0.1, size: 0.05 }],
    ['NO ROCK', { at: [0.2, 2.35, 0], from: W.rock, to: W.ship - 0.5, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['SINKS', { at: (t) => [TOWER[0] + 1, 12.5 - 2.6 * sinkT(t), TOWER[2]], from: W.weight, to: CUT.quay2 - 0.06, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
