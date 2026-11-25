// 003, place: warehouse. Built in world coordinates (origin [0, 0, 0]); moved unchanged from the old scene.js.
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
// LOCATION 3: WAREHOUSE SHAFT CUTAWAY (WX = 120) — Shot 3
// =====================================================================================================
export function buildWarehouse() {
  const g = new THREE.Group();
  const root = new THREE.Group();
  root.position.x = WX;
  g.add(root);
  const B = new Batch();

  // Street ground & flat neighbouring 5-storey brick skyline (revealed on pull-back)
  B.box(toonMap(mudTex('#8f8779', 55, [16, 4])), 70, 0.4, 24, 0, -0.2, 5, { noEdge: true });
  for (const [o, x, z] of [
    [{ W: 9.0, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#b26b54', seed: 71 }, -9.4, -4.5],
    [{ W: 9.0, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#c39762', seed: 72 }, 9.4, -4.5],
    [{ W: 9.0, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#9c6252', seed: 73 }, 18.8, -4.5],
    [{ W: 9.0, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#aa6f58', seed: 74 }, -18.8, -4.5],
  ]) {
    const b = building({ roof: false, litRatio: 0.2, ...o });
    b.position.set(x, 0, z);
    root.add(b);
  }

  // Open-front cutaway warehouse shell at (0, 0, -2.0)
  const wBrick = toonMap(brickTex('#9e523e', 81));
  const wDark = toonMap(brickTex('#87503f', 82));
  B.box(wDark, 8.0, 10.6, 0.45, 0, 5.3, -4.0, { hull: 0.03 }); // back wall
  for (const sx of [-1, 1]) {
    B.box(wBrick, 0.65, 10.6, 4.4, sx * 3.8, 5.3, -2.0, { hull: 0.03 }); // side walls
    // Timber floor ledges flanking the central shaft
    for (const fy of [2.5, 5.0, 7.5]) {
      B.box(TIMBER, 2.2, 0.22, 3.8, sx * 2.45, fy, -2.0, { hull: 0.02 });
    }
    // Vertical timber hoist guides
    B.box(WOOD_DK, 0.18, 10.0, 0.2, sx * 1.25, 5.0, -1.6, { hull: 0.018 });
  }
  B.box(wBrick, 8.4, 0.65, 4.8, 0, 10.55, -2.0, { hull: 0.03 }); // roofline cornice
  B.box('#d8c7a3', 8.7, 0.26, 5.0, 0, 10.95, -2.0, { hull: 0.025 });
  B.cyl(IRON, 0.36, 0.36, 0.16, 0, 9.85, -1.6, { rx: Math.PI / 2, hull: 0.02, seg: 14 }); // overhead pulley
  B.box(toonMap(woodTex('#a88258', 84, 4)), 7.6, 0.2, 4.0, 0, 0.1, -2.0, { hull: 0.02 }); // ground floor

  // Painted rent sign mounted clearly beside the upper storey (revealed as camera pulls back)
  const RM = new THREE.Matrix4().makeRotationY(-0.2).setPosition(4.6, 4.2, 0.55);
  B.box(WOOD_DK, 0.12, 4.4, 0.12, 0, -2.1, -0.06, { M: RM, hull: 0.016 });
  signBoard(B, ['TOP FLOOR', 'CHEAP RENT'], 2.55, 1.45, 0, 0, 0, { M: RM, bg: '#f2e3c0', fg: INK, seed: 48 });

  // Warehouse props on side shelves
  crate(B, -2.5, 2.61, -2.2, 0.7, 0.1);
  barrel(B, 2.4, 2.61, -2.3, 0.9);
  crate(B, -2.4, 5.11, -2.3, 0.65, -0.2);
  crate(B, 2.4, 0.2, -2.2, 0.8, 0.15);
  root.add(B.build());

  // Breakable central timber trap/floor planks at y = 5.0 and y = 2.5 (hinge down when smashed!)
  const makeFloorFlaps = (y) => {
    const left = new THREE.Group();
    left.position.set(-1.15, y, -1.6);
    const lb = boxMesh('#b98d57', 1.12, 0.16, 1.9, 0.018);
    lb.position.x = 0.56;
    left.add(lb);
    const right = new THREE.Group();
    right.position.set(1.15, y, -1.6);
    const rb = boxMesh('#b98d57', 1.12, 0.16, 1.9, 0.018);
    rb.position.x = -0.56;
    right.add(rb);
    root.add(left, right);
    return { left, right };
  };
  const floor2 = makeFloorFlaps(5.0);
  const floor1 = makeFloorFlaps(2.5);

  // Heavy freight platform loaded with crates
  const freight = new THREE.Group();
  freight.position.set(0, 7.2, -1.6);
  const FB = new Batch();
  FB.box(toonMap(woodTex('#b88952', 87, 3)), 2.0, 0.18, 1.65, 0, 0, 0, { hull: 0.022 });
  FB.box(IRON, 0.12, 1.6, 0.12, -0.92, 0.85, 0, { hull: 0.014 });
  FB.box(IRON, 0.12, 1.6, 0.12, 0.92, 0.85, 0, { hull: 0.014 });
  FB.box(IRON, 2.0, 0.14, 0.14, 0, 1.65, 0, { hull: 0.016 });
  crate(FB, -0.42, 0.09, 0.05, 0.72, 0.1, '#c99c64');
  crate(FB, 0.42, 0.09, -0.05, 0.68, -0.15, '#b6854d');
  crate(FB, 0.0, 0.79, 0.0, 0.58, 0.25, '#d2a66e');
  freight.add(FB.build());
  root.add(freight);

  // Snapping rope
  const wRopeTop = cylMesh(ROPE_COL, 0.05, 0.05, 1, 0.014, 8);
  const wRopeBot = cylMesh(ROPE_COL, 0.05, 0.05, 1, 0.014, 8);
  root.add(wRopeTop, wRopeBot);

  // Flying wooden splinters & dust billows
  const splinters = [];
  const r = rng(303);
  for (let i = 0; i < 16; i++) {
    const sp = boxMesh(i % 2 ? TIMBER : '#c99b62', 0.45 + r() * 0.35, 0.09, 0.14, 0.012);
    sp.visible = false;
    root.add(sp);
    splinters.push({
      m: sp, floorIdx: i < 8 ? 2 : 1,
      vx: (r() - 0.5) * 4.5, vy: 1.5 + r() * 2.5, vz: 1.2 + r() * 2.2,
      rx: (r() - 0.5) * 9, rz: (r() - 0.5) * 9,
    });
  }
  const dust = [];
  for (let i = 0; i < 12; i++) {
    const d = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 9, 7),
      new THREE.MeshBasicMaterial({ color: '#e6d8be', transparent: true, opacity: 0.7, depthWrite: false }),
    );
    d.visible = false;
    root.add(d);
    dust.push({ m: d, idx: i });
  }

  function update(t) {
    if (t < SH.stakes - 0.5 || t > SH.idea + 0.5) return;
    const tSnap = W.snapped; // 11.28
    const tHit2 = 12.28;     // smashes through y = 5.0 ("crashed" 12.44)
    const tHit1 = 12.88;     // smashes through y = 2.5
    const tGround = 13.32;   // slams onto ground floor

    let fy = 7.2, tilt = 0;
    if (t < tSnap) {
      fy = 7.2 + 0.03 * Math.sin(t * 28); // strained rope shudder!
      wRopeTop.visible = true;
      wRopeTop.position.set(0, 9.35, -1.6);
      wRopeTop.scale.set(1, 1.15, 1);
      wRopeTop.rotation.z = 0.03 * Math.sin(t * 50);
      wRopeBot.visible = false;
    } else {
      const dt = t - tSnap;
      if (t < tGround) {
        const u = clamp01(dt / (tGround - tSnap));
        fy = 7.2 - 6.95 * u * u;
        tilt = 0.14 * Math.sin(u * 9);
      } else {
        const gt = t - tGround;
        fy = 0.25 + Math.abs(Math.sin(gt * 18)) * 0.18 * Math.exp(-gt * 6);
        tilt = 0.14;
      }
      // Recoiling snapped upper rope stub
      wRopeTop.visible = true;
      const topL = Math.max(0.25, 0.55 * Math.exp(-dt * 2) + 0.22);
      wRopeTop.position.set(0.1 * Math.sin(dt * 12) * Math.exp(-dt * 1.5), 9.85 - topL / 2, -1.6);
      wRopeTop.scale.set(1, topL, 1);
      wRopeTop.rotation.z = 0.28 * Math.sin(dt * 10) * Math.exp(-dt * 1.5);
      // Trailing severed lower rope
      wRopeBot.visible = true;
      wRopeBot.position.set(0.18, fy + 1.9, -1.6);
      wRopeBot.scale.set(1, 0.5, 1);
      wRopeBot.rotation.z = -0.65;
    }
    freight.position.y = fy;
    freight.rotation.z = tilt;

    // Floor flaps smashing downward
    const f2 = smooth((t - tHit2) / 0.24);
    floor2.left.rotation.z = -1.35 * f2;
    floor2.right.rotation.z = 1.35 * f2;
    const f1 = smooth((t - tHit1) / 0.24);
    floor1.left.rotation.z = -1.35 * f1;
    floor1.right.rotation.z = 1.35 * f1;

    // Flying splinters
    for (const s of splinters) {
      const t0 = s.floorIdx === 2 ? tHit2 : tHit1;
      const age = t - t0;
      if (age >= 0 && age < 1.6) {
        s.m.visible = true;
        s.m.position.set(s.vx * age, (s.floorIdx === 2 ? 5.0 : 2.5) + s.vy * age - 4.8 * age * age, -1.4 + s.vz * age);
        s.m.rotation.set(s.rx * age, 0, s.rz * age);
      } else {
        s.m.visible = false;
      }
    }

    // Dust billows on each impact
    for (const d of dust) {
      const tier = d.idx % 3;
      const t0 = tier === 0 ? tHit2 : tier === 1 ? tHit1 : tGround;
      const y0 = tier === 0 ? 5.0 : tier === 1 ? 2.5 : 0.45;
      const age = t - t0;
      if (age >= 0 && age < 1.8) {
        const u = age / 1.8;
        d.m.visible = true;
        d.m.position.set(((d.idx % 4) - 1.5) * 0.75 * (0.4 + u), y0 + u * 0.9, -1.1 + u * 1.4);
        d.m.scale.setScalar(0.6 + u * 2.1);
        d.m.material.opacity = 0.65 * (1 - u);
      } else {
        d.m.visible = false;
      }
    }
  }
  const shots = [
    {
      name: 'shot 3 stakes: warehouse shaft cutaway — rope snaps, platform crashes through floors, pull out to flat city & CHEAP RENT',
      from: SH.stakes, to: SH.idea,
      T: [SH.stakes, 11.5, 13.3, 15.2, 16.4],
      pos:  [[WX + 1.4, 8.1, 5.5], [WX + 1.6, 7.3, 6.0], [WX + 1.8, 3.1, 7.2], [WX + 2.6, 4.1, 10.6], [WX + 3.1, 4.5, 11.8]],
      look: [[WX + 0.0, 7.9, -1.5], [WX + 0.0, 6.6, -1.5], [WX + 0.0, 2.2, -1.5], [WX + 1.5, 3.8, -1.5], [WX + 2.2, 4.0, -1.5]],
      focus: [7.1, 7.6, 8.8, 12.2, 13.4], K: [7, 7, 8, 8, 8], light: LIGHT.WARM, ...STREET,
    },
  ];
  return { g, update, shots };
}
