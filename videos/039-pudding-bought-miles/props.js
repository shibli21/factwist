// 039 props: the objects, textures and people the places share. All generic: no brand, logo or airline livery;
// every word printed on a prop is in our own font (Poppins).
//   people looks     DAVID, CINDY, CLERK, VOL1..VOL3, POSTIE, TAKER1, TAKER2
//   puddingCup()     a glossy chocolate pudding cup with a foil lid and a printed label with a barcode; userData.label
//   cupField()       many cups in three instanced meshes (body, label, lid), for trays, shelves and tables
//   caseStack()      closed cardboard cases of pudding, instanced, for the van, the garage and the hall
//   mealBox()        a generic frozen-meal carton with a barcode
//   minivan()        the hero of the home: a toy minivan, rear hatch up (userData.hatch), cargo of cases
//   airliner()       a plain white jet with a blue cheat line, no livery
//   cart()           a wire shopping cart; shelfRun() a gondola of shelves with goods
//   mailbox()        a curbside mailbox with a red flag; envelope(), mailSack()
//   balance()        a brass balance scale; userData.set(tilt)
//   token()          a gold miles token
//   roomShell()      floor, back wall with windows, side walls, ceiling with light panels; wall() hangs a thing
//   textures: barcode, cup label, flyer, calendar, statement
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, signTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const sm = (x) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const FONT = 'Poppins, "Arial Black", sans-serif';
export const sign = (lines, o = {}) => signTex(lines, { font: FONT, ...o });

// ---- the people (stick figures, not likenesses) ----
export const DAVID = { costume: { kind: 'plain', color: '#3f7fbf', button: '#f4efe2' }, hair: 'short', hairColor: '#4a3020', glasses: true, moustache: true };
export const CINDY = { costume: { kind: 'dress', color: '#c4566a', print: '#f6e0c8', cardigan: '#f0b83a' }, hair: 'bun', hairColor: '#7a4a2a' };
export const CLERK = { costume: { kind: 'overalls', denim: '#2e7d4f', shirt: '#f4efe2' }, hat: 'cap', hatOpt: { color: '#2e7d4f', band: '#f0b83a' }, hairColor: '#2b2420' };
export const VOL1 = { costume: { kind: 'plain', color: '#c44140', button: '#fbf7ee' }, hair: 'side', hairColor: '#d9b46a' };
export const VOL2 = { costume: { kind: 'dress', color: '#3f6fb0', print: '#e9f0f8', cardigan: false }, hair: 'bun', hairColor: '#cfcac2', glasses: true, wrinkles: true };
export const VOL3 = { costume: { kind: 'plain', color: '#f0b83a', button: '#3a2a22' }, hair: 'tuft', hairColor: '#2b2420' };
export const POSTIE = { costume: { kind: 'uniform', cloth: '#3f5488' }, hat: 'cap', hatOpt: { color: '#3f5488', band: '#c44140' }, hairColor: '#5b3a26', moustache: true };
export const TAKER1 = { costume: { kind: 'suit', jacket: '#7a5a3c', tie: '#2e7d4f' }, hair: 'short', hairColor: '#2b2420' };
export const TAKER2 = { costume: { kind: 'dress', color: '#5f9e6a', print: '#f3e6c8', cardigan: '#7a3b34' }, hair: 'bun', hairColor: '#3a2a20' };

// A grip `spin` that keeps a held prop upright in its holder's own frame (tilted by rx about the holder's x),
// whatever the hand socket's own orientation: cast.attach(prop, t, hand, { spin: upright(actor, [x, y, z], rx) })
const _uq = new THREE.Quaternion(), _uq2 = new THREE.Quaternion(), _uq3 = new THREE.Quaternion(), _ue = new THREE.Euler();
export const upright = (actor, pos, rx = 0, ry = 0) => (p) => {
  p.parent.updateWorldMatrix(true, false);
  const inv = p.parent.getWorldQuaternion(_uq2).invert();
  actor.g.getWorldQuaternion(_uq);
  p.position.set(...pos).applyQuaternion(_uq).applyQuaternion(inv);
  p.quaternion.copy(inv.multiply(_uq.multiply(_uq3.setFromEuler(_ue.set(rx, ry, 0)))));
};

