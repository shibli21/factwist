// 029 set pieces shared by its places: the line (track, viaduct with sound walls, masts), the tunnel (portal, forested
// hill with the bore through it), a Japanese house, the noise meter, and the props people hold.
// All of it is ours, made in code; nothing is copied from another video's sets.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, glass, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, scatter, concreteTex, rng, signTex } from '@kit/toy/parts.js';

export const GAUGE = 1.435, RAILT = 0.55; // standard gauge; rail top above the bed
const TAU = Math.PI * 2;

// ---- track --------------------------------------------------------------------------------------
function gravelTex(seed = 1) {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#8d8790'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 95 + r() * 80; c.fillStyle = `rgba(${v},${v - 6},${v + 4},0.7)`; c.beginPath(); c.arc(r() * w, r() * h, 1.5 + r() * 3.5, 0, TAU); c.fill(); }
  }, { repeat: [0.5, 0.5] });
}
// A track along x from x0 to x1 on a bed at y = 0: a ballast shoulder, concrete sleepers, two rails. Rail top at RAILT.
export function track(x0, x1, { seed = 1, ballast = true } = {}) {
  const g = new THREE.Group(), L = x1 - x0, cx = (x0 + x1) / 2;
  if (ballast) {
    const s = new THREE.Shape();
    s.moveTo(-2.1, 0); s.lineTo(-1.5, 0.3); s.lineTo(1.5, 0.3); s.lineTo(2.1, 0); s.closePath();
    const bed = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false });
    bed.rotateY(Math.PI / 2);
    bed.translate(x0, 0, 0);
    g.add(M(bed, mapped(gravelTex(seed), 0.95), { cast: false }));
  } else g.add(M(new THREE.BoxGeometry(L, 0.3, 3.2), mapped(concreteTex(seed, 3), 0.85), { at: [cx, 0.15, 0], cast: false }));
  const n = Math.floor(L / 0.65);
  g.add(scatter(rbox(0.26, 0.14, 2.3, 0.02, 1), matte('#aaa69e', 0.85), n, (i, d) => d.position.set(x0 + 0.32 + i * 0.65, 0.36, 0), { receive: true }));
  for (const z of [-GAUGE / 2, GAUGE / 2]) {
    g.add(M(new THREE.BoxGeometry(L, 0.07, 0.14), iron(0.55), { at: [cx, 0.465, z], cast: false }));
    g.add(M(new THREE.BoxGeometry(L, 0.06, 0.075), steel(0.2), { at: [cx, RAILT - 0.03, z] }));
  }
  return g;
}

