// Shared kit: ink, toon materials, painted canvas textures, batched models, buildings and props.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const INK = '#2b232c';
export const CREAM = '#f6efe0';

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shade(hex, amt) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, amt);
  return '#' + c.getHexString();
}

// ---- materials -------------------------------------------------------------
// 3-band anime cel ramp: luminous lifted shadow floor so shaded surfaces stay rich & colorful.
const grad = new THREE.DataTexture(new Uint8Array([88, 88, 178, 178, 255, 255]), 6, 1, THREE.RedFormat);
grad.minFilter = THREE.NearestFilter;
grad.magFilter = THREE.NearestFilter;
grad.needsUpdate = true;

// fills sit slightly back so the ink edge lines win the depth test
const PO = { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 };
export const edgeMat = new THREE.LineBasicMaterial({ color: INK });

// Silky-clean edge crease array (01_exact_beach_taper: zero jittery wobble, clean calligraphic contours).
export function wobbleEdgeArray(pos) {
  return new Float32Array(pos);
}

export function edgeLines(geo, ang = 1) {
  const eg = new THREE.EdgesGeometry(geo, ang);
  return new THREE.LineSegments(eg, edgeMat);
}
const cache = new Map();
export function toon(color) {
  const k = 't' + color;
  if (!cache.has(k)) cache.set(k, new THREE.MeshToonMaterial({ color, gradientMap: grad, ...PO }));
  return cache.get(k);
}
export function toonMap(tex, extra = {}) {
  return new THREE.MeshToonMaterial({ map: tex, gradientMap: grad, ...PO, ...extra });
}
export function flat(color) {
  const k = 'f' + color;
  if (!cache.has(k)) cache.set(k, new THREE.MeshBasicMaterial({ color, ...PO }));
  return cache.get(k);
}
// 01_exact_beach_taper Sun-Directional Calligraphic Inverted-Hull Material:
// Silky-smooth 1:5 tapered brush stroke — razor-thin on sunlit upper-left faces,
// sweeping bold & weighted on shaded lower-right contours (zero noise/fuzz).
export const hullMat = new THREE.ShaderMaterial({
  uniforms: {
    uColor: { value: new THREE.Color(INK) },
    uSunDir: { value: new THREE.Vector3(-0.62, 0.70, 0.35).normalize() },
    uTaper: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    uniform vec3 uSunDir;
    uniform float uTaper;
    void main() {
      vec3 wn = normalize(mat3(modelMatrix) * normal);
      // 0.0 on sunlit upper-left rim -> 1.0 on shaded lower-right rim
      float shadowAlign = clamp(0.5 - 0.5 * dot(wn, uSunDir), 0.0, 1.0);
      float taper = pow(shadowAlign, 1.35);
      // Extrude subtly on sunlit side, sweep boldly on shadow side
      // uTaper = 1: 01_exact_beach_taper sweep; uTaper = 0: 00_clean_base thin even line
      float extra = mix(0.006, mix(-0.003, 0.042, taper), uTaper);
      vec3 pos = position + normal * extra;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    void main() {
      gl_FragColor = vec4(uColor, 1.0);
      #include <colorspace_fragment>
    }
  `,
  side: THREE.BackSide,
});
const asMat = (m) => (typeof m === 'string' ? toon(m) : m);

// Outline style for the whole render. 'clean' = 00_clean_base (crisp, thin, even line all round): the HOUSE STYLE, chosen
// by the user on 2026-11-24 after comparing both on 004. 'taper' = 01_exact_beach_taper (thin sunlit rim, bold 1:5 shadow
// sweep), kept as an alternative. Call before buildWorld(): character art is drawn at build time.
export const STYLE = { stroke: 'clean' };
export function setStroke(s) {
  STYLE.stroke = s === 'clean' ? 'clean' : 'taper';
  hullMat.uniforms.uTaper.value = STYLE.stroke === 'clean' ? 0 : 1;
}

// ---- painted textures ------------------------------------------------------
export function tex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

export function wear(c, w, h, r, o = {}) {
  const { stains = 6, chips = 10, scratches = 8, dark = '50,25,25', light = '255,244,222' } = o;
  for (let i = 0; i < stains; i++) {
    const x = r() * w, y = r() * h, rad = (0.06 + r() * 0.2) * w;
    const g = c.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(${dark},${0.1 + r() * 0.1})`);
    g.addColorStop(1, `rgba(${dark},0)`);
    c.fillStyle = g;
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < chips; i++) {
    const x = r() * w, y = r() * h, rad = (0.006 + r() * 0.016) * w, n = 4 + Math.floor(r() * 3);
    c.fillStyle = `rgba(${light},${0.35 + r() * 0.3})`;
    c.beginPath();
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 6.283 + r() * 0.6, rr = rad * (0.6 + r() * 0.7);
      k ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
    c.fill();
  }
  c.lineCap = 'round';
  for (let i = 0; i < scratches; i++) {
    const x = r() * w, y = r() * h, a = r() * 6.283, l = (0.04 + r() * 0.14) * w;
    c.strokeStyle = `rgba(${dark},${0.18 + r() * 0.2})`;
    c.lineWidth = 1 + r() * 1.6;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.4);
    c.stroke();
  }
}

const texCache = new Map();
const memo = (k, f) => {
  if (!texCache.has(k)) texCache.set(k, f());
  return texCache.get(k);
};

