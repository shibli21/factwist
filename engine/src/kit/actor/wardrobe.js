// Wardrobe: costume textures drawn onto the bean torso, hair, and hats and glasses built as real shaded 3D
// objects with the ink line added. Every size is given in head radii (R) or head diameters (D).
import * as THREE from 'three';
import { INK, BRASS, canvasTex, charMat, matte, paint, metal, glass, ink } from '../toy/mat.js';

// ---- costumes ---------------------------------------------------------------
// Canvas is 1536 x 512 wrapped once round the torso. x = 768 is the middle of the chest, x = 0 / 1536 the back seam.
// y = 0 is the top of the torso (under the chin), y = 512 the bottom. About 640 px per head diameter at the belly.
const CW = 1536, CH = 512, MID = 768;
const LINE = '#1a1216';
const line = (c, w = 6) => { c.strokeStyle = LINE; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; };
const dot = (c, x, y, r, fill, stroke = true) => {
  c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = fill; c.fill();
  if (stroke) { line(c, 4); c.stroke(); }
};
const poly = (c, pts, fill, stroke = 6) => {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { line(c, stroke); c.stroke(); }
};

const PAINT = {
  plain(c, o) {
    c.fillStyle = o.color || '#00ab98'; c.fillRect(0, 0, CW, CH);
    for (const y of [150, 250, 350]) dot(c, MID, y, 13, o.button || '#fbf7ee');
  },
  suit(c, o) {
    const jacket = o.jacket || '#3d4a66', shirt = o.shirt || '#f4efe2', tie = o.tie || '#b5342c';
    c.fillStyle = jacket; c.fillRect(0, 0, CW, CH);
    poly(c, [[MID - 150, 0], [MID + 150, 0], [MID, 300]], shirt, 0);
    poly(c, [[MID - 26, 22], [MID + 26, 22], [MID + 18, 66], [MID + 36, 240], [MID, 286], [MID - 36, 240], [MID - 18, 66]], tie, 5);
    line(c, 5); c.beginPath(); c.moveTo(MID - 18, 66); c.lineTo(MID + 18, 66); c.stroke();
    // collar points, lapels, front edge
    poly(c, [[MID - 150, 0], [MID - 30, 0], [MID - 60, 78]], shirt, 5);
    poly(c, [[MID + 150, 0], [MID + 30, 0], [MID + 60, 78]], shirt, 5);
    poly(c, [[MID - 152, 0], [MID - 236, 120], [MID - 150, 150], [MID, 300]], shadeHex(jacket, -0.04), 6);
    poly(c, [[MID + 152, 0], [MID + 236, 120], [MID + 150, 150], [MID, 300]], shadeHex(jacket, -0.04), 6);
    line(c, 6); c.beginPath(); c.moveTo(MID, 300); c.lineTo(MID + 6, CH); c.stroke();
    dot(c, MID + 34, 348, 12, shadeHex(jacket, -0.12)); dot(c, MID + 34, 424, 12, shadeHex(jacket, -0.12));
    // breast pocket with a pocket square, hip pocket flaps
    poly(c, [[MID + 168, 196], [MID + 262, 190], [MID + 250, 150], [MID + 214, 172], [MID + 186, 148]], o.square || '#fbf7ee', 4);
    line(c, 5); c.beginPath(); c.moveTo(MID + 160, 198); c.lineTo(MID + 270, 190); c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(MID + s * 150, 392); c.lineTo(MID + s * 268, 384); c.stroke(); }
    if (o.pin) dot(c, MID - 196, 150, 20, o.pin); // lapel pin
  },
  uniform(c, o) {
    const cloth = o.cloth || '#6b7243', dark = shadeHex(cloth, -0.07);
    c.fillStyle = cloth; c.fillRect(0, 0, CW, CH);
    // shirt and tie in the collar opening
    poly(c, [[MID - 96, 0], [MID + 96, 0], [MID, 150]], o.shirt || '#c9b98a', 0);
    poly(c, [[MID - 20, 14], [MID + 20, 14], [MID + 14, 50], [MID + 22, 126], [MID, 148], [MID - 22, 126], [MID - 14, 50]], o.tie || '#4c4a2c', 4);
    poly(c, [[MID - 190, 0], [MID - 96, 0], [MID, 150], [MID - 96, 190], [MID - 214, 96]], dark, 6);
    poly(c, [[MID + 190, 0], [MID + 96, 0], [MID, 150], [MID + 96, 190], [MID + 214, 96]], dark, 6);
    line(c, 6); c.beginPath(); c.moveTo(MID, 150); c.lineTo(MID, CH); c.stroke();
    for (const y of [210, 290]) dot(c, MID, y, 15, BRASS);
    // breast pockets with flaps, ribbon bar over the wearer's left pocket
    for (const s of [-1, 1]) {
      poly(c, [[MID + s * 130, 214], [MID + s * 250, 208], [MID + s * 252, 316], [MID + s * 134, 324]], cloth, 5);
      poly(c, [[MID + s * 124, 208], [MID + s * 256, 200], [MID + s * 250, 244], [MID + s * 190, 262], [MID + s * 130, 250]], dark, 5);
      dot(c, MID + s * 190, 240, 9, BRASS);
    }
    if (o.ribbons !== false) {
      const cols = ['#b5342c', '#f4efe2', '#2f5f9e', '#e6b93c', '#2e7d4f', '#b5342c'];
      cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(MID + 136 + i * 19, 158, 19, 34); });
      line(c, 4); c.strokeRect(MID + 136, 158, 114, 34);
    }
    // belt and buckle
    c.fillStyle = o.belt || '#4b2f1c'; c.fillRect(0, 372, CW, 52);
    line(c, 5); c.beginPath(); c.moveTo(0, 372); c.lineTo(CW, 372); c.moveTo(0, 424); c.lineTo(CW, 424); c.stroke();
    c.fillStyle = BRASS; c.fillRect(MID - 34, 366, 68, 64); line(c, 5); c.strokeRect(MID - 34, 366, 68, 64);
    c.strokeRect(MID - 16, 382, 32, 32);
  },
  overalls(c, o) {
    const denim = o.denim || '#3f6fb0', shirt = o.shirt || '#efe6cf';
    c.fillStyle = shirt; c.fillRect(0, 0, CW, CH);
    const stripes = (clipPts) => {
      c.save(); c.beginPath(); clipPts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
      c.fillStyle = denim; c.fillRect(0, 0, CW, CH);
      c.strokeStyle = shadeHex(denim, 0.2); c.lineWidth = 5;
      for (let x = 0; x < CW; x += 17) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, CH); c.stroke(); }
      c.restore();
    };
    const body = [[0, 318], [MID - 196, 318], [MID - 150, 176], [MID + 150, 176], [MID + 196, 318], [CW, 318], [CW, CH], [0, CH]];
    stripes(body); poly(c, body, null, 6);
    for (const s of [-1, 1]) {
      const strap = [[MID + s * 150, 180], [MID + s * 104, 180], [MID + s * 228, 0], [MID + s * 286, 0]];
      stripes(strap); poly(c, strap, null, 5);
      dot(c, MID + s * 128, 204, 14, BRASS);
    }
    poly(c, [[MID - 74, 236], [MID + 74, 236], [MID + 66, 318], [MID, 336], [MID - 66, 318]], null, 5);
    for (const s of [-1, 1]) poly(c, [[MID + s * 250, 380], [MID + s * 372, 372], [MID + s * 372, CH]], null, 5);
    if (o.kerchief !== false) {
      const k = o.kerchief || '#f0b53a';
      c.fillStyle = k; c.fillRect(0, 0, CW, 62); line(c, 6); c.beginPath(); c.moveTo(0, 62); c.lineTo(CW, 62); c.stroke();
      poly(c, [[MID - 20, 60], [MID - 62, 196], [MID - 14, 170], [MID, 92]], k, 5);
      poly(c, [[MID + 20, 60], [MID + 70, 180], [MID + 22, 166], [MID, 92]], k, 5);
      dot(c, MID, 74, 26, k);
    }
  },
  flight(c, o) {
    const leather = o.leather || '#6b4226', fur = o.fur || '#e9dcc0';
    c.fillStyle = leather; c.fillRect(0, 0, CW, CH);
    c.fillStyle = shadeHex(leather, -0.06); c.fillRect(0, 430, CW, 82);
    line(c, 5); c.beginPath(); c.moveTo(0, 430); c.lineTo(CW, 430); c.stroke();
    c.strokeStyle = '#c9cdd0'; c.lineWidth = 12; c.beginPath(); c.moveTo(MID, 96); c.lineTo(MID, CH); c.stroke();
    line(c, 3); c.beginPath(); c.moveTo(MID - 7, 96); c.lineTo(MID - 7, CH); c.moveTo(MID + 7, 96); c.lineTo(MID + 7, CH); c.stroke();
    for (const s of [-1, 1]) poly(c, [[MID + s * 120, 300], [MID + s * 236, 292], [MID + s * 240, 352], [MID + s * 124, 360]], shadeHex(leather, 0.05), 5);
    // fur collar with a scalloped lower edge
    c.fillStyle = fur; c.beginPath(); c.moveTo(0, 0); c.lineTo(CW, 0); c.lineTo(CW, 92);
    for (let x = CW; x > 0; x -= 64) c.quadraticCurveTo(x - 32, 128, x - 64, 92);
    c.closePath(); c.fill(); line(c, 5); c.stroke();
    if (o.scarf) { poly(c, [[MID - 30, 70], [MID + 30, 70], [MID + 46, 250], [MID - 8, 236]], o.scarf, 5); }
  },
  labcoat(c, o) {
    const coat = o.coat || '#f1ede2';
    c.fillStyle = coat; c.fillRect(0, 0, CW, CH);
    poly(c, [[MID - 120, 0], [MID + 120, 0], [MID, 230]], o.shirt || '#8fb3d9', 0);
    poly(c, [[MID - 20, 16], [MID + 20, 16], [MID + 26, 190], [MID, 222], [MID - 26, 190]], o.tie || '#3d4a66', 4);
    poly(c, [[MID - 124, 0], [MID - 210, 110], [MID - 130, 140], [MID, 232]], shadeHex(coat, -0.05), 6);
    poly(c, [[MID + 124, 0], [MID + 210, 110], [MID + 130, 140], [MID, 232]], shadeHex(coat, -0.05), 6);
    line(c, 6); c.beginPath(); c.moveTo(MID, 232); c.lineTo(MID, CH); c.stroke();
    for (const y of [300, 380, 460]) dot(c, MID + 30, y, 11, '#d9d2c2');
    poly(c, [[MID + 150, 210], [MID + 258, 204], [MID + 258, 300], [MID + 150, 306]], null, 5);
  },
};
function shadeHex(hex, amt) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, amt);
  return '#' + c.getHexString();
}
const costumeCache = new Map();
export function costumeTex(kind = 'plain', o = {}) {
  const k = kind + JSON.stringify(o);
  if (!costumeCache.has(k)) costumeCache.set(k, canvasTex(CW, CH, (c) => (PAINT[kind] || PAINT.plain)(c, o)));
  return costumeCache.get(k);
}

