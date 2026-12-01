// 044 props: the lamps (Stephenson's, first and better; Davy's gauze lamp; a candle), the mine (rock, coal, timber
// sets, rails, tubs, picks, the roof crack and its gas), the pithead (headframe, corf, engine house, coal heaps,
// lamp cabin) and the engine room (a winding engine). Everything is geometry and canvas textures made in code.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, copper, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, rng, plankTex, signTex } from '@kit/toy/parts.js';
import { smoke } from '@kit/toy/fx.js';

export { M, G, at, rbox, cyl, lathe, pipe, band, rng, plankTex, signTex };
export const TAU = Math.PI * 2;
export const FONT = 'Poppins, "Arial Black", sans-serif';
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const sm = (x) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---- people (1815) ----
export const STEPH = { costume: { kind: 'suit', jacket: '#3e5a3a', shirt: '#f4efe2', tie: '#f4efe2', square: '#e9d9a8' }, hat: 'topper', hatOpt: { color: '#2a2228', band: '#6a4a2a' }, hair: 'short', hairColor: '#6a4428' };
export const PITMAN = { costume: { kind: 'overalls', denim: '#6a5a4a', shirt: '#d9c9a8', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#4a4038', band: '#2a2420' }, hairColor: '#3a2a20', moustache: true, wrinkles: true };
export const MINER1 = { costume: { kind: 'overalls', denim: '#4f6a8a', shirt: '#e9dcc0', kerchief: '#f0b53a' }, hat: 'cap', hatOpt: { color: '#3a3a44', band: '#2a2420' }, hairColor: '#2b2420' };
export const MINER2 = { costume: { kind: 'overalls', denim: '#7a5a3a', shirt: '#efe6cf', kerchief: '#3f8a6a' }, hat: 'cap', hatOpt: { color: '#5a4636', band: '#2a2420' }, hairColor: '#8a5a2a' };
export const MINER3 = { costume: { kind: 'overalls', denim: '#5a6a4a', shirt: '#e6d6b8', kerchief: '#1981a0' }, hat: 'cap', hatOpt: { color: '#3c3430' }, hairColor: '#4a3020', moustache: true };
// Nicholas Wood, the head viewer (the colliery's manager): a brown suit and a bowler
export const VIEWER = { costume: { kind: 'suit', jacket: '#6a4a32', shirt: '#f1ead8', tie: '#2a3a5a', square: '#e9d9a8' }, hat: 'bowler', hatOpt: { color: '#2a2228' }, hair: 'short', hairColor: '#8a5a2a', moustache: true };
export const DAVY = { costume: { kind: 'suit', jacket: '#2c3f6e', shirt: '#f6f3ec', tie: '#f6f3ec', square: '#c44140' }, hair: 'side', hairColor: '#5a3a24' };

// A held lamp hangs straight down from the hand, whatever the hand's own turn, with a slow small sway.
const _hq = new THREE.Quaternion(), _he = new THREE.Euler();
export const hang = (drop = 0, sway = 1) => (p, lt, t) => {
  p.parent.updateWorldMatrix(true, false);
  p.parent.getWorldQuaternion(_hq).invert();
  const s = new THREE.Quaternion().setFromEuler(_he.set(0.05 * sway * Math.sin(t * 2.1), 0, 0.06 * sway * Math.sin(t * 1.6 + 1)));
  p.quaternion.copy(_hq).multiply(s);
  p.position.set(0, -drop, 0).applyQuaternion(_hq);
};

// ---- flames ----
// A teardrop of light (hot core inside a softer orange skin) that blooms. Scale it to grow, shrink and flicker.
export function flameMesh(h = 0.1) {
  const g = new THREE.Group();
  const drop = (r, hh) => lathe([[0, 0], [r * 0.7, hh * 0.08], [r, hh * 0.28], [r * 0.8, hh * 0.55], [r * 0.35, hh * 0.85], [0, hh]], 16);
  g.add(M(drop(h * 0.3, h), glow('#ff9a3a', 2.6), { cast: false, receive: false }));
  g.add(M(drop(h * 0.17, h * 0.62), glow('#fff0b0', 4.5), { at: [0, h * 0.04, 0], cast: false, receive: false }));
  g.add(M(new THREE.SphereGeometry(h * 0.08, 8, 6), glow('#7ab8ff', 2.2), { at: [0, h * 0.02, 0], cast: false, receive: false }));
  return g;
}
// flicker: a pure function of t (hash of the frame), seed per flame
export const flicker = (t, seed = 1, amt = 0.12) => 1 + amt * (Math.sin(t * 17 + seed) * 0.5 + (hash(Math.round(t * 30) + seed * 31) - 0.5));

// ---- the lamps ----
// Stephenson's lamp. Origin at the top of the carry ring; the lamp hangs below it (about 0.46 m).
// Parts: ring, hook eye, cap with vents and a lip, perforated tin chimney, three guard pillars, glass chimney, wick
// tube and flame, brass collar and bands, oil vessel with rivets, wick pricker; the better lamp adds three air tubes.
// userData.setFlame(k, t): k = 0 (out) to 1 (burning) and above (the flame swells); also drives its light.
export function geordieLamp({ better = false, light = true, lightI = 2.2, seed = 1 } = {}) {
  const g = new THREE.Group(), tin = steel(0.32), br = brass(0.22);
  g.add(M(new THREE.TorusGeometry(0.045, 0.008, 8, 24), br, { at: [0, -0.045, 0] }));
  g.add(M(cyl(0.012, 0.03, 10), br, { at: [0, -0.098, 0] }));
  // cap: a brass cone with a rolled lip and a ring of dark vents
  g.add(M(lathe([[0.0, 0], [0.03, -0.004], [0.075, -0.05], [0.082, -0.058], [0.082, -0.07], [0, -0.07]], 32), br, { at: [0, -0.108, 0] }));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; g.add(M(cyl(0.009, 0.004, 8), matte('#1c1820', 0.6), { at: [Math.cos(a) * 0.06, -0.142, Math.sin(a) * 0.06], rot: [Math.PI / 2 - 0.9 * Math.cos(a) * 0, 0, 0], cast: false })); }
  // perforated tin chimney
  const perf = canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#c3c9cb'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#20202a';
    for (let y = 10; y < h; y += 18) for (let x = (y / 18) % 2 ? 9 : 0; x < w; x += 18) { c.beginPath(); c.arc(x, y, 4.2, 0, TAU); c.fill(); }
  }, { repeat: [3, 1] });
  g.add(M(cyl(0.05, 0.11, 28), new THREE.MeshStandardMaterial({ map: perf, roughness: 0.3, metalness: 0.9 }), { at: [0, -0.235, 0] }));
  g.add(M(band(0.05, 0.016, 0.006), br, { at: [0, -0.29, 0] }));
  // glass chimney between the guard pillars
  g.add(M(lathe([[0.052, 0], [0.056, 0.02], [0.056, 0.13], [0.05, 0.15]], 28), glass('#e8f4f8', 0.28), { at: [0, -0.445, 0], cast: false }));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; g.add(M(cyl(0.006, 0.17, 8), br, { at: [Math.cos(a) * 0.068, -0.375, Math.sin(a) * 0.068] })); }
  // collar, wick tube and flame
  g.add(M(cyl(0.072, 0.022, 32), br, { at: [0, -0.455, 0] }));
  g.add(M(cyl(0.009, 0.03, 10), steel(0.25), { at: [0, -0.43, 0] }));
  const flame = flameMesh(0.075);
  flame.position.set(0, -0.415, 0);
  g.add(flame);
  // oil vessel: a squat brass drum with steel bands and rivets
  g.add(M(lathe([[0, 0], [0.068, 0], [0.074, 0.01], [0.074, 0.07], [0.07, 0.08], [0, 0.08]], 32), paint('#b8862e', { roughness: 0.3, metalness: 0.6 }), { at: [0, -0.545, 0] }));
  for (const y of [-0.535, -0.475]) g.add(M(band(0.074, 0.008, 0.004), steel(0.25), { at: [0, y, 0] }));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.add(M(new THREE.SphereGeometry(0.005, 6, 4), steel(0.3), { at: [Math.cos(a) * 0.077, -0.505, Math.sin(a) * 0.077], cast: false })); }
  // the wick pricker: a little wire with a ring, poking out of the vessel
  g.add(M(cyl(0.0025, 0.05, 6), steel(0.2), { at: [0.05, -0.565, 0.04], rot: [0.3, 0, 0.2] }), M(new THREE.TorusGeometry(0.008, 0.002, 6, 12), steel(0.2), { at: [0.056, -0.59, 0.048] }));
  if (better) for (let i = 0; i < 3; i++) {
    // the better lamp: three small air tubes into the foot of the chimney
    const a = (i / 3) * TAU + 1.0;
    g.add(M(pipe([[Math.cos(a) * 0.09, -0.53, Math.sin(a) * 0.09], [Math.cos(a) * 0.1, -0.49, Math.sin(a) * 0.1], [Math.cos(a) * 0.06, -0.455, Math.sin(a) * 0.06]], 0.007, 8, 12), copper(0.28)));
  }
  ink(g.children[0], 0.006);
  let pl = null;
  if (light) { pl = new THREE.PointLight('#ffb866', lightI, 6, 2); pl.position.set(0, -0.38, 0); g.add(pl); }
  g.userData = {
    flame, light: pl,
    setFlame(k, t) {
      const f = k * flicker(t, seed, 0.1);
      flame.visible = k > 0.02;
      flame.scale.set(Math.max(0.01, 0.7 + 0.3 * k) * (k > 1 ? 1.15 : 1), Math.max(0.01, f), Math.max(0.01, 0.7 + 0.3 * k));
      if (pl) pl.intensity = lightI * Math.min(1.6, f);
    },
  };
  g.userData.setFlame(1, 0);
  return g;
}

