// The hero prop of 036: Brunel's Maidenhead railway bridge over the Thames (1838), built in our own toy style.
// Two very flat elliptical brick arches (span 39 m = 128 ft, rise 7.4 m = 24 ft) on one river pier with cutwaters,
// three round flood arches on land at each end, a stone string course, a brick parapet with coping, pilasters, a
// voussoir ring on each face, and Brunel's broad-gauge baulk road on the deck. Under each big arch: the timber
// centring that the directors wanted left in (ribs, lagging, posts on piles, folding wedges, braces, walings, ties,
// iron straps), built from pieces that can drop by GAP (the frame lowered) and fall away (the storm).
//
//   const b = makeBridge({ centring: true });  g.add(b.g)
//   b.centring[i].setDrop(d)          lower the frame under arch i by d metres (0 = tight against the brick)
//   b.centring[i].setWedges(t, t0)    the folding wedges, knocked out at t0 (pure function of t)
//   b.centring[i].frames / .lagging   the pieces, for the storm (each has .home: { p, q } to animate from)
//
// Bridge space: the railway runs along x, the river flows along +z (downstream, toward the usual camera); water y = 0;
// the river pier is at x = 0, the arches are centred on x = -23 and +23. Everything is a pure function of the values
// given to it, so it renders the same for any frame in any order.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { paint, matte, mapped, steel, iron, canvasTex } from '@kit/toy/mat.js';
import { M, G, rbox, rng, scatter } from '@kit/toy/parts.js';

// ---- measures (metres) ----
export const S = 39, RISE = 7.4, YS = 1.2, PW = 7, BW = 9.4, HW = BW / 2, RT = 1.5;
export const XC = [-(PW / 2 + S / 2), PW / 2 + S / 2]; // the two arch centres
export const XE = PW / 2 + S; // abutment faces (42.5)
export const DECK = YS + RISE + RT + 0.7; // top of the spandrels (10.8)
export const RAIL = DECK + 0.5; // rail top
export const TRACK = [-2.1, 2.1], GAUGE = 1.92;
export const GAP = 0.3; // how far the frame was lowered (our toy value: no source gives the size)
export const BANK = 44, GROUND = 1.0; // the river banks and the land
export const END = 74, SLOPE = 1 / 40; // where the embankment starts, and its (toy) gentle fall away from the bridge
export const FLOODR = 3, FLOODY = GROUND + 1.2; // flood arches: radius and springing
export const FLOODX = [52, 60, 68];
export const BRICK = '#b65a3c', STONE = '#d9ccb1', TIMBER = '#b0834f', TIMBER_DK = '#8a6238';
const B0 = -1.5; // foundations, below the water and the ground

// the underside of the big arches at x (null outside them)
export function intrados(x) {
  for (const xc of XC) {
    const u = (x - xc) / (S / 2);
    if (Math.abs(u) <= 1) return YS + RISE * Math.sqrt(1 - u * u);
  }
  return null;
}
// rail height at x (flat over the bridge, falling gently along the embankments)
export const railY = (x) => (Math.abs(x) <= END ? RAIL : RAIL - (Math.abs(x) - END) * SLOPE);

