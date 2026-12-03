// 049 props: the four bridges over the Taff (one profile, cut into pieces where a bridge falls), the valley, the
// period people, and the cottage furniture that the kit lacks.
//   profile        SPAN, HALF, RISE, SPRING, RING, BW, END, intr(z), extr(z), deck(z), HOLES     the arch of bridges 2 to 4
//   landY(x, z)    the valley floor: the river bed, the banks, the flat fields (also the actors' ground)
//   bridge4()      the finished bridge: one stone body with six round holes, voussoirs, hole rings, parapets, ivy
//   archPieces()   bridges 2 and 3: the same arch, solid, as static end pieces and loose pieces for the physics
//   bridge1()      the first bridge: three arches on two piers with cutwaters, as pieces
//   centring()     the timber frame bridge 2 is built on, as pieces
//   cottage, chapel, rowingBoat, heron, stoneWall, logPile, tricorn, PEOPLE
// Space: the river runs along x (water at y = 0), the bridge crosses it along z at x = 0, its faces at x = +-BW/2.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { paint, matte, mapped, brass, iron, glow, canvasTex, charMat, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, scatter, plankTex } from '@kit/toy/parts.js';
import { makeStickman } from '@kit/actor';
import { makeFlight } from '@kit/stage/flight.js';

// A point held at one place on the screen of a shot's camera (sx, sy in -1..1, y up), in the place's own space: for
// title pills that must sit inside the frame, clear of faces and edges, whatever the camera does (QA round 2: pills
// clamped into the corners). Labels are drawn at the focus distance, so `dist` only sets the projection.
export function screenPin(shot, sx, sy, dist = 8, aspect = 9 / 16) {
  const fl = makeFlight([{ ...shot, origin: [0, 0, 0], in: 'cut' }]);
  const f = new THREE.Vector3(), r = new THREE.Vector3(), u = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  return (t) => {
    const c = fl.cameraAt(t);
    f.subVectors(c.look, c.pos).normalize(); r.crossVectors(f, Y).normalize(); u.crossVectors(r, f);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * aspect;
    return c.pos.clone().addScaledVector(f, dist).addScaledVector(r, sx * tx * dist).addScaledVector(u, sy * ty * dist).toArray();
  };
}

// ---- the arch (bridges 2, 3 and 4): 140 ft span ----------------------------------------------------------------
export const SPAN = 42.7, HALF = SPAN / 2, RISE = 10.7, SPRING = 0.6, RING = 1.0, BW = 3.6, END = 28, BANK = 4.0;
export const RC = (HALF * HALF + RISE * RISE) / (2 * RISE); // intrados radius, 26.65 m
export const YC = SPRING + RISE - RC; // centre of the arch circle
export const CROWN = SPRING + RISE + RING + 0.6; // deck at the crown
export const intr = (z) => YC + Math.sqrt(Math.max(0, RC * RC - z * z));
export const extr = (z) => YC + Math.sqrt(Math.max(0, (RC + RING) ** 2 - z * z));
export const deck = (z) => CROWN - (CROWN - BANK) * Math.min(1, (z / END) ** 2);
// the six holes: [z, y, radius] on the +z side, mirrored to -z. Diameters 2.7 m (nine feet), 1.8 m, 1.1 m.
export const HOLES = [[20, 6.6, 1.35], [16, 8.75, 0.9], [12.6, 10.2, 0.55]];
export const ALL_HOLES = HOLES.flatMap(([z, y, r]) => [[z, y, r], [-z, y, r]]);

const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
// the valley: the river bed (y = -2.5), the banks rising to the fields (y = 4) between |z| = 19 and 26, then fields
export function landY(x, z) {
  const az = Math.abs(z);
  if (az < 19) return -2.5;
  if (az < 26) return -2.5 + 6.5 * smooth((az - 19) / 7);
  return BANK + 0.18 * Math.sin(x * 0.07 + z * 0.05) * smooth((az - 30) / 8) + (az > 70 ? (az - 70) * 0.18 : 0);
}

