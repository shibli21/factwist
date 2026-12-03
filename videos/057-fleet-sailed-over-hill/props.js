// 057 props: the people of 1453, the Ottoman galley (and the timber cradle it was hauled on), the city's tall ships,
// the harbour chain on its log floats, round towers, the sea wall, the city skyline, Galata, tents, the chain winch,
// and the log road. No flags or symbols of either faith: banners are plain colour fields (Ottoman red, city purple).
// Every ship is built in its own space: x along the length (stern -L/2, bow +L/2), y up with the waterline at y = 0.
// Nothing moves by itself: places drive it from t.
import * as THREE from 'three';
import { mergeGeometries as mergeRaw } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { paint, matte, mapped, brass, iron, metal, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, plankTex, rng } from '@kit/toy/parts.js';
import { hullGeometry, bandTex } from '@kit/toy/hull.js';

const TAU = Math.PI * 2;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3();

// ---- people ---------------------------------------------------------------------------------------------------
export const MEHMED = { costume: { kind: 'robe', color: '#b02a2e', sash: '#e8b13a', trim: '#f3e3b6', shirt: '#f4ead2' }, hat: 'turban', hatOpt: { color: '#f6f1e6', wrap: '#e7dfcc', knot: '#1f8a5a' }, hairColor: '#2a1c16', moustache: '#2a1c16', beard: 'goatee', beardColor: '#2a1c16', boots: '#e0b04a' };
export const CREW = [
  { costume: { kind: 'worker', shirt: '#c2643a', braces: '#3a2a22', check: '#9a4a2c' }, hat: 'turban', hatOpt: { color: '#efe6d2', knot: '#c2643a' }, hairColor: '#2a1c16', moustache: true },
  { costume: { kind: 'worker', shirt: '#3f7a8a', braces: '#2a2222', check: '#2f5a6a' }, hat: 'turban', hatOpt: { color: '#e9dcc0', knot: '#3f7a8a' }, hairColor: '#3a2a20', beard: 'goatee' },
  { costume: { kind: 'worker', shirt: '#d9a640', braces: '#5a3a22', check: '#a87a2a' }, hat: 'turban', hatOpt: { color: '#f2ead8', knot: '#b3262a' }, hairColor: '#1d1614', moustache: true },
  { costume: { kind: 'worker', shirt: '#7a8a3a', braces: '#3a2a22', check: '#5a6a2a' }, hat: 'turban', hatOpt: { color: '#e6d8b8', knot: '#7a8a3a' }, hairColor: '#4a3020' },
  { costume: { kind: 'worker', shirt: '#a8452f', braces: '#2a2222', check: '#7a2f22' }, hat: 'turban', hatOpt: { color: '#f4efe2', knot: '#2f6a8a' }, hairColor: '#2a1c16', moustache: true },
  { costume: { kind: 'worker', shirt: '#5a6a9a', braces: '#2a2222', check: '#3a4a7a' }, hat: 'turban', hatOpt: { color: '#ebe0c6', knot: '#e0b04a' }, hairColor: '#3a2a20', beard: 'goatee' },
];
export const JANISSARY = [
  { costume: { kind: 'robe', color: '#2f4f8a', sash: '#c9a23a', trim: '#e9dcc0' }, hat: 'turban', hatOpt: { color: '#f4efe4' }, hairColor: '#2a1c16', moustache: true },
  { costume: { kind: 'robe', color: '#6a2f4a', sash: '#e0b04a', trim: '#efe4cc' }, hat: 'turban', hatOpt: { color: '#efe8d8' }, hairColor: '#3a2a20', moustache: true },
  { costume: { kind: 'robe', color: '#2f6a4a', sash: '#d9a640', trim: '#efe4cc' }, hat: 'turban', hatOpt: { color: '#f2ead8' }, hairColor: '#1d1614', beard: 'goatee' },
];
// the city's men: mail under a plain surcoat (a bar on the chest, never a cross), a steel helmet
export const GUARD = { costume: { kind: 'mail', mail: '#a7abb3', surcoat: '#5e3c86', trim: '#e0b84a', emblem: 'bar', mark: '#e0b84a' }, hat: 'helmet', hatOpt: { color: '#a9b0b8' }, hairColor: '#6a4a2a', moustache: { style: 'walrus', color: '#6a4a2a' } };
export const DEFENDERS = [
  { costume: { kind: 'mail', mail: '#9aa0a8', surcoat: '#3f5a8a', trim: '#d9b25a', emblem: null }, hat: 'helmet', hatOpt: { color: '#9aa2aa' }, hairColor: '#3a2a20', moustache: true },
  { costume: { kind: 'mail', mail: '#a0a4ac', surcoat: '#7a3a5a', trim: '#e0b84a', emblem: 'bar', mark: '#e0b84a' }, hat: 'helmet', hatOpt: { color: '#b0b4ba' }, hairColor: '#5a3a22' },
  { costume: { kind: 'mail', mail: '#969ca4', surcoat: '#3f6a52', trim: '#e9dcc0', emblem: null }, hat: 'helmet', hatOpt: { color: '#a4aab2' }, hairColor: '#2a1c16', beard: 'goatee' },
  { costume: { kind: 'mail', mail: '#a4a8b0', surcoat: '#8a5a2a', trim: '#efe4cc', emblem: 'bar', mark: '#efe4cc' }, hat: 'helmet', hatOpt: { color: '#9ca2aa' }, hairColor: '#4a3020', moustache: true },
  { costume: { kind: 'mail', mail: '#9ea4ac', surcoat: '#5e3c86', trim: '#e0b84a', emblem: null }, hat: 'helmet', hatOpt: { color: '#aab0b6' }, hairColor: '#6a4a2a', moustache: { style: 'chevron', color: '#6a4a2a' } },
];

// ---- geometry helpers ------------------------------------------------------------------------------------------
export function mergeGeometries(list) {
  return mergeRaw(list.map((g0) => {
    const g = g0.index ? g0.toNonIndexed() : g0;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    return g;
  }));
}
export const placed = (geo, p, r = [0, 0, 0], s = 1) => { _e.set(...r); _q.setFromEuler(_e); _m.compose(_p.set(...p), _q, _s.setScalar(s)); return geo.applyMatrix4(_m); };
// a thin line from a to b
export function rod(a, b, r = 0.025, mat = matte('#2a2228', 0.7), seg = 5) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const m = M(cyl(r, len, seg), mat, { cast: false });
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
// a rope whose ends move: userData.set(a, b) each frame (a unit cylinder stretched between them)
const UNIT = new THREE.CylinderGeometry(1, 1, 1, 6, 1, false);
export function liveRope(r = 0.035, color = '#c8b088') {
  const m = M(UNIT, matte(color, 0.85), { cast: true });
  Object.assign(m.userData, { floats: true, noOcclude: true, noCollide: true }); // (held by the actors: not part of the set)
  const A = new THREE.Vector3(), B = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  m.userData.set = (a, b) => {
    A.set(...a); B.set(...b);
    const d = B.clone().sub(A), len = Math.max(1e-4, d.length());
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.scale.set(r, len, r);
    m.quaternion.setFromUnitVectors(Y, d.multiplyScalar(1 / len));
  };
  return m;
}

