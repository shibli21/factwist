// 009, place: the royal hall, London 1660: throne, the Royal Society table (left), the anvil (right). Built in world coordinates (origin [0, 0, 0]); moved unchanged from the old scene.js.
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

const HALL = { key: '#ffe6bc', keyI: 2.0, sky: '#fff0d6', gnd: '#9a7a62', hemiI: 1.5, fog: '#ecd9b6', dome: '#fff1dc' };

export function buildHall() {
  // flat head props (crown, wig) drawn behind or over the cutout head
  const wig = (c, color, long = 0.5) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), flat(color)), o = new THREE.Mesh(new THREE.CircleGeometry(0.385, 20), flat(INK));
    for (const x of [m, o]) { x.scale.set(0.98, 1 + long, 1); x.position.set(0, 0.27 - long * 0.2, x === m ? -0.006 : -0.008); c.neck.add(x); }
  };
  const crown = (c) => {
    const s = new THREE.Shape();
    s.moveTo(-0.22, 0); s.lineTo(-0.25, 0.26); s.lineTo(-0.12, 0.13); s.lineTo(0, 0.3); s.lineTo(0.12, 0.13); s.lineTo(0.25, 0.26); s.lineTo(0.22, 0); s.closePath();
    const a = new THREE.Mesh(new THREE.ShapeGeometry(s), flat('#f5be32')), b = new THREE.Mesh(new THREE.ShapeGeometry(s), flat(INK));
    a.position.set(0, 0.5, 0.012); b.position.set(0, 0.485, 0.01); b.scale.set(1.14, 1.16, 1);
    const j = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), flat('#e8392c'));
    j.position.set(0, 0.585, 0.014);
    c.neck.add(b, a, j);
  };

  const kingSet = makeSet({ skin: '#f6dfc6', hair: '#2e2622', jacket: '#8a2f3a', tie: '#f5be32', eye: 'calm', look: -0.5, seed: 11 });
  const princeSet = makeSet({ skin: '#f5dcc2', hair: '#3a2c24', jacket: '#2f5f86', tie: '#e9e2d0', eye: 'smug', look: 0.6, seed: 12 });
  const guardSet = makeSet({ skin: '#f0d0ae', hair: '#5a3c28', jacket: '#b5452f', tie: '#f5be32', hat: 'cap', hatColor: '#3a3a44', eye: 'stern', look: 0.7, seed: 13 });
  const guardWide = makeSet({ skin: '#f0d0ae', hair: '#5a3c28', jacket: '#b5452f', tie: '#f5be32', hat: 'cap', hatColor: '#3a3a44', eye: 'wide', look: 0.7, seed: 13 });
  const schA = makeSet({ skin: '#f4d8ba', hair: '#6d6760', jacket: '#3a3440', tie: '#e9e2d0', glasses: true, eye: 'calm', look: 0.6, seed: 14 });
  const schB = makeSet({ skin: '#f6e0c6', hair: '#4a3a2f', jacket: '#4a4458', tie: '#e9e2d0', eye: 'wide', look: 0.5, seed: 15 });
  const courtSets = [
    makeSet({ skin: '#f6dfc6', hair: '#e9e2d0', jacket: '#3f8a6a', tie: '#f5be32', eye: 'happy', look: 0.4, seed: 21 }),
    makeSet({ skin: '#f4d8ba', hair: '#e9e2d0', jacket: '#7a4a8a', tie: '#e9e2d0', eye: 'happy', look: -0.3, seed: 22 }),
    makeSet({ skin: '#f5dcc2', hair: '#e9e2d0', jacket: '#c9862e', tie: '#8a2f3a', eye: 'happy', look: -0.6, seed: 23 }),
  ];
  const someoneSet = makeSet({ skin: '#f6dfc6', hair: '#8a5a34', jacket: '#2f6f6a', tie: '#f5be32', eye: 'smug', look: -0.7, seed: 24 });
  // =============================================================================
  // THE ROYAL HALL
  // =============================================================================
  const { p: HL, regChar, anims, update } = makePlace('hall');
  const AX = 3.5, AZ = 0.2, ATOP = 0.97, DS = 0.11;
  {
    const B = new Batch();
    const wall = toonMap(plasterTex('#e6d3ae', 5)), wood = toonMap(woodTex('#7a5234', 4, 3)), stone = toonMap(stoneTex('#cfc4ac', 3, [2, 4]));
    B.box(toonMap(floorTex()), 14, 0.2, 11, 0, -0.1, 0.8, { noEdge: true });
    B.box(toon('#9a2f3a'), 2.4, 0.02, 8.5, 0, 0.012, 1.0, { noEdge: true }); // carpet
    B.box(toon('#f5be32'), 2.0, 0.022, 8.5, 0, 0.014, 1.0, { noEdge: true });
    B.box(toon('#9a2f3a'), 1.8, 0.024, 8.5, 0, 0.016, 1.0, { noEdge: true });
    // back wall with two tall arched windows
    B.box(wall, 14, 7, 0.3, 0, 3.5, -4.15, { noEdge: true });
    B.box(wall, 0.3, 7, 11, -7.0, 3.5, 0.8, { noEdge: true });
    B.box(wall, 0.3, 7, 11, 7.0, 3.5, 0.8, { noEdge: true });
    B.box(toon('#efe6d0'), 14, 0.2, 11, 0, 7.05, 0.8, { noEdge: true });
    B.box(wood, 14, 1.1, 0.08, 0, 0.55, -3.97, { noEdge: true }); // panelling
    B.box(wood, 14, 0.12, 0.12, 0, 1.14, -3.95, { noEdge: true });
    for (const wx of [-2.2, 2.2]) {
      B.plane(flat('#bfe6ff'), 1.3, 3.2, wx, 3.2, -3.98);
      B.add(new THREE.CircleGeometry(0.65, 20, 0, Math.PI), flat('#bfe6ff'), TM(wx, 4.8, -3.98));
      B.plane(flat('#eaf7ff'), 1.3, 1.2, wx, 2.2, -3.975);
      B.box(stone, 0.12, 3.9, 0.12, wx, 3.5, -3.93, { noEdge: true });
      for (const y of [2.4, 3.4, 4.4]) B.box(stone, 1.3, 0.09, 0.12, wx, y, -3.93, { noEdge: true });
      for (const dx of [-0.72, 0.72]) B.box(stone, 0.16, 3.4, 0.2, wx + dx, 3.2, -3.9, { hull: 0.012 });
      B.add(new THREE.TorusGeometry(0.72, 0.09, 6, 20, Math.PI), stone, TM(wx, 4.8, -3.9));
      B.box(stone, 1.7, 0.14, 0.3, wx, 1.52, -3.88, { hull: 0.012 });
    }
    // columns
    for (const cx of [-5.6, 5.6]) for (const cz of [-3.2, 1.2]) {
      B.cyl(stone, 0.3, 0.32, 6.2, cx, 3.3, cz, { seg: 14, hull: 0.02, noEdge: true });
      B.box(stone, 0.8, 0.3, 0.8, cx, 0.15, cz, { hull: 0.02 });
      B.box(stone, 0.8, 0.3, 0.8, cx, 6.55, cz, { hull: 0.02 });
    }
    // dais and throne
    B.box(toon('#8a2f3a'), 3.2, 0.3, 1.9, 0.4, 0.15, -3.0, { hull: 0.02 });
    B.box(wood, 1.2, 0.5, 0.9, 0.5, 0.55, -3.35, { hull: 0.02 });
    B.box(toon('#b5452f'), 1.0, 0.1, 0.8, 0.5, 0.85, -3.32, { noEdge: true });
    B.box(wood, 1.3, 2.3, 0.16, 0.5, 1.45, -3.82, { hull: 0.02 });
    B.box(toon('#b5452f'), 0.95, 1.4, 0.05, 0.5, 1.75, -3.72, { noEdge: true });
    for (const dx of [-0.62, 0.62]) { B.box(wood, 0.14, 0.4, 0.9, 0.5 + dx, 0.98, -3.35, { hull: 0.015 }); B.sph('#f5be32', 0.11, 0.5 + dx, 2.7, -3.82, { hull: 0.012 }); }
    // banner LONDON 1660 over the throne
    B.box(wood, 3.3, 0.1, 0.1, 0, 4.92, -3.85, { hull: 0.012 });
    B.box(flat(INK), 3.0, 1.3, 0.04, 0, 4.22, -3.88, { noEdge: true });
    B.plane(label(['LONDON', '1660'], { w: 1024, h: 430, bg: '#8a2f3a', fg: '#f6e3a6' }), 2.9, 1.2, 0, 4.22, -3.85);
    // the Royal Society corner: table, books, plaque
    B.box(wood, 1.9, 0.08, 0.8, -4.1, 0.9, -1.2, { hull: 0.02 });
    for (const [dx, dz] of [[-0.85, -0.3], [0.85, -0.3], [-0.85, 0.3], [0.85, 0.3]]) B.box(wood, 0.09, 0.86, 0.09, -4.1 + dx, 0.43, -1.2 + dz, { noEdge: true });
    for (let i = 0; i < 3; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354'][i], 0.34, 0.07, 0.25, -4.75, 0.975 + i * 0.07, -1.25, { ry: (i - 1) * 0.15, hull: 0.008, noEdge: true });
    B.cyl('#e9e2d0', 0.012, 0.012, 0.36, -4.45, 1.1, -1.4, { rz: 0.5, seg: 5, noEdge: true }); // quill
    B.cyl('#2b2a30', 0.05, 0.06, 0.08, -4.5, 0.98, -1.4, { seg: 8, hull: 0.01 });
    B.box(flat(INK), 2.5, 0.72, 0.04, -4.1, 2.95, -3.97, { noEdge: true });
    B.plane(label(['ROYAL SOCIETY'], { w: 1024, h: 280, bg: '#e9d49a' }), 2.4, 0.62, -4.1, 2.95, -3.94);
    // the anvil on its stump
    B.cyl(toonMap(woodTex('#8a6440', 6, 1)), 0.34, 0.38, 0.5, AX, 0.25, AZ, { seg: 12, hull: 0.02 });
    const iron = toonMap(ironTex('#59636e', 3));
    B.box(iron, 0.5, 0.14, 0.34, AX, 0.57, AZ, { hull: 0.015 });
    B.box(iron, 0.3, 0.2, 0.24, AX, 0.74, AZ, { hull: 0.015 });
    B.box(iron, 0.84, 0.13, 0.34, AX, ATOP - 0.065, AZ, { hull: 0.015 });
    B.cyl(iron, 0.02, 0.06, 0.3, AX + 0.56, ATOP - 0.07, AZ, { rz: -Math.PI / 2, seg: 8, hull: 0.012, noEdge: true });
    // frame of the year board on the right of the back wall
    B.box(wood, 2.3, 1.1, 0.08, 4.3, 3.1, -3.95, { hull: 0.02 });
    HL.add(B.build());
    // foreground: a candle stand and a curtain edge, soft in the bokeh
    const F = new Batch();
    F.cyl('#f5be32', 0.04, 0.12, 1.5, 6.2, 0.75, 2.8, { seg: 8, hull: 0.012 });
    F.cyl('#fbf6e6', 0.04, 0.04, 0.3, 6.2, 1.65, 2.8, { seg: 6 });
    F.sph(flat('#ffd27a'), 0.07, 6.2, 1.88, 2.8, { sy: 1.5 });
    F.box(toon('#8a2f3a'), 0.5, 6.0, 0.3, -6.4, 3.0, 3.2, { hull: 0.02, noEdge: true });
    HL.add(F.build());
  }
  // year board: 1660 flips to 2017
  const years = ['1660', '1760', '1860', '1960', '2017'].map((y, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.9), label([y], { w: 900, h: 386, bg: i === 4 ? '#f5be32' : '#fbf6e6' }));
    m.position.set(4.3, 3.1, -3.9);
    HL.add(m);
    return m;
  });
  anims.push((t) => {
    const k = Math.max(0, Math.min(4, Math.floor((t - W.y350 - 0.25) / 0.38) + 1));
    const idx = t < W.y350 + 0.25 ? 0 : k;
    years.forEach((m, i) => { m.visible = i === idx; });
    const f = ((t - W.y350 - 0.25) / 0.38) % 1;
    years[idx].scale.y = idx > 0 && t < W.y350 + 0.25 + 0.38 * 4 + 0.2 ? 0.55 + 0.45 * smooth(f * 3) : 1;
  });

  // the drop on the anvil, tail towards +x
  const drop = makeDrop(DS);
  drop.g.rotation.z = -Math.PI / 2;
  const DX = AX - 0.2, DY = ATOP + 0.8 * DS;
  drop.g.position.set(DX, DY, AZ + 0.02);
  HL.add(drop.g);
  const TIPX = DX + (TIP_FROM - HEAD_C) * DS;
  const powder = new THREE.Group();
  {
    const b = new Batch();
    b.cyl('#f4f8fb', 0.01, 0.16, 0.07, 0, 0.035, 0, { seg: 12, hull: 0.008, noEdge: true });
    for (let i = 0; i < 9; i++) b.sph('#ffffff', 0.016, 0.24 * Math.cos(i * 2.4), 0.012, 0.1 * Math.sin(i * 2.4), {});
    powder.add(b.build());
    powder.position.set(DX + 0.08, ATOP, AZ + 0.06);
    HL.add(powder);
  }
  const burst = makeBurst(HL, 46, '#ffffff', 0.018, 5, { spread: 1.5, up: 1.3, life: 1.0 });
  const cloud = makePuffs(HL, 7, '#ffffff', 0.1, false, true);
  const sparks = [0, 1, 2].map((i) => makeBurst(HL, 10, '#ffd27a', 0.014, 40 + i, { spread: 1.2, up: 1.0, life: 0.35 }));
  // the sledgehammer: pivots at the guard's hands
  const HITS = [W.hammer + 0.12, W.swings + 0.18, W.swings2 + 0.3];
  const hammer = new THREE.Group();
  {
    const b = new Batch();
    b.cyl(toonMap(woodTex('#a9794d', 6, 1)), 0.03, 0.035, 1.05, 0.5, 0, 0, { rz: -Math.PI / 2, seg: 8, hull: 0.012, noEdge: true });
    b.box(toonMap(ironTex('#6f7a84', 9)), 0.24, 0.22, 0.22, 1.05, 0, 0, { hull: 0.015 });
    hammer.add(b.build());
    HL.add(hammer);
  }
  const dent = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), flat(INK));
  dent.scale.set(1, 0.5, 0.9);
  dent.position.set(1.05, -0.11, 0.07);
  hammer.add(dent);
  const HP = V3(AX - 1.25, 1.2, AZ);
  const swingAngle = (t) => {
    let a = 0.75;
    for (let i = 0; i < HITS.length; i++) {
      const h = HITS[i], dt = t - h;
      if (dt < -1.0 || dt > 1.2) continue;
      if (dt < -0.16) a = lerp(0.75, 2.05, smooth((dt + 1.0) / 0.7));
      else if (dt < 0) a = lerp(2.05, 0.05, Math.pow((dt + 0.16) / 0.16, 2));
      else { const rb = i === 2 ? 1.5 : 1.1; a = dt < 0.25 ? lerp(0.05, rb, smooth(dt / 0.25)) : lerp(rb, 0.75, smooth((dt - 0.25) / 0.7)); }
    }
    return a;
  };
  const guardPose = (c, t) => {
    const a = swingAngle(t), late = t > 60;
    const hx = (HP.x + 0.12 * Math.cos(a) - c.g.position.x) / 1.25, hy = (HP.y + 0.12 * Math.sin(a)) / 1.25;
    const hx2 = (HP.x + 0.42 * Math.cos(a) - c.g.position.x) / 1.25, hy2 = (HP.y + 0.42 * Math.sin(a)) / 1.25;
    const rec = HITS.reduce((m, h) => Math.max(m, t > h ? 1 - clamp01((t - h) / 0.5) : 0), 0);
    if (late) { c.pose({ lean: 0.03, head: 0.16, armR: { hang: 0.1 }, armL: { hang: -0.1 }, mouth: 'o', blink: false }); return; }
    c.pose({ hip: -0.02 * rec, lean: -0.1 * rec + 0.05 * (a - 0.75), head: 0.1 - 0.15 * rec,
      armR: { x: hx2, y: hy2, bend: 1 }, armL: { x: hx, y: hy, bend: 1 }, mouth: rec > 0.2 ? 'o' : 'smile', blink: false });
  };
  const guard = regChar(HL, makeCharacter(guardSet), AX - 1.5, 0, AZ - 0.12, 0.2, (t) => guardPose(guard, t));
  const guardW = regChar(HL, makeCharacter(guardWide), AX - 1.5, 0, AZ - 0.12, 0.2, (t) => guardPose(guardW, t));
  guard.g.scale.setScalar(1.25); guardW.g.scale.setScalar(1.25);
  // "someone" who pinches the tail
  const someone = regChar(HL, makeCharacter(someoneSet), AX + 1.15, 0, AZ - 0.1, -0.25, (t) => {
    const reach = smooth((t - W.pinches + 0.5) / 0.5) * (1 - smooth((t - W.explodes - 0.1) / 0.3));
    const back = smooth((t - W.explodes) / 0.2) * (1 - smooth((t - W.explodes - 1.2) / 0.6));
    const tx = TIPX + 0.06 - someone.g.position.x;
    someone.pose({ hip: 0.01 * Math.sin(t * 2.2), lean: 0.12 * reach - 0.2 * back, head: 0.1 * reach - 0.15 * back,
      armL: reach > 0.02 ? { x: lerp(-0.25, tx, reach), y: lerp(0.85, DY + 0.02 + (t > W.snaps ? 0.08 * (1 - clamp01((t - W.snaps) / 0.3)) : 0), reach), bend: -1 } : { hang: -0.12 },
      armR: back > 0.3 ? { x: 0.5, y: 1.4, bend: 1 } : { hang: 0.14 }, mouth: back > 0.3 ? 'o' : 'smile', blink: Math.abs((t % 3.0) - 1.4) < 0.07 });
  });
  wig(someone, '#8a5a34', 0.2);
  // the court
  const courtPos = [[AX - 0.7, -1.5, 0.15], [AX + 0.35, -1.75, 0], [AX + 1.5, -1.45, -0.2]];
  courtPos.forEach(([x, z, yaw], i) => {
    const c = regChar(HL, makeCharacter(courtSets[i]), x, 0, z, yaw, (t) => {
      const laugh = smooth((t - W.laughs + 0.2) / 0.3) * (1 - smooth((t - W.pinches - 0.6) / 0.6));
      const back = smooth((t - W.explodes) / 0.18) * (1 - smooth((t - W.explodes - 1.4) / 0.8));
      const hit = HITS.slice(1).reduce((m, h) => Math.max(m, t > h ? 1 - clamp01((t - h) / 0.4) : 0), 0);
      c.pose({ hip: 0.03 * laugh * Math.abs(Math.sin(t * 9 + i)) - 0.02 * hit, lean: (i - 1) * 0.04 - 0.22 * back + 0.06 * laugh * Math.sin(t * 9 + i), head: 0.08 * laugh * Math.sin(t * 9 + i * 2) - 0.2 * back,
        armR: laugh > 0.4 ? { x: 0.3, y: 1.15, bend: 1 } : back > 0.3 ? { x: 0.5, y: 1.5, bend: 1 } : { hang: 0.12 },
        armL: back > 0.3 ? { x: -0.5, y: 1.45, bend: -1 } : laugh > 0.4 && i === 1 ? { x: -0.55, y: 1.25, bend: -1 } : { hang: -0.12 },
        mouth: back > 0.3 || hit > 0.4 ? 'o' : laugh > 0.3 ? 'grin' : 'smile', blink: false });
    });
    wig(c, '#f1ead6', 0.18);
  });
  anims.push((t) => {
    const late = t > 60;
    // hammer
    if (late) { hammer.position.set(AX - 0.72, ATOP + 0.11, AZ - 0.07); hammer.rotation.set(0, 0, 0); } else { hammer.position.copy(HP); hammer.rotation.set(0, 0, swingAngle(t)); }
    dent.visible = t > HITS[0];
    const stag = HITS.some((h) => t > h && t < h + 0.7);
    guard.g.visible = !stag && !late; guardW.g.visible = stag || late;
    sparks.forEach((s, i) => s(HITS[i], t, DX, DY + 0.1, AZ + 0.05));
    // the drop: reset for each use of the anvil (hook; court scene; gone after the burst)
    const gone = t > W.explodes;
    const snapped = t > W.snaps && t < 36;
    drop.g.visible = !gone;
    drop.tip.visible = true;
    if (snapped) { const dt = t - W.snaps; drop.tip.rotation.z = -1.4 * Math.min(1, dt * 5); drop.tip.position.y = (TIP_FROM - HEAD_C) + 0.25 * Math.min(1, dt * 4); drop.tip.visible = dt < 0.5; }
    else { drop.tip.rotation.z = 0; drop.tip.position.y = TIP_FROM - HEAD_C; }
    // cracks flash through the glass between the snap and the burst
    const flash = t > W.snaps && !gone ? 0.5 + 0.5 * Math.sin((t - W.snaps) * 40) : 0;
    drop.body.children[0].material = flash > 0.5 ? toon('#ffffff') : toon(GLASS);
    const hitJ = HITS.reduce((m, h) => Math.max(m, t > h ? 1 - clamp01((t - h) / 0.12) : 0), 0);
    drop.g.position.y = DY + 0.004 * hitJ;
    burst(W.explodes, t, DX + 0.1, DY + 0.05, AZ + 0.05, ATOP + 0.01);
    cloud.forEach((p, i) => {
      const dt = t - W.explodes, vis = dt > 0 && dt < 1.5;
      p.visible = vis;
      if (!vis) return;
      const a = i * 0.9;
      p.position.set(DX + 0.1 + Math.cos(a) * 0.5 * Math.min(1, dt * 5), DY + 0.1 + Math.abs(Math.sin(a)) * 0.35 * Math.min(1, dt * 5) + dt * 0.15, AZ + 0.1 + Math.sin(a * 2) * 0.15);
      p.scale.setScalar((0.4 + Math.min(1, dt * 6) * 1.1) * (1 - smooth((dt - 0.6) / 0.9)) + 0.001);
    });
    powder.visible = gone;
    powder.scale.setScalar(pop((t - W.explodes - 0.15) / 0.4));
  });

  // the king, the prince with his tray, the scholars
  const king = regChar(HL, makeCharacter(kingSet), 0.55, 0.3, -2.5, -0.1, (t) => {
    const pt = smooth((t - W.handed + 0.3) / 0.4) * (1 - smooth((t - W.royalSociety - 1.0) / 0.5));
    const puzzled = smooth((t - W.puzzled + 0.3) / 0.3) * (1 - pt);
    king.pose({ hip: 0.008 * Math.sin(t * 2.1), head: 0.12 * puzzled * Math.sin(t * 3) - 0.1 * pt,
      armL: pt > 0.1 ? { x: -0.6, y: 1.15, bend: -1 } : { hang: -0.12 }, armR: puzzled > 0.3 ? { x: 0.12, y: 1.32, bend: 1 } : { hang: 0.12 },
      mouth: puzzled > 0.3 ? 'o' : 'smile', blink: Math.abs((t % 3.3) - 1.2) < 0.07 });
  });
  crown(king);
  wig(king, '#2e2622', 0.3);
  const tray = new THREE.Group();
  {
    const b = new Batch();
    b.box(toon('#6a2f6a'), 0.56, 0.04, 0.36, 0, 0, 0, { hull: 0.012 });
    b.box(toon('#f5be32'), 0.6, 0.02, 0.4, 0, -0.025, 0, { noEdge: true });
    tray.add(b.build());
    for (let i = 0; i < 3; i++) {
      const d = makeDrop(0.062);
      d.g.rotation.set(0, 0, -Math.PI / 2 + 0.15 * (i - 1));
      d.g.rotation.order = 'YXZ';
      d.g.position.set(-0.13, 0.07, -0.12 + i * 0.12);
      tray.add(d.g);
    }
  }
  const prince = regChar(HL, makeCharacter(princeSet), -0.95, 0, -1.7, 0.1, (t) => {
    const walk = smooth((t - W.handed + 0.3) / 1.5);
    prince.g.position.set(lerp(-0.95, -3.3, walk), 0, lerp(-1.7, -1.75, walk));
    const base = walk > 0 && walk < 1 ? walkPose(t * 2.4) : { hip: 0.008 * Math.sin(t * 2.3), lean: 0.03 };
    prince.pose({ ...base, head: 0.05, armR: { x: 0.34, y: 1.02, bend: 1 }, armL: { x: 0.02, y: 1.0, bend: -1 }, mouth: 'smile', blink: Math.abs((t % 2.9) - 1.5) < 0.07 });
    prince.g.visible = t < 40;
  });
  wig(prince, '#3a2c24', 0.35);
  tray.position.set(0.2, 1.1, 0.4);
  tray.rotation.x = 0.6;
  prince.g.add(tray);
  const sch1 = regChar(HL, makeCharacter(schA), -4.3, 0, -2.1, 0.25, (t) => {
    const peer = smooth((t - W.royalSociety + 0.2) / 0.4);
    sch1.pose({ hip: 0.008 * Math.sin(t * 2), lean: 0.1 * peer, head: 0.14 * peer, armR: { x: 0.45, y: lerp(0.95, 1.15, peer), bend: 1 }, armL: { hang: -0.1 }, mouth: peer > 0.5 ? 'o' : 'smile', blink: false });
  });
  const lens = new THREE.Group();
  lens.add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 6, 18), flat(INK)), new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), flat('#cfeff7')));
  const lh = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.02), flat('#7a5234'));
  lh.position.y = -0.18;
  lens.add(lh);
  lens.position.set(0, -0.06, 0.02);
  sch1.arms[1].hand.add(lens);
  const sch2 = regChar(HL, makeCharacter(schB), -5.2, 0, -1.95, 0.35, (t) => {
    sch2.pose({ hip: 0.008 * Math.sin(t * 2.2 + 1), head: 0.1, armL: { x: -0.2, y: 1.25, bend: -1 }, armR: { hang: 0.1 }, mouth: 'o', blink: Math.abs((t % 2.6) - 1.0) < 0.07 });
  });
  const shots = [
    {
      name: 'place 1 (shot 1): close on the anvil as the hammer comes down and bounces off the drop',
      from: 0.00, to: 3.20,
      T: [0.00, 1.70, 3.20],
      pos: [[4.3, 1.5, 1.9], [3.75, 1.36, 1.5], [3.55, 1.32, 1.6]],
      look: [[3.6, 1.1, 0.2], [3.55, 1.1, 0.2], [3.5, 1.12, 0.2]],
      focus: [1.8, 1.35, 1.4], K: [6, 6, 6], light: HALL, shadow: 12, fogD: [30, 90],
    },
    {
      name: 'place 2 (shots 2-4): down from LONDON 1660 to the prince and the king, close on the tray, follow the prince to the Royal Society',
      from: 3.20, to: 17.80,
      T: [3.20, 4.40, 6.20, 8.60, 9.80, 13.20, 14.70, 16.40, 17.80],
      pos: [[0.0, 4.1, 2.6], [0.0, 4.0, 1.8], [-0.3, 1.9, 2.4], [-0.5, 1.6, 1.3], [-0.78, 1.42, -0.35], [-0.72, 1.45, -0.25], [-1.7, 1.8, 2.0], [-3.5, 1.7, 1.4], [-3.95, 1.9, 0.7]],
      look: [[0.0, 4.25, -4.0], [0.0, 4.25, -4.0], [-0.2, 1.5, -2.2], [-0.3, 1.4, -2.2], [-0.78, 1.12, -1.28], [-0.8, 1.12, -1.28], [-1.9, 1.3, -1.8], [-3.9, 1.5, -2.3], [-4.05, 2.2, -3.9]],
      focus: [6.6, 5.8, 4.6, 3.5, 1.0, 1.05, 3.9, 3.3, 3.7], K: [5, 5, 5, 5, 6, 6, 5, 5, 5], light: HALL, shadow: 14, fogD: [30, 90],
    },
    {
      name: 'place 3 (shots 5-7): the strong man swings twice, the court laughs, close on the pinch, the burst, up to the year board',
      from: 17.80, to: 36.25,
      T: [17.80, 19.40, 21.30, 22.70, 24.10, 25.90, 27.60, 29.40, 31.30, 32.70, 34.20, 36.25],
      pos: [[3.0, 1.6, 3.9], [2.8, 1.55, 3.5], [3.0, 1.45, 3.1], [3.55, 1.3, 1.7], [2.9, 1.5, 3.3], [4.0, 1.75, 3.5], [4.1, 1.38, 1.6], [4.15, 1.3, 1.75], [3.9, 1.45, 2.4], [3.7, 1.35, 1.7], [4.1, 2.4, 1.2], [4.3, 3.0, 0.2]],
      look: [[2.9, 1.25, 0.2], [2.8, 1.3, 0.2], [2.9, 1.25, 0.2], [3.5, 1.08, 0.2], [2.85, 1.3, 0.2], [3.9, 1.45, -1.2], [4.0, 1.1, 0.2], [4.0, 1.06, 0.2], [3.7, 1.2, 0.2], [3.55, 1.02, 0.2], [4.3, 2.9, -3.9], [4.3, 3.1, -3.9]],
      focus: [3.6, 3.2, 2.7, 1.6, 2.9, 4.6, 1.45, 1.1, 2.3, 1.6, 5.2, 4.1], K: [5, 5, 5, 6, 5, 5, 6, 6, 5, 6, 5, 5], light: HALL, shadow: 14, fogD: [30, 90],
    },
    {
      name: 'place 6 (shot 11): back in the hall — the dented hammer on the anvil beside a heap of powder',
      from: 61.50, to: 65.27,
      T: [61.50, 63.40, 65.27],
      pos: [[4.5, 1.75, 2.5], [3.95, 1.5, 1.8], [3.8, 1.42, 1.6]],
      look: [[3.5, 1.05, 0.2], [3.5, 1.05, 0.2], [3.5, 1.05, 0.2]],
      focus: [2.6, 1.8, 1.5], K: [6, 6, 6], light: HALL, shadow: 12, fogD: [30, 90],
    },
  ];
  return { g: HL, update, shots };
}
