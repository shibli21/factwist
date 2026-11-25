// 007, place 2 (x = 80): the station platform: the conductor, the snickering tourist, the trainee.
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { INK, toonMap, flat, woodTex, Batch, canopyTree, stoneTex, ironTex, meadowTex, building } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import timing from '../timing.json';
import { DAY, TM, addCoach, addGloves, ballastTex, charSets, label, lerp, pop, smooth } from './common.js';

const { W } = timing;

export function buildPlatform() {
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
  // PLACE 2 (x = 80): the platform
  // =============================================================================
  const Bp = place('platform');
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 80), toonMap(meadowTex('#6fa647', 9, [16, 9])));
    ground.rotation.x = -Math.PI / 2; ground.position.set(80, -1.0, -20); ground.receiveShadow = true;
    Bp.add(ground);
    const B = new Batch();
    B.box(toonMap(stoneTex('#cfc8b6', 3, [14, 3])), 70, 1.0, 8, 80, -0.5, 2.6, { noEdge: true }); // platform
    B.box('#f5be32', 70, 0.02, 0.32, 80, 0.012, -0.95, { noEdge: true }); // tactile line
    B.box(toonMap(ballastTex()), 70, 0.12, 3.4, 80, -0.94, -2.95, { noEdge: true });
    addCoach(B, 62, 98, { M: TM(0, -0.75, -2.8) });
    // canopy on posts, hanging sign and clock, bench, vending machine
    const steel = toonMap(ironTex('#55606a', 4));
    B.box('#3f8a4c', 30, 0.16, 4.6, 80, 3.75, 1.2, { hull: 0.03, noEdge: true });
    B.box('#e9e2d0', 30, 0.1, 4.4, 80, 3.64, 1.2, { noEdge: true });
    for (const x of [72, 76.2, 84.2, 88]) { B.box(steel, 0.16, 3.7, 0.16, x, 1.85, 2.2, { hull: 0.02 }); B.box(steel, 0.1, 0.1, 2.6, x, 3.5, 1.0, { noEdge: true }); }
    for (const dx of [-0.6, 0.6]) B.box(steel, 0.04, 0.6, 0.04, 79.2 + dx, 3.35, -0.2, { noEdge: true });
    B.box(flat(INK), 1.56, 0.48, 0.08, 79.2, 2.85, -0.2, { noEdge: true });
    B.plane(label(['PLATFORM 2'], { w: 900, h: 250, bg: '#f6efdc' }), 1.48, 0.4, 79.2, 2.85, -0.155);
    B.box(toonMap(woodTex('#a9794d', 6, 3)), 1.8, 0.08, 0.5, 75.0, 0.48, 2.5, { hull: 0.015 });
    B.box(toonMap(woodTex('#a9794d', 6, 3)), 1.8, 0.5, 0.06, 75.0, 0.8, 2.74, { hull: 0.015 });
    for (const dx of [-0.75, 0.75]) B.box(steel, 0.06, 0.48, 0.44, 75.0 + dx, 0.24, 2.5, { noEdge: true });
    B.box('#d9534f', 0.9, 1.8, 0.7, 84.6, 0.9, 2.9, { hull: 0.02 });
    B.box('#f6efdc', 0.7, 0.9, 0.02, 84.6, 1.2, 2.54, { noEdge: true });
    for (let i = 0; i < 6; i++) B.box(['#3f8fb4', '#f5be32', '#3f8a4c'][i % 3], 0.14, 0.24, 0.02, 84.35 + (i % 3) * 0.25, 1.38 - Math.floor(i / 3) * 0.34, 2.525, { noEdge: true });
    for (const [dx, dz, r] of [[-40, -70, 36], [10, -78, 44], [52, -72, 36]]) B.sph('#a9c79a', r, 80 + dx, -r * 0.8, dz, { ws: 16, hs: 9 });
    for (const [x, z, s] of [[66, -11, 71], [93, -12, 72], [80, -15, 73]]) canopyTree(Bp, B, x, -1, z, { h: 5, seed: s, canopyScale: 3.6 });
    Bp.add(B.build());
    for (const [x, z, s, fl] of [[73, -12.5, 3, 3], [87, -13.5, 5, 2]]) {
      const h = building({ W: 7, D: 6, floors: fl, seed: s, brick: s === 3 ? '#c9b48a' : '#b58a6a' });
      h.position.set(x, -1, z);
      Bp.add(h);
    }
  }
  const conductor = regChar(Bp, makeCharacter(conductorSet), 79.7, 0, -0.3, 0, (t) => {
    const sweep = smooth((t - W.conductor - 0.2) / 0.35), call = t > W.clear - 0.45 && t < 19.0;
    const along = smooth((t - W.along) / 1.0);
    conductor.pose({ hip: 0.008 * Math.sin(t * 2.2), lean: 0.03 * sweep, head: 0.08 * sweep,
      armL: { x: lerp(-0.15, -0.62, sweep), y: lerp(0.75, lerp(1.5, 1.28, along), sweep), bend: 1 }, armR: { hang: 0.1 },
      mouth: call ? (Math.sin(t * 16) > 0 ? 'open' : 'o') : 'smile', blink: Math.abs((t % 2.9) - 1.2) < 0.07 });
  });
  addGloves(conductor);
  const flagClear = plaqueIn(Bp, ['CLEAR!'], 1.1, 0.4, 79.7, 2.12, -0.25, '#4fe07a');
  const tourist = regChar(Bp, makeCharacter(touristSet), 82.4, 0, 0.6, -0.2, (t) => {
    const laugh = smooth((t - W.visitor) / 0.4), sh = Math.abs(Math.sin(t * 11)) * 0.02 * laugh;
    tourist.pose({ hip: sh, lean: 0.06 * laugh, head: -0.08 * laugh, armL: { x: -0.26, y: 1.18, bend: -1 }, armR: { x: 0.2, y: 1.16, bend: 1 }, mouth: laugh > 0.3 ? 'grin' : 'smile', blink: false });
  });
  { // the tourist's camera
    const b = new Batch();
    b.box('#2f2b33', 0.26, 0.17, 0.08, 0, 0, 0, { hull: 0.012 });
    b.cyl('#55606a', 0.06, 0.07, 0.07, 0, 0, 0.07, { rx: Math.PI / 2, seg: 12, hull: 0.01, noEdge: true });
    const cam = b.build();
    cam.position.set(-0.03, 1.2, 0.06);
    tourist.body.add(cam);
  }
  const trainee = regChar(Bp, makeCharacter(traineeSet), 77.4, 0, 0.4, 0.2, (t) => {
    const tryIt = smooth((t - W.newStaff) / 0.5) * (1 - smooth((t - W.nobody) / 0.5)), glance = Math.sin(t * 3.2) * 0.12;
    trainee.pose({ hip: 0.008 * Math.sin(t * 2.6), lean: -0.04 * tryIt, head: glance * tryIt + 0.06,
      armR: { x: lerp(0.14, 0.4, tryIt), y: lerp(0.74, 1.12 + 0.02 * Math.sin(t * 9), tryIt), bend: -1 }, armL: { hang: -0.1 },
      mouth: tryIt > 0.4 ? 'o' : 'smile', blink: Math.abs((t % 2.3) - 1.0) < 0.07 });
  });
  addGloves(trainee);
  anims.push((t) => show(flagClear, t, W.clear));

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
      name: 'place 2 (shots 3b-4): the conductor points along the train, round to the snickering tourist, across to the blushing trainee',
      from: 14.40, to: 25.50,
      T: [14.40, 16.50, 18.50, 19.70, 20.90, 22.30, 23.90, 25.50],
      pos: [[80.6, 1.5, 2.6], [79.9, 1.6, 3.2], [80.0, 1.7, 3.6], [81.7, 1.5, 3.8], [82.0, 1.5, 3.6], [78.5, 1.5, 3.5], [78.8, 1.65, 4.0], [78.3, 1.55, 3.3]],
      look: [[79.7, 1.35, -0.3], [79.2, 1.5, -0.6], [79.6, 1.55, -0.3], [82.3, 1.3, 0.6], [82.4, 1.3, 0.6], [77.6, 1.3, 0.4], [78.5, 1.45, 0.1], [77.6, 1.35, 0.4]],
      focus: [3.1, 3.9, 3.9, 3.3, 3.1, 3.2, 3.9, 3.0], K: [6, 6, 6, 6, 6, 6, 6, 6], light: DAY, shadow: 16, fogD: [30, 150],
    },
  ];
  return { g: Bp, update, shots };
}
