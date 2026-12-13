// 051 props: HMS Speedy (a 14-gun brig-sloop: low, black and ochre, two masts with square sails), El Gamo (a tall
// 32-gun xebec-frigate: black and yellow, red port lids, three raked masts with lateen sails, a long beak), their
// carriage guns, sails that can be shot through, flags that wave, and the people of 1801.
// Every ship is built in its own space: x along the length (stern -L/2, bow +L/2), y up with the waterline at y = 0,
// z across. Nothing moves by itself: places drive it from t.
import * as THREE from 'three';
import { mergeGeometries as mergeRaw } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
// merge any geometries: all made non-indexed, with only position, normal and uv
export function mergeGeometries(list) {
  return mergeRaw(list.map((g0) => {
    const g = g0.index ? g0.toNonIndexed() : g0;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    return g;
  }));
}
import { paint, matte, mapped, brass, metal, glow, canvasTex, charMat, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, plankTex, rng } from '@kit/toy/parts.js';
import { hullGeometry, bandTex } from '@kit/toy/hull.js';

const TAU = Math.PI * 2;
export const SPAR = '#c9a26a', TAR = '#2a2228', CANVAS = '#f1e8d0';
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3();

// a thin line from a to b (rigging)
export function rod(a, b, r = 0.025, mat = matte(TAR, 0.7), seg = 5) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const m = M(cyl(r, len, seg), mat, { cast: false });
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
// many rods merged into one mesh (shrouds, ratlines)
function rods(list, r = 0.022, mat = matte(TAR, 0.7)) {
  const geos = list.map(([a, b]) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    const geo = cyl(r, len, 4);
    _q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    _m.compose(_p.copy(A).add(B).multiplyScalar(0.5), _q, _s);
    return geo.applyMatrix4(_m);
  });
  return M(mergeGeometries(geos), mat, { cast: false });
}
// geometry placed by [x, y, z] and euler [rx, ry, rz]
const placed = (geo, p, r = [0, 0, 0]) => { _e.set(...r); _q.setFromEuler(_e); _m.compose(_p.set(...p), _q, _s); return geo.applyMatrix4(_m); };

// ---- canvas, sails ---------------------------------------------------------------------------------------------
let _sailT;
const sailTex = () => (_sailT ||= canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = CANVAS; c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 18) { c.fillStyle = 'rgba(160,140,105,0.28)'; c.fillRect(x, 0, 2, h); }
  c.fillStyle = 'rgba(150,130,95,0.35)'; c.fillRect(0, 34, w, 3);
  for (let x = 9; x < w; x += 18) { c.fillStyle = 'rgba(90,70,50,0.5)'; c.fillRect(x, 30, 2, 10); }
  c.strokeStyle = 'rgba(120,100,70,0.6)'; c.lineWidth = 6; c.strokeRect(0, 0, w, h);
}));
// shot holes: ragged black patches on white, read as alpha
let _holeT;
const holeTex = () => (_holeT ||= canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
  const r = rng(17);
  c.fillStyle = '#000';
  for (const [x, y, s] of [[70, 90, 22], [170, 120, 28], [120, 190, 18], [205, 60, 14], [40, 170, 16], [150, 40, 12]]) {
    c.beginPath();
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, k = s * (0.6 + 0.6 * r()); c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k * 1.2); }
    c.closePath(); c.fill();
    c.fillRect(x - 2, y + s * 0.6, 4, s * 1.4); // a tear running down
  }
}, { srgb: false }));
// A square sail hanging from its yard (at y = 0) down to -h, top width w0, foot width w1, bellying toward +x.
// userData.torn(k): k = 0 whole, 1 shot through.
export function squareSail(w0, w1, h, belly = 0.6) {
  const geo = new THREE.PlaneGeometry(1, 1, 10, 8);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i); // u across 0..1, v down 0..1
    const wv = w0 + (w1 - w0) * v;
    p.setXYZ(i, belly * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.1)), -v * h, (u - 0.5) * wv);
  }
  geo.computeVertexNormals();
  const whole = new THREE.MeshStandardMaterial({ map: sailTex(), roughness: 0.82, side: THREE.DoubleSide });
  const torn = new THREE.MeshStandardMaterial({ map: sailTex(), roughness: 0.82, side: THREE.DoubleSide, alphaMap: holeTex(), alphaTest: 0.5 });
  const m = M(geo, whole);
  m.userData.floats = true;
  m.userData.torn = (k) => { m.material = k ? torn : whole; };
  return m;
}
// A lateen sail: a triangle under a slanted yard. The yard runs from a (low, forward) to b (high, aft); the clew is c.
export function lateenSail(a, b, c, belly = 0.8) {
  const geo = new THREE.BufferGeometry(), pos = [], uv = [], idx = [], N = 8;
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), C = new THREE.Vector3(...c);
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) {
    const u = i / N, v = j / N, w = 1 - u - v;
    const P = A.clone().multiplyScalar(w).addScaledVector(B, u).addScaledVector(C, v);
    P.z += belly * 4 * u * w * (1 - v) + belly * 2 * v * u * w; // bulge sideways (+z)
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

// ---- flags that wave (pure functions of t) ---------------------------------------------------------------------
// The cloth hangs from its left edge (x = 0) and flies toward +x. userData.update(t, wind).
export function cloth(tex, { w = 2.2, h = 1.4, seed = 1, amp = 0.18 } = {}) {
  const geo = new THREE.PlaneGeometry(w, h, 10, 4);
  geo.translate(w / 2, 0, 0);
  const base = geo.attributes.position.array.slice();
  const m = M(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }), { cast: false });
  m.userData.floats = true;
  m.userData.update = (t, wind = 1) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = base[i], y = base[i + 1], k = x / w;
      p[i + 2] = k * amp * w * wind * Math.sin(t * 4.2 - x * 2.1 + seed) + k * 0.04 * Math.sin(t * 6.9 + y * 3 + seed);
      p[i + 1] = y - k * k * 0.1 * h * (1.2 - wind);
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  };
  return m;
}
// the American flag, plain: fifteen stripes and a canton of stars (no text)
export const usFlagTex = () => canvasTex(256, 144, (c, w, h) => {
  for (let i = 0; i < 15; i++) { c.fillStyle = i % 2 ? '#f4f0e6' : '#c8202e'; c.fillRect(0, (i * h) / 15, w, h / 15 + 1); }
  c.fillStyle = '#1f3a7a'; c.fillRect(0, 0, w * 0.42, (h * 8) / 15);
  c.fillStyle = '#f4f0e6';
  for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(10 + k * 16.5 + (r % 2) * 4, 9 + r * 14.5, 3.4, 0, TAU); c.fill(); }
});
// the Spanish naval ensign of the time, plain: red, a double gold band, red (no crest)
export const spainFlagTex = () => canvasTex(256, 160, (c, w, h) => {
  c.fillStyle = '#c21f2a'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#f2c230'; c.fillRect(0, h * 0.25, w, h * 0.5);
});
// the British red ensign, plain: a red field with the union in the corner
export const redEnsignTex = () => canvasTex(256, 128, (c, w, h) => {
  c.fillStyle = '#c21f2a'; c.fillRect(0, 0, w, h);
  const cw = w * 0.5, ch = h * 0.5;
  c.save(); c.beginPath(); c.rect(0, 0, cw, ch); c.clip();
  c.fillStyle = '#1f3a7a'; c.fillRect(0, 0, cw, ch);
  c.strokeStyle = '#f4f0e6'; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 0); c.lineTo(cw, ch); c.moveTo(cw, 0); c.lineTo(0, ch); c.stroke();
  c.strokeStyle = '#c21f2a'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#f4f0e6'; c.fillRect(cw / 2 - 11, 0, 22, ch); c.fillRect(0, ch / 2 - 11, cw, 22);
  c.fillStyle = '#c21f2a'; c.fillRect(cw / 2 - 6, 0, 12, ch); c.fillRect(0, ch / 2 - 6, cw, 12);
  c.restore();
});

