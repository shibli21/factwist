// 034 props: the objects and textures the places share.
//   people looks       MARSHALL, WARREN, SCEPTIC, SCOPIST (the endoscopist), GP, PATIENT, and the suits for 2005
//   sweepGeo(pts, r)   a tube of varying radius along a curve in the x-y plane (a stomach), optionally cut open
//   STOMACH            the stomach's centre line and radius, for the glass model and the reveal
//   spiralBug()        a glossy spiral bacterium with its tail of flagella, along +x
//   micrographTex()    the round microscope field: pink stomach lining with dark spirals at its edge
//   scopeTex(kind)     an endoscope's view: 'healthy', 'inflamed', 'off'
//   crt(tex)           a beige 1980s monitor with knobs and vents; userData.set(material index)
//   bench(), microscope(), beaker(), reagent(), petri(), testTubeRack(), roomShell(), stool(), plant(), ...
// Everything is built once; the places move it as a pure function of time.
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
export const TOP = 0.92; // bench top height

// ---- the people (stick figures, not likenesses) ----
export const MARSHALL = { costume: { kind: 'labcoat', shirt: '#9fc3e6', tie: '#2f4a6a' }, hair: 'side', hairColor: '#3a2a20' };
export const WARREN = { costume: { kind: 'labcoat', coat: '#ece6d6', shirt: '#d9c27a', tie: '#6a2e2e' }, hair: 'short', hairColor: '#a29c96', glasses: true, wrinkles: true };
export const SCEPTIC = { costume: { kind: 'suit', jacket: '#4a4f5c', tie: '#b5342c' }, hair: 'tuft', hairColor: '#cfcac2', glasses: true, moustache: true, wrinkles: true };
export const CRITIC = { costume: { kind: 'suit', jacket: '#5c4636', tie: '#2f4a6a' }, hair: 'short', hairColor: '#7a7068', wrinkles: true };
export const SCOPIST = { costume: { kind: 'plain', color: '#4f9e9a', button: '#e8f4f2' }, hat: 'cap', hatOpt: { color: '#4f9e9a', band: '#3d7e7a' }, hairColor: '#5b3a26', glasses: true };
export const GP = { costume: { kind: 'labcoat', shirt: '#e6c3c3', tie: '#3f5488' }, hair: 'side', hairColor: '#6a4a30', moustache: true };
export const PATIENT = { costume: { kind: 'suit', jacket: '#7a5a3c', tie: '#2e7d4f' }, hair: 'short', hairColor: '#2b2420' };
export const MARSHALL_SUIT = { costume: { kind: 'suit', jacket: '#1f2330', shirt: '#f6f3ec', tie: '#f6f3ec' }, hair: 'side', hairColor: '#8a8078' };
export const WARREN_SUIT = { costume: { kind: 'suit', jacket: '#1f2330', shirt: '#f6f3ec', tie: '#f6f3ec' }, hair: 'short', hairColor: '#e4e0da', glasses: true, wrinkles: true };

// A grip `spin` that keeps a held prop upright in its holder's own frame (tilted by rx about the holder's x),
// whatever the hand socket's own orientation: cast.attach(prop, t, hand, { spin: upright(actor, [x, y, z], rx) })
const _uq = new THREE.Quaternion(), _uq2 = new THREE.Quaternion(), _ue = new THREE.Euler();
export const upright = (actor, pos, rx = 0, ry = 0) => (p) => {
  p.parent.updateWorldMatrix(true, false);
  const inv = p.parent.getWorldQuaternion(_uq2).invert();
  actor.g.getWorldQuaternion(_uq);
  p.position.set(...pos).applyQuaternion(_uq).applyQuaternion(inv);
  p.quaternion.copy(inv.multiply(_uq.multiply(new THREE.Quaternion().setFromEuler(_ue.set(rx, ry, 0)))));
};

// ---- a tube of varying radius along a planar curve --------------------------------------------------
// pts: [[x, y], ...] in the x-y plane; r(u) the radius at u (0..1 along the curve). The angle a runs round the tube:
// a = 0 points away from the curve's bend side (in the plane), a = PI/2 toward +z (the camera side).
// a0..a1 leaves the rest open, so a0 = PI/2 + 0.7, a1 = PI/2 + TAU - 0.7 is the tube with its front cut away.
export function sweepGeo(pts, r, { tubular = 72, radial = 32, a0 = 0, a1 = TAU, scale = 1 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x * scale, y * scale, 0)), false, 'centripetal');
  const pos = [], uv = [], idx = [], Z = new THREE.Vector3(0, 0, 1), N = new THREE.Vector3();
  for (let i = 0; i <= tubular; i++) {
    const u = i / tubular, P = curve.getPointAt(u), T = curve.getTangentAt(u);
    N.crossVectors(Z, T).normalize();
    const rr = r(u) * scale;
    for (let j = 0; j <= radial; j++) {
      const a = a0 + ((a1 - a0) * j) / radial, c = Math.cos(a), s = Math.sin(a);
      pos.push(P.x + rr * c * N.x, P.y + rr * c * N.y, rr * s);
      uv.push(u, j / radial);
    }
  }
  for (let i = 0; i < tubular; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  geo.userData = { curve, scale };
  return geo;
}
// the stomach: the gullet comes in at the top left, the body bulges down and to the right, the outlet turns up right.
// Units: about a metre tall at scale 1.
export const STOMACH = {
  pts: [[-0.3, 1.02], [-0.3, 0.8], [-0.27, 0.6], [-0.18, 0.38], [-0.02, 0.22], [0.18, 0.18], [0.36, 0.26], [0.47, 0.42], [0.52, 0.56]],
  r(u) {
    const K = [[0, 0.06], [0.1, 0.075], [0.22, 0.2], [0.4, 0.25], [0.58, 0.23], [0.74, 0.16], [0.88, 0.09], [1, 0.07]];
    let i = 0;
    while (i < K.length - 2 && u > K[i + 1][0]) i++;
    const k = sm((u - K[i][0]) / (K[i + 1][0] - K[i][0]));
    return lerp(K[i][1], K[i + 1][1], k);
  },
};
// the bulge of the fundus beside the gullet, as a sphere: centre and radius at scale 1
export const FUNDUS = { at: [-0.44, 0.74], r: 0.2 };

