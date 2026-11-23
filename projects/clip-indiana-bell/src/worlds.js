// The three locations, all in one scene at different x offsets.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, hullMat, tex, wear, brickTex, woodTex, mudTex, plasterTex, signTex,
  Batch, boxMesh, cylMesh, facadeGeo, building, lampPost, barrel, crate, cribStack, jackScrew,
} from './kit.js';
import { makeCharacter } from './char.js';

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * x * (x * (6 * x - 15) + 10); };
const lerp = (a, b, u) => a + (b - a) * u;
const TAU = Math.PI * 2;

function ground(texture, w, d, x, z, y = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toonMap(texture));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.receiveShadow = true;
  return m;
}
function plankWalk(B, x0, x1, zc, depth, seed) {
  const r = rng(seed), tones = ['#b98f5e', '#a98052', '#c39b69', '#b28857'];
  B.box(flat(INK), x1 - x0, 0.1, depth - 0.04, (x0 + x1) / 2, 0.05, zc);
  for (let x = x0; x < x1; x += 0.32) B.box(tones[Math.floor(r() * 4)], 0.295, 0.15, depth, x + 0.16, 0.075 + r() * 0.012, zc + (r() - 0.5) * 0.05);
  B.box('#8c6843', x1 - x0, 0.2, 0.18, (x0 + x1) / 2, 0.1, zc + depth / 2 + 0.07, { hull: 0.02 });
}

// ============================================================ 1. STREET
export function buildStreet() {
  const g = new THREE.Group();
  const B = new Batch();
  g.add(ground(mudTex('#9c7b5c', 11, [36, 20]), 180, 100, 0, 14));
  plankWalk(B, -26, 26, 1.4, 2.8, 4);
  plankWalk(B, -26, 26, 10.8, 4.8, 5);

  const bell = building({ seed: 5, sign: { lines: ['INDIANA', 'BELL'], w: 3.7, h: 1.65 }, plaque: { text: '1930', x: 1.45 }, awning: true });
  bell.position.set(0, 0, -4.5);
  g.add(bell);
  const nb = [
    [{ W: 7, D: 8, floors: 3, brick: '#c9a25a', seed: 8, doorColor: '#7a4038' }, -8.25],
    [{ W: 8, D: 8, floors: 4, brick: '#6f8f8a', seed: 9, doorColor: '#40352f' }, 8.8],
    [{ W: 9, D: 8, floors: 4, brick: '#b7705a', seed: 10 }, -16.6],
    [{ W: 9, D: 8, floors: 3, brick: '#d0b070', seed: 13 }, 17.6],
  ];
  for (const [o, x] of nb) {
    const b = building({ roof: false, ...o });
    b.position.set(x, 0, -4);
    g.add(b);
  }
  lampPost(B, 0.6, 0.15, 10.25, 3.3); // foreground, near the lens at the start
  lampPost(B, -3.7, 0.15, 2.45, 3.3);
  lampPost(B, 6.4, 0.15, 2.45, 3.3);
  barrel(B, 2.95, 0.15, 0.75);
  crate(B, 3.75, 0.15, 0.7, 0.7, 0.2);
  crate(B, 3.7, 0.85, 0.7, 0.5, -0.3, '#b98954');
  barrel(B, -3.1, 0.15, 0.7);
  g.add(B.build());

  const man = makeCharacter({ seed: 21, hat: 'bowler', jacket: '#3f7f86', trousers: '#54463a', tie: '#c8553d', hair: '#4a2f22', look: 1.5, eyesUp: true });
  man.g.position.set(-0.4, 0.16, 2.1);
  g.add(man.g);

  return {
    g,
    update(t, cam) {
      const b = Math.sin(t * TAU * 0.45);
      man.pose({
        bob: 0.012 * b,
        lean: -0.04,
        head: 0.3 + 0.03 * Math.sin(t * TAU * 0.3 + 1),
        armR: { hang: 0.1 + 0.05 * b, bendHang: 0.12 },
        armL: { hang: -0.12 - 0.04 * b, bendHang: -0.1 },
      });
      man.face(cam, 0, 0.7, 0.2);
    },
  };
}