// ---- textures --------------------------------------------------------------------------------------------------
// the Theodosian look: courses of pale limestone blocks with bands of red brick
export function stoneTex(seed = 1, { base = '#cdbf9f', brick = '#a5523a', rows = 12, every = 5, repeat = [1, 1] } = {}) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    const rh = h / rows;
    for (let k = 0; k < rows; k++) {
      const isBrick = k % every === every - 1 || k % every === every - 2;
      if (isBrick) {
        const bh = rh / 3;
        for (let j = 0; j < 3; j++) for (let x = (j % 2) * 18; x < w + 36; x += 36) {
          col.set(brick).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.1, (r() - 0.5) * 0.1);
          c.fillStyle = '#' + col.getHexString(); c.fillRect(x - 36, k * rh + j * bh, 34, bh - 2);
        }
        c.fillStyle = '#d9cbb0'; for (let j = 0; j < 3; j++) c.fillRect(0, k * rh + j * bh + bh - 2, w, 2);
      } else {
        const bw = 60 + r() * 30;
        for (let x = -r() * bw; x < w; x += bw) {
          col.set(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.08, (r() - 0.5) * 0.1);
          c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 2, k * rh + 2, bw - 4, rh - 4);
          c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(x + 2, k * rh + rh - 8, bw - 4, 6);
        }
        c.fillStyle = 'rgba(70,60,50,0.4)'; c.fillRect(0, k * rh, w, 2);
      }
    }
  }, { repeat });
}
// a tent's canvas: cream with red panels and a gold scalloped valance at the top
export function tentTex(cloth = '#efe4cc', stripe = '#b3262a', trim = '#e0b04a', panels = 8) {
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = cloth; c.fillRect(0, 0, w, h);
    for (let i = 0; i < panels; i++) { c.fillStyle = stripe; c.fillRect((i + 0.35) * (w / panels), 0, (w / panels) * 0.3, h); }
    c.fillStyle = trim; c.fillRect(0, 0, w, 34);
    for (let x = 0; x < w; x += 32) { c.beginPath(); c.arc(x + 16, 34, 16, 0, Math.PI); c.fill(); }
    c.fillStyle = 'rgba(60,30,20,0.25)'; c.fillRect(0, h - 10, w, 10);
  }, { repeat: [1, 1] });
}
// roof tiles: rows of half-round terracotta
export function tileTex(seed = 1, base = '#b8603e') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < w; x += 16) {
      col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString(); c.beginPath(); c.arc(x + 8, y + 12, 7.5, Math.PI, 0); c.fill();
      c.fillStyle = 'rgba(40,20,14,0.3)'; c.fillRect(x, y + 13, 16, 2);
    }
  }, { repeat: [1, 1] });
}
// log bark: dark brown with streaks; greased: a glossy dark coat
export function barkTex(seed = 1, base = '#6a4a30') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      col.set(base).offsetHSL(0, (r() - 0.5) * 0.1, (r() - 0.5) * 0.18);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(r() * w, r() * h, 10 + r() * 40, 2 + r() * 3);
    }
  }, { repeat: [1, 1] });
}

// ---- the Ottoman galley -----------------------------------------------------------------------------------------
// A long low oared warship: a slim hull in bands, a planked deck with rowers' benches, rails on posts, oars (9 a side)
// that row or stand shipped, a pointed spur with a brass tip, a raised stern deck under a red awning, a stern lantern,
// a rudder, one mast with its long lateen yard (sail furled or set), a plain red pennant, bow lanterns and tow rings.
// userData: { L, top(x), row(t, mode) where mode 'row' | 'shipped' | 'still', bowRings: [[x,y,z], [x,y,z]], pennant }
let _sailT;
const sailTex = () => (_sailT ||= canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#f1e8d0'; c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 18) { c.fillStyle = 'rgba(160,140,105,0.28)'; c.fillRect(x, 0, 2, h); }
  c.strokeStyle = 'rgba(120,100,70,0.6)'; c.lineWidth = 6; c.strokeRect(0, 0, w, h);
}));
export function lateenSail(a, b, c2, belly = 0.8) {
  const geo = new THREE.BufferGeometry(), pos = [], uv = [], idx = [], N = 8;
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), C = new THREE.Vector3(...c2);
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) {
    const u = i / N, v = j / N, w = 1 - u - v;
    const P = A.clone().multiplyScalar(w).addScaledVector(B, u).addScaledVector(C, v);
    P.z += belly * 4 * u * w * (1 - v) + belly * 2 * v * u * w;
    pos.push(P.x, P.y, P.z); uv.push(u, v);
  }
  const id = (i, j) => { let k = 0; for (let a2 = 0; a2 < i; a2++) k += N - a2 + 1; return k + j; };
  for (let i = 0; i < N; i++) for (let j = 0; j < N - i; j++) {
    idx.push(id(i, j), id(i + 1, j), id(i, j + 1));
    if (j < N - i - 1) idx.push(id(i + 1, j), id(i + 1, j + 1), id(i, j + 1));
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = M(geo, new THREE.MeshStandardMaterial({ map: sailTex(), roughness: 0.82, side: THREE.DoubleSide }));
  m.userData.floats = true;
  return m;
}
// a flag that waves: hangs from its left edge (x = 0) and flies toward +x. userData.update(t)
export function pennant(color = '#c22a2a', { w = 1.6, h = 0.5, seed = 1, amp = 0.2, tail = true } = {}) {
  const geo = new THREE.PlaneGeometry(w, h, 10, 2);
  geo.translate(w / 2, 0, 0);
  const p0 = geo.attributes.position.array;
  if (tail) for (let i = 0; i < p0.length; i += 3) p0[i + 1] *= 1 - 0.75 * (p0[i] / w); // tapers to a point
  const base = p0.slice();
  const m = M(geo, matte(color, 0.75, { side: THREE.DoubleSide }), { cast: false });
  m.userData.floats = true;
  m.userData.update = (t) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) { const x = base[i], k = x / w; p[i + 2] = k * amp * w * Math.sin(t * 4.4 - x * 2.4 + seed); }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  };
  return m;
}