// ---- a spiral bacterium ----------------------------------------------------------------------------
// About L long along +x, three and a half turns, round ends, four wavy flagella off the back end.
const bugGeos = new Map();
export function spiralBug({ L = 0.3, color = '#59c46a', flag = '#3e8f4e', mat = null } = {}) {
  if (!bugGeos.has(L)) {
    const R = L * 0.11, r = L * 0.055, turns = 3.5, pts = [];
    for (let i = 0; i <= 80; i++) { const u = i / 80, a = u * turns * TAU; pts.push(new THREE.Vector3(-L / 2 + u * L, Math.cos(a) * R, Math.sin(a) * R)); }
    const body = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, r, 10);
    const ends = [pts[0], pts[80]];
    const fl = [];
    for (let k = 0; k < 4; k++) {
      const q = [], a0 = (k / 4) * TAU;
      for (let i = 0; i <= 24; i++) { const u = i / 24; q.push(new THREE.Vector3(ends[0].x - u * L * 0.75, ends[0].y + Math.cos(a0) * u * L * 0.12 + Math.sin(u * 14 + k) * L * 0.035, ends[0].z + Math.sin(a0) * u * L * 0.12 + Math.cos(u * 14 + k) * L * 0.035)); }
      fl.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 40, r * 0.22, 5));
    }
    bugGeos.set(L, { body, ends, fl, r });
  }
  const s = bugGeos.get(L), g = new THREE.Group();
  const m = mat || paint(color, { roughness: 0.22 });
  g.add(M(s.body, m, { cast: false }));
  for (const e of s.ends) g.add(M(new THREE.SphereGeometry(s.r, 12, 8), m, { at: [e.x, e.y, e.z], cast: false }));
  const fm = mat || paint(flag, { roughness: 0.3 });
  for (const f of s.fl) g.add(M(f, fm, { cast: false }));
  return g;
}

