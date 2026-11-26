// 016 place: BARBOUR'S HOUSE in Los Angeles: a stucco ranch house, the driveway with the orange Datsun (rear plate to the
// street), the curbside mailbox, the street. Four visits, each its own time:
//   s1   0.00   the hook: close on the rear plate NO PLATE, out to Barbour tightening it; he stands, hands on hips
//   s3   15.3   four weeks later: one court notice in the mailbox; the mail carrier brings dozens, then tips out hundreds
//   s6   32.9   months later: a mountain of notices round the mailbox; up it to the roof; down to Barbour typing replies
//   s10  57.4   he kept his plates: he polishes the plate and waves
// Local space: the house front wall at z = -2 (its back toward -z), the street along x at z = 8.3 to 16. Cameras stand at
// +z (the street side) and look toward -z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, pebbles, tufts, forestHill, concreteTex, grassTex, corrugatedTex, signTex, rng, poleLine } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { makeDatsun, mailbox, envelopes, envelopeProp, heapTex, palmTree, hedge, flowerBush, streetLight, hydrant, rag, screwdriver, FONT, once } from '../props.js';
import { BARBOUR, CARRIER } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

const SUN = sunAt(MOOD.GOLDEN, 24, 27);
const SUN6 = { ...sunAt(MOOD.GOLDEN, 40, 30), exposure: 0.74 };
const SUN10 = sunAt(MOOD.GOLDEN, 14, 22);

// ---- measures ----
const CAR = { x: 5.0, z: 1.0 }; // the Datsun, nose toward the garage (-z), rear plate toward the street
const PLATE = [CAR.x, 0.45, CAR.z + 2.04]; // the rear plate face
const MB = { x: 1.6, z: 7.6 }; // mailbox post; its door faces the street (+z)
const MOUTH = [MB.x, 1.13, MB.z + 0.36];
const HEAP = { x: -0.8, z: 4.6 }; // the mountain of notices (s6)
const TABLE = { x: -3.3, z: -1.0 }; // the card table on the porch (s6)
// times
const T_DOOR3 = CUT.s3 + 0.25; // he opens the mailbox
const POUR1 = [21.0, 21.95], POUR2 = [22.25, 23.7]; // the carrier's sack: dozens, then hundreds
const HEAP6 = [CUT.s6 - 0.4, 37.2]; // the mountain grows
const TYPE6 = Array.from({ length: 12 }, (_, i) => 38.5 + i * 0.19); // key strikes
const OUT = { s3: [CUT.s3, CUT.s4], s6: [CUT.s6, CUT.s7] };

// ---- textures ----
const asphaltTex = () => canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#4a4650'; c.fillRect(0, 0, w, h);
  const r = rng(12);
  for (let i = 0; i < 1100; i++) { const v = 56 + r() * 40; c.fillStyle = `rgba(${v},${v - 3},${v + 6},0.3)`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); }
}, { repeat: [40, 4] });
const tileTex = (base = '#b8563a') => canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let row = 0; row < 8; row++) for (let k = 0; k < 8; k++) {
    const x = k * 32 + (row % 2) * 16, y = row * 32;
    const v = r() * 0.16 - 0.08;
    c.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 220 : 0},${v > 0 ? 190 : 0},${Math.abs(v)})`;
    c.beginPath(); c.ellipse(x + 16, y + 18, 14, 16, 0, 0, Math.PI); c.fill();
    c.strokeStyle = 'rgba(60,20,10,0.45)'; c.lineWidth = 2; c.beginPath(); c.arc(x + 16, y + 4, 15, 0.2, Math.PI - 0.2); c.stroke();
  }
}, { repeat: [10, 3] });
const stuccoTex = (base) => canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  const r = rng(9);
  for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,250,240' : '90,70,60'},${0.04 + r() * 0.05})`; c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 3, 0, 6.283); c.fill(); }
}, { repeat: [6, 2] });

// A notice card with a drawing of a car he never owned (for the top of the heap)
const KINDS = [['VAN', '#2f8a4c'], ['PICKUP', '#c44140'], ['WAGON', '#7a5838'], ['BEETLE', '#e9c43a'], ['SEDAN', '#4a6fb0']];
const noticeTex = (k) => once('notice' + k, () => canvasTex(512, 340, (c, w, h) => {
  const [kind, col] = KINDS[k];
  c.fillStyle = '#f7f1e2'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#d23b32'; c.fillRect(0, 0, w, 56);
  c.fillStyle = '#ffffff'; c.font = FONT(34); c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText('PARKING NOTICE', w / 2, 30);
  // the car, side on
  c.fillStyle = col; c.strokeStyle = '#2a2430'; c.lineWidth = 5; c.lineJoin = 'round';
  const y0 = 190;
  c.beginPath();
  if (kind === 'VAN') { c.roundRect(110, 90, 290, 100, 18); }
  else if (kind === 'PICKUP') { c.moveTo(100, y0); c.lineTo(100, 140); c.lineTo(230, 140); c.lineTo(250, 96); c.lineTo(330, 96); c.lineTo(350, 140); c.lineTo(410, 140); c.lineTo(410, y0); c.closePath(); }
  else if (kind === 'BEETLE') { c.moveTo(110, y0); c.bezierCurveTo(110, 70, 400, 70, 400, y0); c.closePath(); }
  else if (kind === 'WAGON') { c.moveTo(96, y0); c.lineTo(96, 140); c.lineTo(150, 100); c.lineTo(390, 100); c.lineTo(414, 140); c.lineTo(414, y0); c.closePath(); }
  else { c.moveTo(96, y0); c.lineTo(96, 140); c.lineTo(170, 132); c.lineTo(205, 96); c.lineTo(320, 96); c.lineTo(352, 132); c.lineTo(414, 140); c.lineTo(414, y0); c.closePath(); }
  c.fill(); c.stroke();
  c.fillStyle = '#bfe0ee';
  if (kind !== 'VAN') { c.beginPath(); c.roundRect(kind === 'PICKUP' ? 256 : 190, 106, kind === 'PICKUP' ? 66 : 130, 30, 6); c.fill(); c.stroke(); }
  else { for (const x of [130, 220, 310]) { c.beginPath(); c.roundRect(x, 104, 70, 34, 6); c.fill(); c.stroke(); } }
  c.fillStyle = '#1d1c22';
  for (const x of [165, 345]) { c.beginPath(); c.arc(x, y0 + 4, 26, 0, 6.283); c.fill(); c.fillStyle = '#c9cdd2'; c.beginPath(); c.arc(x, y0 + 4, 10, 0, 6.283); c.fill(); c.fillStyle = '#1d1c22'; }
  c.fillStyle = '#2a2430'; c.textAlign = 'left'; c.font = FONT(30);
  c.fillText('VEHICLE: ' + kind, 32, 262);
  c.fillStyle = '#d23b32'; c.fillText('PLATE: NO PLATE', 32, 306);
}));

