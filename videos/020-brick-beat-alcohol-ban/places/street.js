// 020 place: a NEW YORK STREET in 1931. Building fronts along x at z = -6, the sidewalk from z = -6 to the kerb at
// z = -2.4 (top at y = 0.15), the road beyond. Two spots on the one street:
//   SALOON  x = -40   s2  1931: a newsstand, the saloon shut by Prohibition, chained barrels, a policeman locks them
//   STORE   x = 0     s5  August: the agents walk up to Vino Sano's sales office on Fifth Avenue; their car pulls in
//                     s7  the agents carry crates out to a truck; the campaigner watches; the manager is led out
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, scatter, concreteTex, pebbles, tree, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeTruck, brickCrate, makeBrick, GRAPE, HEAVY } from '../props.js';
import { track } from '../track.js';
import { AGENT, AGENT2, AGENT3, MANAGER, CAMPAIGNER, COP } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
const SUN = sunAt(MOOD.GOLDEN, 28, 30);
const SUN2 = sunAt(MOOD.GOLDEN, 40, 26);
const FZ = -6, KZ = -2.4, CY = 0.15; // facade line, kerb, sidewalk top
const SALOON = -40;
const DOOR_X = -2.4; // Vino Sano's door

// ---- textures ----------------------------------------------------------------------
const brickTex = (base = '#a8574a', mortar = '#d9c9b0', seed = 1) => canvasTex(256, 256, (c, w, h) => {
  const r = rng(seed), col = new THREE.Color();
  c.fillStyle = mortar; c.fillRect(0, 0, w, h);
  const bh = 16, bw = 42;
  for (let y = 0; y < h; y += bh) for (let x = -bw; x < w; x += bw) {
    col.set(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.08, (r() - 0.5) * 0.08);
    c.fillStyle = '#' + col.getHexString();
    c.fillRect(x + ((y / bh) % 2 ? bw / 2 : 0) + 1.5, y + 1.5, bw - 3, bh - 3);
  }
}, { repeat: [1, 1] });
const stoneTex = (base = '#cdbf9f', seed = 2) => canvasTex(256, 256, (c, w, h) => {
  const r = rng(seed), col = new THREE.Color();
  c.fillStyle = '#b5a888'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 32) for (let x = -64; x < w; x += 64) {
    col.set(base).offsetHSL(0, 0, (r() - 0.5) * 0.05);
    c.fillStyle = '#' + col.getHexString();
    c.fillRect(x + ((y / 32) % 2 ? 32 : 0) + 1, y + 1, 62, 30);
  }
});
const asphaltTex = () => canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#6c6872'; c.fillRect(0, 0, w, h);
  const r = rng(8);
  for (let i = 0; i < 1400; i++) { const v = 80 + r() * 50; c.fillStyle = `rgba(${v},${v - 4},${v + 8},0.3)`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); }
}, { repeat: [60, 3] });
const slabTex = () => canvasTex(256, 256, (c, w, h) => {
  const r = rng(12), col = new THREE.Color();
  c.fillStyle = '#9d968c'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { col.set('#d2cabc').offsetHSL(0, 0, (r() - 0.5) * 0.05); c.fillStyle = '#' + col.getHexString(); c.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); }
  for (let k = 0; k < 300; k++) { c.fillStyle = `rgba(90,84,80,${0.08 + r() * 0.1})`; c.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3); }
});
const tiled = (tex, rx, ry) => { const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; return t; };