// Davy's lamp: a brass foot, a cylinder of wire gauze with a gauze top, three pillars, a brass top plate and ring.
export function davyLamp({ light = true, lightI = 1.6, seed = 4 } = {}) {
  const g = new THREE.Group(), br = brass(0.22);
  g.add(M(new THREE.TorusGeometry(0.04, 0.007, 8, 24), br, { at: [0, -0.04, 0] }));
  g.add(M(cyl(0.05, 0.012, 24), br, { at: [0, -0.09, 0] }));
  const gauze = canvasTex(128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = '#d8dcdc'; c.lineWidth = 2.2;
    for (let x = 0; x <= w; x += 8) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y <= h; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  }, { repeat: [6, 3] });
  const gm = new THREE.MeshStandardMaterial({ map: gauze, transparent: true, alphaTest: 0.3, roughness: 0.35, metalness: 0.8, side: THREE.DoubleSide });
  g.add(M(cyl(0.045, 0.24, 28), gm, { at: [0, -0.22, 0], cast: false }));
  g.add(M(cyl(0.046, 0.06, 28), gm, { at: [0, -0.125, 0], cast: false }));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; g.add(M(cyl(0.005, 0.28, 8), br, { at: [Math.cos(a) * 0.06, -0.24, Math.sin(a) * 0.06] })); }
  g.add(M(cyl(0.065, 0.016, 28), br, { at: [0, -0.375, 0] }));
  g.add(M(lathe([[0, 0], [0.06, 0], [0.064, 0.012], [0.064, 0.06], [0.058, 0.07], [0, 0.07]], 28), paint('#b8862e', { roughness: 0.3, metalness: 0.6 }), { at: [0, -0.455, 0] }));
  g.add(M(band(0.064, 0.008, 0.004), steel(0.25), { at: [0, -0.42, 0] }));
  const flame = flameMesh(0.06);
  flame.position.set(0, -0.36, 0);
  g.add(flame);
  let pl = null;
  if (light) { pl = new THREE.PointLight('#ffb866', lightI, 5, 2); pl.position.set(0, -0.3, 0); g.add(pl); }
  g.userData = {
    flame, light: pl,
    setFlame(k, t) { const f = k * flicker(t, seed, 0.1); flame.visible = k > 0.02; flame.scale.set(0.85, Math.max(0.01, f), 0.85); if (pl) pl.intensity = lightI * f; },
  };
  return g;
}

