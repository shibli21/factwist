// 027: the video's own props. Everything here is invented: the licence card's layout, the ticket slip, the police
// computer, the speed camera, the street fronts and the trophy. No real licence design, logo or badge is copied.
//
//   licenceTex({ surname, first, face })   the card face (canvas); LIC.heading / LIC.name are its two key boxes (0..1)
//   licenceCard(tex, w)                    a laminated card, face toward +z, centred
//   slipTex({ addr, offence, date })       a ticket slip whose NAME box reads PRAWO JAZDY
//   slip(tex, w)                           the slip as a thin sheet, face toward +z
//   ticketBook()                           an inked ticket book (held), slip on top
//   computer({ rows })                     monitor + tower + keyboard; userData.setRows(n) shows the first n records
//   printer()                              a desk printer with a paper tongue; userData.feed(k)
//   speedCamera()                          a pole camera; userData.flash(k 0..1)
//   terraceFront({ w, floors, color, ...}) a painted Irish street front facing +z, base at y = 0
//   trophy()                               an invented gold cup on a two-tier base
//   islandShape(scale)                     a THREE.Shape of the island of Ireland (x east, y north), and TOWNS
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, signTex } from '@kit/toy/parts.js';

export const FONT = (s) => `800 ${s}px Poppins, "Arial Black", sans-serif`;
export const HAND = (s) => `${s}px "Segoe Print", "Comic Sans MS", "Segoe Script", cursive`;
export const MONO = (s) => `bold ${s}px "Courier New", Courier, monospace`;
const memo = new Map();
export const once = (k, f) => (memo.has(k) ? memo.get(k) : (memo.set(k, f()), memo.get(k)));
const TAU = Math.PI * 2;

