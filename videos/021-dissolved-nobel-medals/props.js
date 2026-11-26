// 021 props: the hero objects, shared by the places.
//   makeMedal({ name })        a glossy gold medal of our own design (a generic profile and a laurel; the reverse has a
//                              wreath round an engraved name plate). Origin at its centre, obverse facing +z.
//   makeFlask()                a wide-necked conical flask with its acid. ORIGIN AT THE NECK GRIP (FLASK_GRIP above the
//                              base), so a hand that reaches the flask's position holds it by the neck.
//                              userData: { setLevel(k), setColor(c), liquid, inside (a group in base space), mouth }
//   reagent(label, color, o)   a glass-stoppered reagent bottle with a paper label. Origin at its base.
//   people looks: HEVESY, COLLEAGUE, BOHR, FRANCK, PRESENTER, SOLDIER, WORKER
// Everything here is built once; the places move it as a pure function of time.
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng } from '@kit/toy/parts.js';

export const TAU = Math.PI * 2;
export const GOLD_C = '#f2bd4c';
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const sm = (x) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
export const lerp = (a, b, k) => a + (b - a) * k;

// ---- the people (stick figures, not likenesses) ----
export const HEVESY = { costume: { kind: 'labcoat', shirt: '#9fbfe0', tie: '#7a2f2b' }, hair: 'side', hairColor: '#3a2a22', moustache: true };
export const COLLEAGUE = { costume: { kind: 'labcoat', coat: '#e8e2d2', shirt: '#d9c27a', tie: '#2e5f4f' }, hair: 'short', hairColor: '#1f1a18', glasses: true };
export const BOHR = { costume: { kind: 'suit', jacket: '#5a4c40', tie: '#2f4a6a' }, hair: 'short', hairColor: '#6a4a30' };
export const FRANCK = { costume: { kind: 'suit', jacket: '#2f3a52', tie: '#a3322e' }, hair: 'side', hairColor: '#d9d4cc', glasses: true, moustache: true };
export const PRESENTER = { costume: { kind: 'suit', jacket: '#3a3a40', tie: '#c9a24a' }, hair: 'short', hairColor: '#4a3020' };
// soldiers: plain field-grey uniform, steel helmet; no ribbons, no badges, no insignia of any kind
export const SOLDIER = { costume: { kind: 'uniform', cloth: '#6b7064', shirt: '#8f927f', tie: '#55594c', belt: '#2e2a26', ribbons: false }, hat: 'helmet', hatOpt: { color: '#5a5f55' } };
export const SOLDIER_CAP = { ...SOLDIER, hat: 'peaked', hatOpt: { color: '#5c6157', band: '#3e423a' } };
export const WORKER = { costume: { kind: 'overalls', denim: '#4a5a6a', shirt: '#e9dcc0', kerchief: false }, hat: 'cap', hatOpt: { color: '#3a3a40', band: '#222' }, hairColor: '#5b3a26' };