// ---- textures ----------------------------------------------------------------------------------------------
// Coursed stone, 4 m square per repeat: courses of warm grey sandstone blocks, light mortar.
export function stoneTex(seed = 1, base = '#a79883', { course = [0.36, 0.52], mortar = '#cfc4b0', repeat = [0.25, 0.25] } = {}) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = mortar; c.fillRect(0, 0, w, h);
    const px = w / 4;
    for (let y = 0; y < h;) {
      const ch = Math.round(px * (course[0] + r() * (course[1] - course[0])));
      const hh = Math.min(ch, h - y);
      for (let x = -Math.round(r() * px); x < w;) {
        const bw = Math.round(px * (0.55 + r() * 0.7));
        col.set(base).offsetHSL((r() - 0.5) * 0.05, (r() - 0.5) * 0.12, (r() - 0.5) * 0.14);
        c.fillStyle = '#' + col.getHexString();
        c.fillRect(x + 2, y + 2, bw - 4, hh - 4);
        // a lighter top edge and a darker foot on each block, and some speckle
        c.fillStyle = 'rgba(255,248,230,0.12)'; c.fillRect(x + 2, y + 2, bw - 4, 4);
        c.fillStyle = 'rgba(40,30,25,0.14)'; c.fillRect(x + 2, y + hh - 6, bw - 4, 4);
        for (let k = 0; k < 10; k++) { c.fillStyle = `rgba(${r() < 0.5 ? '60,50,40' : '240,230,210'},${0.08 + r() * 0.1})`; c.fillRect(x + 4 + r() * (bw - 10), y + 4 + r() * (hh - 10), 3 + r() * 6, 2 + r() * 4); }
        x += bw;
      }
      y += ch;
    }
  }, { repeat });
}
// a grey speckle that gives the land its grain (the colour comes from the vertex colours)
export function grainTex(seed = 3) {
  const r = rng(seed);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#d8d8d8'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { const v = 160 + Math.round(r() * 95); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
  }, { repeat: [60, 60] });
}
export function slateTex(seed = 4, base = '#4f5560') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#2c3038'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let x = -(y / 16 % 2) * 12; x < w; x += 24) {
      col.set(base).offsetHSL(0, (r() - 0.5) * 0.05, (r() - 0.5) * 0.08);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 1, y + 1, 22, 14);
    }
  }, { repeat: [2, 2] });
}
export function limewashTex(seed = 5, base = '#efe9dc') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { col.set(base).offsetHSL(0, 0, (r() - 0.5) * 0.08); c.fillStyle = '#' + col.getHexString(); c.beginPath(); c.arc(r() * w, r() * h, 2 + r() * 8, 0, 6.3); c.fill(); }
  }, { repeat: [1, 1] });
}

// ---- building blocks --------------------------------------------------------------------------------------
// An outline in the (z, y) plane extruded through the bridge's width along x, centred on x = 0.
export function slab(outline, depth = BW, holes = []) {
  const s = new THREE.Shape(outline.map(([z, y]) => new THREE.Vector2(z, y)));
  for (const [z, y, rr] of holes) { const p = new THREE.Path(); p.absarc(z, y, rr, 0, Math.PI * 2, true); s.holes.push(p); }
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 40 });
  geo.rotateY(-Math.PI / 2);
  geo.translate(depth / 2, 0, 0);
  return geo;
}
const sample = (f, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const z = a + ((b - a) * i) / n; return [z, f(z)]; });
// a band that follows a curve: from f(z) + lo to f(z) + hi, z from a to b, extruded `depth`
const ribbon = (f, a, b, lo, hi, depth, n = 120) => slab([...sample((z) => f(z) + hi, a, b, n), ...sample((z) => f(z) + lo, b, a, n)], depth);
// boxes (one geometry) set on a face: blocks along an arc of circle (cz, cy, radius) between two angles
function arcBlocks(cz, cy, r0, depthR, a0, a1, n, x, proud, { gap = 0.9, every = null } = {}) {
  const geos = [];
  for (let i = 0; i < n; i++) {
    if (every && !every(i)) continue;
    const a = a0 + ((a1 - a0) * (i + 0.5)) / n, step = Math.abs(a1 - a0) / n * (r0 + depthR / 2);
    const b = rbox(proud, depthR, step * gap, 0.02, 1);
    b.rotateX(a);
    const rr = r0 + depthR / 2;
    b.translate(x, cy + rr * Math.cos(a), cz + rr * Math.sin(a));
    geos.push(b);
  }
  return geos;
}
const TH0 = Math.asin(HALF / RC);

