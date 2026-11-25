// 003, place: workshop. Built in world coordinates (origin [0, 0, 0]); moved unchanged from the old scene.js.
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
// LOCATION 4: YONKERS WORKSHOP (YX = 160) — Shots 4 & 5
// =====================================================================================================
export function buildWorkshop(cast) {
  const g = new THREE.Group();
  const root = new THREE.Group();
  root.position.x = YX;
  g.add(root);
  const B = new Batch();

  // Warm plank workshop floor & brick/plaster walls
  B.box(toonMap(woodTex('#b98c5c', 91, 6, [4, 4])), 14, 0.3, 10, 0, -0.15, 0, { noEdge: true });
  B.box(toonMap(brickTex('#a9644d', 92)), 14, 5.5, 0.35, 0, 2.75, -3.4, { hull: 0.02 });
  B.box(toonMap(plasterTex('#e6d4b3', 93)), 0.35, 5.5, 10, -5.8, 2.75, 1.2, { hull: 0.02 });
  B.box(toonMap(plasterTex('#e6d4b3', 94)), 0.35, 5.5, 10, 5.8, 2.75, 1.2, { hull: 0.02 });
  // Overhead timber rafters
  for (let x = -4.5; x <= 4.5; x += 2.2) B.box(WOOD_DK, 0.22, 0.28, 8.5, x, 4.9, 0.5, { hull: 0.018 });

  // Painted Yonkers workshop sign on the back wall (placed right of prototype frame so it reads cleanly)
  signBoard(B, ['OTIS SAFETY HOIST', 'YONKERS • 1853'], 3.2, 1.22, 1.1, 3.0, -3.18, {
    bg: '#f2e3c2', fg: INK, seed: 55, pad: 0.14,
  });

  // Otis's 3.0 m wooden prototype hoist frame (center-left)
  const fx = -1.35, fz = -1.1;
  B.box(WOOD_DK, 1.7, 0.12, 1.2, fx, 0.06, fz, { hull: 0.018 });
  for (const sx of [-1, 1]) {
    B.box(TIMBER, 0.14, 3.05, 0.16, fx + sx * 0.68, 1.58, fz, { hull: 0.016 });
    addRackRail(root, B, fx + sx * 0.59, 0.3, 2.85, fz, -sx, 0.45);
  }
  B.box(WOOD_DK, 1.65, 0.16, 0.22, fx, 3.12, fz, { hull: 0.018 });
  B.cyl(ROPE_COL, 0.028, 0.028, 1.15, fx, 2.55, fz, { hull: 0.008, seg: 6 });
  // Mini test platform inside the prototype frame
  B.box('#c99a62', 1.12, 0.1, 0.9, fx, 0.95, fz, { hull: 0.016 });
  for (const sx of [-1, 1]) B.box(TIMBER, 0.08, 1.0, 0.1, fx + sx * 0.52, 1.45, fz, { hull: 0.012 });
  B.box(WOOD_DK, 1.12, 0.1, 0.12, fx, 1.95, fz, { hull: 0.014 });
  B.box(STEEL, 0.95, 0.06, 0.1, fx, 2.04, fz, { hull: 0.012 });

  // Mechanic's timber workbench on the right with tools & empty Order Ledger!
  const bx = 1.45, bz = -0.65;
  B.box(toonMap(woodTex('#a87948', 95, 3)), 2.2, 0.12, 1.1, bx, 0.88, bz, { hull: 0.02 });
  for (const [dx, dz] of [[-0.95, -0.42], [0.95, -0.42], [-0.95, 0.42], [0.95, 0.42]]) {
    B.box(WOOD_DK, 0.12, 0.86, 0.12, bx + dx, 0.43, bz + dz, { hull: 0.014 });
  }
  // Spare brass gears & curved spring resting on the bench
  B.cyl(BRASS, 0.16, 0.16, 0.05, bx - 0.65, 0.97, bz + 0.15, { hull: 0.01, seg: 12 });
  B.cyl(IRON, 0.12, 0.12, 0.05, bx - 0.42, 0.97, bz - 0.12, { hull: 0.01, seg: 10 });
  // Large tilted open Order Ledger ("ORDERS: 0") so it reads clearly in Shot 4!
  const LM = new THREE.Matrix4().makeTranslation(bx + 0.08, 1.15, bz + 0.05)
    .multiply(new THREE.Matrix4().makeRotationY(-0.14))
    .multiply(new THREE.Matrix4().makeRotationX(-0.56));
  B.box('#5e332c', 1.14, 0.8, 0.06, 0, 0, -0.02, { M: LM, hull: 0.014 });
  signBoard(B, ['ORDERS', '0'], 1.04, 0.7, 0, 0, 0.02, { M: LM, bg: '#faf2dc', fg: '#9c322c', seed: 58, pad: 0.13 });

  // Workshop clutter
  crate(B, -3.7, 0, -2.2, 0.72, 0.15);
  barrel(B, 3.3, 0, -2.1);
  root.add(B.build());

  // Otis standing beside his prototype frame
  const otisShop = makeCharacter(cast.otis);
  otisShop.g.position.set(-0.22, 0, -0.45);
  root.add(otisShop.g);

  // Laughing Factory Owner standing on the left of the frame (revealed in Shot 5)
  const ownerShop = makeCharacter(cast.owner);
  ownerShop.g.position.set(-2.45, 0, 0.02);
  root.add(ownerShop.g);

  // Wooden rod the owner snaps cleanly in half on W.breaks (26.12) & drops on W.falls (27.22)!
  const rodL = boxMesh('#d8a762', 0.36, 0.055, 0.055, 0.012);
  const rodR = boxMesh('#d8a762', 0.36, 0.055, 0.055, 0.012);
  root.add(rodL, rodR);

  function update(t, cam) {
    if (t < SH.idea - 0.5 || t > SH.fair + 0.5) return;
    const sad = t >= W.cared - 0.25 && t < SH.mockery;
    otisShop.pose(idle(t, 0.4, {
      head: sad ? 0.22 : 0.03 * Math.sin(t * 1.4),
      lean: sad ? 0.07 : 0,
      mouth: sad ? 'o' : 'smile',
      armL: sad ? { hang: -0.08 } : { hang: -0.65, bendHang: -0.35 },
      armR: { hang: 0.15 },
    }));
    otisShop.face(cam, 0.1, 0.7, 0.35);

    // Owner laughing (W.laughed 24.48), snapping rod (W.breaks 26.12), dropping halves (W.falls 27.22)
    const laugh = t >= W.laughed - 0.2 && t < W.breaks - 0.2;
    const broke = t >= W.breaks;
    const dropped = t >= W.falls - 0.12;
    ownerShop.pose(idle(t, 2.1, {
      hip: laugh ? 0.035 * Math.sin(t * 15) : 0.01 * Math.sin(t * 2.8),
      head: laugh ? -0.22 + 0.1 * Math.sin(t * 15) : 0.05,
      mouth: laugh ? 'grin' : broke ? 'open' : 'grin',
      armL: broke
        ? { x: -0.32, y: 0.96, bend: -1 }
        : { x: -0.18, y: 1.02 + (laugh ? 0.05 * Math.sin(t * 15) : 0), bend: -1 },
      armR: broke
        ? { x: 0.32, y: 0.96, bend: 1 }
        : { x: 0.18, y: 1.02 + (laugh ? 0.05 * Math.sin(t * 15) : 0), bend: 1 },
    }));
    ownerShop.face(cam, 0.2, 0.7, 0.35);

    // Animate the wooden rod in front of the owner's hands
    const ox = -2.45, oz = 0.32;
    if (!broke) {
      const y = 1.02 + (laugh ? 0.05 * Math.sin(t * 15) : 0);
      rodL.position.set(ox - 0.17, y, oz);
      rodL.rotation.z = 0;
      rodR.position.set(ox + 0.17, y, oz);
      rodR.rotation.z = 0;
    } else if (!dropped) {
      const su = clamp01((t - W.breaks) / 0.16);
      rodL.position.set(ox - 0.17 - 0.1 * su, 1.02 - 0.05 * su, oz);
      rodL.rotation.z = 0.55 * su;
      rodR.position.set(ox + 0.17 + 0.1 * su, 1.02 - 0.05 * su, oz);
      rodR.rotation.z = -0.55 * su;
    } else {
      const ft = t - (W.falls - 0.12);
      const y = Math.max(0.05, 0.97 - 4.5 * ft * ft);
      rodL.position.set(ox - 0.29 - 0.18 * Math.min(ft, 0.45), y, oz + 0.12 * Math.min(ft, 0.45));
      rodL.rotation.z = y > 0.06 ? 0.55 + ft * 6 : 0.02;
      rodR.position.set(ox + 0.29 + 0.18 * Math.min(ft, 0.45), y, oz + 0.1 * Math.min(ft, 0.45));
      rodR.rotation.z = y > 0.06 ? -0.55 - ft * 6 : -0.02;
    }
  }
  const shots = [
    {
      name: 'shots 4-5 Yonkers workshop: sign & Otis -> empty ledger -> glide left to laughing owner snapping rod',
      from: SH.idea, to: SH.fair,
      T: [SH.idea, 19.2, 21.4, 22.8, 25.0, 27.6],
      pos:  [[YX + 0.1, 2.35, 4.9], [YX + 0.65, 2.0, 4.1], [YX + 1.42, 1.65, 2.15], [YX - 0.8, 1.75, 3.3], [YX - 2.1, 1.62, 2.7], [YX - 2.35, 1.52, 2.35]],
      look: [[YX + 0.15, 2.25, -2.5], [YX + 0.45, 1.55, -0.8], [YX + 1.48, 1.05, -0.58], [YX - 1.6, 1.45, -0.4], [YX - 2.4, 1.4, -0.1], [YX - 2.5, 1.25, 0.0]],
      focus: [7.4, 4.9, 2.7, 3.8, 2.8, 2.4], K: [7, 6, 5, 6, 5, 5], light: LIGHT.WARM, ...SHOP,
    },
  ];
  return { g, update, shots };
}
