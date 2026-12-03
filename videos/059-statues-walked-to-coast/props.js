// 059 props: the moai and its walk, the rope rig, the island's land, and the dressing of the camp, the village and the
// yard. Some helpers (terrain, rock, bush, rod, tent, logPile, mergeGeometries) are copied from 057's props.js so this
// video does not depend on another video's folder.
import * as THREE from 'three';
import { mergeGeometries as mergeRaw } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, band, rng, plankTex, signTex } from '@kit/toy/parts.js';

const TAU = Math.PI * 2;

// ---- the cast -----------------------------------------------------------------------------------------------------
// Rapa Nui people: bark-cloth (tapa) robes in warm earth colours; the elder is shown as the one who knew.
export const ELDER = { costume: { kind: 'robe', color: '#c98a4a', sash: '#7a3a22', trim: '#efe2c4', shirt: '#e9d6b0' }, hair: 'long', hairColor: '#d9d4cc', beard: 'full', beardColor: '#e4e0d8', wrinkles: true, skin: '#9a6a48', shoes: false };
export const KIDS = [
  { costume: { kind: 'robe', color: '#e0b04a', sash: '#a8452f', trim: '#f2e6c8' }, hair: 'curly', hairColor: '#1d1614', skin: '#a8744e', shoes: false, D: 0.46 },
  { costume: { kind: 'robe', color: '#d27a4a', sash: '#3f6a5a', trim: '#f2e6c8' }, hair: 'bun', hairColor: '#241a16', skin: '#9a6a48', shoes: false, D: 0.44 },
  { costume: { kind: 'robe', color: '#b8603e', sash: '#e0b04a', trim: '#f2e6c8' }, hair: 'short', hairColor: '#1d1614', skin: '#a8744e', shoes: false, D: 0.42 },
];
export const CARVERS = [
  { costume: { kind: 'robe', color: '#c4925a', sash: '#6a3a22', trim: '#efe2c4' }, hair: 'tuft', hairColor: '#1d1614', skin: '#9a6a48', shoes: false },
  { costume: { kind: 'robe', color: '#a8673e', sash: '#e0b04a', trim: '#efe2c4' }, hair: 'curly', hairColor: '#241a16', skin: '#a8744e', beard: 'goatee', beardColor: '#241a16', shoes: false },
  { costume: { kind: 'robe', color: '#d9a640', sash: '#8a3a2a', trim: '#efe2c4' }, hair: 'bun', hairColor: '#1d1614', skin: '#8f6040', shoes: false },
];
// the archaeologist of the log theory (a composite, dramatised): khaki field shirt, a fedora, a moustache
export const ARCH = { costume: { kind: 'waistcoat', vest: '#8a6a3a', shirt: '#e9dcb8' }, hat: 'fedora', hatOpt: { color: '#a8875a', band: '#4a3424' }, hair: 'side', hairColor: '#6a6460', moustache: { style: 'walrus', color: '#8a8480' }, glasses: true, wrinkles: true, boots: '#5a3a24' };
// the 1986 team
export const TEAM86 = [
  { costume: { kind: 'worker', shirt: '#2f6a8a', braces: '#2a2222' }, hat: 'cap', hatOpt: { color: '#e9dcc0' }, hair: 'short', hairColor: '#3a2a20', moustache: true },
  { costume: { kind: 'plain', color: '#c2643a' }, hat: 'cap', hatOpt: { color: '#2f3f5a' }, hair: 'short', hairColor: '#2a1c16', skin: '#a8744e' },
  { costume: { kind: 'worker', shirt: '#d9a640', braces: '#5a3a22' }, hair: 'curly', hairColor: '#1d1614', skin: '#8f6040' },
  { costume: { kind: 'plain', color: '#e9e2cf' }, hat: 'straw', hair: 'short', hairColor: '#6a5040', beard: 'full', beardColor: '#6a5040' },
  { costume: { kind: 'plain', color: '#7a8a3a' }, hat: 'cap', hatOpt: { color: '#c44140' }, hair: 'short', hairColor: '#2a1c16', skin: '#9a6a48' },
  { costume: { kind: 'worker', shirt: '#a8452f', braces: '#2a2222' }, hair: 'tuft', hairColor: '#3a2a20' },
  { costume: { kind: 'plain', color: '#3f5a9a' }, hat: 'cap', hatOpt: { color: '#e0b04a' }, hair: 'short', hairColor: '#1d1614', skin: '#a8744e', moustache: true },
  { costume: { kind: 'worker', shirt: '#5a8a6a', braces: '#3a2a22' }, hair: 'short', hairColor: '#4a3020' },
];
// the two scientists (generic figures, name pills only) and the expert who called it a stunt (not drawn as a likeness)
export const HUNT = { costume: { kind: 'worker', shirt: '#4a7aa8', braces: false, check: '#3a6a98' }, hat: 'cap', hatOpt: { color: '#2f3f5a' }, hair: 'short', hairColor: '#9a948c', glasses: true, beard: 'goatee', beardColor: '#a8a29a', boots: '#5a3a24' };
export const LIPO = { costume: { kind: 'plain', color: '#d9773a' }, hat: 'straw', hair: 'short', hairColor: '#2a1c16', glasses: true, beard: 'full', beardColor: '#2a1c16', boots: '#3a2a20' };
export const EXPERT = { costume: { kind: 'dress', color: '#5a6a9a', print: '#e9dcc0', cardigan: '#8a3a4a' }, hair: 'bun', hairColor: '#c9c2b8', glasses: true, wrinkles: true, shoes: '#3a2a26' };
// the eighteen who walk the copy: T-shirts and caps
const SHIRTS = ['#c44140', '#2f6a8a', '#e0b04a', '#3f8a5a', '#d9773a', '#5a5aa8', '#a8452f', '#2a8a8a', '#e9dcc0'];
const CAPS = ['#2f3f5a', '#e9dcc0', '#c44140', '#e0b04a', '#2a2a30'];
const HAIRS = ['short', 'curly', 'tuft', 'side', 'bun'];
export const CREW = Array.from({ length: 18 }, (_, i) => ({
  costume: { kind: 'plain', color: SHIRTS[(i * 4) % SHIRTS.length] },
  ...(i % 3 === 1 ? {} : { hat: 'cap', hatOpt: { color: CAPS[i % CAPS.length] } }),
  hair: HAIRS[i % HAIRS.length], hairColor: ['#1d1614', '#3a2a20', '#6a5040', '#2a1c16'][i % 4],
  ...(i % 5 === 2 ? { beard: 'full', beardColor: '#3a2a20' } : {}),
  ...(i % 4 === 3 ? { skin: '#a8744e' } : i % 7 === 5 ? { skin: '#8f6040' } : {}),
}));

