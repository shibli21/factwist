// 055: the people and the props shared by the places. Everything is built in code (no models or images).
// Sizes are toy scale (a stickman is about 1.64 m tall with a 0.6 m head). Every builder returns a group standing on
// y = 0 with its front toward +z unless it says otherwise.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, metal } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, band, lathe, pipe, rng } from '@kit/toy/parts.js';

// ---------------- people ----------------
// The volunteers in hut one (PBS: three men, 30 November 1900): young soldiers in their undershirts
export const VOLS = [
  { costume: { kind: 'plain', color: '#ece4d0', button: '#c9bda4' }, hair: 'short', hairColor: '#5a3a22', sleeves: { color: '#ece4d0', short: true } },
  { costume: { kind: 'plain', color: '#c9d2dc', button: '#f4efe2' }, hair: 'side', hairColor: '#26201c', sleeves: { color: '#c9d2dc', short: true } },
  { costume: { kind: 'plain', color: '#e2d3b0', button: '#a88a5a' }, hair: 'curly', hairColor: '#8c6239', freckles: true, sleeves: { color: '#e2d3b0', short: true } },
];
// Walter Reed, a US Army surgeon (major) with a moustache
export const REED = { costume: { kind: 'uniform', cloth: '#a8936a', shirt: '#efe6d0', tie: '#5a4a32' }, hat: 'peaked', hair: 'short', hairColor: '#4a3a2c', moustache: { style: 'walrus', color: '#4a3a2c' } };
// Carlos Finlay in 1881 (aged 48): dark suit, side whiskers, a moustache, receding hair
export const FINLAY = { costume: { kind: 'suit', jacket: '#232838', tie: '#7a2a2a', shirt: '#f4efe2' }, hair: 'balding', hairColor: '#4a3a30', sideburns: true, moustache: { style: 'walrus', color: '#4a3a30' } };
// doctors of the old belief, in white coats
export const DOCTORS = [
  { costume: { kind: 'labcoat', coat: '#efe9dc', shirt: '#f4efe2', tie: '#2c3550' }, hair: 'balding', hairColor: '#6e6a68', beard: 'full', beardColor: '#6e6a68', wrinkles: true, glasses: true },
  { costume: { kind: 'labcoat', coat: '#efe9dc', shirt: '#f4efe2', tie: '#7a2a3a' }, hair: 'side', hairColor: '#3a281c', moustache: { style: 'handlebar', color: '#3a281c' } },
];
// the experts at the 1881 conference: frock coats, beards
export const EXPERTS = [
  { costume: { kind: 'suit', jacket: '#1f2230', tie: '#f4efe2' }, hair: 'balding', hairColor: '#9a9490', beard: 'full', beardColor: '#9a9490', wrinkles: true },
  { costume: { kind: 'suit', jacket: '#3a2a2a', tie: '#c9a24a' }, hair: 'side', hairColor: '#cfc8c0', moustache: { style: 'handlebar', color: '#cfc8c0' }, wrinkles: true },
  { costume: { kind: 'suit', jacket: '#2a3a2e', tie: '#8a2a2a' }, hair: 'short', hairColor: '#26201c', beard: 'goatee', beardColor: '#26201c' },
  { costume: { kind: 'waistcoat', vest: '#5a3a5a', shirt: '#f4efe2' }, hair: 'balding', hairColor: '#5a4a3c', moustache: { style: 'chevron', color: '#5a4a3c' }, glasses: true },
  { costume: { kind: 'suit', jacket: '#2c3550', tie: '#e0c070' }, hair: 'curly', hairColor: '#6e5a48', beard: 'long', beardColor: '#6e5a48', wrinkles: true },
  { costume: { kind: 'suit', jacket: '#4a3a2a', tie: '#2c5a3a' }, hair: 'side', hairColor: '#8c8680', moustache: { style: 'pencil', color: '#8c8680' } },
];
// John Moran, a civilian clerk who volunteered; in hut two in his sleeping clothes. MORAN_SICK: the same man, flushed.
export const MORAN = { costume: { kind: 'plain', color: '#f2eee4', button: '#c9bda4' }, hair: 'side', hairColor: '#8c6239', sleeves: { color: '#f2eee4' } };
export const MORAN_SICK = { ...MORAN, blush: true, skin: '#f4b8a0' };
// the two men on the safe side of the screen in hut two
export const WELL = [
  { costume: { kind: 'plain', color: '#7a98b4', button: '#f4efe2' }, hair: 'short', hairColor: '#26201c' },
  { costume: { kind: 'waistcoat', vest: '#7a4a3a', shirt: '#efe6d0' }, hair: 'tuft', hairColor: '#b8874a', moustache: { style: 'chevron', color: '#b8874a' } },
];
// Reed's orderly who lets the mosquitoes in (army private)
export const ORDERLY = { costume: { kind: 'uniform', cloth: '#7a6a4a', shirt: '#e9e0c8', tie: '#3a3020' }, hat: 'cap', hair: 'short', hairColor: '#3a281c' };
// people of Havana
export const READER = { costume: { kind: 'suit', jacket: '#e8dcc0', tie: '#2a4a7a', shirt: '#f8f4ea' }, hat: 'bowler', moustache: { style: 'handlebar', color: '#2a201c' }, hairColor: '#2a201c' };
export const CAFE = [
  { costume: { kind: 'suit', jacket: '#f0e8d4', tie: '#a03a2a', shirt: '#f8f4ea' }, hat: 'straw', beard: 'goatee', beardColor: '#3a281c', hairColor: '#3a281c' },
  { costume: { kind: 'waistcoat', vest: '#3a5a7a', shirt: '#f4efe2' }, hair: 'balding', hairColor: '#5a4a3c', moustache: { style: 'walrus', color: '#5a4a3c' }, wrinkles: true },
  { costume: { kind: 'plain', color: '#d88a5a', button: '#f4efe2' }, hat: 'fedora', hairColor: '#26201c', moustache: { style: 'pencil', color: '#26201c' } },
];
export const WORKERS = [
  { costume: { kind: 'worker', shirt: '#6a8ab0', trousers: '#3a3a4a' }, hat: 'none', hair: 'short', hairColor: '#26201c', moustache: { style: 'chevron', color: '#26201c' } },
  { costume: { kind: 'overalls', denim: '#4a6a8a', shirt: '#e9d8b0' }, hat: 'cap', hair: 'curly', hairColor: '#3a281c' },
  { costume: { kind: 'worker', shirt: '#b0644a', trousers: '#4a3a2e' }, hat: 'flat', hairColor: '#5a3a22' },
];
// the reveal's two figures
export const SICK = { costume: { kind: 'plain', color: '#f2eee4', button: '#c9bda4' }, hair: 'short', hairColor: '#3a281c', blush: true, skin: '#f4b8a0', sleeves: { color: '#f2eee4' } };
export const HEALTHY = { costume: { kind: 'plain', color: '#3f9a92', button: '#f4efe2' }, hair: 'curly', hairColor: '#5a3a22', sleeves: { color: '#3f9a92', short: true } };

