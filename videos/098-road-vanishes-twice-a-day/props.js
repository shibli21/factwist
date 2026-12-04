// 098: the video's own props and shared helpers: the tide, the terrain, the causeway road, posts, the refuge tower, the
// tide dial and gauge, the barrier, a toy bicycle, gulls, houses, a lighthouse and a beached boat.
// Everything is a pure function of time. Distances are in metres, but the causeway is drawn 600 m long (the real one is
// about 4 km): at toy scale a longer road would only be more empty sand.
import * as THREE from 'three';
import { paint, matte, brass, steel, iron, glass, glow, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, G, rbox, cyl, lathe, signTex, ladder, rng, scatter } from '@kit/toy/parts.js';
import { hullGeometry, bandTex } from '@kit/toy/hull.js';

export const sm = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
// keys [[t, value], ...]: smooth steps between neighbouring keys (a pure function of t)
export function keyed(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, va] = keys[i], [b, vb] = keys[i + 1];
    if (t <= b) return va + (vb - va) * sm((t - a) / (b - a));
  }
  return keys[keys.length - 1][1];
}

export const ROAD_L = 600, RW = 7.2, ROAD_Y = 0.35;
// the height of the road top along the causeway: flat on the flats, up a ramp at each end
export const roadY = (x) => ROAD_Y + 6 * sm((-8 - x) / 30) + 6 * sm((x - ROAD_L - 8) / 30);

// ---------------------------------------------------------------- terrain
const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
const depthAt = (z) => Math.max(0, Math.abs(z) - 19) * 0.09; // the sea floor falls away from the sand corridor
export function terrainH(x, z) {
  const k = depthAt(z);
  const wob = 0.05 * Math.sin(x * 0.21 + z * 0.13) + 0.05 * Math.sin(x * 0.047 - z * 0.31) - 0.12 * Math.max(0, Math.sin(z * 0.045 + 1.3)) ** 3;
  const west = sm((-8 - x) / 30);
  const mask = (1 - sm((Math.abs(z) - 190) / 70)) * (1 - sm((x - 900) / 70));
  const east = sm((x - ROAD_L - 8) / 30) * mask;
  const sea = x > 900 ? -5 * sm((x - 900) / 90) : 0;
  return -k + (6 + k) * Math.max(west, east) + wob * (1 - Math.max(west, east)) + sea;
}
// the sand flats, the mainland and the island: one glossy wet-sand sheet with grass on the high ground
export function makeTerrain() {
  const x0 = -500, x1 = 1000, z0 = -330, z1 = 330, dx = 5, dz = 5;
  const nx = (x1 - x0) / dx, nz = (z1 - z0) / dz;
  const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
  geo.rotateX(-Math.PI / 2);
  geo.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  const sand = new THREE.Color('#bba67f'), wet = new THREE.Color('#9d8963'), deep = new THREE.Color('#7f7457'), grass = new THREE.Color('#86a252'), rock = new THREE.Color('#9a9484');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = terrainH(x, z);
    p.setY(i, h);
    const n = hash(Math.round(x / 5), Math.round(z / 5)) * 0.5 + 0.5 * Math.sin(x * 0.05 + z * 0.11);
    c.copy(sand).lerp(wet, 0.45 + 0.35 * n).lerp(deep, sm((-h - 0.4) / 2.5));
    c.lerp(grass, sm((h - 0.25) / 1.4));
    if (h > 5.5 && n > 0.5) c.lerp(rock, 0.25);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const m = M(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, envMapIntensity: 1.1 }), { cast: false });
  return m;
}
// a flat sheet of wet sand for the places that do not need a whole coast
export function makeSandSheet(w = 800, d = 800, y = 0, seed = 3) {
  const geo = new THREE.PlaneGeometry(w, d, Math.round(w / 4), Math.round(d / 4));
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  const a = new THREE.Color('#bba67f'), b = new THREE.Color('#9d8963');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setY(i, y + 0.05 * Math.sin(x * 0.21 + z * 0.13 + seed) + 0.05 * Math.sin(x * 0.047 - z * 0.31));
    const n = hash(Math.round(x / 4) + seed, Math.round(z / 4)) * 0.5 + 0.5 * Math.sin(x * 0.05 + z * 0.11);
    c.copy(a).lerp(b, 0.4 + 0.4 * n);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return M(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0, envMapIntensity: 1.1 }), { cast: false });
}

