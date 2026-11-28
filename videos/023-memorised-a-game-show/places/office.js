// 023 place: a TV network OFFICE (our own set, no network logo). Two visits, one flight each:
//   A  CUT.s3   1983: the show's creator asks for more light patterns (his chart has twelve); the pattern box on the
//               desk lights only five; he warns someone could memorise that; the network man laughs it off
//   B  CUT.s9   weeks after the taping: two lawyers search the rulebook for a broken rule, and shrug
// Local space: floor y = 0, back wall (window) at z = -2.6, side walls at x = -3.2 and +3.2; the camera side is +z.
// The network man sits behind the desk facing +z; the creator stands at the left by his easel.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, glass, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, rng } from '@kit/toy/parts.js';
import { MOOD, dir, sunAt } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { monitor, boardScreenTex, textScreenTex, FONT, cellOf } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;

export const OFFICE = {
  ...MOOD.ROOM, sunDir: dir(-28, 38), sun: '#ffe2bc', sunI: 2.6,
  top: '#8a6a58', hor: '#ead2ae', gnd: '#4d3a2e', glow: 0.8, disc: 0, envI: 0.95,
  haze: '#c9a57c', hazeD: 0.008, charTint: '#fff2de', charShadow: [0.7, 0.66, 0.7], bloom: 0.6, exposure: 1.04, sat: 1.1,
};
const X0 = -3.2, X1 = 3.2, ZB = -2.6, H = 3.3, WT = 0.24;
const DESK = { x: 0.5, z: -0.85, w: 1.9, d: 1.0, h: 0.85 };
const SEAT = [0.5, 0, -1.62];
const BOX = [0.82, DESK.h, -1.05]; // the pattern box on the desk
const BOOK = [0.35, DESK.h, -1.02]; // the open rulebook (visit B)
const CREATOR_AT = [-1.55, 0, 0.35], CREATOR_YAW = 0.62;
const EASEL = [-2.25, 0, -0.75];

const CREATOR = { costume: { kind: 'suit', jacket: '#6a5a4a', tie: '#c44140', shirt: '#f4efe2' }, hair: 'side', hairColor: '#a8a4a0', glasses: true };
const EXEC = { costume: { kind: 'suit', jacket: '#1f2a44', tie: '#e0b040', shirt: '#f4efe2' }, hair: 'side', hairColor: '#2b2420' };
const SUIT2 = { costume: { kind: 'suit', jacket: '#56606e', tie: '#2f6fb0' }, hair: 'short', hairColor: '#5b3a26', glasses: true };
const LAW1 = { costume: { kind: 'suit', jacket: '#3a3a46', tie: '#a3322e' }, hair: 'bald', glasses: true, moustache: true };
const LAW2 = { costume: { kind: 'suit', jacket: '#5a4a3c', tie: '#2f8a4c' }, hair: 'bun', hairColor: '#7a4a2a', glasses: true };

