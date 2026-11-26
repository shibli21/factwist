// 023: the video's own props. Our own invented game-show set (not the real show's): a tall board of glossy square
// tiles with a marquee of chasing bulbs, podiums with red buttons and LED scores, a jack-in-the-box thief creature for
// the lose tiles; the 1980s TV and VCR; the ice-cream truck; the control-room console and monitors.
// Every moving part is driven by a pure function of t (the place calls update(t)).
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, glass, metal, canvasTex, ink, charMat } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, rng } from '@kit/toy/parts.js';
import { back, ease } from '@kit/actor';

export const FONT = (s) => `800 ${s}px Poppins, "Arial Black", sans-serif`;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const memo = (map, k, f) => { if (!map.has(k)) map.set(k, f()); return map.get(k); };

// ================= the board =================
// 16 tiles round the edge of a 4 x 6 grid, numbered clockwise from the top left: top row 1-4 (left to right), right side
// 5-8 (top to bottom), bottom row 9-12 (right to left), left side 13-16 (bottom to top). Squares 4 and 8 always pay cash
// plus a spin (the story's two squares). The board stands on y = 0 and faces +z.
export const BOARD = { cols: 4, rows: 6, tile: 1.0, pitch: 1.12, base: 0.85 };
export const PAY = [4, 8];
export const THIEF = [3, 6, 10, 13, 15];
const KIND = (n) => (PAY.includes(n) ? 'pay' : THIEF.includes(n) ? 'thief' : n === 11 ? 'trip' : 'cash');
const VALUE = { 1: '$500', 2: '$1,000', 5: '$300', 7: '$2,000', 9: '$800', 12: '$1,500', 14: '$600', 16: '$2,500', 4: '$1,000', 8: '$1,250' };
export function cellOf(n) {
  if (n <= 4) return [n - 1, 0];
  if (n <= 8) return [3, n - 4];
  if (n <= 12) return [12 - n, 5];
  return [0, 17 - n];
}
// tile centre in board space
export function tileXY(n) {
  const [c, r] = cellOf(n), B = BOARD;
  return [(c - 1.5) * B.pitch, B.base + (B.rows - 0.5 - r) * B.pitch];
}
export const BOARD_W = BOARD.cols * BOARD.pitch + 0.7, BOARD_TOP = BOARD.base + BOARD.rows * BOARD.pitch + 0.35;

// the five light paths (the story: five fixed patterns). Each is a loop of tile numbers the light hops through.
export const PATTERNS = [
  [2, 9, 15, 4, 12, 6, 1, 8, 14, 3, 11, 5, 16, 10, 7, 13],
  [7, 13, 1, 10, 4, 15, 9, 2, 12, 6, 16, 8, 3, 14, 5, 11],
  [12, 3, 8, 16, 5, 1, 14, 10, 4, 7, 13, 2, 9, 15, 11, 6],
  [5, 16, 11, 2, 13, 8, 6, 12, 1, 15, 4, 9, 3, 10, 14, 7],
  [14, 4, 10, 6, 15, 2, 11, 7, 13, 1, 9, 5, 12, 8, 16, 3],
];
export const HOP = 0.16; // seconds per hop
// Which tile is lit at t. stops: [{ at, n, hold }] the light stops on tile n at `at` for `hold` s and blinks.
// Returns { n, stop } (stop = seconds since it stopped, or -1).
export function lightAt(t, { pattern = 0, stops = [], t0 = 0 } = {}) {
  for (const s of stops) if (t >= s.at && t < s.at + (s.hold ?? 0.7)) return { n: s.n, stop: t - s.at };
  const p = PATTERNS[pattern % 5], k = Math.floor((t - t0) / HOP);
  return { n: p[((k % p.length) + p.length) % p.length], stop: -1 };
}

const tileTexCache = new Map();
export function drawThiefIcon(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#8a4fc0'; c.beginPath(); c.ellipse(0, 6, 40, 38, 0, 0, 6.283); c.fill();
  c.beginPath(); c.moveTo(-30, -18); c.lineTo(-22, -46); c.lineTo(-10, -26); c.fill(); c.beginPath(); c.moveTo(30, -18); c.lineTo(22, -46); c.lineTo(10, -26); c.fill();
  c.fillStyle = '#1b1220'; c.beginPath(); c.roundRect(-38, -8, 76, 20, 10); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-14, 2, 8, 0, 6.283); c.arc(14, 2, 8, 0, 6.283); c.fill();
  c.fillStyle = '#1b1220'; c.beginPath(); c.arc(-12, 3, 3.5, 0, 6.283); c.arc(16, 3, 3.5, 0, 6.283); c.fill();
  c.strokeStyle = '#1b1220'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(0, 20, 16, 0.2, Math.PI - 0.2); c.stroke();
  c.fillStyle = '#fff'; c.fillRect(-8, 30, 6, 6); c.fillRect(3, 30, 6, 6);
  c.restore();
}
function tileTex(n) {
  return memo(tileTexCache, n, () => canvasTex(256, 256, (c, w, h) => {
    const k = KIND(n);
    const bg = { cash: '#2457b0', pay: '#1f9a58', thief: '#b8263a', trip: '#e07a1e' }[k];
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, bg); g.addColorStop(1, new THREE.Color(bg).multiplyScalar(0.62).getStyle());
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const fit = (t, y, size) => { c.font = FONT(size); const m = c.measureText(t).width; if (m > w - 44) c.font = FONT((size * (w - 44)) / m); c.fillText(t, w / 2, y); };
    if (k === 'thief') drawThiefIcon(c, w / 2, h / 2 + 4, 1.9);
    else if (k === 'trip') { fit('TRIP', h / 2 - 8, 74); c.font = FONT(34); c.fillText('+ $500', w / 2, h / 2 + 52); }
    else if (k === 'pay') { fit(VALUE[n], h / 2 - 24, 70); c.fillStyle = '#ffe27a'; fit('+ SPIN', h / 2 + 46, 56); }
    else fit(VALUE[n], h / 2, 78);
    // tile number in the corner
    c.fillStyle = 'rgba(10,14,30,0.55)'; c.beginPath(); c.arc(40, 40, 24, 0, 6.283); c.fill();
    c.fillStyle = '#fff'; c.font = FONT(30); c.fillText(String(n), 40, 42);
  }));
}
// the centre panel: our show's emblem, a gold star with a dollar sign, and rays
const centreTex = () => canvasTex(256, 512, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, h * 0.6);
  g.addColorStop(0, '#3b2a8a'); g.addColorStop(1, '#130f3a');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.translate(w / 2, h / 2);
  for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); c.fillStyle = i % 2 ? 'rgba(255,214,110,0.10)' : 'rgba(120,170,255,0.08)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-30, -h); c.lineTo(30, -h); c.fill(); }
  c.restore();
  const star = (cx, cy, R, r, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r : R; c.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } c.fill(); };
  star(w / 2, h / 2, 112, 48, '#f6c35a'); star(w / 2, h / 2, 96, 40, '#ffdf86');
  c.fillStyle = '#7a3a10'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(96); c.fillText('$', w / 2, h / 2 + 8);
  c.fillStyle = '#ffe9b0'; c.font = FONT(30);
  c.fillText('STOP!', w / 2, h * 0.17); c.fillText('STOP!', w / 2, h * 0.84);
});