// the stone materials, shared
let _mats;
export function stoneMats() {
  return (_mats ||= {
    body: mapped(stoneTex(11), 0.82),
    voussA: matte('#b9a98f', 0.7), voussB: matte('#a8977c', 0.72), key: matte('#d2c3a4', 0.6),
    ring: matte('#bfae92', 0.7), coping: matte('#c9bca4', 0.66), course: matte('#9c8c76', 0.75),
    ivy: new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0 }),
    cobble: mapped(canvasTex(256, 256, (c, w, h) => {
      const r = rng(17); c.fillStyle = '#5d564e'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 21) for (let x = -(y / 21 % 2) * 10; x < w; x += 21) { const v = 120 + Math.round(r() * 60); c.fillStyle = `rgb(${v},${v - 6},${v - 14})`; c.beginPath(); c.ellipse(x + 10, y + 10, 9, 8, 0, 0, 6.3); c.fill(); }
    }, { repeat: [1, 1] }), 0.7),
  });
}

// voussoirs of the arch on both faces, as geometries, split by which piece (z range) each belongs to
function voussoirGeos(x, filter = () => true) {
  const n = 72, A = [], B = [], K = [];
  for (let i = 0; i < n; i++) {
    const a = -TH0 + (2 * TH0 * (i + 0.5)) / n, z = (RC + RING / 2) * Math.sin(a);
    if (!filter(z)) continue;
    const g = arcBlocks(0, YC, RC - 0.02, RING + 0.04, a - TH0 / n, a + TH0 / n, 1, x, 0.09)[0];
    (i % 2 ? A : B).push(g);
  }
  if (filter(0)) { const k = rbox(0.14, RING + 0.36, 0.78, 0.03, 1); k.translate(x, YC + RC + RING / 2 + 0.1, 0); K.push(k); }
  return { A, B, K };
}
function addMerged(g, geos, mat, o = {}) { if (geos.length) g.add(M(mergeGeometries(geos), mat, o)); }

