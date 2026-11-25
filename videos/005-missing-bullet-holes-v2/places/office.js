// Place 3 of 005-v2: Abraham Wald's office at the Statistical Research Group, Columbia University, New York, 1943.
// A warm lamp-lit room late in the afternoon. The sun really comes in through the window (walls and ceiling cast
// shadows), so the shaft on the floor and the pane pattern are the stage's own shadow map; three small lamps fill the rest.
//
//   buildOffice({ blocking = true }) -> { g, update(t, cameraPos), shots, anchors, props, cast, mood }
//
// Local space: floor y = 0, back wall (with the window) at z = -2.6, side walls at x = -3 and +3, the fourth wall is
// missing: every camera stands at +z and looks toward -z. Wald sits behind the desk facing +z.
// Everything in update() is a pure function of t.
// `blocking: true` poses the three people per shot (static stand-ins for the acting); pass false and drive them yourself.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { M, G, at, lathe, pipe, rbox, cyl, scatter, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman } from '@kit/actor/skins/stick.js';
import { blendPose } from '@kit/actor/core.js';
import { makeCast } from '@kit/actor/timeline.js';
import '@kit/actor/actions.js';
import { makeBomber } from '../bomber.js';
import { W, CUT } from '../timing.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;

// ---- light ---------------------------------------------------------------------
// The sun stands low behind the window, a little to the left, so the shaft runs forward and to the right across the floor.
export const OFFICE_MOOD = {
  ...MOOD.ROOM, sunDir: dir(197, 24), sun: '#ffcf96', sunI: 4.6,
  top: '#a88868', hor: '#ecd4ac', gnd: '#5c4636', glow: 1.3, disc: 0, envI: 0.72,
  haze: '#d6b48c', hazeD: 0.018, charTint: '#fff4de', charShadow: [0.86, 0.82, 0.82], bloom: 0.62, exposure: 1.0, sat: 1.1,
};
// Shot 17, later and lower: more orange.
export const OFFICE_LATE = {
  ...OFFICE_MOOD, sunDir: dir(199, 19), sun: '#ffb672', sunI: 5.0,
  top: '#a27a5e', hor: '#f2c996', gnd: '#5c4234', haze: '#dcae82', charTint: '#ffeed2',
};

// ---- measures --------------------------------------------------------------------
const X0 = -3, X1 = 3, ZB = -2.6, ZF = 9, H = 3.5, WT = 0.24; // room, wall thickness
const WIN = { x: -0.05, w: 1.9, sill: 0.95, top: 3.15, blind: 2.74 };
const DOOR = { z0: 0.7, z1: 1.7, h: 2.3 }; // doorway in the left wall
const DESK = { x: -0.25, z: -0.7, w: 1.9, d: 1.0, h: 0.85 };
const TOP = DESK.h;
const PAGE = V(-0.2, TOP + 0.005, -0.9), PAGE_W = 0.48, PAGE_D = 0.6;
const SEAT = { pos: [-0.25, 0, -1.5], yaw: 0, seatHip: -0.035 };
const LATE = 46; // from here on the room is dressed for shot 17 (fresh page, the memo, the later light)

// Times
export const STAMP_T = W.barred; // the stamp lands
export const SNATCH = [29.82, W.snatched]; // each sheet leaves the desk
export const TAPS = [32.96, 33.32]; // Wald taps the clean engines
export const RINGS_T = W.armor2; // the rings appear round the model's engines
const HELD = 0.2; // seconds a snatched sheet stays in the hand