// ---------------- textures ----------------
// Linen: an off-white weave; `stained` adds grey-brown stains (plain, no blood: the script's rule)
export function linenTex(base = '#ece5d2', seed = 1, stained = true) {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 3) { c.fillStyle = 'rgba(120,100,70,0.05)'; c.fillRect(i, 0, 1, h); c.fillRect(0, i, w, 1); }
    if (stained) for (let k = 0; k < 7; k++) {
      const x = r() * w, y = r() * h, s = 14 + r() * 38;
      const gr = c.createRadialGradient(x, y, 0, x, y, s);
      gr.addColorStop(0, 'rgba(116,92,58,0.42)'); gr.addColorStop(0.6, 'rgba(126,104,70,0.22)'); gr.addColorStop(1, 'rgba(126,104,70,0)');
      c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, s, s * (0.5 + r() * 0.5), r() * 3, 0, 6.283); c.fill();
    }
  }, { repeat: [1, 1] });
}
export function towelTex(stripe = '#a83a32', seed = 1) {
  return canvasTex(128, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#efe8d8'; c.fillRect(0, 0, w, h);
    c.fillStyle = stripe; for (const y of [18, 34, h - 40, h - 24]) c.fillRect(0, y, w, 8);
    for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(120,100,70,0.08)'; c.fillRect(r() * w, r() * h, 2, 2); }
    const gr = c.createRadialGradient(w * 0.6, h * 0.55, 0, w * 0.6, h * 0.55, 40); gr.addColorStop(0, 'rgba(116,92,58,0.35)'); gr.addColorStop(1, 'rgba(116,92,58,0)');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
  });
}
export function boardsTex(base = '#9a6a42', seed = 1, n = 6) {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed), s = w / n;
    for (let i = 0; i < n; i++) {
      const col = new THREE.Color(base).multiplyScalar(0.85 + r() * 0.3);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(i * s, 0, s, h);
      c.strokeStyle = 'rgba(40,20,10,0.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke();
      for (let k = 0; k < 6; k++) { c.strokeStyle = 'rgba(60,30,10,0.12)'; c.lineWidth = 1.5; c.beginPath(); const x = i * s + r() * s; c.moveTo(x, 0); c.bezierCurveTo(x + 6, h * 0.3, x - 6, h * 0.6, x + 3, h); c.stroke(); }
    }
  });
}
export function plasterTex(base = '#e2c98e', seed = 1) {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(90,60,30,0.07)'; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); }
  });
}
export function cobbleTex(seed = 1, base = '#9a8a78') {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#5a5048'; c.fillRect(0, 0, w, h);
    const rows = 10, cols = 8, ch = h / rows, cw = w / cols;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols + 1; i++) {
      const x = i * cw + (j % 2) * cw * 0.5 - cw * 0.5, y = j * ch;
      const col = new THREE.Color(base).multiplyScalar(0.82 + r() * 0.3);
      c.fillStyle = '#' + col.getHexString();
      c.beginPath(); c.roundRect(x + 3, y + 3, cw - 6, ch - 6, 10); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.roundRect(x + 7, y + 6, cw - 22, (ch - 6) * 0.35, 8); c.fill();
    }
  }, { repeat: [1, 1] });
}
// Wire screen: a fine see-through grid on a transparent canvas
export function screenTex(cells = 48, color = 'rgba(70,74,80,0.85)') {
  return canvasTex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = color; c.lineWidth = 1.6;
    for (let i = 0; i <= cells; i++) { const p = (i * w) / cells; c.beginPath(); c.moveTo(p, 0); c.lineTo(p, h); c.moveTo(0, p); c.lineTo(w, p); c.stroke(); }
  }, { repeat: [1, 1] });
}
export const screenMat = (rep = [4, 4], color) => {
  const t = screenTex(48, color); t.repeat.set(rep[0], rep[1]);
  return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5, metalness: 0.4, side: THREE.DoubleSide, depthWrite: false });
};
// A made-up newspaper page (no real masthead)
export function paperTex() {
  return canvasTex(384, 512, (c, w, h) => {
    const r = rng(9);
    c.fillStyle = '#efe7d2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.textAlign = 'center';
    c.font = '900 46px Georgia, "Times New Roman", serif'; c.fillText('THE DAILY CABLE', w / 2, 58);
    c.fillRect(20, 72, w - 40, 4); c.fillRect(20, 80, w - 40, 1.5);
    c.font = '900 38px Georgia, serif'; c.fillText('MOSQUITOES?', w / 2, 128);
    c.font = 'italic 700 26px Georgia, serif'; c.fillText('"Silly and nonsensical"', w / 2, 164);
    c.fillStyle = 'rgba(42,36,48,0.55)';
    for (let col = 0; col < 3; col++) for (let y = 190; y < h - 20; y += 11) c.fillRect(24 + col * 116, y, 96 - r() * 20, 4);
  });
}

