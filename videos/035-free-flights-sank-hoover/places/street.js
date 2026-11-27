// 035 place: the HIGH STREET, three visits:
//   SHOP FRONT  x = 0    flight 4 (CUT.s4)  a shopper reads the deal poster on the pavement, works it out, says his
//                                           line; the Hoover rep comes out of the door and cheers: a sale
//   TERRACE     x = 26   flight 6 (CUT.s6)  boxed vacuums FOR SALE on the garden walls, a neighbour reads the
//                                           classified ads, the shopper posts his claim form
//   SHOP FRONT  x = 0    flight 9 (CUT.s9)  the poster turns round: the vacuum was the free gift
// Local space: shop fronts and garden walls face +z along z = 0; the pavement runs z = 0 to 3, the road beyond.
// Cameras stand on the road side and look toward -z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, concreteTex, signTex, tufts, pebbles, forestHill } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeCast, makeStickman } from '@kit/actor';
import { vacuumBox, uprightVacuum, ticketPair, posterStand, envelope, fit, follow, RED, NAVY, GOLDY, TAU } from '../props.js';
import { priceTag } from './shop.js';
import timing from '../timing.json';

const { W, CUT } = timing;

const SUN = sunAt(MOOD.GOLDEN, 25, 30);
const TX = 26; // the terrace
const P_AT = [0.9, 0, 1.0]; // the poster on the pavement

