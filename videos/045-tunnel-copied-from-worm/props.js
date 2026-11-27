// 045 props: the people, the brick textures, the twin-arched Thames Tunnel (swept brick passages with cross arches
// through the middle wall), Brunel's iron shield (12 frames by 3 tiers of cells, poling boards at the front), the bored
// ship timber and its shipworm, a collier brig, riverside warehouses, gas lamps and a modern train.
// Tunnel space: the tunnel runs along z, its floor at y = 0, the two passages centred on x = -PX and x = +PX.
// Nothing here moves by itself: the places drive everything from t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, rivets, ladder, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { hullGeometry, bandTex } from '@kit/toy/hull.js';

const TAU = Math.PI * 2;

// ---- people ---------------------------------------------------------------------------------------------------
export const BRUNEL = { costume: { kind: 'suit', jacket: '#2c3a5c', tie: '#f0e6cf', shirt: '#f4efe2' }, hat: 'topper', hatOpt: { color: '#1d1b22', band: '#3a2a30' }, hairColor: '#d4cdc4', wrinkles: true };
export const ONLOOKER = { costume: { kind: 'suit', jacket: '#8a5432', tie: '#2f6a4e', shirt: '#f1e6cc' }, hat: 'topper', hatOpt: { color: '#5b4636', band: '#2b2420' }, hairColor: '#3a2a20', moustache: true };
export const MINERS = [
  { costume: { kind: 'overalls', denim: '#6d5a44', shirt: '#e9d9b8', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#4a3a2e', band: '#2a201a' }, hairColor: '#3a2a20' },
  { costume: { kind: 'overalls', denim: '#4f6a86', shirt: '#efe2c4', kerchief: '#f0b53a' }, hat: 'cap', hatOpt: { color: '#5e4a36', band: '#2a201a' }, hairColor: '#6a4a2a' },
  { costume: { kind: 'overalls', denim: '#7a4a3a', shirt: '#d9cfb0', kerchief: '#2f6a8a' }, hat: 'cap', hatOpt: { color: '#3a3a40', band: '#1e1e22' }, hairColor: '#2b2420', moustache: true },
  { costume: { kind: 'overalls', denim: '#5a6a4a', shirt: '#f2e8d0', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#6a4a3a', band: '#3a2a22' }, hairColor: '#8a5a32' },
];
export const BRICKIE = { costume: { kind: 'overalls', denim: '#9a6a42', shirt: '#e8dcc0', kerchief: '#2f6a8a' }, hat: 'cap', hatOpt: { color: '#e9e0cc', band: '#8a6a44' }, hairColor: '#4a3020' };
export const GENT = { costume: { kind: 'suit', jacket: '#2f5a4a', tie: '#c44140', shirt: '#f4efe2' }, hat: 'topper', hatOpt: { color: '#24222a', band: '#7c2530' }, hairColor: '#4a3020', moustache: true };
export const LADY = { costume: { kind: 'dress', color: '#8a3a5a', print: '#f3e0c8', cardigan: '#3f5a8a' }, hat: 'straw', hatOpt: { color: '#e9cf8a', band: '#8a3a5a' }, hair: 'bun', hairColor: '#5a3420' };
export const LADY2 = { costume: { kind: 'dress', color: '#3f7a8a', print: '#f6ecd6', cardigan: '#c08a3a' }, hat: 'straw', hatOpt: { color: '#f0dca0', band: '#2f5a6a' }, hair: 'bun', hairColor: '#2b2420' };
export const BOY = { costume: { kind: 'suit', jacket: '#a8452f', tie: '#f0b53a', shirt: '#f4efe2' }, hat: 'cap', hatOpt: { color: '#3a4a6a', band: '#1e2430' }, hairColor: '#8a5a32', D: 0.45 };

// ---- textures ---------------------------------------------------------------------------------------------------
export function brickTex(base = '#a35a3c', seed = 1, rows = 10, { mortar = '#d9c9ae', soot = 0 } = {}) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = mortar; c.fillRect(0, 0, w, h);
    const bh = h / rows, bw = bh * 2.15;
    for (let y = 0; y < rows; y++) for (let x = -1; x < w / bw + 1; x++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.035, (r() - 0.5) * 0.12, (r() - 0.5) * 0.14);
      c.fillStyle = '#' + col.getHexString();
      const x0 = x * bw + (y % 2 ? bw / 2 : 0) + 2.5, y0 = y * bh + 2.5;
      c.beginPath(); c.roundRect(x0, y0, bw - 5, bh - 5, 3); c.fill();
      c.fillStyle = 'rgba(255,240,220,0.10)'; c.fillRect(x0 + 3, y0 + 2, bw - 12, 3);
    }
    if (soot) for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(20,16,18,${soot * r() * 0.25})`; c.beginPath(); c.ellipse(r() * w, r() * h, 10 + r() * 40, 6 + r() * 20, 0, 0, TAU); c.fill(); }
  }, { repeat: [1, 1] });
}
export function earthTex(base = '#b08a52', seed = 1, { grit = '#6a5a44', n = 420 } = {}) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      col.set(r() > 0.5 ? grit : base).offsetHSL(0, (r() - 0.5) * 0.1, (r() - 0.5) * 0.18);
      c.fillStyle = '#' + col.getHexString();
      const s = 2 + r() * 9;
      c.beginPath(); c.ellipse(r() * w, r() * h, s, s * (0.5 + r() * 0.5), r() * 3, 0, TAU); c.fill();
    }
    c.strokeStyle = 'rgba(40,30,20,0.18)'; c.lineWidth = 3;
    for (let i = 0; i < 10; i++) { const y = r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 30, w * 0.6, y + (r() - 0.5) * 30, w, y); c.stroke(); }
  }, { repeat: [1, 1] });
}
export function pavingTex(base = '#9a9088', seed = 1) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#5a524e'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) {
      col.set(base).offsetHSL(0, (r() - 0.5) * 0.05, (r() - 0.5) * 0.1);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(x * 128 + (y % 2 ? 64 : 0) + 3, y * 64 + 3, 122, 58);
      c.fillRect(x * 128 + (y % 2 ? 64 : 0) + 3 - 512, y * 64 + 3, 122, 58);
    }
  }, { repeat: [1, 1] });
}
// old ship timber, grey-brown and weathered, with the shipworm's round holes in it
export function boredTimberTex(seed = 3, holes = 26) {
  const r = rng(seed);
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#7a5a3e'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(${r() > 0.5 ? '40,26,16' : '170,140,104'},${0.15 + r() * 0.25})`; c.lineWidth = 1 + r() * 3; const y = r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 16, w * 0.7, y + (r() - 0.5) * 16, w, y + (r() - 0.5) * 10); c.stroke(); }
    for (let i = 0; i < holes; i++) {
      const x = 20 + r() * (w - 40), y = 20 + r() * (h - 40), s = 6 + r() * 9;
      c.fillStyle = '#c9a77a'; c.beginPath(); c.arc(x, y, s + 3, 0, TAU); c.fill();
      c.fillStyle = '#1c120c'; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill();
    }
  }, { repeat: [1, 1] });
}

