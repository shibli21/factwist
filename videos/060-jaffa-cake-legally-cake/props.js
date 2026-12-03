// 060 props: the people and the objects the places share.
//   people looks   OFFICER (the tax officer), REP (McVitie's counsel), BAKER, CHAIR (the tribunal chair), MEMBER_A/B,
//                  ASSISTANT (the shop)
//   jaffa()        a Jaffa Cake as a plain toy (sponge disc, orange jam disc, chocolate dome with a criss-cross top);
//                  half: 'back' gives the back half with its cut face (the layers) on z = 0, facing +z
//   evidenceCart() the trolley the giant cake rides in on: a silver tray with a doily, a saucer, an evidence tag
//   roomShell()    a room open at the front, holes in the back wall for windows and doors (after 058's)
//   shop, office, bakery and reveal pieces below
// No packaging art, no brand marks: the words name McVitie's, the picture never does.
// Everything is built once; the places move it as a pure function of time.
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, signTex, plankTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const sm = (x) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const FONT = 'Poppins, "Arial Black", sans-serif';

// ---- the people ----
export const OFFICER = { costume: { kind: 'suit', jacket: '#5e6470', shirt: '#eef0f4', tie: '#2f4a7a' }, hair: 'balding', hairColor: '#6a5a4c', glasses: true, moustache: { style: 'chevron', color: '#5a4a3c' } };
export const REP = { costume: { kind: 'suit', jacket: '#2c3e66', shirt: '#f4efe6', tie: '#c44140', square: '#f0b83a' }, hair: 'side', hairColor: '#6a3e22' };
export const BAKER = { costume: { kind: 'labcoat', coat: '#f6f3ec', shirt: '#e9c46a', tie: '#c4622c' }, hat: 'cap', hatOpt: { color: '#f6f3ec' }, hair: 'short', hairColor: '#3a2a20', shoes: '#f0ece4' };
export const CHAIR = { costume: { kind: 'suit', jacket: '#33343c', shirt: '#f4f1ea', tie: '#7a2a3a' }, hair: 'balding', hairColor: '#e0dcd4', glasses: true, wrinkles: true };
export const MEMBER_A = { costume: { kind: 'suit', jacket: '#4a5a4a', shirt: '#eef0e6', tie: '#c4a040' }, hair: 'short', hairColor: '#8a7a6a', wrinkles: true };
export const MEMBER_B = { costume: { kind: 'dress', color: '#5a4a7a', cardigan: '#2f4a6a' }, hair: 'bun', hairColor: '#4a3428', glasses: true };
export const ASSISTANT = { costume: { kind: 'overalls', denim: '#2e7d5a', shirt: '#f2e6cc' }, hair: 'bun', hairColor: '#7a4a2a' };

// ink on a held prop's meshes (the house rule: what a stickman holds carries the ink line)
export const inked = (g, thick = 0.008) => { g.traverse((o) => { if (o.isMesh && !o.userData.hull && !o.userData.noInk) ink(o, thick); }); return g; };

