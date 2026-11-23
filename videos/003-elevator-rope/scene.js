// "The Man Who Cut His Own Elevator Rope" (003-elevator-rope)
// Six Storybook Diorama sets laid out along the X axis:
//   CX = 0   Crystal Palace Hall (1854) — Shots 1, 6, 7, 8
//   SX = 80  1854 New York Street — Shot 2
//   WX = 120 Warehouse Shaft Cutaway — Shot 3
//   YX = 160 Yonkers Workshop (1853) — Shots 4, 5
//   MX = 240 Mechanism Cutaway Stage (1.5x scale, cool blue) — Shots 9, 10, 11
//   NX = 320 1857 New York & Growing Skyline (gold) — Shot 12
// Everything is driven deterministically by t (seconds).
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, brickTex, woodTex, mudTex, plasterTex, signTex,
  Batch, boxMesh, cylMesh, building, lampPost, barrel, crate, hullMat,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { SH, W, CX, SX, WX, YX, MX, NX } from './camera.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;
const frac = (x) => x - Math.floor(x);

const IRON = '#435058';
const STEEL = '#9cb1bd';
const TIMBER = '#b88954';
const WOOD_DK = '#7d5634';
const ROPE_COL = '#c9a66b';
const BRASS = '#d8b25a';
const SAGE = '#749085';

const idle = (t, ph, o = {}) => ({
  hip: 0.012 * Math.sin(t * 2.9 + ph),
  head: 0.04 * Math.sin(t * 1.4 + ph),
  mouth: 'smile',
  blink: frac(t / 2.9 + ph * 0.37) < 0.05,
  armL: { hang: -0.1 },
  armR: { hang: 0.1 },
  ...o,
});

function signBoard(B, lines, w, h, x, y, z, o = {}) {
  const { ry = 0, rx = 0, M = null, ...texO } = o;
  const base = new THREE.Matrix4().makeRotationY(ry)
    .multiply(new THREE.Matrix4().makeRotationX(rx));
  base.setPosition(x, y, z);
  const m = M ? M.clone().multiply(base) : base;
  B.box(flat(INK), w + 0.14, h + 0.14, 0.06, 0, 0, 0, { M: m, noEdge: true });
  B.plane(
    toonMap(signTex(lines, { w: 1024, h: Math.max(256, Math.round((1024 * h) / w)), ...texO })),
    w, h, 0, 0, 0.04, { M: m },
  );
}

// Build a saw-toothed iron rack rail (vertical bar + triangular ratchet teeth pointing inward)
function addRackRail(parent, B, x, y0, y1, z, dir, scale = 1) {
  // dir = +1 means teeth point toward +x (left rail), dir = -1 means teeth point toward -x (right rail)
  const h = y1 - y0;
  const barW = 0.09 * scale;
  const barD = 0.14 * scale;
  B.box(IRON, barW, h, barD, x - dir * barW * 0.5, (y0 + y1) / 2, z, { hull: 0.014 * scale });
  const step = 0.34 * scale;
  const toothW = 0.17 * scale;
  const toothH = 0.24 * scale;
  const shape = new THREE.Shape();
  // Ratchet tooth: flat ledge on top (catches downward drop), sloped underside (allows upward pass)
  shape.moveTo(0, 0);
  shape.lineTo(dir * toothW, toothH * 0.72);
  shape.lineTo(dir * toothW, toothH);
  shape.lineTo(0, toothH);
  shape.closePath();
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: barD * 0.85, bevelEnabled: false });
  baseGeo.translate(0, 0, -barD * 0.425);
  // ExtrudeGeometry is non-indexed; merge all teeth in their own Batch so they never mix with indexed BoxGeometries
  const TB = new Batch();
  for (let y = y0 + 0.1 * scale; y < y1 - toothH; y += step) {
    const m = new THREE.Matrix4().makeTranslation(x, y, z);
    TB.edge(baseGeo, m, 25);
    TB.add(baseGeo.clone(), IRON, m);
  }
  parent.add(TB.build());
}

// Reusable animated wagon-spring + twin iron catches assembly
function makeSpringAssembly(scale = 1) {
  const g = new THREE.Group();
  const N = 10; // segments across full span
  const segs = [];
  const halfSpan = 0.92 * scale;
  for (let i = 0; i < N; i++) {
    const seg = boxMesh(STEEL, (2 * halfSpan) / N + 0.02 * scale, 0.075 * scale, 0.14 * scale, 0.015 * scale);
    g.add(seg);
    segs.push(seg);
  }
  // Second thinner upper leaf for authentic laminated carriage/wagon spring look
  const topSegs = [];
  for (let i = 2; i < N - 2; i++) {
    const seg = boxMesh(shade(STEEL, 0.08), (2 * halfSpan) / N + 0.015 * scale, 0.055 * scale, 0.12 * scale, 0.012 * scale);
    g.add(seg);
    topSegs.push({ i, seg });
  }
  // Center iron shackle & bolt where lifting rope attaches
  const shackle = new THREE.Group();
  shackle.add(boxMesh(IRON, 0.18 * scale, 0.22 * scale, 0.22 * scale, 0.016 * scale));
  const ring = cylMesh(BRASS, 0.07 * scale, 0.07 * scale, 0.24 * scale, 0.014 * scale, 10);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.13 * scale;
  shackle.add(ring);
  g.add(shackle);

  // Two pivoted iron catch arms (pawls) with crimson/rust tips so engagement reads instantly
  const catches = [-1, 1].map((sg) => {
    const arm = new THREE.Group();
    const bar = boxMesh('#505f68', 0.44 * scale, 0.11 * scale, 0.12 * scale, 0.015 * scale);
    bar.position.x = sg * 0.16 * scale;
    const tip = boxMesh('#c24738', 0.18 * scale, 0.14 * scale, 0.14 * scale, 0.016 * scale);
    tip.position.x = sg * 0.36 * scale;
    const bolt = cylMesh(BRASS, 0.065 * scale, 0.065 * scale, 0.22 * scale, 0.012 * scale, 10);
    bolt.rotation.x = Math.PI / 2;
    arm.add(bar, tip, bolt);
    arm.position.set(sg * 0.72 * scale, -0.02 * scale, 0);
    g.add(arm);
    return { sg, arm };
  });

  // Update spring curvature: bow = 1 (rope tight, arched high, catches pulled IN), bow = 0 (slack, flat, catches jammed OUT)
  function setBow(bow) {
    const archH = lerp(0.05, 0.42, bow) * scale;
    const curHalf = lerp(1.00, 0.78, bow) * halfSpan;
    const pt = (u) => {
      // u in [-1, 1]
      const x = u * curHalf;
      const y = archH * (1 - u * u);
      return [x, y];
    };
    for (let i = 0; i < N; i++) {
      const u0 = -1 + (2 * i) / N;
      const u1 = -1 + (2 * (i + 1)) / N;
      const [x0, y0] = pt(u0), [x1, y1] = pt(u1);
      segs[i].position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
      segs[i].rotation.z = Math.atan2(y1 - y0, x1 - x0);
      segs[i].scale.x = Math.hypot(x1 - x0, y1 - y0) / ((2 * halfSpan) / N);
    }
    for (const ts of topSegs) {
      const u0 = -1 + (2 * ts.i) / N;
      const u1 = -1 + (2 * (ts.i + 1)) / N;
      const [x0, y0] = pt(u0), [x1, y1] = pt(u1);
      ts.seg.position.set((x0 + x1) / 2, (y0 + y1) / 2 + 0.065 * scale, 0);
      ts.seg.rotation.z = Math.atan2(y1 - y0, x1 - x0);
    }
    shackle.position.set(0, archH + 0.06 * scale, 0);
    // Catches slide outward and angle slightly downward into teeth when bow -> 0
    for (const c of catches) {
      const tipOut = lerp(0.95, 0.65, bow) * scale;
      c.arm.position.set(c.sg * tipOut, -0.02 * scale, 0);
      c.arm.rotation.z = c.sg * lerp(-0.14, 0.22, bow);
    }
    return archH + 0.16 * scale; // returns local Y of rope attachment point
  }
  setBow(1);
  return { g, setBow };
}

// =====================================================================================================
// CHARACTER PALETTES (shared sets)
// =====================================================================================================
function makeCast() {
  return {
    otis: makeSet({
      skin: '#f6e1c8', hair: '#4a3529', jacket: '#3d4f5c', trousers: '#2d363e',
      tie: '#8c352d', limb: '#34414b', hat: 'top', hatColor: '#25262c', band: '#8c352d',
      glasses: true, look: 0.5, seed: 101,
    }),
    owner: makeSet({
      skin: '#f4d9be', hair: '#5a4332', jacket: '#9a3434', trousers: '#383236',
      tie: '#d8b25a', limb: '#7c2a2a', hat: 'top', hatColor: '#1f1e24', band: '#d8b25a',
      glasses: false, look: -0.6, seed: 102,
    }),
    stairMan: makeSet({
      skin: '#f5dec4', hair: '#5c4028', jacket: '#6e7b5c', trousers: '#4a453f',
      tie: '#3f3834', limb: '#576249', hat: 'bowler', hatColor: '#3a342f', seed: 103,
    }),
    crowd: [
      makeSet({ jacket: '#5a6e7c', trousers: '#3a3f46', tie: '#c28b42', hat: 'bowler', hatColor: '#2e2b2c', look: 0.7, seed: 201 }),
      makeSet({ jacket: '#b87846', trousers: '#483e36', tie: '#324852', hat: 'cap', hatColor: '#524438', look: -0.7, seed: 202 }),
      makeSet({ jacket: '#4d6b56', trousers: '#363b38', tie: '#a44335', hat: 'top', hatColor: '#26272c', look: 0.5, seed: 203 }),
      makeSet({ jacket: '#85586d', trousers: '#45353d', tie: '#e8d4a2', hat: 'none', hair: '#3b251b', look: -0.5, seed: 204 }),
      makeSet({ jacket: '#6c624d', trousers: '#3e3a32', tie: '#8a3a2f', hat: 'bowler', hatColor: '#3a312c', look: 0.6, seed: 205 }),
      makeSet({ jacket: '#485b74', trousers: '#2f3744', tie: '#d4a652', hat: 'cap', hatColor: '#353e4a', look: -0.6, seed: 206 }),
    ],
  };
}

