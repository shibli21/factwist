// 015: midtown Manhattan round the Citicorp block, in the Glossy Toy look. Lexington Avenue runs along z at
// x = AVE (traffic toward +z, south); 53rd Street runs along x at z = ST53, 54th Street at z = ST54. Every other block
// in the grid is built up with brick, limestone and glass buildings, merged into one mesh per facade so the whole
// grid costs a handful of draw calls. The Citicorp block itself is left for the tower (tower.js) and a low atrium.
//   buildCity() -> { g, blocks }
import * as THREE from 'three';
import { paint, matte, mapped, steel, canvasTex } from '@kit/toy/mat.js';
import { M, rbox, scatter, rng, concreteTex, grassTex, tree, tufts, at } from '@kit/toy/parts.js';

export const AVE = 38, ST53 = 36, ST54 = -36; // centre lines
export const AVES = [-88, 38, 164], STS = [-180, -108, -36, 36, 108, 180];
export const AW = 7, SW = 5, WALK = 3; // half widths of avenue and street, sidewalk width
export const CURB = 0.15;

function facadeTex(wall, win, seed, { frame = null, lit = 0.06, cols = 2, rows = 2, night = false } = {}) {
  const r = rng(seed);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = wall; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,245,230' : '20,10,20'},${0.03 + r() * 0.05})`; c.fillRect(r() * w, r() * h, 2 + r() * 8, 2 + r() * 6); }
    c.fillStyle = 'rgba(20,12,20,0.16)'; c.fillRect(0, h - 8, w, 8);
    const cw = w / cols, ch = h / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const ww = cw * 0.58, wh = ch * 0.66, x = i * cw + (cw - ww) / 2, y = j * ch + ch * 0.14;
      if (frame) { c.fillStyle = frame; c.fillRect(x - 6, y - 6, ww + 12, wh + 16); }
      const on = r() < lit;
      const gr = c.createLinearGradient(0, y, 0, y + wh);
      gr.addColorStop(0, on ? '#ffd98a' : win[0]); gr.addColorStop(1, on ? '#f0b860' : win[1]);
      c.fillStyle = gr; c.fillRect(x, y, ww, wh);
      if (!night) { c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(x + 3, y + 3, ww * 0.33, wh - 6); }
      c.fillStyle = frame || 'rgba(30,20,30,0.5)'; c.fillRect(x + ww / 2 - 2, y, 4, wh);
    }
  }, { repeat: [1, 1] });
}
function asphaltTex() {
  const r = rng(21);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#4b4853'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { const v = 55 + r() * 45; c.fillStyle = `rgba(${v},${v - 3},${v + 8},0.35)`; c.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); }
    for (let i = 0; i < 12; i++) { c.fillStyle = `rgba(30,26,36,${0.08 + r() * 0.1})`; c.beginPath(); c.ellipse(r() * w, r() * h, 20 + r() * 70, 8 + r() * 30, r() * 3, 0, 6.283); c.fill(); }
  }, { repeat: [100, 100] });
}

// boxes merged into one geometry; UVs in metres / tile size so the windows keep their size on every building
function bag() { return { p: [], n: [], u: [], i: [] }; }
function quad(b, a, bb, c, d, nrm, uv) {
  const k = b.p.length / 3;
  for (const v of [a, bb, c, d]) b.p.push(...v);
  for (let i = 0; i < 4; i++) b.n.push(...nrm);
  b.u.push(...uv);
  b.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
}
export function boxInto(walls, tops, x0, y0, z0, x1, y1, z1, tw = 6, th = 7) {
  const w = x1 - x0, d = z1 - z0, v0 = y0 / th, v1 = y1 / th;
  quad(walls, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], [0, v0, w / tw, v0, w / tw, v1, 0, v1]);
  quad(walls, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], [0, v0, w / tw, v0, w / tw, v1, 0, v1]);
  quad(walls, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], [0, v0, d / tw, v0, d / tw, v1, 0, v1]);
  quad(walls, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], [0, v0, d / tw, v0, d / tw, v1, 0, v1]);
  if (tops) quad(tops, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], [x0 / tw, z1 / tw, x1 / tw, z1 / tw, x1 / tw, z0 / tw, x0 / tw, z0 / tw]);
}
export function bagMesh(b, mat, o = {}) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2));
  g.setIndex(b.i);
  g.computeBoundingSphere();
  return M(g, mat, o);
}

