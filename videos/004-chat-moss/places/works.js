// 004, place 3 (x = 211..358): the bog works and the finished line. Stephenson starts, the tipper wagons and the pit, the board meeting
// (x = 232..262), and January 1830 when Rocket rolls across (x = 320). One place because the two sets share a skyline.
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { INK, toonMap, flat, woodTex, signTex, Batch, crate, canopyTree, foregroundCanopy } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import { BOG_LIGHT, barrelSet, beam, bogBase, buildRocket, charSets, clamp01, fascine, gorse, heatherBundle, heatherClump, lantern, lanternPost, leanTo, lerp, makeBurst, makePlace, makeRing, makeTipperWagon, peatPool, pickaxe, railTrack, reeds, rod, shovel, signPost, sleeperPile, smooth, stoneMat, waterMat, wheelbarrow, woodDark, woodPlank, woodPost, wovenHurdleGroup } from './common.js';

const { W, CUT: CUTS } = timing;

export function buildWorks() {
  const { g, B, chars, regChar, regIn } = makePlace();
  const { stephensonSet, gilesSet, surveyorSet, navvyA, navvyB, dirA, dirB, dirC } = charSets();

  // ===========================================================================
  // LOCATION 4 (x = 232..262): Bog Construction — Stephenson, Tipper Pit, Board Meeting
  // ===========================================================================
  bogBase(g, B, 247, 44, { width: 72, mill: true });

  // Shot 5b (x = 232): Stephenson + navvy in strapped wooden bog pattens
  B.box(toonMap(woodTex('#9a7146', 45, 3)), 5.0, 0.1, 1.4, 232.3, 0.05, 0.4, { hull: 0.018 });
  B.box(woodPost(), 0.16, 1.35, 0.16, 232.65, 0.68, -1.15, { hull: 0.014 });
  signPost(B, 232.65, 1.25, -1.15, ['CHAT MOSS', 'WORKS'], null, 0, 0.85);
  pickaxe(B, 232.95, -0.98, -0.32, 0.1);
  shovel(B, 232.38, -0.98, 0.3, -0.1);
  for (let i = 0; i < 3; i++) {
    const hs = wovenHurdleGroup(1.5, 1.0, 0.09);
    hs.rotation.set(Math.PI / 2 - 0.25, 0.1 * i, 0);
    hs.position.set(234.35 + i * 0.12, 0.52, -0.95 - i * 0.14);
    g.add(hs);
  }
  for (let i = 0; i < 3; i++) heatherBundle(B, 230.85 + (i === 2 ? 0.2 : 0), i === 2 ? 0.3 : 0, -0.7 + (i === 2 ? 0 : i * 0.38) - 0.2, 0.1, 400 + i);
  wheelbarrow(B, 230.4, 1.75, 0.7, 0, 0);
  leanTo(B, 229.6, -3.5, 0.3);
  leanTo(B, 235.8, -3.9, -0.3);
  reeds(B, 230.5, 0, 2.7, 6, 401);
  heatherClump(B, 234.4, 0, 1.5, 1.2, 402);
  gorse(B, 235.6, 0.6, 1.0, 403);
  peatPool(B, 233.9, 2.6, 0.9, 0.55, 404);
  canopyTree(g, B, 237.2, 0, -5.2, { h: 4.6, leanX: -0.6, seed: 27, canopyScale: 3.0, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });
  foregroundCanopy(g, 230.4, 3.35, 3.0, { scale: 2.6, seed: 37, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a' });

  const steph5 = regChar(makeCharacter(stephensonSet), 231.95, 0.1, 0.4, 0.15, (t) => {
    const u = smooth((t - W.stephenson1) / 0.6);
    steph5.pose({
      lean: -0.05 * u,
      head: -0.04,
      armR: { x: 0.48 * u + 0.15, y: 1.15, bend: 1 },
      armL: { hang: -0.15, bendHang: 0.2 },
      mouth: 'smile',
    });
  });
  const navvy5 = regChar(makeCharacter(navvyA), 233.35, 0.12, 0.55, -0.12, (t) => {
    navvy5.pose({
      hip: 0.02 * Math.sin(t * 4),
      armR: { hang: 0.2, bendHang: 0.3 },
      armL: { hang: -0.2, bendHang: 0.3 },
      mouth: 'smile',
    });
  });
  // flat wooden patten boards with leather straps under navvy5's boots
  for (const dx of [-0.12, 0.12]) {
    B.box('#c0925b', 0.42, 0.05, 0.24, 233.35 + dx, 0.12, 0.55, { hull: 0.012 });
    for (const sx of [-0.08, 0.08]) B.box('#5a3a22', 0.03, 0.07, 0.25, 233.35 + dx + sx, 0.16, 0.55, { noEdge: true });
  }

  // Shot 6 (x = 245): Tipper wagons dumping loads into the sinking pit
  // two parallel tipping tracks so 'wagon after wagon' never overlap: back track z = 0, front track z = 1.35
  const TZ2 = 1.35;
  for (const tz of [0.0, TZ2]) {
    railTrack(B, 236, 244.6, 0.02, tz, { gauge: 1.0, step: 0.65, ballast: false });
    // timber trestle buffer stop at the pit edge
    B.box(woodDark(), 0.24, 0.24, 1.3, 244.55, 0.32, tz, { hull: 0.016 });
    for (const sz of [-0.5, 0.5]) {
      B.box(woodDark(), 0.16, 0.5, 0.16, 244.6, 0.25, tz + sz, { hull: 0.01 });
      beam(B, woodDark(), 0.1, 0.1, [244.0, 0.02, tz + sz], [244.55, 0.4, tz + sz], { hull: 0.01 });
    }
  }
  peatPool(B, 246.3, 0.0, 2.45, 2.0, 41);
  B.cyl(flat('#241d17'), 1.85, 1.85, 0.022, 246.3, 0.026, 0.0, { noEdge: true, seg: 22 });
  signPost(B, 246.9, 0, -0.95, ['0 INCHES'], 'NO RISE', -0.18, 0.92);
  // graduated yardstick standing in the pit
  for (let i = 0; i < 5; i++) {
    B.box(i % 2 ? '#efe2c0' : '#c23b2e', 0.09, 0.3, 0.05, 247.75, 0.15 + i * 0.3, 0.75, { hull: 0.008 });
    B.box(flat(INK), 0.06, 0.015, 0.055, 247.79, 0.3 + i * 0.3, 0.75, { noEdge: true });
  }
  sleeperPile(B, 240.6, -1.9, 0.08);
  lanternPost(B, 248.9, -1.5, 1.6, -1);
  reeds(B, 241.5, 0, 3.0, 6, 405);
  reeds(B, 248.2, 0, 2.4, 5, 406);
  crate(B, 240.6, 0, 2.9, 0.55, 0.3);
  barrelSet(B, 249.3, 1.0);
  canopyTree(g, B, 250.8, 0, -4.8, { h: 4.4, leanX: -0.5, seed: 29, canopyScale: 2.9, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });

  const wag1 = makeTipperWagon();
  wag1.g.position.set(243.8, 0.18, 0.0);
  g.add(wag1.g);
  const wag2 = makeTipperWagon();
  wag2.g.position.set(241.3, 0.18, TZ2);
  g.add(wag2.g);

  const mkHeap = () => {
    const hg = new THREE.Group();
    const hb = new Batch();
    hb.sph('#5c422a', 0.68, 0, 0.25, 0, { sx: 1.25, sy: 0.75, hull: 0.025, ws: 9, hs: 7 });
    hb.sph('#4a3421', 0.45, 0.32, 0.18, 0.22, { sy: 0.7, hull: 0.02, ws: 8, hs: 6 });
    hb.sph('#6a4e34', 0.42, -0.28, 0.18, -0.18, { sy: 0.7, hull: 0.02, ws: 8, hs: 6 });
    hg.add(hb.build());
    g.add(hg);
    return hg;
  };
  const heap1 = mkHeap();
  heap1.position.set(245.9, -1.2, 0.0);
  const heap2 = mkHeap();
  heap2.position.set(246.2, -1.2, 0.95);
  const pitRing = makeRing(g, 246.0, 0.04, 0.0, 0.35, 0.52);
  const clods1 = makeBurst(g, 7, '#5a422c', 0.06, 63, { spread: 0.35, up: 0.35, life: 0.55 });
  const clods2 = makeBurst(g, 7, '#4b3623', 0.06, 64, { spread: 0.35, up: 0.35, life: 0.55 });
  const splash1 = makeBurst(g, 12, '#2f251c', 0.045, 65, { spread: 1.1, up: 1.0 });
  const splash2 = makeBurst(g, 12, '#2f251c', 0.045, 66, { spread: 1.1, up: 1.0 });

  // navvy watching from the right-hand rim of the pit, pointing as each load vanishes
  const navvy6 = regChar(makeCharacter(navvyB), 246.35, 0, 2.75, -0.2, (t) => {
    const point = Math.max(
      smooth((t - W.tipped - 0.4) / 0.4) * (1 - smooth((t - W.tipped - 1.6) / 0.4)),
      smooth((t - W.sank - 0.1) / 0.4) * (1 - smooth((t - W.sank - 1.3) / 0.4)));
    navvy6.pose({
      lean: 0.06 * point,
      armL: { x: -0.42, y: 0.92 - 0.1 * point, bend: -1 },
      armR: { hang: 0.25, bendHang: 0.2 },
      mouth: t > W.sank ? 'o' : 'smile',
    });
  });

  // Shot 7 (x = 259): Emergency board meeting on the bog
  B.box(toonMap(woodTex('#966e43', 48, 5)), 6.2, 0.12, 2.4, 259.0, 0.06, 0.25, { hull: 0.02 });
  B.box(woodPost(), 0.16, 1.2, 0.16, 258.5, 0.6, -1.45, { hull: 0.014 });
  signPost(B, 258.5, 1.08, -1.45, ['BOARD', 'MEETING'], null, 0, 0.92);
  // surveyor's trestle table with the unrolled cost ledger
  {
    const tx = 256.25, tz = 1.05;
    for (const sx of [-0.55, 0.55]) {
      beam(B, woodDark(), 0.06, 0.06, [tx + sx, 0.12, tz - 0.32], [tx + sx, 0.92, tz + 0.05], { hull: 0.008 });
      beam(B, woodDark(), 0.06, 0.06, [tx + sx, 0.12, tz + 0.32], [tx + sx, 0.92, tz - 0.05], { hull: 0.008 });
    }
    B.box(woodPlank(), 1.5, 0.06, 0.7, tx, 0.95, tz, { hull: 0.012 });
    B.box('#efe2c0', 0.9, 0.012, 0.5, tx - 0.1, 0.99, tz, { ry: 0.08, noEdge: true });
    for (let i = 0; i < 5; i++) B.box(flat('#6a5a4a'), 0.6, 0.004, 0.02, tx - 0.15, 0.997, tz - 0.16 + i * 0.07, { ry: 0.08, noEdge: true });
    B.box(flat('#b6392c'), 0.25, 0.004, 0.025, tx + 0.05, 0.998, tz + 0.2, { ry: 0.08, noEdge: true });
    B.cyl('#efe2c0', 0.04, 0.04, 0.52, tx + 0.45, 1.02, tz, { rx: Math.PI / 2, seg: 10, hull: 0.006 });
    lantern(B, tx - 0.55, 1.22, tz - 0.15, 0.9);
  }
  lanternPost(B, 255.8, -1.25, 1.6, 1);
  lanternPost(B, 262.2, 1.25, 1.5, -1);
  for (let i = 0; i < 3; i++) fascine(B, 255.0, i < 2 ? 0 : 0.24, -0.75 + (i < 2 ? i * 0.26 : 0.13) - 0.3, 0.2, 1.6, 410 + i);
  for (let i = 0; i < 3; i++) {
    const hs = wovenHurdleGroup(1.5, 1.0, 0.09);
    hs.position.set(263.4, 0.06 + i * 0.1, -1.2);
    hs.rotation.y = 0.2 + i * 0.08;
    g.add(hs);
  }
  leanTo(B, 263.2, -3.0, -0.4);
  {
    railTrack(B, 252.6, 257.0, 0.02, -2.7, { gauge: 1.0, step: 0.65, ballast: false });
    const wp = makeTipperWagon();
    wp.g.position.set(254.6, 0.18, -2.7);
    wp.load.visible = false;
    g.add(wp.g);
  }
  crate(B, 261.4, 0, -2.6, 0.6, 0.4);
  crate(B, 262.0, 0, -2.3, 0.45, -0.2, '#b98c58');
  barrelSet(B, 253.6, -0.6);
  reeds(B, 255.8, 0, 2.9, 6, 410);
  reeds(B, 261.8, 0, 2.7, 5, 411);
  heatherClump(B, 262.0, 0, -1.5, 1.3, 412);
  canopyTree(g, B, 253.2, 0, -5.4, { h: 4.6, leanX: 0.6, seed: 30, canopyScale: 3.0, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });
  canopyTree(g, B, 266.0, 0, -5.8, { h: 4.2, leanX: -0.5, seed: 31, canopyScale: 2.8, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });
  foregroundCanopy(g, 257.0, 3.75, 3.7, { scale: 2.6, seed: 39, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a' });

  const dirs7 = [
    [dirA, 257.3, 0.2, 0.18],
    [dirB, 258.25, -0.2, 0.1],
    [dirC, 259.15, 0.25, -0.05],
  ].map(([set, dx, dz, yaw], i) =>
    regChar(makeCharacter(set), dx, 0.12, dz, yaw, (t) => {
      const panic = smooth((t - W.directors) / 0.7);
      const shake = Math.sin(t * 7.5 + i * 1.4) * 0.13 * panic;
      dirs7[i].pose({
        hip: 0.015 * Math.sin(t * 3 + i),
        lean: 0.05 * Math.sin(t * 4 + i) * panic,
        head: shake,
        armR: { hang: 0.35 + 0.55 * panic * (i % 2 ? 1 : -0.4), bendHang: 0.35 },
        armL: { hang: -0.35 - 0.45 * panic, bendHang: -0.25 },
        mouth: panic > 0.3 ? 'open' : 'o',
      });
    })
  );
  const steph7 = regChar(makeCharacter(stephensonSet), 260.45, 0.12, 0.45, -0.2, (t) => {
    const command = smooth((t - W.keepGoing + 0.45) / 0.55);
    steph7.pose({
      lean: -0.06 * command,
      head: -0.04,
      armR: { x: 0.18 + 0.36 * command, y: 0.92 + 0.34 * command, bend: 1 },
      armL: { hang: -0.2, bendHang: 0.25 },
      mouth: command > 0.3 ? 'open' : 'smile',
    });
  });
  const hurdleCarry = wovenHurdleGroup(1.55, 0.85, 0.09);
  hurdleCarry.rotation.x = Math.PI / 2;
  hurdleCarry.position.set(0.15, 1.05, 0.25);
  const navvy7 = regChar(makeCharacter(navvyA), 261.2, 0, -1.65, 0, (t) => {
    const walkU = clamp01((t - CUTS[6]) / (CUTS[7] - CUTS[6]));
    navvy7.g.position.x = 259.6 + walkU * 2.8;
    navvy7.pose({
      hip: -0.03 * Math.abs(Math.sin(t * 6)),
      armL: { hang: -0.6, bendHang: 0.5 },
      armR: { hang: 0.6, bendHang: -0.5 },
      mouth: 'smile',
    });
  });
  navvy7.body.add(hurdleCarry);

  // ===========================================================================
  // LOCATION 5 (x = 320): January 1830 — Completed Line & Rocket (Shot 8)
  // ===========================================================================
  bogBase(g, B, 320, 55, { width: 76, green: true, mill: true });
  for (const sz of [-2.55, 2.55]) {
    B.box(waterMat(), 56, 0.04, 1.0, 320, 0.02, sz, { noEdge: true });
    B.box('#5a6a40', 56, 0.08, 0.12, 320, 0.03, sz - 0.55, { noEdge: true });
    B.box('#5a6a40', 56, 0.08, 0.12, 320, 0.03, sz + 0.55, { noEdge: true });
    for (let x = 300; x < 344; x += 11) {
      B.box(woodPlank(), 0.9, 0.08, 1.3, x + (sz > 0 ? 3 : 0), 0.08, sz, { hull: 0.01 });
    }
  }
  railTrack(B, 294, 348, 0.02, 0.0, { ballast: true, ballastW: 3.1, ballastH: 0.26, kerb: true });
  // dressed sandstone milepost
  B.box(stoneMat(), 0.32, 0.72, 0.22, 316.4, 0.36, 2.0, { hull: 0.014 });
  B.cyl(stoneMat(), 0.16, 0.16, 0.22, 316.4, 0.72, 2.0, { rx: Math.PI / 2, seg: 12, hull: 0.012 });
  B.plane(toonMap(signTex(['24'], { w: 128, h: 128, bg: '#efe2c0', seed: 24, pad: 0.2 })), 0.2, 0.2, 316.4, 0.5, 2.115);
  // stone plinth & sign so £28,000 / JAN 1830 rises cleanly above Rocket
  B.box(stoneMat(), 2.4, 1.85, 1.35, 324.4, 0.92, -2.55, { hull: 0.025 });
  B.box('#c9bfa6', 2.56, 0.14, 1.5, 324.4, 1.9, -2.55, { hull: 0.012 });
  B.box(woodPost(), 0.22, 2.65, 0.22, 324.4, 1.32, -2.35, { hull: 0.018 });
  signPost(B, 324.4, 2.48, -2.35, ['£28,000'], 'JAN 1830', -0.14, 1.05);
  reeds(B, 313.5, 0, 4.7, 5, 501);
  reeds(B, 327.0, 0, 4.4, 6, 502);
  heatherClump(B, 316.0, 0, -3.8, 1.2, 503);
  gorse(B, 311.0, 3.6, 1.1, 504);
  gorse(B, 328.6, -3.9, 1.0, 505);
  canopyTree(g, B, 309.0, 0, -6.8, { h: 4.8, leanX: 0.7, seed: 41, canopyScale: 3.1 });
  canopyTree(g, B, 317.5, 0, -9.0, { h: 4.4, leanX: -0.3, seed: 42, canopyScale: 2.9 });
  canopyTree(g, B, 331.0, 0, -7.2, { h: 4.6, leanX: -0.7, seed: 43, canopyScale: 3.0 });
  foregroundCanopy(g, 312.7, 4.75, 4.9, { scale: 3.0, seed: 45 });
  // bunting line fluttering between two poles on the far bank
  const pennants = [];
  {
    const p0 = [311.6, 2.7, -3.7], p1 = [321.6, 2.7, -3.7];
    for (const p of [p0, p1]) B.cyl(woodPost(), 0.05, 0.06, 2.8, p[0], 1.4, p[2], { seg: 8, hull: 0.01 });
    const n = 16;
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      pts.push([lerp(p0[0], p1[0], u), p0[1] - 0.45 * 4 * u * (1 - u), p0[2]]);
    }
    for (let i = 0; i < 20; i++) rod(B, '#e8dcc0', 0.008, pts[i], pts[i + 1], { noEdge: true, seg: 4 });
    const tri = new THREE.Shape();
    tri.moveTo(-0.13, 0); tri.lineTo(0.13, 0); tri.lineTo(0, -0.32); tri.closePath();
    const triGeo = new THREE.ShapeGeometry(tri);
    const cols = ['#c8463a', '#f2c53d', '#2e6e8e', '#f2e8cf'];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const pm = new THREE.Mesh(triGeo, new THREE.MeshToonMaterial({ color: cols[i % 4], side: THREE.DoubleSide }));
      const ph = new THREE.Mesh(triGeo, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }));
      ph.scale.setScalar(1.12);
      const grp = new THREE.Group();
      grp.add(pm);
      grp.position.set(lerp(p0[0], p1[0], u), p0[1] - 0.45 * 4 * u * (1 - u) - 0.01, p0[2] + 0.01);
      g.add(grp);
      pennants.push(grp);
    }
  }

  const rocket = buildRocket(regIn, { driver: navvyA, fireman: navvyB, passengers: [dirA, dirB, dirC] });
  rocket.g.position.set(309.5, 0.45, 0.0);
  g.add(rocket.g);

  const cheerers = [
    [stephensonSet, 318.0, -2.55, 0.12],
    [dirA, 319.4, -2.75, 0.05],
    [navvyA, 320.8, -2.58, -0.08],
    [surveyorSet, 315.6, -2.7, 0.15],
  ].map(([set, cx, cz, yaw], i) =>
    regChar(makeCharacter(set), cx, 0, cz, yaw, (t) => {
      const cheer = smooth((t - W.rocket + 0.5) / 0.7);
      const wave = Math.sin(t * 10 + i * 1.7) * 0.35 * cheer;
      cheerers[i].pose({
        hip: 0.06 * Math.abs(Math.sin(t * 5 + i)) * cheer,
        armR: { hang: 0.3 + 2.1 * cheer + wave, bendHang: 0.25 },
        armL: { hang: -0.3 - 1.4 * cheer - wave * 0.5, bendHang: -0.25 },
        mouth: cheer > 0.2 ? 'grin' : 'smile',
      });
    })
  );


  g.add(B.build());

  // ---- frame update driven purely by t (seconds)
  function update(t, cameraPos) {

    // Shot 6: tipper wagons dump loads that vanish into the bog
    const tip1 = smooth((t - W.tipped) / 0.65);
    const tip1Back = smooth((t - W.tipped - 1.1) / 0.6);
    wag1.pivot.rotation.z = -0.92 * tip1 * (1 - tip1Back);
    wag1.load.scale.setScalar(Math.max(0.001, 1 - smooth((t - W.tipped - 0.15) / 0.45)));
    const h1Drop = smooth((t - W.tipped - 0.15) / 0.4);
    const h1Sink = smooth((t - W.tipped - 0.55) / 1.45);
    heap1.position.y = h1Drop < 0.01 ? -2.0 : lerp(0.85, 0.05, h1Drop) - 1.25 * h1Sink;
    heap1.scale.setScalar(Math.max(0.001, h1Drop * (1 - 0.85 * h1Sink)));
    clods1.set(W.tipped + 0.2, t, 244.9, 0.95, 0.0);
    splash1.set(W.tipped + 0.52, t, 246.0, 0.05, 0.05);

    const w2Adv = smooth((t - W.wagon + 0.4) / 0.9);
    wag2.g.position.x = lerp(241.3, 243.65, w2Adv);
    const tip2 = smooth((t - W.sank + 0.5) / 0.6);
    const tip2Back = smooth((t - W.sank - 0.6) / 0.6);
    wag2.pivot.rotation.z = -0.92 * tip2 * (1 - tip2Back);
    wag2.load.scale.setScalar(Math.max(0.001, 1 - smooth((t - W.sank + 0.35) / 0.45)));
    const h2Drop = smooth((t - W.sank + 0.35) / 0.4);
    const h2Sink = smooth((t - W.sank - 0.05) / 1.4);
    heap2.position.y = h2Drop < 0.01 ? -2.0 : lerp(0.85, 0.05, h2Drop) - 1.25 * h2Sink;
    heap2.scale.setScalar(Math.max(0.001, h2Drop * (1 - 0.85 * h2Sink)));
    clods2.set(W.sank - 0.3, t, 244.75, 0.95, TZ2);
    splash2.set(W.sank + 0.02, t, 246.2, 0.05, 0.95);

    const rPulse = Math.max(h1Drop * (1 - h1Sink), h2Drop * (1 - h2Sink));
    pitRing.scale.setScalar(0.6 + (1 - rPulse) * 2.2);
    pitRing.material.opacity = clamp01(rPulse * 0.75);

    // Shot 8: Rocket rolls smoothly across Chat Moss
    const rU = clamp01((t - CUTS[7]) / (CUTS[8] - CUTS[7]));
    const rX = lerp(309.5, 336.0, rU);
    rocket.g.position.x = rX;
    rocket.update(t, rX - 309.5);
    pennants.forEach((p, i) => { p.rotation.x = 0.25 + 0.25 * Math.sin(t * 4.2 + i * 0.8); p.rotation.y = 0.15 * Math.sin(t * 3.1 + i); });
    for (const ch of chars) {
      if (ch.fn) ch.fn(t);
      else if (ch.role) poseCrew(ch, t);
      ch.c.face(cameraPos, ch.baseYaw, 0.7, 0.45);
    }
  }

  // Rocket crew & passengers
  function poseCrew(ch, t) {
    const c = ch.c;
    const cheer = smooth((t - W.rocket + 0.6) / 0.7);
    if (ch.role === 'drive') {
      c.pose({ armR: { x: 0.3, y: 1.0, bend: 1 }, armL: { hang: -0.2, bendHang: 0.3 }, head: 0.04 * Math.sin(t * 2), mouth: 'smile' });
    } else if (ch.role === 'stoke') {
      const sw = Math.sin(t * 5);
      c.pose({ lean: 0.05 * sw, armR: { hang: 0.4 + 0.3 * sw, bendHang: 0.6 }, armL: { hang: -0.5 - 0.3 * sw, bendHang: -0.6 }, mouth: 'smile' });
    } else {
      const i = Number(ch.role.slice(4)) || 0;
      const wave = Math.sin(t * 9 + i * 1.3) * 0.3 * cheer;
      c.pose({ armR: { hang: 0.3 + 2.0 * cheer + wave, bendHang: 0.3 }, armL: { hang: -0.25, bendHang: 0.3 }, mouth: cheer > 0.2 ? 'grin' : 'smile' });
    }
  }

  const shots = [
    {
      name: 'place 4 (shots 5b-7): Stephenson starts, fly along the works to the tipping wagons and the pit, on to the board meeting',
      from: 28.73, to: 42.91,
      T: [28.73, 29.90, 30.90, 31.70, 33.44, 34.34, 35.68, 36.90, 37.54, 39.30, 40.12, 42.08, 42.91],
      pos: [[232.0, 1.35, 2.9], [232.9, 1.2, 2.6], [236.5, 2.4, 4.6], [241.8, 2.2, 5.0], [242.8, 1.9, 5.0], [243.7, 1.9, 4.9], [244.6, 1.7, 4.6],
        [250.0, 2.3, 5.2], [255.6, 1.6, 3.9], [257.6, 1.5, 3.1], [258.3, 1.45, 2.9], [259.8, 1.45, 2.8], [260.1, 1.42, 2.5]],
      look: [[232.4, 1.15, 0.4], [233.3, 0.5, 0.55], [240.5, 1.0, 0.6], [244.6, 0.9, 0.3], [244.3, 0.9, 0.9], [245.4, 0.7, 0.5], [246.3, 0.4, 0.3],
        [254.5, 1.3, 0.2], [258.0, 1.35, 0.0], [258.3, 1.3, 0.0], [258.9, 1.3, 0.1], [260.45, 1.3, 0.45], [260.6, 1.3, 0.5]],
      focus: [2.5, 2.3, 5.0, 5.4, 4.4, 4.7, 4.5, 6.5, 4.6, 3.2, 2.9, 2.4, 2.0], K: [6, 6, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6], light: BOG_LIGHT, shadow: 18, fogD: [18, 95],
    },
    {
      name: 'place 5 (shot 8): Rocket sweeps past close, passengers wave, crane up to £28,000',
      from: 42.91, to: 50.65,
      T: [42.91, 45.00, 46.50, 48.00, 49.24, 50.65],
      pos: [[312.5, 1.45, 5.4], [315.0, 1.6, 5.5], [316.5, 1.75, 5.6], [320.5, 2.1, 5.9], [322.8, 2.6, 5.4], [323.6, 2.55, 4.2]],
      look: [[311.5, 1.45, 0.0], [314.5, 1.5, 0.0], [315.5, 1.7, 0.0], [322.5, 2.2, -1.5], [324.4, 3.6, -2.3], [324.4, 3.6, -2.3]],
      focus: [5.4, 5.5, 5.6, 7.6, 8.3, 7.0], K: [8, 8, 8, 8, 8, 8], light: LIGHT.GOLD, shadow: 26, fogD: [26, 140],
    },
  ];
  return { g, update, shots };
}
