// 020 place: VINO SANO's SALES OFFICE on lower Fifth Avenue, New York, summer 1931. A shop with a counter, shelves of
// grape bricks sorted by flavour, a big street window on the right and the street door on the left.
// Three visits (each its own flight):
//   s1   the hook: the clerk slides a brick across, slaps the warning sheet on it; the customer holds it up to us
//   s6   the raid: the manager and two salesmen with their hands up behind the counter; agents take the crates
//   s10  the last line: back at the counter, the clerk taps the warning; the customer grins
// Local space: floor y = 0, back wall at z = -2.8, side walls at x = -3.4 and +3.4; the camera side (+z) is open.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { buildRoom, box, backdrop } from '../room.js';
import { makeBrick, brickCrate, warnCard, warningTex, cashRegister, poster, FLAVOURS, GRAPE, BH, BD, HEAVY } from '../props.js';
import { track } from '../track.js';
import { CLERK, CLERK2, MANAGER, CUSTOMER, AGENT, AGENT2 } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
// the sun comes in low through the street window on the right
export const SHOP_MOOD = {
  ...MOOD.ROOM, sunDir: dir(98, 22), sun: '#ffd49a', sunI: 4.4,
  top: '#a88868', hor: '#ecd4ac', gnd: '#5c4636', glow: 1.2, disc: 0, envI: 0.85,
  haze: '#d6b48c', hazeD: 0.012, charTint: '#fff4de', charShadow: [0.84, 0.8, 0.82], bloom: 0.6, exposure: 1.05, sat: 1.1,
};

const X0 = -3.4, X1 = 3.4, ZB = -2.8, ZF = 5.5, HT = 3.4;
const WIN = { a: -1.9, b: 1.9, y0: 0.55, y1: 2.95 };    // the street window, in the right wall (z range)
const DOOR = { a: 1.0, b: 2.1, h: 2.4 };                 // the street door, in the left wall
const CT = { x0: -1.3, x1: 1.5, z: -1.0, d: 0.62, h: 0.82 }; // the counter
const TOP = CT.h + 0.03;
const CLERK_AT = [0.15, 0, -1.55], CUST_AT = [1.08, 0, -0.42];
const LINE = [[-0.4, 0, -1.95], [0.25, 0, -1.95], [0.9, 0, -1.95]]; // manager and two salesmen, hands up
const B0 = [0.12, TOP, -1.12], B1 = [0.42, TOP, -0.86];             // the brick before and after it is slid across
const STACK = [0.78, TOP, -1.12];                                    // the pile of warning sheets
const SHEET_H = 0.0035;

