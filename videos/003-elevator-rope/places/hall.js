// 003 place: the NEW YORK CRYSTAL PALACE, 1854. An iron-and-glass exhibition hall with Otis's hoist tower in the
// middle, the steam engine that hauls it on the right and the crowd behind a brass-and-velvet rope on the left and front.
//   shot 1  (0 to 4.2)      the hook: Otis already high on the platform, the crowd below, the axe goes up
//   shot 5  (22.2 to 39.3)  ONE flight: the hall, Otis steps on, the engine hauls him up, the crowd stares, the owner
//                           shouts, the rope is cut, the platform drops a few inches and holds, the owner's jaw drops
// Local space: floor y = 0, the tower at the origin, its open front facing +z; the engine at +x; crowd at -x and +z.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, metal, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, band, pipe, rivets, pebbles, tree, crate, drum, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, sparks, glint } from '@kit/toy/fx.js';
import { wood, WALNUT, OAK } from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease, back } from '@kit/actor';
import { makeTower, makePlatform, makeRope, makeSteamEngine, axe, RAILX, TOP, CH, DECK, TOOTH_P, SHEAVE_A, SHEAVE_B, SHEAVE_R, DOWN_X, DRUM_R, RED, NAVY } from '../hoist.js';
import { makeCrowd } from '../crowd.js';
import timing from '../timing.json';

const { W, CUT } = timing;

// Light through a glass roof: a high warm sun, cool lilac sky, a little haze for depth.
export const HALL = {
  sunDir: dir(35, 52), sun: '#ffe4bc', sunI: 3.1,
  top: '#93a9c9', hor: '#e9dfd2', gnd: '#6a5f58', glow: 1.8, disc: 14, envI: 0.85,
  haze: '#d8ccc0', hazeD: 0.0095, charTint: '#fffaf0', charShadow: [0.64, 0.63, 0.78],
  bloom: 0.5, exposure: 0.88, sat: 1.12,
};
const SUN = sunAt(HALL, 40, 50);

// ---- the hoist's motion -------------------------------------------------------------
export const RAISE = 7.9, DROP = 0.11;
const RISE0 = W.hauled, RISE1 = 29.4; // the engine winds him up
const PART = 35.02; // the second blow parts the rope
const FALL0 = W.dropped, FALL1 = FALL0 + 0.14;
const BLOWS = [W.cut2, PART];
const CUTY = 1.75; // where the axe meets the rope
export const ledges = (() => {
  const top = RAISE - DROP + CH - 0.05, out = [];
  for (let y = top - Math.floor((top - 0.8) / TOOTH_P) * TOOTH_P; y < TOP - 0.7; y += TOOTH_P) out.push(+y.toFixed(4));
  return out;
})();
export function platY(t) {
  if (t < CUT.s2) return RAISE; // the hook is a look ahead: he is already up
  if (t < RISE0) return 0;
  if (t < RISE1) return RAISE * ease((t - RISE0) / (RISE1 - RISE0));
  if (t < FALL0) return RAISE;
  const s = t - FALL0;
  if (s < 0.14) return RAISE - DROP * (s / 0.14) ** 2;
  return RAISE - DROP + 0.012 * Math.sin((s - 0.14) * 40) * Math.exp(-(s - 0.14) * 14);
}
const bendAt = (t) => (t < CUT.s2 ? 1 : t < PART ? 1 : Math.max(0, 1 - (t - PART) / 0.07));

