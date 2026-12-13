// 102 place: a second-hand clothes shop in Berlin, warm amber under brass lamps. "So he went shopping. From
// used-clothes dealers, he pieced together a captain's uniform. The cap was missing a badge."
// One push from the jangling door bell, down an aisle of tagged coats, to the changing booth: its curtain swings open
// on "pieced together" and Voigt stands there in the whole uniform, a price tag on every piece; the push ends on the
// cap's empty circle on "badge" (the planted detail).
//
// Local space: floor y = 0; the aisle runs along -z; the booth at the back (z = -2.6), Voigt in it facing +z.
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, rng, lathe } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { LOOK, BLUE, RED, priceTag, dressCaptain, plasterTex, inked, signBoard, seg, ease } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const SHOP = { ...sunAt(MOOD.R_ROOM, 20, 46), sunI: 1.9, sat: 1.22, exposure: 0.92, bloom: 0.75 };
const BZ = -3.4;

// a coat on a hanger: a soft bean of cloth with two hanging sleeves, a hook on top
function hangingCoat(color, seed = 1) {
  const g = new THREE.Group(), cloth = matte(color, 0.85);
  const body = M(lathe([[0.001, 0], [0.16, 0.02], [0.2, 0.2], [0.19, 0.5], [0.15, 0.68], [0.06, 0.74], [0.001, 0.75]], 20), cloth, { at: [0, -0.8, 0], scale: [1, 1, 0.55] });
  g.add(inked(body, 0.008));
  for (const s of [-1, 1]) g.add(inked(M(cyl(0.045, 0.55, 10), cloth, { at: [s * 0.21, -0.38, 0], rot: [0, 0, s * 0.12] }), 0.006));
  for (let i = 0; i < 3; i++) g.add(M(new THREE.SphereGeometry(0.014, 8, 6), metal('#d8c27a', 0.25), { at: [0, -0.62 + i * 0.14, 0.11] }));
  g.add(inked(M(new THREE.TorusGeometry(0.035, 0.006, 6, 14, Math.PI * 1.4), metal('#9aa0a8', 0.3), { at: [0, 0.0, 0], rot: [0, Math.PI / 2, 0] }), 0.004));
  g.add(inked(M(rbox(0.4, 0.025, 0.03, 0.01), F.wood('#9a6a3c', seed), { at: [0, -0.07, 0] }), 0.005));
  return g;
}