// ---- the carriage gun (a smoothbore on a wooden truck carriage). The barrel points +x. ------------------------
// userData.barrel (a group to tilt round z: + raises the muzzle), userData.muzzle (its local tip), s = scale.
// block: a wooden block under the front trucks, so the whole gun tilts up (Speedy's trick).
const _gunCache = new Map();
function gunParts(len) {
  if (_gunCache.has(len)) return _gunCache.get(len);
  const wood = [], ironG = [];
  for (const s of [1, -1]) wood.push(placed(rbox(1.3, 0.5, 0.1, 0.03), [0, 0.4, s * 0.3]));
  wood.push(placed(rbox(1.1, 0.1, 0.62, 0.03), [0, 0.18, 0]));
  for (const x of [-0.48, 0.48]) for (const s of [1, -1]) wood.push(placed(cyl(0.16, 0.1, 14), [x, 0.16, s * 0.4], [Math.PI / 2, 0, 0]));
  wood.push(placed(rbox(0.22, 0.14, 0.5, 0.02), [-0.3, 0.6, 0])); // the quoin bed
  ironG.push(placed(lathe([[0, -0.15], [0.24, -0.1], [0.25, 0.28], [0.2, 0.85], [0.15, len - 0.1], [0.18, len - 0.05], [0.18, len], [0.1, len]], 22), [0, 0, 0], [0, 0, -Math.PI / 2]));
  ironG.push(placed(new THREE.SphereGeometry(0.09, 10, 8), [-0.2, 0, 0]), placed(cyl(0.055, 0.72, 8), [0.3, 0, 0], [Math.PI / 2, 0, 0]));
  for (const k of [0.3, 0.85]) ironG.push(placed(band(0.24 - k * 0.05, 0.05, 0.015, 20), [k, 0, 0], [0, 0, -Math.PI / 2]));
  const out = { wood: mergeGeometries(wood), iron: mergeGeometries(ironG) };
  _gunCache.set(len, out);
  return out;
}
export function carriageGun({ len = 2.0, s = 1, wood = '#7a4a2c', block = false } = {}) {
  const g = new THREE.Group(), inner = new THREE.Group(), parts = gunParts(len);
  g.add(inner);
  inner.add(M(parts.wood, matte(wood, 0.72)));
  const barrel = new THREE.Group();
  barrel.add(M(parts.iron, metal('#2a2b33', 0.32)));
  barrel.position.set(-0.1, 0.7, 0);
  inner.add(barrel);
  // breeching ropes to the side
  for (const z of [0.36, -0.36]) inner.add(rod([-0.45, 0.62, z], [0.2, 0.68, z * 1.9], 0.02, matte('#c8b088', 0.85)));
  if (block) {
    const blk = M(rbox(0.32, 0.22, 0.95, 0.03), matte('#9a6a3c', 0.7), { at: [0.48, 0.11, 0] });
    g.add(blk);
    inner.position.set(0, 0.2, 0);
    inner.rotation.z = 0.2; // the front trucks sit on the block, so the muzzle points up
  }
  g.scale.setScalar(s);
  g.userData = { barrel, inner, muzzle: [len - 0.1, 0.7, 0], elev: (a) => { barrel.rotation.z = a; } };
  return g;
}
// a round shot (4-pound ball: 8 cm across)
export function shot(r = 0.05, inked = false) {
  const m = M(new THREE.SphereGeometry(r, 16, 12), metal('#24252c', 0.38));
  if (inked) ink(m, 0.012);
  return m;
}