// 2 m x 2 m painted brick tile.
export function brickTex(base, seed = 1) {
  return memo('brick' + base + seed, () =>
    tex(512, 512, (c, w, h) => {
      const r = rng(seed);
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      const ch = h / 16, bw = w / 6;
      for (let j = 0; j < 16; j++) {
        const off = (j % 2) * bw * 0.5;
        for (let i = -1; i < 7; i++) {
          const q = r();
          if (q < 0.26) {
            c.fillStyle = q < 0.13 ? shade(base, -0.07) : shade(base, 0.06);
            c.fillRect(i * bw + off + 2, j * ch + 2, bw - 4, ch - 4);
          }
        }
      }
      c.strokeStyle = shade(base, -0.14);
      c.globalAlpha = 0.5;
      c.lineWidth = 2;
      for (let j = 0; j < 16; j++) {
        c.beginPath();
        c.moveTo(0, j * ch);
        c.lineTo(w, j * ch);
        c.stroke();
        const off = (j % 2) * bw * 0.5;
        for (let i = 0; i < 7; i++) {
          c.beginPath();
          c.moveTo(i * bw + off, j * ch);
          c.lineTo(i * bw + off, (j + 1) * ch);
          c.stroke();
        }
      }
      c.globalAlpha = 1;
      wear(c, w, h, r, { stains: 5, chips: 9, scratches: 5 });
    }, [0.5, 0.5]));
}

export function woodTex(base, seed = 1, planks = 4, repeat) {
  return memo('wood' + base + seed + planks + (repeat || ''), () =>
    tex(256, 256, (c, w, h) => {
      const r = rng(seed);
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < planks; i++) {
        c.fillStyle = shade(base, (r() - 0.5) * 0.07);
        c.fillRect(0, (i * h) / planks, w, h / planks);
      }
      c.strokeStyle = shade(base, -0.2);
      c.lineWidth = 3;
      for (let i = 1; i < planks; i++) {
        c.beginPath();
        c.moveTo(0, (i * h) / planks);
        c.lineTo(w, (i * h) / planks);
        c.stroke();
      }
      c.lineWidth = 1.2;
      c.strokeStyle = shade(base, -0.09);
      for (let i = 0; i < 26; i++) {
        const y = r() * h, x = r() * w, l = 30 + r() * 90;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + l / 2, y + (r() - 0.5) * 6, x + l, y);
        c.stroke();
      }
      wear(c, w, h, r, { stains: 4, chips: 6, scratches: 6 });
    }, repeat));
}

export function mudTex(base, seed, repeat) {
  return memo('mud' + base + seed + repeat, () =>
    tex(512, 512, (c, w, h) => {
      const r = rng(seed);
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) {
        c.fillStyle = shade(base, (r() - 0.5) * 0.1);
        c.beginPath();
        c.ellipse(r() * w, r() * h, 20 + r() * 70, 6 + r() * 16, (r() - 0.5) * 0.5, 0, 6.283);
        c.fill();
      }
      c.strokeStyle = shade(base, -0.13);
      c.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        c.lineWidth = 3 + r() * 5;
        const y = r() * h;
        c.beginPath();
        c.moveTo(-10, y);
        c.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 40, w * 0.7, y + (r() - 0.5) * 40, w + 10, y);
        c.stroke();
      }
      wear(c, w, h, r, { stains: 8, chips: 14, scratches: 10 });
    }, repeat));
}

export function plasterTex(base, seed, stripe) {
  return memo('pl' + base + seed + stripe, () =>
    tex(512, 512, (c, w, h) => {
      const r = rng(seed);
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      if (stripe) {
        c.fillStyle = stripe;
        for (let i = 0; i < 8; i++) c.fillRect(i * (w / 8) + w / 32, 0, w / 16, h);
      }
      wear(c, w, h, r, { stains: 7, chips: 7, scratches: 6 });
    }, [0.5, 0.5]));
}

// A hand-painted sign board. lines: array of strings.
export function signTex(lines, o = {}) {
  const { w = 1024, h = 512, bg = '#efe2c0', fg = INK, font = 'Georgia', weight = 'bold', border = true, seed = 3, pad = 0.13, worn = true } = o;
  return tex(w, h, (c) => {
    const r = rng(seed);
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    if (border) {
      c.strokeStyle = fg;
      c.lineWidth = h * 0.028;
      const m = h * 0.055;
      c.strokeRect(m, m, w - 2 * m, h - 2 * m);
    }
    const lh = (h * (1 - 2 * pad)) / lines.length;
    c.fillStyle = fg;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    lines.forEach((s, i) => {
      let fs = lh * 0.92;
      c.font = `${weight} ${fs}px ${font}`;
      const mw = c.measureText(s).width, maxW = w * (1 - 2 * pad * (h / w) - 0.06);
      if (mw > maxW) {
        fs *= maxW / mw;
        c.font = `${weight} ${fs}px ${font}`;
      }
      c.fillText(s, w / 2, h * pad + lh * (i + 0.5) + fs * 0.04);
    });
    if (worn) wear(c, w, h, r, { stains: 4, chips: 8, scratches: 5, light: '239,226,192' });
  });
}

// ---- batched static geometry -----------------------------------------------
const _e = new THREE.Euler();
const _q = new THREE.Quaternion();
const _one = new THREE.Vector3(1, 1, 1);
function mat4(x, y, z, o) {
  _e.set(o.rx || 0, o.ry || 0, o.rz || 0, o.order || 'XYZ');
  _q.setFromEuler(_e);
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q, _one);
  if (o.M) m.premultiply(o.M);
  return m;
}