// ---- the Jaffa Cake ----
const crumbTex = (base = '#e7b25e', seed = 1, dots = '#c98f3e') => canvasTex(256, 256, (c, w, h) => {
  const r = rng(seed);
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const x = r() * w, y = r() * h, s = 1 + r() * 4;
    c.fillStyle = r() < 0.6 ? dots : '#f4cf86';
    c.globalAlpha = 0.35 + r() * 0.4;
    c.beginPath(); c.ellipse(x, y, s, s * (0.6 + r() * 0.5), r() * 3, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
});
const chocTex = (stale) => canvasTex(512, 256, (c, w, h) => {
  c.fillStyle = stale ? '#5a4234' : '#3a2016'; c.fillRect(0, 0, w, h);
  // the criss-cross set into the top of the chocolate (a lattice of shallow grooves)
  c.strokeStyle = stale ? '#6e5444' : '#24120c'; c.lineWidth = 7;
  for (let i = -16; i < 32; i++) {
    c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + h * 1.2, h); c.stroke();
    c.beginPath(); c.moveTo(i * 32, h); c.lineTo(i * 32 + h * 1.2, 0); c.stroke();
  }
  if (stale) { c.fillStyle = 'rgba(214,200,180,0.35)'; for (let i = 0; i < 300; i++) c.fillRect((i * 97) % w, (i * 53) % h, 6, 3); }
});
const MATS = {};
const jaffaMats = (stale) => MATS[stale ? 's' : 'f'] || (MATS[stale ? 's' : 'f'] = {
  sponge: new THREE.MeshStandardMaterial({ map: crumbTex(stale ? '#c99a52' : '#e7b25e', 3, stale ? '#a8783a' : '#c98f3e'), roughness: 0.9 }),
  cut: new THREE.MeshStandardMaterial({ map: crumbTex(stale ? '#dcb56a' : '#f1c878', 5, stale ? '#b88a46' : '#d9a54c'), roughness: 0.95, side: THREE.DoubleSide }),
  jam: new THREE.MeshPhysicalMaterial({ color: stale ? '#c4561a' : '#f0661a', roughness: stale ? 0.5 : 0.18, clearcoat: stale ? 0.2 : 1, side: THREE.DoubleSide }),
  choc: new THREE.MeshPhysicalMaterial({ map: chocTex(stale), roughness: stale ? 0.7 : 0.28, clearcoat: stale ? 0.05 : 0.9, clearcoatRoughness: 0.15 }),
  chocCut: new THREE.MeshStandardMaterial({ color: stale ? '#4a3428' : '#2e1810', roughness: 0.6, side: THREE.DoubleSide }),
});
// r: the radius. Sponge 0.22 r thick, jam disc 0.8 r wide and 0.08 r thick, a chocolate dome 0.86 r wide, 0.24 r high.
// half: null (whole) or 'back' (the half at z < 0, its cut face on z = 0 facing +z).
export function jaffa(r = 0.055, { half = null, stale = false } = {}) {
  const g = new THREE.Group(), m = jaffaMats(stale);
  const hs = 0.22 * r, rj = 0.8 * r, hj = 0.08 * r, rc = 0.86 * r, hc = 0.24 * r;
  const th0 = half ? Math.PI / 2 : 0, thL = half ? Math.PI : TAU;
  // sponge: a disc with a soft rounded edge (lathe), golden crumb
  const sp = new THREE.LatheGeometry([[0.001, 0], [r * 0.93, 0], [r, hs * 0.3], [r, hs * 0.7], [r * 0.95, hs], [0.001, hs]].map(([a, b]) => new THREE.Vector2(a, b)), 40, th0, thL);
  g.add(M(sp, m.sponge));
  g.add(M(new THREE.CylinderGeometry(rj, rj, hj, 40, 1, false, th0, thL), m.jam, { at: [0, hs + hj / 2, 0] }));
  const dome = new THREE.SphereGeometry(rc, 40, 10, half ? Math.PI : 0, thL, 0, Math.PI / 2);
  dome.scale(1, hc / rc, 1);
  g.add(M(dome, m.choc, { at: [0, hs, 0] }));
  if (half) {
    // the cut face, on z = 0: the chocolate cap behind, the sponge band and the jam band in front of it
    const cap = new THREE.Shape();
    cap.moveTo(-rc, 0);
    for (let i = 0; i <= 24; i++) { const a = Math.PI - (i / 24) * Math.PI; cap.lineTo(Math.cos(a) * rc, Math.sin(a) * hc); }
    g.add(M(new THREE.ShapeGeometry(cap), m.chocCut, { at: [0, hs, 0.0003], cast: false }));
    g.add(M(new THREE.PlaneGeometry(2 * r * 0.97, hs), m.cut, { at: [0, hs / 2, 0.001], cast: false }));
    g.add(M(new THREE.PlaneGeometry(2 * rj, hj), m.jam, { at: [0, hs + hj / 2, 0.0012], cast: false }));
  }
  g.userData.h = hs + hc;
  return g;
}