// =====================================================================================================
// LOCATION 1: CRYSTAL PALACE HALL (CX = 0) — Shots 1, 6, 7, 8
// =====================================================================================================
function buildCrystalPalace(g, cast) {
  const root = new THREE.Group();
  root.position.x = CX;
  g.add(root);
  const B = new Batch();

  // Warm wood exhibition hall floor
  B.box(toonMap(woodTex('#c8a272', 11, 8, [12, 12])), 46, 0.4, 38, 0, -0.2, 2, { noEdge: true });
  // Carpet runner leading to the hoist display
  B.box(toon('#8c3932'), 4.4, 0.03, 14, 0, 0.015, 7.2, { noEdge: true });
  B.box(toon('#d8b25a'), 4.65, 0.02, 14.2, 0, 0.01, 7.2, { noEdge: true });

  // Victorian iron-and-glass Crystal Palace hall shell
  const glassWall = flat('#dceae8');
  const glassRoof = flat('#e8f2ee');
  // Back wall glass panels framed by sage-green iron pilasters
  B.plane(glassWall, 42, 14.5, 0, 7.25, -12.5);
  for (let x = -18; x <= 18; x += 4.5) {
    B.cyl(SAGE, 0.22, 0.26, 13.8, x, 6.9, -12.2, { hull: 0.03, seg: 10 });
    B.box(shade(SAGE, -0.1), 0.7, 0.35, 0.7, x, 0.18, -12.2, { hull: 0.02 });
  }
  // Upper gallery balcony along the back wall for depth
  B.box(toonMap(woodTex('#9e7448', 15, 3)), 40, 0.32, 3.6, 0, 5.2, -10.6, { hull: 0.03 });
  B.box(SAGE, 40, 0.14, 0.16, 0, 6.15, -8.9, { hull: 0.02 });
  for (let x = -18; x <= 18; x += 1.5) B.box(SAGE, 0.07, 0.9, 0.07, x, 5.7, -8.9, { noEdge: true });

  // Side colonnades & grand overhead arched iron trusses (framing depth in wide & crane shots)
  for (const sx of [-1, 1]) {
    B.plane(glassWall, 34, 14.5, sx * 19.5, 7.25, 0, { ry: -sx * Math.PI / 2 });
    for (let z = -10; z <= 12; z += 5.5) {
      B.cyl(SAGE, 0.22, 0.26, 12.2, sx * 9.5, 6.1, z, { hull: 0.03, seg: 10 });
      B.box(shade(SAGE, -0.1), 0.72, 0.35, 0.72, sx * 9.5, 0.18, z, { hull: 0.02 });
    }
  }
  // Vaulted iron arch ribs overhead at y = 11..14
  for (let z = -10; z <= 12; z += 5.5) {
    const N = 10;
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * Math.PI, a1 = ((i + 1) / N) * Math.PI;
      const x0 = -9.5 * Math.cos(a0), y0 = 11.4 + 3.0 * Math.sin(a0);
      const x1 = -9.5 * Math.cos(a1), y1 = 11.4 + 3.0 * Math.sin(a1);
      B.box(SAGE, Math.hypot(x1 - x0, y1 - y0) + 0.05, 0.22, 0.24, (x0 + x1) / 2, (y0 + y1) / 2, z, {
        rz: Math.atan2(y1 - y0, x1 - x0), hull: 0.025,
      });
    }
  }
  B.plane(glassRoof, 24, 34, 0, 14.7, 1, { rx: Math.PI / 2 });

  // Grand Exhibition Banner hung on iron posts in the open bay right of the hoist tower (readable in Shots 1, 6, 7)
  const BM = new THREE.Matrix4().makeTranslation(2.95, 7.6, -3.4).multiply(new THREE.Matrix4().makeRotationY(-0.14));
  for (const sx of [-1, 1]) {
    B.cyl(SAGE, 0.06, 0.06, 4.2, sx * 1.45, 2.35, -0.05, { M: BM, hull: 0.015, seg: 8 });
  }
  signBoard(B, ['CRYSTAL PALACE', 'NEW YORK • 1854'], 3.4, 1.25, 0, 0, 0, {
    M: BM, bg: '#f2e3c2', fg: INK, seed: 31, pad: 0.14,
  });

  // Floor exhibition easel placard beside the hoist tower
  const PM = new THREE.Matrix4().makeRotationY(0.32).setPosition(-3.2, 0, 2.2);
  for (const dx of [-0.65, 0.65]) B.box(WOOD_DK, 0.09, 2.0, 0.09, dx, 1.0, -0.05, { M: PM, hull: 0.016 });
  signBoard(B, ['OTIS', 'SAFETY HOIST', '1854'], 1.7, 1.15, 0, 1.48, 0, { M: PM, bg: '#2c4f52', fg: '#f4e8ca', seed: 32 });

  // Velvet stanchions around the hoist base
  const stPts = [[-3.8, 2.7], [-1.9, 2.7], [1.9, 2.7], [3.8, 2.7], [-3.8, -0.8], [3.8, -0.8]];
  for (const [x, z] of stPts) {
    B.cyl(BRASS, 0.16, 0.2, 0.08, x, 0.04, z, { hull: 0.016, seg: 10 });
    B.cyl(BRASS, 0.04, 0.045, 0.92, x, 0.5, z, { hull: 0.014, seg: 8 });
    B.sph(BRASS, 0.08, x, 0.99, z, { hull: 0.014 });
  }
  B.box('#942e2e', 1.9, 0.06, 0.06, -2.85, 0.82, 2.7, { hull: 0.014 });
  B.box('#942e2e', 1.9, 0.06, 0.06, 2.85, 0.82, 2.7, { hull: 0.014 });

  // ---- TALL TIMBER HOIST TOWER at (0, 0, 0) ----
  const postX = 1.24, towerH = 10.6;
  const beamMat = toonMap(woodTex(TIMBER, 21, 3));
  const darkWood = toonMap(woodTex(WOOD_DK, 22, 3));
  // Heavy timber base plinth
  B.box(darkWood, 3.6, 0.22, 2.8, 0, 0.11, 0, { hull: 0.03 });
  for (const sx of [-1, 1]) {
    // Main vertical guide columns
    B.box(beamMat, 0.28, towerH, 0.34, sx * postX, towerH / 2, 0, { hull: 0.025 });
    // Rear stiffening posts
    B.box(darkWood, 0.22, towerH, 0.22, sx * postX, towerH / 2, -1.3, { hull: 0.022 });
    // Side horizontal ties & diagonal bracing
    for (let y = 1.8; y < towerH; y += 2.2) {
      B.box(darkWood, 0.14, 0.16, 1.3, sx * postX, y, -0.65, { hull: 0.015 });
    }
    // Saw-toothed iron rack rails along both inner faces!
    addRackRail(root, B, sx * 1.07, 0.35, 9.7, 0, -sx, 0.92);
  }
  // Back X-braces
  for (let y = 0.6; y < 9.0; y += 2.4) {
    B.box(darkWood, 3.0, 0.12, 0.12, 0, y + 1.1, -1.3, { rz: 0.62, hull: 0.014 });
    B.box(darkWood, 3.0, 0.12, 0.12, 0, y + 1.1, -1.3, { rz: -0.62, hull: 0.014 });
  }
  // Top heavy crown crossbeam
  B.box(darkWood, 3.3, 0.36, 1.8, 0, towerH + 0.15, -0.55, { hull: 0.03 });
  B.box(IRON, 0.45, 0.32, 0.55, 0, towerH - 0.15, 0, { hull: 0.02 }); // pulley bracket

  // ---- STEAM ENGINE & BOILER at (-5.2, 0, -2.2) ----
  B.box(toonMap(brickTex('#8b4b3b', 41)), 2.5, 0.9, 1.8, -5.4, 0.45, -2.2, { hull: 0.03 });
  B.cyl(IRON, 0.68, 0.68, 2.3, -5.4, 1.45, -2.2, { rz: Math.PI / 2, hull: 0.03, seg: 14 });
  B.cyl(BRASS, 0.32, 0.36, 0.45, -5.4, 2.25, -2.2, { hull: 0.02, seg: 12 }); // brass steam dome
  B.cyl('#333a40', 0.18, 0.22, 4.6, -6.2, 4.1, -2.2, { hull: 0.025, seg: 10 }); // chimney stack
  B.cyl('#333a40', 0.28, 0.22, 0.26, -6.2, 6.45, -2.2, { hull: 0.02, seg: 10 });
  // Drive rope from steam drum up to top pulley
  B.cyl(ROPE_COL, 0.04, 0.04, 9.8, -2.3, 6.0, -1.1, { rz: -0.45, hull: 0.01, seg: 6 });

  // Exhibition crates & background display pedestals
  barrel(B, -7.2, 0, -4.5);
  crate(B, -6.4, 0, -5.2, 0.85, 0.2);
  crate(B, 6.2, 0, -4.4, 0.9, -0.3);
  crate(B, 7.2, 0, -3.6, 0.65, 0.4);
  root.add(B.build());

  // Spinning overhead pulley wheel
  const pulley = new THREE.Group();
  pulley.position.set(0, 10.15, 0);
  const pRim = cylMesh(IRON, 0.46, 0.46, 0.16, 0.02, 16);
  pRim.rotation.x = Math.PI / 2;
  pulley.add(pRim);
  for (let i = 0; i < 4; i++) {
    const sp = boxMesh(shade(IRON, 0.12), 0.84, 0.07, 0.07, 0.01);
    sp.rotation.z = (i * Math.PI) / 4;
    pulley.add(sp);
  }
  root.add(pulley);

  // Spinning red-iron steam flywheel
  const flywheel = new THREE.Group();
  flywheel.position.set(-4.1, 1.35, -1.45);
  const fwRim = cylMesh('#8e362e', 0.95, 0.95, 0.18, 0.024, 18);
  fwRim.rotation.x = Math.PI / 2;
  flywheel.add(fwRim);
  const fwHub = cylMesh(BRASS, 0.22, 0.22, 0.28, 0.016, 12);
  fwHub.rotation.x = Math.PI / 2;
  flywheel.add(fwHub);
  for (let i = 0; i < 6; i++) {
    const sp = boxMesh('#8e362e', 1.8, 0.08, 0.08, 0.012);
    sp.rotation.z = (i * Math.PI) / 6;
    flywheel.add(sp);
  }
  root.add(flywheel);

  // Steam puffs rising from boiler stack
  const steamPuffs = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.32, 9, 7), flat('#f5efe0'));
    root.add(m);
    steamPuffs.push(m);
  }

  // ---- ANIMATED HOIST PLATFORM CARRIAGE ----
  const car = new THREE.Group();
  root.add(car);
  const CB = new Batch();
  // Plain open wooden platform (authentic to 1854 Scientific American!)
  CB.box(toonMap(woodTex('#c49862', 25, 4)), 2.08, 0.16, 1.75, 0, 0.08, 0, { hull: 0.025 });
  CB.box(IRON, 2.14, 0.06, 1.8, 0, 0.02, 0, { hull: 0.015 });
  // Side wooden stiles & iron corner straps
  for (const sx of [-1, 1]) {
    CB.box(beamMat, 0.14, 2.48, 0.16, sx * 0.96, 1.32, 0, { hull: 0.02 });
    CB.box(IRON, 0.18, 0.26, 0.2, sx * 0.96, 0.22, 0, { hull: 0.014 });
    // Low side rail bar
    CB.box(IRON, 0.06, 0.06, 1.5, sx * 0.98, 0.85, 0, { hull: 0.01 });
  }
  // Overhead platform crossbeam supporting the wagon spring
  CB.box(darkWood, 2.1, 0.2, 0.24, 0, 2.52, 0, { hull: 0.022 });
  car.add(CB.build());

  // Curved wagon spring & catches mounted on top of the carriage
  const carSpring = makeSpringAssembly(0.95);
  carSpring.g.position.set(0, 2.65, 0);
  car.add(carSpring.g);

  // Elisha Otis standing on the platform
  const otis = makeCharacter(cast.otis);
  otis.g.position.set(0, 0.16, 0.14);
  car.add(otis.g);

  // Lifting rope (upper & lower halves so it parts dramatically on W.ropeCut!)
  const ropeUpper = cylMesh(ROPE_COL, 0.052, 0.052, 1, 0.014, 8);
  const ropeLower = cylMesh(ROPE_COL, 0.052, 0.052, 1, 0.014, 8);
  root.add(ropeUpper, ropeLower);

  // Bright silver shear flash / glint at the rope cut point
  const cutFlash = new THREE.Group();
  const blade = boxMesh('#e2edf0', 1.15, 0.18, 0.05, 0.016);
  const handle = cylMesh(WOOD_DK, 0.04, 0.045, 0.5, 0.012, 8);
  handle.rotation.z = Math.PI / 2;
  handle.position.x = 0.72;
  cutFlash.add(blade, handle);
  root.add(cutFlash);

  // Impact sparks & dust puffs at the platform lock moment
  const lockSparks = [];
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.05, 0.05),
      flat(i % 2 ? '#ffe588' : '#ff9848'),
    );
    sp.visible = false;
    root.add(sp);
    lockSparks.push(sp);
  }
  const lockDust = [];
  for (let i = 0; i < 8; i++) {
    const d = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 6),
      new THREE.MeshBasicMaterial({ color: '#ece0c6', transparent: true, opacity: 0.75, depthWrite: false }),
    );
    d.visible = false;
    root.add(d);
    lockDust.push(d);
  }

  // ---- CROWD OF FAIRGOERS + FACTORY OWNER ----
  // Placed flanking left and right on +z so every face is clearly visible to the camera!
  const ownerFair = makeCharacter(cast.owner);
  ownerFair.g.position.set(2.35, 0, 2.35);
  root.add(ownerFair.g);

  const crowdSpec = [
    [-2.45, 2.45, 0, 0.3], [-3.45, 2.95, 1, 0.9], [-2.15, 3.65, 2, 1.5], [-4.15, 1.65, 3, 2.1],
    [3.35, 2.85, 4, 2.7], [2.85, 3.75, 5, 3.3], [4.2, 1.85, 0, 3.9], [-3.2, 1.25, 4, 4.5],
    [3.9, 3.45, 3, 5.1], [-3.95, 3.45, 1, 5.7],
  ];
  const crowd = crowdSpec.map(([x, z, ci, ph]) => {
    const ch = makeCharacter(cast.crowd[ci]);
    ch.g.position.set(x, 0, z);
    root.add(ch.g);
    return { ch, ph, x, z };
  });

  function update(t, cam) {
    // Only animate thoroughly when near Crystal Palace shots (1, 6, 7, 8)
    let carY = 4.65;
    let bow = 1.0;
    let ropeIsCut = false;
    let otisX = 0;
    let otisWalk = false;
    let wheelSpeed = 0;
    let cutProgress = 0;

    if (t < SH.setup) {
      // Shot 1 (Hook): high above the crowd; subtle tension tremble right on "cut" (3.64)
      carY = 4.65 + 0.03 * Math.sin(t * 2.2);
      bow = 1.0;
      wheelSpeed = 0.25;
      cutProgress = clamp01((t - (W.hookCut - 0.18)) / 0.28);
    } else if (t < SH.rise) {
      // Shot 6 (Fair): platform sits at base; Otis walks onto it right on W.stepped (31.48)
      carY = 0.22;
      bow = 0.85;
      const stepU = smooth((t - 29.8) / 2.2);
      otisX = lerp(-2.35, 0, stepU);
      otisWalk = stepU > 0.01 && stepU < 0.99;
      wheelSpeed = 0.5;
    } else if (t < SH.cut) {
      // Shot 7 (Going Up): steam engine hauls platform from 0.22 -> 4.75
      const riseU = smooth((t - 33.1) / 4.6);
      carY = lerp(0.22, 4.75, riseU);
      bow = 1.0;
      wheelSpeed = 4.8 * (1 - 0.4 * riseU);
    } else {
      // Shot 8 (Twist): rope cut at W.ropeCut (39.46), drops a few inches on W.jerked (41.76), locks cold!
      ropeIsCut = t >= W.ropeCut;
      cutProgress = clamp01((t - (W.ropeCut - 0.16)) / 0.24);
      if (t < W.jerked) {
        // Brief suspense hang right after cut (or starts micro-slip right at 41.76)
        const pre = clamp01((t - W.ropeCut) / 0.25);
        carY = 4.75 - 0.06 * pre;
        bow = lerp(1.0, 0.55, pre);
      } else {
        // Sharp drop of ~0.42 m in 0.22 s, then sudden dead stop with crisp spring snap!
        const du = clamp01((t - W.jerked) / 0.22);
        const lockT = Math.max(0, t - (W.jerked + 0.22));
        const rattle = Math.exp(-lockT * 18) * Math.sin(lockT * 65) * 0.035;
        carY = 4.69 - 0.42 * du * du + rattle;
        bow = lerp(0.55, 0.0, clamp01((t - W.jerked) / 0.16));
      }
      wheelSpeed = ropeIsCut ? 0.3 : 1.2;
    }

    car.position.y = carY;
    const attachLocalY = carSpring.setBow(bow);
    const attachWorldY = carY + 2.65 + attachLocalY;
    const pulleyY = 10.15;

    // Lifting rope geometry
    if (!ropeIsCut) {
      const len = Math.max(0.1, pulleyY - attachWorldY);
      ropeUpper.visible = true;
      ropeUpper.position.set(0, (pulleyY + attachWorldY) / 2, 0);
      ropeUpper.scale.set(1, len, 1);
      ropeUpper.rotation.z = (t < SH.setup && t > W.hookCut - 0.1) ? 0.025 * Math.sin(t * 70) : 0;
      ropeLower.visible = false;
    } else {
      const cutElapsed = t - W.ropeCut;
      // Upper rope whips upward toward pulley
      const upLen = Math.max(0.35, (pulleyY - 8.15) * Math.exp(-cutElapsed * 2.2) + 0.45);
      ropeUpper.visible = true;
      ropeUpper.position.set(0.08 * Math.sin(cutElapsed * 14) * Math.exp(-cutElapsed * 2), pulleyY - upLen / 2, 0);
      ropeUpper.scale.set(1, upLen, 1);
      ropeUpper.rotation.z = 0.22 * Math.sin(cutElapsed * 11) * Math.exp(-cutElapsed * 1.5);
      // Lower cut rope end flops over the side of the spring
      ropeLower.visible = true;
      const flop = smooth(cutElapsed / 0.35);
      ropeLower.position.set(0.28 * flop, attachWorldY + 0.28 * (1 - flop), 0.08);
      ropeLower.scale.set(1, 0.65, 1);
      ropeLower.rotation.z = -1.25 * flop;
    }

    // Metallic blade flash sweeping across the rope in Shot 8 (and quick glint at end of Shot 1)
    if (t >= SH.cut && t >= W.ropeCut - 0.18 && t <= W.ropeCut + 0.38) {
      cutFlash.visible = true;
      const u = clamp01((t - (W.ropeCut - 0.18)) / 0.26);
      cutFlash.position.set(lerp(1.05, -0.55, u), attachWorldY + 0.45, 0.12);
      cutFlash.rotation.z = lerp(0.35, -0.25, u);
    } else if (t < SH.setup && t >= W.hookCut - 0.12 && t <= W.hookCut + 0.45) {
      cutFlash.visible = true;
      const u = clamp01((t - (W.hookCut - 0.12)) / 0.28);
      cutFlash.position.set(lerp(1.1, 0.18, u), attachWorldY + 0.45, 0.12);
      cutFlash.rotation.z = lerp(0.35, -0.05, u);
    } else {
      cutFlash.visible = false;
    }

    // Lock sparks & dust right when the platform stops dead (t = W.jerked + 0.22 = 41.98)
    const hitAge = t - (W.jerked + 0.22);
    for (let i = 0; i < lockSparks.length; i++) {
      if (t >= SH.cut && hitAge >= 0 && hitAge < 0.55) {
        const sg = i % 2 ? 1 : -1;
        const a = (i * 1.15) - 0.6;
        const dist = 0.15 + hitAge * 2.8;
        lockSparks[i].visible = true;
        lockSparks[i].position.set(
          sg * (1.02 - Math.abs(Math.cos(a)) * dist * 0.65),
          carY + 2.62 + Math.sin(a) * dist * 0.7 - hitAge * hitAge * 2.2,
          0.18 + (i % 3 - 1) * 0.08,
        );
        lockSparks[i].rotation.z = a;
        const sc = Math.max(0.01, 1 - hitAge / 0.55);
        lockSparks[i].scale.setScalar(sc);
      } else {
        lockSparks[i].visible = false;
      }
    }
    for (let i = 0; i < lockDust.length; i++) {
      if (t >= SH.cut && hitAge >= 0 && hitAge < 0.85) {
        const sg = i % 2 ? 1 : -1;
        const u = hitAge / 0.85;
        lockDust[i].visible = true;
        lockDust[i].position.set(
          sg * (0.95 + u * 0.55 + (i % 3) * 0.12),
          carY + 2.55 + (i % 4) * 0.16 + u * 0.45,
          0.25 + (i % 2) * 0.15,
        );
        lockDust[i].scale.setScalar(0.5 + u * 1.3);
        lockDust[i].material.opacity = 0.65 * (1 - u);
      } else {
        lockDust[i].visible = false;
      }
    }

    // Pulley, flywheel & boiler steam
    pulley.rotation.z = -t * wheelSpeed * 1.4;
    flywheel.rotation.z = -t * (1.8 + wheelSpeed);
    for (let i = 0; i < steamPuffs.length; i++) {
      const ph = frac(t * 0.55 + i / steamPuffs.length);
      steamPuffs[i].position.set(-6.2 + Math.sin(ph * 4 + i) * 0.25, 6.6 + ph * 3.0, -2.2 + Math.cos(ph * 3) * 0.15);
      steamPuffs[i].scale.setScalar(0.5 + ph * 1.4);
    }

    // Otis animation
    otis.g.position.set(otisX, 0.16, 0.14);
    if (otisWalk) {
      otis.pose({ ...walkPose(t * 1.6, 0.8), mouth: 'smile' });
    } else if (t >= SH.cut && t < W.ropeCut + 0.5) {
      // Calm raised hand giving the signal
      otis.pose(idle(t, 0.2, {
        armR: { hang: -1.1, bendHang: -0.35 },
        armL: { hang: -0.15 },
        mouth: 'smile',
      }));
    } else {
      otis.pose(idle(t, 0.2, {
        armR: { hang: 0.18, bendHang: 0.2 },
        armL: { hang: -0.18, bendHang: -0.2 },
        mouth: 'smile',
      }));
    }
    otis.face(cam, 0, 0.7, 0.4);

    // Factory owner in the crowd
    const ownerShout = t >= SH.rise && t >= W.shouted - 0.3 && t < SH.cut;
    const crowdGasp = t >= SH.cut && t >= W.gasped - 0.15;
    ownerFair.pose(idle(t, 1.3, {
      head: ownerShout ? -0.26 + 0.08 * Math.sin(t * 14) : crowdGasp ? -0.28 : -0.18,
      mouth: ownerShout ? 'open' : crowdGasp ? 'o' : 'grin',
      armL: ownerShout ? { hang: -2.4 + 0.25 * Math.sin(t * 14), bendHang: -0.3 }
        : crowdGasp ? { hang: -2.2, bendHang: -0.5 } : { hang: -0.25 },
      armR: crowdGasp ? { hang: 2.2, bendHang: 0.5 } : { hang: 0.2 },
    }));
    ownerFair.face(cam, -0.35, 0.7, 0.35);

    // Fair crowd reacting (looking up, then gasping with hands up!)
    for (const c of crowd) {
      const lookUp = (t < SH.setup) || (t >= SH.rise);
      c.ch.pose(idle(t, c.ph, {
        head: lookUp ? -0.22 + 0.04 * Math.sin(t * 1.8 + c.ph) : 0.04 * Math.sin(t * 1.4 + c.ph),
        mouth: crowdGasp ? (c.ph > 3 ? 'open' : 'o') : 'smile',
        armL: crowdGasp ? { hang: -2.1 - 0.15 * Math.sin(c.ph), bendHang: -0.6 } : { hang: -0.12 },
        armR: crowdGasp ? { hang: 2.1 + 0.15 * Math.cos(c.ph), bendHang: 0.6 } : { hang: 0.12 },
      }));
      c.ch.face(cam, c.x < 0 ? 0.35 : -0.35, 0.7, 0.35);
    }
  }
  return { update };
}