export class Batch {
  constructor() {
    this.map = new Map();
    this.edges = [];
  }
  edge(geo, m, ang = 1) {
    const e = new THREE.EdgesGeometry(geo, ang);
    e.applyMatrix4(m);
    this.edges.push(wobbleEdgeArray(e.attributes.position.array));
  }
  sph(mat, r, x, y, z, o = {}) {
    const m = mat4(x, y, z, o);
    if (o.sy) m.multiply(new THREE.Matrix4().makeScale(o.sx || 1, o.sy, o.sz || 1));
    this.add(new THREE.SphereGeometry(r, o.ws || 9, o.hs || 7), mat, m);
    if (o.hull) this.add(new THREE.SphereGeometry(r + o.hull, o.ws || 9, o.hs || 7), hullMat, m);
  }
  add(geo, mat, m) {
    mat = asMat(mat);
    geo.applyMatrix4(m);
    if (!this.map.has(mat)) this.map.set(mat, []);
    this.map.get(mat).push(geo);
  }
  box(mat, w, h, d, x, y, z, o = {}) {
    const m = mat4(x, y, z, o);
    const bg = new THREE.BoxGeometry(w, h, d);
    if (!o.noEdge) this.edge(bg, m);
    this.add(bg, mat, m);
    if (o.hull) this.add(new THREE.BoxGeometry(w + 2 * o.hull, h + 2 * o.hull, d + 2 * o.hull, 4, 4, 4), hullMat, m);
  }
  cyl(mat, rt, rb, h, x, y, z, o = {}) {
    const m = mat4(x, y, z, o), seg = o.seg || 14;
    const cg = new THREE.CylinderGeometry(rt, rb, h, seg);
    if (!o.noEdge) this.edge(cg, m, 50);
    this.add(cg, mat, m);
    if (o.hull) this.add(new THREE.CylinderGeometry(rt + o.hull, rb + o.hull, h + 2 * o.hull, seg, 4), hullMat, m);
  }
  plane(mat, w, h, x, y, z, o = {}) {
    this.add(new THREE.PlaneGeometry(w, h), mat, mat4(x, y, z, o));
  }
  build(o = {}) {
    const { cast = true, receive = true } = o;
    const g = new THREE.Group();
    for (const [mat, geos] of this.map) {
      const mesh = new THREE.Mesh(mergeGeometries(geos, false), mat);
      const lit = mat.isMeshToonMaterial;
      mesh.castShadow = cast && lit && !mat.userData.noCast;
      mesh.receiveShadow = receive && lit;
      g.add(mesh);
    }
    if (this.edges.length) {
      let n = 0;
      for (const a of this.edges) n += a.length;
      const arr = new Float32Array(n);
      let k = 0;
      for (const a of this.edges) { arr.set(a, k); k += a.length; }
      const lg = new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      g.add(new THREE.LineSegments(lg, edgeMat));
    }
    return g;
  }
}

// Stand-alone (animated) parts with an inverted-hull outline.
export function boxMesh(mat, w, h, d, t = 0.02) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), asMat(mat));
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  if (t) g.add(new THREE.Mesh(new THREE.BoxGeometry(w + 2 * t, h + 2 * t, d + 2 * t, 4, 4, 4), hullMat));
  g.add(edgeLines(m.geometry));
  return g;
}
export function cylMesh(mat, rt, rb, h, t = 0.02, seg = 16) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), asMat(mat));
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  if (t) g.add(new THREE.Mesh(new THREE.CylinderGeometry(rt + t, rb + t, h + 2 * t, seg, 4), hullMat));
  g.add(edgeLines(m.geometry, 50));
  return g;
}

// ---- facade: extruded wall with real window openings; the door is a notch in the outline.
export function facadeGeo(w, h, wins = [], door = null, depth = 0.35) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  if (door) {
    s.lineTo(door.x - door.w / 2, 0);
    s.lineTo(door.x - door.w / 2, door.h);
    s.lineTo(door.x + door.w / 2, door.h);
    s.lineTo(door.x + door.w / 2, 0);
  }
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.lineTo(-w / 2, h);
  s.lineTo(-w / 2, 0);
  for (const q of wins) {
    const p = new THREE.Path();
    p.moveTo(q.x - q.w / 2, q.y);
    p.lineTo(q.x + q.w / 2, q.y);
    p.lineTo(q.x + q.w / 2, q.y + q.h);
    p.lineTo(q.x - q.w / 2, q.y + q.h);
    p.lineTo(q.x - q.w / 2, q.y);
    s.holes.push(p);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -depth);
  return g;
}