// ---- tableware ----
export function silverTray(r = 0.42) {
  const g = new THREE.Group();
  g.add(M(lathe([[0.001, 0], [r * 0.9, 0], [r, 0.02], [r * 1.02, 0.03], [r, 0.035], [r * 0.9, 0.012], [0.001, 0.012]], 64), metal('#d6d9de', 0.14)));
  g.add(M(new THREE.TorusGeometry(r * 1.0, 0.008, 6, 64), metal('#e6e8ea', 0.1), { at: [0, 0.031, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.05, 0.008, 6, 16, Math.PI), metal('#d6d9de', 0.14), { at: [s * (r + 0.035), 0.03, 0], rot: [Math.PI / 2, 0, s * Math.PI / 2] }));
  // a paper doily
  const doily = canvasTex(256, 256, (c, w) => {
    c.clearRect(0, 0, w, w); c.fillStyle = '#fbf8f0';
    c.beginPath(); for (let i = 0; i <= 72; i++) { const a = (i / 72) * TAU, rr = 120 + (i % 2) * 8; c.lineTo(128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr); } c.fill();
    c.fillStyle = 'rgba(200,190,170,0.6)'; for (let k = 0; k < 3; k++) for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + k * 0.13, rr = 60 + k * 22; c.beginPath(); c.arc(128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr, 4, 0, TAU); c.fill(); }
  });
  g.add(M(new THREE.CircleGeometry(r * 0.82, 48), new THREE.MeshStandardMaterial({ map: doily, transparent: true, alphaTest: 0.5, roughness: 0.9 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.0135, 0], cast: false }));
  g.userData.top = 0.014;
  return g;
}
export function saucer(r = 0.1, color = '#f4f1ea', rim = '#2f6a9a') {
  const g = G(M(lathe([[0.001, 0], [r * 0.5, 0], [r * 0.55, 0.004], [r * 0.85, 0.008], [r, 0.02], [r * 0.98, 0.022], [r * 0.84, 0.011], [0.001, 0.008]], 40), paint(color, { roughness: 0.2 })));
  g.add(M(new THREE.TorusGeometry(r * 0.99, 0.003, 6, 40), paint(rim), { at: [0, 0.021, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.userData.top = 0.009;
  return g;
}
export function knife(len = 0.2) {
  const g = new THREE.Group();
  g.add(M(rbox(0.024, len * 0.45, 0.018, 0.006), paint('#3a2a22'), { at: [0, len * 0.2, 0] }));
  g.add(M(rbox(0.03, len * 0.6, 0.004, 0.002), steel(0.15), { at: [0.004, len * 0.7, 0] }));
  return inked(g, 0.004);
}
// a folder of papers with a tab
export function folder(color = '#c9a24a', label = 'CASE FILE') {
  const g = new THREE.Group();
  g.add(M(rbox(0.26, 0.02, 0.34, 0.004), matte(color, 0.7), { at: [0, 0.01, 0] }));
  g.add(M(new THREE.BoxGeometry(0.24, 0.006, 0.32), matte('#f1ead8', 0.8), { at: [0.006, 0.022, 0.004], rot: [0, 0.04, 0] }));
  const lab = F.card(F.labelTex([label], { w: 256, h: 96, bg: '#efe6d0' }), 0.16, 0.06, { flat: true });
  lab.position.set(0, 0.0215, 0.12); lab.rotation.x = -Math.PI / 2; g.add(lab);
  return g;
}
// a luggage-label evidence tag on a string
export function evidenceTag(text = 'EXHIBIT A') {
  const g = new THREE.Group();
  const card = F.card(F.labelTex([text], { w: 256, h: 128, bg: '#f2e4b8', border: '#8a6a2a' }), 0.12, 0.06, { flat: true, double: true });
  card.rotation.x = -Math.PI / 2; card.position.y = 0.003; g.add(card);
  g.add(M(new THREE.TorusGeometry(0.008, 0.002, 6, 12), brass(0.3), { at: [-0.05, 0.004, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  return g;
}

// ---- the evidence trolley: the giant cake rides in on it and stays as the evidence table ----
export const CART = { w: 1.0, d: 0.66, top: 0.8, giantR: 0.31 };
export function evidenceCart() {
  const g = new THREE.Group(), wood = F.wood('#6a3a22', 71, 0.35, 0.5);
  const { w, d, top } = CART;
  g.add(M(rbox(w, 0.05, d, 0.012), wood, { at: [0, top - 0.025, 0] }));
  g.add(M(rbox(w - 0.06, 0.035, d - 0.06, 0.01), wood, { at: [0, 0.25, 0] })); // lower shelf
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.add(M(cyl(0.018, top - 0.1, 12), brass(0.2), { at: [sx * (w / 2 - 0.04), 0.07 + (top - 0.1) / 2, sz * (d / 2 - 0.04)] }));
    g.add(M(new THREE.TorusGeometry(0.035, 0.014, 8, 16), matte('#1c1a20', 0.6), { at: [sx * (w / 2 - 0.04), 0.049, sz * (d / 2 - 0.04)], rot: [0, Math.PI / 2, 0] }));
    g.add(M(cyl(0.022, 0.03, 12), brass(0.25), { at: [sx * (w / 2 - 0.04), 0.085, sz * (d / 2 - 0.04)] }));
  }
  // brass rail round the top, a push bar at the back (-x end)
  g.add(M(pipe([[-w / 2 + 0.02, top + 0.06, -d / 2 + 0.02], [w / 2 - 0.02, top + 0.06, -d / 2 + 0.02]], 0.008), brass(0.2)));
  g.add(M(pipe([[-w / 2 + 0.02, top + 0.06, d / 2 - 0.02], [w / 2 - 0.02, top + 0.06, d / 2 - 0.02]], 0.008), brass(0.2)));
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) g.add(M(cyl(0.008, 0.06, 8), brass(0.2), { at: [sx * (w / 2 - 0.02), top + 0.03, sz * (d / 2 - 0.02)] }));
  for (const sz of [-1, 1]) g.add(M(cyl(0.012, 0.3, 10), brass(0.2), { at: [-w / 2 - 0.04, top + 0.12, sz * 0.22], rot: [0, 0, 0.25] }));
  g.add(M(cyl(0.016, 0.5, 12).rotateX(Math.PI / 2), paint('#2a1a14'), { at: [-w / 2 - 0.08, top + 0.26, 0] }));
  g.userData.handle = [-w / 2 - 0.08, top + 0.26, 0];
  // a stack of plates on the lower shelf, a napkin
  for (let i = 0; i < 4; i++) g.add(at(saucer(0.1), 0.25, 0.27 + i * 0.012, 0.05));
  g.add(M(rbox(0.22, 0.02, 0.18, 0.006), matte('#e9e2d0', 0.9), { at: [-0.22, 0.28, -0.05], rot: [0, 0.3, 0] }));
  // on top: the silver tray with the giant cake, a saucer with an ordinary one, the officer's folder, the tag
  const tray = silverTray(CART.giantR + 0.08);
  at(tray, -0.12, top, 0); g.add(tray);
  const giant = jaffa(CART.giantR);
  at(giant, -0.12, top + tray.userData.top, 0); g.add(giant);
  const sc = saucer(0.075);
  at(sc, 0.36, top, 0.16); g.add(sc);
  const small = jaffa(0.055);
  at(small, 0.36, top + sc.userData.top, 0.16, 0.4); g.add(small);
  const tag = evidenceTag('EXHIBIT A');
  at(tag, 0.34, top + 0.002, -0.2, -0.5); g.add(tag);
  g.userData.giant = giant; g.userData.small = small;
  return g;
}

// ---- a room open at the front; holes in the back wall: { x, w, y0, y1, kind: 'window' | 'door' } ----
export function roomShell({ x0 = -4.5, x1 = 4.5, back = -3, front = 5, h = 3.2, wall = '#cdbfa6', dado = '#7a5a40', floor = '#8a5a34', holes = [], view = null, doorView = null, ceiling = '#e8e0d0', seed = 1, floorMat = null } = {}) {
  const g = new THREE.Group();
  g.add(M(new THREE.PlaneGeometry(x1 - x0, front - back), floorMat || F.wood(floor, 30 + seed, 0.45, 0.5), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (back + front) / 2], cast: false }));
  const wm = paint(wall, { roughness: 0.8, clearcoat: 0.05 }), dm = F.wood(dado, 40 + seed, 0.5, 0.5);
  const box = (a, b, y0, y1, z0, z1, m) => g.add(M(new THREE.BoxGeometry(b - a, y1 - y0, z1 - z0), m, { at: [(a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2] }));
  const T = 0.2, hs = [...holes].sort((a, b) => a.x - b.x);
  let cx = x0 - T;
  for (const o of hs) {
    const a = o.x - o.w / 2, b = o.x + o.w / 2;
    box(cx, a, 0, h, back - T, back, wm); if (o.y0 > 0) box(a, b, 0, o.y0, back - T, back, wm); box(a, b, o.y1, h, back - T, back, wm);
    cx = b;
  }
  box(cx, x1 + T, 0, h, back - T, back, wm);
  box(x0 - T, x0, 0, h, back, front, wm);
  box(x1, x1 + T, 0, h, back, front, wm);
  // dado panelling, picture rail, cornice, ceiling
  const dadoW = (a, b) => g.add(M(new THREE.BoxGeometry(b - a, 1.0, 0.03), dm, { at: [(a + b) / 2, 0.5, back + 0.015] }));
  let dx = x0;
  for (const o of hs) { if (o.kind === 'door') { dadoW(dx, o.x - o.w / 2 - 0.12); dx = o.x + o.w / 2 + 0.12; } }
  dadoW(dx, x1);
  for (const s of [x0, x1]) g.add(M(new THREE.BoxGeometry(0.03, 1.0, front - back), dm, { at: [s + (s === x0 ? 0.015 : -0.015), 0.5, (back + front) / 2] }));
  g.add(M(rbox(x1 - x0, 0.04, 0.04, 0.01), dm, { at: [(x0 + x1) / 2, h - 0.5, back + 0.02] }));
  g.add(M(new THREE.PlaneGeometry(x1 - x0 + 0.4, front - back), matte(ceiling, 0.9), { rot: [Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, h, (back + front) / 2], cast: false }));
  g.add(M(rbox(x1 - x0, 0.12, 0.12, 0.02), paint('#efe8d8'), { at: [(x0 + x1) / 2, h - 0.06, back + 0.06] }));
  const fm = paint('#efe8d8', { roughness: 0.4 });
  for (const o of hs) {
    const ww = o.w, wh = o.y1 - o.y0, wy = (o.y0 + o.y1) / 2;
    const v = o.kind === 'door' ? doorView : view;
    if (v) g.add(M(new THREE.PlaneGeometry(ww + 0.4, wh + 0.2), new THREE.MeshBasicMaterial({ map: v, fog: false }), { at: [o.x, wy, back - T - (o.kind === 'door' ? 2.6 : 0.02)], cast: false }));
    if (o.kind === 'door') {
      // a short passage behind the doorway, its floor, a frame round it
      g.add(M(new THREE.PlaneGeometry(ww, 2.6), F.wood('#8a6a4a', 77, 0.5, 0.5), { rot: [-Math.PI / 2, 0, 0], at: [o.x, 0.001, back - T - 1.3], cast: false }));
      for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.05, wh, 2.6), wm, { at: [o.x + s * (ww / 2 + 0.025), wh / 2, back - T - 1.3] }));
      g.add(M(new THREE.BoxGeometry(ww + 0.1, 0.05, 2.6), wm, { at: [o.x, wh, back - T - 1.3] }));
      g.add(M(rbox(ww, 0.02, T + 0.04, 0.005), dm, { at: [o.x, 0, back - T / 2] })); // the threshold
      for (const s of [-1, 1]) g.add(M(rbox(0.1, wh + 0.1, 0.08, 0.01), dm, { at: [o.x + s * (ww / 2 + 0.05), wh / 2 + 0.05, back + 0.03] }));
      g.add(M(rbox(ww + 0.3, 0.12, 0.1, 0.01), dm, { at: [o.x, o.y1 + 0.06, back + 0.04] }));
      continue;
    }
    for (const dx2 of [-ww / 2, 0, ww / 2]) g.add(M(rbox(0.05, wh, 0.06, 0.01), fm, { at: [o.x + dx2, wy, back - 0.05] }));
    for (const dy of [-wh / 2, -wh / 6, wh / 6, wh / 2]) g.add(M(rbox(ww, 0.04, 0.06, 0.01), fm, { at: [o.x, wy + dy, back - 0.05] }));
    g.add(M(rbox(ww + 0.2, 0.05, 0.22, 0.01), fm, { at: [o.x, o.y0, back + 0.05] }));
  }
  const wallAt = (x, y, o, dz = 0) => { o.position.set(x, y, back + dz); g.add(o); return o; };
  return { g, wall: wallAt };
}
// what a window looks out on: a grey-brick street of terraces in soft daylight (no real place)
export function streetView(seed = 4) {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed);
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#9fb8d4'); sky.addColorStop(1, '#eef0e8');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const x = i * 48 - 10, top = h * (0.35 + r() * 0.2);
      c.fillStyle = ['#b98a70', '#a8786a', '#c9a184', '#9a7a6a'][i % 4]; c.fillRect(x, top, 50, h - top);
      c.fillStyle = '#5a4a4a'; c.beginPath(); c.moveTo(x - 4, top); c.lineTo(x + 25, top - 22); c.lineTo(x + 54, top); c.fill();
      c.fillStyle = '#e9edf0'; for (let y = top + 14; y < h - 20; y += 30) { c.fillRect(x + 8, y, 12, 16); c.fillRect(x + 30, y, 12, 16); }
    }
    c.fillStyle = '#6a7a5a'; c.fillRect(0, h * 0.9, w, h * 0.1);
  });
}
// a corridor seen through an open doorway: panelled wall, a bench, a window glow
export function corridorView() {
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#d8c8a8'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#6a4a30'; c.fillRect(0, h * 0.55, w, h * 0.45);
    c.strokeStyle = '#4a3020'; c.lineWidth = 4; for (let x = 10; x < w; x += 50) c.strokeRect(x, h * 0.6, 40, h * 0.3);
    c.fillStyle = '#f6ecd2'; c.fillRect(w * 0.35, h * 0.12, w * 0.3, h * 0.32);
    c.strokeStyle = '#efe8d8'; c.lineWidth = 6; c.strokeRect(w * 0.35, h * 0.12, w * 0.3, h * 0.32);
  });
}

