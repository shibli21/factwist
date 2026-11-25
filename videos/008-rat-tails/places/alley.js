// 008, a back alley (x = 200): snip, release, the nest (shot 8).
import * as THREE from 'three';
import {
  rng, toon, toonMap, flat, woodTex, plasterTex, brickTex, mudTex, Batch, crate, barrel, foregroundCanopy, ironTex,
} from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import { ALLEY, V3, clamp01, lerp, looseTail, makeRat, people, pop, scurry, smooth, placeKit } from './common.js';
import timing from '../timing.json';

const { W } = timing;

export function buildAlley() {
  const { g: AL, regChar, anims, update } = placeKit('alley');
  const { townC } = people();
  const NX = 202.35, NZ = 0.4;
  {
    const B = new Batch();
    B.box(toonMap(mudTex('#b59a72', 4, [5, 4])), 26, 0.2, 18, 200, -0.1, 0, { noEdge: true });
    const ochre = toonMap(plasterTex('#e2c27c', 6)), brick = toonMap(brickTex('#b8705a', 7));
    B.box(ochre, 9, 6, 0.4, 197.2, 3, -1.8, { noEdge: true });
    B.box(brick, 8, 6, 0.4, 205.6, 3, -2.6, { noEdge: true });
    B.box(brick, 9, 0.9, 0.44, 197.2, 0.45, -1.78, { noEdge: true });
    B.box(toon('#8f4a3a'), 9.4, 0.3, 1.0, 197.2, 6.1, -1.6, { hull: 0.03 });
    B.box(toon('#8f4a3a'), 8.4, 0.3, 1.0, 205.6, 6.1, -2.4, { hull: 0.03 });
    // shuttered window, a door, a drainpipe
    B.box(flat('#3a4a52'), 1.0, 1.4, 0.04, 198.2, 2.7, -1.58, { noEdge: true });
    for (const s of [-1, 1]) B.box('#3f8a6a', 0.52, 1.5, 0.07, 198.2 + s * 0.78, 2.7, -1.54, { ry: s * 0.3, hull: 0.012 });
    B.box(toonMap(woodTex('#6a4a34', 12, 2)), 1.1, 2.2, 0.1, 204.6, 1.1, -2.36, { hull: 0.02 });
    B.cyl(toonMap(ironTex('#6f7a84', 6)), 0.08, 0.08, 6, 201.5, 3, -2.3, { seg: 8, hull: 0.012 });
    // clothes line
    B.box('#3a3540', 9.5, 0.02, 0.02, 201, 3.9, -0.9, { rz: 0.03, noEdge: true });
    [['#fbf6e6', 198.6], ['#d98aa0', 199.7], ['#3f5f86', 202.4], ['#fbf6e6', 203.5]].forEach(([c, x]) => B.box(c, 0.7, 0.8, 0.03, x, 3.45, -0.9, { hull: 0.012, noEdge: true }));
    for (const [x, z, s] of [[198.0, -0.9, 0.8], [198.7, -1.1, 0.6], [204.3, -1.4, 0.9]]) crate(B, x, 0, z, s, 0.2);
    barrel(B, 197.2, 0, -0.9, 1.1);
    barrel(B, 205.4, 0, -1.6, 1.0);
    // straw nest
    const r = rng(14);
    for (let i = 0; i < 26; i++) B.box(i % 2 ? '#d9b86a' : '#c4a052', 0.5 + r() * 0.4, 0.04, 0.06, NX + (r() - 0.5) * 0.7, 0.04 + r() * 0.1, NZ + (r() - 0.5) * 0.5, { ry: r() * 3, rz: (r() - 0.5) * 0.4, noEdge: true });
    AL.add(B.build());
    foregroundCanopy(AL, 197.8, 4.3, 2.6, { scale: 2.6, seed: 36 });
  }
  const heldRat = makeRat(AL, { col: 0, s: 1.25 });
  const cutTail = looseTail(AL, 1.25);
  const snips = new THREE.Group();
  { const b = new Batch(); for (const a of [0.35, -0.35]) b.box('#c3ccd4', 0.035, 0.32, 0.015, 0, 0.12, 0, { rz: a, hull: 0.006, noEdge: true }); b.sph('#b5452f', 0.04, -0.05, -0.04, 0, {}); b.sph('#b5452f', 0.04, 0.05, -0.04, 0, {}); snips.add(b.build()); AL.add(snips); }
  const babies = Array.from({ length: 10 }, (_, i) => makeRat(AL, { col: i, s: 0.5 }));
  const hunter = regChar(AL, makeCharacter(townC), 200.0, 0, 0.0, 0, (t) => {
    const cut = 1 - clamp01(Math.abs(t - W.cut - 0.1) / 0.25), let_ = smooth((t - W.letGo) / 0.3);
    hunter.pose({ hip: -0.02 + 0.006 * Math.sin(t * 2.3), lean: 0.05 * let_, head: -0.1,
      armL: { x: lerp(-0.42, -0.5, let_), y: lerp(1.15, 0.75, let_), bend: -1 }, armR: { x: lerp(0.3, -0.05, cut) + 0.2 * let_, y: lerp(1.05, 1.12, cut) + 0.45 * let_, bend: 1 },
      mouth: let_ > 0.5 ? 'grin' : 'smile', blink: Math.abs((t % 2.8) - 1.3) < 0.07 });
  });
  anims.push((t) => {
    // the rat: held up, snipped on "cut", dropped on "let it go", runs to the nest
    const snipped = t > W.cut + 0.1, drop = clamp01((t - W.letGo) / 0.3), run = clamp01((t - W.letGo - 0.3) / 0.9);
    heldRat.tail.visible = !snipped;
    if (drop <= 0) {
      heldRat.g.position.set(199.55, 1.12 + 0.02 * Math.sin(t * 12), 0.12);
      heldRat.g.rotation.set(0, Math.PI, 0);
      heldRat.inner.rotation.z = 0.2 * Math.sin(t * 14);
    } else if (run <= 0) {
      heldRat.g.position.set(199.5, lerp(0.75, 0.03, drop * drop), 0.3);
      heldRat.g.rotation.set(0, 0, 0);
    } else scurry(heldRat, t, lerp(199.5, NX - 0.45, smooth(run)), 0.03, lerp(0.3, NZ, run), 1, 0);
    const k = clamp01((t - W.cut - 0.1) / 0.5);
    cutTail.visible = snipped;
    cutTail.position.lerpVectors(V3(199.9, 1.14, 0.14), V3(200.4, 1.55, 0.1), smooth(k));
    cutTail.rotation.z = -1.2 + 0.25 * Math.sin(t * 6);
    snips.visible = t > W.caught + 0.2 && t < W.letGo + 0.1;
    const c = 1 - clamp01(Math.abs(t - W.cut - 0.1) / 0.25);
    snips.position.set(lerp(200.3, 199.92, c), 1.06 + 0.08 * c, 0.16);
    snips.rotation.z = 1.2;
    snips.scale.set(1, 1 - 0.5 * c, 1);
    babies.forEach((r, i) => {
      const at = i < 3 ? 0 : W.breed + (i - 3) * 0.2, u = i < 3 ? 1 : pop((t - at) / 0.25);
      r.g.visible = u > 0.01;
      r.g.scale.setScalar(u);
      const a = i * 0.63 + 0.3, rad = 0.2 + (i % 3) * 0.14;
      r.g.position.set(NX + rad * Math.cos(a) * 1.3, 0.12 + 0.025 * Math.abs(Math.sin(t * 10 + i)), NZ + rad * Math.sin(a) * 0.8);
      r.g.rotation.y = a * 2 + 0.5 * Math.sin(t * 3 + i);
    });
  });

  const shots = [
    {
      name: 'place 5 (shot 8): the back alley — caught, snipped, let go; follow the rat to the nest as it fills',
      from: 47.50, to: 53.90,
      T: [47.50, 49.30, 50.60, 51.70, 53.90],
      pos: [[199.6, 1.5, 3.0], [200.1, 1.45, 2.7], [200.2, 1.35, 2.4], [201.2, 0.9, 2.8], [202.2, 0.65, 2.5]],
      look: [[200.0, 1.3, 0.0], [200.0, 1.2, 0.0], [200.1, 1.15, 0.0], [201.3, 0.4, 0.3], [202.3, 0.2, 0.4]],
      focus: [3.0, 2.7, 2.4, 2.6, 2.2], K: [7, 7, 7, 7, 7], light: ALLEY, shadow: 14, fogD: [24, 90],
    },
  ];
  return { g: AL, update, shots };
}
