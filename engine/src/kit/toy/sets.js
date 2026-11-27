// Procedural Glossy Toy set primitives: one call builds a dressed set with depth layers, exact groundAt(x, z),
// matching static Rapier colliders, and named spatial anchors.
import * as THREE from 'three';
import { paint, matte, mapped, steel } from './mat.js';
import { M, rbox, cyl, drum, crate, concreteTex, plankTex, corrugatedTex } from './parts.js';
import { groundMax, rampGround, boxGround } from '../actor/ground.js';

// Dressed workshop / loading-dock bay with optional ramp + raised deck.
// Returns { g, ground, colliders, anchors } ready for makeCast(g, { ground }) and bakePhysics({ colliders, ... }).
export function buildWorkshop(o = {}) {
  const {
    width = 24,
    depth = 16,
    ramp = true,
    rampX0 = -1.2,
    rampX1 = 0.8,
    deckX1 = 3.1,
    deckH = 0.72,
    deckD = 2.2,
    wallZ = -4.5,
    seed = 1,
  } = o;

  const g = new THREE.Group();
  const colliders = [{ shape: 'box', size: [width + 8, 0.4, depth + 8], at: [0, -0.2, 0], friction: 0.75, restitution: 0.12 }];
  const groundFns = [() => 0];

  // Floor & ribbed back wall with structural pilasters (midground + background depth)
  g.add(M(new THREE.PlaneGeometry(width + 12, depth + 8), mapped(concreteTex(seed + 3, 3), 0.9), { at: [0.5, 0, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(width + 12, 12), mapped(corrugatedTex('#788394', seed, 28, [4, 2]), 0.92), { at: [0.5, 6, wallZ], cast: false }));
  for (let i = -4; i <= 6; i++) {
    g.add(M(rbox(0.24, 9, 0.22, 0.02), matte('#505968', 0.9), { at: [i * 2.4, 4.5, wallZ + 0.12] }));
  }
  // Overhead beam & warm hanging work lamps (background detail)
  g.add(M(rbox(width, 0.24, 0.26, 0.02), matte('#464e5c', 0.88), { at: [0.5, 4.2, wallZ + 0.6] }));
  for (const lx of [-2.0, 1.5, 5.0]) {
    g.add(M(cyl(0.015, 0.65, 6), steel(0.35), { at: [lx, 3.85, wallZ + 0.6] }));
    g.add(M(new THREE.ConeGeometry(0.26, 0.18, 16), paint('#2f394a'), { at: [lx, 3.48, wallZ + 0.6] }));
  }
  // Background dressing crates & drums against the far wall (never in the hero lane)
  for (const [bx, bz, s] of [[-3.6, wallZ + 0.75, 0.65], [-2.9, wallZ + 0.75, 0.55], [4.6, wallZ + 0.75, 0.68]]) {
    const c = crate(s, seed + Math.abs(Math.round(bx * 10)), '#8c6d4a');
    c.position.set(bx, 0, bz);
    g.add(c);
  }
  const bgDrum = drum('#3c6e8f', 0.85, 0.27);
  bgDrum.position.set(5.35, 0, wallZ + 0.8);
  g.add(bgDrum);

  const deckW = deckX1 - rampX1;
  const deckCx = (rampX1 + deckX1) / 2;

  if (ramp) {
    // Raised loading deck
    const deckMat = mapped(plankTex('#9a7a56', seed + 10, 7, [2, 2]), 0.84);
    g.add(M(rbox(deckW, deckH - 0.06, deckD, 0.02), matte('#747782', 0.88), { at: [deckCx, (deckH - 0.06) / 2, 0] }));
    g.add(M(rbox(deckW + 0.04, 0.08, deckD + 0.04, 0.015), deckMat, { at: [deckCx, deckH - 0.04, 0] }));
    g.add(M(rbox(deckW + 0.06, 0.05, 0.05, 0.01), paint('#e8b22c'), { at: [deckCx, deckH - 0.02, deckD / 2 + 0.01] }));

    // Wedge ramp
    const rampLen = rampX1 - rampX0;
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.lineTo(rampLen, 0); sh.lineTo(rampLen, deckH); sh.closePath();
    const rGeo = new THREE.ExtrudeGeometry(sh, { depth: deckD, bevelEnabled: false });
    rGeo.translate(rampX0, 0, -deckD / 2);
    g.add(M(rGeo, mapped(plankTex('#b08a58', seed + 2, 6, [1, 1]), 0.82)));

    const slopeAngle = Math.atan2(deckH, rampLen);
    const slopeHyp = Math.hypot(rampLen, deckH);
    for (const side of [-1, 1]) {
      g.add(M(rbox(slopeHyp, 0.07, 0.06, 0.01), paint('#e8b22c'), {
        at: [(rampX0 + rampX1) / 2, deckH / 2 + 0.03, side * (deckD / 2 - 0.03)],
        rot: [0, 0, slopeAngle],
      }));
    }

    groundFns.push(
      rampGround({ x0: rampX0, z0: 0, x1: rampX1, z1: 0, y0: 0, y1: deckH, halfWidth: deckD / 2 }),
      boxGround({ x: deckCx, z: 0, w: deckW, d: deckD, top: deckH })
    );

    const rampThick = 0.2;
    const nx = -Math.sin(slopeAngle), ny = Math.cos(slopeAngle);
    colliders.push(
      { shape: 'box', size: [deckW, deckH, deckD], at: [deckCx, deckH / 2, 0], friction: 0.72, restitution: 0.1 },
      { shape: 'box', size: [slopeHyp, rampThick, deckD], at: [(rampX0 + rampX1) / 2 - nx * (rampThick / 2), deckH / 2 - ny * (rampThick / 2), 0], rot: [0, 0, slopeAngle], friction: 0.7 }
    );
  }

  return {
    g,
    ground: groundMax(...groundFns),
    colliders,
    anchors: {
      floorStart: [rampX0 - 0.95, 0, 0],
      rampEntry: [rampX0, 0, 0],
      deckEdge: [rampX1 + 0.12, ramp ? deckH : 0, 0],
      deckCenter: [deckCx, ramp ? deckH : 0, 0],
      deckDrop: [deckX1 + 0.48, 0, 0],
      crowdArea: [-2.8, 3.6, wallZ + 1.15, -deckD / 2 - 0.45],
    },
  };
}

// Dressed city street with sidewalk curb, road, and building facades.
export function buildStreet(o = {}) {
  const { length = 26, roadW = 5.0, sidewalkW = 3.2, curbH = 0.16, seed = 1 } = o;
  const g = new THREE.Group();
  const curbZ = -roadW / 2;
  const swZ = curbZ - sidewalkW / 2;

  g.add(M(new THREE.PlaneGeometry(length, roadW + 4), matte('#464852', 0.92), { at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (let x = -length / 2 + 1.5; x < length / 2; x += 2.6) {
    g.add(M(rbox(1.2, 0.012, 0.12, 0.004), paint('#e8c84a'), { at: [x, 0.006, 0], cast: false }));
  }
  g.add(M(rbox(length, curbH, sidewalkW, 0.02), mapped(concreteTex(seed + 7, 2), 0.9), { at: [0, curbH / 2, swZ] }));

  // Row of colourful Glossy Toy facades along the back of the sidewalk
  const colors = ['#c77a58', '#6c8aa3', '#b89b6a', '#7c8a6c', '#9c6872'];
  for (let i = 0; i < 5; i++) {
    const bx = -length / 2 + 2.6 + i * 5.2;
    g.add(M(rbox(4.8, 5.5, 2.4, 0.04), paint(colors[i % colors.length], { roughness: 0.5 }), { at: [bx, curbH + 2.75, curbZ - sidewalkW - 1.1] }));
  }

  const ground = groundMax(() => 0, boxGround({ x: 0, z: swZ, w: length, d: sidewalkW, top: curbH }));
  const colliders = [
    { shape: 'box', size: [length + 4, 0.4, roadW + 8], at: [0, -0.2, 0], friction: 0.75 },
    { shape: 'box', size: [length, curbH, sidewalkW], at: [0, curbH / 2, swZ], friction: 0.75 },
  ];

  return {
    g,
    ground,
    colliders,
    anchors: {
      roadCenter: [0, 0, 0],
      sidewalkCenter: [0, curbH, swZ],
      crowdArea: [-6, 6, curbZ - sidewalkW + 0.6, curbZ - 0.55],
    },
  };
}