export function galley({ L = 15, hull = '#8a2c24', stripe = '#e8b13a', seed = 1, sail = 'furled', awning = '#c4302a', oars = true } = {}) {
  const g = new THREE.Group(), B = 1.55;
  const half = (u) => B * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u * 0.95 + 0.025))), 0.5);
  const top = (u) => 0.85 + 0.55 * Math.pow(Math.abs(u - 0.45) / 0.55, 2.4);
  const keel = (u) => -0.7 + 0.5 * Math.pow(Math.abs(u - 0.5) * 2, 5);
  const h = hullGeometry({ L, half, top, keel, n: 56, m: 8, fullness: 0.5, camber: 0.04 });
  const hullMesh = M(h.geo, paint('#ffffff', { map: bandTex(h.ymin, h.ymax, [[-9, '#3a2a26'], [-0.04, '#efe6d0'], [0.1, hull], [0.66, stripe], [0.8, hull]]), side: THREE.DoubleSide, roughness: 0.3 }));
  g.add(hullMesh);
  g.add(M(h.deck, mapped(plankTex('#b38a5a', 3 + seed, 12, [Math.round(L / 3), 1]), 0.7)));
  const uOf = (x) => Math.min(1, Math.max(0, (x + L / 2) / L));
  const topX = (x) => top(uOf(x)), sideZ = (x) => half(uOf(x));
  const woodM = matte('#6a4630', 0.65), darkM = paint('#3a2622', { roughness: 0.4 });
  // rowers' benches across the deck
  const benches = [];
  for (let x = -L * 0.3; x <= L * 0.32; x += 1.05) benches.push(placed(new THREE.BoxGeometry(0.22, 0.12, sideZ(x) * 1.6), [x, topX(x) + 0.3, 0]), placed(new THREE.BoxGeometry(0.14, 0.3, 0.14), [x, topX(x) + 0.15, 0]));
  g.add(M(mergeGeometries(benches), woodM));
  // the rails: posts and a capping rail each side, gold capped
  const posts = [], railPts = { 1: [], [-1]: [] };
  for (const s of [1, -1]) {
    for (let x = -L * 0.42; x <= L * 0.42; x += 0.7) {
      const y = topX(x), z = s * sideZ(x) * 0.97;
      posts.push(placed(new THREE.BoxGeometry(0.07, 0.5, 0.07), [x, y + 0.25, z]));
      railPts[s].push([x, y + 0.5, z]);
    }
    g.add(M(pipe(railPts[s], 0.05, 6, railPts[s].length * 2), paint(stripe, { roughness: 0.35 })));
  }
  g.add(M(mergeGeometries(posts), darkM));
  // oars: 9 a side, pivoting on the rail. Each is a pivot group; the loom points out along local +z (s side).
  const oarSets = [];
  if (oars) {
    const loom = cyl(0.045, 5.2, 6).rotateX(Math.PI / 2).translate(0, 0, 1.9), blade = new THREE.BoxGeometry(0.05, 0.32, 0.9).translate(0, 0, 4.2);
    const oarM = mergeGeometries([loom, blade]);
    for (const s of [1, -1]) for (let i = 0; i < 9; i++) {
      const x = -L * 0.27 + i * (L * 0.56 / 8), piv = new THREE.Group();
      piv.position.set(x, topX(x) + 0.18, s * sideZ(x) * 0.98);
      const o = M(oarM, matte('#c9a274', 0.6));
      o.scale.z = s;
      piv.add(o);
      g.add(piv);
      oarSets.push({ piv, s, i });
    }
  }
  // the spur: a pointed beak at the bow with a brass tip, and two tow rings under it
  const ub = 0.985, bowY = top(ub);
  g.add(M(new THREE.ConeGeometry(0.22, 3.0, 10).rotateZ(-Math.PI / 2), darkM, { at: [L / 2 + 1.2, bowY - 0.15, 0] }));
  g.add(M(new THREE.ConeGeometry(0.1, 0.5, 10).rotateZ(-Math.PI / 2), brass(0.2), { at: [L / 2 + 2.85, bowY - 0.15, 0] }));
  const bowRings = [];
  for (const s of [1, -1]) {
    const p = [L / 2 - 0.9, top(0.94) - 0.25, s * (sideZ(L / 2 - 0.9) + 0.03)];
    g.add(M(new THREE.TorusGeometry(0.14, 0.035, 6, 16), iron(), { at: p, rot: [0, 0, Math.PI / 2] }));
    bowRings.push(p);
  }
  // bow lanterns on short posts
  for (const s of [1, -1]) {
    const lx = L / 2 - 1.6, ly = topX(lx) + 0.55, lz = s * sideZ(lx) * 0.8;
    g.add(M(cyl(0.035, 0.5, 6), darkM, { at: [lx, ly - 0.05, lz] }), M(cyl(0.09, 0.18, 8), glow('#ffcf80', 1.6), { at: [lx, ly + 0.28, lz], cast: false }), M(new THREE.ConeGeometry(0.12, 0.12, 8), brass(0.25), { at: [lx, ly + 0.43, lz] }));
  }
  // the stern: a raised deck, an awning on arched hoops, a big lantern, the rudder
  const sx = -L / 2 + 1.3, sy = topX(sx);
  g.add(M(rbox(2.6, 0.25, sideZ(sx) * 1.9, 0.04), mapped(plankTex('#9a7048', 9, 6), 0.7), { at: [sx, sy + 0.35, 0] }));
  const aw = new THREE.CylinderGeometry(1.05, 1.05, 2.4, 20, 1, true, -Math.PI / 2, Math.PI);
  aw.rotateZ(Math.PI / 2);
  g.add(M(aw, matte(awning, 0.75, { side: THREE.DoubleSide }), { at: [sx, sy + 1.45, 0] }));
  for (const dx of [-1.15, 1.15]) g.add(M(new THREE.TorusGeometry(1.07, 0.04, 6, 20, Math.PI), brass(0.3), { at: [sx + dx, sy + 1.45, 0], rot: [0, Math.PI / 2, 0] }));
  for (const [dx, s] of [[-1.15, 1], [-1.15, -1], [1.15, 1], [1.15, -1]]) g.add(M(cyl(0.04, 0.95, 6), darkM, { at: [sx + dx, sy + 0.95, s * 1.05] }));
  g.add(M(cyl(0.05, 1.6, 6), darkM, { at: [-L / 2 - 0.1, sy + 1.2, 0] }), M(lathe([[0.16, 0], [0.2, 0.1], [0.2, 0.35], [0.14, 0.45], [0.04, 0.6], [0, 0.62]], 10), brass(0.25), { at: [-L / 2 - 0.1, sy + 2.0, 0] }), M(cyl(0.14, 0.25, 10), glow('#ffcf80', 1.8), { at: [-L / 2 - 0.1, sy + 2.16, 0], cast: false }));
  g.add(M(rbox(1.4, 1.6, 0.14, 0.04), darkM, { at: [-L / 2 - 0.2, -0.1, 0] }), M(rbox(0.12, 1.2, 0.1, 0.02), woodM, { at: [-L / 2 + 0.25, sy + 0.4, 0], rot: [0, 0, 0.6] }));
  // mast, lateen yard, sail, pennant
  const mx = L * 0.12, my = topX(mx);
  g.add(M(cyl(0.16, 8.5, 10, 0.1), matte('#c9a26a', 0.55), { at: [mx, my + 4.25, 0] }));
  for (const k of [0.25, 0.5, 0.75]) g.add(M(band(0.14, 0.1, 0.025, 10), metal('#2a2b33', 0.4), { at: [mx, my + 8.5 * k, 0] }));
  g.add(M(new THREE.SphereGeometry(0.14, 10, 8), brass(0.2), { at: [mx, my + 8.6, 0] }));
  const yA = [mx + 6.5, my + 3.2, 0.35], yB = [mx - 6.0, my + 9.6, 0.35];
  g.add(rod(yA, yB, 0.09, matte('#c9a26a', 0.55), 8));
  if (sail === 'furled') g.add(rod([yA[0] - 0.8, yA[1] + 0.45, 0.55], [yB[0] + 0.8, yB[1] - 0.45, 0.55], 0.22, matte('#efe4cc', 0.85), 10));
  else if (sail === 'set') g.add(lateenSail(yA, yB, [mx - 4.0, my + 0.9, 0.4], 0.9));
  // stays (rigging)
  g.add(rod([mx, my + 8.2, 0], [L / 2 - 0.6, top(0.96) + 0.2, 0], 0.02), rod([mx, my + 8.2, 0], [-L / 2 + 0.6, top(0.04) + 0.2, 0], 0.02));
  for (const s of [1, -1]) g.add(rod([mx, my + 7.6, 0], [mx - 0.4, my + 0.4, s * sideZ(mx) * 0.95], 0.018));
  const pen = pennant('#c4302a', { w: 1.8, h: 0.55, seed });
  pen.position.set(mx, my + 8.45, 0);
  g.add(pen);
  // a plain red banner on the stern
  const ban = pennant('#c4302a', { w: 1.1, h: 0.8, seed: seed + 3, tail: false, amp: 0.15 });
  ban.position.set(-L / 2 + 0.3, sy + 2.9, 0);
  g.add(ban, M(cyl(0.03, 1.4, 6), darkM, { at: [-L / 2 + 0.3, sy + 2.7, 0] }));
  g.userData = {
    L, top: topX, sideZ, bowRings, keel: h.ymin, hull: hullMesh, hullGeo: h.geo,
    // 'row': oars sweep together; 'shipped': raised steeply out of the water; 'still': level, blades just in the water; 'stowed': none
    row(t, mode = 'row', k = 1) {
      for (const o of oarSets) {
        let yaw = 0, dip = 0.32;
        if (mode === 'row') { const ph = t * 4.2; yaw = 0.32 * Math.sin(ph) * k; dip = 0.32 + 0.1 * Math.cos(ph) * k; }
        if (mode === 'shipped') dip = -1.3;
        o.piv.visible = mode !== 'stowed'; // (on land the oars are taken out)
        o.piv.rotation.set(o.s * dip, o.s * yaw, 0);
      }
      pen.userData.update(t);
      ban.userData.update(t);
    },
  };
  g.userData.row(0, 'still');
  return g;
}

