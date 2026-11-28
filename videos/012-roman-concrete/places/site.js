// 012 place: a Roman BUILDING SITE in the afternoon sun. The hero is the hot-mix pit: a plank trough of mortar beside
// a heap of white quicklime, baskets, amphorae of water and a heap of volcanic ash; behind it a wall going up inside
// its scaffold, and a treadwheel crane.
//   flight 4  a worker shovels dry quicklime straight into the mix; it hisses and steams; the foreman scoffs and points
//             at his soaking tub ("soak it first"); the dropped lime stays in the mortar as white lumps
//   flight 9  later, at the finished wall: the worker pats its lumps, the foreman shrugs (the lumps are the repair kit)
// Local space: ground y = 0, the pit's centre at PIT, the new wall's face at z = WALL_Z; cameras stand at +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, ink, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, ladder, pebbles, tufts, forestHill, grassTex, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman, back, ease } from '@kit/actor';
import { plank, lumpyTex, reticTex, dirtTex, lumpsOn, lumpSpots, cypress, stonePine, amphora, basket, limeHeap, mound, scaffold, treadCrane, shovel, block, LIME } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 60, 30);
const SUN_LOW = sunAt(MOOD.GOLDEN, 75, 16);
const PIT = [0, 0, 0.3];
const MIX_Y = 0.34; // the mortar's surface
const WALL_Z = -3.6;
const SCOOP = 17.22, POUR = 17.92, POUR_DUR = 1.4, TIP = POUR + 0.75; // the lime leaves the shovel at TIP
const DROPS = [[-0.25, -0.05], [0.1, -0.2], [-0.05, 0.12], [0.3, -0.05], [-0.45, -0.18], [0.2, 0.2], [-0.15, -0.32]]; // where each lump lands, from the pit centre

const WORKER = { costume: { kind: 'plain', color: '#c8a46a', button: '#c8a46a' }, hair: 'short', hairColor: '#2b2420', scarf: '#9a3a2a' };
const FOREMAN = { costume: { kind: 'plain', color: '#efe8d8', button: '#efe8d8' }, hair: 'side', hairColor: '#8a8580', moustache: true, scarf: '#b5342c' };

function trough() {
  const g = new THREE.Group(), wood = mapped(plank('#9a7650', 3, 5), 0.85);
  const L = 2.2, D = 1.3, H = 0.46;
  for (const s of [-1, 1]) {
    g.add(M(rbox(L, H, 0.08, 0.015), wood, { at: [0, H / 2, s * D / 2] }));
    g.add(M(rbox(0.08, H, D, 0.015), wood, { at: [s * L / 2, H / 2, 0] }));
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { // corner stakes and iron brackets
    g.add(M(rbox(0.1, H + 0.18, 0.1, 0.015), matte('#6e4e32', 0.9), { at: [x * (L / 2 + 0.06), (H + 0.18) / 2, z * (D / 2 + 0.06)] }));
    g.add(M(rbox(0.2, 0.06, 0.2, 0.01), iron(0.5), { at: [x * (L / 2 - 0.02), H - 0.06, z * (D / 2 - 0.02)] }));
  }
  const mortar = M(new THREE.BoxGeometry(L - 0.1, 0.04, D - 0.1), mapped(lumpyTex(31, { base: '#b3aa9a', clasts: 14, rocks: 60, repeat: [2, 1.2], dull: true }), 0.6, { roughness: 0.5 }), { at: [0, MIX_Y - 0.02, 0], cast: false });
  g.add(mortar);
  g.add(M(rbox(L + 0.3, 0.06, D + 0.3, 0.02), matte('#8c7a62', 1), { at: [0, 0.03, 0] })); // spill round the foot
  return g;
}
function tub() { // the foreman's soaking tub: a barrel of water with lime putty settling in it
  const g = G(M(lathe([[0.42, 0], [0.48, 0.35], [0.46, 0.7], [0.44, 0.72], [0.4, 0.05]], 28), mapped(plank('#8f6a46', 8, 12, [3, 1]), 0.85, { side: THREE.DoubleSide })));
  for (const y of [0.12, 0.58]) g.add(M(new THREE.TorusGeometry(y < 0.3 ? 0.45 : 0.47, 0.018, 6, 28), iron(0.4), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.43, 0.02, 28), new THREE.MeshPhysicalMaterial({ color: '#cfd8d6', roughness: 0.08, clearcoat: 1 }), { at: [0, 0.6, 0], cast: false }));
  return g;
}