// ---- brick building with four real facades ----------------------------------
export function building(o = {}) {
  const {
    W = 9, D = 9, floors = 5, gh = 3.0, fh = 1.95, baySp = 1.7, winW = 0.95, winH = 1.3,
    brick = '#a9573f', trim = '#e6d6b4', dark = '#4a2f2a', seed = 1, sign = null, plaque = null,
    door = true, awning = false, roof = true, t = 0.07, litRatio = 0.3, doorColor = '#3f5d52',
  } = o;
  const H = gh + floors * fh + 0.6;
  const g = new THREE.Group();
  const B = new Batch();
  const r = rng(seed);
  const wallMat = toonMap(brickTex(brick, seed));
  const lit = flat('#f7d27e'), dim = flat('#5d6874'), dk = flat('#3b414d'), blind = flat('#dccba3'), inkF = flat(INK);
  const sides = [
    { w: W, ry: 0, pos: [0, 0, D / 2] },
    { w: D, ry: Math.PI / 2, pos: [W / 2, 0, 0] },
    { w: W, ry: Math.PI, pos: [0, 0, -D / 2] },
    { w: D, ry: -Math.PI / 2, pos: [-W / 2, 0, 0] },
  ];
  sides.forEach((s, si) => {
    const isFront = si === 0;
    const M = new THREE.Matrix4().makeRotationY(s.ry).setPosition(s.pos[0], s.pos[1], s.pos[2]);
    const nb = Math.max(1, Math.floor((s.w - 1.6) / baySp) + 1);
    const wins = [];
    for (let f = 0; f < floors; f++)
      for (let b = 0; b < nb; b++) {
        const x = (b - (nb - 1) / 2) * baySp;
        if (isFront && sign && f === 0 && Math.abs(x) < sign.w / 2 + 0.45) continue;
        wins.push({ x, y: gh + f * fh + 0.38, w: winW, h: winH });
      }
    if (isFront && door) {
      const sx = s.w / 2 - 1.45;
      wins.push({ x: -sx, y: 0.95, w: 1.8, h: 1.5, shop: true }, { x: sx, y: 0.95, w: 1.8, h: 1.5, shop: true });
    } else {
      for (let b = 0; b < nb; b++) wins.push({ x: (b - (nb - 1) / 2) * baySp, y: 1.0, w: winW, h: 1.45 });
    }
    const wallW = si % 2 === 0 ? s.w : s.w - 0.02;
    const mesh = new THREE.Mesh(facadeGeo(wallW, H, wins, isFront && door ? { x: 0, w: 1.4, h: 2.35 } : null), wallMat);
    mesh.applyMatrix4(M);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    const fl = edgeLines(mesh.geometry, 30);
    fl.applyMatrix4(M);
    g.add(fl);
    for (const q of wins) {
      const cy = q.y + q.h / 2;
      B.plane(inkF, q.w + 0.14, q.h + 0.14, q.x, cy, -0.345, { M });
      const k = r();
      B.plane(k < litRatio ? lit : k < 0.66 ? dim : dk, q.w + 0.02, q.h + 0.02, q.x, cy, -0.335, { M });
      if (!q.shop && r() < 0.6) {
        const bh = q.h * (0.2 + 0.3 * r());
        B.plane(blind, q.w + 0.02, bh, q.x, q.y + q.h - bh / 2, -0.325, { M });
      }
      B.box(dark, 0.06, q.h, 0.05, q.x, cy, -0.2, { M, noEdge: true });
      B.box(dark, q.w, 0.06, 0.05, q.x, cy + (q.shop ? 0.32 : 0), -0.2, { M, noEdge: true });
      B.box(trim, q.w + 0.26, 0.1, 0.24, q.x, q.y - 0.05, 0.0, { M });
      B.box(trim, q.w + 0.26, 0.16, 0.08, q.x, q.y + q.h + 0.08, 0.0, { M });
    }
    if (isFront && door) {
      const bw = (s.w - 1.7) / 2;
      for (const sg of [-1, 1]) B.box(trim, bw, 0.55, 0.12, sg * (0.85 + bw / 2), 0.275, 0, { M });
      B.box(doorColor, 1.4, 2.35, 0.08, 0, 1.175, -0.22, { M });
      for (const [px, py, ph] of [[-0.33, 1.6, 1.0], [0.33, 1.6, 1.0], [-0.33, 0.55, 0.7], [0.33, 0.55, 0.7]])
        B.box(shade(doorColor, 0.07), 0.46, ph, 0.03, px, py, -0.17, { M, hull: 0.012 });
      B.cyl('#d8b25a', 0.045, 0.045, 0.05, 0.56, 1.1, -0.15, { M, rx: Math.PI / 2 });
      for (const sg of [-1, 1]) B.box(trim, 0.14, 2.42, 0.12, sg * 0.77, 1.21, 0.02, { M });
      B.box(trim, 1.68, 0.16, 0.14, 0, 2.47, 0.02, { M });
    } else B.box(trim, s.w + 0.1, 0.55, 0.12, 0, 0.275, 0, { M });
    if (isFront && sign) {
      const y = gh + 0.38 + winH / 2;
      B.box(flat(INK), sign.w + 0.18, sign.h + 0.18, 0.06, 0, y, 0.03, { M });
      B.plane(toonMap(signTex(sign.lines, { w: 1024, h: Math.round((1024 * sign.h) / sign.w), seed: seed + 3 })), sign.w, sign.h, 0, y, 0.065, { M });
    }
    if (isFront && plaque) {
      B.box(flat(INK), 1.07, 0.74, 0.06, plaque.x, 1.6, 0.03, { M });
      B.plane(toonMap(signTex([plaque.text], { w: 512, h: 330, bg: '#2f5a5a', fg: '#f3e6c2', seed: 12, pad: 0.16 })), 0.97, 0.64, plaque.x, 1.6, 0.065, { M });
    }
    if (isFront && awning) {
      const aw = toonMap(tex(256, 64, (c, w, h) => {
        for (let i = 0; i < 8; i++) {
          c.fillStyle = i % 2 ? '#efe2c0' : '#b5483a';
          c.fillRect((i * w) / 8, 0, w / 8, h);
        }
      }));
      B.box(aw, 2.3, 0.06, 0.8, 0, 2.84, 0.38, { M, rx: 0.33, hull: 0.02 });
      B.box(aw, 2.3, 0.2, 0.04, 0, 2.62, 0.76, { M, hull: 0.02 });
    }
  });
  // dark interior so the openings never show through to the far side
  const inner = new THREE.Mesh(new THREE.BoxGeometry(W - 0.74, H - 0.3, D - 0.74), flat('#2e2c36'));
  inner.position.y = H / 2;
  g.add(inner);
  // string course, frieze, cornice with dentils, parapet, roof
  B.box(trim, W + 0.14, 0.18, D + 0.14, 0, gh - 0.1, 0);
  B.box(trim, W + 0.16, 0.34, D + 0.16, 0, H - 0.45, 0);
  B.box(trim, W + 0.7, 0.28, D + 0.7, 0, H - 0.14, 0, { hull: t * 0.6 });
  for (let x = -W / 2; x <= W / 2 + 0.01; x += 0.45) for (const sg of [-1, 1]) B.box(trim, 0.16, 0.16, 0.16, x, H - 0.34, sg * (D / 2 + 0.16));
  for (let z = -D / 2; z <= D / 2 + 0.01; z += 0.45) for (const sg of [-1, 1]) B.box(trim, 0.16, 0.16, 0.16, sg * (W / 2 + 0.16), H - 0.34, z);
  const par = shade(brick, -0.05);
  for (const sg of [-1, 1]) {
    B.box(par, W, 0.5, 0.3, 0, H + 0.25, sg * (D / 2 - 0.15));
    B.box(par, 0.3, 0.5, D, sg * (W / 2 - 0.15), H + 0.25, 0);
  }
  B.box('#6f5f5a', W - 0.5, 0.1, D - 0.5, 0, H + 0.05, 0);
  if (roof) {
    const tx = W / 2 - 2.2, tz = -D / 2 + 2.2;
    for (const [lx, lz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) B.box('#5c4636', 0.14, 0.9, 0.14, tx + lx, H + 0.55, tz + lz);
    B.cyl('#a8713f', 0.95, 0.95, 1.5, tx, H + 1.75, tz, { hull: 0.05, seg: 18 });
    B.cyl('#5c4636', 0.97, 0.97, 0.08, tx, H + 1.4, tz, { seg: 18 });
    B.cyl('#5c4636', 0.97, 0.97, 0.08, tx, H + 2.1, tz, { seg: 18 });
    B.cyl('#7d8a86', 0.05, 1.05, 0.55, tx, H + 2.78, tz, { hull: 0.05, seg: 18 });
    B.box(shade(brick, -0.1), 0.8, 1.7, 0.8, -W / 2 + 1.5, H + 0.85, -D / 2 + 1.7, { hull: 0.05 });
    B.box(trim, 0.96, 0.14, 0.96, -W / 2 + 1.5, H + 1.75, -D / 2 + 1.7, { hull: 0.04 });
    B.box(shade(trim, -0.12), 2.2, 1.5, 2.0, -1.2, H + 0.75, 1.6, { hull: 0.05 });
    B.box(doorColor, 0.8, 1.2, 0.05, -1.2, H + 0.6, 2.62, { hull: 0.02 });
    B.box('#8fb4b6', 1.6, 0.12, 1.2, 1.6, H + 0.3, 1.9, { rx: 0.25, hull: 0.04 });
  }
  // silhouette outline (inverted hull)
  const hull = new THREE.Mesh(new THREE.BoxGeometry(W + 2 * t, H + 0.5 + 2 * t, D + 2 * t), hullMat);
  hull.position.y = (H + 0.5) / 2;
  g.add(hull);
  g.add(B.build());
  g.userData = { W, D, H };
  return g;
}

// ---- props (all added to a Batch) -------------------------------------------
export function lampPost(B, x, y, z, h = 3.4, M = null) {
  const o = (e = {}) => ({ M: M ? M.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)) : new THREE.Matrix4().makeTranslation(x, y, z), ...e });
  const c = '#3d5049';
  B.cyl(c, 0.12, 0.17, 0.5, 0, 0.25, 0, o({ hull: 0.025 }));
  B.cyl(c, 0.05, 0.075, h - 0.5, 0, 0.5 + (h - 0.5) / 2, 0, o({ hull: 0.022 }));
  B.box(c, 0.7, 0.05, 0.05, 0, h - 0.25, 0, o({ hull: 0.018 }));
  B.cyl(c, 0.16, 0.08, 0.1, 0, h + 0.03, 0, o({ hull: 0.02 }));
  B.box(flat('#ffe9a8'), 0.3, 0.42, 0.3, 0, h + 0.29, 0, o({ hull: 0.03 }));
  for (const [dx, dz] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) B.box(c, 0.035, 0.42, 0.035, dx, h + 0.29, dz, o());
  B.cyl(c, 0.03, 0.3, 0.2, 0, h + 0.6, 0, o({ hull: 0.022, seg: 4, ry: Math.PI / 4 }));
}
export function barrel(B, x, y, z, s = 1) {
  B.cyl('#a8713f', 0.27 * s, 0.27 * s, 0.85 * s, x, y + 0.425 * s, z, { hull: 0.022 });
  B.cyl('#b57c47', 0.31 * s, 0.31 * s, 0.4 * s, x, y + 0.425 * s, z);
  for (const yy of [0.14, 0.71]) B.cyl('#4d5559', 0.3 * s, 0.3 * s, 0.05 * s, x, y + yy * s, z);
}
export function crate(B, x, y, z, s = 0.7, ry = 0, c = '#c59a62') {
  B.box(c, s, s, s, x, y + s / 2, z, { ry, hull: 0.022 });
  for (const sg of [-1, 1]) {
    B.box(shade(c, -0.1), s + 0.03, 0.09, s + 0.03, x, y + s / 2 + sg * (s / 2 - 0.06), z, { ry });
  }
}
// timber crib stack: 4 crossed layers, steel plate, two radial rollers
export function cribStack(B, x, z, o = {}) {
  const { rollers = true, t = 0.03 } = o;
  const tones = ['#b98954', '#a87a48', '#c4955f'];
  const r = rng(Math.round(x * 31 + z * 17 + 99));
  for (let i = 0; i < 4; i++)
    for (let k = -1; k <= 1; k++) {
      const c = tones[Math.floor(r() * 3)];
      if (i % 2 === 0) B.box(c, 1.3, 0.17, 0.26, x, 0.09 + i * 0.18, z + k * 0.5);
      else B.box(c, 0.26, 0.17, 1.3, x + k * 0.5, 0.09 + i * 0.18, z);
    }
  B.add(new THREE.BoxGeometry(1.3 + 2 * t, 0.72 + 2 * t, 1.3 + 2 * t), hullMat, new THREE.Matrix4().makeTranslation(x, 0.36, z));
  B.box('#6a777c', 1.34, 0.06, 1.34, x, 0.75, z, { hull: 0.02 });
  if (rollers) {
    const phi = Math.atan2(z, x);
    for (const sg of [-1, 1]) {
      B.cyl('#b4bec0', 0.11, 0.11, 1.2, x - Math.sin(phi) * 0.3 * sg, 0.89, z + Math.cos(phi) * 0.3 * sg, { rz: Math.PI / 2, ry: -phi, hull: 0.02, seg: 12 });
    }
  }
}
const threadTex = () => memo('thread', () => tex(64, 256, (c, w, h) => {
  c.fillStyle = '#b9c2c2';
  c.fillRect(0, 0, w, h);
  c.strokeStyle = INK;
  c.lineWidth = 5;
  for (let i = -4; i < 30; i++) {
    c.beginPath();
    c.moveTo(0, i * 12);
    c.lineTo(w, i * 12 + 14);
    c.stroke();
  }
}));
// threaded jackscrew, total height h; the crank bar is separate when it is animated
export function jackScrew(B, x, z, h = 1.0, o = {}) {
  const { crank = true, ry = 0 } = o;
  B.box('#4f5a5e', 0.5, 0.08, 0.5, x, 0.04, z, { hull: 0.02 });
  B.cyl('#59666b', 0.1, 0.16, 0.36, x, 0.26, z, { hull: 0.02 });
  B.cyl(toonMap(threadTex()), 0.055, 0.055, h - 0.5, x, 0.44 + (h - 0.5) / 2, z, { hull: 0.016 });
  B.cyl('#59666b', 0.09, 0.09, 0.1, x, 0.5, z, { hull: 0.016 });
  B.box('#4f5a5e', 0.34, 0.07, 0.34, x, h - 0.035, z, { hull: 0.02 });
  if (crank) B.cyl('#3f474a', 0.022, 0.022, 0.7, x, 0.5, z, { rz: Math.PI / 2, ry, hull: 0.012, seg: 8 });
}