// Overhead line masts on one side (z), every `step` metres, with the contact wire over the track.
export function masts(x0, x1, { step = 50, z = 3.4, h = RAILT + 5.1, y = 0 } = {}) {
  const g = new THREE.Group(), mast = paint('#8a969b', { roughness: 0.5, clearcoat: 0.3 }), ins = paint('#8a4a2a', { roughness: 0.3 }), wire = matte('#2b2a30', 0.6);
  for (let x = x0; x <= x1; x += step) {
    g.add(M(rbox(0.3, h + 1.5, 0.3, 0.03), mast, { at: [x, y + (h + 1.5) / 2, z] }));
    g.add(M(pipe([[x, y + h + 1.1, z], [x, y + h + 1.0, Math.sign(z) * 0.2]], 0.045, 6, 8), steel(0.35)));
    for (const k of [0, 1, 2]) g.add(M(cyl(0.08, 0.05, 12), ins, { at: [x, y + h + 1.05, z - Math.sign(z) * (0.35 + k * 0.08)], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(cyl(0.02, 1.05, 6), steel(0.35), { at: [x, y + h + 0.5, 0.1] }));
  }
  const L = x1 - x0, cx = (x0 + x1) / 2;
  g.add(M(cyl(0.016, L, 6), wire, { at: [cx, y + h, 0], rot: [0, 0, Math.PI / 2], cast: false }));
  g.add(M(cyl(0.016, L, 6), wire, { at: [cx, y + h + 1.0, 0], rot: [0, 0, Math.PI / 2], cast: false }));
  return g;
}

// A viaduct along x at deck height h: piers, the deck, sound walls on both sides, the track on top.
// Rail top at h + 0.3 + RAILT (the track sits on a slab).
export function viaduct(x0, x1, h = 8, { seed = 1, wall = 1.3, step = 22 } = {}) {
  const g = new THREE.Group(), L = x1 - x0, cx = (x0 + x1) / 2;
  const conc = mapped(concreteTex(seed, 4), 0.85);
  conc.map.repeat.set(L / 8, 1);
  g.add(M(rbox(L, 0.9, 10.5, 0.08), conc, { at: [cx, h - 0.45, 0] }));
  g.add(M(new THREE.BoxGeometry(L, 0.12, 10.2), matte('#77737a', 0.9), { at: [cx, h + 0.06, 0], cast: false }));
  const pier = paint('#c4bcb0', { roughness: 0.7, clearcoat: 0.1 });
  for (let x = x0 + step / 2; x < x1; x += step) {
    g.add(M(rbox(1.8, h - 0.9, 2.4, 0.2), pier, { at: [x, (h - 0.9) / 2, 0] }));
    g.add(M(rbox(2.4, 0.6, 8.5, 0.1), pier, { at: [x, h - 1.2, 0] }));
  }
  // sound walls: concrete parapet with a darker cap; drainage pipes down every second pier
  const wallM = paint('#d9d3c6', { roughness: 0.55, clearcoat: 0.2 }), cap = paint('#6f7a86', { roughness: 0.4 });
  for (const s of [-1, 1]) {
    g.add(M(rbox(L, wall, 0.22, 0.04), wallM, { at: [cx, h + wall / 2, s * 5.1] }));
    g.add(M(rbox(L, 0.12, 0.34, 0.03), cap, { at: [cx, h + wall + 0.04, s * 5.1] }));
  }
  for (let x = x0 + step / 2; x < x1; x += step * 2) g.add(M(cyl(0.1, h - 0.9, 8), matte('#5a5f66', 0.6), { at: [x + 1.0, (h - 0.9) / 2, 1.3] }));
  const tr = track(x0, x1, { seed, ballast: false });
  tr.position.y = h + 0.12;
  g.add(tr);
  g.userData.rail = h + 0.12 + RAILT;
  return g;
}

// ---- the tunnel -----------------------------------------------------------------------------------
// A portal facing +x at the origin: a concrete headwall with an arched opening (9.6 m wide, 9.4 m high), wing walls,
// a name plate, a drain, and the dark bore running back into the hill along -x.
export function portal({ name = 'TUNNEL', depth = 2.6, seed = 1, wings = true } = {}) {
  const g = new THREE.Group();
  const W = 16, H = 12.5, T = 1.1, ow = 4.8, oh = 4.7;
  const sh = new THREE.Shape();
  sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, H); sh.lineTo(-W / 2, H); sh.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-ow, 0); hole.lineTo(-ow, oh); hole.absarc(0, oh, ow, Math.PI, 0, true); hole.lineTo(ow, 0); hole.closePath();
  sh.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 24 });
  geo.rotateY(Math.PI / 2); // the face toward +x
  geo.translate(-T, 0, 0);
  const conc = mapped(concreteTex(seed, 3), 0.82);
  conc.map.repeat.set(0.25, 0.25);
  g.add(M(geo, conc));
  // a darker ring of stones round the arch, and a cornice on top
  const ring = new THREE.Shape();
  ring.absarc(0, oh, ow + 0.6, Math.PI, 0, true); ring.lineTo(ow + 0.6, oh - 0.01); ring.lineTo(ow, oh); ring.absarc(0, oh, ow, 0, Math.PI, false); ring.closePath();
  const rg = new THREE.ExtrudeGeometry(ring, { depth: 0.25, bevelEnabled: false, curveSegments: 24 });
  rg.rotateY(Math.PI / 2);
  rg.translate(0.02, 0, 0);
  g.add(M(rg, paint('#9c958c', { roughness: 0.6, clearcoat: 0.1 })));
  g.add(M(rbox(T + 0.5, 0.45, W + 0.6, 0.06), paint('#b8b0a4', { roughness: 0.6, clearcoat: 0.1 }), { at: [-T / 2 + 0.2, H + 0.2, 0] }));
  // wing walls splaying out
  if (wings) for (const s of [-1, 1]) g.add(M(rbox(9, 5.5, 0.8, 0.06), conc, { at: [3.8, 2.75, s * (W / 2 + 1.9)], rot: [0, s * 0.42, 0] }));
  // name plate above the arch
  if (name) g.add(M(new THREE.PlaneGeometry(4.2, 0.9), mapped(signTex([name], { w: 512, h: 110, bg: '#2f3a4a', fg: '#f4efe2', border: '#c9a23a' }), 0.5), { at: [0.03, H - 1.4, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  // the bore: a dark arched tube; its far end capped black
  const bore = new THREE.Shape();
  bore.moveTo(-ow, 0); bore.lineTo(-ow, oh); bore.absarc(0, oh, ow, Math.PI, 0, true); bore.lineTo(ow, 0); bore.closePath();
  const pts = bore.getPoints(24);
  const tube = new THREE.BufferGeometry(), P = [], I = [];
  pts.forEach((p) => { P.push(0, p.y, p.x, -depth, p.y, p.x); });
  for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  tube.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  tube.setIndex(I);
  tube.computeVertexNormals();
  const boreM = new THREE.MeshStandardMaterial({ color: '#2a262c', roughness: 1, side: THREE.DoubleSide });
  g.add(M(tube, boreM, { cast: false }));
  // the dark beyond: an arch of near-black a little way in (anything that goes past it is lost in the dark)
  const dark = new THREE.ShapeGeometry(bore, 24);
  dark.rotateY(Math.PI / 2);
  g.add(M(dark, new THREE.MeshBasicMaterial({ color: '#07060a' }), { at: [-depth, 0, 0], cast: false }));
  // a drain channel, a lamp inside the mouth
  g.add(M(new THREE.BoxGeometry(depth, 0.3, 0.5), matte('#3a3a40', 0.9), { at: [-depth / 2, 0.15, ow - 0.4], cast: false }));
  g.add(M(rbox(0.4, 0.25, 0.25, 0.04), paint('#e8e2c8', { roughness: 0.3 }), { at: [-1.6, 5.6, ow - 0.3] }), M(new THREE.SphereGeometry(0.1, 10, 8), glow('#ffe7b0', 2), { at: [-1.6, 5.48, ow - 0.3], cast: false }));
  return g;
}

// A forested hill: a dome scaled to w x h x d, with low-poly conifers and leaf clumps all over it, except where keep()
// says no (keep(x, y, z) in the hill's space), so the portals and the line stay clear.
export function tunnelHill({ w = 130, h = 34, d = 80, trees = 2400, seed = 1, base = '#3a6334', size = 1, keep = null, full = false } = {}) {
  const r = rng(seed), g = new THREE.Group();
  g.add(M(new THREE.SphereGeometry(1, 56, 24, 0, TAU, 0, Math.PI / 2), matte(base, 1), { scale: [w / 2, h, d / 2], cast: false }));
  const greens = ['#3f7436', '#5a8c3c', '#2f5f32', '#7fa644', '#356a34', '#4c8038', '#93b44c', '#2a5530'];
  const cone = new THREE.ConeGeometry(1, 2.6, 7);
  cone.translate(0, 1.3, 0);
  const clump = new THREE.IcosahedronGeometry(1, 1);
  const spots = [];
  let guard = 0;
  while (spots.length < trees && guard++ < trees * 8) {
    const az = full ? r() * TAU : (r() - 0.5) * Math.PI * 1.25, el = Math.asin(r() * 0.97);
    const x = Math.sin(az) * Math.cos(el) * (w / 2), y = Math.sin(el) * h, z = Math.cos(az) * Math.cos(el) * (d / 2);
    if (keep && !keep(x, y, z)) continue;
    spots.push([x, y, z, r(), r(), r()]);
  }
  const tm = () => new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, flatShading: true });
  const place = (isCone, list) => (i, o) => {
    const [x, y, z, a, b, c] = list[i];
    const s = (isCone ? 1.3 + a * 1.5 : 1.6 + a * 1.8) * size;
    o.position.set(x, y - 0.3 + (isCone ? 0 : s * 0.5), z);
    o.rotation.y = b * 6;
    o.scale.set(s * (isCone ? 0.8 : 1.15), s * (isCone ? 1.25 + c * 0.7 : 0.9), s * (isCone ? 0.8 : 1.15));
  };
  const nc = Math.round(spots.length * 0.66), cones = spots.slice(0, nc), clumps = spots.slice(nc);
  g.add(scatter(cone, tm(), cones.length, place(true, cones), { cast: false, colors: greens }));
  g.add(scatter(clump, tm(), clumps.length, place(false, clumps), { cast: false, colors: greens }));
  return g;
}

// ---- a Japanese house ----------------------------------------------------------------------------
// Two storeys (or one), plaster walls, a tiled roof, windows in frames, a sliding door with a porch roof, an air
// conditioner, a balcony with a laundry pole, a potted plant. Faces +z. userData.panes: the window glass meshes (they
// rattle in the boom); userData.size.
export function house(seed = 1, { storeys = 0 } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const w = 7 + r() * 2.5, d = 5.5 + r() * 1.5, two = storeys ? storeys === 2 : r() > 0.35, hw = two ? 5.4 : 2.9;
  const wall = paint(['#efe6d4', '#e4d8c0', '#dcd6ca', '#f1ead9'][Math.floor(r() * 4)], { roughness: 0.75, clearcoat: 0.15 });
  const timber = matte('#4a3626', 0.8);
  const roofC = ['#3f4a5c', '#4a4a52', '#6a3f3a', '#38445a'][Math.floor(r() * 4)];
  g.add(M(rbox(w, hw, d, 0.05), wall, { at: [0, hw / 2, 0] }));
  g.add(M(rbox(w + 0.08, 0.35, d + 0.08, 0.03), matte('#8f8a80', 0.9), { at: [0, 0.17, 0] }));
  if (two) g.add(M(rbox(w + 0.12, 0.14, d + 0.12, 0.02), timber, { at: [0, 2.85, 0] }));
  // roof: two tilted slabs of glazed tiles, a ridge
  const pitch = 0.5, rw = d / 2 / Math.cos(pitch) + 0.6;
  const tile = canvasTex(64, 64, (c, W, H) => { c.fillStyle = roofC; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(0, 0, 7, H); c.fillStyle = 'rgba(255,255,255,0.1)'; c.fillRect(12, 0, 4, H); c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(0, H - 6, W, 6); }, { repeat: [Math.round(w * 2.5), 3] });
  const roofMat = new THREE.MeshPhysicalMaterial({ map: tile, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.25 });
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(w + 1.0, 0.14, rw), roofMat, { at: [0, hw + Math.sin(pitch) * rw / 2 - 0.05, s * Math.cos(pitch) * rw / 2], rot: [s * pitch, 0, 0] }));
  g.add(M(cyl(0.15, w + 1.1, 10), paint(roofC, { roughness: 0.3 }), { at: [0, hw + Math.sin(pitch) * rw - 0.02, 0], rot: [0, 0, Math.PI / 2] }));
  const tri = new THREE.Shape();
  tri.moveTo(-d / 2, 0); tri.lineTo(0, Math.tan(pitch) * d / 2); tri.lineTo(d / 2, 0); tri.closePath();
  for (const s of [-1, 1]) g.add(M(new THREE.ShapeGeometry(tri), new THREE.MeshStandardMaterial({ color: wall.color, roughness: 0.8, side: THREE.DoubleSide }), { at: [s * w / 2, hw, 0], rot: [0, Math.PI / 2, 0] }));
  // windows: glass in timber frames with a cross bar, both floors, front and sides
  const panes = [];
  const winGlass = paint('#2c3a4a', { roughness: 0.04, clearcoatRoughness: 0.02, envMapIntensity: 1.8 });
  const addWin = (x, y, z, ry) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = ry;
    wg.add(M(rbox(1.25, 1.0, 0.06, 0.01), timber));
    const pane = M(new THREE.BoxGeometry(1.08, 0.84, 0.03), winGlass, { at: [0, 0, 0.03], cast: false });
    wg.add(pane, M(new THREE.BoxGeometry(0.05, 0.86, 0.05), timber, { at: [0, 0, 0.05], cast: false }));
    wg.add(M(rbox(1.4, 0.07, 0.18, 0.01), matte('#8f8a80', 0.8), { at: [0, -0.55, 0.06] }));
    g.add(wg);
    panes.push(pane);
  };
  const nwin = Math.max(2, Math.floor(w / 2.4));
  for (let i = 0; i < nwin; i++) {
    const x = -w / 2 + (i + 0.5) * (w / nwin);
    if (i > 0) addWin(x, 1.55, d / 2 + 0.01, 0);
    if (two) addWin(x, 4.15, d / 2 + 0.01, 0);
  }
  for (const s of [-1, 1]) addWin(s * (w / 2 + 0.01), 1.55, 0, s * Math.PI / 2);
  // sliding door and its porch roof, house number plate
  const dx = -w / 2 + (w / nwin) * 0.5;
  g.add(M(rbox(1.3, 2.0, 0.07, 0.01), matte('#7a5236', 0.7), { at: [dx, 1.32, d / 2 + 0.03] }));
  g.add(M(rbox(0.6, 0.9, 0.08, 0.01), paint('#e8dcc0', { roughness: 0.6 }), { at: [dx + 0.3, 1.6, d / 2 + 0.05] }));
  g.add(M(rbox(1.9, 0.09, 0.9, 0.02), roofMat, { at: [dx, 2.55, d / 2 + 0.45], rot: [0.25, 0, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.4, 0.18), mapped(signTex([String(10 + Math.floor(r() * 80))], { w: 128, h: 64, bg: '#2a3550', fg: '#f4efe2', border: null }), 0.5), { at: [dx + 0.95, 1.9, d / 2 + 0.02], cast: false }));
  // air conditioner, a balcony with a laundry pole (upstairs), a potted plant
  g.add(M(rbox(0.85, 0.58, 0.32, 0.05), paint('#ecebe6', { roughness: 0.4 }), { at: [w / 2 - 0.9, 0.62, d / 2 + 0.2] }));
  g.add(M(cyl(0.22, 0.03, 18), matte('#8f8f8f', 0.6), { at: [w / 2 - 1.05, 0.62, d / 2 + 0.37], rot: [Math.PI / 2, 0, 0], cast: false }));
  if (two) {
    g.add(M(rbox(w * 0.5, 0.12, 0.9, 0.02), matte('#8f8a80', 0.8), { at: [w * 0.18, 3.0, d / 2 + 0.45] }));
    g.add(M(rbox(w * 0.5, 0.75, 0.05, 0.02), steel(0.35), { at: [w * 0.18, 3.42, d / 2 + 0.88] }));
    g.add(M(cyl(0.03, w * 0.45, 8), steel(0.3), { at: [w * 0.18, 4.55, d / 2 + 0.6], rot: [0, 0, Math.PI / 2] }));
  }
  g.add(M(cyl(0.22, 0.38, 12, 0.17), paint('#b5633c'), { at: [w / 2 - 2.0, 0.5, d / 2 + 0.4] }), M(new THREE.IcosahedronGeometry(0.34, 1), matte('#4f7a3c', 0.9), { at: [w / 2 - 2.0, 0.9, d / 2 + 0.4] }));
  g.userData.panes = panes;
  g.userData.size = { w, d, h: hw };
  return g;
}

