// The hero prop of 005: a chunky toy four-engine bomber, generic on purpose (the script names no type).
// Glossy green paint over a grey belly, polished cowl rings, brass hub caps, glazed nose and turrets, and bullet
// holes on the body and wings but none on the engines. Nose points along +x; wheels stand on y = 0.
import * as THREE from 'three';
import { paint, metal, matte, glass, glow, steel, brass, copper, iron, canvasTex, BRASS } from '@kit/toy/mat.js';
import { M, G, lathe, pipe, rbox, cyl, band, rivets, rivetRingX, rivetLine, chock, rng } from '@kit/toy/parts.js';

export const GREEN = '#35873a', BELLY = '#a9b6c2', RED = '#c44140', YELLOW = '#f0b83a', CREAM = '#efe6cf';

// fuselage profile: [x along the body, radius]
const BODY = [[-6.6, 0.1], [-6.2, 0.27], [-5.4, 0.5], [-4.2, 0.76], [-2.8, 0.98], [-1.2, 1.12], [0.4, 1.2], [2.2, 1.2], [3.4, 1.14], [4.2, 1.0], [4.8, 0.8]];
const NOSE = [[4.8, 0.8], [5.1, 0.67], [5.38, 0.48], [5.6, 0.26], [5.7, 0.02]];
const X0 = BODY[0][0], X1 = BODY[BODY.length - 1][0];
export function rAt(x, prof = BODY) {
  for (let i = 0; i < prof.length - 1; i++) {
    const [xa, ra] = prof[i], [xb, rb] = prof[i + 1];
    if (x >= xa && x <= xb) return ra + ((rb - ra) * (x - xa)) / (xb - xa);
  }
  return x < prof[0][0] ? prof[0][1] : prof[prof.length - 1][1];
}
// Turned shape lying along the x axis. u = 0 is the belly, 0.25 the far side (-z), 0.5 the top, 0.75 the near side (+z).
function latheX(prof, seg = 56) {
  const g = new THREE.LatheGeometry(prof.map(([x, r]) => new THREE.Vector2(Math.max(r, 1e-4), x)), seg, Math.PI / 2, Math.PI * 2);
  const uv = g.attributes.uv, pos = g.attributes.position, a = prof[0][0], b = prof[prof.length - 1][0];
  for (let i = 0; i < uv.count; i++) uv.setY(i, (pos.getY(i) - a) / (b - a));
  g.rotateZ(-Math.PI / 2);
  return g;
}

// ---- paint --------------------------------------------------------------------
function hole(c, x, y, rx, ry, r) {
  // bare metal torn rim, dark hole, a few paint chips
  c.fillStyle = 'rgba(20,26,20,0.35)';
  c.beginPath(); c.ellipse(x, y, rx * 1.75, ry * 1.75, 0, 0, 6.283); c.fill();
  c.fillStyle = 'rgba(222,226,228,0.97)';
  c.beginPath();
  for (let i = 0; i <= 9; i++) {
    const a = (i / 9) * 6.283, k = 1.25 + r() * 0.4;
    c.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
  }
  c.fill();
  c.fillStyle = '#17131c';
  c.beginPath();
  for (let i = 0; i <= 9; i++) {
    const a = (i / 9) * 6.283, k = 0.8 + r() * 0.35;
    c.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
  }
  c.fill();
  c.fillStyle = 'rgba(205,210,214,0.9)';
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.ellipse(x + (r() - 0.5) * rx * 4.4, y + (r() - 0.5) * ry * 4.4, rx * 0.16, ry * 0.16, 0, 0, 6.283);
    c.fill();
  }
}
function star(c, x, y, rx, ry) {
  // generic roundel: white five-point star on a blue disc with a white ring
  c.fillStyle = '#f2efe6';
  c.beginPath(); c.ellipse(x, y, rx * 1.12, ry * 1.12, 0, 0, 6.283); c.fill();
  c.fillStyle = '#2b4d8c';
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.283); c.fill();
  c.fillStyle = '#f2efe6';
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.283 - Math.PI, k = i % 2 ? 0.4 : 0.92;
    c.lineTo(x + Math.sin(a) * rx * k, y + Math.cos(a) * ry * k);
  }
  c.fill();
}