// ---- hair -------------------------------------------------------------------
// A cap of hair slightly proud of the head, so its edge reads as an ink line.
// accent: a second colour for the swept fringe of the 'side' style
export function makeHair(R, style = 'side', color = '#5b3a26', lineW = 0.02, accent = null) {
  const g = new THREE.Group();
  if (style === 'bald' || style === 'none') return g;
  const mat = charMat({ color, tone: 0.86 });
  const cap = (theta, rx, rz, ry = 0, k = 1.035, m2 = mat) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(R * k, 36, 18, 0, 6.2832, 0, theta), m2);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    ink(m, lineW, R * 0.4);
    g.add(m);
    return m;
  };
  if (style === 'side') {
    cap(1.18, -0.62, 0.3);
    cap(0.5, 0.25, -0.75, 0, 1.06, accent ? charMat({ color: accent, tone: 0.86 }) : mat); // the swept fringe
  } else if (style === 'short') cap(1.12, -0.55, 0);
  else if (style === 'bun') {
    cap(1.2, -0.6, 0);
    const b = new THREE.Mesh(new THREE.SphereGeometry(R * 0.34, 20, 14), mat);
    b.position.set(0, R * 0.8, -R * 0.7);
    ink(b, lineW, 0);
    g.add(b);
  } else if (style === 'tuft') {
    cap(0.85, -0.5, 0.15);
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.ConeGeometry(R * 0.11, R * 0.5, 8), mat);
      s.position.set((i - 1) * R * 0.2, R * 1.14, R * 0.05);
      s.rotation.z = -(i - 1) * 0.4 - 0.2;
      ink(s, lineW, 0);
      g.add(s);
    }
  }
  return g;
}