// The timber cradle a galley was hauled on: two long runners (shod with iron straps), cross beams, chocks that hug the
// hull, tow shackles at the front. Its runners sit on the ground at y = 0; the hull's keel rests at y = CRADLE_H.
export const CRADLE_H = 0.95;
export function cradle(L = 15) {
  const g = new THREE.Group(), woodM = mapped(plankTex('#a77a48', 21, 3), 0.7), dark = matte('#5a3a26', 0.7);
  for (const s of [1, -1]) {
    g.add(M(rbox(L * 0.8, 0.42, 0.5, 0.06), woodM, { at: [0, 0.21, s * 0.85] }));
    g.add(M(new THREE.CylinderGeometry(0.21, 0.21, 0.5, 12, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), woodM, { at: [L * 0.4, 0.21, s * 0.85] }));
    for (let x = -L * 0.38; x <= L * 0.38; x += 1.4) g.add(M(rbox(0.12, 0.46, 0.54, 0.02), iron(), { at: [x, 0.21, s * 0.85] }));
  }
  for (let x = -L * 0.34; x <= L * 0.35; x += 1.7) {
    g.add(M(rbox(0.36, 0.3, 2.3, 0.04), woodM, { at: [x, 0.55, 0] }));
    for (const s of [1, -1]) g.add(M(rbox(0.3, 1.0, 0.24, 0.04), dark, { at: [x, 0.95, s * 1.12], rot: [s * 0.35, 0, 0] }));
  }
  for (const s of [1, -1]) g.add(M(new THREE.TorusGeometry(0.16, 0.045, 6, 16), iron(), { at: [L * 0.42, 0.25, s * 0.85], rot: [0, Math.PI / 2, 0] }), M(rbox(0.3, 0.12, 0.12, 0.02), iron(), { at: [L * 0.4, 0.25, s * 0.85] }));
  return g;
}

// ---- a tall ship (the city's ships and the four that got in) ---------------------------------------------------
// A round-sterned carrack: high castles at both ends, two masts with square sails, a plain banner. Waterline y = 0.
function squareSail(w0, w1, hgt, belly = 0.5) {
  const geo = new THREE.PlaneGeometry(1, 1, 8, 6), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), wv = w0 + (w1 - w0) * v;
    p.setXYZ(i, belly * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.1)), -v * hgt, (u - 0.5) * wv);
  }
  geo.computeVertexNormals();
  const m = M(geo, new THREE.MeshStandardMaterial({ map: sailTex(), roughness: 0.82, side: THREE.DoubleSide }));
  m.userData.floats = true;
  return m;
}
export function tallShip({ L = 13, hull = '#5a3a2a', stripe = '#e0b04a', banner = '#5e3c86', seed = 1, sails = true } = {}) {
  const g = new THREE.Group(), B = 2.7;
  const half = (u) => B * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u * 0.9 + 0.07))), 0.45);
  const top = (u) => 1.6 + 0.9 * Math.pow(Math.abs(u - 0.5) * 2, 2);
  const keel = (u) => -1.2 + 0.5 * Math.pow(Math.abs(u - 0.5) * 2, 4);
  const h = hullGeometry({ L, half, top, keel, n: 40, m: 8, fullness: 0.6, camber: 0.04 });
  g.add(M(h.geo, paint('#ffffff', { map: bandTex(h.ymin, h.ymax, [[-9, '#2e2624'], [-0.04, '#e9dfc8'], [0.12, hull], [1.3, stripe], [1.5, hull]]), side: THREE.DoubleSide, roughness: 0.32 })));
  g.add(M(h.deck, mapped(plankTex('#b08a5a', 7 + seed, 10, [4, 1]), 0.7)));
  const woodM = matte('#6a4630', 0.65), castleM = paint(hull, { roughness: 0.35 }), trimM = paint(stripe, { roughness: 0.35 });
  // stern castle and forecastle with gold rails
  g.add(M(rbox(3.4, 1.6, B * 1.5, 0.08), castleM, { at: [-L / 2 + 2.0, top(0.15) + 0.7, 0] }), M(rbox(3.6, 0.12, B * 1.6, 0.03), trimM, { at: [-L / 2 + 2.0, top(0.15) + 1.55, 0] }));
  g.add(M(rbox(2.4, 1.2, B * 1.2, 0.08), castleM, { at: [L / 2 - 1.8, top(0.86) + 0.5, 0] }), M(rbox(2.6, 0.12, B * 1.3, 0.03), trimM, { at: [L / 2 - 1.8, top(0.86) + 1.15, 0] }));
  for (let i = 0; i < 3; i++) g.add(M(rbox(0.06, 0.5, 0.5, 0.02), glow('#ffd9a0', 0.8), { at: [-L / 2 + 0.95, top(0.1) + 0.7, -0.8 + i * 0.8], cast: false }));
  g.add(M(cyl(0.08, 3.5, 6), woodM, { at: [L / 2 + 1.2, top(1) + 0.6, 0], rot: [0, 0, -1.1] })); // bowsprit
  const masts = [[0.5, 11], [-3.2, 8]];
  for (const [x, hh] of masts) {
    g.add(M(cyl(0.2, hh, 10, 0.12), matte('#c9a26a', 0.55), { at: [x, top(0.5) + hh / 2, 0] }));
    g.add(M(cyl(0.45, 0.5, 12, 0.6), woodM, { at: [x, top(0.5) + hh * 0.85, 0] })); // top
    g.add(rod([x, top(0.5) + hh * 0.78, -3.2], [x, top(0.5) + hh * 0.78, 3.2], 0.07, matte('#c9a26a', 0.55)));
    if (sails) { const sl = squareSail(5.8, 6.6, hh * 0.55, 0.6); sl.position.set(x + 0.1, top(0.5) + hh * 0.78, 0); g.add(sl); }
    for (const s of [1, -1]) g.add(rod([x, top(0.5) + hh * 0.84, 0], [x - 0.6, top(0.5) + 0.1, s * B * 0.95], 0.02));
  }
  const ban = pennant(banner, { w: 1.6, h: 1.0, seed, tail: false, amp: 0.14 });
  ban.position.set(-L / 2 + 0.6, top(0.1) + 3.6, 0);
  g.add(ban, M(cyl(0.035, 2.6, 6), woodM, { at: [-L / 2 + 0.6, top(0.1) + 2.6, 0] }));
  const pen = pennant(banner, { w: 1.8, h: 0.45, seed: seed + 2 });
  pen.position.set(masts[0][0], top(0.5) + masts[0][1], 0);
  g.add(pen);
  g.userData = { L, update(t) { ban.userData.update(t); pen.userData.update(t); } };
  return g;
}

