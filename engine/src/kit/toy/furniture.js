// "Glossy toy" look, part 7: furniture and room dressing for interiors. Varnished wood, leather, brass fittings, paper
// with typed lines, books, lamps, a window unit with a city behind it. Everything is geometry and canvas textures made
// in code. Sizes are toy scale: a stickman is 1.64 m tall with a 0.6 m head, a desk top is 0.85 m, a chair seat 0.55 m.
// Every builder returns a group standing on y = 0 with its front toward +z, unless it says otherwise.
import * as THREE from 'three';
import { paint, metal, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from './mat.js';
import { M, G, at, lathe, pipe, rbox, cyl, scatter, rng } from './parts.js';

const TAU = Math.PI * 2;
const cache = new Map();
const memo = (k, f) => {
  if (!cache.has(k)) cache.set(k, f());
  return cache.get(k);
};
const hx = (c) => '#' + c.getHexString();
const shade = (base, l, s = 0) => hx(new THREE.Color(base).offsetHSL(0, s, l));
export const TYPE = '"Courier New", Courier, monospace';
export const HEAVY = 'Archivo Black, "Arial Black", Impact, sans-serif';
export const CHALK = '"Segoe Print", "Comic Sans MS", "Segoe Script", cursive';

// ---- textures and materials ---------------------------------------------------
// Veneer: long grain streaks running along u.
export function woodTex(base = '#6e4127', seed = 1, repeat = [1, 1]) {
  return memo(`woodTex|${base}|${seed}|${repeat}`, () => {
    const r = rng(seed), col = new THREE.Color();
    return canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 110; i++) {
        col.set(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.1, (r() - 0.5) * 0.13);
        c.strokeStyle = hx(col);
        c.globalAlpha = 0.25 + r() * 0.45;
        c.lineWidth = 1 + r() * 6;
        const y = r() * h, a = (r() - 0.5) * 22;
        c.beginPath();
        c.moveTo(-4, y);
        c.bezierCurveTo(w * 0.3, y + a, w * 0.7, y - a, w + 4, y + (r() - 0.5) * 8);
        c.stroke();
      }
      c.globalAlpha = 1;
    }, { repeat });
  });
}
// Varnished wood: grain under a soft clear coat.
export const wood = (base = '#6e4127', seed = 1, rough = 0.42, coat = 0.55) => memo(`wood|${base}|${seed}|${rough}|${coat}`, () => new THREE.MeshPhysicalMaterial({ map: woodTex(base, seed), roughness: rough, metalness: 0, clearcoat: coat, clearcoatRoughness: 0.22 }));
export const WALNUT = '#6a3c24', OAK = '#9a6a3c', PINE = '#b98a55', EBONY = '#2a2026';

// Leather or cloth with a little mottling and an optional gold tooling line.
export function leatherTex(base = '#2f4a3b', seed = 1, line = null) {
  return memo(`leather|${base}|${seed}|${line}`, () => {
    const r = rng(seed);
    return canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        c.fillStyle = `rgba(${r() < 0.5 ? '255,240,210' : '10,6,10'},${0.02 + r() * 0.05})`;
        c.beginPath();
        c.ellipse(r() * w, r() * h, 2 + r() * 14, 2 + r() * 9, r() * 3, 0, TAU);
        c.fill();
      }
      if (line) {
        c.strokeStyle = line;
        c.lineWidth = 5;
        c.strokeRect(22, 22, w - 44, h - 44);
        c.lineWidth = 2;
        c.strokeRect(34, 34, w - 68, h - 68);
      }
    });
  });
}
// Basket-weave parquet. One tile is `m` metres across.
export function parquetTex(base = '#a56c38', seed = 1) {
  return memo(`parquet|${base}|${seed}`, () => {
    const r = rng(seed), col = new THREE.Color();
    return canvasTex(1024, 1024, (c, w) => {
      const n = 4, s = w / n, strips = 5, sw = s / strips;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const horiz = (i + j) % 2 === 0;
        for (let k = 0; k < strips; k++) {
          col.set(base).offsetHSL((r() - 0.5) * 0.025, (r() - 0.5) * 0.1, (r() - 0.5) * 0.11);
          c.fillStyle = hx(col);
          const x = i * s + (horiz ? 0 : k * sw), y = j * s + (horiz ? k * sw : 0), ww = horiz ? s : sw, hh = horiz ? sw : s;
          c.fillRect(x, y, ww, hh);
          c.strokeStyle = 'rgba(50,26,14,0.2)';
          c.lineWidth = 1.2;
          for (let q = 0; q < 5; q++) { // grain along the strip
            const o = r();
            c.beginPath();
            if (horiz) { c.moveTo(x, y + o * hh); c.lineTo(x + ww, y + o * hh + (r() - 0.5) * 6); } else { c.moveTo(x + o * ww, y); c.lineTo(x + o * ww + (r() - 0.5) * 6, y + hh); }
            c.stroke();
          }
          c.strokeStyle = 'rgba(38,18,12,0.55)';
          c.lineWidth = 2.2;
          c.strokeRect(x, y, ww, hh);
        }
      }
    }, { repeat: [1, 1] });
  });
}
// A sheet of typed paper. head: big typed lines; sub: a small line under them; the rest is word-length strokes.
export function typedTex({ seed = 1, head = null, sub = null, lines = 17, paper = '#efe8d6', inkc = '#3b3542', w = 384, h = 512, headSize = 0.075 } = {}) {
  const r = rng(seed);
  return canvasTex(w, h, (c) => {
    c.fillStyle = paper;
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(120,96,60,0.06)';
    for (let i = 0; i < 40; i++) c.fillRect(r() * w, r() * h, 20 + r() * 80, 2 + r() * 10);
    let y = h * 0.09;
    c.fillStyle = inkc;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (head) {
      for (const t of head) {
        let size = h * headSize;
        c.font = `bold ${size}px ${TYPE}`;
        const tw = c.measureText(t).width;
        if (tw > w * 0.86) { size *= (w * 0.86) / tw; c.font = `bold ${size}px ${TYPE}`; }
        y += h * headSize * 0.62;
        c.fillText(t, w / 2, y);
        y += h * headSize * 0.62;
      }
      c.fillRect(w * 0.2, y + 2, w * 0.6, 3);
      y += h * 0.035;
    }
    if (sub) {
      c.font = `bold ${h * 0.05}px ${TYPE}`;
      y += h * 0.035;
      c.fillText(sub, w / 2, y);
      y += h * 0.06;
    }
    const lh = (h * 0.93 - y) / lines;
    c.globalAlpha = 0.78;
    for (let i = 0; i < lines; i++) {
      let x = w * 0.1 + (r() < 0.18 ? w * 0.07 : 0);
      const end = w * (r() < 0.2 ? 0.45 + r() * 0.3 : 0.9);
      while (x < end) {
        const ww = 8 + r() * 30;
        c.fillRect(x, y + i * lh, Math.min(ww, end - x), Math.max(2.2, lh * 0.3));
        x += ww + 7;
      }
    }
    c.globalAlpha = 1;
  });
}
// A small enamel or card label. lines: ['IN'] or [{ t, size, color }]
export function labelTex(lines, { w = 256, h = 128, bg = '#efe6d0', fg = '#2a2430', font = HEAVY, border = null, pad = 0.14 } = {}) {
  return canvasTex(w, h, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    if (border) { c.strokeStyle = border; c.lineWidth = Math.max(3, h * 0.04); c.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1); }
    const L = lines.map((l) => (typeof l === 'string' ? { t: l } : l));
    const rowH = (h * (1 - pad * 2)) / L.length;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    L.forEach((l, i) => {
      let size = (l.size || 0.8) * rowH;
      c.font = `${l.weight || ''} ${size}px ${l.font || font}`;
      const tw = c.measureText(l.t).width, maxW = w * (1 - pad * 1.5);
      if (tw > maxW) { size *= maxW / tw; c.font = `${l.weight || ''} ${size}px ${l.font || font}`; }
      c.fillStyle = l.color || fg;
      c.fillText(l.t, w / 2, h * pad + rowH * (i + 0.5) + size * 0.04);
    });
  });
}

// Soft dark patch under furniture (the stage has one shadow-casting light; this stands in for contact shade).
export function blob(w, d, { y = 0.004, opacity = 0.42, box = true } = {}) {
  const t = memo('blob' + box, () => canvasTex(128, 128, (c, W, H) => {
    c.fillStyle = '#000';
    c.fillRect(0, 0, W, H);
    if (box) {
      c.shadowColor = '#fff';
      c.shadowBlur = 22;
      c.fillStyle = '#fff';
      for (let i = 0; i < 3; i++) c.fillRect(34, 34, W - 68, H - 68);
    } else {
      const g = c.createRadialGradient(64, 64, 2, 64, 64, 62);
      g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#bbb'); g.addColorStop(1, '#000');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    }
  }, { srgb: false }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: '#170d10', alphaMap: t, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  m.renderOrder = 2;
  return m;
}
// A flat picture on a surface (label, page, plate). Faces +z; `flat` lays it face up with its top toward -z.
export function card(tex, w, h, { rough = 0.8, flat = false, cast = false, double = false, emissive = 0 } = {}) {
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: rough, metalness: 0, side: double ? THREE.DoubleSide : THREE.FrontSide });
  if (emissive) { mat.emissive = new THREE.Color('#ffffff'); mat.emissiveMap = tex; mat.emissiveIntensity = emissive; }
  const m = M(new THREE.PlaneGeometry(w, h), mat, { cast });
  if (flat) m.rotation.x = -Math.PI / 2;
  return m;
}

// ---- paper ---------------------------------------------------------------------
// One loose sheet lying face up (top of the text toward -z). Double sided so it can fly.
export function sheet(tex, w = 0.32, d = 0.42) {
  const m = card(tex, w, d, { flat: false, cast: true, double: true, rough: 0.75 });
  m.geometry = m.geometry.clone().rotateX(-Math.PI / 2);
  return m;
}
// A pile of paper with a typed top sheet and a few sheets askew.
export function paperStack({ w = 0.32, d = 0.42, h = 0.08, seed = 1, top = null, color = '#e9e1cd', askew = 3 } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const sides = memo('paperSide', () => canvasTex(64, 64, (c, W, H) => {
    c.fillStyle = '#e4dcc8';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(90,76,60,0.35)';
    c.lineWidth = 1;
    for (let y = 1; y < H; y += 3) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y + 0.6); c.stroke(); }
  }));
  g.add(M(new THREE.BoxGeometry(w, h, d), [mapped(sides, 0.85), mapped(sides, 0.85), matte(color, 0.85), matte(color, 0.85), mapped(sides, 0.85), mapped(sides, 0.85)], { at: [0, h / 2, 0] }));
  for (let i = 0; i < askew; i++) g.add(M(new THREE.BoxGeometry(w, 0.004, d), matte(i % 2 ? '#f1ead8' : '#e6dec8', 0.85), { at: [(r() - 0.5) * 0.03, h * (0.25 + (0.7 * i) / askew), (r() - 0.5) * 0.03], rot: [0, (r() - 0.5) * 0.3, 0] }));
  const t = sheet(top || typedTex({ seed: seed + 40 }), w, d);
  t.position.y = h + 0.003;
  t.rotation.y = (r() - 0.5) * 0.12;
  g.add(t);
  g.userData.top = t;
  return g;
}
export function crumple(r0 = 0.05, seed = 1) {
  const r = rng(seed), geo = new THREE.IcosahedronGeometry(r0, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 0.78 + r() * 0.36;
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
  }
  geo.computeVertexNormals();
  return M(geo, new THREE.MeshStandardMaterial({ color: '#ece5d2', roughness: 0.85, flatShading: true }));
}

