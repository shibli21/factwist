// 006: the Manhattan grid in the Glossy Toy look. One avenue along z at x = 0 (four lanes, one way toward -z) crossing
// 42nd Street along x at z = 0, inside a grid of avenues every 120 m and streets every 50 m, every block built up.
// The buildings are merged into a few meshes (one per facade), so hundreds of them cost a handful of draw calls.
//   buildCity() -> { g, near: [...buildings by the hero corner], A, S }
import * as THREE from 'three';
import { paint, matte, mapped, steel, canvasTex } from '@kit/toy/mat.js';
import { M, rbox, cyl, scatter, rng, concreteTex } from '@kit/toy/parts.js';
import { waterTower } from './streetprops.js';

export const A = { half: 8, side: 4, xs: [-360, -240, -120, 0, 120, 240, 360] };       // avenues: roadway half width, sidewalk
export const S = { half: 6, side: 4, zs: [] };                                          // streets
for (let z = -350; z <= 350; z += 50) S.zs.push(z);
export const LANES = [-6, -2, 2, 6];      // avenue lanes (x), traffic toward -z
export const ST_LANES = [-3.4, 0];        // 42nd St lanes (z), traffic toward -x; parked cars at z = +4.3

// ---- textures -----------------------------------------------------------------------
// One tile = 2 x 2 windows, 6 m wide and 7 m tall.
function facadeTex(wall, win, seed, { frame = null, lit = 0.08 } = {}) {
  const r = rng(seed);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = wall; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,245,230' : '20,10,20'},${0.03 + r() * 0.05})`; c.fillRect(r() * w, r() * h, 2 + r() * 8, 2 + r() * 6); }
    c.fillStyle = 'rgba(20,12,20,0.18)'; c.fillRect(0, h - 10, w, 10); // floor band
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = 26 + i * 128, y = 22 + j * 128, ww = 76, wh = 88;
      if (frame) { c.fillStyle = frame; c.fillRect(x - 7, y - 7, ww + 14, wh + 18); }
      const gr = c.createLinearGradient(0, y, 0, y + wh);
      const on = r() < lit;
      gr.addColorStop(0, on ? '#ffd98a' : win[0]); gr.addColorStop(1, on ? '#f0b860' : win[1]);
      c.fillStyle = gr; c.fillRect(x, y, ww, wh);
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x + 4, y + 4, ww * 0.35, wh - 8);
      c.fillStyle = frame || 'rgba(30,20,30,0.5)'; c.fillRect(x + ww / 2 - 3, y, 6, wh); c.fillRect(x, y + wh * 0.45, ww, 5);
    }
  }, { repeat: [1, 1] });
}
function asphaltTex() {
  const r = rng(12);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#4a4752'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { const v = 55 + r() * 45; c.fillStyle = `rgba(${v},${v - 3},${v + 8},0.35)`; c.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); }
    for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(30,26,36,${0.08 + r() * 0.1})`; c.beginPath(); c.ellipse(r() * w, r() * h, 20 + r() * 70, 8 + r() * 30, r() * 3, 0, 6.283); c.fill(); }
    c.strokeStyle = 'rgba(30,26,36,0.25)'; c.lineWidth = 2;
    for (let i = 0; i < 5; i++) { let x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; c.lineTo(x, y); } c.stroke(); }
  }, { repeat: [120, 120] });
}

// ---- merged boxes -------------------------------------------------------------------
// A box from (x0, y0, z0) to (x1, y1, z1); walls go to `walls`, the top to `tops`. UVs are in metres / tile size.
function makeBag() { return { p: [], n: [], u: [], i: [] }; }
function quad(bag, a, b, c, d, nrm, uv) {
  const k = bag.p.length / 3;
  for (const v of [a, b, c, d]) bag.p.push(...v);
  for (let i = 0; i < 4; i++) bag.n.push(...nrm);
  bag.u.push(...uv);
  bag.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
}
export function boxInto(walls, tops, x0, y0, z0, x1, y1, z1, tw = 6, th = 7, bottom = false) {
  const w = x1 - x0, d = z1 - z0, h = y1 - y0, v0 = y0 / th, v1 = y1 / th;
  quad(walls, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], [0, v0, w / tw, v0, w / tw, v1, 0, v1]);
  quad(walls, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], [0, v0, w / tw, v0, w / tw, v1, 0, v1]);
  quad(walls, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], [0, v0, d / tw, v0, d / tw, v1, 0, v1]);
  quad(walls, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], [0, v0, d / tw, v0, d / tw, v1, 0, v1]);
  if (tops) quad(tops, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], [x0 / tw, z1 / tw, x1 / tw, z1 / tw, x1 / tw, z0 / tw, x0 / tw, z0 / tw]);
  void h; void bottom;
}
export function bagMesh(bag, mat, o = {}) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(bag.p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(bag.n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(bag.u, 2));
  g.setIndex(bag.i);
  g.computeBoundingSphere();
  return M(g, mat, o);
}

const FACADES = [
  ['#b65a44', ['#3a4664', '#6d7fa0'], { frame: '#efe6d0' }],   // red brick, cream frames
  ['#d8c9a6', ['#33405e', '#7183a6'], { frame: '#8f7f62' }],   // limestone
  ['#8e8f99', ['#2c3550', '#5d6f94'], {}],                     // grey stone
  ['#5f87b0', ['#7fb0d8', '#c5ddef'], { frame: '#3c5a7c', lit: 0 }], // glass tower
  ['#c98a56', ['#3a4664', '#6d7fa0'], { frame: '#f4efe2' }],   // tan brick
];

export function buildCity({ seed = 42 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  // ground: asphalt everywhere, raised sidewalk slabs on every block
  const asph = mapped(asphaltTex(), 0.82);
  g.add(M(new THREE.PlaneGeometry(1200, 1200), asph, { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  const slabs = makeBag(), slabTops = makeBag();
  const walls = FACADES.map(() => makeBag()), roofs = makeBag(), trim = makeBag(), trimTop = makeBag();
  const near = [];
  const towers = [];
  for (let ai = 0; ai < A.xs.length - 1; ai++) for (let si = 0; si < S.zs.length - 1; si++) {
    const ax0 = A.xs[ai] + A.half, ax1 = A.xs[ai + 1] - A.half, sz0 = S.zs[si] + S.half, sz1 = S.zs[si + 1] - S.half;
    boxInto(slabs, slabTops, ax0, 0, sz0, ax1, 0.15, sz1, 3, 3);
    // buildings: two rows of lots, one facing each street; corner lots face the avenue too
    const bx0 = ax0 + A.side, bx1 = ax1 - A.side, bz0 = sz0 + S.side, bz1 = sz1 - S.side, mid = (bz0 + bz1) / 2;
    const cx = (bx0 + bx1) / 2, cz = mid;
    const dist = Math.hypot(cx, cz);
    for (const [z0, z1] of [[bz0, mid], [mid, bz1]]) {
      let x = bx0;
      while (x < bx1 - 4) {
        const wdt = Math.min(bx1 - x, 9 + r() * 14);
        const tall = dist < 90 ? 18 + r() * 34 : dist < 260 ? 22 + r() * 50 + (r() < 0.12 ? 50 : 0) : 30 + r() * 60;
        const f = Math.floor(r() * FACADES.length);
        const fi = tall > 70 && r() < 0.6 ? 3 : f === 3 && tall < 40 ? 0 : f;
        const set = 0.0;
        boxInto(walls[fi], roofs, x + set, 0.15, z0, x + wdt - 0.15, 0.15 + tall, z1);
        // cornice band and a parapet
        boxInto(trim, trimTop, x + set - 0.35, tall - 0.6, z0 - 0.35, x + wdt + 0.2, tall + 0.35, z1 + 0.35, 2, 2);
        const b = { x0: x, x1: x + wdt - 0.15, z0, z1, h: tall + 0.15, f: fi, dist };
        if (dist < 140) near.push(b);
        if (tall > 30 && r() < 0.18) towers.push(b);
        x += wdt;
      }
    }
  }
  const slabMat = mapped(concreteTex(7, 3), 0.86);
  slabMat.map.repeat.set(1, 1);
  g.add(bagMesh(slabs, slabMat, { cast: false }), bagMesh(slabTops, slabMat, { cast: false }));
  FACADES.forEach(([wall, win, o], i) => {
    const mat = new THREE.MeshStandardMaterial({ map: facadeTex(wall, win, 30 + i, o), roughness: i === 3 ? 0.3 : 0.78, metalness: i === 3 ? 0.35 : 0 });
    g.add(bagMesh(walls[i], mat));
  });
  g.add(bagMesh(roofs, matte('#6e6872', 0.95), { cast: false }));
  g.add(bagMesh(trim, paint('#e2d6bc', { roughness: 0.5, clearcoat: 0.2 })), bagMesh(trimTop, matte('#8a8490', 0.9), { cast: false }));

  // shopfronts and awnings on the buildings round the hero corner: a dark glass band, a frame, a striped awning
  const AWN = ['#c44140', '#2f8a4c', '#2f6fb0', '#e2a52c', '#7a3b6c', '#1f6b6a'];
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#55668a', roughness: 0.08, metalness: 0.2, clearcoat: 1, envMapIntensity: 1.6 });
  const shopLit = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd9a0').multiplyScalar(0.9) });
  near.filter((b) => b.dist < 120).forEach((b, k) => {
    const col = AWN[k % AWN.length];
    const faces = [];
    // which faces look onto a street or avenue
    if (Math.abs(b.z0 - Math.round(b.z0 / 50) * 50) < 11) faces.push(['z', b.z0, -1]);
    if (Math.abs(b.z1 - Math.round(b.z1 / 50) * 50) < 11) faces.push(['z', b.z1, 1]);
    for (const [, zz, s] of faces) {
      const w = b.x1 - b.x0 - 0.6, x = (b.x0 + b.x1) / 2;
      g.add(M(rbox(w, 3.2, 0.12, 0.02), glassMat, { at: [x, 1.85, zz + s * 0.04], cast: false }));
      g.add(M(rbox(w * 0.7, 1.4, 0.04, 0.01), shopLit, { at: [x, 1.5, zz + s * 0.11], cast: false }));
      g.add(M(rbox(w + 0.3, 0.3, 0.3, 0.04), paint('#e2d6bc', { roughness: 0.5 }), { at: [x, 3.6, zz + s * 0.12] }));
      const aw = M(rbox(Math.min(w, 7), 0.12, 1.4, 0.04), paint(col, { roughness: 0.45 }), { at: [x, 3.25, zz + s * 0.75], rot: [s * 0.32, 0, 0] });
      g.add(aw);
      g.add(M(rbox(Math.min(w, 7), 0.35, 0.04, 0.01), paint(col), { at: [x, 3.0, zz + s * 1.42] }));
    }
    // corner buildings on the avenue get a shopfront on that side too
    for (const [xx, s] of [[b.x0, -1], [b.x1, 1]]) {
      const nearAve = A.xs.some((a) => Math.abs(Math.abs(xx - a) - (A.half + A.side)) < 0.6);
      if (!nearAve) continue;
      const d = b.z1 - b.z0 - 0.6, z = (b.z0 + b.z1) / 2;
      g.add(M(rbox(0.12, 3.2, d, 0.02), glassMat, { at: [xx + s * 0.04, 1.85, z], cast: false }));
      g.add(M(rbox(1.4, 0.12, Math.min(d, 7), 0.04), paint(AWN[(k + 3) % AWN.length], { roughness: 0.45 }), { at: [xx + s * 0.75, 3.25, z], rot: [0, 0, -s * 0.32] }));
    }
    // water towers on some roofs
    if (k % 3 === 0 && b.h < 60) { const wt = waterTower(1.6 + (k % 2) * 0.5, 3.4); wt.position.set((b.x0 + b.x1) / 2 + 1, b.h + 0.35, (b.z0 + b.z1) / 2); g.add(wt); }
  });
  // far water towers as cheap repeats on the roofs of the tall blocks
  for (const b of towers.slice(0, 30)) { const wt = waterTower(1.8, 3.6); wt.position.set((b.x0 + b.x1) / 2, b.h + 0.35, (b.z0 + b.z1) / 2); wt.traverse((o) => { o.castShadow = false; }); g.add(wt); }

  // road markings: lane dashes on every avenue, zebra crossings and stop lines at the crossings near the corner
  const white = matte('#ecebe4', 0.6), yellow = matte('#e8b83a', 0.6);
  const dash = new THREE.PlaneGeometry(0.16, 3);
  dash.rotateX(-Math.PI / 2);
  const dashes = [];
  for (const a of A.xs) for (const lx of [-4, 0, 4]) for (let z = -350; z < 350; z += 7) {
    if (S.zs.some((s) => Math.abs(z - s) < S.half + 2)) continue;
    dashes.push([a + lx, z]);
  }
  for (const s of S.zs) for (let x = -360; x < 360; x += 7) {
    if (A.xs.some((a) => Math.abs(x - a) < A.half + 2)) continue;
    dashes.push([x, s - 1.7, true]);
  }
  g.add(scatter(dash, white, dashes.length, (i, d) => { const [x, z, rot] = dashes[i]; d.position.set(x, 0.012, z); if (rot) d.rotation.y = Math.PI / 2; }, { receive: true }));
  const zebra = new THREE.PlaneGeometry(0.55, 3.2);
  zebra.rotateX(-Math.PI / 2);
  const zz = [];
  for (const a of [-120, 0, 120]) for (const s of [-50, 0, 50]) {
    for (const side of [-1, 1]) {
      for (let k = -A.half + 0.6; k < A.half; k += 1.1) zz.push([a + k, s + side * (S.half + 1.8), 0]);       // across the avenue
      for (let k = -S.half + 0.6; k < S.half; k += 1.1) zz.push([a + side * (A.half + 1.8), s + k, 1]);         // across the street
    }
  }
  g.add(scatter(zebra, white, zz.length, (i, d) => { const [x, z, rot] = zz[i]; d.position.set(x, 0.013, z); if (rot) d.rotation.y = Math.PI / 2; }, { receive: true }));
  for (const a of [-120, 0, 120]) for (const s of [-50, 0, 50]) g.add(M(new THREE.PlaneGeometry(16, 0.4), white, { rot: [-Math.PI / 2, 0, 0], at: [a, 0.013, s + S.half + 3.8], cast: false }));
  g.add(M(new THREE.PlaneGeometry(0.4, 12), white, { rot: [-Math.PI / 2, 0, 0], at: [A.half + 3.8, 0.013, 0], cast: false }));
  // parking lane edge on 42nd
  g.add(M(new THREE.PlaneGeometry(500, 0.14), yellow, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.012, 3.0], cast: false }));

  // manholes and grates, kerb drains, scattered litter
  const disc = new THREE.CircleGeometry(0.42, 20);
  disc.rotateX(-Math.PI / 2);
  const holes = [];
  const q = rng(77);
  for (let i = 0; i < 160; i++) holes.push([(q() - 0.5) * 300, (q() - 0.5) * 300]);
  g.add(scatter(disc, steel(0.6), holes.length, (i, d) => {
    const [x, z] = holes[i];
    const onAve = A.xs.some((a) => Math.abs(x - a) < A.half - 0.5), onSt = S.zs.some((s) => Math.abs(z - s) < S.half - 0.5);
    if (!onAve && !onSt) return false;
    d.position.set(x, 0.015, z);
  }));
  const bit = new THREE.PlaneGeometry(0.14, 0.1);
  bit.rotateX(-Math.PI / 2);
  g.add(scatter(bit, new THREE.MeshStandardMaterial({ roughness: 0.9 }), 900, (i, d) => {
    const x = (q() - 0.5) * 140, z = (q() - 0.5) * 120;
    d.position.set(x, 0.17, z); d.rotation.y = q() * 6;
    const onWalk = (Math.abs(x) > A.half && Math.abs(x) < A.half + A.side) || (Math.abs(z) > S.half && Math.abs(z) < S.half + S.side);
    if (!onWalk) d.position.y = 0.016;
    return ['#efe9da', '#d9c7a0', '#9a8a70', '#c8d2d8'][i % 4];
  }, { colors: ['#efe9da'] }));
  return { g, near };
}