// ---- drawings ---------------------------------------------------------------------
const INKC = '#2a2430';
function plateTex() {
  return canvasTex(1024, 420, (c, w, h) => {
    c.fillStyle = '#efe6cf';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = INKC;
    c.lineWidth = 9;
    c.strokeRect(20, 20, w - 40, h - 40);
    c.fillStyle = INKC;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `150px ${F.HEAVY}`;
    const fit = (t, y, size) => { c.font = `${size}px ${F.HEAVY}`; const m = c.measureText(t).width; if (m > w - 110) c.font = `${(size * (w - 110)) / m}px ${F.HEAVY}`; c.fillText(t, w / 2, y); };
    fit('STATISTICAL', 122, 150);
    fit('RESEARCH GROUP', 296, 150);
  });
}
function markTex() {
  const r = rng(27);
  return canvasTex(1024, 384, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = c.fillStyle = '#c2242a';
    c.lineWidth = 26;
    c.strokeRect(28, 28, w - 56, h - 56);
    c.lineWidth = 8;
    c.strokeRect(64, 64, w - 128, h - 128);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    let size = 190;
    c.font = `${size}px ${F.HEAVY}`;
    const m = c.measureText('RESTRICTED').width;
    if (m > w - 170) { size *= (w - 170) / m; c.font = `${size}px ${F.HEAVY}`; }
    c.fillText('RESTRICTED', w / 2, h / 2 + size * 0.05);
    c.globalCompositeOperation = 'destination-out'; // worn ink
    for (let i = 0; i < 120; i++) { c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 3.5, 0, TAU); c.fill(); }
  });
}
function cardTex() {
  return canvasTex(1024, 440, (c, w, h) => {
    c.fillStyle = '#f3ecd6';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#b3262a';
    c.lineWidth = 12;
    c.strokeRect(18, 18, w - 36, h - 36);
    c.fillStyle = INKC;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const fit = (t, y, size) => { c.font = `${size}px ${F.HEAVY}`; const m = c.measureText(t).width; if (m > w - 110) c.font = `${(size * (w - 110)) / m}px ${F.HEAVY}`; c.fillText(t, w / 2, y); };
    fit('ONLY PLANES', 132, 150);
    fit('THAT RETURNED', 312, 150);
  });
}
// Our own hit chart: a four-engine bomber seen from above, nose up, with red dots on the body, wings and tail and
// none on the engines. Returns the four engine centres as [u, v] in 0..1 of the sheet (u right, v up).
export function drawHitChart(c, w, h, { seed = 11, dots = 96, title = 'HITS COUNTED' } = {}) {
  const r = rng(seed), cx = w / 2, S = w / 1024, y0 = h * 0.5 - 520 * S;
  const X = (x) => cx + x * S, Y = (y) => y0 + y * S;
  c.fillStyle = '#efe7d2';
  c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(60,80,110,0.13)';
  c.lineWidth = 1.5 * S;
  for (let x = 0; x < w; x += 64 * S) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  for (let y = 0; y < h; y += 64 * S) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  // silhouette parts, in a 1024-wide design space with the nose at y = 120 and the tail at y = 1000
  const body = new Path2D();
  body.moveTo(X(0), Y(120));
  body.bezierCurveTo(X(46), Y(140), X(52), Y(230), X(52), Y(330));
  body.lineTo(X(48), Y(700));
  body.bezierCurveTo(X(44), Y(860), X(24), Y(960), X(8), Y(1000));
  body.lineTo(X(-8), Y(1000));
  body.bezierCurveTo(X(-24), Y(960), X(-44), Y(860), X(-48), Y(700));
  body.lineTo(X(-52), Y(330));
  body.bezierCurveTo(X(-52), Y(230), X(-46), Y(140), X(0), Y(120));
  const wing = new Path2D(), tail = new Path2D();
  for (const s of [-1, 1]) {
    wing.moveTo(X(s * 40), Y(408));
    wing.lineTo(X(s * 462), Y(452));
    wing.quadraticCurveTo(X(s * 486), Y(500), X(s * 462), Y(546));
    wing.lineTo(X(s * 40), Y(606));
    wing.closePath();
    tail.moveTo(X(s * 20), Y(884));
    tail.lineTo(X(s * 186), Y(902));
    tail.quadraticCurveTo(X(s * 200), Y(934), X(s * 186), Y(962));
    tail.lineTo(X(s * 20), Y(972));
    tail.closePath();
  }
  const ENG = [-312, -164, 164, 312];
  const nac = new Path2D();
  for (const ex of ENG) nac.roundRect(X(ex - 33), Y(332), 66 * S, 178 * S, 26 * S);
  c.lineJoin = 'round';
  const fillStroke = (p, fill) => { c.fillStyle = fill; c.fill(p); c.strokeStyle = '#27344f'; c.lineWidth = 7 * S; c.stroke(p); };
  fillStroke(wing, '#c5d2dc');
  fillStroke(tail, '#c5d2dc');
  fillStroke(body, '#d3dde4');
  fillStroke(nac, '#e3eaee');
  c.strokeStyle = '#27344f';
  for (const ex of ENG) { // propeller arcs and spinners
    c.lineWidth = 6 * S;
    c.beginPath(); c.moveTo(X(ex - 64), Y(326)); c.lineTo(X(ex + 64), Y(326)); c.stroke();
    c.fillStyle = '#27344f';
    c.beginPath(); c.arc(X(ex), Y(322), 13 * S, 0, TAU); c.fill();
  }
  // glazed nose, cockpit, turret, panel lines
  c.lineWidth = 4 * S;
  c.fillStyle = '#8fb3c9';
  c.beginPath(); c.moveTo(X(0), Y(128)); c.bezierCurveTo(X(34), Y(146), X(42), Y(178), X(44), Y(206)); c.lineTo(X(-44), Y(206)); c.bezierCurveTo(X(-42), Y(178), X(-34), Y(146), X(0), Y(128)); c.fill(); c.stroke();
  c.beginPath(); c.roundRect(X(-30), Y(262), 60 * S, 66 * S, 14 * S); c.fill(); c.stroke();
  c.beginPath(); c.arc(X(0), Y(640), 24 * S, 0, TAU); c.fill(); c.stroke();
  c.lineWidth = 2.5 * S;
  c.strokeStyle = 'rgba(39,52,79,0.45)';
  for (const y of [240, 380, 760, 850]) { c.beginPath(); c.moveTo(X(-50), Y(y)); c.lineTo(X(50), Y(y)); c.stroke(); }
  for (const s of [-1, 1]) for (const x of [100, 238, 390]) { c.beginPath(); c.moveTo(X(s * x), Y(418 + x * 0.1)); c.lineTo(X(s * x), Y(600 - x * 0.13)); c.stroke(); }
  // the hits: only where the silhouette is, never within reach of an engine
  let n = 0, guard = 0;
  const zones = [[-52, 52, 230, 990, 0.42], [-470, 470, 410, 606, 0.45], [-200, 200, 884, 972, 0.13]];
  while (n < dots && guard++ < 6000) {
    const q = r();
    let acc = 0, z = zones[0];
    for (const zz of zones) { acc += zz[4]; if (q <= acc) { z = zz; break; } }
    const x = z[0] + r() * (z[1] - z[0]), y = z[2] + r() * (z[3] - z[2]);
    if (ENG.some((ex) => Math.abs(x - ex) < 62 && y < 560)) continue;
    const px = X(x), py = Y(y);
    if (!(c.isPointInPath(body, px, py) || c.isPointInPath(wing, px, py) || c.isPointInPath(tail, px, py))) continue;
    c.fillStyle = '#c2242a';
    c.beginPath(); c.arc(px, py, (9 + r() * 4) * S, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(90,10,16,0.6)'; c.lineWidth = 2 * S; c.stroke();
    n++;
  }
  if (title) {
    c.fillStyle = '#27344f';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.font = `${58 * S}px ${F.HEAVY}`;
    c.fillText(title, 44 * S, 62 * S);
    c.fillStyle = '#c2242a';
    c.beginPath(); c.arc(w - 250 * S, 62 * S, 13 * S, 0, TAU); c.fill();
    c.fillStyle = '#27344f';
    c.font = `${40 * S}px ${F.HEAVY}`;
    c.fillText('= 1 HIT', w - 224 * S, 64 * S);
  }
  return ENG.map((ex) => [X(ex) / w, 1 - Y(420) / h]);
}
function chalk(c, w, h) {
  const r = rng(41);
  c.lineCap = 'round';
  c.fillStyle = 'rgba(236,240,226,0.9)';
  c.strokeStyle = 'rgba(236,240,226,0.9)';
  c.textBaseline = 'middle';
  const write = (t, x, y, size, col) => { c.font = `${size}px ${F.CHALK}`; c.fillStyle = col || 'rgba(236,240,226,0.9)'; c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 0.03); c.fillText(t, 0, 0); c.restore(); };
  write('P(A) + P(not A) = 1', 50, h * 0.11, 62);
  write('P(A and B) = P(A) × P(B)', 50, h * 0.25, 54);
  write('mean = sum ÷ n', 50, h * 0.39, 60, 'rgba(240,214,122,0.92)');
  write('12 + 7 + 5 = 24', 50, h * 0.53, 56);
  write('24 ÷ 3 = 8', 50, h * 0.66, 56);
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(46, h * 0.72); c.lineTo(390, h * 0.725); c.stroke();
  // a bell curve on two axes with one tail shaded
  const bx = w * 0.56, by = h * 0.93, bw = w * 0.4, bh = h * 0.3;
  c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + bw, by); c.moveTo(bx + bw * 0.5, by); c.lineTo(bx + bw * 0.5, by - bh * 1.08); c.stroke();
  c.beginPath();
  for (let i = 0; i <= 60; i++) { const u = i / 60, x = bx + u * bw, y = by - Math.exp(-((u - 0.5) ** 2) / 0.03) * bh; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.stroke();
  c.lineWidth = 3;
  c.strokeStyle = 'rgba(231,161,168,0.9)';
  for (let i = 0; i < 9; i++) { const u = 0.74 + i * 0.022, y = by - Math.exp(-((u - 0.5) ** 2) / 0.03) * bh; c.beginPath(); c.moveTo(bx + u * bw, by); c.lineTo(bx + u * bw + 6, y); c.stroke(); }
  write('n → ∞', w * 0.6, h * 0.5, 50);
}
function calendarTex() {
  return canvasTex(384, 560, (c, w, h) => {
    const r = rng(43);
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#a3322e'; c.fillRect(0, 0, w, 150);
    c.fillStyle = '#f6efdc'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `118px ${F.HEAVY}`;
    c.fillText('1943', w / 2, 82);
    c.fillStyle = INKC;
    for (let m = 0; m < 12; m++) { // twelve small month blocks
      const x0 = 26 + (m % 3) * 114, y0 = 176 + Math.floor(m / 3) * 94;
      c.fillStyle = '#a3322e'; c.fillRect(x0, y0, 104, 9);
      c.fillStyle = INKC;
      const off = Math.floor(r() * 7);
      for (let d = 0; d < 30; d++) { const k = d + off; c.fillRect(x0 + 3 + (k % 7) * 14.4, y0 + 17 + Math.floor(k / 7) * 12.5, 8, 6); }
    }
  });
}
const PICTURES = {
  hills(c, w, h) {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#8fb0c8'); g.addColorStop(0.6, '#efd9a8');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f6e7b4'; c.beginPath(); c.arc(w * 0.7, h * 0.36, w * 0.09, 0, TAU); c.fill();
    c.fillStyle = '#7c8f7a'; c.beginPath(); c.moveTo(0, h * 0.66); c.quadraticCurveTo(w * 0.3, h * 0.36, w * 0.56, h * 0.62); c.quadraticCurveTo(w * 0.8, h * 0.44, w, h * 0.6); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    c.fillStyle = '#4f6a52'; c.beginPath(); c.moveTo(0, h * 0.82); c.quadraticCurveTo(w * 0.5, h * 0.6, w, h * 0.8); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    c.fillStyle = '#9fc0cf'; c.beginPath(); c.moveTo(w * 0.42, h); c.quadraticCurveTo(w * 0.5, h * 0.82, w * 0.46, h * 0.72); c.lineTo(w * 0.5, h * 0.72); c.quadraticCurveTo(w * 0.6, h * 0.84, w * 0.62, h); c.fill();
  },
  diploma(c, w, h) {
    const r = rng(47);
    c.fillStyle = '#f1e9d3'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8a6a2e'; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = '#3b3542';
    c.fillRect(w * 0.26, h * 0.16, w * 0.48, h * 0.07);
    for (let i = 0; i < 6; i++) { const ww = w * (0.4 + r() * 0.32); c.fillRect((w - ww) / 2, h * (0.32 + i * 0.07), ww, h * 0.022); }
    c.fillStyle = '#a3322e'; c.beginPath(); c.arc(w * 0.74, h * 0.8, w * 0.07, 0, TAU); c.fill();
    c.fillRect(w * 0.7, h * 0.8, w * 0.03, h * 0.14); c.fillRect(w * 0.75, h * 0.8, w * 0.03, h * 0.14);
  },
  boat(c, w, h) {
    c.fillStyle = '#d9e3df'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#5f8ea6'; c.fillRect(0, h * 0.62, w, h * 0.38);
    c.fillStyle = '#efe6cf'; c.beginPath(); c.moveTo(w * 0.5, h * 0.14); c.lineTo(w * 0.78, h * 0.56); c.lineTo(w * 0.5, h * 0.56); c.fill();
    c.beginPath(); c.moveTo(w * 0.46, h * 0.24); c.lineTo(w * 0.46, h * 0.56); c.lineTo(w * 0.26, h * 0.56); c.fill();
    c.fillStyle = '#7a2f2b'; c.beginPath(); c.moveTo(w * 0.2, h * 0.6); c.lineTo(w * 0.82, h * 0.6); c.lineTo(w * 0.72, h * 0.7); c.lineTo(w * 0.3, h * 0.7); c.fill();
    c.strokeStyle = 'rgba(240,244,240,0.7)'; c.lineWidth = 3;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(w * (0.08 + i * 0.18), h * (0.78 + (i % 2) * 0.07)); c.lineTo(w * (0.2 + i * 0.18), h * (0.78 + (i % 2) * 0.07)); c.stroke(); }
  },
  graph(c, w, h) {
    c.fillStyle = '#efe7d2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#27344f'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(w * 0.12, h * 0.1); c.lineTo(w * 0.12, h * 0.86); c.lineTo(w * 0.92, h * 0.86); c.stroke();
    c.fillStyle = '#35506b';
    [0.2, 0.42, 0.66, 0.5, 0.3, 0.14].forEach((v, i) => c.fillRect(w * (0.17 + i * 0.125), h * (0.86 - v), w * 0.09, h * v));
    c.strokeStyle = '#a3322e'; c.lineWidth = 5; c.beginPath();
    for (let i = 0; i <= 30; i++) { const u = i / 30; c.lineTo(w * (0.14 + u * 0.76), h * (0.86 - Math.exp(-((u - 0.42) ** 2) / 0.05) * 0.7)); }
    c.stroke();
  },
};