// ---- desk and chairs -----------------------------------------------------------
// A drawer pull: a brass bar on two posts over a small back plate.
export function pull(w = 0.14) {
  const g = G(M(rbox(w * 1.25, 0.034, 0.006, 0.003, 1), brass(0.3), { at: [0, 0, 0.003], cast: false }));
  g.add(M(cyl(0.009, w, 8), brass(0.18), { at: [0, 0, 0.03], rot: [0, 0, Math.PI / 2], cast: false }));
  for (const s of [-1, 1]) g.add(M(cyl(0.007, 0.03, 8), brass(0.2), { at: [s * w * 0.42, 0, 0.017], rot: [Math.PI / 2, 0, 0], cast: false }));
  return g;
}
// Partner's desk: two pedestals of drawers (on both faces), a centre drawer, a leather top with a gold line.
// userData: { top (y of the writing surface), w, d }
export function desk({ w = 1.9, d = 1.0, h = 0.85, base = WALNUT, leather = '#2f4a3b', seed = 3 } = {}) {
  const g = new THREE.Group(), wd = wood(base, seed), wl = wood(shade(base, 0.035), seed + 1), dark = wood(shade(base, -0.07), seed + 2);
  const topT = 0.06, ped = w * 0.3, pedH = h - topT - 0.07, pd = d - 0.1;
  g.add(M(rbox(w, topT, d, 0.018), wd, { at: [0, h - topT / 2, 0] }));
  g.add(M(rbox(w - 0.05, 0.022, d - 0.05, 0.01), dark, { at: [0, h - topT - 0.011, 0] })); // moulding under the top
  const lt = card(leatherTex(leather, seed, '#c9a24a'), w - 0.22, d - 0.2, { flat: true, rough: 0.5 });
  lt.position.y = h + 0.0015;
  lt.receiveShadow = true;
  g.add(lt);
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - ped / 2 - 0.04);
    g.add(M(rbox(ped, pedH, pd, 0.012), wd, { at: [x, 0.07 + pedH / 2, 0] }));
    g.add(M(rbox(ped + 0.03, 0.07, pd + 0.03, 0.01), dark, { at: [x, 0.035, 0] }));
    for (const f of [-1, 1]) { // three drawers on each face
      const n = 3, dh = (pedH - 0.05) / n;
      for (let i = 0; i < n; i++) {
        const y = 0.07 + 0.025 + dh * (i + 0.5);
        g.add(M(rbox(ped - 0.06, dh - 0.022, 0.024, 0.008), wl, { at: [x, y, f * (pd / 2 + 0.006)] }));
        const p = pull(0.13);
        p.position.set(x, y, f * (pd / 2 + 0.018));
        p.rotation.y = f > 0 ? 0 : Math.PI;
        g.add(p);
      }
    }
  }
  // centre: a shallow drawer under the top on each face, and a panel set back between the pedestals
  const cw = w - 2 * ped - 0.08;
  for (const f of [-1, 1]) {
    g.add(M(rbox(cw - 0.03, 0.1, 0.024, 0.008), wl, { at: [0, h - topT - 0.08, f * (pd / 2 - 0.02)] }));
    const p = pull(0.16);
    p.position.set(0, h - topT - 0.08, f * (pd / 2 - 0.008));
    p.rotation.y = f > 0 ? 0 : Math.PI;
    g.add(p);
    g.add(M(cyl(0.012, 0.004, 12), brass(0.25), { at: [0, h - topT - 0.045, f * (pd / 2 - 0.006)], rot: [Math.PI / 2, 0, 0], cast: false })); // keyhole
  }
  g.add(M(rbox(cw + 0.02, pedH * 0.62, 0.03, 0.006), dark, { at: [0, h - topT - 0.03 - pedH * 0.31, pd * 0.18] }));
  g.add(blob(w + 0.5, d + 0.5, { opacity: 0.5 }));
  g.userData = { top: h, w, d };
  return g;
}
// Banker's swivel chair: saddle seat, bent back rail on spindles, arms, a steel post on four legs with brass casters.
export function swivelChair({ seat = 0.55, base = OAK, pad = '#2f4a3b' } = {}) {
  const g = new THREE.Group(), wd = wood(base, 21);
  g.add(M(rbox(0.5, 0.05, 0.48, 0.022), wd, { at: [0, seat - 0.03, 0] }));
  g.add(M(rbox(0.42, 0.03, 0.4, 0.014), mapped(leatherTex(pad, 3), 0.55), { at: [0, seat + 0.004, 0.01] }));
  const rail = new THREE.TorusGeometry(0.27, 0.028, 8, 20, Math.PI * 1.02);
  rail.rotateX(Math.PI / 2);
  rail.rotateY(Math.PI * 0.01); // the arc opens toward +z: the sitter faces +z
  g.add(M(rail, wd, { at: [0, seat + 0.46, 0.0], rot: [0, Math.PI, 0] }));
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (0.06 + (0.88 * i) / 5);
    g.add(M(cyl(0.011, 0.44, 8), wd, { at: [Math.cos(a) * 0.255, seat + 0.23, -Math.sin(a) * 0.255] }));
  }
  for (const s of [-1, 1]) g.add(M(rbox(0.045, 0.03, 0.3, 0.012), wd, { at: [s * 0.27, seat + 0.25, 0.13] }), M(cyl(0.012, 0.25, 8), wd, { at: [s * 0.27, seat + 0.12, 0.25] }));
  g.add(M(cyl(0.03, seat - 0.2, 12), steel(0.3), { at: [0, (seat - 0.2) / 2 + 0.13, 0] }));
  g.add(M(cyl(0.05, 0.06, 14), iron(), { at: [0, seat - 0.09, 0] }));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4, cx = Math.cos(a) * 0.27, cz = Math.sin(a) * 0.27;
    g.add(M(pipe([[0, 0.2, 0], [cx * 0.5, 0.15, cz * 0.5], [cx, 0.075, cz]], 0.022, 8, 12), wd));
    g.add(M(new THREE.SphereGeometry(0.035, 12, 8), brass(0.25), { at: [cx, 0.035, cz] }));
  }
  g.add(blob(0.8, 0.8, { opacity: 0.4, box: false }));
  return g;
}
// Visitor's chair: four legs, leather seat, slatted back.
export function sideChair({ seat = 0.52, base = WALNUT, pad = '#7a3b34' } = {}) {
  const g = new THREE.Group(), wd = wood(base, 31);
  g.add(M(rbox(0.46, 0.05, 0.44, 0.015), wd, { at: [0, seat - 0.03, 0] }));
  g.add(M(rbox(0.4, 0.035, 0.38, 0.016), mapped(leatherTex(pad, 5), 0.5), { at: [0, seat + 0.006, 0] }));
  for (const x of [-1, 1]) {
    g.add(M(rbox(0.045, seat - 0.05, 0.045, 0.01), wd, { at: [x * 0.2, (seat - 0.05) / 2, 0.19] }));
    g.add(M(rbox(0.045, 1.02, 0.045, 0.01), wd, { at: [x * 0.2, 0.51, -0.2], rot: [-0.06, 0, 0] }));
    g.add(M(rbox(0.03, 0.03, 0.36, 0.008), wd, { at: [x * 0.2, 0.2, 0] }));
  }
  g.add(M(rbox(0.44, 0.09, 0.035, 0.012), wd, { at: [0, 0.97, -0.225] }));
  g.add(M(rbox(0.4, 0.04, 0.03, 0.01), wd, { at: [0, 0.64, -0.21] }));
  for (const x of [-0.11, 0, 0.11]) g.add(M(rbox(0.05, 0.3, 0.018, 0.006), wd, { at: [x, 0.8, -0.218] }));
  g.add(blob(0.7, 0.7, { opacity: 0.36 }));
  return g;
}