// ---- the tunnel -------------------------------------------------------------------------------------------------
// Each passage: walls WH high, a half-round vault on top (crown at WH + PW / 2), PW wide. The middle wall (PIER thick)
// has arched openings to the other passage. The whole lining is TW wide and TH tall (about 35 by 20 feet).
export const PW = 4.0, WH = 3.4, PIER = 1.2, PX = PW / 2 + PIER / 2, OUT = 0.8;
export const TW = 2 * (PX + PW / 2 + OUT), TH = WH + PW / 2 + 0.8, INV = 0.6; // TH: top of the brick above the floor
const OL = 1.6, OPEN_SPRING = 2.2; // a cross arch: 1.6 m wide, its arch springing at 2.2 m

// Sweep a 2D profile [[x, y], ...] along z from z0 to z1 into one surface that faces the point `inside` [x, y].
// uv in metres: x along the tunnel, y along the profile (so brick courses run along the tunnel).
export function sweep(points, z0, z1, inside) {
  const n = points.length, pos = [], uv = [], idx = [], S = [0];
  for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  for (const z of [z0, z1]) for (let i = 0; i < n; i++) { pos.push(points[i][0], points[i][1], z); uv.push(z, S[i]); }
  for (let i = 0; i < n - 1; i++) idx.push(i, n + i, i + 1, i + 1, n + i, n + i + 1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  // face the inside: flip if the first vertex's normal points away from it
  const nx = geo.attributes.normal.getX(0), ny = geo.attributes.normal.getY(0);
  if (nx * (inside[0] - points[0][0]) + ny * (inside[1] - points[0][1]) < 0) {
    for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    geo.setIndex(idx);
    geo.computeVertexNormals();
  }
  return geo;
}
const arcPts = (cx, cy, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

// The cross-section of the lining (outer rectangle, two arched passages cut out), for end faces and the reveal model.
// cut: true slices it down the middle of the right passage, so a model shows that passage from the side (a cutaway).
export function sectionShape({ cut = false } = {}) {
  const s = new THREE.Shape();
  const X = TW / 2;
  if (cut) {
    s.moveTo(-X, -INV); s.lineTo(PX, -INV); s.lineTo(PX, 0); s.lineTo(PX - PW / 2, 0); s.lineTo(PX - PW / 2, WH);
    s.absarc(PX, WH, PW / 2, Math.PI, Math.PI / 2, true);
    s.lineTo(PX, TH); s.lineTo(-X, TH); s.closePath();
  } else { s.moveTo(-X, -INV); s.lineTo(X, -INV); s.lineTo(X, TH); s.lineTo(-X, TH); s.closePath(); }
  for (const xc of cut ? [-PX] : [-PX, PX]) {
    const h = new THREE.Path();
    h.moveTo(xc - PW / 2, 0); h.lineTo(xc + PW / 2, 0); h.lineTo(xc + PW / 2, WH);
    h.absarc(xc, WH, PW / 2, 0, Math.PI, false);
    h.lineTo(xc - PW / 2, 0);
    s.holes.push(h);
  }
  return s;
}

// The brick tunnel from z0 to z1 (z1 < z0): both passages, the middle wall with cross arches at the z values in
// `openings`, the floors. o: { brick, floor: 'road' | 'rail' | 'mud', soot, endCap: z (a brick end face there) }
export function twinTunnel(z0, z1, { openings = [], brick = '#b0623e', soot = 0, floor = 'road', seed = 1, endCap = null } = {}) {
  const g = new THREE.Group();
  const mk = (s) => { const t = brickTex(brick, seed + s, 10, { soot }); t.repeat.set(1 / 1.3, 1 / 1.3); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.66, side: THREE.DoubleSide }); };
  const wallM = mk(0), vaultM = mk(1);
  const reveal = new THREE.MeshStandardMaterial({ map: brickTex(brick, seed + 2, 6, { soot }), roughness: 0.7, side: THREE.DoubleSide });
  const ops = [...openings].sort((a, b) => b - a).filter((z) => z < z0 - 1 && z > z1 + 1);
  for (const s of [-1, 1]) {
    const xc = s * PX, xo = xc + s * PW / 2, xi = xc - s * PW / 2; // outer wall, pier wall
    g.add(M(sweep([[xo, 0], [xo, WH]], z0, z1, [xc, 1]), wallM, { cast: false }));
    g.add(M(sweep(arcPts(xc, WH, PW / 2, 0, Math.PI, 28), z0, z1, [xc, WH]), vaultM, { cast: false }));
    // the middle wall: solid between the openings, an arch in each
    let z = z0;
    for (const oz of ops) {
      g.add(M(sweep([[xi, 0], [xi, WH]], z, oz + OL / 2, [xc, 1]), wallM, { cast: false }));
      g.add(M(sweep([[xi, OPEN_SPRING + OL / 2 + 0.02], [xi, WH]], oz + OL / 2, oz - OL / 2, [xc, 3]), wallM, { cast: false }));
      const sp = new THREE.Shape();
      sp.moveTo(0, OPEN_SPRING); sp.lineTo(0, OPEN_SPRING + OL / 2 + 0.06); sp.lineTo(OL, OPEN_SPRING + OL / 2 + 0.06); sp.lineTo(OL, OPEN_SPRING);
      sp.absarc(OL / 2, OPEN_SPRING, OL / 2 - 0.02, 0, Math.PI, false);
      const sg = new THREE.ShapeGeometry(sp, 12);
      sg.rotateY(-Math.PI / 2);
      const uvA = sg.attributes.uv; for (let i = 0; i < uvA.count; i++) uvA.setXY(i, uvA.getX(i) / 1.3, uvA.getY(i) / 1.3);
      g.add(M(sg, wallM, { at: [xi, 0, oz - OL / 2], cast: false }));
      z = oz - OL / 2;
    }
    g.add(M(sweep([[xi, 0], [xi, WH]], z, z1, [xc, 1]), wallM, { cast: false }));
    // floor
    const fl = floor === 'rail' ? matte('#4a4448', 0.9) : floor === 'mud' ? mapped(earthTex('#7a6046', 9 + s, { grit: '#4a3a2e' }), 0.85) : mapped(pavingTex('#a89c8e', 4 + s), 0.6);
    if (fl.map) { fl.map.repeat.set(PW / 2.2, Math.abs(z1 - z0) / 2.2); }
    g.add(M(new THREE.PlaneGeometry(PW, Math.abs(z1 - z0)), fl, { rot: [-Math.PI / 2, 0, 0], at: [xc, 0.002, (z0 + z1) / 2], cast: false }));
  }
  // the jambs and arched soffit of each cross arch, through the middle wall
  for (const oz of ops) {
    for (const dz of [-OL / 2, OL / 2]) g.add(M(new THREE.PlaneGeometry(PIER, OPEN_SPRING), reveal, { at: [0, OPEN_SPRING / 2, oz + dz], cast: false }));
    g.add(M(new THREE.CylinderGeometry(OL / 2, OL / 2, PIER, 18, 1, true, 0, Math.PI), reveal, { at: [0, OPEN_SPRING, oz], rot: [0, 0, Math.PI / 2], cast: false }));
    g.add(M(new THREE.PlaneGeometry(PIER, OL), mapped(pavingTex('#a89c8e', 9), 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.002, oz], cast: false }));
  }
  if (endCap !== null) {
    const cap = new THREE.ShapeGeometry(sectionShape(), 16);
    const t = brickTex(brick, seed + 5, 10, { soot }); t.repeat.set(1 / 1.3, 1 / 1.3);
    g.add(M(cap, new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, side: THREE.DoubleSide }), { at: [0, 0, endCap], cast: false }));
  }
  g.userData = { wallM, vaultM };
  return g;
}

