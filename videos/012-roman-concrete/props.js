// 012: props and textures only this video needs. Roman concrete with its white lime lumps (clasts), Roman facing,
// building-site and lab pieces, and the held props (which get the ink line, like the people).
// Everything is geometry and canvas textures made in code.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, plankTex, signTex, rng } from '@kit/toy/parts.js';

export const LIME = '#f4efe2';
// Textures are shared: the same arguments give the same texture (fewer canvases and less graphics memory).
const memoTex = (fn) => { const c = new Map(); return (...a) => { const k = JSON.stringify(a); if (!c.has(k)) c.set(k, fn(...a)); return c.get(k); }; };
export const plank = memoTex(plankTex);
export const TUFF = '#ab9a7e';
const TAU = Math.PI * 2;

// ---- textures --------------------------------------------------------------------------------
// Roman concrete seen in section: a warm grey mortar, dark and reddish rock pieces (the aggregate), and white lime lumps.
export const lumpyTex = memoTex(function lumpyTex(seed = 1, { w = 512, h = 512, base = '#9a9183', clasts = 70, rocks = 90, repeat = null, clast = 1, dull = false } = {}) {
  const r = rng(seed);
  return canvasTex(w, h, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i++) { // grain
      const v = r();
      c.fillStyle = v < 0.5 ? `rgba(70,62,58,${0.08 + r() * 0.1})` : `rgba(210,200,182,${0.06 + r() * 0.1})`;
      c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
    }
    const S = w / 512;
    for (let i = 0; i < rocks; i++) { // aggregate: tuff, brick and lava pieces
      const x = r() * w, y = r() * h, s = (6 + r() * 20) * S;
      c.fillStyle = dull ? ['#8f877e', '#9a8070', '#86818a', '#a08f7c'][Math.floor(r() * 4)] : ['#6d645e', '#8a5a44', '#5a5560', '#a07a5a', '#4e4a52'][Math.floor(r() * 5)];
      c.beginPath();
      for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + r() * 0.5, rr = s * (0.6 + r() * 0.5); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8); }
      c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,240,220,0.12)'; c.beginPath(); c.arc(x - s * 0.2, y - s * 0.25, s * 0.3, 0, TAU); c.fill();
    }
    for (let i = 0; i < clasts; i++) { // the white lime lumps
      const x = r() * w, y = r() * h, s = (3 + r() * 9) * S * clast;
      c.fillStyle = '#f6f2e8';
      c.beginPath(); c.ellipse(x, y, s, s * (0.7 + r() * 0.3), r() * 3, 0, TAU); c.fill();
      c.fillStyle = 'rgba(160,150,135,0.35)'; c.beginPath(); c.ellipse(x + s * 0.25, y + s * 0.3, s * 0.55, s * 0.4, 0, 0, TAU); c.fill();
    }
  }, { repeat });
});
// Opus reticulatum: small square tuff blocks set diagonally, with bands of red brick.
export const reticTex = memoTex(function reticTex(seed = 2, repeat = [1, 1]) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#c4b8a0'; c.fillRect(0, 0, w, h);
    const s = 90.5;
    c.save(); c.translate(w / 2, h / 2); c.rotate(Math.PI / 4);
    for (let i = -6; i < 6; i++) for (let k = -6; k < 6; k++) {
      col.set(TUFF).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.12, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(i * s + 5, k * s + 5, s - 10, s - 10);
      c.fillStyle = 'rgba(255,245,225,0.18)'; c.fillRect(i * s + 5, k * s + 5, s - 10, 8);
    }
    c.restore();
    for (const y of [0]) { // a brick course
      for (let i = 0; i < 3; i++) for (let x = (i % 2) * 24; x < w; x += 48) {
        col.set('#b0583a').offsetHSL(0, (r() - 0.5) * 0.1, (r() - 0.5) * 0.1);
        c.fillStyle = '#c4b8a0'; c.fillRect(x, y + i * 16, 48, 16);
        c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 2, y + i * 16 + 2, 44, 12);
      }
    }
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(60,48,40,${r() * 0.12})`; c.fillRect(r() * w, r() * h, 2 + r() * 14, 2 + r() * 8); } // weathering
  }, { repeat });
});
// Packed earth with stones and straw.
export const dirtTex = memoTex(function dirtTex(seed = 3, base = '#9b7f5e', repeat = [20, 20]) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 3800; i++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.16);
      c.fillStyle = '#' + col.getHexString();
      c.beginPath(); c.ellipse(r() * w, r() * h, 1 + r() * 6, 1 + r() * 4, r() * 3, 0, TAU); c.fill();
    }
    c.strokeStyle = 'rgba(220,190,120,0.35)'; c.lineWidth = 1.2;
    for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, a = r() * 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); c.stroke(); }
  }, { repeat });
});
// Cobbles (sampietrini) for a Roman piazza.
export const cobbleTex = memoTex(function cobbleTex(seed = 4, repeat = [40, 40]) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#3e3a40'; c.fillRect(0, 0, w, h);
    const s = 32;
    for (let y = 0; y < h; y += s) for (let x = ((y / s) % 2) * (s / 2) - s; x < w; x += s) {
      col.set('#7b726c').offsetHSL((r() - 0.5) * 0.04, (r() - 0.5) * 0.1, (r() - 0.5) * 0.14);
      c.fillStyle = '#' + col.getHexString();
      c.beginPath(); c.roundRect(x + 2, y + 2, s - 4, s - 4, 7); c.fill();
      c.fillStyle = 'rgba(255,240,225,0.12)'; c.fillRect(x + 6, y + 5, s - 14, 5);
    }
  }, { repeat });
});
// Window rows on an old Roman house front.
export const facadeTex = memoTex(function facadeTex(base = '#d49a5a', seed = 5, floors = 4, cols = 4) {
  const r = rng(seed), col = new THREE.Color(base);
  return canvasTex(256, 384, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,240,220' : '90,60,40'},${r() * 0.08})`; c.fillRect(r() * w, r() * h, 3 + r() * 20, 3 + r() * 20); }
    const fw = w / cols, fh = h / (floors + 0.6);
    for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
      const x = k * fw + fw * 0.26, y = h - (f + 1) * fh + fh * 0.18;
      c.fillStyle = '#' + col.clone().offsetHSL(0, -0.1, 0.18).getHexString(); c.fillRect(x - 4, y - 4, fw * 0.48 + 8, fh * 0.62 + 8);
      c.fillStyle = r() < 0.5 ? '#3d5a4a' : '#2a2a32'; c.fillRect(x, y, fw * 0.48, fh * 0.62); // shutters or dark glass
      if (r() < 0.5) { c.fillStyle = '#4f7a5c'; c.fillRect(x, y, fw * 0.11, fh * 0.62); c.fillRect(x + fw * 0.37, y, fw * 0.11, fh * 0.62); }
    }
    c.fillStyle = 'rgba(70,40,30,0.5)'; c.fillRect(0, 0, w, 10); // cornice shadow
  });
});