const FACADES = [
  ['#a9563f', ['#38425e', '#6a7c9e'], { frame: '#efe6d0' }],          // red brick
  ['#d6c6a2', ['#33405e', '#7183a6'], { frame: '#8f7f62' }],          // limestone
  ['#8c8d98', ['#2c3550', '#5d6f94'], {}],                            // grey stone
  ['#4f7aa6', ['#7fb0d8', '#c5ddef'], { frame: '#33506e', lit: 0, cols: 4, rows: 2 }], // glass
  ['#c48552', ['#3a4664', '#6d7fa0'], { frame: '#f4efe2' }],          // tan brick
  ['#2c2e38', ['#56627a', '#8a9ab4'], { frame: '#14161c', lit: 0, cols: 4, rows: 3 }], // dark curtain wall
];

export const PARK = { x0: 48, x1: 86, z0: 44, z1: 84 }; // a small park on the corner diagonally across from the tower
export function buildCity({ seed = 15 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(new THREE.PlaneGeometry(1400, 1400), mapped(asphaltTex(), 0.8), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const slabs = bag(), slabTop = bag();
  const walls = FACADES.map(() => bag()), roofs = bag(), trim = bag(), trimTop = bag();
  const blocks = [];
  for (let ai = 0; ai < AVES.length - 1; ai++) for (let si = 0; si < STS.length - 1; si++) {
    const x0 = AVES[ai] + AW, x1 = AVES[ai + 1] - AW, z0 = STS[si] + SW, z1 = STS[si + 1] - SW;
    boxInto(slabs, slabTop, x0, 0, z0, x1, CURB, z1, 3, 3);
    const bx0 = x0 + WALK, bx1 = x1 - WALK, bz0 = z0 + WALK, bz1 = z1 - WALK;
    const home = STS[si] === ST54 && AVES[ai] === -88; // the Citicorp block
    blocks.push({ x0: bx0, x1: bx1, z0: bz0, z1: bz1, home });
    if (home) {
      // the low atrium building on the west half of the block (the tower stands on the east half)
      boxInto(walls[3], roofs, bx0, CURB, bz0, -27, 24, bz1);
      boxInto(trim, trimTop, bx0 - 0.3, 23.4, bz0 - 0.3, -26.7, 24.6, bz1 + 0.3, 2, 2);
      continue;
    }
    const dist = Math.hypot((bx0 + bx1) / 2, (bz0 + bz1) / 2);
    // lots along both long sides of the block
    const mid = (bz0 + bz1) / 2;
    for (const [za, zb] of [[bz0, mid], [mid, bz1]]) {
      let x = bx0;
      while (x < bx1 - 5) {
        const wd = Math.min(bx1 - x, 12 + r() * 22);
        const tall = dist < 140 ? 22 + r() * 46 + (r() < 0.2 ? 40 : 0) : 40 + r() * 90;
        let f = Math.floor(r() * FACADES.length);
        if (tall > 75 && r() < 0.6) f = r() < 0.5 ? 3 : 5;
        if ((f === 3 || f === 5) && tall < 40) f = 0;
        if (x < PARK.x1 && za < PARK.z1 && zb > PARK.z0 && bx0 < PARK.x1 && bz0 < PARK.z1 && bz1 > PARK.z0) { x += wd; continue; }
        boxInto(walls[f], roofs, x, CURB, za, x + wd - 0.2, CURB + tall, zb);
        boxInto(trim, trimTop, x - 0.3, tall - 0.5, za - 0.3, x + wd + 0.1, tall + 0.45, zb + 0.3, 2, 2);
        // a setback on some of the tall ones
        if (tall > 55 && r() < 0.5) {
          const t2 = tall + 8 + r() * 20, ins = 3 + r() * 2;
          boxInto(walls[f], roofs, x + ins, tall, za + ins, x + wd - ins, t2, zb - ins);
        }
        x += wd;
      }
    }
  }
  const slabMat = mapped(concreteTex(7, 3), 0.86);
  g.add(bagMesh(slabs, slabMat, { cast: false }), bagMesh(slabTop, slabMat, { cast: false }));
  FACADES.forEach(([wall, win, o], i) => {
    const glassy = i === 3 || i === 5;
    g.add(bagMesh(walls[i], new THREE.MeshStandardMaterial({ map: facadeTex(wall, win, 40 + i, o), roughness: glassy ? 0.25 : 0.78, metalness: glassy ? 0.4 : 0 })));
  });
  g.add(bagMesh(roofs, matte('#6e6872', 0.95), { cast: false }));
  g.add(bagMesh(trim, paint('#e2d6bc', { roughness: 0.5, clearcoat: 0.2 })), bagMesh(trimTop, matte('#8a8490', 0.9), { cast: false }));

  // the park: lawn, paths, trees
  const lawn = mapped(grassTex(3, '#6f8a4a', [8, 8]), 1);
  g.add(M(new THREE.PlaneGeometry(PARK.x1 - PARK.x0, PARK.z1 - PARK.z0), lawn, { rot: [-Math.PI / 2, 0, 0], at: [(PARK.x0 + PARK.x1) / 2, CURB + 0.01, (PARK.z0 + PARK.z1) / 2], cast: false }));
  g.add(M(new THREE.PlaneGeometry(3, 60), matte('#c9bfa8', 0.9), { rot: [-Math.PI / 2, 0, 0.78], at: [67, CURB + 0.02, 64], cast: false }));
  const tq = rng(9);
  for (let i = 0; i < 14; i++) { const x = PARK.x0 + 3 + tq() * (PARK.x1 - PARK.x0 - 6), z = PARK.z0 + 3 + tq() * (PARK.z1 - PARK.z0 - 6); if (Math.abs((x - 48) - (z - 44)) < 9) continue; g.add(at(tree(7 + tq() * 4, i + 3), x, CURB, z)); }
  const tf = tufts([PARK.x0 + 1, PARK.z0 + 1, PARK.x1 - 1, PARK.z1 - 1], 1500, 4);
  tf.position.y = CURB;
  g.add(tf);
  // road markings near the tower: lane dashes on Lexington, crossings at both corners, stop lines
  const white = matte('#ecebe4', 0.6), yellow = matte('#e8b83a', 0.6);
  const dash = new THREE.PlaneGeometry(0.16, 3).rotateX(-Math.PI / 2);
  const ds = [];
  for (const lx of [-3.5, 0, 3.5]) for (let z = -300; z < 300; z += 8) { if (STS.some((s) => Math.abs(z - s) < SW + 2)) continue; ds.push([AVE + lx, z, 0]); }
  for (const s of [ST53, ST54]) for (let x = -200; x < 200; x += 8) { if (AVES.some((a) => Math.abs(x - a) < AW + 2)) continue; ds.push([x, s, 1]); }
  g.add(scatter(dash, white, ds.length, (i, d) => { const [x, z, rot] = ds[i]; d.position.set(x, 0.012, z); if (rot) d.rotation.y = Math.PI / 2; }));
  const zebra = new THREE.PlaneGeometry(0.55, 3.0).rotateX(-Math.PI / 2), zz = [];
  for (const s of [ST53, ST54]) for (const side of [-1, 1]) {
    for (let k = -AW + 0.6; k < AW; k += 1.1) zz.push([AVE + k, s + side * (SW + 1.6), 0]);
    for (let k = -SW + 0.6; k < SW; k += 1.1) zz.push([AVE + side * (AW + 1.6), s + k, 1]);
  }
  g.add(scatter(zebra, white, zz.length, (i, d) => { const [x, z, rot] = zz[i]; d.position.set(x, 0.013, z); if (rot) d.rotation.y = Math.PI / 2; }));
  for (const s of [ST53, ST54]) g.add(M(new THREE.PlaneGeometry(2 * AW, 0.4), white, { rot: [-Math.PI / 2, 0, 0], at: [AVE, 0.013, s - SW - 3.6], cast: false }));
  g.add(M(new THREE.PlaneGeometry(0.2, 600), yellow, { rot: [-Math.PI / 2, 0, 0], at: [AVE - AW + 0.5, 0.012, 0], cast: false }));
  // manholes, litter on the sidewalks
  const q = rng(77);
  const disc = new THREE.CircleGeometry(0.42, 20).rotateX(-Math.PI / 2);
  g.add(scatter(disc, steel(0.6), 30, (i, d) => { d.position.set(AVE + (q() - 0.5) * 10, 0.015, (q() - 0.5) * 220); }));
  const bit = new THREE.PlaneGeometry(0.14, 0.1).rotateX(-Math.PI / 2);
  g.add(scatter(bit, new THREE.MeshStandardMaterial({ roughness: 0.9 }), 600, (i, d) => {
    const side = q() < 0.5, x = side ? AVE + (q() < 0.5 ? -1 : 1) * (AW + 0.4 + q() * 2.4) : (q() - 0.5) * 160, z = side ? (q() - 0.5) * 160 : (q() < 0.5 ? ST53 : ST54) + (q() < 0.5 ? -1 : 1) * (SW + 0.4 + q() * 2.4);
    d.position.set(x, CURB + 0.004, z); d.rotation.y = q() * 6;
    return ['#efe9da', '#d9c7a0', '#9a8a70', '#c8d2d8'][i % 4];
  }, { colors: ['#efe9da'] }));
  return { g, blocks };
}