// ---- Painted Cel 2.5D Diorama terrain & foliage helpers --------------------

export function sandTex(base = '#e4c98d', seed = 1, repeat = [1, 1]) {
  return memo('sand' + base + seed + repeat, () =>
    tex(512, 512, (c, w, h) => {
      const r = rng(seed);
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      // broad warm/sunlit horizontal brushstrokes
      for (let i = 0; i < 65; i++) {
        c.fillStyle = r() < 0.55 ? shade(base, 0.06 + r() * 0.05) : shade(base, -0.06 - r() * 0.05);
        c.globalAlpha = 0.28 + r() * 0.22;
        c.beginPath();
        c.ellipse(r() * w, r() * h, 42 + r() * 95, 7 + r() * 14, (r() - 0.5) * 0.14, 0, 6.283);
        c.fill();
      }
      // soft dappled canopy shade patches
      for (let i = 0; i < 14; i++) {
        const x = r() * w, y = r() * h, rx = 38 + r() * 70, ry = 14 + r() * 26;
        const g = c.createRadialGradient(x, y, 0, x, y, rx);
        g.addColorStop(0, 'rgba(130,104,70,0.22)');
        g.addColorStop(1, 'rgba(130,104,70,0)');
        c.fillStyle = g;
        c.globalAlpha = 1;
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, 6.283);
        c.fill();
      }
      // scattered tiny pebbles and shells
      c.globalAlpha = 1;
      for (let i = 0; i < 24; i++) {
        const px = r() * w, py = r() * h, pr = 2 + r() * 3.5;
        c.fillStyle = r() < 0.5 ? '#c7aa74' : '#f4e6c2';
        c.strokeStyle = INK;
        c.lineWidth = 1.2;
        c.beginPath();
        c.ellipse(px, py, pr * 1.3, pr * 0.85, r() * 3, 0, 6.283);
        c.fill();
        if (r() < 0.45) c.stroke();
      }
    }, repeat));
}

