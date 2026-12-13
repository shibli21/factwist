// 051's own kit (the Ricks rebuild, 2026-12-05): the cast's looks, the colour worlds, the props that carry the facts
// (the gun slate, the sea chest and log, the SPEEDY name board, the surgeon's chest), the soot, the boarding ladder and
// the far-off stand-in sailors. Every place imports from here so Cochrane, the doctor and the crews look the same
// everywhere. The ships themselves are in ships.js, the sea and the coast in seaset.js.
import * as THREE from 'three';
import { paint, matte, mapped, brass, metal, glow, canvasTex, charMat, ink } from '@kit/toy/mat.js';
import { M, G, rbox, cyl, rng, signTex, plankTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { rampGround } from '@kit/actor/ground.js';
import { SP } from './ships.js';

export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const inked = (m, w = 0.012) => { ink(m, w); return m; };

// ---- the colour worlds (each place picks one per shot and turns its sun with sunAt) ----
// golden morning off the coast: a warm low sun, peach horizon, deep blue sky
export const MORNING = { ...MOOD.R_DAY, sun: '#ffcf8e', sunI: 2.9, top: '#2f66d6', hor: '#ffdcae', haze: '#f4dcc0', hazeD: 0.0018, charTint: '#fff3de', sat: 1.34, bloom: 0.95 };
// the hot noon of the fight: a hard white sun, saturated cobalt sky and sea
export const NOON = { ...MOOD.R_DAY, sun: '#fff2d0', sunI: 2.8, top: '#245cd8', hor: '#a6d6fa', sat: 1.36 };
// the smoky afternoon of the boarding: warm amber haze from the guns' smoke
export const SMOKY = { ...MOOD.R_DAY, sun: '#ffd49a', sunI: 2.6, top: '#4a6cc0', hor: '#f0c8a2', haze: '#d8bba0', hazeD: 0.004, charTint: '#fff0dc', sat: 1.34, bloom: 0.95 };
// the cool blue reveal stage
export const REVEAL = { ...MOOD.R_COLD, sun: '#eaf4ff', sunI: 2.0, top: '#1f4fa8', hor: '#9fd2f4', haze: '#a8d0ee', hazeD: 0.004, sat: 1.32, bloom: 0.95 };
export { sunAt };

// ---- the cast ----
const NAVY = '#1c2a62';
export const COCHRANE = { costume: { kind: 'uniform', cloth: NAVY, shirt: '#f4efe2', tie: '#f4efe2', belt: '#f2c14a', ribbons: false }, hat: 'bicorne', hatOpt: { color: '#16182a', trim: '#f2c14a', cockade: '#16182a' }, hair: 'side', hairColor: '#b5482a', sideburns: true, boots: '#1a1418' };
// the ship's surgeon: a small, balding man in spectacles and a long cream apron over a blue shirt
export const DOCTOR = { D: 0.5, costume: { kind: 'overalls', denim: '#efe6cf', shirt: '#5d7fb8' }, glasses: true, hair: 'balding', hairColor: '#8a7f78', wrinkles: true, moustache: { style: 'pencil', color: '#6a5a50' }, shoes: '#2a2018' };
const TAR_LOOKS = [
  { costume: { kind: 'worker', shirt: '#f2ead2', braces: '#2a3a7a', check: '#3a5ab0' }, hat: 'flat', hatOpt: { color: '#1f2240' }, hairColor: '#4a3020' },
  { costume: { kind: 'plain', color: '#2f5fc0', button: '#f4f0e6' }, hat: 'flat', hatOpt: { color: '#e8322d' }, hairColor: '#2b2420', moustache: { style: 'walrus', color: '#2b2420' } },
  { costume: { kind: 'worker', shirt: '#ffe2a8', braces: '#8a2a2a', check: '#c8402e' }, hairColor: '#8a5a32', hair: 'curly' },
  { costume: { kind: 'plain', color: '#f4efe2', button: '#2a3a7a' }, hat: 'flat', hatOpt: { color: '#1f2240' }, hairColor: '#5a3a22', beard: 'goatee' },
  { costume: { kind: 'worker', shirt: '#bfe0f2', braces: '#1f2240', check: '#2f6ab0' }, hairColor: '#2b2420', hair: 'short', moustache: { style: 'chevron', color: '#2b2420' } },
  { costume: { kind: 'plain', color: '#d8402e', button: '#f4f0e6' }, hat: 'flat', hatOpt: { color: '#1f2240' }, hairColor: '#6a4a2a' },
  { costume: { kind: 'worker', shirt: '#e6f2d2', braces: '#3a5a2a', check: '#4a8a3a' }, hat: 'cap', hatOpt: { color: '#2a3a7a' }, hairColor: '#3a2416' },
];
export const TAR = (i) => TAR_LOOKS[i % TAR_LOOKS.length];
// the boatswain who shouts the doubt: a big walrus moustache, a red scarf
export const BOSUN = { costume: { kind: 'worker', shirt: '#f4efe2', braces: '#1f2240', check: '#2f5fc0' }, hat: 'flat', hatOpt: { color: '#1f2240' }, hair: 'short', hairColor: '#5a3a22', moustache: { style: 'walrus', color: '#5a3a22' }, scarf: '#e8322d' };
const SP_LOOKS = [
  { costume: { kind: 'worker', shirt: '#f4ead0', braces: '#c8262e', check: '#e0a020' }, hat: 'cap', hatOpt: { color: '#d8262e' }, hairColor: '#1d1614', moustache: { style: 'chevron', color: '#1d1614' } },
  { costume: { kind: 'plain', color: '#ffd65a', button: '#c8262e' }, hat: 'cap', hatOpt: { color: '#d8262e' }, hairColor: '#2b2420' },
  { costume: { kind: 'worker', shirt: '#f0e6cf', braces: '#2a3a7a', check: '#e0a020' }, hat: 'cap', hatOpt: { color: '#d8262e' }, hairColor: '#3a2a20', beard: 'full' },
  { costume: { kind: 'plain', color: '#e8743a', button: '#f4f0e6' }, hat: 'cap', hatOpt: { color: '#d8262e' }, hairColor: '#1d1614', moustache: { style: 'handlebar', color: '#1d1614' } },
  { costume: { kind: 'worker', shirt: '#fff2c8', braces: '#c8262e', check: '#c8262e' }, hat: 'cap', hatOpt: { color: '#d8262e' }, hairColor: '#4a3020' },
];
export const SPANISH = (i) => SP_LOOKS[i % SP_LOOKS.length];
export const OFFICER = { costume: { kind: 'uniform', cloth: '#1f3a8a', shirt: '#c8262e', tie: '#f2c14a', belt: '#f2c14a', ribbons: false }, hat: 'bicorne', hatOpt: { color: '#1a1418', trim: '#f2c14a', cockade: '#d8262e' }, hairColor: '#2a2018', moustache: { style: 'handlebar', color: '#2a2018' }, boots: '#1a1418' };

// blackened faces, as a disguise: the man keeps his own skin and gets soot smeared on it (a smudged band across the
// eyes, streaks over both cheeks, a smudge on the brow and the chin), never a uniformly dark face. The smears are
// patches of a sphere just outside the face patch, and ride on it, so they slide with the eyes as he looks about.
export const SOOT = '#2a2226';
let _sootTex;
const sootTex = () => (_sootTex ||= canvasTex(128, 64, (c, w, h) => {
  const r = rng(11);
  c.clearRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    const x = w * (0.12 + 0.76 * r()), y = h * (0.25 + 0.5 * r()), rx = w * (0.08 + 0.1 * r()), ry = h * (0.14 + 0.16 * r());
    const gr = c.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    gr.addColorStop(0, 'rgba(34,26,30,0.95)'); gr.addColorStop(0.6, 'rgba(34,26,30,0.6)'); gr.addColorStop(1, 'rgba(34,26,30,0)');
    c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, rx, ry, (r() - 0.5) * 0.8, 0, Math.PI * 2); c.fill();
  }
}, { srgb: true }));
// patch on a sphere of radius rad: azimuth a0..a1 (+ = toward the face's +x), elevation e0..e1 (+ = up), in radians
function sootPatch(rad, a0, a1, e0, e1, opacity, tilt = 0) {
  const geo = new THREE.SphereGeometry(rad, 16, 6, Math.PI / 2 - a1, a1 - a0, Math.PI / 2 - e1, e1 - e0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: sootTex(), color: '#ffffff', transparent: true, opacity, depthWrite: false }));
  m.rotation.z = tilt;
  m.castShadow = false;
  m.userData.noCollide = true;
  m.renderOrder = 2;
  return m;
}
export function soot(role) {
  const a = role.actor, R = a.spec.headR || a.spec.D * 0.5;
  let face = null;
  a.head.traverse((o) => { if (!face && o.isMesh && o.geometry?.parameters?.phiLength && Math.abs(o.geometry.parameters.radius - R * 1.004) < R * 0.003) face = o; });
  const host = face || a.head, rad = R * 1.016;
  const g = new THREE.Group();
  g.add(sootPatch(rad, -0.66, 0.66, -0.22, 0.07, 0.6)); // the smudged band across the eyes (the eyes still show through)
  g.add(sootPatch(rad, 0.4, 0.86, -0.42, -0.25, 1.0, 0.18)); // cheek streaks
  g.add(sootPatch(rad, 0.46, 0.8, -0.56, -0.46, 0.85, 0.22));
  g.add(sootPatch(rad, -0.86, -0.4, -0.4, -0.24, 1.0, -0.16));
  g.add(sootPatch(rad, -0.34, 0.2, 0.36, 0.5, 0.75, 0.05)); // a smudge on the brow
  g.add(sootPatch(rad, -0.08, 0.3, -0.76, -0.64, 0.8)); // and the chin
  host.add(g);
  return g;
}

