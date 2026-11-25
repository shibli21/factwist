// 003, place: street. Built in world coordinates (origin [0, 0, 0]); moved unchanged from the old scene.js.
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
// LOCATION 2: 1854 NEW YORK STREET (SX = 80) — Shot 2
// =====================================================================================================
export function buildStreet(cast) {
  const g = new THREE.Group();
  const root = new THREE.Group();
  root.position.x = SX;
  g.add(root);
  const B = new Batch();

  // Cobblestone street & sidewalks
  B.box(toonMap(mudTex('#8f8779', 51, [16, 4])), 70, 0.4, 24, 0, -0.2, 5, { noEdge: true });
  B.box(toonMap(mudTex('#d7cbb2', 52, [16, 1])), 70, 0.16, 3.6, 0, 0.08, -0.4, { noEdge: true });
  B.box(toonMap(mudTex('#d7cbb2', 52, [16, 1])), 70, 0.16, 3.6, 0, 0.08, 11.4, { noEdge: true });

  // Uniform 5-storey (ground + 4 upper floors) brick city blocks along z = -6.8
  for (const [o, x, z] of [
    [{ W: 9.2, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#b36249', seed: 61, awning: true }, -10.5, -6.8],
    [{ W: 9.4, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#c5875a', seed: 62, door: true }, -0.5, -6.8],
    [{ W: 9.2, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#9c5a4a', seed: 63, awning: true }, 9.6, -6.8],
    [{ W: 9.0, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#bd7d58', seed: 64 }, -20.5, -6.8],
    [{ W: 9.0, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#a96850', seed: 65 }, 19.6, -6.8],
  ]) {
    const b = building({ roof: false, litRatio: 0.25, ...o });
    b.position.set(x, 0.16, z);
    root.add(b);
  }

  // Painted street hoarding sign: NEW YORK 1854 / 5 STOREYS MAX
  const SM = new THREE.Matrix4().makeRotationY(0.24).setPosition(-2.2, 0.16, 2.6);
  for (const dx of [-1.05, 1.05]) B.cyl(WOOD_DK, 0.08, 0.1, 2.9, dx, 1.45, -0.06, { M: SM, hull: 0.02 });
  signBoard(B, ['NEW YORK 1854', '5 STOREYS MAX'], 2.75, 1.55, 0, 2.05, 0, { M: SM, bg: '#f2e4c4', fg: INK, seed: 42 });

  // Exterior timber stairs climbing up the front of the center building
  for (let i = 0; i < 12; i++) {
    B.box(TIMBER, 1.1, 0.12, 0.34, -0.8 + i * 0.24, 0.3 + i * 0.22, -2.25, { hull: 0.015 });
  }
  B.box(WOOD_DK, 3.6, 0.1, 0.08, 0.6, 2.35, -1.75, { rz: 0.72, hull: 0.014 }); // stair handrail
  B.box(WOOD_DK, 0.1, 1.1, 0.1, -0.8, 0.8, -1.75, { hull: 0.014 });
  B.box(WOOD_DK, 0.1, 1.1, 0.1, 2.0, 3.2, -1.75, { hull: 0.014 });

  // Rickety exterior timber roof-jib & pulley hoist on the right of the center building
  B.box(WOOD_DK, 0.22, 0.22, 2.2, 2.6, 8.9, -2.0, { hull: 0.02 });
  B.cyl(IRON, 0.24, 0.24, 0.12, 2.6, 8.65, -1.15, { rz: Math.PI / 2, hull: 0.018, seg: 12 });

  lampPost(B, -5.8, 0.16, 1.1);
  lampPost(B, 5.2, 0.16, 1.1);
  barrel(B, -4.5, 0.16, -2.2);
  crate(B, 3.8, 0.16, -2.1, 0.75, 0.2);
  root.add(B.build());

  // Swinging freight crate hanging from exterior rope hoist
  const swingRig = new THREE.Group();
  swingRig.position.set(2.6, 8.65, -1.15);
  const sRope = cylMesh(ROPE_COL, 0.04, 0.04, 3.4, 0.012, 8);
  sRope.position.y = -1.7;
  const sCrate = boxMesh('#c5955c', 1.1, 1.0, 1.0, 0.024);
  sCrate.position.y = -3.8;
  swingRig.add(sRope, sCrate);
  root.add(swingRig);

  // Tired man trudging up the exterior stairs
  const stairMan = makeCharacter(cast.stairMan);
  root.add(stairMan.g);

  function update(t, cam) {
    if (t < SH.setup - 0.5 || t > SH.stakes + 0.5) return;
    // Sway the sketchy rope hoist ominously
    swingRig.rotation.z = 0.09 * Math.sin(t * 2.1);
    swingRig.rotation.x = 0.04 * Math.cos(t * 1.7);
    // Tired climber slowly steps up stairs, pausing exhausted on W.stairs (8.48)
    const u = smooth((t - SH.setup) / 4.2);
    const pause = t > W.stairs - 0.3;
    stairMan.g.position.set(lerp(-0.4, 1.35, u), 0.38 + lerp(0, 1.65, u), -2.05);
    if (!pause) {
      stairMan.pose({ ...walkPose(t * 1.1, 0.55), lean: 0.16, head: 0.15, mouth: 'o' });
    } else {
      stairMan.pose(idle(t, 0.5, {
        lean: 0.2,
        head: 0.18 + 0.05 * Math.sin(t * 4),
        mouth: 'o',
        armR: { hang: -2.2, bendHang: -1.1 }, // wiping brow!
        armL: { hang: 0.35, bendHang: 0.2 },
      }));
    }
    stairMan.face(cam, 0.2, 0.7, 0.35);
  }
  const shots = [
    {
      name: 'shot 2 setup: 1854 street hoarding 5 STOREYS MAX, track to stair climber and rope hoist',
      from: SH.setup, to: SH.stakes,
      T: [SH.setup, 6.2, 8.5, 10.5],
      pos:  [[SX - 3.6, 2.15, 7.3], [SX - 2.9, 2.4, 7.6], [SX + 0.4, 3.4, 8.8], [SX + 1.8, 4.4, 9.4]],
      look: [[SX - 2.2, 2.0,  2.6], [SX - 1.5, 2.4, 1.5], [SX + 0.5, 3.8, -1.8], [SX + 1.4, 4.9, -2.0]],
      focus: [4.9, 6.2, 10.6, 11.4], K: [7, 7, 8, 8], light: LIGHT.WARM, ...STREET,
    },
  ];
  return { g, update, shots };
}
