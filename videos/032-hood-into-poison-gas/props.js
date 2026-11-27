// 032: the video's own props. Morgan's safety hood (worn and held), the lift cage, the headframe, a miner's lantern,
// a muck car, brick and timber textures, blankets. Held and worn things carry the ink line, like the people.
// Everything is geometry and canvas textures made in code. Pure functions of t where they move.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, glass, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, plankTex, signTex } from '@kit/toy/parts.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const between = (t, a, b) => t >= a && t < b;

// ---- the safety hood ------------------------------------------------------------------
// Canvas hood over the head with a glazed window in front (so the face shows), two side tubes that join behind the neck
// into one long tube, the tail, that hangs down the back to just above the floor and ends in a flared mouth.
// It follows the 1914 patents: the hanging tube "depends behind the wearer", its mouth lower than the body.
const CANVAS = '#b9b08a', TUBE = '#3b3a36';
const canvasMat = () => mapped(canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = CANVAS; c.fillRect(0, 0, w, h);
  const r = rng(32);
  for (let i = 0; i < 1400; i++) { const v = r() > 0.5 ? 'rgba(255,245,220,0.10)' : 'rgba(90,70,40,0.10)'; c.fillStyle = v; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1); }
  c.strokeStyle = 'rgba(90,70,40,0.35)'; c.lineWidth = 2; c.setLineDash([6, 5]);
  for (const y of [64, 192]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
}), 0.82);
let _cm;
const hoodCanvas = () => (_cm ||= canvasMat());
const WA = 0.78, WT0 = 1.02, WT1 = 2.22; // window: half width round the head (rad), top and bottom (polar angle)

// the shell, in head space (R = head radius). Returns a group; ink on every outer part.
export function hoodShell(R, { lw = 0.014 } = {}) {
  const g = new THREE.Group(), r = R * 1.08, mat = hoodCanvas();
  const piece = (p0, pl, t0, tl) => { const m = M(new THREE.SphereGeometry(r, 40, 24, p0, pl, t0, tl), mat); m.material.side = THREE.DoubleSide; return ink(m, lw); };
  g.add(piece(Math.PI / 2 + WA, TAU - 2 * WA, 0, 2.62)); // back and sides
  g.add(piece(Math.PI / 2 - WA, 2 * WA, 0, WT0)); // brow
  g.add(piece(Math.PI / 2 - WA, 2 * WA, WT1, 2.62 - WT1)); // chin
  // a canvas skirt over the shoulders
  g.add(ink(M(lathe([[r * Math.sin(2.62), r * Math.cos(2.62)], [r * 0.82, -r * 1.0], [r * 1.02, -r * 1.16]], 36), mat, {}), lw));
  g.children[3].material.side = THREE.DoubleSide;
  // brass window frame round the opening, and a faint glass
  const sp = (phi, th, k = 1.012) => new THREE.Vector3(-r * k * Math.cos(phi) * Math.sin(th), r * k * Math.cos(th), r * k * Math.sin(phi) * Math.sin(th));
  const edge = [];
  const n = 14;
  for (let i = 0; i <= n; i++) edge.push(sp(Math.PI / 2 - WA + (2 * WA * i) / n, WT0));
  for (let i = 1; i <= n; i++) edge.push(sp(Math.PI / 2 + WA, WT0 + ((WT1 - WT0) * i) / n));
  for (let i = 1; i <= n; i++) edge.push(sp(Math.PI / 2 + WA - (2 * WA * i) / n, WT1));
  for (let i = 1; i < n; i++) edge.push(sp(Math.PI / 2 - WA, WT1 - ((WT1 - WT0) * i) / n));
  const ring = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge, true, 'catmullrom', 0.1), 120, R * 0.045, 8, true);
  g.add(ink(M(ring, brass(0.22)), lw * 0.6));
  const gl = M(new THREE.SphereGeometry(r * 1.004, 24, 12, Math.PI / 2 - WA, 2 * WA, WT0, WT1 - WT0), glass('#d8eef6', 0.16), { cast: false });
  g.add(gl);
  // rivets at the window corners and a stitched seam up the back
  for (const [p, th] of [[-WA, WT0], [WA, WT0], [-WA, WT1], [WA, WT1]]) g.add(M(new THREE.SphereGeometry(R * 0.06, 10, 8), brass(0.2), { at: sp(Math.PI / 2 + p, th, 1.05).toArray() }));
  // side tubes: from each side of the hood back and down to the join behind the neck
  for (const s of [-1, 1]) {
    const pts = [[s * r * 1.0, -R * 0.12, -R * 0.1], [s * r * 0.98, -R * 0.55, -R * 0.62], [s * R * 0.45, -R * 0.82, -R * 1.08], [0, -R * 0.86, -R * 1.2]];
    g.add(ink(M(pipe(pts, R * 0.11, 10, 24), matte(TUBE, 0.6)), lw * 0.7));
    g.add(ink(M(cyl(R * 0.15, R * 0.12, 14), brass(0.22), { at: pts[0], rot: [0, 0, Math.PI / 2] }), lw * 0.5));
  }
  return g;
}

