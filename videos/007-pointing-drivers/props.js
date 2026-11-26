// 007: the railway props shared by the places: colour-light signals, track, overhead wires, Japanese houses, a level
// crossing, rice paddies, platform furniture, and the small things people hold. All geometry and canvas textures made
// in code. Positions are local; every moving part is set from t by the caller.
//
//   makeSignal({ plate })        a 3-lamp colour-light signal on a mast. Faces -x (toward a train coming along +x).
//                                userData.set('G' | 'Y' | 'R' | null), userData.lamp('G') -> the lens (an Object3D)
//   makeTrack(x0, x1)            ballast, sleepers, clips and two rails (gauge 1.067 m) along x; rail top at RAIL
//   catenary(x0, x1, { step, z }) masts, cantilevers, insulators, contact and messenger wires, droppers
//   house(seed), paddyTex(), levelCrossing(), vendingMachine(), bench(), bins(), heldCamera(), heldPhone()
//   addFinger(actor, side)       a white-gloved index finger on an actor's hand (show it while they point)
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, glass, canvasTex, ink, charMat } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, rng, ladder, signTex } from '@kit/toy/parts.js';

export const RAIL = 0.52; // rail top above the ground under the ballast
export const GAUGE = 1.067; // Japanese narrow gauge
export const TRAIN_WHITE = '#e2dccd', TRAIN_GREEN = '#2f9e5a', TRAIN_DARK = '#1d6b40';
export const SIG = { G: '#3cff8a', Y: '#ffc23a', R: '#ff3b30' };
const SIG_OFF = { G: '#173a28', Y: '#3a2e16', R: '#3a1616' };

