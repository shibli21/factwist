// 008: props, costumes and set pieces shared by this video's places (Hanoi, 1902). Video-local on purpose: they are
// specific to this story. The rat itself is in the shared kit (@kit/toy/animals.js).
// Every builder returns a group standing on y = 0 with its front toward +z, unless it says otherwise.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, lathe, pipe, rbox, cyl, scatter, signTex, plankTex, rng } from '@kit/toy/parts.js';
import { ratTail, RAT } from '@kit/toy/animals.js';

const TAU = Math.PI * 2;
export const HEAVY = 'Archivo Black, "Arial Black", Impact, sans-serif';

// ---- people ------------------------------------------------------------------------
// The official: a white colonial suit and a cream sun helmet (the kit's helmet, painted cream, reads as a pith helmet).
export const OFFICIAL = { costume: { kind: 'suit', jacket: '#ece5d3', tie: '#27344f', shirt: '#f8f4ea' }, hat: 'helmet', hatOpt: { color: '#efe6cc' }, moustache: true, hairColor: '#4a3020' };
export const FRENCHMAN = { costume: { kind: 'suit', jacket: '#3f5488', tie: '#c44140' }, hair: 'side', hairColor: '#6a4a2a', moustache: true };
export const CLERK = { costume: { kind: 'suit', jacket: '#5a4a3c', tie: '#2e7d4f' }, hair: 'short', hairColor: '#2b2420', glasses: true };
// Vietnamese townspeople and workers: plain shirts in faded indigo, brown and cream, conical hats added by conicalHat()
export const HUNTER = [
  { costume: { kind: 'plain', color: '#3e5a86', button: '#e9dfc8' }, hair: 'short', hairColor: '#1c1618' },
  { costume: { kind: 'plain', color: '#8a5a38', button: '#e9dfc8' }, hair: 'short', hairColor: '#1c1618' },
  { costume: { kind: 'plain', color: '#d8cdb0', button: '#6a5a44' }, hair: 'short', hairColor: '#1c1618' },
  { costume: { kind: 'plain', color: '#4f6a4a', button: '#e9dfc8' }, hair: 'short', hairColor: '#1c1618' },
  { costume: { kind: 'plain', color: '#6e3a3a', button: '#e9dfc8' }, hair: 'short', hairColor: '#1c1618' },
];
export const WORKER = [
  { costume: { kind: 'overalls', denim: '#4a5a6e', shirt: '#d8cdb0', kerchief: '#b5462c' }, hair: 'short', hairColor: '#1c1618' },
  { costume: { kind: 'overalls', denim: '#6a5a44', shirt: '#c9bfa4', kerchief: '#3e5a86' }, hair: 'short', hairColor: '#1c1618' },
  { costume: { kind: 'plain', color: '#3e5a86', button: '#e9dfc8' }, hair: 'short', hairColor: '#1c1618' },
  { costume: { kind: 'plain', color: '#7a6248', button: '#e9dfc8' }, hair: 'short', hairColor: '#1c1618' },
];
// The old rat catcher: white hair, white moustache, round glasses; a beard, a stoop and a cane are added below.
export const OLD = { costume: { kind: 'plain', color: '#8f7656', button: '#e9dfc8' }, hair: 'tuft', hairColor: '#a9a39b', moustache: '#8f8a84', glasses: true };

// A conical leaf hat (non la) on an actor's head: a wide flat cone with rings, inked like every hat.
export function conicalHat(actor, color = '#e2cf98', tilt = 0) {
  const R = actor.spec.headR, lw = actor.spec.D * 0.026;
  const tex = canvasTex(256, 64, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,90,40,0.35)'; c.lineWidth = 2;
    for (let x = 0; x < w; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.strokeStyle = 'rgba(120,90,40,0.5)'; c.lineWidth = 3;
    for (const y of [16, 34, 52]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  });
  const hat = M(new THREE.ConeGeometry(R * 1.75, R * 0.95, 40, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }));
  ink(hat, lw);
  hat.position.set(0, R * 1.08, R * 0.02);
  hat.rotation.x = -0.08 - tilt;
  actor.head.add(hat);
  return hat;
}
// A wispy white goatee under the chin.
export function beard(actor, color = '#d9d4cc') {
  const R = actor.spec.headR, lw = actor.spec.D * 0.022;
  const m = M(new THREE.ConeGeometry(R * 0.2, R * 0.62, 10), paint(color, { roughness: 0.7, clearcoat: 0.2 }));
  m.rotation.x = Math.PI + 0.35;
  m.position.set(0, -R * 0.9, R * 0.62);
  ink(m, lw);
  actor.head.add(m);
  return m;
}
// An old man's stance from t0 on: bent forward, head pushed up, knees a little bent. One cue, open-ended.
export function stoop(role, t0 = -10, amt = 1) {
  role.at(t0).over({
    dur: Infinity, ch: ['posture'], in: 0.3,
    fn(P, w) {
      P.pitch += 0.3 * w * amt;
      P.head[1] -= 0.28 * w * amt;
      P.hip -= 0.035 * w * amt;
      P.bowL = [0.2, 0, 1]; P.bowR = [-0.2, 0, 1];
    },
  });
}
// A walking cane: held in the hand socket (+y runs out of the hand along the forearm, so a hanging arm points it down).
export function cane(len = 0.42) {
  const wood = matte('#5a3a22', 0.6);
  const g = G(ink(M(cyl(0.011, len, 8), wood, { at: [0, len / 2 - 0.02, 0] }), 0.008));
  g.add(ink(M(new THREE.TorusGeometry(0.04, 0.011, 6, 12, Math.PI), wood, { at: [0.04, -0.02, 0], rot: [0, 0, Math.PI] }), 0.008));
  g.add(M(cyl(0.014, 0.025, 8), brass(0.3), { at: [0, len - 0.02, 0] }));
  return g;
}

