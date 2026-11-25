// World for 008-rat-tails: "The City That Paid for Dead Rats".
// Four places laid out along x:
//   x = 0   : the bounty office — counter, jar of tails, 1 CENT PER TAIL (shots 1, 5-6, 10-11)
//   x = 100 : Hanoi's French quarter as a cut block — villas above, the sewer below, a bathroom, the manhole (shots 2-4, 7)
//   x = 200 : a back alley — snip, release, the nest (shot 8)
//   x = 300 : the city limit and the rat farm (shot 9)
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex, brickTex, mudTex,
  Batch, boxMesh, crate, barrel, building, lampPost, canopyTree, foregroundCanopy, stoneTex, ironTex, meadowTex,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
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
// Batch merges by material, and three.js cannot merge indexed with non-indexed geometry
function indexed(geo) {
  if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
  return geo;
}

// ---- rats ---------------------------------------------------------------------
// A rat faces +x, feet at y = 0, about 0.42 long before its tail. The tail is a separate mesh so it can be removed.
const TAIL_PINK = '#e9a3a0';
function tailGeo(len = 1) {
  const c = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(-0.13 * len, -0.03, 0.04), V3(-0.26 * len, 0.02, -0.03), V3(-0.37 * len, 0.09, 0.01)]);
  return new THREE.TubeGeometry(c, 10, 0.016, 6, false);
}
const tailMat = () => toon(TAIL_PINK);
function ratMaster(color) {
  return once('rat' + color, () => {
    const B = new Batch();
    B.sph(color, 0.11, 0, 0.1, 0, { sx: 1.55, sy: 0.82, sz: 0.9, ws: 12, hs: 9, hull: 0.012 });
    B.sph(color, 0.075, 0.17, 0.115, 0, { sx: 1.25, sy: 0.9, sz: 0.9, ws: 10, hs: 8, hull: 0.012 });
    B.sph('#f0b0ac', 0.022, 0.265, 0.105, 0, { ws: 6, hs: 5 });
    for (const s of [-1, 1]) {
      B.sph('#f0b0ac', 0.042, 0.13, 0.19, s * 0.055, { sx: 0.5, sy: 1, sz: 1, ws: 8, hs: 6, hull: 0.008 });
      B.sph(flat(INK), 0.013, 0.215, 0.135, s * 0.045, { ws: 6, hs: 5 });
      B.sph('#f0b0ac', 0.022, 0.09, 0.02, s * 0.07, { ws: 6, hs: 5 });
      B.sph('#f0b0ac', 0.022, -0.09, 0.02, s * 0.07, { ws: 6, hs: 5 });
    }
    return B.build();
  });
}
const RAT_COLS = ['#8d8794', '#7a7480', '#9a8f86', '#6e6a76'];
function makeRat(parent, o = {}) {
  const { s = 1, tail = true, col = 0 } = o;
  const g = new THREE.Group(), inner = new THREE.Group();
  inner.add(ratMaster(RAT_COLS[col % RAT_COLS.length]).clone());
  const tm = new THREE.Mesh(once('tailgeo', () => tailGeo()), tailMat());
  tm.position.set(-0.15, 0.09, 0);
  tm.visible = tail;
  inner.add(tm);
  inner.scale.setScalar(s);
  g.add(inner);
  parent.add(g);
  return { g, inner, tail: tm, s };
}
// run along x at ground height y; dir +1 runs to +x
function scurry(r, t, x, y, z, dir, ph = 0) {
  r.g.position.set(x, y + Math.abs(Math.sin(t * 17 + ph)) * 0.025 * r.s, z);
  r.g.rotation.set(0, dir > 0 ? 0 : Math.PI, 0);
  r.inner.rotation.z = Math.sin(t * 17 + ph) * 0.08;
  r.tail.rotation.y = Math.sin(t * 13 + ph) * 0.35;
}
function looseTail(parent, s = 1) {
  const m = new THREE.Mesh(once('tailgeo', () => tailGeo()), tailMat());
  m.scale.setScalar(s);
  parent.add(m);
  return m;
}

// ---- textures -------------------------------------------------------------------
function soilTex() {
  return once('soil', () => tex(512, 512, (c, w, h) => {
    const r = rng(12);
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#9a6e46'); g.addColorStop(0.5, '#7d5536'); g.addColorStop(1, '#5e3f2a');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = ['rgba(60,40,26,0.35)', 'rgba(170,130,90,0.3)', 'rgba(120,120,116,0.5)'][i % 3];
      c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 26, 4 + r() * 12, r() * 3, 0, TAU); c.fill();
    }
    wear(c, w, h, r, { stains: 6, chips: 6, scratches: 4 });
  }, [8, 1]));
}
function cobbleTex() {
  return once('cobble', () => tex(512, 512, (c, w, h) => {
    const r = rng(4);
    c.fillStyle = '#8f8a80'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = ['#b9b2a2', '#a9a294', '#c4bcaa', '#9f988a'][Math.floor(r() * 4)];
      c.beginPath(); c.roundRect(x * 64 + (y % 2 ? 32 : 0) - 28 + r() * 4, y * 64 + 5, 54, 52, 14); c.fill();
    }
    wear(c, w, h, r, { stains: 5, chips: 4, scratches: 3 });
  }, [14, 3]));
}
function tileTex(a, b, n = 6, repeat) {
  return tex(256, 256, (c, w, h) => {
    const s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { c.fillStyle = (x + y) % 2 ? a : b; c.fillRect(x * s, y * s, s, s); }
    c.strokeStyle = 'rgba(43,35,44,0.35)'; c.lineWidth = 2;
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke(); c.beginPath(); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); }
  }, repeat);
}
function chartTex() {
  return once('chart', () => tex(512, 420, (c, w, h) => {
    c.fillStyle = '#fbf6e6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = INK; c.font = 'bold 50px Georgia'; c.textAlign = 'center'; c.fillText('TAILS PER DAY', w / 2, 66);
    c.lineWidth = 6; c.beginPath(); c.moveTo(60, 100); c.lineTo(60, 370); c.lineTo(470, 370); c.stroke();
  }));
}