function brickTex(base = '#a8553e', seed = 1) {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#d8cbb4'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < w; x += 32) {
      const col = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.1, (r() - 0.5) * 0.08);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 1, y + 1, 30, 14);
    }
  }, { repeat: [1, 1] });
}
function slateTex() {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(5);
    c.fillStyle = '#3d4250'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 20) for (let x = (y / 20) % 2 ? -16 : 0; x < w; x += 32) { c.fillStyle = `rgba(${70 + r() * 30},${76 + r() * 30},${92 + r() * 30},0.9)`; c.fillRect(x + 1, y + 1, 30, 18); }
  });
}
function sash(w = 1.0, h = 1.4, frame = '#f4f1ea') {
  const g = new THREE.Group(), fm = paint(frame, { roughness: 0.35 });
  g.add(M(new THREE.PlaneGeometry(w, h), glass('#6f8aa0', 0.85), { cast: false }));
  g.add(M(rbox(w + 0.12, 0.08, 0.1, 0.02), fm, { at: [0, h / 2 + 0.04, 0.02] }), M(rbox(w + 0.2, 0.08, 0.18, 0.02), matte('#e9e4d8', 0.6), { at: [0, -h / 2 - 0.04, 0.06] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.08, h, 0.1, 0.02), fm, { at: [s * w / 2, 0, 0.02] }));
  g.add(M(rbox(w, 0.06, 0.08, 0.02), fm, { at: [0, 0, 0.03] }), M(rbox(0.04, h, 0.06, 0.01), fm, { at: [0, 0, 0.03] }));
  return g;
}
// a terraced house, 4.4 m wide, its front wall at z = -4 (the garden in front, a low wall with a gate gap at z = 0)
function house(seed, door) {
  const g = new THREE.Group(), r = rng(seed);
  const brick = mapped(brickTex(['#a8553e', '#9a4a3a', '#b8634a'][seed % 3], seed), 0.9);
  brick.map.repeat.set(4.4 / 2, 6.2 / 2);
  g.add(M(rbox(4.4, 6.2, 0.4, 0.02), brick, { at: [0, 3.1, -4.2] }));
  const roof = M(new THREE.BoxGeometry(4.5, 0.12, 4.2), mapped(slateTex(), 0.6), { at: [0, 7.1, -5.6], rot: [0.6, 0, 0] });
  g.add(roof, M(rbox(0.8, 1.3, 0.6, 0.03), brick, { at: [1.6, 7.6, -5.8] }));
  for (const x of [1.45, 1.75]) g.add(M(cyl(0.1, 0.35, 12), paint('#b9603a'), { at: [x, 8.4, -5.8] }));
  // door with a fanlight and a step, a bay window, two upstairs windows, a gutter
  g.add(M(rbox(1.0, 2.1, 0.08, 0.03), paint(door), { at: [-1.2, 1.15, -3.98] }), M(rbox(1.0, 0.35, 0.05, 0.02), glass('#f2d7a0', 0.6), { at: [-1.2, 2.45, -3.98] }));
  g.add(M(new THREE.SphereGeometry(0.04, 10, 8), brass(0.2), { at: [-0.85, 1.1, -3.92] }), M(rbox(0.25, 0.05, 0.02, 0.01), brass(0.2), { at: [-1.2, 1.3, -3.93] }));
  g.add(M(rbox(1.3, 0.18, 0.5, 0.02), matte('#d8d2c4', 0.7), { at: [-1.2, 0.09, -3.75] }));
  const bay = G(M(rbox(2.0, 0.6, 0.8, 0.03), brick, { at: [0, 0.3, 0] }), at(sash(1.7, 1.5), 0, 1.4, 0.38), M(rbox(2.1, 0.12, 0.9, 0.03), matte('#e9e4d8', 0.6), { at: [0, 2.2, 0] }));
  g.add(at(bay, 0.95, 0, -3.6));
  g.add(at(sash(1.0, 1.3), -1.2, 4.3, -3.98), at(sash(1.0, 1.3), 0.95, 4.3, -3.98));
  g.add(M(rbox(4.4, 0.1, 0.16, 0.03), matte('#2a2a30', 0.5), { at: [0, 6.25, -3.95] }));
  // garden: a path, a lawn, a hedge, the low wall with two pillars by the gate gap
  g.add(M(new THREE.PlaneGeometry(1.0, 3.9), matte('#b9ad98', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [-1.2, 0.012, -2.0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(3.2, 3.9), mapped(canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#5f8a48'; c.fillRect(0, 0, w, h); }), 1), { rot: [-Math.PI / 2, 0, 0], at: [0.6, 0.01, -2.0], cast: false }));
  g.add(M(rbox(0.5, 0.8, 3.6, 0.2), matte('#3f6a34', 0.9), { at: [2.0, 0.4, -2.1] }));
  const wb = mapped(brickTex('#9a4a3a', seed + 7), 0.9);
  wb.map.repeat.set(3.2 / 2, 0.8 / 2);
  g.add(M(rbox(3.3, 0.8, 0.3, 0.02), wb, { at: [0.55, 0.4, 0] }), M(rbox(3.4, 0.08, 0.36, 0.02), matte('#d8d2c4', 0.7), { at: [0.55, 0.84, 0] }));
  for (const x of [-1.85, -0.6]) g.add(M(rbox(0.36, 1.0, 0.36, 0.02), wb, { at: [x, 0.5, 0] }), M(rbox(0.42, 0.08, 0.42, 0.02), matte('#d8d2c4', 0.7), { at: [x, 1.04, 0] }));
  g.add(M(rbox(0.36, 0.8, 0.3, 0.02), wb, { at: [-2.0, 0.4, 0] }));
  // a dustbin
  g.add(at(G(M(lathe([[0.001, 0], [0.26, 0], [0.29, 0.75], [0.001, 0.75]], 18), metalBin()), M(lathe([[0.001, 0.75], [0.31, 0.75], [0.2, 0.86], [0.001, 0.88]], 18), metalBin())), 1.6, 0, -0.6));
  return g;
}
const metalBin = () => new THREE.MeshStandardMaterial({ color: '#9aa0a6', roughness: 0.35, metalness: 0.8 });
function forSaleCard() {
  const t = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h); c.strokeStyle = RED; c.lineWidth = 10; c.strokeRect(6, 6, w - 12, h - 12); c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, 'FOR SALE', w / 2, 58, w - 30, 52, RED); fit(c, 'UNUSED', w / 2, 112, w - 30, 34, '#2a2430'); });
  return M(new THREE.PlaneGeometry(0.42, 0.26), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), { cast: false });
}
function newspaperTex() {
  return canvasTex(512, 360, (c, w, h) => {
    c.fillStyle = '#efe9dc'; c.fillRect(0, 0, w, h);
    c.textAlign = 'left'; c.textBaseline = 'middle';
    fit(c, 'CLASSIFIEDS', 20, 30, 300, 40, '#2a2430');
    c.fillStyle = '#2a2430'; c.fillRect(20, 54, w - 40, 4);
    const ads = ['VACUUM, BOXED, UNUSED', 'VACUUM, AS NEW, BOXED', 'VACUUM, NEVER OPENED', 'VACUUM, STILL BOXED'];
    for (let i = 0; i < 8; i++) {
      const x = 20 + (i % 2) * 245, y = 72 + Math.floor(i / 2) * 70;
      c.strokeStyle = i % 3 === 0 ? RED : 'rgba(42,36,48,0.4)'; c.lineWidth = i % 3 === 0 ? 5 : 2; c.strokeRect(x, y, 230, 62);
      fit(c, ads[i % 4], x + 10, y + 20, 210, 22, '#2a2430');
      c.fillStyle = 'rgba(42,36,48,0.45)'; c.fillRect(x + 10, y + 38, 150, 6); c.fillRect(x + 10, y + 50, 100, 6);
    }
  });
}
function pillarBox() {
  const g = new THREE.Group(), red = paint('#c8202a', { roughness: 0.22 });
  g.add(M(cyl(0.3, 1.3, 28), red, { at: [0, 0.65, 0] }), M(cyl(0.34, 0.1, 28), red, { at: [0, 0.05, 0] }));
  g.add(M(new THREE.SphereGeometry(0.32, 28, 12, 0, TAU, 0, Math.PI / 2), red, { at: [0, 1.38, 0] }), M(cyl(0.34, 0.08, 28), red, { at: [0, 1.36, 0] }));
  g.add(M(rbox(0.3, 0.05, 0.08, 0.02), matte('#1c1b20', 0.6), { at: [0, 1.12, 0.28] })); // slot
  g.add(M(rbox(0.28, 0.12, 0.03, 0.01), matte('#fbf6ea', 0.6), { at: [0, 0.9, 0.3] }));
  g.add(M(rbox(0.2, 0.3, 0.03, 0.02), red, { at: [0, 0.55, 0.3] }), M(cyl(0.025, 0.04, 10), brass(0.2), { at: [0.06, 0.55, 0.32], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
function phoneBox() {
  const g = new THREE.Group(), red = paint('#c8202a', { roughness: 0.25 });
  for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) g.add(M(rbox(0.12, 2.4, 0.12, 0.02), red, { at: [x, 1.2, z] }));
  for (const r of [0, 1, 2, 3]) {
    const p = G(M(new THREE.PlaneGeometry(0.8, 1.9), glass('#cfe4ee', 0.35), { at: [0, 1.25, 0], cast: false }));
    for (let i = 1; i < 8; i++) p.add(M(rbox(0.8, 0.03, 0.03, 0.01), red, { at: [0, 0.3 + i * 0.24, 0.01] }));
    for (const x of [-0.27, 0.27]) p.add(M(rbox(0.03, 1.9, 0.03, 0.01), red, { at: [x, 1.25, 0.01] }));
    const k = new THREE.Group(); k.add(p); p.position.z = 0.46; k.rotation.y = (r * Math.PI) / 2; g.add(k);
  }
  g.add(M(rbox(1.04, 0.3, 1.04, 0.04), red, { at: [0, 2.5, 0] }), M(new THREE.SphereGeometry(0.62, 20, 8, 0, TAU, 0, Math.PI / 3), red, { at: [0, 2.3, 0], scale: [1, 0.6, 1] }));
  g.add(M(rbox(0.8, 0.14, 1.06, 0.02), glow('#fff3d6', 1.0), { at: [0, 2.48, 0] }));
  return g;
}

export function buildStreet() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  // ---- ground: pavement slabs, kerb, road with double yellow lines, far side hidden ----
  const pav = mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#a9a39a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,55,60,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${80 + r() * 60},${76 + r() * 60},${80 + r() * 60},0.15)`; c.fillRect(r() * w, r() * h, 3, 3); } }, { repeat: [60, 3] }), 0.85);
  g.add(M(new THREE.PlaneGeometry(120, 3), pav, { rot: [-Math.PI / 2, 0, 0], at: [15, 0.12, 1.5], cast: false }));
  g.add(M(rbox(120, 0.14, 0.25, 0.03), matte('#8a857e', 0.8), { at: [15, 0.07, 3.0] }));
  g.add(M(new THREE.PlaneGeometry(120, 14), matte('#6f7a4a', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [15, 0.004, -7], cast: false })); // ground behind the walls
  const road = M(new THREE.PlaneGeometry(120, 40), mapped(concreteTex(9, 8), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [15, 0, 23], cast: false });
  road.material.color = new THREE.Color('#6a6670');
  road.material.map.repeat.set(15, 5);
  g.add(road);
  for (const z of [3.25, 3.4]) g.add(M(new THREE.PlaneGeometry(120, 0.08), matte('#e3b23a', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [15, 0.006, z], cast: false }));
  for (let i = 0; i < 20; i++) g.add(M(new THREE.PlaneGeometry(3, 0.15), matte('#e9e4d8', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-40 + i * 6, 0.006, 8.5], cast: false }));
  // the far side of the road: a hedge, a low wall, trees and the town behind
  g.add(M(rbox(120, 1.2, 1.0, 0.3), matte('#3f6a34', 0.9), { at: [15, 0.6, 15] }));
  g.add(at(F.cityBackdrop({ seed: 4 }), 15, 0, -20));

  // ================= SHOP FRONT =================
  const front = new THREE.Group();
  g.add(front);
  const brick = mapped(brickTex('#a8553e', 2), 0.9);
  brick.map.repeat.set(5, 4);
  front.add(M(rbox(10, 5.05, 0.4, 0.02), brick, { at: [0, 5.475, -0.4] }));
  for (const [x0, x1] of [[-5, -4.1], [0.9, 1.4], [2.95, 5]]) { const b = mapped(brickTex('#a8553e', 2), 0.9); b.map.repeat.set((x1 - x0) / 2, 1.5); front.add(M(rbox(x1 - x0, 2.95, 0.4, 0.02), b, { at: [(x0 + x1) / 2, 1.475, -0.4] })); }
  // shopfront: a fascia, glazing, a door, stall riser, an awning
  front.add(M(rbox(8.4, 0.9, 0.2, 0.04), paint(NAVY, { roughness: 0.3 }), { at: [-0.3, 3.4, -0.1] }));
  front.add(M(new THREE.PlaneGeometry(7.6, 0.6), mapped(signTex(['PARADE ELECTRICAL'], { w: 1400, h: 120, bg: NAVY, fg: '#fbf6ea', border: null }), 0.5), { at: [-0.3, 3.4, 0.01], cast: false }));
  front.add(M(rbox(5.0, 0.55, 0.25, 0.03), paint('#26365e'), { at: [-1.6, 0.275, -0.12] }));
  front.add(M(new THREE.PlaneGeometry(4.9, 2.3), glass('#cfe4ee', 0.12), { at: [-1.6, 1.75, -0.1], cast: false }));
  for (const x of [-4.1, -1.6, 0.9]) front.add(M(rbox(0.12, 2.9, 0.16, 0.02), paint('#26365e'), { at: [x, 1.45, -0.08] }));
  front.add(M(rbox(5.0, 0.1, 0.18, 0.02), paint('#26365e'), { at: [-1.6, 2.92, -0.08] }));
  // window display inside: plinths, upright machines with price tags, a stack of boxes, a SALE sticker
  front.add(M(rbox(4.8, 0.6, 1.4, 0.02), matte('#e9e4d8', 0.6), { at: [-1.6, 0.3, -1.1] }));
  front.add(M(new THREE.PlaneGeometry(5.2, 3.0), matte('#3a2e2a', 0.9), { at: [-1.6, 1.5, -2.2], cast: false }));
  const DISP = [[-3.3, '#3f6fb0', '£149'], [-1.6, RED, '£119.99'], [0.1, '#2f7d6a', '£179']];
  const tags = DISP.map(([x, c, p]) => {
    front.add(at(uprightVacuum({ body: c }), x, 0.6, -1.0, 0.25));
    const tag = priceTag(p, { w: 0.44, h: 0.26 });
    tag.position.set(x + 0.35, 1.0, -0.4);
    front.add(tag);
    return [x + 0.35, 1.0, -0.4];
  });
  front.add(at(vacuumBox({ seed: 1 }), -2.6, 0.6, -1.5, 0.2), at(vacuumBox({ seed: 2 }), -2.2, 0.6, -1.6, -0.1), at(vacuumBox({ seed: 3 }), -2.4, 1.32, -1.55, 0.05));
  const saleT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f2b83a'; c.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, rr = i % 2 ? 110 : 126; c.lineTo(128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr); } c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, 'SALE', 128, 132, 190, 80, RED); });
  front.add(M(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshStandardMaterial({ map: saleT, transparent: true }), { at: [-3.4, 2.4, -0.08], cast: false }));
  // the door, open, into a dim shop
  front.add(M(new THREE.PlaneGeometry(1.6, 2.6), matte('#2a2226', 0.95), { at: [2.2, 1.3, -1.2], cast: false }));
  front.add(M(rbox(1.0, 2.4, 0.06, 0.02), paint('#26365e'), { at: [1.85, 1.2, -0.75], rot: [0, -1.3, 0] }), M(rbox(0.12, 2.6, 0.2, 0.02), paint('#26365e'), { at: [2.95, 1.3, -0.1] }));
  front.add(M(new THREE.PlaneGeometry(1.4, 0.4), glow('#ffe6b0', 0.6), { at: [2.2, 2.5, -1.19], cast: false }));
  // awning, upstairs windows, a hanging basket
  const stripes = canvasTex(256, 64, (c, w, h) => { for (let x = 0; x < w; x += 32) { c.fillStyle = (x / 32) % 2 ? '#fbf6ea' : '#2f7d6a'; c.fillRect(x, 0, 32, h); } }, { repeat: [8, 1] });
  front.add(M(new THREE.PlaneGeometry(8.2, 1.3), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.7, side: THREE.DoubleSide }), { at: [-0.3, 3.0, 0.55], rot: [-1.0, 0, 0], cast: false }));
  for (const x of [-3.2, -0.3, 2.6]) front.add(at(sash(1.2, 1.5), x, 5.6, -0.18));
  front.add(at(G(M(new THREE.SphereGeometry(0.3, 12, 8, 0, TAU, Math.PI / 2, Math.PI / 2), matte('#3a2a22', 0.8)), ...[0, 1, 2, 3, 4, 5].map((i) => M(new THREE.SphereGeometry(0.1, 8, 6), matte(['#c8323a', '#f2b83a', '#e98ab0'][i % 3], 0.7), { at: [Math.cos(i) * 0.25, -0.05, Math.sin(i) * 0.25] }))), 3.6, 2.6, 0.2));
  // the poster on the pavement (the deal; it turns round for the last line)
  const poster = posterStand({ h: 1.5, tFlip: -10, tTurn: W.vacuum2 - 0.15, turnDur: 0.7 });
  g.add(at(poster.g, P_AT[0], 0.12, P_AT[2], 0.25));
  timed.push((t) => poster.update(t));
  // the newsagent next door: an A-board, a rack of papers
  const news = new THREE.Group();
  news.add(M(rbox(5.6, 8, 0.4, 0.02), mapped(brickTex('#b8634a', 4), 0.9), { at: [0, 4, -0.4] }));
  news.add(M(rbox(5.0, 0.8, 0.2, 0.03), paint('#c8323a'), { at: [0, 3.4, -0.1] }), M(new THREE.PlaneGeometry(4.6, 0.55), mapped(signTex(['NEWSAGENT'], { w: 1024, h: 120, bg: '#c8323a', fg: '#fbf6ea', border: null }), 0.5), { at: [0, 3.4, 0.01], cast: false }));
  news.add(M(new THREE.PlaneGeometry(4.2, 2.3), glass('#cfe4ee', 0.3), { at: [0, 1.75, -0.1], cast: false }), M(new THREE.PlaneGeometry(4.2, 2.3), mapped(F.typedTex({ seed: 4, lines: 22, w: 256, h: 160 }), 0.8), { at: [0, 1.75, -0.5], cast: false }));
  const aboard = G(M(rbox(0.7, 1.0, 0.04, 0.02), matte('#2a2a30', 0.6), { at: [0, 0.55, 0.12], rot: [-0.18, 0, 0] }), M(rbox(0.7, 1.0, 0.04, 0.02), matte('#2a2a30', 0.6), { at: [0, 0.55, -0.12], rot: [0.18, 0, 0] }));
  aboard.add(M(new THREE.PlaneGeometry(0.6, 0.85), mapped(signTex(['LOCAL NEWS', { t: 'CLASSIFIEDS', size: 0.5 }, { t: 'INSIDE', size: 0.4 }], { w: 256, h: 360, bg: '#fbf6ea', fg: '#2a2430', border: RED }), 0.6), { at: [0, 0.6, 0.15], rot: [-0.18, 0, 0], cast: false }));
  news.add(at(aboard, -1.2, 0.12, 1.2, 0.2));
  for (let i = 0; i < 3; i++) news.add(M(rbox(0.5, 0.05, 0.3, 0.01), mapped(newspaperTex(), 0.8), { at: [1.3, 0.8 + i * 0.25, 0.4], rot: [-0.5, 0, 0] }));
  news.add(M(rbox(0.6, 0.9, 0.4, 0.03), steel(0.4), { at: [1.3, 0.55, 0.3] }));
  g.add(at(news, 7.9, 0, 0));
  g.add(at(phoneBox(), 11.6, 0.12, 1.4, -0.3));
  // street furniture: lamp posts, a bus stop, a bin, a bench, bollards, parked cars
  const lamp = () => G(M(cyl(0.08, 5.2, 10), paint('#2f5a3a'), { at: [0, 2.6, 0] }), M(rbox(0.9, 0.08, 0.1, 0.02), paint('#2f5a3a'), { at: [0.4, 5.15, 0] }), M(rbox(0.4, 0.15, 0.25, 0.04), paint('#2f5a3a'), { at: [0.8, 5.05, 0] }), M(rbox(0.34, 0.05, 0.2, 0.02), glow('#fff2c8', 0.8), { at: [0.8, 4.96, 0] }));
  for (const x of [-7, 5, 18, 32, 46]) g.add(at(lamp(), x, 0.12, 2.75, Math.PI / 2));
  g.add(at(F.wasteBasket({ color: '#2f5a3a', seed: 4 }), -4.6, 0.12, 2.5), at(F.wasteBasket({ color: '#2f5a3a', seed: 6 }), 22.5, 0.12, 2.5));
  const stop = G(M(cyl(0.05, 2.8, 10), steel(), { at: [0, 1.4, 0] }), M(cyl(0.3, 0.05, 24), paint('#c8323a'), { at: [0, 2.7, 0.03], rot: [Math.PI / 2, 0, 0] }), M(new THREE.CircleGeometry(0.24, 24), mapped(signTex(['BUS'], { w: 128, h: 128, bg: '#fbf6ea', fg: '#c8323a', border: null }), 0.5), { at: [0, 2.7, 0.06], cast: false }));
  g.add(at(stop, -9.5, 0.12, 2.6));
  const bench = G(M(rbox(1.6, 0.06, 0.4, 0.02), F.wood(F.OAK, 3), { at: [0, 0.45, 0] }), M(rbox(1.6, 0.4, 0.05, 0.02), F.wood(F.OAK, 4), { at: [0, 0.72, -0.18] }));
  for (const x of [-0.7, 0.7]) bench.add(M(rbox(0.06, 0.45, 0.4, 0.01), iron(), { at: [x, 0.22, 0] }));
  g.add(at(bench, -6, 0.12, 0.6));
  for (const [x, c] of [[-14, '#3f6fb0'], [9.5, '#c44140'], [40, '#f2b83a'], [52, '#2f7d6a']]) g.add(at(makeCar({ color: c }), x, 0, 4.6, 0));

  // ================= TERRACE =================
  const terr = new THREE.Group();
  terr.position.x = TX;
  g.add(terr);
  const DOORS = ['#2f5a3a', '#c8323a', '#1f3566', '#f2b83a', '#5a3a6a', '#2f7d6a', '#c8323a'];
  for (let i = 0; i < 7; i++) terr.add(at(house(i + 1, DOORS[i]), -12 + i * 4.4, 0, 0));
  // boxed vacuums on the garden walls with FOR SALE cards; one per house but the shopper's, which he carries out
  const SALE = [[-12.4, 0.88, 0.0, 0.2], [-8.0, 0.88, 0.0, -0.15], [-3.6, 0.88, 0.0, 0.1], [1.9, 0.88, 0.0, -0.1], [5.2, 0.88, 0.0, -0.2], [9.6, 0.88, 0, 0.15]];
  SALE.forEach(([x, y, z, ry], i) => {
    const b = vacuumBox({ seed: i + 2 });
    const card = forSaleCard();
    card.position.set(0, 0.36, 0.152);
    b.add(card);
    terr.add(at(b, x, y, z, ry));
  });
  const pillar = pillarBox();
  terr.add(at(pillar, 2.6, 0.12, 1.6, -Math.PI / 2));
  // the neighbour on her doorstep with the paper
  const NEIGH = { costume: { kind: 'dress', color: '#3f5488', cardigan: '#c8323a' }, hair: 'bun', hairColor: '#8a8478', glasses: true };
  const neigh = cast.add('neigh', makeStickman(NEIGH), { at: [TX - 8.8, 0, -3.35], yaw: 0.3, face: 'think' });
  neigh.at(-1).sit({ seat: 0.22 });
  const paper = new THREE.Group();
  const pg = M(new THREE.PlaneGeometry(0.86, 0.6), new THREE.MeshStandardMaterial({ map: newspaperTex(), roughness: 0.8, side: THREE.DoubleSide }), { cast: false });
  paper.add(pg);
  ink(pg, 0.006);
  terr.add(paper);
  timed.push((t) => {
    const r = neigh.rootAt(t);
    paper.position.set(r.x - TX + Math.sin(r.yaw) * 0.4, 0.5 + 0.01 * Math.sin(t * 1.7), r.z + Math.cos(r.yaw) * 0.4);
    paper.rotation.set(-0.12, r.yaw, 0);
  });
  neigh.at(-1).carry({ hand: 'L', carry: [0.95, -0.12, 0.62] }).carry({ hand: 'R', carry: [0.95, -0.12, 0.62] });
  neigh.at(W.ads - 0.2).lookAt([TX - 7, 1.4, 6.5], { dur: 1.6 }).face('smug');
  neigh.at(W.touched - 0.3).nod(2);

  // ---- the shopper: in front of the shop (flight 4), at his gate (flight 6), by the poster again (flight 9) ----
  const SHOP = { costume: { kind: 'plain', color: '#3f8a5a' }, hair: 'side', hairColor: '#5b3a26' };
  const sh = cast.add('shopper', makeStickman(SHOP), { at: [-6.5, 0.12, 1.5], yaw: Math.PI / 2, face: 'calm' });
  sh.at(12.2).walkTo([-0.55, 0.12, 1.45], { speed: 1.45, yaw: 1.1 });
  sh.at(W.look - 0.2).lookAt([P_AT[0], 1.3, P_AT[2]], { dur: 2.0 });
  sh.at(W.awkward - 0.1).lookAt([1.4, 1.7, 5.6], { dur: 1.0 }).face('think');
  sh.at(W.cost - 0.3).turnTo(0.3, { dur: 0.4 });
  sh.at(W.cost - 0.2).point([P_AT[0], 1.3, P_AT[2]], { hand: 'L', hold: 0.7 });
  sh.at(W.machine - 0.35).point(tags[1], { hand: 'R', hold: 0.8 }).lookAt(tags[1], { dur: 0.9 });
  sh.at(W.whats - 0.05).lookAt([-0.6, 1.65, 5.6], { dur: 2.0 }).face('smug').says(2.7);
  sh.at(W.cheapest - 0.3).point(tags[1], { hand: 'R', hold: 1.0 });
  sh.at(W.selling).shrug(0.9);
  sh.at(W.supposed).lookAt([2.6, 1.6, 1.4], { dur: 2 }).face('wide');
  // flight 6: at his own gate with the claim envelope; he posts it, then smiles at us
  const envFlat = envelope(3, 1.2);
  ink(envFlat, 0.006);
  envFlat.rotation.x = Math.PI / 2;
  const env = G(envFlat);
  terr.add(env);
  sh.at(28).stand({ at: [TX + 0.4, 0.12, 1.0], yaw: 0.35 });
  sh.at(28).face('calm');
  sh.at(33.6).walkTo([TX + 1.98, 0.12, 1.6], { speed: 1.1, yaw: Math.PI / 2 });
  sh.at(33.6).carry({ hand: 'L', carry: [0.4, -0.2, 0.6] });
  const POST_T = W.worked + 0.35;
  sh.at(POST_T - 0.45).reach([TX + 2.3, 1.12, 1.6], { hand: 'L', hold: 0.5 });
  sh.at(W.wanted - 0.5).turnTo(0.2, { dur: 0.45 });
  sh.at(W.wanted - 0.35).lookAt([TX + 1.0, 1.6, 7.5], { dur: 2 }).face('happy');
  sh.at(W.wanted - 0.2).carry({ hand: 'L', carry: [0.35, -0.5, 0.25] });
  sh.at(W.nearly).lookAt([TX - 6, 1.0, 0], { dur: 3.6 });
  sh.at(W.wanted - 0.3).nod(2);
  // flight 9: by the poster, the two tickets held up
  const tk = ticketPair({ s: 1.2 });
  g.add(tk);
  sh.at(50).stand({ at: [-0.25, 0.12, 1.6], yaw: 0.6 });
  sh.at(50).hold(tk, { hand: 'R', carry: [1.1, 0.62, 0.2], grip: { pos: [0, 0.05, 0.03] } });
  sh.at(50).face('happy');
  sh.at(CUT.s9).lookAt([0.2, 1.6, 7], { dur: 3 });
  sh.at(W.free - 0.4).point([P_AT[0], 1.2, P_AT[2]], { hand: 'L', hold: 1.0 });
  // the envelope: in his hand, then into the slot
  const envT = follow(sh, env, [[29.0, POST_T - 0.05, [0.16, 0.9, 0.4, 0]]], () => [[2.3 + TX, 1.12, 1.6], Math.PI / 2]);
  timed.push((t) => { envT(t); env.position.x -= TX; env.visible = t >= 29 && t < POST_T + 0.12; });
  // the rep comes out of the door and cheers: a sale
  const REP = { costume: { kind: 'suit', jacket: '#26365e', tie: RED }, hair: 'side', hairColor: '#7a7470', glasses: true };
  const rep = cast.add('rep', makeStickman(REP), { at: [2.25, 0.12, -1.4], yaw: 0, face: 'happy' });
  rep.at(W.atHoover - 0.3).walkTo([2.45, 0.12, 0.85], { speed: 1.2, yaw: -0.35 });
  rep.at(W.sale - 0.25).cheer(1.1);
  rep.at(W.atHoover).lookAt([-0.3, 1.6, 7], { dur: 2.2 }).says(1.0);

  // dust on steps, glints on the boxes' tape
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 2, size: 0.18, color: '#b9b2a6', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [TX - 12.4, 1.62, 0], size: 0.4, t0: W.never }, { at: [TX - 3.6, 1.62, 0], size: 0.35, t0: W.touched }, { at: [P_AT[0] + 0.4, 1.9, P_AT[2] + 0.05], size: 0.5, t0: W.free }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  const shots = [
    // ONE flight: along the pavement with the shopper, in on the poster, across the window's price tags, to the door
    { name: 'street: he reads the poster, works it out, says his line; the rep cheers', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: SUN, shadow: 18,
      T: [CUT.s4, W.poster, W.conclusion, W.machine, W.cheapest, W.sale, CUT.s5],
      pos: [[1.5, 1.7, 7.0], [2.4, 1.8, 6.6], [1.4, 1.7, 5.8], [-2.0, 1.55, 5.6], [-0.6, 1.65, 5.8], [1.9, 1.8, 6.6], [2.1, 1.8, 6.8]],
      look: [[-2.0, 1.1, 1.4], [0.2, 1.15, 1.2], [-0.4, 1.3, 1.4], [-0.85, 1.05, 0.6], [-0.7, 1.2, 1.2], [2.05, 1.3, 1.0], [2.15, 1.3, 1.0]],
      fov: [34, 34, 33, 34, 33, 34, 34], focus: [5.9, 5.6, 4.7, 4.9, 4.6, 5.6, 5.8], K: 70, band: 0.04 },
    // ONE flight: along the garden walls (boxed vacuums FOR SALE), the neighbour with the paper, the shopper posts his form
    { name: 'street: still boxed, in the classified ads; he posts his claim', from: CUT.s6, to: CUT.s7, in: 'whip', dir: 1, mood: SUN, shadow: 20,
      T: [CUT.s6, W.classified, W.boxed, W.touched, W.worked + 0.2, CUT.s7],
      pos: [[TX - 14.5, 1.8, 5.0], [TX - 8.78, 1.55, 1.9], [TX - 5.6, 1.7, 4.4], [TX - 2.4, 1.7, 5.0], [TX + 0.6, 1.7, 5.6], [TX + 1.0, 1.7, 5.6]],
      look: [[TX - 12.0, 1.0, 0.0], [TX - 8.7, 0.75, -3.2], [TX - 3.8, 1.1, 0.0], [TX - 0.6, 1.1, 0.4], [TX + 1.9, 1.15, 1.7], [TX + 2.0, 1.15, 1.7]],
      fov: [34, 34, 32, 34, 34, 33], focus: [5.6, 5.1, 4.6, 5.0, 4.7, 4.6], K: 70, band: 0.04 },
    // ONE flight: in on the poster as it turns round; the shopper holds up the tickets
    { name: 'street: the vacuum was the free gift', from: CUT.s9, to: CUT.end, in: 'flash', mood: SUN, shadow: 14,
      T: [CUT.s9, W.free, CUT.end],
      pos: [[-0.1, 1.8, 8.4], [0.35, 1.7, 7.6], [0.4, 1.7, 7.3]],
      look: [[0.35, 1.25, 1.2], [0.4, 1.2, 1.2], [0.42, 1.2, 1.2]],
      fov: [34, 33, 33], focusOn: [0.4, 1.2, 1.2], K: 70, band: 0.05 },
  ];
  const labels = [
    ['FLIGHTS COST MORE', { at: [P_AT[0] + 0.1, 2.35, P_AT[2]], from: W.more - 0.1, to: W.whats, size: 0.05, icon: 'tri' }],
    ['MACHINE £120', { at: [tags[1][0], 1.75, -0.2], from: W.machine, to: W.whats + 0.4, size: 0.045 }],
    ['CHEAPEST ONE', { at: [tags[1][0] + 0.3, 1.95, -0.2], from: W.cheapest, to: W.atHoover, size: 0.05 }],
    ['A SALE', { at: [2.5, 2.4, 0.9], from: W.sale - 0.1, to: CUT.s5 - 0.05, size: 0.055, icon: 'tick' }],
    ['STILL BOXED', { at: [TX - 3.6, 1.9, 0], from: W.boxed, to: W.touched + 0.4, size: 0.05 }],
    ['CLASSIFIED ADS', { at: [TX - 7.2, 1.9, -2.6], from: W.classified, to: W.still - 0.05, size: 0.05 }],
    ['THE FLIGHTS', { at: [TX + 2.2, 2.4, 1.6], from: W.wanted - 0.1, to: CUT.s7 - 0.05, size: 0.05, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      const v4 = t < (CUT.s5 + CUT.s6) / 2, v6 = !v4 && t < (CUT.s7 + CUT.s8) / 2;
      cast.get('rep').actor.g.visible = v4;
      cast.get('neigh').actor.g.visible = v6;
      tk.visible = !v4 && !v6;
      cast.update(t);
    },
  };
}
