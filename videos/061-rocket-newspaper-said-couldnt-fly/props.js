// 061 props: the people, the vacuum tank with its little rocket, the lab bench, the newspapers and Goddard's paper,
// the 1926 frame rocket and its launch stand, the 1969 Moon rocket and its tower, and the cutaway rocket of the reveal.
// Nothing here moves by itself: the places drive everything from t. No real masthead or agency insignia anywhere.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, copper, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, band, lathe, pipe, rng, plankTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

const TAU = Math.PI * 2;

// ---- people ------------------------------------------------------------------------------------------------------
// Robert Goddard: a dark suit, a balding head, a dark moustache (no likeness of the real face is attempted)
export const GODDARD = { costume: { kind: 'suit', jacket: '#2e3446', shirt: '#f4efe2', tie: '#8a2e2a' }, hair: 'balding', hairColor: '#4a3a2e', moustache: { style: 'chevron', color: '#3a2a20' }, shoes: '#2a2018' };
export const GODDARD_OUT = { ...GODDARD, hat: 'fedora', hatOpt: { color: '#3a3a44', band: '#1d1b22' }, scarf: '#8a2e2a' };
// the 1920 editor: shirt sleeves and a waistcoat, glasses, a grey walrus moustache
export const EDITOR = { costume: { kind: 'waistcoat', vest: '#4a4038', shirt: '#f2ecdc' }, hair: 'side', hairColor: '#9a9284', moustache: { style: 'walrus', color: '#a49a8c' }, glasses: true, wrinkles: true };
// the 1969 editor: a brown suit, a wide orange tie, sideburns, glasses
export const EDITOR69 = { costume: { kind: 'suit', jacket: '#7a6448', shirt: '#cfe0ee', tie: '#d0742a' }, hair: 'short', hairColor: '#5a3a22', sideburns: true, glasses: true };
export const REPORTER = { costume: { kind: 'suit', jacket: '#8a7350', shirt: '#f2ecdc', tie: '#2f4a6a' }, hat: 'fedora', hatOpt: { color: '#6a5a44', band: '#2a2420' }, hairColor: '#5a3a22' };
export const HELPER_A = { costume: { kind: 'overalls', denim: '#4f6a86', shirt: '#efe2c4', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#4a3a2e', band: '#2a201a' }, hairColor: '#6a4a2a', scarf: '#c44140' };
export const HELPER_B = { costume: { kind: 'suit', jacket: '#5a4a3a', shirt: '#efe6d2', tie: '#2f5a3a' }, hat: 'flat', hatOpt: { color: '#6a6458', band: '#3a3630' }, hairColor: '#2b2420' };
// the onlooker at the fence (dramatised): a farm coat, a flat cap, a yellow scarf, a red beard
export const ONLOOKER = { costume: { kind: 'overalls', denim: '#7a5a3a', shirt: '#b8483a', kerchief: '#e0b04a' }, hat: 'flat', hatOpt: { color: '#5a4a3a', band: '#2a2420' }, hairColor: '#a8582e', beard: 'full', beardColor: '#a8582e', scarf: '#e0b04a' };
export const SKATER = { costume: { kind: 'plain', color: '#f0b83a' }, hair: 'short', hairColor: '#3a2a20', hat: 'cap', hatOpt: { color: '#2f6a8a', band: '#1e3a50' } };

// ---- paper -------------------------------------------------------------------------------------------------------
// a folded broadsheet: headline bars, columns of grey lines, a small picture; no masthead, no readable name
export function newsTex({ seed = 1, paper = '#efe8d6', ink = '#3b3542', head = null } = {}) {
  const r = rng(seed);
  return canvasTex(512, 384, (c, w, h) => {
    c.fillStyle = paper; c.fillRect(0, 0, w, h);
    c.fillStyle = ink;
    c.fillRect(20, 18, w - 40, 5);
    if (head) { c.font = '900 44px Georgia, serif'; c.textAlign = 'center'; c.fillText(head, w / 2, 70); }
    else for (let i = 0; i < 2; i++) c.fillRect(40 + i * 30, 34 + i * 26, w - 80 - i * 60, 18);
    c.fillRect(20, 92, w - 40, 3);
    const cols = 4, cw = (w - 40 - (cols - 1) * 12) / cols;
    for (let k = 0; k < cols; k++) {
      const x = 20 + k * (cw + 12);
      let y = 104;
      if (k === 1) { c.fillStyle = '#8a8478'; c.fillRect(x, y, cw, 90); c.fillStyle = ink; y += 100; }
      c.fillRect(x, y, cw * 0.9, 9); y += 16;
      while (y < h - 16) { c.globalAlpha = 0.55; c.fillRect(x, y, cw * (0.7 + r() * 0.3), 4); c.globalAlpha = 1; y += 9; }
    }
    for (let i = 0; i < 18; i++) { c.fillStyle = `rgba(120,100,60,${r() * 0.06})`; c.beginPath(); c.arc(r() * w, r() * h, 10 + r() * 50, 0, TAU); c.fill(); }
  });
}
// a folded newspaper lying flat (w x d), a little thickness and a fold line
export function newspaper({ w = 0.42, d = 0.3, seed = 1, paper = '#efe8d6', head = null } = {}) {
  const g = new THREE.Group();
  const mat = mapped(newsTex({ seed, paper, head }), 0.85);
  g.add(M(rbox(w, 0.012, d, 0.004, 1), matte(paper, 0.9), { at: [0, 0.006, 0] }));
  const top = M(new THREE.PlaneGeometry(w - 0.008, d - 0.008), mat, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.0125, 0], cast: false });
  g.add(top);
  g.add(M(rbox(w, 0.004, 0.006, 0.001, 1), matte('#d9d0bc', 0.9), { at: [0, 0.0135, -d * 0.18], cast: false }));
  g.userData = { mat, top, paperMat: g.children[0].material };
  return g;
}
// Goddard's 1919 paper: a slim grey-blue booklet with its title
export function booklet() {
  const g = new THREE.Group();
  const tex = canvasTex(320, 440, (c, w, h) => {
    c.fillStyle = '#c9cfc6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#3a3a44'; c.lineWidth = 4; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = '#2a2a34'; c.textAlign = 'center';
    c.font = 'bold 27px Georgia, serif';
    ['A METHOD OF', 'REACHING', 'EXTREME', 'ALTITUDES'].forEach((s, i) => c.fillText(s, w / 2, 110 + i * 40));
    c.fillRect(w / 2 - 60, 290, 120, 3);
    c.font = '20px Georgia, serif'; c.fillText('R. H. GODDARD', w / 2, 330);
    c.font = '18px Georgia, serif'; c.fillText('1919', w / 2, 370);
  });
  g.add(M(rbox(0.2, 0.014, 0.27, 0.004, 1), matte('#b9bfb6', 0.8), { at: [0, 0.007, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.192, 0.262), mapped(tex, 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.0145, 0], cast: false }));
  return g;
}

