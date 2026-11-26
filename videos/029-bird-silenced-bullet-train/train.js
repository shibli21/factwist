// 029 hero props: two bullet trains of our own design, built by lofting cross-sections along x.
//   the TEST TRAIN   a short round "blunt" nose, silver with a red band (the 1990s trains that boomed)
//   the LONG NOSE    a 14 m tapered nose like a kingfisher's beak, in an invented livery: pearl white, cobalt below an
//                    orange stripe, the dark lower colour running out to the tip like the bird's black bill
// Neither copies a real train's livery or shape; only the idea (a long tapered nose) is the real one.
//
//   const tr = makeBulletTrain({ nose: 'long', cars: 4 });   nose tip at x = 0, running toward +x; rail top y = 0; z = 0
//   tr.userData.cars       [{ g, x0, x1 }]  each car's group and its span along x (train space), to hide inside a tunnel
//   tr.userData.length     nose tip to the tail
//   tr.userData.nose       the nose length
//   tr.userData.roll(m)    turns every wheel
//   noseModel(kind, len)   a small glossy test model of a nose (for the pipe and the reveal): 'blunt' | 'cone' |
//                          'wedge' | 'beak'; tip at x = 0, along -x, centred on its axis
// Hero detail: lofted nose with a seam ring, cockpit canopy with a frame and wipers, headlights and tail lamps, an
// emblem, windows, doors with their windows, the livery stripe with a steel trim line, roof boxes, a pantograph with its
// wind fairing, gangway bellows, bogies with wheels, brake discs and springs, skirts, car number plates.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, rbox, cyl, pipe, scatter } from '@kit/toy/parts.js';

export const HW = 1.68, CY = 2.2, HH = 1.62, BOT = CY - HH, TOPY = CY + HH; // body half width, centre, half height
export const CAR = 25, GAP = 0.7;
const SEG = 48; // points round a cross-section
const FONT = '800 {s}px Poppins, "Arial Black", sans-serif';
const f = (s) => FONT.replace('{s}', s);

export const LIVERY = {
  long: { top: '#eef0ec', roof: '#c3c8cf', low: '#1d4fa8', stripe: '#f07a2a', skirt: '#2a3140', stripeY: [1.42, 1.62], lowY: 1.42 },
  blunt: { top: '#d7dbde', roof: '#b9bec4', low: '#c8312c', stripe: '#f4f1e8', skirt: '#33363d', stripeY: [1.5, 1.6], lowY: 1.5 },
};

// ---- the loft --------------------------------------------------------------------------------
// stations: [{ x, a: half width, top, bot, n }] from front to back. colorAt(x, y, z, out) paints each vertex.
// patch: { span(station) -> half angle round the top, grow } builds only a strip over the top (a windscreen)
function loft(stations, colorAt, { capFront = true, capBack = true, patch = null } = {}) {
  const pos = [], col = [], uv = [], idx = [], c = new THREE.Color();
  const NS = patch ? 16 : SEG;
  for (const s of stations) {
    const b = (s.top - s.bot) / 2, cy = (s.top + s.bot) / 2, e = 2 / (s.n ?? 2.8);
    const span = patch ? patch.span(s) : 0, k = patch ? 1 + patch.grow : 1;
    for (let i = 0; i < NS; i++) {
      const th = patch ? Math.PI / 2 - span + (2 * span * i) / (NS - 1) : (i / SEG) * Math.PI * 2, co = Math.cos(th), si = Math.sin(th);
      const z = k * s.a * Math.sign(co) * Math.pow(Math.abs(co), e), y = cy + k * b * Math.sign(si) * Math.pow(Math.abs(si), e);
      pos.push(s.x, y, z);
      uv.push(s.x / 10, y / 4.2);
      colorAt(s.x, y, z, c);
      col.push(c.r, c.g, c.b);
    }
  }
  const R = stations.length;
  for (let r = 0; r < R - 1; r++) for (let i = 0; i < (patch ? NS - 1 : SEG); i++) {
    const a = r * NS + i, b = r * NS + ((i + 1) % NS), cc = (r + 1) * NS + i, d = (r + 1) * NS + ((i + 1) % NS);
    idx.push(a, cc, b, b, cc, d);
  }
  if (patch) capFront = capBack = false;
  const cap = (r, flip) => {
    const s = stations[r], ci = pos.length / 3;
    pos.push(s.x, (s.top + s.bot) / 2, 0);
    colorAt(s.x, (s.top + s.bot) / 2, 0, c);
    col.push(c.r, c.g, c.b);
    for (let i = 0; i < SEG; i++) {
      const a = r * SEG + i, b = r * SEG + ((i + 1) % SEG);
      if (flip) idx.push(ci, b, a); else idx.push(ci, a, b);
    }
  };
  if (capFront) cap(0, false);
  if (capBack) cap(R - 1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  while (uv.length < (pos.length / 3) * 2) uv.push(0, 0.5);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// the livery as a texture by height (v = y / 4.2), so the stripes stay crisp on the lofted nose
const liveryCache = new Map();
function bodyPaint(L) {
  if (liveryCache.has(L)) return liveryCache.get(L);
  const tex = canvasTex(8, 1024, (c, w, h) => {
    const Y = (y) => h - (y / 4.2) * h; // canvas row for a height
    const band = (y0, y1, col) => { c.fillStyle = col; c.fillRect(0, Y(y1), w, Y(y0) - Y(y1)); };
    band(0, 4.2, L.top);
    band(0, BOT + 0.16, L.skirt);
    band(BOT + 0.16, L.lowY, L.low);
    band(L.stripeY[0], L.stripeY[1], L.stripe);
    band(L.stripeY[1] + 0.06, L.stripeY[1] + 0.1, L.stripe);
    band(TOPY - 0.16, 4.2, L.roof);
  });
  const m = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4 });
  liveryCache.set(L, m);
  return m;
}
const screenMat = () => paint('#142233', { roughness: 0.04, clearcoatRoughness: 0.02, envMapIntensity: 2.2 });