// ============================================================ 2 + 4. OFFICE
function candlestickPhone() {
  const g = new THREE.Group();
  const body = '#2f3d44', brass = '#d2a84f';
  const add = (m, x, y, z, rz = 0) => { m.position.set(x, y, z); m.rotation.z = rz; g.add(m); return m; };
  add(cylMesh(body, 0.055, 0.085, 0.035, 0.008), 0, 0.018, 0);
  add(cylMesh(body, 0.016, 0.02, 0.2, 0.007), 0, 0.135, 0);
  add(cylMesh(brass, 0.024, 0.024, 0.02, 0.006), 0, 0.045, 0);
  // mouthpiece on top
  add(cylMesh(body, 0.03, 0.03, 0.05, 0.007), 0, 0.25, 0);
  const mp = add(cylMesh(body, 0.045, 0.02, 0.05, 0.007), 0.0, 0.27, 0.03);
  mp.rotation.x = Math.PI / 2 - 0.25;
  // hook and receiver
  add(boxMesh(brass, 0.09, 0.012, 0.012, 0.005), -0.05, 0.19, 0);
  add(cylMesh(body, 0.02, 0.026, 0.13, 0.007), -0.1, 0.165, 0);
  add(cylMesh(body, 0.036, 0.022, 0.03, 0.007), -0.1, 0.09, 0);
  // bell box beside it
  add(boxMesh('#8a5a3a', 0.11, 0.07, 0.1, 0.007), 0.13, 0.035, -0.02);
  for (const dx of [-0.028, 0.028]) add(cylMesh(brass, 0.012, 0.03, 0.03, 0.006), 0.13 + dx, 0.085, -0.02);
  return g;
}