// ---- hats and glasses: modelled, physically shaded, inked ---------------------
const lathe = (pts, R, seg = 40) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001) * R, y * R)), seg);
function part(geo, mat, lineW, bias = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  if (lineW) ink(m, lineW, bias);
  return m;
}
function visor(R, r0, r1, half, thick) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r1 * R, -half, half, false);
  s.absarc(0, 0, r0 * R, half, -half, true);
  const g = new THREE.ExtrudeGeometry(s, { depth: thick * R, bevelEnabled: true, bevelSize: thick * R * 0.4, bevelThickness: thick * R * 0.4, bevelSegments: 2, curveSegments: 20 });
  g.rotateX(Math.PI / 2); // lie flat, +x forward
  g.rotateY(-Math.PI / 2); // forward = +z
  return g;
}
function goggles(R, lineW) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const rim = part(new THREE.TorusGeometry(R * 0.2, R * 0.055, 12, 28), metal(BRASS, 0.22), lineW);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(R * 0.19, 24), glass('#9fd0e6', 0.8));
    lens.position.z = R * 0.02;
    rim.add(lens);
    const cup = part(new THREE.CylinderGeometry(R * 0.2, R * 0.2, R * 0.12, 20), matte('#4a2f1c', 0.7), 0);
    cup.rotation.x = Math.PI / 2;
    cup.position.z = -R * 0.07;
    rim.add(cup);
    rim.position.set(s * R * 0.25, 0, 0);
    rim.rotation.y = s * 0.24;
    g.add(rim);
  }
  return g;
}