// ---- the harbour chain on its log floats --------------------------------------------------------------------------
// Runs along local +x from 0 to len at the waterline: big iron links lying on round logs, each log strapped to the
// chain, the chain dipping between logs. Returns a group; userData.links is the link mesh.
export function chainBoom(len, { logLen = 3.4, gap = 0.7, link = 0.3, seed = 1 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const pitch = logLen + gap, n = Math.max(1, Math.floor(len / pitch));
  const logs = [], straps = [];
  for (let i = 0; i < n; i++) {
    const x0 = i * pitch + gap / 2 + (len - n * pitch) / 2;
    logs.push(placed(cyl(0.34 + r() * 0.04, logLen, 12).rotateZ(Math.PI / 2), [x0 + logLen / 2, 0.06, 0], [r() * 6, 0, 0]));
    for (const f of [0.18, 0.82]) straps.push(placed(band(0.37, 0.12, 0.03, 14).rotateZ(Math.PI / 2), [x0 + logLen * f, 0.06, 0]));
  }
  g.add(M(mergeGeometries(logs), mapped(barkTex(seed + 4, '#6a4a30'), 0.8), { cast: true }));
  g.add(M(mergeGeometries(straps), iron(0.45)));
  // the chain: links every `link` m, alternate ones turned 90 degrees; on a log it rides on top, between logs it sags
  const yAt = (x) => {
    const k = ((x - (len - n * pitch) / 2) % pitch + pitch) % pitch;
    const onLog = k > gap / 2 + 0.2 && k < gap / 2 + logLen - 0.2;
    if (onLog) return 0.46;
    const d = Math.min(Math.abs(k - gap / 2), Math.abs(k - (gap / 2 + logLen)), Math.abs(k - pitch - gap / 2));
    return 0.46 - 0.3 * Math.max(0, 1 - d / 0.6);
  };
  const lg = new THREE.TorusGeometry(0.16, 0.05, 6, 12);
  lg.scale(1.6, 1, 1);
  const geos = [];
  for (let x = link / 2, i = 0; x < len; x += link, i++) geos.push(placed(lg.clone(), [x, yAt(x), 0], [i % 2 ? Math.PI / 2 : 0, 0, 0]));
  const links = M(mergeGeometries(geos), iron(0.35));
  g.add(links);
  for (const c of g.children) c.userData.floats = true;
  g.userData = { links, yAt };
  return g;
}
// a short length of loose chain between two points (sagging), for the tower ends and the winch
export function chainRun(a, b, { link = 0.3, sag = 0.4 } = {}) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B), n = Math.max(2, Math.round(len / link));
  const lg = new THREE.TorusGeometry(0.16, 0.05, 6, 12);
  lg.scale(1.6, 1, 1);
  const geos = [], P = new THREE.Vector3(), Q = new THREE.Vector3(), d = B.clone().sub(A).normalize();
  const yaw = Math.atan2(-d.z, d.x), pitch = Math.asin(d.y);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    P.lerpVectors(A, B, u); P.y -= sag * 4 * u * (1 - u);
    Q.lerpVectors(A, B, u + 0.5 / n); Q.y -= sag * 4 * (u + 0.5 / n) * (1 - u - 0.5 / n);
    const dd = Q.clone().sub(P), slope = Math.atan2(dd.y, Math.hypot(dd.x, dd.z));
    geos.push(placed(lg.clone(), [P.x, P.y, P.z], [i % 2 ? Math.PI / 2 : 0, yaw, slope || pitch]));
  }
  const m = M(mergeGeometries(geos), iron(0.35));
  m.userData.floats = true;
  return m;
}

// ---- towers, walls, city ----------------------------------------------------------------------------------------
// A round stone tower with brick bands: arrow slits, a corbelled top with merlons, a door, optionally a cone roof
// (Galata's) and a plain banner. Its foot at y = 0.
export function roundTower({ r = 4, h = 14, roof = false, banner = '#5e3c86', seed = 1, roofColor = '#6a5a6a', stone = '#cdbf9f' } = {}) {
  const g = new THREE.Group();
  const tex = stoneTex(seed, { base: stone, rows: 12 }); tex.repeat.set(Math.round(r * 1.4), h / 5);
  const sm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
  g.add(M(new THREE.CylinderGeometry(r, r * 1.08, h, 32), sm, { at: [0, h / 2, 0] }));
  const tex2 = stoneTex(seed + 1, { base: stone, rows: 4, every: 9 }); tex2.repeat.set(Math.round(r * 1.6), 1);
  g.add(M(new THREE.CylinderGeometry(r * 1.12, r * 1.0, 1.0, 32), new THREE.MeshStandardMaterial({ map: tex2, roughness: 0.85 }), { at: [0, h + 0.5, 0] }));
  const merl = [], slits = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; merl.push(placed(new THREE.BoxGeometry(0.9, 1.0, 0.6), [Math.cos(a) * r * 1.07, h + 1.5, Math.sin(a) * r * 1.07], [0, -a, 0])); }
  for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + k * 0.5; slits.push(placed(new THREE.BoxGeometry(0.2, 1.0, 0.3), [Math.cos(a) * r * 1.01, h * (0.3 + k * 0.22), Math.sin(a) * r * 1.01], [0, -a, 0])); }
  g.add(M(mergeGeometries(merl), new THREE.MeshStandardMaterial({ map: tex2, roughness: 0.85 })), M(mergeGeometries(slits), matte('#1d1618', 1), { cast: false }));
  g.add(M(rbox(1.6, 2.6, 0.4, 0.1), mapped(plankTex('#6a4630', 40 + seed, 4), 0.7), { at: [0, 1.3, r * 1.02] }), M(new THREE.TorusGeometry(0.9, 0.18, 6, 16, Math.PI), new THREE.MeshStandardMaterial({ map: tex2, roughness: 0.85 }), { at: [0, 2.6, r * 1.03] }));
  if (roof) {
    g.add(M(new THREE.ConeGeometry(r * 1.05, r * 1.9, 32), paint(roofColor, { roughness: 0.4 }), { at: [0, h + 1.0 + r * 0.95, 0] }), M(new THREE.SphereGeometry(0.3, 10, 8), brass(0.2), { at: [0, h + 1.0 + r * 1.9 + 0.2, 0] }));
  }
  if (banner) {
    const pole = h + (roof ? r * 1.9 + 1.2 : 1.0);
    g.add(M(cyl(0.06, 3.2, 6), matte('#4a3a30', 0.7), { at: [0, pole + 1.6, 0] }));
    const b = pennant(banner, { w: 2.2, h: 1.3, seed, tail: false, amp: 0.12 });
    b.position.set(0, pole + 2.6, 0);
    g.add(b);
    g.userData.banner = b;
  }
  g.userData.update = (t) => g.userData.banner?.userData.update(t);
  return g;
}
// A straight crenellated wall along local x (-len/2 .. len/2): its outer face at z = +d/2, the wall walk at y = h
// (a flat top an actor can stand on), merlons on the outer edge, a low parapet on the inner edge.
export function wallRun(len, { h = 7, d = 3.2, seed = 1, stone = '#cdbf9f', inner = true } = {}) {
  const g = new THREE.Group();
  const tex = stoneTex(seed, { base: stone, rows: 12 }); tex.repeat.set(len / 7, h / 6);
  const sm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
  g.add(M(new THREE.BoxGeometry(len, h, d), sm, { at: [0, h / 2, 0] }));
  const walk = plankTex('#b9ab90', seed + 3, 4); walk.repeat.set(len / 3, 1);
  g.add(M(new THREE.PlaneGeometry(len, d - 0.1), mapped(walk, 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, h + 0.01, 0], cast: false }));
  const tex2 = stoneTex(seed + 2, { base: stone, rows: 4, every: 9 }); tex2.repeat.set(len / 6, 1);
  const sm2 = new THREE.MeshStandardMaterial({ map: tex2, roughness: 0.85 });
  const merl = [];
  for (let x = -len / 2 + 0.6; x <= len / 2 - 0.5; x += 1.6) merl.push(placed(new THREE.BoxGeometry(0.9, 1.25, 0.55), [x, h + 0.62, d / 2 - 0.28]));
  g.add(M(mergeGeometries(merl), sm2));
  g.add(M(new THREE.BoxGeometry(len, 0.42, 0.5), sm2, { at: [0, h + 0.21, d / 2 - 0.28] }));
  if (inner) g.add(M(new THREE.BoxGeometry(len, 0.5, 0.3), sm2, { at: [0, h + 0.25, -d / 2 + 0.15] }));
  g.userData = { h, d };
  return g;
}
// The city on its slope: houses with tile roofs, a few great domes on drums (no crosses), cypresses. area: [x0, z0, x1, z1]
// ground(x, z) gives the land height. Returns one group of merged meshes.
export function cityScape(area, ground, { seed = 1, n = 140, domes = [] } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const walls = ['#efe4cc', '#e6d4b0', '#f2ead8', '#d9c4a0', '#e9d0b8'].map(() => []), roofs = [];
  const [x0, z0, x1, z1] = area;
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), w = 4 + r() * 5, d = 4 + r() * 4, hh = 3.5 + r() * 5, y = ground(x, z), yaw = (r() - 0.5) * 0.3;
    walls[i % 5].push(placed(new THREE.BoxGeometry(w, hh + 2, d), [x, y + hh / 2 - 1, z], [0, yaw, 0]));
    const roof = new THREE.ConeGeometry(Math.hypot(w, d) * 0.5, 2.0, 4);
    roof.rotateY(Math.PI / 4); roof.scale(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414);
    roofs.push(placed(roof, [x, y + hh + 1.0, z], [0, yaw, 0]));
  }
  ['#efe4cc', '#e6d4b0', '#f2ead8', '#d9c4a0', '#e9d0b8'].forEach((c, k) => { if (walls[k].length) g.add(M(mergeGeometries(walls[k]), matte(c, 0.85), { cast: false })); });
  g.add(M(mergeGeometries(roofs), mapped(tileTex(seed), 0.75), { cast: false }));
  for (const [x, z, s] of domes) {
    const y = ground(x, z);
    g.add(M(new THREE.BoxGeometry(18 * s, 12 * s, 18 * s), matte('#e9dcc0', 0.8), { at: [x, y + 6 * s - 1, z], cast: false }));
    g.add(M(new THREE.CylinderGeometry(7 * s, 7 * s, 3 * s, 24), matte('#efe4cc', 0.8), { at: [x, y + 12.5 * s, z], cast: false }));
    g.add(M(new THREE.SphereGeometry(7 * s, 24, 12, 0, TAU, 0, Math.PI / 2), paint('#8a96a6', { roughness: 0.35 }), { at: [x, y + 14 * s, z], cast: false }));
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.add(M(new THREE.SphereGeometry(3.6 * s, 16, 8, 0, TAU, 0, Math.PI / 2), paint('#8a96a6', { roughness: 0.35 }), { at: [x + dx * 7 * s, y + 12 * s, z + dz * 7 * s], cast: false }));
  }
  // cypresses
  const cy = [], cone = new THREE.ConeGeometry(0.9, 7, 7);
  for (let i = 0; i < n / 3; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); cy.push(placed(cone.clone(), [x, ground(x, z) + 3.3, z], [0, 0, 0], 0.7 + r() * 0.5)); }
  g.add(M(mergeGeometries(cy), new THREE.MeshStandardMaterial({ color: '#2f5a34', roughness: 1, flatShading: true }), { cast: false }));
  return g;
}