// ---- a building front: a wall with a texture, rows of windows with frames and sills, a cornice ---------------------
// x0..x1 along the street, floors above a ground floor of height gh; `shop` draws the ground floor
function building({ x0, x1, floors = 4, fh = 3.2, gh = 3.6, tex, trim = '#e9e1cd', cols = 3, seed = 1, fire = false, depth = 10 }) {
  const g = new THREE.Group(), w = x1 - x0, H = gh + floors * fh, cx = (x0 + x1) / 2;
  const wallM = new THREE.MeshStandardMaterial({ map: tiled(tex, w / 3, H / 3), roughness: 0.9 });
  g.add(M(new THREE.BoxGeometry(w, H - gh, depth), wallM, { at: [cx, gh + (H - gh) / 2, FZ - depth / 2] }));
  const tm = paint(trim, { roughness: 0.5, clearcoat: 0.2 }), dark = new THREE.MeshPhysicalMaterial({ color: '#2a3552', roughness: 0.08, metalness: 0.2, clearcoat: 1, envMapIntensity: 1.6 });
  const ww = Math.min(1.1, (w / cols) * 0.45), wh = fh * 0.55, n = floors * cols;
  const spots = [];
  for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) spots.push([x0 + (w / cols) * (k + 0.5), gh + f * fh + fh * 0.48]);
  g.add(scatter(new THREE.BoxGeometry(ww, wh, 0.05), dark, n, (i, d) => d.position.set(spots[i][0], spots[i][1], FZ + 0.01), { receive: true }));
  g.add(scatter(rbox(ww + 0.16, 0.12, 0.2, 0.02, 1), tm, n, (i, d) => d.position.set(spots[i][0], spots[i][1] - wh / 2 - 0.05, FZ + 0.09), { cast: true }));
  g.add(scatter(rbox(ww + 0.22, 0.18, 0.12, 0.02, 1), tm, n, (i, d) => d.position.set(spots[i][0], spots[i][1] + wh / 2 + 0.09, FZ + 0.05), { cast: true }));
  g.add(scatter(new THREE.BoxGeometry(0.06, wh, 0.07), tm, n * 3, (i, d) => { const s = spots[Math.floor(i / 3)], q = i % 3; d.position.set(s[0] + (q - 1) * (ww / 2 - 0.01) * (q === 1 ? 0 : 1), s[1], FZ + 0.04); }));
  g.add(scatter(new THREE.BoxGeometry(ww, 0.06, 0.07), tm, n, (i, d) => d.position.set(spots[i][0], spots[i][1], FZ + 0.04)));
  // cornice and a band over the ground floor
  g.add(M(rbox(w + 0.3, 0.5, 0.6, 0.06), tm, { at: [cx, H - 0.1, FZ + 0.2] }), M(rbox(w + 0.1, 0.3, 0.3, 0.04), tm, { at: [cx, gh + 0.1, FZ + 0.1] }));
  for (let k = 0; k < Math.floor(w / 0.9); k++) g.add(M(new THREE.BoxGeometry(0.16, 0.2, 0.32), tm, { at: [x0 + 0.45 + k * 0.9, H - 0.45, FZ + 0.16] })); // dentils
  if (fire) { // a fire escape: landings and ladders in black iron
    const fe = iron(0.5), fx = x0 + w * 0.7;
    for (let f = 0; f < floors; f++) {
      const y = gh + f * fh + 0.05;
      g.add(M(new THREE.BoxGeometry(2.4, 0.05, 0.9), fe, { at: [fx, y, FZ + 0.45] }));
      g.add(M(new THREE.BoxGeometry(2.4, 0.04, 0.04), fe, { at: [fx, y + 0.9, FZ + 0.9] }));
      for (let k = 0; k < 7; k++) g.add(M(new THREE.BoxGeometry(0.02, 0.9, 0.02), fe, { at: [fx - 1.2 + k * 0.4, y + 0.45, FZ + 0.9], cast: false }));
      if (f < floors - 1) g.add(M(new THREE.BoxGeometry(0.4, 0.04, fh * 1.15), fe, { at: [fx + (f % 2 ? -0.7 : 0.7), y + fh / 2, FZ + 0.45], rot: [Math.PI / 2 - 0.5, 0, 0] }));
    }
  }
  return { g, H, gh };
}
// a shop front for a ground floor: piers, a big window, a recessed door, a fascia board with a name
function shopFront({ x0, x1, gh = 3.6, name = 'TAILOR', door = 0.25, color = '#2f4a3c', fascia = '#efe6cf', fg = '#2a2430', awning = null, lit = '#f0c890', open = false }) {
  const g = new THREE.Group(), w = x1 - x0, en = paint(color, { roughness: 0.4 }), dx = x0 + w * door;
  g.add(M(new THREE.BoxGeometry(w, gh, 3), matte('#5a4438', 0.9, { side: THREE.BackSide }), { at: [(x0 + x1) / 2, gh / 2, FZ - 1.5 - 0.3], cast: false })); // the room behind
  g.add(M(new THREE.PlaneGeometry(w - 0.4, gh - 1.2), new THREE.MeshBasicMaterial({ color: lit }), { at: [(x0 + x1) / 2, gh / 2, FZ - 2.9], cast: false }));
  for (const x of [x0 + 0.15, x1 - 0.15]) g.add(M(rbox(0.3, gh, 0.3, 0.03), en, { at: [x, gh / 2, FZ + 0.05] }));
  g.add(M(rbox(w, 0.7, 0.24, 0.03), en, { at: [(x0 + x1) / 2, gh - 0.35, FZ + 0.1] }));
  const sign = F.card(signTex([name], { w: 1024, h: 128, bg: fascia, fg, border: null, font: HEAVY }), w - 0.6, 0.46);
  sign.position.set((x0 + x1) / 2, gh - 0.35, FZ + 0.225);
  g.add(sign);
  g.add(M(rbox(w - 0.3, 0.55, 0.2, 0.03), en, { at: [(x0 + x1) / 2, 0.3, FZ + 0.0] })); // stall riser
  g.add(M(new THREE.PlaneGeometry(w - 0.6 - 1.2, gh - 1.4), glass('#cfe2ea', 0.28), { at: [(x0 + x1) / 2 + 0.6, gh / 2 - 0.05, FZ - 0.05], cast: false }));
  for (let k = 1; k < 3; k++) g.add(M(new THREE.BoxGeometry(0.06, gh - 1.4, 0.08), en, { at: [x0 + 1.5 + (w - 1.8) * (k / 3), gh / 2 - 0.05, FZ - 0.03] }));
  // the door, recessed
  const leaf = G(M(new THREE.BoxGeometry(1.1, 2.4, 0.06), new THREE.MeshPhysicalMaterial({ color: color, roughness: 0.4, clearcoat: 0.4 }), { at: [0.55, 1.2, 0] }), M(new THREE.PlaneGeometry(0.7, 1.0), glass('#e6f0f2', 0.4), { at: [0.55, 1.55, 0.04], cast: false }), M(new THREE.SphereGeometry(0.04, 10, 8), brass(0.2), { at: [0.95, 1.1, 0.05] }));
  at(leaf, dx + 0.05, 0, FZ - 0.9, open ? -1.4 : 0);
  g.add(leaf);
  // the door's recess: side walls and a step
  for (const x of [dx, dx + 1.2]) g.add(M(new THREE.BoxGeometry(0.06, gh - 0.7, 0.9), en, { at: [x, (gh - 0.7) / 2, FZ - 0.45] }));
  if (awning) {
    const aw = canvasTex(256, 64, (c, W2, H2) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? awning[0] : awning[1]; c.fillRect((i * W2) / 16, 0, W2 / 16 + 1, H2); } c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(0, H2 - 8, W2, 8); });
    const am = new THREE.MeshStandardMaterial({ map: aw, roughness: 0.85, side: THREE.DoubleSide });
    g.add(M(new THREE.PlaneGeometry(w - 0.2, 1.4), am, { at: [(x0 + x1) / 2, gh - 1.0, FZ + 0.62], rot: [-1.05, 0, 0] }));
    const val = canvasTex(256, 32, (c, W2, H2) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? awning[0] : awning[1]; c.beginPath(); c.moveTo((i * W2) / 16, 0); c.lineTo(((i + 1) * W2) / 16, 0); c.lineTo(((i + 0.5) * W2) / 16, H2); c.fill(); } });
    g.add(M(new THREE.PlaneGeometry(w - 0.2, 0.22), new THREE.MeshStandardMaterial({ map: val, roughness: 0.85, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), { at: [(x0 + x1) / 2, gh - 1.4, FZ + 1.23] }));
  }
  return { g, doorX: dx + 0.6 };
}