// parapets with coping, the string course and the cobbled deck between z = a and z = b, following f
function deckWorks(g, f, a, b, { parapet = true } = {}) {
  const S = stoneMats();
  for (const s of [-1, 1]) {
    if (parapet) {
      g.add(M(ribbon(f, a, b, 0, 1.0, 0.3).translate(s * (BW / 2 - 0.15), 0, 0), S.body));
      g.add(M(ribbon(f, a, b, 1.0, 1.12, 0.44).translate(s * (BW / 2 - 0.15), 0, 0), S.coping));
    }
    g.add(M(ribbon(f, a, b, -0.32, -0.08, 0.14).translate(s * (BW / 2 + 0.05), 0, 0), S.course));
  }
  // the cobbles: a ribbon a little above the deck line, its texture laid by distance along the deck
  const n = 160, v = [], uv = [], idx = [];
  let len = 0;
  for (let i = 0; i <= n; i++) {
    const z = a + ((b - a) * i) / n, y = f(z) + 0.02;
    if (i) { const zp = a + ((b - a) * (i - 1)) / n; len += Math.hypot(z - zp, y - f(zp) - 0.02); }
    for (const x of [-(BW / 2 - 0.3), BW / 2 - 0.3]) { v.push(x, y, z); uv.push(x / 1.2, len / 1.2); }
    if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  g.add(M(geo, S.cobble, { cast: false }));
}

// the outline of the arch bridge between z = a and z = b (pieces), or the whole of it with buried ends
const archOutline = () => [
  ...sample(deck, -END, END, 160), [END, 1.0], [HALF, -0.8], [HALF, SPRING],
  ...sample(intr, HALF, -HALF, 120).slice(1, -1), [-HALF, SPRING], [-HALF, -0.8], [-END, 1.0],
];

// ---- bridge 4: the finished bridge ----------------------------------------------------------------------------
export function bridge4() {
  const S = stoneMats(), g = new THREE.Group();
  g.add(M(slab(archOutline(), BW, ALL_HOLES), S.body));
  for (const s of [-1, 1]) {
    const x = s * (BW / 2 + 0.035), v = voussoirGeos(x);
    addMerged(g, v.A, S.voussA); addMerged(g, v.B, S.voussB); addMerged(g, v.K, S.key);
    // a ring of stones round each hole
    const ring = [];
    for (const [z, y, rr] of ALL_HOLES) ring.push(...arcBlocks(z, y, rr - 0.02, 0.34, 0, Math.PI * 2, Math.max(12, Math.round((Math.PI * 2 * rr) / 0.42)), x, 0.07));
    addMerged(g, ring, S.ring);
  }
  deckWorks(g, deck, -END + 0.4, END - 0.4);
  g.add(ivy(31));
  // a plaque with the date on the near abutment, and mile stones at the ends
  const plaque = M(new THREE.PlaneGeometry(1.2, 0.6), mapped(canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#d9cdb4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#5a4a3a'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#4a3a2e'; c.font = 'bold 44px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('W. E.', w / 2, h / 2); }), 0.7), { at: [BW / 2 + 0.03, 3.6, 24.2], rot: [0, Math.PI / 2, 0], cast: false });
  g.add(plaque);
  for (const z of [-29.5, 29.5]) g.add(M(rbox(0.4, 0.9, 0.25, 0.08), matte('#bdb3a0', 0.8), { at: [BW / 2 + 0.6, BANK + 0.4, z] }));
  return g;
}

// ivy and moss on the +x face near the banks and in streaks down the spandrels (never over the holes)
export function ivy(seed = 1, faceX = BW / 2 + 0.06) {
  const r = rng(seed), S = stoneMats();
  const inHole = (z, y) => ALL_HOLES.some(([hz, hy, hr]) => Math.hypot(z - hz, y - hy) < hr + 0.45);
  const spots = [];
  // clusters hanging from the parapet near the ends, and spreading up from the banks
  for (const side of [-1, 1]) for (let k = 0; k < 9; k++) {
    const z0 = side * (19 + r() * 8), y0 = deck(z0) - 0.4 - r() * 3.0;
    for (let i = 0; i < 26; i++) {
      const z = z0 + (r() - 0.5) * 1.6, y = y0 - r() * 2.4;
      if (y < Math.max(landY(0, z), extr(z) + 0.1) || y > deck(z) - 0.1 || inHole(z, y)) continue;
      spots.push([z, y]);
    }
  }
  return scatter(new THREE.IcosahedronGeometry(1, 0), S.ivy, spots.length, (i, d) => {
    const [z, y] = spots[i], s = 0.14 + r() * 0.12;
    d.position.set(faceX + r() * 0.06, y, z);
    d.rotation.set(r() * 6, r() * 6, r() * 6);
    d.scale.set(s * 0.45, s, s);
  }, { cast: true, colors: ['#4f7a34', '#5f8c3a', '#3f6a2e', '#6f9a40'] });
}

// ---- pieces for the bridges that fall ---------------------------------------------------------------------
// A piece is a group centred on its own middle (so the physics can turn it), with the box size the physics uses.
function piece(geos, mats, { proud = [] } = {}) {
  const g = new THREE.Group();
  const box = new THREE.Box3();
  for (const geo of geos) { geo.computeBoundingBox(); box.union(geo.boundingBox); }
  const c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
  geos.forEach((geo, i) => { geo.translate(-c.x, -c.y, -c.z); g.add(M(geo, mats[i])); });
  for (const [geo, mat] of proud) { geo.translate(-c.x, -c.y, -c.z); g.add(M(geo, mat)); }
  g.position.copy(c);
  g.userData.rest = c.toArray();
  g.userData.size = size.toArray();
  return g;
}

// bridges 2 and 3: the same arch, solid haunches. Returns { ends: Group (static), pieces: [Group], cuts }
export function archPieces({ parapet = true, cuts = [-HALF, -18.5, -15.5, -12.5, -9.5, -6.5, -3.6, -1.2, 1.2, 3.6, 6.5, 9.5, 12.5, 15.5, 18.5, HALF] } = {}) {
  const S = stoneMats(), ends = new THREE.Group(), pieces = [];
  for (const s of [-1, 1]) {
    const o = [...sample(deck, s * HALF, s * END, 30), [s * END, 1.0], [s * HALF, -0.8]];
    ends.add(M(slab(s < 0 ? o.reverse() : o), S.body));
    const e = new THREE.Group();
    deckWorks(e, deck, Math.min(s * HALF, s * (END - 0.4)), Math.max(s * HALF, s * (END - 0.4)), { parapet });
    ends.add(e);
  }
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i], b = cuts[i + 1];
    const body = slab([...sample(deck, a, b, 16), ...sample(intr, b, a, 16)]);
    const geos = [body], mats = [S.body], proud = [];
    const inside = (z) => z >= a && z < b;
    for (const s of [-1, 1]) {
      const v = voussoirGeos(s * (BW / 2 + 0.035), inside);
      if (v.A.length) proud.push([mergeGeometries(v.A), S.voussA]);
      if (v.B.length) proud.push([mergeGeometries(v.B), S.voussB]);
      if (v.K.length) proud.push([mergeGeometries(v.K), S.key]);
      proud.push([ribbon(deck, a, b, -0.32, -0.08, 0.14, 12).translate(s * (BW / 2 + 0.05), 0, 0), S.course]);
      if (parapet) {
        proud.push([ribbon(deck, a, b, 0, 1.0, 0.3, 12).translate(s * (BW / 2 - 0.15), 0, 0), S.body]);
        proud.push([ribbon(deck, a, b, 1.0, 1.12, 0.44, 12).translate(s * (BW / 2 - 0.15), 0, 0), S.coping]);
      }
    }
    const p = piece(geos, mats, { proud });
    p.userData.z = [a, b];
    pieces.push(p);
  }
  return { ends, pieces, cuts };
}

// bridge 1: three arches on two piers (cutwaters upstream, toward -x)
const B1 = { deck: (z) => (Math.abs(z) < 19.5 ? 6.6 - 0.5 * (z / 19.5) ** 2 : 6.1 - 2.1 * smooth((Math.abs(z) - 19.5) / 8.5)) };
const OPEN = [[-19.5, -8.5], [-6.1, 6.1], [8.5, 19.5]]; // the three openings; piers between
const springB1 = 0.3;
function b1Intr(z) {
  for (const [a, b] of OPEN) if (z >= a && z <= b) {
    const h = (b - a) / 2, c = (a + b) / 2, rise = h < 6 ? 4.4 : 4.8, R = (h * h + rise * rise) / (2 * rise), yc = springB1 + rise - R;
    return yc + Math.sqrt(Math.max(0, R * R - (z - c) ** 2));
  }
  return -2.5; // a pier, down to the river bed
}
export const bridge1Deck = B1.deck;
export function bridge1() {
  const S = stoneMats(), ends = new THREE.Group(), pieces = [];
  for (const s of [-1, 1]) {
    const o = [...sample(B1.deck, s * 19.5, s * END, 30), [s * END, 1.0], [s * 19.5, -2.5]];
    ends.add(M(slab(s < 0 ? o.reverse() : o), S.body));
    const e = new THREE.Group();
    deckWorks(e, B1.deck, Math.min(s * 19.5, s * (END - 0.4)), Math.max(s * 19.5, s * (END - 0.4)));
    ends.add(e);
  }
  const cuts = [-19.5, -16.5, -13.8, -11, -8.5, -6.1, -3.2, -1, 1, 3.2, 6.1, 8.5, 11, 13.8, 16.5, 19.5];
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i], b = cuts[i + 1], pier = OPEN.every(([o0, o1]) => !(a >= o0 - 1e-6 && b <= o1 + 1e-6));
    const bottom = pier ? [[b, -2.5], [a, -2.5]] : sample(b1Intr, b, a, 16);
    const body = slab([...sample(B1.deck, a, b, 12), ...bottom]);
    const proud = [];
    for (const s of [-1, 1]) {
      const x = s * (BW / 2 + 0.035);
      // voussoir rings of the three arches, the part inside this piece
      for (const [o0, o1] of OPEN) {
        const h = (o1 - o0) / 2, c = (o0 + o1) / 2, rise = h < 6 ? 4.4 : 4.8, R = (h * h + rise * rise) / (2 * rise), yc = springB1 + rise - R, th = Math.asin(h / R);
        const n = Math.round((2 * th * R) / 0.6);
        const geos = arcBlocks(c, yc, R - 0.02, 0.8, -th, th, n, x, 0.08, { every: (k) => { const z = c + (R + 0.4) * Math.sin(-th + (2 * th * (k + 0.5)) / n); return z >= a && z < b; } });
        if (geos.length) proud.push([mergeGeometries(geos), s > 0 ? S.voussA : S.voussB]);
      }
      proud.push([ribbon(B1.deck, a, b, -0.32, -0.08, 0.14, 8).translate(s * (BW / 2 + 0.05), 0, 0), S.course]);
      proud.push([ribbon(B1.deck, a, b, 0, 0.95, 0.3, 8).translate(s * (BW / 2 - 0.15), 0, 0), S.body]);
      proud.push([ribbon(B1.deck, a, b, 0.95, 1.06, 0.44, 8).translate(s * (BW / 2 - 0.15), 0, 0), S.coping]);
    }
    if (pier) { // a cutwater on the upstream face (-x), from the river bed to just above the water
      const tri = new THREE.Shape([new THREE.Vector2(a + 0.05, 0), new THREE.Vector2(b - 0.05, 0), new THREE.Vector2((a + b) / 2, -1.8)]);
      const geo = new THREE.ExtrudeGeometry(tri, { depth: 3.8, bevelEnabled: false }).toNonIndexed();
      const p = geo.attributes.position;
      for (let k = 0; k < p.count; k++) { const sx = p.getX(k), sy = p.getY(k), sz = p.getZ(k); p.setXYZ(k, -BW / 2 + sy + 0.02, -2.5 + sz, sx); }
      geo.computeVertexNormals();
      proud.push([geo, S.body]);
    }
    const pc = piece([body], [S.body], { proud });
    pc.userData.z = [a, b]; pc.userData.pier = pier;
    pieces.push(pc);
  }
  return { ends, pieces };
}