// ---- camp -------------------------------------------------------------------------------------------------------
// A round tent: canvas walls with a door gap facing +z, a cone roof with a scalloped valance, a brass finial ball,
// guy ropes to pegs. Its foot at y = 0.
export function tent({ r = 2.2, h = 1.9, roof = 1.6, cloth = '#efe4cc', stripe = '#b3262a', trim = '#e0b04a', top = '#b3262a', seed = 1, door = 0.7 } = {}) {
  const g = new THREE.Group(), tex = tentTex(cloth, stripe, trim);
  g.add(M(new THREE.CylinderGeometry(r, r, h, 28, 1, true, door, TAU - door * 2), mapped(tex, 0.8, { side: THREE.DoubleSide }), { at: [0, h / 2, 0] })); // (theta 0 is +z: the gap is the door)
  g.add(M(new THREE.ConeGeometry(r * 1.12, roof, 28, 1, true), paint(top, { roughness: 0.5, side: THREE.DoubleSide }), { at: [0, h + roof / 2, 0] }));
  g.add(M(new THREE.CylinderGeometry(r * 1.12, r * 1.12, 0.35, 28, 1, true), mapped(tentTex(trim, trim, stripe, 1), 0.7, { side: THREE.DoubleSide }), { at: [0, h - 0.05, 0] }));
  g.add(M(cyl(0.05, h + roof + 0.4, 6), matte('#5a3a26', 0.7), { at: [0, (h + roof + 0.4) / 2, 0] }), M(new THREE.SphereGeometry(0.16, 10, 8), brass(0.2), { at: [0, h + roof + 0.45, 0] }));
  const ropeM = matte('#c8b088', 0.85);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.5, p = [Math.cos(a) * r * 1.1, h - 0.1, Math.sin(a) * r * 1.1], q = [Math.cos(a) * (r + 1.6), 0.05, Math.sin(a) * (r + 1.6)];
    g.add(rod(p, q, 0.015, ropeM), M(cyl(0.04, 0.35, 5), matte('#6a4630', 0.7), { at: [q[0], 0.12, q[2]], rot: [0, 0, 0.3] }));
  }
  return g;
}
// a brazier: an iron bowl on three legs, glowing coals (the place adds the fire)
export function brazier() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; g.add(M(cyl(0.03, 0.8, 6), iron(), { at: [Math.cos(a) * 0.22, 0.38, Math.sin(a) * 0.22], rot: [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25] })); }
  g.add(M(lathe([[0.05, 0], [0.3, 0.05], [0.38, 0.22], [0.36, 0.24], [0.28, 0.08], [0.0, 0.04]], 18), iron(0.35), { at: [0, 0.72, 0] }));
  g.add(M(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 16), glow('#ff7a2a', 2.2), { at: [0, 0.92, 0], cast: false }));
  return g;
}
export function chest(w = 0.9, seed = 1) {
  const g = G(M(rbox(w, 0.5, 0.55, 0.04), mapped(plankTex('#8a5a34', seed, 4), 0.6), { at: [0, 0.25, 0] }), M(new THREE.CylinderGeometry(0.275, 0.275, w, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), paint('#7a4a2c', { roughness: 0.5 }), { at: [0, 0.5, 0], rot: [0, 0, 0] }));
  for (const x of [-w * 0.35, 0, w * 0.35]) g.add(M(rbox(0.06, 0.52, 0.57, 0.01), brass(0.3), { at: [x, 0.26, 0] }));
  g.add(M(rbox(0.12, 0.14, 0.04, 0.01), brass(0.25), { at: [0, 0.48, 0.29] }));
  return g;
}
// a low map table with a hand-drawn chart of the harbour (no writing), cushions round it
export function mapTable() {
  const g = new THREE.Group(), wood = mapped(plankTex('#9a6a3c', 61, 5), 0.6);
  g.add(M(rbox(1.4, 0.08, 0.9, 0.02), wood, { at: [0, 0.6, 0] }));
  for (const [x, z] of [[0.6, 0.38], [-0.6, 0.38], [0.6, -0.38], [-0.6, -0.38]]) g.add(M(cyl(0.04, 0.56, 6), wood, { at: [x, 0.28, z] }));
  const chart = canvasTex(256, 160, (c, w, h) => {
    c.fillStyle = '#efe2c0'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#7fb3c8'; c.fillRect(0, 60, w, 40); c.fillRect(200, 0, 56, h);
    c.strokeStyle = '#3a2a22'; c.lineWidth = 4; c.beginPath(); c.moveTo(200, 62); c.lineTo(200, 98); c.stroke();
    c.fillStyle = '#9a6a3c'; for (const x of [40, 80, 120, 160]) { c.beginPath(); c.arc(x, 130, 9, 0, TAU); c.fill(); }
    c.strokeStyle = '#b3262a'; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(230, 20); c.quadraticCurveTo(120, 10, 110, 70); c.stroke();
  });
  g.add(M(new THREE.PlaneGeometry(1.2, 0.75), mapped(chart, 0.9), { rot: [-Math.PI / 2, 0, 0.05], at: [0, 0.645, 0], cast: false }));
  return g;
}
export function cannonballs(n = 7, seed = 1) {
  const g = new THREE.Group(), m = matte('#8a8478', 0.8);
  const pts = [[0, 0], [0.62, 0], [0.31, 0.54], [-0.31, 0.54], [-0.62, 0], [0.31, -0.54], [-0.31, -0.54]];
  pts.slice(0, n).forEach(([x, z]) => g.add(M(new THREE.SphereGeometry(0.31, 14, 10), m, { at: [x, 0.31, z] })));
  g.add(M(new THREE.SphereGeometry(0.31, 14, 10), m, { at: [0.15, 0.8, 0.2] }));
  return g;
}
// a cart with two big wheels
export function cart(seed = 1) {
  const g = new THREE.Group(), wood = mapped(plankTex('#9a7048', seed, 5), 0.7);
  g.add(M(rbox(2.2, 0.12, 1.2, 0.03), wood, { at: [0, 0.75, 0] }), M(rbox(2.2, 0.4, 0.06, 0.02), wood, { at: [0, 0.98, 0.58] }), M(rbox(2.2, 0.4, 0.06, 0.02), wood, { at: [0, 0.98, -0.58] }));
  for (const s of [1, -1]) {
    g.add(M(new THREE.TorusGeometry(0.62, 0.07, 8, 20), paint('#5a3a26'), { at: [0, 0.62, s * 0.7] }));
    for (let i = 0; i < 6; i++) g.add(M(rbox(0.05, 1.2, 0.05, 0.01), paint('#5a3a26'), { at: [0, 0.62, s * 0.7], rot: [0, 0, (i / 6) * Math.PI] }));
  }
  g.add(M(rbox(2.0, 0.07, 0.07, 0.02), paint('#5a3a26'), { at: [2.0, 0.7, 0.35] }), M(rbox(2.0, 0.07, 0.07, 0.02), paint('#5a3a26'), { at: [2.0, 0.7, -0.35] }));
  return g;
}