// laundry on a line: towels and shirts, each a cloth hanging from the line; userData.flap(t, k): k = how hard the wind
export function laundry(len = 3, { seed = 1, colors = ['#f4efe2', '#7fb6d9', '#f0b83a', '#e8a0a8', '#ffffff', '#9ac48a'] } = {}) {
  const r = rng(seed), g = new THREE.Group(), items = [];
  g.add(M(cyl(0.012, len, 6), matte('#3a3a40', 0.6), { rot: [0, 0, Math.PI / 2], cast: false }));
  const n = Math.max(3, Math.floor(len / 0.45));
  for (let i = 0; i < n; i++) {
    const p = new THREE.Group();
    p.position.x = -len / 2 + (i + 0.5) * (len / n);
    const hgt = 0.35 + r() * 0.3, wid = 0.3 + r() * 0.12;
    p.add(M(new THREE.PlaneGeometry(wid, hgt), new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.85, side: THREE.DoubleSide }), { at: [0, -hgt / 2, 0] }));
    p.add(M(rbox(0.03, 0.05, 0.03, 0.01), paint('#f0b83a'), { at: [0, 0, 0], cast: false }));
    g.add(p);
    items.push({ p, ph: r() * 6 });
  }
  g.userData.flap = (t, k = 0) => { for (const it of items) it.p.rotation.x = 0.04 * Math.sin(t * 1.3 + it.ph) + k * (0.9 + 0.25 * Math.sin(t * 13 + it.ph)); };
  return g;
}