// A tallow candle stuck in a lump of clay, with its flame and an optional light. Origin at the foot of the clay.
export function candle({ h = 0.12, light = false, lightI = 1.2, seed = 2 } = {}) {
  const g = new THREE.Group();
  g.add(M(new THREE.SphereGeometry(0.045, 10, 8), matte('#9a6a4a', 0.9), { at: [0, 0.015, 0], scale: [1, 0.6, 1] }));
  g.add(M(cyl(0.016, h, 12), matte('#efe3c0', 0.6), { at: [0, h / 2 + 0.02, 0] }));
  g.add(M(new THREE.SphereGeometry(0.02, 8, 6), matte('#efe3c0', 0.6), { at: [0.012, h * 0.6, 0.01], scale: [0.6, 1.4, 0.6] }));
  const flame = flameMesh(0.07);
  flame.position.set(0, h + 0.03, 0);
  g.add(flame);
  let pl = null;
  if (light) { pl = new THREE.PointLight('#ffb060', lightI, 4.5, 2); pl.position.set(0, h + 0.1, 0); g.add(pl); }
  g.userData = { flame, light: pl, update(t) { const f = flicker(t, seed, 0.14); flame.scale.set(1, f, 1); if (pl) pl.intensity = lightI * f; } };
  return g;
}

// ---- rock and coal ----
export function rockTex(seed = 1, base = '#8e7c68', { strata = '#6a5a4c', seam = null, seamY = 0.5, seamH = 0.3, repeat = [1, 1] } = {}) {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const v = r(); c.fillStyle = v < 0.5 ? `rgba(40,30,26,${0.05 + r() * 0.1})` : `rgba(255,240,220,${0.04 + r() * 0.08})`; c.beginPath(); c.ellipse(r() * w, r() * h, 4 + r() * 22, 3 + r() * 10, r() * 3, 0, TAU); c.fill(); }
    c.strokeStyle = strata; c.lineWidth = 3;
    for (let y = 20; y < h; y += 36 + r() * 30) { c.globalAlpha = 0.35 + r() * 0.3; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + (r() - 0.5) * 8); c.stroke(); }
    c.globalAlpha = 1;
    if (seam) {
      const y0 = h * (seamY - seamH / 2), y1 = h * (seamY + seamH / 2);
      c.fillStyle = seam; c.fillRect(0, y0, w, y1 - y0);
      for (let i = 0; i < 260; i++) { c.fillStyle = r() < 0.5 ? 'rgba(150,140,190,0.28)' : 'rgba(10,8,14,0.35)'; const x = r() * w, y = y0 + r() * (y1 - y0); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6 + r() * 20, y + (r() - 0.5) * 10); c.lineTo(x + r() * 10, y + 6 + r() * 10); c.fill(); }
    }
  }, { repeat });
}
// lumps of coal and stone as one instanced mesh: area [x0, z0, x1, z1]
export function lumps(area, n = 200, seed = 3, colors = ['#2a2630', '#3a3440', '#5a5048', '#6e6256'], size = [0.03, 0.12]) {
  const r = rng(seed), [x0, z0, x1, z1] = area;
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.1 }), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const k = size[0] + r() * r() * (size[1] - size[0]);
    p.set(x0 + r() * (x1 - x0), k * 0.4, z0 + r() * (z1 - z0));
    q.setFromEuler(e.set(r() * 6, r() * 6, r() * 6));
    s.set(k * (0.8 + r() * 0.6), k * 0.7, k * (0.8 + r() * 0.6));
    im.setMatrixAt(i, m.compose(p, q, s));
    im.setColorAt(i, c.set(colors[Math.floor(r() * colors.length)]));
  }
  im.castShadow = true; im.receiveShadow = true;
  return im;
}