export function meadowTex(base = '#5da442', seed = 1, repeat = [1, 1]) {
  return memo('meadow' + base + seed + repeat, () =>
    tex(512, 512, (c, w, h) => {
      const r = rng(seed);
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      // lush 3-tone painterly grass patches
      const tones = ['#2f7339', '#4f9940', '#8cc642'];
      for (let i = 0; i < 80; i++) {
        c.fillStyle = tones[Math.floor(r() * tones.length)];
        c.globalAlpha = 0.25 + r() * 0.3;
        c.beginPath();
        c.ellipse(r() * w, r() * h, 26 + r() * 68, 10 + r() * 24, (r() - 0.5) * 0.4, 0, 6.283);
        c.fill();
      }
      // crisp brushstroke grass tufts
      c.globalAlpha = 0.72;
      c.lineCap = 'round';
      for (let i = 0; i < 70; i++) {
        const x = r() * w, y = r() * h, h0 = 8 + r() * 14;
        c.strokeStyle = r() < 0.45 ? '#1f5432' : '#a4d94c';
        c.lineWidth = 2 + r() * 1.5;
        for (const d of [-4, 0, 4]) {
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + d * 0.6, y - h0 * 0.6, x + d, y - h0);
          c.stroke();
        }
      }
      c.globalAlpha = 1;
    }, repeat));
}

export function waterTex(base = '#2cb7db', seed = 1, repeat = [1, 1]) {
  return memo('water' + base + seed + repeat, () =>
    tex(512, 512, (c, w, h) => {
      const r = rng(seed);
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, shade(base, -0.1));
      g.addColorStop(0.55, base);
      g.addColorStop(1, '#79e2f2');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      // horizontal anime water shimmer bands
      for (let i = 0; i < 55; i++) {
        c.fillStyle = r() < 0.6 ? 'rgba(235,252,255,0.45)' : 'rgba(18,118,162,0.22)';
        const rw = 36 + r() * 120, rh = 3 + r() * 6;
        c.beginPath();
        c.roundRect(r() * w, r() * h, rw, rh, rh * 0.5);
        c.fill();
      }
    }, repeat));
}

