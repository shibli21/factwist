// 007: what the places share: textures, the cab, the line, the signal, lamps, the lights and the people.
// (Moved unchanged from the old scene.js.)
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex,
  Batch, boxMesh, crate, canopyTree, foregroundCanopy, stoneTex, ironTex, meadowTex, building,
} from '@kit/kit.js';
import { makeSet, makeCharacter } from '@kit/char.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  const s = o.s || 1;
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(s, s, s));
}
export const _tc = new Map();
export const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };
export const label = (lines, o = {}) => toonMap(signTex(lines, { worn: false, ...o }));
// piecewise-linear keyed value: keys [[t, v], ...]
export function keyed(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) if (t <= keys[i + 1][0]) return lerp(keys[i][1], keys[i + 1][1], smooth((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0])));
  return keys[keys.length - 1][1];
}

// ---- textures -------------------------------------------------------------------
export function ballastTex() {
  return once('ballast', () => tex(256, 256, (c, w, h) => {
    const r = rng(4);
    c.fillStyle = '#9a9186'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { c.fillStyle = ['#b3aa9c', '#7f776e', '#a39a8c', '#8c8378'][i % 4]; c.beginPath(); c.ellipse(r() * w, r() * h, 3 + r() * 6, 2 + r() * 4, r() * 3, 0, TAU); c.fill(); }
  }, [40, 2]));
}
export function dialTex() {
  return once('dial', () => tex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#f6efdc'; c.beginPath(); c.arc(128, 128, 124, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.arc(128, 128, 119, 0, TAU); c.stroke();
    c.lineWidth = 5;
    for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.8 + i * 0.117); c.beginPath(); c.moveTo(128 + 84 * Math.cos(a), 128 + 84 * Math.sin(a)); c.lineTo(128 + 108 * Math.cos(a), 128 + 108 * Math.sin(a)); c.stroke(); }
    c.fillStyle = INK; c.textAlign = 'center'; c.font = 'bold 34px Georgia'; c.fillText('KM/H', 128, 196);
  }));
}
export function boardTex() {
  return once('board', () => tex(512, 512, (c, w, h) => {
    const r = rng(31);
    c.fillStyle = '#1f3d4f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.fillStyle = i % 2 ? 'rgba(210,235,240,0.06)' : 'rgba(10,20,30,0.12)'; c.beginPath(); c.ellipse(r() * w, r() * h, 40 + r() * 120, 10 + r() * 30, (r() - 0.5) * 0.6, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(190,225,235,0.16)'; c.lineWidth = 2;
    for (let x = 32; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 32; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  }, [2, 3]));
}
// chalk figure for the four-lamp board: 4.0 x 5.2 units, origin bottom-left = (-2.0, 1.2)
export function figureTex() {
  return once('figure', () => tex(800, 1040, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const P = (x, y) => [(x + 2.0) * 200, h - (y - 1.2) * 200];
    c.strokeStyle = '#f6efdc'; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = 'rgba(246,239,220,0.08)';
    c.beginPath(); c.arc(...P(-0.1, 4.7), 200, 0, TAU); c.fill(); c.stroke(); // head
    c.beginPath(); c.moveTo(...P(-0.35, 3.72)); c.lineTo(...P(-0.35, 3.45)); c.moveTo(...P(0.15, 3.72)); c.lineTo(...P(0.15, 3.45)); c.stroke(); // neck
    c.beginPath(); c.moveTo(...P(-1.5, 1.3)); c.quadraticCurveTo(...P(-1.5, 3.4), ...P(-0.35, 3.45)); c.lineTo(...P(0.15, 3.45)); c.quadraticCurveTo(...P(0.8, 3.4), ...P(1.0, 3.0)); c.stroke(); // shoulders
    c.beginPath(); c.moveTo(...P(0.9, 3.15)); c.lineTo(...P(1.75, 2.72)); c.moveTo(...P(0.75, 2.75)); c.lineTo(...P(1.62, 2.38)); c.stroke(); // arm
    c.beginPath(); c.moveTo(...P(1.62, 2.38)); c.lineTo(...P(1.95, 2.38)); c.moveTo(...P(1.75, 2.72)); c.lineTo(...P(1.9, 2.55)); c.lineTo(...P(1.62, 2.5)); c.stroke(); // pointing hand
    c.beginPath(); c.moveTo(...P(0.75, 2.75)); c.quadraticCurveTo(...P(0.6, 2.0), ...P(0.55, 1.3)); c.stroke();
  }));
}