// =====================================================================================================
// LOCATION 2: 1854 NEW YORK STREET (SX = 80) — Shot 2
// =====================================================================================================
function buildStreet1854(g, cast) {
  const root = new THREE.Group();
  root.position.x = SX;
  g.add(root);
  const B = new Batch();

  // Cobblestone street & sidewalks
  B.box(toonMap(mudTex('#8f8779', 51, [16, 4])), 70, 0.4, 24, 0, -0.2, 5, { noEdge: true });
  B.box(toonMap(mudTex('#d7cbb2', 52, [16, 1])), 70, 0.16, 3.6, 0, 0.08, -0.4, { noEdge: true });
  B.box(toonMap(mudTex('#d7cbb2', 52, [16, 1])), 70, 0.16, 3.6, 0, 0.08, 11.4, { noEdge: true });

  // Uniform 5-storey (ground + 4 upper floors) brick city blocks along z = -6.8
  for (const [o, x, z] of [
    [{ W: 9.2, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#b36249', seed: 61, awning: true }, -10.5, -6.8],
    [{ W: 9.4, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#c5875a', seed: 62, door: true }, -0.5, -6.8],
    [{ W: 9.2, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#9c5a4a', seed: 63, awning: true }, 9.6, -6.8],
    [{ W: 9.0, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#bd7d58', seed: 64 }, -20.5, -6.8],
    [{ W: 9.0, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#a96850', seed: 65 }, 19.6, -6.8],
  ]) {
    const b = building({ roof: false, litRatio: 0.25, ...o });
    b.position.set(x, 0.16, z);
    root.add(b);
  }

  // Painted street hoarding sign: NEW YORK 1854 / 5 STOREYS MAX
  const SM = new THREE.Matrix4().makeRotationY(0.24).setPosition(-2.2, 0.16, 2.6);
  for (const dx of [-1.05, 1.05]) B.cyl(WOOD_DK, 0.08, 0.1, 2.9, dx, 1.45, -0.06, { M: SM, hull: 0.02 });
  signBoard(B, ['NEW YORK 1854', '5 STOREYS MAX'], 2.75, 1.55, 0, 2.05, 0, { M: SM, bg: '#f2e4c4', fg: INK, seed: 42 });

  // Exterior timber stairs climbing up the front of the center building
  for (let i = 0; i < 12; i++) {
    B.box(TIMBER, 1.1, 0.12, 0.34, -0.8 + i * 0.24, 0.3 + i * 0.22, -2.25, { hull: 0.015 });
  }
  B.box(WOOD_DK, 3.6, 0.1, 0.08, 0.6, 2.35, -1.75, { rz: 0.72, hull: 0.014 }); // stair handrail
  B.box(WOOD_DK, 0.1, 1.1, 0.1, -0.8, 0.8, -1.75, { hull: 0.014 });
  B.box(WOOD_DK, 0.1, 1.1, 0.1, 2.0, 3.2, -1.75, { hull: 0.014 });

  // Rickety exterior timber roof-jib & pulley hoist on the right of the center building
  B.box(WOOD_DK, 0.22, 0.22, 2.2, 2.6, 8.9, -2.0, { hull: 0.02 });
  B.cyl(IRON, 0.24, 0.24, 0.12, 2.6, 8.65, -1.15, { rz: Math.PI / 2, hull: 0.018, seg: 12 });

  lampPost(B, -5.8, 0.16, 1.1);
  lampPost(B, 5.2, 0.16, 1.1);
  barrel(B, -4.5, 0.16, -2.2);
  crate(B, 3.8, 0.16, -2.1, 0.75, 0.2);
  root.add(B.build());

  // Swinging freight crate hanging from exterior rope hoist
  const swingRig = new THREE.Group();
  swingRig.position.set(2.6, 8.65, -1.15);
  const sRope = cylMesh(ROPE_COL, 0.04, 0.04, 3.4, 0.012, 8);
  sRope.position.y = -1.7;
  const sCrate = boxMesh('#c5955c', 1.1, 1.0, 1.0, 0.024);
  sCrate.position.y = -3.8;
  swingRig.add(sRope, sCrate);
  root.add(swingRig);

  // Tired man trudging up the exterior stairs
  const stairMan = makeCharacter(cast.stairMan);
  root.add(stairMan.g);

  function update(t, cam) {
    if (t < SH.setup - 0.5 || t > SH.stakes + 0.5) return;
    // Sway the sketchy rope hoist ominously
    swingRig.rotation.z = 0.09 * Math.sin(t * 2.1);
    swingRig.rotation.x = 0.04 * Math.cos(t * 1.7);
    // Tired climber slowly steps up stairs, pausing exhausted on W.stairs (8.48)
    const u = smooth((t - SH.setup) / 4.2);
    const pause = t > W.stairs - 0.3;
    stairMan.g.position.set(lerp(-0.4, 1.35, u), 0.38 + lerp(0, 1.65, u), -2.05);
    if (!pause) {
      stairMan.pose({ ...walkPose(t * 1.1, 0.55), lean: 0.16, head: 0.15, mouth: 'o' });
    } else {
      stairMan.pose(idle(t, 0.5, {
        lean: 0.2,
        head: 0.18 + 0.05 * Math.sin(t * 4),
        mouth: 'o',
        armR: { hang: -2.2, bendHang: -1.1 }, // wiping brow!
        armL: { hang: 0.35, bendHang: 0.2 },
      }));
    }
    stairMan.face(cam, 0.2, 0.7, 0.35);
  }
  return { update };
}

// =====================================================================================================
// LOCATION 3: WAREHOUSE SHAFT CUTAWAY (WX = 120) — Shot 3
// =====================================================================================================
function buildWarehouseCutaway(g) {
  const root = new THREE.Group();
  root.position.x = WX;
  g.add(root);
  const B = new Batch();

  // Street ground & flat neighbouring 5-storey brick skyline (revealed on pull-back)
  B.box(toonMap(mudTex('#8f8779', 55, [16, 4])), 70, 0.4, 24, 0, -0.2, 5, { noEdge: true });
  for (const [o, x, z] of [
    [{ W: 9.0, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#b26b54', seed: 71 }, -9.4, -4.5],
    [{ W: 9.0, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#c39762', seed: 72 }, 9.4, -4.5],
    [{ W: 9.0, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#9c6252', seed: 73 }, 18.8, -4.5],
    [{ W: 9.0, D: 8, floors: 4, gh: 2.8, fh: 1.85, brick: '#aa6f58', seed: 74 }, -18.8, -4.5],
  ]) {
    const b = building({ roof: false, litRatio: 0.2, ...o });
    b.position.set(x, 0, z);
    root.add(b);
  }

  // Open-front cutaway warehouse shell at (0, 0, -2.0)
  const wBrick = toonMap(brickTex('#9e523e', 81));
  const wDark = toonMap(brickTex('#87503f', 82));
  B.box(wDark, 8.0, 10.6, 0.45, 0, 5.3, -4.0, { hull: 0.03 }); // back wall
  for (const sx of [-1, 1]) {
    B.box(wBrick, 0.65, 10.6, 4.4, sx * 3.8, 5.3, -2.0, { hull: 0.03 }); // side walls
    // Timber floor ledges flanking the central shaft
    for (const fy of [2.5, 5.0, 7.5]) {
      B.box(TIMBER, 2.2, 0.22, 3.8, sx * 2.45, fy, -2.0, { hull: 0.02 });
    }
    // Vertical timber hoist guides
    B.box(WOOD_DK, 0.18, 10.0, 0.2, sx * 1.25, 5.0, -1.6, { hull: 0.018 });
  }
  B.box(wBrick, 8.4, 0.65, 4.8, 0, 10.55, -2.0, { hull: 0.03 }); // roofline cornice
  B.box('#d8c7a3', 8.7, 0.26, 5.0, 0, 10.95, -2.0, { hull: 0.025 });
  B.cyl(IRON, 0.36, 0.36, 0.16, 0, 9.85, -1.6, { rx: Math.PI / 2, hull: 0.02, seg: 14 }); // overhead pulley
  B.box(toonMap(woodTex('#a88258', 84, 4)), 7.6, 0.2, 4.0, 0, 0.1, -2.0, { hull: 0.02 }); // ground floor

  // Painted rent sign mounted clearly beside the upper storey (revealed as camera pulls back)
  const RM = new THREE.Matrix4().makeRotationY(-0.2).setPosition(4.6, 4.2, 0.55);
  B.box(WOOD_DK, 0.12, 4.4, 0.12, 0, -2.1, -0.06, { M: RM, hull: 0.016 });
  signBoard(B, ['TOP FLOOR', 'CHEAP RENT'], 2.55, 1.45, 0, 0, 0, { M: RM, bg: '#f2e3c0', fg: INK, seed: 48 });

  // Warehouse props on side shelves
  crate(B, -2.5, 2.61, -2.2, 0.7, 0.1);
  barrel(B, 2.4, 2.61, -2.3, 0.9);
  crate(B, -2.4, 5.11, -2.3, 0.65, -0.2);
  crate(B, 2.4, 0.2, -2.2, 0.8, 0.15);
  root.add(B.build());

  // Breakable central timber trap/floor planks at y = 5.0 and y = 2.5 (hinge down when smashed!)
  const makeFloorFlaps = (y) => {
    const left = new THREE.Group();
    left.position.set(-1.15, y, -1.6);
    const lb = boxMesh('#b98d57', 1.12, 0.16, 1.9, 0.018);
    lb.position.x = 0.56;
    left.add(lb);
    const right = new THREE.Group();
    right.position.set(1.15, y, -1.6);
    const rb = boxMesh('#b98d57', 1.12, 0.16, 1.9, 0.018);
    rb.position.x = -0.56;
    right.add(rb);
    root.add(left, right);
    return { left, right };
  };
  const floor2 = makeFloorFlaps(5.0);
  const floor1 = makeFloorFlaps(2.5);

  // Heavy freight platform loaded with crates
  const freight = new THREE.Group();
  freight.position.set(0, 7.2, -1.6);
  const FB = new Batch();
  FB.box(toonMap(woodTex('#b88952', 87, 3)), 2.0, 0.18, 1.65, 0, 0, 0, { hull: 0.022 });
  FB.box(IRON, 0.12, 1.6, 0.12, -0.92, 0.85, 0, { hull: 0.014 });
  FB.box(IRON, 0.12, 1.6, 0.12, 0.92, 0.85, 0, { hull: 0.014 });
  FB.box(IRON, 2.0, 0.14, 0.14, 0, 1.65, 0, { hull: 0.016 });
  crate(FB, -0.42, 0.09, 0.05, 0.72, 0.1, '#c99c64');
  crate(FB, 0.42, 0.09, -0.05, 0.68, -0.15, '#b6854d');
  crate(FB, 0.0, 0.79, 0.0, 0.58, 0.25, '#d2a66e');
  freight.add(FB.build());
  root.add(freight);

  // Snapping rope
  const wRopeTop = cylMesh(ROPE_COL, 0.05, 0.05, 1, 0.014, 8);
  const wRopeBot = cylMesh(ROPE_COL, 0.05, 0.05, 1, 0.014, 8);
  root.add(wRopeTop, wRopeBot);

  // Flying wooden splinters & dust billows
  const splinters = [];
  const r = rng(303);
  for (let i = 0; i < 16; i++) {
    const sp = boxMesh(i % 2 ? TIMBER : '#c99b62', 0.45 + r() * 0.35, 0.09, 0.14, 0.012);
    sp.visible = false;
    root.add(sp);
    splinters.push({
      m: sp, floorIdx: i < 8 ? 2 : 1,
      vx: (r() - 0.5) * 4.5, vy: 1.5 + r() * 2.5, vz: 1.2 + r() * 2.2,
      rx: (r() - 0.5) * 9, rz: (r() - 0.5) * 9,
    });
  }
  const dust = [];
  for (let i = 0; i < 12; i++) {
    const d = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 9, 7),
      new THREE.MeshBasicMaterial({ color: '#e6d8be', transparent: true, opacity: 0.7, depthWrite: false }),
    );
    d.visible = false;
    root.add(d);
    dust.push({ m: d, idx: i });
  }

  function update(t) {
    if (t < SH.stakes - 0.5 || t > SH.idea + 0.5) return;
    const tSnap = W.snapped; // 11.28
    const tHit2 = 12.28;     // smashes through y = 5.0 ("crashed" 12.44)
    const tHit1 = 12.88;     // smashes through y = 2.5
    const tGround = 13.32;   // slams onto ground floor

    let fy = 7.2, tilt = 0;
    if (t < tSnap) {
      fy = 7.2 + 0.03 * Math.sin(t * 28); // strained rope shudder!
      wRopeTop.visible = true;
      wRopeTop.position.set(0, 9.35, -1.6);
      wRopeTop.scale.set(1, 1.15, 1);
      wRopeTop.rotation.z = 0.03 * Math.sin(t * 50);
      wRopeBot.visible = false;
    } else {
      const dt = t - tSnap;
      if (t < tGround) {
        const u = clamp01(dt / (tGround - tSnap));
        fy = 7.2 - 6.95 * u * u;
        tilt = 0.14 * Math.sin(u * 9);
      } else {
        const gt = t - tGround;
        fy = 0.25 + Math.abs(Math.sin(gt * 18)) * 0.18 * Math.exp(-gt * 6);
        tilt = 0.14;
      }
      // Recoiling snapped upper rope stub
      wRopeTop.visible = true;
      const topL = Math.max(0.25, 0.55 * Math.exp(-dt * 2) + 0.22);
      wRopeTop.position.set(0.1 * Math.sin(dt * 12) * Math.exp(-dt * 1.5), 9.85 - topL / 2, -1.6);
      wRopeTop.scale.set(1, topL, 1);
      wRopeTop.rotation.z = 0.28 * Math.sin(dt * 10) * Math.exp(-dt * 1.5);
      // Trailing severed lower rope
      wRopeBot.visible = true;
      wRopeBot.position.set(0.18, fy + 1.9, -1.6);
      wRopeBot.scale.set(1, 0.5, 1);
      wRopeBot.rotation.z = -0.65;
    }
    freight.position.y = fy;
    freight.rotation.z = tilt;

    // Floor flaps smashing downward
    const f2 = smooth((t - tHit2) / 0.24);
    floor2.left.rotation.z = -1.35 * f2;
    floor2.right.rotation.z = 1.35 * f2;
    const f1 = smooth((t - tHit1) / 0.24);
    floor1.left.rotation.z = -1.35 * f1;
    floor1.right.rotation.z = 1.35 * f1;

    // Flying splinters
    for (const s of splinters) {
      const t0 = s.floorIdx === 2 ? tHit2 : tHit1;
      const age = t - t0;
      if (age >= 0 && age < 1.6) {
        s.m.visible = true;
        s.m.position.set(s.vx * age, (s.floorIdx === 2 ? 5.0 : 2.5) + s.vy * age - 4.8 * age * age, -1.4 + s.vz * age);
        s.m.rotation.set(s.rx * age, 0, s.rz * age);
      } else {
        s.m.visible = false;
      }
    }

    // Dust billows on each impact
    for (const d of dust) {
      const tier = d.idx % 3;
      const t0 = tier === 0 ? tHit2 : tier === 1 ? tHit1 : tGround;
      const y0 = tier === 0 ? 5.0 : tier === 1 ? 2.5 : 0.45;
      const age = t - t0;
      if (age >= 0 && age < 1.8) {
        const u = age / 1.8;
        d.m.visible = true;
        d.m.position.set(((d.idx % 4) - 1.5) * 0.75 * (0.4 + u), y0 + u * 0.9, -1.1 + u * 1.4);
        d.m.scale.setScalar(0.6 + u * 2.1);
        d.m.material.opacity = 0.65 * (1 - u);
      } else {
        d.m.visible = false;
      }
    }
  }
  return { update };
}

// =====================================================================================================
// LOCATION 4: YONKERS WORKSHOP (YX = 160) — Shots 4 & 5
// =====================================================================================================
function buildWorkshop(g, cast) {
  const root = new THREE.Group();
  root.position.x = YX;
  g.add(root);
  const B = new Batch();

  // Warm plank workshop floor & brick/plaster walls
  B.box(toonMap(woodTex('#b98c5c', 91, 6, [4, 4])), 14, 0.3, 10, 0, -0.15, 0, { noEdge: true });
  B.box(toonMap(brickTex('#a9644d', 92)), 14, 5.5, 0.35, 0, 2.75, -3.4, { hull: 0.02 });
  B.box(toonMap(plasterTex('#e6d4b3', 93)), 0.35, 5.5, 10, -5.8, 2.75, 1.2, { hull: 0.02 });
  B.box(toonMap(plasterTex('#e6d4b3', 94)), 0.35, 5.5, 10, 5.8, 2.75, 1.2, { hull: 0.02 });
  // Overhead timber rafters
  for (let x = -4.5; x <= 4.5; x += 2.2) B.box(WOOD_DK, 0.22, 0.28, 8.5, x, 4.9, 0.5, { hull: 0.018 });

  // Painted Yonkers workshop sign on the back wall (placed right of prototype frame so it reads cleanly)
  signBoard(B, ['OTIS SAFETY HOIST', 'YONKERS • 1853'], 3.2, 1.22, 1.1, 3.0, -3.18, {
    bg: '#f2e3c2', fg: INK, seed: 55, pad: 0.14,
  });

  // Otis's 3.0 m wooden prototype hoist frame (center-left)
  const fx = -1.35, fz = -1.1;
  B.box(WOOD_DK, 1.7, 0.12, 1.2, fx, 0.06, fz, { hull: 0.018 });
  for (const sx of [-1, 1]) {
    B.box(TIMBER, 0.14, 3.05, 0.16, fx + sx * 0.68, 1.58, fz, { hull: 0.016 });
    addRackRail(root, B, fx + sx * 0.59, 0.3, 2.85, fz, -sx, 0.45);
  }
  B.box(WOOD_DK, 1.65, 0.16, 0.22, fx, 3.12, fz, { hull: 0.018 });
  B.cyl(ROPE_COL, 0.028, 0.028, 1.15, fx, 2.55, fz, { hull: 0.008, seg: 6 });
  // Mini test platform inside the prototype frame
  B.box('#c99a62', 1.12, 0.1, 0.9, fx, 0.95, fz, { hull: 0.016 });
  for (const sx of [-1, 1]) B.box(TIMBER, 0.08, 1.0, 0.1, fx + sx * 0.52, 1.45, fz, { hull: 0.012 });
  B.box(WOOD_DK, 1.12, 0.1, 0.12, fx, 1.95, fz, { hull: 0.014 });
  B.box(STEEL, 0.95, 0.06, 0.1, fx, 2.04, fz, { hull: 0.012 });

  // Mechanic's timber workbench on the right with tools & empty Order Ledger!
  const bx = 1.45, bz = -0.65;
  B.box(toonMap(woodTex('#a87948', 95, 3)), 2.2, 0.12, 1.1, bx, 0.88, bz, { hull: 0.02 });
  for (const [dx, dz] of [[-0.95, -0.42], [0.95, -0.42], [-0.95, 0.42], [0.95, 0.42]]) {
    B.box(WOOD_DK, 0.12, 0.86, 0.12, bx + dx, 0.43, bz + dz, { hull: 0.014 });
  }
  // Spare brass gears & curved spring resting on the bench
  B.cyl(BRASS, 0.16, 0.16, 0.05, bx - 0.65, 0.97, bz + 0.15, { hull: 0.01, seg: 12 });
  B.cyl(IRON, 0.12, 0.12, 0.05, bx - 0.42, 0.97, bz - 0.12, { hull: 0.01, seg: 10 });
  // Large tilted open Order Ledger ("ORDERS: 0") so it reads clearly in Shot 4!
  const LM = new THREE.Matrix4().makeTranslation(bx + 0.08, 1.15, bz + 0.05)
    .multiply(new THREE.Matrix4().makeRotationY(-0.14))
    .multiply(new THREE.Matrix4().makeRotationX(-0.56));
  B.box('#5e332c', 1.14, 0.8, 0.06, 0, 0, -0.02, { M: LM, hull: 0.014 });
  signBoard(B, ['ORDERS', '0'], 1.04, 0.7, 0, 0, 0.02, { M: LM, bg: '#faf2dc', fg: '#9c322c', seed: 58, pad: 0.13 });

  // Workshop clutter
  crate(B, -3.7, 0, -2.2, 0.72, 0.15);
  barrel(B, 3.3, 0, -2.1);
  root.add(B.build());

  // Otis standing beside his prototype frame
  const otisShop = makeCharacter(cast.otis);
  otisShop.g.position.set(-0.22, 0, -0.45);
  root.add(otisShop.g);

  // Laughing Factory Owner standing on the left of the frame (revealed in Shot 5)
  const ownerShop = makeCharacter(cast.owner);
  ownerShop.g.position.set(-2.45, 0, 0.02);
  root.add(ownerShop.g);

  // Wooden rod the owner snaps cleanly in half on W.breaks (26.12) & drops on W.falls (27.22)!
  const rodL = boxMesh('#d8a762', 0.36, 0.055, 0.055, 0.012);
  const rodR = boxMesh('#d8a762', 0.36, 0.055, 0.055, 0.012);
  root.add(rodL, rodR);

  function update(t, cam) {
    if (t < SH.idea - 0.5 || t > SH.fair + 0.5) return;
    const sad = t >= W.cared - 0.25 && t < SH.mockery;
    otisShop.pose(idle(t, 0.4, {
      head: sad ? 0.22 : 0.03 * Math.sin(t * 1.4),
      lean: sad ? 0.07 : 0,
      mouth: sad ? 'o' : 'smile',
      armL: sad ? { hang: -0.08 } : { hang: -0.65, bendHang: -0.35 },
      armR: { hang: 0.15 },
    }));
    otisShop.face(cam, 0.1, 0.7, 0.35);

    // Owner laughing (W.laughed 24.48), snapping rod (W.breaks 26.12), dropping halves (W.falls 27.22)
    const laugh = t >= W.laughed - 0.2 && t < W.breaks - 0.2;
    const broke = t >= W.breaks;
    const dropped = t >= W.falls - 0.12;
    ownerShop.pose(idle(t, 2.1, {
      hip: laugh ? 0.035 * Math.sin(t * 15) : 0.01 * Math.sin(t * 2.8),
      head: laugh ? -0.22 + 0.1 * Math.sin(t * 15) : 0.05,
      mouth: laugh ? 'grin' : broke ? 'open' : 'grin',
      armL: broke
        ? { x: -0.32, y: 0.96, bend: -1 }
        : { x: -0.18, y: 1.02 + (laugh ? 0.05 * Math.sin(t * 15) : 0), bend: -1 },
      armR: broke
        ? { x: 0.32, y: 0.96, bend: 1 }
        : { x: 0.18, y: 1.02 + (laugh ? 0.05 * Math.sin(t * 15) : 0), bend: 1 },
    }));
    ownerShop.face(cam, 0.2, 0.7, 0.35);

    // Animate the wooden rod in front of the owner's hands
    const ox = -2.45, oz = 0.32;
    if (!broke) {
      const y = 1.02 + (laugh ? 0.05 * Math.sin(t * 15) : 0);
      rodL.position.set(ox - 0.17, y, oz);
      rodL.rotation.z = 0;
      rodR.position.set(ox + 0.17, y, oz);
      rodR.rotation.z = 0;
    } else if (!dropped) {
      const su = clamp01((t - W.breaks) / 0.16);
      rodL.position.set(ox - 0.17 - 0.1 * su, 1.02 - 0.05 * su, oz);
      rodL.rotation.z = 0.55 * su;
      rodR.position.set(ox + 0.17 + 0.1 * su, 1.02 - 0.05 * su, oz);
      rodR.rotation.z = -0.55 * su;
    } else {
      const ft = t - (W.falls - 0.12);
      const y = Math.max(0.05, 0.97 - 4.5 * ft * ft);
      rodL.position.set(ox - 0.29 - 0.18 * Math.min(ft, 0.45), y, oz + 0.12 * Math.min(ft, 0.45));
      rodL.rotation.z = y > 0.06 ? 0.55 + ft * 6 : 0.02;
      rodR.position.set(ox + 0.29 + 0.18 * Math.min(ft, 0.45), y, oz + 0.1 * Math.min(ft, 0.45));
      rodR.rotation.z = y > 0.06 ? -0.55 - ft * 6 : -0.02;
    }
  }
  return { update };
}

// =====================================================================================================
// LOCATION 5: MECHANISM CUTAWAY STAGE (MX = 240, 1.5x scale, COOL BLUE) — Shots 9, 10, 11
// =====================================================================================================
function buildCutaway(g) {
  const root = new THREE.Group();
  root.position.x = MX;
  g.add(root);
  const B = new Batch();

  // Clean slate-blue blueprint/workshop backdrop so every steel & iron edge pops
  B.box(toonMap(plasterTex('#4a5f70', 111)), 24, 16, 0.4, 0, 6.0, -3.6, { noEdge: true });
  B.box(toon('#3c4d5b'), 24, 0.4, 12, 0, -0.2, 0, { noEdge: true });

  // Oversized 1.5x scale shaft columns & chunky saw-toothed iron rack rails!
  const beamX = 1.82;
  const beamMat = toonMap(woodTex('#b98c58', 112, 3));
  for (const sx of [-1, 1]) {
    B.box(beamMat, 0.42, 11.5, 0.48, sx * beamX, 5.5, 0, { hull: 0.03 });
    addRackRail(root, B, sx * 1.56, 0.5, 10.2, 0, -sx, 1.45);
  }
  root.add(B.build());

  // ---- ANIMATED 1.5x SCALE HOIST HEAD CARRIAGE ----
  const carriage = new THREE.Group();
  root.add(carriage);
  const CB = new Batch();
  // Heavy timber hoist crossbeam + iron side shoes
  CB.box(toonMap(woodTex(WOOD_DK, 113, 2)), 2.95, 0.34, 0.42, 0, 0, 0, { hull: 0.028 });
  for (const sx of [-1, 1]) {
    CB.box(beamMat, 0.22, 2.4, 0.28, sx * 1.38, -1.25, 0, { hull: 0.022 });
    CB.box(IRON, 0.32, 0.42, 0.46, sx * 1.42, 0, 0, { hull: 0.02 });
  }
  carriage.add(CB.build());

  // 1.5x articulated curved steel wagon spring + crimson-tipped iron catches
  const bigSpring = makeSpringAssembly(1.42);
  bigSpring.g.position.set(0, 0.22, 0);
  carriage.add(bigSpring.g);

  // Dead-center swapping enamel cutaway plaques mounted directly below the crossbeam (zero edge clipping!)
  const makePlaque = (lines, bg, fg, seed, w = 1.88, h = 0.58) => {
    const p = new THREE.Group();
    p.position.set(0, -0.62, 0.24);
    const PB = new Batch();
    signBoard(PB, lines, w, h, 0, 0, 0, { bg, fg, seed, pad: 0.14 });
    p.add(PB.build());
    carriage.add(p);
    return p;
  };
  const springPlate = makePlaque(['WAGON SPRING'], '#eef3f5', INK, 62, 1.85, 0.56);
  const railsPlate = makePlaque(['SAW-TOOTHED', 'RAILS'], '#eef3f5', INK, 61, 1.85, 0.68);
  const lockedPlate = makePlaque(['LOCKED!'], '#c43e33', '#faf0d6', 63, 1.66, 0.58);

  // Articulated 12-segment lifting rope (goes visibly limp and curls sideways on W.slack = 55.70!)
  const RN = 12;
  const ropeSegs = [];
  for (let i = 0; i < RN; i++) {
    const rs = cylMesh(ROPE_COL, 0.072, 0.072, 0.45, 0.016, 10);
    root.add(rs);
    ropeSegs.push(rs);
  }

  // 16 bright golden-orange sparks bursting from BOTH rack teeth on W.jamming (57.42)
  const sparks = [];
  for (let i = 0; i < 16; i++) {
    const sp = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.065, 0.065),
      flat(i % 2 ? '#ffeb8a' : '#ff9442'),
    );
    sp.visible = false;
    root.add(sp);
    sparks.push(sp);
  }

  function update(t) {
    if (t < SH.spring - 0.5 || t > SH.last + 0.5) return;

    let cutY = 3.5;
    let bow = 1.0;
    let slackU = 0;
    let lockPop = 0;

    if (t < SH.rails) {
      // Shot 9 (44.25–49.64): carriage climbs steadily; rope pulls spring into taut bow on W.pulled (47.60)
      const u = smooth((t - SH.spring) / (SH.rails - SH.spring));
      cutY = lerp(3.4, 4.3, u);
      bow = lerp(0.72, 1.0, smooth((t - (W.pulled - 0.6)) / 1.0));
    } else if (t < SH.snap) {
      // Shot 10 (49.64–54.52): carriage glides smoothly up past the saw-toothed rails with catches CLEAR!
      const u = (t - SH.rails) / (SH.snap - SH.rails);
      cutY = lerp(4.3, 5.25, u);
      bow = 1.0;
    } else {
      // Shot 11 (54.52–59.48):
      //   W.slack (55.70): rope goes slack & curls
      //   W.snappedFlat (56.60): spring snaps violently flat (0.16 s)
      //   W.jamming (57.42): catches slam deep into teeth + sparks + LOCKED plate flips up!
      slackU = smooth((t - W.slack) / 0.42);
      const snapU = smooth((t - W.snappedFlat) / 0.18);
      bow = 1.0 - snapU;
      const dropU = clamp01((t - W.snappedFlat) / 0.35);
      const jamAge = Math.max(0, t - W.jamming);
      const recoil = t >= W.jamming ? Math.exp(-jamAge * 20) * Math.sin(jamAge * 70) * 0.04 : 0;
      cutY = 5.25 - 0.32 * dropU * dropU + recoil;
      lockPop = smooth((t - W.jamming) / 0.22);
    }

    carriage.position.y = cutY;
    const attachLocalY = bigSpring.setBow(bow);
    const attachY = cutY + 0.22 + attachLocalY;

    // Articulated rope segments: taut straight line when slackU=0, curling limp S-curve when slackU=1
    for (let i = 0; i < RN; i++) {
      const f0 = i / RN, f1 = (i + 1) / RN;
      const y0 = attachY + f0 * (4.6 - 1.7 * slackU);
      const y1 = attachY + f1 * (4.6 - 1.7 * slackU);
      const x0 = slackU * (0.55 * Math.sin(f0 * 5.2) * f0 + 0.35 * f0);
      const x1 = slackU * (0.55 * Math.sin(f1 * 5.2) * f1 + 0.35 * f1);
      const z0 = slackU * 0.16 * Math.sin(f0 * 3.8);
      const z1 = slackU * 0.16 * Math.sin(f1 * 3.8);
      const seg = ropeSegs[i];
      seg.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      seg.rotation.z = -Math.atan2(x1 - x0, y1 - y0);
      seg.scale.y = Math.hypot(x1 - x0, y1 - y0) / 0.45 + 0.06;
    }

    // Centered cutaway plaques swap cleanly per shot beat: WAGON SPRING -> SAW-TOOTHED RAILS -> LOCKED!
    springPlate.visible = t < SH.rails;
    railsPlate.visible = t >= SH.rails && t < SH.snap;
    lockedPlate.visible = lockPop > 0.02;
    lockedPlate.rotation.x = lerp(-Math.PI / 2, 0, lockPop);
    lockedPlate.scale.setScalar(lerp(0.6, 1.0, lockPop));

    // Metallic sparks bursting from both rack contact points on W.jamming
    const sparkAge = t - W.jamming;
    for (let i = 0; i < sparks.length; i++) {
      if (sparkAge >= 0 && sparkAge < 0.65) {
        const sg = i % 2 ? 1 : -1;
        const a = ((i >> 1) / 8) * Math.PI - Math.PI / 2;
        const d = 0.12 + sparkAge * 3.2;
        sparks[i].visible = true;
        sparks[i].position.set(
          sg * (1.46 - Math.cos(a) * d * 0.65),
          cutY + 0.18 + Math.sin(a) * d * 0.85 - sparkAge * sparkAge * 2.4,
          0.26 + (i % 3 - 1) * 0.08,
        );
        sparks[i].rotation.z = sg * a;
        sparks[i].scale.setScalar(Math.max(0.01, 1 - sparkAge / 0.65));
      } else {
        sparks[i].visible = false;
      }
    }
  }
  return { update };
}

// =====================================================================================================
// LOCATION 6: 1857 NEW YORK & GROWING SKYLINE (NX = 320, GOLD) — Shot 12
// =====================================================================================================
function buildNewYork1857(g, cast) {
  const root = new THREE.Group();
  root.position.x = NX;
  g.add(root);
  const B = new Batch();

  // Golden Broadway street & wide sidewalk
  B.box(toonMap(mudTex('#968b7a', 121, [16, 4])), 80, 0.4, 28, 0, -0.2, 8, { noEdge: true });
  B.box(toonMap(mudTex('#dfd2b6', 122, [16, 1])), 80, 0.16, 4.2, 0, 0.08, 5.9, { noEdge: true });
  B.box(toonMap(mudTex('#dfd2b6', 122, [16, 1])), 80, 0.16, 3.4, 0, 0.08, 17.5, { noEdge: true });

  // Hero 5-storey 1857 New York Department Store (E.V. Haughwout inspired)
  const store = building({
    W: 9.6, D: 8.4, floors: 4, gh: 3.1, fh: 1.85, brick: '#c9a678', trim: '#efe3c6',
    seed: 125, litRatio: 0.75, door: true, roof: false, doorColor: '#36564f',
  });
  store.position.set(0, 0.16, 0);
  root.add(store);

  // HUGE high-contrast painted storefront sign across 2nd storey (~50% frame width from wide skyline camera!)
  signBoard(B, ['OTIS PASSENGER LIFT', 'NEW YORK • 1857'], 5.5, 2.1, 0, 4.85, 4.35, {
    bg: '#f5e8c8', fg: INK, seed: 126, pad: 0.13,
  });

  // Glowing storefront glass shaft bay on right side of ground floor showing the rising passenger lift
  B.box(flat(INK), 1.9, 2.75, 0.12, 2.75, 1.72, 4.22, { noEdge: true });
  B.box(flat('#35444d'), 1.72, 2.58, 0.08, 2.75, 1.72, 4.25, { noEdge: true });

  // Classic low flanking 1857 buildings along Broadway
  for (const [o, x, z] of [
    [{ W: 8.6, D: 8, floors: 4, gh: 2.9, fh: 1.85, brick: '#b2684d', seed: 127 }, -9.6, -0.5],
    [{ W: 8.6, D: 8, floors: 4, gh: 2.9, fh: 1.85, brick: '#a85f4b', seed: 128 }, 9.6, -0.5],
  ]) {
    const b = building({ roof: false, litRatio: 0.45, ...o });
    b.position.set(x, 0.16, z);
    root.add(b);
  }

  lampPost(B, -5.6, 0.16, 7.2);
  lampPost(B, 5.6, 0.16, 7.2);
  root.add(B.build());

  // Glowing warm brass-and-wood passenger elevator cab gliding upward inside the store window!
  const cab = new THREE.Group();
  const cabBox = boxMesh('#f6d27a', 1.32, 1.15, 0.18, 0.02);
  const cabTrim = boxMesh(BRASS, 1.38, 0.12, 0.22, 0.012);
  cabTrim.position.y = 0.56;
  cab.add(cabBox, cabTrim);
  cab.position.set(2.75, 1.0, 4.32);
  root.add(cab);

  // ---- GROWING SKYSCRAPER TOWERS BEHIND THE 1857 STORE ----
  // Start low (hidden behind 5-storey roofline) and telescope smoothly UPWARD on "cities started growing upward"!
  const towerDefs = [
    { x: -6.2, z: -10.5, W: 6.8, D: 6.4, floors: 13, brick: '#c68a5c', seed: 131, delay: 0.0 },
    { x:  0.0, z: -11.5, W: 7.4, D: 7.0, floors: 16, brick: '#d4b37e', seed: 132, delay: 0.1 },
    { x:  6.4, z: -10.5, W: 6.8, D: 6.4, floors: 14, brick: '#b76c52', seed: 133, delay: 0.05 },
    { x: -11.5, z: -13.5, W: 7.2, D: 6.8, floors: 13, brick: '#9c6756', seed: 134, delay: 0.16 },
    { x: 11.5, z: -13.5, W: 7.2, D: 6.8, floors: 14, brick: '#c89a64', seed: 135, delay: 0.14 },
    { x: -3.5, z: -16.5, W: 7.6, D: 7.2, floors: 19, brick: '#b97b58', seed: 136, delay: 0.2 },
    { x:  3.8, z: -16.5, W: 7.6, D: 7.2, floors: 18, brick: '#c9a672', seed: 137, delay: 0.24 },
  ];
  const towers = towerDefs.map((td) => {
    const b = building({
      W: td.W, D: td.D, floors: td.floors, gh: 2.8, fh: 1.75, brick: td.brick,
      seed: td.seed, litRatio: 0.65, roof: true, door: false,
    });
    const fullH = b.userData.H;
    b.position.set(td.x, -(fullH - 9.0), td.z);
    root.add(b);
    return { b, fullH, delay: td.delay };
  });

  // Strolling 1857 New Yorkers on the sunlit sidewalk
  const walkers = [
    { ch: makeCharacter(cast.crowd[2]), x0: -4.8, z: 6.1, v: 0.5, ph: 0.2 },
    { ch: makeCharacter(cast.crowd[0]), x0: 4.1, z: 5.9, v: -0.62, ph: 1.4 },
    { ch: makeCharacter(cast.otis), x0: -1.1, z: 5.3, v: 0.0, ph: 2.1 },
  ];
  for (const w of walkers) root.add(w.ch.g);

  function update(t, cam) {
    if (t < SH.last - 0.5) return;
    const localT = t - SH.last;
    // Passenger cab glides smoothly upward through the glass window
    cab.position.y = 1.15 + 1.1 * smooth(localT / 3.8);

    // Skyscrapers sprout smoothly upward as narration hits "Then cities started growing upward" (62.86–63.84)
    for (const tw of towers) {
      const u = smooth((t - (61.1 + tw.delay)) / 2.15);
      tw.b.position.y = lerp(-(tw.fullH - 9.0), 0.16, u);
    }

    // Walkers & Otis admiring the 1857 store
    for (const w of walkers) {
      const x = w.x0 + w.v * localT;
      w.ch.g.position.set(x, 0.16, w.z);
      if (Math.abs(w.v) > 0.05) {
        w.ch.pose({ ...walkPose(t * 1.4 + w.ph, 0.8), mouth: 'smile' });
      } else {
        w.ch.pose(idle(t, w.ph, { head: -0.14, armR: { hang: -0.7, bendHang: -0.3 } }));
      }
      w.ch.face(cam, 0, 0.7, 0.35);
    }
  }
  return { update };
}

// =====================================================================================================
// WORLD ENTRY POINT
// =====================================================================================================
export function buildWorld() {
  const g = new THREE.Group();
  const cast = makeCast();

  const palace = buildCrystalPalace(g, cast);
  const street = buildStreet1854(g, cast);
  const warehouse = buildWarehouseCutaway(g);
  const workshop = buildWorkshop(g, cast);
  const cutaway = buildCutaway(g);
  const ny1857 = buildNewYork1857(g, cast);

  return {
    g,
    update(t, cameraPos) {
      palace.update(t, cameraPos);
      street.update(t, cameraPos);
      warehouse.update(t);
      workshop.update(t, cameraPos);
      cutaway.update(t);
      ny1857.update(t, cameraPos);
    },
  };
}
