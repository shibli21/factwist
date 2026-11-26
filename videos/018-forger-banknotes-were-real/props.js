// 018's own props: the banknotes (an invented 500-escudo design, never a copy of the real note), bricks of notes,
// printed sheets, the forged contract with its wax seal, a suitcase full of notes, the Waterlow printing press (the
// hero prop), and Lisbon itself: tiled townhouses, a yellow tram, a red post box, lamp posts and the hillside.
// Everything is geometry and canvas textures made here; nothing is imported. Held props get the ink line.
// The townhouse, plaster, roof and cobble textures and the lamp post are adapted from 017's props.js.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, copper, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, scatter, rng, signTex, rivets, rivetLine } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

const TAU = Math.PI * 2;
const HEAVY = F.HEAVY;
const shade = (hex, amt) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, amt); return '#' + c.getHexString(); };
const frac = (x) => x - Math.floor(x);

// ---- the banknote ------------------------------------------------------------------------
// Our own design: a cream-green field with guilloche waves, a teal frame, a rosette with a caravel in it, "500" in two
// corners, BANCO DE PORTUGAL across the top and the serial number in red, twice. Nothing is copied from a real note.
export const NOTE_W = 0.3, NOTE_H = 0.16;
const noteCache = new Map();
export function noteTex(serial = '2M 41708', { glowSerial = false } = {}) {
  const k = serial + glowSerial;
  if (noteCache.has(k)) return noteCache.get(k);
  const t = canvasTex(1024, 546, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#e4e9cc'); g.addColorStop(0.5, '#d3e2c8'); g.addColorStop(1, '#e8dfc2');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    // guilloche: interleaved sine waves
    c.lineWidth = 2;
    for (let i = 0; i < 34; i++) {
      c.strokeStyle = i % 2 ? 'rgba(47,110,112,0.28)' : 'rgba(120,80,140,0.2)';
      c.beginPath();
      for (let x = 0; x <= w; x += 8) { const y = 40 + i * 14 + Math.sin(x / 38 + i * 0.7) * 10 + Math.sin(x / 13 + i) * 3; x ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
    }
    // frame
    c.strokeStyle = '#2f6e70'; c.lineWidth = 18; c.strokeRect(14, 14, w - 28, h - 28);
    c.strokeStyle = '#7a5a2a'; c.lineWidth = 4; c.strokeRect(36, 36, w - 72, h - 72);
    for (let x = 50; x < w - 40; x += 22) { c.fillStyle = 'rgba(47,110,112,0.5)'; c.beginPath(); c.arc(x, 44, 4, 0, TAU); c.fill(); c.beginPath(); c.arc(x, h - 44, 4, 0, TAU); c.fill(); }
    // the rosette with a caravel
    const cx = 250, cy = 290, R = 150;
    for (let i = 0; i < 48; i++) { c.strokeStyle = i % 2 ? 'rgba(47,110,112,0.55)' : 'rgba(150,90,60,0.45)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(cx, cy, R, R * 0.36, (i * Math.PI) / 24, 0, TAU); c.stroke(); }
    c.fillStyle = '#eef0dc'; c.beginPath(); c.arc(cx, cy, 92, 0, TAU); c.fill();
    c.strokeStyle = '#2f6e70'; c.lineWidth = 6; c.stroke();
    c.fillStyle = '#3d4f6a';
    c.beginPath(); c.moveTo(cx - 62, cy + 26); c.lineTo(cx + 62, cy + 26); c.lineTo(cx + 42, cy + 52); c.lineTo(cx - 46, cy + 52); c.closePath(); c.fill();
    c.fillStyle = '#f3ecd6'; c.strokeStyle = '#3d4f6a'; c.lineWidth = 4;
    for (const [x0, hh] of [[-30, 92], [10, 104], [44, 70]]) { c.beginPath(); c.moveTo(cx + x0, cy + 20); c.quadraticCurveTo(cx + x0 + 34, cy + 20 - hh / 2, cx + x0, cy + 20 - hh); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = '#c2242a'; c.fillRect(cx + 8, cy - 92, 22, 12);
    // words
    c.fillStyle = '#24484c'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `64px ${HEAVY}`; c.fillText('BANCO DE PORTUGAL', w * 0.64, 106);
    c.font = `150px ${HEAVY}`; c.fillStyle = '#2f6e70'; c.fillText('500', w * 0.66, 286);
    c.font = `52px ${HEAVY}`; c.fillStyle = '#6a3a5a'; c.fillText('ESCUDOS', w * 0.66, 380);
    c.font = `56px ${HEAVY}`; c.fillStyle = '#2f6e70'; c.fillText('500', 96, 96); c.fillText('500', w - 96, h - 92);
    // signatures
    c.strokeStyle = '#2a2430'; c.lineWidth = 3;
    for (const sx of [560, 760]) { c.beginPath(); c.moveTo(sx, 460); c.bezierCurveTo(sx + 30, 430, sx + 50, 480, sx + 80, 446); c.bezierCurveTo(sx + 100, 430, sx + 110, 470, sx + 140, 452); c.stroke(); }
    // the serial number, twice, in red
    c.font = `${glowSerial ? 78 : 60}px ${HEAVY}`;
    c.fillStyle = glowSerial ? '#e01a1a' : '#c2242a';
    c.textAlign = 'left'; c.fillText(serial, 70, h - 88);
    c.textAlign = 'right'; c.fillText(serial, w - 66, 170);
  });
  noteCache.set(k, t);
  return t;
}
// One note: a thin card standing up, facing +z (both faces printed). Lay it flat with rot [-PI/2, 0, 0].
export function note(serial, { w = NOTE_W, h = NOTE_H, inked = false, big = false } = {}) {
  const m = mapped(noteTex(serial, { glowSerial: big }), 0.55);
  const edge = matte('#e2e4cc', 0.8);
  const mesh = M(new THREE.BoxGeometry(w, h, 0.003), [edge, edge, edge, edge, m, m], { cast: true });
  return inked ? ink(mesh, 0.004) : mesh;
}
// A brick of notes lying flat: the top note printed, paper edges round the sides, a paper band across.
const edgeTex = () => canvasTex(256, 64, (c, w, h) => {
  c.fillStyle = '#dfe3c8'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) { c.fillStyle = `rgba(90,110,90,${0.08 + (y % 6) * 0.03})`; c.fillRect(0, y, w, 1); }
});
let EDGE = null;
export function noteBrick({ serial = '2M 41708', h = 0.05, band: withBand = true, w = NOTE_W, d = NOTE_H } = {}) {
  EDGE = EDGE || mapped(edgeTex(), 0.8);
  const top = mapped(noteTex(serial), 0.55);
  const g = G(M(new THREE.BoxGeometry(w, h, d), [EDGE, EDGE, top, EDGE, EDGE, EDGE], { at: [0, h / 2, 0] }));
  if (withBand) g.add(M(new THREE.BoxGeometry(0.05, h + 0.004, d + 0.004), matte('#c9a85a', 0.6), { at: [-w * 0.12, h / 2, 0] }));
  return g;
}
// A printed sheet: four notes, two by two, with white margins and trim marks.
let SHEET = null;
export function sheetTex() {
  if (SHEET) return SHEET;
  const nt = noteTex('2M 41708').image;
  SHEET = canvasTex(1024, 640, (c, w, h) => {
    c.fillStyle = '#f2efe2'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) c.drawImage(nt, 40 + i * 482, 40 + j * 286, 462, 262);
    c.strokeStyle = '#2a2430'; c.lineWidth = 2;
    for (const x of [30, 512, 994]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 16); c.moveTo(x, h - 16); c.lineTo(x, h); c.stroke(); }
  });
  return SHEET;
}
export const SHEET_W = 0.62, SHEET_D = 0.39;
const blankM = () => matte('#f2efe2', 0.75, { side: THREE.DoubleSide });
export const printedSheet = () => M(new THREE.PlaneGeometry(SHEET_W, SHEET_D), mapped(sheetTex(), 0.6, { side: THREE.DoubleSide }), { rot: [-Math.PI / 2, 0, 0], cast: false });
export const blankSheet = () => M(new THREE.PlaneGeometry(SHEET_W, SHEET_D), blankM(), { rot: [-Math.PI / 2, 0, 0], cast: false });

