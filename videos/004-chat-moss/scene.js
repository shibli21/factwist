// World for 004-chat-moss: "The Railway That Floats on a Swamp".
// Seven Storybook Diorama locations laid out along x:
//   x = 0    : Chat Moss bog edge & surveyor's table (shots 1-2)
//   x = 80   : Deep peat plank & sinking surveyor (shot 3)
//   x = 160  : Parliament committee room 1825 (shots 4-5a)
//   x = 240  : Construction on the bog — Stephenson, tipper wagons & board meeting (shots 5b-7)
//   x = 320  : Completed Chat Moss line, Jan 1830 Rocket run (shot 8)
//   x = 400  : Cool cutaway diorama — tar-barrel drains, layered raft, snowshoe test (shots 9-11)
//   x = 490  : Modern electrified Chat Moss line with cutaway raft beneath (shot 12)
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, woodTex, mudTex, signTex,
  Batch, boxMesh, cylMesh, barrel, crate,
} from '@kit/kit.js';
import { makeSet, makeCharacter } from '@kit/char.js';
import { W } from './camera.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * x * (x * (6 * x - 15) + 10); };
const lerp = (a, b, u) => a + (b - a) * u;

// ---- custom painted canvas textures -----------------------------------------
function peatSurfaceTex(seed = 41, repeat = [12, 12]) {
  return tex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#4b4032';
    c.fillRect(0, 0, w, h);
    // mossy tussocks & dark wet bog pools
    for (let i = 0; i < 45; i++) {
      c.fillStyle = i % 3 === 0 ? '#322920' : i % 3 === 1 ? '#5f683e' : '#594a39';
      c.beginPath();
      c.ellipse(r() * w, r() * h, 18 + r() * 68, 10 + r() * 34, (r() - 0.5) * 1.2, 0, TAU);
      c.fill();
    }
    // subtle heather & wet glint specks
    for (let i = 0; i < 55; i++) {
      c.fillStyle = i % 2 ? 'rgba(130,90,112,0.38)' : 'rgba(125,148,140,0.28)';
      c.beginPath();
      c.ellipse(r() * w, r() * h, 5 + r() * 14, 3 + r() * 8, r(), 0, TAU);
      c.fill();
    }
    wear(c, w, h, r, { stains: 10, chips: 8, scratches: 6 });
  }, repeat);
}

function peatCutawayTex(seed = 51) {
  return tex(512, 512, (c, w, h) => {
    const r = rng(seed);
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#4f3f2f');
    g.addColorStop(0.25, '#3b2e23');
    g.addColorStop(0.7, '#2d221a');
    g.addColorStop(1, '#231914');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // fibrous peat strata and rootlets
    for (let i = 0; i < 65; i++) {
      c.strokeStyle = i % 2 ? 'rgba(102,80,58,0.45)' : 'rgba(26,18,14,0.5)';
      c.lineWidth = 2 + r() * 4;
      const y = r() * h, x = r() * w, l = 30 + r() * 110;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + l * 0.5, y + (r() - 0.5) * 14, x + l, y + (r() - 0.5) * 8);
      c.stroke();
    }
    // tiny trapped water pockets
    for (let i = 0; i < 18; i++) {
      c.fillStyle = 'rgba(72,102,110,0.34)';
      c.beginPath();
      c.ellipse(r() * w, r() * h, 14 + r() * 32, 4 + r() * 9, 0, 0, TAU);
      c.fill();
    }
    wear(c, w, h, r, { stains: 8, chips: 6, scratches: 6 });
  });
}

function heatherMatTex(seed = 61) {
  return tex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#62523d';
    c.fillRect(0, 0, w, h);
    const cols = ['#7e5673', '#5a6b3d', '#8c6a46', '#4d3c2b', '#9b7488'];
    for (let i = 0; i < 240; i++) {
      c.strokeStyle = cols[i % cols.length];
      c.lineWidth = 2 + r() * 3;
      const x = r() * w, y = r() * h, a = (r() - 0.5) * 1.4, l = 14 + r() * 28;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      c.stroke();
    }
  }, [3, 1]);
}

function gravelTex(seed = 71) {
  return tex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#9b9180';
    c.fillRect(0, 0, w, h);
    const cols = ['#847a6b', '#b5aa97', '#6c6458', '#c6bcab', '#7a7266'];
    for (let i = 0; i < 380; i++) {
      c.fillStyle = cols[i % cols.length];
      c.beginPath();
      c.ellipse(r() * w, r() * h, 3 + r() * 6, 2 + r() * 5, r() * TAU, 0, TAU);
      c.fill();
    }
  }, [4, 2]);
}

function routeMapTex() {
  return tex(1024, 640, (c, w, h) => {
    const r = rng(1825);
    c.fillStyle = '#efe2c2';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = INK;
    c.lineWidth = 14;
    c.strokeRect(22, 22, w - 44, h - 44);
    c.lineWidth = 4;
    c.strokeRect(36, 36, w - 72, h - 72);
    // coast & subtle terrain contours
    c.fillStyle = '#b4ccd0';
    c.beginPath();
    c.moveTo(36, 36); c.lineTo(155, 36); c.quadraticCurveTo(130, 320, 170, h - 36); c.lineTo(36, h - 36); c.closePath();
    c.fill();
    // Chat Moss dark bog patch right across the middle
    c.fillStyle = '#6c774d';
    c.strokeStyle = INK;
    c.lineWidth = 6;
    c.beginPath();
    c.ellipse(w * 0.54, h * 0.53, 185, 118, -0.08, 0, TAU);
    c.fill();
    c.stroke();
    // wet bog texture lines inside moss
    c.strokeStyle = '#3d452c';
    c.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      const mx = w * 0.54 + (r() - 0.5) * 260, my = h * 0.53 + (r() - 0.5) * 150;
      c.beginPath(); c.moveTo(mx - 22, my); c.lineTo(mx + 22, my); c.stroke();
    }
    // proposed railway dashed red line straight through Chat Moss
    c.strokeStyle = '#b6392c';
    c.lineWidth = 10;
    c.setLineDash([22, 14]);
    c.beginPath();
    c.moveTo(165, h * 0.56);
    c.lineTo(860, h * 0.49);
    c.stroke();
    c.setLineDash([]);
    // city dots
    for (const [cx, cy, label, align] of [[165, h * 0.56, 'LIVERPOOL', 'left'], [860, h * 0.49, 'MANCHESTER', 'right']]) {
      c.fillStyle = '#b6392c';
      c.beginPath(); c.arc(cx, cy, 16, 0, TAU); c.fill();
      c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
      c.fillStyle = INK;
      c.font = 'bold 42px Georgia';
      c.textAlign = align;
      c.fillText(label, align === 'left' ? cx - 35 : cx + 35, cy - 34);
    }
    // central title & moss label
    c.fillStyle = INK;
    c.textAlign = 'center';
    c.font = 'bold 48px Georgia';
    c.fillText('PROPOSED RAILWAY — 1825', w / 2, 108);
    c.fillStyle = '#f8efd8';
    c.font = 'bold 46px Georgia';
    c.fillText('CHAT MOSS', w * 0.54, h * 0.53 + 10);
    c.font = 'bold 30px Georgia';
    c.fillText('4 MILES OF PEAT', w * 0.54, h * 0.53 + 52);
    wear(c, w, h, r, { stains: 5, chips: 6, scratches: 4, light: '239,226,192' });
  });
}

function chalkboardTex() {
  return tex(768, 576, (c, w, h) => {
    const r = rng(270);
    c.fillStyle = '#2c3a3a';
    c.fillRect(0, 0, w, h);
    // chalk dust smudges
    for (let i = 0; i < 18; i++) {
      const g = c.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 80 + r() * 90);
      g.addColorStop(0, 'rgba(244,237,220,0.06)');
      g.addColorStop(1, 'rgba(244,237,220,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
    c.strokeStyle = '#ece2c6';
    c.lineWidth = 6;
    c.strokeRect(24, 24, w - 48, h - 48);
    c.fillStyle = '#f5ebd1';
    c.textAlign = 'center';
    c.font = 'bold 54px Georgia';
    c.fillText('DIG TO SOLID', w / 2, 118);
    c.fillText('GROUND:', w / 2, 180);
    c.fillStyle = '#f3cb6c';
    c.font = 'bold 118px Georgia';
    c.fillText('£270,000', w / 2, 326);
    // red chalk X through "FLOATING TRACK"
    c.fillStyle = '#e5dac0';
    c.font = 'bold 44px Georgia';
    c.fillText('IMPOSSIBLE!', w / 2, 468);
    c.strokeStyle = '#d45242';
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(150, 412); c.lineTo(618, 412);
    c.stroke();
  });
}

// ---- reusable diorama prop builders -----------------------------------------
function tree(B, x, y, z, s, seed) {
  const r = rng(seed), greens = ['#637c4c', '#738c56', '#566d42', '#7e935d'];
  B.cyl('#6e4c34', 0.14 * s, 0.24 * s, 2.3 * s, x, y + 1.15 * s, z, { hull: 0.04, seg: 8 });
  for (let i = 0; i < 4; i++) {
    const a = r() * TAU, rad = (0.85 + r() * 0.45) * s;
    B.sph(greens[i % 4], rad, x + Math.cos(a) * 0.6 * s, y + (2.4 + r() * 0.9) * s, z + Math.sin(a) * 0.6 * s, { hull: 0.05 });
  }
}

function reeds(B, x, y, z, n, seed) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const h = 0.75 + r() * 0.85, dx = (r() - 0.5) * 1.1, dz = (r() - 0.5) * 0.8, lean = (r() - 0.5) * 0.32;
    B.cyl(['#688248', '#7d9254', '#566c3e'][i % 3], 0.008, 0.032, h, x + dx, y + h / 2, z + dz, { rz: lean, seg: 4, noEdge: true });
    if (i % 3 === 0) B.cyl('#5e3b25', 0.04, 0.04, 0.22, x + dx - Math.sin(lean) * h * 0.5, y + h, z + dz, { rz: lean, seg: 6, hull: 0.012 });
  }
}

