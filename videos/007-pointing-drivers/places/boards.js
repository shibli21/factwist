// 007, place 4 (x = 240..256): the blueprint boards: four lamps (240), the 1913 rulebook (247), the hundred-lamp test (254).
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { INK, toon, toonMap, flat, woodTex, signTex, Batch, boxMesh } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import { TM, addGloves, boardTex, charSets, figureTex, label, lerp, makeLamp, pop, smooth } from './common.js';

const { W } = timing;

export function buildBoards() {
  const chars = [], anims = [];
  const place = (name) => { const p = new THREE.Group(); p.name = name; return p; };
  const regChar = (parent, c, x, y, z, baseYaw = 0, fn = null) => {
    c.g.position.set(x, y, z);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent });
    return c;
  };
  const plaqueIn = (parent, lines, w, h, x, y, z, bg = '#f5be32', fg = INK, o = {}) => {
    const p = new THREE.Group(), b = new Batch();
    b.box(flat(INK), w + 0.1, h + 0.1, 0.05, 0, 0, 0, { noEdge: true });
    b.plane(label(lines, { w: 800, h: Math.round(800 * h / w), bg, fg, ...o }), w, h, 0, 0, 0.03);
    p.add(b.build({ cast: false }));
    p.position.set(x, y, z);
    parent.add(p);
    return p;
  };
  const show = (p, t, at, d = 0.25) => { const u = pop((t - at) / d); p.visible = u > 0.01; p.scale.setScalar(u); };
  const { driverSet, tiredSet, conductorSet, traineeSet, touristSet } = charSets();

  // =============================================================================
  // PLACE 4 (x = 240..256): the boards
  // =============================================================================
  const D = place('boards');
  const BZ = -0.5;
  {
    const B = new Batch();
    B.box(toon('#1b3350'), 70, 0.2, 30, 247, -0.1, 4, { noEdge: true });
    B.box(toon('#1f3a5c'), 70, 16, 0.3, 247, 8, BZ - 0.4, { noEdge: true });
    const frame = toonMap(woodTex('#8a6440', 6, 1));
    for (const bx of [240, 254]) {
      B.box(toonMap(boardTex()), 5.0, 7.0, 0.14, bx, 3.85, BZ, { noEdge: true });
      for (const dx of [-2.56, 2.56]) B.box(frame, 0.16, 7.3, 0.24, bx + dx, 3.85, BZ, { hull: 0.02 });
      for (const y of [0.28, 7.42]) B.box(frame, 5.3, 0.16, 0.24, bx, y, BZ, { hull: 0.02 });
    }
    const chalk = (lines, w, h, x, y, o = {}) => B.plane(label(lines, { w: 1024, h: Math.round(1024 * h / w), bg: '#1f3d4f', fg: '#f6efdc', ...o }), w, h, x, y, BZ + 0.08);
    chalk(['WHY IT WORKS'], 3.2, 0.56, 240, 6.92);
    chalk(['TEST: 100 ACTIONS'], 3.6, 0.52, 254, 6.95);
    B.add(new THREE.PlaneGeometry(4.0, 5.2), new THREE.MeshBasicMaterial({ map: figureTex(), transparent: true, depthWrite: false }), TM(240, 3.8, BZ + 0.085));
    // desk and lectern for the rulebook, a lamp, stacked ledgers
    const wood = toonMap(woodTex('#7a5234', 4, 3)), woodL = toonMap(woodTex('#a9794d', 6, 2));
    B.box(woodL, 2.6, 0.1, 1.3, 247, 1.0, 0, { hull: 0.02 });
    for (const dx of [-1.15, 1.15]) for (const dz of [-0.5, 0.5]) B.box(wood, 0.12, 0.96, 0.12, 247 + dx, 0.48, dz, { hull: 0.015 });
    B.box(wood, 1.9, 0.5, 0.1, 247, 1.2, -0.28, { rx: 0.5, hull: 0.015 });
    for (let i = 0; i < 3; i++) B.box(['#8a3c34', '#3f5f86', '#2f6f6a'][i], 0.5, 0.1, 0.36, 248.0, 1.1 + i * 0.1, 0.35, { ry: (i - 1) * 0.15, hull: 0.01, noEdge: true });
    B.cyl('#2f6f6a', 0.12, 0.14, 0.04, 245.95, 1.07, -0.3, { seg: 12, hull: 0.012 });
    B.cyl('#2f6f6a', 0.02, 0.02, 0.6, 245.95, 1.36, -0.3, { seg: 6 });
    B.cyl('#2f6f6a', 0.1, 0.26, 0.2, 246.05, 1.72, -0.28, { rz: -0.5, seg: 12, hull: 0.012 });
    B.sph(flat('#fff0b8'), 0.09, 246.09, 1.64, -0.28);
    for (const dx of [-6.5, 21]) { B.box('#2f4f78', 1.4, 0.9, 1.0, 240 + dx, 0.45, 1.2, { hull: 0.02 }); B.box('#345a86', 1.0, 0.7, 0.8, 240 + dx * 0.98, 1.25, 1.15, { ry: 0.3, hull: 0.02 }); }
    D.add(B.build({ cast: false }));
  }
  // --- four lamps
  const lz = BZ + 0.12;
  const lampEyeL = makeLamp(D, 239.55, 4.95, lz, 0.17), lampEyeR = makeLamp(D, 240.25, 4.95, lz, 0.17);
  const lampArm = makeLamp(D, 241.25, 2.72, lz, 0.2), lampMouth = makeLamp(D, 239.9, 4.2, lz, 0.2), lampEar = makeLamp(D, 240.92, 4.7, lz, 0.2);
  const pEyes = plaqueIn(D, ['EYES'], 1.0, 0.36, 239.9, 6.08, BZ + 0.2, '#f6efdc'), pArm = plaqueIn(D, ['ARM'], 0.9, 0.36, 241.4, 2.02, BZ + 0.2, '#f6efdc');
  const pMouth = plaqueIn(D, ['MOUTH'], 1.15, 0.36, 238.45, 4.2, BZ + 0.2, '#f6efdc'), pEars = plaqueIn(D, ['EARS'], 1.0, 0.36, 241.72, 4.7, BZ + 0.2, '#f6efdc');
  const p4 = plaqueIn(D, ['4 CHECKS'], 2.3, 0.7, 239.3, 1.25, BZ + 0.3, '#f5be32');
  anims.push((t) => {
    const agree = t > W.agree - 0.2, col = agree ? '#4fe07a' : '#ffd34a';
    const tiredOut = t > W.tiredEyes && t < W.four;
    const flick = tiredOut ? (t > W.autopilot ? 0.0 : (Math.sin(t * 31) > 0.2 ? 1 : 0)) : 1;
    const eyesOn = t > W.glance2 - 0.2 ? flick : 0;
    lampEyeL.set(eyesOn, col); lampEyeR.set(eyesOn, col);
    lampArm.set(t > W.arm ? 1 : 0, col); lampMouth.set(t > W.mouth ? 1 : 0, col); lampEar.set(t > W.ears ? 1 : 0, col);
    for (const l of [lampEyeL, lampEyeR, lampArm, lampMouth, lampEar]) l.g.scale.setScalar(agree ? 1 + 0.1 * Math.max(0, Math.sin((t - W.agree) * 9)) * Math.exp(-(t - W.agree)) : 1);
    show(pEyes, t, W.eyes2 - 0.2); show(pArm, t, W.arm); show(pMouth, t, W.mouth); show(pEars, t, W.ears);
    show(p4, t, W.four);
  });
  // --- the rulebook
  const book = new THREE.Group();
  {
    const b = new Batch();
    b.box('#7a2f2a', 0.84, 0.05, 1.1, -0.42, 0, 0, { hull: 0.012 });
    b.box('#fbf6e6', 0.78, 0.05, 1.02, -0.4, 0.05, 0, { noEdge: true });
    b.plane(label(['RAILWAY', 'RULES', '——', 'CALL OUT', 'EVERY', 'SIGNAL'], { w: 600, h: 780, bg: '#fbf6e6', border: false, pad: 0.12 }), 0.74, 0.98, -0.4, 0.078, 0, { rx: -Math.PI / 2 });
    b.box('#fbf6e6', 0.78, 0.05, 1.02, 0.4, 0.05, 0, { noEdge: true });
    b.box('#7a2f2a', 0.84, 0.05, 1.1, 0.42, 0, 0, { hull: 0.012 });
    book.add(b.build());
    book.position.set(247, 1.5, -0.1);
    book.rotation.x = 0.62;
    D.add(book);
  }
  const cover = new THREE.Group(); // the front cover swings open to the right
  {
    const c = boxMesh(toon('#8a3c34'), 0.84, 0.04, 1.1, 0.012);
    c.position.x = -0.42;
    cover.add(c);
    const t1 = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshBasicMaterial({ map: signTex(['RULEBOOK'], { w: 600, h: 300, bg: '#8a3c34', fg: '#f5be32', worn: false }) }));
    t1.rotation.x = -Math.PI / 2; t1.position.set(-0.42, 0.024, 0);
    cover.add(t1);
    cover.position.set(0.84, 0.1, 0);
    book.add(cover);
  }
  const stamp1913 = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.3), new THREE.MeshBasicMaterial({ map: signTex(['1913'], { w: 600, h: 290, bg: '#fbf6e6', fg: '#d8312a', worn: false }), polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  stamp1913.rotation.set(-Math.PI / 2, 0, 0.14);
  stamp1913.position.set(0.4, 0.082, -0.22);
  book.add(stamp1913);
  const addPoint = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.34), new THREE.MeshBasicMaterial({ map: signTex(['+ POINT'], { w: 600, h: 310, bg: '#f5be32', fg: INK, worn: false }), polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  addPoint.rotation.set(-Math.PI / 2, 0, -0.08);
  addPoint.position.set(0.4, 0.084, 0.24);
  book.add(addPoint);
  anims.push((t) => {
    const open = smooth((t - W.wrote + 0.4) / 0.9);
    cover.rotation.z = -Math.PI * 0.98 * open;
    const u = pop((t - W.y1913) / 0.2);
    stamp1913.visible = u > 0.01; stamp1913.scale.setScalar(u * (1 + 0.6 * Math.max(0, 1 - (t - W.y1913) * 5)));
    const k = pop((t - W.pointing) / 0.25);
    addPoint.visible = k > 0.01; addPoint.scale.setScalar(k);
  });
  // --- the hundred-lamp test
  const grid = [];
  for (let i = 0; i < 100; i++) grid.push(makeLamp(D, 254 - 1.62 + (i % 10) * 0.36, 5.82 - Math.floor(i / 10) * 0.36, lz, 0.115, '#4fe07a'));
  const bad = [23, 67], half = 48;
  const halfCover = new THREE.Mesh(new THREE.CircleGeometry(0.117, 22, Math.PI / 2, Math.PI), flat('#4fe07a')); // left half stays green: "half" a mistake
  halfCover.position.set(grid[half].g.position.x, grid[half].g.position.y, lz + 0.012);
  D.add(halfCover);
  const pNo = plaqueIn(D, ['NO POINTING, NO CALLING'], 3.5, 0.4, 254, 6.33, BZ + 0.2, '#e8392c', '#fff6e6');
  const pYes = plaqueIn(D, ['POINTING + CALLING'], 3.2, 0.4, 254, 6.33, BZ + 0.24, '#4fe07a');
  const p238 = plaqueIn(D, ['2.38 IN 100'], 1.9, 0.44, 252.75, 1.95, BZ + 0.2, '#f6efdc'), p038 = plaqueIn(D, ['0.38 IN 100'], 1.9, 0.44, 254.75, 1.95, BZ + 0.2, '#f6efdc');
  const p85 = plaqueIn(D, ['-85%'], 2.1, 0.86, 253.75, 1.08, BZ + 0.3, '#f5be32');
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 3), flat('#f6efdc'));
  arrow.rotation.z = -Math.PI / 2; arrow.position.set(253.75, 1.95, BZ + 0.2);
  D.add(arrow);
  const driver2 = regChar(D, makeCharacter(driverSet), 256.1, 0, 0.3, -0.2, (t) => {
    const pt = smooth((t - W.together) / 0.35);
    driver2.pose({ hip: 0.008 * Math.sin(t * 2.3), head: -0.1, lean: 0.03 * pt, armL: { x: lerp(-0.14, -0.58, pt), y: lerp(0.74, 1.45, pt), bend: 1 }, armR: { hang: 0.1 },
      mouth: pt > 0.5 && t < 63.6 ? (Math.sin(t * 16) > 0 ? 'open' : 'o') : 'smile', blink: Math.abs((t % 2.9) - 1.3) < 0.07 });
  });
  addGloves(driver2);
  anims.push((t) => {
    const lit = smooth((t - W.test) / 0.9);
    const fixed = t > W.cut;
    grid.forEach((l, i) => {
      const on = (i % 10) / 10 + Math.floor(i / 10) / 14 < lit * 1.75 ? 1 : 0;
      let col = '#4fe07a';
      if (!fixed && ((i === bad[0] && t > W.two) || (i === bad[1] && t > W.two + 0.28) || (i === half && t > W.half))) col = '#ff4a36';
      l.set(on, col);
      const pulse = col === '#ff4a36' ? 1 + 0.25 * Math.max(0, 1 - (t - (i === half ? W.half : i === bad[0] ? W.two : W.two + 0.28)) * 3) : 1;
      l.g.scale.setScalar(pulse);
    });
    halfCover.visible = !fixed && t > W.half;
    show(pNo, t, W.neither - 0.2);
    if (t > W.together - 0.25) pNo.visible = false;
    show(pYes, t, W.together - 0.25);
    show(p238, t, W.hundred - 0.4); show(p038, t, W.cut + 0.25); show(arrow, t, W.cut + 0.1);
    show(p85, t, W.pct);
  });

  // ---- update: only while this place is on screen
  const camV = new THREE.Vector3();
  function update(t, camPos) {
    camV.copy(camPos);
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn } of chars) {
      if (fn) fn(t);
      c.face(camV, baseYaw);
    }
  }

  const shots = [
    {
      name: 'place 4 (shots 7-11): the four-lamp board, fly to the 1913 rulebook, fly on to the hundred-lamp test and rest on -85%',
      from: 35.75, to: 64.81,
      T: [35.75, 37.80, 41.00, 43.00, 45.30, 48.60, 50.30, 51.90, 54.20, 55.90, 58.50, 60.40, 63.10, 64.81],
      pos: [[240.0, 4.3, 5.2], [240.0, 4.6, 4.7], [240.1, 4.4, 5.1], [239.9, 4.0, 5.0], [240.0, 3.9, 5.2], [240.1, 3.5, 5.4], [245.4, 2.5, 4.8], [246.85, 2.15, 2.7], [247.4, 2.2, 3.0], [252.6, 3.7, 5.8], [254.0, 4.0, 5.3], [254.1, 3.8, 5.4], [254.1, 3.2, 5.3], [254.1, 3.0, 5.0]],
      look: [[240.0, 4.3, -0.5], [240.0, 4.6, -0.5], [240.1, 4.4, -0.5], [239.9, 4.0, -0.5], [240.0, 3.9, -0.5], [240.1, 3.5, -0.5], [246.8, 1.6, 0.0], [247.0, 1.4, 0.0], [247.1, 1.45, 0.0], [253.8, 3.8, -0.5], [254.0, 4.0, -0.5], [254.1, 3.8, -0.5], [254.1, 3.1, -0.5], [254.1, 2.9, -0.5]],
      focus: [5.7, 5.2, 5.6, 5.5, 5.7, 5.9, 5.0, 2.8, 3.1, 6.3, 5.8, 5.9, 5.8, 5.5], K: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 12, fogD: [40, 120],
    },
  ];
  return { g: D, update, shots };
}