// ---- the colour-light signal -------------------------------------------------------------
// Black backboard with a white rim, three hooded lamps (green over yellow over red), a number plate, a ladder and a
// small railed platform, on a steel mast with a concrete footing. Built facing +z, then turned to face -x.
export function makeSignal({ plate = '3', h = 4.3, both = false } = {}) {
  const root = new THREE.Group(), g = new THREE.Group();
  g.rotation.y = -Math.PI / 2;
  root.add(g);
  g.add(M(rbox(0.7, 0.3, 0.7, 0.05), matte('#a7a39a', 0.9), { at: [0, 0.15, 0] }));
  g.add(M(cyl(0.085, h, 14), steel(0.35), { at: [0, h / 2 + 0.3, 0] }));
  g.add(M(band(0.085), brass(0.3), { at: [0, 0.55, 0] }));
  const HY = h + 0.55; // head centre
  // platform and railing below the head, a ladder up the mast's back
  g.add(M(rbox(0.9, 0.05, 0.75, 0.01), iron(0.5), { at: [0, HY - 1.0, -0.1] }));
  for (const x of [-0.42, 0.42]) g.add(M(cyl(0.015, 0.55, 6), steel(0.4), { at: [x, HY - 0.72, -0.44] }));
  g.add(M(cyl(0.015, 0.86, 6), steel(0.4), { at: [0, HY - 0.46, -0.44], rot: [0, 0, Math.PI / 2] }));
  const lad = ladder(HY - 1.1, 0.34, 9, steel(0.45));
  at(lad, 0, 0.3, -0.22, Math.PI);
  g.add(lad);
  // backboard (white rim) and housing
  g.add(M(rbox(0.86, 1.62, 0.04, 0.12), paint('#f4f1e8', { roughness: 0.35 }), { at: [0, HY, -0.02] }));
  g.add(M(rbox(0.78, 1.54, 0.05, 0.11), paint('#15161b', { roughness: 0.3 }), { at: [0, HY, 0.005] }));
  g.add(M(rbox(0.42, 1.36, 0.3, 0.06), paint('#24262d', { roughness: 0.35 }), { at: [0, HY, -0.14] }));
  const lenses = {}, mats = {};
  const hoodGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.26, 20, 1, true, Math.PI / 2, Math.PI);
  hoodGeo.rotateX(Math.PI / 2);
  ['G', 'Y', 'R'].forEach((k, i) => {
    const y = HY + 0.44 - i * 0.44;
    g.add(M(new THREE.TorusGeometry(0.155, 0.02, 8, 28), steel(0.25), { at: [0, y, 0.04] }));
    const hood = M(hoodGeo, paint('#15161b', { roughness: 0.35, side: THREE.DoubleSide }), { at: [0, y, 0.16] });
    g.add(hood);
    mats[k] = { on: glow(SIG[k], 3.2), off: paint(SIG_OFF[k], { roughness: 0.08 }) };
    const lens = M(new THREE.SphereGeometry(0.14, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats[k].off, { at: [0, y, 0.035], rot: [Math.PI / 2, 0, 0], cast: false });
    lens.scale.set(1, 0.35, 1);
    g.add(lens);
    lenses[k] = lens;
    if (both) { // a second face on the back (for a model that is seen from both sides)
      g.add(M(new THREE.TorusGeometry(0.155, 0.02, 8, 28), steel(0.25), { at: [0, y, -0.3] }));
      g.add(M(hoodGeo, paint('#15161b', { roughness: 0.35, side: THREE.DoubleSide }), { at: [0, y, -0.42], rot: [0, Math.PI, 0] }));
      const b = M(new THREE.SphereGeometry(0.14, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats[k].off, { at: [0, y, -0.295], rot: [-Math.PI / 2, 0, 0], cast: false });
      b.scale.set(1, 0.35, 1);
      g.add(b);
      lens.userData.twin = b;
    }
  });
  // number plate on the mast
  const pl = M(new THREE.PlaneGeometry(0.42, 0.42), mapped(signTex([plate], { w: 128, h: 128, bg: '#f4f1e8', fg: '#15161b', border: '#15161b' }), 0.5), { at: [0, HY - 1.35, 0.095], cast: false });
  g.add(pl, M(rbox(0.46, 0.46, 0.03, 0.01), steel(0.4), { at: [0, HY - 1.35, 0.075] }));
  let cur;
  const set = (k) => {
    if (k === cur) return;
    cur = k;
    for (const n of ['G', 'Y', 'R']) { lenses[n].material = n === k ? mats[n].on : mats[n].off; if (lenses[n].userData.twin) lenses[n].userData.twin.material = lenses[n].material; }
  };
  set('G');
  root.userData = { set, lamp: (k) => lenses[k], headY: HY };
  return root;
}
function band(r) { return lathe([[r, -0.03], [r + 0.012, -0.02], [r + 0.012, 0.02], [r, 0.03]], 20); }

// ---- track -------------------------------------------------------------------------------
function gravelTex(seed = 1, base = '#8b857c') {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 90 + r() * 90; c.fillStyle = `rgb(${v},${v - 6 + r() * 8},${v - 12})`; const s = 2 + r() * 5; c.fillRect(r() * w, r() * h, s, s * (0.6 + r() * 0.6)); }
  }, { repeat: [1, 1] });
}
export function makeTrack(x0, x1, { seed = 1 } = {}) {
  const g = new THREE.Group(), L = x1 - x0, cx = (x0 + x1) / 2;
  // ballast bed: a trapezoid in cross-section, extruded along x
  const s = new THREE.Shape();
  s.moveTo(-1.9, 0); s.lineTo(-1.25, 0.32); s.lineTo(1.25, 0.32); s.lineTo(1.9, 0); s.closePath();
  const bed = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false });
  bed.rotateY(Math.PI / 2);
  bed.translate(x0, 0, 0);
  const gt = gravelTex(seed);
  gt.repeat.set(0.5, 0.5);
  // ExtrudeGeometry's UVs are in metres; scale the texture to about 2 m per tile
  g.add(M(bed, mapped(gt, 0.95), { cast: false }));
  // sleepers every 0.6 m, two clips each side
  const n = Math.floor(L / 0.6);
  g.add(scatter(rbox(0.24, 0.14, 2.0, 0.02, 1), matte('#a19e96', 0.85), n, (i, d) => { d.position.set(x0 + 0.3 + i * 0.6, 0.36, 0); }, { receive: true }));
  g.add(scatter(new THREE.BoxGeometry(0.1, 0.05, 0.08), iron(0.5), n * 4, (i, d) => { const k = i >> 2, sd = i & 3; d.position.set(x0 + 0.3 + k * 0.6, 0.45, (sd < 2 ? -1 : 1) * GAUGE / 2 + (sd % 2 ? 0.07 : -0.07)); }));
  // rails: web and head
  for (const z of [-GAUGE / 2, GAUGE / 2]) {
    g.add(M(new THREE.BoxGeometry(L, 0.06, 0.13), iron(0.55), { at: [cx, 0.46, z], cast: false }));
    g.add(M(new THREE.BoxGeometry(L, 0.07, 0.07), steel(0.22), { at: [cx, RAIL - 0.035, z] }));
  }
  return g;
}