// ---- textures ----------------------------------------------------------------------------------------
// The microscope field: a round view of stained stomach lining. The pink tissue has its glands and purple nuclei; the
// lining's surface runs across the field and the little dark spirals sit along it.
const texMemo = new Map();
const memo = (k, f) => { if (!texMemo.has(k)) texMemo.set(k, f()); return texMemo.get(k); };
export function micrographTex({ bugs = true, label = true } = {}) {
  return memo(`micro|${bugs}|${label}`, () => canvasTex(512, 512, (c, w, h) => {
    const r = rng(17), cx = w / 2, cy = h / 2, R = w * 0.47;
    c.fillStyle = '#0c0a12'; c.fillRect(0, 0, w, h);
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
    c.fillStyle = '#f4e9ef'; c.fillRect(0, 0, w, h);
    // the tissue: below a wavy surface line
    const surf = (x) => h * 0.36 + Math.sin(x * 0.018) * 22 + Math.sin(x * 0.051 + 1) * 9;
    c.fillStyle = '#e48aa6';
    c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, surf(x)); c.lineTo(w, h); c.fill();
    // glands: pale tubes going down from the surface
    for (let i = 0; i < 9; i++) {
      const x = 20 + i * 58 + r() * 14, y0 = surf(x) + 10;
      c.fillStyle = '#f6d3de'; c.beginPath(); c.ellipse(x, y0 + 90, 15, 85, 0.05 * (r() - 0.5), 0, TAU); c.fill();
      c.strokeStyle = '#c95f86'; c.lineWidth = 5; c.stroke();
      c.fillStyle = '#6b3a8a';
      for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(x + (k % 2 ? 13 : -13), y0 + 20 + k * 24, 5, 7, 0, 0, TAU); c.fill(); }
    }
    // nuclei scattered in the tissue
    for (let i = 0; i < 160; i++) { const x = r() * w, y = surf(x) + 20 + r() * h * 0.6; c.fillStyle = r() < 0.6 ? '#7a3f96' : '#5a2f7a'; c.beginPath(); c.ellipse(x, y, 4 + r() * 3, 3 + r() * 3, r() * 3, 0, TAU); c.fill(); }
    // mucus above the surface: a pale blue film
    c.fillStyle = 'rgba(170,200,230,0.55)';
    c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, surf(x)); for (let x = w; x >= 0; x -= 8) c.lineTo(x, surf(x) - 34 - Math.sin(x * 0.03) * 6); c.fill();
    if (bugs) {
      // the spirals: dark curly rods lying in the film along the surface
      c.strokeStyle = '#2a1238'; c.lineWidth = 5.5; c.lineCap = 'round';
      for (let i = 0; i < 26; i++) {
        const x0 = 14 + r() * (w - 60), y0 = surf(x0) - 6 - r() * 24, a = (r() - 0.5) * 1.2, len = 34 + r() * 18;
        c.beginPath();
        for (let k = 0; k <= 24; k++) { const u = k / 24, along = u * len, wob = Math.sin(u * 3.5 * TAU) * 5; c.lineTo(x0 + Math.cos(a) * along - Math.sin(a) * wob, y0 + Math.sin(a) * along + Math.cos(a) * wob); }
        c.stroke();
      }
    }
    c.restore();
    // the field's dark ring and a scale bar
    const ring = c.createRadialGradient(cx, cy, R * 0.82, cx, cy, R);
    ring.addColorStop(0, 'rgba(10,8,16,0)'); ring.addColorStop(1, 'rgba(10,8,16,0.85)');
    c.fillStyle = ring; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
    if (label) { c.fillStyle = '#ffffff'; c.fillRect(w * 0.66, h * 0.86, 90, 7); }
  }));
}
// the same field on a 4:3 screen, with a caption line like a camera unit's overlay
export function micrographWide(caption = 'GASTRIC BIOPSY') {
  return memo('microW|' + caption, () => canvasTex(512, 384, (c, w, h) => {
    c.fillStyle = '#0c0a12'; c.fillRect(0, 0, w, h);
    c.drawImage(micrographTex().image, (w - h) / 2, 0, h, h);
    c.fillStyle = '#d8f0e6'; c.font = `800 20px ${FONT}`; c.textAlign = 'left'; c.fillText(caption, 14, 28);
  }));
}
// the endoscope's view down the stomach: soft folds lit by the scope's lamp
export function scopeTex(kind = 'healthy') {
  return memo('scope|' + kind, () => canvasTex(512, 384, (c, w, h) => {
    c.fillStyle = '#05060a'; c.fillRect(0, 0, w, h);
    if (kind === 'off') { c.fillStyle = '#1a2a26'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,200,170,0.25)'; c.font = `800 30px ${FONT}`; c.textAlign = 'center'; c.fillText('READY', w / 2, h / 2 + 10); return; }
    const r = rng(kind === 'healthy' ? 3 : 4), cx = w / 2, cy = h / 2;
    c.save(); c.beginPath(); c.ellipse(cx, cy, w * 0.46, h * 0.46, 0, 0, TAU); c.clip();
    const hot = kind !== 'healthy';
    const base = c.createRadialGradient(cx + 20, cy + 10, 10, cx, cy, w * 0.5);
    base.addColorStop(0, hot ? '#5a0d10' : '#6a2c2c'); base.addColorStop(0.35, hot ? '#c42a24' : '#e79a92'); base.addColorStop(1, hot ? '#ff6a4a' : '#ffd4c8');
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    // folds (rugae) running into the dark centre
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + r() * 0.3;
      c.strokeStyle = hot ? 'rgba(120,10,16,0.65)' : 'rgba(190,100,96,0.55)'; c.lineWidth = 14;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 30); c.quadraticCurveTo(cx + Math.cos(a + 0.3) * 140, cy + Math.sin(a + 0.3) * 110, cx + Math.cos(a + 0.15) * 260, cy + Math.sin(a + 0.15) * 200); c.stroke();
      c.strokeStyle = hot ? 'rgba(255,170,140,0.55)' : 'rgba(255,240,236,0.7)'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * 46, cy + Math.sin(a) * 34 - 6); c.quadraticCurveTo(cx + Math.cos(a + 0.3) * 146, cy + Math.sin(a + 0.3) * 116 - 8, cx + Math.cos(a + 0.15) * 262, cy + Math.sin(a + 0.15) * 196 - 8); c.stroke();
    }
    if (hot) { // blotchy, swollen redness; no crater
      for (let i = 0; i < 40; i++) { const a = r() * TAU, d = 60 + r() * 170; c.fillStyle = `rgba(${200 + r() * 55},${30 + r() * 40},${30 + r() * 30},0.5)`; c.beginPath(); c.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.75, 10 + r() * 20, 8 + r() * 14, r() * 3, 0, TAU); c.fill(); }
    }
    // glossy wet highlights from the lamp
    c.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 18; i++) { const a = r() * TAU, d = 70 + r() * 150; c.beginPath(); c.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.75, 4 + r() * 6, 2 + r() * 3, a, 0, TAU); c.fill(); }
    const dark = c.createRadialGradient(cx, cy, 0, cx, cy, 70); dark.addColorStop(0, 'rgba(0,0,0,0.95)'); dark.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = dark; c.fillRect(0, 0, w, h);
    c.restore();
    c.fillStyle = '#d8f0e6'; c.font = `800 22px ${FONT}`; c.textAlign = 'left'; c.fillText(kind === 'healthy' ? 'BEFORE' : 'AFTER', 18, 32);
  }));
}
// an emissive screen material from a texture
export const screenMat = (tex, gain = 1) => new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: gain, roughness: 0.25, metalness: 0 });