const texCache = new Map();
const cached = (k, f) => { if (!texCache.has(k)) texCache.set(k, f()); return texCache.get(k); };

function bodyTex(seed, holes = 120, sc = 1) {
  const W = 2048, H = 4096, r = rng(seed);
  const len = X1 - X0, pxA = W / (2 * Math.PI * 1.15), pxL = H / len; // pixels per metre around and along
  const py = (x) => (1 - (x - X0) / len) * H; // x in metres along the body -> canvas y
  return canvasTex(W * sc, H * sc, (c) => {
    c.scale(sc, sc);
    c.fillStyle = BELLY; c.fillRect(0, 0, W, H);
    // green upper surface with a soft wavy edge
    c.fillStyle = GREEN;
    c.beginPath();
    c.moveTo(W * 0.15, 0);
    for (let y = 0; y <= H; y += 64) c.lineTo(W * 0.15 + Math.sin(y * 0.013) * 22, y);
    for (let y = H; y >= 0; y -= 64) c.lineTo(W * 0.85 + Math.sin(y * 0.011 + 2) * 22, y);
    c.fill();
    // faded panels
    for (let i = 0; i < 70; i++) {
      c.fillStyle = `rgba(${r() < 0.5 ? '255,255,230' : '20,30,20'},${0.03 + r() * 0.05})`;
      c.fillRect(r() * W, r() * H, 60 + r() * 240, 80 + r() * 300);
    }
    // cream band round the rear body, yellow nose ring
    c.fillStyle = CREAM; c.fillRect(0, py(-3.5), W, 0.55 * pxL);
    c.fillStyle = YELLOW; c.fillRect(0, py(4.8), W, 0.28 * pxL);
    // panel lines: frames and stringers
    c.strokeStyle = 'rgba(22,30,24,0.42)'; c.lineWidth = 3;
    for (let x = -6; x < 4.8; x += 0.9) { c.beginPath(); c.moveTo(0, py(x)); c.lineTo(W, py(x)); c.stroke(); }
    for (const a of [0.06, 0.2, 0.32, 0.41, 0.5, 0.59, 0.68, 0.8, 0.94]) { c.beginPath(); c.moveTo(a * W, 0); c.lineTo(a * W, H); c.stroke(); }
    // side windows and the waist gun opening
    c.fillStyle = '#1d2330';
    for (const a of [0.71, 0.29]) {
      for (const x of [2.6, 1.9, -0.4]) { c.beginPath(); c.roundRect(a * W - 0.2 * pxA, py(x) - 0.2 * pxL, 0.4 * pxA, 0.4 * pxL, 12); c.fill(); }
      c.beginPath(); c.roundRect(a * W - 0.3 * pxA, py(-2.2) - 0.42 * pxL, 0.6 * pxA, 0.84 * pxL, 10); c.fill();
    }
    // roundels and tail letters on both sides
    star(c, 0.74 * W, py(-1.25), 0.5 * pxA, 0.5 * pxL);
    star(c, 0.26 * W, py(-1.25), 0.5 * pxA, 0.5 * pxL);
    c.fillStyle = CREAM; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `${0.62 * pxL}px Archivo Black, Arial Black, sans-serif`;
    for (const [a, rot, t] of [[0.75, -Math.PI / 2, 'F W'], [0.25, Math.PI / 2, 'F W']]) {
      c.save(); c.translate(a * W, py(0.55)); c.rotate(rot); c.scale(pxA / pxL, 1); c.fillText(t, 0, 0); c.restore();
    }
    // oil and exhaust streaks running aft
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y = r() * H * 0.8;
      const g = c.createLinearGradient(0, y, 0, y + 300);
      g.addColorStop(0, 'rgba(20,18,26,0.22)'); g.addColorStop(1, 'rgba(20,18,26,0)');
      c.fillStyle = g; c.fillRect(x, y, 10 + r() * 16, 300);
    }
    // bullet holes: thick on the sides, top and rear body
    for (let i = 0; i < holes; i++) {
      const x = -5.2 + r() * 9.2, a = 0.16 + r() * 0.68, s = 0.034 + r() * 0.034;
      hole(c, a * W, py(x), s * pxA, s * pxL, r);
    }
  });
}
function wingTex(seed, o = {}) {
  const W = 1024, H = 2048, r = rng(seed);
  const { span = 7.6, chord = 2.4, star: st = false, clean = [], tip = null, holes = 34, top = GREEN, sc = 1 } = o;
  const pxS = H / span, pxC = (W / 2) / chord;
  const sy = (z) => (1 - z / span) * H; // metres out along the wing -> canvas y
  return canvasTex(W * sc, H * sc, (c) => {
    c.scale(sc, sc);
    c.fillStyle = top; c.fillRect(0, 0, W / 2, H);
    c.fillStyle = BELLY; c.fillRect(W / 2, 0, W / 2, H);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = `rgba(${r() < 0.5 ? '255,255,230' : '20,30,20'},${0.03 + r() * 0.05})`;
      c.fillRect(r() * W, r() * H, 40 + r() * 160, 60 + r() * 200);
    }
    if (tip) { c.fillStyle = tip; c.fillRect(0, 0, W, 0.45 * pxS); }
    c.fillStyle = '#17161c'; c.fillRect(W / 2 - 34, 0, 68, H); // rubber de-icer boot on the leading edge
    c.strokeStyle = 'rgba(22,30,24,0.42)'; c.lineWidth = 3;
    for (let z = 0.5; z < span; z += 0.85) { c.beginPath(); c.moveTo(0, sy(z)); c.lineTo(W, sy(z)); c.stroke(); }
    for (const u of [0.12, 0.27, 0.4, 0.6, 0.73, 0.88]) { c.beginPath(); c.moveTo(u * W, 0); c.lineTo(u * W, H); c.stroke(); }
    c.lineWidth = 5; c.strokeStyle = 'rgba(14,20,16,0.6)'; // flap and aileron gaps
    c.beginPath(); c.moveTo(0.12 * W, sy(0.4)); c.lineTo(0.12 * W, sy(span * 0.94)); c.moveTo(0.88 * W, sy(0.4)); c.lineTo(0.88 * W, sy(span * 0.94)); c.stroke();
    c.beginPath(); c.moveTo(0, sy(span * 0.55)); c.lineTo(0.12 * W, sy(span * 0.55)); c.stroke();
    if (st) star(c, 0.27 * W, sy(span * 0.74), 0.62 * pxC, 0.62 * pxS);
    for (let i = 0; i < holes; i++) {
      const z = 0.3 + r() * (span - 0.6), u = 0.03 + r() * 0.42, s = 0.034 + r() * 0.034;
      if (clean.some(([a, b]) => z > a && z < b)) continue; // nothing near the engines
      hole(c, u * W, sy(z), s * pxC, s * pxS, r);
      if (r() < 0.4) hole(c, (1 - u) * W, sy(z) + 20, s * pxC, s * pxS, r);
    }
  });
}

