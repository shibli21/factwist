// 054: the props the places share. All geometry and canvas textures made in code; positions are local, every moving
// part is set from t by the caller.
//
//   plateauGround(w, d, seed)     the brown-olive plateau: one big textured plane at y = 0
//   peaks({ ... })                a range of snow-capped peaks (far layer)
//   railBank(x0, x1, o)           the raised railway bank along x: earth bank, ballast, sleepers, clips and two rails;
//                                 BANK_H, TOP_HW, FOOT_HW, RAIL_Y give its measurements
//   thermosiphon(o)               the hero prop: a sealed steel pipe with a finned radiator top, a painted cap, a
//                                 valve, bands, a plate, a concrete collar with bolts and a frost ring at its foot
//   pipeRow(x0, x1, z, o)         a row of them along x, leaning away from the bank
//   train({ cars })               a plain locomotive and coaches, nose at x = 0, running toward +x
//   oldCoach(), waterTower(), bufferStop(), bench(), stake(), theodolite(), hut(), thermometer(), wheelbarrow(),
//   shovel(), bottles(), spruce(), handcar()
//   THEROUX, SURVEYOR, LABOURER, BOSS     stickman looks
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, metal, glow, glass, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, band, lathe, scatter, rng, signTex, plankTex, corrugatedTex, concreteTex } from '@kit/toy/parts.js';

// ---- people ------------------------------------------------------------------------------------
export const THEROUX = { costume: { kind: 'suit', jacket: '#6a5a44', shirt: '#e9e2cf', tie: '#2f4a6a', square: '#e9e2cf' }, hair: 'side', hairColor: '#3a2a20', glasses: true, shoes: '#3a2a20' };
export const SURVEYOR = { costume: { kind: 'worker', shirt: '#2f6fb0', braces: '#2a2a32', check: false }, hat: 'helmet', hatOpt: { color: '#f2c22e' }, hair: 'short', hairColor: '#1d1a1e', boots: '#3a2a20' };
export const LABOURER = { costume: { kind: 'overalls', denim: '#d0602a', shirt: '#e8dcc0' }, hat: 'helmet', hatOpt: { color: '#e8e4da' }, hair: 'short', hairColor: '#1d1a1e', boots: '#3a2a20' };
export const BOSS = { costume: { kind: 'worker', shirt: '#c4462e', braces: '#2a2a32', check: false }, hat: 'helmet', hatOpt: { color: '#f2a22e' }, hair: 'short', hairColor: '#1d1a1e', moustache: '#1d1a1e', wrinkles: true, boots: '#2a2228' };

// ---- the plateau --------------------------------------------------------------------------------
export function plateauTex(seed = 1, repeat = [60, 60], base = '#9a8460') {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    // olive grass patches, darker earth, pale gravel, small stones
    for (let i = 0; i < 90; i++) { c.fillStyle = ['rgba(118,128,72,0.55)', 'rgba(96,108,60,0.5)', 'rgba(140,120,84,0.45)', 'rgba(170,150,112,0.4)'][i % 4]; c.beginPath(); c.ellipse(r() * w, r() * h, 14 + r() * 46, 8 + r() * 26, r() * 3, 0, 6.283); c.fill(); }
    for (let i = 0; i < 2200; i++) { const v = 100 + r() * 90; c.fillStyle = `rgba(${v},${v - 10},${v - 26},0.55)`; const s = 1 + r() * 3; c.fillRect(r() * w, r() * h, s, s); }
    for (let i = 0; i < 900; i++) { c.strokeStyle = `rgba(${90 + r() * 40},${100 + r() * 40},${50 + r() * 20},0.55)`; c.lineWidth = 1; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 5); c.stroke(); }
  }, { repeat });
}
export function plateauGround(w = 1600, d = 1600, seed = 1, base) {
  const tex = plateauTex(seed, [w / 22, d / 22], base);
  return M(new THREE.PlaneGeometry(w, d), mapped(tex, 0.95), { rot: [-Math.PI / 2, 0, 0], cast: false });
}
export const DRY = ['#8f9450', '#a09a5c', '#7d8648', '#b2a46a', '#6f7a42'];