// ---- a 1980s monitor: beige case with a deep back, a dark bezel, two knobs, a power light, vents, a badge ----
export function crt(mats, { w = 0.46, h = 0.38 } = {}) {
  const g = new THREE.Group(), beige = paint('#d8d0bc', { roughness: 0.42 }), dark = paint('#2a2a30', { roughness: 0.4 });
  g.add(M(rbox(w, h, 0.08, 0.03), beige, { at: [0, h / 2, 0] }));
  g.add(M(new THREE.BoxGeometry(w * 0.72, h * 0.72, 0.3), beige, { at: [0, h * 0.5, -0.18] })); // the tube's back
  g.add(M(rbox(w * 0.84, h * 0.74, 0.02, 0.02), dark, { at: [0, h * 0.55, 0.035] })); // bezel
  const scr = M(new THREE.PlaneGeometry(w * 0.76, h * 0.64), mats[0], { at: [0, h * 0.55, 0.047], cast: false });
  g.add(scr);
  g.add(M(new THREE.PlaneGeometry(w * 0.76, h * 0.64), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.06, roughness: 0.02, clearcoat: 1 }), { at: [0, h * 0.55, 0.05], cast: false })); // the glass sheen
  for (const x of [0.13, 0.18]) g.add(M(cyl(0.012, 0.016, 14), dark, { at: [x * w * 2.2 - w * 0.12, h * 0.1, 0.045], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.SphereGeometry(0.007, 8, 6), glow('#7dff9a', 2.5), { at: [-w * 0.36, h * 0.1, 0.044], cast: false }));
  for (let i = 0; i < 6; i++) g.add(M(rbox(0.16, 0.006, 0.02, 0.002), dark, { at: [0, h * 0.2 + i * 0.03, -0.33] }));
  g.add(M(rbox(0.07, 0.016, 0.004, 0.002), brass(0.25), { at: [0, h * 0.1, 0.044] }));
  g.add(M(rbox(w * 0.6, 0.03, 0.3, 0.01), beige, { at: [0, 0.015, -0.08] }));
  g.userData.set = (i) => { scr.material = mats[i]; };
  g.userData.screen = scr;
  return g;
}