function painter(L) {
  const cTop = new THREE.Color(L.top), cRoof = new THREE.Color(L.roof), cLow = new THREE.Color(L.low), cStripe = new THREE.Color(L.stripe), cSkirt = new THREE.Color(L.skirt);
  return (x, y, z, out) => {
    if (y < BOT + 0.16) return out.copy(cSkirt);
    if (y < L.lowY) return out.copy(cLow);
    if (y < L.stripeY[1]) return out.copy(cStripe);
    if (y > TOPY - 0.2 && Math.abs(z) < HW * 0.8) return out.copy(cRoof);
    return out.copy(cTop);
  };
}

// nose profiles: u = 0 at the tip, 1 where the nose meets the body
const PROFILE = {
  long: { len: 14, a: (u) => Math.max(0.06, HW * (1 - Math.pow(1 - u, 2.1))), top: (u) => 0.98 + (TOPY - 0.98) * (1 - Math.pow(1 - u, 1.75)), bot: (u) => BOT + 0.3 * Math.pow(1 - u, 2), n: (u) => 2.2 + 0.6 * u },
  blunt: { len: 4.6, a: (u) => Math.max(0.1, HW * Math.sqrt(1 - Math.pow(1 - u, 2))), top: (u) => 1.35 + (TOPY - 1.35) * Math.sqrt(1 - Math.pow(1 - u, 2.2)), bot: (u) => BOT + 0.2 * Math.pow(1 - u, 2), n: (u) => 2.3 + 0.5 * u },
};

function emblemTex(L) {
  // an invented round emblem: a stylised diving bird over two speed lines
  return canvasTex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = L.stripe; c.beginPath(); c.arc(128, 128, 120, 0, 6.283); c.fill();
    c.fillStyle = L.top; c.beginPath(); c.arc(128, 128, 98, 0, 6.283); c.fill();
    c.fillStyle = L.low;
    c.beginPath(); c.moveTo(56, 150); c.quadraticCurveTo(110, 70, 196, 74); c.lineTo(132, 112); c.quadraticCurveTo(110, 140, 56, 150); c.fill();
    c.fillRect(60, 170, 120, 12); c.fillRect(84, 194, 90, 10);
  });
}
function plateTex(n, L) {
  return canvasTex(256, 96, (c, w, h) => {
    c.fillStyle = L.top; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1c2030'; c.font = f(60); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(n, w / 2, h / 2 + 4);
  });
}