// ---- the chain winch at the city tower ---------------------------------------------------------------------------
// A timber frame with a big drum (chain wound on it), cranks at both ends, a ratchet wheel and its pawl, set on a stone
// block. The drum's axis runs along local x; the chain leaves the drum toward +z. Its foot at y = 0.
export function winch() {
  const g = new THREE.Group(), wood = mapped(plankTex('#8a5a34', 71, 4), 0.65), dark = matte('#4a3226', 0.7);
  g.add(M(rbox(3.6, 0.5, 2.0, 0.06), new THREE.MeshStandardMaterial({ map: stoneTex(9, { rows: 3, every: 9 }), roughness: 0.85 }), { at: [0, 0.25, 0] }));
  for (const s of [1, -1]) {
    g.add(M(rbox(0.3, 1.7, 0.3, 0.04), wood, { at: [s * 1.45, 1.3, -0.5], rot: [0.25, 0, 0] }), M(rbox(0.3, 1.7, 0.3, 0.04), wood, { at: [s * 1.45, 1.3, 0.5], rot: [-0.25, 0, 0] }));
    g.add(M(cyl(0.2, 0.36, 12).rotateZ(Math.PI / 2), brass(0.3), { at: [s * 1.45, 1.95, 0] }));
  }
  const drum = new THREE.Group();
  drum.position.set(0, 1.95, 0);
  drum.add(M(cyl(0.45, 2.5, 20).rotateZ(Math.PI / 2), wood));
  for (const x of [-1.2, 1.2]) drum.add(M(cyl(0.62, 0.1, 20).rotateZ(Math.PI / 2), dark, { at: [x, 0, 0] }));
  const lg = new THREE.TorusGeometry(0.13, 0.04, 6, 10); lg.scale(1.5, 1, 1);
  const wound = [];
  for (let k = 0; k < 7; k++) for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; wound.push(placed(lg.clone(), [-1.0 + k * 0.32 + (i / 12) * 0.32, Math.sin(a) * 0.52, Math.cos(a) * 0.52], [a, Math.PI / 2, i % 2 ? Math.PI / 2 : 0])); }
  drum.add(M(mergeGeometries(wound), iron(0.35)));
  // ratchet wheel with teeth and a pawl
  const wheel = new THREE.Group();
  wheel.position.set(1.75, 0, 0);
  wheel.add(M(cyl(0.6, 0.12, 24).rotateZ(Math.PI / 2), iron(0.4)));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; wheel.add(M(new THREE.BoxGeometry(0.12, 0.16, 0.12), iron(0.4), { at: [0, Math.sin(a) * 0.66, Math.cos(a) * 0.66], rot: [-a, 0, 0] })); }
  drum.add(wheel);
  // cranks
  for (const s of [1, -1]) {
    const c = new THREE.Group();
    c.position.set(s * 1.9, 0, 0);
    c.add(M(rbox(0.1, 0.9, 0.12, 0.02), iron(0.4), { at: [0, 0.4, 0] }), M(cyl(0.05, 0.5, 8).rotateZ(Math.PI / 2), wood, { at: [s * 0.25, 0.82, 0] }));
    drum.add(c);
  }
  g.add(drum);
  g.add(M(rbox(0.12, 0.7, 0.12, 0.02), iron(0.4), { at: [1.75, 2.45, -0.45], rot: [0.6, 0, 0] }));
  g.userData = { drum, out: [0, 1.95 - 0.5, 0.6] };
  return g;
}
// a heavy anchor ring set in a stone block
export function anchorRing() {
  return G(M(rbox(0.8, 0.6, 0.8, 0.06), new THREE.MeshStandardMaterial({ map: stoneTex(14, { rows: 2, every: 9 }), roughness: 0.85 }), { at: [0, 0.3, 0] }), M(new THREE.TorusGeometry(0.32, 0.07, 8, 20), iron(0.35), { at: [0, 0.75, 0] }), M(rbox(0.2, 0.2, 0.2, 0.02), iron(0.4), { at: [0, 0.62, 0] }));
}

