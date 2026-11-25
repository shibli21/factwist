// 004: what the seven places share: textures, materials, prop builders, the bog light and the people.
// (Moved unchanged from the old scene.js.)
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, woodTex, mudTex, signTex, hullMat,
  Batch, boxMesh, cylMesh, crate, canopyTree, foregroundCanopy, barkTex, stoneTex, ironTex, meadowTex,
} from '@kit/kit.js';
import { makeSet, makeCharacter } from '@kit/char.js';


export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => { x = clamp01(x); return x * x * x * (x * (6 * x - 15) + 10); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---- small math helpers -------------------------------------------------------
// Transform matrix with optional non-uniform scale (used as Batch `M`, which premultiplies).
export function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(o.sx || 1, o.sy || 1, o.sz || 1));
}
export const _up = new THREE.Vector3(0, 1, 0);
export function rodM(p0, p1) {
  const a = V3(...p0), b = V3(...p1);
  const d = b.clone().sub(a);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(_up, d.normalize());
  return { M: new THREE.Matrix4().compose(a.add(b).multiplyScalar(0.5), q, V3(1, 1, 1)), len };
}
// cylinder between two points
export function rod(B, mat, r, p0, p1, o = {}) {
  const { M, len } = rodM(p0, p1);
  B.cyl(mat, o.rt ?? r, r, len, 0, 0, 0, { ...o, M: o.M ? o.M.clone().multiply(M) : M, seg: o.seg || 8 });
}
// square beam between two points
export function beam(B, mat, w, d, p0, p1, o = {}) {
  const { M, len } = rodM(p0, p1);
  B.box(mat, w, len, d, 0, 0, 0, { ...o, M: o.M ? o.M.clone().multiply(M) : M });
}

// ---- texture & material cache (built once) -----------------------------------
export const _tc = new Map();
export const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };

