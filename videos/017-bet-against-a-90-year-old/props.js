// 017's own props: the Arles townhouse (the hero building: plaster, louvred shutters, a wrought-iron balcony, a tiled
// roof with its genoise eave), the street furniture of a Provencal town, Jeanne Calment's bicycle, and the small story
// props: the monthly envelope, the key to the flat, birthday cakes, the cigarette and its ashtray, wall calendars.
// Everything is geometry and canvas textures made here; nothing is imported. Held props get the ink line.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, rng, signTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

const TAU = Math.PI * 2;
const HEAVY = F.HEAVY;
const shade = (hex, amt) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, amt); return '#' + c.getHexString(); };

// ---- textures ------------------------------------------------------------------------
// Lime plaster with soft mottling and a few patches where it has flaked.
export function stuccoTex(base = '#e2b77a', seed = 1, repeat = [1, 1]) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const v = r() < 0.5 ? '255,248,232' : '90,60,40';
      c.fillStyle = `rgba(${v},${0.025 + r() * 0.05})`;
      c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 40, 4 + r() * 24, r() * 3, 0, TAU); c.fill();
    }
    for (let i = 0; i < 5; i++) { // flaked patches showing stone
      const x = r() * w, y = r() * h;
      c.fillStyle = 'rgba(200,176,140,0.55)';
      c.beginPath(); c.ellipse(x, y, 10 + r() * 22, 6 + r() * 12, r() * 3, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(120,90,60,0.25)'; c.lineWidth = 2; c.stroke();
    }
  }, { repeat });
}
// Louvred shutter: a frame and slanted slats, painted.
const shutterCache = new Map();
function shutterTex(color) {
  if (!shutterCache.has(color)) shutterCache.set(color, canvasTex(128, 384, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    c.fillStyle = shade(color, -0.12);
    for (let y = 22; y < h - 22; y += 13) c.fillRect(12, y, w - 24, 5);
    c.fillStyle = shade(color, 0.07);
    for (let y = 22; y < h - 22; y += 13) c.fillRect(12, y + 5, w - 24, 2);
    c.strokeStyle = shade(color, -0.18); c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillRect(6, h / 2 - 4, w - 12, 8);
  }));
  return shutterCache.get(color);
}
// Canal roof tiles seen from above: columns of half-round tiles running down the slope.
const roofCache = new Map();
function roofTex(base, seed) {
  const k = base + seed;
  if (!roofCache.has(k)) {
    const r = rng(seed);
    roofCache.set(k, canvasTex(512, 512, (c, w, h) => {
      const cols = 16, cw = w / cols;
      for (let i = 0; i < cols; i++) for (let j = 0; j < 12; j++) {
        const col = shade(base, (r() - 0.5) * 0.12), x = i * cw, y = j * (h / 12);
        const g = c.createLinearGradient(x, 0, x + cw, 0);
        g.addColorStop(0, shade(col, -0.16)); g.addColorStop(0.45, shade(col, 0.08)); g.addColorStop(1, shade(col, -0.2));
        c.fillStyle = g; c.fillRect(x, y, cw, h / 12 + 1);
        c.fillStyle = 'rgba(40,20,12,0.28)'; c.fillRect(x, y + h / 12 - 4, cw, 4);
        if (r() < 0.12) { c.fillStyle = 'rgba(120,130,90,0.25)'; c.fillRect(x + 4, y + 6, cw - 8, h / 24); } // lichen
      }
    }, { repeat: [1, 1] }));
  }
  return roofCache.get(k);
}
// Round cobbles in a running pattern, with dark joints.
export function cobbleTex(seed = 1, repeat = [40, 6]) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#5e5652'; c.fillRect(0, 0, w, h);
    const s = 32;
    for (let y = 0; y < h + s; y += s * 0.82) for (let x = ((y / (s * 0.82)) % 2) * s * 0.5 - s; x < w + s; x += s) {
      const v = 120 + r() * 50, tint = r() * 14;
      c.fillStyle = `rgb(${v + tint},${v - 4},${v - 12 - tint})`;
      c.beginPath(); c.ellipse(x + (r() - 0.5) * 4, y + (r() - 0.5) * 4, s * 0.44, s * 0.36, r(), 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,250,240,0.16)';
      c.beginPath(); c.ellipse(x - 4, y - 5, s * 0.2, s * 0.13, 0, 0, TAU); c.fill();
    }
  }, { repeat });
}
// Pale limestone pavement slabs.
export function slabTex(seed = 1, repeat = [20, 2]) {
  const r = rng(seed);
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#b9ad9a'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 128) for (let y = 0; y < h; y += 128) {
      const v = 175 + r() * 30;
      c.fillStyle = `rgb(${v},${v - 8},${v - 22})`; c.fillRect(x + 2, y + 2, 124, 124);
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(90,80,70,${r() * 0.12})`; c.fillRect(x + r() * 120, y + r() * 120, 2 + r() * 6, 2 + r() * 4); }
    }
  }, { repeat });
}
// Terracotta hexagon floor tiles (tomettes).
export function tometteTex(seed = 1, repeat = [6, 6]) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#6a3424'; c.fillRect(0, 0, w, h);
    const R = 30, dx = R * Math.sqrt(3), dy = R * 1.5;
    for (let j = -1; j * dy < h + R; j++) for (let i = -1; i * dx < w + R; i++) {
      const x = i * dx + (j % 2 ? dx / 2 : 0), y = j * dy;
      const v = r() * 0.14 - 0.07;
      c.fillStyle = shade('#b0543a', v);
      c.beginPath();
      for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + (k * TAU) / 6; const px = x + Math.cos(a) * (R - 2), py = y + Math.sin(a) * (R - 2); k ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,230,200,0.08)'; c.beginPath(); c.arc(x - 6, y - 6, R * 0.4, 0, TAU); c.fill();
    }
  }, { repeat });
}
// A wall calendar: the year big on a red band, a month name, and a grid of days. ring: true adds a red ring on `day`.
export function calendarTex(year, month = 'JANVIER', { day = 0, band = '#b3322e' } = {}) {
  return canvasTex(384, 560, (c, w, h) => {
    c.fillStyle = '#f3ecda'; c.fillRect(0, 0, w, h);
    c.fillStyle = band; c.fillRect(0, 0, w, 170);
    c.fillStyle = '#fbf4e2'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `128px ${HEAVY}`; c.fillText(String(year), w / 2, 92);
    c.fillStyle = '#2a2430'; c.font = `44px ${HEAVY}`; c.fillText(month, w / 2, 214);
    for (let d = 0; d < 31; d++) {
      const x = 44 + (d % 7) * 49, y = 278 + Math.floor(d / 7) * 56;
      c.fillStyle = '#3b3542'; c.font = `30px ${HEAVY}`; c.fillText(String(d + 1), x, y);
      if (d + 1 === day) { c.strokeStyle = '#c2242a'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 24, 0, TAU); c.stroke(); }
    }
  });
}
// A wall calendar hung on a nail. Faces +z.
export function wallCalendar(year, month, o = {}) {
  const g = new THREE.Group();
  const page = F.card(calendarTex(year, month, o), 0.42, 0.62, { rough: 0.8 });
  page.position.z = 0.012;
  g.add(page, M(rbox(0.44, 0.04, 0.02, 0.006), brass(0.25), { at: [0, 0.3, 0.02], cast: false }), M(cyl(0.008, 0.02, 6), brass(0.2), { at: [0, 0.34, 0.012], rot: [Math.PI / 2, 0, 0], cast: false }));
  for (let i = 1; i < 4; i++) g.add(M(new THREE.PlaneGeometry(0.42, 0.62), matte('#e6dcc4', 0.9), { at: [0.004 * i, -0.004 * i, 0.012 - 0.003 * i], cast: false }));
  return g;
}

// ---- the townhouse ------------------------------------------------------------------------
// A Provencal townhouse facing +z, its front at z = 0, its ground floor from y = 0. Lime-plastered walls with stone
// quoins and string courses, tall windows with stone surrounds, louvred shutters (open against the wall, or closed),
// a two-row genoise eave of tile ends under a canal-tiled roof, a chimney, a gutter and downpipe. Options:
//   cols, floors, ground (ground floor height), storey, color, shutter, door (column of the front door, or -1),
//   balcony (floor index with a wrought-iron balcony across the middle window), shop: { label, color } (shop windows
//   on the ground floor), detail (false = a cheaper house for the background), closed (share of closed shutters)
// userData: { door: [x, y, z] (the doorstep), letterbox: [x, y, z], balcony: [x, y, z] (its floor, middle front),
//             windows: [[x, y, z] ...] (centres), H (eave height), w }
export function townhouse(o = {}) {
  const { w = 8, cols = 3, floors = 4, ground = 3.6, storey = 3.0, color = '#e2b77a', shutter = '#5f8aa0', seed = 1, door = 0, balcony = -1, shop = null, detail = true, closed = 0.25, roof = '#b8603c', depth = 8, name = null, number = null } = o;
  const r = rng(seed), g = new THREE.Group();
  const H = ground + storey * (floors - 1) + 0.5;
  const stone = matte('#e8dcc2', 0.75), stoneD = matte('#cdbd9e', 0.8);
  const plaster = mapped(stuccoTex(color, seed, [w / 4, H / 4]), 0.92);
  g.add(M(new THREE.BoxGeometry(w, H, depth), [plaster, plaster, plaster, plaster, plaster, plaster], { at: [0, H / 2, -depth / 2] }));
  // plinth, string courses, cornice, quoins
  g.add(M(rbox(w + 0.06, 0.6, 0.12, 0.02), stoneD, { at: [0, 0.3, 0.04] }));
  for (let f = 1; f < floors; f++) g.add(M(rbox(w + 0.04, 0.16, 0.12, 0.03), stone, { at: [0, ground + storey * (f - 1) - 0.02, 0.05] }));
  if (detail) for (const s of [-1, 1]) for (let y = 0.6, i = 0; y < H - 0.4; y += 0.42, i++) g.add(M(rbox(i % 2 ? 0.5 : 0.75, 0.38, 0.06, 0.02), i % 2 ? stone : stoneD, { at: [s * (w / 2 - (i % 2 ? 0.25 : 0.375)), y + 0.2, 0.03] }));
  // the genoise eave: two rows of round tile ends set in mortar, under the roof edge
  const eave = M(rbox(w + 0.5, 0.42, 0.5, 0.04), matte(shade(color, 0.05), 0.9), { at: [0, H + 0.08, 0.14] });
  g.add(eave);
  const tileEnd = cyl(0.09, 0.3, 10), terr = matte(roof, 0.7);
  const nEnd = Math.floor((w + 0.4) / 0.2);
  g.add(scatter(tileEnd, terr, nEnd * 2, (i, d) => { const row = i >= nEnd ? 1 : 0, k = i % nEnd; d.position.set(-w / 2 - 0.1 + (k + 0.5 + row * 0.5) * 0.2, H - 0.06 + row * 0.2, 0.32 + row * 0.08); d.rotation.x = Math.PI / 2; }, { cast: true }));
  // the roof: one canal-tiled slope up to the ridge, with ridge tiles, a chimney
  const slope = 4.6, rise = 1.7, len = Math.hypot(slope, rise);
  const rt = roofTex(roof, seed).clone(); rt.wrapS = rt.wrapT = THREE.RepeatWrapping; rt.repeat.set((w + 0.6) / 3.2, len / 3.2); rt.needsUpdate = true;
  const rf = M(new THREE.PlaneGeometry(w + 0.6, len), mapped(rt, 0.7, { side: THREE.DoubleSide }), { at: [0, H + 0.3 + rise / 2, 0.4 - slope / 2], rot: [-Math.PI / 2 + Math.atan2(rise, slope), 0, 0] });
  g.add(rf);
  g.add(M(cyl(0.15, w + 0.6, 10), terr, { at: [0, H + 0.32 + rise, 0.4 - slope], rot: [0, 0, Math.PI / 2] }));
  const chx = (r() - 0.5) * w * 0.6;
  g.add(M(rbox(0.7, 1.6, 0.6, 0.03), plaster, { at: [chx, H + rise + 0.6, 0.4 - slope * 0.8] }), M(rbox(0.85, 0.12, 0.75, 0.02), stone, { at: [chx, H + rise + 1.42, 0.4 - slope * 0.8] }));
  for (const s of [-0.16, 0.16]) g.add(M(cyl(0.09, 0.3, 10), terr, { at: [chx + s, H + rise + 1.6, 0.4 - slope * 0.8] }));
  // gutter along the eave and a downpipe at one end
  if (detail) {
    const zinc = steel(0.45), dpx = (r() < 0.5 ? -1 : 1) * (w / 2 - 0.16);
    g.add(M(cyl(0.07, w + 0.5, 10), zinc, { at: [0, H + 0.36, 0.48], rot: [0, 0, Math.PI / 2] }));
    g.add(M(pipe([[dpx, H + 0.36, 0.48], [dpx, H, 0.2], [dpx, H - 0.4, 0.12], [dpx, 0.3, 0.12], [dpx, 0.1, 0.26]], 0.05, 8, 40), zinc));
    for (let y = 1; y < H - 0.5; y += 2.2) g.add(M(cyl(0.065, 0.06, 10), zinc, { at: [dpx, y, 0.12] }));
  }

  const winW = 1.05, winH = 1.8, colX = (i) => -w / 2 + ((i + 0.5) * w) / cols;
  const sh = shutterTex(shutter), glassM = paint('#2c3a4c', { roughness: 0.08, clearcoat: 1 }), frameM = paint('#efe9dc', { roughness: 0.4 });
  const curtain = matte('#efe4cf', 0.95);
  const windows = [];
  const shutterPanel = (x, y, z, ry, hgt) => { const p = M(rbox(winW / 2, hgt, 0.04, 0.01, 1), mapped(sh, 0.5), { at: [x, y, z], rot: [0, ry, 0] }); g.add(p); return p; };
  function windowAt(x, y0, hgt = winH, shutters = true, isBalcony = false) {
    const cy = y0 + hgt / 2;
    windows.push([x, cy, 0]);
    // stone surround, sill, the glass with casement bars, a curtain behind half of it
    g.add(M(rbox(winW + 0.3, 0.16, 0.1, 0.02), stone, { at: [x, y0 + hgt + 0.08, 0.05] }));
    if (!isBalcony) g.add(M(rbox(winW + 0.36, 0.1, 0.24, 0.02), stone, { at: [x, y0 - 0.05, 0.1] }));
    for (const s of [-1, 1]) g.add(M(rbox(0.14, hgt, 0.08, 0.02), stone, { at: [x + s * (winW / 2 + 0.07), cy, 0.04] }));
    g.add(M(new THREE.PlaneGeometry(winW, hgt), glassM, { at: [x, cy, 0.012], cast: false }));
    g.add(M(new THREE.PlaneGeometry(winW * 0.42, hgt * 0.86), curtain, { at: [x + (r() < 0.5 ? -1 : 1) * winW * 0.25, cy, 0.018], cast: false }));
    if (detail) {
      g.add(M(rbox(0.05, hgt, 0.03, 0.01, 1), frameM, { at: [x, cy, 0.03] }));
      for (let k = 1; k < 4; k++) g.add(M(rbox(winW, 0.035, 0.025, 0.01, 1), frameM, { at: [x, y0 + (hgt * k) / 4, 0.03] }));
      for (const s of [-1, 1]) g.add(M(rbox(0.05, hgt, 0.03, 0.01, 1), frameM, { at: [x + s * (winW / 2 - 0.02), cy, 0.03] }));
    }
    if (!shutters) return;
    if (r() < closed) { // closed: both leaves across the opening
      for (const s of [-1, 1]) shutterPanel(x + s * winW / 4, cy, 0.07, 0, hgt);
    } else { // open: folded back flat against the wall either side, on pins
      for (const s of [-1, 1]) {
        shutterPanel(x + s * (winW / 2 + 0.17 + winW / 4), cy, 0.04, 0, hgt);
        if (detail) for (const y of [y0 + 0.3, y0 + hgt - 0.3]) g.add(M(cyl(0.022, 0.08, 6), iron(), { at: [x + s * (winW / 2 + 0.12), y, 0.06], rot: [Math.PI / 2, 0, 0], cast: false }));
        if (detail) g.add(M(new THREE.TorusGeometry(0.04, 0.012, 6, 10), iron(), { at: [x + s * (winW + 0.5), y0 + hgt * 0.5, 0.05], cast: false })); // shutter catch
      }
    }
  }
  // upper floors
  let balconyAt = null;
  for (let f = 1; f < floors; f++) {
    const y0 = ground + storey * (f - 1) + 0.45;
    for (let i = 0; i < cols; i++) {
      const isB = f === balcony && i === Math.floor(cols / 2);
      windowAt(colX(i), isB ? y0 - 0.45 : y0, isB ? winH + 0.45 : winH * (f === floors - 1 ? 0.82 : 1), true, isB);
      if (isB) balconyAt = [colX(i), y0 - 0.45, 0];
    }
  }
  // ground floor: the door, shop windows or small barred windows
  let doorAt = null, letterbox = null;
  for (let i = 0; i < cols; i++) {
    const x = colX(i);
    if (i === door) {
      const dw = 1.3, dh = 2.4, top = dh + 0.17 + dw / 2;
      for (const s of [-1, 1]) g.add(M(rbox(0.26, top + 0.1, 0.16, 0.03), stone, { at: [x + s * (dw / 2 + 0.13), (top + 0.1) / 2, 0.08] }));
      g.add(M(rbox(dw + 0.62, 0.26, 0.16, 0.03), stone, { at: [x, top + 0.2, 0.08] }));
      g.add(M(rbox(0.22, 0.3, 0.18, 0.03), stoneD, { at: [x, top + 0.18, 0.1] })); // keystone
      const leafM = paint(o.doorColor || '#2f5a4a', { roughness: 0.35 });
      for (const s of [-1, 1]) {
        g.add(M(rbox(dw / 2 - 0.02, dh - 0.05, 0.05, 0.01), leafM, { at: [x + s * dw / 4, dh / 2 + 0.17, 0.035] }));
        for (const yy of [0.75, 1.85]) g.add(M(rbox(dw / 2 - 0.2, 0.75, 0.03, 0.01), paint(shade(o.doorColor || '#2f5a4a', -0.05), { roughness: 0.35 }), { at: [x + s * dw / 4, yy, 0.07] }));
        g.add(M(new THREE.SphereGeometry(0.045, 12, 8), brass(0.18), { at: [x + s * 0.09, 1.2, 0.1] }));
      }
      // fanlight with iron spokes, a stone step, a brass knocker, the house number
      const fan = new THREE.Group();
      fan.add(M(new THREE.CircleGeometry(dw / 2, 24, 0, Math.PI), glassM, { cast: false }));
      for (let k = 1; k < 6; k++) { const a = (k * Math.PI) / 6; fan.add(M(cyl(0.012, dw / 2, 4), iron(), { at: [Math.cos(a) * dw / 4, Math.sin(a) * dw / 4, 0.01], rot: [0, 0, a - Math.PI / 2], cast: false })); }
      fan.position.set(x, dh + 0.17, 0.02);
      g.add(fan);
      g.add(M(rbox(dw + 0.6, 0.17, 0.5, 0.02), stoneD, { at: [x, 0.085, 0.25] }));
      g.add(M(new THREE.TorusGeometry(0.07, 0.016, 8, 16), brass(0.18), { at: [x + 0.32, 1.55, 0.1] }));
      if (number) g.add(M(new THREE.PlaneGeometry(0.28, 0.2), mapped(signTex([String(number)], { w: 128, h: 96, bg: '#1d4f8a', fg: '#f4efe2', border: '#f4efe2' }), 0.4), { at: [x + dw / 2 + 0.45, 2.3, 0.02], cast: false }));
      // letterbox beside the door: a brass plate with a slot and a name card
      const lb = new THREE.Group();
      lb.add(M(rbox(0.36, 0.22, 0.05, 0.01), brass(0.22)), M(rbox(0.24, 0.03, 0.02, 0.006), matte('#1a1418', 0.6), { at: [0, 0.04, 0.026], cast: false }));
      if (name) lb.add(M(new THREE.PlaneGeometry(0.26, 0.07), mapped(signTex([name], { w: 256, h: 64, bg: '#f4efe2', border: null }), 0.6), { at: [0, -0.05, 0.027], cast: false }));
      lb.position.set(x + dw / 2 + 0.45, 1.15, 0.03);
      g.add(lb);
      doorAt = [x, 0.17, 0.5];
      letterbox = [x + dw / 2 + 0.45, 1.19, 0.06];
    } else if (shop) {
      const sw = w / cols - 0.5;
      g.add(M(rbox(sw + 0.2, 2.9, 0.06, 0.02), paint(shop.color || '#7a2f2b', { roughness: 0.4 }), { at: [x, 1.6, 0.0] }));
      g.add(M(new THREE.PlaneGeometry(sw - 0.3, 1.9), new THREE.MeshPhysicalMaterial({ color: '#f4d79a', emissive: new THREE.Color('#e8b06a'), emissiveIntensity: shop.lit ?? 0.35, roughness: 0.1, clearcoat: 1 }), { at: [x, 1.45, 0.04], cast: false }));
      for (let k = 1; k < 3; k++) g.add(M(rbox(0.05, 1.9, 0.04, 0.01, 1), paint(shop.color || '#7a2f2b'), { at: [x - (sw - 0.3) / 2 + ((sw - 0.3) * k) / 3, 1.45, 0.06] }));
      if (shop.label) g.add(M(new THREE.PlaneGeometry(sw, 0.42), mapped(signTex([shop.label], { w: 512, h: 96, bg: shop.color || '#7a2f2b', fg: '#f6e7c0', border: null, pad: 0.16 }), 0.4), { at: [x, 2.82, 0.04], cast: false }));
    } else {
      windowAt(x, 1.1, 1.4, detail);
      if (detail) for (let k = 0; k < 5; k++) g.add(M(cyl(0.014, 1.4, 6), iron(), { at: [x - 0.4 + k * 0.2, 1.8, 0.1] }));
    }
  }
  // the balcony: a stone slab on two corbels, a wrought-iron rail with curls, pots of geraniums
  if (balconyAt) {
    const [bx, by] = balconyAt, bw = winW + 1.5;
    g.add(M(rbox(bw, 0.16, 0.9, 0.03), stone, { at: [bx, by - 0.08, 0.45] }));
    for (const s of [-1, 1]) g.add(M(rbox(0.22, 0.5, 0.6, 0.04), stoneD, { at: [bx + s * (bw / 2 - 0.3), by - 0.4, 0.3] }));
    const im = iron(0.45);
    const railY = by + 1.0;
    g.add(M(cyl(0.025, bw, 8), im, { at: [bx, railY, 0.86], rot: [0, 0, Math.PI / 2] }), M(cyl(0.018, bw, 8), im, { at: [bx, by + 0.1, 0.86], rot: [0, 0, Math.PI / 2] }));
    for (const s of [-1, 1]) {
      g.add(M(cyl(0.025, 0.86, 8), im, { at: [bx + s * bw / 2, railY, 0.43], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.018, 0.86, 8), im, { at: [bx + s * bw / 2, by + 0.1, 0.43], rot: [Math.PI / 2, 0, 0] }));
      for (let k = 0; k < 4; k++) g.add(M(cyl(0.014, 0.9, 6), im, { at: [bx + s * bw / 2, by + 0.55, 0.1 + k * 0.22] }));
    }
    const nb = Math.round(bw / 0.12);
    g.add(scatter(cyl(0.012, 0.9, 6), im, nb, (i, d) => { d.position.set(bx - bw / 2 + (i + 0.5) * (bw / nb), by + 0.55, 0.86); }, { cast: true }));
    if (detail) for (let k = 0; k < 6; k++) { // curls along the top
      const c2 = M(new THREE.TorusGeometry(0.09, 0.012, 6, 16, Math.PI * 1.6), im, { at: [bx - bw / 2 + 0.2 + (k * (bw - 0.4)) / 5, railY - 0.14, 0.86], rot: [0, 0, k * 1.3] });
      g.add(c2);
    }
    const potM = paint('#b5603c', { roughness: 0.55 });
    for (const s of [-0.62, 0.62, 0.9]) {
      const pot = G(M(lathe([[0, 0], [0.12, 0], [0.16, 0.24], [0.17, 0.26], [0, 0.26]], 16), potM));
      for (let k = 0; k < 7; k++) pot.add(M(new THREE.IcosahedronGeometry(0.07 + r() * 0.03, 0), matte(k % 3 ? '#4f8a3c' : '#d9342c', 0.8), { at: [(r() - 0.5) * 0.22, 0.3 + r() * 0.14, (r() - 0.5) * 0.18] }));
      pot.position.set(bx + s * bw * 0.4, by, 0.66);
      g.add(pot);
    }
    balconyAt = [bx, by, 0.5];
  }
  // a wall lantern on a curled bracket
  if (detail && o.lantern !== false) {
    const lx = doorAt ? doorAt[0] + 1.1 : 0;
    g.add(M(pipe([[lx, 3.1, 0.02], [lx, 3.1, 0.42], [lx, 2.95, 0.5]], 0.025, 6, 12), iron()));
    const lan = G(M(rbox(0.26, 0.04, 0.26, 0.01), iron(), { at: [0, 0.2, 0] }), M(new THREE.ConeGeometry(0.2, 0.16, 4), iron(), { at: [0, 0.3, 0], rot: [0, Math.PI / 4, 0] }), M(rbox(0.2, 0.3, 0.2, 0.01), glass('#ffe9b8', 0.5), { at: [0, 0.03, 0] }), M(rbox(0.22, 0.03, 0.22, 0.01), iron(), { at: [0, -0.13, 0] }));
    const bulb = M(new THREE.SphereGeometry(0.06, 10, 8), o.lit ? glow('#ffd690', 2.4) : matte('#f3e7c6', 0.4), { at: [0, 0.03, 0], cast: false });
    lan.add(bulb);
    lan.position.set(lx, 2.75, 0.5);
    g.add(lan);
    g.userData.lantern = [lx, 2.78, 0.5];
  }
  g.userData = { ...g.userData, door: doorAt, letterbox, balcony: balconyAt, windows, H, w };
  return g;
}

// ---- street furniture ----------------------------------------------------------------
// A plane tree: a pale mottled trunk that forks, and a broad canopy of leaf clumps.
let barkTex = null;
export function planeTree(h = 9, seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  if (!barkTex) barkTex = canvasTex(256, 512, (c, w, hh) => {
    const q = rng(77);
    c.fillStyle = '#b8b094'; c.fillRect(0, 0, w, hh);
    for (let i = 0; i < 90; i++) { c.fillStyle = ['#8f8a6c', '#d6cfb4', '#a39d7e', '#6f6c56'][i % 4]; c.beginPath(); c.ellipse(q() * w, q() * hh, 10 + q() * 26, 14 + q() * 40, q() * 3, 0, TAU); c.fill(); }
  });
  const bark = mapped(barkTex, 0.85);
  g.add(M(cyl(0.32, h * 0.45, 12, 0.22), bark, { at: [0, h * 0.225, 0] }));
  for (const s of [-1, 1]) g.add(M(pipe([[0, h * 0.4, 0], [s * 0.6, h * 0.55, 0.1 * s], [s * 1.3, h * 0.68, 0.2]], 0.16, 8, 12), bark));
  const greens = ['#6f9a48', '#86ad52', '#5a8a3e', '#9cbc5c'];
  for (let i = 0; i < 14; i++) {
    const s = h * (0.13 + r() * 0.08);
    g.add(M(new THREE.IcosahedronGeometry(s, 1), new THREE.MeshStandardMaterial({ color: greens[i % 4], roughness: 0.95, flatShading: true }), { at: [(r() - 0.5) * h * 0.55, h * (0.66 + r() * 0.28), (r() - 0.5) * h * 0.4] }));
  }
  // an iron grate round its foot
  g.add(M(new THREE.RingGeometry(0.35, 0.8, 24), iron(0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.02, 0], cast: false }));
  return g;
}
// A cast-iron lamp post with a lantern top.
export function lampPost(h = 4, lit = false) {
  const g = new THREE.Group(), im = iron(0.4);
  g.add(M(lathe([[0, 0], [0.2, 0], [0.2, 0.12], [0.12, 0.3], [0.08, 0.6], [0.06, h - 0.4], [0.09, h - 0.3], [0, h - 0.3]], 14), im));
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.16, 0.02, 6, 14, Math.PI), im, { at: [s * 0.16, h - 0.65, 0], rot: [0, 0, s > 0 ? Math.PI : 0] }));
  g.add(M(rbox(0.36, 0.05, 0.36, 0.01), im, { at: [0, h - 0.28, 0] }), M(rbox(0.3, 0.42, 0.3, 0.01), glass('#ffe9b8', 0.5), { at: [0, h - 0.04, 0] }), M(new THREE.ConeGeometry(0.28, 0.24, 4), im, { at: [0, h + 0.3, 0], rot: [0, Math.PI / 4, 0] }), M(new THREE.SphereGeometry(0.05, 8, 6), brass(0.2), { at: [0, h + 0.45, 0] }));
  g.add(M(new THREE.SphereGeometry(0.09, 10, 8), lit ? glow('#ffd690', 2.6) : matte('#f3e7c6', 0.4), { at: [0, h - 0.04, 0], cast: false }));
  return g;
}
// A French yellow post box on a short post: rounded top, a slot with a lip, a collection-times plate.
export function postBox() {
  const g = new THREE.Group(), y = paint('#f2c230', { roughness: 0.3 });
  g.add(M(cyl(0.06, 0.8, 10), iron(0.4), { at: [0, 0.4, 0] }));
  g.add(M(rbox(0.5, 0.62, 0.36, 0.06), y, { at: [0, 1.1, 0] }), M(cyl(0.18, 0.5, 20, 0.18), y, { at: [0, 1.41, 0], rot: [0, 0, Math.PI / 2], scale: [1, 1, 1] }));
  g.add(M(rbox(0.3, 0.04, 0.05, 0.01), matte('#1c1a20', 0.6), { at: [0, 1.3, 0.18] }), M(rbox(0.34, 0.03, 0.08, 0.01), y, { at: [0, 1.33, 0.2] }));
  g.add(M(new THREE.PlaneGeometry(0.3, 0.16), mapped(signTex(['LETTRES'], { w: 256, h: 96, bg: '#1d4f8a', fg: '#f4efe2', border: null }), 0.5), { at: [0, 1.0, 0.181], cast: false }));
  g.add(M(rbox(0.12, 0.08, 0.02, 0.01), steel(0.3), { at: [0.12, 0.88, 0.18] }));
  g.userData.slot = [0, 1.31, 0.22];
  return g;
}
// A bistro table (marble top, iron foot) and a rattan bistro chair.
export function bistroTable() {
  return G(M(cyl(0.32, 0.03, 24), paint('#eae4d8', { roughness: 0.25 }), { at: [0, 0.74, 0] }), M(cyl(0.025, 0.72, 8), iron(0.4), { at: [0, 0.37, 0] }), M(cyl(0.2, 0.03, 16), iron(0.4), { at: [0, 0.015, 0] }));
}
export function bistroChair(color = '#c4572e') {
  const g = new THREE.Group(), fr = iron(0.4), seat = paint(color, { roughness: 0.4 });
  g.add(M(rbox(0.42, 0.04, 0.4, 0.02), seat, { at: [0, 0.46, 0] }));
  for (const [x, z] of [[-0.18, 0.17], [0.18, 0.17], [-0.18, -0.17], [0.18, -0.17]]) g.add(M(cyl(0.015, 0.46, 6), fr, { at: [x, 0.23, z] }));
  g.add(M(pipe([[-0.19, 0.46, -0.18], [-0.2, 0.75, -0.22], [0, 0.85, -0.24], [0.2, 0.75, -0.22], [0.19, 0.46, -0.18]], 0.016, 6, 20), fr));
  for (const y of [0.62, 0.74]) g.add(M(rbox(0.36, 0.05, 0.02, 0.01), seat, { at: [0, y, -0.225] }));
  return g;
}
// A striped shop awning, sloping out from the wall (facing +z), with a scalloped valance.
export function awning(w = 4, out = 1.6, colors = ['#c44140', '#f3ecda']) {
  const tex = canvasTex(512, 64, (c, W, H) => { for (let i = 0; i < 16; i++) { c.fillStyle = colors[i % 2]; c.fillRect((i * W) / 16, 0, W / 16 + 1, H); } });
  const g = new THREE.Group(), m = mapped(tex, 0.8, { side: THREE.DoubleSide });
  g.add(M(new THREE.PlaneGeometry(w, out), m, { at: [0, -out * 0.25, out / 2], rot: [Math.PI / 2 - 0.5, 0, 0] }));
  const val = new THREE.Shape();
  val.moveTo(-w / 2, 0); val.lineTo(w / 2, 0); val.lineTo(w / 2, -0.22);
  for (let i = 16; i > 0; i--) { const x1 = -w / 2 + ((i - 1) * w) / 16; val.quadraticCurveTo(x1 + w / 32, -0.34, x1, -0.22); }
  val.closePath();
  const vg = new THREE.ShapeGeometry(val);
  const uv = vg.attributes.uv, p = vg.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, 0.5);
  g.add(M(vg, m, { at: [0, -out * 0.48, out * 0.88] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.016, out, 6), iron(0.4), { at: [s * (w / 2 - 0.05), -out * 0.25, out / 2], rot: [Math.PI / 2 - 0.5, 0, 0] }));
  return g;
}
// The diamond TABAC sign on a bracket.
export function tabacSign() {
  const g = new THREE.Group();
  g.add(M(pipe([[0, 0, 0], [0, 0, 0.5]], 0.02, 6, 3), iron()));
  const d = M(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 4), paint('#c22d2a', { roughness: 0.3 }), { at: [0, -0.35, 0.5], rot: [0, 0, Math.PI / 2] });
  d.rotation.set(0, 0, 0);
  g.add(M(rbox(0.12, 0.62, 0.42, 0.04), paint('#c22d2a', { roughness: 0.3 }), { at: [0, -0.36, 0.5], rot: [Math.PI / 4, 0, 0], scale: [1, 1, 1] }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(0.42, 0.18), mapped(signTex(['TABAC'], { w: 256, h: 96, bg: '#c22d2a', fg: '#f6e7c0', border: null }), 0.4), { at: [s * 0.062, -0.36, 0.5], rot: [0, s * Math.PI / 2, 0], cast: false }));
  return g;
}
// A short iron bollard.
export const bollard = () => G(M(lathe([[0, 0], [0.1, 0], [0.09, 0.6], [0.11, 0.66], [0.07, 0.74], [0, 0.78]], 12), iron(0.45)));
// A blue enamel street plate.
export const streetPlate = (text) => G(M(rbox(1.1, 0.36, 0.03, 0.02), paint('#1d4f8a', { roughness: 0.25 })), M(new THREE.PlaneGeometry(1.0, 0.28), mapped(signTex([text], { w: 512, h: 144, bg: '#1d4f8a', fg: '#f4efe2', border: '#f4efe2' }), 0.3), { at: [0, 0, 0.017], cast: false }));
// A flower pot with a cypress-shaped shrub or a round bush.
export function planter(kind = 'round', seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  g.add(M(lathe([[0, 0], [0.24, 0], [0.32, 0.5], [0.35, 0.54], [0, 0.54]], 18), paint('#b5603c', { roughness: 0.55 })));
  if (kind === 'cypress') g.add(M(new THREE.ConeGeometry(0.28, 1.8, 10), matte('#3f6a3a', 0.95, { flatShading: true }), { at: [0, 1.45, 0] }));
  else for (let i = 0; i < 6; i++) g.add(M(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshStandardMaterial({ color: ['#5a8a3e', '#6f9a48'][i % 2], roughness: 0.95, flatShading: true }), { at: [(r() - 0.5) * 0.3, 0.7 + r() * 0.25, (r() - 0.5) * 0.3] }));
  return g;
}
// Christmas lights strung between two points: a sagging wire with bulbs that glow (red, gold, green, white).
export function stringLights(a, b, n = 18, sag = 0.6, lit = 1) {
  const g = new THREE.Group(), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mid = A.clone().lerp(B, 0.5);
  mid.y -= sag;
  const curve = new THREE.QuadraticBezierCurve3(A, mid, B);
  g.add(M(new THREE.TubeGeometry(curve, 24, 0.012, 4, false), matte('#1c1a20', 0.6), { cast: false }));
  const cols = ['#ff5a4a', '#ffd25a', '#5ae08a', '#fff2d6'];
  for (let i = 1; i < n; i++) { const p = curve.getPoint(i / n); g.add(M(new THREE.SphereGeometry(0.07, 8, 6), glow(cols[i % 4], 2.2 * lit), { at: [p.x, p.y - 0.08, p.z], cast: false, scale: [1, 1.3, 1] })); }
  return g;
}
// A Christmas wreath with a red bow, for a door (faces +z).
export function wreath(r0 = 0.32) {
  const g = new THREE.Group(), q = rng(5);
  g.add(M(new THREE.TorusGeometry(r0, r0 * 0.28, 10, 28), matte('#2f6a38', 0.9, { flatShading: true })));
  for (let i = 0; i < 14; i++) { const a = q() * TAU; g.add(M(new THREE.SphereGeometry(0.035, 8, 6), paint('#d02a2a'), { at: [Math.cos(a) * r0, Math.sin(a) * r0, r0 * 0.25] })); }
  g.add(M(new THREE.SphereGeometry(0.08, 10, 8), paint('#c22d2a'), { at: [0, -r0, r0 * 0.3], scale: [1.8, 1, 0.6] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.07, 0.26, 0.02, 0.01), paint('#c22d2a'), { at: [s * 0.07, -r0 - 0.16, r0 * 0.3], rot: [0, 0, s * 0.3] }));
  return g;
}
// A small dressed fir in a tub.
export function xmasTree(h = 1.8, seed = 3) {
  const g = new THREE.Group(), q = rng(seed);
  g.add(M(lathe([[0, 0], [0.26, 0], [0.3, 0.32], [0, 0.32]], 14), paint('#7a3b34', { roughness: 0.4 })));
  for (let i = 0; i < 4; i++) g.add(M(new THREE.ConeGeometry(h * (0.34 - i * 0.07), h * 0.36, 10), matte('#2e6a3a', 0.9, { flatShading: true }), { at: [0, 0.32 + h * (0.18 + i * 0.19), 0] }));
  const cols = ['#d02a2a', '#f2c230', '#3f7fd0', '#f4efe2'];
  for (let i = 0; i < 16; i++) { const y = 0.45 + q() * h * 0.7, rr = h * 0.3 * (1 - (y - 0.32) / (h * 0.9)) + 0.03, a = q() * TAU; g.add(M(new THREE.SphereGeometry(0.045, 8, 6), i % 3 ? paint(cols[i % 4]) : glow(cols[i % 4], 2), { at: [Math.cos(a) * rr, y, Math.sin(a) * rr] })); }
  g.add(M(new THREE.OctahedronGeometry(0.09), glow('#ffd25a', 2.4), { at: [0, 0.32 + h * 0.92, 0] }));
  return g;
}

// ---- the bicycle --------------------------------------------------------------------
// A lady's step-through bicycle facing +z: tyres, chrome rims and spokes, a sloping frame, mudguards, a leather saddle,
// swept-back bars, a bell, a lamp, a wicker basket (with a baguette and flowers) and a rear rack.
// userData: { wheels: [rear, front], crank, r (wheel radius), seat, bars, crankAt, crankR }   all in bike space.
export function bicycle({ color = '#2f7f6f' } = {}) {
  const g = new THREE.Group(), frame = paint(color, { roughness: 0.28 }), chrome = steel(0.18), R = 0.34;
  const RZ = -0.48, FZ = 0.6, CZ = 0.04, CY = 0.3;
  const wheels = [RZ, FZ].map((z) => {
    const w = new THREE.Group();
    w.add(M(new THREE.TorusGeometry(R, 0.028, 8, 36), matte('#1c1a20', 0.7), { rot: [0, Math.PI / 2, 0] }));
    w.add(M(new THREE.TorusGeometry(R - 0.03, 0.01, 6, 36), chrome, { rot: [0, Math.PI / 2, 0], cast: false }));
    w.add(scatter(cyl(0.003, R * 2 - 0.06, 3), chrome, 12, (i, d) => { d.rotation.x = (i * Math.PI) / 12; }, { cast: false }));
    w.add(M(cyl(0.03, 0.08, 10), chrome, { rot: [0, 0, Math.PI / 2] }));
    w.position.set(0, R, z);
    g.add(w);
    return w;
  });
  const P = (z, y) => new THREE.Vector3(0, y, z);
  // step-through frame: a low curved down tube, the seat tube, the stays, the fork, the head tube
  g.add(M(pipe([P(0.48, 0.86), P(0.3, 0.55), P(0.12, 0.34), P(CZ, CY)], 0.025, 8, 20), frame));
  g.add(M(pipe([P(0.46, 0.8), P(0.25, 0.62), P(0.0, 0.52), P(-0.08, 0.55)], 0.02, 8, 20), frame));
  g.add(M(pipe([P(CZ, CY), P(-0.04, 0.5), P(-0.09, 0.66)], 0.024, 8, 12), frame));
  for (const x of [-0.05, 0.05]) {
    g.add(M(pipe([P(CZ, CY).setX(x * 0.6), P(RZ, R).setX(x)], 0.013, 6, 6), frame));
    g.add(M(pipe([P(-0.07, 0.62).setX(x * 0.5), P(RZ, R).setX(x)], 0.012, 6, 6), frame));
    g.add(M(pipe([P(0.5, 0.82).setX(x * 0.4), P(0.56, 0.55).setX(x), P(FZ, R).setX(x)], 0.014, 6, 10), chrome));
  }
  g.add(M(cyl(0.03, 0.2, 10), frame, { at: [0, 0.86, 0.48], rot: [-0.3, 0, 0] }));
  // mudguards
  for (const z of [RZ, FZ]) g.add(M(new THREE.TorusGeometry(R + 0.05, 0.03, 6, 20, Math.PI * 0.8), frame, { at: [0, R, z], rot: [0, Math.PI / 2, z > 0 ? Math.PI * 0.55 : Math.PI * 0.65], scale: [1, 1, 1.6] }));
  // chainring, chain, cranks and pedals (turned by userData.crank)
  g.add(M(new THREE.TorusGeometry(0.1, 0.012, 6, 20), brass(0.3), { at: [-0.06, CY, CZ], rot: [0, Math.PI / 2, 0] }));
  for (const y of [-0.09, 0.09]) g.add(M(cyl(0.006, Math.abs(RZ - CZ), 4), matte('#2a2830', 0.5), { at: [-0.06, CY + y * 0.7 + (R - CY) * 0.5, (RZ + CZ) / 2], rot: [Math.PI / 2, 0, 0], cast: false }));
  const crank = new THREE.Group();
  crank.position.set(0, CY, CZ);
  for (const s of [-1, 1]) {
    crank.add(M(rbox(0.02, 0.14, 0.03, 0.008), chrome, { at: [s * 0.08, -s * 0.06, 0] }));
    crank.add(M(rbox(0.1, 0.02, 0.06, 0.008), matte('#1c1a20', 0.6), { at: [s * 0.13, -s * 0.12, 0] }));
  }
  g.add(crank);
  // saddle, post, bars, grips, bell, lamp
  g.add(M(cyl(0.012, 0.1, 6), chrome, { at: [0, 0.64, -0.1] }));
  g.add(M(rbox(0.17, 0.06, 0.26, 0.03), matte('#5a3420', 0.55), { at: [0, 0.71, -0.1] }));
  for (const x of [-0.05, 0.05]) g.add(M(new THREE.TorusGeometry(0.03, 0.006, 4, 10), chrome, { at: [x, 0.67, -0.2], rot: [0, Math.PI / 2, 0] }));
  g.add(M(pipe([[-0.27, 1.02, 0.36], [-0.2, 1.03, 0.44], [0, 1.0, 0.5], [0.2, 1.03, 0.44], [0.27, 1.02, 0.36]], 0.014, 6, 20), chrome));
  for (const s of [-1, 1]) g.add(M(cyl(0.022, 0.1, 8), matte('#efe4cc', 0.6), { at: [s * 0.27, 1.02, 0.34], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.SphereGeometry(0.03, 10, 8, 0, TAU, 0, Math.PI / 2), brass(0.15), { at: [0.14, 1.04, 0.46] }));
  g.add(M(cyl(0.05, 0.08, 12, 0.04), chrome, { at: [0, 0.82, 0.66], rot: [Math.PI / 2, 0, 0] }), M(new THREE.CircleGeometry(0.04, 12), glow('#fff2c8', 1.2), { at: [0, 0.82, 0.705], cast: false }));
  // the basket, with a baguette and a few flowers
  const wick = canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#b08a52'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a5a34'; c.lineWidth = 3; for (let x = 0; x < w; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 4; y < h; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 2); c.stroke(); } }, { repeat: [3, 1] });
  g.add(M(cyl(0.16, 0.2, 16, 0.13), mapped(wick, 0.85, { side: THREE.DoubleSide }), { at: [0, 0.88, 0.74], scale: [1.2, 1, 1] }));
  g.add(M(cyl(0.035, 0.5, 8), matte('#d9a35a', 0.7), { at: [-0.05, 1.02, 0.72], rot: [0.5, 0, 0.3] }));
  for (let i = 0; i < 4; i++) g.add(M(new THREE.SphereGeometry(0.035, 8, 6), matte(['#8a5ac4', '#f2c230', '#d9342c', '#f4efe2'][i], 0.7), { at: [0.06 + (i % 2) * 0.05, 1.03 + i * 0.015, 0.7 + (i - 1.5) * 0.04] }));
  // rear rack
  g.add(M(rbox(0.16, 0.015, 0.36, 0.006), chrome, { at: [0, 0.74, RZ + 0.08] }));
  for (const x of [-0.07, 0.07]) g.add(M(cyl(0.008, 0.42, 6), chrome, { at: [x, 0.54, RZ + 0.02], rot: [0.25, 0, 0] }));
  g.userData = { wheels, crank, r: R, seat: 0.75, bars: [0.27, 1.02, 0.34], crankAt: [CY, CZ], crankR: 0.12 };
  return g;
}

// ---- small story props (held ones get the ink line) ----------------------------------
// The monthly envelope: cream paper, the flap, a stamp, the address in ink.
const envTex = canvasTex(256, 160, (c, w, h) => {
  c.fillStyle = '#f1e7cf'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#c2242a'; c.fillRect(w - 52, 12, 36, 42); c.strokeStyle = '#f1e7cf'; c.lineWidth = 3; c.setLineDash([4, 3]); c.strokeRect(w - 50, 14, 32, 38); c.setLineDash([]);
  c.strokeStyle = '#2a2430'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(60, 88); c.bezierCurveTo(80, 80, 110, 96, 150, 86); c.stroke();
  c.beginPath(); c.moveTo(60, 112); c.bezierCurveTo(90, 106, 120, 118, 180, 110); c.stroke();
  c.fillStyle = '#2a2430'; c.font = `22px ${HEAVY}`; c.fillText('Mme CALMENT', 56, 70);
});
const envBack = canvasTex(256, 160, (c, w, h) => {
  c.fillStyle = '#ebe0c6'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(90,70,50,0.6)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(w / 2, h * 0.58); c.lineTo(w, 0); c.stroke();
  c.beginPath(); c.moveTo(0, h); c.lineTo(w * 0.42, h * 0.5); c.moveTo(w, h); c.lineTo(w * 0.58, h * 0.5); c.stroke();
});
export function envelope({ inked = true, s = 1 } = {}) {
  const m = M(new THREE.BoxGeometry(0.24 * s, 0.006 * s, 0.15 * s), [matte('#e6dcc2', 0.85), matte('#e6dcc2', 0.85), mapped(envTex, 0.8), mapped(envBack, 0.8), matte('#e6dcc2', 0.85), matte('#e6dcc2', 0.85)]);
  return inked ? ink(m, 0.006 * s) : m;
}
// Many envelopes in one draw: an InstancedMesh whose count and places the caller sets. Faces up.
export function envelopePile(n) {
  const geo = new THREE.BoxGeometry(0.24, 0.008, 0.15);
  const im = new THREE.InstancedMesh(geo, [matte('#e6dcc2', 0.85), matte('#e6dcc2', 0.85), mapped(envTex, 0.8), mapped(envBack, 0.8), matte('#e6dcc2', 0.85), matte('#e6dcc2', 0.85)], n);
  im.castShadow = im.receiveShadow = true;
  im.count = 0;
  return im;
}
// The key to the flat: a big brass key with a paper tag on a string.
export function flatKey() {
  const g = new THREE.Group(), b = brass(0.16);
  g.add(ink(M(new THREE.TorusGeometry(0.035, 0.012, 8, 16), b), 0.006));
  g.add(ink(M(cyl(0.008, 0.16, 8), b, { at: [0, -0.115, 0] }), 0.005));
  g.add(ink(M(rbox(0.04, 0.03, 0.012, 0.004), b, { at: [0.02, -0.18, 0] }), 0.005));
  g.add(M(pipe([[0, 0.035, 0], [0.03, 0.07, 0.01], [0.06, 0.06, 0]], 0.002, 3, 6), matte('#e8dcc0', 0.8), { cast: false }));
  g.add(ink(M(rbox(0.07, 0.04, 0.004, 0.004), mapped(signTex(['ARLES'], { w: 128, h: 64, bg: '#f4efe2', border: '#2a2430' }), 0.7), { at: [0.09, 0.05, 0] }), 0.004));
  return g;
}
// A birthday cake: two iced tiers, drips, berries, candles with flames, the age piped on top (text) on a plaque.
// userData.flames: the flame meshes (scale them to 0 to blow them out); userData.tips: candle-top points.
export function cake({ text = '100', candles = 9, color = '#f4e6d0', icing = '#e88aa0', r0 = 0.2 } = {}) {
  const g = new THREE.Group(), q = rng(text.length * 7 + candles);
  g.add(M(cyl(r0 + 0.07, 0.02, 28), paint('#eae4d8', { roughness: 0.2 }), { at: [0, 0.01, 0] }), M(cyl(0.04, 0.08, 12), paint('#eae4d8', { roughness: 0.2 }), { at: [0, -0.04, 0] }));
  g.add(M(cyl(r0, 0.13, 32), paint(color, { roughness: 0.5, clearcoat: 0.3 }), { at: [0, 0.085, 0] }));
  g.add(M(cyl(r0 * 0.7, 0.1, 32), paint(color, { roughness: 0.5, clearcoat: 0.3 }), { at: [0, 0.2, 0] }));
  for (const [rr, y] of [[r0, 0.15], [r0 * 0.7, 0.25]]) {
    g.add(M(new THREE.TorusGeometry(rr, 0.015, 8, 32), paint(icing, { roughness: 0.3 }), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; g.add(M(new THREE.SphereGeometry(0.016, 8, 6), paint(icing, { roughness: 0.3 }), { at: [Math.cos(a) * rr, y - 0.025, Math.sin(a) * rr], scale: [1, 1.8, 1] })); }
  }
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; g.add(M(new THREE.SphereGeometry(0.018, 8, 6), paint('#c2242a'), { at: [Math.cos(a) * r0 * 0.88, 0.165, Math.sin(a) * r0 * 0.88] })); }
  const plaque = M(new THREE.CylinderGeometry(r0 * 0.5, r0 * 0.5, 0.01, 24), [matte('#f4efe2', 0.6), mapped(signTex([text], { w: 256, h: 256, bg: '#f4efe2', fg: '#b3322e', border: null, pad: 0.22 }), 0.6), matte('#f4efe2', 0.6)], { at: [0, 0.257, 0.03] });
  plaque.rotation.y = 0;
  g.add(plaque);
  const flames = [], tips = [];
  for (let i = 0; i < candles; i++) {
    const a = (i / candles) * TAU + 0.3, rr = r0 * 0.58;
    const x = Math.cos(a) * rr, z = Math.sin(a) * rr - 0.01;
    g.add(M(cyl(0.007, 0.08, 6), paint(['#7fb8e6', '#f2c230', '#e88aa0'][i % 3]), { at: [x, 0.29, z] }));
    const f = M(new THREE.SphereGeometry(0.012, 8, 6), glow('#ffcf70', 3), { at: [x, 0.345, z], scale: [1, 1.9, 1], cast: false });
    g.add(f);
    flames.push(f);
    tips.push([x, 0.34, z]);
  }
  g.userData = { flames, tips, q };
  return g;
}
// A cigarette (white with a tan filter and a glowing tip) and a brass ashtray.
export function cigarette() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.0045, 0.06, 8), matte('#f6f2ea', 0.7), { at: [0, 0.01, 0] }), 0.0025));
  g.add(ink(M(cyl(0.0047, 0.02, 8), matte('#c9905a', 0.7), { at: [0, -0.03, 0] }), 0.0025));
  g.add(M(cyl(0.0048, 0.004, 8), glow('#ff7a3a', 3), { at: [0, 0.042, 0], cast: false }));
  return g;
}
export const ashtray = () => G(M(lathe([[0, 0], [0.07, 0], [0.08, 0.02], [0.06, 0.025], [0.05, 0.012], [0, 0.012]], 24), brass(0.25)), M(rbox(0.03, 0.008, 0.012, 0.003), brass(0.25), { at: [0.075, 0.025, 0] }));
// A standing photo frame (faces +z) with a little drawn portrait. who: 'man' | 'woman' | 'child'
export function photoFrame(who = 'man', { w = 0.16, h = 0.2, seed = 1, frame = '#c9a24a' } = {}) {
  const g = new THREE.Group();
  const tex = canvasTex(160, 200, (c, W, H) => {
    c.fillStyle = '#d8ccb0'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#b9ab8c'; c.fillRect(0, H * 0.7, W, H * 0.3);
    c.fillStyle = who === 'child' ? '#8a6a9a' : who === 'woman' ? '#6a4a6a' : '#3f4a5a';
    c.beginPath(); c.ellipse(W / 2, H * 0.95, W * 0.36, H * 0.32, 0, 0, TAU); c.fill();
    c.fillStyle = '#efe6d6'; c.beginPath(); c.arc(W / 2, H * 0.42, W * 0.2, 0, TAU); c.fill();
    c.fillStyle = who === 'child' ? '#7a5030' : '#4a3424'; c.beginPath(); c.arc(W / 2, H * 0.36, W * 0.21, Math.PI, TAU); c.fill();
    c.fillStyle = 'rgba(60,40,30,0.18)'; c.fillRect(0, 0, W, H);
  });
  const fm = brass(0.3);
  for (const s of [-1, 1]) g.add(M(rbox(0.02, h + 0.04, 0.015, 0.005), fm, { at: [s * (w / 2 + 0.01), h / 2 + 0.02, 0] }), M(rbox(w + 0.04, 0.02, 0.015, 0.005), fm, { at: [0, s > 0 ? h + 0.03 : 0.01, 0] }));
  g.add(M(new THREE.PlaneGeometry(w, h), mapped(tex, 0.6), { at: [0, h / 2 + 0.02, 0.004], cast: false }));
  g.add(M(rbox(0.02, h * 0.8, 0.01, 0.004), fm, { at: [0, h * 0.4, -0.06], rot: [-0.35, 0, 0] }));
  void seed; void frame;
  return g;
}
// An armchair (bergere) in a flowered fabric on short turned legs. Faces +z; seat top at `seat`.
export function armchair({ fabric = '#b8695a', seat = 0.45, wood = F.WALNUT } = {}) {
  const g = new THREE.Group();
  const tex = canvasTex(256, 256, (c, w, h) => { const q = rng(9); c.fillStyle = fabric; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const x = q() * w, y = q() * h; c.fillStyle = shade(fabric, 0.16); for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.26) * 6, y + Math.sin(k * 1.26) * 6, 4, 0, TAU); c.fill(); } c.fillStyle = '#f2c230'; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); } }, { repeat: [2, 2] });
  const cloth = mapped(tex, 0.95), wd = F.wood(wood, 61);
  g.add(M(rbox(0.7, 0.16, 0.62, 0.06), cloth, { at: [0, seat - 0.06, 0.02] }));
  g.add(M(rbox(0.7, 0.62, 0.16, 0.08), cloth, { at: [0, seat + 0.32, -0.26], rot: [-0.12, 0, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.12, 0.24, 0.6, 0.05), cloth, { at: [s * 0.36, seat + 0.1, 0.0] }));
    g.add(M(rbox(0.13, 0.04, 0.62, 0.02), wd, { at: [s * 0.36, seat + 0.23, 0.0] }));
  }
  g.add(M(rbox(0.74, 0.12, 0.64, 0.03), wd, { at: [0, seat - 0.18, 0.02] }));
  for (const [x, z] of [[-0.32, 0.27], [0.32, 0.27], [-0.32, -0.27], [0.32, -0.27]]) g.add(M(lathe([[0, 0], [0.03, 0], [0.04, 0.08], [0.025, 0.16], [0.035, seat - 0.24], [0, seat - 0.24]], 10), wd, { at: [x, 0, z] }));
  g.add(F.blob(0.9, 0.9, { opacity: 0.38 }));
  return g;
}
// A Provencal sideboard: two doors, two drawers, a marble top, brass pulls. Faces +z; top at y = h.
export function sideboard({ w = 1.5, h = 0.95, d = 0.48, base = F.OAK } = {}) {
  const g = new THREE.Group(), wd = F.wood(base, 71), dk = F.wood(shade(base, -0.08), 72);
  g.add(M(rbox(w, h - 0.12, d, 0.02), wd, { at: [0, 0.12 + (h - 0.12) / 2 - 0.02, 0] }));
  g.add(M(rbox(w + 0.06, 0.04, d + 0.04, 0.01), paint('#e8e2d6', { roughness: 0.25 }), { at: [0, h, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(w / 2 - 0.08, 0.16, 0.02, 0.01), dk, { at: [s * w / 4, h - 0.16, d / 2 + 0.01] }), at(F.pull(0.1), s * w / 4, h - 0.16, d / 2 + 0.02));
    g.add(M(rbox(w / 2 - 0.08, h - 0.44, 0.02, 0.01), dk, { at: [s * w / 4, 0.12 + (h - 0.44) / 2 + 0.04, d / 2 + 0.01] }));
    g.add(M(new THREE.TorusGeometry(0.1, 0.012, 6, 20), wd, { at: [s * w / 4, 0.12 + (h - 0.44) / 2 + 0.04, d / 2 + 0.025] }));
    g.add(M(new THREE.SphereGeometry(0.02, 8, 6), brass(0.2), { at: [s * 0.05, 0.5, d / 2 + 0.03] }));
    g.add(M(lathe([[0, 0], [0.035, 0], [0.03, 0.12], [0, 0.12]], 8), dk, { at: [s * (w / 2 - 0.06), 0, d / 2 - 0.06] }));
  }
  g.add(F.blob(w + 0.3, d + 0.3, { opacity: 0.38 }));
  return g;
}
// A dining table under a Provencal print cloth that hangs to the floor at the front. Top at h; faces +z.
export function clothTable({ w = 1.2, d = 0.8, h = 0.75, color = '#e0a832', print = '#2f5f9e' } = {}) {
  const g = new THREE.Group();
  const tex = canvasTex(512, 512, (c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < W; x += 64) {
      c.fillStyle = print;
      for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * 1.047) * 11, y + Math.sin(k * 1.047) * 11, 8, 4, k * 1.047, 0, TAU); c.fill(); }
      c.fillStyle = '#c2242a'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill();
    }
    c.strokeStyle = print; c.lineWidth = 14; c.strokeRect(10, 10, W - 20, H - 20);
  }, { repeat: [1, 1] });
  const cloth = mapped(tex, 0.9);
  g.add(M(rbox(w + 0.1, 0.03, d + 0.1, 0.01), cloth, { at: [0, h, 0] }));
  const skirt = M(new THREE.BoxGeometry(w + 0.1, h - 0.18, d + 0.1), [cloth, cloth, matte(color, 0.9), matte(color, 0.9), cloth, cloth], { at: [0, h - (h - 0.18) / 2 - 0.02, 0] });
  g.add(skirt);
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) g.add(M(rbox(0.05, 0.2, 0.05, 0.01), F.wood(F.WALNUT, 81), { at: [x * (w / 2 - 0.03), 0.1, z * (d / 2 - 0.03)] }));
  g.add(F.blob(w + 0.5, d + 0.5, { opacity: 0.42 }));
  return g;
}
// A rush-seated Provencal chair. Faces +z.
export function rushChair({ seat = 0.46, base = F.OAK } = {}) {
  const g = new THREE.Group(), wd = F.wood(base, 91);
  const rush = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#c9a463'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9a7a44'; c.lineWidth = 3; for (let i = -h; i < w; i += 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); c.beginPath(); c.moveTo(i + h, 0); c.lineTo(i, h); c.stroke(); } });
  g.add(M(rbox(0.44, 0.04, 0.42, 0.01), mapped(rush, 0.9), { at: [0, seat, 0] }));
  for (const [x, z, hh] of [[-0.2, 0.18, seat], [0.2, 0.18, seat], [-0.2, -0.19, 1.0], [0.2, -0.19, 1.0]]) g.add(M(cyl(0.022, hh, 8), wd, { at: [x, hh / 2, z] }));
  for (const y of [0.62, 0.78, 0.94]) g.add(M(rbox(0.4, 0.06, 0.02, 0.008), wd, { at: [0, y, -0.2] }));
  for (const y of [0.15]) for (const s of [-1, 1]) g.add(M(cyl(0.012, 0.36, 6), wd, { at: [s * 0.2, y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(F.blob(0.6, 0.6, { opacity: 0.32 }));
  return g;
}
// A plate, a glass and a fork, laid at one place.
export function placeSetting() {
  return G(M(cyl(0.12, 0.012, 24), paint('#f4f0e6', { roughness: 0.2 }), { at: [0, 0.006, 0] }), M(cyl(0.085, 0.004, 24), paint('#e4dccb', { roughness: 0.3 }), { at: [0, 0.013, 0], cast: false }),
    M(lathe([[0, 0], [0.03, 0], [0.032, 0.005], [0.012, 0.01], [0.01, 0.06], [0.035, 0.08], [0.04, 0.13], [0.036, 0.13], [0.03, 0.085], [0, 0.085]], 16), glass('#d8eef2', 0.4), { at: [0.17, 0, -0.12] }),
    M(rbox(0.012, 0.004, 0.17, 0.002), steel(0.2), { at: [-0.16, 0.003, 0] }), M(rbox(0.012, 0.004, 0.17, 0.002), steel(0.2), { at: [0.15, 0.003, 0.03] }));
}
// A glossy party balloon on a ribbon; the ribbon hangs to `tie` below it. Faces any way.
export function balloon(color = '#d9342c', len = 1.1) {
  const g = new THREE.Group();
  g.add(M(new THREE.SphereGeometry(0.16, 20, 16), paint(color, { roughness: 0.12 }), { scale: [1, 1.18, 1] }));
  g.add(M(new THREE.ConeGeometry(0.025, 0.04, 8), paint(color), { at: [0, -0.2, 0], rot: [Math.PI, 0, 0] }));
  g.add(M(pipe([[0, -0.21, 0], [0.03, -0.21 - len * 0.35, 0.01], [-0.02, -0.21 - len * 0.7, 0], [0, -0.21 - len, 0]], 0.003, 4, 20), matte('#f4efe2', 0.7), { cast: false }));
  return g;
}
// A wrapped present.
export function present(color = '#3f7fd0', ribbon = '#f2c230', s = 0.22) {
  return G(M(rbox(s, s * 0.8, s, 0.01), paint(color, { roughness: 0.3 }), { at: [0, s * 0.4, 0] }), M(rbox(s + 0.004, s * 0.8 + 0.004, 0.03, 0.004), paint(ribbon), { at: [0, s * 0.4, 0] }), M(rbox(0.03, s * 0.8 + 0.004, s + 0.004, 0.004), paint(ribbon), { at: [0, s * 0.4, 0] }), M(new THREE.TorusGeometry(0.03, 0.01, 6, 12), paint(ribbon), { at: [0.03, s * 0.8 + 0.02, 0], rot: [0, 0.6, 0.6] }), M(new THREE.TorusGeometry(0.03, 0.01, 6, 12), paint(ribbon), { at: [-0.03, s * 0.8 + 0.02, 0], rot: [0, -0.6, -0.6] }));
}
// Bunting: triangular flags on a string between two points.
export function bunting(a, b, n = 12, sag = 0.3, colors = ['#d9342c', '#f2c230', '#3f7fd0', '#49a36a', '#f4efe2']) {
  const g = new THREE.Group(), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mid = A.clone().lerp(B, 0.5);
  mid.y -= sag;
  const curve = new THREE.QuadraticBezierCurve3(A, mid, B);
  g.add(M(new THREE.TubeGeometry(curve, 20, 0.006, 4, false), matte('#f4efe2', 0.7), { cast: false }));
  const tri = new THREE.Shape(); tri.moveTo(-0.09, 0); tri.lineTo(0.09, 0); tri.lineTo(0, -0.2); tri.closePath();
  const tg = new THREE.ShapeGeometry(tri);
  for (let i = 1; i < n; i++) { const p = curve.getPoint(i / n); const f = M(tg, matte(colors[i % colors.length], 0.7, { side: THREE.DoubleSide }), { at: [p.x, p.y, p.z], cast: false }); f.lookAt(p.x, p.y, p.z + 1); g.add(f); }
  return g;
}
// The skyline of Arles for the far layer: a crowd of low tiled houses and a square Romanesque bell tower.
export function arlesSkyline({ seed = 1, n = 14, span = 60, z = -30 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const cols = ['#e2b77a', '#e9cfa2', '#d9a77a', '#efdcb8', '#d8b48a'];
  for (let i = 0; i < n; i++) {
    const w = 5 + r() * 5, h = 6 + r() * 7;
    const b = G(M(new THREE.BoxGeometry(w, h, 6), matte(cols[i % cols.length], 0.95), { at: [0, h / 2, 0], cast: false }));
    b.add(M(new THREE.BoxGeometry(w + 0.4, 0.2, 6.4), matte('#b8603c', 0.8), { at: [0, h + 0.1, 0], cast: false }));
    const roof = M(new THREE.CylinderGeometry(0.01, 4.4, 1.4, 4, 1), matte('#b8603c', 0.85), { at: [0, h + 0.8, 0], rot: [0, Math.PI / 4, 0], scale: [w / 6, 1, 1], cast: false });
    b.add(roof);
    for (let k = 0; k < Math.floor(w / 1.8); k++) for (let j = 0; j < Math.floor(h / 3); j++) b.add(M(new THREE.PlaneGeometry(0.6, 1.0), matte(['#5f8aa0', '#6a8a5a', '#8a6aa0'][i % 3], 0.6), { at: [-w / 2 + 1 + k * 1.8, 2 + j * 3, 3.01], cast: false }));
    at(b, -span / 2 + (i + 0.5) * (span / n) + (r() - 0.5) * 2, 0, z - r() * 10);
    g.add(b);
  }
  // the bell tower
  const tw = G(M(new THREE.BoxGeometry(4, 22, 4), matte('#e6d3ae', 0.9), { at: [0, 11, 0], cast: false }));
  for (const y of [12, 16, 19.5]) {
    tw.add(M(new THREE.BoxGeometry(4.3, 0.3, 4.3), matte('#d8c49c', 0.9), { at: [0, y, 0], cast: false }));
    for (const s of [-1, 0, 1]) tw.add(M(new THREE.PlaneGeometry(0.7, 1.8), matte('#3a2e2a', 0.9), { at: [s * 1.2, y + 1.4, 2.01], cast: false }));
  }
  tw.add(M(new THREE.ConeGeometry(3.2, 3, 4), matte('#b8603c', 0.85), { at: [0, 23.5, 0], rot: [0, Math.PI / 4, 0], cast: false }));
  at(tw, span * 0.18, 0, z - 14);
  g.add(tw);
  // cypresses
  for (let i = 0; i < 6; i++) g.add(M(new THREE.ConeGeometry(1.1, 9 + r() * 4, 8), matte('#355a34', 0.95, { flatShading: true }), { at: [-span / 2 + r() * span, 5, z + 3 - r() * 4], cast: false }));
  return g;
}
