// 012, place: cutaway INSIDE THE WALL. Built in its own coordinates; scene.js puts it at x = 500; moved unchanged from the old scene.js.
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, sandTex, meadowTex, waterTex, stoneTex,
  Batch, boxMesh, crate, canopyTree, foregroundCanopy, building, lampPost,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import {
  W, TAU, clamp01, smooth, lerp, pop, V3, kf, show, TM, _tc, once, indexed, overlay, glass, concTex, romanBrickTex, tileTex, signMat, plaque, tbox, shapeWall, jagged, lumpInk, lumpWhite, addLump, lumpMesh, makeTrail, makePuffs, sparkle, makeChunk, miniPantheon,
  makePlace,
} from './layout.js';

export function buildCutaway(S) {
  const { builderSets, foremanSet, scholarSet, masonSet, touristSets, workerSets, sciSets, resSets, asstSets, lumpy, plainConc, brick } = S;
  // =============================================================================
  // CUTAWAY: INSIDE THE WALL (x = 500)
  // =============================================================================
  const { p: CUT, regChar, multi, blink, anims, update } = makePlace('cutaway');
  const CZ = -0.5, LUMP = [0.05, 3.9];
  const UP = [[0.5, 6.72], [0.2, 6.3], [0.55, 5.8], [0.15, 5.3], [0.4, 4.85], [0.1, 4.4], LUMP];
  const DOWN = [LUMP, [-0.1, 3.4], [0.25, 2.95], [-0.15, 2.45], [0.2, 1.95], [-0.1, 1.45], [0.15, 0.95], [0.0, 0.42]];
  let bigLump = null;
  const crystals = [], motes = [];
  {
    const B = new Batch();
    const macro = once('macro', () => tex(1024, 1640, (c, w, h) => {
      const r = rng(88);
      c.fillStyle = '#a9a8a2'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { c.fillStyle = ['rgba(214,210,198,0.35)', 'rgba(120,118,116,0.2)', 'rgba(176,160,140,0.22)'][i % 3]; c.beginPath(); c.ellipse(r() * w, r() * h, 60 + r() * 160, 20 + r() * 50, (r() - 0.5) * 0.5, 0, TAU); c.fill(); }
      const stones = ['#8b8882', '#b8a48c', '#7d8187', '#a3836c', '#c2b9a8', '#93897c'];
      for (let i = 0; i < 120; i++) {
        const x = r() * w, y = r() * h, rad = 18 + r() * 44, n = 6 + Math.floor(r() * 3);
        if (Math.abs(x - w * 0.52) < 110) continue; // keep the crack's lane clear
        c.fillStyle = stones[Math.floor(r() * stones.length)]; c.strokeStyle = 'rgba(43,35,44,0.55)'; c.lineWidth = 4; c.lineJoin = 'round';
        c.beginPath();
        for (let k = 0; k < n; k++) { const a = (k / n) * TAU + r() * 0.4, rr = rad * (0.7 + r() * 0.45); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8); }
        c.closePath(); c.fill(); c.stroke();
      }
      for (let i = 0; i < 900; i++) { c.fillStyle = r() < 0.5 ? 'rgba(70,66,70,0.3)' : 'rgba(236,232,220,0.4)'; c.fillRect(r() * w, r() * h, 3 + r() * 3, 3 + r() * 3); }
    }));
    B.box(toonMap(macro), 4.6, 7.4, 0.5, 0, 4.0, CZ - 0.25, { hull: 0.05 });
    B.box(toon('#1b3350'), 40, 0.2, 30, 0, -0.1, 4, { noEdge: true });
    B.box(toon('#1f3a5c'), 40, 18, 0.3, 0, 9, CZ - 1.2, { noEdge: true });
    for (const dx of [-4.4, 4.4]) { B.box('#2f4f78', 1.4, 0.9, 1.0, dx, 0.45, 0.6, { hull: 0.02 }); B.box('#345a86', 1.0, 0.7, 0.8, dx * 0.95, 1.25, 0.55, { ry: 0.3, hull: 0.02 }); }
    B.box(toon('#8f9498'), 5.0, 0.3, 0.9, 0, 0.15, CZ - 0.25, { hull: 0.03 });
    // the other lime lumps
    for (const [x, y, r] of [[-1.45, 5.35, 0.3], [1.5, 2.6, 0.34], [-1.35, 1.85, 0.27], [1.5, 5.75, 0.22], [-1.6, 3.5, 0.2], [1.75, 4.2, 0.16], [-0.9, 6.45, 0.15], [1.2, 0.95, 0.2]]) {
      B.add(new THREE.CircleGeometry(r + 0.03, 10), lumpInk, TM(x, y, CZ + 0.004, { rz: x * 3 }));
      B.add(new THREE.CircleGeometry(r, 10), lumpWhite, TM(x, y, CZ + 0.008, { rz: x * 3 }));
    }
    CUT.add(B.build({ cast: false }));
    const head = plaque(['INSIDE THE WALL'], 3.2, 0.6, { bg: '#f5be32', pad: 0.14 });
    head.position.set(0, 7.15, CZ + 0.06);
    CUT.add(head);
    bigLump = new THREE.Group();
    const a = new THREE.Mesh(new THREE.CircleGeometry(0.55, 11), lumpInk), b = new THREE.Mesh(new THREE.CircleGeometry(0.51, 11), lumpWhite);
    b.position.z = 0.004;
    bigLump.add(a, b);
    bigLump.position.set(LUMP[0], LUMP[1], CZ + 0.006);
    CUT.add(bigLump);
  }
  const zc = CZ + 0.014;
  const crackUp = makeTrail(CUT, UP, 0.13, overlay(INK, { polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), zc);
  const crackDown = makeTrail(CUT, DOWN, 0.13, overlay(INK, { polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), zc);
  const waterUp = makeTrail(CUT, UP, 0.085, overlay('#3fa9e0', { polygonOffsetFactor: -8, polygonOffsetUnits: -8 }), zc + 0.004);
  const milkDown = makeTrail(CUT, DOWN, 0.085, overlay('#d6eef6', { polygonOffsetFactor: -8, polygonOffsetUnits: -8 }), zc + 0.004);
  const cryUp = makeTrail(CUT, [...UP].reverse(), 0.09, overlay('#fffdf2', { polygonOffsetFactor: -10, polygonOffsetUnits: -10 }), zc + 0.008);
  const cryDown = makeTrail(CUT, DOWN, 0.09, overlay('#fffdf2', { polygonOffsetFactor: -10, polygonOffsetUnits: -10 }), zc + 0.008);
  {
    // crystal teeth along the crack, popping as the fill passes; lime motes carried off by the water
    const all = [...UP.slice(0, -1).reverse(), ...DOWN.slice(1)];
    const upLen = UP.length - 1;
    all.forEach(([x, y], i) => {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0.14); sh.lineTo(0.07, 0); sh.lineTo(0, -0.14); sh.lineTo(-0.07, 0); sh.closePath();
      const cg = new THREE.Group();
      const a = new THREE.Mesh(new THREE.ShapeGeometry(sh), overlay(INK, { polygonOffsetFactor: -12, polygonOffsetUnits: -12 })), b = new THREE.Mesh(new THREE.ShapeGeometry(sh), overlay('#fffdf2', { polygonOffsetFactor: -14, polygonOffsetUnits: -14 }));
      a.scale.setScalar(1.3); b.position.z = 0.003;
      cg.add(a, b);
      cg.position.set(x, y, zc + 0.012);
      cg.rotation.z = 0.5 + i * 1.1;
      CUT.add(cg);
      // fraction of the fill at which this tooth pops (the fill runs both ways from the lump)
      crystals.push({ g: cg, at: i < upLen ? (i + 1) / upLen : (i - upLen + 1) / (DOWN.length - 1) });
    });
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.045, 7), overlay('#fffdf2', { polygonOffsetFactor: -12, polygonOffsetUnits: -12 }));
      CUT.add(m);
      motes.push(m);
    }
  }
  const along = (pts, u) => { // point at fraction u of a polyline
    const L = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); L.push(d); tot += d; }
    let d = clamp01(u) * tot;
    for (let i = 0; i < L.length; i++) { if (d <= L[i]) return [lerp(pts[i][0], pts[i + 1][0], d / L[i]), lerp(pts[i][1], pts[i + 1][1], d / L[i])]; d -= L[i]; }
    return pts[pts.length - 1];
  };
  anims.push((t) => {
    crackUp.set((t - W.crack) / (W.lump - W.crack));           // reaches the lump on "lump"
    crackDown.set((t - W.lump) / 0.4);
    waterUp.set((t - W.waterIn) / 0.8);                         // water gets in
    milkDown.set((t - W.dissolves + 0.05) / 0.75);              // and carries dissolved lime on down
    const dis = smooth((t - W.dissolves + 0.1) / 0.6), fill = clamp01((t - W.hardens) / (W.gap - W.hardens));
    bigLump.scale.setScalar((1 + 0.06 * Math.sin(Math.PI * clamp01((t - W.lump + 0.08) / 0.3))) * (1 - 0.14 * dis));
    bigLump.rotation.z = 0.05 * Math.sin(t * 1.3);
    cryUp.set(fill); cryDown.set(fill);
    crystals.forEach((c, i) => show(c.g, pop((t - (W.hardens + c.at * (W.gap - W.hardens))) / 0.2) * (0.8 + 0.3 * ((i * 7) % 3) / 2)));
    motes.forEach((m, i) => {
      const dt = t - W.dissolves + 0.05 - i * 0.07, u = dt / 0.9;
      m.visible = u > 0 && u < 1 && t < W.hardens;
      if (!m.visible) return;
      const [x, y] = along(DOWN, u * 0.8);
      m.position.set(x + 0.03 * Math.sin(i * 3 + t * 9), y, zc + 0.01);
      m.scale.setScalar(1 - 0.5 * u);
    });
  });
  const cutGlints = [[0.35, 4.3, 0.26], [-0.25, 2.5, 0.22], [0.45, 5.9, 0.2]].map(([x, y, s]) => sparkle(CUT, x, y, zc + 0.02, s));
  anims.push((t) => cutGlints.forEach((m, i) => {
    const u = pop((t - W.gap - 0.05 - i * 0.1) / 0.2);
    m.visible = u > 0.02;
    m.scale.setScalar(m.userData.s * u * (1 + 0.15 * Math.sin(t * 8 + i)));
  }));
  const shots = [
    {
      name: 'place 8 (shot 11): INSIDE THE WALL — from the heading down the crack to the lump, hold as water and crystal work, ease back to see the crack shut',
      from: 57.96, to: 65.11,
      T: [57.96, 58.90, 60.50, 62.60, 65.11],
      pos: [[0, 5.6, 3.9], [0, 5.5, 3.6], [0.15, 4.1, 2.7], [-0.1, 3.6, 3.0], [0, 3.9, 4.1]],
      look: [[0, 5.5, -0.5], [0, 5.3, -0.5], [0.05, 3.9, -0.5], [0, 3.5, -0.5], [0, 3.9, -0.5]],
      focus: [4.4, 4.1, 3.2, 3.5, 4.6], K: [5, 5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 12, fogD: [40, 120],
    },
  ];
  return { g: CUT, update, shots };
}
