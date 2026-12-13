// 021's own kit (the Ricks Clips rebuild, 2026-12-05): the cast's looks, the jar, the medal boxes, the wall of reagent
// bottles, the marching column, signs and textures. Every place imports from here, so Hevesy, the jar and the soldiers
// look the same in every place. The medal, the glassware and the older props stay in props.js.
//
// Soldiers (facts.md, "wording to watch"): plain field grey, a plain steel helmet, no badges, ribbons, armbands or
// insignia of any kind; kept small or at mid-distance; none of them ever touches or looks at the jar.
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { makeMedal, TAU, seg, sm, lerp, clamp01 } from './props.js';

export { TAU, seg, sm, lerp, clamp01 };
export const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const inked = (m, w = 0.01) => ink(m, w);
export const ORANGE = '#ff8a1e', GOLD_HOT = '#ffc53a';

// ---- the cast (our own drawings; not likenesses) ----
export const LOOK = {
  // George de Hevesy: dark side parting, a small dark moustache, a white lab coat over a blue shirt and a red tie
  hevesy: { costume: { kind: 'labcoat', coat: '#f6f3ea', shirt: '#7fb0e6', tie: '#c8322e' }, hair: 'side', hairColor: '#3a2620', moustache: { style: 'chevron', color: '#3a2620' } },
  // Hevesy back from Sweden after the war: a travelling suit and a fedora
  hevesyCoat: { costume: { kind: 'suit', jacket: '#3d4f7a', shirt: '#f4efe2', tie: '#c8322e' }, hat: 'fedora', hatOpt: { color: '#5a4636' }, hair: 'side', hairColor: '#3a2620', moustache: { style: 'chevron', color: '#3a2620' } },
  // the doubting colleague: round glasses, ginger curls, a green tie
  colleague: { costume: { kind: 'labcoat', coat: '#eef2f0', shirt: '#f2d36a', tie: '#2f8f5a' }, hair: 'curly', hairColor: '#c8642a', glasses: true },
  // Niels Bohr: a brown suit, a blue tie, brown hair
  bohr: { costume: { kind: 'suit', jacket: '#7a4e32', shirt: '#f6f0e0', tie: '#2a5fd0' }, hair: 'side', hairColor: '#6a4428' },
  // James Franck in 1952: white hair, a white moustache, glasses, a navy suit
  franck: { costume: { kind: 'suit', jacket: '#25325a', shirt: '#f6f0e0', tie: '#c8322e' }, hair: 'balding', hairColor: '#e8e4dc', moustache: { style: 'walrus', color: '#e8e4dc' }, glasses: true, wrinkles: true },
  presenter: { costume: { kind: 'robe', color: '#5a2a6e', sash: '#f2b52a', trim: '#f4ead2' }, hair: 'short', hairColor: '#4a3020', moustache: { style: 'pencil', color: '#4a3020' } },
  worker: { costume: { kind: 'overalls', denim: '#2f6fb8', shirt: '#f4e6c8' }, hat: 'cap', hatOpt: { color: '#e8452c' }, hairColor: '#5b3a26' },
  soldier: (i) => ({
    costume: { kind: 'uniform', cloth: '#6e7566', shirt: '#8c907e', tie: '#55594c', belt: '#2a2622', ribbons: false },
    hat: 'helmet', hatOpt: { color: '#59604f' }, boots: '#1e1b1a',
    hair: 'short', hairColor: ['#4a3426', '#2a2228', '#7a5a34', '#3a2a22'][i % 4],
  }),
};

// a plain rifle slung on the back (no bayonet): along +y, butt at y = 0
export function rifle(seed = 1) {
  const g = new THREE.Group(), wood = paint(['#6e4426', '#7a4a28'][seed % 2], { roughness: 0.4 }), dark = metal('#2a2a32', 0.35);
  g.add(M(rbox(0.04, 0.28, 0.11, 0.014), wood, { at: [0, 0.14, 0] }));
  g.add(M(rbox(0.035, 0.6, 0.045, 0.012), wood, { at: [0, 0.6, 0] }));
  g.add(M(cyl(0.01, 0.5, 8), dark, { at: [0, 1.0, 0.012] }));
  g.add(M(rbox(0.006, 0.6, 0.02, 0.003), matte('#3a2a1c', 0.7), { at: [0, 0.55, -0.035] }));
  g.userData.floats = true;
  return g;
}
export function slingRifle(cast, role, g, seed = 1) {
  const r = rifle(seed);
  g.add(r);
  cast.attach(r, -100, role.actor.sockets.body, { pos: [0.1, -0.05, -0.2], rot: [0.12, 0, 0.42] });
  return r;
}