function heatherClump(B, x, y, z, s, seed) {
  const r = rng(seed);
  const cols = ['#6d5442', '#7c5570', '#5b6c3f', '#89627b'];
  for (let i = 0; i < 5; i++) {
    const a = r() * TAU, rad = (0.22 + r() * 0.16) * s;
    B.sph(cols[i % cols.length], rad, x + Math.cos(a) * 0.25 * s, y + rad * 0.45, z + Math.sin(a) * 0.25 * s, { sy: 0.65, hull: 0.02, ws: 7, hs: 5 });
  }
}

function signPost(B, x, y, z, mainLines, subLine, ry = 0, scale = 1, bg = '#efe2c0') {
  const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
  const bw = 2.1 * scale, bh = (mainLines.length > 1 ? 1.08 : 0.72) * scale;
  const postH = (subLine ? 2.85 : 2.35) * scale;
  B.cyl('#7e5b3b', 0.07 * scale, 0.09 * scale, postH, 0, postH / 2, -0.07 * scale, { M, hull: 0.02 });
  const topY = postH - bh / 2 - 0.05 * scale;
  B.box(flat(INK), bw + 0.12 * scale, bh + 0.12 * scale, 0.06 * scale, 0, topY, 0, { M, noEdge: true });
  B.plane(toonMap(signTex(mainLines, { w: 1024, h: Math.round(1024 * bh / bw), bg, seed: Math.round(Math.abs(x * 7 + z * 13) + 5) })), bw, bh, 0, topY, 0.036 * scale, { M });
  if (subLine) {
    const sw = 1.45 * scale, sh = 0.56 * scale, sy = topY - bh / 2 - sh / 2 - 0.14 * scale;
    B.box(flat(INK), sw + 0.1 * scale, sh + 0.1 * scale, 0.06 * scale, 0, sy, 0, { M, noEdge: true });
    B.plane(toonMap(signTex([subLine], { w: 720, h: 280, bg: '#2f5a5a', fg: '#f3e6c2', seed: 19, pad: 0.16 })), sw, sh, 0, sy, 0.036 * scale, { M });
  }
}

function railTrack(B, x0, x1, y, z, opts = {}) {
  const { gauge = 1.44, step = 0.75, ballast = true, ballastW = 3.0, ballastH = 0.24 } = opts;
  const len = x1 - x0, cx = (x0 + x1) / 2;
  if (ballast) {
    B.box(toonMap(gravelTex(77)), len, ballastH, ballastW, cx, y + ballastH / 2, z, { hull: 0.03 });
  }
  const sy = y + (ballast ? ballastH : 0);
  for (let x = x0 + 0.35; x < x1 - 0.2; x += step) {
    B.box('#7a593a', 0.22, 0.12, gauge + 0.75, x, sy + 0.06, z, { hull: 0.015 });
    for (const sz of [-1, 1]) B.box('#4a5458', 0.16, 0.07, 0.14, x, sy + 0.14, z + sz * gauge / 2);
  }
  for (const sz of [-1, 1]) {
    B.box('#465258', len, 0.11, 0.08, cx, sy + 0.20, z + sz * gauge / 2, { hull: 0.016 });
  }
}

function wovenHurdleGroup(w = 2.6, d = 1.35, h = 0.14) {
  const B = new Batch();
  const cols = ['#a87d4e', '#946c40', '#b88c5a'];
  // outer wooden frame rails
  for (const sz of [-1, 1]) B.box('#7f5a35', w, h, 0.1, 0, h / 2, sz * (d / 2 - 0.05), { hull: 0.014 });
  for (const sx of [-1, 1]) B.box('#7f5a35', 0.1, h, d, sx * (w / 2 - 0.05), h / 2, 0, { hull: 0.014 });
  // woven cross-slats
  const nx = Math.max(4, Math.floor(w / 0.36));
  for (let i = 0; i < nx; i++) {
    const x = -w / 2 + 0.2 + (i * (w - 0.4)) / (nx - 1);
    B.box(cols[i % 3], 0.08, h * 0.75, d - 0.12, x, h * 0.5, 0);
  }
  const nz = 4;
  for (let j = 0; j < nz; j++) {
    const z = -d / 2 + 0.22 + (j * (d - 0.44)) / (nz - 1);
    B.box(cols[(j + 1) % 3], w - 0.12, h * 0.55, 0.12, 0, h * 0.58 + (j % 2 ? 0.015 : -0.015), z);
  }
  return B.build();
}

function tarBarrelMesh(len = 1.0, rad = 0.34) {
  const g = new THREE.Group();
  const B = new Batch();
  // outer stave cylinder horizontal along x
  B.cyl('#6e482c', rad * 0.9, rad * 0.9, len, 0, 0, 0, { rz: Math.PI / 2, hull: 0.022, seg: 14 });
  B.cyl('#7e5434', rad, rad, len * 0.55, 0, 0, 0, { rz: Math.PI / 2, seg: 14 });
  for (const dx of [-0.34, -0.14, 0.14, 0.34]) {
    B.cyl('#3d4347', rad * (Math.abs(dx) > 0.2 ? 0.93 : 1.02), rad * (Math.abs(dx) > 0.2 ? 0.93 : 1.02), 0.055, dx * len, 0, 0, { rz: Math.PI / 2, seg: 14 });
  }
  // hollow dark interior circles at both ends so it reads as an open pipe barrel
  for (const sg of [-1, 1]) {
    B.cyl(flat('#1f1716'), rad * 0.72, rad * 0.72, 0.02, sg * (len / 2 + 0.005), 0, 0, { rz: Math.PI / 2, noEdge: true, seg: 14 });
  }
  g.add(B.build());
  return g;
}

function makeTipperWagon() {
  const g = new THREE.Group();
  const baseB = new Batch();
  // wooden frame
  baseB.box('#785535', 1.75, 0.14, 1.08, 0, 0.48, 0, { hull: 0.02 });
  for (const sx of [-0.55, 0.55]) {
    baseB.cyl('#3c454a', 0.05, 0.05, 1.24, sx, 0.32, 0, { rx: Math.PI / 2, seg: 8 });
    for (const sz of [-0.56, 0.56]) {
      baseB.cyl('#465156', 0.31, 0.31, 0.08, sx, 0.32, sz, { rx: Math.PI / 2, hull: 0.018, seg: 12 });
      baseB.cyl('#b59062', 0.1, 0.1, 0.1, sx, 0.32, sz, { rx: Math.PI / 2, seg: 8 });
    }
  }
  g.add(baseB.build());

  // hinged bucket pivots at front (+x = 0.65, y = 0.58)
  const pivot = new THREE.Group();
  pivot.position.set(0.65, 0.58, 0);
  const bB = new Batch();
  const wMat = toonMap(woodTex('#b0824f', 12, 4));
  bB.box(wMat, 1.6, 0.1, 1.15, -0.65, 0.06, 0, { hull: 0.018 });
  for (const sz of [-0.56, 0.56]) bB.box(wMat, 1.7, 0.72, 0.08, -0.65, 0.44, sz, { hull: 0.018 });
  bB.box(wMat, 0.08, 0.72, 1.15, -1.46, 0.44, 0, { hull: 0.018 });
  bB.box(wMat, 0.08, 0.52, 1.15, 0.16, 0.34, 0, { rz: -0.25, hull: 0.018 });
  for (const sx of [-1.2, -0.65, -0.1]) {
    for (const sz of [-0.61, 0.61]) bB.box('#444c50', 0.08, 0.74, 0.04, sx, 0.44, sz);
  }
  pivot.add(bB.build());

  // heaped dark earth load inside bucket (scales down as it tips out)
  const load = new THREE.Group();
  const lB = new Batch();
  lB.sph('#5a422c', 0.52, -0.65, 0.68, 0, { sx: 1.35, sy: 0.65, sz: 0.9, hull: 0.025, ws: 9, hs: 7 });
  lB.sph('#4b3623', 0.34, -0.25, 0.72, 0.15, { sy: 0.65, hull: 0.02, ws: 8, hs: 6 });
  lB.sph('#674c34', 0.36, -1.0, 0.72, -0.12, { sy: 0.65, hull: 0.02, ws: 8, hs: 6 });
  load.add(lB.build());
  pivot.add(load);
  g.add(pivot);
  return { g, pivot, load };
}

