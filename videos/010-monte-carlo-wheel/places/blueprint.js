// 010, the blueprint cutaway of a roulette wheel and the bar chart (x = 300); the rebuilt wheel on a workbench (x = 309).
import * as THREE from 'three';
import { INK, rng, toon, toonMap, flat, woodTex, Batch, boxMesh } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import {
  GOLD, GOLDL, TAU, clamp01, gridTex, label, lerp, makeWheel, people, pop, setBall, show, smooth, tagMesh,
  placeKit,
} from './common.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';

const { W } = timing;

export function buildBlueprint() {
  const { g: BP, regChar, anims, update } = placeKit('blueprint');
  const { workSet } = people();
  const BX = 300;
  const big = makeWheel({ k: 0.3 });
  const bigTilt = new THREE.Group();
  const bars = [];
  let spindlePin = null, bubble = null, tTilt = null, tWorn = null, tOne = null, tMany = null, wornRing = null, sameArc = null, tNot = null;
  {
    const B = new Batch();
    B.box(toon('#1b3350'), 60, 0.2, 30, BX + 5, -0.1, 4, { noEdge: true });
    B.box(toonMap(gridTex()), 60, 16, 0.3, BX + 5, 8, -1.6, { noEdge: true });
    // easel for the big wheel
    const wood = toonMap(woodTex('#8a6440', 6, 1));
    for (const dx of [-1.3, 1.3]) B.box(wood, 0.14, 2.4, 0.14, BX + dx, 1.1, -0.6, { rx: -0.25, hull: 0.02 });
    B.box(wood, 3.2, 0.14, 0.4, BX, 0.95, 0.2, { hull: 0.02 });
    // chart board above
    B.box(flat(INK), 4.3, 2.9, 0.06, BX, 6.35, -1.2, { noEdge: true });
    B.box(toon('#fbf6e6'), 4.2, 2.8, 0.08, BX, 6.35, -1.18, { noEdge: true });
    B.box(flat(INK), 3.8, 0.05, 0.1, BX, 5.3, -1.12, { noEdge: true });
    B.plane(label(['HOW OFTEN EACH NUMBER WINS'], { w: 1100, h: 150, bg: '#fbf6e6', border: false }), 3.6, 0.3, BX, 7.5, -1.13);
    // level tube
    B.box(wood, 1.7, 0.1, 0.3, BX, 0.52, 1.05, { hull: 0.015 });
    B.cyl('#bfe9c8', 0.11, 0.11, 1.4, BX, 0.7, 1.05, { rz: Math.PI / 2, seg: 12, hull: 0.014 });
    for (const dx of [-0.15, 0.15]) B.box(flat(INK), 0.02, 0.24, 0.24, BX + dx, 0.7, 1.05, { noEdge: true });
    // workbench for the rebuilt wheel
    const WX = BX + 9;
    B.box(wood, 2.8, 0.12, 1.3, WX, 0.9, 0, { hull: 0.02 });
    for (const dx of [-1.25, 1.25]) for (const dz of [-0.5, 0.5]) B.box(wood, 0.12, 0.9, 0.12, WX + dx, 0.45, dz, { hull: 0.012 });
    B.box(wood, 2.4, 0.06, 0.2, WX, 0.35, 0.5, { noEdge: true });
    for (const [dx, c] of [[-1.0, '#8a8f92'], [-0.8, '#d8312a'], [1.05, '#8a8f92']]) B.box(c, 0.06, 0.03, 0.34, WX + dx, 0.98, 0.35, { ry: dx, noEdge: true });
    B.box(flat(INK), 3.1, 0.78, 0.06, WX, 3.15, -1.2, { noEdge: true });
    B.plane(label(['NEW ORDER', 'EVERY NIGHT'], { w: 1000, h: 250, bg: GOLDL }), 3.0, 0.7, WX, 3.15, -1.16);
    BP.add(B.build({ cast: false }));
    // the big wheel, tilted to face the camera; its rotor leans on a bent spindle
    big.g.scale.setScalar(4.2);
    bigTilt.add(big.g);
    bigTilt.position.set(BX, 2.75, 0);
    bigTilt.rotation.x = 1.02;
    BP.add(bigTilt);
    spindlePin = new THREE.Group();
    const pb = new Batch();
    pb.cyl(GOLD, 0.012, 0.012, 0.34, 0, 0.17, 0, { seg: 8, hull: 0.004, noEdge: true });
    pb.sph('#e8392c', 0.022, 0, 0.35, 0);
    spindlePin.add(pb.build({ cast: false }));
    spindlePin.position.y = 0.2;
    big.g.add(spindlePin);
    const trueAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.42, 6), flat('#fff6e6'));
    trueAxis.position.y = 0.4;
    big.g.add(trueAxis);
    wornRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 6, 20), flat(GOLDL));
    wornRing.rotation.x = Math.PI / 2;
    wornRing.position.set(0.285 * Math.cos(2.2), 0.14, 0.285 * Math.sin(2.2));
    big.g.add(wornRing);
    sameArc = new THREE.Mesh(new THREE.RingGeometry(0.335, 0.355, 24, 1, -2.55, 0.7), new THREE.MeshBasicMaterial({ color: GOLDL, side: THREE.DoubleSide }));
    sameArc.rotation.x = -Math.PI / 2;
    sameArc.position.y = 0.132;
    big.g.add(sameArc);
    bubble = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), flat('#fffdf4'));
    bubble.position.set(BX, 0.72, 1.12);
    BP.add(bubble);
    tTilt = tagMesh(BP, ['TILTED SPINDLE'], 1.7, 0.36, BX - 1.2, 4.75, 0.9);
    tWorn = tagMesh(BP, ['WORN POCKET'], 1.5, 0.36, BX + 1.3, 1.5, 1.2);
    tNot = tagMesh(BP, ['NOT LEVEL'], 1.0, 0.28, BX - 1.35, 0.72, 1.2, { bg: '#e8392c', fg: '#fff6e6' });
    tOne = tagMesh(BP, ['1 SPIN'], 1.3, 0.38, BX - 1.2, 5.0, -1.0, { bg: '#fbf6e6' });
    tMany = tagMesh(BP, ['THOUSANDS OF SPINS'], 2.3, 0.38, BX + 0.75, 5.0, -1.0);
    const r = rng(8);
    for (let i = 0; i < 13; i++) {
      const hot = i === 3 || i === 7 || i === 10;
      const m = boxMesh(toon(hot ? GOLDL : '#3f8fb4'), 0.2, 1, 0.12, 0.012);
      m.position.set(BX - 1.8 + i * 0.3, 5.35, -1.05);
      BP.add(m);
      bars.push({ m, h: hot ? 1.75 + r() * 0.2 : 0.55 + r() * 0.3, hot });
    }
  }
  anims.push((t) => {
    const lean = 0.09;
    big.rotor.rotation.set(lean * 0.6, -t * 1.5, lean, 'XZY');
    spindlePin.rotation.z = -0.3 * smooth((t - W.tilted + 0.3) / 0.4);
    const cyc = ((t - 43.0) * 0.62) % 1, k = Math.floor((t - 43.0) * 0.62), fast = Math.min(1, cyc / 0.7);
    const settle = 2.2 + 0.22 * Math.sin(k * 5);
    setBall(big, settle + (1 - fast) * (1 - fast) * 20, lerp(0.385, 0.285, smooth((fast - 0.55) / 0.45)), lerp(0.15, 0.136, smooth((fast - 0.55) / 0.45)));
    bubble.position.x = BX + 0.42 + 0.03 * Math.sin(t * 3);
    show(tTilt, t, W.tilted); show(tWorn, t, W.worn); show(tNot, t, W.tilted + 0.5);
    { const u = pop((t - W.worn) / 0.25); wornRing.visible = u > 0.01; wornRing.scale.setScalar(u * (1 + 0.1 * Math.sin(t * 8))); }
    sameArc.visible = t > W.sameWay;
    show(tOne, t, W.oneSpin); show(tMany, t, W.thousands);
    const many = smooth((t - W.thousands) / 0.9);
    bars.forEach((b, i) => {
      const one = i === 5 ? pop((t - W.oneSpin) / 0.25) * 0.12 : 0;
      const h = Math.max(0.012, one * (1 - many) + b.h * many * (0.92 + 0.08 * Math.sin(t * 6 + i)));
      b.m.scale.y = h; b.m.position.y = 5.33 + h / 2;
    });
  });
  // the rebuilt wheel: numbered pocket tiles lift out and go back in a new order on "rearranged"
  const WX = BX + 9;
  const reb = makeWheel({ k: 0.45 });
  reb.g.scale.setScalar(2.4);
  const rebTilt = new THREE.Group();
  rebTilt.add(reb.g);
  rebTilt.position.set(WX, 1.2, 0.05);
  rebTilt.rotation.x = 0.85;
  BP.add(rebTilt);
  const TILE_N = 8, perm = [3, 6, 0, 5, 1, 7, 2, 4];
  const tiles = [];
  for (let i = 0; i < TILE_N; i++) {
    const h = new THREE.Group(), b = new Batch();
    const red = i % 2 === 0;
    b.box(GOLD, 0.11, 0.02, 0.085, 0, 0, 0, { hull: 0.006 });
    b.plane(label([String([7, 28, 12, 35, 3, 26, 19, 4][i])], { w: 220, h: 170, bg: red ? '#d8312a' : '#2b232c', fg: '#fff6e6', border: false, pad: 0.08 }), 0.095, 0.072, 0, 0.012, 0, { rx: -Math.PI / 2 });
    h.add(b.build({ cast: false }));
    reb.g.add(h);
    tiles.push(h);
  }
  const workman = regChar(BP, makeCharacter(workSet), WX - 1.3, 0, 0.55, 0.25, (t) => {
    const busy = t > W.rebuilt - 0.2 ? Math.sin(t * 9) * 0.05 : 0;
    workman.pose({ hip: 0.008 * Math.sin(t * 2.2), lean: -0.06, head: -0.1, armL: { x: -0.2, y: 1.0, bend: -1 }, armR: { x: 0.5 + busy, y: 1.35 + busy, bend: 1 }, mouth: 'smile', blink: Math.abs((t % 2.8) - 1.2) < 0.07 });
  });
  anims.push((t) => {
    reb.rotor.rotation.y = 0;
    setBall(reb, 1.0, 0.385);
    const u = clamp01((t - W.rearranged + 0.15) / 1.5), lift = Math.sin(Math.PI * u), mv = smooth((u - 0.2) / 0.6);
    tiles.forEach((h, i) => {
      const a0 = (i / TILE_N) * TAU + 0.3, a1 = (perm[i] / TILE_N) * TAU + 0.3;
      let d = a1 - a0; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
      const a = a0 + d * mv, r = 0.27;
      h.position.set(r * Math.cos(a), 0.15 + 0.2 * lift * (0.7 + 0.3 * Math.sin(i * 2.1)), r * Math.sin(a));
      h.rotation.y = -a + Math.PI / 2;
    });
  });

  const shots = [
    {
      name: 'place 6 (shots 9-10): the cutaway wheel — tilted spindle, worn pocket, the ball settling the same way — then up to the bar chart',
      from: 42.55, to: 54.40,
      T: [42.55, 44.20, 46.30, 48.00, 50.00, 51.60, 53.50, 54.40],
      pos: [[300.0, 3.0, 3.6], [300.0, 3.1, 5.4], [299.3, 3.5, 4.6], [300.7, 2.6, 4.6], [300.0, 2.9, 5.4], [300.0, 5.9, 4.4], [300.0, 6.2, 4.2], [300.3, 6.1, 4.4]],
      look: [[300.0, 2.8, 0.0], [300.0, 2.9, 0.0], [299.6, 3.3, 0.0], [300.5, 2.3, 0.3], [300.0, 2.7, 0.0], [300.0, 6.1, -1.2], [300.0, 6.2, -1.2], [300.2, 6.1, -1.2]],
      focus: [3.6, 5.4, 4.6, 4.4, 5.4, 5.6, 5.4, 5.6], K: [5, 5, 5, 5, 5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 12, fogD: [40, 120],
    },
    {
      name: 'place 7 (shot 11): the rebuilt wheel on the bench, pockets lifted and reordered; rest on NEW ORDER EVERY NIGHT',
      from: 54.40, to: 59.60,
      T: [54.40, 56.20, 58.00, 59.60],
      pos: [[309.2, 2.3, 4.6], [308.9, 2.2, 3.9], [309.0, 2.3, 3.7], [309.0, 2.35, 3.6]],
      look: [[309.0, 1.7, 0.0], [308.9, 1.7, 0.0], [309.0, 2.0, -0.3], [309.0, 2.1, -0.4]],
      focus: [4.6, 3.9, 3.9, 3.9], K: [5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 12, fogD: [40, 120],
    },
  ];
  return { g: BP, update, shots };
}