// Painted 3-tone cel leaf cluster on transparent alpha canvas for layered anime canopies.
export function leafClusterTex(seed = 1, o = {}) {
  const {
    dark = '#1d5434',
    mid = '#3a8b45',
    light = '#94cc44',
    fruit = false,
    fruitColor = '#dce84a',
    density = 42,
  } = o;
  const key = `leaf_${seed}_${dark}_${mid}_${light}_${fruit}_${fruitColor}_${density}`;
  return memo(key, () =>
    tex(512, 512, (c, w, h) => {
      const r = rng(seed);
      c.clearRect(0, 0, w, h);
      const drawLeaf = (x, y, len, wid, ang, col) => {
        c.save();
        c.translate(x, y);
        c.rotate(ang);
        c.fillStyle = col;
        c.strokeStyle = INK;
        c.lineWidth = 3.2;
        c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(-len * 0.5, 0);
        c.quadraticCurveTo(0, -wid, len * 0.5, 0);
        c.quadraticCurveTo(0, wid, -len * 0.5, 0);
        c.closePath();
        c.fill();
        c.stroke();
        // subtle central leaf vein
        c.strokeStyle = 'rgba(38,27,34,0.38)';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(-len * 0.34, 0);
        c.lineTo(len * 0.32, 0);
        c.stroke();
        c.restore();
      };
      // 3-pass layered cel foliage: back shade -> mid lush -> front sunlit lime
      const layers = [
        { col: dark, n: Math.round(density * 0.42), rad: 0.34, sz: 1.08, yOff: 0.05 },
        { col: mid, n: Math.round(density * 0.38), rad: 0.3, sz: 0.96, yOff: 0.0 },
        { col: light, n: Math.round(density * 0.26), rad: 0.25, sz: 0.84, yOff: -0.06 },
      ];
      for (const L of layers) {
        for (let i = 0; i < L.n; i++) {
          const a = r() * 6.283;
          const d = Math.pow(r(), 0.6) * w * L.rad;
          const lx = w * 0.5 + Math.cos(a) * d;
          const ly = h * (0.5 + L.yOff) + Math.sin(a) * d * 0.78;
          const len = (54 + r() * 34) * L.sz;
          const wid = len * (0.28 + r() * 0.11);
          const ang = a + (r() - 0.5) * 0.9;
          drawLeaf(lx, ly, len, wid, ang, L.col);
        }
      }
      if (fruit) {
        const fc = typeof fruit === 'number' ? fruit : 2;
        for (let i = 0; i < fc; i++) {
          const fx = w * (0.32 + r() * 0.36);
          const fy = h * (0.42 + r() * 0.28);
          const fr = 15 + r() * 5;
          c.fillStyle = fruitColor;
          c.strokeStyle = INK;
          c.lineWidth = 3.5;
          c.beginPath();
          c.arc(fx, fy, fr, 0, 6.283);
          c.fill();
          c.stroke();
          // crisp sunlit highlight dot
          c.fillStyle = '#ffffdc';
          c.beginPath();
          c.arc(fx - fr * 0.32, fy - fr * 0.32, fr * 0.25, 0, 6.283);
          c.fill();
        }
      }
    }));
}

// Hand-painted anime cel tree bark with curved tapered crescent marks (matching the beach reference shot!).
export function barkTex(base = '#9e7a5a', seed = 1, repeat = [1, 2]) {
  return memo('bark' + base + seed + repeat, () =>
    tex(256, 512, (c, w, h) => {
      const r = rng(seed);
      const g = c.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, shade(base, 0.14));
      g.addColorStop(0.35, base);
      g.addColorStop(0.85, shade(base, -0.10));
      g.addColorStop(1, shade(base, -0.16));
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      // subtle vertical sunlit highlight ribbon & bark grain
      c.strokeStyle = 'rgba(255,244,224,0.22)';
      c.lineWidth = 5;
      for (let i = 0; i < 6; i++) {
        const x = 18 + r() * (w * 0.42), y = r() * h, l = 45 + r() * 85;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 6, y + l); c.stroke();
      }
      // signature curved tapered cel bark crescent ticks (just like the beach tree trunk!)
      c.lineCap = 'round';
      for (let i = 0; i < 24; i++) {
        const x = 20 + r() * (w - 40), y = r() * h, l = 28 + r() * 56, bend = (r() < 0.5 ? 1 : -1) * (8 + r() * 14);
        c.strokeStyle = i % 3 === 0 ? shade(base, -0.26) : shade(base, -0.18);
        c.lineWidth = 3.2 + r() * 3.0;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + bend, y + l * 0.5, x, y + l);
        c.stroke();
      }
    }, repeat));
}

// Dressed Victorian sandstone / masonry blocks
export function stoneTex(base = '#9a9484', seed = 1, repeat = [2, 2]) {
  return memo('stone' + base + seed + repeat, () =>
    tex(512, 512, (c, w, h) => {
      const r = rng(seed);
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      const rows = 8, cols = 4, rh = h / rows, cw = w / cols;
      for (let j = 0; j < rows; j++) {
        const off = (j % 2) * cw * 0.5;
        for (let i = -1; i <= cols; i++) {
          c.fillStyle = shade(base, (r() - 0.5) * 0.12);
          c.fillRect(i * cw + off + 3, j * rh + 3, cw - 6, rh - 6);
          c.strokeStyle = 'rgba(43,35,44,0.45)';
          c.lineWidth = 3;
          c.strokeRect(i * cw + off + 2, j * rh + 2, cw - 4, rh - 4);
        }
      }
      wear(c, w, h, r, { stains: 7, chips: 10, scratches: 6 });
    }, repeat));
}

