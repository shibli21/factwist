// 035 props, shared by the places: the boxed vacuum cleaner (the story's object, everywhere), the upright machine on
// display, the pair of ticket wallets, the deal poster with its flip panel, a jet airliner, envelopes, a union flag.
// No real logo or advertising artwork: the only branding is the plain word HOOVER in our own font on a few signs.
// Everything moving is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng } from '@kit/toy/parts.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const FONT = (px) => `800 ${px}px Poppins, "Arial Black", sans-serif`;
export const RED = '#c8323a', NAVY = '#1f3566', CREAM = '#f3ead6', GOLDY = '#f2b83a', SKY = '#3f8fd0';

// write a line of text fitted to a width
export function fit(c, text, x, y, maxW, px, color) {
  c.font = FONT(px);
  const m = c.measureText(text).width;
  if (m > maxW) c.font = FONT((px * maxW) / m);
  if (color) c.fillStyle = color;
  c.fillText(text, x, y);
}

// ---- the box a vacuum cleaner comes in ----------------------------------------------------
// Kraft carton, printed front and back: a red band, a white panel with a drawing of an upright machine, "VACUUM CLEANER".
const texCache = new Map();
function boxFront(seed) {
  const k = 'front' + seed;
  if (!texCache.has(k)) texCache.set(k, canvasTex(256, 480, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#c99c62'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${90 + r() * 40},${60 + r() * 30},30,0.06)`; c.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 6); }
    c.fillStyle = RED; c.fillRect(0, 0, w, 84);
    c.fillStyle = '#fbf6ea'; c.beginPath(); c.roundRect(22, 100, w - 44, 290, 14); c.fill();
    // the machine, drawn
    c.strokeStyle = '#2a2430'; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = RED;
    c.beginPath(); c.roundRect(98, 178, 60, 150, 26); c.fill(); c.stroke(); // bag
    c.beginPath(); c.moveTo(128, 178); c.lineTo(128, 120); c.lineTo(150, 120); c.stroke(); // handle
    c.fillStyle = '#e9e4d8'; c.beginPath(); c.roundRect(72, 326, 112, 38, 10); c.fill(); c.stroke(); // head
    c.fillStyle = '#ffd87a'; c.beginPath(); c.arc(170, 346, 7, 0, TAU); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    fit(c, 'UPRIGHT', w / 2, 44, w - 40, 46, '#fbf6ea');
    fit(c, 'VACUUM', w / 2, 414, w - 40, 40, '#2a2430');
    fit(c, 'CLEANER', w / 2, 452, w - 40, 34, '#2a2430');
  }));
  return texCache.get(k);
}
function boxSide(seed) {
  const k = 'side' + seed;
  if (!texCache.has(k)) texCache.set(k, canvasTex(160, 480, (c, w, h) => {
    const r = rng(seed + 9);
    c.fillStyle = '#c4965c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(${90 + r() * 40},${60 + r() * 30},30,0.06)`; c.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 6); }
    c.fillStyle = RED; c.fillRect(0, 0, w, 84);
    c.strokeStyle = '#3a2a22'; c.lineWidth = 6; c.lineCap = 'round';
    for (const x of [52, 108]) { c.beginPath(); c.moveTo(x, 200); c.lineTo(x, 130); c.moveTo(x - 16, 148); c.lineTo(x, 130); c.lineTo(x + 16, 148); c.stroke(); } // this way up
    c.fillStyle = '#2b1e18'; c.beginPath(); c.roundRect(40, 250, 80, 26, 13); c.fill(); // hand hole
  }));
  return texCache.get(k);
}
const boxTop = () => {
  if (!texCache.has('top')) texCache.set('top', canvasTex(256, 200, (c, w, h) => {
    c.fillStyle = '#c99c62'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(60,40,20,0.35)'; c.fillRect(0, h / 2 - 2, w, 4); // the flaps meet
    c.fillStyle = 'rgba(235,225,200,0.75)'; c.fillRect(0, h / 2 - 26, w, 52); // tape
  }));
  return texCache.get('top');
};
// base at y = 0. inked: true for a box someone holds. seed varies the print a little.
export function vacuumBox({ w = 0.38, h = 0.72, d = 0.3, seed = 1, inked = false } = {}) {
  const front = mapped(boxFront(seed % 3), 0.82), side = mapped(boxSide(seed % 3), 0.84), top = mapped(boxTop(), 0.8);
  const box = M(new THREE.BoxGeometry(w, h, d), [side, side, top, top, front, front], { at: [0, h / 2, 0] });
  if (inked) ink(box, 0.012);
  const g = G(box);
  g.userData.size = [w, h, d];
  return g;
}
// many boxes at once (stacks in the warehouse, shelves in the shop): one instanced mesh per print
export function boxStack(spots, { w = 0.38, h = 0.72, d = 0.3 } = {}) {
  const g = new THREE.Group(), geo = new THREE.BoxGeometry(w, h, d);
  const by = [[], [], []];
  spots.forEach((s, i) => by[(((s[4] ?? i) % 3) + 3) % 3].push(s));
  by.forEach((list, k) => {
    if (!list.length) return;
    const mats = [mapped(boxSide(k), 0.84), mapped(boxSide(k), 0.84), mapped(boxTop(), 0.8), mapped(boxTop(), 0.8), mapped(boxFront(k), 0.82), mapped(boxFront(k), 0.82)];
    const im = new THREE.InstancedMesh(geo, mats, list.length);
    const o = new THREE.Object3D();
    list.forEach(([x, y, z, ry = 0], i) => { o.position.set(x, y + h / 2, z); o.rotation.set(0, ry, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = im.receiveShadow = true;
    g.add(im);
  });
  return g;
}

// ---- the machine itself: a 1990s upright, about 1.1 m tall ----------------------------------
export function uprightVacuum({ body = RED, bag = '#e9e2d2' } = {}) {
  const g = new THREE.Group();
  const shell = paint(body), cream = paint('#efe9dc', { roughness: 0.32 }), dark = matte('#26242c', 0.6), chrome = steel(0.18);
  // the head: a rounded hood over a grey base plate, a bumper strip, a clear brush window, a headlight
  g.add(M(rbox(0.46, 0.09, 0.32, 0.03), matte('#5d5c66', 0.6), { at: [0, 0.06, 0.04] }));
  g.add(M(rbox(0.44, 0.1, 0.3, 0.05), shell, { at: [0, 0.14, 0.05] }));
  g.add(M(rbox(0.48, 0.035, 0.035, 0.015), dark, { at: [0, 0.06, 0.21] })); // bumper
  g.add(M(rbox(0.3, 0.05, 0.02, 0.012), glass('#cfe7f0', 0.5), { at: [-0.04, 0.12, 0.205] })); // brush window
  g.add(M(cyl(0.012, 0.28, 10), matte('#f0b83a', 0.6), { at: [-0.04, 0.12, 0.19], rot: [0, 0, Math.PI / 2] })); // the brush roll behind it
  g.add(M(cyl(0.03, 0.02, 16), glow('#fff2c8', 1.6), { at: [0.16, 0.13, 0.205], rot: [Math.PI / 2, 0, 0] })); // headlight
  g.add(M(new THREE.TorusGeometry(0.032, 0.007, 6, 16), chrome, { at: [0.16, 0.13, 0.21] }));
  for (const x of [-0.2, 0.2]) g.add(M(cyl(0.05, 0.035, 16), dark, { at: [x, 0.05, -0.1], rot: [0, 0, Math.PI / 2] }), M(cyl(0.022, 0.04, 10), chrome, { at: [x, 0.05, -0.1], rot: [0, 0, Math.PI / 2] }));
  g.add(M(rbox(0.08, 0.03, 0.07, 0.012), dark, { at: [0.15, 0.2, -0.06] })); // the recline pedal
  // the body: a hinge yoke, the motor housing, then the cloth bag column with a zip and a badge
  g.add(M(rbox(0.2, 0.08, 0.1, 0.03), shell, { at: [0, 0.21, -0.06] }));
  g.add(M(cyl(0.025, 0.26, 12), chrome, { at: [0, 0.22, -0.06], rot: [0, 0, Math.PI / 2] }));
  g.add(M(lathe([[0.001, 0], [0.11, 0.0], [0.12, 0.04], [0.12, 0.16], [0.1, 0.2], [0.001, 0.2]], 24), shell, { at: [0, 0.24, -0.07] }));
  const bagMat = matte(bag, 0.92);
  g.add(M(lathe([[0.001, 0], [0.1, 0], [0.13, 0.08], [0.135, 0.42], [0.12, 0.52], [0.06, 0.56], [0.001, 0.56]], 24), bagMat, { at: [0, 0.42, -0.08], scale: [1, 1, 0.8] }));
  g.add(M(rbox(0.016, 0.44, 0.012, 0.005), dark, { at: [0, 0.68, 0.03] })); // zip
  g.add(M(rbox(0.12, 0.06, 0.012, 0.01), brass(0.25), { at: [0, 0.56, 0.035] })); // badge plate
  g.add(M(cyl(0.05, 0.03, 16), shell, { at: [0, 0.99, -0.08] })); // bag cap
  // handle: a steel tube, a red grip with a switch, two cord hooks and the cord wound round them
  g.add(M(cyl(0.016, 0.34, 10), chrome, { at: [0, 1.15, -0.1] }));
  g.add(M(rbox(0.05, 0.14, 0.05, 0.02), shell, { at: [0, 1.36, -0.1] }));
  g.add(M(rbox(0.02, 0.02, 0.03, 0.008), cream, { at: [0, 1.32, -0.07] }));
  for (const y of [0.55, 0.92]) g.add(M(rbox(0.05, 0.025, 0.05, 0.01), dark, { at: [0, y, -0.2] }));
  const cord = [];
  for (let i = 0; i <= 40; i++) { const k = i / 40, a = k * TAU * 5; cord.push(new THREE.Vector3(0.035 * Math.sin(a), 0.57 + k * 0.33, -0.2 - 0.02 - 0.015 * Math.cos(a))); }
  g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cord), 160, 0.009, 6), matte('#2a2a30', 0.6)));
  g.add(M(pipe([[0.08, 0.26, -0.14], [0.14, 0.5, -0.2], [0.11, 0.9, -0.2]], 0.018), matte('#6a6872', 0.5))); // hose
  return g;
}