// A range of peaks: jagged cones with snow above a ragged line. Spread along x at depth z (negative = away).
const hsh = (x, y, z, s) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + s * 4.1) * 43758.5453; return v - Math.floor(v); };
function peakGeo(r, h, seed, snow = 0.55) {
  const geo = new THREE.ConeGeometry(r, h, 7, 9);
  const p = geo.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = (y + h / 2) / h; // 0 at the foot, 1 at the top
    const n = hsh(Math.round(x * 10), Math.round(y * 10), Math.round(z * 10), seed);
    const s = k < 0.98 ? 1 + (n - 0.5) * 0.7 : 1;
    p.setXYZ(i, x * s, y + (n - 0.5) * h * 0.06 * (1 - k), z * s);
    const white = k > snow + (n - 0.5) * 0.22;
    const c = new THREE.Color(white ? '#f2f4fa' : k > snow - 0.25 ? '#6e6878' : '#86745e');
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  geo.translate(0, h / 2, 0);
  return geo;
}
const peakMat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, flatShading: true });
export function peaks({ x0 = -800, x1 = 800, z = -600, n = 14, hMin = 90, hMax = 220, seed = 1, snow = 0.68, spread = 120 } = {}) {
  const g = new THREE.Group(), r = rng(seed), mat = peakMat();
  for (let i = 0; i < n; i++) {
    const h = hMin + r() * (hMax - hMin), rad = h * (0.6 + r() * 0.35);
    const m = M(peakGeo(rad, h, seed * 31 + i, snow + (r() - 0.5) * 0.1), mat, { at: [x0 + ((i + r() * 0.8) / n) * (x1 - x0), -2, z - r() * spread], cast: false });
    m.rotation.y = r() * 6;
    g.add(m);
  }
  return g;
}

// ---- the railway bank and track (along x) -----------------------------------------------------
export const BANK_H = 1.8, TOP_HW = 2.6, FOOT_HW = 5.4, BAL_H = 0.32, BAL_HW = 1.7, GAUGE = 1.435;
export const SLEEPER_Y = BANK_H + BAL_H, RAIL_Y = SLEEPER_Y + 0.13 + 0.15; // top of the sleepers, top of the rails
export function gravelTex(seed = 1, base = '#8f8a82') {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 90 + r() * 100; c.fillStyle = `rgb(${v},${v - 4 + r() * 8},${v - 10})`; const s = 2 + r() * 5; c.fillRect(r() * w, r() * h, s, s * (0.6 + r() * 0.6)); }
  });
}
export function earthTex(seed = 1, base = '#8a7454') {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) { const v = r(); c.fillStyle = v < 0.5 ? 'rgba(60,46,30,0.35)' : 'rgba(190,170,130,0.35)'; const s = 1 + r() * 4; c.fillRect(r() * w, r() * h, s, s); }
  });
}
// a trapezoid along x: half-widths hw0 (foot) and hw1 (top), height h, from x0 to x1
function prism(x0, x1, hw0, hw1, h, mat, y0 = 0) {
  const s = new THREE.Shape();
  s.moveTo(-hw0, 0); s.lineTo(-hw1, h); s.lineTo(hw1, h); s.lineTo(hw0, 0); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false });
  geo.rotateY(Math.PI / 2);
  geo.translate(x0, y0, 0);
  return M(geo, mat, { cast: false });
}
export function railBank(x0, x1, { seed = 1, sleepers = true, concrete = true } = {}) {
  const g = new THREE.Group(), L = x1 - x0;
  const et = earthTex(seed, '#8e7a58'); et.repeat.set(0.25, 0.25);
  const bt = gravelTex(seed + 1); bt.repeat.set(0.6, 0.6);
  g.add(prism(x0, x1, FOOT_HW, TOP_HW, BANK_H, mapped(et, 0.95)));
  g.add(prism(x0, x1, BAL_HW + 0.5, BAL_HW, BAL_H, mapped(bt, 0.95), BANK_H - 0.01));
  if (sleepers) {
    const n = Math.floor(L / 0.62);
    g.add(scatter(rbox(0.26, 0.13, 2.5, 0.02, 1), concrete ? matte('#b5b0a6', 0.8) : mapped(plankTex('#6a4e38', 21, 1), 0.85), n, (i, d) => { d.position.set(x0 + 0.31 + i * 0.62, SLEEPER_Y + 0.065, 0); }, { cast: true }));
    g.add(scatter(new THREE.BoxGeometry(0.11, 0.05, 0.09), iron(0.5), n * 4, (i, d) => { const k = i >> 2, sd = i & 3; d.position.set(x0 + 0.31 + k * 0.62, SLEEPER_Y + 0.15, (sd < 2 ? -1 : 1) * GAUGE / 2 + (sd % 2 ? 0.08 : -0.08)); }));
  }
  for (const z of [-GAUGE / 2, GAUGE / 2]) {
    g.add(M(new THREE.BoxGeometry(L, 0.09, 0.14), iron(0.55), { at: [(x0 + x1) / 2, SLEEPER_Y + 0.175, z], cast: false }));
    g.add(M(new THREE.BoxGeometry(L, 0.07, 0.075), steel(0.2), { at: [(x0 + x1) / 2, RAIL_Y - 0.035, z] }));
  }
  return g;
}