// A tunnel along z from z0 to z1 (floor y = 0, x from -w/2 to w/2, roof at h). Seen only from inside: the walls face in,
// so a camera beyond an open end sees in. Timber sets (two posts and a cap) every `step`; rails down the middle.
// Walls and roof do not cast shadows, so the sun lights the floor and the people like a soft key.
export function tunnel({ z0 = -10, z1 = 10, w = 2.8, h = 2.4, seed = 1, wall = '#9a8670', roof = '#8a8478', floor = '#7a6a5a', seam = '#2e2a36', seamY = 0.42, step = 1.6, rails = true, sets = true, skip = [], timber = '#9a7e60', post = 0.075 } = {}) {
  const g = new THREE.Group(), len = z1 - z0, zc = (z0 + z1) / 2;
  const wt = rockTex(seed, wall, { seam, seamY, seamH: 0.28, repeat: [len / 3, 1] });
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(len, h), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.7 }), { at: [s * w / 2, h / 2, zc], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(w, len), mapped(rockTex(seed + 5, roof, { strata: '#5e5850', repeat: [1, len / 3] }), 0.75), { at: [0, h, zc], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(w, len), mapped(rockTex(seed + 9, floor, { strata: '#5a4c40', repeat: [1, len / 3] }), 0.92), { at: [0, 0, zc], rot: [-Math.PI / 2, 0, 0], cast: false }));
  const wood = mapped(plankTex(timber, seed + 2, 2), 0.8), dark = matte('#5a4434', 0.85);
  if (sets) for (let z = z0 + step / 2; z < z1; z += step) {
    if (skip.some(([a, b]) => z > a && z < b)) continue;
    for (const s of [-1, 1]) g.add(M(cyl(post, h - 0.05, 9, post + 0.01), wood, { at: [s * (w / 2 - 0.12), (h - 0.05) / 2, z] }));
    g.add(M(rbox(w - 0.05, 0.15, 0.18, 0.03), wood, { at: [0, h - 0.09, z] }));
    for (const s of [-1, 1]) g.add(M(rbox(0.12, 0.08, 0.22, 0.02), dark, { at: [s * (w / 2 - 0.26), h - 0.22, z] })); // wedges
  }
  if (rails) {
    const rail = steel(0.35);
    for (const s of [-1, 1]) g.add(M(rbox(0.05, 0.06, len, 0.01), rail, { at: [s * 0.34, 0.07, zc], cast: false }));
    for (let z = z0 + 0.3; z < z1; z += 0.6) g.add(M(rbox(0.95, 0.05, 0.14, 0.01), dark, { at: [0, 0.025, z], cast: false }));
  }
  return g;
}
// A jagged dark crack as a decal (put it just under the roof, facing down)
export function crackTex(seed = 7) {
  return canvasTex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const r = rng(seed);
    c.strokeStyle = '#120e12'; c.lineCap = 'round'; c.lineJoin = 'round';
    const branch = (x, y, a, len, lw) => {
      c.lineWidth = lw; c.beginPath(); c.moveTo(x, y);
      for (let i = 0; i < len; i++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 12; y += Math.sin(a) * 12; c.lineTo(x, y); if (lw > 3 && r() < 0.18) { c.stroke(); branch(x, y, a + (r() - 0.5) * 2, len / 2, lw * 0.5); c.beginPath(); c.moveTo(x, y); c.lineWidth = lw; } }
      c.stroke();
    };
    branch(20, 128, 0, 20, 12);
  });
}
// Firedamp, made visible: pale green wisps that hiss out of a point and spread along the roof.
export function gasJet({ at = [0, 2.4, 0], from = -Infinity, to = Infinity, rate = 22, drift = [0.25, 0.1], seed = 3, size = [0.08, 0.9], opacity = 0.34, life = 2.4 } = {}) {
  // the colours stay below white so the bloom leaves them as wisps, not lights
  return smoke({ at, from, to, rate, life, rise: 0.05, drift, size, color: ['#b6e6c2', '#7cbf92'], opacity, seed, spread: 0.6, grow: 0.45, shade: 0.05, soft: true });
}

