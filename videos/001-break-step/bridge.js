// The hero prop of 001: a toy iron-chain suspension bridge in the manner of Broughton (1826, 144 ft span).
// Cream cast-iron columns with brass bands on stone piers, black iron eyebar chains with steel pins and brass caps,
// steel hanger rods, a plank deck on red edge beams and iron cross-girders, a red handrail, back-stay chains down to
// granite anchor blocks, and on each anchor an iron lug held by one big bolt.
//
//   const b = makeBridge({ span: 44 });  g.add(b.g)
//   each frame: b.update({ D: (x, z) => dy, stayEnd: { '1,1': [x, y, z] } })
//     D        how far the deck is moved up or down at (x, z) this frame (bounce, drop). 0 = at rest.
//     stayEnd  a back stay whose anchor end has come free: where its loose end is (bridge space)
//   b.colNearFar is the column at +x, +z (the one that falls); turn it with rotation.z (top toward -x).
//
// Bridge space: the deck runs along x from -H to +H with its top at y = 0; +z is the camera side.
// Everything is set from the arguments of update(), so the prop is a pure function of time.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, plankTex, signTex, rng } from '@kit/toy/parts.js';

export const CREAM = '#ece3cc', RED = '#c23f37', NAVY = '#24345e';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Euler();
const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// many copies of one shape, each set every frame
function inst(geo, mat, n, cast = true) {
  const im = new THREE.InstancedMesh(geo, mat, n);
  im.castShadow = cast;
  im.receiveShadow = true;
  im.frustumCulled = false;
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return im;
}
// put instance i of a unit-long shape (along `axis`) between a and b
function span(im, i, a, b, axis = AX, extra = 0) {
  _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const L = _d.length() || 1e-6;
  _q.setFromUnitVectors(axis, _d.multiplyScalar(1 / L));
  _p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  if (axis === AX) _s.set(L + extra, 1, 1); else if (axis === AY) _s.set(1, L + extra, 1); else _s.set(1, 1, L + extra);
  im.setMatrixAt(i, _m.compose(_p, _q, _s));
}
function put(im, i, x, y, z, rx = 0, ry = 0, rz = 0) {
  _e.set(rx, ry, rz);
  _q.setFromEuler(_e);
  im.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q, _s.set(1, 1, 1)));
}

// dressed stone: courses of blocks with mortar lines and a little colour in each block
export function stoneTex(seed = 1, base = '#b7aa95', repeat = [1, 1], rows = 6) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#7c7266'; c.fillRect(0, 0, w, h);
    const rh = h / rows;
    for (let y = 0; y < rows; y++) {
      let x = -((y % 2) * 0.5 + r() * 0.3) * 120;
      while (x < w) {
        const bw = 90 + r() * 70;
        col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.08, (r() - 0.5) * 0.1);
        c.fillStyle = '#' + col.getHexString();
        c.fillRect(x + 3, y * rh + 3, bw - 6, rh - 6);
        c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x + 3, y * rh + 3, bw - 6, 5);
        c.fillStyle = 'rgba(40,30,30,0.12)';
        for (let k = 0; k < 6; k++) c.fillRect(x + 6 + r() * (bw - 16), y * rh + 6 + r() * (rh - 16), 3 + r() * 8, 2 + r() * 4);
        x += bw;
      }
    }
  }, { repeat });
}

// a cast-iron column, pivot at its foot: plinth, fluted shaft, brass bands, capital, saddle, finial
function column(hgt) {
  const g = new THREE.Group(), cream = paint(CREAM, { roughness: 0.3 });
  g.add(M(rbox(0.86, 0.32, 0.86, 0.04), cream, { at: [0, 0.16, 0] }));
  g.add(M(lathe([[0.36, 0.32], [0.36, 0.44], [0.3, 0.52], [0.27, 0.7], [0.22, hgt - 0.9], [0.25, hgt - 0.75], [0.33, hgt - 0.5], [0.36, hgt - 0.35], [0.36, hgt - 0.25], [0, hgt - 0.25]], 28), cream));
  for (let k = 0; k < 12; k++) { // flutes
    const a = (k / 12) * Math.PI * 2;
    g.add(M(rbox(0.045, hgt - 1.75, 0.045, 0.02), cream, { at: [Math.cos(a) * 0.23, (hgt - 0.2) / 2 + 0.22, Math.sin(a) * 0.23] }));
  }
  for (const y of [0.5, 0.72, hgt - 0.78, hgt - 0.42]) g.add(M(new THREE.TorusGeometry(y < 1 ? 0.29 : 0.3, 0.028, 8, 28), brass(0.2), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(0.8, 0.26, 0.62, 0.03), iron(0.35), { at: [0, hgt - 0.12, 0] })); // saddle the chain runs over
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.035, 8, 6), brass(0.25), { at: [sx * 0.33, hgt - 0.12, sz * 0.32] }));
  g.add(M(lathe([[0.1, 0], [0.12, 0.06], [0.05, 0.12], [0.11, 0.22], [0, 0.34]], 16), brass(0.18), { at: [0, hgt + 0.01, 0] }));
  return g;
}