export function buildSite() {
  const g = new THREE.Group(), r = rng(44);
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];

  // ---- ground ----
  g.add(M(new THREE.PlaneGeometry(400, 300), mapped(grassTex(7, '#8a8a4c', [100, 75]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, 0], cast: false }));
  g.add(M(new THREE.CircleGeometry(13, 48), mapped(dirtTex(8, '#a48a66', [13, 13]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.003, -1], cast: false }));
  g.add(pebbles([-10, -5, 10, 7], 4200, 11, ['#9a8a74', '#b6a68c', '#7d7062', '#e9e4da']));
  g.add(tufts([-30, -20, 30, 16], 6000, 12, (x, z) => Math.hypot(x, z + 1) > 12.2));

  // ---- the hot-mix pit, the lime, the water, the ash ----
  const tr = trough();
  at(tr, PIT[0], 0, PIT[2]);
  g.add(tr);
  const HEAP = [-1.3, 0, -0.5];
  g.add(M(rbox(1.5, 0.05, 1.3, 0.01), mapped(plank('#a8865a', 4, 6), 0.85), { at: [HEAP[0], 0.025, HEAP[2]] }));
  g.add(at(limeHeap(0.62, 0.34, 3, 0.05), HEAP[0], 0, HEAP[2]));
  g.add(at(basket(0.3, 0.34, { seed: 4 }), -2.3, 0, 0.35), at(basket(0.28, 0.3, { seed: 5 }), -2.35, 0, -1.05), at(basket(0.3, 0.34, { lime: false, seed: 6 }), -1.6, 0, -1.6, 0.4));
  g.add(at(amphora('#b8643a', 0.85), 1.9, 0, -1.7), at(amphora('#a85a34', 0.8), 2.45, 0, -1.3, 0.5), at(amphora('#c27a48', 0.78), -2.6, 0, 1.2, 1));
  g.add(at(mound(1.3, 0.62, '#7a6460', 3), 3.4, 0, -2.6), at(mound(0.9, 0.45, '#c9b48a', 4), -3.4, 0, -2.4)); // volcanic ash, sand
  const TUB = [2.15, 0, -0.1];
  g.add(at(tub(), TUB[0], 0, TUB[2]));
  // the dropped lime: lumps that fall from the shovel, then sit in the mortar
  const dropMat = new THREE.MeshStandardMaterial({ color: LIME, roughness: 0.6, flatShading: true });
  const drops = DROPS.map(([dx, dz], i) => { const m = M(new THREE.IcosahedronGeometry(0.055 + (i % 3) * 0.012, 0), dropMat); g.add(m); return { m, dx, dz, d: i * 0.03 }; });
  const FROM = [PIT[0] - 0.2, 0.95, PIT[2] - 0.25]; // under the shovel's blade as it tips (measured from the acting below)
  timed.push((t) => {
    for (const p of drops) {
      const s = t - TIP - p.d, tl = Math.sqrt((2 * (FROM[1] - MIX_Y)) / 9.8);
      p.m.visible = s > 0;
      if (s <= 0) continue;
      const k = Math.min(1, s / tl);
      p.m.position.set(FROM[0] + (PIT[0] + p.dx - FROM[0]) * k, s < tl ? FROM[1] - 0.5 * 9.8 * s * s : MIX_Y + 0.01, FROM[2] + (PIT[2] + p.dz - FROM[2]) * k);
      p.m.rotation.set(s * 4, s * 3, 0);
      p.m.scale.setScalar(s < tl ? 1 : 1 - 0.15 * ease((s - tl) / 1.5)); // settles a little into the mix
    }
  });
  let landT = 0;

  // ---- the new wall in its scaffold, the crane, stacks of blocks and bricks ----
  const wall = new THREE.Group();
  g.add(wall);
  const core = mapped(lumpyTex(35, { base: '#a39c90', clasts: 0, rocks: 55, repeat: [4, 1.5], dull: true }), 0.9);
  // a long wall: built up high on the left, still low on the right where the work is
  const SEGS = [[-8, -3.2, 3.6], [-3.2, -1.2, 2.4], [-1.2, 2.2, 1.05], [2.2, 6, 0.8]];
  for (const [x0, x1, h] of SEGS) {
    wall.add(M(rbox(x1 - x0, h, 1.2, 0.03), core, { at: [(x0 + x1) / 2, h / 2, WALL_Z - 0.6] }));
    const ft = reticTex(13, [1, 1]).clone(); ft.repeat.set((x1 - x0) / 0.9, Math.max(0.2, h - 0.25) / 0.9);
    wall.add(M(new THREE.BoxGeometry(x1 - x0, Math.max(0.2, h - 0.25), 0.08), mapped(ft, 0.86), { at: [(x0 + x1) / 2, Math.max(0.2, h - 0.25) / 2, WALL_Z + 0.03] }));
  }
  // the lumps in the new wall's core, on its top and face above the facing
  const ws = [];
  for (const [x0, x1, h] of SEGS) ws.push(...lumpSpots(Math.round((x1 - x0) * 5), (x0 + x1) / 2, h - 0.12, x1 - x0 - 0.1, 0.2, WALL_Z + 0.005, Math.round(x0 * 9 + 50), [0.025, 0.05]));
  wall.add(lumpsOn(ws, { seed: 6 }));
  // on the low stretch the worker pats in flight 9, a few bigger lumps on the top
  const PAT = [-0.2, 1.07, WALL_Z - 0.2];
  const topLumps = lumpsOn([[-0.5, 0.0, 0, 0.07], [-0.05, 0.25, 0, 0.06], [0.3, -0.1, 0, 0.065], [0.75, 0.2, 0, 0.05], [-0.9, 0.3, 0, 0.055]].map(([x, z, y, s]) => [x, z, y, s]), { seed: 8 });
  topLumps.rotation.x = -Math.PI / 2;
  topLumps.position.set(0, 1.055, WALL_Z - 0.4);
  wall.add(topLumps);
  wall.add(at(scaffold(5, 3.6, 1.1, 3), -5.6, 0, WALL_Z + 0.2));
  wall.add(at(ladder(3.2), -2.8, 0, WALL_Z + 0.5, 0.2));
  const crane = treadCrane(5);
  at(crane, 5.5, 0, -7.5, -0.5);
  g.add(crane);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2 - (i > 1 ? 1 : 0); k++) g.add(at(block(0.6, 0.35, 0.45, i % 2 ? '#c7b28a' : '#ab9a7e'), 4.2 + k * 0.65, i * 0.36, 1.6 + (i % 2) * 0.05, 0.1));
  const bricks = new THREE.Group();
  for (let y = 0; y < 5; y++) for (let k = 0; k < 4; k++) bricks.add(M(rbox(0.42, 0.08, 0.2, 0.01), matte(['#b0583a', '#a24e34', '#bd6644'][(y + k) % 3], 0.85), { at: [k * 0.44, 0.04 + y * 0.085, (y % 2) * 0.1] }));
  g.add(at(bricks, -4.6, 0, 1.6, 0.3));
  g.add(at(G(M(rbox(2.4, 0.05, 0.3, 0.01), mapped(plank('#a8865a', 6, 2), 0.85), { at: [0, 0.03, 0] }), M(rbox(2.4, 0.05, 0.3, 0.01), mapped(plank('#a8865a', 7, 2), 0.85), { at: [0.1, 0.08, 0.05], rot: [0, 0.05, 0] })), -3.2, 0, 3.2, 0.5));
  // a sign the foreman has chalked: the day's job
  g.add(at(G(M(cyl(0.04, 1.3, 8), matte('#6a4e36', 0.9), { at: [0, 0.65, 0] }), M(rbox(0.9, 0.5, 0.04, 0.01), mapped(signTex(['OPUS', { t: 'CAEMENTICIUM', size: 0.5 }], { w: 512, h: 256, bg: '#e9dcc0' }), 0.7), { at: [0, 1.4, 0] })), -3.6, 0, 0.4, 0.4));
  // far layer: a hut, cypresses, pines, the hills
  const hut = G(M(rbox(3, 2.2, 2.4, 0.04), mapped(plank('#8f6a46', 9, 10), 0.9), { at: [0, 1.1, 0] }));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.2, 4), paint('#b5463c', { roughness: 0.6 }));
  roof.position.y = 2.75; roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.8); roof.castShadow = true;
  hut.add(roof);
  g.add(at(hut, -9, 0, -6.5, 0.3));
  for (let i = 0; i < 12; i++) g.add(at(i % 3 === 0 ? stonePine(9 + r() * 3, i + 30) : cypress(6 + r() * 4, i + 30), -22 + i * 4 + r() * 2, 0, -12 - r() * 8));
  g.add(at(forestHill({ w: 240, h: 40, d: 100, trees: 22000, seed: 4, size: 0.3, base: '#4a6034' }), 0, -6, -95));

  // ================= the people =================
  const wk = add('worker', WORKER, { at: [-0.2, 0, -0.85], yaw: 0.15, face: 'happy' });
  const fm = add('foreman', FOREMAN, { at: [1.35, 0, -0.8], yaw: -0.1, face: 'stern' });
  const sh = shovel();
  g.add(sh);
  const GRIP = { pos: [0, -0.7, 0.08], rot: [0.9, 0, 0] };
  cast.attach(sh, -10, wk.actor.sockets.handR, GRIP);
  // lime riding on the blade from the scoop to the tip
  const load = limeHeap(0.11, 0.06, 9, 0.0, 14);
  load.position.set(0, -0.1, 0.06);
  load.rotation.x = 0.25;
  sh.userData.blade.parent.add(load);
  timed.push((t) => { load.visible = t > SCOOP + 0.35 && t < TIP; });
  wk.at(-10).carry({ hand: 'R', carry: [0.4, -0.5, 0.45] });
  wk.at(SCOOP).reach([HEAP[0] + 0.05, 0.32, HEAP[2] + 0.25], { hand: 'R', hold: 0.5 }).lookAt([HEAP[0], 0.3, HEAP[2]], { dur: 0.6 });
  wk.at(POUR).pour(sh, [PIT[0] - 0.2, 0.35, PIT[2] - 0.3], { hand: 'R', dur: POUR_DUR, grip: GRIP, tilt: 1.2 }).lookAt([PIT[0], MIX_Y + 0.9, PIT[2] + 1.2], { dur: 1.6 });
  wk.at(POUR + POUR_DUR + 0.1).carry({ hand: 'R', carry: [0.4, -0.5, 0.45] });
  { // where the blade is at the moment it tips: the lime falls from there
    cast.update(TIP);
    g.updateMatrixWorld(true);
    const v = new THREE.Vector3(0, -0.05, 0);
    sh.userData.blade.localToWorld(v);
    FROM[0] = v.x; FROM[1] = Math.max(MIX_Y + 0.3, v.y); FROM[2] = v.z;
    landT = TIP + Math.sqrt((2 * (FROM[1] - MIX_Y)) / 9.8);
  }
  wk.at(W.hisses - 0.05).flinch(0.6);
  wk.at(W.steams).lookAt([PIT[0], 1.8, PIT[2]], { dur: 0.9 }).face('happy');
  wk.at(W.doubter + 0.1).lookAt(fm, { dur: 2.6 }).face('calm');
  wk.at(23.16).lookAt([PIT[0], MIX_Y, PIT[2]], { dur: 1.2 });
  wk.at(W.heGets - 0.1).shrug(1.0).face('smug');
  fm.at(-1).handsOnHips().lookAt(wk);
  fm.at(W.scoffs - 0.08).laugh(0.75);
  fm.at(W.soak - 0.15).point([TUB[0], 0.6, TUB[2]], { hand: 'L', hold: 1.0 }).lookAt([TUB[0], 0.6, TUB[2]], { dur: 0.7 }).face('stern');
  fm.at(W.soak).says(1.85);
  fm.at(23.06).point([PIT[0], MIX_Y, PIT[2]], { hand: 'R', hold: 0.8 }).lookAt(wk, { dur: 1.2 });
  fm.at(W.heGets).handsOnHips().nod(2).face('smug');
  // flight 9, later: by the low stretch of the new wall
  wk.at(CUT.s9).stand({ at: [-0.9, 0, WALL_Z + 0.5], yaw: 0.45 }).face('smug');
  wk.at(CUT.s9 + 0.1).lookAt([1.6, 1.6, 4.5], { dur: 0.8 });
  wk.at(W.never - 0.3).tap(PAT, [W.never - 0.05, W.mistake - 0.05], { hand: 'L', lift: 0.3 });
  wk.at(W.repair - 0.2).tap([PAT[0] + 0.3, PAT[1], PAT[2] + 0.1], [W.repair], { hand: 'L', lift: 0.3, after: 0.6 });
  fm.at(CUT.s9).stand({ at: [0.55, 0, WALL_Z + 1.25], yaw: 0.05 }).face('think');
  fm.at(CUT.s9 + 0.1).lookAt([1.2, 1.5, 4.5], { dur: 1.2 });
  fm.at(W.mistake).shrug(1.1).face('worried');
  fm.at(W.repair + 0.1).lookAt([1.6, 1.6, 4.5], { dur: 0.8 });

  // ---- effects: steam and hiss from the pit, dust, glints ----
  const steamOp = (b) => (b < landT ? 0 : Math.min(0.22, 0.09 + 0.13 * ease((b - W.hisses + 0.3) / 0.6)) * (b > 23.6 ? 0.6 : 1));
  const steam = smoke({ at: (b) => [PIT[0] + Math.sin(b * 7.1) * 0.35, MIX_Y + 0.1, PIT[2] + Math.cos(b * 5.3) * 0.25], from: landT, to: CUT.s5 + 1, rate: 14, life: 2.4, rise: 1.0, drift: [0.15, -0.1], size: [0.3, 1.4], color: ['#ffffff', '#e8e4ea'], opacity: steamOp, spread: 0.4, soft: true, seed: 5 });
  g.add(steam.g);
  const steam2 = smoke({ at: [-0.6, 0.6, WALL_Z + 0.1], from: CUT.s9 - 1, rate: 3, life: 3, rise: 0.4, size: [0.3, 1.0], color: '#f2eee8', opacity: 0.12, soft: true, seed: 8 }); // a little haze by the wall
  g.add(steam2.g);
  const dust = puffs();
  g.add(dust.g);
  dust.burst(SCOOP + 0.3, [HEAP[0] + 0.05, 0.3, HEAP[2] + 0.25], { count: 6, size: 0.25, color: '#f4f0e8', life: 0.7, spread: 0.25, opacity: 0.5, seed: 3 });
  for (const p of drops) dust.burst(landT + p.d, [PIT[0] + p.dx, MIX_Y + 0.05, PIT[2] + p.dz], { count: 4, size: 0.18, color: '#f8f6f2', life: 0.6, spread: 0.18, rise: 0.6, opacity: 0.6, seed: Math.round(p.dx * 100 + 50) });
  for (const e of cast.events()) if (e.kind === 'hit' && e.t > CUT.s9) dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2] + 0.05], { count: 3, size: 0.12, color: '#e9e2d4', life: 0.5, spread: 0.12, opacity: 0.45, seed: Math.round(e.t * 10) });
  const stars = glint([{ at: [PAT[0] + 0.3, 1.12, WALL_Z - 0.2], size: 0.35, t0: W.repair + 0.05 }, { at: [PIT[0] + 0.2, MIX_Y + 0.1, PIT[2] - 0.1], size: 0.3, t0: W.lumps2 + 0.1 }]);
  g.add(stars.g);
  timed.push((t) => { steam.update(t); steam2.update(t); dust.update(t); stars.update(t); crane.userData.wheel.rotation.z = -t * 0.25; });

  const shots = [
    // ONE flight: wide on the site, in to the scoop, the pour, up with the steam, across to the foreman, down to the lumps
    // depth plan: the pit is near, the worker and foreman stand behind it, the wall is far; the heap (left) and the tub
    // (right) are beside the line. One push in from a high wide view, down to the pit, lifting a little with the steam
    // and widening for the two men on "soak", then in on the lumps in the mortar
    { name: 'site: quicklime straight into the mix, soak it first, he gets lumps', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: SUN, shadow: 12,
      T: [CUT.s4, SCOOP + 0.35, W.mix, W.steams, W.soak, W.lumps2, CUT.s5],
      pos: [[2.0, 4.4, 11.4], [1.0, 2.9, 8.0], [1.1, 2.6, 7.2], [1.0, 2.9, 6.8], [1.0, 2.5, 6.3], [0.6, 1.7, 4.2], [0.4, 1.5, 3.7]],
      look: [[0.1, 1.0, -0.6], [-0.2, 0.9, -0.6], [0.3, 0.9, -0.4], [0.4, 1.5, -0.3], [0.6, 1.1, -0.5], [0.05, 0.7, 0.1], [0.05, 0.65, 0.2]],
      fov: [38, 38, 40, 40, 46, 32, 30], focus: [12.5, 8.6, 7.4, 7.0, 6.6, 4.4, 3.8], K: [100, 80, 80, 80, 80, 70, 60], pace: 'push', band: 0.05 },
    // ONE flight: later, at the finished wall; the worker pats its lumps
    { name: 'site: the lumps were the repair kit', from: CUT.s9, to: CUT.end, in: 'cut', mood: SUN_LOW, shadow: 10,
      T: [CUT.s9, W.mistake, CUT.end],
      pos: [[2.6, 1.6, 3.4], [1.8, 1.8, 2.9], [1.3, 2.0, 2.5]],
      look: [[-0.5, 1.1, WALL_Z + 0.4], [-0.25, 1.15, WALL_Z + 0.4], [-0.25, 1.2, WALL_Z + 0.3]],
      fov: [34, 32, 30], focus: [7.4, 6.6, 6.0], K: 80, pace: 'push', band: 0.04 },
  ];
  const labels = [
    ['QUICKLIME', { at: [HEAP[0] + 0.55, 1.15, HEAP[2] + 0.3], from: W.quicklime, to: 19.73, rim: '#f6c35a', size: 0.048 }],
    ['HISS!', { at: [PIT[0] + 0.5, 1.6, PIT[2]], from: W.hisses, to: W.doubter - 0.1, rim: '#ff6b5a', size: 0.05 }],
    ['SOAK IT FIRST!', { at: [0.5, 2.25, -0.5], from: W.soak, to: W.heGets - 0.1, rim: '#7fc4f0', size: 0.048 }],
    ['LUMPS', { at: [PIT[0] + 0.05, 0.85, PIT[2]], from: W.lumps2, to: CUT.s5 - 0.05, rim: '#ff6b5a', icon: 'dot', size: 0.05 }],
    ['NOT A MISTAKE', { at: [PAT[0] + 0.3, 2.35, PAT[2]], from: W.never, to: W.repair - 0.1, rim: '#49d67c', size: 0.046 }],
    ['REPAIR KIT', { at: [PAT[0] + 0.3, 2.35, PAT[2]], from: W.repair, to: CUT.end, rim: '#49d67c', icon: 'tick', size: 0.058 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}
