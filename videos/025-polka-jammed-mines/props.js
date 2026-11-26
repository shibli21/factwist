// 025: the props shared by the places. Everything is built once; the places move it as a pure function of time.
//   people looks: TROOP, SAPPER, RADIOMAN, OPERATOR, OFFICER, LISTENER (plain field uniforms: no insignia, no ribbons, no flags)
//   makeVan()        the radio van: cab, box body with a raised side hatch, the record player, the big valve transmitter,
//                    the monitor speaker, a tally board and an aerial mast. Nose along +x, wheels on y = 0.
//   turntable()      plinth, platter, record (SÄKKIJÄRVEN POLKKA label), tone arm. userData.set(t, armAngle, lift)
//   transmitter()    a cabinet of dials, meters and knobs with a cage of glowing valves. userData.set(t, level)
//   radioMine()      the steel receiver case, lid hinged open, with valves, coil, three tuned reeds, batteries, relay
//   accordion()      boxes, keys, buttons, bellows that open and close. userData.set(k 0..1)
//   ribbon()         a glowing wave strip rebuilt from a function each frame (the reveal's signals)
//   notes()          little glowing music notes floating up from a speaker
//   building(), facadeTex(), cobbleTex(), stoneTex(), castle(), archBridge(), water()
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, steel, iron, copper, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rivets, rivetLine, signTex, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

export const TAU = Math.PI * 2;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---- people ------------------------------------------------------------------------
const FIELD = { kind: 'uniform', cloth: '#6f7462', shirt: '#8f927f', tie: '#55594c', belt: '#3a3128', ribbons: false };
export const TROOP = { costume: FIELD, hat: 'helmet', hatOpt: { color: '#5e6454' } };
export const SAPPER = { costume: { ...FIELD, cloth: '#6a6f5c' }, hair: 'side', hairColor: '#6b4a2e' };
export const SAPPER2 = { costume: { ...FIELD, cloth: '#737865' }, hair: 'side', hairColor: '#c9a35a', moustache: true };
export const RADIOMAN = { costume: { ...FIELD, cloth: '#687060', shirt: '#b9b49a' }, hair: 'side', hairColor: '#c9a35a' };
export const OPERATOR = { costume: { ...FIELD, cloth: '#6c7262', shirt: '#c2bca2' }, hair: 'side', hairColor: '#4a3020', glasses: true };
export const OFFICER = { costume: { ...FIELD, cloth: '#757a67', shirt: '#a9a690', tie: '#4b4e40', belt: '#3a2a20' }, hat: 'peaked', hatOpt: { color: '#666b59', band: '#4a4d40' }, moustache: true };
export const LISTENER = { costume: { ...FIELD, cloth: '#71766a' }, hair: 'side', hairColor: '#8a5a32' };

