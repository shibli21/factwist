// 006, place 4 (x = 180): the tabletop model of the puzzle: two routes, the shortcut drops in, the jam, SLOWER, the shortcut lifted out.
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { INK, rng, toon, toonMap, flat, woodTex, Batch, boxMesh, ironTex, meadowTex } from '@kit/kit.js';
import { makeCharacter } from '@kit/char.js';
import timing from '../timing.json';
import { CAR_COLORS, MODEL, TM, carGroup, charSets, clamp01, curvePts, dialTex, label, lerp, polyline, pop, roadStrip, smooth } from './common.js';

const { W } = timing;

export function buildModel() {
  const chars = [], anims = [];
  const place = (name) => { const p = new THREE.Group(); p.name = name; return p; };
  const regChar = (parent, c, x, y, z, baseYaw = 0, fn = null) => {
    c.g.position.set(x, y, z);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent });
    return c;
  };
  const tagMesh = (parent, lines, w, h, o = {}) => {
    const p = new THREE.Group(), b = new Batch();
    b.box(flat(INK), w + 0.1 * (o.k || 1), h + 0.1 * (o.k || 1), 0.05 * (o.k || 1), 0, 0, 0, { noEdge: true });
    b.plane(label(lines, { w: 900, h: Math.round(900 * h / w), bg: o.bg || '#f5be32', fg: o.fg || INK }), w, h, 0, 0, 0.03 * (o.k || 1));
    p.add(b.build({ cast: false }));
    parent.add(p);
    return p;
  };
  const { workerA, workerB, cabbieStern, cabbieWide, braessSet, strollA, strollB } = charSets();

  // =============================================================================
  // PLACE 4 (x = 180): the tabletop model
  // =============================================================================
  const MD = place('model');
  const MX = 180, MS = 0.42, TOP = 0.92;
  {
    const B = new Batch();
    B.box(toon('#1b3350'), 40, 0.2, 30, MX, -0.1, 2, { noEdge: true });
    B.box(toon('#1f3a5c'), 40, 14, 0.3, MX, 7, -5.0, { noEdge: true });
    const wood = toonMap(woodTex('#8a6440', 6, 3));
    B.box(wood, 3.5, 0.12, 4.3, MX, TOP - 0.11, 0, { hull: 0.02 });
    for (const sx of [-1.55, 1.55]) for (const sz of [-1.95, 1.95]) B.box(wood, 0.14, TOP - 0.17, 0.14, MX + sx, (TOP - 0.17) / 2, sz, { hull: 0.015 });
    for (const dx of [-4.6, 4.6]) { B.box('#2f4f78', 1.4, 0.9, 1.0, MX + dx, 0.45, -1.2, { hull: 0.02 }); B.box('#345a86', 1.0, 0.7, 0.8, MX + dx * 0.95, 1.25, -1.25, { ry: 0.3, hull: 0.02 }); }
    for (const x of [-1.2, 1.2]) { B.cyl('#2b2a30', 0.012, 0.012, 1.6, MX + x, 4.2, 0.2, { seg: 5, noEdge: true }); B.cyl('#f5be32', 0.1, 0.4, 0.24, MX + x, 3.3, 0.2, { seg: 14, hull: 0.012 }); B.sph(flat('#fff0b8'), 0.12, MX + x, 3.2, 0.2); }
    MD.add(B.build());
  }
  const model = new THREE.Group();
  model.position.set(MX, TOP - 0.05, 0);
  model.scale.setScalar(MS);
  MD.add(model);
  const S = [0, 3.6], E = [0, -3.6], A = [-1.5, 0.4], Bn = [1.5, -0.4];
  const leftWide = curvePts([A, [-2.75, -0.6], [-2.7, -2.4], [-1.4, -3.4], E]);
  const rightWide = curvePts([S, [1.4, 3.4], [2.7, 2.4], [2.75, 0.6], Bn]);
  const routeL = polyline([S, A, ...leftWide.slice(1)]);
  const routeR = polyline([...rightWide, E]);
  const routeZ = polyline([S, A, Bn, E]);
  {
    const B = new Batch();
    B.box(toonMap(meadowTex('#7fb85a', 9, [3, 4])), 7.0, 0.12, 8.8, 0, 0.06, 0, { hull: 0.04 });
    const wideMat = toon('#8d93a0'), narrowMat = toon('#5d6270');
    roadStrip(B, wideMat, leftWide, 0.74, 0.15);
    roadStrip(B, wideMat, rightWide, 0.74, 0.15);
    roadStrip(B, narrowMat, [S, A], 0.36, 0.152);
    roadStrip(B, narrowMat, [Bn, E], 0.36, 0.152);
    for (const p of [S, E, A, Bn]) B.cyl(narrowMat, 0.42, 0.42, 0.05, p[0], 0.154, p[1], { seg: 16, noEdge: true });
    // dashed centre lines on the wide roads
    for (const pts of [leftWide, rightWide]) for (let i = 2; i < pts.length - 1; i += 3) {
      const [x0, z0] = pts[i - 1], [x1, z1] = pts[i];
      B.box(flat('#fbf6e6'), 0.05, 0.01, 0.16, (x0 + x1) / 2, 0.181, (z0 + z1) / 2, { ry: Math.atan2(x1 - x0, z1 - z0), noEdge: true });
    }
    // toy blocks and trees clear of the roads
    const r = rng(17), all = [...routeL.pts, ...routeR.pts, ...routeZ.pts];
    const clear = (x, z, d) => all.every((p) => Math.hypot(p.x - x, p.y - z) > d) && Math.abs(z) < 4.1 && Math.abs(x) < 3.2;
    const cols = ['#e9b8a0', '#f2d9a0', '#b9d4e8', '#d9c0e0', '#f0a890', '#c8e0b8', '#e8e0d0'];
    let n = 0;
    for (let i = 0; i < 400 && n < 46; i++) {
      const x = (r() - 0.5) * 6.4, z = (r() - 0.5) * 8.2;
      if (!clear(x, z, 0.72) || (Math.abs(x) < 1.9 && Math.abs(z) < 0.75)) continue;
      if (n % 4 === 3) { B.cyl('#8a6440', 0.04, 0.05, 0.22, x, 0.23, z, { seg: 6, noEdge: true }); B.sph('#3a8b45', 0.2, x, 0.48, z, { hull: 0.03 }); } else {
        const w = 0.3 + r() * 0.3, h = 0.3 + r() * 0.75, d = 0.3 + r() * 0.3;
        B.box(cols[Math.floor(r() * cols.length)], w, h, d, x, 0.12 + h / 2, z, { ry: r() * 0.4, hull: 0.03 });
        B.box('#b5452f', w + 0.04, 0.05, d + 0.04, x, 0.12 + h + 0.025, z, { ry: 0, noEdge: true });
      }
      n++;
    }
    // START and END flags
    for (const [p, txt, bg] of [[S, 'START', '#5aa66a'], [E, 'END', '#d8402f']]) {
      B.cyl('#e9e2d0', 0.03, 0.03, 1.5, p[0] - 0.62, 0.87, p[1], { seg: 6, hull: 0.02 });
      B.box(flat(INK), 1.16, 0.5, 0.04, p[0] - 0.62 + 0.6, 1.38, p[1], { noEdge: true });
      B.plane(label([txt], { w: 600, h: 230, bg, fg: '#fbf6e6' }), 1.08, 0.42, p[0] - 0.62 + 0.6, 1.38, p[1] + 0.03);
    }
    model.add(B.build());
  }
  // the shortcut piece: drops in on "shortcut", is lifted out on "away", and ends up lying by the table edge
  const bridge = new THREE.Group();
  {
    const b = new Batch(), len = Math.hypot(3.0, 0.8);
    b.box('#f0782a', len, 0.07, 0.42, 0, 0, 0, { hull: 0.03 });
    for (let i = -3; i <= 3; i++) b.box(flat('#fbf6e6'), 0.2, 0.01, 0.05, i * 0.42, 0.04, 0, { noEdge: true });
    for (const sx of [-1, 1]) b.box('#e9e2d0', 0.04, 0.5, 0.04, sx * 0.72, 0.28, -0.27, { noEdge: true });
    b.box(flat(INK), 1.72, 0.5, 0.04, 0, 0.74, -0.27, { noEdge: true });
    b.plane(label(['SHORTCUT'], { w: 900, h: 240, bg: '#f5be32' }), 1.64, 0.42, 0, 0.74, -0.245);
    bridge.add(b.build());
    model.add(bridge);
  }
  const BR_RY = Math.atan2(0.8, 3.0);
  anims.push((t) => {
    const drop = clamp01((t - W.shortcut + 0.25) / 0.3), lift = smooth((t - W.away + 0.05) / 0.6), move = smooth((t - W.away - 0.5) / 0.9);
    const bounce = drop >= 1 ? 0.1 * Math.exp(-(t - W.shortcut - 0.05) * 7) * Math.abs(Math.sin((t - W.shortcut) * 16)) : 0;
    bridge.visible = t > W.shortcut - 0.25;
    const y = lerp(4.0, 0.2, drop * drop) + bounce + 1.6 * lift * (1 - move) ;
    bridge.position.set(lerp(0, 2.6, move), lerp(y, 0.2, move), lerp(0, 2.9, move));
    bridge.rotation.y = lerp(BR_RY, 0.0, move);
    bridge.rotation.z = 0.12 * Math.sin(lift * Math.PI) * (1 - move);
  });
  // toy cars with a lap schedule: split -> everyone on the shortcut (fast, then jammed) -> split again
  const NCAR = 12, toys = [];
  for (let i = 0; i < NCAR; i++) {
    const holder = new THREE.Group(), c = carGroup(CAR_COLORS[i % CAR_COLORS.length], i % 4 === 0);
    c.scale.setScalar(0.105);
    holder.add(c);
    model.add(holder);
    const base = i % 2 ? routeR : routeL, laps = [];
    let ts = 26.0 - (Math.floor(i / 2) / 6) * 3.8 - (i % 2) * 0.35;
    while (ts < 66) {
      if (ts >= W.takes - 0.45 && ts < W.away - 0.6) {
        const k = clamp01((ts - (W.takes - 0.45)) / 3.2), dur = lerp(2.3, 7.5, k * k), end = Math.min(ts + dur, W.away - 0.35 + i * 0.012);
        laps.push({ ts, te: Math.max(end, ts + 0.5), route: routeZ });
        ts = Math.max(end, ts + 0.5) + (end < ts + dur ? Math.floor(i / 2) * 0.32 : 0);
      } else { laps.push({ ts, te: ts + 3.8, route: base }); ts += 3.8; }
    }
    toys.push({ holder, laps });
  }
  anims.push((t) => {
    for (const k of toys) {
      const lap = k.laps.find((l) => t >= l.ts && t < l.te);
      k.holder.visible = !!lap;
      if (!lap) continue;
      const p = lap.route.at((t - lap.ts) / (lap.te - lap.ts));
      k.holder.position.set(p.x, 0.19, p.z);
      k.holder.rotation.y = p.ry;
    }
  });
  // trip-time dial at the back of the table, and its SLOWER tag
  const dialPivot = new THREE.Group();
  const DX = MX + 1.02, DZ = -1.3;
  {
    const B = new Batch();
    B.box(toonMap(ironTex('#55606a', 4)), 0.08, 0.62, 0.08, DX, TOP + 0.25, DZ, { hull: 0.012 });
    B.cyl(toonMap(ironTex('#55606a', 4)), 0.34, 0.34, 0.1, DX, TOP + 0.82, DZ, { rx: Math.PI / 2, seg: 22, hull: 0.02 });
    B.add(new THREE.CircleGeometry(0.3, 26), new THREE.MeshBasicMaterial({ map: dialTex(), transparent: true, alphaTest: 0.5 }), TM(DX, TOP + 0.82, DZ + 0.06));
    MD.add(B.build());
    const needle = boxMesh(flat(INK), 0.03, 0.25, 0.015, 0);
    needle.position.y = 0.1;
    dialPivot.add(needle);
    dialPivot.position.set(DX, TOP + 0.82, DZ + 0.075);
    MD.add(dialPivot);
  }
  const slowTag = tagMesh(MD, ['SLOWER'], 0.78, 0.26, { bg: '#e8392c', fg: '#fff6e6', k: 0.5 });
  slowTag.position.set(DX, TOP + 1.36, DZ + 0.02);
  anims.push((t) => {
    const fast = smooth((t - W.takes) / 0.8) * (1 - smooth((t - W.pile + 0.3) / 1.2));
    const slow = smooth((t - W.pile) / 3.6) * (1 - smooth((t - W.away - 0.2) / 1.0));
    dialPivot.rotation.z = 0.35 + 0.55 * fast - 1.6 * slow + 0.03 * Math.sin(t * 5) * slow;
    const u = pop((t - W.slower) / 0.25) * (1 - smooth((t - W.away - 0.2) / 0.3));
    slowTag.visible = u > 0.01; slowTag.scale.setScalar(Math.max(0.001, u));
  });
  const braess2 = regChar(MD, makeCharacter(braessSet), MX - 0.75, 0, -2.75, 0.1, (t) => {
    const pt = smooth((t - W.shortcut + 0.4) / 0.4) * (1 - smooth((t - W.takes) / 0.5)) + smooth((t - W.away + 0.3) / 0.4);
    braess2.pose({ hip: 0.008 * Math.sin(t * 2.3), head: -0.1, armR: { x: 0.5, y: lerp(0.95, 1.35, clamp01(pt)), bend: 1 }, armL: { hang: -0.12 }, mouth: t > W.pile && t < W.away ? 'o' : 'smile', blink: Math.abs((t % 2.9) - 1.3) < 0.07 });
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
      name: 'place 4 (shots 6-9): round the model — the narrow road, the wide road, the shortcut drops, the jam, SLOWER, the shortcut lifted out',
      from: 27.00, to: 53.90,
      T: [27.00, 28.60, 30.80, 32.60, 34.60, 36.70, 39.40, 42.00, 44.60, 47.70, 50.00, 52.00, 53.90],
      pos: [[180.0, 2.7, 3.5], [180.3, 2.95, 3.2], [179.2, 1.75, 2.2], [181.3, 1.85, 1.7], [180.0, 2.8, 3.1], [180.2, 1.95, 2.1], [179.5, 1.8, 2.0],
        [180.6, 2.4, 2.7], [180.9, 1.65, 1.5], [180.5, 1.9, 1.5], [179.6, 2.5, 2.9], [180.3, 2.1, 2.4], [180.0, 2.6, 3.1]],
      look: [[180.0, 0.95, 0.2], [180.0, 0.95, 0.0], [179.6, 0.95, 0.7], [180.9, 0.95, 0.3], [180.0, 0.95, 0.0], [180.0, 1.0, 0.0], [180.0, 0.95, 0.1],
        [180.0, 0.95, 0.0], [180.3, 0.95, -0.5], [181.0, 1.5, -1.1], [180.0, 0.95, 0.0], [180.0, 1.2, 0.0], [180.0, 0.95, 0.0]],
      focus: [3.8, 3.8, 1.9, 1.7, 3.6, 2.3, 2.1, 3.1, 2.2, 2.7, 3.3, 2.6, 3.5], K: [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6], light: MODEL, shadow: 10, fogD: [30, 90],
    },
    {
      name: 'place 6 (shot 11): push and rest on the removed SHORTCUT piece, cars flowing behind it',
      from: 60.20, to: 63.07,
      T: [60.20, 61.60, 63.07],
      pos: [[181.9, 1.6, 2.9], [181.55, 1.4, 2.45], [181.5, 1.36, 2.38]],
      look: [[181.0, 1.0, 1.1], [181.08, 1.02, 1.2], [181.09, 1.02, 1.22]],
      focus: [2.1, 1.4, 1.3], K: [6, 5, 5], light: MODEL, shadow: 10, fogD: [30, 90],
    },
  ];
  return { g: MD, update, shots };
}
