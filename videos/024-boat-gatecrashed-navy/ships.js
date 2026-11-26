// 024 props: Turbinia, the battleships of the review, a destroyer, the small craft round them, flags and propellers.
// Every vessel is built in its own space: x along the length (stern at -L/2, bow at +L/2), y up with the waterline at
// y = 0, z across (starboard is -z when the bow points +x... we only need port and starboard to be mirror images).
// Nothing here moves by itself: places drive positions and spins from t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, metal, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, rivets, plankTex, signTex, rng } from '@kit/toy/parts.js';

// ---- colours ----------------------------------------------------------------------------------------------------
export const C = {
  tHull: '#1f5d4c', tGold: '#f0b83a', tDeck: '#c9a874', boot: '#1c1b22', below: '#b23a2e',
  bHull: '#434a58', bUpper: '#ece2cc', buff: '#d6a55a', black: '#1f1e24', dHull: '#2a2c34',
};

// ---- hull ------------------------------------------------------------------------------------------------------
// half(u), top(u), keel(u): half-beam, deck-edge height and keel height at u = 0 (stern) .. 1 (bow).
// Returns { geo (sides, uv.y = height share), deck (planked top), ymin, ymax }.
export function hullGeometry({ L, half, top, keel, n = 56, m = 9, fullness = 0.55, camber = 0.08 }) {
  const ring = 2 * m + 1, pos = [], uv = [], idx = [];
  let ymin = Infinity, ymax = -Infinity;
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = -L / 2 + u * L, hb = half(u), yt = top(u), yk = keel(u);
    for (let j = 0; j < ring; j++) {
      const s = j <= m ? 1 : -1, v = j <= m ? j / m : (2 * m - j) / m;
      const y = yt + (yk - yt) * v;
      const z = s * hb * Math.pow(Math.max(0, 1 - Math.pow(v, 2.4)), fullness);
      pos.push(x, y, z); uv.push(u, y);
      ymin = Math.min(ymin, y); ymax = Math.max(ymax, y);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < ring - 1; j++) {
    const a = i * ring + j, b = a + ring;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  // transom: a fan from the middle of the stern ring
  const c0 = pos.length / 3, y0 = (top(0) + keel(0)) / 2;
  pos.push(-L / 2, y0, 0); uv.push(0, y0);
  for (let j = 0; j < ring - 1; j++) idx.push(c0, j + 1, j);
  for (let k = 1; k < uv.length; k += 2) uv[k] = (uv[k] - ymin) / (ymax - ymin);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  // deck: starboard edge, middle (cambered), port edge at every station
  const dp = [], du = [], di = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = -L / 2 + u * L, hb = half(u), yt = top(u);
    for (const [z, dy] of [[hb, 0], [0, camber * hb], [-hb, 0]]) { dp.push(x, yt + dy, z); du.push(x / 3, z / 3); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
    const a = i * 3 + j, b = a + 3;
    di.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const deck = new THREE.BufferGeometry();
  deck.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
  deck.setAttribute('uv', new THREE.Float32BufferAttribute(du, 2));
  deck.setIndex(di);
  deck.computeVertexNormals();
  return { geo, deck, ymin, ymax };
}
// A hull paint texture: bands by height. bands: [[yFrom, colour], ...] from the keel up.
function bandTex(ymin, ymax, bands) {
  return canvasTex(8, 1024, (c, w, h) => {
    for (let i = 0; i < bands.length; i++) {
      const [y0, col] = bands[i], y1 = i + 1 < bands.length ? bands[i + 1][0] : ymax;
      const p0 = (Math.max(y0, ymin) - ymin) / (ymax - ymin), p1 = (Math.min(y1, ymax) - ymin) / (ymax - ymin);
      c.fillStyle = col;
      c.fillRect(0, h * (1 - p1), w, h * (p1 - p0) + 1);
    }
  });
}
// A flat-shaded plank deck material, metres per plank repeat.
const deckMats = new Map();
function deckMat(base, seed) {
  const k = base + seed;
  if (!deckMats.has(k)) { const t = plankTex(base, seed, 8, [1, 1]); t.repeat.set(1, 1); deckMats.set(k, mapped(t, 0.72)); }
  return deckMats.get(k);
}

// ---- flags -------------------------------------------------------------------------------------------------------
function unionJack(c, x, y, w, h) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#1f3a8a'; c.fillRect(x, y, w, h);
  const diag = (col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke(); };
  diag('#ffffff', h * 0.2); diag('#c8202e', h * 0.07);
  c.fillStyle = '#ffffff'; c.fillRect(x + w / 2 - h * 0.17, y, h * 0.34, h); c.fillRect(x, y + h / 2 - h * 0.17, w, h * 0.34);
  c.fillStyle = '#c8202e'; c.fillRect(x + w / 2 - h * 0.1, y, h * 0.2, h); c.fillRect(x, y + h / 2 - h * 0.1, w, h * 0.2);
  c.restore();
}
let _ensign, _jack;
export const ensignTex = () => (_ensign ||= canvasTex(256, 128, (c, w, h) => {
  c.fillStyle = '#f6f3ea'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#c8202e'; c.fillRect(w / 2 - 9, 0, 18, h); c.fillRect(0, h / 2 - 9, w, 18);
  unionJack(c, 0, 0, w / 2 - 6, h / 2 - 6);
}));
export const jackTex = () => (_jack ||= canvasTex(256, 128, (c, w, h) => unionJack(c, 0, 0, w, h)));
// A flag on a staff: the cloth waves (a function of t, set by flag.update).
export function flagOnStaff(tex, { h = 4, w = 2.4, fh = 1.3, seed = 1 } = {}) {
  const g = new THREE.Group();
  g.add(M(cyl(0.05, h, 8), matte('#e8dcc0', 0.6), { at: [0, h / 2, 0] }), M(new THREE.SphereGeometry(0.09, 10, 8), brass(0.2), { at: [0, h + 0.05, 0] }));
  const geo = new THREE.PlaneGeometry(w, fh, 8, 1);
  geo.translate(w / 2, 0, 0);
  const base = geo.attributes.position.array.slice();
  const cloth = M(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }), { at: [0, h - fh / 2 - 0.05, 0], rot: [0, Math.PI, 0] });
  g.add(cloth);
  g.userData.update = (t) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = base[i], k = x / w;
      p[i + 2] = k * 0.22 * w * Math.sin(t * 5.5 - x * 2.2 + seed);
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  };
  return g;
}
// Dressed overall: a line of signal flags hung from point to point (bow, mast tops, stern). Instanced, two meshes.
const FLAG_COLS = ['#d9342c', '#f2c23a', '#2856a8', '#f4f0e6', '#1d1c22', '#e0602c', '#2f8f58'];
export function bunting(points, { per = 9, size = 1.1, sag = 0.12, seed = 1 } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const P = points.map((p) => new THREE.Vector3(...p));
  const line = [], flags = [];
  for (let s = 0; s < P.length - 1; s++) {
    const a = P[s], b = P[s + 1], len = a.distanceTo(b), n = Math.max(3, Math.round((len / 10) * per / 1.4));
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = new THREE.Vector3().lerpVectors(a, b, u);
      p.y -= Math.sin(Math.PI * u) * len * sag;
      line.push(p);
      if (i < n) flags.push({ p, dir: new THREE.Vector3().subVectors(b, a).normalize() });
    }
  }
  g.add(M(pipe(line, 0.025, 4, line.length * 2), matte('#2a2430', 0.7), { cast: false }));
  const rect = new THREE.PlaneGeometry(size * 0.8, size); rect.translate(0, -size / 2, 0);
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-size * 0.4, 0, 0, size * 0.4, 0, 0, 0, -size * 1.25, 0], 3));
  tri.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide });
  const imR = new THREE.InstancedMesh(rect, mat, flags.length), imT = new THREE.InstancedMesh(tri, mat, flags.length);
  const d = new THREE.Object3D(), col = new THREE.Color();
  let nr = 0, nt = 0;
  for (const f of flags) {
    d.position.copy(f.p);
    d.rotation.set(0, Math.atan2(-f.dir.z, f.dir.x), (r() - 0.5) * 0.12);
    d.updateMatrix();
    const im = r() > 0.35 ? imR : imT, k = im === imR ? nr++ : nt++;
    im.setMatrixAt(k, d.matrix);
    im.setColorAt(k, col.set(FLAG_COLS[Math.floor(r() * FLAG_COLS.length)]));
  }
  imR.count = nr; imT.count = nt;
  for (const im of [imR, imT]) { im.castShadow = false; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; g.add(im); }
  return g;
}