// ---- overhead wires ---------------------------------------------------------------------------
// Steel masts on the +z side (the signals stand on the -z side), each with a cantilever over the track.
export function catenary(x0, x1, { step = 45, z = 2.9, h = RAIL + 5.0 } = {}) {
  const g = new THREE.Group(), mast = paint('#7c8a8f', { roughness: 0.5, clearcoat: 0.3 }), ins = paint('#8a4a2a', { roughness: 0.3 });
  const wire = matte('#2b2a30', 0.6);
  for (let x = x0; x <= x1; x += step) {
    g.add(M(rbox(0.28, h + 1.6, 0.28, 0.03), mast, { at: [x, (h + 1.6) / 2, z] }));
    g.add(M(rbox(0.5, 0.3, 0.5, 0.04), matte('#a7a39a', 0.9), { at: [x, 0.15, z] }));
    g.add(M(pipe([[x, h + 1.1, z], [x, h + 1.05, z - 1.6], [x, h + 1.0, 0]], 0.04, 6, 12), steel(0.35)));
    g.add(M(pipe([[x, h + 0.35, z], [x, h + 0.3, 0.1]], 0.035, 6, 8), steel(0.35)));
    for (const k of [0, 1, 2]) g.add(M(cyl(0.07, 0.04, 12), ins, { at: [x, h + 0.35, z - 0.25 - k * 0.07], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(cyl(0.02, 1.0, 6), steel(0.35), { at: [x, h + 0.5, 0.05] }));
  }
  const L = x1 - x0, cx = (x0 + x1) / 2;
  g.add(M(cyl(0.014, L, 6), wire, { at: [cx, h, 0], rot: [0, 0, Math.PI / 2], cast: false }));
  g.add(M(cyl(0.014, L, 6), wire, { at: [cx, h + 1.0, 0], rot: [0, 0, Math.PI / 2], cast: false }));
  const nd = Math.floor(L / 5);
  g.add(scatter(cyl(0.007, 1, 4), wire, nd, (i, d) => { d.position.set(x0 + 2.5 + i * 5, h + 0.5, 0); }));
  return g;
}

// ---- landscape ---------------------------------------------------------------------------------
// Flooded rice paddies with earth ridges between them, seen as one repeating texture.
export function paddyTex(seed = 2) {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#7a8a52'; c.fillRect(0, 0, w, h);
    const cols = ['#86a85a', '#6f9a4c', '#9db86a', '#7ea8a0', '#8fb06a', '#6c9a8e'];
    for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) {
      c.fillStyle = cols[Math.floor(r() * cols.length)];
      c.fillRect(x * (w / 3) + 8, y * (h / 2) + 8, w / 3 - 16, h / 2 - 16);
      c.strokeStyle = 'rgba(40,60,30,0.18)'; c.lineWidth = 2;
      for (let k = 0; k < 18; k++) { const yy = y * (h / 2) + 14 + k * ((h / 2 - 28) / 18); c.beginPath(); c.moveTo(x * (w / 3) + 12, yy); c.lineTo((x + 1) * (w / 3) - 12, yy); c.stroke(); }
    }
    c.fillStyle = '#8a7656';
    for (let x = 0; x <= 3; x++) c.fillRect(x * (w / 3) - 8, 0, 16, h);
    for (let y = 0; y <= 2; y++) c.fillRect(0, y * (h / 2) - 8, w, 16);
  }, { repeat: [1, 1] });
}
// A small Japanese house: plaster walls on a dark wooden frame, a grey tiled gable roof with a ridge, windows,
// a sliding door and a little porch roof. Faces +z.
export function house(seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  const w = 6 + r() * 2.5, d = 4.6 + r() * 1.4, hw = 2.7 + (r() > 0.6 ? 2.6 : 0);
  const wall = matte(['#ece4d2', '#e2d6bc', '#d8d2c4', '#efe8da'][Math.floor(r() * 4)], 0.85), timber = matte('#4a3626', 0.8);
  const roofC = ['#3f4a5c', '#4a4a52', '#5a3f3a', '#38445a'][Math.floor(r() * 4)];
  g.add(M(rbox(w, hw, d, 0.04), wall, { at: [0, hw / 2, 0] }));
  g.add(M(rbox(w + 0.06, 0.3, d + 0.06, 0.02), matte('#8f8a80', 0.9), { at: [0, 0.15, 0] }));
  for (const x of [-w / 2, w / 2]) g.add(M(rbox(0.12, hw, 0.12, 0.01), timber, { at: [x, hw / 2, d / 2 + 0.02] }));
  if (hw > 4) g.add(M(rbox(w + 0.1, 0.12, d + 0.1, 0.01), timber, { at: [0, 2.75, 0] }));
  // gable roof: two tilted slabs with tile ribs, a ridge cap
  const pitch = 0.5, rw = d / 2 / Math.cos(pitch) + 0.5;
  const tile = canvasTex(64, 64, (c, W, H) => { c.fillStyle = roofC; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 0, 6, H); c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(10, 0, 4, H); }, { repeat: [Math.round(w * 2.5), 2] });
  const roofMat = new THREE.MeshPhysicalMaterial({ map: tile, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(w + 0.9, 0.12, rw), roofMat, { at: [0, hw + Math.sin(pitch) * rw / 2 - 0.05, s * Math.cos(pitch) * rw / 2], rot: [s * pitch, 0, 0] }));
  g.add(M(cyl(0.13, w + 1.0, 10), paint(roofC, { roughness: 0.35 }), { at: [0, hw + Math.sin(pitch) * rw - 0.02, 0], rot: [0, 0, Math.PI / 2] }));
  // gable ends
  const tri = new THREE.Shape();
  tri.moveTo(-d / 2, 0); tri.lineTo(0, Math.tan(pitch) * d / 2); tri.lineTo(d / 2, 0); tri.closePath();
  for (const s of [-1, 1]) g.add(M(new THREE.ShapeGeometry(tri), new THREE.MeshStandardMaterial({ color: wall.color, roughness: 0.85, side: THREE.DoubleSide }), { at: [s * w / 2, hw, 0], rot: [0, Math.PI / 2, 0] }));
  // windows (dark glass in timber frames), a sliding door and its porch roof
  const win = paint('#2a3440', { roughness: 0.08 });
  const nwin = Math.max(1, Math.floor(w / 2.4));
  for (let i = 0; i < nwin; i++) {
    const x = -w / 2 + (i + 0.5) * (w / nwin) + 0.6;
    if (x > w / 2 - 0.6) continue;
    g.add(M(rbox(1.0, 0.8, 0.05, 0.01), win, { at: [x, 1.55, d / 2 + 0.01] }), M(rbox(1.12, 0.92, 0.04, 0.01), timber, { at: [x, 1.55, d / 2 + 0.005] }));
    if (hw > 4) g.add(M(rbox(1.0, 0.8, 0.05, 0.01), win, { at: [x, 4.0, d / 2 + 0.01] }));
  }
  g.add(M(rbox(1.2, 1.9, 0.06, 0.01), matte('#6a4a30', 0.7), { at: [-w / 2 + 1.0, 0.95 + 0.3, d / 2 + 0.02] }));
  g.add(M(rbox(1.7, 0.08, 0.8, 0.02), roofMat, { at: [-w / 2 + 1.0, 2.45, d / 2 + 0.4], rot: [0.25, 0, 0] }));
  // an air-conditioner box and a potted plant
  g.add(M(rbox(0.8, 0.55, 0.3, 0.04), matte('#e8e6e0', 0.6), { at: [w / 2 - 0.9, 0.6, d / 2 + 0.2] }));
  g.add(M(cyl(0.2, 0.35, 12, 0.16), paint('#b5633c'), { at: [w / 2 - 1.8, 0.47, d / 2 + 0.35] }), M(new THREE.IcosahedronGeometry(0.32, 1), matte('#4f7a3c', 0.9), { at: [w / 2 - 1.8, 0.85, d / 2 + 0.35] }));
  g.userData.size = { w, d, h: hw };
  return g;
}

