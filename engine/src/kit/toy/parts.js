// "Glossy toy" look, part 5: the detail-parts library. Small things that make a prop read as built, not blocked in:
// rivets, bands, pipes, rounded boxes, wheels, drums, crates, sandbags, ladders, lamps, scatter (pebbles, grass, leaves),
// forested hills. Everything is geometry made in code; nothing is imported.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { paint, metal, matte, mapped, brass, steel, iron, glow, canvasTex, BRASS } from './mat.js';

// Seeded random numbers (mulberry32): the same seed always gives the same stream, so seeded props never change.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- basics -------------------------------------------------------------------
// A mesh that casts and receives shadows. o: { at: [x,y,z], rot: [x,y,z], scale, cast, receive }
export function M(geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = o.cast !== false;
  m.receiveShadow = o.receive !== false;
  if (o.at) m.position.set(...o.at);
  if (o.rot) m.rotation.set(...o.rot);
  if (o.scale) typeof o.scale === 'number' ? m.scale.setScalar(o.scale) : m.scale.set(...o.scale);
  return m;
}
export const G = (...kids) => {
  const g = new THREE.Group();
  for (const k of kids) if (k) g.add(k);
  return g;
};
export const at = (obj, x, y, z, ry = 0) => {
  obj.position.set(x, y, z);
  obj.rotation.y = ry;
  return obj;
};
// Turned shape: [[radius, height], ...] revolved round the y axis.
export const lathe = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), seg);
// Pipe through points.
export function pipe(points, r = 0.03, seg = 8, tubular = 0) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))), false, 'catmullrom', 0.3);
  return new THREE.TubeGeometry(curve, tubular || points.length * 10, r, seg, false);
}
export const rbox = (w, h, d, r = 0.03, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (r, h, seg = 24, r2 = r) => new THREE.CylinderGeometry(r2, r, h, seg);
// A flat band round a cylinder of radius r (boiler band, cowl ring).
export const band = (r, w, t = 0.012, seg = 48) => lathe([[r, -w / 2], [r + t, -w / 2 + t * 0.6], [r + t, w / 2 - t * 0.6], [r, w / 2]], seg);

// Many rivets in one draw call. spots: [{ p: Vector3, n: Vector3 }]
const RIVET = new THREE.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2);
export function rivets(spots, r = 0.018, mat = steel(0.3)) {
  const im = new THREE.InstancedMesh(RIVET, mat, spots.length);
  const q = new THREE.Quaternion(), s = new THREE.Vector3(r, r * 0.7, r), up = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4();
  spots.forEach(({ p, n }, i) => {
    q.setFromUnitVectors(up, n);
    im.setMatrixAt(i, m.compose(p, q, s));
  });
  im.castShadow = false;
  im.receiveShadow = true;
  return im;
}
// Rivet spots in a ring round the x axis at station x (for fuselages, boilers, cowls).
export function rivetRingX(x, r, n, out = [], a0 = 0) {
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * Math.PI * 2;
    const nrm = new THREE.Vector3(0, Math.cos(a), Math.sin(a));
    out.push({ p: new THREE.Vector3(x, nrm.y * r, nrm.z * r), n: nrm });
  }
  return out;
}
export function rivetLine(a, b, n, normal, out = []) {
  for (let i = 0; i < n; i++) out.push({ p: new THREE.Vector3().lerpVectors(a, b, n === 1 ? 0.5 : i / (n - 1)), n: normal });
  return out;
}

// Many copies of one shape, scattered. place(i, dummy) sets dummy.position / rotation / scale; return false to skip.
export function scatter(geo, mat, count, place, { cast = false, receive = true, colors = null } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, count);
  const d = new THREE.Object3D(), col = new THREE.Color();
  let n = 0;
  for (let i = 0; i < count; i++) {
    d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1);
    const c = place(i, d);
    if (c === false) continue;
    d.updateMatrix();
    im.setMatrixAt(n, d.matrix);
    if (colors) im.setColorAt(n, col.set(typeof c === 'string' ? c : colors[i % colors.length]));
    n++;
  }
  im.count = n;
  im.castShadow = cast;
  im.receiveShadow = receive;
  im.instanceMatrix.needsUpdate = true;
  return im;
}