// ---- propellers ---------------------------------------------------------------------------------------------------
// A ship's screw: a hub and `blades` broad blades, turning round the x axis (the shaft). Radius R.
// userData.blades: the blade meshes (each a child of the propeller, at angle i * 2pi / blades).
export function propeller(R = 0.5, { blades = 3, mat = brass(0.18), pitch = 0.62, width = 0.55 } = {}) {
  const g = new THREE.Group();
  g.add(M(lathe([[0, -0.32], [0.16, -0.3], [0.2, -0.1], [0.19, 0.2], [0.12, 0.34], [0, 0.38]], 20).rotateZ(-Math.PI / 2).scale(R, R, R), mat));
  const geo = new THREE.SphereGeometry(1, 18, 10);
  geo.scale(R * width * 0.5, R * 0.46, R * 0.05);
  geo.translate(0, R * 0.54, 0);
  const list = [];
  for (let i = 0; i < blades; i++) {
    const holder = new THREE.Group();
    holder.rotation.x = (i / blades) * Math.PI * 2;
    const b = M(geo, mat);
    b.rotation.y = Math.PI / 2 - pitch; // blade face tilted to the shaft: that is its pitch
    holder.add(b);
    g.add(holder);
    list.push(holder);
  }
  g.userData.blades = list;
  return g;
}