// ---- textures ----------------------------------------------------------------------------------------
const texMemo = new Map();
const memo = (k, f) => { if (!texMemo.has(k)) texMemo.set(k, f()); return texMemo.get(k); };
export function drawBarcode(c, x, y, w, h, seed = 1, { digits = true } = {}) {
  const r = rng(seed);
  c.fillStyle = '#fbfaf4'; c.fillRect(x, y, w, h);
  const bx = x + w * 0.08, bw = w * 0.84, bh = h * (digits ? 0.72 : 0.84);
  let px = bx;
  c.fillStyle = '#16141a';
  while (px < bx + bw) {
    const k = 1 + Math.floor(r() * 3);
    const u = (bw / 95) * k;
    if (r() < 0.55) c.fillRect(px, y + h * 0.08, u, bh);
    px += u + (bw / 95) * (1 + Math.floor(r() * 2));
  }
  if (digits) { c.font = `800 ${h * 0.16}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('0 41000 2' + (10 + (seed % 89)) + '5 7', x + w / 2, y + h * 0.9); }
}
// the wrap-round label of a pudding cup: chocolate brown with a cream swoosh, the word PUDDING and a barcode panel.
// The barcode sits at u = 0.5 of the canvas; the cup turns it to face +z.
export const cupLabelTex = () => memo('cupLabel', () => canvasTex(1024, 192, (c, w, h) => {
  c.fillStyle = '#5a2f1c'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#f2dfc0';
  c.beginPath(); c.moveTo(0, h * 0.72); for (let x = 0; x <= w; x += 16) c.lineTo(x, h * 0.72 + Math.sin(x * 0.012) * h * 0.08); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  c.fillStyle = '#f6ead2'; c.font = `800 ${h * 0.34}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('PUDDING', w * 0.16, h * 0.4); c.fillText('PUDDING', w * 0.84, h * 0.4);
  c.fillStyle = '#c9733a'; c.font = `800 ${h * 0.16}px ${FONT}`; c.fillText('CHOCOLATE', w * 0.16, h * 0.84); c.fillText('CHOCOLATE', w * 0.84, h * 0.84);
  drawBarcode(c, w * 0.39, h * 0.1, w * 0.22, h * 0.8, 7);
}));
// the foil lid print: a round brown medallion
const lidTex = () => memo('lid', () => canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#d9dadd'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#5a2f1c'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.36, 0, TAU); c.fill();
  c.fillStyle = '#f6ead2'; c.font = `800 ${w * 0.11}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PUDDING', w / 2, h / 2);
}, { srgb: true }));
// cardboard of a pudding case: kraft brown, a printed cup and the words CHOCOLATE PUDDING
export const caseTex = () => memo('case', () => canvasTex(512, 320, (c, w, h) => {
  c.fillStyle = '#b98a55'; c.fillRect(0, 0, w, h);
  const r = rng(5); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(90,60,30,${0.05 + r() * 0.08})`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 1 + r() * 2); }
  c.fillStyle = 'rgba(120,84,46,0.6)'; c.fillRect(0, h * 0.05, w, h * 0.06);
  c.fillStyle = '#5a2f1c';
  c.beginPath(); c.moveTo(w * 0.1, h * 0.35); c.lineTo(w * 0.3, h * 0.35); c.lineTo(w * 0.27, h * 0.8); c.lineTo(w * 0.13, h * 0.8); c.fill();
  c.fillStyle = '#d9dadd'; c.fillRect(w * 0.09, h * 0.31, w * 0.22, h * 0.05);
  c.fillStyle = '#4a2a18'; c.font = `800 ${h * 0.15}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText('CHOCOLATE', w * 0.36, h * 0.44); c.fillText('PUDDING', w * 0.36, h * 0.64);
  c.font = `800 ${h * 0.08}px ${FONT}`; c.fillText('THIS SIDE UP', w * 0.36, h * 0.82);
}));
// a generic frozen meal carton: front with a plate of food, sides plain with a barcode
const mealFrontTex = () => memo('mealFront', () => canvasTex(512, 384, (c, w, h) => {
  const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2e8a6a'); gr.addColorStop(1, '#1f6650'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  c.fillStyle = '#fbf7ee'; c.beginPath(); c.ellipse(w * 0.5, h * 0.62, w * 0.36, h * 0.25, 0, 0, TAU); c.fill();
  c.fillStyle = '#e2b64a'; c.beginPath(); c.ellipse(w * 0.4, h * 0.6, w * 0.13, h * 0.1, 0.2, 0, TAU); c.fill();
  c.fillStyle = '#c44140'; c.beginPath(); c.ellipse(w * 0.6, h * 0.58, w * 0.1, h * 0.08, -0.3, 0, TAU); c.fill();
  c.fillStyle = '#5f9e3a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(w * (0.47 + 0.04 * i), h * 0.72, w * 0.025, 0, TAU); c.fill(); }
  c.fillStyle = '#ffffff'; c.font = `800 ${h * 0.13}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FROZEN MEAL', w / 2, h * 0.16);
  c.fillStyle = '#f6d36a'; c.font = `800 ${h * 0.07}px ${FONT}`; c.fillText('ROAST CHICKEN DINNER', w / 2, h * 0.29);
  drawBarcode(c, w * 0.72, h * 0.8, w * 0.22, h * 0.15, 3, { digits: false });
}));
const mealSideTex = () => memo('mealSide', () => canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#24735a'; c.fillRect(0, 0, w, h);
  drawBarcode(c, w * 0.2, h * 0.3, w * 0.6, h * 0.4, 11);
}));
// the promotion flyer (our own design): a plane, FREQUENT FLYER MILES, send in barcodes, double in May
export const flyerTex = () => memo('flyer', () => canvasTex(384, 512, (c, w, h) => {
  c.fillStyle = '#f7f1df'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#2f5d8a'; c.fillRect(0, 0, w, h * 0.3);
  c.fillStyle = '#ffffff'; c.font = `800 ${h * 0.075}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('FREQUENT', w / 2, h * 0.09); c.fillText('FLYER MILES', w / 2, h * 0.19);
  // a little plane
  c.save(); c.translate(w / 2, h * 0.42); c.fillStyle = '#2f5d8a';
  c.beginPath(); c.ellipse(0, 0, w * 0.26, h * 0.022, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-w * 0.03, 0); c.lineTo(w * 0.06, -h * 0.07); c.lineTo(w * 0.1, -h * 0.07); c.lineTo(w * 0.06, 0); c.lineTo(w * 0.1, h * 0.07); c.lineTo(w * 0.06, h * 0.07); c.fill();
  c.beginPath(); c.moveTo(-w * 0.2, 0); c.lineTo(-w * 0.25, -h * 0.05); c.lineTo(-w * 0.22, -h * 0.05); c.lineTo(-w * 0.15, 0); c.fill();
  c.restore();
  c.fillStyle = '#2a2430'; c.font = `800 ${h * 0.055}px ${FONT}`; c.fillText('SEND IN', w / 2, h * 0.56); c.fillText('BARCODES', w / 2, h * 0.63);
  drawBarcode(c, w * 0.3, h * 0.68, w * 0.4, h * 0.11, 21, { digits: false });
  c.fillStyle = '#c44140'; c.fillRect(w * 0.12, h * 0.84, w * 0.76, h * 0.11);
  c.fillStyle = '#ffffff'; c.font = `800 ${h * 0.05}px ${FONT}`; c.fillText('DOUBLE IN MAY!', w / 2, h * 0.895);
}));
// a wall calendar for MAY 1999 (the 1st is a Saturday): circle = ring day 31; crossed = red crosses through day n
export function calendarTex({ circle = true, crossed = 0, year = '1999', month = 'MAY', hi = '#c44140' } = {}) {
  return memo(`cal|${circle}|${crossed}|${year}|${month}`, () => canvasTex(384, 480, (c, w, h) => {
    c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h);
    c.fillStyle = hi; c.fillRect(0, 0, w, h * 0.22);
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `800 ${h * 0.1}px ${FONT}`; c.fillText(month, w / 2, h * 0.08); c.font = `800 ${h * 0.06}px ${FONT}`; c.fillText(year, w / 2, h * 0.17);
    const cw = w / 7, ch = (h * 0.72) / 6, y0 = h * 0.26;
    c.font = `800 ${ch * 0.42}px ${FONT}`;
    for (let d = 1; d <= 31; d++) {
      const k = d + 5, col = k % 7, row = Math.floor(k / 7), x = col * cw + cw / 2, y = y0 + row * ch + ch / 2;
      c.fillStyle = col === 0 ? '#c44140' : '#2a2430'; c.fillText(String(d), x, y);
      if (d <= crossed) { c.strokeStyle = 'rgba(196,65,64,0.85)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - cw * 0.3, y - ch * 0.3); c.lineTo(x + cw * 0.3, y + ch * 0.3); c.moveTo(x + cw * 0.3, y - ch * 0.3); c.lineTo(x - cw * 0.3, y + ch * 0.3); c.stroke(); }
      if (circle && d === 31) { c.strokeStyle = '#d9342c'; c.lineWidth = 8; c.beginPath(); c.ellipse(x, y, cw * 0.48, ch * 0.46, 0, 0, TAU); c.stroke(); }
    }
  }));
}
export function calendar(o = {}) { return F.card(calendarTex(o), 0.42, 0.52, { rough: 0.8 }); }
// the miles statement
export const statementTex = () => memo('statement', () => canvasTex(384, 512, (c, w, h) => {
  c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#2f5d8a'; c.fillRect(0, 0, w, h * 0.16);
  c.fillStyle = '#ffffff'; c.font = `800 ${h * 0.045}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('FREQUENT FLYER', w / 2, h * 0.055); c.fillText('STATEMENT', w / 2, h * 0.11);
  c.fillStyle = 'rgba(42,36,48,0.4)'; for (let i = 0; i < 5; i++) c.fillRect(w * 0.1, h * (0.22 + i * 0.045), w * (0.5 + ((i * 37) % 30) / 100), h * 0.016);
  c.fillStyle = '#2a2430'; c.font = `800 ${h * 0.05}px ${FONT}`; c.fillText('MILES', w / 2, h * 0.5);
  c.fillStyle = '#2e7d4f'; c.font = `800 ${h * 0.1}px ${FONT}`; c.fillText('1.25', w / 2, h * 0.62); c.font = `800 ${h * 0.07}px ${FONT}`; c.fillText('MILLION', w / 2, h * 0.72);
  c.strokeStyle = '#2e7d4f'; c.lineWidth = 6; c.strokeRect(w * 0.12, h * 0.44, w * 0.76, h * 0.34);
  c.fillStyle = 'rgba(42,36,48,0.35)'; for (let i = 0; i < 3; i++) c.fillRect(w * 0.1, h * (0.84 + i * 0.04), w * 0.7, h * 0.014);
}));