// The board. detail: false skips the bulbs and bolts (for a distant copy seen through glass).
// Returns { g, tiles, center(n) -> Vector3 in board space, update(t, lit) } where lit = lightAt(...).
export function makeBoard({ detail = true } = {}) {
  const g = new THREE.Group(), B = BOARD;
  const W = BOARD_W, H = BOARD_TOP;
  const navy = paint('#1b2a6b', { roughness: 0.22 }), purple = paint('#4a2a8a', { roughness: 0.24 });
  // the frame: a glossy navy slab with gold trim and a purple crest on top, on a stepped steel plinth
  g.add(M(rbox(W, H - 0.25, 0.5, 0.12), navy, { at: [0, (H - 0.25) / 2 + 0.25, -0.3] }));
  g.add(M(rbox(W + 0.5, 0.25, 1.1, 0.06), steel(0.3), { at: [0, 0.125, -0.1] }), M(rbox(W + 0.2, 0.12, 0.9, 0.04), paint('#c8262c'), { at: [0, 0.31, -0.12] }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.16, H - 0.3, 0.16, 0.06), brass(0.18), { at: [s * (W / 2 - 0.02), H / 2 + 0.1, 0.0] }));
    // side pillars with red and white stripes and a ball on top
    const pil = new THREE.Group();
    pil.add(M(cyl(0.22, H + 0.4, 28), paint('#efe6d6'), { at: [0, (H + 0.4) / 2, 0] }));
    for (let i = 0; i < 9; i++) pil.add(M(cyl(0.225, 0.22, 28), paint('#c8262c'), { at: [0, 0.6 + i * ((H - 0.6) / 9), 0] }));
    pil.add(M(new THREE.SphereGeometry(0.34, 28, 18), brass(0.15), { at: [0, H + 0.62, 0] }), M(cyl(0.3, 0.12, 28), brass(0.2), { at: [0, H + 0.38, 0] }), M(cyl(0.32, 0.2, 28), brass(0.25), { at: [0, 0.1, 0] }));
    at(pil, s * (W / 2 + 0.35), 0, -0.15);
    g.add(pil);
  }
  // crest: a purple arch with a gold star
  const crest = new THREE.Shape();
  crest.moveTo(-W / 2 + 0.1, 0); crest.quadraticCurveTo(0, 1.6, W / 2 - 0.1, 0); crest.lineTo(-W / 2 + 0.1, 0);
  g.add(M(new THREE.ExtrudeGeometry(crest, { depth: 0.3, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 24 }), purple, { at: [0, H - 0.12, -0.45] }));
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 0.22 : 0.5; i ? starShape.lineTo(Math.cos(a) * q, Math.sin(a) * q) : starShape.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  const star = M(new THREE.ExtrudeGeometry(starShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), brass(0.12), { at: [0, H + 0.62, -0.1] });
  g.add(star);
  // centre panel
  const cw = 2 * B.pitch - 0.1, ch = 4 * B.pitch - 0.1;
  const ctex = centreTex();
  g.add(M(new THREE.PlaneGeometry(cw, ch), mapped(ctex, 0.3, { emissive: '#ffffff', emissiveIntensity: 0.35, emissiveMap: ctex }), { at: [0, B.base + B.rows * B.pitch / 2, -0.04], cast: false }));
  g.add(M(rbox(cw + 0.12, ch + 0.12, 0.06, 0.03), brass(0.22), { at: [0, B.base + B.rows * B.pitch / 2, -0.08] }));
  // tiles
  const tileBody = rbox(B.tile, B.tile, 0.18, 0.07), faceGeo = new THREE.PlaneGeometry(B.tile - 0.14, B.tile - 0.14);
  const barH = rbox(B.tile - 0.04, 0.05, 0.05, 0.02), barV = rbox(0.05, B.tile - 0.04, 0.05, 0.02);
  const RIM = paint('#0f163a', { roughness: 0.2 }), BAR = brass(0.22), BAR_LIT = glow('#ffd56a', 3.2), BAR_WIN = glow('#fff2c0', 4.2);
  const tiles = [];
  for (let n = 1; n <= 16; n++) {
    const [x, y] = tileXY(n), t = new THREE.Group();
    t.position.set(x, y, 0);
    g.add(t);
    t.add(M(tileBody, RIM));
    const tex = tileTex(n);
    const off = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.22 });
    const on = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.55, 1.55, 1.5) });
    const face = M(faceGeo, off, { at: [0, 0, 0.092], cast: false });
    t.add(face);
    const bars = [M(barH, BAR, { at: [0, (B.tile - 0.04) / 2, 0.1] }), M(barH, BAR, { at: [0, -(B.tile - 0.04) / 2, 0.1] }), M(barV, BAR, { at: [(B.tile - 0.04) / 2, 0, 0.1] }), M(barV, BAR, { at: [-(B.tile - 0.04) / 2, 0, 0.1] })];
    bars.forEach((b) => t.add(b));
    if (detail) for (const [bx, by] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) t.add(M(new THREE.SphereGeometry(0.03, 8, 6), steel(0.25), { at: [bx * 0.43, by * 0.43, 0.095], cast: false }));
    tiles.push({ n, g: t, face, bars, off, on });
  }
  // marquee bulbs round the frame, chasing
  let bulbs = null, NB = 0;
  if (detail) {
    const pts = [], m = 0.18, x0 = -W / 2 + m, x1 = W / 2 - m, y0 = 0.55, y1 = H - 0.2;
    const step = 0.24;
    for (let x = x0; x < x1; x += step) pts.push([x, y1]);
    for (let y = y1; y > y0; y -= step) pts.push([x1, y]);
    for (let x = x1; x > x0; x -= step) pts.push([x, y0]);
    for (let y = y0; y < y1; y += step) pts.push([x0, y]);
    NB = pts.length;
    bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), NB);
    const mm = new THREE.Matrix4();
    pts.forEach(([x, y], i) => { bulbs.setMatrixAt(i, mm.makeTranslation(x, y, -0.02)); bulbs.setColorAt(i, new THREE.Color(1, 1, 1)); });
    bulbs.castShadow = false;
    g.add(bulbs);
    // sockets behind the bulbs
    g.add(scatter(cyl(0.07, 0.05, 10), brass(0.3), NB, (i, d) => { d.position.set(pts[i][0], pts[i][1], -0.06); d.rotation.x = Math.PI / 2; }));
  }
  const C_ON = new THREE.Color(3.2, 2.5, 1.2), C_OFF = new THREE.Color(0.55, 0.38, 0.2), C_WIN = new THREE.Color(3.6, 3.4, 2.6);
  return {
    g, tiles,
    center: (n) => { const [x, y] = tileXY(n); return new THREE.Vector3(x, y, 0.1); },
    update(t, lit = { n: 0, stop: -1 }) {
      const blink = lit.stop >= 0 ? (Math.floor(lit.stop / 0.1) % 2 === 0) : true;
      for (const tl of tiles) {
        const isLit = tl.n === lit.n && blink;
        tl.face.material = isLit ? tl.on : tl.off;
        const bm = isLit ? (lit.stop >= 0 ? BAR_WIN : BAR_LIT) : BAR;
        for (const b of tl.bars) b.material = bm;
        tl.g.scale.setScalar(tl.n === lit.n && lit.stop >= 0 ? 1 + 0.06 * Math.exp(-lit.stop * 5) : 1);
      }
      if (bulbs) {
        const win = lit.stop >= 0, ph = Math.floor(t / (win ? 0.07 : 0.11));
        for (let i = 0; i < NB; i++) bulbs.setColorAt(i, win ? ((i + ph) % 2 ? C_WIN : C_OFF) : ((i + ph) % 3 === 0 ? C_ON : C_OFF));
        bulbs.instanceColor.needsUpdate = true;
      }
    },
  };
}

