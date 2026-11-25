// 003 shared: timing, set positions, light presets, palette, helpers and the cast used by several places.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, brickTex, woodTex, mudTex, plasterTex, signTex,
  Batch, boxMesh, cylMesh, building, lampPost, barrel, crate, hullMat,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import timing from '../timing.json';

export const { W } = timing;
export const SH = timing.CUT; // shot starts (s)

// Location X-offsets (sets are built in world coordinates)
export const CX = 0;    // Crystal Palace Hall (1854)
export const SX = 80;   // 1854 New York Street
export const WX = 120;  // Warehouse Shaft Cutaway
export const YX = 160;  // Yonkers Workshop (1853)
export const MX = 240;  // Mechanism Cutaway Stage (1.5x scale, cool blue)
export const NX = 320;  // 1857 New York & Growing Skyline

export const HALL = { shadow: 24, fogD: [35, 160] };
export const STREET = { shadow: 30, fogD: [35, 180] };
export const SHOP = { shadow: 14, fogD: [30, 140] };
export const MECH = { shadow: 12, fogD: [25, 120] };

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const frac = (x) => x - Math.floor(x);

export const IRON = '#435058';
export const STEEL = '#9cb1bd';
export const TIMBER = '#b88954';
export const WOOD_DK = '#7d5634';
export const ROPE_COL = '#c9a66b';
export const BRASS = '#d8b25a';
export const SAGE = '#749085';

export const idle = (t, ph, o = {}) => ({
  hip: 0.012 * Math.sin(t * 2.9 + ph),
  head: 0.04 * Math.sin(t * 1.4 + ph),
  mouth: 'smile',
  blink: frac(t / 2.9 + ph * 0.37) < 0.05,
  armL: { hang: -0.1 },
  armR: { hang: 0.1 },
  ...o,
});

export function signBoard(B, lines, w, h, x, y, z, o = {}) {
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
export function addRackRail(parent, B, x, y0, y1, z, dir, scale = 1) {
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
export function makeSpringAssembly(scale = 1) {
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
export function makeCast() {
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