// ---- level crossing --------------------------------------------------------------------------------
// Two posts with the black-and-yellow crossbuck, twin red lamps that flash in turn, a bell, and striped barrier arms.
// The road runs along z across a track along x; the posts stand at z = +-width/2 on the +x side of the road and the
// arms swing down across it (toward -x). userData.update(t, down 0..1)
export function levelCrossing({ width = 7, road = 6 } = {}) {
  const g = new THREE.Group(), units = [];
  const stripe = canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, w, h); c.fillStyle = '#15161b'; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 32, h); }, { repeat: [1, 1] });
  const xTex = canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, w, h); c.fillStyle = '#15161b'; for (let y = 0; y < h; y += 64) c.fillRect(0, y, w, 32); });
  for (const s of [-1, 1]) {
    const u = new THREE.Group();
    u.position.set(road / 2 + 0.4, 0, s * width / 2);
    g.add(u);
    u.add(M(cyl(0.08, 3.4, 12), paint('#f2f0ea', { roughness: 0.4 }), { at: [0, 1.7, 0] }));
    for (const r of [0.6, -0.6]) u.add(M(rbox(0.12, 1.3, 0.04, 0.02), mapped(xTex, 0.5), { at: [0, 3.0, 0.1 * -s], rot: [0, 0, r] }));
    const lamps = [];
    for (const x of [-0.3, 0.3]) {
      u.add(M(rbox(0.3, 0.3, 0.08, 0.03), paint('#15161b'), { at: [x, 2.35, 0] }));
      const on = glow('#ff3b30', 3.4), off = paint('#3a1616', { roughness: 0.1 });
      const l = M(new THREE.CircleGeometry(0.1, 20), off, { at: [x, 2.35, 0.045], cast: false });
      const l2 = M(new THREE.CircleGeometry(0.1, 20), off, { at: [x, 2.35, -0.045], rot: [0, Math.PI, 0], cast: false });
      u.add(l, l2);
      lamps.push({ l, l2, on, off });
    }
    u.add(M(new THREE.SphereGeometry(0.13, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), paint('#15161b'), { at: [0, 3.5, 0] }));
    // barrier: a box on the post with a striped arm pivoting over the road
    u.add(M(rbox(0.35, 0.5, 0.35, 0.04), paint('#f2f0ea', { roughness: 0.4 }), { at: [0, 0.9, 0.4 * s] }));
    const arm = new THREE.Group();
    arm.position.set(0, 1.0, 0.4 * s);
    const bar = M(rbox(0.09, road - 0.3, 0.09, 0.03), mapped(stripe, 0.5), { at: [0, (road - 0.3) / 2, 0] });
    bar.material.map.rotation = Math.PI / 2;
    arm.add(bar);
    u.add(arm);
    units.push({ lamps, arm, s });
  }
  g.userData.update = (t, down) => {
    const ph = Math.floor(t * 2.4) % 2;
    for (const u of units) {
      u.arm.rotation.z = (Math.PI / 2) * down;
      u.lamps.forEach((L, i) => { const lit = down > 0.02 && (i === ph); L.l.material = L.l2.material = lit ? L.on : L.off; });
    }
  };
  return g;
}