// ---- benches, glass, lab things ------------------------------------------------------------------------
export function bench(w = 2.6, d = 0.85, top = '#3a4a52', body = '#d9d4c4', handle = steel(0.25), TOP = 0.92) {
  const g = new THREE.Group();
  g.add(M(rbox(w, 0.05, d, 0.012), paint(top, { roughness: 0.32, clearcoat: 0.7 }), { at: [0, TOP - 0.025, 0] }));
  g.add(M(rbox(w - 0.08, TOP - 0.12, d - 0.1, 0.02), paint(body, { roughness: 0.45 }), { at: [0, (TOP - 0.05) / 2 + 0.03, 0] }));
  const n = Math.max(2, Math.round(w / 0.62));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w / n) * (i + 0.5);
    g.add(M(rbox(w / n - 0.05, TOP - 0.24, 0.02, 0.008), paint(body, { roughness: 0.38 }), { at: [x, (TOP - 0.05) / 2 + 0.02, d / 2 - 0.04] }));
    g.add(M(rbox(0.14, 0.022, 0.026, 0.008), handle, { at: [x, TOP - 0.18, d / 2 - 0.016] }));
  }
  g.add(M(rbox(w - 0.1, 0.07, d - 0.14, 0.01), matte('#2a2a30', 0.9), { at: [0, 0.035, 0] }));
  return g;
}
export function microscope() {
  const g = new THREE.Group(), white = paint('#eef0f2', { roughness: 0.3 }), black = paint('#22232a', { roughness: 0.35 });
  g.add(M(rbox(0.3, 0.06, 0.38, 0.02), white, { at: [0, 0.03, 0.02] }));
  g.add(M(cyl(0.035, 0.03, 16), glow('#fff3d0', 3), { at: [0, 0.075, 0.08], cast: false }));
  g.add(M(pipe([[0, 0.05, -0.14], [0, 0.32, -0.15], [0, 0.48, -0.06]], 0.045, 10, 20), white));
  g.add(M(rbox(0.22, 0.02, 0.2, 0.005), black, { at: [0, 0.24, 0.1] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.012, 0.006, 0.08, 0.002), steel(0.2), { at: [s * 0.06, 0.253, 0.12] }));
  g.add(M(rbox(0.07, 0.004, 0.024, 0.002), glass('#f0d0dc', 0.7), { at: [0, 0.254, 0.11], cast: false })); // the slide
  for (const s of [-1, 1]) { g.add(M(cyl(0.045, 0.03, 20), black, { at: [s * 0.07, 0.2, -0.12], rot: [0, 0, Math.PI / 2] }), M(cyl(0.025, 0.03, 16), steel(0.25), { at: [s * 0.1, 0.2, -0.12], rot: [0, 0, Math.PI / 2] })); }
  g.add(M(cyl(0.06, 0.04, 20), steel(0.2), { at: [0, 0.43, 0.06] }));
  [[-0.03, 0.025, 0.05, brass(0.2)], [0.03, 0.02, 0.07, steel(0.2)], [0, 0.018, 0.04, metal('#c44140', 0.3)]].forEach(([x, rr, h, m], i) => g.add(M(cyl(rr, h, 14), m, { at: [x, 0.39 - h / 2, 0.07 + (i === 2 ? -0.03 : 0.01)] })));
  g.add(M(rbox(0.14, 0.08, 0.16, 0.02), white, { at: [0, 0.5, 0.0], rot: [-0.3, 0, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.022, 0.12, 14), black, { at: [s * 0.04, 0.57, -0.08], rot: [-0.6, 0, 0] }), M(cyl(0.026, 0.02, 14), metal('#5a5d66', 0.3), { at: [s * 0.04, 0.62, -0.12], rot: [-0.6, 0, 0] }));
  g.add(M(pipe([[0.1, 0.03, -0.18], [0.3, 0.0, -0.25], [0.5, 0.0, -0.2]], 0.008, 6, 10), black));
  g.userData.eyes = new THREE.Vector3(0, 0.64, -0.14);
  return g;
}
const glassMat = () => new THREE.MeshPhysicalMaterial({ color: '#e6f2f6', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.22, envMapIntensity: 2.4, depthWrite: false, side: THREE.DoubleSide });
// a beaker with a spout, white marks and its liquid. Origin at its base.
export function beaker(h = 0.16, r = 0.06, liquid = '#bfe0ee', level = 0.5, { opacity = 0.55, cloudy = false } = {}) {
  const g = new THREE.Group();
  const s = M(lathe([[0.001, 0], [r - 0.006, 0], [r, 0.008], [r, h], [r + 0.006, h + 0.004], [r - 0.002, h + 0.004]], 32), glassMat(), { cast: false });
  s.renderOrder = 3;
  g.add(s);
  g.add(M(new THREE.ConeGeometry(0.012, 0.02, 8, 1, true), glassMat(), { at: [0, h - 0.002, r + 0.004], rot: [-Math.PI / 2 - 0.6, 0, 0], cast: false }));
  for (let i = 1; i <= 3; i++) g.add(M(new THREE.TorusGeometry(r + 0.0008, 0.0012, 4, 24, 0.5), matte('#f4f1e6', 0.6), { at: [0, (h * i) / 4, 0], rot: [Math.PI / 2, 0, 1.2], cast: false }));
  if (liquid && level > 0) {
    const solid = opacity >= 0.99;
    const l = M(cyl(r - 0.005, h * level, 28), new THREE.MeshPhysicalMaterial({ color: liquid, roughness: cloudy ? 0.35 : 0.06, transparent: !solid, opacity, clearcoat: 1, depthWrite: solid }), { at: [0, (h * level) / 2 + 0.004, 0], cast: false });
    l.renderOrder = 2;
    g.add(l);
    g.userData.liquid = l;
  }
  return g;
}
function labelCanvas(text, color) {
  return canvasTex(256, 160, (c, w, h) => {
    c.fillStyle = '#f3ecd8'; c.fillRect(0, 0, w, h);
    c.fillStyle = color; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 18, w, 18);
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let s = 64; c.font = `800 ${s}px ${FONT}`;
    const m = c.measureText(text).width; if (m > w - 30) { s *= (w - 30) / m; c.font = `800 ${s}px ${FONT}`; }
    c.fillText(text, w / 2, h * 0.5);
  });
}
// glass bottle with a stopper and a paper label. Origin at its base.
export function reagent(label, color = '#cfe3ea', { h = 0.24, r = 0.055, amber = false, fill = 0.7, band = '#a3322e' } = {}) {
  const g = new THREE.Group();
  const shell = M(lathe([[0.001, 0], [r - 0.008, 0], [r, 0.01], [r, h * 0.72], [r * 0.45, h * 0.86], [r * 0.32, h * 0.9], [r * 0.32, h * 0.96], [0.001, h * 0.96]], 28), new THREE.MeshPhysicalMaterial({ color: amber ? '#9a5a1e' : '#dbeef2', roughness: 0.04, clearcoat: 1, transparent: true, opacity: amber ? 0.72 : 0.3, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide }), { cast: false });
  shell.renderOrder = 3;
  g.add(shell);
  if (color && fill > 0) { const lq = M(cyl(r - 0.006, h * 0.72 * fill, 24), new THREE.MeshPhysicalMaterial({ color, roughness: 0.08, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false }), { at: [0, (h * 0.72 * fill) / 2 + 0.006, 0], cast: false }); lq.renderOrder = 2; g.add(lq); }
  g.add(M(lathe([[0.001, 0], [r * 0.3, 0], [r * 0.3, 0.03], [r * 0.5, 0.045], [r * 0.5, 0.06], [0.001, 0.065]], 16), paint(amber ? '#5a3a1a' : '#e6f0f2', { roughness: 0.2 }), { at: [0, h * 0.94, 0] }));
  if (label) g.add(M(new THREE.CylinderGeometry(r + 0.002, r + 0.002, h * 0.32, 28, 1, true, -0.9, 1.8), mapped(labelCanvas(label, band), 0.7), { at: [0, h * 0.36, 0], cast: false }));
  return g;
}
// a Petri dish: glass base and lid, a layer of agar and a few colonies. Origin at its base.
const dishMats = new Map();
export function petri(seed = 1, { agar = '#c9733a', colonies = 9, r = 0.05 } = {}) {
  const g = new THREE.Group(), rr = rng(seed);
  if (!dishMats.has(agar)) dishMats.set(agar, new THREE.MeshPhysicalMaterial({ color: agar, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.85 }));
  g.add(M(cyl(r, 0.012, 28), glassMat(), { at: [0, 0.006, 0], cast: false }));
  g.add(M(cyl(r - 0.004, 0.006, 28), dishMats.get(agar), { at: [0, 0.006, 0], cast: false }));
  for (let i = 0; i < colonies; i++) { const a = rr() * TAU, d = rr() * (r - 0.012); g.add(M(new THREE.SphereGeometry(0.003 + rr() * 0.004, 8, 6), paint('#efe6c8', { roughness: 0.4 }), { at: [Math.cos(a) * d, 0.0095, Math.sin(a) * d], scale: [1, 0.4, 1], cast: false })); }
  g.add(M(cyl(r + 0.003, 0.009, 28), glassMat(), { at: [0, 0.016, 0], cast: false }));
  return g;
}
export function dishStack(n = 5, seed = 1, o = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) g.add(at(petri(seed + i, o), (i % 2) * 0.004, i * 0.021, 0, i * 0.4));
  return g;
}
export function testTubeRack(n = 6, seed = 1) {
  const g = new THREE.Group(), r = rng(seed), wd = matte('#a8794a', 0.55);
  g.add(M(rbox(0.34, 0.02, 0.09, 0.006), wd, { at: [0, 0.01, 0] }), M(rbox(0.34, 0.02, 0.09, 0.006), wd, { at: [0, 0.11, 0] }));
  for (const x of [-0.16, 0.16]) g.add(M(rbox(0.02, 0.12, 0.09, 0.004), wd, { at: [x, 0.06, 0] }));
  const cols = ['#c9733a', '#e8d9a6', '#7ac36a', '#f0c84a', '#d98aa6', '#e8e4da'];
  for (let i = 0; i < n; i++) {
    const x = -0.13 + (i * 0.26) / (n - 1), lv = 0.03 + r() * 0.06;
    g.add(M(lathe([[0.001, 0.02], [0.012, 0.024], [0.012, 0.17], [0.014, 0.172]], 14), glassMat(), { at: [x, 0, 0], cast: false }));
    g.add(M(cyl(0.0105, lv, 12), new THREE.MeshPhysicalMaterial({ color: cols[i % cols.length], roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.8 }), { at: [x, 0.024 + lv / 2, 0], cast: false }));
    g.add(M(cyl(0.013, 0.02, 12), paint(['#c44140', '#1981a0', '#f0b83a'][i % 3], { roughness: 0.4 }), { at: [x, 0.18, 0] }));
  }
  return g;
}
export function bunsen() {
  const g = new THREE.Group();
  g.add(M(lathe([[0.001, 0], [0.05, 0], [0.05, 0.012], [0.03, 0.02], [0.001, 0.02]], 24), metal('#2a2a32', 0.4, { metalness: 0.7 })));
  g.add(M(cyl(0.012, 0.13, 14), brass(0.22), { at: [0, 0.085, 0] }), M(new THREE.TorusGeometry(0.014, 0.004, 6, 14), brass(0.2), { at: [0, 0.05, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(pipe([[0.012, 0.03, 0], [0.06, 0.02, 0.02], [0.12, 0.0, 0.08]], 0.006, 6, 10), matte('#e2622c', 0.6)));
  return g;
}
export function washBottle() {
  const g = new THREE.Group();
  g.add(M(lathe([[0.001, 0], [0.04, 0], [0.042, 0.02], [0.042, 0.12], [0.02, 0.15], [0.012, 0.16], [0.001, 0.16]], 24), new THREE.MeshPhysicalMaterial({ color: '#e9f4f2', roughness: 0.25, transparent: true, opacity: 0.7 })));
  g.add(M(pipe([[0, 0.16, 0], [0, 0.2, 0], [0.04, 0.22, 0], [0.07, 0.19, 0]], 0.004, 6, 10), matte('#e8e4da', 0.5)));
  return g;
}
// an incubator: a steel-grey cabinet with a glass door, shelves of dishes, a dial, a lamp, a badge
export function incubator(seed = 1) {
  const g = new THREE.Group(), body = paint('#c9cfd2', { roughness: 0.35 }), dark = paint('#3a3f46', { roughness: 0.4 });
  g.add(M(rbox(0.62, 0.66, 0.5, 0.03), body, { at: [0, 0.33, 0] }));
  g.add(M(rbox(0.5, 0.5, 0.02, 0.01), dark, { at: [-0.03, 0.36, 0.245] }));
  for (const y of [0.2, 0.36, 0.52]) {
    g.add(M(rbox(0.46, 0.008, 0.4, 0.003), steel(0.3), { at: [-0.03, y - 0.03, 0.02] }));
    for (let i = 0; i < 3; i++) g.add(at(dishStack(2 + ((i + Math.round(y * 10)) % 3), seed + i * 7 + Math.round(y * 100)), -0.2 + i * 0.16, y - 0.025, 0.06));
  }
  const door = M(rbox(0.5, 0.5, 0.012, 0.01), glass('#d6eef6', 0.22), { at: [-0.03, 0.36, 0.262], cast: false });
  door.renderOrder = 3;
  g.add(door);
  g.add(M(rbox(0.02, 0.18, 0.03, 0.008), steel(0.2), { at: [0.2, 0.36, 0.28] }));
  g.add(M(cyl(0.03, 0.02, 20), dark, { at: [0.27, 0.56, 0.26], rot: [Math.PI / 2, 0, 0] }), M(new THREE.SphereGeometry(0.01, 8, 6), glow('#ff8a3a', 3), { at: [0.27, 0.48, 0.255], cast: false }));
  g.add(M(new THREE.PlaneGeometry(0.1, 0.03), mapped(signTex(['37 °C'], { w: 256, h: 80, bg: '#1a1d22', fg: '#7dff9a', border: null }), 0.4, { emissive: '#7dff9a', emissiveIntensity: 0.3 }), { at: [0.27, 0.42, 0.252], cast: false }));
  for (const x of [-0.26, 0.26]) g.add(M(cyl(0.02, 0.03, 10), dark, { at: [x, -0.015 + 0.015, 0.2] }));
  return g;
}
export function centrifuge() {
  const g = new THREE.Group(), body = paint('#e9e6dc', { roughness: 0.35 });
  g.add(M(rbox(0.36, 0.22, 0.4, 0.04), body, { at: [0, 0.11, 0] }));
  g.add(M(cyl(0.15, 0.03, 28), paint('#4f6f7c', { roughness: 0.3 }), { at: [0, 0.23, -0.02] }), M(cyl(0.11, 0.012, 28), glass('#cfe8f0', 0.4), { at: [0, 0.246, -0.02], cast: false }));
  g.add(M(rbox(0.2, 0.05, 0.02, 0.01), paint('#2a2a30'), { at: [0, 0.12, 0.2] }));
  for (const x of [-0.06, 0, 0.06]) g.add(M(cyl(0.012, 0.012, 12), paint(['#c44140', '#f0b83a', '#3f8a5a'][Math.round(x * 50) % 3 + 1] || '#c44140'), { at: [x, 0.06, 0.205], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
export function stool(color = '#2f5d8a') {
  return G(M(cyl(0.18, 0.05, 20), paint(color), { at: [0, 0.65, 0] }), M(cyl(0.025, 0.6, 8), steel(0.25), { at: [0, 0.33, 0] }), M(new THREE.TorusGeometry(0.16, 0.012, 6, 20), steel(0.25), { at: [0, 0.25, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.2, 0.03, 20), steel(0.3), { at: [0, 0.015, 0] }));
}
export function plant(seed = 1, s = 1) {
  const p = G(M(cyl(0.2 * s, 0.36 * s, 18, 0.16 * s), paint('#c46a3a'), { at: [0, 0.18 * s, 0] }));
  for (let i = 0; i < 7; i++) p.add(M(new THREE.IcosahedronGeometry(0.2 * s, 1), new THREE.MeshStandardMaterial({ color: ['#3f7a44', '#5a9a4c', '#6aa652'][i % 3], roughness: 0.8, flatShading: true }), { at: [Math.cos(i + seed) * 0.15 * s, (0.5 + (i % 3) * 0.14) * s, Math.sin(i + seed) * 0.15 * s] }));
  return p;
}
// a clipboard with a report; held props get the ink line, like the people
export function clipboard(lines = ['BIOPSY', 'NORMAL'], tick = true) {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.26, 0.34, 0.014, 0.006), matte('#8a5a34', 0.7)), 0.012));
  g.add(M(new THREE.PlaneGeometry(0.22, 0.29), mapped(canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#f6f1e2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.textAlign = 'center';
    c.font = `800 40px ${FONT}`; c.fillText(lines[0], w / 2, 70);
    c.font = `800 46px ${FONT}`; c.fillStyle = '#2e7d4f'; c.fillText(lines[1], w / 2, 150);
    c.fillStyle = 'rgba(42,36,48,0.45)'; for (let i = 0; i < 5; i++) c.fillRect(30, 190 + i * 24, 140 + (i * 37) % 60, 8);
    if (tick) { c.strokeStyle = '#2e9d5a'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(170, 250); c.lineTo(196, 280); c.lineTo(236, 200); c.stroke(); }
  }), 0.8), { at: [0, -0.015, 0.009], cast: false }));
  g.add(M(rbox(0.11, 0.04, 0.024, 0.008), steel(0.25), { at: [0, 0.15, 0.012] }));
  return g;
}

// ---- a room: floor, back wall with windows, side walls, skirting, ceiling with light panels ----
// Open at the front (+z): every camera stands there. Returns { g, wall(x, y, obj) } where wall() hangs a thing on the back wall.
export function roomShell({ x0 = -4.5, x1 = 4.5, back = -3, front = 5, h = 3.1, wall = '#cdd8cf', dado = '#9fb4a8', floor = '#c9cbb8', floor2 = '#b4b8a4', windows = [], view = null, ceiling = '#eceee6', seed = 1 } = {}) {
  const g = new THREE.Group();
  const tiles = canvasTex(256, 256, (c, w, hh) => {
    c.fillStyle = floor; c.fillRect(0, 0, w, hh);
    c.fillStyle = floor2; c.fillRect(0, 0, w / 2, hh / 2); c.fillRect(w / 2, hh / 2, w / 2, hh / 2);
    const r = rng(seed); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(80,80,70,${0.05 + r() * 0.07})`; c.fillRect(r() * w, r() * hh, 2 + r() * 3, 2); }
    c.strokeStyle = 'rgba(70,74,70,0.3)'; c.lineWidth = 3; c.strokeRect(0, 0, w, hh); c.strokeRect(0, 0, w / 2, hh / 2);
  }, { repeat: [(x1 - x0) / 1.2, (front - back) / 1.2] });
  g.add(M(new THREE.PlaneGeometry(x1 - x0, front - back), new THREE.MeshPhysicalMaterial({ map: tiles, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 }), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (back + front) / 2], cast: false }));
  const wm = paint(wall, { roughness: 0.75, clearcoat: 0.05 }), dm = paint(dado, { roughness: 0.6, clearcoat: 0.2 });
  const box = (a, b, y0, y1, z0, z1, m) => g.add(M(new THREE.BoxGeometry(b - a, y1 - y0, z1 - z0), m, { at: [(a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2] }));
  // back wall with window holes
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
  // a painted dado band, skirting and a ceiling with light panels
  g.add(M(new THREE.PlaneGeometry(x1 - x0, 1.0), dm, { at: [(x0 + x1) / 2, 0.5, back + 0.004], cast: false }));
  for (const s of [x0, x1]) g.add(M(new THREE.PlaneGeometry(front - back, 1.0), dm, { at: [s + (s === x0 ? 0.004 : -0.004), 0.5, (back + front) / 2], rot: [0, s === x0 ? Math.PI / 2 : -Math.PI / 2, 0], cast: false }));
  g.add(M(rbox(x1 - x0, 0.1, 0.03, 0.008), paint('#5f6f74', { roughness: 0.5 }), { at: [(x0 + x1) / 2, 0.05, back + 0.015], cast: false }));
  g.add(M(rbox(x1 - x0, 0.04, 0.03, 0.008), paint('#eef0ea', { roughness: 0.5 }), { at: [(x0 + x1) / 2, 1.0, back + 0.015], cast: false }));
  g.add(M(new THREE.PlaneGeometry(x1 - x0 + 0.4, front - back), matte(ceiling, 0.9), { rot: [Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, h, (back + front) / 2], cast: false }));
  for (let x = x0 + 1.5; x < x1 - 0.5; x += 3) for (let z = back + 1.2; z < front - 0.5; z += 2.6) g.add(M(rbox(1.2, 0.04, 0.3, 0.01), glow('#fff8ea', 1.5), { at: [x, h - 0.02, z], cast: false }));
  // the windows: a frame, glazing bars, a sill and the view
  for (const wdw of holes) {
    const ww = wdw.w, wh = wdw.y1 - wdw.y0, wy = (wdw.y0 + wdw.y1) / 2;
    if (view) g.add(M(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: view, fog: false }), { at: [wdw.x, wy, back - T - 0.02], cast: false }));
    const fm = paint('#eef0ea', { roughness: 0.4 });
    for (const dx of [-ww / 2, 0, ww / 2]) g.add(M(rbox(0.05, wh, 0.06, 0.01), fm, { at: [wdw.x + dx, wy, back - 0.05] }));
    for (const dy of [-wh / 2, wh * 0.1, wh / 2]) g.add(M(rbox(ww, 0.05, 0.06, 0.01), fm, { at: [wdw.x, wy + dy, back - 0.05] }));
    g.add(M(rbox(ww + 0.2, 0.05, 0.22, 0.01), fm, { at: [wdw.x, wdw.y0, back + 0.05] }));
  }
  const wallAt = (x, y, o, dz = 0) => { o.position.set(x, y, back + dz); g.add(o); return o; };
  return { g, wall: wallAt };
}
// what a window looks out on: a pale sky over low city blocks and trees (our own, no real skyline)
export function cityView(seed = 9) {
  return canvasTex(512, 340, (c, w, h) => {
    const sk = c.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#8fc2ea'); sk.addColorStop(1, '#eaf3f6'); c.fillStyle = sk; c.fillRect(0, 0, w, h);
    const r = rng(seed);
    for (let i = 0; i < 16; i++) { const bw = 30 + r() * 50, bh = 50 + r() * 130, x = i * 34 - 10; c.fillStyle = ['#c9bfae', '#b9b2a6', '#d8cdb8', '#a9b3ba'][i % 4]; c.fillRect(x, h - bh, bw, bh); c.fillStyle = 'rgba(60,90,120,0.4)'; for (let y = h - bh + 8; y < h - 8; y += 15) for (let xx = x + 5; xx < x + bw - 8; xx += 11) c.fillRect(xx, y, 6, 8); }
    for (let i = 0; i < 9; i++) { c.fillStyle = ['#5f8a4c', '#4e7a40'][i % 2]; c.beginPath(); c.arc(i * 64 + r() * 20, h - 10, 26 + r() * 14, 0, TAU); c.fill(); }
  });
}
// a poster or chart on the wall, in a thin frame
export function poster(w, h, draw, frame = '#2a2a30') { return F.framed(w, h, draw, { frame }); }
// a wall calendar that shows a month and year
export function calendar(month, year, { hi = '#c44140' } = {}) {
  return F.card(canvasTex(256, 320, (c, w, h) => {
    c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h);
    c.fillStyle = hi; c.fillRect(0, 0, w, 96);
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = `800 44px ${FONT}`; c.fillText(month, w / 2, 50); c.font = `800 30px ${FONT}`; c.fillText(year, w / 2, 86);
    c.fillStyle = '#2a2430';
    for (let i = 0; i < 31; i++) c.fillRect(22 + (i % 7) * 31, 116 + Math.floor(i / 7) * 38, 20, 14);
  }), 0.36, 0.45, { rough: 0.8 });
}
// a stand of brass and glass with a name plate
export function plate(text, w = 0.3, h = 0.08, { bg = '#1a1d22', fg = '#f2c86a' } = {}) {
  return M(new THREE.PlaneGeometry(w, h), mapped(signTex([text], { w: 512, h: Math.round((512 * h) / w), bg, fg, border: null }), 0.45, { metalness: 0.2 }), { cast: false });
}
export { G, M, at, rbox, cyl, lathe, pipe, F };