// ---- main world builder -----------------------------------------------------------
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
  const tagMesh = (parent, lines, w, h, x, y, z, bg = '#f5be32', fg = INK, o = {}) => {
    const p = new THREE.Group(), b = new Batch();
    b.box(flat(INK), w + 0.08, h + 0.08, 0.05, 0, 0, 0, { noEdge: true });
    b.plane(label(lines, { w: 900, h: Math.round(900 * h / w), bg, fg, ...o }), w, h, 0, 0, 0.03);
    p.add(b.build({ cast: false }));
    p.position.set(x, y, z);
    parent.add(p);
    return p;
  };

  // people
  const suit = { skin: '#f6dfc6', jacket: '#f1ead8', tie: '#b5452f', hat: 'bowler', hatColor: '#efe6cf', limb: '#3a3540' };
  const officialHappy = makeSet({ ...suit, hair: '#6a4a30', eye: 'happy', look: -0.5, seed: 11 });
  const officialSmug = makeSet({ ...suit, hair: '#6a4a30', eye: 'smug', look: -0.5, seed: 11 });
  const officialWide = makeSet({ ...suit, hair: '#6a4a30', eye: 'wide', look: -0.5, seed: 11 });
  const clerkSet = makeSet({ skin: '#f4dcc0', hair: '#3a2c24', jacket: '#e9e0c8', tie: '#2f6f6a', glasses: true, eye: 'calm', look: -0.6, seed: 21 });
  const inspectorSet = makeSet({ ...suit, hair: '#3f3028', tie: '#2f5677', eye: 'wide', glasses: true, look: 0.6, seed: 31 });
  const ladySet = makeSet({ skin: '#f8e2cc', hair: '#8a5a34', jacket: '#d98aa0', tie: '#f1ead8', eye: 'wide', look: -0.6, seed: 41 });
  const townA = makeSet({ skin: '#ecc9a0', hair: '#2b2428', jacket: '#7a5a3c', tie: '#7a5a3c', eye: 'happy', look: 0.6, seed: 51 });
  const townB = makeSet({ skin: '#eccba4', hair: '#2b2428', jacket: '#3f5f86', tie: '#3f5f86', eye: 'smug', look: 0.6, seed: 52 });
  const townC = makeSet({ skin: '#e8c59c', hair: '#2b2428', jacket: '#5c7a4c', tie: '#5c7a4c', hat: 'cap', hatColor: '#4a4036', eye: 'calm', look: -0.6, seed: 53 });
  const catcherSet = makeSet({ skin: '#ecc9a0', hair: '#2b2428', jacket: '#4a5560', tie: '#4a5560', hat: 'cap', hatColor: '#3a424c', eye: 'stern', look: 0.6, seed: 61 });
  const catcherSet2 = makeSet({ skin: '#e8c59c', hair: '#2b2428', jacket: '#56503e', tie: '#56503e', hat: 'cap', hatColor: '#3f3a2c', eye: 'calm', look: -0.6, seed: 62 });

  // =============================================================================
  // OFFICE (x = 0)
  // =============================================================================
  const OF = place('office');
  const JX = 0.95;
  {
    const B = new Batch();
    const wall = toonMap(plasterTex('#e6d2a2', 5)), wood = toonMap(woodTex('#7a5234', 4, 3)), woodL = toonMap(woodTex('#a9794d', 6, 2));
    B.box(toonMap(tileTex('#d9c9a8', '#b98a62', 6, [6, 5])), 11.2, 0.2, 9.5, 1.2, -0.1, 1.2, { noEdge: true });
    B.box(wall, 11.2, 4.2, 0.3, 1.2, 2.1, -1.65, { noEdge: true });
    B.box(wall, 0.3, 4.2, 9.5, -4.4, 2.1, 1.2, { noEdge: true });
    B.box(wall, 0.3, 4.2, 9.5, 6.8, 2.1, 1.2, { noEdge: true });
    B.box(toon('#f1e8d2'), 11.2, 0.2, 9.5, 1.2, 4.3, 1.2, { noEdge: true });
    B.box(wood, 11.0, 0.9, 0.08, 1.2, 0.45, -1.48, { noEdge: true }); // dado panel
    B.box(wood, 11.0, 0.1, 0.12, 1.2, 0.95, -1.46, { noEdge: true });
    for (const z of [-0.6, 2.0]) B.box(wood, 11.2, 0.24, 0.3, 1.2, 4.08, z, { noEdge: true });
    // shuttered windows
    for (const x of [-2.9, 4.9]) {
      B.box(flat('#bfe6f5'), 1.1, 1.7, 0.04, x, 2.2, -1.48, { noEdge: true });
      for (const s of [-1, 1]) {
        B.box('#3f8a6a', 0.56, 1.8, 0.07, x + s * 0.86, 2.2, -1.44, { ry: s * 0.25, hull: 0.012 });
        for (let i = 0; i < 7; i++) B.box('#2f6f55', 0.46, 0.03, 0.03, x + s * 0.86, 1.5 + i * 0.23, -1.39, { ry: s * 0.25, noEdge: true });
      }
      B.box(wood, 1.3, 0.1, 0.16, x, 1.3, -1.42, { hull: 0.012 });
    }
    // the counter
    B.box(woodL, 3.8, 0.1, 0.72, 0, 1.0, 0, { hull: 0.02 });
    B.box(wood, 3.6, 0.95, 0.5, 0, 0.475, 0, { hull: 0.02 });
    for (const x of [-1.2, 0, 1.2]) B.box(woodL, 0.9, 0.6, 0.03, x, 0.5, 0.26, { noEdge: true });
    // brass scale, ledger, ink, coin stack
    B.box('#3a2c24', 0.42, 0.05, 0.3, -0.25, 1.075, -0.08, { ry: 0.1, hull: 0.008, noEdge: true });
    B.box('#fbf6e6', 0.38, 0.02, 0.26, -0.25, 1.11, -0.08, { ry: 0.1, noEdge: true });
    B.cyl('#2b2a30', 0.04, 0.05, 0.07, -0.62, 1.085, -0.15, { seg: 8, hull: 0.008 });
    for (let i = 0; i < 6; i++) B.cyl('#e8b53a', 0.05, 0.05, 0.016, 0.42 + (i % 2) * 0.005, 1.058 + i * 0.016, -0.14, { seg: 10, noEdge: true });
    B.cyl('#e8b53a', 0.05, 0.05, 0.016, 0.53, 1.058, -0.1, { seg: 10, hull: 0.006, noEdge: true });
    // pendant lamps, filing shelves
    for (const x of [-0.6, 2.4]) { B.cyl('#2b2a30', 0.012, 0.012, 0.8, x, 3.7, 0.9, { seg: 5, noEdge: true }); B.cyl('#2f6f6a', 0.1, 0.38, 0.22, x, 3.25, 0.9, { seg: 14, hull: 0.012 }); B.sph(flat('#fff0b8'), 0.11, x, 3.16, 0.9); }
    B.box(wood, 1.5, 2.6, 0.45, -2.9, 1.3, -1.2, { hull: 0.02 });
    const r = rng(5);
    for (let s = 0; s < 4; s++) for (let i = 0; i < 6; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354', '#2f6f6a'][Math.floor(r() * 4)], 0.2, 0.42 + r() * 0.1, 0.3, -3.5 + i * 0.24, 0.45 + s * 0.62, -1.08, { noEdge: true });
    // notice-board stand (the notice itself is animated)
    for (const dx of [-0.6, 0.6]) B.box(wood, 0.08, 2.5, 0.08, 3.7 + dx, 1.25, 0.12, { hull: 0.012 });
    B.box(wood, 1.5, 1.7, 0.06, 3.7, 1.7, 0.16, { hull: 0.015 });
    OF.add(B.build());
  }
  // wall sign (comes down at the end)
  const wallSign = tagMesh(OF, ['1 CENT PER TAIL'], 2.3, 0.6, 0.2, 2.45, -1.42, '#f5be32');
  // chart with bars that grow
  const chartG = new THREE.Group();
  {
    const b = new Batch();
    b.box(toonMap(woodTex('#7a5234', 4, 1)), 1.26, 1.06, 0.05, 0, 0, -0.03, { hull: 0.012 });
    b.plane(new THREE.MeshBasicMaterial({ map: chartTex() }), 1.2, 1.0, 0, 0, 0);
    chartG.add(b.build({ cast: false }));
    chartG.position.set(2.05, 2.5, -1.44);
    OF.add(chartG);
  }
  const bars = [0.1, 0.16, 0.26, 0.4, 0.58].map((h, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1, 0.02), flat('#e8392c'));
    m.position.set(-0.36 + i * 0.19, -0.38, 0.015);
    chartG.add(m);
    return { m, h };
  });
  // the jar of tails
  const jar = new THREE.Group();
  const jarTails = new THREE.Group();
  {
    const b = new Batch();
    b.cyl('#b98a54', 0.185, 0.185, 0.04, 0, 0.46, 0, { seg: 16, hull: 0.01 });
    b.cyl('#a8dcec', 0.18, 0.18, 0.015, 0, 0.008, 0, { seg: 16, noEdge: true });
    jar.add(b.build());
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.44, 18, 1, true), new THREE.MeshBasicMaterial({ color: '#d6f0f8', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }));
    glass.position.y = 0.22;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.176, 0.44, 18, 1, true), hullMat);
    rim.position.y = 0.22;
    const r = rng(8);
    for (let i = 0; i < 26; i++) {
      const t = looseTail(jarTails, 0.75);
      t.position.set((r() - 0.5) * 0.2, 0.03 + (i / 26) * 0.36, (r() - 0.5) * 0.2);
      t.rotation.set(r() * 3, r() * 6.28, r() * 3);
    }
    jar.add(jarTails, rim, glass);
    jar.position.set(JX, 1.05, 0);
    OF.add(jar);
  }
  // the notice and its correction
  const notice = tagMesh(OF, ['REWARD', '1 CENT', 'PER RAT'], 1.3, 1.5, 3.7, 1.7, 0.21, '#fbf6e6');
  const tailOnly = tagMesh(OF, ['TAIL ONLY'], 1.2, 0.42, 3.7, 1.22, 0.27, '#e8392c', '#fff6e6');
  tailOnly.rotation.z = -0.07;
  // the smelly sack
  const sack = new THREE.Group();
  {
    const b = new Batch();
    b.sph(toonMap(mudTex('#9a7a4c', 3, [2, 2])), 0.36, 0, 0.3, 0, { sx: 1, sy: 0.9, sz: 0.9, ws: 12, hs: 9, hull: 0.02 });
    b.cyl('#7a5a34', 0.07, 0.13, 0.16, 0.04, 0.63, 0, { seg: 8, hull: 0.012 });
    sack.add(b.build());
    const tl = looseTail(sack, 1.0); tl.position.set(0.08, 0.7, 0.05); tl.rotation.z = -1.2;
    sack.position.set(1.85, 0, 1.0);
    OF.add(sack);
  }
  const stink = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 5, 12, 4.2), flat('#8fae4a'));
    OF.add(m);
    return m;
  });
  // coin and tail for the hook; rats along the counter; the last rat
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.018, 12), toon('#e8b53a'));
  coin.rotation.x = Math.PI / 2;
  OF.add(coin);
  const hookTail = looseTail(OF, 1.1);
  const counterRats = [0, 1, 2].map((i) => makeRat(OF, { col: i, s: 0.9 }));
  const lastRat = makeRat(OF, { tail: false, col: 1, s: 1.0 });

  const clerk = regChar(OF, makeCharacter(clerkSet), 0.3, 0, -0.75, 0, (t) => {
    const give = t < 5 ? smooth((t - W.paid) / 0.3) * (1 - smooth((t - W.coin - 0.4) / 0.4)) : 0;
    const reach = smooth((t - W.cancelled + 0.1) / 0.35) * (1 - smooth((t - W.cancelled - 0.8) / 0.4));
    const busy = t > 40 && t < 44 ? Math.sin(t * 9) * 0.04 : 0;
    clerk.pose({ hip: 0.006 * Math.sin(t * 2.2), head: reach > 0.3 ? 0.25 : -0.06,
      armL: reach > 0.05 ? { x: -0.25, y: lerp(1.0, 1.75, reach), bend: -1 } : { x: lerp(-0.25, -0.62, give), y: lerp(1.0, 1.25, give) + busy, bend: -1 },
      armR: reach > 0.05 ? { x: 0.2, y: lerp(1.0, 1.72, reach), bend: 1 } : { x: 0.3, y: 1.0 - busy, bend: 1 },
      mouth: 'smile', blink: Math.abs((t % 3.1) - 1.4) < 0.07 });
  });
  const custA = regChar(OF, makeCharacter(townA), -0.85, 0, 0.45, 0.25, (t) => {
    const give = t < 5 ? smooth((t - W.ratTail + 0.25) / 0.3) * (1 - smooth((t - W.ratTail - 0.5) / 0.4)) : (t > 40 && t < 44 ? 0.5 + 0.5 * Math.sin(t * 5) : 0);
    custA.g.visible = t < 5 || (t > 40.2 && t < 50);
    custA.pose({ hip: 0.006 * Math.sin(t * 2.4 + 1), head: 0.05,
      armR: { x: lerp(0.3, 0.6, give), y: lerp(1.0, 1.3, give), bend: 1 }, armL: { hang: -0.12 }, mouth: 'smile', blink: Math.abs((t % 2.7) - 1.1) < 0.07 });
  });
  const custB = regChar(OF, makeCharacter(townB), -1.4, 0, 0.62, 0.3, (t) => {
    custB.g.visible = t > 40.2 && t < 50;
    custB.pose({ hip: 0.01 * Math.abs(Math.sin(t * 3)), head: -0.05, armR: { x: 0.35, y: 1.15 + 0.03 * Math.sin(t * 4), bend: 1 }, armL: { hang: -0.12 }, mouth: 'smile', blink: Math.abs((t % 3.3) - 1.6) < 0.07 });
  });
  const custBTails = [0, 1, 2].map((i) => { const m = looseTail(custB.body, 1.0); m.position.set(0.36, 1.12, 0.03); m.rotation.z = -1.5 + i * 0.25; return m; });
  const flyTails = [0, 1, 2, 3, 4, 5].map(() => looseTail(OF, 1.0));
  // the official: smug with his notice, nose pinched at the sack, delighted at the counter
  const offPose = (c, t) => {
    const mv = smooth((t - W.poured + 0.1) / 0.9);
    c.g.position.set(lerp(2.6, 1.8, mv), 0, lerp(0.7, 0.8, mv));
    if (mv > 0 && mv < 1) { c.pose({ ...walkPose(t * 2.6), mouth: 'grin', blink: false }); return; }
    const present = smooth((t - W.anyone + 0.2) / 0.35) * (1 - smooth((t - W.messy + 0.5) / 0.3));
    const pinch = smooth((t - W.messy + 0.35) / 0.25) * (1 - smooth((t - W.handIn + 0.3) / 0.25));
    const slap = 1 - clamp01(Math.abs(t - W.tail + 0.25) / 0.3);
    const joy = smooth((t - W.delighted + 0.3) / 0.3);
    c.pose({ hip: 0.008 * Math.sin(t * 2.3) + 0.03 * joy * Math.abs(Math.sin(t * 8)), lean: -0.04 * present + 0.08 * pinch, head: 0.05 - 0.1 * pinch,
      armR: joy > 0.3 ? { x: 0.4, y: 1.7, bend: 1 } : slap > 0.1 || present > 0.3 ? { x: 0.6, y: 1.45 + 0.1 * slap, bend: 1 } : { hang: 0.14 },
      armL: joy > 0.3 ? { x: -0.4, y: 1.7, bend: -1 } : pinch > 0.3 ? { x: -0.06, y: 1.34, bend: -1 } : { hang: -0.14 },
      mouth: joy > 0.3 ? 'grin' : pinch > 0.3 ? 'o' : 'smile', blink: Math.abs((t % 2.9) - 1.3) < 0.07 });
  };
  const offSmug = regChar(OF, makeCharacter(officialSmug), 2.6, 0, 0.7, -0.15, (t) => offPose(offSmug, t));
  const offWide = regChar(OF, makeCharacter(officialWide), 2.6, 0, 0.7, -0.15, (t) => offPose(offWide, t));
  const offHappy = regChar(OF, makeCharacter(officialHappy), 2.6, 0, 0.7, -0.15, (t) => offPose(offHappy, t));
  anims.push((t) => {
    const mid = t > 31 && t < 44.5;
    const pinching = t > W.messy - 0.3 && t < W.handIn - 0.15, happy = t > W.poured - 0.1;
    offSmug.g.visible = mid && !pinching && !happy;
    offWide.g.visible = mid && pinching;
    offHappy.g.visible = mid && happy;
    sack.visible = mid;
    stink.forEach((m, i) => {
      m.visible = mid && t < W.poured;
      const u = ((t * 0.7 + i * 0.33) % 1);
      m.position.set(1.85 + Math.sin(t * 2 + i * 2) * 0.12, 0.8 + u * 0.7, 1.0);
      m.rotation.z = t * 2 + i;
      m.scale.setScalar(0.6 + u * 0.8);
    });
    // notice pops on "one cent", the correction slaps on "tail"
    let u = pop((t - W.oneCent + 0.4) / 0.3);
    notice.visible = mid && u > 0.01; notice.scale.setScalar(u);
    u = clamp01((t - W.tail + 0.3) / 0.16);
    tailOnly.visible = mid && u > 0;
    tailOnly.position.z = 0.27 + 0.5 * (1 - u) * (1 - u);
    tailOnly.scale.setScalar(1 + 0.3 * (1 - u));
    // hook: coin to the customer, tail to the jar
    u = clamp01((t - W.paid - 0.1) / 0.5);
    coin.visible = t < 5 && u > 0 && t < W.ratTail + 0.4;
    coin.position.lerpVectors(V3(-0.2, 1.3, -0.3), V3(-0.55, 1.28, 0.38), smooth(u));
    coin.position.y += 0.22 * Math.sin(Math.PI * u);
    coin.rotation.z = u * 9;
    u = clamp01((t - W.ratTail - 0.05) / 0.5);
    hookTail.visible = t < 5 && t > W.coin && u < 1;
    hookTail.position.lerpVectors(V3(-0.5, 1.3, 0.4), V3(JX, 1.55, 0), smooth(u));
    hookTail.position.y += 0.2 * Math.sin(Math.PI * u) - (u > 0.9 ? (u - 0.9) * 3 : 0);
    hookTail.rotation.z = -0.6 + u * 2;
    // jar level: half full in the hook, filling as tails pour in, full at the end
    const level = t < 5 ? 0.5 + 0.06 * smooth((t - W.ratTail - 0.5) / 0.2) : lerp(0.45, 1, smooth((t - W.poured + 0.2) / 1.8));
    jarTails.scale.set(1, level, 1);
    jar.scale.setScalar(1 + (t < 5 ? 0.06 * (1 - clamp01(Math.abs(t - W.ratTail - 0.55) / 0.15)) : 0));
    // tails flying from the queue into the jar
    flyTails.forEach((m, i) => {
      const k = clamp01((t - (W.poured - 0.15 + i * 0.3)) / 0.45);
      m.visible = k > 0 && k < 1;
      m.position.lerpVectors(V3(-0.5 - (i % 2) * 0.5, 1.3, 0.45), V3(JX, 1.55, 0), smooth(k));
      m.position.y += 0.35 * Math.sin(Math.PI * k);
      m.rotation.z = k * 5 + i;
    });
    custBTails.forEach((m) => { m.visible = true; });
    bars.forEach(({ m, h }, i) => { const k = smooth((t - W.poured - i * 0.28) / 0.3); m.visible = k > 0.01; m.scale.y = Math.max(0.001, h * k); m.position.y = -0.38 + h * k / 2; });
    // rats along the counter top on "more rats"
    counterRats.forEach((r, i) => {
      const x = 2.2 - (t - (W.moreRats - 0.55) - i * 0.28) * 3.4;
      r.g.visible = t < 5 && x < 2.0 && x > -2.0;
      scurry(r, t, x, 1.05, 0.2 + (i % 2) * 0.08, -1, i * 2);
    });
    // end: the sign comes down, a tailless rat hops up beside the jar
    u = smooth((t - W.cancelled) / 0.55);
    wallSign.position.y = 2.45 - 1.6 * u * u;
    wallSign.rotation.z = -0.5 * u;
    wallSign.visible = t < W.cancelled + 0.6;
    const hop = clamp01((t - W.payFor - 0.1) / 0.5);
    lastRat.g.visible = t > 60 && hop > 0;
    lastRat.g.position.set(lerp(1.95, 1.42, smooth(hop)), 1.05 + 0.3 * Math.sin(Math.PI * hop) - 0.4 * (1 - smooth(hop * 1.5)), 0.08);
    lastRat.g.rotation.y = Math.PI;
    lastRat.inner.rotation.z = hop >= 1 ? -0.28 + 0.03 * Math.sin(t * 9) : 0; // sits up and sniffs
    lastRat.inner.position.y = hop >= 1 ? 0.03 : 0;
  });

  // =============================================================================
  // HANOI STREET (x = 100): a cut block with the sewer in its front face
  // =============================================================================
  const ST = place('street');
  const FZ = 2.2; // front face of the block
  {
    const B = new Batch();
    // top surfaces
    B.box(toonMap(cobbleTex()), 40, 0.1, 5.0, 105, -0.05, -4.6, { noEdge: true });
    B.box(toonMap(stoneTex('#d9cdb0', 3, [16, 2])), 40, 0.14, 4.3, 105, -0.05, FZ - 2.15, { noEdge: true });
    B.box(toonMap(meadowTex('#6fa647', 5, [16, 3])), 40, 0.1, 7.0, 105, -0.05, -10.6, { noEdge: true });
    for (let x = 86; x <= 124; x += 2) B.box('#b9b2a2', 1.9, 0.12, 0.14, x, 0.02, -2.15, { noEdge: true }); // kerb
    // cut faces: soil above and below the tunnel
    const soil = toonMap(soilTex());
    B.box(soil, 40, 1.25, 0.5, 105, -0.73, FZ - 0.25, { noEdge: true });
    B.box(soil, 40, 1.2, 3.0, 105, -3.9, FZ - 1.5, { noEdge: true });
    B.box(toon('#4a3222'), 40, 4.4, 0.3, 105, -2.3, FZ - 3.2, { noEdge: true });
    B.box(toon('#5e3f2a'), 0.3, 4.4, 16.4, 84.9, -2.25, -6, { noEdge: true });
    B.box(toon('#5e3f2a'), 0.3, 4.4, 16.4, 125.1, -2.25, -6, { noEdge: true });
    // the brick sewer, open to the camera
    const arch = new THREE.CylinderGeometry(1.05, 1.05, 40, 22, 1, true, Math.PI / 2, Math.PI);
    arch.rotateZ(Math.PI / 2);
    B.add(arch, toonMap(brickTex('#a8604a', 3), { side: THREE.DoubleSide }), TM(105, -2.3, FZ - 0.1));
    B.box(toonMap(brickTex('#8f5240', 4)), 40, 0.16, 1.5, 105, -3.28, FZ - 0.85, { noEdge: true }); // floor ledge
    B.box(flat('#5f8f7a'), 40, 0.02, 0.7, 105, -3.19, FZ - 0.45, { noEdge: true }); // water channel
    for (let x = 88; x <= 122; x += 3.4) B.add(new THREE.TorusGeometry(1.05, 0.09, 6, 16, Math.PI), toonMap(brickTex('#8f5240', 5)), TM(x, -2.3, FZ - 0.08, { ry: Math.PI / 2, rx: 0 }));
    // the big table the block stands on
    B.box(toon('#3d5f6e'), 120, 0.3, 60, 105, -4.65, 10, { noEdge: true });
    // HANOI 1902 post
    const wood = toonMap(woodTex('#7a5234', 4, 1));
    B.box(wood, 0.14, 2.5, 0.14, 95.5, 1.25, 0.5, { hull: 0.02 });
    B.box(flat(INK), 2.0, 0.78, 0.06, 95.5, 2.0, 0.6, { noEdge: true });
    B.plane(label(['HANOI 1902'], { w: 900, h: 330, bg: '#efe2c0' }), 1.9, 0.68, 95.5, 2.0, 0.64);
    // flagpole with the tricolour
    B.cyl('#e9e2d0', 0.05, 0.07, 6.2, 99.4, 3.1, -7.4, { seg: 8, hull: 0.02 });
    [['#2f5fa8', 0], ['#fbf6e6', 1], ['#d8402f', 2]].forEach(([c, i]) => B.box(c, 0.62, 1.2, 0.04, 99.76 + i * 0.62, 5.5, -7.4, { noEdge: true }));
    B.box(flat(INK), 1.92, 1.26, 0.02, 100.38, 5.5, -7.43, { noEdge: true });
    // lamps, benches, planters
    for (const x of [91.5, 104.5, 115.5]) lampPost(B, x, 0, -2.6, 3.2);
    for (const x of [93, 113.6, 121]) { B.box(toonMap(stoneTex('#c9bfa6', 6)), 0.9, 0.5, 0.9, x, 0.25, -1.4, { hull: 0.02 }); B.sph('#3a8b45', 0.5, x, 0.85, -1.4, { ws: 10, hs: 8, hull: 0.02 }); B.sph('#94cc44', 0.3, x - 0.2, 1.12, -1.25, { ws: 8, hs: 6 }); }
    // manhole with its lid beside it
    B.cyl(flat('#1f1a20'), 0.46, 0.46, 0.02, 99.7, 0.035, -0.8, { seg: 18, noEdge: true });
    B.cyl(toonMap(ironTex('#55606a', 4)), 0.54, 0.54, 0.05, 99.7, 0.03, -0.8, { seg: 18, hull: 0.012 });
    B.cyl(flat('#1f1a20'), 0.44, 0.44, 0.06, 99.7, 0.035, -0.8, { seg: 18, noEdge: true });
    B.cyl(toonMap(ironTex('#55606a', 4)), 0.5, 0.5, 0.07, 98.5, 0.06, -1.5, { seg: 18, hull: 0.012, rz: 0.08 });
    // tally board
    for (const dx of [-0.85, 0.85]) B.box(wood, 0.1, 2.5, 0.1, 101.8 + dx, 1.25, -0.42, { hull: 0.015 });
    B.box(wood, 2.1, 1.5, 0.06, 101.8, 1.75, -0.36, { hull: 0.015 });
    B.plane(label(['RATS KILLED', '12 JUNE 1902', ' ', ' '], { w: 900, h: 620, bg: '#fbf6e6' }), 1.95, 1.35, 101.8, 1.75, -0.32);
    // iron drain pipe from the sewer up to the bathroom
    B.cyl(toonMap(ironTex('#6f7a84', 6)), 0.2, 0.2, 1.5, 109, -0.6, FZ + 0.22, { seg: 12, hull: 0.015 });
    B.cyl(toonMap(ironTex('#55606a', 6)), 0.25, 0.25, 0.1, 109, -1.3, FZ + 0.22, { seg: 12, hull: 0.012 });
    // bathroom cutaway (x 107..111.2, open to the camera)
    const tile = toonMap(tileTex('#f4f8fb', '#8fc4dc', 6, [3, 2]));
    B.box(toonMap(tileTex('#f4f8fb', '#3f6f93', 6, [3, 2.6])), 4.2, 0.08, 3.6, 109.1, 0.07, FZ - 1.8, { noEdge: true });
    B.box(tile, 4.2, 3.0, 0.14, 109.1, 1.5, FZ - 3.6, { noEdge: true });
    B.box(tile, 0.14, 3.0, 3.6, 107.0, 1.5, FZ - 1.8, { noEdge: true });
    B.box(tile, 0.14, 3.0, 3.6, 111.2, 1.5, FZ - 1.8, { noEdge: true });
    B.box(toonMap(plasterTex('#f0dfb8', 4)), 4.5, 0.2, 3.8, 109.1, 3.1, FZ - 1.8, { hull: 0.02 });
    B.box('#b5452f', 4.9, 0.14, 4.2, 109.1, 3.27, FZ - 1.8, { hull: 0.02 });
    B.box('#f4f8fb', 1.9, 0.62, 0.85, 108.1, 0.42, FZ - 2.95, { hull: 0.03 }); // bathtub
    B.box('#cfe9f5', 1.7, 0.05, 0.66, 108.1, 0.72, FZ - 2.95, { noEdge: true });
    B.cyl('#e0b354', 0.03, 0.03, 0.4, 107.35, 0.95, FZ - 2.95, { seg: 6 });
    B.box(flat('#bfe6f5'), 0.9, 0.9, 0.04, 110.2, 2.0, FZ - 3.5, { noEdge: true }); // window
    B.box(toonMap(woodTex('#7a5234', 4, 1)), 1.0, 0.08, 0.08, 110.2, 2.0, FZ - 3.46, { noEdge: true });
    B.box(toonMap(woodTex('#7a5234', 4, 1)), 0.08, 1.0, 0.08, 110.2, 2.0, FZ - 3.46, { noEdge: true });
    B.cyl(flat('#1f1a20'), 0.2, 0.2, 0.02, 109, 0.12, FZ - 0.25, { seg: 12, noEdge: true }); // floor drain
    // chair the lady stands on
    const cw = toonMap(woodTex('#a9794d', 6, 1));
    B.box(cw, 0.6, 0.06, 0.55, 110.25, 0.62, FZ - 1.6, { hull: 0.012 });
    for (const dx of [-0.25, 0.25]) for (const dz of [-0.22, 0.22]) B.box(cw, 0.06, 0.55, 0.06, 110.25 + dx, 0.36, FZ - 1.6 + dz, { noEdge: true });
    B.box(cw, 0.6, 0.7, 0.06, 110.25, 1.0, FZ - 1.86, { hull: 0.012 });
    ST.add(B.build());
    // villas along the far side of the street
    [[91.5, 3, '#f0dca6'], [101.5, 5, '#f4e6c0'], [111.5, 7, '#efd39a'], [121, 9, '#f4e6c0']].forEach(([x, seed, col]) => {
      const v = building({ W: 8.4, D: 6, floors: 2, brick: col, trim: '#fbf6e6', dark: '#3f8a6a', seed, doorColor: '#3f8a6a', litRatio: 0.1 });
      v.position.set(x, 0, -11.2);
      ST.add(v);
    });
    const T = new Batch();
    for (const [x, s] of [[96.5, 21], [107, 22], [117, 23], [87, 24]]) canopyTree(ST, T, x, 0, -7.6, { h: 4.6, seed: s, leanX: ((s % 3) - 1) * 0.4, canopyScale: 3.2 });
    // far hills
    for (const [dx, r] of [[-20, 40], [12, 48], [44, 42]]) T.sph('#a9c79a', r, 105 + dx, -r * 0.8, -70, { ws: 16, hs: 9 });
    ST.add(T.build());
    foregroundCanopy(ST, 93.6, 4.5, 3.4, { scale: 3.0, seed: 33 });
  }
  const tallyNum = tagMesh(ST, ['20,114'], 1.7, 0.62, 101.8, 1.45, -0.27, '#e8392c', '#fff6e6');
  const plagueTag = tagMesh(ST, ['PLAGUE'], 1.6, 0.56, 108.5, 2.35, FZ - 3.5, '#e8392c', '#fff6e6');
  // rats in the sewer (always running while the camera is below), a nest, climbers, bathroom invaders, the tailless ones
  const sewerRats = Array.from({ length: 14 }, (_, i) => makeRat(ST, { col: i, s: 0.95 + (i % 3) * 0.12 }));
  const nestG = new THREE.Group();
  {
    const b = new Batch();
    const r = rng(4);
    for (let i = 0; i < 16; i++) b.box(i % 2 ? '#d9b86a' : '#c4a052', 0.5 + r() * 0.3, 0.035, 0.05, (r() - 0.5) * 0.5, 0.05 + r() * 0.12, (r() - 0.5) * 0.4, { ry: r() * 3, rz: (r() - 0.5) * 0.5, noEdge: true });
    nestG.add(b.build());
    nestG.position.set(107.6, -3.2, FZ - 0.95);
    ST.add(nestG);
  }
  const nestRats = Array.from({ length: 7 }, (_, i) => makeRat(nestG, { col: i + 1, s: i === 0 ? 1.15 : 0.5 }));
  const climbers = [0, 1, 2, 3].map((i) => makeRat(ST, { col: i + 2, s: 0.9 }));
  const bathRats = [0, 1, 2, 3, 4].map((i) => makeRat(ST, { col: i, s: 0.95 }));
  const streetRats = [0, 1, 2, 3, 4, 5].map((i) => makeRat(ST, { col: i + 1, s: 1.0 }));
  const taillessRats = [0, 1, 2, 3, 4].map((i) => makeRat(ST, { col: i, s: 1.15, tail: false }));
  const lady = regChar(ST, makeCharacter(ladySet), 110.25, 0.65, FZ - 1.6, 0, (t) => {
    const scared = smooth((t - W.climbed - 0.5) / 0.3);
    lady.pose({ hip: 0.03 * scared * Math.abs(Math.sin(t * 11)), lean: 0.05 * Math.sin(t * 9) * scared, head: -0.1,
      armR: { x: 0.4, y: lerp(1.0, 1.75, scared), bend: 1 }, armL: { x: -0.4, y: lerp(1.0, 1.72, scared), bend: -1 },
      legs: scared > 0.5 ? { L: { x: -0.08, y: 0.1 * Math.max(0, Math.sin(t * 11)) }, R: { x: 0.1, y: 0.1 * Math.max(0, -Math.sin(t * 11)) } } : null,
      mouth: scared > 0.4 ? 'open' : 'smile', blink: false });
  });
  // rat catchers with lanterns and sacks
  const lantern = () => { const b = new Batch(); b.box(flat('#ffe27a'), 0.12, 0.16, 0.12, 0, -0.1, 0, { hull: 0.012 }); b.box('#2b2a30', 0.15, 0.03, 0.15, 0, 0, 0, { noEdge: true }); b.box('#2b2a30', 0.15, 0.03, 0.15, 0, -0.2, 0, { noEdge: true }); return b.build(); };
  const sackSmall = () => { const b = new Batch(); b.sph(toonMap(mudTex('#9a7a4c', 3, [2, 2])), 0.2, 0, -0.16, 0, { sx: 0.9, sy: 1.2, sz: 0.8, ws: 10, hs: 8, hull: 0.015 }); return b.build(); };
  const catch1 = regChar(ST, makeCharacter(catcherSet), 98.75, 0.02, -0.55, 0.2, (t) => {
    catch1.pose({ hip: 0.008 * Math.sin(t * 2.2), head: 0.12, armR: { x: 0.45, y: 1.3 + 0.03 * Math.sin(t * 3), bend: 1 }, armL: { x: -0.3, y: 0.85, bend: -1 }, mouth: 'smile', blink: Math.abs((t % 3) - 1.3) < 0.07 });
  });
  { const l = lantern(); l.position.set(0.47, 1.28, 0.04); catch1.body.add(l); const s = sackSmall(); s.position.set(-0.32, 0.86, 0.03); catch1.body.add(s); }
  const catch2 = regChar(ST, makeCharacter(catcherSet2), 100.7, 0.02, -0.7, -0.2, (t) => {
    const go = smooth((t - W.sent + 0.55) / 0.6), down = smooth((t - W.sent - 0.05) / 0.9);
    catch2.g.position.set(lerp(100.75, 99.7, go), 0.02 - 1.9 * down, lerp(-0.6, -0.8, go));
    catch2.g.visible = down < 0.98;
    if (go > 0 && go < 1) { catch2.pose({ ...walkPose(t * 2.6), mouth: 'smile', blink: false }); return; }
    catch2.pose({ hip: 0.008 * Math.sin(t * 2.5), head: -0.1, armL: { x: -0.42, y: 1.25, bend: -1 }, armR: { x: 0.3, y: 0.9, bend: 1 }, mouth: 'smile', blink: false });
  });
  { const l = lantern(); l.position.set(-0.44, 1.22, 0.04); catch2.body.add(l); }
  // shot 7: the official on the pavement
  const offStreet = regChar(ST, makeCharacter(officialWide), 118.0, 0.02, 0.2, 0, (t) => {
    const see = smooth((t - W.notice) / 0.3);
    offStreet.pose({ hip: 0.008 * Math.sin(t * 2.2), lean: 0.05 * see, head: -0.2 * see, armR: { x: 0.4, y: lerp(0.8, 1.3, see), bend: 1 }, armL: { x: -0.4, y: lerp(0.8, 1.25, see), bend: -1 }, mouth: see > 0.5 ? 'o' : 'smile', blink: false });
  });
  anims.push((t) => {
    // sewer traffic: rats loop along the ledge in both directions
    sewerRats.forEach((r, i) => {
      const dir = i % 3 === 0 ? -1 : 1, sp = 2.2 + (i % 4) * 0.5, span = 30;
      const u = ((t * sp + i * 2.3) % span + span) % span;
      const x = dir > 0 ? 90 + u : 120 - u;
      r.g.visible = t > 8 && t < 32;
      scurry(r, t, x, -3.2, FZ - 0.55 - (i % 3) * 0.3, dir, i);
    });
    nestRats.forEach((r, i) => {
      const k = i === 0 ? 1 : pop((t - W.bred + 0.2 - i * 0.12) / 0.25);
      r.g.visible = k > 0.01;
      r.g.scale.setScalar(k);
      const a = i * 1.1;
      r.g.position.set(i === 0 ? -0.1 : 0.25 * Math.cos(a) + 0.12, 0.12 + (i === 0 ? 0 : 0.02 * Math.abs(Math.sin(t * 9 + i))), i === 0 ? -0.05 : 0.22 * Math.sin(a) + 0.1);
      r.g.rotation.y = i === 0 ? 0.3 : a + Math.sin(t * 3 + i) * 0.4;
    });
    // up the pipe on "climbed", out over the bathroom floor
    climbers.forEach((r, i) => {
      const u = clamp01((t - (W.climbed - 0.35) - i * 0.22) / 0.75);
      r.g.visible = u > 0 && u < 1;
      r.g.position.set(109 + (i % 2 ? 0.08 : -0.08), lerp(-2.6, 0.0, u), FZ + 0.46);
      r.g.rotation.set(0, 0, Math.PI / 2);
      r.inner.rotation.z = Math.sin(t * 17 + i) * 0.1;
    });
    bathRats.forEach((r, i) => {
      const t0 = W.climbed + 0.35 + i * 0.22, dt = t - t0;
      r.g.visible = dt > 0 && t < 22;
      if (dt <= 0) return;
      const a = dt * 3.2 + i * 1.3, rad = Math.min(1.0, 0.25 + dt * 0.9) * (0.7 + (i % 3) * 0.15);
      const x = 109.4 + rad * Math.cos(a) * 1.25, z = FZ - 1.2 + rad * Math.sin(a) * 0.75;
      scurry(r, t, x, 0.11, z, 1, i);
      r.g.rotation.y = -a - Math.PI / 2;
    });
    let u = pop((t - W.plague) / 0.3);
    plagueTag.visible = u > 0.01 && t < 32; plagueTag.scale.setScalar(u * (1 + 0.04 * Math.sin(t * 8)));
    u = pop((t - W.n20k) / 0.25);
    tallyNum.visible = u > 0.01; tallyNum.scale.setScalar(u);
    // "it was not enough": rats run past the tally board
    streetRats.forEach((r, i) => {
      const x = 97.5 + (t - (W.notEnough - 0.9) - i * 0.3) * 3.0;
      r.g.visible = t > 20 && t < 32 && x > 97.6 && x < 107;
      scurry(r, t, x, 0.03, 0.55 + (i % 3) * 0.35, 1, i * 1.7);
    });
    // shot 7: live rats, no tails
    taillessRats.forEach((r, i) => {
      const x = 120.6 - (t - (W.notice - 0.15) - i * 0.55) * 2.0;
      r.g.visible = t > 43 && t < 48 && x < 120.4 && x > 115;
      scurry(r, t, x, 0.03, 0.95 + (i % 2) * 0.3, -1, i * 2.1);
    });
  });

  // =============================================================================
  // BACK ALLEY (x = 200)
  // =============================================================================
  const AL = place('alley');
  const NX = 202.35, NZ = 0.4;
  {
    const B = new Batch();
    B.box(toonMap(mudTex('#b59a72', 4, [5, 4])), 26, 0.2, 18, 200, -0.1, 0, { noEdge: true });
    const ochre = toonMap(plasterTex('#e2c27c', 6)), brick = toonMap(brickTex('#b8705a', 7));
    B.box(ochre, 9, 6, 0.4, 197.2, 3, -1.8, { noEdge: true });
    B.box(brick, 8, 6, 0.4, 205.6, 3, -2.6, { noEdge: true });
    B.box(brick, 9, 0.9, 0.44, 197.2, 0.45, -1.78, { noEdge: true });
    B.box(toon('#8f4a3a'), 9.4, 0.3, 1.0, 197.2, 6.1, -1.6, { hull: 0.03 });
    B.box(toon('#8f4a3a'), 8.4, 0.3, 1.0, 205.6, 6.1, -2.4, { hull: 0.03 });
    // shuttered window, a door, a drainpipe
    B.box(flat('#3a4a52'), 1.0, 1.4, 0.04, 198.2, 2.7, -1.58, { noEdge: true });
    for (const s of [-1, 1]) B.box('#3f8a6a', 0.52, 1.5, 0.07, 198.2 + s * 0.78, 2.7, -1.54, { ry: s * 0.3, hull: 0.012 });
    B.box(toonMap(woodTex('#6a4a34', 12, 2)), 1.1, 2.2, 0.1, 204.6, 1.1, -2.36, { hull: 0.02 });
    B.cyl(toonMap(ironTex('#6f7a84', 6)), 0.08, 0.08, 6, 201.5, 3, -2.3, { seg: 8, hull: 0.012 });
    // clothes line
    B.box('#3a3540', 9.5, 0.02, 0.02, 201, 3.9, -0.9, { rz: 0.03, noEdge: true });
    [['#fbf6e6', 198.6], ['#d98aa0', 199.7], ['#3f5f86', 202.4], ['#fbf6e6', 203.5]].forEach(([c, x]) => B.box(c, 0.7, 0.8, 0.03, x, 3.45, -0.9, { hull: 0.012, noEdge: true }));
    for (const [x, z, s] of [[198.0, -0.9, 0.8], [198.7, -1.1, 0.6], [204.3, -1.4, 0.9]]) crate(B, x, 0, z, s, 0.2);
    barrel(B, 197.2, 0, -0.9, 1.1);
    barrel(B, 205.4, 0, -1.6, 1.0);
    // straw nest
    const r = rng(14);
    for (let i = 0; i < 26; i++) B.box(i % 2 ? '#d9b86a' : '#c4a052', 0.5 + r() * 0.4, 0.04, 0.06, NX + (r() - 0.5) * 0.7, 0.04 + r() * 0.1, NZ + (r() - 0.5) * 0.5, { ry: r() * 3, rz: (r() - 0.5) * 0.4, noEdge: true });
    AL.add(B.build());
    foregroundCanopy(AL, 197.8, 4.3, 2.6, { scale: 2.6, seed: 36 });
  }
  const heldRat = makeRat(AL, { col: 0, s: 1.25 });
  const cutTail = looseTail(AL, 1.25);
  const snips = new THREE.Group();
  { const b = new Batch(); for (const a of [0.35, -0.35]) b.box('#c3ccd4', 0.035, 0.32, 0.015, 0, 0.12, 0, { rz: a, hull: 0.006, noEdge: true }); b.sph('#b5452f', 0.04, -0.05, -0.04, 0, {}); b.sph('#b5452f', 0.04, 0.05, -0.04, 0, {}); snips.add(b.build()); AL.add(snips); }
  const babies = Array.from({ length: 10 }, (_, i) => makeRat(AL, { col: i, s: 0.5 }));
  const hunter = regChar(AL, makeCharacter(townC), 200.0, 0, 0.0, 0, (t) => {
    const cut = 1 - clamp01(Math.abs(t - W.cut - 0.1) / 0.25), let_ = smooth((t - W.letGo) / 0.3);
    hunter.pose({ hip: -0.02 + 0.006 * Math.sin(t * 2.3), lean: 0.05 * let_, head: -0.1,
      armL: { x: lerp(-0.42, -0.5, let_), y: lerp(1.15, 0.75, let_), bend: -1 }, armR: { x: lerp(0.3, -0.05, cut) + 0.2 * let_, y: lerp(1.05, 1.12, cut) + 0.45 * let_, bend: 1 },
      mouth: let_ > 0.5 ? 'grin' : 'smile', blink: Math.abs((t % 2.8) - 1.3) < 0.07 });
  });
  anims.push((t) => {
    // the rat: held up, snipped on "cut", dropped on "let it go", runs to the nest
    const snipped = t > W.cut + 0.1, drop = clamp01((t - W.letGo) / 0.3), run = clamp01((t - W.letGo - 0.3) / 0.9);
    heldRat.tail.visible = !snipped;
    if (drop <= 0) {
      heldRat.g.position.set(199.55, 1.12 + 0.02 * Math.sin(t * 12), 0.12);
      heldRat.g.rotation.set(0, Math.PI, 0);
      heldRat.inner.rotation.z = 0.2 * Math.sin(t * 14);
    } else if (run <= 0) {
      heldRat.g.position.set(199.5, lerp(0.75, 0.03, drop * drop), 0.3);
      heldRat.g.rotation.set(0, 0, 0);
    } else scurry(heldRat, t, lerp(199.5, NX - 0.45, smooth(run)), 0.03, lerp(0.3, NZ, run), 1, 0);
    const k = clamp01((t - W.cut - 0.1) / 0.5);
    cutTail.visible = snipped;
    cutTail.position.lerpVectors(V3(199.9, 1.14, 0.14), V3(200.4, 1.55, 0.1), smooth(k));
    cutTail.rotation.z = -1.2 + 0.25 * Math.sin(t * 6);
    snips.visible = t > W.caught + 0.2 && t < W.letGo + 0.1;
    const c = 1 - clamp01(Math.abs(t - W.cut - 0.1) / 0.25);
    snips.position.set(lerp(200.3, 199.92, c), 1.06 + 0.08 * c, 0.16);
    snips.rotation.z = 1.2;
    snips.scale.set(1, 1 - 0.5 * c, 1);
    babies.forEach((r, i) => {
      const at = i < 3 ? 0 : W.breed + (i - 3) * 0.2, u = i < 3 ? 1 : pop((t - at) / 0.25);
      r.g.visible = u > 0.01;
      r.g.scale.setScalar(u);
      const a = i * 0.63 + 0.3, rad = 0.2 + (i % 3) * 0.14;
      r.g.position.set(NX + rad * Math.cos(a) * 1.3, 0.12 + 0.025 * Math.abs(Math.sin(t * 10 + i)), NZ + rad * Math.sin(a) * 0.8);
      r.g.rotation.y = a * 2 + 0.5 * Math.sin(t * 3 + i);
    });
  });

  // =============================================================================
  // CITY LIMIT AND RAT FARM (x = 300)
  // =============================================================================
  const FM = place('farm');
  function cageInto(B, x, y, z, s = 1) {
    const iron = '#55606a';
    B.box(toonMap(woodTex('#8a6440', 6, 1)), 0.62 * s, 0.05 * s, 0.46 * s, x, y + 0.025 * s, z, { hull: 0.01 });
    B.box(toonMap(woodTex('#8a6440', 6, 1)), 0.62 * s, 0.05 * s, 0.46 * s, x, y + 0.42 * s, z, { hull: 0.01 });
    for (let i = 0; i < 7; i++) for (const dz of [-0.21, 0.21]) B.box(iron, 0.02 * s, 0.38 * s, 0.02 * s, x + (-0.28 + i * 0.093) * s, y + 0.22 * s, z + dz * s, { noEdge: true });
    for (const dx of [-0.29, 0.29]) for (let i = 0; i < 4; i++) B.box(iron, 0.02 * s, 0.38 * s, 0.02 * s, x + dx * s, y + 0.22 * s, z + (-0.14 + i * 0.093) * s, { noEdge: true });
  }
  const cart = new THREE.Group();
  const cartRats = [];
  {
    const B = new Batch();
    B.box(toonMap(meadowTex('#7fb04c', 7, [14, 9])), 60, 0.2, 40, 303, -0.1, -4, { noEdge: true });
    B.box(toonMap(mudTex('#c9aa7a', 5, [10, 2])), 60, 0.04, 4.2, 303, 0.02, 0.6, { noEdge: true }); // dirt road
    for (const [dx, r] of [[-24, 36], [6, 44], [34, 38]]) B.sph('#a9c79a', r, 303 + dx, -r * 0.8, -60, { ws: 16, hs: 9 });
    // city-limit post, a low wall, a striped barrier raised
    const wood = toonMap(woodTex('#7a5234', 4, 1));
    B.box(wood, 0.14, 2.7, 0.14, 297.0, 1.35, -1.0, { hull: 0.02 });
    B.box(flat(INK), 1.9, 0.9, 0.06, 297.0, 2.3, -0.92, { noEdge: true });
    B.plane(label(['HANOI', 'CITY LIMIT'], { w: 900, h: 420, bg: '#efe2c0' }), 1.8, 0.8, 297.0, 2.3, -0.88);
    B.box(toonMap(plasterTex('#e2c27c', 6)), 6.5, 1.3, 0.5, 293.6, 0.65, -1.7, { hull: 0.02 });
    B.box(toonMap(plasterTex('#e2c27c', 6)), 0.8, 2.6, 0.8, 296.4, 1.3, -1.9, { hull: 0.02 });
    B.box('#b5452f', 1.0, 0.16, 1.0, 296.4, 2.68, -1.9, { hull: 0.02 });
    // the shed: posts, slanted thatch roof, bamboo back wall, pens
    const SX = 306.2;
    for (const dx of [-2.3, 2.3]) for (const dz of [-1.6, 1.0]) B.box(wood, 0.16, dz < 0 ? 2.5 : 3.0, 0.16, SX + dx, (dz < 0 ? 2.5 : 3.0) / 2, dz, { hull: 0.02 });
    B.box(toonMap(woodTex('#c9a85a', 9, 8)), 5.4, 0.16, 3.4, SX, 2.95, -0.3, { rx: 0.19, hull: 0.03 });
    B.box(toonMap(woodTex('#b9a06a', 11, 10)), 4.7, 2.3, 0.08, SX, 1.15, -1.62, { noEdge: true });
    for (let row = 0; row < 2; row++) for (let i = 0; i < 3; i++) {
      const px = SX - 1.5 + i * 1.5, pz = -0.9 + row * 1.1, pw = toonMap(woodTex('#a9794d', 6 + i, 2));
      B.box(pw, 1.3, 0.34, 0.06, px, 0.17, pz + 0.42, { hull: 0.012 });
      B.box(pw, 1.3, 0.34, 0.06, px, 0.17, pz - 0.42, { noEdge: true });
      B.box(pw, 0.06, 0.34, 0.84, px - 0.65, 0.17, pz, { hull: 0.012 });
      B.box(pw, 0.06, 0.34, 0.84, px + 0.65, 0.17, pz, { hull: 0.012 });
      B.box(toon('#d9b86a'), 1.22, 0.03, 0.78, px, 0.03, pz, { noEdge: true });
    }
    for (const dx of [-1.9, 1.9]) B.box(wood, 0.08, 1.0, 0.08, SX + dx, 3.55, 1.0, { noEdge: true });
    B.box(flat(INK), 2.5, 0.72, 0.06, SX, 3.75, 1.04, { noEdge: true });
    B.plane(label(['RAT FARM'], { w: 900, h: 250, bg: '#f5be32' }), 2.4, 0.62, SX, 3.75, 1.08);
    barrel(B, 309.3, 0, 0.4, 1.1);
    crate(B, 309.6, 0, -0.8, 0.8, 0.3);
    FM.add(B.build());
    const T = new Batch();
    for (const [x, z, s] of [[294, -6, 41], [301.5, -7, 42], [311, -5, 43], [316, -8, 44]]) canopyTree(FM, T, x, 0, z, { h: 4.8, seed: s, leanX: ((s % 3) - 1) * 0.5, canopyScale: 3.4 });
    FM.add(T.build());
    foregroundCanopy(FM, 296.6, 4.4, 4.2, { scale: 2.8, seed: 37 });
    // cart of cages
    const C = new Batch();
    C.box(wood, 2.2, 0.1, 1.2, 0, 0.62, 0, { hull: 0.02 });
    for (const dz of [-0.66, 0.66]) { C.cyl(toonMap(woodTex('#6a4a34', 5, 1)), 0.5, 0.5, 0.08, 0.2, 0.5, dz, { rx: Math.PI / 2, seg: 16, hull: 0.02 }); C.cyl('#3a3540', 0.1, 0.1, 0.1, 0.2, 0.5, dz, { rx: Math.PI / 2, seg: 8, noEdge: true }); }
    for (const dz of [-0.5, 0.5]) C.box(wood, 1.4, 0.06, 0.06, -1.7, 0.72, dz, { rz: -0.12, hull: 0.012 });
    [[-0.6, 0.67, -0.25], [0.15, 0.67, -0.25], [0.85, 0.67, -0.2], [-0.25, 0.67, 0.3], [0.5, 0.67, 0.3], [0.1, 1.14, 0.0]].forEach(([x, y, z]) => cageInto(C, x, y, z, 1));
    cart.add(C.build());
    [[-0.6, 0.72, -0.25], [0.15, 0.72, -0.25], [0.85, 0.72, -0.2], [-0.25, 0.72, 0.3], [0.5, 0.72, 0.3], [0.1, 1.19, 0.0]].forEach(([x, y, z], i) => {
      const r = makeRat(cart, { col: i, s: 0.9 });
      r.g.position.set(x, y, z);
      cartRats.push(r);
    });
    FM.add(cart);
  }
  const penRats = Array.from({ length: 18 }, (_, i) => makeRat(FM, { col: i, s: 0.8 + (i % 3) * 0.12 }));
  const puller = regChar(FM, makeCharacter(townB), 299, 0.04, 0.6, 0.3, (t) => { puller.pose({ ...walkPose(t * 2.2), armR: { x: 0.45, y: 0.8, bend: 1 }, armL: { x: 0.35, y: 0.78, bend: 1 }, mouth: 'smile', blink: false }); });
  const inspector = regChar(FM, makeCharacter(inspectorSet), 303.4, 0.04, 1.5, 0.3, (t) => {
    const shock = smooth((t - W.farms + 0.3) / 0.3);
    inspector.pose({ hip: 0.008 * Math.sin(t * 2.3), lean: -0.06 * shock, head: 0.08, armR: { x: 0.45, y: lerp(0.8, 1.45, shock), bend: 1 }, armL: { x: -0.4, y: lerp(0.8, 1.25, shock), bend: -1 }, mouth: shock > 0.5 ? 'open' : 'smile', blink: false });
  });
  const farmer = regChar(FM, makeCharacter(townA), 309.0, 0.04, 1.3, -0.3, (t) => {
    farmer.pose({ hip: 0.008 * Math.sin(t * 2.1), head: 0.06, armR: { x: 0.5, y: 1.05 + 0.04 * Math.sin(t * 3), bend: -1 }, armL: { x: -0.5, y: 1.05 + 0.04 * Math.sin(t * 3 + 1), bend: 1 }, mouth: 'grin', blink: Math.abs((t % 2.6) - 1.2) < 0.07 });
  });
  anims.push((t) => {
    const cx = lerp(300.6, 297.9, clamp01((t - 53.6) / 3.2));
    cart.position.set(cx, 0.04, 0.6);
    cart.rotation.z = 0.012 * Math.sin(t * 14);
    puller.g.position.x = cx - 2.35;
    cartRats.forEach((r, i) => { r.g.rotation.y = Math.sin(t * 2.5 + i * 1.7) * 1.2 + i; r.inner.rotation.z = 0.06 * Math.sin(t * 15 + i); });
    penRats.forEach((r, i) => {
      const px = 306.2 - 1.5 + (i % 3) * 1.5, pz = -0.9 + (Math.floor(i / 3) % 2) * 1.1, a = t * (1.6 + (i % 4) * 0.4) * (i % 2 ? 1 : -1) + i * 1.9;
      scurry(r, t, px + 0.36 * Math.cos(a), 0.05, pz + 0.2 * Math.sin(a), 1, i);
      r.g.rotation.y = -a - (i % 2 ? Math.PI / 2 : -Math.PI / 2);
    });
  });

  // ---- update ---------------------------------------------------------------------
  const camV = new THREE.Vector3();
  const ranges = [[OF, -50, 50], [ST, 50, 150], [AL, 150, 250], [FM, 250, 350]];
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