// A column of soldiers marching along a line (from -> to, in the place's space), two abreast, kept small by the
// shots. Pure function of t: each man walks from his start to his end at `speed`, starting at t0.
export function marchColumn(cast, g, { n = 8, from, to, t0 = -10, speed = 1.5, gap = 1.1, file = 0.7, seed = 1, rifles = true, look = LOOK.soldier, face = 'stern' }) {
  const dx = to[0] - from[0], dz = to[2] - from[2], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
  const yaw = Math.atan2(ux, uz), roles = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / 2), side = (i % 2 ? 1 : -1) * file * 0.5;
    const back = row * gap;
    const s = [from[0] - ux * back - uz * side, 0, from[2] - uz * back + ux * side];
    const e = [to[0] - ux * back - uz * side, 0, to[2] - uz * back + ux * side];
    const r = cast.add(`soldier${seed}_${i}`, makeSoldier(look, i + seed), { at: s, yaw, face });
    r.at(t0 + (i % 2) * 0.03).walkTo(e, { speed });
    if (rifles) slingRifle(cast, r, g, i);
    roles.push(r);
  }
  return roles;
}
import { makeStickman } from '@kit/actor';
export const makeSoldier = (look, i) => makeStickman(typeof look === 'function' ? look(i) : look);

// ---- the jar (the hero prop): a squat glass jar with a ground-glass lid, a liquid, bubbles, room for two medals ----
// Origin at its base. userData: { setLevel(k), setColor(c, emissive, opacity), bubbles(t, amount), inside, mouthY, R, H }
export const JAR = { R: 0.085, H: 0.2 };
export function makeJar({ lid = true } = {}) {
  const { R, H } = JAR, g = new THREE.Group();
  const gl = new THREE.MeshPhysicalMaterial({ color: '#eaf6fa', roughness: 0.03, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.18, envMapIntensity: 2.4, depthWrite: false, side: THREE.DoubleSide });
  const shell = M(lathe([[0.001, 0], [R - 0.012, 0], [R, 0.01], [R, H - 0.025], [R - 0.012, H - 0.012], [R - 0.012, H], [R - 0.004, H], [R - 0.004, H + 0.006]], 48), gl, { cast: false });
  shell.renderOrder = 3;
  g.add(shell);
  // the thick base and a rim catch the light
  g.add(M(cyl(R - 0.004, 0.008, 40), new THREE.MeshPhysicalMaterial({ color: '#d6eef2', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.5, depthWrite: false }), { at: [0, 0.004, 0], cast: false }));
  g.add(M(new THREE.TorusGeometry(R - 0.008, 0.004, 8, 40), glass('#f2fbff', 0.55), { at: [0, H, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  // white enamel graduation marks
  for (let i = 1; i <= 3; i++) g.add(M(new THREE.TorusGeometry(R + 0.0008, 0.0012, 4, 40, 0.6), matte('#f4f1e6', 0.6), { at: [0, i * 0.045, 0], rot: [Math.PI / 2, 0, -1.9], cast: false }));
  let lidG = null;
  if (lid) {
    lidG = new THREE.Group();
    lidG.add(M(cyl(R + 0.004, 0.012, 40), new THREE.MeshPhysicalMaterial({ color: '#e2f2f6', roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.45, depthWrite: false }), { at: [0, 0.006, 0], cast: false }));
    lidG.add(M(new THREE.SphereGeometry(0.022, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#e2f2f6', roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.6 }), { at: [0, 0.024, 0], scale: [1, 0.8, 1] }));
    lidG.position.y = H + 0.004;
    g.add(lidG);
  }
  const liqMat = new THREE.MeshPhysicalMaterial({ color: '#f2e6a0', roughness: 0.06, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.45, depthWrite: false, emissive: new THREE.Color('#3a2a08'), emissiveIntensity: 0.3 });
  const liquid = M(cyl(R - 0.007, 1, 40), liqMat, { cast: false });
  liquid.renderOrder = 2;
  g.add(liquid);
  const inside = new THREE.Group();
  g.add(inside);
  const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(0.005, 8, 6), /* (a small base sphere: the checks measure the base geometry) */ new THREE.MeshPhysicalMaterial({ color: '#fffbe8', roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1, depthWrite: false }), 30);
  bub.castShadow = false; bub.renderOrder = 4;
  { const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < bub.count; i++) bub.setMatrixAt(i, z); }
  g.add(bub);
  const _d = new THREE.Object3D();
  let level = 0.13;
  const setLevel = (k) => { level = k; liquid.scale.set(1, Math.max(0.001, k - 0.01), 1); liquid.position.y = 0.008 + (k - 0.01) / 2; };
  setLevel(level);
  g.userData = {
    inside, liquid, liqMat, lid: lidG, R, H, mouthY: H,
    setLevel,
    get level() { return level; },
    setColor(c, e = 0.3, o = 0.45) { liqMat.color.set(c); liqMat.emissive.set(c).multiplyScalar(0.25); liqMat.emissiveIntensity = e; liqMat.opacity = o; },
    bubbles(t, amount) { // amount 0..1, a pure function of t
      const r = rng(7);
      for (let i = 0; i < bub.count; i++) {
        const ph = r(), sp = 0.06 + r() * 0.06, a = r() * TAU, rr = 0.005 + r() * (R - 0.025), on = r() < amount;
        const life = Math.max(0.05, level - 0.02) / sp, u = (((t + ph * life) % life) + life) % life / life;
        _d.position.set(Math.cos(a) * rr + Math.sin(t * 3 + i) * 0.003, 0.02 + u * (level - 0.03), Math.sin(a) * rr);
        _d.scale.setScalar(on ? 0.7 + 0.7 * u : 0);
        _d.updateMatrix(); bub.setMatrixAt(i, _d.matrix);
      }
      bub.visible = amount > 0;
      bub.instanceMatrix.needsUpdate = true;
    },
  };
  return g;
}

// ---- a red leather medal box with its lid up: the name on a satin card inside the lid, the medal on velvet ----
// Origin at its base, front toward +z. userData: { medal, bed (local), card }
export function medalBox(name, year, { color = '#a3262e', medalName = null } = {}) {
  const g = new THREE.Group();
  const lth = new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.18 });
  const W = 0.17, D = 0.17;
  g.add(inked(M(rbox(W, 0.045, D, 0.012), lth, { at: [0, 0.0225, 0] }), 0.004));
  g.add(M(rbox(W - 0.02, 0.006, D - 0.02, 0.004), matte('#1e2a5a', 0.95), { at: [0, 0.046, 0], cast: false }));
  g.add(M(rbox(W + 0.002, 0.008, D + 0.002, 0.003), brass(0.2), { at: [0, 0.041, 0], cast: false })); // brass rim
  const lid = new THREE.Group();
  lid.position.set(0, 0.045, -D / 2);
  lid.rotation.x = -1.92; // stands up, leaning back a little
  lid.add(inked(M(rbox(W, 0.032, D, 0.012), lth, { at: [0, 0.016, D / 2] }), 0.004));
  const cardTex = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#f6eedb'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#c9a24a'; c.lineWidth = 10; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = '#26202a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const words = name.split(' ');
    const lines = words.length > 2 ? [words.slice(0, -1).join(' '), words[words.length - 1]] : words;
    let s = 58;
    c.font = `800 ${s}px Poppins, "Arial Black", sans-serif`;
    const mw = Math.max(...lines.map((l) => c.measureText(l).width));
    if (mw > 210) { s *= 210 / mw; c.font = `800 ${s}px Poppins, "Arial Black", sans-serif`; }
    lines.forEach((l, i) => c.fillText(l, w / 2, h * 0.36 + (i - (lines.length - 1) / 2) * s * 1.05));
    if (year) { c.fillStyle = '#a3262e'; c.font = '800 44px Poppins, "Arial Black", sans-serif'; c.fillText(String(year), w / 2, h * 0.78); }
  });
  const card = M(new THREE.PlaneGeometry(W - 0.02, D - 0.02), new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.7 }), { at: [0, -0.0015, D / 2], rot: [Math.PI / 2, 0, 0], cast: false });
  lid.add(card);
  g.add(lid);
  g.add(M(rbox(0.03, 0.012, 0.012, 0.003), brass(0.2), { at: [0, 0.035, D / 2 + 0.004] })); // clasp
  const medal = makeMedal({ name: medalName || name.toUpperCase() });
  medal.position.set(0, 0.056, 0.0);
  medal.rotation.x = -Math.PI / 2; // obverse up
  g.add(medal);
  g.userData = { medal, card, lid, bed: new THREE.Vector3(0, 0.056, 0) };
  return g;
}