// ---- the pudding cup ------------------------------------------------------------------------------------------
// About 0.12 tall and 0.12 across (toy size beside a stickman). Its own space: base at y = 0, the barcode faces +z.
const CUP_H = 0.118, CUP_R0 = 0.046, CUP_R1 = 0.06;
const cupGeo = memo('cupGeo', () => ({
  body: lathe([[0, 0], [CUP_R0 - 0.004, 0], [CUP_R0, 0.005], [CUP_R1, CUP_H - 0.006], [CUP_R1 + 0.004, CUP_H - 0.004], [CUP_R1 + 0.004, CUP_H], [0, CUP_H]], 28),
  label: new THREE.CylinderGeometry(CUP_R0 + (CUP_R1 - CUP_R0) * 0.88 + 0.0015, CUP_R0 + (CUP_R1 - CUP_R0) * 0.14 + 0.0015, CUP_H * 0.74, 32, 1, true, Math.PI),
  lid: cyl(CUP_R1 + 0.006, 0.004, 28),
  top: new THREE.CircleGeometry(CUP_R1 + 0.005, 28),
}));
const CUP_LABEL_Y = 0.005 + CUP_H * 0.14 + CUP_H * 0.37;
const cupMats = () => memo('cupMats', () => ({
  body: paint('#f4ecd8', { roughness: 0.22 }),
  label: new THREE.MeshPhysicalMaterial({ map: cupLabelTex(), roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.12, side: THREE.DoubleSide }),
  lid: metal('#d6d8de', 0.24),
  top: new THREE.MeshStandardMaterial({ map: lidTex(), roughness: 0.3, metalness: 0.55 }),
}));
export function puddingCup({ label = true, scale = 1 } = {}) {
  const g = new THREE.Group(), ge = cupGeo, mt = cupMats();
  g.add(M(ge.body, mt.body));
  const lab = M(ge.label, mt.label, { at: [0, CUP_LABEL_Y, 0] });
  lab.visible = label;
  g.add(lab);
  g.add(M(ge.lid, mt.lid, { at: [0, CUP_H + 0.002, 0] }), M(ge.top, mt.top, { at: [0, CUP_H + 0.0045, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(rbox(0.03, 0.003, 0.022, 0.001), mt.lid, { at: [CUP_R1 + 0.014, CUP_H + 0.002, 0.0], cast: false })); // the pull tab
  g.scale.setScalar(scale);
  g.userData.label = lab;
  return g;
}
// The label alone (as a flat peeled strip, or curled): a strip carrying the barcode panel, faces +z
export function peeledLabel(w = 0.09, h = 0.06) {
  const t = memo('peeled', () => canvasTex(256, 170, (c, W, H) => { c.drawImage(cupLabelTex().image, 1024 * 0.36, 0, 1024 * 0.28, 192, 0, 0, W, H); }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 6, 1), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.3, clearcoat: 0.8, side: THREE.DoubleSide }));
  // a slight curl
  const p = m.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (w / 2); p.setZ(i, -0.012 * x * x); }
  m.geometry.computeVertexNormals();
  m.castShadow = true;
  return m;
}
// Many cups at once: spots = [[x, y, z, yaw?], ...]. Three instanced meshes; labels can be left off (peeled cups).
export function cupField(spots, { label = true } = {}) {
  const g = new THREE.Group(), ge = cupGeo, mt = cupMats(), n = spots.length;
  const mk = (geo, mat, dy, rx = 0) => {
    const im = new THREE.InstancedMesh(geo, mat, n);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
    spots.forEach((sp, i) => { e.set(rx, sp[3] || 0, 0); q.setFromEuler(e); p.set(sp[0], sp[1] + dy, sp[2]); s.setScalar(sp[4] || 1); im.setMatrixAt(i, m.compose(p, q, s)); });
    im.castShadow = true; im.receiveShadow = true;
    g.add(im);
    return im;
  };
  mk(ge.body, mt.body, 0);
  if (label) mk(ge.label, mt.label, CUP_LABEL_Y);
  mk(ge.lid, mt.lid, CUP_H + 0.002);
  return g;
}
export const CUP = { H: CUP_H, R: CUP_R1 };
// a grid of cup spots on a rectangle (x0..x1, z0..z1) at height y, with a little jitter
export function cupGrid(x0, x1, z0, z1, y, step = 0.13, seed = 1, layers = 1) {
  const r = rng(seed), out = [];
  for (let l = 0; l < layers; l++) for (let x = x0; x <= x1 + 1e-6; x += step) for (let z = z0; z <= z1 + 1e-6; z += step) out.push([x + (r() - 0.5) * 0.01, y + l * (CUP_H + 0.006), z + (r() - 0.5) * 0.01, (r() - 0.5) * 0.6]);
  return out;
}

// ---- cases of pudding -----------------------------------------------------------------------------------------
export const CASE = [0.46, 0.27, 0.34];
const caseMat = () => memo('caseMat', () => new THREE.MeshStandardMaterial({ map: caseTex(), roughness: 0.86 }));
const caseGeo = memo('caseGeo', () => rbox(CASE[0], CASE[1], CASE[2], 0.012, 2));
export function pcase() { return M(caseGeo, caseMat(), { at: [0, CASE[1] / 2, 0] }); }
// a stack: nx along x, ny up, nz along z, centred on x and z, standing on y = 0. keep(i, j, k) can leave gaps.
export function caseStack(nx, ny, nz, { seed = 1, gap = 0.012, keep = null, jitter = 1 } = {}) {
  const r = rng(seed), spots = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) if (!keep || keep(i, j, k)) spots.push([(i - (nx - 1) / 2) * (CASE[0] + gap) + (r() - 0.5) * 0.03 * jitter, j * (CASE[1] + 0.003) + CASE[1] / 2, (k - (nz - 1) / 2) * (CASE[2] + gap) + (r() - 0.5) * 0.03 * jitter, (r() - 0.5) * 0.08 * jitter]);
  const im = new THREE.InstancedMesh(caseGeo, caseMat(), spots.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  spots.forEach((sp, i) => { q.setFromEuler(e.set(0, sp[3], 0)); im.setMatrixAt(i, m.compose(p.set(sp[0], sp[1], sp[2]), q, s)); });
  im.castShadow = true; im.receiveShadow = true;
  return im;
}
// an open tray of cups (a case with its lid off)
export function cupTray(nx = 4, nz = 3, { label = true, seed = 1 } = {}) {
  const g = new THREE.Group(), w = nx * 0.13 + 0.03, d = nz * 0.13 + 0.03, cm = caseMat();
  g.add(M(rbox(w, 0.012, d, 0.004), cm, { at: [0, 0.006, 0] }));
  for (const s of [-1, 1]) { g.add(M(rbox(w, 0.06, 0.01, 0.003), cm, { at: [0, 0.03, s * d / 2] })); g.add(M(rbox(0.01, 0.06, d, 0.003), cm, { at: [s * w / 2, 0.03, 0] })); }
  g.add(cupField(cupGrid(-w / 2 + 0.08, w / 2 - 0.08, -d / 2 + 0.08, d / 2 - 0.08, 0.012, 0.13, seed), { label }));
  return g;
}

// ---- a frozen meal carton ----
export function mealBox(s = 1) {
  const front = new THREE.MeshPhysicalMaterial({ map: mealFrontTex(), roughness: 0.35, clearcoat: 0.6 });
  const side = new THREE.MeshPhysicalMaterial({ map: mealSideTex(), roughness: 0.35, clearcoat: 0.6 });
  const plain = paint('#24735a', { roughness: 0.4, clearcoat: 0.5 });
  const g = new THREE.Group();
  g.add(M(new THREE.BoxGeometry(0.3 * s, 0.05 * s, 0.22 * s), [side, side, front, plain, side, side], { at: [0, 0.025 * s, 0] }));
  return g;
}
// the same carton standing up on its long edge, front to +z (for the reveal and shelves)
export function mealBoxStanding(s = 1) {
  const front = new THREE.MeshPhysicalMaterial({ map: mealFrontTex(), roughness: 0.3, clearcoat: 0.8 });
  const side = new THREE.MeshPhysicalMaterial({ map: mealSideTex(), roughness: 0.3, clearcoat: 0.8 });
  const plain = paint('#24735a', { roughness: 0.3 });
  const g = new THREE.Group();
  g.add(M(new THREE.BoxGeometry(0.3 * s, 0.22 * s, 0.05 * s), [side, side, plain, plain, front, plain], { at: [0, 0.11 * s, 0] }));
  return g;
}

