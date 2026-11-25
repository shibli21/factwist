// 007, place 3 (x = 160): the same cab at dusk: the imagined tired driver and the red signal.
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { INK, flat, Batch } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import timing from '../timing.json';
import { DUSK, addGloves, buildCab, buildLine, charSets, keyed, label, makeSignal, pop } from './common.js';

const { W } = timing;

export function buildCabDusk() {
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
  // PLACE 3 (x = 160): the cab at dusk — imagine
  // =============================================================================
  const C = place('cabDusk');
  const lineC = buildLine(C, 160, 8, { dark: '#274a3a', mid: '#3f7a4c', light: '#b9c45a' });
  buildCab(C, 160);
  const sigC = makeSignal();
  sigC.set('red');
  sigC.g.scale.y = 1.22;
  C.add(sigC.g);
  const tagImagine = plaqueIn(C, ['IMAGINE'], 1.5, 0.44, 159.3, 2.92, -1.08, '#f6efdc');
  const tired = regChar(C, makeCharacter(tiredSet), 160.15, 1.0, -0.3, 0, (t) => {
    const nod = 0.08 * Math.sin(t * 1.1);
    tired.pose({ hip: -0.02 + 0.006 * Math.sin(t * 1.6), lean: 0.05, head: 0.16 + nod,
      armR: { x: 0.42, y: 1.0, bend: -1 }, armL: { hang: -0.08 }, mouth: 'smile', blink: (t * 0.55) % 1 < 0.42 });
  });
  addGloves(tired);
  // thought bubble with the signal he expects
  const bubble = new THREE.Group();
  {
    const mk = (r, col, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 30), flat(col)); m.position.z = z; return m; };
    bubble.add(mk(0.86, INK, 0), mk(0.8, '#ffffff', 0.006));
    const head = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.92), flat('#2f2b33'));
    head.position.z = 0.012;
    bubble.add(head);
    bubble.position.set(161.05, 4.25, 0.95);
    C.add(bubble);
  }
  const bubGreyG = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), flat('#4a5560')), bubGreyR = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), flat('#4a5560'));
  const bubGreen = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), flat('#4fe07a')), bubHalo = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: '#8cffb0', transparent: true, opacity: 0.45, depthWrite: false }));
  bubGreyG.position.set(0, 0.22, 0.018); bubGreyR.position.set(0, -0.22, 0.018); bubGreen.position.set(0, 0.22, 0.024); bubHalo.position.set(0, 0.22, 0.021);
  bubble.add(bubGreyG, bubGreyR, bubHalo, bubGreen);
  const dots = [0, 1].map((i) => {
    const d = new THREE.Group();
    d.add(new THREE.Mesh(new THREE.CircleGeometry(0.13 - i * 0.04, 16), flat(INK)));
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.1 - i * 0.04, 16), flat('#ffffff'));
    w.position.z = 0.006;
    d.add(w);
    d.position.set(160.55 - i * 0.2, 3.52 - i * 0.24, 0.95);
    C.add(d);
    return d;
  });
  anims.push((t) => {
    lineC.scroll(t * 6);
    sigC.g.position.set(160 + keyed([[25.5, 9.5], [30.6, 5.2], [33.3, 4.0], [35.34, 2.7], [35.75, 2.3]], t), 0, -1.75);
    show(tagImagine, t, W.imagine);
    dots.forEach((d, i) => show(d, t, W.sees - 0.35 + (1 - i) * 0.15));
    show(bubble, t, W.sees);
    const on = t > W.green;
    bubGreen.visible = on; bubHalo.visible = on;
    if (on) bubHalo.scale.setScalar(1 + 0.12 * Math.sin(t * 9));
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
      name: 'place 3 (shots 5-6): pull out of the tired driver, round to the red signal ahead, back to him as the thought bubble shows green and the red signal slides by',
      from: 25.50, to: 35.75,
      T: [25.50, 27.50, 30.60, 33.30, 35.75],
      pos: [[160.1, 2.5, 2.0], [159.2, 2.6, 3.0], [158.6, 2.8, 3.9], [159.5, 3.0, 4.0], [159.9, 3.1, 4.3]],
      look: [[160.15, 2.35, -0.3], [160.4, 2.4, -0.4], [162.6, 2.9, -1.2], [160.5, 3.0, -0.2], [160.7, 3.2, 0.2]],
      focus: [2.4, 3.6, 6.0, 4.3, 4.3], K: [6, 6, 6, 6, 6], light: DUSK, shadow: 16, fogD: [26, 130],
    },
  ];
  return { g: C, update, shots };
}
