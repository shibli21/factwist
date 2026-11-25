// 003, place: ny1857. Built in world coordinates (origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, brickTex, woodTex, mudTex, plasterTex, signTex,
  Batch, boxMesh, cylMesh, building, lampPost, barrel, crate, hullMat,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import {
  TAU, clamp01, smooth, lerp, frac, IRON, STEEL, TIMBER, WOOD_DK, ROPE_COL, BRASS, SAGE, idle,
  signBoard, addRackRail, makeSpringAssembly, SH, W, CX, SX, WX, YX, MX, NX, HALL, STREET, SHOP, MECH,
} from './layout.js';

// =====================================================================================================
// LOCATION 6: 1857 NEW YORK & GROWING SKYLINE (NX = 320, GOLD) — Shot 12
// =====================================================================================================
export function buildNewYork(cast) {
  const g = new THREE.Group();
  const root = new THREE.Group();
  root.position.x = NX;
  g.add(root);
  const B = new Batch();

  // Golden Broadway street & wide sidewalk
  B.box(toonMap(mudTex('#968b7a', 121, [16, 4])), 80, 0.4, 28, 0, -0.2, 8, { noEdge: true });
  B.box(toonMap(mudTex('#dfd2b6', 122, [16, 1])), 80, 0.16, 4.2, 0, 0.08, 5.9, { noEdge: true });
  B.box(toonMap(mudTex('#dfd2b6', 122, [16, 1])), 80, 0.16, 3.4, 0, 0.08, 17.5, { noEdge: true });

  // Hero 5-storey 1857 New York Department Store (E.V. Haughwout inspired)
  const store = building({
    W: 9.6, D: 8.4, floors: 4, gh: 3.1, fh: 1.85, brick: '#c9a678', trim: '#efe3c6',
    seed: 125, litRatio: 0.75, door: true, roof: false, doorColor: '#36564f',
  });
  store.position.set(0, 0.16, 0);
  root.add(store);

  // HUGE high-contrast painted storefront sign across 2nd storey (~50% frame width from wide skyline camera!)
  signBoard(B, ['OTIS PASSENGER LIFT', 'NEW YORK • 1857'], 5.5, 2.1, 0, 4.85, 4.35, {
    bg: '#f5e8c8', fg: INK, seed: 126, pad: 0.13,
  });

  // Glowing storefront glass shaft bay on right side of ground floor showing the rising passenger lift
  B.box(flat(INK), 1.9, 2.75, 0.12, 2.75, 1.72, 4.22, { noEdge: true });
  B.box(flat('#35444d'), 1.72, 2.58, 0.08, 2.75, 1.72, 4.25, { noEdge: true });

  // Classic low flanking 1857 buildings along Broadway
  for (const [o, x, z] of [
    [{ W: 8.6, D: 8, floors: 4, gh: 2.9, fh: 1.85, brick: '#b2684d', seed: 127 }, -9.6, -0.5],
    [{ W: 8.6, D: 8, floors: 4, gh: 2.9, fh: 1.85, brick: '#a85f4b', seed: 128 }, 9.6, -0.5],
  ]) {
    const b = building({ roof: false, litRatio: 0.45, ...o });
    b.position.set(x, 0.16, z);
    root.add(b);
  }

  lampPost(B, -5.6, 0.16, 7.2);
  lampPost(B, 5.6, 0.16, 7.2);
  root.add(B.build());

  // Glowing warm brass-and-wood passenger elevator cab gliding upward inside the store window!
  const cab = new THREE.Group();
  const cabBox = boxMesh('#f6d27a', 1.32, 1.15, 0.18, 0.02);
  const cabTrim = boxMesh(BRASS, 1.38, 0.12, 0.22, 0.012);
  cabTrim.position.y = 0.56;
  cab.add(cabBox, cabTrim);
  cab.position.set(2.75, 1.0, 4.32);
  root.add(cab);

  // ---- GROWING SKYSCRAPER TOWERS BEHIND THE 1857 STORE ----
  // Start low (hidden behind 5-storey roofline) and telescope smoothly UPWARD on "cities started growing upward"!
  const towerDefs = [
    { x: -6.2, z: -10.5, W: 6.8, D: 6.4, floors: 13, brick: '#c68a5c', seed: 131, delay: 0.0 },
    { x:  0.0, z: -11.5, W: 7.4, D: 7.0, floors: 16, brick: '#d4b37e', seed: 132, delay: 0.1 },
    { x:  6.4, z: -10.5, W: 6.8, D: 6.4, floors: 14, brick: '#b76c52', seed: 133, delay: 0.05 },
    { x: -11.5, z: -13.5, W: 7.2, D: 6.8, floors: 13, brick: '#9c6756', seed: 134, delay: 0.16 },
    { x: 11.5, z: -13.5, W: 7.2, D: 6.8, floors: 14, brick: '#c89a64', seed: 135, delay: 0.14 },
    { x: -3.5, z: -16.5, W: 7.6, D: 7.2, floors: 19, brick: '#b97b58', seed: 136, delay: 0.2 },
    { x:  3.8, z: -16.5, W: 7.6, D: 7.2, floors: 18, brick: '#c9a672', seed: 137, delay: 0.24 },
  ];
  const towers = towerDefs.map((td) => {
    const b = building({
      W: td.W, D: td.D, floors: td.floors, gh: 2.8, fh: 1.75, brick: td.brick,
      seed: td.seed, litRatio: 0.65, roof: true, door: false,
    });
    const fullH = b.userData.H;
    b.position.set(td.x, -(fullH - 9.0), td.z);
    root.add(b);
    return { b, fullH, delay: td.delay };
  });

  // Strolling 1857 New Yorkers on the sunlit sidewalk
  const walkers = [
    { ch: makeCharacter(cast.crowd[2]), x0: -4.8, z: 6.1, v: 0.5, ph: 0.2 },
    { ch: makeCharacter(cast.crowd[0]), x0: 4.1, z: 5.9, v: -0.62, ph: 1.4 },
    { ch: makeCharacter(cast.otis), x0: -1.1, z: 5.3, v: 0.0, ph: 2.1 },
  ];
  for (const w of walkers) root.add(w.ch.g);

  function update(t, cam) {
    if (t < SH.last - 0.5) return;
    const localT = t - SH.last;
    // Passenger cab glides smoothly upward through the glass window
    cab.position.y = 1.15 + 1.1 * smooth(localT / 3.8);

    // Skyscrapers sprout smoothly upward as narration hits "Then cities started growing upward" (62.86–63.84)
    for (const tw of towers) {
      const u = smooth((t - (61.1 + tw.delay)) / 2.15);
      tw.b.position.y = lerp(-(tw.fullH - 9.0), 0.16, u);
    }

    // Walkers & Otis admiring the 1857 store
    for (const w of walkers) {
      const x = w.x0 + w.v * localT;
      w.ch.g.position.set(x, 0.16, w.z);
      if (Math.abs(w.v) > 0.05) {
        w.ch.pose({ ...walkPose(t * 1.4 + w.ph, 0.8), mouth: 'smile' });
      } else {
        w.ch.pose(idle(t, w.ph, { head: -0.14, armR: { hang: -0.7, bendHang: -0.3 } }));
      }
      w.ch.face(cam, 0, 0.7, 0.35);
    }
  }
  const shots = [
    {
      name: 'shot 12 last line: 1857 NY store with OTIS PASSENGER LIFT sign, rising lift & growing skyscrapers crowning the golden sky',
      from: SH.last, to: SH.end,
      T: [SH.last, 61.4, 62.9, 64.5],
      pos:  [[NX + 2.4, 3.1, 15.6], [NX + 1.0, 4.1, 16.0], [NX + 0.2, 5.4, 16.5], [NX + 0.05, 5.8, 16.7]],
      look: [[NX + 0.0, 4.8, 2.0],  [NX + 0.0, 6.8, 0.0],  [NX + 0.0, 9.6, -4.0], [NX + 0.0, 10.2, -4.5]],
      focus: [13.5, 13.0, 12.6, 12.6], K: [7, 7, 7, 7], light: LIGHT.GOLD, ...STREET,
    },
  ];
  return { g, update, shots };
}