// ---- textures -------------------------------------------------------------------
export function concreteTex(seed = 1, slab = 4) {
  const r = rng(seed);
  return canvasTex(1024, 1024, (c, w, h) => {
    c.fillStyle = '#605b66';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const g = 70 + r() * 62;
      c.fillStyle = `rgba(${g},${g - 4},${g + 6},${0.05 + r() * 0.1})`;
      c.beginPath();
      c.ellipse(r() * w, r() * h, 2 + r() * 22, 2 + r() * 12, r() * 3, 0, 6.283);
      c.fill();
    }
    for (let i = 0; i < 9; i++) { // oil stains and tyre scuffs
      c.fillStyle = `rgba(35,30,45,${0.08 + r() * 0.12})`;
      c.beginPath();
      c.ellipse(r() * w, r() * h, 20 + r() * 60, 12 + r() * 36, r() * 3, 0, 6.283);
      c.fill();
    }
    c.strokeStyle = 'rgba(50,44,62,0.55)';
    c.lineWidth = 5;
    c.strokeRect(0, 0, w, h); // expansion joint: one tile is one slab
    c.strokeStyle = 'rgba(230,226,236,0.25)';
    c.lineWidth = 2;
    c.strokeRect(5, 5, w - 10, h - 10);
    c.strokeStyle = 'rgba(40,36,50,0.14)';
    c.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) { // hairline cracks
      let x = r() * w, y = r() * h;
      c.beginPath();
      c.moveTo(x, y);
      for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 90; y += (r() - 0.3) * 60; c.lineTo(x, y); }
      c.stroke();
    }
  }, { repeat: [1 / slab, 1 / slab] });
}
export function plankTex(base = '#9a7a56', seed = 1, planks = 6, repeat = [1, 1]) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    const pw = w / planks;
    for (let i = 0; i < planks; i++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.08, (r() - 0.5) * 0.09);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(i * pw, 0, pw, h);
      c.strokeStyle = 'rgba(60,36,30,0.16)';
      c.lineWidth = 1.4;
      for (let k = 0; k < 9; k++) { // grain
        const x = i * pw + r() * pw;
        c.beginPath();
        c.moveTo(x, 0);
        c.bezierCurveTo(x + (r() - 0.5) * 9, h * 0.3, x + (r() - 0.5) * 9, h * 0.7, x + (r() - 0.5) * 6, h);
        c.stroke();
      }
      c.fillStyle = 'rgba(40,24,24,0.5)';
      c.fillRect(i * pw - 1.5, 0, 3, h); // gap
      c.fillStyle = 'rgba(30,20,24,0.55)';
      for (const y of [h * 0.08, h * 0.92]) { c.beginPath(); c.arc(i * pw + pw / 2, y, 3.2, 0, 6.283); c.fill(); } // nails
    }
  }, { repeat });
}
export function grassTex(seed = 1, base = '#6f8a4a', repeat = [30, 30]) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.06, (r() - 0.5) * 0.14, (r() - 0.5) * 0.16);
      c.strokeStyle = '#' + col.getHexString();
      c.lineWidth = 1.5 + r() * 2;
      const x = r() * w, y = r() * h;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (r() - 0.5) * 8, y - 5 - r() * 9);
      c.stroke();
    }
  }, { repeat });
}
export function corrugatedTex(base = '#7f8b93', seed = 1, ribs = 24, repeat = [1, 1]) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w / ribs, 0);
    const b = new THREE.Color(base);
    const hx = (k) => '#' + b.clone().offsetHSL(0, 0, k).getHexString();
    for (let i = 0; i < ribs; i++) {
      const gg = c.createLinearGradient((i * w) / ribs, 0, ((i + 1) * w) / ribs, 0);
      gg.addColorStop(0, hx(-0.09)); gg.addColorStop(0.5, hx(0.08)); gg.addColorStop(1, hx(-0.09));
      c.fillStyle = gg;
      c.fillRect((i * w) / ribs, 0, w / ribs + 1, h);
    }
    void g;
    for (let i = 0; i < 40; i++) { // rust and streaks
      c.fillStyle = `rgba(${130 + r() * 50},${70 + r() * 30},40,${0.05 + r() * 0.1})`;
      c.fillRect(r() * w, r() * h, 3 + r() * 10, 20 + r() * 120);
    }
  }, { repeat });
}
// A painted sign or stencil. lines: ['HANGAR 3'] or [{ t, size, color }]
export function signTex(lines, { w = 512, h = 256, bg = '#efe6d0', fg = '#2a2430', border = '#2a2430', font = 'Archivo Black, Arial Black, sans-serif', pad = 0.12 } = {}) {
  return canvasTex(w, h, (c) => {
    if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); }
    if (border) { c.strokeStyle = border; c.lineWidth = h * 0.05; c.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1); }
    const L = lines.map((l) => (typeof l === 'string' ? { t: l } : l));
    const rowH = (h * (1 - pad * 2)) / L.length;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    L.forEach((l, i) => {
      let size = (l.size || 0.74) * rowH;
      c.font = `${size}px ${font}`;
      const maxW = w * (1 - pad * 2);
      const tw = c.measureText(l.t).width;
      if (tw > maxW) { size *= maxW / tw; c.font = `${size}px ${font}`; }
      c.fillStyle = l.color || fg;
      c.fillText(l.t, w / 2, h * pad + rowH * (i + 0.5));
    });
  });
}

