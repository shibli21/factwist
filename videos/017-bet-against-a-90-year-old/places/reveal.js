// 017 place: the REVEAL. A dark showroom where the life sale is built as a toy, in ONE flight (CUT.s8):
//   a brass balance: on the left pan, a model of her building (the flat's value); on the right pan, the envelopes
//   a tear-off calendar block whose page is a glowing "?": the bet is on one date
//   a timeline rail from 1965 to 1997: her gold thread runs on, carrying the contract; his blue thread stops at 1995;
//   his family's thread takes over from there
//   then the envelopes pile past the flat's value, past twice it, and the balance tips
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, signTex } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { back } from '@kit/actor';
import { townhouse, envelopePile } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

const STAGE = {
  sunDir: dir(18, 50), sun: '#f6eeff', sunI: 3.2,
  top: '#221c44', hor: '#5a4a8e', gnd: '#15122a', glow: 0.5, disc: 0, envI: 1.45,
  haze: '#1a1636', hazeD: 0.008, charTint: '#ece6ff', charShadow: [0.62, 0.6, 0.8],
  bloom: 0.85, exposure: 1.45, sat: 1.08,
};
const PIV = 2.75, ARM = 1.6, HANG = 1.55; // the beam's pivot height, half-length, and how far the pans hang
const ENV_S = 1.6, ENV_T = 0.0145, PER_FLAT = 40; // envelope size, thickness in the stack, envelopes = the flat's value
const TL = { x0: 3.7, x1: 10.7, z: -0.5, y0: 1965, y1: 1997 }; // the timeline rail
const yearX = (y) => TL.x0 + ((y - TL.y0) / (TL.y1 - TL.y0)) * (TL.x1 - TL.x0);
const DIED = 1995.98;
// the timeline group is turned a quarter so local +x runs away along -z: world = [px + z, y, pz - x]
const TLW = { px: 3.5, pz: 6.3 };
const tw = (x, y, z) => [TLW.px + z, y, TLW.pz - x];