// ---- the minivan ----------------------------------------------------------------------------------------------
// Nose along +x, wheels on y = 0, 4.7 long, 1.9 wide, 1.78 high. The rear hatch (userData.hatch) is hinged at the
// back of the roof: rotation.z = 0 shut, about 1.9 open. userData.rear: x of the rear face. Cargo of cases fills the back.
export function minivan({ color = '#b8323a', cargo = true, seed = 3 } = {}) {
  const g = new THREE.Group();
  const body = paint(color), trim = matte('#2a2830', 0.55), chrome = steel(0.16), tyre = matte('#1c1b20', 0.85);
  const dark = new THREE.MeshPhysicalMaterial({ color: '#25303c', roughness: 0.06, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.8 });
  const L = 4.7, W = 1.9, RX = -2.35, BELT = 1.02, ROOF = 1.74;
  // lower body tub, a sloped nose
  g.add(M(rbox(L, 0.76, W, 0.2), body, { at: [0, 0.64, 0] }));
  g.add(M(rbox(0.9, 0.3, W - 0.06, 0.14), body, { at: [1.95, 0.98, 0], rot: [0, 0, -0.22] }));
  // the glass house: a side profile extruded across, then the roof and pillars in body colour
  const s = new THREE.Shape();
  s.moveTo(RX + 0.04, BELT); s.lineTo(RX + 0.08, ROOF - 0.04); s.lineTo(0.75, ROOF - 0.04); s.lineTo(1.62, BELT); s.closePath();
  const gh = new THREE.ExtrudeGeometry(s, { depth: W - 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  gh.translate(0, 0, -(W - 0.12) / 2);
  g.add(M(gh, dark));
  g.add(M(rbox(3.15, 0.07, W - 0.04, 0.03), body, { at: [-0.8, ROOF, 0] }));
  for (const z of [-1, 1]) {
    for (const x of [-0.25, -1.45]) g.add(M(rbox(0.12, ROOF - BELT, 0.04, 0.015), body, { at: [x, (ROOF + BELT) / 2, z * (W / 2 - 0.035)] }));
    const ap = M(rbox(0.1, 0.95, 0.04, 0.015), body, { at: [1.2, (ROOF + BELT) / 2 - 0.02, z * (W / 2 - 0.035)], rot: [0, 0, 0.88] });
    g.add(ap);
    // side windows show the stacked cases inside
    if (cargo) {
      const wt = memo('vanWin', () => canvasTex(512, 160, (c, w, h) => {
        c.fillStyle = '#25303c'; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { c.fillStyle = ['#a77a48', '#b98a55', '#9a6e3e'][(i + j) % 3]; c.fillRect(i * 58 + (j % 2) * 20, h - (j + 1) * 50, 54, 46); c.fillStyle = '#5a2f1c'; c.fillRect(i * 58 + (j % 2) * 20 + 8, h - (j + 1) * 50 + 14, 14, 20); }
        const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,0.28)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.02)'); gr.addColorStop(1, 'rgba(255,255,255,0.12)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      }));
      const win = M(new THREE.PlaneGeometry(2.45, ROOF - BELT - 0.12), new THREE.MeshPhysicalMaterial({ map: wt, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 }), { at: [-0.95, (ROOF + BELT) / 2, z * (W / 2 - 0.02)], rot: [0, z > 0 ? 0 : Math.PI, 0], cast: false });
      g.add(win);
    }
    // sliding door seam and rail, door handles, mirror, side trim
    g.add(M(rbox(0.012, 0.66, 0.01, 0.004), trim, { at: [-0.25, 0.66, z * (W / 2 + 0.002)] }), M(rbox(0.012, 0.66, 0.01, 0.004), trim, { at: [0.95, 0.66, z * (W / 2 + 0.002)] }));
    g.add(M(rbox(1.6, 0.025, 0.012, 0.005), trim, { at: [-1.15, 0.98, z * (W / 2 + 0.004)] }));
    for (const x of [0.1, 0.75]) g.add(M(rbox(0.16, 0.035, 0.03, 0.01), chrome, { at: [x, 0.86, z * (W / 2 + 0.01)] }));
    g.add(M(rbox(L - 0.4, 0.09, 0.02, 0.01), trim, { at: [0, 0.42, z * (W / 2 + 0.006)] }));
    g.add(M(rbox(0.1, 0.12, 0.2, 0.03), body, { at: [1.45, 1.12, z * (W / 2 + 0.08)] }), M(rbox(0.012, 0.1, 0.16, 0.01), chrome, { at: [1.4, 1.12, z * (W / 2 + 0.09)] }));
    // roof rails
    g.add(M(cyl(0.022, 2.9, 8), chrome, { at: [-0.8, ROOF + 0.09, z * (W / 2 - 0.15)], rot: [0, 0, Math.PI / 2] }));
    for (const x of [-2.15, 0.55]) g.add(M(rbox(0.08, 0.1, 0.05, 0.015), trim, { at: [x, ROOF + 0.06, z * (W / 2 - 0.15)] }));
  }
  // wheels: tyres, hub caps, wheel arches
  const tyreGeo = new THREE.TorusGeometry(0.27, 0.1, 12, 24), capGeo = cyl(0.2, 0.05, 20);
  g.userData.wheels = [];
  for (const x of [-1.5, 1.45]) for (const z of [-1, 1]) {
    const w = new THREE.Group();
    w.position.set(x, 0.37, z * (W / 2 - 0.08));
    w.add(M(tyreGeo, tyre), M(capGeo, chrome, { rot: [Math.PI / 2, 0, 0], at: [0, 0, z * 0.06] }), M(cyl(0.05, 0.07, 10), trim, { rot: [Math.PI / 2, 0, 0], at: [0, 0, z * 0.08] }));
    g.add(w);
    g.userData.wheels.push(w);
    g.add(M(new THREE.TorusGeometry(0.42, 0.04, 6, 18, Math.PI), trim, { at: [x, 0.37, z * (W / 2 + 0.005)] }));
  }
  // nose: grille, headlights, bumper; tail: bumper, tall tail lights, plate
  g.add(M(rbox(0.06, 0.2, 1.0, 0.02), trim, { at: [L / 2 + 0.005, 0.78, 0] }), M(rbox(0.07, 0.03, 1.0, 0.01), chrome, { at: [L / 2 + 0.02, 0.78, 0] }));
  for (const z of [-0.68, 0.68]) g.add(M(rbox(0.06, 0.13, 0.32, 0.03), paint('#fbf3de', { roughness: 0.1, emissive: new THREE.Color('#fff4d8'), emissiveIntensity: 0.25 }), { at: [L / 2 - 0.005, 0.86, z] }));
  g.add(M(rbox(0.2, 0.2, W + 0.02, 0.06), trim, { at: [L / 2 - 0.02, 0.4, 0] }), M(rbox(0.2, 0.2, W + 0.02, 0.06), trim, { at: [-L / 2 + 0.02, 0.4, 0] }));
  for (const z of [-0.86, 0.86]) g.add(M(rbox(0.05, 0.55, 0.13, 0.02), paint('#d9342c', { roughness: 0.15, emissive: new THREE.Color('#7a1010'), emissiveIntensity: 0.4 }), { at: [-L / 2 - 0.005, 1.15, z] }));
  const plate = memo('vanPlate', () => canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a3a6a'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#2a3a6a'; c.font = `800 60px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('3TZK 81', w / 2, h / 2 + 4); }));
  g.add(M(new THREE.PlaneGeometry(0.34, 0.17), mapped(plate, 0.6), { at: [-L / 2 - 0.115, 0.52, 0], rot: [0, -Math.PI / 2, 0], cast: false }));
  // the rear hatch, hinged at the roof: a panel with its window, a wiper, a handle and two gas struts
  const hatch = new THREE.Group();
  hatch.position.set(RX + 0.02, ROOF, 0);
  g.add(hatch);
  const hp = new THREE.Group();
  hatch.add(hp);
  hp.add(M(rbox(0.08, 1.3, W - 0.12, 0.04), body, { at: [0, -0.65, 0] }));
  hp.add(M(rbox(0.02, 0.55, W - 0.4, 0.04), dark, { at: [-0.045, -0.36, 0] }));
  hp.add(M(rbox(0.03, 0.03, 0.1, 0.01), chrome, { at: [-0.05, -1.02, 0] }), M(rbox(0.015, 0.02, 0.5, 0.005), trim, { at: [-0.06, -0.62, 0.1], rot: [0.4, 0, 0] }));
  const struts = [-1, 1].map((z) => { const m = M(cyl(0.012, 0.75, 6), chrome); m.position.set(0, 0, z * (W / 2 - 0.14)); g.add(m); return m; });
  g.userData.hatch = hatch;
  g.userData.setHatch = (a) => {
    hatch.rotation.z = -a;
    // the struts run from the body's side at the opening to half way along the hatch
    const p0 = new THREE.Vector3(RX + 0.15, 1.0, 0), p1 = new THREE.Vector3();
    const hx = RX + 0.02 - Math.sin(a) * 0.62, hy = ROOF - Math.cos(a) * 0.62;
    p1.set(hx, hy, 0);
    for (const m of struts) {
      const d = p1.clone().sub(p0);
      m.position.set((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, m.position.z);
      m.scale.set(1, d.length() / 0.75, 1);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    }
  };
  g.userData.setHatch(1.95);
  // the cargo: cases stacked right up to the rear opening and to the roof
  if (cargo) {
    const st = caseStack(4, 4, 4, { seed, jitter: 0.6 });
    st.rotation.y = Math.PI / 2;
    st.position.set(RX + 0.68, 0.5, 0);
    st.scale.set(0.85, 1, 1);
    g.add(st);
  }
  g.userData.rear = -L / 2;
  g.userData.size = { L, W, H: ROOF };
  return g;
}

// ---- a plain jet airliner, nose along +x, about 34 m long (seen far off) ----
export function airliner() {
  const g = new THREE.Group(), white = paint('#f6f6f8', { roughness: 0.18 }), blue = paint('#2f5d8a'), grey = steel(0.25);
  const fus = M(lathe([[0, -17], [1.2, -15.5], [1.9, -11], [2.0, -4], [2.0, 9], [1.8, 13], [1.1, 15.6], [0, 17]], 24), white);
  fus.rotation.z = -Math.PI / 2;
  g.add(fus);
  g.add(M(rbox(25, 0.14, 0.6, 0.06), blue, { at: [0.5, 0.3, 1.95] }), M(rbox(25, 0.14, 0.6, 0.06), blue, { at: [0.5, 0.3, -1.95] }));
  const wing = (z) => { const m = M(rbox(5, 0.35, 15, 0.15), white, { at: [-1, -0.8, z * 8.5], rot: [0, z * 0.5, 0] }); return m; };
  g.add(wing(1), wing(-1));
  for (const z of [-1, 1]) g.add(M(cyl(0.95, 3.4, 16), grey, { at: [1.2, -1.6, z * 5.8], rot: [0, 0, Math.PI / 2] }), M(rbox(2, 0.18, 6, 0.08), white, { at: [-14.5, 0.6, z * 3], rot: [0, z * 0.45, 0] }));
  g.add(M(rbox(3.6, 6, 0.28, 0.12), blue, { at: [-14.2, 3.6, 0], rot: [0, 0, 0.55] }));
  return g;
}

// ---- a wire shopping cart: basket of wires, handle with a red grip, child seat flap, four casters ----
export function cart({ grip = '#c44140' } = {}) {
  const g = new THREE.Group(), wire = steel(0.2), red = paint(grip), blk = matte('#1c1b20', 0.8);
  const W = 0.56, D = 0.86, H0 = 0.48, H1 = 0.98;
  // frame: base rails and uprights
  for (const z of [-1, 1]) g.add(M(cyl(0.015, D + 0.1, 8), wire, { at: [0, 0.16, z * W / 2.2], rot: [Math.PI / 2, 0, Math.PI / 2] }));
  // the basket: bottom grid, side wires, top rim
  for (let i = 0; i <= 8; i++) { const x = -D / 2 + (i * D) / 8; g.add(M(cyl(0.006, W, 4), wire, { at: [x, H0, 0], rot: [Math.PI / 2, 0, 0] })); for (const z of [-1, 1]) g.add(M(cyl(0.006, H1 - H0, 4), wire, { at: [x, (H0 + H1) / 2, z * W / 2] })); }
  for (let j = 0; j <= 4; j++) { const y = H0 + (j * (H1 - H0)) / 4; for (const z of [-1, 1]) g.add(M(cyl(0.006, D, 4), wire, { at: [0, y, z * W / 2], rot: [0, 0, Math.PI / 2] })); g.add(M(cyl(0.006, W, 4), wire, { at: [D / 2, y, 0], rot: [Math.PI / 2, 0, 0] })); }
  // the handle and its red grip at the back (-x)
  for (const z of [-1, 1]) g.add(M(pipe([[-D / 2, H1, z * W / 2], [-D / 2 - 0.12, H1 + 0.06, z * W / 2]], 0.012, 6, 6), wire));
  g.add(M(cyl(0.025, W + 0.04, 12), red, { at: [-D / 2 - 0.12, H1 + 0.06, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(0.02, 0.2, W - 0.04, 0.008), paint('#c44140'), { at: [-D / 2 + 0.05, H1 - 0.12, 0] }));
  // legs and casters
  for (const x of [-D / 2 + 0.05, D / 2 - 0.05]) for (const z of [-1, 1]) {
    g.add(M(cyl(0.012, H0 - 0.08, 6), wire, { at: [x, H0 / 2 + 0.04, z * W / 2.2] }));
    g.add(M(cyl(0.05, 0.035, 14), blk, { at: [x, 0.05, z * W / 2.2], rot: [Math.PI / 2, 0, 0] }), M(rbox(0.04, 0.05, 0.05, 0.01), wire, { at: [x, 0.09, z * W / 2.2] }));
  }
  // bumper on the nose
  g.add(M(rbox(0.04, 0.06, W + 0.04, 0.02), blk, { at: [D / 2 + 0.03, 0.2, 0] }));
  return g;
}

// ---- a gondola run of shelves, along x from 0 to len, backing on z = 0, facing +z, with goods ----
const GOODS = ['#c44140', '#2f5d8a', '#f0b83a', '#3f8a5a', '#8a5aa0', '#e2622c', '#1981a0', '#d9c27a', '#f4efe2'];
export function shelfRun(len = 6, { levels = 5, h = 1.9, d = 0.5, seed = 1, fill = true, color = '#e9e6de', skip = null } = {}) {
  const g = new THREE.Group(), r = rng(seed), m = paint(color, { roughness: 0.35 }), edge = paint('#f6d36a', { roughness: 0.4 });
  g.add(M(rbox(len, h, 0.04, 0.01), m, { at: [len / 2, h / 2, 0.02] }));
  g.add(M(rbox(len, 0.12, d, 0.01), paint('#3a3d46', { roughness: 0.5 }), { at: [len / 2, 0.06, d / 2] }));
  for (let x = 0; x <= len + 1e-6; x += 1.2) g.add(M(rbox(0.04, h, d, 0.008), m, { at: [x, h / 2, d / 2] }));
  const ys = Array.from({ length: levels }, (_, i) => 0.14 + i * ((h - 0.3) / (levels - 1)));
  const boxes = [], cans = [];
  for (const y of ys) {
    g.add(M(rbox(len, 0.025, d, 0.005), m, { at: [len / 2, y, d / 2] }));
    g.add(M(rbox(len, 0.045, 0.012, 0.004), edge, { at: [len / 2, y - 0.005, d + 0.006], cast: false }));
    if (!fill) continue;
    let x = 0.06;
    while (x < len - 0.08) {
      if (skip && skip(x, y)) { x += 0.1; continue; }
      const kind = r(), c = GOODS[Math.floor(r() * GOODS.length)];
      if (kind < 0.5) { const w = 0.14 + r() * 0.1, hh = 0.18 + r() * 0.12; for (let k = 0; k < 2; k++) boxes.push([x + w / 2, y + 0.013 + hh / 2, 0.12 + k * 0.2, w, hh, 0.16, c]); x += w + 0.015; }
      else { const rr = 0.045, hh = 0.11 + r() * 0.06; for (let k = 0; k < 3; k++) cans.push([x + rr, y + 0.013 + hh / 2, 0.1 + k * 0.13, rr, hh, c]); x += rr * 2 + 0.01; if (r() < 0.5) { for (let k = 0; k < 3; k++) cans.push([x + rr, y + 0.013 + hh / 2, 0.1 + k * 0.13, rr, hh, c]); x += rr * 2 + 0.01; } }
    }
  }
  // goods in two instanced meshes (boxes, cans), each its own colour
  const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), paint('#ffffff', { roughness: 0.3 }), boxes.length || 1);
  const cm = new THREE.InstancedMesh(cyl(1, 1, 14), paint('#ffffff', { roughness: 0.2 }), cans.length || 1);
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  boxes.forEach((b, i) => { bm.setMatrixAt(i, mx.compose(p.set(b[0], b[1], b[2]), q, s.set(b[3], b[4], b[5]))); bm.setColorAt(i, col.set(b[6])); });
  cans.forEach((b, i) => { cm.setMatrixAt(i, mx.compose(p.set(b[0], b[1], b[2]), q, s.set(b[3], b[4], b[3]))); cm.setColorAt(i, col.set(b[5])); });
  bm.count = boxes.length; cm.count = cans.length;
  for (const im of [bm, cm]) { im.castShadow = false; im.receiveShadow = true; g.add(im); }
  g.userData.levels = ys;
  return g;
}

// ---- mail: a curbside mailbox, envelopes, a sack ----
export function mailbox({ color = '#2f5d8a' } = {}) {
  const g = new THREE.Group(), body = paint(color), red = paint('#d9342c');
  g.add(M(rbox(0.1, 1.05, 0.1, 0.02), matte('#8a6842', 0.8), { at: [0, 0.52, 0] }));
  g.add(M(rbox(0.5, 0.04, 0.24, 0.01), matte('#8a6842', 0.8), { at: [0, 1.06, 0] }));
  const box = new THREE.Group();
  box.position.set(0, 1.08, 0);
  g.add(box);
  box.add(M(rbox(0.5, 0.16, 0.24, 0.02), body, { at: [0, 0.08, 0] }));
  box.add(M(cyl(0.12, 0.5, 20, 0.12), body, { at: [0, 0.16, 0], rot: [0, 0, Math.PI / 2], scale: [1, 1, 1] }));
  // the door on the +x end (hinged at the bottom): userData.door
  const door = new THREE.Group();
  door.position.set(0.255, 0, 0);
  box.add(door);
  door.add(M(cyl(0.125, 0.02, 20), body, { at: [0, 0.16, 0], rot: [0, 0, Math.PI / 2] }), M(rbox(0.02, 0.16, 0.245, 0.01), body, { at: [0, 0.08, 0] }));
  door.add(M(rbox(0.03, 0.03, 0.06, 0.01), steel(0.2), { at: [0.02, 0.2, 0] }));
  // the red flag on the side, on a pivot
  const flag = new THREE.Group();
  flag.position.set(-0.05, 0.12, 0.125);
  box.add(flag);
  flag.add(M(rbox(0.03, 0.26, 0.012, 0.005), red, { at: [0, 0.13, 0.01] }), M(rbox(0.1, 0.07, 0.012, 0.005), red, { at: [0.05, 0.23, 0.01] }), M(cyl(0.015, 0.02, 10), steel(0.2), { rot: [Math.PI / 2, 0, 0] }));
  g.userData = { door, flag };
  return g;
}
export function envelope(w = 0.24, h = 0.14, color = '#f4ead2') {
  const t = memo('env' + color, () => canvasTex(256, 150, (c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(90,70,50,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(W / 2, H * 0.55); c.lineTo(W, 0); c.stroke();
    c.fillStyle = '#c44140'; c.fillRect(W * 0.8, H * 0.1, W * 0.12, H * 0.2);
    c.fillStyle = 'rgba(42,36,48,0.6)'; for (let i = 0; i < 3; i++) c.fillRect(W * 0.35, H * (0.6 + i * 0.1), W * 0.4, H * 0.04);
  }));
  return M(new THREE.BoxGeometry(w, h, 0.012), [mapped(t, 0.8), mapped(t, 0.8), matte(color), matte(color), mapped(t, 0.8), mapped(t, 0.8)]);
}
export function mailSack({ color = '#8a7a5a', s = 1 } = {}) {
  const g = new THREE.Group(), m = matte(color, 0.95);
  g.add(M(lathe([[0, 0], [0.26, 0.02], [0.34, 0.2], [0.33, 0.45], [0.24, 0.62], [0.1, 0.7], [0.05, 0.78], [0, 0.8]], 18), m));
  g.add(M(new THREE.TorusGeometry(0.07, 0.015, 6, 14), matte('#5a4a3a', 0.8), { at: [0, 0.7, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.3, 0.16), mapped(sign(['MAIL'], { w: 256, h: 140, bg: '#e9e1cd', border: '#2a2430' }), 0.8), { at: [0, 0.35, 0.338], cast: false }));
  g.scale.setScalar(s);
  return g;
}

// ---- a brass balance scale ----------------------------------------------------------------------------------
// Pivot at y = H. Pans hang at x = +-arm. userData.set(tilt): positive tilt sinks the LEFT pan (-x).
// userData.pans = [left, right]: groups whose y = 0 is the pan's top; put things in them.
export function balance({ H = 1.9, arm = 1.0, pan = 0.42 } = {}) {
  const g = new THREE.Group(), b = brass(0.18), navy = paint('#22346a', { roughness: 0.2 });
  g.add(M(lathe([[0, 0], [0.7, 0], [0.7, 0.1], [0.55, 0.18], [0.2, 0.24], [0, 0.24]], 40), navy));
  g.add(M(new THREE.TorusGeometry(0.7, 0.03, 8, 48), b, { at: [0, 0.08, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.05, H - 0.2, 16, 0.06), b, { at: [0, 0.24 + (H - 0.24) / 2, 0] }));
  for (const y of [0.5, H * 0.55, H - 0.25]) g.add(M(new THREE.TorusGeometry(0.065, 0.02, 8, 24), b, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.SphereGeometry(0.1, 20, 14), b, { at: [0, H, 0] }), M(new THREE.ConeGeometry(0.05, 0.2, 14), b, { at: [0, H + 0.18, 0] }));
  // the dial behind the pointer
  const dial = M(new THREE.CircleGeometry(0.28, 32, Math.PI * 1.15, Math.PI * 0.7), mapped(canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2a2430'; c.lineWidth = 4;
    for (let i = -6; i <= 6; i++) { const a = Math.PI / 2 + i * 0.15; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 100, h / 2 + Math.sin(a) * 100); c.lineTo(w / 2 + Math.cos(a) * (i ? 118 : 126), h / 2 + Math.sin(a) * (i ? 118 : 126)); c.stroke(); }
  }), 0.5), { at: [0, H - 0.28 + 0.28, 0.07], cast: false });
  g.add(dial);
  const beam = new THREE.Group();
  beam.position.y = H;
  g.add(beam);
  beam.add(M(rbox(arm * 2 + 0.1, 0.07, 0.07, 0.03), b));
  for (const s of [-1, 1]) beam.add(M(new THREE.SphereGeometry(0.06, 14, 10), b, { at: [s * (arm + 0.06), 0, 0] }), M(new THREE.TorusGeometry(0.045, 0.012, 6, 16), b, { at: [s * arm, -0.06, 0] }));
  beam.add(M(rbox(0.025, 0.36, 0.02, 0.008), paint('#d9342c'), { at: [0, -0.2, 0.09] }));
  const pans = [-1, 1].map((s) => {
    const hang = new THREE.Group();
    g.add(hang);
    const cH = 0.95;
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5; const top = new THREE.Vector3(0, 0, 0), bot = new THREE.Vector3(Math.cos(a) * pan * 0.92, -cH, Math.sin(a) * pan * 0.92); hang.add(M(pipe([top, bot], 0.007, 4, 2), b)); }
    const p = new THREE.Group();
    p.position.y = -cH;
    hang.add(p);
    p.add(M(lathe([[0, -0.07], [pan * 0.5, -0.07], [pan, -0.01], [pan + 0.02, 0.01], [0, 0.0]], 36), b, { at: [0, 0, 0] }));
    const top = new THREE.Group();
    top.position.y = 0.0;
    p.add(top);
    return { hang, top, s };
  });
  g.userData.pans = pans.map((p) => p.top);
  g.userData.set = (tilt) => {
    beam.rotation.z = tilt;
    for (const p of pans) p.hang.position.set(p.s * arm * Math.cos(tilt), H + p.s * arm * Math.sin(tilt) - 0.06, 0);
  };
  g.userData.set(0);
  g.userData.H = H;
  return g;
}
// a gold miles token: a coin with a little plane stamped on it, faces +z
export function token(r = 0.16) {
  const t = memo('token', () => canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#f6c35a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#b07a20'; c.lineWidth = 12; c.beginPath(); c.arc(w / 2, h / 2, w * 0.4, 0, TAU); c.stroke();
    c.fillStyle = '#9a6a1a'; c.save(); c.translate(w / 2, h * 0.42);
    c.beginPath(); c.ellipse(0, 0, w * 0.26, h * 0.04, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-w * 0.03, 0); c.lineTo(w * 0.05, -h * 0.13); c.lineTo(w * 0.1, -h * 0.13); c.lineTo(w * 0.06, 0); c.lineTo(w * 0.1, h * 0.13); c.lineTo(w * 0.05, h * 0.13); c.fill();
    c.restore();
    c.font = `800 ${h * 0.14}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MILES', w / 2, h * 0.68);
  }));
  const face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.3, metalness: 0.55, emissive: new THREE.Color('#b07a20'), emissiveIntensity: 0.55, emissiveMap: t });
  const edge = metal('#ffd36a', 0.22, { emissive: new THREE.Color('#7a5010'), emissiveIntensity: 0.5 });
  const m = M(cyl(r, r * 0.22, 36), [edge, face, face]);
  m.rotation.x = Math.PI / 2;
  return G(m);
}