// ---------------- the huts ----------------
// An iron army cot: a painted frame with head and foot rails, a thin mattress, a pillow, a sheet and a blanket.
// Head at -z, foot at +z; the mattress top is at userData.top. stained: the fever patients' bedding (hut one).
export function cot({ seed = 1, stained = true, blanket = '#8f8270', frame = '#3e4a46', pillowHeap = false } = {}) {
  const g = new THREE.Group(), fr = paint(frame, { roughness: 0.4 });
  const L = 1.9, Wd = 0.86, top = 0.5;
  for (const [x, z, hh] of [[-1, -1, 1.0], [1, -1, 1.0], [-1, 1, 0.78], [1, 1, 0.78]]) {
    g.add(M(cyl(0.022, hh, 10), fr, { at: [x * Wd / 2, hh / 2, z * L / 2] }));
    g.add(M(new THREE.SphereGeometry(0.04, 12, 8), brass(0.22), { at: [x * Wd / 2, hh + 0.02, z * L / 2] }));
    g.add(M(cyl(0.03, 0.04, 10), matte('#2a2228', 0.6), { at: [x * Wd / 2, 0.02, z * L / 2] }));
  }
  for (const [z, hh] of [[-1, 1.0], [1, 0.78]]) {
    g.add(M(cyl(0.018, Wd, 8).rotateZ(Math.PI / 2), fr, { at: [0, hh - 0.04, z * L / 2] }), M(cyl(0.018, Wd, 8).rotateZ(Math.PI / 2), fr, { at: [0, top - 0.1, z * L / 2] }));
    for (let i = 1; i < 6; i++) g.add(M(cyl(0.01, hh - top + 0.06, 6), fr, { at: [-Wd / 2 + (i * Wd) / 6, (hh + top - 0.14) / 2, z * L / 2] }));
  }
  for (const s of [-1, 1]) g.add(M(cyl(0.018, L, 8).rotateX(Math.PI / 2), fr, { at: [s * Wd / 2, top - 0.1, 0] }));
  for (let i = 0; i < 5; i++) g.add(M(cyl(0.006, Wd, 6).rotateZ(Math.PI / 2), steel(0.4), { at: [0, top - 0.1, -L / 2 + 0.2 + i * 0.38] })); // springs
  const sheetM = mapped(linenTex('#ece5d2', seed, stained), 0.9);
  g.add(M(rbox(Wd - 0.04, 0.12, L - 0.06, 0.05), matte('#c9bfa6', 0.9), { at: [0, top - 0.04, 0] })); // mattress ticking
  g.add(M(rbox(Wd - 0.01, 0.025, L - 0.02, 0.012), sheetM, { at: [0, top + 0.03, 0] })); // the sheet over it
  g.add(M(rbox(0.56, 0.12, 0.3, 0.06), mapped(linenTex('#f2ecdc', seed + 5, stained), 0.85), { at: [0, top + 0.1, -L / 2 + 0.24] }));
  if (pillowHeap) g.add(M(rbox(0.58, 0.14, 0.3, 0.07), mapped(linenTex('#e8e0ca', seed + 7, stained), 0.85), { at: [0, top + 0.2, -L / 2 + 0.3], rot: [-0.7, 0, 0] }));
  const bl = mapped(linenTex(blanket, seed + 3, stained), 0.92);
  const blanketM = M(rbox(Wd + 0.04, 0.13, L * 0.55, 0.05), bl, { at: [0, top + 0.075, L * 0.2] }); // thick enough to hide the feet under it
  g.add(blanketM);
  blanketM.userData.noCollide = true; // (soft: legs lie under it)
  for (const s of [-1, 1]) g.add(M(rbox(0.02, 0.22, L * 0.55, 0.01), bl, { at: [s * (Wd / 2 + 0.03), top - 0.04, L * 0.2] })); // the blanket hangs over the sides
  g.userData.top = top + 0.045;
  g.userData.blanketMat = bl;
  return g;
}