// ---------------------------------------------------------------------------------------------------------------
// The licence card (invented layout: a heading across the top, a photo at the left, numbered lines at the right)
export const LIC = { W: 1024, H: 646, heading: [0.035, 0.06, 0.745, 0.21], name: [0.37, 0.27, 0.96, 0.44] }; // [u0, v0, u1, v1], v down (heading: the whole of PRAWO JAZDY, 52..~730 px at 96 px Poppins ExtraBold; it stopped before the Y, 2026-11-28)
export const FACES = [
  { hair: '#4a3020', skin: '#f3d3b8', style: 'side', shirt: '#3f6fb0' },
  { hair: '#c9a060', skin: '#f6dcc4', style: 'bun', shirt: '#c44140' },
  { hair: '#2b2420', skin: '#e9c2a0', style: 'short', shirt: '#2f8a4c' },
  { hair: '#7a4a2a', skin: '#f3d3b8', style: 'long', shirt: '#7a3b6c' },
  { hair: '#9a9298', skin: '#efcfb4', style: 'bald', shirt: '#e2862c' },
  { hair: '#1d1a20', skin: '#d9ae8a', style: 'tuft', shirt: '#2f6f73' },
];
function drawFace(c, x, y, w, h, f) {
  c.fillStyle = '#cfe0ec'; c.fillRect(x, y, w, h);
  const cx = x + w / 2, r = w * 0.27, cy = y + h * 0.43;
  c.fillStyle = f.shirt; c.beginPath(); c.ellipse(cx, y + h * 1.02, w * 0.44, h * 0.3, 0, Math.PI, 0); c.fill();
  if (f.style === 'long') { c.fillStyle = f.hair; c.beginPath(); c.ellipse(cx, cy + r * 0.3, r * 1.25, r * 1.35, 0, 0, TAU); c.fill(); }
  c.fillStyle = f.skin; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
  c.strokeStyle = '#130c10'; c.lineWidth = w * 0.022; c.stroke();
  c.fillStyle = f.hair;
  if (f.style === 'side' || f.style === 'short' || f.style === 'long') { c.beginPath(); c.arc(cx, cy, r * 1.02, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(cx, cy - r * 0.35, cx - r, cy - r * 0.1); c.fill(); }
  if (f.style === 'bun') { c.beginPath(); c.arc(cx, cy - r * 1.05, r * 0.42, 0, TAU); c.fill(); c.beginPath(); c.arc(cx, cy, r * 1.02, Math.PI * 1.1, Math.PI * 1.9); c.fill(); }
  if (f.style === 'tuft') { c.beginPath(); c.moveTo(cx - r * 0.3, cy - r * 0.9); c.lineTo(cx, cy - r * 1.45); c.lineTo(cx + r * 0.3, cy - r * 0.9); c.fill(); }
  c.fillStyle = '#130c10';
  for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + s * r * 0.36, cy - r * 0.05, r * 0.09, 0, TAU); c.fill(); }
  c.lineWidth = w * 0.02; c.beginPath(); c.arc(cx, cy + r * 0.25, r * 0.32, 0.2, Math.PI - 0.2); c.stroke();
}
export const licenceTex = ({ surname = 'NOWAK', first = 'ANNA', face = 0, seed = 1 } = {}) => once(`lic|${surname}|${first}|${face}`, () => canvasTex(LIC.W, LIC.H, (c, w, h) => {
  const r = rng(seed);
  const gr = c.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, '#f7d6c6'); gr.addColorStop(0.55, '#f3c9c4'); gr.addColorStop(1, '#e9c6d2');
  c.fillStyle = gr; c.fillRect(0, 0, w, h);
  // fine wavy security lines and a rosette (our own pattern)
  c.strokeStyle = 'rgba(160,80,110,0.16)'; c.lineWidth = 2;
  for (let k = 0; k < 26; k++) { c.beginPath(); for (let x = 0; x <= w; x += 16) { const y = 150 + k * 19 + Math.sin(x * 0.012 + k * 0.5) * 9; if (x) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
  c.strokeStyle = 'rgba(140,90,150,0.18)';
  for (let k = 0; k < 18; k++) { c.beginPath(); c.ellipse(860, 470, 120, 60, (k / 18) * Math.PI, 0, TAU); c.stroke(); }
  // heading band and the heading itself
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, 26, w, 112);
  c.fillStyle = '#7a2240'; c.font = FONT(96); c.textBaseline = 'middle'; c.textAlign = 'left';
  c.fillText('PRAWO JAZDY', 52, 86);
  c.fillStyle = '#7a2240'; c.fillRect(52, 140, 600, 6);
  // an invented silver seal at the top right
  const sg = c.createRadialGradient(900, 84, 6, 900, 84, 60);
  sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.5, '#c9c7d6'); sg.addColorStop(1, '#8f8aa4');
  c.fillStyle = sg; c.beginPath(); c.arc(900, 84, 56, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(90,70,110,0.6)'; c.lineWidth = 3; for (let k = 0; k < 12; k++) { c.beginPath(); c.moveTo(900, 84); c.lineTo(900 + Math.cos(k * 0.52) * 50, 84 + Math.sin(k * 0.52) * 50); c.stroke(); }
  // photo
  drawFace(c, 52, 178, 286, 360, FACES[face % FACES.length]);
  c.strokeStyle = '#7a2240'; c.lineWidth = 4; c.strokeRect(52, 178, 286, 360);
  // numbered lines: 1 surname, 2 first name, then the rest as grey bars
  c.textAlign = 'left';
  const line = (n, y, val, big) => {
    c.fillStyle = '#7a2240'; c.font = FONT(30); c.fillText(n, 382, y);
    if (val) { c.fillStyle = '#1c1a24'; c.font = FONT(big ? 58 : 40); c.fillText(val, 440, y); }
    else { c.fillStyle = 'rgba(40,30,50,0.42)'; c.fillRect(440, y - 12, 220 + r() * 260, 22); }
  };
  line('1.', 210, surname, true); line('2.', 280, first, true);
  line('3.', 352, '12.03.19' + (60 + Math.floor(r() * 30))); line('4a.', 410, null); line('4b.', 462, null); line('5.', 514, null);
  c.fillStyle = '#7a2240'; c.font = FONT(30); c.fillText('9.', 382, 580); c.fillStyle = '#1c1a24'; c.font = FONT(46); c.fillText('B', 440, 582);
  // signature scrawl under the photo
  c.strokeStyle = '#1d2f6b'; c.lineWidth = 4; c.beginPath(); c.moveTo(70, 600);
  for (let i = 0; i < 9; i++) c.quadraticCurveTo(90 + i * 26, 560 + r() * 60, 104 + i * 26, 600);
  c.stroke();
}));
// a laminated card: rounded slab, the face on +z, a plain back
export function licenceCard(tex, w = 0.0856) {
  const h = w * (LIC.H / LIC.W), d = w * 0.012;
  const g = new THREE.Group();
  g.add(M(rbox(w, h, d, w * 0.04, 2), new THREE.MeshPhysicalMaterial({ color: '#f1d2cc', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 })));
  g.add(M(new THREE.PlaneGeometry(w * 0.985, h * 0.98), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.05 }), { at: [0, 0, d / 2 + 0.0004], cast: false }));
  g.userData.size = [w, h];
  return g;
}
// a point on the card face (u, v in 0..1, v down) in the card's own space
export const licAt = (card, u, v) => { const [w, h] = card.userData.size; return [(u - 0.5) * w, (0.5 - v) * h, w * 0.007]; };

