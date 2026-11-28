// 010 place: the REVEAL. A dark showroom with the roulette wheel three times life size on a plinth, cut open, in ONE
// flight (CUT.s8 to s9):
//   "a machine"          the rotor turns on its steel spindle, seen through the cut in the cabinet
//   "tilted spindle"     the spindle and rotor lean (exaggerated) against an upright cyan line
//   "one worn pocket"    one pocket glows
//   "nudges the ball the same way, thousands of times"   ghost balls run round and drop into and beside that pocket
//   "one spin"           a ring of 37 bars round the wheel: one bar rises
//   "thousands"          all 37 rise, about level, and three stand far taller
// Nobody recorded what was wrong with Jagger's wheel: this shows how a wheel CAN be biased (see script.md).
import * as THREE from 'three';
import { paint, matte, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, band } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { back } from '@kit/actor';
import { makeWheel, ORDER, RED, BLACK, GREEN0, WHEEL, MAHOGANY, pocketOf } from '../roulette.js';
import * as F from '@kit/toy/furniture.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);
const STEP = (Math.PI * 2) / 37;

const SHOW = {
  sunDir: dir(20, 50), sun: '#fff0dc', sunI: 3.4,
  top: '#141c40', hor: '#3e5294', gnd: '#10142a', glow: 0.5, disc: 0, envI: 1.4,
  haze: '#121a38', hazeD: 0.008, charTint: '#eef2ff', charShadow: [0.62, 0.64, 0.8], bloom: 0.9, exposure: 1.12, sat: 1.1,
};
const S = 3, BASE = 1.0; // the wheel's scale and the plinth top
const WORN = pocketOf(18), HOT = [pocketOf(18), pocketOf(15), pocketOf(12)];
const T_TILT = W.tilted - 0.1, T_WORN = W.pocket - 0.05, T_ONE = W.oneSpin, T_ALL = W.thousands - 0.05;

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy panels with a glowing grid; a navy back wall with brass ribs
  g.add(M(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#1c2654'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [30, 20] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(60, 20), matte('#121a3c', 1), { at: [0, 10, -9], cast: false }));
  for (let i = -6; i <= 6; i++) g.add(M(rbox(0.12, 9, 0.12, 0.03), brass(0.3), { at: [i * 2.4, 4.5, -8.9] }));
  // the plinth: a stepped drum with brass rings
  const pl = G(M(lathe([[0, 0], [2.9, 0], [2.9, 0.25], [2.7, 0.3], [2.6, 0.9], [2.5, BASE], [0, BASE]], 64), paint('#24366e', { roughness: 0.18 })));
  pl.add(M(band(2.91, 0.06, 0.02, 64), brass(0.18), { at: [0, 0.22, 0] }), M(band(2.61, 0.05, 0.02, 64), brass(0.18), { at: [0, 0.88, 0] }));
  g.add(pl);
  // two lamp stands either side, glowing
  for (const s of [-1, 1]) g.add(at(G(M(cyl(0.05, 3.4, 10), brass(0.2), { at: [0, 1.7, 0] }), M(cyl(0.25, 0.06, 20), brass(0.2), { at: [0, 0.03, 0] }), M(new THREE.SphereGeometry(0.22, 16, 12), glow('#ffe2a8', 2.4), { at: [0, 3.5, 0], cast: false })), s * 4.2, 0, -2.4));
  for (const s of [-1, 1]) { const L = new THREE.PointLight('#ffd49a', 5, 10, 2); L.position.set(s * 4.2, 3.4, -2.0); g.add(L); }

  // ================= the wheel, cut open =================
  const wheel = makeWheel({ seed: 9, spins: [{ t0: W.oneSpin - 1.2, land: W.nothing - 0.05, pocket: pocketOf(5) }], rest: pocketOf(26), speed: 0.9, phase: 0.6 });
  const model = new THREE.Group();
  model.scale.setScalar(S);
  model.position.y = BASE;
  model.add(wheel.g);
  g.add(model);
  for (const m of wheel.g.userData.cabinet) m.visible = false;
  // the cut-open cabinet: the same profile, with a quarter taken out toward the camera
  const P0 = 1.0, PL = Math.PI * 2 - 1.5; // the gap runs from phi = P0 + PL to P0 (round through +z)
  const cab = F.wood(MAHOGANY, 499, 0.3, 0.9), maple = F.wood('#b9783e', 498, 0.22, 1);
  const lath = (pts, mat) => M(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 64, P0, PL), mat.clone ? Object.assign(mat.clone(), { side: THREE.DoubleSide }) : mat);
  wheel.g.add(lath([[0.001, 0.0], [0.46, 0.0], [0.505, 0.03], [0.52, 0.1], [0.515, 0.165], [0.5, WHEEL.rim], [0.47, WHEEL.rim], [0.462, 0.172]], cab));
  wheel.g.add(lath([[0.462, 0.172], [0.44, 0.158], [0.41, 0.14], [0.385, WHEEL.ringY + 0.002]], maple));
  // the cut faces glow cyan at their edges (an x-ray line), so the cut reads as a cut
  const cutLine = glow('#59d8ff', 2.2);
  for (const ph of [P0, P0 + PL]) {
    const e = new THREE.Group();
    e.add(M(rbox(0.5, 0.006, 0.006, 0.002), cutLine, { at: [0.25, 0.002, 0], cast: false }), M(rbox(0.006, 0.18, 0.006, 0.002), cutLine, { at: [0.515, 0.095, 0], cast: false }));
    e.rotation.y = ph - Math.PI / 2;
    wheel.g.add(e);
  }
  // inside: the bearing and a gold sleeve on the spindle
  const sleeve = M(cyl(0.026, 0.12, 14), glow('#ffcc5a', 1.6), { at: [0, 0.09, 0], cast: false });
  wheel.g.add(sleeve, M(new THREE.TorusGeometry(0.05, 0.012, 8, 24), brass(0.15), { at: [0, 0.05, 0], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(0.05, 0.012, 8, 24), brass(0.15), { at: [0, 0.16, 0], rot: [Math.PI / 2, 0, 0] }));
  // the upright reference line (cyan) and the spindle's own axis (gold), which leans on "tilted"
  const upright = M(cyl(0.004, 0.75, 8), glow('#59d8ff', 2.4), { at: [0, 0.55, 0], cast: false });
  const axis = new THREE.Group();
  axis.add(M(cyl(0.005, 0.75, 8), glow('#ffcc5a', 2.6), { at: [0, 0.4, 0], cast: false }));
  wheel.g.add(upright, axis);
  // the worn pocket: a glowing pad in it, riding the rotor
  const worn = M(rbox(0.06, 0.01, 0.07, 0.004), glow('#ff6a3c', 3), { cast: false });
  const wa = WORN * STEP;
  worn.position.set(Math.cos(wa) * WHEEL.pocketR, WHEEL.pocketY + 0.004, -Math.sin(wa) * WHEEL.pocketR);
  worn.rotation.y = wa;
  wheel.rotor.add(worn);
  // ghost balls: each runs round and drops into the worn pocket or beside it
  const ghostM = glow('#e8f4ff', 1.8);
  const ghosts = Array.from({ length: 12 }, (_, i) => {
    const land = W.nudges + 0.2 + i * 0.17, t0 = land - 1.4 - (i % 3) * 0.2, p = WORN + [0, 0, 1, 0, -1, 0, 0, 1, 0, 0, -1, 0][i];
    const b = M(new THREE.SphereGeometry(WHEEL.ball, 12, 10), ghostM, { cast: false });
    wheel.g.add(b);
    return { b, t0, land, p: (p + 37) % 37 };
  });
  const ghostAt = (o, t) => {
    let r, th, hop = 0;
    if (t >= o.land) { r = WHEEL.pocketR; th = o.p * STEP + wheel.phi(t); }
    else {
      const D = o.land - o.t0, tau = (t - o.t0) / D, A = 2 * Math.PI * 2;
      th = o.p * STEP + wheel.phi(o.land) + A * (1 - tau) * (1 - tau);
      if (tau < 0.55) r = WHEEL.trackR;
      else if (tau < 0.85) { const k = (tau - 0.55) / 0.3; r = WHEEL.trackR - (WHEEL.trackR - 0.345) * k * k; }
      else { const k = (tau - 0.85) / 0.15; r = 0.345 - (0.345 - WHEEL.pocketR) * k; hop = 0.025 * Math.abs(Math.sin(k * 7)) * (1 - k); }
    }
    o.b.position.set(Math.cos(th) * r, wheel.surfY(r) + WHEEL.ball + hop, -Math.sin(th) * r);
  };

  // ================= the bar ring: how often each pocket came up =================
  const bars = ORDER.map((n, i) => {
    const a = i * STEP, col = n === 0 ? GREEN0 : (new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]).has(n) ? RED : BLACK);
    const hot = HOT.includes(i);
    const b = new THREE.Group();
    b.add(M(rbox(0.22, 1, 0.22, 0.04), paint(hot ? '#f0b83a' : col, { roughness: 0.2 }), { at: [0, 0.5, 0] }));
    const cap = M(new THREE.SphereGeometry(0.06, 12, 10), hot ? glow('#ffd27a', 2.6) : brass(0.15), { cast: false });
    b.add(cap);
    b.position.set(Math.cos(a) * 2.2, BASE, -Math.sin(a) * 2.2);
    g.add(b);
    return { b, cap, hot, i, rnd: 0.85 + 0.3 * Math.abs(Math.sin(i * 12.9898) * 0.5) };
  });
  const ONE = pocketOf(5);
  const barH = (o, t) => {
    let h = 0.03;
    if (o.i === ONE) h = Math.max(h, 0.22 * back(seg(t, T_ONE + 0.55, T_ONE + 0.85)));
    const k = back(seg(t, T_ALL + (o.i % 6) * 0.04, T_ALL + 0.5 + (o.i % 6) * 0.04));
    return Math.max(h, k * (o.hot ? 1.7 : 0.5 * o.rnd));
  };
  const stars = glint([{ at: [0, BASE + 1.2, 0], size: 0.9, t0: W.machine - 0.2 }, ...HOT.map((i, k) => ({ at: [Math.cos(i * STEP) * 2.2, BASE + 1.85, -Math.sin(i * STEP) * 2.2], size: 0.7, t0: W.everything + k * 0.1 }))]);
  g.add(stars.g);

  timed.push((t) => {
    wheel.update(t);
    const tilt = 0.12 * ease(seg(t, T_TILT, T_TILT + 0.5));
    wheel.rotor.rotation.x = tilt;
    wheel.g.userData.spindle.rotation.x = tilt;
    axis.rotation.x = tilt;
    sleeve.visible = true;
    upright.visible = axis.visible = t > T_TILT - 0.05;
    const kw = back(seg(t, T_WORN, T_WORN + 0.2));
    worn.visible = kw > 0;
    worn.scale.setScalar(Math.max(0.01, kw * (1 + 0.15 * Math.sin(t * 9))));
    for (const o of ghosts) { o.b.visible = t > o.t0 && t < CUT.s9; if (o.b.visible) ghostAt(o, t); }
    for (const o of bars) { const h = barH(o, t); o.b.children[0].scale.y = h; o.b.children[0].position.y = h / 2; o.cap.position.y = h + 0.03; }
    stars.update(t);
  });

  const C = [0, BASE + 0.6, 0];
  const shots = [{
    name: 'reveal: a machine, a tilted spindle, a worn pocket, one spin, thousands', from: CUT.s8, to: CUT.s9, in: 'cut', mood: SHOW, shadow: 12, hazeD: 0.008, pace: 'push',
    T: [CUT.s8, W.machine, W.spindle + 0.1, W.pocket + 0.1, W.sameWay, W.oneSpin + 0.3, W.thousands + 0.2, CUT.s9],
    pos: [[4.6, 5.2, 8.6], [3.4, 4.0, 7.2], [2.1, 2.5, 4.6], [1.4, 4.9, 3.9], [-0.6, 5.4, 4.9], [-2.4, 7.0, 7.4], [-1.2, 9.2, 8.6], [0.2, 9.8, 8.8]],
    look: [[0, 1.5, 0], [0.2, 1.7, 0.1], [0.05, 1.45, 0.1], [0, 1.85, 0], [0, 1.8, 0], [0, 1.3, 0], [0, 1.2, 0], [0, 1.2, 0]],
    fov: [36, 36, 34, 34, 34, 36, 38, 38], focus: [10.2, 8.1, 5.1, 4.9, 5.7, 9.1, 11.7, 12.2], K: [50, 50, 40, 40, 44, 50, 55, 55], band: 0.05,
  }];
  const labels = [
    ['A MACHINE', { at: [0, BASE + 1.45, -0.4], from: W.machine - 0.1, to: W.tilted - 0.2, size: 0.06 }],
    ['TILTED SPINDLE', { at: [0.6, BASE + 1.25, 0.4], from: W.tilted, to: W.pocket - 0.15, size: 0.055 }],
    ['WORN POCKET', { at: () => { const a = WORN * STEP + wheel.phi(W.pocket); return [Math.cos(a) * 0.9, BASE + 0.9, -Math.sin(a) * 0.9]; }, from: W.pocket, to: W.thousandsOf, icon: 'dot', size: 0.055 }],
    ['1 SPIN', { at: [Math.cos(ONE * STEP) * 2.2, BASE + 0.9, -Math.sin(ONE * STEP) * 2.2], from: W.oneSpin, to: W.thousands - 0.2, size: 0.065 }],
    ['THOUSANDS OF SPINS', { at: [0, BASE + 2.6, -1.0], from: W.thousands, to: CUT.s9 - 0.05, size: 0.06 }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