// A rumpled heap of the patients' bedding and clothes (sheets, a blanket, a towel, a shirt)
export function linenHeap(seed = 1, { w = 0.9, d = 0.6, h = 0.32 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const mats = [mapped(linenTex('#ece5d2', seed), 0.9), mapped(linenTex('#d8cdb4', seed + 1), 0.9), mapped(linenTex('#8f8270', seed + 2), 0.92), mapped(towelTex('#a83a32', seed), 0.9), mapped(linenTex('#b8c4cc', seed + 3), 0.9)];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const sx = w * (0.35 + r() * 0.4), sz = d * (0.35 + r() * 0.4), sy = h * (0.25 + r() * 0.3);
    const m = M(new THREE.SphereGeometry(0.5, 16, 10), mats[i % mats.length], { at: [(r() - 0.5) * (w - sx), sy * 0.42 + (i / n) * h * 0.4, (r() - 0.5) * (d - sz)], rot: [r() * 0.3, r() * 3, r() * 0.3] });
    m.scale.set(sx, sy, sz);
    g.add(m);
  }
  return g;
}
// An open wooden packing box with its lid leaning against it and bedding spilling out
export function openBox(seed = 1, { s = 0.62 } = {}) {
  const g = new THREE.Group(), wood = mapped(boardsTex('#a07a4e', seed, 5), 0.8), dark = matte('#3a2a1e', 0.9);
  const t = 0.03, hh = s * 0.7;
  for (const [x, z, w, d] of [[0, s / 2 - t / 2, s, t], [0, -s / 2 + t / 2, s, t], [s / 2 - t / 2, 0, t, s], [-s / 2 + t / 2, 0, t, s]]) g.add(M(rbox(w, hh, d, 0.008), wood, { at: [x, hh / 2, z] }));
  g.add(M(rbox(s - 0.02, t, s - 0.02, 0.008), dark, { at: [0, t / 2, 0] }));
  for (const y of [0.06, hh - 0.06]) g.add(M(rbox(s + 0.012, 0.035, s + 0.012, 0.006), matte('#6a4a2e', 0.8), { at: [0, y, 0] }));
  const lid = M(rbox(s, t, s, 0.008), wood, { at: [s / 2 + 0.06, s / 2 - 0.02, 0.05], rot: [0, 0, 1.32] });
  g.add(lid);
  for (const [x, z] of [[-0.2, -0.2], [0.2, 0.2], [-0.2, 0.2], [0.2, -0.2]]) g.add(M(cyl(0.006, 0.05, 6), steel(0.3), { at: [x * s, hh + 0.01, z * s] })); // nails
  const heap = linenHeap(seed + 11, { w: s * 0.95, d: s * 0.9, h: 0.3 });
  heap.position.y = hh - 0.14;
  g.add(heap);
  return g;
}
// A pot-bellied stove with its pipe, a kettle and the glow of the fire in the grate
export function stove({ pipeH = 2.6 } = {}) {
  const g = new THREE.Group(), cast = paint('#2a2a30', { roughness: 0.35 });
  g.add(M(lathe([[0, 0.2], [0.2, 0.2], [0.27, 0.36], [0.3, 0.55], [0.27, 0.76], [0.2, 0.88], [0.14, 0.92], [0, 0.92]], 28), cast));
  for (const y of [0.22, 0.88]) g.add(M(band(y < 0.5 ? 0.21 : 0.16, 0.04, 0.012, 28), brass(0.3), { at: [0, y, 0] }));
  g.add(M(band(0.3, 0.05, 0.012, 28), steel(0.35), { at: [0, 0.55, 0] }));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; g.add(M(cyl(0.025, 0.22, 8, 0.035), cast, { at: [Math.cos(a) * 0.16, 0.1, Math.sin(a) * 0.16], rot: [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25] })); }
  g.add(M(rbox(0.22, 0.16, 0.04, 0.02), cast, { at: [0, 0.48, 0.27] })); // the door
  const fire = M(rbox(0.16, 0.1, 0.02, 0.01), glow('#ff8a3a', 3.2), { at: [0, 0.48, 0.292], cast: false });
  g.add(fire);
  for (let i = 0; i < 4; i++) g.add(M(rbox(0.012, 0.1, 0.012, 0.004), cast, { at: [-0.06 + i * 0.04, 0.48, 0.3] })); // grate bars
  g.add(M(new THREE.SphereGeometry(0.025, 10, 8), brass(0.2), { at: [0.09, 0.48, 0.3] }));
  g.add(M(cyl(0.065, pipeH, 14), iron(0.45), { at: [0, 0.92 + pipeH / 2, -0.06] }));
  g.add(M(band(0.066, 0.04, 0.01, 16), steel(0.4), { at: [0, 1.5, -0.06] }));
  const kettle = G(M(lathe([[0, 0], [0.09, 0], [0.11, 0.06], [0.08, 0.13], [0, 0.14]], 20), copper()), M(cyl(0.012, 0.1, 6), copper(), { at: [0.1, 0.09, 0], rot: [0, 0, -0.9] }), M(new THREE.TorusGeometry(0.06, 0.008, 6, 14, Math.PI), iron(), { at: [0, 0.16, 0] }));
  g.add(at(kettle, 0.08, 0.92, 0.08));
  g.userData.fire = fire;
  return g;
}
const copper = () => metal('#c9602c', 0.3);
// A brass oil lamp with a glass chimney and its flame
export function oilLamp() {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [0.08, 0], [0.09, 0.02], [0.04, 0.06], [0.035, 0.12], [0.08, 0.16], [0.085, 0.22], [0.05, 0.26], [0, 0.26]], 24), brass(0.2)));
  g.add(M(lathe([[0.03, 0.26], [0.05, 0.3], [0.055, 0.36], [0.03, 0.42], [0.032, 0.5], [0, 0.5]], 20), glass('#fff0d0', 0.35), { cast: false }));
  const flame = M(new THREE.SphereGeometry(0.02, 10, 8), glow('#ffcf6a', 4), { at: [0, 0.33, 0], cast: false });
  flame.scale.set(1, 1.8, 1);
  g.add(flame, M(cyl(0.006, 0.02, 6), brass(0.3), { at: [0.06, 0.29, 0], rot: [0, 0, Math.PI / 2] }));
  g.userData.flame = flame;
  return g;
}
// A jug in a washbasin on a stool
export function jugStand() {
  const g = new THREE.Group(), wood = paint('#6a4a30', { roughness: 0.45 });
  for (const [x, z] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) g.add(M(cyl(0.02, 0.5, 8), wood, { at: [x, 0.25, z] }));
  g.add(M(rbox(0.42, 0.04, 0.42, 0.015), wood, { at: [0, 0.52, 0] }));
  g.add(M(lathe([[0, 0], [0.12, 0.0], [0.17, 0.05], [0.19, 0.09], [0.17, 0.09], [0.14, 0.04], [0, 0.02]], 24), paint('#f4f2ec', { roughness: 0.15 }), { at: [0, 0.54, 0] }));
  g.add(M(lathe([[0, 0], [0.06, 0], [0.08, 0.08], [0.06, 0.18], [0.045, 0.22], [0.06, 0.25], [0, 0.25]], 20), paint('#e9e2d2', { roughness: 0.15 }), { at: [0, 0.56, 0] }));
  g.add(M(band(0.072, 0.02, 0.006, 20), paint('#2f6a9a'), { at: [0, 0.66, 0] }));
  return g;
}
export function bucket(color = '#5f7f8a') {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [0.13, 0], [0.16, 0.3], [0.15, 0.3], [0.12, 0.02], [0, 0.02]], 22), paint(color, { roughness: 0.35 })));
  for (const y of [0.04, 0.28]) g.add(M(band(y < 0.1 ? 0.133 : 0.157, 0.025, 0.006, 22), steel(0.35), { at: [0, y, 0] }));
  g.add(M(new THREE.TorusGeometry(0.15, 0.006, 6, 20, Math.PI), steel(0.35), { at: [0, 0.3, 0], rot: [0, 0, 0.2] }));
  return g;
}
// A wall shelf with bottles and a tin
export function shelf(seed = 1) {
  const g = new THREE.Group(), r = rng(seed), wood = paint('#7a5a3a', { roughness: 0.5 });
  g.add(M(rbox(0.9, 0.03, 0.22, 0.01), wood, { at: [0, 0, 0] }));
  for (const x of [-0.38, 0.38]) g.add(M(rbox(0.03, 0.16, 0.18, 0.01), wood, { at: [x, -0.09, -0.01] }));
  const cols = ['#3a6a4a', '#7a3a2a', '#d8c8a0', '#2a4a6a', '#9a7a3a'];
  for (let i = 0; i < 5; i++) {
    const hgt = 0.12 + r() * 0.1, x = -0.32 + i * 0.16;
    if (i === 2) g.add(M(cyl(0.05, 0.1, 16), paint('#b84a3a', { roughness: 0.3 }), { at: [x, 0.065, 0] }), M(cyl(0.052, 0.012, 16), steel(0.3), { at: [x, 0.12, 0] }));
    else g.add(M(lathe([[0, 0], [0.035, 0], [0.035, hgt * 0.7], [0.012, hgt * 0.85], [0.012, hgt], [0, hgt]], 14), glass(cols[i], 0.75), { at: [x, 0.015, 0] }), M(cyl(0.014, 0.025, 8), matte('#8a6a4a'), { at: [x, 0.015 + hgt + 0.01, 0] }));
  }
  return g;
}
// A specimen jar with a gauze cover tied on, a label, and (optionally) mosquitoes inside
export function specimenJar({ h = 0.22, r = 0.08 } = {}) {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [r, 0], [r, h * 0.85], [r * 0.8, h * 0.95], [r * 0.8, h], [0, h]], 24), glass('#d8eef4', 0.3), { cast: false }));
  g.add(M(cyl(r * 0.85, 0.012, 20), matte('#f4efe2', 0.9), { at: [0, h + 0.004, 0] }));
  g.add(M(band(r * 0.82, 0.018, 0.004, 20), matte('#8a6a4a', 0.8), { at: [0, h - 0.012, 0] }));
  g.add(M(new THREE.PlaneGeometry(r * 1.1, h * 0.3), mapped(canvasTex(96, 64, (c, w, hh) => { c.fillStyle = '#f4ecd4'; c.fillRect(0, 0, w, hh); c.strokeStyle = '#7a2a2a'; c.lineWidth = 4; c.strokeRect(3, 3, w - 6, hh - 6); c.fillStyle = 'rgba(42,36,48,0.7)'; for (const y of [22, 32, 42]) c.fillRect(16, y, w - 32 - (y % 20), 4); }), 0.7), { at: [0, h * 0.45, r + 0.002], cast: false }));
  return g;
}