// ---- the medal ----------------------------------------------------------------------
// Height map and colour drawn on one canvas: a profile facing left with a laurel under it, a beaded rim. Our own design.
function obverseTex(bump) {
  return canvasTex(512, 512, (c, w, h) => {
    const cx = w / 2, cy = h / 2, R = w / 2;
    c.fillStyle = bump ? '#5a5a5a' : '#f0bc50'; c.fillRect(0, 0, w, h);
    if (!bump) { const gr = c.createRadialGradient(cx * 0.7, cy * 0.6, 10, cx, cy, R); gr.addColorStop(0, '#ffe08a'); gr.addColorStop(1, '#d99a2c'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }
    const hi = bump ? '#d8d8d8' : 'rgba(255,236,170,0.55)', lo = bump ? '#2a2a2a' : 'rgba(150,90,20,0.35)';
    // beaded border
    c.fillStyle = hi;
    for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU; c.beginPath(); c.arc(cx + Math.cos(a) * R * 0.9, cy + Math.sin(a) * R * 0.9, 5, 0, TAU); c.fill(); }
    c.strokeStyle = lo; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, R * 0.85, 0, TAU); c.stroke();
    // the bust: a head facing left, neck and shoulders cut by a curve
    c.save(); c.translate(cx + 14, cy - 8);
    c.fillStyle = bump ? '#bdbdbd' : 'rgba(255,226,140,0.5)';
    c.beginPath();
    c.moveTo(40, -120); c.bezierCurveTo(-20, -128, -64, -96, -70, -50); // crown to brow
    c.lineTo(-92, -22); c.lineTo(-74, -14); // nose
    c.bezierCurveTo(-80, 4, -70, 12, -78, 24); c.lineTo(-68, 34); // lips, chin
    c.bezierCurveTo(-60, 52, -30, 58, -20, 64); // jaw
    c.lineTo(-24, 96); c.bezierCurveTo(-60, 108, -90, 128, -100, 150); // neck and chest
    c.lineTo(110, 150); c.bezierCurveTo(100, 110, 84, 96, 60, 84); // shoulder
    c.bezierCurveTo(90, 40, 96, -60, 40, -120);
    c.closePath(); c.fill();
    c.strokeStyle = lo; c.lineWidth = 5; c.stroke();
    // ear and hair lines
    c.beginPath(); c.ellipse(18, -8, 12, 20, 0, 0, TAU); c.stroke();
    c.lineWidth = 3;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-30 + i * 14, -100 + i * 4); c.quadraticCurveTo(10 + i * 10, -70 + i * 8, 60, -40 + i * 12); c.stroke(); }
    c.restore();
    // a laurel along the bottom
    laurel(c, cx, cy, R * 0.74, Math.PI * 0.18, Math.PI * 0.82, hi, lo);
    // lettering on the rim: dashes (no real inscription)
    c.fillStyle = lo;
    for (let i = 0; i < 26; i++) { const a = Math.PI * (1.08 + (i / 25) * 0.84); c.save(); c.translate(cx + Math.cos(a) * R * 0.76, cy + Math.sin(a) * R * 0.76); c.rotate(a + Math.PI / 2); c.fillRect(-7, -9, 14, 18); c.restore(); }
  });
}
function laurel(c, cx, cy, r, a0, a1, hi, lo) {
  for (let i = 0; i <= 14; i++) {
    const a = a0 + ((a1 - a0) * i) / 14;
    for (const s of [-1, 1]) {
      c.save(); c.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.rotate(a + s * 0.7);
      c.fillStyle = hi; c.beginPath(); c.ellipse(0, s * 10, 7, 15, 0, 0, TAU); c.fill();
      c.strokeStyle = lo; c.lineWidth = 2.5; c.stroke();
      c.restore();
    }
  }
}
function reverseTex(bump, name) {
  return canvasTex(512, 512, (c, w, h) => {
    const cx = w / 2, cy = h / 2, R = w / 2;
    c.fillStyle = bump ? '#5a5a5a' : '#eab64a'; c.fillRect(0, 0, w, h);
    if (!bump) { const gr = c.createRadialGradient(cx * 1.3, cy * 0.6, 10, cx, cy, R); gr.addColorStop(0, '#ffe08a'); gr.addColorStop(1, '#d4952a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }
    const hi = bump ? '#d8d8d8' : 'rgba(255,236,170,0.55)', lo = bump ? '#2a2a2a' : 'rgba(140,80,16,0.5)';
    c.fillStyle = hi;
    for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU; c.beginPath(); c.arc(cx + Math.cos(a) * R * 0.9, cy + Math.sin(a) * R * 0.9, 5, 0, TAU); c.fill(); }
    laurel(c, cx, cy, R * 0.7, Math.PI * 0.55, Math.PI * 2.45, hi, lo);
    // the plate with the engraved name
    c.fillStyle = bump ? '#9a9a9a' : 'rgba(255,240,190,0.55)';
    c.beginPath(); c.roundRect(cx - 150, cy - 56, 300, 112, 14); c.fill();
    c.strokeStyle = lo; c.lineWidth = 6; c.stroke();
    if (name) {
      c.fillStyle = bump ? '#202020' : '#7a4a10';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      let size = 58; c.font = `800 ${size}px Poppins, "Arial Black", sans-serif`;
      const m = c.measureText(name).width; if (m > 260) { size *= 260 / m; c.font = `800 ${size}px Poppins, "Arial Black", sans-serif`; }
      c.fillText(name, cx, cy + 4);
    }
  });
}
const medalMats = new Map();
function medalMat(side, name) {
  const k = side + '|' + name;
  if (!medalMats.has(k)) {
    const map = side === 'o' ? obverseTex(false) : reverseTex(false, name), bump = side === 'o' ? obverseTex(true) : reverseTex(true, name);
    bump.colorSpace = THREE.NoColorSpace;
    for (const tx of [map, bump]) { tx.center.set(0.5, 0.5); tx.rotation = side === 'o' ? -Math.PI / 2 : Math.PI / 2; }
    medalMats.set(k, new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 2.2, metalness: 1, roughness: 0.22, envMapIntensity: 1.25 }));
  }
  return medalMats.get(k).clone(); // each medal fades on its own
}
export function makeMedal({ r = 0.055, t = 0.011, name = null } = {}) {
  const g = new THREE.Group();
  const edge = new THREE.MeshStandardMaterial({ color: '#f0b84a', metalness: 1, roughness: 0.18, envMapIntensity: 1.3 });
  const fo = medalMat('o', ''), fr = medalMat('r', name || '');
  const body = M(new THREE.CylinderGeometry(r, r, t, 48, 1), [edge, fo, fr], { rot: [Math.PI / 2, 0, 0] }); // top cap (+z) = obverse
  g.add(body);
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(r * 0.985, t * 0.18, 8, 48), edge, { at: [0, 0, s * t * 0.5] })); // raised rims
  g.userData = { mats: [edge, fo, fr], r, t };
  // fade: 0 = whole, 1 = gone (thinner, smaller, see-through)
  g.userData.fade = (k) => {
    const v = clamp01(k);
    g.visible = v < 0.999;
    g.scale.set(1 - 0.45 * v, 1 - 0.45 * v, 1 - 0.75 * v);
    for (const m of g.userData.mats) { m.transparent = v > 0.001; m.opacity = 1 - v; m.depthWrite = v < 0.5; }
  };
  return g;
}

