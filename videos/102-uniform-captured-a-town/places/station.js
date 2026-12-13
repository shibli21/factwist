// 102 place: Köpenick station on a sunny October day: a platform with a cafe under a striped awning and a steam
// train standing at it. Two visits:
//   flight 6 (CUT.cafe): "He paid each man one mark, and bought them lunch." Down the long cafe table: a silver mark
//     lands in front of each seated soldier, near to far, the captain at the head of the table; steaming sausages on
//     "lunch". The train waits behind him (it is how he leaves).
//   flight 13 (CUT.train, after a whip): "...and caught a train." The captain in the carriage door, waving goodbye.
//
// Local space: the platform's top y = 0 for z > -3.5; the track below it (y = -1.0) along x; the carriages' sides at
// z = -3.6. The cafe table runs along z at x = -4.
import * as THREE from 'three';
import { paint, matte, mapped, metal, steel, brass, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, rng, lathe, crate } from '@kit/toy/parts.js';
import { smoke } from '@kit/toy/fx.js';
import { streetLamp, planter, paverTex } from '@kit/toy/town.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { LOOK, soldierLook, rifle, dressCaptain, lunchPlate, coin, inked, signBoard, seg, ease } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const STATION = { ...sunAt(MOOD.R_DAY, -20, 40), sun: '#ffe6bc', sat: 1.3 };
const PZ = -3.5, CZ = -3.6, TX = -4; // the platform's edge, the carriages' side, the cafe table's x
const TOP = 0.75;

