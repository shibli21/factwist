// Set dressing shared by 001's places: cottages, mill chimneys, fingerposts, the river, boats, ducks, stone walls,
// barracks, sentry box, flag, notice board, a field gun, a drum; the soldiers' uniforms; and floating music notes.
// Video-local (001 only). Everything is geometry and canvas textures made in code.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, plankTex, signTex, rng, scatter } from '@kit/toy/parts.js';
import { stoneTex } from './bridge.js';

// ---- uniforms -----------------------------------------------------------------
// 60th Rifles, 1831: rifle green with red facings and black belts, a bell-topped shako
export const RIFLE = { costume: { kind: 'uniform', cloth: '#2f5d3e', shirt: '#c44140', tie: '#1d1c22', belt: '#1d1c22', ribbons: false }, hat: 'shako', hatOpt: { tuft: '#2f5d3e', plate: '#c3c9cb' } };
export const RIFLE_OFFICER = { costume: { kind: 'uniform', cloth: '#284f37', shirt: '#c44140', tie: '#1d1c22', belt: '#b0283a', ribbons: false }, hat: 'shako', hatOpt: { tuft: '#efe6cf', plate: '#f2b24a' }, moustache: true, hairColor: '#4a3020' };
// a line regiment in red, for the later order
export const REDCOAT = { costume: { kind: 'uniform', cloth: '#c23a33', shirt: '#efe6cf', tie: '#1d1c22', belt: '#efe6cf', ribbons: false }, hat: 'shako', hatOpt: { tuft: '#efe6cf' } };
export const SERGEANT = { costume: { kind: 'uniform', cloth: '#b8332e', shirt: '#efe6cf', tie: '#1d1c22', belt: '#7a1f2a', ribbons: false }, hat: 'shako', hatOpt: { tuft: '#efe6cf' }, moustache: true, hairColor: '#5b3a26' };

// ---- textures -----------------------------------------------------------------
export function dirtTex(seed = 1, repeat = [1, 1], base = '#9a8466') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.16);
      c.fillStyle = '#' + col.getHexString();
      c.beginPath(); c.ellipse(r() * w, r() * h, 2 + r() * 10, 2 + r() * 7, r() * 3, 0, 6.283); c.fill();
    }
    c.strokeStyle = 'rgba(60,45,35,0.16)'; c.lineWidth = 9; // cart ruts
    for (const y of [h * 0.3, h * 0.7]) { c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x * 0.03 + seed) * 6); c.stroke(); }
  }, { repeat });
}
export function brickTex(seed = 1, repeat = [1, 1], base = '#a8543e') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#d9cdb8'; c.fillRect(0, 0, w, h);
    const bh = h / 16, bw = w / 6;
    for (let y = 0; y < 16; y++) for (let x = -1; x < 7; x++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect((x + (y % 2) * 0.5) * bw + 2, y * bh + 2, bw - 4, bh - 4);
    }
  }, { repeat });
}
// rippled water: a bump map whose offset is a function of t (call water.update(t))
export function makeWater(w, d, { color = '#557b93', seed = 1 } = {}) {
  const r = rng(seed);
  const bump = canvasTex(512, 512, (c, W, H) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 520; i++) {
      const x = r() * W, y = r() * H, rx = 10 + r() * 40, ry = 2 + r() * 5, v = r() > 0.5 ? 255 : 0;
      const g = c.createRadialGradient(x, y, 0, x, y, rx);
      g.addColorStop(0, `rgba(${v},${v},${v},0.32)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`);
      c.fillStyle = g; c.save(); c.translate(x, y); c.scale(1, ry / rx); c.beginPath(); c.arc(0, 0, rx, 0, 6.283); c.restore(); c.fill();
    }
  }, { repeat: [w / 9, d / 9], srgb: false });
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.1, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, bumpMap: bump, bumpScale: 1.2, envMapIntensity: 1.6 });
  const mesh = M(new THREE.PlaneGeometry(w, d), mat, { rot: [-Math.PI / 2, 0, 0], cast: false });
  return { mesh, update(t) { bump.offset.set(0.004 * t, -0.03 * t); } };
}