export const HATS = {
  // officer's peaked cap: flared crown, coloured band, glossy visor, brass badge
  peaked(R, o, lw) {
    const g = new THREE.Group(), cloth = o.color || '#646b3e';
    g.add(part(lathe([[0.95, 0.3], [0.95, 0.62], [1.3, 0.92], [1.27, 1.0], [0.9, 1.1], [0, 1.13]], R), matte(cloth, 0.82), lw));
    const band = part(new THREE.CylinderGeometry(R * 0.975, R * 0.975, R * 0.24, 40, 1, true), matte(o.band || '#3d3f24', 0.7), 0);
    band.position.y = R * 0.46;
    g.add(band);
    const v = part(visor(R, 0.9, 1.36, 0.8, 0.035), matte('#17161c', 0.42), lw);
    v.position.set(0, R * 0.36, R * 0.02);
    v.rotation.x = 0.16;
    g.add(v);
    const badge = part(new THREE.SphereGeometry(R * 0.13, 16, 12), metal(BRASS, 0.2), lw * 0.7);
    badge.scale.set(1, 1.25, 0.5);
    badge.position.set(0, R * 0.76, R * 1.08);
    g.add(badge);
    const strap = part(new THREE.TorusGeometry(R * 0.95, R * 0.022, 6, 24, 2.1), metal(BRASS, 0.25), 0);
    strap.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 1.05);
    strap.position.y = R * 0.38;
    g.add(strap);
    g.rotation.x = -0.05;
    g.position.y = R * 0.06;
    return g;
  },
  // soft work cap with a short bill
  cap(R, o, lw) {
    const g = new THREE.Group(), cloth = o.color || '#3a4c7c';
    g.add(part(lathe([[1.0, 0.3], [1.06, 0.5], [1.02, 0.82], [0.72, 1.06], [0.3, 1.14], [0, 1.15]], R), matte(cloth, 0.85), lw));
    const band = part(new THREE.CylinderGeometry(R * 1.035, R * 1.01, R * 0.14, 40, 1, true), matte(o.band || '#8a5a2a', 0.6), 0);
    band.position.y = R * 0.38;
    g.add(band);
    const v = part(visor(R, 0.7, 1.4, 0.72, 0.04), matte(shadeHex(cloth, -0.05), 0.7), lw);
    v.position.set(0, R * 0.36, R * 0.22);
    v.rotation.x = 0.3;
    g.add(v);
    const btn = part(new THREE.SphereGeometry(R * 0.07, 10, 8), matte(shadeHex(cloth, -0.06), 0.8), lw * 0.6);
    btn.position.y = R * 1.16;
    g.add(btn);
    if (o.goggles) {
      const gg = goggles(R, lw * 0.7);
      gg.position.set(0, R * 0.66, R * 1.13);
      gg.rotation.x = -0.2;
      g.add(gg);
    }
    g.rotation.x = -0.2;
    return g;
  },
  // leather flying helmet with goggles pushed up
  flight(R, o, lw) {
    const g = new THREE.Group(), leather = o.color || '#5e3a22';
    const shell = part(new THREE.SphereGeometry(R * 1.06, 36, 20, 0, 6.2832, 0, 1.95), matte(leather, 0.6), lw, R * 0.4);
    shell.rotation.x = -0.62;
    g.add(shell);
    for (const s of [-1, 1]) {
      const ear = part(new THREE.CylinderGeometry(R * 0.3, R * 0.3, R * 0.1, 18), matte(shadeHex(leather, -0.05), 0.6), lw * 0.7);
      ear.rotation.z = Math.PI / 2;
      ear.position.set(s * R * 1.05, -R * 0.12, -R * 0.02);
      g.add(ear);
    }
    const gg = goggles(R, lw * 0.7);
    gg.position.set(0, R * 0.64, R * 0.86);
    gg.rotation.x = -0.6;
    g.add(gg);
    return g;
  },
  // 1940s fedora
  fedora(R, o, lw) {
    const g = new THREE.Group(), felt = o.color || '#6a5a4a';
    g.add(part(lathe([[1.7, 0.36], [1.72, 0.4], [0.98, 0.46], [0.94, 0.9], [0.8, 1.14], [0.4, 1.2], [0, 1.16]], R), matte(felt, 0.85), lw));
    const band = part(new THREE.CylinderGeometry(R * 0.955, R * 0.99, R * 0.16, 40, 1, true), matte(o.band || '#2a2420', 0.6), 0);
    band.position.y = R * 0.55;
    g.add(band);
    g.rotation.x = -0.16;
    return g;
  },
  // steel helmet
  helmet(R, o, lw) {
    const g = new THREE.Group();
    g.add(part(lathe([[1.34, 0.26], [1.36, 0.3], [1.1, 0.42], [1.04, 0.8], [0.74, 1.1], [0.3, 1.2], [0, 1.21]], R), paint(o.color || '#5c6540', { roughness: 0.5, clearcoat: 0.3 }), lw));
    g.rotation.x = -0.1;
    return g;
  },
  // top hat
  topper(R, o, lw) {
    const g = new THREE.Group();
    g.add(part(lathe([[1.5, 0.42], [1.52, 0.46], [0.9, 0.5], [0.86, 1.5], [0.94, 1.9], [0, 1.9]], R), paint(o.color || '#1d1c24', { roughness: 0.35 }), lw));
    const band = part(new THREE.CylinderGeometry(R * 0.89, R * 0.91, R * 0.18, 40, 1, true), matte(o.band || '#7c2530', 0.5), 0);
    band.position.y = R * 0.6;
    g.add(band);
    g.rotation.x = -0.1;
    return g;
  },
};
export function makeHat(R, kind, o = {}, lineW = 0.02) {
  if (!kind || kind === 'none' || !HATS[kind]) return null;
  return HATS[kind](R, o, lineW);
}

