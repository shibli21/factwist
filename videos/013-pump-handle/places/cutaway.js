// 013, the cutaway under number 40: cesspool, leak and well (shot 11). Built in world coordinates (origin [0, 0, 0] in scene.js), as before.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex, brickTex, stoneTex, ironTex,
  Batch, barrel, crate, lampPost,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import {
  TAU, clamp01, smooth, lerp, pop, V3, blinkAt, _tc, once, label, wbox, settTex, flagTex, slateTex, shutterTex, hazeWindowTex, portraitTex, pageTex, listTex, earthTex, STREETS, BREW, WORK, mapTex, distSeg, barPiles, makePump, makeBucket, BRICKS, STUCCO, DOORS, SHUT, brickM, stuccoM, house, staticShutters, plaque, showAt, castSets,
} from './props.js';

const { W } = timing;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const path = (p) => ({ ...p, focus: p.pos.map((q, i) => dist(q, p.look[i])), K: p.pos.map(() => p.k) });

export function buildCutaway() {
  const g = new THREE.Group();
  const chars = [], anims = [];
  const regChar = (parent, set, x, y, z, baseYaw, fn, scale = 1) => {
    const c = makeCharacter(set);
    c.g.position.set(x, y, z);
    c.g.scale.setScalar(scale);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent });
    return c;
  };
  // keep a held thing upright whatever the arm does; a walker's legs must step the way he travels on screen
  const upright = (c, s, prop, tilt = 0) => { prop.rotation.z = -(c.arms[s].sh.rotation.z + c.arms[s].el.rotation.z) + tilt; };
  const stepDir = (c, dirX) => { c.body.scale.x = dirX * Math.cos(c.root.rotation.y) < 0 ? -1 : 1; };
  const sets = castSets();

  // =============================================================================
  // UNDER THE STREET (x = 300): a clean cutaway. The cut face is the plane z = 0; local x is metres from x = 300.
  // =============================================================================
  const DG = g; DG.name = 'cutaway';
  const DX = 300, FLOOR = -5.6;
  const seep = new THREE.Group(), cover = new THREE.Group(), drops = [], pourG = new THREE.Group();
  let plume, pipeBlob;
  {
    const B = new Batch();
    const brick = brickM('#c8704a', 3), brickD = brickM('#a85a40', 2), stone = toonMap(stoneTex('#bdb5a3', 4, [1, 1]));
    B.plane(toonMap(earthTex()), 26, 9, DX, -4.5, 0);
    B.box(toon('#2c426a'), 26, 0.6, 12, DX, FLOOR - 0.3, 6, { noEdge: true });
    B.box(toon('#1f3a5c'), 60, 40, 0.4, DX, 8, -9, { noEdge: true });
    wbox(B, toonMap(flagTex()), 26, 0.22, 3.4, DX, -0.11, -1.4, { hull: 0.02 });
    // number 40 and its neighbours
    wbox(B, brickM('#c2955f', 2), 4.0, 5.2, 0.5, DX - 1.3, 2.6, -1.15, { hull: 0.04 });
    B.box('#f1e8d4', 4.06, 0.2, 0.2, DX - 1.3, 3.0, -0.86);
    B.box('#8a3c34', 1.0, 2.2, 0.08, DX - 2.5, 1.1, -0.88, { hull: 0.012 });
    for (const sg of [-1, 1]) B.box('#f1e8d4', 0.14, 2.5, 0.12, DX - 2.5 + sg * 0.6, 1.25, -0.86);
    B.box('#f1e8d4', 1.5, 0.16, 0.2, DX - 2.5, 2.55, -0.84);
    for (const [x, y, w, h] of [[-0.35, 1.0, 1.1, 1.4], [-2.3, 3.5, 0.9, 1.3], [-0.4, 3.5, 0.9, 1.3]]) {
      B.plane(flat(INK), w + 0.14, h + 0.14, DX + x, y + h / 2, -0.89); B.plane(flat('#f7d27e'), w, h, DX + x, y + h / 2, -0.88);
      B.box('#f1e8d4', 0.05, h, 0.03, DX + x, y + h / 2, -0.87, { noEdge: true }); B.box('#f1e8d4', w + 0.3, 0.1, 0.2, DX + x, y - 0.05, -0.82);
    }
    B.box(flat(INK), 0.74, 0.6, 0.04, DX - 1.38, 2.38, -0.88, { noEdge: true });
    B.plane(label(['40'], { w: 400, h: 320, bg: '#f3e6c2', pad: 0.12 }), 0.66, 0.52, DX - 1.38, 2.38, -0.855);
    for (const [x, w, h] of [[-6.0, 5.2, 4.6], [3.8, 5.6, 5.0], [9.6, 5.4, 4.2], [-11.6, 5.6, 5.2]]) {
      B.box(toon('#2f4f7c'), w, h, 0.5, DX + x, h / 2, -1.5, { hull: 0.03 });
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) B.plane(flat('#5f86b4'), 0.8, 1.0, DX + x - 1.1 + i * 2.2, 1.4 + j * 1.9, -1.24);
    }
    // the cesspool: brick box, x -1.5..0.1, y -1.4..-3.4, its well-side wall crumbling
    B.plane(flat('#1b2b48'), 1.3, 1.9, DX - 0.7, -2.4, 0.02);
    B.plane(flat('#7a5a30'), 1.22, 1.22, DX - 0.7, -2.58, 0.03);
    B.plane(flat('#9a7440'), 1.22, 0.07, DX - 0.7, -1.97, 0.035);
    wbox(B, brick, 0.22, 2.0, 0.34, DX - 1.39, -2.4, 0.17, { hull: 0.02 });
    wbox(B, brick, 1.6, 0.22, 0.34, DX - 0.7, -3.29, 0.17, { hull: 0.02 });
    wbox(B, brick, 0.62, 0.2, 0.34, DX - 1.19, -1.3, 0.17, { hull: 0.02 });
    wbox(B, brick, 0.5, 0.2, 0.34, DX - 0.15, -1.3, 0.17, { hull: 0.02 });
    wbox(B, brick, 0.22, 1.2, 0.34, DX - 0.01, -2.0, 0.17, { hull: 0.02 });
    const rr = rng(6);
    for (let i = 0; i < 4; i++) B.box(i % 2 ? '#c8704a' : '#b5654a', 0.24, 0.13, 0.3, DX + 0.02 + rr() * 0.1, -2.68 - i * 0.165, 0.17, { rz: (rr() - 0.5) * 0.5, hull: 0.014 });
    // the house drain down into it
    B.box('#d9a07a', 0.2, 1.24, 0.24, DX - 0.62, -0.68, 0.12, { hull: 0.016 });
    B.box(stone, 0.5, 0.12, 0.4, DX - 0.62, 0.06, -0.25, { hull: 0.012 });
    B.box(flat('#1b2b48'), 0.26, 0.02, 0.2, DX - 0.62, 0.125, -0.25, { noEdge: true });
    // the well: brick shaft under the pump, x 1.0..2.5
    B.plane(flat('#1b2b48'), 1.02, 5.5, DX + 1.75, -2.8, 0.02);
    B.plane(flat('#3fb6e0'), 1.02, 1.2, DX + 1.75, -5.0, 0.03);
    B.plane(flat('#a8e4f6'), 1.02, 0.06, DX + 1.75, -4.4, 0.035);
    wbox(B, brickD, 0.25, 3.3, 0.34, DX + 1.125, -1.87, 0.17, { hull: 0.02 });
    wbox(B, brickD, 0.25, 1.75, 0.34, DX + 1.125, -4.73, 0.17, { hull: 0.02 });
    wbox(B, brickD, 0.25, 5.4, 0.34, DX + 2.375, -2.92, 0.17, { hull: 0.02 });
    B.box(flat('#6b4a2a'), 0.25, 0.34, 0.3, DX + 1.125, -3.69, 0.15, { noEdge: true });
    // spoil on the trench floor, a lantern
    for (const [x, z, s] of [[-2.6, 1.6, 0.9], [2.9, 1.9, 0.8], [-1.9, 2.6, 0.6], [1.6, 2.8, 0.5]]) B.sph('#46608e', s, DX + x, FLOOR - s * 0.35, z, { sx: 1.3, sy: 0.8, sz: 1, hull: 0.03 });
    B.box('#d9a93c', 0.2, 0.3, 0.2, DX + 2.5, FLOOR + 0.35, 1.2, { hull: 0.014 }); B.sph(flat('#ffe9a8'), 0.08, DX + 2.5, FLOOR + 0.36, 1.31);
    DG.add(B.build({ cast: false }));
    const dp = makePump({ base: false });
    dp.g.position.set(DX + 1.75, 0, -0.45);
    DG.add(dp.g);
    // the seep: a brown stain from the crumbling wall to the well, then drips
    const stain = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.3), flat('#6b4a2a'));
    stain.position.x = 0.54;
    seep.add(stain);
    seep.position.set(DX + 0.08, -2.95, 0.045);
    seep.rotation.z = Math.atan2(-0.72, 0.95);
    DG.add(seep);
    for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), flat('#8a6234')); DG.add(m); drops.push(m); }
    plume = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: '#7a5a30', transparent: true, opacity: 0.8 }));
    plume.position.set(DX + 1.62, -4.78, 0.04);
    DG.add(plume);
    // the earth still covering the spot, until the diggers clear it
    const cb = new Batch();
    cb.box(toon('#46608e'), 1.5, 1.5, 0.2, 0, 0, 0, { hull: 0.03 });
    cb.sph('#4d6896', 0.5, -0.4, 0.5, 0.1, { hull: 0.03 }); cb.sph('#3a527c', 0.45, 0.4, -0.3, 0.12, { hull: 0.03 });
    cover.add(cb.build({ cast: false }));
    DG.add(cover);
    // the bucket's water and the blob going down the drain
    const pour = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1, 0.07), flat('#b9a888'));
    pour.position.y = -0.5;
    pourG.add(pour);
    DG.add(pourG);
    pipeBlob = new THREE.Mesh(new THREE.CircleGeometry(0.085, 12), flat('#8a6234'));
    DG.add(pipeBlob);
  }
  const lblCess = plaque(DG, ['CESSPOOL'], 1.2, 0.36, DX - 0.72, -1.66, 0.42, {});
  const lblWellD = plaque(DG, ['WELL'], 0.95, 0.38, DX + 1.75, -1.95, 0.42, { bg: '#8fd4ee' });
  const lbl3ft = new THREE.Group();
  {
    const b = new Batch(), red = flat('#e8392c');
    b.box(red, 0.86, 0.06, 0.03, 0, 0, 0, { noEdge: true });
    for (const sg of [-1, 1]) { b.box(red, 0.06, 0.34, 0.03, sg * 0.43, 0, 0, { noEdge: true }); }
    lbl3ft.add(b.build({ cast: false }));
    plaque(lbl3ft, ['UNDER 3 FEET'], 1.9, 0.42, 0, 0.72, 0.05, { bg: '#e8392c', fg: '#fff6e6' });
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.02), flat('#e8392c'));
    stem.position.y = 0.26;
    lbl3ft.add(stem);
    lbl3ft.position.set(DX + 0.55, -1.72, 0.45);
    DG.add(lbl3ft);
  }
  const spade = new THREE.Group();
  { const b = new Batch(); b.cyl(toonMap(woodTex('#a9794d', 6, 1)), 0.03, 0.03, 1.1, 0, 0.15, 0, { seg: 8, hull: 0.01 }); b.box('#9aa4ac', 0.26, 0.34, 0.03, 0, -0.56, 0, { hull: 0.012 }); b.box(toonMap(woodTex('#a9794d', 6, 1)), 0.2, 0.05, 0.05, 0, 0.7, 0, { hull: 0.01 }); spade.add(b.build()); DG.add(spade); }
  const spade2 = spade.clone();
  spade2.position.set(DX + 0.72, FLOOR + 0.62, 0.45); spade2.rotation.z = -0.12;
  DG.add(spade2);
  const digA = regChar(DG, sets.digA, DX - 0.85, FLOOR, 0.6, 0, (t) => {
    const found = smooth((t - W.found + 0.2) / 0.3), dig = Math.sin(t * 7.5) * (1 - found);
    digA.pose({ hip: -0.04 * Math.abs(dig), lean: 0.1 * dig - 0.05 * found, head: lerp(-0.1, 0.18, found), armR: { x: 0.36 + 0.06 * dig, y: 1.05 + 0.12 * dig, bend: 1 }, armL: { x: 0.14 + 0.06 * dig, y: 0.82 + 0.12 * dig, bend: -1 },
      mouth: found > 0.5 ? 'o' : 'smile', blink: false });
    spade.position.set(DX - 0.85 + 0.34 + 0.08 * dig, FLOOR + 0.78 + 0.12 * dig, 0.66);
    spade.rotation.z = -0.5 - 0.25 * dig;
  });
  const digB = regChar(DG, sets.digB, DX + 0.12, FLOOR, 0.65, 0, (t) => {
    const found = smooth((t - W.found + 0.1) / 0.3);
    digB.pose({ hip: 0.006 * Math.sin(t * 2.4), lean: -0.06 * found, head: 0.16 * found, armR: found > 0.3 ? { x: 0.4, y: lerp(1.1, 1.66, found) + 0.02 * Math.sin(t * 7), bend: 1 } : { x: 0.3, y: 1.0, bend: 1 }, armL: { hang: -0.12 },
      mouth: found > 0.5 ? 'open' : 'smile', blink: false });
  });
  const mBucket = makeBucket();
  const mum = regChar(DG, sets.mum, DX - 1.32, 0, -0.42, 0, (t) => {
    const tip = smooth((t - W.tipped + 0.3) / 0.35), wk = clamp01((t - 62.45) / 0.75);
    mum.g.visible = t > 62.4;
    mum.g.position.x = lerp(DX - 2.45, DX - 1.32, wk);
    if (wk < 1) { stepDir(mum, 1); mum.pose({ ...walkPose(t * 1.9), armR: { x: 0.3, y: 0.95, bend: 1 }, mouth: 'smile', blink: false }); upright(mum, 1, mBucket); return; }
    mum.body.scale.x = 1;
    mum.pose({ hip: 0.006 * Math.sin(t * 2.3), lean: 0.08 * tip, head: 0.08, armR: { x: lerp(0.3, 0.5, tip), y: lerp(0.95, 1.12, tip), bend: 1 }, armL: { x: lerp(-0.12, 0.3, tip), y: lerp(0.9, 0.98, tip), bend: -1 }, mouth: 'smile', blink: blinkAt(t) });
    upright(mum, 1, mBucket, -1.9 * tip);
  });
  mum.arms[1].hand.add(mBucket);
  anims.push((t) => {
    if (!DG.visible) return;
    const u = smooth((t - W.found + 0.25) / 0.45);
    cover.position.set(DX + 0.55, -3.3 - 2.6 * u * u, 0.3); cover.rotation.z = -0.5 * u; cover.visible = false;
    const s = smooth((t - W.found) / 0.9);
    seep.visible = s > 0.001; seep.scale.set(Math.max(s, 0.001), 1, 1);
    drops.forEach((m, i) => {
      const k = ((t - W.leak) * 0.7 + i / drops.length) % 1, on = t > W.leak + i * 0.12;
      m.visible = on;
      if (k < 0.55) { const a = k / 0.55; m.position.set(DX + lerp(0.1, 1.2, a), lerp(-2.95, -3.72, a) + 0.03 * Math.sin(a * 20 + i), 0.06); }
      else { const a = (k - 0.55) / 0.45; m.position.set(DX + 1.32 + 0.04 * i * a, lerp(-3.75, -4.42, a * a), 0.06); }
    });
    const pl = smooth((t - W.leak - 0.6) / 2.5);
    plume.visible = pl > 0.01; plume.scale.set(0.3 + 0.9 * pl, 0.25 + 0.75 * pl, 1);
    showAt(lblCess, t, W.cesspool); showAt(lbl3ft, t, W.three - 0.1); showAt(lblWellD, t, W.well - 0.1);
    if (t > 61.95) for (const l of [lblCess, lbl3ft, lblWellD]) { const k = 1 - smooth((t - 61.95) / 0.25); l.visible = k > 0.01; l.scale.setScalar(Math.max(k, 0.001)); } // gone before the camera climbs to the street
    const pr = clamp01((t - W.tipped) / 0.25), end = clamp01((t - W.tipped - 0.75) / 0.2);
    pourG.visible = pr > 0 && end < 1;
    pourG.position.set(DX - 0.66, 1.0 - 0.9 * end, -0.3); pourG.scale.set(1, Math.max(0.01, (pr - end) * 0.9), 1);
    const pb = clamp01((t - W.tipped - 0.3) / 0.7);
    pipeBlob.visible = pb > 0 && pb < 1; pipeBlob.position.set(DX - 0.62, lerp(-0.1, -1.9, pb), 0.26);
  });

  // ---- the camera
  const shots = [

    path({
      name: 'place 4 (shot 11): the diggers, up to the leak between cesspool and well, up to the bucket at number 40',
      from: 56.97, to: 64.68,
      T: [56.97, 58.40, 60.40, 61.60, 63.30, 64.68],
      pos: [[299.7, -4.5, 3.4], [299.9, -4.2, 3.6], [300.5, -3.3, 4.4], [300.5, -3.2, 4.4], [299.6, 1.1, 2.7], [299.6, 1.2, 2.6]],
      look: [[299.7, -4.6, 0.0], [300.0, -4.1, 0.0], [300.5, -3.3, 0.0], [300.5, -3.2, 0.0], [299.3, 1.0, -0.4], [299.3, 1.1, -0.4]],
      k: 5, light: LIGHT.BLUEPRINT, shadow: 12, fogD: [40, 140],
    }),
  ];

  const camV = new THREE.Vector3();
  function update(t, camPos) {
    camV.copy(camPos);
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn } of chars) {
      const by = typeof baseYaw === 'function' ? baseYaw(t) : baseYaw;
      c.face(camV, by);
      if (fn) fn(t);
      c.face(camV, by);
    }
  }
  return { g, update, shots };
}