// ---- wing: an aerofoil lofted from root to tip -----------------------------------
// Root leading edge at the origin, chord runs back along -x, span along +z (side = 1) or -z (side = -1).
function wingGeo({ span, root, tip, sweep = 0, thick = 0.15, dihedral = 0, side = 1, stations = 8, n = 14 }) {
  const P = 2 * n + 1, pos = [], uv = [], idx = [];
  const yt = (t) => 5 * thick * (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t ** 3 - 0.1036 * t ** 4);
  for (let i = 0; i <= stations; i++) {
    const s = i / stations, c = root + (tip - root) * s, z = span * s, round = i === stations ? 0.55 : 1;
    for (let j = 0; j < P; j++) {
      const q = j / (P - 1), topSide = q <= 0.5;
      const tau = topSide ? 1 - q * 2 : q * 2 - 1, t = (1 - Math.cos(Math.PI * tau)) / 2;
      pos.push(-sweep * s - c * t, (topSide ? 1 : -1) * yt(t) * c * round + Math.tan(dihedral) * z, side * z);
      uv.push(q, s);
    }
  }
  for (let i = 0; i < stations; i++) for (let j = 0; j < P - 1; j++) {
    const a = i * P + j, b = a + 1, c = a + P, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const last = stations * P; // close the tip
  for (let j = 0; j < n; j++) idx.push(last + j, last + j + 1, last + P - 1 - j, last + j + 1, last + P - 2 - j, last + P - 1 - j);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const skin = (map) => new THREE.MeshPhysicalMaterial({ map, roughness: 0.26, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.35, side: THREE.DoubleSide });

// ---- engine: cowl, polished lip, cylinders, three-blade propeller ------------------
function engine(o = {}) {
  const g = new THREE.Group();
  g.add(M(latheX([[-0.25, 0.6], [0.35, 0.67], [1.2, 0.67], [1.62, 0.61], [1.8, 0.5]], 40), paint(GREEN)));
  g.add(M(latheX([[-3.4, 0.1], [-2.6, 0.3], [-1.4, 0.5], [-0.25, 0.6]], 32), paint(GREEN)));
  g.add(M(new THREE.TorusGeometry(0.5, 0.062, 12, 40), steel(0.16), { at: [1.8, 0, 0], rot: [0, Math.PI / 2, 0] })); // polished lip
  const ring = M(band(0.672, 0.2, 0.012), paint(YELLOW), { at: [1.18, 0, 0], rot: [0, 0, -Math.PI / 2] });
  g.add(ring);
  g.add(M(band(0.675, 0.035, 0.014), brass(0.2), { at: [0.36, 0, 0], rot: [0, 0, -Math.PI / 2] }));
  // cooling gill ring flared open round the back of the cowl
  g.add(M(latheX([[-0.52, 0.7], [-0.22, 0.615]], 40), new THREE.MeshStandardMaterial({ color: '#8f9498', roughness: 0.35, metalness: 1, side: THREE.DoubleSide })));
  // engine face: nine finned cylinders round a crankcase
  g.add(M(cyl(0.5, 0.04, 28), iron(0.6), { at: [1.5, 0, 0], rot: [0, 0, Math.PI / 2] }));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const c = M(cyl(0.085, 0.3, 10), metal('#8f9498', 0.45), { at: [1.56, Math.cos(a) * 0.32, Math.sin(a) * 0.32], rot: [a, 0, 0] });
    for (let k = 0; k < 4; k++) c.add(M(cyl(0.1, 0.012, 10), iron(0.5), { at: [0, -0.1 + k * 0.07, 0] }));
    g.add(c);
  }
  g.add(M(cyl(0.2, 0.3, 18), metal('#7c8286', 0.4), { at: [1.62, 0, 0], rot: [0, 0, Math.PI / 2] }));
  // propeller: spinner, brass cap, three blades with yellow tips
  const prop = new THREE.Group();
  prop.position.x = 1.86;
  prop.add(M(lathe([[0.22, 0], [0.21, 0.12], [0.15, 0.3], [0.06, 0.42], [0, 0.45]], 24), paint(RED), { rot: [0, 0, -Math.PI / 2] }));
  prop.add(M(new THREE.SphereGeometry(0.06, 12, 8), brass(0.15), { at: [0.44, 0, 0] }));
  const bs = new THREE.Shape();
  bs.moveTo(-0.06, 0.12); bs.bezierCurveTo(-0.17, 0.5, -0.16, 1.1, -0.07, 1.36); bs.quadraticCurveTo(0, 1.44, 0.07, 1.36); bs.bezierCurveTo(0.14, 1.1, 0.13, 0.5, 0.06, 0.12); bs.closePath();
  const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10 });
  bg.translate(0, 0, -0.018);
  const ts = new THREE.Shape();
  ts.moveTo(-0.105, 1.2); ts.lineTo(-0.07, 1.36); ts.quadraticCurveTo(0, 1.44, 0.07, 1.36); ts.lineTo(0.095, 1.2); ts.closePath();
  const tg = new THREE.ExtrudeGeometry(ts, { depth: 0.045, bevelEnabled: false });
  tg.translate(0, 0, -0.0225);
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Group();
    b.add(M(bg, matte('#24262e', 0.5)), M(tg, matte(YELLOW, 0.5)));
    b.children.forEach((m) => m.rotation.set(0, Math.PI / 2 - 0.42, 0)); // blade pitch
    b.rotation.x = (i / 3) * Math.PI * 2 + (o.turn || 0);
    b.position.x = 0.12;
    prop.add(b);
  }
  g.add(prop);
  // exhaust stub and its soot
  g.add(M(pipe([[0.2, -0.5, 0.42], [-0.2, -0.62, 0.48], [-0.75, -0.66, 0.5]], 0.06, 10, 16), copper(0.4)));
  g.userData.prop = prop;
  return g;
}

