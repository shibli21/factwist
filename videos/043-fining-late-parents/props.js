// 043 props: the objects, textures and people the places share.
//   people looks       TEACHER, MANAGER, GNEEZY, RUSTICHINI, PARENT_A, PARENT_B, PARENT_C, CHILD_A, CHILD_B
//   schoolClock()      the hero clock of the day-care: red case, brass bezel, numerals, three hands, pendulum box
//   setClock(c, mins, t)  put its hands at a time of day (minutes after midnight) and swing the pendulum
//   noticeTex()        the fine notice, signed by the manager; corkBoard() the board it hangs on
//   kidTable(), kidChair(), blockTower(), toyTrain(), ball(), rockingHorse(), cubbies(), toyBox(), bunting(), kidArt()
//   roomShell()        floor, back wall with door and window holes, side walls, ceiling with lights
//   dayCare()          the day-care building seen from the street (Haifa stone, sign, door, yard)
//   townModel()        ten little day-care houses on a model hillside; six of them raise a red notice flag
//   tallyBoard()       a wall board of weekly late pickups, one bar per week, for the six fined and the four other centres
//   balanceScale(), alarmClock(), heart(), priceTag()   the reveal
// Everything is built once; the places move it as a pure function of time.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, signTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const sm = (x) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const FONT = 'Poppins, "Arial Black", sans-serif';
const INKC = '#2a2430';

// ---- the people (stick figures, not likenesses) ----
export const TEACHER = { costume: { kind: 'dress', color: '#3f8a6a', print: '#f3e6c8', cardigan: '#e2a52c' }, hair: 'bun', hairColor: '#4a2e20' };
export const MANAGER = { costume: { kind: 'suit', jacket: '#3f5488', shirt: '#f3efe6', tie: '#c44140' }, hair: 'bun', hairColor: '#8a8078', glasses: true };
export const GNEEZY = { costume: { kind: 'plain', color: '#5f7fb0', button: '#e8eef6' }, hair: 'short', hairColor: '#2b2420', glasses: true };
export const RUSTICHINI = { costume: { kind: 'suit', jacket: '#7a5a3c', shirt: '#efe6d2', tie: '#2e7d4f' }, hair: 'side', hairColor: '#5a4636', moustache: true };
export const PARENT_A = { costume: { kind: 'suit', jacket: '#5a5f6c', shirt: '#eef0f4', tie: '#1981a0' }, hair: 'short', hairColor: '#3a2a20' };
export const PARENT_B = { costume: { kind: 'plain', color: '#d0683c', button: '#f6e7d0' }, hair: 'side', hairColor: '#6a3a20' };
export const PARENT_C = { costume: { kind: 'dress', color: '#8a5aa0', print: '#f6e2f0', cardigan: '#2f5d8a' }, hair: 'bun', hairColor: '#2b2024' };
export const CHILD_A = { D: 0.42, costume: { kind: 'plain', color: '#e04a3c', button: '#ffe9a8' }, hair: 'tuft', hairColor: '#4a3020', freckles: true };
export const CHILD_B = { D: 0.4, costume: { kind: 'dress', color: '#f0b83a', print: '#ffffff', cardigan: null }, hair: 'bun', hairColor: '#7a4a2a' };

// A grip `spin` that keeps a held prop upright in its holder's own frame (tilted by rx about the holder's x),
// whatever the hand socket's own orientation: cast.attach(prop, t, hand, { spin: upright(actor, [x, y, z], rx) })
const _uq = new THREE.Quaternion(), _uq2 = new THREE.Quaternion(), _ue = new THREE.Euler();
export const upright = (actor, pos, rx = 0, ry = 0) => (p) => {
  p.parent.updateWorldMatrix(true, false);
  const inv = p.parent.getWorldQuaternion(_uq2).invert();
  actor.g.getWorldQuaternion(_uq);
  p.position.set(...pos).applyQuaternion(_uq).applyQuaternion(inv);
  p.quaternion.copy(inv.multiply(_uq.multiply(new THREE.Quaternion().setFromEuler(_ue.set(rx, ry, 0)))));
};

