// 001, the one place: an iron chain suspension bridge over a river. The whole story happens here.
// River runs along z, the bridge along x (deck x = -13..13, top y = 3, water y = 0).
// All cameras stay on the +z side; the column marches toward +x.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, brickTex, mudTex, signTex,
  Batch, boxMesh, cylMesh, building, barrel, crate,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose, footAt, HEAD_Y } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';

const { W, CUT: CUTS } = timing;
export const V = 1.0; // march speed, m/s (2 steps a second, 0.5 m a step)
export const X0 = -5.9; // front rank x at t = 0
export const HERO_T = 14.9; // the camera lets go of the hero here

const T_FLASH = CUTS[5], T_WRECK = CUTS[6], T_AFTER = CUTS[7]; // shot 6, 7, 8 starts

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * x * (x * (6 * x - 15) + 10); };
const lerp = (a, b, u) => a + (b - a) * u;
const frac = (x) => x - Math.floor(x);

const DECK_Y = 3, HALF = 13, TOWER_X = 13.6, CHAIN_Z = 2.3, TOP_Y = 8.6;
export const TS = W.snapped; // the bolt shears
export const TI = W.river; // the deck end hits the water
export const TC = TI - 0.85; // the deck starts to fall
const T6 = 19.9, P6 = 1.25, RL = 2.25; // pushes at 19.9, 21.15, 22.4, 23.65 ("swing" 23.76) // swing: first push, period
const IRON = '#3f4d52', STONE = '#b9ad98';
const OX = 15.72, OZ = 4.3; // where the officer stands

// ---- the story clock ---------------------------------------------------------
export function simAt(t) {
  if (t < T_FLASH) return { mode: 'main', tau: t, t };
  if (t < T_WRECK) return { mode: 'flash', tau: 9, t, A6: 0.28 + 0.15 * (t - T_FLASH) };
  if (t < T_AFTER) return { mode: 'main', tau: TC + 4.2 + (t - T_WRECK), t };
  return { mode: 'after', tau: 0, t };
}
const amp = (tau) => 0.1 * smooth((tau - CUTS[1]) / 3.3) + 0.56 * smooth((tau - CUTS[2]) / 2.7) + 0.06 * smooth((tau - CUTS[3]) / 4);
// deck deflection (m) at x: bounce in time with the boots, then sag, then the drop
function deckOff(x, S) {
  if (Math.abs(x) >= HALF || S.mode === 'after') return 0;
  const s = (x + HALF) / (2 * HALF), m = Math.sin(Math.PI * s);
  if (S.mode === 'flash') return -S.A6 * m * Math.cos((TAU * (S.t - T6)) / P6);
  const tau = S.tau;
  if (tau < TS) return amp(tau) * m * Math.cos(2 * TAU * tau);
  const d = tau - TS;
  let y = amp(TS) * m * Math.cos(2 * TAU * tau) * Math.exp(-d / 0.35) - 0.5 * smooth(d / 1.3) * s * s;
  if (tau > TC) {
    const u = (tau - TC) / 0.85;
    const fall = u < 1 ? u * u : 1 + 0.05 * Math.exp(-3.5 * (tau - TI)) * Math.sin(11 * (tau - TI));
    y -= 3.1 * fall * Math.pow(s, 1.5);
  }
  return y;
}
const deckY = (x, S) => DECK_Y + deckOff(x, S);
const march = (tau) => (tau < TS ? tau : TS + 0.3 * (1 - Math.exp(-(tau - TS) / 0.3)));
const chainBase = (x) => 3.95 + (TOP_Y - 3.95) * (x / TOWER_X) * (x / TOWER_X);

function prism(pts, z0, z1, mat) {
  const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false });
  g.translate(0, 0, z0);
  const m = new THREE.Mesh(g, mat);
  m.receiveShadow = true;
  return m;
}
function tree(B, x, y, z, s, seed) {
  const r = rng(seed), greens = ['#6f9a58', '#7fa862', '#5f8a52', '#8db068'];
  B.cyl('#7a5338', 0.16 * s, 0.26 * s, 2.4 * s, x, y + 1.2 * s, z, { hull: 0.04, seg: 8 });
  for (let i = 0; i < 4; i++) {
    const a = r() * TAU, rad = (0.9 + r() * 0.5) * s;
    B.sph(greens[Math.floor(r() * 4)], rad, x + Math.cos(a) * 0.7 * s, y + (2.6 + r() * 1.1) * s, z + Math.sin(a) * 0.7 * s, { hull: 0.05 });
  }
}
function reeds(B, x, y, z, n, seed) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const h = 0.9 + r() * 0.9, dx = (r() - 0.5) * 1.2, dz = (r() - 0.5) * 0.9, lean = (r() - 0.5) * 0.3;
    B.cyl(['#6f9a58', '#86a85e', '#5f8a52'][i % 3], 0.006, 0.035, h, x + dx, y + h / 2, z + dz, { rz: lean, seg: 4, noEdge: true });
    if (i % 3 === 0) B.cyl('#6a432c', 0.045, 0.045, 0.24, x + dx - Math.sin(lean) * h * 0.5, y + h, z + dz, { rz: lean, seg: 6, hull: 0.012 });
  }
}
function link(len) { return boxMesh(IRON, 1, 0.13, 0.06, 0.022); }
function place(m, ax, ay, bx, by, z) {
  m.position.set((ax + bx) / 2, (ay + by) / 2, z);
  m.rotation.z = Math.atan2(by - ay, bx - ax);
  m.scale.x = Math.max(0.001, Math.hypot(bx - ax, by - ay));
}
const circleMat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });

export function buildBridge() {
  const g = new THREE.Group();
  const B = new Batch();

  // ---------------- water, banks, road
  const waterTex = tex(512, 512, (c, w, h) => {
    const r = rng(6);
    c.fillStyle = '#6fa6ac';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      c.strokeStyle = i % 3 ? '#8fc0c1' : '#5b9299';
      c.lineWidth = 3 + r() * 3;
      c.lineCap = 'round';
      const x = r() * w, y = r() * h, l = 20 + r() * 60;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + l / 2, y - 5, x + l, y);
      c.stroke();
    }
  }, [50, 50]);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), toonMap(waterTex));
  water.rotation.x = -Math.PI / 2;
  water.receiveShadow = true;
  g.add(water);
  const grass = toonMap(mudTex('#93a860', 31, [0.11, 0.11]));
  const sand = toonMap(mudTex('#d4bd8a', 32, [0.2, 0.2]));
  g.add(prism([[-160, -1], [-160, 3], [-15.5, 3], [-12.2, -1]], -220, 220, grass));
  g.add(prism([[12.2, -1], [15.5, 3], [160, 3], [160, -1]], -220, 220, grass));
  g.add(prism([[8.0, -0.8], [15.6, 3.0], [15.6, -0.8]], 6.5, 13, sand)); // beach the men wade out on
  B.box(toonMap(mudTex('#8fa25c', 33, [2, 6])), 14, 1.5, 56, -5.5, -0.25, 35.6, { hull: 0.04 }); // low near bank (spit)
  const road = toonMap(mudTex('#c2a476', 34, [20, 1]));
  B.box(road, 147, 0.05, 4.6, -86.5, 3.0, 0, { noEdge: true });
  B.box(road, 147, 0.05, 4.6, 86.5, 3.0, 0, { noEdge: true });

  // ---------------- abutments, towers, anchors
  const stone = toonMap(brickTex(STONE, 3));
  for (const sx of [-1, 1]) {
    B.box(stone, 3.0, 4.0, 7.4, sx * 14.2, 1.0, 0, { hull: 0.05 });
    B.box(shade(STONE, 0.05), 3.2, 0.22, 7.6, sx * 14.2, 2.9, 0, { hull: 0.03 });
    for (const sz of [-1, 1]) {
      B.box(shade(STONE, -0.04), 1.45, 0.5, 1.45, sx * TOWER_X, 3.3, sz * 2.75, { hull: 0.04 });
      B.box(stone, 1.1, 5.0, 1.1, sx * TOWER_X, 5.6, sz * 2.75, { hull: 0.05 });
      B.box(shade(STONE, 0.05), 1.35, 0.26, 1.35, sx * TOWER_X, 8.22, sz * 2.75, { hull: 0.04 });
      B.box(IRON, 0.5, 0.2, 0.5, sx * TOWER_X, 8.45, sz * CHAIN_Z, { hull: 0.025 }); // saddle
      // backstay chain down to its anchor block
      const ax = sx * TOWER_X, bx = sx * 20.6, len = Math.hypot(bx - ax, TOP_Y - 3.7);
      B.box(IRON, len, 0.13, 0.06, (ax + bx) / 2, (TOP_Y + 3.7) / 2, sz * CHAIN_Z, { rz: Math.atan2(3.7 - TOP_Y, bx - ax), hull: 0.022 });
      B.box(stone, 1.3, 1.1, 1.3, sx * 21.0, 3.5, sz * CHAIN_Z, { hull: 0.04 });
    }
    B.box(stone, 1.0, 0.7, 4.5, sx * TOWER_X, 7.45, 0, { hull: 0.05 });
    B.box(shade(STONE, 0.05), 1.15, 0.5, 0.9, sx * TOWER_X, 7.5, 0, { hull: 0.03 });
  }

  // ---------------- landscape dressing
  const H = new Batch();
  for (const [x, z, r] of [[-90, -190, 80], [-10, -210, 95], [80, -190, 85], [150, -150, 70], [-150, -140, 70]]) H.sph('#a8b88c', r, x, -r * 0.62, z, { ws: 16, hs: 10 });
  g.add(H.build({ cast: false }));
  let k = 0;
  for (const [x, z, s] of [[-26, -8, 1.5], [-33, -15, 1.9], [-19, -17, 1.3], [-45, -9, 1.7], [24, -7, 1.6], [34, -12, 2.0], [19, -18, 1.4], [44, -20, 1.8], [-30, 20, 1.6], [27, 17, 1.5], [36, 9, 1.8], [-38, 8, 1.4], [60, -30, 2.2], [-62, -28, 2.2]]) tree(B, x, 3, z, s, 100 + k++);
  for (let x = -40; x < -15; x += 2.2) { // post and rail fence along the far side of the road
    B.box('#9a7450', 0.14, 1.0, 0.14, x, 3.5, -3.1, { hull: 0.02 });
    B.box('#a98052', 2.2, 0.1, 0.06, x + 1.1, 3.8, -3.1);
    B.box('#a98052', 2.2, 0.1, 0.06, x + 1.1, 3.45, -3.1);
  }
  for (let x = 17; x < 44; x += 2.2) {
    B.box('#9a7450', 0.14, 1.0, 0.14, x, 3.5, -3.1, { hull: 0.02 });
    B.box('#a98052', 2.2, 0.1, 0.06, x + 1.1, 3.8, -3.1);
    B.box('#a98052', 2.2, 0.1, 0.06, x + 1.1, 3.45, -3.1);
  }
  reeds(B, -11.9, 0.5, 8.3, 7, 1);
  reeds(B, -5.2, 0.5, 8.2, 7, 2);
  reeds(B, -2.6, 0.5, 8.1, 8, 3);
  reeds(B, 0.6, 0.5, 8.4, 6, 4);
  reeds(B, -11.9, 0, 5.5, 7, 6);
  reeds(B, 11.6, 0, -4.4, 6, 8);
  for (const [x, y, z, r] of [[-12.6, 0, 7.5, 0.6], [12.3, 0, 4.6, 0.5], [-4.0, 0.5, 8.6, 0.4], [1.0, 0.5, 9.4, 0.5], [16.3, 3, 12.6, 0.45], [-16.8, 3, 5.6, 0.35]]) B.sph('#a39c8c', r, x, y + r * 0.2, z, { sy: 0.6, hull: 0.03 });
  barrel(B, -16.2, 3, -2.9);
  crate(B, -17.3, 3, -3.0, 0.7, 0.3);

  // ---------------- signpost (W bank) : in-world label for place and year
  const SM = new THREE.Matrix4().makeRotationY(-0.44).setPosition(-17.5, 3, 3.6);
  B.cyl('#8c6843', 0.08, 0.1, 3.1, 0, 1.55, -0.07, { M: SM, hull: 0.022 });
  B.box(flat(INK), 2.42, 1.28, 0.06, 0, 2.35, 0, { M: SM, noEdge: true });
  B.plane(toonMap(signTex(['BROUGHTON', 'BRIDGE'], { w: 1024, h: 520, seed: 4 })), 2.3, 1.16, 0, 2.35, 0.04, { M: SM });
  B.box(flat(INK), 1.42, 0.68, 0.06, 0, 1.25, 0, { M: SM, noEdge: true });
  B.plane(toonMap(signTex(['1831'], { w: 640, h: 290, bg: '#2f5a5a', fg: '#f3e6c2', seed: 12, pad: 0.16 })), 1.32, 0.58, 0, 1.25, 0.04, { M: SM });

  // ---------------- tree with the rope swing (W bank, near side)
  B.cyl('#7a5338', 0.3, 0.5, 5.2, -22.6, 5.6, 11, { hull: 0.05, seg: 10 });
  B.cyl('#7a5338', 0.13, 0.2, 4.6, -20.6, 6.15, 11, { rz: Math.PI / 2 - 0.1, hull: 0.04, seg: 8 });
  for (const [dx, dy, dz, r] of [[-0.6, 3.6, 0, 2.3], [1.4, 3.3, -0.8, 1.9], [-2.1, 3.0, 0.7, 1.8], [0.4, 4.6, 0.6, 1.7], [2.6, 2.6, 0.5, 1.4]]) B.sph(['#6f9a58', '#7fa862', '#5f8a52'][Math.abs(Math.round(dx * 3)) % 3], r, -22.6 + dx, 6.2 + dy, 11 + dz, { hull: 0.06, ws: 10, hs: 8 });
  g.add(B.build());

  // far-bank houses
  for (const [o, x, z] of [
    [{ W: 6.8, D: 6, floors: 2, gh: 2.8, brick: '#b7705a', seed: 71 }, 24.5, -13],
    [{ W: 6, D: 6, floors: 1, gh: 2.8, brick: '#c9a25a', seed: 72 }, 33.5, -17],
    [{ W: 6.8, D: 6, floors: 2, gh: 2.8, brick: '#c98f6a', seed: 73 }, -25, -14],
    [{ W: 6, D: 6, floors: 3, gh: 2.8, brick: '#9a6a5a', seed: 74 }, -35, -19],
  ]) {
    const b = building({ roof: false, litRatio: 0.15, ...o });
    b.position.set(x, 3, z);
    g.add(b);
  }

  // ---------------- deck: 26 one-metre segments that flex and fall
  const segProto = (v) => {
    const D = new Batch(), tones = ['#b98f5e', '#a98052', '#c39b69', '#b28857'];
    for (let i = 0; i < 3; i++) D.box(tones[(i + v) % 4], 0.325, 0.08, 4.0, -0.335 + i * 0.335, -0.04, 0);
    for (const sz of [-1, 1]) {
      D.box(IRON, 1.0, 0.2, 0.14, 0, -0.14, sz * 2.03, { hull: 0.02 });
      D.box(IRON, 0.06, 0.95, 0.06, -0.47, 0.47, sz * 1.97);
      D.box(IRON, 1.0, 0.06, 0.07, 0, 0.95, sz * 1.97, { hull: 0.012 });
      D.box(IRON, 1.0, 0.04, 0.04, 0, 0.5, sz * 1.97, { noEdge: true });
    }
    D.box(IRON, 0.12, 0.18, 4.1, 0, -0.17, 0);
    return D.build();
  };
  const protos = [segProto(0), segProto(1), segProto(2)];
  const segs = [];
  for (let i = 0; i < 26; i++) {
    const s = protos[i % 3].clone();
    s.userData.x = -12.5 + i;
    s.position.set(s.userData.x, DECK_Y, 0);
    g.add(s);
    segs.push(s);
  }
  // ---------------- chains and hangers
  const NX = [-TOWER_X];
  for (let x = -12; x <= 12; x += 2) NX.push(x);
  NX.push(TOWER_X);
  const chains = [1, -1].map((sz) => {
    const links = [], pins = [], hangers = [];
    for (let j = 0; j < NX.length - 1; j++) { const l = link(); g.add(l); links.push(l); }
    for (let j = 0; j < NX.length; j++) {
      const p = cylMesh('#59666b', 0.085, 0.085, 0.13, 0.016, 10);
      p.rotation.x = Math.PI / 2;
      g.add(p);
      pins.push(p);
      if (j > 0 && j < NX.length - 1) { const h = cylMesh(IRON, 0.022, 0.022, 1, 0.012, 6); g.add(h); hangers.push(h); } else hangers.push(null);
    }
    return { sz, links, pins, hangers };
  });
  // stub of chain left dangling from the east tower after the break
  const stub = new THREE.Group();
  const stubL = link();
  stubL.position.y = -0.65;
  stubL.rotation.z = Math.PI / 2;
  stubL.scale.x = 1.3;
  stub.add(stubL);
  stub.position.set(TOWER_X, TOP_Y, CHAIN_Z);
  g.add(stub);

  // ---------------- the bolt
  const bolt = new THREE.Group();
  const rust = '#c9793a';
  const mkHalf = (sg) => {
    const h = new THREE.Group();
    const shaft = cylMesh(rust, 0.1, 0.1, 0.3, 0.018, 10);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.z = sg * 0.15;
    const head = cylMesh(shade(rust, -0.08), 0.18, 0.18, 0.1, 0.02, 6);
    head.rotation.x = Math.PI / 2;
    head.position.z = sg * 0.33;
    h.add(shaft, head);
    return h;
  };
  const halfA = mkHalf(1), halfB = mkHalf(-1);
  bolt.add(halfA, halfB);
  for (const sg of [-1, 1]) {
    const lug = boxMesh(IRON, 0.34, 0.5, 0.06, 0.018);
    lug.position.set(0, -0.08, sg * 0.21);
    bolt.add(lug);
  }
  bolt.position.set(TOWER_X, TOP_Y, CHAIN_Z);
  g.add(bolt);
  const sparks = [];
  for (let i = 0; i < 10; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), flat(i % 2 ? '#ffd76a' : '#fff3c4'));
    g.add(s);
    sparks.push(s);
  }
  const dusts = [];
  for (let i = 0; i < 5; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), circleMat('#e9dcc0', 0.6));
    g.add(d);
    dusts.push(d);
  }

  // ---------------- flag on the west tower
  const flagPole = cylMesh('#8c6843', 0.035, 0.045, 2.4, 0.014, 6);
  flagPole.position.set(-TOWER_X, 9.55, -2.75);
  g.add(flagPole);
  const flagGeo = new THREE.PlaneGeometry(1.6, 0.9, 14, 3);
  flagGeo.translate(0.8, 0, 0);
  const flagBase = flagGeo.attributes.position.array.slice();
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshBasicMaterial({ map: tex(256, 144, (c, w, h) => {
    c.fillStyle = '#c23b2e'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f3ead6'; c.fillRect(0, h * 0.62, w, h * 0.16);
    c.fillStyle = '#d8b25a'; c.beginPath(); c.arc(w * 0.3, h * 0.32, h * 0.14, 0, 6.283); c.fill();
    c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(0, 0, w, h);
  }), side: THREE.DoubleSide }));
  flag.position.set(-TOWER_X + 0.04, 10.2, -2.75);
  g.add(flag);

  // ---------------- water effects
  const ringGeo = new THREE.RingGeometry(0.86, 1.0, 28);
  const mkRing = () => {
    const r = new THREE.Mesh(ringGeo, circleMat('#e6f4f0', 0.6));
    r.rotation.x = -Math.PI / 2;
    r.visible = false;
    g.add(r);
    return r;
  };
  const ripples = [];
  for (let i = 0; i < 10; i++) ripples.push({ m: mkRing(), x: -9 + (i % 5) * 4.2 + (i > 4 ? 1.6 : 0), z: i > 4 ? 3.0 : 0.6, ph: i * 0.37 });
  const bigRings = [mkRing(), mkRing(), mkRing()];
  const rr = rng(9);
  const drops = [];
  for (let i = 0; i < 34; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.07 + rr() * 0.13, 7, 5), flat('#eef8f5'));
    m.visible = false;
    g.add(m);
    const a = rr() * TAU, sp = 1.5 + rr() * 3.5;
    drops.push({ m, x: 12.3 + (rr() - 0.5) * 1.2, z: (rr() - 0.5) * 4.4, vx: Math.cos(a) * sp * 0.7 - 0.6, vz: Math.sin(a) * sp + 0.8, vy: 4 + rr() * 5.5, d: rr() * 0.12 });
  }
  const plumes = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.55 + rr() * 0.3, 1, 9), flat(i % 2 ? '#f4fbf8' : '#dff0ee'));
    m.visible = false;
    g.add(m);
    plumes.push({ m, x: 12.2 + (rr() - 0.5) * 1.0, z: -2 + i * 0.8, h: 2.4 + rr() * 1.8, d: rr() * 0.1 });
  }
  const debris = [];
  for (let i = 0; i < 6; i++) {
    const m = boxMesh(['#b98f5e', '#a98052'][i % 2], 0.9 + rr() * 0.6, 0.07, 0.3, 0.02);
    m.visible = false;
    g.add(m);
    debris.push({ m, x: 11.6 + rr(), z: (rr() - 0.5) * 3.6, vx: (rr() - 0.5) * 2, vz: 1.2 + rr() * 2.6, vy: 3 + rr() * 3, sp: (rr() - 0.5) * 9, fx: 10 + rr() * 3.5, fz: 2.6 + rr() * 3.5 });
  }

  // ---------------- soldiers
  const baseS = { hat: 'shako', hatColor: '#2b2a30', jacket: '#c23b2e', tie: '#2f3a44', look: 0.9 };
  const sets = [
    makeSet({ ...baseS, seed: 11, skin: '#f6e1c8', hair: '#4a2f22', trousers: '#8a8d92' }),
    makeSet({ ...baseS, seed: 12, skin: '#f1d3b0', hair: '#7a3b22', trousers: '#e8e2d2', jacket: '#b93a30' }),
    makeSet({ ...baseS, seed: 13, skin: '#e8c39e', hair: '#2e2420', trousers: '#8a8d92', jacket: '#c8443a', plume: '#c23b2e' }),
    makeSet({ ...baseS, seed: 14, skin: '#f6e1c8', hair: '#c79a4a', trousers: '#e8e2d2' }),
  ];
  const puffGeo = new THREE.CircleGeometry(0.16, 12);
  const sr = rng(123);
  const soldiers = [];
  for (let i = 0; i < 64; i++) {
    const r = Math.floor(i / 4), lane = i % 4;
    const rig = makeCharacter(sets[(i * 7 + r) % 4]);
    g.add(rig.g);
    const puff = new THREE.Mesh(puffGeo, circleMat('#eadcbb', 0.5));
    puff.visible = false;
    rig.g.add(puff);
    const ring = mkRing();
    const s = { i, r, lane, rig, puff, ring, z: -1.2 + lane * 0.8, jx: (sr() - 0.5) * 0.08, h1: sr(), h2: sr(), h3: sr(), east: r <= 9, fhat: null };
    s.xw = 6.2 + sr() * 6.0;
    s.zw = 2.8 + sr() * 3.0;
    s.zb = 7.2 + sr() * 5.2;
    s.xe = 16.3 + sr() * 3.4;
    s.dly = 0.03 * r + 0.25 * s.h1;
    if (s.east) {
      const fh = new THREE.Group(), hm = rig.set.hat.clone();
      hm.position.y = -(HEAD_Y + 0.2);
      fh.add(hm);
      fh.visible = false;
      g.add(fh);
      s.fhat = fh;
    }
    soldiers.push(s);
  }
  const hero = soldiers[3];

  // ---------------- whistled notes (objects in the world)
  const noteTex = tex(128, 160, (c) => {
    c.strokeStyle = '#f6efe0'; c.lineWidth = 16; c.lineCap = 'round'; c.lineJoin = 'round';
    const draw = () => { c.beginPath(); c.ellipse(46, 122, 26, 19, -0.35, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(70, 116); c.lineTo(70, 24); c.quadraticCurveTo(100, 34, 104, 70); c.stroke(); };
    c.fillStyle = '#f6efe0'; draw();
    c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = 8; draw();
  });
  const noteMat = new THREE.MeshBasicMaterial({ map: noteTex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide });
  const notes = [];
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.25), noteMat);
    m.visible = false;
    g.add(m);
    notes.push(m);
  }

  // ---------------- the swing: child and the soldier who pushes
  const swing = new THREE.Group();
  swing.position.set(-19, 5.85, 11);
  for (const sz of [-1, 1]) {
    const rope = cylMesh('#c9b48a', 0.02, 0.02, RL, 0.012, 6);
    rope.position.set(0, -RL / 2, sz * 0.3);
    swing.add(rope);
  }
  const seat = boxMesh('#a98052', 0.55, 0.06, 0.7, 0.018);
  seat.position.y = -RL;
  swing.add(seat);
  const child = makeCharacter(makeSet({ seed: 77, jacket: '#4f7fb5', trousers: '#5a4636', hair: '#c79a4a', tie: '#d2a84f', look: 0.9 }), { blob: false });
  child.g.scale.setScalar(0.72);
  child.g.position.set(-0.03, -RL - 0.42, 0.02);
  swing.add(child.g);
  g.add(swing);
  const pusher = makeCharacter(sets[1]);
  g.add(pusher.g);

  // ---------------- the notice and the officer (after)
  const notice = new THREE.Group();
  const NB = new Batch();
  NB.cyl('#8c6843', 0.08, 0.1, 2.7, 0, 1.35, -0.08, { hull: 0.022 });
  NB.box(flat(INK), 1.72, 1.22, 0.06, 0, 1.75, 0, { noEdge: true });
  NB.plane(toonMap(signTex(['BREAK', 'STEP'], { w: 1024, h: 720, bg: '#f1e4c3', fg: '#b5372c', font: '"Arial Black", Impact, sans-serif', weight: '900', pad: 0.1, seed: 22 })), 1.6, 1.1, 0, 1.75, 0.04);
  for (const [nx, ny] of [[-0.68, 1.3], [0.68, 1.3], [-0.68, 2.2], [0.68, 2.2]]) NB.cyl('#59666b', 0.03, 0.03, 0.03, nx, ny, 0.05, { rx: Math.PI / 2, seg: 8 });
  notice.add(NB.build());
  notice.position.set(17.0, 3, 3.8);
  notice.rotation.y = 0.3;
  g.add(notice);
  const officer = makeCharacter(makeSet({ seed: 91, hat: 'bicorne', hatColor: '#2b2a30', jacket: '#a8322a', trousers: '#e8e2d2', hair: '#8a8d92', glasses: true, look: 0.9, tie: '#d8b25a' }));
  officer.g.position.set(OX, 3.03, OZ);
  g.add(officer.g);
  const hammer = new THREE.Group();
  const hh = boxMesh('#8c6843', 0.035, 0.3, 0.035, 0.01);
  hh.position.y = -0.12;
  const hd = boxMesh('#59666b', 0.17, 0.075, 0.075, 0.012);
  hd.position.y = -0.27;
  hammer.add(hh, hd);
  officer.arms[1].hand.add(hammer);
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.6, 20), circleMat('#5f8f98', 0.5));
  puddle.rotation.x = -Math.PI / 2;
  puddle.scale.set(1, 0.6, 1);
  puddle.position.set(OX, 3.045, OZ);
  g.add(puddle);
  const drips = [];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 5), flat('#cfeaf0'));
    m.scale.y = 1.6;
    g.add(m);
    drips.push({ m, dx: -0.26 + i * 0.085, y0: 0.55 + (i % 3) * 0.2, ph: i * 0.31 });
  }

  // ============================================================ per-frame update
  const camV = new THREE.Vector3();
  function poseSoldier(s, S, cam, t) {
    const rig = s.rig, hash = s.h1 * 10;
    let x, y, z = s.z, pose, vis = true, hatOn = true, inWater = false, walking = false, ph = 0, pitch = 0.35;
    const blink = frac(t / (2.5 + s.h1) + s.h2) < 0.045;
    if (S.mode === 'after') {
      if (s.i >= 24) vis = false;
      const per = 0.84 + 0.42 * s.h1;
      ph = s.h2 + (t - T_AFTER) / per;
      x = 13.6 - s.i * 1.0 + (s.h3 - 0.5) * 0.8 + (t - T_AFTER) / per;
      y = DECK_Y + 0.03;
      pose = walkPose(ph);
      pose.mouth = 'smile';
      walking = true;
    } else if (S.mode === 'flash') {
      ph = (t - T6) / P6;
      x = X0 - s.r + s.jx + 9 + (t - T_FLASH) / P6;
      y = deckY(x, S) + 0.03;
      pose = walkPose(ph);
      pose.mouth = 'grin';
      walking = true;
    } else {
      const tau = S.tau, m = march(tau);
      ph = m;
      x = X0 - s.r + s.jx + V * m;
      if (tau < TC || !s.east) {
        y = deckY(x, S) + 0.03;
        if (tau < TS + 0.12) {
          const a = amp(tau);
          pose = walkPose(ph);
          pose.head = 0.07 * Math.cos(2 * TAU * tau - 0.6) * (a / 0.6);
          pose.mouth = a > 0.2 ? 'grin' : 'smile';
          if (s === hero && tau > W.whistled - 0.25) { pose.mouth = 'o'; pose.head += 0.08 * Math.sin(tau * 5); }
          walking = true;
        } else if (tau < TC) { // halted, staring up at the tower
          pose = walkPose(ph, 0.3);
          pose.head = 0.24;
          pose.mouth = 'open';
          pose.armR = { x: 0.3, y: 1.0 + 0.3 * smooth((tau - TS - 0.5) / 0.6), bend: 1 };
        } else { // west half of the column: stays on the standing part
          const d = tau - TC, calm = smooth((d - 2.2) / 1.2);
          pose = { lean: 0.13 * (1 - calm), head: 0.1, mouth: calm > 0.5 ? 'o' : 'open' };
          pose.armR = { x: lerp(0.36, 0.2, calm), y: lerp(1.52 + 0.06 * Math.sin(tau * 18 + hash), 0.6, calm), bend: 1 };
          pose.armL = { x: lerp(-0.36, -0.2, calm), y: lerp(1.5 + 0.06 * Math.cos(tau * 16 + hash), 0.6, calm), bend: -1 };
        }
      } else {
        const d = tau - TC, te = TI + s.dly;
        const xs = Math.min(12.75, x + 1.7 * Math.pow(Math.min(1, d / 0.85), 2));
        const flail = (k) => ({
          armR: { x: 0.34 + 0.08 * Math.sin(tau * 19 + hash), y: 1.56 + 0.05 * Math.cos(tau * 15 + hash), bend: 1 },
          armL: { x: -0.34 + 0.08 * Math.cos(tau * 17 + hash), y: 1.54 + 0.05 * Math.sin(tau * 21 + hash), bend: -1 },
          mouth: 'open', head: -0.1, lean: k,
        });
        if (tau < te) {
          x = xs;
          y = deckY(x, S) + 0.03;
          pose = flail(0.3);
          pose.legHang = [0.5, -0.3];
        } else {
          const u = (tau - te) / 0.75;
          if (u < 1) { // tumbling off the deck end into the river
            x = lerp(xs, s.xw, u);
            z = lerp(s.z, s.zw, u);
            y = lerp(deckY(xs, S), -0.78, u * u) + 1.1 * Math.sin(Math.PI * u);
            pose = flail(-TAU * u);
            pose.legHang = [0.9, -0.6];
            hatOn = u < 0.25;
          } else {
            hatOn = false;
            const tw = TI + 1.5 + 6.0 * s.h2;
            if (tau < tw) { // standing chest-deep, arms up
              x = s.xw;
              z = s.zw;
              y = -0.78 + 0.05 * Math.sin(tau * 3 + hash);
              pose = flail(0.06 * Math.sin(tau * 2.2 + hash));
              pose.mouth = tau - te > 1.7 ? 'grin' : 'open';
              inWater = true;
            } else { // wading to the beach and up it
              const xb = Math.max(8.6, Math.min(11.6, s.xw));
              const dist = (tau - tw) * 1.3, LA = Math.hypot(xb - s.xw, s.zb - s.zw);
              if (dist < LA) {
                x = lerp(s.xw, xb, dist / LA);
                z = lerp(s.zw, s.zb, dist / LA);
              } else {
                x = Math.min(s.xe, xb + (dist - LA));
                z = s.zb;
              }
              const yf = lerp(-0.8, Math.min(3, -0.8 + (x - 8.0) * 0.5), smooth((z - 6.0) / 1.2));
              y = yf + 0.03;
              inWater = yf < -0.12;
              const moving = x < s.xe - 0.01;
              pose = moving ? walkPose(dist) : { lean: 0.04 * Math.sin(tau * 14 + hash), head: 0.05 * Math.sin(tau * 2 + hash) };
              if (inWater) {
                pose.armR = { x: 0.42, y: 1.15 + 0.06 * Math.sin(tau * 4 + hash), bend: 1 };
                pose.armL = { x: -0.42, y: 1.15 + 0.06 * Math.cos(tau * 4 + hash), bend: -1 };
              }
              pose.mouth = 'grin';
              pitch = 0.5;
            }
          }
        }
      }
    }
    rig.g.visible = vis;
    s.ring.visible = false;
    s.puff.visible = false;
    if (s.fhat) s.fhat.visible = false;
    if (!vis) return;
    rig.g.position.set(x, y, z);
    pose.blink = blink;
    if (!pose.mouth) pose.mouth = 'smile';
    rig.pose(pose);
    if (rig.hat) rig.hat.visible = hatOn;
    if (rig.blob) rig.blob.visible = !inWater && y > -0.2;
    rig.face(cam, 0, 0.7, pitch);
    if (walking) { // a small dust puff under each boot as it lands
      const fl = footAt(ph), frr = footAt(ph + 0.5), f = fl.f < 0.3 ? fl : frr.f < 0.3 ? frr : null;
      if (f) {
        const k = f.f / 0.3;
        s.puff.visible = true;
        s.puff.position.set(f.x - 0.05, 0.07 + 0.22 * k, 0.06);
        s.puff.scale.setScalar(0.35 + 0.75 * k);
        s.puff.material.opacity = 0.42 * (1 - k);
      }
    }
    if (inWater) {
      const k = frac(S.tau * 0.9 + s.h3);
      s.ring.visible = true;
      s.ring.position.set(x, 0.03, z);
      s.ring.scale.setScalar(0.5 + 0.7 * k);
      s.ring.material.opacity = 0.65 * (1 - k);
    }
    if (s.fhat && !hatOn && S.mode === 'main') {
      const age = S.tau - (TI + s.dly);
      const fx = s.xw + 0.55 + 0.4 * s.h3 + 0.05 * age, fz = s.zw + 0.5 + 0.14 * age, fy = 0.04 + 0.03 * Math.sin(S.tau * 2.4 + hash);
      const k = clamp01((age - 0.19) / 0.75); // the hat flies off, then floats
      s.fhat.visible = true;
      s.fhat.position.set(lerp(x, fx, k), lerp(y + 1.7, fy, k * k) + 1.2 * Math.sin(Math.PI * k), lerp(z, fz, k));
      s.fhat.rotation.z = 0.35 + 0.5 * s.h1 + 0.08 * Math.sin(S.tau * 1.7 + hash);
    }
  }

  function update(t, camPos) {
    const S = simAt(t), tau = S.tau, main = S.mode === 'main';
    camV.copy(camPos);
    waterTex.offset.set(t * 0.004, t * 0.012);
    // deck
    for (const s of segs) {
      const x = s.userData.x;
      s.position.y = deckY(x, S);
      s.rotation.z = Math.atan2(deckOff(x + 0.5, S) - deckOff(x - 0.5, S), 1);
    }
    // chains
    const d = main ? tau - TS : -1;
    for (const c of chains) {
      const P = NX.map((x, j) => {
        const s = (x + TOWER_X) / (2 * TOWER_X);
        let px = x, py = j === 0 || j === NX.length - 1 ? TOP_Y : chainBase(x) + 0.75 * deckOff(x, S), w = 0;
        if (d > 0) {
          w = smooth((d - (1 - s) * 0.5) / 0.6) * smooth((s - 0.3) / 0.45);
          const lie = deckY(Math.min(x, 12.9), S) + 0.16;
          py = lerp(py, lie, w);
          if (j === NX.length - 1) {
            const whip = Math.exp(-2.2 * d);
            px = lerp(TOWER_X, 12.3, smooth(d / 0.5)) - 1.3 * whip * Math.sin(8 * d);
            py = lerp(TOP_Y, deckY(12.3, S) + 0.16, smooth(d / 0.75)) + 1.1 * whip * Math.abs(Math.sin(7 * d));
          } else if (s > 0.6) py += 0.5 * Math.exp(-2.5 * d) * Math.sin(9 * d + s * 6) * w;
        }
        return [px, py, w];
      });
      for (let j = 0; j < c.links.length; j++) place(c.links[j], P[j][0], P[j][1], P[j + 1][0], P[j + 1][1], c.sz * CHAIN_Z);
      for (let j = 0; j < NX.length; j++) {
        c.pins[j].position.set(P[j][0], P[j][1], c.sz * CHAIN_Z);
        const h = c.hangers[j];
        if (h) {
          const bot = deckY(NX[j], S) - 0.1, len = P[j][1] - bot;
          h.visible = P[j][2] < 0.3 && len > 0.05;
          h.position.set(NX[j], (P[j][1] + bot) / 2, c.sz * CHAIN_Z);
          h.scale.y = Math.max(0.01, len);
        }
      }
    }
    stub.visible = d > 0;
    if (d > 0) stub.rotation.z = -0.97 * Math.exp(-0.45 * d) * Math.cos(4.2 * d);
    // bolt: strains with the bounce, then shears
    if (d <= 0) {
      const a = main ? amp(tau) : 0.2;
      bolt.visible = true;
      bolt.position.set(TOWER_X + 0.012 * a * Math.sin(tau * 2 * TAU * 2), TOP_Y + 0.02 * a * Math.cos(tau * 2 * TAU), CHAIN_Z);
      halfA.visible = halfB.visible = true;
      halfA.position.set(0, 0, 0);
      halfB.position.set(0, 0, 0);
      halfA.rotation.set(0, 0, 0);
      halfB.rotation.set(0, 0, 0);
    } else {
      bolt.position.set(TOWER_X, TOP_Y, CHAIN_Z);
      for (const [h, vx, vy, vz, sp] of [[halfA, -1.1, 2.6, 2.2, 9], [halfB, 0.7, 3.2, -2.0, -7]]) {
        h.position.set(vx * d, vy * d - 4.9 * d * d, vz * d);
        h.rotation.set(sp * d, sp * 0.6 * d, 0);
        h.visible = TOP_Y + h.position.y > 0;
      }
    }
    sparks.forEach((s, i) => {
      s.visible = d > 0 && d < 0.45;
      if (s.visible) {
        const a = i * 0.63, sp = 2.5 + (i % 4);
        s.position.set(TOWER_X + Math.cos(a) * sp * d, TOP_Y + Math.sin(a) * sp * d + 1.5 * d - 4.9 * d * d, CHAIN_Z + 0.2 + ((i % 3) - 1) * 1.8 * d);
        s.scale.setScalar(1 - d / 0.45);
      }
    });
    dusts.forEach((m, i) => {
      m.visible = d > 0 && d < 0.9;
      if (m.visible) {
        const a = i * 1.26;
        m.position.set(TOWER_X + Math.cos(a) * 0.5 * d, TOP_Y + 0.1 + Math.sin(a) * 0.4 * d + 0.3 * d, CHAIN_Z + 0.15 + 0.2 * Math.sin(a * 2) * d);
        m.scale.setScalar(0.6 + 2.2 * d);
        m.material.opacity = 0.6 * (1 - d / 0.9);
      }
    });
    // flag
    const fp = flagGeo.attributes.position.array;
    for (let i = 0; i < fp.length; i += 3) {
      const x = flagBase[i];
      fp[i + 2] = 0.16 * (x / 1.6) * Math.sin(5 * x - t * 7);
      fp[i + 1] = flagBase[i + 1] - 0.05 * (x / 1.6) + 0.03 * (x / 1.6) * Math.sin(4 * x - t * 6 + 1);
    }
    flagGeo.attributes.position.needsUpdate = true;
    // ripples under the deck, one ring per footfall
    const ra = main && tau < TC ? (tau < TS ? amp(tau) : amp(TS) * Math.exp(-(tau - TS))) : S.mode === 'flash' ? 0.3 : 0;
    for (const r of ripples) {
      const k = frac((main ? tau * 2 : (t - T6) / P6) + r.ph);
      r.m.visible = ra > 0.03;
      r.m.position.set(r.x, 0.02, r.z);
      r.m.scale.setScalar(0.25 + 2.0 * k);
      r.m.material.opacity = Math.min(0.75, ra * 1.6) * (1 - k);
    }
    // splash when the deck end hits the river
    const sd = main ? tau - TI : -1;
    bigRings.forEach((m, i) => {
      const k = (sd - i * 0.28) / 2.4;
      m.visible = k > 0 && k < 1;
      m.position.set(12.4, 0.025, 0.4);
      m.scale.setScalar(1.2 + 6.5 * k);
      m.material.opacity = 0.75 * (1 - k);
    });
    for (const p of drops) {
      const q = sd - p.d;
      const y = p.vy * q - 4.9 * q * q;
      p.m.visible = q > 0 && y > -0.1;
      p.m.position.set(p.x + p.vx * q, y, p.z + p.vz * q);
    }
    for (const p of plumes) {
      const q = (sd - p.d) / 0.95;
      p.m.visible = q > 0 && q < 1;
      const h = p.h * Math.sin(Math.PI * Math.pow(q, 0.7));
      p.m.scale.set(1 + 0.6 * q, Math.max(0.01, h), 1 + 0.6 * q);
      p.m.position.set(p.x, h / 2, p.z);
    }
    for (const p of debris) {
      const q = sd, tf = (2 * p.vy) / 9.8;
      p.m.visible = q > 0;
      if (q < tf) {
        p.m.position.set(p.x + p.vx * q, 0.2 + p.vy * q - 4.9 * q * q, p.z + p.vz * q);
        p.m.rotation.set(p.sp * q, 0, p.sp * 0.7 * q);
      } else {
        p.m.position.set(p.x + p.vx * tf + 0.04 * (q - tf), 0.03 + 0.02 * Math.sin(q * 2 + p.x), p.z + p.vz * tf + 0.15 * (q - tf));
        p.m.rotation.set(0, p.sp + 0.1 * q, 0);
      }
    }
    // soldiers
    for (const s of soldiers) poseSoldier(s, S, camV, t);
    // whistled notes drift up from the hero
    notes.forEach((m, i) => {
      const per = 1.6, k0 = (t - W.whistled + 0.1) / per - i / 5, age = frac(k0) * per, born = t - age;
      m.visible = main && k0 >= 0 && born < TS - 0.2 && born >= W.whistled - 0.1 && t < T_FLASH;
      if (m.visible) {
        const hx = X0 + V * march(born) + hero.jx;
        m.position.set(hx + 0.42 + 0.35 * age + 0.07 * Math.sin(age * 5 + i), deckY(hx, simAt(born)) + 1.34 + 0.5 * age, hero.z + 0.1 + 0.1 * age);
        m.rotation.z = 0.3 * Math.sin(age * 4 + i * 2);
        m.scale.setScalar(Math.min(1, age / 0.15) * (0.75 + 0.5 * age) * (age > per - 0.25 ? (per - age) / 0.25 : 1));
      }
    });
    // the swing: each push lands at the back of the swing and it goes higher
    let TH = 0.2, pulse = 0;
    for (let k = 0; k < 5; k++) {
      const tp = T6 + k * P6;
      TH += 0.1 * smooth((t - tp + 0.05) / 0.3);
      pulse = Math.max(pulse, Math.exp(-Math.pow((t - tp) / 0.16, 2)));
    }
    const th = S.mode === 'flash' ? -TH * Math.cos((TAU * (t - T6)) / P6) : 0.06 * Math.sin(t * 1.3);
    const om = S.mode === 'flash' ? Math.sin((TAU * (t - T6)) / P6) : 0;
    swing.rotation.z = th;
    child.g.visible = pusher.g.visible = S.mode === 'flash';
    if (S.mode === 'flash') {
      child.pose({
        legHang: [1.2 + 0.35 * om, 1.3 + 0.35 * om], kneeHang: [-1.0 + 0.5 * om, -1.1 + 0.5 * om],
        armR: { x: 0.1, y: 1.5, bend: 1 }, armL: { x: -0.06, y: 1.48, bend: -1 },
        head: -th * 0.5, mouth: 'grin', blink: frac(t / 2.3) < 0.05, lean: -0.1 * om,
      });
      pusher.g.position.set(-19 - RL * Math.sin(TH) - 0.7, 3.02, 11.03);
      pusher.pose({
        lean: -0.08 - 0.16 * pulse, legs: { L: { x: 0.2, y: 0 }, R: { x: -0.22, y: 0 } }, hip: -0.05 - 0.03 * pulse,
        armR: { x: 0.3 + 0.24 * pulse, y: 1.02, bend: -1 }, armL: { x: 0.26 + 0.24 * pulse, y: 0.94, bend: -1 },
        head: 0.04 * om, mouth: pulse > 0.4 ? 'o' : 'smile', blink: frac(t / 2.9 + 0.3) < 0.05,
      });
      pusher.face(camV, 0, 0.5, 0.2);
    }
    // the notice and the soaked officer
    const after = S.mode === 'after';
    notice.visible = officer.g.visible = puddle.visible = after;
    for (const p of drips) p.m.visible = false;
    if (after) {
      const HAMMER_END = W.newRule + 0.45;
      const hk = frac((t - T_AFTER) / 0.5), busy = t < HAMMER_END;
      const w = hk < 0.62 ? smooth(hk / 0.62) : 1 - Math.pow((hk - 0.62) / 0.38, 2);
      const settle = smooth((t - HAMMER_END) / 0.5);
      officer.pose({
        lean: busy ? -0.05 - 0.04 * (1 - w) : -0.02, head: busy ? -0.06 : 0.1 * settle + 0.03 * Math.sin(t * 2),
        armR: busy ? { x: lerp(0.34, 0.06, w), y: lerp(1.3, 1.6, w), bend: -1 } : { x: lerp(0.3, 0.26, settle), y: lerp(1.3, 0.62, settle), bend: 1 },
        armL: { hang: -0.12, bendHang: -0.1 }, mouth: busy ? 'smile' : 'grin', blink: frac(t / 2.7 + 0.5) < 0.05,
      });
      officer.face(camV, 0, 0.6, 0.2);
      notice.rotation.z = busy ? 0.012 * Math.exp(-hk * 9) * Math.sin(hk * 50) : 0;
      for (const p of drips) {
        const q = frac(t / 0.85 + p.ph) * 0.85, y = p.y0 - 4.9 * q * q;
        p.m.visible = y > 0.02;
        p.m.position.set(OX + p.dx, 3.03 + y, OZ + 0.04);
      }
    }
  }
  // ---- the camera: one path may carry several shots (no cut inside it); positions are in this place's space
  const shots = [
    { name: 'shots 1-2: signpost, crane to the bridge, down beside the column', from: 0, to: 8.7,
      T: [0, 1.3, 3.4, 5.8, 8.5],
      pos: [[-19.4, 4.5, 7.6], [-19.1, 4.65, 7.8], [-17.8, 6.2, 10.8], [-7.6, 3.85, 5.5], [-5.6, 3.72, 5.0]],
      look: [[-17.5, 4.85, 3.6], [-17.3, 4.85, 3.4], [-8.0, 4.2, 0], [-10.8, 3.95, 0.2], [-8.9, 3.95, 0.2]],
      focus: [4.3, 4.6, 11, 5.6, 5.4], K: [7, 7, 8, 7, 7], light: LIGHT.WARM, shadow: 26, fogD: [30, 170] },
    { name: 'shot 3: side view from the riverbank', from: 8.7, to: 11.8,
      T: [8.7, 10.2, 11.6],
      pos: [[-10.6, 0.95, 9.6], [-9.0, 1.05, 8.9], [-7.5, 1.15, 8.3]],
      look: [[-1.5, 3.9, 0], [-1, 4.0, 0], [-0.5, 4.0, 0]],
      focus: [11, 10.5, 10], K: [10, 10, 10], light: LIGHT.WARM, shadow: 26, fogD: [30, 170] },
    { name: 'shots 4-5: whistler close, up to the bolt, down to the falling deck', from: 11.8, to: 19.3,
      T: [11.8, 14.9, 16.2, 16.95, 18.1, 19.0], adjust: rideAlong,
      pos: [[10.1, 4.75, 2.15], [10.2, 4.7, 2.13], [12.25, 9.15, 3.3], [12.1, 9.1, 3.55], [10.4, 4.6, 7.6], [10.0, 3.2, 8.6]],
      look: [[8.65, 4.5, 1.2], [9.1, 4.5, 1.2], [13.55, 8.55, 2.3], [13.4, 8.45, 2.3], [12.2, 2.0, 0.8], [11.7, 0.5, 0.8]],
      focus: [1.7, 1.6, 1.9, 2.0, 7, 8], K: [5, 5, 6, 6, 9, 9], light: LIGHT.WARM, shadow: 18, fogD: [30, 170] },
    { name: 'shot 6: the swing on the bank, bridge behind', from: 19.3, to: 24.3,
      T: [19.3, 21.7, 24.0],
      pos: [[-22.4, 4.1, 15.5], [-21.9, 4.15, 15.0], [-21.4, 4.2, 14.5]],
      look: [[-19.6, 4.3, 11], [-19.5, 4.3, 11], [-19.4, 4.35, 11]],
      focus: [5.2, 4.7, 4.3], K: [9, 9, 9], light: LIGHT.COOL, shadow: 24, fogD: [30, 150] },
    { name: 'shot 7: crane up over the broken bridge', from: 24.3, to: 27.9,
      T: [24.3, 26.3, 27.6],
      pos: [[5.5, 1.8, 12.5], [5.0, 4.8, 14.5], [4.6, 7.6, 16.4]],
      look: [[10.8, 1.2, 3.0], [10.6, 1.3, 3.6], [10.4, 1.4, 4.2]],
      focus: [10, 12, 14], K: [10, 10, 10], light: LIGHT.WARM, shadow: 26, fogD: [35, 170] },
    { name: 'shots 8-9: officer nails up the notice, push in on BREAK STEP', from: 27.9, to: 34.5,
      T: [27.9, 30.5, 32.2, 34.0],
      pos: [[18.5, 4.55, 6.9], [17.9, 4.6, 6.5], [20.2, 4.9, 8.4], [19.5, 4.8, 7.3]],
      look: [[16.5, 4.4, 3.8], [16.6, 4.5, 3.8], [16.6, 4.5, 2.6], [17.1, 4.6, 3.0]],
      focus: [3.7, 3.4, 5.6, 4.4], K: [6, 6, 5, 5], light: LIGHT.GOLD, shadow: 18, fogD: [30, 170] },
  ];
  return { g, update, shots };
}

// ride along with the marching hero, easing off so the speed is continuous at HERO_T
function rideAlong(t, pos, look) {
  if (t >= HERO_T) return;
  const d = HERO_T - t, te = 0.4, sh = -V * (d - te * (1 - Math.exp(-d / te)));
  pos.x += sh;
  look.x += sh;
}
