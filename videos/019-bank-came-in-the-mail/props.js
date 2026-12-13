// 019 props: the things this video's places share. The glossy pressed bricks and the veneer that goes up course by
// course, the paper-wrapped bricks, the parcel-post crates and their stacks, the false-front shops of a 1916 Main
// Street, the Bank of Vernal itself, and the chain-drive mail truck. Everything is geometry and canvas textures made in
// code, and every animated part is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, plankTex, signTex, rng } from '@kit/toy/parts.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const HEAVY = 'Archivo Black, "Arial Black", Impact, sans-serif';

// ---- colours -------------------------------------------------------------------------
export const PRESSED = '#d0302a'; // the fine pressed brick from Salt Lake City: smooth, red, glossy (v2: Ricks saturation)
export const COMMON = '#b08062'; // local common brick, dull
export const STONE = '#f2e8cc';
export const POSTAL = '#2a5fd0'; // postal blue (v2: saturated)
export const SAGE = ['#8d9a6e', '#7c8a62', '#a0a77c', '#6f7d58'];

// ---- people --------------------------------------------------------------------------
// (v2, 2026-12-08: the Ricks cast: saturated costumes, a modelled hat that says who each one is)
export const COLTHARP = { costume: { kind: 'suit', jacket: '#1f8a4c', tie: '#e8322d', shirt: '#ffffff' }, hair: 'side', hairColor: '#3a2a20', moustache: { style: 'walrus', color: '#3a2a20' }, hat: 'fedora', hatOpt: { color: '#5a3a26', band: '#1e1c22' } };
export const COLTHARP_IN = { ...COLTHARP, hat: null };
export const CLERK = { costume: { kind: 'waistcoat', vest: '#2a5fd0', shirt: '#ffffff', tie: '#e8452c' }, hat: 'cap', hatOpt: { color: '#1e2a6e', band: '#ffd23a' }, glasses: true, hair: 'side', hairColor: '#6a4a30' };
export const MASON = { costume: { kind: 'overalls', denim: '#2a6fd0', shirt: '#ffd23a', kerchief: '#e8322d' }, hat: 'cap', hatOpt: { color: '#e8742c', band: '#3a2a22' }, hairColor: '#2b2420' };
export const MASON2 = { costume: { kind: 'overalls', denim: '#e8742c', shirt: '#ffffff' }, hat: 'cap', hatOpt: { color: '#2a5fd0' }, hairColor: '#7a4a2a' };
export const DRIVER = { costume: { kind: 'overalls', denim: '#e8452c', shirt: '#fff4dc', kerchief: '#ffd23a' }, hat: 'cap', hatOpt: { color: '#5a3a26', band: '#2a2220', goggles: true }, hairColor: '#4a3020', scarf: '#ffd23a' };
export const DRAYMAN = { costume: { kind: 'uniform', cloth: '#2546a8', shirt: '#ffffff', tie: '#e8322d' }, hat: 'peaked', hatOpt: { color: '#1e2a6e', band: '#ffd23a' }, hairColor: '#2a2024', moustache: { style: 'chevron', color: '#2a2024' } };
export const AGENT = { costume: { kind: 'waistcoat', vest: '#8e3ab0', shirt: '#ffffff', tie: '#ffd23a', chain: '#ffd23a' }, hat: 'bowler', hatOpt: { color: '#2a2630' }, moustache: { style: 'handlebar', color: '#3a2a22' }, hairColor: '#3a2a22' };