// ---- props ----------------------------------------------------------------------
export function makeSignal() {
  const g = new THREE.Group(), B = new Batch();
  B.cyl(toonMap(ironTex('#55606a', 3)), 0.07, 0.09, 3.2, 0, 1.6, 0, { seg: 8, hull: 0.02 });
  B.box('#2f2b33', 0.62, 1.3, 0.3, 0, 3.75, 0, { hull: 0.03 });
  B.box('#2f2b33', 0.72, 0.1, 0.5, 0, 4.42, 0.1, { hull: 0.02, noEdge: true });
  B.box('#f3ecd8', 0.5, 0.12, 0.05, 0, 2.6, 0.08, { noEdge: true });
  g.add(B.build());
  const mk = (y, col) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), flat(col)); m.position.set(0, y, 0.165); g.add(m); return m; };
  const lamps = { gOff: mk(4.05, '#22362a'), rOff: mk(3.45, '#3a2222'), green: mk(4.05, '#4fe07a'), red: mk(3.45, '#ff4a36') };
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false }));
  halo.position.z = 0.16;
  g.add(halo);
  return { g, set(state) {
    lamps.green.visible = state === 'green'; lamps.red.visible = state === 'red';
    halo.visible = state === 'green' || state === 'red';
    halo.position.y = state === 'green' ? 4.05 : 3.45;
    halo.material.color.set(state === 'green' ? '#8cffb0' : '#ff9a8a');
  } };
}
// coach body between x0 and x1 (local), near side at z = 0.9, far side z = -1.2
export function addCoach(B, x0, x1, o = {}) {
  const { y0 = 0.35, y1 = 3.3, body = '#efe7d2', stripe = '#f08a2e', stripe2 = '#3f8a4c', M = null, z0 = -1.2, z1 = 0.9 } = o;
  const X = (e = {}) => (M ? { ...e, M } : e);
  const L = x1 - x0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, D = z1 - z0;
  B.box(body, L, y1 - y0, D, cx, (y0 + y1) / 2, cz, X({ hull: 0.03 }));
  B.box('#8f9aa4', L + 0.06, 0.16, D + 0.1, cx, y1 + 0.06, cz, X({ hull: 0.02, noEdge: true }));
  B.box(stripe, L, 0.3, 0.02, cx, 1.55, z1 + 0.012, X({ noEdge: true }));
  B.box(stripe2, L, 0.14, 0.02, cx, 1.28, z1 + 0.012, X({ noEdge: true }));
  B.box('#3d4650', L - 0.4, 0.5, D - 0.3, cx, y0 - 0.2, cz, X({ noEdge: true }));
  for (let x = x0 + 1.0; x < x1 - 1.0; x += 1.75) {
    const door = Math.round((x - x0) / 1.75) % 3 === 1;
    if (door) { B.box('#d9cfb6', 0.95, 2.1, 0.03, x, 1.55, z1 + 0.02, X({ hull: 0.012 })); B.box('#8fd0e6', 0.6, 0.8, 0.03, x, 2.2, z1 + 0.04, X({ noEdge: true })); }
    else { B.box(flat(INK), 1.24, 0.94, 0.03, x, 2.3, z1 + 0.015, X({ noEdge: true })); B.box('#8fd0e6', 1.14, 0.84, 0.03, x, 2.3, z1 + 0.03, X({ noEdge: true })); }
  }
  for (const x of [x0 + 1.4, x1 - 1.4]) for (const dx of [-0.5, 0.5]) B.cyl('#2f2b33', 0.34, 0.34, 0.2, x + dx, 0.34, z1 - 0.15, X({ rx: Math.PI / 2, seg: 14, hull: 0.02, noEdge: true }));
}
// The cab, cut away on the +z side. Origin: under the driver's feet on the ground; floor at y = 1.0.
export function buildCab(P, cx) {
  const B = new Batch();
  const M = TM(cx, 0, 0);
  const X = (e = {}) => ({ ...e, M });
  const body = '#efe7d2', inner = '#cfd8d2';
  addCoach(B, -13, -1.5, { M });
  // floor slab, under-frame, nose
  B.box('#6f7a84', 3.2, 0.14, 2.1, 0.1, 0.93, -0.15, X({ hull: 0.02 }));
  B.box(body, 5.2, 0.6, 2.1, 1.1, 0.6, -0.15, X({ hull: 0.03 }));
  B.box('#f08a2e', 5.2, 0.14, 0.02, 1.1, 0.78, 0.912, X({ noEdge: true }));
  B.box('#3d4650', 4.6, 0.4, 1.8, 1.1, 0.2, -0.15, X({ noEdge: true }));
  B.box(body, 1.9, 0.95, 2.1, 2.72, 1.45, -0.15, X({ hull: 0.03 })); // hood ahead of the windscreen
  B.sph(flat('#fff3b8'), 0.16, 3.7, 1.5, 0.45, X({ ws: 10, hs: 8 }));
  for (const dx of [0.6, 2.9]) for (const s of [-0.3, 0.3]) B.cyl('#2f2b33', 0.34, 0.34, 0.2, dx + s, 0.34, 0.75, X({ rx: Math.PI / 2, seg: 14, hull: 0.02, noEdge: true }));
  // back wall with a window, rear partition with a door
  B.box(inner, 3.2, 1.1, 0.1, 0.1, 1.55, -1.15, X({ noEdge: true }));
  B.box(inner, 3.2, 0.35, 0.1, 0.1, 3.12, -1.15, X({ noEdge: true }));
  for (const dx of [-1.4, 0.1, 1.6]) B.box(inner, 0.2, 0.9, 0.1, dx, 2.55, -1.15, X({ noEdge: true }));
  B.box('#8fd0e6', 2.9, 0.86, 0.03, 0.1, 2.53, -1.2, X({ noEdge: true }));
  B.box(inner, 0.1, 2.3, 2.1, -1.45, 2.15, -0.15, X({ noEdge: true }));
  B.box('#b9c4bd', 0.03, 1.9, 0.8, -1.39, 1.95, -0.3, X({ hull: 0.012 }));
  B.box('#8fd0e6', 0.03, 0.6, 0.5, -1.37, 2.5, -0.3, X({ noEdge: true }));
  // windscreen posts (no glass, so the signal reads), roof
  for (const z of [-1.15, 0.85]) B.box('#55606a', 0.1, 1.4, 0.1, 1.72, 2.6, z, X({ hull: 0.015, noEdge: true }));
  B.box('#55606a', 0.1, 0.1, 2.1, 1.72, 3.25, -0.15, X({ noEdge: true }));
  B.box('#8f9aa4', 3.6, 0.16, 2.3, 0.1, 3.38, -0.1, X({ hull: 0.025, noEdge: true }));
  // console: desk, brake and power handles, speedometer on a raised panel
  B.box('#55606a', 0.7, 0.9, 1.7, 1.38, 1.45, -0.25, X({ hull: 0.02 }));
  B.box('#3d4650', 0.74, 0.06, 1.74, 1.38, 1.93, -0.25, X({ noEdge: true }));
  B.box('#3d4650', 0.12, 0.55, 0.62, 1.55, 2.2, -0.6, X({ hull: 0.015 }));
  B.cyl('#2f2b33', 0.035, 0.035, 0.34, 1.2, 2.1, 0.25, X({ rz: 0.3, seg: 6, hull: 0.012 }));
  B.sph('#e8392c', 0.06, 1.15, 2.28, 0.25, X({ hull: 0.012 }));
  B.cyl('#2f2b33', 0.035, 0.035, 0.3, 1.3, 2.08, -0.05, X({ rz: -0.2, seg: 6, hull: 0.012 }));
  B.sph('#2f2b33', 0.055, 1.33, 2.24, -0.05, X({ hull: 0.012 }));
  // speedometer faces the camera side
  B.cyl('#2f2b33', 0.27, 0.27, 0.08, 1.05, 2.33, -0.52, X({ rx: Math.PI / 2, seg: 20, hull: 0.02, noEdge: true }));
  B.add(new THREE.CircleGeometry(0.24, 24), new THREE.MeshBasicMaterial({ map: dialTex(), transparent: true, alphaTest: 0.5 }), M.clone().multiply(TM(1.05, 2.33, -0.475)));
  P.add(B.build());
  const needle = boxMesh(flat('#e8392c'), 0.025, 0.2, 0.012, 0);
  const piv = new THREE.Group();
  needle.position.y = 0.09;
  piv.add(needle);
  piv.position.set(cx + 1.05, 2.33, -0.46);
  P.add(piv);
  return { needle: piv };
}
// track, ballast, and a scrolling band of sleepers, masts and trees (the train stays put; the world slides back)
export function buildLine(P, cx, seed, greens = {}) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 90), toonMap(meadowTex('#6fa647', seed, [18, 10])));
  ground.rotation.x = -Math.PI / 2; ground.position.set(cx, 0, -8); ground.receiveShadow = true;
  P.add(ground);
  const B = new Batch();
  B.box(toonMap(ballastTex()), 160, 0.12, 3.2, cx, 0.06, -0.15, { noEdge: true });
  for (const z of [-0.87, 0.57]) B.box(toonMap(ironTex('#8a8f92', 5, [30, 1])), 160, 0.1, 0.09, cx, 0.2, z, { noEdge: true });
  for (const [dx, dz, r] of [[-50, -72, 36], [0, -80, 44], [52, -74, 38]]) B.sph('#a9c79a', r, cx + dx, -r * 0.78, dz, { ws: 16, hs: 9 });
  for (const [dx, dz, r] of [[-30, -46, 24], [22, -50, 28]]) B.sph('#86b46c', r, cx + dx, -r * 0.74, dz, { ws: 16, hs: 9 });
  P.add(B.build());
  // sleepers scroll with a short period
  const sl = new THREE.Group(), SB = new Batch();
  for (let x = -40; x <= 40; x += 0.8) SB.box(toonMap(woodTex('#6a4a34', 3, 1)), 0.26, 0.09, 2.3, x, 0.13, -0.15, { noEdge: true });
  sl.add(SB.build({ cast: false }));
  P.add(sl);
  // masts, bushes and trees scroll with a long period (two copies for the wrap)
  const band = new THREE.Group(), PERIOD = 48;
  for (const off of [0, PERIOD]) {
    const g = new THREE.Group(), MB = new Batch();
    for (let x = 0; x < PERIOD; x += 12) {
      MB.cyl(toonMap(ironTex('#6f7a84', 6)), 0.07, 0.09, 5.4, x, 2.7, -2.4, { seg: 8, hull: 0.02 });
      MB.box(toonMap(ironTex('#6f7a84', 6)), 0.08, 0.08, 2.4, x, 5.0, -1.3, { hull: 0.015, noEdge: true });
      MB.box('#8a8f92', 0.05, 0.4, 0.05, x, 4.78, -0.15, { noEdge: true });
    }
    const r = rng(seed + off * 0);
    for (let i = 0; i < 4; i++) canopyTree(g, MB, 4 + i * 12 + r() * 3, 0, -7 - r() * 6, { h: 3.8 + r() * 1.4, seed: seed * 7 + i, leanX: (r() - 0.5) * 0.7, canopyScale: 3.2, ...greens });
    for (let i = 0; i < 6; i++) MB.sph(greens.mid || '#3a8b45', 0.5 + r() * 0.4, i * 8 + r() * 4, 0.25, -3.6 - r() * 1.5, { sy: 0.7, ws: 9, hs: 7, hull: 0.02 });
    g.add(MB.build());
    g.position.x = off;
    band.add(g);
  }
  P.add(band);
  // one contact wire (static: it is uniform along x)
  const wire = new THREE.Mesh(new THREE.BoxGeometry(160, 0.03, 0.03), flat('#3d4650'));
  wire.position.set(cx, 4.58, -0.15);
  P.add(wire);
  return { scroll(d) { // d = metres travelled
    sl.position.x = cx - (d % 0.8);
    band.position.x = cx + 30 - (d % PERIOD) - PERIOD;
  } };
}
export function addGloves(c) {
  for (const s of [1, -1]) {
    const g = new THREE.Group();
    const a = new THREE.Mesh(new THREE.CircleGeometry(0.066, 14), flat(INK)), b = new THREE.Mesh(new THREE.CircleGeometry(0.052, 14), flat('#ffffff'));
    a.position.z = 0.004; b.position.z = 0.006;
    g.add(a, b);
    g.position.y = 0.01;
    c.arms[s].hand.add(g);
  }
}
export function makeLamp(parent, x, y, z, r, on = '#ffd34a') {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CircleGeometry(r * 1.2, 22), flat(INK)), off = new THREE.Mesh(new THREE.CircleGeometry(r, 22), flat('#32475a'));
  const lit = new THREE.Mesh(new THREE.CircleGeometry(r, 22), new THREE.MeshBasicMaterial({ color: on }));
  const halo = new THREE.Mesh(new THREE.CircleGeometry(r * 1.7, 22), new THREE.MeshBasicMaterial({ color: on, transparent: true, opacity: 0.3, depthWrite: false }));
  off.position.z = 0.004; lit.position.z = 0.008; halo.position.z = 0.002;
  g.add(halo, rim, off, lit);
  g.position.set(x, y, z);
  parent.add(g);
  return { g, lit, halo, set(k, color) { lit.visible = k > 0.02; halo.visible = k > 0.02; halo.scale.setScalar(0.8 + 0.4 * k); if (color) { lit.material.color.set(color); halo.material.color.set(color); } } };
}