// ---- textures ----
const brickCache = new Map();
export function brickTex(seed = 1, base = BRICK, tile = 3) {
  const k = seed + base + tile;
  if (brickCache.has(k)) return brickCache.get(k);
  const r = rng(seed), col = new THREE.Color();
  const tex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#d6c3a6'; c.fillRect(0, 0, w, h);
    const rows = 18, per = 6, bh = h / rows, bw = w / per;
    for (let y = 0; y < rows; y++) for (let x = -1; x <= per; x++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.12, (r() - 0.5) * 0.12 - (r() < 0.08 ? 0.12 : 0));
      c.fillStyle = '#' + col.getHexString();
      c.fillRect((x + (y % 2) * 0.5) * bw + 2.5, y * bh + 2.5, bw - 5, bh - 5);
    }
    for (let i = 0; i < 30; i++) { // weathering streaks
      c.fillStyle = `rgba(40,30,30,${0.03 + r() * 0.05})`;
      c.fillRect(r() * w, r() * h, 4 + r() * 18, 30 + r() * 140);
    }
  }, { repeat: [1 / tile, 1 / tile] });
  brickCache.set(k, tex);
  return tex;
}
const brickMat = (seed, base, rx, ry) => {
  const t = brickTex(seed, base).clone();
  if (rx) t.repeat.set(rx, ry);
  t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.82, metalness: 0 });
};
function gravelTex(seed = 5) {
  const r = rng(seed);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#7d756c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const v = 80 + r() * 90; c.fillStyle = `rgb(${v},${v - 6},${v - 12})`; c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 3, 0, 6.283); c.fill(); }
  }, { repeat: [40, 1] });
}
// rough-sawn timber: grain along u
const woodCache = new Map();
export function timberMat(base = TIMBER, seed = 1) {
  const k = base + seed;
  if (!woodCache.has(k)) {
    const r = rng(seed), col = new THREE.Color();
    const tex = canvasTex(256, 256, (c, w, h) => {
      col.set(base); c.fillStyle = base; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) {
        col.set(base).offsetHSL(0, (r() - 0.5) * 0.08, (r() - 0.5) * 0.14);
        c.strokeStyle = '#' + col.getHexString(); c.lineWidth = 1 + r() * 3;
        const y = r() * h;
        c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 8, w * 0.7, y + (r() - 0.5) * 8, w, y + (r() - 0.5) * 4); c.stroke();
      }
      for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(60,36,24,0.35)'; c.beginPath(); c.ellipse(r() * w, r() * h, 3 + r() * 5, 2 + r() * 3, 0, 0, 6.283); c.fill(); }
    }, { repeat: [0.5, 0.5] });
    woodCache.set(k, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, metalness: 0 }));
  }
  return woodCache.get(k);
}

// ---- geometry helpers ----
// a box from a to b (a timber, a brace), w x d in section; returned as a geometry already in place
const _Y = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
function beamGeo(a, b, w = 0.22, d = w) {
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), dv = Bv.clone().sub(A), len = dv.length();
  const geo = new THREE.BoxGeometry(w, len, d);
  _q.setFromUnitVectors(_Y, dv.normalize());
  _m.compose(_p.copy(A).add(Bv).multiplyScalar(0.5), _q, _s.set(1, 1, 1));
  geo.applyMatrix4(_m);
  return geo;
}
const boxAt = (w, h, d, x, y, z, ry = 0) => {
  const geo = new THREE.BoxGeometry(w, h, d);
  geo.applyMatrix4(_m.makeRotationY(ry).setPosition(x, y, z));
  return geo;
};
// a band between two curves y = top(x) and y = bot(x), from x0 to x1, extruded from z0 to z1
function bandGeo(top, bot, x0, x1, z0, z1, n = 16) {
  const sh = new THREE.Shape();
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; i ? sh.lineTo(x, top(x)) : sh.moveTo(x, top(x)); }
  for (let i = n; i >= 0; i--) { const x = x0 + ((x1 - x0) * i) / n; sh.lineTo(x, bot(x)); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: false, curveSegments: 1 });
  geo.translate(0, 0, z0);
  return geo;
}
// put a geometry's centre at the origin, and return a mesh standing where the geometry was
function centred(geo, mat, o = {}) {
  geo.computeBoundingBox();
  const c = geo.boundingBox.getCenter(new THREE.Vector3());
  geo.translate(-c.x, -c.y, -c.z);
  const m = M(geo, mat, o);
  m.position.copy(c);
  return m;
}
const ni = (q) => (q.index ? q.toNonIndexed() : q);
const home = (o) => { o.userData.home = { p: o.position.clone(), q: o.quaternion.clone() }; return o; };

// ---- the brickwork ----
function faceShape() {
  const ops = [];
  for (const xc of XC) ops.push({ a: xc - S / 2, b: xc + S / 2, ys: YS, pt: (th) => [xc + (S / 2) * Math.cos(th), YS + RISE * Math.sin(th)], n: 48 });
  for (const s of [-1, 1]) for (const fx of FLOODX) ops.push({ a: s * fx - FLOODR, b: s * fx + FLOODR, ys: FLOODY, pt: (th) => [s * fx + FLOODR * Math.cos(th), FLOODY + FLOODR * Math.sin(th)], n: 20 });
  ops.sort((p, q) => p.a - q.a);
  const sh = new THREE.Shape();
  sh.moveTo(-END, B0);
  for (const o of ops) {
    sh.lineTo(o.a, B0); sh.lineTo(o.a, o.ys);
    for (let i = 1; i < o.n; i++) { const [x, y] = o.pt(Math.PI - (Math.PI * i) / o.n); sh.lineTo(x, y); }
    sh.lineTo(o.b, o.ys); sh.lineTo(o.b, B0);
  }
  sh.lineTo(END, B0); sh.lineTo(END, DECK); sh.lineTo(-END, DECK); sh.lineTo(-END, B0);
  return sh;
}

