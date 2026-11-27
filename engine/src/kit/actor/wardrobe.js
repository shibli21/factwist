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
  // a long wrap-over robe with a cloth sash and a trimmed edge (added for 011, old Persia)
  // o: { color, sash, trim }
  robe(c, o) {
    const cloth = o.color || '#7a4a8a', sash = o.sash || '#e0a832', trim = o.trim || '#efe4cc';
    c.fillStyle = cloth; c.fillRect(0, 0, CW, CH);
    c.fillStyle = shadeHex(cloth, -0.05);
    for (let x = 0; x < CW; x += 96) c.fillRect(x, 0, 30, CH); // soft folds
    poly(c, [[MID - 110, 0], [MID + 110, 0], [MID + 40, 140]], o.shirt || trim, 0);
    // the wrap-over front edge with its trim, from the right shoulder down to the left hip
    poly(c, [[MID + 110, 0], [MID + 150, 0], [MID - 120, CH], [MID - 170, CH]], trim, 5);
    c.fillStyle = sash; c.fillRect(0, 330, CW, 66);
    line(c, 5); c.beginPath(); c.moveTo(0, 330); c.lineTo(CW, 330); c.moveTo(0, 396); c.lineTo(CW, 396); c.stroke();
    poly(c, [[MID + 60, 392], [MID + 110, 392], [MID + 128, 500], [MID + 74, 486]], sash, 5); // sash ends
    poly(c, [[MID + 96, 392], [MID + 150, 392], [MID + 178, 486], [MID + 126, 496]], shadeHex(sash, -0.08), 5);
  },
  // a medieval soldier: a mail shirt under a sleeveless surcoat with a belt and an emblem on the chest (added for 028)
  // o: { mail, surcoat (colour, or false for mail only), trim, belt, emblem: 'cross' | 'lions' | 'bar' | null, mark (emblem colour) }
  mail(c, o) {
    const mail = o.mail || '#9aa0a8', coat = o.surcoat === undefined ? '#b3262a' : o.surcoat, mark = o.mark || '#f2c54e';
    c.fillStyle = mail; c.fillRect(0, 0, CW, CH);
    // the rings: rows of small arcs, offset every other row
    c.strokeStyle = shadeHex(mail, -0.16); c.lineWidth = 3;
    for (let y = 8, row = 0; y < CH; y += 16, row++) for (let x = (row % 2) * 9; x < CW; x += 18) { c.beginPath(); c.arc(x, y, 7, 0.2, Math.PI - 0.2); c.stroke(); }
    if (coat) {
      // the surcoat: front and back panels, open at the sides where the mail shows
      for (const cx of [MID, 0, CW]) poly(c, [[cx - 300, 0], [cx + 300, 0], [cx + 340, CH], [cx - 340, CH]], coat, 6);
      c.fillStyle = shadeHex(coat, -0.06);
      for (const cx of [MID - 150, MID + 150]) c.fillRect(cx - 14, 230, 28, CH - 230); // two soft folds
      poly(c, [[MID - 120, 0], [MID + 120, 0], [MID, 96]], mail, 5); // the neck opening shows the mail
      if (o.trim) { c.fillStyle = o.trim; for (const cx of [MID, 0, CW]) { c.fillRect(cx - 340, CH - 26, 680, 26); } }
      const em = o.emblem === undefined ? 'cross' : o.emblem;
      if (em === 'cross') { poly(c, [[MID - 22, 120], [MID + 22, 120], [MID + 22, 196], [MID + 80, 196], [MID + 80, 236], [MID + 22, 236], [MID + 22, 330], [MID - 22, 330], [MID - 22, 236], [MID - 80, 236], [MID - 80, 196], [MID - 22, 196]], mark, 4); }
      if (em === 'bar') { poly(c, [[MID - 200, 180], [MID + 200, 180], [MID + 200, 236], [MID - 200, 236]], mark, 4); }
      if (em === 'lions') { // three gold beasts, one above the other, as simple striding shapes
        for (const y of [130, 210, 290]) {
          poly(c, [[MID - 70, y + 22], [MID - 40, y], [MID + 40, y + 4], [MID + 62, y - 16], [MID + 84, y - 6], [MID + 72, y + 18], [MID + 50, y + 22], [MID + 54, y + 44], [MID + 36, y + 44], [MID + 30, y + 26], [MID - 30, y + 26], [MID - 40, y + 44], [MID - 58, y + 44], [MID - 54, y + 26]], mark, 3);
        }
      }
    }
    // belt and buckle
    c.fillStyle = o.belt || '#4b2f1c'; c.fillRect(0, 360, CW, 40);
    line(c, 5); c.beginPath(); c.moveTo(0, 360); c.lineTo(CW, 360); c.moveTo(0, 400); c.lineTo(CW, 400); c.stroke();
    c.fillStyle = BRASS; c.fillRect(MID - 26, 354, 52, 52); line(c, 4); c.strokeRect(MID - 26, 354, 52, 52);
  },
  // an older lady's printed dress with a round white collar and a brooch, under an open cardigan (added for 017)
  // o: { color (dress), print (its small flowers), cardigan (colour, or false for none), collar, brooch }
  dress(c, o) {
    const dress = o.color || '#5f7fb0', print = o.print || '#f3e6c8', card = o.cardigan === undefined ? '#b0485a' : o.cardigan;
    c.fillStyle = dress; c.fillRect(0, 0, CW, CH);
    for (let y = 40; y < CH; y += 58) for (let x = (y / 58) % 2 ? 30 : 0; x < CW; x += 60) { // tiny four-petal flowers
      c.fillStyle = print;
      for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.571) * 7, y + Math.sin(k * 1.571) * 7, 6, 0, 6.2832); c.fill(); }
      c.fillStyle = shadeHex(dress, -0.12); c.beginPath(); c.arc(x, y, 4, 0, 6.2832); c.fill();
    }
    line(c, 5); c.beginPath(); c.moveTo(0, 360); c.lineTo(CW, 360); c.stroke(); // waist seam
    if (card) {
      for (const s of [-1, 1]) { // the open cardigan: two fronts, ribbed edges, buttons on one side
        const front = [[MID + s * 120, 0], [MID + s * (CW / 2), 0], [MID + s * (CW / 2), CH], [MID + s * 150, CH], [MID + s * 110, 240]];
        poly(c, front, card, 6);
        c.strokeStyle = shadeHex(card, -0.1); c.lineWidth = 4;
        for (let x = 0; x < 24; x++) { c.beginPath(); c.moveTo(MID + s * (200 + x * 26), 0); c.lineTo(MID + s * (200 + x * 26), CH); c.stroke(); }
        poly(c, [[MID + s * 120, 0], [MID + s * 150, 0], [MID + s * 138, 240], [MID + s * 178, CH], [MID + s * 150, CH], [MID + s * 110, 240]], shadeHex(card, 0.06), 4);
      }
      for (const y of [290, 370, 450]) dot(c, MID + 160, y, 11, '#efe4cc');
    }
    // round collar and a brooch
    for (const s of [-1, 1]) poly(c, [[MID, 6], [MID + s * 20, 4], [MID + s * 120, 8], [MID + s * 132, 62], [MID + s * 96, 104], [MID + s * 30, 96]], o.collar || '#fbf7ee', 5);
    dot(c, MID, 132, 16, o.brooch || BRASS);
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
  // 1830s bell-topped shako: tall felt crown wider at the top, glossy visor, brass plate, chin chain, ball tuft
  // o: { color, plate, tuft, band }
  shako(R, o, lw) {
    const g = new THREE.Group(), felt = o.color || '#1d1c24';
    g.add(part(lathe([[0.97, 0.3], [0.99, 0.5], [1.06, 1.3], [1.12, 1.62], [1.1, 1.68], [0, 1.7]], R), matte(felt, 0.6), lw));
    const top = part(new THREE.CylinderGeometry(R * 1.13, R * 1.13, R * 0.08, 40, 1, true), matte(o.band || '#2a2832', 0.4), 0);
    top.position.y = R * 1.6;
    g.add(top);
    const v = part(visor(R, 0.9, 1.34, 0.8, 0.035), matte('#17161c', 0.3), lw);
    v.position.set(0, R * 0.36, R * 0.02);
    v.rotation.x = 0.14;
    g.add(v);
    const plate = part(new THREE.SphereGeometry(R * 0.26, 18, 12), metal(o.plate || BRASS, 0.2), lw * 0.7);
    plate.scale.set(0.9, 1.15, 0.28);
    plate.position.set(0, R * 1.0, R * 1.08);
    plate.rotation.x = -0.05;
    g.add(plate);
    const chain = part(new THREE.TorusGeometry(R * 0.98, R * 0.03, 6, 24, 2.2), metal(BRASS, 0.25), 0);
    chain.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 1.1);
    chain.position.y = R * 0.34;
    g.add(chain);
    const tuft = part(new THREE.SphereGeometry(R * 0.2, 16, 12), matte(o.tuft || '#2f5a3c', 0.9), lw * 0.7);
    tuft.position.set(0, R * 1.86, R * 0.55);
    g.add(tuft);
    g.rotation.x = -0.06;
    g.position.y = R * 0.04;
    return g;
  },
  // wrapped cloth turban: a soft crown with three tilted wraps and a knot at the front (added for 011, old Persia)
  // o: { color, wrap (the wraps' colour), knot }
  turban(R, o, lw) {
    const g = new THREE.Group(), cloth = o.color || '#efe4cc', wrap = o.wrap || cloth;
    g.add(part(lathe([[1.0, 0.2], [1.1, 0.45], [1.15, 0.8], [1.06, 1.15], [0.78, 1.42], [0.32, 1.56], [0, 1.57]], R), matte(cloth, 0.9), lw));
    [[0.4, 1.1, 0.1], [0.74, 1.13, -0.13], [1.06, 1.0, 0.15]].forEach(([y, r, tilt]) => {
      const w = part(new THREE.TorusGeometry(R * r, R * 0.1, 10, 36), matte(wrap, 0.9), lw * 0.8);
      w.rotation.set(Math.PI / 2 + tilt, 0, tilt * 0.5);
      w.position.y = R * y;
      g.add(w);
    });
    const knot = part(new THREE.SphereGeometry(R * 0.17, 14, 10), matte(o.knot || wrap, 0.85), lw * 0.7);
    knot.scale.set(1.1, 0.8, 0.6);
    knot.position.set(0, R * 0.76, R * 1.17);
    g.add(knot);
    g.rotation.x = -0.08;
    return g;
  },
  // welder's helmet (added for 015): a headband and a dark shield with a smoked window, hinged at the temples.
  // o: { color, down (true = shield over the face; default up, so the face shows) }
  welder(R, o, lw) {
    const g = new THREE.Group(), col = o.color || '#2a2c34';
    const band = part(new THREE.TorusGeometry(R * 1.02, R * 0.07, 8, 32), matte('#3a3036', 0.7), lw * 0.6);
    band.rotation.x = Math.PI / 2;
    band.position.y = R * 0.35;
    g.add(band);
    const hinge = new THREE.Group();
    hinge.position.y = R * 0.35;
    const shield = part(new THREE.SphereGeometry(R * 1.16, 32, 16, Math.PI / 2 - 1.05, 2.1, 0.55, 1.5), paint(col, { roughness: 0.45, clearcoat: 0.4, side: THREE.DoubleSide }), lw);
    shield.position.y = -R * 0.35;
    hinge.add(shield);
    const win = part(new THREE.BoxGeometry(R * 0.62, R * 0.26, R * 0.06), paint('#1c5a3a', { roughness: 0.1, clearcoat: 1 }), lw * 0.5);
    win.position.set(0, -R * 0.18, R * 1.15);
    hinge.add(win);
    for (const s of [-1, 1]) {
      const pin = part(new THREE.CylinderGeometry(R * 0.12, R * 0.12, R * 0.08, 12), metal(BRASS, 0.25), 0);
      pin.rotation.z = Math.PI / 2;
      pin.position.set(s * R * 1.1, 0, 0);
      hinge.add(pin);
    }
    hinge.rotation.x = o.down ? 0 : -1.5;
    g.add(hinge);
    g.userData.hinge = hinge;
    return g;
  },
  // old leather fire helmet (added for 032): a tall glossy dome with a comb along the top, a brim that runs long at the
  // back, and a brass shield on the front. o: { color, shield }
  fireman(R, o, lw) {
    const g = new THREE.Group(), col = o.color || '#1f1d24';
    g.add(part(lathe([[1.06, 0.3], [1.08, 0.5], [1.0, 0.92], [0.72, 1.24], [0.32, 1.36], [0, 1.38]], R), paint(col, { roughness: 0.3 }), lw));
    const brim = part(new THREE.CylinderGeometry(R * 1.42, R * 1.42, R * 0.06, 40), paint(col, { roughness: 0.32 }), lw);
    brim.scale.set(1, 1, 1.28);
    brim.position.set(0, R * 0.3, -R * 0.5);
    brim.rotation.x = -0.14;
    g.add(brim);
    const comb = part(new THREE.BoxGeometry(R * 0.12, R * 0.16, R * 1.5), paint(col, { roughness: 0.3 }), lw * 0.6);
    comb.position.set(0, R * 1.36, -R * 0.08);
    g.add(comb);
    const shield = part(new THREE.BoxGeometry(R * 0.56, R * 0.64, R * 0.05), metal(o.shield || BRASS, 0.22), lw * 0.7);
    shield.position.set(0, R * 0.86, R * 1.1);
    shield.rotation.x = -0.28;
    g.add(shield);
    g.rotation.x = -0.06;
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
  // wide-brimmed straw hat (a 19th-century captain's or planter's hat): woven straw, a low round crown, a dark band
  // (added for 041). o: { color (straw), band }
  straw(R, o, lw) {
    const g = new THREE.Group(), base = new THREE.Color(o.color || '#e2c27a');
    const tex = canvasTex(256, 64, (c, w, h) => {
      c.fillStyle = '#' + base.getHexString(); c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) { c.fillStyle = `rgba(120,80,30,${y % 8 ? 0.16 : 0.28})`; c.fillRect(0, y, w, 1.5); }
      for (let x = 0; x < w; x += 6) { c.fillStyle = 'rgba(255,240,200,0.16)'; c.fillRect(x, 0, 2, h); }
    }, { repeat: [6, 3] });
    g.add(part(lathe([[2.0, 0.34], [2.02, 0.4], [1.4, 0.43], [0.98, 0.48], [0.96, 0.86], [0.82, 1.04], [0.4, 1.1], [0, 1.1]], R), new THREE.MeshStandardMaterial({ color: '#ffffff', map: tex, roughness: 0.82 }), lw));
    const band = part(new THREE.CylinderGeometry(R * 0.965, R * 0.98, R * 0.17, 40, 1, true), matte(o.band || '#2a2420', 0.6), 0);
    band.position.y = R * 0.57;
    g.add(band);
    g.rotation.x = -0.14;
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