export function peatSurfaceTex(seed = 41, repeat = [12, 12]) {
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

export function peatCutawayTex(seed = 51) {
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
export function strataTex(seed = 81, crust = 0.07) {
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

export function heatherMatTex(seed = 61) {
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

export function gravelTex(seed = 71) {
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

export function bogWaterTex(seed = 5) {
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
export function staveTex() {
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

export function hurdleFaceTex() {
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

export function portraitTex(seed) {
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
export function fadeTex(key, rgb, top = 0.85, soft = true) {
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

export function routeMapTex() {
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

export function chalkboardTex() {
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

export const woodPost = () => once('m:post', () => toonMap(woodTex('#7e5b3b', 7, 2)));
export const woodPlank = () => once('m:plank', () => toonMap(woodTex('#a87c4d', 23, 2)));
export const woodDark = () => once('m:dark', () => toonMap(woodTex('#6e4c30', 29, 2)));
export const sleeperMat = () => once('m:sleeper', () => toonMap(woodTex('#7a593a', 77, 2)));
export const twigMat = () => once('m:twig', () => toonMap(barkTex('#7d5a3c', 31, [1, 1])));
export const snagMat = () => once('m:snag', () => toonMap(barkTex('#a59e90', 33, [1, 2])));
export const stoneMat = () => once('m:stone', () => toonMap(stoneTex('#a59c86', 3, [2, 1])));
export const ironMat = () => once('m:iron', () => toonMap(ironTex('#3a4248', 4)));
export const waterMat = () => once('m:water', () => toonMap(bogWaterTex(5)));
export const strataMat = (crust = 0.07) => once('m:strata' + crust, () => toonMap(strataTex(81, crust)));
export const gravelMat = () => once('m:gravel', () => toonMap(gravelTex(77)));
export const heatherMatM = () => once('m:heather', () => toonMap(heatherMatTex(63)));

// ---- reusable diorama prop builders -----------------------------------------
export function reeds(B, x, y, z, n, seed, s = 1) {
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

export function heatherClump(B, x, y, z, s, seed) {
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

export function gorse(B, x, z, s, seed) {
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

export function boulder(B, x, z, s, seed) {
  const r = rng(seed);
  B.sph('#8f8a7c', 0.5 * s, x, 0.12 * s, z, { sx: 1.2, sy: 0.62, sz: 0.95, ry: r() * TAU, hull: 0.022, ws: 9, hs: 7 });
  B.sph('#6f8a45', 0.38 * s, x - 0.06 * s, 0.32 * s, z - 0.04 * s, { sx: 1.2, sy: 0.32, sz: 0.9, ws: 8, hs: 5, noEdge: true });
}

export function deadSnag(B, x, z, h, seed) {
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

export function fence(B, x0, x1, z, seed, h = 0.95) {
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

export function peatPool(B, x, z, rx, rz, seed) {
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

export function lantern(B, x, y, z, s = 1) {
  B.cyl('#c9973c', 0.06 * s, 0.1 * s, 0.06 * s, x, y - 0.03 * s, z, { hull: 0.01, seg: 10 });
  B.cyl(flat('#ffe7a0'), 0.075 * s, 0.075 * s, 0.16 * s, x, y - 0.14 * s, z, { seg: 10, noEdge: true });
  for (let a = 0; a < 4; a++) B.box('#8a6a2c', 0.014 * s, 0.17 * s, 0.014 * s, x + Math.cos(a * Math.PI / 2) * 0.08 * s, y - 0.14 * s, z + Math.sin(a * Math.PI / 2) * 0.08 * s, { noEdge: true });
  B.cyl('#c9973c', 0.1 * s, 0.08 * s, 0.04 * s, x, y - 0.24 * s, z, { hull: 0.01, seg: 10 });
  B.cyl('#5a4a2a', 0.006, 0.006, 0.08 * s, x, y + 0.03 * s, z, { noEdge: true, seg: 4 });
}

export function lanternPost(B, x, z, h = 1.5, dir = 1) {
  B.box(woodPost(), 0.1, h, 0.1, x, h / 2, z, { hull: 0.014 });
  B.box(woodPost(), 0.44, 0.06, 0.06, x + dir * 0.18, h - 0.08, z, { hull: 0.01 });
  beam(B, woodPost(), 0.04, 0.04, [x, h - 0.38, z], [x + dir * 0.26, h - 0.1, z]);
  lantern(B, x + dir * 0.34, h - 0.13, z, 1.15);
}

export function rangePole(B, x, z, h = 2.0, lean = 0) {
  const n = Math.round(h / 0.25);
  for (let i = 0; i < n; i++) {
    const yy = (i + 0.5) * 0.25;
    B.cyl(i % 2 ? '#f1e6cc' : '#c23b2e', 0.028, 0.028, 0.25, x - Math.sin(lean) * yy, Math.cos(lean) * yy, z, { rz: lean, seg: 8, noEdge: true, hull: 0.009 });
  }
}

export function wheelbarrow(B, x, z, ry = 0, tip = 0, sink = 0) {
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

export function shovel(B, x, z, lean = 0.25, ry = 0, y0 = 0) {
  const M = TM(x, y0, z, { ry });
  B.cyl('#9a7044', 0.022, 0.022, 1.05, -Math.sin(lean) * 0.6, Math.cos(lean) * 0.6, 0, { M, rz: lean, seg: 6, hull: 0.008 });
  B.box('#5d666a', 0.24, 0.3, 0.03, -Math.sin(lean) * 0.02, 0.06, 0, { M, rz: lean, hull: 0.01 });
  B.box('#9a7044', 0.16, 0.035, 0.035, -Math.sin(lean) * 1.12, Math.cos(lean) * 1.12, 0, { M, rz: lean });
}

export function pickaxe(B, x, z, lean = 0.3, ry = 0) {
  const M = TM(x, 0, z, { ry });
  B.cyl('#a07848', 0.024, 0.024, 1.0, -Math.sin(lean) * 0.5, Math.cos(lean) * 0.5, 0, { M, rz: lean, seg: 6, hull: 0.008 });
  B.box('#4e575b', 0.62, 0.06, 0.06, -Math.sin(lean) * 0.98, Math.cos(lean) * 0.98, 0, { M, rz: lean, hull: 0.01 });
}

export function ropeCoil(B, x, z, s = 1) {
  for (let i = 0; i < 3; i++) {
    const m = TM(x, 0.03 * s + i * 0.045 * s, z, { rx: Math.PI / 2 });
    B.add(new THREE.TorusGeometry(0.2 * s - i * 0.015 * s, 0.028 * s, 6, 18), '#c8a46a', m);
    B.add(new THREE.TorusGeometry(0.2 * s - i * 0.015 * s, 0.04 * s, 6, 18), hullMat, m);
  }
}

export function theodolite(B, x, z) {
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

export function stoneWall(B, x0, x1, z, h = 0.7, seed = 1) {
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

export function leanTo(B, x, z, ry = 0) {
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

export function fascine(B, x, y, z, ry = 0, len = 1.6, seed = 1) {
  const r = rng(seed);
  const M = TM(x, y, z, { ry });
  B.cyl(twigMat(), 0.1, 0.1, len * 0.96, 0, 0.13, 0, { M, rz: Math.PI / 2, seg: 10, noEdge: true, hull: 0.03 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    B.cyl(twigMat(), 0.028, 0.034, len * (0.92 + r() * 0.18), (r() - 0.5) * 0.08, 0.13 + Math.sin(a) * 0.09, Math.cos(a) * 0.09, { M, rz: Math.PI / 2, seg: 6, noEdge: true });
  }
  for (const dx of [-len * 0.3, len * 0.3]) B.cyl('#c9a66a', 0.135, 0.135, 0.05, dx, 0.13, 0, { M, rz: Math.PI / 2, seg: 10 });
}

export function heatherBundle(B, x, y, z, ry = 0, seed = 1) {
  const r = rng(seed);
  const M = TM(x, y, z, { ry });
  B.cyl('#6e5442', 0.17, 0.17, 0.9, 0, 0.17, 0, { M, rz: Math.PI / 2, hull: 0.02, seg: 10 });
  for (let i = 0; i < 10; i++) {
    const a = r() * TAU;
    B.sph(i % 2 ? '#a0709a' : '#7c5570', 0.07, (r() - 0.5) * 0.8, 0.17 + Math.sin(a) * 0.16, Math.cos(a) * 0.16, { M, ws: 5, hs: 4, noEdge: true });
  }
  B.cyl('#c9a66a', 0.18, 0.18, 0.04, 0, 0.17, 0, { M, rz: Math.PI / 2, seg: 10 });
}

export function sleeperPile(B, x, z, ry = 0) {
  const M = TM(x, 0, z, { ry });
  for (let layer = 0; layer < 4; layer++) {
    for (let k = -1; k <= 1; k++) {
      if (layer % 2 === 0) B.box(sleeperMat(), 2.0, 0.14, 0.24, 0, 0.07 + layer * 0.14, k * 0.34, { M, hull: 0.01 });
      else B.box(sleeperMat(), 0.24, 0.14, 1.0, k * 0.7, 0.07 + layer * 0.14, 0, { M, hull: 0.01 });
    }
  }
}

export function signPost(B, x, y, z, mainLines, subLine, ry = 0, scale = 1, bg = '#efe2c0') {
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

export function railTrack(B, x0, x1, y, z, opts = {}) {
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

export function wovenHurdleGroup(w = 2.6, d = 1.35, h = 0.14) {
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

export function tarBarrelMesh(len = 1.0, rad = 0.34) {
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

export function makeTipperWagon() {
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
export function makeBurst(g, n, color, size, seed, o = {}) {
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

export function makeRing(g, x, y, z, rIn, rOut, color = '#55604f') {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(rIn, rOut, 28),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  g.add(m);
  return m;
}

export function buildRocket(regIn, sets) {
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

export function buildModernTrain() {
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

export function makeArrowMesh(color, len = 1.0) {
  const g = new THREE.Group();
  const B = new Batch();
  B.box(color, 0.16, len * 0.65, 0.12, 0, len * 0.32, 0, { hull: 0.018 });
  B.cyl(color, 0.01, 0.26, len * 0.42, 0, -len * 0.18, 0, { hull: 0.018, seg: 4, ry: Math.PI / 4 });
  g.add(B.build());
  return g;
}

// Ground, two tiers of moorland ridges, mist banks, a distant mill chimney, trees & snags
export function bogBase(g, B, cx, seed, opts = {}) {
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



export function barrelSet(B, x, z) {
  B.cyl('#a8713f', 0.27, 0.27, 0.85, x, 0.425, z, { hull: 0.022 });
  B.cyl('#b57c47', 0.31, 0.31, 0.4, x, 0.425, z);
  for (const yy of [0.14, 0.71]) B.cyl('#4d5559', 0.3, 0.3, 0.05, x, yy, z);
  B.cyl('#a8713f', 0.27, 0.27, 0.85, x + 0.62, 0.425, z + 0.2, { hull: 0.022 });
  for (const yy of [0.14, 0.71]) B.cyl('#4d5559', 0.3, 0.3, 0.05, x + 0.62, yy, z + 0.2);
  B.cyl('#8a5c36', 0.27, 0.27, 0.85, x + 0.3, 0.27, z + 0.7, { rx: Math.PI / 2, ry: 0.4, hull: 0.022 });
}


// Luminous atmospheric Lancashire moorland daylight (sunlit upper-left key + cool misty sky fill)
export const BOG_LIGHT = {
  key: '#fff0d2', keyI: 2.05, sky: '#cde4f5', gnd: '#7c785c', hemiI: 1.5, fog: '#d4e2df', dome: '#e8f3f7',
};

// A place's group, its batch and its people. regChar / regIn as in the old buildWorld.
export function makePlace() {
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

  return { g, B, chars, regChar, regIn };
}

// The shared character art sets, made once (on the first place built, as before).
let _sets = null;
export function charSets() {
  if (_sets) return _sets;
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
  _sets = { stephensonSet, gilesSet, surveyorSet, navvyA, navvyB, dirA, dirB, dirC };
  return _sets;
}