// ================= the small board picture (for the TV, the monitors, the podium screens) =================
const screenCache = new Map();
// lit: tile number or 0; overlay: '' | 'rec' | 'play' | 'pause'
export function boardScreenTex(lit = 0, overlay = '') {
  return memo(screenCache, lit + '|' + overlay, () => canvasTex(320, 240, (c, w, h) => {
    c.fillStyle = '#0d1430'; c.fillRect(0, 0, w, h);
    const p = 30, x0 = w / 2 - 2 * p, y0 = 22;
    c.fillStyle = '#1b2a6b'; c.fillRect(x0 - 8, y0 - 8, 4 * p + 16, 6 * p + 16);
    for (let n = 1; n <= 16; n++) {
      const [col, row] = cellOf(n), k = KIND(n);
      c.fillStyle = { cash: '#3a6fd0', pay: '#2fb070', thief: '#d03a4e', trip: '#f08a2e' }[k];
      c.fillRect(x0 + col * p + 2, y0 + row * p + 2, p - 4, p - 4);
      if (n === lit) { c.strokeStyle = '#fff1a0'; c.lineWidth = 5; c.strokeRect(x0 + col * p, y0 + row * p, p, p); c.fillStyle = 'rgba(255,240,170,0.55)'; c.fillRect(x0 + col * p + 2, y0 + row * p + 2, p - 4, p - 4); }
    }
    c.fillStyle = '#f6c35a'; c.beginPath(); c.arc(w / 2, y0 + 3 * p, 18, 0, 6.283); c.fill();
    // podiums at the bottom of the picture
    for (const x of [-70, 0, 70]) { c.fillStyle = '#c8262c'; c.fillRect(w / 2 + x - 18, h - 26, 36, 26); c.fillStyle = '#f6c35a'; c.fillRect(w / 2 + x - 18, h - 28, 36, 4); }
    c.font = FONT(22); c.textBaseline = 'top';
    if (overlay === 'pause') { c.fillStyle = '#ffffff'; c.fillRect(14, 14, 9, 30); c.fillRect(29, 14, 9, 30); c.fillText('PAUSE', 46, 16); }
    if (overlay === 'play') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(14, 14); c.lineTo(38, 29); c.lineTo(14, 44); c.fill(); c.fillText('PLAY', 46, 16); }
    if (overlay === 'rec') { c.fillStyle = '#ff3a3a'; c.beginPath(); c.arc(26, 29, 11, 0, 6.283); c.fill(); c.fillText('REC', 46, 16); }
    // scan lines
    c.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 2);
  }));
}
const textScreens = new Map();
// a monitor picture with big LED-style text (scores, the total)
export function textScreenTex(lines, { bg = '#0b1022', fg = '#ffd25a', w = 320, h = 240 } = {}) {
  return memo(textScreens, lines.join('|') + bg + fg, () => canvasTex(w, h, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach((l, i) => {
      const n = lines.length, size = i === 0 && n > 1 ? h * 0.16 : h * 0.3;
      c.font = FONT(size); const m = c.measureText(l).width; if (m > w * 0.9) c.font = FONT((size * w * 0.9) / m);
      c.fillStyle = i === 0 && n > 1 ? '#b8c6ff' : fg;
      c.fillText(l, w / 2, h * (n === 1 ? 0.5 : 0.28 + (i * 0.5) / (n - 1)));
    });
    c.fillStyle = 'rgba(0,0,0,0.2)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 2);
  }));
}
const scoreCache = new Map();
export function scoreTex(text) {
  return memo(scoreCache, text, () => canvasTex(512, 160, (c, w, h) => {
    c.fillStyle = '#120a10'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,120,40,0.08)'; for (let x = 8; x < w; x += 12) for (let y = 8; y < h; y += 12) c.fillRect(x, y, 6, 6);
    c.fillStyle = '#ffb03a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(104);
    const m = c.measureText(text).width; if (m > w - 40) c.font = FONT((104 * (w - 40)) / m);
    c.fillText(text, w / 2, h / 2 + 6);
  }));
}
export const money = (v) => '$' + Math.round(v).toLocaleString('en-US');