// ---- props -------------------------------------------------------------------
// Oil drum: glossy paint, two rolled ribs, steel rims, a bung.
export function drum(color = '#c44140', h = 0.9, r = 0.3) {
  const body = M(lathe([[0, 0], [r, 0], [r, h * 0.3], [r * 1.035, h * 0.33], [r, h * 0.36], [r, h * 0.64], [r * 1.035, h * 0.67], [r, h * 0.7], [r, h], [0, h]], 28), paint(color));
  const g = G(body);
  for (const y of [0.012, h - 0.012]) g.add(M(new THREE.TorusGeometry(r, 0.014, 8, 28), steel(0.35), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.035, 0.02, 12), brass(0.3), { at: [r * 0.55, h + 0.008, 0] }));
  return g;
}
export function crate(s = 0.7, seed = 1, base = '#a9855a') {
  const t = plankTex(base, seed, 5);
  const g = G(M(rbox(s, s, s, 0.012), mapped(t, 0.85), { at: [0, s / 2, 0] }));
  const f = matte('#8a6842', 0.85), w = s * 0.11, e = s / 2 + 0.006;
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(M(rbox(w, s * 1.01, w, 0.01), f, { at: [x * (e - w / 2), s / 2, z * (e - w / 2)] }));
  for (const y of [w / 2, s - w / 2]) for (const z of [1, -1]) g.add(M(rbox(s * 1.01, w, w * 0.5, 0.008), f, { at: [0, y, z * e] }));
  return g;
}
// A wall of sandbags, n long and rows high.
export function sandbags(n = 6, rows = 3, seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.5, 14, 10);
  const mats = ['#b9a47c', '#ad9770', '#c2ae88'].map((c) => matte(c, 0.95));
  for (let y = 0; y < rows; y++) for (let i = 0; i < n - (y % 2); i++) {
    g.add(M(geo, mats[Math.floor(r() * 3)], { at: [(i + (y % 2) * 0.5 - n / 2 + 0.5) * 0.62, 0.12 + y * 0.21, (r() - 0.5) * 0.06], rot: [0, (r() - 0.5) * 0.3, 0], scale: [0.66, 0.27, 0.36] }));
  }
  return g;
}
export function ladder(h = 2.4, w = 0.45, rungs = 8, mat = matte('#b08a52', 0.8)) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) g.add(M(rbox(0.05, h, 0.035, 0.01), mat, { at: [(s * w) / 2, h / 2, 0] }));
  for (let i = 0; i < rungs; i++) g.add(M(cyl(0.016, w, 8), mat, { at: [0, (h * (i + 0.6)) / rungs, 0], rot: [0, 0, Math.PI / 2] }));
  return g;
}
// A rolling work stand: plank deck on a tube frame with wheels and steps. Deck top is at height h.
export function workStand(h = 1.2, w = 1.5, d = 0.9, color = '#e2a52c') {
  const g = new THREE.Group(), fr = paint(color, { roughness: 0.4 });
  g.add(M(rbox(w, 0.06, d, 0.012), mapped(plankTex('#a8865a', 7, 5), 0.85), { at: [0, h - 0.03, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    g.add(M(cyl(0.028, h - 0.2, 10), fr, { at: [x * (w / 2 - 0.05), (h - 0.2) / 2 + 0.14, z * (d / 2 - 0.05)] }));
    g.add(M(new THREE.TorusGeometry(0.075, 0.035, 8, 16), matte('#1c1b20', 0.8), { at: [x * (w / 2 - 0.05), 0.11, z * (d / 2 - 0.05)], rot: [0, Math.PI / 2, 0] }));
    g.add(M(cyl(0.04, 0.05, 10), steel(), { at: [x * (w / 2 - 0.05), 0.11, z * (d / 2 - 0.05)], rot: [0, 0, Math.PI / 2] }));
  }
  for (const z of [-1, 1]) {
    g.add(M(cyl(0.02, w - 0.1, 8), fr, { at: [0, h * 0.45, z * (d / 2 - 0.05)], rot: [0, 0, Math.PI / 2] }));
    g.add(M(pipe([[-w / 2 + 0.05, h, z * (d / 2 - 0.05)], [-w / 2 + 0.05, h + 0.85, z * (d / 2 - 0.05)], [w / 2 - 0.05, h + 0.85, z * (d / 2 - 0.05)], [w / 2 - 0.05, h, z * (d / 2 - 0.05)]], 0.02, 8, 40), fr));
  }
  for (const x of [-1, 1]) g.add(M(cyl(0.02, d - 0.1, 8), fr, { at: [x * (w / 2 - 0.05), h * 0.45, 0], rot: [Math.PI / 2, 0, 0] }));
  // steps up one end
  const n = Math.round(h / 0.24);
  for (let i = 0; i < n; i++) g.add(M(rbox(0.26, 0.035, d * 0.8, 0.008), mapped(plankTex('#a8865a', 9, 2), 0.85), { at: [-w / 2 - 0.16 - (n - 1 - i) * 0.2, (h * (i + 1)) / (n + 1), 0] }));
  for (const z of [-1, 1]) g.add(M(pipe([[-w / 2 - 0.1 - n * 0.2, 0.02, z * d * 0.42], [-w / 2 + 0.02, h - 0.05, z * d * 0.42]], 0.02, 8, 8), fr));
  return g;
}
// Wheel chock.
export function chock(color = '#e2a52c') {
  const s = new THREE.Shape();
  s.moveTo(-0.16, 0); s.lineTo(0.16, 0); s.lineTo(0.02, 0.14); s.lineTo(-0.04, 0.14); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
  geo.translate(0, 0, -0.15);
  return M(geo, paint(color, { roughness: 0.5 }));
}
// Pole lamp with a glowing bulb under an enamel shade.
export function lampPole(h = 4.2, lit = true) {
  const g = G(M(cyl(0.05, h, 10, 0.035), matte('#5b4636', 0.85), { at: [0, h / 2, 0] }));
  g.add(M(pipe([[0, h - 0.1, 0], [0.25, h + 0.1, 0], [0.55, h, 0]], 0.02, 8, 12), iron()));
  g.add(M(lathe([[0.03, 0.1], [0.08, 0.08], [0.24, 0]], 20), paint('#2f5d50', { side: THREE.DoubleSide }), { at: [0.55, h - 0.1, 0] }));
  g.add(M(new THREE.SphereGeometry(0.06, 12, 8), lit ? glow('#ffd28a', 5) : matte('#e8e2d2', 0.3), { at: [0.55, h - 0.12, 0], cast: false }));
  return g;
}
// Windsock on a pole. Points along +x.
export function windsock(h = 5) {
  const g = G(M(cyl(0.04, h, 10, 0.028), paint('#e9e4d8', { roughness: 0.5 }), { at: [0, h / 2, 0] }));
  const n = 5;
  for (let i = 0; i < n; i++) {
    const r0 = 0.3 - i * 0.045, r1 = 0.3 - (i + 1) * 0.045;
    const seg = M(new THREE.CylinderGeometry(r1, r0, 0.36, 16, 1, true), matte(i % 2 ? '#f1ece0' : '#e2622c', 0.8, { side: THREE.DoubleSide }), { at: [0.2 + i * 0.35, h - 0.25 - i * i * 0.012, 0], rot: [0, 0, -Math.PI / 2 - 0.06 * i] });
    g.add(seg);
  }
  g.add(M(new THREE.TorusGeometry(0.3, 0.014, 6, 20), steel(), { at: [0.03, h - 0.25, 0], rot: [0, Math.PI / 2, 0] }));
  return g;
}
// Arched hangar with a corrugated roof, sliding doors and a sign. Opens toward +z.
export function hangar({ w = 26, d = 22, h = 9, roof = '#6f7f8c', wall = '#b9ad98', label = 'HANGAR 3' } = {}) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(-w / 2, h * 0.38);
  shape.absellipse(0, h * 0.38, w / 2, h * 0.62, Math.PI, 0, true);
  shape.lineTo(w / 2, 0);
  shape.closePath();
  const end = new THREE.ShapeGeometry(shape, 24);
  g.add(M(end, mapped(plankTex(wall, 3, 14, [0.12, 0.2]), 0.9, { side: THREE.DoubleSide }), { at: [0, 0, -d] }));
  // front wall with a door opening
  const dw = w * 0.62, dh = h * 0.56;
  const hole = new THREE.Path();
  hole.moveTo(-dw / 2, 0.01); hole.lineTo(dw / 2, 0.01); hole.lineTo(dw / 2, dh); hole.lineTo(-dw / 2, dh); hole.closePath();
  const fs = shape.clone();
  fs.holes.push(hole);
  g.add(M(new THREE.ShapeGeometry(fs, 24), mapped(plankTex(wall, 4, 14, [0.12, 0.2]), 0.9, { side: THREE.DoubleSide })));
  // roof: a half-barrel of corrugated sheet
  const rg = new THREE.CylinderGeometry(1, 1, d, 40, 1, true, -Math.PI / 2, Math.PI);
  rg.rotateX(Math.PI / 2);
  const rm = M(rg, new THREE.MeshStandardMaterial({ map: corrugatedTex(roof, 5, 16, [4, 1]), roughness: 0.45, metalness: 0.6, side: THREE.DoubleSide }), { at: [0, h * 0.38, -d / 2], scale: [w / 2 + 0.25, h * 0.62 + 0.2, 1.02] });
  g.add(rm);
  for (const s of [-1, 1]) g.add(M(rbox(0.3, h * 0.38, d, 0.02), mapped(plankTex(wall, 6, 30, [1, 0.3]), 0.9), { at: [(s * w) / 2, h * 0.19, -d / 2] }));
  // doors slid half open, dark inside
  g.add(M(new THREE.PlaneGeometry(dw, dh), new THREE.MeshBasicMaterial({ color: '#1a1622' }), { at: [0, dh / 2, -1.2], cast: false, receive: false }));
  for (const s of [-1, 1]) {
    const door = M(rbox(dw * 0.3, dh, 0.16, 0.02), paint('#3f6a66', { roughness: 0.5, clearcoat: 0.5 }), { at: [s * dw * 0.38, dh / 2, 0.14] });
    for (let i = 0; i < 3; i++) door.add(M(rbox(dw * 0.3 + 0.02, 0.1, 0.2, 0.01), steel(0.4), { at: [0, -dh / 2 + (dh * (i + 0.5)) / 3, 0] }));
    for (let i = 0; i < 2; i++) door.add(M(rbox(dw * 0.09, dh * 0.14, 0.18, 0.01), glow('#ffd9a0', 1.6), { at: [(i - 0.5) * dw * 0.13, dh * 0.3, 0], cast: false }));
    g.add(door);
  }
  g.add(M(rbox(dw + 1, 0.18, 0.3, 0.02), steel(0.4), { at: [0, dh + 0.1, 0.16] }));
  if (label) g.add(M(new THREE.PlaneGeometry(6.4, 1.6), mapped(signTex([label], { w: 1024, h: 256, bg: '#efe6d0' }), 0.7), { at: [0, dh + 1.5, 0.06], cast: false }));
  for (const s of [-1, 1]) g.add(at(lampPole(4.6), s * (dw / 2 + 1.2), 0, 0.9, s > 0 ? Math.PI : 0));
  return g;
}
// Wooden watch tower on stilts with a glazed cabin.
export function tower(h = 7) {
  const g = new THREE.Group(), wood = mapped(plankTex('#8f7658', 11, 8), 0.88);
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.22, h, 0.22, 0.02), wood, { at: [x * 1.4, h / 2, z * 1.4] }));
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
    g.add(M(rbox(3.0, 0.12, 0.1, 0.01), wood, { at: [0, 1.2 + i * 2, s * 1.4], rot: [0, 0, s * 0.5 * (i % 2 ? 1 : -1)] }));
    g.add(M(rbox(0.1, 0.12, 3.0, 0.01), wood, { at: [s * 1.4, 1.2 + i * 2, 0], rot: [s * 0.5 * (i % 2 ? 1 : -1), 0, 0] }));
  }
  g.add(M(rbox(4.2, 0.2, 4.2, 0.03), wood, { at: [0, h, 0] }));
  g.add(M(rbox(3.4, 1.0, 3.4, 0.03), paint('#e9e2cf', { roughness: 0.6, clearcoat: 0.3 }), { at: [0, h + 0.6, 0] }));
  g.add(M(rbox(3.3, 1.1, 3.3, 0.02), new THREE.MeshPhysicalMaterial({ color: '#9fc7d6', roughness: 0.06, metalness: 0, transparent: true, opacity: 0.55, envMapIntensity: 2 }), { at: [0, h + 1.65, 0], cast: false }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.14, 1.1, 0.14, 0.01), paint('#e9e2cf', { roughness: 0.6 }), { at: [x * 1.62, h + 1.65, z * 1.62] }));
  g.add(M(new THREE.ConeGeometry(3.1, 1.2, 4), paint('#b5463c', { roughness: 0.5 }), { at: [0, h + 2.8, 0], rot: [0, Math.PI / 4, 0] }));
  g.add(M(cyl(0.02, 1.6, 6), steel(), { at: [0, h + 4.0, 0] }));
  return g;
}

