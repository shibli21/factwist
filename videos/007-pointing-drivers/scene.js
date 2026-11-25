// World for 007-pointing-drivers: "Why Japanese Train Drivers Point at Nothing".
// Four places along x:
//   x = 0   : train cab by day (cut away on the camera side), signal ahead
//   x = 80  : station platform, conductor, tourist, trainee
//   x = 160 : the same cab at dusk — the imagined tired driver and the red signal
//   x = 240 : blueprint boards — four lamps (240), the 1913 rulebook (247), the hundred-lamp test (254)
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex,
  Batch, boxMesh, crate, canopyTree, foregroundCanopy, stoneTex, ironTex, meadowTex, building,
} from '@kit/kit.js';
import { makeSet, makeCharacter } from '@kit/char.js';
import { W } from './camera.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;
const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  const s = o.s || 1;
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(s, s, s));
}
const _tc = new Map();
const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };
const label = (lines, o = {}) => toonMap(signTex(lines, { worn: false, ...o }));
// piecewise-linear keyed value: keys [[t, v], ...]
function keyed(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) if (t <= keys[i + 1][0]) return lerp(keys[i][1], keys[i + 1][1], smooth((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0])));
  return keys[keys.length - 1][1];
}

// ---- textures -------------------------------------------------------------------
function ballastTex() {
  return once('ballast', () => tex(256, 256, (c, w, h) => {
    const r = rng(4);
    c.fillStyle = '#9a9186'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { c.fillStyle = ['#b3aa9c', '#7f776e', '#a39a8c', '#8c8378'][i % 4]; c.beginPath(); c.ellipse(r() * w, r() * h, 3 + r() * 6, 2 + r() * 4, r() * 3, 0, TAU); c.fill(); }
  }, [40, 2]));
}
function dialTex() {
  return once('dial', () => tex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#f6efdc'; c.beginPath(); c.arc(128, 128, 124, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.arc(128, 128, 119, 0, TAU); c.stroke();
    c.lineWidth = 5;
    for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.8 + i * 0.117); c.beginPath(); c.moveTo(128 + 84 * Math.cos(a), 128 + 84 * Math.sin(a)); c.lineTo(128 + 108 * Math.cos(a), 128 + 108 * Math.sin(a)); c.stroke(); }
    c.fillStyle = INK; c.textAlign = 'center'; c.font = 'bold 34px Georgia'; c.fillText('KM/H', 128, 196);
  }));
}
function boardTex() {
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
function figureTex() {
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
function makeSignal() {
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
function addCoach(B, x0, x1, o = {}) {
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
function buildCab(P, cx) {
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
function buildLine(P, cx, seed, greens = {}) {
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
function addGloves(c) {
  for (const s of [1, -1]) {
    const g = new THREE.Group();
    const a = new THREE.Mesh(new THREE.CircleGeometry(0.066, 14), flat(INK)), b = new THREE.Mesh(new THREE.CircleGeometry(0.052, 14), flat('#ffffff'));
    a.position.z = 0.004; b.position.z = 0.006;
    g.add(a, b);
    g.position.y = 0.01;
    c.arms[s].hand.add(g);
  }
}
function makeLamp(parent, x, y, z, r, on = '#ffd34a') {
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
export function buildWorld() {
  const g = new THREE.Group();
  const chars = [], anims = [];
  const place = (name) => { const p = new THREE.Group(); p.name = name; g.add(p); return p; };
  const regChar = (parent, c, x, y, z, baseYaw = 0, fn = null) => {
    c.g.position.set(x, y, z);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent });
    return c;
  };
  const plaqueIn = (parent, lines, w, h, x, y, z, bg = '#f5be32', fg = INK, o = {}) => {
    const p = new THREE.Group(), b = new Batch();
    b.box(flat(INK), w + 0.1, h + 0.1, 0.05, 0, 0, 0, { noEdge: true });
    b.plane(label(lines, { w: 800, h: Math.round(800 * h / w), bg, fg, ...o }), w, h, 0, 0, 0.03);
    p.add(b.build({ cast: false }));
    p.position.set(x, y, z);
    parent.add(p);
    return p;
  };
  const show = (p, t, at, d = 0.25) => { const u = pop((t - at) / d); p.visible = u > 0.01; p.scale.setScalar(u); };

  const uni = { jacket: '#2f4468', tie: '#c9a23a', hat: 'cap', hatColor: '#26375a', trousers: '#26375a' };
  const driverSet = makeSet({ ...uni, skin: '#f6dcc0', hair: '#2e2622', eye: 'stern', look: 0.7, seed: 11 });
  const tiredSet = makeSet({ ...uni, skin: '#f3d8bc', hair: '#3a2c24', eye: 'calm', look: 0.6, seed: 12 });
  const conductorSet = makeSet({ ...uni, skin: '#f5dcc2', hair: '#2e2622', eye: 'stern', glasses: true, look: -0.6, seed: 13 });
  const traineeSet = makeSet({ ...uni, skin: '#f7e0c8', hair: '#4a3324', eye: 'wide', look: 0.6, seed: 14 });
  const touristSet = makeSet({ skin: '#f2d2b0', hair: '#b5793a', jacket: '#d9534f', pattern: 'floral', tie: '#d9534f', eye: 'happy', look: -0.6, seed: 15 });

  // =============================================================================
  // PLACE 1 (x = 0): the cab by day
  // =============================================================================
  const A = place('cabDay');
  const lineA = buildLine(A, 0, 5);
  buildCab(A, 0);
  foregroundCanopy(A, -3.6, 5.0, 3.4, { scale: 3.0, seed: 33 });
  const sigA = makeSignal();
  sigA.set('green');
  A.add(sigA.g);
  const flagGreen = plaqueIn(A, ['GREEN!'], 1.15, 0.42, 3.5, 4.75, -1.2, '#4fe07a');
  const flagSpeed = plaqueIn(A, ['80!'], 0.7, 0.4, 0.55, 2.95, 0.3, '#f5be32');
  const driver = regChar(A, makeCharacter(driverSet), 0.15, 1.0, -0.3, 0, (t) => {
    // arm targets by beat: hook point, rest, raise, point at the signal, point at the dial
    const pt1 = smooth((t - W.point1 + 0.15) / 0.2) * (1 - smooth((t - 4.7) / 0.5));
    const raise = smooth((t - W.raises) / 0.5) * (1 - smooth((t - W.points + 0.25) / 0.2));
    const pt2 = smooth((t - W.points + 0.2) / 0.18) * (1 - smooth((t - 12.1) / 0.3));
    const pt3 = smooth((t - W.speedo + 0.1) / 0.2);
    const jab = 0.03 * Math.max(0, Math.sin((t - W.point1) * 14)) * (t < 2.2 ? 1 : 0);
    let ax = 0.12, ay = 0.72;
    ax = lerp(ax, 0.6 + jab, pt1); ay = lerp(ay, 1.38, pt1);
    ax = lerp(ax, 0.26, raise); ay = lerp(ay, 1.66, raise);
    ax = lerp(ax, 0.62, pt2); ay = lerp(ay, 1.42, pt2);
    ax = lerp(ax, 0.56, pt3); ay = lerp(ay, 1.08, pt3);
    const talking = (t > W.talk && t < 4.4) || (t > W.says && t < 12.1) || (t > W.callsSpeed && t < 14.35);
    driver.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: -0.03 * Math.max(pt1, pt2, pt3), head: lerp(0, 0.1, pt3) - 0.05 * pt2,
      armR: { x: ax, y: ay, bend: -1 }, armL: { hang: -0.1 },
      mouth: talking ? (Math.sin(t * 16) > 0 ? 'open' : 'o') : 'smile', blink: Math.abs((t % 3.1) - 1.6) < 0.07 });
  });
  addGloves(driver);
  anims.push((t) => {
    lineA.scroll(t * 7);
    sigA.g.position.set(keyed([[0, 8.2], [7.3, 5.6], [14.4, 4.5]], t), 0, -1.75);
    show(flagGreen, t, W.colour);
    show(flagSpeed, t, W.callsSpeed + 0.5);
  });

  // =============================================================================
  // PLACE 2 (x = 80): the platform
  // =============================================================================
  const Bp = place('platform');
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 80), toonMap(meadowTex('#6fa647', 9, [16, 9])));
    ground.rotation.x = -Math.PI / 2; ground.position.set(80, -1.0, -20); ground.receiveShadow = true;
    Bp.add(ground);
    const B = new Batch();
    B.box(toonMap(stoneTex('#cfc8b6', 3, [14, 3])), 70, 1.0, 8, 80, -0.5, 2.6, { noEdge: true }); // platform
    B.box('#f5be32', 70, 0.02, 0.32, 80, 0.012, -0.95, { noEdge: true }); // tactile line
    B.box(toonMap(ballastTex()), 70, 0.12, 3.4, 80, -0.94, -2.95, { noEdge: true });
    addCoach(B, 62, 98, { M: TM(0, -0.75, -2.8) });
    // canopy on posts, hanging sign and clock, bench, vending machine
    const steel = toonMap(ironTex('#55606a', 4));
    B.box('#3f8a4c', 30, 0.16, 4.6, 80, 3.75, 1.2, { hull: 0.03, noEdge: true });
    B.box('#e9e2d0', 30, 0.1, 4.4, 80, 3.64, 1.2, { noEdge: true });
    for (const x of [72, 76.2, 84.2, 88]) { B.box(steel, 0.16, 3.7, 0.16, x, 1.85, 2.2, { hull: 0.02 }); B.box(steel, 0.1, 0.1, 2.6, x, 3.5, 1.0, { noEdge: true }); }
    for (const dx of [-0.6, 0.6]) B.box(steel, 0.04, 0.6, 0.04, 79.2 + dx, 3.35, -0.2, { noEdge: true });
    B.box(flat(INK), 1.56, 0.48, 0.08, 79.2, 2.85, -0.2, { noEdge: true });
    B.plane(label(['PLATFORM 2'], { w: 900, h: 250, bg: '#f6efdc' }), 1.48, 0.4, 79.2, 2.85, -0.155);
    B.box(toonMap(woodTex('#a9794d', 6, 3)), 1.8, 0.08, 0.5, 75.0, 0.48, 2.5, { hull: 0.015 });
    B.box(toonMap(woodTex('#a9794d', 6, 3)), 1.8, 0.5, 0.06, 75.0, 0.8, 2.74, { hull: 0.015 });
    for (const dx of [-0.75, 0.75]) B.box(steel, 0.06, 0.48, 0.44, 75.0 + dx, 0.24, 2.5, { noEdge: true });
    B.box('#d9534f', 0.9, 1.8, 0.7, 84.6, 0.9, 2.9, { hull: 0.02 });
    B.box('#f6efdc', 0.7, 0.9, 0.02, 84.6, 1.2, 2.54, { noEdge: true });
    for (let i = 0; i < 6; i++) B.box(['#3f8fb4', '#f5be32', '#3f8a4c'][i % 3], 0.14, 0.24, 0.02, 84.35 + (i % 3) * 0.25, 1.38 - Math.floor(i / 3) * 0.34, 2.525, { noEdge: true });
    for (const [dx, dz, r] of [[-40, -70, 36], [10, -78, 44], [52, -72, 36]]) B.sph('#a9c79a', r, 80 + dx, -r * 0.8, dz, { ws: 16, hs: 9 });
    for (const [x, z, s] of [[66, -11, 71], [93, -12, 72], [80, -15, 73]]) canopyTree(Bp, B, x, -1, z, { h: 5, seed: s, canopyScale: 3.6 });
    Bp.add(B.build());
    for (const [x, z, s, fl] of [[73, -12.5, 3, 3], [87, -13.5, 5, 2]]) {
      const h = building({ W: 7, D: 6, floors: fl, seed: s, brick: s === 3 ? '#c9b48a' : '#b58a6a' });
      h.position.set(x, -1, z);
      Bp.add(h);
    }
  }
  const conductor = regChar(Bp, makeCharacter(conductorSet), 79.7, 0, -0.3, 0, (t) => {
    const sweep = smooth((t - W.conductor - 0.2) / 0.35), call = t > W.clear - 0.45 && t < 19.0;
    const along = smooth((t - W.along) / 1.0);
    conductor.pose({ hip: 0.008 * Math.sin(t * 2.2), lean: 0.03 * sweep, head: 0.08 * sweep,
      armL: { x: lerp(-0.15, -0.62, sweep), y: lerp(0.75, lerp(1.5, 1.28, along), sweep), bend: 1 }, armR: { hang: 0.1 },
      mouth: call ? (Math.sin(t * 16) > 0 ? 'open' : 'o') : 'smile', blink: Math.abs((t % 2.9) - 1.2) < 0.07 });
  });
  addGloves(conductor);
  const flagClear = plaqueIn(Bp, ['CLEAR!'], 1.1, 0.4, 79.7, 2.12, -0.25, '#4fe07a');
  const tourist = regChar(Bp, makeCharacter(touristSet), 82.4, 0, 0.6, -0.2, (t) => {
    const laugh = smooth((t - W.visitor) / 0.4), sh = Math.abs(Math.sin(t * 11)) * 0.02 * laugh;
    tourist.pose({ hip: sh, lean: 0.06 * laugh, head: -0.08 * laugh, armL: { x: -0.26, y: 1.18, bend: -1 }, armR: { x: 0.2, y: 1.16, bend: 1 }, mouth: laugh > 0.3 ? 'grin' : 'smile', blink: false });
  });
  { // the tourist's camera
    const b = new Batch();
    b.box('#2f2b33', 0.26, 0.17, 0.08, 0, 0, 0, { hull: 0.012 });
    b.cyl('#55606a', 0.06, 0.07, 0.07, 0, 0, 0.07, { rx: Math.PI / 2, seg: 12, hull: 0.01, noEdge: true });
    const cam = b.build();
    cam.position.set(-0.03, 1.2, 0.06);
    tourist.body.add(cam);
  }
  const trainee = regChar(Bp, makeCharacter(traineeSet), 77.4, 0, 0.4, 0.2, (t) => {
    const tryIt = smooth((t - W.newStaff) / 0.5) * (1 - smooth((t - W.nobody) / 0.5)), glance = Math.sin(t * 3.2) * 0.12;
    trainee.pose({ hip: 0.008 * Math.sin(t * 2.6), lean: -0.04 * tryIt, head: glance * tryIt + 0.06,
      armR: { x: lerp(0.14, 0.4, tryIt), y: lerp(0.74, 1.12 + 0.02 * Math.sin(t * 9), tryIt), bend: -1 }, armL: { hang: -0.1 },
      mouth: tryIt > 0.4 ? 'o' : 'smile', blink: Math.abs((t % 2.3) - 1.0) < 0.07 });
  });
  addGloves(trainee);
  anims.push((t) => show(flagClear, t, W.clear));

  // =============================================================================
  // PLACE 3 (x = 160): the cab at dusk — imagine
  // =============================================================================
  const C = place('cabDusk');
  const lineC = buildLine(C, 160, 8, { dark: '#274a3a', mid: '#3f7a4c', light: '#b9c45a' });
  buildCab(C, 160);
  const sigC = makeSignal();
  sigC.set('red');
  sigC.g.scale.y = 1.22;
  C.add(sigC.g);
  const tagImagine = plaqueIn(C, ['IMAGINE'], 1.5, 0.44, 159.3, 2.92, -1.08, '#f6efdc');
  const tired = regChar(C, makeCharacter(tiredSet), 160.15, 1.0, -0.3, 0, (t) => {
    const nod = 0.08 * Math.sin(t * 1.1);
    tired.pose({ hip: -0.02 + 0.006 * Math.sin(t * 1.6), lean: 0.05, head: 0.16 + nod,
      armR: { x: 0.42, y: 1.0, bend: -1 }, armL: { hang: -0.08 }, mouth: 'smile', blink: (t * 0.55) % 1 < 0.42 });
  });
  addGloves(tired);
  // thought bubble with the signal he expects
  const bubble = new THREE.Group();
  {
    const mk = (r, col, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 30), flat(col)); m.position.z = z; return m; };
    bubble.add(mk(0.86, INK, 0), mk(0.8, '#ffffff', 0.006));
    const head = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.92), flat('#2f2b33'));
    head.position.z = 0.012;
    bubble.add(head);
    bubble.position.set(161.05, 4.25, 0.95);
    C.add(bubble);
  }
  const bubGreyG = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), flat('#4a5560')), bubGreyR = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), flat('#4a5560'));
  const bubGreen = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), flat('#4fe07a')), bubHalo = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: '#8cffb0', transparent: true, opacity: 0.45, depthWrite: false }));
  bubGreyG.position.set(0, 0.22, 0.018); bubGreyR.position.set(0, -0.22, 0.018); bubGreen.position.set(0, 0.22, 0.024); bubHalo.position.set(0, 0.22, 0.021);
  bubble.add(bubGreyG, bubGreyR, bubHalo, bubGreen);
  const dots = [0, 1].map((i) => {
    const d = new THREE.Group();
    d.add(new THREE.Mesh(new THREE.CircleGeometry(0.13 - i * 0.04, 16), flat(INK)));
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.1 - i * 0.04, 16), flat('#ffffff'));
    w.position.z = 0.006;
    d.add(w);
    d.position.set(160.55 - i * 0.2, 3.52 - i * 0.24, 0.95);
    C.add(d);
    return d;
  });
  anims.push((t) => {
    lineC.scroll(t * 6);
    sigC.g.position.set(160 + keyed([[25.5, 9.5], [30.6, 5.2], [33.3, 4.0], [35.34, 2.7], [35.75, 2.3]], t), 0, -1.75);
    show(tagImagine, t, W.imagine);
    dots.forEach((d, i) => show(d, t, W.sees - 0.35 + (1 - i) * 0.15));
    show(bubble, t, W.sees);
    const on = t > W.green;
    bubGreen.visible = on; bubHalo.visible = on;
    if (on) bubHalo.scale.setScalar(1 + 0.12 * Math.sin(t * 9));
  });

  // =============================================================================
  // PLACE 4 (x = 240..256): the boards
  // =============================================================================
  const D = place('boards');
  const BZ = -0.5;
  {
    const B = new Batch();
    B.box(toon('#1b3350'), 70, 0.2, 30, 247, -0.1, 4, { noEdge: true });
    B.box(toon('#1f3a5c'), 70, 16, 0.3, 247, 8, BZ - 0.4, { noEdge: true });
    const frame = toonMap(woodTex('#8a6440', 6, 1));
    for (const bx of [240, 254]) {
      B.box(toonMap(boardTex()), 5.0, 7.0, 0.14, bx, 3.85, BZ, { noEdge: true });
      for (const dx of [-2.56, 2.56]) B.box(frame, 0.16, 7.3, 0.24, bx + dx, 3.85, BZ, { hull: 0.02 });
      for (const y of [0.28, 7.42]) B.box(frame, 5.3, 0.16, 0.24, bx, y, BZ, { hull: 0.02 });
    }
    const chalk = (lines, w, h, x, y, o = {}) => B.plane(label(lines, { w: 1024, h: Math.round(1024 * h / w), bg: '#1f3d4f', fg: '#f6efdc', ...o }), w, h, x, y, BZ + 0.08);
    chalk(['WHY IT WORKS'], 3.2, 0.56, 240, 6.92);
    chalk(['TEST: 100 ACTIONS'], 3.6, 0.52, 254, 6.95);
    B.add(new THREE.PlaneGeometry(4.0, 5.2), new THREE.MeshBasicMaterial({ map: figureTex(), transparent: true, depthWrite: false }), TM(240, 3.8, BZ + 0.085));
    // desk and lectern for the rulebook, a lamp, stacked ledgers
    const wood = toonMap(woodTex('#7a5234', 4, 3)), woodL = toonMap(woodTex('#a9794d', 6, 2));
    B.box(woodL, 2.6, 0.1, 1.3, 247, 1.0, 0, { hull: 0.02 });
    for (const dx of [-1.15, 1.15]) for (const dz of [-0.5, 0.5]) B.box(wood, 0.12, 0.96, 0.12, 247 + dx, 0.48, dz, { hull: 0.015 });
    B.box(wood, 1.9, 0.5, 0.1, 247, 1.2, -0.28, { rx: 0.5, hull: 0.015 });
    for (let i = 0; i < 3; i++) B.box(['#8a3c34', '#3f5f86', '#2f6f6a'][i], 0.5, 0.1, 0.36, 248.0, 1.1 + i * 0.1, 0.35, { ry: (i - 1) * 0.15, hull: 0.01, noEdge: true });
    B.cyl('#2f6f6a', 0.12, 0.14, 0.04, 245.95, 1.07, -0.3, { seg: 12, hull: 0.012 });
    B.cyl('#2f6f6a', 0.02, 0.02, 0.6, 245.95, 1.36, -0.3, { seg: 6 });
    B.cyl('#2f6f6a', 0.1, 0.26, 0.2, 246.05, 1.72, -0.28, { rz: -0.5, seg: 12, hull: 0.012 });
    B.sph(flat('#fff0b8'), 0.09, 246.09, 1.64, -0.28);
    for (const dx of [-6.5, 21]) { B.box('#2f4f78', 1.4, 0.9, 1.0, 240 + dx, 0.45, 1.2, { hull: 0.02 }); B.box('#345a86', 1.0, 0.7, 0.8, 240 + dx * 0.98, 1.25, 1.15, { ry: 0.3, hull: 0.02 }); }
    D.add(B.build({ cast: false }));
  }
  // --- four lamps
  const lz = BZ + 0.12;
  const lampEyeL = makeLamp(D, 239.55, 4.95, lz, 0.17), lampEyeR = makeLamp(D, 240.25, 4.95, lz, 0.17);
  const lampArm = makeLamp(D, 241.25, 2.72, lz, 0.2), lampMouth = makeLamp(D, 239.9, 4.2, lz, 0.2), lampEar = makeLamp(D, 240.92, 4.7, lz, 0.2);
  const pEyes = plaqueIn(D, ['EYES'], 1.0, 0.36, 239.9, 6.08, BZ + 0.2, '#f6efdc'), pArm = plaqueIn(D, ['ARM'], 0.9, 0.36, 241.4, 2.02, BZ + 0.2, '#f6efdc');
  const pMouth = plaqueIn(D, ['MOUTH'], 1.15, 0.36, 238.45, 4.2, BZ + 0.2, '#f6efdc'), pEars = plaqueIn(D, ['EARS'], 1.0, 0.36, 241.72, 4.7, BZ + 0.2, '#f6efdc');
  const p4 = plaqueIn(D, ['4 CHECKS'], 2.3, 0.7, 239.3, 1.25, BZ + 0.3, '#f5be32');
  anims.push((t) => {
    const agree = t > W.agree - 0.2, col = agree ? '#4fe07a' : '#ffd34a';
    const tiredOut = t > W.tiredEyes && t < W.four;
    const flick = tiredOut ? (t > W.autopilot ? 0.0 : (Math.sin(t * 31) > 0.2 ? 1 : 0)) : 1;
    const eyesOn = t > W.glance2 - 0.2 ? flick : 0;
    lampEyeL.set(eyesOn, col); lampEyeR.set(eyesOn, col);
    lampArm.set(t > W.arm ? 1 : 0, col); lampMouth.set(t > W.mouth ? 1 : 0, col); lampEar.set(t > W.ears ? 1 : 0, col);
    for (const l of [lampEyeL, lampEyeR, lampArm, lampMouth, lampEar]) l.g.scale.setScalar(agree ? 1 + 0.1 * Math.max(0, Math.sin((t - W.agree) * 9)) * Math.exp(-(t - W.agree)) : 1);
    show(pEyes, t, W.eyes2 - 0.2); show(pArm, t, W.arm); show(pMouth, t, W.mouth); show(pEars, t, W.ears);
    show(p4, t, W.four);
  });
  // --- the rulebook
  const book = new THREE.Group();
  {
    const b = new Batch();
    b.box('#7a2f2a', 0.84, 0.05, 1.1, -0.42, 0, 0, { hull: 0.012 });
    b.box('#fbf6e6', 0.78, 0.05, 1.02, -0.4, 0.05, 0, { noEdge: true });
    b.plane(label(['RAILWAY', 'RULES', '——', 'CALL OUT', 'EVERY', 'SIGNAL'], { w: 600, h: 780, bg: '#fbf6e6', border: false, pad: 0.12 }), 0.74, 0.98, -0.4, 0.078, 0, { rx: -Math.PI / 2 });
    b.box('#fbf6e6', 0.78, 0.05, 1.02, 0.4, 0.05, 0, { noEdge: true });
    b.box('#7a2f2a', 0.84, 0.05, 1.1, 0.42, 0, 0, { hull: 0.012 });
    book.add(b.build());
    book.position.set(247, 1.5, -0.1);
    book.rotation.x = 0.62;
    D.add(book);
  }
  const cover = new THREE.Group(); // the front cover swings open to the right
  {
    const c = boxMesh(toon('#8a3c34'), 0.84, 0.04, 1.1, 0.012);
    c.position.x = -0.42;
    cover.add(c);
    const t1 = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshBasicMaterial({ map: signTex(['RULEBOOK'], { w: 600, h: 300, bg: '#8a3c34', fg: '#f5be32', worn: false }) }));
    t1.rotation.x = -Math.PI / 2; t1.position.set(-0.42, 0.024, 0);
    cover.add(t1);
    cover.position.set(0.84, 0.1, 0);
    book.add(cover);
  }
  const stamp1913 = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.3), new THREE.MeshBasicMaterial({ map: signTex(['1913'], { w: 600, h: 290, bg: '#fbf6e6', fg: '#d8312a', worn: false }), polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  stamp1913.rotation.set(-Math.PI / 2, 0, 0.14);
  stamp1913.position.set(0.4, 0.082, -0.22);
  book.add(stamp1913);
  const addPoint = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.34), new THREE.MeshBasicMaterial({ map: signTex(['+ POINT'], { w: 600, h: 310, bg: '#f5be32', fg: INK, worn: false }), polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  addPoint.rotation.set(-Math.PI / 2, 0, -0.08);
  addPoint.position.set(0.4, 0.084, 0.24);
  book.add(addPoint);
  anims.push((t) => {
    const open = smooth((t - W.wrote + 0.4) / 0.9);
    cover.rotation.z = -Math.PI * 0.98 * open;
    const u = pop((t - W.y1913) / 0.2);
    stamp1913.visible = u > 0.01; stamp1913.scale.setScalar(u * (1 + 0.6 * Math.max(0, 1 - (t - W.y1913) * 5)));
    const k = pop((t - W.pointing) / 0.25);
    addPoint.visible = k > 0.01; addPoint.scale.setScalar(k);
  });
  // --- the hundred-lamp test
  const grid = [];
  for (let i = 0; i < 100; i++) grid.push(makeLamp(D, 254 - 1.62 + (i % 10) * 0.36, 5.82 - Math.floor(i / 10) * 0.36, lz, 0.115, '#4fe07a'));
  const bad = [23, 67], half = 48;
  const halfCover = new THREE.Mesh(new THREE.CircleGeometry(0.117, 22, Math.PI / 2, Math.PI), flat('#4fe07a')); // left half stays green: "half" a mistake
  halfCover.position.set(grid[half].g.position.x, grid[half].g.position.y, lz + 0.012);
  D.add(halfCover);
  const pNo = plaqueIn(D, ['NO POINTING, NO CALLING'], 3.5, 0.4, 254, 6.33, BZ + 0.2, '#e8392c', '#fff6e6');
  const pYes = plaqueIn(D, ['POINTING + CALLING'], 3.2, 0.4, 254, 6.33, BZ + 0.24, '#4fe07a');
  const p238 = plaqueIn(D, ['2.38 IN 100'], 1.9, 0.44, 252.75, 1.95, BZ + 0.2, '#f6efdc'), p038 = plaqueIn(D, ['0.38 IN 100'], 1.9, 0.44, 254.75, 1.95, BZ + 0.2, '#f6efdc');
  const p85 = plaqueIn(D, ['-85%'], 2.1, 0.86, 253.75, 1.08, BZ + 0.3, '#f5be32');
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 3), flat('#f6efdc'));
  arrow.rotation.z = -Math.PI / 2; arrow.position.set(253.75, 1.95, BZ + 0.2);
  D.add(arrow);
  const driver2 = regChar(D, makeCharacter(driverSet), 256.1, 0, 0.3, -0.2, (t) => {
    const pt = smooth((t - W.together) / 0.35);
    driver2.pose({ hip: 0.008 * Math.sin(t * 2.3), head: -0.1, lean: 0.03 * pt, armL: { x: lerp(-0.14, -0.58, pt), y: lerp(0.74, 1.45, pt), bend: 1 }, armR: { hang: 0.1 },
      mouth: pt > 0.5 && t < 63.6 ? (Math.sin(t * 16) > 0 ? 'open' : 'o') : 'smile', blink: Math.abs((t % 2.9) - 1.3) < 0.07 });
  });
  addGloves(driver2);
  anims.push((t) => {
    const lit = smooth((t - W.test) / 0.9);
    const fixed = t > W.cut;
    grid.forEach((l, i) => {
      const on = (i % 10) / 10 + Math.floor(i / 10) / 14 < lit * 1.75 ? 1 : 0;
      let col = '#4fe07a';
      if (!fixed && ((i === bad[0] && t > W.two) || (i === bad[1] && t > W.two + 0.28) || (i === half && t > W.half))) col = '#ff4a36';
      l.set(on, col);
      const pulse = col === '#ff4a36' ? 1 + 0.25 * Math.max(0, 1 - (t - (i === half ? W.half : i === bad[0] ? W.two : W.two + 0.28)) * 3) : 1;
      l.g.scale.setScalar(pulse);
    });
    halfCover.visible = !fixed && t > W.half;
    show(pNo, t, W.neither - 0.2);
    if (t > W.together - 0.25) pNo.visible = false;
    show(pYes, t, W.together - 0.25);
    show(p238, t, W.hundred - 0.4); show(p038, t, W.cut + 0.25); show(arrow, t, W.cut + 0.1);
    show(p85, t, W.pct);
  });

  // ---- update ---------------------------------------------------------------------
  const camV = new THREE.Vector3();
  const ranges = [[A, -60, 40], [Bp, 40, 120], [C, 120, 200], [D, 200, 300]];
  function update(t, camPos) {
    camV.copy(camPos);
    for (const [p, a, b] of ranges) p.visible = camPos.x > a && camPos.x < b;
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn, parent } of chars) {
      if (!parent.visible) continue;
      if (fn) fn(t);
      c.face(camV, baseYaw);
    }
  }
  return { g, update };
}
