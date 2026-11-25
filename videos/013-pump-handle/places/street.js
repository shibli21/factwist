// 013, the Broad Street corner, Soho: the pump, two terraces, the side street (shots 1-4, 7, 12). Built in world coordinates (origin [0, 0, 0] in scene.js), as before.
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
const GREY = { key: '#fbf3e2', keyI: 2.0, sky: '#d2deea', gnd: '#a3957f', hemiI: 1.5, fog: '#cfd6da', dome: '#c6ced6' };
const DUSK = { key: '#ffc27a', keyI: 2.15, sky: '#f2b9a2', gnd: '#6b4c62', hemiI: 1.35, fog: '#f3b98a', dome: '#ffcf9f' };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const path = (p) => ({ ...p, focus: p.pos.map((q, i) => dist(q, p.look[i])), K: p.pos.map(() => p.k) });

export function buildCorner() {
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
  // THE CORNER (x = 0): Broad Street runs along x, the side street runs away to -z, the pump stands at the origin
  // =============================================================================
  const ST = g; ST.name = 'street';
  const ZF = -2.4; // front of the far terrace
  const LEFT = [-2.9, -6.9, -10.9, -14.9, -18.9, -22.9], RIGHT = [7.1, 11.1, 15.1, 19.1, 23.1];
  const shutters = [];
  {
    const B = new Batch();
    wbox(B, toonMap(settTex()), 76, 0.3, 66, 0, -0.17, -4, { noEdge: true });
    const flag = toonMap(flagTex());
    for (const [x0, x1, z0, z1] of [[-32, 0.9, ZF, 1.3], [3.5, 32, ZF, 1.3], [-0.9, 0.9, -30, ZF], [3.5, 5.1, -30, ZF], [-32, 32, 9.0, 10.5]]) {
      wbox(B, flag, x1 - x0, 0.14, z1 - z0, (x0 + x1) / 2, -0.07, (z0 + z1) / 2, { hull: 0.012 });
    }
    // the far terrace, either side of the side street
    const Rm = (a) => new THREE.Matrix4().makeRotationY(a);
    [...LEFT, ...RIGHT].forEach((xc, i) => {
      const seed = i + 2, h = house(B, xc, ZF, { seed, dh: xc === 11.1 || xc === -2.9 ? 0 : [0, 0.4, -0.3][i % 3], chim: xc === 11.1 ? -1.6 : 1.6 });
      h.wins.forEach((q, k) => shutters.push({ ...q, col: h.shut, zf: ZF, fixed: xc === 7.1 && k >= 2, seed: seed * 10 + k }));
    });
    // the near terrace across Broad Street (seen in shot 7), the side street and the street ends
    const near = Rm(Math.PI);
    for (let i = -6; i <= 6; i++) { const h = house(B, i * 4, -10.5, { M: near, seed: i + 20, dh: [0.3, 0, -0.2][(i + 6) % 3] }); staticShutters(B, h, -10.5, near, i + 20, 0.72); }
    const lft = Rm(Math.PI / 2), rgt = Rm(-Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const a = house(B, 11.4 + i * 4, -0.9, { M: lft, seed: i + 40, dh: [0.2, -0.3, 0.4, 0][i] }); staticShutters(B, a, -0.9, lft, i + 40, 0.6);
      const b = house(B, -11.4 - i * 4, -5.1, { M: rgt, seed: i + 50, dh: [-0.2, 0.3, 0, 0.5][i] }); staticShutters(B, b, -5.1, rgt, i + 50, 0.6);
    }
    for (const xc of [1.1, 5.1]) { const h = house(B, xc, -25.5, { seed: 60 + Math.round(xc), dh: 0.8 }); staticShutters(B, h, -25.5, null, 61 + Math.round(xc), 0.5); }
    for (const zc of [0, 4, 8]) {
      const a = house(B, -zc, -25.0, { M: lft, seed: 70 + zc, dh: 0.6 }); staticShutters(B, a, -25.0, lft, 70 + zc, 0.6);
      const b = house(B, zc, -25.2, { M: rgt, seed: 80 + zc, dh: 0.5 }); staticShutters(B, b, -25.2, rgt, 80 + zc, 0.6);
    }
    // back rows of roofs, and a church spire
    const r = rng(77), slate = toonMap(slateTex());
    for (const sx of [-1, 1]) for (const gx of [14.1, 18.2, 22.3, 26.4]) for (const gz of [-13, -19.6, -26.2]) {
      const hh = 7.4 + r() * 2.4, x = sx * gx + (sx > 0 ? 0 : -2.0);
      wbox(B, brickM(BRICKS[Math.floor(r() * 5)], 2), 4, hh, 6.4, x, hh / 2, gz, { hull: 0.05 });
      B.box(slate, 4.1, 0.14, 6.5, x, hh + 0.07, gz, { noEdge: true });
      wbox(B, brickM('#9a6a52', 2), 1.2, 1.4, 0.6, x + 1.2, hh + 0.7, gz + 1.0, { hull: 0.04 });
      for (const d of [-0.3, 0.3]) B.cyl('#cf6f44', 0.1, 0.13, 0.4, x + 1.2 + d, hh + 1.6, gz + 1.0, { seg: 8 });
    }
    B.box(toonMap(stoneTex('#c9c0aa', 6)), 3.4, 15, 3.4, 17, 7.5, -34, { hull: 0.06 });
    B.cyl('#5d6a80', 0, 2.5, 9, 17, 19.5, -34, { seg: 4, ry: Math.PI / 4, hull: 0.06 });
    // street furniture
    lampPost(B, 4.1, 0, 0.7, 3.6); lampPost(B, -9.6, 0, 0.8, 3.6); lampPost(B, 15.5, 0, 0.8, 3.6); lampPost(B, -4, 0, 9.4, 3.6); lampPost(B, 8, 0, 9.4, 3.6); lampPost(B, 0.3, 0, -14, 3.6);
    for (const [x, z] of [[-6.2, -1.9], [8.9, -1.95], [9.5, -1.85], [4.6, -7.5], [-5.6, 9.9], [2.2, 9.9], [16.6, -1.9]]) barrel(B, x, 0, z, 1.0);
    for (const [x, z, s, ry] of [[9.2, -1.2, 0.6, 0.3], [-10.2, -1.9, 0.7, 0.1], [4.5, -8.4, 0.7, 0.5], [-0.2, -8.2, 0.6, 0.2], [-9.5, 9.8, 0.7, 0.2], [13.2, -1.8, 0.65, -0.2]]) crate(B, x, 0, z, s, ry);
    // a drain grating by the kerb
    B.box(flat('#3b414d'), 0.7, 0.02, 0.4, 2.2, -0.01, 1.7, { noEdge: true });
    for (let i = 0; i < 5; i++) B.box('#55606a', 0.05, 0.03, 0.4, 1.94 + i * 0.13, 0, 1.7, { noEdge: true });
    ST.add(B.build());
  }
  // shutters on the far terrace: open at first, closing one after another along the row
  for (const q of shutters) {
    const mat = once('shm' + q.col, () => toonMap(shutterTex(q.col))), r = rng(q.seed);
    const never = q.fixed || r() < 0.14, cx = q.x;
    q.at = never ? 1e9 : (cx > 5 ? lerp(W.around + 0.1, W.tenDays + 0.2, clamp01((cx - 5.8) / 12)) + (q.y < 3 ? 0.5 : q.y > 6 ? -0.15 : 0) : W.around + r() * 3.2);
    q.piv = [1, -1].map((side) => {
      const piv = new THREE.Group();
      piv.position.set(cx - side * q.w / 2, q.y + q.h / 2, q.zf + 0.075);
      const m = new THREE.Mesh(new THREE.BoxGeometry(q.w / 2 - 0.01, q.h, 0.05), mat);
      m.position.x = side * (q.w / 4);
      m.castShadow = true;
      piv.add(m);
      ST.add(piv);
      return { piv, side };
    });
  }
  anims.push((t) => {
    for (const q of shutters) {
      const dt = t - q.at, u = dt < 0 ? 0 : dt > 0.3 ? 1 : smooth(dt / 0.22) - 0.07 * Math.sin(Math.PI * clamp01((dt - 0.18) / 0.12));
      for (const { piv, side } of q.piv) piv.rotation.y = -side * (Math.PI - 0.14) * (1 - u);
    }
  });

  // the pump, its handle and the trickle from the spout
  const pump = makePump();
  ST.add(pump.g);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.62, 6), flat('#9fdcf2'));
  stream.position.set(0, 0.77, 0.62);
  ST.add(stream);
  const PIV = V3(0.33, 1.72, 0.13);
  plaque(ST, ['BROAD STREET'], 2.6, 0.56, -2.3, 3.52, ZF + 0.07, { bg: '#f8f2e0', pad: 0.16 });

  // SOHO, LONDON 1854: a cloth banner let down from the parapet on its word
  const banner = new THREE.Group();
  {
    const b = new Batch();
    b.box(toonMap(woodTex('#7a5636', 5, 1)), 3.9, 0.09, 0.09, 0, 0, 0, { hull: 0.012 });
    b.box(flat(INK), 3.7, 2.0, 0.03, 0, -1.02, 0, { noEdge: true });
    b.plane(label(['SOHO, LONDON', '1854'], { w: 900, h: 480, bg: '#f6e9bf', pad: 0.12 }), 3.6, 1.9, 0, -1.02, 0.02);
    banner.add(b.build({ cast: false }));
    banner.position.set(7.1, 8.12, ZF + 0.3);
    ST.add(banner);
  }
  // BAD AIR: a placard on a pole on the roof, and the yellow-green haze
  const badAir = new THREE.Group();
  {
    const b = new Batch();
    b.box(toonMap(woodTex('#7a5636', 5, 1)), 0.09, 2.6, 0.09, 0, -1.25, -0.04, { hull: 0.012 });
    badAir.add(b.build());
    plaque(badAir, ['BAD AIR'], 1.75, 0.66, 0, 0.1, 0, { bg: '#e2dc5e' });
    badAir.position.set(12.25, 11.05, -4.6);
    ST.add(badAir);
  }
  const hazeMat = new THREE.MeshBasicMaterial({ color: '#cdd24e', transparent: true, opacity: 0.3, depthWrite: false });
  const hazeGeo = new THREE.SphereGeometry(1, 14, 10);
  const hazeBank = [], hazePuff = [];
  {
    const r = rng(91);
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(hazeGeo, hazeMat);
      m.userData = { x: -26 + r() * 52, y: 11.5 + r() * 4, z: -8 - r() * 20, sx: 6 + r() * 7, sy: 1.1 + r() * 1.3, sz: 4 + r() * 4, ph: r() * TAU };
      m.renderOrder = 5;
      ST.add(m);
      hazeBank.push(m);
    }
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(hazeGeo, hazeMat);
      m.userData = { x: [9.5, 12.9, 14.2, 11.0, 15.6, 8.6, 13.4][i % 7] + (r() - 0.5) * 0.6, z: [-5.0, -6.4, -5.2, -8.6, -7.4, -9.8, -10.5][i % 7], ph: r(), sp: 0.3 + r() * 0.2 };
      m.renderOrder = 5;
      ST.add(m);
      hazePuff.push(m);
    }
  }
  anims.push((t) => {
    for (const m of hazeBank) { const u = m.userData; m.position.set(u.x + 1.2 * Math.sin(t * 0.25 + u.ph), u.y + 0.3 * Math.sin(t * 0.4 + u.ph * 2), u.z); m.scale.set(u.sx, u.sy, u.sz); }
    for (const m of hazePuff) {
      const u = m.userData, k = (t * u.sp + u.ph) % 1;
      m.visible = t < 15.5;
      m.position.set(u.x + 0.5 * Math.sin(k * 5 + u.ph * 9), 10.2 + k * 4.2, u.z);
      m.scale.setScalar(0.3 + 1.3 * Math.sin(Math.PI * Math.min(1, k * 1.15)));
    }
  });

  // chalk lines from the doors to the pump (a picture of what Snow found, shot 4 only)
  const chalk = [];
  {
    const mat = new THREE.MeshBasicMaterial({ color: '#fbf8ec', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const srcs = [[-8.0, -2.0, W.water + 0.3], [-4.0, -2.0, W.door2 + 0.4], [-12.0, -2.0, 20.3], [6.0, -2.0, 20.42], [10.0, -2.0, 20.54], [7.1, 10.0, 20.66], [3.1, 10.0, 20.78],
      [-0.9, 10.0, 20.9], [-4.9, 10.0, 21.02], [-8.9, 10.0, 21.14], [-0.3, -10.3, 21.26], [4.4, -12.5, 21.38]];
    for (const [sx, sz, at] of srcs) {
      const dx = -sx, dz = 0.3 - sz, len = Math.hypot(dx, dz) - 1.15;
      const grp = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.1), mat);
      m.rotation.x = -Math.PI / 2; m.position.x = len / 2;
      grp.add(m);
      grp.position.set(sx, 0.016, sz);
      grp.rotation.y = Math.atan2(-dz, dx);
      ST.add(grp);
      chalk.push({ grp, at });
    }
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.22, 40), mat);
    ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.018, 0.3);
    ST.add(ring);
    anims.push((t) => {
      const on = t > 14.7 && t < 23;
      for (const { grp, at } of chalk) { const u = smooth((t - at) / 0.55); grp.visible = on && u > 0.001; grp.scale.set(Math.max(u, 0.001), 1, 1); }
      const u = pop((t - W.bsPump + 0.1) / 0.3);
      ring.visible = on && u > 0.01; ring.scale.setScalar(u);
    });
  }

  // ---- people at the corner ----
  const listProp = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.6), new THREE.MeshBasicMaterial({ map: listTex(), side: THREE.DoubleSide })); m.geometry.translate(0, -0.26, 0); const h = new THREE.Group(); h.add(m); h.position.z = 0.02; return h; };
  const snowList = listProp();
  const XA = -7.0, XB = -3.0;
  const snow = regChar(ST, sets.snow, -1.2, 0, 0.45, (t) => (t > 31 && t < 40 ? Math.PI : 0), (t) => { // shot 7 is seen from the side street, so he turns round
    const c = snow;
    c.body.scale.x = 1;
    c.g.visible = t < 13 || (t > 14.6 && t < 22.7) || (t > 31.3 && t < 39.4);
    snowList.visible = t > 14;
    if (t < 13) { // shot 1: he points at the pump handle
      c.g.position.set(-1.2, 0, 0.45);
      const jab = 1 - clamp01(Math.abs(t - W.handle - 0.1) / 0.4);
      c.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: 0.04 + 0.05 * jab, head: 0.06, armR: { x: 0.52 + 0.06 * jab, y: 1.4 + 0.08 * jab, bend: 1 }, armL: { hang: -0.12 },
        mouth: t < 4.5 && (t * 4.5) % 1 < 0.5 ? 'open' : 'smile', blink: blinkAt(t) });
    } else if (t < 23) { // shot 4: door to door
      const w1 = clamp01((t - 17.3) / 1.75), w2 = clamp01((t - 20.0) / 1.35);
      const x = w2 > 0 ? lerp(XB, -1.25, w2) : lerp(XA, XB, w1), z = w2 > 0 ? lerp(-1.5, 0.35, smooth(w2)) : -1.5;
      c.g.position.set(x, 0, z);
      if ((w1 > 0 && w1 < 1) || (w2 > 0 && w2 < 1)) { stepDir(c, 1); c.pose({ ...walkPose(t * 2.3), armR: { x: 0.3, y: 1.0, bend: 1 }, mouth: 'smile', blink: false }); }
      else {
        const knock = (t > 15.5 && t < 16.3) || (t > 19.05 && t < 19.75) ? Math.max(0, Math.sin(t * 28)) : 0;
        const point = w2 >= 1 ? smooth((t - W.bsPump + 0.35) / 0.3) : t < 17.3 ? smooth((t - W.water + 0.3) / 0.3) : 0;
        c.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: 0.03 * point - 0.04 * knock, head: w2 >= 1 ? 0.08 : -0.06,
          armL: knock > 0 || (t > 15.3 && t < 16.4) || (t > 18.95 && t < 19.8) ? { x: -0.44 - 0.07 * knock, y: 1.34, bend: -1 } : { hang: -0.12 },
          armR: point > 0.3 ? { x: 0.55, y: lerp(1.0, 1.25, point), bend: 1 } : { x: 0.3, y: 1.02, bend: 1 },
          mouth: (t > W.snow - 0.3 && t < W.water + 0.3 && (t * 4.5) % 1 < 0.5) ? 'open' : 'smile', blink: blinkAt(t) });
      }
    } else { // shot 7: he watches the handle go
      c.g.position.set(-1.5, 0, -0.4);
      const say = t > W.snowSaid - 0.1 && t < W.snowSaid + 1.0;
      c.pose({ hip: 0.008 * Math.sin(t * 2.4), head: say ? 0.1 * Math.sin((t - W.snowSaid) * 9) : -0.05, armR: say ? { x: 0.42, y: 1.05, bend: 1 } : { x: 0.3, y: 1.0, bend: 1 }, armL: { hang: -0.12 },
        mouth: say && (t * 4.5) % 1 < 0.5 ? 'open' : 'smile', blink: blinkAt(t) });
    }
    upright(c, 1, snowList);
  });
  snow.arms[1].hand.add(snowList);

  const beadle = regChar(ST, sets.beadle, -2.1, 0, 0.3, 0.1, (t) => {
    beadle.g.visible = t < 13;
    const st = smooth((t - W.handle - 0.2) / 0.4);
    beadle.pose({ hip: 0.008 * Math.sin(t * 2.1 + 1), lean: -0.05 * st, head: lerp(0.04, -0.1, st), armL: t > 2.6 ? { x: -0.14, y: 1.55 + 0.02 * Math.sin(t * 6), bend: -1 } : { hang: -0.1 }, armR: { hang: 0.14 },
      mouth: st > 0.5 ? 'o' : 'smile', blink: false });
  });
  const pumper = regChar(ST, sets.pumper, 1.62, 0, 0.2, -0.1, (t) => {
    pumper.g.visible = t < 14.7;
    const s = Math.sin(t * 4.2);
    pumper.pose({ hip: -0.03 - 0.03 * s, lean: 0.05 + 0.03 * s, head: 0.05, armL: { x: -0.42, y: 0.92 + 0.15 * s, bend: -1 }, armR: { hang: 0.12 }, mouth: 'smile', blink: blinkAt(t, 3.3, 1.1) });
  });
  const queue = [[sets.q2, 2.55, 0.5, 9.9], [sets.q3, 3.45, 0.4, 9.2], [sets.q4, 4.35, 0.55, 8.9]].map(([set, x, z, leave], i) => {
    const bucket = makeBucket();
    const c = regChar(ST, set, x, 0, z, -0.1, (t) => {
      const go = Math.max(0, t - leave);
      c.g.visible = t < 14.7 && x + go * 1.7 < 22;
      c.g.position.x = x + go * 1.7;
      if (go > 0) { stepDir(c, 1); c.pose({ ...walkPose(t * 1.9 + i * 0.3), armR: { hang: 0.1 }, mouth: 'smile', blink: false }); }
      else { c.body.scale.x = 1; c.pose({ hip: 0.01 * Math.sin(t * 2 + i * 2), lean: 0.03 * Math.sin(t * 0.9 + i), head: 0.06 * Math.sin(t * 1.1 + i * 1.7), armR: { hang: 0.1 }, armL: i === 1 ? { x: -0.2, y: 0.95, bend: -1 } : { hang: -0.1 }, mouth: 'smile', blink: blinkAt(t, 2.6 + i * 0.4, 1.0) }); }
      upright(c, 1, bucket);
    });
    c.arms[1].hand.add(bucket);
    return c;
  });
  const trough = makeBucket(1.1);
  trough.position.set(0.0, 0.83, 0.62);
  ST.add(trough);

  // shot 3: two doctors on the roof, handkerchiefs to their faces
  const hankie = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })); m.position.z = 0.03; return m; };
  const ROOF = 8.52;
  const doc1 = regChar(ST, sets.doc1, 11.62, ROOF, -3.6, 0, (t) => {
    doc1.g.visible = t > 10.5 && t < 15.2;
    const up = smooth((t - W.doctors + 0.5) / 0.4);
    doc1.pose({ hip: 0.006 * Math.sin(t * 2.2), lean: -0.03, head: -0.08, armL: { x: -0.36, y: lerp(1.2, 1.72, up) + 0.02 * Math.sin(t * 7), bend: -1 }, armR: { x: 0.08, y: 1.2, bend: 1 }, mouth: 'smile', blink: false });
  });
  doc1.arms[1].hand.add(hankie());
  const doc2 = regChar(ST, sets.doc2, 12.88, ROOF, -3.5, 0, (t) => {
    doc2.g.visible = t > 10.5 && t < 15.2;
    const up = smooth((t - W.bad + 0.3) / 0.3);
    doc2.pose({ hip: 0.006 * Math.sin(t * 2.5 + 1), lean: 0.03, head: 0.08, armR: { x: 0.34, y: lerp(1.15, 1.7, up) + 0.02 * Math.sin(t * 8), bend: 1 }, armL: { x: -0.06, y: 1.2, bend: -1 }, mouth: 'smile', blink: false });
  });
  doc2.arms[-1].hand.add(hankie());

  // shot 7: the workman takes the handle off, a woman finds the pump dead, a loaded cart leaves
  const tag = new THREE.Group();
  {
    const b = new Batch();
    b.box('#2c5248', 0.05, 0.3, 0.05, 0, 2.6, 0, { noEdge: true });
    tag.add(b.build());
    plaque(tag, ['8 SEPTEMBER'], 1.5, 0.64, 0, 3.02, 0, { bg: '#fbf6e6', ry: Math.PI, pad: 0.16 });
    ST.add(tag);
  }
  const workman = regChar(ST, sets.workman, 1.3, 0, -0.6, Math.PI, (t) => {
    const c = workman;
    c.g.visible = t > 31.3 && t < 39.4;
    const go = Math.max(0, t - 34.0), off = t > W.off;
    c.g.position.set(1.3 + go * 1.5, 0, -0.6 - Math.min(go, 2) * 0.2);
    if (go > 0) { stepDir(c, 1); c.pose({ ...walkPose(t * 1.8), armL: { x: -0.3, y: 1.0, bend: -1 }, armR: { x: 0.3, y: 1.0, bend: 1 }, mouth: 'smile', blink: false }); return; }
    c.body.scale.x = 1;
    const turn = Math.sin(t * 13) * 0.05;
    c.pose({ hip: 0.008 * Math.sin(t * 2.3), lean: off ? -0.04 : 0.06, head: 0.06, armR: off ? { x: 0.3, y: 1.0, bend: 1 } : { x: 0.5, y: 1.55 + turn, bend: 1 }, armL: off ? { x: -0.3, y: 1.0, bend: -1 } : { x: 0.2, y: 1.3 - turn, bend: -1 }, mouth: off ? 'grin' : 'smile', blink: blinkAt(t) });
  });
  const wBucket = makeBucket();
  const woman = regChar(ST, sets.woman, -4.6, 0, 0.75, Math.PI, (t) => {
    const c = woman;
    c.g.visible = t > 33.6 && t < 39.4;
    const a = clamp01((t - 34.0) / 1.4), b = 0, sad = smooth((t - 36.6) / 0.6); // she stays by the dead pump and her head drops
    c.g.position.set(lerp(-4.8, -0.75, a) - b * 1.5, 0, lerp(-0.6, -0.5, a));
    if (a < 1) { stepDir(c, 1); c.pose({ ...walkPose(t * 1.9), armR: { hang: 0.1 }, mouth: 'smile', blink: false }); }
    else if (b > 0) { stepDir(c, -1); c.pose({ ...walkPose(t * 1.7), armR: { hang: 0.1 }, mouth: 'o', blink: false }); }
    else { c.body.scale.x = 1; c.pose({ hip: 0.006 * Math.sin(t * 2.3), lean: -0.05, head: -0.12 + 0.08 * Math.sin((t - 35.4) * 5) * (1 - sad) - 0.1 * sad, armL: sad > 0.5 ? { hang: -0.1 } : { x: -0.4, y: 1.25, bend: -1 }, armR: { hang: 0.1 }, mouth: 'o', blink: false }); }
    upright(c, 1, wBucket);
  });
  woman.arms[1].hand.add(wBucket);
  const cart = new THREE.Group(), wheels = [];
  {
    const b = new Batch(), wood = toonMap(woodTex('#a9794d', 6, 3)), woodD = toonMap(woodTex('#7a5636', 5, 2));
    b.box(wood, 2.3, 0.1, 1.2, 0, 0.82, 0, { hull: 0.02 });
    for (const z of [-0.62, 0.62]) { b.box(woodD, 2.3, 0.3, 0.06, 0, 1.0, z, { hull: 0.012 }); b.box(woodD, 1.5, 0.07, 0.07, 1.8, 0.95, z * 0.8, { rz: 0.08, hull: 0.012 }); }
    b.box(woodD, 0.08, 0.8, 0.08, -0.9, 0.4, 0, { hull: 0.012 });
    // the load: a chest, a table on its side, a chair, a rolled mattress, bundles
    b.box(toonMap(woodTex('#8a5a3a', 9, 2)), 0.9, 0.6, 0.8, -0.55, 1.2, 0.05, { hull: 0.02 });
    b.box('#c9a66b', 1.0, 0.07, 0.95, 0.45, 1.5, 0, { rz: 1.2, hull: 0.015 });
    for (const z of [-0.4, 0.4]) b.box('#c9a66b', 0.07, 0.7, 0.07, 0.75, 1.75, z, { rz: 1.2, hull: 0.012 });
    b.cyl('#d9cdb4', 0.24, 0.24, 1.1, -0.5, 1.72, 0, { rx: Math.PI / 2, hull: 0.02, seg: 12 });
    b.box('#8a3c34', 0.5, 0.75, 0.06, -0.05, 1.5, -0.3, { rz: 0.1, hull: 0.012 });
    b.sph('#4f8ab0', 0.3, 0.1, 1.15, 0.3, { hull: 0.02 });
    b.sph('#c9703f', 0.26, 0.9, 1.1, -0.2, { hull: 0.02 });
    cart.add(b.build());
    for (const z of [-0.7, 0.7]) {
      const w = new THREE.Group(), wb = new Batch();
      wb.cyl(woodD, 0.56, 0.56, 0.09, 0, 0, 0, { rx: Math.PI / 2, seg: 18, hull: 0.02, noEdge: true });
      wb.cyl('#d9b06b', 0.44, 0.44, 0.1, 0, 0, 0, { rx: Math.PI / 2, seg: 18, noEdge: true });
      for (let i = 0; i < 4; i++) wb.box(woodD, 0.9, 0.07, 0.11, 0, 0, 0, { rz: (i * Math.PI) / 4, noEdge: true });
      w.add(wb.build());
      w.position.set(0, 0.56, z);
      cart.add(w);
      wheels.push(w);
    }
    ST.add(cart);
  }
  const CARTZ = 5.4, cartX = (t) => 6.5 - (t - 32.3) * 2.0;
  const pusher = regChar(ST, sets.pusher, 0, 0, CARTZ, Math.PI, (t) => {
    pusher.g.visible = t > 31.3 && t < 39.4;
    pusher.g.position.set(cartX(t) + 2.75, 0, CARTZ);
    stepDir(pusher, -1);
    pusher.pose({ ...walkPose(t * 1.9), lean: -0.1, armL: { x: -0.42, y: 0.98, bend: -1 }, armR: { x: -0.3, y: 0.98, bend: 1 }, mouth: 'smile', blink: false });
  });
  // shot 12: the Board of Health report, open on the stone step
  const report = new THREE.Group();
  {
    const b = new Batch();
    b.box('#7a2f3a', 1.36, 0.9, 0.06, 0, 0, -0.04, { hull: 0.015 });
    b.box('#f1e6c8', 1.3, 0.85, 0.05, 0, 0, 0, { noEdge: true });
    const mk = (m) => new THREE.MeshBasicMaterial({ map: m });
    b.plane(mk(pageTex('cover', ['GENERAL', 'BOARD OF', 'HEALTH', '*1855'], { w: 600, h: 800, size: 74, rule: true })), 0.63, 0.83, -0.325, 0, 0.03);
    b.plane(mk(pageTex('quote', ['AFTER CAREFUL', 'INQUIRY, WE SEE', 'NO REASON', 'TO ADOPT', 'THIS BELIEF.'], { w: 600, h: 800, size: 62 })), 0.63, 0.83, 0.325, 0, 0.03);
    b.box(flat(INK), 0.012, 0.85, 0.01, 0, 0, 0.03, { noEdge: true });
    report.add(b.build({ cast: false }));
    report.position.set(0, 0.33, 1.03);
    report.rotation.set(-0.77, 0, 0, 'YXZ');
    ST.add(report);
  }
  anims.push((t) => {
    const s1 = t < 14.76, s7 = t > 31.3 && t < 39.4;
    // the handle: pumped in shot 1, unbolted on "off" in shot 7 and carried away, gone at dusk
    const h = pump.handle;
    h.visible = t < 39.4;
    stream.visible = s1; stream.scale.set(1 + 0.3 * Math.sin(t * 8.4), 1, 1 + 0.3 * Math.sin(t * 8.4));
    trough.visible = s1;
    if (s7 && t > W.off) {
      const u = smooth((t - W.off) / 0.4), wx = workman.g.position.x, wz = workman.g.position.z;
      h.position.set(lerp(PIV.x, wx - 0.35, u), lerp(PIV.y, 1.25, u), lerp(PIV.z, wz - 0.15, u)); // it swings down to hang from his hand, on the camera side
      h.rotation.z = lerp(0, -0.75, smooth(u * 2));
    } else {
      h.position.copy(PIV);
      h.rotation.z = s1 ? 0.17 * Math.sin(t * 4.2) : s7 ? 0.03 * Math.sin(t * 26) * clamp01((W.off - t) * 2) : 0;
    }
    const b = pop((t - W.y1854) / 0.5);
    banner.visible = t > W.y1854 - 0.05 && t < 40; banner.scale.set(1, Math.max(b, 0.01), 1);
    badAir.visible = t > 10.5 && t < 15.2; badAir.scale.setScalar(Math.max(pop((t - W.bad + 0.05) / 0.25), 0.001));
    tag.visible = s7; tag.scale.setScalar(Math.max(pop((t - W.nextDay) / 0.3), 0.001));
    tag.rotation.z = 0;
    cart.visible = s7; cart.position.set(cartX(t), 0, CARTZ);
    for (const w of wheels) w.rotation.z = (t * 2.0) / 0.56;
    report.visible = t > 64;
  });

  // ---- the camera
  const shots = [

    path({
      name: 'place 1 (shots 1-3): push past the pump to Snow and the officer, rise along the terrace as shutters close, arrive at the doctors on the roof',
      from: 0.00, to: 14.76,
      T: [0.00, 2.40, 4.70, 6.30, 8.90, 11.00, 12.60, 13.60, 14.76],
      pos: [[2.2, 1.15, 5.8], [0.5, 1.3, 5.1], [-0.3, 1.5, 3.7], [3.6, 2.8, 5.8], [7.2, 4.6, 5.6], [9.2, 6.6, 3.2], [10.7, 9.2, 0.4], [11.3, 9.75, -0.5], [11.8, 9.9, -0.8]],
      look: [[0.3, 1.5, 0.2], [-0.3, 1.5, 0.1], [-1.0, 1.55, 0.2], [7.1, 6.6, -2.4], [9.0, 5.9, -2.4], [14.0, 6.2, -2.4], [12.3, 9.3, -3.4], [12.25, 9.6, -3.6], [12.25, 9.8, -3.6]],
      k: 7, light: GREY, shadow: 24, fogD: [22, 120],
    }),

    path({
      name: 'place 1 (shot 4): close on Snow at a door, track with him door to door, crane up over the chalk lines that meet at the pump',
      from: 14.76, to: 22.48,
      T: [14.76, 17.00, 19.20, 20.60, 21.80, 22.48],
      pos: [[-6.8, 1.35, 1.5], [-6.3, 1.5, 2.0], [-2.7, 1.6, 2.9], [-1.2, 3.4, 4.6], [0.3, 5.2, 5.8], [0.4, 5.4, 5.7]],
      look: [[-7.0, 1.25, -1.5], [-6.6, 1.2, -1.5], [-2.8, 1.5, -1.4], [-1.2, 0.8, -0.2], [-0.2, 0.5, 1.2], [-0.1, 0.5, 1.1]],
      k: 7, light: GREY, shadow: 24, fogD: [22, 120],
    }),

    path({
      name: 'place 1 (shot 7): from the side street — the handle comes off, the woman finds the pump dead, the cart leaves; rest on the pump, the woman and Snow',
      from: 31.52, to: 39.25,
      T: [31.52, 33.50, 35.40, 37.20, 39.25],
      pos: [[1.9, 1.5, -3.6], [1.4, 1.55, -3.4], [1.3, 1.5, -3.7], [1.2, 1.55, -3.6], [1.0, 1.6, -3.5]],
      look: [[0.6, 1.5, 0.0], [0.4, 1.7, 0.0], [-0.6, 1.5, 0.0], [-0.7, 1.5, 0.1], [-0.7, 1.6, 0.1]],
      k: 7, light: GREY, shadow: 24, fogD: [22, 120],
    }),

    path({
      name: 'place 1 (shot 12): dusk — close over the open report propped on the pump step, then back and up to rest on the pump with no handle',
      from: 64.68, to: 71.30,
      T: [64.68, 67.60, 69.60, 71.30],
      pos: [[0.0, 1.5, 2.3], [0.05, 1.55, 2.4], [0.5, 1.5, 3.2], [0.6, 1.5, 3.4]],
      look: [[0.0, 0.15, 0.9], [0.0, 0.2, 0.9], [-0.5, 1.15, 0.2], [-0.7, 1.35, 0.0]],
      k: 6, light: DUSK, shadow: 24, fogD: [22, 120],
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