const awningTex = () => canvasTex(512, 128, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff4dc' : '#2f8f5a'; c.fillRect(i * 64, 0, 64, h); } }, { repeat: [3, 1] });

function locomotive() {
  const g = new THREE.Group(), bk = paint('#1d1b22', { roughness: 0.18 }), red = paint('#c8262e', { roughness: 0.25 }), br = brass(0.18);
  g.add(inked(M(cyl(0.75, 4.2, 32), bk, { at: [0, 1.75, 0], rot: [0, 0, Math.PI / 2] })));
  for (const x of [-1.6, -0.4, 0.8, 1.9]) g.add(M(cyl(0.77, 0.08, 32), br, { at: [x, 1.75, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(inked(M(cyl(0.78, 0.2, 32), paint('#2a2830', { roughness: 0.3 }), { at: [2.15, 1.75, 0], rot: [0, 0, Math.PI / 2] })));
  g.add(inked(M(cyl(0.2, 1.0, 18, 0.28), bk, { at: [1.6, 2.95, 0] })));
  g.add(M(cyl(0.3, 0.1, 18), br, { at: [1.6, 3.48, 0] }));
  g.add(inked(M(lathe([[0.001, 0], [0.32, 0], [0.32, 0.25], [0.22, 0.45], [0.001, 0.5]], 18), br, { at: [0.2, 2.45, 0] })));
  g.add(inked(M(rbox(1.6, 2.2, 1.9, 0.05), paint('#2a4a3a', { roughness: 0.3 }), { at: [-2.7, 2.0, 0] })));
  g.add(inked(M(rbox(1.8, 0.14, 2.1, 0.04), bk, { at: [-2.7, 3.15, 0] })));
  g.add(M(new THREE.PlaneGeometry(0.6, 0.6), glass('#ffd88a', 0.9), { at: [-2.4, 2.4, 0.96], cast: false }));
  g.add(inked(M(rbox(4.6, 0.3, 1.6, 0.03), red, { at: [0, 0.85, 0] })));
  g.add(inked(M(rbox(0.2, 0.5, 2.0, 0.03), red, { at: [2.4, 0.75, 0] })));
  for (const z of [-0.7, 0.7]) g.add(M(cyl(0.12, 0.25, 14), steel(0.2), { at: [2.6, 0.75, z], rot: [0, 0, Math.PI / 2] }));
  for (const x of [-1.6, -0.2, 1.2]) for (const z of [-0.85, 0.85]) {
    const wh = G(inked(M(cyl(0.55, 0.12, 28), red, { rot: [Math.PI / 2, 0, 0] })), M(cyl(0.2, 0.14, 14), br, { rot: [Math.PI / 2, 0, 0] }));
    for (let k = 0; k < 8; k++) wh.add(M(rbox(0.05, 0.9, 0.04, 0.01), red, { rot: [0, 0, (k / 8) * Math.PI] }));
    wh.position.set(x, 0.55, z); g.add(wh);
  }
  g.add(inked(M(rbox(3.0, 0.08, 0.06, 0.02), steel(0.2), { at: [-0.2, 0.6, 0.95] }))); // the coupling rod
  g.add(M(new THREE.SphereGeometry(0.16, 14, 10), glow('#fff0c0', 2.5), { at: [2.6, 2.1, 0], cast: false })); // the lamp
  return g;
}
function carriage() {
  const g = new THREE.Group(), green = paint('#2f7a4a', { roughness: 0.3 }), cream = paint('#f2e6c2', { roughness: 0.35 });
  const L = 9, H = 2.5, D = 2.4;
  // the side facing the platform, with a door gap at x = 0 (0.95 wide)
  for (const [x0, x1] of [[-L / 2, -0.48], [0.48, L / 2]]) {
    const w = x1 - x0, cx = (x0 + x1) / 2;
    g.add(inked(M(rbox(w, H, 0.1, 0.02), green, { at: [cx, 0.3 + H / 2, D / 2] })));
    g.add(M(rbox(w, 0.5, 0.11, 0.01), cream, { at: [cx, 0.3 + H * 0.66, D / 2] }));
    for (let x = x0 + 0.6; x < x1 - 0.4; x += 1.1) g.add(M(new THREE.PlaneGeometry(0.7, 0.6), glass('#3a6aaa', 0.9), { at: [x, 0.3 + H * 0.66, D / 2 + 0.06], cast: false }));
  }
  g.add(inked(M(rbox(L, H, 0.1, 0.02), green, { at: [0, 0.3 + H / 2, -D / 2] })));
  g.add(inked(M(rbox(0.96, 0.5, 0.1, 0.02), green, { at: [0, 0.3 + H - 0.25, D / 2] })));
  g.add(M(rbox(L - 0.2, 0.1, D, 0.02), matte('#4a3a2e'), { at: [0, 0.25, 0] })); // floor
  g.add(M(new THREE.BoxGeometry(L - 0.2, H, D - 0.2), matte('#5a3a28', 0.9, { side: THREE.BackSide }), { at: [0, 0.3 + H / 2, 0] }));
  g.add(inked(M(new THREE.CylinderGeometry(D / 2 + 0.15, D / 2 + 0.15, L + 0.2, 24, 1, false, -Math.PI / 2, Math.PI), paint('#3a3a44', { roughness: 0.4 }), { at: [0, 0.3 + H - 0.55, 0], rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.5] })));
  for (const x of [-3.2, 3.2]) for (const z of [-1, 1]) g.add(inked(M(cyl(0.45, 0.1, 22), paint('#1d1b22', { roughness: 0.3 }), { at: [x, -0.05, z], rot: [Math.PI / 2, 0, 0] })));
  for (const s of [-1, 1]) g.add(inked(M(rbox(0.06, 1.0, 0.06, 0.01), brass(0.2), { at: [s * 0.5, 1.3, D / 2 + 0.08] }), 0.005)); // grab rails
  return g;
}

export function buildStation() {
  const g = new THREE.Group();
  // ---- the platform, the track, the station's dressing ----
  g.add(inked(M(new THREE.BoxGeometry(40, 1.0, 14), mapped(paverTex('#c9b69a', 6, [14, 5]), 0.8), { at: [0, -0.5, PZ + 7] })));
  g.add(M(rbox(40, 0.04, 0.3, 0.01), paint('#f2e6a8'), { at: [0, 0.01, PZ + 0.4], cast: false })); // the yellow edge line
  g.add(M(new THREE.PlaneGeometry(40, 8), matte('#5a4a40', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, -1.0, PZ - 4], cast: false }));
  for (const z of [CZ - 0.5, CZ - 1.9]) g.add(M(rbox(40, 0.08, 0.08, 0.01), steel(0.2), { at: [0, -0.94, z] }));
  for (let x = -19; x < 20; x += 0.8) g.add(M(rbox(0.2, 0.06, 2.0, 0.01), matte('#6a4a32'), { at: [x, -0.97, CZ - 1.2], cast: false }));
  const train = new THREE.Group();
  const loco = locomotive(); loco.position.set(8.5, -1.0, CZ - 1.2); train.add(loco);
  const car = carriage(); car.position.set(0, -0.3, CZ - 1.2); train.add(car);
  const car2 = carriage(); car2.position.set(-9.4, -0.3, CZ - 1.2); train.add(car2);
  g.add(train);
  const steam = smoke({ at: [8.5 + 1.6, 2.6, CZ - 1.2], rate: 7, life: 3.0, rise: 1.1, drift: [-0.5, 0.15], size: [0.4, 1.8], color: '#f4f2f6', opacity: 0.6, seed: 3 });
  g.add(steam.g);
  const steam2 = smoke({ at: [8.5 + 1.2, -0.3, CZ + 0.2], rate: 5, life: 1.6, rise: 0.4, drift: [0.2, 0.6], size: [0.2, 0.9], color: '#ffffff', opacity: 0.45, seed: 7, soft: true });
  g.add(steam2.g);
  // the station's name board on two posts: a fact on a prop
  const name = new THREE.Group();
  name.add(at(signBoard(['KÖPENICK'], 2.2, 0.5, { bg: '#f4f0e0', fg: '#1e2a6e', border: '#1e2a6e', frame: '#1e2a6e' }), 0, 2.3, 0));
  for (const x of [-0.95, 0.95]) name.add(inked(M(cyl(0.04, 2.3, 8), paint('#1e2a6e'), { at: [x, 1.15, -0.04] }), 0.006));
  at(name, -1.4, 0, PZ + 1.3);
  g.add(name);
  // the station clock on its post
  const clk = new THREE.Group();
  clk.add(inked(M(cyl(0.06, 2.8, 10), paint('#1e2a6e'), { at: [0, 1.4, 0] }), 0.006));
  const face = F.wallClock(0.28); face.position.set(0, 3.0, 0.05); clk.add(face);
  at(clk, 3.0, 0, PZ + 1.0);
  g.add(clk);
  for (const x of [-9, 6.5]) { const l = streetLamp(); l.position.set(x, 0, PZ + 1.2); g.add(l); }
  for (const x of [-7.2, 5.4]) { const p = planter('#c8262e', x > 0 ? 3 : 4); p.position.set(x, 0, PZ + 1.4); g.add(p); }
  // a luggage trolley with trunks
  const trolley = new THREE.Group();
  trolley.add(inked(M(rbox(1.4, 0.08, 0.7, 0.02), F.wood('#9a6a3a', 3), { at: [0, 0.35, 0] })));
  for (const x of [-0.5, 0.5]) trolley.add(inked(M(cyl(0.16, 0.06, 14), paint('#2a2228'), { at: [x, 0.16, 0.36], rot: [Math.PI / 2, 0, 0] }), 0.005));
  const tr1 = F.suitcase({ color: '#8a3a2a', tag: 'BERLIN' }); tr1.position.set(-0.3, 0.39, 0); trolley.add(tr1);
  const tr2 = F.suitcase({ color: '#3a5a7a', tag: 'POTSDAM' }); tr2.position.set(0.35, 0.39, 0.05); tr2.rotation.y = 0.2; trolley.add(tr2);
  at(trolley, 1.4, 0, PZ + 2.0, 0.2);
  g.add(trolley);
  // ---- the cafe: an awning on posts, a kiosk with a menu, the long table and its benches ----
  const cafe = new THREE.Group();
  cafe.add(M(new THREE.PlaneGeometry(3.6, 4.4), new THREE.MeshStandardMaterial({ map: awningTex(), roughness: 0.6, side: THREE.DoubleSide }), { at: [0, 2.9, -1.2], rot: [-Math.PI / 2 + 0.12, 0, 0] }));
  for (const [x, z] of [[-1.7, 0.9], [1.7, 0.9], [-1.7, -3.3], [1.7, -3.3]]) cafe.add(inked(M(cyl(0.05, 2.9, 10), paint('#2f8f5a', { roughness: 0.3 }), { at: [x, 1.45, z] }), 0.006));
  const kiosk = new THREE.Group();
  kiosk.add(inked(M(rbox(1.6, 1.1, 0.7, 0.03), paint('#2f8f5a', { roughness: 0.35 }), { at: [0, 0.55, 0] })));
  kiosk.add(inked(M(rbox(1.7, 0.06, 0.8, 0.02), F.wood('#7a4a26', 4), { at: [0, 1.13, 0] })));
  kiosk.add(at(signBoard(['STATION CAFE'], 1.5, 0.32, { bg: '#fff4dc', fg: '#2f8f5a', border: '#2f8f5a' }), 0, 2.2, -0.2));
  kiosk.add(at(signBoard(['SAUSAGE 30 Pf', 'BEER 10 Pf'], 0.6, 0.5, { bg: '#26202a', fg: '#f4f0e0', border: '#f4f0e0' }), -0.45, 1.6, 0.0));
  for (let i = 0; i < 4; i++) kiosk.add(inked(M(cyl(0.05, 0.13, 12), glass('#f2c84a', 0.85), { at: [0.2 + i * 0.14, 1.23, 0.1] }), 0.004));
  at(kiosk, 2.6, 0, -2.0, -0.5);
  cafe.add(kiosk);
  // the long table runs across the frame; the soldiers sit on one bench behind it, facing the lens, the captain behind them
  const table = new THREE.Group(), tw = F.wood('#9a6a3a', 8);
  table.add(inked(M(rbox(3.0, 0.05, 0.8, 0.015), tw, { at: [0, TOP - 0.025, 0] })));
  for (const x of [-1.35, 1.35]) table.add(inked(M(rbox(0.06, TOP - 0.05, 0.7, 0.01), tw, { at: [x, (TOP - 0.05) / 2, 0] }), 0.006));
  table.add(inked(M(rbox(2.9, 0.05, 0.3, 0.015), tw, { at: [0, 0.42, -0.78] }), 0.006));
  for (const x of [-1.3, 1.3]) table.add(inked(M(rbox(0.05, 0.4, 0.25, 0.01), tw, { at: [x, 0.2, -0.78] }), 0.006));
  cafe.add(table);
  cafe.position.set(TX, 0, 1.0);
  g.add(cafe);
  // what is on the table: a plate and a beer for each man, a mustard pot, bread; the coins arrive one by one, left to right
  const SEATS = [-1.1, -0.5, 0.5, 1.1]; // x in cafe space; the bench at z = -0.78
  const coins = [];
  SEATS.forEach((x, i) => {
    const pl = lunchPlate(i + 1); pl.position.set(TX + x, TOP, 1.0 - 0.12); g.add(pl);
    const mug = inked(M(cyl(0.05, 0.16, 14), glass('#f2c84a', 0.85), { at: [TX + x + 0.2, TOP + 0.08, 1.0 - 0.2] }), 0.004); g.add(mug);
    const c = coin(); c.userData.floats = true; g.add(c);
    coins.push({ c, x: TX + x - 0.02, z: 1.0 + 0.14, t: W.paid + 0.1 + i * ((W.mark + 0.1 - W.paid) / (SEATS.length - 1)) });
  });
  g.add(inked(M(cyl(0.05, 0.08, 12), paint('#e6b52a', { roughness: 0.3 }), { at: [TX, TOP + 0.04, 1.2] }), 0.004));
  g.add(inked(M(new THREE.CapsuleGeometry(0.05, 0.25, 6, 10), paint('#c98a3a', { roughness: 0.5 }), { at: [TX + 0.7, TOP + 0.05, 1.25], rot: [Math.PI / 2, 0, Math.PI / 2] }), 0.004));
  const plateSteam = smoke({ at: [TX, TOP + 0.1, 0.9], rate: 6, life: 1.4, rise: 0.4, size: [0.08, 0.3], color: '#ffffff', opacity: 0.35, seed: 9, soft: true, from: W.lunch - 1.5 });
  g.add(plateSteam.g);

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  const eaters = SEATS.map((x, i) => {
    const r = cast.add('e' + i, makeStickman(soldierLook(i)), { at: [TX + x, 0, 1.0 - 0.78], yaw: 0, face: 'stern' });
    r.at(-10).sit({ seat: 0.445 });
    return r;
  });
  eaters.forEach((r, i) => {
    r.at(coins[i].t + 0.05).face('happy').lookAt([TX + SEATS[i], TOP, 1.1], { dur: 0.7 });
    r.at(W.lunch - 0.15).face('laugh');
  });
  const capt = cast.add('voigt', makeStickman(LOOK.voigt), { at: [TX, 0, 1.0 - 1.72], yaw: 0, face: 'smug' });
  dressCaptain(cast, capt, g);
  capt.at(W.paid - 0.2).point([TX - 1.0, TOP, 1.1], { hand: 'R', hold: 1.4 });
  capt.at(W.lunch - 0.2).handsOnHips({ dur: 1.0 }).face('happy');
  // the escape: walk along the platform and stand in the carriage door, waving
  capt.at(42.5).stand({ at: [-0.95, 0, PZ + 0.75], yaw: 0.25 });
  capt.at(43.0).shuffleTo([-0.05, 0, CZ + 0.2], { speed: 1.2, yaw: 0.25 }); // (side-steps to the door, face to the lens)
  capt.at(W.train - 0.05).wave({ hand: 'L', dur: 1.2, high: 0.6 }).face('smug');

  const shots = [
    // 6. down the cafe table: a mark lands in front of each soldier, near to far; the push ends on the steaming plates
    { name: 'station: one mark each, and lunch', from: CUT.cafe, to: CUT.sealed, in: 'dissolve', mood: STATION, shadow: 12,
      T: [CUT.cafe, W.mark, W.lunch, CUT.sealed],
      pos: [[TX + 0.05, 2.5, 6.6], [TX + 0.05, 2.4, 5.9], [TX + 0.03, 2.3, 5.25], [TX + 0.03, 2.3, 5.2]],
      look: [[TX, 1.0, 0.5], [TX, 0.98, 0.5], [TX, 0.95, 0.6], [TX, 0.95, 0.6]],
      fov: [48, 47, 46, 46], focus: [6.3, 5.5, 4.7, 4.6], K: [50, 70, 90, 90], band: 0.05, pace: 'push' },
    // 13. a whip to the train: the captain in the carriage door, waving, on "train"
    { name: 'station: and caught a train', from: CUT.train, to: CUT.reveal, in: 'whip', dir: 1, mood: STATION, shadow: 14,
      T: [CUT.train, W.train, CUT.reveal],
      pos: [[1.4, 1.8, 2.6], [0.5, 1.6, 0.9], [0.45, 1.6, 0.8]],
      look: [[0.0, 1.5, CZ], [0.0, 1.35, CZ], [0.0, 1.35, CZ]],
      fov: [44, 42, 42], focus: [7.4, 5.7, 5.5], K: [50, 70, 70], band: 0.05, pace: 'push' },
  ];
  function update(t) {
    for (const k of coins) {
      const u = t - k.t;
      k.c.visible = u > -0.18;
      const y = u < 0 ? -u * 2.2 : 0.015 * Math.abs(Math.sin(u * 30)) * Math.exp(-u * 10);
      k.c.position.set(k.x, TOP + y, k.z);
      k.c.rotation.set(u < 0 ? u * 20 : 0, 0, 0);
    }
    cast.update(t);
    steam.update(t); steam2.update(t); plateSteam.update(t);
  }
  return { g, cast, shots, update };
}
