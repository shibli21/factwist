// Video-local city kit for 003: brick and cast-iron fronts of 1850s New York, built in code.
//   brickFront({ w, storeys, color, seed, shop, sign })  a brick building front: wall with painted windows, 3D sills,
//                                                         a cornice, a shop front with an awning and a sign
//   ironFront({ w, storeys, seed })                      a cream cast-iron front with arched windows between columns
//   cobbleTex(), flagTex()                               street textures
// The front faces +z; x = 0 is its middle; y = 0 the pavement.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, signTex, rng } from '@kit/toy/parts.js';

export const STOREY = 3.3;
const hx = (c) => '#' + c.getHexString();

export function cobbleTex(seed = 3) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#4e4752'; c.fillRect(0, 0, w, h);
    const rows = 16, rh = h / rows;
    for (let j = 0; j < rows; j++) for (let x = (j % 2) * 16 - 16; x < w; x += 30 + r() * 6) {
      col.set('#8a8290').offsetHSL((r() - 0.5) * 0.05, (r() - 0.5) * 0.1, (r() - 0.5) * 0.16);
      c.fillStyle = hx(col);
      c.beginPath(); c.roundRect(x + 2, j * rh + 2, 26 + r() * 4, rh - 4, 8); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.1)'; c.fillRect(x + 6, j * rh + 5, 14, 4);
    }
  }, { repeat: [20, 4] });
}
export function flagTex(seed = 4) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      col.set('#a89e94').offsetHSL(0, (r() - 0.5) * 0.06, (r() - 0.5) * 0.1);
      c.fillStyle = hx(col); c.fillRect(i * 128 + 2, j * 128 + 2, 124, 124);
    }
    c.fillStyle = 'rgba(40,30,36,0.15)';
    for (let i = 0; i < 400; i++) c.fillRect(r() * w, r() * h, 2 + r() * 4, 1 + r() * 3);
  }, { repeat: [30, 2] });
}

// windows: painted on the wall (frame, panes with a sky reflection, a blind at a random height)
function windowPaint(c, x, y, ww, wh, r, frame = '#efe8d8', arched = false) {
  c.fillStyle = frame;
  c.beginPath();
  if (arched) { c.moveTo(x - 6, y + wh + 6); c.lineTo(x - 6, y + ww / 2); c.arc(x + ww / 2, y + ww / 2, ww / 2 + 6, Math.PI, 0); c.lineTo(x + ww + 6, y + wh + 6); }
  else c.rect(x - 6, y - 6, ww + 12, wh + 12);
  c.fill();
  const g = c.createLinearGradient(0, y, 0, y + wh);
  g.addColorStop(0, '#9fc0d8'); g.addColorStop(0.55, '#3c4a66'); g.addColorStop(1, '#2a3048');
  c.fillStyle = g;
  c.beginPath();
  if (arched) { c.moveTo(x, y + wh); c.lineTo(x, y + ww / 2); c.arc(x + ww / 2, y + ww / 2, ww / 2, Math.PI, 0); c.lineTo(x + ww, y + wh); }
  else c.rect(x, y, ww, wh);
  c.fill();
  if (r() < 0.6) { c.fillStyle = r() < 0.5 ? '#e9dcb8' : '#c9b48a'; c.fillRect(x, y + (arched ? ww * 0.3 : 0), ww, wh * (0.15 + r() * 0.4)); }
  c.strokeStyle = frame; c.lineWidth = 4;
  c.beginPath(); c.moveTo(x + ww / 2, y); c.lineTo(x + ww / 2, y + wh); c.moveTo(x, y + wh / 2); c.lineTo(x + ww, y + wh / 2); c.stroke();
}