// ---------------- the mosquito ----------------
// Aedes aegypti, the yellow fever mosquito: black with white bands, a white lyre on the thorax, white-banded legs,
// big dark eyes, a long proboscis. Body along +z (head forward), standing on its six legs at y = 0 when landed.
// S: scale (S = 1 is a body about 0.55 m long, head to tail). detail: false for the little ones in a swarm.
// Returns the group with userData: wings [L, R], abdomen (a group, for the x-ray), tip (the proboscis tip, local).
export function mosquito({ S = 1, detail = true } = {}) {
  const g = new THREE.Group(), body = new THREE.Group();
  g.add(body);
  const blk = paint('#1d1a22', { roughness: 0.22 }), wht = paint('#f4f2ec', { roughness: 0.25 });
  const legM = paint('#26222a', { roughness: 0.3 });
  const sp = (r, mat, p, sc = [1, 1, 1]) => { const m = M(new THREE.SphereGeometry(r, detail ? 20 : 10, detail ? 14 : 8), mat, { at: p }); m.scale.set(...sc); return m; };
  // thorax, humped, with the white lyre on its back
  const TH = [0, 0.2, 0.02];
  body.add(sp(0.085, blk, TH, [0.85, 0.95, 1.1]));
  if (detail) {
    for (const s of [-1, 1]) body.add(M(pipe([[s * 0.035, 0.27, 0.08], [s * 0.055, 0.28, 0.03], [s * 0.04, 0.275, -0.04], [s * 0.015, 0.26, -0.07]], 0.007, 12), wht));
    body.add(M(pipe([[0, 0.283, 0.06], [0, 0.288, -0.03]], 0.005, 6), wht));
  }
  // head with two big eyes, the palps and the proboscis
  const HD = [0, 0.19, 0.13];
  body.add(sp(0.045, blk, HD));
  for (const s of [-1, 1]) body.add(sp(0.032, paint('#3a1c22', { roughness: 0.12 }), [HD[0] + s * 0.03, HD[1] + 0.01, HD[2] + 0.015]));
  const tip = [0, 0.04, 0.42];
  body.add(M(pipe([[0, 0.17, 0.16], [0, 0.14, 0.26], [0, 0.09, 0.36], tip], 0.006, 12), blk));
  if (detail) {
    for (const s of [-1, 1]) {
      body.add(M(pipe([[s * 0.012, 0.18, 0.16], [s * 0.016, 0.16, 0.21], [s * 0.016, 0.145, 0.24]], 0.007, 8), blk), sp(0.008, wht, [s * 0.016, 0.145, 0.24]));
      // feathery antennae
      const a0 = [s * 0.02, 0.215, 0.165], a1 = [s * 0.06, 0.29, 0.25];
      body.add(M(pipe([a0, a1], 0.004, 6), blk));
      for (let k = 1; k < 6; k++) { const u = k / 6, p = a0.map((v, i) => v + (a1[i] - v) * u); for (const q of [-1, 1]) body.add(M(pipe([p, [p[0] + q * 0.02, p[1] + 0.012, p[2] - 0.006]], 0.0018, 3), blk)); }
    }
  }
  // the abdomen: eight segments tapering back, each with a white band at its front edge
  const ab = new THREE.Group();
  body.add(ab);
  const segN = detail ? 8 : 4;
  for (let i = 0; i < segN; i++) {
    const u = i / segN, z = -0.08 - u * 0.3, rr = 0.05 * (1 - u * 0.55);
    ab.add(sp(rr, blk, [0, 0.2 - u * 0.06, z], [1, 0.9, 1.15 * 0.3 / segN / rr * 1.25]));
    if (detail) ab.add(M(band(rr * 0.98, 0.012, 0.004, 20).rotateX(Math.PI / 2), wht, { at: [0, 0.2 - u * 0.06, z + 0.018] }));
  }
  // wings: long glassy blades with veins, laid back over the abdomen
  const veinTex = canvasTex(64, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = 'rgba(220,235,245,0.32)'; c.beginPath(); c.ellipse(w / 2, h / 2, w * 0.46, h * 0.49, 0, 0, 6.283); c.fill();
    c.strokeStyle = 'rgba(40,40,50,0.7)'; c.lineWidth = 2;
    for (const x of [0.3, 0.45, 0.6, 0.72]) { c.beginPath(); c.moveTo(w / 2, h * 0.02); c.quadraticCurveTo(w * x, h * 0.5, w * x, h * 0.96); c.stroke(); }
    c.beginPath(); c.ellipse(w / 2, h / 2, w * 0.46, h * 0.49, 0, 0, 6.283); c.stroke();
  });
  const wingM = new THREE.MeshPhysicalMaterial({ map: veinTex, transparent: true, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const wings = [-1, 1].map((s) => {
    const hinge = new THREE.Group();
    hinge.position.set(s * 0.04, 0.27, 0.03);
    const blade = M(new THREE.PlaneGeometry(0.09, 0.4), wingM, { at: [0, 0, -0.2], rot: [-Math.PI / 2, 0, 0], cast: false });
    hinge.add(blade);
    hinge.rotation.set(0.08, s * 0.18, s * 0.12);
    hinge.userData.s = s;
    body.add(hinge);
    if (detail) body.add(M(pipe([[s * 0.04, 0.25, -0.03], [s * 0.05, 0.27, -0.07]], 0.003, 4), blk), sp(0.008, wht, [s * 0.05, 0.27, -0.07])); // halteres
    return hinge;
  });
  // six legs: femur up and out, tibia down, tarsus to the ground; white bands at the joints
  const legs = [];
  for (const s of [-1, 1]) for (const [k, z0, zf] of [[0, 0.06, 0.32], [1, 0.02, 0.02], [2, -0.02, -0.34]]) {
    const hip = [s * 0.04, 0.15, z0], knee = [s * 0.2, 0.3, (z0 + zf) * 0.55], ankle = [s * 0.3, 0.1, zf * 0.92], foot = [s * 0.36, 0.0, zf];
    const pts = [hip, knee, ankle, foot];
    for (let i = 0; i < 3; i++) body.add(M(pipe([pts[i], pts[i + 1]], 0.008 * (1 - i * 0.2), 4), legM));
    if (detail) for (const p of [knee, ankle]) body.add(M(band(0.011, 0.02, 0.003, 10).rotateZ(Math.PI / 2), wht, { at: p }));
    legs.push(pts);
  }
  g.scale.setScalar(S);
  g.traverse((o) => { if (o.isMesh) o.userData.noCollide = o.userData.noOcclude = true; }); // (an insect: hands and legs do not meet it)
  g.userData = { wings, abdomen: ab, tip: new THREE.Vector3(...tip), body };
  return g;
}
// Wings beat while flying (a pure function of t). flying: 0..1
export function flap(mq, t, flying = 1, seed = 0) {
  for (const w of mq.userData.wings) {
    const s = w.userData.s, a = flying * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 9.7 + seed));
    w.rotation.set(0.08 - flying * 0.1, s * (0.18 + 1.05 * a), s * (0.12 + 0.5 * a));
  }
}