// the creator's chart: twelve little boards, numbered (he asked for twelve patterns)
function chartTex() {
  return canvasTex(768, 1024, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1b2a6b'; c.textAlign = 'center'; c.font = FONT(64); c.fillText('LIGHT PATTERNS', w / 2, 92);
    c.fillStyle = '#c8262c'; c.font = FONT(44); c.fillText('WE NEED 12', w / 2, 150);
    for (let i = 0; i < 12; i++) {
      const cx = 130 + (i % 3) * 254, cy = 250 + Math.floor(i / 3) * 196, p = 22, r = rng(i + 4);
      c.fillStyle = '#1b2a6b'; c.fillRect(cx - 2 * p - 8, cy - 3 * p - 8, 4 * p + 16, 6 * p + 16);
      const path = [];
      for (let n = 1; n <= 16; n++) { const [col, row] = cellOf(n); c.fillStyle = '#5a7ad0'; c.fillRect(cx - 2 * p + col * p + 2, cy - 3 * p + row * p + 2, p - 4, p - 4); }
      for (let k = 0; k < 6; k++) { const n = 1 + Math.floor(r() * 16), [col, row] = cellOf(n); path.push([cx - 2 * p + col * p + p / 2, cy - 3 * p + row * p + p / 2]); }
      c.strokeStyle = ['#f0b83a', '#e8202a', '#2fb070'][i % 3]; c.lineWidth = 5; c.beginPath(); path.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
      c.fillStyle = '#2a2430'; c.font = FONT(30); c.fillText(String(i + 1), cx + 2 * p + 26, cy - 3 * p + 14);
    }
  });
}
// the pattern box: a beige 1980s control unit with twelve numbered lamps; only 1 to 5 light
function patternBox() {
  const g = new THREE.Group();
  g.add(M(rbox(0.62, 0.22, 0.34, 0.03), paint('#d9ceb6', { roughness: 0.35 }), { at: [0, 0.11, 0] }));
  g.add(M(rbox(0.6, 0.12, 0.02, 0.01), matte('#2a2a32', 0.5), { at: [0, 0.12, 0.171] }));
  const lab = canvasTex(256, 40, (c, w, h) => { c.fillStyle = '#d9ceb6'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2430'; c.font = FONT(24); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LIGHT PATTERNS', w / 2, h / 2 + 1); });
  g.add(M(new THREE.PlaneGeometry(0.4, 0.05), mapped(lab, 0.6), { at: [0, 0.2, 0.172], cast: false }));
  const lamps = [], OFF = matte('#3a2a2a', 0.4), ON = glow('#5aff8a', 3.6);
  for (let i = 0; i < 12; i++) {
    const x = -0.25 + (i % 6) * 0.1, y = 0.15 - Math.floor(i / 6) * 0.06;
    const l = M(new THREE.SphereGeometry(0.018, 12, 8), OFF, { at: [x, y, 0.18], cast: false });
    g.add(l, M(new THREE.TorusGeometry(0.022, 0.005, 6, 16), steel(0.25), { at: [x, y, 0.181] }));
    lamps.push(l);
  }
  for (const x of [-0.24, 0.24]) g.add(M(cyl(0.025, 0.03, 16), steel(0.22), { at: [x, 0.04, 0.18], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(pipe([[0.31, 0.06, -0.1], [0.5, 0.0, -0.2], [0.7, 0.0, -0.25]], 0.008, 6, 12), matte('#1c1b22')));
  return { g, update(t) { lamps.forEach((l, i) => { l.material = i < 5 && t >= W.five - 0.15 + i * 0.07 ? ON : OFF; }); } };
}
// the rulebook: a fat open binder with a page that turns
function rulebook() {
  const g = new THREE.Group();
  const cover = paint('#7a2a2a', { roughness: 0.4 });
  for (const s of [-1, 1]) g.add(M(rbox(0.32, 0.02, 0.42, 0.008), cover, { at: [s * 0.165, 0.01, 0], rot: [0, 0, s * -0.06] }));
  const pageTex = (seed) => canvasTex(256, 340, (c, w, h) => { c.fillStyle = '#f6f1e2'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2430'; c.font = FONT(30); c.fillText(seed === 1 ? 'RULES' : 'SECTION ' + seed, 24, 46); const r = rng(seed); c.fillStyle = 'rgba(42,36,48,0.55)'; for (let y = 80; y < h - 20; y += 18) c.fillRect(24, y, 120 + r() * 90, 7); });
  for (const s of [-1, 1]) g.add(M(rbox(0.29, 0.05, 0.39, 0.01), matte('#efe8d6', 0.9), { at: [s * 0.16, 0.045, 0], rot: [0, 0, s * -0.06] }), M(new THREE.PlaneGeometry(0.27, 0.36), mapped(pageTex(s > 0 ? 1 : 7), 0.85), { rot: [-Math.PI / 2, s * 0.06, 0], at: [s * 0.16, 0.071 + 0.0, 0], cast: false }));
  const pivot = new THREE.Group();
  pivot.position.set(0, 0.072, 0);
  g.add(pivot);
  const page = M(new THREE.PlaneGeometry(0.27, 0.36), new THREE.MeshStandardMaterial({ map: pageTex(12), roughness: 0.85, side: THREE.DoubleSide }), { rot: [-Math.PI / 2, 0, 0], at: [0.15, 0, 0], cast: false });
  pivot.add(page);
  for (const z of [-0.12, 0, 0.12]) g.add(M(new THREE.TorusGeometry(0.03, 0.006, 6, 16, Math.PI), steel(0.2), { at: [0, 0.07, z], rot: [0, Math.PI / 2, 0] }));
  // tabs
  ['#e8202a', '#f0b83a', '#2fb070', '#3a8ad0'].forEach((col, i) => g.add(M(rbox(0.04, 0.004, 0.03, 0.002), matte(col, 0.6), { at: [0.33, 0.05 - i * 0.008, -0.15 + i * 0.07] })));
  return { g, flip(t, times) { let a = 0; for (const ft of times) { const k = (t - ft) / 0.4; if (k > 0) a = Math.PI * Math.min(1, k) * (k < 1 ? 1 : 0) + (k >= 1 ? 0 : 0); } pivot.rotation.z = a; } };
}
function lawBooks(seed = 1) {
  const g = new THREE.Group(), r = rng(seed), cols = ['#7a2a2a', '#1f3a5a', '#2f5a3a', '#5a3a1a', '#3a2a4a'];
  let y = 0;
  for (let i = 0; i < 5; i++) {
    const h = 0.05 + r() * 0.03, b = M(rbox(0.3 + r() * 0.06, h, 0.22 + r() * 0.04, 0.008), paint(cols[i % 5], { roughness: 0.5 }), { at: [0, y + h / 2, 0], rot: [0, (r() - 0.5) * 0.3, 0] });
    b.add(M(rbox(0.31, 0.008, 0.005, 0.002), brass(0.3), { at: [0, h * 0.25, 0.12] }));
    g.add(b);
    y += h;
  }
  return g;
}
function plant() {
  const g = G(M(lathe([[0.16, 0], [0.2, 0.32], [0.22, 0.36], [0.2, 0.38]], 24), paint('#c8562c', { roughness: 0.4 })));
  const leaf = new THREE.MeshStandardMaterial({ color: '#4f8a3a', roughness: 0.5, side: THREE.DoubleSide });
  const r = rng(9);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.283, l = 0.5 + r() * 0.5;
    g.add(M(new THREE.PlaneGeometry(0.12, l), leaf, { at: [Math.cos(a) * 0.12, 0.36 + l / 2, Math.sin(a) * 0.12], rot: [Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5] }));
  }
  return g;
}
function waterCooler() {
  return G(M(rbox(0.36, 0.95, 0.36, 0.03), paint('#efe6d6', { roughness: 0.35 }), { at: [0, 0.475, 0] }), M(cyl(0.16, 0.42, 24), glass('#9ad0ee', 0.55), { at: [0, 1.17, 0] }), M(cyl(0.05, 0.05, 12), glass('#9ad0ee', 0.6), { at: [0, 0.97, 0] }), M(rbox(0.08, 0.06, 0.04, 0.01), paint('#3a8ad0'), { at: [-0.06, 0.75, 0.19] }), M(rbox(0.08, 0.06, 0.04, 0.01), paint('#c8262c'), { at: [0.06, 0.75, 0.19] }));
}
function trophy() {
  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 0.04 : 0.09; i ? star.lineTo(Math.cos(a) * q, Math.sin(a) * q) : star.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  return G(M(rbox(0.14, 0.06, 0.14, 0.01), matte('#1c1b22', 0.4), { at: [0, 0.03, 0] }), M(cyl(0.015, 0.2, 10), brass(0.15), { at: [0, 0.16, 0] }), M(new THREE.ExtrudeGeometry(star, { depth: 0.02, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), brass(0.12), { at: [0, 0.34, -0.01] }));
}

export function buildOffice() {
  const g = new THREE.Group();
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  // floor: carpet; walls: beige grasscloth over walnut panelling
  const carpet = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7a5a3a'; c.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${90 + r() * 40},${60 + r() * 30},${36 + r() * 20},0.5)`; c.fillRect(r() * w, r() * h, 2, 2); } }, { repeat: [8, 8] });
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 12), mapped(carpet, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 3.4], cast: false }));
  const paper = mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9b48e'; c.fillRect(0, 0, w, h); const r = rng(6); for (let y = 0; y < h; y += 3) { c.fillStyle = `rgba(150,120,80,${0.08 + r() * 0.12})`; c.fillRect(0, y, w, 1); } }, { repeat: [5, 3] }), 0.9);
  const WIN = { x: 1.5, w: 1.6, sill: 0.95, top: 2.75 };
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0, wx0, 0, H, ZB - WT, ZB, paper), box(wx1, X1, 0, H, ZB - WT, ZB, paper), box(wx0, wx1, 0, WIN.sill, ZB - WT, ZB, paper), box(wx0, wx1, WIN.top, H, ZB - WT, ZB, paper));
  g.add(box(X0 - WT, X0, 0, H, ZB, 5, paper), box(X1, X1 + WT, 0, H, ZB, 5, paper));
  const panel = F.wood('#5a3420', 701, 0.4, 0.6);
  g.add(box(X0, X1, 0, 1.0, ZB, ZB + 0.05, panel), box(X0, X0 + 0.05, 0, 1.0, ZB, 5, panel), box(X1 - 0.05, X1, 0, 1.0, ZB, 5, panel));
  g.add(box(X0, X1, 0.98, 1.04, ZB, ZB + 0.08, F.wood('#3a2214', 702)));
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: WIN.top - 0.25, wall: WT, curtain: '#3a5a6a' });
  win.position.set(WIN.x, 0, ZB);
  g.add(win);
  const city = F.cityBackdrop({ seed: 11 });
  city.position.set(WIN.x, 0, ZB - WT);
  g.add(city);

  // desk and its things
  const desk = F.desk({ w: DESK.w, d: DESK.d, h: DESK.h, leather: '#3a2a4a' });
  desk.position.set(DESK.x, 0, DESK.z);
  g.add(desk);
  const onDesk = (o, x, z, ry = 0) => { o.position.set(x, DESK.h, z); o.rotation.y = ry; g.add(o); return o; };
  onDesk(F.bankersLamp(), 1.3, -1.2, -0.4);
  onDesk(F.telephone(), -0.3, -1.05, 0.4);
  onDesk(F.tray('IN', 2), -0.15, -0.55, 0.1);
  onDesk(F.paperStack({ w: 0.26, d: 0.34, h: 0.08, seed: 4 }), 1.2, -1.1, 0.2);
  onDesk(F.cup('#c8262c'), 1.0, -0.5, 0.6);
  const ash = G(M(lathe([[0.08, 0], [0.09, 0.02], [0.06, 0.03], [0, 0.03]], 18), glass('#b0d8e8', 0.6)));
  onDesk(ash, -0.35, -0.85);
  const plate = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#1c1b22'; c.fillRect(0, 0, w, h); c.fillStyle = '#f6c35a'; c.font = FONT(28); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PROGRAMMING', w / 2, h / 2 + 2); });
  onDesk(G(M(rbox(0.34, 0.08, 0.06, 0.01), brass(0.25), { at: [0, 0.04, 0] }), M(new THREE.PlaneGeometry(0.3, 0.06), mapped(plate, 0.5), { at: [0, 0.045, 0.031], cast: false })), 0.5, -0.4);
  const pbox = patternBox();
  pbox.g.position.set(...BOX);
  pbox.g.rotation.y = -0.15;
  g.add(pbox.g);
  const book = rulebook();
  book.g.position.set(...BOOK);
  book.g.rotation.y = 0.12;
  g.add(book.g);
  const books = [lawBooks(3), lawBooks(5)];
  books[0].position.set(1.2, DESK.h + 0.0, -0.75); books[1].position.set(-0.25, DESK.h, -1.2);
  g.add(...books);
  const chair = F.swivelChair({ seat: 0.55, pad: '#3a2a4a' });
  chair.position.set(SEAT[0], 0, SEAT[2] - 0.04);
  g.add(chair);
  const vchair = F.sideChair();
  vchair.position.set(-0.8, 0, 0.6); vchair.rotation.y = 0.8;
  g.add(vchair);

  // easel with the creator's chart
  const easel = F.easel({ w: 1.15, h: 1.5, bottom: 0.6 });
  easel.position.set(...EASEL);
  easel.rotation.y = 0.55;
  g.add(easel);
  const chart = F.card(chartTex(), 0.96, 1.28, { rough: 0.8 });
  chart.position.set(0, 0.6 + 0.66, 0.03);
  chart.rotation.x = -0.12;
  easel.add(chart);

  // the room: credenza with three TVs, bookcase, filing cabinets, plant, water cooler, clock, pictures, coat stand, rug
  const cred = G(M(rbox(1.7, 0.7, 0.5, 0.02), F.wood('#5a3420', 703), { at: [0, 0.35, 0] }));
  for (let i = 0; i < 3; i++) { const m = monitor(0.42, i === 1 ? boardScreenTex(8) : textScreenTex(i ? ['CH 2'] : ['TEST'], { fg: i ? '#7fd8ff' : '#ffd25a' })); m.g.position.set(-0.55 + i * 0.55, 0.7, 0.05); cred.add(m.g); }
  at(cred, -1.9, 0, ZB + 0.3, 0);
  g.add(cred);
  const bc = F.bookcase({ w: 1.3, h: 2.3, d: 0.36, shelves: 5, seed: 7 });
  bc.position.set(X1 - 0.2, 0, -0.9); bc.rotation.y = -Math.PI / 2;
  g.add(bc);
  for (const [i, z] of [[1, 0.6], [2, 1.2]]) { const fc = F.filingCabinet({ seed: i, color: '#8a8a7a' }); fc.position.set(X1 - 0.33, 0, z); fc.rotation.y = -Math.PI / 2; g.add(fc); }
  g.add(at(plant(), X0 + 0.4, 0, 0.9), at(waterCooler(), 2.7, 0, ZB + 0.35));
  const tr = trophy();
  tr.position.set(X1 - 0.33, 1.4, 0.6);
  g.add(tr);
  const clock = F.wallClock(0.22);
  clock.position.set(-0.4, 2.45, ZB);
  g.add(clock);
  const pics = [[(c, w, h) => { c.fillStyle = '#2a2f6a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f6c35a'; c.beginPath(); c.arc(w / 2, h / 2, h * 0.3, 0, 6.283); c.fill(); }, -1.9, 2.15, 0.6, 0.45], [(c, w, h) => { c.fillStyle = '#8fb0c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a7a4a'; c.fillRect(0, h * 0.6, w, h * 0.4); }, 0.45, 2.1, 0.7, 0.5]];
  for (const [draw, x, y, w, h] of pics) { const p = F.framed(w, h, draw, { gilt: x > 0 }); p.position.set(x, y, ZB); g.add(p); }
  const side = F.framed(0.8, 0.6, (c, w, h) => { c.fillStyle = '#1b1220'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4efe2'; c.font = FONT(h * 0.2); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FALL 1983', w / 2, h * 0.4); c.fillStyle = '#f6c35a'; c.font = FONT(h * 0.12); c.fillText('NEW DAYTIME LINEUP', w / 2, h * 0.65); });
  side.position.set(X0, 2.0, -0.6); side.rotation.y = Math.PI / 2;
  g.add(side);
  const stand = F.coatStand({ coat: '#3a3a46', scarf: '#c8262c', hat: '#2a2228' });
  stand.position.set(X0 + 0.4, 0, -1.9);
  g.add(stand);
  g.add(at(F.rug(3.2, 2.2, { seed: 8, field: '#2f3a6a', border: '#7a3530' }), 0.2, 0, 0.1, 0));
  g.add(at(F.wasteBasket({ seed: 3 }), 1.65, 0, -1.4, 0));
  const L1 = new THREE.PointLight('#ffe2a8', 2.6, 5, 2); L1.position.set(1.3, 1.35, -1.0);
  g.add(L1);
  const L2 = new THREE.PointLight('#ffd8a8', 1.2, 4, 2); L2.position.set(-1.9, 2.0, -1.6); // every place has two point lights, so the shaders are shared
  g.add(L2);

  // ---- people ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const exec = add('exec', EXEC, { at: SEAT, yaw: 0, face: 'smug' });
  exec.at(-10).sit({ seat: 0.55 });
  const creator = add('creator', CREATOR, { at: CREATOR_AT, yaw: CREATOR_YAW, face: 'calm' });
  const suit2 = add('suit2', SUIT2, { at: [2.15, 0, -1.7], yaw: -0.45, face: 'smug' });
  const law1 = add('law1', LAW1, { at: SEAT, yaw: 0, face: 'think' });
  law1.at(-10).sit({ seat: 0.55 });
  const law2 = add('law2', LAW2, { at: [-0.4, 0, -1.3], yaw: 0.35, face: 'think' });
  const CHART = [EASEL[0] + 0.25, 1.4, EASEL[1] + 0.35];
  const BOXP = [BOX[0], BOX[1] + 0.2, BOX[2] + 0.15];
  // A: he asks for more; five lamps; he warns them; the network man laughs
  creator.at(CUT.s3 - 1).lookAt([0.6, 1.6, 4.5], { dur: W.patterns - CUT.s3 + 1 });
  creator.at(W.creator - 0.2).point(CHART, { hand: 'L', hold: 1.6 }).lookAt([0.6, 1.6, 4.5], { dur: 1.4 }).says(1.4);
  creator.at(W.patterns).lookAt(exec, { dur: 1.2 });
  creator.at(W.five - 0.1).lookAt(BOXP, { dur: 0.6 }).face('worried');
  creator.at(W.warned - 0.15).point(BOXP, { hand: 'R', hold: 1.7 }).lookAt([0.4, 1.6, 4.5], { dur: 1.6 }).says(1.6).face('worried');
  creator.at(W.scoffed).lookAt(exec, { dur: 9 }).face('stern');
  creator.at(W.care - 0.1).shakeHead(2);
  exec.at(CUT.s3 - 1).lookAt(creator);
  exec.at(W.gave - 0.2).tap([BOX[0], BOX[1] + 0.2, BOX[2] - 0.12], [W.five - 0.15], { hand: 'L', after: 0.4 }) // (the near side of the box: the far side was beyond his reach).lookAt(BOXP, { dur: 0.9 });
  exec.at(W.five + 0.5).lookAt(creator, { dur: 2.0 });
  exec.at(W.scoffed - 0.15).laugh(1.0);
  exec.at(W.weShould - 0.05).lookAt([0.9, 1.4, 4.2], { dur: 3.2 }).says(3.0).face('smug');
  exec.at(W.lucky - 0.1).shrug(1.2);
  suit2.at(-10).handsOnHips().lookAt(creator);
  suit2.at(W.scoffed).laugh(0.9);
  suit2.at(W.viewers).nod(2);
  // B: the lawyers turn the pages, find nothing, shrug
  const FLIP = [W.hunted, W.hunted + 0.55, W.rule - 0.1];
  law1.at(CUT.s9 - 1).lookAt([BOOK[0], BOOK[1] + 0.05, BOOK[2]]);
  law1.at(CUT.s9).tap([BOOK[0] + 0.15, BOOK[1] + 0.09, BOOK[2]], FLIP, { hand: 'L', after: 0.3 });
  law1.at(W.wasnt - 0.15).lookAt([0.8, 1.4, 4.2], { dur: 2 }).shrug(1.1, { face: 'deadpan' });
  law2.at(CUT.s9 - 1).lookAt([BOOK[0] - 0.1, BOOK[1], BOOK[2]]);
  law2.at(CUT.s9 + 0.1).point([BOOK[0] - 0.15, BOOK[1] + 0.08, BOOK[2] + 0.05], { hand: 'R', hold: 1.6 });
  law2.at(W.wasnt - 0.05).lookAt([0.4, 1.6, 4.2], { dur: 2 }).shrug(1.1, { face: 'deadpan' });

  const stars = glint([{ at: [X1 - 0.33, 1.74, 0.62], size: 0.25, t0: CUT.s3 + 1.0 }, { at: [BOXP[0] - 0.2, BOXP[1] - 0.03, BOXP[2] + 0.06], size: 0.3, t0: W.five + 0.25 }]);
  g.add(stars.g);

  const SUN = sunAt(OFFICE, -28, 38);
  const shots = [
    { name: 'office: twelve asked, five given, the warning, the laugh', from: CUT.s3, to: CUT.s4, in: 'whip', dir: -1, mood: SUN, shadow: 6, hazeD: 0.008,
      T: [CUT.s3, W.patterns, W.five + 0.1, W.warned + 0.3, W.memorise + 0.1, W.network + 0.1, W.lucky, CUT.s4],
      pos: [[-0.2, 1.75, 4.3], [-0.5, 1.7, 3.9], [1.0, 1.85, 2.2], [-0.2, 1.7, 3.6], [-0.3, 1.7, 3.5], [1.4, 1.75, 3.6], [1.1, 1.65, 3.2], [1.0, 1.6, 3.0]],
      look: [[-1.75, 1.25, -0.3], [-1.8, 1.25, -0.3], [BOX[0] - 0.15, 1.1, BOX[2] - 0.2], [-1.45, 1.3, 0.15], [-1.4, 1.3, 0.1], [0.5, 1.1, -1.4], [0.5, 1.15, -1.5], [0.5, 1.15, -1.55]],
      fov: [34, 32, 34, 32, 30, 32, 30, 30], focus: [4.9, 4.4, 2.6, 4.0, 3.8, 5.0, 4.8, 4.6], K: 50, band: 0.06 },
    { name: 'office: the lawyers find no broken rule', from: CUT.s9, to: CUT.s10, in: 'whip', dir: 1, mood: SUN, shadow: 6, hazeD: 0.008,
      T: [CUT.s9, W.rule, CUT.s10],
      pos: [[1.3, 2.1, 3.8], [0.9, 1.85, 3.3], [0.75, 1.75, 3.1]],
      look: [[0.0, 1.0, -1.1], [-0.05, 1.1, -1.15], [-0.05, 1.15, -1.2]],
      fov: [32, 31, 30], focus: [5.1, 4.4, 4.2], K: 50, band: 0.06 },
  ];
  const labels = [
    ['ONLY 5 PATTERNS', { at: [BOX[0] - 0.25, BOX[1] + 0.42, BOX[2] + 0.25], from: W.five - 0.05, to: W.warned + 0.2, size: 0.055 }],
    ['NO RULE BROKEN', { at: [0.3, 1.95, -1.1], from: W.wasnt - 0.05, to: CUT.s10 - 0.05, icon: 'tick', size: 0.058 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const B = t >= CUT.s9 - 0.5;
      const show = { exec: !B, creator: !B, suit2: !B, law1: B, law2: B };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      pbox.g.visible = !B; book.g.visible = B; books[0].visible = books[1].visible = B;
      pbox.update(t);
      book.flip(t, FLIP);
      stars.update(t);
      cast.update(t);
    },
    events: () => cast.events(),
  };
}