// ---------------------------------------------------------------------------------------------------------------
// The ticket slip (our own form). Its NAME box is filled in by hand: PRAWO JAZDY.
export const SLIP = { W: 512, H: 800, name: [0.06, 0.25, 0.94, 0.37] };
export const slipTex = ({ addr = '14 Main St, Cork', offence = 'SPEEDING', date = '03/07', reg = '05-C-4417', name = 'PRAWO JAZDY', seed = 1 } = {}) => once(`slip|${addr}|${offence}|${name}`, () => canvasTex(SLIP.W, SLIP.H, (c, w, h) => {
  const r = rng(seed);
  c.fillStyle = '#fbf7ea'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#1f3a6e'; c.fillRect(0, 0, w, 120);
  c.fillStyle = '#f6c35a'; c.fillRect(0, 120, w, 12);
  c.fillStyle = '#ffffff'; c.font = FONT(50); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TRAFFIC NOTICE', w / 2, 52);
  c.font = FONT(24); c.fillText('FIXED CHARGE  No. ' + (40000 + Math.floor(r() * 9999)), w / 2, 96);
  c.textAlign = 'left';
  const box = (label, y, hgt, val, size, colour) => {
    c.fillStyle = '#2a2430'; c.font = FONT(24); c.fillText(label, 32, y);
    c.strokeStyle = '#8a8478'; c.lineWidth = 3; c.strokeRect(28, y + 18, w - 56, hgt);
    if (val) { // handwriting shrunk to fit its box (PRAWO JAZDY ran off the card at 60 px, 2026-11-28)
      let s = size;
      c.font = HAND(s);
      while (s > 14 && c.measureText(val).width > w - 56 - 36) c.font = HAND((s -= 2));
      c.fillStyle = colour || '#1d2f8a'; c.fillText(val, 46, y + 18 + hgt / 2 + 4);
    }
  };
  box('NAME', 180, 92, name, 60);
  box('ADDRESS', 318, 70, addr, 34);
  box('OFFENCE', 434, 62, offence, 38);
  box('DATE', 542, 56, date + '/2007', 34);
  box('VEHICLE REG.', 644, 56, reg, 34);
  c.strokeStyle = '#2a2430'; c.lineWidth = 2; c.beginPath(); c.moveTo(32, 770); c.lineTo(w - 32, 770); c.stroke();
}));
export function slip(tex, w = 0.13) {
  const h = w * (SLIP.H / SLIP.W);
  const m = M(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, side: THREE.DoubleSide }), { cast: false });
  m.userData.size = [w, h];
  return m;
}
export const ADDRS = ['14 Main St, Cork', '3 Quay Rd, Galway', '27 Bridge St, Sligo', '8 Mill Lane, Limerick', '41 Green Rd, Dublin', '5 Castle St, Tralee', '19 Abbey St, Kilkenny', '2 Strand Rd, Dundalk', '33 Church St, Athlone', '11 Harbour Rd, Waterford', '6 Market Sq, Ennis', '22 High St, Navan'];
export const OFFENCES = ['SPEEDING', 'PARKING', 'SPEEDING', 'NO TAX DISC', 'PARKING', 'SPEEDING'];

export function ticketBook() {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.15, 0.22, 0.018, 0.006), matte('#1f3a6e', 0.6)), 0.006));
  const s = slip(slipTex({ addr: '41 Green Rd, Dublin', offence: 'PARKING', date: '11/07', seed: 4 }), 0.135);
  s.position.z = 0.0105;
  g.add(s);
  g.add(M(rbox(0.15, 0.012, 0.024, 0.004), steel(0.3), { at: [0, 0.112, 0], cast: false }));
  return g;
}
// a pen, along +y, inked
export const pen = (color = '#1d2f6b') => G(ink(M(cyl(0.009, 0.14, 8), paint(color), { at: [0, 0.07, 0] }), 0.005), M(new THREE.ConeGeometry(0.009, 0.022, 8), steel(0.2), { at: [0, -0.011, 0], rot: [Math.PI, 0, 0] }));

// ---------------------------------------------------------------------------------------------------------------
// Records on screen and paper
export const rowTex = (i, { hot = false } = {}) => once('row' + i + hot, () => canvasTex(512, 48, (c, w, h) => {
  c.fillStyle = hot ? '#f6c35a' : i % 2 ? '#20365e' : '#1a2c50'; c.fillRect(0, 0, w, h);
  c.fillStyle = hot ? '#1c1a24' : '#e8f0ff'; c.font = MONO(22); c.textBaseline = 'middle';
  c.fillText(String(i + 1).padStart(2, '0'), 8, h / 2 + 1);
  c.fillStyle = hot ? '#1c1a24' : '#ffe08a'; c.font = MONO(23); c.fillText('PRAWO JAZDY', 46, h / 2 + 1);
  c.fillStyle = hot ? '#1c1a24' : '#b9cbe8'; c.font = MONO(18); c.fillText(ADDRS[i % ADDRS.length].toUpperCase().slice(0, 22), 236, h / 2 + 1);
}));
export const screenHeadTex = () => once('scrhead', () => canvasTex(512, 64, (c, w, h) => {
  c.fillStyle = '#3c6fb6'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffffff'; c.font = FONT(26); c.textBaseline = 'middle'; c.fillText('RECORDS  >  SEARCH: NAME', 14, h / 2 + 2);
}));
export const typedTex = ({ head = 'INTERNAL NOTE', sub = 'TRAFFIC DIVISION', lines = 14, seed = 1, hot = [] } = {}) => once(`typed|${head}|${sub}|${seed}|${hot.join()}`, () => canvasTex(512, 700, (c, w, h) => {
  const r = rng(seed);
  c.fillStyle = '#f3eee0'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#1c1a24'; c.font = FONT(40); c.textBaseline = 'middle'; c.fillText(head, 40, 60);
  c.font = FONT(22); c.fillStyle = '#4a4658'; c.fillText(sub, 40, 104);
  c.fillStyle = '#1c1a24'; c.fillRect(40, 126, w - 80, 4);
  let y = 166;
  for (let i = 0; i < lines; i++, y += 34) {
    const hl = hot.find((x) => x[0] === i);
    if (hl) {
      c.fillStyle = 'rgba(255,214,60,0.85)'; c.fillRect(34, y - 16, w - 68, 32);
      c.fillStyle = '#1c1a24'; c.font = MONO(22); c.fillText(hl[1], 44, y + 1);
    } else { c.fillStyle = 'rgba(40,36,52,0.55)'; c.fillRect(40, y - 6, 120 + r() * (w - 220), 12); }
  }
}));
export const calendarTex = (month = '2007') => once('cal' + month, () => canvasTex(384, 520, (c, w, h) => {
  const r = rng(month.length + 3);
  c.fillStyle = '#f3eee0'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#1f6f4a'; c.fillRect(0, 0, w, 140);
  c.fillStyle = '#ffffff'; c.font = FONT(month.length > 5 ? 64 : 84); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(month, w / 2, 74);
  c.fillStyle = '#2a2430';
  const off = Math.floor(r() * 6);
  for (let d = 0; d < 30; d++) { const k = d + off; c.font = FONT(26); c.fillText(String(d + 1), 36 + (k % 7) * 52, 190 + Math.floor(k / 7) * 62); }
}));