function buildRocket() {
  const g = new THREE.Group();
  const B = new Batch();
  const YELLOW = '#e2b23b', BLACK = '#30353a', BRASS = '#d9a441', WOOD = '#9b6e41';

  // chassis frame
  B.box(BLACK, 3.6, 0.16, 1.42, 0, 0.58, 0, { hull: 0.02 });
  // ochre-yellow horizontal boiler barrel
  B.cyl(YELLOW, 0.52, 0.52, 2.05, 0.35, 1.24, 0, { rz: Math.PI / 2, hull: 0.03, seg: 18 });
  // brass boiler bands
  for (const bx of [-0.35, 0.35, 1.05]) B.cyl(BRASS, 0.54, 0.54, 0.08, bx, 1.24, 0, { rz: Math.PI / 2, seg: 18 });
  // front smokebox + tall flared Rocket chimney
  B.cyl(BLACK, 0.53, 0.53, 0.45, 1.48, 1.24, 0, { rz: Math.PI / 2, hull: 0.025, seg: 18 });
  B.cyl(BLACK, 0.17, 0.21, 2.15, 1.48, 2.55, 0, { hull: 0.025, seg: 14 });
  B.cyl(BRASS, 0.26, 0.17, 0.22, 1.48, 3.68, 0, { hull: 0.02, seg: 14 });
  // rear firebox & safety valve dome
  B.box(BLACK, 0.92, 1.25, 1.12, -1.05, 1.25, 0, { hull: 0.025 });
  B.cyl(BRASS, 0.18, 0.22, 0.48, -0.55, 1.98, 0, { hull: 0.02, seg: 12 });
  // slanted external steam cylinders on both sides (signature of Rocket!)
  for (const sz of [-0.76, 0.76]) {
    B.cyl(BRASS, 0.14, 0.14, 0.92, -0.35, 1.08, sz, { rz: 0.62, hull: 0.018, seg: 12 });
    B.box(BLACK, 0.18, 0.12, 0.18, 1.75, 0.62, sz * 0.72, { hull: 0.015 }); // front buffers
  }

  // tender behind Rocket (x = -3.7)
  B.box(BLACK, 2.1, 0.14, 1.4, -3.55, 0.56, 0, { hull: 0.02 });
  B.box(YELLOW, 1.9, 0.76, 1.32, -3.55, 1.02, 0, { hull: 0.024 });
  B.box(BLACK, 1.96, 0.08, 1.38, -3.55, 1.42, 0);
  // water barrel & coal mound in tender
  B.cyl('#8a5c36', 0.42, 0.42, 0.95, -3.85, 1.55, 0, { rz: Math.PI / 2, hull: 0.02, seg: 12 });
  B.sph('#2a2a2e', 0.48, -3.0, 1.45, 0, { sy: 0.65, hull: 0.02, ws: 8, hs: 6 });
  // coupler bar
  B.box(BLACK, 0.9, 0.08, 0.12, -2.15, 0.56, 0, { hull: 0.012 });

  // open 1830 wooden passenger coach behind tender (x = -7.4)
  B.box(BLACK, 3.8, 0.14, 1.46, -7.2, 0.56, 0, { hull: 0.02 });
  B.box(BLACK, 1.1, 0.08, 0.12, -4.95, 0.56, 0, { hull: 0.012 });
  B.box('#b84c38', 3.5, 0.95, 1.48, -7.2, 1.12, 0, { hull: 0.025 });
  B.box('#efe0bc', 3.54, 0.22, 1.50, -7.2, 1.48, 0);
  // roof posts & canopy
  for (const px of [-8.8, -7.2, -5.6]) {
    for (const sz of [-0.68, 0.68]) B.cyl(WOOD, 0.045, 0.045, 1.15, px, 2.1, sz, { seg: 6 });
  }
  B.box('#4a4f54', 3.8, 0.14, 1.66, -7.2, 2.72, 0, { hull: 0.025 });

  g.add(B.build());

  // rotating spoked wheels
  const wheels = [];
  const makeWheel = (rad, x, z) => {
    const wg = new THREE.Group();
    const wb = new Batch();
    wb.cyl(YELLOW, rad, rad, 0.09, 0, 0, 0, { rx: Math.PI / 2, hull: 0.018, seg: 18 });
    wb.cyl(BLACK, rad * 0.84, rad * 0.84, 0.105, 0, 0, 0, { rx: Math.PI / 2, seg: 16 });
    wb.cyl(BRASS, rad * 0.22, rad * 0.22, 0.14, 0, 0, 0, { rx: Math.PI / 2, seg: 10 });
    for (let k = 0; k < 4; k++) {
      wb.box(YELLOW, rad * 1.65, 0.06, 0.115, 0, 0, 0, { rz: (k * Math.PI) / 4 });
    }
    wg.add(wb.build());
    wg.position.set(x, rad + 0.02, z);
    g.add(wg);
    wheels.push({ wg, rad });
  };
  // big front driving wheels on Rocket + smaller trailing + tender + coach wheels
  for (const sz of [-0.74, 0.74]) {
    makeWheel(0.62, 0.85, sz);
    makeWheel(0.36, -0.95, sz);
    makeWheel(0.36, -2.95, sz);
    makeWheel(0.36, -4.15, sz);
    makeWheel(0.36, -6.0, sz);
    makeWheel(0.36, -8.4, sz);
  }

  // animated cotton-puff steam clouds from chimney (x = 1.48, y = 3.8)
  const puffs = [];
  for (let i = 0; i < 6; i++) {
    const pg = new THREE.Group();
    const r0 = 0.28 + (i % 3) * 0.07;
    const m = new THREE.Mesh(new THREE.SphereGeometry(r0, 10, 8), toon('#faf4e6'));
    const h = new THREE.Mesh(new THREE.SphereGeometry(r0 + 0.03, 10, 8), new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }));
    pg.add(m, h);
    g.add(pg);
    puffs.push(pg);
  }

  return {
    g,
    update(t, dist) {
      for (const w of wheels) w.wg.rotation.z = -dist / w.rad;
      puffs.forEach((p, i) => {
        const u = ((t * 1.35 + i / puffs.length) % 1);
        const arcY = 3.85 + Math.pow(u, 0.72) * 1.65 + Math.sin(u * 5 + i) * 0.14;
        const driftX = 1.48 - Math.pow(u, 1.25) * 3.8;
        p.position.set(driftX, arcY, Math.sin(i * 2.1 + u * 3) * 0.18);
        const sc = 0.55 + u * 1.25 * (1 - u * 0.4);
        p.scale.set(sc * 1.15, sc * 0.88, sc);
        p.visible = u < 0.94;
      });
    },
  };
}

function buildModernTrain() {
  const g = new THREE.Group();
  const B = new Batch();
  const BLUE = '#2e587a', CREAM = '#f2e8cf', STRIPE = '#c85a3a', DARK = '#353d44', GLASS = '#f8d88a';

  // 3 coupled sleek carriages
  for (let c = 0; c < 3; c++) {
    const cx = -c * 7.6;
    B.box(BLUE, 7.1, 2.05, 1.78, cx, 1.65, 0, { hull: 0.03 });
    B.box(CREAM, 7.14, 0.62, 1.80, cx, 1.82, 0);
    B.box(STRIPE, 7.16, 0.16, 1.82, cx, 1.15, 0);
    B.box(DARK, 6.8, 0.42, 1.56, cx, 0.48, 0, { hull: 0.02 });
    B.box('#566670', 6.9, 0.22, 1.62, cx, 2.75, 0, { hull: 0.02 });
    // roof HVAC pods
    B.box('#788790', 1.7, 0.24, 1.05, cx, 2.94, 0, { hull: 0.018 });
    // warm glowing windows on both sides
    for (let w = -2.4; w <= 2.41; w += 1.2) {
      for (const sz of [-0.915, 0.915]) {
        B.plane(flat(INK), 0.92, 0.62, cx + w, 1.86, sz, { ry: sz < 0 ? Math.PI : 0 });
        B.plane(flat(GLASS), 0.82, 0.52, cx + w, 1.86, sz + (sz > 0 ? 0.008 : -0.008), { ry: sz < 0 ? Math.PI : 0 });
      }
    }
    // bogie wheels
    for (const wx of [-2.2, 2.2]) {
      for (const sz of [-0.76, 0.76]) {
        B.cyl(DARK, 0.34, 0.34, 0.12, cx + wx, 0.36, sz, { rx: Math.PI / 2, seg: 12 });
      }
    }
    if (c < 2) B.box(DARK, 0.55, 1.85, 1.52, cx - 3.8, 1.62, 0);
  }
  // streamlined nose cone on front carriage (+x)
  B.box(BLUE, 1.05, 1.55, 1.74, 3.9, 1.38, 0, { rz: -0.28, hull: 0.025 });
  B.box(flat('#3b4a56'), 0.2, 0.72, 1.48, 4.12, 1.98, 0, { rz: -0.45 });
  // headlights
  for (const sz of [-0.52, 0.52]) B.sph(flat('#fff6cc'), 0.12, 4.45, 0.98, sz, { ws: 8, hs: 6 });
  // raised pantograph arm on middle carriage reaching overhead wire (y ≈ 4.35)
  B.box(DARK, 1.2, 0.06, 0.06, -7.6, 3.45, 0, { rz: 0.55 });
  B.box(DARK, 1.2, 0.06, 0.06, -7.6, 3.95, 0, { rz: -0.55 });
  B.box(DARK, 0.12, 0.08, 1.35, -7.6, 4.32, 0, { hull: 0.015 });

  g.add(B.build());
  return g;
}

function makeArrowMesh(color, len = 1.0) {
  const g = new THREE.Group();
  const B = new Batch();
  B.box(color, 0.16, len * 0.65, 0.12, 0, len * 0.32, 0, { hull: 0.018 });
  B.cyl(color, 0.01, 0.26, len * 0.42, 0, -len * 0.18, 0, { hull: 0.018, seg: 4, ry: Math.PI / 4 });
  g.add(B.build());
  return g;
}