// ---- mine tools ----
export function pick() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.014, 0.62, 8), matte('#a8794a', 0.8), { at: [0, 0.31, 0] }), 0.008));
  g.add(ink(M(pipe([[-0.2, 0.58, 0], [0, 0.64, 0], [0.2, 0.58, 0]], 0.016, 8, 12), iron(0.4)), 0.008));
  return g;
}
export function shovel() {
  const g = new THREE.Group();
  g.add(M(cyl(0.016, 1.0, 8), matte('#a8794a', 0.8), { at: [0, 0.6, 0] }));
  g.add(M(rbox(0.24, 0.3, 0.03, 0.02), iron(0.45), { at: [0, 0.12, 0] }));
  g.add(M(new THREE.TorusGeometry(0.06, 0.012, 6, 14), matte('#a8794a', 0.8), { at: [0, 1.14, 0] }));
  return g;
}
// A coal tub: a planked box on an iron frame with four flanged wheels, heaped with coal.
export function tub({ coal = true, seed = 5 } = {}) {
  const g = new THREE.Group(), wood = mapped(plankTex('#8a5a34', seed, 4), 0.8), ir = iron(0.45);
  g.add(M(rbox(0.75, 0.5, 1.15, 0.03), wood, { at: [0, 0.48, 0] }));
  for (const y of [0.3, 0.68]) g.add(M(rbox(0.78, 0.04, 1.18, 0.01), ir, { at: [0, y, 0] }));
  for (const s of [-1, 1]) for (const z of [-0.4, 0.4]) {
    g.add(M(cyl(0.13, 0.05, 18), ir, { at: [s * 0.34, 0.13, z], rot: [0, 0, Math.PI / 2] }));
    g.add(M(cyl(0.04, 0.07, 10), brass(0.3), { at: [s * 0.37, 0.13, z], rot: [0, 0, Math.PI / 2] }));
  }
  g.add(M(cyl(0.02, 0.2, 8), ir, { at: [0, 0.4, 0.62], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(0.04, 0.012, 6, 12), ir, { at: [0, 0.4, 0.74] }));
  if (coal) { const l = lumps([-0.33, -0.52, 0.33, 0.52], 60, seed, ['#1f1c24', '#2c2834', '#3a3444'], [0.05, 0.12]); l.position.y = 0.68; g.add(l); }
  return g;
}
// A board sign on two nails (canvas text), facing +z.
export function board(lines, w = 1.2, h = 0.5, opt = {}) {
  const g = new THREE.Group();
  g.add(M(rbox(w + 0.06, h + 0.06, 0.04, 0.01), matte('#5a4030', 0.85), { at: [0, 0, -0.02] }));
  g.add(M(new THREE.PlaneGeometry(w, h), mapped(signTex(lines, { w: 512, h: Math.round(512 * h / w), bg: '#efe2c4', fg: '#2a2026', border: '#2a2026', ...opt }), 0.7), { at: [0, 0, 0.002], cast: false }));
  for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) g.add(M(cyl(0.012, 0.03, 8), iron(), { at: [x, h / 2 - 0.05, 0.01], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
// A water bucket and a wooden stool, a pile of timber props, a hanging brattice cloth.
export function bucket(color = '#6a4e34') {
  return G(M(lathe([[0, 0], [0.14, 0], [0.17, 0.26], [0.165, 0.27], [0, 0.01]], 20), mapped(plankTex(color, 3, 6), 0.8)), M(band(0.155, 0.02, 0.006), iron(), { at: [0, 0.07, 0] }), M(band(0.168, 0.02, 0.006), iron(), { at: [0, 0.22, 0] }), M(new THREE.TorusGeometry(0.16, 0.006, 6, 20, Math.PI), iron(), { at: [0, 0.27, 0] }));
}
export function propPile(n = 6, len = 1.8, seed = 4) {
  const r = rng(seed), g = new THREE.Group(), wood = mapped(plankTex('#b08a58', seed, 2), 0.8);
  for (let i = 0; i < n; i++) { const row = i < 3 ? 0 : 1; g.add(M(cyl(0.08, len, 9), wood, { at: [(i % 3 - 1) * 0.17 + row * 0.085, 0.08 + row * 0.15, (r() - 0.5) * 0.2], rot: [Math.PI / 2, 0, 0] })); }
  return g;
}
export function brattice(w = 1.6, h = 2.0, seed = 6) {
  const t = canvasTex(256, 256, (c, ww, hh) => { const r = rng(seed); c.fillStyle = '#8a6a4a'; c.fillRect(0, 0, ww, hh); c.strokeStyle = 'rgba(40,28,20,0.35)'; c.lineWidth = 2; for (let x = 0; x < ww; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, hh); c.stroke(); } for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(30,20,14,0.2)'; c.fillRect(r() * ww, r() * hh, 20, 14); } });
  const geo = new THREE.PlaneGeometry(w, h, 16, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.sin(p.getX(i) * 9));
  geo.computeVertexNormals();
  return G(M(geo, mapped(t, 0.95, { side: THREE.DoubleSide }), { at: [0, -h / 2, 0] }), M(cyl(0.025, w + 0.1, 8), matte('#6a4e34', 0.8), { rot: [0, 0, Math.PI / 2] }));
}

// ---- pithead ----
export function brickTex(base = '#9a5a42', seed = 4, repeat = [1, 1]) {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#c9b89a'; c.fillRect(0, 0, w, h);
    const bh = 32, bw = 72;
    for (let y = 0, row = 0; y < h; y += bh, row++) for (let x = row % 2 ? -bw / 2 : 0; x < w; x += bw) {
      const v = 0.85 + r() * 0.3, col = new THREE.Color(base).multiplyScalar(v);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    }
  }, { repeat });
}
// A timber headframe over the shaft: four legs, braces, a top platform and a turning sheave (pulley wheel).
// userData.wheel: rotate it about its z axis. The rope hangs from the sheave's front edge at x = 0, z = 0.
export function headframe(h = 7) {
  const g = new THREE.Group(), wood = mapped(plankTex('#9a7048', 21, 2), 0.82), dark = matte('#5a4030', 0.85);
  for (const s of [-1, 1]) {
    g.add(M(pipe([[s * 1.3, 0, -1.25], [s * 0.45, h, -0.8]], 0.14, 6, 2), wood)); // the posts, behind the shaft
    g.add(M(pipe([[s * 1.2, 0, -4.8], [s * 0.45, h * 0.86, -0.9]], 0.12, 6, 2), wood)); // the back-stays
    g.add(M(rbox(0.5, 0.3, 0.5, 0.03), matte('#8a8278', 0.85), { at: [s * 1.3, 0.15, -1.25] }), M(rbox(0.5, 0.3, 0.5, 0.03), matte('#8a8278', 0.85), { at: [s * 1.2, 0.15, -4.8] }));
  }
  for (const y of [2.2, 4.0, 5.8]) { const k = y / h; g.add(M(rbox(2.6 - 1.7 * k + 0.2, 0.16, 0.16, 0.02), wood, { at: [0, y, -1.25 + 0.45 * k] })); }
  g.add(M(rbox(1.6, 0.2, 1.4, 0.03), dark, { at: [0, h, -0.8] }));
  const axle = new THREE.Group(), wheel = new THREE.Group();
  axle.position.set(0, h + 0.75, -0.8);
  axle.rotation.y = Math.PI / 2; // the wheel turns in the y-z plane, so the rope leaves its front edge at z = 0
  axle.add(wheel);
  g.add(axle);
  wheel.add(M(new THREE.TorusGeometry(0.8, 0.06, 10, 40), iron(0.4)));
  for (let i = 0; i < 8; i++) wheel.add(M(rbox(0.05, 1.56, 0.04, 0.01), iron(0.45), { rot: [0, 0, (i / 8) * Math.PI] }));
  wheel.add(M(cyl(0.12, 0.2, 16), brass(0.25), { rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.12, 0.85, 0.12, 0.02), dark, { at: [s * 0.2, h + 0.4, -0.8] }));
  g.add(M(cyl(0.05, 0.6, 10), steel(0.3), { at: [0, h + 0.75, -0.8], rot: [0, 0, Math.PI / 2] }));
  g.add(M(pipe([[0, h + 0.75, 0.0], [0, 1.0, 0.0]], 0.02, 6, 2), matte('#3a3028', 0.7), { cast: false })); // the rope: replaced by the place
  g.userData = { wheel, rope: g.children[g.children.length - 1], top: [0, h + 0.75, 0.0] };
  return g;
}
// A corf: a big round basket of woven hazel with iron hoops and a bow, hung from the rope by a hook. Origin on the floor.
export function corf(r = 0.48, h = 0.62) {
  const g = new THREE.Group();
  const weave = canvasTex(256, 128, (c, w, hh) => {
    c.fillStyle = '#8a6438'; c.fillRect(0, 0, w, hh);
    for (let y = 0; y < hh; y += 10) for (let x = (y / 10) % 2 ? 8 : 0; x < w; x += 16) { c.fillStyle = '#b08a52'; c.fillRect(x, y, 10, 7); }
    c.fillStyle = '#5a4026'; for (let x = 0; x < w; x += 16) c.fillRect(x + 12, 0, 3, hh);
  }, { repeat: [4, 1] });
  g.add(M(lathe([[0, 0], [r * 0.85, 0], [r, h * 0.2], [r * 1.02, h], [r * 0.97, h]], 28), new THREE.MeshStandardMaterial({ map: weave, roughness: 0.9, side: THREE.DoubleSide })));
  for (const y of [0.06, h * 0.55, h - 0.02]) g.add(M(new THREE.TorusGeometry(r * (0.9 + 0.12 * y / h), 0.018, 6, 32), iron(0.45), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.TorusGeometry(r * 1.02, 0.025, 6, 32, Math.PI), iron(0.4), { at: [0, h, 0], rot: [0, 0, 0] }));
  g.add(M(new THREE.TorusGeometry(0.07, 0.015, 6, 14), iron(0.4), { at: [0, h + r * 1.02 + 0.06, 0] }));
  return g;
}
// The engine house seen from outside: brick, slate roof, arched windows lit warm, a tall chimney.
export function engineHouse() {
  const g = new THREE.Group(), brick = new THREE.MeshStandardMaterial({ map: brickTex('#9a5a42', 4, [3, 3]), roughness: 0.8 });
  g.add(M(new THREE.BoxGeometry(6, 7, 5), brick, { at: [0, 3.5, 0] }));
  const roof = new THREE.Shape(); roof.moveTo(-3.3, 0); roof.lineTo(3.3, 0); roof.lineTo(0, 2); roof.closePath();
  const rg = new THREE.ExtrudeGeometry(roof, { depth: 5.4, bevelEnabled: false }); rg.translate(0, 0, -2.7);
  g.add(M(rg, matte('#4a4a58', 0.6), { at: [0, 7, 0] }));
  for (const x of [-1.6, 0, 1.6]) {
    g.add(M(rbox(0.9, 1.7, 0.1, 0.05), glow('#ffcf7a', 1.2), { at: [x, 4.2, 2.52], cast: false }));
    g.add(M(rbox(1.1, 0.12, 0.2, 0.02), matte('#d9ccb0', 0.7), { at: [x, 3.3, 2.56] }));
    g.add(M(rbox(0.06, 1.7, 0.12, 0.01), matte('#3a3028', 0.7), { at: [x, 4.2, 2.6] }), M(rbox(0.9, 0.06, 0.12, 0.01), matte('#3a3028', 0.7), { at: [x, 4.2, 2.6] }));
  }
  g.add(M(rbox(1.3, 2.4, 0.12, 0.03), mapped(plankTex('#6a4a30', 8, 4), 0.8), { at: [-1.2, 1.2, 2.54] }));
  // the beam's nose sticks out of the wall over the shaft (a beam engine)
  g.add(M(rbox(0.5, 0.6, 3.0, 0.04), iron(0.45), { at: [2.0, 6.0, 3.6], rot: [0.08, 0, 0] }));
  const ch = new THREE.Group();
  ch.add(M(cyl(0.55, 14, 16, 0.7), brick, { at: [0, 7, 0] }), M(cyl(0.68, 0.4, 16), matte('#6a4a3a', 0.8), { at: [0, 14.1, 0] }));
  at(ch, -4.2, 0, -1.5);
  g.add(ch);
  g.userData = { chimneyTop: [-4.2, 14.4, -1.5] };
  return g;
}
export function coalHeap(r = 2.5, h = 1.4, seed = 9) {
  const geo = new THREE.ConeGeometry(r, h, 18, 3); geo.translate(0, h / 2, 0);
  const p = geo.attributes.position, rr = rng(seed);
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.05 && p.getY(i) < h - 0.05) { p.setX(i, p.getX(i) * (0.9 + rr() * 0.2)); p.setZ(i, p.getZ(i) * (0.9 + rr() * 0.2)); }
  geo.computeVertexNormals();
  return G(M(geo, new THREE.MeshStandardMaterial({ color: '#2c2832', roughness: 0.5, metalness: 0.15, flatShading: true })), at(lumps([-r, -r, r, r], 120, seed, ['#1f1c24', '#2c2834', '#3a3444'], [0.06, 0.18]), 0, 0, 0));
}
// The lamp cabin: a timber hut with an open counter and a rack of lamps behind it. Opens toward +z.
export function lampCabin(nLamps = 6) {
  const g = new THREE.Group(), wood = mapped(plankTex('#8a6a48', 31, 6), 0.82), dark = matte('#5a4030', 0.85);
  g.add(M(new THREE.BoxGeometry(4, 0.12, 3), dark, { at: [0, 0.06, -1.5] }));
  g.add(M(new THREE.BoxGeometry(4, 3, 0.12), wood, { at: [0, 1.5, -3] }));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.12, 3, 3), wood, { at: [s * 2, 1.5, -1.5] }));
  g.add(M(new THREE.BoxGeometry(4.4, 0.14, 3.6), matte('#4a4a58', 0.6), { at: [0, 3.06, -1.4], rot: [0.12, 0, 0] }));
  // front: a wall below the counter and above the opening
  g.add(M(new THREE.BoxGeometry(4, 1.05, 0.12), wood, { at: [0, 0.525, 0] }), M(new THREE.BoxGeometry(4, 0.5, 0.12), wood, { at: [0, 2.75, 0] }));
  g.add(M(rbox(4.1, 0.08, 0.5, 0.02), mapped(plankTex('#b08a58', 32, 3), 0.7), { at: [0, 1.09, 0.08] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.14, 1.5, 0.14, 0.02), dark, { at: [s * 1.95, 1.8, 0.04] }));
  g.add(at(board(['LAMP CABIN'], 1.6, 0.34), 0, 2.75, 0.08));
  // the rack behind the counter: a rail with hooks and lamps hanging from them
  g.add(M(rbox(3.4, 0.08, 0.1, 0.02), dark, { at: [0, 2.15, -2.8] }), M(rbox(3.4, 0.06, 0.4, 0.02), dark, { at: [0, 1.2, -2.75] }));
  const lamps = [];
  for (let i = 0; i < nLamps; i++) {
    const l = geordieLamp({ better: true, light: false, seed: 10 + i });
    l.userData.setFlame(0, 0);
    at(l, -1.4 + i * 0.56, 2.1, -2.72);
    g.add(l);
    lamps.push(l);
  }
  return { g, lamps };
}
// A fence of posts and two rails from a to b (x, z)
export function fence(a, b, n = 8) {
  const g = new THREE.Group(), wood = matte('#7a5a3c', 0.9);
  const A = new THREE.Vector3(a[0], 0, a[1]), B = new THREE.Vector3(b[0], 0, b[1]), len = A.distanceTo(B), ang = Math.atan2(B.x - A.x, B.z - A.z);
  for (let i = 0; i < n; i++) { const p = A.clone().lerp(B, i / (n - 1)); g.add(M(rbox(0.1, 1.1, 0.1, 0.02), wood, { at: [p.x, 0.55, p.z] })); }
  for (const y of [0.45, 0.9]) { const m = A.clone().lerp(B, 0.5); g.add(M(rbox(0.06, 0.1, len, 0.02), wood, { at: [m.x, y, m.z], rot: [0, ang, 0] })); }
  return g;
}