// ---- concrete with lumps ------------------------------------------------------------------------
// Many white lime lumps standing proud of a surface, in one draw. spots: [[x, y, z, r], ...]; the lumps are squashed
// spheres facing +z (rotate the result to put them on another face).
export function lumpsOn(spots, { color = LIME, seed = 1 } = {}) {
  const r = rng(seed);
  return scatter(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.4 }), spots.length, (i, d) => {
    const [x, y, z, s] = spots[i];
    d.position.set(x, y, z);
    d.rotation.set(r() * 3, r() * 3, r() * 3);
    d.scale.set(s * (0.9 + r() * 0.3), s * (0.75 + r() * 0.3), s * 0.55);
  }, { cast: true });
}
// spots for lumpsOn spread over a w x h rectangle centred at (cx, cy) on the plane z
export function lumpSpots(n, cx, cy, w, h, z, seed = 1, [s0, s1] = [0.025, 0.06]) {
  const r = rng(seed), out = [];
  for (let i = 0; i < n; i++) out.push([cx + (r() - 0.5) * w, cy + (r() - 0.5) * h, z, s0 + r() * (s1 - s0)]);
  return out;
}
// A broken chunk of Roman concrete (a sample, a fallen piece): a lumpy rock with lime lumps on it.
export function chunk(size = 0.3, seed = 1, { lumps = 14 } = {}) {
  const r = rng(seed);
  const geo = new THREE.IcosahedronGeometry(size / 2, 1);
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(0.82 + 0.3 * Math.abs(Math.sin(v.x * 31 + v.y * 17 + v.z * 23 + seed))); v.y *= 0.72; p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  const g = G(M(geo, new THREE.MeshStandardMaterial({ color: '#a59c8e', roughness: 0.92, flatShading: true, map: lumpyTex(seed + 40, { w: 256, h: 256, clasts: 30, rocks: 30 }) })));
  const spots = [];
  for (let i = 0; i < lumps; i++) {
    const a = r() * TAU, e = (r() - 0.3) * 1.2, R = size * 0.42;
    spots.push({ p: new THREE.Vector3(Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R * 0.72, Math.sin(a) * Math.cos(e) * R), s: size * (0.05 + r() * 0.06) });
  }
  g.add(scatter(new THREE.IcosahedronGeometry(1, 1), matte(LIME, 0.55), spots.length, (i, d) => { d.position.copy(spots[i].p); d.scale.setScalar(spots[i].s); }, { cast: false }));
  return g;
}

