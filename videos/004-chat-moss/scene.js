// World for 004-chat-moss: "The Railway That Floats on a Swamp".
// Seven Painted Cel diorama locations laid out along x:
//   x = 0    : Chat Moss bog edge & surveyor's field station (shots 1-2)
//   x = 80   : Deep peat catwalk & sinking surveyor (shot 3)
//   x = 160  : Parliament committee room 1825 (shots 4-5a)
//   x = 240  : Construction on the bog — Stephenson, tipper wagons & board meeting (shots 5b-7)
//   x = 320  : Completed Chat Moss line, Jan 1830 Rocket run (shot 8)
//   x = 400  : Museum cutaway dioramas — tar-barrel drains, layered raft, snowshoe test (shots 9-11)
//   x = 490  : Modern electrified Chat Moss line with cutaway raft beneath (shot 12)
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, woodTex, mudTex, signTex, hullMat,
  Batch, boxMesh, cylMesh, crate, canopyTree, foregroundCanopy, barkTex, stoneTex, ironTex, meadowTex,
} from '@kit/kit.js';
import { makeSet, makeCharacter } from '@kit/char.js';
import { W, CUTS } from './camera.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * x * (x * (6 * x - 15) + 10); };
const lerp = (a, b, u) => a + (b - a) * u;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---- small math helpers -------------------------------------------------------
// Transform matrix with optional non-uniform scale (used as Batch `M`, which premultiplies).
function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(o.sx || 1, o.sy || 1, o.sz || 1));
}
const _up = new THREE.Vector3(0, 1, 0);
function rodM(p0, p1) {
  const a = V3(...p0), b = V3(...p1);
  const d = b.clone().sub(a);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(_up, d.normalize());
  return { M: new THREE.Matrix4().compose(a.add(b).multiplyScalar(0.5), q, V3(1, 1, 1)), len };
}
// cylinder between two points
function rod(B, mat, r, p0, p1, o = {}) {
  const { M, len } = rodM(p0, p1);
  B.cyl(mat, o.rt ?? r, r, len, 0, 0, 0, { ...o, M: o.M ? o.M.clone().multiply(M) : M, seg: o.seg || 8 });
}
// square beam between two points
function beam(B, mat, w, d, p0, p1, o = {}) {
  const { M, len } = rodM(p0, p1);
  B.box(mat, w, len, d, 0, 0, 0, { ...o, M: o.M ? o.M.clone().multiply(M) : M });
}

// ---- texture & material cache (built once) -----------------------------------
const _tc = new Map();
const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };

function peatSurfaceTex(seed = 41, repeat = [12, 12]) {
  return tex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#5a4c38';
    c.fillRect(0, 0, w, h);
    // mossy tussocks, sphagnum & dark wet bog pools
    for (let i = 0; i < 55; i++) {
      c.fillStyle = ['#3a2f24', '#6c7a44', '#665440', '#7f8a4c', '#4c3e2e'][i % 5];
      c.beginPath();
      c.ellipse(r() * w, r() * h, 18 + r() * 68, 10 + r() * 34, (r() - 0.5) * 1.2, 0, TAU);
      c.fill();
    }
    // painterly grass-tuft strokes
    c.lineCap = 'round';
    for (let i = 0; i < 90; i++) {
      const x = r() * w, y = r() * h, hh = 7 + r() * 12;
      c.strokeStyle = r() < 0.5 ? 'rgba(150,164,88,0.7)' : 'rgba(64,74,40,0.7)';
      c.lineWidth = 1.8 + r() * 1.4;
      for (const d of [-3, 0, 3]) {
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + d * 0.6, y - hh * 0.6, x + d, y - hh); c.stroke();
      }
    }
    // heather & wet glint specks
    for (let i = 0; i < 70; i++) {
      c.fillStyle = i % 2 ? 'rgba(150,96,132,0.45)' : 'rgba(170,196,190,0.3)';
      c.beginPath();
      c.ellipse(r() * w, r() * h, 4 + r() * 12, 3 + r() * 7, r(), 0, TAU);
      c.fill();
    }
    wear(c, w, h, r, { stains: 8, chips: 6, scratches: 4 });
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
    for (let i = 0; i < 65; i++) {
      c.strokeStyle = i % 2 ? 'rgba(102,80,58,0.45)' : 'rgba(26,18,14,0.5)';
      c.lineWidth = 2 + r() * 4;
      const y = r() * h, x = r() * w, l = 30 + r() * 110;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + l * 0.5, y + (r() - 0.5) * 14, x + l, y + (r() - 0.5) * 8);
      c.stroke();
    }
    for (let i = 0; i < 18; i++) {
      c.fillStyle = 'rgba(72,102,110,0.34)';
      c.beginPath();
      c.ellipse(r() * w, r() * h, 14 + r() * 32, 4 + r() * 9, 0, 0, TAU);
      c.fill();
    }
    wear(c, w, h, r, { stains: 8, chips: 6, scratches: 6 });
  });
}

// Layered geological cutaway face: mossy turf crust -> fibrous brown peat -> dark waterlogged peat.
function strataTex(seed = 81, crust = 0.07) {
  return once('strata' + seed + crust, () => tex(512, 512, (c, w, h) => {
    const r = rng(seed);
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#7a5c3c');
    g.addColorStop(crust + 0.06, '#7a5c3c');
    g.addColorStop(0.42, '#5a4330');
    g.addColorStop(0.62, '#3a2b1f');
    g.addColorStop(1, '#221812');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // turf crust band
    c.fillStyle = '#76984a';
    c.fillRect(0, 0, w, h * crust);
    c.fillStyle = '#56763a';
    c.fillRect(0, h * crust, w, h * 0.022);
    // overhanging grass blades
    c.lineCap = 'round';
    for (let i = 0; i < 130; i++) {
      const x = r() * w, l = 8 + r() * 20, y0 = h * crust;
      c.strokeStyle = r() < 0.5 ? '#9cbc58' : '#4f6e34';
      c.lineWidth = 2 + r() * 2;
      c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + (r() - 0.5) * 8, y0 + l * 0.6, x + (r() - 0.5) * 14, y0 + l); c.stroke();
    }
    // pale rootlets
    for (let i = 0; i < 42; i++) {
      let x = r() * w, y = h * (crust + 0.02);
      c.strokeStyle = 'rgba(214,190,140,0.5)';
      c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 14; y += 8 + r() * 14; c.lineTo(x, y); }
      c.stroke();
    }
    // fibrous mid-peat strands
    for (let i = 0; i < 95; i++) {
      const y = h * (crust + 0.08 + r() * 0.34), x = r() * w, l = 30 + r() * 90;
      c.strokeStyle = i % 2 ? 'rgba(160,120,78,0.55)' : 'rgba(40,28,20,0.5)';
      c.lineWidth = 1.5 + r() * 3;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l * 0.5, y + (r() - 0.5) * 10, x + l, y + (r() - 0.5) * 6); c.stroke();
    }
    // deep band lines & trapped water pockets
    for (let i = 0; i < 5; i++) {
      const y = h * (0.5 + i * 0.1);
      c.strokeStyle = 'rgba(18,12,9,0.35)';
      c.lineWidth = 3;
      c.beginPath(); c.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) c.lineTo(x, y + (r() - 0.5) * 8);
      c.stroke();
    }
    for (let i = 0; i < 24; i++) {
      c.fillStyle = 'rgba(90,128,136,0.4)';
      c.beginPath(); c.ellipse(r() * w, h * (0.58 + r() * 0.4), 12 + r() * 30, 3 + r() * 7, 0, 0, TAU); c.fill();
    }
  }));
}

function heatherMatTex(seed = 61) {
  return tex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#62523d';
    c.fillRect(0, 0, w, h);
    const cols = ['#8e5a82', '#5a6b3d', '#8c6a46', '#4d3c2b', '#b07ba2'];
    for (let i = 0; i < 260; i++) {
      c.strokeStyle = cols[i % cols.length];
      c.lineWidth = 2 + r() * 3;
      const x = r() * w, y = r() * h, a = (r() - 0.5) * 1.4, l = 14 + r() * 28;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
  }, [3, 1]);
}

function gravelTex(seed = 71) {
  return tex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#9b9180';
    c.fillRect(0, 0, w, h);
    const cols = ['#847a6b', '#b5aa97', '#6c6458', '#c6bcab', '#7a7266', '#a39782'];
    for (let i = 0; i < 420; i++) {
      c.fillStyle = cols[i % cols.length];
      c.beginPath();
      c.ellipse(r() * w, r() * h, 3 + r() * 6, 2 + r() * 5, r() * TAU, 0, TAU);
      c.fill();
      if (i % 9 === 0) { c.strokeStyle = 'rgba(43,35,44,0.45)'; c.lineWidth = 1; c.stroke(); }
    }
  }, [4, 2]);
}

function bogWaterTex(seed = 5) {
  return once('bogw' + seed, () => tex(256, 256, (c, w, h) => {
    const r = rng(seed);
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#3c5055');
    g.addColorStop(1, '#78989a');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {
      c.fillStyle = r() < 0.6 ? 'rgba(232,244,240,0.42)' : 'rgba(26,36,34,0.3)';
      const rw = 18 + r() * 70, rh = 2 + r() * 4;
      c.beginPath(); c.roundRect(r() * w, r() * h, rw, rh, rh / 2); c.fill();
    }
  }));
}

// Coopered oak staves with a dark tar sheen band
function staveTex() {
  return once('stave', () => tex(256, 128, (c, w, h) => {
    const r = rng(9);
    for (let i = 0; i < 16; i++) {
      c.fillStyle = shade('#6e482c', (r() - 0.5) * 0.2);
      c.fillRect(i * 16, 0, 16, h);
      c.fillStyle = 'rgba(30,20,14,0.6)';
      c.fillRect(i * 16, 0, 2, h);
    }
    c.fillStyle = 'rgba(16,12,10,0.55)';
    c.fillRect(0, h * 0.18, w, h * 0.16);
    c.fillStyle = 'rgba(255,240,210,0.18)';
    c.fillRect(0, h * 0.62, w, h * 0.05);
  }));
}

function hurdleFaceTex() {
  return once('hurdleFace', () => tex(512, 64, (c, w, h) => {
    c.fillStyle = '#7f5a35';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 32; i++) {
      c.fillStyle = i % 2 ? '#b88c5a' : '#a07444';
      c.beginPath();
      c.ellipse(i * 16 + 8, h / 2 + (i % 2 ? -6 : 6), 10, 18, 0, 0, TAU);
      c.fill();
      c.strokeStyle = 'rgba(43,35,44,0.6)'; c.lineWidth = 2; c.stroke();
    }
  }, [2, 1]));
}

function portraitTex(seed) {
  return once('portrait' + seed, () => tex(256, 320, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h * 0.4, 10, w / 2, h * 0.45, h * 0.7);
    g.addColorStop(0, seed % 2 ? '#7a5a3a' : '#5d6a58');
    g.addColorStop(1, '#22180f');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#1e1a1c';
    c.beginPath(); c.ellipse(w / 2, h * 1.0, w * 0.48, h * 0.36, 0, 0, TAU); c.fill();
    c.fillStyle = '#efe6d2';
    c.beginPath(); c.moveTo(w * 0.42, h * 0.65); c.lineTo(w * 0.58, h * 0.65); c.lineTo(w / 2, h * 0.8); c.fill();
    c.fillStyle = '#e8c9a6';
    c.beginPath(); c.ellipse(w / 2, h * 0.47, w * 0.16, h * 0.15, 0, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.fillStyle = seed % 2 ? '#d8d2c8' : '#4a3628';
    c.beginPath(); c.ellipse(w / 2, h * 0.37, w * 0.18, h * 0.07, 0, Math.PI, TAU); c.fill();
    c.fillStyle = INK;
    c.fillRect(w * 0.42, h * 0.46, 7, 3); c.fillRect(w * 0.55, h * 0.46, 7, 3);
  }));
}