// ================= podium =================
// Front faces +z; the contestant stands behind it at local z = -0.5 facing +z... or the podium is turned with `at`.
// Returns { g, top: local [x,y,z] of the button top, update(t, { pressT: [times], score: text }) }.
export const POD = { h: 0.86, w: 0.92, d: 0.6, button: [0, 0.9, -0.02] };
export function makePodium({ color = '#c8262c', names = [''], seed = 1 } = {}) {
  const g = new THREE.Group();
  const body = paint(color, { roughness: 0.22 });
  g.add(M(rbox(POD.w, POD.h - 0.1, POD.d, 0.08), body, { at: [0, (POD.h - 0.1) / 2 + 0.1, 0] }));
  g.add(M(rbox(POD.w + 0.12, 0.1, POD.d + 0.12, 0.04), steel(0.25), { at: [0, 0.05, 0] }));
  // the top: a gold slab with a rounded lip
  g.add(M(rbox(POD.w + 0.1, 0.06, POD.d + 0.1, 0.03), brass(0.2), { at: [0, POD.h - 0.03, 0] }));
  g.add(M(rbox(POD.w + 0.02, 0.04, 0.04, 0.015), brass(0.22), { at: [0, 0.32, POD.d / 2 + 0.01] }));
  // front: a name card and a star panel
  const frontTex = (name) => canvasTex(256, 220, (c, w, h) => {
    c.fillStyle = new THREE.Color(color).multiplyScalar(0.72).getStyle(); c.fillRect(0, 0, w, h);
    c.fillStyle = '#f6c35a';
    for (let i = 0; i < 5; i++) { const cx = 28 + i * 50, cy = 182; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 6 : 15; c.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } c.fill(); }
    c.fillStyle = '#f4efe2'; c.beginPath(); c.roundRect(22, 64, w - 44, 76, 14); c.fill();
    c.fillStyle = '#1b1220'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(46);
    const m = c.measureText(name).width; if (m > w - 70) c.font = FONT((46 * (w - 70)) / m);
    c.fillText(name, w / 2, 104);
  });
  const fronts = names.map(frontTex);
  const front = fronts[0];
  const card = M(new THREE.PlaneGeometry(POD.w - 0.12, 0.42), mapped(front, 0.35), { at: [0, 0.56, POD.d / 2 + 0.002], cast: false });
  g.add(card);
  // score display above it, in a steel bezel, tipped back a little
  const scr = new THREE.Group();
  scr.position.set(0, POD.h - 0.12, POD.d / 2 + 0.01);
  scr.rotation.x = -0.12;
  scr.add(M(rbox(POD.w - 0.06, 0.2, 0.05, 0.02), steel(0.22)));
  const disp = M(new THREE.PlaneGeometry(POD.w - 0.16, 0.14), new THREE.MeshBasicMaterial({ map: scoreTex('$0'), color: new THREE.Color(1.3, 1.3, 1.3) }), { at: [0, 0, 0.027], cast: false });
  scr.add(disp);
  g.add(scr);
  // bulbs along the base
  for (let i = 0; i < 7; i++) g.add(M(new THREE.SphereGeometry(0.025, 8, 6), glow('#ffe0a0', 2.4), { at: [-POD.w / 2 + 0.1 + i * ((POD.w - 0.2) / 6), 0.17, POD.d / 2 + 0.02], cast: false }));
  // the button: a red dome in a brass ring
  const ring = M(cyl(0.12, 0.04, 28), brass(0.18), { at: [POD.button[0], POD.h + 0.02, POD.button[2]] });
  const dome = M(new THREE.SphereGeometry(0.095, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), paint('#e8202a', { roughness: 0.12 }), { at: [POD.button[0], POD.h + 0.035, POD.button[2]] });
  g.add(ring, dome);
  // a microphone on a gooseneck
  g.add(M(pipe([[0.32, POD.h, -0.12], [0.34, POD.h + 0.18, -0.05], [0.3, POD.h + 0.3, 0.04]], 0.008, 6, 16), iron()), M(new THREE.SphereGeometry(0.03, 10, 8), matte('#1c1b22', 0.6), { at: [0.3, POD.h + 0.32, 0.05] }));
  const y0 = dome.position.y;
  return {
    g, disp,
    top: [POD.button[0], POD.h + 0.12, POD.button[2]],
    setName(i) { card.material.map = fronts[i] || fronts[0]; },
    update(t, { pressT = [], score = null } = {}) {
      let k = 0;
      for (const p of pressT) { const d = t - p; if (d > -0.04 && d < 0.18) k = Math.max(k, d < 0 ? 1 + d / 0.04 : 1 - d / 0.18); }
      dome.position.y = y0 - 0.03 * k;
      if (score !== null) disp.material.map = scoreTex(score);
    },
  };
}
function iron() { return metal('#2a2a33', 0.4, { metalness: 0.7 }); }
// a podium point in place space, for a podium put at (x, 0, z) turned by yaw
export function podiumPoint(p, local) {
  const [x, z, yaw] = p, c = Math.cos(yaw), s = Math.sin(yaw);
  return [x + local[0] * c + local[2] * s, local[1], z - local[0] * s + local[2] * c];
}

// ================= the thief: our own cartoon creature that springs out of a lose tile =================
// A round purple bandit with a mask, ears, a sack over its shoulder. Ink line like the people. About 0.9 m tall.
// update(t, { t0, t1 }) springs out at t0 on a coil (from the tile face, along +z), bobs and shakes the sack, and
// drops back in at t1. Before t0 and after t1 + 0.3 it is hidden.
export function makeThief({ scale = 1 } = {}) {
  const g = new THREE.Group(), pop = new THREE.Group();
  g.add(pop);
  const LW = 0.018, purple = charMat({ color: '#8a4fc0' }), lilac = charMat({ color: '#c9a6ec' }), dark = charMat({ color: '#1b1220' }), white = charMat({ color: '#ffffff' });
  const sackM = charMat({ color: '#b58a4e' });
  const body = ink(M(new THREE.SphereGeometry(0.36, 28, 20), purple, { scale: [1, 1.05, 0.9] }), LW);
  body.position.y = 0.42;
  pop.add(body);
  const belly = M(new THREE.SphereGeometry(0.25, 24, 16), lilac, { at: [0, 0.34, 0.16], scale: [1, 1, 0.6] });
  pop.add(belly);
  for (const s of [-1, 1]) {
    pop.add(ink(M(new THREE.ConeGeometry(0.1, 0.26, 14), purple, { at: [s * 0.2, 0.8, -0.02], rot: [0, 0, -s * 0.35] }), LW));
    pop.add(ink(M(new THREE.SphereGeometry(0.075, 16, 12), white, { at: [s * 0.12, 0.52, 0.27] }), 0.01));
    pop.add(M(new THREE.SphereGeometry(0.034, 12, 8), dark, { at: [s * 0.12 + 0.01, 0.52, 0.335] }));
    pop.add(M(new THREE.SphereGeometry(0.012, 8, 6), white, { at: [s * 0.12 + 0.025, 0.535, 0.365] }));
    // feet and stubby arms
    pop.add(ink(M(new THREE.SphereGeometry(0.09, 14, 10), dark, { at: [s * 0.15, 0.06, 0.05], scale: [1, 0.6, 1.3] }), LW));
  }
  // mask: a dark band round the eyes
  pop.add(M(new THREE.TorusGeometry(0.315, 0.06, 10, 36, Math.PI * 0.9), dark, { at: [0, 0.52, 0.0], rot: [0, 0, Math.PI * 0.05], scale: [1, 0.7, 0.95] }));
  // grin and two teeth
  const grin = new THREE.CatmullRomCurve3(new THREE.EllipseCurve(0, 0, 0.12, 0.08, Math.PI * 1.12, Math.PI * 1.88).getPoints(14).map((p) => new THREE.Vector3(p.x, p.y + 0.4, 0.32 - Math.abs(p.x) * 0.5)));
  pop.add(M(new THREE.TubeGeometry(grin, 20, 0.012, 6), dark));
  pop.add(M(new THREE.BoxGeometry(0.035, 0.035, 0.01), white, { at: [-0.025, 0.315, 0.335] }), M(new THREE.BoxGeometry(0.035, 0.035, 0.01), white, { at: [0.025, 0.315, 0.335] }));
  // tail
  pop.add(M(pipe([[0, 0.25, -0.3], [0.12, 0.18, -0.45], [0.24, 0.32, -0.5], [0.18, 0.44, -0.42]], 0.025, 6, 24), purple));
  // arm with the sack (a pivot so it can shake)
  const arm = new THREE.Group();
  arm.position.set(0.3, 0.5, 0.05);
  pop.add(arm);
  arm.add(M(pipe([[0, 0, 0], [0.12, 0.12, 0], [0.16, 0.3, -0.04]], 0.016, 6, 12), dark));
  const sack = ink(M(lathe([[0.01, -0.2], [0.17, -0.12], [0.2, 0.02], [0.13, 0.14], [0.05, 0.18], [0.07, 0.24], [0.01, 0.25]], 22), sackM), LW);
  sack.position.set(0.24, 0.42, -0.12);
  arm.add(sack);
  const sackTex = canvasTex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#2a1a10'; c.font = FONT(80); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', w / 2, h / 2 + 4); });
  arm.add(M(new THREE.PlaneGeometry(0.16, 0.16), new THREE.MeshBasicMaterial({ map: sackTex, transparent: true }), { at: [0.24, 0.42, 0.085], cast: false }));
  const armL = M(pipe([[-0.3, 0.45, 0.05], [-0.42, 0.55, 0.1], [-0.46, 0.68, 0.12]], 0.016, 6, 12), dark);
  pop.add(armL, M(new THREE.SphereGeometry(0.04, 10, 8), dark, { at: [-0.46, 0.7, 0.12] }));
  // the coil it springs out on
  const coilPts = [];
  for (let i = 0; i <= 60; i++) { const a = i * 0.55; coilPts.push(new THREE.Vector3(Math.cos(a) * 0.12, Math.sin(a) * 0.12, i / 60)); }
  const coil = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 160, 0.014, 6), steel(0.2));
  g.add(coil);
  g.scale.setScalar(scale);
  return {
    g,
    update(t, { t0 = 0, t1 = 99 } = {}) {
      const a = t - t0;
      const out = a < 0 ? 0 : back(a / 0.28) * (t > t1 ? 1 - clamp01((t - t1) / 0.25) : 1);
      g.visible = out > 0.01;
      if (!g.visible) return;
      const len = 0.15 + 0.85 * out + (a > 0.28 ? 0.06 * Math.sin(a * 16) * Math.exp(-(a - 0.28) * 4) : 0);
      coil.scale.set(1, 1, len * 0.9);
      pop.position.set(0, -0.42 + 0.0, len * 0.9);
      pop.scale.setScalar(0.3 + 0.7 * out);
      pop.rotation.set(0, 0, 0.08 * Math.sin(a * 9));
      arm.rotation.z = 0.25 * Math.sin(a * 12);
    },
  };
}