// ---- the tickets: two glossy wallets fanned out -----------------------------------------------
const ticketTex = (n) => {
  const k = 'ticket' + n;
  if (!texCache.has(k)) texCache.set(k, canvasTex(512, 240, (c, w, h) => {
    c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h);
    c.fillStyle = NAVY; c.fillRect(0, 0, w, 64);
    c.fillStyle = RED; c.fillRect(0, 64, w, 14);
    c.fillStyle = '#fbf6ea'; c.textBaseline = 'middle'; c.textAlign = 'left';
    fit(c, 'RETURN FLIGHT', 22, 34, 360, 40);
    // a little plane
    c.save(); c.translate(440, 34); c.fillStyle = GOLDY;
    c.beginPath(); c.ellipse(0, 0, 34, 7, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-4, 0); c.lineTo(-16, -26); c.lineTo(-6, -26); c.lineTo(14, 0); c.lineTo(-6, 26); c.lineTo(-16, 26); c.fill();
    c.restore();
    c.fillStyle = '#2a2430'; c.textAlign = 'left';
    fit(c, n === 1 ? 'PASSENGER 1' : 'PASSENGER 2', 22, 120, 300, 34);
    c.fillStyle = 'rgba(42,36,48,0.5)';
    for (let i = 0; i < 3; i++) c.fillRect(22, 156 + i * 22, 200 + i * 40, 8);
    for (let x = 340; x < 490; x += 9) c.fillRect(x, 140, x % 3 ? 4 : 6, 70); // barcode
  }));
  return texCache.get(k);
};
export function ticketPair({ inked = true, s = 1 } = {}) {
  const g = new THREE.Group();
  [[-0.03, 0.15, 1], [0.03, -0.12, 2]].forEach(([x, rz, n], i) => {
    const m = M(new THREE.BoxGeometry(0.3 * s, 0.14 * s, 0.006 * s), [matte('#e9e2d2', 0.5), matte('#e9e2d2', 0.5), matte('#e9e2d2', 0.5), matte('#e9e2d2', 0.5), paint('#ffffff', { map: ticketTex(n), roughness: 0.3 }), paint(NAVY)], { at: [x * s, 0, i * 0.008 * s], rot: [0, 0, rz] });
    if (inked) ink(m, 0.006 * s);
    g.add(m);
  });
  return g;
}