// Round wire glasses sitting on the face at the eyes.
export function makeGlasses(R, o = {}, lineW = 0.012) {
  const g = new THREE.Group();
  const mat = o.color ? metal(o.color, 0.3) : new THREE.MeshBasicMaterial({ color: INK });
  const yaw = 0.29, pitch = -0.09, r = R * 1.02;
  for (const s of [-1, 1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.215, lineW * 0.9, 8, 30), mat);
    const d = new THREE.Vector3(Math.sin(s * yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(s * yaw) * Math.cos(pitch));
    ring.position.copy(d).multiplyScalar(r);
    ring.lookAt(d.clone().multiplyScalar(r * 2));
    const lens = new THREE.Mesh(new THREE.CircleGeometry(R * 0.21, 24), glass('#d8eef6', 0.22));
    ring.add(lens);
    g.add(ring);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(lineW * 0.8, lineW * 0.8, R * 0.75, 6), mat);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(s * R * 0.9, R * Math.sin(pitch) + R * 0.02, R * 0.42);
    arm.rotation.y = 0;
    g.add(arm);
  }
  const bridge = new THREE.Mesh(new THREE.TorusGeometry(R * 0.085, lineW * 0.8, 6, 12, Math.PI), mat);
  bridge.position.set(0, R * Math.sin(pitch) + R * 0.03, r * 0.985);
  g.add(bridge);
  return g;
}