// ---- a wall of reagent shelves: a cupboard below, `rows` shelves above, packed with bottles of every colour ----
// Origin at the floor, centred, back against z = 0, front at +z. `gap`: [row, x] where one slot is left empty (the
// jar goes there). userData: { slot: [x, y, z] (where that gap's floor is), shelfY: [...] }
export function bottleWall({ w = 1.7, d = 0.3, slotZ = 0.2, gapW = 0.13, rows = 3, base = 0.95, step = 0.42, seed = 4, gap = null, wood = '#7a4a2a', dust = 0 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const wd = paint(wood, { roughness: 0.45, clearcoat: 0.3 }), dk = paint(new THREE.Color(wood).multiplyScalar(0.7).getStyle(), { roughness: 0.5 });
  // the cupboard
  g.add(inked(M(rbox(w, base - 0.02, d + 0.1, 0.02), wd, { at: [0, (base - 0.02) / 2, (d + 0.1) / 2] })));
  g.add(inked(M(rbox(w + 0.06, 0.04, d + 0.16, 0.01), dk, { at: [0, base, (d + 0.16) / 2] })));
  const nDoors = Math.max(2, Math.round(w / 0.45));
  for (let i = 0; i < nDoors; i++) {
    const x = -w / 2 + (w / nDoors) * (i + 0.5);
    g.add(M(rbox(w / nDoors - 0.04, base - 0.12, 0.02, 0.008), dk, { at: [x, base / 2, d + 0.105] }));
    g.add(M(new THREE.SphereGeometry(0.014, 10, 8), brass(0.2), { at: [x + (i % 2 ? -1 : 1) * (w / nDoors / 2 - 0.06), base * 0.62, d + 0.125] }));
  }
  // the sides and the shelves
  const top = base + step * rows + 0.05;
  for (const s of [-1, 1]) g.add(inked(M(rbox(0.04, top - base, d, 0.008), wd, { at: [s * (w / 2 - 0.02), base + (top - base) / 2, d / 2] })));
  g.add(M(new THREE.PlaneGeometry(w - 0.06, top - base), matte('#4a3020', 0.9), { at: [0, base + (top - base) / 2, 0.004], cast: false }));
  const shelfY = [];
  for (let k = 0; k <= rows; k++) {
    const y = base + 0.04 + k * step;
    if (k > 0) g.add(inked(M(rbox(w - 0.06, 0.025, d, 0.006), wd, { at: [0, y - 0.0125, d / 2] }), 0.006));
    if (k < rows) shelfY.push(y);
  }
  // bottles: glass, amber, coloured liquids, labels, stoppers
  const cols = ['#e2593a', '#5fb4e6', '#7ac36a', '#f0c84a', '#c06ad0', '#e8e4da', '#ff8a5a', '#3a7ad8', '#9adf6a', '#ffd23a'];
  const labelTex = (txt, band) => canvasTex(128, 80, (c, cw, ch) => { c.fillStyle = '#f3ecd8'; c.fillRect(0, 0, cw, ch); c.fillStyle = band; c.fillRect(0, 0, cw, 12); c.fillStyle = '#2a2430'; c.font = '800 34px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch * 0.6); });
  const NAMES = ['NaCl', 'KOH', 'HCl', 'H₂O', 'CuSO₄', 'NH₃', 'Fe', 'Zn', 'S', 'KI', 'Pb', 'Ag', 'Na', 'Mg', 'P', 'I₂'];
  const labelMats = NAMES.map((n, i) => new THREE.MeshStandardMaterial({ map: labelTex(n, cols[i % cols.length]), roughness: 0.7 }));
  shelfY.forEach((y, row) => {
    let x = -w / 2 + 0.08;
    while (x < w / 2 - 0.08) {
      const rr = 0.035 + r() * 0.03, hh = 0.13 + r() * 0.15;
      if (x + rr > w / 2 - 0.05) break;
      if (gap && gap[0] === row && Math.abs(x + rr - gap[1]) < gapW + rr) { x += 0.05; continue; }
      const amber = r() < 0.3, col = cols[Math.floor(r() * cols.length)];
      const b = new THREE.Group();
      const sh = M(lathe([[0.001, 0], [rr - 0.006, 0], [rr, 0.008], [rr, hh * 0.7], [rr * 0.42, hh * 0.86], [rr * 0.32, hh * 0.9], [rr * 0.32, hh * 0.97], [0.001, hh * 0.97]], 20), new THREE.MeshPhysicalMaterial({ color: amber ? '#a8601e' : '#dff0f4', roughness: 0.05, clearcoat: 1, transparent: true, opacity: amber ? 0.75 : 0.3, depthWrite: false }), { cast: false });
      sh.renderOrder = 3; b.add(sh);
      if (!amber) { const lq = M(cyl(rr - 0.005, hh * 0.6 * (0.4 + r() * 0.6), 16), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.7, depthWrite: false }), { cast: false }); lq.position.y = lq.geometry.parameters.height / 2 + 0.005; lq.renderOrder = 2; b.add(lq); }
      b.add(M(cyl(rr * 0.36, 0.035, 12, rr * 0.46), matte(amber ? '#5a3010' : '#e6eef0', 0.4), { at: [0, hh * 0.98, 0] }));
      if (r() < 0.75) b.add(M(new THREE.CylinderGeometry(rr + 0.001, rr + 0.001, hh * 0.28, 20, 1, true, -0.8, 1.6), labelMats[Math.floor(r() * labelMats.length)], { at: [0, hh * 0.38, 0], cast: false }));
      if (dust) b.add(M(cyl(rr * 0.36, 0.004, 12), matte('#d8d0c0', 1), { at: [0, hh * 0.98 + 0.019, 0], cast: false }));
      b.position.set(x + rr, y, 0.06 + r() * (d - 0.16));
      g.add(b);
      x += rr * 2 + 0.012 + r() * 0.02;
    }
  });
  const slot = gap ? [gap[1], shelfY[gap[0]], slotZ] : null;
  g.userData = { slot, shelfY, top };
  return g;
}

// ---- signs and textures ----
export const plate = (lines, o = {}) => signTex(lines, { w: 512, h: 256, bg: '#f3ead2', fg: '#26202a', border: '#26202a', ...o });
export function signBoard(lines, w, h, o = {}) {
  const g = new THREE.Group();
  g.add(inked(M(rbox(w + 0.06, h + 0.06, 0.04, 0.01), paint(o.frame || '#3a2a22', { roughness: 0.4 }), { at: [0, 0, -0.02] }), 0.008));
  g.add(M(new THREE.PlaneGeometry(w, h), mapped(plate(lines, o), 0.6), { at: [0, 0, 0.002], cast: false }));
  return g;
}
// a wall calendar page: the month in a coloured band, the year huge, a grid of days
export function calendarTex(month, year, { band = '#c8262e', w = 512, h = 640, circle = null } = {}) {
  return canvasTex(w, h, (c) => {
    c.fillStyle = '#f8f2e2'; c.fillRect(0, 0, w, h);
    c.fillStyle = band; c.fillRect(0, 0, w, h * 0.27);
    c.fillStyle = '#fff6e0'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let s = h * 0.15; c.font = `900 ${s}px "Arial Black", Poppins, sans-serif`;
    const mw = c.measureText(month).width; if (mw > w * 0.88) { s *= (w * 0.88) / mw; c.font = `900 ${s}px "Arial Black", Poppins, sans-serif`; }
    c.fillText(month, w / 2, h * 0.14);
    let ys = h * 0.3; c.font = `900 ${ys}px "Arial Black", Poppins, sans-serif`;
    const yw = c.measureText(String(year)).width; if (yw > w * 0.9) { ys *= (w * 0.9) / yw; c.font = `900 ${ys}px "Arial Black", Poppins, sans-serif`; }
    c.fillStyle = '#26202a'; c.fillText(String(year), w / 2, h * 0.47);
    c.font = `700 ${h * 0.045}px Arial, sans-serif`;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) {
      const d = j * 7 + i + 1, x = w * 0.1 + i * w * 0.133, y = h * 0.69 + j * h * 0.075;
      c.fillStyle = i === 6 ? band : '#26202a'; c.fillText(String(d), x, y);
      if (circle === d) { c.strokeStyle = band; c.lineWidth = 6; c.beginPath(); c.arc(x, y, h * 0.035, 0, TAU); c.stroke(); }
    }
    for (let i = 0; i < 6; i++) { c.fillStyle = '#26202a'; c.beginPath(); c.arc(w * 0.12 + i * w * 0.152, h * 0.025, w * 0.016, 0, TAU); c.fill(); }
  });
}
export function wallCalendar(month, year, { w = 0.5, h = 0.62, band, circle } = {}) {
  const g = new THREE.Group();
  g.add(inked(M(rbox(w + 0.04, h + 0.04, 0.015, 0.006), paint('#3a2a22', { roughness: 0.5 }), { at: [0, 0, 0.0075] }), 0.006));
  g.add(M(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: calendarTex(month, year, { band, circle }), roughness: 0.8 }), { at: [0, 0, 0.017], cast: false }));
  g.add(M(cyl(0.006, 0.03, 6), steel(0.3), { at: [0, h / 2 + 0.04, 0.01], rot: [Math.PI / 2, 0, 0] })); // the nail
  return g;
}
export function tileTex(base = '#d9ecd8', line = '#a9c4ac', seed = 3, repeat = [8, 4]) {
  const r = rng(seed);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = `rgba(255,255,255,${0.08 + r() * 0.14})`; c.fillRect(i * 64 + 4, j * 64 + 4, 40, 18); }
    c.strokeStyle = line; c.lineWidth = 5;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); }
  }, { repeat });
}
export function plasterTex(base = '#e8c890', seed = 1, repeat = [2, 2]) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '40,20,10'},${r() * 0.05})`; c.beginPath(); c.arc(r() * w, r() * h, 10 + r() * 40, 0, 6.3); c.fill(); }
  }, { repeat });
}
export function checkerTex(a = '#efe4c8', b = '#8a3a2a', repeat = [8, 8]) {
  return canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; c.fillRect(0, 0, w / 2, h / 2); c.fillRect(w / 2, h / 2, w / 2, h / 2);
    c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 2; c.strokeRect(0, 0, w / 2, h / 2); c.strokeRect(w / 2, h / 2, w / 2, h / 2);
  }, { repeat });
}
export function brickTex(base = '#b5452c', seed = 1, repeat = [4, 4], mortar = '#e6d3bc') {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = mortar; c.fillRect(0, 0, w, h);
    const bh = 32, bw = 64;
    for (let j = 0; j < h / bh; j++) for (let i = -1; i < w / bw + 1; i++) {
      const x = i * bw + (j % 2 ? bw / 2 : 0), col = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.1);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 3, j * bh + 3, bw - 6, bh - 6);
    }
  }, { repeat });
}
export function cobbleTex(seed = 1, repeat = [12, 12], base = '#8a7c70', gaps = '#3e3630') {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = gaps; c.fillRect(0, 0, w, h);
    const n = 10, s = w / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n + 1; i++) {
      const x = i * s + (j % 2 ? s / 2 : 0) - s / 2, y = j * s, col = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.06, (r() - 0.5) * 0.12, (r() - 0.5) * 0.14);
      c.fillStyle = '#' + col.getHexString(); c.beginPath(); c.ellipse(x + s / 2, y + s / 2, s * 0.44, s * 0.4, r() * 0.5, 0, TAU); c.fill();
    }
  }, { repeat });
}
export { G, M, at, rbox, cyl, lathe, rng, signTex, paint, matte, mapped, metal, brass, steel, glass, glow, canvasTex };