// ---------------------------------------------------------------- the road
let _asph;
export const asphaltTex = () => _asph || (_asph = canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#3c3c45'; c.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 2600; i++) { const v = 40 + r() * 46; c.fillStyle = `rgb(${v},${v},${v + 6})`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
}, { repeat: [4, 1] }));
const ASPH = () => mapped(asphaltTex(), 0.7);
const KERB = () => matte('#d8d2c2', 0.7);
const WHITE = () => matte('#f2efe4', 0.6);

// one built chunk of the flat causeway (len m along x, its top at local y = 0): slab, footing, kerbs, edge lines, centre dashes
export function makeRoadChunk(len = 20) {
  const g = new THREE.Group();
  const a = ASPH(); a.map = a.map.clone(); a.map.needsUpdate = true; a.map.repeat.set(len / 12, 1);
  g.add(M(rbox(len, 0.5, RW, 0.05), a, { at: [0, -0.25, 0] }));
  g.add(M(rbox(len + 0.1, 0.9, RW + 1.2, 0.08), matte('#8a8576', 0.9), { at: [0, -0.8, 0] })); // the stone footing in the sand
  for (const s of [-1, 1]) {
    g.add(M(rbox(len, 0.3, 0.5, 0.05), KERB(), { at: [0, 0.06, s * (RW / 2 + 0.05)] }));
    g.add(M(rbox(len, 0.015, 0.14, 0.004), WHITE(), { at: [0, 0.012, s * (RW / 2 - 0.45)], cast: false }));
  }
  for (let i = 0; i < 2; i++) g.add(M(rbox(4, 0.015, 0.2, 0.004), WHITE(), { at: [-len / 4 + i * (len / 2), 0.012, 0], cast: false }));
  return g;
}