// A ring of the lining as a solid (for the reveal model): depth along +z from its origin.
export function ringGeo(depth = 0.6, cut = false) {
  return new THREE.ExtrudeGeometry(sectionShape({ cut }), { depth, bevelEnabled: false, curveSegments: 20 });
}

// ---- the shield -------------------------------------------------------------------------------------------------
// 12 iron frames side by side, each three cells high; a miner in a cell takes out one poling board at a time, digs
// a few inches and puts it back. Shield space: x across (-TW/2 .. TW/2), y up from the floor, the front (the earth)
// at z = -SD, the back (where the bricklayers work) at z = 0.
export const SD = 2.0, COLS = 12, TIERS = 3;
export const CW = TW / COLS, CH = (TH + 0.1) / TIERS;
export const cellAt = (i, k) => [-TW / 2 + (i + 0.5) * CW, k * CH, -SD + 0.5]; // where a miner in cell (i, k) stands
const REDLEAD = '#b0462e';

export function makeShield({ seed = 4, lamps = true, numbers = true } = {}) {
  const g = new THREE.Group();
  const frameM = paint(REDLEAD, { roughness: 0.34 }), deckM = steel(0.4), ironM = iron(0.42);
  // each frame: two posts and diagonal braces in the side, so you can see through the shield along it
  for (let i = 0; i <= COLS; i++) {
    const x = -TW / 2 + i * CW;
    for (const z of [-SD + 0.12, -0.12]) g.add(M(rbox(0.12, TH + 0.1, 0.16, 0.03), frameM, { at: [x, (TH + 0.1) / 2, z] }));
    for (let k = 0; k < TIERS; k++) {
      const y0 = k * CH;
      g.add(M(rbox(0.07, Math.hypot(CH, SD - 0.3), 0.07, 0.02), frameM, { at: [x, y0 + CH / 2, -SD / 2], rot: [(k % 2 ? 1 : -1) * Math.atan2(SD - 0.3, CH), 0, 0] }));
    }
    g.add(M(rbox(0.3, 0.16, SD + 0.2, 0.04), ironM, { at: [x, 0.08, -SD / 2] })); // the shoe it stands on
  }
  // the decks of the three tiers, with a brass edge
  for (let k = 1; k < TIERS; k++) {
    g.add(M(rbox(TW, 0.09, SD, 0.02), deckM, { at: [0, k * CH, -SD / 2] }));
    g.add(M(rbox(TW, 0.05, 0.05, 0.01), brass(0.24), { at: [0, k * CH + 0.05, -0.02] }));
  }
  // top and side staves: iron plates over the frames, reaching a little past the front
  g.add(M(rbox(TW + 0.24, 0.14, SD + 0.5, 0.03), ironM, { at: [0, TH + 0.17, -SD / 2 - 0.2] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.14, TH + 0.2, SD + 0.5, 0.03), ironM, { at: [s * (TW / 2 + 0.12), (TH + 0.1) / 2, -SD / 2 - 0.2] }));
  // poling boards: ten to a cell, held to the frame by two screw jacks each
  const NB = 10, bh = (CH - 0.1) / NB;
  const boardGeo = rbox(CW - 0.1, bh - 0.02, 0.07, 0.015);
  const wood = new THREE.MeshStandardMaterial({ map: plankTex('#b98a55', seed, 1), roughness: 0.62 });
  const boards = new THREE.InstancedMesh(boardGeo, wood, COLS * TIERS * NB);
  boards.castShadow = true; boards.receiveShadow = true;
  const jackGeo = cyl(0.03, SD - 0.6, 8); jackGeo.rotateX(Math.PI / 2);
  const jacks = new THREE.InstancedMesh(jackGeo, steel(0.3), COLS * TIERS * 2);
  const capGeo = cyl(0.06, 0.08, 10); capGeo.rotateX(Math.PI / 2);
  const caps = new THREE.InstancedMesh(capGeo, brass(0.2), COLS * TIERS * 2);
  const r = rng(seed), col = new THREE.Color(), mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
  const base = [];
  let bi = 0, ji = 0;
  for (let k = 0; k < TIERS; k++) for (let i = 0; i < COLS; i++) {
    const x = -TW / 2 + (i + 0.5) * CW, y0 = k * CH + 0.08;
    for (let j = 0; j < NB; j++) {
      const b = { i, k, j, p: [x + (r() - 0.5) * 0.03, y0 + (j + 0.5) * bh, -SD - 0.02 + (r() - 0.5) * 0.03], rz: (r() - 0.5) * 0.03 };
      base.push(b);
      col.set('#ffffff').offsetHSL(0, 0, (r() - 0.5) * 0.22);
      boards.setColorAt(bi++, col);
    }
    for (const fy of [0.3, 0.72]) {
      mtx.compose(v.set(x, y0 + fy * CH, -SD / 2 - 0.25), q.identity(), sc); jacks.setMatrixAt(ji, mtx);
      mtx.compose(v.set(x, y0 + fy * CH, -0.4), q.identity(), sc); caps.setMatrixAt(ji, mtx);
      ji++;
    }
  }
  g.add(boards, jacks, caps);
  // poseBoards(fn): fn(i, k, j) -> null (in place) or { dz, dy, rx, gone } to take that board out
  function poseBoards(fn = () => null) {
    base.forEach((b, n) => {
      const o = fn(b.i, b.k, b.j);
      e.set(o?.rx || 0, 0, b.rz);
      q.setFromEuler(e);
      v.set(b.p[0], b.p[1] + (o?.dy || 0), b.p[2] + (o?.dz || 0));
      mtx.compose(v, q, o?.gone ? sc.set(0, 0, 0) : sc.set(1, 1, 1));
      boards.setMatrixAt(n, mtx);
    });
    sc.set(1, 1, 1);
    boards.instanceMatrix.needsUpdate = true;
  }
  poseBoards();
  // big push screws at the back, which shove each frame forward off the finished brickwork
  for (let i = 0; i <= COLS; i += 1) for (let k = 0; k < TIERS; k++) {
    const x = -TW / 2 + i * CW + (i === 0 ? 0.12 : i === COLS ? -0.12 : 0), y = k * CH + CH * 0.5;
    g.add(M(cyl(0.07, 0.6, 10).rotateX(Math.PI / 2), steel(0.25), { at: [x, y, 0.2] }));
    g.add(M(band(0.08, 0.1, 0.03, 12).rotateX(Math.PI / 2), brass(0.2), { at: [x, y, 0.02] }));
    g.add(M(cyl(0.025, 0.5, 6), ironM, { at: [x, y, 0.36], rot: [0, 0, Math.PI / 2] })); // the tommy bar
  }
  // rivets up the posts
  const spots = [];
  const nz = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= COLS; i++) for (let y = 0.3; y < TH; y += 0.5) spots.push({ p: new THREE.Vector3(-TW / 2 + i * CW + 0.04, y, -0.03), n: nz });
  g.add(rivets(spots, 0.025, steel(0.3)));
  // a number plate over every frame, ladders up the back, lanterns hung in some cells
  if (numbers) for (let i = 0; i < COLS; i++) g.add(M(new THREE.PlaneGeometry(0.42, 0.3), mapped(signTex([String(i + 1)], { w: 128, h: 96, bg: '#efe6d0', fg: '#2a2430', border: '#2a2430' }), 0.5), { at: [-TW / 2 + (i + 0.5) * CW, TH - 0.25, -0.03], cast: false }));
  for (const [i, k] of [[2, 0], [5, 1], [8, 0], [10, 1]]) { const l = ladder(CH + 0.1, 0.4, 7); at(l, -TW / 2 + (i + 0.5) * CW, k * CH, 0.15, Math.PI); l.rotation.x = -0.12; g.add(l); }
  const lights = [];
  if (lamps) for (const [i, k] of [[1, 1], [4, 0], [6, 2], [9, 1], [11, 0], [3, 2]]) {
    const l = lantern();
    at(l, -TW / 2 + (i + 0.5) * CW, k * CH + CH - 0.35, -SD / 2 + 0.2);
    g.add(l);
    lights.push(l);
  }
  g.userData = { poseBoards, lights, NB, bh };
  return g;
}