// ---- bogie ---------------------------------------------------------------------------------
function bogie(wheels) {
  const g = new THREE.Group(), frame = paint('#2a2d33', { roughness: 0.5, clearcoat: 0.3 });
  for (const z of [-0.95, 0.95]) {
    g.add(M(rbox(3.0, 0.24, 0.16, 0.05), frame, { at: [0, 0.6, z] }));
    for (const x of [-1.25, 1.25]) {
      g.add(M(rbox(0.36, 0.28, 0.2, 0.04), frame, { at: [x, 0.43, z] }));
      for (let k = 0; k < 3; k++) g.add(M(new THREE.TorusGeometry(0.08, 0.02, 6, 12), steel(0.4), { at: [x, 0.62 + k * 0.045, z], rot: [Math.PI / 2, 0, 0], cast: false }));
    }
  }
  const wm = matte('#2f3036', 0.5), tread = steel(0.22);
  for (const x of [-1.25, 1.25]) {
    const w = new THREE.Group();
    w.position.set(x, 0.43, 0);
    w.add(M(cyl(0.06, 1.6, 10), steel(0.35), { rot: [Math.PI / 2, 0, 0] }));
    for (const z of [-0.72, 0.72]) {
      w.add(M(cyl(0.43, 0.1, 26), wm, { at: [0, 0, z], rot: [Math.PI / 2, 0, 0] }));
      w.add(M(new THREE.TorusGeometry(0.42, 0.03, 6, 26), tread, { at: [0, 0, z + Math.sign(z) * 0.03] }));
      w.add(M(cyl(0.3, 0.04, 20), paint('#8a3a30', { roughness: 0.5 }), { at: [0, 0, z - Math.sign(z) * 0.12], rot: [Math.PI / 2, 0, 0], cast: false })); // brake disc
    }
    g.add(w);
    wheels.push(w);
  }
  return g;
}