// ---- the room shell ------------------------------------------------------------------
const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });
// A run of panelling along +x from 0 to len, facing +z: base board, panels between stiles, cap rail.
function wainscot(len, hgt = 1.05) {
  const g = new THREE.Group(), wd = F.wood('#70442a', 201), dk = F.wood('#5c3722', 202);
  g.add(M(new THREE.BoxGeometry(len, hgt, 0.03), wd, { at: [len / 2, hgt / 2, 0.015] }));
  g.add(M(rbox(len, 0.16, 0.05, 0.012, 1), dk, { at: [len / 2, 0.08, 0.035] }));
  g.add(M(rbox(len, 0.06, 0.07, 0.014, 1), dk, { at: [len / 2, hgt, 0.035] }));
  const n = Math.max(1, Math.round(len / 0.62)), step = len / n;
  g.add(scatter(rbox(0.07, hgt - 0.24, 0.02, 0.006, 1), dk, n + 1, (i, d) => { d.position.set(Math.min(len - 0.035, Math.max(0.035, i * step)), hgt / 2 + 0.05, 0.04); }, { cast: false }));
  g.add(scatter(rbox(step - 0.2, hgt - 0.42, 0.014, 0.006, 1), F.wood('#7a4c2e', 203), n, (i, d) => { d.position.set((i + 0.5) * step, hgt / 2 + 0.05, 0.036); }, { cast: false }));
  return g;
}