// ---- the thermosiphon (hero prop) ----------------------------------------------------------------
// Origin at ground level, standing up y. Above ground `h`, below ground `below`. Galvanised tube, an aluminium fin stack
// (the condenser) near the top, a red cap with a brass valve, a yellow band, a plate, a concrete collar with four
// bolts, a ring of frost at the foot.
export const PIPE_R = 0.065;
const finGeo = (() => {
  const pts = [];
  const N = 16, y0 = 0, step = 0.055;
  for (let i = 0; i < N; i++) { const y = y0 + i * step; pts.push([PIPE_R + 0.004, y], [0.17, y + 0.004], [0.17, y + 0.014], [PIPE_R + 0.004, y + 0.018]); }
  return lathe(pts, 28);
})();
export const FIN_H = 16 * 0.055;
export function plateTex() {
  return canvasTex(128, 96, (c, w, h) => {
    c.fillStyle = '#d9dcd8'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#4a4e54'; c.lineWidth = 5; c.strokeRect(5, 5, w - 10, h - 10);
    c.fillStyle = '#4a4e54'; for (let i = 0; i < 4; i++) c.fillRect(18, 24 + i * 15, 70 + (i % 2) * 20, 6);
    for (const [x, y] of [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]]) { c.beginPath(); c.arc(x, y, 4, 0, 6.283); c.fill(); }
  });
}
let _plate = null;
export function thermosiphon({ h = 2.4, below = 0, frost = true, cap = '#d0402e', collar = true } = {}) {
  const g = new THREE.Group(), galv = metal('#c4cacd', 0.32), alu = metal('#dfe3e6', 0.22);
  const y0 = -below;
  g.add(M(cyl(PIPE_R, h - y0, 20), galv, { at: [0, (h + y0) / 2, 0] }));
  const fins = M(finGeo, alu, { at: [0, h - 0.22 - FIN_H, 0] });
  g.add(fins);
  g.add(M(band(PIPE_R, 0.06, 0.012, 24), paint('#f2c22e', { roughness: 0.3 }), { at: [0, h - 0.24 - FIN_H - 0.08, 0] }));
  g.add(M(band(PIPE_R, 0.04, 0.01, 24), steel(0.25), { at: [0, h - 0.18, 0] }));
  for (const y of [0.55, 1.05]) if (y < h - FIN_H - 0.5) g.add(M(new THREE.TorusGeometry(PIPE_R + 0.003, 0.007, 6, 24), steel(0.3), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  // the cap: a painted dome, a hex nut and a little brass charging valve
  g.add(M(new THREE.SphereGeometry(PIPE_R + 0.012, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), paint(cap, { roughness: 0.25 }), { at: [0, h, 0] }));
  g.add(M(cyl(PIPE_R + 0.014, 0.05, 6), paint(cap, { roughness: 0.25 }), { at: [0, h - 0.02, 0] }));
  g.add(M(cyl(0.012, 0.07, 10), brass(0.25), { at: [0, h + 0.1, 0] }), M(cyl(0.022, 0.02, 6), brass(0.25), { at: [0, h + 0.14, 0] }));
  // a plate on the tube
  _plate ??= mapped(plateTex(), 0.4, { metalness: 0.3 });
  g.add(M(new THREE.PlaneGeometry(0.11, 0.08), _plate, { at: [0, 0.8, PIPE_R + 0.004], cast: false }));
  if (collar) {
    g.add(M(cyl(0.2, 0.16, 20, 0.22), matte('#b9b4aa', 0.8), { at: [0, 0.06, 0] }));
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; g.add(M(cyl(0.016, 0.03, 6), iron(0.4), { at: [Math.cos(a) * 0.16, 0.15, Math.sin(a) * 0.16] })); }
  }
  if (frost) {
    const ft = canvasTex(128, 128, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, 8, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(244,248,255,0.95)'); gr.addColorStop(0.6, 'rgba(230,240,255,0.6)'); gr.addColorStop(1, 'rgba(230,240,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, w); });
    g.add(M(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshStandardMaterial({ map: ft, transparent: true, roughness: 0.2, depthWrite: false }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.015, 0], cast: false }));
  }
  g.userData = { h, finTop: h - 0.22, finBot: h - 0.22 - FIN_H, fins };
  return g;
}
// A row along x at side z, every `step` m, each leaning `lean` rad away from the bank (z sign). One instanced mesh
// per part, so a long row is a dozen draws. userData.tops: the fin-top point of each pipe (for glints).
export function pipeRow(x0, x1, z, { step = 4, lean = 0.14, h = 2.4 } = {}) {
  const g = new THREE.Group(), proto = thermosiphon({ h }), spots = [], tops = [];
  for (let x = x0; x <= x1 + 1e-6; x += step) spots.push(x);
  proto.updateMatrixWorld(true);
  const row = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(Math.sign(z) * lean, 0, 0), one = new THREE.Vector3(1, 1, 1), m = new THREE.Matrix4();
  q.setFromEuler(e);
  proto.traverse((o) => {
    if (!o.isMesh) return;
    const im = new THREE.InstancedMesh(o.geometry, o.material, spots.length);
    spots.forEach((x, i) => { row.compose(new THREE.Vector3(x, 0, z), q, one); im.setMatrixAt(i, m.multiplyMatrices(row, o.matrixWorld)); });
    im.castShadow = o.castShadow; im.receiveShadow = true;
    im.instanceMatrix.needsUpdate = true;
    g.add(im);
  });
  for (const x of spots) tops.push(new THREE.Vector3(0, proto.userData.finTop, 0).applyQuaternion(q).add(new THREE.Vector3(x, 0, z)).toArray());
  g.userData.tops = tops;
  return g;
}

