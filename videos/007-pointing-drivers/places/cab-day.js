// 007, place 1 (x = 0): the train cab by day, cut away on the camera side, the signal ahead, the speedometer.
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { INK, flat, Batch, foregroundCanopy } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import timing from '../timing.json';
import { DAY, addGloves, buildCab, buildLine, charSets, keyed, label, lerp, makeSignal, pop, smooth } from './common.js';

const { W } = timing;

export function buildCabDay() {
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
  // PLACE 1 (x = 0): the cab by day
  // =============================================================================
  const A = place('cabDay');
  const lineA = buildLine(A, 0, 5);
  buildCab(A, 0);
  foregroundCanopy(A, -3.6, 5.0, 3.4, { scale: 3.0, seed: 33 });
  const sigA = makeSignal();
  sigA.set('green');
  A.add(sigA.g);
  const flagGreen = plaqueIn(A, ['GREEN!'], 1.15, 0.42, 3.5, 4.75, -1.2, '#4fe07a');
  const flagSpeed = plaqueIn(A, ['80!'], 0.7, 0.4, 0.55, 2.95, 0.3, '#f5be32');
  const driver = regChar(A, makeCharacter(driverSet), 0.15, 1.0, -0.3, 0, (t) => {
    // arm targets by beat: hook point, rest, raise, point at the signal, point at the dial
    const pt1 = smooth((t - W.point1 + 0.15) / 0.2) * (1 - smooth((t - 4.7) / 0.5));
    const raise = smooth((t - W.raises) / 0.5) * (1 - smooth((t - W.points + 0.25) / 0.2));
    const pt2 = smooth((t - W.points + 0.2) / 0.18) * (1 - smooth((t - 12.1) / 0.3));
    const pt3 = smooth((t - W.speedo + 0.1) / 0.2);
    const jab = 0.03 * Math.max(0, Math.sin((t - W.point1) * 14)) * (t < 2.2 ? 1 : 0);
    let ax = 0.12, ay = 0.72;
    ax = lerp(ax, 0.6 + jab, pt1); ay = lerp(ay, 1.38, pt1);
    ax = lerp(ax, 0.26, raise); ay = lerp(ay, 1.66, raise);
    ax = lerp(ax, 0.62, pt2); ay = lerp(ay, 1.42, pt2);
    ax = lerp(ax, 0.56, pt3); ay = lerp(ay, 1.08, pt3);
    const talking = (t > W.talk && t < 4.4) || (t > W.says && t < 12.1) || (t > W.callsSpeed && t < 14.35);
    driver.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: -0.03 * Math.max(pt1, pt2, pt3), head: lerp(0, 0.1, pt3) - 0.05 * pt2,
      armR: { x: ax, y: ay, bend: -1 }, armL: { hang: -0.1 },
      mouth: talking ? (Math.sin(t * 16) > 0 ? 'open' : 'o') : 'smile', blink: Math.abs((t % 3.1) - 1.6) < 0.07 });
  });
  addGloves(driver);
  anims.push((t) => {
    lineA.scroll(t * 7);
    sigA.g.position.set(keyed([[0, 8.2], [7.3, 5.6], [14.4, 4.5]], t), 0, -1.75);
    show(flagGreen, t, W.colour);
    show(flagSpeed, t, W.callsSpeed + 0.5);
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
      name: 'place 1 (shots 1-3a): close on the pointing driver, pull back and round to the signal ahead, GREEN!, then down to the speedometer',
      from: 0.00, to: 14.40,
      T: [0.00, 2.40, 4.60, 7.30, 9.80, 11.30, 12.90, 14.40],
      pos: [[-0.5, 2.5, 2.5], [-1.1, 2.6, 3.0], [-1.6, 2.7, 3.6], [-1.9, 2.8, 4.0], [-1.1, 2.75, 3.6], [0.6, 2.9, 3.9], [0.7, 2.6, 2.6], [0.85, 2.5, 2.0]],
      look: [[0.25, 2.35, -0.3], [0.6, 2.4, -0.4], [1.4, 2.5, -0.8], [2.6, 2.8, -1.2], [2.4, 2.8, -1.0], [3.2, 3.0, -1.3], [0.95, 2.3, -0.4], [1.05, 2.3, -0.5]],
      focus: [2.9, 3.6, 4.6, 6.0, 5.0, 5.2, 3.0, 2.5], K: [6, 6, 6, 6, 6, 6, 6, 6], light: DAY, shadow: 16, fogD: [30, 150],
    },
  ];
  return { g: A, update, shots };
}