// ---- engine room ----
// A winding engine: a big steam cylinder with brass bands, rivets and a valve chest; a piston rod up to a crosshead;
// a connecting rod to a crank on a flywheel that turns. Origin on the floor at the cylinder's foot; the flywheel stands
// at x = +2.3. update(t) turns it.
export function windingEngine() {
  const g = new THREE.Group(), ir = iron(0.42), green = paint('#2f5d50', { roughness: 0.3 });
  g.add(M(rbox(4.6, 0.5, 1.4, 0.04), matte('#8a8478', 0.8), { at: [1.0, 0.25, 0] })); // the bed stone
  g.add(M(cyl(0.48, 1.5, 32), green, { at: [0, 1.25, 0] }));
  for (const y of [0.55, 1.0, 1.5, 1.95]) g.add(M(band(0.48, 0.05, 0.012), brass(0.2), { at: [0, y, 0] }));
  for (const y of [0.52, 1.98]) for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; g.add(M(new THREE.SphereGeometry(0.016, 6, 4), brass(0.3), { at: [Math.cos(a) * 0.5, y, Math.sin(a) * 0.5], cast: false })); }
  g.add(M(cyl(0.52, 0.08, 32), ir, { at: [0, 2.04, 0] }), M(cyl(0.08, 0.14, 16), brass(0.2), { at: [0, 2.14, 0] }));
  g.add(M(rbox(0.36, 0.9, 0.4, 0.04), green, { at: [0.0, 1.3, 0.55] })); // valve chest
  g.add(M(pipe([[0, 1.75, 0.6], [0, 2.6, 0.6], [-0.8, 3.0, 0.4], [-1.4, 3.0, -0.4]], 0.07, 10, 30), copper(0.3)));
  g.add(M(cyl(0.1, 0.06, 20), brass(0.2), { at: [0.0, 1.55, 0.76], rot: [Math.PI / 2, 0, 0] })); // gauge
  g.add(M(new THREE.CircleGeometry(0.085, 20), matte('#f4efe2', 0.5), { at: [0.0, 1.55, 0.795], cast: false }));
  const needle = M(rbox(0.008, 0.07, 0.004, 0.002), matte('#c44140', 0.5), { at: [0.0, 1.55, 0.8], cast: false });
  g.add(needle);
  for (const y of [1.0, 1.6]) g.add(M(cyl(0.05, 0.08, 12), brass(0.2), { at: [0.25, y, 0.6], rot: [Math.PI / 2, 0, 0] }));
  // oil cups on the crosshead guide
  g.add(M(rbox(0.12, 1.1, 0.12, 0.02), steel(0.3), { at: [-0.25, 2.7, 0] }), M(rbox(0.12, 1.1, 0.12, 0.02), steel(0.3), { at: [0.25, 2.7, 0] }));
  for (const s of [-1, 1]) g.add(M(lathe([[0, 0], [0.05, 0.02], [0.06, 0.1], [0.03, 0.12], [0, 0.12]], 14), brass(0.2), { at: [s * 0.25, 3.27, 0] }));
  const rod = M(cyl(0.04, 1.2, 12), steel(0.2)); g.add(rod);
  const head = M(rbox(0.6, 0.14, 0.18, 0.03), steel(0.25)); g.add(head);
  const conn = M(cyl(0.045, 1, 12), steel(0.25)); g.add(conn);
  // the flywheel: rim, spokes, hub, on a pedestal
  const fly = new THREE.Group(); fly.position.set(2.3, 1.7, 0); g.add(fly);
  fly.add(M(new THREE.TorusGeometry(1.25, 0.11, 10, 48), ir), M(cyl(0.18, 0.3, 16), brass(0.25), { rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 6; i++) fly.add(M(rbox(0.09, 2.4, 0.07, 0.02), ir, { rot: [0, 0, (i / 6) * Math.PI] }));
  const crankPin = new THREE.Vector3();
  for (const z of [-0.35, 0.35]) g.add(M(rbox(0.3, 1.5, 0.16, 0.03), green, { at: [2.3, 0.95, z] }));
  g.add(M(cyl(0.06, 0.9, 12), steel(0.2), { at: [2.3, 1.7, 0], rot: [Math.PI / 2, 0, 0] }));
  // a rope drum on the same shaft, behind
  g.add(M(cyl(0.55, 0.7, 24), mapped(plankTex('#7a5a3c', 40, 8), 0.8), { at: [2.3, 1.7, -0.75], rot: [Math.PI / 2, 0, 0] }));
  return {
    g,
    update(t) {
      const a = t * 1.6;
      fly.rotation.z = -a;
      crankPin.set(2.3 + Math.cos(a) * 0.55, 1.7 + Math.sin(-a) * 0.55, 0.22);
      const hy = 3.0 + 0.25 * Math.sin(-a);
      head.position.set(0, hy, 0.22);
      rod.position.set(0, hy - 0.6, 0.22);
      const c = new THREE.Vector3(0.25, hy, 0.22), d = crankPin.clone().sub(c);
      conn.position.copy(c).addScaledVector(d, 0.5);
      conn.scale.set(1, d.length(), 1);
      conn.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      needle.rotation.z = -0.6 + 0.05 * Math.sin(t * 3);
    },
  };
}
// An oil can with a long spout, held by its handle (origin at the grip)
export function oilCan() {
  const g = new THREE.Group();
  g.add(ink(M(lathe([[0, 0], [0.07, 0], [0.075, 0.05], [0.03, 0.11], [0.012, 0.12], [0, 0.12]], 20), copper(0.3), { at: [0, -0.1, 0] }), 0.006));
  g.add(ink(M(cyl(0.006, 0.26, 8, 0.012), brass(0.25), { at: [0, 0.07, 0.11], rot: [0.9, 0, 0] }), 0.005));
  g.add(M(new THREE.TorusGeometry(0.04, 0.008, 6, 12, Math.PI), brass(0.3), { at: [0, -0.02, -0.06], rot: [0, Math.PI / 2, 0] }));
  return g;
}
// A plain workbench with a vice and a drawer. Top at 0.9.
export function workbench(w = 2.2, d = 0.8, seed = 12) {
  const g = new THREE.Group(), wood = mapped(plankTex('#9a6a3c', seed, 6), 0.75), dark = matte('#5a4030', 0.85);
  g.add(M(rbox(w, 0.08, d, 0.02), wood, { at: [0, 0.86, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.09, 0.82, 0.09, 0.02), dark, { at: [x * (w / 2 - 0.08), 0.41, z * (d / 2 - 0.08)] }));
  g.add(M(rbox(w - 0.2, 0.06, d - 0.2, 0.01), dark, { at: [0, 0.2, 0] }));
  g.add(M(rbox(0.6, 0.18, 0.05, 0.02), wood, { at: [0.3, 0.74, d / 2 - 0.02] }), M(cyl(0.02, 0.04, 8), brass(0.3), { at: [0.3, 0.74, d / 2 + 0.02], rot: [Math.PI / 2, 0, 0] }));
  const vice = G(M(rbox(0.16, 0.12, 0.22, 0.02), iron(0.4), { at: [0, 0.06, 0] }), M(rbox(0.16, 0.12, 0.05, 0.01), iron(0.4), { at: [0, 0.06, 0.15] }), M(cyl(0.012, 0.3, 8), steel(0.2), { at: [0, 0.06, 0.2], rot: [0, 0, Math.PI / 2] }));
  g.add(at(vice, -w / 2 + 0.25, 0.9, d / 2 - 0.12));
  return g;
}
// A spanner and a hammer lying flat, a rag, a few lamp parts (rings, a glass, a gauze disc)
export function benchClutter(seed = 3) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(rbox(0.3, 0.015, 0.04, 0.006), steel(0.3), { at: [0, 0.008, 0], rot: [0, 0.4, 0] }));
  g.add(M(cyl(0.012, 0.26, 8), matte('#a8794a', 0.8), { at: [0.3, 0.012, 0.15], rot: [0, 0, Math.PI / 2] }), M(rbox(0.05, 0.05, 0.1, 0.01), iron(0.4), { at: [0.44, 0.03, 0.15] }));
  g.add(M(new THREE.SphereGeometry(0.1, 10, 8), matte('#c9b48a', 0.95), { at: [-0.35, 0.03, 0.12], scale: [1.2, 0.3, 0.9] }));
  for (let i = 0; i < 3; i++) g.add(M(new THREE.TorusGeometry(0.05, 0.008, 6, 20), brass(0.25), { at: [-0.1 + i * 0.12, 0.008, -0.18], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(lathe([[0.05, 0], [0.055, 0.02], [0.055, 0.12], [0.05, 0.14]], 20), glass('#e8f4f8', 0.3), { at: [0.25, 0, -0.15], cast: false }));
  g.add(M(cyl(0.02, 0.1, 10), copper(0.3), { at: [0.45, 0.012, -0.1], rot: [0, 0.3, Math.PI / 2] }));
  return g;
}