// ---------------------------------------------------------------------------------------------------------------
// The police computer of 2007: a beige monitor on a foot, a tower, a keyboard, a mouse. setRows(n) shows n records
// (the last 8 visible, scrolling up); hot(i) lights row i in yellow.
export function computer({ rows = 40 } = {}) {
  const g = new THREE.Group();
  const beige = paint('#e3dac6', { roughness: 0.34, clearcoat: 0.6 }), dark = matte('#26242c', 0.6);
  const mon = new THREE.Group();
  mon.position.set(0, 0, 0);
  g.add(mon);
  // foot, neck, case, bezel
  mon.add(M(rbox(0.3, 0.025, 0.22, 0.01), beige, { at: [0, 0.0125, 0] }), M(rbox(0.07, 0.14, 0.05, 0.015), beige, { at: [0, 0.09, -0.02] }));
  mon.add(M(rbox(0.56, 0.44, 0.09, 0.03), beige, { at: [0, 0.39, 0] }), M(rbox(0.4, 0.3, 0.12, 0.05), beige, { at: [0, 0.39, -0.08] }));
  mon.add(M(rbox(0.5, 0.36, 0.01, 0.006), dark, { at: [0, 0.4, 0.045], cast: false }));
  const SW = 0.46, SH = 0.33, SY = 0.4, SZ = 0.051;
  mon.add(M(new THREE.PlaneGeometry(SW, SH), glow('#0e1a36', 1), { at: [0, SY, SZ], cast: false }));
  const head = M(new THREE.PlaneGeometry(SW, SH * 0.12), new THREE.MeshBasicMaterial({ map: screenHeadTex(), color: new THREE.Color(1.25, 1.25, 1.25), toneMapped: false }), { at: [0, SY + SH * 0.44, SZ + 0.001], cast: false });
  mon.add(head);
  // power lamp, buttons, a badge strip
  mon.add(M(new THREE.SphereGeometry(0.006, 8, 6), glow('#5aff8a', 3), { at: [0.23, 0.19, 0.047], cast: false }));
  for (let i = 0; i < 4; i++) mon.add(M(rbox(0.018, 0.008, 0.01, 0.003), dark, { at: [0.12 + i * 0.026, 0.19, 0.046], cast: false }));
  // records
  const RH = SH * 0.1, N = 8, rowsM = [];
  for (let i = 0; i < rows; i++) {
    const m = M(new THREE.PlaneGeometry(SW * 0.97, RH * 0.92), new THREE.MeshBasicMaterial({ map: rowTex(i), color: new THREE.Color(1.2, 1.2, 1.2), toneMapped: false }), { cast: false });
    m.visible = false;
    mon.add(m);
    rowsM.push(m);
  }
  const hotMat = (i) => new THREE.MeshBasicMaterial({ map: rowTex(i, { hot: true }), color: new THREE.Color(1.3, 1.3, 1.3), toneMapped: false });
  const cool = rowsM.map((m) => m.material), hots = new Map();
  g.userData.setRows = (n, hot = -1) => {
    const shown = Math.max(0, Math.min(rows, n)), first = Math.max(0, Math.ceil(shown) - N);
    rowsM.forEach((m, i) => {
      const slot = i - first;
      m.visible = i < Math.floor(shown) && slot >= 0 && slot < N;
      if (!m.visible) return;
      m.position.set(0, SY + SH * 0.34 - slot * RH, SZ + 0.002);
      if (i === hot) { if (!hots.has(i)) hots.set(i, hotMat(i)); m.material = hots.get(i); } else m.material = cool[i];
    });
  };
  g.userData.screen = [0, SY, SZ];
  // tower beside the monitor, keyboard and mouse in front
  const tower = G(M(rbox(0.19, 0.42, 0.44, 0.02), beige, { at: [0, 0.21, 0] }), M(rbox(0.15, 0.04, 0.01, 0.004), dark, { at: [0, 0.34, 0.222], cast: false }), M(rbox(0.15, 0.04, 0.01, 0.004), dark, { at: [0, 0.29, 0.222], cast: false }), M(new THREE.SphereGeometry(0.007, 8, 6), glow('#ff9a3a', 2.5), { at: [0.05, 0.12, 0.222], cast: false }), M(cyl(0.014, 0.01, 12).rotateX(Math.PI / 2), steel(0.25), { at: [0, 0.18, 0.222], cast: false }));
  at(tower, 0.42, 0, -0.02);
  g.add(tower);
  const kb = new THREE.Group();
  kb.position.set(0, 0, 0.3);
  kb.add(M(rbox(0.44, 0.022, 0.15, 0.008), beige, { at: [0, 0.011, 0], rot: [0.06, 0, 0] }));
  const keyGeo = rbox(0.022, 0.01, 0.022, 0.003, 1), keyMat = paint('#f1ece0', { roughness: 0.4 });
  for (let r = 0; r < 4; r++) for (let k = 0; k < 15; k++) kb.add(M(keyGeo, keyMat, { at: [-0.19 + k * 0.027, 0.026 + r * 0.0016, -0.045 + r * 0.03], cast: false }));
  kb.add(M(rbox(0.16, 0.01, 0.022, 0.003, 1), keyMat, { at: [0, 0.026, 0.075], cast: false }));
  g.add(kb);
  g.userData.kb = kb;
  g.userData.keys = [0, 0.03, 0.3];
  g.add(M(rbox(0.05, 0.02, 0.08, 0.02), beige, { at: [0.3, 0.01, 0.32] }), M(pipe([[0.3, 0.01, 0.28], [0.32, 0.01, 0.1], [0.4, 0.01, 0.0]], 0.003, 6, 10), dark));
  return g;
}