// ---- street furniture ----
function streetLamp() {
  const g = new THREE.Group(), ir = paint('#2a3a34', { roughness: 0.45 });
  g.add(M(lathe([[0.18, 0], [0.18, 0.15], [0.12, 0.3], [0.08, 0.5], [0.06, 3.6], [0.09, 3.7], [0, 3.72]], 16), ir));
  g.add(M(pipe([[0, 3.6, 0], [0, 3.9, 0.2], [0, 3.95, 0.6]], 0.04, 8, 12), ir));
  g.add(M(lathe([[0.02, 0], [0.24, 0.1], [0.2, 0.18], [0, 0.2]], 18), ir, { at: [0, 3.95, 0.62] }));
  g.add(M(new THREE.SphereGeometry(0.19, 16, 12), glow('#fff0c8', 1.25), { at: [0, 3.8, 0.62], cast: false }));
  return g;
}
function hydrant() {
  const c = paint('#c44140', { roughness: 0.35 });
  return G(M(lathe([[0.16, 0], [0.16, 0.06], [0.12, 0.08], [0.12, 0.55], [0.14, 0.6], [0.1, 0.72], [0, 0.76]], 18), c), M(cyl(0.05, 0.36, 10), c, { at: [0, 0.42, 0], rot: [0, 0, Math.PI / 2] }), M(cyl(0.06, 0.06, 10), brass(0.3), { at: [0, 0.42, 0.13], rot: [Math.PI / 2, 0, 0] }));
}
function mailbox() {
  const b = paint('#2f5a8a', { roughness: 0.35 });
  return G(M(rbox(0.5, 0.8, 0.5, 0.2), b, { at: [0, 0.95, 0] }), M(rbox(0.52, 0.2, 0.52, 0.06), b, { at: [0, 1.35, 0] }), ...[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z]) => M(cyl(0.03, 0.55, 8), iron(0.4), { at: [x, 0.28, z] })), M(new THREE.BoxGeometry(0.3, 0.04, 0.02), brass(0.3), { at: [0, 1.15, 0.26] }));
}
function newsstand(head = '1931') {
  const g = new THREE.Group(), wd = F.wood('#3f5a4c', 401);
  g.add(M(rbox(1.6, 1.1, 0.7, 0.03), wd, { at: [0, 0.55, 0] }), M(rbox(1.8, 0.08, 0.95, 0.02), wd, { at: [0, 2.2, 0.1] }));
  for (const x of [-0.75, 0.75]) g.add(M(rbox(0.06, 1.1, 0.06, 0.01), wd, { at: [x, 1.65, -0.3] }));
  g.add(M(new THREE.BoxGeometry(1.6, 1.1, 0.04), wd, { at: [0, 1.65, -0.33] }));
  // papers fanned on the slanted shelf, a headline board on top
  for (let i = 0; i < 5; i++) {
    const p = F.card(F.typedTex({ seed: 410 + i, head: i === 2 ? [head] : ['NEWS'], lines: 8, headSize: 0.12 }), 0.28, 0.36);
    p.position.set(-0.6 + i * 0.3, 1.18, 0.2);
    p.rotation.x = -0.9;
    g.add(p);
  }
  const board = F.card(signTex([{ t: 'EXTRA!', size: 0.5 }, { t: head, size: 0.9, color: '#b3262a' }], { w: 512, h: 384, bg: '#f4efe2', fg: '#1c1a20', font: HEAVY }), 0.9, 0.66);
  board.position.set(0, 2.7, 0.2);
  g.add(board, M(rbox(1.0, 0.76, 0.05, 0.01), wd, { at: [0, 2.7, 0.17] }));
  for (let i = 0; i < 3; i++) g.add(M(rbox(0.4, 0.12 + i * 0.02, 0.3, 0.01), matte('#e9e1cd', 0.9), { at: [-0.55 + i * 0.5, 1.16, -0.1] }));
  return g;
}
function barrel(color = '#8a5a34') {
  const g = new THREE.Group(), w = matte(color, 0.75);
  g.add(M(lathe([[0, 0], [0.3, 0], [0.36, 0.2], [0.38, 0.45], [0.36, 0.7], [0.3, 0.9], [0, 0.9]], 24), w));
  for (const y of [0.08, 0.3, 0.6, 0.82]) g.add(M(new THREE.TorusGeometry(y < 0.2 || y > 0.8 ? 0.315 : 0.372, 0.015, 6, 28), iron(0.4), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
function cornerSign(a = 'FIFTH AV', b = 'E 12 ST') {
  const g = new THREE.Group(), ir = paint('#2a3a34', { roughness: 0.45 });
  g.add(M(cyl(0.05, 3.4, 10), ir, { at: [0, 1.7, 0] }), M(new THREE.SphereGeometry(0.07, 10, 8), brass(0.25), { at: [0, 3.42, 0] }));
  const s1 = F.card(signTex([a], { w: 512, h: 112, bg: '#1d4a34', fg: '#ffffff', border: '#ffffff', font: HEAVY }), 1.4, 0.3, { double: true });
  s1.position.set(0.72, 3.1, 0);
  const s2 = F.card(signTex([b], { w: 512, h: 112, bg: '#1d4a34', fg: '#ffffff', border: '#ffffff', font: HEAVY }), 1.2, 0.26, { double: true });
  s2.position.set(0, 2.78, 0.62);
  s2.rotation.y = Math.PI / 2;
  g.add(s1, s2);
  return g;
}

export function buildStreet() {
  const g = new THREE.Group(), timed = [];
  // ---- ground: road, kerb, sidewalk, far sidewalk ----
  const road = M(new THREE.PlaneGeometry(260, 12), mapped(asphaltTex(), 0.82), { rot: [-Math.PI / 2, 0, 0], at: [-20, 0, KZ + 6], cast: false });
  g.add(road);
  for (let i = 0; i < 40; i++) g.add(M(new THREE.PlaneGeometry(2.4, 0.16), matte('#d9d2be', 0.7), { at: [-120 + i * 6.5, 0.006, KZ + 6], rot: [-Math.PI / 2, 0, 0], cast: false }));
  const swT = tiled(slabTex(), 130, 2);
  g.add(M(new THREE.BoxGeometry(260, CY, FZ * -1 + KZ + 0.02), new THREE.MeshStandardMaterial({ map: swT, roughness: 0.85 }), { at: [-20, CY / 2, (FZ + KZ) / 2] }));
  g.add(M(new THREE.BoxGeometry(260, CY + 0.02, 0.22), matte('#b9b2a6', 0.8), { at: [-20, CY / 2, KZ + 0.1] }));
  g.add(M(new THREE.BoxGeometry(260, CY, 4), new THREE.MeshStandardMaterial({ map: swT, roughness: 0.85 }), { at: [-20, CY / 2, KZ + 14] }));
  g.add(pebbles([-60, KZ + 0.25, 20, KZ + 0.9], 2200, 5), pebbles([-60, KZ + 10.4, 20, KZ + 11.6], 1500, 6));
  // a gutter of leaves and paper scraps along the kerb
  const lr = rng(41);
  g.add(scatter(new THREE.PlaneGeometry(0.16, 0.1), matte('#e9e1cd', 0.9), 160, (i, d) => { d.position.set(-60 + lr() * 80, 0.008, KZ + 0.3 + lr() * 0.5); d.rotation.set(-Math.PI / 2, 0, lr() * 6); }, { receive: true }));

  // ---- the row of buildings ----
  const rows = [
    { x0: -56, x1: -46, tex: brickTex('#9a4a3e', '#d9c9b0', 1), floors: 4, cols: 3, fire: true, shop: { name: 'HARDWARE', color: '#5a3a2a', awning: ['#2f6f8a', '#efe6cf'] } },
    { x0: -46, x1: -35, tex: brickTex('#7a3a34', '#cdbfa6', 2), floors: 3, cols: 3, saloon: true },
    { x0: -35, x1: -24, tex: stoneTex('#d2c4a4', 3), floors: 5, cols: 4, shop: { name: 'DRY GOODS', color: '#2f4a3c', awning: ['#c44140', '#efe6cf'] } },
    { x0: -24, x1: -14, tex: brickTex('#b0644e', '#e0d2b8', 4), floors: 4, cols: 3, fire: true, shop: { name: 'BAKERY', color: '#6e3a52', awning: ['#f0b83a', '#efe6cf'] } },
    { x0: -14, x1: -5, tex: stoneTex('#c9b894', 5), floors: 6, cols: 3, shop: { name: 'TAILOR', color: '#3d4a66', awning: ['#3d4a66', '#efe6cf'] } },
    { x0: -5, x1: 5, tex: stoneTex('#d9cba8', 6), floors: 5, cols: 4, store: true },
    { x0: 5, x1: 14, tex: brickTex('#9a4a3e', '#d9c9b0', 7), floors: 4, cols: 3, fire: true, shop: { name: 'HATS', color: '#7a3b34', awning: ['#2f8a5c', '#efe6cf'] } },
    { x0: 14, x1: 24, tex: brickTex('#a8574a', '#e0d2b8', 8), floors: 5, cols: 3, shop: { name: 'PHARMACY', color: '#2f5a8a', awning: ['#2f5a8a', '#efe6cf'] } },
  ];
  let storeDoor = DOOR_X;
  rows.forEach((b, i) => {
    const bl = building({ ...b, seed: i + 1 });
    g.add(bl.g);
    if (b.shop) g.add(shopFront({ x0: b.x0, x1: b.x1, ...b.shop }).g);
    if (b.store) {
      const sf = shopFront({ x0: b.x0, x1: b.x1, name: 'VINO SANO  ·  SALES OFFICE', color: GRAPE, fascia: '#f6c35a', fg: GRAPE, door: 0.18, awning: [GRAPE, '#efe3c8'], lit: '#f4d29a', open: true });
      g.add(sf.g);
      storeDoor = sf.doorX;
    }
  });
  // tall blocks behind the row: the far layer
  const r = rng(77);
  for (let i = 0; i < 16; i++) {
    const x = -70 + i * 6.5 + r() * 2, h = 30 + r() * 40, w = 6 + r() * 4;
    const tex = canvasTex(64, 128, (c, W2, H2) => { c.fillStyle = ['#b9a48a', '#a39a9a', '#c4b28e', '#9a8a86'][i % 4]; c.fillRect(0, 0, W2, H2); c.fillStyle = 'rgba(40,50,80,0.55)'; for (let y = 4; y < H2; y += 8) for (let k = 0; k < 4; k++) c.fillRect(4 + k * 15, y, 8, 4); });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, h / 18);
    g.add(M(new THREE.BoxGeometry(w, h, 6), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), { at: [x, h / 2, -26 - r() * 10], cast: false }));
  }
  // the far side of the street (seen only past the edges): a low row of fronts
  for (let i = 0; i < 10; i++) g.add(M(new THREE.BoxGeometry(9.6, 14 + (i % 3) * 3, 6), new THREE.MeshStandardMaterial({ map: tiled(brickTex(['#9a4a3e', '#b0644e', '#7a3a34'][i % 3], '#d9c9b0', 30 + i), 3, 5), roughness: 0.9 }), { at: [-60 + i * 10, 7 + (i % 3) * 1.5, KZ + 19], cast: false }));

  // ---- the saloon, shut (spot SALOON) ----
  const SX = SALOON;
  const sal = new THREE.Group();
  g.add(sal);
  sal.add(M(new THREE.BoxGeometry(11, 3.6, 0.3), F.wood('#5a3a2a', 420), { at: [SX - 0.5, 1.8, FZ - 0.1] }));
  // boarded windows
  for (const wx of [SX - 4, SX + 3]) {
    sal.add(M(new THREE.BoxGeometry(2.4, 1.8, 0.05), matte('#2a2026', 0.9), { at: [wx, 1.8, FZ + 0.06] }));
    for (let k = 0; k < 4; k++) sal.add(M(rbox(2.7, 0.24, 0.05, 0.01), F.wood('#a8845a', 421 + k), { at: [wx, 1.1 + k * 0.48, FZ + 0.12], rot: [0, 0, (k % 2 ? 0.06 : -0.05)] }));
  }
  // swing doors chained, a padlock, the notice
  for (const s of [-1, 1]) sal.add(M(rbox(0.55, 1.3, 0.05, 0.01), F.wood('#7a4a2a', 425), { at: [SX - 0.5 + s * 0.3, 1.3, FZ + 0.1] }));
  sal.add(M(new THREE.BoxGeometry(1.4, 2.6, 0.05), matte('#1c1418', 0.9), { at: [SX - 0.5, 1.3, FZ + 0.03] }));
  for (let k = 0; k < 9; k++) sal.add(M(new THREE.TorusGeometry(0.045, 0.012, 6, 10), steel(0.3), { at: [SX - 0.9 + k * 0.1, 1.35, FZ + 0.16], rot: [0, k % 2 ? Math.PI / 2 : 0, 0] }));
  sal.add(M(rbox(0.14, 0.16, 0.06, 0.02), brass(0.25), { at: [SX - 0.5, 1.25, FZ + 0.18] }), M(new THREE.TorusGeometry(0.05, 0.014, 6, 12, Math.PI), steel(0.25), { at: [SX - 0.5, 1.34, FZ + 0.18] }));
  const notice = F.card(signTex([{ t: 'CLOSED', size: 0.9, color: '#b3262a' }, 'BY ORDER', { t: 'PROHIBITION', size: 0.8 }], { w: 512, h: 400, bg: '#f4efe2', fg: '#1c1a20', border: '#b3262a', font: HEAVY }), 0.95, 0.74);
  notice.position.set(SX - 0.5, 2.25, FZ + 0.16);
  notice.rotation.z = -0.04;
  sal.add(notice);
  const oldSign = F.card(signTex(['SALOON'], { w: 1024, h: 160, bg: '#3a2a20', fg: '#c9a24a', border: '#c9a24a', font: HEAVY }), 7, 0.9);
  oldSign.position.set(SX - 0.5, 3.15, FZ + 0.06);
  sal.add(oldSign, M(new THREE.BoxGeometry(5.8, 0.14, 0.04), F.wood('#a8845a', 430), { at: [SX - 0.5, 3.15, FZ + 0.1], rot: [0, 0, 0.12] })); // a plank across the old sign
  // chained barrels on the sidewalk, a newsstand, a lamp, a hydrant
  const BAR = [[SX + 1.6, FZ + 0.6], [SX + 2.35, FZ + 0.75], [SX + 1.95, FZ + 1.3]];
  BAR.forEach(([x, z], i) => g.add(at(barrel(i === 1 ? '#7a4a2a' : '#8a5a34'), x, CY, z, i)));
  g.add(at(barrel('#8a5a34'), SX + 1.95, CY + 0.9, FZ + 0.85, 0.4));
  g.add(M(pipe([[SX + 1.2, CY + 0.5, FZ + 0.9], [SX + 1.6, CY + 0.6, FZ + 1.0], [SX + 2.0, CY + 0.55, FZ + 1.7], [SX + 2.5, CY + 0.6, FZ + 1.2], [SX + 2.75, CY + 0.55, FZ + 0.7]], 0.03, 6, 40), steel(0.35)));
  const PADLOCK = [SX + 2.0, CY + 0.62, FZ + 1.72];
  const lock = G(M(rbox(0.16, 0.18, 0.08, 0.03), brass(0.22), { at: [0, 0, 0] }));
  const shackle = M(new THREE.TorusGeometry(0.055, 0.016, 8, 14, Math.PI), steel(0.25));
  lock.add(shackle);
  at(lock, ...PADLOCK);
  g.add(lock);
  const LOCK_T = W.banned;
  timed.push((t) => { const k = Math.min(1, Math.max(0, (t - (LOCK_T - 0.12)) / 0.12)); shackle.position.y = 0.09 + 0.08 * (1 - k); });
  g.add(at(newsstand('1931'), SX - 7.2, CY, FZ + 1.6, 0.25), at(streetLamp(), SX - 11.5, CY, KZ - 0.4, Math.PI), at(hydrant(), SX + 5, CY, KZ - 0.6));
  const wanted = F.card(signTex([{ t: 'VOTE DRY', size: 0.9, color: '#2f5a8a' }, 'KEEP IT', 'DRY!'], { w: 384, h: 480, bg: '#f4efe2', fg: '#1c1a20', border: '#2f5a8a', font: HEAVY }), 0.6, 0.75);
  wanted.position.set(SX - 6, 1.7, FZ + 0.02);
  g.add(wanted);
  // parked cars along the kerb
  [[SX - 14, '#2a2a33'], [SX + 9, '#7a3b34']].forEach(([x, col]) => g.add(at(makeCar({ color: col, kind: 'sedan' }), x, 0, KZ + 1.15, 0)));

  // ---- the storefront spot ----
  // corner of the block at x = 5: the street sign; lamps, a hydrant, a mailbox, two trees in pits
  g.add(at(cornerSign('FIFTH AV', 'LOWER 5TH'), 5.0, CY, KZ - 0.35, 0), at(streetLamp(), -7.5, CY, KZ - 0.4, Math.PI), at(streetLamp(), 9, CY, KZ - 0.4, Math.PI));
  g.add(at(hydrant(), 7.2, CY, KZ - 0.55), at(mailbox(), -9.4, CY, KZ - 0.6, 0.1));
  for (const x of [-11.5, 12]) { g.add(M(new THREE.BoxGeometry(1.2, 0.02, 1.2), matte('#4a3a2e', 0.95), { at: [x, CY + 0.005, KZ - 0.9], cast: false })); g.add(at(tree(4.5, x === 12 ? 3 : 5), x, CY, KZ - 0.9)); }
  const hang = G(M(rbox(0.06, 0.06, 1.2, 0.01), iron(0.4), { at: [0, 0, 0.6] }), M(cyl(0.012, 0.25, 6), iron(0.4), { at: [0, -0.12, 1.0] }));
  const hs = F.card(signTex([{ t: 'VINO', size: 0.8 }, { t: 'SANO', size: 0.8 }, { t: 'GRAPE BRICKS', size: 0.5, color: '#f6c35a' }], { w: 384, h: 384, bg: GRAPE, fg: '#fbf3de', border: '#f6c35a', font: HEAVY }), 0.9, 0.9, { double: true });
  hs.position.set(0, -0.75, 1.0);
  hs.rotation.y = Math.PI / 2;
  hang.add(hs);
  at(hang, 3.6, 4.6, FZ, 0);
  g.add(hang);
  // the window display: a pyramid of bricks behind the glass
  [[0, 0, 'CLARET'], [0.26, 0, 'SHERRY'], [0.52, 0, 'PORT'], [0.13, 1, 'MUSCATEL'], [0.39, 1, 'CHAMPAGNE'], [0.26, 2, 'CLARET']].forEach(([x, row, f], i) => g.add(at(makeBrick({ flavour: f }), 0.4 + x * 1.4, 0.62 + row * 0.11, FZ - 0.35, 0)));
  const wl = F.card(canvasTex(1024, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#f6c35a'; c.strokeStyle = '#7a4a1a'; c.lineWidth = 6; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 150px ${HEAVY}`; c.strokeText('VINO SANO', w / 2, h * 0.45); c.fillText('VINO SANO', w / 2, h * 0.45); c.font = `800 52px ${HEAVY}`; c.fillText('GRAPE BRICKS', w / 2, h * 0.86); }), 5, 1.25);
  wl.material.transparent = true; wl.material.depthWrite = false;
  wl.position.set(1.0, 1.7, FZ - 0.02);
  g.add(wl);
  // the agents' sedan (s5: drives up and stops; s7: parked further down), the truck (s7)
  const sedan = makeCar({ color: '#24242c', kind: 'sedan' });
  g.add(sedan);
  const CAR_STOP = W.arrived + 0.3, CAR_X = [-30, 2.2];
  const carX = (t) => { if (t >= CUT.s6) return -9.5; const u = Math.min(1, Math.max(0, (t - (CAR_STOP - 3.2)) / 3.2)); return CAR_X[0] + (CAR_X[1] - CAR_X[0]) * (1 - (1 - u) * (1 - u)); };
  timed.push((t) => { const x = carX(t); sedan.position.set(x, 0, KZ + 1.15); sedan.userData.roll(x); sedan.userData.brake(t < CAR_STOP && t > CAR_STOP - 1.6 ? 1 : 0); });
  const truck = makeTruck();
  at(truck, 3.25, 0, KZ + 1.25, 0);
  g.add(truck);
  const BED = truck.userData.bedY;
  const loaded = [];
  for (let i = 0; i < 6; i++) { const c = brickCrate({ seed: 60 + i, flavour: ['CLARET', 'PORT', 'SHERRY'][i % 3] }); at(c, 1.0 + (i % 3) * 0.62, BED + Math.floor(i / 3) * 0.345, KZ + 1.25 + (i % 2 ? 0.35 : -0.3), (i % 4) * 0.05); g.add(c); loaded.push(c); }
  g.add(at(streetLamp(), -14, CY, KZ - 0.4, Math.PI));

  // ---- people ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  // s2: the policeman locks the chained barrels on "banned"
  const cop = add('cop', COP, { at: [SX + 2.85, CY, FZ + 2.45], yaw: -0.35, face: 'stern' });
  cop.at(CUT.s2).lookAt([SX + 1.2, 1.4, 3], { dur: 1.6 });
  cop.at(W.prohibition - 0.2).lookAt(lock, { dur: 2.5 });
  cop.at(LOCK_T - 0.45).tap(PADLOCK, [LOCK_T], { hand: 'R', lift: 0.3, after: 0.5 });
  cop.at(LOCK_T + 0.3).lookAt([SX + 1.0, 1.5, 3.5], { dur: 1 }).face('smug');
  const passer = add('passer', { costume: { kind: 'dress', color: '#2f6f8a', cardigan: '#efe6cf' }, hair: 'bun', hairColor: '#3a2a20' }, { at: [SX - 10, CY, FZ + 1.9], yaw: Math.PI / 2 });
  passer.at(CUT.s2 - 0.5).walkTo([SX - 3, CY, FZ + 2.0], { speed: 1.1 });
  // s5: three agents walk up the sidewalk to the door; s7 they carry crates out and lead the manager out
  const a1 = add('a1', AGENT, { at: [-9.6, CY, -4.0], yaw: Math.PI / 2, face: 'stern' });
  const a2 = add('a2', AGENT2, { at: [-10.6, CY, -4.75], yaw: Math.PI / 2, face: 'stern' });
  const a3 = add('a3', AGENT3, { at: [-11.6, CY, -3.85], yaw: Math.PI / 2, face: 'stern' });
  const T_WALK = CUT.s5 - 0.6;
  a1.at(T_WALK).walkTo([storeDoor - 0.9, CY, -4.6], { speed: 1.75, yaw: 0.5 });
  a2.at(T_WALK).walkTo([storeDoor + 0.3, CY, -4.95], { speed: 1.75, yaw: -0.4 });
  a3.at(T_WALK).walkTo([storeDoor - 1.5, CY, -3.7], { speed: 1.75, yaw: 0.9 });
  a1.at(W.office - 0.2).lookAt([storeDoor, 1.6, FZ - 0.5], { dur: 1.2 }).after(1.0).point([storeDoor, 1.4, FZ - 0.6], { hand: 'L', hold: 0.8 });
  a2.at(W.fifth - 0.1).lookAt([3.6, 3.9, FZ + 1], { dur: 1.0 });
  // s7 (a join before it, so they are moved): two carry crates from the door to the truck; one leads the manager out
  const DOORP = [storeDoor, CY, FZ - 0.4];
  a1.at(CUT.s7).stand({ at: [storeDoor - 0.1, CY, FZ - 0.25], yaw: 0.6, blend: 0 });
  a2.at(CUT.s7).stand({ at: [storeDoor - 0.2, CY, FZ - 0.95], yaw: 0.4, blend: 0 });
  a3.at(CUT.s7).stand({ at: [storeDoor - 0.1, CY, FZ - 1.9], yaw: 0.2, blend: 0 });
  const mgr = add('mgr', MANAGER, { at: [storeDoor + 0.05, CY, FZ - 1.9], yaw: 0.2, face: 'worried' });
  const camp = add('camp', CAMPAIGNER, { at: [-6.2, CY, -5.0], yaw: 1.85, face: 'smug' });
  // a pile of seized crates on the sidewalk beside the door; two more are carried out onto it
  const PILE = [[-0.75, -5.3, 0.1], [0.0, -5.35, -0.1], [-0.4, -4.75, 0.25], [0.4, -4.7, -0.2]];
  const pile = PILE.map(([x, z, ry], i) => { const c = brickCrate({ seed: 80 + i, flavour: ['PORT', 'CLARET', 'SHERRY', 'CHAMPAGNE'][i] }); at(c, x, CY, z, ry); g.add(c); return c; });
  const BED1 = [-0.75, CY + 0.345, -5.3], BED2 = [0.0, CY + 0.345, -5.35];
  const c1 = brickCrate({ seed: 71, flavour: 'MUSCATEL' }), c2 = brickCrate({ seed: 72, flavour: 'SHERRY' });
  g.add(c1, c2);
  const T1 = CUT.s7 + 0.1, T2 = CUT.s7 + 0.55;
  a1.at(T1).carry({ hand: 'R', carry: [0.3, -0.12, 0.62] }).carry({ hand: 'L', carry: [0.3, -0.12, 0.62] });
  const a1there = a1.at(T1).walkTo([-0.85, CY, -4.55], { speed: 1.1, yaw: Math.PI }).then.t;
  a1.at(a1there).reach([BED1[0] + 0.12, BED1[1] + 0.45, BED1[2] + 0.1], { hand: 'R', hold: 0.5 }).reach([BED1[0] - 0.12, BED1[1] + 0.45, BED1[2] + 0.1], { hand: 'L', hold: 0.5 });
  a1.at(a1there + 0.6).turnTo(-1.2, { dur: 0.5 });
  a1.at(a1there + 1.0).lookAt(() => { const p = mgr.rootAt(37); return [p.x, 1.3, p.z]; }, { dur: 3 });
  a2.at(T2).carry({ hand: 'R', carry: [0.3, -0.12, 0.62] }).carry({ hand: 'L', carry: [0.3, -0.12, 0.62] });
  const a2there = a2.at(T2 + 0.1).walkTo([0.05, CY, -4.6], { speed: 1.1, yaw: Math.PI }).then.t;
  a2.at(a2there).reach([BED2[0] + 0.12, BED2[1] + 0.45, BED2[2] + 0.1], { hand: 'R', hold: 0.5 });
  a2.at(a2there + 0.7).turnTo(1.3, { dur: 0.5 });
  // the manager is led out by the third agent, and stands on the sidewalk, worried
  const T_OUT = CUT.s7 + 1.2;
  mgr.at(CUT.s7).stand({ at: [storeDoor + 0.15, CY, FZ - 1.1], yaw: 0.2, blend: 0 });
  mgr.at(T_OUT).walkTo([storeDoor + 0.4, CY, -3.6], { speed: 1.1, yaw: 1.35 });
  a3.at(T_OUT + 0.6).walkTo([storeDoor - 0.25, CY, -4.4], { speed: 1.1, yaw: 1.2 });
  a3.at(T_OUT + 1.6).reach(() => { const p = mgr.rootAt(T_OUT + 2); return [p.x - 0.18, 1.12, p.z - 0.05]; }, { hand: 'L', hold: 2.5 });
  mgr.at(W.notMan - 0.2).lookAt([3.0, 1.6, -3.4], { dur: 2 }).shakeHead(2);
  mgr.at(W.charge - 0.2).shrug(1.0, { face: 'worried' });
  camp.at(CUT.s7).lookAt(DOORP, { dur: 2.2 });
  camp.at(W.going).handsOnHips();
  camp.at(W.door - 0.1).lookAt([5.0, 1.6, -3.4], { dur: 1.0 }).nod(2);
  camp.at(W.manager2).lookAt(mgr, { dur: 2.5 });
  const crate1 = track(c1, [
    { t: -10, at: [storeDoor - 1.0, -5, FZ - 3], rot: [0, 0, 0] },
    { t: CUT.s7 - 0.001, hand: a1, side: 'R', off: [0.12, -0.3, 0.1], rot: [0, 0, 0], blend: 0 },
    { t: a1there + 0.45, at: BED1, rot: [0, 0.15, 0], blend: 0.3 },
  ]);
  const crate2 = track(c2, [
    { t: -10, at: [storeDoor - 1.0, -5, FZ - 3], rot: [0, 0, 0] },
    { t: CUT.s7 - 0.001, hand: a2, side: 'R', off: [0.12, -0.3, 0.1], rot: [0, 0, 0], blend: 0 },
    { t: a2there + 0.45, at: BED2, rot: [0, -0.15, 0], blend: 0.3 },
  ]);

  // ---- effects: footfall dust, a glint on the truck's lamp, a puff from the sedan's exhaust ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.18, color: '#c9bfae', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  dust.burst(CAR_STOP - 0.1, [CAR_X[1] - 1.9, 0.2, KZ + 1.6], { count: 6, size: 0.5, color: '#b9b0a4', life: 1.2, spread: 0.6, opacity: 0.35, seed: 5 });
  const stars = glint([{ at: [6.2, 1.55, KZ + 1.8], size: 0.6, t0: CUT.s7 + 0.4 }, { at: [SX + 2.0, CY + 0.75, FZ + 1.8], size: 0.5, t0: LOCK_T + 0.05 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  // ---- the flights ----
  const shots = [
    { name: 'street: 1931, Prohibition, the saloon shut and the barrels locked', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN, shadow: 22,
      T: [CUT.s2, W.y1931 + 0.3, W.prohibition + 0.1, W.banned + 0.05, CUT.s3],
      pos: [[SX - 8.2, 2.0, 1.4], [SX - 6.6, 2.1, 2.4], [SX - 1.5, 1.9, 3.6], [SX + 1.4, 1.55, 3.4], [SX + 1.6, 1.5, 3.6]],
      look: [[SX - 7.0, 2.3, FZ + 1.6], [SX - 6.2, 2.1, FZ + 1.4], [SX - 0.5, 1.9, FZ], [SX + 2.0, 1.0, FZ + 1.4], [SX + 2.0, 1.0, FZ + 1.5]],
      fov: [36, 36, 38, 36, 36], focus: [6.3, 7.6, 9.8, 6.0, 6.2], K: [70, 70, 80, 80, 80], band: 0.04 },
    { name: 'street: August, agents arrive at the sales office on Fifth Avenue', from: CUT.s5, to: CUT.s6, in: 'flash', mood: SUN2, shadow: 26,
      T: [CUT.s5, W.agents + 0.3, W.office - 0.1, W.fifth + 0.15, CUT.s6],
      pos: [[6.4, 1.55, -3.6], [5.6, 1.6, -3.5], [4.6, 2.0, -2.8], [8.0, 3.4, 3.6], [8.6, 3.6, 4.4]],
      look: [[-8.0, 1.35, -4.3], [-6.0, 1.3, -4.3], [-3.0, 1.5, -4.6], [2.2, 3.0, -5.2], [2.2, 3.0, -5.2]],
      fov: [34, 34, 36, 40, 40], focus: [10.5, 8.8, 6.9, 11.0, 11.8], K: [80, 80, 80, 90, 90], band: 0.035 },
    { name: 'street: the crates go out the door, the campaigner watches, the manager is led out', from: CUT.s7, to: CUT.s8, in: 'whip', dir: -1, mood: SUN2, shadow: 24,
      T: [CUT.s7, W.going, W.door + 0.4, W.notMan, CUT.s8],
      pos: [[7.4, 1.8, -2.9], [6.0, 1.75, -2.85], [4.4, 1.72, -2.8], [0.9, 1.66, -2.45], [0.6, 1.66, -2.4]],
      look: [[-5.0, 1.2, -4.4], [-4.2, 1.2, -4.4], [-3.2, 1.25, -4.2], [-2.2, 1.25, -3.6], [-2.2, 1.25, -3.6]],
      fov: [36, 36, 35, 34, 34], focus: [11.0, 9.0, 7.5, 3.3, 3.0], K: [70, 70, 75, 80, 80], band: 0.035 },
  ];
  const labels = [
    ['1931', { at: [SX - 7.2, 3.6, FZ + 1.8], from: W.y1931, to: W.prohibition - 0.2, rim: '#f6c35a', size: 0.075 }],
    ['PROHIBITION', { at: [SX - 0.5, 3.2, FZ + 0.4], from: W.prohibition, to: W.banned - 0.3, rim: '#ff6b5a', icon: 'x', size: 0.055 }],
    ['WINE: BANNED', { at: [SX + 2.0, 2.3, FZ + 1.2], from: W.banned, to: CUT.s3 - 0.03, rim: '#ff6b5a', icon: 'x', size: 0.055 }],
    ['AUGUST 1931', { at: [-5.5, 2.7, -4.4], from: W.august, to: W.office - 0.3, rim: '#f6c35a', size: 0.06 }],
    ['FEDERAL AGENTS', { at: [-3.6, 2.2, -4.4], from: W.agents + 0.1, to: W.office - 0.3, rim: '#7fc4f0', size: 0.05 }],
    ['FIFTH AVENUE, NEW YORK', { at: [3.2, 4.3, KZ - 0.6], from: W.fifth, to: CUT.s6 - 0.03, rim: '#f6c35a', size: 0.045 }],
    ['N.Y. MANAGER', { at: (t) => { const p = mgr.rootAt(t); return [p.x, 2.15, p.z]; }, from: W.manager2, to: W.notMan - 0.1, rim: '#7fc4f0', size: 0.05 }],
    ['NOT THE BOSS', { at: (t) => { const p = mgr.rootAt(t); return [p.x, 2.15, p.z]; }, from: W.notMan, to: CUT.s8 - 0.03, rim: '#ff6b5a', icon: 'x', size: 0.055 }],
  ];
  const visit = (t) => (between(t, CUT.s2, CUT.s3) ? 2 : between(t, CUT.s5, CUT.s6) ? 5 : between(t, CUT.s7, CUT.s8) ? 7 : 0);
  return {
    g, cast, shots, labels,
    update(t) {
      const v = visit(t);
      const show = { cop: v === 2, passer: v === 2, a1: v === 5 || v === 7, a2: v === 5 || v === 7, a3: v === 5 || v === 7, mgr: v === 7, camp: v === 7 };
      for (const r2 of cast.roles) r2.actor.g.visible = !!show[r2.name];
      truck.visible = v === 7;
      for (const c of loaded) c.visible = v === 7;
      for (const c of pile) c.visible = v === 7;
      for (const f of timed) f(t);
      cast.update(t);
      crate1(t); crate2(t);
      c1.visible = c2.visible = v === 7;
    },
  };
}
