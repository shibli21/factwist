// 010, a Yorkshire mill floor with a spinning frame (x = 100).
import * as THREE from 'three';
import { INK, toon, toonMap, flat, woodTex, hullMat, brickTex, Batch, crate, ironTex } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import { GOLDL, MILL, TM, label, lerp, people, pop, smooth, placeKit } from './common.js';
import timing from '../timing.json';

const { W } = timing;

export function buildMill() {
  const { g: ML, regChar, anims, update } = placeKit('mill');
  const { jagCalm, millSet } = people();
  const MX = 100;
  const spindles = [];
  let flywheel = null;
  {
    const B = new Batch();
    const brick = toonMap(brickTex('#a9573f', 3)), wood = toonMap(woodTex('#8a6440', 6, 5, [6, 6])), iron = toonMap(ironTex('#4d5a62', 3, [2, 1])), beam = toonMap(woodTex('#6a4a30', 9, 1));
    B.box(wood, 22, 0.2, 16, MX, -0.1, 1, { noEdge: true });
    B.box(brick, 22, 7, 0.4, MX, 3.5, -3.6, { noEdge: true });
    const wallN = toonMap(brickTex('#a9573f', 4)); wallN.userData.noCast = true;
    B.box(wallN, 0.4, 7, 16, MX - 9, 3.5, 1, { noEdge: true });
    B.box(wallN, 0.4, 7, 16, MX + 9, 3.5, 1, { noEdge: true });
    const ceil = toon('#c9b089'); ceil.userData.noCast = true;
    B.box(ceil, 22, 0.3, 16, MX, 6.4, 1, { noEdge: true });
    for (const x of [MX - 6.5, MX - 3.3, MX + 3.3, MX + 6.5]) { // tall mill windows
      B.box(flat('#cfeaf5'), 1.7, 2.8, 0.1, x, 3.5, -3.38, { noEdge: true });
      B.box(beam, 1.9, 0.12, 0.14, x, 4.95, -3.36, { noEdge: true }); B.box(beam, 1.9, 0.12, 0.14, x, 2.05, -3.36, { noEdge: true });
      for (const dx of [-0.9, -0.3, 0.3, 0.9]) B.box(beam, 0.08, 2.9, 0.12, x + dx, 3.5, -3.36, { noEdge: true });
      B.box(beam, 1.8, 0.08, 0.12, x, 3.5, -3.36, { noEdge: true });
    }
    B.box(flat(INK), 3.3, 0.86, 0.08, MX, 4.3, -3.36, { noEdge: true });
    B.plane(label(['YORKSHIRE MILL'], { w: 1100, h: 270, bg: '#efe2c0' }), 3.2, 0.78, MX, 4.3, -3.31);
    for (const x of [MX - 5, MX, MX + 5]) B.box(beam, 0.3, 0.3, 16, x, 6.1, 1, { noEdge: true });
    // line shaft with belt down to the frame
    B.cyl(iron, 0.07, 0.07, 18, MX, 5.4, -1.0, { rz: Math.PI / 2, seg: 8, noEdge: true });
    for (const x of [MX - 3.6, MX + 3.6]) B.cyl(iron, 0.34, 0.34, 0.2, x, 5.4, -1.0, { rz: Math.PI / 2, seg: 16, hull: 0.02 });
    B.box('#5a4632', 0.14, 3.6, 0.03, MX - 3.6, 3.6, -0.68, { noEdge: true });
    B.box('#5a4632', 0.14, 3.6, 0.03, MX - 3.6, 3.6, -1.32, { noEdge: true });
    // the spinning frame
    B.box(iron, 6.6, 0.16, 0.7, MX, 0.82, -1.0, { hull: 0.02 });
    B.box(iron, 6.6, 0.1, 0.5, MX, 2.3, -1.25, { hull: 0.02 });
    for (const dx of [-3.2, -1.1, 1.1, 3.2]) { B.box(iron, 0.14, 0.8, 0.6, MX + dx, 0.4, -1.0, { hull: 0.015 }); B.box(iron, 0.1, 1.5, 0.1, MX + dx, 1.6, -1.3, { hull: 0.012 }); }
    for (let i = 0; i < 9; i++) B.cyl('#e9dcc0', 0.1, 0.1, 0.34, MX - 2.64 + i * 0.66, 2.55, -1.25, { seg: 10, hull: 0.012 }); // roving bobbins on top
    for (const [x, z, s] of [[MX + 5.2, 0.6, 0.8], [MX + 5.9, 0.2, 0.7], [MX - 6.2, 0.9, 0.8]]) crate(B, x, 0, z, s, 0.3);
    B.box('#e9dcc0', 1.2, 0.5, 0.8, MX - 5.2, 0.25, 1.0, { hull: 0.02 }); // bale
    ML.add(B.build());
    // spindles (the one at index 5 wobbles)
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Group(), b = new Batch();
      b.cyl('#8a8f92', 0.022, 0.03, 1.0, 0, 0.5, 0, { seg: 6, noEdge: true });
      b.cyl('#f3e9d0', 0.1, 0.15, 0.62, 0, 0.42, 0, { seg: 12, hull: 0.014 });
      b.cyl('#8a6440', 0.16, 0.16, 0.05, 0, 0.1, 0, { seg: 12, hull: 0.01 });
      for (let k = 0; k < 4; k++) b.box('#d8c9a6', 0.012, 0.56, 0.02, 0.118 * Math.cos(k * 1.57), 0.42, 0.118 * Math.sin(k * 1.57), { noEdge: true });
      s.add(b.build());
      s.position.set(MX - 2.64 + i * 0.66, 0.9, -0.9);
      ML.add(s);
      spindles.push(s);
    }
    // flywheel at the left end
    flywheel = new THREE.Group();
    const fb = new Batch();
    fb.add(new THREE.TorusGeometry(0.95, 0.09, 8, 28), toonMap(ironTex('#4d5a62', 5)), TM(0, 0, 0));
    fb.add(new THREE.TorusGeometry(0.99, 0.11, 8, 28), hullMat, TM(0, 0, 0));
    for (let i = 0; i < 6; i++) fb.box(toonMap(ironTex('#4d5a62', 5)), 0.08, 1.8, 0.06, 0, 0, 0, { rz: (i * Math.PI) / 6, noEdge: true });
    fb.cyl('#8a8f92', 0.14, 0.14, 0.2, 0, 0, 0, { rx: Math.PI / 2, seg: 12, hull: 0.012 });
    flywheel.add(fb.build());
    flywheel.position.set(MX - 4.3, 1.5, -1.0);
    ML.add(flywheel);
    const fs = new Batch();
    fs.box(toonMap(ironTex('#4d5a62', 3)), 0.5, 1.5, 0.9, MX - 4.3, 0.75, -1.35, { hull: 0.02 });
    ML.add(fs.build());
  }
  const WOB = 5;
  const wobRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 6, 26), flat(GOLDL));
  wobRing.rotation.x = Math.PI / 2;
  wobRing.position.set(MX - 2.64 + WOB * 0.66, 1.55, -0.9);
  ML.add(wobRing);
  anims.push((t) => {
    spindles.forEach((s, i) => {
      s.rotation.set(0, t * 14 + i, 0);
      if (i === WOB) { const a = t * 9; s.rotation.set(0.11 * Math.cos(a), t * 14, 0.11 * Math.sin(a), 'YXZ'); }
    });
    flywheel.rotation.z = -t * 2.2;
    const u = pop((t - W.noWheel) / 0.3);
    wobRing.visible = u > 0.01; wobRing.scale.setScalar(u * (1 + 0.08 * Math.sin(t * 7)));
  });
  const jM = regChar(ML, makeCharacter(jagCalm), MX + 1.25, 0, -0.1, -0.1, (t) => {
    const tap = t > W.knew ? Math.max(0, Math.sin((t - W.knew) * 8)) * 0.05 : 0, pt = smooth((t - W.machines) / 0.5);
    jM.pose({ hip: 0.008 * Math.sin(t * 2.3), lean: -0.05 * pt, head: -0.14 * pt, armL: { x: lerp(-0.25, -0.5, pt) - tap, y: lerp(0.95, 1.3, pt) + tap, bend: 1 }, armR: { hang: 0.12 }, mouth: 'smile', blink: Math.abs((t % 2.9) - 1.3) < 0.07 });
  });
  const millHand = regChar(ML, makeCharacter(millSet), MX - 2.2, 0, 0.1, 0.2, (t) => {
    const wk = Math.sin(t * 5) * 0.06;
    millHand.pose({ hip: 0.008 * Math.sin(t * 2), head: 0.08, armR: { x: 0.3 + wk, y: 1.3, bend: 1 }, armL: { x: -0.2, y: 1.25 - wk, bend: -1 }, mouth: 'smile', blink: Math.abs((t % 3.3) - 1.1) < 0.07 });
  });

  const shots = [
    {
      name: 'place 2 (shot 2): pull out of Jagger, up to YORKSHIRE MILL and the frame, in on the one wobbling spindle',
      from: 4.08, to: 11.94,
      T: [4.08, 5.60, 7.60, 9.60, 11.94],
      pos: [[101.4, 1.5, 2.2], [101.0, 1.7, 3.6], [99.6, 2.2, 5.0], [100.4, 1.7, 2.8], [100.75, 1.6, 1.7]],
      look: [[101.25, 1.35, -0.1], [101.0, 1.4, -0.3], [99.8, 2.9, -3.0], [100.6, 1.4, -0.9], [100.7, 1.4, -0.9]],
      focus: [2.3, 3.9, 8.0, 3.7, 2.6], K: [6, 6, 6, 6, 6], light: MILL, shadow: 14, fogD: [30, 90],
    },
  ];
  return { g: ML, update, shots };
}