// ---- the deal poster ---------------------------------------------------------------------------
// face 'deal' (the shop's offer), 'europe' and 'america' (the destination panel), 'flip' (the last line's other side)
export function posterTex(face) {
  const k = 'poster' + face;
  if (texCache.has(k)) return texCache.get(k);
  const t = canvasTex(512, face === 'deal' || face === 'flip' ? 768 : 384, (c, w, h) => {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (face === 'deal' || face === 'flip') {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d4f9a'); g.addColorStop(1, '#13306a');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      // sun rays and a plane climbing
      c.fillStyle = 'rgba(255,220,140,0.12)';
      for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(w / 2, h * 0.62); const a = (i / 12) * TAU; c.lineTo(w / 2 + Math.cos(a) * 800, h * 0.62 + Math.sin(a) * 800); c.lineTo(w / 2 + Math.cos(a + 0.18) * 800, h * 0.62 + Math.sin(a + 0.18) * 800); c.fill(); }
      c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, 120);
      c.fillStyle = RED; c.fillRect(0, 120, w, 16);
      if (face === 'deal') {
        fit(c, 'HOOVER', w / 2, 62, w - 60, 86, RED);
        fit(c, 'SPEND £100', w / 2, 200, w - 60, 66, '#fbf6ea');
        fit(c, 'OR MORE', w / 2, 262, w - 60, 46, '#fbf6ea');
        fit(c, '2 FREE', w / 2, 560, w - 60, 96, GOLDY);
        fit(c, 'RETURN FLIGHTS', w / 2, 650, w - 60, 62, GOLDY);
      } else {
        fit(c, 'THE REAL DEAL', w / 2, 62, w - 60, 70, RED);
        fit(c, 'GET 2 FLIGHTS', w / 2, 210, w - 60, 72, GOLDY);
        fit(c, 'FREE GIFT:', w / 2, 560, w - 60, 56, '#fbf6ea');
        fit(c, 'A VACUUM', w / 2, 640, w - 60, 84, '#fbf6ea');
      }
      c.save(); c.translate(w / 2, 400); c.rotate(-0.35); c.fillStyle = '#fbf6ea';
      c.beginPath(); c.ellipse(0, 0, 120, 22, 0, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(-10, 0); c.lineTo(-50, -88); c.lineTo(-20, -88); c.lineTo(46, 0); c.lineTo(-20, 88); c.lineTo(-50, 88); c.fill();
      c.beginPath(); c.moveTo(-96, 0); c.lineTo(-118, -44); c.lineTo(-100, -44); c.lineTo(-76, 0); c.fill();
      c.restore();
    } else {
      c.fillStyle = face === 'europe' ? '#f2b83a' : '#e0453a'; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,0.16)';
      // a rough map silhouette
      c.beginPath();
      if (face === 'europe') { c.ellipse(170, 230, 90, 70, 0.3, 0, TAU); c.ellipse(300, 200, 110, 80, -0.2, 0, TAU); c.ellipse(250, 300, 60, 40, 0.4, 0, TAU); }
      else { c.ellipse(220, 200, 170, 90, -0.15, 0, TAU); c.ellipse(330, 300, 60, 50, 0.5, 0, TAU); }
      c.fill();
      fit(c, face === 'europe' ? 'EUROPE' : 'AMERICA', w / 2, h / 2, w - 60, 112, '#ffffff');
      c.lineWidth = 10; c.strokeStyle = '#fbf6ea'; c.strokeRect(14, 14, w - 28, h - 28);
    }
  }, { aniso: 8 });
  texCache.set(k, t);
  return t;
}
// A shop standee: a brass-trimmed frame on two feet, the deal printed on it, and a split panel under the header that
// flips over (about its horizontal axis) from EUROPE to AMERICA at tFlip. For the last line the whole board turns
// round about its vertical axis at tTurn to show its other face. h: board height (m).
export function posterStand({ h = 2.0, tFlip = Infinity, tTurn = Infinity, turnDur = 0.6 } = {}) {
  const g = new THREE.Group(), w = h * 0.66;
  const turn = new THREE.Group();
  turn.position.y = 0.25 + h / 2;
  g.add(turn);
  const face = (tex, z, ry) => { const m = M(new THREE.PlaneGeometry(w, h), paint('#ffffff', { map: tex, roughness: 0.34, clearcoatRoughness: 0.12 }), { at: [0, 0, z], rot: [0, ry, 0], cast: false }); return m; };
  turn.add(M(rbox(w + 0.08, h + 0.08, 0.05, 0.02), matte('#1c1b22', 0.6)));
  turn.add(face(posterTex('deal'), 0.027, 0), face(posterTex('flip'), -0.027, Math.PI));
  for (const s of [-1, 1]) {
    turn.add(M(rbox(0.035, h + 0.12, 0.07, 0.012), brass(0.22), { at: [s * (w / 2 + 0.04), 0, 0] }));
    turn.add(M(rbox(w + 0.12, 0.035, 0.07, 0.012), brass(0.22), { at: [0, s * (h / 2 + 0.04), 0] }));
  }
  // the destination panel, half way down, in front of the board: two faces back to back on a pivot
  const pane = new THREE.Group();
  pane.position.set(0, -0.02 * h, 0.06);
  const pw = w * 0.86, ph = pw * 0.75;
  pane.add(M(new THREE.PlaneGeometry(pw, ph), paint('#ffffff', { map: posterTex('europe'), roughness: 0.3 }), { at: [0, 0, 0.012], cast: false }));
  pane.add(M(new THREE.PlaneGeometry(pw, ph), paint('#ffffff', { map: posterTex('america'), roughness: 0.3 }), { at: [0, 0, -0.012], rot: [Math.PI, 0, 0], cast: false }));
  pane.add(M(rbox(pw + 0.04, ph + 0.04, 0.02, 0.008), steel(0.3)));
  for (const s of [-1, 1]) pane.add(M(cyl(0.025, 0.06, 12), brass(0.2), { at: [s * (pw / 2 + 0.03), 0, 0], rot: [0, 0, Math.PI / 2] }));
  turn.add(pane);
  // feet and a back strut
  for (const s of [-1, 1]) g.add(M(rbox(0.12, 0.05, 0.6, 0.02), matte('#1c1b22', 0.6), { at: [s * w * 0.36, 0.025, 0] }), M(cyl(0.02, 0.24, 8), steel(), { at: [s * w * 0.36, 0.14, 0] }));
  const flipAt = (t) => !Number.isFinite(tFlip) ? 0 : Math.PI * smooth(seg(t, tFlip, tFlip + 0.45)) + (t > tFlip + 0.45 ? 0.12 * Math.sin((t - tFlip - 0.45) * 14) * Math.exp(-(t - tFlip - 0.45) * 6) : 0);
  return {
    g, w, h, pane,
    update(t) {
      pane.rotation.x = flipAt(t);
      pane.visible = t < tTurn + 0.05; // the destination panel is on the deal side only; it is behind the board once it turns
      turn.rotation.y = Number.isFinite(tTurn) ? Math.PI * smooth(seg(t, tTurn, tTurn + turnDur)) : 0;
    },
  };
}

