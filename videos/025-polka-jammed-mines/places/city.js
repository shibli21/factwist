// 025 place: VIIPURI, 1941. One long street of stucco houses running east to a quay, the stone bridge to the castle
// islet and its round tower. Three visits:
//   flight 2 (CUT.s2)  the west end of the street: a column of troops marches in past the VIIPURI sign
//   flight 3 (CUT.s3)  days later: smoke rises beyond the roofs; a patrol walks the street; two sentries hold the
//                      bridge; a blast goes off far behind them at the bridge's end (dust and smoke, nobody hurt)
//   flight 7 (CUT.s7)  weeks on: a table radio outside a cafe plays the polka to two puzzled soldiers; up and along
//                      the unbroken street to the bridge, where a sapper carries a found receiver away
// Local space: the street along x, the north fronts at z = -6 facing +z, the south fronts at z = 11 facing -z, the
// quay at x = 10, the bridge from x = 10.5 to 38 at z = 2.5. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, brass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, sandbags, drum, lampPole, tree, pebbles, tufts, forestHill, signTex, grassTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { building, castle, archBridge, water, cobbleTex, stoneTex, notes, bicycle, radioMine, TROOP, SAPPER, SAPPER2, LISTENER } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const MARCH = sunAt(MOOD.GOLDEN, 40, 24);
const STREET = sunAt(MOOD.GOLDEN, -55, 26);
const QUIET = { ...sunAt(MOOD.GOLDEN, 20, 32), sun: '#ffe6bc' };
const between = (t, a, b) => t >= a && t < b;
const NZ = -6, SZ = 11, PAVE = 0.14, QX = 10, BZ = 2.5, WY = -2.4;
const BLAST1 = [100, 6, -28], BLAST2 = [36.5, 0.6, BZ + 1];
const CAFE_X = -28;

