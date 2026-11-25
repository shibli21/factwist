// 015, the cutaway tower: braces, wind on a corner, +40%, +160%, 2 INCH PLATE, 200+ JOINTS. Built round its own origin (scene.js places it), as before; camera positions are local.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex,
  Batch, boxMesh, building, canopyTree, stoneTex, edgeLines,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import {
  TAU, clamp01, smooth, lerp, pop, V3, show, TM, _tc, once, indexed, basicLabel, paintLabel, makeTag, speckTex, paveTex, towerTex, windowTex, skyTex, clockTex, glowTex, addMat, maskTex, spiralTex, COAST, mapTex, cityMapTex, calendarTex, sheetTex, sketchTex, padTex, shutterTex, wedgeGeo, addTower, sparkA, sparkB, makeSparks, runSparks, officeDesk, pendant, addMask, handItem, people,
} from './props.js';

const { W } = timing;

export function buildCutaway() {
  const g = new THREE.Group();
  const chars = [], anims = [];
  const regChar = (pl, c, x, y, z, baseYaw = 0, fn = null, holder = null) => {
    c.g.position.set(x, y, z);
    (holder || pl).add(c.g);
    chars.push({ c, baseYaw, fn, parent: pl });
    return c;
  };
  const camV = new THREE.Vector3();
  const { engHappy, engCalm, engWide, engStern, welderA, welderB, pedSets, studentSet, bankerSets, fcWide, fcHappy } = people();

  // =============================================================================
  // 6. THE CUTAWAY (x = 500)
  // =============================================================================
  const CW = g; CW.name = 'cutaway';
  const HW = 4, STH = 6, TIER = 5, TOPY = 26, WPITCH = 0.6;
  const glassMat = new THREE.MeshBasicMaterial({ color: '#e6edf4', transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide });
  const hotMat = new THREE.MeshBasicMaterial({ color: '#ff4a2e', transparent: true, opacity: 0 });
  const faces = [], dots = [];
  const JX = 2.0, JY = 8.5, JA = Math.atan2(5, 4); // the bolted joint: middle of the lowest right brace on the front face
  const joint = new THREE.Group(), bolts = [], seam = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.02), flat(INK));
  const plate = new THREE.Group(), weldSeams = [];
  const tag40 = makeTag(['+40%'], 6.4, 2.7, { bg: '#e8392c', fg: '#fff6e6', k: 3 }), tag160 = makeTag(['+160%'], 1.9, 0.78, { bg: '#e8392c', fg: '#fff6e6', k: 1.2 });
  const tagPlate = makeTag(['2 INCH PLATE'], 2.2, 0.56, { bg: '#f5be32', k: 1.2 }), tag200 = makeTag(['200+ JOINTS'], 7.2, 1.9, { bg: '#f5be32', k: 3 });
  const cradle = new THREE.Group();
  const windArrows = [], splitArrows = [];
  {
    const B = new Batch();
    B.box(toon('#1d3a5e'), 160, 0.2, 160, 0, -0.1, 0, { noEdge: true });
    for (let i = -10; i <= 10; i++) { B.box(flat('#2f5684'), 0.07, 0.02, 120, i * 4, 0.012, 0, { noEdge: true }); B.box(flat('#2f5684'), 120, 0.02, 0.07, 0, 0.012, i * 4, { noEdge: true }); }
    B.box('#2a4c78', 13, 0.3, 13, 0, 0.15, 0, { hull: 0.04 });
    for (const [x, z, w, h] of [[-20, -16, 9, 22], [-9, -24, 8, 30], [4, -22, 9, 18], [-24, -2, 8, 16], [-30, -26, 10, 36], [16, -28, 9, 26], [-28, 12, 8, 14], [-14, -40, 12, 44], [8, -40, 10, 34]]) B.box('#27496f', w, h, w, x, h / 2, z, { hull: 0.06 });
    const steel = toon('#c6d6e6');
    for (const [sx, sz] of [[0, 3.2], [0, -3.2], [3.2, 0], [-3.2, 0]]) B.box(steel, 1.6, STH, 1.6, sx, STH / 2 + 0.3, sz, { hull: 0.05 });
    B.box(toon('#7f9cc0'), 2.6, TOPY - 0.3, 2.6, 0, (TOPY + 0.3) / 2, 0, { hull: 0.04 });
    for (let y = STH + 0.3; y <= TOPY + 0.01; y += 1.25) B.box('#a9c6e4', 7.8, 0.1, 7.8, 0, y, 0, { noEdge: true });
    const clad = toonMap(towerTex(16));
    B.box(clad, 0.2, 20, 8.2, -HW, 16.3, 0, { hull: 0.04 });
    B.box(clad, 8.2, 20, 0.2, 0, 16.3, -HW, { hull: 0.04 });
    for (const [x, z] of [[HW, HW], [HW, -HW], [-HW, HW]]) B.box('#dfe8f2', 0.16, 20, 0.16, x, 16.3, z, { noEdge: true });
    const Mw = TM(0, TOPY + 0.3, 0);
    B.edge(wedgeGeo(8.2, 8.2, 8.2), Mw, 20);
    B.add(wedgeGeo(8.2, 8.2, 8.2), toon('#eef1f4'), Mw);
    B.add(wedgeGeo(8.5, 8.5, 8.5), hullMat, TM(0.02, TOPY + 0.2, 0));
    CW.add(B.build());
    // the two open faces: front (z = +4) and right (x = +4), each with its V braces
    const braceGeo = new THREE.BoxGeometry(Math.hypot(4, 5), 0.5, 0.36), hotGeo = new THREE.BoxGeometry(Math.hypot(4, 5) + 0.06, 0.66, 0.5), tieGeo = new THREE.BoxGeometry(8.1, 0.36, 0.3);
    const brMat = toon('#f1f4f8'), brHull = new THREE.BoxGeometry(Math.hypot(4, 5) + 0.08, 0.58, 0.44);
    for (let f = 0; f < 2; f++) {
      const fg = new THREE.Group();
      fg.position.y = 0.3;
      if (f === 1) fg.rotation.y = Math.PI / 2;
      CW.add(fg); faces.push(fg);
      for (let i = 0; i < 4; i++) {
        const y0 = STH + i * TIER;
        for (const sg of [-1, 1]) {
          const h = new THREE.Group();
          h.position.set(sg * 2, y0 + 2.5, HW + 0.05); h.rotation.z = Math.atan2(5, sg * 4);
          const m = new THREE.Mesh(braceGeo, brMat); m.castShadow = true;
          h.add(m, new THREE.Mesh(brHull, hullMat));
          if (i % 2 === 0) h.add(new THREE.Mesh(hotGeo, hotMat));
          fg.add(h);
          for (const k of [0.25, 0.5, 0.75]) {
            const d = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe066', fog: false }));
            d.position.set(sg * 4 * k, y0 + 5 * k, HW + 0.4);
            fg.add(d);
            dots.push({ d, dist: Math.hypot(d.position.x - JX, d.position.y - JY) + f * 6 });
          }
        }
      }
      for (let i = 0; i <= 4; i++) { const m = new THREE.Mesh(tieGeo, brMat); m.position.set(0, STH + i * TIER, HW + 0.05); fg.add(m); }
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(8, 20), glassMat);
      gl.position.set(0, 16, HW + 0.32);
      fg.add(gl);
    }
    const front = faces[0], right = faces[1];
    // the joint: a splice plate held by four bolts
    joint.position.set(JX, JY, HW + 0.26); joint.rotation.z = JA;
    const jp = boxMesh(toon('#8fa6c2'), 1.3, 0.72, 0.1, 0.02);
    joint.add(jp, seam);
    seam.position.z = 0.062;
    for (const [bx, by] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]]) {
      const b = new THREE.Group(), hd = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 6), toon('#f5be32')), hh = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.09, 6), hullMat);
      hd.rotation.x = Math.PI / 2; hh.rotation.x = Math.PI / 2;
      b.add(hd, hh); b.position.set(bx, by, 0.1);
      b.userData.home = [bx, by];
      joint.add(b); bolts.push(b);
    }
    front.add(joint);
    // the two-inch plate and its weld seams
    plate.add(boxMesh(toon('#f6f8fb'), 1.75, 1.05, 0.22, 0.025));
    for (const [w, h, x, y] of [[1.75, 0.07, 0, 0.525], [1.75, 0.07, 0, -0.525], [0.07, 1.05, 0.875, 0], [0.07, 1.05, -0.875, 0]]) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.24), new THREE.MeshBasicMaterial({ color: '#ff9a3c' }));
      s.position.set(x, y, 0.005);
      plate.add(s); weldSeams.push(s);
    }
    front.add(plate);
    tag160.position.set(JX + 0.15, JY + 1.45, HW + 0.7); front.add(tag160);
    tagPlate.position.set(JX + 0.3, JY + 1.5, HW + 1.35); // in front of the cradle cables front.add(tagPlate);
    // big callouts near the open corner, turned to the diagonal
    for (const tg of [tag40, tag200]) { tg.position.set(HW + 1.0, 24.0, HW + 1.0); tg.rotation.y = Math.PI / 4; CW.add(tg); }
    // wind: three arrows fly at the corner, then two sweep along each open wall
    const wm = flat('#7fe0ff');
    // (flat ribbon arrows that dive at the corner: round ones flying straight down the diagonal are seen end-on and read as balls)
    const ws = new THREE.Shape();
    for (const [i, [x, y]] of [[-7, -0.6], [-2.6, -0.6], [-2.6, -1.5], [0, 0], [-2.6, 1.5], [-2.6, 0.6], [-7, 0.6]].entries()) i ? ws.lineTo(x, y) : ws.moveTo(x, y);
    ws.closePath();
    const wg = new THREE.ExtrudeGeometry(ws, { depth: 0.2, bevelEnabled: false });
    wg.translate(0, 0, -0.1);
    for (const y of [9, 14.5, 20]) {
      const a = new THREE.Group(), p = new THREE.Group(), fl = new THREE.Group();
      fl.add(new THREE.Mesh(wg, wm), edgeLines(wg, 30)); // tip at the origin, pointing +x
      fl.rotation.x = -Math.PI / 2; // lying flat
      p.rotation.z = -WPITCH; // diving
      p.add(fl); a.add(p);
      a.rotation.y = (3 * Math.PI) / 4; // +x -> (-1, 0, -1): toward the corner from outside
      a.userData.y = y;
      CW.add(a); windArrows.push(a);
    }
    const as = new THREE.Shape();
    for (const [i, [x, y]] of [[0, -0.32], [3.0, -0.32], [3.0, -0.85], [4.6, 0], [3.0, 0.85], [3.0, 0.32], [0, 0.32]].entries()) i ? as.lineTo(x, y) : as.moveTo(x, y);
    as.closePath();
    const ag = new THREE.ExtrudeGeometry(as, { depth: 0.14, bevelEnabled: false });
    for (let f = 0; f < 2; f++) for (const y of [13.5, 23.5]) {
      const a = new THREE.Group();
      a.add(new THREE.Mesh(ag, wm), edgeLines(ag, 30));
      a.position.set(f === 0 ? HW - 0.3 : -HW + 0.3, y, HW + 0.5);
      if (f === 0) a.rotation.z = Math.PI;
      faces[f].add(a); splitArrows.push(a);
    }
    // the welder's cradle
    const cb = new Batch(), cs = toon('#f5be32');
    cb.box(cs, 1.9, 0.08, 0.9, 0, -0.04, 0, { hull: 0.015 });
    for (const [dx, dz] of [[-0.9, -0.4], [0.9, -0.4], [-0.9, 0.4], [0.9, 0.4]]) cb.box(cs, 0.06, 1.0, 0.06, dx, 0.5, dz, { noEdge: true });
    cb.box(cs, 1.9, 0.06, 0.06, 0, 1.0, -0.4, { noEdge: true });
    for (const dx of [-0.9, 0.9]) { cb.box(cs, 0.06, 0.06, 0.86, dx, 1.0, 0, { noEdge: true }); cb.cyl('#dfe8f2', 0.025, 0.025, 22, dx, 12, 0, { seg: 5, noEdge: true }); }
    cradle.add(cb.build());
    front.add(cradle);
  }
  const sparks2 = makeSparks(faces[0], 26, 17, 0.07);
  const weld3 = regChar(CW, makeCharacter(welderA), 0, 0, 0, 0, (t) => {
    const on = t > W.weldedOver - 0.15 && t < W.twoHundred;
    weld3.pose({ hip: 0.006 * Math.sin(t * 2.4), lean: 0.06, head: 0.1, armL: { x: -0.5, y: on ? 1.25 + 0.03 * Math.sin(t * 17) : 1.1, bend: -1 }, armR: { hang: 0.14 }, mouth: 'smile', blink: false });
  }, cradle);
  addMask(weld3, false);
  handItem(weld3, -1, '#39445c', 0.05, 0.2, -0.08);
  dots.sort((a, b) => a.dist - b.dist);
  const corner = V3(HW + 0.5, 0, HW + 0.5), wdir = V3(-Math.cos(WPITCH), -Math.SQRT2 * Math.sin(WPITCH), -Math.cos(WPITCH)).normalize();
  anims.push((t) => {
    glassMat.opacity = lerp(0.95, 0.1, smooth((t - W.flaw + 0.55) / 0.7));
    // wind arrows
    windArrows.forEach((a, i) => {
      const u = smooth((t - W.wind + 0.35 - i * 0.07) / 0.7), gone = smooth((t - 50.9) / 0.45); // gone before +40% appears
      const s = lerp(10, 0.4, u) + 0.35 * Math.sin(t * 7 + i * 2) * u;
      a.position.copy(corner).setY(a.userData.y).addScaledVector(wdir, -s);
      a.visible = u > 0.02 && gone < 1;
      a.scale.setScalar(Math.max(0.001, Math.min(1, u * 3) * (1 - gone)));
    });
    splitArrows.forEach((a, i) => {
      const u = pop((t - W.twoWalls + 0.05 - (i % 2) * 0.08) / 0.3), gone = smooth((t - 53.2) / 0.6);
      a.visible = u > 0.01 && gone < 1;
      a.scale.set(Math.max(0.001, u * (1 + 0.04 * Math.sin(t * 8 + i)) * (1 - gone)), 1, 1);
    });
    // red braces, +40%
    const hot = smooth((t - W.forty + 0.3) / 0.4) * (1 - smooth((t - W.twoInch) / 0.8));
    hotMat.opacity = hot * (0.72 + 0.28 * Math.sin(t * 8));
    show(tag40, t, W.forty);
    if (t > 55.0) tag40.visible = false;
    // the joint strains, +160%
    const strain = smooth((t - W.oneSixty + 0.2) / 0.5) * (t < W.plates ? 1 : 0);
    bolts.forEach((b, i) => {
      const [hx, hy] = b.userData.home;
      b.position.set(hx + 0.035 * strain * Math.sin(t * 31 + i * 2), hy + 0.035 * strain * Math.sin(t * 27 + i), 0.1 + 0.03 * strain * (1 + Math.sin(t * 19 + i * 3)));
    });
    seam.scale.x = 1 + 3.5 * strain * (0.6 + 0.4 * Math.sin(t * 13));
    joint.position.z = HW + 0.26 + 0.02 * strain * Math.sin(t * 40);
    show(tag160, t, W.oneSixty);
    if (t > W.twoInch - 0.25) { const u = 1 - smooth((t - W.twoInch + 0.25) / 0.2); tag160.visible = u > 0.01; tag160.scale.setScalar(Math.max(0.001, u)); }
    show(tagPlate, t, W.twoInch);
    if (t > 59.0) tagPlate.visible = false;
    // the cradle rises with the welder; the plate swings in and lands on "plates"; sparks on "welded"
    const rise = smooth((t - 56.25) / 0.85);
    cradle.visible = t > 56.2;
    cradle.position.set(JX + 1.55, lerp(1.0, JY - 1.3, rise), HW + 1.05);
    const sw = clamp01((t - W.twoInch - 0.1) / (W.plates + 0.1 - W.twoInch - 0.1)), e = 1 - Math.pow(1 - sw, 2.4);
    const ang = (1 - e) * -1.15 + (sw >= 1 ? 0.04 * Math.exp(-(t - W.plates - 0.1) * 7) * Math.sin((t - W.plates - 0.1) * 30) : 0);
    plate.visible = t > W.twoInch + 0.1;
    plate.position.set(JX + 9 * Math.sin(ang), JY + 9 - 9 * Math.cos(ang), HW + 0.5 + 0.8 * (1 - e));
    plate.rotation.z = JA + ang;
    const welding = t > W.weldedOver - 0.1 && t < W.twoHundred + 0.1;
    weldSeams.forEach((s, i) => {
      const u = clamp01((t - W.weldedOver + 0.1 - i * 0.2) / 0.25);
      s.visible = u > 0;
      s.scale.set(i < 2 ? Math.max(0.01, u) : 1, i < 2 ? 1 : Math.max(0.01, u), 1);
      s.material.color.set('#fff2b0').lerp(new THREE.Color('#ff8a2a'), clamp01((t - W.weldedOver - i * 0.2) / 0.6));
    });
    runSparks(sparks2, t, welding, [JX + 0.75, JY + 0.35 - 0.5 * ((t * 1.3) % 1), HW + 0.75], 0.1, [2.4, 2.2, 1.6], JY - 3);
    // lights spread to every joint, 200+ JOINTS
    dots.forEach(({ d }, i) => {
      const u = pop((t - (W.twoHundred - 0.25) - i * 0.016) / 0.22);
      d.visible = u > 0.01;
      d.scale.setScalar(u * (1 + 0.15 * Math.sin(t * 6 + i)));
    });
    show(tag200, t, W.joints2 - 0.1, 0.3); // on "joints", once the camera has pulled back to it
  });

  // ---- the camera (positions local to this place)
  const shots = [

    {
      name: 'place 6 (shots 11-12a): pull out of the cutaway tower, the wind on its corner, the red braces, in to the bolted joint, the plate, out to all the joints',
      from: 46.23, to: 60.32,
      T: [46.23, 47.60, 49.20, 51.40, 52.90, 54.10, 56.20, 58.30, 59.25, 60.32],
      pos: [[11.0, 13.0, 11.0], [16.0, 19.0, 16.0], [17.5, 21.0, 13.0], [14.5, 19.0, 14.0], [13.0, 17.5, 14.5], [3.6, 9.3, 8.6], [3.0, 9.1, 7.9], [3.5, 8.9, 8.6], [14.0, 15.0, 15.0], [15.0, 16.0, 16.5]],
      look: [[0.5, 15.0, 0.5], [0.0, 16.0, 0.0], [0.5, 15.5, 0.5], [1.0, 16.5, 1.0], [1.2, 16.0, 1.5], [2.0, 8.9, 4.0], [2.1, 8.9, 4.0], [2.4, 8.7, 4.0], [0.5, 15.5, 0.5], [0.3, 16.0, 0.3]],
      focus: [15.0, 23.0, 21.0, 19.0, 18.0, 4.8, 4.0, 4.6, 19.0, 21.0], K: [8, 8, 8, 8, 8, 6, 6, 6, 8, 8], light: LIGHT.BLUEPRINT, shadow: 30, fogD: [60, 220],
    },
  ];

  function update(t, camPos) {
    camV.copy(camPos);
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn } of chars) {
      if (fn) fn(t);
      if (c.g.visible) c.face(camV, baseYaw);
    }
    for (const s of sparks2) if (s.m.visible) s.m.lookAt(camV);
  }
  return { g, update, shots };
}
