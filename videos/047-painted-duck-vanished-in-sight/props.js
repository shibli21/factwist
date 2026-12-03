// 047 props: the objects, looks and textures the places share.
//   people looks        THAYER (painter's smock, full beard), CHAPMAN (the bird expert: bowler, brown suit),
//                       ROOSEVELT (round spectacles, walrus moustache), COTT (1940 zoologist, tweed)
//   makeDecoy({ L })    the wooden duck decoy, beak toward +z, on a wire stake from y = 0. Its paint is a pure function
//                       of two numbers: setPaint(top, belly) blends plain brown into Thayer's countershading (dark top,
//                       white belly), and setFlat(k) fades in a flat, unlit copy for the reveal's "looked flat"
//   paintings           angelTex, peacockTex, flamingoTex (the canvases), sketchTex (the bird sketch), plateTex
//   roomShell()         a room open at the front, with windows and a wall() hook (from 034's, rebuilt here)
//   mudTex, brickTex, paint pot, brushes, wheelbarrow, builder's hut, bench, birch, fern ...
// Everything is built once; the places move it as a pure function of time.
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, steel, iron, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, signTex, plankTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const sm = (x) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const FONT = 'Poppins, "Arial Black", sans-serif';

// ---- people ----
export const THAYER = { costume: { kind: 'labcoat', coat: '#e6dcc4', shirt: '#8aa2bf', tie: '#6a3a30' }, hair: 'side', hairColor: '#7a6450', beard: 'full', beardColor: '#7a6450', moustache: '#7a6450', wrinkles: true };
export const CHAPMAN = { costume: { kind: 'suit', jacket: '#6a523c', tie: '#2f4a6a' }, hat: 'bowler', hatOpt: { color: '#2a2428' }, hair: 'short', hairColor: '#3a2a20', moustache: { style: 'chevron', color: '#3a2a20' } };
export const ROOSEVELT = { costume: { kind: 'suit', jacket: '#2f3442', tie: '#8a2c2a' }, hair: 'short', hairColor: '#6a5848', glasses: true, moustache: { style: 'walrus', color: '#6a5848' }, wrinkles: true };
export const COTT = { costume: { kind: 'suit', jacket: '#6f6a4e', shirt: '#ece6d6', tie: '#2f4a6a' }, hair: 'side', hairColor: '#2e2620', moustache: { style: 'pencil', color: '#2e2620' } };