// ---- a jet airliner, nose toward +x, about 30 m long at scale 1 ---------------------------------
export function airliner({ body = '#f4f1ea', tail = NAVY, stripe = RED } = {}) {
  const g = new THREE.Group();
  const skin = paint(body, { roughness: 0.22 }), tailP = paint(tail), str = paint(stripe), dark = matte('#22222a', 0.5), metalM = steel(0.25);
  const L = 30, R = 1.9;
  const prof = [[0.001, -L / 2], [0.7, -L / 2 + 0.6], [1.3, -L / 2 + 3], [R, -L / 2 + 7.5], [R, L / 2 - 6], [1.6, L / 2 - 2.6], [0.95, L / 2 - 0.9], [0.001, L / 2]];
  const hull = M(lathe(prof, 36), skin, { rot: [0, 0, -Math.PI / 2] });
  g.add(hull);
  // cheat line and window row
  const winTex = canvasTex(1024, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#26303e'; for (let x = 20; x < w - 20; x += 22) { c.beginPath(); c.roundRect(x, 18, 12, 26, 6); c.fill(); } });
  for (const s of [-1, 1]) {
    g.add(M(new THREE.PlaneGeometry(L - 10, 0.5), new THREE.MeshStandardMaterial({ map: winTex, transparent: true, roughness: 0.3 }), { at: [0.5, 0.55, s * (R + 0.01)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
    g.add(M(new THREE.PlaneGeometry(L - 8, 0.22), str, { at: [0.3, 0.05, s * (R + 0.012)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
    g.add(M(rbox(0.9, 1.7, 0.02, 0.1), matte('#d9d4ca', 0.5), { at: [L / 2 - 6.5, 0.15, s * (R + 0.015)] })); // door
  }
  g.add(M(new THREE.SphereGeometry(0.5, 12, 8, 0, TAU, 0, Math.PI / 2), dark, { at: [L / 2 - 1.6, 0.75, 0], scale: [1.1, 0.45, 1.6] })); // cockpit glass
  // wings, swept, with engines on pylons
  const wingShape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-5.5, 13), new THREE.Vector2(-7.4, 13), new THREE.Vector2(-5.2, 0)].map((v) => v));
  for (const s of [-1, 1]) {
    const wg = new THREE.ExtrudeGeometry(wingShape, { depth: 0.28, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 });
    wg.rotateX(Math.PI / 2);
    if (s < 0) wg.scale(1, 1, -1);
    g.add(M(wg, skin, { at: [3, -0.9, 0] }));
    const ex = 3 - 2.3, ez = s * 5.2;
    g.add(M(lathe([[0.001, -1.6], [0.8, -1.5], [0.85, 0.6], [0.6, 1.6], [0.001, 1.6]], 24), paint('#d8d6d0'), { at: [ex, -1.7, ez], rot: [0, 0, -Math.PI / 2] }));
    g.add(M(new THREE.CircleGeometry(0.72, 24), dark, { at: [ex + 1.52, -1.7, ez], rot: [0, Math.PI / 2, 0], cast: false })); // intake
    g.add(M(new THREE.TorusGeometry(0.78, 0.06, 8, 24), metalM, { at: [ex + 1.53, -1.7, ez], rot: [0, Math.PI / 2, 0] }));
    g.add(M(rbox(1.6, 0.7, 0.2, 0.08), skin, { at: [ex + 0.2, -1.15, ez] })); // pylon
    // tailplane
    const tp = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-2.2, 5), new THREE.Vector2(-3.4, 5), new THREE.Vector2(-3, 0)]), { depth: 0.16, bevelEnabled: false });
    tp.rotateX(Math.PI / 2);
    if (s < 0) tp.scale(1, 1, -1);
    g.add(M(tp, skin, { at: [-L / 2 + 4.6, 0.4, 0] }));
  }
  // fin with the tail colour and a gold star (no airline is named)
  const fin = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-4.6, 6.4), new THREE.Vector2(-6.2, 6.4), new THREE.Vector2(-5.6, 0)]), { depth: 0.3, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 });
  g.add(M(fin, tailP, { at: [-L / 2 + 6.2, 1.2, -0.15] }));
  const star = canvasTex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = GOLDY; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 22 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.fill(); });
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(2, 2), new THREE.MeshStandardMaterial({ map: star, transparent: true, roughness: 0.3 }), { at: [-L / 2 + 3.3, 4.6, s * 0.21], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  // gear
  for (const [x, z] of [[L / 2 - 4, 0], [1.6, 1.4], [1.6, -1.4]]) {
    g.add(M(cyl(0.12, 1.6, 8), metalM, { at: [x, -2.2, z] }));
    g.add(M(cyl(0.45, 0.35, 18), dark, { at: [x, -3.0, z], rot: [Math.PI / 2, 0, 0] }));
  }
  g.userData.groundY = -3.45;
  return g;
}