// ---- things on a desk (origin on the desk surface) ---------------------------------
// Banker's lamp: brass base and stem, a green glass trough shade that glows, a bright bulb under it, a pull chain.
// userData.bulb = local position of the bulb (put a PointLight there).
export function bankersLamp({ green = '#0f8048', lit = true } = {}) {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [0.105, 0], [0.11, 0.012], [0.085, 0.024], [0.04, 0.034], [0.022, 0.05], [0, 0.05]], 28), brass(0.2), { scale: [1.25, 1, 0.8] }));
  g.add(M(pipe([[0, 0.04, 0], [0, 0.2, -0.01], [0, 0.3, -0.03], [0, 0.345, 0.0]], 0.012, 10, 24), brass(0.18)));
  g.add(M(new THREE.SphereGeometry(0.02, 12, 8), brass(0.15), { at: [0, 0.2, -0.01] }));
  const L = 0.32, R = 0.085;
  const shadeMat = new THREE.MeshPhysicalMaterial({ color: green, roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide, emissive: new THREE.Color('#18a05a'), emissiveIntensity: lit ? 0.42 : 0, envMapIntensity: 1.6 });
  const trough = new THREE.CylinderGeometry(R, R, L, 28, 1, true, 0, Math.PI);
  trough.rotateZ(Math.PI / 2); // axis along x, opening downward
  const sh = new THREE.Group();
  sh.add(M(trough, shadeMat, { cast: false }));
  for (const s of [-1, 1]) {
    const cap = new THREE.CircleGeometry(R, 20, 0, Math.PI);
    sh.add(M(cap, shadeMat, { at: [s * L / 2, 0, 0], rot: [0, s * Math.PI / 2, 0], cast: false }));
    sh.add(M(new THREE.SphereGeometry(0.016, 10, 8), brass(0.15), { at: [s * (L / 2 + 0.012), 0.02, 0] }));
  }
  sh.add(M(rbox(L + 0.012, 0.012, 0.02, 0.005, 1), brass(0.2), { at: [0, R + 0.002, 0], cast: false }));
  const bulb = new THREE.CapsuleGeometry(0.022, L * 0.5, 4, 10);
  bulb.rotateZ(Math.PI / 2);
  sh.add(M(bulb, lit ? glow('#ffe6b0', 4.5) : matte('#efe9d8', 0.3), { at: [0, 0.03, 0], cast: false }));
  sh.position.set(0, 0.36, 0.02);
  sh.rotation.x = 0.22; // tipped toward the sitter's page
  g.add(sh);
  g.add(M(pipe([[0.06, 0.34, 0.06], [0.062, 0.26, 0.065], [0.06, 0.2, 0.06]], 0.0035, 5, 8), brass(0.3), { cast: false }));
  g.add(M(new THREE.SphereGeometry(0.011, 8, 6), brass(0.2), { at: [0.06, 0.195, 0.06], cast: false }));
  g.userData.bulb = new THREE.Vector3(0, 0.33, 0.04);
  return g;
}
// Typewriter: black enamel body, four stepped rows of round keys, a type basket, a carriage with a rubber platen,
// knobs, a return lever, a space bar and a sheet of paper.
export function typewriter({ paper = true, seed = 7 } = {}) {
  const g = new THREE.Group(), body = paint('#1b1a20', { roughness: 0.2 });
  g.add(M(rbox(0.4, 0.07, 0.38, 0.02), body, { at: [0, 0.04, 0] }));
  g.add(M(rbox(0.36, 0.1, 0.2, 0.03), body, { at: [0, 0.11, -0.08] }));
  const keys = [];
  for (let row = 0; row < 4; row++) for (let i = 0; i < 10 - (row % 2); i++) keys.push([(i - (9 - (row % 2)) / 2) * 0.034, 0.075 + row * 0.014, 0.16 - row * 0.036]);
  const kd = new THREE.Object3D();
  void kd;
  g.add(scatter(cyl(0.012, 0.008, 12), matte('#efe6d0', 0.4), keys.length, (i, d) => { d.position.set(keys[i][0], keys[i][1] + 0.016, keys[i][2]); }, { cast: true }));
  g.add(scatter(cyl(0.0035, 0.022, 6), steel(0.3), keys.length, (i, d) => { d.position.set(keys[i][0], keys[i][1] + 0.002, keys[i][2]); }, { cast: false }));
  g.add(scatter(new THREE.TorusGeometry(0.0125, 0.0025, 6, 14), steel(0.2), keys.length, (i, d) => { d.position.set(keys[i][0], keys[i][1] + 0.019, keys[i][2]); d.rotation.x = Math.PI / 2; }, { cast: false }));
  g.add(M(rbox(0.2, 0.012, 0.022, 0.006, 1), matte('#efe6d0', 0.4), { at: [0, 0.078, 0.192] })); // space bar
  const basket = new THREE.TorusGeometry(0.1, 0.014, 8, 20, Math.PI);
  g.add(M(basket, steel(0.25), { at: [0, 0.13, 0.03], rot: [-1.15, 0, 0] }));
  for (let i = 0; i < 13; i++) { // type bars fanning in the basket
    const a = Math.PI * (0.12 + (0.76 * i) / 12);
    g.add(M(cyl(0.0022, 0.085, 4), steel(0.35), { at: [Math.cos(a) * 0.055, 0.125 + Math.sin(a) * 0.018, 0.035 - Math.sin(a) * 0.035], rot: [-0.9, 0, (a - Math.PI / 2) * 0.9], cast: false }));
  }
  const car = new THREE.Group();
  car.add(M(cyl(0.028, 0.46, 16), matte('#17161a', 0.6), { rot: [0, 0, Math.PI / 2] }));
  car.add(M(rbox(0.48, 0.025, 0.07, 0.008, 1), body, { at: [0, -0.03, -0.01] }));
  for (const s of [-1, 1]) car.add(M(cyl(0.03, 0.022, 14), steel(0.2), { at: [s * 0.245, 0, 0], rot: [0, 0, Math.PI / 2] }));
  car.add(M(pipe([[-0.23, 0.0, 0.03], [-0.27, 0.03, 0.07], [-0.28, 0.035, 0.13]], 0.006, 6, 10), steel(0.2)));
  car.add(M(new THREE.SphereGeometry(0.012, 8, 6), body, { at: [-0.28, 0.035, 0.135] }));
  car.add(M(cyl(0.004, 0.44, 6), steel(0.2), { at: [0, 0.03, 0.022], rot: [0, 0, Math.PI / 2], cast: false })); // paper bail
  if (paper) {
    const p = card(typedTex({ seed, lines: 9 }), 0.22, 0.3, { double: true, cast: true });
    p.position.set(0, 0.16, -0.035);
    p.rotation.x = -0.24;
    car.add(p);
  }
  car.position.set(0.02, 0.19, -0.1);
  g.add(car);
  g.add(M(rbox(0.12, 0.016, 0.004, 0.002, 1), brass(0.25), { at: [0, 0.135, 0.022], rot: [-0.5, 0, 0], cast: false })); // maker's plate
  return g;
}
// Desk telephone: glossy black base, a steel finger wheel, a handset across the cradle and a coiled cord.
export function telephone() {
  const g = new THREE.Group(), bk = paint('#16151a', { roughness: 0.16 });
  g.add(M(lathe([[0, 0], [0.1, 0], [0.105, 0.012], [0.085, 0.05], [0.06, 0.085], [0.05, 0.1], [0, 0.1]], 28), bk, { scale: [1, 1, 0.85] }));
  const dial = G(M(cyl(0.052, 0.008, 28), steel(0.2)), M(cyl(0.022, 0.011, 16), matte('#efe6d0', 0.5)));
  dial.add(scatter(cyl(0.0075, 0.012, 10), matte('#16151a', 0.5), 10, (i, d) => { const a = 0.6 + (i / 10) * 5.1; d.position.set(Math.cos(a) * 0.038, 0, Math.sin(a) * 0.038); }, { cast: false }));
  dial.position.set(0, 0.062, 0.06);
  dial.rotation.x = 0.95;
  g.add(dial);
  for (const s of [-1, 1]) g.add(M(rbox(0.022, 0.05, 0.05, 0.008, 1), bk, { at: [s * 0.045, 0.118, -0.01] }));
  const hs = new THREE.Group();
  hs.add(M(pipe([[-0.1, 0, 0], [-0.05, 0.022, 0], [0.05, 0.022, 0], [0.1, 0, 0]], 0.016, 10, 20), bk));
  for (const s of [-1, 1]) hs.add(M(lathe([[0, 0], [0.034, 0], [0.036, 0.012], [0.022, 0.035], [0, 0.035]], 16), bk, { at: [s * 0.105, -0.03, 0] }));
  hs.position.set(0, 0.16, -0.01);
  g.add(hs);
  const coil = [];
  for (let i = 0; i <= 40; i++) { const k = i / 40; coil.push([-0.1 - k * 0.16, 0.016 + Math.sin(k * 40) * 0.01, -0.03 - k * 0.08 + Math.cos(k * 40) * 0.01]); }
  g.add(M(pipe(coil, 0.004, 5, 120), matte('#16151a', 0.6), { cast: false }));
  return g;
}
// Inkwell on a brass stand with two dip pens.
export function inkwell() {
  const g = G(M(rbox(0.2, 0.014, 0.1, 0.006, 1), brass(0.25), { at: [0, 0.007, 0] }));
  g.add(M(rbox(0.06, 0.05, 0.06, 0.012), glass('#bcd4e0', 0.5), { at: [-0.05, 0.04, 0], cast: false }));
  g.add(M(rbox(0.048, 0.03, 0.048, 0.01), paint('#141c3a'), { at: [-0.05, 0.032, 0] }));
  g.add(M(lathe([[0, 0], [0.022, 0], [0.024, 0.008], [0.012, 0.018], [0, 0.02]], 14), brass(0.2), { at: [-0.05, 0.065, 0] }));
  for (const [i, c] of [[0, '#7a2f2b'], [1, '#1d1c22']]) {
    const p = G(M(cyl(0.006, 0.15, 8), paint(c)), M(new THREE.ConeGeometry(0.006, 0.03, 8), steel(0.2), { at: [0, -0.09, 0], rot: [Math.PI, 0, 0] }));
    p.position.set(0.045 + i * 0.022, 0.022, 0.0);
    p.rotation.set(Math.PI / 2 - 0.06, 0, 0.1 - i * 0.2);
    g.add(p);
  }
  return g;
}
// A fountain pen. Lies along +y with the nib at +y, like every prop made for a hand socket (+y runs out of the hand).
// `inked` adds the held-prop line.
export function fountainPen({ inked = true, color = '#1d1c22' } = {}) {
  const b = M(cyl(0.011, 0.15, 10), paint(color));
  if (inked) ink(b, 0.006);
  const g = G(b, M(cyl(0.0118, 0.012, 10), brass(0.2), { at: [0, 0.035, 0], cast: false }), M(new THREE.ConeGeometry(0.01, 0.04, 8), brass(0.2), { at: [0, 0.094, 0] }));
  g.add(M(rbox(0.004, 0.06, 0.004, 0.001, 1), brass(0.2), { at: [0.012, -0.035, 0], cast: false }));
  return g;
}
// Slide rule: cream stock with tick marks, the slide pushed out, a glass cursor in a steel frame.
export function slideRule(len = 0.32) {
  const tex = memo('slideRule', () => canvasTex(512, 64, (c, w, h) => {
    c.fillStyle = '#f0e8d2';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2a2430';
    for (let i = 0; i <= 100; i++) {
      const x = 12 + Math.log10(1 + (i / 100) * 9) * (w - 24), big = i % 10 === 0;
      c.lineWidth = big ? 2.4 : 1;
      c.beginPath(); c.moveTo(x, 4); c.lineTo(x, big ? 26 : 15); c.moveTo(x, h - 4); c.lineTo(x, h - (big ? 26 : 15)); c.stroke();
    }
  }));
  const g = G(M(rbox(len, 0.01, 0.05, 0.003, 1), mapped(tex, 0.45), { at: [0, 0.005, 0] }));
  g.add(M(rbox(len, 0.011, 0.018, 0.003, 1), matte('#f6efdc', 0.4), { at: [len * 0.16, 0.0062, 0] }));
  g.add(M(rbox(0.035, 0.004, 0.056, 0.002, 1), glass('#cfe6ee', 0.45), { at: [-len * 0.12, 0.013, 0], cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(0.004, 0.008, 0.058, 0.002, 1), steel(0.2), { at: [-len * 0.12 + s * 0.018, 0.012, 0], cast: false }));
  return g;
}
export function cup(band = '#1981a0') {
  const g = G(M(lathe([[0, 0], [0.06, 0], [0.075, 0.008], [0.07, 0.012], [0, 0.012]], 24), paint('#efe8d8')));
  g.add(M(lathe([[0, 0.012], [0.03, 0.012], [0.04, 0.03], [0.043, 0.075], [0.04, 0.075], [0.037, 0.03], [0, 0.022]], 24), paint('#efe8d8', { side: THREE.DoubleSide })));
  g.add(M(cyl(0.0435, 0.012, 24), paint(band), { at: [0, 0.062, 0], cast: false }));
  g.add(M(new THREE.CircleGeometry(0.038, 20), paint('#3a2418', { roughness: 0.1 }), { at: [0, 0.066, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.TorusGeometry(0.02, 0.005, 6, 14, Math.PI), paint('#efe8d8'), { at: [0.043, 0.045, 0], rot: [0, 0, -Math.PI / 2] }));
  return g;
}
// Letter tray with a brass label and a few sheets.
export function tray(label = 'IN', seed = 1) {
  const g = new THREE.Group(), wd = wood(OAK, 44);
  g.add(M(rbox(0.36, 0.012, 0.46, 0.005, 1), wd, { at: [0, 0.006, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.012, 0.06, 0.46, 0.004, 1), wd, { at: [s * 0.174, 0.036, 0] }));
  g.add(M(rbox(0.36, 0.06, 0.012, 0.004, 1), wd, { at: [0, 0.036, -0.224] }));
  g.add(M(rbox(0.36, 0.028, 0.012, 0.004, 1), wd, { at: [0, 0.02, 0.224] }));
  const st = paperStack({ w: 0.31, d: 0.41, h: 0.035, seed, askew: 2 });
  st.position.y = 0.012;
  g.add(st);
  const lb = card(labelTex([label], { w: 128, h: 64, bg: '#e9c66a', fg: '#2a2430' }), 0.09, 0.04, { rough: 0.4 });
  lb.position.set(0, 0.03, 0.2305);
  g.add(lb);
  return g;
}
// Rubber stamp: a turned wooden handle on a block with a red rubber face. Origin on the stamping face; the handle top
// (where a hand holds it) is userData.grip. Inked, because a stickman holds it.
export function rubberStamp({ w = 0.4, d = 0.15 } = {}) {
  const g = new THREE.Group();
  g.add(ink(M(rbox(w, 0.05, d, 0.012), wood(OAK, 51), { at: [0, 0.045, 0] }), 0.012));
  g.add(M(rbox(w - 0.02, 0.02, d - 0.02, 0.006, 1), matte('#b3262a', 0.7), { at: [0, 0.01, 0] }));
  g.add(ink(M(lathe([[0, 0], [0.04, 0], [0.03, 0.03], [0.022, 0.07], [0.03, 0.1], [0.046, 0.135], [0.046, 0.16], [0.03, 0.185], [0, 0.19]], 20), wood('#7a2f2b', 52, 0.3, 0.9), { at: [0, 0.07, 0] }), 0.012));
  g.add(M(cyl(0.031, 0.012, 16), brass(0.2), { at: [0, 0.076, 0], cast: false }));
  g.userData.grip = new THREE.Vector3(0, 0.225, 0);
  return g;
}
// Red ink pad in an open tin.
export function inkPad(w = 0.46, d = 0.2) {
  const g = G(M(rbox(w, 0.03, d, 0.01), steel(0.35), { at: [0, 0.015, 0] }));
  g.add(M(rbox(w - 0.03, 0.01, d - 0.03, 0.004, 1), matte('#8f1d22', 0.9), { at: [0, 0.03, 0] }));
  g.add(M(rbox(w, 0.012, d, 0.006, 1), steel(0.35), { at: [0, 0.07, -d / 2 - 0.045], rot: [1.2, 0, 0] }));
  return g;
}
// A wooden pointer with a brass tip. Lies along +y, held near the bottom, tip at the top. Inked (held prop).
export function pointer(len = 0.62) {
  const g = G(ink(M(cyl(0.011, len, 8, 0.006), wood(PINE, 61, 0.4, 0.6), { at: [0, len / 2 - 0.06, 0] }), 0.007));
  g.add(M(new THREE.SphereGeometry(0.012, 8, 6), brass(0.2), { at: [0, len - 0.06, 0], cast: false }));
  g.userData.tip = new THREE.Vector3(0, len - 0.06, 0);
  return g;
}

// ---- storage ---------------------------------------------------------------------
const SPINES = ['#7a2f2b', '#2f4a5a', '#3f5a3a', '#8a6a2e', '#4a3558', '#5a3a24', '#1f3f4f', '#93502a', '#2b2b33', '#a08a5a', '#6e3632', '#35506b'];
// A row of books standing on y = 0, from x0 to x1. Returns a group of three draw calls (books, gold bands, year labels).
export function bookRow(x0, x1, { seed = 1, hMin = 0.2, hMax = 0.3, depth = 0.2, years = true } = {}) {
  const r = rng(seed), books = [];
  let x = x0;
  while (x < x1 - 0.03) {
    if (r() < 0.07) { x += 0.05 + r() * 0.08; continue; } // a gap
    const w = Math.min(0.03 + r() * 0.045, x1 - x), h = hMin + r() * (hMax - hMin), lean = r() < 0.1 ? (r() - 0.5) * 0.3 : 0;
    books.push({ x: x + w / 2, w, h, d: depth * (0.82 + r() * 0.18), lean, col: SPINES[Math.floor(r() * SPINES.length)], band: r() < 0.6, year: years && r() < 0.3 });
    x += w + 0.003 + Math.abs(lean) * 0.12;
  }
  const g = new THREE.Group(), unit = new THREE.BoxGeometry(1, 1, 1);
  const bm = new THREE.MeshPhysicalMaterial({ roughness: 0.5, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  g.add(scatter(unit, bm, books.length, (i, d) => {
    const b = books[i];
    d.position.set(b.x, b.h / 2, -(depth - b.d) / 2);
    d.rotation.z = b.lean;
    d.scale.set(b.w, b.h, b.d);
    return b.col;
  }, { cast: true, colors: SPINES }));
  const banded = books.filter((b) => b.band);
  if (banded.length) g.add(scatter(unit, metal('#d8b25c', 0.35), banded.length * 2, (i, d) => {
    const b = banded[i >> 1];
    d.position.set(b.x, b.h * (i % 2 ? 0.82 : 0.2), b.d / 2 - (depth - b.d) / 2 + 0.0006);
    d.rotation.z = b.lean;
    d.scale.set(b.w * 0.98, 0.008, 0.002);
  }, { cast: false }));
  const yrs = books.filter((b) => b.year && b.w > 0.04);
  ['1931', '1936', '1938', '1942'].forEach((y, k) => {
    const mine = yrs.filter((_, i) => i % 4 === k);
    if (!mine.length) return;
    const tex = memo('year' + y, () => labelTex([y], { w: 96, h: 48, bg: '#efe6d0', pad: 0.1 }));
    g.add(scatter(new THREE.PlaneGeometry(1, 1), mapped(tex, 0.6), mine.length, (i, d) => {
      const b = mine[i];
      d.position.set(b.x, b.h * 0.52, b.d / 2 - (depth - b.d) / 2 + 0.0012);
      d.rotation.z = b.lean;
      d.scale.set(b.w * 0.86, b.w * 0.43, 1);
    }, { cast: false }));
  });
  return g;
}
// Bookcase full of books, with a few flat piles and ornaments. Back against -z.
export function bookcase({ w = 1.6, h = 2.4, d = 0.36, shelves = 5, base = WALNUT, seed = 1 } = {}) {
  const g = new THREE.Group(), wd = wood(base, seed + 70), dark = wood(shade(base, -0.08), seed + 71), r = rng(seed + 5);
  const t = 0.04;
  for (const s of [-1, 1]) g.add(M(rbox(t, h, d, 0.008, 1), wd, { at: [s * (w / 2 - t / 2), h / 2, 0] }));
  g.add(M(rbox(w + 0.08, 0.07, d + 0.05, 0.012), dark, { at: [0, h + 0.02, 0.01] })); // cornice
  g.add(M(rbox(w + 0.04, 0.1, d + 0.03, 0.01), dark, { at: [0, 0.05, 0.005] })); // plinth
  g.add(M(new THREE.BoxGeometry(w - t, h - 0.1, 0.02), matte(shade(base, -0.12), 0.8), { at: [0, h / 2 + 0.05, -d / 2 + 0.012] }));
  const gap = (h - 0.14) / shelves;
  for (let i = 0; i < shelves; i++) {
    const y = 0.1 + i * gap;
    g.add(M(rbox(w - t * 1.5, 0.03, d - 0.03, 0.006, 1), wd, { at: [0, y + 0.015, 0] }));
    const x0 = -w / 2 + t + 0.01, x1 = w / 2 - t - 0.01;
    const split = r() < 0.7 ? x0 + (x1 - x0) * (0.3 + r() * 0.4) : null;
    const row = (a, b, sd) => { const br = bookRow(a, b, { seed: sd, hMax: Math.min(0.32, gap - 0.07), depth: d - 0.14 }); br.position.set(0, y + 0.03, 0.02); g.add(br); };
    if (split) {
      row(x0, split - 0.14, seed * 13 + i);
      row(split + 0.14, x1, seed * 17 + i + 50);
      // something between the two runs: a flat pile, a brass cup or a small box
      const k = Math.floor(r() * 3);
      if (k === 0) for (let q = 0; q < 3; q++) g.add(M(rbox(0.2, 0.035, 0.15, 0.006, 1), new THREE.MeshPhysicalMaterial({ color: SPINES[(i + q * 3) % SPINES.length], roughness: 0.5, clearcoat: 0.35 }), { at: [split, y + 0.05 + q * 0.037, 0.04], rot: [0, (r() - 0.5) * 0.5, 0] }));
      else if (k === 1) g.add(M(lathe([[0, 0], [0.045, 0], [0.02, 0.02], [0.014, 0.07], [0.05, 0.11], [0.06, 0.17], [0.052, 0.17], [0.04, 0.12], [0, 0.1]], 18), brass(0.2), { at: [split, y + 0.03, 0.04] }));
      else g.add(M(rbox(0.16, 0.11, 0.12, 0.012), wood(PINE, 77), { at: [split, y + 0.085, 0.04] }), M(rbox(0.03, 0.03, 0.006, 0.003, 1), brass(0.2), { at: [split, y + 0.1, 0.101], cast: false }));
    } else row(x0, x1, seed * 13 + i);
  }
  g.add(blob(w + 0.4, d + 0.5, { opacity: 0.45 }));
  return g;
}
// Filing cabinet: enamelled steel, drawers with brass label holders, pulls and thumb latches.
export function filingCabinet({ w = 0.55, d = 0.62, h = 1.4, drawers = 4, color = '#566b5c', seed = 1 } = {}) {
  const g = new THREE.Group(), body = paint(color, { roughness: 0.38, clearcoat: 0.6 }), r = rng(seed);
  g.add(M(rbox(w, h, d, 0.014), body, { at: [0, h / 2, 0] }));
  const dh = (h - 0.08) / drawers;
  for (let i = 0; i < drawers; i++) {
    const y = 0.05 + dh * (i + 0.5), z = d / 2 + 0.008 + (i === drawers - 2 && seed % 2 ? 0.06 : 0);
    g.add(M(rbox(w - 0.05, dh - 0.03, 0.03, 0.01), paint(shade(color, 0.03), { roughness: 0.38, clearcoat: 0.6 }), { at: [0, y, z] }));
    g.add(M(rbox(0.17, 0.062, 0.008, 0.003, 1), brass(0.25), { at: [0, y + dh * 0.16, z + 0.018], cast: false }));
    const lb = card(memo('fileLabel' + ((seed + i) % 5), () => canvasTex(128, 48, (c, W, H) => {
      c.fillStyle = '#efe6d0'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#3b3542';
      const q = rng(seed * 7 + i);
      let x = 12;
      while (x < W - 24) { const ww = 10 + q() * 26; c.fillRect(x, H * 0.36, ww, H * 0.26); x += ww + 8; }
    })), 0.15, 0.045, { rough: 0.7 });
    lb.position.set(0, y + dh * 0.16, z + 0.0226);
    g.add(lb);
    const p = pull(0.15);
    p.position.set(0, y - dh * 0.14, z + 0.016);
    g.add(p);
    g.add(M(rbox(0.03, 0.022, 0.012, 0.004, 1), steel(0.25), { at: [w * 0.34, y + dh * 0.16, z + 0.02], cast: false }));
    void r;
  }
  g.add(blob(w + 0.35, d + 0.4, { opacity: 0.45 }));
  return g;
}

// ---- walls ---------------------------------------------------------------------
// Blackboard in a wooden frame with a chalk tray. draw(ctx, w, h) writes the chalk. Hangs on a wall: back at z = 0, centre at y = 0.
export function blackboard({ w = 1.8, h = 1.25, draw = null, seed = 1 } = {}) {
  const g = new THREE.Group(), wd = wood(OAK, 81), r = rng(seed);
  const tex = canvasTex(1024, Math.round((1024 * h) / w), (c, W, H) => {
    c.fillStyle = '#26332f';
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) { // wiped chalk haze
      c.fillStyle = `rgba(226,232,222,${0.012 + r() * 0.03})`;
      c.beginPath();
      c.ellipse(r() * W, r() * H, 60 + r() * 220, 20 + r() * 70, (r() - 0.5) * 0.8, 0, TAU);
      c.fill();
    }
    if (draw) draw(c, W, H);
  });
  g.add(M(new THREE.BoxGeometry(w, h, 0.02), [0, 1, 2, 3].map(() => matte('#2a2a2c', 0.9)).concat([mapped(tex, 0.78), matte('#2a2a2c', 0.9)]), { at: [0, 0, 0.012] }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.07, h + 0.14, 0.045, 0.01), wd, { at: [s * (w / 2 + 0.035), 0, 0.022] }));
    g.add(M(rbox(w + 0.14, 0.07, 0.045, 0.01), wd, { at: [0, s * (h / 2 + 0.035), 0.022] }));
  }
  g.add(M(rbox(w + 0.06, 0.025, 0.1, 0.008, 1), wd, { at: [0, -h / 2 - 0.02, 0.085] }));
  [['#f4f1e6', -0.3], ['#f4f1e6', -0.18], ['#f0d67a', 0.05], ['#e7a1a8', 0.2]].forEach(([c, x], i) => g.add(M(cyl(0.009, 0.08 - i * 0.008, 8), matte(c, 0.9), { at: [x * w, -h / 2 + 0.002, 0.09], rot: [0, 0.3 * i, Math.PI / 2] })));
  g.add(M(rbox(0.14, 0.035, 0.06, 0.008, 1), matte('#3a3640', 0.95), { at: [w * 0.36, -h / 2 + 0.012, 0.09] }), M(rbox(0.14, 0.014, 0.06, 0.004, 1), wood(PINE, 83), { at: [w * 0.36, -h / 2 + 0.036, 0.09] }));
  return g;
}
// Round wall clock. userData.hands = { h, m, s } groups that turn round z (negative = clockwise). Back at z = 0.
export function wallClock(r = 0.24) {
  const g = new THREE.Group();
  g.add(M(cyl(r, 0.05, 40), wood(WALNUT, 91), { at: [0, 0, 0.025], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.TorusGeometry(r * 0.9, 0.018, 10, 40), brass(0.18), { at: [0, 0, 0.052] }));
  const face = card(memo('clockFace', () => canvasTex(256, 256, (c, W) => {
    c.fillStyle = '#f1ead8';
    c.beginPath(); c.arc(128, 128, 128, 0, TAU); c.fill();
    c.fillStyle = '#2a2430';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `30px ${HEAVY}`;
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * TAU; c.fillText(String(i), 128 + Math.sin(a) * 92, 130 - Math.cos(a) * 92); }
    for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, r0 = i % 5 ? 118 : 112; c.fillRect(128 + Math.sin(a) * r0 - 1.5, 128 - Math.cos(a) * r0 - 1.5, 3, 3); }
    void W;
  })), r * 1.76, r * 1.76, { rough: 0.5 });
  face.geometry = new THREE.CircleGeometry(r * 0.88, 40);
  face.position.z = 0.054;
  g.add(face);
  const hand = (len, w, mat, z) => { const p = new THREE.Group(); p.add(M(rbox(w, len, 0.004, 0.002, 1), mat, { at: [0, len * 0.4, 0], cast: false })); p.position.z = z; g.add(p); return p; };
  const hands = { h: hand(r * 0.48, 0.018, matte('#1c1a20', 0.5), 0.06), m: hand(r * 0.72, 0.012, matte('#1c1a20', 0.5), 0.065), s: hand(r * 0.78, 0.005, matte('#b3262a', 0.5), 0.07) };
  g.add(M(cyl(0.014, 0.012, 12), brass(0.2), { at: [0, 0, 0.07], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.CircleGeometry(r * 0.88, 40), glass('#dfeef2', 0.16), { at: [0, 0, 0.078], cast: false }));
  g.userData.hands = hands;
  return g;
}
// A picture in a frame behind glass. draw(ctx, w, h) paints it. Back at z = 0, centre at y = 0.
export function framed(w, h, draw, { frame = WALNUT, gilt = false, seed = 1 } = {}) {
  const g = new THREE.Group(), fm = gilt ? brass(0.35) : wood(frame, 95 + seed), t = 0.045;
  for (const s of [-1, 1]) {
    g.add(M(rbox(t, h + t * 2, 0.035, 0.01), fm, { at: [s * (w / 2 + t / 2), 0, 0.018] }));
    g.add(M(rbox(w + t * 2, t, 0.035, 0.01), fm, { at: [0, s * (h / 2 + t / 2), 0.018] }));
  }
  const p = card(canvasTex(384, Math.round((384 * h) / w), draw), w, h, { rough: 0.7 });
  p.position.z = 0.012;
  g.add(p);
  g.add(M(new THREE.PlaneGeometry(w, h), glass('#e6f0f2', 0.14), { at: [0, 0, 0.02], cast: false }));
  return g;
}
// Cast-iron radiator: ribs between two pipes, a brass valve wheel, feet. Back toward -z.
export function radiator({ w = 1.3, h = 0.68, color = '#cfc6b2' } = {}) {
  const g = new THREE.Group(), en = paint(color, { roughness: 0.42, clearcoat: 0.5 }), n = Math.round(w / 0.085);
  g.add(scatter(rbox(0.06, h - 0.1, 0.15, 0.028, 2), en, n, (i, d) => { d.position.set((i - (n - 1) / 2) * (w / n), h / 2 + 0.03, 0); }, { cast: true }));
  for (const y of [0.13, h - 0.07]) g.add(M(cyl(0.028, w + 0.04, 10), en, { at: [0, y, 0], rot: [0, 0, Math.PI / 2] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.05, 0.09, 0.16, 0.012), en, { at: [s * (w / 2 - 0.06), 0.045, 0] }));
  g.add(M(cyl(0.02, 0.12, 8), brass(0.3), { at: [w / 2 + 0.07, 0.13, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(new THREE.TorusGeometry(0.035, 0.009, 6, 16), brass(0.2), { at: [w / 2 + 0.1, 0.19, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.008, 0.07, 6), brass(0.3), { at: [w / 2 + 0.1, 0.16, 0] }));
  g.add(M(pipe([[w / 2 + 0.12, 0.13, 0], [w / 2 + 0.17, 0.12, 0], [w / 2 + 0.18, 0, 0]], 0.018, 8, 10), en));
  g.add(blob(w + 0.3, 0.5, { opacity: 0.4 }));
  return g;
}

// ---- floor pieces -----------------------------------------------------------------
// Patterned rug with a border and fringed ends.
export function rug(w = 3, d = 2, { seed = 1, field = '#7a3530', border = '#27344f', cream = '#d9c8a2' } = {}) {
  const r = rng(seed);
  const tex = canvasTex(1024, Math.round((1024 * d) / w), (c, W, H) => {
    c.fillStyle = border; c.fillRect(0, 0, W, H);
    const b = W * 0.06;
    c.fillStyle = cream; c.fillRect(b * 0.45, b * 0.45, W - b * 0.9, H - b * 0.9);
    c.fillStyle = border; c.fillRect(b * 0.7, b * 0.7, W - b * 1.4, H - b * 1.4);
    c.fillStyle = field; c.fillRect(b * 1.5, b * 1.5, W - b * 3, H - b * 3);
    c.fillStyle = cream;
    for (let x = b * 1.05; x < W - b; x += b * 0.5) for (const y of [b * 1.1, H - b * 1.1]) { c.beginPath(); c.moveTo(x, y - 8); c.lineTo(x + 8, y); c.lineTo(x, y + 8); c.lineTo(x - 8, y); c.fill(); }
    for (let y = b * 1.05; y < H - b; y += b * 0.5) for (const x of [b * 1.1, W - b * 1.1]) { c.beginPath(); c.moveTo(x, y - 8); c.lineTo(x + 8, y); c.lineTo(x, y + 8); c.lineTo(x - 8, y); c.fill(); }
    // field: a lattice of small diamonds and a centre medallion
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) {
      const x = b * 2.2 + ((W - b * 4.4) * i) / 8, y = b * 2.2 + ((H - b * 4.4) * j) / 5, s = 13;
      c.fillStyle = (i + j) % 2 ? border : '#b98a3c';
      c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s, y); c.lineTo(x, y + s); c.lineTo(x - s, y); c.fill();
    }
    for (const [k, col] of [[0.3, border], [0.25, cream], [0.19, '#b98a3c'], [0.12, field]]) {
      c.fillStyle = col;
      c.beginPath(); c.moveTo(W / 2, H / 2 - H * k); c.lineTo(W / 2 + H * k * 1.3, H / 2); c.lineTo(W / 2, H / 2 + H * k); c.lineTo(W / 2 - H * k * 1.3, H / 2); c.fill();
    }
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,240,220' : '20,10,14'},${0.03 + r() * 0.05})`; c.fillRect(r() * W, r() * H, 5, 1.6); } // pile
  });
  const g = G(M(new THREE.BoxGeometry(w, 0.014, d), [0, 1].map(() => matte(border, 1)).concat([mapped(tex, 1), matte(border, 1), matte(border, 1), matte(border, 1)]), { at: [0, 0.007, 0], cast: false }));
  const n = Math.round(d / 0.035);
  for (const s of [-1, 1]) g.add(scatter(new THREE.BoxGeometry(0.07, 0.004, 0.012), matte(cream, 1), n, (i, o) => { o.position.set(s * (w / 2 + 0.03), 0.003, (i - (n - 1) / 2) * (d / n)); o.rotation.y = (r() - 0.5) * 0.5; }, { cast: false }));
  return g;
}
// Enamel waste bin with a brass rim, full of crumpled paper, more on the floor round it.
export function wasteBasket({ color = '#3f5a4c', seed = 1 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(lathe([[0.13, 0], [0.14, 0.01], [0.185, 0.36], [0.178, 0.36], [0.132, 0.02], [0, 0.02]], 28), paint(color, { side: THREE.DoubleSide, roughness: 0.35 })));
  g.add(M(new THREE.TorusGeometry(0.183, 0.008, 8, 28), brass(0.2), { at: [0, 0.36, 0], rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 6; i++) g.add(at(crumple(0.05 + r() * 0.02, seed + i), (r() - 0.5) * 0.18, 0.27 + r() * 0.12, (r() - 0.5) * 0.18));
  for (const [x, z] of [[0.3, 0.12], [0.24, -0.2], [-0.1, 0.33], [0.42, 0.3]]) g.add(at(crumple(0.05, seed + x * 10), x, 0.045, z, r() * 3));
  g.add(blob(0.6, 0.6, { opacity: 0.4, box: false }));
  return g;
}
// Coat stand: turned post on four curved feet, brass hooks, an overcoat, a scarf, a hat on top and an umbrella.
export function coatStand({ coat = '#b39a6b', scarf = '#a3322e', hat = '#5a4a3c' } = {}) {
  const g = new THREE.Group(), wd = wood(WALNUT, 101);
  g.add(M(lathe([[0.03, 0], [0.034, 0.2], [0.026, 0.26], [0.036, 0.3], [0.03, 0.36], [0.024, 1.3], [0.03, 1.36], [0.022, 1.42], [0.026, 1.72], [0.036, 1.76], [0.02, 1.8], [0.03, 1.84], [0, 1.88]], 16), wd, { at: [0, 0.08, 0] }));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.4, c = Math.cos(a), s = Math.sin(a);
    g.add(M(pipe([[0, 0.38, 0], [c * 0.14, 0.2, s * 0.14], [c * 0.3, 0.06, s * 0.3], [c * 0.36, 0.03, s * 0.36]], 0.022, 8, 16), wd));
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU, c = Math.cos(a), s = Math.sin(a), y = i % 2 ? 1.74 : 1.6;
    g.add(M(pipe([[c * 0.02, y, s * 0.02], [c * 0.11, y + 0.01, s * 0.11], [c * 0.16, y + 0.08, s * 0.16]], 0.011, 8, 10), brass(0.22)));
    g.add(M(new THREE.SphereGeometry(0.018, 8, 6), brass(0.2), { at: [c * 0.16, y + 0.085, s * 0.16] }));
  }
  g.add(M(new THREE.TorusGeometry(0.17, 0.012, 8, 24), brass(0.25), { at: [0, 0.5, 0], rot: [Math.PI / 2, 0, 0] })); // umbrella ring
  // overcoat hanging from the front hook: a flattened bell with a collar, sleeves, a belt and buttons
  const cm = matte(coat, 0.85), cd = matte(shade(coat, -0.08), 0.85);
  const c = new THREE.Group();
  c.add(M(lathe([[0.03, 0], [0.16, -0.03], [0.22, -0.14], [0.2, -0.5], [0.24, -0.95], [0.26, -1.12], [0, -1.12]], 20), cm, { scale: [1, 1, 0.42] }));
  for (const s of [-1, 1]) c.add(M(pipe([[s * 0.19, -0.1, 0], [s * 0.25, -0.4, 0.02], [s * 0.24, -0.78, 0.03]], 0.055, 8, 12), cm));
  c.add(M(rbox(0.44, 0.05, 0.19, 0.02), cd, { at: [0, -0.56, 0] }));
  c.add(M(rbox(0.05, 0.065, 0.02, 0.006, 1), brass(0.25), { at: [0.05, -0.56, 0.095], cast: false }));
  for (const s of [-1, 1]) c.add(M(rbox(0.12, 0.2, 0.02, 0.008, 1), cd, { at: [s * 0.07, -0.13, 0.085], rot: [0, 0, s * 0.5] }));
  for (const y of [-0.3, -0.42, -0.7, -0.82]) c.add(M(cyl(0.016, 0.01, 10), matte('#3a2c22', 0.5), { at: [0.03, y, 0.1 + (y < -0.6 ? 0.008 : 0)], rot: [Math.PI / 2, 0, 0], cast: false }));
  c.position.set(0, 1.66, 0.19);
  g.add(c);
  g.add(M(pipe([[-0.2, 1.6, 0.1], [-0.17, 1.68, 0.0], [-0.21, 1.62, -0.09], [-0.22, 1.2, -0.11], [-0.2, 0.95, -0.1]], 0.035, 8, 22), matte(scarf, 0.9), { scale: [1, 1, 1] }));
  g.add(M(pipe([[-0.2, 1.6, 0.1], [-0.23, 1.3, 0.12], [-0.22, 1.08, 0.12]], 0.035, 8, 12), matte(scarf, 0.9)));
  // fedora on top
  const hm = matte(hat, 0.8);
  const h = G(M(lathe([[0, 0.15], [0.09, 0.15], [0.13, 0.13], [0.145, 0.03], [0.15, 0.0], [0.27, -0.012], [0.285, 0.0], [0.27, 0.01], [0.15, 0.02]], 28), hm, { scale: [1, 1, 1.12] }), M(cyl(0.148, 0.045, 28), matte('#2a2026', 0.7), { at: [0, 0.03, 0], scale: [1, 1, 1.12] }));
  h.position.set(0.01, 1.98, 0.0);
  h.rotation.set(0.12, 0.5, -0.1);
  g.add(h);
  // furled umbrella in the ring
  const u = G(M(cyl(0.012, 0.85, 8, 0.03), matte('#1c1b22', 0.7), { at: [0, 0.45, 0] }), M(cyl(0.006, 0.08, 6), steel(0.3), { at: [0, 0.0, 0] }), M(pipe([[0, 0.87, 0], [0, 0.98, 0], [0.04, 1.03, 0], [0.08, 0.99, 0]], 0.014, 8, 14), wood(PINE, 103)));
  u.position.set(0.1, 0.03, -0.08);
  u.rotation.set(0.14, 0, -0.1);
  g.add(u);
  g.add(blob(0.95, 0.95, { opacity: 0.4, box: false }));
  return g;
}
// Worn leather suitcase standing on its long edge: straps with buckles, brass corners and latches, a handle, old
// travel stickers (shapes only) and a luggage tag on a string. userData.tag = the tag mesh.
export function suitcase({ w = 0.7, h = 0.46, d = 0.22, color = '#8a5a34', tag = 'VIENNA' } = {}) {
  const g = new THREE.Group(), r = rng(9);
  const side = canvasTex(1024, 672, (c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 1400; i++) { // scuffs and creases
      c.fillStyle = `rgba(${r() < 0.55 ? '255,226,180' : '30,14,8'},${0.03 + r() * 0.07})`;
      c.beginPath();
      c.ellipse(r() * W, r() * H, 2 + r() * 26, 1 + r() * 7, r() * 3, 0, TAU);
      c.fill();
    }
    c.strokeStyle = 'rgba(240,214,170,0.6)'; c.lineWidth = 3; c.setLineDash([12, 9]);
    c.strokeRect(26, 26, W - 52, H - 52); // stitching
    c.setLineDash([]);
    // faded stickers: a round one with a peak, a diamond, a rectangle with a boat. No words.
    c.save(); c.translate(W * 0.2, H * 0.3); c.rotate(-0.2);
    c.fillStyle = '#d9c8a2'; c.beginPath(); c.arc(0, 0, 74, 0, TAU); c.fill();
    c.fillStyle = '#2f5d7a'; c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.fill();
    c.fillStyle = '#efe6d0'; c.beginPath(); c.moveTo(-50, 30); c.lineTo(-8, -34); c.lineTo(14, -4); c.lineTo(30, -22); c.lineTo(54, 30); c.fill();
    c.restore();
    c.save(); c.translate(W * 0.8, H * 0.7); c.rotate(0.3);
    c.fillStyle = '#d9c8a2'; c.fillRect(-80, -52, 160, 104);
    c.fillStyle = '#a3322e'; c.fillRect(-70, -42, 140, 84);
    c.fillStyle = '#efe6d0'; c.beginPath(); c.moveTo(-44, 14); c.lineTo(44, 14); c.lineTo(30, 32); c.lineTo(-30, 32); c.fill(); c.fillRect(-6, -28, 6, 40); c.beginPath(); c.moveTo(4, -26); c.lineTo(32, 6); c.lineTo(4, 6); c.fill();
    c.restore();
    c.save(); c.translate(W * 0.74, H * 0.26); c.rotate(0.78);
    c.fillStyle = '#d2a640'; c.fillRect(-44, -44, 88, 88);
    c.fillStyle = '#3a2a20'; c.fillRect(-30, -30, 60, 60);
    c.fillStyle = '#d2a640'; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fill();
    c.restore();
    for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(138,90,52,${0.2 + r() * 0.3})`; c.fillRect(r() * W, r() * H, 2 + r() * 9, 1 + r() * 3); } // wear over the stickers
  });
  const lm = new THREE.MeshPhysicalMaterial({ map: side, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4 }), plain = new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4 });
  g.add(M(rbox(w, h, d, 0.035), [plain, plain, plain, plain, lm, lm], { at: [0, h / 2 + 0.012, 0] }));
  g.add(M(rbox(w + 0.004, h + 0.004, 0.016, 0.006, 1), matte(shade(color, -0.12), 0.7), { at: [0, h / 2 + 0.012, 0] })); // the seam where it opens
  const strap = matte(shade(color, -0.14), 0.7);
  for (const x of [-0.2, 0.2]) {
    g.add(M(rbox(0.05, h + 0.02, d + 0.02, 0.012), strap, { at: [x * (w / 0.7), h / 2 + 0.012, 0] }));
    g.add(M(rbox(0.066, 0.05, 0.012, 0.004, 1), brass(0.22), { at: [x * (w / 0.7), h * 0.66, d / 2 + 0.014], cast: false }));
    g.add(M(rbox(0.008, 0.06, 0.006, 0.002, 1), brass(0.2), { at: [x * (w / 0.7), h * 0.66, d / 2 + 0.02], cast: false }));
  }
  for (const x of [-1, 1]) for (const y of [0, 1]) for (const z of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.045, 12, 8), brass(0.24), { at: [x * (w / 2 - 0.03), 0.012 + 0.03 + y * (h - 0.06), z * (d / 2 - 0.03)], scale: [1, 1, 1] }));
  for (const x of [-0.07, 0.07]) g.add(M(rbox(0.05, 0.03, 0.02, 0.006, 1), brass(0.2), { at: [x * (w / 0.7) * 1.2, h + 0.012 - 0.03, d / 2 + 0.008], cast: false }));
  const handle = new THREE.TorusGeometry(0.085, 0.016, 8, 18, Math.PI);
  g.add(M(handle, strap, { at: [0, h + 0.014, 0], scale: [1, 0.62, 1] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.02, 0.012, 10), brass(0.2), { at: [s * 0.085, h + 0.018, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(cyl(0.018, 0.012, 8), brass(0.3), { at: [x * (w / 2 - 0.1), 0.006, z * (d / 2 - 0.05)] }));
  // the tag, on a string from the handle, hanging down the front
  const tg = new THREE.Group();
  const tw = 0.3, th = 0.15;
  const tt = canvasTex(512, 256, (c, W, H) => {
    c.fillStyle = '#e8d9b0';
    c.beginPath(); c.moveTo(60, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(60, H); c.lineTo(0, H * 0.7); c.lineTo(0, H * 0.3); c.closePath(); c.fill();
    c.fillStyle = 'rgba(120,90,50,0.1)';
    for (let i = 0; i < 30; i++) c.fillRect(r() * W, r() * H, 20 + r() * 70, 3 + r() * 8);
    c.fillStyle = '#b08a52'; c.beginPath(); c.arc(54, H / 2, 26, 0, TAU); c.fill();
    c.fillStyle = '#3a2c22'; c.beginPath(); c.arc(54, H / 2, 11, 0, TAU); c.fill();
    c.strokeStyle = '#a3322e'; c.lineWidth = 8; c.strokeRect(104, 24, W - 128, H - 48);
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let size = 118;
    c.font = `${size}px ${HEAVY}`;
    const m = c.measureText(tag).width;
    if (m > W - 170) { size *= (W - 170) / m; c.font = `${size}px ${HEAVY}`; }
    c.fillText(tag, 104 + (W - 128) / 2, H / 2 + size * 0.05);
  });
  const tm = card(tt, tw, th, { rough: 0.8, double: true, cast: true });
  tm.material.alphaTest = 0.5;
  tm.position.set(tw / 2 - 0.03, 0, 0);
  tg.add(tm);
  tg.position.set(-0.03, h * 0.78, d / 2 + 0.05);
  tg.rotation.set(-0.1, 0, -0.16);
  g.add(tg);
  g.add(M(pipe([[-0.06, h + 0.05, 0.01], [-0.07, h + 0.0, d / 2 + 0.03], [-0.05, h * 0.86, d / 2 + 0.05], [-0.03, h * 0.78, d / 2 + 0.052]], 0.0045, 5, 18), matte('#d9c8a2', 0.9), { cast: false }));
  g.add(blob(w + 0.35, d + 0.4, { opacity: 0.5 }));
  g.userData.tag = tg;
  return g;
}
// Floor globe: a tilted ball of made-up continents in a brass meridian on a wooden tripod. userData.ball spins round its own axis.
export function globe({ r = 0.26, seed = 4 } = {}) {
  const g = new THREE.Group(), q = rng(seed), wd = wood(WALNUT, 111);
  const tex = canvasTex(1024, 512, (c, W, H) => {
    c.fillStyle = '#2b7f8e'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(240,236,214,0.3)'; c.lineWidth = 2;
    for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo((i / 12) * W, 0); c.lineTo((i / 12) * W, H); c.stroke(); }
    for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, (i / 6) * H); c.lineTo(W, (i / 6) * H); c.stroke(); }
    for (let k = 0; k < 7; k++) { // blobby land in muted map colours
      const cx = q() * W, cy = H * (0.2 + q() * 0.6);
      c.fillStyle = ['#d9c58a', '#c9a35c', '#a9b574', '#d6a27a'][k % 4];
      for (const dx of [-W, 0, W]) {
        c.beginPath();
        for (let i = 0; i <= 14; i++) { const a = (i / 14) * TAU, rr = (50 + q() * 70) * (k % 3 ? 1 : 1.5); c.lineTo(cx + dx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr * 0.8); }
        c.fill();
      }
    }
    c.fillStyle = '#efe9da'; c.fillRect(0, 0, W, H * 0.045); c.fillRect(0, H * 0.955, W, H * 0.045);
  });
  const tilt = new THREE.Group();
  const ball = M(new THREE.SphereGeometry(r, 40, 24), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 }));
  tilt.add(ball);
  tilt.add(M(new THREE.TorusGeometry(r + 0.022, 0.011, 8, 40), brass(0.18)));
  for (const s of [-1, 1]) tilt.add(M(cyl(0.012, 0.04, 8), brass(0.2), { at: [0, s * (r + 0.02), 0] }));
  tilt.rotation.z = 0.41;
  const H0 = 0.62;
  tilt.position.y = H0 + r + 0.07;
  g.add(tilt);
  g.add(M(new THREE.TorusGeometry(r + 0.06, 0.016, 8, 40), wd, { at: [0, H0 + r + 0.07, 0], rot: [Math.PI / 2, 0, 0] })); // horizon ring
  g.add(M(lathe([[0.02, 0], [0.03, 0.06], [0.018, 0.12], [0.03, 0.2], [0.02, 0.28]], 12), wd, { at: [0, H0 - 0.2, 0] }));
  g.add(M(pipe([[0, H0 + 0.07, 0], [0, H0 + 0.02, 0]], 0.014, 8, 4), brass(0.2)));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5, c = Math.cos(a), s = Math.sin(a);
    g.add(M(pipe([[c * (r + 0.06), H0 + r + 0.07, s * (r + 0.06)], [c * (r + 0.07), H0 + 0.1, s * (r + 0.07)], [c * 0.05, H0 - 0.12, s * 0.05]], 0.014, 8, 14), wd));
    g.add(M(pipe([[c * 0.03, H0 - 0.16, s * 0.03], [c * 0.2, 0.2, s * 0.2], [c * 0.3, 0.02, s * 0.3]], 0.02, 8, 12), wd));
  }
  g.add(blob(0.9, 0.9, { opacity: 0.4, box: false }));
  g.userData.ball = ball;
  return g;
}
// Desk fan: enamel base and motor, brass blades in a wire cage. userData.blades turns round z.
export function deskFan({ color = '#3f5a4c' } = {}) {
  const g = new THREE.Group(), en = paint(color);
  g.add(M(lathe([[0, 0], [0.09, 0], [0.095, 0.012], [0.05, 0.035], [0.022, 0.06], [0.02, 0.16], [0, 0.16]], 24), en));
  const head = new THREE.Group();
  head.add(M(new THREE.CapsuleGeometry(0.05, 0.06, 6, 16), en, { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.03] }));
  const blades = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const b = M(new THREE.CircleGeometry(0.075, 14), new THREE.MeshStandardMaterial({ color: '#f2b24a', metalness: 1, roughness: 0.25, side: THREE.DoubleSide }), { at: [0.07, 0, 0], scale: [1, 0.62, 1], rot: [0.5, 0, 0] });
    const arm = new THREE.Group();
    arm.add(b);
    arm.rotation.z = (i / 4) * TAU;
    blades.add(arm);
  }
  blades.add(M(cyl(0.02, 0.03, 12), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  blades.position.z = 0.05;
  head.add(blades);
  for (const [z, rr] of [[0.02, 0.16], [0.05, 0.165], [0.08, 0.16]]) head.add(M(new THREE.TorusGeometry(rr, 0.004, 5, 32), brass(0.25), { at: [0, 0, z], cast: false }));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU, c = Math.cos(a), s = Math.sin(a);
    head.add(M(pipe([[c * 0.03, s * 0.03, 0.1], [c * 0.12, s * 0.12, 0.095], [c * 0.16, s * 0.16, 0.08], [c * 0.165, s * 0.165, 0.05], [c * 0.16, s * 0.16, 0.02], [c * 0.05, s * 0.05, -0.0]], 0.003, 4, 20), brass(0.25), { cast: false }));
  }
  head.add(M(cyl(0.028, 0.006, 12), brass(0.2), { at: [0, 0, 0.1], rot: [Math.PI / 2, 0, 0], cast: false }));
  head.position.set(0, 0.2, 0);
  g.add(head);
  g.userData.blades = blades;
  return g;
}
// Table radio: a round-shouldered wooden case, a cloth grille, a lit dial and three knobs.
export function radio() {
  const g = new THREE.Group(), wd = wood(WALNUT, 121, 0.3, 0.9);
  const s = new THREE.Shape();
  s.moveTo(-0.17, 0); s.lineTo(0.17, 0); s.lineTo(0.17, 0.2); s.absarc(0, 0.2, 0.17, 0, Math.PI, false); s.lineTo(-0.17, 0); // arch
  const body = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 20 });
  body.translate(0, 0, -0.1);
  g.add(M(body, wd));
  const grille = card(memo('radioGrille', () => canvasTex(128, 128, (c, W, H) => {
    c.fillStyle = '#b89a62'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(70,46,24,0.6)'; c.lineWidth = 2;
    for (let i = 0; i < W; i += 6) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, H); c.moveTo(0, i); c.lineTo(W, i); c.stroke(); }
  })), 0.22, 0.15, { rough: 0.95 });
  grille.geometry = new THREE.CircleGeometry(0.105, 28);
  grille.position.set(0, 0.24, 0.112);
  g.add(grille);
  for (const x of [-0.035, 0, 0.035]) g.add(M(rbox(0.01, 0.2, 0.008, 0.003, 1), wd, { at: [x, 0.24, 0.116], cast: false }));
  g.add(M(rbox(0.12, 0.035, 0.006, 0.003, 1), glow('#ffcf7a', 1.7), { at: [0, 0.095, 0.112], cast: false }));
  g.add(M(rbox(0.004, 0.035, 0.008, 0.001, 1), matte('#b3262a', 0.5), { at: [0.02, 0.095, 0.114], cast: false }));
  for (const x of [-0.1, 0, 0.1]) g.add(M(cyl(0.017, 0.02, 14), matte('#2a2026', 0.4), { at: [x, 0.045, 0.118], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
// Mechanical calculator: a sloped bank of round keys, a carriage of number wheels and a crank.
export function calculator({ color = '#3f4a44' } = {}) {
  const g = new THREE.Group(), en = paint(color, { roughness: 0.35 });
  g.add(M(rbox(0.36, 0.09, 0.34, 0.02), en, { at: [0, 0.045, 0] }));
  g.add(M(rbox(0.34, 0.012, 0.25, 0.006, 1), matte('#22202a', 0.6), { at: [0, 0.105, 0.03], rot: [0.28, 0, 0] }));
  const keys = [];
  for (let c = 0; c < 8; c++) for (let rw = 0; rw < 7; rw++) keys.push([(c - 3.5) * 0.038, 0.135 - rw * 0.0085, -0.07 + rw * 0.031, c]);
  g.add(scatter(cyl(0.011, 0.014, 10), matte('#ffffff', 0.4), keys.length, (i, d) => { d.position.set(keys[i][0], keys[i][1], keys[i][2]); d.rotation.x = 0.28; return keys[i][3] % 3 === 2 ? '#b3262a' : keys[i][3] % 3 ? '#efe6d0' : '#24232b'; }, { cast: true, colors: ['#efe6d0'] }));
  const car = new THREE.Group();
  car.add(M(rbox(0.42, 0.06, 0.08, 0.015), en));
  car.add(scatter(cyl(0.018, 0.022, 12), matte('#efe6d0', 0.4), 10, (i, d) => { d.position.set((i - 4.5) * 0.036, 0.022, 0.01); d.rotation.z = Math.PI / 2; }, { cast: false }));
  car.position.set(0.02, 0.15, -0.14);
  g.add(car);
  g.add(M(pipe([[0.19, 0.07, 0.02], [0.24, 0.07, 0.02], [0.24, 0.13, 0.02], [0.28, 0.13, 0.02]], 0.008, 6, 14), steel(0.2)));
  g.add(M(cyl(0.014, 0.05, 10), wood(EBONY, 131), { at: [0.3, 0.13, 0.02], rot: [0, 0, Math.PI / 2] }));
  return g;
}
// A small table (typing table, side table). userData.top = y of the top.
export function smallTable({ w = 1.0, d = 0.5, h = 0.7, base = OAK, shelf = true } = {}) {
  const g = new THREE.Group(), wd = wood(base, 141);
  g.add(M(rbox(w, 0.04, d, 0.012), wd, { at: [0, h - 0.02, 0] }));
  g.add(M(rbox(w - 0.1, 0.07, d - 0.1, 0.008, 1), wd, { at: [0, h - 0.075, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.05, h - 0.04, 0.05, 0.01), wd, { at: [x * (w / 2 - 0.06), (h - 0.04) / 2, z * (d / 2 - 0.06)] }));
  if (shelf) g.add(M(rbox(w - 0.12, 0.025, d - 0.12, 0.006, 1), wd, { at: [0, 0.2, 0] }));
  g.add(blob(w + 0.3, d + 0.3, { opacity: 0.36 }));
  g.userData.top = h;
  return g;
}
// Easel: an A-frame with a rear leg, a ledge and a top clamp, holding a framed pin board.
// userData.board = a group at the board's centre whose +z is the board face (add charts and cards to it).
export function easel({ w = 1.3, h = 1.7, bottom = 0.58, lean = 0.12, base = PINE } = {}) {
  const g = new THREE.Group(), wd = wood(base, 151, 0.45, 0.45), top = bottom + h;
  const tilt = new THREE.Group(); // everything that leans back
  tilt.rotation.x = -lean;
  g.add(tilt);
  for (const s of [-1, 1]) tilt.add(M(rbox(0.055, top + 0.25, 0.04, 0.01), wd, { at: [s * (w * 0.36 - (top / 2) * 0.0), (top + 0.25) / 2, -0.03], rot: [0, 0, s * 0.045] }));
  tilt.add(M(rbox(w * 0.9, 0.05, 0.04, 0.01), wd, { at: [0, bottom * 0.55, -0.03] }));
  tilt.add(M(rbox(w + 0.06, 0.035, 0.11, 0.01), wd, { at: [0, bottom - 0.02, 0.03] })); // ledge
  tilt.add(M(rbox(w + 0.06, 0.03, 0.02, 0.006, 1), wd, { at: [0, bottom + 0.005, 0.08] }));
  tilt.add(M(rbox(0.07, 0.4, 0.04, 0.01), wd, { at: [0, top + 0.1, -0.03] }));
  tilt.add(M(rbox(0.16, 0.05, 0.07, 0.01), wd, { at: [0, top + 0.02, 0.01] })); // clamp
  tilt.add(M(cyl(0.014, 0.05, 10), brass(0.2), { at: [0, top + 0.02, 0.06], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(0.02, 0.006, 6, 12), brass(0.2), { at: [0, top + 0.02, 0.09] }));
  for (const s of [-1, 1]) tilt.add(M(cyl(0.012, 0.03, 8), brass(0.25), { at: [s * w * 0.33, bottom * 0.55, 0.0], rot: [Math.PI / 2, 0, 0] }));
  // rear leg, hinged at the top
  const back = Math.tan(0.36) * (top + 0.1);
  g.add(M(pipe([[0, (top + 0.1) * Math.cos(lean), -(top + 0.1) * Math.sin(lean) - 0.04], [0, 0.02, -back - 0.1]], 0.024, 8, 6), wd));
  g.add(M(pipe([[0, bottom * 0.6, -0.1], [0, bottom * 0.62, -back * 0.62]], 0.008, 6, 4), brass(0.3)));
  const board = new THREE.Group();
  board.position.set(0, bottom + h / 2, 0.012);
  const cork = memo('cork', () => canvasTex(256, 256, (c, W, H) => {
    const q = rng(77);
    c.fillStyle = '#b08a5c'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${q() < 0.5 ? '70,44,24' : '230,200,150'},${0.08 + q() * 0.14})`; c.beginPath(); c.arc(q() * W, q() * H, 1 + q() * 3, 0, TAU); c.fill(); }
  }, { repeat: [3, 4] }));
  board.add(M(new THREE.BoxGeometry(w, h, 0.02), mapped(cork, 0.95)));
  for (const s of [-1, 1]) {
    board.add(M(rbox(0.045, h + 0.045, 0.034, 0.008, 1), wd, { at: [s * (w / 2), 0, 0.004] }));
    board.add(M(rbox(w + 0.045, 0.045, 0.034, 0.008, 1), wd, { at: [0, s * (h / 2), 0.004] }));
  }
  tilt.add(board);
  g.add(blob(w + 0.3, 1.1, { opacity: 0.36 }));
  g.userData = { board, face: 0.011 };
  return g;
}
export function pin(color = '#b3262a') {
  return G(M(new THREE.SphereGeometry(0.014, 10, 8), paint(color), { at: [0, 0, 0.018], cast: false }), M(cyl(0.002, 0.02, 4), steel(0.3), { at: [0, 0, 0.008], rot: [Math.PI / 2, 0, 0], cast: false }));
}

// ---- ceiling ---------------------------------------------------------------------
// Schoolhouse pendant: brass canopy and rod, a glowing milk-glass globe. Hangs from y = 0 down to -drop.
export function pendant({ drop = 0.75, r = 0.19, lit = true } = {}) {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [0.09, 0], [0.085, -0.02], [0.03, -0.05], [0, -0.05]], 20), brass(0.22)));
  g.add(M(cyl(0.012, drop - r * 1.6, 8), brass(0.22), { at: [0, -(drop - r * 1.6) / 2 - 0.03, 0] }));
  g.add(M(lathe([[0.03, 0], [0.09, -0.03], [0.1, -0.07], [0.085, -0.075], [0.03, -0.02]], 20), brass(0.2), { at: [0, -(drop - r * 1.75), 0] }));
  const ball = lathe([[0.075, 0.9], [0.5, 0.78], [0.86, 0.45], [1, 0], [0.9, -0.42], [0.6, -0.8], [0.2, -0.98], [0, -1]].map(([a, b]) => [a * r, b * r]), 28);
  g.add(M(ball, lit ? glow('#ffe6b4', 1.55) : paint('#efe9da'), { at: [0, -drop + r * 0.1, 0], cast: false }));
  g.add(M(new THREE.SphereGeometry(0.018, 8, 6), brass(0.2), { at: [0, -drop - r * 0.92, 0], cast: false }));
  g.userData.bulb = new THREE.Vector3(0, -drop + r * 0.1, 0);
  return g;
}