export function brickFront({ w = 8, storeys = 5, color = '#9a4a3a', seed = 1, shop = '#2f5d50', sign = 'DRY GOODS', awning = ['#c44140', '#f0e4c4'], depth = 10 } = {}) {
  const g = new THREE.Group(), r = rng(seed), H = storeys * STOREY;
  const PX = 64, W = Math.round(w * PX), HH = Math.round(H * PX);
  const cols = Math.max(2, Math.floor(w / 2.2)), base = new THREE.Color(color);
  const tex = canvasTex(W, HH, (c) => {
    c.fillStyle = color; c.fillRect(0, 0, W, HH);
    const bw = 16, bh = 6, col = new THREE.Color();
    for (let y = 0, j = 0; y < HH; y += bh, j++) for (let x = (j % 2) * -8; x < W; x += bw) {
      col.copy(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.08, (r() - 0.5) * 0.08);
      c.fillStyle = hx(col); c.fillRect(x + 1, y + 1, bw - 2, bh - 2);
    }
    // windows on the upper floors
    for (let f = 1; f < storeys; f++) for (let i = 0; i < cols; i++) {
      const cx = ((i + 0.5) / cols) * W, ww = 0.95 * PX, wh = 1.75 * PX, y = HH - (f * STOREY + 0.75) * PX - wh;
      windowPaint(c, cx - ww / 2, y, ww, wh, r);
      c.fillStyle = '#e6dcc6'; c.fillRect(cx - ww / 2 - 10, y - 18, ww + 20, 12); // lintel
    }
  });
  g.add(M(new THREE.BoxGeometry(w, H, depth), [matte('#7a4a3a', 0.9), matte('#7a4a3a', 0.9), matte('#6a5a50', 0.9), matte('#7a4a3a', 0.9), mapped(tex, 0.85), matte('#7a4a3a', 0.9)], { at: [0, H / 2, -depth / 2] }));
  // sills, string courses, cornice with brackets
  const stone = matte('#e6dcc6', 0.7);
  for (let f = 1; f < storeys; f++) {
    for (let i = 0; i < cols; i++) g.add(M(rbox(1.15, 0.1, 0.16, 0.02), stone, { at: [((i + 0.5) / cols - 0.5) * w, f * STOREY + 0.7, 0.06] }));
    g.add(M(rbox(w, 0.08, 0.06, 0.01), stone, { at: [0, f * STOREY, 0.03] }));
  }
  g.add(M(rbox(w + 0.3, 0.45, 0.55, 0.04), paint(r() < 0.5 ? '#3a4250' : '#e6dcc6', { roughness: 0.45 }), { at: [0, H + 0.1, 0.2] }));
  for (let i = 0; i <= cols * 2; i++) g.add(M(rbox(0.12, 0.3, 0.3, 0.02), stone, { at: [-w / 2 + (i / (cols * 2)) * w, H - 0.25, 0.15] }));
  // chimneys on the roof
  for (const x of [-w * 0.3, w * 0.28]) g.add(M(rbox(0.6, 1.4, 0.6, 0.03), matte('#8a3a30', 0.9), { at: [x, H + 0.7, -depth * 0.4] }));
  // shop front: piers, big windows, a door, a sign board, an awning
  const sp = paint(shop, { roughness: 0.35 });
  g.add(M(rbox(w, 0.5, 0.2, 0.03), sp, { at: [0, 3.05, 0.1] }));
  for (const x of [-w / 2 + 0.2, w / 2 - 0.2, -0.7]) g.add(M(rbox(0.3, 2.8, 0.22, 0.03), sp, { at: [x, 1.4, 0.1] }));
  g.add(M(rbox(w / 2 - 0.9, 2.0, 0.05, 0.01), glass('#a8c8dc', 0.55), { at: [(-w / 2 - 0.7) / 2 + 0.1, 1.5, 0.08], cast: false }));
  g.add(M(rbox(w / 2 - 0.2, 2.0, 0.05, 0.01), glass('#a8c8dc', 0.55), { at: [(w / 2 - 0.7) / 2 + 0.25, 1.5, 0.08], cast: false }));
  g.add(M(rbox(0.9, 2.3, 0.08, 0.02), paint('#4a2e22'), { at: [-0.25, 1.15, 0.06] }));
  g.add(M(new THREE.SphereGeometry(0.04, 8, 6), brass(0.2), { at: [0.05, 1.1, 0.12] }));
  g.add(M(rbox(w * 0.7, 0.55, 0.06, 0.01), mapped(signTex([sign], { w: 768, h: 96, bg: '#1d2238', fg: '#f6d37a', border: '#f2b24a', pad: 0.1 }), 0.5), { at: [0, 3.05, 0.22] }));
  const aw = canvasTex(256, 64, (c, W2, H2) => { for (let i = 0; i < 8; i++) { c.fillStyle = awning[i % 2]; c.fillRect((i * W2) / 8, 0, W2 / 8, H2); } });
  g.add(M(new THREE.PlaneGeometry(w - 0.4, 1.3), matte('#ffffff', 0.85, { map: aw, side: THREE.DoubleSide }), { at: [0, 2.45, 0.6], rot: [-1.0, 0, 0] }));
  return g;
}

