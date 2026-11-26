// 028: the hero prop. Rochester's great keep as a toy: a square stone tower with four corner turrets that rise above
// the battlements, a central pilaster buttress on each face, string courses, a plinth, a corbel table under the parapet,
// round-headed Norman windows (single and paired lights with a colonnette), arrow slits with dressed surrounds, putlog
// holes, painted shutters, and a forebuilding with its stair on the north side. 8+ kinds of small part.
//
//   const keep = makeKeep({ corner: 'square', collapse: { t0 } });   g.add(keep.g);   ...each frame keep.update(t)
//   corner 'square': the south-east turret is square and, with collapse, falls apart at t0 with the walls beside it
//   corner 'round':  the south-east corner is the round tower that replaced it (repair: newer stone where it fell);
//                    top: height the round tower has reached; scaffold: true adds the builders' scaffold and hoist
// The keep stands on y = 0, centred on the origin, faces on x = +-8 and z = +-8; the turrets reach x, z = +-8.4.
// The south face is +z, the east face +x: the corner that falls is the one nearest a camera south-east of it.
// Built from cells (one face, one row of 2 m, one column of 2.1 m): cells that never move are merged by material;
// the cells of the falling corner are groups of their own, with their trim on them. Pure function of t.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { paint, matte, mapped, iron, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, plankTex } from '@kit/toy/parts.js';
import { puffs, smoke } from '@kit/toy/fx.js';

const TAU = Math.PI * 2;
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

// ---- stone -------------------------------------------------------------------------------------------
const texCache = new Map();
// Coursed rubble and ashlar: 8 courses per tile of 4 m, blocks of varied length and tone, mortar joints, weathering.
export function stoneTex(base = '#a99a80', seed = 1) {
  const k = base + '|' + seed;
  if (texCache.has(k)) return texCache.get(k);
  const t = canvasTex(512, 512, (c, w, h) => {
    const r = rng(seed), col = new THREE.Color();
    c.fillStyle = new THREE.Color(base).offsetHSL(0, -0.04, -0.13).getStyle();
    c.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows;
    for (let i = 0; i < rows; i++) {
      const widths = [];
      let sum = 0;
      while (sum < w) { const bw = 50 + r() * 86; widths.push(bw); sum += bw; }
      let x = r() * 60;
      for (const bw0 of widths) {
        const bw = (bw0 * w) / sum;
        col.set(base).offsetHSL((r() - 0.5) * 0.035, (r() - 0.5) * 0.12, (r() - 0.5) * 0.15);
        for (const off of [0, -w]) {
          c.fillStyle = col.getStyle();
          c.beginPath(); c.roundRect(x + off + 3, i * rh + 3, bw - 6, rh - 6, 7); c.fill();
          c.fillStyle = 'rgba(255,248,230,0.13)'; c.fillRect(x + off + 6, i * rh + 4, bw - 12, 5); // lit top edge
          c.fillStyle = 'rgba(30,22,24,0.16)'; c.fillRect(x + off + 6, i * rh + rh - 9, bw - 12, 5); // shaded lower edge
        }
        x += bw;
      }
    }
    for (let i = 0; i < 1600; i++) { c.fillStyle = r() > 0.5 ? 'rgba(255,250,235,0.07)' : 'rgba(40,30,34,0.08)'; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); }
    for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(60,50,40,0.06)'; c.fillRect(r() * w, r() * h * 0.6, 6 + r() * 14, 40 + r() * 140); } // rain streaks
  }, { repeat: [1, 1] });
  texCache.set(k, t);
  return t;
}
const matCache = new Map();
export function stoneMat(base = '#a99a80', seed = 1) {
  const k = base + '|' + seed;
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ map: stoneTex(base, seed), roughness: 0.86, metalness: 0 }));
  return matCache.get(k);
}
// UVs from position, by the face's main axis, so the stone courses run level and match across neighbouring boxes.
// s = metres per tile. Takes a geometry (already where it will sit) or an Object3D (every mesh under it, in its space).
export function worldUV(o, s = 4) {
  if (o.isBufferGeometry) { uvGeo(o, null, s); return o; }
  o.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(o.matrixWorld).invert();
  o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && m.geometry.attributes.uv && m.geometry.attributes.normal) uvGeo(m.geometry, new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld), s); });
  return o;
}
function uvGeo(geo, mat, s) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv, v = new THREE.Vector3(), nn = new THREE.Vector3();
  const nm = mat ? new THREE.Matrix3().getNormalMatrix(mat) : null;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); nn.fromBufferAttribute(n, i);
    if (mat) { v.applyMatrix4(mat); nn.applyMatrix3(nm); }
    const ax = Math.abs(nn.x), ay = Math.abs(nn.y), az = Math.abs(nn.z);
    if (ay >= ax && ay >= az) uv.setXY(i, v.x / s, v.z / s);
    else if (ax >= az) uv.setXY(i, v.z / s, v.y / s);
    else uv.setXY(i, v.x / s, v.y / s);
  }
  uv.needsUpdate = true;
}

