// 008, Hanoi's French quarter as a cut block (x = 100): villas above, the sewer below, a bathroom, the manhole (shots 2-4, 7).
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, woodTex, plasterTex, brickTex, mudTex, Batch, building, lampPost, canopyTree,
  foregroundCanopy, stoneTex, ironTex, meadowTex,
} from '@kit/kit.js';
import { makeCharacter, walkPose } from '@kit/char.js';
import {
  HANOI, TM, clamp01, cobbleTex, label, lerp, makeRat, people, pop, scurry, smooth, soilTex, tagMesh, tileTex,
  placeKit,
} from './common.js';
import timing from '../timing.json';

const { W } = timing;

export function buildStreet() {
  const { g: ST, regChar, anims, update } = placeKit('street');
  const { catcherSet, catcherSet2, ladySet, officialWide } = people();
  const FZ = 2.2; // front face of the block
  {
    const B = new Batch();
    // top surfaces
    B.box(toonMap(cobbleTex()), 40, 0.1, 5.0, 105, -0.05, -4.6, { noEdge: true });
    B.box(toonMap(stoneTex('#d9cdb0', 3, [16, 2])), 40, 0.14, 4.3, 105, -0.05, FZ - 2.15, { noEdge: true });
    B.box(toonMap(meadowTex('#6fa647', 5, [16, 3])), 40, 0.1, 7.0, 105, -0.05, -10.6, { noEdge: true });
    for (let x = 86; x <= 124; x += 2) B.box('#b9b2a2', 1.9, 0.12, 0.14, x, 0.02, -2.15, { noEdge: true }); // kerb
    // cut faces: soil above and below the tunnel
    const soil = toonMap(soilTex());
    B.box(soil, 40, 1.25, 0.5, 105, -0.73, FZ - 0.25, { noEdge: true });
    B.box(soil, 40, 1.2, 3.0, 105, -3.9, FZ - 1.5, { noEdge: true });
    B.box(toon('#4a3222'), 40, 4.4, 0.3, 105, -2.3, FZ - 3.2, { noEdge: true });
    B.box(toon('#5e3f2a'), 0.3, 4.4, 16.4, 84.9, -2.25, -6, { noEdge: true });
    B.box(toon('#5e3f2a'), 0.3, 4.4, 16.4, 125.1, -2.25, -6, { noEdge: true });
    // the brick sewer, open to the camera
    const arch = new THREE.CylinderGeometry(1.05, 1.05, 40, 22, 1, true, Math.PI / 2, Math.PI);
    arch.rotateZ(Math.PI / 2);
    B.add(arch, toonMap(brickTex('#a8604a', 3), { side: THREE.DoubleSide }), TM(105, -2.3, FZ - 0.1));
    B.box(toonMap(brickTex('#8f5240', 4)), 40, 0.16, 1.5, 105, -3.28, FZ - 0.85, { noEdge: true }); // floor ledge
    B.box(flat('#5f8f7a'), 40, 0.02, 0.7, 105, -3.19, FZ - 0.45, { noEdge: true }); // water channel
    for (let x = 88; x <= 122; x += 3.4) B.add(new THREE.TorusGeometry(1.05, 0.09, 6, 16, Math.PI), toonMap(brickTex('#8f5240', 5)), TM(x, -2.3, FZ - 0.08, { ry: Math.PI / 2, rx: 0 }));
    // the big table the block stands on
    B.box(toon('#3d5f6e'), 120, 0.3, 60, 105, -4.65, 10, { noEdge: true });
    // HANOI 1902 post
    const wood = toonMap(woodTex('#7a5234', 4, 1));
    B.box(wood, 0.14, 2.5, 0.14, 95.5, 1.25, 0.5, { hull: 0.02 });
    B.box(flat(INK), 2.0, 0.78, 0.06, 95.5, 2.0, 0.6, { noEdge: true });
    B.plane(label(['HANOI 1902'], { w: 900, h: 330, bg: '#efe2c0' }), 1.9, 0.68, 95.5, 2.0, 0.64);
    // flagpole with the tricolour
    B.cyl('#e9e2d0', 0.05, 0.07, 6.2, 99.4, 3.1, -7.4, { seg: 8, hull: 0.02 });
    [['#2f5fa8', 0], ['#fbf6e6', 1], ['#d8402f', 2]].forEach(([c, i]) => B.box(c, 0.62, 1.2, 0.04, 99.76 + i * 0.62, 5.5, -7.4, { noEdge: true }));
    B.box(flat(INK), 1.92, 1.26, 0.02, 100.38, 5.5, -7.43, { noEdge: true });
    // lamps, benches, planters
    for (const x of [91.5, 104.5, 115.5]) lampPost(B, x, 0, -2.6, 3.2);
    for (const x of [93, 113.6, 121]) { B.box(toonMap(stoneTex('#c9bfa6', 6)), 0.9, 0.5, 0.9, x, 0.25, -1.4, { hull: 0.02 }); B.sph('#3a8b45', 0.5, x, 0.85, -1.4, { ws: 10, hs: 8, hull: 0.02 }); B.sph('#94cc44', 0.3, x - 0.2, 1.12, -1.25, { ws: 8, hs: 6 }); }
    // manhole with its lid beside it
    B.cyl(flat('#1f1a20'), 0.46, 0.46, 0.02, 99.7, 0.035, -0.8, { seg: 18, noEdge: true });
    B.cyl(toonMap(ironTex('#55606a', 4)), 0.54, 0.54, 0.05, 99.7, 0.03, -0.8, { seg: 18, hull: 0.012 });
    B.cyl(flat('#1f1a20'), 0.44, 0.44, 0.06, 99.7, 0.035, -0.8, { seg: 18, noEdge: true });
    B.cyl(toonMap(ironTex('#55606a', 4)), 0.5, 0.5, 0.07, 98.5, 0.06, -1.5, { seg: 18, hull: 0.012, rz: 0.08 });
    // tally board
    for (const dx of [-0.85, 0.85]) B.box(wood, 0.1, 2.5, 0.1, 101.8 + dx, 1.25, -0.42, { hull: 0.015 });
    B.box(wood, 2.1, 1.5, 0.06, 101.8, 1.75, -0.36, { hull: 0.015 });
    B.plane(label(['RATS KILLED', '12 JUNE 1902', ' ', ' '], { w: 900, h: 620, bg: '#fbf6e6' }), 1.95, 1.35, 101.8, 1.75, -0.32);
    // iron drain pipe from the sewer up to the bathroom
    B.cyl(toonMap(ironTex('#6f7a84', 6)), 0.2, 0.2, 1.5, 109, -0.6, FZ + 0.22, { seg: 12, hull: 0.015 });
    B.cyl(toonMap(ironTex('#55606a', 6)), 0.25, 0.25, 0.1, 109, -1.3, FZ + 0.22, { seg: 12, hull: 0.012 });
    // bathroom cutaway (x 107..111.2, open to the camera)
    const tile = toonMap(tileTex('#f4f8fb', '#8fc4dc', 6, [3, 2]));
    B.box(toonMap(tileTex('#f4f8fb', '#3f6f93', 6, [3, 2.6])), 4.2, 0.08, 3.6, 109.1, 0.07, FZ - 1.8, { noEdge: true });
    B.box(tile, 4.2, 3.0, 0.14, 109.1, 1.5, FZ - 3.6, { noEdge: true });
    B.box(tile, 0.14, 3.0, 3.6, 107.0, 1.5, FZ - 1.8, { noEdge: true });
    B.box(tile, 0.14, 3.0, 3.6, 111.2, 1.5, FZ - 1.8, { noEdge: true });
    B.box(toonMap(plasterTex('#f0dfb8', 4)), 4.5, 0.2, 3.8, 109.1, 3.1, FZ - 1.8, { hull: 0.02 });
    B.box('#b5452f', 4.9, 0.14, 4.2, 109.1, 3.27, FZ - 1.8, { hull: 0.02 });
    B.box('#f4f8fb', 1.9, 0.62, 0.85, 108.1, 0.42, FZ - 2.95, { hull: 0.03 }); // bathtub
    B.box('#cfe9f5', 1.7, 0.05, 0.66, 108.1, 0.72, FZ - 2.95, { noEdge: true });
    B.cyl('#e0b354', 0.03, 0.03, 0.4, 107.35, 0.95, FZ - 2.95, { seg: 6 });
    B.box(flat('#bfe6f5'), 0.9, 0.9, 0.04, 110.2, 2.0, FZ - 3.5, { noEdge: true }); // window
    B.box(toonMap(woodTex('#7a5234', 4, 1)), 1.0, 0.08, 0.08, 110.2, 2.0, FZ - 3.46, { noEdge: true });
    B.box(toonMap(woodTex('#7a5234', 4, 1)), 0.08, 1.0, 0.08, 110.2, 2.0, FZ - 3.46, { noEdge: true });
    B.cyl(flat('#1f1a20'), 0.2, 0.2, 0.02, 109, 0.12, FZ - 0.25, { seg: 12, noEdge: true }); // floor drain
    // chair the lady stands on
    const cw = toonMap(woodTex('#a9794d', 6, 1));
    B.box(cw, 0.6, 0.06, 0.55, 110.25, 0.62, FZ - 1.6, { hull: 0.012 });
    for (const dx of [-0.25, 0.25]) for (const dz of [-0.22, 0.22]) B.box(cw, 0.06, 0.55, 0.06, 110.25 + dx, 0.36, FZ - 1.6 + dz, { noEdge: true });
    B.box(cw, 0.6, 0.7, 0.06, 110.25, 1.0, FZ - 1.86, { hull: 0.012 });
    ST.add(B.build());
    // villas along the far side of the street
    [[91.5, 3, '#f0dca6'], [101.5, 5, '#f4e6c0'], [111.5, 7, '#efd39a'], [121, 9, '#f4e6c0']].forEach(([x, seed, col]) => {
      const v = building({ W: 8.4, D: 6, floors: 2, brick: col, trim: '#fbf6e6', dark: '#3f8a6a', seed, doorColor: '#3f8a6a', litRatio: 0.1 });
      v.position.set(x, 0, -11.2);
      ST.add(v);
    });
    const T = new Batch();
    for (const [x, s] of [[96.5, 21], [107, 22], [117, 23], [87, 24]]) canopyTree(ST, T, x, 0, -7.6, { h: 4.6, seed: s, leanX: ((s % 3) - 1) * 0.4, canopyScale: 3.2 });
    // far hills
    for (const [dx, r] of [[-20, 40], [12, 48], [44, 42]]) T.sph('#a9c79a', r, 105 + dx, -r * 0.8, -70, { ws: 16, hs: 9 });
    ST.add(T.build());
    foregroundCanopy(ST, 93.6, 4.5, 3.4, { scale: 3.0, seed: 33 });
  }
  const tallyNum = tagMesh(ST, ['20,114'], 1.7, 0.62, 101.8, 1.45, -0.27, '#e8392c', '#fff6e6');
  const plagueTag = tagMesh(ST, ['PLAGUE'], 1.6, 0.56, 108.5, 2.35, FZ - 3.5, '#e8392c', '#fff6e6');
  // rats in the sewer (always running while the camera is below), a nest, climbers, bathroom invaders, the tailless ones
  const sewerRats = Array.from({ length: 14 }, (_, i) => makeRat(ST, { col: i, s: 0.95 + (i % 3) * 0.12 }));
  const nestG = new THREE.Group();
  {
    const b = new Batch();
    const r = rng(4);
    for (let i = 0; i < 16; i++) b.box(i % 2 ? '#d9b86a' : '#c4a052', 0.5 + r() * 0.3, 0.035, 0.05, (r() - 0.5) * 0.5, 0.05 + r() * 0.12, (r() - 0.5) * 0.4, { ry: r() * 3, rz: (r() - 0.5) * 0.5, noEdge: true });
    nestG.add(b.build());
    nestG.position.set(107.6, -3.2, FZ - 0.95);
    ST.add(nestG);
  }
  const nestRats = Array.from({ length: 7 }, (_, i) => makeRat(nestG, { col: i + 1, s: i === 0 ? 1.15 : 0.5 }));
  const climbers = [0, 1, 2, 3].map((i) => makeRat(ST, { col: i + 2, s: 0.9 }));
  const bathRats = [0, 1, 2, 3, 4].map((i) => makeRat(ST, { col: i, s: 0.95 }));
  const streetRats = [0, 1, 2, 3, 4, 5].map((i) => makeRat(ST, { col: i + 1, s: 1.0 }));
  const taillessRats = [0, 1, 2, 3, 4].map((i) => makeRat(ST, { col: i, s: 1.15, tail: false }));
  const lady = regChar(ST, makeCharacter(ladySet), 110.25, 0.65, FZ - 1.6, 0, (t) => {
    const scared = smooth((t - W.climbed - 0.5) / 0.3);
    lady.pose({ hip: 0.03 * scared * Math.abs(Math.sin(t * 11)), lean: 0.05 * Math.sin(t * 9) * scared, head: -0.1,
      armR: { x: 0.4, y: lerp(1.0, 1.75, scared), bend: 1 }, armL: { x: -0.4, y: lerp(1.0, 1.72, scared), bend: -1 },
      legs: scared > 0.5 ? { L: { x: -0.08, y: 0.1 * Math.max(0, Math.sin(t * 11)) }, R: { x: 0.1, y: 0.1 * Math.max(0, -Math.sin(t * 11)) } } : null,
      mouth: scared > 0.4 ? 'open' : 'smile', blink: false });
  });
  // rat catchers with lanterns and sacks
  const lantern = () => { const b = new Batch(); b.box(flat('#ffe27a'), 0.12, 0.16, 0.12, 0, -0.1, 0, { hull: 0.012 }); b.box('#2b2a30', 0.15, 0.03, 0.15, 0, 0, 0, { noEdge: true }); b.box('#2b2a30', 0.15, 0.03, 0.15, 0, -0.2, 0, { noEdge: true }); return b.build(); };
  const sackSmall = () => { const b = new Batch(); b.sph(toonMap(mudTex('#9a7a4c', 3, [2, 2])), 0.2, 0, -0.16, 0, { sx: 0.9, sy: 1.2, sz: 0.8, ws: 10, hs: 8, hull: 0.015 }); return b.build(); };
  const catch1 = regChar(ST, makeCharacter(catcherSet), 98.75, 0.02, -0.55, 0.2, (t) => {
    catch1.pose({ hip: 0.008 * Math.sin(t * 2.2), head: 0.12, armR: { x: 0.45, y: 1.3 + 0.03 * Math.sin(t * 3), bend: 1 }, armL: { x: -0.3, y: 0.85, bend: -1 }, mouth: 'smile', blink: Math.abs((t % 3) - 1.3) < 0.07 });
  });
  { const l = lantern(); l.position.set(0.47, 1.28, 0.04); catch1.body.add(l); const s = sackSmall(); s.position.set(-0.32, 0.86, 0.03); catch1.body.add(s); }
  const catch2 = regChar(ST, makeCharacter(catcherSet2), 100.7, 0.02, -0.7, -0.2, (t) => {
    const go = smooth((t - W.sent + 0.55) / 0.6), down = smooth((t - W.sent - 0.05) / 0.9);
    catch2.g.position.set(lerp(100.75, 99.7, go), 0.02 - 1.9 * down, lerp(-0.6, -0.8, go));
    catch2.g.visible = down < 0.98;
    if (go > 0 && go < 1) { catch2.pose({ ...walkPose(t * 2.6), mouth: 'smile', blink: false }); return; }
    catch2.pose({ hip: 0.008 * Math.sin(t * 2.5), head: -0.1, armL: { x: -0.42, y: 1.25, bend: -1 }, armR: { x: 0.3, y: 0.9, bend: 1 }, mouth: 'smile', blink: false });
  });
  { const l = lantern(); l.position.set(-0.44, 1.22, 0.04); catch2.body.add(l); }
  // shot 7: the official on the pavement
  const offStreet = regChar(ST, makeCharacter(officialWide), 118.0, 0.02, 0.2, 0, (t) => {
    const see = smooth((t - W.notice) / 0.3);
    offStreet.pose({ hip: 0.008 * Math.sin(t * 2.2), lean: 0.05 * see, head: -0.2 * see, armR: { x: 0.4, y: lerp(0.8, 1.3, see), bend: 1 }, armL: { x: -0.4, y: lerp(0.8, 1.25, see), bend: -1 }, mouth: see > 0.5 ? 'o' : 'smile', blink: false });
  });
  anims.push((t) => {
    // sewer traffic: rats loop along the ledge in both directions
    sewerRats.forEach((r, i) => {
      const dir = i % 3 === 0 ? -1 : 1, sp = 2.2 + (i % 4) * 0.5, span = 30;
      const u = ((t * sp + i * 2.3) % span + span) % span;
      const x = dir > 0 ? 90 + u : 120 - u;
      r.g.visible = t > 8 && t < 32;
      scurry(r, t, x, -3.2, FZ - 0.55 - (i % 3) * 0.3, dir, i);
    });
    nestRats.forEach((r, i) => {
      const k = i === 0 ? 1 : pop((t - W.bred + 0.2 - i * 0.12) / 0.25);
      r.g.visible = k > 0.01;
      r.g.scale.setScalar(k);
      const a = i * 1.1;
      r.g.position.set(i === 0 ? -0.1 : 0.25 * Math.cos(a) + 0.12, 0.12 + (i === 0 ? 0 : 0.02 * Math.abs(Math.sin(t * 9 + i))), i === 0 ? -0.05 : 0.22 * Math.sin(a) + 0.1);
      r.g.rotation.y = i === 0 ? 0.3 : a + Math.sin(t * 3 + i) * 0.4;
    });
    // up the pipe on "climbed", out over the bathroom floor
    climbers.forEach((r, i) => {
      const u = clamp01((t - (W.climbed - 0.35) - i * 0.22) / 0.75);
      r.g.visible = u > 0 && u < 1;
      r.g.position.set(109 + (i % 2 ? 0.08 : -0.08), lerp(-2.6, 0.0, u), FZ + 0.46);
      r.g.rotation.set(0, 0, Math.PI / 2);
      r.inner.rotation.z = Math.sin(t * 17 + i) * 0.1;
    });
    bathRats.forEach((r, i) => {
      const t0 = W.climbed + 0.35 + i * 0.22, dt = t - t0;
      r.g.visible = dt > 0 && t < 22;
      if (dt <= 0) return;
      const a = dt * 3.2 + i * 1.3, rad = Math.min(1.0, 0.25 + dt * 0.9) * (0.7 + (i % 3) * 0.15);
      const x = 109.4 + rad * Math.cos(a) * 1.25, z = FZ - 1.2 + rad * Math.sin(a) * 0.75;
      scurry(r, t, x, 0.11, z, 1, i);
      r.g.rotation.y = -a - Math.PI / 2;
    });
    let u = pop((t - W.plague) / 0.3);
    plagueTag.visible = u > 0.01 && t < 32; plagueTag.scale.setScalar(u * (1 + 0.04 * Math.sin(t * 8)));
    u = pop((t - W.n20k) / 0.25);
    tallyNum.visible = u > 0.01; tallyNum.scale.setScalar(u);
    // "it was not enough": rats run past the tally board
    streetRats.forEach((r, i) => {
      const x = 97.5 + (t - (W.notEnough - 0.9) - i * 0.3) * 3.0;
      r.g.visible = t > 20 && t < 32 && x > 97.6 && x < 107;
      scurry(r, t, x, 0.03, 0.55 + (i % 3) * 0.35, 1, i * 1.7);
    });
    // shot 7: live rats, no tails
    taillessRats.forEach((r, i) => {
      const x = 120.6 - (t - (W.notice - 0.15) - i * 0.55) * 2.0;
      r.g.visible = t > 43 && t < 48 && x < 120.4 && x > 115;
      scurry(r, t, x, 0.03, 0.95 + (i % 2) * 0.3, -1, i * 2.1);
    });
  });

  const shots = [
    {
      name: 'place 2 (shots 2-4): HANOI 1902, the villas, down the cut face to the sewer, the nest, up the pipe to the bathroom, back to the manhole and the tally',
      from: 3.90, to: 31.30,
      T: [3.90, 5.50, 7.60, 9.60, 11.20, 13.00, 14.60, 16.00, 17.40, 19.60, 21.60, 23.40, 25.40, 27.40, 29.00, 31.30],
      pos: [[96.6, 1.7, 4.2], [95.9, 1.75, 5.0], [98.0, 2.3, 7.4], [101.0, 1.0, 8.6], [103.0, -1.6, 7.6], [105.0, -2.0, 6.2], [107.0, -2.1, 5.8], [108.6, -0.2, 6.6],
        [109.2, 1.5, 6.3], [109.0, 1.7, 5.6], [103.5, 1.9, 6.4], [100.2, 1.6, 4.4], [100.6, 1.6, 4.4], [101.6, 1.7, 4.2], [101.9, 1.7, 3.9], [102.3, 1.2, 4.2]],
      look: [[95.5, 1.9, 0.6], [95.5, 1.9, 0.6], [100.0, 1.6, -6.0], [102.0, 0.0, 0.0], [103.5, -2.2, 2.2], [105.5, -2.4, 2.2], [107.6, -2.5, 2.2], [109.0, -0.5, 2.2],
        [109.3, 1.2, 0.6], [108.9, 1.6, 0.0], [101.0, 1.3, -0.5], [99.7, 0.9, -0.8], [100.4, 1.2, -0.6], [101.8, 1.6, -0.3], [101.8, 1.6, -0.3], [102.0, 0.6, 0.6]],
      focus: [3.8, 4.5, 13.0, 8.6, 5.4, 4.0, 3.6, 4.4, 5.7, 5.6, 7.0, 5.2, 5.0, 4.5, 4.2, 3.6], K: [7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7], light: HANOI, shadow: 22, fogD: [30, 150],
    },
    {
      name: 'place 4 (shot 7): the official on the pavement; tilt down as tailless rats trot past his shoes',
      from: 43.50, to: 47.50,
      T: [43.50, 45.00, 47.50],
      pos: [[118.3, 1.5, 3.2], [118.2, 0.8, 3.7], [117.7, 0.55, 3.4]],
      look: [[118.0, 1.35, 0.2], [118.0, 0.5, 0.9], [117.7, 0.25, 1.1]],
      focus: [3.0, 2.9, 2.4], K: [7, 7, 7], light: HANOI, shadow: 22, fogD: [30, 150],
    },
  ];
  return { g: ST, update, shots };
}