// cream cast-iron front (the Haughwout style): arched windows between columns, a balustrade cornice
export function ironFront({ w = 14, storeys = 5, seed = 2, color = '#efe6cf', depth = 12 } = {}) {
  const g = new THREE.Group(), r = rng(seed), H = storeys * STOREY;
  const p = paint(color, { roughness: 0.38 });
  const PX = 48, W = Math.round(w * PX), HH = Math.round(H * PX), cols = Math.floor(w / 1.8);
  const tex = canvasTex(W, HH, (c) => {
    c.fillStyle = color; c.fillRect(0, 0, W, HH);
    for (let f = 0; f < storeys; f++) for (let i = 0; i < cols; i++) {
      const cx = ((i + 0.5) / cols) * W, ww = 1.05 * PX, wh = 2.3 * PX, y = HH - (f * STOREY + 0.55) * PX - wh;
      windowPaint(c, cx - ww / 2, y, ww, wh, r, '#d8ccb0', true);
    }
  });
  g.add(M(new THREE.BoxGeometry(w, H, depth), [p, p, p, p, mapped(tex, 0.5, { roughness: 0.4 }), p], { at: [0, H / 2, -depth / 2] }));
  for (let f = 0; f < storeys; f++) {
    for (let i = 0; i <= cols; i++) {
      const x = (i / cols - 0.5) * w;
      g.add(M(lathe([[0.13, 0], [0.11, 0.2], [0.1, STOREY - 0.6], [0.16, STOREY - 0.4], [0.2, STOREY - 0.3]], 14), p, { at: [x, f * STOREY + 0.05, 0.14] }));
    }
    g.add(M(rbox(w + 0.2, 0.22, 0.4, 0.03), p, { at: [0, (f + 1) * STOREY - 0.1, 0.18] }));
  }
  g.add(M(rbox(w + 0.6, 0.6, 0.7, 0.04), p, { at: [0, H + 0.25, 0.25] }));
  return g;
}

// a handcart with a barrel and sacks
export function handcart(seed = 1) {
  const g = new THREE.Group(), w = matte('#8a6a42', 0.8);
  g.add(M(rbox(1.4, 0.08, 0.8, 0.02), w, { at: [0, 0.55, 0] }));
  for (const z of [-0.42, 0.42]) {
    g.add(M(rbox(1.4, 0.25, 0.05, 0.01), w, { at: [0, 0.7, z] }));
    g.add(M(new THREE.TorusGeometry(0.42, 0.04, 8, 20), matte('#3a2a20', 0.8), { at: [0.1, 0.42, z * 1.12] }));
    for (let i = 0; i < 6; i++) g.add(M(rbox(0.03, 0.8, 0.02, 0.005), w, { at: [0.1, 0.42, z * 1.12], rot: [0, 0, (i / 6) * Math.PI] }));
  }
  for (const z of [-0.3, 0.3]) g.add(M(cyl(0.025, 1.3, 6), w, { at: [-1.2, 0.55, z], rot: [0, 0, Math.PI / 2 + 0.25] }));
  g.add(M(lathe([[0.25, 0], [0.3, 0.3], [0.25, 0.6]], 16), matte('#9a6a3a', 0.7), { at: [0.3, 0.6, 0] }));
  for (const y of [0.68, 1.12]) g.add(M(new THREE.TorusGeometry(0.285, 0.015, 6, 20), iron(0.4), { at: [0.3, y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.SphereGeometry(0.28, 12, 8), matte('#c9b48a', 0.95), { at: [-0.35, 0.75, 0], scale: [1.2, 0.6, 0.9] }));
  return g;
}
// street gas lamp
export function streetLamp(lit = false) {
  const g = new THREE.Group();
  g.add(M(cyl(0.06, 3.2, 10, 0.09), iron(0.4), { at: [0, 1.6, 0] }), M(cyl(0.16, 0.3, 12), iron(0.4), { at: [0, 0.15, 0] }));
  g.add(M(rbox(0.4, 0.06, 0.4, 0.01), iron(0.4), { at: [0, 3.2, 0] }));
  g.add(M(cyl(0.24, 0.5, 4, 0.14), glass('#fff2d0', 0.5), { at: [0, 3.48, 0], rot: [0, Math.PI / 4, 0], cast: false }));
  if (lit) g.add(M(new THREE.SphereGeometry(0.08, 10, 8), glow('#ffd89a', 3), { at: [0, 3.45, 0], cast: false }));
  g.add(M(new THREE.ConeGeometry(0.3, 0.25, 4), iron(0.4), { at: [0, 3.86, 0], rot: [0, Math.PI / 4, 0] }));
  return g;
}