// ---------------- the camp ----------------
// An army wall tent: canvas walls, a ridge roof, the front flaps tied back, guy ropes to pegs
export function tent({ w = 2.8, d = 3.4, wall = 1.3, ridge = 2.5, seed = 1, canvas = '#ece3cc' } = {}) {
  const g = new THREE.Group(), cv = mapped(linenTex(canvas, seed, false), 0.95), dark = matte('#3a3226', 0.95);
  const box = (sx, sy, sz, p, m = cv) => M(new THREE.BoxGeometry(sx, sy, sz), m, { at: p });
  g.add(box(0.03, wall, d, [-w / 2, wall / 2, 0]), box(0.03, wall, d, [w / 2, wall / 2, 0]), box(w, wall, 0.03, [0, wall / 2, -d / 2]));
  const slope = Math.hypot(w / 2, ridge - wall), ang = Math.atan2(ridge - wall, w / 2);
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(slope + 0.14, 0.03, d + 0.2), cv, { at: [s * w / 4, (wall + ridge) / 2, 0], rot: [0, 0, -s * ang] }));
  // the gable ends (triangles) and the dark doorway with the flaps tied back
  const tri = new THREE.Shape([new THREE.Vector2(-w / 2, wall), new THREE.Vector2(w / 2, wall), new THREE.Vector2(0, ridge)]);
  for (const z of [-d / 2, d / 2]) g.add(M(new THREE.ShapeGeometry(tri), cv, { at: [0, 0, z], cast: false }));
  g.add(box(w * 0.42, wall + 0.25, 0.02, [0, (wall + 0.25) / 2, d / 2 + 0.005], dark));
  for (const s of [-1, 1]) g.add(box(w * 0.3, wall + 0.1, 0.03, [s * w * 0.34, (wall + 0.1) / 2, d / 2 + 0.02]), box(w * 0.08, 0.06, 0.05, [s * w * 0.3, wall * 0.62, d / 2 + 0.04], matte('#8a6a3a')));
  g.add(M(cyl(0.035, ridge + 0.2, 8), paint('#6a4a2e', { roughness: 0.5 }), { at: [0, (ridge + 0.2) / 2, d / 2 + 0.06] }));
  g.add(M(cyl(0.035, ridge + 0.2, 8), paint('#6a4a2e', { roughness: 0.5 }), { at: [0, (ridge + 0.2) / 2, -d / 2 - 0.06] }));
  const rope = matte('#cdbf9a', 0.8), peg = matte('#7a5a3a', 0.8);
  for (const s of [-1, 1]) for (const z of [-d * 0.35, 0, d * 0.35]) {
    const a = [s * w / 2, wall, z], b = [s * (w / 2 + 1.0), 0.05, z];
    g.add(M(pipe([a, b], 0.008, 4), rope), M(cyl(0.02, 0.18, 6), peg, { at: [b[0], 0.05, z], rot: [0, 0, s * 0.4] }));
  }
  return g;
}
// A folding camp chair (wood and canvas); the seat top is at userData.seat
export function campChair() {
  const g = new THREE.Group(), wood = paint('#7a5232', { roughness: 0.45 }), cv = matte('#4a5a3a', 0.85);
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.04, 0.6, 0.04, 0.01), wood, { at: [s * 0.24, 0.26, 0.02], rot: [0.55, 0, 0] }), M(rbox(0.04, 0.6, 0.04, 0.01), wood, { at: [s * 0.24, 0.26, 0.02], rot: [-0.55, 0, 0] }));
    g.add(M(rbox(0.04, 0.5, 0.04, 0.01), wood, { at: [s * 0.24, 0.68, -0.22], rot: [-0.12, 0, 0] }));
    g.add(M(rbox(0.05, 0.04, 0.5, 0.01), wood, { at: [s * 0.24, 0.45, 0.0] }));
    g.add(M(new THREE.SphereGeometry(0.022, 10, 8), brass(0.25), { at: [s * 0.265, 0.26, 0.02] }));
  }
  g.add(M(rbox(0.46, 0.02, 0.44, 0.01), cv, { at: [0, 0.45, 0.0] }), M(rbox(0.46, 0.28, 0.02, 0.01), cv, { at: [0, 0.76, -0.25], rot: [-0.12, 0, 0] }));
  g.userData.seat = 0.46;
  return g;
}
// A doctor's bag: brown leather, brass clasp and handle
export function doctorsBag() {
  const g = new THREE.Group(), lea = paint('#5a3220', { roughness: 0.4 });
  g.add(M(rbox(0.36, 0.2, 0.16, 0.06), lea, { at: [0, 0.1, 0] }), M(cyl(0.08, 0.36, 16).rotateZ(Math.PI / 2), lea, { at: [0, 0.2, 0] }));
  g.add(M(rbox(0.38, 0.02, 0.03, 0.005), brass(0.2), { at: [0, 0.25, 0] }), M(rbox(0.05, 0.04, 0.02, 0.005), brass(0.2), { at: [0, 0.2, 0.085] }));
  g.add(M(new THREE.TorusGeometry(0.07, 0.012, 6, 14, Math.PI), matte('#3a2014', 0.6), { at: [0, 0.27, 0] }));
  return g;
}
// A small plank hut (Camp Lazear's two buildings). Its door is in the +z wall; screened: wire screens on the windows.
export function hutExterior({ w = 4.2, d = 4.8, h = 2.5, color = '#a8865a', roof = '#5a5048', screened = false, label = '1', seed = 1, open = false } = {}) {
  const g = new THREE.Group(), wt = boardsTex(color, seed, 8); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(w / 1.2, 1.4);
  const wall = mapped(wt, 0.8), trim = paint('#efe6d0', { roughness: 0.45 }), dk = matte('#2a2420', 0.95);
  g.add(M(new THREE.BoxGeometry(w, h, d), wall, { at: [0, h / 2 + 0.25, 0] }));
  g.add(M(rbox(w + 0.1, 0.28, d + 0.1, 0.02), matte('#8a7a6a', 0.9), { at: [0, 0.14, 0] })); // the plinth
  const pitch = 0.5, run = w / 2 + 0.3, len = run / Math.cos(pitch);
  for (const s of [-1, 1]) g.add(M(rbox(len, 0.06, d + 0.5, 0.02), paint(roof, { roughness: 0.6 }), { at: [s * run / 2, h + 0.25 + Math.tan(pitch) * run / 2 - 0.02, 0], rot: [0, 0, -s * pitch] }));
  const tri = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, Math.tan(pitch) * w / 2)]);
  for (const z of [-d / 2, d / 2]) g.add(M(new THREE.ShapeGeometry(tri), wall, { at: [0, h + 0.25, z + (z > 0 ? 0.001 : -0.001)], rot: [0, z > 0 ? 0 : Math.PI, 0], cast: false }));
  // door with a frame and two steps
  if (open) { // a dark doorway, the leaf swung back against the wall
    g.add(M(new THREE.PlaneGeometry(0.9, 2.0), matte('#1e1a18', 0.95), { at: [0, 1.25, d / 2 + 0.004], cast: false }));
    g.add(M(rbox(0.9, 2.0, 0.05, 0.01), paint('#6a4a30', { roughness: 0.5 }), { at: [-0.5 - 0.42, 1.25, d / 2 + 0.33], rot: [0, -1.25, 0] }));
  } else g.add(M(rbox(0.9, 2.0, 0.05, 0.01), paint('#6a4a30', { roughness: 0.5 }), { at: [0, 1.25, d / 2 + 0.03] }));
  g.add(M(rbox(1.1, 0.1, 0.08, 0.01), trim, { at: [0, 2.3, d / 2 + 0.04] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.08, 2.05, 0.08, 0.01), trim, { at: [s * 0.5, 1.27, d / 2 + 0.04] }));
  if (!open) g.add(M(new THREE.SphereGeometry(0.035, 10, 8), brass(0.2), { at: [0.32, 1.2, d / 2 + 0.07] }));
  g.add(M(rbox(1.2, 0.12, 0.5, 0.02), paint('#7a5a3a', { roughness: 0.6 }), { at: [0, 0.18, d / 2 + 0.3] }));
  // windows
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.05, 0.8, 0.7, 0.01), screened ? screenMat([2, 2], 'rgba(40,44,50,0.9)') : dk, { at: [s * (w / 2 + 0.01), 1.6, -0.6] }));
    g.add(M(rbox(0.08, 0.9, 0.08, 0.01), trim, { at: [s * (w / 2 + 0.03), 1.6, -0.97] }), M(rbox(0.08, 0.9, 0.08, 0.01), trim, { at: [s * (w / 2 + 0.03), 1.6, -0.23] }), M(rbox(0.1, 0.08, 0.84, 0.01), trim, { at: [s * (w / 2 + 0.04), 1.17, -0.6] }));
    if (screened) g.add(M(rbox(0.02, 0.8, 0.7, 0.01), dk, { at: [s * (w / 2 - 0.02), 1.6, -0.6] }));
  }
  // the number board over the door
  g.add(M(new THREE.PlaneGeometry(0.9, 0.38), mapped(canvasTex(256, 108, (c, W, H) => { c.fillStyle = '#efe6d0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2430'; c.lineWidth = 6; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = '#2a2430'; c.font = '900 64px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('No. ' + label, W / 2, H / 2 + 4); }), 0.6), { at: [0, 2.58, d / 2 + 0.03], cast: false }));
  // a rain barrel at the corner
  const bar = G(M(lathe([[0, 0], [0.24, 0], [0.28, 0.35], [0.24, 0.7], [0, 0.7]], 20), mapped(boardsTex('#8a6a42', seed + 4, 10), 0.7)));
  for (const y of [0.1, 0.6]) bar.add(M(band(0.265, 0.03, 0.008, 20), iron(), { at: [0, y, 0] }));
  g.add(at(bar, w / 2 - 0.35, 0.28, d / 2 + 0.45));
  g.userData = { w, d, h, door: [0, 0.25, d / 2] };
  return g;
}

// ---------------- Havana ----------------
// A colonial house front: pastel plaster, tall shuttered doorways with arches, an iron balcony, a cornice.
// Its face is at z = 0, facing +z.
export function havanaFront({ w = 8, h = 8, color = '#e9b8a0', shutter = '#3a8a7a', seed = 1, balcony = true, doorX = null } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const tex = plasterTex(color, seed); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(w / 3, h / 3);
  g.add(M(new THREE.BoxGeometry(w, h, 1.0), mapped(tex, 0.9), { at: [0, h / 2, -0.5] }));
  const trim = matte('#f6efe0', 0.7), sh = paint(shutter, { roughness: 0.45 }), dark = matte('#2a2228', 0.95);
  g.add(M(rbox(w + 0.3, 0.4, 0.4, 0.05), trim, { at: [0, h - 0.2, 0.1] }), M(rbox(w + 0.1, 0.16, 0.2, 0.04), trim, { at: [0, 4.0, 0.06] }));
  g.add(M(rbox(w, 0.6, 0.1, 0.03), matte(new THREE.Color(color).multiplyScalar(0.78).getStyle(), 0.9), { at: [0, 0.3, 0.03] }));
  const n = Math.max(2, Math.round(w / 2.4));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * (w / n);
    // ground floor: a tall doorway with an arch and open shutters
    g.add(M(rbox(1.1, 2.7, 0.06, 0.02), dark, { at: [x, 1.55, 0.01] }));
    g.add(M(new THREE.CircleGeometry(0.55, 20, 0, Math.PI), dark, { at: [x, 2.9, 0.012], cast: false }));
    g.add(M(new THREE.TorusGeometry(0.62, 0.07, 8, 20, Math.PI), trim, { at: [x, 2.9, 0.05] }));
    for (const s of [-1, 1]) g.add(M(rbox(0.12, 2.9, 0.12, 0.02), trim, { at: [x + s * 0.62, 1.45, 0.05] }));
    if (r() < 0.8) for (const s of [-1, 1]) g.add(M(rbox(0.5, 2.5, 0.05, 0.02), sh, { at: [x + s * 0.92, 1.45, 0.06] }));
    // upper floor: a window with shutters and a small balcony
    const y = 5.8;
    g.add(M(rbox(0.9, 1.7, 0.06, 0.02), dark, { at: [x, y, 0.01] }), M(rbox(1.1, 0.14, 0.18, 0.02), trim, { at: [x, y + 0.95, 0.08] }));
    for (const s of [-1, 1]) g.add(M(rbox(0.42, 1.6, 0.05, 0.02), sh, { at: [x + s * 0.68, y, 0.06] }));
    if (balcony) {
      g.add(M(rbox(1.5, 0.08, 0.6, 0.02), trim, { at: [x, y - 0.9, 0.3] }));
      for (let k = 0; k <= 8; k++) g.add(M(cyl(0.012, 0.75, 6), iron(), { at: [x - 0.72 + k * 0.18, y - 0.48, 0.58] }));
      g.add(M(cyl(0.02, 1.5, 6).rotateZ(Math.PI / 2), iron(), { at: [x, y - 0.1, 0.58] }));
      if (r() < 0.6) g.add(M(lathe([[0, 0], [0.12, 0], [0.15, 0.2], [0, 0.2]], 14), paint('#b8603a', { roughness: 0.5 }), { at: [x + 0.5, y - 0.86, 0.32] }), M(new THREE.SphereGeometry(0.18, 10, 8), matte('#4a7a3a', 0.8), { at: [x + 0.5, y - 0.56, 0.32] }));
    }
  }
  return g;
}
// A palm tree, about h tall: a curved ringed trunk, ten fronds, coconuts
export function palm(h = 7, seed = 1) {
  const g = new THREE.Group(), r = rng(seed), lean = (r() - 0.5) * 0.5;
  const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([lean * u * u * 2, u * h, 0]); }
  g.add(M(pipe(pts, 0.16, 16, 8), paint('#8a7258', { roughness: 0.7 })));
  for (let i = 1; i < 14; i++) { const u = i / 14; g.add(M(band(0.165 - u * 0.02, 0.05, 0.015, 12), matte('#6a5642', 0.8), { at: [lean * u * u * 2, u * h, 0] })); }
  const top = [lean * 2, h, 0], leaf = paint('#4f8a3a', { roughness: 0.4 }), leaf2 = paint('#6a9a42', { roughness: 0.4 });
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + r() * 0.3, L = 2.4 + r() * 0.8, droop = 0.6 + r() * 0.5;
    const fp = []; for (let i = 0; i <= 6; i++) { const u = i / 6; fp.push([top[0] + Math.cos(a) * L * u, top[1] + 0.5 * u - droop * u * u * L * 0.5, top[2] + Math.sin(a) * L * u]); }
    g.add(M(pipe(fp, 0.03, 10, 4), k % 2 ? leaf : leaf2));
    for (let i = 1; i < 6; i++) {
      const p = fp[i], u = i / 6, wl = 0.5 * (1 - u * 0.6);
      for (const s of [-1, 1]) g.add(M(rbox(wl, 0.012, 0.1, 0.004), k % 2 ? leaf : leaf2, { at: [p[0] - Math.sin(a) * s * wl * 0.45, p[1] - 0.05, p[2] + Math.cos(a) * s * wl * 0.45], rot: [0, -a + s * Math.PI / 2 + Math.PI / 2, s * 0.4] }));
    }
  }
  for (let k = 0; k < 3; k++) g.add(M(new THREE.SphereGeometry(0.13, 12, 10), paint('#6a5a2a', { roughness: 0.5 }), { at: [top[0] + Math.cos(k * 2) * 0.18, h - 0.2, Math.sin(k * 2) * 0.18] }));
  return g;
}
// A water barrel (oak staves, iron hoops); its lid is separate (barrelLid)
export function barrel({ h = 0.9, r = 0.32, seed = 1 } = {}) {
  const g = new THREE.Group();
  const st = boardsTex('#8a6238', seed, 12); st.wrapS = THREE.RepeatWrapping;
  g.add(M(lathe([[0, 0.02], [r * 0.86, 0.0], [r, h * 0.5], [r * 0.86, h], [r * 0.8, h], [r * 0.78, h * 0.94], [0, h * 0.94]], 24), mapped(st, 0.6)));
  for (const y of [0.08, 0.3, h - 0.3, h - 0.08]) { const rr = r * (0.86 + 0.14 * Math.sin((y / h) * Math.PI)); g.add(M(band(rr + 0.004, 0.035, 0.008, 24), iron(0.4), { at: [0, y, 0] })); }
  g.add(M(new THREE.CircleGeometry(r * 0.78, 24), new THREE.MeshPhysicalMaterial({ color: '#4a6a72', roughness: 0.05, clearcoat: 1 }), { at: [0, h * 0.86, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.userData = { h, r };
  return g;
}
export function barrelLid(r = 0.3) {
  const g = new THREE.Group(), w = mapped(boardsTex('#9a7448', 5, 6), 0.6);
  g.add(M(cyl(r, 0.04, 24), w, { at: [0, 0.02, 0] }));
  g.add(M(rbox(0.2, 0.04, 0.05, 0.01), paint('#5a3a22'), { at: [0, 0.06, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(r * 1.6, 0.012, 0.05, 0.004), iron(), { at: [0, 0.045, s * r * 0.45] }));
  return g;
}
// A round café table with a marble top on an iron stand, two cups and a bottle
export function cafeTable() {
  const g = new THREE.Group();
  g.add(M(cyl(0.38, 0.04, 28), paint('#ece8e0', { roughness: 0.12 }), { at: [0, 0.74, 0] }), M(band(0.385, 0.03, 0.006, 28), brass(0.25), { at: [0, 0.74, 0] }));
  g.add(M(cyl(0.03, 0.7, 10), iron(), { at: [0, 0.37, 0] }), M(cyl(0.22, 0.03, 18), iron(), { at: [0, 0.02, 0] }));
  for (const [x, z] of [[0.15, 0.1], [-0.12, -0.12]]) g.add(M(lathe([[0, 0], [0.04, 0], [0.05, 0.08], [0.046, 0.08], [0.036, 0.006], [0, 0.006]], 16), paint('#f4f2ec', { roughness: 0.15 }), { at: [x, 0.76, z] }), M(cyl(0.07, 0.008, 16), paint('#f4f2ec', { roughness: 0.15 }), { at: [x, 0.764, z] }));
  g.add(M(lathe([[0, 0], [0.04, 0], [0.04, 0.16], [0.014, 0.21], [0.014, 0.26], [0, 0.26]], 14), glass('#3a6a3a', 0.8), { at: [-0.05, 0.76, 0.16] }));
  g.userData.top = 0.76;
  return g;
}
// A folded newspaper held open
export function newspaper() {
  const g = new THREE.Group(), m = mapped(paperTex(), 0.85, { side: THREE.DoubleSide });
  const a = M(new THREE.PlaneGeometry(0.34, 0.46), m, { at: [0, 0, 0], cast: false });
  g.add(a);
  g.add(M(new THREE.PlaneGeometry(0.34, 0.46), matte('#e6dcc4', 0.85, { side: THREE.DoubleSide }), { at: [-0.0, 0, -0.004], cast: false }));
  return g;
}
// The 12-day dial: a brass-rimmed face with twelve marks and a hand on a stand. hand: the group to turn (rotation.z)
export function dayDial({ r = 0.42 } = {}) {
  const g = new THREE.Group();
  const face = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#f4ecd4'; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 6.283); c.fill();
    c.strokeStyle = '#2a2430'; c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283 - Math.PI / 2, x = w / 2 + Math.cos(a) * w * 0.4, y = h / 2 + Math.sin(a) * h * 0.4;
      c.font = '900 52px Georgia, serif'; c.fillText(String(i + 1), x, y);
      c.lineWidth = 8; c.beginPath(); c.moveTo(w / 2 + Math.cos(a + 0.26) * w * 0.47, h / 2 + Math.sin(a + 0.26) * h * 0.47); c.lineTo(w / 2 + Math.cos(a + 0.26) * w * 0.49, h / 2 + Math.sin(a + 0.26) * h * 0.49); c.stroke();
    }
    c.font = '900 40px Georgia, serif'; c.fillText('DAYS', w / 2, h * 0.68);
  });
  const dial = new THREE.Group();
  dial.position.y = 1.55;
  g.add(dial);
  dial.add(M(new THREE.CircleGeometry(r, 48), mapped(face, 0.4), { cast: false }));
  dial.add(M(new THREE.TorusGeometry(r, 0.035, 10, 48), brass(0.2)));
  dial.add(M(cyl(r * 0.98, 0.04, 40).rotateX(Math.PI / 2), paint('#2a2430', { roughness: 0.3 }), { at: [0, 0, -0.03] }));
  const hand = new THREE.Group();
  hand.position.z = 0.02;
  hand.add(M(rbox(0.035, r * 0.8, 0.012, 0.006), paint('#b03a2a', { roughness: 0.25 }), { at: [0, r * 0.36, 0] }), M(cyl(0.04, 0.03, 16).rotateX(Math.PI / 2), brass(0.2)));
  dial.add(hand);
  g.add(M(cyl(0.035, 1.55 - r, 10), brass(0.25), { at: [0, (1.55 - r) / 2, -0.03] }), M(cyl(0.22, 0.05, 24), paint('#2a2430', { roughness: 0.3 }), { at: [0, 0.025, -0.03] }));
  g.userData.hand = hand;
  return g;
}