// A desk printer: a beige box, a dark tray, paper that feeds out (feed(k): 0 = in, 1 = out).
export function printer() {
  const g = new THREE.Group();
  const beige = paint('#ddd4c0', { roughness: 0.36, clearcoat: 0.5 }), dark = matte('#2a2830', 0.6);
  g.add(M(rbox(0.42, 0.2, 0.34, 0.03), beige, { at: [0, 0.1, 0] }), M(rbox(0.36, 0.02, 0.2, 0.01), dark, { at: [0, 0.205, -0.05], cast: false }));
  g.add(M(rbox(0.34, 0.012, 0.16, 0.004), dark, { at: [0, 0.06, 0.24], rot: [0.12, 0, 0] }));
  for (let i = 0; i < 3; i++) g.add(M(new THREE.SphereGeometry(0.008, 8, 6), i ? matte('#4a4650', 0.5) : glow('#5aff8a', 3), { at: [0.13 + i * 0.025, 0.2, 0.15], cast: false }));
  const paper = M(new THREE.PlaneGeometry(0.21, 0.28), new THREE.MeshStandardMaterial({ map: typedTex({ head: 'RECORD', sub: 'NAME: PRAWO JAZDY', lines: 10, seed: 9 }), roughness: 0.8, side: THREE.DoubleSide }), { rot: [-Math.PI / 2 + 0.16, 0, 0], cast: false });
  g.add(paper);
  const stack = G();
  for (let i = 0; i < 6; i++) stack.add(M(new THREE.BoxGeometry(0.21, 0.003, 0.28), matte(i % 2 ? '#f1ece0' : '#e9e3d4', 0.9), { at: [(i % 3) * 0.004, 0.064 + i * 0.004, 0.26], rot: [0.12, (i % 2) * 0.03, 0], cast: false }));
  g.add(stack);
  g.userData.feed = (k) => { paper.position.set(0, 0.18 - 0.1 * k, 0.04 + 0.2 * k); paper.visible = k > 0.02 && k < 0.999; };
  g.userData.feed(0);
  return g;
}