// ---- a room: floor, back wall with windows, side walls, skirting, ceiling with light panels ----
// Open at the front (+z): every camera stands there. Returns { g, wall(x, y, obj) } where wall() hangs a thing on the back wall.
export function roomShell({ x0 = -4.5, x1 = 4.5, back = -3, front = 5, h = 3.1, wall = '#cdd8cf', dado = '#9fb4a8', floor = '#c9cbb8', floor2 = '#b4b8a4', windows = [], view = null, ceiling = '#eceee6', seed = 1, tile = 1.2, lights = true } = {}) {
  const g = new THREE.Group();
  const tiles = canvasTex(256, 256, (c, w, hh) => {
    c.fillStyle = floor; c.fillRect(0, 0, w, hh);
    c.fillStyle = floor2; c.fillRect(0, 0, w / 2, hh / 2); c.fillRect(w / 2, hh / 2, w / 2, hh / 2);
    const r = rng(seed); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(80,80,70,${0.05 + r() * 0.07})`; c.fillRect(r() * w, r() * hh, 2 + r() * 3, 2); }
    c.strokeStyle = 'rgba(70,74,70,0.3)'; c.lineWidth = 3; c.strokeRect(0, 0, w, hh); c.strokeRect(0, 0, w / 2, hh / 2);
  }, { repeat: [(x1 - x0) / tile, (front - back) / tile] });
  g.add(M(new THREE.PlaneGeometry(x1 - x0, front - back), new THREE.MeshPhysicalMaterial({ map: tiles, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 }), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (back + front) / 2], cast: false }));
  const wm = paint(wall, { roughness: 0.75, clearcoat: 0.05 }), dm = paint(dado, { roughness: 0.6, clearcoat: 0.2 });
  const box = (a, b, y0, y1, z0, z1, m) => g.add(M(new THREE.BoxGeometry(b - a, y1 - y0, z1 - z0), m, { at: [(a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2] }));
  const T = 0.2;
  const holes = [...windows].sort((a, b) => a.x - b.x);
  let cx = x0 - T;
  for (const wdw of holes) {
    const a = wdw.x - wdw.w / 2, b = wdw.x + wdw.w / 2;
    box(cx, a, 0, h, back - T, back, wm);
    box(a, b, 0, wdw.y0, back - T, back, wm);
    box(a, b, wdw.y1, h, back - T, back, wm);
    cx = b;
  }
  box(cx, x1 + T, 0, h, back - T, back, wm);
  box(x0 - T, x0, 0, h, back, front, wm);
  box(x1, x1 + T, 0, h, back, front, wm);
  g.add(M(new THREE.PlaneGeometry(x1 - x0, 1.0), dm, { at: [(x0 + x1) / 2, 0.5, back + 0.004], cast: false }));
  for (const s of [x0, x1]) g.add(M(new THREE.PlaneGeometry(front - back, 1.0), dm, { at: [s + (s === x0 ? 0.004 : -0.004), 0.5, (back + front) / 2], rot: [0, s === x0 ? Math.PI / 2 : -Math.PI / 2, 0], cast: false }));
  g.add(M(rbox(x1 - x0, 0.1, 0.03, 0.008), paint('#5f6f74', { roughness: 0.5 }), { at: [(x0 + x1) / 2, 0.05, back + 0.015], cast: false }));
  g.add(M(rbox(x1 - x0, 0.04, 0.03, 0.008), paint('#eef0ea', { roughness: 0.5 }), { at: [(x0 + x1) / 2, 1.0, back + 0.015], cast: false }));
  g.add(M(new THREE.PlaneGeometry(x1 - x0 + 0.4, front - back), matte(ceiling, 0.9), { rot: [Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, h, (back + front) / 2], cast: false }));
  if (lights) for (let x = x0 + 1.5; x < x1 - 0.5; x += 3) for (let z = back + 1.2; z < front - 0.5; z += 2.6) g.add(M(rbox(1.2, 0.04, 0.3, 0.01), glow('#fff8ea', 1.5), { at: [x, h - 0.02, z], cast: false }));
  for (const wdw of holes) {
    const ww = wdw.w, wh = wdw.y1 - wdw.y0, wy = (wdw.y0 + wdw.y1) / 2;
    if (view) g.add(M(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: view, fog: false }), { at: [wdw.x, wy, back - T - 0.02], cast: false }));
    const fm = paint(wdw.frame || '#eef0ea', { roughness: 0.4 });
    if (wdw.door) { // an open doorway: a casing round it, no bars
      for (const dx of [-ww / 2, ww / 2]) g.add(M(rbox(0.1, wh + 0.05, 0.08, 0.01), fm, { at: [wdw.x + dx, wy + 0.025, back + 0.02] }));
      g.add(M(rbox(ww + 0.2, 0.1, 0.08, 0.01), fm, { at: [wdw.x, wdw.y1 + 0.05, back + 0.02] }));
      continue;
    }
    for (const dx of [-ww / 2, 0, ww / 2]) g.add(M(rbox(0.05, wh, 0.06, 0.01), fm, { at: [wdw.x + dx, wy, back - 0.05] }));
    for (const dy of [-wh / 2, wh * 0.1, wh / 2]) g.add(M(rbox(ww, 0.05, 0.06, 0.01), fm, { at: [wdw.x, wy + dy, back - 0.05] }));
    g.add(M(rbox(ww + 0.2, 0.05, 0.22, 0.01), fm, { at: [wdw.x, wdw.y0, back + 0.05] }));
  }
  const wallAt = (x, y, o, dz = 0) => { o.position.set(x, y, back + dz); g.add(o); return o; };
  return { g, wall: wallAt };
}
// what a window looks out on: a California street, low houses, palms, a pale sky (our own drawing)
export function streetView(seed = 9, { dusk = false } = {}) {
  return canvasTex(512, 340, (c, w, h) => {
    const sk = c.createLinearGradient(0, 0, 0, h);
    if (dusk) { sk.addColorStop(0, '#2b2f5a'); sk.addColorStop(0.7, '#a2587a'); sk.addColorStop(1, '#f0a070'); } else { sk.addColorStop(0, '#8fc2ea'); sk.addColorStop(1, '#f2ecd8'); }
    c.fillStyle = sk; c.fillRect(0, 0, w, h);
    const r = rng(seed);
    for (let i = 0; i < 6; i++) { const x = i * 95 - 20 + r() * 20, bw = 80, bh = 50 + r() * 30; c.fillStyle = dusk ? '#5a4a5e' : ['#e9d9b8', '#d8c7a8', '#f0e2c4'][i % 3]; c.fillRect(x, h - bh - 20, bw, bh); c.fillStyle = dusk ? '#3a2e40' : '#b5584a'; c.beginPath(); c.moveTo(x - 6, h - bh - 20); c.lineTo(x + bw / 2, h - bh - 50); c.lineTo(x + bw + 6, h - bh - 20); c.fill(); if (dusk) { c.fillStyle = '#f6d36a'; c.fillRect(x + 20, h - bh, 14, 14); } }
    for (let i = 0; i < 4; i++) { const x = 60 + i * 130 + r() * 30; c.strokeStyle = dusk ? '#2a2230' : '#7a5a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, h - 20); c.quadraticCurveTo(x + 8, h - 120, x + 2, h - 190); c.stroke(); c.fillStyle = dusk ? '#2a2a3a' : '#4e8a44'; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(x + 2 + Math.cos(k) * 28, h - 190 + Math.sin(k) * 8, 32, 7, k * 0.9, 0, TAU); c.fill(); } }
    c.fillStyle = dusk ? '#3a3440' : '#8a8a84'; c.fillRect(0, h - 20, w, 20);
  });
}
export function plant(seed = 1, s = 1) {
  const p = G(M(cyl(0.2 * s, 0.36 * s, 18, 0.16 * s), paint('#c46a3a'), { at: [0, 0.18 * s, 0] }));
  for (let i = 0; i < 7; i++) p.add(M(new THREE.IcosahedronGeometry(0.2 * s, 1), new THREE.MeshStandardMaterial({ color: ['#3f7a44', '#5a9a4c', '#6aa652'][i % 3], roughness: 0.8, flatShading: true }), { at: [Math.cos(i + seed) * 0.15 * s, (0.5 + (i % 3) * 0.14) * s, Math.sin(i + seed) * 0.15 * s] }));
  return p;
}
// a palm: a curved trunk of rings and a crown of drooping fronds
export function palm(h = 7, seed = 1) {
  const g = new THREE.Group(), r = rng(seed), bark = matte('#8a6a48', 0.85), leaf = new THREE.MeshStandardMaterial({ color: '#4e8a44', roughness: 0.7, side: THREE.DoubleSide });
  const lean = (r() - 0.5) * 0.6, top = new THREE.Vector3(lean * h * 0.25, h, 0);
  for (let i = 0; i < 14; i++) { const u = i / 14; g.add(M(cyl(0.2 - 0.06 * u, h / 14 + 0.02, 10, 0.17 - 0.06 * u), bark, { at: [lean * h * 0.25 * u * u, u * h + h / 28, 0] })); }
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU + r(), fr = new THREE.Group();
    fr.position.copy(top);
    fr.rotation.y = a;
    const pts = [];
    for (let j = 0; j <= 8; j++) { const u = j / 8; pts.push(new THREE.Vector3(u * 2.6, 0.5 * u - 1.4 * u * u, 0)); }
    const curve = new THREE.CatmullRomCurve3(pts), geo = new THREE.BufferGeometry(), pos = [], idx = [];
    for (let j = 0; j <= 16; j++) { const u = j / 16, p = curve.getPoint(u), wdt = 0.36 * Math.sin(Math.PI * Math.min(1, u * 1.2)); pos.push(p.x, p.y, -wdt, p.x, p.y + 0.03, wdt); if (j) idx.push(2 * j - 2, 2 * j - 1, 2 * j, 2 * j - 1, 2 * j + 1, 2 * j); }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    fr.add(M(geo, leaf));
    g.add(fr);
  }
  return g;
}
// a plain folding table, top at y = h
export function table(w = 2.4, d = 0.8, h = 0.74, top = '#efe9dc') {
  const g = new THREE.Group();
  g.add(M(rbox(w, 0.04, d, 0.012), paint(top, { roughness: 0.4 }), { at: [0, h - 0.02, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(cyl(0.02, h - 0.04, 8), steel(0.3), { at: [x * (w / 2 - 0.1), (h - 0.04) / 2, z * (d / 2 - 0.08)] }));
  for (const x of [-1, 1]) g.add(M(cyl(0.012, d - 0.16, 6), steel(0.3), { at: [x * (w / 2 - 0.1), 0.18, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
export function foldChair(color = '#5f6f74') {
  const g = new THREE.Group(), m = paint(color, { roughness: 0.4 }), st = steel(0.3);
  g.add(M(rbox(0.42, 0.03, 0.4, 0.01), m, { at: [0, 0.46, 0] }), M(rbox(0.42, 0.3, 0.03, 0.01), m, { at: [0, 0.78, -0.2], rot: [-0.1, 0, 0] }));
  for (const x of [-1, 1]) { g.add(M(cyl(0.012, 0.95, 6), st, { at: [x * 0.2, 0.47, -0.05], rot: [0.25, 0, 0] })); g.add(M(cyl(0.012, 0.5, 6), st, { at: [x * 0.2, 0.24, 0.12], rot: [-0.35, 0, 0] })); }
  return g;
}
// a two-wheeled hand truck, nose plate at +z, handle up
export function handTruck() {
  const g = new THREE.Group(), red = paint('#c44140'), st = steel(0.25), blk = matte('#1c1b20', 0.85);
  for (const x of [-0.2, 0.2]) g.add(M(cyl(0.02, 1.25, 8), red, { at: [x, 0.68, -0.04], rot: [-0.08, 0, 0] }));
  for (const y of [0.4, 0.8, 1.2]) g.add(M(cyl(0.012, 0.4, 6), red, { at: [0, y, -0.04 - y * 0.08], rot: [0, 0, Math.PI / 2] }));
  g.add(M(rbox(0.46, 0.02, 0.24, 0.005), st, { at: [0, 0.03, 0.1] }));
  for (const x of [-0.27, 0.27]) g.add(M(new THREE.TorusGeometry(0.11, 0.04, 8, 18), blk, { at: [x, 0.13, -0.1], rot: [0, Math.PI / 2, 0] }), M(cyl(0.06, 0.06, 12), st, { at: [x, 0.13, -0.1], rot: [0, 0, Math.PI / 2] }));
  g.add(M(cyl(0.025, 0.46, 10), blk, { at: [0, 1.32, -0.15], rot: [0, 0, Math.PI / 2] }));
  return g;
}
// Labels being peeled: for each job { pos: [x, y, z] (a cup's base), t0 }, a cup stands at pos; at t0 its label comes
// off as a strip that arcs onto the pile at pileAt and stays there. Returns { g, update(t) }.
export function peels(jobs, pileAt) {
  const g = new THREE.Group(), list = [];
  jobs.forEach((j, k) => {
    const c = puddingCup(), s = peeledLabel();
    at(c, j.pos[0], j.pos[1], j.pos[2], j.yaw || 0);
    g.add(c, s);
    list.push({ c, s, j, k });
  });
  return {
    g,
    update(t) {
      for (const { c, s, j, k } of list) {
        const on = t >= j.t0, u = seg(t, j.t0, j.t0 + 0.45), e = sm(u);
        c.userData.label.visible = !on;
        s.visible = on;
        if (!on) continue;
        const a = [j.pos[0], j.pos[1] + 0.06, j.pos[2] + CUP_R1 + 0.01];
        const b = [pileAt[0] + 0.035 * Math.sin(k * 2.7), pileAt[1] + 0.004 + k * 0.002, pileAt[2] + 0.035 * Math.cos(k * 1.3)];
        s.position.set(lerp(a[0], b[0], e), lerp(a[1], b[1], e) + 0.2 * Math.sin(Math.PI * u), lerp(a[2], b[2], e));
        s.rotation.set((-Math.PI / 2) * e, 0, k * 1.9 * e);
      }
    },
  };
}
// a pile of loose peeled labels (static), centred at p
export function labelPile(p, n = 12, seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  for (let i = 0; i < n; i++) { const l = peeledLabel(); l.rotation.set(-Math.PI / 2 + 0.15 * (r() - 0.5), 0, r() * TAU); l.position.set(p[0] + 0.07 * (r() - 0.5), p[1] + 0.003 + i * 0.002, p[2] + 0.07 * (r() - 0.5)); g.add(l); }
  return g;
}
export { G, M, at, rbox, cyl, lathe, pipe, F, rng, ink };