// ---- the hill: the log road and its dressing ------------------------------------------------------------------------
// logs laid across a road that runs along local z from z0 to z1 at x = 0, following ground(x, z); greased (glossy)
export function logRoad(z0, z1, ground, { w = 4.6, step = 1.25, seed = 1, greased = true } = {}) {
  const r = rng(seed), geos = [];
  const dir = Math.sign(z1 - z0);
  for (let z = z0; dir * (z1 - z) > 0; z += dir * step) {
    const zz = z + (r() - 0.5) * 0.15, y = ground(0, zz), yN = ground(0, zz + 0.3), yP = ground(0, zz - 0.3);
    const slope = Math.atan2(yN - yP, 0.6), rr = 0.17 + r() * 0.03;
    geos.push(placed(cyl(rr, w + r() * 0.4, 10).rotateZ(Math.PI / 2), [(r() - 0.5) * 0.2, y + rr - 0.04, zz], [slope, (r() - 0.5) * 0.06, 0]));
  }
  const mat = greased ? new THREE.MeshPhysicalMaterial({ map: barkTex(seed + 2, '#5a3a24'), roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05 }) : mapped(barkTex(seed + 2, '#6a4a30'), 0.85);
  const m = M(mergeGeometries(geos), mat, { cast: true });
  return m;
}
export function bucket(full = '#2a1c14') {
  return G(M(lathe([[0.2, 0], [0.24, 0.42], [0.25, 0.44], [0.23, 0.44], [0.19, 0.03], [0, 0.03]], 18), mapped(plankTex('#9a6a3c', 77, 8), 0.6)),
    M(band(0.215, 0.04, 0.012, 18), iron(), { at: [0, 0.1, 0] }), M(band(0.24, 0.04, 0.012, 18), iron(), { at: [0, 0.36, 0] }),
    M(new THREE.CircleGeometry(0.23, 18), new THREE.MeshPhysicalMaterial({ color: full, roughness: 0.1, clearcoat: 1 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.38, 0], cast: false }),
    M(new THREE.TorusGeometry(0.24, 0.015, 4, 16, Math.PI), iron(), { at: [0, 0.44, 0] }));
}
export function logPile(n = 6, seed = 1, len = 4.4) {
  const g = new THREE.Group(), r = rng(seed), mat = mapped(barkTex(seed, '#7a5a3a'), 0.85), end = matte('#d9b98a', 0.7);
  const rows = [[3, 0], [2, 1], [1, 2]];
  let k = 0;
  for (const [cnt, row] of rows) for (let i = 0; i < cnt && k < n; i++, k++) {
    const z = (i - (cnt - 1) / 2) * 0.4, y = 0.19 + row * 0.33;
    g.add(M(cyl(0.19, len + r() * 0.3, 10).rotateZ(Math.PI / 2), mat, { at: [0, y, z] }));
    for (const s of [1, -1]) g.add(M(new THREE.CircleGeometry(0.17, 10), end, { at: [s * (len / 2 + 0.17), y, z], rot: [0, s * Math.PI / 2, 0], cast: false }));
  }
  return g;
}
export function rock(s = 1, seed = 1, color = '#8a8478') {
  const geo = new THREE.DodecahedronGeometry(s, 0), r = rng(seed), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (0.8 + r() * 0.4), p.getY(i) * (0.55 + r() * 0.2), p.getZ(i) * (0.8 + r() * 0.4));
  geo.computeVertexNormals();
  return M(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true }));
}
export function bush(s = 1, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), greens = ['#5a7a3a', '#6a8a44', '#4f6e34'];
  for (let i = 0; i < 4; i++) g.add(M(new THREE.IcosahedronGeometry(s * (0.5 + r() * 0.3), 1), new THREE.MeshStandardMaterial({ color: greens[i % 3], roughness: 1, flatShading: true }), { at: [(r() - 0.5) * s, s * 0.4, (r() - 0.5) * s] }));
  return g;
}
// a stone pine: a straight trunk with a flat umbrella crown (the hills over the Bosphorus)
export function pine(hgt = 8, seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  g.add(M(cyl(0.2, hgt * 0.8, 7, 0.12), matte('#6b5140', 0.95), { at: [0, hgt * 0.4, 0], rot: [(r() - 0.5) * 0.1, 0, (r() - 0.5) * 0.1] }));
  for (let i = 0; i < 5; i++) g.add(M(new THREE.IcosahedronGeometry(hgt * 0.17, 1), new THREE.MeshStandardMaterial({ color: ['#3f6a34', '#4c7a3a', '#5a8a44'][i % 3], roughness: 1, flatShading: true }), { at: [(r() - 0.5) * hgt * 0.4, hgt * (0.82 + r() * 0.08), (r() - 0.5) * hgt * 0.4], scale: [1.3, 0.55, 1.3] }));
  return g;
}

// ---- glowing route lines for the reveal ---------------------------------------------------------------------------
// A tube through points that grows along its length: userData.grow(k) with k 0..1 (drawRange). Unlit and bright.
export function routeLine(points, { r = 0.6, color = '#ff4a3a', gain = 2.4 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.2);
  const segs = points.length * 24, geo = new THREE.TubeGeometry(curve, segs, r, 8, false);
  const m = M(geo, glow(color, gain), { cast: false, receive: false });
  m.userData.floats = true;
  const total = geo.index.count;
  m.userData.grow = (k) => { const n = Math.floor(Math.max(0, Math.min(1, k)) * segs) * 8 * 6; geo.setDrawRange(0, Math.min(total, n)); m.visible = n > 0; };
  m.userData.curve = curve;
  return m;
}
// an arrowhead cone pointing along `dir` at `p`
export function arrowHead(p, dir, { r = 1.6, len = 3.2, color = '#ff4a3a', gain = 2.4 } = {}) {
  const m = M(new THREE.ConeGeometry(r, len, 16), glow(color, gain), { cast: false, receive: false });
  m.position.set(...p);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize());
  m.userData.floats = true;
  return m;
}
// a glowing X (two crossed bars) standing upright, facing +z
export function crossMark(s = 4, color = '#ff4a3a') {
  const g = G(M(new THREE.BoxGeometry(s, s * 0.22, s * 0.22), glow(color, 2.6), { rot: [0, 0, Math.PI / 4], cast: false }), M(new THREE.BoxGeometry(s, s * 0.22, s * 0.22), glow(color, 2.6), { rot: [0, 0, -Math.PI / 4], cast: false }));
  g.traverse((o) => { o.userData.floats = true; });
  return g;
}

// ---- land -------------------------------------------------------------------------------------------------------
// A heightfield over area [x0, z0, x1, z1] with n x n cells: h(x, z) gives the height, col(x, z, y, slope) a colour.
// A fine grass texture is laid over the vertex colours.
export function terrain(area, h, { n = 160, col, tex = null, seed = 1 } = {}) {
  const [x0, z0, x1, z1] = area, w = x1 - x0, d = z1 - z0;
  const geo = new THREE.PlaneGeometry(w, d, n, n);
  geo.rotateX(-Math.PI / 2);
  geo.translate(x0 + w / 2, 0, z0 + d / 2);
  const p = geo.attributes.position, colors = new Float32Array(p.count * 3), c = new THREE.Color(), r = rng(seed);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = h(x, z);
    p.setY(i, y);
    const sl = Math.hypot(h(x + 0.5, z) - h(x - 0.5, z), h(x, z + 0.5) - h(x, z - 0.5));
    c.set(col ? col(x, z, y, sl) : '#7a9a4e').offsetHSL(0, 0, (r() - 0.5) * 0.04);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const map = tex || (() => { const t = canvasTex(256, 256, (cx, W, H) => { cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, W, H); const rr = rng(seed + 9); for (let i = 0; i < 2600; i++) { const k = 200 + rr() * 55; cx.fillStyle = `rgb(${k},${k},${k})`; cx.fillRect(rr() * W, rr() * H, 2 + rr() * 3, 4 + rr() * 6); } }, { repeat: [w / 6, d / 6] }); return t; })();
  const m = M(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map, roughness: 0.95 }), { cast: false });
  // the height of the mesh itself (its two triangles per cell), so feet stand on what is drawn, not on h()
  const sw = w / n, sd = d / n, hs = new Float32Array((n + 1) * (n + 1));
  for (let iz = 0; iz <= n; iz++) for (let ix = 0; ix <= n; ix++) hs[iz * (n + 1) + ix] = h(x0 + ix * sw, z0 + iz * sd);
  m.userData.groundAt = (x, z) => {
    const fx = Math.min(n - 1e-6, Math.max(0, (x - x0) / sw)), fz = Math.min(n - 1e-6, Math.max(0, (z - z0) / sd));
    const ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz, H = (i, k) => hs[k * (n + 1) + i];
    const a = H(ix, iz), b = H(ix, iz + 1), c = H(ix + 1, iz + 1), dd = H(ix + 1, iz);
    return u + v <= 1 ? a + (dd - a) * u + (b - a) * v : c + (b - c) * (1 - u) + (dd - c) * (1 - v);
  };
  return m;
}
export const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
// a land colour by height and slope: wet sand at the shore, dry grass, green, a little ochre on the steep
export const landColor = (x, z, y, sl) => (y < 0.4 ? '#b9a27a' : y < 1.2 ? '#c9b48a' : sl > 0.55 ? '#9a8a5a' : (Math.sin(x * 0.07) + Math.cos(z * 0.09) > 0.6 ? '#6f8f46' : '#7d9a4e'));