// ---- the counter: carcase, a glass display front with bricks inside, marble top, brass rail and caps ----
function counter() {
  const g = new THREE.Group(), w = CT.x1 - CT.x0, d = CT.d, h = CT.h;
  const wd = F.wood(F.WALNUT, 301), dk = F.wood('#4a2c1a', 302);
  g.add(M(rbox(w, h - 0.12, d, 0.02), wd, { at: [0, (h - 0.12) / 2 + 0.06, 0] }));
  g.add(M(rbox(w + 0.04, 0.12, d + 0.04, 0.02), dk, { at: [0, 0.06, 0] })); // plinth
  g.add(M(rbox(w + 0.1, 0.05, d + 0.12, 0.015), paint('#e6e0d2', { roughness: 0.18 }), { at: [0, h + 0.005, 0.02] })); // marble top
  // display window in the front: a dark lined box with a shelf of bricks behind glass
  const n = 3, pw = (w - 0.2) / n;
  for (let i = 0; i < n; i++) {
    const cx = -w / 2 + 0.1 + pw * (i + 0.5);
    g.add(M(new THREE.BoxGeometry(pw - 0.12, 0.4, 0.02), matte('#3a2430', 0.8), { at: [cx, 0.47, d / 2 - 0.12] }));
    g.add(M(new THREE.BoxGeometry(pw - 0.12, 0.02, 0.18), matte('#6e3a52', 0.8), { at: [cx, 0.28, d / 2 - 0.03] }));
    const flav = Object.keys(FLAVOURS)[i + 1];
    for (let k = 0; k < 2; k++) { const b = makeBrick({ flavour: flav, detail: false }); b.position.set(cx + (k - 0.5) * 0.28, 0.29, d / 2 - 0.04); b.rotation.y = (k - 0.5) * 0.3; g.add(b); }
    g.add(M(new THREE.PlaneGeometry(pw - 0.12, 0.4), glass('#d8eef2', 0.22), { at: [cx, 0.47, d / 2 + 0.003], cast: false }));
    for (const s of [-1, 1]) g.add(M(rbox(0.05, 0.48, 0.04, 0.01), dk, { at: [cx + s * (pw / 2 - 0.03), 0.47, d / 2 + 0.01] }));
    g.add(M(rbox(pw, 0.05, 0.04, 0.01), dk, { at: [cx, 0.7, d / 2 + 0.01] }), M(rbox(pw, 0.05, 0.04, 0.01), dk, { at: [cx, 0.24, d / 2 + 0.01] }));
  }
  // brass foot rail on posts and brass corner caps
  g.add(M(cyl(0.022, w + 0.1, 12), brass(0.18), { at: [0, 0.16, d / 2 + 0.16], rot: [0, 0, Math.PI / 2] }));
  for (const x of [-w / 2 + 0.05, 0, w / 2 - 0.05]) g.add(M(pipe([[x, 0.16, d / 2 + 0.16], [x, 0.16, d / 2 + 0.02], [x, 0.24, d / 2]], 0.014, 8, 8), brass(0.18)));
  for (const sx of [-1, 1]) g.add(M(rbox(0.06, h - 0.1, 0.06, 0.02), brass(0.22), { at: [sx * (w / 2 + 0.01), h / 2, d / 2 + 0.01] }));
  g.add(F.blob(w + 0.6, d + 0.7, { opacity: 0.45 }));
  return g;
}
// a tall shelf unit of bricks: rows of one flavour per column, a flavour board on top
function brickShelf({ w = 1.5, h = 2.3, d = 0.42, flavours = ['SHERRY', 'CLARET'], seed = 1 } = {}) {
  const g = new THREE.Group(), wd = F.wood(F.OAK, 310 + seed), t = 0.04, r = rng(seed);
  for (const s of [-1, 1]) g.add(M(rbox(t, h, d, 0.008, 1), wd, { at: [s * (w / 2 - t / 2), h / 2, 0] }));
  g.add(M(new THREE.BoxGeometry(w - t, h, 0.02), matte('#5c3a2a', 0.85), { at: [0, h / 2, -d / 2 + 0.01] }));
  g.add(M(rbox(w + 0.06, 0.06, d + 0.04, 0.01), wd, { at: [0, h + 0.03, 0] }));
  const rows = 5, gap = (h - 0.12) / rows, cols = flavours.length, cw = (w - 2 * t) / cols;
  for (let i = 0; i < rows; i++) {
    const y = 0.1 + i * gap;
    g.add(M(rbox(w - t * 1.5, 0.03, d - 0.03, 0.006, 1), wd, { at: [0, y + 0.015, 0] }));
    for (let c = 0; c < cols; c++) {
      const per = Math.floor(cw / 0.205);
      for (let k = 0; k < per; k++) for (let lay = 0; lay < (i === rows - 1 ? 1 : 2); lay++) {
        if (r() < 0.06) continue;
        const b = makeBrick({ flavour: flavours[c], detail: false });
        b.scale.setScalar(0.8);
        b.rotation.y = (r() - 0.5) * 0.06;
        b.position.set(-w / 2 + t + cw * c + (cw - per * 0.205) / 2 + 0.1 + k * 0.205, y + 0.03 + lay * (BH * 0.8 + 0.004), 0.06);
        g.add(b);
      }
    }
  }
  // a board over each column
  for (let c = 0; c < cols; c++) {
    const f = flavours[c];
    const s = F.card(F.labelTex([f], { w: 384, h: 96, bg: FLAVOURS[f], fg: '#fbf3de', border: '#f6c35a' }), cw - 0.06, 0.17);
    s.position.set(-w / 2 + t + cw * (c + 0.5), h + 0.17, 0.02);
    g.add(s, M(rbox(cw - 0.02, 0.2, 0.03, 0.01), F.wood('#4a2c1a', 320 + c), { at: [-w / 2 + t + cw * (c + 0.5), h + 0.17, 0.0] }));
  }
  g.add(F.blob(w + 0.4, d + 0.5, { opacity: 0.4 }));
  return g;
}
// the street window: mullions, a transom, glass with the brand gilded on it (seen from inside, so mirrored)
function shopWindow() {
  const g = new THREE.Group(), en = paint('#2f4a3c', { roughness: 0.4 }), len = WIN.b - WIN.a, h = WIN.y1 - WIN.y0, cy = (WIN.y0 + WIN.y1) / 2;
  for (const z of [WIN.a, (WIN.a + WIN.b) / 2, WIN.b]) g.add(M(rbox(0.12, h, 0.1, 0.01), en, { at: [0, cy, z] }));
  for (const y of [WIN.y0, 2.35, WIN.y1]) g.add(M(rbox(0.12, 0.09, len, 0.01), en, { at: [0, y, (WIN.a + WIN.b) / 2] }));
  const letter = canvasTex(1024, 256, (c, w, hh) => {
    c.clearRect(0, 0, w, hh);
    c.save(); c.translate(w, 0); c.scale(-1, 1);
    c.fillStyle = '#f6c35a'; c.strokeStyle = '#7a4a1a'; c.lineWidth = 6; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `800 150px ${HEAVY}`; c.strokeText('VINO SANO', w / 2, hh * 0.45); c.fillText('VINO SANO', w / 2, hh * 0.45);
    c.font = `800 52px ${HEAVY}`; c.fillText('GRAPE BRICKS', w / 2, hh * 0.86);
    c.restore();
  });
  const gl = M(new THREE.PlaneGeometry(len, h), glass('#d8eef2', 0.12), { at: [0, cy, (WIN.a + WIN.b) / 2], rot: [0, -Math.PI / 2, 0], cast: false });
  g.add(gl);
  const lt = M(new THREE.PlaneGeometry(len * 0.8, len * 0.2), new THREE.MeshBasicMaterial({ map: letter, transparent: true, depthWrite: false }), { at: [-0.01, 1.75, (WIN.a + WIN.b) / 2], rot: [0, -Math.PI / 2, 0], cast: false });
  g.add(lt);
  // a display ledge inside with a little pyramid of bricks and a card
  g.add(M(rbox(0.5, 0.06, len, 0.01), F.wood(F.WALNUT, 330), { at: [-0.25, WIN.y0, (WIN.a + WIN.b) / 2] }));
  [[0, 0, 'SHERRY'], [0, 0.26, 'CLARET'], [0, -0.26, 'PORT'], [BH + 0.004, 0.13, 'MUSCATEL'], [BH + 0.004, -0.13, 'CHAMPAGNE'], [2 * (BH + 0.004), 0, 'CLARET']].forEach(([y, z, f]) => {
    const b = makeBrick({ flavour: f, detail: true });
    b.rotation.y = -Math.PI / 2;
    b.position.set(-0.25, WIN.y0 + 0.03 + y, 0.9 + z);
    g.add(b);
  });
  const card = F.card(F.labelTex(['FIVE', 'FLAVOURS'], { w: 256, h: 160, bg: '#f4ecd6', fg: GRAPE, border: GRAPE }), 0.36, 0.22);
  card.position.set(-0.25, WIN.y0 + 0.2, -0.7);
  card.rotation.set(-0.2, -Math.PI / 2, 0, 'YXZ');
  g.add(card);
  return g;
}
// a potted palm (a shop's corner)
function palm(seed = 1, hgt = 1.5) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(lathe([[0, 0], [0.2, 0], [0.26, 0.38], [0.28, 0.42], [0.24, 0.42], [0, 0.4]], 20), paint('#2f6f8a', { roughness: 0.3 })));
  g.add(M(new THREE.TorusGeometry(0.27, 0.02, 8, 24), brass(0.2), { at: [0, 0.4, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.03, hgt * 0.5, 8), matte('#7a5a38', 0.9), { at: [0, 0.4 + hgt * 0.25, 0] }));
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + r() * 0.4, l = 0.55 + r() * 0.35, y0 = 0.4 + hgt * 0.45;
    g.add(M(pipe([[0, y0, 0], [Math.cos(a) * l * 0.5, y0 + 0.28, Math.sin(a) * l * 0.5], [Math.cos(a) * l, y0 + 0.05 - r() * 0.2, Math.sin(a) * l]], 0.03, 5, 10), matte(['#4f7a3c', '#3f6a34', '#6a8f45'][i % 3], 0.8)));
  }
  return g;
}
// a small brass counter bell
function bell() {
  return G(M(cyl(0.06, 0.02, 20), F.wood(F.EBONY, 340), { at: [0, 0.01, 0] }), M(lathe([[0.055, 0], [0.05, 0.03], [0.03, 0.055], [0, 0.06]], 20), brass(0.15), { at: [0, 0.02, 0] }), M(cyl(0.006, 0.03, 8), brass(0.15), { at: [0, 0.09, 0] }));
}

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  const { g: room } = buildRoom({ x0: X0, x1: X1, zb: ZB, zf: ZF, h: HT, wall: '#c9b892', dado: '#5c3722', tiles: ['#ece3cd', '#2f4a3c', 10],
    holes: [{ wall: 'right', a: WIN.a, b: WIN.b, y0: WIN.y0, y1: WIN.y1 }, { wall: 'left', a: DOOR.a, b: DOOR.b, y0: 0, y1: DOOR.h }] });
  g.add(room);

  // ---- the street outside the window and the door ----
  const sw = shopWindow();
  sw.position.x = X1 + 0.12;
  g.add(sw);
  const city = F.cityBackdrop({ seed: 31, eye: 30 });
  city.position.set(X1 + 0.3, 0, (WIN.a + WIN.b) / 2);
  city.rotation.y = -Math.PI / 2;
  g.add(city);
  const door = F.officeDoor({ w: DOOR.b - DOOR.a, h: DOOR.h, open: 1.3, hinge: 1, wall: 0.24 });
  door.position.set(X0, 0, (DOOR.a + DOOR.b) / 2);
  door.rotation.y = Math.PI / 2;
  g.add(door);
  const outside = backdrop(4, 3, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h * 0.5); sky.addColorStop(0, '#9fb6d2'); sky.addColorStop(1, '#f3dcb0');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    const r = rng(7);
    for (let i = 0; i < 7; i++) { const x = i * w / 6 - 40 + r() * 30, bw = w / 6 + 20, top = h * (0.05 + r() * 0.2); c.fillStyle = ['#b98a6a', '#c9b58e', '#9a8a8e', '#a8745a'][i % 4]; c.fillRect(x, top, bw, h); c.fillStyle = 'rgba(40,50,80,0.6)'; for (let y = top + 20; y < h * 0.7; y += 46) for (let k = 0; k < 4; k++) c.fillRect(x + 14 + k * (bw - 20) / 4, y, (bw - 20) / 4 - 14, 26); }
    c.fillStyle = '#8a8590'; c.fillRect(0, h * 0.78, w, h * 0.22);
    c.fillStyle = '#5a5662'; c.fillRect(0, h * 0.86, w, h * 0.14);
  });
  outside.position.set(X0 - 1.6, 1.5, (DOOR.a + DOOR.b) / 2);
  outside.rotation.y = Math.PI / 2;
  g.add(outside);

  // ---- the counter and what stands on it ----
  const ct = counter();
  ct.position.set((CT.x0 + CT.x1) / 2, 0, CT.z);
  g.add(ct);
  g.add(at(cashRegister(), -0.85, TOP, -1.05, 0.15), at(bell(), 1.25, TOP, -0.85, 0));
  const pile = F.paperStack({ w: 0.2, d: 0.25, h: 0.04, seed: 5, top: warningTex() });
  at(pile, STACK[0], TOP, STACK[2], 0.1);
  g.add(pile);
  // a pyramid of bricks at the counter's right end
  [[0, 0, 'CLARET'], [0.26, 0, 'SHERRY'], [0.13, 1, 'PORT']].forEach(([x, row, f]) => g.add(at(makeBrick({ flavour: f }), 1.0 + x, TOP + row * (BH + 0.03), -1.18, 0.05)));
  g.add(at(F.card(F.labelTex(['ONE POUND', 'GRAPE BRICK'], { w: 256, h: 128, bg: '#f4ecd6', fg: GRAPE, border: GRAPE }), 0.24, 0.12), 1.36, TOP + 0.08, -0.9, -0.3));
  g.add(at(F.inkwell(), -0.4, TOP, -1.2, 0.3), at(F.cup('#c44140'), -0.55, TOP, -0.85, 0));

  // ---- shelves of bricks along the back wall, the brand board, the calendar ----
  [[-2.15, ['SHERRY', 'CLARET'], 1], [0.0, ['PORT', 'MUSCATEL'], 2], [2.15, ['CHAMPAGNE', 'CLARET'], 3]].forEach(([x, fl, s]) => g.add(at(brickShelf({ flavours: fl, seed: s }), x, 0, ZB + 0.24)));
  const brand = poster([{ t: 'VINO SANO', size: 0.5, color: '#fbf3de' }], { w: 2.4, h: 0.42, bg: GRAPE, fg: '#fbf3de', frame: '#4a2c1a' });
  at(brand, 0, 3.0, ZB + 0.03);
  g.add(brand);
  const cal = F.card(canvasTex(256, 330, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#b3262a'; c.fillRect(0, 0, w, 96);
    c.fillStyle = '#f4efe2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 50px ${HEAVY}`; c.fillText('AUGUST', w / 2, 50);
    c.fillStyle = '#2a2430'; c.font = `800 80px ${HEAVY}`; c.fillText('1931', w / 2, 160);
    for (let i = 0; i < 28; i++) c.fillRect(24 + (i % 7) * 31, 220 + Math.floor(i / 7) * 26, 20, 12);
  }), 0.36, 0.46);
  at(cal, 1.65, 2.98, ZB + 0.02);
  g.add(cal);
  const clock = F.wallClock(0.22);
  at(clock, -1.65, 2.98, ZB, 0);
  clock.userData.hands.h.rotation.z = -((10 + 20 / 60) / 12) * Math.PI * 2;
  g.add(clock);

  // ---- left wall: posters, the manager's desk, crates by the door ----
  const onLeft = (o, y, z) => { o.position.set(X0, y, z); o.rotation.y = Math.PI / 2; g.add(o); return o; };
  onLeft(poster(['GRAPE', 'BRICKS', { t: 'FROM CALIFORNIA', size: 0.08, color: '#b3262a' }], { w: 0.7, h: 0.95, grapesAt: [0.5, 0.12], seed: 2 }), 1.95, -0.4);
  onLeft(poster(['SHERRY · PORT', 'CLARET', { t: 'MUSCATEL', color: '#9a8a2e' }], { w: 0.62, h: 0.8, seed: 3 }), 1.95, -1.9);
  onLeft(poster([{ t: 'HONEST', size: 0.14 }, { t: 'GRAPE', size: 0.14 }, { t: 'JUICE', size: 0.14 }], { w: 0.5, h: 0.62, bg: '#e9d6b4', fg: '#2f4a3c', seed: 4 }), 1.85, 3.0);
  const desk = F.desk({ w: 1.4, d: 0.75, h: 0.8, base: F.WALNUT });
  at(desk, -2.5, 0, 3.4, 1.25);
  g.add(desk);
  const onDesk = (o, x, z, ry = 0) => { at(o, x, 0.8, z, ry); g.add(o); return o; };
  const deskAt = (lx, lz) => { const c = Math.cos(1.25), s = Math.sin(1.25); return [-2.5 + lx * c + lz * s, 3.4 - lx * s + lz * c]; };
  onDesk(F.typewriter(), ...deskAt(-0.25, -0.05), 1.25);
  onDesk(F.telephone(), ...deskAt(0.45, -0.15), 1.6);
  onDesk(F.tray('ORDERS', 4), ...deskAt(0.4, 0.15), 1.3);
  onDesk(F.bankersLamp(), ...deskAt(-0.55, -0.2), 1.5);
  const ch = F.swivelChair({ seat: 0.52 });
  const [chx, chz] = deskAt(0, -0.7);
  at(ch, chx, 0, chz, 1.25);
  g.add(ch);
  for (let i = 0; i < 2; i++) g.add(at(F.filingCabinet({ seed: 5 + i, color: '#5f6b5a' }), 3.05, 0, -2.3 + i * 0.6 * 0, -Math.PI / 2 + i * 0));
  // the crates by the door: three stacks, and a hand truck
  const crates = [];
  [[-2.85, -1.75], [-2.2, -1.95], [-2.85, -1.1], [-1.6, -1.95]].forEach(([x, z], i) => {
    for (let k = 0; k < (i === 3 ? 2 : 3); k++) {
      const cr = brickCrate({ seed: 20 + i * 3 + k, flavour: Object.keys(FLAVOURS)[(i + k) % 5] });
      at(cr, x, k * 0.345, z, (i * 0.13 + k * 0.07) % 0.2 - 0.1);
      g.add(cr);
      crates.push(cr);
    }
  });
  const cb = F.blob(2.4, 1.6, { opacity: 0.4 });
  cb.position.set(-2.3, 0.004, -1.6);
  g.add(cb);
  // a hand truck leaning by the stacks
  const dolly = G(M(rbox(0.05, 1.2, 0.05, 0.015), paint('#c44140'), { at: [-0.2, 0.62, 0] }), M(rbox(0.05, 1.2, 0.05, 0.015), paint('#c44140'), { at: [0.2, 0.62, 0] }), M(rbox(0.46, 0.04, 0.3, 0.01), steel(0.3), { at: [0, 0.03, 0.14] }));
  for (const x of [-0.24, 0.24]) dolly.add(M(new THREE.TorusGeometry(0.09, 0.035, 8, 16), matte('#1d1c22', 0.8), { at: [x, 0.1, -0.06], rot: [0, Math.PI / 2, 0] }));
  dolly.rotation.set(-0.12, 0.9, 0);
  dolly.position.set(-2.95, 0, -0.35);
  g.add(dolly);

  // ---- the front of the shop: a bench, the palm, a coat stand, an umbrella stand, a spare crate ----
  g.add(at(palm(3), 2.75, 0, 2.6), at(F.coatStand({ coat: '#7a6a4a', scarf: '#2f4a3c', hat: '#3a3530' }), -2.9, 0, 0.45));
  const bench = G(M(rbox(1.3, 0.06, 0.4, 0.015), F.wood(F.OAK, 350), { at: [0, 0.45, 0] }), M(rbox(1.3, 0.4, 0.05, 0.015), F.wood(F.OAK, 351), { at: [0, 0.75, -0.18], rot: [-0.1, 0, 0] }));
  for (const x of [-0.58, 0.58]) for (const z of [-0.15, 0.15]) bench.add(M(cyl(0.025, 0.45, 8), steel(0.3), { at: [x, 0.225, z] }));
  at(bench, 2.85, 0, 0.55, -Math.PI / 2);
  g.add(bench);
  const ust = G(M(cyl(0.12, 0.55, 18, 0.13), brass(0.25), { at: [0, 0.275, 0] }), M(pipe([[0.03, 0.5, 0], [0.04, 1.0, 0.02], [0.08, 1.05, 0.02]], 0.015, 6, 8), matte('#1c1a20', 0.6)));
  g.add(at(ust, 2.95, 0, 1.6), at(F.wasteBasket({ seed: 4 }), 1.95, 0, -2.0));
  g.add(at(brickCrate({ seed: 41, flavour: 'PORT' }), 2.3, 0, -1.55, 0.3));
  for (const x of [-1.2, 1.2]) { const p = F.pendant({ drop: 0.7 }); p.position.set(x, HT, 0.2); g.add(p); }
  const pl = new THREE.PointLight('#ffdcae', 5, 9, 2);
  pl.position.set(0, 2.5, 0.6);
  const pl2 = new THREE.PointLight('#ffe8c4', 2.2, 7, 2);
  pl2.position.set(-2.2, 2.3, 2.2);
  g.add(pl, pl2);

  // ---- the people ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const clerk = add('clerk', CLERK, { at: CLERK_AT, yaw: 0.2, face: 'smug' });
  const cust = add('cust', CUSTOMER, { at: CUST_AT, yaw: -0.55, face: 'calm' });
  const sales2 = add('sales2', CLERK2, { at: LINE[2], yaw: 0, face: 'worried' });
  const mgr = add('mgr', MANAGER, { at: LINE[0], yaw: 0, face: 'worried' });
  const ag1 = add('ag1', AGENT, { at: [1.65, 0, -1.45], yaw: -1.05, face: 'stern' });
  const ag2 = add('ag2', AGENT2, { at: [-1.45, 0, -1.05], yaw: -2.5, face: 'stern' });

  // --- s1, the hook: the brick slides across, the warning goes on top, the customer holds it up to us ---
  const brick = makeBrick({ flavour: 'CLARET', inked: true });
  g.add(brick);
  const sheet = warnCard(0.26, 0.33);
  const sheetG = new THREE.Group();
  sheetG.add(sheet);
  g.add(sheetG);
  const SLIDE = [W.brick - 0.35, W.brick + 0.1];
  const brickPos = (t) => { const k = Math.min(1, Math.max(0, (t - SLIDE[0]) / (SLIDE[1] - SLIDE[0]))), e = k * k * (3 - 2 * k); return [B0[0] + (B1[0] - B0[0]) * e, B0[1], B0[2] + (B1[2] - B0[2]) * e]; };
  timed.push((t) => { const p = brickPos(t); brick.position.set(p[0], p[1], p[2]); brick.rotation.y = 0.55 * Math.min(1, Math.max(0, (t - SLIDE[0]) / 0.45)) - 0.1; });
  clerk.at(SLIDE[0] - 0.3).reach((t) => { const p = brickPos(t); return [p[0] - 0.02, p[1] + BH + 0.02, p[2]]; }, { hand: 'R', hold: SLIDE[1] - SLIDE[0] + 0.5, grip: false });
  // the sheet: on the pile; the clerk's left hand takes it and lays it on the brick; the customer takes it up
  const FLAT = [-Math.PI / 2, 0, 0];
  const T_TAKE = W.warning - 0.4, T_LAY = W.warning + 0.02, T_CUST = W.warning + 0.6, T_SHOW = W.recipe - 0.45;
  const onBrick = () => [B1[0] + 0.02, B1[1] + BH + 0.012, B1[2]];
  clerk.at(T_TAKE - 0.32).reach([STACK[0], STACK[1] + 0.05, STACK[2]], { hand: 'L', hold: 0.3 });
  clerk.at(T_TAKE + 0.02).reach(() => [B1[0] + 0.02, B1[1] + BH + 0.1, B1[2]], { hand: 'L', hold: T_LAY - T_TAKE + 0.15, in: 0.25 });
  cust.at(T_CUST - 0.35).reach(() => [B1[0] + 0.05, B1[1] + BH + 0.03, B1[2]], { hand: 'R', hold: 0.4 });
  cust.at(T_CUST + 0.05).carry({ hand: 'R', carry: [0.15, 0.08, 0.72] });
  cust.at(T_CUST + 0.1).lookAt(sheetG, { dur: T_SHOW - T_CUST });
  cust.at(T_SHOW).lookAt([2.4, 1.55, 3.0]).face('smug');
  clerk.at(0).lookAt(() => brickPos(0.5).map((v, i) => (i === 1 ? v + 0.1 : v)), { dur: T_TAKE });
  clerk.at(T_LAY + 0.2).lookAt(cust, { dur: CUT.s2 - T_LAY });
  // --- s10, the last line: the clerk taps the warning and winks at us; the customer laughs ---
  const T_TAP = W.warning4 + 0.05;
  clerk.at(CUT.s10).stand({ at: CLERK_AT, yaw: 0.2, blend: 0 });
  cust.at(CUT.s10).stand({ at: CUST_AT, yaw: -0.55, blend: 0 });
  clerk.at(T_TAP - 0.3).tap(() => [B1[0] + 0.02, B1[1] + BH + 0.02, B1[2] + 0.02], [T_TAP, T_TAP + 0.32], { hand: 'R' });
  clerk.at(W.sales - 0.3).lookAt([1.6, 1.55, 2.4]).face('smug');
  cust.at(CUT.s10).lookAt(() => onBrick(), { dur: W.sales - CUT.s10 - 0.2 });
  cust.at(W.sales - 0.15).laugh(1.4);
  const sheetTr = track(sheetG, [
    { t: -10, at: [STACK[0], STACK[1] + 0.045, STACK[2]], rot: [-Math.PI / 2, 0.1, 0] },
    { t: T_TAKE, hand: clerk, side: 'L', off: [0, -0.02, 0.04], rot: [-1.1, 0.4, 0], blend: 0.15 },
    { t: T_LAY, at: onBrick, rot: [-Math.PI / 2, 0.45, 0], blend: 0.2 },
    { t: T_CUST, hand: cust, side: 'R', off: [0, 0.02, 0.06], rot: [-0.9, 0.2, 0], blend: 0.2 },
    { t: T_SHOW, hand: cust, side: 'R', off: [-0.02, 0.12, 0.04], rot: [-0.05, 0.55, 0], blend: 0.35 },
    { t: CUT.s2, at: [STACK[0], STACK[1] + 0.045, STACK[2]], rot: [-Math.PI / 2, 0.1, 0], blend: 0 },
    { t: CUT.s10 - 0.001, at: onBrick, rot: [-Math.PI / 2, 0.45, 0], blend: 0 },
  ]);
  cust.at(T_SHOW).carry({ hand: 'R', carry: [0.55, 0.02, 0.62] });

  // --- s6, the raid: hands up behind the counter, an agent points, another takes a crate to the door ---
  for (const [r, p] of [[mgr, LINE[0]], [clerk, LINE[1]], [sales2, LINE[2]]]) {
    r.at(CUT.s6).stand({ at: p, yaw: 0, blend: 0 });
    r.at(CUT.s6).handsUp(CUT.s7 - CUT.s6 + 0.5, { face: 'worried' });
  }
  mgr.at(W.manager - 0.1).lookAt(ag1, { dur: 1.2 });
  sales2.at(W.arrested).lookAt(mgr, { dur: 1.0 });
  ag1.at(CUT.s6).stand({ at: [1.65, 0, -1.45], yaw: -1.05, blend: 0 });
  ag1.at(W.arrested - 0.25).point([-0.4, 1.3, -1.95], { hand: 'R', hold: 1.0 }).lookAt(mgr, { dur: 1.3 });
  ag1.at(W.salesmen - 0.15).point([0.4, 1.3, -1.95], { hand: 'R', hold: 1.2 });
  const CR = crates[2]; // the top of the first stack
  const crPos = CR.position.clone();
  ag2.at(CUT.s6).stand({ at: [-1.45, 0, -1.05], yaw: -2.5, blend: 0 });
  const T_LIFT = W.thousands + 0.15;
  ag2.at(T_LIFT - 0.4).reach([crPos.x + 0.25, crPos.y + 0.3, crPos.z], { hand: 'R', hold: 0.45 }).lookAt([crPos.x, crPos.y, crPos.z], { dur: 0.8 });
  ag2.at(T_LIFT - 0.4).reach([crPos.x + 0.25, crPos.y + 0.25, crPos.z - 0.2], { hand: 'L', hold: 0.45 });
  ag2.at(T_LIFT).carry({ hand: 'R', carry: [0.3, -0.12, 0.62] });
  ag2.at(T_LIFT).carry({ hand: 'L', carry: [0.3, -0.12, 0.62] });
  ag2.at(T_LIFT + 0.3).walkTo([-2.6, 0, 1.0], { speed: 1.25 });
  const crateTr = track(CR, [
    { t: -10, at: [crPos.x, crPos.y, crPos.z], rot: [0, CR.rotation.y, 0] },
    { t: T_LIFT, hand: ag2, side: 'R', off: [0.12, -0.3, 0.1], rot: [0, 0, 0], blend: 0.25 },
    { t: CUT.s7, at: [crPos.x, crPos.y, crPos.z], rot: [0, CR.rotation.y, 0], blend: 0 },
  ]);

  // ---- time ----
  const visit = (t) => (t < CUT.s2 ? 1 : between(t, CUT.s6, CUT.s7) ? 6 : t >= CUT.s10 ? 10 : 0);
  function update(t) {
    const v = visit(t);
    const show = { clerk: v === 1 || v === 6 || v === 10, cust: v === 1 || v === 10, sales2: v === 6, mgr: v === 6, ag1: v === 6, ag2: v === 6 };
    for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
    for (const f of timed) f(t);
    cast.update(t);
    sheetTr(t);
    crateTr(t);
    clock.userData.hands.s.rotation.z = -((t % 60) / 60) * Math.PI * 2;
  }

  // ---- the flights (positions in this place's space) ----
  const shots = [
    { name: 'office: a brick slid across with a warning that reads like a recipe', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SHOP_MOOD, shadow: 9, hazeD: 0.012,
      T: [CUT.s1, W.brick + 0.1, W.warning + 0.25, W.recipe - 0.2, CUT.s2],
      pos: [[0.28, 1.15, 0.95], [0.3, 1.3, 2.0], [0.35, 1.45, 3.3], [0.4, 1.55, 4.6], [0.42, 1.57, 4.9]],
      look: [[0.2, 1.1, -1.2], [0.3, 1.1, -1.1], [0.45, 1.1, -1.0], [0.6, 1.08, -0.9], [0.6, 1.08, -0.9]],
      fov: [34, 34, 34, 34, 34], focusOn: [0.5, 1.05, -1.0], K: [70, 65, 60, 55, 55], band: 0.05 },
    { name: 'office: the manager and two salesmen arrested; the crates go', from: CUT.s6, to: CUT.s7, in: 'whip', dir: 1, mood: SHOP_MOOD, shadow: 10, hazeD: 0.012,
      T: [CUT.s6, W.manager, W.salesmen + 0.1, W.thousands + 0.5, CUT.s7],
      pos: [[1.6, 1.6, 4.3], [0.7, 1.6, 4.7], [0.3, 1.6, 4.8], [-1.0, 1.6, 4.9], [-1.3, 1.6, 4.9]],
      look: [[1.0, 1.25, -1.6], [0.15, 1.25, -1.9], [0.15, 1.25, -1.9], [-2.0, 1.0, -0.6], [-2.2, 1.0, -0.3]],
      fov: [36, 36, 36, 37, 37], focus: [6.0, 6.6, 6.7, 5.7, 5.3], K: [50, 50, 50, 55, 55], band: 0.05 },
    { name: 'office: the warning was the sales pitch', from: CUT.s10, to: CUT.end, in: 'flash', mood: SHOP_MOOD, shadow: 9, hazeD: 0.012,
      T: [CUT.s10, W.sales, CUT.end],
      pos: [[0.55, 1.6, 5.6], [0.5, 1.55, 5.0], [0.48, 1.52, 4.8]],
      look: [[0.6, 1.1, -0.95], [0.6, 1.08, -0.95], [0.6, 1.07, -0.95]],
      fov: [36, 34, 33], focusOn: [0.6, 1.2, -0.8], K: 55, band: 0.05 },
  ];
  const labels = [
    ['WARNING', { at: () => { const p = sheetG.position; return [p.x, p.y + 0.22, p.z]; }, from: W.warning, to: W.recipe - 0.1, icon: 'x', rim: '#ff6b5a', size: 0.05 }],
    ['A RECIPE?', { at: [1.0, 2.05, -0.4], from: W.recipe, to: CUT.s2 - 0.03, rim: '#f6c35a', size: 0.055 }],
    ['3 ARRESTED', { at: [0.25, 2.45, -1.95], from: W.arrested, to: W.thousands - 0.1, rim: '#ff6b5a', icon: 'x', size: 0.055 }],
    ['THOUSANDS SEIZED', { at: [-2.4, 1.6, -1.6], from: W.thousands, to: CUT.s7 - 0.03, rim: '#ff6b5a', icon: 'x', size: 0.05 }],
    ['THE SALES PITCH', { at: [0.6, 1.75, -0.75], from: W.sales - 0.05, to: CUT.end, rim: '#f6c35a', icon: 'tick', size: 0.058 }],
  ];
  return { g, cast, shots, labels, update };
}