// ---- geometry helpers (from 057) --------------------------------------------------------------------------------------
export function mergeGeometries(list) {
  return mergeRaw(list.map((g0) => {
    const g = g0.index ? g0.toNonIndexed() : g0;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    return g;
  }));
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export const placed = (geo, p, r = [0, 0, 0], s = 1) => { _e.set(...r); _q.setFromEuler(_e); _m.compose(_p.set(...p), _q, typeof s === 'number' ? _s.setScalar(s) : _s.set(...s)); return geo.applyMatrix4(_m); };
export function rod(a, b, r = 0.025, mat = matte('#2a2228', 0.7), seg = 5) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const m = M(cyl(r, len, seg), mat, { cast: false });
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
export function rock(s = 1, seed = 1, color = '#8a8478') {
  const geo = new THREE.DodecahedronGeometry(s, 0), r = rng(seed), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (0.8 + r() * 0.4), p.getY(i) * (0.55 + r() * 0.2), p.getZ(i) * (0.8 + r() * 0.4));
  geo.computeVertexNormals();
  return M(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true }));
}
export function bush(s = 1, seed = 1, greens = ['#5a7a3a', '#6a8a44', '#4f6e34']) {
  const r = rng(seed), g = new THREE.Group();
  for (let i = 0; i < 4; i++) g.add(M(new THREE.IcosahedronGeometry(s * (0.5 + r() * 0.3), 1), new THREE.MeshStandardMaterial({ color: greens[i % 3], roughness: 1, flatShading: true }), { at: [(r() - 0.5) * s, s * 0.4, (r() - 0.5) * s] }));
  return g;
}
// A heightfield over area [x0, z0, x1, z1]: h(x, z) gives the height, col(x, z, y, slope) a colour. userData.groundAt is
// the height of the drawn triangles, so feet and props stand on what is drawn.
export function terrain(area, h, { n = 160, col, seed = 1, rough = 0.95 } = {}) {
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
  const map = canvasTex(256, 256, (cx, W, H) => { cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, W, H); const rr = rng(seed + 9); for (let i = 0; i < 2600; i++) { const k = 200 + rr() * 55; cx.fillStyle = `rgb(${k},${k},${k})`; cx.fillRect(rr() * W, rr() * H, 2 + rr() * 3, 4 + rr() * 6); } }, { repeat: [w / 6, d / 6] });
  const m = M(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map, roughness: rough }), { cast: false });
  const sw = w / n, sd = d / n, hs = new Float32Array((n + 1) * (n + 1));
  for (let iz = 0; iz <= n; iz++) for (let ix = 0; ix <= n; ix++) hs[iz * (n + 1) + ix] = h(x0 + ix * sw, z0 + iz * sd);
  m.userData.groundAt = (x, z) => {
    const fx = Math.min(n - 1e-6, Math.max(0, (x - x0) / sw)), fz = Math.min(n - 1e-6, Math.max(0, (z - z0) / sd));
    const ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz, Hh = (i, k) => hs[k * (n + 1) + i];
    const a = Hh(ix, iz), b = Hh(ix, iz + 1), cc = Hh(ix + 1, iz + 1), dd = Hh(ix + 1, iz);
    return u + v <= 1 ? a + (dd - a) * u + (b - a) * v : cc + (b - cc) * (1 - u) + (dd - cc) * (1 - v);
  };
  return m;
}
export const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