// a miner's lantern: brass cap and base, a glowing glass, a ring to hang it by
export function lantern(color = '#ffc470') {
  return G(M(cyl(0.07, 0.16, 10), glow(color, 2.2), { at: [0, 0.08, 0], cast: false }), M(new THREE.ConeGeometry(0.09, 0.08, 10), brass(0.22), { at: [0, 0.2, 0] }), M(cyl(0.085, 0.03, 10), brass(0.22), { at: [0, -0.01, 0] }), M(new THREE.TorusGeometry(0.04, 0.008, 5, 10), iron(), { at: [0, 0.27, 0] }));
}
// a handheld lantern (gets the ink line, like everything a person holds)
export function heldLantern() {
  const g = lantern();
  g.children.slice(1).forEach((m) => ink(m, 0.008));
  g.add(ink(M(new THREE.TorusGeometry(0.06, 0.009, 6, 12, Math.PI), iron(), { at: [0, 0.24, 0] }), 0.006));
  return g;
}

// ---- the bored timber and the shipworm ----------------------------------------------------------------------------
// A shipworm: a soft pale tube with two hard shell valves at its head. Built along -z, head at z = -len.
// userData.rasp(a): rock the valves (radians).
export function shipworm({ len = 0.16, r = 0.012, inked = false } = {}) {
  const g = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([Math.sin(u * 5) * r * 0.6, Math.cos(u * 4) * r * 0.4, -u * len]); }
  const flesh = paint('#efc2b4', { roughness: 0.4, clearcoat: 0.6 });
  const body = M(pipe(pts, r, 10, 40), flesh);
  g.add(inked ? ink(body, r * 0.25) : body);
  for (let i = 1; i < 10; i++) { const p = pts[i]; g.add(M(new THREE.TorusGeometry(r * 1.02, r * 0.12, 5, 14), matte('#d79a8c', 0.6), { at: p, cast: false })); }
  // the head: a collar, then two shell valves either side
  const head = new THREE.Group();
  head.position.set(...pts[12]);
  g.add(head);
  head.add(M(cyl(r * 1.25, r * 0.7, 14).rotateX(Math.PI / 2), paint('#e0a89a', { roughness: 0.4 })));
  const shellM = paint('#f2ede0', { roughness: 0.22 });
  const valves = [-1, 1].map((s) => {
    const v = new THREE.Group();
    const sh = M(new THREE.SphereGeometry(r * 1.45, 16, 10, 0, Math.PI), shellM, { scale: [1, 1, 0.8] });
    sh.rotation.y = s > 0 ? 0 : Math.PI;
    sh.position.z = -r * 0.9;
    v.add(inked ? ink(sh, r * 0.2) : sh);
    // ridges on the shell: the file it rasps with
    for (let k = 0; k < 4; k++) v.add(M(new THREE.TorusGeometry(r * (0.5 + k * 0.28), r * 0.06, 4, 14, Math.PI), matte('#c9bfae', 0.5), { at: [0, 0, -r * 0.9], rot: [0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0], cast: false }));
    head.add(v);
    return v;
  });
  g.userData = { head, valves, rasp(a) { valves[0].rotation.z = a; valves[1].rotation.z = -a; } };
  return g;
}
// a block of old ship timber riddled by shipworm, one worm part-way out of a hole. Held props get the ink line.
export function boredTimber({ w = 0.46, h = 0.15, d = 0.15 } = {}) {
  const g = new THREE.Group();
  const tex = boredTimberTex(5, 22);
  const side = tex.clone(); side.needsUpdate = true;
  g.add(ink(M(rbox(w, h, d, 0.02), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82 })), 0.01));
  // a few real holes on the face toward the viewer (+z), so they read in a close-up
  for (const [x, y, s] of [[-0.12, 0.02, 1], [0.03, -0.03, 0.8], [0.13, 0.035, 0.9], [-0.03, 0.045, 0.7]]) {
    g.add(M(new THREE.CircleGeometry(0.02 * s, 14), matte('#120a06', 1), { at: [x, y, d / 2 + 0.002], cast: false }));
    g.add(M(new THREE.RingGeometry(0.02 * s, 0.028 * s, 14), matte('#c9a77a', 0.9), { at: [x, y, d / 2 + 0.003], cast: false }));
  }
  const worm = shipworm({ len: 0.15, r: 0.016, inked: true });
  worm.rotation.y = Math.PI; // head toward +z, out of the hole
  const holder = new THREE.Group();
  holder.position.set(-0.12, 0.02, d / 2 - 0.1);
  holder.add(worm);
  g.add(holder);
  g.userData = { worm, holder, d };
  return g;
}