// ---- the train (2006): a plain locomotive and coaches, running toward +x, nose at x = 0 ---------------------------
export const CAR_L = 18;
function coach(color = '#2f6e4a', stripe = '#f2d16a') {
  const g = new THREE.Group(), L = CAR_L - 0.6, Wd = 2.9, H = 2.9, base = 1.05;
  g.add(M(rbox(L, H, Wd, 0.35), paint(color, { roughness: 0.22 }), { at: [-L / 2 - 0.3, base + H / 2, 0] }));
  g.add(M(rbox(L + 0.02, 0.16, Wd + 0.02, 0.05), paint(stripe), { at: [-L / 2 - 0.3, base + 1.0, 0] }));
  g.add(M(rbox(L - 2.6, 0.75, Wd + 0.03, 0.12), glass('#1c2a36', 0.9), { at: [-L / 2 - 0.3, base + 1.75, 0], cast: false }));
  for (let x = -2.2; x > -L; x -= 1.7) for (const s of [-1, 1]) g.add(M(rbox(0.07, 0.8, 0.04, 0.01), paint(color), { at: [x, base + 1.75, s * (Wd / 2 + 0.02)] }));
  g.add(M(rbox(L - 0.4, 0.22, Wd - 0.3, 0.08), matte('#9aa0a6', 0.6), { at: [-L / 2 - 0.3, base + H + 0.05, 0] }));
  for (const x of [-2.6, -L + 2.0]) {
    g.add(M(rbox(2.6, 0.5, 2.0, 0.08), iron(0.5), { at: [x, 0.62, 0] }));
    for (const dx of [-0.8, 0.8]) for (const s of [-1, 1]) g.add(M(cyl(0.45, 0.12, 20), steel(0.3), { at: [x + dx, 0.46, s * GAUGE / 2], rot: [Math.PI / 2, 0, 0] }));
  }
  g.add(M(rbox(L - 6, 0.5, 2.4, 0.06), matte('#2a2a30', 0.6), { at: [-L / 2 - 0.3, 0.85, 0] }));
  return g;
}
function loco() {
  const g = new THREE.Group(), L = CAR_L - 0.6, Wd = 3.0, H = 3.1, base = 1.05, body = paint('#e08a2a', { roughness: 0.2 }), dark = paint('#3a3a44', { roughness: 0.3 });
  g.add(M(rbox(L - 1.4, H, Wd, 0.3), body, { at: [-L / 2 - 1.0, base + H / 2, 0] }));
  g.add(M(rbox(1.8, H - 0.2, Wd - 0.04, 0.6), body, { at: [-0.9, base + H / 2 - 0.1, 0] }));
  g.add(M(rbox(0.6, 0.9, Wd - 0.4, 0.2), glass('#1a2430', 0.9), { at: [-0.2, base + 2.2, 0], rot: [0, 0, 0.3], cast: false }));
  g.add(M(rbox(L, 0.55, Wd + 0.02, 0.1), dark, { at: [-L / 2 - 0.3, base + 0.35, 0] }));
  g.add(M(rbox(L - 1.2, 0.18, Wd + 0.02, 0.05), paint('#f2f0e6'), { at: [-L / 2 - 1.0, base + 1.25, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.12, 12, 8), glow('#fff6dc', 4), { at: [0.03, base + 0.95, s * 0.95], cast: false }));
  for (let x = -4; x > -L + 2; x -= 1.1) for (const s of [-1, 1]) g.add(M(rbox(0.6, 0.9, 0.04, 0.02), matte('#4a4a52', 0.5), { at: [x, base + 2.3, s * (Wd / 2 + 0.02)] }));
  g.add(M(rbox(0.3, 0.3, 1.0, 0.05), iron(0.5), { at: [0.1, base, 0] }));
  for (const x of [-3.0, -L + 2.6]) {
    g.add(M(rbox(3.4, 0.55, 2.1, 0.08), iron(0.5), { at: [x, 0.62, 0] }));
    for (const dx of [-1.2, 0, 1.2]) for (const s of [-1, 1]) g.add(M(cyl(0.5, 0.12, 20), steel(0.3), { at: [x + dx, 0.5, s * GAUGE / 2], rot: [Math.PI / 2, 0, 0] }));
  }
  return g;
}
export function train({ cars = 4 } = {}) {
  const g = new THREE.Group();
  g.add(loco());
  for (let i = 1; i <= cars; i++) { const c = coach(); c.position.x = -i * CAR_L; g.add(c); }
  g.userData.len = (cars + 1) * CAR_L;
  return g;
}

// ---- 1988: the end of the line --------------------------------------------------------------------
export function oldCoach(color = '#3f6a4a') {
  const g = new THREE.Group(), L = 16, Wd = 2.8, H = 2.7, base = 1.0;
  g.add(M(rbox(L, H, Wd, 0.25), paint(color, { roughness: 0.35 }), { at: [0, base + H / 2, 0] }));
  g.add(M(rbox(L + 0.2, 0.3, Wd + 0.3, 0.1), matte('#4a4a52', 0.6), { at: [0, base + H + 0.12, 0], scale: [1, 1, 1] }));
  g.add(M(rbox(L, 0.12, Wd + 0.02, 0.03), paint('#e9c35a'), { at: [0, base + 1.0, 0] }));
  for (let x = -L / 2 + 1.6; x < L / 2 - 1; x += 1.4) for (const s of [-1, 1]) g.add(M(rbox(0.9, 0.7, 0.04, 0.05), glass('#24303a', 0.9), { at: [x, base + 1.8, s * (Wd / 2 + 0.01)], cast: false }), M(rbox(1.0, 0.06, 0.06, 0.01), paint('#e9e2cf'), { at: [x, base + 2.2, s * (Wd / 2 + 0.02)] }));
  for (const x of [-L / 2 + 2.4, L / 2 - 2.4]) {
    g.add(M(rbox(2.4, 0.5, 2.0, 0.06), iron(0.5), { at: [x, 0.6, 0] }));
    for (const dx of [-0.7, 0.7]) for (const s of [-1, 1]) g.add(M(cyl(0.42, 0.12, 18), steel(0.35), { at: [x + dx, 0.44, s * GAUGE / 2], rot: [Math.PI / 2, 0, 0] }));
  }
  for (const s of [-1, 1]) g.add(M(cyl(0.18, 0.4, 14).rotateZ(Math.PI / 2), iron(0.4), { at: [s * (L / 2 + 0.2), 1.0, 0.7] }), M(cyl(0.18, 0.4, 14).rotateZ(Math.PI / 2), iron(0.4), { at: [s * (L / 2 + 0.2), 1.0, -0.7] }));
  return g;
}
export function waterTower() {
  const g = new THREE.Group(), red = paint('#8a3a2e', { roughness: 0.4 });
  for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) g.add(M(rbox(0.25, 5, 0.25, 0.03), iron(0.45), { at: [x, 2.5, z] }));
  for (const y of [1.6, 3.4]) for (const r of [0, Math.PI / 2]) g.add(M(rbox(2.6, 0.12, 0.12, 0.02), iron(0.45), { at: [0, y, 0], rot: [0, r, 0] }));
  g.add(M(cyl(1.8, 2.4, 28), red, { at: [0, 6.2, 0] }), M(band(1.8, 0.12, 0.03, 40), steel(0.3), { at: [0, 5.3, 0] }), M(band(1.8, 0.12, 0.03, 40), steel(0.3), { at: [0, 7.1, 0] }));
  g.add(M(new THREE.ConeGeometry(2.0, 1.0, 28), matte('#4a4a52', 0.6), { at: [0, 7.9, 0] }));
  g.add(M(cyl(0.18, 2.6, 12).rotateZ(1.2), iron(0.4), { at: [2.3, 5.4, 0] }));
  return g;
}
export function bufferStop() {
  const g = new THREE.Group(), red = paint('#c4402e', { roughness: 0.3 });
  g.add(M(rbox(0.6, 1.0, 3.0, 0.05), mapped(plankTex('#6a4e38', 3, 4), 0.8), { at: [0, 0.5, 0] }));
  g.add(M(rbox(0.3, 0.5, 2.6, 0.05), red, { at: [0.35, 1.0, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.16, 0.35, 16).rotateZ(Math.PI / 2), steel(0.3), { at: [0.6, 1.0, s * 0.85] }), M(cyl(0.2, 0.06, 16).rotateZ(Math.PI / 2), iron(0.4), { at: [0.8, 1.0, s * 0.85] }));
  g.add(M(rbox(0.5, 0.5, 0.06, 0.02), paint('#f2f0e6'), { at: [0.52, 1.0, 0] }), M(rbox(0.12, 0.5, 0.07, 0.01), red, { at: [0.52, 1.0, 0], rot: [0, 0, 0.785] }), M(rbox(0.12, 0.5, 0.07, 0.01), red, { at: [0.52, 1.0, 0], rot: [0, 0, -0.785] }));
  return g;
}
export function bench(len = 1.8) {
  const wood = mapped(plankTex('#9a6a3c', 5, 3), 0.6), legs = iron(0.4);
  return G(M(rbox(len, 0.06, 0.45, 0.02), wood, { at: [0, 0.45, 0] }), M(rbox(len, 0.35, 0.05, 0.02), wood, { at: [0, 0.78, -0.2], rot: [-0.12, 0, 0] }), ...[-len / 2 + 0.12, len / 2 - 0.12].map((x) => G(M(rbox(0.06, 0.45, 0.4, 0.01), legs, { at: [x, 0.225, 0] }), M(rbox(0.06, 0.4, 0.06, 0.01), legs, { at: [x, 0.7, -0.2] }))));
}
// a small notebook (held) and a pen
export function notebook() {
  return G(M(rbox(0.2, 0.02, 0.15, 0.005), paint('#2a3a5a'), { at: [0, 0, 0] }), M(rbox(0.19, 0.012, 0.14, 0.003), matte('#f2ecd8', 0.8), { at: [0.004, 0.014, 0] }));
}

// ---- 2001: the survey ---------------------------------------------------------------------------------
export function stake(color = '#e0402e') {
  return G(M(rbox(0.06, 1.0, 0.06, 0.01), mapped(plankTex('#c9a070', 9, 1), 0.8), { at: [0, 0.5, 0] }), M(rbox(0.07, 0.12, 0.07, 0.01), paint(color), { at: [0, 0.92, 0] }), M(new THREE.PlaneGeometry(0.22, 0.14), paint(color, { side: THREE.DoubleSide }), { at: [0.12, 0.84, 0], cast: false }));
}
export function theodolite() {
  const g = new THREE.Group(), leg = mapped(plankTex('#c9a070', 4, 1), 0.7);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; const m = M(cyl(0.02, 1.45, 8), leg, { at: [Math.cos(a) * 0.28, 0.7, Math.sin(a) * 0.28] }); m.rotation.set(Math.sin(a) * 0.36, 0, -Math.cos(a) * 0.36); g.add(m); }
  g.add(M(cyl(0.11, 0.05, 16), iron(0.4), { at: [0, 1.4, 0] }));
  g.add(M(rbox(0.16, 0.2, 0.14, 0.03), paint('#f2c22e'), { at: [0, 1.53, 0] }), M(cyl(0.035, 0.3, 14).rotateX(Math.PI / 2), paint('#2a2a32'), { at: [0, 1.6, 0] }), M(cyl(0.03, 0.02, 14).rotateX(Math.PI / 2), glass('#9ad0f0', 0.8), { at: [0, 1.6, 0.16], cast: false }));
  return g;
}