export function buildOffice({ blocking = true } = {}) {
  const g = new THREE.Group();
  const plaster = matte('#a9ad98', 0.92), ceilM = matte('#d9cfb6', 0.95), trim = F.wood('#5c3722', 204);

  // ---- floor, walls, ceiling (the walls and ceiling keep the sun out except through the window) ----
  const fl = F.parquetTex('#a2683a', 5).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping;
  fl.repeat.set(8 / 1.6, (ZF - ZB + 0.4) / 1.6);
  fl.needsUpdate = true;
  const floor = M(new THREE.PlaneGeometry(8, ZF - ZB + 0.4), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 1.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (ZF + ZB) / 2 - 0.2], cast: false });
  g.add(floor);
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0 - WT, wx0, 0, H + 0.2, ZB - WT, ZB, plaster));
  g.add(box(wx1, X1 + WT, 0, H + 0.2, ZB - WT, ZB, plaster));
  g.add(box(wx0, wx1, 0, WIN.sill, ZB - WT, ZB, plaster));
  g.add(box(wx0, wx1, WIN.top, H + 0.2, ZB - WT, ZB, plaster));
  g.add(box(X0 - WT, X0, 0, H + 0.2, ZB - WT, DOOR.z0, plaster));
  g.add(box(X0 - WT, X0, 0, H + 0.2, DOOR.z1, ZF, plaster));
  g.add(box(X0 - WT, X0, DOOR.h, H + 0.2, DOOR.z0, DOOR.z1, plaster));
  g.add(box(X1, X1 + WT, 0, H + 0.2, ZB - WT, ZF, plaster));
  g.add(box(X0 - 2, X1 + WT, H, H + 0.2, ZB - WT, ZF, ceilM));
  // panelling, picture rail, cornice
  const runs = [
    [X0, ZB, 0, wx0 - 0.1 - X0], [wx1 + 0.1, ZB, 0, X1 - wx1 - 0.1], // back wall, either side of the window
    [X0, DOOR.z0 - 0.12, Math.PI / 2, DOOR.z0 - 0.12 - ZB], [X0, ZF, Math.PI / 2, ZF - DOOR.z1 - 0.12], // left wall
    [X1, ZB, -Math.PI / 2, ZF - ZB], // right wall
  ];
  for (const [x, z, ry, len] of runs) g.add(at(wainscot(len), x, 0, z, ry));
  g.add(at(wainscot(WIN.w + 0.2, 0.8), wx0 - 0.1, 0, ZB, 0));
  for (const [y, t, d] of [[2.86, 0.045, 0.03], [H - 0.07, 0.14, 0.09]]) {
    g.add(box(X0, X1, y - t / 2, y + t / 2, ZB, ZB + d, trim, { cast: false }));
    g.add(box(X0, X0 + d, y - t / 2, y + t / 2, ZB, ZF, trim, { cast: false }));
    g.add(box(X1 - d, X1, y - t / 2, y + t / 2, ZB, ZF, trim, { cast: false }));
  }
  // corridor beyond the door: a closed box, dimmer
  const cor = matte('#a59677', 0.95);
  g.add(box(X0 - 1.9, X0 - WT, 0, 0.02, -0.6, 3.2, matte('#6b5a48', 0.6), { cast: false }));
  g.add(box(X0 - 2.0, X0 - 1.9, 0, H, -0.6, 3.2, cor));
  g.add(box(X0 - 2.0, X0 - WT, 0, H, -0.7, -0.6, cor));
  g.add(box(X0 - 2.0, X0 - WT, 0, H, 3.2, 3.3, cor));
  g.add(at(wainscot(3.6), X0 - 1.9, 0, 3.1, Math.PI / 2));

  // ---- window, the city, the shaft ----
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: WIN.blind, wall: WT });
  win.position.set(WIN.x, 0, ZB);
  g.add(win);
  const city = F.cityBackdrop({ seed: 8 });
  city.position.set(WIN.x, 0, ZB - WT);
  g.add(city);
  const shaftDir = OFFICE_MOOD.sunDir.clone().multiplyScalar(-1);
  const shaft = F.lightShaft({ from: [wx0 + 0.06, wx1 - 0.06, WIN.sill + 0.3, WIN.blind], dirn: [shaftDir.x, shaftDir.y, shaftDir.z], len: 5.4, opacity: 0.045 });
  shaft.position.set(0, 0, ZB);
  g.add(shaft);
  const rad = F.radiator({ w: 1.35 });
  rad.position.set(WIN.x - 0.05, 0, ZB + 0.12);
  g.add(rad);
  // a fern on the sill
  const pot = G(M(lathe([[0, 0], [0.07, 0], [0.095, 0.14], [0.1, 0.16], [0.085, 0.16], [0, 0.15]], 16), paint('#b5633c', { roughness: 0.5 })));
  const lr = rng(12);
  for (let i = 0; i < 16; i++) {
    const a = lr() * TAU, l = 0.16 + lr() * 0.16;
    pot.add(M(pipe([[0, 0.15, 0], [Math.cos(a) * l * 0.5, 0.15 + l * 0.9, Math.sin(a) * l * 0.5], [Math.cos(a) * l, 0.15 + l * 0.7, Math.sin(a) * l]], 0.012, 5, 8), matte(['#4f7a3c', '#3f6a34', '#6a8f45'][i % 3], 0.8)));
  }
  pot.position.set(wx1 - 0.3, WIN.sill, ZB - 0.02);
  g.add(pot);

  // ---- door (left wall), hinged at the far end and swung wide so its corridor face, with the plate, looks into the room ----
  const door = F.officeDoor({ w: DOOR.z1 - DOOR.z0, h: DOOR.h, open: 1.78, plateTex: plateTex(), hinge: 1, wall: WT });
  door.position.set(X0, 0, (DOOR.z0 + DOOR.z1) / 2);
  door.rotation.y = Math.PI / 2;
  g.add(door);
  g.add(M(rbox(0.012, 0.13, 0.08, 0.004, 1), brass(0.25), { at: [X0 + 0.008, 1.3, DOOR.z1 + 0.28] }), M(cyl(0.006, 0.03, 6), matte('#22202a', 0.5), { at: [X0 + 0.025, 1.31, DOOR.z1 + 0.28], rot: [0, 0, 1.3], cast: false })); // light switch

  // ---- desk and what stands on it ----
  const desk = F.desk({ w: DESK.w, d: DESK.d, h: DESK.h });
  desk.position.set(DESK.x, 0, DESK.z);
  g.add(desk);
  const onDesk = (o, x, z, ry = 0, y = TOP) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  const lamp = onDesk(F.bankersLamp(), -1.0, -0.44, 0.5);
  onDesk(F.telephone(), -0.66, -0.36, 0.5);
  onDesk(F.tray('IN', 3), -0.95, -0.95, 0.12);
  onDesk(F.paperStack({ w: 0.28, d: 0.36, h: 0.13, seed: 6 }), 0.55, -0.7, -0.2);
  onDesk(F.inkwell(), 0.16, -0.76, -0.3);
  onDesk(F.slideRule(0.26), -0.6, -0.56, 0.2);
  onDesk(F.cup(), 0.07, -0.37, 1.0);
  const blot = M(rbox(PAGE_W + 0.2, 0.006, PAGE_D + 0.1, 0.003, 1), mapped(F.leatherTex('#5c2a26', 9, '#c9a24a'), 0.6), { at: [PAGE.x, TOP + 0.003, PAGE.z + 0.02], cast: false });
  g.add(blot);
  for (let i = 0; i < 2; i++) g.add(M(rbox(0.21, 0.034, 0.15, 0.006, 1), new THREE.MeshPhysicalMaterial({ color: ['#2f4a5a', '#7a2f2b'][i], roughness: 0.5, clearcoat: 0.35 }), { at: [-0.68, TOP + 0.017 + i * 0.035, -0.98], rot: [0, 0.2 - i * 0.5, 0] }));
  onDesk(F.inkPad(0.46, 0.2), 0.45, -1.0, -0.06);
  const chair = F.swivelChair({ seat: 0.55 });
  chair.position.set(SEAT.pos[0], 0, SEAT.pos[2] - 0.02);
  chair.rotation.y = 0.12;
  g.add(chair);

  // generic stack (before shot 17) and the memo stack (shot 17) share one spot at the front of the desk
  const MEMO_AT = V(-0.2, TOP, -0.44);
  const plainStack = F.paperStack({ w: 0.34, d: 0.44, h: 0.06, seed: 16 });
  plainStack.position.copy(MEMO_AT);
  plainStack.rotation.y = 0.08;
  const memo = F.paperStack({ w: 0.34, d: 0.44, h: 0.085, seed: 17, top: F.typedTex({ seed: 18, w: 512, h: 660, head: ['A METHOD OF', 'ESTIMATING PLANE', 'VULNERABILITY'], sub: 'S.R.G.   1943', lines: 9, headSize: 0.082 }) });
  memo.position.copy(MEMO_AT);
  memo.rotation.y = 0.05;
  memo.add(M(new THREE.TorusGeometry(0.022, 0.004, 5, 14, Math.PI * 1.5), steel(0.25), { at: [-0.13, 0.09, -0.19], rot: [Math.PI / 2, 0, 0.6], cast: false })); // paper clip
  g.add(plainStack, memo);

  // ---- the page Wald writes on: three sheets, the top one takes the stamp ----
  const sheets = [];
  for (let i = 0; i < 3; i++) {
    const s = F.sheet(F.typedTex({ seed: 20 + i, lines: i === 0 ? 7 : 15 }), PAGE_W, PAGE_D);
    s.userData.rest = V(PAGE.x + (i - 1) * 0.004, PAGE.y + 0.004 + (2 - i) * 0.003, PAGE.z);
    s.userData.yaw = 0.03 * (1 - i);
    g.add(s);
    sheets.push(s);
  }
  const MARK_YAW = 0.14, MARK_AT = [0.03, -0.14]; // where the stamp lands on the sheet: near its top, where he is writing
  const mark = M(new THREE.PlaneGeometry(0.46, 0.172).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: markTex(), roughness: 0.8, transparent: true, alphaTest: 0.35, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), { cast: false });
  mark.position.set(MARK_AT[0], 0.0015, MARK_AT[1]);
  mark.rotation.y = MARK_YAW;
  sheets[0].add(mark);

  // ---- the stamp ----
  const stamp = F.rubberStamp({ w: 0.46, d: 0.17 });
  g.add(stamp);
  const STAMP_REST = V(0.45, TOP + 0.036, -1.0), STAMP_DOWN = V(PAGE.x + MARK_AT[0], PAGE.y + 0.008, PAGE.z + MARK_AT[1]);
  const STAMP_HOVER = V(-0.04, TOP + 0.19, -1.1), STAMP_HIGH = V(-0.02, TOP + 0.31, -1.14), STAMP_AFTER = V(0.2, TOP + 0.3, -1.22);
  // Where the stamp is at time t. Returns { pos, yaw, tilt, squash, down } (down = 1 while it is pressed on the page).
  const _sp = V(0, 0, 0);
  function stampAt(t) {
    let yaw = -0.06, tilt = 0, squash = 1, down = 0;
    const a = CUT.s9 + 0.2, b = a + 0.7, c = STAMP_T - 0.36, d = STAMP_T - 0.13, e = STAMP_T + 0.2, f = STAMP_T + 0.55;
    if (t < a || t >= CUT.s10) _sp.copy(STAMP_REST);
    else if (t < b) { const k = ease(seg(t, a, b)); _sp.lerpVectors(STAMP_REST, STAMP_HOVER, k); _sp.y += Math.sin(k * Math.PI) * 0.1; yaw = lerp(-0.06, MARK_YAW, k); tilt = 0.25 * Math.sin(k * Math.PI); }
    else if (t < c) { _sp.copy(STAMP_HOVER); _sp.y += Math.sin((t - b) * 7) * 0.012; yaw = MARK_YAW; }
    else if (t < d) { const k = ease(seg(t, c, d)); _sp.lerpVectors(STAMP_HOVER, STAMP_HIGH, k); yaw = MARK_YAW; tilt = -0.22 * k; }
    else if (t < STAMP_T) { const k = seg(t, d, STAMP_T); _sp.lerpVectors(STAMP_HIGH, STAMP_DOWN, k * k); yaw = MARK_YAW; tilt = -0.22 * (1 - k); }
    else if (t < e) { _sp.copy(STAMP_DOWN); yaw = MARK_YAW; squash = 1 - 0.16 * Math.exp(-(t - STAMP_T) * 22); down = 1; }
    else { const k = ease(seg(t, e, f)); _sp.lerpVectors(STAMP_DOWN, STAMP_AFTER, k); yaw = lerp(MARK_YAW, 0.45, k); tilt = -0.25 * k; }
    return { pos: _sp, yaw, tilt, squash, down };
  }
  const _so = new THREE.Object3D();
  // The point a hand holds (top of the stamp's handle), in place space.
  function stampGrip(t, out = V(0, 0, 0)) {
    const s = stampAt(t);
    _so.position.copy(s.pos); _so.rotation.set(s.tilt, s.yaw, 0, 'YXZ'); _so.scale.set(1, s.squash, 1); _so.updateMatrix();
    return out.copy(stamp.userData.grip).applyMatrix4(_so.matrix);
  }

  // ---- sheets: where sheet i is at time t ----
  const APEX = V(-0.6, 1.5, -1.3), LAND = [V(-1.72, 0.02, -2.02), V(-1.38, 0.026, -2.2)];
  const _sh = new THREE.Object3D();
  _sh.rotation.order = 'YXZ';
  // Fills `o` (an Object3D) with sheet i's position and rotation at t. Returns the phase: 'rest', 'held', 'fly' or 'floor'.
  function sheetAt(i, t, o = _sh) {
    const s = sheets[i], rest = s.userData.rest, t0 = SNATCH[i];
    o.rotation.order = 'YXZ';
    if (t0 === undefined || t < t0 || t >= LATE) { o.position.copy(rest); o.rotation.set(0, s.userData.yaw, 0); return 'rest'; }
    const tau = t - t0;
    if (tau < HELD) {
      const k = tau / HELD, kk = k * k * (3 - 2 * k);
      o.position.lerpVectors(rest, APEX, kk);
      o.position.y += Math.sin(k * Math.PI) * 0.1;
      o.position.x += (i ? 0.06 : 0) * kk;
      o.rotation.set(-1.15 * kk, s.userData.yaw + 0.5 * kk, 0.7 * kk);
      return 'held';
    }
    const k = clamp01((tau - HELD) / 1.25);
    if (k >= 1) { o.position.copy(LAND[i]); o.rotation.set(0, 2.2 + i, 0); return 'floor'; }
    const land = LAND[i], q = 1 - (1 - k) * (1 - k);
    o.position.set(lerp(APEX.x + (i ? 0.06 : 0), land.x, q) + Math.sin(k * 9.5 + i) * 0.16 * (1 - k), lerp(APEX.y, land.y, Math.pow(k, 1.7)) + Math.sin(Math.min(1, k * 2.2) * Math.PI) * 0.16 * (1 - k), lerp(APEX.z, land.z, q));
    o.rotation.set(-1.15 * (1 - k) + Math.sin(k * 11 + i * 2) * 0.55 * (1 - k), 0.5 + (1.7 + i) * k, 0.7 * (1 - k) + Math.sin(k * 8 + 1) * 0.5 * (1 - k));
    return 'fly';
  }
  // The corner of sheet i that a hand takes, in place space.
  const SHEET_CORNER = V(-PAGE_W / 2 + 0.04, 0, 0.0);
  function sheetGrip(i, t, out = V(0, 0, 0)) {
    sheetAt(i, t, _sh);
    _sh.updateMatrix();
    return out.copy(SHEET_CORNER).applyMatrix4(_sh.matrix);
  }

  // ---- the model on its brass stand, with a ring for each engine ----
  const MODEL_S = 0.04, MODEL_AT = V(0.44, TOP + 0.37, -0.44);
  const model = new THREE.Group();
  const bomber = makeBomber({ seed: 5, detail: false, holes: 0, flying: true, chocks: false });
  model.add(bomber);
  const rings = [];
  for (const side of [1, -1]) for (const z of [2.55, 5.05]) {
    const s = z / 7.6;
    const ring = M(new THREE.TorusGeometry(1.06, 0.12, 10, 40), glow('#ffd23e', 3.2), { cast: false, receive: false, rot: [0, Math.PI / 2, 0], at: [2.35 - 0.7 * s + 0.1 + 1.45, -0.38 + Math.tan(0.07) * z - 0.06, side * (0.85 + z)] });
    ring.userData.order = rings.length;
    model.add(ring);
    rings.push(ring);
  }
  model.scale.setScalar(MODEL_S);
  model.position.copy(MODEL_AT);
  model.rotation.set(0, -2.02, 0.16, 'YXZ'); // nose toward the camera side and a little to the left, climbing
  g.add(model);
  const standBase = V(MODEL_AT.x + 0.03, TOP, MODEL_AT.z - 0.05);
  g.add(M(lathe([[0, 0], [0.085, 0], [0.09, 0.012], [0.05, 0.026], [0.02, 0.04], [0, 0.04]], 24), brass(0.18), { at: [standBase.x, TOP, standBase.z] }));
  g.add(M(pipe([[standBase.x, TOP + 0.03, standBase.z], [standBase.x + 0.02, TOP + 0.2, standBase.z - 0.03], [MODEL_AT.x, MODEL_AT.y - 0.045, MODEL_AT.z]], 0.008, 8, 16), brass(0.18)));
  g.add(M(new THREE.SphereGeometry(0.014, 10, 8), brass(0.15), { at: [MODEL_AT.x, MODEL_AT.y - 0.045, MODEL_AT.z] }));

  // ---- chart on an easel, right of the desk ----
  const EASEL = { x: 2.12, z: -0.3, ry: -0.5 };
  const easel = F.easel({ w: 1.3, h: 1.72, bottom: 0.56 });
  easel.position.set(EASEL.x, 0, EASEL.z);
  easel.rotation.y = EASEL.ry;
  g.add(easel);
  const board = easel.userData.board, CH_W = 1.16, CH_H = 1.22, CH_Y = -0.2;
  let engUV = [];
  const chartT = canvasTex(1024, Math.round((1024 * CH_H) / CH_W), (c, w, h) => { engUV = drawHitChart(c, w, h); });
  const chart = F.card(chartT, CH_W, CH_H, { rough: 0.8 });
  chart.receiveShadow = true;
  chart.position.set(0, CH_Y, 0.013);
  board.add(chart);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) board.add(at(F.pin(sx > 0 ? '#27344f' : '#d2a640'), sx * (CH_W / 2 - 0.035), CH_Y + sy * (CH_H / 2 - 0.035), 0.012));
  const cardM = F.card(cardTex(), 0.92, 0.395, { rough: 0.8 });
  cardM.position.set(0.1, 0.63, 0.016);
  cardM.rotation.z = -0.035;
  board.add(cardM);
  board.add(at(F.pin('#b3262a'), 0.1, 0.63 + 0.165, 0.016), at(F.pin('#b3262a'), -0.3, 0.63 + 0.17, 0.016));
  const engMarks = engUV.map(([u, v]) => { const o = new THREE.Object3D(); o.position.set((u - 0.5) * CH_W, CH_Y + (v - 0.5) * CH_H, 0.018); board.add(o); return o; });
  const ptr = F.pointer(0.62);
  g.add(ptr);

  // ---- furniture round the walls ----
  const bc = F.bookcase({ w: 2.05, h: 2.45, d: 0.36, shelves: 5, seed: 3 });
  bc.position.set(X0 + 0.19, 0, -0.72);
  bc.rotation.y = Math.PI / 2;
  g.add(bc);
  const bb = F.blackboard({ w: 1.32, h: 1.2, draw: chalk });
  bb.position.set(-2.18, 1.72, ZB);
  g.add(bb);
  const tt = F.smallTable({ w: 1.08, d: 0.5, h: 0.7 });
  tt.position.set(-2.02, 0, -2.2);
  g.add(tt);
  g.add(at(F.typewriter(), -2.28, 0.7, -2.2, 0.12), at(F.calculator(), -1.72, 0.7, -2.18, -0.2));
  g.add(at(F.paperStack({ w: 0.3, d: 0.4, h: 0.1, seed: 31 }), -2.0, 0.215, -2.2, 0.1));
  for (const [i, x] of [[1, 1.86], [2, 2.44]]) { const fc = F.filingCabinet({ seed: i }); fc.position.set(x, 0, ZB + 0.33); g.add(fc); }
  const fan = F.deskFan();
  fan.position.set(1.84, 1.4, ZB + 0.36);
  fan.rotation.y = 0.5;
  g.add(fan);
  g.add(at(F.radio(), 2.46, 1.4, ZB + 0.3, -0.25));
  const clock = F.wallClock(0.25);
  clock.position.set(2.2, 2.52, ZB);
  g.add(clock);
  const cal = F.card(calendarTex(), 0.4, 0.58, { rough: 0.8 });
  cal.position.set(1.62, 2.18, ZB + 0.012);
  cal.rotation.z = 0.02;
  g.add(cal, M(cyl(0.008, 0.02, 6), brass(0.2), { at: [1.62, 2.5, ZB + 0.012], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(at(F.framed(0.44, 0.34, PICTURES.diploma, { gilt: true }), 2.74, 2.05, ZB));
  // right wall: two pictures; left wall: one between the bookcase and the door, one beyond the door
  const onRight = (o, y, z) => { o.position.set(X1, y, z); o.rotation.y = -Math.PI / 2; g.add(o); };
  onRight(F.framed(0.7, 0.5, PICTURES.hills, { seed: 2 }), 2.0, -1.45);
  onRight(F.framed(0.5, 0.62, PICTURES.graph, { seed: 3 }), 2.0, 0.45);
  onRight(F.framed(0.62, 0.46, PICTURES.boat, { gilt: true }), 1.95, 2.4);
  const onLeft = (o, y, z) => { o.position.set(X0, y, z); o.rotation.y = Math.PI / 2; g.add(o); };
  onLeft(F.framed(0.5, 0.4, PICTURES.boat, { seed: 4 }), 2.05, 2.6);
  const gl = F.globe();
  gl.position.set(-2.12, 0, 0.12);
  g.add(gl);
  const vchair = F.sideChair();
  vchair.position.set(-1.25, 0, 0.72);
  vchair.rotation.y = Math.PI - 0.45;
  g.add(vchair);
  g.add(at(F.wasteBasket({ seed: 2 }), -1.62, 0, -0.2, 0.4));
  const fallen = F.sheet(F.typedTex({ seed: 33 }), 0.3, 0.4);
  fallen.position.set(-1.2, 0.02, 0.05);
  fallen.rotation.y = 0.8;
  g.add(fallen);
  g.add(at(F.rug(3.5, 2.3, { seed: 3 }), 0.1, 0, 0.95, 0));
  const stand = F.coatStand();
  stand.position.set(2.46, 0, 1.22);
  stand.rotation.y = -0.6;
  g.add(stand);
  const SUIT = { x: 1.72, z: 1.62, ry: -0.2 };
  const suit = F.suitcase({ tag: 'VIENNA' });
  suit.position.set(SUIT.x, 0.014, SUIT.z);
  suit.rotation.y = SUIT.ry;
  g.add(suit);
  const pend = F.pendant({ drop: 0.82 });
  pend.position.set(-0.3, H, 1.25);
  g.add(pend);
  g.add(M(lathe([[0, 0], [0.34, 0], [0.33, -0.02], [0.2, -0.035], [0, -0.04]], 28), ceilM, { at: [-0.3, H, 1.25], cast: false })); // ceiling rose

  // ---- lamps that light (no shadows of their own; the sun is the only shadow caster) ----
  const pl = new THREE.PointLight('#ffdcae', 6, 11, 2);
  pl.position.set(-0.3, H - 0.86, 1.25);
  const ll = new THREE.PointLight('#fff0c2', 0.7, 3.2, 2);
  ll.position.copy(lamp.userData.bulb).applyAxisAngle(new THREE.Vector3(0, 1, 0), lamp.rotation.y).add(lamp.position);
  ll.position.y -= 0.03;
  const cl = new THREE.PointLight('#ffd9a0', 2.2, 5, 2);
  cl.position.set(X0 - 1.0, 2.5, 1.3);
  g.add(pl, ll, cl);
  g.add(M(new THREE.SphereGeometry(0.11, 14, 10), glow('#ffe2ae', 1.8), { at: [X0 - 1.0, 2.75, 1.3], cast: false }));

  // ---- the people ----
  const wald = makeStickman({ costume: { kind: 'suit', jacket: '#3f5488', tie: '#c44140' }, hair: 'side', hairColor: '#4a3020', glasses: true });
  const official = makeStickman({ costume: { kind: 'uniform' }, hat: 'peaked', moustache: true });
  const colleague = makeStickman({ costume: { kind: 'suit', jacket: '#5a4a3c', tie: '#2e7d4f' }, hair: 'short', hairColor: '#2b2420' });
  g.add(wald.g, official.g, colleague.g);
  const pen = F.fountainPen();
  g.add(pen);

  // ---- anchors ----
  g.updateMatrixWorld(true);
  const local = (o, v = V(0, 0, 0)) => o.localToWorld(v); // g is at the origin while it is built, so world = place space
  const chartEngines = engMarks.map((o) => local(o).toArray());
  const boardN = V(0, 0, 1).transformDirection(board.matrixWorld);
  const arr = (v) => v.toArray().map((n) => Math.round(n * 1000) / 1000);
  const anchors = {
    waldSeat: { pos: SEAT.pos, yaw: SEAT.yaw, seatHip: SEAT.seatHip },
    waldAtChart: { pos: [1.26, 0, 0.3], yaw: 0.3 },
    officialStand: { pos: [0.38, 0, -1.45], yaw: -0.3 },
    colleagueStand: { pos: [-0.9, 0, -1.45], yaw: 0.32 },
    door: { pos: [X0 + 0.45, 0, (DOOR.z0 + DOOR.z1) / 2], yaw: Math.PI / 2 },
    deskPage: arr(PAGE),
    chartEngines: chartEngines.map((p) => p.map((n) => Math.round(n * 1000) / 1000)),
    chartNormal: arr(boardN),
    chartCard: arr(local(cardM)),
    stampRest: arr(STAMP_REST),
    stampDown: arr(STAMP_DOWN),
    sheetApex: arr(APEX),
    suitcase: [SUIT.x, 0.014, SUIT.z],
    suitcaseTag: arr(local(suit.userData.tag, V(0.12, 0, 0))),
    doorPlate: arr(local(door.userData.plate)),
    memo: arr(V(MEMO_AT.x, TOP + 0.09, MEMO_AT.z)),
    model: arr(MODEL_AT),
    lamp: arr(ll.position),
    skyline: [WIN.x, 2.0, ZB],
  };

  // ---- static stand-ins for the acting ----
  const _v = V(0, 0, 0), _w = V(0, 0, 0), _q = new THREE.Quaternion(), UP = V(0, 1, 0);
  const place = (a, an) => { a.g.position.set(...an.pos); a.g.rotation.y = an.yaw; };
  const toActor = (a, p) => { _v.copy(p).sub(a.g.position).applyAxisAngle(UP, -a.g.rotation.y); return [_v.x, _v.y, _v.z]; };
  const fromActor = (a, v) => v.applyAxisAngle(UP, a.g.rotation.y).add(a.g.position);
  function seated(p, t, writing) {
    p.hip = SEAT.seatHip; p.pitch = 0.1;
    p.footL = [0.13, 0, 0.19]; p.footR = [-0.13, 0, 0.19]; p.toeL = 0.2; p.toeR = -0.2;
    p.handL = [0.36, TOP + 0.05, 0.4]; p.poleL = [0.8, 0.5, -0.3];
    p.handR = writing ? [-0.06 + Math.sin(t * 13) * 0.035, TOP + 0.11, 0.5 + Math.sin(t * 5.3) * 0.02] : [-0.2, TOP + 0.05, 0.4];
    p.poleR = [-0.7, 0.75, -0.2]; p.gripR = writing ? 1 : 0;
    p.head = [0, writing ? 0.24 : 0.05, 0];
  }
  // The desk scene is ONE flight, so nobody may pop in or out in view. People who come and go are walked by the
  // animation framework; at the desk they take the hand-written poses, and the two are blended where they meet.
  const cast = makeCast();
  const T_OFF_IN = 23.9, T_OFF_STEP = STAMP_T + 0.8; // the official is there once the camera has looked at the suitcase; he steps back after stamping
  const offR = cast.add('official', official, { at: anchors.officialStand.pos, yaw: anchors.officialStand.yaw, face: 'smug' });
  offR.at(T_OFF_STEP).walkTo([0.98, 0, -1.62], { yaw: -0.55, speed: 0.9 });
  offR.at(T_OFF_STEP + 0.5).lookAt(() => [SEAT.pos[0], 1.25, SEAT.pos[2]]);
  offR.at(T_OFF_STEP + 0.9).handsOnHips();
  const T_COL = 25.45; // the colleague comes in by the door while the camera is on the stamp
  const colR = cast.add('colleague', colleague, { at: [X0 + 0.5, 0, 1.2], yaw: Math.PI / 2, face: 'smug' });
  colR.at(T_COL).walkTo([-1.9, 0, 0.9], { speed: 1.25 }).then.walkTo([-1.6, 0, -1.45], { speed: 1.25 }).then.walkTo(anchors.colleagueStand.pos, { speed: 1.1, yaw: anchors.colleagueStand.yaw });
  const lastLeg = colR.baseCues[colR.baseCues.length - 1], T_COL_AT = lastLeg.t0 + lastLeg.dur;

  function stampMods(p, t) {
    const L = ease(seg(t, CUT.s9, CUT.s9 + 0.5)); // he leans away as the official looms
    p.roll = L * (t > STAMP_T - 0.45 ? -0.24 : -0.15); p.shift = [-0.07 * L, 0];
    p.face = t < STAMP_T ? (t > STAMP_T - 0.5 ? 'worried' : 'calm') : 'shock';
    if (t > STAMP_T - 0.45) { p.head = [0.25, t < STAMP_T ? -0.12 : 0.16, 0]; p.pitch = 0; p.handR = [-0.36, 1.12, 0.22]; p.handL = [0.4, 1.12, 0.2]; p.poleR = [-0.6, -0.8, -0.2]; p.poleL = [0.6, -0.8, -0.2]; p.gripR = 0; }
  }
  function snatchMods(p, t) {
    const k = t > SNATCH[0];
    p.face = k ? 'worried' : 'deadpan';
    p.head = [k && t < SNATCH[0] + 0.6 ? -0.5 : 0, 0.2, 0];
  }
  function block(t) {
    const desk = t >= CUT.s9 && t < CUT.s11, s11 = t >= CUT.s11 && t < LATE, late = t >= LATE;
    // Wald
    let p = wald.rest();
    if (s11) {
      place(wald, anchors.waldAtChart);
      // the pointer runs from his hand to an engine; it draws back a little and strikes on each tap
      const k = ease(seg(t, TAPS[0] + 0.12, TAPS[1] - 0.1));
      _w.set(...chartEngines[1]).lerp(_v.set(...chartEngines[2]), k);
      const near = Math.min(Math.abs(t - TAPS[0] - 0.04), Math.abs(t - TAPS[1] - 0.04));
      const back = t > TAPS[1] + 0.3 ? 0.02 : 0.11 * clamp01(near / 0.14);
      _w.addScaledVector(boardN, 0.012);
      const sh = fromActor(wald, V(wald.spec.shoulder[0], wald.spec.hipY + wald.spec.shoulder[1], 0));
      const d = _w.clone().sub(sh), dist = d.length();
      d.multiplyScalar(1 / dist);
      const L = ptr.userData.tip.y, hand = _w.clone().addScaledVector(d, -(L + back));
      p.handL = toActor(wald, hand); p.gripL = 1; p.poleL = [0.5, -0.8, -0.4];
      p.handR = [-0.26, 0.7, 0.12]; p.poleR = [-1, 0, -0.3];
      p.twist = 0.3; p.head = t < W.everyPlane - 0.1 ? [0.75, -0.08, 0] : [-0.1, 0, 0.04];
      p.face = t < W.everyPlane - 0.1 ? 'think' : 'smug';
      wald.setPose(p);
      ptr.visible = true;
      ptr.position.copy(hand);
      ptr.quaternion.setFromUnitVectors(UP, d);
      pen.visible = false;
    } else {
      place(wald, anchors.waldSeat);
      seated(p, t, !late);
      if (desk) {
        const a = wald.rest(), b = wald.rest();
        seated(a, t, true); stampMods(a, t);
        seated(b, t, true); snatchMods(b, t);
        p = blendPose(wald.spec, a, b, ease(seg(t, CUT.s10 - 0.3, CUT.s10 + 0.15)), {});
      } else if (late) { p.face = 'happy'; p.head = [0.5, 0.12, 0]; p.handR = [-0.2, TOP + 0.05, 0.4]; }
      wald.setPose(p);
      ptr.visible = false;
      pen.visible = true;
      if (late) { pen.position.set(0.1, TOP + 0.014, -0.86); pen.rotation.set(Math.PI / 2, 0, 0.5); } else {
        // in the writing hand, nib down on the page
        const hr = wald.J.H.R;
        _v.set(hr.x + 0.02, hr.y - 0.015, hr.z + 0.01);
        fromActor(wald, _v);
        pen.position.copy(_v);
        pen.rotation.set(Math.PI - 0.5, 0, 0.25);
      }
    }
    // the official: at the desk with the stamp, then a step back to watch
    official.g.visible = t >= T_OFF_IN && t < CUT.s11;
    if (official.g.visible) {
      place(official, anchors.officialStand);
      const o = official.rest();
      o.pitch = 0.15; o.twist = -0.15; o.roll = 0.04;
      o.handR = toActor(official, stampGrip(t, _w)); o.gripR = 1; o.poleR = [-0.8, 0.5, -0.4];
      o.handL = [0.23, 0.66, 0.06]; o.poleL = [1, 0, -0.3];
      o.head = [-0.3, 0.04, 0]; o.face = t < STAMP_T + 0.3 ? 'stern' : 'smug';
      if (t <= T_OFF_STEP) official.setPose(o);
      else {
        const P = offR.poseAt(t); // also moves him
        official.setPose(blendPose(official.spec, o, P, ease(seg(t, T_OFF_STEP, T_OFF_STEP + 0.3)), {}));
      }
    }
    // the colleague: walks in, then snatches the pages
    colleague.g.visible = t >= T_COL && t < CUT.s11;
    if (colleague.g.visible) {
      const P = colR.poseAt(t); // also moves him
      if (t < T_COL_AT) colleague.setPose(P);
      else {
        place(colleague, anchors.colleagueStand);
        const c = colleague.rest();
        c.pitch = 0.22; c.roll = -0.06;
        // the near hand goes to the page before each snatch, rides the sheet while it is held, then lets go
        const idle = _w.set(-0.62, 1.12, -1.05);
        let hand = idle.clone(), grip = 0;
        for (let i = 0; i < SNATCH.length; i++) {
          const t0 = SNATCH[i];
          if (t >= t0 - 0.42 && t < t0) hand = idle.clone().lerp(sheetGrip(i, t0, V(0, 0, 0)), ease(seg(t, t0 - 0.42, t0 - 0.04)));
          else if (t >= t0 && t < t0 + HELD) { hand = sheetGrip(i, t, V(0, 0, 0)); grip = 1; }
          else if (t >= t0 + HELD && t < t0 + HELD + 0.35) hand = sheetGrip(i, t0 + HELD, V(0, 0, 0)).lerp(idle, ease(seg(t, t0 + HELD, t0 + HELD + 0.35)));
        }
        c.handL = toActor(colleague, hand); c.gripL = grip; c.poleL = [0.6, 0.6, -0.5];
        c.handR = [-0.33, 1.0, 0.16]; c.poleR = [-1, -0.3, -0.2];
        c.head = [0.3, 0.1, -0.06]; c.face = t > SNATCH[0] - 0.3 ? 'laugh' : 'smug';
        colleague.setPose(blendPose(colleague.spec, P, c, ease(seg(t, T_COL_AT, T_COL_AT + 0.35)), {}));
      }
    }
  }

  // ---- time ----
  const skyBase = city.userData.sky.color.clone(), skyLate = new THREE.Color(1.5, 1.08, 0.74), hazeBase = new THREE.Color('#f0cf9e'), hazeLate = new THREE.Color('#f2b676');
  function update(t) {
    const late = t >= LATE;
    // stamp and its mark
    const s = stampAt(t);
    stamp.position.copy(s.pos);
    stamp.rotation.set(s.tilt, s.yaw, 0, 'YXZ');
    stamp.scale.set(1, s.squash, 1);
    mark.visible = t >= STAMP_T && !late;
    // sheets
    for (let i = 0; i < sheets.length; i++) sheetAt(i, t, sheets[i]);
    // shot 17 dressing
    memo.visible = late;
    plainStack.visible = !late;
    for (const r of rings) {
      const k = seg(t, RINGS_T + r.userData.order * 0.035, RINGS_T + r.userData.order * 0.035 + 0.24);
      r.visible = k > 0;
      const b = k - 1;
      r.scale.setScalar(Math.max(0.001, 1 + 2.6 * b * b * b + 1.6 * b * b) * (1 + 0.05 * Math.sin((t - RINGS_T) * 9) * (k >= 1 ? 1 : 0)));
    }
    // small life: clock, fan
    const mins = (late ? 5 * 60 + 35 : 4 * 60 + 38) + t / 60, hands = clock.userData.hands;
    hands.s.rotation.z = -((t % 60) / 60) * TAU;
    hands.m.rotation.z = -((mins % 60) / 60) * TAU;
    hands.h.rotation.z = -((mins / 60) / 12) * TAU;
    fan.userData.blades.rotation.z = t * 19;
    // the hour
    city.userData.sky.color.copy(late ? skyLate : skyBase);
    for (const h of city.userData.haze) h.color.copy(late ? hazeLate : hazeBase);
    if (blocking) block(t);
  }
  if (!blocking) {
    official.g.visible = colleague.g.visible = true;
    wald.g.position.set(...SEAT.pos); official.g.position.set(...anchors.officialStand.pos); colleague.g.position.set(...anchors.colleagueStand.pos);
    pen.position.set(0.1, TOP + 0.014, -0.86); pen.rotation.set(Math.PI / 2, 0, 0.5);
    ptr.position.set(1.7, 0.6, -0.1); ptr.rotation.set(0, 0, 0.2);
  }
  update(0);

  const props = {
    stamp, // driven by update(t) via stampAt(t); a hand holds it at stampGrip(t)
    stampAt, stampGrip,
    mark, // appears on sheets[0] at STAMP_T
    sheets, // [0] top (takes the stamp, leaves at SNATCH[0]), [1] leaves at SNATCH[1], [2] stays; driven by update(t) via sheetAt(i, t)
    sheetAt, sheetGrip,
    memo, plainStack, // update(t) shows the memo from t = LATE on
    model, rings, // rings pop at RINGS_T (update)
    pen, // blocking puts it in Wald's writing hand; with blocking off it lies by the inkwell: parent it to wald.sockets.handR
    pointer: ptr, // blocking aims it from Wald's hand at the chart; with blocking off it leans on the easel ledge
    lampLight: ll, ceilingLight: pl,
    times: { STAMP_T, SNATCH, HELD, TAPS, RINGS_T, LATE },
  };
  return { g, update, shots: officeShots(), anchors, props, cast: { wald, official, colleague }, mood: OFFICE_MOOD, moodLate: OFFICE_LATE };
}

// ---- the five shots (positions relative to the place origin; the caller adds `origin`) -------------------------
export function officeShots() {
  const base = { mood: OFFICE_MOOD, shadow: 8.5, hazeD: 0.018, band: 0.03 };
  return [
    { // ONE flight: door plate -> Wald -> the skyline -> the Vienna suitcase -> the stamp from above -> the snatched pages
      ...base, name: 'office: Wald, New York, Vienna, RESTRICTED, pages snatched', from: CUT.s8, to: CUT.s11, in: 'flash',
      T: [CUT.s8, 20.85, 21.5, W.newYork + 0.05, W.fled + 0.08, 24.7, 25.9, 26.6, STAMP_T - 0.06, 28.0, 29.0, 30.4, CUT.s11],
      pos: [[-1.75, 1.3, 4.95], [-1.1, 1.5, 4.9], [-0.1, 1.7, 4.5], [0.75, 1.8, 4.3], [1.5, 1.2, 4.5], [1.6, 1.0, 4.1],
        [-1.7, 1.75, 2.9], [-1.35, 2.3, 2.25], [-1.05, 2.7, 1.7], [-0.9, 2.6, 1.5], [0.95, 1.75, 2.4], [0.65, 1.8, 2.1], [0.4, 1.86, 1.85]],
      look: [[-2.6, 1.24, 0.63], [-1.6, 1.3, -0.3], [-0.2, 1.45, -1.5], [-0.05, 1.9, -2.6], [1.78, 0.22, 1.7], [1.8, 0.18, 1.7],
        [0.0, 1.2, -1.3], [-0.03, 1.1, -1.25], [-0.1, 0.96, -1.12], [-0.1, 0.94, -1.1], [-0.5, 1.22, -1.3], [-0.55, 1.26, -1.3], [-0.6, 1.3, -1.35]],
      fov: [30, 30, 30, 30, 30, 30, 38, 40, 40, 40, 37, 36, 36],
      focus: [4.2, 5.2, 6.0, 6.3, 3.0, 2.55, 4.37, 3.83, 3.49, 3.24, 4.0, 3.64, 3.34], K: [44, 40, 34, 22, 50, 56, 40, 40, 40, 40, 44, 44, 44],
    },
    { // he has got up and gone to the chart: the one join inside the office
      ...base, name: 'office: the clean engines', from: CUT.s11, to: CUT.s12, in: 'whip', dir: 1,
      T: [CUT.s11, 33.4, W.everyPlane + 0.1, CUT.s12],
      pos: [[0.5, 1.5, 3.7], [0.85, 1.55, 3.2], [1.3, 1.78, 2.75], [1.55, 1.92, 2.45]],
      look: [[1.7, 1.3, 0.0], [1.8, 1.35, -0.1], [2.0, 1.72, -0.2], [2.1, 1.95, -0.25]],
      fov: 32, focusOn: [1.9, 1.5, -0.2], K: 40,
    },
    { // the memo, the model, the rings
      ...base, mood: OFFICE_LATE, name: 'office: memo and model', from: CUT.s17, to: CUT.s18, in: 'flash',
      T: [CUT.s17, 58.7, 59.9, CUT.s18],
      pos: [[-0.2, 1.95, 0.55], [-0.08, 1.9, 0.62], [0.5, 1.62, 1.0], [0.7, 1.48, 1.3]],
      look: [[-0.2, 0.92, -0.44], [-0.14, 0.96, -0.46], [0.34, 1.14, -0.46], [0.42, 1.2, -0.45]],
      fov: 36, focus: [1.45, 1.45, 1.6, 1.85], K: 42,
    },
  ];
}