// ---- river things -------------------------------------------------------------------------------------------------
const SPAR = '#b88a52', TAR = '#2a2228', CANVAS = '#efe4c8';
export function rod(a, b, r = 0.025, mat = matte(TAR, 0.7), seg = 5) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const m = M(cyl(r, len, seg), mat, { cast: false });
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
// a small two-masted collier brig, sails furled. Lies along x, waterline at y = 0.
export function brig({ L = 18, B = 5, hull = '#2a2830', stripe = '#e0b04a', name = 'BETSY', seed = 1, mast = 13 } = {}) {
  const g = new THREE.Group();
  const half = (u) => (B / 2) * Math.pow(Math.sin(Math.min(1, (u + 0.08) / 0.34) * Math.PI / 2), 0.6) * (u > 0.62 ? Math.pow(Math.cos(((u - 0.62) / 0.38) * Math.PI / 2), 0.7) : 1);
  const top = (u) => 2.2 + 0.6 * Math.pow(Math.abs(u - 0.45) / 0.55, 2.2);
  const h = hullGeometry({ L, half, top, keel: (u) => -1.8 + (u > 0.88 ? (u - 0.88) * 5 : 0), fullness: 0.45 });
  g.add(M(h.geo, paint('#ffffff', { map: bandTex(h.ymin, h.ymax, [[-9, '#7a3a2a'], [0.05, hull], [1.55, stripe], [1.8, hull]]), side: THREE.DoubleSide, roughness: 0.3 })));
  g.add(M(h.deck, mapped(plankTex('#c9a874', 3 + seed, 8, [3, 1]), 0.7)));
  const spar = paint(SPAR, { roughness: 0.45, clearcoat: 0.4 });
  for (const [mx, mh] of [[L * 0.18, mast], [-L * 0.14, mast * 1.06]]) {
    const y0 = 2.0;
    g.add(M(cyl(0.18, mh, 10, 0.1), spar, { at: [mx, y0 + mh / 2, 0] }));
    for (const [k, w] of [[0.45, B * 1.5], [0.68, B * 1.15], [0.88, B * 0.8]]) {
      g.add(M(cyl(0.08, w, 8, 0.05).rotateX(Math.PI / 2), spar, { at: [mx + 0.2, y0 + mh * k, 0] }));
      g.add(M(cyl(0.16, w * 0.84, 8).rotateX(Math.PI / 2), paint(CANVAS, { roughness: 0.7, clearcoat: 0.1 }), { at: [mx + 0.26, y0 + mh * k - 0.1, 0], scale: [1, 1, 0.8] }));
    }
    g.add(M(rbox(1.0, 0.08, 1.6, 0.02), paint(TAR), { at: [mx, y0 + mh * 0.56, 0] }));
    for (const s of [1, -1]) for (let i = -1; i <= 1; i++) g.add(rod([mx + i * 0.5, 2.8, s * (B / 2 - 0.1)], [mx, y0 + mh * 0.55, s * 0.6], 0.02));
    g.add(M(new THREE.SphereGeometry(0.12, 10, 8), brass(0.2), { at: [mx, y0 + mh + 0.05, 0] }));
  }
  g.add(M(pipe([[L / 2 - 1, 2.6, 0], [L / 2 + 2.5, 3.6, 0], [L / 2 + 5, 4.4, 0]], 0.14, 8, 16), spar));
  g.add(rod([L * 0.18, 2 + mast * 0.9, 0], [L / 2 + 4.8, 4.4, 0], 0.025));
  g.add(rod([-L * 0.14, 2 + mast * 0.95, 0], [L * 0.18, 2 + mast * 0.6, 0], 0.025));
  g.add(M(rbox(2.2, 1.1, 2.0, 0.08), paint('#7a3a2a', { roughness: 0.4 }), { at: [-L * 0.32, 2.7, 0] }), M(rbox(2.4, 0.1, 2.2, 0.03), paint('#e9dcc0'), { at: [-L * 0.32, 3.3, 0] }));
  for (let i = 0; i < 3; i++) g.add(M(lathe([[0.26, 0], [0.31, 0.2], [0.32, 0.36], [0.31, 0.52], [0.26, 0.72], [0, 0.72]], 14), mapped(plankTex('#9a6a3c', 31 + i, 10), 0.6), { at: [L * 0.02 + i * 0.7, 2.2, 1.2 - (i % 2) * 0.5] }));
  g.add(M(new THREE.PlaneGeometry(3.2, 0.5), mapped(signTex([name], { w: 512, h: 80, bg: '#1d1b22', fg: '#f2c25a', border: '#f2c25a' }), 0.4), { at: [-L / 2 - 0.02, 2.4, 0], rot: [0, -Math.PI / 2, 0], cast: false }));
  for (const s of [1, -1]) g.add(M(new THREE.PlaneGeometry(2.8, 0.42), mapped(signTex([name], { w: 512, h: 80, bg: null, fg: '#f2c25a', border: null }), 0.4, { transparent: true }), { at: [L / 2 - 3.6, 2.35, s * (half((L / 2 - 3.6 + L / 2) / L) + 0.04)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  const pen = M(new THREE.PlaneGeometry(2.2, 0.3), paint('#c8202e', { side: THREE.DoubleSide, roughness: 0.6 }), { at: [-L * 0.14 - 1.1, 2 + mast * 1.06 - 0.1, 0], cast: false });
  g.add(pen);
  return g;
}
// a brick riverside warehouse with loading doors and a hoist beam
export function warehouse({ w = 12, h = 10, d = 10, brick = '#9a4a34', roof = '#4a4a56', seed = 1, floors = 4 } = {}) {
  const g = new THREE.Group();
  const bt = brickTex(brick, seed, 10); bt.repeat.set(w / 2.6, h / 2.6);
  g.add(M(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.75 }), { at: [0, h / 2, 0] }));
  const roofG = new THREE.CylinderGeometry(d * 0.62, d * 0.62, w + 0.4, 3, 1); roofG.rotateZ(Math.PI / 2);
  g.add(M(roofG, matte(roof, 0.6), { at: [0, h + d * 0.18, 0], scale: [1, 0.55, 1] }));
  const winM = matte('#2a2228', 0.4), sill = matte('#e9dcc0', 0.7);
  const cols = Math.max(2, Math.round(w / 2.4));
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const x = -w / 2 + (c + 0.5) * (w / cols), y = 1.6 + f * ((h - 2.4) / floors);
    if (c === Math.floor(cols / 2)) { g.add(M(rbox(1.3, 1.9, 0.12, 0.02), paint('#3f5a4c', { roughness: 0.5 }), { at: [x, y + 0.2, d / 2 + 0.04] })); continue; }
    g.add(M(new THREE.PlaneGeometry(0.9, 1.3), winM, { at: [x, y + 0.3, d / 2 + 0.02], cast: false }), M(rbox(1.1, 0.1, 0.16, 0.02), sill, { at: [x, y - 0.4, d / 2 + 0.06] }));
  }
  const cx = -w / 2 + (Math.floor(cols / 2) + 0.5) * (w / cols);
  g.add(M(rbox(0.25, 0.25, 1.6, 0.03), paint('#5a3a26'), { at: [cx, h - 0.3, d / 2 + 0.8] }), rod([cx, h - 0.4, d / 2 + 1.5], [cx, h - 3.5, d / 2 + 1.5], 0.02));
  g.add(M(new THREE.PlaneGeometry(w * 0.6, 0.8), mapped(signTex(['WHARF'], { w: 512, h: 96, bg: '#e9dcc0', fg: '#3a2a30', border: null }), 0.5), { at: [0, h - 1.1, d / 2 + 0.03], cast: false }));
  return g;
}
export function bollard() {
  return G(M(lathe([[0.2, 0], [0.2, 0.5], [0.16, 0.62], [0.24, 0.7], [0.24, 0.78], [0, 0.82]], 18), iron(0.35)), M(band(0.205, 0.05, 0.015, 18), brass(0.25), { at: [0, 0.45, 0] }));
}
export function barrel(s = 1, seed = 1) {
  const c = G(M(lathe([[0.24, 0], [0.29, 0.18], [0.3, 0.32], [0.29, 0.46], [0.24, 0.64], [0, 0.64]].map(([a, b]) => [a * s, b * s]), 16), mapped(plankTex('#9a6a3c', 31 + seed, 10), 0.6)));
  for (const k of [0.08, 0.32, 0.56]) c.add(M(band(0.27 * s + (k === 0.32 ? 0.025 : 0), 0.04, 0.012, 16), iron(), { at: [0, k * s, 0] }));
  return c;
}
export function ropeCoil(r = 0.32) {
  const c = new THREE.Group();
  for (let i = 0; i < 4; i++) c.add(M(new THREE.TorusGeometry(r - i * 0.05, 0.04, 6, 20), matte('#c8b088', 0.85), { at: [0, 0.04 + i * 0.06, 0], rot: [Math.PI / 2, 0, 0] }));
  return c;
}
// a wooden hand crane (a derrick) on the wharf
export function derrick(h = 6, reach = 3) {
  const g = new THREE.Group(), wood = paint('#8a5a34', { roughness: 0.5 });
  g.add(M(rbox(0.35, h, 0.35, 0.04), wood, { at: [0, h / 2, 0] }), M(rbox(1.4, 0.3, 1.4, 0.04), matte('#6a6a70', 0.7), { at: [0, 0.15, 0] }));
  g.add(rod([0, 1.0, 0], [reach, h * 0.85, 0], 0.12, wood), rod([0, h, 0], [reach, h * 0.85, 0], 0.03));
  g.add(rod([reach, h * 0.85, 0], [reach, h * 0.4, 0], 0.02), M(new THREE.TorusGeometry(0.12, 0.03, 6, 12, Math.PI * 1.4), iron(), { at: [reach, h * 0.38, 0] }));
  g.add(M(cyl(0.3, 0.5, 14).rotateX(Math.PI / 2), paint('#c44140'), { at: [0.3, 1.4, 0] }), M(cyl(0.05, 0.6, 6), iron(), { at: [0.3, 1.4, 0.4], rot: [Math.PI / 2, 0, 0] }));
  return g;
}

// ---- 1843 and today -----------------------------------------------------------------------------------------------
// a gas lamp on a bracket, for the walls of the finished tunnel (its glass glows; the place adds the light)
export function gasLamp() {
  const g = new THREE.Group();
  g.add(M(pipe([[0, 0, 0], [0, 0.1, 0.35], [0, -0.05, 0.5]], 0.025, 6, 10), iron(0.4)));
  const head = new THREE.Group();
  head.position.set(0, -0.05, 0.5);
  head.add(M(cyl(0.12, 0.3, 6, 0.09), glow('#ffd690', 2.0), { at: [0, -0.2, 0], cast: false }));
  head.add(M(new THREE.ConeGeometry(0.16, 0.14, 6), paint('#24323a', { roughness: 0.35 }), { at: [0, -0.0, 0] }), M(cyl(0.1, 0.05, 6), brass(0.2), { at: [0, -0.37, 0] }));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; head.add(M(cyl(0.008, 0.3, 4), brass(0.25), { at: [Math.cos(a) * 0.11, -0.2, Math.sin(a) * 0.11], cast: false })); }
  head.add(M(new THREE.SphereGeometry(0.03, 8, 6), brass(0.2), { at: [0, 0.08, 0] }));
  g.add(head);
  g.add(M(rbox(0.16, 0.24, 0.04, 0.01), iron(0.4), { at: [0, 0, 0] }));
  return g;
}
// a modern electric train of two cars, white with a teal stripe and a dark window band. Built along -z (its front at
// z = 0), floor at y = 0.95 above the rail head.
export function modernTrain({ cars = 2, len = 18 } = {}) {
  const g = new THREE.Group();
  const body = paint('#eef0ee', { roughness: 0.25 }), stripe = paint('#1f8a96', { roughness: 0.3 }), dark = new THREE.MeshPhysicalMaterial({ color: '#141a22', roughness: 0.05, clearcoat: 1, metalness: 0.2 });
  const under = matte('#2a2a30', 0.6);
  for (let c = 0; c < cars; c++) {
    const z0 = -c * (len + 0.6) - len / 2;
    g.add(M(rbox(2.7, 3.0, len, 0.35), body, { at: [0, 2.35, z0] }));
    g.add(M(rbox(2.74, 0.75, len - 0.8, 0.05), dark, { at: [0, 2.75, z0] }));
    g.add(M(rbox(2.76, 0.18, len - 0.4, 0.04), stripe, { at: [0, 1.62, z0] }));
    for (let d = -1; d <= 1; d += 2) for (const s of [-1, 1]) g.add(M(rbox(0.04, 1.95, 1.4, 0.02), paint('#d9dcd8', { roughness: 0.3 }), { at: [s * 1.37, 1.95, z0 + d * len * 0.28] }), M(rbox(0.05, 0.08, 1.45, 0.02), paint('#f0b83a'), { at: [s * 1.38, 3.0, z0 + d * len * 0.28] }));
    g.add(M(rbox(2.3, 0.6, len - 3, 0.05), under, { at: [0, 0.75, z0] }));
    for (const bz of [z0 + len * 0.36, z0 - len * 0.36]) {
      g.add(M(rbox(2.0, 0.5, 2.6, 0.05), under, { at: [0, 0.55, bz] }));
      for (const wz of [-0.9, 0.9]) for (const s of [-1, 1]) g.add(M(cyl(0.42, 0.12, 18).rotateZ(Math.PI / 2), steel(0.3), { at: [s * 0.72, 0.42, bz + wz] }));
    }
  }
  // the cab front: a dark windscreen, a destination panel, two headlights
  g.add(M(rbox(2.5, 1.1, 0.2, 0.08), dark, { at: [0, 3.0, 0.02] }), M(rbox(1.4, 0.22, 0.05, 0.02), glow('#ffb84a', 1.4), { at: [0, 3.45, 0.1], cast: false }));
  for (const s of [-1, 1]) g.add(M(new THREE.CircleGeometry(0.14, 16), glow('#fff6dc', 6), { at: [s * 0.85, 1.55, 0.14], cast: false }), M(new THREE.CircleGeometry(0.08, 12), glow('#ff4a3a', 2), { at: [s * 1.1, 1.55, 0.14], cast: false }));
  g.add(M(rbox(2.6, 0.5, 0.3, 0.1), paint('#f0b83a', { roughness: 0.3 }), { at: [0, 1.05, 0.05] }));
  return g;
}
