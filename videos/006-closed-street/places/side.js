// 006, place 2 (x = 60): the street beside it: the cab driver braces, GRIDLOCK?, then the traffic flows.
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { toonMap, woodTex, Batch, lampPost, foregroundCanopy } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import timing from '../timing.json';
import { CAR_COLORS, CITY, canyon, carGroup, charSets, label, lerp, smooth } from './common.js';

const { W } = timing;

export function buildSide() {
  const chars = [], anims = [];
  const place = (name) => { const p = new THREE.Group(); p.name = name; return p; };
  const regChar = (parent, c, x, y, z, baseYaw = 0, fn = null) => {
    c.g.position.set(x, y, z);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent });
    return c;
  };
  const { workerA, workerB, cabbieStern, cabbieWide, braessSet, strollA, strollB } = charSets();

  // =============================================================================
  // PLACE 2 (x = 60): the street beside it
  // =============================================================================
  const SS = place('side');
  const SX = 60.6;
  canyon(SS, SX, 6.0, 7);
  {
    const B = new Batch();
    lampPost(B, 57.0, 0.2, -7.5, 4.0);
    // news-stand A-board
    for (const s of [-1, 1]) B.box(toonMap(woodTex('#7a5234', 4, 1)), 1.3, 1.2, 0.05, 56.0, 0.8, -1.75 + s * 0.16, { rx: -s * 0.2, hull: 0.015 });
    B.plane(label(['GRIDLOCK?'], { w: 900, h: 380, bg: '#fbf6e6', seed: 5 }), 1.16, 0.5, 56.0, 0.84, -1.545, { rx: -0.2 });
    B.plane(label(['EXTRA! EXTRA!'], { w: 900, h: 200, bg: '#d8402f', fg: '#fbf6e6', border: false }), 1.16, 0.26, 56.0, 1.24, -1.63, { rx: -0.2 });
    // parked cab at the kerb is separate (below); hydrant and crates of papers
    B.cyl('#d8402f', 0.14, 0.17, 0.6, 64.0, 0.5, -1.2, { hull: 0.02, seg: 10 });
    for (let i = 0; i < 4; i++) B.box(i % 2 ? '#fbf6e6' : '#e9e2d0', 0.5, 0.06, 0.36, 55.7, 0.24 + i * 0.06, -0.7, { ry: i * 0.1, noEdge: true });
    SS.add(B.build());
    foregroundCanopy(SS, 58.9, 5.0, 4.6, { scale: 2.8, seed: 36 });
  }
  const parked = carGroup('#f5c518', true);
  parked.position.set(58.55, 0.06, -5.6);
  SS.add(parked);
  const flow = [];
  for (let i = 0; i < 20; i++) {
    const c = carGroup(CAR_COLORS[(i * 3 + 1) % CAR_COLORS.length], (i * 3 + 1) % 4 === 0);
    SS.add(c);
    flow.push({ c, lane: i % 2, base: Math.floor(i / 2) * 5.6 + (i % 2) * 2.3 });
  }
  // distance travelled: a crawl until "never came", then a clean flow
  const flowS = (t) => { const a = Math.max(0, t - 9.0), b = Math.max(0, t - W.never); return 0.5 * Math.min(a, W.never - 9.0) + (b > 0 ? 0.5 * b + 5.2 * (b - 0.6 * (1 - Math.exp(-b / 0.6))) : 0); };
  anims.push((t) => {
    const s = flowS(t), jamU = 1 - smooth((t - W.never) / 0.8);
    for (const k of flow) {
      const z = -46 + ((k.base + s) % 56);
      k.c.position.set(SX + (k.lane ? 1.55 : -0.55), 0.06, z);
      k.c.rotation.x = 0.012 * jamU * Math.sin(t * 9 + k.base);
      k.c.visible = z < 8.5;
    }
  });
  const cabPose = (c, t) => {
    const brace = smooth((t - W.worst + 0.5) / 0.4), calm = smooth((t - W.never - 0.1) / 0.4);
    const up = brace * (1 - calm), shake = Math.sin(t * 11) * 0.04 * up;
    c.pose({ hip: 0.008 * Math.sin(t * 2.3), lean: -0.04 * up, head: lerp(0.0, 0.14, calm),
      armR: { x: 0.42 + shake, y: lerp(0.8, 1.6, up) + (calm > 0.5 ? 0 : 0), bend: 1 }, armL: { x: -0.42 - shake, y: lerp(0.8, 1.55, up), bend: -1 },
      mouth: calm > 0.3 ? 'o' : (up > 0.5 ? 'open' : 'smile'), blink: Math.abs((t % 3.0) - 1.4) < 0.07 });
  };
  const cab1 = regChar(SS, makeCharacter(cabbieStern), 57.05, 0.2, -2.7, 0.15, (t) => cabPose(cab1, t));
  const cab2 = regChar(SS, makeCharacter(cabbieWide), 57.05, 0.2, -2.7, 0.15, (t) => cabPose(cab2, t));
  anims.push((t) => { const w = t > W.never; cab1.g.visible = !w; cab2.g.visible = w; });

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
      name: 'place 2 (shots 3-4): the cab driver braces, cars squeeze in, GRIDLOCK?; then they flow and his jaw drops',
      from: 9.45, to: 21.55,
      T: [9.45, 10.80, 13.40, 15.90, 17.20, 19.20, 21.55],
      pos: [[56.9, 1.6, 3.6], [57.0, 1.55, 0.7], [57.6, 2.4, 2.6], [56.9, 1.5, 1.6], [57.1, 1.6, 0.6], [57.8, 2.2, 3.0], [57.3, 1.7, 1.8]],
      look: [[57.1, 1.4, -2.7], [57.1, 1.45, -2.7], [60.6, 1.0, -9.0], [56.4, 1.1, -1.9], [57.05, 1.45, -2.7], [60.8, 0.9, -8.0], [60.6, 1.0, -6.0]],
      focus: [6.6, 3.6, 12.0, 3.3, 3.4, 11.0, 8.0], K: [7, 6, 7, 6, 6, 7, 7], light: CITY, shadow: 22, fogD: [30, 120],
    },
  ];
  return { g: SS, update, shots };
}
