// SVG experiment, version 2: the village station rebuilt to match the user's SVG (../station.svg), starting from
// version 1's parts. Sizes and proportions come from the SVG's named groups (bboxes.txt); the SVG is one perspective
// drawing like the picture, so positions and the camera are still matched by eye.
// Layout, in metres: the track runs along x at z = 0; the camera stands on the +z side, front-left and high.
// The platform is behind the track (z < 0); the station building, booth and water tower stand on or behind it.
import * as THREE from 'three';
import { paint, matte, mapped, metal, iron, steel, brass, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, tufts, grassTex, plankTex, rng } from '@kit/toy/parts.js';
import { wood, wallClock, OAK, PINE, WALNUT } from '@kit/toy/furniture.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeStickman, makeCast } from '@kit/actor';

const PH = 0.95;              // platform top
const PZ0 = -3.2, PZ1 = -10.6;  // platform front edge and back (the SVG leaves a grass strip and posts before the track)
const PX0 = -9.6, PX1 = 13;   // platform ends
const GAUGE = 1.0;             // the SVG's track is narrow: short sleepers, rails near their ends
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
// The SVG's track: a low bed of pale cobbles, short warm-orange sleepers, flat brown rails near their ends.
function track() {
  const g = new THREE.Group(), L = 90, SL = 1.6;
  g.add(M(rbox(L, 0.12, SL + 0.3, 0.04), mapped(gravelTex(5, [L / 3, 1]), 0.9), { at: [0, 0.06, 0], cast: false }));
  const r = rng(31);
  g.add(scatter(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 9000, (i, d) => {
    const s = 0.045 + r() * 0.03;
    d.position.set(-40 + r() * 70, 0.12 + s * 0.2, (r() - 0.5) * (SL + 0.1));
    d.rotation.set(r() * 6, r() * 6, r() * 6);
    d.scale.set(s, s * 0.55, s);
  }, { colors: ['#9b9ca4', '#b3b4bb', '#8a8b94', '#c4c4ca'] }));
  const sl = wood('#c77a42', 41, 0.4, 0.75);
  g.add(scatter(rbox(0.42, 0.11, SL, 0.03), sl, Math.round(L / 0.85), (i, d) => { d.position.set(-L / 2 + i * 0.85, 0.17, 0); }, { cast: true }));
  const rail = paint('#9a5a36', { roughness: 0.35 });
  for (const s of [-1, 1]) {
    g.add(M(rbox(L, 0.1, 0.12, 0.02), rail, { at: [0, 0.275, s * GAUGE / 2] }));
    g.add(M(rbox(L, 0.03, 0.08, 0.01), metal('#c08a66', 0.25), { at: [0, 0.335, s * GAUGE / 2] }));
  }
  return g;
}
// white timber posts with pointed tops (the SVG's posts between the platform and the track, and the gate posts)
function post(h = 1.2) {
  const g = new THREE.Group(), p = paint('#f2e8d0');
  g.add(M(rbox(0.13, h, 0.13, 0.02), p, { at: [0, h / 2, 0] }));
  g.add(M(new THREE.ConeGeometry(0.095, 0.16, 4), p, { at: [0, h + 0.08, 0], rot: [0, Math.PI / 4, 0] }));
  return g;
}
function platform() {
  const g = new THREE.Group(), len = PX1 - PX0, dep = PZ0 - PZ1, cx = (PX0 + PX1) / 2, cz = (PZ0 + PZ1) / 2;
  const st = stoneTex(3, [len / 2.2, 1]);
  g.add(M(rbox(len, PH - 0.12, dep, 0.02), mapped(st, 0.75), { at: [cx, (PH - 0.12) / 2, cz] }));
  const st2 = stoneTex(7, [dep / 2.2, 1]);
  g.add(M(new THREE.PlaneGeometry(dep, PH - 0.12), mapped(st2, 0.75), { at: [PX0 - 0.005, (PH - 0.12) / 2, cz], rot: [0, -Math.PI / 2, 0] }));
  g.add(M(rbox(len, 0.12, dep - 0.5, 0.02), mapped(slabTex(4, [len / 2.4, (dep - 0.5) / 2.4]), 0.4), { at: [cx, PH - 0.06, cz - 0.25] }));
  const cop = paint('#d8c8b6', { roughness: 0.42 });
  const n = Math.round(len / 1.1);
  g.add(scatter(rbox(1.07, 0.16, 0.6, 0.03), cop, n, (i, d) => { d.position.set(PX0 + (i + 0.5) * (len / n), PH - 0.05, PZ0 - 0.28); }, { cast: true }));
  g.add(M(rbox(len - 0.1, 0.012, 0.09, 0.004), paint('#e8c545'), { at: [cx, PH + 0.02, PZ0 - 0.72] }));
  // the SVG's steps: at the front-left corner, coming down toward the viewer (+z) onto the path
  for (let k = 0; k < 3; k++) {
    const h = PH - (k + 1) * 0.25;
    g.add(M(rbox(2.0, h, 0.42, 0.03), paint('#c9bcae', { roughness: 0.5 }), { at: [PX0 + 1.6, h / 2, PZ0 + 0.21 + k * 0.42] }));
  }
  return g;
}
// The SVG's building: nearly square front, a steep roof (about 50 degrees), a tall door 1.34 times the visitor's height.
function stationBuilding() {
  const g = new THREE.Group(), L = 5.6, D = 4.0, H = 2.9, rise = 2.3, OV = 0.45;
  const walls = mapped(boardTex(CREAM, 16, [L / 2.8, 1]), 0.42);
  g.add(M(rbox(L, H, D, 0.03), walls, { at: [0, H / 2, 0] }));
  g.add(M(rbox(L + 0.06, 0.22, D + 0.06, 0.02), mapped(stoneTex(9, [3, 0.3]), 0.7), { at: [0, 0.11, 0] }));
  const tr = paint(GREEN);
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.16, H, 0.16, 0.02), tr, { at: [x * L / 2, H / 2, z * D / 2] }));
  for (const z of [-1, 1]) g.add(M(rbox(L + 0.1, 0.18, 0.1, 0.02), tr, { at: [0, H - 0.09, z * (D / 2 + 0.02)] }));
  // curled eave brackets on the front, as drawn
  for (const x of [-L / 2 + 0.35, -0.2, L / 2 - 0.35]) {
    g.add(M(pipe([[x, H - 0.05, D / 2 + 0.4], [x, H - 0.2, D / 2 + 0.25], [x, H - 0.5, D / 2 + 0.12], [x, H - 0.72, D / 2 + 0.04]], 0.05, 8, 16), tr));
    g.add(M(new THREE.TorusGeometry(0.08, 0.035, 8, 16), tr, { at: [x, H - 0.72, D / 2 + 0.1], rot: [0, Math.PI / 2, 0] }));
  }
  const rf = roof(L, D, rise, { overhang: OV });
  rf.position.y = H;
  g.add(rf);
  for (const s of [-1, 1]) { const gb = gable(D, rise); gb.rotation.y = s * Math.PI / 2; gb.position.set(s * (L / 2 - 0.06), H, 0); g.add(gb); }
  // green bargeboards along the left gable, a corner trim up its middle
  const sl = Math.hypot(D / 2 + OV, rise) + 0.1;
  for (const s of [-1, 1]) g.add(M(rbox(0.12, 0.18, sl, 0.02), tr, { at: [-L / 2 - OV - 0.04, H + rise / 2 - 0.05, s * (D / 4 + OV / 2)], rot: [s * Math.atan2(rise, D / 2 + OV), 0, 0] }));
  g.add(M(rbox(0.1, rise * 0.7, 0.1, 0.02), tr, { at: [-L / 2 - 0.08, H + rise * 0.35, 0] }));
  const ch = new THREE.Group(), brick = paint('#c0613f', { roughness: 0.5 });
  ch.add(M(rbox(0.7, 1.4, 0.7, 0.02), brick, { at: [0, 0.7, 0] }));
  for (let k = 0; k < 6; k++) ch.add(M(rbox(0.72, 0.025, 0.72, 0.005), matte('#e2cfb2', 0.8), { at: [0, 0.2 + k * 0.2, 0] }));
  ch.add(M(rbox(0.84, 0.14, 0.84, 0.02), paint('#d9a77c'), { at: [0, 1.45, 0] }));
  ch.add(M(rbox(0.56, 0.22, 0.56, 0.02), paint('#c98a5e'), { at: [0, 1.62, 0] }));
  g.add(at(ch, -0.9, H + rise * 0.6, -0.2));
  // front (+z): a tall window, the tall door, a narrower window half behind the clock; the gable end is blank
  const front = D / 2 + 0.01;
  g.add(at(windowUnit(0.95, 1.6), -1.45, 1.45, front));
  g.add(at(door(1.05, 2.35), 0.45, 0.02, front));
  g.add(at(windowUnit(0.75, 1.35), 1.95, 1.55, front));
  // the clock: a dark bracket under a small hood at the eave, a big double clock turned toward the viewer
  const cb = new THREE.Group(), ir = paint('#3a2f2c', { roughness: 0.3 });
  cb.add(M(rbox(0.14, 0.6, 0.1, 0.02), ir, { at: [0, 0, 0] }));
  cb.add(M(pipe([[0, 0.25, 0], [0, 0.38, 0.5], [0, 0.3, 1.0]], 0.035, 8, 16), ir));
  cb.add(M(pipe([[0, -0.25, 0], [0, 0.0, 0.45], [0, 0.3, 1.0]], 0.03, 8, 16), ir));
  cb.add(M(rbox(0.5, 0.06, 1.3, 0.02), paint('#9a4a34'), { at: [0, 0.48, 0.55], rot: [0.12, 0, 0] }));
  const clock = new THREE.Group();
  for (const s of [-1, 1]) { const c = wallClock(0.5); c.rotation.y = s * Math.PI / 2; c.position.x = s * 0.02; clock.add(c); }
  clock.add(M(cyl(0.53, 0.12, 40), paint('#6b4a2e', { roughness: 0.3 }), { rot: [0, 0, Math.PI / 2] }));
  for (const c of clock.children) if (c.userData.hands) { c.userData.hands.h.rotation.z = -2.0; c.userData.hands.m.rotation.z = -1.9; }
  clock.rotation.y = 0.64;
  clock.position.set(0, -0.28, 1.05);
  cb.add(clock);
  g.add(at(cb, 1.35, H - 0.05, front));
  return { g, L, D, H };
}
// The SVG's booth: a low hipped roof with straight sides and a finial, a red sign band under it, an arched window.
function ticketBooth() {
  const g = new THREE.Group(), W = 1.9, D = 1.8, H = 2.5;
  g.add(M(rbox(W, H, D, 0.03), mapped(boardTex(CREAM, 12, [1, 1]), 0.42), { at: [0, H / 2, 0] }));
  const tr = paint(GREEN);
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.13, H, 0.13, 0.02), tr, { at: [x * W / 2, H / 2, z * D / 2] }));
  g.add(M(rbox(W + 0.08, 0.2, D + 0.08, 0.02), tr, { at: [0, 0.1, 0] }));
  // sign band: red frame round a cream panel, on all four sides under the eaves
  g.add(M(rbox(W + 0.16, 0.42, D + 0.16, 0.02), paint(RED_D), { at: [0, H - 0.17, 0] }));
  g.add(M(rbox(W - 0.2, 0.26, 0.02, 0.01), paint('#f6ead0'), { at: [0, H - 0.17, D / 2 + 0.09] }));
  g.add(M(rbox(0.02, 0.26, D - 0.2, 0.01), paint('#f6ead0'), { at: [-W / 2 - 0.09, H - 0.17, 0] }));
  // hipped roof: straight-sided pyramid with an overhang
  g.add(M(new THREE.ConeGeometry(1.0, 0.9, 4, 1), paint(RED, { roughness: 0.55, clearcoat: 0.3, envMapIntensity: 0.6 }), { at: [0, H + 0.04 + 0.45, 0], rot: [0, Math.PI / 4, 0], scale: [(W + 0.7) / 1.414, 1, (D + 0.7) / 1.414] }));
  g.add(M(cyl(0.05, 0.3, 10), paint('#8a5a34'), { at: [0, H + 0.95, 0] }), M(new THREE.SphereGeometry(0.13, 14, 10), paint('#c7773e'), { at: [0, H + 1.15, 0] }));
  // arched window with a wide sill counter
  const win = windowUnit(1.0, 1.05); win.position.set(0, 1.4, D / 2 + 0.01); g.add(win);
  g.add(M(new THREE.CylinderGeometry(0.56, 0.56, 0.08, 24, 1, false, -Math.PI / 2, Math.PI), paint(GREEN), { at: [0, 1.95, D / 2 + 0.05], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(1.3, 0.09, 0.38, 0.02), paint('#d9a466'), { at: [0, 0.86, D / 2 + 0.17] }));
  return g;
}
// The SVG's water tower: four straight timber legs, X braces, a staved tank with two bands, a low red pyramid roof.
function waterTower() {
  const g = new THREE.Group(), timber = wood('#c08348', 51, 0.4, 0.7), legH = 5.2, sp = 1.5, top = 1.25;
  g.add(M(rbox(4.0, 0.3, 4.0, 0.04), paint('#c9bcae', { roughness: 0.5 }), { at: [0, 0.15, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(pipe([[x * sp, 0.3, z * sp], [x * top, legH, z * top]], 0.15, 4, 2), timber));
  const lerp = (a, b, u) => a + (b - a) * u, R = (u) => lerp(sp, top, u), Y = (u) => lerp(0.3, legH, u);
  for (const [ax, az, bx, bz] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) {
    for (const [u0, u1] of [[0.12, 0.55], [0.55, 0.98]]) {
      g.add(M(pipe([[ax * R(u0), Y(u0), az * R(u0)], [bx * R(u1), Y(u1), bz * R(u1)]], 0.08, 4, 2), timber));
      g.add(M(pipe([[bx * R(u0), Y(u0), bz * R(u0)], [ax * R(u1), Y(u1), az * R(u1)]], 0.08, 4, 2), timber));
    }
    g.add(M(pipe([[ax * R(0.55), Y(0.55), az * R(0.55)], [bx * R(0.55), Y(0.55), bz * R(0.55)]], 0.1, 4, 2), timber));
  }
  g.add(M(rbox(3.3, 0.24, 3.3, 0.03), paint('#8a5a34'), { at: [0, legH + 0.12, 0] }));
  const RT = 1.6, TH = 2.0, ty = legH + 0.24;
  g.add(M(cyl(RT, TH, 40), mapped(plankTex('#d39555', 52, 18, [3, 1]), 0.4), { at: [0, ty + TH / 2, 0] }));
  for (const y of [0.25, TH - 0.25]) g.add(M(new THREE.TorusGeometry(RT + 0.02, 0.05, 8, 48), paint('#6b4632'), { at: [0, ty + y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(3.3, 0.2, 3.3, 0.03), paint('#8a5a34'), { at: [0, ty + TH + 0.1, 0] }));
  g.add(M(new THREE.ConeGeometry(1, 0.75, 4, 1), paint(RED, { roughness: 0.55, clearcoat: 0.3, envMapIntensity: 0.6 }), { at: [0, ty + TH + 0.2 + 0.375, 0], rot: [0, Math.PI / 4, 0], scale: [3.0, 1, 3.0] }));
  g.add(M(new THREE.SphereGeometry(0.2, 16, 12), paint('#c7773e'), { at: [0, ty + TH + 1.1, 0] }));
  const spc = paint('#8f8a86', { roughness: 0.3 });
  g.add(M(pipe([[RT - 0.1, ty + 0.5, 0], [RT + 0.6, ty + 0.55, 0], [RT + 1.15, ty + 0.4, 0], [RT + 1.3, ty - 0.1, 0], [RT + 1.3, ty - 0.5, 0]], 0.13, 12, 40), spc));
  g.add(M(cyl(0.17, 0.14, 14), spc, { at: [RT + 1.3, ty - 0.55, 0] }));
  g.add(M(cyl(0.03, 0.6, 6), spc, { at: [RT + 0.2, ty + 0.95, 0] }));
  return g;
}
// The SVG's short dark platform lamps (three of them): a stubby post, a bellied iron body, a small cap.
function stubLamp(h = 1.6) {
  const g = new THREE.Group(), ir = paint('#3a2f2c', { roughness: 0.3 });
  g.add(M(lathe([[0.2, 0], [0.2, 0.1], [0.13, 0.16], [0.09, 0.3]], 20), ir));
  g.add(M(cyl(0.065, h - 0.75, 14), ir, { at: [0, 0.3 + (h - 0.75) / 2, 0] }));
  g.add(M(lathe([[0.06, 0], [0.2, 0.12], [0.22, 0.3], [0.16, 0.42], [0.08, 0.46], [0, 0.48]], 20), ir, { at: [0, h - 0.45, 0] }));
  g.add(M(new THREE.TorusGeometry(0.2, 0.03, 8, 20), metal('#b08a5a', 0.3), { at: [0, h - 0.27, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.SphereGeometry(0.05, 10, 8), ir, { at: [0, h + 0.06, 0] }));
  return g;
}
// a wooden slatted litter bin with iron hoops, open top
function litterBin(h = 0.85, r = 0.33) {
  const g = new THREE.Group();
  g.add(M(lathe([[r * 0.9, 0], [r, h], [r * 0.95, h], [r * 0.85, 0.04]], 26), mapped(plankTex('#c88a4c', 7, 12, [3, 1]), 0.5, { side: THREE.DoubleSide })));
  g.add(M(cyl(r * 0.88, 0.04, 26), paint('#6e4a2c'), { at: [0, 0.02, 0] }));
  for (const y of [0.18, h - 0.12]) g.add(M(new THREE.TorusGeometry(r * (0.9 + (y / h) * 0.1) + 0.01, 0.025, 6, 30), paint('#4a3a32'), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
// a single dark iron platform chair
function chair() {
  const g = new THREE.Group(), ir = paint('#3a2f2c', { roughness: 0.3 });
  g.add(M(rbox(0.5, 0.06, 0.48, 0.02), ir, { at: [0, 0.46, 0] }));
  g.add(M(rbox(0.5, 0.5, 0.05, 0.03), ir, { at: [0, 0.74, -0.24], rot: [-0.12, 0, 0] }));
  for (const x of [-0.21, 0.21]) for (const z of [-0.2, 0.2]) g.add(M(cyl(0.025, 0.46, 8), ir, { at: [x, 0.23, z] }));
  return g;
}
// the SVG's small trolley: a box wagon on four small wheels with a crate on it
function trolley() {
  const g = new THREE.Group();
  g.add(M(rbox(0.95, 0.5, 0.65, 0.03), mapped(plankTex('#cf9250', 23, 5), 0.45), { at: [0, 0.48, 0] }));
  for (const x of [-0.32, 0.32]) for (const s of [-1, 1]) g.add(M(cyl(0.12, 0.05, 16), paint('#3a2f2c'), { at: [x, 0.12, s * 0.34], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(1.0, 0.06, 0.7, 0.02), paint('#8a5a34'), { at: [0, 0.22, 0] }));
  return g;
}
function stickmanAt(cast, p) {
  const s = makeStickman({ costume: { kind: 'plain', color: '#2a2a32' }, hairColor: '#1c1820' });
  return cast.add('traveller', s, { at: p, yaw: 0.25, face: 'calm' });
}

export function buildStation() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  // ground: yellow-green grass as the SVG paints it, a dirt path from the steps to the bottom-left, low far hills
  g.add(M(new THREE.PlaneGeometry(400, 400), mapped(grassTex(11, '#a7c04c', [160, 160]), 0.85), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const path = new THREE.Shape();
  path.moveTo(PX0 + 0.5, PZ0 + 1.3); path.quadraticCurveTo(PX0 - 1.5, PZ0 + 1.0, PX0 - 5.5, PZ0 + 2.2); path.lineTo(PX0 - 5.0, PZ0 + 3.4); path.quadraticCurveTo(PX0 - 1.0, PZ0 + 2.4, PX0 + 2.8, PZ0 + 1.4); path.closePath();
  const pg = new THREE.ShapeGeometry(path, 16); pg.rotateX(Math.PI / 2);
  g.add(M(pg, mapped(dirtTex(6, [0.3, 0.3]), 0.95), { at: [0, 0.012, 0], cast: false, scale: [1, -1, 1] }));
  for (const [x, z, s, sd] of [[-20, -120, 40, 1], [40, -140, 50, 2], [110, -120, 45, 3], [170, -90, 50, 4], [230, -40, 55, 5], [-80, -150, 50, 6]]) {
    g.add(M(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), matte(['#a3c46a', '#94b85e', '#b0cc78'][sd % 3], 0.95), { at: [x * 1.5, -0.5, z * 1.6], scale: [s * 1.8, s * 0.12, s * 0.6], cast: false }));
  }
  const far = rng(81);
  for (let i = 0; i < 46; i++) g.add(at(bush(1.0 + far() * 1.2, 200 + i), -60 + far() * 160, 0, -45 - far() * 70));
  const cr = rng(91);
  for (const [x, y, z, sc] of [[60, 30, -230, 1.3], [160, 36, -170, 1.1], [100, 22, -250, 0.9]]) {
    const cl = new THREE.Group();
    for (let i = 0; i < 9; i++) cl.add(M(new THREE.SphereGeometry(5 + cr() * 4, 20, 14), matte('#ffffff', 0.9, { fog: false }), { at: [(i - 4) * 4.2 + cr() * 2, cr() * 3 + (4 - Math.abs(i - 4)) * 1.2, cr() * 3], cast: false }));
    cl.scale.set(sc, sc * 0.55, sc * 0.6);
    g.add(at(cl, x, y, z));
  }

  g.add(track());
  g.add(platform());
  // the white posts between the platform and the track, and the three gate posts at the left end
  for (let x = -5.5; x <= 14; x += 2.7) g.add(at(post(1.1), x, 0, -2.2));
  for (const [x, z, h] of [[-9.25, -5.6, 1.4], [-9.3, -5.0, 1.2], [-9.35, -4.4, 1.15]]) g.add(at(post(h), x, PH, z));
  const st = stationBuilding();
  g.add(at(st.g, -2.0, PH, -8.0, -0.3));          // front turned 17 degrees toward the viewer, as the SVG draws it
  g.add(at(ticketBooth(), -7.9, PH, -6.6, -0.45));   // station-front-gate (the booth)
  const tw = at(waterTower(), 14.5, 0, -10.0, -1.0); tw.scale.setScalar(0.8); g.add(tw);

  // platform dressing, placed from the SVG's groups
  const on = (obj, x, z, ry = 0) => { g.add(at(obj, x, PH, z, ry)); return obj; };
  // positions: each SVG group's footprint cast onto the platform under this camera (tools/place_by_screen.py)
  on(lampPost(3.6), -7.15, -4.55);               // foreground-lamp: the one tall lamp, in front of the booth
  on(stubLamp(1.9), -6.5, -4.0);                 // station-fixtures lamp 14, beside the bin
  on(stubLamp(1.75), 1.7, -4.9);                 // lamp 15, by the far bench
  on(stubLamp(1.6), 7.3, -4.0);                  // lamp 16, at the far end
  on(litterBin(), -5.2, -5.3);                   // litter-bin
  on(bench(1.9), -3.4, -5.3, -0.3);              // bench 17
  stickmanAt(cast, [-1.6, PH, -5.0]);            // station-visitor
  on(chair(), 0.8, -5.2, -0.3);                  // benchEnd 19: the single chair
  on(bench(1.3), 2.9, -4.6, -0.1);               // bench 20
  on(luggageCart(), 4.4, -4.2, -0.15);           // hand-truck
  on(trolley(), 3.8, -6.5, 0.1);                 // station-trolley
  on(fence(11.5), 1.8, -7.2);                    // rear-fence
  // trees, bushes, rocks: from the SVG's trees, foreground-garden and foreground-shrubs groups
  g.add(at(roundTree(9, 3), -8, 0, -17));
  g.add(at(roundTree(7, 7), 6, 0, -19));
  // foreground-garden and foreground-shrubs clusters, and the three rocks, cast onto the ground the same way
  for (const [x, z, s, sd] of [[-10.3, -6.0, 1.0, 1], [-10.4, -7.4, 1.2, 2], [-4.7, 1.3, 0.95, 4], [-10.4, 3.4, 1.0, 5], [-14.3, -0.4, 0.6, 6], [-11.5, -9.5, 1.4, 3], [9, -12, 1.4, 7]]) g.add(at(bush(s, sd), x, 0, z));
  for (const [x, z, s, sd] of [[-6.6, 1.5, 0.4, 1], [-10.8, 2.4, 0.5, 2], [-9.5, -5.1, 0.3, 3]]) g.add(at(rock(s, sd), x, 0, z));
  const keep = (x, z) => Math.abs(z) > 1.3 && x * x + z * z < 900 && !(z < -2.8 && x > PX0 - 1 && x < PX1 + 0.5);
  const tf = tufts([-60, -40, 60, 40], 6000, 12, keep, ['#b0c658', '#9cba4a', '#c0d468', '#92b043']); tf.scale.set(0.7, 0.45, 0.7); g.add(tf);


  const LOOK = [-5.0, 2.5, -3.8];
  const shots = [{
    name: 'station', from: 0, to: 4, in: 'cut',
    mood: sunAt({ ...MOOD.DAY, sun: '#fff0d0', sunI: 2.4, top: '#3f8ff0', hor: '#bfe0fb', sat: 0.98, envI: 1.1 }, 40, 42), shadow: 40, hazeD: 0.0018,
    pos: [[-23.9, 8.5, 8.9], [-23.0, 8.2, 8.4]],
    look: [LOOK, [-4.8, 2.5, -3.8]],
    fov: [36.5, 36], focusOn: [-1.6, 1.4, -5.0], K: 20, band: 0.05, pace: 'push',
  }];
  return { g, cast, shots, update(t) { cast.update(t); } };
}