// ---- paper: envelopes and claim forms --------------------------------------------------------
export function envelopeTex(seed = 1) {
  const k = 'env' + (seed % 4);
  if (!texCache.has(k)) texCache.set(k, canvasTex(256, 160, (c, w, h) => {
    const r = rng(seed % 4 + 3);
    c.fillStyle = ['#f3ecd8', '#e9dcc0', '#f6f1e6', '#e4d8c4'][seed % 4]; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(60,50,40,0.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(w / 2, h * 0.55); c.lineTo(w, 0); c.stroke();
    c.fillStyle = '#c8323a'; c.fillRect(w - 52, 12, 36, 42); // stamp
    c.fillStyle = 'rgba(42,36,48,0.6)';
    for (let i = 0; i < 3; i++) c.fillRect(70, 84 + i * 20, 90 + r() * 60, 7);
  }));
  return texCache.get(k);
}
export function formTex() {
  if (!texCache.has('form')) texCache.set('form', canvasTex(256, 360, (c, w, h) => {
    c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h);
    c.fillStyle = NAVY; c.fillRect(0, 0, w, 64);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    fit(c, 'FREE FLIGHTS', w / 2, 24, w - 30, 28, '#fbf6ea');
    fit(c, 'CLAIM FORM', w / 2, 50, w - 30, 20, GOLDY);
    c.strokeStyle = 'rgba(42,36,48,0.6)'; c.lineWidth = 2;
    for (let i = 0; i < 7; i++) { c.strokeRect(20, 86 + i * 36, 22, 22); c.fillStyle = 'rgba(42,36,48,0.45)'; c.fillRect(54, 94 + i * 36, 120 + ((i * 37) % 60), 7); }
    c.strokeStyle = '#2f7d4a'; c.lineWidth = 5;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(23, 98 + i * 36); c.lineTo(30, 105 + i * 36); c.lineTo(41, 89 + i * 36); c.stroke(); }
  }));
  return texCache.get('form');
}
// a letter lying flat, about 0.24 x 0.15
export function envelope(seed = 1, s = 1) {
  return M(new THREE.BoxGeometry(0.24 * s, 0.004, 0.15 * s), [matte('#e9e0cc'), matte('#e9e0cc'), mapped(envelopeTex(seed), 0.8), matte('#e2d8c2'), matte('#e9e0cc'), matte('#e9e0cc')]);
}