// ---- main world builder ---------------------------------------------------------

// The lights the shots use (from the old camera.js).
export const DAY = { key: '#fff2d2', keyI: 2.15, sky: '#c4e4ff', gnd: '#b9a878', hemiI: 1.55, fog: '#d6ecf8', dome: '#ffffff' };
export const DUSK = { key: '#ffb46a', keyI: 2.0, sky: '#e8a8b4', gnd: '#6b4f66', hemiI: 1.4, fog: '#f0a882', dome: '#ffc8a4' };

// The character art sets, made once.
let _sets = null;
export function charSets() {
  if (_sets) return _sets;
  const uni = { jacket: '#2f4468', tie: '#c9a23a', hat: 'cap', hatColor: '#26375a', trousers: '#26375a' };
  const driverSet = makeSet({ ...uni, skin: '#f6dcc0', hair: '#2e2622', eye: 'stern', look: 0.7, seed: 11 });
  const tiredSet = makeSet({ ...uni, skin: '#f3d8bc', hair: '#3a2c24', eye: 'calm', look: 0.6, seed: 12 });
  const conductorSet = makeSet({ ...uni, skin: '#f5dcc2', hair: '#2e2622', eye: 'stern', glasses: true, look: -0.6, seed: 13 });
  const traineeSet = makeSet({ ...uni, skin: '#f7e0c8', hair: '#4a3324', eye: 'wide', look: 0.6, seed: 14 });
  const touristSet = makeSet({ skin: '#f2d2b0', hair: '#b5793a', jacket: '#d9534f', pattern: 'floral', tie: '#d9534f', eye: 'happy', look: -0.6, seed: 15 });
  _sets = { driverSet, tiredSet, conductorSet, traineeSet, touristSet };
  return _sets;
}