// ---- tribunal furniture ----
export function gavel() {
  const g = new THREE.Group(), w = F.wood('#5a2e1a', 7, 0.3, 0.4);
  g.add(M(cyl(0.012, 0.24, 10), w, { at: [0, 0.12, 0] }));
  g.add(M(cyl(0.04, 0.13, 18).rotateZ(Math.PI / 2), w, { at: [0, 0.25, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.042, 0.014, 18).rotateZ(Math.PI / 2), brass(0.2), { at: [s * 0.05, 0.25, 0] }));
  return inked(g, 0.006);
}
export function soundBlock() {
  return G(M(cyl(0.08, 0.035, 24), F.wood('#5a2e1a', 9, 0.3, 0.4), { at: [0, 0.0175, 0] }), M(new THREE.TorusGeometry(0.08, 0.005, 6, 24), brass(0.2), { rot: [Math.PI / 2, 0, 0], at: [0, 0.035, 0] }));
}
export function nameplate(text) {
  const g = new THREE.Group();
  g.add(M(new THREE.BoxGeometry(0.34, 0.08, 0.06).translate(0, 0.04, 0), F.wood('#4a2a18', 13, 0.3, 0.4)));
  const c = F.card(F.labelTex([text], { w: 384, h: 96, bg: '#e9dcb4', border: '#8a6a2a' }), 0.3, 0.06, { flat: true });
  c.position.set(0, 0.045, 0.031); g.add(c);
  return g;
}
export function waterJug() {
  const g = new THREE.Group();
  g.add(M(lathe([[0.001, 0], [0.06, 0], [0.07, 0.04], [0.065, 0.14], [0.05, 0.2], [0.055, 0.22], [0.001, 0.22]], 24), glass('#cfe8f0', 0.5)));
  g.add(M(cyl(0.058, 0.1, 20), new THREE.MeshPhysicalMaterial({ color: '#9fd0e0', transparent: true, opacity: 0.45, roughness: 0.05 }), { at: [0, 0.06, 0], cast: false }));
  g.add(M(new THREE.TorusGeometry(0.04, 0.008, 6, 12, Math.PI), glass('#cfe8f0', 0.6), { at: [0.07, 0.12, 0], rot: [0, 0, -Math.PI / 2] }));
  return g;
}
export function tumbler() { return M(cyl(0.032, 0.09, 16, 0.028).translate(0, 0.045, 0), glass('#dff0f4', 0.45)); }
export function highChair(color = '#6a1e22') {
  return G(
    M(rbox(0.5, 0.08, 0.48, 0.03), paint(color, { roughness: 0.5 }), { at: [0, 0.42, 0] }),
    M(rbox(0.52, 1.0, 0.08, 0.03), paint(color, { roughness: 0.5 }), { at: [0, 0.92, -0.22] }),
    M(rbox(0.56, 0.05, 0.1, 0.01), brass(0.25), { at: [0, 1.44, -0.22] }),
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => M(cyl(0.025, 0.4, 8), F.wood('#3a2014', 3), { at: [sx * 0.21, 0.2, sz * 0.19] })),
  );
}
export function lectern() {
  const g = new THREE.Group(), w = F.wood('#6a3e24', 17, 0.35, 0.5);
  g.add(M(rbox(0.5, 1.0, 0.4, 0.02), w, { at: [0, 0.5, 0] }));
  g.add(M(rbox(0.58, 0.04, 0.5, 0.01), w, { at: [0, 1.06, 0.02], rot: [-0.18, 0, 0] }));
  g.add(M(rbox(0.6, 0.05, 0.46, 0.01), F.wood('#4a2a18', 18, 0.3, 0.5), { at: [0, 0.03, 0] }));
  g.add(M(rbox(0.46, 0.012, 0.03, 0.004), brass(0.2), { at: [0, 1.06, 0.26], rot: [-0.18, 0, 0] }));
  g.userData.top = 1.08;
  return g;
}