// voussoirs: one ring of bricks proud of each face, round every arch
function voussoirs() {
  const spots = [];
  const ring = (cx, a, b, ys, n, depth, layer = 0) => {
    for (let i = 0; i < n; i++) {
      const th = Math.PI - (Math.PI * (i + 0.5)) / n, th0 = Math.PI - (Math.PI * i) / n, th1 = Math.PI - (Math.PI * (i + 1)) / n;
      const P = (t) => new THREE.Vector2(cx + a * Math.cos(t), ys + b * Math.sin(t));
      const nrm = new THREE.Vector2(b * Math.cos(th), a * Math.sin(th)).normalize();
      const wdt = P(th0).distanceTo(P(th1));
      spots.push({ p: P(th).addScaledVector(nrm, depth / 2), n: nrm, w: wdt, d: depth - 0.04, k: i + layer, layer });
    }
  };
  // three rings of brick round each big arch (as the real ones are built in rings), two round each flood arch
  for (const xc of XC) for (let k = 0; k < 3; k++) ring(xc, S / 2 + (k * RT) / 3, RISE + (k * RT) / 3, YS, 96 + k * 6, RT / 3, k);
  for (const s of [-1, 1]) for (const fx of FLOODX) for (let k = 0; k < 2; k++) ring(s * fx, FLOODR + k * 0.35, FLOODR + k * 0.35, FLOODY, 22 + k * 3, 0.35, k);
  const geo = rbox(1, 1, 1, 0.12, 2);
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72, metalness: 0 });
  const im = new THREE.InstancedMesh(geo, mat, spots.length * 2);
  const col = new THREE.Color(), r = rng(17);
  let i = 0;
  for (const z of [HW + 0.06, -HW - 0.06]) for (const s of spots) {
    _q.setFromUnitVectors(_Y, new THREE.Vector3(s.n.x, s.n.y, 0));
    _m.compose(_p.set(s.p.x, s.p.y, z + Math.sign(z) * 0.03 * (s.layer === 0 ? 1 : 0)), _q, _s.set(s.w - 0.04, s.d, 0.34));
    im.setMatrixAt(i, _m);
    im.setColorAt(i, col.set(s.k % 2 ? '#a8492f' : '#bd5d3c').offsetHSL(0, 0, (r() - 0.5) * 0.06));
    i++;
  }
  im.castShadow = true; im.receiveShadow = true;
  return im;
}

