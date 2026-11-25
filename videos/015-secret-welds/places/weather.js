// 015, the weather room: wall map with HURRICANE ELLA, the EVACUATION PLAN table. Built round its own origin (scene.js places it), as before; camera positions are local.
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
const STORM = { key: '#dfe6f2', keyI: 1.75, sky: '#c2d2e8', gnd: '#62708a', hemiI: 1.5, fog: '#aebccc', dome: '#8fa0b8' };

export function buildWeather() {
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
  // 5. THE WEATHER ROOM (x = 400)
  // =============================================================================
  const WR = g; WR.name = 'weather';
  const mapG = new THREE.Group(), marker = new THREE.Group(), ellaTag = makeTag(['HURRICANE ELLA'], 1.3, 0.3, { bg: '#e8392c', fg: '#fff6e6', k: 0.6 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.028, 6, 40), flat('#e8392c')), evacTag = makeTag(['EVACUATION PLAN'], 1.5, 0.34, { bg: '#f5be32', k: 0.6 });
  const trackDots = [], pawns = [];
  const TY = 0.86, TZ = -0.5; // table top, table centre
  const track = (t) => {
    if (t < W.turned) { const a = smooth((t - W.hurricane + 0.5) / (W.unfinished - W.hurricane + 0.5)), b = smooth((t - 40.7) / 3.9); return [0.85 + 0.07 * a, 1.3 + 1.15 * a + 0.2 * b]; }
    const k = smooth((t - W.turned) / 1.0);
    return [0.92 + 0.5 * k, 2.65 + 0.1 * k]; // veers east, away from the coast
  };
  {
    const S = new Batch();
    const wall = toon('#a9bdd6');
    S.box(toonMap(speckTex('#5a7494', 12, [5, 5])), 7.0, 0.2, 8.0, 0, -0.1, 0.6, { noEdge: true });
    S.box(wall, 7.0, 6.0, 0.3, 0, 3.0, -3.15, { noEdge: true });
    for (const sx of [-3.45, 3.45]) S.box(wall, 0.3, 6.0, 8.0, sx, 3.0, 0.6, { noEdge: true });
    S.box(toon('#dfe8f2'), 7.0, 0.2, 8.0, 0, 6.0, 0.6, { noEdge: true });
    S.box(toon('#6f88a8'), 7.0, 1.0, 0.08, 0, 0.5, -2.97, { noEdge: true });
    for (const z of [-1.2, 1.4]) S.box(toon('#8fa6c2'), 7.0, 0.26, 0.3, 0, 5.8, z, { noEdge: true });
    WR.add(S.build({ cast: false }));
    const B = new Batch();
    const wood = toonMap(woodTex('#7a5a44', 4, 1));
    // wall map in its frame
    B.box(wood, 3.2, 4.4, 0.08, 0, 3.3, -2.96, { hull: 0.02 });
    B.plane(new THREE.MeshBasicMaterial({ map: mapTex() }), 3.0, 4.2, 0, 3.3, -2.91);
    // dials to the left, chart rolls and a clock-less shelf to the right
    for (const [y, col] of [[4.6, '#f5be32'], [3.5, '#2f8a88'], [2.4, '#e8392c']]) {
      B.cyl('#39445c', 0.42, 0.42, 0.1, -2.45, y, -2.92, { rx: Math.PI / 2, seg: 22, hull: 0.015, noEdge: true });
      B.add(new THREE.CircleGeometry(0.36, 24), flat('#f6efdc'), TM(-2.45, y, -2.86));
      B.box(flat(col), 0.05, 0.3, 0.01, -2.45 + 0.08, y + 0.1, -2.85, { rz: -0.6 + y * 0.3, noEdge: true });
    }
    for (const y of [2.2, 3.4, 4.6]) { B.box(wood, 1.1, 0.07, 0.4, 2.55, y, -2.75, { hull: 0.012 }); for (let i = 0; i < 4; i++) B.cyl(['#fbf6e6', '#d8e8f2', '#f3e6c2'][i % 3], 0.07, 0.07, 0.36, 2.2 + i * 0.22, y + 0.11, -2.75, { rx: Math.PI / 2, seg: 8, hull: 0.008 }); }
    // the plan table
    B.box(wood, 2.3, 0.08, 1.5, 0, TY - 0.04, TZ, { hull: 0.02 });
    for (const [dx, dz] of [[-1.0, -0.6], [1.0, -0.6], [-1.0, 0.6], [1.0, 0.6]]) B.box(wood, 0.1, TY - 0.08, 0.1, dx, (TY - 0.08) / 2, TZ + dz, { hull: 0.012 });
    B.plane(new THREE.MeshBasicMaterial({ map: cityMapTex() }), 2.14, 1.36, 0, TY + 0.004, TZ, { rx: -Math.PI / 2 });
    const r = rng(14);
    for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) {
      const x = i * 0.238, z = j * 0.238;
      if (Math.hypot(x, z) < 0.32 || r() < 0.3) continue;
      const hgt = 0.05 + r() * 0.13;
      B.box(['#b9c6d6', '#d2bf9c', '#9fb4cc', '#c4957a'][Math.floor(r() * 4)], 0.14, hgt, 0.14, x, TY + 0.005 + hgt / 2, TZ + z, { hull: 0.006, noEdge: true });
    }
    addTower(B, TM(0, TY + 0.005, TZ, { s: 0.0068 }), { hull: 0.5, n: 10 });
    for (const dx of [-0.6, 0.6]) B.box(wood, 0.04, 0.36, 0.04, dx, TY + 0.18, TZ - 0.68, { noEdge: true });
    // pendant lamps and a teletype in the foreground corner
    pendant(B, -1.0, 4.9, 0.4, '#2f6f6a', 5.9); pendant(B, 1.1, 4.9, 0.2, '#2f6f6a', 5.9);
    B.box('#3f7a78', 0.9, 0.5, 0.6, -2.6, 1.05, 1.2, { hull: 0.02 });
    B.box(wood, 1.2, 0.8, 0.8, -2.6, 0.4, 1.2, { hull: 0.02 });
    WR.add(B.build());

    mapG.position.set(-1.5, 1.2, -2.9); // map origin: u = x + 1.5, v = y
    WR.add(mapG);
    const U = (u, v, z = 0.02) => V3(u + 1.5, v, z);
    // New York pin and plate
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), flat('#e8392c')), pinInk = new THREE.Mesh(new THREE.CircleGeometry(0.1, 14), flat(INK));
    pin.position.copy(U(0.3, 3.25, 0.06)); pinInk.position.copy(U(0.3, 3.25, 0.012));
    const ny = makeTag(['NEW YORK'], 0.92, 0.26, { bg: '#fff6e6', k: 0.5 });
    ny.position.copy(U(-0.34, 3.28, 0.04));
    mapG.add(pin, pinInk, ny);
    // calendar page
    const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.04), new THREE.MeshBasicMaterial({ map: calendarTex() }));
    cal.position.copy(U(-1.03, 3.65, 0.03)); cal.rotation.z = 0.04;
    mapG.add(cal);
    // storm marker with its tag, and the dots it leaves behind
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), new THREE.MeshBasicMaterial({ map: spiralTex(), transparent: true, alphaTest: 0.5 }));
    marker.add(disc); marker.userData.disc = disc;
    mapG.add(marker, ellaTag);
    for (let i = 0; i < 12; i++) {
      const tt = lerp(W.hurricane - 0.3, W.sea + 0.1, i / 11), d = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), flat('#e8392c'));
      const [u, v] = track(tt);
      d.position.copy(U(u, v, 0.015));
      mapG.add(d); trackDots.push({ d, tt });
    }
    ring.rotation.x = Math.PI / 2; ring.position.set(0, TY + 0.03, TZ);
    WR.add(ring);
    evacTag.position.set(0, TY + 0.46, TZ - 0.68); evacTag.rotation.x = -0.2;
    WR.add(evacTag);
    const pg = new THREE.CylinderGeometry(0.022, 0.032, 0.085, 8), hg = new THREE.SphereGeometry(0.032, 8, 6);
    for (let i = 0; i < 16; i++) {
      const row = i < 8 ? 0 : 1, k = i % 8, a = Math.PI * (0.18 + 0.64 * (k + 0.5 * row) / 8), rad = 0.6 + 0.085 * row;
      const p = new THREE.Group(), col = toon(['#f5be32', '#2f8a88', '#e8392c', '#3f5f96'][i % 4]);
      const b = new THREE.Mesh(pg, col), hd = new THREE.Mesh(hg, col);
      b.position.y = 0.043; hd.position.y = 0.105;
      p.add(b, hd);
      p.position.set(rad * Math.cos(a), TY + 0.006, TZ + rad * Math.sin(a) * 0.9);
      WR.add(p); pawns.push(p);
    }
  }
  // two forecasters; each has a worried and a relieved version
  const fcs = [[-1.1, 0.3], [1.2, -0.3]].map(([x, yaw], i) => [fcWide[i], fcHappy[i]].map((set, k) => {
    const c = regChar(WR, makeCharacter(set), x, 0, -2.25, yaw, (t) => {
      const rel = smooth((t - W.turned - 0.25) / 0.6);
      if (i === 0) c.pose({ hip: -0.05 * rel + 0.008 * Math.sin(t * 2.4), lean: lerp(-0.05, 0.06, rel), head: lerp(-0.12, 0.1, rel),
        armR: rel > 0.5 ? { hang: 0.16 } : { x: 0.5, y: 1.55 + 0.03 * Math.sin(t * 5), bend: 1 }, armL: { hang: -0.12 }, mouth: rel > 0.5 ? 'grin' : 'o', blink: false });
      else c.pose({ hip: -0.05 * rel + 0.008 * Math.sin(t * 2.2 + 1), lean: lerp(0.04, -0.06, rel), head: lerp(0.14, -0.08, rel),
        armL: rel > 0.5 ? { hang: -0.18 } : { x: -0.3, y: 1.3, bend: -1 }, armR: rel > 0.5 ? { hang: 0.14 } : { x: 0.28, y: 1.28, bend: 1 }, mouth: rel > 0.5 ? 'grin' : 'open', blink: false });
    });
    return c;
  }));
  anims.push((t) => {
    const happy = t > W.turned + 0.45;
    for (const [a, b] of fcs) { a.g.visible = !happy; b.g.visible = happy; }
    const [u, v] = track(t);
    marker.position.set(u + 1.5, v, 0.03);
    marker.userData.disc.rotation.z = t * 2.6;
    marker.scale.setScalar(1 + 0.05 * Math.sin(t * 6));
    ellaTag.position.set(0.72 + 1.5, v - 0.52, 0.05); // under the marker, clear of the NEW YORK plate
    show(ellaTag, t, W.hurricane - 0.05);
    for (const { d, tt } of trackDots) d.visible = t > tt + 0.25;
    show(ring, t, W.plan - 0.05);
    show(evacTag, t, W.plan + 0.12);
    if (t > 44.2) { const k = 1 - smooth((t - 44.2) / 0.3); evacTag.visible = k > 0.01; evacTag.scale.setScalar(Math.max(0.001, k)); } // folded away before the camera rises to the wall map
    pawns.forEach((p, i) => show(p, t, lerp(W.empty, W.streets, i / 15), 0.18));
  });

  // ---- the camera (positions local to this place)
  const shots = [

    {
      name: 'place 5 (shots 9-10): the wall map as Ella climbs the coast, down to the evacuation table, back up as the storm turns out to sea',
      from: 36.73, to: 46.23,
      T: [36.73, 38.40, 40.69, 42.00, 43.60, 45.00, 46.23],
      pos: [[0.5, 2.7, 1.9], [0.3, 2.8, 1.6], [0.1, 2.9, 1.3], [0.3, 2.4, 1.7], [-0.3, 2.25, 1.4], [0.0, 3.05, 1.4], [-0.05, 3.1, 1.2]],
      look: [[0.1, 2.9, -3.0], [0.1, 3.0, -3.0], [0.05, 3.05, -3.0], [0.0, 1.0, -0.6], [0.0, 1.0, -0.7], [0.05, 3.4, -3.0], [0.0, 3.5, -3.0]],
      focus: [4.9, 4.6, 4.3, 2.6, 2.4, 4.5, 4.3], K: [6, 6, 6, 5, 5, 6, 6], light: STORM, shadow: 12, fogD: [30, 90],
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