// ---------------------------------------------------------------------------------------------------------------
// A pole-mounted speed camera (invented design), the lens toward +z. flash(k) lights the flash and the lens ring.
export function speedCamera() {
  const g = new THREE.Group();
  const grey = paint('#7d868c', { roughness: 0.35 }), yellow = paint('#f2c12e'), dark = matte('#1d1c22', 0.5);
  g.add(M(cyl(0.18, 0.06, 20), iron(0.5), { at: [0, 0.03, 0] }));
  for (let i = 0; i < 6; i++) g.add(M(cyl(0.018, 0.04, 6), steel(0.3), { at: [Math.cos(i * 1.047) * 0.14, 0.07, Math.sin(i * 1.047) * 0.14], cast: false }));
  g.add(M(cyl(0.07, 3.3, 14, 0.06), grey, { at: [0, 1.7, 0] }));
  // hazard bands on the pole
  for (const y of [0.7, 0.9, 1.1]) g.add(M(cyl(0.075, 0.1, 14), y === 0.9 ? matte('#1c1a20', 0.6) : yellow, { at: [0, y, 0] }));
  // bracket and housing
  g.add(M(rbox(0.12, 0.12, 0.4, 0.03), grey, { at: [0, 3.25, 0.12] }));
  const box = new THREE.Group();
  box.position.set(0, 3.55, 0.25);
  g.add(box);
  box.add(M(rbox(0.5, 0.62, 0.55, 0.06), yellow));
  box.add(M(rbox(0.56, 0.05, 0.62, 0.02), grey, { at: [0, 0.34, 0.02] })); // hood
  box.add(M(rbox(0.5, 0.06, 0.04, 0.01), matte('#1c1a20', 0.6), { at: [0, -0.18, 0.28], cast: false }));
  for (let i = 0; i < 5; i++) box.add(M(rbox(0.06, 0.06, 0.02, 0.008), i % 2 ? yellow : dark, { at: [-0.2 + i * 0.1, -0.18, 0.3], cast: false }));
  // lens barrel, glass, ring
  box.add(M(cyl(0.11, 0.12, 24).rotateX(Math.PI / 2), dark, { at: [-0.08, 0.04, 0.32] }));
  box.add(M(new THREE.CircleGeometry(0.085, 24), new THREE.MeshPhysicalMaterial({ color: '#1a2a44', roughness: 0.02, metalness: 0.3, clearcoat: 1 }), { at: [-0.08, 0.04, 0.381], cast: false }));
  const ring = M(new THREE.TorusGeometry(0.1, 0.012, 8, 28), steel(0.18), { at: [-0.08, 0.04, 0.382], cast: false });
  box.add(ring);
  // flash unit
  const flashOff = paint('#f4f0e2', { roughness: 0.15 }), flashOn = glow('#ffffff', 9);
  const fl = M(rbox(0.14, 0.2, 0.04, 0.02), flashOff, { at: [0.15, 0.04, 0.29] });
  box.add(fl);
  for (const [x, y] of [[-0.21, 0.26], [0.21, 0.26], [-0.21, -0.26], [0.21, -0.26]]) box.add(M(cyl(0.012, 0.02, 6).rotateX(Math.PI / 2), steel(0.3), { at: [x, y, 0.28], cast: false }));
  const light = new THREE.PointLight('#ffffff', 0, 12, 2);
  light.position.set(0.15, 3.59, 0.9);
  g.add(light);
  const burst = M(new THREE.SphereGeometry(0.18, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), { at: [0.15, 3.59, 0.6], cast: false });
  g.add(burst);
  g.userData.flash = (k) => { fl.material = k > 0.05 ? flashOn : flashOff; light.intensity = 60 * k; burst.material.opacity = 0.9 * k; burst.scale.setScalar(1 + 2.5 * k); burst.visible = k > 0.02; };
  g.userData.flash(0);
  g.userData.lens = [-0.08, 3.59, 0.63];
  return g;
}