// ---- landscape --------------------------------------------------------------------------------
// Italian cypress: a tall dark flame of leaf clumps.
export function cypress(h = 7, seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  g.add(M(cyl(0.12, h * 0.2, 6, 0.09), matte('#5a4234', 0.95), { at: [0, h * 0.1, 0] }));
  const greens = ['#2f4f2c', '#3a5d33', '#284a2a', '#43683a'];
  for (let i = 0; i < 9; i++) {
    const u = i / 8, rad = h * 0.13 * Math.sin(Math.PI * (0.12 + u * 0.8)) + 0.15;
    g.add(M(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: greens[i % 4], roughness: 1, flatShading: true }), { at: [(r() - 0.5) * 0.2, h * (0.14 + u * 0.8), (r() - 0.5) * 0.2], scale: [rad, h * 0.1, rad] }));
  }
  return g;
}
// Umbrella pine: a bare trunk and a flat dark crown.
export function stonePine(h = 9, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), bark = matte('#6a5040', 0.95);
  g.add(M(pipe([[0, 0, 0], [0.3, h * 0.4, 0.1], [0.1, h * 0.8, -0.1]], 0.2, 8, 20), bark));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, rr = h * 0.28 * (0.6 + r() * 0.5);
    g.add(M(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: ['#3c5a32', '#4a6a3a', '#33502e'][i % 3], roughness: 1, flatShading: true }), { at: [0.1 + Math.cos(a) * rr * 0.6, h * (0.84 + r() * 0.08), Math.sin(a) * rr * 0.6], scale: [h * 0.22, h * 0.09, h * 0.2] }));
  }
  return g;
}
// A fallen column drum (fluted), lying on its side.
export function columnDrum(r0 = 0.45, len = 0.9, color = '#d9cfbd') {
  const pts = [];
  for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU; pts.push(new THREE.Vector2(Math.cos(a) * r0 * (1 - 0.04 * Math.pow(Math.abs(Math.sin(a * 10)), 0.5)), Math.sin(a) * r0 * (1 - 0.04 * Math.pow(Math.abs(Math.sin(a * 10)), 0.5)))); }
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: len, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  geo.translate(0, 0, -len / 2);
  return G(M(geo, matte(color, 0.75), { at: [0, r0, 0] }));
}
// A dressed stone block.
export const block = (w = 0.8, h = 0.5, d = 0.6, color = TUFF) => M(rbox(w, h, d, 0.04), matte(color, 0.85), { at: [0, h / 2, 0] });