// ---- the flask --------------------------------------------------------------------------
export const FLASK = { H: 0.4, R0: 0.15, NECK: 0.062, CONE0: 0.03, CONE1: 0.27, GRIP: 0.31 };
const rAtY = (y) => (y < FLASK.CONE0 ? FLASK.R0 : y > FLASK.CONE1 ? FLASK.NECK : lerp(FLASK.R0, FLASK.NECK, (y - FLASK.CONE0) / (FLASK.CONE1 - FLASK.CONE0)));
const liquidGeo = new Map();
function liquidFor(level) {
  const q = Math.round(level * 500) / 500;
  if (!liquidGeo.has(q)) {
    const pts = [[0, 0.008], [rAtY(0.01) - 0.008, 0.008]];
    for (const y of [FLASK.CONE0, 0.08, 0.13, 0.18, 0.23, FLASK.CONE1]) if (y < q) pts.push([rAtY(y) - 0.008, y]);
    pts.push([rAtY(q) - 0.008, q], [0, q]);
    liquidGeo.set(q, lathe(pts, 40));
  }
  return liquidGeo.get(q);
}
export function makeFlask() {
  const g = new THREE.Group(), base = new THREE.Group();
  base.position.y = -FLASK.GRIP; // origin at the neck grip
  g.add(base);
  const P = [[0.001, 0], [FLASK.R0 - 0.02, 0], [FLASK.R0, 0.012], [FLASK.R0, FLASK.CONE0], [FLASK.NECK, FLASK.CONE1], [FLASK.NECK, FLASK.H - 0.012], [FLASK.NECK + 0.012, FLASK.H - 0.006], [FLASK.NECK + 0.01, FLASK.H], [FLASK.NECK - 0.004, FLASK.H]];
  const gl = new THREE.MeshPhysicalMaterial({ color: '#e6f2f6', roughness: 0.03, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.14, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide });
  const shell = M(lathe(P, 48), gl, { cast: false });
  shell.renderOrder = 3;
  base.add(shell);
  // graduation marks and a white enamel patch
  for (let i = 1; i <= 4; i++) { const y = 0.04 + i * 0.045; base.add(M(new THREE.TorusGeometry(rAtY(y) + 0.001, 0.0016, 4, 40, 0.7), matte('#f4f1e6', 0.6), { at: [0, y, 0], rot: [Math.PI / 2, 0, -0.35 + Math.PI / 2], cast: false })); }
  base.add(M(new THREE.PlaneGeometry(0.06, 0.035), matte('#f4f1e6', 0.6), { at: [0, 0.07, rAtY(0.07) + 0.004], rot: [-0.38, 0, 0], cast: false }));
  // the liquid
  const liqMat = new THREE.MeshPhysicalMaterial({ color: '#f1e08e', roughness: 0.06, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.4, envMapIntensity: 1.2, depthWrite: false, emissive: new THREE.Color('#3a2a08'), emissiveIntensity: 0.3 });
  const liquid = M(liquidFor(0.12), liqMat, { cast: false });
  liquid.renderOrder = 2;
  base.add(liquid);
  const inside = new THREE.Group(); // medals and bubbles go here (base space: y = 0 is the bottom)
  base.add(inside);
  // bubbles: rising from the medals while the acid works
  const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhysicalMaterial({ color: '#fffbe8', roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1, depthWrite: false }), 26);
  bub.castShadow = false; bub.renderOrder = 4;
  { const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < bub.count; i++) bub.setMatrixAt(i, z); } // hidden until bubbles() runs
  base.add(bub);
  const _d = new THREE.Object3D();
  let level = 0.12;
  g.userData = {
    base, inside, liquid, liqMat, bub,
    mouth: new THREE.Vector3(0, FLASK.H - FLASK.GRIP, 0),
    setLevel(k) { if (k !== level) { level = k; liquid.geometry = liquidFor(k); } },
    get level() { return level; },
    setColor(c, e = 0.3, o = 0.4) { liqMat.color.set(c); liqMat.emissive.set(c).multiplyScalar(0.2); liqMat.emissiveIntensity = e; liqMat.opacity = o; },
    // bubbles: amount 0..1, a pure function of t
    bubbles(t, amount) {
      const r = rng(7);
      for (let i = 0; i < bub.count; i++) {
        const ph = r(), sp = 0.07 + r() * 0.06, a = r() * TAU, rr = 0.01 + r() * 0.05, on = r() < amount;
        const life = (level - 0.02) / sp, u = ((t * 1 + ph * life) % life) / life;
        const y = 0.02 + u * (level - 0.025);
        _d.position.set(Math.cos(a) * rr + Math.sin(t * 3 + i) * 0.004, y, Math.sin(a) * rr * 0.6);
        _d.scale.setScalar(on ? 0.004 + 0.004 * u : 0);
        _d.updateMatrix(); bub.setMatrixAt(i, _d.matrix);
      }
      bub.instanceMatrix.needsUpdate = true;
    },
  };
  return g;
}
// where a medal lies in the flask, leaning (base space); i = 0 or 1
export const MEDAL_REST = [{ pos: [-0.03, 0.06, 0.012], rot: [-0.32, 0.25, 0.18] }, { pos: [0.035, 0.058, -0.01], rot: [0.28, -0.4, -0.22] }];

