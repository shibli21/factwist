// World for 009-glass-drop: "The Glass a Hammer Can't Break".
// Three places along x:
//   x = 0   : the royal hall, London 1660 — throne, the Royal Society's table (left), the anvil (right)
//   x = 100 : a glass workshop — furnace, rod, cold-water tank
//   x = 200 : blueprint stage — the giant cross-section of the drop
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, woodTex, signTex, hullMat, plasterTex, brickTex,
  Batch, boxMesh, stoneTex, ironTex,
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
const label = (lines, o = {}) => toonMap(signTex(lines, { worn: false, ...o }));
function makePuffs(parent, n, color, size, hull = true, basic = false) {
  const geo = new THREE.SphereGeometry(size, 14, 10), hg = new THREE.SphereGeometry(size * 1.08, 14, 10), mat = basic ? flat(color) : toon(color), out = [];
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, mat));
    if (hull) g.add(new THREE.Mesh(hg, hullMat));
    g.visible = false;
    parent.add(g);
    out.push(g);
  }
  return out;
}
// particles thrown out from a point at t0 with gravity
function makeBurst(parent, n, color, size, seed, o = {}) {
  const { spread = 1, up = 1, life = 0.9, grav = 4.9 } = o;
  const r = rng(seed), geo = new THREE.SphereGeometry(size, 6, 4), mat = flat(color), parts = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.visible = false;
    parent.add(m);
    const a = r() * TAU, sp = (0.3 + r() * 1.0) * spread;
    parts.push({ m, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp * 0.7, vy: (0.4 + r() * 1.8) * up, s: 0.5 + r() });
  }
  return (t0, t, x, y, z, floor = -9) => {
    const dt = t - t0;
    for (const p of parts) {
      const py = Math.max(floor, y + p.vy * dt - grav * dt * dt);
      p.m.visible = dt > 0 && dt < life;
      if (!p.m.visible) continue;
      p.m.position.set(x + p.vx * dt, py, z + p.vz * dt);
      p.m.scale.setScalar(p.s * (1 - 0.5 * dt / life));
    }
  };
}

// ---- the drop -------------------------------------------------------------------
// profile [y, r]: the fat head at the bottom, the long thin tail going up. Head centre at y = 1.6.
const PROFILE = [[0.8, 0.0], [0.86, 0.3], [1.0, 0.55], [1.25, 0.74], [1.6, 0.8], [1.95, 0.74], [2.3, 0.6], [2.7, 0.42], [3.2, 0.27], [3.8, 0.17], [4.6, 0.11], [5.4, 0.08], [6.4, 0.06], [6.45, 0.0]];
const HEAD_C = 1.6, TAIL_TOP = 6.45, TIP_FROM = 5.5;
function dropLathe(y0, y1, grow = 0, k = 1) {
  const pts = [];
  for (const [y, r] of PROFILE) if (y >= y0 - 1e-6 && y <= y1 + 1e-6) pts.push(new THREE.Vector2(Math.max(0.001, r * k + (r > 0.01 ? grow : 0)), y - HEAD_C));
  return new THREE.LatheGeometry(pts, 16);
}
const GLASS = '#cfeff7';
// a small solid drop (body + breakable tail tip), axis along local +y, head centre at the origin; s = scale
function makeDrop(s, o = {}) {
  const g = new THREE.Group(), body = new THREE.Group(), tip = new THREE.Group();
  const mat = o.mat || toon(o.color || GLASS), hk = 0.012 / s;
  body.add(new THREE.Mesh(dropLathe(0.8, TIP_FROM), mat), new THREE.Mesh(dropLathe(0.8, TIP_FROM, hk), hullMat));
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), flat('#ffffff'));
  hl.position.set(-0.3, 0.3, 0.62);
  hl.scale.set(1, 1.5, 0.4);
  body.add(hl);
  const tg = new THREE.Group();
  tg.position.y = TIP_FROM - HEAD_C;
  const tgeo = new THREE.CylinderGeometry(0.06, 0.08, TAIL_TOP - TIP_FROM, 8), th = new THREE.CylinderGeometry(0.06 + hk, 0.08 + hk, TAIL_TOP - TIP_FROM, 8);
  tgeo.translate(0, (TAIL_TOP - TIP_FROM) / 2, 0); th.translate(0, (TAIL_TOP - TIP_FROM) / 2, 0);
  tg.add(new THREE.Mesh(tgeo, mat), new THREE.Mesh(th, hullMat));
  tip.add(tg);
  g.add(body, tip);
  g.scale.setScalar(s);
  return { g, body, tip: tg };
}
function dropShape(k = 1, yTop = TAIL_TOP) {
  const s = new THREE.Shape(), P = PROFILE.filter(([y]) => y <= yTop + 1e-6);
  s.moveTo(0, P[0][0]);
  for (const [y, r] of P) s.lineTo(r * k, y);
  s.lineTo(0, P[P.length - 1][0] + 0.02);
  for (let i = P.length - 1; i >= 0; i--) s.lineTo(-P[i][1] * k, P[i][0]);
  s.closePath();
  return s;
}