// ---------------------------------------------------------------------------------------------------------------
// A painted Irish street front, facing +z, x from -w/2 to w/2: sash windows with sills and flower boxes, a door with
// a fanlight, a shop front with a sign on the ground floor if `sign`, a slate roof with a chimney stack and pots, a gutter
// and a downpipe.
const WIN_GLASS = () => once('wglass', () => new THREE.MeshPhysicalMaterial({ color: '#33465e', roughness: 0.05, metalness: 0.2, clearcoat: 1, envMapIntensity: 1.6 }));
function sashWin(w, h) {
  const g = new THREE.Group(), white = paint('#f2efe6', { roughness: 0.4 });
  g.add(M(new THREE.PlaneGeometry(w, h), WIN_GLASS(), { at: [0, 0, 0.01], cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(0.07, h + 0.06, 0.06, 0.01, 1), white, { at: [s * (w / 2), 0, 0.03] }));
  for (const s of [-1, 1]) g.add(M(rbox(w + 0.06, 0.07, 0.06, 0.01, 1), white, { at: [0, s * (h / 2), 0.03] }));
  g.add(M(rbox(w, 0.05, 0.05, 0.008, 1), white, { at: [0, 0, 0.035] }), M(rbox(0.03, h, 0.04, 0.006, 1), white, { at: [0, 0, 0.03], cast: false }));
  g.add(M(rbox(w + 0.2, 0.06, 0.14, 0.012), matte('#d8d0c0', 0.6), { at: [0, -h / 2 - 0.06, 0.06] }));
  return g;
}
function flowerBox(w, seed) {
  const r = rng(seed), g = new THREE.Group();
  g.add(M(rbox(w, 0.16, 0.18, 0.02), paint('#2f5a3c', { roughness: 0.4 }), { at: [0, 0.08, 0.09] }));
  const leaf = matte('#4f7a3c', 0.9), cols = ['#e2382c', '#f2c12e', '#e85a9c', '#ffffff'];
  for (let i = 0; i < 10; i++) g.add(M(new THREE.IcosahedronGeometry(0.06, 0), leaf, { at: [-w / 2 + 0.06 + (i / 9) * (w - 0.12), 0.19, 0.09 + (r() - 0.5) * 0.06], cast: false }));
  for (let i = 0; i < 9; i++) g.add(M(new THREE.SphereGeometry(0.032, 8, 6), matte(cols[i % cols.length], 0.6), { at: [-w / 2 + 0.08 + r() * (w - 0.16), 0.24 + r() * 0.04, 0.1 + (r() - 0.5) * 0.08], cast: false }));
  return g;
}
export function terraceFront({ w = 5, floors = 2, fh = 2.8, color = '#d9443a', door = '#2f5a8a', sign = null, signBg = '#1f3a2e', seed = 1, depth = 7 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const H = floors * fh + 0.5;
  const wall = new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  g.add(M(new THREE.BoxGeometry(w, H, depth), wall, { at: [0, H / 2, -depth / 2] }));
  // string course, eaves, gutter, downpipe
  const trim = paint('#f2efe6', { roughness: 0.45 });
  g.add(M(rbox(w, 0.1, 0.12, 0.02, 1), trim, { at: [0, fh, 0.04] }), M(rbox(w + 0.04, 0.16, 0.24, 0.03, 1), trim, { at: [0, H - 0.08, 0.08] }));
  g.add(M(cyl(0.06, w + 0.04, 10).rotateZ(Math.PI / 2), iron(0.4), { at: [0, H - 0.2, 0.26] }), M(cyl(0.035, H - 0.2, 8), iron(0.4), { at: [w / 2 - 0.15, (H - 0.2) / 2, 0.22] }));
  // roof: a slate prism, a chimney stack with pots
  const roof = new THREE.Shape();
  roof.moveTo(-depth / 2 - 0.2, 0); roof.lineTo(depth / 2 + 0.3, 0); roof.lineTo(0, 2.0); roof.closePath();
  const rg = new THREE.ExtrudeGeometry(roof, { depth: w, bevelEnabled: false });
  rg.rotateY(Math.PI / 2); rg.translate(-w / 2, H, -depth / 2);
  g.add(M(rg, new THREE.MeshPhysicalMaterial({ color: '#4a4e5c', roughness: 0.45, clearcoat: 0.4 })));
  const cx = (r() < 0.5 ? -1 : 1) * (w / 2 - 0.6);
  g.add(M(rbox(0.7, 1.4, 0.6, 0.03), matte(color, 0.7), { at: [cx, H + 1.7, -depth / 2 + 0.2] }), M(rbox(0.8, 0.1, 0.7, 0.02), trim, { at: [cx, H + 2.4, -depth / 2 + 0.2] }));
  for (const k of [-0.18, 0.18]) g.add(M(cyl(0.08, 0.28, 10, 0.1), matte('#b5633c', 0.6), { at: [cx + k, H + 2.58, -depth / 2 + 0.2] }));
  // upper floors: sash windows with sills; flower boxes on the first floor
  const nw = Math.max(2, Math.round(w / 1.8));
  for (let f = 1; f < floors; f++) for (let i = 0; i < nw; i++) {
    const x = -w / 2 + (w / nw) * (i + 0.5), y = f * fh + 1.25;
    g.add(at(sashWin(0.82, 1.3), x, y, 0));
    if (f === 1 && r() < 0.7) g.add(at(flowerBox(0.9, seed * 10 + i), x, y - 0.83, 0.02));
  }
  // ground floor: a door with a fanlight, and either a shop front or two windows
  const dx = w / 2 - 0.85, dp = paint(door, { roughness: 0.3 });
  g.add(M(rbox(0.96, 2.15, 0.06, 0.012), dp, { at: [dx, 1.08, 0.03] }));
  for (const [px, py] of [[-0.22, 1.5], [0.22, 1.5], [-0.22, 0.6], [0.22, 0.6]]) g.add(M(rbox(0.34, 0.7, 0.03, 0.01), paint(new THREE.Color(door).multiplyScalar(0.82).getStyle(), { roughness: 0.32 }), { at: [dx + px, py, 0.065] }));
  g.add(M(new THREE.SphereGeometry(0.035, 10, 8), brass(0.18), { at: [dx + 0.35, 1.05, 0.08] }), M(rbox(0.22, 0.05, 0.02, 0.006), brass(0.2), { at: [dx, 1.0, 0.07] }));
  g.add(M(new THREE.CircleGeometry(0.46, 20, 0, Math.PI), WIN_GLASS(), { at: [dx, 2.2, 0.02], cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(0.12, 2.75, 0.1, 0.02), trim, { at: [dx + s * 0.56, 1.37, 0.05] }));
  g.add(M(rbox(1.3, 0.1, 0.18, 0.02), trim, { at: [dx, 2.76, 0.08] }));
  g.add(M(rbox(1.2, 0.14, 0.4, 0.02), matte('#a9a39a', 0.7), { at: [dx, 0.07, 0.2] }));
  if (sign) {
    const sp = paint(signBg, { roughness: 0.3 }), sw = w - 2.2, sx = -w / 2 + 0.15 + sw / 2;
    g.add(M(rbox(sw + 0.2, 0.62, 0.16, 0.03), sp, { at: [sx, 2.55, 0.08] }));
    g.add(M(new THREE.PlaneGeometry(sw, 0.48), mapped(signTex([sign], { w: 1024, h: 150, bg: signBg, fg: '#f6d27a', border: '#f6d27a' }), 0.4), { at: [sx, 2.55, 0.165], cast: false }));
    g.add(M(new THREE.PlaneGeometry(sw, 1.6), WIN_GLASS(), { at: [sx, 1.3, 0.02], cast: false }));
    for (let i = 0; i <= 3; i++) g.add(M(rbox(0.05, 1.6, 0.05, 0.01, 1), sp, { at: [sx - sw / 2 + (sw * i) / 3, 1.3, 0.05] }));
    g.add(M(rbox(sw + 0.2, 0.5, 0.1, 0.02), sp, { at: [sx, 0.25, 0.05] }));
    // a striped awning
    const aw = canvasTex(256, 64, (c, ww, hh) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4efe2' : signBg; c.fillRect(i * 32, 0, 32, hh); } });
    g.add(M(new THREE.PlaneGeometry(sw + 0.1, 0.9), new THREE.MeshStandardMaterial({ map: aw, roughness: 0.7, side: THREE.DoubleSide }), { at: [sx, 2.0, 0.42], rot: [-1.0, 0, 0] }));
    // goods in the window
    for (let i = 0; i < 6; i++) g.add(M(rbox(0.22, 0.3 + r() * 0.2, 0.15, 0.03), paint(['#e2622c', '#3f6fb0', '#f2c12e', '#2f8a4c'][i % 4]), { at: [sx - sw / 2 + 0.3 + i * (sw - 0.6) / 5, 0.68, -0.15], cast: false }));
  } else for (const k of [-1, 1]) g.add(at(sashWin(0.82, 1.3), -w / 2 + 1.2 + (k + 1) * 0.6, 1.4, 0));
  return g;
}

// ---------------------------------------------------------------------------------------------------------------
// An invented trophy: a gold cup with two handles on a black two-tier base with a brass plate. About 0.6 m tall.
export function trophy() {
  const g = new THREE.Group(), gold = new THREE.MeshPhysicalMaterial({ color: '#f2b84a', roughness: 0.12, metalness: 1 });
  const black = new THREE.MeshPhysicalMaterial({ color: '#1a1820', roughness: 0.2, clearcoat: 1 });
  g.add(M(rbox(0.34, 0.1, 0.34, 0.02), black, { at: [0, 0.05, 0] }), M(rbox(0.26, 0.1, 0.26, 0.02), black, { at: [0, 0.15, 0] }));
  g.add(M(rbox(0.2, 0.06, 0.005, 0.004), brass(0.2), { at: [0, 0.15, 0.131], cast: false }));
  g.add(M(lathe([[0, 0], [0.09, 0], [0.09, 0.02], [0.05, 0.04], [0.025, 0.08], [0.02, 0.15], [0.035, 0.17], [0.03, 0.19], [0.07, 0.22], [0.12, 0.3], [0.14, 0.4], [0.145, 0.42], [0.13, 0.42], [0.12, 0.4], [0.0, 0.25]], 40), gold, { at: [0, 0.2, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.06, 0.012, 10, 20, Math.PI * 1.2), gold, { at: [s * 0.145, 0.53, 0], rot: [0, 0, s > 0 ? -Math.PI * 0.6 : Math.PI * 1.6] }));
  g.add(M(new THREE.TorusGeometry(0.143, 0.008, 8, 40), gold, { at: [0, 0.62, 0], rot: [Math.PI / 2, 0, 0] }));
  // a star on a short post over the cup
  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + Math.PI / 2, rr = i % 2 ? 0.03 : 0.07; if (i) star.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else star.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.add(M(new THREE.ExtrudeGeometry(star, { depth: 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }), gold, { at: [0, 0.76, -0.01] }), M(cyl(0.008, 0.08, 8), gold, { at: [0, 0.66, 0] }));
  return g;
}

// ---------------------------------------------------------------------------------------------------------------
// The island of Ireland as a rough outline (lon, lat), and towns with an address each. x = east, y = north, in units
// where 1 = one degree of latitude; scale it as needed.
const OUT = [[-7.4, 55.38], [-6.9, 55.25], [-6.2, 55.2], [-5.8, 54.85], [-5.45, 54.45], [-5.65, 54.2], [-6.05, 54.05], [-6.3, 53.98], [-6.15, 53.65], [-6.05, 53.3], [-6.0, 52.95], [-6.2, 52.55], [-6.35, 52.2], [-7.0, 52.12], [-7.6, 51.95], [-8.2, 51.78], [-8.8, 51.58], [-9.5, 51.45], [-10.05, 51.65], [-10.3, 51.9], [-10.4, 52.15], [-9.8, 52.55], [-9.4, 52.95], [-9.0, 53.18], [-9.6, 53.3], [-10.1, 53.55], [-9.7, 53.85], [-10.05, 54.22], [-9.2, 54.3], [-8.55, 54.25], [-8.75, 54.65], [-8.4, 55.05], [-7.9, 55.25]];
const LON0 = -8.0, LAT0 = 53.4, KX = Math.cos((53.4 * Math.PI) / 180);
export const geo = (lon, lat) => [(lon - LON0) * KX, lat - LAT0];
export function islandShape(s = 1) {
  const sh = new THREE.Shape();
  OUT.forEach(([lo, la], i) => { const [x, y] = geo(lo, la); if (i) sh.lineTo(x * s, y * s); else sh.moveTo(x * s, y * s); });
  sh.closePath();
  return sh;
}
export const TOWNS = [
  ['Dublin', -6.26, 53.35], ['Cork', -8.47, 51.9], ['Galway', -9.05, 53.27], ['Limerick', -8.63, 52.66], ['Waterford', -7.11, 52.26],
  ['Sligo', -8.47, 54.27], ['Athlone', -7.94, 53.42], ['Kilkenny', -7.25, 52.65], ['Dundalk', -6.4, 54.0], ['Tralee', -9.7, 52.27], ['Ennis', -8.98, 52.84], ['Navan', -6.68, 53.65],
];