// the tail, in body (pelvis) space of a standing stickman of head diameter D. low: how far below the pelvis its mouth hangs.
export function hoodTail(D = 0.6, { lw = 0.014, low = 0.56, ribs = true } = {}) {
  const g = new THREE.Group(), k = D / 0.6;
  const pts = [[0, 0.5, -0.3], [0, 0.32, -0.33], [0, 0.0, -0.34], [0, -0.3, -0.37], [0.02, -low + 0.12, -0.42], [0.03, -low + 0.05, -0.5]].map((p) => p.map((v) => v * k));
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.3);
  g.add(ink(M(new THREE.TubeGeometry(curve, 60, 0.034 * k, 10, false), matte(TUBE, 0.6)), lw * 0.7));
  if (ribs) for (let i = 1; i < 9; i++) {
    const u = i / 9.5, p = curve.getPoint(u), tg = curve.getTangent(u);
    const ring = M(new THREE.TorusGeometry(0.036 * k, 0.007 * k, 6, 16), matte('#2a2926', 0.5), { at: p.toArray() });
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg);
    g.add(ring);
  }
  // the flared mouth with a brass ring
  const end = curve.getPoint(1), dir = curve.getTangent(1);
  const mouth = new THREE.Group();
  mouth.position.copy(end);
  mouth.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  mouth.add(ink(M(lathe([[0.034 * k, 0], [0.05 * k, 0.04 * k], [0.075 * k, 0.075 * k]], 18), matte(TUBE, 0.55, { side: THREE.DoubleSide })), lw * 0.6));
  mouth.add(M(new THREE.TorusGeometry(0.075 * k, 0.01 * k, 6, 20), brass(0.22), { at: [0, 0.075 * k, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(mouth);
  g.userData.curve = curve;
  return g;
}

// put the hood on an actor (a stickman from makeStickman): the shell rides the head, the tail rides the body
export function wearHood(actor, o = {}) {
  const shell = hoodShell(actor.spec.headR, o), tail = hoodTail(actor.spec.D, o);
  actor.sockets.head.add(shell);
  actor.sockets.body.add(tail);
  return { shell, tail };
}

// a hood carried in the hand: the shell with its tail hanging below it. +y up out of the hand.
// Origin at the top of its crown; it hangs below. Held with HOOD_GRIP on an arm hanging at the side.
export function heldHood(R = 0.17) {
  const g = new THREE.Group(), sh = hoodShell(R), r = R * 1.08;
  sh.position.set(0, -r, 0);
  sh.rotation.set(0.15, 0, 0);
  g.add(sh);
  g.add(ink(M(pipe([[0, -r - R * 0.86, -R * 1.2], [0.02, -r - 0.3, -0.34], [0.05, -r - 0.42, -0.2], [0.06, -r - 0.5, -0.05]], 0.028, 10, 30), matte(TUBE, 0.6)), 0.01));
  g.add(M(new THREE.TorusGeometry(0.055, 0.01, 6, 16), brass(0.22), { at: [0.06, -r - 0.51, -0.03], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
export const HOOD_GRIP = { pos: [0, 0.02, 0], rot: [Math.PI, 0, 0] };
export const HOOD_CARRY = [0.95, -0.55, 0.2];

// ---- the lift cage ------------------------------------------------------------------------
// Origin at the middle of its floor. Open at the front (+z) with a folding gate pushed up, wire mesh on three sides,
// a crosshead with a shackle and the hoist rope, a lamp, guide shoes, a load plate.
const CAGE_RED = '#b8462c';
function meshTex() {
  return canvasTex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = '#2d2a2e'; c.lineWidth = 5;
    for (let i = -w; i < w * 2; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); c.beginPath(); c.moveTo(i, h); c.lineTo(i + h, 0); c.stroke(); }
  }, { repeat: [3, 3] });
}
let _mesh;
export function makeCage({ w = 1.9, d = 1.7, h = 2.35, lamp = true, rope = 30 } = {}) {
  const g = new THREE.Group(), red = paint(CAGE_RED, { roughness: 0.32 }), dark = iron(0.45);
  // floor: chequer plate on a steel frame
  g.add(M(rbox(w, 0.08, d, 0.02), new THREE.MeshStandardMaterial({ color: '#8a8f94', roughness: 0.42, metalness: 0.85 }), { at: [0, -0.04, 0] }));
  const chq = canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#7d8287'; c.fillRect(0, 0, W, H); c.fillStyle = '#a8adb2'; for (let x = 0; x < W; x += 16) for (let y = 0; y < H; y += 16) { c.save(); c.translate(x + 8, y + 8); c.rotate(((x + y) / 16) % 2 ? 0.7 : -0.7); c.fillRect(-5, -1.5, 10, 3); c.restore(); } }, { repeat: [6, 6] });
  g.add(M(new THREE.PlaneGeometry(w - 0.06, d - 0.06), mapped(chq, 0.4, { metalness: 0.7 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.002, 0], cast: false }));
  // corner posts, top frame, mid rails
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.09, h, 0.09, 0.015), red, { at: [x * (w / 2 - 0.045), h / 2, z * (d / 2 - 0.045)] }));
  for (const y of [h - 0.04, 1.05]) {
    for (const z of [-1, 1]) if (!(y < 2 && z > 0)) g.add(M(rbox(w, 0.08, 0.08, 0.015), red, { at: [0, y, z * (d / 2 - 0.045)] }));
    for (const x of [-1, 1]) g.add(M(rbox(0.08, 0.08, d, 0.015), red, { at: [x * (w / 2 - 0.045), y, 0] }));
  }
  // wire mesh on the back and both sides
  const mm = new THREE.MeshStandardMaterial({ map: (_mesh ||= meshTex()), transparent: true, alphaTest: 0.4, roughness: 0.5, metalness: 0.6, side: THREE.DoubleSide });
  g.add(M(new THREE.PlaneGeometry(w - 0.1, h - 0.12), mm, { at: [0, h / 2, -d / 2 + 0.05], cast: false }));
  for (const x of [-1, 1]) g.add(M(new THREE.PlaneGeometry(d - 0.1, h - 0.12), mm, { at: [x * (w / 2 - 0.05), h / 2, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  // the folding gate, pushed up under the roof at the front
  for (let i = 0; i < 3; i++) g.add(M(rbox(w - 0.12, 0.035, 0.035, 0.01), steel(0.3), { at: [0, h - 0.22 - i * 0.1, d / 2 - 0.05] }));
  // roof plate, crosshead, shackle, rope
  g.add(M(rbox(w, 0.05, d, 0.015), dark, { at: [0, h + 0.02, 0] }));
  g.add(M(rbox(0.22, 0.24, d * 0.7, 0.03), red, { at: [0, h + 0.17, 0] }));
  g.add(M(new THREE.TorusGeometry(0.09, 0.025, 8, 18), steel(0.25), { at: [0, h + 0.38, 0], rot: [0, Math.PI / 2, 0] }));
  const ropeM = M(cyl(0.022, 1, 8), steel(0.45), { at: [0, h + 0.46 + rope / 2, 0], scale: [1, rope, 1] });
  g.add(ropeM);
  // guide shoes on both sides (they run on the shaft's timber guides)
  for (const x of [-1, 1]) for (const y of [0.15, h - 0.15]) g.add(M(rbox(0.12, 0.2, 0.22, 0.02), brass(0.3), { at: [x * (w / 2 + 0.05), y, 0] }));
  // rivets on the posts
  const riv = new THREE.SphereGeometry(0.018, 8, 6), rm = steel(0.3);
  for (const x of [-1, 1]) for (const z of [-1, 1]) for (let i = 0; i < 6; i++) g.add(M(riv, rm, { at: [x * (w / 2 - 0.045), 0.25 + i * 0.38, z * (d / 2 - 0.045) + z * 0.047], cast: false }));
  // a lamp in a wire guard at the top front corner
  if (lamp) {
    g.add(M(cyl(0.07, 0.1, 12), dark, { at: [w / 2 - 0.2, h - 0.12, d / 2 - 0.12] }));
    g.add(M(new THREE.SphereGeometry(0.075, 12, 10), glow('#ffd79a', 4.5), { at: [w / 2 - 0.2, h - 0.22, d / 2 - 0.12], cast: false }));
    for (let i = 0; i < 4; i++) g.add(M(new THREE.TorusGeometry(0.09, 0.006, 4, 12), steel(0.3), { at: [w / 2 - 0.2, h - 0.22, d / 2 - 0.12], rot: [Math.PI / 2, (i * Math.PI) / 4, 0], cast: false }));
  }
  // a load plate on the back mesh
  const plate = signTex([{ t: 'SAFE LOAD' }, { t: '6 MEN' }], { w: 256, h: 160, bg: '#e9dfc4', fg: '#2a2430' });
  g.add(M(new THREE.PlaneGeometry(0.38, 0.24), mapped(plate, 0.6), { at: [0.45, 1.5, -d / 2 + 0.07], cast: false }));
  // a grab bar inside
  g.add(M(cyl(0.02, w - 0.3, 8), steel(0.25), { at: [0, 1.3, -d / 2 + 0.16], rot: [0, 0, Math.PI / 2] }));
  g.userData.rope = ropeM;
  g.userData.h = h;
  return g;
}
// set the rope so it reaches up to height top (in the cage's parent space) from the cage at height y
export function setRope(cage, y, top) {
  const r = cage.userData.rope, h = cage.userData.h, len = Math.max(0.1, top - (y + h + 0.46));
  r.scale.y = len;
  r.position.y = h + 0.46 + len / 2;
}

// ---- the headframe over the shaft: four lattice legs, a platform, the sheave wheel --------------------------
export function headframe({ span = 4.6, h = 8.2 } = {}) {
  const g = new THREE.Group(), fr = paint('#3e5a78', { roughness: 0.36 }), half = span / 2;
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    g.add(M(rbox(0.2, h, 0.2, 0.03), fr, { at: [x * half, h / 2, z * half] }));
    g.add(M(rbox(0.4, 0.2, 0.4, 0.03), iron(0.5), { at: [x * half, 0.1, z * half] })); // footing
  }
  // horizontal ties and diagonal braces on every face
  for (const y of [h * 0.33, h * 0.66, h - 0.1]) {
    for (const z of [-1, 1]) g.add(M(rbox(span, 0.12, 0.12, 0.02), fr, { at: [0, y, z * half] }));
    for (const x of [-1, 1]) g.add(M(rbox(0.12, 0.12, span, 0.02), fr, { at: [x * half, y, 0] }));
  }
  const brace = (a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = M(cyl(0.04, A.distanceTo(B), 6), steel(0.35)); m.position.addVectors(A, B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m; };
  for (const z of [-1, 1]) for (const [y0, y1] of [[h * 0.33, h * 0.66], [h * 0.66, h - 0.1]]) { g.add(brace([-half, y0, z * half], [half, y1, z * half]), brace([half, y0, z * half], [-half, y1, z * half])); }
  for (const x of [-1, 1]) for (const [y0, y1] of [[h * 0.33, h * 0.66], [h * 0.66, h - 0.1]]) { g.add(brace([x * half, y0, -half], [x * half, y1, half]), brace([x * half, y0, half], [x * half, y1, -half])); }
  // top platform with a rail
  g.add(M(rbox(span + 0.6, 0.12, span + 0.6, 0.02), mapped(plankTex('#8a6a48', 41, 8), 0.85), { at: [0, h + 0.06, 0] }));
  for (const x of [-1, 1]) g.add(M(cyl(0.03, span + 0.6, 8), steel(0.3), { at: [x * (half + 0.28), h + 0.9, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(cyl(0.03, 0.84, 8), steel(0.3), { at: [x * (half + 0.28), h + 0.5, z * (half + 0.28)] }));
  // the sheave wheel on two bearings, turning with the rope
  const sheave = new THREE.Group();
  sheave.position.set(0, h + 1.2, 0);
  const wheel = new THREE.Group();
  wheel.add(M(new THREE.TorusGeometry(0.95, 0.07, 10, 40), paint('#c4302b', { roughness: 0.3 })));
  for (let i = 0; i < 8; i++) wheel.add(M(rbox(0.05, 1.85, 0.04, 0.01), steel(0.3), { rot: [0, 0, (i * Math.PI) / 8] }));
  wheel.add(M(cyl(0.16, 0.2, 18), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  wheel.rotation.y = Math.PI / 2;
  sheave.add(wheel);
  for (const z of [-1, 1]) sheave.add(M(rbox(0.16, 1.2, 0.16, 0.02), iron(0.4), { at: [0, -0.55, z * 0.25] }));
  g.add(sheave);
  g.userData.wheel = wheel;
  g.userData.top = h + 1.2 - 0.95;
  return g;
}

// ---- small things ---------------------------------------------------------------------
// a miner's hand lantern: brass base and cap, a glowing glass globe in wire guards, a bail. +y up out of the hand.
export function lantern({ lit = true } = {}) {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.06, 0.04, 14), brass(0.25), { at: [0, -0.2, 0] }), 0.008));
  g.add(M(new THREE.SphereGeometry(0.05, 14, 10), lit ? glow('#ffcf86', 5) : glass('#e8e0c8', 0.5), { at: [0, -0.13, 0], scale: [1, 1.3, 1], cast: false }));
  for (let i = 0; i < 4; i++) g.add(M(cyl(0.004, 0.13, 4), steel(0.3), { at: [Math.cos(i * 1.57) * 0.055, -0.13, Math.sin(i * 1.57) * 0.055], cast: false }));
  g.add(ink(M(cyl(0.045, 0.04, 14, 0.06), brass(0.25), { at: [0, -0.05, 0] }), 0.008));
  g.add(M(new THREE.TorusGeometry(0.05, 0.006, 6, 16, Math.PI), steel(0.3), { at: [0, -0.02, 0] }));
  return g;
}
export const LANTERN_GRIP = { pos: [0, 0, 0], rot: [Math.PI, 0, 0] };

// a muck car on the rails: a steel tub on four wheels, a coupling, a rim of red paint
export function muckCar() {
  const g = new THREE.Group();
  g.add(M(lathe([[0.42, 0], [0.5, 0.55], [0.52, 0.6], [0, 0.6]], 4), paint('#5d6b74', { roughness: 0.45 }), { at: [0, 0.32, 0], rot: [0, Math.PI / 4, 0], scale: [1.5, 1, 1] }));
  g.add(M(new THREE.TorusGeometry(0.72, 0.03, 6, 4), paint('#c4302b'), { at: [0, 0.92, 0], rot: [Math.PI / 2, 0, Math.PI / 4], scale: [1.05, 0.72, 1] }));
  for (const x of [-0.42, 0.42]) for (const z of [-0.3, 0.3]) {
    g.add(M(cyl(0.16, 0.05, 16), iron(0.4), { at: [x, 0.16, z], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(cyl(0.05, 0.07, 10), brass(0.3), { at: [x, 0.16, z * 1.08], rot: [Math.PI / 2, 0, 0] }));
  }
  g.add(M(rbox(1.2, 0.08, 0.5, 0.02), iron(0.4), { at: [0, 0.3, 0] }));
  g.add(M(cyl(0.025, 0.3, 8), steel(0.3), { at: [0.75, 0.3, 0], rot: [0, 0, Math.PI / 2] }));
  // a heap of muck in the tub
  g.add(M(new THREE.SphereGeometry(0.5, 14, 8, 0, TAU, 0, Math.PI / 2), matte('#5a4c42', 0.95), { at: [0, 0.86, 0], scale: [1.3, 0.35, 0.85] }));
  return g;
}

export function pick() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.018, 0.9, 8), matte('#9a6a3c', 0.8), { at: [0, 0.45, 0] }), 0.008));
  g.add(ink(M(new THREE.TorusGeometry(0.28, 0.022, 6, 16, 2.2), steel(0.3), { at: [0, 0.86, 0], rot: [0, 0, Math.PI / 2 + 0.5] }), 0.008));
  return g;
}
export function shovel() {
  const g = new THREE.Group();
  g.add(M(cyl(0.018, 1.0, 8), matte('#9a6a3c', 0.8), { at: [0, 0.6, 0] }));
  g.add(M(rbox(0.24, 0.3, 0.02, 0.01), steel(0.35), { at: [0, 0.12, 0.01] }));
  g.add(M(new THREE.TorusGeometry(0.06, 0.012, 6, 12), matte('#9a6a3c', 0.8), { at: [0, 1.14, 0] }));
  return g;
}
export function bucket(color = '#5d6b74') {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [0.13, 0], [0.16, 0.28], [0.165, 0.29]], 18), paint(color, { side: THREE.DoubleSide })));
  g.add(M(new THREE.TorusGeometry(0.16, 0.006, 4, 16, Math.PI), steel(0.3), { at: [0, 0.29, 0] }));
  return g;
}
// a coil of rope
export function coil(r = 0.38, n = 5, color = '#c9a86a') {
  const g = new THREE.Group(), m = matte(color, 0.9);
  for (let i = 0; i < n; i++) g.add(M(new THREE.TorusGeometry(r - i * 0.012, 0.035, 8, 28), m, { at: [0, 0.035 + i * 0.06, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
// a lifebuoy ring
export function lifebuoy() {
  const g = new THREE.Group();
  for (let i = 0; i < 8; i++) g.add(M(new THREE.TorusGeometry(0.34, 0.085, 10, 8, TAU / 8), paint(i % 2 ? '#f1ede4' : '#d9342c'), { rot: [0, 0, (i * TAU) / 8] }));
  return g;
}
// a folded grey army blanket, or a flat one on the deck (w x d)
export function blanket(w = 1.6, d = 0.9, color = '#6f7488', seed = 1) {
  const tex = canvasTex(256, 128, (c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, H * 0.12, W, 10); c.fillRect(0, H * 0.82, W, 10);
    const r = rng(seed);
    for (let i = 0; i < 500; i++) { c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)'; c.fillRect(r() * W, r() * H, 2, 2); }
  });
  return M(rbox(w, 0.04, d, 0.02), mapped(tex, 0.95), { at: [0, 0.02, 0] });
}
// a blanket round a sitting man's shoulders (body space): open at the front so the costume still shows
export function shoulderBlanket(D = 0.6, color = '#6f7488') {
  const k = D / 0.6;
  const geo = new THREE.LatheGeometry([[0.13, 0.5], [0.22, 0.47], [0.27, 0.38], [0.29, 0.22], [0.3, 0.08]].map(([r, y]) => new THREE.Vector2(r * k, y * k)), 28, Math.PI * 0.32 + Math.PI / 2, Math.PI * 1.36);
  return ink(M(geo, matte(color, 0.92, { side: THREE.DoubleSide })), 0.012);
}
// a canvas stretcher on two poles
export function stretcher() {
  const g = new THREE.Group();
  for (const z of [-0.28, 0.28]) g.add(M(cyl(0.025, 2.3, 8), matte('#9a6a3c', 0.8), { at: [0, 0.12, z], rot: [0, 0, Math.PI / 2] }));
  g.add(M(rbox(1.8, 0.02, 0.56, 0.01), matte('#c8b98e', 0.9), { at: [0, 0.13, 0] }));
  for (const x of [-0.8, 0.8]) for (const z of [-0.28, 0.28]) g.add(M(cyl(0.02, 0.12, 6), steel(0.3), { at: [x, 0.06, z] }));
  return g;
}
// a brick lining texture (the tunnel)
export function brickTex(repeat = [1, 1], base = '#9a5a44', seed = 3) {
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#5e4a40'; c.fillRect(0, 0, w, h);
    const r = rng(seed), bh = 32, bw = 96;
    for (let row = 0; row < h / bh; row++) for (let i = -1; i < w / bw + 1; i++) {
      const x = i * bw + (row % 2) * bw / 2, y = row * bh, col = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x + 3, y + 3, bw - 6, 4);
    }
  }, { repeat });
}

// a low 1916 city skyline for the far distance: brick blocks with lit windows, a few towers and smokestacks. Faces +z.
export function skyline({ seed = 5, w = 900, n = 46, hMin = 8, hMax = 46, haze = '#9a7f8c' } = {}) {
  const g = new THREE.Group(), r = rng(seed), hz = new THREE.Color(haze);
  const tex = (base, lit, sd) => { const q = rng(sd); return canvasTex(64, 128, (c, W, H) => {
    c.fillStyle = '#' + new THREE.Color(base).lerp(hz, 0.45).getHexString(); c.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 12; j++) { c.fillStyle = q() < lit ? '#ffcf7a' : '#' + new THREE.Color('#3a3346').lerp(hz, 0.4).getHexString(); c.fillRect(6 + i * 14, 6 + j * 10, 7, 6); }
  }); };
  const cols = ['#8a5a4a', '#7a6a5a', '#6a5a62', '#9a7a5a', '#5e5a6a'];
  for (let i = 0; i < n; i++) {
    const bw = 10 + r() * 22, bh = hMin + Math.pow(r(), 2.2) * (hMax - hMin), x = -w / 2 + (i + r() * 0.6) * (w / n);
    const m = new THREE.MeshStandardMaterial({ map: tex(cols[i % 5], 0.35, seed * 100 + i), roughness: 0.9, emissive: '#ffffff', emissiveIntensity: 0.0 });
    m.map.repeat.set(Math.max(1, Math.round(bw / 8)), Math.max(1, Math.round(bh / 12)));
    m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping;
    g.add(M(new THREE.BoxGeometry(bw, bh, 10), m, { at: [x, bh / 2, -r() * 30], cast: false }));
    if (r() < 0.18) g.add(M(cyl(1.2, bh + 14, 10, 0.9), matte('#6a4a44', 0.9), { at: [x + bw * 0.3, (bh + 14) / 2, -r() * 30 + 4], cast: false }));
  }
  return g;
}