// ---- shop pieces ----
// a plain carton with a word and a coloured band (no brand)
const boxTexCache = new Map();
export function carton({ w = 0.24, h = 0.16, d = 0.1, color = '#c44140', band = '#f0b83a', word = 'CAKE', window = false } = {}) {
  const key = [color, band, word, window].join('|');
  let tex = boxTexCache.get(key);
  if (!tex) {
    tex = canvasTex(256, 160, (c, W, H) => {
      c.fillStyle = color; c.fillRect(0, 0, W, H);
      c.fillStyle = band; c.fillRect(0, H * 0.62, W, H * 0.2);
      if (window) { c.fillStyle = '#3a2016'; c.beginPath(); c.ellipse(W * 0.5, H * 0.34, W * 0.3, H * 0.2, 0, 0, TAU); c.fill(); c.strokeStyle = '#f4efe2'; c.lineWidth = 6; c.stroke(); }
      c.fillStyle = '#fbf7ee'; c.font = `900 ${Math.round(H * 0.17)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(word, W / 2, window ? H * 0.72 : H * 0.36);
    });
    boxTexCache.set(key, tex);
  }
  const side = matte(color, 0.5);
  return M(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), [side, side, side, side, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.35, clearcoat: 0.6 }), side]);
}
// a round cake under a glass dome on a stand
export function cakeDome(color = '#e9b0c0', seed = 1) {
  const g = new THREE.Group();
  g.add(M(lathe([[0.001, 0], [0.05, 0], [0.03, 0.02], [0.025, 0.08], [0.13, 0.09], [0.14, 0.1], [0.001, 0.1]], 28), paint('#f4f1ea')));
  g.add(M(cyl(0.1, 0.09, 28), paint(color, { roughness: 0.4 }), { at: [0, 0.145, 0] }));
  g.add(M(cyl(0.101, 0.012, 28), paint('#fbf2e2'), { at: [0, 0.16, 0] }));
  const r = rng(seed);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.add(M(new THREE.SphereGeometry(0.014, 10, 8), paint(r() < 0.5 ? '#c4223a' : '#fbf2e2'), { at: [Math.cos(a) * 0.07, 0.196, Math.sin(a) * 0.07] })); }
  g.add(M(new THREE.SphereGeometry(0.135, 24, 12, 0, TAU, 0, Math.PI / 2).scale(1, 1.2, 1), glass('#e8f4f8', 0.22), { at: [0, 0.1, 0], cast: false }));
  g.add(M(new THREE.SphereGeometry(0.016, 10, 8), brass(0.2), { at: [0, 0.27, 0] }));
  return g;
}
// a swiss roll on a little board
export function swissRoll(seed = 1) {
  const tex = canvasTex(128, 128, (c, w) => { c.fillStyle = '#e7b25e'; c.fillRect(0, 0, w, w); c.strokeStyle = '#d8344a'; c.lineWidth = 8; c.beginPath(); for (let a = 0; a < 18; a += 0.1) c.lineTo(64 + Math.cos(a) * a * 3.2, 64 + Math.sin(a) * a * 3.2); c.stroke(); });
  void seed;
  return G(M(cyl(0.055, 0.22, 24).rotateZ(Math.PI / 2), [paint('#b8743a', { roughness: 0.6 }), new THREE.MeshStandardMaterial({ map: tex }), new THREE.MeshStandardMaterial({ map: tex })], { at: [0, 0.07, 0] }), M(rbox(0.26, 0.015, 0.14, 0.005), F.wood('#b88a52', 4), { at: [0, 0.0075, 0] }));
}
export function priceTag(text, color = '#f6c35a') {
  const c = F.card(F.labelTex([text], { w: 192, h: 96, bg: color, fg: '#2a2430', border: '#2a2430' }), 0.1, 0.05, { flat: true });
  return c;
}
// a shop shelf unit: back panel, sides, n shelves; returns { g, y: [shelf tops] }
export function shelfUnit({ w = 1.9, h = 2.2, d = 0.42, shelves = [0.12, 0.55, 0.98, 1.41, 1.84], color = '#e9e2d2', back = '#7aa0b8' } = {}) {
  const g = new THREE.Group(), m = paint(color, { roughness: 0.45 });
  g.add(M(rbox(w, h, 0.03, 0.01), paint(back, { roughness: 0.6 }), { at: [0, h / 2, -d / 2] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.04, h, d, 0.01), m, { at: [s * w / 2, h / 2, 0] }));
  for (const y of shelves) {
    g.add(M(rbox(w, 0.03, d, 0.008), m, { at: [0, y - 0.015, 0] }));
    g.add(M(rbox(w, 0.035, 0.012, 0.004), paint('#2a2430'), { at: [0, y - 0.03, d / 2 + 0.002] })); // ticket strip
  }
  g.add(M(rbox(w + 0.08, 0.06, d + 0.04, 0.01), m, { at: [0, h, 0] }));
  return { g, y: shelves, d };
}

// ---- office pieces ----
// an old round tin with a year on the lid (no brand art)
export function oldTin(year = '1927') {
  const g = new THREE.Group();
  const side = canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#2f5a8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9c46a'; for (let x = 0; x < w; x += 32) { c.beginPath(); c.arc(x + 16, h / 2, 9, 0, TAU); c.fill(); } });
  g.add(M(cyl(0.12, 0.09, 40), new THREE.MeshPhysicalMaterial({ map: side, roughness: 0.3, metalness: 0.4, clearcoat: 0.6 }), { at: [0, 0.045, 0] }));
  g.add(M(cyl(0.125, 0.025, 40), metal('#c9a24a', 0.25), { at: [0, 0.1, 0] }));
  const lid = canvasTex(256, 256, (c, w) => {
    c.fillStyle = '#c4362c'; c.beginPath(); c.arc(128, 128, 128, 0, TAU); c.fill();
    c.strokeStyle = '#e9c46a'; c.lineWidth = 10; c.beginPath(); c.arc(128, 128, 112, 0, TAU); c.stroke();
    c.fillStyle = '#fbf2d8'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `900 40px ${FONT}`; c.fillText('CAKES', 128, 92);
    c.font = `900 74px ${FONT}`; c.fillText(year, 128, 160);
    void w;
  });
  g.add(M(new THREE.CircleGeometry(0.118, 40), new THREE.MeshPhysicalMaterial({ map: lid, roughness: 0.3, clearcoat: 0.7 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.1126, 0], cast: false }));
  return g;
}
// a form on the desk; stamp(k) shows the BISCUIT imprint (k 0..1)
export function taxForm() {
  const tex = canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#f2ecdc'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.fillText('VAT RULING', w / 2, 34);
    c.fillStyle = 'rgba(42,36,48,0.45)'; for (let y = 64; y < h - 20; y += 18) c.fillRect(24, y, w - 48 - ((y * 7) % 60), 4);
  });
  const g = G(F.sheet(tex, 0.26, 0.34));
  const imp = F.card(F.labelTex(['BISCUIT'], { w: 320, h: 112, bg: 'rgba(0,0,0,0)', fg: '#c42a2a', border: '#c42a2a' }), 0.2, 0.07, { flat: true });
  imp.rotation.set(-Math.PI / 2, 0, 0.12); imp.position.set(0, 0.0035, 0.03);
  imp.material = imp.material.clone(); imp.material.transparent = true; imp.material.opacity = 0;
  g.add(imp);
  g.userData.stamp = (k) => { imp.material.opacity = k; imp.visible = k > 0.01; };
  return g;
}
export function wallCalendar(top, big, { hi = '#c44140' } = {}) {
  const tex = canvasTex(256, 320, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h);
    c.fillStyle = hi; c.fillRect(0, 0, w, 70);
    c.fillStyle = '#fbf7ee'; c.font = `900 36px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(top, w / 2, 36);
    c.fillStyle = '#2a2430'; c.font = `900 90px ${FONT}`; c.fillText(big, w / 2, 150);
    c.fillStyle = 'rgba(42,36,48,0.35)'; for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) c.fillRect(20 + k * 31, 210 + r * 24, 22, 14);
  });
  const g = G(F.card(tex, 0.36, 0.45, { flat: true }));
  g.add(M(cyl(0.008, 0.01, 8).rotateX(Math.PI / 2), brass(0.3), { at: [0, 0.2, 0.01] }));
  return g;
}