// ---- the vacuum tank ---------------------------------------------------------------------------------------------
// A glass bell on an iron plate with a brass rim and a rubber seal, four clamps, a little rocket on a stand inside,
// a pressure gauge, a pipe to a hand pump (its T-handle is userData.handle, moved by the place), a firing switch with
// its wire. Origin: the middle of the plate's underside. userData: { needle, handle, rocket, flame, top, pumpX }.
export function smallRocket(s = 1) {
  const g = new THREE.Group();
  g.add(M(cyl(0.028 * s, 0.17 * s, 18), paint('#e8e2d4'), { at: [0, 0.115 * s, 0] }));
  g.add(M(new THREE.ConeGeometry(0.028 * s, 0.07 * s, 18), paint('#c8342e'), { at: [0, 0.235 * s, 0] }));
  g.add(M(band(0.028 * s, 0.014 * s, 0.003 * s, 18), paint('#c8342e'), { at: [0, 0.07 * s, 0] }));
  g.add(M(new THREE.ConeGeometry(0.02 * s, 0.035 * s, 14, 1, true), steel(0.25), { at: [0, 0.015 * s, 0], rot: [0, 0, 0] }));
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * TAU;
    g.add(M(rbox(0.004 * s, 0.06 * s, 0.04 * s, 0.002 * s, 1), paint('#c8342e'), { at: [Math.sin(a) * 0.04 * s, 0.06 * s, Math.cos(a) * 0.04 * s], rot: [0, a, 0] }));
  }
  return g;
}
export function vacuumTank({ pumpX = 0.46 } = {}) {
  const g = new THREE.Group();
  const R = 0.21, PLATE = 0.05;
  g.add(M(cyl(0.25, PLATE, 40), iron(0.45), { at: [0, PLATE / 2, 0] }));
  g.add(M(band(0.25, PLATE, 0.008, 40), brass(0.2), { at: [0, PLATE / 2, 0] }));
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; g.add(M(cyl(0.008, 0.008, 8), brass(0.25), { at: [Math.sin(a) * 0.235, PLATE + 0.004, Math.cos(a) * 0.235] })); }
  g.add(M(new THREE.TorusGeometry(R, 0.011, 8, 40), matte('#1c1a1e', 0.6), { at: [0, PLATE + 0.008, 0], rot: [Math.PI / 2, 0, 0] }));
  // the bell
  const gm = glass('#d6ecf4', 0.26).clone(); gm.side = THREE.DoubleSide;
  const bell = M(lathe([[R, PLATE + 0.01], [R, 0.4], [R - 0.02, 0.47], [R * 0.6, 0.53], [0.035, 0.552], [0.001, 0.555]], 40), gm, { cast: false });
  g.add(bell);
  g.add(M(band(R, 0.03, 0.006, 40), brass(0.2), { at: [0, PLATE + 0.025, 0] }));
  g.add(M(cyl(0.022, 0.04, 14), brass(0.2), { at: [0, 0.575, 0] }), M(new THREE.SphereGeometry(0.026, 14, 10), brass(0.2), { at: [0, 0.605, 0] }));
  // four clamps round the rim
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + TAU / 8;
    const c = G(M(rbox(0.03, 0.09, 0.05, 0.008), steel(0.3), { at: [0, 0.045, 0] }), M(rbox(0.05, 0.015, 0.05, 0.005), steel(0.3), { at: [-0.012, 0.09, 0] }), M(cyl(0.01, 0.03, 10), brass(0.25), { at: [-0.012, 0.105, 0] }));
    c.position.set(Math.cos(a) * (R + 0.03), PLATE, Math.sin(a) * (R + 0.03));
    c.rotation.y = -a;
    g.add(c);
  }
  // the little rocket on a three-legged stand
  const st = new THREE.Group();
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; st.add(M(cyl(0.004, 0.11, 6), steel(0.3), { at: [Math.sin(a) * 0.03, 0.05, Math.cos(a) * 0.03], rot: [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3] })); }
  st.add(M(new THREE.TorusGeometry(0.032, 0.004, 6, 18), steel(0.3), { at: [0, 0.1, 0], rot: [Math.PI / 2, 0, 0] }));
  st.position.y = PLATE;
  g.add(st);
  const rk = smallRocket(1);
  rk.position.y = PLATE + 0.095;
  g.add(rk);
  const flame = M(new THREE.ConeGeometry(0.016, 0.07, 12), glow('#ffb060', 5), { at: [0, PLATE + 0.06, 0], rot: [Math.PI, 0, 0], cast: false });
  flame.visible = false;
  flame.userData.floats = true;
  g.add(flame);
  // the pressure gauge on a stub at the front right
  const gauge = new THREE.Group();
  const dial = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, TAU); c.fill();
    c.strokeStyle = '#2a2430'; c.lineWidth = 5;
    for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 92, h / 2 + Math.sin(a) * 92); c.lineTo(w / 2 + Math.cos(a) * 110, h / 2 + Math.sin(a) * 110); c.stroke(); }
    c.strokeStyle = '#c8342e'; c.lineWidth = 9; c.beginPath(); c.arc(w / 2, h / 2, 100, Math.PI * 0.75, Math.PI * 1.05); c.stroke();
  });
  gauge.add(M(cyl(0.05, 0.025, 28), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  gauge.add(M(new THREE.CircleGeometry(0.043, 28), mapped(dial, 0.5), { at: [0, 0, 0.0128], cast: false }));
  const needle = new THREE.Group();
  needle.add(M(rbox(0.004, 0.036, 0.002, 0.001, 1), matte('#1a1a1e', 0.5), { at: [0, 0.016, 0], cast: false }));
  needle.position.z = 0.015;
  gauge.add(needle, M(cyl(0.006, 0.006, 10), brass(0.2), { at: [0, 0, 0.016], rot: [Math.PI / 2, 0, 0] }));
  gauge.position.set(0.2, 0.13, 0.2);
  gauge.rotation.y = 0.5;
  g.add(gauge, M(cyl(0.01, 0.1, 10), brass(0.25), { at: [0.2, 0.07, 0.19] }));
  // the pipe to the pump on the right
  const PX = pumpX, sg = Math.sign(PX) || 1;
  g.add(M(pipe([[sg * 0.24, 0.03, -0.05], [sg * (0.24 + (Math.abs(PX) - 0.28) * 0.5), 0.04, -0.06], [sg * (Math.abs(PX) - 0.035), 0.05, -0.02]], 0.012, 8, 24), copper(0.3)));
  const pump = new THREE.Group();
  pump.add(M(cyl(0.07, 0.02, 24), iron(0.4), { at: [0, 0.01, 0] }));
  pump.add(M(cyl(0.04, 0.36, 24), steel(0.22), { at: [0, 0.2, 0] }));
  pump.add(M(band(0.04, 0.03, 0.006, 24), brass(0.2), { at: [0, 0.05, 0] }), M(band(0.04, 0.03, 0.006, 24), brass(0.2), { at: [0, 0.36, 0] }));
  pump.add(M(cyl(0.045, 0.02, 24), brass(0.2), { at: [0, 0.385, 0] }));
  const handle = new THREE.Group();
  handle.add(M(cyl(0.008, 0.3, 8), steel(0.2), { at: [0, -0.15, 0] }));
  handle.add(M(cyl(0.016, 0.16, 12), paint('#5a3a26', { roughness: 0.4 }), { rot: [0, 0, Math.PI / 2] }));
  handle.position.y = 0.47;
  pump.add(handle);
  pump.position.set(PX, 0, 0.02);
  g.add(pump);
  // the firing switch on a little board at the left, its wire to the plate
  const sw = new THREE.Group();
  sw.add(M(rbox(0.14, 0.025, 0.1, 0.006), F.wood(F.WALNUT, 9), { at: [0, 0.0125, 0] }));
  sw.add(M(rbox(0.012, 0.03, 0.02, 0.003), brass(0.2), { at: [-0.03, 0.04, 0] }), M(rbox(0.012, 0.03, 0.02, 0.003), brass(0.2), { at: [0.03, 0.04, 0] }));
  sw.add(M(rbox(0.07, 0.006, 0.012, 0.002, 1), copper(0.3), { at: [0, 0.058, 0], rot: [0, 0, 0.35] }), M(new THREE.SphereGeometry(0.012, 10, 8), matte('#1a1a1e', 0.5), { at: [0.035, 0.07, 0] }));
  sw.position.set(-sg * 0.06, 0, 0.36);
  g.add(sw);
  g.add(M(pipe([[-sg * 0.06, 0.02, 0.31], [-sg * 0.08, 0.006, 0.28], [-sg * 0.1, 0.02, 0.24]], 0.005, 6, 16), matte('#7a2e2a', 0.5)));
  g.userData = { needle, handle, rocket: rk, flame, top: 0.61, pumpX: PX, handleY: 0.47 };
  return g;
}

// ---- the lab bench -----------------------------------------------------------------------------------------------
// A long oak bench with a dark top, four turned legs, a low shelf under the left half (crates and jars on it).
// userData.top = y of the working surface.
export function labBench({ w = 3.2, d = 0.85, h = 0.9, seed = 3 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const top = F.wood('#4a3424', seed);
  g.add(M(rbox(w, 0.06, d, 0.012), top, { at: [0, h - 0.03, 0] }));
  g.add(M(rbox(w - 0.1, 0.1, d - 0.12, 0.01), F.wood(F.WALNUT, seed + 1), { at: [0, h - 0.11, 0] }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(M(cyl(0.035, h - 0.06, 12), F.wood(F.WALNUT, seed + 2), { at: [sx * (w / 2 - 0.08), (h - 0.06) / 2, sz * (d / 2 - 0.08)] }));
  // the shelf, left half
  g.add(M(rbox(w / 2 - 0.1, 0.03, d - 0.14, 0.008), F.wood(F.WALNUT, seed + 3), { at: [-w / 4, 0.22, 0] }));
  g.add(M(cyl(0.035, h - 0.06, 12), F.wood(F.WALNUT, seed + 2), { at: [-0.05, (h - 0.06) / 2, d / 2 - 0.08] }), M(cyl(0.035, h - 0.06, 12), F.wood(F.WALNUT, seed + 2), { at: [-0.05, (h - 0.06) / 2, -d / 2 + 0.08] }));
  for (let i = 0; i < 5; i++) {
    const x = -w / 2 + 0.25 + i * 0.27;
    if (i % 2) g.add(M(cyl(0.06, 0.16, 16), glass('#a8c8a0', 0.55), { at: [x, 0.235 + 0.08, (r() - 0.5) * 0.3] }));
    else g.add(M(rbox(0.22, 0.14, 0.2, 0.01), mapped(plankTex('#a9855a', 40 + i, 3), 0.8), { at: [x, 0.235 + 0.07, (r() - 0.5) * 0.2] }));
  }
  g.userData.top = h;
  return g;
}

// laboratory glassware: a round flask, a beaker, a tall cylinder, a brown bottle (each stands on y = 0)
export function flask(color = '#9fd0e6', s = 1) {
  return G(M(lathe([[0.001, 0], [0.05 * s, 0.004], [0.075 * s, 0.05 * s], [0.07 * s, 0.1 * s], [0.03 * s, 0.13 * s], [0.016 * s, 0.15 * s], [0.016 * s, 0.22 * s], [0.02 * s, 0.225 * s]], 20), glass(color, 0.45), { cast: false }),
    M(lathe([[0.001, 0.004], [0.048 * s, 0.008], [0.066 * s, 0.05 * s], [0.06 * s, 0.075 * s], [0.001, 0.075 * s]], 20), paint(color === '#9fd0e6' ? '#3aa0c8' : '#d0a030', { roughness: 0.1 }), { cast: false }));
}
export function beaker(s = 1) {
  return G(M(lathe([[0.001, 0], [0.05 * s, 0.002], [0.05 * s, 0.12 * s], [0.056 * s, 0.13 * s]], 20), glass('#cfe6ee', 0.4), { cast: false }), M(cyl(0.046 * s, 0.05 * s, 20), paint('#5ab07a', { roughness: 0.1 }), { at: [0, 0.027 * s, 0], cast: false }));
}
export function bottle(color = '#6a3a1e') {
  return G(M(lathe([[0.001, 0], [0.04, 0.002], [0.042, 0.12], [0.02, 0.16], [0.016, 0.19], [0.018, 0.2]], 18), paint(color, { roughness: 0.15 })), M(cyl(0.017, 0.02, 12), matte('#d9c9a0', 0.8), { at: [0, 0.205, 0] }), M(new THREE.PlaneGeometry(0.06, 0.05), matte('#efe6d0', 0.8), { at: [0, 0.07, 0.043], cast: false }));
}

// ---- 1926: the frame rocket and its launch stand -----------------------------------------------------------------
// Goddard's first liquid-fuel rocket: the motor at the TOP, two thin pipes down to the tanks at the bottom, a cone
// shielding the tanks from the jet. About 3 m tall here. Origin: the bottom of the lower tank. userData.nozzle = the
// motor's nozzle exit (local), pointing down.
export function frameRocket() {
  const g = new THREE.Group();
  const H = 2.6;
  // motor and nozzle
  g.add(M(cyl(0.06, 0.18, 20), copper(0.3), { at: [0, H, 0] }));
  g.add(M(band(0.06, 0.03, 0.008, 20), brass(0.2), { at: [0, H + 0.05, 0] }), M(band(0.06, 0.03, 0.008, 20), brass(0.2), { at: [0, H - 0.05, 0] }));
  g.add(M(new THREE.SphereGeometry(0.06, 16, 10, 0, TAU, 0, Math.PI / 2), copper(0.3), { at: [0, H + 0.09, 0] }));
  g.add(M(cyl(0.025, 0.12, 16, 0.045), steel(0.25), { at: [0, H - 0.15, 0] }));
  // two feed pipes, also the frame, from the motor down to the tanks
  for (const s of [-1, 1]) {
    g.add(M(pipe([[s * 0.04, H + 0.04, 0], [s * 0.16, H - 0.05, 0], [s * 0.16, 0.95, 0], [s * 0.08, 0.82, 0]], 0.013, 8, 40), steel(0.22)));
    g.add(M(cyl(0.024, 0.03, 10), brass(0.2), { at: [s * 0.16, 1.7, 0] }));
  }
  // two cross braces
  for (const y of [1.3, 2.1]) g.add(M(cyl(0.008, 0.32, 8), steel(0.3), { at: [0, y, 0], rot: [0, 0, Math.PI / 2] }));
  // the cone shield and the two tanks
  g.add(M(new THREE.ConeGeometry(0.11, 0.16, 20), brass(0.2), { at: [0, 0.86, 0] }));
  g.add(M(cyl(0.065, 0.28, 20), paint('#2f5a8a'), { at: [0, 0.64, 0] }));
  g.add(M(cyl(0.075, 0.42, 20), paint('#c8342e'), { at: [0, 0.27, 0] }));
  for (const y of [0.08, 0.46, 0.52, 0.76]) g.add(M(band(y > 0.5 ? 0.065 : 0.075, 0.02, 0.006, 20), brass(0.2), { at: [0, y, 0] }));
  g.add(M(cyl(0.012, 0.06, 8), brass(0.2), { at: [0.05, 0.03, 0.03] }), M(new THREE.TorusGeometry(0.02, 0.005, 6, 12), steel(0.3), { at: [-0.06, 0.6, 0.06], rot: [0, 0.6, 0] }));
  g.userData.nozzle = new THREE.Vector3(0, H - 0.22, 0);
  g.userData.H = H;
  return g;
}
// the launch stand: four tall pipes on a plank base, cross braces, a guide ring; ~3.4 m
export function launchStand() {
  const g = new THREE.Group(), S = 0.34, H = 3.4;
  g.add(M(rbox(1.2, 0.08, 1.2, 0.02), mapped(plankTex('#8a6a44', 12, 5), 0.85), { at: [0, 0.04, 0] }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.add(M(cyl(0.022, H, 10), steel(0.3), { at: [sx * S, H / 2, sz * S] }));
    g.add(M(pipe([[sx * S, 0.06, sz * S], [sx * 0.55, 0.06, sz * 0.55]], 0.02, 6, 2), steel(0.3)));
    g.add(M(cyl(0.035, 0.04, 10), brass(0.25), { at: [sx * S, 0.1, sz * S] }));
  }
  for (const y of [0.7, 1.6, 2.5, H - 0.05]) for (const s of [-1, 1]) {
    g.add(M(cyl(0.012, 2 * S, 8), steel(0.3), { at: [0, y, s * S], rot: [0, 0, Math.PI / 2] }));
    g.add(M(cyl(0.012, 2 * S, 8), steel(0.3), { at: [s * S, y, 0], rot: [Math.PI / 2, 0, 0] }));
  }
  g.add(M(rbox(0.4, 0.05, 0.4, 0.01), iron(0.5), { at: [0, 0.105, 0] }));
  g.userData = { H, deck: 0.13 };
  return g;
}

// ---- 1969: the Moon rocket and its tower -------------------------------------------------------------------------
// A generic tall white three-stage rocket with black bands (no markings), ~32 m. Origin: the bottom of the first stage.
// userData.bells = engine bell exits (local), userData.H
const rollTex = (seed = 1, bands = 3) => canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = '#f2f0ea'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#1c1c22';
  for (let i = 0; i < 4; i++) if (i % 2 === 0) c.fillRect((i * w) / 4, 0, w / 4, h * 0.22);
  for (let i = 0; i < 4; i++) if (i % 2 === 1) c.fillRect((i * w) / 4, h * 0.78, w / 4, h * 0.22);
  c.strokeStyle = 'rgba(40,40,50,0.25)'; c.lineWidth = 2;
  for (let i = 0; i < bands; i++) { const y = h * (0.3 + i * 0.15); c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
});
export function moonRocket() {
  const g = new THREE.Group();
  const R1 = 1.6, white = paint('#f2f0ea'), black = paint('#1c1c22');
  const s1 = new THREE.MeshPhysicalMaterial({ map: rollTex(1), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.3 });
  let y = 0;
  const seg = (h, r0, r1, mat) => { g.add(M(cyl(r0, h, 40, r1), mat, { at: [0, y + h / 2, 0] })); y += h; };
  seg(1.2, R1, R1, black);
  seg(11.5, R1, R1, s1);
  seg(0.25, R1, R1, black);
  seg(1.0, R1, R1, white);
  seg(8.2, R1, R1, white);
  g.add(M(band(R1, 0.3, 0.02, 40), black, { at: [0, y - 2.0, 0] }));
  seg(1.4, R1, 1.1, white);
  seg(5.2, 1.1, 1.1, white);
  seg(0.35, 1.1, 1.1, black);
  seg(2.2, 1.1, 0.68, white);
  seg(1.3, 0.68, 0.12, paint('#d8dce2', { metalness: 0.5, roughness: 0.2 }));
  // the escape tower: a thin lattice and a little rocket on top
  const ty = y;
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU; g.add(M(cyl(0.03, 1.4, 6, 0.012), iron(0.4), { at: [Math.sin(a) * 0.16, ty + 0.6, Math.cos(a) * 0.16], rot: [Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12] })); }
  g.add(M(cyl(0.14, 1.4, 16, 0.14), paint('#c8342e'), { at: [0, ty + 2.0, 0] }), M(new THREE.ConeGeometry(0.14, 0.4, 16), paint('#c8342e'), { at: [0, ty + 2.9, 0] }));
  // three little lit windows on the capsule (the crew)
  for (let k = -1; k <= 1; k++) g.add(M(new THREE.CircleGeometry(0.07, 12), glow('#ffd98a', 2.2), { at: [Math.sin(k * 0.45) * 0.55, ty - 0.75, Math.cos(k * 0.45) * 0.55], rot: [-0.42, k * 0.45, 0], cast: false }));
  // four fins and fairings, five engine bells
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + TAU / 8;
    const fin = G(M(rbox(0.12, 2.2, 1.3, 0.04), white, { at: [0, 1.1, R1 + 0.55] }), M(cyl(0.45, 2.6, 20, 0.2), white, { at: [0, 1.3, R1 + 0.05] }));
    fin.rotation.y = a;
    g.add(fin);
  }
  const bells = [];
  for (const [x, z] of [[0, 0], [0.85, 0.85], [-0.85, 0.85], [0.85, -0.85], [-0.85, -0.85]]) {
    g.add(M(cyl(0.55, 1.4, 24, 0.22), iron(0.35), { at: [x, -0.7, z] }));
    g.add(M(band(0.55, 0.06, 0.02, 24), steel(0.3), { at: [x, -1.38, z] }));
    bells.push(new THREE.Vector3(x, -1.4, z));
  }
  g.userData = { bells, H: y + 3.1 };
  return g;
}
// the launch tower: a red lattice tower with swing arms (userData.arms: groups that swing round their tower end)
export function launchTower(H = 38, arms = [10, 17, 23, 28]) {
  const g = new THREE.Group(), red = paint('#b8342c', { roughness: 0.4 }), S = 2.2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(M(rbox(0.3, H, 0.3, 0.04), red, { at: [sx * S, H / 2, sz * S] }));
  for (let y = 1.8; y < H; y += 2.4) for (const s of [-1, 1]) {
    g.add(M(rbox(2 * S, 0.18, 0.18, 0.03), red, { at: [0, y, s * S] }), M(rbox(0.18, 0.18, 2 * S, 0.03), red, { at: [s * S, y, 0] }));
    const d = Math.hypot(2 * S, 2.4);
    g.add(M(rbox(0.12, d, 0.12, 0.02), red, { at: [0, y + 1.2, s * S], rot: [0, 0, Math.atan2(2 * S, 2.4) * (Math.round(y) % 2 ? 1 : -1)] }));
    g.add(M(rbox(0.12, d, 0.12, 0.02), red, { at: [s * S, y + 1.2, 0], rot: [Math.atan2(2 * S, 2.4) * (Math.round(y) % 2 ? 1 : -1), 0, 0] }));
  }
  g.add(M(rbox(2 * S + 1.2, 1.2, 2 * S + 1.2, 0.08), paint('#d8d4cc'), { at: [0, H + 0.6, 0] }));
  g.add(M(cyl(0.12, 5, 8), steel(0.3), { at: [0, H + 3.7, 0] }));
  const armG = [];
  for (const y of arms) {
    const a = new THREE.Group();
    a.add(M(rbox(5.0, 0.5, 0.9, 0.06), paint('#9a9ea8', { roughness: 0.4 }), { at: [2.5, 0, 0] }));
    a.add(M(rbox(0.9, 1.2, 1.2, 0.06), paint('#e8e6e0'), { at: [5.0, 0, 0] }));
    a.position.set(S, y, 0);
    g.add(a);
    armG.push(a);
  }
  g.userData = { arms: armG, H, S };
  return g;
}

// ---- the reveal: a cutaway rocket --------------------------------------------------------------------------------
// A glossy toy rocket standing upright, its front cut open over the combustion chamber. The nozzle exit is at y = 0;
// the chamber runs from the throat (y = TH) to the injector plate (y = TOP); the nose tip is at y = NOSE.
// userData: { R, TH, TOP, NOSE, CH (chamber radius), plate (the injector plate mesh, for a glow on each gas hit) }
export function cutawayRocket() {
  const g = new THREE.Group();
  const R = 0.46, TH = 0.55, TOP = 1.6, CH = 0.3, NOSE = 5.0, BODY0 = 0.75, BODY1 = 3.9;
  const red = paint('#c8342e'), cream = paint('#f2ece0'), navy = paint('#22346a');
  const open = 1.35; // the cut: an opening of 1.35 rad either side of +z
  const cutRim = brass(0.2);
  // the shell below the cut-out top: an open cylinder missing its front, from BODY0 to TOP + 0.25
  const shell = (y0, y1, mat) => g.add(M(new THREE.CylinderGeometry(R, R, y1 - y0, 48, 1, true, open, TAU - 2 * open), (() => { const m = mat.clone(); m.side = THREE.DoubleSide; return m; })(), { at: [0, (y0 + y1) / 2, 0] }));
  shell(BODY0, TOP + 0.25, cream);
  // cut rims (brass) down both edges and round the top and bottom of the opening
  for (const a of [open, -open]) g.add(M(rbox(0.03, TOP + 0.25 - BODY0, 0.03, 0.01), cutRim, { at: [Math.sin(a) * R, (BODY0 + TOP + 0.25) / 2, Math.cos(a) * R] }));
  const arcPts = (r, y, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = open + ((TAU - 2 * open) * i) / n; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
  g.add(M(pipe(arcPts(R + 0.004, TOP + 0.25), 0.016, 6, 80), cutRim), M(pipe(arcPts(R + 0.004, BODY0), 0.012, 6, 80), cutRim));
  // (and straight across the opening at the bottom and top, a brass lip)
  for (const y of [BODY0, TOP + 0.25]) g.add(M(pipe([[Math.sin(open) * R, y, Math.cos(open) * R], [0, y, R * 0.98], [-Math.sin(open) * R, y, Math.cos(open) * R]], 0.01, 6, 12), cutRim));
  // the body above: full cylinder with bands, portholes and rivets
  g.add(M(cyl(R, BODY1 - TOP - 0.25, 48), cream, { at: [0, (TOP + 0.25 + BODY1) / 2, 0] }));
  g.add(M(band(R, 0.18, 0.01, 48), red, { at: [0, TOP + 0.34, 0] }), M(band(R, 0.12, 0.01, 48), red, { at: [0, BODY1 - 0.1, 0] }), M(band(R, 0.05, 0.012, 48), brass(0.2), { at: [0, 2.6, 0] }));
  for (const y of [2.95, 3.35]) {
    g.add(M(new THREE.TorusGeometry(0.085, 0.02, 10, 24), brass(0.2), { at: [0, y, R + 0.005] }));
    g.add(M(new THREE.CircleGeometry(0.08, 24), new THREE.MeshPhysicalMaterial({ color: '#3a6aa8', roughness: 0.05, clearcoat: 1, envMapIntensity: 2 }), { at: [0, y, R + 0.008], cast: false }));
  }
  for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; g.add(M(new THREE.SphereGeometry(0.012, 8, 6), steel(0.3), { at: [Math.sin(a) * (R + 0.004), 2.6, Math.cos(a) * (R + 0.004)], cast: false })); }
  // nose cone
  g.add(M(lathe([[R, 0], [R * 0.96, 0.3], [R * 0.8, 0.6], [R * 0.5, 0.88], [0.04, 1.08], [0.001, 1.1]], 48), red, { at: [0, BODY1, 0] }));
  // the lower skirt below the chamber, fins
  g.add(M(new THREE.CylinderGeometry(R, R * 0.9, BODY0 - 0.35, 48, 1, true), (() => { const m = navy.clone(); m.side = THREE.DoubleSide; return m; })(), { at: [0, (BODY0 + 0.35) / 2, 0] }));
  g.add(M(band(R, 0.05, 0.012, 48), brass(0.2), { at: [0, BODY0, 0] }));
  for (const th of [Math.PI, Math.PI - 1.8, Math.PI + 1.8]) {
    const a = th - Math.PI / 2;
    const fin = G(M(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.5, -0.25), new THREE.Vector2(0.5, 0.15), new THREE.Vector2(0, 0.8)]), { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), red, { at: [R - 0.02, 0.2, -0.02] }));
    fin.rotation.y = a;
    g.add(fin);
  }
  // the nozzle: a steel bell from the exit (y = 0) up to the throat
  const nozzleM = steel(0.22).clone(); nozzleM.side = THREE.DoubleSide;
  g.add(M(lathe([[0.34, 0], [0.28, 0.12], [0.2, 0.28], [0.14, 0.44], [0.12, TH]], 40), nozzleM));
  g.add(M(new THREE.TorusGeometry(0.34, 0.014, 8, 40), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  // the chamber: a copper can from the throat up to the injector plate, cut open at the front too; glowing inside
  const chamberIn = new THREE.MeshStandardMaterial({ color: '#7a2a16', emissive: '#ff6a2a', emissiveIntensity: 0.35, roughness: 0.5, side: THREE.DoubleSide });
  g.add(M(new THREE.CylinderGeometry(CH, CH, TOP - TH - 0.25, 40, 1, true, open, TAU - 2 * open), chamberIn, { at: [0, (TH + 0.25 + TOP) / 2, 0] }));
  g.add(M(lathe([[0.12, TH], [0.2, TH + 0.1], [CH, TH + 0.25]], 40), chamberIn));
  const plateMat = new THREE.MeshStandardMaterial({ color: '#c9a050', metalness: 0.9, roughness: 0.25, emissive: '#ffb060', emissiveIntensity: 0 });
  const plate = M(cyl(CH, 0.05, 40), plateMat, { at: [0, TOP + 0.025, 0] });
  g.add(plate);
  for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; g.add(M(cyl(0.014, 0.012, 8), iron(0.4), { at: [Math.sin(a) * 0.17, TOP - 0.002, Math.cos(a) * 0.17], cast: false })); }
  for (const s of [-1, 1]) g.add(M(pipe([[s * 0.12, TOP + 0.05, -0.1], [s * 0.2, TOP + 0.2, -0.18], [s * 0.22, TOP + 0.6, -0.25]], 0.025, 8, 16), copper(0.3)));
  // the two tanks above, seen through the cut top edge: a band of blue (fuel) and white (oxygen) inside the shell
  g.add(M(cyl(R - 0.04, 0.1, 40), iron(0.4), { at: [0, TOP + 0.2, 0] }));
  g.userData = { R, TH, TOP, NOSE: BODY1 + 1.1, CH, plate, plateMat };
  return g;
}
// the skateboard: a deck with kicked ends, two trucks, four wheels. Origin: the floor under its middle.
// userData: { deck: y of the deck top, wheels: [meshes] }
export function skateboard() {
  const g = new THREE.Group();
  g.add(M(rbox(0.82, 0.026, 0.22, 0.01, 2), paint('#e2602e'), { at: [0, 0.105, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.78, 0.2), matte('#2a2a30', 0.95), { at: [0, 0.119, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.12, 0.024, 0.2, 0.008, 1), paint('#e2602e'), { at: [s * 0.45, 0.115, 0], rot: [0, 0, s * 0.35] }));
    g.add(M(rbox(0.05, 0.04, 0.16, 0.01), steel(0.25), { at: [s * 0.27, 0.075, 0] }));
  }
  const wheels = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = M(cyl(0.032, 0.03, 16), paint('#f2e9c8', { roughness: 0.3 }), { at: [sx * 0.27, 0.032, sz * 0.085], rot: [Math.PI / 2, 0, 0] }); g.add(w); wheels.push(w); }
  g.userData = { deck: 0.118, wheels };
  return g;
}
// a glowing arrow along +y, `len` long, its tip at y = len (the places scale and turn it)
export function arrow(color = '#ff7a3a', len = 1, r = 0.06) {
  const m = glow(color, 2.4);
  const a = G(M(cyl(r, len - r * 4, 12), m, { at: [0, (len - r * 4) / 2, 0], cast: false }), M(new THREE.ConeGeometry(r * 2.6, r * 4.4, 16), m, { at: [0, len - r * 2.2, 0], cast: false }));
  a.traverse((o) => { o.userData.floats = true; });
  a.userData.floats = true;
  return a;
}
void band; void G; void at;