// envelopes on the pan over time: a few from "every month", more off screen while the timeline runs, then a flood
const T_E0 = W.everyMonth2 + 0.1, T_E1 = W.again + 0.3, T_F0 = W.inTheEnd + 0.3, T_F1 = W.double + 0.5;
const N_A = 10, N_B = 30, N_END = Math.round(PER_FLAT * 2.25);
function countAt(t) {
  if (t < T_E0) return 0;
  if (t < T_E1) return Math.floor(1 + ((t - T_E0) / (T_E1 - T_E0)) * (N_A - 1));
  if (t < T_F0) return Math.floor(N_A + ((t - T_E1) / (T_F0 - T_E1)) * (N_B - N_A));
  return Math.min(N_END, Math.floor(N_B + Math.pow(clamp01((t - T_F0) / (T_F1 - T_F0)), 0.9) * (N_END - N_B)));
}
// the time envelope i lands (inverse of countAt), for the little drop
function landT(i) {
  if (i < N_A) return T_E0 + (i / (N_A - 1)) * (T_E1 - T_E0);
  if (i < N_B) return T_E1 + ((i - N_A) / (N_B - N_A)) * (T_F0 - T_E1);
  return T_F0 + Math.pow((i - N_B) / (N_END - N_B), 1 / 0.9) * (T_F1 - T_F0);
}
const tiltAt = (t) => { const v = countAt(t) / PER_FLAT; return Math.max(-0.2, Math.min(0.2, -(v - 1) * 0.2)); };
// the timeline's year at t
const yearAt = (t) => TL.y0 + (TL.y1 - TL.y0) * ease((t - (W.contract - 0.25)) / (W.family2 - W.contract + 0.15));

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy panels with a faint glowing grid; a soft back wall
  const floor = M(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#3c3670'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(190,170,255,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [40, 20] }), roughness: 0.22, metalness: 0.3 }), { rot: [-Math.PI / 2, 0, 0], at: [5, 0, 0], cast: false });
  g.add(floor);
  const wallTex = canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2c2558'); gr.addColorStop(1, '#6a58a8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  g.add(M(new THREE.PlaneGeometry(80, 16), new THREE.MeshBasicMaterial({ map: wallTex, fog: false }), { at: [5, 8, -7], cast: false }));

  // ================= the balance =================
  const scale = new THREE.Group();
  g.add(scale);
  scale.add(M(lathe([[0, 0], [1.3, 0], [1.3, 0.12], [1.1, 0.2], [0.5, 0.26], [0.3, 0.4], [0, 0.4]], 48), paint('#2e2860', { roughness: 0.2 })));
  scale.add(M(new THREE.TorusGeometry(1.3, 0.04, 10, 64), brass(0.18), { at: [0, 0.12, 0], rot: [Math.PI / 2, 0, 0] }));
  scale.add(M(lathe([[0.16, 0.4], [0.12, 0.6], [0.08, 0.7], [0.07, PIV - 0.25], [0.1, PIV - 0.15], [0.06, PIV], [0, PIV]], 24), brass(0.16)));
  for (const y of [0.9, 1.6, 2.2]) scale.add(M(new THREE.TorusGeometry(0.085, 0.02, 8, 20), brass(0.12), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  scale.add(M(new THREE.SphereGeometry(0.13, 20, 14), brass(0.12), { at: [0, PIV, 0] }));
  // the pointer and its arc
  const arc = M(new THREE.TorusGeometry(0.5, 0.012, 6, 40, Math.PI * 0.4), steel(0.2), { at: [0, PIV + 0.05, 0.08], rot: [0, 0, Math.PI * 0.3] });
  scale.add(arc);
  const beam = new THREE.Group();
  beam.position.y = PIV;
  scale.add(beam);
  beam.add(M(rbox(ARM * 2 + 0.2, 0.1, 0.1, 0.04), brass(0.14)));
  for (const s of [-1, 1]) beam.add(M(new THREE.SphereGeometry(0.07, 14, 10), brass(0.12), { at: [s * (ARM + 0.08), 0, 0] }));
  beam.add(M(new THREE.ConeGeometry(0.035, 0.6, 10), paint('#d9342c'), { at: [0, 0.38, 0.08] }));
  const pans = [-1, 1].map((s) => {
    const p = new THREE.Group();
    scale.add(p);
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5; p.add(M(pipe([[0, 0, 0], [Math.cos(a) * 0.5, -HANG + 0.06, Math.sin(a) * 0.5]], 0.012, 4, 3), steel(0.2))); }
    p.add(M(lathe([[0, -HANG - 0.06], [0.58, -HANG - 0.02], [0.62, -HANG + 0.06], [0.6, -HANG + 0.07], [0, -HANG]], 40), brass(0.16)));
    p.add(M(new THREE.TorusGeometry(0.61, 0.018, 8, 40), brass(0.1), { at: [0, -HANG + 0.065, 0], rot: [Math.PI / 2, 0, 0] }));
    p.userData.s = s;
    return p;
  });
  // left pan: the model of her building
  const model = townhouse({ w: 8.4, cols: 3, floors: 4, color: '#e6b878', shutter: '#5f8aa0', seed: 7, door: 0, balcony: 1, closed: 0.15, detail: false, lantern: false });
  model.scale.setScalar(0.068);
  model.position.set(0, -HANG + 0.07, 0.25);
  pans[0].add(model);
  // right pan: the stack of envelopes, and two glowing rings that mark the flat's value and twice it
  const stack = envelopePile(N_END + 2);
  stack.scale.setScalar(ENV_S);
  stack.position.y = -HANG + 0.07;
  pans[1].add(stack);
  const ringAt = (v) => -HANG + 0.07 + v * PER_FLAT * ENV_T * ENV_S + 0.004;
  const rings = [1, 2].map((v, i) => { const r = M(new THREE.TorusGeometry(0.42, 0.016, 8, 48), glow(i ? '#ff7a5a' : '#ffd36a', 2.6), { at: [0, ringAt(v), 0], rot: [Math.PI / 2, 0, 0], cast: false }); pans[1].add(r); return r; });
  const _o = new THREE.Object3D();
  timed.push((t) => {
    const th = tiltAt(t) + 0.004 * Math.sin(t * 2.1);
    beam.rotation.z = th;
    pans.forEach((p) => { const s = p.userData.s; p.position.set(Math.cos(th) * ARM * s, PIV + Math.sin(th) * ARM * s, 0); });
    const n = countAt(t);
    for (let i = 0; i < n; i++) {
      const drop = Math.max(0, landT(i) + 0.22 - t), y = (i * ENV_T + 0.006) + drop * drop * 9;
      _o.position.set(0.006 * Math.sin(i * 2.3), y, 0.006 * Math.cos(i * 1.7));
      _o.rotation.set(0, Math.sin(i * 1.9) * 0.18, 0);
      _o.updateMatrix();
      stack.setMatrixAt(i, _o.matrix);
    }
    stack.count = n;
    stack.instanceMatrix.needsUpdate = true;
    rings[0].visible = t >= W.paid - 0.05; rings[1].visible = t >= W.double - 0.05;
    rings.forEach((r, i) => { const k = back((t - (i ? W.double : W.paid)) / 0.25); r.scale.setScalar(Math.max(0.01, k)); });
  });

  // ================= the calendar block: one date, a "?" =================
  const CB = [-0.55, 0, -3.4]; // far behind the balance, in the gap between its pole and its left pan, so one push passes both
  const block = new THREE.Group();
  at(block, ...CB, 0.35);
  g.add(block);
  block.add(M(lathe([[0, 0], [0.5, 0], [0.5, 0.1], [0.4, 0.16], [0, 0.16]], 32), paint('#2e2860', { roughness: 0.2 })));
  block.add(M(cyl(0.06, 0.9, 12), brass(0.16), { at: [0, 0.6, 0] }));
  const pad = G(M(rbox(0.9, 1.05, 0.22, 0.03), paint('#f3ecda', { roughness: 0.35 }), { at: [0, 0, 0] }), M(rbox(0.94, 0.28, 0.26, 0.03), paint('#b3322e', { roughness: 0.25 }), { at: [0, 0.48, 0] }), M(new THREE.PlaneGeometry(0.8, 0.2), mapped(signTex(['VIAGER'], { w: 512, h: 128, bg: '#b3322e', fg: '#fbf4e2', border: null }), 0.3), { at: [0, 0.48, 0.131], cast: false }));
  for (const x of [-0.25, 0, 0.25]) pad.add(M(new THREE.TorusGeometry(0.04, 0.012, 6, 14), brass(0.15), { at: [x, 0.63, 0], rot: [0, Math.PI / 2, 0] }));
  const q = M(new THREE.PlaneGeometry(0.7, 0.62), new THREE.MeshBasicMaterial({ map: canvasTex(256, 228, (c, w, h) => { c.fillStyle = '#f3ecda'; c.fillRect(0, 0, w, h); c.fillStyle = '#b3322e'; c.font = `200px ${'Archivo Black, Arial Black, sans-serif'}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', w / 2, h / 2 + 10); }), fog: false }), { at: [0, -0.1, 0.112], cast: false });
  pad.add(q);
  pad.position.y = 1.55;
  block.add(pad);
  const qGlow = q.material.color;
  timed.push((t) => { const k = clamp01((t - W.oneDate) / 0.3) * (1 + 0.25 * Math.sin(t * 6)); qGlow.setScalar(1 + 0.9 * k); pad.rotation.y = 0.04 * Math.sin(t * 0.9); });

  // ================= the timeline =================
  // the rail runs away from the camera (1965 near, 1997 far) so the flight pushes along it instead of panning
  const tl = new THREE.Group();
  tl.rotation.y = Math.PI / 2;
  tl.position.set(TLW.px, 0, TLW.pz);
  g.add(tl);
  tl.add(M(rbox(TL.x1 - TL.x0 + 0.6, 0.12, 0.5, 0.05), paint('#2e2860', { roughness: 0.2 }), { at: [(TL.x0 + TL.x1) / 2, 0.06, TL.z] }));
  tl.add(M(cyl(0.03, TL.x1 - TL.x0 + 0.5, 12), brass(0.15), { at: [(TL.x0 + TL.x1) / 2, 0.14, TL.z + 0.26], rot: [0, 0, Math.PI / 2] }));
  for (const y of [1965, 1975, 1985, 1995, 1997]) {
    const x = yearX(y);
    tl.add(M(cyl(0.025, 1.75, 10), brass(0.2), { at: [x, 0.95, TL.z - 0.22] }));
    tl.add(M(new THREE.PlaneGeometry(0.62, 0.24), mapped(signTex([String(y)], { w: 256, h: 96, bg: '#141a33', fg: '#ffffff', border: '#7fc4f0' }), 0.4), { at: [x, 1.95, TL.z - 0.2], rot: [0, -Math.PI / 2, 0], cast: false }));
  }
  // the threads grow along the rail: hers at the top, his below until 1995, then his family's
  const thread = (color, y) => {
    const geo = new THREE.CylinderGeometry(0.045, 0.045, 1, 14);
    geo.rotateZ(-Math.PI / 2); geo.translate(0.5, 0, 0);
    const m = M(geo, glow(color, 2.2), { at: [TL.x0, y, TL.z], cast: false });
    m.scale.x = 0.001;
    tl.add(m);
    return m;
  };
  const her = thread('#ffc95a', 1.35), his = thread('#5aaaff', 0.85), fam = thread('#46e0b0', 0.85);
  const cap = M(new THREE.SphereGeometry(0.09, 14, 10), paint('#2a3a6a', { roughness: 0.3 }), { at: [yearX(DIED), 0.85, TL.z], cast: false });
  tl.add(cap);
  // pawns at the start of each thread: gold for her, blue for him, teal for his family
  const pawn = (c) => G(M(lathe([[0, 0], [0.16, 0], [0.16, 0.05], [0.1, 0.09], [0.06, 0.28], [0.1, 0.32], [0.06, 0.36], [0, 0.36]], 20), paint(c, { roughness: 0.15 })), M(new THREE.SphereGeometry(0.1, 16, 12), paint(c, { roughness: 0.15 }), { at: [0, 0.44, 0] }));
  tl.add(at(pawn('#f2b24a'), TL.x0 - 0.45, 0.12, TL.z + 0.05), at(pawn('#3f7fd0'), TL.x0 - 0.45, 0.12, TL.z + 0.25 + 0.2));
  const famPawns = [0, 1, 2].map((i) => { const p = pawn('#2fb090'); p.scale.setScalar(0.75); at(p, yearX(DIED) + 0.05 + i * 0.25, 0.12, TL.z + 0.28); tl.add(p); return p; });
  // the contract: a little scroll with a red ribbon riding at the tip of her thread
  const scroll = G(M(cyl(0.07, 0.34, 14), paint('#f3ecda', { roughness: 0.4 }), { rot: [0, 0, Math.PI / 2] }), M(cyl(0.075, 0.05, 14), paint('#b3322e'), { rot: [0, 0, Math.PI / 2] }));
  tl.add(scroll);
  timed.push((t) => {
    const y = yearAt(t), on = t >= W.contract - 0.3;
    her.scale.x = Math.max(0.001, yearX(y) - TL.x0); her.visible = on;
    his.scale.x = Math.max(0.001, yearX(Math.min(y, DIED)) - TL.x0); his.visible = on;
    fam.visible = y > DIED; fam.position.x = yearX(DIED); fam.scale.x = Math.max(0.001, yearX(y) - yearX(DIED));
    cap.visible = y >= DIED;
    famPawns.forEach((p, i) => { const k = back((t - (W.passed + i * 0.12)) / 0.3); p.visible = k > 0.01; p.scale.setScalar(0.75 * Math.max(0.01, k)); });
    scroll.visible = on;
    scroll.position.set(yearX(y) + 0.05, 1.35 + 0.22 + 0.03 * Math.sin(t * 4), TL.z);
    scroll.rotation.x = t * 1.2;
  });

  // a ring of small lamps round the stage edge, and fill lights
  for (let i = 0; i < 18; i++) g.add(M(new THREE.SphereGeometry(0.06, 10, 8), glow('#ffe2a6', 2.2), { at: [-4.5 + i * 0.95, 0.08, 2.6], cast: false }));
  const f1 = new THREE.PointLight('#c8b8ff', 22, 18, 2); f1.position.set(1.5, 4.5, 4.5);
  const f2 = new THREE.PointLight('#ffd8a8', 16, 16, 2); f2.position.set(8, 3.5, 3.5);
  g.add(f1, f2);

  // effects: a puff of paper dust as the flood lands, glints on the brass
  const pf = puffs();
  g.add(pf.g);
  pf.burst(W.double, [ARM, PIV - HANG + 0.4, 0.3], { count: 8, size: 0.4, color: '#efe4cc', life: 0.8, spread: 0.6, opacity: 0.4, seed: 5 });
  const stars = glint([{ at: [0, PIV, 0.14], size: 0.5, t0: W.trick }, { at: [-ARM, PIV - 0.2, 0.1], size: 0.4, t0: W.lifeSale + 0.3 }, { at: (t) => { const th = tiltAt(t); return [Math.cos(th) * ARM + 0.6, PIV + Math.sin(th) * ARM - HANG + 0.07, 0.1]; }, size: 0.5, t0: W.double + 0.2 }]);
  g.add(stars.g);
  timed.push((t) => { pf.update(t); stars.update(t); });

  const shots = [{
    // ONE flight: the balance, the "?" date, the envelopes landing, along the timeline, back to the balance as it tips
    name: 'reveal: a bet on one date; the contract follows her life; more than double', from: CUT.s8, to: CUT.s9, in: 'cut', foreground: true, mood: STAGE, pace: 'push', shadow: 10, hazeD: 0.008, band: 0.05,
    T: [CUT.s8, W.lifeSale, W.oneDate + 0.2, W.seller, W.lives, W.again, W.herLife, W.notHis + 0.3, W.family2, W.paid, W.double + 0.2, CUT.s9],
    // one wide push from far back and high: the balance (middle), the calendar far behind it, the right pan and the rail
    // (running away to the right) all inside a wide frame; the aim drifts only a metre or two
    pos: [[0.9, 2.9, 13.5], [0.5, 2.8, 12.5], [0.3, 2.6, 11.0], [1.0, 2.5, 10.2], [1.4, 2.4, 9.6], [1.5, 2.4, 9.4], [1.9, 2.2, 9.2], [2.0, 2.2, 8.6], [2.0, 2.2, 8.0], [1.9, 2.3, 8.4], [1.8, 2.4, 8.0], [1.8, 2.4, 7.8]],
    look: [[0.4, 1.9, 0], [0.0, 1.9, 0], [-0.4, 1.9, -1.5], [0.8, 1.7, -0.5], [1.0, 1.6, -0.3], [1.0, 1.6, -0.3], [2.2, 1.4, 0.5], [2.8, 1.1, -1.5], [2.9, 1.0, -2.5], [2.0, 1.7, 0], [1.8, 1.8, 0], [1.7, 1.8, 0]],
    fov: [44, 42, 44, 44, 42, 40, 40, 38, 38, 40, 38, 38], K: 55,
  }];
  shots[0].focus = shots[0].pos.map((p, i) => Math.hypot(p[0] - shots[0].look[i][0], p[1] - shots[0].look[i][1], p[2] - shots[0].look[i][2]));
  const labels = [
    ['LIFE SALE', { at: [0, PIV + 0.9, 0], from: W.lifeSale, to: W.oneDate - 0.1, size: 0.055, rim: '#f6c35a' }],
    ['THE FLAT', { at: (t) => { const th = tiltAt(t); return [-Math.cos(th) * ARM, PIV - Math.sin(th) * ARM - HANG + 1.25, 0.3]; }, from: W.lifeSale + 0.3, to: W.oneDate - 0.1, size: 0.045 }],
    ['ONE DATE', { at: [CB[0], 2.55, CB[2]], from: W.oneDate, to: W.everyMonth2 - 0.1, size: 0.055, icon: 'dot', rim: '#ff6b5a' }],
    ['EVERY MONTH', { at: (t) => { const th = tiltAt(t); return [Math.cos(th) * ARM, PIV + Math.sin(th) * ARM - HANG + 0.6, 0.2]; }, from: W.everyMonth2 + 0.1, to: W.contract - 0.2, size: 0.05 }],
    ['HER LIFE', { at: (t) => tw(yearX(yearAt(t)) - 0.2, 1.75, TL.z), from: W.herLife, to: W.debt, size: 0.048, rim: '#f6c35a' }],
    ['NOT HIS', { at: (t) => tw(yearX(Math.min(yearAt(t), DIED)) - 0.3, 0.45, TL.z + 0.4), from: W.notHis + 0.25, to: W.debt + 0.2, size: 0.048, icon: 'x', rim: '#ff6b5a' }],
    ['HIS FAMILY', { at: tw(yearX(1995.6), 0.45, TL.z + 0.4), from: W.passed + 0.2, to: W.inTheEnd + 0.1, size: 0.048, rim: '#46e0b0' }],
    ["FLAT'S VALUE", { at: (t) => { const th = tiltAt(t); return [Math.cos(th) * ARM - 0.75, PIV + Math.sin(th) * ARM + ringAt(1), 0.3]; }, from: W.paid, to: W.double - 0.1, size: 0.045, rim: '#ffd36a' }],
    ['MORE THAN 2×', { at: (t) => { const th = tiltAt(t); return [Math.cos(th) * ARM - 0.45, PIV + Math.sin(th) * ARM + ringAt(2) + 0.2, 0.3]; }, from: W.double, to: CUT.s9 - 0.02, size: 0.058, rim: '#ff7a5a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