// ---- Roman building site ----------------------------------------------------------------------
export function amphora(color = '#b8643a', h = 0.8) {
  const g = G(M(lathe([[0, 0], [0.04, 0.02], [0.1, 0.12], [0.2, 0.35], [0.21, 0.5], [0.16, 0.68], [0.07, 0.76], [0.06, 0.9], [0.08, 0.93], [0.07, 0.95], [0, 0.95]].map(([a, b]) => [a * h, b * h]), 28), paint(color, { roughness: 0.5, clearcoat: 0.4 })));
  for (const s of [-1, 1]) g.add(M(pipe([[s * 0.06 * h, 0.86 * h, 0], [s * 0.15 * h, 0.82 * h, 0], [s * 0.15 * h, 0.7 * h, 0]], 0.012 * h * 1.4, 6, 10), paint(color, { roughness: 0.5 })));
  g.add(M(new THREE.TorusGeometry(0.2 * h, 0.006 * h * 1.5, 6, 30), matte('#7a3a22', 0.8), { at: [0, 0.5 * h, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
// A wicker basket, optionally heaped with white quicklime.
export function basket(r0 = 0.32, h = 0.36, { lime = true, seed = 1 } = {}) {
  const tex = canvasTex(256, 128, (c, w, hh) => {
    c.fillStyle = '#a87c46'; c.fillRect(0, 0, w, hh);
    for (let y = 0; y < hh; y += 10) for (let x = ((y / 10) % 2) * 8; x < w; x += 16) { c.fillStyle = '#c99a5a'; c.beginPath(); c.ellipse(x, y + 5, 7, 4, 0, 0, TAU); c.fill(); }
    c.strokeStyle = '#6e4e2a'; c.lineWidth = 2; for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, hh); c.stroke(); }
  }, { repeat: [3, 1] });
  const g = G(M(lathe([[r0 * 0.8, 0], [r0, h * 0.9], [r0 * 1.04, h]], 28), mapped(tex, 0.9, { side: THREE.DoubleSide })));
  g.add(M(new THREE.TorusGeometry(r0 * 1.03, 0.025, 8, 28), matte('#8a6234', 0.9), { at: [0, h, 0], rot: [Math.PI / 2, 0, 0] }));
  if (lime) g.add(limeHeap(r0 * 0.95, 0.14, seed, h - 0.04));
  return g;
}
// A heap of white quicklime stones.
export function limeHeap(rad = 0.6, hgt = 0.35, seed = 1, y0 = 0, n = 0) {
  const r = rng(seed), count = n || Math.round(rad * rad * 260);
  return scatter(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0, flatShading: true }), count, (i, d) => {
    const a = r() * TAU, q = Math.sqrt(r()), s = 0.025 + r() * 0.04;
    d.position.set(Math.cos(a) * q * rad, y0 + hgt * (1 - q * q) + s * 0.4, Math.sin(a) * q * rad);
    d.rotation.set(r() * 3, r() * 3, r() * 3);
    d.scale.set(s, s * 0.8, s);
  }, { cast: true, colors: ['#f6f2ea', '#ece6da', '#fbf9f4', '#e2dccf'] });
}
// A heap of loose material (volcanic ash, sand): a soft mound with grit on it.
export function mound(rad = 1, hgt = 0.5, color = '#7a6a66', seed = 1) {
  const g = G(M(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2), matte(color, 1), { scale: [rad, hgt, rad * 0.9] }));
  const r = rng(seed);
  g.add(scatter(new THREE.IcosahedronGeometry(1, 0), matte(color, 1), 90, (i, d) => {
    const a = r() * TAU, q = 0.3 + r() * 0.75, s = 0.03 + r() * 0.04;
    d.position.set(Math.cos(a) * q * rad, Math.max(0, hgt * Math.sqrt(Math.max(0, 1 - q * q))) , Math.sin(a) * q * rad * 0.9);
    d.scale.setScalar(s);
  }, { colors: [color, '#5e504e', '#938380'] }));
  return g;
}
// Wooden scaffold against a wall: poles, ledgers, plank decks, lashings. Along x, w wide, h tall, standing at z.
export function scaffold(w = 6, h = 4, d = 1.1, seed = 1) {
  const g = new THREE.Group(), pole = matte('#8a6a48', 0.9), rope = matte('#c9b07a', 0.9), r = rng(seed);
  const xs = []; for (let x = -w / 2; x <= w / 2 + 1e-6; x += w / Math.round(w / 1.8)) xs.push(x);
  for (const x of xs) for (const z of [0, d]) g.add(M(cyl(0.05, h + 0.6, 7, 0.045), pole, { at: [x + (r() - 0.5) * 0.06, (h + 0.6) / 2, z], rot: [(r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.03] }));
  for (let y = 1.3; y <= h; y += 1.35) {
    for (const z of [0, d]) g.add(M(cyl(0.04, w + 0.3, 7), pole, { at: [0, y, z], rot: [0, 0, Math.PI / 2] }));
    g.add(M(rbox(w + 0.2, 0.05, d - 0.05, 0.01), mapped(plank('#a8865a', seed, 4), 0.85), { at: [0, y + 0.06, d / 2] }));
    for (const x of xs) for (const z of [0, d]) g.add(M(new THREE.TorusGeometry(0.06, 0.016, 6, 12), rope, { at: [x, y, z], rot: [Math.PI / 2, 0, 0] }));
  }
  return g;
}
// A Roman treadwheel crane: a big wheel, an A-frame jib and a rope with a hook. Faces +z; about 6 m tall.
export function treadCrane(seed = 1) {
  const g = new THREE.Group(), wood = mapped(plank('#8f6a46', seed, 6), 0.88), rope = matte('#c9b07a', 0.9);
  const wheel = new THREE.Group();
  wheel.position.set(0, 1.9, 0);
  for (const z of [-0.45, 0.45]) wheel.add(M(new THREE.TorusGeometry(1.7, 0.07, 8, 40), wood, { at: [0, 0, z] }));
  for (let i = 0; i < 8; i++) wheel.add(M(rbox(3.4, 0.08, 0.08, 0.01), wood, { rot: [0, 0, (i / 8) * Math.PI] , at: [0, 0, -0.45] }), M(rbox(3.4, 0.08, 0.08, 0.01), wood, { rot: [0, 0, (i / 8) * Math.PI], at: [0, 0, 0.45] }));
  for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; wheel.add(M(rbox(0.07, 0.07, 0.95, 0.01), wood, { at: [Math.cos(a) * 1.68, Math.sin(a) * 1.68, 0] })); }
  wheel.add(M(cyl(0.12, 1.3, 12), iron(), { rot: [Math.PI / 2, 0, 0] }));
  g.add(wheel);
  for (const z of [-0.7, 0.7]) {
    g.add(M(rbox(0.16, 6.4, 0.16, 0.02), wood, { at: [0.6, 3.1, z], rot: [0, 0, -0.22] }));
    g.add(M(rbox(0.14, 2.2, 0.14, 0.02), wood, { at: [0, 1.0, z] }));
  }
  g.add(M(rbox(0.12, 0.12, 1.6, 0.02), wood, { at: [1.3, 6.1, 0] }));
  g.add(M(pipe([[1.3, 6.1, 0], [1.4, 4.4, 0], [1.4, 2.6, 0]], 0.018, 6, 10), rope));
  g.add(M(pipe([[0, 1.9, 0], [0.7, 4, 0], [1.3, 6.1, 0]], 0.016, 6, 12), rope));
  g.add(M(new THREE.TorusGeometry(0.12, 0.025, 6, 14, Math.PI * 1.4), iron(), { at: [1.4, 2.5, 0] }));
  g.add(at(block(0.6, 0.4, 0.5, '#c7b28a'), 1.4, 1.95, 0));
  g.userData.wheel = wheel;
  return g;
}