// ---- the keep ------------------------------------------------------------------------------------------
export const KP = { H: 24, T: 2.6, TI: 4.2, TO: 8.4, COL: 2.1, RH: 2, ROWS: 12, TROWS: 14, TOP: 28 };
// how many wall columns next to the south-east turret fall, row by row (south face, east face): a stepped break
const FALL_S = [2, 2, 2, 1, 2, 2, 1, 1, 2, 1, 2, 2];
const FALL_E = [2, 1, 2, 2, 1, 2, 2, 1, 1, 2, 2, 1];
const BANDS = [6, 12, 18];
// face frames: local (u along the face, y up, n outward from the face plane) -> keep space
const FACES = {
  S: new THREE.Matrix4().makeTranslation(0, 0, 8),
  E: new THREE.Matrix4().makeTranslation(8, 0, 0).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)),
  N: new THREE.Matrix4().makeTranslation(0, 0, -8).multiply(new THREE.Matrix4().makeRotationY(Math.PI)),
  W: new THREE.Matrix4().makeTranslation(-8, 0, 0).multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2)),
};
// windows per face: [row, column, kind]
const WINDOWS = [[1, 0, 'slit'], [1, 3, 'slit'], [3, 1, 'slit'], [4, 0, 'small'], [4, 3, 'small'], [7, 0, 'grand'], [7, 3, 'grand'], [10, 0, 'small'], [10, 3, 'small']];

function archShape(w, hRect, r0 = 0, r1 = 0) {
  const s = new THREE.Shape();
  if (!r1) { s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, hRect); s.absarc(0, hRect, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0); return s; }
  s.moveTo(r1, hRect); s.absarc(0, hRect, r1, 0, Math.PI, false); s.lineTo(-r0, hRect); s.absarc(0, hRect, r0, Math.PI, 0, true); s.lineTo(r1, hRect);
  return s;
}