export function buildOffice() {
  const g = new THREE.Group();
  const B = new Batch();
  const r = rng(77);
  // floor planks
  const tones = ['#a9774a', '#9c6c42', '#b28050'];
  for (let z = -2.4; z < 4.4; z += 0.3) B.box(tones[Math.floor(r() * 3)], 9, 0.06, 0.29, 0, -0.03, z + 0.15);
  B.box(flat(INK), 9, 0.04, 7, 0, -0.05, 1);
  // rug
  B.box(toonMap(tex(256, 256, (c, w, h) => {
    c.fillStyle = '#9a3f37'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e8cf9a'; c.lineWidth = 10; c.strokeRect(18, 18, w - 36, h - 36);
    c.lineWidth = 4; c.strokeRect(40, 40, w - 80, h - 80);
    wear(c, w, h, rng(4), { stains: 6, chips: 4, scratches: 3 });
  })), 3.4, 0.02, 2.2, 0.1, 0.012, 0.4);
  // back wall with a real window opening
  const wall = new THREE.Mesh(facadeGeo(9, 3.9, [{ x: 0, y: 1.15, w: 2.6, h: 1.95 }], null, 0.3), toonMap(plasterTex('#86a89c', 31, '#7c9f93')));
  wall.position.set(0, 0, -2.4);
  wall.receiveShadow = true;
  g.add(wall);
  const wd = toonMap(woodTex('#7c5237', 3, 5));
  B.box(wd, 9, 1.0, 0.06, 0, 0.5, -2.37);
  B.box('#6a432c', 9, 0.08, 0.12, 0, 1.04, -2.35, { hull: 0.012 });
  B.box('#6a432c', 9, 0.16, 0.08, 0, 0.08, -2.34);
  const cas = '#ecdfc2';
  for (const sg of [-1, 1]) B.box(cas, 0.16, 2.2, 0.1, sg * 1.38, 2.13, -2.36, { hull: 0.014 });
  B.box(cas, 3.1, 0.18, 0.14, 0, 3.2, -2.36, { hull: 0.014 });
  B.box(cas, 3.2, 0.08, 0.34, 0, 1.11, -2.3, { hull: 0.014 });
  B.box(cas, 0.08, 1.95, 0.08, 0, 2.125, -2.55, { hull: 0.012 });
  B.box(cas, 2.6, 0.08, 0.08, 0, 2.25, -2.55, { hull: 0.012 });
  // side walls and ceiling
  const pl = toonMap(plasterTex('#86a89c', 32, '#7c9f93'));
  for (const sg of [-1, 1]) B.box(pl, 0.2, 3.9, 8, sg * 4.6, 1.95, 1.6);
  B.box(flat('#d9cba8'), 9.4, 0.2, 8, 0, 4.0, 1.6);
  for (let z = -1.6; z < 4; z += 1.1) B.box('#8a5a3a', 9.2, 0.16, 0.2, 0, 3.84, z, { hull: 0.014 });
  // wall clock and calendar
  B.cyl('#6a432c', 0.34, 0.34, 0.08, -2.25, 2.55, -2.34, { rx: Math.PI / 2, hull: 0.016, seg: 24 });
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.29, 28), toonMap(tex(256, 256, (c, w) => {
    c.fillStyle = '#f3e8cf'; c.fillRect(0, 0, w, w);
    c.strokeStyle = INK; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU; c.lineWidth = 7;
      c.beginPath(); c.moveTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); c.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); c.stroke();
    }
    c.lineWidth = 10; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + 52, 128 - 38); c.stroke();
    c.lineWidth = 7; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 - 20, 128 - 86); c.stroke();
  })));
  clock.position.set(-2.25, 2.55, -2.295);
  g.add(clock);
  B.box(flat(INK), 0.66, 0.86, 0.03, 2.2, 2.3, -2.37);
  B.plane(toonMap(signTex(['1930'], { w: 300, h: 400, bg: '#f3e8cf', fg: '#b5483a', pad: 0.3, seed: 8 })), 0.6, 0.8, 2.2, 2.3, -2.35);
  // filing cabinet
  B.box('#6f8478', 0.9, 1.5, 0.6, -2.6, 0.75, -1.95, { hull: 0.018 });
  for (let i = 0; i < 3; i++) {
    B.box('#7d9386', 0.78, 0.4, 0.03, -2.6, 0.3 + i * 0.47, -1.64, { hull: 0.012 });
    B.box('#d2a84f', 0.2, 0.04, 0.04, -2.6, 0.36 + i * 0.47, -1.61);
  }
  // desk
  const desk = toonMap(woodTex('#b0763f', 6, 3));
  B.box(desk, 2.1, 0.07, 0.95, 0.1, 0.78, 0.2, { hull: 0.016 });
  B.box(desk, 2.0, 0.74, 0.05, 0.1, 0.375, 0.6, { hull: 0.014 });
  for (const sx of [-0.9, 1.1]) B.box(desk, 0.05, 0.74, 0.86, sx, 0.375, 0.2, { hull: 0.014 });
  // desk nameplate (in-world label)
  B.box('#d2a84f', 0.9, 0.3, 0.04, 0.12, 0.5, 0.645, { hull: 0.014 });
  B.plane(toonMap(signTex(['600 AT WORK'], { w: 1024, h: 300, bg: '#f1e4c3', font: '"Arial Black", Impact, sans-serif', weight: '900', pad: 0.2, seed: 5 })), 0.84, 0.245, 0.12, 0.5, 0.667);
  // papers and an ink pot on the desk
  B.box('#f3ead6', 0.3, 0.012, 0.22, 0.55, 0.822, 0.35, { ry: 0.2, hull: 0.006 });
  B.box('#efe3c8', 0.3, 0.012, 0.22, 0.62, 0.834, 0.3, { ry: -0.15, hull: 0.006 });
  B.cyl('#39424a', 0.035, 0.045, 0.06, 0.93, 0.845, 0.4, { hull: 0.008 });
  // switchboard cabinet behind her, to the right
  const SB = new THREE.Matrix4().makeRotationY(-0.38).setPosition(0.8, 0, -0.95);
  const cab = toonMap(woodTex('#8a5a3a', 9, 2));
  B.box(cab, 0.95, 1.95, 0.4, 0, 0.975, 0, { M: SB, hull: 0.02 });
  B.box(cab, 1.05, 0.08, 0.5, 0, 1.99, 0, { M: SB, hull: 0.018 });
  B.box(cab, 0.95, 0.07, 0.34, 0, 0.9, 0.3, { M: SB, rx: 0.18, hull: 0.014 });
  B.plane(toonMap(tex(512, 512, (c, w, h) => {
    c.fillStyle = '#2f3d44'; c.fillRect(0, 0, w, h);
    const rr = rng(5);
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) {
      const x = 44 + i * 53, y = 60 + j * 50;
      c.fillStyle = '#11181c'; c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fill();
      c.strokeStyle = '#d2a84f'; c.lineWidth = 4; c.stroke();
      if (rr() < 0.18) { c.fillStyle = '#ffd97a'; c.beginPath(); c.arc(x, y - 22, 7, 0, TAU); c.fill(); }
    }
    c.fillStyle = '#e9dcc0'; c.fillRect(30, 10, w - 60, 22);
  })), 0.85, 0.9, 0, 1.47, 0.205, { M: SB });
  const cords = ['#b5483a', '#d2a84f', '#5f8a6a', '#b5483a'];
  cords.forEach((c, i) => {
    B.cyl(c, 0.011, 0.011, 0.42 + i * 0.09, -0.3 + i * 0.2, 1.13 + i * 0.045, 0.3, { M: SB, rx: -0.42, rz: 0.12 - i * 0.07, seg: 6, hull: 0.006 });
    B.cyl('#d2a84f', 0.02, 0.02, 0.07, -0.3 + i * 0.2, 0.97, 0.36, { M: SB, seg: 8, hull: 0.006 });
  });
  // pendant lamp near the lens (blurred foreground) and one deeper in the room
  for (const [x, z, yb] of [[-0.62, 1.32, 1.72], [1.9, -1.0, 2.75]]) {
    B.cyl('#3a3438', 0.008, 0.008, 3.9 - yb - 0.2, x, (3.9 + yb + 0.2) / 2, z, { seg: 6 });
    toon('#3f6b5c').userData.noCast = true;
    B.cyl('#3f6b5c', 0.06, 0.3, 0.22, x, yb + 0.11, z, { hull: 0.016, seg: 20 });
    B.cyl(flat('#ffe9a8'), 0.07, 0.07, 0.05, x, yb + 0.01, z, { seg: 12 });
  }
  g.add(B.build());

  // cup on the desk (shot 2 only)
  const deskCup = new THREE.Group();
  deskCup.add(cylMesh('#f6efe0', 0.045, 0.036, 0.085, 0.008));
  deskCup.position.set(-0.62, 0.86, 0.36);
  g.add(deskCup);
  const phone = candlestickPhone();
  phone.position.set(-0.4, 0.815, 0.12);
  g.add(phone);
  // live patch cord
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 6), toon('#b5483a'));
  g.add(cord);
  const plug = cylMesh('#d2a84f', 0.018, 0.018, 0.07, 0.006, 8);
  g.add(plug);

  // street scenery outside the window; it slides sideways because the building is turning
  const outside = new THREE.Group();
  const OB = new Batch();
  outside.add(ground(mudTex('#9c7b5c', 12, [16, 4]), 90, 22, 0, -12, -0.7));
  const cols = ['#c9a25a', '#b7705a', '#6f8f8a', '#d0b070', '#a9573f', '#8c9a6a', '#c98f6a', '#6f8f8a'];
  let x = -34;
  const rr = rng(40);
  cols.forEach((c, i) => {
    const W = 5.4 + Math.floor(rr() * 3) * 0.85;
    const b = building({ W, D: 6, floors: 2 + Math.floor(rr() * 3), brick: c, seed: 50 + i, roof: false, gh: 2.9, awning: i % 2 === 0, doorColor: i % 2 ? '#40352f' : '#7a4038' });
    b.position.set(x + W / 2, -2.0, -13.5);
    outside.add(b);
    x += W + 0.25;
  });
  for (let i = 0; i < 9; i++) lampPost(OB, -22 + i * 5.2, -0.7, -6.4, 3.4);
  outside.add(OB.build());
  const PW = new Batch();
  plankWalk(PW, -36, 36, -8.6, 3.2, 9);
  const pw = PW.build();
  pw.position.y = -0.7;
  outside.add(pw);
  g.add(outside);

  const op = makeCharacter({ seed: 33, jacket: '#c8553d', trousers: '#6b3a35', tie: '#2f5a5a', hair: '#7a3b22', look: 0.5, cup: true, blob: false });
  op.g.position.set(-0.15, 0.05, -0.42);
  g.add(op.g);

  const jacks = [[0.5, 1.28], [0.56, 1.12], [0.47, 1.2], [0.58, 1.33]];
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  return {
    g,
    update(t, cam) {
      const close = t >= 9.5;
      outside.position.set(-1.4 + 0.42 * (t - 4), 0, 0);
      const b = Math.sin(t * TAU * 0.4);
      const pose = { bob: 0.008 * b, head: 0.03 * Math.sin(t * TAU * 0.27 + 0.6), armL: { x: -0.33, y: 0.86, bend: 1 } };
      deskCup.visible = !close;
      op.cup.visible = close;
      cord.visible = plug.visible = !close;
      if (!close) {
        // plug a cord from jack to jack, unhurried
        const ph = (t - 4.0) / 1.5, i = Math.floor(ph), u = smooth((ph - i - 0.45) / 0.4);
        const a = jacks[((i % 4) + 4) % 4], c = jacks[(((i + 1) % 4) + 4) % 4];
        const hx = lerp(a[0], c[0], u), hy = lerp(a[1], c[1], u) - 0.05 * Math.sin(u * Math.PI);
        pose.armR = { x: hx, y: hy, bend: 1 };
        pose.head += 0.05;
      } else {
        const s = smooth((t - 12.45) / 0.6) - 0.8 * smooth((t - 13.75) / 0.7);
        pose.armR = { x: lerp(0.25, 0.14, s), y: lerp(0.86, 1.11, s), bend: 1 };
        pose.cupTilt = 0.55 * s;
        pose.head = -0.07 * s + 0.02 * Math.sin(t * TAU * 0.27);
      }
      op.pose(pose);
      op.face(cam, 0, 0.5, 0.12);
      if (!close) {
        g.updateWorldMatrix(true, true);
        op.arms[1].hand.getWorldPosition(va);
        vb.set(0.62, 0.99, -0.62);
        g.worldToLocal(va);
        dir.subVectors(va, vb);
        const len = dir.length();
        cord.position.copy(va).add(vb).multiplyScalar(0.5);
        cord.quaternion.setFromUnitVectors(up, dir.normalize());
        cord.scale.set(1, len, 1);
        plug.position.copy(va);
        plug.quaternion.copy(cord.quaternion);
      }
      // the phone jiggles while it rings (shot 4)
      const ring = t >= 12.2 && !(t > 13.25 && t < 13.6) ? 1 : 0;
      phone.rotation.z = ring * 0.085 * Math.sin(t * TAU * 11);
      phone.position.y = 0.815 + ring * 0.006 * Math.abs(Math.sin(t * TAU * 11));
      phone.position.x = -0.4 + ring * 0.004 * Math.sin(t * TAU * 7);
    },
  };
}