// ---- the centring under one arch ----
const RIBZ = [-4.2, -2.1, 0, 2.1, 4.2];
export const POSTX = [-16.5, -11, -5.5, 0, 5.5, 11, 16.5];
const LAG = 0.13, RIBD = 0.55, WEDGE = 0.14, PLATE = 0.04;
export const postTop = (xc, dx) => intrados(xc + dx) - LAG - RIBD - 2 * WEDGE - PLATE;
export function makeCentring(xc, { staging = false, seed = 1 } = {}) {
  const g = new THREE.Group();
  const tim = timberMat(TIMBER, seed), dk = timberMat(TIMBER_DK, seed + 1), lag = timberMat('#c29a64', seed + 2);
  const I = (x) => intrados(Math.min(xc + S / 2, Math.max(xc - S / 2, x)));
  const x0 = xc - S / 2 + 0.9, x1 = xc + S / 2 - 0.9;
  // lagging: eight curved sections of boards, tight under the brick; each carries the cross ties under it
  const lagging = [];
  const NL = 8;
  for (let k = 0; k < NL; k++) {
    const a = x0 + ((x1 - x0) * k) / NL, b = x0 + ((x1 - x0) * (k + 1)) / NL;
    const geos = [bandGeo((x) => I(x) - 0.004, (x) => I(x) - LAG, a + 0.02, b - 0.02, -HW - 0.12, HW + 0.12, 10)];
    for (const dx of POSTX) { const x = xc + dx; if (x >= a && x < b) geos.push(boxAt(0.2, 0.2, BW - 0.2, x, I(x) - LAG - RIBD - 0.16, 0)); }
    const piece = centred(geos.length > 1 ? mergeGeometries(geos.map(ni)) : geos[0], lag);
    lagging.push(home(piece));
    g.add(piece);
  }
  // board joints drawn as thin dark strips on the outer edge of each lagging section are given by the plank map
  // rib frames: one per rib plane (posts on piles, braces, walings, base plates), with the curved rib above the wedges
  const frames = [];
  const upperAll = [];
  const wedgeSpots = [];
  for (const [ri, z] of RIBZ.entries()) {
    const fg = new THREE.Group();
    const base = [];
    for (const dx of POSTX) {
      const x = xc + dx, yt = postTop(xc, dx);
      base.push(boxAt(0.36, yt - B0, 0.36, x, (yt + B0) / 2, z));
      base.push(boxAt(0.52, PLATE, 0.46, x, yt + PLATE / 2, z)); // cap plate
      wedgeSpots.push({ x, y: yt + PLATE, z, ri });
    }
    for (let i = 0; i < POSTX.length - 1; i++) { // X braces between posts, and walings along the frame
      const xa = xc + POSTX[i], xb = xc + POSTX[i + 1], ya = postTop(xc, POSTX[i]) - 0.4, yb = postTop(xc, POSTX[i + 1]) - 0.4;
      base.push(beamGeo([xa, 0.3, z + 0.2], [xb, Math.min(ya, yb), z + 0.2], 0.16, 0.12));
      base.push(beamGeo([xb, 0.3, z - 0.2], [xa, Math.min(ya, yb), z - 0.2], 0.16, 0.12));
      base.push(beamGeo([xa - 0.2, 2.2, z + 0.24], [xb + 0.2, 2.2, z + 0.24], 0.2, 0.1));
    }
    const fm = home(centred(mergeGeometries(base.map(ni)), ri % 2 ? tim : dk));
    fg.add(fm);
    // the curved rib in four sections, with iron straps over the joints
    const up = new THREE.Group();
    const ribs = [];
    for (let k = 0; k < 4; k++) {
      const a = x0 + ((x1 - x0) * k) / 4, b = x0 + ((x1 - x0) * (k + 1)) / 4;
      ribs.push(bandGeo((x) => I(x) - LAG, (x) => I(x) - LAG - RIBD, a, b - 0.03, z - 0.16, z + 0.16, 14));
    }
    up.add(M(mergeGeometries(ribs), tim));
    fg.add(up);
    upperAll.push(up);
    g.add(fg);
    frames.push(home(fg));
  }
  // folding wedges: two per post, driven out to lower the frame
  const wedgeGeo = rbox(0.58, WEDGE, 0.32, 0.015);
  const wedges = new THREE.InstancedMesh(wedgeGeo, timberMat('#d3a86c', seed + 5), wedgeSpots.length * 2);
  wedges.castShadow = wedges.receiveShadow = true;
  g.add(wedges);
  const wq = new THREE.Quaternion(), e = new THREE.Euler();
  function setWedges(t, t0 = Infinity) {
    let i = 0;
    for (const w of wedgeSpots) for (const s of [-1, 1]) {
      const k = Math.max(0, t - (t0 + (w.ri * 0.07 + Math.abs(w.x - xc) * 0.004))); // all at once, a few hundredths apart
      const out = Math.min(1, k / 0.12) * 0.55 + Math.max(0, k - 0.12) * 1.6; // knocked out, then flying
      const fall = k > 0.12 ? 4.9 * (k - 0.12) ** 2 : 0;
      const y = w.y + WEDGE * (s > 0 ? 1.5 : 0.5) - fall;
      e.set(0, 0, s * 0.06 + (k > 0.12 ? s * (k - 0.12) * 5 : 0));
      wq.setFromEuler(e);
      _m.compose(_p.set(w.x + s * out, y, w.z), wq, _s.set(1, y < -0.3 ? 0.0001 : 1, 1));
      wedges.setMatrixAt(i++, _m);
    }
    wedges.instanceMatrix.needsUpdate = true;
  }
  setWedges(0);
  function setDrop(d) { for (const up of upperAll) up.position.y = -d; for (const l of lagging) l.position.y = l.userData.home.p.y - d; }

  // a working stage at the downstream face, round the post at dx = -11 (people stand on it): boards, rail, ladder
  let stage = null;
  if (staging) {
    stage = new THREE.Group();
    const dx = -11, x = xc + dx, yt = postTop(xc, dx), top = yt - 1.05;
    const bt = timberMat('#b99063', seed + 7);
    const boards = [];
    for (let i = 0; i < 9; i++) boards.push(boxAt(5.4, 0.07, 0.3, x, top - 0.035, HW - 1.1 + i * 0.32 + (i % 2) * 0.01));
    stage.add(M(mergeGeometries(boards.map(ni)), bt));
    const legs = [];
    for (const lx of [x - 2.5, x + 2.5]) for (const lz of [HW - 1.0, HW + 1.65]) legs.push(boxAt(0.22, top - B0, 0.22, lx, (top + B0) / 2, lz));
    for (const lz of [HW - 1.0, HW + 1.65]) legs.push(boxAt(5.6, 0.22, 0.2, x, top - 0.18, lz)); // bearers
    legs.push(beamGeo([x - 2.5, 0.4, HW + 1.75], [x + 2.5, top - 0.3, HW + 1.75], 0.14, 0.1));
    stage.add(M(mergeGeometries(legs.map(ni)), dk));
    // hand rail on the river side and the two ends
    const rail = [];
    for (const lx of [x - 2.6, x + 2.6]) rail.push(boxAt(0.08, 1.0, 0.08, lx, top + 0.5, HW + 1.75), boxAt(0.08, 0.08, 2.8, lx, top + 1.0, HW + 0.4), boxAt(0.06, 0.06, 2.8, lx, top + 0.55, HW + 0.4));
    stage.add(M(mergeGeometries(rail.map(ni)), tim));
    // ladder down to the water at the +x end
    const lad = [];
    for (const s of [-0.25, 0.25]) lad.push(beamGeo([x + 2.9 + s, -0.3, HW + 2.3], [x + 2.9 + s, top + 0.9, HW + 1.85], 0.07, 0.07));
    for (let i = 0; i < 14; i++) { const k = i / 13, y = -0.1 + k * (top + 0.6); lad.push(boxAt(0.55, 0.05, 0.05, x + 2.9, y, HW + 2.3 - k * 0.42)); }
    stage.add(M(mergeGeometries(lad.map(ni)), timberMat('#9a7048', seed + 8)));
    stage.userData = { x, top, z: HW + 0.55 };
    g.add(stage);
  }
  return { g, frames, lagging, upper: upperAll, wedges, setWedges, setDrop, stage, xc };
}

