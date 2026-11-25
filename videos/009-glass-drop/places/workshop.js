// 009, place: a glass workshop (x = 100): furnace, rod, cold-water tank. Built in world coordinates (origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, woodTex, signTex, hullMat, plasterTex, brickTex,
  Batch, boxMesh, stoneTex, ironTex,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import {
  W, TAU, clamp01, smooth, lerp, pop, V3, TM, label, makePuffs, makeBurst, PROFILE, HEAD_C, TAIL_TOP, TIP_FROM, dropLathe, GLASS, makeDrop, dropShape, floorTex, boardTex,
  makePlace,
} from './layout.js';

const FORGE = { key: '#ffc98a', keyI: 1.8, sky: '#8fa4cf', gnd: '#3a3048', hemiI: 1.3, fog: '#2a2a44', dome: '#4a5a86' };

export function buildWorkshop() {
  const makerSet = makeSet({ skin: '#f0d0ae', hair: '#5a3c28', jacket: '#8a6a48', tie: '#8a6a48', hat: 'cap', hatColor: '#5a4636', eye: 'calm', look: 0.7, seed: 31 });
  // =============================================================================
  // THE GLASS WORKSHOP (x = 100)
  // =============================================================================
  const { p: WS, regChar, anims, update } = makePlace('workshop');
  const TXc = 100.3, TANK_TOP = 1.3;
  {
    const B = new Batch();
    const brick = toonMap(brickTex('#9a5a44', 4)), wood = toonMap(woodTex('#7a5234', 4, 3)), stone = toonMap(stoneTex('#8a8478', 3, [4, 4]));
    B.box(stone, 16, 0.2, 12, 100, -0.1, 0, { noEdge: true });
    B.box(toonMap(plasterTex('#6a5a58', 7)), 16, 7, 0.3, 100, 3.5, -3.2, { noEdge: true });
    B.box(toonMap(plasterTex('#6a5a58', 7)), 0.3, 7, 12, 94.5, 3.5, 0, { noEdge: true });
    B.box(toonMap(plasterTex('#6a5a58', 7)), 0.3, 7, 12, 105.5, 3.5, 0, { noEdge: true });
    // furnace: brick block with a glowing arched mouth and a chimney
    B.box(brick, 2.4, 2.6, 2.0, 97.6, 1.3, -1.6, { hull: 0.03 });
    B.box(brick, 1.0, 3.4, 1.0, 97.6, 4.3, -2.0, { hull: 0.03 });
    B.plane(flat('#2b1a16'), 1.1, 0.9, 97.6, 1.25, -0.58);
    B.add(new THREE.CircleGeometry(0.55, 16, 0, Math.PI), flat('#2b1a16'), TM(97.6, 1.7, -0.58));
    B.plane(flat('#ff9d2e'), 0.9, 0.7, 97.6, 1.2, -0.57);
    B.add(new THREE.CircleGeometry(0.45, 16, 0, Math.PI), flat('#ffc24a'), TM(97.6, 1.55, -0.565));
    // bench with the glass-fronted tank of cold water
    B.box(wood, 1.7, 0.1, 0.9, TXc, 0.5, 0, { hull: 0.02 });
    for (const [dx, dz] of [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]]) B.box(wood, 0.1, 0.5, 0.1, TXc + dx, 0.25, dz, { noEdge: true });
    const iron = toonMap(ironTex('#55606a', 4));
    for (const dx of [-0.5, 0.5]) for (const dz of [-0.3, 0.3]) B.box(iron, 0.05, 0.86, 0.05, TXc + dx, 0.98, dz, { noEdge: true });
    for (const dz of [-0.3, 0.3]) { B.box(iron, 1.05, 0.05, 0.05, TXc, 1.4, dz, { noEdge: true }); B.box(iron, 1.05, 0.05, 0.05, TXc, 0.57, dz, { noEdge: true }); }
    B.plane(flat('#7fc6e6'), 0.96, 0.74, TXc, 0.93, -0.28);
    B.box(flat(INK), 0.86, 0.26, 0.03, TXc, 0.3, 0.47, { noEdge: true });
    B.plane(label(['COLD WATER'], { w: 800, h: 220, bg: '#cfeff7' }), 0.8, 0.2, TXc, 0.3, 0.49);
    // shelves of glassware, tools
    B.box(wood, 2.6, 0.08, 0.4, 102.8, 2.2, -2.9, { hull: 0.015 });
    B.box(wood, 2.6, 0.08, 0.4, 102.8, 3.1, -2.9, { hull: 0.015 });
    const r = rng(8);
    for (let i = 0; i < 9; i++) { const c = ['#a8dcec', '#9fd9b4', '#f2c46a', '#e8a0a8'][i % 4], y = i < 5 ? 2.24 : 3.14, x = 101.8 + (i % 5) * 0.5; B.cyl(c, 0.05 + r() * 0.03, 0.12, 0.3 + r() * 0.15, x, y + 0.18, -2.9, { seg: 10, hull: 0.01, noEdge: true }); }
    B.cyl(wood, 0.3, 0.26, 0.5, 103.6, 0.25, 0.9, { seg: 12, hull: 0.02 });
    WS.add(B.build());
    const water = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.72, 0.56), new THREE.MeshBasicMaterial({ color: '#4fb4e0', transparent: true, opacity: 0.38, depthWrite: false }));
    water.position.set(TXc, 0.94, 0);
    WS.add(water);
    const glow = new THREE.PointLight('#ff9d2e', 14, 7);
    glow.position.set(98.2, 1.5, 0.6);
    WS.add(glow);
  }
  // rod with a glowing gather, the falling drop, splash and steam
  const ROD_TIP = V3(TXc, 2.25, 0);
  {
    const b = new Batch();
    b.cyl(toonMap(ironTex('#55606a', 4)), 0.022, 0.022, 1.7, TXc - 0.82, 2.37, 0, { rz: -Math.PI / 2 - 0.14, seg: 8, hull: 0.01, noEdge: true });
    WS.add(b.build());
  }
  const gather = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 9), flat('#ff9d2e'));
  WS.add(gather);
  const hot = new THREE.MeshBasicMaterial({ color: '#ffb347' }), shellMat = new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 1 });
  const fall = makeDrop(0.13, { mat: shellMat });
  fall.g.children[0].children[2].visible = false;
  WS.add(fall.g);
  const core = new THREE.Mesh(dropLathe(0.8, 4.6, 0, 0.6), hot);
  core.scale.setScalar(0.13);
  WS.add(core);
  const splash = makeBurst(WS, 16, '#bfe6ff', 0.025, 61, { spread: 0.9, up: 1.2, life: 0.6 });
  const steam = makePuffs(WS, 8, '#f4f8fb', 0.13, false, true);
  const maker = regChar(WS, makeCharacter(makerSet), TXc - 1.55, 0, -0.15, 0.25, (t) => {
    const tw = 0.03 * Math.sin(t * 5);
    maker.pose({ hip: 0.008 * Math.sin(t * 2.1), lean: 0.05, head: 0.12, armR: { x: 0.5, y: 1.72 + tw, bend: 1 }, armL: { x: 0.12, y: 1.6 - tw, bend: 1 }, mouth: 'smile', blink: Math.abs((t % 3.1) - 1.6) < 0.07 });
  });
  maker.g.scale.setScalar(1.3);
  const cHot = new THREE.Color('#ffb347'), cCold = new THREE.Color('#dff6fb'), cRed = new THREE.Color('#ff7a2e');
  anims.push((t) => {
    const t0 = W.dripping + 0.2, tw = W.water - 0.02;
    const form = smooth((t - 37.0) / (t0 - 37.0));
    gather.position.copy(ROD_TIP).add(V3(0, -0.04 * form, 0));
    gather.scale.set(1 - 0.25 * smooth((t - t0) / 0.3), 1 + 0.5 * form * (1 - smooth((t - t0) / 0.3)), 1);
    const u = clamp01((t - t0) / (tw - t0));
    const sink = smooth((t - tw) / 1.6);
    const y = t < tw ? lerp(ROD_TIP.y - 0.2, TANK_TOP, u * u) : lerp(TANK_TOP, 0.86, sink);
    fall.g.visible = core.visible = t > t0;
    fall.g.position.set(TXc, y, 0.02 + 0.0);
    core.position.set(TXc, y, 0.02);
    fall.g.scale.setScalar(0.13 * (t < tw ? 0.75 + 0.25 * u : 1));
    const fz = smooth((t - W.freezes + 0.1) / 0.7);
    shellMat.color.copy(cHot).lerp(cCold, fz);
    shellMat.opacity = 1 - 0.5 * fz;
    hot.color.copy(cHot).lerp(cRed, fz * 0.6);
    core.scale.setScalar(0.13 * (1 + 0.04 * Math.sin(t * 9)));
    splash(tw, t, TXc, TANK_TOP + 0.08, 0.05);
    steam.forEach((p, i) => {
      const dt = t - tw - i * 0.16, vis = dt > 0 && dt < 1.7;
      p.visible = vis;
      if (!vis) return;
      p.position.set(TXc + Math.sin(i * 2.1) * 0.22 + 0.08 * Math.sin(dt * 3 + i), TANK_TOP + 0.15 + dt * 0.75, 0.1 * Math.cos(i * 1.7));
      p.scale.setScalar((0.5 + dt * 1.1) * (1 - smooth((dt - 0.9) / 0.8)) + 0.001);
    });
  });
  const shots = [
    {
      name: 'place 4 (shot 8): the glassmaker lets a molten drop fall into the cold-water tank; push in as its skin sets',
      from: 36.25, to: 42.50,
      T: [36.25, 38.40, 40.30, 42.50],
      pos: [[100.9, 2.0, 3.9], [100.4, 2.0, 3.1], [100.5, 1.55, 2.3], [100.4, 1.2, 1.6]],
      look: [[99.8, 1.7, 0.0], [100.1, 1.9, 0.0], [100.3, 1.35, 0.0], [100.3, 0.9, 0.0]],
      focus: [4.0, 3.1, 2.3, 1.6], K: [6, 6, 6, 6], light: FORGE, shadow: 12, fogD: [20, 70],
    },
  ];
  return { g: WS, update, shots };
}