// ---- the noise meter --------------------------------------------------------------------------------
// A measuring microphone on a tripod (foam ball on a rod) and a meter case on a stand with a big dial: green below the
// standard, red above. setLevel(k): 0..1 of the scale; the red starts at LIMIT.
export const LIMIT = 0.7;
export function noiseMeter() {
  const g = new THREE.Group();
  const legs = matte('#2a2c32', 0.5);
  const tripod = (h, x, z) => {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; t.add(M(pipe([[Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], [0, h, 0]], 0.02, 6, 2), legs)); }
    t.add(M(cyl(0.025, 0.3, 8), steel(0.3), { at: [0, h + 0.15, 0] }));
    return t;
  };
  // the microphone: a rod, the body, the grey foam windscreen
  const mic = tripod(1.6, -0.9, 0);
  mic.add(M(cyl(0.02, 0.5, 8), steel(0.25), { at: [0, 2.0, 0] }), M(cyl(0.035, 0.22, 10), iron(0.4), { at: [0, 2.3, 0] }));
  mic.add(M(new THREE.SphereGeometry(0.12, 18, 12), matte('#6f7680', 1), { at: [0, 2.5, 0] }));
  g.add(mic);
  // the meter case on its stand, its dial facing +z
  const st = tripod(1.0, 0, 0);
  g.add(st);
  const box = new THREE.Group();
  box.position.set(0, 1.45, 0);
  g.add(box);
  box.add(M(rbox(0.7, 0.55, 0.3, 0.05), paint('#f0b83a', { roughness: 0.3 })));
  box.add(M(rbox(0.74, 0.06, 0.34, 0.02), steel(0.25), { at: [0, 0.3, 0] }), M(pipe([[-0.2, 0.33, 0], [-0.15, 0.45, 0], [0.15, 0.45, 0], [0.2, 0.33, 0]], 0.02, 6, 12), iron(0.4)));
  const face = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#f4f1e8'; c.beginPath(); c.arc(256, 256, 250, 0, TAU); c.fill();
    const A = (k) => Math.PI * (1.2 + 0.6 * k);
    c.lineWidth = 42;
    c.strokeStyle = '#3cbf6a'; c.beginPath(); c.arc(256, 290, 180, A(0), A(LIMIT)); c.stroke();
    c.strokeStyle = '#e0453a'; c.beginPath(); c.arc(256, 290, 180, A(LIMIT), A(1)); c.stroke();
    c.strokeStyle = '#1c1b22'; c.lineWidth = 6;
    for (let i = 0; i <= 10; i++) { const a = A(i / 10); c.beginPath(); c.moveTo(256 + Math.cos(a) * 140, 290 + Math.sin(a) * 140); c.lineTo(256 + Math.cos(a) * 205, 290 + Math.sin(a) * 205); c.stroke(); }
    c.fillStyle = '#1c1b22'; c.font = '800 54px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.fillText('dB', 256, 400);
  });
  box.add(M(new THREE.CircleGeometry(0.22, 40), new THREE.MeshStandardMaterial({ map: face, roughness: 0.45, emissive: '#ffffff', emissiveMap: face, emissiveIntensity: 0.15 }), { at: [0, 0.0, 0.152], cast: false }));
  box.add(M(new THREE.TorusGeometry(0.225, 0.02, 8, 40), brass(0.2), { at: [0, 0, 0.155], cast: false }));
  const needle = new THREE.Group();
  needle.position.set(0, -0.03, 0.165);
  needle.add(M(rbox(0.012, 0.19, 0.006, 0.003), paint('#1c1b22', { roughness: 0.3 }), { at: [0, 0.09, 0], cast: false }), M(cyl(0.018, 0.012, 10), steel(0.2), { rot: [Math.PI / 2, 0, 0], cast: false }));
  box.add(needle);
  // a cable from the mic to the case, a red record lamp
  g.add(M(pipe([[-0.9, 1.75, 0], [-0.6, 0.05, 0.1], [-0.25, 0.05, 0.12], [-0.15, 1.3, 0.05]], 0.012, 6, 24), matte('#1c1b22', 0.6), { cast: false }));
  const lamp = M(new THREE.SphereGeometry(0.03, 10, 8), glow('#ff4a3a', 2.6), { at: [0.27, 0.18, 0.16], cast: false });
  box.add(lamp);
  g.userData.setLevel = (k) => { needle.rotation.z = -(Math.PI * (1.2 + 0.6 * Math.min(1.05, Math.max(0, k))) - Math.PI * 1.5); };
  g.userData.setLevel(0.1);
  g.userData.dial = box;
  g.userData.lamp = lamp;
  return g;
}