// ================= the living room: TV, VCR, remote, tapes, notebook =================
// TV: front faces +z, sits on y = 0 of its own group. screen: the picture mesh (swap .material.map).
export function makeTV() {
  const g = new THREE.Group();
  const wood = new THREE.MeshPhysicalMaterial({ map: canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#6e4127'; c.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(40,20,10,${0.15 + r() * 0.2})`; c.lineWidth = 1 + r() * 2; c.beginPath(); const y = r() * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y + r() * 4); c.stroke(); } }), roughness: 0.35, clearcoat: 0.6 });
  g.add(M(rbox(0.86, 0.64, 0.56, 0.05), wood, { at: [0, 0.32, 0] }));
  // the picture tube behind a slightly bulged glass, in a silver bezel
  g.add(M(rbox(0.6, 0.48, 0.04, 0.05), matte('#1a1a22', 0.5), { at: [-0.08, 0.34, 0.27] }));
  const screen = M(new THREE.PlaneGeometry(0.52, 0.4), new THREE.MeshBasicMaterial({ map: boardScreenTex(0), color: new THREE.Color(1.05, 1.05, 1.05) }), { at: [-0.08, 0.34, 0.292], cast: false });
  g.add(screen);
  // control panel at the right: two dials, buttons, speaker grille, a badge
  g.add(M(rbox(0.16, 0.5, 0.02, 0.01), matte('#2a2630', 0.6), { at: [0.33, 0.33, 0.28] }));
  for (const y of [0.5, 0.38]) g.add(M(cyl(0.035, 0.03, 20), steel(0.22), { at: [0.33, y, 0.3], rot: [Math.PI / 2, 0, 0] }), M(rbox(0.008, 0.03, 0.01, 0.002), matte('#1a1a20'), { at: [0.33, y + 0.012, 0.318] }));
  g.add(M(new THREE.PlaneGeometry(0.12, 0.16), mapped(canvasTex(64, 96, (c, w, h) => { c.fillStyle = '#2a2630'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; for (let y = 4; y < h; y += 7) c.fillRect(4, y, w - 8, 3); }), 0.8), { at: [0.33, 0.18, 0.292], cast: false }));
  g.add(M(rbox(0.1, 0.025, 0.01, 0.004), brass(0.2), { at: [-0.08, 0.06, 0.285] }));
  // feet and the rabbit-ear aerial
  for (const x of [-0.36, 0.36]) for (const z of [-0.2, 0.2]) g.add(M(cyl(0.025, 0.04, 10), matte('#1a1a20'), { at: [x, -0.01, z] }));
  g.add(M(new THREE.SphereGeometry(0.06, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), matte('#1c1b22', 0.4), { at: [0.05, 0.64, -0.05] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.006, 0.6, 6), steel(0.15), { at: [0.05 + s * 0.13, 0.9, -0.05], rot: [0, 0, -s * 0.45] }), M(new THREE.SphereGeometry(0.012, 8, 6), steel(0.15), { at: [0.05 + s * 0.26, 1.17, -0.05] }));
  return { g, screen };
}
const vcrCache = new Map();
const vcrTex = (txt) => memo(vcrCache, txt, () => canvasTex(160, 48, (c, w, h) => { c.fillStyle = '#081210'; c.fillRect(0, 0, w, h); c.fillStyle = txt === 'REC' ? '#ff5a4a' : '#5afad0'; c.font = FONT(30); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 2); }));
// VCR: front faces +z. update(t, mode) with mode '12:00' | 'REC' | 'PLAY' | 'PAUSE' (12:00 blinks).
export function makeVCR() {
  const g = new THREE.Group();
  g.add(M(rbox(0.44, 0.1, 0.32, 0.015), metal('#2a2a30', 0.35, { metalness: 0.5 }), { at: [0, 0.05, 0] }));
  g.add(M(rbox(0.44, 0.012, 0.3, 0.004), steel(0.3), { at: [0, 0.1, 0] }));
  g.add(M(rbox(0.2, 0.03, 0.01, 0.006), matte('#0e0e12', 0.5), { at: [-0.08, 0.068, 0.161] }));
  g.add(M(rbox(0.21, 0.004, 0.012, 0.002), steel(0.2), { at: [-0.08, 0.085, 0.163] }));
  const disp = M(new THREE.PlaneGeometry(0.09, 0.027), new THREE.MeshBasicMaterial({ map: vcrTex('12:00'), color: new THREE.Color(1.6, 1.6, 1.6) }), { at: [0.12, 0.068, 0.161], cast: false });
  g.add(disp);
  const btn = rbox(0.022, 0.012, 0.01, 0.003);
  const BTN = [steel(0.3), steel(0.3), steel(0.3), steel(0.3), paint('#c8262c')];
  BTN.forEach((m, i) => g.add(M(btn, m, { at: [0.06 + i * 0.028, 0.03, 0.162] })));
  const rec = M(new THREE.SphereGeometry(0.006, 8, 6), glow('#ff3a2a', 4), { at: [0.19, 0.03, 0.163], cast: false });
  g.add(rec);
  for (const x of [-0.2, 0.2]) for (const z of [-0.13, 0.13]) g.add(M(cyl(0.012, 0.01, 8), matte('#111'), { at: [x, -0.002, z] }));
  return {
    g,
    update(t, mode) {
      const txt = mode === '12:00' ? (Math.floor(t / 0.5) % 2 ? '' : '12:00') : mode;
      disp.material.map = vcrTex(txt || ' ');
      rec.visible = mode === 'REC';
    },
  };
}
export function makeRemote() {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.05, 0.17, 0.025, 0.01), matte('#2a2830', 0.5)), 0.006));
  for (let i = 0; i < 8; i++) g.add(M(rbox(0.01, 0.008, 0.006, 0.002), i === 1 ? paint('#e8202a') : steel(0.3), { at: [-0.011 + (i % 2) * 0.022, 0.05 - Math.floor(i / 2) * 0.025, 0.013] }));
  return g;
}
export function vhs(label = '#f4efe2', seed = 1) {
  return G(M(rbox(0.19, 0.025, 0.105, 0.004), matte('#17161c', 0.5)), M(new THREE.PlaneGeometry(0.15, 0.018), matte(label, 0.8), { at: [0, 0, 0.053], cast: false }));
}
// notebook of square numbers (the pattern notes), open
export function notebookTex(seed = 1) {
  const r = rng(seed);
  return canvasTex(256, 320, (c, w, h) => {
    c.fillStyle = '#f6f1e2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(80,120,190,0.35)'; c.lineWidth = 2; for (let y = 40; y < h; y += 22) { c.beginPath(); c.moveTo(10, y); c.lineTo(w - 10, y); c.stroke(); }
    c.strokeStyle = 'rgba(200,60,60,0.45)'; c.beginPath(); c.moveTo(34, 0); c.lineTo(34, h); c.stroke();
    c.fillStyle = '#2a2430'; c.font = FONT(16);
    for (let row = 0; row < 12; row++) { let x = 42; for (let k = 0; k < 6; k++) { const n = [4, 8][Math.floor(r() * 2)] * (r() < 0.6 ? 1 : 0) || 1 + Math.floor(r() * 16); c.fillStyle = n === 4 || n === 8 ? '#c8262c' : '#2a2430'; c.fillText(String(n), x, 36 + row * 22); x += 32; } }
    c.fillStyle = '#c8262c'; c.font = FONT(22); c.fillText('4 & 8 !', 140, 300);
  });
}
export function notebook(seed = 1, { inked = true } = {}) {
  const g = new THREE.Group();
  const cover = M(rbox(0.2, 0.012, 0.26, 0.004), matte('#2f5d8a', 0.7));
  g.add(inked ? ink(cover, 0.006) : cover);
  g.add(M(new THREE.PlaneGeometry(0.18, 0.24), mapped(notebookTex(seed), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.0065, 0], cast: false }));
  return g;
}