// ---- chalk on a slate ----
function chalkBoard(c, w, h, draw) {
  c.fillStyle = '#25302c'; c.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(230,240,235,${0.02 + r() * 0.05})`; c.beginPath(); c.ellipse(r() * w, r() * h, 20 + r() * 60, 6 + r() * 14, r() * 3, 0, 7); c.fill(); }
  c.strokeStyle = '#f4f2e8'; c.fillStyle = '#f4f2e8'; c.lineCap = 'round'; c.lineJoin = 'round';
  draw(c);
}
const tally = (c, x, y, n, s = 22) => { // groups of five
  c.lineWidth = 5;
  for (let i = 0; i < n; i++) {
    const g = Math.floor(i / 5), k = i % 5, gx = x + g * (s * 3.2);
    c.beginPath();
    if (k < 4) { c.moveTo(gx + k * s * 0.6, y); c.lineTo(gx + k * s * 0.6 + 3, y + s * 1.6); }
    else { c.moveTo(gx - 6, y + s * 1.3); c.lineTo(gx + s * 2.4, y + s * 0.2); }
    c.stroke();
  }
};
// The gun slate on Speedy's quarterdeck: "US 14" over "THEM 32", tallied, with a doodle of a tiny ship and a giant one.
export function gunSlate() {
  const g = new THREE.Group();
  const tex = canvasTex(512, 400, (c, w, h) => chalkBoard(c, w, h, (c) => {
    c.font = '900 86px "Archivo Black", "Arial Black", sans-serif'; c.textBaseline = 'middle';
    c.fillText('US', 26, 70); c.fillText('14', 196, 70);
    c.font = '900 100px "Archivo Black", "Arial Black", sans-serif';
    c.fillText('THEM', 26, 238); c.fillText('32', 330, 238);
    c.lineWidth = 7; c.beginPath(); c.moveTo(20, 300); c.quadraticCurveTo(250, 288, 480, 302); c.stroke();
    c.beginPath(); c.moveTo(30, 318); c.quadraticCurveTo(250, 308, 470, 320); c.stroke();
    tally(c, 330, 32, 14, 14);
    // the doodle: a tiny ship and a giant one
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(40, 372); c.lineTo(110, 372); c.lineTo(98, 386); c.lineTo(52, 386); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(75, 372); c.lineTo(75, 350); c.lineTo(92, 365); c.stroke();
    c.beginPath(); c.moveTo(200, 372); c.lineTo(470, 372); c.lineTo(440, 394); c.lineTo(230, 394); c.closePath(); c.stroke();
    for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(250 + i * 22, 382, 4, 0, 7); c.fill(); }
    c.beginPath(); c.moveTo(330, 372); c.lineTo(330, 330); c.lineTo(380, 360); c.stroke();
  }));
  const W = 0.56, H = 0.44;
  g.add(inked(M(rbox(W + 0.07, H + 0.07, 0.035, 0.012), paint('#a8743e', { roughness: 0.45 }), { at: [0, 0, -0.012] }), 0.008));
  g.add(M(new THREE.PlaneGeometry(W, H), mapped(tex, 0.95), { at: [0, 0, 0.007], cast: false }));
  // a stub of chalk on a string
  g.add(M(cyl(0.012, 0.06, 8), matte('#f4f2e8', 0.9), { at: [W / 2 + 0.03, -H / 2 + 0.02, 0.01], rot: [0, 0, 0.4] }));
  return g;
}
// a little A-frame easel of tarred wood the slate stands on (its feet on the deck at y = 0); the slate faces +x
export function slateEasel() {
  const g = new THREE.Group(), wood = matte('#5a3a26', 0.7);
  for (const s of [-1, 1]) g.add(inked(M(rbox(0.04, 0.6, 0.04, 0.01), wood, { at: [0.03, 0.3, s * 0.32], rot: [0, 0, -0.1] }), 0.006));
  g.add(inked(M(rbox(0.04, 0.6, 0.04, 0.01), wood, { at: [-0.1, 0.29, 0], rot: [0, 0, 0.34] }), 0.006));
  g.add(M(rbox(0.07, 0.03, 0.78, 0.008), wood, { at: [0.035, 0.2, 0] }));
  const sl = gunSlate();
  sl.rotation.y = Math.PI / 2; // faces +x
  sl.rotation.z = 0; // (the plane's tilt is set below)
  const holder = new THREE.Group();
  holder.position.set(0.06, 0.5, 0);
  holder.rotation.z = -0.1;
  holder.scale.setScalar(1.3);
  holder.add(sl);
  g.add(holder);
  return g;
}

// ---- words in the world ----
// a painted board with gold letters (a ship's name)
export function nameBoard(text, w, h, { bg = '#14151f', fg = '#f6c35a' } = {}) {
  const g = new THREE.Group();
  g.add(inked(M(rbox(w, h, 0.08, 0.02), paint(bg, { roughness: 0.3 }), { at: [0, 0, 0] }), 0.01));
  const tex = signTex([text], { w: 1024, h: Math.round(1024 * h / w), bg, fg, border: fg, pad: 0.1 });
  g.add(M(new THREE.PlaneGeometry(w * 0.96, h * 0.9), mapped(tex, 0.4, { metalness: 0.2 }), { at: [0, 0, 0.042], cast: false }));
  return g;
}
// Cochrane's sea chest: a blue-painted chest with rope handles; its front reads LORD COCHRANE / HMS SPEEDY.
// The log stands open on the lid on a little book rest: 6 MAY 1801 / OFF SPAIN. Origin on the deck; the front faces +z.
export function seaChest() {
  const g = new THREE.Group();
  const W = 0.9, D = 0.5, H = 0.46;
  g.add(inked(M(rbox(W, H, D, 0.03), paint('#2a56b8', { roughness: 0.35 }), { at: [0, H / 2, 0] }), 0.01));
  g.add(inked(M(rbox(W + 0.03, 0.07, D + 0.03, 0.02), paint('#1c3a86', { roughness: 0.35 }), { at: [0, H - 0.01, 0] }), 0.01));
  for (const x of [-W / 2 + 0.08, W / 2 - 0.08]) g.add(M(rbox(0.04, H + 0.02, D + 0.02, 0.01), brass(0.25), { at: [x, H / 2, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.06, 0.015, 6, 14, Math.PI), matte('#d8c49a', 0.8), { at: [s * (W / 2 + 0.01), H * 0.62, 0], rot: [0, s * Math.PI / 2, Math.PI] }));
  const front = signTex(['LORD COCHRANE', 'HMS SPEEDY'], { w: 1024, h: 420, bg: '#2a56b8', fg: '#fff2c4', border: null, pad: 0.1 });
  g.add(M(new THREE.PlaneGeometry(W - 0.2, H * 0.72), mapped(front, 0.5), { at: [0, H * 0.46, D / 2 + 0.004], cast: false }));
  g.add(M(rbox(0.08, 0.1, 0.03, 0.01), brass(0.2), { at: [0, H - 0.08, D / 2 + 0.01] })); // the hasp
  // the log on its rest, tilted toward the front
  const rest = new THREE.Group();
  rest.position.set(-0.12, H + 0.14, -0.06);
  rest.rotation.x = 0.95; // (the page tilted up toward the front, where the lens is)
  const pageTex = canvasTex(512, 320, (c, w, h) => {
    c.fillStyle = '#f6ecd2'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(120,90,50,0.25)'; c.fillRect(w / 2 - 4, 0, 8, h);
    c.fillStyle = '#2a2030'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 50px "Archivo Black", "Arial Black", sans-serif';
    c.fillText('6 MAY', w * 0.25, h * 0.32); c.fillText('1801', w * 0.25, h * 0.6);
    c.font = '900 42px "Archivo Black", "Arial Black", sans-serif';
    c.fillText('OFF', w * 0.75, h * 0.32); c.fillText('SPAIN', w * 0.75, h * 0.6);
    c.strokeStyle = 'rgba(60,50,70,0.35)'; c.lineWidth = 3;
    for (let y = 0.78; y < 0.95; y += 0.07) for (const x0 of [0.06, 0.56]) { c.beginPath(); c.moveTo(w * x0, h * y); c.lineTo(w * (x0 + 0.38), h * y); c.stroke(); }
  });
  rest.add(inked(M(rbox(0.5, 0.025, 0.33, 0.008), paint('#7a2a22', { roughness: 0.5 }), { at: [0, 0, 0] }), 0.006));
  rest.add(M(new THREE.PlaneGeometry(0.48, 0.3), mapped(pageTex, 0.8), { at: [0, 0.014, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(rest);
  g.add(M(rbox(0.06, 0.16, 0.06, 0.01), matte('#5a3a26', 0.7), { at: [-0.12, H + 0.08, -0.12] })); // the rest's post
  g.add(M(cyl(0.035, 0.07, 12), paint('#1a1a22'), { at: [0.3, H + 0.035, 0.05] })); // an inkwell
  g.add(M(cyl(0.004, 0.2, 5), matte('#f4f0e6'), { at: [0.31, H + 0.12, 0.04], rot: [0.2, 0, 0.3] })); // its quill
  return g;
}
// the surgeon's chest on deck by the wheel: SURGEON on its lid's front
export function surgeonChest() {
  const g = new THREE.Group();
  g.add(inked(M(rbox(0.6, 0.38, 0.4, 0.03), paint('#7a2a22', { roughness: 0.35 }), { at: [0, 0.19, 0] }), 0.01));
  g.add(M(rbox(0.62, 0.05, 0.42, 0.015), brass(0.25), { at: [0, 0.38, 0] }));
  const tex = signTex(['SURGEON'], { w: 512, h: 160, bg: '#f4ead0', fg: '#7a2a22', border: '#7a2a22', pad: 0.12 });
  g.add(M(new THREE.PlaneGeometry(0.46, 0.14), mapped(tex, 0.6), { at: [0, 0.22, 0.204], cast: false }));
  g.add(M(new THREE.TorusGeometry(0.07, 0.014, 6, 14, Math.PI), brass(0.2), { at: [0, 0.41, 0], rot: [0, 0, 0] }));
  return g;
}

// a belaying pin (the Spanish crews carry these, never a blade): the handle at the origin, along +y
export function belayingPin() {
  const m = M(cyl(0.028, 0.42, 8, 0.045), matte('#9a6a3c', 0.6));
  m.geometry.translate(0, 0.12, 0);
  ink(m, 0.01);
  m.userData.floats = true;
  return m;
}
// a linstock: a staff with a glowing slow match at its tip (the gunners of the Gamo hold them)
export function linstock() {
  const g = new THREE.Group();
  g.add(inked(M(cyl(0.016, 0.9, 8), matte('#7a4a2c', 0.6), { at: [0, 0.2, 0] }), 0.006));
  g.add(M(new THREE.TorusGeometry(0.035, 0.008, 6, 12, Math.PI), metal('#2a2b33', 0.4), { at: [0, 0.66, 0] }));
  g.add(M(new THREE.SphereGeometry(0.022, 10, 8), glow('#ff7a2a', 4), { at: [0.035, 0.67, 0], cast: false }));
  g.userData.floats = true;
  return g;
}

// ---- the boarding plank, in Speedy's own space: a cleated gangplank from her deck (z0) up over both rails (z1), then a
// second, shorter cleated plank down onto the Gamo's deck (z2). gamo: { GX, GZ, sideZ, deckAt } of the Gamo as she lies
// alongside. Returns the group and the ground of both planks (in Speedy's space). The plank is staging: the sources say
// the men boarded, not how.
export function boardingLadder(spDeckAt, gamo, { BX = -4.0, Z0 = -0.6 } = {}) {
  const { GX, GZ, sideZ, deckAt } = gamo;
  const Z1 = GZ - sideZ(BX - GX) + 0.04, Z2 = Z1 + 2.2;
  const Y0 = spDeckAt(BX, Z0), Y2 = deckAt(BX - GX, Z2 - GZ), Y1 = deckAt(BX - GX, Z1 - GZ) + 1.42;
  const HW = 0.42, TH = 0.08;
  const up = rampGround({ x0: BX, z0: Z0, x1: BX, z1: Z1, y0: Y0, y1: Y1, halfWidth: HW });
  const dn = rampGround({ x0: BX, z0: Z1, x1: BX, z1: Z2, y0: Y1, y1: Y2, halfWidth: HW });
  const g = new THREE.Group();
  const wood = matte('#c8955a', 0.7), dark = matte('#6a4630', 0.7);
  const plank = (za, ya, zb, yb, n) => {
    const len = Math.hypot(zb - za, yb - ya), ang = Math.atan2(yb - ya, zb - za);
    const nz = -Math.sin(ang), ny = Math.cos(ang); // the plank's normal in the z-y plane
    g.add(inked(M(rbox(HW * 2, TH, len + 0.06, 0.02), wood, { at: [BX, (ya + yb) / 2 - ny * TH / 2, (za + zb) / 2 - nz * TH / 2], rot: [-ang, 0, 0] }), 0.01));
    for (let i = 1; i < n; i++) { const k = i / n; g.add(M(rbox(HW * 2 - 0.06, 0.035, 0.05, 0.01), dark, { at: [BX, ya + (yb - ya) * k + ny * 0.017, za + (zb - za) * k + nz * 0.017], rot: [-ang, 0, 0] })); }
  };
  plank(Z0, Y0, Z1, Y1, 12);
  plank(Z1, Y1, Z2, Y2, 6);
  for (const s of [-1, 1]) g.add(M(rbox(0.05, 0.9, 0.05, 0.01), dark, { at: [BX + s * (HW - 0.03), Y1 + 0.45, Z1 - 0.02] })); // hand posts at the rail
  // (the ground does not depend on the plank being shown: walks are planned once, whatever is on screen then)
  return { g, ground: (x, z) => Math.max(up(x, z), dn(x, z)), BX, Z0, Z1, Z2, Y0, Y1, Y2 };
}

// ---- a deck as it is drawn: a ray straight down onto the deck mesh, in the cast's own space (stage). The mesh's world
// matrix (and so its parents', the stage among them) is brought up to date first, so a ship that has just been moved
// for this frame is measured where it now is.
const _gr = new THREE.Raycaster(), _go = new THREE.Vector3(), _gd = new THREE.Vector3(0, -1, 0), _gh = [];
export function deckGround(mesh, stage) {
  return (x, z) => {
    mesh.updateWorldMatrix(true, false);
    _go.set(x, 50, z);
    stage.localToWorld(_go);
    _gr.set(_go, _gd);
    _gh.length = 0;
    _gr.intersectObject(mesh, false, _gh);
    if (!_gh.length) return -Infinity;
    return stage.worldToLocal(_gh[0].point).y;
  };
}

// ---- far-off sailors: a body, a head, a cap (seen at 20 to 60 m; not actors) ----
export function tiny(seed, cap) {
  const r = rng(seed);
  const shirt = ['#f4ead0', '#ffd65a', '#f0e6cf', '#e8743a', '#fff2c8', '#bfe0f2'][Math.floor(r() * 6)];
  const g = G(M(new THREE.CapsuleGeometry(0.22, 0.5, 3, 8), charMat({ color: shirt }), { at: [0, 0.85, 0] }),
    M(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 5), matte('#1d1c24', 0.6), { at: [0.09, 0.3, 0] }), M(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 5), matte('#1d1c24', 0.6), { at: [-0.09, 0.3, 0] }),
    M(new THREE.SphereGeometry(0.27, 12, 10), charMat({ color: '#ffffff' }), { at: [0, 1.42, 0] }),
    M(new THREE.SphereGeometry(0.25, 10, 8, 0, Math.PI * 2, 0, 1.5), charMat({ color: cap }), { at: [0, 1.5, 0] }));
  const ms = []; g.traverse((o) => { if (o.isMesh) ms.push(o); });
  for (const o of ms) { o.castShadow = false; ink(o, 0.02); }
  return g;
}

// ---- which visit of a place a frame belongs to: by the shot being drawn (a dissolve draws both of its shots with the
// same t), else by time. visits: [[name prefix, from], ...] in time order.
export function visitOf(visits, t, c) {
  if (c?.name) for (const [k] of visits) if (c.name.startsWith(k + ':')) return k;
  let v = visits[0][0];
  for (const [k, from] of visits) if (t >= from - 1e-6) v = k;
  return v;
}

// the SPEEDY name board across her transom (in Speedy's space)
export function speedyStern() {
  const b = nameBoard('SPEEDY', 2.6, 0.5);
  b.position.set(-SP.L / 2 - 0.02, 1.4, 0);
  b.rotation.y = -Math.PI / 2;
  return b;
}
export { M, G, rbox, cyl, rng, paint, matte, mapped, glow, brass, metal, plankTex };