// ---- a union flag, drawn ------------------------------------------------------------------------
export function unionFlagTex() {
  if (!texCache.has('uf')) texCache.set('uf', canvasTex(600, 300, (c, w, h) => {
    c.fillStyle = '#1f3a7a'; c.fillRect(0, 0, w, h);
    const diag = (lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h); c.moveTo(w, 0); c.lineTo(0, h); c.stroke(); };
    diag(60, '#ffffff'); diag(20, '#c8323a');
    c.fillStyle = '#ffffff'; c.fillRect(w / 2 - 50, 0, 100, h); c.fillRect(0, h / 2 - 50, w, 100);
    c.fillStyle = '#c8323a'; c.fillRect(w / 2 - 30, 0, 60, h); c.fillRect(0, h / 2 - 30, w, 60);
  }));
  return texCache.get('uf');
}

// ---- carrying, as a pure function of t ---------------------------------------------------------
// Put obj at a point in front of an actor while it carries it: spans = [[from, to, [x, y, z] in the actor's space]].
// Outside the spans obj is wherever `rest(t)` says (a position and yaw in the place's space).
const _v = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
export function follow(role, obj, spans, rest) {
  return (t) => {
    for (const [a, b, p] of spans) {
      if (t >= a && t < b) {
        const r = role.rootAt(t);
        _v.set(p[0], p[1], p[2]).applyAxisAngle(_Y, r.yaw);
        obj.position.set(r.x + _v.x, r.y + _v.y, r.z + _v.z);
        obj.rotation.set(0, r.yaw + (p[3] || 0), 0);
        return;
      }
    }
    const [pos, yaw = 0] = rest(t);
    obj.position.set(...pos);
    obj.rotation.set(0, yaw, 0);
  };
}
export { G, at };