// the timber centring bridge 2 stands on: trestle posts from the river bed with a curved rib on top, as pieces
export function centring() {
  const wood = paint('#9a6a3e', { roughness: 0.55 }), dark = paint('#6a4528', { roughness: 0.6 });
  const pieces = [];
  for (let z = -18; z <= 18.01; z += 4) {
    const top = intr(z) - 0.25, h = top + 2.5;
    const g = new THREE.Group();
    for (const x of [-1.25, 1.25]) {
      g.add(M(rbox(0.32, h, 0.32, 0.03), wood, { at: [x, -2.5 + h / 2, 0] }));
      // the rib on top, curved with the arch, a little longer than the post spacing
      const rib = new THREE.Group();
      for (let k = -2; k <= 2; k++) { const zz = z + k * 0.8, yy = intr(zz) - 0.12; rib.add(M(rbox(0.26, 0.22, 0.85, 0.02), dark, { at: [x, yy, k * 0.8], rot: [-Math.atan2(zz, Math.sqrt(RC * RC - zz * zz)), 0, 0] })); }
      g.add(rib);
    }
    // cross braces between the two legs, and lagging boards across the top
    for (let y = -1.5; y < top - 1; y += 2.6) g.add(M(rbox(2.6, 0.18, 0.12, 0.02), dark, { at: [0, y, 0.18], rot: [0, 0, 0.5 * (y % 2 ? 1 : -1)] }));
    for (let k = -2; k <= 2; k++) { const zz = z + k * 0.8; g.add(M(rbox(3.2, 0.07, 0.6, 0.01), wood, { at: [0, intr(zz) - 0.03, k * 0.8], rot: [-Math.atan2(zz, Math.sqrt(RC * RC - zz * zz)), 0, 0] })); }
    const p = new THREE.Group();
    // centre the group on the posts' middle for the physics
    const cy = (-2.5 + top) / 2;
    g.position.y = -cy;
    p.add(g);
    p.position.set(0, cy, z);
    p.userData.rest = [0, cy, z];
    p.userData.size = [2.9, h, 0.45];
    pieces.push(p);
  }
  return pieces;
}