// A low stucco ranch house with a tiled gable roof, front wall at z = 0 (front toward +z), spanning x0..x1.
function ranchHouse({ x0, x1, d = 8, h = 2.9, ridge = 4.2, wall = '#ead9bd', roof = '#b8563a', trim = '#2f6f73', garage = null, door = 0, windows = [], seed = 1 } = {}) {
  const g = new THREE.Group(), w = x1 - x0, cx = (x0 + x1) / 2;
  const wm = mapped(stuccoTex(wall), 0.92);
  g.add(M(new THREE.BoxGeometry(w, h, d), wm, { at: [cx, h / 2, -d / 2] }));
  // gable roof along x: two tiled slopes and the ends
  const half = d / 2 + 0.6, rise = ridge - h, slope = Math.hypot(half, rise), ang = Math.atan2(rise, half);
  const tm = mapped(tileTex(roof), 0.7, { roughness: 0.55 });
  for (const s of [-1, 1]) {
    const p = M(new THREE.BoxGeometry(w + 1.2, 0.12, slope), tm, { at: [cx, h + rise / 2, -d / 2 + s * half / 2] });
    p.rotation.x = s * ang;
    g.add(p);
  }
  g.add(M(cyl(0.13, w + 1.25, 10).rotateZ(Math.PI / 2), paint(roof, { roughness: 0.5 }), { at: [cx, ridge + 0.02, -d / 2] }));
  const gable = new THREE.Shape();
  gable.moveTo(-d / 2, 0); gable.lineTo(d / 2, 0); gable.lineTo(0, rise); gable.closePath();
  for (const x of [x0, x1]) { const m = M(new THREE.ExtrudeGeometry(gable, { depth: 0.02, bevelEnabled: false }), wm, { at: [x, h, -d / 2] }); m.rotation.y = Math.PI / 2; g.add(m); }
  // fascia under the eave, a band of trim colour
  g.add(M(rbox(w + 1.2, 0.16, 0.08, 0.02), paint(trim, { roughness: 0.4 }), { at: [cx, h - 0.02, 0.62] }));
  // garage door with panels
  if (garage) {
    const [gx0, gx1] = garage, gw = gx1 - gx0;
    g.add(M(rbox(gw, 2.3, 0.08, 0.02), paint('#f1ece0', { roughness: 0.4 }), { at: [(gx0 + gx1) / 2, 1.15, 0.03] }));
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) g.add(M(rbox(gw / 4 - 0.12, 0.42, 0.03, 0.02), paint('#e2dccd', { roughness: 0.4 }), { at: [gx0 + (k + 0.5) * gw / 4, 0.36 + i * 0.54, 0.08], cast: false }));
    g.add(M(rbox(gw + 0.2, 0.12, 0.1, 0.02), paint(trim, { roughness: 0.4 }), { at: [(gx0 + gx1) / 2, 2.36, 0.05] }));
    g.add(M(rbox(0.2, 0.05, 0.05, 0.01), steel(0.3), { at: [(gx0 + gx1) / 2, 0.4, 0.11] }));
  }
  if (door !== null && door !== undefined && door !== false) {
    g.add(M(rbox(1.0, 2.15, 0.08, 0.02), paint('#e2622c', { roughness: 0.35 }), { at: [door, 1.075, 0.03] }));
    for (const y of [0.55, 1.45]) g.add(M(rbox(0.7, 0.62, 0.02, 0.02), paint('#cf5424', { roughness: 0.35 }), { at: [door, y, 0.08], cast: false }));
    g.add(M(new THREE.SphereGeometry(0.04, 12, 8), brass(0.2), { at: [door + 0.36, 1.0, 0.1] }));
    g.add(M(rbox(1.2, 0.12, 0.1, 0.02), paint(trim), { at: [door, 2.2, 0.05] }));
    // porch lamp
    g.add(M(rbox(0.14, 0.24, 0.1, 0.03), brass(0.25), { at: [door + 0.75, 1.75, 0.06] }), M(cyl(0.05, 0.14, 12), glow('#ffe1a8', 1.6), { at: [door + 0.75, 1.72, 0.12], cast: false }));
  }
  // windows: dark glass that reflects the sky, white frames, teal shutters
  for (const [wx0, wx1, wy0, wy1] of windows) {
    const ww = wx1 - wx0, wh = wy1 - wy0, wcx = (wx0 + wx1) / 2, wcy = (wy0 + wy1) / 2;
    g.add(M(new THREE.PlaneGeometry(ww, wh), new THREE.MeshPhysicalMaterial({ color: '#2e4258', roughness: 0.05, metalness: 0.2, clearcoat: 1, envMapIntensity: 1.6 }), { at: [wcx, wcy, 0.012], cast: false }));
    for (const [a, b, c2, d2] of [[wcx, wy1 + 0.04, ww + 0.16, 0.09], [wcx, wy0 - 0.05, ww + 0.26, 0.1], [wcx, wcy, 0.05, wh]]) g.add(M(rbox(c2, d2, 0.06, 0.015), paint('#f4efe2', { roughness: 0.4 }), { at: [a, b, 0.04] }));
    for (const x of [wx0 - 0.05, wx1 + 0.05]) g.add(M(rbox(0.06, wh + 0.1, 0.06, 0.015), paint('#f4efe2', { roughness: 0.4 }), { at: [x, wcy, 0.04] }));
    for (const s of [-1, 1]) {
      const sh = new THREE.Group();
      sh.position.set(s > 0 ? wx1 + 0.33 : wx0 - 0.33, wcy, 0.05);
      sh.add(M(rbox(0.46, wh + 0.1, 0.05, 0.015), paint(trim, { roughness: 0.4 })));
      for (let i = 0; i < 6; i++) sh.add(M(rbox(0.38, 0.02, 0.02, 0.005), paint('#245659', { roughness: 0.4 }), { at: [0, -wh / 2 + (i + 0.6) * (wh / 6), 0.03], cast: false }));
      g.add(sh);
    }
    // a flower box
    g.add(M(rbox(ww * 0.9, 0.18, 0.22, 0.03), paint('#7a5838', { roughness: 0.6 }), { at: [wcx, wy0 - 0.2, 0.14] }));
    g.add(at(flowerBush(0.45, seed + wx0 * 3, '#e2622c'), wcx - ww * 0.25, wy0 - 0.25, 0.14), at(flowerBush(0.45, seed + wx0 * 5, '#d8378a'), wcx + ww * 0.25, wy0 - 0.25, 0.14));
  }
  // chimney
  g.add(M(rbox(0.7, 1.6, 0.7, 0.03), mapped(stuccoTex('#c9b9a0'), 0.92), { at: [x0 + 1.4, ridge - 0.2, -d / 2 - 1.0] }));
  return g;
}