// Riveted dark wrought-iron / boiler plate texture
export function ironTex(base = '#3a4248', seed = 1, repeat = [1, 1]) {
  return memo('iron' + base + seed + repeat, () =>
    tex(256, 256, (c, w, h) => {
      const r = rng(seed);
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      // subtle brushed plate sheen + seam
      c.strokeStyle = shade(base, -0.16);
      c.lineWidth = 3;
      c.strokeRect(6, 6, w - 12, h - 12);
      // neat rows of rivets along plate edges
      for (let i = 20; i <= w - 20; i += 28) {
        for (const y of [18, h - 18]) {
          c.fillStyle = shade(base, 0.14);
          c.beginPath(); c.arc(i, y, 4.5, 0, 6.283); c.fill();
          c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
        }
      }
      wear(c, w, h, r, { stains: 5, chips: 6, scratches: 8, dark: '20,18,22', light: '215,222,226' });
    }, repeat));
}

// Organic curved anime/Ghibli tree with painted bark trunk, flared roots + layered cel leaf cards.
export function canopyTree(g, B, x, y, z, o = {}) {
  const {
    h = 4.2, rBase = 0.34, rTop = 0.14, leanX = 0.35, leanZ = 0.1,
    bark = '#a67b5b', seed = 1, canopyScale = 2.6, fruit = false, fruitColor = '#dce84a',
    dark = '#1d5434', mid = '#3a8b45', light = '#94cc44',
  } = o;
  const r = rng(seed);
  const barkMat = toonMap(barkTex(bark, seed));
  // Flared organic root base (just like the beach tree base!)
  B.cyl(barkMat, rBase * 0.92, rBase * 1.48, h * 0.18, x, y + h * 0.08, z, { hull: 0.032, seg: 12 });
  const segs = 4;
  let px = x, py = y, pz = z;
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs, t1 = (i + 1) / segs;
    const rb = rBase + (rTop - rBase) * t0;
    const rt = rBase + (rTop - rBase) * t1;
    const sh = h / segs;
    const nx = x + leanX * Math.pow(t1, 1.35);
    const ny = y + h * t1;
    const nz = z + leanZ * Math.pow(t1, 1.35);
    const mx = (px + nx) / 2, my = (py + ny) / 2, mz = (pz + nz) / 2;
    const rz = -Math.atan2(nx - px, ny - py);
    const rx = Math.atan2(nz - pz, ny - py);
    B.cyl(barkMat, rt, rb, sh * 1.1, mx, my, mz, { rx, rz, hull: 0.03, seg: 12 });
    px = nx; py = ny; pz = nz;
  }
  // 3 spreading upper boughs
  for (const [sg, bOff] of [[-1, 0.2], [1, -0.15], [0.25, 0.45]]) {
    const bx = px + sg * 0.82, by = py + 0.52, bz = pz + bOff;
    B.cyl(barkMat, rTop * 0.42, rTop * 0.88, 1.65, (px + bx) / 2, (py + by) / 2, (pz + bz) / 2, {
      rz: -sg * 0.92, hull: 0.024, seg: 9,
    });
  }
  // Layered painted cel leaf cards around crown
  const cardMat = new THREE.MeshBasicMaterial({
    map: leafClusterTex(seed, { dark, mid, light, fruit, fruitColor, density: 48 }),
    alphaTest: 0.42,
    side: THREE.DoubleSide,
  });
  const cardMat2 = new THREE.MeshBasicMaterial({
    map: leafClusterTex(seed + 17, { dark, mid, light, fruit: false, density: 44 }),
    alphaTest: 0.42,
    side: THREE.DoubleSide,
  });
  const crown = new THREE.Group();
  crown.position.set(px, py + 0.28, pz);
  const offsets = [
    [0, 0.48, 0, 1.08, 0],
    [-0.98, 0.2, 0.35, 0.95, 0.28],
    [0.98, 0.28, 0.25, 0.98, -0.25],
    [-0.48, 0.68, -0.45, 0.92, 0.15],
    [0.58, 0.58, -0.4, 0.94, -0.2],
    [0, -0.08, 0.68, 0.85, 0.05],
  ];
  offsets.forEach(([ox, oy, oz, sc, ry], idx) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(canopyScale * sc, canopyScale * sc),
      idx % 2 === 0 ? cardMat : cardMat2,
    );
    m.position.set(ox * (canopyScale * 0.42), oy * (canopyScale * 0.38), oz * (canopyScale * 0.35));
    m.rotation.set(-0.08 + (r() - 0.5) * 0.18, ry, (r() - 0.5) * 0.25);
    crown.add(m);
  });
  g.add(crown);
  return crown;
}

// Overhanging top-of-frame painted cel canopy cluster for vertical 9:16 depth framing.
export function foregroundCanopy(g, x, y, z, o = {}) {
  const { scale = 2.4, seed = 7, fruit = false, ry = 0, dark = '#1d5434', mid = '#3a8b45', light = '#94cc44' } = o;
  const mat = new THREE.MeshBasicMaterial({
    map: leafClusterTex(seed, { dark, mid, light, fruit, density: 50 }),
    alphaTest: 0.42,
    side: THREE.DoubleSide,
  });
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = ry;
  const m1 = new THREE.Mesh(new THREE.PlaneGeometry(scale, scale), mat);
  const m2 = new THREE.Mesh(new THREE.PlaneGeometry(scale * 0.84, scale * 0.84), mat);
  m2.position.set(scale * 0.36, -scale * 0.12, -0.12);
  m2.rotation.z = -0.35;
  grp.add(m1, m2);
  g.add(grp);
  return grp;
}

