// 011, the pit site (x = 0): pit, shading wall, ponds, tunnel and sluice, later the stepped dome. Every scene of the
// build, from the hook to midsummer, happens here. North is -z; the sun is to the south (+z).
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, woodTex, mudTex, stoneTex, sandTex, waterTex, Batch, boxMesh,
} from '@kit/kit.js';
import { walkPose } from '@kit/char.js';
import {
  AFTERNOON, DAWN, NIGHT, NOON, PR, PZ, SUMMER, T1, T3, T5, T6, T7, T8, T9, TAU, TM, V2, V3, addDome, addPorch,
  arrowBoard, blinkAt, clamp01, donkey, horizon, keyed, lerp, makePuffs, palm, people, plaque, pop, show,
  smooth, turban, wallCourses, placeKit,
} from './common.js';
import timing from '../timing.json';

const { W } = timing;

export function buildPit() {
  const { g: PS, actor, anims, late, update } = placeKit('pit');
  const { bldSet, bldSmug, merSet, merWide, wkSets } = people();
  const COMB = [[-9, -1.3], [8, -1.3], [8, -2.5], [-8.2, -2.5], [-8.2, -2.9], [8, -2.9], [8, -4.1], [-8.2, -4.1], [-8.2, -4.5], [8, -4.5], [8, -5.7], [-9, -5.7], [-9, -3.9], [-10.8, -3.9], [-10.8, -3.1], [-9, -3.1]];
  // x0, x1, z0, z1
  const RECT = { stubW: [-10.8, -9.6, -3.9, -3.1], stubE: [-9.6, -9, -3.9, -3.1], header: [-9, -8.2, -5.7, -1.3], p1: [-8.2, 8, -2.5, -1.3], p2: [-8.2, 8, -4.1, -2.9], p3: [-8.2, 8, -5.7, -4.5] };
  const sandMat = toonMap(sandTex('#e6cc92', 3, [0.09, 0.09]));
  const rectGeo = ([x0, x1, z0, z1], y) => {
    const geo = new THREE.ShapeGeometry(new THREE.Shape([V2(x0, -z0), V2(x1, -z0), V2(x1, -z1), V2(x0, -z1)]));
    geo.rotateX(-Math.PI / 2); geo.translate(0, y, 0);
    return geo;
  };
  const lids = {}, waters = {}, ices = {};
  {
    // ground with the pit and the ponds cut out of it
    const gs = new THREE.Shape([V2(-130, -130), V2(130, -130), V2(130, 130), V2(-130, 130)]);
    const hp = new THREE.Path(); hp.absarc(0, -PZ, PR, 0, TAU, false); gs.holes.push(hp);
    gs.holes.push(new THREE.Path(COMB.map(([x, z]) => V2(x, -z))));
    const gg = new THREE.ShapeGeometry(gs, 40); gg.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(gg, sandMat); ground.receiveShadow = true;
    PS.add(ground);
    // the dug basin of the ponds (seen from inside)
    const bg = new THREE.ExtrudeGeometry(new THREE.Shape(COMB.map(([x, z]) => V2(x, -z))), { depth: 0.3, bevelEnabled: false });
    bg.rotateX(-Math.PI / 2); bg.translate(0, -0.3, 0);
    const basin = new THREE.Mesh(bg, toonMap(mudTex('#6f5238', 5, [0.3, 0.3]), { side: THREE.BackSide })); basin.receiveShadow = true;
    PS.add(basin);
    const waterMat = toonMap(waterTex('#3f9fd8', 2, [0.25, 0.25]));
    const iceMat = toonMap(tex(512, 512, (c, w, h) => {
      const r = rng(8);
      c.fillStyle = '#eaf6ff'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,0.7)' : 'rgba(150,205,240,0.35)'; c.beginPath(); c.ellipse(r() * w, r() * h, 30 + r() * 90, 6 + r() * 16, (r() - 0.5) * 0.5, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(90,150,200,0.6)'; c.lineWidth = 3;
      for (let i = 0; i < 9; i++) { c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 160; y += (r() - 0.5) * 90; c.lineTo(x, y); } c.stroke(); }
    }, [0.3, 0.3]), { emissive: new THREE.Color('#7f98b4') });
    for (const k of Object.keys(RECT)) {
      lids[k] = new THREE.Mesh(rectGeo(RECT[k], 0.004), sandMat); lids[k].receiveShadow = true;
      waters[k] = new THREE.Mesh(rectGeo(RECT[k], -0.1), waterMat); waters[k].receiveShadow = true;
      ices[k] = new THREE.Mesh(rectGeo(RECT[k], -0.05), iceMat); ices[k].receiveShadow = true;
      PS.add(lids[k], waters[k], ices[k]);
    }
    // the pit: round wall and rim
    const pw = new THREE.Mesh(new THREE.CylinderGeometry(PR, PR, 3.4, 32, 1, true), toonMap(mudTex('#a8794e', 3, [6, 1]), { side: THREE.BackSide }));
    pw.position.set(0, -1.7, PZ); pw.receiveShadow = true;
    PS.add(pw);
    const B = new Batch();
    B.add(new THREE.TorusGeometry(PR + 0.06, 0.13, 6, 32), toon('#d2b47c'), TM(0, 0.02, PZ, { rx: Math.PI / 2 }));
    horizon(B, 0, 0, 7);
    // scattered stones
    const r = rng(4);
    for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 40, z = 2 + r() * 18; if (Math.hypot(x, z - PZ) < 5.2) continue; B.sph(i % 2 ? '#b9a688' : '#a8957a', 0.1 + r() * 0.14, x, 0.03, z, { sy: 0.6, sx: 1.2, sz: 1, hull: 0.012 }); }
    PS.add(B.build());
    palm(PS, -5.6, 8.4, { h: 5.6, lean: 0.55, seed: 2 });
    palm(PS, 5.8, 12.0, { h: 6.6, lean: -0.5, seed: 3 });
    palm(PS, -13.5, 1.5, { h: 6.2, lean: 0.4, seed: 4 });
    palm(PS, 13.0, -6.5, { h: 6.4, lean: -0.3, seed: 5 });
    palm(PS, -14.5, -9.5, { h: 5.8, lean: 0.5, seed: 6 });
    palm(PS, -7.5, 17.5, { h: 6.0, lean: 0.3, seed: 9 });
  }
  const pitFloor = new THREE.Mesh(new THREE.CircleGeometry(PR, 32), toonMap(sandTex('#c9a878', 6, [2, 2])));
  pitFloor.rotation.x = -Math.PI / 2; pitFloor.receiveShadow = true;
  PS.add(pitFloor);

  // spoil heap and the ICE flag
  const heap = new THREE.Group();
  {
    const B = new Batch();
    B.sph('#dcc088', 0.9, 2.3, 0, 9.5, { sy: 0.78, sx: 1, sz: 1, ws: 12, hs: 8, hull: 0.02 });
    B.sph('#d2b47c', 0.5, 3.0, 0, 9.9, { sy: 0.7, sx: 1, sz: 1, hull: 0.015 });
    B.cyl(toonMap(woodTex('#8a6440', 6, 1)), 0.035, 0.04, 1.5, 2.3, 1.2, 9.5, { hull: 0.012, seg: 8, noEdge: true });
    heap.add(B.build());
  }
  heap.position.set(-1.35, 0, 0.25);
  PS.add(heap);
  const flagIce = plaque(heap, ['ICE'], 0.8, 0.48, 2.74, 1.6, 9.5, { bg: '#fbf6e6' });

  // shading wall (rises course by course), scaffold, measuring pole
  const courses = wallCourses(PS, 0, 0);
  const wallH = (t) => (t < T5 ? 0 : t < 23.2 ? lerp(0, 2.6, smooth((t - W.raises + 0.2) / 1.5)) : t < 23.9 ? lerp(2.6, 3.0, (t - 23.2) / 0.7) : lerp(3.0, 9.0, smooth((t - 23.9) / 1.0)));
  const platY = (t) => Math.max(0, Math.min(7.9, wallH(t) - 1.0));
  const scaffold = new THREE.Group(), platform = new THREE.Group(), poles = [], braces = [];
  {
    const wood = toonMap(woodTex('#9a7448', 6, 2));
    for (const x of [1.9, 4.3]) for (const z of [0.95, 2.1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 9.6, 8).translate(0, 4.8, 0), wood);
      p.castShadow = true; p.position.set(x, 0, z); scaffold.add(p); poles.push(p);
    }
    for (let l = 0; l < 4; l++) {
      const gL = new THREE.Group();
      for (const s of [-1, 1]) { const d = boxMesh(wood, 3.1, 0.07, 0.05, 0.012); d.rotation.z = s * 0.66; d.position.set(3.1, l * 2 + 1.0, 2.13 + s * 0.03); gL.add(d); }
      const led = boxMesh(wood, 2.6, 0.08, 0.06, 0.012); led.position.set(3.1, l * 2 + 2.0, 2.12); gL.add(led);
      scaffold.add(gL); braces.push({ g: gL, top: l * 2 + 2.0 });
    }
    const pb = new Batch();
    pb.box(wood, 2.8, 0.1, 1.35, 3.1, 0.05, 1.52, { hull: 0.015 });
    pb.box(wood, 2.6, 0.06, 0.05, 3.1, 0.95, 2.14, { hull: 0.012 });
    for (let i = 0; i < 4; i++) pb.box(i % 2 ? '#cda970' : '#c29c64', 0.34, 0.14, 0.2, 2.25 + (i % 2) * 0.36, 0.17 + Math.floor(i / 2) * 0.14, 1.15, { hull: 0.012 }); // bricks to hand
    platform.add(pb.build());
    scaffold.add(platform);
    const mp = new Batch();
    for (let i = 0; i < 18; i++) mp.cyl(i % 2 ? '#f4efe2' : '#d8402f', 0.06, 0.06, 0.5, 4.95, i * 0.5 + 0.25, 0.95, { seg: 8, noEdge: true, hull: i % 6 === 0 ? 0.012 : 0 });
    scaffold.add(mp.build());
  }
  PS.add(scaffold);
  const boardW = arrowBoard(scaffold, 'W', -1, 1.52, 2.55, 2.2, 1.0), boardE = arrowBoard(scaffold, 'E', 1, 4.68, 2.55, 2.2, 1.0);
  const tag30 = plaque(scaffold, ['30 FT'], 1.35, 0.6, 4.5, 9.55, 1.0);
  // the N marker on the pond side: an arrow on a post that points north, and the letter above it
  const nPost = new THREE.Group();
  {
    const B = new Batch();
    B.cyl(toonMap(woodTex('#8a6440', 6, 1)), 0.05, 0.06, 2.5, 0, 1.25, 0, { hull: 0.012, seg: 8, noEdge: true });
    B.box('#f5be32', 0.16, 0.12, 1.1, 0, 2.2, 0.1, { hull: 0.015 });
    B.add(new THREE.ConeGeometry(0.24, 0.5, 4), toon('#f5be32'), TM(0, 2.2, -0.68, { rx: -Math.PI / 2 }));
    nPost.add(B.build());
    plaque(nPost, ['N'], 0.7, 0.7, 0, 3.0, 0, { ry: 2.0 });
  }
  nPost.position.set(0.2, 0, -6.6);
  PS.add(nPost);

  // ramp into the pit, the stacked ice of several mornings
  const pitIce = new THREE.Group();
  const stackTop = [];
  {
    const B = new Batch(), r = rng(12);
    B.box(toonMap(mudTex('#b08a5c', 9, [1, 3])), 1.3, 0.2, 4.67, 0, -1.7, 5.2, { rx: 0.755, hull: 0.02 });
    for (const [x, z, n] of [[1.6, 6.3, 7], [1.5, 7.7, 10], [0.2, 8.6, 8], [-1.6, 8.3, 5], [-1.9, 6.1, 6], [-0.5, 8.9, 4]]) {
      for (let i = 0; i < n; i++) B.box(i % 2 ? '#d5efff' : '#eefaff', 0.86, 0.11, 0.56, x + (r() - 0.5) * 0.06, -3.2 + 0.06 + i * 0.118, z + (r() - 0.5) * 0.06, { ry: (r() - 0.5) * 0.5, hull: 0.012 });
      stackTop.push([x, -3.2 + n * 0.118, z]);
    }
    pitIce.add(B.build());
  }
  PS.add(pitIce);
  const iceSlab = () => boxMesh('#e6f6ff', 0.8, 0.1, 0.5, 0.012);

  // tunnel mouth (the underground channel) and the sluice
  const sluice = boxMesh(toonMap(woodTex('#7a5636', 4, 3)), 0.08, 0.72, 0.86, 0.015);
  {
    const B = new Batch(), stone = toonMap(stoneTex('#a59c8a', 3, [2, 2])), wood = toonMap(woodTex('#7a5636', 4, 1));
    B.sph('#d6b982', 2.4, -13.3, 0, -3.5, { sy: 0.62, sx: 1, sz: 1.15, ws: 14, hs: 9 });
    B.box(stone, 1.1, 1.8, 1.8, -11.4, 0.9, -3.5, { hull: 0.03 });
    B.box(stone, 0.5, 0.3, 2.1, -11.2, 1.92, -3.5, { hull: 0.025 });
    B.add(new THREE.PlaneGeometry(0.8, 0.72), flat('#17151f'), TM(-10.84, 0.36, -3.5, { ry: Math.PI / 2 }));
    B.add(new THREE.CircleGeometry(0.4, 14, 0, Math.PI), flat('#17151f'), TM(-10.84, 0.72, -3.5, { ry: Math.PI / 2 }));
    B.add(new THREE.TorusGeometry(0.46, 0.09, 6, 14, Math.PI), toon('#cfc6b2'), TM(-10.82, 0.72, -3.5, { ry: Math.PI / 2 }));
    for (const z of [-4.07, -2.93]) B.box(wood, 0.13, 1.7, 0.13, -9.6, 0.85, z, { hull: 0.015 });
    B.box(wood, 0.13, 0.13, 1.5, -9.6, 1.7, -3.5, { hull: 0.015 });
    for (const [x, z, s] of [[-10.4, -4.5, 0.3], [-10.0, -2.6, 0.24], [-11.6, -2.2, 0.34], [-12.2, -5.0, 0.3]]) B.sph('#a8a090', s, x, 0.05, z, { sy: 0.7, sx: 1.2, sz: 1, hull: 0.015 });
    PS.add(B.build());
  }
  PS.add(sluice);
  const breath = makePuffs(PS, 4, '#eef4ff', 0.09, 0.55);

  // night stars, afternoon sun
  const stars = new THREE.Group();
  {
    const B = new Batch(), sm = new THREE.MeshBasicMaterial({ color: '#f4f8ff', fog: false }), r = rng(77);
    for (let i = 0; i < 170; i++) {
      const a = r() * TAU, e = 0.06 + r() * 1.35, s = 0.5 + r() * r() * 1.5;
      B.add(new THREE.SphereGeometry(s, 5, 4), sm, TM(Math.cos(a) * Math.cos(e) * 320, Math.sin(e) * 320 - 4, Math.sin(a) * Math.cos(e) * 320));
    }
    stars.add(B.build({ cast: false, receive: false }));
  }
  PS.add(stars);
  const sunDisc = new THREE.Group();
  {
    const core = new THREE.Mesh(new THREE.CircleGeometry(15, 28), new THREE.MeshBasicMaterial({ color: '#fff3b8', fog: false, side: THREE.DoubleSide }));
    const halo = new THREE.Mesh(new THREE.CircleGeometry(27, 28), new THREE.MeshBasicMaterial({ color: '#fff8dc', fog: false, side: THREE.DoubleSide, transparent: true, opacity: 0.45, depthWrite: false }));
    halo.position.z = 1;
    sunDisc.add(halo, core);
    sunDisc.position.set(-90, 122, 260);
    sunDisc.lookAt(8, 6, -8);
  }
  PS.add(sunDisc);

  // the stepped dome over the pit and its south door (midsummer)
  const domeG = new THREE.Group();
  const DOOR_Z = PZ + 5.5;
  {
    const B = new Batch();
    addDome(B, 0, PZ);
    addPorch(B, 0, DOOR_Z);
    domeG.add(B.build());
  }
  PS.add(domeG);
  const doorPivot = new THREE.Group();
  {
    const leaf = boxMesh(toonMap(woodTex('#7a5636', 8, 4)), 1.1, 1.94, 0.07, 0.015);
    leaf.position.set(0.55, 0.98, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12), toon('#3a3640'));
    ring.position.set(0.92, 1.0, 0.05);
    doorPivot.add(leaf, ring);
    doorPivot.position.set(-0.56, 0, DOOR_Z + 0.04);
  }
  domeG.add(doorPivot);
  const mist = makePuffs(domeG, 10, '#f2fbff', 0.3, 0.5);

  // animals and props that move
  const donk = donkey();
  PS.add(donk);
  const dust = makePuffs(PS, 5, '#e2c68c', 0.12);
  const sandRun = makePuffs(PS, 9, '#e2c68c', 0.035);
  const looseSlabs = [iceSlab(), iceSlab()];
  looseSlabs.forEach((s) => PS.add(s));
  const cracks = new THREE.Group();
  {
    const B = new Batch(), r = rng(3);
    for (let i = 0; i < 9; i++) B.box(flat('#6fa8d0'), 0.5 + r() * 0.7, 0.012, 0.035, 1.6 + r() * 2.6, -0.043, -5.55 + r() * 0.9, { ry: (r() - 0.5) * 2.4, noEdge: true });
    cracks.add(B.build({ cast: false }));
  }
  PS.add(cracks);
  // slabs from earlier mornings, stacked beside the ponds waiting to go down
  const pondStack = new THREE.Group();
  {
    const B = new Batch(), r = rng(19);
    for (const [x, z, n] of [[2.0, -6.5, 6], [2.95, -6.75, 4]]) for (let i = 0; i < n; i++) B.box(i % 2 ? '#d5efff' : '#eefaff', 0.86, 0.11, 0.56, x + (r() - 0.5) * 0.06, 0.06 + i * 0.118, z + (r() - 0.5) * 0.06, { ry: (r() - 0.5) * 0.5, hull: 0.012 });
    pondStack.add(B.build());
  }
  PS.add(pondStack);

  anims.push((t) => {
    // the pit deepens between shot 1 and the later shots
    pitFloor.position.set(0, t < T5 ? -0.65 : -3.2, PZ);
    heap.visible = t < T9;
    show(flagIce, t, W.ice, 0.3); if (t >= T5) flagIce.visible = false;
    // wall
    const H = t >= T6 ? 9 : wallH(t);
    for (const { m, i, fixed } of courses) {
      const s = clamp01((H - i * 0.5) / 0.5);
      m.visible = s > 0.02;
      if (fixed) { m.visible = s > 0.9; continue; }
      m.scale.y = Math.max(0.02, s);
      m.position.y = i * 0.5 + 0.25 * s;
    }
    // scaffold
    scaffold.visible = t >= T5 && t < T9;
    const py = t >= T6 ? 7.9 : platY(t);
    platform.position.y = py;
    for (const p of poles) p.scale.y = Math.min(1, (py + 1.6) / 9.6);
    for (const b of braces) b.g.visible = py + 1.2 > b.top;
    show(boardE, t, W.east, 0.22); show(boardW, t, W.west, 0.22);
    show(tag30, t, W.thirty, 0.28);
    nPost.visible = t >= T6 && t < T9;
    if (nPost.visible) nPost.scale.setScalar(pop((t - W.north) / 0.3));
    // ponds: dug in shot 6, flooded at night, ice at dawn
    const dug = (k, at) => (t >= T7 ? 0 : 1 - smooth((t - at) / 0.5));
    const lidS = { stubW: dug('stubW', W.digs - 0.1), stubE: dug('stubE', W.digs - 0.1), header: dug('header', W.digs), p1: dug('p1', W.digs + 0.25), p2: dug('p2', W.digs + 0.6), p3: dug('p3', W.digs + 0.95) };
    for (const k of Object.keys(RECT)) {
      const s = lidS[k], x1 = RECT[k][1];
      lids[k].visible = s > 0.01;
      lids[k].scale.x = Math.max(0.001, s); lids[k].position.x = x1 * (1 - s);
    }
    const night = t >= T7 && t < T8, dawn = t >= T8 && t < T9;
    const lift = smooth((t - W.floods + 0.1) / 0.45);
    sluice.position.set(-9.6, lerp(0.06, 0.98, night ? lift : 1), -3.5);
    const fill = (at, d) => (night ? smooth((t - at) / d) : 0);
    const wS = { stubW: night ? 1 : 0, stubE: fill(W.floods + 0.1, 0.25), header: fill(W.floods + 0.3, 0.5), p1: fill(W.pondsFill - 0.1, 1.5), p2: fill(W.pondsFill - 0.25, 1.4), p3: fill(W.pondsFill - 0.1, 1.6) };
    for (const k of Object.keys(RECT)) {
      const s = wS[k], [x0, , z0, z1] = RECT[k];
      waters[k].visible = s > 0.01;
      if (k === 'header') { const zc = (z0 + z1) / 2; waters[k].scale.z = Math.max(0.001, s); waters[k].position.z = zc * (1 - s); } else { waters[k].scale.x = Math.max(0.001, s); waters[k].position.x = x0 * (1 - s); }
      ices[k].visible = dawn;
    }
    stars.visible = night;
    sunDisc.visible = t >= T5 && t < T7;
    breath.forEach((b, i) => {
      const u = ((t * 0.8 + i * 0.25) % 1);
      b.visible = night && i < 3;
      b.position.set(-9.05 + 0.3 * u + 0.08 * i, 1.28 + 0.3 * u, -4.75 - 0.25 * u);
      b.scale.setScalar(0.35 + 0.8 * u);
      b.material.opacity = 0.55;
    });
    // dawn: slabs levered up, stacks in the pit
    pitIce.visible = t >= T8 && t < T9;
    cracks.visible = dawn && t > W.dawn;
    pondStack.visible = dawn;
    const up = smooth((t - W.isIce + 0.25) / 0.4);
    looseSlabs.forEach((s, i) => {
      s.visible = dawn;
      s.position.set(3.05 - i * 1.4, -0.02 + 0.22 * up * (i ? 0.7 : 1), -5.15 - i * 0.1);
      s.rotation.set(0, 0.2 - i * 0.5, (i ? -0.32 : 0.42) * up);
    });
    // midsummer: the dome and the door
    domeG.visible = t >= T9;
    const open = smooth((t - W.opens) / 0.6);
    doorPivot.rotation.y = -1.9 * open - 0.03 * Math.sin((t - W.opens) * 9) * Math.exp(-Math.max(0, t - W.opens - 0.6) * 4) * (open >= 1 ? 1 : 0);
    mist.forEach((m, i) => {
      const dt = t - W.opens - 0.25 - i * 0.16, u = clamp01(dt / 2.6), on = dt > 0;
      m.visible = on;
      if (!on) return;
      const a = (i / 10) * 2.4 - 1.2;
      m.position.set(Math.sin(a) * (0.2 + 1.5 * u), 0.2 + 0.12 * Math.sin(i * 2.1) + 0.25 * u, DOOR_Z + 0.1 + (0.3 + 1.7 * u) * Math.cos(a * 0.6));
      m.scale.setScalar(0.7 + 2.0 * u);
    });
    // donkey: beside the merchant
    donk.visible = t >= T1 && t < T7;
    if (t < T5) { donk.position.set(-4.0, 0, 9.7); donk.rotation.y = -0.25; } else { donk.position.set(8.5, 0, -6.0); donk.rotation.y = Math.PI + 0.5; }
    donk.position.y = 0.012 * Math.sin(t * 2.2);
    // sand thrown out of the pit as he digs
    const digging = (t < W.said - 0.2) || (t > T3 && t < T5);
    dust.forEach((d, i) => {
      const u = ((t * 1.19 + i * 0.2) % 1);
      d.visible = digging && PS.visible;
      d.position.set(lerp(0.35, 1.0, u) + 0.12 * Math.sin(i * 3), lerp(0.1, 0.7, u) + 0.9 * Math.sin(Math.PI * u), lerp(9.0, 9.75, u));
      d.scale.setScalar(0.35 + 0.5 * Math.sin(Math.PI * u));
    });
  });

  // ---- pit site people ----
  const shovel = new THREE.Group();
  {
    const B = new Batch();
    B.box(toonMap(woodTex('#9a7448', 6, 1)), 0.04, 1.0, 0.03, 0, -0.05, 0, { hull: 0.01, noEdge: true });
    B.box('#8a9096', 0.2, 0.26, 0.025, 0, -0.66, 0, { hull: 0.012 });
    shovel.add(B.build({ cast: false }));
    shovel.position.z = 0.02;
  }
  const bld = actor(PS, bldSet, (t, c) => {
    c.g.visible = t < T9;
    shovel.visible = t < T5 || (t >= T6 && t < T7);
    if (t < T5) { // in the pit: digging, then pointing down into it; still digging in shot 4
      c.g.position.set(-0.15, -0.65, 9.2);
      const point = t < T3 ? smooth((t - W.said + 0.3) / 0.35) : 0, dig = Math.sin(t * 7.5);
      c.pose({ hip: 0.02 * dig * (1 - point), lean: lerp(-0.12 - 0.07 * dig, 0.04, point), head: lerp(0.06, -0.1, point),
        armR: { x: 0.36, y: lerp(0.8 + 0.13 * dig, 0.84, point), bend: 1 },
        armL: point > 0.5 ? { x: -0.36, y: 0.46, bend: -1 } : { x: 0.14, y: 0.98 + 0.1 * dig, bend: -1 },
        mouth: point > 0.5 ? 'grin' : 'smile', blink: blinkAt(t) });
      return 0;
    }
    if (t < T6) { // on the scaffold, laying mud brick as the platform climbs
      c.g.position.set(3.1, platY(t) + 0.1, 1.5);
      const lay = Math.sin(t * 10), done = smooth((t - W.thirty + 0.1) / 0.3);
      c.pose({ hip: 0.012 * lay, lean: 0.03 * lay * (1 - done), head: 0.05,
        armR: done > 0.5 ? { x: 0.42, y: 1.6 + 0.03 * Math.sin(t * 8), bend: 1 } : { x: 0.3, y: 0.98 + 0.13 * lay, bend: 1 },
        armL: done > 0.5 ? { hang: -0.3, bendHang: -0.9 } : { x: -0.3, y: 0.98 - 0.13 * lay, bend: -1 },
        mouth: done > 0.5 ? 'grin' : 'smile', blink: blinkAt(t) });
      return 0;
    }
    if (t < T7) { // digging the ponds on the north side
      c.g.position.set(3.4, 0, -6.5);
      const dig = Math.sin(t * 8);
      c.pose({ hip: 0.02 * dig, lean: -0.14 - 0.07 * dig, head: 0.06, armR: { x: 0.36, y: 0.8 + 0.13 * dig, bend: 1 }, armL: { x: 0.14, y: 0.98 + 0.1 * dig, bend: -1 }, mouth: 'smile', blink: blinkAt(t) });
      return Math.PI;
    }
    if (t < T8) { // night: hauling the sluice up
      c.g.position.set(-9.45, 0, -4.5);
      const lift = smooth((t - W.floods + 0.1) / 0.45), sh = 0.012 * Math.sin(t * 17);
      c.pose({ hip: sh + 0.03 * lift, lean: lerp(-0.12, 0.06, lift), head: -0.05,
        armR: { x: -0.36, y: lerp(0.8, 1.5, lift), bend: -1 }, armL: { x: -0.4, y: lerp(0.68, 1.36, lift), bend: -1 },
        mouth: lift > 0.5 ? 'grin' : 'smile', blink: blinkAt(t) });
      return Math.PI;
    }
    // dawn: stacking slabs in the pit
    c.g.position.set(-1.1, -3.2, 7.3);
    const put = Math.sin(t * 5);
    c.pose({ hip: 0.015 * put, lean: -0.08, head: 0.05, armR: { x: -0.34, y: 0.86 + 0.1 * put, bend: 1 }, armL: { x: -0.42, y: 0.74 + 0.1 * put, bend: -1 }, mouth: 'smile', blink: blinkAt(t) });
    return Math.PI;
  });
  turban(bld);
  bld.arms[1].hand.add(shovel);
  const bldSlab = iceSlab();
  bldSlab.scale.setScalar(0.9);
  PS.add(bldSlab);
  anims.push((t) => { bldSlab.visible = t >= T8 && t < T9; bldSlab.position.set(-1.6, -3.2 + 5 * 0.118 + 0.07 + 0.2 * Math.max(0, Math.sin(t * 5)), 8.3); bldSlab.rotation.y = 0.2; });

  const bld2 = actor(PS, bldSmug, (t, c) => {
    c.g.visible = t >= T9;
    c.g.position.set(-1.38, 0, DOOR_Z + 0.8);
    const open = smooth((t - W.opens) / 0.6);
    c.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: lerp(0.03, -0.05, open), head: lerp(0.04, 0.1, open),
      armR: { x: lerp(0.45, 0.3, open), y: lerp(1.0, 1.08, open), bend: 1 }, armL: { hang: -0.35, bendHang: -1.0 },
      mouth: open > 0.5 ? 'grin' : 'smile', blink: blinkAt(t, 3.3) });
    return 0;
  });
  turban(bld2);

  const mer = actor(PS, merSet, (t, c) => {
    c.g.visible = (t >= T1 && t < T5) || (t >= T6 && t < T7);
    if (t < T5) {
      c.g.position.set(-2.3, 0, 10.0);
      const L = smooth((t - W.laughs + 0.35) / 0.3), ha = Math.abs(Math.sin(t * 12)) * L;
      const bend = smooth((t - W.iceNot - 0.05) / 0.35) * (1 - smooth((t - W.grow - 0.12) / 0.3)), raise = smooth((t - W.grow - 0.15) / 0.3);
      c.pose({ hip: 0.035 * ha * (1 - bend), lean: 0.07 * L * (1 - bend) - 0.5 * bend, head: -0.1 * L + 0.1 * bend,
        armR: bend > 0.3 ? { x: 0.5, y: 0.42, bend: 1 } : raise > 0 ? { x: 0.52, y: lerp(0.5, 1.28, raise), bend: 1 } : { x: 0.5, y: 1.05 + 0.04 * ha, bend: 1 },
        armL: { x: -0.14, y: 0.86, bend: -1 },
        mouth: raise > 0 || t > W.iceNot ? (Math.sin(t * 13) > 0 ? 'open' : 'grin') : L > 0.3 ? (ha > 0.5 ? 'open' : 'grin') : 'smile', blink: false });
      return 0;
    }
    c.g.position.set(6.2, 0, -7.4);
    const L2 = smooth((t - W.laughs2 + 0.3) / 0.3), ha = Math.abs(Math.sin(t * 13));
    c.pose({ hip: (0.02 + 0.04 * L2) * ha, lean: 0.12 + 0.3 * L2 + 0.05 * ha * L2, head: 0.1 + 0.22 * L2,
      armR: { x: 0.12, y: 0.82, bend: 1 }, armL: L2 > 0.5 ? { x: -0.12, y: 0.8, bend: -1 } : { x: -0.5, y: 1.1 + 0.05 * ha, bend: -1 },
      mouth: ha > 0.5 ? 'open' : 'grin', blink: false });
    return Math.PI;
  }, { wide: 1.16 });
  turban(mer, '#f0b63a', '#2f7d9a');
  late.push((t) => { // "ice does not grow in sand": sand runs out of his raised hand
    const on = t > W.grow + 0.3 && t < T5 && PS.visible;
    if (on) mer.arms[1].hand.getWorldPosition(_v);
    sandRun.forEach((s, i) => {
      const u = ((t * 1.7 + i / 9) % 1);
      s.visible = on;
      if (on) { s.position.set(_v.x + 0.02 * Math.sin(i * 5), _v.y - 0.05 - 1.2 * u * u, _v.z + 0.03); s.scale.setScalar(1.2 - 0.5 * u); }
    });
  });
  const _v = V3(0, 0, 0);

  const mer2 = actor(PS, merWide, (t, c) => {
    c.g.visible = t >= T9;
    c.g.position.set(1.08, 0, DOOR_Z + 0.9);
    const shock = smooth((t - W.door + 0.15) / 0.25), pay = smooth((t - W.holdsIce + 0.35) / 0.35);
    c.pose({ hip: 0.008 * Math.sin(t * 2.1) + 0.03 * shock * Math.exp(-Math.max(0, t - W.door) * 3), lean: -0.07 * shock * (1 - pay), head: 0.06 * shock,
      armR: shock > 0.5 && pay < 0.5 ? { x: 0.4, y: 1.45, bend: 1 } : { hang: 0.25, bendHang: 0.6 },
      armL: pay > 0 ? { x: lerp(-0.2, -0.54, pay), y: lerp(0.8, 1.06, pay), bend: -1 } : shock > 0.5 ? { x: -0.4, y: 1.45, bend: -1 } : { hang: -0.25, bendHang: -0.6 },
      mouth: shock > 0.5 ? 'o' : 'smile', blink: false });
    coin.visible = pay > 0.2;
    return 0;
  }, { wide: 1.16 });
  turban(mer2, '#f0b63a', '#2f7d9a');
  const coin = new THREE.Group();
  {
    const a = new THREE.Mesh(new THREE.CircleGeometry(0.085, 16), flat(INK)), b = new THREE.Mesh(new THREE.CircleGeometry(0.068, 16), flat('#f5be32'));
    b.position.z = 0.004; coin.add(a, b); coin.position.set(0, -0.09, 0.03);
  }
  mer2.arms[-1].hand.add(coin);

  // dawn workers: two lever the ice up with poles, one carries a slab through the wall door and down the ramp
  const pole = () => { const p = boxMesh(toonMap(woodTex('#9a7448', 6, 1)), 0.04, 1.9, 0.03, 0.01); p.position.set(0, -0.5, 0.02); return p; };
  const wkPos = [[2.35, -0.05, -5.0], [3.6, -0.05, -4.6]];
  wkPos.forEach(([x, y, z], i) => {
    const c = actor(PS, wkSets[i], (t) => {
      c.g.visible = t >= T8 && t < T9;
      c.g.position.set(x, y, z);
      const heave = Math.sin(t * 6 + i * 2), up = smooth((t - W.isIce + 0.25) / 0.4);
      c.pose({ hip: 0.015 * heave, lean: (i ? -1 : 1) * (0.1 + 0.05 * heave), head: 0.05,
        armR: { x: (i ? -0.2 : 0.34), y: 0.92 + 0.08 * heave + 0.1 * up, bend: 1 }, armL: { x: (i ? -0.36 : 0.16), y: 1.08 + 0.08 * heave + 0.1 * up, bend: -1 },
        mouth: up > 0.5 ? 'grin' : 'smile', blink: blinkAt(t + i) });
      return Math.PI;
    });
    turban(c, i ? '#e9e2d0' : '#d8402f', '#f4efe2');
    c.arms[i ? -1 : 1].hand.add(pole());
  });
  const carrierZ = [[36.5, -4.6], [38.6, -3.0], [39.4, -1.4], [40.0, 1.6], [40.5, 4.0], [41.1, 5.5]];
  const wk3 = actor(PS, wkSets[2], (t, c) => {
    c.g.visible = t >= T8 && t < T9;
    const z = keyed(carrierZ, t);
    c.g.position.set(0, z > 3.5 ? -(z - 3.5) * (3.2 / 3.4) + 0.1 : 0, z);
    const p = walkPose(z * 1.5, 0);
    c.pose({ ...p, armR: { x: 0.26, y: 1.3, bend: 1 }, armL: { x: -0.26, y: 1.3, bend: -1 }, mouth: 'smile', blink: false });
    return Math.PI;
  });
  turban(wk3, '#e9e2d0', '#2f7d9a');
  { const s = iceSlab(); s.position.set(0, 1.4, 0.04); s.rotation.x = 0.1; wk3.body.add(s); }

  const shots = [
    {
      name: 'pit 1 (shot 1): round the pit to the builder waist-deep in it, close on him and the ICE flag',
      from: 0.00, to: 4.20,
      T: [0.00, 1.60, 2.60, 4.20],
      pos: [[-1.3, 1.3, 11.2], [-0.6, 1.2, 11.3], [0.85, 1.5, 13.2], [0.9, 1.45, 12.9]],
      look: [[-0.15, 0.2, 9.2], [-0.1, 0.3, 9.2], [0.85, 0.8, 9.4], [0.85, 0.85, 9.4]],
      focus: [2.4, 2.3, 3.8, 3.5], K: [7, 7, 7, 6], light: NOON, shadow: 18, fogD: [40, 190],
    },
    {
      name: 'pit 2 (shot 4): the merchant and his donkey, round to the builder working in the pit, the sand run',
      from: 15.16, to: 21.25,
      T: [15.16, 17.00, 18.90, 20.40, 21.25],
      pos: [[-1.8, 1.5, 14.4], [-1.4, 1.45, 14.0], [-1.0, 1.6, 14.0], [-1.1, 1.5, 13.8], [-1.05, 1.5, 13.6]],
      look: [[-2.8, 1.0, 10.0], [-2.0, 1.05, 10.0], [-1.15, 0.7, 9.6], [-1.2, 0.8, 9.8], [-1.1, 0.7, 9.6]],
      focus: [4.5, 4.0, 4.2, 4.0, 3.8], K: [7, 7, 7, 6, 6], light: NOON, shadow: 18, fogD: [40, 190],
    },
    {
      name: 'pit 3 (shots 5-6): the wall rises with the builder on the scaffold, crane up to 30 FT, over the top to the shadow and the ponds, down to the merchant',
      from: 21.25, to: 31.85,
      T: [21.25, 22.60, 24.00, 25.20, 26.30, 27.60, 29.20, 30.60, 31.85],
      pos: [[3.4, 1.6, 5.4], [3.2, 1.8, 6.6], [3.1, 2.0, 7.3], [3.3, 9.3, 6.3], [4.6, 11.2, 0.9], [8.4, 7.0, -8.0], [7.6, 7.4, -9.6], [7.6, 1.9, -10.8], [7.3, 1.6, -10.4]],
      look: [[3.1, 1.3, 1.5], [3.1, 1.9, 1.5], [3.1, 2.3, 1.5], [4.0, 8.9, 1.0], [3.2, 5.5, -2.0], [1.0, 1.5, -3.4], [2.6, 0.0, -4.0], [6.2, 1.0, -7.6], [6.2, 1.0, -7.4]],
      focus: [4.0, 5.1, 5.8, 4.9, 8.0, 10.0, 9.5, 3.5, 3.2], K: [7, 7, 7, 7, 8, 8, 8, 7, 6], light: AFTERNOON, shadow: 24, fogD: [40, 190],
    },
    {
      name: 'pit 4 (shot 7): winter night at the tunnel mouth, the sluice lifts, follow the water along the ponds',
      from: 31.85, to: 36.59,
      T: [31.85, 33.40, 34.80, 36.59],
      pos: [[-7.3, 1.5, -6.5], [-7.6, 1.6, -6.2], [-6.4, 2.0, -7.4], [-1.6, 2.6, -8.6]],
      look: [[-9.9, 1.0, -3.2], [-9.9, 1.0, -3.2], [-8.6, 0.5, -3.6], [-4.2, 0.3, -3.6]],
      focus: [4.2, 4.0, 4.6, 5.8], K: [7, 7, 7, 7], light: NIGHT, shadow: 24, fogD: [40, 190],
    },
    {
      name: 'pit 5 (shot 8): dawn on the ice, the workers lever up slabs, follow a carrier through the wall door, look down into the pit',
      from: 36.59, to: 41.06,
      T: [36.59, 38.40, 39.40, 40.00, 40.50, 41.06],
      pos: [[4.4, 1.7, -8.4], [3.4, 1.8, -8.0], [0.75, 2.0, -4.2], [0.65, 2.1, -0.2], [0.6, 2.9, 2.6], [0.5, 3.1, 3.1]],
      look: [[2.6, 0.8, -5.2], [2.2, 0.7, -5.0], [0.5, 1.5, 0.0], [0.4, 0.6, 4.6], [0.1, -1.8, 6.6], [0.0, -2.0, 6.8]],
      focus: [3.8, 3.6, 4.2, 5.0, 5.8, 6.0], K: [7, 7, 7, 7, 7, 7], light: DAWN, shadow: 24, fogD: [40, 190],
    },
    {
      name: 'pit 6 (shot 9): midsummer at the south door of the dome; it opens on ice; the merchant holds out a coin',
      from: 41.06, to: 45.81,
      T: [41.06, 42.70, 44.00, 45.81],
      pos: [[1.3, 1.9, 17.6], [0.6, 1.7, 16.6], [0.5, 1.6, 16.2], [0.45, 1.55, 16.0]],
      look: [[0.0, 1.9, 12.0], [-0.1, 1.5, 12.0], [-0.05, 1.3, 12.2], [0.0, 1.25, 12.2]],
      focus: [5.6, 4.6, 4.0, 3.8], K: [7, 7, 6, 6], light: SUMMER, shadow: 18, fogD: [40, 190],
    },
  ];
  return { g: PS, update, shots };
}