// ---- textures ----------------------------------------------------------------------
export function cobbleTex(seed = 31, repeat = [40, 8]) {
  const r = rng(seed);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#5f5b5e'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) {
      const v = 112 + r() * 46, tint = r() < 0.2 ? 14 : 0;
      c.fillStyle = `rgb(${v + tint},${v - 4},${v - 2 - tint})`;
      c.beginPath(); c.roundRect(x * 30 + (y % 2) * 15 - 8 + r() * 2, y * 32 + 2, 26 + r() * 3, 28, 8); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.08)'; c.beginPath(); c.roundRect(x * 30 + (y % 2) * 15 - 4, y * 32 + 4, 14, 8, 4); c.fill();
    }
  }, { repeat });
}
export function stoneTex(base = '#9a948c', seed = 3, repeat = [4, 4]) {
  const r = rng(seed), col = new THREE.Color(base);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#5e5a58'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) {
      const k = 0.85 + r() * 0.3;
      c.fillStyle = `rgb(${Math.round(col.r * 255 * k)},${Math.round(col.g * 255 * k)},${Math.round(col.b * 255 * k)})`;
      c.fillRect(x * 52 + (y % 2) * 26 - 26 + 2, y * 32 + 2, 48, 28);
    }
  }, { repeat });
}
// a stucco facade with `floors` x `cols` windows, a cornice line per floor and an optional shop front on the ground
const _facades = new Map();
export function facadeTex(o = {}) {
  const k = JSON.stringify({ ...o, seed: (o.seed || 1) % 3, aspect: Math.round((o.aspect || 1.5) * 4) / 4 });
  if (!_facades.has(k)) _facades.set(k, facadeTex0({ ...o, seed: (o.seed || 1) % 3, aspect: Math.round((o.aspect || 1.5) * 4) / 4 }));
  return _facades.get(k);
}
function facadeTex0({ base = '#d9c08a', trim = '#f1e8d2', floors = 4, cols = 4, seed = 1, shop = null, door = true, aspect = 1.5 } = {}) {
  const r = rng(seed + 1);
  return canvasTex(512, Math.min(1024, Math.round(512 * aspect)), (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    // faint stucco blotches
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '60,40,30'},${0.02 + r() * 0.03})`; c.beginPath(); c.ellipse(r() * w, r() * h, 20 + r() * 60, 10 + r() * 30, r(), 0, TAU); c.fill(); }
    const fh = h / floors;
    for (let f = 0; f < floors; f++) {
      const y0 = f * fh;
      c.fillStyle = trim; c.fillRect(0, y0 + fh - 10, w, 10);
      const ground = f === floors - 1;
      for (let i = 0; i < cols; i++) {
        const cw = w / cols, x = i * cw + cw * 0.22, ww = cw * 0.56, wy = y0 + fh * 0.2, wh = fh * 0.6;
        if (ground && shop && i === Math.floor(cols / 2)) continue;
        if (ground && door && i === 0) { // a door
          c.fillStyle = trim; c.fillRect(x - 6, wy - 6, ww + 12, fh * 0.8 + 6);
          c.fillStyle = '#4a3324'; c.fillRect(x, wy, ww, fh * 0.8 - 4);
          c.fillStyle = '#2f2018'; c.fillRect(x + ww / 2 - 2, wy, 4, fh * 0.8 - 4);
          continue;
        }
        c.fillStyle = trim; c.fillRect(x - 7, wy - 7, ww + 14, wh + 14);
        const gr = c.createLinearGradient(x, wy, x + ww, wy + wh);
        gr.addColorStop(0, '#9fb6c8'); gr.addColorStop(0.45, '#3d4e66'); gr.addColorStop(1, '#2a3448');
        c.fillStyle = gr; c.fillRect(x, wy, ww, wh);
        c.fillStyle = trim; c.fillRect(x + ww / 2 - 3, wy, 6, wh); c.fillRect(x, wy + wh * 0.38, ww, 5);
        c.fillStyle = shadeCss(base, -0.25); c.fillRect(x - 10, wy + wh + 5, ww + 20, 8); // sill
        if (!ground && r() < 0.35) { c.fillStyle = trim; c.beginPath(); c.moveTo(x - 10, wy - 8); c.lineTo(x + ww / 2, wy - 26); c.lineTo(x + ww + 10, wy - 8); c.fill(); } // pediment
      }
      if (ground && shop) {
        const cw = w / cols, x = Math.floor(cols / 2) * cw + 8, ww = cw - 16, wy = y0 + fh * 0.16;
        c.fillStyle = shop.color || '#2f5a4a'; c.fillRect(x - 6, wy - 30, ww + 12, fh * 0.84 + 30);
        c.fillStyle = '#f2d89a'; c.font = '800 30px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.fillText(shop.text || '', x + ww / 2, wy - 6);
        const gr = c.createLinearGradient(x, wy, x + ww, wy + fh * 0.7);
        gr.addColorStop(0, '#a9bfcf'); gr.addColorStop(0.5, '#3d4e66'); gr.addColorStop(1, '#2a3448');
        c.fillStyle = gr; c.fillRect(x + 4, wy + 8, ww - 8, fh * 0.66);
      }
    }
  });
}
function shadeCss(hex, amt) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, amt);
  return '#' + c.getHexString();
}

// ---- city pieces ---------------------------------------------------------------------
// A block of a stucco house: the textured face is +z, the foot at y = 0, centred on x. Pitched tin roof, cornice,
// chimneys, a plinth course. o.face: the facade colour; o.roof: roof colour.
export function building({ w = 8, h = 12, d = 8, face = '#d9c08a', trim = '#f1e8d2', roof = '#5d6670', floors = 4, cols = 4, seed = 1, shop = null, door = true } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const plain = matte(face, 0.88);
  const tex = facadeTex({ base: face, trim, floors, cols, seed, shop, door, aspect: h / w });
  g.add(M(new THREE.BoxGeometry(w, h, d), [plain, plain, plain, plain, mapped(tex, 0.82), plain], { at: [0, h / 2, -d / 2] }));
  g.add(M(new THREE.BoxGeometry(w + 0.3, 0.45, 0.4), matte(trim, 0.7), { at: [0, h - 0.1, 0.1] }));
  g.add(M(new THREE.BoxGeometry(w + 0.1, 0.7, 0.12), matte(shadeCss(face, -0.18), 0.85), { at: [0, 0.35, 0.05] }));
  for (let f = 1; f < floors; f++) g.add(M(new THREE.BoxGeometry(w + 0.1, 0.14, 0.12), matte(trim, 0.7), { at: [0, (h * f) / floors, 0.05] }));
  // sills on the face (a little relief)
  const sillMat = matte(trim, 0.7);
  for (let f = 0; f < floors - 1; f++) for (let i = 0; i < cols; i++) g.add(M(new THREE.BoxGeometry((w / cols) * 0.66, 0.08, 0.16), sillMat, { at: [-w / 2 + (i + 0.5) * (w / cols), h - (f + 1) * (h / floors) + (h / floors) * 0.17, 0.07], cast: false }));
  const rs = new THREE.Shape();
  rs.moveTo(-d / 2 - 0.3, 0); rs.lineTo(d / 2 + 0.3, 0); rs.lineTo(0, d * 0.42); rs.closePath();
  const rg = new THREE.ExtrudeGeometry(rs, { depth: w + 0.2, bevelEnabled: false });
  rg.translate(0, 0, -(w + 0.2) / 2);
  rg.rotateY(Math.PI / 2);
  g.add(M(rg, paint(roof, { roughness: 0.5, clearcoat: 0.3 }), { at: [0, h + 0.1, -d / 2] }));
  for (let i = 0; i < 2; i++) g.add(M(rbox(0.7, 1.6, 0.7, 0.04), matte(shadeCss(face, -0.12), 0.85), { at: [-w / 2 + 1.2 + r() * (w - 2.4), h + d * 0.3, -d / 2 + (r() - 0.5) * d * 0.4] }));
  return g;
}

// Water: a glossy grey-blue sheet with a slow ripple texture.
export function water(w, d, { color = '#5e7d8e', seed = 5 } = {}) {
  const r = rng(seed);
  const tex = canvasTex(256, 256, (c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 140; i++) { c.strokeStyle = `rgba(230,240,250,${0.05 + r() * 0.12})`; c.lineWidth = 2 + r() * 3; const x = r() * W, y = r() * H; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 4, x + 26 + r() * 20, y); c.stroke(); }
  }, { repeat: [w / 8, d / 8] });
  return M(new THREE.PlaneGeometry(w, d), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.4 }), { rot: [-Math.PI / 2, 0, 0], cast: false });
}

// A stone arch bridge: the deck runs along x from x0 to x1 at y = 0 (the street), width wd across z, arches below down
// to the water at y = wy. Railings, lamp posts and kerbs. Returns the group.
export function archBridge({ x0 = 0, x1 = 26, wd = 7, wy = -2.4, arches = 3, seed = 7, lamps = true } = {}) {
  const g = new THREE.Group(), L = x1 - x0, depth = -wy + 0.6;
  const s = new THREE.Shape(), span = L / arches, ys = wy + 0.3, rise = -0.25 - ys;
  s.moveTo(0, -depth);
  for (let i = 0; i < arches; i++) {
    const cx = span * (i + 0.5), half = span * 0.36;
    s.lineTo(cx - half, -depth); s.lineTo(cx - half, ys);
    s.absellipse(cx, ys, half, rise, Math.PI, 0, true);
    s.lineTo(cx + half, -depth);
  }
  s.lineTo(L, -depth); s.lineTo(L, 0.35); s.lineTo(0, 0.35); s.closePath();
  const sg = new THREE.ExtrudeGeometry(s, { depth: wd, bevelEnabled: false, curveSegments: 18 });
  sg.translate(x0, 0, -wd / 2);
  const st = stoneTex('#a39b90', seed, [L / 4, depth / 3]);
  g.add(M(sg, mapped(st, 0.85)));
  // the road on top, kerbs, railings
  g.add(M(new THREE.PlaneGeometry(L, wd - 1.2), mapped(cobbleTex(seed + 4, [L / 3, 2]), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [x0 + L / 2, 0.36, 0], cast: false }));
  const kerb = matte('#b8b1a6', 0.8);
  for (const z of [-1, 1]) {
    g.add(M(new THREE.BoxGeometry(L, 0.16, 0.6), kerb, { at: [x0 + L / 2, 0.43, z * (wd / 2 - 0.3)] }));
    g.add(M(new THREE.BoxGeometry(L, 0.12, 0.12), iron(0.4), { at: [x0 + L / 2, 1.42, z * (wd / 2 - 0.12)] }));
    const n = Math.round(L / 0.5);
    for (let i = 0; i <= n; i++) g.add(M(cyl(0.025, 0.95, 6), iron(0.4), { at: [x0 + (i * L) / n, 0.95, z * (wd / 2 - 0.12)] }));
    for (let i = 0; i <= arches; i++) g.add(M(rbox(0.5, 1.2, 0.5, 0.04), mapped(stoneTex('#b3ab9f', seed + i, [1, 1]), 0.8), { at: [x0 + i * span, 0.95, z * (wd / 2 - 0.12)] }));
    if (lamps) for (let i = 0; i < arches; i++) {
      const lp = new THREE.Group();
      lp.add(M(cyl(0.06, 3.6, 10, 0.045), iron(0.35), { at: [0, 1.8, 0] }), M(lathe([[0.001, 0], [0.16, 0.02], [0.2, 0.3], [0.12, 0.42], [0.001, 0.44]], 12), glass('#fff2c8', 0.7), { at: [0, 3.6, 0] }), M(lathe([[0.22, 0], [0.12, 0.12], [0.001, 0.16]], 12), iron(0.35), { at: [0, 4.02, 0] }));
      at(lp, x0 + span * (i + 0.5), 0.5, z * (wd / 2 - 0.12));
      g.add(lp);
    }
  }
  // pier footings at the water line
  for (let i = 1; i < arches; i++) g.add(M(rbox(span * 0.32, 0.5, wd + 0.8, 0.06), mapped(stoneTex('#958d82', seed + 9, [2, 1]), 0.85), { at: [x0 + i * span, wy + 0.15, 0] }));
  return g;
}

// The castle on its islet: curtain walls with crenels, a tall round tower with a parapet and a conical roof.
export function castle({ seed = 11 } = {}) {
  const g = new THREE.Group(), stone = mapped(stoneTex('#a89f92', seed, [6, 6]), 0.85), stone2 = mapped(stoneTex('#b7ae9f', seed + 1, [3, 8]), 0.85);
  // islet rock
  g.add(M(new THREE.CylinderGeometry(22, 25, 3, 28), matte('#6d675f', 0.95), { at: [0, -1.4, 0], scale: [1, 1, 0.75] }));
  // curtain wall ring
  const ring = 14, n = 20;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, a2 = ((i + 1) / n) * TAU;
    const p = [Math.cos(a) * ring, Math.sin(a) * ring * 0.75], q = [Math.cos(a2) * ring, Math.sin(a2) * ring * 0.75];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const wall = M(new THREE.BoxGeometry(len + 0.2, 6, 1.6), stone, { at: [(p[0] + q[0]) / 2, 3, (p[1] + q[1]) / 2] });
    wall.rotation.y = -Math.atan2(q[1] - p[1], q[0] - p[0]);
    g.add(wall);
    for (let k = 0; k < 3; k++) {
      const u = (k + 0.5) / 3, cr = M(new THREE.BoxGeometry(0.9, 0.8, 1.7), stone, { at: [p[0] + (q[0] - p[0]) * u, 6.4, p[1] + (q[1] - p[1]) * u] });
      cr.rotation.y = wall.rotation.y;
      g.add(cr);
    }
  }
  // a hall inside with a red roof
  g.add(M(new THREE.BoxGeometry(14, 8, 7), matte('#cfc3ad', 0.85), { at: [-2, 4, -2] }));
  const rs = new THREE.Shape(); rs.moveTo(-3.8, 0); rs.lineTo(3.8, 0); rs.lineTo(0, 3.4); rs.closePath();
  const rg = new THREE.ExtrudeGeometry(rs, { depth: 14.4, bevelEnabled: false }); rg.translate(0, 0, -7.2); rg.rotateY(Math.PI / 2);
  g.add(M(rg, paint('#9c4a36', { roughness: 0.45 }), { at: [-2, 8, -2] }));
  // the round tower
  const T = new THREE.Group();
  T.add(M(cyl(4.2, 30, 40, 4.6), stone2, { at: [0, 15, 0] }));
  T.add(M(cyl(4.8, 1.4, 40), matte('#b9b0a2', 0.8), { at: [0, 30.4, 0] }));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; T.add(M(new THREE.BoxGeometry(1.1, 1.0, 0.7), stone2, { at: [Math.cos(a) * 4.6, 31.5, Math.sin(a) * 4.6], rot: [0, -a, 0] })); }
  T.add(M(cyl(3.0, 4.5, 8), matte('#d8cfbf', 0.8), { at: [0, 33.5, 0] }));
  T.add(M(new THREE.ConeGeometry(3.6, 5.5, 8), paint('#4f7d6c', { roughness: 0.4 }), { at: [0, 38.5, 0] }));
  T.add(M(cyl(0.12, 2.6, 8), brass(0.3), { at: [0, 42.3, 0] }));
  for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3; T.add(M(new THREE.PlaneGeometry(0.7, 1.4), matte('#2a2c36', 0.6), { at: [Math.cos(a) * 4.32, 8 + k * 3.6, Math.sin(a) * 4.32], rot: [0, Math.PI / 2 - a, 0], cast: false })); }
  at(T, 6, 0, 1);
  g.add(T);
  g.userData.tower = T;
  return g;
}

// ---- the record player ---------------------------------------------------------------
let _recTex = null;
function recordTex() {
  if (_recTex) return _recTex;
  _recTex = canvasTex(1024, 1024, (c, w) => {
    const cx = w / 2;
    c.fillStyle = '#141216'; c.beginPath(); c.arc(cx, cx, cx, 0, TAU); c.fill();
    for (let rr = 175; rr < 505; rr += 3) { c.strokeStyle = `rgba(${rr % 9 < 3 ? '90,86,96' : '40,38,44'},0.9)`; c.lineWidth = 1; c.beginPath(); c.arc(cx, cx, rr, 0, TAU); c.stroke(); }
    for (const rr of [262, 380]) { c.strokeStyle = '#08070a'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cx, rr, 0, TAU); c.stroke(); }
    // the label: burgundy, gold rim and lettering
    c.fillStyle = '#7a1f2e'; c.beginPath(); c.arc(cx, cx, 170, 0, TAU); c.fill();
    c.strokeStyle = '#e8c36a'; c.lineWidth = 8; c.beginPath(); c.arc(cx, cx, 160, 0, TAU); c.stroke();
    c.fillStyle = '#f2d89a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 34px Poppins, "Arial Black", sans-serif'; c.fillText('SÄKKIJÄRVEN', cx, cx - 72);
    c.font = '800 44px Poppins, "Arial Black", sans-serif'; c.fillText('POLKKA', cx, cx - 28);
    c.font = '700 24px Poppins, "Arial Black", sans-serif'; c.fillText('HARMONIKKA', cx, cx + 56);
    c.fillStyle = '#e8c36a'; c.fillRect(cx - 110, cx + 20, 220, 6);
    // a little accordion on the label
    c.fillStyle = '#f2d89a';
    for (let i = 0; i < 7; i++) c.fillRect(cx - 52 + i * 15, cx + 82, 9, 40);
    c.fillRect(cx - 74, cx + 78, 18, 48); c.fillRect(cx + 56, cx + 78, 18, 48);
    c.fillStyle = '#d9d4c6'; c.beginPath(); c.arc(cx, cx, 12, 0, TAU); c.fill();
  });
  return _recTex;
}
// userData.set(t, a, lift): the platter turns at 78 rpm; a = arm angle (0 = outer groove, 0.33 = inner, -0.3 = on its rest)
export function turntable({ spinning = (t) => t * 1.3 * TAU } = {}) {
  const g = new THREE.Group(), wd = F.wood(F.WALNUT, 41, 0.3, 0.9);
  g.add(M(rbox(0.62, 0.12, 0.5, 0.02), wd, { at: [0, 0.06, 0] }));
  g.add(M(rbox(0.6, 0.012, 0.48, 0.004), metal('#cfc7b2', 0.35), { at: [0, 0.125, 0] }));
  for (const [x, z] of [[-0.27, -0.21], [0.27, -0.21], [-0.27, 0.21], [0.27, 0.21]]) g.add(M(cyl(0.025, 0.03, 10), matte('#1d1c22', 0.7), { at: [x, -0.012, z] }));
  const spin = new THREE.Group();
  spin.position.set(-0.07, 0.132, 0);
  g.add(spin);
  spin.add(M(cyl(0.2, 0.024, 48), metal('#d9d4c6', 0.25), { at: [0, 0.012, 0] }));
  spin.add(M(new THREE.TorusGeometry(0.2, 0.006, 6, 48), brass(0.2), { at: [0, 0.018, 0], rot: [Math.PI / 2, 0, 0] }));
  spin.add(M(cyl(0.18, 0.004, 64), new THREE.MeshPhysicalMaterial({ map: recordTex(), roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08, metalness: 0 }), { at: [0, 0.027, 0], cast: false }));
  spin.add(M(cyl(0.006, 0.03, 8), steel(0.2), { at: [0, 0.04, 0] }));
  // strobe dots on the platter rim (they read the turn even when the label smears)
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; spin.add(M(new THREE.BoxGeometry(0.012, 0.016, 0.004), matte(i % 2 ? '#2a2830' : '#e9e2cf', 0.5), { at: [Math.cos(a) * 0.201, 0.012, Math.sin(a) * 0.201], rot: [0, -a, 0], cast: false })); }
  // tone arm
  const piv = new THREE.Group();
  piv.position.set(0.2, 0.135, -0.17);
  g.add(piv);
  piv.add(M(cyl(0.035, 0.03, 18), brass(0.2), { at: [0, 0.015, 0] }));
  const arm = new THREE.Group();
  arm.position.y = 0.05;
  piv.add(arm);
  arm.add(M(cyl(0.018, 0.04, 12), steel(0.2), { at: [0, -0.01, 0] }));
  arm.add(M(pipe([[0.04, 0, 0], [0, 0, 0], [-0.22, 0, 0.01], [-0.29, -0.005, 0.03]], 0.007, 8, 30), steel(0.18)));
  arm.add(M(cyl(0.022, 0.04, 14), iron(0.35), { at: [0.06, 0, 0], rot: [0, 0, Math.PI / 2] }));
  arm.add(M(rbox(0.05, 0.012, 0.03, 0.004), matte('#1d1c22', 0.5), { at: [-0.3, -0.012, 0.03] }));
  arm.add(M(cyl(0.002, 0.02, 4), brass(0.2), { at: [-0.31, -0.026, 0.03] }));
  const rest = G(M(cyl(0.006, 0.06, 6), steel(0.2), { at: [0, 0.03, 0] }), M(rbox(0.03, 0.008, 0.02, 0.003), matte('#1d1c22', 0.6), { at: [0, 0.062, 0] }));
  at(rest, -0.087, 0.13, -0.24);
  g.add(rest);
  // a speed knob and a start lever
  g.add(M(cyl(0.022, 0.02, 14), matte('#1d1c22', 0.4), { at: [0.24, 0.135, 0.18] }), M(rbox(0.012, 0.04, 0.012, 0.004), steel(0.2), { at: [0.17, 0.15, 0.2] }));
  g.userData.set = (t, a = 0, lift = 0) => {
    spin.rotation.y = -spinning(t);
    arm.rotation.y = a;
    arm.rotation.z = -0.12 * lift; // the stylus end rises
  };
  g.userData.stylus = (a) => [0.2 - 0.3 * Math.cos(a), 0.17, -0.17 + 0.3 * Math.sin(a)];
  g.userData.armTip = [0.2 - 0.3, 0.19, -0.17];
  g.userData.recordCentre = [-0.07, 0.16, 0];
  return g;
}

// ---- the valve transmitter -------------------------------------------------------------
function dialTex(seed = 1, label = 'MHZ') {
  return canvasTex(256, 256, (c, w) => {
    const cx = w / 2;
    c.fillStyle = '#f2ead2'; c.beginPath(); c.arc(cx, cx, cx - 2, 0, TAU); c.fill();
    c.strokeStyle = '#2a2430'; c.lineWidth = 3;
    for (let i = 0; i <= 30; i++) { const a = Math.PI * (0.75 + (1.5 * i) / 30), r0 = i % 5 ? 92 : 80; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cx + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * 108, cx + Math.sin(a) * 108); c.stroke(); }
    c.fillStyle = '#2a2430'; c.font = '700 22px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center';
    for (let i = 0; i <= 6; i++) { const a = Math.PI * (0.75 + (1.5 * i) / 6); c.fillText(String(i * (seed + 1)), cx + Math.cos(a) * 62, cx + Math.sin(a) * 62 + 8); }
    c.fillStyle = '#b3262a'; c.font = '800 20px Poppins, "Arial Black", sans-serif'; c.fillText(label, cx, cx + 70);
  });
}
function meterTex() {
  return canvasTex(256, 160, (c, w, h) => {
    c.fillStyle = '#f4efe0'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2a2430'; c.lineWidth = 3;
    c.beginPath(); c.arc(w / 2, h + 20, 150, Math.PI * 1.22, Math.PI * 1.78); c.stroke();
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.22 + (0.56 * i) / 10); c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 150, h + 20 + Math.sin(a) * 150); c.lineTo(w / 2 + Math.cos(a) * 132, h + 20 + Math.sin(a) * 132); c.stroke(); }
    c.strokeStyle = '#c4382c'; c.lineWidth = 8; c.beginPath(); c.arc(w / 2, h + 20, 141, Math.PI * 1.64, Math.PI * 1.78); c.stroke();
    c.fillStyle = '#2a2430'; c.font = '800 22px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.fillText('ANT', w / 2, h - 34);
  });
}
// The transmitter: a cabinet 1.0 wide, 1.75 tall, 0.5 deep, front face at +z, foot at y = 0.
// userData.set(t, level 0..1): meter needles bounce with the music, the valves glow, the pilot lamps shine
export function transmitter({ color = '#5d6b62' } = {}) {
  const g = new THREE.Group(), body = paint(color, { roughness: 0.5, clearcoat: 0.4 }), dark = matte('#1d1c22', 0.5), W = 1.0, H = 1.75, D = 0.5;
  g.add(M(rbox(W, H, D, 0.03), body, { at: [0, H / 2, 0] }));
  g.add(M(rbox(W - 0.06, 0.04, D + 0.02, 0.01), metal('#8d968e', 0.3), { at: [0, 0.02, 0] }));
  // panel seams and screws
  const spots = [];
  for (const y of [0.55, 1.15]) { g.add(M(new THREE.BoxGeometry(W - 0.02, 0.012, 0.005), dark, { at: [0, y, D / 2 + 0.002], cast: false })); for (const x of [-0.45, 0.45]) spots.push({ p: new THREE.Vector3(x, y + 0.04, D / 2), n: new THREE.Vector3(0, 0, 1) }, { p: new THREE.Vector3(x, y - 0.04, D / 2), n: new THREE.Vector3(0, 0, 1) }); }
  rivetLine(new THREE.Vector3(-0.47, 0.08, D / 2), new THREE.Vector3(-0.47, 1.68, D / 2), 9, new THREE.Vector3(0, 0, 1), spots);
  rivetLine(new THREE.Vector3(0.47, 0.08, D / 2), new THREE.Vector3(0.47, 1.68, D / 2), 9, new THREE.Vector3(0, 0, 1), spots);
  g.add(rivets(spots, 0.011, steel(0.25)));
  // two big tuning dials with brass bezels and knobs
  for (const [x, s] of [[-0.24, 1], [0.24, 3]]) {
    g.add(M(new THREE.CircleGeometry(0.16, 40), mapped(dialTex(s, s === 1 ? 'OSC' : 'PA'), 0.5), { at: [x, 1.4, D / 2 + 0.006], cast: false }));
    g.add(M(new THREE.TorusGeometry(0.165, 0.016, 8, 40), brass(0.2), { at: [x, 1.4, D / 2 + 0.01] }));
    g.add(M(cyl(0.05, 0.05, 18), dark, { at: [x, 1.4, D / 2 + 0.03], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(cyl(0.06, 0.012, 18), brass(0.25), { at: [x, 1.4, D / 2 + 0.012], rot: [Math.PI / 2, 0, 0] }));
  }
  // three meters with needles
  const needles = [];
  for (const x of [-0.3, 0, 0.3]) {
    g.add(M(rbox(0.24, 0.16, 0.03, 0.01), metal('#2a2a30', 0.35), { at: [x, 0.95, D / 2 + 0.01] }));
    g.add(M(new THREE.PlaneGeometry(0.2, 0.125), mapped(meterTex(), 0.5), { at: [x, 0.95, D / 2 + 0.027], cast: false }));
    const nd = new THREE.Group();
    nd.position.set(x, 0.885, D / 2 + 0.032);
    nd.add(M(new THREE.BoxGeometry(0.004, 0.115, 0.002), matte('#1d1c22', 0.5), { at: [0, 0.058, 0], cast: false }));
    g.add(nd);
    g.add(M(new THREE.PlaneGeometry(0.2, 0.125), glass('#dfeaf0', 0.22), { at: [x, 0.95, D / 2 + 0.036], cast: false }));
    needles.push(nd);
  }
  // a row of knobs, toggles and pilot lamps
  const pilots = [];
  for (let i = 0; i < 5; i++) {
    const x = -0.36 + i * 0.18;
    g.add(M(lathe([[0.001, 0], [0.035, 0], [0.035, 0.01], [0.026, 0.045], [0.001, 0.05]], 16), dark, { at: [x, 0.7, D / 2 + 0.001], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(cyl(0.045, 0.006, 18), brass(0.25), { at: [x, 0.7, D / 2 + 0.004], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(cyl(0.008, 0.05, 8), steel(0.2), { at: [x, 0.42, D / 2 + 0.025], rot: [Math.PI / 2 - 0.4, 0, 0] }));
    g.add(M(cyl(0.02, 0.01, 12), steel(0.3), { at: [x, 0.42, D / 2 + 0.004], rot: [Math.PI / 2, 0, 0] }));
    if (i % 2 === 0) { const m = M(new THREE.SphereGeometry(0.022, 12, 8), glow(i === 2 ? '#ff5a3a' : '#7dff8a', 2.4), { at: [x, 0.3, D / 2 + 0.01], cast: false }); g.add(m); pilots.push(m); }
  }
  // a nameplate
  g.add(M(new THREE.PlaneGeometry(0.4, 0.07), mapped(signTex(['LÄHETIN'], { w: 384, h: 64, bg: '#2a2a30', fg: '#e8c36a', border: '#e8c36a' }), 0.4), { at: [0, 1.66, D / 2 + 0.003], cast: false }));
  // louvres low on the face
  for (let i = 0; i < 6; i++) g.add(M(rbox(0.6, 0.016, 0.02, 0.006, 1), dark, { at: [0, 0.1 + i * 0.03, D / 2 + 0.005], cast: false }));
  // side handles
  for (const s of [-1, 1]) g.add(M(pipe([[s * W / 2, 1.0, 0.15], [s * (W / 2 + 0.06), 1.0, 0.15], [s * (W / 2 + 0.06), 1.0, -0.15], [s * W / 2, 1.0, -0.15]], 0.012, 8, 20), steel(0.2)));
  // the valve cage on top: a glass-fronted box with five big valves, glowing filaments
  const cage = new THREE.Group();
  cage.position.y = H;
  g.add(cage);
  cage.add(M(rbox(W, 0.05, D, 0.02), body, { at: [0, 0.025, 0] }), M(rbox(W, 0.05, D, 0.02), body, { at: [0, 0.6, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) cage.add(M(cyl(0.015, 0.56, 8), steel(0.25), { at: [x * (W / 2 - 0.03), 0.31, z * (D / 2 - 0.03)] }));
  cage.add(M(new THREE.PlaneGeometry(W - 0.06, 0.52), glass('#dfeaf0', 0.16), { at: [0, 0.31, D / 2 - 0.02], cast: false }));
  const glowMats = [];
  for (let i = 0; i < 5; i++) {
    const x = -0.38 + i * 0.19, v = new THREE.Group();
    v.add(M(cyl(0.05, 0.05, 16), dark, { at: [0, 0.075, 0] }));
    v.add(M(lathe([[0.04, 0], [0.055, 0.04], [0.06, 0.25], [0.045, 0.34], [0.012, 0.37], [0.001, 0.39]], 20), glass('#e8f2f4', 0.35), { at: [0, 0.1, 0], cast: false }));
    v.add(M(rbox(0.06, 0.13, 0.03, 0.006, 1), metal('#7b7d84', 0.4), { at: [0, 0.26, 0] }));
    const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9a4a').multiplyScalar(3), fog: false });
    glowMats.push(fm);
    v.add(M(cyl(0.009, 0.1, 8), fm, { at: [0, 0.26, 0.018], cast: false }));
    v.add(M(new THREE.SphereGeometry(0.016, 10, 8), copper(0.3), { at: [0, 0.48, 0] }));
    at(v, x, 0.05, 0);
    cage.add(v);
  }
  // fat cables out of the back
  g.add(M(pipe([[0.3, 1.6, -D / 2], [0.32, 1.9, -D / 2 - 0.12], [0.6, 2.3, -D / 2 - 0.1]], 0.02, 8, 20), matte('#1d1c22', 0.6)));
  g.add(M(pipe([[-0.3, 0.3, -D / 2], [-0.4, 0.1, -D / 2 - 0.1], [-0.8, 0.02, -D / 2 - 0.2]], 0.02, 8, 20), matte('#8a2a22', 0.6)));
  const warm = new THREE.PointLight('#ffb070', 0.9, 2.2, 2);
  warm.position.set(0, H + 0.3, 0.3);
  g.add(warm);
  g.userData.set = (t, level = 1) => {
    needles.forEach((nd, i) => {
      const k = level * (0.55 + 0.25 * Math.sin(t * (7.3 + i * 2.1) + i) + 0.15 * Math.sin(t * 19.7 + i * 3));
      nd.rotation.z = 0.5 - k * 0.9;
    });
    const gl = 2.2 + 1.2 * level + 0.25 * Math.sin(t * 11.3);
    glowMats.forEach((m, i) => m.color.setRGB(1 * gl, 0.6 * gl * (0.95 + 0.05 * Math.sin(t * 7 + i)), 0.25 * gl));
    pilots.forEach((p, i) => { p.visible = level > 0.05 || i === 0; });
    warm.intensity = 0.6 + 0.6 * level;
  };
  g.userData.knob = (i) => [-0.36 + i * 0.18, 0.7, D / 2 + 0.05];
  return g;
}

// A loudspeaker in a wooden cabinet, face at +z. userData.set(t, level): the cone pumps.
export function speaker() {
  const g = new THREE.Group(), wd = F.wood(F.OAK, 51, 0.35, 0.8);
  g.add(M(rbox(0.42, 0.42, 0.24, 0.03), wd, { at: [0, 0.21, 0] }));
  g.add(M(new THREE.TorusGeometry(0.15, 0.016, 8, 32), brass(0.2), { at: [0, 0.22, 0.122] }));
  const cone = new THREE.Group();
  cone.position.set(0, 0.22, 0.1);
  cone.add(M(lathe([[0.145, 0.0], [0.11, -0.03], [0.05, -0.06], [0.03, -0.065]], 28), matte('#b59a6a', 0.9, { side: THREE.DoubleSide }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  cone.add(M(new THREE.SphereGeometry(0.035, 14, 8, 0, TAU, 0, Math.PI / 2), matte('#2a2026', 0.5), { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.055], cast: false }));
  g.add(cone);
  g.add(M(cyl(0.015, 0.03, 10), matte('#1d1c22', 0.5), { at: [0.16, 0.05, 0.12], rot: [Math.PI / 2, 0, 0] }));
  g.userData.set = (t, level = 1) => { cone.position.z = 0.1 + level * 0.008 * Math.sin(t * 52) * (0.6 + 0.4 * Math.sin(t * 9)); };
  return g;
}

// Headphones to wear: put them on an actor's head socket (head radius about 0.29).
export function headphones(R = 0.29) {
  const g = new THREE.Group(), bk = matte('#1d1c22', 0.5);
  g.add(ink(M(new THREE.TorusGeometry(R * 1.1, 0.018, 8, 32, Math.PI), steel(0.25), { rot: [0, 0, 0] }), 0.008));
  for (const s of [-1, 1]) g.add(ink(M(cyl(0.085, 0.06, 18), bk, { at: [s * R * 1.08, -0.02, 0], rot: [0, 0, Math.PI / 2] }), 0.01));
  return g;
}

// A record sleeve to hold up: a card square with an accordion on it.
export function recordSleeve() {
  const tex = canvasTex(256, 256, (c, w) => {
    c.fillStyle = '#e9dcc0'; c.fillRect(0, 0, w, w);
    c.fillStyle = '#7a1f2e'; c.beginPath(); c.arc(w / 2, w / 2, 70, 0, TAU); c.fill();
    c.fillStyle = '#2a2430'; c.font = '800 24px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.fillText('POLKKA', w / 2, 40);
    c.fillStyle = '#c4382c'; c.fillRect(70, 100, 26, 64); c.fillRect(160, 100, 26, 64);
    c.fillStyle = '#f4efe0'; for (let i = 0; i < 5; i++) c.fillRect(100 + i * 12, 104, 7, 56);
  });
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.3, 0.3, 0.008, 0.003), matte('#e9dcc0', 0.8)), 0.008));
  g.add(M(new THREE.PlaneGeometry(0.28, 0.28), mapped(tex, 0.7), { at: [0, 0, 0.005], cast: false }), M(new THREE.PlaneGeometry(0.28, 0.28), mapped(tex, 0.7), { at: [0, 0, -0.005], rot: [0, Math.PI, 0], cast: false }));
  return g;
}

// ---- the radio van -------------------------------------------------------------------
// Nose along +x, the body's side hatch open on +z. Box floor at FLOOR, inside x from -2.9 to 1.1, z from -1.05 to 1.05.
export const VAN = { FLOOR: 0.95, BX0: -3.0, BX1: 1.2, BZ: 1.15, ROOF: 3.15, COUNTER: 1.72, HATCH0: 1.7, HATCH1: 2.95 };
export function makeVan({ body = '#4f6a5e', trim = '#e9dcc0' } = {}) {
  const g = new THREE.Group(), V = VAN;
  const paintB = paint(body, { roughness: 0.32 }), cream = paint(trim, { roughness: 0.35 }), dark = matte('#17161c', 0.6), chrome = steel(0.18), tyre = matte('#1d1c22', 0.85);
  const L = V.BX1 - V.BX0, cx = (V.BX0 + V.BX1) / 2, wd = V.BZ * 2;
  // chassis rails and the floor
  g.add(M(new THREE.BoxGeometry(6.2, 0.18, 1.2), iron(0.5), { at: [-0.3, 0.62, 0] }));
  g.add(M(rbox(L, 0.14, wd, 0.03), paintB, { at: [cx, V.FLOOR - 0.07, 0] }));
  // box walls: back (-z), front wall (+x end), rear wall (-x end), roof, and the +z side with the hatch opening
  const wallT = 0.06;
  g.add(M(rbox(L, V.ROOF - V.FLOOR, wallT, 0.02), paintB, { at: [cx, (V.ROOF + V.FLOOR) / 2, -V.BZ + wallT / 2] }));
  for (const x of [V.BX0 + wallT / 2, V.BX1 - wallT / 2]) g.add(M(rbox(wallT, V.ROOF - V.FLOOR, wd, 0.02), paintB, { at: [x, (V.ROOF + V.FLOOR) / 2, 0] }));
  g.add(M(rbox(L + 0.12, 0.12, wd + 0.12, 0.05), paintB, { at: [cx, V.ROOF, 0] }));
  // the +z side: below the hatch and above it, plus posts at each end
  const hx0 = V.BX0 + 0.25, hx1 = V.BX1 - 0.25;
  g.add(M(rbox(L, V.HATCH0 - V.FLOOR + 0.02, wallT, 0.02), paintB, { at: [cx, (V.HATCH0 + V.FLOOR) / 2, V.BZ - wallT / 2] }));
  g.add(M(rbox(L, V.ROOF - V.HATCH1, wallT, 0.02), paintB, { at: [cx, (V.ROOF + V.HATCH1) / 2, V.BZ - wallT / 2] }));
  for (const x of [(V.BX0 + hx0) / 2, (V.BX1 + hx1) / 2]) g.add(M(rbox(0.25, V.HATCH1 - V.HATCH0, wallT, 0.02), paintB, { at: [x, (V.HATCH0 + V.HATCH1) / 2, V.BZ - wallT / 2] }));
  // a cream stripe round the box and a painted sign on the back wall's outside (no insignia, just "RADIO")
  g.add(M(new THREE.BoxGeometry(L + 0.02, 0.14, wd + 0.02), cream, { at: [cx, V.FLOOR + 0.12, 0] }));
  g.add(M(new THREE.PlaneGeometry(1.4, 0.4), mapped(signTex(['RADIO'], { w: 512, h: 150, bg: trim, fg: '#2a3a32', border: '#2a3a32' }), 0.5), { at: [V.BX0 - 0.005, 2.2, 0], rot: [0, -Math.PI / 2, 0], cast: false }));
  // the hatch flap raised as an awning on two struts
  const flap = new THREE.Group();
  flap.position.set(cx, V.HATCH1, V.BZ);
  flap.rotation.x = -1.85;
  flap.add(M(rbox(hx1 - hx0 + 0.1, V.HATCH1 - V.HATCH0 + 0.05, 0.05, 0.02), paintB, { at: [0, -(V.HATCH1 - V.HATCH0) / 2, 0.03] }));
  flap.add(M(new THREE.BoxGeometry(hx1 - hx0 + 0.12, 0.1, 0.06), cream, { at: [0, -(V.HATCH1 - V.HATCH0) + 0.06, 0.04] }));
  g.add(flap);
  for (const x of [hx0 + 0.1, hx1 - 0.1]) g.add(M(pipe([[x, V.HATCH0 + 0.05, V.BZ + 0.02], [x, V.HATCH1 + 0.27, V.BZ + 0.86]], 0.018, 6, 8), chrome));
  for (const x of [hx0 + 0.4, hx1 - 0.4, cx]) g.add(M(cyl(0.025, 0.12, 8), brass(0.25), { at: [x, V.HATCH1 + 0.02, V.BZ + 0.03], rot: [0, 0, Math.PI / 2] })); // hinges
  // the counter along the hatch, inside
  g.add(M(rbox(hx1 - hx0, 0.05, 0.62, 0.012), F.wood(F.OAK, 61, 0.4, 0.6), { at: [cx, V.COUNTER, V.BZ - 0.36] }));
  g.add(M(rbox(hx1 - hx0, V.COUNTER - V.FLOOR - 0.05, 0.04, 0.01), F.wood(F.WALNUT, 62, 0.5, 0.4), { at: [cx, (V.COUNTER + V.FLOOR) / 2, V.BZ - 0.66] }));
  // rivets along the box edges
  const spots = [];
  rivetLine(new THREE.Vector3(V.BX0 + 0.05, V.FLOOR + 0.04, V.BZ + 0.005), new THREE.Vector3(V.BX1 - 0.05, V.FLOOR + 0.04, V.BZ + 0.005), 22, new THREE.Vector3(0, 0, 1), spots);
  rivetLine(new THREE.Vector3(V.BX0 + 0.05, V.ROOF - 0.1, V.BZ + 0.005), new THREE.Vector3(V.BX1 - 0.05, V.ROOF - 0.1, V.BZ + 0.005), 22, new THREE.Vector3(0, 0, 1), spots);
  rivetLine(new THREE.Vector3(V.BX0 - 0.005, V.FLOOR + 0.05, -V.BZ + 0.05), new THREE.Vector3(V.BX0 - 0.005, V.FLOOR + 0.05, V.BZ - 0.05), 10, new THREE.Vector3(-1, 0, 0), spots);
  g.add(rivets(spots, 0.016, steel(0.3)));
  // rear doors (shut), with handle and hinges; a step below
  for (const z of [-0.55, 0.55]) {
    g.add(M(new THREE.BoxGeometry(0.01, 1.9, 0.02), dark, { at: [V.BX0 - 0.01, 2.0, z * 0.02], cast: false }));
    g.add(M(cyl(0.02, 0.18, 8), chrome, { at: [V.BX0 - 0.03, 1.9, z * 0.25] }));
  }
  g.add(M(rbox(0.3, 0.05, 1.0, 0.01), iron(0.4), { at: [V.BX0 - 0.15, 0.55, 0] }));
  // the cab: bonnet, wings, radiator grille, headlamps, windscreen, roof, doors, bumper
  const cab = new THREE.Group();
  g.add(cab);
  cab.add(M(rbox(1.5, 1.35, 2.0, 0.1), paintB, { at: [1.95, 1.48, 0] }));
  cab.add(M(rbox(1.25, 0.12, 2.06, 0.05), paintB, { at: [1.85, 2.2, 0] }));
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#3b4c62', roughness: 0.05, clearcoat: 1, envMapIntensity: 1.8 });
  cab.add(M(new THREE.PlaneGeometry(0.85, 0.55), glassM, { at: [1.95, 1.82, 1.005], cast: false }), M(new THREE.PlaneGeometry(0.85, 0.55), glassM, { at: [1.95, 1.82, -1.005], rot: [0, Math.PI, 0], cast: false }));
  const ws = M(new THREE.PlaneGeometry(1.8, 0.55), glassM, { at: [2.71, 1.82, 0], rot: [0, Math.PI / 2, 0], cast: false });
  ws.rotation.x = 0; cab.add(ws);
  cab.add(M(new THREE.BoxGeometry(0.04, 0.6, 0.04), paintB, { at: [2.72, 1.82, 0] }));
  cab.add(M(rbox(1.2, 0.75, 1.5, 0.18), paintB, { at: [3.25, 1.12, 0] })); // bonnet
  for (let i = 0; i < 6; i++) cab.add(M(rbox(0.5, 0.02, 0.02, 0.006, 1), dark, { at: [3.2, 1.2 + i * 0.07, 0.755], cast: false }));
  cab.add(M(rbox(0.08, 0.75, 1.1, 0.03), chrome, { at: [3.88, 1.1, 0] }));
  for (let i = 0; i < 9; i++) cab.add(M(new THREE.BoxGeometry(0.02, 0.62, 0.025), dark, { at: [3.925, 1.1, -0.44 + i * 0.11], cast: false }));
  for (const z of [-0.85, 0.85]) {
    cab.add(M(lathe([[0.001, 0], [0.13, 0.02], [0.14, 0.12], [0.001, 0.14]], 18), chrome, { at: [3.75, 1.55, z], rot: [0, 0, -Math.PI / 2] }));
    cab.add(M(new THREE.CircleGeometry(0.11, 18), new THREE.MeshPhysicalMaterial({ color: '#fff6dc', emissive: '#ffe8b0', emissiveIntensity: 0.3, roughness: 0.1 }), { at: [3.895, 1.55, z], rot: [0, Math.PI / 2, 0], cast: false }));
    // front wings over the wheels
    cab.add(M(new THREE.TorusGeometry(0.5, 0.12, 8, 18, Math.PI), paintB, { at: [3.2, 0.5, z * 1.02], scale: [1, 1, 1.6] }));
    cab.add(M(rbox(0.9, 0.06, 0.32, 0.02), dark, { at: [2.4, 0.65, z * 1.06] })); // running board
  }
  cab.add(M(rbox(0.16, 0.14, 2.1, 0.04), chrome, { at: [4.0, 0.62, 0] }));
  for (const s of [-1, 1]) cab.add(M(cyl(0.008, 0.25, 6), chrome, { at: [2.75, 2.2, s * 1.0], rot: [0, 0, 0.3] }), M(rbox(0.04, 0.12, 0.09, 0.02), chrome, { at: [2.8, 2.35, s * 1.05] })); // mirrors
  cab.add(M(cyl(0.02, 0.16, 8), chrome, { at: [1.6, 1.45, 1.01], rot: [0, 0, Math.PI / 2] }));
  // wheels: tyre, painted rim, chrome hub; front pair under the bonnet, a twin pair under the box
  const wheel = () => G(M(new THREE.TorusGeometry(0.38, 0.13, 10, 24), tyre), M(cyl(0.3, 0.16, 20), paintB, { rot: [Math.PI / 2, 0, 0] }), M(cyl(0.12, 0.2, 16), chrome, { rot: [Math.PI / 2, 0, 0] }), M(cyl(0.05, 0.24, 10), brass(0.25), { rot: [Math.PI / 2, 0, 0] }));
  for (const [x, z] of [[3.2, 1.0], [3.2, -1.0], [-1.6, 1.0], [-1.6, -1.0]]) g.add(at(wheel(), x, 0.5, z));
  for (const z of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.52, 0.1, 8, 18, Math.PI), paintB, { at: [-1.6, 0.52, z * 1.17], scale: [1, 1, 1.4] }));
  // roof: a whip aerial, a wire aerial on two little masts, a ladder at the back
  g.add(M(cyl(0.05, 0.15, 10), dark, { at: [0.8, V.ROOF + 0.1, 0.6] }), M(cyl(0.012, 2.6, 6), chrome, { at: [0.8, V.ROOF + 1.45, 0.6], rot: [0, 0, -0.1] }));
  for (const x of [V.BX0 + 0.3, V.BX1 - 0.3]) g.add(M(cyl(0.025, 0.9, 8), steel(0.3), { at: [x, V.ROOF + 0.5, -0.6] }), M(new THREE.SphereGeometry(0.04, 8, 6), matte('#e9dcc0', 0.5), { at: [x, V.ROOF + 0.95, -0.6] }));
  g.add(M(pipe([[V.BX0 + 0.3, V.ROOF + 0.93, -0.6], [cx, V.ROOF + 0.82, -0.6], [V.BX1 - 0.3, V.ROOF + 0.93, -0.6]], 0.006, 4, 20), matte('#1d1c22', 0.6), { cast: false }));
  const lad = new THREE.Group();
  for (const z of [-0.2, 0.2]) lad.add(M(cyl(0.015, 2.5, 6), steel(0.3), { at: [0, 1.4, z] }));
  for (let i = 0; i < 8; i++) lad.add(M(cyl(0.012, 0.4, 6), steel(0.3), { at: [0, 0.4 + i * 0.32, 0], rot: [Math.PI / 2, 0, 0] }));
  at(lad, V.BX0 - 0.06, 0, -0.7);
  g.add(lad);

  // ---- inside ----
  const inside = new THREE.Group();
  g.add(inside);
  // floor boards and the inner walls (lighter, so the room reads)
  inside.add(M(new THREE.PlaneGeometry(L - 0.12, wd - 0.12), mapped(F.woodTex('#8a6844', 71, [3, 1]), 0.7), { rot: [-Math.PI / 2, 0, 0], at: [cx, V.FLOOR + 0.002, 0], cast: false }));
  inside.add(M(new THREE.PlaneGeometry(L - 0.12, V.ROOF - V.FLOOR - 0.1), matte('#c9c3a8', 0.9), { at: [cx, (V.ROOF + V.FLOOR) / 2, -V.BZ + 0.065], cast: false }));
  for (const [x, ry] of [[V.BX0 + 0.065, Math.PI / 2], [V.BX1 - 0.065, -Math.PI / 2]]) inside.add(M(new THREE.PlaneGeometry(wd - 0.12, V.ROOF - V.FLOOR - 0.1), matte('#c9c3a8', 0.9), { at: [x, (V.ROOF + V.FLOOR) / 2, 0], rot: [0, ry, 0], cast: false }));
  inside.add(M(new THREE.PlaneGeometry(L - 0.12, wd - 0.12), matte('#d8d2bb', 0.9), { rot: [Math.PI / 2, 0, 0], at: [cx, V.ROOF - 0.07, 0], cast: false }));
  // the transmitter against the back wall, toward the cab end
  const tx = transmitter();
  at(tx, 0.45, V.FLOOR, -V.BZ + 0.33);
  tx.scale.setScalar(0.85);
  inside.add(tx);
  // the record player and the speaker on the counter, a shelf of record boxes, a lamp, a clock, a tally board
  const tt = turntable();
  at(tt, -1.25, V.COUNTER + 0.025, V.BZ - 0.36, 0);
  tt.scale.setScalar(1.25);
  inside.add(tt);
  const spk = speaker();
  at(spk, -2.2, V.COUNTER + 0.025, V.BZ - 0.4, 0.35);
  inside.add(spk);
  const mic = G(M(cyl(0.06, 0.02, 14), iron(0.35)), M(cyl(0.008, 0.28, 6), steel(0.2), { at: [0, 0.14, 0] }), M(lathe([[0.001, 0], [0.045, 0.01], [0.05, 0.08], [0.03, 0.11], [0.001, 0.115]], 14), steel(0.2), { at: [0, 0.27, 0], rot: [0.5, 0, 0] }));
  at(mic, -0.15, V.COUNTER + 0.025, V.BZ - 0.25, 0);
  inside.add(mic);
  inside.add(at(F.telephone(), 0.42, V.COUNTER + 0.025, V.BZ - 0.3, -0.4));
  inside.add(at(F.paperStack({ w: 0.24, d: 0.3, h: 0.04, seed: 5 }), -0.6, V.COUNTER + 0.025, V.BZ - 0.4, 0.2));
  const shelf = new THREE.Group();
  shelf.add(M(rbox(1.0, 0.04, 0.3, 0.01), F.wood(F.OAK, 72), { at: [0, 0, 0] }));
  shelf.add(F.bookRow(-0.46, 0.46, { seed: 9, hMin: 0.28, hMax: 0.32, depth: 0.26, years: false }));
  at(shelf, -1.5, 2.5, -V.BZ + 0.22);
  inside.add(shelf);
  const sleeves = new THREE.Group();
  for (let i = 0; i < 6; i++) sleeves.add(M(rbox(0.012, 0.3, 0.3, 0.003), matte(['#7a1f2e', '#e9dcc0', '#2f4a6a', '#c9a35a', '#4f6a5e', '#e9dcc0'][i], 0.7), { at: [i * 0.03, 0.15, 0], rot: [0, 0, 0.12 - i * 0.04] }));
  at(sleeves, -2.75, V.COUNTER + 0.025, V.BZ - 0.42, 0.2);
  inside.add(sleeves);
  const clk = F.wallClock(0.16);
  at(clk, -0.5, 2.62, -V.BZ + 0.07);
  inside.add(clk);
  inside.add(at(F.pendant({ drop: 0.4, r: 0.15, lit: true }), -1.2, V.ROOF - 0.07, 0.1));
  const bulb = new THREE.PointLight('#ffd9a0', 2.6, 5.5, 1.6);
  bulb.position.set(-1.2, V.ROOF - 0.6, 0.3);
  inside.add(bulb);
  // tally board on the rear end wall (x = BX0, facing +x): chalk strokes appear one by one (userData.tally(n))
  const tallyTex = canvasTex(512, 384, () => {});
  const tallyCanvas = tallyTex.image, tc = tallyCanvas.getContext('2d');
  let tallyDrawn = -1;
  const drawTally = (n) => {
    if (n === tallyDrawn) return;
    tallyDrawn = n;
    tc.fillStyle = '#26332f'; tc.fillRect(0, 0, 512, 384);
    tc.strokeStyle = 'rgba(240,240,230,0.92)'; tc.lineWidth = 9; tc.lineCap = 'round';
    tc.fillStyle = '#f2efe6'; tc.font = '700 46px "Segoe Print", "Comic Sans MS", cursive'; tc.fillText('PÄIVÄT', 30, 60);
    for (let i = 0; i < n; i++) {
      const grp = Math.floor(i / 5), k = i % 5, gx = 40 + (grp % 4) * 115, gy = 100 + Math.floor(grp / 4) * 130;
      tc.beginPath();
      if (k < 4) { tc.moveTo(gx + k * 20, gy); tc.lineTo(gx + k * 20 + 3, gy + 90); } else { tc.moveTo(gx - 10, gy + 70); tc.lineTo(gx + 82, gy + 18); }
      tc.stroke();
    }
    tallyTex.needsUpdate = true;
  };
  drawTally(0);
  const board = G(M(new THREE.PlaneGeometry(0.72, 0.54), mapped(tallyTex, 0.8), { cast: false }), M(rbox(0.78, 0.6, 0.02, 0.01), F.wood(F.OAK, 73), { at: [0, 0, -0.015] }));
  at(board, -2.45, 2.3, -V.BZ + 0.08);
  inside.add(board);
  // cables along the floor, a stool, a first-aid box, a fire extinguisher
  inside.add(M(pipe([[0.2, V.FLOOR + 0.03, -0.75], [-0.4, V.FLOOR + 0.03, -0.4], [-1.25, V.FLOOR + 0.03, 0.2], [-1.25, V.COUNTER - 0.4, V.BZ - 0.7]], 0.02, 8, 40), matte('#1d1c22', 0.6), { cast: false }));
  const stool = G(M(cyl(0.18, 0.04, 18), F.wood(F.OAK, 74), { at: [0, 0.62, 0] }));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; stool.add(M(cyl(0.018, 0.64, 6), F.wood(F.OAK, 75), { at: [Math.cos(a) * 0.12, 0.31, Math.sin(a) * 0.12], rot: [Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15] })); }
  at(stool, -2.2, V.FLOOR, -0.5);
  inside.add(stool);
  inside.add(at(G(M(rbox(0.3, 0.22, 0.12, 0.02), paint('#e9e4d8', { roughness: 0.4 })), M(new THREE.BoxGeometry(0.1, 0.03, 0.005), matte('#c4382c', 0.6), { at: [0, 0, 0.062] }), M(new THREE.BoxGeometry(0.03, 0.1, 0.005), matte('#c4382c', 0.6), { at: [0, 0, 0.062] })), -0.5, 2.05, -V.BZ + 0.13));
  inside.add(at(G(M(cyl(0.07, 0.45, 14), paint('#c4382c')), M(cyl(0.03, 0.08, 8), brass(0.25), { at: [0, 0.26, 0] })), V.BX1 - 0.2, V.FLOOR + 0.23, 0.6));

  g.userData = { tt, tx, spk, tally: drawTally, flap, inside, bulb, mic };
  return g;
}

// A mast with guy ropes beside the van, and a wire to the van's roof.
export function aerialMast(h = 9) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) g.add(M(cyl(0.07 - i * 0.015, h / 3 + 0.2, 10), steel(0.3), { at: [0, (h / 3) * (i + 0.5), 0] }));
  for (let i = 1; i < 3; i++) g.add(M(cyl(0.08 - i * 0.015, 0.1, 10), brass(0.3), { at: [0, (h / 3) * i, 0] }));
  g.add(M(rbox(0.7, 0.08, 0.7, 0.02), iron(0.4), { at: [0, 0.04, 0] }));
  const rope = matte('#c9b48a', 0.9);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.4; g.add(M(pipe([[0, h * 0.8, 0], [Math.cos(a) * 3.6, 0.05, Math.sin(a) * 3.6]], 0.008, 4, 4), rope, { cast: false })); g.add(M(cyl(0.03, 0.4, 6), matte('#8a6a44', 0.8), { at: [Math.cos(a) * 3.6, 0.15, Math.sin(a) * 3.6] })); }
  g.add(M(new THREE.SphereGeometry(0.08, 10, 8), glow('#ff5a3a', 1.8), { at: [0, h + 0.1, 0], cast: false }));
  return g;
}

// A petrol generator on a little trailer: tank, radiator fins, exhaust (userData.exhaust is its outlet).
export function generator() {
  const g = new THREE.Group(), body = paint('#8a6a3a', { roughness: 0.4 });
  g.add(M(rbox(1.5, 0.08, 0.9, 0.02), iron(0.45), { at: [0, 0.45, 0] }));
  for (const z of [-0.5, 0.5]) g.add(M(new THREE.TorusGeometry(0.24, 0.08, 8, 18), matte('#1d1c22', 0.85), { at: [0, 0.3, z] }), M(cyl(0.12, 0.1, 12), steel(0.3), { at: [0, 0.3, z], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(0.9, 0.6, 0.6, 0.05), body, { at: [-0.1, 0.8, 0] }));
  for (let i = 0; i < 8; i++) g.add(M(new THREE.BoxGeometry(0.02, 0.5, 0.55), steel(0.35), { at: [0.42 + i * 0.03, 0.8, 0] }));
  g.add(M(cyl(0.2, 0.7, 18), paint('#c4382c'), { at: [-0.2, 1.3, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.05, 0.06, 10), brass(0.3), { at: [-0.2, 1.52, 0.1] }));
  g.add(M(pipe([[-0.5, 0.9, 0.2], [-0.75, 0.95, 0.2], [-0.78, 1.5, 0.2]], 0.035, 8, 12), iron(0.35)));
  g.add(M(rbox(0.6, 0.05, 0.05, 0.02), steel(0.3), { at: [1.0, 0.45, 0] }));
  g.userData.exhaust = [-0.78, 1.55, 0.2];
  return g;
}

// A bicycle leaning (nose along +x).
export function bicycle(col = '#2f5a8a') {
  const b = new THREE.Group(), fr = paint(col), tyre = matte('#1d1c22', 0.8);
  for (const x of [-0.5, 0.5]) b.add(M(new THREE.TorusGeometry(0.32, 0.025, 8, 28), tyre, { at: [x, 0.34, 0] }), M(cyl(0.03, 0.05, 10), steel(0.2), { at: [x, 0.34, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const [a, c] of [[[-0.5, 0.34], [0, 0.34]], [[0, 0.34], [0.35, 0.8]], [[-0.5, 0.34], [-0.1, 0.8]], [[-0.1, 0.8], [0.35, 0.8]], [[0, 0.34], [-0.1, 0.8]], [[0.5, 0.34], [0.35, 0.8]]]) {
    const A = new THREE.Vector3(a[0], a[1], 0), B = new THREE.Vector3(c[0], c[1], 0), d = B.clone().sub(A);
    const m = M(cyl(0.018, d.length(), 6), fr); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); b.add(m);
  }
  b.add(M(rbox(0.2, 0.05, 0.1, 0.02), matte('#3a2a22', 0.6), { at: [-0.1, 0.86, 0] }), M(cyl(0.012, 0.4, 6), steel(0.2), { at: [0.38, 0.92, 0], rot: [Math.PI / 2, 0, 0] }));
  b.rotation.x = 0.12;
  return b;
}

// ---- the radio mine ----------------------------------------------------------------------
// The receiver case: 0.66 wide (x), 0.36 tall, 0.44 deep (z), foot at y = 0, front at +z. The lid hinges at the back
// top edge and stands open. userData: { outer (case group), inner (works group), lid, reeds: [3 groups], valveMats, aerial }
export function radioMine({ lidOpen = 1.9 } = {}) {
  const g = new THREE.Group(), outer = new THREE.Group(), inner = new THREE.Group();
  g.add(outer, inner);
  const W = 0.66, H = 0.36, D = 0.44, T = 0.02, olive = paint('#5f6648', { roughness: 0.45, clearcoat: 0.4 });
  outer.add(M(rbox(W, T, D, 0.006), olive, { at: [0, T / 2, 0] }));
  for (const z of [-1, 1]) outer.add(M(rbox(W, H, T, 0.006), olive, { at: [0, H / 2, z * (D / 2 - T / 2)] }));
  for (const x of [-1, 1]) outer.add(M(rbox(T, H, D, 0.006), olive, { at: [x * (W / 2 - T / 2), H / 2, 0] }));
  // lips, handles, latches, rivets, a stencilled number, the aerial gland
  for (const z of [-1, 1]) outer.add(M(rbox(W + 0.02, 0.025, 0.03, 0.006), olive, { at: [0, H - 0.0125, z * (D / 2)] }));
  for (const x of [-1, 1]) outer.add(M(pipe([[x * W / 2, 0.24, -0.08], [x * (W / 2 + 0.05), 0.24, -0.08], [x * (W / 2 + 0.05), 0.24, 0.08], [x * W / 2, 0.24, 0.08]], 0.01, 8, 16), steel(0.25)));
  for (const x of [-0.22, 0.22]) outer.add(M(rbox(0.05, 0.07, 0.02, 0.006), steel(0.25), { at: [x, H - 0.05, D / 2 + 0.01] }));
  const spots = [];
  rivetLine(new THREE.Vector3(-W / 2 + 0.03, 0.03, D / 2 + 0.001), new THREE.Vector3(W / 2 - 0.03, 0.03, D / 2 + 0.001), 9, new THREE.Vector3(0, 0, 1), spots);
  rivetLine(new THREE.Vector3(-W / 2 + 0.03, H - 0.08, D / 2 + 0.001), new THREE.Vector3(W / 2 - 0.03, H - 0.08, D / 2 + 0.001), 9, new THREE.Vector3(0, 0, 1), spots);
  outer.add(rivets(spots, 0.008, steel(0.3)));
  outer.add(M(new THREE.PlaneGeometry(0.2, 0.08), mapped(canvasTex(128, 48, (c, w, h) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, h); c.fillStyle = '#e9e2cf'; c.font = '800 34px "Courier New", monospace'; c.textAlign = 'center'; c.fillText('№ 4', w / 2, 36); }), 0.8, { transparent: true }), { at: [0, 0.15, D / 2 + 0.002], cast: false }));
  outer.add(M(cyl(0.025, 0.05, 12), brass(0.3), { at: [W / 2 + 0.02, 0.28, -0.12], rot: [0, 0, Math.PI / 2] }));
  // the lid on a hinge at the back top edge
  const lid = new THREE.Group();
  lid.position.set(0, H, -D / 2);
  lid.add(M(rbox(W + 0.02, 0.025, D + 0.01, 0.008), olive, { at: [0, 0.012, D / 2] }));
  lid.add(M(cyl(0.012, W - 0.1, 10), steel(0.25), { rot: [0, 0, Math.PI / 2] }));
  lid.add(M(rbox(0.12, 0.012, 0.05, 0.004), steel(0.25), { at: [0, 0.03, D - 0.04] }));
  lid.rotation.x = -lidOpen;
  outer.add(lid);
  // ---- the works ----
  inner.add(M(rbox(W - 0.06, 0.012, D - 0.06, 0.004), metal('#b9b4a2', 0.4), { at: [0, 0.03, 0] }));
  // three valves at the back
  const valveMats = [];
  for (let i = 0; i < 3; i++) {
    const v = new THREE.Group();
    v.add(M(cyl(0.025, 0.025, 14), matte('#1d1c22', 0.5), { at: [0, 0.012, 0] }));
    v.add(M(lathe([[0.02, 0], [0.026, 0.02], [0.027, 0.1], [0.018, 0.13], [0.001, 0.14]], 16), glass('#e8f2f4', 0.4), { at: [0, 0.025, 0], cast: false }));
    const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9a4a').multiplyScalar(1.6), fog: false });
    valveMats.push(fm);
    v.add(M(cyl(0.004, 0.05, 6), fm, { at: [0, 0.08, 0.008], cast: false }));
    v.add(M(rbox(0.026, 0.05, 0.012, 0.003, 1), metal('#7b7d84', 0.4), { at: [0, 0.085, 0] }));
    at(v, -0.18 + i * 0.09, 0.036, -0.13);
    inner.add(v);
  }
  // a tuning coil: a former with copper turns
  const coil = new THREE.Group();
  coil.add(M(cyl(0.035, 0.12, 16), matte('#d9c9a0', 0.7), { at: [0, 0.06, 0] }));
  for (let i = 0; i < 10; i++) coil.add(M(new THREE.TorusGeometry(0.037, 0.004, 5, 18), copper(0.3), { at: [0, 0.015 + i * 0.01, 0], rot: [Math.PI / 2, 0, 0] }));
  at(coil, 0.16, 0.036, -0.12);
  inner.add(coil);
  // the three tuned reeds on a brass block: each a thin steel strip with a brass weight
  const reeds = [];
  inner.add(M(rbox(0.16, 0.03, 0.05, 0.006), brass(0.25), { at: [0.06, 0.05, 0.06] }));
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Group();
    r.position.set(0.01 + i * 0.05, 0.065, 0.06);
    r.add(M(rbox(0.014, 0.12 - i * 0.015, 0.003, 0.001, 1), steel(0.2), { at: [0, (0.12 - i * 0.015) / 2, 0] }));
    r.add(M(rbox(0.018, 0.016, 0.01, 0.003, 1), brass(0.2), { at: [0, 0.112 - i * 0.015, 0] }));
    inner.add(r);
    reeds.push(r);
  }
  // batteries, a relay, a terminal strip, wires
  for (let i = 0; i < 3; i++) inner.add(M(cyl(0.028, 0.11, 14), paint(['#2f4a6a', '#2f4a6a', '#c4382c'][i]), { at: [-0.22 + i * 0.06, 0.09, 0.09] }), M(cyl(0.008, 0.012, 8), brass(0.3), { at: [-0.22 + i * 0.06, 0.15, 0.09] }));
  const relay = G(M(rbox(0.06, 0.04, 0.05, 0.006), matte('#2a2830', 0.5), { at: [0, 0.02, 0] }), M(rbox(0.05, 0.004, 0.01, 0.002), copper(0.3), { at: [0.005, 0.045, 0] }), M(cyl(0.012, 0.03, 10), copper(0.35), { at: [-0.015, 0.055, 0] }));
  at(relay, 0.23, 0.036, 0.08);
  inner.add(relay);
  inner.add(M(rbox(0.3, 0.015, 0.03, 0.004), matte('#1d1c22', 0.5), { at: [0, 0.045, 0.17] }));
  for (let i = 0; i < 8; i++) inner.add(M(cyl(0.006, 0.012, 8), brass(0.25), { at: [-0.13 + i * 0.037, 0.058, 0.17] }));
  const wire = (pts, col) => inner.add(M(pipe(pts, 0.004, 5, 24), matte(col, 0.6), { cast: false }));
  wire([[-0.18, 0.06, -0.12], [-0.12, 0.09, -0.02], [0.02, 0.07, 0.04]], '#c4382c');
  wire([[0.16, 0.12, -0.12], [0.12, 0.1, -0.02], [0.08, 0.06, 0.04]], '#e3b23a');
  wire([[0.23, 0.07, 0.08], [0.18, 0.08, 0.14], [0.1, 0.06, 0.17]], '#1d1c22');
  wire([[-0.16, 0.15, 0.09], [-0.1, 0.1, 0.14], [-0.05, 0.06, 0.17]], '#2f4a6a');
  wire([[0.16, 0.13, -0.12], [0.26, 0.2, -0.12], [0.33, 0.28, -0.12]], '#1d1c22'); // the aerial lead to the gland
  g.userData = { outer, inner, lid, reeds, valveMats, W, H, D, aerial: [W / 2 + 0.05, 0.28, -0.12] };
  return g;
}
// The rubber bag the receiver was wrapped in, peeled down: a rumpled dark sheet round the foot of the case.
export function rubberBag(seed = 3) {
  const geo = new THREE.PlaneGeometry(1.2, 1.0, 24, 20), p = geo.attributes.position, r = rng(seed);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), rr = Math.hypot(x / 0.6, y / 0.5);
    p.setZ(i, 0.03 * Math.sin(x * 23 + r()) * Math.cos(y * 19) + (rr < 0.62 ? 0 : 0.08 * (rr - 0.62)) + 0.01 * r());
  }
  geo.computeVertexNormals();
  return M(geo, new THREE.MeshPhysicalMaterial({ color: '#2a2a2e', roughness: 0.4, clearcoat: 0.6, side: THREE.DoubleSide }), { rot: [-Math.PI / 2, 0, 0.3] });
}

// ---- the accordion -------------------------------------------------------------------
// Keys end at -x, buttons end at +x, standing on y = 0, front at +z. userData.set(k): bellows from shut (0) to open (1).
export function accordion({ red = '#b3262a' } = {}) {
  const g = new THREE.Group(), pearl = paint(red, { roughness: 0.18 }), cream = paint('#f4efe0', { roughness: 0.25 }), H = 0.42, D = 0.2;
  const left = new THREE.Group(), right = new THREE.Group(), bel = new THREE.Group();
  g.add(left, right, bel);
  // keyboard end: a box with piano keys down its front face
  left.add(M(rbox(0.12, H, D, 0.02), pearl, { at: [0, H / 2, 0] }));
  left.add(M(rbox(0.06, H - 0.04, 0.04, 0.008), cream, { at: [-0.075, H / 2, 0.05] }));
  for (let i = 0; i < 14; i++) left.add(M(rbox(0.05, 0.022, 0.03, 0.003, 1), cream, { at: [-0.1, 0.03 + i * 0.026, 0.06] }));
  for (let i = 0; i < 13; i++) if (i % 7 !== 2 && i % 7 !== 6) left.add(M(rbox(0.034, 0.012, 0.03, 0.002, 1), matte('#16151a', 0.4), { at: [-0.118, 0.043 + i * 0.026, 0.064] }));
  // grille: a brass plate with cut slots, on the box's front
  left.add(M(new THREE.PlaneGeometry(0.1, H * 0.6), mapped(canvasTex(64, 128, (c, w, h) => { c.fillStyle = '#e8c36a'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a1418'; for (let y = 8; y < h - 8; y += 12) c.fillRect(10, y, w - 20, 5); }), 0.3, { metalness: 0.8 }), { at: [0.0, H * 0.55, D / 2 + 0.002], cast: false }));
  // button end
  right.add(M(rbox(0.12, H, D, 0.02), pearl, { at: [0, H / 2, 0] }));
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) right.add(M(cyl(0.011, 0.012, 10), cream, { at: [0.065, 0.1 + i * 0.045, -0.05 + j * 0.05], rot: [0, 0, Math.PI / 2] }));
  right.add(M(pipe([[0.06, 0.38, -0.08], [0.1, 0.22, -0.08], [0.06, 0.05, -0.08]], 0.012, 6, 12), matte('#5a3a22', 0.7)));
  // brass corner guards
  for (const side of [left, right]) for (const y of [0.01, H - 0.01]) for (const z of [-D / 2, D / 2]) side.add(M(new THREE.SphereGeometry(0.016, 8, 6), brass(0.2), { at: [0, y, z] }));
  // bellows: pleats in two colours
  const N = 11, pleats = [];
  for (let i = 0; i < N; i++) {
    const p = M(rbox(0.016, H - (i % 2 ? 0.03 : 0.0), D - (i % 2 ? 0.03 : 0.0), 0.005), i % 2 ? matte('#1d1c22', 0.7) : paint('#e9dcc0', { roughness: 0.5 }), { at: [0, H / 2, 0] });
    bel.add(p);
    pleats.push(p);
  }
  // straps
  g.add(M(new THREE.BoxGeometry(0.04, 0.004, D + 0.02), matte('#5a3a22', 0.7), { at: [0, H + 0.002, 0] }));
  const set = (k) => {
    const span = 0.14 + 0.24 * k;
    left.position.x = -span / 2 - 0.06;
    right.position.x = span / 2 + 0.06;
    pleats.forEach((p, i) => { p.position.x = -span / 2 + ((i + 0.5) / N) * span; });
  };
  set(0.5);
  g.userData.set = set;
  return g;
}

// ---- glowing wave ribbons (the reveal) ------------------------------------------------------
// A strip of n points, rebuilt each frame: set(fn, camLocal) where fn(u) -> { p: [x,y,z], w } for u in 0..1.
// The strip turns to face the camera point (in the ribbon's parent space). Additive and unlit, so it blooms.
export function ribbon(n = 160, { color = '#ffd27a', gain = 2.5, opacity = 1 } = {}) {
  const pos = new Float32Array(n * 2 * 3), idx = [];
  for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(gain), transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = false;
  mesh.renderOrder = 20;
  const P = [], Wd = [], A = new THREE.Vector3(), B = new THREE.Vector3(), Tn = new THREE.Vector3(), V = new THREE.Vector3(), O = new THREE.Vector3();
  for (let i = 0; i < n; i++) P.push(new THREE.Vector3());
  return {
    mesh, mat,
    set(fn, cam) {
      for (let i = 0; i < n; i++) { const r = fn(i / (n - 1)); P[i].set(r.p[0], r.p[1], r.p[2]); Wd[i] = r.w; }
      for (let i = 0; i < n; i++) {
        A.copy(P[Math.max(0, i - 1)]); B.copy(P[Math.min(n - 1, i + 1)]);
        Tn.subVectors(B, A).normalize();
        V.set(cam[0], cam[1], cam[2]).sub(P[i]);
        O.crossVectors(Tn, V).normalize().multiplyScalar(Wd[i] / 2);
        pos[i * 6] = P[i].x + O.x; pos[i * 6 + 1] = P[i].y + O.y; pos[i * 6 + 2] = P[i].z + O.z;
        pos[i * 6 + 3] = P[i].x - O.x; pos[i * 6 + 4] = P[i].y - O.y; pos[i * 6 + 5] = P[i].z - O.z;
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeBoundingSphere();
    },
  };
}

// ---- floating music notes ------------------------------------------------------------------
let _noteTex = null;
const noteTex = () => _noteTex || (_noteTex = canvasTex(128, 128, (c, w) => {
  c.clearRect(0, 0, w, w);
  c.fillStyle = '#ffffff'; c.strokeStyle = '#ffffff'; c.lineWidth = 10; c.lineCap = 'round';
  c.beginPath(); c.ellipse(40, 96, 20, 15, -0.4, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(92, 84, 20, 15, -0.4, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(58, 92); c.lineTo(58, 22); c.lineTo(110, 12); c.lineTo(110, 80); c.stroke();
  c.lineWidth = 14; c.beginPath(); c.moveTo(58, 26); c.lineTo(110, 16); c.stroke();
}));
// notes({ at, count, from, to, rise, sway, size, color }): each note drifts up and fades; pure function of t
export function notes({ at: src = [0, 0, 0], count = 8, from = -Infinity, to = Infinity, rise = 0.5, sway = 0.15, size = 0.12, color = '#ffd27a', period = 2.2, seed = 1 } = {}) {
  const g = new THREE.Group(), list = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.SpriteMaterial({ map: noteTex(), color: new THREE.Color(color).multiplyScalar(1.8), transparent: true, depthWrite: false, fog: false });
    const s = new THREE.Sprite(m);
    s.renderOrder = 21;
    g.add(s);
    list.push(s);
  }
  return {
    g,
    update(t) {
      list.forEach((s, i) => {
        const ph = (t - from) / period + i / count, n = Math.floor(ph), u = ph - n, born = t - u * period;
        const on = t >= from && born >= from && born <= to;
        s.visible = on;
        if (!on) return;
        const h = hash(n * 13 + i + seed);
        s.position.set(src[0] + (h - 0.5) * 0.3 + sway * Math.sin(u * 5 + h * 6), src[1] + rise * u * period * 0.5, src[2] + (hash(n * 7 + i) - 0.5) * 0.2);
        const fade = Math.min(1, u / 0.15) * (1 - u);
        s.material.opacity = fade;
        s.scale.setScalar(size * (0.8 + 0.4 * h));
      });
    },
  };
}

// Expanding rings from a far mast (the danger from somewhere unseen). rings({ at, from, every, life, r1, color })
export function rings({ at: src = [0, 0, 0], from = 0, to = Infinity, every = 0.7, life = 2.4, r0 = 0.5, r1 = 30, color = '#ff6a4a', count = 5, tilt = 0 } = {}) {
  const g = new THREE.Group(), list = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.4), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 6, 64), m);
    r.rotation.x = tilt;
    r.frustumCulled = false;
    g.add(r);
    list.push(r);
  }
  g.position.set(...src);
  return {
    g,
    update(t) {
      list.forEach((r, i) => {
        const k0 = Math.floor((t - from) / every) - i, b = from + k0 * every, age = t - b;
        const on = t >= from && b <= to && age >= 0 && age < life && k0 >= 0;
        r.visible = on;
        if (!on) return;
        const u = age / life, R = r0 + (r1 - r0) * u;
        r.scale.setScalar(R);
        r.material.opacity = Math.min(1, u / 0.08) * (1 - u) ** 1.5;
      });
    },
  };
}