// ---- the forged contract -----------------------------------------------------------------
// A tall typed sheet headed CONTRATO and BANCO DE PORTUGAL, signed, with a red wax seal on a ribbon. Upright, facing
// +z, about 0.3 x 0.42. userData.seal = the seal mesh (for a glow at the reveal).
let CONTRACT = null;
export function contractTex() {
  if (CONTRACT) return CONTRACT;
  CONTRACT = canvasTex(512, 720, (c, w, h) => {
    const r = rng(81);
    c.fillStyle = '#f1e9d2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8a6a2e'; c.lineWidth = 8; c.strokeRect(16, 16, w - 32, h - 32);
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `62px ${HEAVY}`; c.fillText('CONTRATO', w / 2, 82);
    c.font = `30px ${HEAVY}`; c.fillStyle = '#24484c'; c.fillText('BANCO DE PORTUGAL', w / 2, 132);
    c.fillStyle = '#3b3542';
    for (let i = 0; i < 15; i++) { const ww = w * (0.62 + r() * 0.2); c.fillRect((w - ww) / 2, 180 + i * 24, ww, 7); }
    c.strokeStyle = '#1d2a5a'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(70, 600); c.bezierCurveTo(110, 560, 140, 640, 190, 590); c.bezierCurveTo(220, 560, 240, 620, 270, 596); c.stroke();
    c.fillStyle = '#3b3542'; c.fillRect(60, 620, 210, 4);
  });
  return CONTRACT;
}
export function contract({ w = 0.3, h = 0.42, inked = true } = {}) {
  const g = new THREE.Group();
  const paper = mapped(contractTex(), 0.8), back = matte('#e9e0c8', 0.85);
  const sheet = M(new THREE.BoxGeometry(w, h, 0.004), [back, back, back, back, paper, back]);
  g.add(inked ? ink(sheet, 0.005) : sheet);
  // ribbon and seal at the bottom right
  const rib = matte('#b8262c', 0.5);
  g.add(M(new THREE.BoxGeometry(0.024, 0.11, 0.003), rib, { at: [w * 0.28, -h * 0.4, 0.004], rot: [0, 0, 0.35] }), M(new THREE.BoxGeometry(0.024, 0.11, 0.003), rib, { at: [w * 0.36, -h * 0.4, 0.004], rot: [0, 0, -0.3] }));
  const seal = M(cyl(0.045, 0.014, 20), paint('#c0242a', { roughness: 0.3 }), { at: [w * 0.32, -h * 0.33, 0.01], rot: [Math.PI / 2, 0, 0] });
  g.add(seal, M(cyl(0.028, 0.004, 16), paint('#9a1a20', { roughness: 0.3 }), { at: [w * 0.32, -h * 0.33, 0.018], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.userData.seal = seal;
  return g;
}

// ---- a suitcase full of notes, lying flat with its lid on a hinge -------------------------
// Opens toward +z (the hinge is at the back, -z). userData.lid: rotate lid.rotation.x from 0 (shut) to -1.9 (open).
export function notesCase({ w = 0.78, d = 0.5, h = 0.2, color = '#7a4a2c', serial = '2M 41708' } = {}) {
  const g = new THREE.Group();
  const hide = mapped(F.leatherTex(color, 5), 0.5);
  const lining = matte('#7a2f3a', 0.9);
  // the tray: four walls and a floor
  g.add(M(rbox(w, 0.03, d, 0.01), hide, { at: [0, 0.015, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(w, h, 0.03, 0.01), hide, { at: [0, h / 2, s * (d / 2 - 0.015)] }));
    g.add(M(rbox(0.03, h, d, 0.01), hide, { at: [s * (w / 2 - 0.015), h / 2, 0] }));
  }
  g.add(M(new THREE.PlaneGeometry(w - 0.06, d - 0.06), lining, { at: [0, 0.031, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  // bricks of notes, two layers of 2 x 3
  for (let L = 0; L < 2; L++) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
    const b = noteBrick({ serial, h: 0.07, w: 0.33, d: 0.145 });
    b.position.set(-0.18 + i * 0.36, 0.032 + L * 0.072, -0.155 + j * 0.155);
    b.rotation.y = (i + j + L) % 2 ? 0.02 : -0.02;
    g.add(b);
  }
  // brass corners, latches, a handle on the front
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(M(rbox(0.06, h + 0.01, 0.06, 0.01), brass(0.22), { at: [sx * (w / 2 - 0.02), h / 2, sz * (d / 2 - 0.02)] }));
  for (const sx of [-0.24, 0.24]) g.add(M(rbox(0.06, 0.05, 0.02, 0.006), brass(0.2), { at: [sx, h - 0.03, d / 2 + 0.008] }));
  g.add(M(pipe([[-0.1, h * 0.55, d / 2], [-0.08, h * 0.55, d / 2 + 0.07], [0.08, h * 0.55, d / 2 + 0.07], [0.1, h * 0.55, d / 2]], 0.016, 8, 20), matte('#3a2418', 0.5)));
  // the lid, hinged along the back top edge
  const lid = new THREE.Group();
  lid.position.set(0, h, -d / 2);
  lid.add(M(rbox(w, 0.06, d, 0.02), hide, { at: [0, 0.03, d / 2] }));
  lid.add(M(new THREE.PlaneGeometry(w - 0.06, d - 0.06), lining, { at: [0, -0.001, d / 2], rot: [Math.PI / 2, 0, 0], cast: false }));
  for (const sx of [-1, 1]) for (const sz of [0.02, d - 0.02]) lid.add(M(rbox(0.06, 0.07, 0.06, 0.01), brass(0.22), { at: [sx * (w / 2 - 0.02), 0.03, sz] }));
  for (const sx of [-0.24, 0.24]) lid.add(M(rbox(0.05, 0.03, 0.03, 0.006), brass(0.2), { at: [sx, 0.03, d + 0.01] }));
  g.add(lid);
  g.userData.lid = lid;
  return g;
}

// ---- the printing press (the hero prop) ---------------------------------------------------
// A cylinder press about 3.4 m long and 2.1 m high, its front toward +z. Sheets are fed from the board at -x, pass
// between the plate cylinder (copper, with the engraved notes) and the impression cylinder, and drop printed onto the
// stack at +x. Parts: riveted base, two side frames with brass caps, the impression cylinder and a back flywheel, the
// copper plate cylinder, three rubber ink rollers, a steel distributor drum, the ink fountain, meshing spur gears on
// the front, bearing blocks with oil cups, the feed board and its pile, the delivery tray and its stack, a lever with a
// red knob, a pressure gauge, a drive belt and pulley, and the brass name plate.
//   press.userData.update(t, { run = 1, t0 = 0 })   turns everything and moves the sheets (a pure function of t)
//   press.userData.nip       [x, y, z] where the sheet meets the plate
//   press.userData.plate     the plate cylinder (for a glow at the reveal)
//   press.userData.stackTop  (t) => [x, y, z] the top of the delivery stack
//   press.userData.lever     [x, y, z] the lever's knob
export const PRESS_BLUE = '#2a56a8';
let PLATE_TEX = null;
function plateTex() {
  if (PLATE_TEX) return PLATE_TEX;
  // the engraved plate: the sheet's notes, mirrored, in copper tones
  const st = sheetTex().image;
  PLATE_TEX = canvasTex(1024, 640, (c, w, h) => {
    c.fillStyle = '#c9602c'; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w, 0); c.scale(-1, 1); c.globalAlpha = 0.55; c.globalCompositeOperation = 'multiply'; c.drawImage(st, 0, 0, w, h); c.restore();
    c.strokeStyle = 'rgba(255,220,170,0.35)'; c.lineWidth = 3;
    for (let y = 8; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  });
  return PLATE_TEX;
}
function gear(r, teeth, thick, mat) {
  const g = G(M(cyl(r, thick, 32), mat, { rot: [Math.PI / 2, 0, 0] }));
  g.add(scatter(new THREE.BoxGeometry(0.06, r * 0.18, thick), mat, teeth, (i, d) => { const a = (i / teeth) * TAU; d.position.set(Math.cos(a) * (r + r * 0.07), Math.sin(a) * (r + r * 0.07), 0); d.rotation.z = a + Math.PI / 2; }, { cast: true }));
  g.add(M(cyl(r * 0.28, thick + 0.04, 20), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; g.add(M(cyl(r * 0.1, thick + 0.01, 10), matte('#14141c', 0.6), { at: [Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, 0], rot: [Math.PI / 2, 0, 0], cast: false })); }
  return g;
}
export function printingPress({ color = PRESS_BLUE, label = 'WATERLOW & SONS  ·  LONDON' } = {}) {
  const g = new THREE.Group();
  const frame = paint(color, { roughness: 0.22 }), dark = paint(shade(color, -0.12), { roughness: 0.3 }), cast0 = iron(0.45);
  const L = 3.4, D = 1.24, ZF = 0.56; // length, depth, frame planes at z = +-ZF
  const IMP = [0, 1.0], RI = 0.32, PL = [0, 1.59], RP = 0.26; // cylinder centres (x, y) and radii
  // base: a riveted plinth on four feet
  g.add(M(rbox(L, 0.42, D, 0.04), dark, { at: [0, 0.27, 0] }));
  g.add(M(rbox(L + 0.12, 0.08, D + 0.12, 0.02), cast0, { at: [0, 0.04, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.26, 0.08, 0.26, 0.03), cast0, { at: [x * (L / 2 - 0.1), 0.04, z * (D / 2 - 0.08)] }));
  g.add(M(new THREE.BoxGeometry(L + 0.01, 0.04, D + 0.01), brass(0.22), { at: [0, 0.46, 0] }));
  const rv = [];
  rivetLine(new THREE.Vector3(-L / 2 + 0.1, 0.18, D / 2 + 0.002), new THREE.Vector3(L / 2 - 0.1, 0.18, D / 2 + 0.002), 22, new THREE.Vector3(0, 0, 1), rv);
  rivetLine(new THREE.Vector3(-L / 2 + 0.1, 0.38, D / 2 + 0.002), new THREE.Vector3(L / 2 - 0.1, 0.38, D / 2 + 0.002), 22, new THREE.Vector3(0, 0, 1), rv);
  // the side frames: an arched slab each side with a brass cap and rivets
  const outline = () => { const sh = new THREE.Shape(); sh.moveTo(-1.05, 0); sh.lineTo(1.05, 0); sh.lineTo(0.95, 1.1); sh.quadraticCurveTo(0.75, 1.78, 0, 1.78); sh.quadraticCurveTo(-0.75, 1.78, -0.95, 1.1); sh.closePath(); return sh; };
  const ex = { depth: 0.12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 20 };
  // the back frame is solid; the front one is an open ring, so the cylinders show through it
  const backShape = outline();
  const frontShape = outline();
  const win = new THREE.Path(); win.moveTo(-0.78, 0.2); win.lineTo(0.78, 0.2); win.lineTo(0.74, 1.12); win.quadraticCurveTo(0.6, 1.56, 0, 1.56); win.quadraticCurveTo(-0.6, 1.56, -0.74, 1.12); win.closePath();
  frontShape.holes.push(win);
  g.add(M(new THREE.ExtrudeGeometry(backShape, ex), frame, { at: [0, 0.46, -ZF - 0.06] }));
  g.add(M(new THREE.ExtrudeGeometry(frontShape, ex), frame, { at: [0, 0.46, ZF - 0.06] }));
  g.add(M(rbox(0.16, 1.2, 0.1, 0.03), dark, { at: [0, 1.28, ZF + 0.08] })); // the strut that carries the front bearings
  for (const s of [-1, 1]) {
    g.add(M(new THREE.TorusGeometry(0.2, 0.025, 8, 28), brass(0.2), { at: [s * 0.86, 0.86, ZF + 0.08] }));
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + (0.8 * i) / 8); rv.push({ p: new THREE.Vector3(Math.cos(a) * 0.86, 1.4 + Math.sin(a) * 0.72 - 0.08, s * (ZF + 0.085)), n: new THREE.Vector3(0, 0, s) }); }
  }
  g.add(rivets(rv, 0.02, brass(0.25)));
  // bearing blocks with oil cups at every shaft end
  const oilCup = () => G(M(lathe([[0, 0], [0.04, 0], [0.05, 0.06], [0.035, 0.08], [0.04, 0.1], [0, 0.1]], 14), brass(0.15)), M(new THREE.SphereGeometry(0.018, 8, 6), brass(0.15), { at: [0, 0.11, 0] }));
  for (const [x, y] of [IMP, PL]) for (const s of [-1, 1]) {
    g.add(M(rbox(0.3, 0.24, 0.1, 0.03), cast0, { at: [x, y, s * (ZF + 0.12)] }));
    g.add(at(oilCup(), x + 0.06, y + 0.12, s * (ZF + 0.12)));
  }
  // the cylinders (axes along z)
  const spin = [];
  const imp = G(M(cyl(RI, ZF * 2 - 0.1, 40), steel(0.22), { rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) imp.add(M(band(RI, 0.05, 0.015, 40), brass(0.2), { at: [0, 0, s * (ZF - 0.12)], rot: [Math.PI / 2, 0, 0] }));
  imp.add(M(cyl(0.05, ZF * 2 + 0.5, 12), steel(0.3), { rot: [Math.PI / 2, 0, 0] }));
  imp.position.set(IMP[0], IMP[1], 0);
  g.add(imp);
  spin.push([imp, 1]);
  const pt = plateTex().clone(); pt.needsUpdate = true;
  const plateMat = new THREE.MeshStandardMaterial({ map: pt, roughness: 0.26, metalness: 0.85, color: '#ffffff', emissive: new THREE.Color('#ffb040'), emissiveIntensity: 0 });
  const plate = G(M(new THREE.CylinderGeometry(RP, RP, ZF * 2 - 0.14, 48, 1, false), [plateMat, copper(0.3), copper(0.3)], { rot: [Math.PI / 2, 0, 0] }));
  plate.add(M(cyl(0.045, ZF * 2 + 0.5, 12), steel(0.3), { rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) plate.add(M(band(RP, 0.04, 0.012, 40), brass(0.2), { at: [0, 0, s * (ZF - 0.1)], rot: [Math.PI / 2, 0, 0] }));
  plate.position.set(PL[0], PL[1], 0);
  g.add(plate);
  spin.push([plate, -RI / RP]);
  // ink train: three rubber rollers on the plate, a steel drum, the fountain
  const rubber = matte('#1c1a22', 0.45);
  const inkSheen = paint('#2a3a7a', { roughness: 0.15 });
  const rollers = [110, 140, 168].map((deg) => {
    const a = (deg * Math.PI) / 180, r = 0.075, d = RP + r;
    const ro = G(M(cyl(r, ZF * 2 - 0.2, 20), deg === 140 ? inkSheen : rubber, { rot: [Math.PI / 2, 0, 0] }), M(cyl(0.02, ZF * 2 + 0.1, 8), steel(0.3), { rot: [Math.PI / 2, 0, 0] }));
    ro.position.set(PL[0] + Math.cos(a) * d, PL[1] + Math.sin(a) * d, 0);
    g.add(ro);
    spin.push([ro, RI / r]);
    return ro;
  });
  const drumR = 0.12, dpos = [PL[0] - 0.3, PL[1] + 0.46];
  const drum = G(M(cyl(drumR, ZF * 2 - 0.16, 28), steel(0.18), { rot: [Math.PI / 2, 0, 0] }), M(cyl(0.025, ZF * 2 + 0.1, 8), steel(0.3), { rot: [Math.PI / 2, 0, 0] }));
  drum.position.set(dpos[0], dpos[1], 0);
  g.add(drum);
  spin.push([drum, -RI / drumR]);
  // the ink fountain: a brass-lipped trough of blue-black ink behind and above
  const fount = G(M(rbox(0.36, 0.2, ZF * 2 - 0.1, 0.03), dark, { at: [0, 0, 0] }), M(rbox(0.4, 0.04, ZF * 2 - 0.06, 0.01), brass(0.2), { at: [0, 0.11, 0] }), M(new THREE.BoxGeometry(0.3, 0.02, ZF * 2 - 0.2), paint('#1b2350', { roughness: 0.08 }), { at: [0, 0.09, 0] }));
  fount.position.set(-0.78, 2.02, 0);
  g.add(fount);
  for (let i = 0; i < 6; i++) g.add(M(cyl(0.018, 0.12, 8), brass(0.2), { at: [-0.78 - 0.12, 2.1, -0.4 + i * 0.16] })); // fountain keys
  // spur gears on the front frame, meshing
  const bigG = gear(0.36, 30, 0.07, cast0), smallG = gear(0.22, 18, 0.07, paint('#c4462f', { roughness: 0.3 }));
  bigG.position.set(IMP[0], IMP[1], ZF + 0.22);
  smallG.position.set(PL[0], PL[1], ZF + 0.22);
  g.add(bigG, smallG);
  spin.push([bigG, 1], [smallG, -RI / RP]);
  // the flywheel behind, on the impression shaft: a rim, six spokes, a hub
  const fly = new THREE.Group();
  fly.add(M(new THREE.TorusGeometry(0.72, 0.06, 12, 48), cast0), M(cyl(0.12, 0.16, 20), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; fly.add(M(cyl(0.03, 0.66, 8), cast0, { at: [Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0], rot: [0, 0, a - Math.PI / 2] })); }
  fly.position.set(IMP[0], IMP[1], -ZF - 0.32);
  g.add(fly);
  spin.push([fly, 1]);
  // the drive: a pulley on the shaft end at the front, a belt up to the line shaft
  const pulley = G(M(cyl(0.16, 0.12, 24), steel(0.25), { rot: [Math.PI / 2, 0, 0] }), M(band(0.16, 0.12, 0.012, 24), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  pulley.position.set(IMP[0], IMP[1], -ZF - 0.6);
  g.add(pulley);
  spin.push([pulley, 1]);
  const belt = matte('#5a3a24', 0.6);
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.012, 4.2, 0.1), belt, { at: [IMP[0] + s * 0.16, IMP[1] + 2.1, -ZF - 0.6], cast: false }));
  // the feed board (sloping up to the nip) with a pile of blank sheets; the delivery tray with its stack
  const nipY = IMP[1] + RI + 0.006, nipX = -0.04;
  const feed = new THREE.Group();
  feed.add(M(rbox(1.3, 0.04, 0.9, 0.01), F.wood(F.OAK, 181), { at: [0, 0, 0] }));
  for (const s of [-1, 1]) feed.add(M(rbox(1.3, 0.06, 0.03, 0.01), brass(0.22), { at: [0, 0.03, s * 0.45] }));
  feed.position.set(-1.05, nipY - 0.1, 0);
  feed.rotation.z = -0.12;
  g.add(feed);
  const pile = M(rbox(SHEET_W, 0.1, SHEET_D, 0.005), matte('#f2efe2', 0.75), { at: [-0.12, 0.07, 0] });
  feed.add(pile);
  for (const x of [-1.25, -0.85]) g.add(M(cyl(0.03, nipY - 0.55, 8), cast0, { at: [x, 0.46 + (nipY - 0.55) / 2, 0.35] }), M(cyl(0.03, nipY - 0.55, 8), cast0, { at: [x, 0.46 + (nipY - 0.55) / 2, -0.35] }));
  const tray = new THREE.Group();
  tray.add(M(rbox(1.0, 0.04, 0.8, 0.01), F.wood(F.OAK, 182)));
  for (const s of [-1, 1]) tray.add(M(rbox(0.04, 0.12, 0.8, 0.01), brass(0.22), { at: [s * 0.5, 0.06, 0] }));
  tray.position.set(1.22, 0.86, 0);
  g.add(tray);
  for (const x of [0.82, 1.62]) for (const z of [-0.3, 0.3]) g.add(M(cyl(0.03, 0.4, 8), cast0, { at: [x, 0.66, z] }));
  const stackGeo = new THREE.BoxGeometry(SHEET_W, 1, SHEET_D);
  const stackTop = mapped(sheetTex(), 0.6);
  const stack = M(stackGeo, [matte('#ece8da', 0.8), matte('#ece8da', 0.8), stackTop, matte('#ece8da', 0.8), matte('#ece8da', 0.8), matte('#ece8da', 0.8)]);
  tray.add(stack);
  // the moving sheet: blank before the nip, printed after
  const sB = blankSheet(), sP = printedSheet();
  g.add(sB, sP);
  // lever with a red knob on the front frame; a pressure gauge; the name plate
  const leverG = new THREE.Group();
  leverG.add(M(cyl(0.03, 1.0, 10), steel(0.25), { at: [0, 0.5, 0] }), M(new THREE.SphereGeometry(0.07, 16, 12), paint('#d9342c', { roughness: 0.15 }), { at: [0, 1.02, 0] }), M(cyl(0.07, 0.08, 16), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  leverG.position.set(-0.86, 0.7, ZF + 0.2);
  leverG.rotation.z = 0.25;
  g.add(leverG);
  const gauge = new THREE.Group();
  gauge.add(M(cyl(0.13, 0.05, 28), brass(0.18), { rot: [Math.PI / 2, 0, 0] }), M(new THREE.CircleGeometry(0.11, 28), mapped(canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2a2430'; c.lineWidth = 5;
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.8 + (1.4 * i) / 10); c.beginPath(); c.moveTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80); c.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104); c.stroke(); }
    c.strokeStyle = '#d9342c'; c.lineWidth = 12; c.beginPath(); c.arc(128, 128, 96, Math.PI * 1.85, Math.PI * 2.2); c.stroke();
  }), 0.4), { at: [0, 0, 0.026], cast: false }));
  const needle = M(rbox(0.012, 0.09, 0.006, 0.003), paint('#d9342c'), { at: [0, 0.04, 0.032], cast: false });
  const needleG = G(needle); needleG.position.z = 0;
  gauge.add(needleG);
  gauge.position.set(0.62, 1.86, ZF + 0.1);
  g.add(gauge);
  g.add(M(pipe([[0.62, 1.74, ZF + 0.08], [0.62, 1.5, ZF + 0.12], [0.35, 1.3, ZF + 0.14]], 0.015, 6, 16), copper(0.3)));
  const plateM = mapped(signTex([label], { w: 1024, h: 128, bg: '#e9c46a', fg: '#2a2430', border: '#7a5a2a', pad: 0.18 }), 0.25, { metalness: 0.5 });
  g.add(M(new THREE.PlaneGeometry(1.6, 0.2), plateM, { at: [0, 0.27, D / 2 + 0.01], cast: false }));
  for (const x of [-0.82, 0.82]) g.add(M(new THREE.SphereGeometry(0.018, 8, 6), brass(0.15), { at: [x, 0.27, D / 2 + 0.015] }));
  // the moving parts, as a pure function of t
  const PERIOD = 1.3; // a sheet every 1.3 s
  const STACK0 = 0.06;
  const stackH = (t, t0) => STACK0 + 0.0035 * Math.max(0, Math.floor((t - t0) / PERIOD));
  function update(t, { run = 1, t0 = 0 } = {}) {
    const ang = run * (t - t0) * 2.4; // radians of the impression cylinder
    for (const [o, k] of spin) o.rotation.z = -ang * k;
    needleG.rotation.z = -0.4 + 0.05 * Math.sin(t * 7) * run;
    leverG.rotation.z = 0.25;
    const h = stackH(t, t0);
    stack.scale.y = h; stack.position.y = 0.02 + h / 2;
    if (!run) { sB.visible = sP.visible = false; return; }
    const u = frac((t - t0) / PERIOD);
    // u 0..0.45 the blank sheet slides up the feed board to the nip; 0.45..1 the printed sheet runs out and drops
    if (u < 0.45) {
      const k = u / 0.45, x = -1.4 + (nipX - 0.31 + 1.4) * k;
      sB.visible = true; sP.visible = false;
      sB.position.set(x, nipY - 0.06 + (x + 1.4) * 0.12 * 0.95 + 0.012, 0);
      sB.rotation.set(-Math.PI / 2, 0, 0.12);
    } else {
      const k = (u - 0.45) / 0.55, x = nipX + 0.31 + (1.22 - nipX - 0.31) * k;
      sB.visible = false; sP.visible = true;
      const yTop = 0.86 + 0.02 + h + 0.004;
      sP.position.set(x, nipY + (yTop - nipY) * k * k, 0);
      sP.rotation.set(-Math.PI / 2, 0, -0.08 * Math.sin(k * Math.PI));
    }
  }
  update(0);
  g.userData = {
    update, plate, plateMat, nip: [nipX, nipY, 0], lever: [-0.86 + Math.sin(-0.25) * 1.02, 0.7 + Math.cos(0.25) * 1.02, ZF + 0.2],
    stackTop: (t, t0 = 0) => [1.22, 0.88 + stackH(t, t0), 0], rollers, size: { L, D, H: 2.15 },
  };
  return g;
}

// ---- Lisbon ---------------------------------------------------------------------------------
// Azulejo tiles: square glazed tiles with a four-petal pattern, in one colour on white (or on a coloured field).
const tileCache = new Map();
export function azulejoTex(color = '#2f63a8', field = '#f3f1ea', seed = 1, repeat = [1, 1]) {
  const k = color + field + seed + repeat;
  if (tileCache.has(k)) return tileCache.get(k);
  const r = rng(seed);
  const t = canvasTex(512, 512, (c, w, h) => {
    const n = 8, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = i * s, y = j * s;
      c.fillStyle = shade(field, (r() - 0.5) * 0.05); c.fillRect(x, y, s, s);
      c.fillStyle = color;
      c.beginPath(); c.arc(x + s / 2, y + s / 2, s * 0.13, 0, TAU); c.fill();
      for (let q = 0; q < 4; q++) { const a = (q * Math.PI) / 2 + Math.PI / 4; c.beginPath(); c.ellipse(x + s / 2 + Math.cos(a) * s * 0.27, y + s / 2 + Math.sin(a) * s * 0.27, s * 0.16, s * 0.07, a, 0, TAU); c.fill(); }
      for (const [cx, cy] of [[x, y], [x + s, y], [x, y + s], [x + s, y + s]]) { c.beginPath(); c.arc(cx, cy, s * 0.12, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(60,60,70,0.25)'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, s - 2, s - 2);
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x + 4, y + 4, s * 0.3, 3);
    }
  }, { repeat });
  tileCache.set(k, t);
  return t;
}
export function stuccoTex(base = '#e2b77a', seed = 1, repeat = [1, 1]) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const v = r() < 0.5 ? '255,248,232' : '90,60,40';
      c.fillStyle = `rgba(${v},${0.025 + r() * 0.05})`;
      c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 40, 4 + r() * 24, r() * 3, 0, TAU); c.fill();
    }
  }, { repeat });
}
const shutterCache = new Map();
function shutterTex(color) {
  if (!shutterCache.has(color)) shutterCache.set(color, canvasTex(128, 384, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    c.fillStyle = shade(color, -0.12);
    for (let y = 22; y < h - 22; y += 13) c.fillRect(12, y, w - 24, 5);
    c.fillStyle = shade(color, 0.07);
    for (let y = 22; y < h - 22; y += 13) c.fillRect(12, y + 5, w - 24, 2);
    c.strokeStyle = shade(color, -0.18); c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12);
  }));
  return shutterCache.get(color);
}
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
      }
    }));
  }
  return roofCache.get(k);
}
// Calçada portuguesa: small white limestone setts with waves of black basalt through them.
export function calcadaTex(seed = 1, repeat = [10, 3]) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#8f8a86'; c.fillRect(0, 0, w, h);
    const s = 14;
    for (let y = 0; y < h; y += s) for (let x = (y / s) % 2 ? s / 2 : 0; x < w; x += s) {
      const wave = Math.sin((x / w) * TAU * 2) * 70 + h / 2;
      const dark = Math.abs(y - wave) < 15 || Math.abs(y - wave + h / 2) < 15 || Math.abs(y - wave - h / 2) < 15;
      const v = dark ? 92 + r() * 20 : 214 + r() * 26;
      c.fillStyle = `rgb(${v},${v - 3},${v - 8})`;
      c.fillRect(x + 1.5, y + 1.5, s - 3 + (r() - 0.5) * 2, s - 3 + (r() - 0.5) * 2);
    }
  }, { repeat });
}
export function cobbleTex(seed = 1, repeat = [40, 6]) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#5e5652'; c.fillRect(0, 0, w, h);
    const s = 32;
    for (let y = 0; y < h + s; y += s * 0.82) for (let x = ((y / (s * 0.82)) % 2) * s * 0.5 - s; x < w + s; x += s) {
      const v = 110 + r() * 50, tint = r() * 14;
      c.fillStyle = `rgb(${v + tint},${v - 4},${v - 12 - tint})`;
      c.beginPath(); c.ellipse(x + (r() - 0.5) * 4, y + (r() - 0.5) * 4, s * 0.44, s * 0.36, r(), 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,250,240,0.16)';
      c.beginPath(); c.ellipse(x - 4, y - 5, s * 0.2, s * 0.13, 0, 0, TAU); c.fill();
    }
  }, { repeat });
}

