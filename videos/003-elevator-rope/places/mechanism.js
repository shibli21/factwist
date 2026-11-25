// 003, place: mechanism. Built in world coordinates (origin [0, 0, 0]); moved unchanged from the old scene.js.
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
// LOCATION 5: MECHANISM CUTAWAY STAGE (MX = 240, 1.5x scale, COOL BLUE) — Shots 9, 10, 11
// =====================================================================================================
export function buildMechanism() {
  const g = new THREE.Group();
  const root = new THREE.Group();
  root.position.x = MX;
  g.add(root);
  const B = new Batch();

  // Clean slate-blue blueprint/workshop backdrop so every steel & iron edge pops
  B.box(toonMap(plasterTex('#4a5f70', 111)), 24, 16, 0.4, 0, 6.0, -3.6, { noEdge: true });
  B.box(toon('#3c4d5b'), 24, 0.4, 12, 0, -0.2, 0, { noEdge: true });

  // Oversized 1.5x scale shaft columns & chunky saw-toothed iron rack rails!
  const beamX = 1.82;
  const beamMat = toonMap(woodTex('#b98c58', 112, 3));
  for (const sx of [-1, 1]) {
    B.box(beamMat, 0.42, 11.5, 0.48, sx * beamX, 5.5, 0, { hull: 0.03 });
    addRackRail(root, B, sx * 1.56, 0.5, 10.2, 0, -sx, 1.45);
  }
  root.add(B.build());

  // ---- ANIMATED 1.5x SCALE HOIST HEAD CARRIAGE ----
  const carriage = new THREE.Group();
  root.add(carriage);
  const CB = new Batch();
  // Heavy timber hoist crossbeam + iron side shoes
  CB.box(toonMap(woodTex(WOOD_DK, 113, 2)), 2.95, 0.34, 0.42, 0, 0, 0, { hull: 0.028 });
  for (const sx of [-1, 1]) {
    CB.box(beamMat, 0.22, 2.4, 0.28, sx * 1.38, -1.25, 0, { hull: 0.022 });
    CB.box(IRON, 0.32, 0.42, 0.46, sx * 1.42, 0, 0, { hull: 0.02 });
  }
  carriage.add(CB.build());

  // 1.5x articulated curved steel wagon spring + crimson-tipped iron catches
  const bigSpring = makeSpringAssembly(1.42);
  bigSpring.g.position.set(0, 0.22, 0);
  carriage.add(bigSpring.g);

  // Dead-center swapping enamel cutaway plaques mounted directly below the crossbeam (zero edge clipping!)
  const makePlaque = (lines, bg, fg, seed, w = 1.88, h = 0.58) => {
    const p = new THREE.Group();
    p.position.set(0, -0.62, 0.24);
    const PB = new Batch();
    signBoard(PB, lines, w, h, 0, 0, 0, { bg, fg, seed, pad: 0.14 });
    p.add(PB.build());
    carriage.add(p);
    return p;
  };
  const springPlate = makePlaque(['WAGON SPRING'], '#eef3f5', INK, 62, 1.85, 0.56);
  const railsPlate = makePlaque(['SAW-TOOTHED', 'RAILS'], '#eef3f5', INK, 61, 1.85, 0.68);
  const lockedPlate = makePlaque(['LOCKED!'], '#c43e33', '#faf0d6', 63, 1.66, 0.58);

  // Articulated 12-segment lifting rope (goes visibly limp and curls sideways on W.slack = 55.70!)
  const RN = 12;
  const ropeSegs = [];
  for (let i = 0; i < RN; i++) {
    const rs = cylMesh(ROPE_COL, 0.072, 0.072, 0.45, 0.016, 10);
    root.add(rs);
    ropeSegs.push(rs);
  }

  // 16 bright golden-orange sparks bursting from BOTH rack teeth on W.jamming (57.42)
  const sparks = [];
  for (let i = 0; i < 16; i++) {
    const sp = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.065, 0.065),
      flat(i % 2 ? '#ffeb8a' : '#ff9442'),
    );
    sp.visible = false;
    root.add(sp);
    sparks.push(sp);
  }

  function update(t) {
    if (t < SH.spring - 0.5 || t > SH.last + 0.5) return;

    let cutY = 3.5;
    let bow = 1.0;
    let slackU = 0;
    let lockPop = 0;

    if (t < SH.rails) {
      // Shot 9 (44.25–49.64): carriage climbs steadily; rope pulls spring into taut bow on W.pulled (47.60)
      const u = smooth((t - SH.spring) / (SH.rails - SH.spring));
      cutY = lerp(3.4, 4.3, u);
      bow = lerp(0.72, 1.0, smooth((t - (W.pulled - 0.6)) / 1.0));
    } else if (t < SH.snap) {
      // Shot 10 (49.64–54.52): carriage glides smoothly up past the saw-toothed rails with catches CLEAR!
      const u = (t - SH.rails) / (SH.snap - SH.rails);
      cutY = lerp(4.3, 5.25, u);
      bow = 1.0;
    } else {
      // Shot 11 (54.52–59.48):
      //   W.slack (55.70): rope goes slack & curls
      //   W.snappedFlat (56.60): spring snaps violently flat (0.16 s)
      //   W.jamming (57.42): catches slam deep into teeth + sparks + LOCKED plate flips up!
      slackU = smooth((t - W.slack) / 0.42);
      const snapU = smooth((t - W.snappedFlat) / 0.18);
      bow = 1.0 - snapU;
      const dropU = clamp01((t - W.snappedFlat) / 0.35);
      const jamAge = Math.max(0, t - W.jamming);
      const recoil = t >= W.jamming ? Math.exp(-jamAge * 20) * Math.sin(jamAge * 70) * 0.04 : 0;
      cutY = 5.25 - 0.32 * dropU * dropU + recoil;
      lockPop = smooth((t - W.jamming) / 0.22);
    }

    carriage.position.y = cutY;
    const attachLocalY = bigSpring.setBow(bow);
    const attachY = cutY + 0.22 + attachLocalY;

    // Articulated rope segments: taut straight line when slackU=0, curling limp S-curve when slackU=1
    for (let i = 0; i < RN; i++) {
      const f0 = i / RN, f1 = (i + 1) / RN;
      const y0 = attachY + f0 * (4.6 - 1.7 * slackU);
      const y1 = attachY + f1 * (4.6 - 1.7 * slackU);
      const x0 = slackU * (0.55 * Math.sin(f0 * 5.2) * f0 + 0.35 * f0);
      const x1 = slackU * (0.55 * Math.sin(f1 * 5.2) * f1 + 0.35 * f1);
      const z0 = slackU * 0.16 * Math.sin(f0 * 3.8);
      const z1 = slackU * 0.16 * Math.sin(f1 * 3.8);
      const seg = ropeSegs[i];
      seg.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      seg.rotation.z = -Math.atan2(x1 - x0, y1 - y0);
      seg.scale.y = Math.hypot(x1 - x0, y1 - y0) / 0.45 + 0.06;
    }

    // Centered cutaway plaques swap cleanly per shot beat: WAGON SPRING -> SAW-TOOTHED RAILS -> LOCKED!
    springPlate.visible = t < SH.rails;
    railsPlate.visible = t >= SH.rails && t < SH.snap;
    lockedPlate.visible = lockPop > 0.02;
    lockedPlate.rotation.x = lerp(-Math.PI / 2, 0, lockPop);
    lockedPlate.scale.setScalar(lerp(0.6, 1.0, lockPop));

    // Metallic sparks bursting from both rack contact points on W.jamming
    const sparkAge = t - W.jamming;
    for (let i = 0; i < sparks.length; i++) {
      if (sparkAge >= 0 && sparkAge < 0.65) {
        const sg = i % 2 ? 1 : -1;
        const a = ((i >> 1) / 8) * Math.PI - Math.PI / 2;
        const d = 0.12 + sparkAge * 3.2;
        sparks[i].visible = true;
        sparks[i].position.set(
          sg * (1.46 - Math.cos(a) * d * 0.65),
          cutY + 0.18 + Math.sin(a) * d * 0.85 - sparkAge * sparkAge * 2.4,
          0.26 + (i % 3 - 1) * 0.08,
        );
        sparks[i].rotation.z = sg * a;
        sparks[i].scale.setScalar(Math.max(0.01, 1 - sparkAge / 0.65));
      } else {
        sparks[i].visible = false;
      }
    }
  }
  const shots = [
    {
      name: 'shots 9-11 mechanism cutaway (cool blue): wagon spring -> catches clear rails -> rope slack & snap LOCKED',
      from: SH.spring, to: SH.last,
      T: [SH.spring, 47.4, 49.6, 52.5, 54.5, 56.6, 58.6],
      pos:  [[MX + 0.75, 3.7, 5.4], [MX + 0.25, 4.35, 3.95], [MX + 0.35, 4.6, 4.3], [MX + 0.55, 5.4, 4.95], [MX + 0.45, 5.5, 4.55], [MX + 0.12, 5.25, 4.05], [MX + 0.0, 5.15, 3.85]],
      look: [[MX + 0.0,  3.5, 0.0], [MX + 0.0,  4.15, 0.0],  [MX + 0.0,  4.35, 0.0], [MX + 0.0,  5.15, 0.0], [MX + 0.0,  5.2,  0.0], [MX + 0.0,  5.0,  0.0], [MX + 0.0, 4.9,  0.0]],
      focus: [5.5, 4.0, 4.35, 5.0, 4.6, 4.05, 3.85], K: [6, 5, 5, 6, 5, 5, 5], light: LIGHT.COOL, ...MECH,
    },
  ];
  return { g, update, shots };
}