export function makeKeep({ corner = 'square', collapse = null, repair = false, top = KP.TOP, scaffold = false, seed = 5, tint = '#ab9c80' } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const STONE = stoneMat(tint, seed), TRIM = stoneMat('#cdbf9f', seed + 1), NEW = stoneMat('#c4b69a', seed + 2);
  const DARK = matte('#1c1620', 0.92), WOODF = mapped(plankTex('#8a6a46', 6, 8, [2, 2]), 0.85), LEAD = paint('#646c78', { roughness: 0.55, clearcoat: 0.25 });
  const SHUT = [paint('#8e2e2a', { roughness: 0.5 }), paint('#2f5d50', { roughness: 0.5 })];
  const pieces = []; // { geo (keep space), mat, cell }
  const cells = []; // falling cells: { id, box: [x0,x1,y0,y1,z0,z1] }
  const falls = !!collapse && corner === 'square';
  const box = (x0, x1, y0, y1, z0, z1) => { const geo = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); geo.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return geo; };
  const put = (geo, mat, cell, mtx) => { if (mtx) geo.applyMatrix4(mtx); pieces.push({ geo, mat, cell }); };
  const newCell = (b) => { const c = { id: cells.length, box: b }; cells.push(c); return c; };

  // ---- walls, face by face ----
  for (const f of ['S', 'E', 'N', 'W']) {
    const F = FACES[f];
    for (let j = 0; j < KP.ROWS; j++) {
      const y0 = j * KP.RH, y1 = y0 + KP.RH;
      for (let k = 0; k < 4; k++) {
        const u0 = -KP.TI + k * KP.COL, u1 = u0 + KP.COL, uc = (u0 + u1) / 2;
        let fallsHere = false;
        if (f === 'S') fallsHere = k >= 4 - FALL_S[j];
        if (f === 'E') fallsHere = k < FALL_E[j];
        let cell = null, mat = STONE;
        if (fallsHere && falls) {
          const wb = new THREE.Box3().setFromBufferAttribute(box(u0, u1, y0, y1, -KP.T, 0).applyMatrix4(F).attributes.position);
          cell = newCell([wb.min.x, wb.max.x, y0, y1, wb.min.z, wb.max.z]);
        }
        if (fallsHere && repair && corner === 'round') mat = NEW;
        put(box(u0, u1, y0, y1, -KP.T, 0), mat, cell, F);
        const trim = (geo, m = TRIM) => put(geo, m, cell, F);
        // plinth, string courses, pilaster
        if (j === 0) { trim(box(u0, u1, 0, 1.0, 0, 0.35)); trim(box(u0, u1, 1.0, 1.16, 0, 0.2)); }
        if (BANDS.includes(y1)) trim(box(u0, u1, y1 - 0.3, y1, 0, 0.22));
        if (k === 1) trim(box(-0.8, 0, y0, y1, 0, 0.32), mat);
        if (k === 2) trim(box(0, 0.8, y0, y1, 0, 0.32), mat);
        // the top: a corbel table, then the parapet with a merlon in the middle of each column
        if (j === KP.ROWS - 1) {
          for (let q = 0; q < 3; q++) trim(box(u0 + 0.2 + q * 0.7, u0 + 0.5 + q * 0.7, 22.9, 23.4, 0, 0.26));
          trim(box(u0, u1, 23.4, 23.7, 0, 0.3));
          trim(box(u0, u1, 24, 24.75, -0.55, 0), mat);
          trim(box(u0 + 0.45, u1 - 0.45, 24.75, 25.95, -0.55, 0), mat);
          trim(box(u0 + 0.45, u1 - 0.45, 25.95, 26.05, -0.6, 0.05));
        }
        // putlog holes: small dark squares left by the builders' scaffold
        if (j % 3 === 1 && r() > 0.35) trim(box(uc - 0.4 + r() * 0.5, uc - 0.22 + r() * 0.5, y0 + 1.6, y0 + 1.78, 0.001, 0.012), DARK);
        // windows
        for (const [wj, wk, kind] of WINDOWS) {
          if (wj !== j || wk !== k) continue;
          const yb = y0 + 0.25;
          if (kind === 'slit') {
            trim(box(uc - 0.3, uc + 0.3, yb, yb + 1.5, 0, 0.06));
            trim(box(uc - 0.08, uc + 0.08, yb + 0.15, yb + 1.35, 0.06, 0.075), DARK);
          } else if (kind === 'small') {
            const geo = new THREE.ShapeGeometry(archShape(0.74, 0.9), 12); geo.translate(uc, yb + 0.2, 0.025); trim(geo, DARK);
            const ar = new THREE.ExtrudeGeometry(archShape(0, 0.9, 0.37, 0.6), { depth: 0.1, bevelEnabled: false, curveSegments: 14 }); ar.translate(uc, yb + 0.2, 0); trim(ar);
            for (const s of [-1, 1]) trim(box(uc + s * 0.37 - 0.115, uc + s * 0.37 + 0.115, yb + 0.1, yb + 1.1, 0, 0.1));
            trim(box(uc - 0.55, uc + 0.55, yb, yb + 0.14, 0, 0.18));
            const sh = SHUT[(j + k + seed) % 2];
            if ((j + k) % 3 !== 0) for (const s of [-1, 1]) { const b = new THREE.BoxGeometry(0.38, 1.0, 0.05); b.translate(s * 0.19, 0, 0); b.rotateY(s * 1.1); b.translate(uc + s * 0.48, yb + 0.72, 0.12); trim(b, sh); }
          } else {
            for (const s of [-1, 1]) { const geo = new THREE.ShapeGeometry(archShape(0.52, 1.0), 12); geo.translate(uc + s * 0.33, yb + 0.15, 0.025); trim(geo, DARK); }
            const ar = new THREE.ExtrudeGeometry(archShape(0, 1.25, 0.72, 0.96), { depth: 0.12, bevelEnabled: false, curveSegments: 16 }); ar.translate(uc, yb + 0.12, 0); trim(ar);
            for (const s of [-1, 1]) trim(box(uc + s * 0.84 - 0.12, uc + s * 0.84 + 0.12, yb, yb + 1.37, 0, 0.12));
            const col = new THREE.CylinderGeometry(0.06, 0.07, 1.1, 10); col.translate(uc, yb + 0.6, 0.08); trim(col);
            trim(box(uc - 0.12, uc + 0.12, yb + 1.15, yb + 1.27, 0, 0.16));
            trim(box(uc - 0.95, uc + 0.95, yb - 0.12, yb + 0.02, 0, 0.2));
          }
        }
      }
    }
  }

  // ---- turrets ----
  const turret = (sx, sz) => {
    const x0 = sx > 0 ? KP.TI : -KP.TO, x1 = sx > 0 ? KP.TO : -KP.TI, z0 = sz > 0 ? KP.TI : -KP.TO, z1 = sz > 0 ? KP.TO : -KP.TI;
    const fallsHere = falls && sx > 0 && sz > 0;
    for (let j = 0; j < KP.TROWS; j++) {
      const y0 = j * KP.RH, y1 = Math.min(KP.TOP, y0 + KP.RH);
      // a falling turret row breaks into two pieces
      const parts = fallsHere ? [[x0, x1, z0, (z0 + z1) / 2], [x0, x1, (z0 + z1) / 2, z1]] : [[x0, x1, z0, z1]];
      for (const [a0, a1, b0, b1] of parts) {
        const cell = fallsHere ? newCell([a0, a1, y0, y1, b0, b1]) : null;
        const own = (geo, m = TRIM) => put(geo, m, cell);
        own(box(a0, a1, y0, y1, b0, b1), STONE);
        // trim on the outer faces only, clipped to this piece
        const ox0 = Math.min(a0, a1) - (a0 === x0 && sx < 0 ? 0.35 : 0) - 0, ox1 = a1 + (a1 === x1 && sx > 0 ? 0.35 : 0);
        const oz0 = b0 - (b0 === z0 && sz < 0 ? 0.35 : 0), oz1 = b1 + (b1 === z1 && sz > 0 ? 0.35 : 0);
        if (j === 0) own(box(ox0, ox1, 0, 1.0, oz0, oz1));
        if (BANDS.includes(y1)) { const e = 0.22 / 0.35; own(box(a0 - (ox0 < a0 ? 0.22 : 0), a1 + (ox1 > a1 ? 0.22 : 0), y1 - 0.3, y1, b0 - (oz0 < b0 ? 0.22 : 0), b1 + (oz1 > b1 ? 0.22 : 0))); void e; }
        if (j === KP.TROWS - 1) { // the turret top: a parapet round all four sides with two merlons on each
          const yb = KP.TOP;
          const edges = [[a0, a1, b0, b0 + 0.5, 'x'], [a0, a1, b1 - 0.5, b1, 'x'], [a0, a0 + 0.5, b0, b1, 'z'], [a1 - 0.5, a1, b0, b1, 'z']];
          for (const [e0, e1, f0, f1, ax] of edges) {
            if (fallsHere && ((ax === 'x' && ((f0 === b0 && b0 !== z0) || (f1 === b1 && b1 !== z1))))) continue;
            own(box(e0, e1, yb, yb + 0.75, f0, f1), STONE);
            const L = ax === 'x' ? e1 - e0 : f1 - f0, s0 = ax === 'x' ? e0 : f0;
            for (let q = 0; q < Math.floor(L / 2.1); q++) {
              const m0 = s0 + 0.45 + q * 2.1, m1 = m0 + 1.1;
              own(ax === 'x' ? box(m0, m1, yb + 0.75, yb + 1.9, f0, f1) : box(e0, e1, yb + 0.75, yb + 1.9, m0, m1), STONE);
            }
          }
          own(box(a0, a1, yb - 0.4, yb - 0.25, b0, b1), LEAD);
        }
        // arrow slits on the two outer faces
        if ([2, 5, 8, 11, 13].includes(j)) {
          const yc = y0 + 1.0;
          if (b1 === z1 && sz > 0 || b0 === z0 && sz < 0) { const zf = sz > 0 ? b1 : b0, cx = (a0 + a1) / 2; own(box(cx - 0.28, cx + 0.28, yc - 0.72, yc + 0.72, zf - (sz < 0 ? 0.05 : 0), zf + (sz > 0 ? 0.05 : 0))); own(box(cx - 0.08, cx + 0.08, yc - 0.6, yc + 0.6, zf + sz * 0.05, zf + sz * 0.065), DARK); }
          if (!fallsHere || b1 === z1) { const xf = sx > 0 ? a1 : a0, cz = (b0 + b1) / 2; if ((sx > 0 && a1 === x1) || (sx < 0 && a0 === x0)) { own(box(xf - (sx < 0 ? 0.05 : 0), xf + (sx > 0 ? 0.05 : 0), yc - 0.72, yc + 0.72, cz - 0.28, cz + 0.28)); own(box(xf + sx * 0.05, xf + sx * 0.065, yc - 0.6, yc + 0.6, cz - 0.08, cz + 0.08), DARK); } }
        }
      }
    }
  };
  turret(-1, 1); turret(1, -1); turret(-1, -1);
  if (corner === 'square') turret(1, 1);

  // ---- inside: cross-wall, floors, roof (the south-east quarter of each floor falls with the corner) ----
  const I = KP.TO - KP.TI - 0.2 + KP.TI - KP.T; // inner face of the walls: 8 - 2.6 = 5.4
  void I;
  const IN = 8 - KP.T;
  put(box(-IN, IN, 0, 0.05, -IN, IN), matte('#4a3e36', 0.95), null);
  put(box(-0.7, 0.7, 0, 23, -IN, IN), STONE, null);
  for (let q = 0; q < 3; q++) put(new THREE.ShapeGeometry(archShape(1.2, 1.8), 10).rotateY(Math.PI / 2).translate(0.71, 1 + q * 7.6, -3 + q * 2.4), DARK, null);
  const slab = (y, th, m, cut = true) => {
    put(box(-IN, -0.7, y, y + th, -IN, IN), m, null);
    put(box(0.7, IN, y, y + th, -IN, 0), m, null);
    const c = falls && cut ? newCell([0.7, IN, y, y + th, 0, IN]) : null;
    put(box(0.7, IN, y, y + th, 0, IN), m, c);
  };
  slab(8, 0.3, WOODF); slab(15.5, 0.3, WOODF); slab(22.6, 0.25, LEAD);
  // joists under each floor
  for (const y of [7.75, 15.25]) for (let q = 0; q < 8; q++) { const z = -IN + 0.6 + q * 1.4; if (falls && z > 0) continue; put(box(-IN, IN, y, y + 0.25, z - 0.12, z + 0.12), WOODF, null); }

  // ---- the forebuilding on the north side, with its stair ----
  const fb = new THREE.Group();
  fb.add(M(box(-6.2, 2.2, 0, 14, -12.6, -8), STONE));
  for (let q = 0; q < 4; q++) fb.add(M(box(-5.8 + q * 2.1, -4.7 + q * 2.1, 14, 15.2, -12.6, -12.05), STONE));
  fb.add(M(box(-6.2, 2.2, 14, 14.7, -12.6, -12.05), STONE), M(box(-6.2, 2.2, 1, 1.15, -12.95, -12.4), TRIM));
  fb.add(M(new THREE.ShapeGeometry(archShape(1.4, 1.6), 12).rotateY(Math.PI).translate(-2, 0, -12.62), DARK));
  for (let q = 0; q < 10; q++) fb.add(M(box(-8.6, -6.2, 0, 0.5 + q * 0.5, -10.5 + q * 0.4 - 0.4, -10.5 + q * 0.4 + 0.02), STONE));
  for (const m of fb.children) put(m.geometry, m.material, null);

  // ---- the round tower that replaced the fallen corner ----
  if (corner === 'round') {
    const RR = 2.8, C = [6.0, 6.0], nm = NEW;
    const drum = new THREE.CylinderGeometry(RR, RR + 0.05, top, 48, 1);
    drum.translate(C[0], top / 2, C[1]);
    const uv = drum.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * TAU * RR) / 4, (uv.getY(i) * top) / 4);
    drum.userData.keepUV = true;
    put(drum, nm, null);
    const ring = (y0, y1, rr, m) => { const c = new THREE.CylinderGeometry(rr, rr, y1 - y0, 48, 1, false); c.translate(C[0], (y0 + y1) / 2, C[1]); const u2 = c.attributes.uv; for (let i = 0; i < u2.count; i++) u2.setXY(i, (u2.getX(i) * TAU * rr) / 4, (u2.getY(i) * (y1 - y0)) / 4 + y0 / 4); c.userData.keepUV = true; put(c, m, null); };
    ring(0, 1.0, RR + 0.35, TRIM); ring(1.0, 1.16, RR + 0.2, TRIM);
    for (const y of BANDS) if (y < top) ring(y - 0.3, y, RR + 0.22, TRIM);
    // arrow slits round the outer half of the drum
    for (const y of [5, 11, 17, 23]) if (y + 0.8 < top) for (const a of [0.15, 0.78, 1.42]) {
      const s1 = new THREE.BoxGeometry(0.56, 1.44, 0.1); s1.translate(0, y, RR); s1.rotateY(a); s1.translate(C[0], 0, C[1]); put(s1, TRIM, null);
      const s2 = new THREE.BoxGeometry(0.16, 1.2, 0.03); s2.translate(0, y, RR + 0.06); s2.rotateY(a); s2.translate(C[0], 0, C[1]); put(s2, DARK, null);
    }
    if (top >= KP.TOP) { // the parapet: a ring of merlons
      ring(top, top + 0.75, RR, nm);
      for (let q = 0; q < 14; q++) { const a = (q / 14) * TAU, mb = new THREE.BoxGeometry(0.95, 1.15, 0.55); mb.translate(0, top + 1.32, RR - 0.28); mb.rotateY(a); mb.translate(C[0], 0, C[1]); put(mb, nm, null); }
    }
    if (scaffold) g.add(makeScaffold(C, RR, top));
  }

  // ---- merge the still pieces by material; build a group for each falling cell ----
  for (const p of pieces) if (!p.geo.userData.keepUV) worldUV(p.geo);
  const byMat = new Map();
  for (const p of pieces) if (!p.cell) { if (!byMat.has(p.mat)) byMat.set(p.mat, []); byMat.get(p.mat).push(p.geo.index ? p.geo.toNonIndexed() : p.geo); }
  const strip = (geo) => { for (const n of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(n)) geo.deleteAttribute(n); geo.clearGroups(); return geo; };
  for (const [mat, geos] of byMat) g.add(M(mergeGeometries(geos.map(strip)), mat, { cast: mat !== DARK }));
  const fallers = cells.map((c) => {
    const [x0, x1, y0, y1, z0, z1] = c.box, ctr = new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const grp = new THREE.Group();
    grp.position.copy(ctr);
    const mm = new Map();
    for (const p of pieces) if (p.cell === c) { if (!mm.has(p.mat)) mm.set(p.mat, []); mm.get(p.mat).push(strip(p.geo.index ? p.geo.toNonIndexed() : p.geo).translate(-ctr.x, -ctr.y, -ctr.z)); }
    for (const [mat, geos] of mm) grp.add(M(mergeGeometries(geos), mat, { cast: mat !== DARK }));
    g.add(grp);
    return { c, grp, ctr, size: Math.max(x1 - x0, z1 - z0) };
  });

  // ---- the fall: the corner sinks, then breaks up and comes down outward in a heap ----
  let fx = null;
  if (falls) {
    const t0 = collapse.t0, rr = rng(seed + 11), dust = puffs(), DUST = ['#cbbfa8', '#9d917e'];
    const out0 = new THREE.Vector3(1, 0, 1).normalize();
    for (const f of fallers) {
      const p = f.ctr, out = new THREE.Vector3(p.x - 2, 0, p.z - 2).normalize().lerp(out0, 0.55).normalize();
      const hgt = p.y, rel = t0 + 0.3 + 0.12 * rr() + (hgt > 5 ? 0.012 * hgt : 0);
      const vh = 0.5 + 0.19 * hgt + rr() * 1.1, vy = 0.3 + rr() * 1.2;
      const ax = new THREE.Vector3(-out.z, 0, out.x).add(new THREE.Vector3(rr() - 0.5, rr() - 0.5, rr() - 0.5).multiplyScalar(0.7)).normalize();
      const y0 = hgt - 0.45;
      // landing: where it reaches the heap
      let sl = 0;
      const floorAt = (s) => { const d = vh * s; return collapse.floor ? collapse.floor(p.x + out.x * d, p.z + out.z * d) : 0.9 + 2.6 * Math.exp(-(((d - 1.5) / 5.5) ** 2)); };
      for (let i = 0; i < 60; i++) { if (y0 + vy * sl - 4.9 * sl * sl <= floorAt(sl) + f.size * 0.22) break; sl += 0.05; }
      Object.assign(f, { out, rel, vh, vy, ax, y0, sl, spin: (1.4 + rr() * 2.6) * (rr() > 0.5 ? 1 : -1), rest: rr() * 0.5 });
      const land = rel + sl, lp = [p.x + out.x * vh * sl, floorAt(sl) + 0.3, p.z + out.z * vh * sl];
      if (f.c.id % 2 === 0) dust.burst(land, lp, { count: 5, size: 4.6 + rr() * 2.2, spread: 4.4, life: 3.8, rise: 0.5, color: DUST, opacity: 0.62, seed: 50 + f.c.id });
    }
    dust.burst(t0 + 0.05, [7.4, 1.2, 7.4], { count: 10, size: 4, spread: 6, life: 3.4, rise: 0.8, color: DUST, opacity: 0.7, seed: 7 });
    dust.burst(t0 + 0.45, [9.5, 3, 9.5], { count: 16, size: 9, spread: 13, life: 4.6, rise: 1.2, color: DUST, opacity: 0.66, seed: 8 });
    const plume = smoke({ at: [8.5, 2, 8.5], rate: 9, life: 5, rise: 2.6, drift: [0.8, 0.5], size: [4, 15], color: ['#d2c6ae', '#a89c88'], opacity: 0.55, from: t0 + 0.3, to: t0 + 3.2, seed: 12 });
    fx = G(dust.g, plume.g);
    g.add(fx);
    fx.userData.update = (t) => { dust.update(t); plume.update(t); };
  }
  const q = new THREE.Quaternion();
  return {
    g, fallers, KP,
    update(t) {
      if (fx) fx.userData.update(t);
      if (!falls) return;
      const t0 = collapse.t0;
      for (const f of fallers) {
        const grp = f.grp;
        grp.position.copy(f.ctr);
        grp.quaternion.identity();
        if (t < t0) continue;
        const sink = 0.45 * smooth((t - t0) / 0.3), tilt = 0.035 * smooth((t - t0) / 0.3);
        if (t < f.rel) {
          grp.position.y -= sink;
          grp.position.addScaledVector(f.out, 0.25 * tilt * f.ctr.y / 10);
          grp.quaternion.setFromAxisAngle(f.ax, tilt);
          continue;
        }
        const s = Math.min(t - f.rel, f.sl);
        grp.position.set(f.ctr.x + f.out.x * f.vh * s, f.y0 + f.vy * s - 4.9 * s * s, f.ctr.z + f.out.z * f.vh * s);
        grp.quaternion.setFromAxisAngle(f.ax, tilt + f.spin * s + (t - f.rel > f.sl ? f.rest * smooth((t - f.rel - f.sl) / 0.2) : 0));
        void q;
      }
    },
  };
}