// ---- a hull with bulwarks and gun ports ------------------------------------------------------------------------
// L, B, half(u), top(u), keel(u): as hull.js. bands: the hull paint by height. BH: bulwark height, sill / ptop: the
// port opening (above the deck edge), ports: x of each port (both sides), outer / inner / cap: bulwark colours.
function hullShip({ L, B, half, top, keel, bands, BH, sill, ptop, ports, portW = 0.62, outer, outerHi, inner, cap, deckBase, seed = 1, camber = 0.02, lidColor = null }) {
  const g = new THREE.Group();
  const h = hullGeometry({ L, half, top, keel, n: 72, m: 10, fullness: 0.45, camber });
  g.add(M(h.geo, paint('#ffffff', { map: bandTex(h.ymin, h.ymax, bands), side: THREE.DoubleSide, roughness: 0.3 })));
  const deckM = mapped(plankTex(deckBase, 3 + seed, 10, [Math.round(L / 3), 1]), 0.68);
  const deckMesh = M(h.deck, deckM);
  g.add(deckMesh);
  const uOf = (x) => Math.min(1, Math.max(0, (x + L / 2) / L));
  const deckAt = (x, z = 0) => { const u = uOf(x), hb = Math.max(0.01, half(u)); return top(u) + camber * hb * Math.max(0, 1 - Math.abs(z) / hb) + 0.01; };
  // bulwarks: short boxes along the deck edge, three bands of height (below the ports, between them, above them)
  const outG = { lo: [], hi: [] }, inG = [], capPts = { 1: [], [-1]: [] };
  const inPort = (x) => ports.some((px) => Math.abs(x - px) < portW / 2);
  for (const s of [1, -1]) {
    const xs = [];
    for (let u = 0.035; u <= 0.965; u += 0.012) xs.push(-L / 2 + u * L);
    for (const px of ports) xs.push(px - portW / 2, px + portW / 2);
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) {
      const xa = xs[i], xb = xs[i + 1];
      if (xb - xa < 0.01) continue;
      const ua = uOf(xa), ub = uOf(xb), za = s * half(ua), zb = s * half(ub), ya = top(ua), yb = top(ub);
      const dx = xb - xa, dz = zb - za, len = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx), pitch = Math.atan2(yb - ya, len);
      const xm = (xa + xb) / 2, zm = (za + zb) / 2, ym = (ya + yb) / 2;
      const nz = s * Math.cos(yaw) * 0.032, nx = s * Math.sin(yaw) * 0.032; // outward offset
      const layers = [[-0.06, sill, 'lo'], [sill, ptop, 'mid'], [ptop, BH, 'hi']];
      for (const [y0, y1, k] of layers) {
        if (k === 'mid' && inPort(xm)) continue;
        const hh = y1 - y0, yc = ym + (y0 + y1) / 2;
        outG[k === 'hi' ? 'hi' : 'lo'].push(placed(new THREE.BoxGeometry(len + 0.012, hh, 0.064), [xm + nx, yc, zm + nz], [0, yaw, pitch]));
        inG.push(placed(new THREE.BoxGeometry(len + 0.012, hh, 0.064), [xm - nx, yc, zm - nz], [0, yaw, pitch]));
      }
      capPts[s].push([xa, ya + BH + 0.04, za]);
      if (i === xs.length - 2) capPts[s].push([xb, yb + BH + 0.04, zb]);
    }
  }
  g.add(M(mergeGeometries(outG.lo), paint(outer, { roughness: 0.32 })), M(mergeGeometries(outG.hi), paint(outerHi, { roughness: 0.32 })), M(mergeGeometries(inG), matte(inner, 0.6)));
  for (const s of [1, -1]) g.add(M(pipe(capPts[s], 0.075, 6, capPts[s].length * 2), paint(cap, { roughness: 0.4 })));
  // port sills and lids
  const sills = [], lids = [];
  for (const s of [1, -1]) for (const px of ports) {
    const u = uOf(px), z = s * half(u), y = top(u);
    sills.push(placed(new THREE.BoxGeometry(portW + 0.04, 0.05, 0.2), [px, y + sill, z]));
    if (lidColor) lids.push(placed(new THREE.BoxGeometry(portW + 0.06, ptop - sill + 0.06, 0.06), [px, y + ptop + (ptop - sill) * 0.45, z + s * 0.32], [s * -1.05, 0, 0]));
  }
  g.add(M(mergeGeometries(sills), matte(cap, 0.6)));
  if (lidColor) g.add(M(mergeGeometries(lids), paint(lidColor, { roughness: 0.35 })));
  return { g, half, top, uOf, deckAt, sideZ: (x) => half(uOf(x)), BH, deckMesh };
}