// ---- the valley dressing ---------------------------------------------------------------------------------
export function cottage({ w = 7, d = 4.6, h = 3.4, seed = 1, door = '#2f5a6a', wall = '#efe9dc' } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const lw = limewashTex(seed, wall);
  g.add(M(rbox(w, h, d, 0.05), mapped(lw, 0.9), { at: [0, h / 2, 0] }));
  // a slate roof (two slopes) with a ridge, chimneys at the gable ends
  const rise = d * 0.42, slope = Math.hypot(d / 2 + 0.3, rise);
  const sl = mapped(slateTex(seed + 4), 0.55);
  for (const s of [-1, 1]) g.add(M(rbox(w + 0.5, 0.14, slope, 0.03), sl, { at: [0, h + rise / 2, s * (d / 4 + 0.08)], rot: [s * Math.atan2(rise, d / 2 + 0.3), 0, 0] }));
  g.add(M(cyl(0.12, w + 0.5, 8).rotateZ(Math.PI / 2), matte('#3a3e46', 0.6), { at: [0, h + rise + 0.05, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.8, 1.6, 0.8, 0.04), matte('#d9d2c2', 0.9), { at: [s * (w / 2 - 0.3), h + rise + 0.2, 0] }), M(cyl(0.12, 0.35, 8), matte('#8a4a34', 0.8), { at: [s * (w / 2 - 0.3), h + rise + 1.15, 0] }));
  // a door and windows on the front (+z), with frames and sills
  g.add(M(rbox(1.0, 2.0, 0.1, 0.03), paint(door), { at: [-w * 0.15, 1.0, d / 2 + 0.03] }));
  for (const x of [-w * 0.38, w * 0.15, w * 0.38]) {
    g.add(M(rbox(0.95, 0.95, 0.08, 0.02), matte('#f7f3ea', 0.6), { at: [x, h * 0.55, d / 2 + 0.03] }));
    g.add(M(new THREE.PlaneGeometry(0.75, 0.75), paint('#2a3a4a', { roughness: 0.1 }), { at: [x, h * 0.55, d / 2 + 0.075], cast: false }));
    g.add(M(rbox(1.1, 0.08, 0.2, 0.02), matte('#cfc6b4', 0.8), { at: [x, h * 0.55 - 0.52, d / 2 + 0.08] }));
  }
  g.rotation.y = (r() - 0.5) * 0.06;
  return g;
}
export function chapel({ seed = 2 } = {}) {
  const g = cottage({ w: 9, d: 12, h: 5.6, seed, door: '#6a2a2a', wall: '#e8e2d2' });
  g.add(M(new THREE.PlaneGeometry(1.2, 2.2), paint('#2a3a4a', { roughness: 0.1 }), { at: [2.5, 3.2, 6.08], cast: false }));
  g.add(M(rbox(1.6, 1.6, 1.6, 0.05), matte('#e8e2d2', 0.9), { at: [0, 9.3, 4.6] }), M(new THREE.ConeGeometry(1.2, 1.6, 4), matte('#3a3e46', 0.6), { at: [0, 10.9, 4.6], rot: [0, Math.PI / 4, 0] }));
  return g;
}
export function rowingBoat(seed = 1, color = '#2f6a8a') {
  const g = new THREE.Group();
  const hull = M(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), paint(color, { roughness: 0.35, side: THREE.DoubleSide }), { scale: [0.75, 0.45, 2.1] });
  hull.position.y = 0.45;
  g.add(hull);
  g.add(M(rbox(1.3, 0.05, 3.6, 0.02), mapped(plankTex('#c9a874', seed, 5), 0.7), { at: [0, 0.38, 0], scale: [1, 1, 1] }));
  for (const z of [-0.6, 0.5]) g.add(M(rbox(1.35, 0.06, 0.28, 0.02), paint('#b88a52'), { at: [0, 0.42, z] }));
  g.add(M(rbox(1.52, 0.07, 0.07, 0.02), paint('#e9dcc0'), { at: [0, 0.46, 1.6] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.03, 2.6, 6).rotateX(Math.PI / 2 - 0.15), paint('#b88a52'), { at: [s * 0.4, 0.5, 0.2] }));
  return g;
}
export function heron() {
  const g = new THREE.Group(), grey = matte('#9aa0ac', 0.7), dark = matte('#3a3e48', 0.7);
  g.add(M(new THREE.SphereGeometry(0.22, 14, 10), grey, { at: [0, 0.75, 0], scale: [1, 0.8, 1.6] }));
  g.add(M(cyl(0.035, 0.5, 6).rotateX(-0.5), grey, { at: [0, 1.02, 0.25] }));
  g.add(M(new THREE.SphereGeometry(0.07, 10, 8), matte('#e8e6e2', 0.6), { at: [0, 1.25, 0.37] }));
  g.add(M(new THREE.ConeGeometry(0.025, 0.24, 6).rotateX(Math.PI / 2), paint('#e0b04a'), { at: [0, 1.24, 0.52] }));
  for (const x of [-0.06, 0.06]) g.add(M(cyl(0.012, 0.6, 5), dark, { at: [x, 0.3, 0] }));
  g.add(M(new THREE.SphereGeometry(0.16, 10, 8), dark, { at: [0, 0.72, -0.25], scale: [0.7, 0.5, 1.2] }));
  return g;
}
// a dry stone wall along a line, following the ground
export function stoneWall(a, b, h = 1.1, seed = 1) {
  const r = rng(seed), [x0, z0] = a, [x1, z1] = b, L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.5);
  const geos = [];
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k, y = landY(x, z);
    for (let j = 0; j < 4; j++) {
      const s = 0.22 + r() * 0.12, gm = new THREE.IcosahedronGeometry(s, 0);
      gm.scale(1.3, 0.75, 1); gm.rotateY(r() * 3);
      gm.translate(x + (r() - 0.5) * 0.1, y + 0.15 + j * (h / 4), z + (r() - 0.5) * 0.1);
      geos.push(gm);
    }
  }
  const geo = mergeGeometries(geos);
  geo.computeVertexNormals();
  return M(geo, new THREE.MeshStandardMaterial({ color: '#8f877c', roughness: 0.95, flatShading: true }));
}
export function log(len = 2.4, r = 0.22, seed = 1) {
  const g = new THREE.Group();
  g.add(M(cyl(r, len, 12).rotateZ(Math.PI / 2), matte('#6b5140', 0.9)));
  for (const s of [-1, 1]) g.add(M(new THREE.CircleGeometry(r * 0.95, 12), matte('#c9a874', 0.8), { at: [s * (len / 2 + 0.002), 0, 0], rot: [0, s * Math.PI / 2, 0], cast: false }));
  g.add(M(cyl(0.05, 0.9, 6).rotateZ(0.8 + seed), matte('#5a4434', 0.9), { at: [len * 0.2, r * 0.8, 0] }));
  return g;
}