// ---- one car's fittings: windows, doors, roof, bogies, plates (from x0 at the back to x1 at the front) ----------
function fitCar(g, x0, x1, L, { number, panto, wheels, doors = true, bogieX, doorX }) {
  const dark = paint('#1a2433', { roughness: 0.05 }), doorM = paint('#c9ced4', { roughness: 0.3 });
  const len = x1 - x0;
  // window band: one instanced row each side
  const nW = Math.floor((len - 5) / 1.15);
  const wx0 = x0 + 2.6;
  const winGeo = rbox(0.78, 0.5, 0.05, 0.08);
  g.add(scatter(winGeo, dark, nW * 2, (i, d) => { const k = i >> 1, s = i & 1 ? 1 : -1; d.position.set(wx0 + k * 1.15 + 0.4, 2.48, s * (HW - 0.015)); d.rotation.y = 0; }, { receive: false }));
  // steel trim line along the stripe
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(len - 0.2, 0.035, 0.02), steel(0.2), { at: [(x0 + x1) / 2, L.stripeY[1] + 0.03, s * (HW - 0.02)], cast: false }));
  // doors near each end, with their windows and a dark seam
  if (doors) for (const dx of doorX || [x0 + 1.2, x1 - 1.2]) for (const s of [-1, 1]) {
    g.add(M(rbox(0.92, 1.95, 0.04, 0.03), doorM, { at: [dx, 1.62, s * (HW - 0.01)] }));
    g.add(M(rbox(0.5, 0.62, 0.05, 0.06), dark, { at: [dx, 2.18, s * (HW + 0.005)] }));
    g.add(M(new THREE.BoxGeometry(0.015, 1.9, 0.05), matte('#40454e', 0.6), { at: [dx, 1.62, s * (HW + 0.01)], cast: false }));
  }
  // car number plate
  if (number) for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(0.62, 0.23), mapped(plateTex(number, L), 0.5), { at: [x0 + 3.2, 1.95, s * (HW + 0.01)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  // roof boxes with grilles
  const roofBox = paint('#9aa0a8', { roughness: 0.4, clearcoat: 0.4 });
  for (const x of [x0 + 5, x1 - 6]) g.add(M(rbox(2.6, 0.22, 1.6, 0.1), roofBox, { at: [x, TOPY - 0.02, 0] }));
  if (panto) {
    // a single-arm pantograph behind a wing-shaped fairing
    const px = (x0 + x1) / 2;
    g.add(M(rbox(4.2, 0.45, 0.5, 0.2), paint(L.roof, { roughness: 0.3 }), { at: [px, TOPY + 0.12, 1.0] }));
    g.add(M(rbox(4.2, 0.45, 0.5, 0.2), paint(L.roof, { roughness: 0.3 }), { at: [px, TOPY + 0.12, -1.0] }));
    for (const x of [-0.5, 0.5]) g.add(M(cyl(0.07, 0.25, 10), paint('#8a4a2a', { roughness: 0.3 }), { at: [px + x, TOPY + 0.1, 0] }));
    g.add(M(pipe([[px + 0.4, TOPY + 0.25, 0], [px - 0.6, TOPY + 0.95, 0], [px + 0.2, TOPY + 1.5, 0]], 0.035, 8, 12), steel(0.3)));
    g.add(M(rbox(0.12, 0.06, 1.4, 0.02), iron(0.5), { at: [px + 0.2, TOPY + 1.52, 0] }));
  }
  // under the floor: bogies and skirts
  for (const x of bogieX || [x0 + 3.2, x1 - 3.2]) { const b = bogie(wheels); b.position.x = x; g.add(b); }
}

// ---- the train -----------------------------------------------------------------------------------
export function makeBulletTrain({ nose = 'long', cars = 4, number = nose === 'long' ? '501' : 'W1' } = {}) {
  const L = LIVERY[nose], P = PROFILE[nose], colorAt = painter(L), wheels = [];
  const g = new THREE.Group(), mat = bodyPaint(L), ud = { cars: [], nose: P.len };
  const LN = P.len;
  // ================= lead car: nose + body =================
  const lead = new THREE.Group();
  g.add(lead);
  const st = [];
  const N = 48;
  for (let i = 0; i <= N; i++) {
    const u = Math.pow(i / N, 1.35); // more stations near the tip
    st.push({ x: -LN * u, a: P.a(u), top: P.top(u), bot: P.bot(u), n: P.n(u) });
  }
  const x1 = -LN - (CAR - LN * 0.55); // the lead car is a little longer than the others, to carry the nose
  st.push({ x: x1, a: HW, top: TOPY, bot: BOT, n: 2.8 });
  lead.add(M(loft(st, colorAt), mat));
  // cockpit canopy: dark glass sitting on the top of the nose, with a frame and wipers
  const uC = nose === 'long' ? 0.66 : 0.74;
  const cx = -LN * uC, ctop = P.top(uC);
  // the windscreen: a strip of dark glass laid over the top of the nose, oval in plan
  const [uA, uB, spanMax] = nose === 'long' ? [0.5, 0.78, 0.62] : [0.42, 0.86, 0.95];
  const ws = [];
  for (let i = 0; i <= 14; i++) { const u = uA + ((uB - uA) * i) / 14; ws.push({ x: -LN * u, a: P.a(u), top: P.top(u), bot: P.bot(u), n: P.n(u), k: i / 14 }); }
  lead.add(M(loft(ws, (x, y, z, o) => o.set('#ffffff'), { patch: { span: (s) => spanMax * Math.pow(Math.sin(Math.PI * s.k), 0.45) + 0.01, grow: 0.012 } }), screenMat(), { cast: false }));
  const wx = -LN * (uA + 0.08 * (uB - uA)), wy = P.top(uA + 0.08 * (uB - uA));
  for (const s of [-1, 1]) lead.add(M(rbox(0.05, 0.03, 0.5, 0.01), iron(0.4), { at: [wx, wy + 0.02, s * 0.28], rot: [0, s * 0.35, 0], cast: false }));
  // headlights low on the nose, tail lamps beside them, the emblem on each side
  const uH = nose === 'long' ? 0.2 : 0.42;
  const hy = (P.top(uH) + P.bot(uH)) / 2 - 0.05, hz = P.a(uH) * 0.82;
  for (const s of [-1, 1]) {
    lead.add(M(new THREE.SphereGeometry(1, 16, 10), glow('#fff4d6', 2.6), { at: [-LN * uH, hy, s * hz], scale: [0.32, 0.09, 0.12], cast: false }));
    lead.add(M(new THREE.SphereGeometry(1, 12, 8), paint('#8a1c1c', { roughness: 0.15 }), { at: [-LN * uH - 0.45, hy - 0.05, s * (hz + 0.04)], scale: [0.18, 0.06, 0.08], cast: false }));
    const ue = nose === 'long' ? 0.95 : 0.98;
    lead.add(M(new THREE.CircleGeometry(0.42, 32), new THREE.MeshStandardMaterial({ map: emblemTex(L), transparent: true, roughness: 0.4 }), { at: [-LN * ue - 2.2, 2.0, s * (HW + 0.012)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  }
  if (nose === 'blunt') lead.add(M(new THREE.SphereGeometry(0.2, 18, 12), glow('#fff4d6', 2.4), { at: [0.02, (P.top(0) + P.bot(0)) / 2 + 0.05, 0], scale: [0.5, 1, 1], cast: false }));
  fitCar(lead, x1, -LN + 0.5, L, { number: number + '-1', wheels, doors: true, doorX: [x1 + 1.2, -LN - 1.6], bogieX: [x1 + 3.2, -LN - 1.5] });
  ud.cars.push({ g: lead, x0: x1, x1: 0 });
  // ================= the cars behind =================
  let xb = x1;
  for (let k = 1; k < cars; k++) {
    const c = new THREE.Group(), xa = xb - GAP, x0 = xa - CAR;
    g.add(c);
    c.add(M(loft([{ x: xa, a: HW, top: TOPY, bot: BOT, n: 2.8 }, { x: x0, a: HW, top: TOPY, bot: BOT, n: 2.8 }], colorAt), mat));
    // gangway bellows to the car in front
    c.add(M(rbox(GAP + 0.3, 2.9, 2.5, 0.12), matte('#2a2b30', 0.85), { at: [xa + GAP / 2, CY + 0.05, 0] }));
    fitCar(c, x0, xa, L, { number: `${number}-${k + 1}`, panto: k === 2 || (cars < 3 && k === 1), wheels });
    ud.cars.push({ g: c, x0, x1: xa + GAP });
    xb = x0;
  }
  ud.length = -xb;
  ud.roll = (d) => { for (const w of wheels) w.rotation.z = -d / 0.43; };
  // hide every car that lies wholly inside [a, b] (train space); the rest are shown
  ud.hideInside = (a, b) => { for (const c of ud.cars) c.g.visible = !(c.x0 >= a && c.x1 <= b); };
  g.userData = ud;
  return g;
}

// ---- small test models of a nose --------------------------------------------------------------------
const MODEL = {
  blunt: { a: (u) => Math.sqrt(1 - Math.pow(1 - u, 2)), b: (u) => Math.sqrt(1 - Math.pow(1 - u, 2)), len: 0.22, color: '#c8312c' },
  cone: { a: (u) => Math.max(0.03, u), b: (u) => Math.max(0.03, u), len: 0.5, color: '#f0b83a' },
  wedge: { a: (u) => Math.max(0.2, 0.3 + 0.7 * u), b: (u) => Math.max(0.03, u), len: 0.45, color: '#49a36a' },
  beak: { a: (u) => Math.max(0.03, 1 - Math.pow(1 - u, 2.1)), b: (u) => Math.max(0.03, 1 - Math.pow(1 - u, 1.75)), len: 0.95, color: '#1f6fd0' },
};
export const NOSE_KINDS = Object.keys(MODEL);
// a nose on a short body, radius r: tip at x = 0, body along -x to -(nose + body)
export function noseModel(kind, { r = 0.1, body = 0.5, color } = {}) {
  const m = MODEL[kind], ln = m.len * r * 10 * 0.35, c0 = new THREE.Color(color || m.color);
  const st = [];
  for (let i = 0; i <= 22; i++) {
    const u = Math.pow(i / 22, 1.3);
    st.push({ x: -ln * u, a: r * m.a(u), top: r * m.b(u), bot: -r * m.b(u), n: 2.4 });
  }
  st.push({ x: -ln - body, a: r, top: r, bot: -r, n: 2.4 });
  const geo = loft(st, (x, y, z, out) => out.copy(c0).multiplyScalar(y > r * 0.55 ? 1.08 : 1));
  const g = new THREE.Group();
  g.add(M(geo, new THREE.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.5 })));
  g.add(M(new THREE.TorusGeometry(r * 1.01, r * 0.07, 8, 32), steel(0.2), { at: [-ln - body * 0.3, 0, 0], rot: [0, Math.PI / 2, 0] }));
  g.userData = { len: ln + body, nose: ln };
  return g;
}