// rigging helpers
function mastAt(g, x, y0, hgt, r0 = 0.24, rake = 0) {
  const m = new THREE.Group();
  m.position.set(x, y0, 0);
  m.rotation.z = -rake;
  m.add(M(cyl(r0, hgt, 12, r0 * 0.45), matte(SPAR, 0.55), { at: [0, hgt / 2, 0] }));
  m.add(M(band(r0 * 0.9, 0.12, 0.03, 12), metal('#2a2b33', 0.4), { at: [0, hgt * 0.3, 0] }), M(band(r0 * 0.8, 0.12, 0.03, 12), metal('#2a2b33', 0.4), { at: [0, hgt * 0.5, 0] }));
  m.add(M(new THREE.SphereGeometry(r0 * 0.6, 10, 8), brass(0.2), { at: [0, hgt + 0.08, 0] }));
  g.add(m);
  return m;
}
// a fife rail round a mast foot with belaying pins and coils
function fifeRail(x, y, w = 1.6) {
  const fr = new THREE.Group(), woodM = matte('#6a4630', 0.7);
  for (const s of [1, -1]) {
    fr.add(M(rbox(0.12, 0.7, 0.12, 0.02), woodM, { at: [0.4, 0.35, s * w / 2] }), M(rbox(0.12, 0.7, 0.12, 0.02), woodM, { at: [-0.4, 0.35, s * w / 2] }));
    fr.add(M(rbox(1.0, 0.08, 0.16, 0.02), woodM, { at: [0, 0.7, s * w / 2] }));
    for (let i = 0; i < 4; i++) fr.add(M(cyl(0.022, 0.26, 6), brass(0.3), { at: [-0.36 + i * 0.24, 0.76, s * w / 2] }));
    for (let i = 0; i < 2; i++) fr.add(M(new THREE.TorusGeometry(0.16, 0.035, 6, 16), matte('#c8b088', 0.85), { at: [-0.2 + i * 0.4, 0.5, s * (w / 2 + 0.07)], rot: [0, 0, 0] }));
  }
  return at(fr, x, y, 0);
}
export function ropeCoil(r = 0.3) {
  const c = new THREE.Group();
  for (let i = 0; i < 4; i++) c.add(M(new THREE.TorusGeometry(r - i * 0.045, 0.035, 6, 20), matte('#c8b088', 0.85), { at: [0, 0.035 + i * 0.055, 0], rot: [Math.PI / 2, 0, 0] }));
  return c;
}
export function cask(s = 1, seed = 1) {
  const c = G(M(lathe([[0.24, 0], [0.29, 0.18], [0.3, 0.32], [0.29, 0.46], [0.24, 0.64], [0, 0.64]].map(([a, b]) => [a * s, b * s]), 16), mapped(plankTex('#9a6a3c', 31 + seed, 10), 0.6)));
  for (const k of [0.08, 0.32, 0.56]) c.add(M(band(0.27 * s + (k === 0.32 ? 0.025 : 0), 0.04, 0.012, 16), metal('#2a2b33', 0.4), { at: [0, k * s, 0] }));
  return c;
}
let _grate;
const grateTex = () => (_grate ||= canvasTex(128, 128, (c, w, hh) => { c.fillStyle = '#4a2f1e'; c.fillRect(0, 0, w, hh); c.fillStyle = '#c2a274'; for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) c.fillRect(i * 16 + 3, k * 16 + 3, 10, 10); }));
export function grating(w = 2, d = 1.6) {
  return G(M(rbox(w + 0.2, 0.28, d + 0.2, 0.04), matte('#6a4630', 0.7), { at: [0, 0.14, 0] }), M(new THREE.PlaneGeometry(w, d), mapped(grateTex(), 0.8), { at: [0, 0.285, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
}
export function shipWheel(r = 0.6) {
  const wheel = new THREE.Group(), woodM = matte('#6a3c24', 0.6);
  wheel.add(M(new THREE.TorusGeometry(r, 0.045, 8, 32), woodM), M(cyl(0.1, 0.16, 12).rotateX(Math.PI / 2), brass(0.2)));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; wheel.add(M(rbox(0.05, r * 1.36, 0.05, 0.01), woodM, { at: [Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68, 0], rot: [0, 0, a - Math.PI / 2] }), M(cyl(0.032, 0.2, 6), woodM, { at: [Math.cos(a) * (r + 0.12), Math.sin(a) * (r + 0.12), 0], rot: [0, 0, a - Math.PI / 2] })); }
  return wheel;
}
// the wheel on its stand; the wheel turns round x (userData.wheel.rotation.z after the yaw). Faces +x.
export function helm() {
  const g = new THREE.Group(), woodM = matte('#6a4630', 0.7);
  for (const s of [1, -1]) g.add(M(rbox(0.14, 0.95, 0.14, 0.02), woodM, { at: [0, 0.47, s * 0.3] }));
  g.add(M(cyl(0.1, 0.72, 10).rotateX(Math.PI / 2), woodM, { at: [0, 0.82, 0] }), M(rbox(0.5, 0.16, 0.86, 0.03), woodM, { at: [0, 0.08, 0] }));
  const w = shipWheel(0.48);
  const holder = new THREE.Group();
  holder.position.set(0.22, 0.82, 0);
  holder.rotation.y = Math.PI / 2;
  holder.add(w);
  g.add(holder);
  g.userData = { wheel: w, hub: [0.22, 0.82, 0] };
  return g;
}
export function binnacle() {
  return G(M(rbox(0.5, 0.9, 0.5, 0.06), matte('#6a4630', 0.6), { at: [0, 0.45, 0] }), M(new THREE.SphereGeometry(0.24, 16, 10, 0, TAU, 0, 1.6), brass(0.15), { at: [0, 0.9, 0] }), M(new THREE.SphereGeometry(0.07, 10, 8), metal('#c44140', 0.3), { at: [0, 0.98, 0.26] }), M(new THREE.SphereGeometry(0.07, 10, 8), metal('#2f6a4e', 0.3), { at: [0, 0.98, -0.26] }));
}
export function shotRack(n = 5) {
  const rack = G(M(rbox(n * 0.17 + 0.1, 0.1, 0.22, 0.02), matte('#6a4630', 0.7), { at: [0, 0.05, 0] }));
  for (let i = 0; i < n; i++) rack.add(M(new THREE.SphereGeometry(0.06, 10, 8), metal('#24252c', 0.38), { at: [-(n - 1) * 0.085 + i * 0.17, 0.14, 0] }));
  return rack;
}
export function bell() {
  const woodM = matte('#6a4630', 0.7);
  return G(M(rbox(0.1, 1.1, 0.1, 0.02), woodM, { at: [0, 0.55, 0.3] }), M(rbox(0.1, 1.1, 0.1, 0.02), woodM, { at: [0, 0.55, -0.3] }), M(rbox(0.14, 0.12, 0.74, 0.02), woodM, { at: [0, 1.12, 0] }),
    M(lathe([[0.04, 0], [0.14, -0.04], [0.17, -0.24], [0.2, -0.3]], 18), brass(0.14), { at: [0, 1.05, 0] }));
}
export function lantern() {
  return G(M(rbox(0.3, 0.46, 0.3, 0.05), brass(0.25), { at: [0, 0.23, 0] }), M(new THREE.SphereGeometry(0.12, 12, 8), glow('#ffcf7a', 2.2), { at: [0, 0.24, 0], cast: false }), M(new THREE.ConeGeometry(0.22, 0.22, 4), brass(0.25), { at: [0, 0.56, 0], rot: [0, Math.PI / 4, 0] }));
}
// a long-handled rammer and sponge pair lying on deck
export function rammers() {
  const woodM = matte('#b88a52', 0.6);
  return G(M(cyl(0.025, 2.6, 6).rotateZ(Math.PI / 2), woodM, { at: [0, 0.05, 0] }), M(cyl(0.07, 0.22, 10).rotateZ(Math.PI / 2), matte('#3a3036', 0.9), { at: [1.38, 0.07, 0] }),
    M(cyl(0.025, 2.6, 6).rotateZ(Math.PI / 2), woodM, { at: [0, 0.05, 0.16] }), M(cyl(0.065, 0.16, 10).rotateZ(Math.PI / 2), matte('#5a4a3a', 0.6), { at: [1.36, 0.07, 0.16] }));
}
// rolled hammocks stowed along the rail
function hammocks(x0, x1, rail, s, y) {
  const geos = [];
  for (let x = x0; x < x1; x += 0.32) geos.push(placed(new THREE.CapsuleGeometry(0.1, 0.42, 3, 8), [x, y(x) + 0.1, rail(x) * s - s * 0.02], [Math.PI / 2, 0, 0]));
  return M(mergeGeometries(geos), matte('#e7dcc0', 0.85));
}

// ================= HMS SPEEDY ====================================================================================
// L 21 m, beam 6.2 m, deck about 1.45 m above the water. Ports: 7 a side (14 four-pounders). The guns on her +z side
// may be propped (front trucks on blocks). userData: { deckAt, sideZ, L, helm, ensign, sails, torn(k), guns: { pos, neg },
// wheelX, fore, main }.
export const SP = { L: 21, B: 6.2, PORTS: [-6.6, -4.4, -2.2, 0, 2.2, 4.4, 6.6], WHEEL: -7.9, MAIN: -1.6, FORE: 5.0 };
export function makeSpeedy({ propped = true, detail = true, rig = true, binnacleZ = 1.0, skylight = true } = {}) {
  const { L, B } = SP;
  const half = (u) => (B / 2) * Math.pow(Math.sin(Math.min(1, (u + 0.1) / 0.32) * Math.PI / 2), 0.55) * (u > 0.62 ? Math.pow(Math.cos(((u - 0.62) / 0.38) * Math.PI / 2), 0.62) : 1);
  const top = (u) => 1.45 + 0.5 * Math.pow(Math.abs(u - 0.45) / 0.55, 2.2);
  const keel = (u) => -1.7 + (u > 0.88 ? (u - 0.88) * 7 : 0);
  const H = hullShip({ L, B, half, top, keel, BH: 0.95, sill: 0.34, ptop: 0.8, ports: SP.PORTS, outer: '#d9a84a', outerHi: '#1d1c24', inner: '#a2342a', cap: '#1d1c24', deckBase: '#c9a874', seed: 1,
    bands: [[-9, '#8a4a30'], [-0.06, '#1c1b22'], [0.2, '#22232b'], [1.0, '#d9a84a']] });
  const g = H.g, deckAt = H.deckAt, sideZ = H.sideZ;
  // the taffrail across the stern (the ensign staff stands on it), with short pieces closing it to the bulwarks
  {
    const tx = -L / 2 + 0.12, ty = deckAt(tx), hw = sideZ(tx) - 0.05;
    g.add(M(rbox(0.18, 0.95, hw * 2, 0.03), paint('#1d1c24', { roughness: 0.32 }), { at: [tx, ty + 0.475, 0] }));
    g.add(M(rbox(0.26, 0.09, hw * 2 + 0.06, 0.02), paint('#d9a84a', { roughness: 0.3 }), { at: [tx, ty + 0.97, 0] }));
    for (const s of [1, -1]) {
      const xa = tx, xb = -L / 2 + 0.035 * L + 0.05, za = s * hw, zb = s * (sideZ(xb) - 0.03);
      const len = Math.hypot(xb - xa, zb - za);
      g.add(M(rbox(len, 0.95, 0.12, 0.02), paint('#1d1c24', { roughness: 0.32 }), { at: [(xa + xb) / 2, ty + 0.475, (za + zb) / 2], rot: [0, -Math.atan2(zb - za, xb - xa), 0] }));
    }
  }
  // guns at every port
  const guns = { pos: [], neg: [] };
  for (const px of SP.PORTS) for (const s of [1, -1]) {
    const blockIt = propped && s > 0;
    const gun = carriageGun({ len: 1.6, s: 0.62, block: blockIt });
    at(gun, px, deckAt(px, 2.3), s * (sideZ(px) - 1.05), s > 0 ? -Math.PI / 2 : Math.PI / 2);
    g.add(gun);
    guns[s > 0 ? 'pos' : 'neg'].push(gun);
  }
  // the helm, binnacle, skylight, capstan, gratings, bell, butts, racks, rammers, coils, the taffrail lantern
  const hm = helm();
  at(hm, SP.WHEEL, deckAt(SP.WHEEL), 0);
  g.add(hm);
  if (binnacleZ !== null) g.add(at(binnacle(), SP.WHEEL + 1.0, deckAt(SP.WHEEL + 1.0), binnacleZ));
  if (detail) {
    const sk = G(M(rbox(1.8, 0.5, 1.2, 0.05), matte('#6a4630', 0.6), { at: [0, 0.25, 0] }));
    for (const s of [1, -1]) sk.add(M(new THREE.PlaneGeometry(1.6, 0.6), new THREE.MeshPhysicalMaterial({ color: '#9fc6d8', roughness: 0.05, clearcoat: 1, envMapIntensity: 2 }), { at: [0, 0.62, s * 0.32], rot: [s * -1.0, 0, 0], cast: false }));
    sk.add(M(rbox(1.8, 0.06, 0.08, 0.02), brass(0.25), { at: [0, 0.88, 0] }));
    for (let i = -2; i <= 2; i++) for (const s of [1, -1]) sk.add(M(cyl(0.012, 0.66, 4), metal('#3a3036', 0.4), { at: [i * 0.34, 0.62, s * 0.33], rot: [s * -1.0, 0, 0] }));
    if (skylight) g.add(at(sk, -5.2, deckAt(-5.2), 0));
    g.add(at(G(M(lathe([[0.42, 0], [0.32, 0.2], [0.28, 0.66], [0.4, 0.86], [0, 0.88]], 18), matte('#6a4630', 0.7)), M(band(0.36, 0.08, 0.02, 18), brass(0.2), { at: [0, 0.78, 0] })), 3.0, deckAt(3.0), 0));
    g.add(at(grating(1.6, 1.4), 1.0, deckAt(1.0), 0), at(grating(1.4, 1.2), 7.3, deckAt(7.3), 0));
    g.add(at(bell(), 8.6, deckAt(8.6), 0, 0));
    g.add(at(cask(1, 1), 6.2, deckAt(6.2), -1.3), at(cask(1, 2), 6.75, deckAt(6.75), -1.45), at(cask(0.9, 3), 6.5, deckAt(6.5) + 0.64, -1.38));
    for (const x of [-5.5, -1.1, 3.3]) for (const s of [1, -1]) g.add(at(shotRack(4), x, deckAt(x, 2.6), s * (sideZ(x) - 0.25), 0));
    for (const s of [1, -1]) g.add(at(rammers(), 0.8, deckAt(0.8, 2.6), s * (sideZ(0.8) - 0.4), 0));
    g.add(at(ropeCoil(0.34), -3.0, deckAt(-3.0), -1.8), at(ropeCoil(0.3), 5.9, deckAt(5.9), 1.9), at(ropeCoil(0.28), -6.6, deckAt(-6.6), 0.9));
    const lan = lantern();
    g.add(at(G(M(rbox(0.12, 1.3, 0.12, 0.02), matte('#1d1c24', 0.5), { at: [0, 0.65, 0] }), at(lan, 0, 1.3, 0)), -L / 2 + 0.12, deckAt(-L / 2 + 0.12) + 1.0, 1.45));
    // a flag locker by the stern rail
    g.add(at(G(M(rbox(0.9, 0.55, 0.5, 0.04), matte('#6a4630', 0.6), { at: [0, 0.27, 0] }), M(rbox(0.94, 0.05, 0.54, 0.02), brass(0.3), { at: [0, 0.56, 0] })), -6.2, deckAt(-6.2), 2.0));
    for (const s of [1, -1]) g.add(hammocks(-3.4, 7.2, sideZ, s, (x) => deckAt(x, 3) + 0.95));
  }
  // the ensign staff at the stern (the halyard runs up it): userData.ensign = { x, y0, h }
  const EX = -L / 2 + 0.25, EY = deckAt(EX) + 0.95;
  g.add(M(cyl(0.05, 5.0, 8, 0.07), matte(SPAR, 0.55), { at: [EX, EY + 2.5, 0] }), M(new THREE.SphereGeometry(0.08, 10, 8), brass(0.2), { at: [EX, EY + 5.05, 0] }));
  g.add(rod([EX + 0.08, EY + 0.2, 0], [EX + 0.08, EY + 4.95, 0], 0.01, matte('#e9dcc0', 0.8)));
  // masts, yards and sails; shrouds to the rail
  const sails = [], yards = {};
  const shrouds = [];
  if (rig) {
    for (const [mx, mh, key] of [[SP.FORE, 14, 'fore'], [SP.MAIN, 15.2, 'main']]) {
      const y0 = deckAt(mx);
      mastAt(g, mx, y0, mh, 0.24);
      g.add(M(rbox(1.0, 0.08, 1.8, 0.02), matte('#6a4630', 0.6), { at: [mx, y0 + mh * 0.48, 0] }));
      g.add(fifeRail(mx + 0.9, y0, 1.4));
      const ys = { course: 0.42, top: 0.66, tg: 0.86 }, ws = { course: 10.2, top: 8.6, tg: 6.0 };
      yards[key] = [];
      for (const k of ['course', 'top', 'tg']) {
        const yy = y0 + mh * ys[k], wy = ws[k];
        const yard = M(cyl(0.08, wy, 8, 0.05).rotateX(Math.PI / 2), matte(SPAR, 0.55), { at: [mx + 0.25, yy, 0] });
        g.add(yard);
        yards[key].push([mx + 0.25, yy, wy]);
        if (k === 'course') { g.add(M(new THREE.CapsuleGeometry(0.2, wy * 0.82, 4, 10).rotateX(Math.PI / 2), matte(CANVAS, 0.85), { at: [mx + 0.38, yy - 0.18, 0] })); continue; }
        const below = k === 'top' ? ys.course : ys.top, hS = mh * (ys[k] - below) - 0.15;
        const sl = squareSail(wy * 0.94, (k === 'top' ? ws.course : ws.top) * 0.94, hS, 0.55);
        sl.position.set(mx + 0.32, yy - 0.05, 0);
        g.add(sl);
        sails.push(sl);
      }
      for (const s of [1, -1]) for (const dx of [-1.4, -0.7, 0.0]) shrouds.push([[mx, y0 + mh * 0.48, s * 0.4], [mx + dx, deckAt(mx + dx, 3) + 0.95, s * (sideZ(mx + dx) + 0.02)]]);
      for (const s of [1, -1]) shrouds.push([[mx, y0 + mh * 0.85, s * 0.2], [mx - 0.6, y0 + mh * 0.48, s * 0.85]]);
    }
    // bowsprit, jibs and the stays
    const bx = L / 2 - 0.6, by = deckAt(bx) + 0.5;
    g.add(M(cyl(0.16, 9, 10, 0.24).rotateZ(-Math.PI / 2 + 0.22), matte(SPAR, 0.55), { at: [bx + 4.2, by + 1.0, 0] }));
    const tip = [bx + 8.5, by + 2.0, 0], foreTop = [SP.FORE, deckAt(SP.FORE) + 14 * 0.86, 0];
    shrouds.push([tip, foreTop], [[bx + 5.5, by + 1.3, 0], [SP.FORE, deckAt(SP.FORE) + 14 * 0.6, 0]]);
    shrouds.push([[SP.MAIN, deckAt(SP.MAIN) + 15.2 * 0.85, 0], [SP.FORE, deckAt(SP.FORE) + 1.2, 0]]);
    g.add(lateenSail([bx + 8.3, by + 2.0, 0], [SP.FORE + 0.3, deckAt(SP.FORE) + 14 * 0.84, 0], [bx + 1.0, by + 1.0, 0], 0.0));
    // a gaff on the mainmast for the spanker, its sail brailed up
    g.add(M(cyl(0.07, 5.6, 8).rotateZ(Math.PI / 2 - 0.5), matte(SPAR, 0.55), { at: [SP.MAIN - 2.6, deckAt(SP.MAIN) + 9.6, 0] }));
    g.add(M(new THREE.CapsuleGeometry(0.16, 4.2, 4, 10).rotateZ(Math.PI / 2 - 0.5), matte(CANVAS, 0.85), { at: [SP.MAIN - 2.5, deckAt(SP.MAIN) + 9.35, 0] }));
    g.add(rods(shrouds, 0.022));
  }
  g.userData = { deckMesh: H.deckMesh, L, deckAt, sideZ, half, top, helm: hm, wheelX: SP.WHEEL, sails, yards, guns, ensign: { x: EX + 0.1, y0: EY + 0.4, y1: EY + 4.6 },
    torn: (k) => sails.forEach((s) => s.userData.torn(k)) };
  return g;
}

// ================= EL GAMO =======================================================================================
// L 40 m, beam 10 m, deck about 3.6 m above the water, a 1.25 m bulwark with 16 ports a side. A long beak forward,
// three masts raked forward with lateen yards. userData: { deckAt, sideZ, L, guns: { pos, neg }, ensign: staff info,
// battens: [x of the entry steps], spars }.
export const GA = { L: 40, B: 10, PORTS: Array.from({ length: 16 }, (_, i) => -15 + i * 2), STAFF: -19.2, BATTEN: -6.0 };
export function makeGamo({ detail = true, rig = true, guns: withGuns = true } = {}) {
  const { L, B } = GA;
  const half = (u) => (B / 2) * Math.pow(Math.sin(Math.min(1, (u + 0.08) / 0.3) * Math.PI / 2), 0.5) * (u > 0.66 ? Math.pow(Math.cos(((u - 0.66) / 0.34) * Math.PI / 2), 0.7) : 1);
  const top = (u) => 3.6 + 0.9 * Math.pow(Math.abs(u - 0.5) / 0.5, 2.6);
  const keel = (u) => -2.6 + (u > 0.9 ? (u - 0.9) * 14 : 0);
  const H = hullShip({ L, B, half, top, keel, BH: 1.25, sill: 0.32, ptop: 0.92, ports: GA.PORTS, portW: 0.66, outer: '#e0ad3a', outerHi: '#1d1c24', inner: '#8a3a2c', cap: '#1d1c24', deckBase: '#b8956a', seed: 4, lidColor: '#b8322a',
    bands: [[-9, '#7a4430'], [-0.06, '#1c1b22'], [0.25, '#1f2028'], [2.55, '#e0ad3a'], [2.75, '#1f2028'], [2.95, '#e0ad3a']] });
  const g = H.g, deckAt = H.deckAt, sideZ = H.sideZ;
  const guns = { pos: [], neg: [] };
  if (withGuns) for (const px of GA.PORTS) for (const s of [1, -1]) {
    const gun = carriageGun({ len: 2.2, s: 0.82, wood: '#6a3a24' });
    at(gun, px, deckAt(px, 4), s * (sideZ(px) - 1.25), s > 0 ? -Math.PI / 2 : Math.PI / 2);
    g.add(gun);
    guns[s > 0 ? 'pos' : 'neg'].push(gun);
  }
  // channels with deadeyes, and chain plates down the side, at each mast
  const chan = [], dead = [];
  for (const mx of [13, 1, -11]) for (const s of [1, -1]) {
    const y = deckAt(mx) + 1.15, z = s * (sideZ(mx) + 0.3);
    chan.push(placed(new THREE.BoxGeometry(3.2, 0.12, 0.6), [mx - 0.8, y, z]));
    for (let i = 0; i < 4; i++) {
      dead.push(placed(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), [mx - 2.0 + i * 0.8, y + 0.14, z + s * 0.2], [Math.PI / 2, 0, 0]));
      dead.push(placed(new THREE.BoxGeometry(0.05, 1.3, 0.05), [mx - 2.0 + i * 0.8, y - 0.65, s * (sideZ(mx) + 0.05)]));
    }
  }
  g.add(M(mergeGeometries(chan), matte('#1d1c24', 0.5)), M(mergeGeometries(dead), metal('#2a2b33', 0.4)));
  // entry battens up the side amidships on both sides (steps), and a man-rope
  const steps = [];
  for (const s of [1, -1]) for (let y = 0.5; y < deckAt(GA.BATTEN) + 0.9; y += 0.38) steps.push(placed(new THREE.BoxGeometry(0.7, 0.1, 0.12), [GA.BATTEN, y, s * (sideZ(GA.BATTEN) + 0.06)]));
  g.add(M(mergeGeometries(steps), matte('#8a5a34', 0.7)));
  // the beak: a long spur forward, with a carved figure (a gilt lion's head, simplified)
  const bx = L / 2 - 0.5, by = deckAt(bx);
  g.add(M(new THREE.ConeGeometry(0.7, 7.5, 4).rotateZ(-Math.PI / 2), paint('#1f2028', { roughness: 0.35 }), { at: [bx + 3.6, by - 0.9, 0], scale: [1, 0.6, 1] }));
  g.add(M(new THREE.SphereGeometry(0.42, 14, 10), paint('#e0ad3a', { metalness: 0.4, roughness: 0.25 }), { at: [bx + 0.8, by - 0.5, 0] }));
  g.add(M(cyl(0.2, 12, 10, 0.3).rotateZ(-Math.PI / 2 + 0.3), matte(SPAR, 0.55), { at: [bx + 4.8, by + 1.6, 0] }));
  // the stern: an overhanging gallery with windows, two lanterns
  const sx = -L / 2 + 0.4, sy = deckAt(sx);
  g.add(M(rbox(1.6, 1.6, B * 0.42, 0.1), paint('#1f2028', { roughness: 0.35 }), { at: [sx - 0.6, sy - 0.5, 0] }));
  for (let i = -2; i <= 2; i++) g.add(M(new THREE.PlaneGeometry(0.45, 0.6), glow('#ffd58a', 0.9), { at: [sx - 1.42, sy - 0.5, i * 0.75], rot: [0, -Math.PI / 2, 0], cast: false }));
  g.add(M(rbox(0.1, 0.1, B * 0.42, 0.02), paint('#e0ad3a'), { at: [sx - 1.42, sy + 0.25, 0] }));
  for (const s of [1, -1]) g.add(at(lantern(), sx - 0.3, sy + 1.25, s * 1.6));
  // the ensign staff at the stern; the place hoists or lowers the flag
  const EX = GA.STAFF, EY = deckAt(EX) + 1.25;
  g.add(M(cyl(0.06, 6.0, 8, 0.09), matte(SPAR, 0.55), { at: [EX, EY + 3.0, 0] }), M(new THREE.SphereGeometry(0.1, 10, 8), brass(0.2), { at: [EX, EY + 6.05, 0] }));
  g.add(rod([EX + 0.1, EY - 0.2, 0], [EX + 0.1, EY + 5.95, 0], 0.012, matte('#e9dcc0', 0.8)));
  if (detail) {
    g.add(at(helm(), -16.2, deckAt(-16.2), 0), at(binnacle(), -14.9, deckAt(-14.9), 0));
    g.add(at(G(M(lathe([[0.5, 0], [0.4, 0.24], [0.34, 0.8], [0.48, 1.0], [0, 1.02]], 20), matte('#6a4630', 0.7)), M(band(0.44, 0.1, 0.02, 20), brass(0.2), { at: [0, 0.9, 0] })), 5.5, deckAt(5.5), 0));
    g.add(at(grating(2.2, 1.8), -6.5, deckAt(-6.5), 0), at(grating(2.0, 1.6), 9.0, deckAt(9.0), 0));
    g.add(at(bell(), 16.5, deckAt(16.5), 0));
    // the ship's boat on chocks amidships
    const boat = hullGeometry({ L: 5.4, half: (u) => 0.85 * Math.pow(Math.sin(Math.min(1, u + 0.08) * Math.PI), 0.55), top: () => 0.55, keel: () => -0.3, n: 16, m: 4, fullness: 0.6 });
    const bt = G(M(boat.geo, paint('#2f5a7a', { side: THREE.DoubleSide })), M(boat.deck, matte('#a37b4e', 0.8)));
    at(bt, -1.5, deckAt(-1.5) + 0.62, 0);
    g.add(bt);
    for (const x of [-3.2, 0.2]) g.add(M(rbox(0.2, 0.34, 1.6, 0.03), matte('#6a4630', 0.7), { at: [x, deckAt(x) + 0.17, 0] }));
    for (const [x, z] of [[12, 2.2], [12.6, 2.6], [11.4, -2.4], [-9.5, 2.6], [-9.0, -2.5]]) g.add(at(cask(1.1, Math.round(x)), x, deckAt(x), z));
    for (const x of [-12, -4, 4, 10]) for (const s of [1, -1]) g.add(at(shotRack(5), x + 1, deckAt(x + 1, 4), s * (sideZ(x + 1) - 0.3)));
    g.add(at(ropeCoil(0.36), 3.2, deckAt(3.2), 1.8), at(ropeCoil(0.32), -13.5, deckAt(-13.5), -1.6), at(ropeCoil(0.3), 14.2, deckAt(14.2), -1.4));
  }
  const spars = [];
  if (rig) {
    const shrouds = [];
    for (const [mx, mh, rake, yl, yk] of [[13, 21, 0.1, 26, 0.86], [1, 25, 0.06, 31, 0.88], [-11, 18, 0.03, 22, 0.86]]) {
      const y0 = deckAt(mx), m = mastAt(g, mx, y0, mh, 0.32, rake);
      // the lateen yard: slung at yk of the mast, forward end low
      const hx = mx + Math.sin(rake) * mh * yk, hy = y0 + Math.cos(rake) * mh * yk;
      const ang = 0.5, a = [hx + Math.cos(ang) * yl * 0.45, hy - Math.sin(ang) * yl * 0.45, 0.6], b = [hx - Math.cos(ang) * yl * 0.55, hy + Math.sin(ang) * yl * 0.55, 0.6];
      g.add(rod(a, b, 0.13, matte(SPAR, 0.55)));
      g.add(lateenSail([a[0] - 0.3, a[1] + 0.1, 0.75], [b[0] + 0.3, b[1] - 0.15, 0.75], [mx - yl * 0.22, y0 + 2.6, 0.9], 0.9));
      spars.push({ x: mx, a, b });
      for (const s of [1, -1]) for (const dx of [-2.0, -1.2, -0.4, 0.4]) shrouds.push([[hx - 0.3, hy - 1.0, s * 0.3], [mx + dx - 0.8, deckAt(mx) + 1.25, s * (sideZ(mx + dx - 0.8) + 0.3)]]);
      void m;
    }
    shrouds.push([[13 + 2.2, deckAt(13) + 18, 0], [L / 2 + 10, deckAt(L / 2) + 3.4, 0]]);
    g.add(rods(shrouds, 0.03));
  }
  g.userData = { deckMesh: H.deckMesh, L, deckAt, sideZ, half, top, guns, spars, ensign: { x: EX + 0.12, y0: EY + 0.2, y1: EY + 5.6 }, batten: GA.BATTEN };
  return g;
}

// ================= the people of 1801 ===========================================================================
const NAVY = '#1f2a4c';
export const COCHRANE = { costume: { kind: 'suit', jacket: NAVY, shirt: '#f4efe2', tie: '#f4efe2', square: '#f2c54e', pin: '#f2c54e' }, hair: 'side', hairColor: '#b5482a', sideburns: true };
export const DOCTOR = { costume: { kind: 'labcoat', coat: '#ece4d2', shirt: '#f4efe2', tie: '#2a2628' }, glasses: true, hair: 'balding', hairColor: '#9a9088', wrinkles: true };
export const TARS = [
  { costume: { kind: 'worker', shirt: '#eae2cc', braces: '#2a3a5a', check: '#3a5a8a' }, hat: 'flat', hatOpt: { color: '#1f2228', band: '#1f2228' }, hairColor: '#4a3020' },
  { costume: { kind: 'plain', color: '#3a5a8a', button: '#f4f0e6' }, hat: 'flat', hatOpt: { color: '#2a2a32', band: '#c44140' }, hairColor: '#2b2420', moustache: true },
  { costume: { kind: 'worker', shirt: '#d9cfae', braces: '#6a3a2a', check: '#8a3a30' }, hairColor: '#8a5a32', hair: 'curly' },
  { costume: { kind: 'plain', color: '#e9e2cf', button: '#2a3a5a' }, hat: 'flat', hatOpt: { color: '#1f2228', band: '#1f2228' }, hairColor: '#5a3a22', beard: 'goatee' },
  { costume: { kind: 'worker', shirt: '#b8c8d8', braces: '#2a2a32', check: '#2f4a6a' }, hairColor: '#2b2420', hair: 'short', moustache: true },
  { costume: { kind: 'plain', color: '#8a3a30', button: '#f4f0e6' }, hat: 'flat', hatOpt: { color: '#2a2a32', band: '#2a2a32' }, hairColor: '#6a4a2a' },
];
export const SPANISH = [
  { costume: { kind: 'worker', shirt: '#efe6cf', braces: '#b8322a', check: '#c44140' }, hat: 'cap', hatOpt: { color: '#b8322a', band: '#b8322a' }, hairColor: '#1d1614', moustache: true },
  { costume: { kind: 'plain', color: '#f0d9a0', button: '#b8322a' }, hat: 'cap', hatOpt: { color: '#c22a2a', band: '#c22a2a' }, hairColor: '#2b2420' },
  { costume: { kind: 'worker', shirt: '#e9e1cc', braces: '#2a3a5a', check: '#c4a040' }, hat: 'cap', hatOpt: { color: '#b8322a', band: '#b8322a' }, hairColor: '#3a2a20', beard: 'full' },
  { costume: { kind: 'plain', color: '#5a7a9a', button: '#f4f0e6' }, hat: 'cap', hatOpt: { color: '#c22a2a', band: '#c22a2a' }, hairColor: '#1d1614', moustache: { style: 'chevron', color: '#1d1614' } },
];
export const SPANISH_OFFICER = { costume: { kind: 'suit', jacket: '#1f3a6a', shirt: '#f4efe2', tie: '#b8322a', square: '#f2c230' }, hairColor: '#3a2a20', moustache: true };

// A bicorne worn athwartships (side to side), with a gilt edge and a cockade. Put on an actor's head.
export function bicorne(actor, color = '#1a1820', edge = '#d9a640') {
  const R = actor.spec.headR, g = new THREE.Group(), lw = actor.spec.D * 0.022;
  const shape = new THREE.Shape();
  shape.moveTo(-1.55 * R, 0);
  shape.quadraticCurveTo(-1.2 * R, 0.95 * R, 0, 1.05 * R);
  shape.quadraticCurveTo(1.2 * R, 0.95 * R, 1.55 * R, 0);
  shape.quadraticCurveTo(0, 0.28 * R, -1.55 * R, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.36 * R, bevelEnabled: true, bevelThickness: 0.06 * R, bevelSize: 0.05 * R, bevelSegments: 2, curveSegments: 16 });
  geo.translate(0, 0, -0.18 * R);
  const m = new THREE.Mesh(geo, charMat({ color, tone: 0.86 }));
  m.castShadow = true;
  ink(m, lw);
  g.add(m);
  const edgeG = new THREE.Mesh(new THREE.TorusGeometry(R * 1.05, R * 0.04, 6, 32, Math.PI), charMat({ color: edge, tone: 0.9 }));
  edgeG.scale.set(1.45, 0.98, 1);
  edgeG.position.z = 0.25 * R;
  g.add(edgeG);
  const ck = new THREE.Mesh(new THREE.CircleGeometry(0.16 * R, 16), charMat({ color: '#1a1820', tone: 0.9 }));
  ck.position.set(0.75 * R, 0.55 * R, 0.25 * R);
  g.add(ck);
  const loop = new THREE.Mesh(new THREE.PlaneGeometry(0.08 * R, 0.5 * R), charMat({ color: edge, tone: 0.9 }));
  loop.position.set(0.75 * R, 0.55 * R, 0.255 * R);
  g.add(loop);
  g.position.set(0, R * 0.7, -R * 0.04);
  actor.head.add(g);
  return g;
}
// the skin of an actor's head (for faces blackened with soot): returns a setter (k: 0 clean, 1 sooty)
export function sootable(actor, from = '#ffffff', to = '#4e464c') {
  let skull = null;
  actor.head.traverse((o) => { if (!skull && o.isMesh && o.geometry?.parameters?.widthSegments === 96 && o.material?.uniforms?.uColor) skull = o; });
  const a = new THREE.Color(from), b = new THREE.Color(to);
  return (k) => { if (skull) skull.material.uniforms.uColor.value.copy(a).lerp(b, Math.min(1, Math.max(0, k))); };
}
// a soot pot (the galley's ashes in a bucket)
export function sootPot() {
  return G(M(lathe([[0.2, 0], [0.24, 0.36], [0.25, 0.4], [0, 0.4]], 16), matte('#3a3036', 0.8)), M(new THREE.CircleGeometry(0.22, 16), matte('#141014', 1), { at: [0, 0.36, 0], rot: [-Math.PI / 2, 0, 0], cast: false }), M(band(0.245, 0.04, 0.01, 16), metal('#2a2b33', 0.4), { at: [0, 0.3, 0] }));
}
