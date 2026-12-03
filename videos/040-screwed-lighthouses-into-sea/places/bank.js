// 040 place: the BANK, a bare sandbank at low tide (flight CUT.bank, one long flight):
//   high over the breakers on its edge ("no one knew how to build a lighthouse on one"); down to a man probing it: his
//   iron rod slides into the sand, there is no rock ("a stone tower needs rock"); past him to a stone tower behind him
//   that sinks and leans as the sand gives way ("put it on soft sand, and it sinks": what would happen, shown, not a
//   real tower). A ship lies aground further along, as dressing.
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
const TOWER = [4.6, 0, -19], SHIP = [30, -23];
const sinkT = (t) => smooth(W.sinks - 0.5, W.sinks + 0.42, t); // the tower goes down on "and it sinks"
const ROD = [-0.21, 0.4]; // where the probe goes in, in front of the man
const rodDown = (t) => 0.82 * ease((t - (W.rock - 0.25)) / 0.9);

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
  breakers.g.rotation.y = Math.PI / 2; // on the bank's north edge (z = 26 to 80), rolling in toward the camera's line
  g.add(breakers.g);
  const surf = waveTrain({ sea, n: 4, x0: -30, x1: -5, z: 0, len: 90, speed: 2.6, height: 0.6, foam: 1, seed: 8, y: () => SEA });
  at(surf.g, 30, 0, -20, -Math.PI / 2);
  g.add(surf.g);
  timed.push((t) => { breakers.update(t); surf.update(t); });
  const spray = [[4, 24], [-14, 22], [18, 25]].map(([x, z], i) => smoke({ at: [x, SEA + 0.6, z], rate: 5, life: 1.5, rise: 1.6, drift: [1.2, 0.2], size: [0.8, 3.0], color: ['#ffffff', '#e2ecee'], opacity: 0.45, soft: true, seed: 20 + i }));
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
  man.at(-5).reach(onRod(1.5), { hand: 'R', hold: W.rock + 1.0 + 5 }).reach(onRod(1.22), { hand: 'L', hold: W.rock + 1.0 + 5 });
  // he faces the camera as it comes in (three-quarter front), glances down at the probe as it drops, and back up
  man.at(CUT.bank - 1).lookAt([-3, 2.6, 12], { dur: W.rock - 0.3 - CUT.bank + 1 }).face('think');
  man.at(W.rock - 0.3).lookAt(onRod(1.35), { dur: 0.6 }).face('shock', 0.9).after(0.6).lookAt([-1.3, 1.7, 7], { dur: 4 });
  man.at(W.rock + 1.0).shrug(1.0).face('worried');
  man.at(W.sinks - 0.3).face('shock', 0.8);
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
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, tt = W.sinks - 0.45 + i * 0.06; dust.burst(tt, [TOWER[0] + 2.7 * Math.cos(a), 0.2, TOWER[2] + 2.7 * Math.sin(a)], { count: 4, size: 0.9, color: '#cdb38a', life: 1.4, spread: 0.9, opacity: 0.5, seed: 30 + i }); }
  for (let i = 0; i < 6; i++) dust.burst(W.sinks + i * 0.08, [TOWER[0] + 2.4 * Math.cos(i * 1.1), 0.1, TOWER[2] + 2.4 * Math.sin(i * 1.1)], { count: 3, size: 0.7, color: '#cdb38a', life: 1.2, spread: 0.6, opacity: 0.45, seed: 50 + i });
  dust.burst(W.rock - 0.2, [ROD[0], 0.05, ROD[1]], { count: 5, size: 0.22, color: '#bfa882', life: 0.8, spread: 0.2, opacity: 0.4, seed: 7 });
  const stars = glint([{ at: [TOWER[0] - 1.2, 10.4, TOWER[2] + 1.4], size: 0.8, t0: W.put }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  // one push along a line from over the breakers, through the man, to the tower behind him
  const shots = [{ name: 'bank: no one knew how to build on one; a stone tower needs rock; on soft sand it sinks', from: CUT.bank, to: CUT.quay2, in: 'whip', dir: -1, mood: SUN, shadow: 26, band: 0.04, pace: 'push',
    T: [CUT.bank, W.lighthouse2, W.rock, W.soft, W.sinks, CUT.quay2],
    pos: [[-6.6, 7.2, 33.5], [-4.6, 4.8, 22.6], [-1.8, 1.9, 8.4], [-1.2, 1.6, 6.6], [-0.9, 1.5, 5.8], [-0.8, 1.5, 5.6]],
    look: [[0.4, 1.3, -3], [0.6, 1.4, -4], [1.2, 1.7, -6], [2.6, 2.4, -12], [4.2, 2.9, -18], [4.6, 3.0, -19]],
    fov: [34, 34, 34, 35, 35, 35], focus: [36, 26, 8.4, 6.6, 25, 25], K: [40, 50, 80, 80, 60, 60] }];
  const labels = [
    ['BUILD HERE?', { at: [0.4, 4.2, -3], from: W.noOne + 0.2, to: W.stone - 0.2, size: 0.05, rim: '#ff6b5a' }],
    ['NO ROCK', { at: [0.2, 2.35, 0], from: W.rock, to: W.soft - 0.15, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['SOFT SAND', { at: [0.75, 1.3, 0.45], from: W.soft, to: W.sinks - 0.2, size: 0.05 }],
    ['SINKS', { at: (t) => [TOWER[0] + 0.6, 7.0 - 2.6 * sinkT(t), TOWER[2] + 2.5], from: W.sinks, to: CUT.quay2 - 0.06, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
