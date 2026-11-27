// 036: the riverside world shared by the river, arch and storm places: the Thames at Maidenhead with its banks,
// towpath, reeds, willows, the town on the right bank, a church and wooded hills all round.
//   const env = makeRiverSet({ storm });  g.add(env.g);  env.sea.update(t)
import * as THREE from 'three';
import { matte, mapped } from '@kit/toy/mat.js';
import { M, at, rbox, pebbles, tufts, forestHill, tree, grassTex, rng } from '@kit/toy/parts.js';
import { makeSea } from '@kit/toy/water.js';
import { BANK, GROUND } from './bridge.js';
import { house, church, reeds } from './props.js';

export function makeRiverSet({ storm = false, water = 0 } = {}) {
  const g = new THREE.Group();
  const sea = storm
    ? makeSea({ size: 700, color: '#6f6450', swell: 22, ripple: 7, chop: 1.7, flow: [[0.0, 0.06], [0.01, 0.12]], patches: 0.12, env: 0.5 })
    : makeSea({ size: 700, color: '#4a7d6c', swell: 30, ripple: 9, chop: 0.6, flow: [[0.0, 0.012], [0.004, 0.03]], patches: 0.08, env: 0.55 });
  sea.mesh.position.y = water;
  g.add(sea.mesh);
  const grass = mapped(grassTex(4, storm ? '#5f7646' : '#6f8a4a', [90, 120]), 1);
  for (const s of [-1, 1]) {
    g.add(M(new THREE.BoxGeometry(380, 3, 700), grass, { at: [s * (BANK + 190), GROUND - 1.5, 0], cast: false }));
    g.add(M(rbox(1.6, 1.5, 700, 0.3), matte('#5d5040', 0.95), { at: [s * (BANK + 0.3), GROUND - 0.8, 0], cast: false })); // muddy bank edge
  }
  const gravel = matte('#a59a86', 0.95);
  g.add(M(new THREE.PlaneGeometry(3.4, 700), gravel, { rot: [-Math.PI / 2, 0, 0], at: [BANK + 2.6, GROUND + 0.01, 0], cast: false })); // towpath
  const off = (x, z) => !(Math.abs(z) < 23 && Math.abs(x) > 70) && !(Math.abs(z) < 6);
  g.add(tufts([BANK + 1, -120, 140, 120], 9000, 5, off), tufts([-140, -120, -BANK - 1, 120], 9000, 6, off));
  g.add(pebbles([BANK + 1.2, -90, BANK + 4, 90], 2200, 7), pebbles([-BANK - 3, -60, -BANK - 0.5, 60], 1500, 8));
  g.add(at(reeds([-1.5, 9, 0.6, 40], 220, 3), -BANK, 0, 0), at(reeds([-0.6, -40, 1.5, -9], 220, 4), BANK, 0, 0), at(reeds([-0.6, 30, 1.2, 70], 200, 5), BANK, 0, 0));

  // far layer: wooded hills all round, the town of Maidenhead on the right bank, a church
  const hills = [[0, -190, 0, 1], [0, 240, Math.PI, 2], [-270, 0, Math.PI / 2, 3], [280, 30, -Math.PI / 2, 4]].map(([x, z, ry, seed]) => {
    const h = forestHill({ w: 520, h: 46, d: 110, trees: 7000, seed, size: 0.5 });
    at(h, x, -3, z, ry);
    g.add(h);
    return h;
  });
  const r = rng(21);
  for (let i = 0; i < 14; i++) {
    const x = 96 + (i % 5) * 14 + r() * 5, z = -34 - Math.floor(i / 5) * 18 - r() * 6;
    g.add(at(house({ w: 6 + r() * 4, d: 5 + r() * 2, h: 4.5 + r() * 3, seed: 30 + i, wall: ['#d8c3a0', '#e2d6bc', '#c9b08a'][i % 3], roof: ['#6a4a44', '#5a5560', '#7a4a3a'][i % 3], brick: i % 4 === 1 }), x, GROUND, z, 0.1 * (r() - 0.5)));
  }
  for (let i = 0; i < 9; i++) {
    const x = -100 - (i % 3) * 16 - r() * 5, z = 40 + Math.floor(i / 3) * 17 + r() * 4;
    g.add(at(house({ w: 6 + r() * 4, d: 5 + r() * 2, h: 4.5 + r() * 3, seed: 60 + i, wall: ['#e2d6bc', '#d8c3a0', '#c9b08a'][i % 3], brick: i % 3 === 0 }), x, GROUND, z, Math.PI + 0.1 * (r() - 0.5)));
  }
  g.add(at(church(), 150, GROUND, -82, 0.2));
  // willows and trees along both banks
  const willows = ['#7d9a4e', '#8fa85a', '#6a8a44'];
  for (const [x, z, h, s] of [[52, -30, 9, 1], [56, -52, 10, 2], [74, 50, 8.5, 3], [82, 68, 10, 4], [64, -14, 7, 5], [-52, -28, 9, 6], [-57, -48, 10, 7], [-60, 36, 9, 8], [-49, 52, 8, 9], [-66, 26, 7.5, 10], [90, 34, 9, 11], [-92, -30, 9, 12], [-80, 70, 10, 13], [70, 90, 9, 14]]) g.add(at(tree(h, s, willows), x, GROUND, z));

  return { g, sea, hills };
}