// ---- openings -------------------------------------------------------------------
// Sash window for a hole w wide from y = sill to y = top in a wall whose room face is z = 0 (the room is at +z).
// Casing, sill and apron, two sashes with glazing bars, glass, a roller blind drawn down to `blind`, a brass rod with
// two curtains. Everything but the glass casts a shadow, so sunlight through it throws the pane pattern on the floor.
export function sashWindow({ w = 2.0, sill = 0.95, top = 3.1, blind = 2.7, wall = 0.24, color = '#d6cbb2', curtain = '#6e3632', cols = 2, rows = 3 } = {}) {
  const g = new THREE.Group(), en = paint(color, { roughness: 0.45, clearcoat: 0.4 }), h = top - sill, cy = sill + h / 2;
  const c = 0.11; // casing width
  for (const s of [-1, 1]) g.add(M(rbox(c, h + c * 2, 0.06, 0.012), en, { at: [s * (w / 2 + c / 2), cy, 0.03] }));
  g.add(M(rbox(w + c * 2 + 0.08, c * 1.2, 0.08, 0.012), en, { at: [0, top + c * 0.6, 0.04] }));
  g.add(M(rbox(w + c * 2 + 0.14, 0.05, 0.3, 0.012), wood(OAK, 161), { at: [0, sill - 0.025, -wall / 2 + 0.13] })); // sill board
  g.add(M(rbox(w + c * 2, 0.1, 0.04, 0.01), en, { at: [0, sill - 0.1, 0.02] })); // apron
  // reveal (the cut through the wall)
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.02, h, wall), en, { at: [s * (w / 2 - 0.01), cy, -wall / 2] }));
  g.add(M(new THREE.BoxGeometry(w, 0.02, wall), en, { at: [0, top - 0.01, -wall / 2] }));
  // sashes: frame bars in the middle of the wall
  const z = -wall * 0.55, bar = 0.05;
  for (const s of [-1, 1]) g.add(M(rbox(bar, h, 0.045, 0.008, 1), en, { at: [s * (w / 2 - bar / 2 - 0.02), cy, z] }));
  for (const y of [sill + bar / 2, top - bar / 2]) g.add(M(rbox(w - 0.04, bar, 0.045, 0.008, 1), en, { at: [0, y, z] }));
  g.add(M(rbox(w - 0.04, bar * 1.25, 0.06, 0.008, 1), en, { at: [0, sill + h * 0.5, z] })); // meeting rail
  for (let i = 1; i < cols; i++) g.add(M(rbox(0.032, h, 0.035, 0.006, 1), en, { at: [-w / 2 + (w * i) / cols, cy, z] }));
  for (let j = 1; j < rows * 2; j++) if (j !== rows) g.add(M(rbox(w - 0.04, 0.03, 0.035, 0.006, 1), en, { at: [0, sill + (h * j) / (rows * 2), z] }));
  g.add(M(new THREE.PlaneGeometry(w - 0.04, h - 0.04), glass('#cfe2ea', 0.16), { at: [0, cy, z], cast: false, receive: false }));
  for (const x of [-0.12, 0.12]) g.add(M(rbox(0.07, 0.022, 0.035, 0.008, 1), brass(0.22), { at: [x, sill + bar + 0.03, z + 0.035], cast: false })); // sash lifts
  g.add(M(cyl(0.022, 0.03, 12), brass(0.2), { at: [0, sill + h * 0.5 + 0.03, z + 0.04], rot: [Math.PI / 2, 0, 0], cast: false })); // catch
  // roller blind
  const bz = -wall * 0.22;
  g.add(M(cyl(0.03, w - 0.06, 12), en, { at: [0, top - 0.05, bz], rot: [0, 0, Math.PI / 2] }));
  if (blind < top - 0.08) {
    g.add(M(new THREE.BoxGeometry(w - 0.1, top - 0.05 - blind, 0.006), new THREE.MeshStandardMaterial({ color: '#d8c79c', roughness: 0.9, emissive: new THREE.Color('#e8b46a'), emissiveIntensity: 0.32 }), { at: [0, (top - 0.05 + blind) / 2, bz] }));
    g.add(M(rbox(w - 0.08, 0.03, 0.016, 0.006, 1), wood(OAK, 163), { at: [0, blind, bz] }));
    g.add(M(cyl(0.002, 0.24, 4), matte('#d9c8a2', 0.9), { at: [0, blind - 0.13, bz], cast: false }), M(new THREE.TorusGeometry(0.022, 0.005, 6, 14), brass(0.2), { at: [0, blind - 0.27, bz], cast: false }));
  }
  // rod and curtains
  const ry = top + 0.3, rz = 0.14;
  g.add(M(cyl(0.016, w + 0.9, 10), brass(0.2), { at: [0, ry, rz], rot: [0, 0, Math.PI / 2] }));
  for (const s of [-1, 1]) {
    g.add(M(new THREE.SphereGeometry(0.035, 12, 8), brass(0.18), { at: [s * (w / 2 + 0.47), ry, rz] }));
    g.add(M(pipe([[s * (w / 2 + 0.4), ry, rz], [s * (w / 2 + 0.4), ry, 0.02]], 0.01, 6, 3), brass(0.25)));
    const cw = 0.44, ch = ry - 0.06, geo = new THREE.PlaneGeometry(cw, ch, 28, 10), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), gather = 1 - 0.28 * Math.exp(-((y + ch * 0.12) ** 2) / 0.05); // pinched where a tie-back holds it
      p.setX(i, x * gather + s * (1 - gather) * 0.1);
      p.setZ(i, Math.sin((x / cw) * 26) * 0.035 + Math.sin((x / cw) * 9 + y * 2) * 0.012);
    }
    geo.computeVertexNormals();
    g.add(M(geo, new THREE.MeshStandardMaterial({ color: curtain, roughness: 0.92, side: THREE.DoubleSide }), { at: [s * (w / 2 + 0.2), ch / 2 + 0.04, rz] }));
    g.add(M(new THREE.TorusGeometry(0.15, 0.014, 6, 20), matte('#c9a24a', 0.6), { at: [s * (w / 2 + 0.215), ch * 0.38 + 0.04, rz], rot: [Math.PI / 2, 0, 0], scale: [1, 0.42, 1] })); // tie-back
    for (let i = 0; i < 5; i++) g.add(M(new THREE.TorusGeometry(0.024, 0.005, 6, 12), brass(0.2), { at: [s * (w / 2 + 0.02 + i * 0.09), ry, rz], rot: [0, Math.PI / 2, 0], cast: false }));
  }
  return g;
}
// Office door for an opening w wide and h high in a wall whose room face is z = 0 (room at +z), hinged on the -x side
// (`hinge: 1` puts the hinges on the +x side) and swung into the room by `open` radians. A frosted glass panel above,
// a name plate under it (on the corridor face, which turns toward the room as the door opens), brass knob, hinges
// and kick plate, a raised panel below. userData: { leaf, plate, hinge }
export function officeDoor({ w = 1.0, h = 2.3, open = 1.45, plateTex = null, base = OAK, wall = 0.24, hinge: hs = -1 } = {}) {
  const fe = -hs; // which way the free edge lies from the hinge when shut
  const g = new THREE.Group(), wd = wood(base, 171), dk = wood(shade(base, -0.06), 172), c = 0.1;
  for (const s of [-1, 1]) g.add(M(rbox(c, h + c, 0.07, 0.012), dk, { at: [s * (w / 2 + c / 2), (h + c) / 2, 0.03] }));
  g.add(M(rbox(w + c * 2 + 0.06, c, 0.08, 0.012), dk, { at: [0, h + c / 2, 0.035] }));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.03, h, wall), dk, { at: [s * (w / 2 - 0.015), h / 2, -wall / 2] }));
  g.add(M(new THREE.BoxGeometry(w, 0.03, wall), dk, { at: [0, h - 0.015, -wall / 2] }));
  const hinge = new THREE.Group();
  hinge.position.set(-fe * (w / 2 - 0.03), 0, 0.0);
  hinge.rotation.y = -fe * open; // the free edge swings toward +z
  const leaf = new THREE.Group();
  leaf.position.x = (fe * (w - 0.06)) / 2;
  hinge.add(leaf);
  const lw = w - 0.06, lh = h - 0.04, t = 0.05;
  // stiles and rails round a glass panel and two wood panels
  const gy0 = lh * 0.6, gy1 = lh * 0.92, st = 0.13;
  for (const s of [-1, 1]) leaf.add(M(rbox(st, lh, t, 0.008, 1), wd, { at: [s * (lw / 2 - st / 2), lh / 2 + 0.01, 0] }));
  for (const [y0, y1] of [[0, 0.2], [gy0 - 0.34, gy0], [gy1, lh]]) leaf.add(M(rbox(lw - st * 2 + 0.01, y1 - y0, t, 0.008, 1), wd, { at: [0, (y0 + y1) / 2 + 0.01, 0] }));
  leaf.add(M(rbox(lw - st * 2 - 0.04, gy0 - 0.34 - 0.2 - 0.04, t * 0.6, 0.012), dk, { at: [0, (0.2 + gy0 - 0.34) / 2 + 0.01, 0] })); // lower raised panel
  const ft = memo('frost', () => canvasTex(256, 256, (c, W, H) => {
    const q = rng(91), gr = c.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, '#d9dccf'); gr.addColorStop(0.5, '#bfc7bd'); gr.addColorStop(1, '#a9b3ad');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${q() < 0.5 ? '255,255,248' : '70,84,84'},${0.03 + q() * 0.05})`; c.beginPath(); c.arc(q() * W, q() * H, 1 + q() * 3.5, 0, TAU); c.fill(); } // pebbled
    c.fillStyle = 'rgba(255,255,250,0.2)';
    for (const x of [30, 86]) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + 34, H); c.lineTo(x + 150, 0); c.lineTo(x + 116, 0); c.fill(); } // sheen
  }));
  const frost = new THREE.MeshPhysicalMaterial({ map: ft, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.25, emissive: new THREE.Color('#fff2d2'), emissiveMap: ft, emissiveIntensity: 0.3 });
  leaf.add(M(new THREE.BoxGeometry(lw - st * 2 + 0.01, gy1 - gy0, 0.012), frost, { at: [0, (gy0 + gy1) / 2 + 0.01, 0] }));
  leaf.add(M(rbox(0.02, gy1 - gy0, 0.02, 0.004, 1), wd, { at: [0, (gy0 + gy1) / 2 + 0.01, 0], cast: false }));
  // corridor face is -z of the leaf
  const plate = new THREE.Group();
  if (plateTex) {
    const pw = lw - st * 2 + 0.18, ph = 0.31;
    plate.add(M(rbox(pw + 0.03, ph + 0.03, 0.012, 0.006, 1), brass(0.25), { at: [0, 0, 0] }));
    const p = card(plateTex, pw, ph, { rough: 0.45 });
    p.position.z = 0.0075;
    plate.add(p);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) plate.add(M(new THREE.SphereGeometry(0.008, 8, 6), brass(0.2), { at: [sx * (pw / 2 - 0.004), sy * (ph / 2 - 0.004), 0.008], cast: false }));
    plate.position.set(0, gy0 - 0.17 + 0.01, -t / 2 - 0.007);
    plate.rotation.y = Math.PI;
    leaf.add(plate);
  }
  for (const s of [-1, 1]) {
    leaf.add(M(rbox(lw - 0.03, 0.17, 0.004, 0.002, 1), brass(0.3), { at: [0, 0.1, s * (t / 2 + 0.002)], cast: false })); // kick plates
    leaf.add(M(lathe([[0, 0], [0.036, 0], [0.036, 0.006], [0.014, 0.012], [0.012, 0.04], [0.03, 0.055], [0.036, 0.075], [0.026, 0.092], [0, 0.096]], 18), brass(0.16), { at: [fe * (lw / 2 - 0.075), lh * 0.385, s * (t / 2)], rot: [s * Math.PI / 2, 0, 0] }));
    leaf.add(M(rbox(0.05, 0.16, 0.004, 0.002, 1), brass(0.28), { at: [fe * (lw / 2 - 0.075), lh * 0.385, s * (t / 2 + 0.002)], cast: false }));
  }
  for (const y of [0.25, lh / 2, lh - 0.25]) hinge.add(M(cyl(0.012, 0.11, 8), brass(0.22), { at: [0, y, 0.0] }));
  g.add(hinge);
  g.userData = { leaf, plate, hinge };
  return g;
}

// ---- the city outside a window -----------------------------------------------------
// A toy skyline for the far side of a window: flat-shaded blocks with lit windows in three depths, roof water towers,
// two warm haze sheets and a painted sky. Unlit on purpose (it is a backdrop, and nothing in it casts a shadow into the room).
// The viewer is near the origin looking toward -z; `eye` is the floor height of the room above the street.
// userData: { sky (material), haze: [materials], mats: [building materials] } for grading by time of day.
export function cityBackdrop({ seed = 1, eye = 38, hazeColor = '#f0cf9e', skyTop = '#7d98bf', skyLow = '#f7dcab', near = -9, far = -70 } = {}) {
  const g = new THREE.Group(), r = rng(seed), col = new THREE.Color(), hz = new THREE.Color(hazeColor).lerp(new THREE.Color('#b9a0b4'), 0.6);
  const mats = [];
  const basic = (o) => { const m = new THREE.MeshBasicMaterial({ fog: false, ...o }); mats.push(m); return m; };
  const facade = (base, k, lit, sd) => {
    const q = rng(sd), b = new THREE.Color(base).lerp(hz, k);
    return canvasTex(128, 256, (c, W, H) => {
      c.fillStyle = hx(b); c.fillRect(0, 0, W, H);
      const cols = 6, rows = 16, cw = W / cols, ch = H / rows;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const on = q() < lit;
        col.set(on ? '#ffd98a' : '#3a4460').lerp(hz, on ? k * 0.5 : k * 0.85 + 0.1);
        c.fillStyle = hx(col);
        c.fillRect(i * cw + cw * 0.24, j * ch + ch * 0.2, cw * 0.52, ch * 0.58);
      }
      c.fillStyle = 'rgba(30,20,30,0.12)';
      for (let j = 0; j < rows; j += 4) c.fillRect(0, j * ch, W, 2);
    });
  };
  const BASES = ['#6e4640', '#77584e', '#5a5466', '#80634e', '#4f4a5a', '#744f50'];
  // one block: a stack of one to three boxes, each a little narrower
  const block = (x, z, w, d, topY, k, lit) => {
    const base = BASES[Math.floor(r() * BASES.length)], steps = topY > eye * 0 + 6 && r() < 0.6 ? 3 : r() < 0.4 ? 2 : 1;
    const side = basic({ color: new THREE.Color(base).offsetHSL(0.02, 0.05, 0.12).lerp(hz, k * 0.8 + 0.08) }); // the sunlit flank
    const roof = basic({ color: new THREE.Color(base).offsetHSL(0, -0.1, -0.1).lerp(hz, k) });
    let y1 = topY, ww = w, dd = d;
    const out = [];
    for (let s = 0; s < steps; s++) {
      const y0 = s === steps - 1 ? -eye : y1 - (2 + r() * 4) * (1 + s);
      const tex = facade(base, k, lit, Math.floor(r() * 1e6));
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(Math.max(1, Math.round(ww / 2.6)), Math.max(1, Math.round((y1 - y0) / 12)));
      const front = basic({ map: tex });
      const m = new THREE.Mesh(new THREE.BoxGeometry(ww, y1 - y0, dd), [side, side, roof, roof, front, front]);
      m.position.set(x, (y0 + y1) / 2, z);
      g.add(m);
      out.push({ x, y1, ww, dd });
      y1 = y0; ww *= 1.25 + r() * 0.2; dd *= 1.2;
    }
    return { x, z, w, d, topY, roof, k };
  };
  const waterTower = (b, sx) => {
    const dark = basic({ color: new THREE.Color('#4a3328').lerp(hz, b.k * 0.8) }), lite = basic({ color: new THREE.Color('#7a5236').lerp(hz, b.k * 0.8) });
    const t = new THREE.Group(), s = 0.55 + r() * 0.25;
    t.add(new THREE.Mesh(cyl(0.9, 1.5, 14), lite));
    t.children[0].position.y = 2.25;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.02, 0.7, 14), dark);
    cone.position.y = 3.35;
    t.add(cone);
    for (const y of [1.8, 2.3, 2.8]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.91, 0.03, 4, 16), dark); h.rotation.x = Math.PI / 2; h.position.y = y; t.add(h); }
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.5, 0.09), dark); l.position.set(x * 0.6, 0.75, z * 0.6); t.add(l); }
    for (const a of [0, Math.PI / 2]) { const br = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.06, 0.06), dark); br.position.y = 0.7; br.rotation.set(0, a + Math.PI / 4, 0.5); t.add(br); }
    t.scale.setScalar(s * (1 + Math.abs(b.z) / 60));
    t.position.set(b.x + sx * b.w * 0.25, b.topY, b.z + b.d * 0.2);
    g.add(t);
  };
  const stuff = (b) => { // parapet, stair house, chimney
    const m = basic({ color: new THREE.Color('#5a4a48').lerp(hz, b.k * 0.9) });
    const p = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.3, 0.9, b.d * 0.3), m);
    p.position.set(b.x - b.w * 0.2, b.topY + 0.45, b.z);
    g.add(p);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.5, 0.4), m);
    ch.position.set(b.x + b.w * 0.36, b.topY + 0.75, b.z - b.d * 0.2);
    g.add(ch);
  };
  // near roofs: just below and round eye level, with the water towers
  let x = -16;
  while (x < 16) {
    const w = 3.2 + r() * 3.5, z = near - r() * 5, b = block(x + w / 2, z - 2, w, 5, -3.2 + r() * 5.2, 0.1 + r() * 0.08, 0.32);
    if (r() < 0.75) waterTower(b, r() < 0.5 ? -1 : 1);
    stuff(b);
    x += w + 0.3 + r() * 1.4;
  }
  // middle distance: taller, with setbacks
  x = -34;
  while (x < 34) {
    const w = 4 + r() * 5, z = -22 - r() * 14, b = block(x + w / 2, z, w, 6, -1 + r() * 11, 0.26 + r() * 0.12, 0.42);
    if (r() < 0.3) waterTower(b, 1);
    if (r() < 0.35) { const m = basic({ color: new THREE.Color('#4a4450').lerp(hz, b.k) }); const a = new THREE.Mesh(new THREE.ConeGeometry(0.5, 4 + r() * 5, 6), m); a.position.set(b.x, b.topY + 2.5, b.z); g.add(a); }
    x += w + r() * 2.5;
  }
  // far: pale silhouettes, and one stepped tower with a spire
  x = -70;
  while (x < 70) {
    const w = 5 + r() * 8, b = block(x + w / 2, far + r() * 14, w, 8, 2 + r() * 16, 0.52 + r() * 0.12, 0.25);
    void b;
    x += w + r() * 4;
  }
  {
    const k = 0.5, m = basic({ color: new THREE.Color('#6b6470').lerp(hz, k) }), ms = basic({ color: new THREE.Color('#8a7a78').lerp(hz, k) });
    let y = -eye, w = 9;
    for (const hgt of [eye + 14, 7, 5, 4, 3]) { const s = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, w), [ms, ms, m, m, m, m]); s.position.set(7.5, y + hgt / 2, far + 18); g.add(s); y += hgt; w *= 0.7; }
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.7, 9, 8), m);
    sp.position.set(7.5, y + 4.5, far + 18);
    g.add(sp);
  }
  // haze sheets between the depths, and the sky
  const hazeMat = (o) => new THREE.MeshBasicMaterial({ color: hazeColor, transparent: true, opacity: o, depthWrite: false, fog: false });
  const haze = [hazeMat(0.1), hazeMat(0.17)];
  const h1 = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), haze[0]);
  h1.position.set(0, 0, near - 9);
  const h2 = new THREE.Mesh(new THREE.PlaneGeometry(260, 160), haze[1]);
  h2.position.set(0, 0, -40);
  g.add(h1, h2);
  const skyTex = canvasTex(512, 512, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, skyTop); gr.addColorStop(0.5, skyTop); gr.addColorStop(0.6, '#a9b4cc'); gr.addColorStop(0.652, '#e6c4a8'); gr.addColorStop(0.69, skyLow); gr.addColorStop(1, hazeColor);
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const sun = c.createRadialGradient(W * 0.455, H * 0.67, 2, W * 0.455, H * 0.67, W * 0.2);
    sun.addColorStop(0, 'rgba(255,240,200,0.95)'); sun.addColorStop(0.3, 'rgba(255,214,150,0.4)'); sun.addColorStop(1, 'rgba(255,214,150,0)');
    c.fillStyle = sun; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { // long soft clouds
      const cx = W * (0.3 + r() * 0.4), cy = H * (0.5 + r() * 0.15);
      for (let k = 0; k < 7; k++) {
        c.fillStyle = `rgba(255,${226 + r() * 20},${200 + r() * 30},${0.1 + r() * 0.12})`;
        c.beginPath();
        c.ellipse(cx + (r() - 0.5) * 50, cy + (r() - 0.5) * 5, 14 + r() * 26, 2 + r() * 3.5, 0, 0, TAU);
        c.fill();
      }
    }
  });
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, fog: false });
  skyMat.color.setScalar(1.25); // a little over white at the horizon, so the window blooms
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(420, 240), skyMat);
  sky.position.set(0, 46, far - 30);
  g.add(sky);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  g.userData = { sky: skyMat, haze, mats };
  return g;
}

// A warm shaft of window light hanging in the air: a few faint additive sheets from the window toward the floor.
// from: [x0, x1, y0, y1] of the opening at z = 0; dirn: the way the light travels (unit vector); len in metres.
export function lightShaft({ from, dirn, len = 5, color = '#ffd9a0', opacity = 0.05, sheets = 5 } = {}) {
  const g = new THREE.Group(), [x0, x1, y0, y1] = from;
  const fade = memo('shaftFade', () => canvasTex(64, 256, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, '#777'); gr.addColorStop(1, '#000');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const e = c.createLinearGradient(0, 0, W, 0);
    e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(0.25, 'rgba(0,0,0,0)'); e.addColorStop(0.75, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)');
    c.fillStyle = e; c.fillRect(0, 0, W, H);
  }, { srgb: false }));
  const mat = new THREE.MeshBasicMaterial({ color, map: fade, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const d = new THREE.Vector3(...dirn).normalize().multiplyScalar(len);
  for (let i = 0; i < sheets; i++) {
    const y = y0 + ((y1 - y0) * (i + 0.5)) / sheets;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([x0, y, 0, x1, y, 0, x0 + d.x, y + d.y, d.z, x1 + d.x, y + d.y, d.z], 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2));
    geo.setIndex([0, 2, 1, 1, 2, 3]);
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = 5;
    g.add(m);
  }
  return g;
}