function floorTex() {
  return tex(512, 512, (c, w, h) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#e9dcc0' : '#b98a62'; c.fillRect(i * 128, j * 128, 128, 128); }
    c.strokeStyle = 'rgba(60,40,40,0.45)'; c.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); }
  }, [5, 4]);
}
function boardTex() {
  return tex(512, 512, (c, w, h) => {
    const r = rng(31);
    c.fillStyle = '#1f3d4f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.fillStyle = i % 2 ? 'rgba(210,235,240,0.06)' : 'rgba(10,20,30,0.12)'; c.beginPath(); c.ellipse(r() * w, r() * h, 40 + r() * 120, 10 + r() * 30, (r() - 0.5) * 0.6, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(190,225,235,0.16)'; c.lineWidth = 2;
    for (let x = 32; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 32; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  }, [3, 4]);
}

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
  // flat head props (crown, wig) drawn behind or over the cutout head
  const wig = (c, color, long = 0.5) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), flat(color)), o = new THREE.Mesh(new THREE.CircleGeometry(0.385, 20), flat(INK));
    for (const x of [m, o]) { x.scale.set(0.98, 1 + long, 1); x.position.set(0, 0.27 - long * 0.2, x === m ? -0.006 : -0.008); c.neck.add(x); }
  };
  const crown = (c) => {
    const s = new THREE.Shape();
    s.moveTo(-0.22, 0); s.lineTo(-0.25, 0.26); s.lineTo(-0.12, 0.13); s.lineTo(0, 0.3); s.lineTo(0.12, 0.13); s.lineTo(0.25, 0.26); s.lineTo(0.22, 0); s.closePath();
    const a = new THREE.Mesh(new THREE.ShapeGeometry(s), flat('#f5be32')), b = new THREE.Mesh(new THREE.ShapeGeometry(s), flat(INK));
    a.position.set(0, 0.5, 0.012); b.position.set(0, 0.485, 0.01); b.scale.set(1.14, 1.16, 1);
    const j = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), flat('#e8392c'));
    j.position.set(0, 0.585, 0.014);
    c.neck.add(b, a, j);
  };

  const kingSet = makeSet({ skin: '#f6dfc6', hair: '#2e2622', jacket: '#8a2f3a', tie: '#f5be32', eye: 'calm', look: -0.5, seed: 11 });
  const princeSet = makeSet({ skin: '#f5dcc2', hair: '#3a2c24', jacket: '#2f5f86', tie: '#e9e2d0', eye: 'smug', look: 0.6, seed: 12 });
  const guardSet = makeSet({ skin: '#f0d0ae', hair: '#5a3c28', jacket: '#b5452f', tie: '#f5be32', hat: 'cap', hatColor: '#3a3a44', eye: 'stern', look: 0.7, seed: 13 });
  const guardWide = makeSet({ skin: '#f0d0ae', hair: '#5a3c28', jacket: '#b5452f', tie: '#f5be32', hat: 'cap', hatColor: '#3a3a44', eye: 'wide', look: 0.7, seed: 13 });
  const schA = makeSet({ skin: '#f4d8ba', hair: '#6d6760', jacket: '#3a3440', tie: '#e9e2d0', glasses: true, eye: 'calm', look: 0.6, seed: 14 });
  const schB = makeSet({ skin: '#f6e0c6', hair: '#4a3a2f', jacket: '#4a4458', tie: '#e9e2d0', eye: 'wide', look: 0.5, seed: 15 });
  const courtSets = [
    makeSet({ skin: '#f6dfc6', hair: '#e9e2d0', jacket: '#3f8a6a', tie: '#f5be32', eye: 'happy', look: 0.4, seed: 21 }),
    makeSet({ skin: '#f4d8ba', hair: '#e9e2d0', jacket: '#7a4a8a', tie: '#e9e2d0', eye: 'happy', look: -0.3, seed: 22 }),
    makeSet({ skin: '#f5dcc2', hair: '#e9e2d0', jacket: '#c9862e', tie: '#8a2f3a', eye: 'happy', look: -0.6, seed: 23 }),
  ];
  const someoneSet = makeSet({ skin: '#f6dfc6', hair: '#8a5a34', jacket: '#2f6f6a', tie: '#f5be32', eye: 'smug', look: -0.7, seed: 24 });
  const makerSet = makeSet({ skin: '#f0d0ae', hair: '#5a3c28', jacket: '#8a6a48', tie: '#8a6a48', hat: 'cap', hatColor: '#5a4636', eye: 'calm', look: 0.7, seed: 31 });

  // =============================================================================
  // THE ROYAL HALL
  // =============================================================================
  const HL = place('hall');
  const AX = 3.5, AZ = 0.2, ATOP = 0.97, DS = 0.11;
  {
    const B = new Batch();
    const wall = toonMap(plasterTex('#e6d3ae', 5)), wood = toonMap(woodTex('#7a5234', 4, 3)), stone = toonMap(stoneTex('#cfc4ac', 3, [2, 4]));
    B.box(toonMap(floorTex()), 14, 0.2, 11, 0, -0.1, 0.8, { noEdge: true });
    B.box(toon('#9a2f3a'), 2.4, 0.02, 8.5, 0, 0.012, 1.0, { noEdge: true }); // carpet
    B.box(toon('#f5be32'), 2.0, 0.022, 8.5, 0, 0.014, 1.0, { noEdge: true });
    B.box(toon('#9a2f3a'), 1.8, 0.024, 8.5, 0, 0.016, 1.0, { noEdge: true });
    // back wall with two tall arched windows
    B.box(wall, 14, 7, 0.3, 0, 3.5, -4.15, { noEdge: true });
    B.box(wall, 0.3, 7, 11, -7.0, 3.5, 0.8, { noEdge: true });
    B.box(wall, 0.3, 7, 11, 7.0, 3.5, 0.8, { noEdge: true });
    B.box(toon('#efe6d0'), 14, 0.2, 11, 0, 7.05, 0.8, { noEdge: true });
    B.box(wood, 14, 1.1, 0.08, 0, 0.55, -3.97, { noEdge: true }); // panelling
    B.box(wood, 14, 0.12, 0.12, 0, 1.14, -3.95, { noEdge: true });
    for (const wx of [-2.2, 2.2]) {
      B.plane(flat('#bfe6ff'), 1.3, 3.2, wx, 3.2, -3.98);
      B.add(new THREE.CircleGeometry(0.65, 20, 0, Math.PI), flat('#bfe6ff'), TM(wx, 4.8, -3.98));
      B.plane(flat('#eaf7ff'), 1.3, 1.2, wx, 2.2, -3.975);
      B.box(stone, 0.12, 3.9, 0.12, wx, 3.5, -3.93, { noEdge: true });
      for (const y of [2.4, 3.4, 4.4]) B.box(stone, 1.3, 0.09, 0.12, wx, y, -3.93, { noEdge: true });
      for (const dx of [-0.72, 0.72]) B.box(stone, 0.16, 3.4, 0.2, wx + dx, 3.2, -3.9, { hull: 0.012 });
      B.add(new THREE.TorusGeometry(0.72, 0.09, 6, 20, Math.PI), stone, TM(wx, 4.8, -3.9));
      B.box(stone, 1.7, 0.14, 0.3, wx, 1.52, -3.88, { hull: 0.012 });
    }
    // columns
    for (const cx of [-5.6, 5.6]) for (const cz of [-3.2, 1.2]) {
      B.cyl(stone, 0.3, 0.32, 6.2, cx, 3.3, cz, { seg: 14, hull: 0.02, noEdge: true });
      B.box(stone, 0.8, 0.3, 0.8, cx, 0.15, cz, { hull: 0.02 });
      B.box(stone, 0.8, 0.3, 0.8, cx, 6.55, cz, { hull: 0.02 });
    }
    // dais and throne
    B.box(toon('#8a2f3a'), 3.2, 0.3, 1.9, 0.4, 0.15, -3.0, { hull: 0.02 });
    B.box(wood, 1.2, 0.5, 0.9, 0.5, 0.55, -3.35, { hull: 0.02 });
    B.box(toon('#b5452f'), 1.0, 0.1, 0.8, 0.5, 0.85, -3.32, { noEdge: true });
    B.box(wood, 1.3, 2.3, 0.16, 0.5, 1.45, -3.82, { hull: 0.02 });
    B.box(toon('#b5452f'), 0.95, 1.4, 0.05, 0.5, 1.75, -3.72, { noEdge: true });
    for (const dx of [-0.62, 0.62]) { B.box(wood, 0.14, 0.4, 0.9, 0.5 + dx, 0.98, -3.35, { hull: 0.015 }); B.sph('#f5be32', 0.11, 0.5 + dx, 2.7, -3.82, { hull: 0.012 }); }
    // banner LONDON 1660 over the throne
    B.box(wood, 3.3, 0.1, 0.1, 0, 4.92, -3.85, { hull: 0.012 });
    B.box(flat(INK), 3.0, 1.3, 0.04, 0, 4.22, -3.88, { noEdge: true });
    B.plane(label(['LONDON', '1660'], { w: 1024, h: 430, bg: '#8a2f3a', fg: '#f6e3a6' }), 2.9, 1.2, 0, 4.22, -3.85);
    // the Royal Society corner: table, books, plaque
    B.box(wood, 1.9, 0.08, 0.8, -4.1, 0.9, -1.2, { hull: 0.02 });
    for (const [dx, dz] of [[-0.85, -0.3], [0.85, -0.3], [-0.85, 0.3], [0.85, 0.3]]) B.box(wood, 0.09, 0.86, 0.09, -4.1 + dx, 0.43, -1.2 + dz, { noEdge: true });
    for (let i = 0; i < 3; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354'][i], 0.34, 0.07, 0.25, -4.75, 0.975 + i * 0.07, -1.25, { ry: (i - 1) * 0.15, hull: 0.008, noEdge: true });
    B.cyl('#e9e2d0', 0.012, 0.012, 0.36, -4.45, 1.1, -1.4, { rz: 0.5, seg: 5, noEdge: true }); // quill
    B.cyl('#2b2a30', 0.05, 0.06, 0.08, -4.5, 0.98, -1.4, { seg: 8, hull: 0.01 });
    B.box(flat(INK), 2.5, 0.72, 0.04, -4.1, 2.95, -3.97, { noEdge: true });
    B.plane(label(['ROYAL SOCIETY'], { w: 1024, h: 280, bg: '#e9d49a' }), 2.4, 0.62, -4.1, 2.95, -3.94);
    // the anvil on its stump
    B.cyl(toonMap(woodTex('#8a6440', 6, 1)), 0.34, 0.38, 0.5, AX, 0.25, AZ, { seg: 12, hull: 0.02 });
    const iron = toonMap(ironTex('#59636e', 3));
    B.box(iron, 0.5, 0.14, 0.34, AX, 0.57, AZ, { hull: 0.015 });
    B.box(iron, 0.3, 0.2, 0.24, AX, 0.74, AZ, { hull: 0.015 });
    B.box(iron, 0.84, 0.13, 0.34, AX, ATOP - 0.065, AZ, { hull: 0.015 });
    B.cyl(iron, 0.02, 0.06, 0.3, AX + 0.56, ATOP - 0.07, AZ, { rz: -Math.PI / 2, seg: 8, hull: 0.012, noEdge: true });
    // frame of the year board on the right of the back wall
    B.box(wood, 2.3, 1.1, 0.08, 4.3, 3.1, -3.95, { hull: 0.02 });
    HL.add(B.build());
    // foreground: a candle stand and a curtain edge, soft in the bokeh
    const F = new Batch();
    F.cyl('#f5be32', 0.04, 0.12, 1.5, 6.2, 0.75, 2.8, { seg: 8, hull: 0.012 });
    F.cyl('#fbf6e6', 0.04, 0.04, 0.3, 6.2, 1.65, 2.8, { seg: 6 });
    F.sph(flat('#ffd27a'), 0.07, 6.2, 1.88, 2.8, { sy: 1.5 });
    F.box(toon('#8a2f3a'), 0.5, 6.0, 0.3, -6.4, 3.0, 3.2, { hull: 0.02, noEdge: true });
    HL.add(F.build());
  }
  // year board: 1660 flips to 2017
  const years = ['1660', '1760', '1860', '1960', '2017'].map((y, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.9), label([y], { w: 900, h: 386, bg: i === 4 ? '#f5be32' : '#fbf6e6' }));
    m.position.set(4.3, 3.1, -3.9);
    HL.add(m);
    return m;
  });
  anims.push((t) => {
    const k = Math.max(0, Math.min(4, Math.floor((t - W.y350 - 0.25) / 0.38) + 1));
    const idx = t < W.y350 + 0.25 ? 0 : k;
    years.forEach((m, i) => { m.visible = i === idx; });
    const f = ((t - W.y350 - 0.25) / 0.38) % 1;
    years[idx].scale.y = idx > 0 && t < W.y350 + 0.25 + 0.38 * 4 + 0.2 ? 0.55 + 0.45 * smooth(f * 3) : 1;
  });

  // the drop on the anvil, tail towards +x
  const drop = makeDrop(DS);
  drop.g.rotation.z = -Math.PI / 2;
  const DX = AX - 0.2, DY = ATOP + 0.8 * DS;
  drop.g.position.set(DX, DY, AZ + 0.02);
  HL.add(drop.g);
  const TIPX = DX + (TIP_FROM - HEAD_C) * DS;
  const powder = new THREE.Group();
  {
    const b = new Batch();
    b.cyl('#f4f8fb', 0.01, 0.16, 0.07, 0, 0.035, 0, { seg: 12, hull: 0.008, noEdge: true });
    for (let i = 0; i < 9; i++) b.sph('#ffffff', 0.016, 0.24 * Math.cos(i * 2.4), 0.012, 0.1 * Math.sin(i * 2.4), {});
    powder.add(b.build());
    powder.position.set(DX + 0.08, ATOP, AZ + 0.06);
    HL.add(powder);
  }
  const burst = makeBurst(HL, 46, '#ffffff', 0.018, 5, { spread: 1.5, up: 1.3, life: 1.0 });
  const cloud = makePuffs(HL, 7, '#ffffff', 0.1, false, true);
  const sparks = [0, 1, 2].map((i) => makeBurst(HL, 10, '#ffd27a', 0.014, 40 + i, { spread: 1.2, up: 1.0, life: 0.35 }));
  // the sledgehammer: pivots at the guard's hands
  const HITS = [W.hammer + 0.12, W.swings + 0.18, W.swings2 + 0.3];
  const hammer = new THREE.Group();
  {
    const b = new Batch();
    b.cyl(toonMap(woodTex('#a9794d', 6, 1)), 0.03, 0.035, 1.05, 0.5, 0, 0, { rz: -Math.PI / 2, seg: 8, hull: 0.012, noEdge: true });
    b.box(toonMap(ironTex('#6f7a84', 9)), 0.24, 0.22, 0.22, 1.05, 0, 0, { hull: 0.015 });
    hammer.add(b.build());
    HL.add(hammer);
  }
  const dent = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), flat(INK));
  dent.scale.set(1, 0.5, 0.9);
  dent.position.set(1.05, -0.11, 0.07);
  hammer.add(dent);
  const HP = V3(AX - 1.25, 1.2, AZ);
  const swingAngle = (t) => {
    let a = 0.75;
    for (let i = 0; i < HITS.length; i++) {
      const h = HITS[i], dt = t - h;
      if (dt < -1.0 || dt > 1.2) continue;
      if (dt < -0.16) a = lerp(0.75, 2.05, smooth((dt + 1.0) / 0.7));
      else if (dt < 0) a = lerp(2.05, 0.05, Math.pow((dt + 0.16) / 0.16, 2));
      else { const rb = i === 2 ? 1.5 : 1.1; a = dt < 0.25 ? lerp(0.05, rb, smooth(dt / 0.25)) : lerp(rb, 0.75, smooth((dt - 0.25) / 0.7)); }
    }
    return a;
  };
  const guardPose = (c, t) => {
    const a = swingAngle(t), late = t > 60;
    const hx = (HP.x + 0.12 * Math.cos(a) - c.g.position.x) / 1.25, hy = (HP.y + 0.12 * Math.sin(a)) / 1.25;
    const hx2 = (HP.x + 0.42 * Math.cos(a) - c.g.position.x) / 1.25, hy2 = (HP.y + 0.42 * Math.sin(a)) / 1.25;
    const rec = HITS.reduce((m, h) => Math.max(m, t > h ? 1 - clamp01((t - h) / 0.5) : 0), 0);
    if (late) { c.pose({ lean: 0.03, head: 0.16, armR: { hang: 0.1 }, armL: { hang: -0.1 }, mouth: 'o', blink: false }); return; }
    c.pose({ hip: -0.02 * rec, lean: -0.1 * rec + 0.05 * (a - 0.75), head: 0.1 - 0.15 * rec,
      armR: { x: hx2, y: hy2, bend: 1 }, armL: { x: hx, y: hy, bend: 1 }, mouth: rec > 0.2 ? 'o' : 'smile', blink: false });
  };
  const guard = regChar(HL, makeCharacter(guardSet), AX - 1.5, 0, AZ - 0.12, 0.2, (t) => guardPose(guard, t));
  const guardW = regChar(HL, makeCharacter(guardWide), AX - 1.5, 0, AZ - 0.12, 0.2, (t) => guardPose(guardW, t));
  guard.g.scale.setScalar(1.25); guardW.g.scale.setScalar(1.25);
  // "someone" who pinches the tail
  const someone = regChar(HL, makeCharacter(someoneSet), AX + 1.15, 0, AZ - 0.1, -0.25, (t) => {
    const reach = smooth((t - W.pinches + 0.5) / 0.5) * (1 - smooth((t - W.explodes - 0.1) / 0.3));
    const back = smooth((t - W.explodes) / 0.2) * (1 - smooth((t - W.explodes - 1.2) / 0.6));
    const tx = TIPX + 0.06 - someone.g.position.x;
    someone.pose({ hip: 0.01 * Math.sin(t * 2.2), lean: 0.12 * reach - 0.2 * back, head: 0.1 * reach - 0.15 * back,
      armL: reach > 0.02 ? { x: lerp(-0.25, tx, reach), y: lerp(0.85, DY + 0.02 + (t > W.snaps ? 0.08 * (1 - clamp01((t - W.snaps) / 0.3)) : 0), reach), bend: -1 } : { hang: -0.12 },
      armR: back > 0.3 ? { x: 0.5, y: 1.4, bend: 1 } : { hang: 0.14 }, mouth: back > 0.3 ? 'o' : 'smile', blink: Math.abs((t % 3.0) - 1.4) < 0.07 });
  });
  wig(someone, '#8a5a34', 0.2);
  // the court
  const courtPos = [[AX - 0.7, -1.5, 0.15], [AX + 0.35, -1.75, 0], [AX + 1.5, -1.45, -0.2]];
  courtPos.forEach(([x, z, yaw], i) => {
    const c = regChar(HL, makeCharacter(courtSets[i]), x, 0, z, yaw, (t) => {
      const laugh = smooth((t - W.laughs + 0.2) / 0.3) * (1 - smooth((t - W.pinches - 0.6) / 0.6));
      const back = smooth((t - W.explodes) / 0.18) * (1 - smooth((t - W.explodes - 1.4) / 0.8));
      const hit = HITS.slice(1).reduce((m, h) => Math.max(m, t > h ? 1 - clamp01((t - h) / 0.4) : 0), 0);
      c.pose({ hip: 0.03 * laugh * Math.abs(Math.sin(t * 9 + i)) - 0.02 * hit, lean: (i - 1) * 0.04 - 0.22 * back + 0.06 * laugh * Math.sin(t * 9 + i), head: 0.08 * laugh * Math.sin(t * 9 + i * 2) - 0.2 * back,
        armR: laugh > 0.4 ? { x: 0.3, y: 1.15, bend: 1 } : back > 0.3 ? { x: 0.5, y: 1.5, bend: 1 } : { hang: 0.12 },
        armL: back > 0.3 ? { x: -0.5, y: 1.45, bend: -1 } : laugh > 0.4 && i === 1 ? { x: -0.55, y: 1.25, bend: -1 } : { hang: -0.12 },
        mouth: back > 0.3 || hit > 0.4 ? 'o' : laugh > 0.3 ? 'grin' : 'smile', blink: false });
    });
    wig(c, '#f1ead6', 0.18);
  });
  anims.push((t) => {
    const late = t > 60;
    // hammer
    if (late) { hammer.position.set(AX - 0.72, ATOP + 0.11, AZ - 0.07); hammer.rotation.set(0, 0, 0); } else { hammer.position.copy(HP); hammer.rotation.set(0, 0, swingAngle(t)); }
    dent.visible = t > HITS[0];
    const stag = HITS.some((h) => t > h && t < h + 0.7);
    guard.g.visible = !stag && !late; guardW.g.visible = stag || late;
    sparks.forEach((s, i) => s(HITS[i], t, DX, DY + 0.1, AZ + 0.05));
    // the drop: reset for each use of the anvil (hook; court scene; gone after the burst)
    const gone = t > W.explodes;
    const snapped = t > W.snaps && t < 36;
    drop.g.visible = !gone;
    drop.tip.visible = true;
    if (snapped) { const dt = t - W.snaps; drop.tip.rotation.z = -1.4 * Math.min(1, dt * 5); drop.tip.position.y = (TIP_FROM - HEAD_C) + 0.25 * Math.min(1, dt * 4); drop.tip.visible = dt < 0.5; }
    else { drop.tip.rotation.z = 0; drop.tip.position.y = TIP_FROM - HEAD_C; }
    // cracks flash through the glass between the snap and the burst
    const flash = t > W.snaps && !gone ? 0.5 + 0.5 * Math.sin((t - W.snaps) * 40) : 0;
    drop.body.children[0].material = flash > 0.5 ? toon('#ffffff') : toon(GLASS);
    const hitJ = HITS.reduce((m, h) => Math.max(m, t > h ? 1 - clamp01((t - h) / 0.12) : 0), 0);
    drop.g.position.y = DY + 0.004 * hitJ;
    burst(W.explodes, t, DX + 0.1, DY + 0.05, AZ + 0.05, ATOP + 0.01);
    cloud.forEach((p, i) => {
      const dt = t - W.explodes, vis = dt > 0 && dt < 1.5;
      p.visible = vis;
      if (!vis) return;
      const a = i * 0.9;
      p.position.set(DX + 0.1 + Math.cos(a) * 0.5 * Math.min(1, dt * 5), DY + 0.1 + Math.abs(Math.sin(a)) * 0.35 * Math.min(1, dt * 5) + dt * 0.15, AZ + 0.1 + Math.sin(a * 2) * 0.15);
      p.scale.setScalar((0.4 + Math.min(1, dt * 6) * 1.1) * (1 - smooth((dt - 0.6) / 0.9)) + 0.001);
    });
    powder.visible = gone;
    powder.scale.setScalar(pop((t - W.explodes - 0.15) / 0.4));
  });

  // the king, the prince with his tray, the scholars
  const king = regChar(HL, makeCharacter(kingSet), 0.55, 0.3, -2.5, -0.1, (t) => {
    const pt = smooth((t - W.handed + 0.3) / 0.4) * (1 - smooth((t - W.royalSociety - 1.0) / 0.5));
    const puzzled = smooth((t - W.puzzled + 0.3) / 0.3) * (1 - pt);
    king.pose({ hip: 0.008 * Math.sin(t * 2.1), head: 0.12 * puzzled * Math.sin(t * 3) - 0.1 * pt,
      armL: pt > 0.1 ? { x: -0.6, y: 1.15, bend: -1 } : { hang: -0.12 }, armR: puzzled > 0.3 ? { x: 0.12, y: 1.32, bend: 1 } : { hang: 0.12 },
      mouth: puzzled > 0.3 ? 'o' : 'smile', blink: Math.abs((t % 3.3) - 1.2) < 0.07 });
  });
  crown(king);
  wig(king, '#2e2622', 0.3);
  const tray = new THREE.Group();
  {
    const b = new Batch();
    b.box(toon('#6a2f6a'), 0.56, 0.04, 0.36, 0, 0, 0, { hull: 0.012 });
    b.box(toon('#f5be32'), 0.6, 0.02, 0.4, 0, -0.025, 0, { noEdge: true });
    tray.add(b.build());
    for (let i = 0; i < 3; i++) {
      const d = makeDrop(0.062);
      d.g.rotation.set(0, 0, -Math.PI / 2 + 0.15 * (i - 1));
      d.g.rotation.order = 'YXZ';
      d.g.position.set(-0.13, 0.07, -0.12 + i * 0.12);
      tray.add(d.g);
    }
  }
  const prince = regChar(HL, makeCharacter(princeSet), -0.95, 0, -1.7, 0.1, (t) => {
    const walk = smooth((t - W.handed + 0.3) / 1.5);
    prince.g.position.set(lerp(-0.95, -3.3, walk), 0, lerp(-1.7, -1.75, walk));
    const base = walk > 0 && walk < 1 ? walkPose(t * 2.4) : { hip: 0.008 * Math.sin(t * 2.3), lean: 0.03 };
    prince.pose({ ...base, head: 0.05, armR: { x: 0.34, y: 1.02, bend: 1 }, armL: { x: 0.02, y: 1.0, bend: -1 }, mouth: 'smile', blink: Math.abs((t % 2.9) - 1.5) < 0.07 });
    prince.g.visible = t < 40;
  });
  wig(prince, '#3a2c24', 0.35);
  tray.position.set(0.2, 1.1, 0.4);
  tray.rotation.x = 0.6;
  prince.g.add(tray);
  const sch1 = regChar(HL, makeCharacter(schA), -4.3, 0, -2.1, 0.25, (t) => {
    const peer = smooth((t - W.royalSociety + 0.2) / 0.4);
    sch1.pose({ hip: 0.008 * Math.sin(t * 2), lean: 0.1 * peer, head: 0.14 * peer, armR: { x: 0.45, y: lerp(0.95, 1.15, peer), bend: 1 }, armL: { hang: -0.1 }, mouth: peer > 0.5 ? 'o' : 'smile', blink: false });
  });
  const lens = new THREE.Group();
  lens.add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 6, 18), flat(INK)), new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), flat('#cfeff7')));
  const lh = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.02), flat('#7a5234'));
  lh.position.y = -0.18;
  lens.add(lh);
  lens.position.set(0, -0.06, 0.02);
  sch1.arms[1].hand.add(lens);
  const sch2 = regChar(HL, makeCharacter(schB), -5.2, 0, -1.95, 0.35, (t) => {
    sch2.pose({ hip: 0.008 * Math.sin(t * 2.2 + 1), head: 0.1, armL: { x: -0.2, y: 1.25, bend: -1 }, armR: { hang: 0.1 }, mouth: 'o', blink: Math.abs((t % 2.6) - 1.0) < 0.07 });
  });

  // =============================================================================
  // THE GLASS WORKSHOP (x = 100)
  // =============================================================================
  const WS = place('workshop');
  const TXc = 100.3, TANK_TOP = 1.3;
  {
    const B = new Batch();
    const brick = toonMap(brickTex('#9a5a44', 4)), wood = toonMap(woodTex('#7a5234', 4, 3)), stone = toonMap(stoneTex('#8a8478', 3, [4, 4]));
    B.box(stone, 16, 0.2, 12, 100, -0.1, 0, { noEdge: true });
    B.box(toonMap(plasterTex('#6a5a58', 7)), 16, 7, 0.3, 100, 3.5, -3.2, { noEdge: true });
    B.box(toonMap(plasterTex('#6a5a58', 7)), 0.3, 7, 12, 94.5, 3.5, 0, { noEdge: true });
    B.box(toonMap(plasterTex('#6a5a58', 7)), 0.3, 7, 12, 105.5, 3.5, 0, { noEdge: true });
    // furnace: brick block with a glowing arched mouth and a chimney
    B.box(brick, 2.4, 2.6, 2.0, 97.6, 1.3, -1.6, { hull: 0.03 });
    B.box(brick, 1.0, 3.4, 1.0, 97.6, 4.3, -2.0, { hull: 0.03 });
    B.plane(flat('#2b1a16'), 1.1, 0.9, 97.6, 1.25, -0.58);
    B.add(new THREE.CircleGeometry(0.55, 16, 0, Math.PI), flat('#2b1a16'), TM(97.6, 1.7, -0.58));
    B.plane(flat('#ff9d2e'), 0.9, 0.7, 97.6, 1.2, -0.57);
    B.add(new THREE.CircleGeometry(0.45, 16, 0, Math.PI), flat('#ffc24a'), TM(97.6, 1.55, -0.565));
    // bench with the glass-fronted tank of cold water
    B.box(wood, 1.7, 0.1, 0.9, TXc, 0.5, 0, { hull: 0.02 });
    for (const [dx, dz] of [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]]) B.box(wood, 0.1, 0.5, 0.1, TXc + dx, 0.25, dz, { noEdge: true });
    const iron = toonMap(ironTex('#55606a', 4));
    for (const dx of [-0.5, 0.5]) for (const dz of [-0.3, 0.3]) B.box(iron, 0.05, 0.86, 0.05, TXc + dx, 0.98, dz, { noEdge: true });
    for (const dz of [-0.3, 0.3]) { B.box(iron, 1.05, 0.05, 0.05, TXc, 1.4, dz, { noEdge: true }); B.box(iron, 1.05, 0.05, 0.05, TXc, 0.57, dz, { noEdge: true }); }
    B.plane(flat('#7fc6e6'), 0.96, 0.74, TXc, 0.93, -0.28);
    B.box(flat(INK), 0.86, 0.26, 0.03, TXc, 0.3, 0.47, { noEdge: true });
    B.plane(label(['COLD WATER'], { w: 800, h: 220, bg: '#cfeff7' }), 0.8, 0.2, TXc, 0.3, 0.49);
    // shelves of glassware, tools
    B.box(wood, 2.6, 0.08, 0.4, 102.8, 2.2, -2.9, { hull: 0.015 });
    B.box(wood, 2.6, 0.08, 0.4, 102.8, 3.1, -2.9, { hull: 0.015 });
    const r = rng(8);
    for (let i = 0; i < 9; i++) { const c = ['#a8dcec', '#9fd9b4', '#f2c46a', '#e8a0a8'][i % 4], y = i < 5 ? 2.24 : 3.14, x = 101.8 + (i % 5) * 0.5; B.cyl(c, 0.05 + r() * 0.03, 0.12, 0.3 + r() * 0.15, x, y + 0.18, -2.9, { seg: 10, hull: 0.01, noEdge: true }); }
    B.cyl(wood, 0.3, 0.26, 0.5, 103.6, 0.25, 0.9, { seg: 12, hull: 0.02 });
    WS.add(B.build());
    const water = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.72, 0.56), new THREE.MeshBasicMaterial({ color: '#4fb4e0', transparent: true, opacity: 0.38, depthWrite: false }));
    water.position.set(TXc, 0.94, 0);
    WS.add(water);
    const glow = new THREE.PointLight('#ff9d2e', 14, 7);
    glow.position.set(98.2, 1.5, 0.6);
    WS.add(glow);
  }
  // rod with a glowing gather, the falling drop, splash and steam
  const ROD_TIP = V3(TXc, 2.25, 0);
  {
    const b = new Batch();
    b.cyl(toonMap(ironTex('#55606a', 4)), 0.022, 0.022, 1.7, TXc - 0.82, 2.37, 0, { rz: -Math.PI / 2 - 0.14, seg: 8, hull: 0.01, noEdge: true });
    WS.add(b.build());
  }
  const gather = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 9), flat('#ff9d2e'));
  WS.add(gather);
  const hot = new THREE.MeshBasicMaterial({ color: '#ffb347' }), shellMat = new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 1 });
  const fall = makeDrop(0.13, { mat: shellMat });
  fall.g.children[0].children[2].visible = false;
  WS.add(fall.g);
  const core = new THREE.Mesh(dropLathe(0.8, 4.6, 0, 0.6), hot);
  core.scale.setScalar(0.13);
  WS.add(core);
  const splash = makeBurst(WS, 16, '#bfe6ff', 0.025, 61, { spread: 0.9, up: 1.2, life: 0.6 });
  const steam = makePuffs(WS, 8, '#f4f8fb', 0.13, false, true);
  const maker = regChar(WS, makeCharacter(makerSet), TXc - 1.55, 0, -0.15, 0.25, (t) => {
    const tw = 0.03 * Math.sin(t * 5);
    maker.pose({ hip: 0.008 * Math.sin(t * 2.1), lean: 0.05, head: 0.12, armR: { x: 0.5, y: 1.72 + tw, bend: 1 }, armL: { x: 0.12, y: 1.6 - tw, bend: 1 }, mouth: 'smile', blink: Math.abs((t % 3.1) - 1.6) < 0.07 });
  });
  maker.g.scale.setScalar(1.3);
  const cHot = new THREE.Color('#ffb347'), cCold = new THREE.Color('#dff6fb'), cRed = new THREE.Color('#ff7a2e');
  anims.push((t) => {
    const t0 = W.dripping + 0.2, tw = W.water - 0.02;
    const form = smooth((t - 37.0) / (t0 - 37.0));
    gather.position.copy(ROD_TIP).add(V3(0, -0.04 * form, 0));
    gather.scale.set(1 - 0.25 * smooth((t - t0) / 0.3), 1 + 0.5 * form * (1 - smooth((t - t0) / 0.3)), 1);
    const u = clamp01((t - t0) / (tw - t0));
    const sink = smooth((t - tw) / 1.6);
    const y = t < tw ? lerp(ROD_TIP.y - 0.2, TANK_TOP, u * u) : lerp(TANK_TOP, 0.86, sink);
    fall.g.visible = core.visible = t > t0;
    fall.g.position.set(TXc, y, 0.02 + 0.0);
    core.position.set(TXc, y, 0.02);
    fall.g.scale.setScalar(0.13 * (t < tw ? 0.75 + 0.25 * u : 1));
    const fz = smooth((t - W.freezes + 0.1) / 0.7);
    shellMat.color.copy(cHot).lerp(cCold, fz);
    shellMat.opacity = 1 - 0.5 * fz;
    hot.color.copy(cHot).lerp(cRed, fz * 0.6);
    core.scale.setScalar(0.13 * (1 + 0.04 * Math.sin(t * 9)));
    splash(tw, t, TXc, TANK_TOP + 0.08, 0.05);
    steam.forEach((p, i) => {
      const dt = t - tw - i * 0.16, vis = dt > 0 && dt < 1.7;
      p.visible = vis;
      if (!vis) return;
      p.position.set(TXc + Math.sin(i * 2.1) * 0.22 + 0.08 * Math.sin(dt * 3 + i), TANK_TOP + 0.15 + dt * 0.75, 0.1 * Math.cos(i * 1.7));
      p.scale.setScalar((0.5 + dt * 1.1) * (1 - smooth((dt - 0.9) / 0.8)) + 0.001);
    });
  });

  // =============================================================================
  // BLUEPRINT STAGE (x = 200): the giant cross-section
  // =============================================================================
  const BP = place('blueprint');
  const BX = 200, Y0 = 0.4, HY = HEAD_C + Y0; // head centre at y = 2.0
  {
    const B = new Batch();
    B.box(toonMap(boardTex()), 12, 24, 0.14, BX, 5.0, -0.25, { noEdge: true });
    B.box(toon('#1b3350'), 40, 0.2, 30, BX, -7.1, 4, { noEdge: true });
    B.box(toon('#1f3a5c'), 40, 34, 0.3, BX, 5, -0.6, { noEdge: true });
    B.plane(label(['INSIDE THE DROP'], { w: 1024, h: 200, bg: '#1f3d4f', fg: '#f6efdc' }), 2.6, 0.5, BX, 0.62, -0.16);
    BP.add(B.build({ cast: false }));
  }
  const mk = (shape, color, z) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24), flat(color)); m.position.set(BX, Y0, z); BP.add(m); return m; };
  // outline, shell and tail (below the break), and the tail tip above it
  const BREAK_Y = 5.6;
  const clipBelow = dropShape(1, BREAK_Y), clipInk = dropShape(1, BREAK_Y);
  const inkM = new THREE.Mesh(new THREE.ShapeGeometry(clipInk, 24), flat(INK));
  inkM.position.set(BX, Y0, -0.14); inkM.scale.set(1.07, 1, 1);
  BP.add(inkM);
  const inkBottom = new THREE.Mesh(new THREE.CircleGeometry(0.86, 28), flat(INK));
  inkBottom.position.set(BX, HY, -0.142);
  BP.add(inkBottom);
  const shell = mk(clipBelow, '#cfeff7', -0.13);
  const coreMat = new THREE.MeshBasicMaterial({ color: '#ffb347' });
  const coreG = new THREE.Group();
  const coreM = new THREE.Mesh(new THREE.ShapeGeometry(dropShape(0.74, 4.6), 24), coreMat);
  coreM.position.y = -HEAD_C;
  coreG.add(coreM);
  coreG.position.set(BX, HY, -0.12);
  BP.add(coreG);
  const tipG = new THREE.Group();
  {
    const a = new THREE.Mesh(new THREE.PlaneGeometry(0.14, TAIL_TOP - BREAK_Y), flat('#cfeff7')), b = new THREE.Mesh(new THREE.PlaneGeometry(0.24, TAIL_TOP - BREAK_Y + 0.06), flat(INK));
    a.position.set(0, (TAIL_TOP - BREAK_Y) / 2, 0.005); b.position.set(0, (TAIL_TOP - BREAK_Y) / 2, 0);
    tipG.add(b, a);
    tipG.position.set(BX, BREAK_Y + Y0, -0.135);
    BP.add(tipG);
  }
  // squeezing arrows round the head
  const arrows = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + 0.3, grp = new THREE.Group(), s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(0.17, 0.2); s.lineTo(0.06, 0.2); s.lineTo(0.06, 0.52); s.lineTo(-0.06, 0.52); s.lineTo(-0.06, 0.2); s.lineTo(-0.17, 0.2); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), flat('#f5be32')), o = new THREE.Mesh(new THREE.ShapeGeometry(s), flat(INK));
    o.scale.set(1.25, 1.1, 1); o.position.set(0, -0.025, -0.004);
    grp.add(o, m);
    grp.rotation.z = a - Math.PI / 2;
    BP.add(grp);
    arrows.push({ grp, a });
  }
  const plaque = (lines, w, h, x, y, bg = '#f5be32', fg = INK) => {
    const p = new THREE.Group(), b = new Batch();
    b.box(flat(INK), w + 0.1, h + 0.1, 0.05, 0, 0, 0, { noEdge: true });
    b.plane(label(lines, { w: 900, h: Math.round(900 * h / w), bg, fg }), w, h, 0, 0, 0.03);
    p.add(b.build({ cast: false }));
    p.position.set(x, y, 0.1);
    BP.add(p);
    return p;
  };
  const pHot = plaque(['HOT CORE'], 1.0, 0.3, BX, HY - 0.05, '#fbf6e6');
  const pShell = plaque(['HARD SHELL'], 1.25, 0.3, BX + 1.3, HY + 1.05, '#fbf6e6');
  const p50 = plaque(['50 TONS', 'PER SQ INCH'], 1.5, 0.74, BX + 1.2, 3.85);
  const pWeak = plaque(['WEAK POINT'], 1.3, 0.34, BX + 1.05, 6.25 + Y0, '#e8392c', '#fff6e6');
  const pMph = plaque(['4,000 MPH'], 1.7, 0.54, BX + 1.15, 4.85);
  // a crack that tries to open at the head and is pressed shut
  const zig = (pts, wdt = 0.05) => {
    const grp = new THREE.Group();
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(len + 0.02, wdt), flat(INK));
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
      m.rotation.z = Math.atan2(y1 - y0, x1 - x0);
      grp.add(m);
    }
    return grp;
  };
  const crack1 = zig([[-0.8, 0.02], [-0.6, 0.1], [-0.46, -0.04], [-0.3, 0.06], [-0.16, 0]], 0.06);
  crack1.position.set(BX, HY, -0.1);
  BP.add(crack1);
  const tapHammer = new THREE.Group();
  {
    const b = new Batch();
    b.cyl(toonMap(woodTex('#a9794d', 6, 1)), 0.035, 0.04, 0.9, -0.45, 0, 0, { rz: Math.PI / 2, seg: 8, hull: 0.012, noEdge: true });
    b.box(toonMap(ironTex('#8f9aa4', 9)), 0.26, 0.42, 0.22, 0, 0, 0, { hull: 0.015 });
    tapHammer.add(b.build({ cast: false }));
    BP.add(tapHammer);
  }
  // the crack web that races from the tail to the head
  const web = [];
  {
    const r = rng(17);
    let y = BREAK_Y, x = 0;
    while (y > 0.95) {
      const ny = y - (0.16 + r() * 0.16), rad = PROFILE.reduce((acc, [py, pr], i) => (i && y <= py && y >= PROFILE[i - 1][0] ? lerp(PROFILE[i - 1][1], pr, (y - PROFILE[i - 1][0]) / (py - PROFILE[i - 1][0])) : acc), 0.06);
      const nx = (r() - 0.5) * rad * 1.1;
      const seg = zig([[x, y], [nx, ny]], 0.035);
      seg.position.set(BX, Y0, -0.1);
      BP.add(seg);
      web.push({ m: seg, y });
      if (rad > 0.2) for (const sgn of [-1, 1]) {
        const br = zig([[nx, ny], [nx + sgn * rad * (0.5 + r() * 0.4), ny - 0.1 + r() * 0.3]], 0.03);
        br.position.set(BX, Y0, -0.1);
        BP.add(br);
        web.push({ m: br, y: ny });
      }
      x = nx; y = ny;
    }
  }
  const shatter = makeBurst(BP, 60, '#eaf7ff', 0.05, 71, { spread: 2.6, up: 1.6, life: 1.2 });
  const cHotB = new THREE.Color('#ffb347'), cWarm = new THREE.Color('#ffd9a8');
  anims.push((t) => {
    const show = (p, at, until = 1e9) => { const u = pop((t - at) / 0.25) * (t < until ? 1 : 1 - smooth((t - until) / 0.25)); p.visible = u > 0.01; p.scale.setScalar(u); };
    show(pHot, W.hot - 0.1, W.squeezed - 0.4); show(pShell, W.inward - 0.75, W.squeezed - 0.4); show(p50, W.fifty); show(pWeak, W.weak - 0.1, W.cracksRace + 0.4); show(pMph, W.fourThousand);
    const sh = smooth((t - W.shrinks + 0.1) / 1.3);
    coreG.scale.setScalar(1 - 0.12 * sh + 0.008 * Math.sin(t * 6) * (1 - sh));
    coreMat.color.copy(cHotB).lerp(cWarm, sh);
    const boom = t > W.fourThousand + 0.75;
    const sq = smooth((t - W.inward + 0.5) / 0.5), pulse = t > W.squeezed - 0.2 ? 0.07 * Math.abs(Math.sin((t - W.squeezed) * 6)) : 0;
    arrows.forEach(({ grp, a }) => {
      const rad = lerp(1.75, 0.92, sq) - pulse;
      grp.visible = sq > 0.02 && !boom && t < W.weak + 0.3;
      grp.position.set(BX + Math.cos(a) * rad, HY + Math.sin(a) * rad, 0.02);
    });
    // hammer tap and the crack that cannot open
    const tap = t - W.crack - 0.25, on = t > W.crack - 0.5 && t < W.tight + 0.5;
    tapHammer.visible = on;
    const sw = tap < 0 ? lerp(0.9, 0, Math.pow(clamp01((tap + 0.3) / 0.3), 2)) : Math.min(0.9, 0.5 * smooth(tap / 0.3) + 0.4 * smooth((tap - 1.2) / 0.6));
    tapHammer.position.set(BX - 0.94 - sw * 1.0, HY + 0.02 + sw * 0.3, 0.15);
    tapHammer.rotation.z = -sw * 0.5;
    const open = smooth(tap / 0.12) * (1 - smooth((tap - 0.5) / 1.3));
    crack1.visible = tap > 0 && open > 0.02;
    crack1.scale.set(open, 0.4 + open, 1);
    crack1.position.x = BX - 0.8 * (1 - open);
    // the tail breaks; cracks race down
    const br = t - W.breakIt - 0.1;
    tipG.rotation.z = br > 0 ? -1.2 * Math.min(1, br * 4) : 0;
    tipG.position.x = BX + (br > 0 ? 0.35 * Math.min(1, br * 3) : 0);
    tipG.position.y = BREAK_Y + Y0 + (br > 0 ? 0.3 * Math.min(1, br * 3) - 2.0 * Math.max(0, br - 0.3) ** 2 : 0);
    tipG.visible = br < 1.2;
    const front = lerp(BREAK_Y, 0.8, clamp01((t - W.cracksRace + 0.1) / 1.2));
    for (const w of web) w.m.visible = t > W.cracksRace - 0.1 && w.y >= front && !boom;
    for (const m of [inkM, inkBottom, shell, coreG]) m.visible = !boom;
    shatter(W.fourThousand + 0.75, t, BX, HY + 1.0, 0.1, 0.05);
  });

  // ---- update ---------------------------------------------------------------------
  const camV = new THREE.Vector3();
  const ranges = [[HL, -50, 50], [WS, 50, 150], [BP, 150, 250]];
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