// ---- held props (inked) ---------------------------------------------------------------------
export function shovel() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.018, 1.0, 8), matte('#9a6a3a', 0.8), { at: [0, 0.5, 0] }), 0.012));
  const blade = ink(M(rbox(0.24, 0.3, 0.02, 0.01), iron(0.45), { at: [0, -0.12, 0.02], rot: [0.25, 0, 0] }), 0.012);
  g.add(blade);
  g.add(ink(M(rbox(0.16, 0.035, 0.035, 0.01), matte('#9a6a3a', 0.8), { at: [0, 1.0, 0] }), 0.01));
  g.userData.blade = blade;
  return g;
}
export function magnifier() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.016, 0.16, 8), matte('#2a2026', 0.6), { at: [0, -0.02, 0] }), 0.01));
  g.add(ink(M(new THREE.TorusGeometry(0.075, 0.012, 8, 28), brass(0.2), { at: [0, 0.135, 0] }), 0.008)); // the lens faces forward (+z)
  g.add(M(cyl(0.072, 0.008, 28), glass('#d8eef8', 0.35), { at: [0, 0.135, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  return g;
}
export function mallet() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.014, 0.28, 8), matte('#a8794a', 0.8), { at: [0, 0.1, 0] }), 0.01));
  g.add(ink(M(cyl(0.05, 0.14, 12), matte('#7a5a3a', 0.7), { at: [0, 0.25, 0], rot: [0, 0, Math.PI / 2] }), 0.01));
  return g;
}
export function chalk() {
  return ink(M(cyl(0.012, 0.07, 8), matte('#f4f0e4', 0.7)), 0.008);
}
export function clipboard(head = 'NOTES') {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.26, 0.34, 0.014, 0.006), matte('#8a5a34', 0.7)), 0.012));
  g.add(M(new THREE.PlaneGeometry(0.22, 0.29), mapped(canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#f6f1e2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.font = '800 30px Poppins, "Arial Black", sans-serif'; c.fillText(head, 22, 44);
    c.strokeStyle = '#3a3440'; c.lineWidth = 4;
    for (let y = 80; y < h - 20; y += 30) { c.beginPath(); c.moveTo(22, y); c.lineTo(60 + ((y * 37) % 150), y); c.stroke(); }
  }), 0.8), { at: [0, -0.015, 0.009], cast: false }));
  g.add(M(rbox(0.11, 0.04, 0.024, 0.008), brass(0.25), { at: [0, 0.15, 0.012] }));
  return g;
}