// ================= the ice-cream truck =================
// Nose along +x, wheels on y = 0, length about 5.4 m. snow: caps of snow on the roof, the cone and the hood.
export function makeTruck({ snow = true, sign = 'CLOSED FOR WINTER' } = {}) {
  const g = new THREE.Group();
  const pink = paint('#f29ab8'), mint = paint('#7fd8c0'), cream = paint('#fbf2de'), chrome = steel(0.14), tyre = matte('#1d1c22', 0.85), dark = matte('#17161c', 0.6);
  const L = 3.5, Wd = 2.1, BX = -0.75; // the box behind the cab
  // the box: pink with a mint band and a cream roof cap
  g.add(M(rbox(L, 1.95, Wd, 0.14), pink, { at: [BX, 1.62, 0] }));
  g.add(M(rbox(L + 0.04, 0.32, Wd + 0.04, 0.05), mint, { at: [BX, 1.05, 0] }));
  g.add(M(rbox(L + 0.06, 0.12, Wd + 0.06, 0.05), cream, { at: [BX, 2.62, 0] }));
  for (const y of [0.88, 1.22]) g.add(M(rbox(L + 0.06, 0.035, Wd + 0.06, 0.012), chrome, { at: [BX, y, 0] }));
  // the cab: rounded mint body with glass
  g.add(M(rbox(1.5, 1.1, Wd - 0.04, 0.22), mint, { at: [1.75, 1.0, 0] }));
  g.add(M(rbox(1.1, 0.8, Wd - 0.12, 0.18), mint, { at: [1.45, 1.85, 0] }));
  g.add(M(rbox(0.06, 0.6, Wd - 0.3, 0.03), glass('#a9cfe0', 0.55), { at: [2.0, 1.88, 0], rot: [0, 0, -0.25] }));
  for (const z of [-1, 1]) g.add(M(new THREE.PlaneGeometry(0.75, 0.5), glass('#a9cfe0', 0.6), { at: [1.4, 1.9, z * (Wd / 2 - 0.05)], rot: [0, z > 0 ? 0 : Math.PI, 0], cast: false }));
  // grille, bumper, headlights, indicators
  g.add(M(rbox(0.06, 0.4, 1.1, 0.02), chrome, { at: [2.52, 0.85, 0] }));
  for (let i = 0; i < 6; i++) g.add(M(rbox(0.07, 0.03, 1.0, 0.01), dark, { at: [2.54, 0.7 + i * 0.06, 0] }));
  g.add(M(rbox(0.18, 0.18, Wd + 0.14, 0.06), chrome, { at: [2.6, 0.45, 0] }), M(rbox(0.18, 0.18, Wd + 0.14, 0.06), chrome, { at: [-2.55, 0.45, 0] }));
  for (const z of [-0.78, 0.78]) {
    g.add(M(cyl(0.14, 0.06, 24), chrome, { at: [2.52, 1.0, z], rot: [0, 0, Math.PI / 2] }), M(new THREE.SphereGeometry(0.12, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), glass('#fff6d8', 0.75), { at: [2.55, 1.0, z], rot: [0, 0, -Math.PI / 2] }));
    g.add(M(rbox(0.04, 0.08, 0.14, 0.02), paint('#f0a030'), { at: [2.52, 0.7, z * 1.15] }));
    g.add(M(rbox(0.04, 0.16, 0.1, 0.02), paint('#c8262c'), { at: [-2.52, 1.2, z * 1.1] }));
  }
  // wheels in arches
  for (const x of [1.7, -1.6]) for (const z of [-1, 1]) {
    const w = new THREE.Group();
    w.add(M(new THREE.TorusGeometry(0.34, 0.14, 12, 28), tyre), M(cyl(0.26, 0.18, 24), chrome, { rot: [Math.PI / 2, 0, 0] }), M(cyl(0.08, 0.22, 12), paint('#c8262c'), { rot: [Math.PI / 2, 0, 0] }));
    at(w, x, 0.48, z * (Wd / 2 - 0.06));
    g.add(w);
    g.add(M(new THREE.TorusGeometry(0.52, 0.06, 8, 24, Math.PI), chrome, { at: [x, 0.5, z * (Wd / 2 + 0.01)] }));
  }
  // mirrors, a bell on the cab roof, a loudspeaker horn
  for (const z of [-1, 1]) g.add(M(pipe([[1.95, 1.6, z * 1.0], [2.05, 1.7, z * 1.22], [2.05, 1.95, z * 1.22]], 0.015, 6, 10), chrome), M(rbox(0.04, 0.2, 0.14, 0.02), chrome, { at: [2.05, 2.0, z * 1.22] }));
  g.add(M(lathe([[0, 0], [0.05, 0.01], [0.09, 0.08], [0.1, 0.16], [0.02, 0.18], [0, 0.2]], 20), brass(0.15), { at: [1.3, 2.25, 0] }));
  g.add(M(lathe([[0.03, 0], [0.04, 0.12], [0.16, 0.3]], 20), steel(0.2), { at: [0.6, 2.66, 0.7], rot: [0, 0, -1.2] }));
  // serving window on the +z side: a cream shutter (closed), a shelf, an awning, a menu board and a sign
  const SZ = Wd / 2 + 0.005;
  g.add(M(rbox(1.5, 0.85, 0.04, 0.03), cream, { at: [-0.6, 1.85, SZ] }));
  for (let i = 0; i < 8; i++) g.add(M(rbox(1.46, 0.012, 0.012, 0.004), matte('#d9ceb6', 0.6), { at: [-0.6, 1.47 + i * 0.105, SZ + 0.025] }));
  g.add(M(rbox(1.6, 0.05, 0.3, 0.02), chrome, { at: [-0.6, 1.4, SZ + 0.14] }));
  const awn = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fbf2de' : '#7fd8c0'; c.fillRect(i * 32, 0, 32, h); } });
  g.add(M(new THREE.PlaneGeometry(1.7, 0.4), mapped(awn, 0.6, { side: THREE.DoubleSide }), { at: [-0.6, 2.42, SZ + 0.18], rot: [-0.9, 0, 0] }));
  const menu = canvasTex(512, 320, (c, w, h) => {
    c.fillStyle = '#fbf2de'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c8262c'; c.font = FONT(64); c.textAlign = 'center'; c.fillText('ICE CREAM', w / 2, 76);
    const cone = (x, col) => { c.fillStyle = '#d9a35a'; c.beginPath(); c.moveTo(x - 30, 150); c.lineTo(x + 30, 150); c.lineTo(x, 270); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, 140, 36, Math.PI, 0); c.fill(); c.beginPath(); c.arc(x, 112, 26, 0, 6.283); c.fill(); };
    cone(110, '#f29ab8'); cone(256, '#7fd8c0'); cone(402, '#f4e3a0');
    c.fillStyle = '#2a2430'; c.font = FONT(30); c.fillText('25¢     35¢     50¢', w / 2, 304);
  });
  g.add(M(new THREE.PlaneGeometry(1.2, 0.75), mapped(menu, 0.5), { at: [-1.95 + 0.6 - 1.25 + 0.2, 1.75, SZ + 0.004], cast: false }));
  if (sign) {
    const st = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8262c'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#c8262c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(54); const m = c.measureText(sign).width; if (m > w - 40) c.font = FONT((54 * (w - 40)) / m); c.fillText(sign, w / 2, h / 2 + 4); });
    g.add(M(new THREE.PlaneGeometry(0.95, 0.3), mapped(st, 0.6), { at: [-0.6, 1.9, SZ + 0.05], rot: [0, 0, 0.06], cast: false }));
  }
  // stars painted on the box (the back half)
  const stars = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fbf2de'; for (const [x, y, s] of [[60, 60, 34], [180, 120, 26], [90, 190, 22], [200, 220, 16]]) { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? s * 0.42 : s; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); } });
  for (const z of [-1, 1]) g.add(M(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ map: stars, transparent: true, roughness: 0.4 }), { at: [-2.05, 1.9, z * (Wd / 2 + 0.006)], rot: [0, z > 0 ? 0 : Math.PI, 0], cast: false }));
  // the giant cone on the roof
  const cone = new THREE.Group();
  const waffle = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#d9a35a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a8743a'; c.lineWidth = 5; for (let i = -w; i < w * 2; i += 22) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); c.beginPath(); c.moveTo(i, h); c.lineTo(i + h, 0); c.stroke(); } }, { repeat: [3, 2] });
  cone.add(M(new THREE.ConeGeometry(0.32, 0.9, 28, 1, true), new THREE.MeshPhysicalMaterial({ map: waffle, roughness: 0.6, side: THREE.DoubleSide }), { at: [0, 0.45, 0], rot: [Math.PI, 0, 0] }));
  cone.add(M(new THREE.SphereGeometry(0.36, 28, 18), paint('#f29ab8', { roughness: 0.3 }), { at: [0, 1.0, 0] }), M(new THREE.SphereGeometry(0.28, 28, 18), paint('#7fd8c0', { roughness: 0.3 }), { at: [0, 1.38, 0] }), M(new THREE.SphereGeometry(0.08, 16, 10), paint('#d01c2c', { roughness: 0.1 }), { at: [0, 1.7, 0] }));
  cone.add(M(cyl(0.34, 0.06, 28), cream, { at: [0, 0.9, 0] }));
  at(cone, BX - 0.6, 2.68, 0);
  g.add(cone);
  if (snow) {
    const sn = new THREE.MeshPhysicalMaterial({ color: '#f4f6fb', roughness: 0.55, clearcoat: 0.3, sheen: 0.5 });
    g.add(M(rbox(L - 0.1, 0.16, Wd - 0.1, 0.08), sn, { at: [BX, 2.76, 0] }), M(rbox(1.0, 0.1, Wd - 0.3, 0.05), sn, { at: [1.45, 2.29, 0] }), M(rbox(0.7, 0.08, Wd - 0.4, 0.04), sn, { at: [2.15, 1.58, 0], rot: [0, 0, -0.05] }));
    cone.add(M(new THREE.SphereGeometry(0.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), sn, { at: [0, 1.46, 0] }));
    for (const z of [-1, 1]) g.add(M(rbox(1.6, 0.05, 0.12, 0.025), sn, { at: [-0.6, 1.44, z * 0.0 + SZ + 0.22] }));
  }
  return g;
}