// ---- Turbinia --------------------------------------------------------------------------------------------------
// 100 ft by 9 ft; here 28 m by 2.8 m. shafts: 1 (the first trials) or 3 (re-engined, three screws on each shaft).
// userData: { L, funnelTop: [x,y,z], bow: [x,0,z], stern: [x,0,z], screws: [propeller], crew: Group }
export const T_L = 28, T_B = 2.8;
export function makeTurbinia({ shafts = 3, detail = true, cut = false } = {}) {
  const L = T_L, B = T_B, g = new THREE.Group();
  const half = (u) => (B / 2) * Math.pow(Math.sin(Math.min(1, (u + 0.06) / 0.3) * Math.PI / 2), 0.5) * (u > 0.5 ? Math.pow(Math.cos(((u - 0.5) / 0.5) * Math.PI / 2), 0.7) : 1);
  const top = (u) => 1.05 + 0.55 * u * u;
  const keel = (u) => (u > 0.82 ? -1.0 + 1.05 * Math.pow((u - 0.82) / 0.18, 1.6) : -1.0 + 0.15 * (1 - Math.min(1, u / 0.2)));
  const h = hullGeometry({ L, half, top, keel, n: 64, m: 8, fullness: 0.42 });
  const tex = bandTex(h.ymin, h.ymax, [[-9, C.below], [-0.12, C.boot], [0.16, C.tHull], [top(0) - 0.14, C.tGold], [top(0) - 0.07, C.tHull]]);
  const hullMesh = M(h.geo, paint('#ffffff', { map: tex, side: THREE.DoubleSide }));
  g.add(hullMesh, M(h.deck, deckMat(C.tDeck, 4)));
  g.userData.hull = hullMesh;
  const deckY = (x) => top((x + L / 2) / L);
  // gold sheer line along the deck edge
  const edge = (s) => { const pts = []; for (let i = 1; i < 30; i++) { const u = i / 30, x = -L / 2 + u * L; pts.push([x, top(u) + 0.03, s * half(u)]); } return pts; };
  for (const s of [1, -1]) g.add(M(pipe(edge(s), 0.045, 6, 120), brass(0.22)));
  // funnel, a little aft of amidships: buff with a black top and a brass band
  const FX = -1.8, fy = deckY(FX);
  const fun = new THREE.Group();
  at(fun, FX, fy, 0);
  fun.add(M(cyl(0.5, 2.7, 26), paint(C.buff), { at: [0, 1.35, 0], scale: [1.25, 1, 0.92] }), M(cyl(0.505, 0.55, 26), paint(C.black), { at: [0, 2.45, 0], scale: [1.25, 1, 0.92] }));
  fun.add(M(band(0.5, 0.12, 0.02, 32), brass(0.2), { at: [0, 1.9, 0], scale: [1.25, 1, 0.92] }), M(new THREE.TorusGeometry(0.5, 0.05, 8, 26), brass(0.2), { at: [0, 2.72, 0], rot: [Math.PI / 2, 0, 0], scale: [1.25, 0.92, 1] }));
  fun.add(M(pipe([[0.62, 0.3, 0.2], [0.66, 2.0, 0.2], [0.6, 2.9, 0.2]], 0.045, 6), brass(0.22))); // steam pipe
  g.add(fun);
  g.userData.funnelTop = [FX, fy + 2.85, 0];
  // the conning position forward of the funnel: a coaming with a brass rim, a wheel, crew inside
  const CX = 3.6, cy = deckY(CX);
  g.add(M(rbox(2.0, 0.55, 1.5, 0.12), paint(C.tHull), { at: [CX, cy + 0.27, 0] }), M(rbox(2.06, 0.08, 1.56, 0.04), brass(0.22), { at: [CX, cy + 0.56, 0] }));
  g.add(M(new THREE.TorusGeometry(0.22, 0.03, 6, 18), matte('#7a4a2a', 0.6), { at: [CX + 0.6, cy + 0.85, 0], rot: [0, Math.PI / 2, 0] }));
  g.userData.conn = [CX, cy, 0];
  if (detail) {
    // ventilator cowls: white with red throats
    const cowl = (x, z, turn) => {
      const v = new THREE.Group();
      at(v, x, deckY(x), z, turn);
      v.add(M(cyl(0.11, 0.7, 12), paint('#f2ede0'), { at: [0, 0.35, 0] }));
      v.add(M(lathe([[0.11, 0], [0.16, 0.12], [0.24, 0.3], [0.25, 0.34]], 16), paint('#f2ede0', { side: THREE.DoubleSide }), { at: [0, 0.66, 0.02], rot: [1.25, 0, 0] }));
      v.add(M(new THREE.CircleGeometry(0.22, 16), matte('#b23a2e', 0.7), { at: [0, 0.82, 0.3], rot: [-0.32, 0, 0], cast: false }));
      g.add(v);
    };
    cowl(0.4, 0.55, 0); cowl(0.4, -0.55, 0); cowl(-5.2, 0.5, Math.PI); cowl(-5.2, -0.5, Math.PI);
    // skylights over the engine room
    for (const x of [-7.8, -10.2]) {
      g.add(M(rbox(1.3, 0.35, 0.9, 0.05), paint(C.tHull), { at: [x, deckY(x) + 0.17, 0] }));
      for (const s of [1, -1]) g.add(M(new THREE.PlaneGeometry(1.15, 0.4), glass('#9fd0e0', 0.6), { at: [x, deckY(x) + 0.42, s * 0.2], rot: [-Math.PI / 2 + s * 0.5, 0, 0], cast: false }));
    }
    // stanchions and a rail along both sides, bollards, a lifebuoy, an anchor, portholes, the name
    const posts = [];
    for (let i = 2; i < 26; i++) for (const s of [1, -1]) { const u = i / 28, x = -L / 2 + u * L; posts.push({ p: new THREE.Vector3(x, top(u), s * (half(u) - 0.08)), n: new THREE.Vector3(0, 1, 0) }); }
    const stG = cyl(0.025, 0.55, 6); stG.translate(0, 0.27, 0);
    const st = new THREE.InstancedMesh(stG, steel(0.3), posts.length), d = new THREE.Object3D();
    posts.forEach((p, i) => { d.position.copy(p.p); d.updateMatrix(); st.setMatrixAt(i, d.matrix); });
    g.add(st);
    for (const s of [1, -1]) g.add(M(pipe(posts.filter((p) => Math.sign(p.p.z) === s).map((p) => p.p.clone().setY(p.p.y + 0.54)), 0.02, 5, 140), steel(0.3)));
    for (const [x, s] of [[9.5, 1], [9.5, -1], [-12, 1], [-12, -1]]) g.add(G(M(cyl(0.07, 0.2, 10), steel(0.3), { at: [x, deckY(x) + 0.1, s * 0.75] }), M(cyl(0.07, 0.2, 10), steel(0.3), { at: [x + 0.3, deckY(x) + 0.1, s * 0.75] })));
    const buoy = canvasTex(128, 32, (c, w, hh) => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#f4f0e6' : '#d9342c'; c.fillRect((i * w) / 4, 0, w / 4, hh); } });
    for (const s of [1, -1]) g.add(M(new THREE.TorusGeometry(0.3, 0.08, 10, 24), matte('#ffffff', 0.6, { map: buoy }), { at: [-3.6, deckY(-3.6) + 0.45, s * 0.92], rot: [0, Math.PI / 2 + s * 0.2, 0] }));
    const ports = [];
    for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const x = -9 + i * 1.6, u = (x + L / 2) / L; ports.push({ p: new THREE.Vector3(x, 0.62, s * (half(u) * 0.985)), n: new THREE.Vector3(0, 0, s) }); }
    g.add(rivets(ports, 0.075, brass(0.2)));
    const name = signTex(['TURBINIA'], { w: 512, h: 96, bg: null, border: null, fg: '#f6c35a' });
    for (const s of [1, -1]) {
      const u = 0.86, x = -L / 2 + u * L;
      g.add(M(new THREE.PlaneGeometry(2.6, 0.48), new THREE.MeshStandardMaterial({ map: name, transparent: true, roughness: 0.4 }), { at: [x, top(u) - 0.42, s * (half(u) + 0.05)], rot: [0, s > 0 ? 0.1 : Math.PI - 0.1, 0], cast: false }));
    }
    // a short mast forward with a pennant, and a brass bell
    g.add(M(cyl(0.05, 3.0, 8), matte('#e8dcc0', 0.6), { at: [7.6, deckY(7.6) + 1.5, 0] }));
    g.add(M(new THREE.ConeGeometry(0.1, 0.16, 12, 1, true), brass(0.15), { at: [6.8, deckY(6.8) + 0.5, 0] }));
  }
  // shafts and screws under the stern
  const screws = [];
  const SX = shafts === 1 ? [0] : [-0.62, 0, 0.62];
  const per = shafts === 1 ? 1 : 3;
  for (const z of SX) {
    const zz = z, yy = shafts === 1 ? -1.45 : -1.2 + Math.abs(z) * 0.1; // below the keel, under the stern
    g.add(M(cyl(0.05, 9, 10).rotateZ(Math.PI / 2), steel(0.25), { at: [-9.5, yy, zz] }));
    for (let k = 0; k < per; k++) {
      const x = -13.2 + k * 1.15;
      const p = propeller(shafts === 1 ? 0.48 : 0.3, { blades: shafts === 1 ? 3 : 3 });
      p.position.set(x, yy, zz);
      g.add(p);
      screws.push(p);
    }
    g.add(M(rbox(0.07, 0.6, 0.07, 0.02), steel(0.3), { at: [-11.6, yy + 0.3, zz] }), M(rbox(0.07, 0.6, 0.07, 0.02), steel(0.3), { at: [-8.6, yy + 0.3, zz] })); // shaft brackets
  }
  g.add(M(rbox(0.9, 0.9, 0.05, 0.02), steel(0.35), { at: [-14.3, -0.95, 0] })); // rudder
  g.userData.screws = screws;
  g.userData.L = L;
  g.userData.top = top;
  g.userData.half = half;
  g.userData.deckY = deckY;
  return g;
}

