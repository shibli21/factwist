// 012, place: the lab: chunk and MIT door, scanner, the two cracked cylinders. Built in its own coordinates; scene.js puts it at x = 400; moved unchanged from the old scene.js.
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, sandTex, meadowTex, waterTex, stoneTex,
  Batch, boxMesh, crate, canopyTree, foregroundCanopy, building, lampPost,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import {
  W, TAU, clamp01, smooth, lerp, pop, V3, kf, show, TM, _tc, once, indexed, overlay, glass, concTex, romanBrickTex, tileTex, signMat, plaque, tbox, shapeWall, jagged, lumpInk, lumpWhite, addLump, lumpMesh, makeTrail, makePuffs, sparkle, makeChunk, miniPantheon,
  makePlace,
} from './layout.js';

const LAB = { key: '#f4f8ff', keyI: 1.75, sky: '#eaf3ff', gnd: '#a3aebb', hemiI: 1.7, fog: '#dfe8f0', dome: '#eaf3ff' };

export function buildLab(S) {
  const { builderSets, foremanSet, scholarSet, masonSet, touristSets, workerSets, sciSets, resSets, asstSets, lumpy, plainConc, brick } = S;
  // =============================================================================
  // THE LAB (x = 400)
  // =============================================================================
  const { p: LABG, regChar, multi, blink, anims, update } = makePlace('lab');
  let mitPlate = null, trayChunk = null, scanBeam = null, hotLump = null, hotHalo = null, heatBar = null, qCard = null;
  const SCX = 3.4, SCZ = -2.3; // scanner
  {
    const B = new Batch();
    const wall = toon('#e3ecef'), trim = toon('#2f8f8c'), cab = toon('#eef3f5'), top = toon('#3d4a5a'), steel = toon('#aab4bd');
    tbox(B, toonMap(tileTex('#e9eef0', '#d3dde2', 4, 'labfloor')), 19, 0.2, 10, 2.5, -0.1, 0.5, 2, { noEdge: true });
    B.box(wall, 19, 5.5, 0.3, 2.5, 2.75, -4.15, { noEdge: true });
    B.box(wall, 0.3, 5.5, 10, -7.0, 2.75, 0.5, { noEdge: true });
    B.box(wall, 0.3, 5.5, 10, 12.0, 2.75, 0.5, { noEdge: true });
    B.box(toon('#f4f7f8'), 19, 0.2, 10, 2.5, 5.5, 0.5, { noEdge: true });
    B.box(trim, 19, 0.16, 0.06, 2.5, 1.0, -3.97, { noEdge: true });
    B.box(trim, 19, 0.3, 0.08, 2.5, 0.15, -3.96, { noEdge: true });
    for (const x of [-3, 3.4, 8.9]) { B.box(flat('#ffffff'), 2.4, 0.06, 0.7, x, 5.37, -1.2, { noEdge: true }); B.box(steel, 2.6, 0.1, 0.9, x, 5.4, -1.2, { hull: 0.012 }); }
    // the big window (shot 8: the chunk is held up to its light)
    const winT = once('labwin', () => tex(640, 512, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#6fbcf0'); gr.addColorStop(0.7, '#d9f1ff'); gr.addColorStop(1, '#f4fbff');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      const r = rng(15);
      c.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(r() * w, 60 + r() * 150, 60 + r() * 60, 16 + r() * 10, 0, 0, TAU); c.fill(); }
      for (let i = 0; i < 6; i++) { c.fillStyle = ['#c9a48c', '#b9c4cf', '#d9b79a'][i % 3]; const bw = 70 + r() * 60, bh = 90 + r() * 120; c.fillRect(i * 110 - 10, h - bh - 40, bw, bh); }
      for (let i = 0; i < 9; i++) { c.fillStyle = ['#3d8a4a', '#2f6b45', '#8ec442'][i % 3]; c.beginPath(); c.arc(i * 80 + r() * 30, h - 30 - r() * 40, 60 + r() * 30, 0, TAU); c.fill(); }
    }));
    B.plane(new THREE.MeshBasicMaterial({ map: winT }), 3.9, 3.1, -0.9, 2.95, -3.99);
    for (const dx of [-1.95, -0.65, 0.65, 1.95]) B.box(cab, 0.1, 3.2, 0.14, -0.9 + dx, 2.95, -3.93, { hull: 0.012 });
    for (const y of [1.4, 2.95, 4.5]) B.box(cab, 4.0, 0.1, 0.14, -0.9, y, -3.93, { hull: 0.012 });
    B.box(cab, 4.2, 0.1, 0.4, -0.9, 1.34, -3.82, { hull: 0.012 });
    // the door under the MIT plate
    B.box('#5d7f9a', 1.35, 2.5, 0.1, -5.1, 1.25, -3.95, { hull: 0.02 });
    B.box('#b9d7e4', 0.5, 0.8, 0.02, -5.1, 1.8, -3.89, { hull: 0.012 });
    B.sph('#e0b354', 0.06, -4.6, 1.15, -3.86, { hull: 0.01 });
    B.box(cab, 1.6, 0.12, 0.14, -5.1, 2.58, -3.93, { noEdge: true });
    // high bench with the Pantheon model
    B.box(top, 2.0, 0.08, 0.9, -0.7, 1.05, -2.5, { hull: 0.02 });
    B.box(cab, 1.9, 1.0, 0.8, -0.7, 0.5, -2.5, { hull: 0.02 });
    for (const dx of [-0.48, 0.48]) { B.box(toon('#dfe6ea'), 0.82, 0.74, 0.02, -0.7 + dx, 0.52, -2.09, { noEdge: true }); B.sph('#8a9299', 0.035, -0.7 + dx, 0.75, -2.07); }
    miniPantheon(B, -0.55, 1.09, -2.55, 1.35);
    for (let i = 0; i < 3; i++) B.box(['#b5452f', '#3f6f93', '#e0b354'][i], 0.36, 0.07, 0.26, -1.35, 1.125 + i * 0.07, -2.45, { ry: (i - 1) * 0.15, hull: 0.008, noEdge: true });
    // shelves of bottles on the back wall
    for (const [x0, y] of [[-6.2, 4.4], [1.7, 4.3], [6.6, 4.45], [9.7, 4.45]]) {
      B.box(steel, 2.2, 0.06, 0.36, x0 + 1.0, y, -3.8, { hull: 0.012 });
      for (let i = 0; i < 6; i++) { const c = ['#3fa9e0', '#62a35a', '#e0568a', '#f5be32', '#8a6ad0', '#f08a2e'][i]; B.cyl(c, 0.07, 0.11, 0.3 + (i % 3) * 0.07, x0 + 0.15 + i * 0.34, y + 0.18 + (i % 3) * 0.035, -3.8, { seg: 10, hull: 0.012 }); }
    }
    // pendant lamps, so the upper part of the frame is not a bare wall
    for (const x of [-2.9, 1.1, 5.7, 11.0]) {
      B.cyl(flat(INK), 0.012, 0.012, 0.75, x, 5.05, -2.2, { seg: 5, noEdge: true });
      B.cyl('#2f8f8c', 0.1, 0.42, 0.3, x, 4.58, -2.2, { seg: 16, hull: 0.02 });
      B.sph(flat('#fff6d2'), 0.13, x, 4.44, -2.2, {});
    }
    // the scanner: cabinet, tray, column, arm and head, screen
    B.box(cab, 1.7, 1.25, 1.1, SCX, 0.625, SCZ, { hull: 0.025 });
    B.box(top, 1.5, 0.5, 0.02, SCX, 0.7, SCZ + 0.56, { noEdge: true });
    for (let i = 0; i < 4; i++) B.box(flat(['#62d96a', '#f5be32', '#e8392c', '#3fa9e0'][i]), 0.12, 0.08, 0.02, SCX - 0.5 + i * 0.22, 0.82, SCZ + 0.575, { noEdge: true });
    B.box(top, 1.0, 0.25, 0.75, SCX, 1.375, SCZ, { hull: 0.02 });
    B.box(steel, 0.3, 4.7, 0.3, SCX, 2.35, SCZ - 0.72, { hull: 0.02 });
    B.box(steel, 0.24, 0.2, 0.9, SCX, 2.78, SCZ - 0.3, { hull: 0.02 });
    B.cyl(top, 0.2, 0.3, 0.3, SCX, 2.6, SCZ, { seg: 14, hull: 0.02 });
    B.box(top, 1.75, 1.2, 0.12, SCX, 3.5, SCZ - 0.5, { hull: 0.025 });
    const scrT = once('scr', () => tex(640, 410, (c, w, h) => {
      c.fillStyle = '#10243c'; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(126,192,232,0.22)'; c.lineWidth = 2;
      for (let x = 20; x < w; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      for (let y = 20; y < h; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      const r = rng(3);
      c.fillStyle = '#8f9498'; c.strokeStyle = '#d6f0ff'; c.lineWidth = 5;
      c.beginPath();
      for (let k = 0; k < 11; k++) { const a = (k / 11) * TAU, rr = 150 + r() * 34; c.lineTo(270 + Math.cos(a) * rr * 1.25, 205 + Math.sin(a) * rr); }
      c.closePath(); c.fill(); c.stroke();
      for (let i = 0; i < 40; i++) { const a = r() * TAU, d = r() * 150; if (d < 62) continue; c.fillStyle = ['#737a80', '#a9a08c', '#666d75'][i % 3]; c.beginPath(); c.arc(270 + Math.cos(a) * d * 1.2, 205 + Math.sin(a) * d * 0.95, 6 + r() * 9, 0, TAU); c.fill(); }
      c.strokeStyle = '#d6f0ff'; c.lineWidth = 4; c.strokeRect(556, 60, 44, 290);
    }));
    B.plane(new THREE.MeshBasicMaterial({ map: scrT }), 1.6, 1.025, SCX, 3.5, SCZ - 0.435);
    // the bench for the two samples
    B.box(top, 4.0, 0.08, 1.0, 8.9, 0.75, -3.3, { hull: 0.02 });
    B.box(cab, 3.9, 0.71, 0.9, 8.9, 0.355, -3.3, { hull: 0.02 });
    for (let i = 0; i < 4; i++) { B.box(toon('#dfe6ea'), 0.86, 0.5, 0.02, 7.45 + i * 0.97, 0.37, -2.84, { noEdge: true }); B.sph('#8a9299', 0.035, 7.45 + i * 0.97, 0.52, -2.82); }
    // foreground: stools and a trolley, soft in the bokeh
    for (const [x, z] of [[-4.6, 0.6], [5.6, 0.2], [11.5, 1.6]]) { B.cyl(top, 0.24, 0.24, 0.07, x, 0.74, z, { seg: 14, hull: 0.015 }); B.cyl(steel, 0.03, 0.03, 0.72, x, 0.36, z, { seg: 6 }); B.cyl(steel, 0.22, 0.24, 0.04, x, 0.02, z, { seg: 12 }); }
    LABG.add(B.build({ cast: false }));
    mitPlate = plaque(['MIT'], 1.7, 0.66, { bg: '#f3e8cc', fg: '#8a2f24', frame: INK, pad: 0.12 });
    mitPlate.position.set(-5.1, 3.08, -3.9);
    LABG.add(mitPlate);
    // scanner parts that move
    trayChunk = makeChunk(1.15);
    trayChunk.position.set(SCX, 1.69, SCZ);
    LABG.add(trayChunk);
    const pr = plaque(['PRIVERNUM'], 1.02, 0.3, { bg: '#fbf6e6', pad: 0.12 });
    pr.position.set(SCX, 1.42, SCZ + 0.6); pr.rotation.x = -0.12;
    LABG.add(pr);
    scanBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.34, 0.82, 16, 1, true), glass('#8fe8ff', 0.38));
    scanBeam.position.set(SCX, 2.04, SCZ);
    LABG.add(scanBeam);
    hotHalo = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), glass('#ff8a2a', 0.5));
    hotHalo.position.set(SCX - 0.125, 3.5, SCZ - 0.43);
    hotLump = new THREE.Mesh(new THREE.CircleGeometry(0.15, 9), new THREE.MeshBasicMaterial({ color: '#fffdf2' }));
    hotLump.position.set(SCX - 0.125, 3.5, SCZ - 0.425);
    heatBar = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.7), new THREE.MeshBasicMaterial({ color: '#ff5a2a' }));
    heatBar.geometry.translate(0, 0.35, 0);
    heatBar.position.set(SCX + 0.645, 3.14, SCZ - 0.43);
    LABG.add(hotHalo, hotLump, heatBar);
    qCard = new THREE.Group();
    const face = plaque(['QUICKLIME'], 1.6, 0.5, { bg: '#f5be32', pad: 0.12 });
    const back = plaque(['? ? ?'], 1.6, 0.5, { bg: '#e3ecef', fg: '#8a9299', pad: 0.2 });
    back.rotation.x = Math.PI; back.position.z = -0.03;
    qCard.add(face, back);
    qCard.position.set(SCX, 4.5, SCZ - 0.45);
    LABG.add(qCard);
  }
  const cWhite = new THREE.Color('#fffdf2'), cHot = new THREE.Color('#ff7a1a');
  anims.push((t) => {
    show(mitPlate, pop((t - W.mit + 0.1) / 0.25));
    trayChunk.visible = t > 41.25;
    scanBeam.visible = t > 41.5 && t < W.pointed;
    scanBeam.material.opacity = 0.28 + 0.14 * Math.sin(t * 14);
    scanBeam.rotation.y = t * 2;
    const hot = smooth((t - W.great + 0.1) / 0.4);
    hotLump.material.color.copy(cWhite).lerp(cHot, hot);
    hotLump.scale.setScalar(1 + 0.08 * hot * Math.sin(t * 9));
    hotHalo.visible = hot > 0.02;
    hotHalo.scale.setScalar(hot * (1.5 + 0.25 * Math.sin(t * 6)));
    heatBar.scale.y = 0.12 + 0.88 * hot;
    const flip = smooth((t - W.quicklime + 0.12) / 0.3);
    qCard.rotation.x = Math.PI * (1 - flip);
    qCard.scale.setScalar(1 + 0.12 * Math.sin(Math.PI * flip));
  });

  // ---- the two cracked cylinders ----
  const CRACK = [[0.03, 2.5], [-0.03, 2.38], [0.05, 2.26], [-0.02, 2.14], [0.04, 2.02], [-0.04, 1.9], [0.02, 1.8], [0.0, 1.7]];
  const waterBlue = '#3fa9e0';
  function makeRig(x, lumps, text, bg) {
    const R = new THREE.Group();
    R.position.set(x, 0, -3.3);
    const b = new Batch(), steel = toon('#aab4bd');
    b.box(toon('#3d4a5a'), 0.8, 0.05, 0.6, 0, 0.815, 0, { hull: 0.012 });
    b.cyl(steel, 0.03, 0.03, 2.75, 0, 2.2, -0.36, { seg: 8, hull: 0.012 });
    b.add(new THREE.TorusGeometry(0.32, 0.03, 6, 24), steel, TM(0, 2.1, 0, { rx: Math.PI / 2 }));
    b.box(steel, 0.06, 0.06, 0.1, 0, 2.1, -0.34, { noEdge: true });
    b.cyl(steel, 0.025, 0.025, 0.24, 0, 2.62, 0, { seg: 6 });
    b.cyl(toon('#3d4a5a'), 0.23, 0.23, 0.05, 0, 3.1, 0, { seg: 16, hull: 0.012 });
    b.box(steel, 0.05, 0.05, 0.36, 0, 2.86, -0.2, { noEdge: true });
    R.add(b.build({ cast: false }));
    // the sample
    const geo = new THREE.CylinderGeometry(0.3, 0.3, 0.8, 26);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.94 + (lumps ? 0.1 : 0.4), uv.getY(i) * 0.4 + 0.2);
    const cyl = new THREE.Mesh(geo, plainConc);
    cyl.position.y = 2.1; cyl.castShadow = true;
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.83, 26), hullMat);
    hull.position.y = 2.1;
    R.add(cyl, hull);
    if (lumps) {
      const lb = new Batch(), r = rng(61);
      for (let i = 0; i < 13; i++) {
        const a = (r() - 0.5) * 2.0, y = 1.76 + r() * 0.68;
        if (Math.abs(a) < 0.2) continue;
        const m = new THREE.Matrix4().makeRotationY(a).multiply(TM(0, y, 0.3));
        lb.add(new THREE.CircleGeometry(0.04 + r() * 0.018, 8), lumpInk, m.clone().multiply(TM(0, 0, 0.003)));
        lb.add(new THREE.CircleGeometry(0.03 + r() * 0.015, 8), lumpWhite, m.clone().multiply(TM(0, 0, 0.006)));
      }
      R.add(lb.build({ cast: false }));
    }
    const crack = makeTrail(R, CRACK, 0.034, overlay(INK), 0.303);
    const wet = makeTrail(R, CRACK, 0.02, overlay(waterBlue, { polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 0.306);
    const seal = makeTrail(R, [...CRACK].reverse(), 0.03, overlay('#fffdf2', { polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), 0.309);
    // feed tank above, stream below, beaker
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 18), glass('#cfeefc', 0.35));
    tank.position.y = 2.9;
    const tankW = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 18), new THREE.MeshBasicMaterial({ color: waterBlue }));
    tankW.geometry.translate(0, 0.13, 0); tankW.position.y = 2.74;
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 10), new THREE.MeshBasicMaterial({ color: waterBlue }));
    stream.geometry.translate(0, -0.5, 0); stream.position.set(0, 1.7, 0.14);
    const beaker = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.56, 20, 1, true), glass('#d9f1fb', 0.4));
    beaker.position.set(0, 1.12, 0.14);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.014, 6, 24), flat(INK));
    rim.rotation.x = Math.PI / 2; rim.position.set(0, 1.4, 0.14);
    const foot = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.014, 6, 24), flat(INK));
    foot.rotation.x = Math.PI / 2; foot.position.set(0, 0.845, 0.14);
    const level = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.235, 1, 20), new THREE.MeshBasicMaterial({ color: '#58b8ea' }));
    level.geometry.translate(0, 0.5, 0); level.position.set(0, 0.845, 0.14);
    const drips = [0, 1].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: waterBlue })); d.visible = false; R.add(d); return d; });
    R.add(tankW, level, stream, tank, beaker, rim, foot);
    const lab = plaque([text], 1.36, 0.42, { bg, pad: 0.14 });
    lab.position.set(0, 3.55, -0.3);
    R.add(lab);
    LABG.add(R);
    return { R, crack, wet, seal, tankW, stream, level, drips, lab, beaker };
  }
  const rigA = makeRig(8.0, true, 'WITH LUMPS', '#f5be32'), rigB = makeRig(10.2, false, 'NO LUMPS', '#fbf6e6');
  // rig B overflows: water down the beaker, a pool on the bench, drops off the edge
  const spill = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.265, 0.56, 20, 1, true), glass('#58b8ea', 0.75));
  spill.geometry.translate(0, -0.28, 0);
  spill.position.set(0, 1.4, 0.14);
  rigB.R.add(spill);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), overlay('#58b8ea'));
  pool.rotation.x = -Math.PI / 2; pool.position.set(10.2, 0.795, -3.1);
  LABG.add(pool);
  const edgeDrops = [0, 1, 2].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: waterBlue })); LABG.add(d); return d; });
  // the calendar: pages flip, no day numbers
  const calPage = new THREE.Group();
  {
    const cal = new THREE.Group(), b = new Batch();
    b.box('#fbf6e6', 0.7, 0.86, 0.03, 0, 0, 0, { hull: 0.015 });
    b.box(flat('#d8402f'), 0.7, 0.2, 0.012, 0, 0.33, 0.018, { noEdge: true });
    for (const dx of [-0.2, 0.2]) b.cyl('#8a9299', 0.03, 0.03, 0.05, dx, 0.44, 0.03, { rx: Math.PI / 2, seg: 8 });
    cal.add(b.build({ cast: false }));
    const pageT = once('calpage', () => tex(256, 256, (c, w, h) => {
      c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(43,35,44,0.5)'; c.lineWidth = 4;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) c.strokeRect(22 + i * 43, 26 + j * 54, 34, 42);
      c.strokeStyle = '#d8402f'; c.lineWidth = 7; c.beginPath(); c.moveTo(30, 40); c.lineTo(48, 60); c.moveTo(48, 40); c.lineTo(30, 60); c.stroke();
    }));
    const under = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.6), new THREE.MeshBasicMaterial({ map: pageT }));
    under.position.set(0, -0.1, 0.018);
    cal.add(under);
    const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.6), new THREE.MeshBasicMaterial({ map: pageT, side: THREE.DoubleSide }));
    pg.position.y = -0.3;
    calPage.add(pg);
    calPage.position.set(0, 0.2, 0.024);
    cal.add(calPage);
    cal.position.set(8.9, 2.75, -3.97);
    LABG.add(cal);
  }
  const FLIPS = 7, FLIP0 = W.within - 0.05, FLIPD = (W.sealed - 0.1 - FLIP0) / FLIPS;
  anims.push((t) => {
    for (const [rig, isA] of [[rigA, true], [rigB, false]]) {
      rig.crack.set((t - W.cracked + 0.05) / 0.22);
      const flow = smooth((t - W.water + 0.1) / 0.4);
      const heal = isA ? smooth((t - W.sealed + 0.5) / 0.75) : 0; // crystal closes the crack bottom-up
      const dry = isA ? smooth((t - W.sealed + 0.2) / (W.stopped - W.sealed + 0.15)) : 0; // the stream thins and stops on "stopped"
      rig.wet.set(flow * 1.2);
      rig.seal.set(heal);
      const q = flow * (1 - dry); // flow rate 0..1
      // level: integral of the flow
      const tEnd = isA ? Math.min(t, W.stopped) : t;
      const filled = Math.max(0, tEnd - W.water) * (isA ? 0.085 : 0.105);
      const lv = Math.min(0.55, 0.05 + filled);
      rig.level.scale.y = lv;
      rig.stream.visible = q > 0.03;
      rig.stream.scale.set(q * (1 + 0.12 * Math.sin(t * 30)), 1.7 - 0.845 - lv, q);
      rig.tankW.scale.y = Math.max(0.15, 1 - 0.1 * Math.max(0, tEnd - W.water));
      rig.drips.forEach((d, i) => {
        const on = isA && dry > 0.55 && t < W.stopped + 0.05, ph = ((t * 3.2 + i * 0.5) % 1);
        d.visible = on;
        d.position.set(0, 1.7 - ph * (1.7 - 0.845 - lv), 0.14);
      });
      show(rig.lab, pop((t - (isA ? W.lumpy - 0.25 : W.lumpy + 0.1)) / 0.25));
    }
    const over = clamp01((t - W.kept + 0.05) / 0.5);
    spill.visible = over > 0.01;
    spill.scale.y = Math.max(0.01, over);
    show(pool, smooth((t - W.kept - 0.15) / 0.7));
    pool.rotation.x = -Math.PI / 2;
    edgeDrops.forEach((d, i) => {
      const dt = t - W.leaking + 0.1 - i * 0.13, ph = dt > 0 ? (dt * 2.2) % 1 : -1;
      d.visible = ph >= 0;
      d.position.set(10.02 + i * 0.18, 0.75 - ph * ph * 0.75, -2.77);
    });
    // calendar
    const f = (t - FLIP0) / FLIPD, k = Math.floor(f), u = f - k;
    const flipping = f >= 0 && k < FLIPS;
    calPage.visible = flipping;
    calPage.rotation.x = flipping ? -Math.PI * 0.95 * smooth(u * 1.15) : 0;
  });
  // the researcher (generic pill person in a lab coat) and his assistant
  const resPos = (t) => {
    const a = smooth((t - 40.05) / 1.3), b = smooth((t - 48.5) / 1.4);
    return { x: lerp(lerp(-2.3, 1.7, a), 7.1, b), z: lerp(lerp(-1.4, -1.9, a), -2.3, b) + 1.0 * Math.sin(Math.PI * b), walking: (a > 0 && a < 1) || (b > 0 && b < 1), zone: b >= 1 ? 3 : a >= 1 ? 2 : 1 };
  };
  const resFn = (t, c) => {
    const p = resPos(t);
    c.g.position.set(p.x, 0, p.z);
    c.userData.chunk.visible = t < 40.95;
    if (p.walking) {
      const wp = walkPose(t * 2.8);
      if (t < 40.95) wp.armR = { x: 0.38, y: 1.12, bend: 1 };
      c.userData.chunk.position.set(0.4, 1.14, 0.06);
      c.pose({ ...wp, mouth: 'smile', blink: false });
      return true;
    }
    if (p.zone === 1) {
      const up = smooth((t - 34.9) / 0.6), q = smooth((t - W.why + 0.2) / 0.4);
      c.userData.chunk.position.set(0.44, lerp(1.25, 1.62, up) + 0.03 * q, 0.06);
      c.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: -0.03, head: lerp(0, -0.14, up) + 0.2 * q * Math.sin((t - W.why) * 2.2),
        armR: { x: 0.42, y: lerp(1.2, 1.58, up) + 0.03 * q, bend: 1 }, armL: q > 0.5 ? { x: -0.18, y: 1.32, bend: -1 } : { hang: -0.12 },
        mouth: q > 0.5 ? 'o' : 'smile', blink: blink(t, 3.1, 1.4) });
      return true;
    }
    if (p.zone === 2) {
      const pt = smooth((t - W.great + 0.3) / 0.3);
      c.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: -0.04, head: -0.12 - 0.06 * pt, armR: { x: lerp(0.4, 0.58, pt), y: lerp(1.05, 1.6, pt), bend: 1 }, armL: { hang: -0.12 },
        mouth: pt > 0.5 ? 'open' : 'smile', blink: pt < 0.5 && blink(t, 2.9, 1.3) });
      return true;
    }
    const joy = smooth((t - W.stopped + 0.1) / 0.3), wait = Math.sin(t * 2.2) * 0.02;
    c.pose({ hip: 0.008 * Math.sin(t * 2.4) + 0.03 * joy * Math.abs(Math.sin(t * 8)), lean: -0.05, head: -0.12,
      armR: { x: lerp(0.36, 0.45, joy), y: lerp(0.95 + wait, 1.72, joy), bend: 1 }, armL: joy > 0.3 ? { x: -0.42, y: 1.68, bend: -1 } : { x: -0.32, y: 0.93, bend: -1 },
      mouth: joy > 0.5 ? 'grin' : t > W.sealed ? 'o' : 'smile', blink: blink(t, 2.9, 1.3) });
    return true;
  };
  multi(LABG, resSets, -2.3, 0, -1.4, 0, resFn, (t) => (t > W.stopped - 0.1 ? 2 : (t > W.great - 0.2 && t < 48.5) || (t > W.sealed - 0.2) ? 1 : 0), (c) => {
    c.userData = { chunk: makeChunk(0.9) };
    c.body.add(c.userData.chunk);
  });
  const asstFn = (t, c) => {
    const b = smooth((t - 48.6) / 1.5);
    c.g.position.set(lerp(5.15, 11.25, b), 0, lerp(-1.9, -2.7, b) + 0.8 * Math.sin(Math.PI * b));
    if (b > 0 && b < 1) { c.pose({ ...walkPose(t * 2.8), mouth: 'smile', blink: false }); return true; }
    const alarm = smooth((t - W.kept) / 0.3);
    c.pose({ hip: 0.008 * Math.sin(t * 2.2 + 1) + 0.03 * alarm * Math.abs(Math.sin(t * 9)), lean: 0.04, head: 0.12,
      armL: alarm > 0.3 ? { x: -0.5, y: 1.6, bend: -1 } : { x: -0.28, y: 1.0 + 0.02 * Math.sin(t * 9), bend: -1 }, armR: alarm > 0.3 ? { x: 0.42, y: 1.62, bend: 1 } : { x: 0.24, y: 0.98, bend: 1 },
      mouth: alarm > 0.3 ? 'open' : 'smile', blink: alarm < 0.3 && blink(t, 2.5, 1.0) });
    return true;
  };
  multi(LABG, asstSets, 5.15, 0, -1.9, 0, asstFn, (t) => (t > W.kept - 0.1 ? 1 : 0));

  const shots = [
    {
      name: 'place 7 (shots 8-10): the lab — the researcher and the chunk, the MIT door, the Pantheon model; the scanner from PRIVERNUM up to the screen and QUICKLIME; the two rigs, close on the one that seals, across to the one that leaks',
      from: 34.29, to: 57.96,
      T: [34.29, 35.70, 37.20, 38.80, 40.20, 41.70, 43.40, 44.80, 46.30, 48.10, 49.90, 51.10, 53.30, 55.40, 56.60, 57.96],
      pos: [[-2.25, 1.55, 0.9], [-2.0, 1.6, 2.0], [-3.3, 1.8, 3.0], [-1.5, 1.6, 1.7], [-1.3, 1.6, 1.5], [2.6, 1.7, 1.4], [3.35, 1.75, 0.3], [3.3, 2.0, 0.5],
        [3.4, 2.7, 0.5], [3.4, 3.1, 0.3], [9.1, 1.9, 3.0], [9.15, 2.0, 2.7], [7.6, 1.9, 0.5], [7.55, 1.85, 0.2], [10.6, 1.9, 0.2], [10.75, 1.95, -0.5]],
      look: [[-2.3, 1.45, -1.4], [-2.2, 1.6, -1.6], [-3.3, 2.1, -3.0], [-1.5, 1.5, -1.6], [-1.4, 1.45, -1.7], [2.6, 1.7, -2.1], [3.4, 1.7, -2.0], [3.4, 2.1, -2.3],
        [3.4, 3.2, -2.7], [3.4, 3.8, -2.75], [9.1, 2.0, -3.3], [9.15, 2.1, -3.3], [7.55, 1.95, -3.3], [7.5, 1.9, -3.3], [10.6, 1.9, -3.3], [10.7, 2.0, -3.3]],
      focus: [2.3, 3.5, 5.0, 3.2, 3.1, 3.4, 2.3, 2.8, 3.2, 3.1, 6.0, 5.8, 3.7, 3.4, 3.4, 2.8], K: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], light: LAB, shadow: 14, fogD: [30, 90],
    },
  ];
  return { g: LABG, update, shots };
}