// ---- the hero clock ----------------------------------------------------------------------------
// A schoolhouse clock: red lacquered octagon case, brass bezel and glass, a numbered face, hour/minute/second hands,
// a centre cap, a crown on top, and a long case below with a window and a swinging brass pendulum. Back at z = 0.
function faceTex() {
  return canvasTex(512, 512, (c, w) => {
    c.fillStyle = '#fbf6ea'; c.beginPath(); c.arc(256, 256, 256, 0, TAU); c.fill();
    c.strokeStyle = INKC; c.lineWidth = 6; c.beginPath(); c.arc(256, 256, 236, 0, TAU); c.stroke();
    for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, r0 = i % 5 ? 226 : 210; c.lineWidth = i % 5 ? 4 : 10; c.beginPath(); c.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); c.lineTo(256 + Math.sin(a) * 234, 256 - Math.cos(a) * 234); c.stroke(); }
    c.fillStyle = INKC; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 62px ${FONT}`;
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * TAU; c.fillText(String(i), 256 + Math.sin(a) * 168, 262 - Math.cos(a) * 168); }
    void w;
  });
}
export function schoolClock({ r = 0.34, color = '#c8323a' } = {}) {
  const g = new THREE.Group(), lac = paint(color, { roughness: 0.22 }), dark = paint('#7a1c22', { roughness: 0.3 });
  // octagon case round the dial
  const oct = new THREE.CylinderGeometry(r * 1.2, r * 1.2, 0.1, 8);
  g.add(M(oct, lac, { at: [0, 0, 0.05], rot: [Math.PI / 2, Math.PI / 8, 0] }));
  g.add(M(new THREE.TorusGeometry(r * 1.03, 0.028, 12, 48), brass(0.16), { at: [0, 0, 0.11] }));
  const face = M(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: faceTex(), roughness: 0.45 }), { at: [0, 0, 0.104], cast: false });
  g.add(face);
  const hand = (len, w, mat, z, tail = 0.18) => { const p = new THREE.Group(); p.add(M(rbox(w, len * (1 + tail), 0.008, w * 0.4, 1), mat, { at: [0, len * (0.5 - tail / 2) - len * tail / 2 + len * tail / 2, 0], cast: false })); p.add(M(new THREE.ConeGeometry(w * 0.9, w * 2.2, 4), mat, { at: [0, len * 0.98, 0], cast: false })); p.position.z = z; g.add(p); return p; };
  const hands = { h: hand(r * 0.52, 0.032, matte('#1c1a20', 0.4), 0.114), m: hand(r * 0.8, 0.022, matte('#1c1a20', 0.4), 0.12), s: hand(r * 0.86, 0.008, paint('#d8322c'), 0.126, 0.3) };
  g.add(M(cyl(0.024, 0.02, 16), brass(0.15), { at: [0, 0, 0.13], rot: [Math.PI / 2, 0, 0], cast: false }));
  const gl = M(new THREE.SphereGeometry(r, 40, 12, 0, TAU, 0, 0.42), glass('#e6f2f6', 0.14), { at: [0, 0, 0.1 - r * Math.cos(0.42)], rot: [Math.PI / 2, 0, 0], cast: false });
  gl.renderOrder = 3;
  g.add(gl);
  // crown on top
  g.add(M(rbox(r * 0.9, 0.08, 0.12, 0.02), lac, { at: [0, r * 1.18, 0.06] }));
  g.add(M(new THREE.ConeGeometry(r * 0.32, 0.12, 4), dark, { at: [0, r * 1.3, 0.06], rot: [0, Math.PI / 4, 0] }));
  g.add(M(new THREE.SphereGeometry(0.03, 12, 8), brass(0.15), { at: [0, r * 1.4, 0.06] }));
  // the long case below: side rails, a window, the pendulum
  const L = r * 2.1, y0 = -r * 1.05, y1 = y0 - L;
  g.add(M(rbox(r * 0.95, L, 0.1, 0.02), lac, { at: [0, (y0 + y1) / 2, 0.05] }));
  g.add(M(rbox(r * 0.7, L * 0.72, 0.012, 0.01), matte('#2a1418', 0.6), { at: [0, (y0 + y1) / 2 + 0.02, 0.102], cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(0.035, L, 0.04, 0.01), brass(0.2), { at: [s * r * 0.46, (y0 + y1) / 2, 0.11] }));
  g.add(M(rbox(r * 1.05, 0.06, 0.13, 0.02), dark, { at: [0, y1, 0.06] }));
  const pend = new THREE.Group();
  pend.position.set(0, y0 - 0.02, 0.11);
  pend.add(M(cyl(0.008, L * 0.62, 6), brass(0.2), { at: [0, -L * 0.31, 0], cast: false }));
  pend.add(M(cyl(0.07, 0.02, 24), brass(0.12), { at: [0, -L * 0.66, 0.005], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(pend);
  const win = M(new THREE.PlaneGeometry(r * 0.7, L * 0.72), glass('#e6f2f6', 0.12), { at: [0, (y0 + y1) / 2 + 0.02, 0.122], cast: false });
  win.renderOrder = 3;
  g.add(win);
  // brass screws at the case corners and a key hole
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.PI / 8; g.add(M(new THREE.SphereGeometry(0.012, 8, 6), brass(0.2), { at: [Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12, 0.1], cast: false })); }
  g.add(M(cyl(0.012, 0.01, 10), matte('#1c1a20', 0.4), { at: [r * 0.36, -r * 0.3, 0.106], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.userData = { hands, pend };
  return g;
}
// minutes after midnight (16 * 60 + 21 = 4:21 pm); t swings the pendulum and the second hand
export function setClock(c, mins, t) {
  const h = c.userData.hands;
  h.m.rotation.z = -((mins % 60) / 60) * TAU;
  h.h.rotation.z = -(((mins / 60) % 12) / 12) * TAU;
  h.s.rotation.z = -(Math.floor(t * 2) / 2 / 60) * TAU * 6;
  c.userData.pend.rotation.z = 0.16 * Math.sin(t * Math.PI * 1.4);
}

// ---- the notice ----------------------------------------------------------------------------------
// Our own wording of the notice in the paper (Appendix A): a fine after 16:10, signed by the manager.
export function noticeTex() {
  return canvasTex(512, 680, (c, w, h) => {
    c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c8323a'; c.fillRect(0, 0, w, 120);
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `800 84px ${FONT}`; c.fillText('NOTICE', w / 2, 64);
    c.fillStyle = INKC;
    c.font = `800 46px ${FONT}`; c.fillText('A FINE FOR', w / 2, 180); c.fillText('LATE PICKUP', w / 2, 236);
    c.fillStyle = '#c8323a'; c.font = `800 92px ${FONT}`; c.fillText('10 NIS', w / 2, 340);
    c.fillStyle = INKC; c.font = `800 44px ${FONT}`; c.fillText('AFTER 16:10', w / 2, 438);
    c.fillStyle = 'rgba(42,36,48,0.4)'; for (let i = 0; i < 3; i++) c.fillRect(70, 492 + i * 26, 372 - i * 60, 9);
    c.fillStyle = INKC; c.font = `700 34px ${FONT}`; c.fillText('THE MANAGER', w / 2, 618);
    c.strokeStyle = INKC; c.lineWidth = 4; c.beginPath(); c.moveTo(150, 586); c.bezierCurveTo(200, 556, 240, 600, 280, 570); c.bezierCurveTo(310, 556, 340, 590, 362, 578); c.stroke();
  });
}
// the sheet itself, held props get the ink line; faces +z, centre at 0
export function notice(w = 0.3) {
  const g = new THREE.Group();
  g.add(M(new THREE.PlaneGeometry(w, w * 1.33), new THREE.MeshStandardMaterial({ map: noticeTex(), roughness: 0.75, side: THREE.DoubleSide }), { cast: true }));
  g.add(at(F.pin('#c8323a'), 0, w * 0.6, 0.0));
  return g;
}
function kidDrawing(seed) {
  return (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, w, h);
    c.lineCap = 'round'; c.lineWidth = 10;
    c.fillStyle = '#f6c35a'; c.beginPath(); c.arc(w * 0.78, h * 0.22, w * 0.11, 0, TAU); c.fill();
    c.strokeStyle = '#6aa652'; c.beginPath(); c.moveTo(0, h * 0.86); c.lineTo(w, h * 0.82); c.stroke();
    const cols = ['#e04a3c', '#2f5d8a', '#8a5aa0', '#e2622c'];
    for (let k = 0; k < 2; k++) { // stick people holding hands
      const x = w * (0.28 + k * 0.26), col = cols[Math.floor(r() * 4)];
      c.strokeStyle = col; c.lineWidth = 8;
      c.beginPath(); c.arc(x, h * 0.42, w * 0.06, 0, TAU); c.stroke();
      c.beginPath(); c.moveTo(x, h * 0.48); c.lineTo(x, h * 0.66); c.lineTo(x - w * 0.06, h * 0.8); c.moveTo(x, h * 0.66); c.lineTo(x + w * 0.06, h * 0.8); c.moveTo(x - w * 0.1, h * 0.55); c.lineTo(x + w * 0.1, h * 0.55); c.stroke();
    }
    c.strokeStyle = '#2f5d8a'; c.lineWidth = 6; c.beginPath(); c.moveTo(w * 0.1, h * 0.14); c.quadraticCurveTo(w * 0.2, h * 0.06, w * 0.3, h * 0.14); c.stroke();
  };
}
export const kidArt = (w, h, seed, frame = '#f0b83a') => F.framed(w, h, kidDrawing(seed), { frame, seed });
export const kidPainting = (w, h, seed) => F.card(canvasTex(256, Math.round((256 * h) / w), kidDrawing(seed)), w, h);
// A cork board with a wooden frame, a lunch menu, two drawings and coloured pins. Faces +z, centre at 0.
// userData.slot = where the notice hangs (in the board's space).
export function corkBoard(w = 1.0, h = 0.7) {
  const g = new THREE.Group();
  const cork = canvasTex(256, 192, (c, W, H) => { const r = rng(5); c.fillStyle = '#c99a62'; c.fillRect(0, 0, W, H); for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${90 + r() * 60},${60 + r() * 30},30,${0.25 + r() * 0.3})`; c.fillRect(r() * W, r() * H, 1.5, 1.5); } });
  g.add(M(rbox(w, h, 0.03, 0.006), mapped(cork, 0.9), { at: [0, 0, 0.015] }));
  const fm = F.wood('#9a6a3c', 77);
  for (const s of [-1, 1]) { g.add(M(rbox(0.05, h + 0.1, 0.05, 0.012), fm, { at: [s * (w / 2 + 0.025), 0, 0.025] })); g.add(M(rbox(w + 0.1, 0.05, 0.05, 0.012), fm, { at: [0, s * (h / 2 + 0.025), 0.025] })); }
  const menu = F.card(signTex(['MENU', { t: 'SUN  MON  TUE', size: 0.4 }, { t: 'WED  THU', size: 0.4 }], { w: 256, h: 320, bg: '#e9f2fa', border: '#2f5d8a', fg: '#2f5d8a' }), 0.2, 0.25);
  g.add(at(menu, -0.34, 0.12, 0.034), at(F.pin('#2f5d8a'), -0.34, 0.24, 0.034));
  const d1 = F.card(canvasTex(256, 200, kidDrawing(3)), 0.22, 0.17); d1.rotation.z = 0.06;
  const d2 = F.card(canvasTex(256, 200, kidDrawing(8)), 0.2, 0.16); d2.rotation.z = -0.08;
  g.add(at(d1, -0.33, -0.18, 0.034), at(F.pin('#3f8a5a'), -0.33, -0.1, 0.036), at(d2, 0.36, -0.2, 0.034), at(F.pin('#f0b83a'), 0.36, -0.13, 0.036));
  const photo = F.card(canvasTex(200, 150, (c, W, H) => { c.fillStyle = '#9fc3e6'; c.fillRect(0, 0, W, H); c.fillStyle = '#6aa652'; c.fillRect(0, H * 0.65, W, H); c.fillStyle = '#f6c35a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(30 + i * 36, H * 0.55, 12, 0, TAU); c.fill(); } }), 0.16, 0.12);
  g.add(at(photo, 0.36, 0.2, 0.034), at(F.pin('#8a5aa0'), 0.36, 0.26, 0.036));
  g.userData.slot = [0.02, 0.0, 0.036];
  return g;
}

// ---- children's furniture and toys ----
const TOYC = ['#e04a3c', '#f0b83a', '#2f8fd0', '#3fae5a', '#8a5aa0', '#e2622c'];
export function kidTable({ w = 1.0, d = 0.64, h = 0.5, top = '#f0b83a' } = {}) {
  const g = new THREE.Group();
  g.add(M(rbox(w, 0.05, d, 0.02), paint(top), { at: [0, h - 0.025, 0] }));
  g.add(M(rbox(w + 0.02, 0.02, d + 0.02, 0.01), F.wood('#c9a06a', 33), { at: [0, h - 0.055, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(cyl(0.025, h - 0.05, 10), paint(TOYC[(x + 1 + z + 1) % 6]), { at: [x * (w / 2 - 0.07), (h - 0.05) / 2, z * (d / 2 - 0.07)] }));
  g.add(F.blob(w + 0.2, d + 0.2, { opacity: 0.3 }));
  g.userData.top = h;
  return g;
}
export function kidChair(color = '#2f8fd0', seat = 0.3) {
  const g = new THREE.Group(), m = paint(color);
  g.add(M(rbox(0.32, 0.04, 0.3, 0.015), m, { at: [0, seat, 0] }));
  g.add(M(rbox(0.32, 0.2, 0.03, 0.012), m, { at: [0, seat + 0.16, -0.14] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(cyl(0.016, seat, 8), steel(0.3), { at: [x * 0.13, seat / 2, z * 0.12] }));
  return g;
}
// building blocks: a little tower and some loose ones
export function blockTower(seed = 1, n = 5) {
  const r = rng(seed), g = new THREE.Group();
  let y = 0;
  for (let i = 0; i < n; i++) { const s = 0.07 + r() * 0.02; g.add(M(rbox(s, s, s, 0.008), paint(TOYC[Math.floor(r() * 6)]), { at: [(r() - 0.5) * 0.01, y + s / 2, (r() - 0.5) * 0.01], rot: [0, r() * 0.5, 0] })); y += s; }
  for (let i = 0; i < 4; i++) g.add(M(rbox(0.07, 0.07, 0.07, 0.008), paint(TOYC[Math.floor(r() * 6)]), { at: [0.14 + r() * 0.2, 0.035, -0.1 + r() * 0.25], rot: [0, r() * 2, 0] }));
  return g;
}
export function toyTrain(seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  for (let i = 0; i < 3; i++) {
    const car = new THREE.Group(), col = TOYC[(i * 2 + seed) % 6];
    car.add(M(rbox(0.22, 0.1, 0.12, 0.02), paint(col), { at: [0, 0.08, 0] }));
    if (i === 0) { car.add(M(rbox(0.1, 0.1, 0.12, 0.02), paint('#2f5d8a'), { at: [-0.05, 0.17, 0] }), M(cyl(0.025, 0.08, 12), paint('#1c1a20'), { at: [0.06, 0.16, 0] })); }
    for (const x of [-0.07, 0.07]) for (const z of [-0.065, 0.065]) car.add(M(cyl(0.03, 0.02, 14), paint('#1c1a20'), { at: [x, 0.03, z], rot: [Math.PI / 2, 0, 0] }));
    car.position.x = -i * 0.27; car.rotation.y = (r() - 0.5) * 0.15;
    g.add(car);
  }
  return g;
}
export const ball = (color = '#e04a3c', r = 0.1) => {
  const g = G(M(new THREE.SphereGeometry(r, 24, 16), paint(color), { at: [0, r, 0] }));
  g.add(M(new THREE.TorusGeometry(r * 1.002, r * 0.08, 6, 32), paint('#ffffff'), { at: [0, r, 0], rot: [0.4, 0, 0] }));
  return g;
};
export function rockingHorse(color = '#e2622c') {
  const g = new THREE.Group(), body = paint(color), wd = F.wood('#9a6a3c', 61);
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.7, 0.02, 6, 40, 1.2), wd, { at: [0, 0.72, s * 0.13], rot: [0, 0, -Math.PI / 2 - 0.6] }));
  g.add(M(rbox(0.6, 0.2, 0.18, 0.08), body, { at: [0, 0.48, 0] }));
  g.add(M(rbox(0.12, 0.28, 0.12, 0.05), body, { at: [0.26, 0.66, 0], rot: [0, 0, -0.4] }), M(rbox(0.24, 0.12, 0.12, 0.05), body, { at: [0.38, 0.8, 0], rot: [0, 0, -0.3] }));
  for (const x of [-0.2, 0.2]) for (const z of [-0.08, 0.08]) g.add(M(cyl(0.025, 0.32, 8), body, { at: [x, 0.26, z], rot: [0, 0, x > 0 ? 0.3 : -0.3] }));
  g.add(M(rbox(0.2, 0.04, 0.2, 0.02), paint('#2f5d8a'), { at: [-0.04, 0.6, 0] }), M(cyl(0.012, 0.2, 6), steel(0.3), { at: [0.34, 0.75, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(0.16, 0.05, 0.03, 0.01), matte('#f4ead8', 0.8), { at: [0.3, 0.86, 0], rot: [0, 0, -0.4] }));
  return g;
}
// low cubby shelves along a wall, with a bag or a box in some, coat hooks above with coats. Back at z = 0.
export function cubbies(n = 5, seed = 1) {
  const g = new THREE.Group(), r = rng(seed), wd = F.wood('#d9b98a', 52), w = 0.42, h = 0.36;
  g.add(M(rbox(n * w + 0.04, 2 * h + 0.06, 0.36, 0.015), wd, { at: [0, h + 0.03, 0.18] }));
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
    const x = (i - (n - 1) / 2) * w, y = 0.05 + j * h + h / 2;
    g.add(M(rbox(w - 0.05, h - 0.05, 0.02, 0.01), paint(TOYC[(i + j * 2) % 6], { roughness: 0.4 }), { at: [x, y, 0.025], cast: false }));
    const k = r();
    if (k < 0.45) g.add(M(rbox(0.22, 0.2, 0.18, 0.05), paint(TOYC[Math.floor(r() * 6)]), { at: [x, y - 0.06, 0.2] }));
    else if (k < 0.75) g.add(M(rbox(0.3, 0.14, 0.22, 0.02), matte('#efe6d0', 0.6), { at: [x, y - 0.09, 0.2] }));
  }
  // name tags along the top, hooks with coats and bags
  g.add(M(rbox(n * w, 0.12, 0.02, 0.006), mapped(canvasTex(512, 48, (c, W, H) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, W, H); c.fillStyle = INKC; c.font = `800 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; ['NOA', 'ADAM', 'MAYA', 'OMER', 'TAL', 'LIA'].slice(0, n).forEach((s, i) => c.fillText(s, ((i + 0.5) * W) / n, H / 2 + 2)); }), 0.7), { at: [0, 2 * h + 0.13, 0.03], cast: false }));
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * w;
    g.add(M(rbox(0.04, 0.04, 0.08, 0.01), brass(0.2), { at: [x, 1.32, 0.04] }));
    if (i % 2 === 0) g.add(M(rbox(0.26, 0.36, 0.08, 0.06), paint(TOYC[(i + 3) % 6], { roughness: 0.5 }), { at: [x, 1.12, 0.08] }));
    else g.add(M(rbox(0.2, 0.2, 0.1, 0.05), paint(TOYC[(i + 1) % 6], { roughness: 0.4 }), { at: [x, 1.18, 0.08] }), M(new THREE.TorusGeometry(0.06, 0.01, 6, 16, Math.PI), matte('#2a2430', 0.6), { at: [x, 1.29, 0.08] }));
  }
  return g;
}
export function toyBox(color = '#2f8fd0') {
  const g = new THREE.Group();
  g.add(M(rbox(0.6, 0.36, 0.4, 0.04), paint(color), { at: [0, 0.18, 0] }));
  g.add(M(rbox(0.64, 0.05, 0.44, 0.02), paint('#f0b83a'), { at: [0, 0.38, -0.12], rot: [-1.1, 0, 0] }));
  g.add(M(new THREE.SphereGeometry(0.08, 16, 10), paint('#e04a3c'), { at: [-0.12, 0.38, 0.02] }), M(rbox(0.1, 0.1, 0.1, 0.01), paint('#3fae5a'), { at: [0.12, 0.38, 0.04], rot: [0.3, 0.4, 0] }));
  g.add(M(rbox(0.07, 0.24, 0.07, 0.02), paint('#8a5aa0'), { at: [0.02, 0.44, -0.06], rot: [0.3, 0, 0.4] }));
  return g;
}
// triangle flags on a string, from a to b (y sags)
export function bunting(a, b, n = 14, sag = 0.18) {
  const g = new THREE.Group(), pts = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * Math.sin(u * Math.PI), lerp(a[2], b[2], u)]); }
  g.add(M(pipe(pts, 0.005, 6, 48), matte('#f4ead8', 0.8), { cast: false }));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - sag * Math.sin(u * Math.PI), z = lerp(a[2], b[2], u);
    const tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.07, 0, 0), new THREE.Vector3(0.07, 0, 0), new THREE.Vector3(0, -0.15, 0)]);
    tri.computeVertexNormals();
    g.add(M(tri, paint(TOYC[i % 6], { side: THREE.DoubleSide, roughness: 0.4 }), { at: [x, y, z + 0.01], cast: false }));
  }
  return g;
}
export function plant(seed = 1, s = 1, pot = '#c46a3a') {
  const p = G(M(cyl(0.2 * s, 0.36 * s, 18, 0.16 * s), paint(pot), { at: [0, 0.18 * s, 0] }), M(new THREE.TorusGeometry(0.2 * s, 0.02 * s, 6, 24), paint(pot), { at: [0, 0.36 * s, 0], rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 7; i++) p.add(M(new THREE.IcosahedronGeometry(0.2 * s, 1), new THREE.MeshStandardMaterial({ color: ['#3f7a44', '#5a9a4c', '#6aa652'][i % 3], roughness: 0.8, flatShading: true }), { at: [Math.cos(i + seed) * 0.15 * s, (0.5 + (i % 3) * 0.14) * s, Math.sin(i + seed) * 0.15 * s] }));
  return p;
}
// an alphabet frieze along a wall: coloured letter cards
export function frieze(len = 4, h = 0.22) {
  return F.card(canvasTex(1024, 64, (c, W, H) => {
    const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, W, H);
    L.forEach((s, i) => { const x = (i * W) / L.length; c.fillStyle = TOYC[i % 6]; c.fillRect(x + 3, 4, W / L.length - 6, H - 8); c.fillStyle = '#ffffff'; c.font = `800 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x + W / L.length / 2, H / 2 + 2); });
  }), len, h, { rough: 0.6 });
}

// ---- a room: floor, back wall with holes (doors and windows), side walls, skirting, ceiling with lights ----
// Open at the front (+z): every camera stands there. Returns { g, wall(x, y, obj, dz) }.
export function roomShell({ x0 = -4.5, x1 = 4.5, back = -3, front = 5, h = 3.0, wall = '#f1e3c4', dado = '#8fc0b0', floor = '#cfd8b8', floor2 = '#e6cf9a', holes = [], view = null, ceiling = '#f6efe0', seed = 1, lights = true } = {}) {
  const g = new THREE.Group();
  const tiles = canvasTex(256, 256, (c, w, hh) => {
    c.fillStyle = floor; c.fillRect(0, 0, w, hh);
    c.fillStyle = floor2; c.fillRect(0, 0, w / 2, hh / 2); c.fillRect(w / 2, hh / 2, w / 2, hh / 2);
    const r = rng(seed); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(80,80,70,${0.04 + r() * 0.06})`; c.fillRect(r() * w, r() * hh, 2 + r() * 3, 2); }
    c.strokeStyle = 'rgba(70,74,70,0.25)'; c.lineWidth = 3; c.strokeRect(0, 0, w, hh); c.strokeRect(0, 0, w / 2, hh / 2);
  }, { repeat: [(x1 - x0) / 1.2, (front - back) / 1.2] });
  g.add(M(new THREE.PlaneGeometry(x1 - x0, front - back), new THREE.MeshPhysicalMaterial({ map: tiles, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 }), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (back + front) / 2], cast: false }));
  const wm = paint(wall, { roughness: 0.75, clearcoat: 0.05 }), dm = paint(dado, { roughness: 0.6, clearcoat: 0.2 });
  const box = (a, b, y0, y1, z0, z1, m) => { if (b - a > 1e-3 && y1 - y0 > 1e-3) g.add(M(new THREE.BoxGeometry(b - a, y1 - y0, z1 - z0), m, { at: [(a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2] })); };
  const T = 0.2, hs = [...holes].sort((a, b) => a.x - b.x);
  let cx = x0 - T;
  for (const o of hs) {
    const a = o.x - o.w / 2, b = o.x + o.w / 2;
    box(cx, a, 0, h, back - T, back, wm);
    box(a, b, 0, o.y0, back - T, back, wm);
    box(a, b, o.y1, h, back - T, back, wm);
    cx = b;
  }
  box(cx, x1 + T, 0, h, back - T, back, wm);
  box(x0 - T, x0, 0, h, back, front, wm);
  box(x1, x1 + T, 0, h, back, front, wm);
  // the dado band (broken at doors), skirting and the ceiling
  let dx = x0;
  for (const o of [...hs, { x: x1 + 1, w: 0, y0: 2 }]) {
    const a = o.x - o.w / 2;
    if (o.y0 < 0.95 || o.x > x1) { if (a > dx) g.add(M(new THREE.PlaneGeometry(Math.min(a, x1) - dx, 0.95), dm, { at: [(dx + Math.min(a, x1)) / 2, 0.475, back + 0.004], cast: false })); dx = o.x + o.w / 2; }
  }
  for (const s of [x0, x1]) g.add(M(new THREE.PlaneGeometry(front - back, 0.95), dm, { at: [s + (s === x0 ? 0.004 : -0.004), 0.475, (back + front) / 2], rot: [0, s === x0 ? Math.PI / 2 : -Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(x1 - x0 + 0.4, front - back), matte(ceiling, 0.9), { rot: [Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, h, (back + front) / 2], cast: false }));
  if (lights) for (let x = x0 + 1.5; x < x1 - 0.5; x += 3) for (let z = back + 1.2; z < front - 0.5; z += 2.6) g.add(M(rbox(1.1, 0.04, 0.3, 0.01), glow('#fff8ea', 1.5), { at: [x, h - 0.02, z], cast: false }));
  for (const o of hs) {
    const ww = o.w, wh = o.y1 - o.y0, wy = (o.y0 + o.y1) / 2, fm = paint('#f6f3ea', { roughness: 0.4 });
    if (o.kind === 'window') {
      if (view) g.add(M(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: view, fog: false }), { at: [o.x, wy, back - T - 0.02], cast: false }));
      for (const ddx of [-ww / 2, 0, ww / 2]) g.add(M(rbox(0.05, wh, 0.06, 0.01), fm, { at: [o.x + ddx, wy, back - 0.05] }));
      for (const dy of [-wh / 2, wh * 0.1, wh / 2]) g.add(M(rbox(ww, 0.05, 0.06, 0.01), fm, { at: [o.x, wy + dy, back - 0.05] }));
      g.add(M(rbox(ww + 0.2, 0.05, 0.22, 0.01), fm, { at: [o.x, o.y0, back + 0.05] }));
    } else { // a door frame
      for (const s of [-1, 1]) g.add(M(rbox(0.08, wh, 0.26, 0.01), fm, { at: [o.x + s * (ww / 2 + 0.02), wh / 2, back - 0.1] }));
      g.add(M(rbox(ww + 0.12, 0.08, 0.26, 0.01), fm, { at: [o.x, o.y1 + 0.02, back - 0.1] }));
    }
  }
  const wallAt = (x, y, o, dz = 0) => { o.position.set(x, y, back + dz); g.add(o); return o; };
  return { g, wall: wallAt };
}
// what a window looks out on: a pale sky over Haifa's hillside of pale stone blocks and the bay
export function haifaView(seed = 9) {
  return canvasTex(512, 340, (c, w, h) => {
    const sk = c.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#8fc2ea'); sk.addColorStop(1, '#f1ead8'); c.fillStyle = sk; c.fillRect(0, 0, w, h);
    c.fillStyle = '#5f9ac0'; c.fillRect(0, h * 0.55, w, h * 0.12);
    const r = rng(seed);
    c.fillStyle = '#7c9a64'; c.beginPath(); c.moveTo(0, h * 0.6); c.quadraticCurveTo(w * 0.5, h * 0.45, w, h * 0.62); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    for (let i = 0; i < 30; i++) { const bw = 20 + r() * 36, bh = 18 + r() * 50, x = r() * w, y = h * 0.62 + r() * h * 0.3; c.fillStyle = ['#efe2c6', '#e6d6b4', '#f4ecdc', '#d8c8a8'][i % 4]; c.fillRect(x, y - bh, bw, bh); c.fillStyle = 'rgba(60,90,120,0.4)'; for (let yy = y - bh + 5; yy < y - 5; yy += 10) for (let xx = x + 4; xx < x + bw - 5; xx += 8) c.fillRect(xx, yy, 4, 5); }
    for (let i = 0; i < 10; i++) { c.fillStyle = ['#5f8a4c', '#4e7a40'][i % 2]; c.beginPath(); c.arc(r() * w, h - 8 - r() * 30, 14 + r() * 12, 0, TAU); c.fill(); }
  });
}
export function calendar(top, big, { hi = '#c44140' } = {}) {
  return F.card(canvasTex(256, 320, (c, w, h) => {
    c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h);
    c.fillStyle = hi; c.fillRect(0, 0, w, 96);
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = `800 40px ${FONT}`; c.fillText(top, w / 2, 50); c.font = `800 30px ${FONT}`; c.fillText(big, w / 2, 86);
    c.fillStyle = '#2a2430';
    for (let i = 0; i < 31; i++) c.fillRect(22 + (i % 7) * 31, 116 + Math.floor(i / 7) * 38, 20, 14);
  }), 0.36, 0.45, { rough: 0.8 });
}
// a beige 1990s computer: monitor with a lit screen, keyboard, the box under it
export function computer(screen = '#3f7fb0') {
  const g = new THREE.Group(), beige = paint('#e6dcc4', { roughness: 0.4 });
  g.add(M(rbox(0.46, 0.4, 0.42, 0.04), beige, { at: [0, 0.32, -0.04] }), M(rbox(0.3, 0.1, 0.25, 0.03), beige, { at: [0, 0.05, -0.04] }));
  g.add(M(new THREE.PlaneGeometry(0.34, 0.27), new THREE.MeshStandardMaterial({ color: '#000000', emissive: screen, emissiveIntensity: 0.9, emissiveMap: canvasTex(128, 100, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#9ab8d6'; for (let i = 0; i < 8; i++) c.fillRect(8, 8 + i * 11, 30 + ((i * 37) % 80), 6); }), roughness: 0.3 }), { at: [0, 0.33, 0.175], cast: false }));
  g.add(M(rbox(0.46, 0.025, 0.16, 0.01), beige, { at: [0, 0.012, 0.32] }));
  for (let i = 0; i < 14; i++) g.add(M(rbox(0.024, 0.008, 0.024, 0.003), matte('#cfc6b0', 0.5), { at: [-0.18 + i * 0.028, 0.028, 0.3], cast: false }));
  g.add(M(rbox(0.06, 0.02, 0.1, 0.01), beige, { at: [0.32, 0.01, 0.3] }));
  return g;
}

// ---- the day-care seen from the street ----------------------------------------------------------
// A one-storey house of pale Haifa stone: rusticated block texture, a flat roof with a railing, a front door with a
// canopy, a painted sign, two big windows with green shutters, a fenced yard with a slide and a sandpit, a little clock
// over the door. Front at z = 0 (facing +z), centred on x = 0. userData: { door, clock, doorSign, window }.
function stoneTex(seed = 3) {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(seed); c.fillStyle = '#e8dcbf'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 42) for (let x = (y / 42) % 2 ? -40 : 0; x < w; x += 80) {
      c.fillStyle = `hsl(${38 + r() * 8},${30 + r() * 12}%,${80 + r() * 8}%)`; c.fillRect(x + 3, y + 3, 74, 36);
      c.fillStyle = 'rgba(120,96,60,0.12)'; for (let k = 0; k < 6; k++) c.fillRect(x + 5 + r() * 66, y + 5 + r() * 30, 3, 2);
    }
  }, { repeat: [3, 1.2] });
}
export function dayCare() {
  const g = new THREE.Group(), W = 9, H = 3.4, D = 6;
  const stone = mapped(stoneTex(), 0.8), trim = paint('#f6f1e4', { roughness: 0.4 }), shut = paint('#3f8a6a', { roughness: 0.35 });
  const DOOR = { x: -1.2, w: 1.1, h: 2.25 }, WIN = [{ x: 1.5, w: 2.2, y0: 0.6, y1: 2.3 }, { x: -3.4, w: 1.6, y0: 0.95, y1: 2.35 }], WY = [0.95, 2.35];
  // the front wall, with holes for the door and two windows
  const box = (a, b, y0, y1, z0, z1, m) => { if (b - a > 1e-3 && y1 - y0 > 1e-3) g.add(M(new THREE.BoxGeometry(b - a, y1 - y0, z1 - z0), m, { at: [(a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2] })); };
  const holes = [{ x: DOOR.x, w: DOOR.w, y0: 0, y1: DOOR.h }, ...WIN.map((o) => ({ x: o.x, w: o.w, y0: o.y0, y1: o.y1 }))].sort((a, b) => a.x - b.x);
  let cx = -W / 2;
  for (const o of holes) { box(cx, o.x - o.w / 2, 0, H, -0.3, 0, stone); box(o.x - o.w / 2, o.x + o.w / 2, 0, o.y0, -0.3, 0, stone); box(o.x - o.w / 2, o.x + o.w / 2, o.y1, H, -0.3, 0, stone); cx = o.x + o.w / 2; }
  box(cx, W / 2, 0, H, -0.3, 0, stone);
  box(-W / 2, -W / 2 + 0.3, 0, H, -D, -0.3, stone); box(W / 2 - 0.3, W / 2, 0, H, -D, -0.3, stone); box(-W / 2, W / 2, 0, H, -D, -D + 0.3, stone);
  // roof slab, cornice and a railing
  g.add(M(rbox(W + 0.3, 0.22, D + 0.3, 0.03), trim, { at: [0, H + 0.11, -D / 2] }));
  g.add(M(rbox(W + 0.4, 0.08, 0.12, 0.02), paint('#d9cba8'), { at: [0, H - 0.1, 0.06] }));
  for (let i = 0; i <= 18; i++) g.add(M(cyl(0.02, 0.6, 6), steel(0.3), { at: [-W / 2 + (i * W) / 18, H + 0.52, 0.05] }));
  g.add(M(cyl(0.025, W, 8), steel(0.3), { at: [0, H + 0.82, 0.05], rot: [0, 0, Math.PI / 2] }));
  g.add(M(rbox(0.9, 0.6, 0.6, 0.05), paint('#e6e2d8'), { at: [3.0, H + 0.52, -2.0] }), M(cyl(0.3, 0.9, 16), paint('#efeee8'), { at: [-2.6, H + 0.67, -3.4] })); // water heater and tank
  // the door: frame, a glossy blue door with a window and a brass handle, a canopy, a step, the opening-hours sign
  for (const s of [-1, 1]) g.add(M(rbox(0.1, DOOR.h + 0.1, 0.36, 0.02), trim, { at: [DOOR.x + s * (DOOR.w / 2 + 0.05), DOOR.h / 2, -0.12] }));
  g.add(M(rbox(DOOR.w + 0.3, 0.12, 0.36, 0.02), trim, { at: [DOOR.x, DOOR.h + 0.06, -0.12] }));
  const door = new THREE.Group();
  door.position.set(DOOR.x - DOOR.w / 2, 0, -0.2);
  door.add(M(rbox(DOOR.w, DOOR.h, 0.06, 0.02), paint('#2f6fb0'), { at: [DOOR.w / 2, DOOR.h / 2, 0] }));
  door.add(M(rbox(DOOR.w * 0.6, 0.6, 0.02, 0.01), glass('#d6ecf6', 0.35), { at: [DOOR.w / 2, 1.6, 0.035], cast: false }));
  for (const y of [0.4, 0.9]) door.add(M(rbox(DOOR.w * 0.7, 0.36, 0.02, 0.02), paint('#2a62a0'), { at: [DOOR.w / 2, y, 0.035] }));
  door.add(M(new THREE.SphereGeometry(0.04, 12, 8), brass(0.15), { at: [DOOR.w - 0.12, 1.0, 0.07] }), M(rbox(0.04, 0.16, 0.02, 0.01), brass(0.2), { at: [DOOR.w - 0.12, 1.0, 0.04] }));
  const doorSign = F.card(signTex(['OPEN', { t: '7:30 - 16:00', size: 0.8 }], { w: 384, h: 220, bg: '#fbf6ea', border: '#c8323a', fg: '#2a2430' }), 0.42, 0.24);
  doorSign.position.set(DOOR.w / 2, 1.18, 0.07);
  door.add(doorSign);
  g.add(door);
  const canopy = paint('#c8323a', { roughness: 0.3 });
  g.add(M(rbox(DOOR.w + 0.8, 0.06, 0.9, 0.02), canopy, { at: [DOOR.x, DOOR.h + 0.3, 0.4], rot: [0.16, 0, 0] }));
  for (const s of [-1, 1]) g.add(M(pipe([[DOOR.x + s * (DOOR.w / 2 + 0.3), DOOR.h + 0.5, -0.02], [DOOR.x + s * (DOOR.w / 2 + 0.3), DOOR.h + 0.28, 0.8]], 0.015, 6, 4), steel(0.3)));
  g.add(M(rbox(DOOR.w + 0.6, 0.12, 0.5, 0.02), paint('#cfc6b2', { roughness: 0.6 }), { at: [DOOR.x, 0.06, 0.25] }));
  // the clock over the door
  const clock = schoolClock({ r: 0.2, color: '#2f6fb0' });
  clock.scale.setScalar(0.8);
  clock.position.set(DOOR.x + 1.15, 2.55, 0.02);
  g.add(clock);
  // the sign: painted letters with a sun and stick children
  const sign = F.card(canvasTex(1024, 256, (c, w, h) => {
    c.fillStyle = '#fbf6ea'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 40); c.fill();
    c.lineWidth = 12; c.strokeStyle = '#f0b83a'; c.stroke();
    c.fillStyle = '#f6c35a'; c.beginPath(); c.arc(120, 128, 70, 0, TAU); c.fill();
    c.strokeStyle = '#f6c35a'; c.lineWidth = 10; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; c.beginPath(); c.moveTo(120 + Math.cos(a) * 82, 128 + Math.sin(a) * 82); c.lineTo(120 + Math.cos(a) * 104, 128 + Math.sin(a) * 104); c.stroke(); }
    const L = ['D', 'A', 'Y', '-', 'C', 'A', 'R', 'E'], cols = ['#e04a3c', '#2f8fd0', '#3fae5a', '#2a2430', '#8a5aa0', '#e2622c', '#e04a3c', '#2f8fd0'];
    c.font = `800 128px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'center';
    L.forEach((s, i) => { c.fillStyle = cols[i]; c.save(); c.translate(270 + i * 88, 136 + (i % 2 ? -6 : 6)); c.rotate((i % 2 ? -1 : 1) * 0.06); c.fillText(s, 0, 0); c.restore(); });
  }), 3.6, 0.9, { rough: 0.5 });
  sign.position.set(0.6, H - 0.55, 0.02);
  g.add(sign);
  // windows: white frames, glazing bars, glass, shutters, flower boxes
  const winMeshes = [];
  for (const o of WIN) {
    const ww = o.w, wh = o.y1 - o.y0, wy = (o.y0 + o.y1) / 2;
    for (const d of [-ww / 2, 0, ww / 2]) g.add(M(rbox(0.06, wh, 0.1, 0.01), trim, { at: [o.x + d, wy, -0.05] }));
    for (const d of [-wh / 2, wh / 2]) g.add(M(rbox(ww + 0.06, 0.06, 0.1, 0.01), trim, { at: [o.x, wy + d, -0.05] }));
    const gl = M(new THREE.PlaneGeometry(ww, wh), glass('#d6ecf6', o.y0 < 0.8 ? 0.07 : 0.18), { at: [o.x, wy, -0.08], cast: false });
    gl.renderOrder = 4;
    g.add(gl);
    winMeshes.push(gl);
    for (const s of [-1, 1]) { g.add(M(rbox(ww * 0.36, wh + 0.1, 0.04, 0.01), shut, { at: [o.x + s * (ww / 2 + ww * 0.19 + 0.05), wy, 0.03] })); for (let k = 0; k < 7; k++) g.add(M(rbox(ww * 0.32, 0.02, 0.03, 0.005), paint('#2f6a52'), { at: [o.x + s * (ww / 2 + ww * 0.19 + 0.05), o.y0 + 0.12 + k * (wh - 0.2) / 6, 0.06], cast: false })); }
    if (o.y0 > 0.8) {
      g.add(M(rbox(ww + 0.2, 0.2, 0.3, 0.03), paint('#b5633c'), { at: [o.x, o.y0 - 0.12, 0.15] }));
      for (let k = 0; k < 9; k++) g.add(M(new THREE.IcosahedronGeometry(0.09, 1), new THREE.MeshStandardMaterial({ color: k % 3 ? '#4f8a44' : '#e0508a', roughness: 0.7, flatShading: true }), { at: [o.x - ww / 2 + 0.05 + (k * ww) / 8.5, o.y0 + 0.02, 0.15] }));
    } else g.add(M(rbox(ww + 0.16, 0.06, 0.2, 0.02), trim, { at: [o.x, o.y0 - 0.02, 0.06] }));
  }
  // children's paper cut-outs stuck inside the big window
  for (let k = 0; k < 3; k++) { const p = F.card(canvasTex(128, 128, kidDrawing(20 + k)), 0.3, 0.3); p.position.set(WIN[0].x - 0.75 + k * 0.75, 2.08, -0.12); p.rotation.z = (k - 1) * 0.08; g.add(p); }
  g.userData = { door, clock, doorSign, window: winMeshes[0], DOOR, WIN, WY, W, H, D };
  return g;
}
// a fenced yard: a low painted fence, a slide, a sandpit with a bucket, a bench
export function yard() {
  const g = new THREE.Group();
  for (let i = 0; i < 15; i++) g.add(M(rbox(0.08, 0.8, 0.04, 0.02), paint(TOYC[i % 6], { roughness: 0.4 }), { at: [i * 0.22, 0.4, 0] }));
  for (const y of [0.25, 0.62]) g.add(M(rbox(3.2, 0.06, 0.03, 0.01), paint('#f6f1e4'), { at: [1.55, y, -0.03] }));
  const slide = new THREE.Group();
  slide.add(M(rbox(0.5, 0.04, 1.6, 0.02), paint('#f0b83a'), { at: [0, 0.75, 0.55], rot: [0.62, 0, 0] }));
  for (const s of [-1, 1]) slide.add(M(cyl(0.03, 1.5, 8), steel(0.3), { at: [s * 0.25, 0.75, -0.45] }));
  for (let k = 0; k < 5; k++) slide.add(M(cyl(0.015, 0.5, 6), steel(0.3), { at: [0, 0.25 + k * 0.28, -0.45], rot: [0, 0, Math.PI / 2] }));
  slide.add(M(rbox(0.56, 0.06, 0.4, 0.02), paint('#e04a3c'), { at: [0, 1.5, -0.3] }));
  g.add(at(slide, 1.0, 0, -1.4, 0.3));
  g.add(M(rbox(1.2, 0.18, 1.2, 0.04), F.wood('#b98a55', 4), { at: [2.4, 0.09, -1.3] }), M(new THREE.BoxGeometry(1.05, 0.04, 1.05), matte('#e6cf9a', 0.95), { at: [2.4, 0.17, -1.3], cast: false }));
  g.add(M(cyl(0.07, 0.12, 14, 0.09), paint('#2f8fd0'), { at: [2.2, 0.25, -1.2] }), M(rbox(0.1, 0.02, 0.18, 0.01), paint('#e04a3c'), { at: [2.55, 0.2, -1.4], rot: [0, 0.6, 0] }));
  return g;
}
// a palm: a leaning ringed trunk and a crown of drooping fronds
export function palm(h = 5, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), lean = (r() - 0.5) * 0.3, top = [lean * h * 0.3, h, 0];
  g.add(M(pipe([[0, 0, 0], [lean * h * 0.12, h * 0.5, 0], top], 0.13, 10, 16), mapped(canvasTex(64, 128, (c, w, hh) => { c.fillStyle = '#8a6a48'; c.fillRect(0, 0, w, hh); c.fillStyle = '#6b5136'; for (let y = 0; y < hh; y += 10) c.fillRect(0, y, w, 4); }, { repeat: [1, 6] }), 0.9)));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + r(), L = 1.6 + r() * 0.5, pts = [];
    for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push([top[0] + Math.cos(a) * L * u, top[1] + 0.3 * Math.sin(u * 2.2) - 0.9 * u * u, top[2] + Math.sin(a) * L * u]); }
    g.add(M(pipe(pts, 0.07, 4, 12), matte(i % 2 ? '#4f8a44' : '#5f9a4c', 0.8), { cast: true }));
  }
  return g;
}
// a pale stone block of flats for the hillside behind: rows of windows, balconies, a water tank on the roof
export function flats(w = 6, h = 9, d = 6, seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  const tex = canvasTex(256, 384, (c, W, H) => {
    c.fillStyle = ['#f4ecdc', '#f3d9c9', '#e9eef0', '#f2e2b0', '#d9e6da', '#efe2c6'][seed % 6]; c.fillRect(0, 0, W, H);
    for (let y = 20; y < H - 20; y += 48) for (let x = 16; x < W - 30; x += 52) { c.fillStyle = 'rgba(60,80,100,0.65)'; c.fillRect(x, y, 30, 26); c.fillStyle = r() < 0.4 ? '#3f8a6a' : '#c9b48a'; c.fillRect(x - 4, y + 28, 38, 6); }
  }, { repeat: [Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 9))] });
  g.add(M(new THREE.BoxGeometry(w, h, d), mapped(tex, 0.85), { at: [0, h / 2, 0] }));
  g.add(M(rbox(w + 0.2, 0.2, d + 0.2, 0.03), paint(['#c8623c', '#f4ecdc', '#b5633c', '#e6e2d8'][seed % 4]), { at: [0, h + 0.1, 0] }), M(cyl(0.4, 0.8, 12), paint('#efeee8'), { at: [w * 0.25, h + 0.6, 0] }));
  return g;
}