// soft vertical alpha gradient for god-ray shafts and mist banks
function fadeTex(key, rgb, top = 0.85, soft = true) {
  return once('fade' + key, () => tex(64, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, `rgba(${rgb},${top})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    if (soft) {
      c.globalCompositeOperation = 'destination-in';
      const gx = c.createLinearGradient(0, 0, w, 0);
      gx.addColorStop(0, 'rgba(0,0,0,0)');
      gx.addColorStop(0.3, 'rgba(0,0,0,1)');
      gx.addColorStop(0.7, 'rgba(0,0,0,1)');
      gx.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gx;
      c.fillRect(0, 0, w, h);
    }
  }));
}

function routeMapTex() {
  return once('routeMap', () => tex(1024, 640, (c, w, h) => {
    const r = rng(1825);
    c.fillStyle = '#efe2c2';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = INK;
    c.lineWidth = 14;
    c.strokeRect(22, 22, w - 44, h - 44);
    c.lineWidth = 4;
    c.strokeRect(36, 36, w - 72, h - 72);
    c.fillStyle = '#b4ccd0';
    c.beginPath();
    c.moveTo(36, 36); c.lineTo(155, 36); c.quadraticCurveTo(130, 320, 170, h - 36); c.lineTo(36, h - 36); c.closePath();
    c.fill();
    c.fillStyle = '#6c774d';
    c.strokeStyle = INK;
    c.lineWidth = 6;
    c.beginPath();
    c.ellipse(w * 0.54, h * 0.53, 185, 118, -0.08, 0, TAU);
    c.fill();
    c.stroke();
    c.strokeStyle = '#3d452c';
    c.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      const mx = w * 0.54 + (r() - 0.5) * 260, my = h * 0.53 + (r() - 0.5) * 150;
      c.beginPath(); c.moveTo(mx - 22, my); c.lineTo(mx + 22, my); c.stroke();
    }
    c.strokeStyle = '#b6392c';
    c.lineWidth = 10;
    c.setLineDash([22, 14]);
    c.beginPath();
    c.moveTo(165, h * 0.56);
    c.lineTo(860, h * 0.49);
    c.stroke();
    c.setLineDash([]);
    for (const [cx, cy, label, align] of [[165, h * 0.56, 'LIVERPOOL', 'left'], [860, h * 0.49, 'MANCHESTER', 'right']]) {
      c.fillStyle = '#b6392c';
      c.beginPath(); c.arc(cx, cy, 16, 0, TAU); c.fill();
      c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
      c.fillStyle = INK;
      c.font = 'bold 42px Georgia';
      c.textAlign = align;
      c.fillText(label, align === 'left' ? cx - 35 : cx + 35, cy - 34);
    }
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
  }));
}

function chalkboardTex() {
  return tex(768, 576, (c, w, h) => {
    const r = rng(270);
    c.fillStyle = '#2c3a3a';
    c.fillRect(0, 0, w, h);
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

const woodPost = () => once('m:post', () => toonMap(woodTex('#7e5b3b', 7, 2)));
const woodPlank = () => once('m:plank', () => toonMap(woodTex('#a87c4d', 23, 2)));
const woodDark = () => once('m:dark', () => toonMap(woodTex('#6e4c30', 29, 2)));
const sleeperMat = () => once('m:sleeper', () => toonMap(woodTex('#7a593a', 77, 2)));
const twigMat = () => once('m:twig', () => toonMap(barkTex('#7d5a3c', 31, [1, 1])));
const snagMat = () => once('m:snag', () => toonMap(barkTex('#a59e90', 33, [1, 2])));
const stoneMat = () => once('m:stone', () => toonMap(stoneTex('#a59c86', 3, [2, 1])));
const ironMat = () => once('m:iron', () => toonMap(ironTex('#3a4248', 4)));
const waterMat = () => once('m:water', () => toonMap(bogWaterTex(5)));
const strataMat = (crust = 0.07) => once('m:strata' + crust, () => toonMap(strataTex(81, crust)));
const gravelMat = () => once('m:gravel', () => toonMap(gravelTex(77)));
const heatherMatM = () => once('m:heather', () => toonMap(heatherMatTex(63)));

// ---- reusable diorama prop builders -----------------------------------------
function reeds(B, x, y, z, n, seed, s = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const h = (0.75 + r() * 0.85) * s, dx = (r() - 0.5) * 1.1 * s, dz = (r() - 0.5) * 0.8 * s, lean = (r() - 0.5) * 0.32;
    B.cyl(['#688248', '#7d9254', '#566c3e', '#8fa35e'][i % 4], 0.008 * s, 0.032 * s, h, x + dx, y + h / 2, z + dz, { rz: lean, seg: 4, noEdge: true });
    if (i % 3 === 0) B.cyl('#5e3b25', 0.04 * s, 0.04 * s, 0.22 * s, x + dx - Math.sin(lean) * h * 0.5, y + h, z + dz, { rz: lean, seg: 6, hull: 0.012 });
  }
  // a few broad sedge blades for a fuller clump
  for (let i = 0; i < Math.ceil(n / 2); i++) {
    const a = r() * TAU;
    B.box('#6f8a4a', 0.05 * s, 0.6 * s, 0.01, x + Math.cos(a) * 0.2 * s, y + 0.26 * s, z + Math.sin(a) * 0.2 * s, { ry: a, rz: (r() - 0.5) * 0.9, noEdge: true });
  }
}

function heatherClump(B, x, y, z, s, seed) {
  const r = rng(seed);
  const cols = ['#6d5442', '#7c5570', '#5b6c3f', '#89627b'];
  for (let i = 0; i < 5; i++) {
    const a = r() * TAU, rad = (0.22 + r() * 0.16) * s;
    B.sph(cols[i % cols.length], rad, x + Math.cos(a) * 0.25 * s, y + rad * 0.45, z + Math.sin(a) * 0.25 * s, { sy: 0.65, hull: 0.02, ws: 7, hs: 5 });
  }
  // purple flower sprigs on top
  for (let i = 0; i < 9; i++) {
    const a = r() * TAU, d = r() * 0.35 * s;
    B.sph(i % 3 ? '#b47aac' : '#d59ac8', 0.045 * s, x + Math.cos(a) * d, y + (0.22 + r() * 0.08) * s, z + Math.sin(a) * d, { ws: 5, hs: 4, noEdge: true });
  }
}

function gorse(B, x, z, s, seed) {
  const r = rng(seed);
  for (let i = 0; i < 4; i++) {
    const a = r() * TAU, rad = (0.2 + r() * 0.14) * s;
    B.sph(i % 2 ? '#3f5a30' : '#4f6b36', rad, x + Math.cos(a) * 0.22 * s, rad * 0.6, z + Math.sin(a) * 0.22 * s, { sy: 0.8, hull: 0.018, ws: 7, hs: 5 });
  }
  for (let i = 0; i < 14; i++) {
    const a = r() * TAU, d = r() * 0.36 * s;
    B.sph(i % 3 ? '#f2c53d' : '#ffdd6a', 0.04 * s, x + Math.cos(a) * d, (0.18 + r() * 0.3) * s, z + Math.sin(a) * d, { ws: 5, hs: 4, noEdge: true });
  }
}

function boulder(B, x, z, s, seed) {
  const r = rng(seed);
  B.sph('#8f8a7c', 0.5 * s, x, 0.12 * s, z, { sx: 1.2, sy: 0.62, sz: 0.95, ry: r() * TAU, hull: 0.022, ws: 9, hs: 7 });
  B.sph('#6f8a45', 0.38 * s, x - 0.06 * s, 0.32 * s, z - 0.04 * s, { sx: 1.2, sy: 0.32, sz: 0.9, ws: 8, hs: 5, noEdge: true });
}

function deadSnag(B, x, z, h, seed) {
  const r = rng(seed);
  const lean = (r() - 0.5) * 0.25;
  const top = [x - Math.sin(lean) * h, h, z];
  rod(B, snagMat(), 0.13, [x, 0, z], top, { rt: 0.05, hull: 0.02, seg: 8 });
  B.cyl(snagMat(), 0.12, 0.22, 0.3, x, 0.15, z, { hull: 0.02, seg: 8 });
  for (let k = 0; k < 3; k++) {
    const t = 0.4 + k * 0.17, sg = k % 2 ? 1 : -1;
    const p0 = [x - Math.sin(lean) * h * t, h * t, z];
    rod(B, snagMat(), 0.04, p0, [p0[0] + sg * (0.5 + r() * 0.4), p0[1] + 0.35 + r() * 0.3, z + (r() - 0.5) * 0.4], { rt: 0.015, hull: 0.012, seg: 6 });
  }
}

function fence(B, x0, x1, z, seed, h = 0.95) {
  const r = rng(seed);
  const posts = [];
  for (let x = x0; x <= x1 + 0.01; x += 1.6 + (r() - 0.5) * 0.3) {
    const lean = (r() - 0.5) * 0.16, ph = h * (0.85 + r() * 0.25);
    B.box(woodPost(), 0.1, ph, 0.1, x, ph / 2, z, { rz: lean, hull: 0.012 });
    posts.push([x - Math.sin(lean) * ph * 0.5, ph]);
  }
  for (let i = 0; i < posts.length - 1; i++) {
    for (const yy of [0.42, 0.78]) {
      const sag = 0.04 + r() * 0.06;
      const a = [posts[i][0], posts[i][1] * yy, z + 0.06], b = [posts[i + 1][0], posts[i + 1][1] * yy - sag, z + 0.06];
      beam(B, woodPost(), 0.05, 0.035, a, b, { hull: 0.008 });
    }
  }
}

function peatPool(B, x, z, rx, rz, seed) {
  const r = rng(seed);
  B.cyl(flat('#2a2119'), 1, 1, 0.02, 0, 0, 0, { M: TM(x, 0.012, z, { sx: rx, sz: rz }), noEdge: true, seg: 22 });
  B.cyl(waterMat(), 0.82, 0.82, 0.02, 0, 0, 0, { M: TM(x, 0.02, z, { sx: rx, sz: rz }), noEdge: true, seg: 22 });
  // dark peat bank lumps around the rim
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + r() * 0.3;
    B.sph('#3d3125', 0.16 + r() * 0.1, x + Math.cos(a) * rx * 0.95, 0.0, z + Math.sin(a) * rz * 0.95, { sy: 0.4, ws: 7, hs: 4, noEdge: true });
  }
  // duckweed & moss pads floating on the water
  for (let i = 0; i < 7; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * 0.7;
    B.cyl(i % 2 ? '#7fa04c' : '#9cbc58', 0.05 + r() * 0.07, 0.05 + r() * 0.07, 0.012, x + Math.cos(a) * d * rx, 0.033, z + Math.sin(a) * d * rz, { seg: 8, noEdge: true });
  }
}

function lantern(B, x, y, z, s = 1) {
  B.cyl('#c9973c', 0.06 * s, 0.1 * s, 0.06 * s, x, y - 0.03 * s, z, { hull: 0.01, seg: 10 });
  B.cyl(flat('#ffe7a0'), 0.075 * s, 0.075 * s, 0.16 * s, x, y - 0.14 * s, z, { seg: 10, noEdge: true });
  for (let a = 0; a < 4; a++) B.box('#8a6a2c', 0.014 * s, 0.17 * s, 0.014 * s, x + Math.cos(a * Math.PI / 2) * 0.08 * s, y - 0.14 * s, z + Math.sin(a * Math.PI / 2) * 0.08 * s, { noEdge: true });
  B.cyl('#c9973c', 0.1 * s, 0.08 * s, 0.04 * s, x, y - 0.24 * s, z, { hull: 0.01, seg: 10 });
  B.cyl('#5a4a2a', 0.006, 0.006, 0.08 * s, x, y + 0.03 * s, z, { noEdge: true, seg: 4 });
}

function lanternPost(B, x, z, h = 1.5, dir = 1) {
  B.box(woodPost(), 0.1, h, 0.1, x, h / 2, z, { hull: 0.014 });
  B.box(woodPost(), 0.44, 0.06, 0.06, x + dir * 0.18, h - 0.08, z, { hull: 0.01 });
  beam(B, woodPost(), 0.04, 0.04, [x, h - 0.38, z], [x + dir * 0.26, h - 0.1, z]);
  lantern(B, x + dir * 0.34, h - 0.13, z, 1.15);
}

function rangePole(B, x, z, h = 2.0, lean = 0) {
  const n = Math.round(h / 0.25);
  for (let i = 0; i < n; i++) {
    const yy = (i + 0.5) * 0.25;
    B.cyl(i % 2 ? '#f1e6cc' : '#c23b2e', 0.028, 0.028, 0.25, x - Math.sin(lean) * yy, Math.cos(lean) * yy, z, { rz: lean, seg: 8, noEdge: true, hull: 0.009 });
  }
}

function wheelbarrow(B, x, z, ry = 0, tip = 0, sink = 0) {
  const M = TM(x, -sink, z, { ry, rz: tip });
  const wood = woodPlank();
  B.box(wood, 0.9, 0.06, 0.6, 0, 0.42, 0, { M, hull: 0.012 });
  B.box(wood, 0.9, 0.26, 0.05, 0, 0.56, 0.3, { M, hull: 0.01, rx: -0.25 });
  B.box(wood, 0.9, 0.26, 0.05, 0, 0.56, -0.3, { M, hull: 0.01, rx: 0.25 });
  B.box(wood, 0.05, 0.3, 0.6, 0.47, 0.56, 0, { M, rz: -0.5, hull: 0.01 });
  B.box(wood, 0.05, 0.26, 0.6, -0.45, 0.55, 0, { M, hull: 0.01 });
  for (const sz of [-0.22, 0.22]) B.box('#6b4a30', 1.55, 0.05, 0.05, -0.15, 0.37, sz, { M, rz: 0.12, hull: 0.008 });
  B.cyl('#3e4549', 0.2, 0.2, 0.07, 0.64, 0.2, 0, { M, rx: Math.PI / 2, hull: 0.012, seg: 14 });
  B.cyl('#b08a58', 0.07, 0.07, 0.09, 0.64, 0.2, 0, { M, rx: Math.PI / 2, seg: 8 });
  for (const sz of [-0.22, 0.22]) B.box('#6b4a30', 0.05, 0.32, 0.05, -0.4, 0.18, sz, { M });
}

function shovel(B, x, z, lean = 0.25, ry = 0, y0 = 0) {
  const M = TM(x, y0, z, { ry });
  B.cyl('#9a7044', 0.022, 0.022, 1.05, -Math.sin(lean) * 0.6, Math.cos(lean) * 0.6, 0, { M, rz: lean, seg: 6, hull: 0.008 });
  B.box('#5d666a', 0.24, 0.3, 0.03, -Math.sin(lean) * 0.02, 0.06, 0, { M, rz: lean, hull: 0.01 });
  B.box('#9a7044', 0.16, 0.035, 0.035, -Math.sin(lean) * 1.12, Math.cos(lean) * 1.12, 0, { M, rz: lean });
}

function pickaxe(B, x, z, lean = 0.3, ry = 0) {
  const M = TM(x, 0, z, { ry });
  B.cyl('#a07848', 0.024, 0.024, 1.0, -Math.sin(lean) * 0.5, Math.cos(lean) * 0.5, 0, { M, rz: lean, seg: 6, hull: 0.008 });
  B.box('#4e575b', 0.62, 0.06, 0.06, -Math.sin(lean) * 0.98, Math.cos(lean) * 0.98, 0, { M, rz: lean, hull: 0.01 });
}

function ropeCoil(B, x, z, s = 1) {
  for (let i = 0; i < 3; i++) {
    const m = TM(x, 0.03 * s + i * 0.045 * s, z, { rx: Math.PI / 2 });
    B.add(new THREE.TorusGeometry(0.2 * s - i * 0.015 * s, 0.028 * s, 6, 18), '#c8a46a', m);
    B.add(new THREE.TorusGeometry(0.2 * s - i * 0.015 * s, 0.04 * s, 6, 18), hullMat, m);
  }
}

function theodolite(B, x, z) {
  const top = 1.28;
  for (let k = 0; k < 3; k++) {
    const a = k * TAU / 3 + 0.4;
    rod(B, '#9a7044', 0.024, [x + Math.cos(a) * 0.42, 0, z + Math.sin(a) * 0.42], [x, top, z], { rt: 0.03, hull: 0.008, seg: 6 });
  }
  B.cyl('#7f5a36', 0.1, 0.1, 0.05, x, top + 0.02, z, { hull: 0.01, seg: 10 });
  B.cyl('#d4a644', 0.07, 0.09, 0.16, x, top + 0.12, z, { hull: 0.012, seg: 12 });
  B.cyl('#d4a644', 0.045, 0.06, 0.48, x, top + 0.26, z, { rz: Math.PI / 2, ry: 0.5, hull: 0.012, seg: 12 });
  B.cyl(flat('#26303a'), 0.04, 0.04, 0.02, x + 0.21, top + 0.26, z - 0.12, { rz: Math.PI / 2, ry: 0.5, noEdge: true, seg: 10 });
}

function stoneWall(B, x0, x1, z, h = 0.7, seed = 1) {
  const r = rng(seed);
  const cols = ['#9b968a', '#8a8478', '#aaa496', '#7f7a6e', '#a0987f'];
  const rowH = h / 4;
  for (let row = 0; row < 4; row++) {
    let x = x0 + (row % 2) * 0.18;
    while (x < x1 - 0.05) {
      const ww = Math.min(0.3 + r() * 0.35, x1 - x);
      B.box(cols[Math.floor(r() * cols.length)], ww - 0.035, rowH * (0.85 + r() * 0.2), 0.5 - row * 0.04, x + ww / 2, row * rowH + rowH / 2, z + (r() - 0.5) * 0.04, { ry: (r() - 0.5) * 0.1, hull: 0.012 });
      x += ww;
    }
  }
  for (let x = x0 + 0.1; x < x1; x += 0.22) {
    B.box(cols[Math.floor(r() * cols.length)], 0.08, 0.22, 0.36, x, h + 0.08, z, { rz: 0.35, noEdge: true });
  }
  // moss tufts on the wall top
  for (let i = 0; i < Math.round((x1 - x0) * 1.2); i++) {
    B.sph('#6f8a45', 0.1 + r() * 0.06, x0 + r() * (x1 - x0), h + 0.14, z + (r() - 0.5) * 0.2, { sy: 0.5, ws: 6, hs: 4, noEdge: true });
  }
}

function leanTo(B, x, z, ry = 0) {
  const M = TM(x, 0, z, { ry });
  for (const sx of [-1, 1]) {
    B.box(woodPost(), 0.08, 1.9, 0.08, sx * 1.1, 0.95, 0.6, { M, hull: 0.01 });
  }
  B.box('#e3d6b4', 2.5, 0.03, 2.0, 0, 1.15, -0.1, { M, rx: -0.72, hull: 0.012 });
  B.box('#cbbd98', 2.5, 0.22, 0.03, 0, 1.72, 0.66, { M });
  // guy ropes
  for (const sx of [-1, 1]) {
    const p0 = new THREE.Vector3(sx * 1.1, 1.85, 0.62).applyMatrix4(M), p1 = new THREE.Vector3(sx * 1.6, 0, 1.4).applyMatrix4(M);
    rod(B, '#c8a46a', 0.008, p0.toArray(), p1.toArray(), { noEdge: true, seg: 4 });
  }
  // stores under the canvas
  const cp = new THREE.Vector3(-0.5, 0, -0.3).applyMatrix4(M);
  crate(B, cp.x, 0, cp.z, 0.5, ry + 0.2);
}

function fascine(B, x, y, z, ry = 0, len = 1.6, seed = 1) {
  const r = rng(seed);
  const M = TM(x, y, z, { ry });
  B.cyl(twigMat(), 0.1, 0.1, len * 0.96, 0, 0.13, 0, { M, rz: Math.PI / 2, seg: 10, noEdge: true, hull: 0.03 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    B.cyl(twigMat(), 0.028, 0.034, len * (0.92 + r() * 0.18), (r() - 0.5) * 0.08, 0.13 + Math.sin(a) * 0.09, Math.cos(a) * 0.09, { M, rz: Math.PI / 2, seg: 6, noEdge: true });
  }
  for (const dx of [-len * 0.3, len * 0.3]) B.cyl('#c9a66a', 0.135, 0.135, 0.05, dx, 0.13, 0, { M, rz: Math.PI / 2, seg: 10 });
}

function heatherBundle(B, x, y, z, ry = 0, seed = 1) {
  const r = rng(seed);
  const M = TM(x, y, z, { ry });
  B.cyl('#6e5442', 0.17, 0.17, 0.9, 0, 0.17, 0, { M, rz: Math.PI / 2, hull: 0.02, seg: 10 });
  for (let i = 0; i < 10; i++) {
    const a = r() * TAU;
    B.sph(i % 2 ? '#a0709a' : '#7c5570', 0.07, (r() - 0.5) * 0.8, 0.17 + Math.sin(a) * 0.16, Math.cos(a) * 0.16, { M, ws: 5, hs: 4, noEdge: true });
  }
  B.cyl('#c9a66a', 0.18, 0.18, 0.04, 0, 0.17, 0, { M, rz: Math.PI / 2, seg: 10 });
}

function sleeperPile(B, x, z, ry = 0) {
  const M = TM(x, 0, z, { ry });
  for (let layer = 0; layer < 4; layer++) {
    for (let k = -1; k <= 1; k++) {
      if (layer % 2 === 0) B.box(sleeperMat(), 2.0, 0.14, 0.24, 0, 0.07 + layer * 0.14, k * 0.34, { M, hull: 0.01 });
      else B.box(sleeperMat(), 0.24, 0.14, 1.0, k * 0.7, 0.07 + layer * 0.14, 0, { M, hull: 0.01 });
    }
  }
}

function signPost(B, x, y, z, mainLines, subLine, ry = 0, scale = 1, bg = '#efe2c0') {
  const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
  const s = scale;
  const bw = 2.1 * s, bh = (mainLines.length > 1 ? 1.08 : 0.72) * s;
  const postH = (subLine ? 2.85 : 2.35) * s;
  // weathered wood-grain post with carved capstone
  B.box(woodPost(), 0.15 * s, postH, 0.15 * s, 0, postH / 2, -0.09 * s, { M, hull: 0.02 });
  B.box(woodDark(), 0.24 * s, 0.07 * s, 0.24 * s, 0, postH + 0.035 * s, -0.09 * s, { M, hull: 0.012 });
  B.cyl(woodDark(), 0.01, 0.15 * s, 0.12 * s, 0, postH + 0.13 * s, -0.09 * s, { M, ry: Math.PI / 4, seg: 4, hull: 0.012 });
  // diagonal timber brace & ground stake
  if (y < 0.05) {
    beam(B, woodPost(), 0.08 * s, 0.08 * s, [0, 0, -0.62 * s], [0, 0.85 * s, -0.12 * s], { M, hull: 0.01 });
    B.box(woodDark(), 0.28 * s, 0.12 * s, 0.28 * s, 0, 0.05, -0.09 * s, { M, noEdge: true });
  }
  const topY = postH - bh / 2 - 0.05 * s;
  // wooden frame + crisp ink border + painted board
  B.box(woodDark(), bw + 0.24 * s, bh + 0.24 * s, 0.05 * s, 0, topY, -0.035 * s, { M, hull: 0.015 });
  B.box(flat(INK), bw + 0.1 * s, bh + 0.1 * s, 0.06 * s, 0, topY, 0, { M, noEdge: true });
  B.plane(toonMap(signTex(mainLines, { w: 1024, h: Math.round(1024 * bh / bw), bg, seed: Math.round(Math.abs(x * 7 + z * 13) + 5) })), bw, bh, 0, topY, 0.036 * s, { M });
  // wrought-iron corner brackets
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    B.box(ironMat(), 0.16 * s, 0.035 * s, 0.02 * s, sx * (bw / 2 + 0.04 * s), topY + sy * (bh / 2 + 0.06 * s), 0.045 * s, { M, rz: sx * sy * 0.6, noEdge: true });
  }
  if (subLine) {
    const sw = 1.45 * s, sh = 0.56 * s, sy = topY - bh / 2 - sh / 2 - 0.16 * s;
    for (const sx of [-0.45, 0.45]) B.box('#4a5458', 0.025 * s, 0.18 * s, 0.025 * s, sx * sw, topY - bh / 2 - 0.08 * s, 0, { M, noEdge: true });
    B.box(woodDark(), sw + 0.18 * s, sh + 0.18 * s, 0.05 * s, 0, sy, -0.035 * s, { M, hull: 0.012 });
    B.box(flat(INK), sw + 0.08 * s, sh + 0.08 * s, 0.06 * s, 0, sy, 0, { M, noEdge: true });
    B.plane(toonMap(signTex([subLine], { w: 720, h: 280, bg: '#2f5a5a', fg: '#f3e6c2', seed: 19, pad: 0.16 })), sw, sh, 0, sy, 0.036 * s, { M });
  }
}

function railTrack(B, x0, x1, y, z, opts = {}) {
  const { gauge = 1.44, step = 0.75, ballast = true, ballastW = 3.0, ballastH = 0.24, kerb = false } = opts;
  const len = x1 - x0, cx = (x0 + x1) / 2;
  if (ballast) {
    // flat crown plus chamfered shoulders
    B.box(gravelMat(), len, ballastH, ballastW * 0.74, cx, y + ballastH / 2, z, { hull: 0.02 });
    for (const sg of [-1, 1]) {
      B.box(gravelMat(), len, ballastH * 0.9, ballastW * 0.24, cx, y + ballastH * 0.36, z + sg * ballastW * 0.4, { rx: sg * 0.42, noEdge: true });
    }
    if (kerb) {
      for (let x = x0 + 0.6; x < x1; x += 1.25) {
        for (const sg of [-1, 1]) B.box(stoneMat(), 1.15, 0.2, 0.28, x, 0.1, z + sg * (ballastW / 2 + 0.2), { hull: 0.01 });
      }
    }
  }
  const sy = y + (ballast ? ballastH : 0);
  let k = 0;
  for (let x = x0 + 0.35; x < x1 - 0.2; x += step, k++) {
    B.box(sleeperMat(), 0.24, 0.12, gauge + 0.75, x, sy + 0.06, z, { hull: 0.012 });
    for (const sz of [-1, 1]) {
      B.box('#3f474b', 0.18, 0.08, 0.17, x, sy + 0.15, z + sz * gauge / 2, { noEdge: k % 2 === 1 });
      B.cyl('#2e3438', 0.018, 0.018, 0.04, x - 0.06, sy + 0.2, z + sz * (gauge / 2 + 0.06), { seg: 5, noEdge: true });
      B.cyl('#2e3438', 0.018, 0.018, 0.04, x + 0.06, sy + 0.2, z + sz * (gauge / 2 - 0.06), { seg: 5, noEdge: true });
    }
  }
  for (const sz of [-1, 1]) {
    B.box('#465258', len, 0.1, 0.075, cx, sy + 0.2, z + sz * gauge / 2, { hull: 0.014 });
    B.box('#aeb8bb', len, 0.025, 0.07, cx, sy + 0.262, z + sz * gauge / 2, { noEdge: true });
    for (let x = x0 + 4.5; x < x1 - 1; x += 4.5) {
      for (const dz of [-0.05, 0.05]) B.box('#36403f', 0.42, 0.07, 0.02, x, sy + 0.2, z + sz * gauge / 2 + dz, { noEdge: true });
    }
  }
}

function wovenHurdleGroup(w = 2.6, d = 1.35, h = 0.14) {
  const B = new Batch();
  const cols = ['#a87d4e', '#946c40', '#b88c5a'];
  for (const sz of [-1, 1]) B.box('#7f5a35', w, h, 0.1, 0, h / 2, sz * (d / 2 - 0.05), { hull: 0.014 });
  for (const sx of [-1, 1]) B.box('#7f5a35', 0.1, h, d, sx * (w / 2 - 0.05), h / 2, 0, { hull: 0.014 });
  const nx = Math.max(4, Math.floor(w / 0.3));
  for (let i = 0; i < nx; i++) {
    const x = -w / 2 + 0.2 + (i * (w - 0.4)) / (nx - 1);
    B.cyl(cols[i % 3], 0.035, 0.035, d - 0.12, x, h * 0.5, 0, { rx: Math.PI / 2, seg: 6 });
  }
  const nz = Math.max(4, Math.floor(d / 0.28));
  for (let j = 0; j < nz; j++) {
    const z = -d / 2 + 0.2 + (j * (d - 0.4)) / (nz - 1);
    B.box(cols[(j + 1) % 3], w - 0.12, h * 0.42, 0.1, 0, h * 0.58 + (j % 2 ? 0.02 : -0.02), z);
  }
  return B.build();
}

function tarBarrelMesh(len = 1.0, rad = 0.34) {
  const g = new THREE.Group();
  const B = new Batch();
  const staves = toonMap(staveTex());
  B.cyl(staves, rad * 0.9, rad * 0.9, len, 0, 0, 0, { rz: Math.PI / 2, hull: 0.022, seg: 16 });
  B.cyl(staves, rad, rad, len * 0.55, 0, 0, 0, { rz: Math.PI / 2, seg: 16 });
  for (const dx of [-0.36, -0.16, 0.16, 0.36]) {
    const rr = rad * (Math.abs(dx) > 0.2 ? 0.94 : 1.03);
    B.cyl(ironMat(), rr, rr, 0.06, dx * len, 0, 0, { rz: Math.PI / 2, seg: 16 });
  }
  for (const sg of [-1, 1]) {
    B.cyl(flat('#1f1716'), rad * 0.74, rad * 0.74, 0.02, sg * (len / 2 + 0.005), 0, 0, { rz: Math.PI / 2, noEdge: true, seg: 16 });
    B.cyl('#5a3a22', rad * 0.9, rad * 0.9, 0.012, sg * (len / 2 + 0.002), 0, 0, { rz: Math.PI / 2, seg: 16 });
  }
  g.add(B.build());
  return g;
}

function makeTipperWagon() {
  const g = new THREE.Group();
  const baseB = new Batch();
  const wMat = toonMap(woodTex('#b0824f', 12, 4));
  baseB.box(woodDark(), 1.75, 0.14, 1.08, 0, 0.48, 0, { hull: 0.02 });
  for (const sx of [-0.55, 0.55]) {
    baseB.cyl('#3c454a', 0.05, 0.05, 1.3, sx, 0.32, 0, { rx: Math.PI / 2, seg: 8 });
    for (const sz of [-0.56, 0.56]) {
      // spoked iron wheel with hub & axle box
      baseB.cyl('#465156', 0.31, 0.31, 0.07, sx, 0.32, sz, { rx: Math.PI / 2, hull: 0.018, seg: 16 });
      baseB.cyl('#2f363a', 0.25, 0.25, 0.085, sx, 0.32, sz, { rx: Math.PI / 2, seg: 16, noEdge: true });
      for (let k = 0; k < 3; k++) baseB.box('#5a666b', 0.5, 0.04, 0.09, sx, 0.32, sz, { rz: (k * Math.PI) / 3, noEdge: true });
      baseB.cyl('#b59062', 0.07, 0.07, 0.1, sx, 0.32, sz, { rx: Math.PI / 2, seg: 8 });
      baseB.box('#3a4246', 0.18, 0.16, 0.08, sx, 0.44, sz * 0.92, { hull: 0.008 });
    }
  }
  baseB.box('#3a4246', 0.1, 0.08, 0.5, 0.92, 0.48, 0, { hull: 0.008 }); // coupling
  g.add(baseB.build());

  const pivot = new THREE.Group();
  pivot.position.set(0.65, 0.58, 0);
  const bB = new Batch();
  bB.box(wMat, 1.6, 0.1, 1.15, -0.65, 0.06, 0, { hull: 0.018 });
  for (const sz of [-0.56, 0.56]) bB.box(wMat, 1.7, 0.72, 0.08, -0.65, 0.44, sz, { hull: 0.018 });
  bB.box(wMat, 0.08, 0.72, 1.15, -1.46, 0.44, 0, { hull: 0.018 });
  bB.box(wMat, 0.08, 0.52, 1.15, 0.16, 0.34, 0, { rz: -0.25, hull: 0.018 });
  for (const sx of [-1.2, -0.65, -0.1]) {
    for (const sz of [-0.61, 0.61]) bB.box('#444c50', 0.08, 0.74, 0.04, sx, 0.44, sz);
  }
  // iron corner straps, top rim & tipping latch lever
  for (const sz of [-0.61, 0.61]) {
    bB.box('#444c50', 1.74, 0.05, 0.035, -0.65, 0.79, sz);
    bB.box('#444c50', 1.74, 0.05, 0.035, -0.65, 0.1, sz);
  }
  bB.box('#444c50', 0.035, 0.05, 1.2, -1.5, 0.79, 0);
  bB.box('#7a4a2a', 0.05, 0.42, 0.05, -1.55, 0.6, 0.5, { rz: 0.3, hull: 0.008 });
  // mud splatter on the planks
  const r = rng(12);
  for (let i = 0; i < 8; i++) bB.cyl(flat('#4a3a2a'), 0.04 + r() * 0.05, 0.04 + r() * 0.05, 0.01, -1.3 + r() * 1.3, 0.15 + r() * 0.5, 0.605, { rx: Math.PI / 2, seg: 7, noEdge: true });
  pivot.add(bB.build());

  const load = new THREE.Group();
  const lB = new Batch();
  lB.sph('#5a422c', 0.52, -0.65, 0.68, 0, { sx: 1.35, sy: 0.65, sz: 0.9, hull: 0.025, ws: 9, hs: 7 });
  lB.sph('#4b3623', 0.34, -0.25, 0.72, 0.15, { sy: 0.65, hull: 0.02, ws: 8, hs: 6 });
  lB.sph('#674c34', 0.36, -1.0, 0.72, -0.12, { sy: 0.65, hull: 0.02, ws: 8, hs: 6 });
  for (let i = 0; i < 5; i++) lB.sph('#7d6e5c', 0.06 + r() * 0.04, -1.1 + r() * 0.9, 0.86 + r() * 0.1, (r() - 0.5) * 0.6, { ws: 5, hs: 4, noEdge: true });
  load.add(lB.build());
  pivot.add(load);
  g.add(pivot);
  return { g, pivot, load };
}

// Ballistic droplet burst (mud splash, clods), driven by t only
function makeBurst(g, n, color, size, seed, o = {}) {
  const { spread = 1, up = 1, life = 0.8 } = o;
  const r = rng(seed);
  const geo = new THREE.SphereGeometry(size, 7, 5);
  const hgeo = new THREE.SphereGeometry(size * 1.25, 7, 5);
  const mat = toon(color);
  const parts = [];
  for (let i = 0; i < n; i++) {
    const grp = new THREE.Group();
    grp.add(new THREE.Mesh(geo, mat), new THREE.Mesh(hgeo, hullMat));
    grp.visible = false;
    g.add(grp);
    const a = r() * TAU, sp = (0.5 + r() * 0.9) * spread;
    parts.push({ grp, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: (1.5 + r() * 1.6) * up, s: 0.6 + r() * 0.7 });
  }
  return {
    set(t0, t, x, y, z) {
      const dt = t - t0;
      for (const p of parts) {
        const py = y + p.vy * dt - 4.9 * dt * dt;
        const vis = dt > 0 && dt < life && py > y - 0.03;
        p.grp.visible = vis;
        if (!vis) continue;
        p.grp.position.set(x + p.vx * dt, py, z + p.vz * dt);
        p.grp.scale.setScalar(p.s * (1 - 0.6 * dt / life));
      }
    },
  };
}

function makeRing(g, x, y, z, rIn, rOut, color = '#55604f') {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(rIn, rOut, 28),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  g.add(m);
  return m;
}

function buildRocket(regIn, sets) {
  const g = new THREE.Group();
  const B = new Batch();
  const YELLOW = '#e2b23b', BLACK = '#30353a', BRASS = '#d9a441', WOOD = '#9b6e41', COPPER = '#c8743a';
  const iron = ironMat();

  B.box(BLACK, 3.6, 0.16, 1.42, 0, 0.58, 0, { hull: 0.02 });
  // ochre-yellow boiler with brass bands, copper feed pipes & top steam pipe
  B.cyl(YELLOW, 0.52, 0.52, 2.05, 0.35, 1.24, 0, { rz: Math.PI / 2, hull: 0.03, seg: 20 });
  for (const bx of [-0.35, 0.35, 1.05]) B.cyl(BRASS, 0.54, 0.54, 0.08, bx, 1.24, 0, { rz: Math.PI / 2, seg: 20 });
  for (const sz of [-0.47, 0.47]) B.cyl(COPPER, 0.035, 0.035, 2.0, 0.3, 0.95, sz, { rz: Math.PI / 2, seg: 8, hull: 0.008 });
  B.cyl(COPPER, 0.04, 0.04, 2.2, 0.25, 1.75, 0.22, { rz: Math.PI / 2, seg: 8, hull: 0.008 });
  // riveted iron smokebox + tall flared chimney with brass crown
  B.cyl(iron, 0.53, 0.53, 0.45, 1.48, 1.24, 0, { rz: Math.PI / 2, hull: 0.025, seg: 20 });
  B.cyl(BLACK, 0.17, 0.21, 2.15, 1.48, 2.55, 0, { hull: 0.025, seg: 14 });
  B.cyl(BRASS, 0.26, 0.17, 0.22, 1.48, 3.68, 0, { hull: 0.02, seg: 14 });
  B.cyl(BLACK, 0.24, 0.24, 0.06, 1.48, 1.62, 0, { seg: 14 });
  // rear firebox, safety valve, whistle, firebox glow
  B.box(iron, 0.92, 1.25, 1.12, -1.05, 1.25, 0, { hull: 0.025 });
  B.cyl(BRASS, 0.18, 0.22, 0.48, -0.55, 1.98, 0, { hull: 0.02, seg: 12 });
  B.cyl(BRASS, 0.04, 0.04, 0.3, -1.25, 2.02, 0.2, { hull: 0.01, seg: 8 });
  B.cyl(BRASS, 0.07, 0.04, 0.1, -1.25, 2.2, 0.2, { hull: 0.01, seg: 8 });
  B.box(flat('#ff9a3c'), 0.02, 0.36, 0.5, -1.525, 1.0, 0, { noEdge: true });
  B.box(flat('#ffd27a'), 0.02, 0.16, 0.3, -1.53, 0.98, 0, { noEdge: true });
  // slanted cylinders (signature of Rocket)
  for (const sz of [-0.76, 0.76]) {
    B.cyl(BRASS, 0.14, 0.14, 0.92, -0.35, 1.08, sz, { rz: 0.62, hull: 0.018, seg: 12 });
    B.box(BLACK, 0.18, 0.12, 0.18, 1.75, 0.62, sz * 0.72, { hull: 0.015 });
  }
  // wooden footplate between firebox and tender
  B.box(toonMap(woodTex('#9b6e41', 61, 3)), 0.95, 0.08, 1.36, -2.0, 0.68, 0, { hull: 0.012 });

  // tender
  B.box(BLACK, 2.1, 0.14, 1.4, -3.55, 0.56, 0, { hull: 0.02 });
  B.box(YELLOW, 1.9, 0.76, 1.32, -3.55, 1.02, 0, { hull: 0.024 });
  B.box(BLACK, 1.96, 0.08, 1.38, -3.55, 1.42, 0);
  B.cyl('#8a5c36', 0.42, 0.42, 0.95, -3.85, 1.55, 0, { rz: Math.PI / 2, hull: 0.02, seg: 12 });
  for (const dx of [-0.3, 0.3]) B.cyl(iron, 0.43, 0.43, 0.05, -3.85 + dx, 1.55, 0, { rz: Math.PI / 2, seg: 12 });
  B.sph('#2a2a2e', 0.48, -3.0, 1.45, 0, { sy: 0.65, hull: 0.02, ws: 8, hs: 6 });
  B.box(BLACK, 0.9, 0.08, 0.12, -2.15, 0.56, 0, { hull: 0.012 });

  // open 1830 passenger coach with panelled sides & brass handrails
  B.box(BLACK, 3.8, 0.14, 1.46, -7.2, 0.56, 0, { hull: 0.02 });
  B.box(BLACK, 1.1, 0.08, 0.12, -4.95, 0.56, 0, { hull: 0.012 });
  B.box('#b84c38', 3.5, 0.95, 1.48, -7.2, 1.12, 0, { hull: 0.025 });
  B.box('#efe0bc', 3.54, 0.22, 1.50, -7.2, 1.48, 0);
  for (const sz of [-0.755, 0.755]) {
    for (const px of [-8.35, -7.2, -6.05]) {
      B.box('#efe0bc', 1.0, 0.56, 0.012, px, 1.0, sz, { noEdge: true });
      B.box('#c95a44', 0.9, 0.46, 0.02, px, 1.0, sz * 1.005, { noEdge: true });
    }
    B.cyl(BRASS, 0.018, 0.018, 3.3, -7.2, 1.66, sz * 1.02, { rz: Math.PI / 2, seg: 6 });
  }
  for (const px of [-8.8, -7.2, -5.6]) {
    for (const sz of [-0.68, 0.68]) B.cyl(WOOD, 0.045, 0.045, 1.15, px, 2.1, sz, { seg: 6 });
  }
  B.box('#4a4f54', 3.8, 0.14, 1.66, -7.2, 2.72, 0, { hull: 0.025 });
  B.box('#efe0bc', 3.84, 0.06, 1.7, -7.2, 2.64, 0, { noEdge: true });
  g.add(B.build());

  // rotating spoked wheels (driving wheels carry crank pins)
  const wheels = [];
  const makeWheel = (rad, x, z, pin = false) => {
    const wg = new THREE.Group();
    const wb = new Batch();
    wb.cyl(YELLOW, rad, rad, 0.09, 0, 0, 0, { rx: Math.PI / 2, hull: 0.018, seg: 20 });
    wb.cyl(BLACK, rad * 0.84, rad * 0.84, 0.105, 0, 0, 0, { rx: Math.PI / 2, seg: 18 });
    wb.cyl(BRASS, rad * 0.22, rad * 0.22, 0.14, 0, 0, 0, { rx: Math.PI / 2, seg: 10 });
    const ns = rad > 0.5 ? 6 : 4;
    for (let k = 0; k < ns; k++) wb.box(YELLOW, rad * 1.65, 0.05, 0.115, 0, 0, 0, { rz: (k * Math.PI) / ns });
    if (pin) wb.cyl(BRASS, 0.05, 0.05, 0.2, rad * 0.48, 0, Math.sign(z) * 0.08, { rx: Math.PI / 2, seg: 8, hull: 0.008 });
    wg.add(wb.build());
    wg.position.set(x, rad + 0.02, z);
    g.add(wg);
    wheels.push({ wg, rad });
  };
  for (const sz of [-0.74, 0.74]) {
    makeWheel(0.62, 0.85, sz, true);
    makeWheel(0.36, -0.95, sz);
    makeWheel(0.36, -2.95, sz);
    makeWheel(0.36, -4.15, sz);
    makeWheel(0.36, -6.0, sz);
    makeWheel(0.36, -8.4, sz);
  }
  // piston/connecting rods from the slanted cylinders to the crank pins
  const rods = [-1, 1].map((sg) => {
    const m = new THREE.Group();
    const rm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), toon('#8a9498'));
    const rh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 8), hullMat);
    m.add(rm, rh);
    m.position.z = sg * 0.86;
    g.add(m);
    return m;
  });

  // crew on the footplate & waving passengers in the coach
  const crew = [];
  crew.push(regIn(g, makeCharacter(sets.driver), -2.08, 0.72, -0.32, 0, 'drive'));
  crew.push(regIn(g, makeCharacter(sets.fireman), -1.95, 0.72, 0.36, 0, 'stoke'));
  sets.passengers.forEach((ps, i) => crew.push(regIn(g, makeCharacter(ps), -8.25 + i * 1.05, 0.62, 0.1, 0, 'wave' + i)));

  // layered billowing steam puffs
  const puffs = [];
  for (let i = 0; i < 9; i++) {
    const pg = new THREE.Group();
    const r0 = 0.26 + (i % 3) * 0.07;
    const m = new THREE.Mesh(new THREE.SphereGeometry(r0, 12, 9), toon(i % 2 ? '#faf4e6' : '#efe8da'));
    const h = new THREE.Mesh(new THREE.SphereGeometry(r0 + 0.03, 12, 9), hullMat);
    const m2 = new THREE.Mesh(new THREE.SphereGeometry(r0 * 0.7, 10, 8), toon('#ffffff'));
    m2.position.set(0.18, 0.12, 0.08);
    pg.add(m, h, m2);
    g.add(pg);
    puffs.push(pg);
  }

  const P0 = [-0.083, 0.707];
  return {
    g,
    update(t, dist) {
      let th = 0;
      for (const w of wheels) { w.wg.rotation.z = -dist / w.rad; if (w.rad > 0.5) th = w.wg.rotation.z; }
      const px = 0.85 + 0.62 * 0.48 * Math.cos(th), py = 0.64 + 0.62 * 0.48 * Math.sin(th);
      for (const m of rods) {
        const dx = px - P0[0], dy = py - P0[1];
        m.position.x = (px + P0[0]) / 2;
        m.position.y = (py + P0[1]) / 2;
        m.rotation.z = Math.atan2(-dx, dy);
        m.scale.y = Math.hypot(dx, dy);
      }
      puffs.forEach((p, i) => {
        const u = ((t * 1.35 + i / puffs.length) % 1);
        const arcY = 3.85 + Math.pow(u, 0.72) * 1.65 + Math.sin(u * 5 + i) * 0.14;
        const driftX = 1.48 - Math.pow(u, 1.25) * 3.8;
        p.position.set(driftX, arcY, Math.sin(i * 2.1 + u * 3) * 0.18);
        const sc = 0.55 + u * 1.25 * (1 - u * 0.4);
        p.scale.set(sc * 1.15, sc * 0.88, sc);
        p.visible = u < 0.94;
      });
      return crew;
    },
  };
}

function buildModernTrain() {
  const g = new THREE.Group();
  const B = new Batch();
  const BODY = '#2e587a', CREAM = '#f2e8cf', STRIPE = '#c85a3a', DARK = '#353d44', GLASS = '#f8d88a', YEL = '#f2c230';

  for (let c = 0; c < 3; c++) {
    const cx = -c * 7.6;
    B.box(BODY, 7.1, 2.05, 1.78, cx, 1.65, 0, { hull: 0.03 });
    B.box(CREAM, 7.14, 0.62, 1.80, cx, 1.82, 0);
    B.box(STRIPE, 7.16, 0.16, 1.82, cx, 1.15, 0);
    B.box(DARK, 6.8, 0.42, 1.56, cx, 0.48, 0, { hull: 0.02 });
    B.box('#566670', 6.9, 0.22, 1.62, cx, 2.75, 0, { hull: 0.02 });
    B.box('#788790', 1.7, 0.24, 1.05, cx + 1.4, 2.94, 0, { hull: 0.018 });
    for (let w = -1.8; w <= 1.81; w += 0.9) {
      for (const sz of [-0.915, 0.915]) {
        const ry = sz < 0 ? Math.PI : 0;
        B.plane(flat(INK), 0.74, 0.6, cx + w, 1.86, sz, { ry });
        B.plane(flat(GLASS), 0.64, 0.5, cx + w, 1.86, sz + (sz > 0 ? 0.008 : -0.008), { ry });
        B.plane(flat('#fff2c8'), 0.08, 0.5, cx + w - 0.18, 1.86, sz + (sz > 0 ? 0.01 : -0.01), { ry });
      }
    }
    // recessed sliding doors with contrasting frames
    for (const dx of [-2.85, 2.85]) {
      for (const sz of [-0.9, 0.9]) {
        const ry = sz < 0 ? Math.PI : 0, e = sz > 0 ? 1 : -1;
        B.plane(flat('#d9dde0'), 0.92, 1.78, cx + dx, 1.46, sz + e * 0.006, { ry });
        B.plane(flat('#1f3448'), 0.8, 1.66, cx + dx, 1.44, sz + e * 0.009, { ry });
        B.plane(flat(GLASS), 0.26, 0.5, cx + dx - 0.19, 1.86, sz + e * 0.012, { ry });
        B.plane(flat(GLASS), 0.26, 0.5, cx + dx + 0.19, 1.86, sz + e * 0.012, { ry });
        B.plane(flat(YEL), 0.8, 0.05, cx + dx, 0.66, sz + e * 0.012, { ry });
      }
    }
    // bogies: frame, wheels, brake discs & red coil springs
    for (const wx of [-2.2, 2.2]) {
      B.box('#2a3036', 2.1, 0.26, 1.62, cx + wx, 0.42, 0, { hull: 0.015 });
      for (const ax of [-0.65, 0.65]) {
        for (const sz of [-0.8, 0.8]) {
          B.cyl(DARK, 0.32, 0.32, 0.1, cx + wx + ax, 0.34, sz, { rx: Math.PI / 2, seg: 14, hull: 0.012 });
          B.cyl('#9aa3a8', 0.2, 0.2, 0.11, cx + wx + ax, 0.34, sz, { rx: Math.PI / 2, seg: 12, noEdge: true });
          B.cyl('#c0392b', 0.07, 0.07, 0.2, cx + wx + ax, 0.66, sz * 0.95, { seg: 8, hull: 0.008 });
        }
      }
    }
    if (c < 2) B.box(DARK, 0.55, 1.85, 1.52, cx - 3.8, 1.62, 0);
  }
  // sculpted aerodynamic cab nose (+x)
  B.box(BODY, 0.95, 1.1, 1.74, 4.025, 1.0, 0, { hull: 0.025 });
  B.box(BODY, 0.45, 0.7, 1.74, 3.78, 1.9, 0, { hull: 0.02 });
  B.box(BODY, 1.476, 0.12, 1.74, 4.025, 2.115, 0, { rz: -0.87, hull: 0.025 });
  B.box(flat('#1e2b36'), 0.95, 0.03, 1.48, 3.97, 2.25, 0, { rz: -0.87, noEdge: true });
  B.box(flat('#6f8fa3'), 0.12, 0.035, 1.3, 3.84, 2.4, 0, { rz: -0.87, noEdge: true });
  B.sph(flat('#141c24'), 0.13, 3.82, 2.14, -0.32, { ws: 8, hs: 6, noEdge: true });
  // yellow front warning panel, LED headlights, red markers, coupler
  B.box(YEL, 0.03, 1.0, 1.62, 4.515, 1.02, 0, { noEdge: true });
  for (const sz of [-0.55, 0.55]) {
    B.box(flat('#fffbe0'), 0.04, 0.12, 0.22, 4.535, 0.78, sz, { noEdge: true });
    B.box(flat('#ff4a3a'), 0.04, 0.08, 0.1, 4.535, 0.78, sz * 0.6, { noEdge: true });
  }
  B.box(flat('#fffbe0'), 0.04, 0.1, 0.16, 4.535, 1.42, 0, { noEdge: true });
  B.box(DARK, 0.3, 0.18, 0.4, 4.6, 0.5, 0, { hull: 0.01 });
  // diamond pantograph on middle carriage riding the contact wire (y = 4.38)
  const px = -7.6;
  B.box(DARK, 1.0, 0.08, 0.7, px, 2.92, 0, { hull: 0.01 });
  for (const sz of [-0.25, 0.25]) B.cyl('#c9b48a', 0.05, 0.05, 0.14, px, 3.02, sz, { seg: 8 });
  const pts = [[px, 3.06], [px - 0.5, 3.7], [px, 4.3], [px + 0.5, 3.7]];
  for (let i = 0; i < 4; i++) {
    const a = pts[i], b = pts[(i + 1) % 4];
    for (const sz of [-0.3, 0.3]) rod(B, DARK, 0.025, [a[0], a[1], sz], [b[0], b[1], sz], { hull: 0.008, seg: 6 });
  }
  B.box('#2a3036', 0.12, 0.06, 1.35, px, 4.33, 0, { hull: 0.012 });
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

// Ground, two tiers of moorland ridges, mist banks, a distant mill chimney, trees & snags
function bogBase(g, B, cx, seed, opts = {}) {
  const { width = 56, depth = 52, green = false, mill = false } = opts;
  const surfMat = toonMap(green ? meadowTex('#6f9a4a', seed, [12, 12]) : peatSurfaceTex(seed, [10, 10]));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), surfMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(cx, 0, 0);
  ground.receiveShadow = true;
  g.add(ground);

  const H = new Batch();
  const far = green ? '#b4c6a4' : '#aab7a4', near = green ? '#93ad74' : '#8a9a74';
  for (const [dx, dz, r] of [[-34, -78, 40], [0, -84, 46], [36, -76, 42]]) H.sph(far, r, cx + dx, -r * 0.8, dz, { ws: 16, hs: 9 });
  for (const [dx, dz, r] of [[-24, -46, 28], [4, -52, 34], [28, -44, 26]]) H.sph(near, r, cx + dx, -r * 0.72, dz, { ws: 16, hs: 9 });
  if (mill) {
    // tiny Manchester cotton-mill silhouette on the far ridge, with a smoke wisp
    const mx = cx + 6, my = 9.0, mz = -52;
    H.box('#8b6a5a', 4.2, 2.2, 2.0, mx, my + 1.1, mz, { noEdge: true });
    H.box('#7f5e50', 2.6, 1.5, 1.8, mx + 3.2, my + 0.75, mz + 0.4, { noEdge: true });
    H.cyl('#8b6a5a', 0.38, 0.6, 8.5, mx - 1.2, my + 4.25, mz, { seg: 10, noEdge: true });
    for (let i = 0; i < 5; i++) H.sph('#d8d6d0', 0.7 + i * 0.35, mx - 1.2 - i * 1.3, my + 9.0 + i * 0.6, mz, { sy: 0.7, ws: 8, hs: 6, noEdge: true });
  }
  g.add(H.build({ cast: false }));

  // low mist banks in front of the ridges
  const mistMat = new THREE.MeshBasicMaterial({ map: fadeTex('mist', '246,246,240', 0.75, false), transparent: true, depthWrite: false });
  for (const [dz, y, hh] of [[-27, 1.2, 3.2], [-40, 3.0, 4.5]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(width + 40, hh), mistMat);
    m.rotation.z = Math.PI; // gradient densest at the ground
    m.position.set(cx, y, dz);
    g.add(m);
  }

  // background canopy trees & bare bog-birch snags
  const r = rng(seed + 100);
  const greens = green
    ? { dark: '#25552f', mid: '#3f8a45', light: '#9acc4c' }
    : { dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a' };
  for (let i = 0; i < 4; i++) {
    const tx = cx - 17 + i * 11 + (r() - 0.5) * 3, tz = -12 - r() * 8;
    canopyTree(g, B, tx, 0, tz, { h: 3.6 + r() * 1.4, seed: seed * 3 + i, leanX: (r() - 0.5) * 0.7, canopyScale: 3.2 + r() * 0.6, ...greens, bark: '#8f6e52' });
  }
  if (!green) for (let i = 0; i < 3; i++) deadSnag(B, cx - 14 + i * 12 + r() * 3, -8 - r() * 6, 2.6 + r() * 1.2, seed + 40 + i);
}

// ---- main world builder -----------------------------------------------------
export function buildWorld() {
  const g = new THREE.Group();
  const B = new Batch();
  const chars = []; // { c, baseYaw, fn }
  const regChar = (c, x, y, z, baseYaw = 0, fn = null) => {
    c.g.position.set(x, y, z);
    g.add(c.g);
    chars.push({ c, baseYaw, fn });
    return c;
  };
  const regIn = (parent, c, x, y, z, baseYaw, role) => {
    c.g.position.set(x, y, z);
    parent.add(c.g);
    const entry = { c, baseYaw, fn: null, role };
    chars.push(entry);
    return entry;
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

  const cutPeatMat = toonMap(peatCutawayTex(61));
  const cutTopMat = toonMap(peatSurfaceTex(62, [4, 2]));

  // ===========================================================================
  // LOCATION 1 (x = 0..16): Bog edge (Shot 1) + Surveyor's field station (Shot 2)
  // ===========================================================================
  bogBase(g, B, 6, 11, { mill: true });
  railTrack(B, -10, 12, 0.02, -1.0, { ballast: true, ballastW: 2.6, ballastH: 0.16 });

  // Shot 1 — duckboard walkway leading into the bog, ending where the navvy stepped off
  {
    const A = [-3.0, 3.6], Bp = [0.45, 1.35];
    const dx = Bp[0] - A[0], dz = Bp[1] - A[1], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz);
    const nx = -dz / L, nz = dx / L;
    for (const off of [-0.32, 0.32]) beam(B, woodDark(), 0.08, 0.08, [A[0] + nx * off, 0.04, A[1] + nz * off], [Bp[0] + nx * off, 0.04, Bp[1] + nz * off], { hull: 0.01 });
    const r = rng(5);
    for (let s = 0.03; s < 1; s += 0.075) {
      B.box(woodPlank(), 0.9, 0.05, 0.2, A[0] + dx * s, 0.1 + (r() - 0.5) * 0.02, A[1] + dz * s, { ry: ry + (r() - 0.5) * 0.12, rz: (r() - 0.5) * 0.06, hull: 0.008 });
    }
  }
  peatPool(B, 1.1, 1.0, 1.25, 1.0, 1);
  peatPool(B, -3.4, 1.4, 0.9, 0.6, 2);
  peatPool(B, 3.6, 2.3, 1.1, 0.7, 3);
  peatPool(B, -1.2, -2.7, 1.3, 0.6, 4);
  signPost(B, 0.25, 0, -0.6, ['CHAT MOSS'], '1826', -0.12, 0.88);
  wheelbarrow(B, 2.75, -0.15, 0.5, 0.32, 0.08);
  shovel(B, 1.95, 0.1, -0.28, 0.3, -0.06);
  ropeCoil(B, -1.25, 1.95, 1);
  rangePole(B, -2.9, -0.4, 2.0, 0.08);
  rangePole(B, 3.7, 0.25, 2.0, -0.12);
  lanternPost(B, -1.95, 0.9, 1.45, 1);
  boulder(B, 2.5, 3.0, 0.7, 7);
  boulder(B, -3.8, 0.4, 0.9, 8);
  gorse(B, 4.6, 0.9, 1.0, 9);
  gorse(B, -4.6, 2.6, 0.9, 10);
  reeds(B, -3.2, 0, 4.3, 7, 101);
  reeds(B, 1.9, 0, 3.8, 6, 102);
  reeds(B, -0.5, 0, -3.2, 7, 103);
  reeds(B, 2.3, 0, 1.8, 4, 107, 0.8);
  heatherClump(B, -3.4, 0, 0.4, 1.2, 104);
  heatherClump(B, 2.7, 0, 1.6, 1.1, 105);
  heatherClump(B, -2.6, 0, 2.2, 0.7, 106);
  fence(B, -9, -4.5, -3.4, 12);
  canopyTree(g, B, -5.4, 0, -2.4, { h: 4.8, leanX: 0.9, seed: 21, canopyScale: 3.0, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });
  deadSnag(B, 4.6, -2.8, 3.0, 22);
  foregroundCanopy(g, -3.1, 3.35, 3.3, { scale: 2.8, seed: 31, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a' });

  const s1Ring = makeRing(g, 1.1, 0.04, 1.0, 0.18, 0.28);
  const s1Ring2 = makeRing(g, 1.1, 0.04, 1.0, 0.18, 0.24);
  const s1Splash = makeBurst(g, 10, '#3a2c20', 0.035, 61, { spread: 0.8, up: 0.9 });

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
    s1Ring.material.opacity = 0.7 * clamp01(sink * (1.2 - sink * 0.6));
    const u2 = clamp01((t - W.tooSoft - 0.5) / 1.2);
    s1Ring2.scale.setScalar(0.5 + u2 * 3.2);
    s1Ring2.material.opacity = 0.6 * u2 * (1 - u2) * 4 * (u2 > 0 ? 1 : 0);
    s1Splash.set(W.tooSoft + 0.05, t, 1.1, 0.04, 1.05);
  });

  // Shot 2 (x = 14): Victorian surveyor's field station
  const T2X = 14.0, T2Z = 0.5;
  B.box(toonMap(woodTex('#8c6844', 14, 5)), 4.4, 0.1, 3.2, T2X, 0.05, T2Z, { hull: 0.02 });
  const tbW = 2.35, tbD = 1.52, tbH = 0.94;
  B.box(toonMap(woodTex('#a87b4c', 15, 4)), tbW, 0.09, tbD, T2X, tbH, T2Z, { hull: 0.022 });
  B.box(woodDark(), tbW - 0.1, 0.12, tbD - 0.1, T2X, tbH - 0.1, T2Z, { noEdge: true });
  for (const [lx, lz] of [[-1.02, -0.62], [1.02, -0.62], [-1.02, 0.62], [1.02, 0.62]]) {
    B.box(woodDark(), 0.1, tbH, 0.1, T2X + lx, tbH / 2, T2Z + lz, { hull: 0.015 });
  }
  beam(B, woodDark(), 0.05, 0.05, [T2X - 1.02, 0.25, T2Z - 0.62], [T2X + 1.02, 0.25, T2Z - 0.62]);
  const mapBoard = new THREE.Group();
  mapBoard.position.set(T2X, tbH + 0.14, T2Z + 0.05);
  mapBoard.rotation.x = -1.04;
  const mbB = new Batch();
  mbB.box(flat(INK), 2.12, 1.36, 0.05, 0, 0, -0.025, { noEdge: true });
  mbB.plane(toonMap(routeMapTex()), 2.02, 1.26, 0, 0, 0.008);
  for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) mbB.cyl('#d4a644', 0.025, 0.025, 0.03, sx * 0.98, sy * 0.6, 0.02, { rx: Math.PI / 2, seg: 8, noEdge: true });
  mapBoard.add(mbB.build());
  const ruler = boxMesh('#cfa259', 1.15, 0.075, 0.03, 0.01);
  ruler.position.set(-0.35, -0.42, 0.035);
  mapBoard.add(ruler);
  g.add(mapBoard);

  // field kit: theodolite, supply crate with compass & rolled blueprints, stake bundle, lantern pole
  theodolite(B, T2X + 1.55, T2Z - 0.95);
  crate(B, T2X + 1.45, 0.1, T2Z + 1.3, 0.55, 0.22);
  B.cyl('#d4a644', 0.1, 0.1, 0.03, T2X + 1.38, 0.68, T2Z + 1.22, { hull: 0.01, seg: 14 });
  B.cyl(flat('#f4ecd8'), 0.08, 0.08, 0.035, T2X + 1.38, 0.68, T2Z + 1.22, { seg: 14, noEdge: true });
  for (const [dz, c] of [[0.0, '#dfe8ef'], [0.12, '#efe2c0']]) B.cyl(c, 0.045, 0.045, 0.62, T2X + 1.5, 0.71 + dz * 0.4, T2Z + 1.42 - dz, { rz: Math.PI / 2, ry: 0.4, seg: 10, hull: 0.008 });
  for (let i = 0; i < 4; i++) rangePole(B, T2X + 1.95 + i * 0.06, T2Z + 1.0 + i * 0.05, 1.5, 0.22 + i * 0.03);
  lanternPost(B, T2X - 2.05, T2Z - 1.15, 2.2, 1);
  crate(B, T2X - 1.85, 0.1, T2Z + 1.2, 0.48, -0.3, '#b98c58');
  ropeCoil(B, T2X - 1.2, T2Z + 1.35, 0.8);
  stoneWall(B, T2X - 5.5, T2X + 5.5, T2Z - 3.0, 0.7, 13);
  reeds(B, T2X - 2.6, 0, T2Z + 2.4, 6, 108);
  reeds(B, T2X + 2.6, 0, T2Z + 2.3, 5, 109);
  heatherClump(B, T2X - 2.8, 0, T2Z - 1.6, 1.2, 110);
  gorse(B, T2X + 2.8, T2Z - 1.7, 1.0, 111);
  canopyTree(g, B, T2X - 3.4, 0, T2Z - 4.4, { h: 4.6, leanX: 0.6, seed: 23, canopyScale: 3.0, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });
  deadSnag(B, T2X + 3.6, T2Z - 4.6, 3.2, 24);
  foregroundCanopy(g, T2X + 1.7, 3.75, T2Z + 2.1, { scale: 2.6, seed: 33, ry: -0.2, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a' });

  // Stephenson stands beside the table (never hidden by the map) and points along the route
  const steph2 = regChar(makeCharacter(stephensonSet), T2X - 1.3, 0.1, T2Z - 0.95, 0.25, (t) => {
    const u = smooth((t - W.liverpool) / 2.2);
    steph2.pose({
      hip: 0.015 * Math.sin(t * 2.4),
      lean: -0.04 - 0.04 * u,
      head: -0.06 + 0.05 * Math.sin(t * 1.8),
      armR: { x: 0.36 + 0.16 * u, y: 0.92 + 0.06 * u, bend: 1 },
      armL: { hang: -0.18, bendHang: 0.2 },
      mouth: 'smile',
      blink: Math.abs((t % 3.6) - 1.8) < 0.08,
    });
  });

  // ===========================================================================
  // LOCATION 2 (x = 80): Deep peat catwalk & sinking surveyor (Shot 3)
  // ===========================================================================
  bogBase(g, B, 80, 22);
  peatPool(B, 80.4, 0.6, 3.6, 2.6, 21);
  peatPool(B, 76.3, 2.3, 1.0, 0.6, 22);
  peatPool(B, 84.2, -1.6, 1.2, 0.7, 23);
  // lashed three-plank catwalk on uneven half-sunk pilings
  {
    const r = rng(25);
    for (let sx = 73.4; sx < 87.4; sx += 2.3) {
      const seg = 2.25;
      for (const [pz, k] of [[0.02, 0], [0.24, 1], [0.46, 2]]) {
        B.box(woodPlank(), seg, 0.07, 0.19, sx + seg / 2 + (r() - 0.5) * 0.08, 0.1 + (r() - 0.5) * 0.025, pz, { rz: (r() - 0.5) * 0.03, ry: (r() - 0.5) * 0.02, hull: 0.008 });
      }
      for (const pz of [-0.12, 0.6]) {
        const ph = 0.22 + r() * 0.2;
        B.cyl(woodDark(), 0.06, 0.07, ph, sx + 0.05, ph / 2 - 0.02, pz, { rz: (r() - 0.5) * 0.15, hull: 0.01, seg: 8 });
      }
      for (const dx of [0.3, seg - 0.3]) B.box('#c9a66a', 0.05, 0.1, 0.72, sx + dx, 0.1, 0.24, { noEdge: true });
      // muddy boot prints
      for (let k = 0; k < 2; k++) B.cyl(flat('#5a4632'), 0.05, 0.05, 0.005, sx + 0.6 + k * 0.7, 0.14, 0.2 + (k % 2) * 0.1, { seg: 7, noEdge: true });
    }
  }
  // red/white depth gauge pole with foot ticks
  const gx3 = 77.85, gz3 = -0.35;
  for (let i = 0; i < 7; i++) {
    B.cyl(i % 2 ? '#efe2c0' : '#b23e30', 0.06, 0.06, 0.36, gx3, 0.18 + i * 0.36, gz3, { hull: 0.012, seg: 10 });
    B.box(flat(INK), 0.14, 0.018, 0.02, gx3 + 0.06, 0.36 + i * 0.36, gz3 + 0.05, { noEdge: true });
  }
  B.cyl('#d4a644', 0.08, 0.06, 0.08, gx3, 2.62, gz3, { hull: 0.01, seg: 10 });
  signPost(B, 81.05, 0, -1.7, ['30 FT DEEP'], 'SPONGY PEAT', -0.06, 0.86);
  reeds(B, 77.0, 0, 3.2, 8, 201);
  reeds(B, 82.8, 0, 2.8, 7, 202);
  reeds(B, 76.6, 0, 4.6, 6, 205, 1.3);
  reeds(B, 83.6, 0, 3.9, 6, 206, 1.2);
  heatherClump(B, 76.5, 0, -1.6, 1.3, 203);
  heatherClump(B, 83.2, 0, -1.0, 1.2, 204);
  gorse(B, 75.2, -0.6, 1.0, 207);
  boulder(B, 84.6, 1.2, 0.8, 208);
  canopyTree(g, B, 75.0, 0, -3.8, { h: 4.4, leanX: 0.7, seed: 25, canopyScale: 2.9, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });
  deadSnag(B, 85.4, -3.2, 3.2, 26);
  foregroundCanopy(g, 77.0, 3.75, 3.5, { scale: 2.8, seed: 35, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a' });

  const s3Ring = makeRing(g, 80.55, 0.04, 0.78, 0.22, 0.34);
  const s3Bubbles = [[80.1, 1.25], [81.0, 1.05], [80.7, 1.55]].map(([bx, bz]) => makeRing(g, bx, 0.042, bz, 0.06, 0.1, '#8a9486'));
  const s3Splash = makeBurst(g, 12, '#3a2c20', 0.04, 62, { spread: 1.0, up: 1.0 });
  // floating bowler hat & sinking level box after the slip
  const hat3 = new THREE.Group();
  {
    const hb = new Batch();
    hb.cyl('#3a3430', 0.17, 0.17, 0.02, 0, 0, 0, { hull: 0.012, seg: 16 });
    hb.sph('#3a3430', 0.11, 0, 0.02, 0, { sy: 0.8, hull: 0.012, ws: 10, hs: 6 });
    hb.cyl('#8a5a34', 0.112, 0.112, 0.03, 0, 0.035, 0, { seg: 14 });
    hat3.add(hb.build());
    g.add(hat3);
  }
  const level3 = boxMesh(toonMap(woodTex('#b68a55', 26, 2)), 0.42, 0.16, 0.2, 0.012);
  g.add(level3);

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
    s3Ring.material.opacity = 0.7 * clamp01(slip * (1.15 - slip * 0.4));
    s3Bubbles.forEach((b, i) => {
      const u = ((t - W.slipped - 0.3 - i * 0.37) / 1.1);
      const f = u - Math.floor(u);
      b.visible = u > 0;
      b.scale.setScalar(0.5 + f * 2.4);
      b.material.opacity = 0.8 * (1 - f);
    });
    s3Splash.set(W.slipped + 0.2, t, 80.6, 0.04, 0.85);
    const fl = smooth((t - W.slipped - 0.25) / 0.6);
    hat3.visible = fl > 0.01;
    hat3.position.set(80.6 + 0.55 * fl, 0.03 + 0.02 * Math.sin(t * 3.3), 0.95 + 0.3 * fl);
    hat3.rotation.set(0.15 * Math.sin(t * 2.7), t * 0.4, 0.12 * Math.cos(t * 3.1));
    level3.visible = fl > 0.01;
    level3.position.set(79.75 - 0.2 * fl, 0.05 - 0.05 * fl + 0.015 * Math.sin(t * 2.9), 1.15 + 0.15 * fl);
    level3.rotation.set(0.1, 0.5, 0.35 * fl);
  });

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
  // LOCATION 3 (x = 160): Parliament committee chamber 1825 (Shots 4-5a)
  // ===========================================================================
  const PX = 160;
  const wallWood = toonMap(woodTex('#6b4832', 31, 6));
  const panelWood = toonMap(woodTex('#80583a', 34, 2));
  const floorWood = toonMap(woodTex('#8c6340', 32, 8, [3, 3]));
  B.box(floorWood, 13, 0.12, 9.5, PX, -0.06, 0.5, { noEdge: true });
  // patterned carpet runner under the table
  B.box('#7a2f2a', 5.2, 0.012, 3.0, PX - 0.6, 0.006, 1.1, { noEdge: true });
  B.box('#c9a456', 5.0, 0.014, 2.8, PX - 0.6, 0.007, 1.1, { noEdge: true });
  B.box('#8c3a30', 4.8, 0.016, 2.6, PX - 0.6, 0.008, 1.1, { noEdge: true });
  B.box('#d9c8a2', 13, 5.0, 0.22, PX, 2.5, -2.55, { noEdge: true });
  B.box(wallWood, 13, 1.9, 0.28, PX, 0.95, -2.48, { hull: 0.02 });
  B.box('#8b623f', 13, 0.12, 0.34, PX, 1.92, -2.45);
  B.box('#5a3b26', 13, 0.16, 0.32, PX, 0.08, -2.4); // skirting
  // coffered raised panels on the walnut wainscot
  for (let x = PX - 6.0; x <= PX + 6.01; x += 1.0) {
    B.box(panelWood, 0.78, 1.3, 0.05, x, 0.98, -2.32, { hull: 0.006 });
    B.box(wallWood, 0.62, 1.12, 0.03, x, 0.98, -2.29, { noEdge: true });
  }
  // plaster pilasters with capitals, walnut pilasters below
  for (const dx of [-4.75, -2.05, 2.05, 4.75]) {
    B.box('#e2d2ad', 0.38, 2.9, 0.16, PX + dx, 3.45, -2.36, { hull: 0.01 });
    B.box('#cdbb92', 0.26, 2.7, 0.02, PX + dx, 3.45, -2.27, { noEdge: true });
    B.box('#e8dcc0', 0.54, 0.18, 0.26, PX + dx, 4.86, -2.33, { hull: 0.01 });
    B.box('#e8dcc0', 0.48, 0.14, 0.22, PX + dx, 2.06, -2.33);
    B.box(wallWood, 0.38, 1.9, 0.12, PX + dx, 0.95, -2.27, { hull: 0.01 });
    // brass wall sconce with a glowing globe
    B.box('#c9973c', 0.06, 0.06, 0.26, PX + dx, 2.62, -2.15, { noEdge: true });
    B.cyl('#c9973c', 0.06, 0.04, 0.08, PX + dx, 2.66, -2.04, { seg: 10 });
    B.sph(flat('#fff1c4'), 0.09, PX + dx, 2.78, -2.04, { ws: 10, hs: 8, noEdge: true });
  }
  // carved cornice & flat painted ceiling with beams
  B.box('#8b623f', 13, 0.22, 0.4, PX, 4.98, -2.32, { hull: 0.01 });
  B.box('#efe4c8', 13, 0.1, 0.52, PX, 5.12, -2.28);
  B.box(flat('#e9dcbc'), 13, 0.15, 9.5, PX, 5.25, 0.5, { noEdge: true });
  for (let dz = -1.5; dz <= 4.6; dz += 2.0) B.box(flat('#b89a6c'), 13, 0.14, 0.24, PX, 5.12, dz, { noEdge: true });
  for (const sg of [-1, 1]) B.box(wallWood, 0.24, 5.25, 9.5, PX + sg * 6.4, 2.62, 0.5, { noEdge: true });
  // tall Gothic-arched mullioned windows
  const arch = new THREE.CircleGeometry(0.72, 18, 0, Math.PI);
  for (const wx of [-3.4, 3.4]) {
    B.box(flat('#fff2cc'), 1.44, 1.9, 0.05, PX + wx, 2.95, -2.4, { noEdge: true });
    B.add(arch.clone(), flat('#fff2cc'), TM(PX + wx, 3.9, -2.395));
    B.add(new THREE.RingGeometry(0.66, 0.8, 18, 1, 0, Math.PI), '#5c3e2a', TM(PX + wx, 3.9, -2.37));
    for (const sx of [-0.76, 0.76]) B.box('#5c3e2a', 0.1, 1.95, 0.12, PX + wx + sx, 2.95, -2.37);
    B.box('#5c3e2a', 1.7, 0.12, 0.16, PX + wx, 1.98, -2.36);
    for (const sx of [-0.24, 0.24]) B.box('#5c3e2a', 0.06, 2.6, 0.1, PX + wx + sx, 3.25, -2.36, { noEdge: true });
    B.box('#5c3e2a', 1.44, 0.06, 0.1, PX + wx, 3.35, -2.36, { noEdge: true });
    // heavy velvet curtains tied back
    for (const sx of [-1, 1]) B.box('#7a2a2c', 0.24, 2.9, 0.12, PX + wx + sx * 0.95, 3.0, -2.28, { rz: sx * 0.04, hull: 0.012 });
  }
  // framed oil portraits & a framed county map
  for (const [dx, seed] of [[-5.62, 1], [5.62, 2]]) {
    B.box('#b48a3a', 0.86, 1.06, 0.06, PX + dx, 3.2, -2.34, { hull: 0.012 });
    B.plane(toonMap(portraitTex(seed)), 0.7, 0.88, PX + dx, 3.2, -2.305);
  }
  B.box('#b48a3a', 1.12, 0.74, 0.05, PX - 6.25, 3.0, -0.6, { ry: Math.PI / 2, hull: 0.01 });
  B.plane(toonMap(routeMapTex()), 1.0, 0.62, PX - 6.22, 3.0, -0.6, { ry: Math.PI / 2 });
  // wall plaque PARLIAMENT — 1825
  B.box('#b48a3a', 2.66, 1.0, 0.05, PX, 2.95, -2.41, { hull: 0.01 });
  B.box(flat(INK), 2.52, 0.88, 0.06, PX, 2.95, -2.38, { noEdge: true });
  B.plane(toonMap(signTex(['PARLIAMENT — 1825'], { w: 1024, h: 340, bg: '#2f4e4d', fg: '#f4e5be', seed: 33 })), 2.4, 0.76, PX, 2.95, -2.34);

  // warm god-ray shafts from the windows
  const rayMat = new THREE.MeshBasicMaterial({ map: fadeTex('ray', '255,236,190', 0.55), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  for (const wx of [-3.4, 3.4]) {
    const dir = V3(0.32, -0.55, 0.77).normalize();
    const start = V3(PX + wx, 3.1, -2.3);
    for (const spin of [0, Math.PI / 2]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 6.2), rayMat);
      const q = new THREE.Quaternion().setFromUnitVectors(_up, dir.clone().negate());
      m.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(_up, spin));
      m.position.copy(start).addScaledVector(dir, 3.1);
      g.add(m);
    }
  }

  // ornate brass chandelier
  {
    const cxp = PX - 0.3, cyp = 3.75, czp = -0.2;
    B.cyl('#8a6a2c', 0.015, 0.015, 5.2 - cyp - 0.15, cxp, (5.2 + cyp + 0.15) / 2, czp, { seg: 6, noEdge: true });
    B.cyl('#c9973c', 0.1, 0.16, 0.3, cxp, cyp, czp, { hull: 0.012, seg: 12 });
    B.sph('#c9973c', 0.09, cxp, cyp - 0.22, czp, { hull: 0.01, ws: 10, hs: 8 });
    B.add(new THREE.TorusGeometry(0.5, 0.025, 6, 28), '#c9973c', TM(cxp, cyp - 0.05, czp, { rx: Math.PI / 2 }));
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU, ax = cxp + Math.cos(a) * 0.5, az = czp + Math.sin(a) * 0.5;
      rod(B, '#c9973c', 0.018, [cxp, cyp - 0.05, czp], [ax, cyp - 0.05, az], { seg: 6, noEdge: true });
      B.cyl('#c9973c', 0.04, 0.05, 0.06, ax, cyp, az, { seg: 8 });
      B.sph(flat('#fff3c4'), 0.075, ax, cyp + 0.1, az, { ws: 10, hs: 8, noEdge: true });
    }
  }

  // green baize table with ledgers, quill & inkstand, sealed parchment rolls, brass gavel
  B.box('#6b4830', 3.4, 0.12, 1.3, PX - 0.6, 0.78, 1.35, { hull: 0.02 });
  B.box('#2e5c45', 3.25, 0.03, 1.18, PX - 0.6, 0.85, 1.35);
  B.box('#c9a456', 3.4, 0.03, 0.02, PX - 0.6, 0.79, 2.0, { noEdge: true });
  for (const [lx, lz] of [[-1.5, -0.5], [1.5, -0.5], [-1.5, 0.5], [1.5, 0.5]]) {
    B.cyl('#5a3b26', 0.05, 0.07, 0.78, PX - 0.6 + lx, 0.39, 1.35 + lz, { seg: 10, hull: 0.01 });
    B.sph('#5a3b26', 0.08, PX - 0.6 + lx, 0.5, 1.35 + lz, { ws: 8, hs: 6 });
  }
  for (const [lx, lz, ry, c, n] of [[-1.85, 1.2, -0.12, '#7a2e26', 3], [-0.25, 1.55, 0.2, '#3f4f3a', 2]]) {
    for (let i = 0; i < n; i++) {
      B.box(c, 0.38, 0.07, 0.28, PX + lx + i * 0.01, 0.9 + i * 0.075, 1.0 + lz - 1.0, { ry: ry + i * 0.06, hull: 0.008 });
      B.box('#e8dcc0', 0.36, 0.05, 0.26, PX + lx + i * 0.01 + 0.012, 0.9 + i * 0.075, 1.0 + lz - 1.0, { ry: ry + i * 0.06, noEdge: true });
      B.box('#c9a456', 0.04, 0.075, 0.285, PX + lx + i * 0.01 - 0.14, 0.9 + i * 0.075, 1.0 + lz - 1.0, { ry: ry + i * 0.06, noEdge: true });
    }
  }
  B.box('#f2e6c8', 0.42, 0.02, 0.32, PX - 1.25, 0.875, 1.6, { ry: 0.15, hull: 0.006 });
  B.box('#c9973c', 0.26, 0.03, 0.16, PX - 0.8, 0.88, 1.25, { hull: 0.006 });
  B.cyl('#d4a644', 0.05, 0.06, 0.09, PX - 0.86, 0.93, 1.25, { hull: 0.008, seg: 10 });
  B.cyl(flat('#1a1416'), 0.035, 0.035, 0.01, PX - 0.86, 0.98, 1.25, { seg: 10, noEdge: true });
  B.cyl('#f4efe4', 0.004, 0.03, 0.36, PX - 0.8, 1.08, 1.22, { rz: 0.45, rx: -0.2, seg: 5 });
  for (const [dx, dz] of [[0.35, 1.05], [0.5, 1.2]]) {
    B.cyl('#efe2c0', 0.04, 0.04, 0.42, PX + dx, 0.9, dz, { rz: Math.PI / 2, ry: 0.3, seg: 10, hull: 0.008 });
    B.cyl('#b23a2c', 0.03, 0.03, 0.02, PX + dx, 0.9, dz + 0.042, { rx: Math.PI / 2, seg: 8, noEdge: true });
  }
  B.cyl('#7a4a2a', 0.018, 0.018, 0.3, PX + 0.65, 0.89, 1.65, { rz: Math.PI / 2, ry: -0.6, seg: 6 });
  B.cyl('#c9973c', 0.045, 0.045, 0.13, PX + 0.53, 0.9, 1.57, { rx: Math.PI / 2, ry: -0.6, seg: 10, hull: 0.008 });
  // carved committee chairs behind the MPs
  for (const [cx, cz, ry] of [[PX - 2.2, -1.65, 0.3], [PX - 3.25, -1.9, 0.45], [PX + 3.3, -1.7, -0.3]]) {
    const M = TM(cx, 0, cz, { ry });
    B.box('#6b4830', 0.52, 0.07, 0.5, 0, 0.48, 0, { M, hull: 0.01 });
    B.box('#7a2f2a', 0.46, 0.05, 0.44, 0, 0.53, 0.01, { M, noEdge: true });
    for (const [lx, lz] of [[-0.22, -0.21], [0.22, -0.21], [-0.22, 0.21], [0.22, 0.21]]) B.box('#5a3b26', 0.05, 0.48, 0.05, lx, 0.24, lz, { M });
    B.box('#6b4830', 0.52, 0.72, 0.06, 0, 0.9, -0.23, { M, hull: 0.01 });
    B.box('#7a2f2a', 0.38, 0.5, 0.02, 0, 0.9, -0.195, { M, noEdge: true });
    for (const sx of [-0.25, 0.25]) B.sph('#c9973c', 0.04, sx, 1.3, -0.23, { M, ws: 8, hs: 6 });
  }

  // turned-wood easel & £270,000 chalkboard right of Giles
  const ex = PX + 1.68, ez = -1.05;
  for (const [dx, rz] of [[-0.52, -0.14], [0.52, 0.14]]) {
    B.box('#7a5434', 0.09, 2.35, 0.09, ex + dx, 1.16, ez - 0.2, { rz, rx: -0.1, hull: 0.014 });
  }
  B.box('#7a5434', 0.09, 2.25, 0.09, ex, 1.12, ez - 0.8, { rx: 0.25, hull: 0.014 });
  B.sph('#c9973c', 0.05, ex - 0.36, 2.34, ez - 0.32, { ws: 8, hs: 6 });
  B.sph('#c9973c', 0.05, ex + 0.36, 2.34, ez - 0.32, { ws: 8, hs: 6 });
  const boardM = new THREE.Matrix4().makeRotationY(-0.18).multiply(new THREE.Matrix4().makeRotationX(-0.08)).setPosition(ex, 1.58, ez + 0.06);
  B.box('#7a5434', 1.76, 1.36, 0.08, 0, 0, -0.02, { M: boardM, hull: 0.02 });
  B.plane(toonMap(chalkboardTex()), 1.62, 1.22, 0, 0, 0.028, { M: boardM });
  B.box('#7a5434', 1.7, 0.05, 0.14, 0, -0.72, 0.06, { M: boardM, hull: 0.008 });
  for (const sx of [-0.45, -0.32, 0.3]) B.cyl(flat('#f4efe0'), 0.014, 0.014, 0.1, sx, -0.68, 0.08, { M: boardM, rz: Math.PI / 2, seg: 6 });
  B.box('#3a3a3e', 0.18, 0.06, 0.07, 0.55, -0.67, 0.08, { M: boardM, hull: 0.006 });
  B.box('#c9b58a', 0.18, 0.02, 0.07, 0.55, -0.635, 0.08, { M: boardM, noEdge: true });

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
        ? { x: 0.44, y: 0.98 + 0.04 * Math.sin(t * 9), bend: 1 }
        : { hang: 0.35 + 0.18 * laugh + 0.08 * Math.sin(t * 11) * laugh, bendHang: 0.25 },
      armL: { hang: -0.25 - 0.25 * laugh, bendHang: 0.3 },
      mouth: laugh > 0.2 ? 'grin' : pointBoard > 0.3 ? 'open' : 'smile',
      blink: Math.abs((t % 3.2) - 1.1) < 0.08,
    });
  });
  const scrollMesh = cylMesh('#efe2c0', 0.032, 0.032, 0.34, 0.01, 10);
  scrollMesh.rotation.z = Math.PI / 2;
  giles.arms[1].hand.add(scrollMesh);

  const mp1 = regChar(makeCharacter(dirB), PX - 2.15, 0, -0.95, 0.38, (t) => {
    const react = smooth((t - W.noEngineer) / 0.8);
    mp1.pose({
      head: 0.1 * Math.sin(t * 3.5) * react,
      armR: { hang: 0.15, bendHang: 0.3 },
      armL: { hang: -0.15, bendHang: 0.2 },
      mouth: react > 0.4 ? 'o' : 'smile',
    });
  });
  const mp2 = regChar(makeCharacter(dirA), PX - 3.2, 0, -1.4, 0.5, (t) => {
    const react = smooth((t - W.mocked) / 0.8);
    mp2.pose({
      hip: 0.015 * Math.abs(Math.sin(t * 6)) * react,
      head: -0.08 * react + 0.05 * Math.sin(t * 9) * react,
      armR: { hang: 0.35 + 0.4 * react, bendHang: 0.9 * react },
      armL: { hang: -0.2, bendHang: 0.3 },
      mouth: react > 0.3 ? 'grin' : 'smile',
      blink: Math.abs((t % 2.9) - 1.4) < 0.08,
    });
  });

  // ===========================================================================
  // LOCATION 4 (x = 232..262): Bog Construction — Stephenson, Tipper Pit, Board Meeting
  // ===========================================================================
  bogBase(g, B, 247, 44, { width: 72, mill: true });

  // Shot 5b (x = 232): Stephenson + navvy in strapped wooden bog pattens
  B.box(toonMap(woodTex('#9a7146', 45, 3)), 5.0, 0.1, 1.4, 232.3, 0.05, 0.4, { hull: 0.018 });
  B.box(woodPost(), 0.16, 1.35, 0.16, 232.65, 0.68, -1.15, { hull: 0.014 });
  signPost(B, 232.65, 1.25, -1.15, ['CHAT MOSS', 'WORKS'], null, 0, 0.85);
  pickaxe(B, 232.95, -0.98, -0.32, 0.1);
  shovel(B, 232.38, -0.98, 0.3, -0.1);
  for (let i = 0; i < 3; i++) {
    const hs = wovenHurdleGroup(1.5, 1.0, 0.09);
    hs.rotation.set(Math.PI / 2 - 0.25, 0.1 * i, 0);
    hs.position.set(234.35 + i * 0.12, 0.52, -0.95 - i * 0.14);
    g.add(hs);
  }
  for (let i = 0; i < 3; i++) heatherBundle(B, 230.85 + (i === 2 ? 0.2 : 0), i === 2 ? 0.3 : 0, -0.7 + (i === 2 ? 0 : i * 0.38) - 0.2, 0.1, 400 + i);
  wheelbarrow(B, 230.4, 1.75, 0.7, 0, 0);
  leanTo(B, 229.6, -3.5, 0.3);
  leanTo(B, 235.8, -3.9, -0.3);
  reeds(B, 230.5, 0, 2.7, 6, 401);
  heatherClump(B, 234.4, 0, 1.5, 1.2, 402);
  gorse(B, 235.6, 0.6, 1.0, 403);
  peatPool(B, 233.9, 2.6, 0.9, 0.55, 404);
  canopyTree(g, B, 237.2, 0, -5.2, { h: 4.6, leanX: -0.6, seed: 27, canopyScale: 3.0, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });
  foregroundCanopy(g, 230.4, 3.35, 3.0, { scale: 2.6, seed: 37, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a' });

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
  // flat wooden patten boards with leather straps under navvy5's boots
  for (const dx of [-0.12, 0.12]) {
    B.box('#c0925b', 0.42, 0.05, 0.24, 233.35 + dx, 0.12, 0.55, { hull: 0.012 });
    for (const sx of [-0.08, 0.08]) B.box('#5a3a22', 0.03, 0.07, 0.25, 233.35 + dx + sx, 0.16, 0.55, { noEdge: true });
  }

  // Shot 6 (x = 245): Tipper wagons dumping loads into the sinking pit
  // two parallel tipping tracks so 'wagon after wagon' never overlap: back track z = 0, front track z = 1.35
  const TZ2 = 1.35;
  for (const tz of [0.0, TZ2]) {
    railTrack(B, 236, 244.6, 0.02, tz, { gauge: 1.0, step: 0.65, ballast: false });
    // timber trestle buffer stop at the pit edge
    B.box(woodDark(), 0.24, 0.24, 1.3, 244.55, 0.32, tz, { hull: 0.016 });
    for (const sz of [-0.5, 0.5]) {
      B.box(woodDark(), 0.16, 0.5, 0.16, 244.6, 0.25, tz + sz, { hull: 0.01 });
      beam(B, woodDark(), 0.1, 0.1, [244.0, 0.02, tz + sz], [244.55, 0.4, tz + sz], { hull: 0.01 });
    }
  }
  peatPool(B, 246.3, 0.0, 2.45, 2.0, 41);
  B.cyl(flat('#241d17'), 1.85, 1.85, 0.022, 246.3, 0.026, 0.0, { noEdge: true, seg: 22 });
  signPost(B, 246.9, 0, -0.95, ['0 INCHES'], 'NO RISE', -0.18, 0.92);
  // graduated yardstick standing in the pit
  for (let i = 0; i < 5; i++) {
    B.box(i % 2 ? '#efe2c0' : '#c23b2e', 0.09, 0.3, 0.05, 247.75, 0.15 + i * 0.3, 0.75, { hull: 0.008 });
    B.box(flat(INK), 0.06, 0.015, 0.055, 247.79, 0.3 + i * 0.3, 0.75, { noEdge: true });
  }
  sleeperPile(B, 240.6, -1.9, 0.08);
  lanternPost(B, 248.9, -1.5, 1.6, -1);
  reeds(B, 241.5, 0, 3.0, 6, 405);
  reeds(B, 248.2, 0, 2.4, 5, 406);
  crate(B, 240.6, 0, 2.9, 0.55, 0.3);
  barrelSet(B, 249.3, 1.0);
  canopyTree(g, B, 250.8, 0, -4.8, { h: 4.4, leanX: -0.5, seed: 29, canopyScale: 2.9, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });

  const wag1 = makeTipperWagon();
  wag1.g.position.set(243.8, 0.18, 0.0);
  g.add(wag1.g);
  const wag2 = makeTipperWagon();
  wag2.g.position.set(241.3, 0.18, TZ2);
  g.add(wag2.g);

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
  heap2.position.set(246.2, -1.2, 0.95);
  const pitRing = makeRing(g, 246.0, 0.04, 0.0, 0.35, 0.52);
  const clods1 = makeBurst(g, 7, '#5a422c', 0.06, 63, { spread: 0.35, up: 0.35, life: 0.55 });
  const clods2 = makeBurst(g, 7, '#4b3623', 0.06, 64, { spread: 0.35, up: 0.35, life: 0.55 });
  const splash1 = makeBurst(g, 12, '#2f251c', 0.045, 65, { spread: 1.1, up: 1.0 });
  const splash2 = makeBurst(g, 12, '#2f251c', 0.045, 66, { spread: 1.1, up: 1.0 });

  // navvy watching from the right-hand rim of the pit, pointing as each load vanishes
  const navvy6 = regChar(makeCharacter(navvyB), 246.35, 0, 2.75, -0.2, (t) => {
    const point = Math.max(
      smooth((t - W.tipped - 0.4) / 0.4) * (1 - smooth((t - W.tipped - 1.6) / 0.4)),
      smooth((t - W.sank - 0.1) / 0.4) * (1 - smooth((t - W.sank - 1.3) / 0.4)));
    navvy6.pose({
      lean: 0.06 * point,
      armL: { x: -0.42, y: 0.92 - 0.1 * point, bend: -1 },
      armR: { hang: 0.25, bendHang: 0.2 },
      mouth: t > W.sank ? 'o' : 'smile',
    });
  });

  // Shot 7 (x = 259): Emergency board meeting on the bog
  B.box(toonMap(woodTex('#966e43', 48, 5)), 6.2, 0.12, 2.4, 259.0, 0.06, 0.25, { hull: 0.02 });
  B.box(woodPost(), 0.16, 1.2, 0.16, 258.5, 0.6, -1.45, { hull: 0.014 });
  signPost(B, 258.5, 1.08, -1.45, ['BOARD', 'MEETING'], null, 0, 0.92);
  // surveyor's trestle table with the unrolled cost ledger
  {
    const tx = 256.25, tz = 1.05;
    for (const sx of [-0.55, 0.55]) {
      beam(B, woodDark(), 0.06, 0.06, [tx + sx, 0.12, tz - 0.32], [tx + sx, 0.92, tz + 0.05], { hull: 0.008 });
      beam(B, woodDark(), 0.06, 0.06, [tx + sx, 0.12, tz + 0.32], [tx + sx, 0.92, tz - 0.05], { hull: 0.008 });
    }
    B.box(woodPlank(), 1.5, 0.06, 0.7, tx, 0.95, tz, { hull: 0.012 });
    B.box('#efe2c0', 0.9, 0.012, 0.5, tx - 0.1, 0.99, tz, { ry: 0.08, noEdge: true });
    for (let i = 0; i < 5; i++) B.box(flat('#6a5a4a'), 0.6, 0.004, 0.02, tx - 0.15, 0.997, tz - 0.16 + i * 0.07, { ry: 0.08, noEdge: true });
    B.box(flat('#b6392c'), 0.25, 0.004, 0.025, tx + 0.05, 0.998, tz + 0.2, { ry: 0.08, noEdge: true });
    B.cyl('#efe2c0', 0.04, 0.04, 0.52, tx + 0.45, 1.02, tz, { rx: Math.PI / 2, seg: 10, hull: 0.006 });
    lantern(B, tx - 0.55, 1.22, tz - 0.15, 0.9);
  }
  lanternPost(B, 255.8, -1.25, 1.6, 1);
  lanternPost(B, 262.2, 1.25, 1.5, -1);
  for (let i = 0; i < 3; i++) fascine(B, 255.0, i < 2 ? 0 : 0.24, -0.75 + (i < 2 ? i * 0.26 : 0.13) - 0.3, 0.2, 1.6, 410 + i);
  for (let i = 0; i < 3; i++) {
    const hs = wovenHurdleGroup(1.5, 1.0, 0.09);
    hs.position.set(263.4, 0.06 + i * 0.1, -1.2);
    hs.rotation.y = 0.2 + i * 0.08;
    g.add(hs);
  }
  leanTo(B, 263.2, -3.0, -0.4);
  {
    railTrack(B, 252.6, 257.0, 0.02, -2.7, { gauge: 1.0, step: 0.65, ballast: false });
    const wp = makeTipperWagon();
    wp.g.position.set(254.6, 0.18, -2.7);
    wp.load.visible = false;
    g.add(wp.g);
  }
  crate(B, 261.4, 0, -2.6, 0.6, 0.4);
  crate(B, 262.0, 0, -2.3, 0.45, -0.2, '#b98c58');
  barrelSet(B, 253.6, -0.6);
  reeds(B, 255.8, 0, 2.9, 6, 410);
  reeds(B, 261.8, 0, 2.7, 5, 411);
  heatherClump(B, 262.0, 0, -1.5, 1.3, 412);
  canopyTree(g, B, 253.2, 0, -5.4, { h: 4.6, leanX: 0.6, seed: 30, canopyScale: 3.0, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });
  canopyTree(g, B, 266.0, 0, -5.8, { h: 4.2, leanX: -0.5, seed: 31, canopyScale: 2.8, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a', bark: '#8f6e52' });
  foregroundCanopy(g, 257.0, 3.75, 3.7, { scale: 2.6, seed: 39, dark: '#2f4a2c', mid: '#4f7a3c', light: '#9cbf5a' });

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
  const hurdleCarry = wovenHurdleGroup(1.55, 0.85, 0.09);
  hurdleCarry.rotation.x = Math.PI / 2;
  hurdleCarry.position.set(0.15, 1.05, 0.25);
  const navvy7 = regChar(makeCharacter(navvyA), 261.2, 0, -1.65, 0, (t) => {
    const walkU = clamp01((t - CUTS[6]) / (CUTS[7] - CUTS[6]));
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
  bogBase(g, B, 320, 55, { width: 76, green: true, mill: true });
  for (const sz of [-2.55, 2.55]) {
    B.box(waterMat(), 56, 0.04, 1.0, 320, 0.02, sz, { noEdge: true });
    B.box('#5a6a40', 56, 0.08, 0.12, 320, 0.03, sz - 0.55, { noEdge: true });
    B.box('#5a6a40', 56, 0.08, 0.12, 320, 0.03, sz + 0.55, { noEdge: true });
    for (let x = 300; x < 344; x += 11) {
      B.box(woodPlank(), 0.9, 0.08, 1.3, x + (sz > 0 ? 3 : 0), 0.08, sz, { hull: 0.01 });
    }
  }
  railTrack(B, 294, 348, 0.02, 0.0, { ballast: true, ballastW: 3.1, ballastH: 0.26, kerb: true });
  // dressed sandstone milepost
  B.box(stoneMat(), 0.32, 0.72, 0.22, 316.4, 0.36, 2.0, { hull: 0.014 });
  B.cyl(stoneMat(), 0.16, 0.16, 0.22, 316.4, 0.72, 2.0, { rx: Math.PI / 2, seg: 12, hull: 0.012 });
  B.plane(toonMap(signTex(['24'], { w: 128, h: 128, bg: '#efe2c0', seed: 24, pad: 0.2 })), 0.2, 0.2, 316.4, 0.5, 2.115);
  // stone plinth & sign so £28,000 / JAN 1830 rises cleanly above Rocket
  B.box(stoneMat(), 2.4, 1.85, 1.35, 324.4, 0.92, -2.55, { hull: 0.025 });
  B.box('#c9bfa6', 2.56, 0.14, 1.5, 324.4, 1.9, -2.55, { hull: 0.012 });
  B.box(woodPost(), 0.22, 2.65, 0.22, 324.4, 1.32, -2.35, { hull: 0.018 });
  signPost(B, 324.4, 2.48, -2.35, ['£28,000'], 'JAN 1830', -0.14, 1.05);
  reeds(B, 313.5, 0, 4.7, 5, 501);
  reeds(B, 327.0, 0, 4.4, 6, 502);
  heatherClump(B, 316.0, 0, -3.8, 1.2, 503);
  gorse(B, 311.0, 3.6, 1.1, 504);
  gorse(B, 328.6, -3.9, 1.0, 505);
  canopyTree(g, B, 309.0, 0, -6.8, { h: 4.8, leanX: 0.7, seed: 41, canopyScale: 3.1 });
  canopyTree(g, B, 317.5, 0, -9.0, { h: 4.4, leanX: -0.3, seed: 42, canopyScale: 2.9 });
  canopyTree(g, B, 331.0, 0, -7.2, { h: 4.6, leanX: -0.7, seed: 43, canopyScale: 3.0 });
  foregroundCanopy(g, 312.7, 4.75, 4.9, { scale: 3.0, seed: 45 });
  // bunting line fluttering between two poles on the far bank
  const pennants = [];
  {
    const p0 = [311.6, 2.7, -3.7], p1 = [321.6, 2.7, -3.7];
    for (const p of [p0, p1]) B.cyl(woodPost(), 0.05, 0.06, 2.8, p[0], 1.4, p[2], { seg: 8, hull: 0.01 });
    const n = 16;
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      pts.push([lerp(p0[0], p1[0], u), p0[1] - 0.45 * 4 * u * (1 - u), p0[2]]);
    }
    for (let i = 0; i < 20; i++) rod(B, '#e8dcc0', 0.008, pts[i], pts[i + 1], { noEdge: true, seg: 4 });
    const tri = new THREE.Shape();
    tri.moveTo(-0.13, 0); tri.lineTo(0.13, 0); tri.lineTo(0, -0.32); tri.closePath();
    const triGeo = new THREE.ShapeGeometry(tri);
    const cols = ['#c8463a', '#f2c53d', '#2e6e8e', '#f2e8cf'];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const pm = new THREE.Mesh(triGeo, new THREE.MeshToonMaterial({ color: cols[i % 4], side: THREE.DoubleSide }));
      const ph = new THREE.Mesh(triGeo, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }));
      ph.scale.setScalar(1.12);
      const grp = new THREE.Group();
      grp.add(pm);
      grp.position.set(lerp(p0[0], p1[0], u), p0[1] - 0.45 * 4 * u * (1 - u) - 0.01, p0[2] + 0.01);
      g.add(grp);
      pennants.push(grp);
    }
  }

  const rocket = buildRocket(regIn, { driver: navvyA, fireman: navvyB, passengers: [dirA, dirB, dirC] });
  rocket.g.position.set(309.5, 0.45, 0.0);
  g.add(rocket.g);

  const cheerers = [
    [stephensonSet, 318.0, -2.55, 0.12],
    [dirA, 319.4, -2.75, 0.05],
    [navvyA, 320.8, -2.58, -0.08],
    [surveyorSet, 315.6, -2.7, 0.15],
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
  // LOCATION 6 (x = 396..421): Museum cutaway dioramas (Shots 9, 10, 11)
  // ===========================================================================
  const heatherMat = heatherMatM();
  const gravelM = gravelMat();
  const strata = strataMat(0.07);
  const crustStrata = strataMat(0.22);
  const plinthWood = toonMap(woodTex('#5a3b26', 71, 3));

  const studioFloor = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), flat('#cad7df'));
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.position.set(409, -2.4, 0);
  g.add(studioFloor);
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(90, 18), flat('#d6e3ea'));
  backdrop.position.set(409, 6.6, -9);
  g.add(backdrop);

  const grassEdge = (x0, x1, y, z, seed, n = 60) => {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0);
      B.cyl(i % 3 ? '#7fa04c' : '#9cbc58', 0.002, 0.016, 0.1 + r() * 0.1, x, y + 0.06, z + (r() - 0.5) * 0.08, { rz: (r() - 0.5) * 0.7, rx: 0.3 + r() * 0.4, seg: 3, noEdge: true });
      if (i % 7 === 0) B.sph('#b47aac', 0.03, x, y + 0.08, z, { ws: 5, hs: 4, noEdge: true });
    }
  };
  const plinth = (x, w, d, top) => {
    B.box(plinthWood, w + 0.36, 0.36, d + 0.36, x, top - 0.18, 0, { hull: 0.02 });
    B.box('#c9973c', w + 0.4, 0.04, 0.03, x, top - 0.02, d / 2 + 0.2, { noEdge: true });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.box('#d4a644', 0.12, 0.38, 0.12, x + sx * (w / 2 + 0.17), top - 0.18, sz * (d / 2 + 0.17), { hull: 0.008 });
  };

  // --- Shot 9 (x = 396): Cutaway 1 — tar-barrel side drains ---
  const C9 = 396;
  plinth(C9, 5.6, 3.2, -2.2);
  B.box(strata, 5.6, 2.2, 3.2, C9, -1.1, 0, { hull: 0.03 });
  B.box(crustStrata, 1.85, 0.72, 3.2, C9, 0.36, 0, { hull: 0.025 });
  B.box(cutTopMat, 1.88, 0.08, 3.22, C9, 0.74, 0);
  grassEdge(C9 - 0.92, C9 + 0.92, 0.74, 1.6, 901);
  for (const sg of [-1, 1]) {
    B.box(crustStrata, 0.96, 0.72, 3.2, C9 + sg * 2.32, 0.36, 0, { hull: 0.022 });
    B.box(cutTopMat, 0.98, 0.08, 3.22, C9 + sg * 2.32, 0.74, 0);
    grassEdge(C9 + sg * 2.32 - 0.48, C9 + sg * 2.32 + 0.48, 0.74, 1.6, 902 + sg, 30);
    // stone-edged trench lips
    for (const lx of [C9 + sg * 0.94, C9 + sg * 1.83]) {
      for (let z = -1.45; z <= 1.46; z += 0.32) B.box(stoneMat(), 0.14, 0.1, 0.3, lx, 0.79, z, { hull: 0.006 });
    }
  }
  signPost(B, C9, 0.72, -1.75, ['TAR-BARREL', 'DRAINS'], null, 0, 0.92);
  // catch trough at the front where the drains run out
  B.box(woodPlank(), 4.2, 0.06, 0.5, C9, -0.55, 2.0, { hull: 0.01 });
  for (const sz of [1.76, 2.24]) B.box(woodPlank(), 4.2, 0.2, 0.05, C9, -0.45, sz, { hull: 0.008 });
  for (const sx of [-1, 1]) B.box(woodPlank(), 0.05, 0.2, 0.5, C9 + sx * 2.1, -0.45, 2.0, { hull: 0.008 });
  B.box(waterMat(), 4.1, 0.02, 0.42, C9, -0.43, 2.0, { noEdge: true });
  for (const sx of [-1.6, 1.6]) beam(B, ironMat(), 0.05, 0.05, [C9 + sx, -0.58, 2.2], [C9 + sx, -1.2, 1.62]);

  const drainBarrels = [];
  for (const sg of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const tb = tarBarrelMesh(0.96, 0.32);
      tb.rotation.y = Math.PI / 2;
      tb.position.set(C9 + sg * 1.38, 0.34, -0.98 + k * 0.98);
      g.add(tb);
      drainBarrels.push({ tb, targetY: 0.34, idx: k + (sg > 0 ? 0.4 : 0) });
    }
  }
  const drainStreams = [-1, 1].map((sg) => {
    const grp = new THREE.Group();
    const sm = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.21, 1.25, 12), toon('#62a0b8'));
    const hi = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.2, 8), toon('#d8f0f6'));
    hi.position.set(0.05, 0, 0.06);
    grp.add(sm, hi);
    grp.rotation.x = Math.PI / 2 - 0.18;
    grp.position.set(C9 + sg * 1.38, 0.12, 1.92);
    g.add(grp);
    return grp;
  });
  const troughRings = [-1, 1].map((sg) => makeRing(g, C9 + sg * 1.38, -0.41, 2.0, 0.06, 0.1, '#e6f4f8'));

  // --- Shot 10 (x = 408): Cutaway 2 — layered floating raft ---
  const C10 = 408;
  plinth(C10, 6.2, 3.2, -2.5);
  B.box(strata, 6.2, 2.5, 3.2, C10, -1.25, 0, { hull: 0.03 });
  B.box(cutTopMat, 6.22, 0.06, 3.22, C10, 0.01, 0);
  grassEdge(C10 - 3.1, C10 + 3.1, 0.02, 1.6, 1001, 80);
  signPost(B, C10, 0, -1.85, ['FLOATING RAFT'], null, 0, 1.02);

  const lyrHeather = new THREE.Group();
  const htB = new Batch();
  htB.box(heatherMat, 4.6, 0.20, 2.6, 0, 0, 0, { hull: 0.02 });
  {
    const r = rng(1002);
    for (let i = 0; i < 26; i++) {
      const hx = -2.15 + (i % 13) * 0.36, hz = i < 13 ? 1.24 : -1.24;
      htB.sph(i % 2 ? '#8f5d84' : '#6f7e48', 0.15, hx, 0.08, hz + (i % 2 ? 0.05 : -0.04), { sx: 1.1, sy: 0.85, hull: 0.014, ws: 7, hs: 5 });
    }
    for (let i = 0; i < 40; i++) htB.sph(i % 3 ? '#c58abb' : '#e0a8d4', 0.04, -2.2 + r() * 4.4, 0.13, -1.2 + r() * 2.4, { ws: 5, hs: 4, noEdge: true });
  }
  lyrHeather.add(htB.build());
  g.add(lyrHeather);
  const lyrBranches = new THREE.Group();
  const brB = new Batch();
  for (let i = 0; i < 11; i++) {
    brB.cyl(twigMat(), 0.07, 0.08, 2.5, -2.0 + i * 0.4, 0.08, 0, { rx: Math.PI / 2, ry: (i % 3 - 1) * 0.08, hull: 0.014, seg: 8 });
    brB.cyl('#d9b98a', 0.06, 0.06, 0.012, -2.0 + i * 0.4, 0.08, 1.255, { rx: Math.PI / 2, seg: 8, noEdge: true });
    if (i % 2) brB.cyl(twigMat(), 0.02, 0.03, 0.5, -2.0 + i * 0.4 + 0.12, 0.12, 0.5, { rz: -1.0, seg: 5, noEdge: true });
  }
  for (const bz of [-0.8, 0.8]) brB.box('#c9a66a', 4.4, 0.05, 0.06, 0, 0.16, bz);
  lyrBranches.add(brB.build());
  g.add(lyrBranches);
  const lyrHurdles = new THREE.Group();
  const hLeft = wovenHurdleGroup(2.25, 2.45, 0.14); hLeft.position.set(-1.05, 0, 0);
  const hRight = wovenHurdleGroup(2.25, 2.45, 0.14); hRight.position.set(1.05, 0.06, 0);
  lyrHurdles.add(hLeft, hRight);
  g.add(lyrHurdles);
  const lyrGravel = new THREE.Group();
  {
    const gb = new Batch();
    gb.box(gravelM, 3.5, 0.26, 2.35, 0, 0, 0, { hull: 0.02 });
    const r = rng(1003);
    for (let i = 0; i < 30; i++) gb.sph(['#847a6b', '#b5aa97', '#6c6458', '#c6bcab'][i % 4], 0.05 + r() * 0.04, -1.7 + r() * 3.4, 0.13, -1.1 + r() * 2.2, { sy: 0.6, ws: 6, hs: 4, noEdge: true });
    lyrGravel.add(gb.build());
  }
  g.add(lyrGravel);
  const lyrSleepers = new THREE.Group();
  const slB = new Batch();
  for (let z = -0.85; z <= 0.86; z += 0.56) {
    slB.box(sleeperMat(), 2.45, 0.14, 0.24, 0, 0.07, z, { hull: 0.015 });
    for (const rx of [-0.72, 0.72]) slB.box('#3f474b', 0.17, 0.06, 0.18, rx, 0.17, z);
  }
  lyrSleepers.add(slB.build());
  g.add(lyrSleepers);
  const lyrRails = new THREE.Group();
  const rlB = new Batch();
  for (const rx of [-0.72, 0.72]) {
    rlB.box('#445056', 0.1, 0.13, 2.45, rx, 0.07, 0, { hull: 0.016 });
    rlB.box('#c3ccd0', 0.09, 0.025, 2.45, rx, 0.145, 0, { noEdge: true });
  }
  lyrRails.add(rlB.build());
  g.add(lyrRails);

  // --- Shot 11 (x = 421): Cutaway 3 — snowshoe weight-spread exhibit ---
  const C11 = 421;
  for (const [tx, lbl, bg] of [[C11 - 1.34, 'NARROW', '#c95a46'], [C11 + 1.34, 'WIDE RAFT', '#3e6e58']]) {
    plinth(tx, 2.36, 2.6, -2.4);
    B.box(strata, 2.36, 2.4, 2.6, tx, -1.2, 0, { hull: 0.03 });
    B.box(cutTopMat, 2.38, 0.06, 2.62, tx, 0.01, 0);
    grassEdge(tx - 1.18, tx + 1.18, 0.02, 1.3, 1100 + Math.round(tx), 40);
    // glass front pane with brass frame rails
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 2.4), new THREE.MeshBasicMaterial({ color: '#dff2f8', transparent: true, opacity: 0.16, depthWrite: false }));
    glass.position.set(tx, -1.2, 1.335);
    g.add(glass);
    B.box('#d4a644', 2.44, 0.05, 0.05, tx, 0.04, 1.34, { hull: 0.006 });
    B.box('#d4a644', 2.44, 0.05, 0.05, tx, -2.4, 1.34, { hull: 0.006 });
    for (const sx of [-1, 1]) B.box('#d4a644', 0.05, 2.45, 0.05, tx + sx * 1.2, -1.2, 1.34, { hull: 0.006 });
    B.box(flat(INK), 1.84, 0.54, 0.05, tx, -1.88, 1.32, { noEdge: true });
    B.plane(toonMap(signTex([lbl], { w: 720, h: 220, bg, fg: '#fbf3e0', seed: 91 })), 1.74, 0.44, tx, -1.88, 1.36);
  }
  B.box(flat('#1f1812'), 0.78, 1.36, 0.08, C11 - 1.34, -0.66, 1.29, { noEdge: true });
  const narrowWeight = boxMesh(ironMat(), 0.64, 0.82, 0.84, 0.025);
  {
    const stencil = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.26), toonMap(signTex(['10 TON'], { w: 400, h: 200, bg: '#3a4248', fg: '#f2ca63', seed: 92, border: false, pad: 0.18 })));
    stencil.position.set(0, 0.05, 0.425);
    narrowWeight.add(stencil);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 18), toon('#5a666b'));
    ring.position.set(0, 0.52, 0);
    const ringH = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.045, 8, 18), hullMat);
    ringH.position.copy(ring.position);
    narrowWeight.add(ring, ringH);
  }
  narrowWeight.position.set(C11 - 1.34, 0.5, 0.92);
  g.add(narrowWeight);
  const narrowArrow = makeArrowMesh('#e25140', 0.92);
  narrowArrow.position.set(C11 - 1.34, -0.45, 1.42);
  g.add(narrowArrow);
  const compRings = [0, 1].map(() => makeRing(g, C11 - 1.34, 0.045, 0.92, 0.48, 0.56, '#5d4a36'));

  const wideRaftUnit = new THREE.Group();
  const wrH = wovenHurdleGroup(2.12, 2.1, 0.15);
  wideRaftUnit.add(wrH);
  const miniLoco = new THREE.Group();
  const mlB = new Batch();
  mlB.box('#353c42', 1.42, 0.16, 0.88, 0, 0.25, 0, { hull: 0.018 });
  mlB.cyl('#e2b23b', 0.32, 0.32, 1.1, 0.05, 0.62, 0, { rz: Math.PI / 2, hull: 0.022, seg: 16 });
  for (const bx of [-0.25, 0.25]) mlB.cyl('#d9a441', 0.335, 0.335, 0.05, 0.05 + bx, 0.62, 0, { rz: Math.PI / 2, seg: 16 });
  mlB.cyl('#30353a', 0.10, 0.12, 0.82, 0.45, 1.12, 0, { hull: 0.018, seg: 10 });
  mlB.cyl('#d9a441', 0.15, 0.1, 0.1, 0.45, 1.56, 0, { hull: 0.01, seg: 10 });
  mlB.box('#30353a', 0.45, 0.60, 0.74, -0.50, 0.62, 0, { hull: 0.018 });
  for (const sz of [-0.46, 0.46]) {
    mlB.cyl('#e2b23b', 0.22, 0.22, 0.06, 0.38, 0.24, sz, { rx: Math.PI / 2, seg: 14, hull: 0.01 });
    mlB.cyl('#e2b23b', 0.14, 0.14, 0.06, -0.42, 0.18, sz, { rx: Math.PI / 2, seg: 12, hull: 0.01 });
  }
  miniLoco.add(mlB.build());
  wideRaftUnit.add(miniLoco);
  wideRaftUnit.position.set(C11 + 1.34, 0.04, 0);
  g.add(wideRaftUnit);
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
  // concrete cable troughing
  B.box('#b9b5aa', 52, 0.2, 0.4, MX, 0.1, -2.3, { hull: 0.01 });
  for (let x = MX - 26; x < MX + 26; x += 1.0) B.box(flat('#8e8a80'), 0.02, 0.005, 0.4, x, 0.203, -2.3, { noEdge: true });

  // 25kV lattice gantries with insulators, catenary & droppers
  const lat = '#7f8c92';
  for (const gx of [MX - 11, MX - 2, MX + 7, MX + 16]) {
    for (const sz of [-3.3, 3.3]) {
      for (const dx of [-0.13, 0.13]) B.box(lat, 0.06, 5.1, 0.06, gx + dx, 2.55, sz, { hull: 0.008 });
      for (let y = 0.3; y < 4.8; y += 0.55) beam(B, lat, 0.03, 0.03, [gx - 0.13, y, sz], [gx + 0.13, y + 0.55, sz], { noEdge: true });
      B.box('#9da8ac', 0.56, 0.36, 0.56, gx, 0.18, sz, { hull: 0.018 });
    }
    for (const yy of [4.82, 5.1]) B.box(lat, 0.06, 0.06, 6.8, gx, yy, 0, { hull: 0.008 });
    for (let z = -3.2; z < 3.2; z += 0.5) beam(B, lat, 0.025, 0.025, [gx, 4.82, z], [gx, 5.1, z + 0.5], { noEdge: true });
    for (let i = 0; i < 4; i++) B.cyl('#8a5a3a', 0.06, 0.06, 0.035, gx, 4.74 - i * 0.05, 0, { seg: 10, noEdge: i % 2 === 1 });
    B.box(lat, 0.04, 0.04, 0.6, gx, 4.42, 0.2, { rx: 0.2, noEdge: true });
  }
  B.cyl('#384046', 0.025, 0.025, 52, MX, 4.38, 0, { rz: Math.PI / 2, seg: 6 });
  B.cyl('#384046', 0.02, 0.02, 52, MX, 4.6, 0, { rz: Math.PI / 2, seg: 6, noEdge: true });
  for (let x = MX - 25.5; x < MX + 26; x += 1.5) B.cyl('#384046', 0.008, 0.008, 0.22, x, 4.49, 0, { seg: 4, noEdge: true });
  // trackside signal showing a green aspect
  {
    const sx = MX + 9.5, sz = -2.6;
    B.cyl('#5d666b', 0.07, 0.09, 3.4, sx, 1.7, sz, { seg: 10, hull: 0.012 });
    B.box('#1f2428', 0.42, 0.95, 0.3, sx, 3.55, sz + 0.15, { hull: 0.014 });
    for (const [yy, c] of [[3.82, '#3a2a2a'], [3.55, '#3a3a2a'], [3.28, '#5fff8a']]) {
      B.cyl(flat(c), 0.1, 0.1, 0.02, sx, yy, sz + 0.31, { rx: Math.PI / 2, seg: 12, noEdge: true });
      B.cyl('#1f2428', 0.13, 0.13, 0.1, sx, yy + 0.05, sz + 0.33, { rx: Math.PI / 2, seg: 12, noEdge: true });
    }
  }
  canopyTree(g, B, MX - 9.5, 0, -7.5, { h: 4.8, leanX: 0.7, seed: 81, canopyScale: 3.1 });
  canopyTree(g, B, MX + 13.0, 0, -7.0, { h: 4.4, leanX: -0.6, seed: 82, canopyScale: 2.9 });
  canopyTree(g, B, MX - 1.5, 0, -10.5, { h: 4.2, leanX: 0.2, seed: 83, canopyScale: 2.8 });
  gorse(B, MX - 5.8, 2.8, 1.0, 803);
  heatherClump(B, MX + 5.0, 0, 3.0, 1.1, 804);
  foregroundCanopy(g, MX - 3.6, 4.6, 6.0, { scale: 3.0, seed: 85 });

  // Foreground cutaway peel: the buried 1830 raft still intact under the modern ballast
  const peelX = MX - 0.55;
  B.box(strata, 4.8, 1.0, 1.0, peelX, -0.3, 1.62, { hull: 0.025 });
  {
    const fz = 2.135;
    B.box(gravelMat(), 4.8, 0.13, 0.05, peelX, 0.08, fz, { noEdge: true });
    B.box(toonMap(hurdleFaceTex()), 4.8, 0.14, 0.06, peelX, -0.07, fz, { hull: 0.008 });
    for (let x = peelX - 2.3; x <= peelX + 2.31; x += 0.13) {
      B.cyl(twigMat(), 0.045, 0.045, 0.06, x, -0.2, fz, { rx: Math.PI / 2, seg: 8, noEdge: true });
      B.cyl('#d9b98a', 0.032, 0.032, 0.065, x, -0.2, fz + 0.002, { rx: Math.PI / 2, seg: 8, noEdge: true });
    }
    B.box(heatherMat, 4.8, 0.1, 0.05, peelX, -0.32, fz, { noEdge: true });
    // curled-back turf flap at the top edge
    B.box('#76984a', 1.6, 0.06, 0.5, peelX + 1.4, 0.32, 1.95, { rx: -0.9, hull: 0.01 });
  }
  const ancientRaft = wovenHurdleGroup(2.6, 1.0, 0.16);
  ancientRaft.position.set(peelX - 0.9, 0.2, 1.62);
  g.add(ancientRaft);

  const modernTrain = buildModernTrain();
  modernTrain.position.set(MX - 6, 0.34, 0.0);
  g.add(modernTrain);

  signPost(B, MX + 2.1, 0, 2.05, ['STILL FLOATING'], 'SINCE 1830', -0.18, 1.02);
  reeds(B, MX - 4.8, 0, 3.6, 6, 801);
  reeds(B, MX + 5.2, 0, 3.8, 6, 802);

  g.add(B.build());

  // ---- frame update driven purely by t (seconds) ----------------------------
  function update(t, cameraPos) {
    const mapU = smooth((t - W.liverpool) / (W.chatMoss1 - W.liverpool + 0.4));
    ruler.position.x = lerp(-0.42, 0.10, mapU);
    ruler.rotation.z = lerp(-0.14, 0.04, mapU);

    // Shot 6: tipper wagons dump loads that vanish into the bog
    const tip1 = smooth((t - W.tipped) / 0.65);
    const tip1Back = smooth((t - W.tipped - 1.1) / 0.6);
    wag1.pivot.rotation.z = -0.92 * tip1 * (1 - tip1Back);
    wag1.load.scale.setScalar(Math.max(0.001, 1 - smooth((t - W.tipped - 0.15) / 0.45)));
    const h1Drop = smooth((t - W.tipped - 0.15) / 0.4);
    const h1Sink = smooth((t - W.tipped - 0.55) / 1.45);
    heap1.position.y = h1Drop < 0.01 ? -2.0 : lerp(0.85, 0.05, h1Drop) - 1.25 * h1Sink;
    heap1.scale.setScalar(Math.max(0.001, h1Drop * (1 - 0.85 * h1Sink)));
    clods1.set(W.tipped + 0.2, t, 244.9, 0.95, 0.0);
    splash1.set(W.tipped + 0.52, t, 246.0, 0.05, 0.05);

    const w2Adv = smooth((t - W.wagon + 0.4) / 0.9);
    wag2.g.position.x = lerp(241.3, 243.65, w2Adv);
    const tip2 = smooth((t - W.sank + 0.5) / 0.6);
    const tip2Back = smooth((t - W.sank - 0.6) / 0.6);
    wag2.pivot.rotation.z = -0.92 * tip2 * (1 - tip2Back);
    wag2.load.scale.setScalar(Math.max(0.001, 1 - smooth((t - W.sank + 0.35) / 0.45)));
    const h2Drop = smooth((t - W.sank + 0.35) / 0.4);
    const h2Sink = smooth((t - W.sank - 0.05) / 1.4);
    heap2.position.y = h2Drop < 0.01 ? -2.0 : lerp(0.85, 0.05, h2Drop) - 1.25 * h2Sink;
    heap2.scale.setScalar(Math.max(0.001, h2Drop * (1 - 0.85 * h2Sink)));
    clods2.set(W.sank - 0.3, t, 244.75, 0.95, TZ2);
    splash2.set(W.sank + 0.02, t, 246.2, 0.05, 0.95);

    const rPulse = Math.max(h1Drop * (1 - h1Sink), h2Drop * (1 - h2Sink));
    pitRing.scale.setScalar(0.6 + (1 - rPulse) * 2.2);
    pitRing.material.opacity = clamp01(rPulse * 0.75);

    // Shot 8: Rocket rolls smoothly across Chat Moss
    const rU = clamp01((t - CUTS[7]) / (CUTS[8] - CUTS[7]));
    const rX = lerp(309.5, 336.0, rU);
    rocket.g.position.x = rX;
    rocket.update(t, rX - 309.5);
    pennants.forEach((p, i) => { p.rotation.x = 0.25 + 0.25 * Math.sin(t * 4.2 + i * 0.8); p.rotation.y = 0.15 * Math.sin(t * 3.1 + i); });

    // Shot 9: tar barrels drop into the side ditches, water runs out into the trough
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
    troughRings.forEach((rg, i) => {
      const f = ((t * 1.6 + i * 0.5) % 1);
      rg.scale.setScalar(0.6 + f * 3.0);
      rg.material.opacity = stU * 0.8 * (1 - f);
    });

    // Shot 10: layered raft builds on each material's word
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

    // Shot 11: snowshoe narrow vs wide load test
    const dropU = smooth((t - W.snowshoe + 0.15) / 1.25);
    narrowWeight.position.y = lerp(1.05, -0.78, dropU);
    narrowArrow.visible = dropU > 0.12;
    narrowArrow.position.y = lerp(0.10, -1.18, dropU);
    narrowArrow.scale.setScalar(0.45 + 0.55 * dropU);
    compRings.forEach((rg, i) => {
      const f = ((t * 1.2 + i * 0.5) % 1);
      rg.scale.setScalar(1 + f * 1.4);
      rg.material.opacity = (dropU > 0.35 ? 1 : 0) * 0.7 * (1 - f);
    });
    const raftU = smooth((t - W.wideRaft + 0.25) / 0.9);
    wideRaftUnit.position.y = 0.04 - 0.14 * raftU + 0.02 * Math.sin(t * 5) * raftU;
    const arrU = smooth((t - W.spread + 0.1) / 0.7);
    spreadArrows.forEach((ar) => {
      ar.visible = arrU > 0.02;
      ar.scale.setScalar(0.2 + 0.8 * arrU);
    });

    // Shot 12: modern train glides across
    const mU = clamp01((t - CUTS[11]) / (CUTS[12] - CUTS[11]));
    modernTrain.position.x = lerp(MX - 10.5, MX + 14.5, mU);

    for (const ch of chars) {
      if (ch.fn) ch.fn(t);
      else if (ch.role) poseCrew(ch, t);
      ch.c.face(cameraPos, ch.baseYaw, 0.7, 0.45);
    }
  }

  // Rocket crew & passengers
  function poseCrew(ch, t) {
    const c = ch.c;
    const cheer = smooth((t - W.rocket + 0.6) / 0.7);
    if (ch.role === 'drive') {
      c.pose({ armR: { x: 0.3, y: 1.0, bend: 1 }, armL: { hang: -0.2, bendHang: 0.3 }, head: 0.04 * Math.sin(t * 2), mouth: 'smile' });
    } else if (ch.role === 'stoke') {
      const sw = Math.sin(t * 5);
      c.pose({ lean: 0.05 * sw, armR: { hang: 0.4 + 0.3 * sw, bendHang: 0.6 }, armL: { hang: -0.5 - 0.3 * sw, bendHang: -0.6 }, mouth: 'smile' });
    } else {
      const i = Number(ch.role.slice(4)) || 0;
      const wave = Math.sin(t * 9 + i * 1.3) * 0.3 * cheer;
      c.pose({ armR: { hang: 0.3 + 2.0 * cheer + wave, bendHang: 0.3 }, armL: { hang: -0.25, bendHang: 0.3 }, mouth: cheer > 0.2 ? 'grin' : 'smile' });
    }
  }

  return { g, update };
}

function barrelSet(B, x, z) {
  B.cyl('#a8713f', 0.27, 0.27, 0.85, x, 0.425, z, { hull: 0.022 });
  B.cyl('#b57c47', 0.31, 0.31, 0.4, x, 0.425, z);
  for (const yy of [0.14, 0.71]) B.cyl('#4d5559', 0.3, 0.3, 0.05, x, yy, z);
  B.cyl('#a8713f', 0.27, 0.27, 0.85, x + 0.62, 0.425, z + 0.2, { hull: 0.022 });
  for (const yy of [0.14, 0.71]) B.cyl('#4d5559', 0.3, 0.3, 0.05, x + 0.62, yy, z + 0.2);
  B.cyl('#8a5c36', 0.27, 0.27, 0.85, x + 0.3, 0.27, z + 0.7, { rx: Math.PI / 2, ry: 0.4, hull: 0.022 });
}
