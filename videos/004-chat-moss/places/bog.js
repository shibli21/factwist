// 004, place 1 (x = 0..90): the bog. The edge with the sinking navvy and the surveyor's field station with the route map (x = 0..16),
// and the deep peat catwalk where the surveyor slips (x = 80). One place because each set shows in the distance behind the other.
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { INK, rng, toonMap, flat, woodTex, Batch, boxMesh, crate, canopyTree, foregroundCanopy } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import timing from '../timing.json';
import { BOG_LIGHT, beam, bogBase, boulder, charSets, clamp01, deadSnag, fence, gorse, heatherClump, lantern, lanternPost, lerp, makeBurst, makePlace, makeRing, peatPool, railTrack, rangePole, reeds, ropeCoil, routeMapTex, shovel, signPost, smooth, stoneWall, theodolite, wheelbarrow, woodDark, woodPlank } from './common.js';

const { W, CUT: CUTS } = timing;

export function buildBog() {
  const { g, B, chars, regChar, regIn } = makePlace();
  const { stephensonSet, gilesSet, surveyorSet, navvyA, navvyB, dirA, dirB, dirC } = charSets();

  // ===========================================================================
  // LOCATION 1 (x = 0..16): Bog edge (Shot 1) + Surveyor's field station (Shot 2)
  // ===========================================================================
  bogBase(g, B, 6, 11, { mill: true });
  railTrack(B, -10, 12, 0.02, -1.0, { ballast: true, ballastW: 2.6, ballastH: 0.16 });

  // Shot 1 — duckboard walkway leading into the bog, ending where the navvy stepped off
  {
    const A = [-3.0, 3.6], Bp = [0.45, 1.35];
    const dx = Bp[0] - A[0], dz = Bp[1] - A[1], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz);
    const nx = -dz / L, nz = dx / L;
    for (const off of [-0.32, 0.32]) beam(B, woodDark(), 0.08, 0.08, [A[0] + nx * off, 0.04, A[1] + nz * off], [Bp[0] + nx * off, 0.04, Bp[1] + nz * off], { hull: 0.01 });
    const r = rng(5);
    for (let s = 0.03; s < 1; s += 0.075) {
      B.box(woodPlank(), 0.9, 0.05, 0.2, A[0] + dx * s, 0.1 + (r() - 0.5) * 0.02, A[1] + dz * s, { ry: ry + (r() - 0.5) * 0.12, rz: (r() - 0.5) * 0.06, hull: 0.008 });
    }
  }
  peatPool(B, 1.1, 1.0, 1.25, 1.0, 1);
  peatPool(B, -3.4, 1.4, 0.9, 0.6, 2);
  peatPool(B, 3.6, 2.3, 1.1, 0.7, 3);
  peatPool(B, -1.2, -2.7, 1.3, 0.6, 4);
  signPost(B, 0.25, 0, -0.6, ['CHAT MOSS'], '1826', -0.12, 0.88);
  wheelbarrow(B, 2.75, -0.15, 0.5, 0.32, 0.08);
  shovel(B, 1.95, 0.1, -0.28, 0.3, -0.06);
  ropeCoil(B, -1.25, 1.95, 1);
  rangePole(B, -2.9, -0.4, 2.0, 0.08);
  rangePole(B, 3.7, 0.25, 2.0, -0.12);
  lanternPost(B, -1.95, 0.9, 1.45, 1);
  boulder(B, 2.5, 3.0, 0.7, 7);
  boulder(B, -3.8, 0.4, 0.9, 8);
  gorse(B, 4.6, 0.9, 1.0, 9);
  gorse(B, -4.6, 2.6, 0.9, 10);
  reeds(B, -3.2, 0, 4.3, 7, 101);
  reeds(B, 1.9, 0, 3.8, 6, 102);
  reeds(B, -0.5, 0, -3.2, 7, 103);
  reeds(B, 2.3, 0, 1.8, 4, 107, 0.8);
  heatherClump(B, -3.4, 0, 0.4, 1.2, 104);
  heatherClump(B, 2.7, 0, 1.6, 1.1, 105);
  heatherClump(B, -2.6, 0, 2.2, 0.7, 106);
  fence(B, -9, -4.5, -3.4, 12);
  canopyTree(g, B, -5.4, 0, -2.4, { h: 4.8, leanX: 0.9, seed: 21, canopyScale: 3.0, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });
  deadSnag(B, 4.6, -2.8, 3.0, 22);
  foregroundCanopy(g, -3.1, 3.35, 3.3, { scale: 2.8, seed: 31, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a' });

  const s1Ring = makeRing(g, 1.1, 0.04, 1.0, 0.18, 0.28);
  const s1Ring2 = makeRing(g, 1.1, 0.04, 1.0, 0.18, 0.24);
  const s1Splash = makeBurst(g, 10, '#3a2c20', 0.035, 61, { spread: 0.8, up: 0.9 });

  const navvy1 = regChar(makeCharacter(navvyA), 1.1, 0, 1.0, -0.25, (t) => {
    const sink = smooth((t - W.tooSoft + 0.1) / 1.15);
    navvy1.g.position.y = -0.34 * sink;
    const wob = Math.sin(t * 7) * 0.06 * sink;
    navvy1.pose({
      hip: -0.05 * sink,
      lean: -0.08 * sink + wob,
      head: 0.14 * sink,
      armL: { hang: -0.25 - 0.85 * sink, bendHang: 0.35 },
      armR: { hang: 0.25 + 0.95 * sink, bendHang: -0.35 },
      mouth: sink > 0.3 ? 'o' : 'smile',
      blink: Math.abs((t % 3.1) - 1.5) < 0.08,
    });
    s1Ring.scale.setScalar(0.5 + sink * 2.2);
    s1Ring.material.opacity = 0.7 * clamp01(sink * (1.2 - sink * 0.6));
    const u2 = clamp01((t - W.tooSoft - 0.5) / 1.2);
    s1Ring2.scale.setScalar(0.5 + u2 * 3.2);
    s1Ring2.material.opacity = 0.6 * u2 * (1 - u2) * 4 * (u2 > 0 ? 1 : 0);
    s1Splash.set(W.tooSoft + 0.05, t, 1.1, 0.04, 1.05);
  });

  // Shot 2 (x = 14): Victorian surveyor's field station
  const T2X = 14.0, T2Z = 0.5;
  B.box(toonMap(woodTex('#8c6844', 14, 5)), 4.4, 0.1, 3.2, T2X, 0.05, T2Z, { hull: 0.02 });
  const tbW = 2.35, tbD = 1.52, tbH = 0.94;
  B.box(toonMap(woodTex('#a87b4c', 15, 4)), tbW, 0.09, tbD, T2X, tbH, T2Z, { hull: 0.022 });
  B.box(woodDark(), tbW - 0.1, 0.12, tbD - 0.1, T2X, tbH - 0.1, T2Z, { noEdge: true });
  for (const [lx, lz] of [[-1.02, -0.62], [1.02, -0.62], [-1.02, 0.62], [1.02, 0.62]]) {
    B.box(woodDark(), 0.1, tbH, 0.1, T2X + lx, tbH / 2, T2Z + lz, { hull: 0.015 });
  }
  beam(B, woodDark(), 0.05, 0.05, [T2X - 1.02, 0.25, T2Z - 0.62], [T2X + 1.02, 0.25, T2Z - 0.62]);
  const mapBoard = new THREE.Group();
  mapBoard.position.set(T2X, tbH + 0.14, T2Z + 0.05);
  mapBoard.rotation.x = -1.04;
  const mbB = new Batch();
  mbB.box(flat(INK), 2.12, 1.36, 0.05, 0, 0, -0.025, { noEdge: true });
  mbB.plane(toonMap(routeMapTex()), 2.02, 1.26, 0, 0, 0.008);
  for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) mbB.cyl('#d4a644', 0.025, 0.025, 0.03, sx * 0.98, sy * 0.6, 0.02, { rx: Math.PI / 2, seg: 8, noEdge: true });
  mapBoard.add(mbB.build());
  const ruler = boxMesh('#cfa259', 1.15, 0.075, 0.03, 0.01);
  ruler.position.set(-0.35, -0.42, 0.035);
  mapBoard.add(ruler);
  g.add(mapBoard);

  // field kit: theodolite, supply crate with compass & rolled blueprints, stake bundle, lantern pole
  theodolite(B, T2X + 1.55, T2Z - 0.95);
  crate(B, T2X + 1.45, 0.1, T2Z + 1.3, 0.55, 0.22);
  B.cyl('#d4a644', 0.1, 0.1, 0.03, T2X + 1.38, 0.68, T2Z + 1.22, { hull: 0.01, seg: 14 });
  B.cyl(flat('#f4ecd8'), 0.08, 0.08, 0.035, T2X + 1.38, 0.68, T2Z + 1.22, { seg: 14, noEdge: true });
  for (const [dz, c] of [[0.0, '#dfe8ef'], [0.12, '#efe2c0']]) B.cyl(c, 0.045, 0.045, 0.62, T2X + 1.5, 0.71 + dz * 0.4, T2Z + 1.42 - dz, { rz: Math.PI / 2, ry: 0.4, seg: 10, hull: 0.008 });
  for (let i = 0; i < 4; i++) rangePole(B, T2X + 1.95 + i * 0.06, T2Z + 1.0 + i * 0.05, 1.5, 0.22 + i * 0.03);
  lanternPost(B, T2X - 2.05, T2Z - 1.15, 2.2, 1);
  crate(B, T2X - 1.85, 0.1, T2Z + 1.2, 0.48, -0.3, '#b98c58');
  ropeCoil(B, T2X - 1.2, T2Z + 1.35, 0.8);
  stoneWall(B, T2X - 5.5, T2X + 5.5, T2Z - 3.0, 0.7, 13);
  reeds(B, T2X - 2.6, 0, T2Z + 2.4, 6, 108);
  reeds(B, T2X + 2.6, 0, T2Z + 2.3, 5, 109);
  heatherClump(B, T2X - 2.8, 0, T2Z - 1.6, 1.2, 110);
  gorse(B, T2X + 2.8, T2Z - 1.7, 1.0, 111);
  canopyTree(g, B, T2X - 3.4, 0, T2Z - 4.4, { h: 4.6, leanX: 0.6, seed: 23, canopyScale: 3.0, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });
  deadSnag(B, T2X + 3.6, T2Z - 4.6, 3.2, 24);
  foregroundCanopy(g, T2X + 1.7, 3.75, T2Z + 2.1, { scale: 2.6, seed: 33, ry: -0.2, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a' });

  // Stephenson stands beside the table (never hidden by the map) and points along the route
  const steph2 = regChar(makeCharacter(stephensonSet), T2X - 1.3, 0.1, T2Z - 0.95, 0.25, (t) => {
    const u = smooth((t - W.liverpool) / 2.2);
    steph2.pose({
      hip: 0.015 * Math.sin(t * 2.4),
      lean: -0.04 - 0.04 * u,
      head: -0.06 + 0.05 * Math.sin(t * 1.8),
      armR: { x: 0.36 + 0.16 * u, y: 0.92 + 0.06 * u, bend: 1 },
      armL: { hang: -0.18, bendHang: 0.2 },
      mouth: 'smile',
      blink: Math.abs((t % 3.6) - 1.8) < 0.08,
    });
  });

  // ===========================================================================
  // LOCATION 2 (x = 80): Deep peat catwalk & sinking surveyor (Shot 3)
  // ===========================================================================
  bogBase(g, B, 80, 22);
  peatPool(B, 80.4, 0.6, 3.6, 2.6, 21);
  peatPool(B, 76.3, 2.3, 1.0, 0.6, 22);
  peatPool(B, 84.2, -1.6, 1.2, 0.7, 23);
  // lashed three-plank catwalk on uneven half-sunk pilings
  {
    const r = rng(25);
    for (let sx = 73.4; sx < 87.4; sx += 2.3) {
      const seg = 2.25;
      for (const [pz, k] of [[0.02, 0], [0.24, 1], [0.46, 2]]) {
        B.box(woodPlank(), seg, 0.07, 0.19, sx + seg / 2 + (r() - 0.5) * 0.08, 0.1 + (r() - 0.5) * 0.025, pz, { rz: (r() - 0.5) * 0.03, ry: (r() - 0.5) * 0.02, hull: 0.008 });
      }
      for (const pz of [-0.12, 0.6]) {
        const ph = 0.22 + r() * 0.2;
        B.cyl(woodDark(), 0.06, 0.07, ph, sx + 0.05, ph / 2 - 0.02, pz, { rz: (r() - 0.5) * 0.15, hull: 0.01, seg: 8 });
      }
      for (const dx of [0.3, seg - 0.3]) B.box('#c9a66a', 0.05, 0.1, 0.72, sx + dx, 0.1, 0.24, { noEdge: true });
      // muddy boot prints
      for (let k = 0; k < 2; k++) B.cyl(flat('#5a4632'), 0.05, 0.05, 0.005, sx + 0.6 + k * 0.7, 0.14, 0.2 + (k % 2) * 0.1, { seg: 7, noEdge: true });
    }
  }
  // red/white depth gauge pole with foot ticks
  const gx3 = 77.85, gz3 = -0.35;
  for (let i = 0; i < 7; i++) {
    B.cyl(i % 2 ? '#efe2c0' : '#b23e30', 0.06, 0.06, 0.36, gx3, 0.18 + i * 0.36, gz3, { hull: 0.012, seg: 10 });
    B.box(flat(INK), 0.14, 0.018, 0.02, gx3 + 0.06, 0.36 + i * 0.36, gz3 + 0.05, { noEdge: true });
  }
  B.cyl('#d4a644', 0.08, 0.06, 0.08, gx3, 2.62, gz3, { hull: 0.01, seg: 10 });
  signPost(B, 81.05, 0, -1.7, ['30 FT DEEP'], 'SPONGY PEAT', -0.06, 0.86);
  reeds(B, 77.0, 0, 3.2, 8, 201);
  reeds(B, 82.8, 0, 2.8, 7, 202);
  reeds(B, 76.6, 0, 4.6, 6, 205, 1.3);
  reeds(B, 83.6, 0, 3.9, 6, 206, 1.2);
  heatherClump(B, 76.5, 0, -1.6, 1.3, 203);
  heatherClump(B, 83.2, 0, -1.0, 1.2, 204);
  gorse(B, 75.2, -0.6, 1.0, 207);
  boulder(B, 84.6, 1.2, 0.8, 208);
  canopyTree(g, B, 75.0, 0, -3.8, { h: 4.4, leanX: 0.7, seed: 25, canopyScale: 2.9, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });
  deadSnag(B, 85.4, -3.2, 3.2, 26);
  foregroundCanopy(g, 77.0, 3.75, 3.5, { scale: 2.8, seed: 35, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a' });

  const s3Ring = makeRing(g, 80.55, 0.04, 0.78, 0.22, 0.34);
  const s3Bubbles = [[80.1, 1.25], [81.0, 1.05], [80.7, 1.55]].map(([bx, bz]) => makeRing(g, bx, 0.042, bz, 0.06, 0.1, '#8a9486'));
  const s3Splash = makeBurst(g, 12, '#3a2c20', 0.04, 62, { spread: 1.0, up: 1.0 });
  // floating bowler hat & sinking level box after the slip
  const hat3 = new THREE.Group();
  {
    const hb = new Batch();
    hb.cyl('#3a3430', 0.17, 0.17, 0.02, 0, 0, 0, { hull: 0.012, seg: 16 });
    hb.sph('#3a3430', 0.11, 0, 0.02, 0, { sy: 0.8, hull: 0.012, ws: 10, hs: 6 });
    hb.cyl('#8a5a34', 0.112, 0.112, 0.03, 0, 0.035, 0, { seg: 14 });
    hat3.add(hb.build());
    g.add(hat3);
  }
  const level3 = boxMesh(toonMap(woodTex('#b68a55', 26, 2)), 0.42, 0.16, 0.2, 0.012);
  g.add(level3);

  const dixon = regChar(makeCharacter(surveyorSet), 80.45, 0.12, 0.28, 0, (t) => {
    const slip = smooth((t - W.slipped + 0.15) / 0.85);
    const struggle = smooth((t - W.slipped - 0.35) / 0.9);
    dixon.g.position.set(80.45 + 0.12 * slip, 0.12 - 0.78 * slip - 0.08 * Math.sin(t * 9) * struggle, 0.28 + 0.55 * slip);
    dixon.pose({
      hip: -0.04,
      lean: 0.22 * slip * Math.cos(t * 8 * struggle + 0.5),
      head: -0.15 * slip,
      armL: { hang: -0.35 - 1.55 * slip + 0.25 * Math.sin(t * 11) * struggle, bendHang: 0.4 },
      armR: { hang: 0.35 + 1.55 * slip - 0.25 * Math.sin(t * 11) * struggle, bendHang: -0.4 },
      mouth: slip > 0.2 ? 'open' : 'smile',
      blink: false,
    });
    s3Ring.scale.setScalar(0.6 + slip * 2.6);
    s3Ring.material.opacity = 0.7 * clamp01(slip * (1.15 - slip * 0.4));
    s3Bubbles.forEach((b, i) => {
      const u = ((t - W.slipped - 0.3 - i * 0.37) / 1.1);
      const f = u - Math.floor(u);
      b.visible = u > 0;
      b.scale.setScalar(0.5 + f * 2.4);
      b.material.opacity = 0.8 * (1 - f);
    });
    s3Splash.set(W.slipped + 0.2, t, 80.6, 0.04, 0.85);
    const fl = smooth((t - W.slipped - 0.25) / 0.6);
    hat3.visible = fl > 0.01;
    hat3.position.set(80.6 + 0.55 * fl, 0.03 + 0.02 * Math.sin(t * 3.3), 0.95 + 0.3 * fl);
    hat3.rotation.set(0.15 * Math.sin(t * 2.7), t * 0.4, 0.12 * Math.cos(t * 3.1));
    level3.visible = fl > 0.01;
    level3.position.set(79.75 - 0.2 * fl, 0.05 - 0.05 * fl + 0.015 * Math.sin(t * 2.9), 1.15 + 0.15 * fl);
    level3.rotation.set(0.1, 0.5, 0.35 * fl);
  });

  const rescA = regChar(makeCharacter(navvyA), 79.25, 0.12, 0.25, 0.18, (t) => {
    const help = smooth((t - W.slipped - 0.1) / 0.7);
    rescA.pose({
      lean: -0.22 * help,
      head: -0.1 * help,
      armR: { hang: 0.3 + 1.15 * help, bendHang: 0.2 },
      armL: { hang: -0.2 - 0.4 * help, bendHang: 0.3 },
      mouth: help > 0.3 ? 'o' : 'smile',
    });
  });
  const rescB = regChar(makeCharacter(navvyB), 81.75, 0.12, 0.25, -0.18, (t) => {
    const help = smooth((t - W.slipped - 0.1) / 0.7);
    rescB.pose({
      lean: 0.22 * help,
      head: 0.1 * help,
      armL: { hang: -0.3 - 1.15 * help, bendHang: -0.2 },
      armR: { hang: 0.2 + 0.4 * help, bendHang: -0.3 },
      mouth: help > 0.3 ? 'o' : 'smile',
    });
  });


  g.add(B.build());

  // ---- frame update driven purely by t (seconds)
  function update(t, cameraPos) {
    const mapU = smooth((t - W.liverpool) / (W.chatMoss1 - W.liverpool + 0.4));
    ruler.position.x = lerp(-0.42, 0.10, mapU);
    ruler.rotation.z = lerp(-0.14, 0.04, mapU);
    for (const ch of chars) {
      if (ch.fn) ch.fn(t);
      ch.c.face(cameraPos, ch.baseYaw, 0.7, 0.45);
    }
  }

  const shots = [
    {
      name: 'place 1 (shots 1-2): sinking navvy, crane over the bog, fly to the surveyor station and push onto the map',
      from: 0.00, to: 10.70,
      T: [0.00, 1.90, 3.40, 5.00, 7.16, 9.74, 10.70],
      pos: [[-1.2, 1.35, 4.0], [0.2, 1.15, 3.2], [2.6, 2.2, 4.3], [8.5, 2.6, 4.7], [11.6, 2.25, 3.6], [13.0, 2.0, 2.7], [13.55, 1.75, 2.05]],
      look: [[0.6, 1.05, 0.9], [1.05, 0.85, 1.0], [3.8, 1.2, 0.4], [11.5, 1.3, 0.2], [13.2, 1.25, 0.0], [13.9, 1.05, 0.45], [14.05, 1.0, 0.5]],
      focus: [3.6, 2.4, 4.4, 5.5, 3.9, 3.1, 1.7], K: [7, 7, 7, 6, 6, 6, 6], light: BOG_LIGHT, shadow: 18, fogD: [18, 95],
    },
    {
      name: 'place 2 (shot 3): pull out of the depth pole, swing to 30 FT DEEP, settle on Dixon, crash in on the slip',
      from: 10.70, to: 17.25,
      T: [10.70, 12.90, 14.60, 15.60, 17.25],
      pos: [[77.3, 1.3, 2.5], [78.6, 1.9, 3.7], [79.6, 1.45, 3.5], [80.1, 1.15, 2.8], [80.3, 1.0, 2.4]],
      look: [[77.9, 1.2, -0.3], [80.6, 1.6, -1.2], [80.4, 1.0, 0.4], [80.5, 0.6, 0.7], [80.6, 0.35, 0.85]],
      focus: [2.9, 5.4, 3.3, 2.3, 1.7], K: [7, 7, 7, 6, 6], light: BOG_LIGHT, shadow: 18, fogD: [18, 95],
    },
  ];
  return { g, update, shots };
}