// ---- ground cover -------------------------------------------------------------------
// Real small stones. area: [x0, z0, x1, z1]
export function pebbles(area, n = 800, seed = 1, colors = ['#6b6672', '#7d7884', '#5a5562', '#8a8590']) {
  const r = rng(seed), [x0, z0, x1, z1] = area;
  return scatter(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }), n, (i, d) => {
    const s = 0.012 + r() * 0.03;
    d.position.set(x0 + r() * (x1 - x0), s * 0.4, z0 + r() * (z1 - z0));
    d.rotation.set(r() * 6, r() * 6, r() * 6);
    d.scale.set(s * (0.8 + r() * 0.8), s * 0.6, s * (0.8 + r() * 0.8));
  }, { cast: true, colors });
}
// Grass tufts as crossed blade cards. keep(x, z) can exclude places (e.g. the apron).
export function tufts(area, n = 1200, seed = 1, keep = null, colors = ['#7d9a4e', '#6a8a44', '#8fa85a', '#5f7d40']) {
  const r = rng(seed), [x0, z0, x1, z1] = area;
  const blade = new THREE.BufferGeometry();
  const v = [], idx = [];
  for (let k = 0; k < 5; k++) { // five blades fanning from one root
    const a = (k / 5) * Math.PI * 2 + 0.4, lean = 0.25 + (k % 2) * 0.2, w = 0.035, h = 0.26 + (k % 3) * 0.07;
    const cx = Math.cos(a), cz = Math.sin(a), b = v.length / 3;
    v.push(-cz * w, 0, cx * w, cz * w, 0, -cx * w, cx * lean * h, h, cz * lean * h);
    idx.push(b, b + 1, b + 2);
  }
  blade.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  blade.setIndex(idx);
  blade.computeVertexNormals();
  return scatter(blade, new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, side: THREE.DoubleSide }), n, (i, d) => {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), s = 0.7 + r() * 1.1, ry = r() * 6.28;
    if (keep && !keep(x, z)) return false;
    d.position.set(x, 0, z);
    d.rotation.y = ry;
    d.scale.setScalar(s);
  }, { colors });
}
// A rounded hill covered in hundreds of small low-poly conifers and round leaf clumps. With depth blur and haze it
// reads as a painted forest.
export function forestHill({ w = 160, h = 34, d = 60, trees = 1400, seed = 1, base = '#2f5a30', size = 1 } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const hill = M(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), matte(base, 1), { scale: [w / 2, h, d / 2], cast: false });
  g.add(hill);
  const greens = ['#3f7436', '#5a8c3c', '#2f5f32', '#7fa644', '#356a34', '#4c8038', '#93b44c', '#2a5530'];
  const cone = new THREE.ConeGeometry(1, 2.6, 7);
  cone.translate(0, 1.3, 0);
  const clump = new THREE.IcosahedronGeometry(1, 1);
  const place = (isCone) => (i, o) => {
    // a point on the front of the dome (the side facing +z), from its foot to its crest
    const az = (r() - 0.5) * Math.PI * 1.1, el = Math.asin(r() * 0.96);
    const x = Math.sin(az) * Math.cos(el) * (w / 2), y = Math.sin(el) * h, z = Math.cos(az) * Math.cos(el) * (d / 2);
    const s = (isCone ? 1.3 + r() * 1.5 : 1.6 + r() * 1.8) * size;
    o.position.set(x, y - 0.3 + (isCone ? 0 : s * 0.5), z);
    o.rotation.y = r() * 6;
    o.scale.set(s * (isCone ? 0.8 : 1.15), s * (isCone ? 1.25 + r() * 0.7 : 0.9), s * (isCone ? 0.8 : 1.15));
  };
  const tm = () => new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, flatShading: true });
  g.add(scatter(cone, tm(), Math.round(trees * 0.68), place(true), { cast: false, colors: greens }));
  g.add(scatter(clump, tm(), Math.round(trees * 0.32), place(false), { cast: false, colors: greens }));
  return g;
}
// A single leafy tree for the middle distance: trunk plus stacked low-poly clumps.
export function tree(hgt = 7, seed = 1, greens = ['#5d7a44', '#6f8a4a', '#86994f']) {
  const r = rng(seed), g = new THREE.Group();
  g.add(M(cyl(0.22, hgt * 0.5, 8, 0.13), matte('#6b5140', 0.95), { at: [0, hgt * 0.25, 0] }));
  for (let i = 0; i < 7; i++) {
    const s = hgt * (0.16 + r() * 0.1);
    g.add(M(new THREE.IcosahedronGeometry(s, 1), new THREE.MeshStandardMaterial({ color: greens[i % greens.length], roughness: 1, flatShading: true }), { at: [(r() - 0.5) * hgt * 0.34, hgt * (0.5 + r() * 0.36), (r() - 0.5) * hgt * 0.34] }));
  }
  return g;
}
// Telegraph poles with sagging wires, from a to b.
export function poleLine(a, b, n = 6, h = 6) {
  const g = new THREE.Group(), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), wood = matte('#5a4638', 0.9), wire = new THREE.MeshBasicMaterial({ color: '#2a2530' });
  const tops = [];
  for (let i = 0; i < n; i++) {
    const p = new THREE.Vector3().lerpVectors(A, B, i / (n - 1));
    g.add(M(cyl(0.09, h, 8, 0.06), wood, { at: [p.x, h / 2, p.z] }));
    g.add(M(rbox(1.3, 0.09, 0.09, 0.01), wood, { at: [p.x, h - 0.5, p.z], rot: [0, Math.atan2(B.x - A.x, B.z - A.z), 0] }));
    tops.push(p.clone().setY(h - 0.45));
  }
  for (let i = 0; i < n - 1; i++) {
    const m = new THREE.Vector3().lerpVectors(tops[i], tops[i + 1], 0.5);
    m.y -= 0.5;
    g.add(M(pipe([tops[i], m, tops[i + 1]], 0.012, 4, 16), wire, { cast: false, receive: false }));
  }
  return g;
}
export { BRASS };