// ---- textures ------------------------------------------------------------------------
// local common brick for the bank's structure and side walls (the pressed brick only went on the front)
export function commonBrickTex(seed = 2, repeat = [1, 1]) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#c9bda6'; c.fillRect(0, 0, w, h);
    const bh = 32, bw = 96;
    for (let y = 0, row = 0; y < h; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < w; x += bw) {
      const col = new THREE.Color(COMMON).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.12, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    }
    for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(60,40,30,${0.05 + r() * 0.08})`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); }
  }, { repeat });
}
// horizontal clapboard siding for the wooden shops
export function sidingTex(base = '#c9b58e', seed = 1, repeat = [1, 1]) {
  const r = rng(seed);
  return canvasTex(256, 256, (c, w, h) => {
    const n = 12, bh = h / n;
    for (let i = 0; i < n; i++) {
      const col = new THREE.Color(base).offsetHSL(0, (r() - 0.5) * 0.05, (r() - 0.5) * 0.06);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(0, i * bh, w, bh);
      c.fillStyle = 'rgba(40,28,20,0.28)'; c.fillRect(0, i * bh + bh - 3, w, 3);
      c.fillStyle = 'rgba(255,250,235,0.12)'; c.fillRect(0, i * bh, w, 2);
    }
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(70,50,30,${0.05 + r() * 0.08})`; c.fillRect(r() * w, r() * h, 10 + r() * 40, 1.5); }
  }, { repeat });
}
// packed dirt with wheel ruts and hoof marks (the road runs along x)
export function dirtTex(seed = 1, repeat = [1, 1], base = '#b39a78', ruts = true) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = r(); c.fillStyle = v < 0.5 ? `rgba(90,70,50,${0.05 + r() * 0.1})` : `rgba(240,225,200,${0.04 + r() * 0.08})`; c.fillRect(r() * w, r() * h, 2 + r() * 7, 2 + r() * 4); }
    if (ruts) for (const y of [0.32, 0.4, 0.6, 0.68]) { c.fillStyle = 'rgba(80,60,44,0.22)'; c.fillRect(0, y * h, w, 10); c.fillStyle = 'rgba(250,235,210,0.12)'; c.fillRect(0, y * h + 10, w, 3); }
  }, { repeat });
}
// the parcel-post label on every crate: an address block, a row of stamps, PARCEL POST
export function parcelLabelTex(seed = 1) {
  const r = rng(seed);
  return canvasTex(256, 160, (c, w, h) => {
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2a2430'; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#2a2430'; c.font = `34px ${HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('PARCEL POST', w / 2, 32);
    c.font = `20px ${HEAVY}`; c.fillText('BANK OF VERNAL', w / 2, 70);
    c.fillText('VERNAL, UTAH', w / 2, 94);
    const cols = ['#c44140', '#3a7a4a', '#3a5f8a', '#c48a2a'];
    for (let i = 0; i < 4; i++) {
      const x = 22 + i * 54, y = 112;
      c.fillStyle = '#f6f1e4'; c.fillRect(x - 2, y - 2, 46, 40);
      c.fillStyle = cols[(i + seed) % 4]; c.fillRect(x + 3, y + 3, 36, 30);
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(x + 21, y + 18, 8, 0, TAU); c.fill();
    }
    c.strokeStyle = 'rgba(40,30,40,0.55)'; c.lineWidth = 3; // postmark rings and cancel lines
    c.beginPath(); c.arc(190 + r() * 20, 118, 22, 0, TAU); c.stroke();
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(20, 118 + i * 8); c.bezierCurveTo(70, 110 + i * 8, 120, 126 + i * 8, 170, 116 + i * 8); c.stroke(); }
  });
}
let _labels = null;
const labels = () => _labels || (_labels = [1, 2, 3].map((s) => parcelLabelTex(s)));
let _crateWood = null;
const crateWood = () => _crateWood || (_crateWood = [1, 2, 3].map((s) => plankTex('#c39a62', s + 20, 4)));

// ---- bricks --------------------------------------------------------------------------
export const BRICK = [0.3, 0.1, 0.14]; // toy scale: 1.5 times a real brick
const GAP = 0.014;
// a loose glossy pressed brick, inked (held props carry the ink line)
export function pressedBrick() {
  return ink(M(rbox(...BRICK, 0.012), paint(PRESSED, { roughness: 0.3 })), 0.008);
}
// a brick wrapped in paper and tied with string, as it came out of the crate
let _wrap = null;
const wrapTex = () => _wrap || (_wrap = canvasTex(128, 64, (c, w, h) => {
  c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(120,100,70,0.35)'; c.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 16, 0); c.lineTo(i * 16 + 12, h); c.stroke(); }
  c.strokeStyle = '#8a6a44'; c.lineWidth = 4; c.beginPath(); c.moveTo(w * 0.5, 0); c.lineTo(w * 0.5, h); c.stroke();
}));
export function wrappedBrick({ inked = true } = {}) {
  const m = M(rbox(BRICK[0] + 0.01, BRICK[1] + 0.01, BRICK[2] + 0.01, 0.02), mapped(wrapTex(), 0.8));
  m.add(M(new THREE.TorusGeometry(0.06, 0.004, 4, 16), matte('#8a6a44', 0.8), { at: [0, 0.056, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1.2, 1], cast: false }));
  return inked ? ink(m, 0.007) : m;
}

// The pressed-brick veneer of a front, as one instanced mesh laid course by course in running bond, left to right.
//   w, h      the face (x from -w/2 to w/2, y from 0 to h, bricks stand on z = 0 and come out to +z)
//   holes     [[x0, x1, y0, y1], ...] openings (windows, the door) the courses go round
//   skip      [[y0, y1], ...] heights where stone bands sit instead of brick
// setProgress(k) shows the first k (0..1) of the bricks; spot(i) is where brick i sits (for a mason to set it there).
export function veneer({ w, h, holes = [], skip = [], seed = 3 }) {
  const r = rng(seed), ch = BRICK[1] + GAP, n = Math.floor(h / ch);
  const list = [];
  const inHole = (y0, y1) => holes.filter((o) => y1 > o[2] && y0 < o[3]);
  for (let c = 0; c < n; c++) {
    const y0 = c * ch, y1 = y0 + BRICK[1], yc = y0 + BRICK[1] / 2;
    if (skip.some(([a, b]) => yc > a && yc < b)) continue;
    // free intervals along the course
    let spans = [[-w / 2, w / 2]];
    for (const o of inHole(y0, y1)) spans = spans.flatMap(([a, b]) => (o[1] <= a || o[0] >= b ? [[a, b]] : [[a, o[0]], [o[1], b]].filter(([p, q]) => q - p > 0.05)));
    for (const [a, b] of spans) {
      let x = a, first = true;
      while (x < b - 0.04) {
        let len = first && c % 2 ? BRICK[0] / 2 : BRICK[0];
        first = false;
        len = Math.min(len, b - x);
        list.push({ x: x + len / 2, y: yc, len, c });
        x += len + GAP;
      }
    }
  }
  const mat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.32, metalness: 0, clearcoat: 0.85, clearcoatRoughness: 0.12, envMapIntensity: 1.2 });
  const geo = rbox(BRICK[0], BRICK[1], BRICK[2], 0.012, 2);
  const mesh = new THREE.InstancedMesh(geo, mat, list.length);
  mesh.castShadow = mesh.receiveShadow = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  list.forEach((b, i) => {
    m4.compose(p.set(b.x, b.y, BRICK[2] / 2), q, s.set(b.len / BRICK[0], 1, 1));
    mesh.setMatrixAt(i, m4);
    col.set(PRESSED).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.08, (r() - 0.5) * 0.07);
    mesh.setColorAt(i, col);
  });
  mesh.frustumCulled = false;
  const N = list.length;
  return {
    mesh, N, list,
    count: () => mesh.count,
    setProgress(k) { mesh.count = Math.max(0, Math.min(N, Math.round(clamp01(k) * N))); },
    setCount(c) { mesh.count = Math.max(0, Math.min(N, Math.round(c))); },
    // the height of the top of the laid bricks at progress k
    topAt(k) { const i = Math.max(0, Math.min(N - 1, Math.round(clamp01(k) * N) - 1)); return list[i].y + BRICK[1] / 2; },
    spot: (i) => { const b = list[Math.max(0, Math.min(N - 1, i))]; return [b.x, b.y, BRICK[2] / 2]; },
  };
}

// ---- crates --------------------------------------------------------------------------
export const CRATE = [0.62, 0.34, 0.4]; // ten bricks, two layers of five on edge
// One parcel-post crate. open: no lid, the top layer of wrapped bricks shows. lidOff: a lid leaning against it.
export function mailCrate({ open = false, seed = 1, label = true, lean = false } = {}) {
  const [w, h, d] = CRATE, g = new THREE.Group();
  const wood = mapped(crateWood()[seed % 3], 0.82);
  if (open) {
    // five boards: floor, four sides (open top)
    g.add(M(rbox(w, 0.03, d, 0.006), wood, { at: [0, 0.015, 0] }));
    for (const s of [-1, 1]) {
      g.add(M(rbox(w, h, 0.025, 0.006), wood, { at: [0, h / 2, s * (d / 2 - 0.0125)] }));
      g.add(M(rbox(0.025, h, d - 0.05, 0.006), wood, { at: [s * (w / 2 - 0.0125), h / 2, 0] }));
    }
    // the top layer of five wrapped bricks, on edge
    for (let i = 0; i < 5; i++) {
      const b = wrappedBrick({ inked: false });
      b.rotation.set(0, Math.PI / 2, Math.PI / 2);
      b.position.set(-0.22 + i * 0.11, h - 0.09, 0);
      b.userData.brick = i;
      g.add(b);
    }
  } else g.add(M(rbox(w, h, d, 0.01), wood, { at: [0, h / 2, 0] }));
  const bat = matte('#8a6842', 0.85), bw = 0.035;
  for (const s of [-1, 1]) for (const y of [bw / 2, h - bw / 2]) g.add(M(rbox(w + 0.006, bw, 0.012, 0.004), bat, { at: [0, y, s * (d / 2 + 0.004)] }));
  for (const x of [-1, 1]) for (const s of [-1, 1]) g.add(M(rbox(bw, h + 0.004, 0.012, 0.004), bat, { at: [x * (w / 2 - bw / 2), h / 2, s * (d / 2 + 0.006)] }));
  if (label) {
    const l = M(new THREE.PlaneGeometry(0.3, 0.19), new THREE.MeshStandardMaterial({ map: labels()[seed % 3], roughness: 0.8 }), { at: [0.04, h * 0.52, d / 2 + 0.013], cast: false });
    l.rotation.z = (seed % 5 - 2) * 0.02;
    g.add(l);
  }
  if (lean) g.add(M(rbox(w, 0.025, d, 0.006), wood, { at: [w / 2 + 0.05, h * 0.5, 0], rot: [0, 0, 1.35] }));
  g.userData.size = CRATE;
  return g;
}
// A big stack of closed crates as three instanced meshes (bodies, battens, labels). spots: [[x, y, z, yaw], ...]
// setCount(n) shows the first n (they are listed bottom up).
export function crateStack(spots, { seed = 1 } = {}) {
  const [w, h, d] = CRATE, g = new THREE.Group();
  const n = spots.length;
  const body = new THREE.InstancedMesh(rbox(w, h, d, 0.01), mapped(crateWood()[seed % 3], 0.82), n);
  const bat = new THREE.InstancedMesh(new THREE.BoxGeometry(w + 0.012, h + 0.012, d * 0.86), matte('#8a6842', 0.85), n); // the battens: a slightly bigger box, cut away in the middle by the body
  const lab = [0, 1, 2].map((k) => new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 0.19), new THREE.MeshStandardMaterial({ map: labels()[k], roughness: 0.8 }), n));
  const r = rng(seed), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), e = new THREE.Euler(), col = new THREE.Color();
  const counts = [0, 0, 0];
  spots.forEach(([x, y, z, yaw = 0], i) => {
    q.setFromEuler(e.set(0, yaw, 0));
    body.setMatrixAt(i, m4.compose(p.set(x, y + h / 2, z), q, s));
    col.setHSL(0.09, 0.35 + r() * 0.15, 0.62 + r() * 0.14);
    body.setColorAt(i, col);
    bat.setMatrixAt(i, m4.compose(p.set(x, y + h / 2, z), q, s.set(1, 1, 1)));
    const k = i % 3, off = new THREE.Vector3(0.04, h * 0.52 - h / 2, d / 2 + 0.008).applyQuaternion(q);
    lab[k].setMatrixAt(counts[k]++, m4.compose(p.set(x + off.x, y + h / 2 + off.y, z + off.z), q, s));
  });
  for (const m of [body, bat, ...lab]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); }
  lab.forEach((m, k) => { m.castShadow = false; m.count = counts[k]; }); // (v2: unused label slots no longer sit at the origin)
  // the battens only show at the edges: shrink their middle out of sight by making the body cover it
  bat.scale.set(1, 1, 1);
  return {
    g, n,
    setCount(c) {
      c = Math.max(0, Math.min(n, Math.round(c)));
      body.count = bat.count = c;
      const per = [0, 0, 0];
      for (let i = 0; i < c; i++) per[i % 3]++;
      lab.forEach((m, k) => { m.count = per[k]; });
    },
  };
}
// spots for a neat pile: cols along x, rows along z, layers up; each crate a little askew
export function pileSpots([x0, y0, z0], cols, rows, layers, { seed = 1, gap = 0.04, yaw = 0, taper = 0 } = {}) {
  const r = rng(seed), out = [], [w, h, d] = CRATE;
  for (let l = 0; l < layers; l++) {
    const c = Math.max(1, cols - Math.floor(l * taper));
    for (let j = 0; j < rows; j++) for (let i = 0; i < c; i++) {
      const lx = (i - (c - 1) / 2) * (w + gap) + (r() - 0.5) * 0.04, lz = (j - (rows - 1) / 2) * (d + gap) + (r() - 0.5) * 0.03;
      out.push([x0 + lx * Math.cos(yaw) + lz * Math.sin(yaw), y0 + l * (h + 0.004), z0 - lx * Math.sin(yaw) + lz * Math.cos(yaw), yaw + (r() - 0.5) * 0.08]);
    }
  }
  return out;
}

// ---- Main Street ------------------------------------------------------------------------
function windowUnit(w, h, { frame = '#efe6d2', lit = false, sash = 3 } = {}) {
  const g = new THREE.Group(), fr = paint(frame, { roughness: 0.45 });
  g.add(M(new THREE.PlaneGeometry(w, h), lit ? glow('#ffd9a0', 1.4) : matte('#2a2630', 0.6), { at: [0, 0, -0.06], cast: false }));
  g.add(M(new THREE.PlaneGeometry(w, h), glass('#bcd6e2', 0.35), { at: [0, 0, -0.02], cast: false, receive: false }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.07, h + 0.1, 0.06, 0.01), fr, { at: [s * (w / 2 + 0.02), 0, 0] }));
    g.add(M(rbox(w + 0.12, 0.07, 0.06, 0.01), fr, { at: [0, s * (h / 2 + 0.02), 0] }));
  }
  for (let i = 1; i < sash; i++) g.add(M(rbox(0.03, h, 0.03, 0.006, 1), fr, { at: [-w / 2 + (w * i) / sash, 0, -0.01], cast: false }));
  g.add(M(rbox(w, 0.04, 0.035, 0.006, 1), fr, { at: [0, 0, -0.01], cast: false }));
  return g;
}
// A wooden false-front shop facing +z, its front at z = 0, with a porch roof over the boardwalk (z 0 to 2.3).
export function falseFront({ w = 6, h = 5.6, depth = 9, base = '#c9b58e', trim = '#efe6d2', sign = 'GENERAL STORE', signColor = '#2f4a3a', seed = 1, porch = true, door = '#5a3a2a', storeys = 1 } = {}) {
  const g = new THREE.Group();
  const side = mapped(sidingTex(base, seed, [w / 3, 2]), 0.85), sideD = mapped(sidingTex(base, seed + 1, [depth / 3, 1.5]), 0.85);
  const tr = paint(trim, { roughness: 0.5 }), roofH = h * 0.72;
  g.add(M(new THREE.BoxGeometry(w, roofH, depth), [sideD, sideD, matte('#6a5a50', 0.9), matte('#6a5a50', 0.9), side, side], { at: [0, roofH / 2, -depth / 2] }));
  // the false front stands up past the roof, with a cornice and corner boards
  g.add(M(new THREE.BoxGeometry(w, h - roofH + 0.02, 0.14), side, { at: [0, roofH + (h - roofH) / 2, -0.07] }));
  g.add(M(rbox(w + 0.3, 0.22, 0.32, 0.03), tr, { at: [0, h + 0.05, 0.02] }));
  for (const y of [h - 0.16]) g.add(M(rbox(w + 0.16, 0.1, 0.22, 0.02), tr, { at: [0, y, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.16, h, 0.18, 0.02), tr, { at: [s * (w / 2 - 0.02), h / 2, 0.01] }));
  for (let i = 0; i < Math.floor(w / 0.5); i++) g.add(M(rbox(0.08, 0.16, 0.14, 0.01), tr, { at: [-w / 2 + 0.35 + i * 0.5, h - 0.26, 0.05], cast: false })); // dentils
  // sign board
  const sb = M(rbox(w * 0.78, 0.8, 0.08, 0.02), new THREE.MeshStandardMaterial({ map: signTex([sign], { w: 1024, h: 160, bg: signColor, fg: '#f4ecd8', border: '#f4ecd8', pad: 0.18 }), roughness: 0.5 }), { at: [0, roofH + (h - roofH) * 0.45, 0.04] });
  g.add(sb);
  // door and shop windows
  const dw = 1.1, dh = 2.25;
  g.add(M(rbox(dw, dh, 0.08, 0.02), paint(door, { roughness: 0.4 }), { at: [0, dh / 2, 0.02] }));
  g.add(M(new THREE.PlaneGeometry(dw * 0.6, dh * 0.35), glass('#bcd6e2', 0.4), { at: [0, dh * 0.7, 0.065], cast: false }));
  g.add(M(new THREE.SphereGeometry(0.04, 10, 8), brass(0.2), { at: [dw * 0.36, dh * 0.47, 0.08], cast: false }));
  g.add(M(rbox(dw + 0.24, 0.12, 0.12, 0.02), tr, { at: [0, dh + 0.06, 0.04] }));
  for (const s of [-1, 1]) {
    const win = windowUnit(w * 0.26, 1.7, { frame: trim, sash: 2 });
    win.position.set(s * w * 0.3, 1.55, 0.03);
    g.add(win);
    g.add(M(rbox(w * 0.3, 0.08, 0.2, 0.02), tr, { at: [s * w * 0.3, 0.66, 0.08] }));
    g.add(M(rbox(w * 0.3, 0.6, 0.06, 0.02), paint(door, { roughness: 0.45 }), { at: [s * w * 0.3, 0.34, 0.03] }));
  }
  if (storeys > 1) for (const x of [-w * 0.28, 0, w * 0.28]) { const win = windowUnit(0.8, 1.2, { frame: trim, sash: 2 }); win.position.set(x, 3.4, 0.03); g.add(win); }
  if (porch) {
    const pr = paint(trim, { roughness: 0.5 }), wood = mapped(plankTex('#9a7a56', seed + 3, 8), 0.85);
    g.add(M(rbox(w + 0.1, 0.08, 2.4, 0.02), wood, { at: [0, 2.95, 1.2], rot: [0.08, 0, 0] }));
    g.add(M(rbox(w + 0.14, 0.14, 0.1, 0.02), pr, { at: [0, 2.82, 2.36] }));
    for (const x of [-w / 2 + 0.12, 0, w / 2 - 0.12]) g.add(M(rbox(0.13, 2.82, 0.13, 0.02), pr, { at: [x, 1.41, 2.3] }));
  }
  return g;
}
// The boardwalk in front of a row of shops: planks along x from x0 to x1, z from z0 (the fronts) to z1, raised 0.25.
export function boardwalk(x0, x1, z0, z1, seed = 1) {
  const g = new THREE.Group(), L = x1 - x0, D = z1 - z0;
  const t = plankTex('#a8865a', seed, 10, [L / 2.5, 1]);
  t.rotation = Math.PI / 2;
  g.add(M(rbox(L, 0.25, D, 0.02), [matte('#7a5a3c', 0.9), matte('#7a5a3c', 0.9), mapped(plankTex('#a8865a', seed, 10, [1, L / 2.4]), 0.85), matte('#7a5a3c', 0.9), matte('#7a5a3c', 0.9), matte('#7a5a3c', 0.9)], { at: [(x0 + x1) / 2, 0.125, (z0 + z1) / 2] }));
  return g;
}
// hitching rail, water trough, barrel, hand cart
export function hitchRail(L = 3) {
  const w = matte('#7a5a3c', 0.85);
  const g = G(M(cyl(0.05, L, 8), w, { at: [0, 0.95, 0], rot: [0, 0, Math.PI / 2] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.12, 1.0, 0.12, 0.02), w, { at: [s * (L / 2 - 0.1), 0.5, 0] }));
  return g;
}
export function trough() {
  const g = G(M(rbox(1.8, 0.5, 0.6, 0.03), matte('#6a5038', 0.85), { at: [0, 0.4, 0] }));
  g.add(M(new THREE.PlaneGeometry(1.7, 0.5), paint('#5f8aa0', { roughness: 0.08 }), { at: [0, 0.62, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(0.1, 0.2, 0.7, 0.02), iron(), { at: [s * 0.7, 0.1, 0] }));
  return g;
}
export function barrel({ r = 0.3, h = 0.85, color = '#9a6a3a' } = {}) {
  const g = G(M(lathe([[0, 0], [r * 0.88, 0], [r, h * 0.5], [r * 0.88, h], [0, h]], 20), matte(color, 0.75)));
  for (const y of [0.12, 0.5, 0.88]) g.add(M(new THREE.TorusGeometry(r * (y === 0.5 ? 1.005 : 0.93), 0.014, 6, 24), iron(), { at: [0, h * y, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
export function handTruck() {
  const g = new THREE.Group(), fr = iron();
  for (const s of [-1, 1]) g.add(M(cyl(0.02, 1.3, 8), fr, { at: [s * 0.2, 0.7, -0.05], rot: [0.12, 0, 0] }));
  for (let i = 0; i < 3; i++) g.add(M(cyl(0.015, 0.42, 6), fr, { at: [0, 0.35 + i * 0.4, -0.04 - i * 0.05], rot: [0, 0, Math.PI / 2] }));
  g.add(M(rbox(0.5, 0.03, 0.3, 0.01), steel(0.4), { at: [0, 0.04, 0.12] }));
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.11, 0.035, 8, 16), matte('#1c1b20', 0.8), { at: [s * 0.28, 0.12, -0.06], rot: [0, Math.PI / 2, 0] }));
  return g;
}
// cottonwood for the street and the valley: a pale trunk and a wide round crown
export function cottonwood(hgt = 9, seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  g.add(M(cyl(0.3, hgt * 0.5, 8, 0.18), matte('#8a7a6a', 0.95), { at: [0, hgt * 0.25, 0] }));
  const greens = ['#7f9a4e', '#93a85a', '#6f8a44', '#a2b062'];
  for (let i = 0; i < 9; i++) {
    const s = hgt * (0.15 + r() * 0.09);
    g.add(M(new THREE.IcosahedronGeometry(s, 1), new THREE.MeshStandardMaterial({ color: greens[i % 4], roughness: 1, flatShading: true }), { at: [(r() - 0.5) * hgt * 0.55, hgt * (0.55 + r() * 0.3), (r() - 0.5) * hgt * 0.45] }));
  }
  return g;
}
// low sage and rabbitbrush bushes as one instanced mesh
export function sageBrush(area, n, seed = 1, keep = null, size = 1) {
  const r = rng(seed), [x0, z0, x1, z1] = area, geo = new THREE.IcosahedronGeometry(0.35, 0);
  const mat = new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true });
  const im = new THREE.InstancedMesh(geo, mat, n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
  let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
    const y = keep ? keep(x, z) : 0;
    if (y === false || y === null) continue;
    const sc = (0.5 + r() * 0.9) * size;
    im.setMatrixAt(k, m4.compose(p.set(x, (y || 0) + sc * 0.12, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6), s.set(sc * 1.2, sc * 0.7, sc)));
    im.setColorAt(k, c.set(SAGE[k % 4]));
    k++;
  }
  im.count = k;
  im.castShadow = im.receiveShadow = true;
  return im;
}

// ---- the Bank of Vernal ----------------------------------------------------------------
// A two-storey bank, front facing +z at z = 0, x from -W/2 to W/2. The structure is local common brick; the front
// gets the glossy pressed-brick veneer, which goes up as setProgress(k) runs from 0 to 1. Stone sills, lintels, the
// band, the sign panel and the cornice drop into place as the courses below them are finished.
export const BANK = { W: 6.6, H: 8.0, D: 12 };
export function bankBuilding({ seed = 5 } = {}) {
  const { W, H, D } = BANK, g = new THREE.Group();
  // openings (x0, x1, y0, y1)
  const door = [-0.75, 0.75, 0, 2.75];
  const lower = [[-2.8, -1.45, 0.85, 3.0], [1.45, 2.8, 0.85, 3.0]];
  const upper = [-2.1, 0, 2.1].map((x) => [x - 0.45, x + 0.45, 4.3, 6.05]);
  const holes = [door, ...lower, ...upper];
  const BAND = [3.42, 3.7], PANEL = [6.4, 7.08], CORN = [7.12, 7.5];
  // structure: the front wall as a shape with the openings cut out, side walls and a flat roof
  const sh = new THREE.Shape();
  sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, H); sh.lineTo(-W / 2, H); sh.closePath();
  for (const [x0, x1, y0, y1] of holes) { const p = new THREE.Path(); p.moveTo(x0, Math.max(y0, 0.001)); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, Math.max(y0, 0.001)); p.closePath(); sh.holes.push(p); }
  const fg = new THREE.ShapeGeometry(sh);
  { const uv = fg.attributes.uv, pos = fg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 2.4, pos.getY(i) / 2.4); }
  const cb = commonBrickTex(seed, [1, 1]);
  g.add(M(fg, mapped(cb, 0.9), { at: [0, 0, -0.001] }));
  const cbS = commonBrickTex(seed + 1, [D / 2.4, H / 2.4]);
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.3, H, D), mapped(cbS, 0.9), { at: [s * (W / 2 - 0.15), H / 2, -D / 2] }));
  g.add(M(new THREE.BoxGeometry(W, 0.3, D), matte('#5a4a44', 0.9), { at: [0, H - 0.4, -D / 2] }));
  // reveals and dark rooms behind the openings
  for (const [x0, x1, y0, y1] of holes) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0;
    for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.02, h, 0.5), matte('#9a7a62', 0.9), { at: [cx + s * w / 2, cy, -0.25], cast: false }));
    g.add(M(new THREE.BoxGeometry(w, 0.02, 0.5), matte('#9a7a62', 0.9), { at: [cx, y1, -0.25], cast: false }));
    g.add(M(new THREE.PlaneGeometry(w, h), matte('#241e26', 0.9), { at: [cx, cy, -0.5], cast: false }));
  }
  // window frames (set first: the masons build round them)
  for (const [x0, x1, y0, y1] of [...lower, ...upper]) {
    const win = windowUnit(x1 - x0 - 0.12, y1 - y0 - 0.12, { frame: '#2f4a3a', sash: 2 });
    win.position.set((x0 + x1) / 2, (y0 + y1) / 2, -0.12);
    g.add(win);
  }
  // the door: double leaves with glass, a transom, brass push plates
  const dl = paint('#3a2a24', { roughness: 0.35 });
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.72, 2.2, 0.07, 0.02), dl, { at: [s * 0.37, 1.1, -0.2] }));
    g.add(M(new THREE.PlaneGeometry(0.46, 1.0), glass('#bcd6e2', 0.4), { at: [s * 0.37, 1.45, -0.16], cast: false }));
    g.add(M(rbox(0.06, 0.3, 0.02, 0.008), brass(0.2), { at: [s * 0.1, 1.05, -0.155], cast: false }));
  }
  const tw = windowUnit(1.36, 0.42, { frame: '#2f4a3a', sash: 3 });
  tw.position.set(0, 2.5, -0.15);
  g.add(tw);
  // front steps
  for (let i = 0; i < 2; i++) g.add(M(rbox(2.2 - i * 0.3, 0.14, 0.9 - i * 0.3, 0.02), matte(STONE, 0.7), { at: [0, 0.07 + i * 0.14, 0.45 - i * 0.15] }));

  // the veneer
  const v = veneer({ w: W, h: H, holes: holes.map(([a, b, c, d]) => [a - 0.08, b + 0.08, c, d + 0.05]), skip: [BAND, PANEL, CORN], seed });
  g.add(v.mesh);
  // stone parts, each with the height the bricks must reach before it drops on
  const stone = paint(STONE, { roughness: 0.55, clearcoat: 0.3 });
  const parts = [];
  const part = (mesh, y) => { g.add(mesh); parts.push({ mesh, y, home: mesh.position.y }); };
  for (const [x0, x1, y0, y1] of [...lower, ...upper]) {
    const w = x1 - x0;
    part(M(rbox(w + 0.36, 0.12, 0.26, 0.02), stone, { at: [(x0 + x1) / 2, y0 - 0.06, 0.1] }), y0);
    part(M(rbox(w + 0.4, 0.24, 0.2, 0.02), stone, { at: [(x0 + x1) / 2, y1 + 0.17, 0.1] }), y1 + 0.3);
    part(M(rbox(0.2, 0.3, 0.22, 0.02), stone, { at: [(x0 + x1) / 2, y1 + 0.2, 0.13] }), y1 + 0.3); // keystone
  }
  part(M(rbox(1.9, 0.3, 0.24, 0.02), stone, { at: [0, 2.9, 0.1] }), 3.0);
  part(M(rbox(W + 0.2, BAND[1] - BAND[0], 0.24, 0.03), stone, { at: [0, (BAND[0] + BAND[1]) / 2, 0.1] }), BAND[0]);
  const signMat = new THREE.MeshStandardMaterial({ map: signTex(['BANK OF VERNAL'], { w: 1024, h: 140, bg: STONE, fg: '#3a2a24', border: null, pad: 0.16 }), roughness: 0.55 });
  part(M(rbox(W - 0.5, PANEL[1] - PANEL[0], 0.2, 0.02), [stone, stone, stone, stone, signMat, stone], { at: [0, (PANEL[0] + PANEL[1]) / 2, 0.09] }), PANEL[0]);
  part(M(rbox(W + 0.5, CORN[1] - CORN[0], 0.5, 0.04), stone, { at: [0, (CORN[0] + CORN[1]) / 2, 0.2] }), CORN[0]);
  for (let i = 0; i < 14; i++) part(M(rbox(0.12, 0.16, 0.3, 0.01), stone, { at: [-W / 2 + 0.25 + i * (W - 0.5) / 13, CORN[0] - 0.06, 0.16] }), CORN[0]);
  part(M(rbox(W + 0.2, 0.1, 0.3, 0.02), stone, { at: [0, H + 0.05, 0.1] }), H - 0.15); // parapet coping
  // the date stone in the parapet
  const dateMat = new THREE.MeshStandardMaterial({ map: signTex(['1916'], { w: 256, h: 128, bg: STONE, fg: '#3a2a24', border: '#3a2a24', pad: 0.18 }), roughness: 0.55 });
  part(M(rbox(0.8, 0.4, 0.16, 0.02), [stone, stone, stone, stone, dateMat, stone], { at: [0, 7.75, 0.08] }), 7.72);
  // corner piers of pressed brick go up with the veneer; brass name plate by the door
  g.add(M(rbox(0.5, 0.3, 0.02, 0.01), brass(0.2), { at: [1.2, 1.5, 0.15], cast: false }));

  // progress: 0..1 of the veneer; stone parts drop on in 0.2 s once the top passes them (pure function of k and its time)
  let lastK = -1;
  function setProgress(k, dropK = null) {
    v.setProgress(k);
    if (k === lastK) return;
    lastK = k;
    const top = v.count() ? v.topAt(k) : 0;
    for (const p of parts) {
      const d = top - p.y; // how far past it the courses are (m)
      const s = clamp01(d / 0.25);
      p.mesh.visible = d > 0;
      p.mesh.position.y = p.home + 0.4 * (1 - s) * (1 - s);
    }
  }
  return { g, veneer: v, setProgress, holes, parts };
}
// Timber scaffold in front of the bank: poles, ledgers, plank decks at the given heights, a ladder.
export function scaffold({ W = BANK.W + 1.2, decks = [2.1, 4.3, 6.4], z = 1.0, seed = 3 } = {}) {
  const g = new THREE.Group(), pole = matte('#8a6a48', 0.9), plank = mapped(plankTex('#b08a5a', seed, 4), 0.85);
  const xs = [-W / 2, -W / 6, W / 6, W / 2];
  for (const x of xs) for (const zz of [z - 0.45, z + 0.45]) g.add(M(cyl(0.06, 8.6, 8), pole, { at: [x, 4.3, zz] }));
  for (const y of decks) {
    for (const zz of [z - 0.45, z + 0.45]) g.add(M(cyl(0.05, W + 0.4, 8), pole, { at: [0, y - 0.06, zz], rot: [0, 0, Math.PI / 2] }));
    for (const dz of [-0.45, -0.15, 0.15, 0.45]) g.add(M(rbox(W + 0.2, 0.06, 0.31, 0.01), plank, { at: [0, y, z + dz] }));
    g.add(M(cyl(0.03, W, 6), pole, { at: [0, y + 0.62, z + 0.45], rot: [0, 0, Math.PI / 2] })); // guard rail, below the masons' faces
  }
  // ladder up the right end
  const L = new THREE.Group();
  for (const s of [-1, 1]) L.add(M(rbox(0.05, 6.8, 0.04, 0.01), pole, { at: [s * 0.22, 3.4, 0] }));
  for (let i = 0; i < 22; i++) L.add(M(cyl(0.016, 0.44, 6), pole, { at: [0, 0.3 + i * 0.3, 0], rot: [0, 0, Math.PI / 2] }));
  L.position.set(W / 2 + 0.5, 0, z + 0.2);
  L.rotation.x = -0.1;
  g.add(L);
  return g;
}
// mason's things: trowel (held), mortar tub, hod
export function trowel() {
  const g = G(ink(M(cyl(0.014, 0.12, 8), matte('#8a5a34', 0.7), { at: [0, 0.06, 0] }), 0.008));
  g.add(ink(M(new THREE.ConeGeometry(0.06, 0.16, 3), steel(0.25), { at: [0, 0.17, 0.02], rot: [0, 0, 0], scale: [1, 1, 0.12] }), 0.006));
  return g;
}
export function mortarTub() {
  const g = G(M(lathe([[0, 0], [0.28, 0], [0.34, 0.26], [0.3, 0.26], [0, 0.03]], 20), iron()));
  g.add(M(new THREE.CircleGeometry(0.31, 20), matte('#bdb3a2', 0.95), { at: [0, 0.2, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  return g;
}

// ---- the mail truck ---------------------------------------------------------------------
// A 1916 chain-drive motor truck with its nose along +x and its wheels on y = 0, the axles at x = +-1.6. Open cab
// with a canopy, brass radiator and lamps, spoked artillery wheels on solid tyres, stake sides lettered U.S. MAIL,
// and a drive chain on each side from the jackshaft sprocket to a big sprocket on the rear wheel.
//   userData.roll(dist)        turns the wheels (pure function of the distance; negative rolls back)
//   userData.snap(on)          the chains break: one end drops loose
//   userData.lever             the hand-brake lever group (rotation.z pulls it back)
//   userData.seat              [x, y, z] of the driver's floor spot (right-hand drive, +z side), facing +x
//   userData.wheel             [x, y, z] of the steering wheel's centre
//   userData.load              [{ g, local }] the crates on the bed
export const TRUCK = { L: 5.4, WB: 3.2, RF: 0.42, RR: 0.48, TRACK: 0.86, BED: 1.08 };
function spokeWheel(R, w = 0.14) {
  const g = new THREE.Group(), wood = matte('#c49a62', 0.6);
  g.add(M(new THREE.TorusGeometry(R - 0.05, 0.06, 10, 32), matte('#1d1c22', 0.85)));
  g.add(M(new THREE.TorusGeometry(R - 0.12, 0.03, 8, 28), wood, { scale: [1, 1, 3] }));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    g.add(M(rbox(0.045, R - 0.14, 0.04, 0.01, 1), wood, { at: [Math.cos(a) * (R - 0.12) / 2, Math.sin(a) * (R - 0.12) / 2, 0], rot: [0, 0, a - Math.PI / 2] }));
  }
  g.add(M(cyl(0.11, w, 16), paint('#2f5d50'), { rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.07, w + 0.06, 14), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.add(M(cyl(0.012, w + 0.03, 6), iron(), { at: [Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0], rot: [Math.PI / 2, 0, 0], cast: false })); }
  return g;
}
function sprocket(r, teeth) {
  const g = G(M(cyl(r, 0.035, 24), iron(0.35), { rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < teeth; i++) { const a = (i / teeth) * TAU; g.add(M(rbox(0.035, 0.04, 0.03, 0.006, 1), iron(0.35), { at: [Math.cos(a) * r, Math.sin(a) * r, 0], rot: [0, 0, a] })); }
  g.add(M(cyl(r * 0.4, 0.05, 12), steel(0.3), { rot: [Math.PI / 2, 0, 0] }));
  return g;
}
// links along a closed loop round two sprockets (a at the front, b at the back), or along a given polyline
function chainLinks(pts) {
  const n = pts.length, im = new THREE.InstancedMesh(rbox(0.06, 0.03, 0.045, 0.008, 1), steel(0.35), n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.atan2(b[1] - a[1], b[0] - a[0]));
    im.setMatrixAt(i, m4.compose(p.set(a[0], a[1], 0), q, s));
  }
  im.castShadow = true;
  return im;
}
function loopPts(a, ra, b, rb, step = 0.045) {
  // a and b are [x, y] centres; the chain runs over the top and under the bottom (a simple belt round two circles)
  const out = [], d = Math.hypot(b[0] - a[0], b[1] - a[1]), base = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const phi = Math.acos((ra - rb) / d);
  const arc = (c, r, a0, a1) => { const len = Math.abs(a1 - a0) * r, n = Math.max(2, Math.round(len / step)); for (let i = 0; i < n; i++) { const t = a0 + ((a1 - a0) * i) / n; out.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]); } };
  const line = (p, q) => { const len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(len / step)); for (let i = 0; i < n; i++) out.push([p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n]); };
  const pA1 = [a[0] + Math.cos(base + phi) * ra, a[1] + Math.sin(base + phi) * ra], pB1 = [b[0] + Math.cos(base + phi) * rb, b[1] + Math.sin(base + phi) * rb];
  const pB2 = [b[0] + Math.cos(base - phi) * rb, b[1] + Math.sin(base - phi) * rb], pA2 = [a[0] + Math.cos(base - phi) * ra, a[1] + Math.sin(base - phi) * ra];
  line(pA1, pB1); arc(b, rb, base + phi, base - phi + (base - phi < base + phi ? 0 : 0)); line(pB2, pA2); arc(a, ra, base - phi, base + phi - TAU);
  return out;
}
export function makeMailTruck({ color = '#2f5d50', seed = 7, load = true } = {}) {
  const { WB, RF, RR, TRACK, BED } = TRUCK, g = new THREE.Group();
  const body = paint(color), dark = paint('#1d1c22', { roughness: 0.35 }), frameM = iron(0.45), wood = mapped(plankTex('#b08a5a', seed, 6), 0.8);
  const fx = WB / 2, rx = -WB / 2;
  // chassis rails and cross members
  for (const s of [-1, 1]) g.add(M(rbox(5.0, 0.14, 0.08, 0.02), frameM, { at: [-0.1, 0.66, s * 0.45] }));
  for (const x of [-2.4, -1.6, -0.7, 0.4, 1.6, 2.4]) g.add(M(rbox(0.08, 0.1, 0.9, 0.01), frameM, { at: [x, 0.66, 0] }));
  // axles and springs
  for (const [x, r] of [[fx, RF], [rx, RR]]) {
    g.add(M(cyl(0.05, TRACK * 2, 10), frameM, { at: [x, r, 0], rot: [Math.PI / 2, 0, 0] }));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(M(rbox(0.9 - i * 0.16, 0.025, 0.07, 0.008, 1), steel(0.35), { at: [x, r + 0.08 + i * 0.028, s * 0.45] }));
  }
  // wheels
  const wheels = [];
  for (const [x, r] of [[fx, RF], [rx, RR]]) for (const s of [-1, 1]) {
    const w = spokeWheel(r);
    w.position.set(x, r, s * TRACK);
    g.add(w);
    wheels.push({ w, r });
  }
  // hood, louvres, radiator, cap, lamps, crank
  g.add(M(rbox(1.25, 0.62, 0.92, 0.12, 4), body, { at: [1.95, 1.0, 0] }));
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) g.add(M(rbox(0.06, 0.26, 0.012, 0.005, 1), dark, { at: [1.55 + i * 0.15, 1.02, s * 0.465], cast: false }));
  g.add(M(rbox(0.12, 0.86, 0.98, 0.04), brass(0.18), { at: [2.62, 1.03, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.76, 0.7), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#2a2628'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a5a4a'; c.lineWidth = 2; for (let i = 0; i < w; i += 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }), roughness: 0.6, metalness: 0.4 }), { at: [2.685, 1.0, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(M(cyl(0.05, 0.1, 12), brass(0.15), { at: [2.6, 1.52, 0] }));
  for (const s of [-1, 1]) {
    const lamp = G(M(lathe([[0, 0], [0.13, 0.02], [0.14, 0.2], [0.11, 0.24], [0, 0.24]], 18), brass(0.16)), M(new THREE.CircleGeometry(0.12, 18), paint('#f4f0de', { roughness: 0.06 }), { at: [0, 0.245, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
    lamp.rotation.z = -Math.PI / 2;
    lamp.position.set(2.55, 1.3, s * 0.62);
    g.add(lamp, M(cyl(0.02, 0.3, 6), frameM, { at: [2.55, 1.12, s * 0.58] }));
  }
  g.add(M(pipe([[2.68, 0.7, 0], [2.85, 0.7, 0], [2.85, 0.55, 0.08]], 0.018, 6, 12), steel(0.3)));
  // fenders and running boards
  for (const s of [-1, 1]) {
    const fend = M(new THREE.CylinderGeometry(RF + 0.1, RF + 0.1, 0.24, 20, 1, true, -Math.PI * 0.55, Math.PI * 1.0), dark, { at: [fx, RF, s * TRACK], rot: [Math.PI / 2, 0, 0] });
    g.add(fend);
    const fend2 = M(new THREE.CylinderGeometry(RR + 0.08, RR + 0.08, 0.24, 20, 1, true, -Math.PI * 0.5, Math.PI * 1.0), dark, { at: [rx, RR, s * TRACK], rot: [Math.PI / 2, 0, 0] });
    g.add(fend2);
    g.add(M(rbox(1.6, 0.04, 0.3, 0.01), dark, { at: [0.55, 0.6, s * (TRACK - 0.02)] }));
  }
  // cab: firewall, dash, seat, steering column and wheel, canopy on posts
  g.add(M(rbox(0.06, 0.9, 1.44, 0.02), wood, { at: [1.3, 1.35, 0] }));
  g.add(M(rbox(0.9, 0.08, 1.5, 0.02), wood, { at: [0.85, 0.95, 0] })); // cab floor
  const leather = matte('#6a2a24', 0.55);
  g.add(M(rbox(0.5, 0.18, 1.4, 0.06), leather, { at: [0.55, 1.35, 0] }));
  g.add(M(rbox(0.12, 0.6, 1.4, 0.05), leather, { at: [0.28, 1.68, 0], rot: [0, 0, 0.12] }));
  g.add(M(rbox(0.4, 0.3, 1.42, 0.02), wood, { at: [0.5, 1.12, 0] })); // (v2: set back under the cushion, so a seated driver's shins clear it)
  const wheelC = [1.02, 1.75, 0.38];
  g.add(M(pipe([[1.3, 1.3, 0.38], wheelC], 0.022, 6, 4), frameM));
  g.add(M(new THREE.TorusGeometry(0.2, 0.022, 8, 24), matte('#2a2024', 0.5), { at: wheelC, rot: [0, Math.PI / 2, 0.5], cast: true }));
  const canopy = paint('#2a2a30', { roughness: 0.5 });
  g.add(M(rbox(1.25, 0.06, 1.62, 0.02), canopy, { at: [0.72, 2.55, 0] }));
  for (const x of [0.15, 1.28]) for (const s of [-1, 1]) g.add(M(cyl(0.025, 1.2, 8), frameM, { at: [x, 1.95, s * 0.76] }));
  g.add(M(new THREE.PlaneGeometry(0.02, 0.02), matte('#000'), { at: [0, 0, 0] }));
  // brass bulb horn on the right post
  g.add(M(new THREE.ConeGeometry(0.07, 0.28, 14, 1, true), brass(0.15), { at: [1.42, 2.0, 0.78], rot: [0, 0, -Math.PI / 2] }));
  g.add(M(new THREE.SphereGeometry(0.06, 12, 8), matte('#2a2024', 0.6), { at: [1.18, 2.0, 0.78] }));
  // hand-brake lever outside the cab on the right
  const lever = new THREE.Group();
  lever.position.set(0.72, 0.95, 0.86);
  lever.add(M(cyl(0.02, 0.85, 8), frameM, { at: [0, 0.42, 0] }), M(new THREE.SphereGeometry(0.045, 10, 8), brass(0.2), { at: [0, 0.86, 0] }));
  lever.add(M(rbox(0.22, 0.06, 0.04, 0.01), frameM, { at: [0.05, 0.02, 0] }));
  g.add(lever);
  // the bed: deck, stake sides lettered U.S. MAIL, tailgate
  g.add(M(rbox(2.9, 0.08, 1.9, 0.02), wood, { at: [-1.2, BED - 0.04, 0] }));
  const mailSign = new THREE.MeshStandardMaterial({ map: signTex(['U.S. MAIL'], { w: 1024, h: 160, bg: '#3a5f8a', fg: '#f4ecd8', border: '#f4ecd8', pad: 0.16 }), roughness: 0.5 });
  for (const s of [-1, 1]) {
    g.add(M(rbox(2.9, 0.42, 0.06, 0.02), [wood, wood, wood, wood, s > 0 ? mailSign : wood, s < 0 ? mailSign : wood], { at: [-1.2, BED + 0.26, s * 0.96] }));
    for (const x of [-2.6, -1.9, -1.2, -0.5, 0.18]) g.add(M(rbox(0.07, 0.62, 0.08, 0.01), frameM, { at: [x, BED + 0.24, s * 1.0] }));
  }
  g.add(M(rbox(0.06, 0.42, 1.9, 0.02), wood, { at: [-2.64, BED + 0.26, 0] }));
  g.add(M(rbox(0.06, 0.5, 1.9, 0.02), wood, { at: [0.23, BED + 0.3, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.1, 0.16, 0.06, 0.01), glow('#ff4a2a', 1.6), { at: [-2.7, 0.95, s * 0.8], cast: false }));
  // chain drive, both sides: jackshaft sprocket (front), big sprocket on the rear wheel
  const JA = [-0.55, 0.62], JR = 0.1, RS = [rx, RR], RRS = 0.26;
  const intact = [], broken = [];
  for (const s of [-1, 1]) {
    const z = s * (TRACK - 0.1);
    const sa = sprocket(JR, 10); sa.position.set(JA[0], JA[1], z); g.add(sa);
    const sb = sprocket(RRS, 22); sb.position.set(RS[0], RS[1], z); g.add(sb);
    const loop = chainLinks(loopPts(JA, JR, RS, RRS));
    loop.position.z = z;
    g.add(loop);
    intact.push(loop);
    // broken: wrapped round the rear sprocket and hanging loose behind, the end in the dirt
    const pts = [];
    for (let i = 0; i < 26; i++) { const a = Math.PI * 0.35 + (i / 26) * Math.PI * 1.25; pts.push([RS[0] + Math.cos(a) * RRS, RS[1] + Math.sin(a) * RRS]); }
    for (let i = 1; i <= 14; i++) pts.push([RS[0] + RRS * Math.cos(Math.PI * 1.6) + i * 0.045, RS[1] + RRS * Math.sin(Math.PI * 1.6) - i * 0.012 - Math.sin(i / 14 * 2.4) * 0.05]);
    const br = chainLinks(pts);
    br.position.z = z;
    br.visible = false;
    g.add(br);
    broken.push(br);
  }
  // load: crates on the bed, three across, four along, two high
  const crates = [];
  if (load) {
    for (let l = 0; l < 2; l++) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const c = mailCrate({ seed: i + j * 3 + l * 5 + seed });
      const local = new THREE.Vector3(-2.35 + i * 0.66, BED + l * 0.355, -0.6 + j * 0.6);
      c.position.copy(local);
      c.rotation.y = Math.PI / 2 * ((i + j) % 2) * 0 + (((i * 7 + j * 3 + l) % 5) - 2) * 0.03;
      g.add(c);
      crates.push({ g: c, local, l, i, j });
    }
  }
  g.userData = {
    wheels, lever, load: crates, seat: [0.62, 0.99, 0.36], wheel: wheelC, sprocket: [RS[0], RS[1], TRACK - 0.1], jack: [JA[0], JA[1], TRACK - 0.1], chainMid: [(JA[0] + RS[0]) / 2, (JA[1] + RS[1]) / 2 + 0.1, TRACK - 0.1],
    roll(dist) { for (const { w, r } of wheels) w.rotation.z = -dist / r; for (const l of [...intact, ...broken]) { /* the chain moves with the wheels: a slide of the links is not visible at this size */ } },
    snap(on) { intact.forEach((m) => { m.visible = !on; }); broken.forEach((m) => { m.visible = on; }); },
  };
  return g;
}

// ---- small things ---------------------------------------------------------------------
export function flagPole(h = 6) {
  const g = G(M(cyl(0.05, h, 10, 0.035), paint('#efe6d2', { roughness: 0.4 }), { at: [0, h / 2, 0] }));
  g.add(M(new THREE.SphereGeometry(0.08, 12, 8), brass(0.15), { at: [0, h + 0.05, 0] }));
  const flag = canvasTex(256, 160, (c, w, h2) => {
    for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4efe2' : '#b8282e'; c.fillRect(0, (i * h2) / 13, w, h2 / 13 + 1); }
    c.fillStyle = '#2c3a6a'; c.fillRect(0, 0, w * 0.42, (h2 * 7) / 13);
    c.fillStyle = '#f4efe2'; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) c.fillRect(8 + i * 17, 8 + j * 20, 4, 4);
  });
  const geo = new THREE.PlaneGeometry(1.5, 0.95, 12, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 0.75) * 3.2) * 0.07 * (p.getX(i) + 0.75));
  geo.computeVertexNormals();
  g.add(M(geo, new THREE.MeshStandardMaterial({ map: flag, roughness: 0.7, side: THREE.DoubleSide }), { at: [0.78, h - 0.55, 0] }));
  return g;
}
// red, white and blue bunting along a front
export function bunting(w, y, z, n = 5) {
  const g = new THREE.Group(), cols = ['#b8282e', '#f4efe2', '#2c3a6a'];
  for (let i = 0; i < n; i++) {
    const shape = new THREE.Shape();
    const x0 = -w / 2 + (w * i) / n, x1 = x0 + w / n, sag = 0.35;
    shape.moveTo(x0, 0);
    shape.quadraticCurveTo((x0 + x1) / 2, -sag * 2, x1, 0);
    shape.lineTo(x0, 0);
    for (let k = 0; k < 3; k++) {
      const s2 = new THREE.Shape();
      const a = x0 + ((x1 - x0) * k) / 3, b = a + (x1 - x0) / 3;
      const ya = -sag * 4 * ((a - x0) / (x1 - x0)) * (1 - (a - x0) / (x1 - x0)), yb = -sag * 4 * ((b - x0) / (x1 - x0)) * (1 - (b - x0) / (x1 - x0));
      s2.moveTo(a, ya); s2.lineTo(b, yb); s2.lineTo(b, yb - 0.28); s2.quadraticCurveTo((a + b) / 2, (ya + yb) / 2 - 0.5, a, ya - 0.28); s2.closePath();
      g.add(M(new THREE.ShapeGeometry(s2), matte(cols[k], 0.8, { side: THREE.DoubleSide }), { at: [0, y, z] }));
    }
  }
  return g;
}
export function signPost(lines, { w = 1.6, h = 0.5, post = 2.0, color = '#efe6d0', fg = '#2a2430', arrow = 0 } = {}) {
  const g = new THREE.Group(), wood = matte('#7a5a3c', 0.85);
  g.add(M(rbox(0.12, post + h, 0.12, 0.02), wood, { at: [0, (post + h) / 2, 0] }));
  const tex = signTex(lines, { w: 512, h: Math.round((512 * h) / w), bg: color, fg, border: fg, pad: 0.16 });
  const board = M(rbox(w, h, 0.06, 0.02), [wood, wood, wood, wood, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), wood], { at: [arrow * w * 0.4, post + h / 2 - 0.1, 0.08] });
  g.add(board);
  return g;
}

// ---- interiors ----------------------------------------------------------------------------
// An open-fronted room: plank floor, papered back and side walls over a panelled dado, skirting and a picture rail.
// Floor y = 0, back wall at z = ZB, side walls at x = X0 and X1, open toward +z where the camera stands.
export function room({ X0 = -3.2, X1 = 3.2, ZB = -2.6, ZF = 6, H = 3.4, paper = '#56684e', stripe = '#617556', dado = '#5a3626', floor = '#8a6a44', seed = 1 } = {}) {
  const g = new THREE.Group(), W = X1 - X0, D = ZF - ZB;
  const fl = plankTex(floor, seed, 9, [W / 1.6, D / 2.2]);
  g.add(M(new THREE.PlaneGeometry(W + 0.6, D), mapped(fl, 0.55, { metalness: 0 }), { rot: [-Math.PI / 2, 0, 0], at: [(X0 + X1) / 2, 0, (ZB + ZF) / 2], cast: false }));
  const pap = (rep) => canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = paper; c.fillRect(0, 0, w, h);
    c.fillStyle = stripe; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 12, h);
    c.fillStyle = 'rgba(240,220,170,0.18)'; for (let y = 16; y < h; y += 64) for (let x = 22; x < w; x += 64) { c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
  }, { repeat: rep });
  const wallM = (len) => mapped(pap([len / 1.2, H / 1.2]), 0.9);
  g.add(M(new THREE.PlaneGeometry(W, H), wallM(W), { at: [(X0 + X1) / 2, H / 2, ZB], cast: false }));
  for (const [x, s] of [[X0, 1], [X1, -1]]) g.add(M(new THREE.PlaneGeometry(D, H), wallM(D), { at: [x, H / 2, (ZB + ZF) / 2], rot: [0, (s * Math.PI) / 2, 0], cast: false }));
  const dad = mapped(plankTex(dado, seed + 3, 12), 0.6), trim = matte('#3a2218', 0.6);
  const panel = (len, at, ry) => { const m = M(rbox(len, 1.0, 0.04, 0.01), dad, { at, cast: false }); m.rotation.y = ry; g.add(m); const r1 = M(rbox(len, 0.06, 0.07, 0.01), trim, { at: [at[0], 1.02, at[2]], cast: false }); r1.rotation.y = ry; g.add(r1); const r2 = M(rbox(len, 0.05, 0.05, 0.01), trim, { at: [at[0], H - 0.45, at[2]], cast: false }); r2.rotation.y = ry; g.add(r2); };
  panel(W, [(X0 + X1) / 2, 0.5, ZB + 0.02], 0);
  panel(D, [X0 + 0.02, 0.5, (ZB + ZF) / 2], Math.PI / 2);
  panel(D, [X1 - 0.02, 0.5, (ZB + ZF) / 2], Math.PI / 2);
  return g;
}
// what you see through a window: a sunny street of false fronts and the hills
export function streetView(w = 4, h = 2.4) {
  const tex = canvasTex(1024, 640, (c, W, H) => {
    const sky = c.createLinearGradient(0, 0, 0, H * 0.6); sky.addColorStop(0, '#2e6ce0'); sky.addColorStop(1, '#9fcbf6');
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    c.fillStyle = '#d98f4a'; c.beginPath(); c.moveTo(0, H * 0.5); for (let x = 0; x <= W; x += 64) c.lineTo(x, H * (0.42 + 0.06 * Math.sin(x * 0.01))); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    const cols = ['#5fb4ec', '#f6b83a', '#5ec27a', '#ff8a6a'];
    for (let i = 0; i < 6; i++) { c.fillStyle = cols[i % 4]; const x = i * 180 - 20, hh = 180 + (i % 3) * 50; c.fillRect(x, H * 0.62 - hh, 160, hh + 60); c.fillStyle = '#5a3a2a'; c.fillRect(x + 20, H * 0.62 - hh + 20, 120, 28); }
    c.fillStyle = '#e0a467'; c.fillRect(0, H * 0.7, W, H * 0.3);
  });
  return M(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.05, 1.02, 0.98) }), { cast: false, receive: false });
}
// a paper poster or notice: lines of [text, size, colour]
export function poster(lines, { w = 0.9, h = 1.2, bg = '#efe4c4', border = '#3a5f8a', draw = null } = {}) {
  const tex = canvasTex(512, Math.round((512 * h) / w), (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = border; c.lineWidth = 14; c.strokeRect(14, 14, W - 28, H - 28);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    let y = H * 0.12;
    for (const [t, size, col] of lines) { const s = size * W; c.font = `${s}px ${HEAVY}`; const m = c.measureText(t).width; if (m > W * 0.84) c.font = `${(s * W * 0.84) / m}px ${HEAVY}`; c.fillStyle = col || '#2a2430'; c.fillText(t, W / 2, y + s * 0.6); y += s * 1.35; }
    if (draw) draw(c, W, H, y);
  });
  return M(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }), { cast: false });
}