// ============================================================ 3. THE LOT
export function buildLot() {
  const g = new THREE.Group();
  const B = new Batch();
  g.add(ground(mudTex('#b08d62', 21, [30, 30]), 220, 220, 0, 0));
  // crib stacks with rollers on a grid under the building's turning circle
  for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) {
    const x = i * 3.2, z = k * 3.2;
    if (Math.hypot(x, z) > 8.4) continue;
    cribStack(B, x, z);
  }
  // jackscrews between the stacks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.26;
    jackScrew(B, Math.cos(a) * 4.9, Math.sin(a) * 4.9, 1.0, { ry: a * 3 });
  }
  // the two hero jacks the workers crank, each holding a track beam
  for (const sx of [-1.33, 1.33]) {
    jackScrew(B, sx, 8.2, 1.0, { crank: false });
    B.box('#6a777c', 0.2, 0.2, 2.6, sx, 1.1, 7.1, { hull: 0.02 });
    cribStack(B, sx, 6.9 - 0.35, { rollers: false });
  }
  // banner poles
  for (const sx of [-3.35, 3.35]) {
    B.cyl('#8c6843', 0.07, 0.1, 5.0, sx, 2.5, 7.45, { hull: 0.025 });
    B.cyl('#d2a84f', 0.02, 0.12, 0.16, sx, 5.08, 7.45, { hull: 0.02 });
  }
  // contractor's board: the weight
  const BM = new THREE.Matrix4().makeRotationY(-0.2).setPosition(4.35, 0, 9.6);
  for (const sx of [-0.85, 0.85]) B.box('#8c6843', 0.1, 2.5, 0.1, sx, 1.25, 0, { M: BM, hull: 0.02 });
  B.box(flat(INK), 2.3, 1.5, 0.06, 0, 1.85, 0.07, { M: BM });
  B.plane(toonMap(signTex(['11,000', 'TONS'], { w: 768, h: 480, bg: '#2f5a5a', fg: '#f3e6c2', font: '"Arial Black", Impact, sans-serif', weight: '900', seed: 15 })), 2.16, 1.36, 0, 1.85, 0.105, { M: BM });
  // yard dressing
  barrel(B, -1.55, 0, 10.55, 1.25);
  crate(B, -2.3, 0, 10.2, 0.9, 0.3);
  barrel(B, 6.6, 0, 6.8);
  barrel(B, 7.3, 0, 7.2);
  crate(B, -6.4, 0, 8.4, 0.8, 0.4);
  crate(B, -7.2, 0, 7.6, 0.7, -0.2, '#b98954');
  for (let i = 0; i < 5; i++) for (let k = 0; k < 3 - Math.floor(i / 2); k++) B.box(['#b98954', '#a87a48', '#c4955f'][(i + k) % 3], 3.4, 0.2, 0.3, -7.6 + (i % 2) * 0.1, 0.1 + i * 0.2, 4.2 + k * 0.32 + Math.floor(i / 2) * 0.16, { ry: 0.15, hull: i === 0 ? 0.02 : 0 });
  lampPost(B, -8.6, 0, 10.4, 3.6);
  lampPost(B, 9.2, 0, 10.2, 3.6);
  // plank fence at the back of the lot
  const fr = rng(3);
  for (let x = -26; x < 26; x += 0.42) B.box(['#b98f5e', '#a98052', '#c39b69'][Math.floor(fr() * 3)], 0.38, 1.7 + fr() * 0.25, 0.06, x, 0.9, -10.4);
  B.box('#8c6843', 52, 0.12, 0.1, 0, 1.3, -10.33);
  g.add(B.build());

  // the neighbours around the lot
  const nb = [
    [{ W: 10, D: 8, floors: 4, brick: '#c9a25a', seed: 61 }, -15.5, -17, 0],
    [{ W: 8, D: 8, floors: 6, brick: '#6f8f8a', seed: 62 }, -5.2, -17.5, 0],
    [{ W: 10, D: 8, floors: 3, brick: '#b7705a', seed: 63 }, 5, -17, 0],
    [{ W: 9, D: 8, floors: 5, brick: '#d0b070', seed: 64 }, 15.6, -17.5, 0],
    [{ W: 9, D: 8, floors: 4, brick: '#8c9a6a', seed: 65 }, -19, -3, Math.PI / 2],
    [{ W: 10, D: 8, floors: 3, brick: '#c98f6a', seed: 66 }, 19.5, -2, -Math.PI / 2],
    [{ W: 9, D: 8, floors: 5, brick: '#b7705a', seed: 67 }, -26.5, -17, 0],
    [{ W: 9, D: 8, floors: 4, brick: '#6f8f8a', seed: 68 }, 26.5, -17, 0],
  ];
  for (const [o, x, z, ry] of nb) {
    const b = building(o);
    b.position.set(x, 0, z);
    b.rotation.y = ry;
    g.add(b);
  }

  // the building itself, on needle beams, turning
  const bell = building({ seed: 5, sign: { lines: ['INDIANA', 'BELL'], w: 3.7, h: 1.65 }, plaque: { text: '1930', x: 1.45 }, awning: true });
  const NB = new Batch();
  for (const z of [-3.4, -1.15, 1.15, 3.4]) NB.box('#59666b', 10.6, 0.2, 0.3, 0, -0.1, z, { hull: 0.025 });
  for (const x of [-3.4, 3.4]) NB.box('#59666b', 0.3, 0.2, 10.6, x, -0.1, 0, { hull: 0.025 });
  bell.add(NB.build());
  bell.position.set(0, 1.2, 0);
  g.add(bell);

  // banner cloth, unfurls from the cross pole
  const banner = new THREE.Group();
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 2.0), toonMap(signTex(['15 INCHES', 'AN HOUR'], { w: 1536, h: 512, bg: '#f1e4c3', fg: '#b5483a', font: '"Arial Black", Impact, sans-serif', weight: '900', pad: 0.1, seed: 22 }), { side: THREE.DoubleSide }));
  cloth.position.y = -1.0;
  cloth.castShadow = true;
  const clothInk = new THREE.Mesh(new THREE.PlaneGeometry(6.12, 2.1), new THREE.MeshBasicMaterial({ color: INK, side: THREE.DoubleSide }));
  clothInk.position.set(0, -1.0, -0.02);
  const rod = cylMesh('#8c6843', 0.045, 0.045, 6.7, 0.02, 8);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, 4.66, 7.45);
  g.add(rod);
  banner.add(cloth, clothInk);
  banner.position.set(0, 4.62, 7.47);
  g.add(banner);

  // crank bars
  const cranks = [-1.33, 1.33].map((sx) => {
    const c = cylMesh('#3f474a', 0.024, 0.024, 0.62, 0.012, 8);
    c.children.forEach((m) => (m.rotation.z = Math.PI / 2));
    const h = new THREE.Group();
    h.add(c);
    h.position.set(sx, 0.82, 8.2);
    g.add(h);
    return h;
  });
  const w1 = makeCharacter({ seed: 41, hat: 'cap', hatColor: '#4d6f96', jacket: '#4d6f96', trousers: '#3d4f6b', tie: '#d2a84f', hair: '#3a2a22', look: -0.8 });
  w1.g.position.set(-0.86, 0, 8.32);
  const w2 = makeCharacter({ seed: 42, hat: 'cap', hatColor: '#7c8a45', jacket: '#7c8a45', trousers: '#5a5a33', tie: '#b5483a', hair: '#7a3b22', look: 0.8, glasses: true });
  w2.g.position.set(0.86, 0, 8.32);
  g.add(w1.g, w2.g);

  return {
    g,
    update(t, cam) {
      bell.rotation.y = smooth((t - 9.3) / 2.4) * Math.PI / 2;
      const u = clamp01((t - 10.95) / 0.5);
      const back = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); // ease-out-back
      banner.scale.set(1, Math.max(0.001, u <= 0 ? 0.001 : back), 1);
      banner.visible = rod.visible = u > 0;
      [[w1, -1, 0], [w2, 1, 1.9]].forEach(([w, sg, ph], i) => {
        const a = t * TAU * 0.6 + ph;
        cranks[i].rotation.y = a;
        const hx = sg * (0.47 + 0.27 * Math.cos(a)), hy = 0.84 + 0.02 * Math.sin(a);
        const near = { x: hx, y: hy, bend: sg };
        const far = { x: hx - sg * 0.16, y: hy + 0.01, bend: sg };
        w.pose({
          bob: 0.012 * Math.sin(a), lean: -sg * (0.1 + 0.05 * Math.cos(a)), head: sg * 0.05 * Math.cos(a),
          armR: sg > 0 ? near : far, armL: sg > 0 ? far : near,
        });
        w.face(cam, 0, 0.6, 0.5);
      });
    },
  };
}
