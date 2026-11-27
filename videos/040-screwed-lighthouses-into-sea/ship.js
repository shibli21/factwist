// 040: a sailing ship of the early 1800s and the hull helper, copied from 031's props.js (same channel code), so this
// video does not depend on another video's folder. Built in its own space: x along the length (stern -L/2, bow +L/2),
// y up with the waterline at y = 0, z across. Nothing moves by itself.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, copper, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, plankTex, signTex, rng } from '@kit/toy/parts.js';

export const WALNUT = '#6a3c24', TAR = '#2a2228', CANVAS = '#efe4c8', SPAR = '#b88a52';

// ---- hull -------------------------------------------------------------------------------------------------------
// The side surface of a hull (after 024's ships.js). half(u), top(u), keel(u): half-beam, deck-edge height and keel
// height at u = 0 (stern) .. 1 (bow). uv: x = u along the hull, y = share of the height.
export function hullSides({ L, half, top, keel, n = 56, m = 9, fullness = 0.55 }) {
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
  const c0 = pos.length / 3, y0 = (top(0) + keel(0)) / 2;
  pos.push(-L / 2, y0, 0); uv.push(0, y0);
  for (let j = 0; j < ring - 1; j++) idx.push(c0, j + 1, j);
  for (let k = 1; k < uv.length; k += 2) uv[k] = (uv[k] - ymin) / (ymax - ymin);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return { geo, ymin, ymax };
}
// A planked deck over the hull at height y(u) with a rectangular hole (the hatch) cut out of it.
function deckGeometry({ L, half, y, hole = null, n = 60, k = 12 }) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = -L / 2 + u * L, hb = Math.max(half(u) - 0.04, 0.001);
    for (let j = 0; j <= k; j++) { const z = (j / k * 2 - 1) * hb; pos.push(x, y(u) + 0.05 * (1 - (z / (hb + 1e-3)) ** 2), z); uv.push(x / 3, z / 3); }
  }
  const inHole = (x, z) => hole && x > hole[0] && x < hole[1] && z > hole[2] && z < hole[3];
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
    const a = i * (k + 1) + j, b = a + k + 1;
    const cx = (pos[a * 3] + pos[b * 3]) / 2, cz = (pos[a * 3 + 2] + pos[(a + 1) * 3 + 2]) / 2;
    if (inHole(cx, cz)) continue;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