// ---- buildings ----------------------------------------------------------------
// a gable roof prism, ridge along x
function roof(w, d, h, mat) {
  const s = new THREE.Shape();
  s.moveTo(-d / 2, 0); s.lineTo(0, h); s.lineTo(d / 2, 0); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  geo.translate(0, 0, -w / 2);
  geo.rotateY(Math.PI / 2);
  return M(geo, mat);
}
function slateTex(seed, base = '#5a5f6e') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(256, 256, (c, w, h) => {
    for (let y = 0; y < 12; y++) for (let x = -1; x < 9; x++) {
      col.set(base).offsetHSL(0, (r() - 0.5) * 0.06, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect((x + (y % 2) * 0.5) * 32 + 1, y * 22 + 1, 30, 20);
    }
  }, { repeat: [3, 2] });
}
// a two-storey cottage: walls, roof, chimney, door, windows with cream frames. Front faces +z.
export function cottage({ w = 5, d = 4, h = 3.6, wall = '#e6dcc6', roofC = '#6a5a62', door = '#2f5d50', seed = 1, stone = false, lit = false } = {}) {
  const g = new THREE.Group();
  const wallM = stone ? mapped(stoneTex(seed, '#b9ad97', [1.4, 1], 7), 0.9) : matte(wall, 0.9);
  g.add(M(rbox(w, h, d, 0.05), wallM, { at: [0, h / 2, 0] }));
  g.add(roof(w + 0.4, d + 0.5, h * 0.42, mapped(slateTex(seed + 2, roofC), 0.7)).translateY(h));
  g.add(M(rbox(0.6, 1.3, 0.6, 0.03), mapped(stoneTex(seed + 4, '#a1907c', [0.3, 0.4], 3), 0.9), { at: [w * 0.3, h + h * 0.42, 0] }));
  g.add(M(cyl(0.12, 0.25, 10), matte('#8a5a3c', 0.8), { at: [w * 0.3, h + h * 0.42 + 0.75, 0] }));
  const frame = paint('#f1ece0', { roughness: 0.4 }), pane = lit ? glow('#ffcf8a', 1.6) : new THREE.MeshPhysicalMaterial({ color: '#2c3446', roughness: 0.08, clearcoat: 1, envMapIntensity: 2 });
  g.add(M(rbox(0.9, 1.8, 0.1, 0.03), paint(door, { roughness: 0.4 }), { at: [-w * 0.15, 0.9, d / 2 + 0.02] }));
  g.add(M(new THREE.SphereGeometry(0.04, 8, 6), brass(), { at: [-w * 0.15 + 0.3, 0.9, d / 2 + 0.09] }));
  for (const [x, y] of [[w * 0.22, 1.1], [-w * 0.3, 2.6], [w * 0.22, 2.6]]) {
    g.add(M(rbox(0.9, 0.95, 0.08, 0.02), frame, { at: [x, y, d / 2 + 0.01] }));
    g.add(M(new THREE.PlaneGeometry(0.72, 0.78), pane, { at: [x, y, d / 2 + 0.06], cast: false }));
    g.add(M(rbox(0.04, 0.78, 0.04, 0.01), frame, { at: [x, y, d / 2 + 0.07] }), M(rbox(0.72, 0.04, 0.04, 0.01), frame, { at: [x, y, d / 2 + 0.07] }));
    g.add(M(rbox(1.0, 0.08, 0.2, 0.02), frame, { at: [x, y - 0.5, d / 2 + 0.08] }));
  }
  return g;
}
// a mill with a tall brick chimney (Manchester's skyline). The smoke is added by the place.
export function mill({ w = 18, d = 9, h = 9, seed = 1 } = {}) {
  const g = new THREE.Group();
  g.add(M(rbox(w, h, d, 0.08), mapped(brickTex(seed, [w / 3, h / 3]), 0.9), { at: [0, h / 2, 0] }));
  g.add(roof(w + 0.3, d + 0.4, 2.4, mapped(slateTex(seed + 1), 0.7)).translateY(h));
  const pane = glow('#ffd08a', 1.3);
  for (let i = 0; i < Math.floor(w / 2); i++) for (let k = 0; k < 3; k++) g.add(M(new THREE.PlaneGeometry(0.9, 1.3), pane, { at: [-w / 2 + 1.2 + i * 2, 1.6 + k * 2.6, d / 2 + 0.05], cast: false }));
  const ch = M(cyl(0.9, 26, 16, 1.4), mapped(brickTex(seed + 3, [4, 10], '#9c4c3a'), 0.9), { at: [w / 2 + 2, 13, 0] });
  g.add(ch, M(cyl(1.1, 0.8, 16), mapped(stoneTex(seed, '#b9ad97', [1, 0.2], 1), 0.9), { at: [w / 2 + 2, 26, 0] }));
  for (const y of [8, 16, 22]) g.add(M(new THREE.TorusGeometry(1.4 - (y / 26) * 0.5, 0.08, 6, 20), iron(), { at: [w / 2 + 2, y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.userData.top = [w / 2 + 2, 26.6, 0];
  return g;
}
// a fingerpost: arms are [text, angle] (angle 0 points along +x)
export function fingerpost(arms, h = 2.6) {
  const g = G(M(cyl(0.07, h, 10), paint('#f1ece0', { roughness: 0.45 }), { at: [0, h / 2, 0] }), M(new THREE.SphereGeometry(0.1, 12, 8), brass(), { at: [0, h + 0.05, 0] }));
  arms.forEach(([text, ang], i) => {
    const arm = new THREE.Group();
    arm.position.y = h - 0.25 - i * 0.42;
    arm.rotation.y = ang;
    const tex = signTex([text], { w: 512, h: 96, bg: '#f1ece0', fg: '#2a2430', border: null, pad: 0.1 });
    const board = M(rbox(1.5, 0.3, 0.06, 0.02), paint('#f1ece0', { roughness: 0.45 }), { at: [0.8, 0, 0] });
    for (const s of [-1, 1]) board.add(M(new THREE.PlaneGeometry(1.38, 0.26), mapped(tex, 0.6), { at: [0, 0, s * 0.032], rot: [0, s < 0 ? Math.PI : 0, 0], cast: false }));
    arm.add(board);
    const tip = new THREE.Shape(); tip.moveTo(0, -0.15); tip.lineTo(0.2, 0); tip.lineTo(0, 0.15); tip.closePath();
    const tg = new THREE.ExtrudeGeometry(tip, { depth: 0.06, bevelEnabled: false }); tg.translate(0, 0, -0.03);
    arm.add(M(tg, paint('#f1ece0', { roughness: 0.45 }), { at: [1.55, 0, 0] }));
    g.add(arm);
  });
  return g;
}
export function milestone(text) {
  const g = new THREE.Group();
  g.add(M(rbox(0.5, 0.8, 0.3, 0.12), matte('#d8d2c4', 0.85), { at: [0, 0.4, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.42, 0.5), mapped(signTex(text, { w: 256, h: 300, bg: '#d8d2c4', fg: '#2a2430', border: null }), 0.8), { at: [0, 0.45, 0.152], cast: false }));
  return g;
}
// dry-stone wall from a to b (on the ground)
export function stoneWall(a, b, h = 0.8, seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ang = Math.atan2(-dz, dx);
  const mats = ['#a39d92', '#b3ab9c', '#8f8a82', '#c0b7a6'].map((c) => matte(c, 0.95));
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const n = Math.floor(L / 0.4);
  const wall = scatter(geo, matte('#ffffff', 0.95), n * 4, (i, o) => {
    const k = Math.floor(i / 4), row = i % 4, x = (k + (row % 2) * 0.5) * 0.4 - L / 2;
    if (Math.abs(x) > L / 2) return false;
    o.position.set(x, 0.12 + row * (h / 4), (r() - 0.5) * 0.06);
    o.rotation.set(r() * 3, r() * 3, r() * 3);
    o.scale.set(0.22 + r() * 0.06, 0.12 + r() * 0.04, 0.2 + r() * 0.05);
  }, { cast: true, colors: ['#a39d92', '#b3ab9c', '#8f8a82', '#c0b7a6'] });
  void mats;
  g.add(wall);
  g.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2);
  g.rotation.y = ang;
  return g;
}
// clinker rowing boat, bow toward +x
export function rowboat(color = '#2f6f8a') {
  const g = new THREE.Group();
  const hull = M(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), paint(color, { roughness: 0.3, side: THREE.DoubleSide }), { scale: [1.8, 0.5, 0.65] });
  g.add(hull, M(new THREE.TorusGeometry(1, 0.04, 6, 32), paint('#f1ece0', { roughness: 0.4 }), { rot: [Math.PI / 2, 0, 0], scale: [1.8, 0.65, 1] }));
  for (const x of [-0.6, 0.4]) g.add(M(rbox(0.25, 0.05, 1.1, 0.01), mapped(plankTex('#a8865a', 4, 2), 0.8), { at: [x, -0.12, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.025, 2.2, 6), matte('#b08a52', 0.8), { at: [0, 0.05, s * 0.5], rot: [0, 0, Math.PI / 2 - 0.15] }));
  return g;
}
export function duck(seed = 1) {
  const g = new THREE.Group();
  g.add(M(new THREE.SphereGeometry(0.16, 14, 10), paint('#e9e2cf', { roughness: 0.3 }), { scale: [1.3, 0.75, 0.9] }));
  g.add(M(new THREE.SphereGeometry(0.09, 12, 8), paint(seed % 2 ? '#2e6f4a' : '#7a5a3c', { roughness: 0.3 }), { at: [0.16, 0.13, 0] }));
  g.add(M(new THREE.ConeGeometry(0.035, 0.1, 8), paint('#f0a23a'), { at: [0.27, 0.12, 0], rot: [0, 0, -Math.PI / 2] }));
  return g;
}
// reed clumps along a line at the water's edge
export function reeds(a, b, n = 60, seed = 1) {
  const r = rng(seed);
  const geo = new THREE.ConeGeometry(0.018, 1, 4);
  geo.translate(0, 0.5, 0);
  return scatter(geo, new THREE.MeshStandardMaterial({ roughness: 0.9 }), n * 6, (i, o) => {
    const k = Math.floor(i / 6), u = (k + r() * 0.8) / n;
    o.position.set(a[0] + (b[0] - a[0]) * u + (r() - 0.5) * 0.5, a[1], a[2] + (b[2] - a[2]) * u + (r() - 0.5) * 0.6);
    o.rotation.set((r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4);
    o.scale.set(1, 0.6 + r() * 0.9, 1);
  }, { cast: false, colors: ['#7d8f4a', '#9aa456', '#6a7d42', '#b4a660'] });
}
export function haystack() {
  return G(M(new THREE.SphereGeometry(1.2, 18, 12), matte('#d9b45a', 0.95), { at: [0, 0.6, 0], scale: [1, 1.15, 1] }), M(new THREE.ConeGeometry(0.4, 0.5, 12), matte('#c9a24a', 0.95), { at: [0, 1.95, 0] }));
}
export function cart(color = '#2f6f8a') {
  const g = new THREE.Group();
  g.add(M(rbox(2.2, 0.12, 1.2, 0.02), mapped(plankTex('#a8865a', 6, 4), 0.85), { at: [0, 0.75, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(2.2, 0.35, 0.06, 0.02), paint(color, { roughness: 0.4 }), { at: [0, 0.97, s * 0.6] }));
  for (const s of [-1, 1]) {
    const wheel = G(M(new THREE.TorusGeometry(0.55, 0.05, 8, 24), matte('#5a3e2a', 0.8)), M(cyl(0.09, 0.14, 10), brass(), { rot: [Math.PI / 2, 0, 0] }));
    for (let k = 0; k < 6; k++) wheel.add(M(rbox(0.04, 1.05, 0.04, 0.01), matte('#7a5a3c', 0.8), { rot: [0, 0, (k / 6) * Math.PI] }));
    wheel.position.set(0, 0.55, s * 0.72);
    g.add(wheel);
  }
  for (const s of [-1, 1]) g.add(M(cyl(0.035, 2.0, 8), matte('#7a5a3c', 0.8), { at: [1.9, 0.62, s * 0.4], rot: [0, 0, Math.PI / 2 + 0.25] }));
  return g;
}
// a long barracks block, front toward +z
export function barracks({ w = 30, d = 8, h = 7.5, seed = 1 } = {}) {
  const g = new THREE.Group();
  g.add(M(rbox(w, h, d, 0.06), mapped(brickTex(seed, [w / 3, h / 3]), 0.9), { at: [0, h / 2, 0] }));
  g.add(M(rbox(w + 0.3, 0.35, d + 0.3, 0.04), mapped(stoneTex(seed, '#d4c9b4', [w / 4, 0.2], 1), 0.85), { at: [0, h, 0] }));
  g.add(roof(w + 0.4, d + 0.6, 2.2, mapped(slateTex(seed + 2), 0.7)).translateY(h + 0.15));
  const frame = paint('#f1ece0', { roughness: 0.4 }), pane = new THREE.MeshPhysicalMaterial({ color: '#2c3446', roughness: 0.08, clearcoat: 1, envMapIntensity: 2 });
  for (let i = 0; i < Math.floor(w / 2.5); i++) for (let k = 0; k < 2; k++) {
    const x = -w / 2 + 1.6 + i * 2.5, y = 1.8 + k * 3.2;
    g.add(M(rbox(1.0, 1.6, 0.08, 0.02), frame, { at: [x, y, d / 2 + 0.01] }), M(new THREE.PlaneGeometry(0.82, 1.42), pane, { at: [x, y, d / 2 + 0.06], cast: false }));
  }
  return g;
}
export function sentryBox() {
  const g = new THREE.Group(), red = paint('#c23a33', { roughness: 0.35 }), cream = paint('#f1ece0', { roughness: 0.35 });
  for (let i = 0; i < 6; i++) g.add(M(rbox(1.1, 0.36, 1.0, 0.02), i % 2 ? red : cream, { at: [0, 0.18 + i * 0.36, -0.05] }));
  g.add(M(new THREE.PlaneGeometry(0.8, 1.9), matte('#1a1622', 1), { at: [0, 1.05, 0.46], cast: false }));
  g.add(M(new THREE.ConeGeometry(0.9, 0.7, 4), paint('#24345e', { roughness: 0.4 }), { at: [0, 2.5, -0.05], rot: [0, Math.PI / 4, 0] }));
  g.add(M(new THREE.SphereGeometry(0.08, 10, 8), brass(), { at: [0, 2.9, -0.05] }));
  return g;
}
// a flagpole with the 1801 Union Flag; the cloth ripples as a function of t (flag.update(t))
export function flagpole(h = 9) {
  const g = G(M(cyl(0.07, h, 10, 0.05), paint('#f1ece0', { roughness: 0.4 }), { at: [0, h / 2, 0] }), M(new THREE.SphereGeometry(0.12, 12, 8), brass(), { at: [0, h + 0.08, 0] }));
  const tex = canvasTex(512, 256, (c, w, hh) => {
    c.fillStyle = '#1f3b7a'; c.fillRect(0, 0, w, hh);
    const X = (lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, hh); c.moveTo(w, 0); c.lineTo(0, hh); c.stroke(); };
    X(52, '#f4f1ea'); X(18, '#c8242f');
    c.fillStyle = '#f4f1ea'; c.fillRect(w / 2 - 44, 0, 88, hh); c.fillRect(0, hh / 2 - 44, w, 88);
    c.fillStyle = '#c8242f'; c.fillRect(w / 2 - 26, 0, 52, hh); c.fillRect(0, hh / 2 - 26, w, 52);
  });
  const geo = new THREE.PlaneGeometry(2.4, 1.2, 24, 6);
  geo.translate(1.2, 0, 0);
  const base = geo.attributes.position.array.slice();
  const cloth = M(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, side: THREE.DoubleSide }), { at: [0.07, h - 0.7, 0] });
  g.add(cloth);
  return {
    g,
    update(t) {
      const p = geo.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) {
        const x = base[i];
        p[i + 2] = 0.18 * (x / 2.4) * Math.sin(x * 2.6 - t * 6.5) + 0.05 * Math.sin(base[i + 1] * 3 + t * 4);
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}
// a notice board on two posts; lines are its text
export function noticeBoard(lines, { w = 1.8, h = 1.3 } = {}) {
  const g = new THREE.Group(), wood = matte('#6a4a32', 0.8);
  for (const s of [-1, 1]) g.add(M(rbox(0.12, 2.6, 0.12, 0.02), wood, { at: [s * (w / 2 + 0.02), 1.3, 0] }));
  g.add(M(rbox(w + 0.3, h + 0.2, 0.08, 0.02), paint('#24345e', { roughness: 0.45 }), { at: [0, 1.75, 0] }));
  g.add(M(new THREE.PlaneGeometry(w, h), mapped(signTex(lines, { w: 640, h: 460, bg: '#f4eedd', fg: '#24202a', border: '#b0283a', pad: 0.1 }), 0.75), { at: [0, 1.75, 0.045], cast: false }));
  g.add(M(new THREE.ConeGeometry(1.4, 0.35, 4, 1), paint('#24345e', { roughness: 0.45 }), { at: [0, 2.62, 0], rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.25] }));
  for (const [x, y] of [[-w / 2 + 0.08, 1.75 + h / 2 - 0.08], [w / 2 - 0.08, 1.75 + h / 2 - 0.08]]) g.add(M(new THREE.SphereGeometry(0.03, 8, 6), brass(), { at: [x, y, 0.06] }));
  return g;
}
// a small field gun: barrel, carriage, two wheels with brass hubs
export function fieldGun() {
  const g = new THREE.Group();
  g.add(M(lathe([[0.17, 0], [0.19, 0.08], [0.15, 0.2], [0.13, 1.6], [0.15, 1.7], [0.12, 1.75], [0.0, 1.75]], 20), metal('#3a3d36', 0.3), { at: [0.2, 0.85, 0], rot: [0, 0, -Math.PI / 2 + 0.08] }));
  g.add(M(rbox(1.8, 0.2, 0.42, 0.03), paint('#4a5a3a', { roughness: 0.45 }), { at: [-0.5, 0.55, 0], rot: [0, 0, 0.32] }));
  for (const s of [-1, 1]) {
    const wheel = G(M(new THREE.TorusGeometry(0.55, 0.05, 8, 24), paint('#4a5a3a', { roughness: 0.45 })), M(cyl(0.1, 0.16, 12), brass(), { rot: [Math.PI / 2, 0, 0] }));
    for (let k = 0; k < 6; k++) wheel.add(M(rbox(0.04, 1.05, 0.04, 0.01), paint('#4a5a3a', { roughness: 0.45 }), { rot: [0, 0, (k / 6) * Math.PI] }));
    wheel.position.set(0.1, 0.56, s * 0.42);
    g.add(wheel);
  }
  return g;
}
const metal = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0.9 });
// a regimental drum on its side
export function drumKit() {
  const g = new THREE.Group();
  g.add(M(cyl(0.3, 0.42, 24), paint('#24345e', { roughness: 0.3 }), { at: [0, 0.3, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const z of [-0.21, 0.21]) g.add(M(new THREE.TorusGeometry(0.31, 0.03, 8, 24), paint('#c23a33', { roughness: 0.35 }), { at: [0, 0.3, z] }));
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.add(M(cyl(0.008, 0.44, 4), matte('#efe6cf', 0.8), { at: [Math.cos(a) * 0.305, 0.3 + Math.sin(a) * 0.305, 0], rot: [Math.PI / 2, 0, 0] })); }
  g.add(M(new THREE.SphereGeometry(0.1, 12, 8), brass(), { at: [0, 0.3, 0.2], scale: [1, 1, 0.2] }));
  return g;
}

// ---- music notes: little ink notes that rise and sway from a moving point --------------------
let _note;
const noteTex = () => (_note ||= canvasTex(128, 128, (c) => {
  c.clearRect(0, 0, 128, 128);
  c.font = '900 104px "Segoe UI Symbol", "Arial Unicode MS", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 12; c.strokeStyle = '#fbf7ee'; c.strokeText('♪', 64, 70);
  c.fillStyle = '#130c10'; c.fillText('♪', 64, 70);
}));
// emitters: [{ at: (t) => [x,y,z], from, to, every }]
export function musicNotes(emitters, { life = 1.4, size = 0.22, rise = 0.55 } = {}) {
  const g = new THREE.Group(), pool = [];
  const mat = new THREE.SpriteMaterial({ map: noteTex(), transparent: true, depthWrite: false });
  const births = [];
  emitters.forEach((e, k) => { for (let b = e.from; b <= e.to; b += e.every || 0.45) births.push({ e, b, k, i: births.length }); });
  for (let i = 0; i < births.length; i++) { const s = new THREE.Sprite(mat.clone()); s.visible = false; g.add(s); pool.push(s); }
  return {
    g,
    update(t) {
      births.forEach((n, i) => {
        const s = pool[i], age = t - n.b;
        s.visible = age >= 0 && age < life;
        if (!s.visible) return;
        const p = n.e.at(n.b), u = age / life;
        s.position.set(p[0] + 0.12 * Math.sin(age * 5 + i), p[1] + 0.2 + rise * age, p[2] + 0.1 * Math.cos(age * 4 + i));
        s.material.opacity = Math.min(1, u / 0.12) * (1 - u * u);
        s.material.rotation = 0.3 * Math.sin(age * 6 + i);
        s.scale.setScalar(size * (0.7 + 0.3 * Math.min(1, u / 0.2)));
      });
    },
  };
}