// ---- the decoy ----
// Colours per vertex from the surface's facing: ny = the normal's up component (+1 on the back, -1 under the belly).
export const DECOY = { brown: '#7d5d40', dark: '#5a432f', white: '#f4f1ea', bill: '#3b3430', flat: '#6e5643' };
const sstep = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export function makeDecoy({ L = 0.42, stake = 0.16, wire = true, colors = {}, flatColor = null } = {}) {
  const K = { ...DECOY, ...colors };
  const g = new THREE.Group(), duck = new THREE.Group();
  duck.position.y = stake + 0.19 * L; // the belly's lowest point sits `stake` above y = 0
  g.add(duck);
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.8, metalness: 0 });
  const painted = [];
  const part = (geo, o = {}) => {
    const n = geo.attributes.position.count;
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const m = M(geo, mat, o);
    duck.add(m);
    painted.push(m);
    return m;
  };
  // body: a long egg, fuller at the breast; head on a short neck; a flat tail flaring up at the back
  const body = new THREE.SphereGeometry(1, 48, 32);
  { const p = body.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setX(i, p.getX(i) * (1 + 0.12 * z)); p.setY(i, p.getY(i) * (1 + 0.1 * z)); } }
  body.scale(0.27 * L, 0.19 * L, 0.5 * L);
  body.computeVertexNormals();
  part(body);
  const neck = cyl(0.1 * L, 0.18 * L, 24, 0.13 * L); neck.rotateX(-0.35); part(neck, { at: [0, 0.16 * L, 0.3 * L] });
  const head = new THREE.SphereGeometry(0.135 * L, 32, 24); head.scale(0.9, 0.95, 1.15); part(head, { at: [0, 0.29 * L, 0.36 * L] });
  const tail = new THREE.ConeGeometry(0.12 * L, 0.26 * L, 24); tail.scale(1.5, 0.45, 1); tail.rotateX(-Math.PI / 2 - 0.45); part(tail, { at: [0, 0.07 * L, -0.52 * L] });
  // the bill and the eye beads keep their own colours
  const billGeo = new THREE.SphereGeometry(1, 20, 12); billGeo.scale(0.06 * L, 0.028 * L, 0.13 * L);
  duck.add(M(billGeo, matte(K.bill, 0.6), { at: [0, 0.26 * L, 0.5 * L], rot: [0.12, 0, 0] }));
  for (const s of [-1, 1]) duck.add(M(new THREE.SphereGeometry(0.018 * L, 10, 8), paint('#141016'), { at: [s * 0.105 * L, 0.32 * L, 0.42 * L] }));
  // a carved wing line on each side (a slim raised ridge), painted with the body
  for (const s of [-1, 1]) {
    const w = new THREE.SphereGeometry(1, 24, 12); w.scale(0.03 * L, 0.09 * L, 0.3 * L); w.computeVertexNormals();
    part(w, { at: [s * 0.235 * L, 0.04 * L, -0.08 * L], rot: [0.12, 0, 0] });
  }
  // the wire stake (and the peg it is twisted to)
  if (wire) {
    g.add(M(cyl(0.004, stake + 0.06, 6), steel(0.3), { at: [0, (stake + 0.06) / 2 - 0.04, 0] }));
    g.add(M(cyl(0.012, 0.06, 8), matte('#5a4632', 0.8), { at: [0, -0.01, 0] }));
  }
  // the colour function and the painter
  const cB = new THREE.Color(K.brown), cD = new THREE.Color(K.dark), cW = new THREE.Color(K.white), c = new THREE.Color(), cs = new THREE.Color();
  const nrm = new THREE.Vector3();
  let last = '';
  const setPaint = (top, belly) => {
    const key = top.toFixed(3) + '|' + belly.toFixed(3);
    if (key === last) return;
    last = key;
    for (const m of painted) {
      const geo = m.geometry, p = geo.attributes.normal, col = geo.attributes.color;
      for (let i = 0; i < p.count; i++) {
        nrm.set(p.getX(i), p.getY(i), p.getZ(i)).applyEuler(m.rotation).normalize();
        const ny = nrm.y;
        // countershading: white under the belly, through the brown flanks, to dark on the back
        if (ny < 0.15) cs.copy(cW).lerp(cB, sstep(-0.75, 0.15, ny));
        else cs.copy(cB).lerp(cD, sstep(0.15, 0.85, ny));
        const k = lerp(belly, top, sstep(-0.1, 0.3, ny)); // the back is painted with `top`, the belly with `belly`
        c.copy(cB).lerp(cs, k);
        col.setXYZ(i, c.r, c.g, c.b);
      }
      col.needsUpdate = true;
    }
  };
  setPaint(0, 0);
  // the flat copy: the same shape in one unlit colour, faded in over the lit duck
  const flatMat = new THREE.MeshBasicMaterial({ color: flatColor || K.flat, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const flat = new THREE.Group();
  for (const m of [...painted, ...duck.children.filter((x) => !painted.includes(x))]) {
    const f = new THREE.Mesh(m.geometry, flatMat);
    f.position.copy(m.position); f.rotation.copy(m.rotation); f.scale.copy(m.scale).multiplyScalar(1.004);
    f.castShadow = false; f.receiveShadow = false; f.renderOrder = 4;
    flat.add(f);
  }
  flat.visible = false;
  duck.add(flat);
  const setFlat = (k) => { flatMat.opacity = clamp01(k); flat.visible = k > 0.002; };
  Object.assign(g.userData, { duck, setPaint, setFlat, flatMat, L, stake, top: stake + 0.19 * L + 0.42 * L, mat });
  return g;
}

// a small wild bird: dark brown back, white belly (Thayer's clue), short beak, wings that spread. Beak toward +z, feet
// at y = 0. pose({ spread, flap }) opens and beats the wings (flap in beats, a pure number).
export function songbird(L = 0.22) {
  const g = new THREE.Group(), body = new THREE.Group();
  g.add(body);
  const cDark = new THREE.Color('#4a3626'), cMid = new THREE.Color('#8a6a48'), cW = new THREE.Color('#f6f3ec'), c = new THREE.Color();
  const tint = (geo, rot = null) => {
    const p = geo.attributes.normal, n = p.count, col = new Float32Array(n * 3), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      v.set(p.getX(i), p.getY(i), p.getZ(i)); if (rot) v.applyEuler(rot);
      const ny = v.y;
      if (ny > 0.05) c.copy(cMid).lerp(cDark, sstep(0.05, 0.7, ny)); else c.copy(cW).lerp(cMid, sstep(-0.5, 0.05, ny));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return geo;
  };
  const feather = new THREE.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const b = new THREE.SphereGeometry(1, 28, 20); b.scale(0.2 * L, 0.2 * L, 0.34 * L); b.computeVertexNormals();
  body.add(M(tint(b), feather, { at: [0, 0.26 * L, 0] }));
  const h = new THREE.SphereGeometry(0.15 * L, 24, 16);
  body.add(M(tint(h), feather, { at: [0, 0.44 * L, 0.24 * L] }));
  body.add(M(new THREE.ConeGeometry(0.035 * L, 0.12 * L, 10).rotateX(Math.PI / 2), paint('#e0b04a'), { at: [0, 0.43 * L, 0.42 * L] }));
  for (const s of [-1, 1]) body.add(M(new THREE.SphereGeometry(0.025 * L, 10, 8), paint('#141016'), { at: [s * 0.1 * L, 0.48 * L, 0.33 * L] }));
  const tl = new THREE.BoxGeometry(0.16 * L, 0.03 * L, 0.32 * L); tl.translate(0, 0, -0.16 * L);
  body.add(M(tint(tl), feather, { at: [0, 0.3 * L, -0.24 * L], rot: [-0.35, 0, 0] }));
  const wings = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(s * 0.16 * L, 0.34 * L, 0.04 * L); body.add(pivot);
    const w = new THREE.SphereGeometry(1, 20, 12); w.scale(0.28 * L, 0.03 * L, 0.16 * L); w.translate(s * 0.26 * L, 0, -0.04 * L); w.computeVertexNormals();
    const m = M(tint(w), feather); pivot.add(m); wings.push({ pivot, s });
  }
  for (const s of [-1, 1]) body.add(M(cyl(0.008 * L, 0.12 * L, 6), paint('#c9733a'), { at: [s * 0.06 * L, 0.06 * L, 0.02 * L] }));
  const pose = ({ spread = 0, flap = 0 } = {}) => {
    for (const { pivot, s } of wings) {
      pivot.rotation.set(0, s * (1 - spread) * 1.25, s * spread * (0.2 + 0.7 * Math.sin(flap * TAU)));
    }
  };
  pose();
  Object.assign(g.userData, { body, pose });
  return g;
}