// Hull paint: copper sheathing below the water, a black boot top, the hull colour, a painted band with ports.
function hullTex(ymin, ymax, { hull, stripe, ports = 9, portCol = '#1c1a20', wl = 0.15, band0, band1 }) {
  return canvasTex(1024, 512, (c, w, h) => {
    const Y = (y) => h * (1 - (y - ymin) / (ymax - ymin));
    c.fillStyle = hull; c.fillRect(0, 0, w, h);
    c.fillStyle = '#b8683a'; c.fillRect(0, Y(wl - 0.25), w, h); // copper
    const r = rng(4);
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${90 + r() * 60},${150 + r() * 50},${110 + r() * 40},${0.08 + r() * 0.12})`; c.fillRect(r() * w, Y(wl - 0.3) + r() * (h - Y(wl - 0.3)), 6 + r() * 16, 3 + r() * 6); }
    c.strokeStyle = 'rgba(60,30,20,0.35)'; c.lineWidth = 1;
    for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, Y(wl - 0.25)); c.lineTo(x, h); c.stroke(); }
    c.fillStyle = '#1c1b22'; c.fillRect(0, Y(wl + 0.12), w, Y(wl - 0.25) - Y(wl + 0.12)); // boot top
    c.fillStyle = stripe; c.fillRect(0, Y(band1), w, Y(band0) - Y(band1));
    c.fillStyle = portCol;
    for (let i = 0; i < ports; i++) { const x = w * (0.18 + (0.62 * (i + 0.5)) / ports); c.fillRect(x - 12, Y(band1) + 4, 24, Y(band0) - Y(band1) - 8); }
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(0, Y(band1) - 2, w, 2);
  });
}
const _deckMats = new Map();
function deckMat(base, seed) {
  const k = base + seed;
  if (!_deckMats.has(k)) { const t = plankTex(base, seed, 8, [1, 1]); _deckMats.set(k, mapped(t, 0.7)); }
  return _deckMats.get(k);
}
// a thin rod from a to b (rigging, shrouds, stays)
const _Y = new THREE.Vector3(0, 1, 0);
export function rod(a, b, r = 0.025, mat = matte(TAR, 0.7), seg = 5) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const m = M(cyl(r, len, seg), mat, { cast: false });
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(_Y, d.normalize());
  return m;
}
// A square sail hanging under a yard: w wide (along z), h tall, its belly pushed to +x. Returns the mesh; set
// userData.fill(k) to billow it (0 slack .. 1 full).
function squareSail(w, h, belly = 0.7) {
  const geo = new THREE.PlaneGeometry(w, h, 10, 6);
  geo.rotateY(Math.PI / 2); // now in the y-z plane, facing +x
  const base = geo.attributes.position.array.slice();
  const mat = paint(CANVAS, { roughness: 0.62, clearcoat: 0.15, side: THREE.DoubleSide });
  const m = M(geo, mat, { cast: true });
  m.userData.fill = (k) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = base[i * 3 + 1], z = base[i * 3 + 2];
      const u = (z / w) + 0.5, v = 0.5 - y / h;
      p.setX(i, belly * k * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * 1.15 + 0.05)));
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  };
  m.userData.fill(0.6);
  return m;
}

// A sailing ship of the early 1800s. masts: [[x, height], ...] from bow to stern. sails: 'furled' | 'set' | 'tops'.
// hatch: [x0, x1, halfWidth] cut in the deck with a coaming round it; hold: build the inside of the hold below it.
// userData: { L, B, deckY(x), hatch: { x0, x1, hw, y }, hold: Group, cover: Group (the hatch boards), sails: [mesh],
//             flags: [], setFill(k) }
export function makeSailShip({ L = 22, B = 6.4, masts = [[3.4, 17.5], [-3.6, 18.5]], name = 'FAVORITE', hull = '#24232b', stripe = '#d9b25a', ports = 8, sails = 'furled', hatch = [-1.4, 1.4, 1.1], hold = false, seed = 1, boat = true } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const half = (u) => (B / 2) * Math.pow(Math.sin(Math.min(1, (u + 0.1) / 0.32) * Math.PI / 2), 0.55) * (u > 0.6 ? Math.pow(Math.cos(((u - 0.6) / 0.4) * Math.PI / 2), 0.72) : 1);
  const deck = (u) => 1.75 + 0.75 * Math.pow(Math.abs(u - 0.45) / 0.55, 2.2);
  const rail = (u) => deck(u) + 0.95;
  const keel = (u) => -2.3 + (u > 0.85 ? (u - 0.85) * 6 : 0);
  const H = hullSides({ L, half, top: rail, keel, n: 64, m: 9, fullness: 0.42 });
  const tex = hullTex(H.ymin, H.ymax, { hull, stripe, ports, band0: 2.05, band1: 2.45 });
  g.add(M(H.geo, paint('#ffffff', { map: tex, side: THREE.DoubleSide, roughness: 0.3 })));
  const U = (x) => (x + L / 2) / L, dY = (x) => deck(U(x)), hB = (x) => half(U(x));
  const [hx0, hx1, hw] = hatch;
  g.add(M(deckGeometry({ L, half, y: deck, hole: [hx0, hx1, -hw, hw] }), deckMat('#c9a874', 3 + seed)));
  // cap rail along the top of the bulwark, in the stripe colour, and a darker inside to the bulwark
  for (const s of [1, -1]) {
    const pts = [];
    for (let i = 0; i <= 40; i++) { const u = 0.005 + (i / 40) * 0.985; pts.push([-L / 2 + u * L, rail(u) + 0.03, s * half(u)]); }
    g.add(M(pipe(pts, 0.08, 6, 120), paint(WALNUT, { roughness: 0.4 })));
    const pts2 = pts.map(([x, y, z]) => [x, y - 0.62, z * 0.985]);
    g.add(M(pipe(pts2, 0.05, 5, 120), paint(stripe, { roughness: 0.35 }), { cast: false }));
  }
  // the hatch: a raised coaming with a brass lip, and the hold (or a dark well) under it
  const hy = dY((hx0 + hx1) / 2);
  const coam = paint(WALNUT, { roughness: 0.4 });
  for (const s of [1, -1]) {
    g.add(M(rbox(hx1 - hx0 + 0.24, 0.42, 0.12, 0.03), coam, { at: [(hx0 + hx1) / 2, hy + 0.2, s * (hw + 0.06)] }));
    g.add(M(rbox(0.12, 0.42, hw * 2 + 0.24, 0.03), coam, { at: [s > 0 ? hx1 + 0.06 : hx0 - 0.06, hy + 0.2, 0] }));
    g.add(M(rbox(hx1 - hx0 + 0.3, 0.04, 0.06, 0.01), brass(0.22), { at: [(hx0 + hx1) / 2, hy + 0.43, s * (hw + 0.09)] }));
  }
  // hatch boards (lifted off in Calcutta): a group the place can move
  const cover = new THREE.Group();
  const nb = 4;
  for (let i = 0; i < nb; i++) {
    const bw = (hx1 - hx0) / nb;
    const b = G(M(rbox(bw - 0.03, 0.08, hw * 2 + 0.05, 0.02), mapped(plankTex('#b08a5a', 11 + i, 4), 0.8)), M(rbox(bw * 0.12, 0.06, 0.12, 0.02), iron(), { at: [0, 0.06, 0] }));
    b.position.set(hx0 + bw * (i + 0.5), hy + 0.42, 0);
    cover.add(b);
  }
  g.add(cover);
  // the hold: dark timber walls and ribs below the hatch, deep enough to see the ice
  const holdG = new THREE.Group();
  const HD = 2.2; // depth below the deck
  const holdW = Math.min(hB(hx0), hB(hx1)) * 0.86;
  const timber = mapped(plankTex('#7a5234', 21, 10, [1, 1]), 0.75);
  holdG.add(M(new THREE.BoxGeometry(hx1 - hx0 + 3.6, HD, holdW * 2), new THREE.MeshStandardMaterial({ map: plankTex('#6a4228', 22, 12, [2, 1]), roughness: 0.8, side: THREE.BackSide }), { at: [(hx0 + hx1) / 2, hy - HD / 2 - 0.02, 0], cast: false }));
  for (let i = -3; i <= 3; i++) for (const s of [1, -1]) holdG.add(M(rbox(0.16, HD, 0.14, 0.03), timber, { at: [(hx0 + hx1) / 2 + i * 0.75, hy - HD / 2, s * (holdW - 0.08)], cast: false }));
  holdG.userData = { floor: hy - HD, w: holdW, x0: (hx0 + hx1) / 2 - (hx1 - hx0 + 3.6) / 2, x1: (hx0 + hx1) / 2 + (hx1 - hx0 + 3.6) / 2 };
  if (hold) g.add(holdG);
  else g.add(M(new THREE.PlaneGeometry(hx1 - hx0, hw * 2), matte('#17110f', 1), { rot: [-Math.PI / 2, 0, 0], at: [(hx0 + hx1) / 2, hy - 0.4, 0], cast: false }));

  // masts, tops, yards, sails, shrouds
  const spar = paint(SPAR, { roughness: 0.45, clearcoat: 0.4 });
  const sailMeshes = [];
  masts.forEach(([mx, mh], mi) => {
    const y0 = dY(mx);
    g.add(M(cyl(0.24, mh * 0.55, 12, 0.2), spar, { at: [mx, y0 + mh * 0.275, 0] }));
    g.add(M(cyl(0.16, mh * 0.32, 10, 0.12), spar, { at: [mx, y0 + mh * 0.55 + mh * 0.13, 0] }));
    g.add(M(cyl(0.11, mh * 0.2, 8, 0.06), spar, { at: [mx, y0 + mh * 0.84 + mh * 0.06, 0] }));
    for (const k of [0.25, 0.53, 0.82]) g.add(M(band(0.2 * (1.1 - k * 0.5), 0.12, 0.025, 14), iron(), { at: [mx, y0 + mh * k, 0] }));
    // the top: a platform with a black rim, and a brass truck at the masthead
    g.add(M(rbox(1.4, 0.1, 2.2, 0.03), paint(TAR, { roughness: 0.5 }), { at: [mx - 0.1, y0 + mh * 0.55, 0] }));
    g.add(M(new THREE.SphereGeometry(0.13, 12, 8), brass(0.2), { at: [mx, y0 + mh * 0.99, 0] }));
    const yards = [[0.42, 0.62], [0.62, 0.5], [0.8, 0.36], [0.94, 0.25]];
    yards.forEach(([k, wk], yi) => {
      const yy = y0 + mh * k, w = B * 2.1 * wk + 1;
      g.add(M(cyl(0.11, w, 10, 0.07).rotateX(Math.PI / 2), spar, { at: [mx + 0.25, yy, 0] }));
      const setThis = sails === 'set' || (sails === 'tops' && yi === 1);
      if (setThis) {
        const below = yi === 0 ? y0 + 2.6 : y0 + mh * yards[yi - 1][0] + 0.3;
        const h = yy - below - 0.2;
        const s = squareSail(w * 0.92, h, 0.55 + 0.15 * (yi === 0));
        s.position.set(mx + 0.35, yy - h / 2 - 0.15, 0);
        g.add(s);
        sailMeshes.push(s);
      } else {
        g.add(M(cyl(0.2, w * 0.86, 10).rotateX(Math.PI / 2), paint(CANVAS, { roughness: 0.7, clearcoat: 0.1 }), { at: [mx + 0.32, yy - 0.12, 0], scale: [1, 1, 0.8] }));
        for (let i = -2; i <= 2; i++) g.add(M(new THREE.TorusGeometry(0.22, 0.025, 5, 10), matte(TAR, 0.7), { at: [mx + 0.32, yy - 0.12, i * w * 0.18], rot: [0, Math.PI / 2, 0], cast: false }));
      }
      // lifts and braces
      for (const s of [1, -1]) g.add(rod([mx + 0.25, yy, s * w / 2], [mx, y0 + mh * Math.min(0.99, k + 0.12), 0], 0.012));
    });
    // shrouds with deadeyes on the channels
    for (const s of [1, -1]) {
      const z = s * (hB(mx) + 0.12);
      for (let i = -2; i <= 2; i++) {
        const fx = mx + i * 0.42 - 0.3, fy = dY(fx) + 1.25;
        g.add(rod([fx, fy, z], [mx, y0 + mh * 0.54, s * 0.95], 0.022));
        g.add(M(cyl(0.11, 0.07, 10).rotateX(Math.PI / 2), paint(TAR, { roughness: 0.35 }), { at: [fx, fy, z + s * 0.02] }));
        g.add(rod([fx, fy - 0.1, z], [fx, fy - 0.9, z * 0.99], 0.03, iron()));
      }
      g.add(M(rbox(2.6, 0.12, 0.3, 0.03), paint(WALNUT, { roughness: 0.4 }), { at: [mx - 0.3, dY(mx) + 1.15, s * (hB(mx) + 0.05)] })); // channel
      for (let i = 0; i < 5; i++) g.add(rod([mx - 1.1 + i * 0.45, dY(mx) + 1.25, z], [mx - 1.1 + i * 0.45 + 0.02, dY(mx) + 1.25 + 0.0, z], 0.01)); // ratline hint
    }
    // stay forward to the next mast or the bowsprit
    const fwd = mi === 0 ? [L / 2 + 6.2, dY(L / 2 - 0.5) + 2.6, 0] : [masts[mi - 1][0], dY(masts[mi - 1][0]) + masts[mi - 1][1] * 0.5, 0];
    g.add(rod([mx, y0 + mh * 0.56, 0], fwd, 0.03));
  });
  // bowsprit and jib boom, with a jib stay
  const bx = L / 2 - 1.2, by = dY(bx) + 0.5;
  g.add(M(pipe([[bx, by, 0], [L / 2 + 3.5, by + 1.4, 0], [L / 2 + 6.6, by + 2.4, 0]], 0.17, 10, 20), spar));
  g.add(M(band(0.19, 0.12, 0.03, 12).rotateZ(-1.15), iron(), { at: [L / 2 + 1.2, by + 0.55, 0] }));
  // figurehead block and a gilt scroll at the bow
  g.add(M(new THREE.SphereGeometry(0.32, 14, 10), paint('#f2ead6', { roughness: 0.3 }), { at: [L / 2 - 0.15, dY(L / 2) - 0.2, 0], scale: [1.4, 1, 0.7] }));
  g.add(M(new THREE.TorusGeometry(0.28, 0.05, 8, 20, Math.PI * 1.4), brass(0.2), { at: [L / 2 - 0.45, dY(L / 2) - 0.6, 0.45], rot: [0, 0.5, 0] }), M(new THREE.TorusGeometry(0.28, 0.05, 8, 20, Math.PI * 1.4), brass(0.2), { at: [L / 2 - 0.45, dY(L / 2) - 0.6, -0.45], rot: [0, -0.5 + Math.PI, 0] }));
  // anchors on the catheads
  for (const s of [1, -1]) {
    const ax = L / 2 - 2.4, az = s * (hB(ax) + 0.2);
    g.add(M(rbox(0.9, 0.18, 0.18, 0.03), paint(WALNUT), { at: [ax + 0.3, dY(ax) + 0.85, s * (hB(ax) - 0.2)], rot: [0, s * 0.3, 0] }));
    const anc = G(M(cyl(0.06, 1.7, 8), iron(), { at: [0, 0, 0] }), M(new THREE.TorusGeometry(0.5, 0.06, 6, 14, Math.PI), iron(), { at: [0, -0.7, 0], rot: [0, 0, Math.PI] }), M(cyl(0.05, 1.3, 6).rotateX(Math.PI / 2), paint(WALNUT), { at: [0, 0.7, 0] }), M(new THREE.TorusGeometry(0.1, 0.03, 6, 10), iron(), { at: [0, 0.92, 0] }));
    at(anc, ax + 0.4, dY(ax) - 0.3, az);
    anc.rotation.z = 0.15;
    g.add(anc);
  }
  // after deck: wheel, binnacle, lantern, skylight; forward: capstan, bell, galley chimney; casks, coils, a boat
  const wx = -L / 2 + 2.6, wy = dY(wx);
  const wheel = new THREE.Group();
  wheel.add(M(new THREE.TorusGeometry(0.55, 0.04, 8, 28), paint(WALNUT, { roughness: 0.35 })));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; wheel.add(M(cyl(0.025, 1.4, 6), paint(WALNUT, { roughness: 0.35 }), { at: [0, 0, 0], rot: [0, 0, a] })); }
  wheel.add(M(cyl(0.1, 0.12, 14).rotateX(Math.PI / 2), brass(0.2)));
  wheel.rotation.y = Math.PI / 2;
  wheel.position.set(wx, wy + 1.05, 0);
  g.add(wheel, M(rbox(0.25, 1.0, 0.5, 0.04), paint(WALNUT), { at: [wx - 0.15, wy + 0.5, 0] }));
  g.add(M(cyl(0.2, 0.9, 12), paint(WALNUT), { at: [wx + 1.3, wy + 0.45, 0] }), M(new THREE.SphereGeometry(0.22, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), brass(0.18), { at: [wx + 1.3, wy + 0.9, 0] }));
  g.add(M(rbox(1.0, 0.4, 0.9, 0.05), paint('#2f4f45'), { at: [wx + 2.6, wy + 0.2, 0] }), M(rbox(0.9, 0.06, 0.8, 0.02), new THREE.MeshPhysicalMaterial({ color: '#b9dbe6', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.6 }), { at: [wx + 2.6, wy + 0.43, 0] }));
  const lantern = G(M(cyl(0.16, 0.36, 8), glow('#ffd58a', 1.6), { at: [0, 0.2, 0] }), M(new THREE.ConeGeometry(0.2, 0.2, 8), brass(0.2), { at: [0, 0.48, 0] }), M(cyl(0.18, 0.05, 8), brass(0.2), { at: [0, 0.0, 0] }), M(cyl(0.03, 1.1, 6), iron(), { at: [0.2, -0.3, 0], rot: [0, 0, 0.6] }));
  at(lantern, -L / 2 - 0.35, rail(0) + 0.8, 0);
  g.add(lantern);
  const cx = masts[0][0] - 2.2, cyy = dY(cx);
  g.add(M(lathe([[0.32, 0], [0.32, 0.12], [0.24, 0.2], [0.24, 0.6], [0.3, 0.68], [0.3, 0.8], [0.1, 0.84], [0, 0.84]], 18), paint(WALNUT, { roughness: 0.35 }), { at: [cx, cyy, 0] }), M(band(0.25, 0.05, 0.02, 18), brass(0.2), { at: [cx, cyy + 0.4, 0] }));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; g.add(M(cyl(0.03, 1.5, 6).rotateZ(Math.PI / 2), paint(SPAR), { at: [cx, cyy + 0.72, 0], rot: [0, a, 0] })); }
  const bx2 = masts[0][0] + 1.5, byy = dY(bx2);
  g.add(M(rbox(0.08, 1.1, 0.08, 0.02), paint(WALNUT), { at: [bx2, byy + 0.55, 0.45] }), M(rbox(0.08, 1.1, 0.08, 0.02), paint(WALNUT), { at: [bx2, byy + 0.55, -0.45] }), M(rbox(0.12, 0.1, 1.0, 0.02), paint(WALNUT), { at: [bx2, byy + 1.1, 0] }));
  g.add(M(lathe([[0, 0.3], [0.08, 0.29], [0.14, 0.2], [0.17, 0.05], [0.2, 0], [0.19, -0.02], [0, 0.0]], 18), brass(0.15), { at: [bx2, byy + 0.72, 0] }));
  g.add(M(cyl(0.12, 0.9, 10), iron(), { at: [masts[0][0] - 1.0, dY(masts[0][0] - 1) + 0.6, 0.9] }), M(cyl(0.16, 0.1, 10), iron(), { at: [masts[0][0] - 1.0, dY(masts[0][0] - 1) + 1.05, 0.9] }));
  const cask = (x, z, s = 1) => {
    const c = G(M(lathe([[0.24, 0], [0.29, 0.18], [0.3, 0.32], [0.29, 0.46], [0.24, 0.64], [0, 0.64]].map(([a, b]) => [a * s, b * s]), 16), mapped(plankTex('#9a6a3c', 31, 10), 0.6)));
    for (const k of [0.08, 0.56]) c.add(M(band(0.265 * s, 0.04, 0.012, 16), iron(), { at: [0, k * s, 0] }));
    at(c, x, dY(x), z);
    return c;
  };
  g.add(cask(masts[masts.length - 1][0] - 1.4, hB(masts[masts.length - 1][0]) - 0.6), cask(masts[masts.length - 1][0] - 2.0, hB(masts[masts.length - 1][0]) - 0.65), cask(masts[0][0] + 2.6, -hB(masts[0][0]) + 0.7, 0.9));
  const coil = (x, z) => { const c = new THREE.Group(); for (let i = 0; i < 4; i++) c.add(M(new THREE.TorusGeometry(0.26 - i * 0.04, 0.035, 6, 20), matte('#c8b088', 0.85), { at: [0, 0.035 + i * 0.05, 0], rot: [Math.PI / 2, 0, 0] })); return at(c, x, dY(x), z); };
  g.add(coil(wx + 1.2, 1.4), coil(masts[0][0] + 0.9, -1.2), coil(masts[0][0] + 0.9, 1.3));
  // pin rails along the bulwark with belaying pins
  for (const s of [1, -1]) for (const [mx] of masts) {
    const px = mx - 0.4;
    g.add(M(rbox(1.6, 0.08, 0.14, 0.02), paint(WALNUT), { at: [px, dY(px) + 0.75, s * (hB(px) - 0.25)] }));
    for (let i = 0; i < 6; i++) g.add(M(cyl(0.025, 0.28, 6), paint('#e9dcc0'), { at: [px - 0.65 + i * 0.26, dY(px) + 0.8, s * (hB(px) - 0.25)] }));
  }
  if (boat) { // a ship's boat upturned on the main hatch side, on chocks
    const bxp = masts[masts.length - 1][0] + 2.0;
    if (bxp + 1.6 < hx0 || bxp - 1.6 > hx1) {
      const bh = hullSides({ L: 3.6, half: (u) => 0.7 * Math.pow(Math.sin(Math.min(1, u + 0.12) * Math.PI), 0.55), top: () => 0.4, keel: () => -0.25, n: 14, m: 4, fullness: 0.6 });
      const bt = M(bh.geo, paint('#2b5a8a', { side: THREE.DoubleSide }), { rot: [Math.PI, 0, 0], at: [bxp, dY(bxp) + 0.75, -1.4] });
      g.add(bt);
    }
  }
  // the stern: windows, a gilt name board
  const sy = rail(0) - 0.55, sx = -L / 2 + 0.02;
  g.add(M(new THREE.PlaneGeometry(half(0) * 1.5, 0.5), mapped(signTex([name], { w: 512, h: 96, bg: '#1d1b22', fg: '#f2c25a', border: '#f2c25a' }), 0.4), { at: [sx - 0.03, sy, 0], rot: [0, -Math.PI / 2, 0], cast: false }));
  for (let i = -2; i <= 2; i++) g.add(M(new THREE.PlaneGeometry(0.32, 0.4), glow('#ffd58a', 1.1), { at: [sx - 0.02, sy - 0.65, i * 0.42], rot: [0, -Math.PI / 2, 0], cast: false }));
  // the name on both bows too
  for (const s of [1, -1]) {
    const nx = L / 2 - 3.4;
    g.add(M(new THREE.PlaneGeometry(2.4, 0.42), mapped(signTex([name], { w: 512, h: 90, bg: null, fg: '#f2c25a', border: null }), 0.4, { transparent: true }), { at: [nx, rail(U(nx)) - 0.35, s * (hB(nx) + 0.03)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  }
  // a red-and-white pennant at the main truck
  const pen = new THREE.Group();
  const pm = masts[masts.length - 1];
  pen.add(M(new THREE.PlaneGeometry(2.6, 0.32), paint('#c8202e', { side: THREE.DoubleSide, roughness: 0.6 }), { at: [-1.3, 0, 0], cast: false }));
  pen.position.set(pm[0], dY(pm[0]) + pm[1] * 0.99, 0);
  g.add(pen);
  g.userData = {
    L, B, deckY: dY, halfAt: hB, hatch: { x0: hx0, x1: hx1, hw, y: hy + 0.42 }, hold: holdG, cover, sails: sailMeshes, pennant: pen,
    setFill(k) { sailMeshes.forEach((s) => s.userData.fill(k)); },
  };
  void r;
  return g;
}