// The builders' scaffold round the new round tower: poles, ledgers, plank decks, a ladder and a hoist with a rope.
function makeScaffold(C, RR, top) {
  const g = new THREE.Group(), pole = matte('#8a6a46', 0.8), plank = mapped(plankTex('#b08a5a', 9, 4), 0.85), rope = matte('#cdbf9f', 0.8);
  const R = RR + 1.0, a0 = -0.45, a1 = 2.05, n = 7;
  const P = (a, rr = R) => [C[0] + Math.sin(a) * rr, C[1] + Math.cos(a) * rr];
  for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / (n - 1), [x, z] = P(a); g.add(M(cyl(0.07, top + 2.5, 8), pole, { at: [x, (top + 2.5) / 2, z] })); }
  for (let y = 2; y <= top + 1; y += 2) for (let i = 0; i < n - 1; i++) {
    const aa = a0 + ((a1 - a0) * i) / (n - 1), ab = a0 + ((a1 - a0) * (i + 1)) / (n - 1), [xa, za] = P(aa), [xb, zb] = P(ab);
    const L = Math.hypot(xb - xa, zb - za), m = M(cyl(0.05, L, 6), pole, { at: [(xa + xb) / 2, y, (za + zb) / 2] });
    m.rotation.set(0, -Math.atan2(zb - za, xb - xa), Math.PI / 2);
    g.add(m);
    if (y % 6 === 2 || y >= top - 1) { // a deck of planks between the drum and the ledger
      const am = (aa + ab) / 2, [xm, zm] = P(am, RR + 0.5);
      const d = M(rbox(L * 0.98, 0.06, 1.0, 0.01), plank, { at: [xm, y + 0.05, zm] });
      d.rotation.y = -Math.atan2(zb - za, xb - xa);
      g.add(d);
    }
  }
  // the hoist: a jib at the top, a rope down to a block of stone
  const [hx, hz] = P(0.8, R + 0.2);
  g.add(M(cyl(0.06, 2.6, 6), pole, { at: [hx, top + 2.6, hz], rot: [0, 0, Math.PI / 2] }));
  g.add(M(new THREE.TorusGeometry(0.2, 0.05, 6, 14), pole, { at: [hx + 1.1, top + 2.6, hz] }));
  const rp = M(cyl(0.02, 1, 5), rope, { cast: false });
  const blk = M(rbox(0.8, 0.5, 0.5, 0.05), stoneMat('#c4b69a', 7));
  g.add(rp, blk);
  g.userData.hoist = { x: hx + 1.3, z: hz, top: top + 2.5, rope: rp, block: blk };
  return g;
}