function bogBase(g, B, cx, seed, opts = {}) {
  const { width = 56, depth = 52, green = false } = opts;
  const surfMat = toonMap(green ? mudTex('#779250', seed, [14, 14]) : peatSurfaceTex(seed, [10, 10]));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), surfMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(cx, 0, 0);
  ground.receiveShadow = true;
  g.add(ground);

  // rolling distant Lancashire hills
  const H = new Batch();
  const hillCol = green ? '#9ab07c' : '#8e9e7c';
  for (const [dx, dz, r] of [[-24, -46, 28], [4, -52, 34], [28, -44, 26]]) {
    H.sph(hillCol, r, cx + dx, -r * 0.72, dz, { ws: 14, hs: 8 });
  }
  g.add(H.build({ cast: false }));

  // scattered distant trees
  const r = rng(seed + 100);
  for (let i = 0; i < 6; i++) {
    tree(B, cx - 18 + i * 7.2 + (r() - 0.5) * 2.5, 0, -11 - r() * 9, 1.2 + r() * 0.7, seed + i * 7);
  }
}

// ---- main world builder -----------------------------------------------------
export function buildWorld() {
  const g = new THREE.Group();
  const B = new Batch();
  const chars = []; // { c, baseYaw, update(t) }
  const regChar = (c, x, y, z, baseYaw = 0, fn = null) => {
    c.g.position.set(x, y, z);
    g.add(c.g);
    chars.push({ c, baseYaw, fn });
    return c;
  };

  // Shared character art sets
  const stephensonSet = makeSet({
    skin: '#f5dec2', hair: '#5a4d44', jacket: '#3d4c46', trousers: '#3f4448',
    tie: '#8c3b30', hat: 'top', hatColor: '#29292e', band: '#7d5b34', look: 0.7, seed: 10,
  });
  const gilesSet = makeSet({
    skin: '#f6e0c6', hair: '#4a3a2f', jacket: '#2d3b54', trousers: '#494e58',
    tie: '#9e342b', hat: 'top', hatColor: '#25262c', band: '#9e342b', glasses: true, look: 0.8, seed: 20,
  });
  const surveyorSet = makeSet({
    skin: '#f4ddc0', hair: '#5b3c28', jacket: '#a67b4c', trousers: '#5d5349',
    tie: '#35565a', hat: 'bowler', hatColor: '#3a3430', band: '#8a5a34', look: 0.7, seed: 30,
  });
  const navvyA = makeSet({
    skin: '#f0d2b2', hair: '#543828', jacket: '#a4543a', trousers: '#53493e',
    tie: '#3c4844', hat: 'cap', hatColor: '#4c3e32', look: 0.7, seed: 40,
  });
  const navvyB = makeSet({
    skin: '#f2d6b8', hair: '#6b4932', jacket: '#5c6e4b', trousers: '#4c463d',
    tie: '#6e4032', hat: 'cap', hatColor: '#3f4338', look: -0.7, seed: 41,
  });
  const dirA = makeSet({
    skin: '#f6dfc4', hair: '#6d6760', jacket: '#783834', trousers: '#42444a',
    tie: '#2b333d', hat: 'top', hatColor: '#2a2a30', band: '#a67d42', glasses: true, look: 0.6, seed: 50,
  });
  const dirB = makeSet({
    skin: '#f5dec2', hair: '#4a3d34', jacket: '#48525e', trousers: '#3d4047',
    tie: '#8c3d32', hat: 'top', hatColor: '#28292e', band: '#4f5d6b', look: 0.5, seed: 51,
  });
  const dirC = makeSet({
    skin: '#f2d8bc', hair: '#735640', jacket: '#7a5a3a', trousers: '#4a4640',
    tie: '#2f4b4a', hat: 'bowler', hatColor: '#342e2a', band: '#8c4434', look: -0.5, seed: 52,
  });

  // ===========================================================================
  // LOCATION 1 (x = 0..16): Bog edge (Shot 1) + Surveyor's Map Table (Shot 2)
  // ===========================================================================
  bogBase(g, B, 6, 11);
  // Shot 1: newly laid iron rails stretching into the bog behind the worker
  railTrack(B, -10, 12, 0.02, -1.0, { ballast: true, ballastW: 2.6, ballastH: 0.16 });
  // dark glossy wet puddle around the sinking boot (x = 1.1, z = 1.0)
  B.cyl(flat('#2a231b'), 1.15, 1.15, 0.02, 1.1, 0.015, 1.0, { noEdge: true, seg: 18 });
  B.cyl(flat('#3b3a30'), 0.72, 0.72, 0.022, 1.1, 0.018, 1.0, { noEdge: true, seg: 16 });
  // signpost CHAT MOSS / 1826
  signPost(B, -1.85, 0, 1.75, ['CHAT MOSS'], '1826', 0.25, 0.88);
  // foreground & midground reeds + heather
  reeds(B, -3.2, 0, 4.3, 6, 101);
  reeds(B, 1.9, 0, 3.8, 5, 102);
  reeds(B, -0.5, 0, -3.2, 7, 103);
  heatherClump(B, -3.4, 0, 0.4, 1.2, 104);
  heatherClump(B, 2.7, 0, 1.6, 1.1, 105);
  B.cyl('#6e5135', 0.06, 0.07, 1.1, -2.5, 0.55, 4.1, { rz: 0.08, hull: 0.015 });

  // Shot 1 animated puddle ripple ring + sinking navvy
  const s1Ring = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.30, 20),
    new THREE.MeshBasicMaterial({ color: '#8f9b8c', transparent: true, opacity: 0.75, side: THREE.DoubleSide })
  );
  s1Ring.rotation.x = -Math.PI / 2;
  s1Ring.position.set(1.1, 0.03, 1.0);
  g.add(s1Ring);

  const navvy1 = regChar(makeCharacter(navvyA), 1.1, 0, 1.0, -0.25, (t) => {
    const sink = smooth((t - W.tooSoft + 0.1) / 1.15);
    navvy1.g.position.y = -0.34 * sink;
    const wob = Math.sin(t * 7) * 0.06 * sink;
    navvy1.pose({
      hip: -0.05 * sink,
      lean: -0.08 * sink + wob,
      head: 0.14 * sink,
      armL: { hang: -0.25 - 0.85 * sink, bendHang: 0.35 },
      armR: { hang: 0.25 + 0.95 * sink, bendHang: -0.35 },
      mouth: sink > 0.3 ? 'o' : 'smile',
      blink: Math.abs((t % 3.1) - 1.5) < 0.08,
    });
    s1Ring.scale.setScalar(0.5 + sink * 2.2);
    s1Ring.material.opacity = clamp01(sink * (1.2 - sink * 0.6));
  });

  // Shot 2 (x = 14): Outdoor wooden surveyor's table on duckboards + route map + Stephenson
  const T2X = 14.0, T2Z = 0.5;
  B.box(toonMap(woodTex('#8c6844', 14, 5)), 4.4, 0.1, 3.2, T2X, 0.05, T2Z, { hull: 0.02 });
  // raised duckboard step behind the table so Stephenson stands tall and clear above the map
  B.box('#7f5a36', 1.4, 0.22, 0.9, T2X - 0.12, 0.18, T2Z - 0.92, { hull: 0.015 });
  // sturdy 4-legged wooden table
  const tbW = 2.35, tbD = 1.52, tbH = 0.94;
  B.box(toonMap(woodTex('#a87b4c', 15, 4)), tbW, 0.09, tbD, T2X, tbH, T2Z, { hull: 0.022 });
  for (const [lx, lz] of [[-1.02, -0.62], [1.02, -0.62], [-1.02, 0.62], [1.02, 0.62]]) {
    B.box('#7f5a36', 0.1, tbH, 0.1, T2X + lx, tbH / 2, T2Z + lz, { hull: 0.015 });
  }
  // hand-painted 1825 route map laid flatter on the table so Stephenson's face is unobstructed
  const mapBoard = new THREE.Group();
  mapBoard.position.set(T2X, tbH + 0.14, T2Z + 0.05);
  mapBoard.rotation.x = -1.04;
  const mbB = new Batch();
  mbB.box(flat(INK), 2.12, 1.36, 0.05, 0, 0, -0.025, { noEdge: true });
  mbB.plane(toonMap(routeMapTex()), 2.02, 1.26, 0, 0, 0.008);
  mapBoard.add(mbB.build());
  // animated wooden straightedge sliding cleanly BELOW "CHAT MOSS" text
  const ruler = boxMesh('#cfa259', 1.15, 0.075, 0.03, 0.01);
  ruler.position.set(-0.35, -0.42, 0.035);
  mapBoard.add(ruler);
  g.add(mapBoard);

  // brass dividers & rolled blueprint beside table
  crate(B, T2X + 1.65, 0.1, T2Z - 0.7, 0.58, 0.22);
  reeds(B, T2X - 2.4, 0, T2Z + 2.2, 6, 108);
  reeds(B, T2X + 2.3, 0, T2Z + 2.1, 5, 109);
  heatherClump(B, T2X - 2.6, 0, T2Z - 1.2, 1.2, 110);

  const steph2 = regChar(makeCharacter(stephensonSet), T2X - 0.12, 0.28, T2Z - 0.92, 0, (t) => {
    const u = smooth((t - W.liverpool) / 2.2);
    steph2.pose({
      hip: 0.015 * Math.sin(t * 2.4),
      lean: -0.04,
      head: -0.06 + 0.05 * Math.sin(t * 1.8),
      armR: { x: 0.12 + 0.22 * u, y: 0.85 - 0.12 * u, bend: 1 },
      armL: { hang: -0.18, bendHang: 0.2 },
      mouth: 'smile',
      blink: Math.abs((t % 3.6) - 1.8) < 0.08,
    });
  });

  // ===========================================================================
  // LOCATION 2 (x = 80): Deep Peat Plank & Sinking Surveyor (Shot 3)
  // ===========================================================================
  bogBase(g, B, 80, 22);
  // wide dark bog mud pool right under the plank
  B.cyl(flat('#261f18'), 3.4, 3.4, 0.02, 80.4, 0.015, 0.5, { noEdge: true, seg: 22 });
  B.cyl(flat('#362c22'), 2.5, 2.5, 0.022, 80.4, 0.018, 0.5, { noEdge: true, seg: 20 });
  // narrow weathered plank footpath running across the peat
  B.box(toonMap(woodTex('#a87c4d', 23, 2)), 14.0, 0.09, 0.52, 80.4, 0.08, 0.22, { hull: 0.018 });
  // tall striped measuring stake offset to the left so 30 FT DEEP sign is 100% unobstructed
  const p3x = 78.35, p3z = -0.68;
  for (let i = 0; i < 6; i++) {
    B.cyl(i % 2 ? '#efe2c0' : '#b23e30', 0.06, 0.06, 0.36, p3x - 1.22, 0.18 + i * 0.36, p3z + 0.2, { hull: 0.014, seg: 10 });
  }
  signPost(B, p3x, 0, p3z, ['30 FT DEEP'], 'SPONGY PEAT', 0.16, 0.86);
  reeds(B, 77.0, 0, 3.2, 7, 201);
  reeds(B, 82.8, 0, 2.8, 6, 202);
  heatherClump(B, 76.5, 0, -1.6, 1.3, 203);
  heatherClump(B, 83.2, 0, -1.4, 1.2, 204);

  const s3Ring = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.38, 22),
    new THREE.MeshBasicMaterial({ color: '#9ca894', transparent: true, opacity: 0, side: THREE.DoubleSide })
  );
  s3Ring.rotation.x = -Math.PI / 2;
  s3Ring.position.set(80.55, 0.032, 0.78);
  g.add(s3Ring);

  // Surveyor John Dixon slips off plank at W.slipped (13.72 s)
  const dixon = regChar(makeCharacter(surveyorSet), 80.45, 0.12, 0.28, 0, (t) => {
    const slip = smooth((t - W.slipped + 0.15) / 0.85);
    const struggle = smooth((t - W.slipped - 0.35) / 0.9);
    dixon.g.position.set(80.45 + 0.12 * slip, 0.12 - 0.78 * slip - 0.08 * Math.sin(t * 9) * struggle, 0.28 + 0.55 * slip);
    dixon.pose({
      hip: -0.04,
      lean: 0.22 * slip * Math.cos(t * 8 * struggle + 0.5),
      head: -0.15 * slip,
      armL: { hang: -0.35 - 1.55 * slip + 0.25 * Math.sin(t * 11) * struggle, bendHang: 0.4 },
      armR: { hang: 0.35 + 1.55 * slip - 0.25 * Math.sin(t * 11) * struggle, bendHang: -0.4 },
      mouth: slip > 0.2 ? 'open' : 'smile',
      blink: false,
    });
    s3Ring.scale.setScalar(0.6 + slip * 2.6);
    s3Ring.material.opacity = clamp01(slip * (1.15 - slip * 0.4));
  });

  // Two rescuing navvies reaching out from the plank
  const rescA = regChar(makeCharacter(navvyA), 79.25, 0.12, 0.25, 0.18, (t) => {
    const help = smooth((t - W.slipped - 0.1) / 0.7);
    rescA.pose({
      lean: -0.22 * help,
      head: -0.1 * help,
      armR: { hang: 0.3 + 1.15 * help, bendHang: 0.2 },
      armL: { hang: -0.2 - 0.4 * help, bendHang: 0.3 },
      mouth: help > 0.3 ? 'o' : 'smile',
    });
  });
  const rescB = regChar(makeCharacter(navvyB), 81.75, 0.12, 0.25, -0.18, (t) => {
    const help = smooth((t - W.slipped - 0.1) / 0.7);
    rescB.pose({
      lean: 0.22 * help,
      head: 0.1 * help,
      armL: { hang: -0.3 - 1.15 * help, bendHang: -0.2 },
      armR: { hang: 0.2 + 0.4 * help, bendHang: -0.3 },
      mouth: help > 0.3 ? 'o' : 'smile',
    });
  });

  // ===========================================================================
  // LOCATION 3 (x = 160): Parliament Committee Room 1825 (Shots 4-5a)
  // ===========================================================================
  const PX = 160;
  const wallWood = toonMap(woodTex('#6b4832', 31, 6));
  const floorWood = toonMap(woodTex('#8c6340', 32, 8, [3, 3]));
  // wooden floor & wainscot room (front open so camera never clips)
  B.box(floorWood, 13, 0.12, 9.5, PX, -0.06, 0.5, { noEdge: true });
  B.box('#d9c8a2', 13, 5.0, 0.22, PX, 2.5, -2.55, { noEdge: true }); // plaster upper back wall
  B.box(wallWood, 13, 1.9, 0.28, PX, 0.95, -2.48, { hull: 0.02 }); // dark walnut panelling
  B.box('#8b623f', 13, 0.12, 0.34, PX, 1.92, -2.45); // chair rail
  // side walls
  for (const sg of [-1, 1]) {
    B.box(wallWood, 0.24, 5.0, 9.5, PX + sg * 6.4, 2.5, 0.5, { noEdge: true });
  }
  // tall arched window frames on back wall (left & right of plaque)
  for (const wx of [-3.3, 3.4]) {
    B.box(flat('#fff2cc'), 1.5, 2.2, 0.05, PX + wx, 3.1, -2.4, { noEdge: true });
    B.box('#5c3e2a', 1.65, 0.1, 0.12, PX + wx, 2.0, -2.38);
    B.box('#5c3e2a', 1.65, 0.1, 0.12, PX + wx, 4.2, -2.38);
    B.box('#5c3e2a', 0.08, 2.2, 0.12, PX + wx, 3.1, -2.36);
    B.box('#5c3e2a', 1.5, 0.08, 0.12, PX + wx, 3.1, -2.36);
  }
  // wall plaque PARLIAMENT 1825
  B.box(flat(INK), 2.52, 0.88, 0.06, PX, 2.95, -2.38, { noEdge: true });
  B.plane(toonMap(signTex(['PARLIAMENT — 1825'], { w: 1024, h: 340, bg: '#2f4e4d', fg: '#f4e5be', seed: 33 })), 2.4, 0.76, PX, 2.95, -2.34);

  // green baize parliamentary table in front-left foreground
  B.box('#6b4830', 3.4, 0.12, 1.3, PX - 0.6, 0.78, 1.35, { hull: 0.02 });
  B.box('#2e5c45', 3.25, 0.03, 1.18, PX - 0.6, 0.85, 1.35);
  for (const [lx, lz] of [[-1.5, -0.5], [1.5, -0.5], [-1.5, 0.5], [1.5, 0.5]]) {
    B.box('#5a3b26', 0.12, 0.78, 0.12, PX - 0.6 + lx, 0.39, 1.35 + lz);
  }
  // stacked papers & brass inkstand on foreground table
  B.box('#f2e6c8', 0.42, 0.06, 0.32, PX - 1.3, 0.89, 1.18, { ry: 0.15, hull: 0.01 });
  B.cyl('#d4a644', 0.07, 0.09, 0.12, PX - 0.8, 0.92, 1.25, { hull: 0.01, seg: 10 });

  // wooden easel & £270,000 chalkboard cleanly right of Giles so he never overlaps "£270,000"
  const ex = PX + 1.68, ez = -1.05;
  for (const [dx, rz] of [[-0.52, -0.14], [0.52, 0.14]]) {
    B.box('#7a5434', 0.09, 2.35, 0.09, ex + dx, 1.16, ez, { rz, rx: -0.1, hull: 0.014 });
  }
  B.box('#7a5434', 0.09, 2.25, 0.09, ex, 1.12, ez - 0.55, { rx: 0.25, hull: 0.014 });
  const boardM = new THREE.Matrix4().makeRotationY(-0.18).multiply(new THREE.Matrix4().makeRotationX(-0.08)).setPosition(ex, 1.58, ez + 0.06);
  B.box('#7a5434', 1.76, 1.36, 0.08, 0, 0, -0.02, { M: boardM, hull: 0.02 });
  B.plane(toonMap(chalkboardTex()), 1.62, 1.22, 0, 0, 0.028, { M: boardM });

  // Francis Giles laughing and mocking, then gesturing BESIDE the £270,000 board (never covering it)
  const giles = regChar(makeCharacter(gilesSet), PX - 0.65, 0, -0.35, 0.12, (t) => {
    const laugh = smooth((t - W.mocked + 0.2) / 0.6) * (1 - smooth((t - W.cost270 + 1.5) / 0.8));
    const pointBoard = smooth((t - W.cost270 + 1.1) / 0.7);
    const stepX = lerp(PX - 0.65, PX - 0.15, pointBoard);
    giles.g.position.set(stepX, 0, -0.35 - 0.15 * pointBoard);
    const chuckle = Math.sin(t * 14) * 0.06 * laugh;
    giles.pose({
      hip: 0.025 * Math.abs(Math.sin(t * 7)) * laugh,
      lean: -0.08 * laugh - 0.05 * pointBoard,
      head: -0.12 * laugh + chuckle,
      armR: pointBoard > 0.2
        ? { x: 0.36, y: 1.16 + 0.05 * Math.sin(t * 9), bend: 1 }
        : { hang: 0.45 + 0.55 * laugh + 0.2 * Math.sin(t * 11) * laugh, bendHang: 0.4 },
      armL: { hang: -0.25 - 0.25 * laugh, bendHang: 0.3 },
      mouth: laugh > 0.2 ? 'grin' : pointBoard > 0.3 ? 'open' : 'smile',
      blink: Math.abs((t % 3.2) - 1.1) < 0.08,
    });
  });
  // rolled survey chart in Giles's right hand (compact so it never pokes across the chalkboard)
  const scrollMesh = cylMesh('#efe2c0', 0.032, 0.032, 0.34, 0.01, 10);
  scrollMesh.rotation.z = Math.PI / 2;
  giles.arms[1].hand.add(scrollMesh);

  // Two committee members reacting on the left
  const mp1 = regChar(makeCharacter(dirB), PX - 2.15, 0, -0.95, 0.38, (t) => {
    const react = smooth((t - W.noEngineer) / 0.8);
    mp1.pose({
      head: 0.1 * Math.sin(t * 3.5) * react,
      armR: { hang: 0.15, bendHang: 0.3 },
      armL: { hang: -0.15, bendHang: 0.2 },
      mouth: react > 0.4 ? 'o' : 'smile',
    });
  });

  // ===========================================================================
  // LOCATION 4 (x = 232..262): Bog Construction — Stephenson, Tipper Pit, Board Meeting
  // ===========================================================================
  bogBase(g, B, 247, 44, { width: 72 });

  // Shot 5b (x = 232): Stephenson pointing forward + navvy wearing flat wooden bog pattens
  B.box(toonMap(woodTex('#9a7146', 45, 3)), 5.0, 0.1, 1.4, 232.3, 0.05, 0.4, { hull: 0.018 });
  B.box('#7a5534', 0.14, 1.35, 0.14, 232.65, 0.68, -1.15, { hull: 0.014 });
  signPost(B, 232.65, 1.25, -1.15, ['CHAT MOSS', 'WORKS'], null, 0, 0.85);
  reeds(B, 230.5, 0, 2.7, 6, 401);
  heatherClump(B, 234.4, 0, 1.5, 1.2, 402);

  const steph5 = regChar(makeCharacter(stephensonSet), 231.95, 0.1, 0.4, 0.15, (t) => {
    const u = smooth((t - W.stephenson1) / 0.6);
    steph5.pose({
      lean: -0.05 * u,
      head: -0.04,
      armR: { x: 0.48 * u + 0.15, y: 1.15, bend: 1 },
      armL: { hang: -0.15, bendHang: 0.2 },
      mouth: 'smile',
    });
  });
  const navvy5 = regChar(makeCharacter(navvyA), 233.35, 0.12, 0.55, -0.12, (t) => {
    navvy5.pose({
      hip: 0.02 * Math.sin(t * 4),
      armR: { hang: 0.2, bendHang: 0.3 },
      armL: { hang: -0.2, bendHang: 0.3 },
      mouth: 'smile',
    });
  });
  // flat wooden patten boards strapped under navvy5's boots!
  for (const dx of [-0.12, 0.12]) {
    B.box('#c0925b', 0.42, 0.05, 0.24, 233.35 + dx, 0.12, 0.55, { hull: 0.012 });
  }

  // Shot 6 (x = 245): Tipper wagons dumping loads into dark sinking pit
  railTrack(B, 236, 244.6, 0.02, 0.0, { gauge: 1.0, step: 0.65, ballast: false });
  // timber stop-beam at the pit edge
  B.box('#7a5534', 0.24, 0.24, 1.7, 244.55, 0.22, 0.0, { hull: 0.016 });
  // dark liquid bog pit right in front of the track end
  B.cyl(flat('#241d17'), 2.45, 2.45, 0.02, 246.3, 0.016, 0.0, { noEdge: true, seg: 20 });
  B.cyl(flat('#332920'), 1.85, 1.85, 0.022, 246.3, 0.02, 0.0, { noEdge: true, seg: 18 });
  // "0 INCHES / NO RISE" gauge board bold & clear beside the pit
  signPost(B, 246.9, 0, -0.95, ['0 INCHES'], 'NO RISE', -0.18, 0.92);
  reeds(B, 241.5, 0, 3.0, 6, 405);
  reeds(B, 248.2, 0, 2.4, 5, 406);
  crate(B, 242.2, 0, 2.1, 0.55, 0.3);

  const wag1 = makeTipperWagon();
  wag1.g.position.set(243.8, 0.18, 0.0);
  g.add(wag1.g);
  const wag2 = makeTipperWagon();
  wag2.g.position.set(241.3, 0.18, 0.0);
  g.add(wag2.g);

  // two sinking earth heaps & mud rings in the pit
  const mkHeap = () => {
    const hg = new THREE.Group();
    const hb = new Batch();
    hb.sph('#5c422a', 0.68, 0, 0.25, 0, { sx: 1.25, sy: 0.75, hull: 0.025, ws: 9, hs: 7 });
    hb.sph('#4a3421', 0.45, 0.32, 0.18, 0.22, { sy: 0.7, hull: 0.02, ws: 8, hs: 6 });
    hb.sph('#6a4e34', 0.42, -0.28, 0.18, -0.18, { sy: 0.7, hull: 0.02, ws: 8, hs: 6 });
    hg.add(hb.build());
    g.add(hg);
    return hg;
  };
  const heap1 = mkHeap();
  heap1.position.set(245.9, -1.2, 0.0);
  const heap2 = mkHeap();
  heap2.position.set(246.3, -1.2, 0.15);
  const pitRing = new THREE.Mesh(
    new THREE.RingGeometry(0.35, 0.55, 22),
    new THREE.MeshBasicMaterial({ color: '#8f9682', transparent: true, opacity: 0, side: THREE.DoubleSide })
  );
  pitRing.rotation.x = -Math.PI / 2;
  pitRing.position.set(246.0, 0.032, 0.0);
  g.add(pitRing);

  const navvy6 = regChar(makeCharacter(navvyB), 243.1, 0, 1.2, -0.15, (t) => {
    const push1 = smooth((t - W.tipped + 0.2) / 0.5) * (1 - smooth((t - W.tipped - 0.9) / 0.5));
    navvy6.pose({
      lean: -0.15 * push1,
      armR: { hang: 0.35 + 0.9 * push1, bendHang: 0.25 },
      armL: { hang: -0.25, bendHang: 0.2 },
      mouth: t > W.sank ? 'o' : 'smile',
    });
  });

  // Shot 7 (x = 259): Emergency Board Meeting on the bog
  B.box(toonMap(woodTex('#966e43', 48, 5)), 6.2, 0.12, 2.4, 259.0, 0.06, 0.25, { hull: 0.02 });
  // BOARD MEETING sign centered behind the directors and elevated cleanly above their hats
  B.box('#7a5534', 0.14, 1.2, 0.14, 258.5, 0.6, -1.45, { hull: 0.014 });
  signPost(B, 258.5, 1.08, -1.45, ['BOARD', 'MEETING'], null, 0, 0.92);
  reeds(B, 255.8, 0, 2.9, 6, 410);
  reeds(B, 261.8, 0, 2.7, 5, 411);
  heatherClump(B, 262.0, 0, -1.5, 1.3, 412);

  // three alarmed directors shaking their heads
  const dirs7 = [
    [dirA, 257.3, 0.2, 0.18],
    [dirB, 258.25, -0.2, 0.1],
    [dirC, 259.15, 0.25, -0.05],
  ].map(([set, dx, dz, yaw], i) =>
    regChar(makeCharacter(set), dx, 0.12, dz, yaw, (t) => {
      const panic = smooth((t - W.directors) / 0.7);
      const shake = Math.sin(t * 7.5 + i * 1.4) * 0.13 * panic;
      dirs7[i].pose({
        hip: 0.015 * Math.sin(t * 3 + i),
        lean: 0.05 * Math.sin(t * 4 + i) * panic,
        head: shake,
        armR: { hang: 0.35 + 0.55 * panic * (i % 2 ? 1 : -0.4), bendHang: 0.35 },
        armL: { hang: -0.35 - 0.45 * panic, bendHang: -0.25 },
        mouth: panic > 0.3 ? 'open' : 'o',
      });
    })
  );
  // Stephenson firm & pointing onward on "keep going"
  const steph7 = regChar(makeCharacter(stephensonSet), 260.45, 0.12, 0.45, -0.2, (t) => {
    const command = smooth((t - W.keepGoing + 0.45) / 0.55);
    steph7.pose({
      lean: -0.06 * command,
      head: -0.04,
      armR: { x: 0.18 + 0.36 * command, y: 0.92 + 0.34 * command, bend: 1 },
      armL: { hang: -0.2, bendHang: 0.25 },
      mouth: command > 0.3 ? 'open' : 'smile',
    });
  });
  // navvy in background carrying a woven wooden hurdle past
  const hurdleCarry = wovenHurdleGroup(1.55, 0.85, 0.09);
  hurdleCarry.rotation.x = Math.PI / 2;
  hurdleCarry.position.set(0.15, 1.05, 0.25);
  const navvy7 = regChar(makeCharacter(navvyA), 261.2, 0, -1.65, 0, (t) => {
    const walkU = clamp01((t - 33.0) / 5.0);
    navvy7.g.position.x = 259.6 + walkU * 2.8;
    navvy7.pose({
      hip: -0.03 * Math.abs(Math.sin(t * 6)),
      armL: { hang: -0.6, bendHang: 0.5 },
      armR: { hang: 0.6, bendHang: -0.5 },
      mouth: 'smile',
    });
  });
  navvy7.body.add(hurdleCarry);

  // ===========================================================================
  // LOCATION 5 (x = 320): January 1830 — Completed Line & Rocket (Shot 8)
  // ===========================================================================
  bogBase(g, B, 320, 55, { width: 76, green: true });
  // parallel drainage ditches on either side of the finished embankment
  for (const sz of [-2.4, 2.4]) {
    B.box(flat('#3b5b66'), 56, 0.04, 1.05, 320, 0.02, sz, { noEdge: true });
  }
  railTrack(B, 294, 348, 0.02, 0.0, { ballast: true, ballastW: 3.1, ballastH: 0.26 });
  // raised timber/stone trackside plinth so £28,000 / JAN 1830 rises cleanly ABOVE Rocket & carriage!
  B.box('#6d7c52', 2.4, 1.85, 1.35, 324.4, 0.92, -2.55, { hull: 0.025 });
  B.box('#7a5534', 0.22, 2.65, 0.22, 324.4, 1.32, -2.35, { hull: 0.018 });
  signPost(B, 324.4, 2.48, -2.35, ['£28,000'], 'JAN 1830', -0.14, 1.05);
  // reeds & heather framing the celebration
  reeds(B, 313.5, 0, 4.7, 5, 501);
  reeds(B, 327.0, 0, 4.4, 6, 502);
  heatherClump(B, 316.0, 0, -3.5, 1.2, 503);

  const rocket = buildRocket();
  rocket.g.position.set(309.5, 0.45, 0.0);
  g.add(rocket.g);

  // Cheering spectators on the far bank (z = -2.6) so they cheer behind Rocket without ever blocking it
  const cheerers = [
    [stephensonSet, 318.0, -2.55, 0.12],
    [dirA, 319.4, -2.75, 0.05],
    [navvyA, 320.8, -2.58, -0.08],
  ].map(([set, cx, cz, yaw], i) =>
    regChar(makeCharacter(set), cx, 0, cz, yaw, (t) => {
      const cheer = smooth((t - W.rocket + 0.5) / 0.7);
      const wave = Math.sin(t * 10 + i * 1.7) * 0.35 * cheer;
      cheerers[i].pose({
        hip: 0.06 * Math.abs(Math.sin(t * 5 + i)) * cheer,
        armR: { hang: 0.3 + 2.1 * cheer + wave, bendHang: 0.25 },
        armL: { hang: -0.3 - 1.4 * cheer - wave * 0.5, bendHang: -0.25 },
        mouth: cheer > 0.2 ? 'grin' : 'smile',
      });
    })
  );

  // ===========================================================================
  // LOCATION 6 (x = 396..421): Cool Blue Cutaway Diorama (Shots 9, 10, 11)
  // ===========================================================================
  const cutPeatMat = toonMap(peatCutawayTex(61));
  const cutTopMat = toonMap(peatSurfaceTex(62, [4, 2]));
  const heatherMat = toonMap(heatherMatTex(63));
  const gravelMat = toonMap(gravelTex(64));

  // clean cool studio floor under all 3 cutaway slabs
  const studioFloor = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), flat('#cad7df'));
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.position.set(409, -2.4, 0);
  g.add(studioFloor);

  // --- Shot 9 (x = 396): Cutaway 1 — Tar-barrel side drains (sized tightly for 9:16 portrait!) ---
  const C9 = 396;
  // deep peat cutaway slab with two carved side trenches at x = C9 ± 1.38
  B.box(cutPeatMat, 5.6, 2.2, 3.2, C9, -1.1, 0, { hull: 0.03 }); // deep peat base
  // middle elevated bog crust between the two ditches (narrower so both barrel rows sit fully inside frame)
  B.box(cutPeatMat, 1.85, 0.72, 3.2, C9, 0.36, 0, { hull: 0.025 });
  B.box(cutTopMat, 1.88, 0.08, 3.22, C9, 0.74, 0);
  // outer shoulders beyond the ditches
  for (const sg of [-1, 1]) {
    B.box(cutPeatMat, 0.96, 0.72, 3.2, C9 + sg * 2.32, 0.36, 0, { hull: 0.022 });
    B.box(cutTopMat, 0.98, 0.08, 3.22, C9 + sg * 2.32, 0.74, 0);
  }
  // wooden diorama plaque behind slab
  signPost(B, C9, 0.72, -1.75, ['TAR-BARREL', 'DRAINS'], null, 0, 0.92);

  // Animated tar barrels dropping into BOTH side ditches on W.tarBarrels (48.98 s)
  const drainBarrels = [];
  for (const sg of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const tb = tarBarrelMesh(0.96, 0.32);
      tb.rotation.y = Math.PI / 2; // axis runs along z (into the ditch!)
      tb.position.set(C9 + sg * 1.38, 0.34, -0.98 + k * 0.98);
      g.add(tb);
      drainBarrels.push({ tb, targetY: 0.34, idx: k + (sg > 0 ? 0.4 : 0) });
    }
  }
  // animated glistening drainage water streams emerging from the front barrel mouths
  const drainStreams = [-1, 1].map((sg) => {
    const sm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.21, 1.25, 10),
      toon('#62a0b8')
    );
    sm.rotation.x = Math.PI / 2 - 0.18;
    sm.position.set(C9 + sg * 1.38, 0.12, 1.92);
    g.add(sm);
    return sm;
  });

  // --- Shot 10 (x = 408): Cutaway 2 — Layered Floating Raft ---
  const C10 = 408;
  B.box(cutPeatMat, 6.2, 2.5, 3.2, C10, -1.25, 0, { hull: 0.03 });
  B.box(cutTopMat, 6.22, 0.06, 3.22, C10, 0.01, 0);
  signPost(B, C10, 0, -1.85, ['FLOATING RAFT'], null, 0, 1.02);

  // Layer 1: Heather mat with rich purple-mauve & olive blossom tufts along the front edge (W.heather 51.04)
  const lyrHeather = new THREE.Group();
  const htB = new Batch();
  htB.box(heatherMat, 4.6, 0.20, 2.6, 0, 0, 0, { hull: 0.02 });
  for (let i = 0; i < 12; i++) {
    const hx = -2.0 + i * 0.36;
    const hz = 1.24 + (i % 2 ? 0.05 : -0.04);
    htB.sph(i % 2 ? '#8f5d84' : '#6f7e48', 0.15, hx, 0.08, hz, { sx: 1.1, sy: 0.85, hull: 0.014, ws: 7, hs: 5 });
  }
  lyrHeather.add(htB.build());
  g.add(lyrHeather);
  // Layer 2: Tree branches / brushwood fascines (W.branches 51.42)
  const lyrBranches = new THREE.Group();
  const brB = new Batch();
  for (let i = 0; i < 11; i++) {
    brB.cyl(i % 2 ? '#6d4c31' : '#825c3c', 0.07, 0.08, 2.5, -2.0 + i * 0.4, 0.08, 0, { rx: Math.PI / 2, ry: (i % 3 - 1) * 0.08, hull: 0.014, seg: 8 });
  }
  lyrBranches.add(brB.build());
  g.add(lyrBranches);
  // Layer 3: Overlapping woven wooden hurdles (W.hurdles 51.96)
  const lyrHurdles = new THREE.Group();
  const hLeft = wovenHurdleGroup(2.25, 2.45, 0.14); hLeft.position.set(-1.05, 0, 0);
  const hRight = wovenHurdleGroup(2.25, 2.45, 0.14); hRight.position.set(1.05, 0.06, 0);
  lyrHurdles.add(hLeft, hRight);
  g.add(lyrHurdles);
  // Layer 4: Gravel ballast (W.gravel 53.04)
  const lyrGravel = boxMesh(gravelMat, 3.5, 0.26, 2.35, 0.02);
  g.add(lyrGravel);
  // Layer 5: Wooden sleepers (W.sleepers 53.56)
  const lyrSleepers = new THREE.Group();
  const slB = new Batch();
  for (let z = -0.85; z <= 0.86; z += 0.56) {
    slB.box('#7a5738', 2.45, 0.14, 0.24, 0, 0.07, z, { hull: 0.015 });
  }
  lyrSleepers.add(slB.build());
  g.add(lyrSleepers);
  // Layer 6: Iron rails (W.rails 54.14)
  const lyrRails = new THREE.Group();
  const rlB = new Batch();
  for (const rx of [-0.72, 0.72]) {
    rlB.box('#445056', 0.11, 0.15, 2.45, rx, 0.08, 0, { hull: 0.016 });
  }
  lyrRails.add(rlB.build());
  g.add(lyrRails);

  // --- Shot 11 (x = 421): Cutaway 3 — Snowshoe Weight-Spread Comparison (sized cleanly for 9:16!) ---
  const C11 = 421;
  // Twin side-by-side cutaway peat tanks closer together so neither side clips
  for (const [tx, lbl, bg] of [[C11 - 1.34, 'NARROW', '#c95a46'], [C11 + 1.34, 'WIDE RAFT', '#3e6e58']]) {
    B.box(cutPeatMat, 2.36, 2.4, 2.6, tx, -1.2, 0, { hull: 0.03 });
    B.box(cutTopMat, 2.38, 0.06, 2.62, tx, 0.01, 0);
    // crisp label plaque mounted on the front face of each tank
    B.box(flat(INK), 1.84, 0.54, 0.05, tx, -1.88, 1.32, { noEdge: true });
    B.plane(toonMap(signTex([lbl], { w: 720, h: 220, bg, fg: '#fbf3e0', seed: 91 })), 1.74, 0.44, tx, -1.88, 1.36);
  }
  // Dark cutaway slot on the left tank's front face so the plunging iron block stays visibly sunk inside the peat
  B.box(flat('#1f1812'), 0.78, 1.36, 0.08, C11 - 1.34, -0.66, 1.29, { noEdge: true });
  // Left tank: narrow heavy iron weight block plunging visibly down through the front peat face
  const narrowWeight = boxMesh('#485660', 0.64, 0.82, 0.84, 0.025);
  narrowWeight.position.set(C11 - 1.34, 0.5, 0.92);
  g.add(narrowWeight);
  const narrowArrow = makeArrowMesh('#e25140', 0.92);
  narrowArrow.position.set(C11 - 1.34, -0.45, 1.42);
  g.add(narrowArrow);

  // Right tank: wide raft + miniature locomotive block that flexes gently and floats!
  const wideRaftUnit = new THREE.Group();
  const wrH = wovenHurdleGroup(2.12, 2.1, 0.15);
  wrH.position.set(0, 0, 0);
  wideRaftUnit.add(wrH);
  const miniLoco = new THREE.Group();
  const mlB = new Batch();
  mlB.box('#353c42', 1.42, 0.16, 0.88, 0, 0.25, 0, { hull: 0.018 });
  mlB.cyl('#e2b23b', 0.32, 0.32, 1.1, 0.05, 0.62, 0, { rz: Math.PI / 2, hull: 0.022, seg: 14 });
  mlB.cyl('#30353a', 0.10, 0.12, 0.82, 0.45, 1.12, 0, { hull: 0.018, seg: 10 });
  mlB.box('#30353a', 0.45, 0.60, 0.74, -0.50, 0.62, 0, { hull: 0.018 });
  miniLoco.add(mlB.build());
  wideRaftUnit.add(miniLoco);
  wideRaftUnit.position.set(C11 + 1.34, 0.04, 0);
  g.add(wideRaftUnit);

  // 5 fanned-out gold weight-spreading arrows centered cleanly inside the right peat cutaway face
  const spreadArrows = [-0.74, -0.37, 0, 0.37, 0.74].map((dx) => {
    const ar = makeArrowMesh('#f2ca63', 0.62);
    ar.position.set(C11 + 1.34 + dx, -0.84, 1.39);
    ar.rotation.z = dx * 0.44;
    g.add(ar);
    return ar;
  });

  // ===========================================================================
  // LOCATION 7 (x = 490): Modern Chat Moss — Still Floating (Shot 12)
  // ===========================================================================
  const MX = 490;
  bogBase(g, B, MX, 88, { width: 78, green: true });
  railTrack(B, MX - 26, MX + 26, 0.02, 0.0, { ballast: true, ballastW: 3.2, ballastH: 0.28 });

  // Modern Network Rail wide-portal 25kV electrification gantries (spanning clear of the raft!)
  for (const gx of [MX - 11, MX - 2, MX + 7, MX + 16]) {
    for (const sz of [-3.3, 3.3]) {
      B.box('#788790', 0.22, 5.1, 0.22, gx, 2.55, sz, { hull: 0.02 });
      B.box('#9da8ac', 0.56, 0.36, 0.56, gx, 0.18, sz, { hull: 0.018 }); // deep pile footing clear of raft
    }
    B.box('#788790', 0.2, 0.24, 6.8, gx, 4.95, 0, { hull: 0.018 });
  }
  // overhead contact wire
  B.cyl('#384046', 0.025, 0.025, 52, MX, 4.38, 0, { rz: Math.PI / 2, seg: 6 });

  // Foreground cutaway earth peel left of the sign so BOTH ancient buried raft AND final sign shine!
  const peelX = MX - 0.55;
  B.box(cutPeatMat, 4.8, 0.85, 0.95, peelX, -0.25, 1.62, { hull: 0.025 });
  const ancientRaft = wovenHurdleGroup(4.6, 1.25, 0.18);
  ancientRaft.position.set(peelX, 0.14, 1.38);
  g.add(ancientRaft);

  // Modern sleek 3-carriage train gliding smoothly across
  const modernTrain = buildModernTrain();
  modernTrain.position.set(MX - 6, 0.34, 0.0);
  g.add(modernTrain);

  // Large bold final sign: STILL FLOATING / SINCE 1830 positioned cleanly beside the cutaway raft peel
  signPost(B, MX + 2.1, 0, 2.05, ['STILL FLOATING'], 'SINCE 1830', -0.18, 1.02);
  reeds(B, MX - 4.8, 0, 3.6, 6, 801);
  reeds(B, MX + 5.2, 0, 3.8, 6, 802);

  // Build static batched world geometry
  g.add(B.build());

  // ---- frame update driven purely by t (seconds) ----------------------------
  function update(t, cameraPos) {
    // Shot 2: straightedge slides across map cleanly below "CHAT MOSS"
    const mapU = smooth((t - W.liverpool) / (W.chatMoss1 - W.liverpool + 0.4));
    ruler.position.x = lerp(-0.42, 0.10, mapU);
    ruler.rotation.z = lerp(-0.14, 0.04, mapU);

    // Shot 6: two tipper wagons dump loads that vanish straight down into the bog
    const tip1 = smooth((t - W.tipped) / 0.65);
    const tip1Back = smooth((t - W.tipped - 1.1) / 0.6);
    wag1.pivot.rotation.z = -0.92 * tip1 * (1 - 0.7 * tip1Back);
    wag1.load.scale.setScalar(Math.max(0.001, 1 - smooth((t - W.tipped - 0.15) / 0.45)));
    const h1Drop = smooth((t - W.tipped - 0.15) / 0.4);
    const h1Sink = smooth((t - W.tipped - 0.55) / 1.45);
    heap1.position.y = h1Drop < 0.01 ? -2.0 : lerp(0.85, 0.05, h1Drop) - 1.25 * h1Sink;
    heap1.scale.setScalar(Math.max(0.001, h1Drop * (1 - 0.85 * h1Sink)));

    const w2Adv = smooth((t - W.wagon + 0.4) / 0.9);
    wag2.g.position.x = lerp(241.3, 243.65, w2Adv);
    const tip2 = smooth((t - W.sank + 0.5) / 0.6);
    wag2.pivot.rotation.z = -0.92 * tip2;
    wag2.load.scale.setScalar(Math.max(0.001, 1 - smooth((t - W.sank + 0.35) / 0.45)));
    const h2Drop = smooth((t - W.sank + 0.35) / 0.4);
    const h2Sink = smooth((t - W.sank - 0.05) / 1.4);
    heap2.position.y = h2Drop < 0.01 ? -2.0 : lerp(0.85, 0.05, h2Drop) - 1.25 * h2Sink;
    heap2.scale.setScalar(Math.max(0.001, h2Drop * (1 - 0.85 * h2Sink)));

    const rPulse = Math.max(
      h1Drop * (1 - h1Sink) * 1.0,
      h2Drop * (1 - h2Sink) * 1.0
    );
    pitRing.scale.setScalar(0.6 + (1 - rPulse) * 2.2);
    pitRing.material.opacity = clamp01(rPulse * 0.85);

    // Shot 8: Rocket rolls smoothly across Chat Moss from x = 309.5 to x = 336.0
    const rU = clamp01((t - 38.01) / 6.6);
    const rX = lerp(309.5, 336.0, rU);
    rocket.g.position.x = rX;
    rocket.update(t, rX - 309.5);

    // Shot 9: Tar barrels drop cleanly into side drainage ditches
    drainBarrels.forEach(({ tb, targetY, idx }) => {
      const u = smooth((t - (W.sideDitches + idx * 0.28)) / 0.65);
      tb.position.y = lerp(2.6, targetY, u);
      tb.scale.setScalar(0.2 + 0.8 * u);
      tb.visible = u > 0.02;
    });
    const stU = smooth((t - W.tarBarrels - 0.15) / 0.65);
    drainStreams.forEach((s, i) => {
      s.visible = stU > 0.02;
      s.scale.set(1, Math.max(0.05, stU), 1);
      s.position.y = 0.12 + Math.sin(t * 9 + i) * 0.02;
    });

    // Shot 10: Layered floating raft builds sequentially right on each material's word!
    const placeLayer = (obj, tStart, baseY) => {
      const u = smooth((t - tStart + 0.18) / 0.55);
      obj.visible = u > 0.01;
      obj.position.set(C10, lerp(baseY + 2.4, baseY, u), 0);
      obj.scale.setScalar(0.35 + 0.65 * u);
    };
    placeLayer(lyrHeather, W.heather, 0.12);
    placeLayer(lyrBranches, W.branches, 0.25);
    placeLayer(lyrHurdles, W.hurdles, 0.37);
    placeLayer(lyrGravel, W.gravel, 0.64);
    placeLayer(lyrSleepers, W.sleepers, 0.78);
    placeLayer(lyrRails, W.rails, 0.93);

    // Shot 11: Snowshoe narrow vs wide load test
    const dropU = smooth((t - W.snowshoe + 0.15) / 1.25);
    narrowWeight.position.y = lerp(1.05, -0.78, dropU);
    narrowArrow.visible = dropU > 0.12;
    narrowArrow.position.y = lerp(0.10, -1.18, dropU);
    narrowArrow.scale.setScalar(0.45 + 0.55 * dropU);

    const raftU = smooth((t - W.wideRaft + 0.25) / 0.9);
    const flex = -0.14 * raftU + 0.02 * Math.sin(t * 5) * raftU;
    wideRaftUnit.position.y = 0.04 + flex;
    const arrU = smooth((t - W.spread + 0.1) / 0.7);
    spreadArrows.forEach((ar) => {
      ar.visible = arrU > 0.02;
      ar.scale.setScalar(0.2 + 0.8 * arrU);
    });

    // Shot 12: Modern train glides smoothly across Chat Moss
    const mU = clamp01((t - 59.40) / 4.5);
    modernTrain.position.x = lerp(MX - 10.5, MX + 14.5, mU);

    // Update all characters & face them toward camera
    for (const ch of chars) {
      if (ch.fn) ch.fn(t);
      ch.c.face(cameraPos, ch.baseYaw, 0.7, 0.45);
    }
  }

  return { g, update };
}