// ---- platform furniture --------------------------------------------------------------------------------
// A drinks vending machine: glossy cabinet, a lit window of bottles and cans in rows, buttons, a coin slot, the
// bin at the bottom. Faces +z.
export function vendingMachine(color = '#c8312c', seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(rbox(1.0, 1.85, 0.75, 0.05), paint(color), { at: [0, 0.93, 0] }));
  const tex = canvasTex(256, 320, (c, w, h) => {
    c.fillStyle = '#f6f4ee'; c.fillRect(0, 0, w, h);
    const cols = ['#d9342c', '#2f6fb3', '#f0b83a', '#2e9a5a', '#7a3aa0', '#f07a2a', '#1f2a44', '#e8e2d2'];
    for (let row = 0; row < 4; row++) for (let k = 0; k < 6; k++) {
      const x = 14 + k * 39, y = 18 + row * 76;
      c.fillStyle = cols[Math.floor(r() * cols.length)];
      c.beginPath(); c.roundRect(x, y, 28, 52, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x + 5, y + 6, 5, 36);
      c.fillStyle = '#2a2430'; c.fillRect(x + 2, y + 58, 24, 6);
    }
  });
  g.add(M(new THREE.PlaneGeometry(0.82, 1.02), new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.55, roughness: 0.2 }), { at: [0, 1.28, 0.378], cast: false }));
  g.add(M(new THREE.PlaneGeometry(0.84, 1.04), glass('#dfefff', 0.18), { at: [0, 1.28, 0.39], cast: false }));
  for (let i = 0; i < 6; i++) g.add(M(cyl(0.022, 0.02, 10), glow('#9fe0ff', 1.6), { at: [-0.32 + i * 0.13, 0.72, 0.385], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(M(rbox(0.7, 0.18, 0.06, 0.03), matte('#1c1b20', 0.5), { at: [0, 0.28, 0.37] }));
  g.add(M(rbox(0.1, 0.16, 0.04, 0.01), steel(0.25), { at: [0.36, 0.95, 0.385] }));
  g.add(M(rbox(1.04, 0.08, 0.78, 0.02), steel(0.3), { at: [0, 1.9, 0] }));
  return g;
}
export function bench(len = 1.8, color = '#2f6fb3') {
  const g = new THREE.Group(), seat = paint(color, { roughness: 0.3 });
  for (let i = 0; i < 4; i++) g.add(M(rbox(len / 4 - 0.04, 0.06, 0.42, 0.03), seat, { at: [-len / 2 + (i + 0.5) * (len / 4), 0.45, 0] }), M(rbox(len / 4 - 0.04, 0.38, 0.05, 0.03), seat, { at: [-len / 2 + (i + 0.5) * (len / 4), 0.72, -0.21], rot: [-0.12, 0, 0] }));
  for (const x of [-len / 2 + 0.15, len / 2 - 0.15]) g.add(M(rbox(0.06, 0.45, 0.4, 0.02), steel(0.35), { at: [x, 0.225, 0] }));
  g.add(M(rbox(len, 0.05, 0.05, 0.02), steel(0.3), { at: [0, 0.4, 0.05] }));
  return g;
}
// three sorting bins: cans, bottles, paper
export function bins() {
  const g = new THREE.Group();
  ['#2f6fb3', '#2e9a5a', '#d9342c'].forEach((c, i) => {
    g.add(M(rbox(0.42, 0.95, 0.4, 0.06), paint('#e8e6e0', { roughness: 0.35 }), { at: [(i - 1) * 0.46, 0.475, 0] }));
    g.add(M(rbox(0.44, 0.12, 0.42, 0.04), paint(c), { at: [(i - 1) * 0.46, 0.92, 0] }));
    g.add(M(new THREE.CircleGeometry(0.08, 18), matte('#15161b', 0.6), { at: [(i - 1) * 0.46, 0.75, 0.205], cast: false }));
  });
  return g;
}

// ---- held props (inked, like the people) --------------------------------------------------------------
export function heldCamera() {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.16, 0.1, 0.07, 0.015), paint('#1c1b22', { roughness: 0.3 })), 0.008));
  g.add(ink(M(cyl(0.035, 0.07, 16), paint('#2a2a30', { roughness: 0.25 }), { at: [0, 0, 0.065], rot: [Math.PI / 2, 0, 0] }), 0.006));
  g.add(M(new THREE.CircleGeometry(0.025, 16), glass('#6aa6d8', 0.9), { at: [0, 0, 0.101], cast: false }));
  g.add(M(rbox(0.04, 0.02, 0.03, 0.005), steel(0.25), { at: [0.05, 0.06, 0] }));
  return g;
}
export function heldPhone(color = '#f0b83a') {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.075, 0.15, 0.012, 0.01), paint(color, { roughness: 0.25 })), 0.006));
  g.add(M(new THREE.PlaneGeometry(0.065, 0.135), glow('#9fd6ff', 1.3), { at: [0, 0, -0.0065], rot: [0, Math.PI, 0], cast: false }));
  return g;
}

// ---- a pointing finger ------------------------------------------------------------------------------
// The stick hands are balls; for "pointing and calling" the white glove shows its index finger. It rides the hand's
// socket (+y runs along the forearm, out of the hand). The caller shows it only while that hand points.
export function addFinger(actor, side = 'R', color = '#ffffff') {
  const d = actor.spec.D, hr = 0.095 * d;
  const geo = new THREE.CapsuleGeometry(hr * 0.36, hr * 1.25, 4, 10);
  geo.translate(0, hr * 1.25, 0);
  const f = new THREE.Mesh(geo, charMat({ color }));
  f.castShadow = true;
  ink(f, 0.032 * d * 0.8, 0);
  f.position.set(0, hr * 0.15, 0);
  f.visible = false;
  actor.sockets['hand' + side].add(f);
  return f;
}