// ---- the researchers' model: ten day-care houses on a hillside board -----------------------------
// Returns { g, houses: [{ g, flag, x, z }] }. The six fined houses (index < 6) get a red notice flag on a pole,
// raised out of the roof by flagUp(i, k) (k 0..1). Board is about 1.6 x 1.1, top at y = 0.
export function townModel() {
  const g = new THREE.Group();
  const base = new THREE.PlaneGeometry(1.7, 1.15, 40, 28);
  base.rotateX(-Math.PI / 2);
  const p = base.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.06 + 0.12 * clamp01((-z + 0.3) / 0.9) + 0.02 * Math.sin(x * 6 + z * 3)); }
  base.computeVertexNormals();
  g.add(M(base, new THREE.MeshPhysicalMaterial({ color: '#8fb06a', roughness: 0.6, clearcoat: 0.4 }), { cast: false }));
  g.add(M(rbox(1.76, 0.06, 1.2, 0.02), F.wood('#6e4127', 13), { at: [0, 0.0, 0] }));
  g.add(M(new THREE.PlaneGeometry(1.7, 0.24), new THREE.MeshPhysicalMaterial({ color: '#3f8fc0', roughness: 0.1, clearcoat: 1 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.062, 0.45], cast: false })); // the bay
  // roads
  for (const z of [-0.12, 0.22]) g.add(M(new THREE.PlaneGeometry(1.6, 0.05), matte('#8a8a90', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.07 + 0.12 * clamp01((-z + 0.3) / 0.9) + 0.004, z], cast: false }));
  const spots = [[-0.62, -0.3], [-0.3, -0.38], [0.02, -0.33], [0.34, -0.4], [0.62, -0.28], [-0.52, 0.06], [-0.16, 0.02], [0.18, 0.08], [0.5, 0.04], [0.72, 0.12]];
  // shuffle so the six fined houses are spread out (the paper picked them at random)
  const fined = [0, 2, 4, 6, 7, 9];
  const order = [...fined, ...[1, 3, 5, 8]];
  const houses = order.map((k, i) => {
    const [x, z] = spots[k], y = 0.06 + 0.12 * clamp01((-z + 0.3) / 0.9);
    const h = new THREE.Group();
    h.add(M(rbox(0.13, 0.08, 0.1, 0.008), paint('#f4ecdc', { roughness: 0.4 }), { at: [0, 0.04, 0] }));
    h.add(M(rbox(0.15, 0.02, 0.12, 0.006), paint(i < 6 ? '#e04a3c' : '#2f8fd0', { roughness: 0.3 }), { at: [0, 0.09, 0] }));
    h.add(M(rbox(0.03, 0.05, 0.004, 0.002), paint('#2f6fb0'), { at: [0, 0.025, 0.052], cast: false }));
    for (const s of [-1, 1]) h.add(M(rbox(0.025, 0.022, 0.004, 0.002), matte('#5a7a9a', 0.3), { at: [s * 0.04, 0.05, 0.052], cast: false }));
    const flag = new THREE.Group();
    flag.add(M(cyl(0.004, 0.16, 6), steel(0.25), { at: [0, 0.08, 0] }));
    flag.add(M(new THREE.PlaneGeometry(0.07, 0.05), new THREE.MeshStandardMaterial({ color: '#ffffff', map: signTex(['FINE'], { w: 128, h: 96, bg: '#c8323a', fg: '#ffffff', border: null }), side: THREE.DoubleSide, roughness: 0.6 }), { at: [0.037, 0.135, 0], cast: false }));
    flag.position.set(0.03, -0.06, 0);
    flag.visible = false;
    h.add(flag);
    h.position.set(x, y, z);
    h.rotation.y = (k % 3 - 1) * 0.15;
    g.add(h);
    return { g: h, flag, x, y, z };
  });
  // a few trees and cypresses
  const r = rng(4);
  for (let i = 0; i < 16; i++) { const x = -0.8 + r() * 1.6, z = -0.5 + r() * 0.8; if (spots.some(([a, b]) => Math.hypot(a - x, b - z) < 0.11)) continue; const y = 0.06 + 0.12 * clamp01((-z + 0.3) / 0.9); g.add(M(new THREE.ConeGeometry(0.025, 0.1, 8), matte(i % 2 ? '#3f6a34' : '#4f7a3c', 0.8), { at: [x, y + 0.05, z] })); }
  const flagUp = (i, k) => { const f = houses[i].flag; f.visible = k > 0.001; f.position.y = -0.06 + 0.1 * sm(k); };
  return { g, houses, flagUp };
}