// ---- bakery pieces ----
export function oven({ w = 1.4, h = 1.6, d = 0.8 } = {}) {
  const g = new THREE.Group();
  g.add(M(rbox(w, h, d, 0.04), paint('#3f5a6a', { roughness: 0.35 }), { at: [0, h / 2, 0] }));
  for (const [y, hh] of [[0.45, 0.42], [1.05, 0.42]]) {
    g.add(M(rbox(w * 0.8, hh, 0.04, 0.02), steel(0.25), { at: [0, y, d / 2 + 0.01] }));
    g.add(M(rbox(w * 0.5, hh * 0.5, 0.02, 0.01), glow('#ffb860', 1.4), { at: [0, y, d / 2 + 0.035], cast: false }));
    g.add(M(cyl(0.018, w * 0.6, 10).rotateZ(Math.PI / 2), brass(0.2), { at: [0, y + hh / 2 + 0.05, d / 2 + 0.07] }));
  }
  for (let i = 0; i < 4; i++) g.add(M(cyl(0.035, 0.03, 16).rotateX(Math.PI / 2), paint('#1c1a20'), { at: [-w * 0.3 + i * w * 0.2, h - 0.12, d / 2 + 0.02] }));
  g.add(M(rbox(w + 0.04, 0.06, d + 0.04, 0.02), steel(0.3), { at: [0, h, 0] }));
  return g;
}
export function bakingTray(n = 6, seed = 1, fill = true) {
  const g = new THREE.Group();
  g.add(M(rbox(0.5, 0.02, 0.36, 0.006), steel(0.3), { at: [0, 0.01, 0] }));
  if (fill) { const r = rng(seed); for (let i = 0; i < n; i++) { const j = jaffa(0.04); at(j, -0.17 + (i % 3) * 0.17, 0.02, -0.08 + Math.floor(i / 3) * 0.16, r() * 3); g.add(j); } }
  return g;
}
export function flourSack(seed = 1, s = 1) {
  const g = new THREE.Group();
  const tex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#e8dcc2'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a5a3a'; c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.fillText('FLOUR', w / 2, h * 0.55); c.strokeStyle = '#b8a888'; for (let y = 0; y < h; y += 4) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
  g.add(M(new THREE.SphereGeometry(0.22 * s, 16, 12).scale(1, 1.4, 0.75).translate(0, 0.28 * s, 0), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })));
  g.add(M(cyl(0.06 * s, 0.08 * s, 10), matte('#c8b898'), { at: [0, 0.6 * s, 0] }));
  void seed;
  return g;
}
export function mixingBowl(color = '#c44140', s = 1) {
  const g = G(M(lathe([[0.001, 0], [0.08, 0], [0.16, 0.06], [0.2, 0.14], [0.19, 0.145], [0.15, 0.065], [0.075, 0.01], [0.001, 0.01]].map(([a, b]) => [a * s, b * s]), 32), paint(color)));
  g.add(M(cyl(0.17 * s, 0.01, 28), matte('#f4ead0', 0.9), { at: [0, 0.1 * s, 0], cast: false }));
  return g;
}
export function rollingPin(s = 1) { return G(M(cyl(0.035 * s, 0.32 * s, 16).rotateZ(Math.PI / 2), F.wood('#c9a070', 5)), M(cyl(0.015 * s, 0.5 * s, 10).rotateZ(Math.PI / 2), F.wood('#8a5a34', 6))); }
export function jar(color = '#e9c46a', label = 'SUGAR', s = 1) {
  const g = new THREE.Group();
  g.add(M(cyl(0.07 * s, 0.2 * s, 20), glass('#e8f0f2', 0.35), { at: [0, 0.1 * s, 0] }));
  g.add(M(cyl(0.065 * s, 0.14 * s, 20), matte(color, 0.9), { at: [0, 0.07 * s, 0], cast: false }));
  g.add(M(cyl(0.074 * s, 0.03 * s, 20), paint('#c44140'), { at: [0, 0.215 * s, 0] }));
  const lab = F.card(F.labelTex([label], { w: 192, h: 96 }), 0.1 * s, 0.05 * s, { flat: true });
  lab.position.set(0, 0.1 * s, 0.071 * s); g.add(lab);
  return g;
}
export function eggBox(s = 1) {
  const g = G(M(rbox(0.3 * s, 0.06 * s, 0.12 * s, 0.01), matte('#b8a888', 0.95), { at: [0, 0.03 * s, 0] }));
  for (let i = 0; i < 6; i++) g.add(M(new THREE.SphereGeometry(0.026 * s, 12, 10).scale(1, 1.3, 1), paint('#e8c8a0', { roughness: 0.5 }), { at: [(-0.1 + (i % 3) * 0.1) * s, 0.07 * s, (-0.025 + Math.floor(i / 3) * 0.05) * s] }));
  return g;
}
export function scales(s = 1) {
  const g = new THREE.Group();
  g.add(M(rbox(0.26 * s, 0.1 * s, 0.2 * s, 0.02), paint('#c44140'), { at: [0, 0.05 * s, 0] }));
  g.add(M(cyl(0.07 * s, 0.01, 24).rotateX(Math.PI / 2), matte('#f4efe2', 0.6), { at: [0, 0.06 * s, 0.101 * s], cast: false }));
  g.add(M(lathe([[0.001, 0], [0.12, 0.0], [0.15, 0.04], [0.14, 0.045], [0.11, 0.01], [0.001, 0.01]].map(([a, b]) => [a * s, b * s]), 28), brass(0.2), { at: [0, 0.1 * s, 0] }));
  return g;
}
export function whisk(s = 1) {
  const g = G(M(cyl(0.02 * s, 0.16 * s, 12), paint('#2f6a8a'), { at: [0, 0.08 * s, 0] }));
  for (let i = 0; i < 6; i++) g.add(M(new THREE.TorusGeometry(0.06 * s, 0.003 * s, 4, 20, Math.PI).scale(0.6, 1.6, 1), steel(0.2), { at: [0, 0.16 * s, 0], rot: [0, (i / 6) * Math.PI, Math.PI] }));
  return g;
}
// a tear-off day calendar: a block, and pages that fly off (no numbers: how long they were left is not on record)
export function dayCalendar() {
  const g = new THREE.Group();
  g.add(M(rbox(0.3, 0.36, 0.04, 0.01), paint('#2f5a8a'), { at: [0, 0, -0.02] }));
  const page = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#c44140'; c.fillRect(0, 0, w, 26); c.fillStyle = 'rgba(42,36,48,0.3)'; c.beginPath(); c.arc(w / 2, h * 0.6, 26, 0, TAU); c.fill(); });
  const pm = new THREE.MeshStandardMaterial({ map: page, roughness: 0.8, side: THREE.DoubleSide });
  g.add(M(new THREE.BoxGeometry(0.26, 0.28, 0.02), pm, { at: [0, -0.02, 0.01] }));
  const pages = [];
  for (let i = 0; i < 6; i++) { const p = M(new THREE.PlaneGeometry(0.26, 0.28).translate(0, -0.14, 0), pm, { at: [0, 0.12, 0.022 + i * 0.0015], cast: false }); p.userData.floats = true; g.add(p); pages.push(p); }
  // k: 0..1 over the time the pages fly; each page lifts off its top edge, swings up and away and fades out of view
  g.userData.flip = (k) => {
    pages.forEach((p, i) => {
      const u = clamp01(k * pages.length - (pages.length - 1 - i));
      p.visible = u < 0.999;
      p.rotation.x = -u * 2.2;
      p.position.set(0.25 * u * (i % 2 ? 1 : -1), 0.12 + 0.3 * u, 0.022 + i * 0.0015 + 0.25 * u);
    });
  };
  return g;
}