// ---- the hall's own textures ------------------------------------------------------------
function tileTex() {
  const r = rng(12);
  return canvasTex(512, 512, (c, w, h) => {
    const n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const dark = (i + j) % 2;
      const v = (r() - 0.5) * 10;
      c.fillStyle = dark ? `rgb(${150 + v},${78 + v},${58 + v})` : `rgb(${228 + v},${214 + v},${188 + v})`;
      c.fillRect(i * s, j * s, s, s);
    }
    c.strokeStyle = 'rgba(70,52,46,0.35)'; c.lineWidth = 3;
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke(); c.beginPath(); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); }
    for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(60,40,40,${0.04 + r() * 0.06})`; c.fillRect(r() * w, r() * h, 2 + r() * 8, 1 + r() * 3); }
  }, { repeat: [40, 40] });
}
function windowWallTex() {
  return canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#e6dcc8'; c.fillRect(0, 0, w, h);
    const n = 6, s = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * s + s * 0.14, ww = s * 0.72, top = h * 0.12, bot = h * 0.92;
      const g = c.createLinearGradient(0, top, 0, bot);
      g.addColorStop(0, '#cfe2f0'); g.addColorStop(1, '#f6ead4');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(x, bot); c.lineTo(x, top + ww / 2); c.arc(x + ww / 2, top + ww / 2, ww / 2, Math.PI, 0); c.lineTo(x + ww, bot); c.closePath(); c.fill();
      c.strokeStyle = '#4c5568'; c.lineWidth = 6; c.stroke();
      c.lineWidth = 3;
      for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x + (ww * k) / 4, top + ww * 0.2); c.lineTo(x + (ww * k) / 4, bot); c.stroke(); }
      for (let y = top + ww / 2; y < bot; y += 44) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + ww, y); c.stroke(); }
    }
    c.fillStyle = '#c8b48a'; c.fillRect(0, h * 0.95, w, h * 0.05);
  }, { repeat: [6, 1] });
}

// ---- dressing -----------------------------------------------------------------------
function column(h, { color = '#efe3c4', trim = brass(0.25) } = {}) {
  const g = new THREE.Group(), p = paint(color, { roughness: 0.32 });
  g.add(M(rbox(0.7, 0.5, 0.7, 0.04), p, { at: [0, 0.25, 0] }));
  g.add(M(lathe([[0.3, 0], [0.26, 0.12], [0.2, 0.24], [0.18, h - 1.0], [0.24, h - 0.7], [0.36, h - 0.5], [0.42, h - 0.42]], 24), p, { at: [0, 0.5, 0] }));
  for (const y of [0.9, h - 0.5]) g.add(M(band(0.21, 0.08, 0.02, 24), trim, { at: [0, y, 0] }));
  g.add(M(rbox(0.95, 0.2, 0.95, 0.03), p, { at: [0, h + 0.1, 0] }));
  return g;
}
function stanchion() {
  return G(
    M(cyl(0.18, 0.05, 20), brass(0.2), { at: [0, 0.025, 0] }),
    M(cyl(0.03, 0.95, 10), brass(0.18), { at: [0, 0.5, 0] }),
    M(new THREE.SphereGeometry(0.06, 14, 10), brass(0.16), { at: [0, 1.0, 0] }),
  );
}
function displayCase(w = 1.4, seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(rbox(w, 0.8, 0.8, 0.03), wood(WALNUT, seed), { at: [0, 0.4, 0] }));
  g.add(M(rbox(w + 0.04, 0.05, 0.84, 0.01), brass(0.22), { at: [0, 0.82, 0] }));
  g.add(M(rbox(w - 0.06, 0.6, 0.74, 0.01), glass('#cfe6f0', 0.25), { at: [0, 1.15, 0], cast: false }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.035, 0.62, 0.035, 0.005), brass(0.2), { at: [x * (w / 2 - 0.04), 1.15, z * 0.36] }));
  // things inside: brass instruments, a red cushion
  g.add(M(rbox(w * 0.6, 0.06, 0.4, 0.02), matte('#8a2a30', 0.8), { at: [0, 0.88, 0] }));
  for (let i = 0; i < 3; i++) g.add(M(r() < 0.5 ? cyl(0.07, 0.18, 16) : new THREE.SphereGeometry(0.09, 14, 10), r() < 0.5 ? brass(0.2) : steel(0.25), { at: [(i - 1) * w * 0.22, 1.0, (r() - 0.5) * 0.2] }));
  return g;
}
function urn(color = '#2f5d50') {
  return G(
    M(rbox(0.8, 1.0, 0.8, 0.04), paint('#e9e0cc', { roughness: 0.4 }), { at: [0, 0.5, 0] }),
    M(lathe([[0.15, 0], [0.32, 0.08], [0.45, 0.4], [0.4, 0.75], [0.25, 0.9], [0.32, 1.0], [0.3, 1.05]], 28), paint(color), { at: [0, 1.0, 0] }),
    M(band(0.45, 0.06, 0.015, 28), brass(0.2), { at: [0, 1.42, 0] }),
  );
}
function palm(seed = 1) {
  const g = new THREE.Group();
  g.add(M(lathe([[0.25, 0], [0.32, 0.5], [0.36, 0.55], [0, 0.55]], 20), paint('#b8573a'), {}));
  g.add(M(band(0.33, 0.05, 0.015, 20), brass(0.22), { at: [0, 0.45, 0] }));
  const t = tree(2.6, seed, ['#4f7a3c', '#5f8a44', '#3f6a34']);
  t.position.y = 0.5;
  g.add(t);
  return g;
}
function gasLamp() {
  const g = new THREE.Group();
  g.add(M(cyl(0.05, 3.4, 10, 0.08), iron(0.4), { at: [0, 1.7, 0] }), M(cyl(0.2, 0.2, 14), iron(0.4), { at: [0, 0.1, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(pipe([[0, 3.2, 0], [s * 0.35, 3.35, 0], [s * 0.5, 3.25, 0]], 0.02, 6, 10), brass(0.25)));
    g.add(M(new THREE.SphereGeometry(0.13, 16, 12), glow('#ffe2a8', 2.2), { at: [s * 0.5, 3.4, 0], cast: false }));
    g.add(M(lathe([[0.02, 0.2], [0.15, 0.1], [0.17, 0]], 14), brass(0.2), { at: [s * 0.5, 3.45, 0] }));
  }
  return g;
}
function banner(color, seed) {
  const r = rng(seed), g = new THREE.Group();
  const tex = canvasTex(128, 384, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    c.fillStyle = r() < 0.5 ? '#f4e8c8' : '#f0b83a';
    if (r() < 0.5) { c.fillRect(0, h * 0.3, w, h * 0.12); c.fillRect(0, h * 0.58, w, h * 0.12); } else { c.beginPath(); c.arc(w / 2, h * 0.42, w * 0.28, 0, 6.283); c.fill(); }
    c.fillStyle = '#f0b83a'; c.beginPath(); c.moveTo(0, h * 0.9); c.lineTo(w / 2, h); c.lineTo(w, h * 0.9); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  });
  g.add(M(new THREE.PlaneGeometry(1.1, 3.2), matte('#ffffff', 0.85, { map: tex, side: THREE.DoubleSide }), { at: [0, -1.6, 0], cast: false }));
  g.add(M(cyl(0.025, 1.3, 8), brass(0.2), { rot: [0, 0, Math.PI / 2] }));
  return g;
}
function bench() {
  const g = new THREE.Group(), w = wood(OAK, 9);
  g.add(M(rbox(1.8, 0.07, 0.45, 0.02), w, { at: [0, 0.45, 0] }), M(rbox(1.8, 0.4, 0.05, 0.02), w, { at: [0, 0.75, -0.2], rot: [-0.15, 0, 0] }));
  for (const x of [-0.8, 0.8]) g.add(M(rbox(0.06, 0.45, 0.42, 0.01), iron(0.4), { at: [x, 0.22, 0] }));
  return g;
}
// a small exhibit machine for the background: a cast-iron press with a red flywheel
function pressMachine() {
  const g = new THREE.Group();
  g.add(M(rbox(1.6, 0.3, 1.0, 0.03), matte('#5d5a62', 0.7), { at: [0, 0.15, 0] }));
  for (const x of [-0.6, 0.6]) g.add(M(rbox(0.16, 2.0, 0.3, 0.03), paint('#2f5d50'), { at: [x, 1.2, 0] }));
  g.add(M(rbox(1.4, 0.25, 0.4, 0.03), paint('#2f5d50'), { at: [0, 2.2, 0] }));
  g.add(M(new THREE.TorusGeometry(0.6, 0.06, 10, 32), paint(RED), { at: [0.9, 1.4, 0], rot: [0, Math.PI / 2, 0] }));
  g.add(M(cyl(0.12, 0.3, 12), brass(0.2), { at: [0.9, 1.4, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(rbox(0.9, 0.08, 0.7, 0.02), steel(0.3), { at: [0, 0.9, 0] }));
  return g;
}

export function buildHall() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ---- floor and the far hall ----
  g.add(M(new THREE.PlaneGeometry(90, 90), mapped(tileTex(), 0.5, { roughness: 0.42 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  // a red carpet runner from the front to the barrier
  g.add(M(new THREE.PlaneGeometry(2.0, 18), matte('#8a2a30', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [-0.5, 0.006, 11.5], cast: false }));
  for (const x of [-1.5, 0.5]) g.add(M(new THREE.PlaneGeometry(0.12, 18), matte('#e0b040', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [x, 0.008, 11.5], cast: false }));
  // back wall of arched windows, and side walls
  const wallMat = mapped(windowWallTex(), 0.8, { emissive: new THREE.Color('#5a5448'), emissiveIntensity: 0.6 });
  wallMat.emissiveMap = wallMat.map;
  g.add(M(new THREE.PlaneGeometry(60, 15), wallMat, { at: [0, 7.5, -19], cast: false }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(44, 15), wallMat, { at: [s * 29, 7.5, 2], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  // columns: a back row under the gallery, side rows, a front row
  for (let x = -24; x <= 24; x += 6) g.add(at(column(7), x, 0, -12));
  for (let x = -24; x <= 24; x += 6) g.add(at(column(6.4, { color: '#e9dcbc' }), x, 7.4, -12));
  for (let z = -6; z <= 20; z += 6.5) for (const s of [-1, 1]) g.add(at(column(13.6), s * 20, 0, z));
  for (let x = -14; x <= 14; x += 7) if (Math.abs(x) > 5) g.add(at(column(13.6), x, 0, 24));
  // the gallery: a deck over the back aisle with a balustrade and an arcade of arches
  g.add(M(rbox(52, 0.4, 7.4, 0.05), paint('#e6d9b8', { roughness: 0.45 }), { at: [0, 7.2, -15.4] }));
  g.add(M(rbox(52, 0.12, 0.2, 0.02), brass(0.25), { at: [0, 8.3, -11.75] }), M(rbox(52, 0.3, 0.3, 0.03), paint('#e6d9b8'), { at: [0, 7.1, -11.7] }));
  const balusters = [];
  for (let x = -25.8; x <= 25.8; x += 0.32) balusters.push(x);
  const bal = new THREE.InstancedMesh(lathe([[0.05, 0], [0.07, 0.15], [0.035, 0.5], [0.06, 0.8], [0.04, 0.9]], 10), paint('#2a3048', { roughness: 0.4 }), balusters.length);
  const mtx = new THREE.Matrix4();
  balusters.forEach((x, i) => bal.setMatrixAt(i, mtx.makeTranslation(x, 7.4, -11.75)));
  bal.castShadow = true;
  g.add(bal);
  for (let x = -21; x <= 21; x += 6) g.add(M(new THREE.TorusGeometry(2.8, 0.16, 8, 24, Math.PI), paint('#e9dcbc', { roughness: 0.4 }), { at: [x, 6.7, -11.95], cast: false }));
  // banners hanging from the gallery, and the hall's name across it
  const BAN = ['#2b4d8c', '#b8352e', '#2f5d50', '#e0b040', '#6a3a7a', '#2b4d8c', '#b8352e', '#2f5d50'];
  BAN.forEach((c, i) => { const b = banner(c, i + 3); at(b, -19.5 + i * 5.6, 9.9, -11.5); g.add(b); });
  const title = M(rbox(13, 1.1, 0.12, 0.03), mapped(signTex([{ t: 'CRYSTAL PALACE', size: 0.8 }], { w: 1024, h: 96, bg: NAVY, fg: '#f6d37a', border: '#f2b24a', pad: 0.08 }), 0.5, { roughness: 0.4 }), { at: [-1.2, 10.4, -11.6] });
  g.add(title);
  g.add(M(rbox(10, 0.7, 0.1, 0.02), mapped(signTex([{ t: 'INDUSTRY OF ALL NATIONS', size: 0.78 }], { w: 1024, h: 80, bg: '#efe3c4', fg: '#24345c', border: '#b8352e', pad: 0.08 }), 0.6), { at: [-1.2, 9.5, -11.6] }));
  // the glass roof: a barrel vault of iron ribs over the whole hall (the ribs throw stripes of shade on the floor)
  const ribMat = paint('#e9dcbc', { roughness: 0.4 });
  const arcPts = (n = 20) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (i / n); return new THREE.Vector3(0, 13.8 + Math.sin(a) * 7, 2.5 - Math.cos(a) * 21.5); });
  const arc = arcPts();
  for (let x = -27; x <= 27; x += 3) g.add(M(pipe(arc.map((p) => p.clone().setX(x)), 0.11, 6, 60), ribMat));
  for (let i = 1; i < 20; i += 2) { const p = arc[i]; g.add(M(rbox(56, 0.12, 0.12, 0.02), ribMat, { at: [0, p.y, p.z] })); }
  const vault = new THREE.CylinderGeometry(1, 1, 56, 40, 1, true, -Math.PI / 2, Math.PI);
  vault.rotateZ(Math.PI / 2);
  g.add(M(vault, glass('#cfe0ee', 0.12), { at: [0, 13.8, 2.5], scale: [1, 7, 21.5], cast: false, receive: false }));
  // the dome's drum at the crossing, far left
  g.add(M(cyl(6, 3, 32, 6), paint('#e9dcbc', { roughness: 0.4 }), { at: [-30, 21, -6], cast: false }));

  // ---- exhibits round the hall ----
  const dress = [
    [displayCase(1.6, 2), -9.5, 0, -6, 0.2], [displayCase(1.4, 5), -13, 0, -3.5, 0.6], [displayCase(1.6, 7), 10.5, 0, -7.5, -0.2],
    [urn('#2f5d50'), -7.5, 0, -9.5, 0], [urn('#7a2a30'), 8.5, 0, -10, 0], [pressMachine(), 13.5, 0, -2.5, -0.6], [pressMachine(), -14, 0, 4.5, 0.9],
    [palm(3), -5.5, 0, -10.5, 0], [palm(4), 6, 0, -10.5, 0], [palm(5), -16, 0, -8, 0], [palm(6), 16.5, 0, 4, 0], [palm(8), -11, 0, 10, 0],
    [gasLamp(), -4.6, 0, 6.2, 0], [gasLamp(), 7.4, 0, 6.6, 0], [gasLamp(), -9, 0, -1, 0], [bench(), -10.5, 0, 6.5, 0.6], [bench(), 11.5, 0, 9, -0.7],
  ];
  for (const [o, x, y, z, ry] of dress) g.add(at(o, x, y, z, ry));
  // a fountain basin far back right
  g.add(M(lathe([[0, 0], [2.0, 0], [2.0, 0.5], [1.85, 0.55], [1.8, 0.25], [0, 0.25]], 40), paint('#e9e0cc', { roughness: 0.35 }), { at: [15, 0, -14] }));
  g.add(M(new THREE.CircleGeometry(1.8, 40), new THREE.MeshPhysicalMaterial({ color: '#5aa6c8', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.8 }), { rot: [-Math.PI / 2, 0, 0], at: [15, 0.45, -14], cast: false }));
  g.add(M(lathe([[0.3, 0], [0.12, 0.3], [0.1, 1.5], [0.6, 1.7], [0.55, 1.8], [0.05, 1.8], [0.06, 2.4], [0, 2.5]], 24), brass(0.2), { at: [15, 0.2, -14] }));
  // crates of exhibits waiting by the engine, a water barrel, sacks of coal
  g.add(at(crate(0.7, 2, '#b08a5a'), 7.2, 0, -2.6, 0.3), at(crate(0.6, 3, '#9a7a4a'), 7.1, 0.7, -2.5, -0.2), at(crate(0.8, 4, '#b08a5a'), 8.2, 0, -1.6, 0.6));
  g.add(at(drum('#2f5d50', 0.9, 0.32), 9.0, 0, 1.6, 0), at(drum('#b8352e', 0.9, 0.32), 9.6, 0, 2.1, 0.5));

  // ---- the barrier: brass stanchions and a sagging velvet rope round the tower and engine ----
  const BAR = [[-3.2, -2.4], [-3.2, 2.6], [8.4, 2.6], [8.4, -2.4]];
  const posts = [];
  for (let i = 0; i < BAR.length - 1; i++) {
    const [ax, az] = BAR[i], [bx, bz] = BAR[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.3));
    for (let k = 0; k < n; k++) posts.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  posts.push(BAR[BAR.length - 1]);
  const velvet = matte('#9a1f2a', 0.7);
  posts.forEach(([x, z], i) => {
    g.add(at(stanchion(), x, 0, z));
    if (i) {
      const [px, pz] = posts[i - 1];
      g.add(M(pipe([[px, 0.92, pz], [(px + x) / 2, 0.72, (pz + z) / 2], [x, 0.92, z]], 0.03, 6, 14), velvet));
    }
  });
  // a little plaque on a stand by the barrier
  g.add(at(G(M(cyl(0.03, 1.0, 8), brass(0.2), { at: [0, 0.5, 0] }), M(rbox(0.6, 0.4, 0.04, 0.01), mapped(signTex(['E. G. OTIS', { t: 'YONKERS N.Y.', size: 0.6 }], { w: 256, h: 160, bg: '#efe3c4', fg: '#24345c' }), 0.5), { at: [0, 1.15, 0], rot: [-0.4, 0, 0] })), -2.3, 0, 2.2, 0.4));

  // ---- the hoist ----
  const tower = makeTower({ ledges });
  g.add(tower.g);
  const plat = makePlatform();
  g.add(plat.g);
  const eng = makeSteamEngine();
  at(eng.g, DOWN_X + DRUM_R, 0, 0);
  g.add(eng.g);
  const ropeUp = makeRope(64, 0.035), ropeLow = makeRope(8, 0.035);
  g.add(ropeUp.g, ropeLow.g);
  const DRUM_TOP = [DOWN_X, 1.1, 0];
  // the rope's path over the two sheaves, as points
  const overSheave = (c, from, to, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [c[0] + Math.cos(a) * SHEAVE_R, c[1] + Math.sin(a) * SHEAVE_R, 0]; });
  const OVER = [...overSheave(SHEAVE_A, Math.PI, Math.PI / 2), ...overSheave(SHEAVE_B, Math.PI / 2, 0)];
  timed.push((t) => {
    const y = platY(t), b = bendAt(t);
    plat.g.position.y = y;
    plat.set({ bend: b });
    const eye = plat.ropeEye(b);
    const eyeW = [eye[0], eye[1] + y, eye[2]];
    const parted = t >= PART;
    if (!parted) {
      // one taut rope: from the platform up, over both sheaves, down to the drum
      ropeUp.set([eyeW, ...OVER, [DOWN_X, CUTY, 0]], { smooth: false });
      ropeLow.set([[DOWN_X, CUTY, 0], DRUM_TOP], { smooth: false });
    } else {
      const s = t - PART;
      // the free end leaps up and swings; the run to the platform goes slack and bows
      const up = 0.9 * (1 - Math.exp(-s * 5)) + DROP * Math.min(1, s / 0.2), sw = 0.35 * Math.sin(s * 5.5) * Math.exp(-s * 1.2);
      const bow = 0.4 * Math.min(1, s / 0.25) * (1 + 0.15 * Math.sin(s * 7) * Math.exp(-s));
      const midY = (eyeW[1] + SHEAVE_A[1]) / 2;
      const slackRun = [eyeW, [0.12 * bow, eyeW[1] + 0.6, 0.05 * bow], [bow, midY, 0.2 * bow], [0.2 * bow, SHEAVE_A[1] - 0.4, 0.05 * bow], OVER[0]];
      const curve = new THREE.CatmullRomCurve3(slackRun.map((p) => new THREE.Vector3(...p)));
      const run = curve.getPoints(16).map((v) => [v.x, v.y, v.z]);
      ropeUp.set([...run, ...OVER.slice(1), [DOWN_X + sw * 0.3, CUTY + up + 2.2, 0], [DOWN_X + sw, CUTY + up, sw * 0.3]], { smooth: false });
      const flop = Math.min(1, s / 0.4);
      ropeLow.set([[DOWN_X + 0.25 * flop, CUTY - 0.35 * flop, 0.15 * flop], [DOWN_X + 0.05, 1.45, 0], DRUM_TOP], { smooth: true });
    }
    // sheaves, drum, flywheel turn with the rope
    tower.sheaveA.userData.wheel.rotation.z = -y / SHEAVE_R;
    tower.sheaveB.userData.wheel.rotation.z = -y / SHEAVE_R;
    eng.update(y / DRUM_R * 1.0 + (t > CUT.s2 && t < PART ? 0 : 0));
  });

  // ---- people ----
  const OTIS = { costume: { kind: 'suit', jacket: '#2b3550', tie: '#c44140', square: '#f4efe2' }, hat: 'topper', hatOpt: { color: '#1d1c24', band: '#7c2530' }, hair: 'side', hairColor: '#3a2a20' };
  const OWNER = { costume: { kind: 'suit', jacket: '#6a3a2a', tie: '#e0b040', pin: '#f0b83a' }, hat: 'topper', hatOpt: { color: '#5a5048', band: '#1a1a1a' }, hair: 'side', hairColor: '#8a8a8a', moustache: true, glasses: true };
  const HAND = { costume: { kind: 'overalls', denim: '#3f6fb0', shirt: '#efe6cf', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#3a4c7c' }, hairColor: '#7a4a2a' };
  const STOKER = { costume: { kind: 'overalls', denim: '#5a6f8a', shirt: '#e9d9b8', kerchief: '#f0b53a' }, hat: 'cap', hatOpt: { color: '#6a4a3a', band: '#3a2a22' }, hairColor: '#2b2420' };

  // Otis rides the platform: his cast lives on the platform group (at rest it lines up with the hall floor)
  const pcast = makeCast(plat.g);
  const otis = pcast.add('otis', makeStickman(OTIS), { at: [0.05, DECK, 0.1], yaw: 0.55, face: 'calm' });
  // the hook: up there already, presenting himself, then a nod down to the man with the axe
  otis.at(-1).lookAt([-3, 1.5, 6] , { dur: 1.2 });
  otis.at(0.15).wave({ hand: 'L', dur: 1.3, high: 0.9 });
  otis.at(1.5).lookAt([2.9, -6, -0.2], { dur: 2.6 });
  otis.at(2.9).point([2.9, -6.2, 0], { hand: 'R', hold: 1.2 }).face('smug');
  // the fair: he starts on the floor in front of the platform, greets the crowd, steps on
  otis.at(5).stand({ at: [0.35, 0, 1.4], yaw: -0.5 });
  otis.at(5).face('calm');
  otis.at(CUT.s5).lookAt([-4, 1.6, 5], { dur: 3.0 });
  otis.at(22.9).wave({ hand: 'R', dur: 1.4, high: 0.85 });
  otis.at(W.stepped - 0.25).walkTo([0.05, DECK, 0.05], { speed: 2.0, yaw: 0.35 });
  otis.at(26.6).lookAt([-4, 1.5, 5], { dur: 2.0 }).face('smug');
  otis.at(W.hauled + 0.1).handsOnHips({ dur: 3.4 });
  otis.at(28.6).lookAt([-4, -6, 5], { dur: 4.4 });
  otis.at(31.4).lookAt([2.9, -6, -0.2], { dur: 1.6 });
  otis.at(32.6).point([2.9, -6.2, 0], { hand: 'R', hold: 0.9 });
  otis.at(PART + 0.05).flinch(0.35);
  otis.at(FALL1 + 0.3).face('smug');
  otis.at(W.stopped - 0.15).wave({ hand: 'R', dur: 1.6, high: 0.95 }).lookAt([-4, -6, 5], { dur: 2.6 });
  otis.at(W.stopped).face('happy');

  // the hand with the axe, by the rope's run down to the drum
  const hand = cast.add('hand', makeStickman(HAND), { at: [2.82, 0, -0.55], yaw: 0.78, face: 'stern' });
  const ax = axe();
  g.add(ax);
  cast.attach(ax, -10, hand.actor.sockets.handR, { pos: [0, -0.12, 0], rot: [0.35, 0, 0] });
  hand.at(-1).lookAt([DOWN_X, CUTY, 0]);
  hand.at(2.55).reach([2.95, 2.75, -0.35], { hand: 'R', in: 0.6 }); // the hook: the axe goes up and stays up
  hand.at(5).lookAt([0, 9, 0], { dur: 1 });
  hand.at(CUT.s5).lookAt([0.3, 1.6, 2], { dur: 5 });
  hand.at(28.4).lookAt([0, 9.5, 0], { dur: 3.6 });
  hand.at(32.2).lookAt([DOWN_X, CUTY, 0], { dur: 3.4 });
  hand.at(32.45).hammer([3.04, CUTY + 0.2, -0.32], { times: BLOWS, hand: 'R', lift: 0.8 });
  hand.at(PART + 0.3).lookAt([0, 10, 0], { dur: 3 }).face('worried');
  hand.at(FALL1 + 0.4).face('happy');
  // the stoker at the engine's lever
  const stoker = cast.add('stoker', makeStickman(STOKER), { at: [7.5, 0, 0.5], yaw: -0.59, face: 'calm' });
  const LEVER = [7.1, 1.1, 1.1];
  stoker.at(-1).lookAt([0, 9, 0]);
  stoker.at(CUT.s5).lookAt([0.5, 1.4, 1.5], { dur: 4.8 });
  stoker.at(W.steam - 0.35).pullLever(LEVER, { hand: 'R', dir: [0, -0.3, -1], dist: 0.3, dur: 0.4, hold: 1.2 });
  stoker.at(W.steam - 0.4).lookAt(LEVER, { dur: 1.5 });
  stoker.at(29.0).lookAt([0, 9, 0], { dur: 10 });
  stoker.at(W.screamed).gasp(0.9);
  timed.push((t) => { eng.lever.rotation.x = t > W.steam && t < 34 ? -0.45 * Math.min(1, (t - W.steam) / 0.35) : 0; });

  // the factory owner: front row, at the corner of the barrier
  const owner = cast.add('owner', makeStickman(OWNER), { at: [-1.35, 0, 3.3], yaw: 2.75, face: 'smug' });
  owner.at(-1).lookAt(otis);
  owner.at(CUT.s5).handsOnHips({ dur: 6 }).lookAt(otis, { dur: 8.4 });
  owner.at(29.9).laugh(0.9);
  owner.at(30.55).turnTo(0.95, { dur: 0.35 });
  owner.at(30.7).lookAt([1.4, 1.9, 5.6], { dur: 0.9 }).face('angry');
  owner.at(W.shouted - 0.05).says(1.15).point(otis, { hand: 'L', hold: 1.2 });
  owner.at(31.75).lookAt(otis, { dur: 2.3 });
  owner.at(32.2).turnTo(2.6, { dur: 0.4 });
  owner.at(33.0).face('smug');
  owner.at(34.0).lookAt([DOWN_X, CUTY, 0], { dur: 1.0 });
  owner.at(35.0).lookAt(otis, { dur: 6 });
  owner.at(36.2).turnTo(1.0, { dur: 0.5 });
  owner.at(W.owner3 - 0.4).lookAt([1.2, 2.3, 5.4], { dur: 2 });
  owner.at(W.owner3 - 0.2).face('shock');
  owner.at(W.mouth - 0.1).gasp(1.2);

  // the crowd: three rows outside the barrier on the left and the front
  const spots = [];
  const r = rng(77);
  for (let z = -1.6; z <= 2.0; z += 0.95) for (const [x, k] of [[-3.95, 0], [-4.8, 1], [-5.7, 2]]) spots.push([x + (r() - 0.5) * 0.25, z + k * 0.3 + (r() - 0.5) * 0.2, 1.57 + (r() - 0.5) * 0.4]);
  for (const [x, z] of [[-3.4, 3.4], [-2.45, 3.45], [-3.7, 4.3], [-2.75, 4.25], [-1.8, 4.35], [-1.0, 4.4], [-3.3, 5.15], [-2.3, 5.2], [-1.4, 5.25], [-4.5, 3.6], [-4.7, 4.6]]) spots.push([x + (r() - 0.5) * 0.15, z + (r() - 0.5) * 0.15, Math.atan2(-x, -z) + (r() - 0.5) * 0.4]);
  const crowd = makeCrowd(cast, spots, { seed: 9, prefix: 'c' });
  crowd.each((c, j, i) => {
    c.at(-1).lookAt(otis);
    if (i % 4 === 1) c.at(1.6 + j).point(otis, { hand: j < 0.5 ? 'L' : 'R', hold: 1.4 });
    c.at(CUT.s5).lookAt(i % 5 === 2 ? crowd.roles[(i + 1) % crowd.roles.length] : otis, { dur: 2.5 + j * 2 });
    c.at(25.2 + j).lookAt(otis);
    if (i % 3 === 0) c.at(W.stared + j * 0.5).point(otis, { hand: j < 0.5 ? 'L' : 'R', hold: 1.3 });
    if (i % 5 === 1) c.at(30.2 + j * 0.6).laugh(0.9);
    c.at(W.screamed - 0.05 + j * 0.2)[i % 3 ? 'gasp' : 'flinch'](i % 3 ? 1.4 : 0.9);
    c.at(W.screamed).face('worried');
    c.at(35.6 + j * 0.3).face('wide');
    if (i % 2 === 0) c.at(36.7 + j * 0.6).cheer(1.6);
    else c.at(37.0 + j * 0.5).face('happy');
  });
  // visitors on the gallery, far behind
  const gallery = makeCrowd(cast, [[-8.5, -12.6, 0.3], [-7.7, -12.5, 0.1], [-3.2, -12.6, 0.1], [3.6, -12.5, -0.1], [4.4, -12.6, -0.2], [9.5, -12.5, -0.4]], { seed: 4, y: 7.4, prefix: 'g' });
  gallery.each((c, j) => { c.at(-1).lookAt(otis); c.at(W.screamed + j * 0.3).gasp(1.0); });

  // ---- effects ----
  const dust = puffs(), sp = sparks();
  g.add(dust.g, sp.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.2, color: '#d9cbb4', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  // the axe: rope fibres burst at each blow
  BLOWS.forEach((bt, i) => dust.burst(bt, [DOWN_X, CUTY, 0.05], { count: 8, size: 0.16, color: '#e2c88e', life: 0.7, spread: 0.35, rise: 0.1, opacity: 0.8, seed: 50 + i }));
  // the catches bite: sparks off both racks
  for (const s of [-1, 1]) sp.burst(FALL1, [s * 1.24, RAISE - DROP + CH, 0.1], { count: 14, speed: 3.4, life: 0.35, streak: 0.05, dir: [-s * 0.3, 0.5, 1], cone: 0.7, seed: 7 + s });
  // steam from the stack: thin while idle, thick while hauling
  const stack = smoke({ at: [DOWN_X + DRUM_R + eng.chimney[0], eng.chimney[1], eng.chimney[2]], rate: 7, life: 3.2, rise: 1.2, drift: [-0.25, 0.1], size: [0.35, 2.0], color: ['#f2eee8', '#d2ccd4'], opacity: (b) => (b > W.steam - 0.2 && b < RISE1 + 0.4 ? 0.6 : 0.22), seed: 3 });
  const exhaust = smoke({ at: [DOWN_X + DRUM_R + 2.1, 1.2, -0.95], rate: 9, life: 1.2, rise: 0.5, drift: [0.4, 0.3], size: [0.15, 0.8], color: '#f4f0ea', opacity: 0.45, from: W.steam, to: RISE1, seed: 6, soft: true });
  g.add(stack.g, exhaust.g);
  const stars = glint([
    { at: [-RAILX + 0.02, 1.2 + 2.2 * 2, 0.2], size: 0.7, t0: 23.4 },
    { at: [SHEAVE_A[0], SHEAVE_A[1], 0.15], size: 0.8, t0: 29.6 },
    { at: (t) => [1.0, platY(t) + CH, 0.12], size: 0.8, t0: W.stopped + 0.1 },
    { at: [DOWN_X + DRUM_R + 2.35, 5.1, 0.42], size: 0.8, t0: 27.9 },
    { at: [1.2, 1.0, 2.6], size: 0.5, t0: 2.0 },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); sp.update(t); stack.update(t); exhaust.update(t); stars.update(t); });

  // ---- flights ----
  const shots = [
    // the hook: on Otis up high, down past the height to the crowd, then to the axe going up
    { name: 'hall: he stands high above the crowd, the axe goes up', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 22,
      T: [CUT.s1, 1.3, 2.4, 3.3, CUT.s2],
      pos: [[3.2, 10.6, 6.2], [4.6, 8.4, 9.4], [5.8, 3.4, 10.0], [2.6, 2.4, 6.4], [2.4, 2.2, 5.8]],
      look: [[0.1, 9.9, 0.1], [0.0, 7.8, 0], [-1.6, 2.4, 2.2], [3.0, 1.9, -0.2], [3.0, 2.0, -0.3]],
      fov: [32, 34, 38, 36, 35], focus: [7.0, 10.0, 10.3, 6.6, 6.1], K: [90, 110, 120, 90, 90], band: 0.04 },
    // ONE flight through the whole demonstration
    { name: 'hall: up he goes, the rope is cut, it holds', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: SUN, shadow: 26,
      T: [CUT.s5, 24.6, W.stepped, 26.9, W.steam + 0.1, 28.6, 29.4, W.stared + 0.4, 31.8, 32.6, W.cut2 + 0.1, W.screamed + 0.15, FALL0 + 0.1, W.stopped + 0.3, 37.6, W.mouth + 0.2, CUT.s6],
      pos: [[9.5, 11.5, 21], [6.5, 5.5, 13], [5.0, 2.6, 7.6], [2.8, 1.9, 6.2], [7.4, 2.2, 6.0], [4.6, 5.5, 7.6], [3.6, 9.4, 6.8], [2.0, 9.2, 5.8], [1.6, 1.9, 6.3], [0.9, 2.1, 5.0], [0.9, 2.1, 4.6], [2.6, 2.7, 7.6], [3.4, 6.8, 8.4], [3.0, 8.8, 6.4], [2.2, 4.6, 6.8], [1.2, 1.9, 5.4], [1.0, 1.85, 5.1]],
      look: [[-0.8, 5.5, 0], [-0.3, 3.0, 0], [0.2, 1.4, 0.5], [0.15, 1.3, 0.3], [7.1, 1.3, 0.5], [0.4, 6.0, 0], [0.1, 9.3, 0.1], [-3.6, 1.6, 2.2], [-1.3, 1.5, 3.3], [3.0, 1.7, -0.3], [3.15, 1.75, -0.2], [-2.6, 2.4, 2.2], [0.2, 9.4, 0], [0.2, 9.1, 0.1], [-0.8, 3.0, 2.6], [-1.3, 1.5, 3.3], [-1.3, 1.5, 3.3]],
      fov: [42, 38, 32, 31, 34, 34, 31, 36, 31, 37, 38, 38, 33, 31, 34, 29, 28], focus: [23, 15, 7.0, 6.2, 7.6, 9.5, 7.0, 8.0, 4.4, 5.4, 5.3, 8.0, 9.5, 7.0, 6.0, 3.3, 3.0], K: [80, 90, 100, 100, 110, 110, 100, 100, 90, 90, 90, 110, 100, 100, 100, 80, 80], band: 0.04 },
  ];

  const labels = [
    ['NEW YORK 1854', { at: [-1.2, 7.3, -11.4], from: W.newYork, to: 26.4, size: 0.06 }],
    ['A FEW INCHES', { at: (t) => [0.3, platY(t) - 0.1, 1.2], from: W.inches, to: 37.5, rim: '#f6c35a', icon: 'tick', size: 0.05 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
      pcast.update(t);
    },
  };
}