// granite anchor block with an iron plate, a lug (two cheek plates) and the bolt that holds the back stay's end eye.
// The bolt runs along z. Its two halves are returned so a scene can break it.
function anchor() {
  const g = new THREE.Group();
  g.add(M(rbox(1.5, 1.0, 1.3, 0.06), mapped(stoneTex(9, '#9d9a94', [0.5, 0.4], 4), 0.9), { at: [0, 0.3, 0] }));
  g.add(M(rbox(1.0, 0.06, 0.8, 0.02), iron(0.45), { at: [0, 0.83, 0] }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(M(cyl(0.05, 0.06, 6), steel(0.3), { at: [sx * 0.38, 0.88, sz * 0.28] }));
  for (const sz of [-1, 1]) g.add(M(rbox(0.36, 0.42, 0.05, 0.02), iron(0.4), { at: [-0.05, 1.04, sz * 0.12] }));
  const hex = (r, h) => cyl(r, h, 6);
  const boltA = G(M(hex(0.085, 0.07), steel(0.25), { at: [0, 0, 0.2], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.042, 0.2, 10), steel(0.3), { at: [0, 0, 0.07], rot: [Math.PI / 2, 0, 0] }));
  const boltB = G(M(cyl(0.042, 0.2, 10), steel(0.3), { at: [0, 0, -0.07], rot: [Math.PI / 2, 0, 0] }), M(hex(0.08, 0.075), steel(0.25), { at: [0, 0, -0.2], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.05, 0.012, 12), brass(0.25), { at: [0, 0, -0.165], rot: [Math.PI / 2, 0, 0] }));
  for (const b of [boltA, boltB]) { b.position.set(-0.05, 1.12, 0); g.add(b); }
  return { g, boltA, boltB, lug: [-0.05, 1.12, 0] };
}

export function makeBridge({ span: SPAN = 44, w = 4.2, top = 6.0, low = 2.1, back = 7.2, sign = null, seed = 1, pierDepth = 5.6, anchorOut = 1.25 } = {}) {
  const g = new THREE.Group();
  const H = SPAN / 2, xc = H + 0.8, zc = w / 2 + 0.12;
  const C = (x) => low + (top - low) * (x / xc) ** 2; // chain at rest
  const red = paint(RED, { roughness: 0.32 }), ir = iron(0.38), st = steel(0.3), br = brass(0.22);
  const stone = mapped(stoneTex(seed + 3, '#b7aa95', [0.6, 1.2], 8), 0.92);

  // ---- deck ----
  const pitch = 0.25, nP = Math.round(SPAN / pitch);
  const pl = inst(rbox(0.22, 0.07, w, 0.012), mapped(plankTex('#ad8256', seed, 1), 0.82), nP);
  const r = rng(seed), col = new THREE.Color();
  for (let i = 0; i < nP; i++) pl.setColorAt(i, col.setHSL(0.08 + (r() - 0.5) * 0.02, 0.35 + (r() - 0.5) * 0.15, 0.68 + (r() - 0.5) * 0.14));
  const nS = 28, step = SPAN / nS, SX = Array.from({ length: nS + 1 }, (_, j) => -H + j * step);
  const gird = inst(rbox(0.14, 0.16, 2 * zc + 0.3, 0.02), ir, nS + 1);
  const beam = inst(rbox(1, 0.3, 0.16, 0.03), red, nS * 2);
  const post = inst(cyl(0.035, 1, 8), red, (nS + 1) * 2);
  const knob = inst(new THREE.SphereGeometry(0.055, 10, 8), br, (nS + 1) * 2, false);
  const rail = inst(rbox(1, 0.07, 0.07, 0.02), red, nS * 2);
  const hang = inst(cyl(0.022, 1, 8), st, (nS - 1) * 2);
  const clamp = inst(rbox(0.12, 0.14, 0.16, 0.02), br, (nS - 1) * 2, false);
  g.add(pl, gird, beam, post, knob, rail, hang, clamp);

  // ---- chains: main spans and back stays (two eyebars per link, a steel pin with brass caps at each joint) ----
  const nM = 60, nB = 10;
  const nLinks = 2 * nM + 4 * nB, nPins = 2 * (nM + 1) + 4 * (nB + 1);
  const bars = inst(rbox(1, 0.13, 0.035, 0.015), ir, nLinks * 2);
  const pins = inst(cyl(0.032, 0.2, 10), st, nPins);
  const caps = inst(cyl(0.05, 0.025, 12), br, nPins * 2, false);
  g.add(bars, pins, caps);

  // ---- columns, piers, abutments, anchors ----
  const cols = {}, anchors = {};
  for (const sx of [-1, 1]) {
    // abutment: the masonry the deck lands on, down to the river bed
    g.add(M(rbox(3.2, pierDepth, 2 * zc + 2.2, 0.05), stone, { at: [sx * (H + 1.5), -pierDepth / 2 - 0.2, 0] }));
    g.add(M(rbox(3.4, 0.22, 2 * zc + 2.4, 0.04), mapped(stoneTex(seed + 5, '#c9bda7', [1, 0.15], 1), 0.85), { at: [sx * (H + 1.5), -0.105, 0] }));
    for (const sz of [-1, 1]) {
      const c = column(top + 0.25);
      at(c, sx * xc, -0.12, sz * zc);
      g.add(c);
      cols[sx + ',' + sz] = c;
      const a = anchor();
      at(a.g, sx * (xc + back), -0.3, sz * (zc + anchorOut), sx < 0 ? Math.PI : 0); // anchors stand off the road
      g.add(a.g);
      anchors[sx + ',' + sz] = a;
    }
    // an iron cross-beam between the column heads, with a lamp
    g.add(M(rbox(0.22, 0.26, 2 * zc, 0.03), ir, { at: [sx * xc, top - 0.55, 0] }));
    for (const sz of [-0.5, 0.5]) g.add(M(new THREE.TorusGeometry(0.55, 0.04, 8, 24, Math.PI), ir, { at: [sx * xc, top - 0.42, sz * zc], rot: [0, Math.PI / 2, 0] }));
    const lamp = G(M(lathe([[0.02, 0], [0.16, 0.06], [0.16, 0.36], [0.2, 0.42], [0, 0.5]], 6), br), M(cyl(0.13, 0.28, 6), new THREE.MeshPhysicalMaterial({ color: '#ffe8b0', emissive: '#ffcf7a', emissiveIntensity: 0.6, roughness: 0.1, transparent: true, opacity: 0.85 }), { at: [0, 0.2, 0], cast: false }));
    lamp.position.set(sx * xc, top - 1.25, 1.2); // off-centre, clear of the name board
    g.add(lamp, M(cyl(0.015, 0.6, 6), ir, { at: [sx * xc, top - 0.72, 1.2] }));
  }
  if (sign) {
    const board = M(rbox(0.08, 0.7, 3.6, 0.02), paint(NAVY, { roughness: 0.4 }), { at: [-xc - 0.14, top - 1.05, 0] });
    const face = mapped(signTex([sign], { w: 1024, h: 180, bg: NAVY, fg: '#f6c35a', border: '#f6c35a' }), 0.5);
    for (const sd of [-1, 1]) board.add(M(new THREE.PlaneGeometry(3.4, 0.6), face, { at: [sd * 0.045, 0, 0], rot: [0, sd * Math.PI / 2, 0], cast: false })); // both faces
    g.add(board);
  }

  const colNearFar = cols['1,1'];
  const TOP0 = new THREE.Vector3(xc, top + 0.13 - 0.12, zc);
  const lugOf = (k) => { const a = anchors[k]; const v = new THREE.Vector3(...a.lug); a.g.updateMatrix(); return v.applyMatrix4(a.g.matrix); };
  const LUG = { '-1,-1': lugOf('-1,-1'), '-1,1': lugOf('-1,1'), '1,-1': lugOf('1,-1'), '1,1': lugOf('1,1') };
  const ZERO = () => 0;
  const topNow = new THREE.Vector3(), A = [0, 0, 0], B = [0, 0, 0], tmp = [];

  function update({ D = ZERO, stayEnd = {} } = {}) {
    // planks
    for (let i = 0; i < nP; i++) {
      const x = -H + (i + 0.5) * pitch, y = D(x, 0), yl = D(x - 0.1, 0), yr = D(x + 0.1, 0);
      const roll = Math.atan2(D(x, w / 2) - D(x, -w / 2), w);
      put(pl, i, x, y - 0.035, 0, roll, 0, Math.atan2(yr - yl, 0.2));
    }
    // girders, beams, posts, rails, hangers
    SX.forEach((x, j) => {
      const roll = Math.atan2(D(x, zc) - D(x, -zc), 2 * zc);
      put(gird, j, x, D(x, 0) - 0.15, 0, roll);
      [-1, 1].forEach((sz, k) => {
        const z = sz * zc, y = D(x, z), n = j * 2 + k;
        span(post, n, [x, y + 0.13, z - sz * 0.02], [x, y + 1.05, z - sz * 0.02], AY);
        put(knob, n, x, y + 1.08, z - sz * 0.02);
        if (j < nS) {
          const x2 = SX[j + 1], y2 = D(x2, z), m = j * 2 + k;
          span(beam, m, [x, y - 0.02, z], [x2, y2 - 0.02, z], AX, 0.02);
          span(rail, m, [x, y + 1.03, z - sz * 0.02], [x2, y2 + 1.03, z - sz * 0.02], AX, 0.04);
        }
      });
    });
    // where the falling column's head is now
    colNearFar.updateMatrix();
    topNow.set(0, top + 0.13, 0).applyMatrix4(colNearFar.matrix);
    // the chains: points along each, links between them
    let li = 0, pi = 0;
    const chainPt = (x, sz) => {
      const z = sz * zc, xd = Math.max(-H, Math.min(H, x));
      let y = C(x) + D(xd, z);
      let X = x, Z = z;
      if (sz > 0 && x > 0) { // the near far-end column drags its end of the chain with it
        const k = smooth((x - (xc - 6)) / 6);
        X += (topNow.x - TOP0.x) * k; y += (topNow.y - TOP0.y) * k; Z += (topNow.z - TOP0.z) * k;
      }
      return [X, y, Z];
    };
    const link = (a, b) => {
      for (const s of [-1, 1]) {
        A[0] = a[0]; A[1] = a[1]; A[2] = a[2] + s * 0.055; B[0] = b[0]; B[1] = b[1]; B[2] = b[2] + s * 0.055;
        span(bars, li++, A, B, AX, 0.1);
      }
    };
    const pin = (p) => {
      put(pins, pi, p[0], p[1], p[2], Math.PI / 2);
      put(caps, pi * 2, p[0], p[1], p[2] + 0.1, Math.PI / 2);
      put(caps, pi * 2 + 1, p[0], p[1], p[2] - 0.1, Math.PI / 2);
      pi++;
    };
    for (const sz of [-1, 1]) {
      let prev = null;
      for (let i = 0; i <= nM; i++) {
        const p = chainPt(-xc + (2 * xc * i) / nM, sz);
        pin(p);
        if (prev) link(prev, p);
        prev = p;
      }
      for (const sx of [-1, 1]) {
        const key = sx + ',' + sz, T = sx > 0 && sz > 0 ? [topNow.x, topNow.y, topNow.z] : [sx * xc, top + 0.01, sz * zc];
        const E = stayEnd[key] || LUG[key].toArray(), sag = stayEnd[key] ? 0.9 : 0.12;
        let pv = null;
        for (let k = 0; k <= nB; k++) {
          const u = k / nB;
          tmp[0] = T[0] + (E[0] - T[0]) * u; tmp[1] = T[1] + (E[1] - T[1]) * u - sag * 4 * u * (1 - u); tmp[2] = T[2] + (E[2] - T[2]) * u;
          const p = [tmp[0], tmp[1], tmp[2]];
          pin(p);
          if (pv) link(pv, p);
          pv = p;
        }
      }
    }
    // hangers: from the deck edge up to the chain above it
    for (let j = 1; j < nS; j++) [-1, 1].forEach((sz, k) => {
      const x = SX[j], z = sz * zc, y = D(x, z), c = chainPt(x, sz), n = (j - 1) * 2 + k;
      span(hang, n, [x, y + 0.1, z + sz * 0.03], [c[0], c[1] - 0.04, c[2] + sz * 0.03], AY);
      put(clamp, n, c[0], c[1] - 0.02, c[2]);
    });
    for (const im of [pl, gird, beam, post, knob, rail, hang, clamp, bars, pins, caps]) im.instanceMatrix.needsUpdate = true;
  }
  update();
  if (pl.instanceColor) pl.instanceColor.needsUpdate = true;

  return { g, update, C, H, xc, zc, w, top, back, cols, colNearFar, anchors, LUG, stations: SX };
}