// ---- lab ----------------------------------------------------------------------------------
// A glass jar with a label and white lumps inside.
export function jar(label = 'CaO', { h = 0.26, r0 = 0.09, lid = '#2f5d8a', fill = LIME, seed = 1 } = {}) {
  const g = G(M(cyl(r0, h, 24), glass('#d8eef8', 0.3), { at: [0, h / 2, 0], cast: false }));
  g.add(M(cyl(r0 * 1.04, 0.05, 24), paint(lid), { at: [0, h + 0.02, 0] }));
  g.add(at(limeHeap(r0 * 0.85, h * 0.55, seed, 0.01, 60), 0, 0, 0));
  g.add(M(new THREE.CylinderGeometry(r0 * 1.005, r0 * 1.005, h * 0.36, 24, 1, true, -0.9, 1.8), mapped(signTex([label], { w: 256, h: 128, bg: '#f7f1e0', border: null }), 0.6), { at: [0, h * 0.5, 0], cast: false }));
  return g;
}
export function beaker(h = 0.18, r0 = 0.06, water = 0.4) {
  const g = G(M(new THREE.CylinderGeometry(r0, r0 * 0.96, h, 24, 1, true), glass('#d8eef8', 0.3), { at: [0, h / 2, 0], cast: false }));
  g.add(M(cyl(r0 * 0.96, 0.006, 24), glass('#d8eef8', 0.4), { at: [0, 0.003, 0], cast: false }));
  const w = M(cyl(r0 * 0.93, 1, 24), new THREE.MeshPhysicalMaterial({ color: '#5fb4e6', roughness: 0.05, transparent: true, opacity: 0.6, clearcoat: 1 }), { at: [0, 0, 0], cast: false });
  g.add(w);
  const setLevel = (k) => { const hh = Math.max(0.002, h * k); w.scale.y = hh; w.position.y = hh / 2 + 0.004; };
  setLevel(water);
  g.userData.setLevel = setLevel;
  return g;
}
export { TAU };