// ---- textures ---------------------------------------------------------------------------------------------------------
// volcanic tuff: a warm brown-grey with dark pits, pale flecks and orange-yellow lichen
export function tuffTex(seed = 1, base = '#86745f') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.14); c.fillStyle = '#' + col.getHexString(); c.globalAlpha = 0.5; c.beginPath(); c.ellipse(r() * w, r() * h, 3 + r() * 16, 2 + r() * 9, r() * 3, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(40,30,28,${0.25 + r() * 0.35})`; c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 3.5, 0, TAU); c.fill(); }
    for (let i = 0; i < 140; i++) { c.fillStyle = `rgba(236,226,206,${0.2 + r() * 0.3})`; c.fillRect(r() * w, r() * h, 2, 2); }
    for (let i = 0; i < 40; i++) { c.fillStyle = ['rgba(214,160,60,0.5)', 'rgba(190,190,120,0.45)', 'rgba(220,120,60,0.4)'][i % 3]; c.beginPath(); c.arc(r() * w, r() * h, 3 + r() * 10, 0, TAU); c.fill(); }
  });
}
// cast concrete: pale grey with tiny air holes and the faint seams of the mould
export function castTex(seed = 2, base = '#a9a8a4') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { col.set(base).offsetHSL(0, 0, (r() - 0.5) * 0.08); c.fillStyle = '#' + col.getHexString(); c.globalAlpha = 0.6; c.beginPath(); c.ellipse(r() * w, r() * h, 4 + r() * 20, 3 + r() * 10, r() * 3, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(60,58,62,${0.3 + r() * 0.4})`; c.beginPath(); c.arc(r() * w, r() * h, 0.8 + r() * 1.8, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(90,88,92,0.35)'; c.lineWidth = 2;
    for (const x of [w * 0.25, w * 0.75]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  });
}
// packed earth with wheel ruts and stones (the test track, the old road)
export function dirtTex(seed = 3, base = '#a8875e', repeat = [1, 1]) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) { col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.16); c.fillStyle = '#' + col.getHexString(); c.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 4); }
    for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(${90 + r() * 40},${80 + r() * 30},${70 + r() * 30},0.7)`; c.beginPath(); c.ellipse(r() * w, r() * h, 2 + r() * 5, 2 + r() * 4, r() * 3, 0, TAU); c.fill(); }
  }, { repeat });
}
export function thatchTex(seed = 4, base = '#b89a5a') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) { col.set(base).offsetHSL((r() - 0.5) * 0.04, (r() - 0.5) * 0.12, (r() - 0.5) * 0.2); c.strokeStyle = '#' + col.getHexString(); c.lineWidth = 1 + r() * 2; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 6, y + 14 + r() * 20); c.stroke(); }
    c.strokeStyle = 'rgba(80,60,30,0.5)'; c.lineWidth = 3;
    for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  });
}

// ---- the moai ---------------------------------------------------------------------------------------------------------
// A moai of height h, standing on y = 0, its face toward +z. A long head with a heavy brow, a long nose, pursed lips and
// a jutting chin; long ears; arms down the sides and long hands across the belly. Options:
//   copy   the grey concrete copy (cast texture, rope collars and knots round the head)
//   base   true: the road moai's D-shaped base (flat back, curved front edge), a scuffed front rim
//   eyes   dark eye sockets under the brow (the statues set up on the platforms)
//   pukao  a red stone topknot
//   stone  the tuff colour; seed varies the texture
// userData: { h, hw (base half width), bf (base front from centre), bd (base back), head: [y of the rope collar],
//             front (z of the face), collar: { L, R, B } points in the model's space }
export function moai({ h = 4, copy = false, base = true, eyes = false, pukao = false, stone = '#86745f', seed = 1, lean = 0 } = {}) {
  const g = new THREE.Group();
  const mat = copy ? new THREE.MeshPhysicalMaterial({ map: castTex(seed), roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.5 }) : mapped(tuffTex(seed, stone), 0.9);
  const dark = matte(copy ? '#6f6e6c' : '#4a3e34', 0.95);
  const bH = base ? 0.06 * h : 0.0, hw = 0.2 * h, bd = 0.1 * h, bf = 0.15 * h;
  if (base) {
    const s = new THREE.Shape();
    s.moveTo(-hw, bd); s.lineTo(hw, bd); // (shape y = -z: the flat back at z = -bd)
    s.absellipse(0, bd, hw, bd + bf, 0, Math.PI, true);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: bH, bevelEnabled: true, bevelThickness: 0.012 * h, bevelSize: 0.012 * h, bevelSegments: 2, curveSegments: 24 });
    geo.rotateX(-Math.PI / 2);
    g.add(M(geo, mat));
    // the scuffed front rim, worn by walking
    const rim = new THREE.EllipseCurve(0, bd, hw * 0.985, (bd + bf) * 0.995, Math.PI * 1.08, Math.PI * 1.92, false);
    const pts = rim.getPoints(28).map((p) => new THREE.Vector3(p.x, bH * 0.25, -p.y));
    g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.014 * h, 6), dark, { cast: false }));
  }
  // body: a rounded block, a little narrower at the bottom, the belly forward
  const W = 0.34 * h, Hb = 0.54 * h, Db = 0.2 * h, y0 = bH;
  const body = rbox(W, Hb, Db, 0.05 * h, 4);
  const bp = body.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const v = (bp.getY(i) + Hb / 2) / Hb;
    bp.setX(i, bp.getX(i) * (0.9 + 0.1 * v));
    if (bp.getZ(i) > 0) bp.setZ(i, bp.getZ(i) * (1 + 0.18 * Math.sin(Math.PI * Math.min(1, v * 1.3))));
  }
  body.computeVertexNormals();
  g.add(M(body, mat, { at: [0, y0 + Hb / 2, 0] }));
  // head, set back on the shoulders and tipped up a little
  const Hh = 0.4 * h, Dh = 0.22 * h, Wh = 0.29 * h, hy = y0 + Hb + Hh / 2 - 0.05 * h, hz = 0.0;
  const top = hy + Hh / 2, front = hz + Dh / 2;
  const head = new THREE.Group();
  head.position.set(0, hy, hz);
  head.rotation.x = -0.05;
  g.add(head);
  const H = (geo, m, x, y, z, o = {}) => head.add(M(geo, m, { at: [x, y - hy, z - hz], ...o }));
  H(rbox(Wh, Hh, Dh, 0.06 * h, 4), mat, 0, hy, hz);
  H(rbox(Wh * 1.04, 0.05 * h, 0.07 * h, 0.02 * h), mat, 0, top - 0.1 * h, front - 0.015 * h); // brow
  H(rbox(0.065 * h, 0.17 * h, 0.08 * h, 0.025 * h), mat, 0, top - 0.21 * h, front + 0.01 * h); // nose
  H(rbox(0.11 * h, 0.04 * h, 0.075 * h, 0.018 * h), mat, 0, top - 0.285 * h, front + 0.01 * h); // nostrils
  H(rbox(0.13 * h, 0.028 * h, 0.05 * h, 0.012 * h), mat, 0, top - 0.33 * h, front + 0.008 * h); // pursed lips
  H(rbox(0.11 * h, 0.006 * h, 0.03 * h, 0.002 * h), dark, 0, top - 0.333 * h, front + 0.03 * h, { cast: false }); // the line of the mouth
  H(rbox(0.22 * h, 0.07 * h, 0.08 * h, 0.03 * h), mat, 0, top - 0.385 * h, front - 0.005 * h); // jutting chin
  for (const s of [1, -1]) {
    H(rbox(0.035 * h, 0.23 * h, 0.075 * h, 0.014 * h), mat, s * (Wh / 2 + 0.01 * h), top - 0.21 * h, hz - 0.01 * h); // long ears
    H(rbox(0.012 * h, 0.12 * h, 0.03 * h, 0.005 * h), dark, s * (Wh / 2 + 0.028 * h), top - 0.2 * h, hz - 0.01 * h, { cast: false });
    if (eyes) H(new THREE.SphereGeometry(1, 16, 10), dark, s * 0.07 * h, top - 0.145 * h, front - 0.004 * h, { scale: [0.055 * h, 0.03 * h, 0.02 * h], cast: false });
    // arms down the sides, forearms and long hands across the belly
    g.add(M(rbox(0.04 * h, 0.32 * h, 0.07 * h, 0.015 * h), mat, { at: [s * (W / 2 - 0.004 * h), y0 + Hb * 0.62, 0.02 * h] }));
    g.add(M(rbox(0.13 * h, 0.035 * h, 0.035 * h, 0.012 * h), mat, { at: [s * (W / 2 - 0.06 * h), y0 + Hb * 0.36, Db / 2 + 0.035 * h], rot: [0, s * 0.25, s * 0.35] }));
    for (let f = 0; f < 4; f++) g.add(M(rbox(0.1 * h, 0.011 * h, 0.016 * h, 0.005 * h), mat, { at: [s * 0.075 * h, y0 + Hb * 0.27 + f * 0.016 * h, Db / 2 + 0.044 * h - f * 0.002 * h], rot: [0, 0, s * (0.08 + f * 0.04)] }));
  }
  g.add(M(new THREE.TorusGeometry(0.014 * h, 0.005 * h, 6, 14), dark, { at: [0, y0 + Hb * 0.18, Db / 2 + 0.035 * h], cast: false })); // navel
  g.add(M(rbox(0.22 * h, 0.012 * h, 0.03 * h, 0.005 * h), mat, { at: [0, y0 + Hb * 0.93, Db / 2 - 0.004 * h] })); // collarbone ridge
  if (pukao) g.add(M(cyl(0.12 * h, 0.1 * h, 22, 0.13 * h), mapped(tuffTex(seed + 7, '#a5523a'), 0.9), { at: [0, top + 0.04 * h, hz - 0.01 * h] }), M(cyl(0.05 * h, 0.02 * h, 16), matte('#8a3e2a', 0.9), { at: [0, top + 0.095 * h, hz] }));
  // the copy: two rope collars round the head, knots where the three ropes are tied
  const collarY = top - 0.17 * h, col = { L: [Wh / 2 + 0.02 * h, collarY, hz], R: [-Wh / 2 - 0.02 * h, collarY, hz], B: [0, collarY + 0.02 * h, hz - Dh / 2 - 0.02 * h] };
  if (copy) {
    const ropeM = matte('#d6b77a', 0.85);
    for (const [dy, s] of [[0, 1.0], [0.05 * h, 0.98]]) {
      const ring = M(new THREE.TorusGeometry(1, 0.012 * h / (Wh * 0.6), 6, 32), ropeM, { at: [0, collarY + dy - hy, hz - hz], rot: [Math.PI / 2, 0, 0], scale: [Wh * 0.56 * s, Dh * 0.6 * s, Wh * 0.56 * s] });
      head.add(ring);
    }
    for (const k of ['L', 'R', 'B']) head.add(M(new THREE.SphereGeometry(0.03 * h, 10, 8), ropeM, { at: [col[k][0], col[k][1] - hy, col[k][2] - hz] }));
  }
  // the collar points follow the head's tilt
  const tilt = (p) => new THREE.Vector3(p[0], p[1] - hy, p[2] - hz).applyEuler(head.rotation).add(head.position).toArray();
  g.userData = { h, hw, bf, bd, bH, front: front + 0.02 * h, top, collar: { L: tilt(col.L), R: tilt(col.R), B: tilt(col.B) } };
  g.rotation.x = lean;
  return g;
}

// ---- the walk -----------------------------------------------------------------------------------------------------------
// The walk as a pure function of time. One rock and step takes P/2 seconds; at t = k * P/2 it is tilted furthest, onto its
// left (+x) edge for even k and its right (-x) edge for odd k. While it is tilted, the lifted side swings forward about the
// edge it stands on: the yaw sweeps from -Y to +Y (even k) or back, and the base centre moves on along +z.
// Returns { k, u, side (+1: on its +x edge), roll (rotation.z), yaw, x, z, avgZ (where a steady walker would be) }.
export function gaitAt(t, { P = 2.44, A = 0.1, Y = 0.24, hw = 0.6 } = {}) {
  const half = P / 2, k = Math.round(t / half), u = (t - k * half) / half;
  const side = k % 2 === 0 ? 1 : -1, psi = Y * Math.sin(Math.PI * u), step = 2 * hw * Math.sin(Y);
  return {
    k, u, side, step,
    roll: -side * A * Math.cos(Math.PI * u),
    yaw: side * psi,
    x: side * hw * (Math.cos(Y) - Math.cos(psi)),
    z: k * step + hw * Math.sin(psi),
    avgZ: (t / half) * step,
  };
}
// The rig: walker (x, z, yaw) > roller (rolls about the edge it stands on) > leaner (tips forward on the curved front
// edge) > the model. set(state) poses it; toPlace(p) turns a point in the model's space into the place's space.
export function walkRig(model, { lean = 0.06 } = {}) {
  const { hw, bf } = model.userData;
  const walker = new THREE.Group(), roller = new THREE.Group(), inner = new THREE.Group(), leaner = new THREE.Group(), leanIn = new THREE.Group();
  walker.add(roller); roller.add(inner); inner.add(leaner); leaner.add(leanIn); leanIn.add(model);
  leaner.position.z = bf * 0.9; leanIn.position.z = -bf * 0.9; leaner.rotation.x = lean;
  const chain = [leanIn, leaner, inner, roller, walker];
  const v = new THREE.Vector3();
  return {
    g: walker, roller, model,
    set(s, ox = 0, oz = 0) {
      walker.position.set(ox + s.x, 0, oz + s.z);
      walker.rotation.y = s.yaw;
      const e = s.side * hw * 0.96;
      roller.position.x = e; inner.position.x = -e;
      roller.rotation.z = s.roll;
    },
    toPlace(p) {
      v.set(...p);
      model.updateMatrix(); v.applyMatrix4(model.matrix);
      for (const o of chain) { o.updateMatrix(); v.applyMatrix4(o.matrix); }
      return [v.x, v.y, v.z];
    },
  };
}

// ---- ropes ------------------------------------------------------------------------------------------------------------
// A rope between two moving ends that sags when slack: userData.set(a, b, sag). n straight pieces along a parabola.
const UNIT = new THREE.CylinderGeometry(1, 1, 1, 6, 1, false);
export function sagRope(r = 0.025, color = '#d6b77a', n = 10, material = null) {
  const g = new THREE.Group(), mat = material || matte(color, 0.85), segs = [], Y = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), d = new THREE.Vector3();
  for (let i = 0; i < n; i++) { const m = M(UNIT, mat, { cast: true }); Object.assign(m.userData, { floats: true, noOcclude: true, noCollide: true }); segs.push(m); g.add(m); }
  g.userData.floats = true;
  const pt = (a, b, sag, f, out, floor = -Infinity) => out.set(a[0] + (b[0] - a[0]) * f, Math.max(floor, a[1] + (b[1] - a[1]) * f - 4 * sag * f * (1 - f)), a[2] + (b[2] - a[2]) * f);
  g.userData.point = (a, b, sag, f) => pt(a, b, sag, f, new THREE.Vector3()).toArray();
  g.userData.set = (a, b, sag = 0, floor = -Infinity) => {
    for (let i = 0; i < n; i++) {
      pt(a, b, sag, i / n, A, floor); pt(a, b, sag, (i + 1) / n, B, floor);
      d.subVectors(B, A); const len = Math.max(1e-4, d.length());
      const m = segs[i];
      m.position.copy(A).add(B).multiplyScalar(0.5);
      m.scale.set(r, len + r, r);
      m.quaternion.setFromUnitVectors(Y, d.multiplyScalar(1 / len));
    }
  };
  return g;
}
// a glowing arrow along `dir` (unit vector) with its tail at the origin, length len: a shaft and a cone
export function glowArrow(len = 1.2, { r = 0.05, color = '#ffd25a', gain = 2.6 } = {}) {
  const g = G(M(cyl(r, len * 0.72, 10), glow(color, gain), { at: [0, len * 0.36, 0], cast: false }), M(new THREE.ConeGeometry(r * 2.6, len * 0.28, 14), glow(color, gain), { at: [0, len * 0.86, 0], cast: false }));
  g.traverse((o) => { o.userData.floats = true; o.userData.noOcclude = true; });
  return g;
}
export const aimAt = (obj, from, dir) => { obj.position.set(...from); obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize()); return obj; };
// a glowing tube through points (lines in the reveal)
export function glowLine(points, { r = 0.025, color = '#7fe0ff', gain = 2.4, closed = false } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.1);
  const m = M(new THREE.TubeGeometry(curve, Math.max(8, points.length * 12), r, 8, closed), glow(color, gain), { cast: false, receive: false });
  m.userData.floats = true; m.userData.noOcclude = true;
  return m;
}

// ---- flying stone chips (closed-form ballistics: a pure function of time) ------------------------------------------------
export function chips({ count = 26, size = 0.05, color = '#86745f' } = {}) {
  const geo = new THREE.TetrahedronGeometry(1, 0), mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true });
  const bursts = [], g = new THREE.Group();
  let im = null;
  const dummy = new THREE.Object3D();
  return {
    g,
    burst(t0, pos, { dir = [0, 0, 1], speed = 2.6, seed = 1, floor = 0 } = {}) {
      const r = rng(seed * 97 + 3), D = new THREE.Vector3(...dir).normalize();
      for (let i = 0; i < count; i++) {
        const v = new THREE.Vector3(r() - 0.5, r() * 0.8 + 0.4, r() - 0.5).normalize().multiplyScalar(0.7).add(D).normalize().multiplyScalar(speed * (0.4 + 0.6 * r()));
        const ty = (v.y + Math.sqrt(v.y * v.y + 2 * 9.8 * Math.max(0, pos[1] - floor))) / 9.8; // when it lands
        bursts.push({ t0, p: pos, v: v.toArray(), ty, s: size * (0.5 + r() * 0.7), spin: [r() * 9, r() * 9, r() * 9], floor });
      }
    },
    update(t) {
      if (!im) { im = new THREE.InstancedMesh(geo, mat, Math.max(1, bursts.length)); im.castShadow = true; im.userData.floats = true; im.frustumCulled = false; g.add(im); }
      bursts.forEach((b, i) => {
        const a = t - b.t0;
        if (a < 0) { dummy.scale.setScalar(1e-5); dummy.position.set(...b.p); }
        else {
          const ta = Math.min(a, b.ty);
          dummy.position.set(b.p[0] + b.v[0] * ta, Math.max(b.floor + b.s * 0.4, b.p[1] + b.v[1] * ta - 4.9 * ta * ta), b.p[2] + b.v[2] * ta);
          dummy.rotation.set(b.spin[0] * ta, b.spin[1] * ta, b.spin[2] * ta);
          dummy.scale.setScalar(b.s);
        }
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
    },
  };
}

// ---- dressing -----------------------------------------------------------------------------------------------------------
export function tentTex(cloth = '#d9cba4', stripe = '#a8673e', panels = 8) {
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = cloth; c.fillRect(0, 0, w, h);
    for (let i = 0; i < panels; i++) { c.fillStyle = 'rgba(80,60,40,0.12)'; c.fillRect((i * w) / panels, 0, 4, h); }
    c.fillStyle = stripe; c.fillRect(0, h - 24, w, 14);
  });
}
// a ridge tent: two sloped canvas sides, end triangles, poles and guy ropes; door toward +z
export function ridgeTent({ w = 2.4, d = 3.0, h = 2.0, cloth = '#cdbb8a', trim = '#8a5a34' } = {}) {
  const g = new THREE.Group(), m = mapped(tentTex(cloth, trim), 0.85, { side: THREE.DoubleSide }), half = w / 2;
  const slope = Math.hypot(half, h), ang = Math.atan2(h, half);
  for (const s of [1, -1]) g.add(M(new THREE.PlaneGeometry(slope, d).rotateX(-Math.PI / 2).rotateZ(-s * ang), m, { at: [s * half / 2, h / 2, 0] }));
  const tri = new THREE.Shape(); tri.moveTo(-half, 0); tri.lineTo(half, 0); tri.lineTo(0, h); tri.closePath();
  g.add(M(new THREE.ShapeGeometry(tri), m, { at: [0, 0, -d / 2] }));
  const flap = new THREE.Shape(); flap.moveTo(-half, 0); flap.lineTo(-0.15, 0); flap.lineTo(0, h); flap.closePath();
  g.add(M(new THREE.ShapeGeometry(flap), m, { at: [0, 0, d / 2] }));
  const pole = matte('#5a3a26', 0.7), ropeM = matte('#c8b088', 0.85);
  for (const z of [-d / 2 - 0.05, d / 2 + 0.05]) g.add(M(cyl(0.03, h + 0.25, 6), pole, { at: [0, (h + 0.25) / 2, z] }));
  g.add(M(cyl(0.025, d + 0.1, 6).rotateX(Math.PI / 2), pole, { at: [0, h, 0] }));
  for (const z of [-d / 2 - 0.05, d / 2 + 0.05]) { const zz = z + Math.sign(z) * 1.2; g.add(rod([0, h + 0.2, z], [0, 0.03, zz], 0.012, ropeM), M(cyl(0.03, 0.3, 5), pole, { at: [0, 0.1, zz] })); }
  for (const s of [1, -1]) for (const z of [-d * 0.3, d * 0.3]) g.add(rod([s * half * 0.6, h * 0.42, z], [s * (half + 1.0), 0.03, z], 0.01, ropeM), M(cyl(0.025, 0.25, 5), pole, { at: [s * (half + 1.0), 0.08, z] }));
  return g;
}
export function logPile(n = 6, seed = 1, len = 2.4, r0 = 0.13) {
  const g = new THREE.Group(), r = rng(seed), mat = matte('#7a5a3a', 0.85), end = matte('#d9b98a', 0.7);
  const rows = [[3, 0], [2, 1], [1, 2]];
  let k = 0;
  for (const [cnt, row] of rows) for (let i = 0; i < cnt && k < n; i++, k++) {
    const z = (i - (cnt - 1) / 2) * r0 * 2.1, y = r0 + row * r0 * 1.75;
    g.add(M(cyl(r0, len + r() * 0.2, 10).rotateZ(Math.PI / 2), mat, { at: [0, y, z] }));
    for (const s of [1, -1]) g.add(M(new THREE.CircleGeometry(r0 * 0.9, 10), end, { at: [s * (len / 2 + 0.1 + 0.002), y, z], rot: [0, s * Math.PI / 2, 0], cast: false }));
  }
  return g;
}
// a sledge of two runners and cross bars (for a statue lying on its back), on y = 0
export function sledge(L = 5, w = 1.6, wood = '#8a6a44') {
  const g = new THREE.Group(), m = mapped(plankTex(wood, 5, 3), 0.75);
  for (const s of [1, -1]) g.add(M(rbox(L, 0.16, 0.18, 0.04), m, { at: [0, 0.08, s * w / 2] }), M(rbox(0.3, 0.16, 0.18, 0.06), m, { at: [L / 2 + 0.1, 0.16, s * w / 2], rot: [0, 0, 0.6] }));
  for (let i = 0; i < 6; i++) g.add(M(rbox(0.14, 0.1, w + 0.25, 0.03), m, { at: [-L / 2 + 0.3 + (i * (L - 0.6)) / 5, 0.2, 0] }));
  return g;
}
// a hare paenga: the boat-shaped house, a long low thatched hull on a kerb of fitted basalt stones, a low door toward +z
export function boatHouse({ L = 9, w = 2.6, h = 2.1, seed = 3 } = {}) {
  const g = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24, a = u * Math.PI; pts.push([Math.cos(a) * L / 2, Math.sin(a)]); }
  // the thatched roof: a half-ellipsoid stretched along x
  const geo = new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2);
  g.add(M(geo, mapped(thatchTex(seed), 0.95), { at: [0, 0.18, 0], scale: [L / 2, h, w / 2] }));
  // the kerb: dressed basalt stones in a pointed oval
  const r = rng(seed), kerb = [];
  for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU; kerb.push(placed(new THREE.BoxGeometry(0.42, 0.22, 0.2), [Math.cos(a) * (L / 2 + 0.08), 0.11, Math.sin(a) * (w / 2 + 0.08)], [0, -a + Math.PI / 2 + (r() - 0.5) * 0.08, 0])); }
  g.add(M(mergeGeometries(kerb), matte('#4a4650', 0.8)));
  // the door: a dark low opening with a tunnel porch
  g.add(M(new THREE.CircleGeometry(0.38, 16, 0, Math.PI), matte('#1a1412', 1), { at: [0.6, 0.2, w / 2 + 0.03], cast: false }));
  g.add(M(new THREE.TorusGeometry(0.4, 0.07, 6, 14, Math.PI), mapped(thatchTex(seed + 1, '#9a7e48'), 0.95), { at: [0.6, 0.2, w / 2 + 0.06] }));
  // a paved terrace of round stones in front
  for (let i = 0; i < 9; i++) g.add(M(new THREE.CylinderGeometry(0.22 + r() * 0.08, 0.24, 0.05, 9), matte('#6a6470', 0.85), { at: [-2.4 + i * 0.6, 0.025, w / 2 + 0.45 + (r() - 0.5) * 0.1] }));
  return g;
}
// a fire pit: a ring of stones round glowing embers (the place adds the flames)
export function firePit(r0 = 0.45, seed = 5) {
  const g = new THREE.Group(), r = rng(seed);
  for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; const s = rock(0.13 + r() * 0.04, seed + i, '#5a5660'); s.position.set(Math.cos(a) * r0, 0.07, Math.sin(a) * r0); g.add(s); }
  g.add(M(new THREE.CircleGeometry(r0 * 0.85, 18), glow('#ff7a2a', 1.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.02, 0], cast: false }));
  for (let i = 0; i < 4; i++) g.add(M(cyl(0.05, 0.6, 7).rotateZ(Math.PI / 2), matte('#3a2a20', 0.9), { at: [0, 0.07 + i * 0.02, 0], rot: [0, (i / 4) * Math.PI, 0.05] }));
  return g;
}
// a cement mixer on two wheels: a tipped orange drum with ribs, a frame and a motor box
export function mixer() {
  const g = new THREE.Group(), o = paint('#e0762a'), fr = paint('#2f3f5a', { roughness: 0.4 });
  const drum = G(M(lathe([[0, -0.45], [0.36, -0.42], [0.42, -0.1], [0.4, 0.15], [0.22, 0.45], [0.2, 0.5], [0, 0.5]], 24), o));
  for (const y of [-0.2, 0.05]) drum.add(M(band(0.415, 0.05, 0.015, 24), paint('#c25a1a'), { at: [0, y, 0] }));
  drum.add(M(new THREE.CircleGeometry(0.19, 18), matte('#3a3436', 1), { at: [0, 0.505, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  at(drum, 0, 1.05, 0); drum.rotation.x = 0.7; g.add(drum);
  g.add(M(rbox(0.3, 0.9, 0.12, 0.02), fr, { at: [0, 0.6, -0.35] }), M(rbox(0.36, 0.3, 0.34, 0.03), paint('#2a8a5a'), { at: [0, 0.4, -0.55] }));
  for (const s of [1, -1]) g.add(M(new THREE.TorusGeometry(0.2, 0.07, 8, 16), matte('#1d1c22', 0.8), { at: [s * 0.4, 0.22, -0.4], rot: [0, Math.PI / 2, 0] }), M(cyl(0.07, 0.05, 10).rotateZ(Math.PI / 2), steel(), { at: [s * 0.42, 0.22, -0.4] }));
  g.add(M(cyl(0.03, 0.9, 8).rotateZ(Math.PI / 2), steel(), { at: [0, 0.22, -0.4] }), M(rbox(0.05, 0.05, 0.9, 0.01), fr, { at: [0, 0.45, 0.15], rot: [0.35, 0, 0] }));
  return g;
}
export function wheelbarrow(color = '#3f8a5a') {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [0.28, 0.02], [0.36, 0.3], [0.38, 0.32], [0, 0.32]], 4).rotateY(Math.PI / 4), paint(color), { at: [0, 0.32, 0], scale: [1.1, 1, 1.5] }));
  g.add(M(new THREE.TorusGeometry(0.17, 0.05, 8, 16), matte('#1d1c22', 0.8), { at: [0, 0.18, 0.75], rot: [0, Math.PI / 2, 0] }));
  for (const s of [1, -1]) g.add(M(cyl(0.022, 1.5, 6).rotateX(Math.PI / 2), steel(), { at: [s * 0.24, 0.4, -0.05], rot: [-0.18, 0, 0] }), M(cyl(0.02, 0.32, 6), steel(), { at: [s * 0.22, 0.16, -0.25] }));
  return g;
}
export function sack(seed = 1, color = '#d9cfb8', label = 'CEMENT') {
  const r = rng(seed), g = new THREE.Group();
  g.add(M(rbox(0.62, 0.18, 0.42, 0.08), matte(color, 0.9), { at: [0, 0.09, 0], rot: [0, (r() - 0.5) * 0.2, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.34, 0.14), mapped(signTex([label], { w: 256, h: 104, bg: '#c44140', fg: '#f4efe2', border: null }), 0.8), { at: [0, 0.181, 0], rot: [-Math.PI / 2, 0, (r() - 0.5) * 0.2], cast: false }));
  return g;
}
// scaffold tower: four poles, ledgers, planks, a ladder
export function scaffold(w = 1.6, d = 1.2, h = 3.4) {
  const g = new THREE.Group(), p = steel(0.3), yel = paint('#e2a52c');
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(M(cyl(0.03, h, 8), p, { at: [x * w / 2, h / 2, z * d / 2] }), M(rbox(0.16, 0.03, 0.16, 0.01), yel, { at: [x * w / 2, 0.015, z * d / 2] }));
  for (const y of [1.1, 2.2, h - 0.05]) {
    for (const s of [1, -1]) g.add(M(cyl(0.025, w, 6).rotateZ(Math.PI / 2), p, { at: [0, y, s * d / 2] }), M(cyl(0.025, d, 6).rotateX(Math.PI / 2), p, { at: [s * w / 2, y, 0] }));
  }
  g.add(M(rbox(w + 0.1, 0.05, d, 0.01), mapped(plankTex('#b98a55', 9, 4), 0.8), { at: [0, 2.24, 0] }));
  g.add(M(cyl(0.02, Math.hypot(w, 2.2), 6), p, { at: [0, 1.1, -d / 2], rot: [0, 0, Math.atan2(w, 2.2)] }));
  return g;
}
// a mould half: a box of plywood ribs, open toward +z, showing the hollow of the statue's side
export function mouldHalf(h = 3, seed = 4) {
  const g = new THREE.Group(), ply = mapped(plankTex('#c9a874', seed, 5), 0.8), rib = paint('#e2a52c', { roughness: 0.5 });
  g.add(M(rbox(1.3, h, 0.08, 0.02), ply, { at: [0, h / 2, -0.35] }));
  for (const s of [1, -1]) g.add(M(rbox(0.08, h, 0.7, 0.02), ply, { at: [s * 0.62, h / 2, 0] }));
  for (let i = 0; i < 5; i++) g.add(M(rbox(1.42, 0.07, 0.86, 0.02), rib, { at: [0, 0.2 + (i * (h - 0.4)) / 4, -0.02] }));
  g.add(M(rbox(1.1, h * 0.92, 0.05, 0.02), matte('#8f8e8a', 0.9), { at: [0, h * 0.47, -0.3] }));
  return g;
}
// a surveyor's tripod with a level on top
export function tripodLevel() {
  const g = new THREE.Group(), wood = paint('#c9a050', { roughness: 0.5 });
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.3; g.add(rod([0, 1.35, 0], [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], 0.022, wood)); }
  g.add(M(cyl(0.09, 0.05, 14), brass(0.3), { at: [0, 1.38, 0] }), M(rbox(0.12, 0.12, 0.34, 0.02), paint('#e2a52c'), { at: [0, 1.48, 0] }), M(cyl(0.035, 0.1, 10).rotateX(Math.PI / 2), matte('#1d1c22'), { at: [0, 1.5, 0.2] }));
  return g;
}
// a measuring staff, striped every 10 cm in red and white, standing on y = 0
export function staff(h = 3.2) {
  const t = canvasTex(32, 512, (c, w, hh) => { for (let i = 0; i < 32; i++) { c.fillStyle = i % 2 ? '#f4efe2' : '#c44140'; c.fillRect(0, (i * hh) / 32, w, hh / 32 + 1); } c.fillStyle = '#1d1c22'; for (let i = 0; i < 32; i += 10) c.fillRect(0, hh - (i * hh) / 32 - 3, w, 3); });
  return G(M(rbox(0.06, h, 0.04, 0.01), mapped(t, 0.5), { at: [0, h / 2, 0] }), M(rbox(0.16, 0.04, 0.16, 0.01), iron(), { at: [0, 0.02, 0] }));
}
// a marker flag on a thin pole
export function flag(color = '#e0453a', h = 1.2, seed = 1) {
  const f = M(new THREE.PlaneGeometry(0.32, 0.2), matte(color, 0.7, { side: THREE.DoubleSide }), { at: [0.16, h - 0.12, 0], rot: [0, (rng(seed)() - 0.5) * 0.4, 0] });
  return G(M(cyl(0.012, h, 5), steel(0.4), { at: [0, h / 2, 0] }), f);
}
// a water cooler on a crate, a coil of spare rope, a clipboard
export function cooler(color = '#2f6a8a') {
  return G(M(rbox(0.5, 0.5, 0.5, 0.05), mapped(plankTex('#a9855a', 11, 4), 0.8), { at: [0, 0.25, 0] }), M(cyl(0.18, 0.4, 20), paint(color), { at: [0, 0.7, 0] }), M(cyl(0.19, 0.05, 20), paint('#f4efe2'), { at: [0, 0.92, 0] }), M(rbox(0.06, 0.05, 0.05, 0.01), paint('#c44140'), { at: [0, 0.6, 0.19] }));
}
export function ropeCoil(r0 = 0.3, color = '#d6b77a') {
  const g = new THREE.Group(), m = matte(color, 0.85);
  for (let i = 0; i < 5; i++) g.add(M(new THREE.TorusGeometry(r0 - i * 0.012, 0.025, 6, 22), m, { at: [0, 0.025 + i * 0.045, 0], rot: [Math.PI / 2, 0, i * 0.4] }));
  return g;
}
export function clipboard() {
  const t = canvasTex(128, 176, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a3440'; for (let y = 30; y < h - 10; y += 14) c.fillRect(12, y, w - 24 - (y % 3) * 8, 4); });
  return G(M(rbox(0.24, 0.32, 0.015, 0.006), paint('#8a5a34', { roughness: 0.5 }), { at: [0, 0, 0] }), M(new THREE.PlaneGeometry(0.21, 0.27), mapped(t, 0.8), { at: [0, -0.015, 0.009], cast: false }), M(rbox(0.1, 0.03, 0.025, 0.008), steel(), { at: [0, 0.15, 0.01] }));
}
export { TAU };