// ---- a battleship of the 1890s (two funnels side by side, two masts with fighting tops, twin guns fore and aft) ---
export const B_L = 96, B_B = 17;
export function makeBattleship({ seed = 1, detail = true, dressed = true } = {}) {
  const L = B_L, B = B_B, g = new THREE.Group(), r = rng(seed);
  const half = (u) => (B / 2) * Math.pow(Math.sin(Math.min(1, (u + 0.08) / 0.26) * Math.PI / 2), 0.6) * (u > 0.62 ? Math.pow(Math.cos(((u - 0.62) / 0.38) * Math.PI / 2), 0.62) : 1);
  const top = (u) => 5.0 + 1.3 * Math.pow(u, 3);
  const keel = () => -3;
  const h = hullGeometry({ L, half, top, keel, n: 60, m: 7, fullness: 0.32, camber: 0.03 });
  const tex = bandTex(h.ymin, h.ymax, [[-9, C.below], [-0.4, C.boot], [0.35, C.bHull], [4.65, '#e9e1cc'], [4.85, C.bHull]]);
  g.add(M(h.geo, paint('#ffffff', { map: tex, side: THREE.DoubleSide, roughness: 0.34 })), M(h.deck, deckMat('#b9976a', 7)));
  const dy = (x) => top((x + L / 2) / L);
  const upper = paint(C.bUpper, { roughness: 0.36 }), hullP = paint(C.bHull, { roughness: 0.34 }), buff = paint(C.buff, { roughness: 0.3 });
  // gun turrets on barbettes: twin barrels fore and aft
  const turret = (x, dir) => {
    const t = new THREE.Group();
    at(t, x, dy(x), 0, dir > 0 ? 0 : Math.PI);
    t.add(M(cyl(4.2, 1.6, 36), hullP, { at: [0, 0.8, 0] }), M(band(4.2, 0.25, 0.05, 36), brass(0.25), { at: [0, 1.55, 0] }));
    t.add(M(rbox(6.4, 2.6, 6.2, 0.9), hullP, { at: [-0.4, 2.9, 0] }));
    for (const z of [-1.2, 1.2]) {
      t.add(M(cyl(0.34, 9.5, 14, 0.42).rotateZ(-Math.PI / 2), metal('#3a3e48', 0.3), { at: [6.8, 3.0, z] }));
      t.add(M(band(0.36, 0.3, 0.04, 14).rotateZ(-Math.PI / 2), brass(0.2), { at: [11.2, 3.0, z] }));
    }
    g.add(t);
  };
  turret(28, 1); turret(-30, -1);
  // forward superstructure: deckhouse, conning tower, bridge with rails and searchlights, chart house
  g.add(M(rbox(11, 2.6, 9, 0.2), upper, { at: [16.5, dy(16.5) + 1.3, 0] }));
  g.add(M(cyl(1.5, 2.4, 20), hullP, { at: [20, dy(20) + 3.8, 0] }), M(band(1.5, 0.2, 0.04, 20), brass(0.2), { at: [20, dy(20) + 4.9, 0] }));
  const BY = dy(16) + 5.6;
  g.add(M(rbox(4.5, 0.25, 15, 0.08), upper, { at: [16, BY, 0] }), M(rbox(3.2, 2.0, 4.5, 0.15), upper, { at: [15.6, BY + 1.1, 0] }));
  for (const s of [1, -1]) {
    g.add(M(pipe([[13.8, BY + 1.0, s * 7.4], [18.2, BY + 1.0, s * 7.4]], 0.05, 5), steel(0.3)));
    g.add(G(M(cyl(0.42, 0.6, 16).rotateZ(Math.PI / 2), paint(C.black), { at: [16, BY + 0.6, s * 6.6] }), M(new THREE.CircleGeometry(0.36, 16), glow('#fff1c4', 1.4), { at: [16.31, BY + 0.6, s * 6.6], rot: [0, Math.PI / 2, 0], cast: false })));
  }
  for (let i = 0; i < 6; i++) g.add(M(cyl(0.035, 1.0, 5), steel(0.3), { at: [13.9 + i * 0.85, BY + 0.5, 7.4] }), M(cyl(0.035, 1.0, 5), steel(0.3), { at: [13.9 + i * 0.85, BY + 0.5, -7.4] }));
  // two funnels side by side, buff with black tops, brass bands and steam pipes
  for (const s of [1, -1]) {
    const f = new THREE.Group();
    at(f, 4, dy(4), s * 3.1);
    f.add(M(cyl(1.75, 13.5, 28), buff, { at: [0, 6.75, 0], scale: [1.22, 1, 1] }), M(cyl(1.77, 1.8, 28), paint(C.black), { at: [0, 12.7, 0], scale: [1.22, 1, 1] }));
    f.add(M(band(1.75, 0.3, 0.05, 28), brass(0.2), { at: [0, 9.6, 0], scale: [1.22, 1, 1] }), M(new THREE.TorusGeometry(1.76, 0.12, 8, 28), brass(0.2), { at: [0, 13.6, 0], rot: [Math.PI / 2, 0, 0], scale: [1.22, 1, 1] }));
    f.add(M(pipe([[-2.3, 0, s * 0.8], [-2.35, 12, s * 0.8], [-2.3, 14.2, s * 0.8]], 0.16, 8), brass(0.24)));
    g.add(f);
  }
  g.userData.funnels = [[4, dy(4) + 14, 3.1], [4, dy(4) + 14, -3.1]];
  // masts with fighting tops and yards
  const mast = (x, hgt, tops) => {
    const m = new THREE.Group();
    at(m, x, dy(x), 0);
    m.add(M(cyl(0.55, hgt, 14, 0.62), buff, { at: [0, hgt / 2, 0] }));
    for (const ty of tops) {
      m.add(M(lathe([[1.3, -0.7], [1.9, 0], [1.95, 0.7], [1.8, 0.7], [1.75, 0.05], [0.5, -0.45]], 24), upper, { at: [0, ty, 0] }), M(new THREE.TorusGeometry(1.95, 0.06, 6, 24), brass(0.2), { at: [0, ty + 0.7, 0], rot: [Math.PI / 2, 0, 0] }));
    }
    m.add(M(cyl(0.2, 12, 8, 0.26), matte('#e8dcc0', 0.6), { at: [0, hgt + 6, 0] }));
    m.add(M(cyl(0.12, 11, 8).rotateX(Math.PI / 2), matte('#e8dcc0', 0.6), { at: [0, hgt + 3.5, 0] }));
    g.add(m);
    return [x, dy(x) + hgt + 11.8, 0];
  };
  const foreTop = mast(12.5, 22, [11, 17]);
  const mainTop = mast(-15, 19, [10.5]);
  // boats on skids amidships, a derrick, cowl ventilators
  g.add(M(rbox(13, 0.3, 10, 0.06), upper, { at: [-6, dy(-6) + 2.6, 0] }));
  for (const [x, z] of [[-2.6, 0], [-9.4, 0]]) for (const s of [1, -1]) g.add(M(cyl(0.18, 2.6, 8), upper, { at: [x, dy(x) + 1.3, s * 4.2] }));
  const boat = (x, z, len, col) => {
    const bh = hullGeometry({ L: len, half: (u) => 1.1 * Math.sin(Math.min(1, u + 0.08) * Math.PI) ** 0.6, top: () => 0.55, keel: () => -0.45, n: 14, m: 4, fullness: 0.5 });
    const b = G(M(bh.geo, paint(col, { side: THREE.DoubleSide })), M(bh.deck, matte('#a37b4e', 0.8)));
    at(b, x, dy(-6) + 3.2, z);
    g.add(b);
  };
  boat(-6, 3.2, 8, '#f2ede0'); boat(-6, -3.2, 8, '#f2ede0'); boat(-6.4, 0, 6, '#2b5a8a');
  g.add(M(pipe([[-15, dy(-15) + 3, 0.6], [-9, dy(-15) + 9.5, 1.6]], 0.16, 6), buff));
  if (detail) {
    for (const [x, z] of [[9, 4.5], [9, -4.5], [-1, 5.6], [-1, -5.6], [-12, 3.6], [-12, -3.6]]) {
      const v = new THREE.Group();
      at(v, x, dy(x), z, z > 0 ? 0.4 : Math.PI - 0.4);
      v.add(M(cyl(0.38, 3.0, 12), upper, { at: [0, 1.5, 0] }), M(lathe([[0.38, 0], [0.55, 0.35], [0.85, 0.95], [0.88, 1.05]], 16), paint(C.bUpper, { side: THREE.DoubleSide }), { at: [0, 2.8, 0.05], rot: [1.25, 0, 0] }));
      v.add(M(new THREE.CircleGeometry(0.78, 16), matte('#b23a2e', 0.7), { at: [0, 3.33, 0.95], rot: [-0.32, 0, 0], cast: false }));
      g.add(v);
    }
    // after deckhouse and bridge
    g.add(M(rbox(8, 2.4, 8, 0.2), upper, { at: [-22, dy(-22) + 1.2, 0] }), M(rbox(3.5, 0.22, 11, 0.06), upper, { at: [-21, dy(-21) + 4.2, 0] }));
    // casemate guns down both sides
    for (const x of [-18, -10, 8, 12]) for (const s of [1, -1]) {
      const u = (x + L / 2) / L, z = s * half(u);
      g.add(M(rbox(2.8, 2.0, 1.4, 0.3), hullP, { at: [x, 3.3, z * 0.97] }));
      g.add(M(cyl(0.16, 3.6, 10).rotateX(Math.PI / 2), metal('#3a3e48', 0.3), { at: [x, 3.3, z + s * 1.6] }));
    }
    // portholes and anchors
    const ports = [];
    for (let i = 0; i < 26; i++) for (const s of [1, -1]) { const x = -40 + i * 3.1, u = (x + L / 2) / L; ports.push({ p: new THREE.Vector3(x, 1.75, s * half(u) * 0.99), n: new THREE.Vector3(0, 0, s) }); }
    g.add(rivets(ports, 0.2, metal('#1d222c', 0.15)));
    for (const s of [1, -1]) {
      const u = 0.93, x = -L / 2 + u * L;
      g.add(M(rbox(0.3, 2.2, 1.3, 0.08), metal('#2a2a30', 0.4), { at: [x, 3.2, s * (half(u) + 0.12)], rot: [0, s > 0 ? -0.4 : 0.4, 0] }));
      g.add(M(new THREE.TorusGeometry(0.35, 0.1, 6, 16), brass(0.25), { at: [x + 0.6, 4.4, s * (half(u + 0.01) + 0.02)], rot: [0, s > 0 ? -0.4 : 0.4, 0] }));
    }
    // deck edge rails
    for (const s of [1, -1]) {
      const pts = [];
      for (let i = 2; i <= 44; i++) { const u = i / 48, x = -L / 2 + u * L; pts.push([x, top(u) + 1.0, s * (half(u) - 0.15)]); }
      g.add(M(pipe(pts, 0.04, 4, 200), steel(0.3), { cast: false }));
    }
  }
  // jack and ensign, and the flags dressing the ship overall
  const jack = flagOnStaff(jackTex(), { h: 4, w: 2.4, fh: 1.3, seed: seed * 3 });
  at(jack, L / 2 - 1.2, top(0.988), 0);
  const ens = flagOnStaff(ensignTex(), { h: 6, w: 5, fh: 2.6, seed: seed * 5 + 1 });
  at(ens, -L / 2 + 1.0, top(0.01), 0);
  g.add(jack, ens);
  g.userData.flags = [jack, ens];
  if (dressed) g.add(bunting([[L / 2 - 1.2, top(0.988) + 3.9, 0], foreTop, mainTop, [-L / 2 + 1.0, top(0.01) + 5.9, 0]], { per: 9, size: 1.15, sag: 0.06, seed: seed * 11 }));
  g.userData.dy = dy;
  g.userData.half = half;
  void r;
  return g;
}