// ---- the work camp ---------------------------------------------------------------------------------------
export function hut({ w = 6, d = 3, h = 2.7, wall = '#2f6fb0' } = {}) {
  const g = new THREE.Group();
  const ct = corrugatedTex(wall, 3, 24, [3, 1]);
  g.add(M(rbox(w, h, d, 0.04), mapped(ct, 0.4, { metalness: 0.2 }), { at: [0, h / 2 + 0.2, 0] }));
  g.add(M(rbox(w + 0.4, 0.15, d + 0.4, 0.04), paint('#e9e4d8', { roughness: 0.35 }), { at: [0, h + 0.27, 0] }));
  g.add(M(rbox(w, 0.2, d, 0.02), matte('#6a6a70', 0.8), { at: [0, 0.1, 0] }));
  // a door and two windows on the front (+z)
  g.add(M(rbox(0.95, 2.0, 0.06, 0.02), paint('#e9e4d8', { roughness: 0.3 }), { at: [-w / 2 + 1.0, 1.2, d / 2 + 0.02] }), M(cyl(0.03, 0.08, 8).rotateX(Math.PI / 2), brass(0.3), { at: [-w / 2 + 1.35, 1.2, d / 2 + 0.08] }));
  for (const x of [0.6, 2.0]) g.add(M(rbox(1.0, 0.8, 0.05, 0.02), paint('#e9e4d8'), { at: [x, 1.7, d / 2 + 0.02] }), M(rbox(0.86, 0.66, 0.06, 0.02), glass('#2a3a48', 0.85), { at: [x, 1.7, d / 2 + 0.03], cast: false }));
  // a stovepipe with a cap
  g.add(M(cyl(0.09, 1.4, 12), steel(0.3), { at: [w / 2 - 0.6, h + 0.9, -0.4] }), M(new THREE.ConeGeometry(0.2, 0.15, 12), steel(0.3), { at: [w / 2 - 0.6, h + 1.7, -0.4] }));
  return g;
}
// A big wall thermometer: a white board with a scale, a glass tube and a red column. set(k) fills the column (0..1);
// ZERO is the share at the 0 mark.
export const ZERO = 0.62;
export function thermometer({ h = 1.2, w = 0.34, board = '#f2efe6' } = {}) {
  const g = new THREE.Group();
  const tex = canvasTex(128, 448, (c, W, H) => {
    c.fillStyle = board; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#2a2430'; c.lineWidth = 6; c.strokeRect(4, 4, W - 8, H - 8);
    const top = 40, bot = H - 70;
    for (let i = 0; i <= 20; i++) { const y = bot - (i / 20) * (bot - top); c.fillStyle = '#2a2430'; c.fillRect(i % 5 ? 82 : 74, y - 2, i % 5 ? 22 : 34, 4); }
    const y0 = bot - ZERO * (bot - top);
    c.fillStyle = '#2f6fb0'; c.fillRect(70, y0 - 4, 44, 8);
    c.font = '800 30px Poppins, Arial Black, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#2f6fb0'; c.fillText('0', 92, y0 - 12);
  });
  g.add(M(rbox(w, h, 0.04, 0.03), mapped(tex, 0.5), { at: [0, 0, 0] }));
  g.add(M(rbox(w + 0.04, h + 0.04, 0.03, 0.03), paint('#c4402e', { roughness: 0.3 }), { at: [0, 0, -0.012] }));
  const tubeH = h * (448 - 110) / 448, tubeY = -h / 2 + h * 70 / 448;
  g.add(M(cyl(0.022, tubeH, 12), glass('#e8f2f8', 0.25), { at: [-0.06, tubeY + tubeH / 2, 0.03], cast: false }));
  g.add(M(new THREE.SphereGeometry(0.045, 14, 10), glow('#ff3b2a', 1.6), { at: [-0.06, tubeY - 0.02, 0.04], cast: false }));
  const col = M(cyl(0.016, 1, 10), glow('#ff2a1a', 2.2), { cast: false });
  g.add(col);
  const set = (k) => { const L = Math.max(0.01, k * tubeH); col.scale.y = L; col.position.set(-0.06, tubeY + L / 2, 0.045); };
  set(0.5);
  g.userData = { set, tubeH, tubeY };
  return g;
}
export function wheelbarrow(color = '#2f6fb0') {
  return G(M(rbox(0.9, 0.32, 0.6, 0.06), paint(color), { at: [0, 0.48, 0] }), M(new THREE.TorusGeometry(0.17, 0.05, 8, 16), matte('#2a2228'), { at: [0.58, 0.2, 0] }), M(rbox(1.0, 0.04, 0.04, 0.01), iron(0.4), { at: [-0.5, 0.48, 0.24] }), M(rbox(1.0, 0.04, 0.04, 0.01), iron(0.4), { at: [-0.5, 0.48, -0.24] }), M(rbox(0.04, 0.34, 0.04, 0.01), iron(0.4), { at: [-0.3, 0.17, 0.2] }), M(rbox(0.04, 0.34, 0.04, 0.01), iron(0.4), { at: [-0.3, 0.17, -0.2] }));
}
export function shovel(lean = 0.25) {
  const g = G(M(cyl(0.018, 1.1, 8), mapped(plankTex('#b08a52', 2, 1), 0.7), { at: [0, 0.75, 0] }), M(rbox(0.22, 0.28, 0.02, 0.01), steel(0.35), { at: [0, 0.14, 0] }), M(rbox(0.16, 0.03, 0.03, 0.01), iron(0.4), { at: [0, 1.3, 0] }));
  g.rotation.z = lean;
  return g;
}
export function bottles(n = 5, seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  for (let i = 0; i < n; i++) {
    const b = G(M(cyl(0.11, 0.9, 16), paint(['#2f8a5a', '#3a9a64'][i % 2], { roughness: 0.25 }), { at: [0, 0.45, 0] }), M(new THREE.SphereGeometry(0.11, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), paint('#2f8a5a'), { at: [0, 0.9, 0] }), M(cyl(0.03, 0.08, 10), brass(0.3), { at: [0, 1.03, 0] }));
    at(b, i * 0.25 + (r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.05, r() * 6);
    g.add(b);
  }
  return g;
}
export function drumsRow(seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  for (let i = 0; i < 3; i++) g.add(G(M(cyl(0.3, 0.88, 20), paint(['#c4402e', '#2f6fb0', '#e0a02a'][i]), { at: [i * 0.66, 0.44, 0] }), M(band(0.3, 0.04, 0.012, 24), steel(0.3), { at: [i * 0.66, 0.3, 0] }), M(band(0.3, 0.04, 0.012, 24), steel(0.3), { at: [i * 0.66, 0.6, 0] })));
  return g;
}

// ---- Alaska ----------------------------------------------------------------------------------------------
export function spruce(hgt = 9, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), greens = ['#2f5a3c', '#3a6a44', '#28503a'];
  g.add(M(cyl(0.15, hgt * 0.3, 7, 0.1), matte('#5a4234', 0.9), { at: [0, hgt * 0.15, 0] }));
  for (let i = 0; i < 5; i++) { const k = i / 5, s = hgt * (0.3 - k * 0.05) * (1 - k * 0.55); g.add(M(new THREE.ConeGeometry(s, hgt * 0.34, 8), new THREE.MeshStandardMaterial({ color: greens[i % 3], roughness: 0.95, flatShading: true }), { at: [0, hgt * (0.3 + k * 0.62), 0], rot: [0, r() * 3, 0] })); }
  return g;
}
export function handcar() {
  const g = new THREE.Group(), red = paint('#8a3a2e', { roughness: 0.5 });
  g.add(M(rbox(2.2, 0.12, 1.6, 0.03), mapped(plankTex('#7a5a3c', 6, 6), 0.85), { at: [0, 0.6, 0] }));
  for (const x of [-0.7, 0.7]) for (const s of [-1, 1]) g.add(M(cyl(0.3, 0.08, 16), iron(0.5), { at: [x, 0.3, s * 0.7], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(0.12, 1.0, 0.12, 0.02), red, { at: [0, 1.15, 0] }), M(rbox(1.6, 0.08, 0.08, 0.02), red, { at: [0, 1.7, 0], rot: [0, 0, 0.25] }));
  for (const x of [-0.8, 0.8]) g.add(M(rbox(0.06, 0.06, 0.9, 0.01), iron(0.4), { at: [x * Math.cos(0.25), 1.7 + x * Math.sin(0.25), 0] }));
  return g;
}