// a strip that follows the road height between x ranges: for the ramps at each end
function strip(ranges, za, zb, dy, step = 2) {
  const pos = [], idx = [], uv = [];
  let n = 0;
  for (const [xa, xb] of ranges) {
    const segs = Math.max(1, Math.ceil((xb - xa) / step));
    for (let i = 0; i <= segs; i++) {
      const x = xa + ((xb - xa) * i) / segs, y = roadY(x) + dy;
      pos.push(x, y, za, x, y, zb); uv.push(x / 12, 0, x / 12, 1);
      if (i > 0) { const k = n + (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    n += (segs + 1) * 2;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const wallStrip = (xa, xb, z, h, step = 2) => {
  const pos = [], idx = [];
  const segs = Math.ceil((xb - xa) / step);
  for (let i = 0; i <= segs; i++) { const x = xa + ((xb - xa) * i) / segs, y = roadY(x); pos.push(x, y, z, x, y - h, z); if (i) { const k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
// the road on the mainland ramp and the island ramp (already there at the start: the road to the sea, and from the sea)
export function makeRampRoad(xa, xb) {
  const g = new THREE.Group();
  g.add(M(strip([[xa, xb]], -RW / 2, RW / 2, 0), mapped(asphaltTex(), 0.7, { side: THREE.DoubleSide }), { cast: false }));
  const dashes = [];
  for (let x = xa; x < xb - 4; x += 9) dashes.push([x, x + 4]);
  g.add(M(strip(dashes, -0.1, 0.1, 0.012, 1), WHITE(), { cast: false }));
  for (const s of [-1, 1]) {
    g.add(M(strip([[xa, xb]], s * (RW / 2 - 0.45) - 0.07, s * (RW / 2 - 0.45) + 0.07, 0.012), WHITE(), { cast: false }));
    g.add(M(strip([[xa, xb]], s * (RW / 2) - 0.25, s * (RW / 2) + 0.25, 0.1), KERB()));
    g.add(M(wallStrip(xa, xb, s * (RW / 2 + 0.6), 0.8), matte('#8a8576', 0.9, { side: THREE.DoubleSide })));
  }
  return g;
}
// a causeway marker post: a wooden pole with a white band, a yellow band and a cap
export function makePost(h = 3.6) {
  const g = new THREE.Group();
  g.add(M(cyl(0.13, h, 8, 0.1), matte('#7a5a3c', 0.9), { at: [0, h / 2, 0] }));
  g.add(M(cyl(0.145, 0.32, 8), paint('#f2efe4', { roughness: 0.5 }), { at: [0, h - 0.75, 0] }));
  g.add(M(cyl(0.145, 0.32, 8), paint('#f0b83a', { roughness: 0.5 }), { at: [0, h - 1.2, 0] }));
  g.add(M(new THREE.SphereGeometry(0.15, 10, 8), paint('#c93a35'), { at: [0, h + 0.03, 0] }));
  return g;
}

// ---------------------------------------------------------------- the refuge tower
export function makeRefugeTower(H = 5.2) {
  const g = new THREE.Group();
  const timber = matte('#8a6a48', 0.85), yel = paint('#f0b83a', { roughness: 0.4 }), blk = matte('#25232a', 0.7), orange = paint('#e8742a', { roughness: 0.35 }), conc = matte('#a9a597', 0.9);
  g.add(M(rbox(4.0, 0.5, 4.0, 0.06), conc, { at: [0, 0.25, 0] }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.add(M(cyl(0.16, H, 10), timber, { at: [sx * 1.4, H / 2 + 0.4, sz * 1.4] }));
    for (let k = 0; k < 5; k++) g.add(M(cyl(0.165, 0.26, 10), k % 2 ? blk : yel, { at: [sx * 1.4, 0.7 + k * 0.5, sz * 1.4] }));
  }
  const brace = (a, b) => { // an X brace between two points
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B);
    const m = M(rbox(0.12, len, 0.1, 0.02), timber);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    return m;
  };
  for (const s of [-1, 1]) {
    for (const [y0, y1] of [[0.6, 2.6], [2.6, 4.6]]) {
      g.add(brace([-1.4, y0, s * 1.4], [1.4, y1, s * 1.4]), brace([1.4, y0, s * 1.4], [-1.4, y1, s * 1.4]));
      g.add(brace([s * 1.4, y0, -1.4], [s * 1.4, y1, 1.4]), brace([s * 1.4, y0, 1.4], [s * 1.4, y1, -1.4]));
    }
  }
  const top = H + 0.4;
  g.add(M(rbox(3.6, 0.22, 3.6, 0.04), matte('#a07a4e', 0.8), { at: [0, top, 0] })); // deck
  for (const s of [-1, 1]) { // rails
    g.add(M(rbox(3.6, 0.08, 0.08, 0.02), steel(0.3), { at: [0, top + 0.95, s * 1.75] }), M(rbox(0.08, 0.08, 3.6, 0.02), steel(0.3), { at: [s * 1.75, top + 0.95, 0] }));
    for (let i = -1; i <= 1; i++) g.add(M(cyl(0.025, 0.9, 6), steel(0.3), { at: [i * 1.5, top + 0.55, s * 1.75] }), M(cyl(0.025, 0.9, 6), steel(0.3), { at: [s * 1.75, top + 0.55, i * 1.5] }));
  }
  // a small cabin: orange walls, a roof, a window and a door, a sign, a beacon
  g.add(M(rbox(2.0, 1.5, 1.8, 0.06), orange, { at: [-0.5, top + 0.86, -0.3] }));
  g.add(M(rbox(2.4, 0.16, 2.2, 0.05), paint('#27406b'), { at: [-0.5, top + 1.68, -0.3] }));
  g.add(M(new THREE.ConeGeometry(1.7, 0.7, 4), paint('#27406b'), { at: [-0.5, top + 2.1, -0.3], rot: [0, Math.PI / 4, 0] }));
  g.add(M(rbox(0.8, 0.6, 0.06, 0.02), glass('#bfe0ee', 0.5), { at: [-0.5, top + 1.0, 0.62], cast: false }));
  g.add(M(rbox(0.5, 1.1, 0.06, 0.02), matte('#3a2a20', 0.8), { at: [0.2, top + 0.8, 0.62] }));
  g.add(M(rbox(1.5, 0.7, 0.06, 0.03), mapped(signTex(['REFUGE'], { w: 512, h: 192, bg: '#f2efe4', fg: '#c93a35', border: '#c93a35' }), 0.5), { at: [-0.5, top + 1.5, 0.63], cast: false }));
  g.add(M(cyl(0.05, 0.5, 8), steel(0.3), { at: [-0.5, top + 2.75, -0.3] }), M(new THREE.SphereGeometry(0.16, 12, 10), glow('#ff6a3a', 4), { at: [-0.5, top + 3.1, -0.3], cast: false }));
  g.add(M(new THREE.TorusGeometry(0.28, 0.07, 10, 20), matte('#e8402f', 0.5), { at: [1.1, top + 0.9, 1.78], rot: [0, 0, 0] })); // life ring
  g.add(M(rbox(0.5, 0.5, 0.35, 0.05), paint('#f0b83a'), { at: [0.9, top + 0.35, -1.2] }), M(rbox(0.4, 0.2, 0.3, 0.04), matte('#c93a35', 0.6), { at: [0.9, top + 0.7, -1.2] })); // a supplies box
  // the ladder up the +z face
  const l = ladder(H + 0.1, 0.7, 14, steel(0.3));
  l.position.set(0.9, 0.45, 1.62);
  g.add(l);
  g.userData.top = top;
  return g;
}

// ---------------------------------------------------------------- the tide dial and the gauge
// the dial: a round clock face on a post. The green arc is the window when the road is open.
let _dial;
const dialTex = () => _dial || (_dial = canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = '#f6efe0'; c.fillRect(0, 0, w, h);
  c.translate(w / 2, h / 2);
  c.lineWidth = 46; c.lineCap = 'butt';
  c.strokeStyle = '#d4503f'; c.beginPath(); c.arc(0, 0, 190, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#49c46c'; c.beginPath(); c.arc(0, 0, 190, -Math.PI / 2 - 0.9, -Math.PI / 2 + 0.9); c.stroke(); // the open window, round the top
  c.strokeStyle = '#1b1b24'; c.lineWidth = 8;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * 140, Math.sin(a) * 140); c.lineTo(Math.cos(a) * 160, Math.sin(a) * 160); c.stroke(); }
}));
export function makeDial() {
  const g = new THREE.Group();
  g.add(M(cyl(0.16, 3.8, 12), steel(0.3), { at: [0, 1.9, 0] }));
  g.add(M(cyl(1.75, 0.34, 40), paint('#27406b'), { at: [0, 4.0, 0], rot: [Math.PI / 2, 0, 0] }));
  const face = M(new THREE.CircleGeometry(1.55, 48), mapped(dialTex(), 0.5), { at: [0, 4.0, 0.18], cast: false });
  g.add(face);
  const hand = new THREE.Group();
  hand.position.set(0, 4.0, 0.24);
  hand.add(M(rbox(0.14, 1.25, 0.06, 0.02), matte('#1b1b24', 0.5), { at: [0, 0.55, 0], cast: false }));
  hand.add(M(cyl(0.14, 0.1, 14), brass(0.2), { rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(hand);
  g.userData.hand = hand;
  return g;
}
let _gauge;
const gaugeTex = () => _gauge || (_gauge = canvasTex(128, 768, (c, w, h) => {
  c.fillStyle = '#f2efe4'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#c93a35' : '#27406b'; c.fillRect(0, h - (i + 1) * (h / 6), w, h / 6 * 0.5); }
}));
export function makeGauge(H = 6.4) { // a tall tide pole: one band per metre
  const g = new THREE.Group();
  g.add(M(rbox(0.5, H, 0.3, 0.04), mapped(gaugeTex(), 0.5), { at: [0, H / 2, 0] }));
  g.add(M(rbox(1.2, 0.5, 1.2, 0.05), matte('#8a8576', 0.9), { at: [0, 0.05, 0] }));
  return g;
}
// a barrier arm across the road: its pivot post, a red-and-white arm that swings up, and a red / green lamp
let _stripe;
const stripeTex = () => _stripe || (_stripe = canvasTex(256, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f2efe4' : '#d4503f'; c.fillRect(i * 32, 0, 32, h); } }));
export function makeBarrier() {
  const g = new THREE.Group();
  g.add(M(rbox(0.7, 1.5, 0.7, 0.06), paint('#27406b'), { at: [0, 0.75, 0] }));
  const arm = new THREE.Group();
  arm.position.set(0, 1.25, 0);
  arm.add(M(rbox(RW + 0.6, 0.22, 0.16, 0.03), mapped(stripeTex(), 0.5), { at: [-(RW + 0.6) / 2 - 0.2, 0, 0] }));
  g.add(arm);
  const red = M(new THREE.SphereGeometry(0.16, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff3a2a').multiplyScalar(3) }), { at: [0, 1.82, 0.36], cast: false });
  const green = M(new THREE.SphereGeometry(0.16, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color('#3aff7a').multiplyScalar(3) }), { at: [0, 1.82, 0.36], cast: false });
  g.add(M(rbox(0.36, 0.7, 0.3, 0.04), matte('#17161c', 0.6), { at: [0, 1.82, 0.28] }), red, green);
  g.userData = { arm, red, green };
  return g;
}

// ---------------------------------------------------------------- a toy bicycle (no rider), along +x, origin at the middle of its frame box
export function makeBike(color = '#d4503f', trim = '#f2efe4') {
  const g = new THREE.Group();
  const frame = paint(color, { roughness: 0.3 }), tyre = matte('#1d1c22', 0.85), rim = steel(0.2);
  const WR = 0.36, Y = -0.45 + WR; // wheel centre height from the box centre
  const bar = (a, b, r = 0.03, mat = frame) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B);
    const m = M(cyl(r, len, 8), mat);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    return m;
  };
  const wheels = [];
  for (const x of [-0.62, 0.62]) {
    const w = new THREE.Group();
    w.position.set(x, Y, 0);
    w.add(M(new THREE.TorusGeometry(WR, 0.04, 8, 28), tyre), M(new THREE.TorusGeometry(WR - 0.04, 0.012, 6, 28), rim));
    for (let i = 0; i < 6; i++) w.add(M(cyl(0.006, WR * 2 - 0.08, 4), rim, { rot: [0, 0, (i / 6) * Math.PI], cast: false }));
    w.add(M(cyl(0.035, 0.1, 10), steel(0.2), { rot: [Math.PI / 2, 0, 0], cast: false }));
    g.add(w);
    wheels.push(w);
  }
  const bb = [0.0, Y - 0.05, 0], seat = [-0.28, Y + 0.62, 0], head = [0.46, Y + 0.6, 0], rear = [-0.62, Y, 0], front = [0.62, Y, 0];
  g.add(bar(bb, seat), bar(bb, head), bar(seat, head), bar(seat, rear), bar(bb, rear), bar(head, front, 0.025, steel(0.3)));
  g.add(bar([0.46, Y + 0.6, 0], [0.5, Y + 0.72, 0], 0.03, steel(0.3)), bar([0.5, Y + 0.72, -0.24], [0.5, Y + 0.72, 0.24], 0.022, matte('#25232a', 0.6)));
  g.add(M(rbox(0.3, 0.07, 0.14, 0.03), matte('#25232a', 0.6), { at: [seat[0] - 0.02, seat[1] + 0.05, 0] }));
  g.add(M(cyl(0.1, 0.03, 14), steel(0.3), { at: [bb[0], bb[1], 0.05], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(M(rbox(0.2, 0.2, 0.2, 0.04), paint(trim, { roughness: 0.4 }), { at: [0.52, Y + 0.55, 0], cast: false }));
  g.userData.wheels = wheels;
  return g;
}

// ---------------------------------------------------------------- dressing
export function makeGull() {
  const g = new THREE.Group();
  const white = paint('#f6f4ee', { roughness: 0.5 }), grey = matte('#9aa3ad', 0.7);
  g.add(M(new THREE.SphereGeometry(0.45, 14, 10), white, { scale: [1.5, 0.7, 0.7], cast: false }));
  g.add(M(new THREE.SphereGeometry(0.22, 12, 10), white, { at: [0.62, 0.1, 0], cast: false }), M(new THREE.ConeGeometry(0.06, 0.26, 8), matte('#f0a83a', 0.6), { at: [0.87, 0.07, 0], rot: [0, 0, -Math.PI / 2], cast: false }));
  g.add(M(rbox(0.5, 0.05, 0.3, 0.02), grey, { at: [-0.62, 0.03, 0], scale: [1, 1, 1], cast: false }));
  const wings = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Group();
    w.position.set(0.05, 0.1, s * 0.2);
    w.add(M(rbox(0.5, 0.045, 1.1, 0.02), white, { at: [0, 0, s * 0.55], cast: false }), M(rbox(0.3, 0.046, 0.4, 0.02), grey, { at: [-0.05, 0, s * 1.2], cast: false }));
    g.add(w);
    wings.push([w, s]);
  }
  g.userData.flap = (t, ph = 0) => { for (const [w, s] of wings) w.rotation.x = s * (0.5 * Math.sin(t * 7 + ph) + 0.15); };
  return g;
}

export function makeHouse({ wall = '#f1e8d2', roof = '#c2553d', w = 7, d = 6, h = 3.4 } = {}) {
  const g = new THREE.Group();
  g.add(M(rbox(w, h, d, 0.08), paint(wall, { roughness: 0.55, clearcoat: 0.2 }), { at: [0, h / 2, 0] }));
  const prism = new THREE.Shape();
  prism.moveTo(-d / 2 - 0.5, 0); prism.lineTo(d / 2 + 0.5, 0); prism.lineTo(0, h * 0.5); prism.closePath();
  const rg = new THREE.ExtrudeGeometry(prism, { depth: w + 0.8, bevelEnabled: false });
  rg.translate(0, 0, -(w + 0.8) / 2); rg.rotateY(Math.PI / 2);
  g.add(M(rg, paint(roof, { roughness: 0.5 }), { at: [0, h, 0] }));
  g.add(M(rbox(0.9, 1.9, 0.1, 0.02), matte('#3a4a6a', 0.7), { at: [0, 0.95, d / 2 + 0.02] }));
  for (const x of [-w * 0.3, w * 0.3]) g.add(M(rbox(0.9, 0.9, 0.08, 0.02), glass('#bfe0ee', 0.6), { at: [x, h * 0.6, d / 2 + 0.02], cast: false }), M(rbox(1.15, 0.12, 0.14, 0.02), matte('#f6f1e4', 0.6), { at: [x, h * 0.6 - 0.5, d / 2 + 0.05], cast: false }));
  g.add(M(rbox(0.6, 1.2, 0.6, 0.04), matte('#a8644a', 0.8), { at: [w * 0.28, h + h * 0.35, -d * 0.2] }));
  return g;
}

export function makeLighthouse(H = 30) {
  const g = new THREE.Group();
  const stripes = [[3.2, 0], [3.0, H * 0.2], [2.8, H * 0.4], [2.6, H * 0.6], [2.4, H * 0.8]];
  for (let i = 0; i < 4; i++) {
    const y0 = (i / 4) * H * 0.86, y1 = ((i + 1) / 4) * H * 0.86, r0 = 3.4 - i * 0.28, r1 = 3.4 - (i + 1) * 0.28;
    g.add(M(new THREE.CylinderGeometry(r1, r0, y1 - y0, 28), paint(i % 2 ? '#c93a35' : '#f6f2ea', { roughness: 0.4 }), { at: [0, (y0 + y1) / 2 + 0.5, 0] }));
  }
  const top = H * 0.86 + 0.5;
  g.add(M(cyl(3.0, 0.4, 28), iron(0.4), { at: [0, top + 0.2, 0] }));
  g.add(M(cyl(1.7, 3.0, 20), glass('#ffe9a8', 0.6), { at: [0, top + 1.9, 0], cast: false }), M(new THREE.SphereGeometry(0.9, 14, 10), glow('#ffd98a', 4), { at: [0, top + 1.9, 0], cast: false }));
  g.add(M(new THREE.ConeGeometry(2.2, 1.8, 20), paint('#27406b'), { at: [0, top + 4.2, 0] }), M(cyl(0.1, 1.0, 6), steel(0.3), { at: [0, top + 5.6, 0] }));
  g.add(M(rbox(8, 0.8, 8, 0.1), matte('#8a8576', 0.9), { at: [0, 0.4, 0] }));
  return g;
}

// a beached fishing boat along x with its keel at y = 0; rolls a little. userData.floats: it lifts when the tide arrives.
export function makeFishingBoat({ hull = '#2f6fa8', cabin = '#f6efe0', L = 8 } = {}) {
  const g = new THREE.Group();
  const half = 1.3;
  const taper = (u) => (u > 0.8 ? 1 - Math.pow((u - 0.8) / 0.2, 2) * 0.85 : 1);
  const h = hullGeometry({ L, half: (u) => half * taper(u), top: (u) => 1.0 + 0.3 * Math.pow(u, 3), keel: (u) => 0.0 + 0.15 * u, fullness: 0.5, camber: 0.05 });
  g.add(M(h.geo, paint('#ffffff', { map: bandTex(h.ymin, h.ymax, [[-9, '#1b1a22'], [0.1, hull], [1.1, '#f2efe4']]), side: THREE.DoubleSide })));
  g.add(M(h.deck, matte('#a07a4e', 0.8, { side: THREE.DoubleSide })));
  g.add(M(rbox(2.0, 1.3, 1.9, 0.1), paint(cabin, { roughness: 0.4 }), { at: [-1.1, 1.65, 0] }));
  g.add(M(rbox(2.3, 0.14, 2.2, 0.05), paint('#c93a35'), { at: [-1.1, 2.35, 0] }));
  g.add(M(rbox(0.9, 0.5, 0.06, 0.02), glass('#bfe0ee', 0.6), { at: [-0.4, 1.8, 0.96], cast: false }), M(rbox(0.9, 0.5, 0.06, 0.02), glass('#bfe0ee', 0.6), { at: [-0.4, 1.8, -0.96], cast: false }));
  g.add(M(cyl(0.06, 4.2, 8), steel(0.3), { at: [1.1, 3.0, 0] }), M(rbox(1.5, 0.04, 0.04, 0.01), steel(0.3), { at: [1.1, 4.2, 0] }));
  g.add(M(cyl(0.18, 0.4, 10), paint('#e8742a'), { at: [2.2, 1.3, 0.5] }), M(cyl(0.18, 0.4, 10), paint('#e8742a'), { at: [2.2, 1.3, -0.5] })); // buoys
  g.userData.floats = true;
  return g;
}

export function makeBuoy(color = '#e8402f') {
  const g = new THREE.Group();
  g.add(M(new THREE.SphereGeometry(0.5, 16, 12), paint(color, { roughness: 0.3 }), { at: [0, 0.2, 0] }), M(cyl(0.06, 1.0, 6), steel(0.3), { at: [0, 0.95, 0] }), M(new THREE.SphereGeometry(0.1, 8, 6), glow('#ffd98a', 3), { at: [0, 1.5, 0], cast: false }));
  g.userData.floats = true;
  return g;
}

// seaweed and shells strewn on the flats
export function seaweed(area, n, seed, y = 0.02) {
  const r = rng(seed), [x0, z0, x1, z1] = area;
  return scatter(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0 }), n, (i, d) => {
    const s = 0.08 + r() * 0.2;
    d.position.set(x0 + r() * (x1 - x0), y + s * 0.15, z0 + r() * (z1 - z0));
    d.rotation.set(r() * 3, r() * 6, r() * 3);
    d.scale.set(s * (1 + r()), s * 0.28, s * (0.8 + r()));
  }, { cast: false, colors: ['#6b5a3a', '#5a5a34', '#4a5230', '#7a6a44', '#5a6a3a'] });
}