// ---- the tally board ------------------------------------------------------------------------------
// Late pickups per week, drawn the way the paper's Figure 1 runs (no numbers on it): 20 weeks, the fine from week 5
// to 16. Top chart: the six centres with the fine (red bars); bottom: the four without (blue). Faces +z, centre at 0.
// The bars are glossy blocks that grow from their base: grow(row, week, k).
export const WEEKS = 20;
export const FINE_ROW = [8, 7, 9, 8, 10, 13, 15, 17, 18, 17, 19, 18, 18, 19, 18, 19, 18, 19, 18, 19];
export const CTRL_ROW = [9, 8, 8, 9, 8, 9, 8, 8, 9, 8, 9, 8, 8, 9, 8, 8, 9, 8, 9, 8];
export function tallyBoard() {
  const g = new THREE.Group(), BW = 2.8, BH = 2.2;
  const X0 = -1.08, PITCH = 0.112, ROWS = [{ y: 0.05, data: FINE_ROW, color: '#d8322c' }, { y: -0.95, data: CTRL_ROW, color: '#2f7fd0' }], MAXH = 0.62, UNIT = MAXH / 20;
  g.add(M(rbox(BW + 0.12, BH + 0.12, 0.05, 0.02), F.wood('#6e4127', 21), { at: [0, 0, 0.0] }));
  g.add(M(new THREE.PlaneGeometry(BW, BH), new THREE.MeshStandardMaterial({ map: canvasTex(1120, 880, (c, w, h) => {
    c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, w, h);
    const px = (x) => ((x + BW / 2) / BW) * w, py = (y) => ((BH / 2 - y) / BH) * h;
    for (const [ri, R] of ROWS.entries()) {
      // the weeks with the fine, shaded; the weeks after, hatched grey
      const xa = px(X0 + 4 * PITCH - PITCH / 2), xb = px(X0 + 16 * PITCH - PITCH / 2), xc = px(X0 + 20 * PITCH - PITCH / 2);
      c.fillStyle = ri ? 'rgba(47,127,208,0.08)' : 'rgba(216,50,44,0.12)'; c.fillRect(xa, py(R.y + MAXH + 0.08), xb - xa, py(R.y) - py(R.y + MAXH + 0.08));
      c.fillStyle = 'rgba(42,36,48,0.06)'; c.fillRect(xb, py(R.y + MAXH + 0.08), xc - xb, py(R.y) - py(R.y + MAXH + 0.08));
      c.strokeStyle = INKC; c.lineWidth = 4; c.beginPath(); c.moveTo(px(X0 - 0.1), py(R.y)); c.lineTo(px(X0 + 20 * PITCH), py(R.y)); c.moveTo(px(X0 - 0.1), py(R.y)); c.lineTo(px(X0 - 0.1), py(R.y + MAXH + 0.08)); c.stroke();
      c.fillStyle = INKC; c.font = `800 20px ${FONT}`; c.textAlign = 'center';
      for (let k = 0; k < WEEKS; k++) c.fillText(String(k + 1), px(X0 + k * PITCH), py(R.y - 0.06));
      c.textAlign = 'left'; c.font = `800 34px ${FONT}`; c.fillStyle = R.color;
      c.fillText(ri ? '4 CENTRES, NO FINE' : '6 CENTRES WITH THE FINE', px(X0 - 0.1), py(R.y + MAXH + 0.19));
      c.fillStyle = 'rgba(42,36,48,0.6)'; c.font = `800 22px ${FONT}`; c.textAlign = 'center';
      c.fillText('FINE ON', (xa + xb) / 2, py(R.y + MAXH + 0.05));
      c.fillText('FINE GONE', (xb + xc) / 2, py(R.y + MAXH + 0.05));
    }
    c.fillStyle = INKC; c.font = `800 40px ${FONT}`; c.textAlign = 'center'; c.fillText('LATE PICKUPS EACH WEEK', w / 2, 52);
  }), roughness: 0.7 }), { at: [0, 0, 0.027], cast: false }));
  const bars = ROWS.map((R) => R.data.map((v, k) => {
    const b = M(rbox(0.082, 1, 0.05, 0.012), paint(R.color, { roughness: 0.2 }), { cast: true });
    b.geometry = b.geometry.clone().translate(0, 0.5, 0);
    b.position.set(X0 + k * PITCH, R.y + 0.003, 0.055);
    b.userData.h = v * UNIT;
    b.scale.y = 0.001;
    b.visible = false;
    g.add(b);
    return b;
  }));
  // brass pins at the corners and a ledge with markers
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) g.add(at(F.pin('#d2a640'), sx * (BW / 2 - 0.04), sy * (BH / 2 - 0.04), 0.03));
  g.add(M(rbox(BW * 0.6, 0.04, 0.1, 0.01), F.wood('#6e4127', 22), { at: [0, -BH / 2 - 0.03, 0.06] }));
  for (let k = 0; k < 3; k++) g.add(M(cyl(0.012, 0.13, 8), paint(['#d8322c', '#2f7fd0', '#2a2430'][k]), { at: [-0.3 + k * 0.08, -BH / 2 + 0.0, 0.07], rot: [0, 0, Math.PI / 2] }));
  const grow = (row, k, u) => { const b = bars[row][k]; b.visible = u > 0.001; b.scale.y = Math.max(0.001, b.userData.h * sm(u)); };
  const top = (row, k) => [X0 + k * PITCH, ROWS[row].y + bars[row][k].userData.h, 0.06];
  return { g, bars, grow, top, X0, PITCH, ROWS, MAXH };
}

