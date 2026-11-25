// 015, the engineer's office: the inset stage with the student, the desk model, fan, WELDED / BOLTED sheets. Built round its own origin (scene.js places it), as before; camera positions are local.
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
const OFFICE = { key: '#ffdca6', keyI: 1.9, sky: '#ffeccc', gnd: '#8a6a52', hemiI: 1.45, fog: '#e8d4b0', dome: '#ffe9c8' };

export function buildOffice() {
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
  // 3. THE ENGINEER'S OFFICE (x = 200)
  // =============================================================================
  const OF = g; OF.name = 'office';
  const DT = 0.82; // desk top
  const MS = 0.014, MW = 16 * MS; // desk model scale and width
  const MPX = 0.9, MZ = -1.0; // the model's left base edge: it tips about this line
  const deskModel = new THREE.Group(), fanBlades = new THREE.Group(), lampCone = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.9, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff0b8' }));
  const tagWelded = makeTag(['WELDED'], 0.42, 0.13, { bg: '#f5be32', k: 0.25 }), tagBolted = makeTag(['BOLTED'], 0.42, 0.13, { bg: '#e8392c', fg: '#fff6e6', k: 0.25 });
  const restHandset = boxMesh(toon('#b5452f'), 0.24, 0.05, 0.06, 0.008);
  {
    const S = new Batch();
    const wall = toonMap(plasterTex('#dccba6', 5)), wood = toonMap(woodTex('#7a5234', 4, 3)), woodL = toonMap(woodTex('#a9794d', 6, 2));
    S.box(toonMap(woodTex('#a9794d', 8, 6, [5, 5])), 9.2, 0.2, 8.6, 0, -0.1, 1.2, { noEdge: true });
    S.box(wall, 9.2, 3.8, 0.3, 0, 1.9, -3.15, { noEdge: true });
    for (const sx of [-4.55, 4.55]) S.box(wall, 0.3, 3.8, 8.6, sx, 1.9, 1.2, { noEdge: true });
    S.box(toon('#efe6d0'), 9.2, 0.2, 8.6, 0, 3.8, 1.2, { noEdge: true });
    S.box(wood, 9.0, 0.24, 0.1, 0, 0.12, -2.96, { noEdge: true });
    for (const z of [-1.4, 1.2]) S.box(wood, 9.2, 0.24, 0.3, 0, 3.6, z, { noEdge: true });
    OF.add(S.build({ cast: false }));

    const B = new Batch();
    B.box(toon('#8a3c34'), 4.8, 0.02, 3.0, 0.4, 0.012, 0.2, { noEdge: true }); // rug
    B.box(toon('#e0b354'), 4.4, 0.022, 2.6, 0.4, 0.014, 0.2, { noEdge: true });
    // window (a framed view of the city)
    B.plane(new THREE.MeshBasicMaterial({ map: skyTex(false) }), 1.5, 1.8, -0.35, 2.05, -2.97);
    for (const dx of [-0.78, 0, 0.78]) B.box(wood, 0.09, 1.9, 0.12, -0.35 + dx, 2.05, -2.95, { hull: 0.01 });
    for (const y of [1.1, 2.05, 3.0]) B.box(wood, 1.66, 0.09, 0.14, -0.35, y, -2.95, { hull: 0.01 });
    // door with its plate
    B.box(toonMap(woodTex('#6a4a34', 12, 2)), 1.1, 2.2, 0.1, 1.5, 1.1, -2.96, { hull: 0.02 });
    B.sph('#e0b354', 0.06, 1.1, 1.05, -2.87, { hull: 0.01 });
    B.box(flat(INK), 2.3, 0.5, 0.04, 1.5, 2.66, -2.97, { noEdge: true });
    B.plane(paintLabel(['W. LEMESSURIER, ENGINEER'], { w: 1100, h: 210, bg: '#e9d49a', pad: 0.12 }), 2.22, 0.42, 1.5, 2.66, -2.94);
    // the inset stage: a little theatre box on the wall with the student in it
    const SX = -2.4;
    B.box('#2f8a88', 2.0, 1.9, 0.06, SX, 2.2, -2.96, { noEdge: true });
    B.box(woodL, 2.2, 0.12, 0.6, SX, 1.22, -2.72, { hull: 0.015 });
    B.box(woodL, 2.2, 0.14, 0.6, SX, 3.2, -2.72, { hull: 0.015 });
    for (const dx of [-1.05, 1.05]) B.box(woodL, 0.12, 2.0, 0.6, SX + dx, 2.2, -2.72, { hull: 0.015 });
    for (const dx of [-0.86, 0.86]) B.box('#b5452f', 0.22, 1.78, 0.08, SX + dx, 2.2, -2.5, { noEdge: true }); // curtains
    B.box('#b5452f', 1.96, 0.2, 0.08, SX, 3.02, -2.5, { noEdge: true });
    B.box(toonMap(woodTex('#8a6440', 6, 1)), 0.62, 0.36, 0.3, SX - 0.42, 1.46, -2.62, { hull: 0.01 }); // the student's desk
    B.box(flat(INK), 0.66, 0.82, 0.02, SX + 0.42, 2.28, -2.92, { noEdge: true });
    B.plane(new THREE.MeshBasicMaterial({ map: sketchTex() }), 0.62, 0.78, SX + 0.42, 2.28, -2.9);
    // desk
    B.box(woodL, 3.0, 0.08, 1.05, 0.475, DT - 0.04, -1.0, { hull: 0.02 });
    B.box(wood, 2.8, 0.74, 0.06, 0.475, 0.39, -0.55, { hull: 0.015 });
    for (const dx of [-1.38, 1.38]) B.box(wood, 0.1, 0.76, 0.9, 0.475 + dx, 0.38, -1.0, { hull: 0.015 });
    for (const dx of [-0.9, 0, 0.9]) { B.box(wood, 0.7, 0.3, 0.02, 0.475 + dx, 0.5, -0.515, { noEdge: true }); B.sph('#e0b354', 0.03, 0.475 + dx, 0.5, -0.49); }
    // slanted board with the two sheets (30 degrees)
    const Mb = TM(-0.25, DT, -0.6, { rx: -Math.PI / 3 });
    B.box(toonMap(woodTex('#b98a54', 3, 1)), 1.2, 0.68, 0.03, 0, 0.34, -0.015, { M: Mb, hull: 0.012 });
    B.plane(new THREE.MeshBasicMaterial({ map: sheetTex('welded') }), 0.5, 0.57, -0.29, 0.335, 0.008, { M: Mb });
    B.plane(new THREE.MeshBasicMaterial({ map: sheetTex('bolted') }), 0.5, 0.57, 0.29, 0.335, 0.008, { M: Mb });
    B.box(wood, 1.1, 0.3, 0.06, -0.25, DT + 0.14, -1.12, { noEdge: true });
    // phone, pad, books, pencil pot
    B.box('#b5452f', 0.26, 0.08, 0.2, 0.55, DT + 0.04, -1.32, { hull: 0.012 });
    B.box(flat(INK), 0.1, 0.012, 0.1, 0.55, DT + 0.086, -1.32, { noEdge: true });
    B.box('#8a6a3c', 0.3, 0.02, 0.4, 0.62, DT + 0.01, -0.74, { ry: 0.1, noEdge: true });
    B.plane(new THREE.MeshBasicMaterial({ map: padTex() }), 0.28, 0.38, 0.62, DT + 0.022, -0.74, { rx: -Math.PI / 2, rz: 0.1, order: 'YXZ' });
    for (let i = 0; i < 3; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354'][i], 0.36, 0.07, 0.26, 1.72, DT + 0.035 + i * 0.07, -1.34, { ry: (i - 1) * 0.14, hull: 0.008, noEdge: true });
    B.cyl('#2f6f6a', 0.05, 0.045, 0.12, -0.95, DT + 0.06, -0.78, { seg: 10, hull: 0.008 });
    // toy fan, aimed at the model
    const FXp = 1.5;
    B.cyl('#2f7a78', 0.1, 0.12, 0.04, FXp, DT + 0.02, MZ, { seg: 12, hull: 0.01 });
    B.cyl('#2f7a78', 0.02, 0.02, 0.26, FXp, DT + 0.15, MZ, { seg: 6, noEdge: true });
    B.add(new THREE.TorusGeometry(0.17, 0.014, 6, 22), toon('#2b2a30'), TM(FXp - 0.04, DT + 0.3, MZ, { ry: Math.PI / 2 }));
    B.cyl('#2f7a78', 0.06, 0.06, 0.1, FXp + 0.02, DT + 0.3, MZ, { rz: Math.PI / 2, seg: 10, hull: 0.008 });
    // shelves on the right wall, pendant lamp over the desk
    B.box(wood, 0.5, 3.0, 2.4, 4.1, 1.5, 0.3, { hull: 0.02 });
    const r = rng(5);
    for (let s = 0; s < 4; s++) for (let i = 0; i < 8; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354', '#2f6f6a', '#b5452f'][Math.floor(r() * 5)], 0.3, 0.42 + r() * 0.12, 0.2, 3.82, 0.52 + s * 0.7, -0.65 + i * 0.26, { noEdge: true });
    B.cyl('#2b2a30', 0.012, 0.012, 0.75, 0.7, 3.32, -0.9, { seg: 5, noEdge: true });
    B.cyl('#2f6f6a', 0.1, 0.38, 0.24, 0.7, 2.86, -0.9, { seg: 14, hull: 0.012 });
    // foreground: a globe and a rolled-drawing bin, soft in the bokeh
    B.sph('#3f8fb4', 0.3, -3.3, 1.15, 1.9, { hull: 0.02, ws: 12, hs: 9 });
    B.cyl(wood, 0.04, 0.2, 0.8, -3.3, 0.45, 1.9, { seg: 8 });
    B.cyl('#8a6440', 0.24, 0.2, 0.7, 2.9, 0.35, 1.7, { seg: 12, hull: 0.015 });
    for (const [dx, dz, rz] of [[0, 0, 0.1], [0.08, 0.05, -0.12], [-0.07, 0.04, 0.2]]) B.cyl('#fbf6e6', 0.05, 0.05, 1.0, 2.9 + dx, 0.8, 1.7 + dz, { rz, seg: 8, hull: 0.008 });
    OF.add(B.build());

    lampBulb.position.set(0.7, 2.76, -0.9); OF.add(lampBulb);
    lampCone.position.set(0.7, 1.86, -0.9); OF.add(lampCone);
    // tags at the head of each sheet
    for (const [tg, dx] of [[tagWelded, -0.29], [tagBolted, 0.29]]) {
      const h = new THREE.Group();
      h.applyMatrix4(Mb.clone().multiply(TM(dx, 0.55, 0.03)));
      h.add(tg); OF.add(h);
    }
    restHandset.position.set(0.55, DT + 0.115, -1.32); OF.add(restHandset);
    // the desk model: stands on its left base edge so it can tip toward the engineer
    const mb = new Batch();
    addTower(mb, TM(MW / 2, 0, 0, { s: MS }), { hull: 0.25, n: 10, braces: true, skip: [1, 1] });
    mb.box(toonMap(woodTex('#7a5234', 4, 1)), MW + 0.08, 0.02, MW + 0.08, MW / 2, -0.01, 0, { hull: 0.006 });
    deskModel.add(mb.build());
    deskModel.position.set(MPX, DT + 0.022, MZ);
    OF.add(deskModel);
    for (let i = 0; i < 3; i++) { const b = boxMesh(toon('#33313a'), 0.03, 0.13, 0.05, 0.004); const a = new THREE.Group(); b.position.y = 0.075; a.add(b); a.rotation.x = (i * TAU) / 3; fanBlades.add(a); }
    fanBlades.position.set(FXp - 0.05, DT + 0.3, MZ);
    OF.add(fanBlades);
  }
  // the brace that drops and the bolt that pops (shot 7), wind streaks from the fan
  const looseBrace = boxMesh(toon('#3b4a63'), Math.hypot(8, 9) * MS, 0.9 * MS, 0.4 * MS, 0.003);
  const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), flat('#f5be32'));
  const boltFlash = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), addMat('#fff0a0', 1));
  OF.add(looseBrace, bolt, boltFlash);
  const streaks = Array.from({ length: 7 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.008, 0.008), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }));
    OF.add(m);
    return { m, y: DT + 0.14 + (i % 4) * 0.1, z: MZ + ((i * 37) % 7 - 3) * 0.035, ph: i / 7 };
  });
  const modelTilt = (t) => {
    const lean = 0.045 * smooth((t - 24.0) / 0.6) + 0.05 * smooth((t - W.storm) / 0.6);
    const shake = 0.012 * Math.sin(t * 23) * smooth((t - W.storm) / 0.5) * (1 - smooth((t - W.bring) / 0.3)) + 0.006 * Math.sin(t * 9) * smooth((t - 24.0) / 0.6);
    const tip = t < W.bring ? 0 : 0.2 * (1 - Math.pow(1 - clamp01((t - W.bring) / 0.5), 2)) + 0.012 * Math.exp(-(t - W.bring - 0.5) * 5) * Math.sin((t - W.bring) * 18) * (t > W.bring + 0.5 ? 1 : 0);
    return lean + shake + tip;
  };
  const ENGX = 0.15;
  const engPose = (c, t) => {
    if (t < 23.25) { // on the phone, sure of his tower
      const pat = t > W.sure - 0.3 ? Math.max(0, Math.sin((t - W.sure) * 12)) * 0.05 : 0;
      c.pose({ hip: 0.008 * Math.sin(t * 2.3), lean: -0.07, head: 0.1 + 0.03 * Math.sin(t * 1.6),
        armL: { x: -0.34, y: 1.36, bend: -1 }, armR: { x: 0.6 + pat, y: 1.3 - pat * 0.3, bend: 1 }, mouth: t > W.engineer ? 'grin' : 'smile', blink: false });
    } else if (t < 28.6) { // the sums; then he sees the builder's sheet
      const stop = smooth((t - W.joints) / 0.4), wr = Math.sin(t * 13) * 0.03 * (1 - stop);
      c.pose({ hip: -0.02 + 0.006 * Math.sin(t * 2.2), lean: lerp(-0.07, 0.05, stop), head: lerp(-0.12, 0.16, stop),
        armR: { x: 0.47 + wr, y: 0.9 + Math.abs(wr) * 0.4, bend: 1 }, armL: { x: -0.3, y: lerp(0.95, 1.12, stop), bend: -1 }, mouth: t > W.bolted ? 'o' : 'smile', blink: Math.abs((t % 2.8) - 1.3) < 0.07 });
    } else { // the model tips against his hand
      const reach = smooth((t - W.tear) / 0.5), hit = smooth((t - W.bring) / 0.5);
      c.pose({ hip: 0.006 * Math.sin(t * 2.5), lean: lerp(-0.02, -0.1, reach), head: lerp(0.08, -0.08, reach),
        armR: { x: lerp(0.45, 0.56, reach) - 0.05 * hit, y: lerp(0.95, 1.42, reach) + 0.03 * hit, bend: 1 }, armL: { x: -0.36, y: lerp(0.95, 1.3, hit), bend: -1 }, mouth: t > W.tear ? 'open' : 'o', blink: false });
    }
  };
  const eng3 = [engHappy, engCalm, engWide].map((set, i) => {
    const c = regChar(OF, makeCharacter(set), ENGX, 0, -1.7, 0, (t) => engPose(c, t));
    if (i === 0) handItem(c, -1, toon('#b5452f'), 0.07, 0.24, 0.02); else handItem(c, 1, '#f5be32', 0.022, 0.17, -0.07);
    return c;
  });
  const stuHold = new THREE.Group();
  stuHold.position.set(-2.82, 1.28, -2.74); stuHold.scale.setScalar(0.72);
  OF.add(stuHold);
  const student = regChar(OF, makeCharacter(studentSet, { blob: false }), 0, 0, 0, 0, (t) => {
    const ask = smooth((t - W.student) / 0.4);
    student.pose({ hip: 0.008 * Math.sin(t * 2.6), lean: -0.04 * ask, head: 0.1, armL: { x: -0.34, y: 1.36, bend: -1 }, armR: { x: lerp(0.3, 0.52, ask), y: lerp(1.0, 1.38, ask) + 0.02 * Math.sin(t * 6), bend: 1 }, mouth: ask > 0.5 ? 'open' : 'smile', blink: Math.abs((t % 2.6) - 1.2) < 0.07 });
  }, stuHold);
  handItem(student, -1, toon('#2b2a30'), 0.07, 0.24, 0.02);
  anims.push((t) => {
    eng3[0].g.visible = t < 23.25;
    eng3[1].g.visible = t >= 23.25 && t < W.bolted + 0.15;
    eng3[2].g.visible = t >= W.bolted + 0.15;
    restHandset.visible = t >= 23.25;
    const lit = t > 23.3;
    lampBulb.material.color.set(lit ? '#fff6c8' : '#b9b09a');
    lampCone.visible = lit;
    show(tagBolted, t, W.bolted); show(tagWelded, t, W.welded);
    // fan and wind
    const fan = smooth((t - 23.9) / 0.4), gust = smooth((t - W.storm) / 0.5);
    fanBlades.rotation.x = t * (2 + 16 * fan + 22 * gust);
    for (const s of streaks) {
      const k = ((t * (1.6 + 2.2 * gust) + s.ph) % 1);
      s.m.visible = fan > 0.5 && t < 33.5;
      s.m.position.set(lerp(1.4, MPX + MW + 0.04, k), s.y, s.z);
      s.m.material.opacity = 0.85 * Math.sin(Math.PI * k);
    }
    deskModel.rotation.z = modelTilt(t);
    // the bolt pops on "tear", the brace drops on "apart"
    const bx = MPX + MW / 2 + 4 * MS, by = DT + 0.022 + (12 + 9 + 4.5) * MS, bz = MZ + 8.3 * MS;
    const dt = t - W.apart, fall = Math.max(0, dt);
    const yb = Math.max(DT + 0.012, by - 3.2 * fall * fall), landed = yb <= DT + 0.0121;
    const tl = Math.sqrt((by - DT - 0.012) / 3.2);
    looseBrace.position.set(bx - 0.02 * Math.min(fall, tl), yb, bz + 0.22 * Math.min(fall, tl) / tl * (fall > 0 ? 1 : 0));
    looseBrace.rotation.z = landed ? 0.08 : Math.atan2(9, 8) + 2.6 * fall;
    if (t < W.apart) looseBrace.rotation.z = Math.atan2(9, 8) + 0.05 * Math.sin(t * 40) * smooth((t - W.tear) / 0.2) + modelTilt(t);
    const pt = t - W.tear;
    bolt.visible = pt > 0 && pt < 0.9;
    bolt.position.set(bx + 0.05 - 0.25 * pt, by + 0.06 + 1.5 * pt - 3.6 * pt * pt, bz + 0.02 + 0.9 * pt);
    boltFlash.visible = pt > -0.02 && pt < 0.3;
    boltFlash.position.set(bx + 0.05, by + 0.06, bz + 0.03);
    boltFlash.material.opacity = 1 - clamp01(pt / 0.3);
    boltFlash.scale.setScalar(0.6 + 2 * clamp01(pt / 0.3));
  });

  // ---- the camera (positions local to this place)
  const shots = [

    {
      name: 'place 3 (shots 4-7): the student on the inset stage, across to the engineer and his model, down to the pad and fan, the two sheets, the model tips',
      from: 18.04, to: 33.36,
      T: [18.04, 19.80, 20.90, 23.20, 24.60, 26.40, 28.40, 30.40, 32.20, 33.36],
      pos: [[-2.35, 2.15, -0.55], [-2.3, 2.15, -0.85], [0.35, 1.6, 0.95], [0.8, 1.6, 1.0], [0.8, 1.8, 0.9], [-0.2, 2.05, 0.45], [-0.15, 1.95, 0.25], [1.1, 1.55, 1.0], [0.75, 1.55, 0.7], [0.7, 1.5, 0.5]],
      look: [[-2.4, 2.2, -3.0], [-2.4, 2.2, -3.0], [0.8, 1.5, -1.8], [0.7, 1.45, -1.7], [0.75, 1.1, -1.0], [-0.2, 1.0, -1.0], [-0.2, 1.0, -1.0], [0.8, 1.3, -1.1], [0.7, 1.35, -1.2], [0.6, 1.4, -1.3]],
      focus: [2.4, 2.2, 3.1, 2.9, 2.0, 1.8, 1.6, 2.2, 1.9, 1.8], K: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5], light: OFFICE, shadow: 12, fogD: [30, 90],
    },
  ];

  function update(t, camPos) {
    camV.copy(camPos);
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn } of chars) {
      if (fn) fn(t);
      if (c.g.visible) c.face(camV, baseYaw);
    }
  }
  return { g, update, shots };
}