// ---- small props -----------------------------------------------------------------------
export const coin = () => M(cyl(0.032, 0.007, 20), brass(0.18));
// A wicker texture: woven strands.
export function wickerTex(base = '#b88a4e', seed = 1) {
  const col = new THREE.Color();
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    const r = rng(seed);
    for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 32) {
      const o = (y / 16) % 2 ? 16 : 0;
      col.set(base).offsetHSL(0, 0, (r() - 0.5) * 0.1 + 0.06);
      c.fillStyle = '#' + col.getHexString();
      c.beginPath(); c.ellipse(x + o + 8, y + 8, 14, 6, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(70,45,20,0.45)'; c.lineWidth = 2; c.stroke();
    }
  }, { repeat: [4, 2] });
}
// A round wicker basket, open at the top. r = radius at the rim.
export function basket(r = 0.35, h = 0.4, { seed = 1, color = '#b88a4e' } = {}) {
  const mat = new THREE.MeshStandardMaterial({ map: wickerTex(color, seed), roughness: 0.85, side: THREE.DoubleSide });
  const g = G(M(lathe([[0, 0.01], [r * 0.78, 0.0], [r * 0.9, h * 0.3], [r, h]], 28), mat));
  g.add(M(new THREE.TorusGeometry(r, 0.022, 8, 32), matte('#8a6234', 0.8), { at: [0, h, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.TorusGeometry(r * 0.8, 0.014, 6, 28), matte('#8a6234', 0.8), { at: [0, 0.02, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.06, 0.012, 6, 12, Math.PI), matte('#8a6234', 0.8), { at: [s * r, h - 0.02, 0], rot: [0, Math.PI / 2, 0] }));
  g.userData = { r, h };
  return g;
}
// Many loose tails in a heap, as instances. place(i) -> [x, y, z, yaw, tilt] for tail i; count can be lowered by time.
const TAIL_GEOS = [];
function tailGeos() {
  if (!TAIL_GEOS.length) for (let i = 0; i < 5; i++) TAIL_GEOS.push(ratTail({ len: 0.26 + i * 0.015, r: 0.009, curl: 1 + i * 0.35, seed: i + 1 }).geometry);
  return TAIL_GEOS;
}
export function tailHeap(n, place, { color = RAT.skin } = {}) {
  const mat = paint(color, { roughness: 0.42, clearcoatRoughness: 0.25 });
  const geos = tailGeos(), g = new THREE.Group(), ims = [];
  const per = geos.map((geo, k) => {
    const im = new THREE.InstancedMesh(geo, mat, Math.ceil(n / geos.length));
    im.castShadow = false; im.receiveShadow = true;
    g.add(im); ims.push(im);
    return 0;
  });
  const d = new THREE.Object3D(), order = [];
  for (let i = 0; i < n; i++) {
    const k = i % geos.length, [x, y, z, yaw, tilt] = place(i);
    d.position.set(x, y, z); d.rotation.set(tilt || 0, yaw || 0, 0); d.updateMatrix();
    ims[k].setMatrixAt(per[k]++, d.matrix);
    order.push(k);
  }
  ims.forEach((im) => { im.instanceMatrix.needsUpdate = true; });
  // show the first m tails of the heap (they were placed bottom first)
  g.userData.show = (m) => {
    const c = geos.map(() => 0);
    for (let i = 0; i < Math.min(n, m); i++) c[order[i]]++;
    ims.forEach((im, k) => { im.count = c[k]; });
  };
  return g;
}
// A heap that fills a basket: tails spiral in from the bottom up to the rim and a mound above it.
export function basketHeap(r, h, n, seed = 1) {
  const q = rng(seed);
  return tailHeap(n, (i) => {
    const u = i / n, y = 0.03 + u * (h + r * 0.45), rr = Math.max(0.02, (y < h ? r * (0.78 + 0.22 * (y / h)) : r * (1 - (y - h) / (r * 0.55))) - 0.06) * Math.sqrt(q());
    const a = q() * TAU;
    return [Math.cos(a) * rr, y, Math.sin(a) * rr, q() * TAU, (q() - 0.5) * 0.6];
  });
}
// A bamboo cage (a rat trap or a pen). Open bars on every side, a door frame at the front.
export function cage(w = 0.5, h = 0.35, d = 0.35, { color = '#c9a35a' } = {}) {
  const bam = matte(color, 0.65), dark = matte('#8a6a34', 0.7), g = new THREE.Group();
  for (const y of [0.015, h]) for (const z of [-d / 2, d / 2]) g.add(M(cyl(0.012, w, 6), bam, { at: [0, y, z], rot: [0, 0, Math.PI / 2] }));
  for (const y of [0.015, h]) for (const x of [-w / 2, w / 2]) g.add(M(cyl(0.012, d, 6), bam, { at: [x, y, 0], rot: [Math.PI / 2, 0, 0] }));
  const n = Math.max(3, Math.round(w / 0.06));
  for (let i = 0; i <= n; i++) for (const z of [-d / 2, d / 2]) g.add(M(cyl(0.006, h, 5), bam, { at: [-w / 2 + (w * i) / n, h / 2, z], cast: false }));
  const m = Math.max(2, Math.round(d / 0.06));
  for (let i = 1; i < m; i++) for (const x of [-w / 2, w / 2]) g.add(M(cyl(0.006, h, 5), bam, { at: [x, h / 2, -d / 2 + (d * i) / m], cast: false }));
  g.add(M(new THREE.BoxGeometry(w, 0.012, d), mapped(plankTex('#9a7a4a', 3, 4), 0.85), { at: [0, 0.006, 0] }));
  for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) g.add(M(new THREE.SphereGeometry(0.018, 8, 6), dark, { at: [x, h, z] }));
  g.add(M(new THREE.TorusGeometry(0.05, 0.008, 6, 14), dark, { at: [0, h + 0.05, 0] }));
  return g;
}
// A net on a bamboo pole (the sewer crews' tool). Held at the butt: the pole runs along +y.
export function net(len = 1.3) {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.016, len, 8), matte('#c9a35a', 0.65), { at: [0, len / 2, 0] }), 0.008));
  const hoop = ink(M(new THREE.TorusGeometry(0.18, 0.012, 6, 24), iron(0.5), { at: [0, len + 0.17, 0], rot: [0, Math.PI / 2, 0] }), 0.008);
  g.add(hoop);
  const mesh = M(new THREE.SphereGeometry(0.17, 12, 8, 0, TAU, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#3a3428'; c.lineWidth = 3; for (let i = 0; i < w; i += 10) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, { repeat: [3, 2] }), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.9 }), { at: [0, len + 0.17, 0], rot: [0, 0, Math.PI / 2] });
  g.add(mesh);
  return g;
}
// Shears for the tails. Held at the handles: the blades run along +y.
export function shears() {
  const g = new THREE.Group(), st = steel(0.2);
  for (const s of [-1, 1]) {
    g.add(ink(M(rbox(0.018, 0.13, 0.006, 0.003), st, { at: [s * 0.008, 0.1, 0], rot: [0, 0, -s * 0.12] }), 0.005));
    g.add(ink(M(new THREE.TorusGeometry(0.022, 0.007, 6, 14), paint('#c44140'), { at: [s * 0.02, -0.005, 0] }), 0.005));
  }
  g.add(M(cyl(0.008, 0.012, 8), brass(0.2), { at: [0, 0.035, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
// A cloth sack, tied at the neck. Held at the neck: the bag hangs along -y.
export function sack(color = '#c7b48a') {
  const m = paint(color, { roughness: 0.85, clearcoat: 0 });
  const g = G(ink(M(new THREE.SphereGeometry(0.17, 16, 12), m, { at: [0, -0.2, 0], scale: [1, 1.15, 0.9] }), 0.01));
  g.add(ink(M(cyl(0.05, 0.08, 10, 0.07), m, { at: [0, -0.02, 0] }), 0.008), M(new THREE.TorusGeometry(0.055, 0.01, 6, 14), matte('#6a4a2a'), { at: [0, -0.03, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}

// ---- textures -------------------------------------------------------------------------
export function cobbleTex(base = '#857b78', seed = 1) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#4c4448'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.08, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      const o = y % 2 ? 16 : 0;
      c.beginPath(); c.roundRect(x * 32 + o + 2, y * 32 + 2, 28, 28, 9); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.08)'; c.beginPath(); c.ellipse(x * 32 + o + 12, y * 32 + 10, 8, 4, 0, 0, TAU); c.fill();
    }
  });
}
export function plasterTex(base = '#e8dcc0', seed = 1) {
  const r = rng(seed);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '90,70,50'},${0.03 + r() * 0.05})`; c.beginPath(); c.ellipse(r() * w, r() * h, 3 + r() * 16, 2 + r() * 10, r() * 3, 0, TAU); c.fill(); }
    for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(110,90,60,${0.05 + r() * 0.06})`; c.fillRect(r() * w, r() * h * 0.4, 3 + r() * 8, 40 + r() * 140); } // rain streaks
  });
}
export function brickTex(base = '#9a5a40', seed = 1, rows = 8) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#4a3a34'; c.fillRect(0, 0, w, h);
    const bh = h / rows, bw = bh * 2.1;
    for (let y = 0; y < rows; y++) for (let x = -1; x < w / bw + 1; x++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(x * bw + (y % 2 ? bw / 2 : 0) + 3, y * bh + 3, bw - 6, bh - 6);
    }
  });
}
export function tileTex(a = '#efeae0', b = '#2f4a5a', n = 8) {
  return canvasTex(512, 512, (c, w, h) => {
    const s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { c.fillStyle = (x + y) % 2 ? a : b; c.fillRect(x * s, y * s, s, s); }
    c.strokeStyle = 'rgba(40,40,40,0.25)'; c.lineWidth = 2;
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); }
  });
}
export function wallTileTex(base = '#f2efe8') {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#c9c4b8'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { c.fillStyle = base; c.fillRect(x * 64 + (y % 2 ? 32 : 0) + 2, y * 32 + 2, 60, 28); }
  });
}
export function earthTex(seed = 1) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#7a5a40'); g.addColorStop(0.3, '#6a4a34'); g.addColorStop(1, '#4a3428');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const s = 3 + r() * 14; c.fillStyle = `rgba(${150 + r() * 60},${130 + r() * 40},${110 + r() * 30},${0.25 + r() * 0.3})`; c.beginPath(); c.ellipse(r() * w, r() * h, s, s * (0.5 + r() * 0.4), r() * 3, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(60,40,28,0.5)'; c.lineWidth = 2;
    for (let i = 0; i < 14; i++) { let x = r() * w, y = r() * h * 0.3; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 40; y += 12 + r() * 20; c.lineTo(x, y); } c.stroke(); } // roots
  });
}
// A painted poster (the bounty notice).
export function posterTex(lines, { bg = '#efe2c0', fg = '#2a2430', accent = '#a3322e', w = 512, h = 700 } = {}) {
  return canvasTex(w, h, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = accent; c.lineWidth = 14; c.strokeRect(18, 18, w - 36, h - 36);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    let y = 70;
    for (const l of lines) {
      const L = typeof l === 'string' ? { t: l } : l, size = L.size || 64;
      c.font = `${size}px ${HEAVY}`;
      const m = c.measureText(L.t).width;
      if (m > w - 80) c.font = `${(size * (w - 80)) / m}px ${HEAVY}`;
      c.fillStyle = L.color || fg;
      y += size * 0.62;
      if (L.rat) { drawRat(c, w / 2, y + 30, 1.6, L.color || fg); y += 110; continue; }
      c.fillText(L.t, w / 2, y);
      y += size * 0.62 + (L.gap || 14);
    }
  });
}
// A rat silhouette with a long tail, for posters and signs.
export function drawRat(c, x, y, s = 1, color = '#2a2430') {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = color; c.strokeStyle = color;
  c.beginPath(); c.ellipse(0, 0, 46, 24, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(34, -14); c.quadraticCurveTo(76, -4, 78, 6); c.quadraticCurveTo(60, 16, 30, 16); c.fill();
  c.beginPath(); c.arc(40, -20, 11, 0, TAU); c.fill();
  c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-44, 4); c.bezierCurveTo(-80, 10, -84, 40, -116, 26); c.stroke();
  for (const fx of [-24, 16]) { c.beginPath(); c.moveTo(fx, 18); c.lineTo(fx - 4, 30); c.stroke(); }
  c.restore();
}
export function flagTex() {
  return canvasTex(300, 200, (c, w, h) => { ['#26418f', '#f4f1e8', '#d0313a'].forEach((col, i) => { c.fillStyle = col; c.fillRect((i * w) / 3, 0, w / 3 + 1, h); }); });
}
// A tricolour on a staff. The cloth ripples with time: call userData.update(t).
export function flag({ h = 5, w = 1.5 } = {}) {
  const g = G(M(cyl(0.035, h, 10, 0.025), steel(0.3), { at: [0, h / 2, 0] }), M(new THREE.SphereGeometry(0.06, 10, 8), brass(0.2), { at: [0, h + 0.03, 0] }));
  const geo = new THREE.PlaneGeometry(w, w * 0.66, 16, 4);
  geo.translate(w / 2, 0, 0);
  const base = geo.attributes.position.array.slice();
  const cloth = M(geo, new THREE.MeshStandardMaterial({ map: flagTex(), roughness: 0.75, side: THREE.DoubleSide }), { at: [0.03, h - w * 0.36, 0] });
  g.add(cloth);
  g.userData.update = (t) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, Math.sin(x * 3.2 - t * 4.5) * 0.09 * x); }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  };
  return g;
}