// ---- the reveal: a balance scale ----------------------------------------------------------------
// A glossy navy plinth with a brass ring, a brass column, a red beam with brass end caps and rivets, rods down to two
// brass pans, a pointer over a dial. setTilt(a): a > 0 lowers the left pan. userData: { beam, panL, panR, pointer }.
// Pan tops are at y = PAN_Y when level; the beam pivot is at y = PIV.
export const PIV = 3.0, ARM = 1.5, DROP = 1.6;
export function balanceScale() {
  const g = new THREE.Group(), navy = paint('#22346a', { roughness: 0.2 }), red = paint('#c8323a', { roughness: 0.18 });
  g.add(M(lathe([[0, 0], [0.9, 0], [0.9, 0.18], [0.75, 0.3], [0.3, 0.36], [0, 0.36]], 48), navy));
  g.add(M(new THREE.TorusGeometry(0.9, 0.04, 10, 64), brass(0.18), { at: [0, 0.18, 0], rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; g.add(M(cyl(0.08, 0.06, 16), brass(0.2), { at: [Math.cos(a) * 0.78, 0.0, Math.sin(a) * 0.78] })); }
  g.add(M(lathe([[0.12, 0.36], [0.09, 0.6], [0.07, PIV - 0.2], [0.11, PIV - 0.1], [0.11, PIV], [0, PIV]], 24), brass(0.15)));
  for (const y of [0.7, 1.6, 2.5]) g.add(M(new THREE.TorusGeometry(0.085, 0.02, 8, 24), brass(0.25), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  // the dial behind the pivot: an arc with ticks, the pointer hangs from the beam
  const dial = M(new THREE.CircleGeometry(0.42, 40, Math.PI * 1.2, Math.PI * 0.6), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h); c.strokeStyle = INKC; c.lineWidth = 4; for (let i = -6; i <= 6; i++) { const a = Math.PI / 2 + i * 0.08; c.beginPath(); c.moveTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80); c.lineTo(128 + Math.cos(a) * (i % 3 ? 100 : 118), 128 + Math.sin(a) * (i % 3 ? 100 : 118)); c.stroke(); } }), roughness: 0.5 }), { at: [0, PIV - 0.05, 0.12], cast: false });
  g.add(dial, M(new THREE.TorusGeometry(0.42, 0.015, 6, 40, Math.PI * 0.6), brass(0.2), { at: [0, PIV - 0.05, 0.12], rot: [0, 0, Math.PI * 1.2] }));
  const beam = new THREE.Group();
  beam.position.set(0, PIV, 0.0);
  beam.add(M(rbox(ARM * 2 + 0.2, 0.14, 0.14, 0.05), red));
  beam.add(M(new THREE.SphereGeometry(0.14, 20, 14), brass(0.15)));
  for (const s of [-1, 1]) { beam.add(M(new THREE.SphereGeometry(0.1, 16, 12), brass(0.15), { at: [s * (ARM + 0.12), 0, 0] })); for (let k = 0; k < 5; k++) beam.add(M(new THREE.SphereGeometry(0.016, 8, 6), brass(0.25), { at: [s * (0.3 + k * 0.25), 0.04, 0.072], cast: false })); }
  const pointer = M(new THREE.ConeGeometry(0.035, 0.46, 8), brass(0.15), { at: [0, -0.3, 0.13], rot: [Math.PI, 0, 0] });
  beam.add(pointer);
  g.add(beam);
  // pans hang from the beam ends; they stay level: positioned from the beam angle
  const pan = (side) => {
    const p = new THREE.Group();
    p.add(M(lathe([[0, 0], [0.62, 0.02], [0.68, 0.1], [0.66, 0.12], [0.58, 0.05], [0, 0.04]], 40), brass(0.16)));
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; p.add(M(cyl(0.012, DROP, 6), steel(0.25), { at: [Math.cos(a) * 0.3, DROP / 2, Math.sin(a) * 0.3], rot: [Math.sin(a) * 0.19, 0, -Math.cos(a) * 0.19] })); }
    p.add(M(new THREE.SphereGeometry(0.05, 12, 8), brass(0.2), { at: [0, DROP, 0] }));
    p.userData.side = side;
    g.add(p);
    return p;
  };
  const panL = pan(-1), panR = pan(1);
  const setTilt = (a) => {
    beam.rotation.z = a;
    panL.position.set(-ARM * Math.cos(a), PIV + ARM * Math.sin(a) - DROP, 0);
    panR.position.set(ARM * Math.cos(a), PIV - ARM * Math.sin(a) - DROP, 0);
  };
  setTilt(0);
  g.userData = { beam, panL, panR, pointer, setTilt };
  return g;
}
// a glossy red twin-bell alarm clock (the late minutes), about 0.6 tall
export function alarmClock() {
  const g = new THREE.Group(), red = paint('#e04a3c', { roughness: 0.18 });
  g.add(M(cyl(0.3, 0.2, 40), red, { at: [0, 0.34, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.TorusGeometry(0.3, 0.025, 10, 40), brass(0.15), { at: [0, 0.34, 0.1] }));
  g.add(M(new THREE.CircleGeometry(0.28, 40), new THREE.MeshStandardMaterial({ map: faceTex(), roughness: 0.4 }), { at: [0, 0.34, 0.101], cast: false }));
  for (const s of [-1, 1]) { g.add(M(new THREE.SphereGeometry(0.12, 18, 10, 0, TAU, 0, Math.PI / 2), brass(0.12), { at: [s * 0.2, 0.62, -0.02], rot: [0, 0, -s * 0.5] })); g.add(M(cyl(0.025, 0.14, 8), steel(0.3), { at: [s * 0.18, 0.08, 0], rot: [0, 0, s * 0.4] })); }
  g.add(M(new THREE.TorusGeometry(0.1, 0.018, 8, 20, Math.PI), steel(0.25), { at: [0, 0.66, 0] }), M(cyl(0.02, 0.06, 8), brass(0.2), { at: [0, 0.69, 0] }));
  const hands = new THREE.Group();
  hands.position.set(0, 0.34, 0.11);
  hands.add(M(rbox(0.024, 0.2, 0.008, 0.005), matte('#1c1a20', 0.4), { at: [0, 0.09, 0], cast: false }), M(rbox(0.032, 0.14, 0.008, 0.005), matte('#1c1a20', 0.4), { at: [0.05, 0.05, 0], rot: [0, 0, -2.4], cast: false }));
  g.add(hands);
  g.userData.hands = hands;
  return g;
}
// a glossy heart (the favour), about 0.8 wide, standing on y = 0
export function heart(color = '#e0508a') {
  const s = new THREE.Shape();
  s.moveTo(0, -0.38); s.bezierCurveTo(-0.1, -0.24, -0.42, -0.1, -0.42, 0.14); s.bezierCurveTo(-0.42, 0.34, -0.2, 0.42, 0, 0.24); s.bezierCurveTo(0.2, 0.42, 0.42, 0.34, 0.42, 0.14); s.bezierCurveTo(0.42, -0.1, 0.1, -0.24, 0, -0.38);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 6, curveSegments: 24 });
  geo.translate(0, 0.46, -0.1);
  const g = G(M(geo, paint(color, { roughness: 0.14 })));
  g.add(M(new THREE.TorusGeometry(0.06, 0.015, 8, 20), brass(0.15), { at: [0, 0.82, 0] }));
  return g;
}
// a price tag: a glossy card with a hole and a brass eyelet, a string up to a hook, "10 SHEKELS"
export function priceTag(text = ['10', 'SHEKELS']) {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.32, -0.42); s.lineTo(0.32, -0.42); s.lineTo(0.32, 0.22); s.lineTo(0, 0.44); s.lineTo(-0.32, 0.22); s.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0.28, 0.05, 0, TAU, true); s.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 3 });
  geo.translate(0, 0.42, -0.02);
  g.add(M(geo, paint('#f6c35a', { roughness: 0.2 })));
  const face = F.card(canvasTex(256, 300, (c, w, h) => { c.fillStyle = '#f6c35a'; c.fillRect(0, 0, w, h); c.fillStyle = INKC; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 120px ${FONT}`; c.fillText(text[0], w / 2, 120); c.font = `800 46px ${FONT}`; c.fillText(text[1], w / 2, 226); }), 0.56, 0.62, { rough: 0.3 });
  face.position.set(0, 0.3, 0.04);
  g.add(face);
  g.add(M(new THREE.TorusGeometry(0.05, 0.014, 8, 20), brass(0.15), { at: [0, 0.7, 0.04] }));
  return g;
}
export { G, M, at, rbox, cyl, lathe, pipe, F, ink };