// ---- textures ----
export function mudTex(seed = 1, { base = '#6e5642', repeat = [1, 1] } = {}) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      c.globalAlpha = 0.35 + r() * 0.4;
      c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 26, 3 + r() * 12, r() * 3, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '40,30,24' : '150,128,104'},${0.12 + r() * 0.2})`; c.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 2); }
  }, { repeat });
}
export function brickTex(base = '#9a4a34', seed = 1, rows = 14, { mortar = '#b9ab98', repeat = [1, 1] } = {}) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = mortar; c.fillRect(0, 0, w, h);
    const bh = h / rows, bw = bh * 2.2;
    for (let y = 0; y < rows; y++) for (let x = -1; x < w / bw + 1; x++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.12, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(x * bw + (y % 2) * bw * 0.5 + 2, y * bh + 2, bw - 4, bh - 4);
    }
  }, { repeat });
}

// ---- paintings (canvas draw functions: (c, w, h)) ----
const grad = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, s]) => g.addColorStop(k, s)); return g; };
export function drawAngel(c, w, h) {
  c.fillStyle = grad(c, 0, 0, 0, h, [[0, '#9fb6cf'], [0.6, '#e6dcc6'], [1, '#c9b48e']]); c.fillRect(0, 0, w, h);
  // wings
  c.fillStyle = '#f8f4ea';
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w * 0.5, h * 0.36); c.quadraticCurveTo(w * (0.5 + s * 0.52), h * 0.08, w * (0.5 + s * 0.44), h * 0.62); c.quadraticCurveTo(w * (0.5 + s * 0.2), h * 0.5, w * 0.5, h * 0.42); c.fill(); }
  c.strokeStyle = 'rgba(160,150,140,0.5)'; c.lineWidth = w * 0.006;
  for (const s of [-1, 1]) for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(w * 0.5, h * 0.38); c.lineTo(w * (0.5 + s * (0.1 + i * 0.065)), h * (0.18 + i * 0.075)); c.stroke(); }
  // robe and figure
  c.fillStyle = '#fbfaf4'; c.beginPath(); c.moveTo(w * 0.4, h * 0.36); c.lineTo(w * 0.6, h * 0.36); c.lineTo(w * 0.7, h * 0.95); c.lineTo(w * 0.3, h * 0.95); c.fill();
  c.strokeStyle = 'rgba(170,160,150,0.6)'; c.lineWidth = w * 0.008; for (const x of [0.42, 0.5, 0.58]) { c.beginPath(); c.moveTo(w * x, h * 0.45); c.lineTo(w * (x + (x - 0.5) * 0.6), h * 0.94); c.stroke(); }
  c.fillStyle = '#f0cfae'; c.beginPath(); c.arc(w * 0.5, h * 0.28, w * 0.07, 0, TAU); c.fill();
  c.fillStyle = '#c99a5a'; c.beginPath(); c.ellipse(w * 0.5, h * 0.24, w * 0.08, h * 0.04, 0, Math.PI, TAU); c.fill();
  c.strokeStyle = '#f2c44a'; c.lineWidth = w * 0.014; c.beginPath(); c.ellipse(w * 0.5, h * 0.18, w * 0.09, h * 0.018, 0, 0, TAU); c.stroke();
}
export function drawPeacock(c, w, h) {
  c.fillStyle = grad(c, 0, 0, 0, h, [[0, '#2f4a30'], [1, '#1f3424']]); c.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 160; i++) { c.fillStyle = ['#2f5a34', '#3f6a3c', '#244a2c', '#4f7a40'][i % 4]; c.beginPath(); c.ellipse(r() * w, r() * h, 8 + r() * 20, 4 + r() * 10, r() * 3, 0, TAU); c.fill(); }
  // the fanned tail of eyes, melting into the leaves
  for (let ring = 0; ring < 4; ring++) for (let a = -1.25; a <= 1.25; a += 0.21) {
    const R = w * (0.16 + ring * 0.1), x = w * 0.5 + Math.sin(a) * R, y = h * 0.66 - Math.cos(a) * R;
    c.fillStyle = '#3f7a5a'; c.beginPath(); c.ellipse(x, y, w * 0.035, w * 0.05, a, 0, TAU); c.fill();
    c.fillStyle = '#c9a84a'; c.beginPath(); c.arc(x, y, w * 0.022, 0, TAU); c.fill();
    c.fillStyle = '#1f4a8a'; c.beginPath(); c.arc(x, y, w * 0.013, 0, TAU); c.fill();
  }
  c.fillStyle = '#1f5aa0'; c.beginPath(); c.ellipse(w * 0.5, h * 0.66, w * 0.06, h * 0.08, 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(w * 0.5, h * 0.53, w * 0.03, h * 0.06, 0, 0, TAU); c.fill();
  c.fillStyle = '#e8d88a'; c.beginPath(); c.moveTo(w * 0.5, h * 0.46); c.lineTo(w * 0.53, h * 0.48); c.lineTo(w * 0.5, h * 0.49); c.fill();
}
export function drawFlamingos(c, w, h, { pale = false } = {}) {
  c.fillStyle = pale ? grad(c, 0, 0, 0, h, [[0, '#8fb0c8'], [0.7, '#d6e0e4'], [0.72, '#6a7a6a'], [1, '#4a5a4a']]) : grad(c, 0, 0, 0, h, [[0, '#a82a40'], [0.45, '#d8503a'], [0.7, '#e8804a'], [0.72, '#6a3040'], [1, '#4a2232']]); c.fillRect(0, 0, w, h);
  if (!pale) { c.fillStyle = '#ffc070'; c.beginPath(); c.arc(w * 0.62, h * 0.66, w * 0.1, Math.PI, TAU); c.fill(); }
  // flamingos, pink against the red sky, almost lost in it
  const bird = (x, y, s, flip) => {
    c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
    c.fillStyle = '#ee7f86';
    c.beginPath(); c.ellipse(0, 0, 30, 16, -0.15, 0, TAU); c.fill();
    c.strokeStyle = '#ee7f86'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(20, -6); c.bezierCurveTo(38, -30, 14, -48, 26, -66); c.stroke();
    c.fillStyle = '#ee7f86'; c.beginPath(); c.arc(28, -68, 7, 0, TAU); c.fill();
    c.fillStyle = '#2a1a22'; c.beginPath(); c.moveTo(32, -68); c.lineTo(42, -60); c.lineTo(34, -62); c.fill();
    c.strokeStyle = '#d96a72'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 14); c.lineTo(-2, 70); c.moveTo(6, 14); c.lineTo(12, 70); c.stroke();
    c.restore();
  };
  const r = rng(9);
  for (let i = 0; i < 9; i++) bird(w * (0.1 + r() * 0.8), h * (0.5 + r() * 0.16), (w / 512) * (0.8 + r() * 0.5), r() < 0.5);
  c.fillStyle = pale ? 'rgba(60,80,60,0.6)' : 'rgba(90,40,58,0.8)'; c.fillRect(0, h * 0.8, w, h * 0.2);
}
export function drawSketch(c, w, h) {
  c.fillStyle = '#f2ead6'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(120,110,90,0.25)'; c.lineWidth = 2; for (let y = h * 0.1; y < h; y += h * 0.07) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  // a bird: dark back, pale belly
  c.save(); c.translate(w * 0.5, h * 0.48);
  c.fillStyle = '#5a4430'; c.beginPath(); c.ellipse(0, 0, w * 0.3, h * 0.17, -0.1, Math.PI, TAU); c.fill();
  c.fillStyle = '#fbf7ee'; c.beginPath(); c.ellipse(0, 0, w * 0.3, h * 0.17, -0.1, 0, Math.PI); c.fill();
  c.strokeStyle = '#2a2026'; c.lineWidth = w * 0.012; c.beginPath(); c.ellipse(0, 0, w * 0.3, h * 0.17, -0.1, 0, TAU); c.stroke();
  c.fillStyle = '#5a4430'; c.beginPath(); c.arc(w * 0.27, -h * 0.13, w * 0.09, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#2a2026'; c.beginPath(); c.moveTo(w * 0.35, -h * 0.14); c.lineTo(w * 0.44, -h * 0.11); c.lineTo(w * 0.35, -h * 0.1); c.fill();
  c.restore();
  c.fillStyle = '#2a2026'; c.font = `800 ${w * 0.085}px ${FONT}`; c.textAlign = 'center';
  c.fillText('DARK', w * 0.5, h * 0.17); c.fillText('PALE', w * 0.5, h * 0.88);
  c.lineWidth = w * 0.012; c.beginPath(); c.moveTo(w * 0.5, h * 0.2); c.lineTo(w * 0.5, h * 0.29); c.moveTo(w * 0.5, h * 0.8); c.lineTo(w * 0.5, h * 0.69); c.stroke();
}
// a page of a book with a plate in it (the flamingo plate) and a column of print
export function drawPlatePage(c, w, h) {
  c.fillStyle = '#efe6d0'; c.fillRect(0, 0, w, h);
  c.save(); c.beginPath(); c.rect(w * 0.08, h * 0.08, w * 0.84, h * 0.6); c.clip(); c.translate(w * 0.08, h * 0.08); drawFlamingos(c, w * 0.84, h * 0.6); c.restore();
  c.strokeStyle = '#2a2026'; c.lineWidth = 3; c.strokeRect(w * 0.08, h * 0.08, w * 0.84, h * 0.6);
  c.fillStyle = 'rgba(42,32,38,0.6)'; for (let y = h * 0.74; y < h * 0.94; y += h * 0.04) c.fillRect(w * 0.1, y, w * (0.6 + ((y * 7) % 23) / 100), h * 0.012);
}

// a painting on a stretcher: a canvas with a thin gilt frame, face +z, centre at y = 0
export function painting(w, h, draw, { gilt = true, frame = '#5a3a24' } = {}) {
  const g = new THREE.Group(), t = 0.05, fm = gilt ? brass(0.35) : matte(frame, 0.6);
  for (const s of [-1, 1]) {
    g.add(M(rbox(t, h + t * 2, 0.05, 0.012), fm, { at: [s * (w / 2 + t / 2), 0, 0.02] }));
    g.add(M(rbox(w + t * 2, t, 0.05, 0.012), fm, { at: [0, s * (h / 2 + t / 2), 0.02] }));
  }
  g.add(M(new THREE.BoxGeometry(w, h, 0.03), [matte('#d9cfb8'), matte('#d9cfb8'), matte('#d9cfb8'), matte('#d9cfb8'), new THREE.MeshStandardMaterial({ map: canvasTex(512, Math.round((512 * h) / w), draw), roughness: 0.7, color: '#d2cec8' }), matte('#bfb39a')], { at: [0, 0, 0.015] }));
  return g;
}
// an easel with a painting on it (the painting's centre at easel.userData.board)
export function easelWith(draw, { w = 1.1, h = 1.3, bottom = 0.7 } = {}) {
  const e = F.easel({ w: w + 0.06, h: h + 0.06, bottom });
  const p = painting(w, h, draw, { gilt: false });
  p.position.z = 0.02;
  e.userData.board.add(p);
  return e;
}

// ---- small props ----
export function paintPot(color = '#f4f1ea', seed = 1) {
  const g = new THREE.Group();
  g.add(M(cyl(0.07, 0.12, 24), metal('#8a8e92', 0.4), { at: [0, 0.06, 0] }), M(new THREE.CircleGeometry(0.066, 24), paint(color), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.11, 0], cast: false }));
  g.add(M(new THREE.TorusGeometry(0.07, 0.006, 6, 24), steel(0.3), { rot: [Math.PI / 2, 0, 0], at: [0, 0.12, 0] }));
  g.add(M(new THREE.TorusGeometry(0.075, 0.004, 6, 24, Math.PI), steel(0.3), { at: [0, 0.12, 0], rot: [0, (seed % 3) * 0.6, 0] }));
  g.add(M(rbox(0.1, 0.06, 0.004, 0.002), matte(color === '#f4f1ea' ? '#5a432f' : '#f4f1ea', 0.6), { at: [0, 0.06, 0.071], cast: false }));
  return g;
}
// a brush along +y: the handle end at y = 0, the bristles' tip at y = len (held with the 'point' grip it runs along
// the forearm, tip forward)
export function brush(len = 0.26, tip = '#5a432f') {
  return G(M(cyl(0.0085, len * 0.72, 8, 0.006), paint('#b5342c'), { at: [0, len * 0.36, 0] }), M(cyl(0.01, len * 0.1, 10), brass(0.25), { at: [0, len * 0.77, 0] }), M(new THREE.ConeGeometry(0.011, len * 0.18, 10), matte(tip, 0.7), { at: [0, len * 0.91, 0] }));
}
export function palette() {
  const g = new THREE.Group(), r = rng(4);
  const sh = new THREE.Shape(); sh.absellipse(0, 0, 0.2, 0.14, 0, TAU);
  const hole = new THREE.Path(); hole.absellipse(-0.12, 0.04, 0.025, 0.025, 0, TAU); sh.holes.push(hole);
  g.add(M(new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }).rotateX(-Math.PI / 2), F.wood('#b98a55', 7, 0.5, 0.4)));
  ['#f4f1ea', '#5a432f', '#c44140', '#f0b83a', '#1981a0', '#ee7f86'].forEach((col, i) => g.add(M(new THREE.SphereGeometry(0.018, 10, 6, 0, TAU, 0, Math.PI / 2), paint(col), { at: [-0.04 + i * 0.045 - (i > 2 ? 0.12 : 0), 0.008, -0.06 + (i > 2 ? 0.09 : 0) + r() * 0.01], scale: [1, 0.5, 1], cast: false })));
  return g;
}
export function rag(color = '#d9cfb8', seed = 1) {
  const geo = new THREE.PlaneGeometry(0.3, 0.24, 8, 8), p = geo.attributes.position, r = rng(seed);
  for (let i = 0; i < p.count; i++) p.setZ(i, (r() - 0.5) * 0.03 + 0.02 * Math.sin(p.getX(i) * 30));
  geo.computeVertexNormals(); geo.rotateX(-Math.PI / 2);
  return M(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide }), { at: [0, 0.012, 0] });
}
export function wheelbarrow(color = '#2f6a8a') {
  const g = new THREE.Group(), w = F.wood('#9a6a3c', 3, 0.6, 0.3);
  g.add(M(lathe([[0.001, 0], [0.32, 0.02], [0.38, 0.28], [0.36, 0.3]], 4).rotateY(Math.PI / 4).scale(1.2, 1, 0.8), paint(color, { side: THREE.DoubleSide }), { at: [0, 0.32, 0] }));
  g.add(M(new THREE.TorusGeometry(0.17, 0.045, 10, 24), matte('#2a2228', 0.7), { at: [0.62, 0.17, 0], rot: [0, 0, 0] }), M(cyl(0.02, 0.12, 8), steel(0.3), { at: [0.62, 0.17, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(1.5, 0.05, 0.05, 0.012), w, { at: [-0.05, 0.36, s * 0.24], rot: [0, 0, -0.18] }));
    g.add(M(cyl(0.018, 0.32, 6), iron(), { at: [-0.3, 0.16, s * 0.24] }));
  }
  return g;
}
export function bench(len = 1.6, color = '#2f5a3a') {
  const g = new THREE.Group(), w = F.wood('#a06a3c', 9, 0.5, 0.5);
  for (let i = 0; i < 3; i++) g.add(M(rbox(len, 0.035, 0.1, 0.01), w, { at: [0, 0.45, -0.12 + i * 0.12] }));
  for (let i = 0; i < 2; i++) g.add(M(rbox(len, 0.08, 0.025, 0.01), w, { at: [0, 0.68 + i * 0.14, -0.2], rot: [-0.15, 0, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.05, 0.9, 0.42, 0.01), paint(color), { at: [s * (len / 2 - 0.12), 0.45, -0.04], scale: [1, 1, 1] }));
  return g;
}
export function hut(seed = 1) {
  const g = new THREE.Group(), pl = mapped(plankTex('#7a6448', 40 + seed, 9, [2, 1]), 0.85);
  g.add(M(new THREE.BoxGeometry(3.2, 2.4, 2.4), pl, { at: [0, 1.2, 0] }));
  const roof = M(new THREE.BoxGeometry(3.6, 0.1, 2.9), mapped(signTex([''], { w: 64, h: 64, bg: '#3a3a40', border: null }), 0.7), { at: [0, 2.5, 0], rot: [0.12, 0, 0] });
  g.add(roof);
  g.add(M(rbox(0.9, 1.9, 0.06, 0.01), mapped(plankTex('#5a4632', 61, 4), 0.85), { at: [-0.7, 0.95, 1.22] }), M(cyl(0.025, 0.08, 8), brass(0.3), { at: [-0.4, 1.0, 1.27], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.8, 0.6), glass('#9ab8c8', 0.6), { at: [0.8, 1.45, 1.21], cast: false }));
  for (const dx of [-0.42, 0.42]) g.add(M(rbox(0.05, 0.7, 0.06, 0.01), paint('#e8e2d2'), { at: [0.8 + dx, 1.45, 1.23] }));
  for (const dy of [-0.32, 0.32]) g.add(M(rbox(0.9, 0.05, 0.06, 0.01), paint('#e8e2d2'), { at: [0.8, 1.45 + dy, 1.23] }));
  g.add(M(cyl(0.08, 0.9, 10), iron(), { at: [1.2, 2.8, -0.6] }));
  g.add(M(new THREE.PlaneGeometry(1.2, 0.36), mapped(signTex(['CONTRACTOR'], { w: 512, h: 150, bg: '#efe6d0', border: '#2a2430' }), 0.6), { at: [0.2, 2.15, 1.215], cast: false }));
  return g;
}
export function lampPost(h = 3.6) {
  const g = new THREE.Group();
  g.add(M(cyl(0.05, h, 10, 0.07), iron(), { at: [0, h / 2, 0] }), M(cyl(0.12, 0.2, 10), iron(), { at: [0, 0.1, 0] }));
  g.add(M(new THREE.CylinderGeometry(0.16, 0.1, 0.36, 6, 1, true), glass('#f6ead0', 0.5), { at: [0, h + 0.18, 0] }), M(new THREE.ConeGeometry(0.2, 0.18, 6), iron(), { at: [0, h + 0.45, 0] }));
  g.add(M(cyl(0.02, 0.6, 6), iron(), { at: [0.25, h - 0.3, 0], rot: [0, 0, Math.PI / 2] }));
  return g;
}
export function birch(hgt = 7, seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  const bark = canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#e9e5dc'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(40,36,40,0.8)'; c.fillRect(r() * w, r() * h, 4 + r() * 14, 2 + r() * 3); } });
  g.add(M(cyl(0.12, hgt * 0.72, 10, 0.07), mapped(bark, 0.8), { at: [0, hgt * 0.36, 0], rot: [0, 0, (r() - 0.5) * 0.06] }));
  const greens = ['#8aa64c', '#6f8f40', '#a2b85a', '#5f7f3a'];
  for (let i = 0; i < 9; i++) {
    const s = hgt * (0.09 + r() * 0.06);
    g.add(M(new THREE.IcosahedronGeometry(s, 1), new THREE.MeshStandardMaterial({ color: greens[i % 4], roughness: 1, flatShading: true }), { at: [(r() - 0.5) * hgt * 0.3, hgt * (0.55 + r() * 0.4), (r() - 0.5) * hgt * 0.3] }));
  }
  return g;
}
export function fern(seed = 1, s = 1) {
  const r = rng(seed), g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#4f7f3a', roughness: 0.9, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + r(), geo = new THREE.PlaneGeometry(0.1 * s, 0.6 * s, 1, 4), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const y = p.getY(k) + 0.3 * s; p.setZ(k, -0.25 * y * y / s); p.setX(k, p.getX(k) * (1 - y / (0.7 * s))); }
    geo.translate(0, 0.3 * s, 0); geo.computeVertexNormals();
    g.add(M(geo, m, { rot: [0.9, a, 0], cast: false }));
  }
  return g;
}
export function mushroom(s = 1, cap = '#c44140') {
  return G(M(cyl(0.012 * s, 0.05 * s, 8, 0.016 * s), matte('#efe6d0', 0.8), { at: [0, 0.025 * s, 0] }), M(new THREE.SphereGeometry(0.035 * s, 14, 8, 0, TAU, 0, Math.PI / 2), paint(cap), { at: [0, 0.048 * s, 0], scale: [1, 0.6, 1] }));
}
export function stoneWall(len = 6, seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  for (let i = 0; i < len / 0.32; i++) for (let row = 0; row < 3; row++) {
    const s = 0.16 + r() * 0.08;
    g.add(M(new THREE.DodecahedronGeometry(s, 0), matte(['#8a8590', '#9a948a', '#7a7480', '#a8a296'][(i + row) % 4], 0.95), { at: [-len / 2 + i * 0.32 + (row % 2) * 0.15, s * 0.8 + row * 0.26, (r() - 0.5) * 0.1], rot: [r() * 3, r() * 3, r() * 3], scale: [1.2, 0.8, 1] }));
  }
  return g;
}

// ---- a room: floor, back wall with windows, side walls, a picture rail; open at the front (+z) ----
export function roomShell({ x0 = -4.5, x1 = 4.5, back = -3, front = 5, h = 3.2, wall = '#cdbfa6', dado = '#7a5a40', floor = '#8a5a34', windows = [], view = null, ceiling = '#e8e0d0', seed = 1, sky = false } = {}) {
  const g = new THREE.Group();
  g.add(M(new THREE.PlaneGeometry(x1 - x0, front - back), F.wood(floor, 30 + seed, 0.45, 0.5), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (back + front) / 2], cast: false }));
  const wm = paint(wall, { roughness: 0.8, clearcoat: 0.05 }), dm = F.wood(dado, 40 + seed, 0.5, 0.5);
  const box = (a, b, y0, y1, z0, z1, m) => g.add(M(new THREE.BoxGeometry(b - a, y1 - y0, z1 - z0), m, { at: [(a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2] }));
  const T = 0.2, holes = [...windows].sort((a, b) => a.x - b.x);
  let cx = x0 - T;
  for (const wdw of holes) {
    const a = wdw.x - wdw.w / 2, b = wdw.x + wdw.w / 2;
    box(cx, a, 0, h, back - T, back, wm); box(a, b, 0, wdw.y0, back - T, back, wm); box(a, b, wdw.y1, h, back - T, back, wm);
    cx = b;
  }
  box(cx, x1 + T, 0, h, back - T, back, wm);
  box(x0 - T, x0, 0, h, back, front, wm);
  box(x1, x1 + T, 0, h, back, front, wm);
  // wood panelling to dado height, a picture rail, skirting, ceiling with a cornice
  g.add(M(new THREE.BoxGeometry(x1 - x0, 1.0, 0.03), dm, { at: [(x0 + x1) / 2, 0.5, back + 0.015] }));
  for (const s of [x0, x1]) g.add(M(new THREE.BoxGeometry(0.03, 1.0, front - back), dm, { at: [s + (s === x0 ? 0.015 : -0.015), 0.5, (back + front) / 2] }));
  g.add(M(rbox(x1 - x0, 0.05, 0.05, 0.01), dm, { at: [(x0 + x1) / 2, 1.02, back + 0.04] }), M(rbox(x1 - x0, 0.04, 0.04, 0.01), dm, { at: [(x0 + x1) / 2, h - 0.5, back + 0.02] }));
  g.add(M(new THREE.PlaneGeometry(x1 - x0 + 0.4, front - back), matte(ceiling, 0.9), { rot: [Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, h, (back + front) / 2], cast: false }));
  g.add(M(rbox(x1 - x0, 0.12, 0.12, 0.02), paint('#efe8d8'), { at: [(x0 + x1) / 2, h - 0.06, back + 0.06] }));
  for (const wdw of holes) {
    const ww = wdw.w, wh = wdw.y1 - wdw.y0, wy = (wdw.y0 + wdw.y1) / 2;
    if (view) g.add(M(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: view, fog: false }), { at: [wdw.x, wy, back - T - 0.02], cast: false }));
    const fm = paint('#efe8d8', { roughness: 0.4 });
    for (const dx of [-ww / 2, 0, ww / 2]) g.add(M(rbox(0.05, wh, 0.06, 0.01), fm, { at: [wdw.x + dx, wy, back - 0.05] }));
    for (const dy of [-wh / 2, -wh / 6, wh / 6, wh / 2]) g.add(M(rbox(ww, 0.04, 0.06, 0.01), fm, { at: [wdw.x, wy + dy, back - 0.05] }));
    g.add(M(rbox(ww + 0.2, 0.05, 0.22, 0.01), fm, { at: [wdw.x, wdw.y0, back + 0.05] }));
  }
  const wallAt = (x, y, o, dz = 0) => { o.position.set(x, y, back + dz); g.add(o); return o; };
  return { g, wall: wallAt };
}
// what a window looks out on: a pale sky over trees (no real place)
export function treeView(seed = 9, { top = '#9fc2e0', low = '#eef2ea' } = {}) {
  return canvasTex(512, 340, (c, w, h) => {
    c.fillStyle = grad(c, 0, 0, 0, h, [[0, top], [1, low]]); c.fillRect(0, 0, w, h);
    const r = rng(seed);
    for (let i = 0; i < 14; i++) { c.fillStyle = ['#6f8f50', '#5a7f44', '#88a25a'][i % 3]; c.beginPath(); c.arc(i * 40 + r() * 20, h * (0.62 + r() * 0.2), 34 + r() * 26, 0, TAU); c.fill(); }
    c.fillStyle = '#7a8a5a'; c.fillRect(0, h * 0.86, w, h * 0.14);
  });
}
// a stack of books on a surface; returns a group sitting on y = 0
export function bookPile(n = 4, seed = 1, w = 0.3) {
  const r = rng(seed), g = new THREE.Group();
  let y = 0;
  for (let i = 0; i < n; i++) {
    const hh = 0.035 + r() * 0.03, ww = w * (0.8 + r() * 0.3);
    const col = ['#7a2a2a', '#2f4a6a', '#3f5a3a', '#6a4a2a', '#2a2a30'][(i + seed) % 5];
    g.add(M(rbox(ww, hh, ww * 0.72, 0.006), paint(col, { roughness: 0.5 }), { at: [0, y + hh / 2, 0], rot: [0, (r() - 0.5) * 0.4, 0] }));
    g.add(M(rbox(ww * 0.96, hh * 0.8, ww * 0.7, 0.004), matte('#efe6d0', 0.8), { at: [0.008, y + hh / 2, 0.006], rot: [0, (r() - 0.5) * 0.02, 0] }));
    y += hh;
  }
  g.userData.top = y;
  return g;
}
// an open book lying flat, a page drawing on each side; top toward -z
export function openBook(drawL, drawR, { w = 0.44, d = 0.32, thick = 0.04, cover = '#5a2a2a' } = {}) {
  const g = new THREE.Group();
  g.add(M(rbox(w + 0.02, 0.01, d + 0.02, 0.004), paint(cover, { roughness: 0.5 }), { at: [0, 0.005, 0] }));
  for (const [s, draw] of [[-1, drawL], [1, drawR]]) {
    g.add(M(rbox(w / 2 - 0.01, thick, d, 0.006), matte('#efe6d0', 0.8), { at: [s * (w / 4), 0.01 + thick / 2, 0] }));
    const pg = F.card(canvasTex(256, Math.round((256 * d) / (w / 2)), draw), w / 2 - 0.02, d - 0.01, { flat: true, rough: 0.7 });
    pg.position.set(s * (w / 4), 0.011 + thick, 0);
    pg.rotation.z = s * -0.04;
    g.add(pg);
  }
  g.userData.top = 0.012 + thick;
  return g;
}
export const drawText = (c, w, h) => { c.fillStyle = '#efe6d0'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(42,32,38,0.55)'; for (let y = h * 0.08; y < h * 0.94; y += h * 0.045) c.fillRect(w * 0.1, y, w * (0.66 + ((y * 13) % 17) / 100), h * 0.014); };
export { G, M, at, rbox, cyl, lathe, pipe, F, paint, matte, mapped, metal, brass, steel, iron, glass, glow, canvasTex, signTex, plankTex, rng };