// A Lisbon townhouse facing +z, its front at z = 0, from y = 0. Plaster or azulejo-tiled walls with stone quoins and
// string courses, tall windows with stone surrounds and shutters, iron balconies, a tiled roof. Options:
//   w, cols, floors, ground, storey, color (plaster), tiles: [colour, field] (azulejo front instead of plaster),
//   shutter, door (column of the door, or -1), doorColor, balconies (true: every upper window gets a small iron
//   balcony), shop: { label, color, lit }, roof, detail, seed, sign: { text, bg, fg } (a sign board over the door)
// userData: { door: [x, y, z], windows, H, w }
export function townhouse(o = {}) {
  const { w = 8, cols = 3, floors = 4, ground = 3.4, storey = 2.9, color = '#e2b77a', tiles = null, shutter = '#3f7a5a', seed = 1, door = 0, balconies = false, shop = null, detail = true, roof = '#b8603c', depth = 7 } = o;
  const r = rng(seed), g = new THREE.Group();
  const H = ground + storey * (floors - 1) + 0.5;
  const stone = matte('#ece2cc', 0.7), stoneD = matte('#cfc2a4', 0.8);
  const side = mapped(stuccoTex(color, seed, [depth / 4, H / 4]), 0.92);
  const front = tiles ? new THREE.MeshPhysicalMaterial({ map: azulejoTex(tiles[0], tiles[1], seed, [w / 1.6, H / 1.6]), roughness: 0.18, clearcoat: 0.8, clearcoatRoughness: 0.15 }) : mapped(stuccoTex(color, seed, [w / 4, H / 4]), 0.92);
  g.add(M(new THREE.BoxGeometry(w, H, depth), [side, side, side, side, front, side], { at: [0, H / 2, -depth / 2] }));
  g.add(M(rbox(w + 0.06, 0.7, 0.12, 0.02), stoneD, { at: [0, 0.35, 0.04] }));
  for (let f = 1; f < floors; f++) g.add(M(rbox(w + 0.04, 0.16, 0.14, 0.03), stone, { at: [0, ground + storey * (f - 1) - 0.02, 0.06] }));
  if (detail) for (const s of [-1, 1]) g.add(M(rbox(0.36, H - 0.6, 0.08, 0.02), stone, { at: [s * (w / 2 - 0.18), (H + 0.6) / 2, 0.03] }));
  g.add(M(rbox(w + 0.4, 0.34, 0.5, 0.05), stone, { at: [0, H + 0.08, 0.15] }));
  const slope = 4.2, rise = 1.6, len = Math.hypot(slope, rise);
  const rt = roofTex(roof, seed).clone(); rt.wrapS = rt.wrapT = THREE.RepeatWrapping; rt.repeat.set((w + 0.6) / 3.2, len / 3.2); rt.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(w + 0.6, len), mapped(rt, 0.7, { side: THREE.DoubleSide }), { at: [0, H + 0.3 + rise / 2, 0.4 - slope / 2], rot: [-Math.PI / 2 + Math.atan2(rise, slope), 0, 0] }));
  const terr = matte(roof, 0.7);
  g.add(M(cyl(0.15, w + 0.6, 10), terr, { at: [0, H + 0.32 + rise, 0.4 - slope], rot: [0, 0, Math.PI / 2] }));
  if (detail) {
    const chx = (r() - 0.5) * w * 0.6;
    g.add(M(rbox(0.7, 1.4, 0.6, 0.03), side, { at: [chx, H + rise + 0.5, 0.4 - slope * 0.8] }), M(rbox(0.85, 0.12, 0.75, 0.02), stone, { at: [chx, H + rise + 1.22, 0.4 - slope * 0.8] }));
  }
  const winW = 1.0, winH = 1.75, colX = (i) => -w / 2 + ((i + 0.5) * w) / cols;
  const sh = shutterTex(shutter), glassM = paint('#2c3a4c', { roughness: 0.08, clearcoat: 1 }), frameM = paint('#f1ece0', { roughness: 0.4 });
  const curtain = matte('#efe4cf', 0.95), im = iron(0.45);
  const windows = [];
  function windowAt(x, y0, hgt = winH, balcony = false) {
    const cy = y0 + hgt / 2;
    windows.push([x, cy, 0]);
    g.add(M(rbox(winW + 0.32, 0.18, 0.12, 0.02), stone, { at: [x, y0 + hgt + 0.09, 0.06] }));
    for (const s of [-1, 1]) g.add(M(rbox(0.14, hgt, 0.09, 0.02), stone, { at: [x + s * (winW / 2 + 0.07), cy, 0.045] }));
    g.add(M(new THREE.PlaneGeometry(winW, hgt), glassM, { at: [x, cy, 0.012], cast: false }));
    g.add(M(new THREE.PlaneGeometry(winW * 0.42, hgt * 0.86), curtain, { at: [x + (r() < 0.5 ? -1 : 1) * winW * 0.25, cy, 0.018], cast: false }));
    if (detail) {
      g.add(M(rbox(0.05, hgt, 0.03, 0.01, 1), frameM, { at: [x, cy, 0.03] }));
      for (let k = 1; k < 3; k++) g.add(M(rbox(winW, 0.035, 0.025, 0.01, 1), frameM, { at: [x, y0 + (hgt * k) / 3, 0.03] }));
      for (const s of [-1, 1]) g.add(M(rbox(winW / 2, hgt, 0.04, 0.01, 1), mapped(sh, 0.5), { at: [x + s * (winW * 0.75 + 0.16), cy, 0.04] }));
    }
    if (balcony) {
      const bw = winW + 0.5, by = y0;
      g.add(M(rbox(bw, 0.12, 0.6, 0.03), stone, { at: [x, by - 0.06, 0.3] }));
      g.add(M(cyl(0.022, bw, 8), im, { at: [x, by + 0.95, 0.58], rot: [0, 0, Math.PI / 2] }));
      for (const s of [-1, 1]) g.add(M(cyl(0.022, 0.6, 8), im, { at: [x + s * bw / 2, by + 0.95, 0.29], rot: [Math.PI / 2, 0, 0] }));
      const nb = Math.round(bw / 0.11);
      g.add(scatter(cyl(0.011, 0.95, 5), im, nb, (i, d) => { d.position.set(x - bw / 2 + (i + 0.5) * (bw / nb), by + 0.48, 0.58); }, { cast: true }));
    } else g.add(M(rbox(winW + 0.36, 0.1, 0.22, 0.02), stone, { at: [x, y0 - 0.05, 0.1] }));
  }
  for (let f = 1; f < floors; f++) {
    const y0 = ground + storey * (f - 1) + 0.45;
    for (let i = 0; i < cols; i++) windowAt(colX(i), balconies ? y0 - 0.3 : y0, winH * (f === floors - 1 ? 0.85 : 1) + (balconies ? 0.3 : 0), balconies);
  }
  let doorAt = null;
  for (let i = 0; i < cols; i++) {
    const x = colX(i);
    if (i === door) {
      const dw = 1.3, dh = 2.5;
      for (const s of [-1, 1]) g.add(M(rbox(0.26, dh + 0.3, 0.16, 0.03), stone, { at: [x + s * (dw / 2 + 0.13), (dh + 0.3) / 2, 0.08] }));
      g.add(M(rbox(dw + 0.62, 0.3, 0.18, 0.03), stone, { at: [x, dh + 0.3, 0.09] }));
      const leafM = paint(o.doorColor || '#2f5a4a', { roughness: 0.35 });
      for (const s of [-1, 1]) {
        g.add(M(rbox(dw / 2 - 0.02, dh, 0.05, 0.01), leafM, { at: [x + s * dw / 4, dh / 2, 0.035] }));
        for (const yy of [0.75, 1.8]) g.add(M(rbox(dw / 2 - 0.2, 0.75, 0.03, 0.01), paint(shade(o.doorColor || '#2f5a4a', -0.05), { roughness: 0.35 }), { at: [x + s * dw / 4, yy, 0.07] }));
        g.add(M(new THREE.SphereGeometry(0.045, 12, 8), brass(0.18), { at: [x + s * 0.09, 1.2, 0.1] }));
      }
      g.add(M(rbox(dw + 0.6, 0.16, 0.5, 0.02), stoneD, { at: [x, 0.08, 0.25] }));
      if (o.sign) g.add(M(new THREE.PlaneGeometry(Math.min(w - 0.6, 4.4), 0.5), mapped(signTex([o.sign.text], { w: 1024, h: 116, bg: o.sign.bg || '#1d3f6a', fg: o.sign.fg || '#f4e6c0', border: o.sign.fg || '#f4e6c0', pad: 0.16 }), 0.35), { at: [x, dh + 0.78, 0.06], cast: false }));
      doorAt = [x, 0.16, 0.5];
    } else if (shop) {
      const sw = w / cols - 0.5;
      g.add(M(rbox(sw + 0.2, 2.9, 0.06, 0.02), paint(shop.color || '#7a2f2b', { roughness: 0.4 }), { at: [x, 1.6, 0.0] }));
      g.add(M(new THREE.PlaneGeometry(sw - 0.3, 1.9), new THREE.MeshPhysicalMaterial({ color: '#f4d79a', emissive: new THREE.Color('#e8b06a'), emissiveIntensity: shop.lit ?? 0.35, roughness: 0.1, clearcoat: 1 }), { at: [x, 1.45, 0.04], cast: false }));
      for (let k = 1; k < 3; k++) g.add(M(rbox(0.05, 1.9, 0.04, 0.01, 1), paint(shop.color || '#7a2f2b'), { at: [x - (sw - 0.3) / 2 + ((sw - 0.3) * k) / 3, 1.45, 0.06] }));
      if (shop.label) g.add(M(new THREE.PlaneGeometry(sw, 0.42), mapped(signTex([shop.label], { w: 512, h: 96, bg: shop.color || '#7a2f2b', fg: '#f6e7c0', border: null, pad: 0.16 }), 0.4), { at: [x, 2.82, 0.04], cast: false }));
    } else {
      windowAt(x, 1.1, 1.4);
      if (detail) for (let k = 0; k < 5; k++) g.add(M(cyl(0.014, 1.4, 6), im, { at: [x - 0.4 + k * 0.2, 1.8, 0.1] }));
    }
  }
  g.userData = { door: doorAt, windows, H, w };
  return g;
}
// A Lisbon tram: a short yellow car with a white roof, open ends, two bogies, a trolley pole and a route number.
// Nose along +x, wheels on y = 0 (the rails' top). userData.roll(metres) turns the wheels.
export function tram({ number = '28' } = {}) {
  const g = new THREE.Group();
  const yel = paint('#f2b52e', { roughness: 0.2 }), white = paint('#f3eee2', { roughness: 0.3 }), red = paint('#b8322c', { roughness: 0.3 });
  const L = 6.4, Wd = 2.0;
  g.add(M(rbox(L, 1.0, Wd, 0.08), yel, { at: [0, 1.0, 0] }));
  g.add(M(rbox(L - 0.2, 0.14, Wd + 0.04, 0.04), red, { at: [0, 0.52, 0] }));
  g.add(M(rbox(L + 0.1, 0.16, Wd + 0.1, 0.06), white, { at: [0, 2.72, 0] }), M(rbox(L - 1.4, 0.24, Wd - 0.4, 0.08), white, { at: [0, 2.9, 0] }));
  const glassM = glass('#bfd8e6', 0.35);
  g.add(M(new THREE.BoxGeometry(L - 0.4, 1.05, Wd - 0.1), glassM, { at: [0, 2.05, 0], cast: false }));
  for (let i = 0; i <= 6; i++) g.add(M(rbox(0.08, 1.1, Wd + 0.02, 0.02), yel, { at: [-L / 2 + 0.25 + (i * (L - 0.5)) / 6, 2.05, 0] }));
  g.add(M(rbox(L, 0.08, Wd + 0.02, 0.02), yel, { at: [0, 1.52, 0] }));
  const plate = mapped(signTex([number], { w: 128, h: 96, bg: '#1d2a3a', fg: '#f4e6c0', border: null }), 0.4);
  for (const s of [-1, 1]) {
    g.add(M(new THREE.PlaneGeometry(0.5, 0.32), plate, { at: [s * (L / 2 + 0.06), 2.5, 0], rot: [0, s * Math.PI / 2, 0], cast: false }));
    g.add(M(new THREE.SphereGeometry(0.1, 12, 8), glow('#fff0c0', 1.6), { at: [s * (L / 2 + 0.03), 1.15, 0], cast: false }));
    g.add(M(rbox(0.3, 0.2, Wd - 0.2, 0.04), iron(0.4), { at: [s * (L / 2 + 0.1), 0.55, 0] }));
  }
  const wheels = [];
  for (const x of [-1.6, 1.6]) {
    g.add(M(rbox(1.5, 0.3, Wd - 0.5, 0.04), iron(0.4), { at: [x, 0.42, 0] }));
    for (const dx of [-0.5, 0.5]) for (const s of [-1, 1]) {
      const wh = G(M(cyl(0.3, 0.1, 18), iron(0.35), { rot: [Math.PI / 2, 0, 0] }), M(cyl(0.12, 0.12, 12), steel(0.3), { rot: [Math.PI / 2, 0, 0] }), M(rbox(0.04, 0.5, 0.11, 0.01), steel(0.3)));
      wh.position.set(x + dx, 0.3, s * 0.72);
      g.add(wh);
      wheels.push(wh);
    }
  }
  g.add(M(pipe([[0.6, 3.0, 0], [-0.8, 3.9, 0], [-2.2, 4.75, 0]], 0.03, 6, 20), iron(0.4)), M(new THREE.SphereGeometry(0.06, 8, 6), brass(0.2), { at: [-2.2, 4.75, 0] }));
  g.userData.roll = (m) => { for (const wh of wheels) wh.rotation.z = -m / 0.3; };
  g.userData.L = L;
  return g;
}
// A Portuguese red pillar post box: rounded cap, a slot, CORREIO on a plate. userData.slot = [x, y, z].
export function postBox() {
  const g = new THREE.Group(), red = paint('#c8242a', { roughness: 0.2 });
  g.add(M(cyl(0.3, 1.25, 28), red, { at: [0, 0.65, 0] }), M(cyl(0.33, 0.08, 28), red, { at: [0, 0.04, 0] }));
  g.add(M(new THREE.SphereGeometry(0.33, 28, 14, 0, TAU, 0, Math.PI / 2), red, { at: [0, 1.28, 0], scale: [1, 0.55, 1] }), M(cyl(0.34, 0.05, 28), red, { at: [0, 1.28, 0] }));
  g.add(M(rbox(0.3, 0.05, 0.06, 0.012), matte('#1c1a20', 0.6), { at: [0, 1.12, 0.29] }), M(rbox(0.36, 0.035, 0.1, 0.012), red, { at: [0, 1.16, 0.31] }));
  g.add(M(new THREE.PlaneGeometry(0.34, 0.15), mapped(signTex(['CORREIO'], { w: 256, h: 96, bg: '#f2c230', fg: '#2a2430', border: null }), 0.4), { at: [0, 0.86, 0.302], cast: false }));
  g.add(M(new THREE.SphereGeometry(0.035, 10, 8), brass(0.2), { at: [0, 1.5, 0] }));
  g.userData.slot = [0, 1.13, 0.33];
  return g;
}
export function lampPost(h = 4, lit = false) {
  const g = new THREE.Group(), im = iron(0.4);
  g.add(M(lathe([[0, 0], [0.2, 0], [0.2, 0.12], [0.12, 0.3], [0.08, 0.6], [0.06, h - 0.4], [0.09, h - 0.3], [0, h - 0.3]], 14), im));
  g.add(M(rbox(0.36, 0.05, 0.36, 0.01), im, { at: [0, h - 0.28, 0] }), M(rbox(0.3, 0.42, 0.3, 0.01), glass('#ffe9b8', 0.5), { at: [0, h - 0.04, 0] }), M(new THREE.ConeGeometry(0.28, 0.24, 4), im, { at: [0, h + 0.3, 0], rot: [0, Math.PI / 4, 0] }), M(new THREE.SphereGeometry(0.05, 8, 6), brass(0.2), { at: [0, h + 0.45, 0] }));
  g.add(M(new THREE.SphereGeometry(0.09, 10, 8), lit ? glow('#ffd690', 2.6) : matte('#f3e7c6', 0.4), { at: [0, h - 0.04, 0], cast: false }));
  return g;
}
// The hillside beyond the street: houses stacked up a slope with terracotta roofs, and a castle wall on top.
export function lisbonHill({ seed = 3, span = 90, z = -34 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(new THREE.SphereGeometry(1, 40, 16, 0, TAU, 0, Math.PI / 2), matte('#7c8a5c', 1), { at: [0, -2, z - 16], scale: [span * 0.65, 26, 22], cast: false }));
  const cols = ['#f1e4c8', '#e9c9a0', '#f4efe2', '#e7b9a4', '#d9d2bf', '#f2d692', '#c9d6dc'];
  const box = new THREE.BoxGeometry(1, 1, 1), roofG = new THREE.CylinderGeometry(0.01, 0.75, 0.5, 4, 1);
  const N = 170, walls = [], roofs = [];
  for (let i = 0; i < N; i++) {
    const x = (r() - 0.5) * span * 1.1, dz = r();
    const yb = Math.max(0, 24 * (1 - (x / (span * 0.65)) ** 2) * (0.25 + dz * 0.7)) - 2;
    walls.push({ x, y: yb, z: z - 4 - dz * 18, w: 2.5 + r() * 3, h: 2.5 + r() * 3.5, c: cols[i % cols.length] });
  }
  g.add(scatter(box, new THREE.MeshStandardMaterial({ roughness: 0.95 }), N, (i, d) => { const b = walls[i]; d.position.set(b.x, b.y + b.h / 2, b.z); d.scale.set(b.w, b.h, 3); return b.c; }, { colors: cols }));
  g.add(scatter(roofG, new THREE.MeshStandardMaterial({ roughness: 0.85 }), N, (i, d) => { const b = walls[i]; d.position.set(b.x, b.y + b.h + 0.25, b.z); d.rotation.y = Math.PI / 4; d.scale.set(b.w * 0.95, 1.6, 3 * 0.95); return ['#b8603c', '#a9553a', '#c46a40'][i % 3]; }, { colors: ['#b8603c'] }));
  // the castle on the crest
  const cast0 = matte('#cbbd9e', 0.95);
  const ct = new THREE.Group();
  ct.add(M(new THREE.BoxGeometry(18, 4, 4), cast0, { at: [0, 2, 0], cast: false }));
  for (let i = -2; i <= 2; i++) ct.add(M(new THREE.BoxGeometry(2.6, 7, 2.6), cast0, { at: [i * 4.2, 3.5, 0.4], cast: false }));
  ct.add(scatter(new THREE.BoxGeometry(0.6, 0.7, 0.5), cast0, 26, (i, d) => { d.position.set(-9 + i * 0.7, 4.35, 2); }));
  ct.position.set(-8, 19, z - 22);
  g.add(ct);
  return g;
}
// A café table with a marble top and two iron chairs (for the pavement).
export function cafeTable() {
  const g = G(M(cyl(0.34, 0.03, 24), paint('#eae4d8', { roughness: 0.2 }), { at: [0, 0.74, 0] }), M(cyl(0.025, 0.72, 8), iron(0.4), { at: [0, 0.37, 0] }), M(cyl(0.2, 0.03, 16), iron(0.4), { at: [0, 0.015, 0] }));
  g.add(M(lathe([[0, 0], [0.035, 0], [0.04, 0.05], [0.03, 0.07], [0, 0.07]], 12), matte('#f4efe2', 0.3), { at: [0.1, 0.755, 0.05] }));
  return g;
}
export function ironChair(color = '#2f5a4a') {
  const g = new THREE.Group(), fr = iron(0.4), seat = paint(color, { roughness: 0.35 });
  g.add(M(rbox(0.42, 0.04, 0.4, 0.02), seat, { at: [0, 0.46, 0] }));
  for (const [x, z] of [[-0.18, 0.17], [0.18, 0.17], [-0.18, -0.17], [0.18, -0.17]]) g.add(M(cyl(0.015, 0.46, 6), fr, { at: [x, 0.23, z] }));
  g.add(M(pipe([[-0.19, 0.46, -0.18], [-0.2, 0.78, -0.22], [0, 0.86, -0.24], [0.2, 0.78, -0.22], [0.19, 0.46, -0.18]], 0.016, 6, 20), fr));
  return g;
}
// A small palm in a glazed pot (for the palace and the Ritz).
export function palm(h = 2.2, seed = 1, pot = '#2f63a8') {
  const r = rng(seed), g = new THREE.Group();
  g.add(M(lathe([[0, 0], [0.22, 0], [0.3, 0.42], [0.33, 0.46], [0.28, 0.48], [0, 0.46]], 20), paint(pot, { roughness: 0.2 })));
  g.add(M(band(0.31, 0.05, 0.012, 20), brass(0.25), { at: [0, 0.4, 0] }));
  g.add(M(cyl(0.05, h * 0.6, 8, 0.07), matte('#7a5a3a', 0.9), { at: [0, 0.46 + h * 0.3, 0] }));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + r() * 0.3, l = h * (0.38 + r() * 0.14), y0 = 0.46 + h * 0.6;
    g.add(M(pipe([[0, y0, 0], [Math.cos(a) * l * 0.5, y0 + l * 0.32, Math.sin(a) * l * 0.5], [Math.cos(a) * l, y0 - l * 0.1, Math.sin(a) * l]], 0.04, 5, 10), matte(['#4f8a3c', '#3f7a34', '#6a9a45'][i % 3], 0.8), { scale: [1, 1, 1] }));
  }
  return g;
}
// A crate stencilled for the Bank of Portugal.
export function bankCrate(s = 0.6, seed = 1) {
  const g = new THREE.Group();
  const t = canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#b08a5a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(80,50,30,${0.15 + r() * 0.1})`; c.fillRect(0, i * 43, w, 3); }
    c.fillStyle = '#2a2430'; c.font = `30px ${HEAVY}`; c.textAlign = 'center'; c.fillText('BANCO DE', w / 2, 108); c.fillText('PORTUGAL', w / 2, 146);
    c.font = `22px ${HEAVY}`; c.fillText('LISBOA', w / 2, 186);
  });
  g.add(M(rbox(s, s * 0.8, s, 0.012), mapped(t, 0.85), { at: [0, s * 0.4, 0] }));
  const f = matte('#8a6842', 0.85);
  for (const y of [0.04, s * 0.76]) g.add(M(rbox(s * 1.02, 0.05, s * 1.02, 0.01), f, { at: [0, y, 0] }));
  return g;
}
// A paper roll (newsprint reel) lying on its side, axis along z.
export function paperRoll(r0 = 0.32, len = 0.9) {
  return G(M(cyl(r0, len, 32), matte('#f1ece0', 0.7), { rot: [Math.PI / 2, 0, 0] }), M(cyl(0.07, len + 0.04, 16), matte('#8a6a4a', 0.8), { rot: [Math.PI / 2, 0, 0] }), M(band(r0, 0.04, 0.006, 32), matte('#c8b48a', 0.7), { rot: [Math.PI / 2, 0, 0] }));
}