export function buildHouse() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];

  // ---- ground: lawn, driveway, path, sidewalk, curb, street ----
  g.add(M(new THREE.PlaneGeometry(400, 300), mapped(grassTex(3, '#6f9a48', [120, 90]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, 0], cast: false }));
  const slab = (x0, x1, z0, z1, y = 0.004, tex = concreteTex(5, 2), rep = 2) => {
    const m = M(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mapped(tex.clone(), 0.82), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, y, (z0 + z1) / 2], cast: false });
    m.material.map.repeat.set((x1 - x0) / rep, (z1 - z0) / rep); m.material.map.needsUpdate = true;
    g.add(m);
    return m;
  };
  slab(3.2, 6.8, -2, 8.3);                // driveway
  slab(-3.1, -1.9, -0.2, 6.6, 0.005);     // front path
  slab(-60, 60, 6.6, 8.2, 0.006);         // sidewalk
  slab(-60, 60, 16.1, 17.7, 0.006);       // far sidewalk
  g.add(M(new THREE.PlaneGeometry(120, 7.9), mapped(asphaltTex(), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.003, 12.2], cast: false }));
  for (const z of [8.25, 16.15]) g.add(M(rbox(120, 0.14, 0.16, 0.03), matte('#b8b2aa', 0.8), { at: [0, 0.06, z], cast: false }));
  for (let i = 0; i < 30; i++) g.add(M(new THREE.PlaneGeometry(2.4, 0.14), matte('#e8c84a', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-58 + i * 4, 0.008, 12.2], cast: false }));
  const onLawn = (x, z) => !(x > 3.0 && x < 7.0 && z < 8.4) && !(x > -3.2 && x < -1.8) && z < 6.5 && z > -1.8;
  g.add(tufts([-14, -1.8, 12, 6.5], 3200, 4, onLawn, ['#6f9a48', '#5f8a40', '#86ad55', '#58803c']));
  g.add(pebbles([3.2, 3.0, 6.8, 8.2], 500, 6), pebbles([-14, 6.7, 14, 8.1], 600, 8));

  // ---- the house, the neighbours, the hills ----
  g.add(ranchHouse({ x0: -8.5, x1: 7.2, d: 8, garage: [3.4, 6.6], door: -2.5, windows: [[-7.4, -4.8, 0.9, 2.2], [-1.4, 1.8, 0.9, 2.2]], seed: 2 }));
  at(g.children[g.children.length - 1], 0, 0, -2);
  // porch: slab, two posts, steps
  g.add(M(rbox(3.9, 0.12, 1.9, 0.02), matte('#b8a48a', 0.8), { at: [-2.5, 0.06, -1.05] }));
  for (const x of [-4.3, -0.7]) g.add(M(rbox(0.14, 2.75, 0.14, 0.02), paint('#f4efe2', { roughness: 0.4 }), { at: [x, 1.45, -0.25] }));
  g.add(M(rbox(4.1, 0.1, 2.4, 0.02), paint('#f4efe2', { roughness: 0.4 }), { at: [-2.5, 2.82, -1.0] }));
  const neighbours = [
    [{ x0: -24, x1: -11, wall: '#e9c9a8', roof: '#a8503a', trim: '#7a3b34', door: -17, windows: [[-22.5, -20, 0.9, 2.2], [-15, -12.5, 0.9, 2.2]], seed: 5 }, 0, -3],
    [{ x0: 10, x1: 22, wall: '#d9e2d0', roof: '#8a6a5a', trim: '#3f5488', door: 16, windows: [[11.4, 14, 0.9, 2.2], [18, 20.6, 0.9, 2.2]], seed: 6 }, 0, -2.5],
    [{ x0: -14, x1: -1, wall: '#f0dcc0', roof: '#b8563a', trim: '#2f6fb0', door: -8, windows: [[-12.5, -10, 0.9, 2.2], [-5.5, -3, 0.9, 2.2]], seed: 7 }, Math.PI, 25],
    [{ x0: 2, x1: 15, wall: '#e6d2e0', roof: '#9a5a44', trim: '#2f8a4c', door: 8, windows: [[3.5, 6, 0.9, 2.2], [10.5, 13, 0.9, 2.2]], seed: 8 }, Math.PI, 25],
  ];
  for (const [o, ry, z] of neighbours) {
    const h = ranchHouse(o);
    h.rotation.y = ry;
    h.position.z = z;
    if (ry) h.position.x = 0;
    g.add(h);
  }
  // dry LA hills behind, and a far ridge
  g.add(at(forestHill({ w: 220, h: 34, d: 90, trees: 9000, seed: 12, base: '#8a8a5a', size: 0.5 }), 0, -2, -70));
  g.add(at(forestHill({ w: 300, h: 55, d: 120, trees: 4000, seed: 13, base: '#9a8f78', size: 0.7 }), -40, -2, -130));

  // ---- dressing ----
  const palms = [[-6.2, 7.3, 11, 1], [8.6, 7.4, 12, 2], [-1.2, 17.0, 10, 3], [12.5, 17.0, 11.5, 4], [-10.5, 1.5, 8.5, 5], [-17, 17.1, 12, 6], [24, 7.4, 10, 7]];
  for (const [x, z, h, s] of palms) g.add(at(palmTree(h, s), x, 0, z));
  g.add(at(hedge(4.6, 0.9, 1), -6.1, 0, -1.4), at(hedge(2.4, 0.8, 2), 1.6, 0, -1.3), at(hedge(8.5, 0.8, 3), 7.7, 0, 2.5, Math.PI / 2));
  g.add(at(flowerBush(1.0, 3, '#d8378a'), -4.9, 0, -0.5), at(flowerBush(0.9, 4, '#d8378a'), 2.7, 0, -0.9), at(flowerBush(0.8, 5, '#c44140'), -7.6, 0, 0.6));
  g.add(at(streetLight(7), -12, 0, 7.6, 0), at(streetLight(7), 18, 0, 7.6, 0), at(hydrant(), 7.6, 0, 7.4));
  g.add(poleLine([-60, 0, 16.6], [60, 0, 16.6], 9, 7.5));
  // trash cans by the garage, a hose reel, a sprinkler, a bike, a lawn chair, a cactus pot
  for (const [x, c] of [[7.0, '#3f5a4c'], [7.6, '#5a6070']]) {
    const can = G(M(lathe([[0, 0], [0.26, 0], [0.29, 0.86], [0.31, 0.88], [0, 0.88]], 20), paint(c, { roughness: 0.4 })), M(lathe([[0, 0], [0.32, 0], [0.3, 0.05], [0.08, 0.1], [0.08, 0.14], [0, 0.14]], 20), paint(c, { roughness: 0.4 }), { at: [0, 0.88, 0] }));
    g.add(at(can, x, 0, -1.4));
  }
  const reel = G(M(rbox(0.5, 0.06, 0.32, 0.02), paint('#2f8a4c'), { at: [0, 0.03, 0] }), M(new THREE.TorusGeometry(0.22, 0.07, 10, 24), matte('#3a8a3a', 0.6), { at: [0, 0.4, 0] }), M(cyl(0.03, 0.4, 8).rotateX(Math.PI / 2), steel(), { at: [0, 0.4, 0] }));
  for (const s of [-1, 1]) reel.add(M(rbox(0.05, 0.5, 0.05, 0.01), paint('#2f8a4c'), { at: [0, 0.3, s * 0.16] }));
  g.add(at(reel, 2.6, 0, -1.6, 0.4));
  g.add(at(G(M(cyl(0.12, 0.06, 16), paint('#e2b23a')), M(cyl(0.02, 0.2, 8), steel(), { at: [0, 0.12, 0] })), -6.5, 0, 3.6));
  const chair = new THREE.Group();
  for (let i = 0; i < 6; i++) chair.add(M(rbox(0.55, 0.035, 0.06, 0.01), paint(i % 2 ? '#f0b83a' : '#f4efe2', { roughness: 0.4 }), { at: [0, 0.45 + (i > 2 ? (i - 2) * 0.12 : 0), -0.2 + (i > 2 ? -0.03 * (i - 2) : i * 0.1)], rot: [i > 2 ? 1.2 : 0, 0, 0] }));
  for (const x of [-0.28, 0.28]) chair.add(M(pipe([[x, 0, 0.1], [x, 0.45, -0.05], [x, 0.9, -0.33]], 0.015, 6, 12), steel(0.3)), M(pipe([[x, 0, -0.3], [x, 0.45, 0.05], [x, 0.6, 0.12]], 0.015, 6, 12), steel(0.3)));
  g.add(at(chair, -6.2, 0, 2.4, 0.6));
  g.add(at(G(M(lathe([[0, 0], [0.18, 0], [0.22, 0.32], [0, 0.32]], 18), paint('#c9602c', { roughness: 0.5 })), M(new THREE.CapsuleGeometry(0.1, 0.4, 4, 10), matte('#4f7a3c', 0.8), { at: [0, 0.62, 0] }), M(new THREE.CapsuleGeometry(0.06, 0.2, 4, 8), matte('#4f7a3c', 0.8), { at: [0.13, 0.6, 0], rot: [0, 0, -0.7] })), -0.4, 0.12, -1.6));
  // a parked neighbour's car across the street and one down the block
  g.add(at(makeCar({ color: '#f4efe2', kind: 'sedan' }), -9, 0, 15.0, Math.PI), at(makeCar({ color: '#2f6fb0', kind: 'sedan' }), 15, 0, 15.0, Math.PI));
  // house number on the curb
  g.add(M(new THREE.PlaneGeometry(0.5, 0.12), mapped(signTex(['1427'], { w: 256, h: 64, bg: '#f4efe2', border: null }), 0.7), { at: [2.6, 0.07, 8.34], cast: false }));

  // ---- the hero: the Datsun, and the mailbox ----
  const car = makeDatsun();
  at(car, CAR.x, 0, CAR.z, Math.PI / 2);
  g.add(car);
  g.add(F.blob(2.2, 4.6, { y: 0.01, opacity: 0.35 }));
  g.children[g.children.length - 1].position.set(CAR.x, 0.01, CAR.z);
  const mb = mailbox();
  at(mb, MB.x, 0, MB.z, -Math.PI / 2);
  g.add(mb);
  const door = mb.userData.door, flag = mb.userData.flag;
  timed.push((t) => {
    let k = 0;
    if (between(t, OUT.s3[0], OUT.s3[1])) k = smooth((t - T_DOOR3) / 0.3);
    if (between(t, OUT.s6[0], OUT.s6[1])) k = 1;
    door.rotation.z = -1.55 * k;
    flag.rotation.z = between(t, CUT.s1, CUT.s2) || t >= CUT.s10 ? 0 : -1.4;
  });
  // the letter in the mailbox (s3), a held envelope
  const letter = envelopeProp();
  letter.position.set(MOUTH[0], MOUTH[1] - 0.05, MOUTH[2] - 0.14);
  letter.rotation.set(-Math.PI / 2, 0, 0);
  g.add(letter);

  // ---- people ----
  // s1: Barbour kneels at the rear plate, gives it a last turn, stands and puts his hands on his hips
  const b1 = add('b1', BARBOUR, { at: [4.25, 0, 3.55], yaw: 1.75, face: 'happy' });
  const sd = screwdriver();
  g.add(sd);
  cast.attach(sd, -10, b1.actor.sockets.handR, { pos: [0, -0.03, 0.02], rot: [1.3, 0, 0] });
  b1.at(-10).kneel();
  b1.at(0.1).tap([PLATE[0] - 0.17, PLATE[1] + 0.07, PLATE[2] + 0.04], [0.55, 1.05, 1.55], { hand: 'R', after: 0.3 }).lookAt(PLATE, { dur: 1.9 });
  b1.at(2.0).stand({ blend: 0.45 });
  b1.at(2.4).turnTo(0.55, { dur: 0.45 });
  b1.at(2.75).handsOnHips().lookAt([8.2, 1.6, 9], { dur: 1.2 }).face('smug');
  b1.at(W.got - 0.15).nod(2);
  // s3: at the mailbox; reads the court's notice; the mail carrier brings dozens, then hundreds
  const b3 = add('b3', BARBOUR, { at: [MB.x + 0.6, 0, MB.z - 0.05], yaw: 0.2, face: 'calm' });
  b3.at(T_DOOR3 - 0.25).reach([MOUTH[0] + 0.05, MOUTH[1] + 0.12, MOUTH[2] + 0.02], { hand: 'R', hold: 0.45 });
  b3.at(T_DOOR3 + 0.55).pickUp(letter, { hand: 'R', grip: { pos: [0, 0.05, 0.04], rot: [0.2, 0, 0] } });
  b3.at(T_DOOR3 + 1.2).carry({ hand: 'R', carry: [0.25, 0.05, 0.62] });
  b3.at(T_DOOR3 + 1.0).lookAt(() => letter.getWorldPosition(new THREE.Vector3()).sub(g.position).toArray(), { dur: 3.4 }).face('think');
  b3.at(W.never - 0.35).lookAt([4.2, 1.7, 12.5], { dur: 1.2 }).face('worried');
  b3.at(W.never - 0.1).shakeHead(2);
  b3.at(W.dozens - 0.3).lookAt([MB.x - 0.4, 1.0, MB.z + 0.5], { dur: 3 });
  b3.at(W.hundreds + 0.05).gasp(1.0);
  b3.at(POUR2[0] + 0.9).face('shock');
  const carrier = add('carrier', CARRIER, { at: [-6.4, 0, MB.z + 0.6], yaw: Math.PI / 2, face: 'calm' });
  const sack = G(ink(M(new THREE.SphereGeometry(0.22, 14, 10).scale(1, 1.15, 0.8), matte('#8a7050', 0.9)), 0.008));
  sack.add(M(new THREE.TorusGeometry(0.1, 0.025, 6, 14).rotateX(Math.PI / 2), matte('#6a5438', 0.9), { at: [0, 0.24, 0] }));
  g.add(sack);
  carrier.at(-10).hold(sack, { hand: 'L', grip: { pos: [0, -0.2, 0.02] }, carry: [0.5, -0.5, 0.25] });
  carrier.at(CUT.s3 + 0.1).walkTo([MB.x - 0.85, 0, MB.z + 0.6], { yaw: Math.PI / 2 - 0.2 });
  carrier.at(POUR1[0]).pour(sack, MOUTH, { hand: 'L', dur: POUR1[1] - POUR1[0], tilt: 1.3, grip: { pos: [0, -0.2, 0.02] } });
  carrier.at(POUR2[0]).pour(sack, [MOUTH[0] - 0.15, MOUTH[1] - 0.2, MOUTH[2] + 0.15], { dur: POUR2[1] - POUR2[0], tilt: 2.6, grip: { pos: [0, -0.2, 0.02] }, hand: 'L' });
  carrier.at(POUR1[0] - 0.2).lookAt(MOUTH, { dur: 1.2 });
  carrier.at(W.hundreds - 0.2).lookAt([4.2, 1.7, 12.5], { dur: 1.6 }).face('smug');
  // s6: Barbour at the porch table, typing replies
  const b6 = add('b6', BARBOUR, { at: [TABLE.x, 0.12, TABLE.z - 0.62], yaw: 0, face: 'deadpan' });
  b6.at(-10).sit({ seat: 0.48 });
  const KEYS = [[TABLE.x - 0.08, 0.12 + 0.82, TABLE.z - 0.12], [TABLE.x + 0.08, 0.12 + 0.82, TABLE.z - 0.12]];
  b6.at(TYPE6[0] - 0.4).tap(KEYS[0], TYPE6.filter((_, i) => i % 2 === 0), { hand: 'L', lift: 0.12 });
  b6.at(TYPE6[1] - 0.4).tap(KEYS[1], TYPE6.filter((_, i) => i % 2 === 1), { hand: 'R', lift: 0.12 });
  b6.at(CUT.s6).lookAt([TABLE.x, 0.95, TABLE.z], { dur: W.answered - CUT.s6 - 0.2 });
  b6.at(W.answered - 0.1).lookAt([TABLE.x + 0.9, 1.5, TABLE.z + 4], { dur: 2.5 }).face('smug');
  // s10: he polishes the plate, stands and waves
  const b10 = add('b10', BARBOUR, { at: [4.25, 0, 3.55], yaw: 1.75, face: 'happy' });
  const cloth = rag();
  g.add(cloth);
  cast.attach(cloth, -10, b10.actor.sockets.handR, { pos: [0, 0, 0.03] });
  b10.at(-10).kneel();
  b10.at(CUT.s10).write([PLATE[0] - 0.05, PLATE[1], PLATE[2] + 0.05], { hand: 'R', dur: 1.25 });
  b10.at(CUT.s10).lookAt(PLATE, { dur: 1.3 });
  b10.at(CUT.s10 + 1.3).stand({ blend: 0.45 });
  b10.at(CUT.s10 + 1.6).turnTo(0.6, { dur: 0.4 });
  b10.at(CUT.s10 + 1.9).wave({ hand: 'L', dur: 1.4 }).lookAt([7.5, 2.2, 10], { dur: 3 }).face('happy');

  // ---- the porch table: typewriter, form letters, replies ----
  const tbl = new THREE.Group();
  at(tbl, TABLE.x, 0.12, TABLE.z, 0);
  g.add(tbl);
  tbl.add(M(rbox(0.9, 0.04, 0.62, 0.01), paint('#4a5a6a', { roughness: 0.4 }), { at: [0, 0.7, 0] }));
  for (const x of [-0.4, 0.4]) for (const z of [-0.26, 0.26]) tbl.add(M(cyl(0.015, 0.7, 6), steel(0.3), { at: [x, 0.35, z] }));
  const tw = F.typewriter();
  tw.position.set(0, 0.72, 0.02);
  tw.rotation.y = Math.PI + 0.4;
  tbl.add(tw);
  const replies = F.paperStack({ w: 0.24, d: 0.3, h: 0.02, seed: 4 });
  replies.position.set(0.32, 0.72, -0.1);
  tbl.add(replies);
  const sent = F.paperStack({ w: 0.26, d: 0.14, h: 0.02, seed: 5, color: '#f6f1e4' });
  sent.position.set(-0.33, 0.72, -0.05);
  tbl.add(sent);
  timed.push((t) => {
    const k = between(t, OUT.s6[0], OUT.s6[1]) ? 1 + 5 * smooth((t - TYPE6[0]) / 2.4) : 1;
    replies.scale.y = k;
    sent.scale.y = 1 + 4 * smooth((t - CUT.s6) / 6);
  });
  const chair2 = F.sideChair({ seat: 0.48 });
  at(chair2, TABLE.x, 0.12, TABLE.z - 0.7, 0);
  g.add(chair2);

  // ---- the notices ----
  // s3: two pours from the carrier's sack land in a pile round the post
  const N3 = 230, e3 = envelopes(N3, { seed: 3 });
  g.add(e3.im);
  const O3 = [MOUTH[0] - 0.2, MOUTH[1] + 0.25, MOUTH[2] + 0.1];
  const land3 = [];
  for (let i = 0; i < N3; i++) {
    const first = i < 50, a = (first ? POUR1 : POUR2), k = first ? i / 50 : (i - 50) / (N3 - 50);
    const b = a[0] + 0.3 + k * (a[1] - a[0] - 0.4);
    const rr = 0.1 + 0.85 * Math.sqrt(hash(i, 1)) * (first ? 0.6 : 1), th = hash(i, 2) * 6.283;
    const x = MB.x - 0.3 + Math.cos(th) * rr, z = MB.z + 0.5 + Math.sin(th) * rr * 0.8;
    const y = 0.008 + 0.28 * Math.max(0, 1 - rr / 0.95) * (i / N3) + hash(i, 3) * 0.02;
    land3.push({ b, x, y, z, ry: hash(i, 4) * 6.283, rx: (hash(i, 5) - 0.5) * 0.5, rz: (hash(i, 6) - 0.5) * 0.5 });
  }
  timed.push((t) => {
    const on = between(t, OUT.s3[0], OUT.s3[1]);
    e3.im.visible = on;
    if (!on) return;
    for (let i = 0; i < N3; i++) {
      const L = land3[i], u = (t - L.b) / 0.5;
      if (u < 0) { e3.hide(i); continue; }
      if (u >= 1) { e3.set(i, L.x, L.y, L.z, L.rx, L.ry, L.rz); continue; }
      const x = O3[0] + (L.x - O3[0]) * u, z = O3[2] + (L.z - O3[2]) * u, y = O3[1] + (L.y - O3[1]) * u * u + 0.15 * Math.sin(Math.PI * u);
      e3.set(i, x, y, z, L.rx + 6 * u * (hash(i, 7) - 0.5), L.ry + 4 * u, L.rz + 5 * u * (hash(i, 8) - 0.5));
    }
    e3.done();
  });

  // s6: the mountain: a lumpy dome wearing a collage of notices, envelopes lying on its skin, more raining down,
  // and a stream out of the jammed mailbox
  const dome = new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  { const p = dome.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + 0.06 * Math.sin(x * 7 + z * 3) + 0.05 * Math.sin(z * 9 - x * 2) + 0.04 * Math.sin((x + z) * 13); p.setXYZ(i, x * n, y * (0.92 + 0.08 * n) - 0.02, z * n); } dome.computeVertexNormals(); }
  const heap = M(dome, mapped(heapTex(), 0.8), { at: [HEAP.x, 0, HEAP.z] });
  g.add(heap);
  const RH = (t) => { const k = smooth((t - HEAP6[0]) / (HEAP6[1] - HEAP6[0])); return [2.7 + 0.9 * k, 1.35 + 1.2 * k]; };
  const surf = (rho, th, t, out) => { const [R, H] = RH(t); out[0] = HEAP.x + Math.cos(th) * rho * R; out[2] = HEAP.z + Math.sin(th) * rho * R * 0.92; out[1] = H * Math.sqrt(Math.max(0, 1 - rho * rho)) + 0.02; return out; };
  const NS = 600, NR = 260, NM = 70, e6 = envelopes(NS + NR + NM, { seed: 6 });
  g.add(e6.im);
  const sp = [];
  for (let i = 0; i < NS + NR; i++) sp.push({ rho: Math.sqrt(hash(i, 11)) * 0.98, th: hash(i, 12) * 6.283, ry: hash(i, 13) * 6.283, rx: (hash(i, 14) - 0.5) * 0.7, rz: (hash(i, 15) - 0.5) * 0.7, b: CUT.s6 - 1.0 + ((i - NS) / NR) * (38.6 - CUT.s6), x0: (hash(i, 16) - 0.5) * 3, y0: 8 + hash(i, 17) * 4 });
  const MB6 = [MOUTH[0], MOUTH[1] + 0.02, MOUTH[2] + 0.04];
  const _p = [0, 0, 0];
  timed.push((t) => {
    const on = between(t, OUT.s6[0], OUT.s6[1]);
    heap.visible = e6.im.visible = on;
    if (!on) return;
    const [R, H] = RH(t);
    heap.scale.set(R, H, R * 0.92);
    for (let i = 0; i < NS + NR; i++) {
      const s = sp[i];
      surf(s.rho, s.th, t, _p);
      if (i >= NS) {
        const u = (t - s.b) / 1.1;
        if (u < 0) { e6.hide(i); continue; }
        if (u < 1) { const k = u * u; e6.set(i, _p[0] + s.x0 * (1 - u), s.y0 + (_p[1] - s.y0) * k, _p[2] + s.x0 * 0.5 * (1 - u), s.rx + 5 * (1 - u), s.ry + 3 * u, s.rz + 4 * (1 - u) * Math.sin(u * 9)); continue; }
      }
      e6.set(i, _p[0], _p[1], _p[2], s.rx, s.ry, s.rz);
    }
    for (let j = 0; j < NM; j++) {
      const i = NS + NR + j, b = CUT.s6 - 1.5 + j * 0.12, u = ((t - b) % 2.0) / 0.7;
      if (t < b) { e6.hide(i); continue; }
      // out of the mouth, a hop, down onto the ground by the post
      const lx = MB.x - 0.2 - hash(j, 21) * 1.0, lz = MB.z + 0.6 + hash(j, 22) * 0.7;
      if (u >= 1) { e6.set(i, lx, 0.05 + hash(j, 23) * 0.1, lz, (hash(j, 24) - 0.5) * 0.5, hash(j, 25) * 6, 0); continue; }
      e6.set(i, MB6[0] + (lx - MB6[0]) * u, MB6[1] + (0.06 - MB6[1]) * u * u + 0.2 * Math.sin(Math.PI * u), MB6[2] + (lz - MB6[2]) * u, 4 * u, hash(j, 25) * 6, 3 * u);
    }
    e6.done();
  });
  // a wad of notices jammed in the open mouth
  const wad = new THREE.Group();
  for (let i = 0; i < 9; i++) wad.add(M(new THREE.BoxGeometry(0.26, 0.006, 0.13), envMat6(i), { at: [MOUTH[0] + (hash(i, 31) - 0.5) * 0.12, MOUTH[1] - 0.06 + i * 0.022, MOUTH[2] - 0.04 + i * 0.012], rot: [-0.4 - 0.4 * hash(i, 34), (hash(i, 33) - 0.5) * 0.8, 0.3 * (hash(i, 32) - 0.5)] }));
  g.add(wad);
  // the cars he never owned: big notices on top of the heap
  const notices = [0, 1, 2, 3, 4].map((k) => {
    const m = M(new THREE.PlaneGeometry(0.75, 0.5), new THREE.MeshStandardMaterial({ map: noticeTex(k), roughness: 0.7, side: THREE.DoubleSide }), { cast: false });
    g.add(m);
    return { m, rho: [0.12, 0.3, 0.42, 0.22, 0.5][k], th: [1.2, 1.9, 0.7, 2.6, 1.45][k], yaw: [0.3, -0.4, 0.2, 0.6, -0.15][k] };
  });
  const _q = new THREE.Vector3();
  timed.push((t) => {
    const on = between(t, OUT.s6[0], OUT.s6[1]);
    wad.visible = on;
    for (const n of notices) {
      n.m.visible = on;
      if (!on) continue;
      surf(n.rho, n.th, t, _p);
      const [R, H] = RH(t);
      // lie on the slope: tilt toward the outside by the dome's slope there
      const slope = Math.atan2(H * n.rho / Math.sqrt(Math.max(0.05, 1 - n.rho * n.rho)), R);
      n.m.position.set(_p[0], _p[1] + 0.03, _p[2]);
      n.m.rotation.set(-Math.PI / 2, 0, 0);
      n.m.rotateOnWorldAxis(_q.set(-Math.sin(n.th), 0, Math.cos(n.th)).normalize(), -slope);
      n.m.rotateZ(n.yaw);
    }
  });

  // ---- effects: dust under footfalls, a glint on the plate ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.2, color: '#c9bfae', life: 0.5, spread: 0.18, opacity: 0.25, seed: Math.round(e.t * 100) });
  const stars = glint([
    { at: [PLATE[0] + 0.12, PLATE[1] + 0.08, PLATE[2] + 0.04], size: 0.32, t0: 0.4 },
    { at: [CAR.x - 0.55, 0.62, CAR.z + 2.07], size: 0.25, t0: 2.9 },
    { at: [PLATE[0] - 0.1, PLATE[1] + 0.06, PLATE[2] + 0.04], size: 0.36, t0: CUT.s10 + 0.9 },
    { at: [CAR.x + 0.6, 0.9, CAR.z + 1.2], size: 0.4, t0: CUT.s10 + 2.0 },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  // ---- the flights ----
  const shots = [
    { name: 'house: close on NO PLATE, out to Barbour, who got it', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 9,
      T: [CUT.s1, 1.35, 2.55, CUT.s2],
      pos: [[5.38, 0.72, 4.55], [6.0, 1.1, 6.3], [6.6, 1.45, 7.9], [6.6, 1.65, 8.9]],
      look: [[5.0, 0.48, 3.0], [4.75, 0.7, 3.1], [4.55, 0.92, 3.3], [4.45, 0.98, 3.4]],
      fov: [30, 32, 35, 36], focusOn: [4.5, 0.8, 3.2], K: [70, 70, 90, 90], band: 0.04 },
    { name: 'house: one notice from San Francisco, then dozens, then hundreds', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: SUN, shadow: 10,
      T: [CUT.s3, 17.2, 19.6, W.dozens, W.hundreds + 0.2, CUT.s4],
      pos: [[4.4, 1.55, 11.8], [4.1, 1.55, 11.4], [4.2, 1.6, 11.8], [3.2, 1.8, 13.2], [3.0, 2.1, 13.6], [2.9, 2.3, 13.8]],
      look: [[1.95, 1.15, 7.6], [2.0, 1.2, 7.55], [1.9, 1.1, 7.7], [1.5, 1.0, 7.8], [1.45, 0.85, 7.8], [1.45, 0.8, 7.8]],
      fov: [34, 32, 33, 36, 37, 37], focus: [4.8, 4.4, 4.8, 5.8, 6.2, 6.4], K: 80, band: 0.04 },
    { name: 'house: 2,500 notices: up the mountain to the roof, down to the typewriter', from: CUT.s6, to: CUT.s7, in: 'flash', mood: SUN6, shadow: 14,
      T: [CUT.s6, W.six + 0.3, W.twoThousand, W.landed + 0.2, W.mailbox + 0.3, W.cars + 0.5, W.seen + 0.4, W.answered + 0.3, CUT.s7],
      pos: [[3.3, 1.35, 10.0], [2.9, 1.6, 10.3], [2.2, 3.4, 10.6], [2.2, 6.0, 11.0], [0.6, 6.4, 8.3], [-0.2, 4.6, 6.6], [-1.7, 4.0, 5.2], [-2.2, 2.05, 1.2], [-2.3, 1.95, 0.85]],
      look: [[1.3, 1.1, 7.6], [1.0, 1.1, 7.4], [-0.4, 2.0, 5.2], [0.2, 1.2, 6.4], [-0.6, 2.2, 4.8], [-0.7, 2.4, 4.4], [-1.6, 1.5, 2.2], [-3.35, 1.15, -1.55], [-3.35, 1.18, -1.6]],
      fov: [34, 34, 36, 38, 38, 32, 34, 34, 32], focus: [3.6, 3.8, 6.0, 8.0, 7.2, 3.0, 4.0, 3.2, 2.85], K: [80, 80, 90, 100, 100, 60, 70, 70, 70], band: 0.05 },
    { name: 'house: he kept his plates', from: CUT.s10, to: CUT.end, in: 'whip', dir: -1, mood: SUN10, shadow: 12,
      T: [CUT.s10, CUT.s10 + 1.2, CUT.s10 + 2.2, CUT.end],
      pos: [[6.3, 1.3, 7.3], [6.5, 1.4, 7.7], [7.4, 2.2, 8.8], [8.8, 3.4, 10.9]],
      look: [[4.45, 0.7, 3.3], [4.45, 0.85, 3.2], [4.4, 1.05, 2.8], [3.8, 1.2, 1.6]],
      fov: [36, 36, 38, 40], focusOn: [4.4, 0.9, 3.4], K: [70, 80, 110, 130], band: 0.04 },
  ];
  const labels = [
    ['SAN FRANCISCO COURT', { at: [MB.x + 0.3, 2.0, MB.z], from: W.sanFrancisco - 0.1, to: W.unpaid - 0.15, size: 0.046 }],
    ['UNPAID TICKET', { at: [MB.x + 0.2, 2.0, MB.z], from: W.unpaid - 0.05, to: W.dozens - 0.2, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['DOZENS', { at: [MB.x - 0.5, 2.05, MB.z + 0.6], from: W.dozens, to: W.hundreds - 0.1, size: 0.055 }],
    ['HUNDREDS', { at: [MB.x - 0.5, 2.05, MB.z + 0.6], from: W.hundreds, to: CUT.s4 - 0.05, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['6 OR 7 MONTHS', { at: [MB.x - 0.5, 2.3, MB.z + 0.2], from: W.six, to: W.twoThousand - 0.3, size: 0.06 }],
    ['2,500 NOTICES', { at: (t) => [HEAP.x, RH(t)[1] + 0.9, HEAP.z], from: W.twoThousand - 0.1, to: W.cars - 0.2, size: 0.07, icon: 'tri', rim: '#f6c35a' }],
    ['CARS HE NEVER SAW', { at: [-0.6, 3.2, 4.4], from: W.cars, to: W.answered - 0.3, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
  ];

  const VIS = { b1: [CUT.s1, CUT.s2], b3: OUT.s3, carrier: OUT.s3, b6: OUT.s6, b10: [CUT.s10, Infinity] };
  return {
    g, cast, shots, labels,
    update(t) {
      for (const r of cast.roles) { const v = VIS[r.name]; r.actor.g.visible = !!v && between(t, v[0], v[1]); }
      sd.visible = between(t, CUT.s1, CUT.s2);
      cloth.visible = t >= CUT.s10;
      sack.visible = between(t, OUT.s3[0], OUT.s3[1]);
      letter.visible = between(t, OUT.s3[0], OUT.s3[1]);
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}

function envMat6(i) {
  return new THREE.MeshStandardMaterial({ color: ['#ffffff', '#fbf2dc', '#f4dcd6', '#dfe8f2'][i % 4], roughness: 0.8 });
}