export function buildCity() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const r = rng(77);

  // ---- ground: cobbled street, pavements, kerbs, the west road with grass verges ----
  g.add(M(new THREE.PlaneGeometry(QX + 90, SZ - NZ), mapped(cobbleTex(33, [60, 10]), 0.82), { rot: [-Math.PI / 2, 0, 0], at: [(QX - 90) / 2, 0, (NZ + SZ) / 2], cast: false }));
  for (const [z, d] of [[NZ + 0.8, 1.6], [SZ - 0.8, 1.6]]) g.add(M(new THREE.BoxGeometry(QX + 62, PAVE, d), matte('#b5ada2', 0.85), { at: [(QX - 62) / 2, PAVE / 2, z] }));
  for (const z of [NZ + 1.6, SZ - 1.6]) g.add(M(new THREE.BoxGeometry(QX + 62, PAVE + 0.02, 0.18), matte('#8f8a84', 0.8), { at: [(QX - 62) / 2, (PAVE + 0.02) / 2, z] }));
  g.add(M(new THREE.PlaneGeometry(200, 140), mapped(grassTex(4, '#6f8a4a', [60, 40]), 1), { rot: [-Math.PI / 2, 0, 0], at: [-110, -0.02, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(200, 60), matte('#7c7a6e', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [-40, -0.03, -40], cast: false }));
  g.add(tufts([-95, -8, -62, 14], 5000, 7, (x, z) => z < NZ || z > SZ - 1 || x < -90), pebbles([-60, -4, 10, 9], 2400, 5));

  // ---- the houses: north row, south row, roofs behind ----
  const COLS = ['#d9c08a', '#c98a6a', '#e3d3a8', '#a9bca5', '#d9a47a', '#c4ccd4', '#e0c9a0', '#b9a8c8'];
  const row = (z0, ry, seed, from, to, depth) => {
    let x = from, k = 0;
    while (x < to) {
      const w = Math.min(6.5 + r() * 3, to - x), h = 11 + r() * 6, cafe = ry === 0 && Math.abs(x + w / 2 - CAFE_X) < w / 2;
      const b = building({ w, h, d: depth, face: COLS[(k + seed) % COLS.length], floors: Math.round(h / 3.3), cols: Math.max(2, Math.round(w / 2.2)), seed: seed * 10 + k, shop: cafe ? { text: 'KAHVILA', color: '#7a2a2e' } : k % 3 === 1 ? { text: ['LEIPOMO', 'APTEEKKI', 'KAUPPA', 'PARTURI'][k % 4], color: ['#2f4a6a', '#2f5a4a', '#5a3a6a'][k % 3] } : null });
      at(b, x + w / 2, 0, z0, ry);
      g.add(b);
      x += w + 0.05;
      k++;
    }
  };
  row(NZ, 0, 1, -62, QX - 0.5, 9);
  row(SZ, Math.PI, 4, -62, QX - 0.5, 9);
  // roofs behind the north row (the far layer of the city)
  for (let i = 0; i < 9; i++) { const b = building({ w: 9, h: 14 + (i % 3) * 3, d: 9, face: COLS[(i + 2) % COLS.length], floors: 5, cols: 4, seed: 300 + i }); at(b, -58 + i * 8.5, 0, NZ - 13); g.add(b); }
  // a church spire behind the roofs
  const spire = G(M(new THREE.BoxGeometry(5, 22, 5), matte('#d6cbb2', 0.85), { at: [0, 11, 0] }), M(new THREE.ConeGeometry(3.6, 12, 4), paint('#4f7d6c', { roughness: 0.4 }), { at: [0, 28, 0], rot: [0, Math.PI / 4, 0] }));
  at(spire, -38, 0, -32);
  g.add(spire);

  // ---- the quay, the water, the bridge, the castle ----
  g.add(M(new THREE.BoxGeometry(1.2, -WY + 0.2, 80), mapped(stoneTex('#a39b90', 9, [1, 20]), 0.85), { at: [QX + 0.4, WY / 2 - 0.1 + 0.1, 0] }));
  const wat = water(260, 260);
  wat.position.set(QX + 130, WY, 0);
  g.add(wat);
  const br = archBridge({ x0: QX + 0.4, x1: 38, wd: 8, wy: WY, arches: 3, seed: 7 });
  br.position.z = BZ;
  g.add(br);
  g.add(M(new THREE.BoxGeometry(10, -WY + 0.4, 14), mapped(stoneTex('#958d82', 13, [3, 1]), 0.85), { at: [42, WY / 2 + 0.2, BZ] }));
  g.add(M(new THREE.PlaneGeometry(10, 14), mapped(cobbleTex(35, [4, 6]), 0.82), { rot: [-Math.PI / 2, 0, 0], at: [42, 0.41, BZ], cast: false }));
  const cas = castle({ seed: 11 });
  at(cas, 62, WY + 1.4, BZ, 0.2);
  g.add(cas);
  // the far shore: low roofs and a wooded ridge
  for (let i = 0; i < 7; i++) { const b = building({ w: 8, h: 8 + (i % 3) * 3, d: 8, face: COLS[(i + 5) % COLS.length], floors: 3, cols: 3, seed: 400 + i }); at(b, 95 + i * 9, WY, -30 + (i % 2) * 6, -0.3); g.add(b); }
  const ridge = forestHill({ w: 260, h: 30, d: 90, trees: 9000, seed: 6, size: 0.6 });
  at(ridge, 120, WY, -110);
  g.add(ridge);
  const ridge2 = forestHill({ w: 200, h: 26, d: 80, trees: 7000, seed: 7, size: 0.6 });
  at(ridge2, -40, 0, -120);
  g.add(ridge2);

  // ---- the west road: verges, trees, the VIIPURI sign, a broken cart ----
  for (const [x, z, s] of [[-72, -9, 1.0], [-80, 13, 1.1], [-66, 14, 0.9], [-86, -10, 1.2], [-64, -12, 0.9]]) g.add(at(tree(7 * s, Math.round(x)), x, 0, z));
  const sgn = G(M(cyl(0.07, 2.8, 8), F.wood(F.PINE, 91), { at: [0, 1.4, 0] }), M(rbox(2.2, 0.6, 0.08, 0.02), mapped(signTex(['VIIPURI'], { w: 640, h: 170, bg: '#f4efe2', fg: '#27344f', border: '#27344f' }), 0.6), { at: [0, 2.6, 0.05] }));
  at(sgn, -66.5, 0, -1.2, 0.92);
  g.add(sgn);
  g.add(at(sandbags(6, 2, 3), -63.5, 0, -5.4, 0.2), at(crate(0.7, 2), -61.5, PAVE, -5.2, 0.3), at(drum('#5a6a4a'), -60.8, PAVE, -4.9));
  const cart = G(M(rbox(2.2, 0.12, 1.2, 0.02), F.wood(F.PINE, 92), { at: [0, 0.75, 0] }));
  for (const z of [-0.65, 0.65]) cart.add(M(new THREE.TorusGeometry(0.55, 0.05, 6, 20), F.wood(F.WALNUT, 93), { at: [0, 0.55, z] }));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI; for (const z of [-0.65, 0.65]) cart.add(M(cyl(0.02, 1.1, 5), F.wood(F.WALNUT, 93), { at: [0, 0.55, z], rot: [0, 0, a] })); }
  at(cart, -70, 0, 9, 0.4);
  cart.rotation.z = 0.12;
  g.add(cart);
  const poles = [];
  for (let i = 0; i < 6; i++) { const x = -88 + i * 16; poles.push(x); g.add(M(cyl(0.09, 7, 8, 0.06), matte('#5a4638', 0.9), { at: [x, 3.5, -8.5] }), M(rbox(1.3, 0.09, 0.09, 0.01), matte('#5a4638', 0.9), { at: [x, 6.4, -8.5] })); }

  // ---- street dressing: lamps, a bicycle, crates, sandbags at the quay, a handcart, posters ----
  for (const x of [-48, -34, -20, -6, 6]) g.add(at(lampPole(4.4, false), x, PAVE, NZ + 1.9, -Math.PI / 2));
  g.add(at(bicycle('#a3322e'), -24, PAVE, NZ + 1.0, 0.05), at(bicycle('#2e7d4f'), -12.6, PAVE, SZ - 1.0, Math.PI));
  g.add(at(crate(0.7, 21), -16, PAVE, NZ + 0.8, 0.2), at(crate(0.6, 22), -15.3, PAVE, NZ + 0.9, -0.3), at(drum('#c44140'), -2, PAVE, NZ + 0.8));
  g.add(at(sandbags(8, 3, 9), QX - 1.0, 0, -1.2, Math.PI / 2), at(sandbags(8, 3, 10), QX - 1.0, 0, 6.6, Math.PI / 2));
  const kiosk = G(M(cyl(0.6, 2.6, 16), paint('#2f5a4a', { roughness: 0.4 }), { at: [0, 1.3, 0] }), M(new THREE.ConeGeometry(0.75, 0.6, 16), paint('#2f5a4a', { roughness: 0.4 }), { at: [0, 2.9, 0] }));
  kiosk.add(M(cyl(0.61, 1.4, 16, 0.61), mapped(canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#efe6d0'; c.fillRect(0, 0, w, h); const q = rng(5); for (let i = 0; i < 9; i++) { c.fillStyle = ['#c4382c', '#2f4a6a', '#e3b23a', '#4f6a5e'][i % 4]; c.fillRect(i * 58 + 4, 10 + q() * 20, 50, 80); } }), 0.8), { at: [0, 1.5, 0] }));
  g.add(at(kiosk, -40, PAVE, NZ + 1.0));
  g.add(at(F.wasteBasket({ color: '#3f5a4c', seed: 2 }), -33, PAVE, NZ + 1.3));

  // ---- the cafe front: a table with a radio, two chairs, two soldiers listening ----
  const tbl = F.smallTable({ w: 0.8, d: 0.6, h: 0.72, shelf: false });
  at(tbl, CAFE_X, PAVE, NZ + 0.95);
  g.add(tbl);
  const rad = F.radio();
  rad.scale.setScalar(1.6);
  at(rad, CAFE_X, PAVE + 0.72, NZ + 0.85, 0);
  g.add(rad);
  g.add(at(F.cup('#c4382c'), CAFE_X + 0.28, PAVE + 0.72, NZ + 1.05), at(F.cup('#2f4a6a'), CAFE_X - 0.29, PAVE + 0.72, NZ + 1.1));
  for (const [dx, ry] of [[-0.6, 0.4], [0.6, -0.4]]) g.add(at(F.sideChair({ seat: 0.48 }), CAFE_X + dx, PAVE, NZ + 1.05, ry));
  g.add(at(F.sideChair({ seat: 0.48 }), CAFE_X + 1.9, PAVE, NZ + 1.3, -0.2));
  // an awning over the cafe window
  g.add(M(new THREE.BoxGeometry(4.2, 0.06, 1.6), mapped(canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#f4efe2' : '#a3322e'; c.fillRect(i * 16, 0, 16, h); } }), 0.8), { at: [CAFE_X, 3.3, NZ + 0.75], rot: [0.32, 0, 0] }));

  // ---- people ----
  // flight 2: a column of eight marches in, two files
  const COL = [];
  for (let i = 0; i < 8; i++) {
    const rowi = Math.floor(i / 2), z = 1.6 + (i % 2) * 1.3;
    const m = add('t' + i, TROOP, { at: [-67 - rowi * 1.7, 0, z], yaw: Math.PI / 2, face: 'stern', idle: 0 });
    m.at(CUT.s2 - 0.6).stand({ at: [-66 - rowi * 1.7, 0, z], yaw: Math.PI / 2 }).then.walkTo([-40 - rowi * 1.7, 0, z], { speed: 1.45 });
    if (i < 2) m.at(W.y1941 - 0.2).lookAt([-57.5, 1.8, 5.5], { dur: 1.5 });
    COL.push(m);
  }
  // flight 3: a patrol of two walks the street toward us; two sentries at the bridge's near end
  const p1 = add('p1', TROOP, { at: [9, 0, -2.0], yaw: -Math.PI / 2, face: 'stern' });
  const p2 = add('p2', TROOP, { at: [9.8, 0, -3.2], yaw: -Math.PI / 2, face: 'calm' });
  p1.at(CUT.s3 - 0.3).stand({ at: [9, 0, -2.0], yaw: -Math.PI / 2 }).then.walkTo([-12, 0, -2.0], { speed: 1.35 });
  p2.at(CUT.s3 - 0.3).stand({ at: [9.8, 0, -3.2], yaw: -Math.PI / 2 }).then.walkTo([-11.2, 0, -3.2], { speed: 1.35 });
  p1.at(W.streets - 0.4).lookAt([-1, 2.0, 4.5], { dur: 1.2 });
  p2.at(W.explosions).lookAt(BLAST1, { dur: 1.4 }).face('worried');
  const s1 = add('s1', TROOP, { at: [13, 0.36, BZ - 1.1], yaw: -Math.PI / 2 + 0.2, face: 'calm' });
  const s2 = add('s2', TROOP, { at: [13.5, 0.36, BZ + 1.1], yaw: -Math.PI / 2 - 0.25, face: 'calm' });
  s1.at(W.bridges - 0.5).lookAt([4, 2.1, 3.2], { dur: 1.4 });
  s1.at(W.goOff + 0.12).flinch(0.9);
  s2.at(W.goOff + 0.16).gasp(1.2);
  s1.at(W.goOff + 0.9).kneel({ yaw: -Math.PI / 2 + 0.2 }).lookAt(BLAST2, { dur: 3 }).face('worried');
  s2.at(W.goOff + 1.3).lookAt(BLAST2, { dur: 3 }).face('shock');
  // flight 7: two soldiers at the cafe table listen to the radio; a sapper carries a found receiver off the bridge
  const l1 = add('l1', LISTENER, { at: [CAFE_X - 0.6, PAVE, NZ + 1.15], yaw: 0.4, face: 'think' });
  const l2 = add('l2', SAPPER2, { at: [CAFE_X + 0.6, PAVE, NZ + 1.15], yaw: -0.4, face: 'deadpan' });
  l1.at(-1).sit({ seat: 0.5, yaw: 0.4 });
  l2.at(-1).sit({ seat: 0.5, yaw: -0.4 });
  l1.at(CUT.s7 - 0.5).lookAt(() => [CAFE_X, PAVE + 1.0, NZ + 0.85], { dur: 1.8 });
  l2.at(CUT.s7 - 0.5).lookAt([CAFE_X - 0.2, 1.5, 3], { dur: 1.6 });
  l2.at(W.music - 0.2).says(0.0);
  l1.at(W.anyone - 0.3).lookAt([CAFE_X + 0.4, 1.5, 3], { dur: 1.5 }).shrug(1.0).face('deadpan');
  l2.at(W.anyone).lookAt(() => [CAFE_X, PAVE + 1.0, NZ + 0.85], { dur: 1.6 }).nod(2).face('calm');
  const cs = add('cs', SAPPER, { at: [22, 0.43, BZ - 0.6], yaw: -Math.PI / 2, face: 'calm' });
  const cs2 = add('cs2', SAPPER2, { at: [23, 0.43, BZ + 0.8], yaw: -Math.PI / 2, face: 'calm' });
  const box = radioMine({ lidOpen: 0 });
  box.scale.setScalar(0.7);
  g.add(box);
  box.position.set(22, 0.43, BZ - 0.6);
  cast.attach(box, -10, cs.actor.sockets.handR, { pos: [-0.18, -0.05, 0.12], rot: [0, Math.PI / 2, 0] });
  cs.at(-10).carry({ hand: 'R', carry: [0.25, -0.5, 0.55] });
  cs.at(-10).carry({ hand: 'L', carry: [0.25, -0.5, 0.55] });
  cs.at(CUT.s7 + 1.2).walkTo([12, 0, BZ - 0.6], { speed: 1.2 });
  cs2.at(CUT.s7 + 1.4).walkTo([13, 0, BZ + 0.8], { speed: 1.2 });
  cs2.at(W.city).lookAt([4, 4.5, 9], { dur: 1.5 }).face('happy');

  // ---- effects: footfall dust, two blasts (dust and smoke only), radio notes ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' && ((e.t > CUT.s2 - 0.3 && e.t < CUT.s4 + 0.3) || (e.t > CUT.s7 - 0.3 && e.t < CUT.s8 + 0.3))) dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 2, size: 0.24, color: '#b9ae9e', life: 0.5, spread: 0.15, opacity: 0.28, seed: Math.round(e.t * 100 + e.pos[2] * 7) });
  dust.burst(W.explosions - 0.1, BLAST1, { count: 16, size: 9.0, color: '#8a7c72', life: 3.8, spread: 8.0, rise: 3, opacity: 0.85, seed: 5, flash: 7 });
  dust.burst(W.goOff, BLAST2, { count: 16, size: 2.6, color: '#a39484', life: 3.2, spread: 3.2, rise: 1.6, opacity: 0.85, seed: 9, flash: 2.4 });
  dust.burst(W.goOff + 0.15, [BLAST2[0] - 2, 0.5, BLAST2[2] - 1], { count: 10, size: 1.8, color: '#b4a898', life: 2.6, spread: 2.4, rise: 1.0, opacity: 0.7, seed: 10 });
  const plume1 = smoke({ at: [BLAST1[0], BLAST1[1] + 2, BLAST1[2]], rate: 7, life: 6, rise: 4, drift: [0.9, 0.2], size: [6, 20], color: ['#6f6670', '#aaa2ac'], opacity: 0.75, from: W.explosions, to: CUT.s4, seed: 3 });
  const plume2 = smoke({ at: [BLAST2[0], BLAST2[1] + 1.2, BLAST2[2]], rate: 9, life: 4.5, rise: 2.0, drift: [0.6, -0.3], size: [1.6, 7], color: ['#7f7680', '#bdb5bf'], opacity: 0.65, from: W.goOff + 0.05, to: CUT.s4, seed: 4 });
  g.add(plume1.g, plume2.g);
  const nt = notes({ at: [CAFE_X, PAVE + 1.25, NZ + 1.15], count: 8, from: CUT.s7 - 0.5, to: CUT.s8, rise: 0.9, size: 0.17, seed: 4 });
  g.add(nt.g);
  timed.push((t) => { dust.update(t); plume1.update(t); plume2.update(t); nt.update(t); });

  // ---- cameras ----
  const shots = [
    // ONE flight: beside the column as it marches in; round to look down the street to the castle tower
    { name: 'city: the troops march back into Viipuri', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: MARCH, shadow: 30,
      T: [CUT.s2, W.y1941 + 0.2, W.viipuri + 0.1, CUT.s3],
      pos: [[-58.0, 1.7, 5.6], [-57.6, 1.75, 5.6], [-56.8, 2.1, 6.0], [-55.5, 2.8, 6.6]],
      look: [[-64.5, 1.45, 1.8], [-63.0, 1.6, 1.4], [-50, 2.4, 1.5], [-20, 4.5, 2.5]],
      fov: [38, 38, 38, 38], focus: [7.3, 6.5, 8, 14], K: [60, 60, 45, 30], band: 0.03 },
    // ONE flight: up at the smoke over the roofs; down to the patrol coming toward us; along the bridge to its two
    // sentries; the blast at the far end behind them; up with the smoke
    { name: 'city: the explosions kept coming; the streets, the bridges, and a blast', from: CUT.s3, to: CUT.s4, in: 'cut', mood: STREET, shadow: 30,
      T: [CUT.s3, W.coming + 0.2, W.streets - 0.2, W.bridges + 0.1, W.goOff + 0.2, W.behind, CUT.s4],
      pos: [[-12, 2.0, 6.5], [-9, 2.0, 6.0], [-1, 2.0, 4.5], [4, 2.1, 3.2], [6.0, 2.2, 3.0], [7.0, 4.0, 3.4], [7.6, 5.0, 3.6]],
      look: [[5.2, 3.6, 1.2], [8.2, 3.4, 0.6], [5, 1.6, -2.0], [20, 1.7, 2.6], [22, 2.2, 2.6], [28, 5, 2.0], [30, 7, 1.5]],
      fov: [40, 40, 36, 34, 34, 36, 38], focus: [30, 30, 7.6, 9.6, 8.0, 22, 24], K: [25, 25, 50, 45, 45, 30, 28], band: 0.03 },
    // ONE flight: on the radio and its two listeners, then up and along the unbroken street to the bridge
    { name: 'city: music to anyone with a radio; the city kept from more damage', from: CUT.s7, to: CUT.s8, in: 'whip', dir: -1, mood: QUIET, shadow: 30,
      T: [CUT.s7, W.anyone + 0.2, W.radio3 + 0.3, W.keeping + 0.3, W.damage, CUT.s8],
      pos: [[CAFE_X + 0.2, 1.3, NZ + 5.6], [CAFE_X + 0.4, 1.4, NZ + 6.0], [CAFE_X + 2.0, 2.6, NZ + 7.4], [-12, 5.5, 6.5], [0, 4.2, 5.8], [3, 3.6, 5.2]],
      look: [[CAFE_X, 1.0, NZ + 1.1], [CAFE_X, 1.0, NZ + 1.1], [CAFE_X + 3, 1.4, NZ + 1.2], [6, 2.5, 1], [14, 1.4, 2.5], [15, 1.4, 2.5]],
      fov: [40, 40, 38, 38, 34, 32], focus: [4.5, 4.9, 6.8, 18, 14.5, 12], K: [60, 60, 50, 30, 40, 45], band: 0.03 },
  ];
  const labels = [
    ['VIIPURI, 1941', { at: [-66.5, 3.5, -1.2], from: W.y1941 - 0.05, to: CUT.s3 - 0.05, size: 0.06, rim: '#f6c35a' }],
  ];

  function update(t) {
    const v2 = between(t, CUT.s2, CUT.s3), v3 = between(t, CUT.s3, CUT.s4), v7 = between(t, CUT.s7, CUT.s8);
    for (const rr of cast.roles) {
      const n = rr.name;
      rr.actor.g.visible = n[0] === 't' ? v2 : n === 'p1' || n === 'p2' || n === 's1' || n === 's2' ? v3 : v7;
    }
    box.visible = v7;
    for (const f of timed) f(t);
    cast.update(t);
  }
  return { g, update, shots, labels };
}