// ---- street furniture -------------------------------------------------------------------
// A cast-iron street lamp with a glass lantern (lit gives a glowing mantle).
export function streetLamp(h = 3.6, lit = true) {
  const ir = iron(0.45), g = new THREE.Group();
  g.add(M(lathe([[0.2, 0], [0.2, 0.12], [0.13, 0.2], [0.1, 0.5], [0.07, 0.62], [0.06, h - 0.3], [0.09, h - 0.2], [0, h - 0.2]], 20), ir));
  for (const y of [0.55, 1.4, h - 0.5]) g.add(M(new THREE.TorusGeometry(0.075, 0.02, 6, 16), brass(0.3), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) g.add(M(pipe([[0, h - 0.6, 0], [s * 0.22, h - 0.45, 0], [s * 0.18, h - 0.2, 0]], 0.014, 6, 10), ir));
  const lan = new THREE.Group();
  lan.position.y = h - 0.18;
  g.add(lan);
  lan.add(M(lathe([[0.12, 0], [0.17, 0.42], [0.2, 0.45], [0, 0.45]], 4), glass('#f4e2b0', 0.35), { rot: [0, Math.PI / 4, 0], cast: false }));
  lan.add(M(new THREE.ConeGeometry(0.25, 0.22, 4), ir, { at: [0, 0.56, 0], rot: [0, Math.PI / 4, 0] }), M(new THREE.SphereGeometry(0.04, 8, 6), brass(0.2), { at: [0, 0.7, 0] }));
  lan.add(M(rbox(0.26, 0.04, 0.26, 0.01), ir, { at: [0, 0, 0] }));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; lan.add(M(cyl(0.008, 0.45, 4), ir, { at: [Math.cos(a) * 0.15, 0.22, Math.sin(a) * 0.15], rot: [Math.sin(a) * 0.07, 0, -Math.cos(a) * 0.07] })); }
  const mantle = M(new THREE.SphereGeometry(0.07, 12, 8), lit ? glow('#ffd58a', 4.5) : matte('#efe6cf', 0.4), { at: [0, 0.2, 0], cast: false });
  lan.add(mantle);
  g.userData = { mantle, bulb: new THREE.Vector3(0, h + 0.02, 0) };
  return g;
}
// A spoked wheel lying in the yz plane (axle along x). r = radius.
export function wheel(r = 0.6, { spokes = 12, color = '#5a3a22', rim = '#3a2a1e' } = {}) {
  const g = new THREE.Group(), wd = paint(color, { roughness: 0.5, clearcoat: 0.4 });
  g.add(M(new THREE.TorusGeometry(r, 0.035, 8, 40), paint(rim, { roughness: 0.5 }), { rot: [0, Math.PI / 2, 0] }));
  g.add(M(new THREE.TorusGeometry(r + 0.03, 0.018, 6, 40), iron(0.4), { rot: [0, Math.PI / 2, 0] }));
  for (let i = 0; i < spokes; i++) { const a = (i / spokes) * TAU; g.add(M(cyl(0.012, r, 6), wd, { at: [0, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5], rot: [a, 0, 0] })); }
  g.add(M(cyl(0.07, 0.14, 14), wd, { rot: [0, 0, Math.PI / 2] }), M(cyl(0.045, 0.17, 12), brass(0.25), { rot: [0, 0, Math.PI / 2] }));
  return g;
}
// A rickshaw: two big wheels, a sprung seat with a folding hood, and the shafts the puller holds (pointing +z).
export function rickshaw(color = '#1f3a34') {
  const g = new THREE.Group(), body = paint(color, { roughness: 0.3 }), trim = brass(0.25);
  const R = 0.62;
  for (const s of [-1, 1]) { const w = wheel(R, { spokes: 14, color: '#2a2420' }); w.position.set(s * 0.52, R, 0); g.add(w); }
  g.add(M(cyl(0.025, 1.1, 8), iron(0.4), { at: [0, R, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(rbox(0.9, 0.12, 0.62, 0.04), body, { at: [0, R + 0.32, -0.02] })); // seat box
  g.add(M(rbox(0.86, 0.08, 0.5, 0.04), paint('#a3322e', { roughness: 0.6, clearcoat: 0.2 }), { at: [0, R + 0.41, -0.02] })); // cushion
  g.add(M(rbox(0.9, 0.6, 0.08, 0.04), body, { at: [0, R + 0.68, -0.3], rot: [-0.18, 0, 0] })); // back
  g.add(M(rbox(0.7, 0.05, 0.4, 0.02), body, { at: [0, R - 0.05, 0.42], rot: [0.5, 0, 0] })); // footboard
  // hood: half a ring of canvas over the back
  const hood = M(new THREE.CylinderGeometry(0.5, 0.5, 0.92, 20, 1, true, -Math.PI / 2, Math.PI), paint('#232026', { roughness: 0.7, clearcoat: 0.1, side: THREE.DoubleSide }), { at: [0, R + 0.72, -0.35], rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.9] });
  hood.rotation.set(-0.3, 0, Math.PI / 2);
  g.add(hood);
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.04, 0.04, 1.7, 0.01), body, { at: [s * 0.36, R + 0.18, 0.95], rot: [0.08, 0, 0] })); // shafts
    g.add(M(cyl(0.022, 0.1, 8), trim, { at: [s * 0.36, R + 0.11, 1.8], rot: [Math.PI / 2, 0, 0] })); // shaft caps
    g.add(M(new THREE.SphereGeometry(0.05, 10, 8), trim, { at: [s * 0.46, R + 0.95, -0.28] })); // lamps
    g.add(M(pipe([[s * 0.4, R + 0.05, 0.2], [s * 0.4, R - 0.05, 0.05], [s * 0.4, R, -0.2]], 0.02, 6, 12), steel(0.3))); // spring
  }
  g.add(M(cyl(0.022, 0.8, 8), body, { at: [0, R + 0.11, 1.8], rot: [0, 0, Math.PI / 2] })); // cross bar
  return g;
}
// A two-wheeled hand cart with a flat bed and side boards (pushed toward +z by its handles at -z).
export function handcart(color = '#8a6a44') {
  const g = new THREE.Group(), wd = mapped(plankTex(color, 4, 5), 0.85), R = 0.45;
  for (const s of [-1, 1]) { const w = wheel(R, { spokes: 10 }); w.position.set(s * 0.68, R, 0.1); g.add(w); }
  g.add(M(cyl(0.025, 1.4, 8), iron(0.4), { at: [0, R, 0.1], rot: [0, 0, Math.PI / 2] }));
  g.add(M(rbox(1.2, 0.07, 1.6, 0.015), wd, { at: [0, R + 0.12, 0.1] }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.05, 0.25, 1.6, 0.01), wd, { at: [s * 0.6, R + 0.27, 0.1] }));
    g.add(M(rbox(0.05, 0.05, 1.3, 0.01), wd, { at: [s * 0.4, R + 0.1, -1.2], rot: [0.12, 0, 0] })); // handles
    g.add(M(cyl(0.03, 0.12, 8), matte('#3a2a1e'), { at: [s * 0.4, R + 0.2, -1.82], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(cyl(0.025, R + 0.08, 6), wd, { at: [s * 0.4, (R + 0.08) / 2, -0.55] })); // leg
  }
  g.add(M(rbox(1.2, 0.25, 0.05, 0.01), wd, { at: [0, R + 0.27, 0.9] }), M(rbox(1.2, 0.25, 0.05, 0.01), wd, { at: [0, R + 0.27, -0.7] }));
  for (const s of [-1, 1]) for (const z of [-0.6, 0.8]) g.add(M(new THREE.SphereGeometry(0.02, 6, 5), iron(0.3), { at: [s * 0.63, R + 0.36, z] }));
  g.userData = { bedY: R + 0.16 };
  return g;
}
// A clump of straw on top of a load.
export function straw(w = 1.1, d = 1.4, seed = 1) {
  const r = rng(seed);
  return scatter(cyl(0.006, 0.5, 4), matte('#d9b860', 0.7), 420, (i, o) => {
    o.position.set((r() - 0.5) * w, r() * 0.12, (r() - 0.5) * d);
    o.rotation.set(Math.PI / 2 + (r() - 0.5) * 0.6, r() * TAU, (r() - 0.5) * 0.6);
  }, { cast: true, colors: ['#d9b860', '#c9a650', '#e6c878', '#b99448'] });
}

