// SVG experiment, version 1: the village station rebuilt in 3D from Codex's picture alone (../codex/station.png).
// Built before any SVG was seen; keep it unchanged so version 2 (with the SVG) can be compared against it.
// Layout, in metres: the track runs along x at z = 0; the camera stands on the +z side, front-left and high.
// The platform is behind the track (z < 0); the station building, booth and water tower stand on or behind it.
import * as THREE from 'three';
import { paint, matte, mapped, metal, iron, steel, brass, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, tufts, grassTex, plankTex, rng } from '@kit/toy/parts.js';
import { wood, wallClock, OAK, PINE, WALNUT } from '@kit/toy/furniture.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeStickman, makeCast } from '@kit/actor';

const PH = 0.95;              // platform top
const PZ0 = -2.25, PZ1 = -8.2; // platform front edge and back
const PX0 = -9.6, PX1 = 13;    // platform ends
const GAUGE = 1.435;
const CREAM = '#efe2b8', GREEN = '#3e6a45', RED = '#b8463b', RED_D = '#94342d';

// ---- textures -------------------------------------------------------------------
function stoneTex(seed = 3, repeat = [1, 1]) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#857561'; c.fillRect(0, 0, w, h);
    const rows = 6, rh = h / rows;
    for (let j = 0; j < rows; j++) {
      let x = -(j % 2) * 40;
      while (x < w) {
        const bw = 60 + r() * 50;
        col.set('#bba68a').offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.06, (r() - 0.5) * 0.12);
        c.fillStyle = '#' + col.getHexString();
        c.fillRect(x + 3, j * rh + 3, bw - 6, rh - 6);
        c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x + 3, j * rh + 3, bw - 6, 4);
        x += bw;
      }
    }
  }, { repeat });
}
function slabTex(seed = 4, repeat = [1, 1]) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#8f7f74'; c.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      col.set('#e6c8ae').offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.05, (r() - 0.5) * 0.07);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
      for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(90,70,60,${0.05 + r() * 0.06})`; c.fillRect(i * s + r() * s, j * s + r() * s, 3 + r() * 8, 2 + r() * 5); }
    }
  }, { repeat });
}
function gravelTex(seed = 5, repeat = [1, 1]) {
  const r = rng(seed), cols = ['#77727a', '#8b8790', '#5f5b63', '#a09ca2', '#6c6560'];
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#6a666c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = cols[Math.floor(r() * cols.length)];
      c.beginPath(); c.ellipse(r() * w, r() * h, 3 + r() * 6, 3 + r() * 5, r() * 3, 0, 6.283); c.fill();
    }
  }, { repeat });
}
function dirtTex(seed = 6, repeat = [1, 1]) {
  const r = rng(seed);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#b98d5c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { c.fillStyle = r() < 0.5 ? 'rgba(120,84,50,0.25)' : 'rgba(230,200,150,0.25)'; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); }
  }, { repeat });
}
// horizontal clapboard: bands of cream with a shadow line under each board
function boardTex(base = CREAM, boards = 14, repeat = [1, 1]) {
  const col = new THREE.Color();
  return canvasTex(256, 512, (c, w, h) => {
    const bh = h / boards;
    for (let i = 0; i < boards; i++) {
      col.set(base).offsetHSL(0, 0, (i % 3 - 1) * 0.012);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(0, i * bh, w, bh);
      c.fillStyle = 'rgba(110,90,60,0.28)'; c.fillRect(0, i * bh + bh - 3, w, 3);
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, i * bh, w, 2);
    }
  }, { repeat });
}

// ---- small builders -----------------------------------------------------------
// a sash window in a green frame: glass, cross bars, sill
function windowUnit(w = 1.0, h = 1.2) {
  const g = new THREE.Group(), fr = paint(GREEN), t = 0.09;
  g.add(M(rbox(w + 0.12, h + 0.12, 0.06, 0.02), paint(GREEN), { at: [0, 0, 0.0] }));
  g.add(M(rbox(w - 0.04, h - 0.04, 0.02), glass('#f4e3b8', 0.85), { at: [0, 0, 0.035], cast: false }));
  // warm interior glow behind the glass
  g.add(M(new THREE.PlaneGeometry(w - 0.06, h - 0.06), glow('#ffd79a', 0.9), { at: [0, 0, 0.032], cast: false }));
  g.add(M(rbox(w, t * 0.6, 0.05, 0.01), fr, { at: [0, 0.05, 0.06] }));
  g.add(M(rbox(t * 0.5, h, 0.05, 0.01), fr, { at: [0, 0, 0.06] }));
  for (const s of [-1, 1]) g.add(M(rbox(t * 0.35, h, 0.04, 0.01), fr, { at: [s * w * 0.25, 0, 0.055] }));
  for (const s of [-1, 1]) g.add(M(rbox(t, h + 0.14, 0.08, 0.02), fr, { at: [s * (w / 2 + t / 2), 0, 0.04] }), M(rbox(w + 0.3, t, 0.08, 0.02), fr, { at: [0, s * (h / 2 + t / 2), 0.04] }));
  g.add(M(rbox(w + 0.36, 0.08, 0.22, 0.02), paint(CREAM), { at: [0, -h / 2 - 0.12, 0.1] }));
  return g;
}
function door(w = 1.0, h = 2.05) {
  const g = new THREE.Group(), d = paint('#47734c');
  g.add(M(rbox(w + 0.22, h + 0.14, 0.08, 0.02), paint(GREEN), { at: [0, h / 2, 0.0] }));
  g.add(M(rbox(w, h, 0.08, 0.02), d, { at: [0, h / 2, 0.04] }));
  for (const [y, hh] of [[h * 0.3, h * 0.38], [h * 0.74, h * 0.36]]) for (const s of [-1, 1]) g.add(M(rbox(w * 0.36, hh, 0.03, 0.02), paint('#3c6342'), { at: [s * w * 0.22, y, 0.09] }));
  g.add(M(new THREE.SphereGeometry(0.045, 12, 8), brass(0.2), { at: [w * 0.36, h * 0.48, 0.13] }));
  g.add(M(rbox(w + 0.2, 0.06, 0.25, 0.02), matte('#8a7b6c', 0.8), { at: [0, 0.03, 0.15] }));
  return g;
}
// pitched roof along x: ridge at y = rise above the eaves, slopes down to ±(d/2) in z; rows of glossy tiles
function roof(len, d, rise, { tile = RED, overhang = 0.35 } = {}) {
  const g = new THREE.Group(), half = d / 2 + overhang, slope = Math.hypot(half, rise), ang = Math.atan2(rise, half);
  const rows = Math.round(slope / 0.24), mats = [paint(tile), paint('#c0503f'), paint('#ad4035')];
  for (const s of [-1, 1]) {
    const face = new THREE.Group();
    face.add(M(rbox(len + overhang * 2, 0.08, slope, 0.02), paint(RED_D), { at: [0, -0.02, 0] }));
    for (let i = 0; i < rows; i++) {
      const z = -slope / 2 + (i + 0.5) * (slope / rows);
      face.add(M(rbox(len + overhang * 2 + 0.04, 0.07, slope / rows + 0.04, 0.03), mats[i % 3], { at: [0, 0.05 + (i % 2) * 0.006, z], rot: [-0.06, 0, 0] }));
      // tile seams: small grooves across each row
      const n = Math.round((len + overhang * 2) / 0.32);
      face.add(scatter(new THREE.BoxGeometry(0.02, 0.03, slope / rows - 0.04), matte('#7c2c26', 0.6), n, (k, o) => { o.position.set(-len / 2 - overhang + (k + 0.5 + (i % 2) * 0.5) * ((len + overhang * 2) / n), 0.095, z); }));
    }
    face.rotation.x = s * ang;
    face.position.set(0, rise / 2, s * half / 2);
    if (s < 0) face.rotation.y = 0;
    g.add(face);
  }
  g.add(M(cyl(0.11, len + overhang * 2 + 0.1, 14), paint(RED_D), { at: [0, rise + 0.05, 0], rot: [0, 0, Math.PI / 2] }));
  return g;
}
// triangle gable infill at one end of a roof (in the yz plane), facing -x or +x
function gable(d, rise, color = CREAM) {
  const s = new THREE.Shape();
  s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, rise); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false });
  const tex = boardTex(color, 6); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(0.4, 0.4);
  return M(geo, mapped(tex, 0.45));
}
// cast-iron and wood park bench facing +z
function bench(len = 1.9) {
  const g = new THREE.Group(), w = wood(OAK, 12, 0.35, 0.8), ir = iron(0.35);
  for (let i = 0; i < 4; i++) g.add(M(rbox(len, 0.05, 0.11, 0.02), w, { at: [0, 0.46, -0.2 + i * 0.13] }));
  for (let i = 0; i < 3; i++) g.add(M(rbox(len, 0.1, 0.045, 0.02), w, { at: [0, 0.62 + i * 0.14, -0.3 - i * 0.035], rot: [-0.18, 0, 0] }));
  for (const s of [-1, 1]) {
    const x = s * (len / 2 - 0.12);
    g.add(M(pipe([[x, 0, 0.22], [x, 0.22, 0.12], [x, 0.44, 0.1], [x, 0.44, -0.2], [x, 0.7, -0.3], [x, 0.98, -0.4]], 0.035, 8, 30), ir));
    g.add(M(pipe([[x, 0, -0.26], [x, 0.22, -0.2], [x, 0.44, -0.2]], 0.035, 8, 14), ir));
    g.add(M(pipe([[x, 0.66, 0.2], [x, 0.66, -0.1], [x, 0.5, -0.2]], 0.028, 8, 12), ir));
    g.add(M(new THREE.TorusGeometry(0.09, 0.022, 8, 18), ir, { at: [x, 0.26, -0.02], rot: [0, Math.PI / 2, 0] }));
  }
  return g;
}
function barrel(h = 0.9, r = 0.32, seed = 1) {
  const g = new THREE.Group();
  const tex = plankTex('#9a6a3c', seed, 10, [3, 1]);
  g.add(M(lathe([[0, 0], [r * 0.86, 0], [r, h * 0.5], [r * 0.86, h], [0, h]].flatMap((p, i, a) => (i === 2 ? [[r * 0.97, h * 0.3], p, [r * 0.97, h * 0.7]] : [p])), 26), mapped(tex, 0.5)));
  for (const y of [0.1, 0.33, 0.67, 0.9]) {
    const rr = r * (y === 0.1 || y === 0.9 ? 0.885 : 0.985);
    g.add(M(new THREE.TorusGeometry(rr, 0.018, 6, 30), iron(0.4), { at: [0, y * h, 0], rot: [Math.PI / 2, 0, 0] }));
  }
  g.add(M(cyl(r * 0.84, 0.02, 26), wood(OAK, seed), { at: [0, h - 0.01, 0] }));
  return g;
}
function crateBox(s = 0.6, seed = 1) {
  const g = new THREE.Group(), t = plankTex('#b07d4c', seed, 4);
  g.add(M(rbox(s, s * 0.8, s, 0.02), mapped(t, 0.5), { at: [0, s * 0.4, 0] }));
  const f = paint('#8a5b34');
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(M(rbox(0.07, s * 0.82, 0.07, 0.015), f, { at: [x * (s / 2 - 0.03), s * 0.4, z * (s / 2 - 0.03)] }));
  for (const z of [1, -1]) g.add(M(rbox(s * 1.0, 0.07, 0.04, 0.012), f, { at: [0, s * 0.4, z * (s / 2 + 0.01)], rot: [0, 0, 0.62] }));
  return g;
}
// Victorian lamp post: base, fluted column, collar, lantern with glass and a warm flame, cap and finial
function lampPost(h = 3.2) {
  const g = new THREE.Group(), ir = paint('#2c2d34', { roughness: 0.3 });
  g.add(M(lathe([[0.26, 0], [0.26, 0.12], [0.2, 0.18], [0.16, 0.4], [0.11, 0.5], [0.09, 0.56]], 24), ir));
  g.add(M(cyl(0.06, h - 0.9, 16, 0.07), ir, { at: [0, 0.5 + (h - 0.9) / 2, 0] }));
  g.add(M(lathe([[0.07, 0], [0.13, 0.08], [0.09, 0.14], [0.15, 0.2], [0.17, 0.24], [0, 0.24]], 20), ir, { at: [0, h - 0.4, 0] }));
  // lantern: tapered glass box
  const top = h - 0.16;
  g.add(M(lathe([[0.17, 0], [0.24, 0.42], [0, 0.42]], 4), glass('#fff1c4', 0.55), { at: [0, top, 0], rot: [0, Math.PI / 4, 0], cast: false }));
  g.add(M(new THREE.SphereGeometry(0.1, 12, 8), glow('#ffd58c', 3.2), { at: [0, top + 0.2, 0], cast: false }));
  for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2; g.add(M(cyl(0.012, 0.44, 6), ir, { at: [Math.cos(a) * 0.2, top + 0.21, Math.sin(a) * 0.2], rot: [Math.sin(a) * 0.17, 0, -Math.cos(a) * 0.17] })); }
  g.add(M(lathe([[0.32, 0], [0.24, 0.12], [0.08, 0.22], [0.05, 0.3], [0, 0.32]], 4), ir, { at: [0, top + 0.42, 0], rot: [0, Math.PI / 4, 0] }));
  g.add(M(new THREE.SphereGeometry(0.045, 10, 8), ir, { at: [0, top + 0.78, 0] }));
  return g;
}
function luggageCart() {
  const g = new THREE.Group(), w = wood(PINE, 21, 0.35, 0.7), ir = iron(0.35);
  g.add(M(rbox(1.5, 0.08, 0.85, 0.02), w, { at: [0, 0.36, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(1.55, 0.1, 0.06, 0.02), paint('#6e4a2c'), { at: [0, 0.31, s * 0.42] }));
  for (const x of [-0.55, 0.55]) for (const s of [-1, 1]) {
    g.add(M(cyl(0.15, 0.06, 20), iron(0.45), { at: [x, 0.15, s * 0.47], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(cyl(0.05, 0.08, 12), brass(0.3), { at: [x, 0.15, s * 0.49], rot: [Math.PI / 2, 0, 0] }));
  }
  g.add(M(pipe([[0.75, 0.38, -0.36], [1.0, 0.75, -0.36], [1.05, 1.0, -0.2], [1.05, 1.0, 0.2], [1.0, 0.75, 0.36], [0.75, 0.38, 0.36]], 0.025, 8, 40), ir));
  // two trunks with brass corners and straps
  for (const [y, sw, sh, col] of [[0.4, 1.0, 0.36, '#9b5a2e'], [0.76, 0.8, 0.3, '#a8693a']]) {
    const tr = new THREE.Group();
    tr.add(M(rbox(sw, sh, 0.58, 0.04), paint(col, { roughness: 0.45 }), { at: [0, sh / 2, 0] }));
    for (const x of [-sw * 0.3, sw * 0.3]) tr.add(M(rbox(0.06, sh + 0.02, 0.6, 0.01), paint('#4a2c1c'), { at: [x, sh / 2, 0] }));
    for (const x of [-1, 1]) for (const z of [-1, 1]) tr.add(M(rbox(0.07, 0.07, 0.07, 0.01), brass(0.25), { at: [x * (sw / 2 - 0.02), sh - 0.03, z * 0.27] }));
    tr.add(M(rbox(0.16, 0.08, 0.03, 0.01), brass(0.25), { at: [0, sh - 0.06, 0.3] }));
    tr.position.set(-0.1, y, 0);
    g.add(tr);
  }
  return g;
}
// picket fence along +x from 0 to len: posts, two rails, pointed cream pickets
function fence(len, h = 1.0) {
  const g = new THREE.Group(), p = paint('#f3ead2'), n = Math.round(len / 0.2);
  const pick = new THREE.Shape();
  pick.moveTo(-0.045, 0); pick.lineTo(0.045, 0); pick.lineTo(0.045, h - 0.1); pick.lineTo(0, h); pick.lineTo(-0.045, h - 0.1); pick.closePath();
  const geo = new THREE.ExtrudeGeometry(pick, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 });
  g.add(scatter(geo, p, n, (i, o) => { o.position.set(0.1 + i * (len - 0.2) / Math.max(1, n - 1), 0, 0.03); }, { cast: true }));
  for (const y of [h * 0.28, h * 0.7]) g.add(M(rbox(len, 0.07, 0.04, 0.01), p, { at: [len / 2, y, -0.01] }));
  for (let x = 0; x <= len + 0.01; x += 1.8) {
    g.add(M(rbox(0.12, h + 0.12, 0.12, 0.02), p, { at: [Math.min(x, len), (h + 0.12) / 2, 0] }));
    g.add(M(new THREE.ConeGeometry(0.09, 0.1, 4), p, { at: [Math.min(x, len), h + 0.17, 0], rot: [0, Math.PI / 4, 0] }));
  }
  return g;
}
// a round glossy tree: tapered trunk with branches, a crown of overlapping smooth spheres
function roundTree(hgt = 7, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), bark = paint('#8a6243', { roughness: 0.55 });
  g.add(M(lathe([[0.55, 0], [0.36, 0.3], [0.3, hgt * 0.35], [0.24, hgt * 0.55]], 16), bark));
  for (const a of [0.6, 2.4, 4.2]) g.add(M(pipe([[0, hgt * 0.4, 0], [Math.cos(a) * 0.6, hgt * 0.5, Math.sin(a) * 0.6], [Math.cos(a) * 1.1, hgt * 0.62, Math.sin(a) * 1.1]], 0.12, 8, 12), bark));
  const greens = ['#7cbc44', '#6cad3a', '#8fca52', '#84c24a'];
  const cr = hgt * 0.36;
  for (let i = 0; i < 22; i++) {
    const a = r() * 6.283, e = r() * 1.3 - 0.3, d = cr * (0.55 + r() * 0.4);
    const s = cr * (0.34 + r() * 0.18);
    g.add(M(new THREE.SphereGeometry(s, 20, 14), paint(greens[i % 4], { roughness: 0.45, clearcoat: 0.5 }), { at: [Math.cos(a) * Math.cos(e) * d * 0.9, hgt * 0.7 + Math.sin(e) * d * 0.6, Math.sin(a) * Math.cos(e) * d * 0.9] }));
  }
  return g;
}
function bush(s = 1, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), greens = ['#5c9c34', '#6aab3c', '#4f8c2e'];
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.283, d = s * (0.2 + r() * 0.45), rr = s * (0.32 + r() * 0.2);
    g.add(M(new THREE.SphereGeometry(rr, 16, 12), paint(greens[i % 3], { roughness: 0.5, clearcoat: 0.4 }), { at: [Math.cos(a) * d, rr * 0.75 + r() * s * 0.3, Math.sin(a) * d] }));
  }
  return g;
}
function rock(s = 0.5, seed = 1) {
  const geo = new THREE.IcosahedronGeometry(s, 1);
  const r = rng(seed), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (0.85 + r() * 0.3), p.getY(i) * (0.55 + r() * 0.15), p.getZ(i) * (0.85 + r() * 0.3));
  geo.computeVertexNormals();
  return M(geo, paint('#a09a92', { roughness: 0.6, clearcoat: 0.3 }), { at: [0, s * 0.3, 0] });
}

// ---- the big pieces -------------------------------------------------------------
function track() {
  const g = new THREE.Group(), L = 90;
  // ballast: a raised gravel bed with sloped sides, pebbles on top
  const sh = new THREE.Shape();
  sh.moveTo(-2.4, 0); sh.lineTo(2.4, 0); sh.lineTo(1.75, 0.3); sh.lineTo(-1.75, 0.3); sh.closePath();
  const bed = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false });
  bed.rotateY(Math.PI / 2); bed.translate(-L / 2, 0, 0);
  const gt = gravelTex(5, [L / 3, 2]);
  g.add(M(bed, mapped(gt, 0.9), { cast: false }));
  const r = rng(31);
  g.add(scatter(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.7 }), 20000, (i, d) => {
    const s = 0.05 + r() * 0.045, z = (r() - 0.5) * 4.7, az = Math.abs(z);
    d.position.set(-40 + r() * 70, (az < 1.75 ? 0.32 + r() * 0.06 : 0.3 * (2.4 - az) / 0.65 + 0.02), z);
    d.rotation.set(r() * 6, r() * 6, r() * 6);
    d.scale.set(s, s * 0.7, s);
  }, { colors: ['#5d5c66', '#6f6e78', '#4c4b55', '#82808a', '#615c5c'] }));
  // sleepers
  const sl = wood('#8a4f2e', 41, 0.4, 0.75);
  g.add(scatter(rbox(0.3, 0.16, 2.7, 0.03), sl, Math.round(L / 0.72), (i, d) => { d.position.set(-L / 2 + i * 0.72, 0.38, 0); }, { cast: true }));
  // rails with tie plates and spikes
  const rail = metal('#8e5d47', 0.32), plate = iron(0.45);
  for (const s of [-1, 1]) {
    g.add(M(rbox(L, 0.06, 0.16, 0.01), rail, { at: [0, 0.49, s * GAUGE / 2] }));
    g.add(M(rbox(L, 0.1, 0.04, 0.01), rail, { at: [0, 0.56, s * GAUGE / 2] }));
    g.add(M(rbox(L, 0.05, 0.1, 0.015), metal('#b07a5c', 0.22), { at: [0, 0.625, s * GAUGE / 2] }));
    g.add(scatter(rbox(0.22, 0.025, 0.3, 0.008), plate, Math.round(L / 0.72), (i, d) => { d.position.set(-L / 2 + i * 0.72, 0.465, s * GAUGE / 2); }));
    g.add(scatter(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 6), plate, Math.round(L / 0.72) * 2, (i, d) => { d.position.set(-L / 2 + Math.floor(i / 2) * 0.72 + (i % 2 ? 0.07 : -0.07), 0.49, s * GAUGE / 2 + (i % 2 ? 0.11 : -0.11)); }));
  }
  return g;
}
function platform() {
  const g = new THREE.Group(), len = PX1 - PX0, dep = PZ0 - PZ1, cx = (PX0 + PX1) / 2, cz = (PZ0 + PZ1) / 2;
  // stone body
  const st = stoneTex(3, [len / 2.2, 1]);
  g.add(M(rbox(len, PH - 0.12, dep, 0.02), mapped(st, 0.75), { at: [cx, (PH - 0.12) / 2, cz] }));
  const st2 = stoneTex(7, [dep / 2.2, 1]);
  g.add(M(new THREE.PlaneGeometry(dep, PH - 0.12), mapped(st2, 0.75), { at: [PX0 - 0.005, (PH - 0.12) / 2, cz], rot: [0, -Math.PI / 2, 0] }));
  // paved top
  g.add(M(rbox(len, 0.12, dep - 0.5, 0.02), mapped(slabTex(4, [len / 2.4, (dep - 0.5) / 2.4]), 0.4, { }), { at: [cx, PH - 0.06, cz - 0.25] }));
  // coping stones along the front edge, a yellow line behind them
  const cop = paint('#c7b6a6', { roughness: 0.42 });
  const n = Math.round(len / 1.1);
  g.add(scatter(rbox(1.07, 0.14, 0.6, 0.03), cop, n, (i, d) => { d.position.set(PX0 + (i + 0.5) * (len / n), PH - 0.06, PZ0 - 0.28); }, { cast: true }));
  g.add(M(rbox(len - 0.1, 0.012, 0.09, 0.004), paint('#e6c64a'), { at: [cx, PH + 0.008, PZ0 - 0.72] }));
  // steps down at the left end, toward the path
  for (let k = 0; k < 3; k++) {
    const h = PH - k * 0.3;
    g.add(M(rbox(0.5, h - 0.02, 2.2, 0.03), paint('#b8a798', { roughness: 0.5 }), { at: [PX0 - 0.25 - k * 0.5, (h - 0.02) / 2, PZ0 - 1.35] }));
  }
  return g;
}
function stationBuilding() {
  const g = new THREE.Group(), L = 7.2, D = 3.4, H = 2.85, rise = 1.55;
  const walls = mapped(boardTex(CREAM, 16, [L / 2.8, 1]), 0.42);
  g.add(M(rbox(L, H, D, 0.03), walls, { at: [0, H / 2, 0] }));
  // stone plinth and green trim: corner boards, fascia, brackets under the eaves
  g.add(M(rbox(L + 0.06, 0.22, D + 0.06, 0.02), mapped(stoneTex(9, [3, 0.3]), 0.7), { at: [0, 0.11, 0] }));
  const tr = paint(GREEN);
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.14, H, 0.14, 0.02), tr, { at: [x * L / 2, H / 2, z * D / 2] }));
  for (const z of [-1, 1]) g.add(M(rbox(L + 0.1, 0.16, 0.1, 0.02), tr, { at: [0, H - 0.08, z * (D / 2 + 0.02)] }));
  for (let x = -L / 2 + 0.6; x <= L / 2 - 0.5; x += 1.5) {
    const br = new THREE.Shape();
    br.moveTo(0, 0); br.lineTo(0.42, 0); br.quadraticCurveTo(0.12, -0.12, 0.06, -0.5); br.lineTo(0, -0.5); br.closePath();
    const bg = new THREE.ExtrudeGeometry(br, { depth: 0.08, bevelEnabled: false });
    g.add(M(bg, tr, { at: [x, H - 0.02, D / 2], rot: [0, -Math.PI / 2, 0] }));
  }
  // roof, gables, chimney
  const rf = roof(L, D, rise, { overhang: 0.42 });
  rf.position.y = H;
  g.add(rf);
  for (const s of [-1, 1]) { const gb = gable(D, rise); gb.rotation.y = s * Math.PI / 2; gb.position.set(s * (L / 2 + (s < 0 ? -0.06 : -0.06)), H, 0); g.add(gb); }
  // gable trim on the left end: a green bargeboard and a small finial bracket
  for (const s of [-1, 1]) g.add(M(rbox(0.12, 0.14, Math.hypot(D / 2 + 0.42, rise) + 0.1, 0.02), tr, { at: [-L / 2 - 0.5, H + rise / 2 - 0.02, s * (D / 4 + 0.1)], rot: [s * Math.atan2(rise, D / 2 + 0.42), 0, 0] }));
  g.add(M(rbox(0.08, 0.5, 0.08, 0.02), tr, { at: [-L / 2 - 0.5, H + rise - 0.2, 0] }));
  const ch = new THREE.Group(), brick = paint('#b5573e', { roughness: 0.5 });
  ch.add(M(rbox(0.62, 1.5, 0.62, 0.02), brick, { at: [0, 0.75, 0] }));
  for (let k = 0; k < 7; k++) ch.add(M(rbox(0.64, 0.025, 0.64, 0.005), matte('#d8c4a8', 0.8), { at: [0, 0.2 + k * 0.2, 0] }));
  ch.add(M(rbox(0.76, 0.14, 0.76, 0.02), brick, { at: [0, 1.55, 0] }));
  ch.add(M(rbox(0.5, 0.24, 0.5, 0.02), paint('#c66a48'), { at: [0, 1.72, 0] }));
  g.add(at(ch, -1.6, H + rise * 0.55, -0.1));
  // front (+z, facing the track): window, door, window; the gable end gets one window too
  const front = D / 2 + 0.01;
  g.add(at(windowUnit(1.05, 1.25), -1.55, 1.55, front));
  g.add(at(door(1.0, 2.05), 0.35, 0.02, front));
  g.add(at(windowUnit(0.85, 1.25), 2.2, 1.55, front));
  const wEnd = windowUnit(0.9, 1.1); wEnd.rotation.y = -Math.PI / 2; wEnd.position.set(-L / 2 - 0.01, 1.6, 0); g.add(wEnd);
  // the hanging clock: a scroll bracket from the front wall, a double-faced clock facing along the platform
  const cb = new THREE.Group(), ir = paint('#2c2d34', { roughness: 0.3 });
  cb.add(M(rbox(0.14, 0.7, 0.08, 0.02), ir, { at: [0, 0, 0] }));
  cb.add(M(pipe([[0, 0.3, 0], [0, 0.42, 0.5], [0, 0.32, 0.95]], 0.03, 8, 16), ir));
  cb.add(M(pipe([[0, -0.25, 0], [0, 0.05, 0.4], [0, 0.32, 0.95]], 0.025, 8, 16), ir));
  cb.add(M(new THREE.TorusGeometry(0.12, 0.018, 8, 18), ir, { at: [0, 0.05, 0.35], rot: [0, Math.PI / 2, 0] }));
  const clock = new THREE.Group();
  for (const s of [-1, 1]) { const c = wallClock(0.55); c.rotation.y = s * Math.PI / 2; c.position.x = s * 0.02; clock.add(c); }
  clock.add(M(cyl(0.58, 0.12, 40), paint('#2c2d34', { roughness: 0.3 }), { rot: [0, 0, Math.PI / 2] }));
  clock.position.set(0, -0.2, 1.0);
  cb.add(clock);
  for (const c of clock.children) if (c.userData.hands) { c.userData.hands.h.rotation.z = -2.1; c.userData.hands.m.rotation.z = -0.5; }
  g.add(at(cb, 1.25, H - 0.1, front));
  return { g, L, D, H };
}
function ticketBooth() {
  const g = new THREE.Group(), W = 1.7, D = 1.6, H = 2.3;
  g.add(M(rbox(W, H, D, 0.03), mapped(boardTex(CREAM, 12, [1, 1]), 0.42), { at: [0, H / 2, 0] }));
  const tr = paint(GREEN);
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.12, H, 0.12, 0.02), tr, { at: [x * W / 2, H / 2, z * D / 2] }));
  g.add(M(rbox(W + 0.1, 0.14, D + 0.1, 0.02), tr, { at: [0, H - 0.07, 0] }), M(rbox(W + 0.08, 0.18, D + 0.08, 0.02), tr, { at: [0, 0.09, 0] }));
  // hipped roof with flared eaves and a ball finial
  g.add(M(lathe([[1.48, 0], [1.42, 0.1], [0.9, 0.5], [0.35, 0.78], [0.12, 0.85], [0, 0.86]], 4), paint(RED, { roughness: 0.3 }), { at: [0, H, 0], rot: [0, Math.PI / 4, 0], scale: [W / 2.0, 1, D / 2.0] }));
  g.add(M(cyl(0.08, 0.25, 12), paint(RED_D), { at: [0, H + 0.95, 0] }), M(new THREE.SphereGeometry(0.12, 14, 10), paint(RED_D), { at: [0, H + 1.15, 0] }));
  // the sign board with a round-topped frame (blank, as in the picture)
  const sg = new THREE.Shape();
  sg.moveTo(-0.75, 0); sg.lineTo(0.75, 0); sg.lineTo(0.75, 0.42); sg.quadraticCurveTo(0, 0.68, -0.75, 0.42); sg.closePath();
  g.add(M(new THREE.ExtrudeGeometry(sg, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), paint(RED_D), { at: [0, H + 0.12, D / 2 + 0.05] }));
  const inner = new THREE.Shape();
  inner.moveTo(-0.64, 0.07); inner.lineTo(0.64, 0.07); inner.lineTo(0.64, 0.38); inner.quadraticCurveTo(0, 0.6, -0.64, 0.38); inner.closePath();
  g.add(M(new THREE.ExtrudeGeometry(inner, { depth: 0.02, bevelEnabled: false }), paint('#f4e7c4'), { at: [0, H + 0.12, D / 2 + 0.15] }));
  // arched ticket window with a counter
  const win = windowUnit(0.9, 0.95); win.position.set(0, 1.45, D / 2 + 0.01); g.add(win);
  g.add(M(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 24, 1, false, -Math.PI / 2, Math.PI), paint(GREEN), { at: [0, 1.95, D / 2 + 0.05], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(1.2, 0.08, 0.36, 0.02), wood('#b0703e', 5, 0.35, 0.8), { at: [0, 0.98, D / 2 + 0.16] }));
  g.add(M(rbox(0.32, 0.14, 0.24, 0.02), wood('#c08a52', 6), { at: [-0.25, 1.1, D / 2 + 0.05] }));
  return g;
}
function waterTower() {
  const g = new THREE.Group(), timber = wood('#8a5532', 51, 0.4, 0.7), legH = 5.6, spread = 1.7, top = 1.15;
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    g.add(M(rbox(0.7, 0.35, 0.7, 0.03), paint('#b8a798', { roughness: 0.5 }), { at: [x * spread, 0.17, z * spread] }));
    g.add(M(pipe([[x * spread, 0.3, z * spread], [x * top, legH, z * top]], 0.12, 6, 2), timber));
  }
  const lerp = (a, b, u) => a + (b - a) * u;
  for (const [u0, u1] of [[0.05, 0.5], [0.5, 0.95]]) {
    const y0 = lerp(0.3, legH, u0), y1 = lerp(0.3, legH, u1), r0 = lerp(spread, top, u0), r1 = lerp(spread, top, u1);
    for (const [ax, az, bx, bz] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) {
      g.add(M(pipe([[ax * r0, y0, az * r0], [bx * r1, y1, bz * r1]], 0.06, 6, 2), timber));
      g.add(M(pipe([[bx * r0, y0, bz * r0], [ax * r1, y1, az * r1]], 0.06, 6, 2), timber));
      g.add(M(pipe([[ax * r1, y1, az * r1], [bx * r1, y1, bz * r1]], 0.07, 6, 2), timber));
    }
  }
  g.add(M(rbox(3.2, 0.2, 3.2, 0.03), timber, { at: [0, legH + 0.1, 0] }));
  // the tank: staves, iron hoops, a conical red roof with a ball
  const R = 1.55, TH = 2.3, ty = legH + 0.2;
  g.add(M(cyl(R, TH, 40), mapped(plankTex('#b9814d', 52, 16, [3, 1]), 0.4), { at: [0, ty + TH / 2, 0] }));
  for (const y of [0.15, 0.85, 1.45, 2.1]) g.add(M(new THREE.TorusGeometry(R + 0.02, 0.035, 8, 48), iron(0.35), { at: [0, ty + y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(lathe([[R + 0.25, 0], [R + 0.18, 0.12], [0.18, 1.15], [0, 1.2]], 16), paint(RED, { roughness: 0.3 }), { at: [0, ty + TH, 0] }));
  g.add(M(new THREE.SphereGeometry(0.2, 16, 12), paint(RED_D), { at: [0, ty + TH + 1.35, 0] }));
  // the spout: a pipe leaving the tank toward +x, curving down, with a counterweight
  const sp = paint('#6e6e74', { roughness: 0.3 });
  g.add(M(pipe([[R - 0.1, ty + 0.9, 0], [R + 0.5, ty + 0.9, 0], [R + 1.05, ty + 0.75, 0], [R + 1.25, ty + 0.3, 0], [R + 1.3, ty - 0.15, 0]], 0.13, 12, 40), sp));
  g.add(M(cyl(0.16, 0.12, 14), sp, { at: [R + 1.3, ty - 0.2, 0] }));
  g.add(M(rbox(0.3, 0.3, 0.3, 0.03), sp, { at: [R + 0.3, ty + 1.2, 0] }));
  return g;
}
function stickmanAt(cast, p) {
  const s = makeStickman({ costume: { kind: 'plain', color: '#2a2a32' }, hairColor: '#1c1820' });
  return cast.add('traveller', s, { at: p, yaw: 0.25, face: 'calm' });
}

export function buildStation() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  // ground: grass, a dirt path from the steps toward the camera's left, far hills
  g.add(M(new THREE.PlaneGeometry(400, 400), mapped(grassTex(11, '#93c15a', [160, 160]), 0.85), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const path = new THREE.Shape();
  path.moveTo(PX0 - 1.6, -4.6); path.quadraticCurveTo(PX0 - 4.5, -3.2, PX0 - 10, 1.0); path.lineTo(PX0 - 9.2, 2.6); path.quadraticCurveTo(PX0 - 3.5, -1.2, PX0 - 1.4, -2.2); path.closePath();
  const pg = new THREE.ShapeGeometry(path, 16); pg.rotateX(Math.PI / 2);
  g.add(M(pg, mapped(dirtTex(6, [0.3, 0.3]), 0.95), { at: [0, 0.012, 0], cast: false, scale: [1, -1, 1] }));
  for (const [x, z, s, sd] of [[-20, -120, 40, 1], [40, -140, 50, 2], [110, -120, 45, 3], [170, -90, 50, 4], [230, -40, 55, 5], [-80, -150, 50, 6]]) {
    g.add(M(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), matte(['#8fb866', '#82ad5c', '#99c070'][sd % 3], 0.95), { at: [x, -0.5, z], scale: [s * 1.6, s * 0.3, s * 0.6], cast: false }));
  }
  const far = rng(81);
  for (let i = 0; i < 46; i++) g.add(at(bush(1.2 + far() * 1.4, 200 + i), -60 + far() * 140, 0, -40 - far() * 60));

  // a few soft clouds, far off
  const cr = rng(91);
  for (const [x, y, z, sc] of [[60, 30, -230, 1.3], [160, 36, -170, 1.1], [100, 22, -250, 0.9]]) {
    const cl = new THREE.Group();
    for (let i = 0; i < 9; i++) cl.add(M(new THREE.SphereGeometry(5 + cr() * 4, 20, 14), matte('#ffffff', 0.9, { fog: false }), { at: [(i - 4) * 4.2 + cr() * 2, cr() * 3 + (4 - Math.abs(i - 4)) * 1.2, cr() * 3], cast: false }));
    cl.scale.set(sc, sc * 0.55, sc * 0.6);
    g.add(at(cl, x, y, z));
  }
  g.add(track());
  g.add(platform());
  const st = stationBuilding();
  g.add(at(st.g, -1.6, PH, -5.95));
  g.add(at(ticketBooth(), -7.7, PH, -3.9));
  g.add(at(waterTower(), 10.2, PH, -10.6, -1.0));
  // ground under the tower: the platform's back apron extends there
  g.add(M(rbox(6.5, PH, 4.4, 0.03), mapped(stoneTex(13, [3, 0.5]), 0.75), { at: [10.2, PH / 2, -10.3] }));
  g.add(M(rbox(6.3, 0.04, 4.2, 0.02), mapped(slabTex(14, [2.5, 1.8]), 0.4), { at: [10.2, PH + 0.02, -10.3] }));

  // platform dressing
  const on = (obj, x, z, ry = 0) => { g.add(at(obj, x, PH, z, ry)); return obj; };
  on(bench(1.9), -4.0, -3.55);
  on(bench(1.9), 4.0, -3.35);
  on(lampPost(3.25), -6.2, -2.95);
  on(lampPost(3.25), 5.6, -3.0);
  on(lampPost(3.25), 11.8, -3.3);
  on(barrel(0.9, 0.32, 1), -6.2, -4.6);
  on(barrel(0.9, 0.32, 2), -5.55, -4.85, 1);
  on(barrel(0.8, 0.28, 3), -5.75, -4.15, 2);
  on(luggageCart(), 8.0, -3.9, -0.15);
  on(crateBox(0.7, 1), 7.3, -6.6, 0.2);
  on(crateBox(0.6, 2), 8.1, -6.9, -0.1);
  on(crateBox(0.5, 3), 7.45, -6.55 + 0.02, 0.4).position.y = PH + 0.56;
  on(crateBox(0.55, 4), 4.6, -7.0, 0.3);
  on(barrel(0.75, 0.26, 4), 8.9, -7.2);
  on(barrel(0.75, 0.26, 5), 9.4, -6.8, 1);
  // fences: along the back of the platform at the right, and down the left side by the booth
  on(fence(10.5), 2.2, -7.95);
  g.add(at(fence(6.5), -13.5, 0, -8.9));
    // trees, bushes, rocks
  g.add(at(roundTree(8.5, 3), -8, 0, -14));
  g.add(at(roundTree(7, 7), 5, 0, -17));
  g.add(at(roundTree(6, 9), 18, 0, -18));
  g.add(at(roundTree(7.5, 11), -15, 0, -9));
  for (const [x, z, s, sd] of [[-12.2, -4.5, 1.6, 1], [-8.0, 5.0, 1.0, 2], [-10.6, -8.5, 1.8, 3], [-3.0, 2.9, 1.0, 4], [-13.5, 7.5, 0.9, 5], [-4, -9.2, 1.4, 6], [12.8, -7.3, 1.3, 7], [16, -2, 1.6, 8]]) g.add(at(bush(s, sd), x, 0, z));
  for (const [x, z, s, sd] of [[-12.6, -1.2, 0.5, 1], [-9.8, 6.0, 0.45, 2], [-5.0, 4.2, 0.5, 3], [-15.2, 3.4, 0.4, 4]]) g.add(at(rock(s, sd), x, 0, z));
  const keep = (x, z) => Math.abs(z) > 2.6 && x * x + z * z < 900 && !(z < -2 && x > PX0 - 1 && x < PX1 + 0.5) && !(x < PX0 - 0.5 && x > PX0 - 7 && z > -2.5 && z < 10);
  const tf = tufts([-60, -40, 60, 40], 9000, 12, keep, ['#86c454', '#74b34a', '#98d062', '#6aa848']); tf.scale.set(0.7, 0.45, 0.7); g.add(tf);

  stickmanAt(cast, [-0.1, PH, -3.9]);

  // the one flight: from Codex's viewpoint (front-left, high), a slow push toward the platform
  const LOOK = [-4.6, 2.3, -3.0];
  const shots = [{
    name: 'station', from: 0, to: 4, in: 'cut',
    mood: sunAt({ ...MOOD.DAY, sun: '#ffe2b4', sunI: 2.6, top: '#4f8fd8', hor: '#cfe6f6', sat: 1.02 }, 48, 40), shadow: 40, hazeD: 0.0022,
    pos: [[-23.9, 8.5, 9.5], [-23.0, 8.2, 9.0]],
    look: [LOOK, [-4.4, 2.3, -3.0]],
    fov: [44, 43], focusOn: [-0.1, 1.4, -3.9], K: 25, band: 0.05, pace: 'push',
  }];
  return { g, cast, shots, update(t) { cast.update(t); } };
}