// ---- a torpedo-boat destroyer of the 1890s: low, narrow, a turtle-back forecastle, four funnels ---------------
export const D_L = 60, D_B = 6.4;
export function makeDestroyer({ seed = 2 } = {}) {
  const L = D_L, B = D_B, g = new THREE.Group();
  const half = (u) => (B / 2) * Math.pow(Math.sin(Math.min(1, (u + 0.06) / 0.25) * Math.PI / 2), 0.5) * (u > 0.55 ? Math.pow(Math.cos(((u - 0.55) / 0.45) * Math.PI / 2), 0.7) : 1);
  const top = (u) => 2.2 + 0.5 * u * u;
  const keel = (u) => (u > 0.85 ? -2 + 2 * Math.pow((u - 0.85) / 0.15, 1.6) : -2);
  const h = hullGeometry({ L, half, top, keel, n: 56, m: 7, fullness: 0.4 });
  const tex = bandTex(h.ymin, h.ymax, [[-9, C.below], [-0.25, C.boot], [0.2, C.dHull]]);
  const hull = M(h.geo, paint('#ffffff', { map: tex, side: THREE.DoubleSide, roughness: 0.3 }));
  g.add(hull, M(h.deck, deckMat('#9a7f5e', 9)));
  g.userData.hull = hull;
  const dy = (x) => top((x + L / 2) / L);
  const blackP = paint(C.dHull, { roughness: 0.3 });
  // turtle-back over the forecastle
  const tbg = new THREE.Group();
  tbg.add(M(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), blackP, { scale: [11, 1.1, 2.6] }));
  at(tbg, 19, dy(19), 0);
  g.add(tbg);
  g.userData.turtle = tbg.children[0];
  // bridge platform with a gun, a chart house, a wheel
  g.add(M(rbox(2.2, 1.4, 2.6, 0.12), paint('#e9e1cc'), { at: [9.8, dy(9.8) + 0.7, 0] }), M(rbox(3.2, 0.14, 4.4, 0.04), paint('#e9e1cc'), { at: [9.6, dy(9.6) + 2.2, 0] }));
  for (const s of [1, -1]) g.add(M(pipe([[8.1, dy(9) + 3.0, s * 2.15], [11.1, dy(9) + 3.0, s * 2.15]], 0.035, 4), steel(0.3)));
  g.add(M(cyl(0.12, 2.4, 10).rotateZ(-Math.PI / 2), metal('#3a3e48', 0.3), { at: [11.2, dy(9.6) + 2.7, 0] }), M(rbox(0.8, 0.7, 0.9, 0.08), metal('#3a3e48', 0.3), { at: [10, dy(9.6) + 2.6, 0] }));
  // four funnels in two pairs
  const funTops = [];
  for (const x of [5.5, 2.4, -5.2, -8.3]) {
    const f = new THREE.Group();
    at(f, x, dy(x), 0);
    f.add(M(cyl(0.62, 5.2, 22), blackP, { at: [0, 2.6, 0], scale: [1.3, 1, 1] }), M(band(0.62, 0.35, 0.03, 22), paint(C.buff), { at: [0, 3.9, 0], scale: [1.3, 1, 1] }));
    f.add(M(new THREE.TorusGeometry(0.62, 0.06, 6, 22), brass(0.22), { at: [0, 5.2, 0], rot: [Math.PI / 2, 0, 0], scale: [1.3, 1, 1] }));
    g.add(f);
    funTops.push([x, dy(x) + 5.3, 0]);
  }
  g.userData.funnelTops = funTops;
  // masts, torpedo tubes, small guns, boats, rails, ventilators
  g.add(M(cyl(0.12, 9, 8), matte('#e8dcc0', 0.6), { at: [12, dy(12) + 4.5, 0] }), M(cyl(0.1, 7, 8), matte('#e8dcc0', 0.6), { at: [-18, dy(-18) + 3.5, 0] }));
  for (const x of [-13, -21]) {
    g.add(M(cyl(0.9, 0.3, 18), steel(0.3), { at: [x, dy(x) + 0.15, 0] }));
    g.add(M(cyl(0.24, 4.6, 12).rotateZ(Math.PI / 2), metal('#3a3e48', 0.28), { at: [x, dy(x) + 0.6, 0], rot: [0, 0.5, 0] }));
  }
  for (const [x, s] of [[0, 1], [0, -1], [-17, 1], [-17, -1]]) g.add(M(cyl(0.07, 1.6, 8).rotateX(Math.PI / 2), metal('#3a3e48', 0.3), { at: [x, dy(x) + 0.7, s * 2.6] }), M(rbox(0.6, 0.6, 0.6, 0.06), metal('#3a3e48', 0.3), { at: [x, dy(x) + 0.5, s * 2.1] }));
  for (const s of [1, -1]) {
    const pts = [];
    for (let i = 3; i <= 34; i++) { const u = i / 48, x = -L / 2 + u * L; pts.push([x, top(u) + 0.75, s * (half(u) - 0.1)]); }
    g.add(M(pipe(pts, 0.03, 4, 140), steel(0.3), { cast: false }));
    const cv = new THREE.Group();
    at(cv, -1.5, dy(-1.5), s * 1.6, s > 0 ? 0.3 : Math.PI - 0.3);
    cv.add(M(cyl(0.18, 1.4, 10), paint('#e9e1cc'), { at: [0, 0.7, 0] }), M(lathe([[0.18, 0], [0.3, 0.2], [0.42, 0.45]], 14), paint('#e9e1cc', { side: THREE.DoubleSide }), { at: [0, 1.3, 0.03], rot: [1.25, 0, 0] }));
    g.add(cv);
  }
  const ens = flagOnStaff(ensignTex(), { h: 3.2, w: 2.2, fh: 1.15, seed: seed * 5 });
  at(ens, -L / 2 + 0.8, top(0.01), 0);
  g.add(ens);
  g.userData.flags = [ens];
  g.userData.dy = dy;
  g.userData.half = half;
  return g;
}