// ================= studio and control room dressing =================
// a 1980s studio camera on a pedestal, lens toward +z
export function studioCamera(color = '#3a4250') {
  const g = new THREE.Group(), body = paint(color, { roughness: 0.3 });
  g.add(M(cyl(0.45, 0.1, 24), steel(0.3), { at: [0, 0.1, 0] }));
  for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; g.add(M(new THREE.SphereGeometry(0.06, 10, 8), matte('#1a1a20'), { at: [Math.cos(a) * 0.4, 0.05, Math.sin(a) * 0.4] })); }
  g.add(M(cyl(0.08, 1.1, 16), steel(0.25), { at: [0, 0.7, 0] }), M(cyl(0.12, 0.3, 16), body, { at: [0, 0.4, 0] }));
  g.add(M(rbox(0.38, 0.4, 0.75, 0.05), body, { at: [0, 1.45, -0.05] }));
  g.add(M(cyl(0.11, 0.35, 24), matte('#16161c', 0.4), { at: [0, 1.45, 0.48], rot: [Math.PI / 2, 0, 0] }), M(new THREE.CircleGeometry(0.09, 24), glass('#6a8ad0', 0.8), { at: [0, 1.45, 0.66] }));
  g.add(M(rbox(0.3, 0.24, 0.24, 0.03), matte('#22222a', 0.5), { at: [0, 1.78, -0.25] }), M(new THREE.SphereGeometry(0.025, 8, 6), glow('#ff3a2a', 3), { at: [0.12, 1.82, 0.0], cast: false }));
  for (const s of [-1, 1]) g.add(M(pipe([[s * 0.2, 1.35, -0.4], [s * 0.35, 1.25, -0.8], [s * 0.4, 1.2, -1.0]], 0.02, 6, 10), steel(0.25)));
  g.add(M(new THREE.PlaneGeometry(0.2, 0.08), mapped(canvasTex(128, 48, (c, w, h) => { c.fillStyle = '#c8262c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = FONT(32); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CAM 2', w / 2, h / 2 + 2); }), 0.5), { at: [0.192, 1.5, 0.05], rot: [0, Math.PI / 2, 0], cast: false }));
  return g;
}
// a can light: black can with a glowing lens, pointing along -y by default (hang it from a truss)
export function canLight(color = '#fff1d0') {
  return G(M(cyl(0.16, 0.36, 20), matte('#1c1b22', 0.45)), M(new THREE.CircleGeometry(0.13, 20), glow(color, 3), { at: [0, -0.181, 0], rot: [Math.PI / 2, 0, 0], cast: false }), M(new THREE.TorusGeometry(0.2, 0.015, 6, 20, Math.PI), steel(0.3), { rot: [0, 0, Math.PI] }));
}
// a soft visible beam (a cone of light) from a can, length len, pointing along -y
export function beam(len = 6, r = 1.2, color = '#ffe6b0', opacity = 0.06) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  return M(new THREE.ConeGeometry(r, len, 24, 1, true), m, { at: [0, -len / 2 - 0.2, 0], cast: false, receive: false });
}
// a box truss between two points (lighting rig)
export function truss(a, b, s = 0.3) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(), g = new THREE.Group();
  const mat = steel(0.3);
  for (const [y, z] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) g.add(M(cyl(0.025, L, 8), mat, { at: [L / 2, (y * s) / 2, (z * s) / 2], rot: [0, 0, Math.PI / 2] }));
  const n = Math.floor(L / s);
  for (let i = 0; i <= n; i++) for (const [y, z, ry] of [[-1, 0, 0], [1, 0, 0]]) g.add(M(cyl(0.012, s * 1.41, 6), mat, { at: [i * s + s / 2, (y * s) / 2, 0], rot: [Math.PI / 2, 0, (i % 2 ? 1 : -1) * 0.785] }));
  g.position.copy(A);
  g.rotation.y = -Math.atan2(d.z, d.x);
  return g;
}
// a CRT monitor in a grey case, screen facing +z. screen mesh returned for map swaps.
export function monitor(w = 0.5, tex = null) {
  const g = new THREE.Group(), h = w * 0.78;
  g.add(M(rbox(w, h, w * 0.85, 0.04), paint('#9aa0a8', { roughness: 0.4 }), { at: [0, h / 2, -w * 0.3] }));
  g.add(M(rbox(w - 0.03, h - 0.03, 0.04, 0.02), matte('#1c1b22', 0.5), { at: [0, h / 2, w * 0.12] }));
  const screen = M(new THREE.PlaneGeometry(w - 0.1, h - 0.1), new THREE.MeshBasicMaterial({ map: tex || boardScreenTex(0), color: new THREE.Color(1.3, 1.3, 1.3) }), { at: [0, h / 2, w * 0.145], cast: false });
  g.add(screen);
  g.add(M(new THREE.SphereGeometry(0.012, 6, 4), glow('#5aff8a', 3), { at: [w / 2 - 0.05, 0.04, w * 0.145], cast: false }));
  return { g, screen, h };
}
// a sloped control desk with rows of buttons, faders and a talkback mic; front (the operator side) is +z
export function consoleDesk(w = 2.2, seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(rbox(w, 0.72, 0.8, 0.04), paint('#4a4a56', { roughness: 0.4 }), { at: [0, 0.36, -0.05] }));
  const top = new THREE.Group();
  top.position.set(0, 0.76, -0.05);
  top.rotation.x = 0.28;
  g.add(top);
  top.add(M(rbox(w + 0.04, 0.06, 0.86, 0.02), matte('#2a2a32', 0.5)));
  top.add(M(rbox(w + 0.06, 0.05, 0.06, 0.02), F_ARM(), { at: [0, 0.02, 0.43] }));
  const cols = ['#e8202a', '#f0b83a', '#2fb070', '#3a8ad0', '#efe6d6'];
  const n = Math.floor(w / 0.06) * 4;
  top.add(scatter(rbox(0.035, 0.02, 0.035, 0.006), new THREE.MeshStandardMaterial({ roughness: 0.4 }), n, (i, d) => { d.position.set(-w / 2 + 0.08 + (i % Math.floor(w / 0.06)) * 0.06, 0.04, -0.3 + Math.floor(i / Math.floor(w / 0.06)) * 0.07); }, { colors: Array.from({ length: n }, () => cols[Math.floor(r() * cols.length)]) }));
  top.add(scatter(rbox(0.02, 0.03, 0.05, 0.006), steel(0.3), Math.floor(w / 0.08), (i, d) => { d.position.set(-w / 2 + 0.1 + i * 0.08, 0.05, 0.08 + 0.06 * Math.sin(i * 1.7 + seed)); }));
  top.add(scatter(new THREE.SphereGeometry(0.008, 6, 4), glow('#ff6a3a', 3), Math.floor(w / 0.12), (i, d) => { d.position.set(-w / 2 + 0.12 + i * 0.12, 0.035, -0.38); }));
  g.add(M(pipe([[0.4, 0.82, 0.1], [0.42, 0.98, 0.16], [0.38, 1.08, 0.24]], 0.008, 6, 14), steel(0.2)), M(new THREE.SphereGeometry(0.025, 10, 8), matte('#1c1b22', 0.5), { at: [0.38, 1.1, 0.25] }));
  return g;
}
const F_ARM = () => matte('#1c1b22', 0.6);
// a headset (held prop or worn): band over the head, one ear cup, a boom mic. Origin at the top of the band.
export function headset(r = 0.31) {
  const g = new THREE.Group(), k = matte('#1c1b22', 0.5);
  g.add(ink(M(new THREE.TorusGeometry(r, 0.016, 6, 28, Math.PI), k), 0.006));
  g.add(ink(M(cyl(0.075, 0.045, 18), k, { at: [r, 0, 0], rot: [0, 0, Math.PI / 2] }), 0.006));
  g.add(M(pipe([[r + 0.02, -0.02, 0.03], [r - 0.02, -0.14, 0.18], [0.12, -0.2, 0.28]], 0.008, 5, 12), k), M(new THREE.SphereGeometry(0.025, 8, 6), k, { at: [0.12, -0.2, 0.29] }));
  return g;
}
