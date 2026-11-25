// 015, the street: the tower on four stilts, the church under its corner; later the news-stand at dawn. Built round its own origin (scene.js places it), as before; camera positions are local.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex,
  Batch, boxMesh, building, canopyTree, stoneTex, edgeLines,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import {
  TAU, clamp01, smooth, lerp, pop, V3, show, TM, _tc, once, indexed, basicLabel, paintLabel, makeTag, speckTex, paveTex, towerTex, windowTex, skyTex, clockTex, glowTex, addMat, maskTex, spiralTex, COAST, mapTex, cityMapTex, calendarTex, sheetTex, sketchTex, padTex, shutterTex, wedgeGeo, addTower, sparkA, sparkB, makeSparks, runSparks, officeDesk, pendant, addMask, handItem, people,
} from './props.js';

const { W } = timing;
const DAWN = { key: '#ffdcb0', keyI: 2.1, sky: '#ffeede', gnd: '#b0907a', hemiI: 1.45, fog: '#ffe4cc', dome: '#fff1e4' };

export function buildStreet() {
  const g = new THREE.Group();
  const chars = [], anims = [];
  const regChar = (pl, c, x, y, z, baseYaw = 0, fn = null, holder = null) => {
    c.g.position.set(x, y, z);
    (holder || pl).add(c.g);
    chars.push({ c, baseYaw, fn, parent: pl });
    return c;
  };
  const camV = new THREE.Vector3();
  const { engHappy, engCalm, engWide, engStern, welderA, welderB, pedSets, studentSet, bankerSets, fcWide, fcHappy } = people();

  // =============================================================================
  // 2. THE STREET (x = 100): the tower on stilts, the church under its corner; the news-stand at dawn
  // =============================================================================
  const ST = g; ST.name = 'street';
  const banner = new THREE.Group(), poles = new THREE.Group(), churchSign = makeTag(["ST PETER'S CHURCH"], 3.9, 0.74, { bg: '#f3e6c2', paint: true, k: 1.6 });
  const strikeSign = makeTag(['ON STRIKE'], 1.75, 0.56, { bg: '#fff6e6', fg: '#c8321f', paint: true });
  const tag1995 = makeTag(['1995'], 2.9, 1.3, { bg: '#f5be32', k: 2 });
  const KX = 7.0, KZ = 13.0;
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 320), toonMap(speckTex('#6f7482', 2, [60, 46])));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    ST.add(ground);
    const G = new Batch();
    G.box(toonMap(paveTex('#d6cfbf', [22, 20])), 62, 0.12, 54, 0, 0.06, 0, { noEdge: true });
    for (let x = -70; x <= 70; x += 8) G.box(flat('#f3ecd8'), 3.4, 0.02, 0.26, x, 0.02, 36, { noEdge: true });
    addTower(G, TM(0, 0.12, 0), { hull: 0.1, n: 30 });
    G.box(flat('#2b3f5c'), 3.8, 3.0, 0.1, 0, 1.62, 2.8, { noEdge: true }); // lobby doors in the core
    for (const dx of [-1.25, 0, 1.25]) G.box('#dfe4ea', 0.1, 3.0, 0.14, dx, 1.62, 2.82, { noEdge: true });
    // the church under the front-left corner
    const CXc = -6.6, CZc = 6.4, stone = toonMap(stoneTex('#c4b59c', 4, [3, 2]));
    G.box(stone, 6.4, 4.6, 8.0, CXc, 2.42, CZc, { hull: 0.06 });
    {
      const s = new THREE.Shape(); s.moveTo(-3.6, 0); s.lineTo(3.6, 0); s.lineTo(0, 3.1); s.closePath();
      const rg = new THREE.ExtrudeGeometry(s, { depth: 8.5, bevelEnabled: false }); rg.translate(0, 0, -4.25);
      const Mr = TM(CXc, 4.72, CZc);
      G.edge(rg, Mr, 20);
      G.add(indexed(rg), toon('#8a4a3c'), Mr);
      const fg = new THREE.ShapeGeometry(s);
      G.add(fg, stone, TM(CXc, 4.72, CZc + 4.01));
    }
    G.box(toonMap(woodTex('#6a4a34', 12, 2)), 1.4, 2.3, 0.12, CXc, 1.27, CZc + 4.02, { hull: 0.02 });
    G.add(new THREE.CircleGeometry(0.7, 20, 0, Math.PI), toonMap(woodTex('#6a4a34', 12, 2)), TM(CXc, 2.42, CZc + 4.09));
    G.add(new THREE.CircleGeometry(0.62, 20), flat('#3f6fb4'), TM(CXc, 6.05, CZc + 4.04));
    G.add(new THREE.TorusGeometry(0.62, 0.07, 6, 22), toon('#f5be32'), TM(CXc, 6.05, CZc + 4.05));
    G.box('#f5be32', 0.14, 1.3, 0.14, CXc, 8.45, CZc + 3.8, { hull: 0.02 });
    G.box('#f5be32', 0.7, 0.14, 0.14, CXc, 8.65, CZc + 3.8, { hull: 0.02 });
    for (const dz of [-2.4, 0, 2.4]) G.box(flat('#3f6fb4'), 0.06, 2.0, 0.7, CXc - 3.22, 2.7, CZc + dz, { noEdge: true });
    for (const dx of [-2.3, 2.3]) G.box(flat('#3f6fb4'), 0.7, 2.0, 0.06, CXc + dx, 2.4, CZc + 4.02, { noEdge: true });
    G.box(stone, 2.4, 0.2, 0.9, CXc, 0.22, CZc + 4.5, { hull: 0.02 });
    // banner poles
    { const pb = new Batch(); for (const x of [-0.3, 3.5]) pb.cyl('#39445c', 0.06, 0.08, 4.4, x, 2.3, 10.0, { seg: 8, hull: 0.015 }); poles.add(pb.build()); ST.add(poles); }
    // the news-stand
    G.box('#2f7a66', 2.6, 2.4, 1.6, KX, 1.32, KZ, { hull: 0.04 });
    G.box('#245c4e', 3.1, 0.16, 2.1, KX, 2.6, KZ, { hull: 0.03 });
    G.box(toonMap(shutterTex()), 2.2, 1.3, 0.06, KX, 1.45, KZ + 0.82, { hull: 0.015 });
    G.box('#245c4e', 2.4, 0.07, 0.34, KX, 0.76, KZ + 0.95, { hull: 0.012 });
    G.box(flat(INK), 2.28, 0.34, 0.04, KX, 2.3, KZ + 0.81, { noEdge: true });
    G.plane(paintLabel(['NEWSPAPERS'], { w: 900, h: 130, bg: '#f3e6c2', pad: 0.1 }), 2.2, 0.28, KX, 2.3, KZ + 0.84);
    for (const y of [0.55, 1.0, 1.45]) G.box('#8a8f92', 0.9, 0.04, 0.3, KX + 2.0, y, KZ + 0.5, { noEdge: true }); // empty paper rack
    for (const dx of [-0.45, 0.45]) G.box('#8a8f92', 0.04, 1.6, 0.04, KX + 2.0 + dx, 0.9, KZ + 0.5, { noEdge: true });
    // a taxi, street lights
    {
      const tx = 17, tz = 31;
      G.box('#f5be32', 4.4, 0.75, 1.8, tx, 0.72, tz, { hull: 0.04 });
      G.box('#f5be32', 2.3, 0.62, 1.66, tx - 0.2, 1.38, tz, { hull: 0.04 });
      G.box(flat('#3d5f86'), 2.1, 0.44, 1.7, tx - 0.2, 1.38, tz, { noEdge: true });
      G.box('#2b2a30', 0.5, 0.16, 0.3, tx - 0.2, 1.78, tz, { noEdge: true });
      for (const dx of [-1.4, 1.4]) for (const dz of [-0.9, 0.9]) G.cyl('#2b2a30', 0.36, 0.36, 0.24, tx + dx, 0.36, tz + dz, { rx: Math.PI / 2, seg: 14, hull: 0.02, noEdge: true });
    }
    for (const [x, z] of [[14, 24], [-22, 24], [24, -6]]) {
      G.cyl('#55606a', 0.09, 0.13, 7, x, 3.5, z, { seg: 8, hull: 0.02 });
      G.box('#55606a', 1.6, 0.1, 0.16, x - 0.7, 7.0, z, { hull: 0.015 });
      G.box(flat('#fff0b8'), 0.6, 0.08, 0.26, x - 1.3, 6.92, z, { noEdge: true });
    }
    // the city round it
    let sd = 1;
    for (const [x, z, w, d, h, col] of [
      [-30, -38, 14, 14, 46, '#9fb4cc'], [-12, -44, 16, 14, 72, '#d2bf9c'], [8, -40, 13, 13, 54, '#8a9cc0'], [27, -42, 15, 14, 64, '#c4957a'],
      [46, -32, 14, 14, 42, '#a8bcd0'], [-50, -28, 14, 16, 52, '#c2b094'], [50, 6, 14, 18, 38, '#98accc'], [-52, 4, 14, 18, 34, '#c8a898'],
      [66, -14, 16, 16, 58, '#b4a0c0'], [-70, -12, 16, 16, 50, '#9cc0b8'], [-30, -70, 20, 16, 84, '#a8b4d0'], [20, -74, 20, 16, 90, '#d0b8a0'],
    ]) G.box(toonMap(windowTex(col, sd++, [w / 5, h / 5])), w, h, d, x, h / 2, z, { hull: 0.12, noEdge: true });
    canopyTree(ST, G, 13, 0.12, 15, { h: 4.6, seed: 5, canopyScale: 3.4, leanX: 0.4 });
    canopyTree(ST, G, 21, 0.12, 4, { h: 5.0, seed: 6, canopyScale: 3.6, leanX: -0.3 });
    canopyTree(ST, G, -22, 0.12, -4, { h: 5.0, seed: 8, canopyScale: 3.6, leanX: 0.3 });
    ST.add(G.build());
    for (const [x, z, ry, seed, brick] of [[-36, 8, Math.PI / 2, 3, '#a9573f'], [36, 16, -Math.PI / 2, 5, '#b9744f'], [-36, 24, Math.PI / 2, 7, '#8f5a4a']]) {
      const b = building({ W: 11, D: 10, floors: 5, seed, brick, awning: true });
      b.position.set(x, 0, z); b.rotation.y = ry;
      ST.add(b);
    }
    // banner NEW YORK 1978 (hangs from its top edge so it can unroll)
    const bb = new Batch();
    bb.box(flat(INK), 3.72, 0.94, 0.03, 0, -0.45, 0, { noEdge: true });
    bb.plane(paintLabel(['NEW YORK 1978'], { w: 1000, h: 240, bg: '#b5452f', fg: '#fff6e6' }), 3.6, 0.84, 0, -0.45, 0.025);
    banner.add(bb.build({ cast: false }));
    banner.position.set(1.6, 4.3, 10.0);
    ST.add(banner);
    churchSign.position.set(CXc, 4.05, CZc + 4.12);
    ST.add(churchSign);
    strikeSign.position.set(KX, 1.62, KZ + 0.9); strikeSign.rotation.z = -0.05;
    ST.add(strikeSign);
    tag1995.position.set(0, 3.9, 8.08);
    ST.add(tag1995);
  }
  // shot 2: two people under the banner, one walking by; a churchgoer at the door
  const ped1 = regChar(ST, makeCharacter(pedSets[0]), 0.8, 0.12, 11.0, 0, (t) => {
    ped1.pose({ hip: 0.008 * Math.sin(t * 2.4), head: -0.12, lean: -0.03, armR: { x: 0.3, y: 1.72 + 0.02 * Math.sin(t * 4), bend: 1 }, armL: { hang: -0.1 }, mouth: 'o', blink: false });
  });
  const ped2 = regChar(ST, makeCharacter(pedSets[1]), 2.3, 0.12, 10.8, 0, (t) => {
    ped2.pose({ hip: 0.008 * Math.sin(t * 2.1 + 1), head: 0.1, armL: { x: -0.32, y: 1.3, bend: -1 }, armR: { hang: 0.12 }, mouth: 'grin', blink: Math.abs((t % 2.7) - 1.1) < 0.07 });
  });
  const ped3 = regChar(ST, makeCharacter(pedSets[2]), -8.6, 0.12, 11.6, 0, (t) => {
    ped3.pose({ hip: 0.008 * Math.sin(t * 2.2), head: 0.12, armR: { x: 0.34, y: 1.5, bend: 1 }, armL: { hang: -0.12 }, mouth: 'smile', blink: Math.abs((t % 3.1) - 1.3) < 0.07 });
  });
  // shot 12b: office workers walk in under the tower
  const workers = [[7.5, 9.6, 2, 1.35], [8.6, 10.5, 3, 1.3], [14.5, 9.9, 4, 1.3], [17.0, 10.8, 5, 1.2]].map(([x0, z, si, sp]) => {
    const c = regChar(ST, makeCharacter(pedSets[si]), x0, 0.12, z, -0.5, (t) => {
      const x = x0 - sp * (t - 60.3);
      c.g.position.x = x;
      c.pose({ ...walkPose(-x), mouth: 'smile', blink: false });
    });
    return c;
  });
  anims.push((t) => {
    const late = t > 40;
    banner.visible = poles.visible = !late;
    banner.scale.set(1, lerp(0.04, 1, smooth((t - W.y1978 + 0.25) / 0.35)), 1);
    ped1.g.visible = ped2.g.visible = ped3.g.visible = !late;
    for (const w of workers) w.g.visible = late;
    show(churchSign, t, W.church - 0.05);
    strikeSign.visible = late;
    strikeSign.rotation.z = -0.05 + 0.02 * Math.sin(t * 1.7);
    show(tag1995, t, W.y1995 - 0.02, 0.3);
    if (!late) tag1995.visible = false;
  });

  // ---- the camera (positions local to this place)
  const shots = [

    {
      name: 'place 2 (shots 2-3): people under the banner, up the stilt, out to the whole tower, round to the hanging corner, in to the church',
      from: 7.00, to: 18.04,
      T: [7.00, 8.60, 10.40, 12.60, 14.60, 16.20, 18.04],
      pos: [[2.8, 1.5, 14.6], [3.4, 2.2, 15.8], [6.0, 6.0, 25.0], [8.0, 14.0, 46.0], [-9.0, 7.0, 35.0], [-15.0, 4.6, 25.0], [-11.0, 3.4, 20.5]],
      look: [[1.6, 2.7, 10.0], [1.2, 4.6, 8.5], [0.5, 12.0, 6.0], [0.0, 30.0, 0.0], [-3.0, 13.0, 3.0], [-6.5, 7.2, 8.0], [-6.4, 4.7, 10.0]],
      focus: [4.6, 7.5, 20.0, 50.0, 34.0, 19.0, 11.0], K: [7, 7, 8, 8, 8, 8, 7], light: LIGHT.DAY, shadow: 44, fogD: [70, 330],
    },

    {
      name: 'place 7 (shot 12b): the shut news-stand ON STRIKE, along the pavement with the office workers, in to the stilt and 1995',
      from: 60.32, to: 66.30,
      T: [60.32, 61.90, 63.40, 64.60, 66.30],
      pos: [[7.7, 1.7, 17.8], [6.5, 1.7, 18.0], [4.6, 1.7, 13.6], [1.8, 1.9, 14.4], [0.8, 1.9, 14.2]],
      look: [[7.0, 1.65, 13.0], [6.7, 1.7, 13.0], [3.2, 1.9, 9.5], [0.2, 3.2, 8.0], [0.0, 3.5, 8.0]],
      focus: [4.2, 4.4, 4.0, 6.5, 6.2], K: [7, 7, 7, 7, 7], light: DAWN, shadow: 40, fogD: [70, 330],
    },
  ];

  function update(t, camPos) {
    camV.copy(camPos);
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn } of chars) {
      if (fn) fn(t);
      if (c.g.visible) c.face(camV, baseYaw);
    }
  }
  return { g, update, shots };
}