// ---- the whole bridge ----
export function makeBridge({ centring = false, staging = false, track = true } = {}) {
  const g = new THREE.Group(), body = new THREE.Group();
  g.add(body);
  // spandrels and piers: one extruded face, the full width of the bridge
  const face = new THREE.ExtrudeGeometry(faceShape(), { depth: BW, bevelEnabled: false, curveSegments: 1 });
  face.translate(0, 0, -HW);
  body.add(M(face, brickMat(3, BRICK)));
  body.add(voussoirs());
  // string course, parapets with coping, pilasters
  const stone = matte(STONE, 0.7), stoneDk = matte('#c2b394', 0.75);
  for (const s of [-1, 1]) {
    body.add(M(rbox(2 * END, 0.34, 0.34, 0.04), stone, { at: [0, DECK - 0.5, s * (HW + 0.1)] }));
    body.add(M(rbox(2 * END, 1.05, 0.46, 0.03), brickMat(4, '#ae5438', (2 * END) / 3, 0.35), { at: [0, DECK + 0.52, s * (HW - 0.23)] }));
    body.add(M(rbox(2 * END + 0.2, 0.18, 0.62, 0.04), stone, { at: [0, DECK + 1.12, s * (HW - 0.23)] }));
    for (const [x, w] of [[0, PW - 1.4], [-(XE + 3.2), 5], [XE + 3.2, 5], [-(END - 1.5), 2.4], [END - 1.5, 2.4]]) {
      const h = DECK - 0.7 - (Math.abs(x) < 1 ? YS + 1.2 : GROUND - 0.5);
      body.add(M(rbox(w, h, 0.3, 0.04), brickMat(6, '#a95136', w / 3, h / 3), { at: [x, DECK - 0.7 - h / 2, s * (HW + 0.12)] }));
    }
  }
  // the river pier's cutwaters, upstream and downstream, with stone caps
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape();
    sh.moveTo(-PW / 2, 0); sh.lineTo(PW / 2, 0); sh.lineTo(0, -3.4 * s); sh.lineTo(-PW / 2, 0);
    const h = YS + 1.6 - B0;
    const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    body.add(M(geo, brickMat(8, '#a84f35'), { at: [0, B0, s * HW] }));
    const cap = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false });
    cap.rotateX(-Math.PI / 2);
    cap.scale(1.08, 1, 1.08);
    body.add(M(cap, stone, { at: [0, YS + 1.6, s * HW] }));
    body.add(M(rbox(PW + 0.5, 0.3, 0.5, 0.04), stoneDk, { at: [0, YS + 1.75, s * (HW + 0.1)] }));
  }
  // the deck: ballast, Brunel's baulk road (rails on long timbers, cross transoms), two tracks
  const deck = new THREE.Group();
  g.add(deck);
  const segs = [[-330, -END], [-END, END], [END, 330]];
  const ballastMat = mapped(gravelTex(), 0.95);
  for (const [a, b] of segs) {
    const ya = railY(a), yb = railY(b), len = Math.hypot(b - a, yb - ya), ang = Math.atan2(yb - ya, b - a), cx = (a + b) / 2, cy = (ya + yb) / 2;
    const seg = new THREE.Group();
    seg.position.set(cx, cy, 0);
    seg.rotation.z = ang;
    seg.add(M(new THREE.BoxGeometry(len, 0.3, BW - 1.0), ballastMat, { at: [0, -0.42, 0], cast: false }));
    if (track) for (const tz of TRACK) for (const s of [-1, 1]) {
      seg.add(M(new THREE.BoxGeometry(len, 0.2, 0.34), timberMat('#6e4d34', 31), { at: [0, -0.2, tz + s * GAUGE / 2] }));
      seg.add(M(new THREE.BoxGeometry(len, 0.1, 0.12), steel(0.3), { at: [0, -0.05, tz + s * GAUGE / 2] }));
    }
    if (track) {
      const n = Math.floor(len / 3.2);
      seg.add(scatter(new THREE.BoxGeometry(0.24, 0.16, GAUGE + 0.8), timberMat('#5e4230', 33), n * 2, (i, d) => { d.position.set(-len / 2 + 1.6 + Math.floor(i / 2) * 3.2, -0.28, TRACK[i % 2]); }, { cast: false }));
    }
    deck.add(seg);
  }
  // the embankments beyond the flood arches: grass, falling gently away
  const bank = new THREE.Group();
  g.add(bank);
  const grassM = new THREE.MeshStandardMaterial({ color: '#6f8a4a', roughness: 1 });
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape(), tw = BW / 2 + 0.6, foot = tw + 1.6 * (DECK - GROUND);
    sh.moveTo(-foot, 0); sh.lineTo(foot, 0); sh.lineTo(tw, DECK - GROUND); sh.lineTo(-tw, DECK - GROUND); sh.lineTo(-foot, 0);
    const len = 330 - END + 2;
    const geo = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false });
    geo.rotateY(Math.PI / 2); // extrude along +x
    const m = M(geo, grassM, { at: [s > 0 ? END - 1 : -330 - 1, GROUND - 0.02, 0] });
    m.rotation.z = -s * SLOPE; // pivot near its bridge end is good enough for a toy
    if (s < 0) { m.position.x = -END + 1; m.rotation.set(0, Math.PI, -SLOPE); }
    bank.add(m);
  }
  // centring under each big arch
  const cen = centring ? XC.map((xc, i) => makeCentring(xc, { staging: staging && i === 0, seed: 11 + i * 5 })) : [];
  for (const c of cen) g.add(c.g);
  return { g, body, deck, bank, centring: cen };
}