// ---- glassware and bottles -------------------------------------------------------------------
function labelCanvas(text, sub, color) {
  return canvasTex(256, 160, (c, w, h) => {
    c.fillStyle = '#f3ecd8'; c.fillRect(0, 0, w, h);
    c.fillStyle = color; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 18, w, 18);
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let s = 70; c.font = `800 ${s}px Poppins, "Arial Black", sans-serif`;
    const m = c.measureText(text).width; if (m > w - 30) { s *= (w - 30) / m; c.font = `800 ${s}px Poppins, "Arial Black", sans-serif`; }
    c.fillText(text, w / 2, h * 0.5);
    if (sub) { c.font = '800 20px Poppins, sans-serif'; c.fillText(sub, w / 2, h * 0.78); }
  });
}
// glass reagent bottle with a ground stopper and a label: color = what is inside (null = empty)
export function reagent(label, color = '#cfe3ea', { h = 0.26, r = 0.06, amber = false, fill = 0.7, sub = null, band = '#a3322e' } = {}) {
  const g = new THREE.Group();
  const glassCol = amber ? '#9a5a1e' : '#dbeef2';
  const shell = M(lathe([[0.001, 0], [r - 0.008, 0], [r, 0.01], [r, h * 0.72], [r * 0.45, h * 0.86], [r * 0.32, h * 0.9], [r * 0.32, h * 0.96], [0.001, h * 0.96]], 32), new THREE.MeshPhysicalMaterial({ color: glassCol, roughness: 0.04, clearcoat: 1, transparent: true, opacity: amber ? 0.72 : 0.3, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide }), { cast: false });
  shell.renderOrder = 3;
  g.add(shell);
  if (color && fill > 0) {
    const lq = M(lathe([[0.001, 0.006], [r - 0.006, 0.006], [r - 0.006, h * 0.72 * fill], [0.001, h * 0.72 * fill]], 28), new THREE.MeshPhysicalMaterial({ color, roughness: 0.08, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false }), { cast: false });
    lq.renderOrder = 2;
    g.add(lq);
  }
  g.add(M(lathe([[0.001, 0], [r * 0.3, 0], [r * 0.3, 0.03], [r * 0.5, 0.045], [r * 0.5, 0.06], [0.001, 0.065]], 20), new THREE.MeshPhysicalMaterial({ color: amber ? '#7a4a1a' : '#e6f0f2', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.8 }), { at: [0, h * 0.94, 0] }));
  if (label) g.add(M(new THREE.CylinderGeometry(r + 0.002, r + 0.002, h * 0.34, 32, 1, true, -0.9, 1.8), mapped(labelCanvas(label, sub, band), 0.7), { at: [0, h * 0.36, 0], cast: false }));
  g.userData.mouth = new THREE.Vector3(0, h * 0.96, 0);
  return g;
}
// beaker with a spout and white marks
export function beaker(h = 0.16, r = 0.06, liquid = '#bfe0ee', level = 0.5) {
  const g = new THREE.Group();
  const s = M(lathe([[0.001, 0], [r - 0.006, 0], [r, 0.008], [r, h], [r + 0.006, h + 0.004], [r - 0.002, h + 0.004]], 32), new THREE.MeshPhysicalMaterial({ color: '#e6f2f6', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.24, envMapIntensity: 2.4, depthWrite: false, side: THREE.DoubleSide }), { cast: false });
  s.renderOrder = 3;
  g.add(s);
  for (let i = 1; i <= 3; i++) g.add(M(new THREE.TorusGeometry(r + 0.0008, 0.0012, 4, 24, 0.5), matte('#f4f1e6', 0.6), { at: [0, (h * i) / 4, 0], rot: [Math.PI / 2, 0, 1.2], cast: false }));
  if (liquid && level > 0) { const l = M(cyl(r - 0.005, h * level, 28), new THREE.MeshPhysicalMaterial({ color: liquid, roughness: 0.06, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false }), { at: [0, (h * level) / 2 + 0.004, 0], cast: false }); l.renderOrder = 2; g.add(l); }
  return g;
}
export function testTubeRack(n = 6, seed = 1) {
  const g = new THREE.Group(), r = rng(seed), wd = matte('#a8794a', 0.55);
  g.add(M(rbox(0.34, 0.02, 0.09, 0.006), wd, { at: [0, 0.01, 0] }), M(rbox(0.34, 0.02, 0.09, 0.006), wd, { at: [0, 0.11, 0] }));
  for (const x of [-0.16, 0.16]) g.add(M(rbox(0.02, 0.12, 0.09, 0.004), wd, { at: [x, 0.06, 0] }));
  const cols = ['#e2593a', '#5fb4e6', '#7ac36a', '#f0c84a', '#c06ad0', '#e8e4da'];
  for (let i = 0; i < n; i++) {
    const x = -0.13 + (i * 0.26) / (n - 1), lv = 0.03 + r() * 0.06;
    const tube = M(lathe([[0.001, 0.02], [0.012, 0.024], [0.012, 0.17], [0.014, 0.172]], 14), new THREE.MeshPhysicalMaterial({ color: '#e6f2f6', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.3, depthWrite: false }), { at: [x, 0, 0], cast: false });
    g.add(tube, M(cyl(0.0105, lv, 12), new THREE.MeshPhysicalMaterial({ color: cols[i % cols.length], roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.75 }), { at: [x, 0.024 + lv / 2, 0], cast: false }));
  }
  return g;
}
export function bunsen(lit = false) {
  const g = new THREE.Group();
  g.add(M(lathe([[0.001, 0], [0.05, 0], [0.05, 0.012], [0.03, 0.02], [0.001, 0.02]], 24), iron(0.4)));
  g.add(M(cyl(0.012, 0.13, 14), brass(0.22), { at: [0, 0.085, 0] }), M(new THREE.TorusGeometry(0.014, 0.004, 6, 14), brass(0.2), { at: [0, 0.05, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(pipe([[0.012, 0.03, 0], [0.06, 0.02, 0.02], [0.12, 0.0, 0.08]], 0.006, 6, 10), matte('#c44140', 0.6)));
  if (lit) g.add(M(new THREE.ConeGeometry(0.012, 0.06, 10), glow('#6fb8ff', 2.2), { at: [0, 0.18, 0], cast: false }));
  return g;
}
const iron = (r) => metal('#2a2a32', r, { metalness: 0.7 });
export function ringStand(h = 0.6) {
  const g = new THREE.Group();
  g.add(M(rbox(0.22, 0.02, 0.14, 0.006), iron(0.45), { at: [0, 0.01, 0] }), M(cyl(0.008, h, 10), steel(0.25), { at: [-0.07, h / 2, 0] }));
  g.add(M(new THREE.TorusGeometry(0.05, 0.005, 6, 24), steel(0.25), { at: [0.0, h * 0.55, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.004, 0.07, 6), steel(0.25), { at: [-0.04, h * 0.55, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(rbox(0.03, 0.03, 0.03, 0.006), brass(0.3), { at: [-0.07, h * 0.55, 0] }), M(rbox(0.03, 0.03, 0.03, 0.006), brass(0.3), { at: [-0.07, h * 0.82, 0] }));
  g.add(M(cyl(0.004, 0.1, 6), steel(0.25), { at: [-0.02, h * 0.82, 0], rot: [0, 0, Math.PI / 2] }), M(rbox(0.04, 0.02, 0.025, 0.006), matte('#c9a070', 0.7), { at: [0.035, h * 0.82, 0] }));
  return g;
}
export function mortar() {
  const g = G(M(lathe([[0.001, 0], [0.05, 0], [0.065, 0.03], [0.07, 0.06], [0.06, 0.062], [0.05, 0.03], [0.001, 0.02]], 24), paint('#efece4', { roughness: 0.5 })));
  g.add(M(cyl(0.01, 0.11, 10, 0.016), paint('#efece4', { roughness: 0.5 }), { at: [0.02, 0.07, 0], rot: [0, 0, -0.5] }));
  return g;
}
export function washBottle() {
  const g = new THREE.Group();
  g.add(M(lathe([[0.001, 0], [0.04, 0], [0.042, 0.02], [0.042, 0.12], [0.02, 0.15], [0.012, 0.16], [0.001, 0.16]], 24), new THREE.MeshPhysicalMaterial({ color: '#e9f4f2', roughness: 0.25, transparent: true, opacity: 0.6 })));
  g.add(M(pipe([[0, 0.16, 0], [0, 0.2, 0], [0.04, 0.22, 0], [0.07, 0.19, 0]], 0.004, 6, 10), matte('#e8e4da', 0.5)));
  return g;
}
// a chemist's balance in a glass case
export function balance() {
  const g = new THREE.Group(), wd = matte('#5a3420', 0.45);
  g.add(M(rbox(0.5, 0.05, 0.3, 0.01), wd, { at: [0, 0.025, 0] }));
  for (const x of [-0.24, 0.24]) for (const z of [-0.14, 0.14]) g.add(M(rbox(0.02, 0.4, 0.02, 0.004), wd, { at: [x, 0.25, z] }));
  g.add(M(rbox(0.5, 0.03, 0.3, 0.008), wd, { at: [0, 0.45, 0] }));
  const gl = M(new THREE.BoxGeometry(0.46, 0.38, 0.28), glass('#d8ecf2', 0.14), { at: [0, 0.25, 0], cast: false });
  gl.renderOrder = 3;
  g.add(gl);
  g.add(M(cyl(0.008, 0.28, 8), brass(0.2), { at: [0, 0.19, 0] }), M(rbox(0.3, 0.008, 0.01, 0.003), brass(0.2), { at: [0, 0.33, 0] }));
  for (const x of [-0.14, 0.14]) g.add(M(cyl(0.002, 0.16, 4), brass(0.3), { at: [x, 0.25, 0] }), M(cyl(0.05, 0.006, 20), brass(0.2), { at: [x, 0.17, 0] }));
  return g;
}
// a small leather case with a velvet bed for a medal (open lid at the back). Origin at its base; the medal sits at userData.bed
export function medalCase(color = '#7a2a2e') {
  const g = new THREE.Group();
  const lth = new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  g.add(M(rbox(0.16, 0.04, 0.16, 0.012), lth, { at: [0, 0.02, 0] }));
  g.add(M(rbox(0.14, 0.006, 0.14, 0.004), matte('#1f2a4a', 0.95), { at: [0, 0.041, 0], cast: false }));
  const lid = new THREE.Group();
  lid.position.set(0, 0.04, -0.08);
  lid.rotation.x = -1.95;
  lid.add(M(rbox(0.16, 0.03, 0.16, 0.012), lth, { at: [0, 0.015, 0.08] }), M(rbox(0.14, 0.004, 0.14, 0.004), matte('#e9e2d0', 0.9), { at: [0, -0.001, 0.08], cast: false }));
  g.add(lid);
  g.add(M(rbox(0.03, 0.012, 0.012, 0.003), brass(0.2), { at: [0, 0.03, 0.081] }));
  g.userData.bed = new THREE.Vector3(0, 0.052, 0);
  return g;
}
export function ingot(len = 0.12) {
  const s = new THREE.Shape(); s.moveTo(-len / 2, 0); s.lineTo(len / 2, 0); s.lineTo(len / 2 - 0.015, 0.03); s.lineTo(-len / 2 + 0.015, 0.03); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 });
  geo.translate(0, 0, -0.025);
  return M(geo, new THREE.MeshStandardMaterial({ color: '#f2bd4c', metalness: 1, roughness: 0.2, envMapIntensity: 1.3 }));
}
// held props get the ink line, like the people
export const inked = (m, k = 0.008) => ink(m, k);
export { G, M, at, rbox, cyl, lathe, pipe };