// ---- small craft and the anchorage --------------------------------------------------------------------------------
// A navy steam pinnace: white hull, a tall thin funnel with a brass top, an awning aft.
export function makePinnace({ hull = '#f2ede0' } = {}) {
  const L = 13, g = new THREE.Group();
  const half = (u) => 1.4 * Math.pow(Math.sin(Math.min(1, (u + 0.1) / 0.3) * Math.PI / 2), 0.5) * (u > 0.55 ? Math.pow(Math.cos(((u - 0.55) / 0.45) * Math.PI / 2), 0.7) : 1);
  const top = (u) => 1.0 + 0.35 * u * u;
  const h = hullGeometry({ L, half, top, keel: () => -0.8, n: 30, m: 6, fullness: 0.5 });
  const tex = bandTex(h.ymin, h.ymax, [[-9, C.below], [-0.1, C.boot], [0.12, hull], [0.85, C.tGold], [0.92, hull]]);
  g.add(M(h.geo, paint('#ffffff', { map: tex, side: THREE.DoubleSide })), M(h.deck, deckMat('#c2a070', 3)));
  g.add(M(cyl(0.24, 3.2, 16), paint(C.black), { at: [0.6, 2.6, 0] }), M(cyl(0.27, 0.5, 16), brass(0.18), { at: [0.6, 4.2, 0] }));
  g.add(M(rbox(3.2, 1.0, 1.9, 0.12), paint('#2b5a8a'), { at: [-1.2, 1.5, 0] }));
  g.add(M(rbox(3.6, 0.07, 2.4, 0.03), matte('#f0e6cc', 0.8), { at: [-4, 2.5, 0] }));
  for (const x of [-5.6, -2.4]) for (const s of [1, -1]) g.add(M(cyl(0.03, 1.4, 6), brass(0.25), { at: [x, 1.8, s * 1.05] }));
  const ens = flagOnStaff(ensignTex(), { h: 2, w: 1.2, fh: 0.65, seed: 8 });
  at(ens, -L / 2 + 0.4, 1.0, 0);
  g.add(ens);
  g.userData.flags = [ens];
  g.userData.funnelTop = [0.6, 4.5, 0];
  return g;
}
// A spectator's steam yacht: a long white hull, a raked funnel, two masts with furled sails.
export function makeYacht({ seed = 1, hull = '#f4f1e8', funnel = C.buff } = {}) {
  const L = 34, g = new THREE.Group();
  const half = (u) => 3 * Math.pow(Math.sin(Math.min(1, (u + 0.1) / 0.3) * Math.PI / 2), 0.5) * (u > 0.55 ? Math.pow(Math.cos(((u - 0.55) / 0.45) * Math.PI / 2), 0.7) : 1);
  const top = (u) => 2.4 + 0.8 * u * u;
  const h = hullGeometry({ L, half, top, keel: () => -1.5, n: 36, m: 6, fullness: 0.5 });
  const tex = bandTex(h.ymin, h.ymax, [[-9, C.below], [-0.15, C.boot], [0.2, hull], [2.05, C.tGold], [2.18, hull]]);
  g.add(M(h.geo, paint('#ffffff', { map: tex, side: THREE.DoubleSide })), M(h.deck, deckMat('#c2a070', 5 + seed)));
  g.add(M(rbox(12, 2.0, 4.0, 0.2), paint('#f4f1e8'), { at: [-1, 3.4, 0] }), M(rbox(12.4, 0.12, 4.6, 0.04), paint('#7a4a2a'), { at: [-1, 4.46, 0] }));
  g.add(M(cyl(0.9, 5, 20), paint(funnel), { at: [0.5, 6.4, 0], rot: [0, 0, 0.15] }), M(cyl(0.92, 0.8, 20), paint(C.black), { at: [0.12, 8.8, 0], rot: [0, 0, 0.15] }));
  for (const [x, hh] of [[9, 20], [-9, 17]]) {
    g.add(M(cyl(0.16, hh, 8, 0.22), matte('#c9a874', 0.6), { at: [x, 2.4 + hh / 2, 0], rot: [0, 0, 0.08] }));
    g.add(M(cyl(0.38, 7, 10).rotateZ(Math.PI / 2), matte('#efe6d0', 0.9), { at: [x - 3.4, 4.6, 0] }));
  }
  const ens = flagOnStaff(canvasTex(128, 64, (c, w, hh) => { c.fillStyle = '#c8202e'; c.fillRect(0, 0, w, hh); unionJack(c, 0, 0, w / 2 - 3, hh / 2 - 3); }), { h: 3, w: 2, fh: 1.1, seed: seed + 4 });
  at(ens, -L / 2 + 0.6, top(0), 0);
  g.add(ens);
  g.userData.flags = [ens];
  g.userData.funnelTop = [0, 9.3, 0];
  return g;
}
// A rowing boat with oars shipped.
export function makeRowboat(col = '#2b5a8a') {
  const h = hullGeometry({ L: 4.6, half: (u) => 0.75 * Math.pow(Math.sin(Math.min(1, u + 0.12) * Math.PI), 0.55), top: (u) => 0.42 + 0.12 * u * u, keel: () => -0.25, n: 16, m: 4, fullness: 0.6 });
  const tex = bandTex(h.ymin, h.ymax, [[-9, '#f2ede0'], [0.3, col]]);
  const g = G(M(h.geo, paint('#ffffff', { map: tex, side: THREE.DoubleSide })), M(h.deck, matte('#a37b4e', 0.8)));
  for (const s of [1, -1]) g.add(M(cyl(0.025, 3, 6).rotateZ(Math.PI / 2), matte('#c9a874', 0.6), { at: [0, 0.5, s * 0.45] }));
  return g;
}
// A can buoy: banded, with a cage and a topmark.
export function makeBuoy(col = '#d9342c') {
  const g = new THREE.Group();
  g.add(M(lathe([[0, -0.6], [0.9, -0.5], [1.0, 0.2], [0.8, 0.6], [0, 0.65]], 22), paint(col)));
  g.add(M(band(0.98, 0.18, 0.03, 22), paint('#f4f0e6'), { at: [0, 0.05, 0] }));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; g.add(M(cyl(0.04, 1.6, 6), steel(0.35), { at: [Math.cos(a) * 0.45, 1.4, Math.sin(a) * 0.45], rot: [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25] })); }
  g.add(M(new THREE.SphereGeometry(0.3, 14, 10), paint(col), { at: [0, 2.3, 0] }));
  return g;
}
// A round granite sea fort with gun ports and a lantern on top (the forts off Portsmouth are round like this).
export function seaFort({ r = 26, h = 9 } = {}) {
  const g = new THREE.Group();
  const stone = canvasTex(512, 128, (c, w, hh) => {
    const rr = rng(5);
    c.fillStyle = '#9a9488'; c.fillRect(0, 0, w, hh);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 24; x++) {
      const v = 135 + rr() * 30;
      c.fillStyle = `rgb(${v},${v - 4},${v - 12})`;
      c.fillRect(x * 22 + (y % 2) * 11 + 1, y * 16 + 1, 20, 14);
    }
  }, { repeat: [6, 1] });
  g.add(M(cyl(r, h, 64), mapped(stone, 0.9), { at: [0, h / 2 - 1, 0] }), M(cyl(r * 0.96, 1.2, 64), matte('#6c6a64', 0.9), { at: [0, h + 0.2, 0] }));
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; g.add(M(rbox(1.4, 1.6, 0.4, 0.1), matte('#2a2830', 0.8), { at: [Math.cos(a) * r * 1.0, h * 0.55, Math.sin(a) * r * 1.0], rot: [0, -a + Math.PI / 2, 0], cast: false })); }
  g.add(M(cyl(1.6, 3.5, 16), paint('#f2ede0'), { at: [0, h + 2.2, 0] }), M(cyl(1.9, 1.4, 16), glass('#ffe9b0', 0.7), { at: [0, h + 4.6, 0] }), M(new THREE.ConeGeometry(2, 1.4, 16), paint('#b23a2e'), { at: [0, h + 6, 0] }));
  g.add(M(cyl(0.12, 8, 6), matte('#e8dcc0', 0.6), { at: [6, h + 4, 0] }));
  return g;
}