function wheel(r = 0.62, w = 0.34) {
  const g = new THREE.Group();
  g.add(M(new THREE.TorusGeometry(r * 0.66, r * 0.34, 14, 32), matte('#1b1a20', 0.85), { scale: [1, 1, w / (r * 0.68)] }));
  g.add(M(cyl(r * 0.4, w * 0.8, 24), paint(GREEN), { rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(cyl(r * 0.16, 0.05, 16), brass(0.2), { at: [0, 0, s * w * 0.42], rot: [Math.PI / 2, 0, 0] }));
    const spots = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      spots.push({ p: new THREE.Vector3(Math.cos(a) * r * 0.29, Math.sin(a) * r * 0.29, s * w * 0.4), n: new THREE.Vector3(0, 0, s) });
    }
    g.add(rivets(spots, 0.022, steel(0.25)));
  }
  return g;
}

// ---- the whole aircraft ------------------------------------------------------------
// o: { seed, detail (false = distant copy: no rivets, half-size textures), chocks, propTurn(z, side),
//      holes (0..1 share of the usual bullet holes; 0 = factory fresh), flying (true = level, wheels up, origin on the body axis) }
// Returns a group; userData = { air, props: [propeller groups, spin with prop.rotation.x], gear, pitch }.
export function makeBomber(o = {}) {
  const seed = o.seed || 5, detail = o.detail !== false, hk = o.holes ?? 1, sc = detail ? 1 : 0.5;
  const wt = (sd, opt) => cached(['w', sd, hk, sc, JSON.stringify(opt)].join('|'), () => wingTex(sd, { ...opt, holes: Math.round((opt.holes ?? 34) * hk), sc }));
  const air = new THREE.Group(); // airframe: x along the body, y up, origin on the body axis
  const pm = skin(cached(['b', seed, hk, sc].join('|'), () => bodyTex(seed, Math.round(120 * hk), sc)));
  air.add(M(latheX(BODY, 64), pm));

  // nose: a dark bulkhead, a little bombsight, glass and frames
  air.add(M(cyl(0.79, 0.04, 32), matte('#22202a', 0.8), { at: [4.78, 0, 0], rot: [0, 0, Math.PI / 2] }));
  air.add(M(rbox(0.2, 0.26, 0.2, 0.03), iron(), { at: [5.0, -0.2, 0] }));
  air.add(M(cyl(0.05, 0.28, 10), brass(), { at: [5.14, -0.1, 0], rot: [0, 0, 1.0] }));
  air.add(M(latheX(NOSE, 40), glass('#bfe2f0', 0.34), { cast: false }));
  const frame = paint(GREEN);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.52;
    air.add(M(pipe(NOSE.map(([x, r]) => [x, Math.cos(a) * (r + 0.006), Math.sin(a) * (r + 0.006)]), 0.024, 6, 20), frame));
  }
  for (const x of [5.1, 5.38]) air.add(M(new THREE.TorusGeometry(rAt(x, NOSE) + 0.006, 0.024, 6, 32), frame, { at: [x, 0, 0], rot: [0, Math.PI / 2, 0] }));
  air.add(M(new THREE.TorusGeometry(0.805, 0.035, 8, 40), steel(0.2), { at: [4.8, 0, 0], rot: [0, Math.PI / 2, 0] }));

  // cockpit canopy with ribs
  const can = M(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), glass('#bfe2f0', 0.38), { at: [3.2, 0.98, 0], scale: [1.05, 0.56, 0.6], cast: false });
  air.add(can);
  air.add(M(new THREE.SphereGeometry(0.98, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), matte('#262430', 0.8), { at: [3.2, 0.94, 0], scale: [0.95, 0.4, 0.5] }));
  for (const k of [-0.5, 0, 0.5]) air.add(M(new THREE.TorusGeometry(1, 0.028, 6, 24, Math.PI), frame, { at: [3.2 + k * 1.05, 0.98, 0], rot: [0, Math.PI / 2, 0], scale: [0.6 * Math.sqrt(1 - k * k), 0.56 * Math.sqrt(1 - k * k), 1] }));
  air.add(M(new THREE.TorusGeometry(1, 0.028, 6, 24, Math.PI), frame, { at: [3.2, 0.98, 0], scale: [1.05, 0.56, 1] }));

  // top turret, ball turret, tail guns, waist guns
  const gun = (len = 0.9) => M(cyl(0.028, len, 8), iron(0.35), { rot: [0, 0, Math.PI / 2] });
  const top = G(M(new THREE.SphereGeometry(0.44, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass('#bfe2f0', 0.4), { cast: false }), M(new THREE.TorusGeometry(0.44, 0.04, 8, 28), steel(0.25), { rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) { const b = M(cyl(0.02, 0.7, 8), iron(0.35)); b.position.set(0.5, 0.2, s * 0.1); b.rotation.z = -Math.PI / 2 + 0.3; top.add(b); }
  top.position.set(1.25, 1.17, 0);
  air.add(top);
  const ball = G(M(new THREE.SphereGeometry(0.46, 24, 16), steel(0.3)), M(new THREE.CircleGeometry(0.2, 20), glass('#bfe2f0', 0.6), { at: [0.36, -0.2, 0], rot: [0, Math.PI / 2, 0.5], cast: false }));
  for (const s of [-1, 1]) { const b = gun(0.8); b.position.set(0.5, -0.24, s * 0.15); b.rotation.z = Math.PI / 2 + 0.5; ball.add(b); }
  ball.position.set(-1.1, -1.12, 0);
  air.add(ball);
  air.add(M(rbox(0.5, 0.42, 0.42, 0.08), glass('#bfe2f0', 0.45), { at: [-6.45, 0.12, 0], cast: false }));
  for (const s of [-1, 1]) { const b = gun(0.8); b.position.set(-6.9, 0.02, s * 0.08); air.add(b); }
  for (const s of [-1, 1]) { const b = gun(0.9); b.position.set(-2.3, 0.05, s * 1.3); b.rotation.set(0, Math.PI / 2 + s * 0.35, 0); b.rotation.z = Math.PI / 2; b.rotation.y = s * 1.2; air.add(b); }

  // wings, with four engines
  const WY = -0.38, WX = 2.35, SPAN = 7.6, ROOT = 3.1, TIP = 1.35, SWEEP = 0.7, DI = 0.07;
  const engZ = [2.55, 5.05];
  const clean = engZ.map((z) => [z - 0.85, z + 0.85]);
  for (const side of [1, -1]) {
    const w = M(wingGeo({ span: SPAN, root: ROOT, tip: TIP, sweep: SWEEP, thick: 0.15, dihedral: DI, side }), skin(wt(seed + (side > 0 ? 11 : 23), { span: SPAN, chord: ROOT, star: side < 0, clean })));
    w.position.set(WX, WY, side * 0.85);
    air.add(w);
    for (const z of engZ) {
      const s = z / SPAN, e = engine({ turn: o.propTurn ? o.propTurn(z, side) : Math.PI / 3 });
      e.position.set(WX - SWEEP * s + 0.1, WY + Math.tan(DI) * z - 0.06, side * (0.85 + z));
      air.add(e);
      (air.userData.props ||= []).push(e.userData.prop);
      (air.userData.engines ||= []).push(e);
    }
    // wingtip light
    air.add(M(new THREE.SphereGeometry(0.07, 10, 8), glow(side > 0 ? '#39d07a' : '#ff5a4a', 2.2), { at: [WX - SWEEP - TIP * 0.3, WY + Math.tan(DI) * SPAN, side * (0.85 + SPAN + 0.02)], cast: false }));
  }
  // tail: two stabilisers and a fin with a red tip
  for (const side of [1, -1]) air.add(M(wingGeo({ span: 2.9, root: 1.8, tip: 0.95, sweep: 0.45, thick: 0.11, side, stations: 5 }), skin(wt(seed + 40 + side, { span: 2.9, chord: 1.8, holes: 9 })), { at: [-4.5, 0.22, side * 0.5] }));
  const fin = M(wingGeo({ span: 2.75, root: 2.6, tip: 1.05, sweep: 1.25, thick: 0.1, side: 1, stations: 6 }), skin(wt(seed + 50, { span: 2.75, chord: 2.6, holes: 10, tip: RED })), { at: [-3.75, 0.55, 0], rot: [-Math.PI / 2, 0, 0] });
  air.add(fin);

  // aerials, pitot
  air.add(M(cyl(0.03, 0.7, 8, 0.018), steel(), { at: [2.1, 1.5, 0] }));
  air.add(M(pipe([[4.4, -0.9, 0.3], [4.6, -1.1, 0.3], [5.1, -1.1, 0.3]], 0.016, 6, 10), brass()));

  // undercarriage (one group, hidden when flying)
  const AX = 1.75, AY = -1.6; // main axle in airframe space
  const gear = new THREE.Group();
  air.add(gear);
  for (const side of [1, -1]) {
    const z = side * (0.85 + engZ[0]);
    gear.add(M(cyl(0.075, 1.0, 12), paint(GREEN), { at: [AX, AY + 0.62, z] }));
    gear.add(M(cyl(0.05, 0.42, 12), steel(0.12), { at: [AX, AY + 0.14, z] })); // polished oleo
    gear.add(M(pipe([[AX, AY + 0.9, z], [AX - 0.55, AY + 1.1, z]], 0.035, 8, 6), steel(0.3)));
    gear.add(M(cyl(0.05, 0.56, 10), steel(0.3), { at: [AX, AY, z], rot: [Math.PI / 2, 0, 0] }));
    const wl = wheel();
    wl.position.set(AX, AY, z + side * 0.24);
    gear.add(wl);
    for (const s of [-1, 1]) gear.add(M(rbox(1.0, 0.75, 0.03, 0.01), paint(GREEN), { at: [AX - 0.1, AY + 0.95, z + s * 0.42], rot: [s * 0.2, 0, 0] }));
  }
  const tw = wheel(0.25, 0.16);
  tw.position.set(-5.9, -0.8, 0);
  gear.add(tw, M(cyl(0.04, 0.5, 8), steel(0.3), { at: [-5.85, -0.6, 0], rot: [0, 0, 0.2] }));

  if (detail) {
    const spots = [];
    for (let x = -5.1; x < 4.6; x += 0.9) rivetRingX(x + 0.05, rAt(x + 0.05) + 0.002, Math.round(rAt(x) * 44), spots, x);
    air.add(rivets(spots, 0.016, steel(0.3)));
    const ws = [];
    for (const side of [1, -1]) for (const [fx, fy] of [[0.42, 0.236], [1.45, 0.14]]) {
      rivetLine(new THREE.Vector3(WX - fx, WY + fy, side * 1.1), new THREE.Vector3(WX - SWEEP - fx * 0.44, WY + fy * 0.44 + Math.tan(DI) * SPAN, side * (0.85 + SPAN - 0.15)), 60, new THREE.Vector3(0, 1, 0), ws);
    }
    air.add(rivets(ws, 0.014, steel(0.3)));
  }

  // stand it on its wheels: tail low, nose up (or level with the wheels up when flying)
  const TH = o.flying ? 0 : 0.15, s = Math.sin(TH), c = Math.cos(TH);
  air.rotation.z = TH;
  air.position.y = o.flying ? 0 : 0.62 - AX * s - AY * c;
  gear.visible = !o.flying;
  const g = new THREE.Group();
  g.add(air);
  if (o.chocks !== false && !o.flying) for (const side of [1, -1]) for (const dx of [-0.7, 0.7]) {
    const k = chock();
    k.position.set(AX * c - AY * s + dx, 0, side * (0.85 + engZ[0] + 0.24));
    k.rotation.y = Math.PI / 2 + (dx > 0 ? Math.PI : 0);
    g.add(k);
  }
  g.userData = { air, props: air.userData.props, engines: air.userData.engines, gear, pitch: TH, axisY: air.position.y };
  return g;
}

// A small toy bomber for counting rows: about ten meshes, all sharing their shapes. Nose along +x, length about 1.
const mini = {};
export function miniBomber(o = {}) {
  if (!mini.body) {
    mini.body = latheX([[-0.5, 0.012], [-0.42, 0.045], [-0.2, 0.08], [0.1, 0.095], [0.3, 0.09], [0.42, 0.06], [0.48, 0.012]], 16);
    mini.wing = wingGeo({ span: 0.62, root: 0.26, tip: 0.11, sweep: 0.06, thick: 0.16, side: 1, stations: 3, n: 6 });
    mini.wingL = wingGeo({ span: 0.62, root: 0.26, tip: 0.11, sweep: 0.06, thick: 0.16, side: -1, stations: 3, n: 6 });
    mini.tail = wingGeo({ span: 0.24, root: 0.15, tip: 0.08, sweep: 0.04, thick: 0.12, side: 1, stations: 2, n: 5 });
    mini.tailL = wingGeo({ span: 0.24, root: 0.15, tip: 0.08, sweep: 0.04, thick: 0.12, side: -1, stations: 2, n: 5 });
    mini.eng = latheX([[-0.12, 0.02], [-0.04, 0.05], [0.07, 0.052], [0.1, 0.04]], 12);
    mini.hub = new THREE.SphereGeometry(0.022, 8, 6);
    mini.skin = new THREE.MeshPhysicalMaterial({ color: GREEN, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.35, side: THREE.DoubleSide });
  }
  const g = new THREE.Group(), skinM = o.mat || mini.skin;
  g.add(M(mini.body, skinM), M(mini.wing, skinM, { at: [0.2, -0.02, 0.06] }), M(mini.wingL, skinM, { at: [0.2, -0.02, -0.06] }));
  g.add(M(mini.tail, skinM, { at: [-0.34, 0.02, 0.03] }), M(mini.tailL, skinM, { at: [-0.34, 0.02, -0.03] }));
  const fin = M(mini.tail, skinM, { at: [-0.32, 0.04, 0], rot: [-Math.PI / 2, 0, 0] });
  g.add(fin);
  const engines = [];
  for (const side of [1, -1]) for (const z of [0.2, 0.42]) {
    const e = M(mini.eng, o.engMat || skinM, { at: [0.2 - z * 0.1, -0.03, side * (0.06 + z)] });
    e.add(M(mini.hub, paint(RED), { at: [0.1, 0, 0] }));
    g.add(e);
    engines.push(e);
  }
  g.userData.engines = engines;
  return g;
}