export function buildShop() {
  const g = new THREE.Group();
  // ---- the room ----
  g.add(M(new THREE.PlaneGeometry(10, 12), mapped(F.parquetTex('#8a5a32', 3), 0.55), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const wall = mapped(plasterTex('#3f6a5a', 3, [3, 1]), 0.9);
  g.add(M(new THREE.PlaneGeometry(10, 4), wall, { at: [0, 2, BZ] }));
  g.add(M(new THREE.PlaneGeometry(12, 4), wall, { at: [-1.9, 2, 0], rot: [0, Math.PI / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(12, 4), wall, { at: [1.95, 2, 0], rot: [0, -Math.PI / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(10, 12), matte('#5a3420'), { at: [0, 3.4, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  for (const x of [-1.89, 1.94]) g.add(M(new THREE.PlaneGeometry(12, 0.9), matte('#6a2e1c', 0.6), { at: [x, 0.45, 0], rot: [0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0] }));
  // the door bell on its spring bracket, near the lens; the shop's sign over the aisle
  const bellArm = new THREE.Group();
  bellArm.add(inked(M(rbox(0.04, 0.04, 0.5, 0.01), metal('#3a2a22', 0.4), { at: [0, 0, 0.25] }), 0.006));
  bellArm.add(inked(M(cyl(0.015, 1.1, 8), metal('#3a2a22', 0.4), { at: [0, 0.55, 0] }), 0.005)); // its rod up to the ceiling
  const bell = new THREE.Group();
  bell.add(M(cyl(0.006, 0.12, 6), brass(0.2), { at: [0, -0.06, 0] }));
  bell.add(inked(M(lathe([[0.001, 0], [0.03, -0.005], [0.05, -0.05], [0.07, -0.1], [0.075, -0.115], [0.001, -0.11]], 20), brass(0.15), { at: [0, -0.12, 0] }), 0.006));
  bell.position.set(0, 0, 0.5);
  bellArm.add(bell);
  at(bellArm, -0.3, 2.32, 1.55);
  g.add(bellArm);
  g.add(at(signBoard(['USED CLOTHES', 'BOUGHT & SOLD'], 1.6, 0.5, { bg: '#2a4a3a', fg: '#ffd23a', border: '#ffd23a', frame: '#2a1a12' }), 0, 2.85, BZ + 0.05));
  // ---- the rail of coats on the left, each with its tag ----
  const rail = new THREE.Group(), rw = F.wood('#6a4a2c', 2);
  rail.add(inked(M(cyl(0.022, 3.2, 10), brass(0.25), { at: [0, 1.75, 0], rot: [Math.PI / 2, 0, 0] }), 0.006));
  for (const z of [-1.5, 1.5]) { rail.add(inked(M(cyl(0.025, 1.75, 8), rw, { at: [0, 0.875, z] }), 0.006)); rail.add(inked(M(rbox(0.5, 0.05, 0.08, 0.01), rw, { at: [0, 0.03, z] }), 0.006)); }
  const coats = ['#6a4a32', '#3a5a3a', '#7a7a82', '#5a3a5a', '#8a5a2a', '#2e3a5a', '#6a2a2a'];
  coats.forEach((c, i) => {
    const ct = hangingCoat(c, i); ct.position.set(0, 1.75, -1.3 + i * 0.42); ct.rotation.y = Math.PI / 2 + (i % 2 ? 0.08 : -0.06);
    rail.add(ct);
    if (i % 2 === 0) { const tg = priceTag([['USED'], ['USED'], ['USED'], ['USED']][i / 2 % 4], ['#ffd23a', '#f4ecd0', '#ff9a6a', '#bfe6a0'][i / 2 % 4]); tg.position.set(0.24, 1.4, -1.3 + i * 0.42); tg.rotation.set(Math.PI, 0.5, 0); rail.add(tg); }
  });
  at(rail, -1.05, 0, 0.3);
  g.add(rail);
  // ---- the right side: the counter with a brass till, a shelf of hats and boots, a tailor's dummy ----
  const counter = new THREE.Group();
  counter.add(inked(M(rbox(0.7, 0.95, 2.0, 0.03), F.wood('#7a4a26', 5), { at: [0, 0.475, 0] })));
  counter.add(inked(M(rbox(0.8, 0.05, 2.1, 0.02), F.wood('#5a3420', 6), { at: [0, 0.975, 0] })));
  const till = new THREE.Group();
  till.add(inked(M(rbox(0.4, 0.22, 0.34, 0.03), brass(0.18), { at: [0, 0.11, 0] }), 0.008));
  till.add(inked(M(rbox(0.36, 0.14, 0.12, 0.02), brass(0.18), { at: [0, 0.29, -0.08], rot: [-0.3, 0, 0] }), 0.006));
  for (let i = 0; i < 8; i++) till.add(M(cyl(0.016, 0.03, 10), paint('#f4efe2'), { at: [-0.13 + (i % 4) * 0.087, 0.235, 0.05 + Math.floor(i / 4) * 0.06] }));
  till.add(M(rbox(0.3, 0.06, 0.01, 0.005), matte('#1a1a1a'), { at: [0, 0.34, -0.12], rot: [-0.3, 0, 0] }));
  at(till, 0, 1.0, -0.4, -Math.PI / 2); counter.add(till);
  const tape = M(new THREE.TorusGeometry(0.06, 0.02, 8, 18), paint('#ffd23a', { roughness: 0.5 }), { at: [0, 1.02, 0.4], rot: [Math.PI / 2, 0, 0] });
  counter.add(tape);
  for (let i = 0; i < 3; i++) counter.add(M(rbox(0.3, 0.04, 0.24, 0.01), matte(['#c9b48a', '#8a8a92', '#6a4a32'][i]), { at: [0.05, 1.02 + i * 0.04, 0.65], rot: [0, i * 0.2, 0] }));
  at(counter, 1.2, 0, 0.2);
  g.add(counter);
  const shelf = new THREE.Group(), sw = F.wood('#6a4a2c', 9);
  for (let i = 0; i < 3; i++) shelf.add(inked(M(rbox(0.32, 0.04, 2.2, 0.01), sw, { at: [0, 1.4 + i * 0.5, 0] }), 0.006));
  const hatCols = ['#2a2a32', '#5a4a3a', '#1e2a4e', '#6a2a2a'];
  for (let i = 0; i < 4; i++) shelf.add(inked(M(cyl(0.12, 0.14, 16, 0.11), matte(hatCols[i], 0.6), { at: [0, 1.49, -0.8 + i * 0.5] }), 0.006));
  for (let i = 0; i < 4; i++) shelf.add(inked(M(rbox(0.1, 0.22, 0.26, 0.04), paint(['#3a2418', '#1a1418', '#5a3420', '#2a1d16'][i], { roughness: 0.3 }), { at: [0, 2.03, -0.8 + i * 0.5] }), 0.006));
  for (let i = 0; i < 3; i++) shelf.add(inked(M(new THREE.SphereGeometry(0.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), paint('#17151b', { roughness: 0.25 }), { at: [0, 2.42, -0.6 + i * 0.6] }), 0.006)); // spiked helmets on the top shelf
  for (let i = 0; i < 3; i++) shelf.add(M(new THREE.ConeGeometry(0.018, 0.09, 8), metal('#f2c14a', 0.2), { at: [0, 2.55, -0.6 + i * 0.6] }));
  at(shelf, 1.77, 0, -1.9);
  g.add(shelf);
  const dummy = new THREE.Group();
  dummy.add(inked(M(lathe([[0.001, 0], [0.18, 0.04], [0.21, 0.25], [0.19, 0.5], [0.13, 0.64], [0.05, 0.7], [0.001, 0.72]], 20), matte('#e8d8b8'), { at: [0, 0.95, 0], scale: [1, 1, 0.7] }), 0.008));
  dummy.add(inked(M(cyl(0.02, 0.95, 8), F.wood('#5a3420', 2), { at: [0, 0.475, 0] }), 0.005));
  dummy.add(inked(M(cyl(0.2, 0.04, 16), F.wood('#5a3420', 2), { at: [0, 0.02, 0] }), 0.005));
  dummy.add(M(new THREE.TorusGeometry(0.17, 0.008, 6, 20), paint('#ffd23a'), { at: [0, 1.5, 0], rot: [Math.PI / 2 - 0.4, 0, 0] }));
  at(dummy, 0.75, 0, 2.2);
  g.add(dummy);
  // ---- the changing booth with its red curtain, a tall mirror, a stool, a pendant lamp ----
  const booth = new THREE.Group(), bw = F.wood('#5a3420', 7);
  for (const x of [-0.75, 0.75]) booth.add(inked(M(rbox(0.07, 2.4, 0.07, 0.01), bw, { at: [x, 1.2, 0.45] }), 0.006));
  booth.add(inked(M(cyl(0.02, 1.6, 8), brass(0.2), { at: [0, 2.3, 0.45], rot: [0, 0, Math.PI / 2] }), 0.005));
  booth.add(inked(M(rbox(1.6, 0.18, 0.1, 0.02), bw, { at: [0, 2.45, 0.45] }), 0.006));
  booth.add(M(new THREE.PlaneGeometry(1.5, 2.4), matte('#2a4a3e', 0.9), { at: [0, 1.2, -0.45] }));
  g.add(at(booth, 0, 0, BZ + 0.85));
  const curtain = [];
  const fold = (geo) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * 0.03); geo.computeVertexNormals(); return geo; };
  for (const s of [-1, 1]) {
    const c = M(fold(new THREE.PlaneGeometry(0.78, 2.2, 24, 1)), matte('#b5262c', 0.75, { side: THREE.DoubleSide }), { at: [s * 0.39, 1.18, BZ + 1.33] });
    c.userData.floats = true;
    g.add(c);
    curtain.push({ c, s });
  }
  const mirror = new THREE.Group();
  mirror.add(inked(M(rbox(0.7, 1.7, 0.06, 0.03), F.wood('#c9963a', 4), { at: [0, 1.15, 0] })));
  mirror.add(M(new THREE.PlaneGeometry(0.56, 1.52), glass('#d8ecf4', 0.85), { at: [0, 1.15, 0.035], cast: false }));
  for (const s of [-1, 1]) mirror.add(inked(M(rbox(0.05, 0.3, 0.5, 0.01), F.wood('#c9963a', 4), { at: [s * 0.3, 0.15, 0] }), 0.006));
  at(mirror, 1.1, 0, BZ + 1.1, -0.5);
  g.add(mirror);
  for (const [x, z] of [[-0.75, -1.0], [0.8, 1.2]]) { const p = F.pendant({ drop: 0.6, lit: true }); at(p, x, 3.4, z); g.add(p); }
  for (const [x, z, i] of [[-0.4, -1.4, 8], [0.3, 0.8, 6]]) { const l = new THREE.PointLight('#ffc070', i, 7, 1.8); l.position.set(x, 2.5, z); g.add(l); }
  const rug = F.rug(1.6, 3.6, { seed: 4, field: '#8a2a2a' }); at(rug, 0, 0, -0.6); g.add(rug);
  const umb = G(inked(M(cyl(0.16, 0.5, 14, 0.14), paint('#2a4a3a', { roughness: 0.4 }), { at: [0, 0.25, 0] })), ...[0, 1, 2].map((i) => inked(M(cyl(0.012, 0.85, 6), matte(['#17151b', '#6a2a2a', '#2a2a4a'][i]), { at: [-0.05 + i * 0.05, 0.6, 0], rot: [0, 0, (i - 1) * 0.15] }), 0.004)));
  at(umb, -1.5, 0, 2.3); g.add(umb);

  // ---- Voigt in the booth, in the whole uniform, a price tag on every piece; the shopkeeper by the counter ----
  const cast = makeCast(g, { ground: () => 0 });
  const voigt = cast.add('voigt', makeStickman(LOOK.voigt), { at: [0, 0, BZ + 0.9], yaw: 0, face: 'smug' });
  dressCaptain(cast, voigt, g, [['sleeve', ['COAT', 'USED']], ['cap', ['CAP', 'USED']], ['sabre', ['SABRE', 'USED']]]);
  voigt.at(W.pieced + 0.3).handsOnHips({ dur: 1.6 });
  voigt.at(W.captains).face('happy');
  voigt.at(W.cap - 0.1).face('smug').lookAt([0.1, 1.5, 3], { dur: 2 });
  const keeper = cast.add('keeper', makeStickman({ costume: { kind: 'dress', color: '#3a5a8a', cardigan: '#c9963a' }, hair: 'bun', hairColor: '#7a7a7a', glasses: true, wrinkles: true }), { at: [0.75, 0, -1.4], yaw: -0.55, face: 'calm' });
  keeper.at(W.shopping).lookAt([-0.75, 2.2, 2.0], { dur: 1.2 }).face('happy');
  keeper.at(W.pieced).lookAt([0, 1.5, BZ + 0.9], { dur: 3 });
  keeper.at(W.captains).face('happy').wave({ hand: 'L', dur: 0.8 });

  const OPEN = [W.pieced - 0.2, W.pieced + 0.35];
  const shots = [
    // 4. the bell jangles on "shopping"; the push runs down the aisle of tagged coats ("dealers"), the curtain swings
    // open on "pieced together", lands on the whole uniform on "uniform" and ends on the cap's empty circle on "badge"
    { name: 'shop: he pieced together a captain\'s uniform', from: CUT.shop, to: CUT.street, in: 'dissolve', mood: SHOP, shadow: 8, hazeD: 0.004,
      T: [CUT.shop, W.shopping, W.dealers, W.uniform2, W.badge, CUT.street],
      pos: [[0.1, 1.85, 4.4], [0.08, 1.8, 3.7], [0.04, 1.65, 1.8], [0.0, 1.55, 0.7], [0.0, 1.63, -0.45], [0.0, 1.63, -0.5]],
      look: [[0.0, 1.7, BZ + 0.9], [0.0, 1.65, BZ + 0.9], [0.0, 1.45, BZ + 0.9], [0, 1.35, BZ + 0.9], [0, 1.62, BZ + 1.0], [0, 1.62, BZ + 1.0]],
      fov: [46, 44, 44, 48, 36, 36], focus: [5.6, 4.9, 3.8, 3.2, 1.7, 1.65], K: [50, 60, 80, 80, 110, 110], band: 0.05, pace: 'push', tight: true },
  ];
  function update(t) {
    const swing = t > W.shopping - 0.1 ? Math.sin((t - W.shopping + 0.1) * 18) * Math.exp(-(t - W.shopping) * 2.2) * 0.5 : 0;
    bell.rotation.x = swing;
    const k = ease(seg(t, OPEN[0], OPEN[1]));
    for (const { c, s } of curtain) { c.position.x = s * (0.39 + 0.42 * k); c.scale.x = 1 - 0.45 * k; }
    cast.update(t);
  }
  return { g, cast, shots, update };
}