// ---- buildings -----------------------------------------------------------------------------
// A shuttered window: green louvred shutters folded open either side of a dark opening, a sill and a cornice.
export function shutteredWindow(w = 0.9, h = 1.6, { color = '#2f6a4e', open = 1, lit = false } = {}) {
  const g = new THREE.Group(), sh = paint(color, { roughness: 0.4, clearcoat: 0.5 }), trim = paint('#f2ead6', { roughness: 0.5, clearcoat: 0.3 });
  g.add(M(new THREE.PlaneGeometry(w, h), lit ? glow('#ffcf80', 1.3) : matte('#2a2026', 0.9), { at: [0, h / 2, -0.04], cast: false }));
  g.add(M(rbox(w + 0.2, 0.07, 0.16, 0.01), trim, { at: [0, -0.03, 0.04] }), M(rbox(w + 0.26, 0.12, 0.14, 0.02), trim, { at: [0, h + 0.08, 0.03] }));
  for (const s of [-1, 1]) {
    const leaf = new THREE.Group();
    leaf.position.set(s * w / 2, 0, 0);
    leaf.rotation.y = s * (Math.PI / 2 - 0.15) * open;
    const p = M(rbox(w / 2, h, 0.035, 0.01), sh, { at: [s * w / 4, h / 2, 0] });
    leaf.add(p);
    for (let i = 0; i < 9; i++) leaf.add(M(rbox(w / 2 - 0.06, 0.025, 0.05, 0.005), sh, { at: [s * w / 4, 0.12 + i * ((h - 0.24) / 8), 0.02], rot: [0.5, 0, 0], cast: false }));
    g.add(leaf);
  }
  return g;
}
// A colonial villa: two storeys of cream plaster, shuttered windows, a balcony with an iron rail, a terracotta roof.
// w x d footprint; front at z = 0 facing +z. holes: x ranges on the ground floor left open (a dollhouse room).
export function villa({ w = 9, d = 7, h = 7, color = '#e8dcc0', shutter = '#2f6a4e', roof = '#b8583a', seed = 1, win = 3, hole = null, lit = false } = {}) {
  const g = new THREE.Group(), pl = mapped(plasterTex(color, seed), 0.88), trim = paint('#f6f0e0', { roughness: 0.5, clearcoat: 0.3 });
  const floorH = h / 2;
  // walls: the front wall is built in strips so a room can be left open
  const front = (x0, x1, y0, y1) => g.add(M(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.25), pl, { at: [(x0 + x1) / 2, (y0 + y1) / 2, -0.125] }));
  if (hole) { front(-w / 2, hole[0], 0, floorH); front(hole[1], w / 2, 0, floorH); front(hole[0], hole[1], floorH - 0.25, floorH); } else front(-w / 2, w / 2, 0, floorH);
  front(-w / 2, w / 2, floorH, h);
  g.add(M(new THREE.BoxGeometry(0.25, h, d), pl, { at: [-w / 2 + 0.125, h / 2, -d / 2] }), M(new THREE.BoxGeometry(0.25, h, d), pl, { at: [w / 2 - 0.125, h / 2, -d / 2] }), M(new THREE.BoxGeometry(w, h, 0.25), pl, { at: [0, h / 2, -d + 0.125] }));
  g.add(M(new THREE.BoxGeometry(w, 0.25, d), pl, { at: [0, floorH, -d / 2] }), M(new THREE.BoxGeometry(w, 0.2, d), pl, { at: [0, h, -d / 2] }));
  // plinth, string course, cornice
  g.add(M(rbox(w + 0.12, 0.5, 0.3, 0.02), mapped(plasterTex('#b8aa90', seed + 4), 0.9), { at: [0, 0.25, -0.1] }));
  g.add(M(rbox(w + 0.2, 0.16, 0.36, 0.03), trim, { at: [0, floorH, 0.02] }), M(rbox(w + 0.4, 0.26, 0.5, 0.04), trim, { at: [0, h - 0.05, 0.05] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.36, h, 0.32, 0.02), trim, { at: [s * (w / 2 - 0.18), h / 2, 0.02] })); // corner pilasters
  // windows
  const xs = Array.from({ length: win }, (_, i) => -w / 2 + (w * (i + 0.5)) / win);
  for (const x of xs) {
    if (!hole || x < hole[0] - 0.7 || x > hole[1] + 0.7) g.add(at(shutteredWindow(0.95, 1.7, { color: shutter, lit }), x, 0.75, 0.01));
    g.add(at(shutteredWindow(0.95, 1.9, { color: shutter, lit }), x, floorH + 0.35, 0.01));
  }
  // balcony on the upper floor
  const bal = new THREE.Group();
  bal.position.set(0, floorH + 0.08, 0.5);
  g.add(bal);
  bal.add(M(rbox(w * 0.6, 0.12, 1.0, 0.02), trim, { at: [0, 0, 0] }));
  const ir = iron(0.4);
  bal.add(M(cyl(0.02, w * 0.6, 6), ir, { at: [0, 0.95, 0.48], rot: [0, 0, Math.PI / 2] }));
  for (let i = 0; i <= 24; i++) bal.add(M(cyl(0.01, 0.9, 4), ir, { at: [-w * 0.3 + (w * 0.6 * i) / 24, 0.5, 0.48], cast: false }));
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) bal.add(M(pipe([[s * w * 0.18, -0.05, 0.4 - k * 0.3], [s * w * 0.18, -0.45, 0.1 - k * 0.15], [s * w * 0.18, -0.6, -0.4]], 0.018, 6, 10), ir)); // brackets
  // roof: a hip roof of terracotta, with a tile pattern
  const rt = canvasTex(256, 256, (c, W, H) => { c.fillStyle = roof; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 16) { c.fillStyle = 'rgba(80,30,20,0.35)'; c.fillRect(0, y, W, 4); for (let x = (y / 16) % 2 ? 8 : 0; x < W; x += 16) { c.fillStyle = 'rgba(255,220,180,0.12)'; c.fillRect(x, y + 4, 10, 10); } } }, { repeat: [w / 2, 2] });
  const roofG = new THREE.ConeGeometry(Math.hypot(w, d) / 2 * 1.05, h * 0.32, 4, 1);
  roofG.rotateY(Math.PI / 4);
  roofG.scale(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414);
  g.add(M(roofG, new THREE.MeshStandardMaterial({ map: rt, roughness: 0.6, metalness: 0 }), { at: [0, h + 0.1 + h * 0.16, -d / 2] }));
  // a door
  if (!hole || hole[0] > 0.8 || hole[1] < -0.8) {
    const dx = hole && hole[0] < 0 ? w / 4 : 0;
    g.add(M(rbox(1.2, 2.3, 0.1, 0.02), paint('#5a3a28', { roughness: 0.4 }), { at: [dx, 1.15 + 0.3, 0.0] }), M(new THREE.SphereGeometry(0.04, 8, 6), brass(0.2), { at: [dx + 0.42, 1.5, 0.07] }));
    g.add(M(rbox(1.5, 0.15, 0.3, 0.02), trim, { at: [dx, 2.8, 0.06] }), M(rbox(1.6, 0.3, 0.6, 0.02), mapped(plasterTex('#b8aa90', 9), 0.9), { at: [dx, 0.15, 0.3] }));
  }
  return g;
}
// A Hanoi tube house: narrow, three storeys, a tiled pent roof over the shop front, wooden shutters, a sign board.
export function shophouse({ w = 4, d = 8, h = 8, color = '#d9c08a', roof = '#9a4a32', sign = null, seed = 1, lit = false, open = 0.8 } = {}) {
  const g = new THREE.Group(), pl = mapped(plasterTex(color, seed), 0.9), wd = paint('#6a3a26', { roughness: 0.45, clearcoat: 0.3 });
  g.add(M(new THREE.BoxGeometry(w, h, d), pl, { at: [0, h / 2, -d / 2 - 0.1] }));
  // shop front: a dark opening with folding wooden boards
  g.add(M(new THREE.PlaneGeometry(w - 0.6, 2.4), lit ? glow('#ffb860', 1.1) : matte('#1e1618', 0.9), { at: [0, 1.25, -0.09], cast: false }));
  for (let i = 0; i < 4; i++) g.add(M(rbox((w - 0.6) / 8, 2.4, 0.05, 0.01), wd, { at: [(i < 2 ? -1 : 1) * (w / 2 - 0.3 - (w - 0.6) / 16 - (i % 2) * (w - 0.6) / 8 * 0.6), 1.25, -0.04 + (i % 2) * 0.05], rot: [0, (i < 2 ? 1 : -1) * 0.3 * open, 0] }));
  // pent roof over the shop front
  const rt = canvasTex(128, 128, (c, W, H) => { c.fillStyle = roof; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 12) { c.fillStyle = 'rgba(60,20,14,0.4)'; c.fillRect(x, 0, 3, H); } }, { repeat: [w, 1] });
  g.add(M(rbox(w + 0.3, 0.08, 1.0, 0.02), new THREE.MeshStandardMaterial({ map: rt, roughness: 0.6 }), { at: [0, 2.85, 0.35], rot: [0.32, 0, 0] }));
  // upper windows with shutters, a balcony rail
  g.add(at(shutteredWindow(1.2, 1.5, { color: '#7a4a2a', lit }), 0, 3.6, 0.01), at(shutteredWindow(1.0, 1.2, { color: '#7a4a2a', lit }), 0, 6.0, 0.01));
  g.add(M(rbox(w - 0.2, 0.06, 0.4, 0.01), wd, { at: [0, 3.4, 0.2] }), M(cyl(0.02, w - 0.2, 6), wd, { at: [0, 4.2, 0.38], rot: [0, 0, Math.PI / 2] }));
  for (let i = 0; i < 9; i++) g.add(M(cyl(0.012, 0.8, 4), wd, { at: [-(w - 0.2) / 2 + ((w - 0.2) * i) / 8, 3.8, 0.38], cast: false }));
  g.add(M(rbox(w + 0.2, 0.3, 0.3, 0.02), mapped(plasterTex('#efe4c8', seed + 2), 0.8), { at: [0, h, -0.05] }));
  if (sign) g.add(M(new THREE.PlaneGeometry(w * 0.8, 0.5), mapped(signTex(sign, { w: 512, h: 128, bg: '#2a2026', fg: '#f0c860', border: '#f0c860' }), 0.6), { at: [0, 3.1, 0.06], cast: false }));
  return g;
}
// A paper lantern (lit glows warm). Hangs from y = 0 down.
export function lantern(color = '#d0313a', lit = true) {
  const g = new THREE.Group();
  g.add(M(cyl(0.004, 0.3, 4), matte('#2a2026'), { at: [0, -0.15, 0], cast: false }));
  g.add(M(new THREE.SphereGeometry(0.18, 16, 12), lit ? glow(color, 1.6) : paint(color), { at: [0, -0.48, 0], scale: [1, 1.2, 1], cast: false }));
  for (const y of [-0.27, -0.69]) g.add(M(cyl(0.08, 0.04, 12), matte('#2a2026'), { at: [0, y, 0] }));
  return g;
}
// A potted plant (palm fronds or a fern).
export function pottedPalm(h = 1.2, seed = 1) {
  const r = rng(seed), g = G(M(lathe([[0, 0], [0.18, 0], [0.24, 0.36], [0.26, 0.4], [0.22, 0.4], [0, 0.38]], 20), paint('#a8573a', { roughness: 0.5 })));
  for (let i = 0; i < 11; i++) {
    const a = r() * TAU, l = h * (0.5 + r() * 0.5);
    g.add(M(pipe([[0, 0.38, 0], [Math.cos(a) * l * 0.3, 0.38 + l * 0.8, Math.sin(a) * l * 0.3], [Math.cos(a) * l * 0.7, 0.38 + l * 0.6, Math.sin(a) * l * 0.7]], 0.03, 5, 10), matte(['#4f7a3c', '#3f6a34', '#6a8f45'][i % 3], 0.8), { scale: [1, 1, 1] }));
  }
  return g;
}
// A tropical street tree: a tall trunk and a broad crown of leaf clumps.
export function streetTree(h = 7, seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  g.add(M(cyl(0.22, h * 0.65, 8, 0.16), matte('#6b5140', 0.95), { at: [0, h * 0.32, 0] }));
  const greens = ['#4f7a3c', '#5f8a44', '#6f9a4a', '#3f6a34'];
  for (let i = 0; i < 12; i++) {
    const s = h * (0.12 + r() * 0.08), a = r() * TAU, d = r() * h * 0.28;
    g.add(M(new THREE.IcosahedronGeometry(s, 1), new THREE.MeshStandardMaterial({ color: greens[i % 4], roughness: 1, flatShading: true }), { at: [Math.cos(a) * d, h * (0.72 + r() * 0.2), Math.sin(a) * d] }));
  }
  return g;
}