// ---- the people (1746) --------------------------------------------------------------------------------------
// A tricorne: a low crown and a brim turned up into three points (the 030 design, kept here for 049).
export function tricorn(actor, color = '#1f1a20') { // (030's gilt edge left off: in profile it read as a halo)
  const R = actor.spec.headR, g = new THREE.Group(), lw = actor.spec.D * 0.022;
  const crown = new THREE.Mesh(lathe([[R * 0.86, 0], [R * 0.88, R * 0.3], [R * 0.7, R * 0.5], [0, R * 0.56]], 32), charMat({ color, tone: 0.86 }));
  ink(crown, lw);
  g.add(crown);
  const brim = new THREE.CylinderGeometry(R * 1.5, R * 0.9, R * 0.5, 48, 1, true);
  const p = brim.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + 0.2 * Math.cos(3 * a); p.setXYZ(i, x * k, p.getY(i), z * k); }
  brim.computeVertexNormals();
  const b = new THREE.Mesh(brim, charMat({ color, tone: 0.86, side: THREE.DoubleSide }));
  b.position.y = R * 0.18;
  ink(b, lw);
  g.add(b);
  g.position.set(0, R * 0.62, -R * 0.02);
  g.rotation.x = -0.1;
  actor.head.add(g);
  return g;
}
// William Edwards, 27: a preacher's black coat with the white bands at the throat, his own dark hair
export const EDWARDS = { costume: { kind: 'suit', jacket: '#24222c', shirt: '#f4efe2', tie: '#f7f4ec', square: '#f7f4ec' }, hair: 'side', hairColor: '#3a2418', boots: '#2a2024' };
// the Hundreds' officials: bright coats, grey hair, tricornes
export const OFFICIAL_A = { look: { costume: { kind: 'waistcoat', vest: '#8e1c2a', shirt: '#f4efe2' }, hair: 'short', hairColor: '#cfc8bc', wrinkles: true, boots: '#2a2024' }, hat: '#1f1a20', edge: '#d9a640' };
export const OFFICIAL_B = { look: { costume: { kind: 'suit', jacket: '#2f5a3a', shirt: '#f6f0e0', tie: '#f6f0e0', square: '#f2c54e' }, hair: 'short', hairColor: '#e2ddd2', moustache: false, boots: '#2a2024' }, hat: '#2a2430', edge: '#e0b04a' };
export const WALKER = { costume: { kind: 'worker', shirt: '#c98a3a' }, hat: 'flat', hairColor: '#6b4a2e', boots: '#3a2a20' };
export function person(p) {
  if (!p.look) return makeStickman(p);
  const a = makeStickman(p.look);
  if (p.hat) tricorn(a, p.hat);
  return a;
}