// ---- held props (they get the ink line, like the people) --------------------------------------------
export function binoculars() {
  const g = new THREE.Group(), body = paint('#23252b', { roughness: 0.35 });
  for (const s of [-1, 1]) {
    g.add(ink(M(cyl(0.032, 0.13, 14), body, { at: [s * 0.042, 0, 0], rot: [Math.PI / 2, 0, 0] }), 0.008));
    g.add(M(new THREE.TorusGeometry(0.033, 0.006, 6, 16), steel(0.2), { at: [s * 0.042, 0, 0.066], cast: false }));
    g.add(M(new THREE.CircleGeometry(0.028, 16), glass('#7fb6e0', 0.8), { at: [s * 0.042, 0, 0.067], cast: false }));
  }
  g.add(M(rbox(0.05, 0.03, 0.06, 0.01), body, { at: [0, 0.01, 0] }));
  return g;
}
export const BINO_GRIP = { pos: [0.04, 0.0, 0.06], rot: [0, 0, 0] };
export function clipboard(text = 'NOISE') {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.26, 0.34, 0.014, 0.006), matte('#8a5a34', 0.7)), 0.012));
  g.add(M(new THREE.PlaneGeometry(0.22, 0.29), mapped(canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#f6f1e2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.font = '800 30px Poppins, "Arial Black", sans-serif'; c.fillText(text, 24, 44);
    c.strokeStyle = '#2a2430'; c.lineWidth = 4;
    for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(24, 84 + i * 34); c.lineTo(220 - (i % 3) * 30, 84 + i * 34); c.stroke(); }
  }), 0.8), { at: [0, -0.015, 0.009], cast: false }));
  g.add(M(rbox(0.11, 0.04, 0.024, 0.008), brass(0.25), { at: [0, 0.15, 0.012] }));
  return g;
}
export const CLIP_GRIP = { pos: [0.02, 0.16, 0.05], rot: [-0.5, 0.2, 0.15] };
