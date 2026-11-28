// 001 place: the REVEAL. A dark showroom with two toys that show the mechanism:
//   39.63-46.3  a glowing x-ray model of the bridge sways at its own beat, kept by a metronome beside it; gold
//               boot prints land on the deck on each down-swing and the sway grows
//   46.3-52.65  a swing: the young soldier gives a child four small pushes, each exactly as the seat comes back,
//               and the swing goes higher and higher
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, plankTex, rng } from '@kit/toy/parts.js';
import { mapped } from '@kit/toy/mat.js';
import { dir } from '@kit/toy/env.js';
import { xrayMat } from '@kit/toy/labels.js';
import { glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast, back } from '@kit/actor';
import { RIFLE } from '../dressing.js';
import timing from '../timing.json';

const { W, CUT } = timing;

// a dark showroom: cool key from the front, deep navy all round, strong bloom on anything that glows
const STAGE = {
  sunDir: dir(30, 50), sun: '#dfe8ff', sunI: 3.0,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.0, sat: 1.08,
};
const TB = 0.62, TB0 = 39.51; // the model's beat: one full sway every 0.62 s
const sway = (t) => Math.sin((2 * Math.PI * (t - TB0)) / TB);
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const ampB = (t) => 0.035 + 0.3 * smooth((t - W.steps) / 2.4);
// down-swings from "steps" on: a boot print lands on each
const LANDS = [];
for (let k = 0; ; k++) { const tk = TB0 + TB * (k + 0.75); if (tk > 46.56) break; if (tk >= W.steps - 0.05) LANDS.push(tk); }
// the swing: four pushes, one each time the seat comes back to the pusher
const TS = 1.7, PUSH = [46.87, 48.57, 50.27, 51.97], ROPE = 1.8, PIVOT = [0, 2.35, -4.5]; // the swing stands behind the model, on the lens line
const ampS = (t) => 0.06 + PUSH.reduce((a, p) => a + 0.1 * smooth((t - p) / 0.55), 0);
export const swingAngle = (t) => -ampS(t) * Math.cos((2 * Math.PI * (t - PUSH[0])) / TS);

export function buildReveal() {
  const g = new THREE.Group(), r = rng(9), timed = [];
  const cast = makeCast(g);
  // floor: dark glossy panels that catch the glow, a dark back wall
  g.add(M(new THREE.PlaneGeometry(120, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [60, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [4, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(120, 30), matte('#0b1024', 1), { at: [0, 15, -13], cast: false }));

  // ================= the model bridge on its plinth =================
  const navy = paint('#22346a', { roughness: 0.2 });
  g.add(M(rbox(7.6, 0.5, 1.7, 0.06), navy, { at: [0, 0.25, 0] }));
  for (const z of [-0.86, 0.86]) g.add(M(rbox(7.64, 0.05, 0.05, 0.02), brass(0.18), { at: [0, 0.48, z] }));
  for (const x of [-3.8, 3.8]) g.add(M(rbox(0.05, 0.05, 1.74, 0.02), brass(0.18), { at: [x, 0.48, 0] }));
  const cyan = xrayMat('#59d8ff', { gain: 1.1, fill: 0.12 });
  const deckMat = xrayMat('#59d8ff', { gain: 1.4, fill: 0.2 });
  const HM = 3, ZM = 0.34, Y0 = 1.05, TOP = 2.05, LOW = 1.22;
  const segs = 24, deck = [], chainM = [[], []], hangM = [[], []];
  const segGeo = new THREE.BoxGeometry(1, 0.05, 2 * ZM), rod = new THREE.CylinderGeometry(1, 1, 1, 8);
  for (let i = 0; i < segs; i++) { const m = new THREE.Mesh(segGeo, deckMat); g.add(m); deck.push(m); }
  for (let s = 0; s < 2; s++) {
    for (let i = 0; i < segs; i++) { const m = new THREE.Mesh(rod, cyan); g.add(m); chainM[s].push(m); }
    for (let i = 1; i < 12; i++) { const m = new THREE.Mesh(rod, cyan); g.add(m); hangM[s].push(m); }
  }
  for (const x of [-HM - 0.15, HM + 0.15]) for (const z of [-ZM, ZM]) g.add(M(cyl(0.045, TOP - 0.5, 10), cyan, { at: [x, 0.5 + (TOP - 0.5) / 2, z], cast: false }));
  const Dm = (x, t) => -ampB(t) * Math.sin((Math.PI * (x + HM)) / (2 * HM)) * sway(t);
  const chainY = (x, t) => LOW + (TOP - LOW) * (x / (HM + 0.15)) ** 2 + Dm(Math.max(-HM, Math.min(HM, x)), t);
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
  const setRod = (m, a, b, rad) => { _a.set(...a); _b.set(...b); const d = _b.clone().sub(_a), L = d.length(); m.position.copy(_a).add(_b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(_Y, d.normalize()); m.scale.set(rad, L, rad); };
  timed.push((t) => {
    for (let i = 0; i < segs; i++) {
      const x0 = -HM + (2 * HM * i) / segs, x1 = x0 + (2 * HM) / segs, y0 = Y0 + Dm(x0, t), y1 = Y0 + Dm(x1, t);
      const m = deck[i];
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
      m.rotation.set(0, 0, Math.atan2(y1 - y0, x1 - x0));
      m.scale.set(Math.hypot(x1 - x0, y1 - y0) + 0.01, 1, 1);
    }
    for (let s = 0; s < 2; s++) {
      const z = s ? ZM : -ZM;
      for (let i = 0; i < segs; i++) {
        const x0 = -HM - 0.15 + (2 * (HM + 0.15) * i) / segs, x1 = x0 + (2 * (HM + 0.15)) / segs;
        setRod(chainM[s][i], [x0, chainY(x0, t), z], [x1, chainY(x1, t), z], 0.025);
      }
      hangM[s].forEach((m, k) => { const x = -HM + ((k + 1) * 2 * HM) / 12; setRod(m, [x, Y0 + Dm(x, t), z], [x, chainY(x, t), z], 0.012); });
    }
  });
  // gold boot prints on the deck, one pair on each down-swing, with a ring of light
  const gold = glow('#ffc34a', 3.2);
  const prints = LANDS.map((tk, k) => {
    const x = -1.6 + ((k * 1.37) % 3.2), grp = new THREE.Group();
    for (const s of [-1, 1]) {
      grp.add(M(new THREE.SphereGeometry(1, 14, 8), gold, { at: [s * 0.03, 0, s * 0.09], scale: [0.11, 0.012, 0.05], cast: false }));
      grp.add(M(new THREE.SphereGeometry(1, 12, 8), gold, { at: [s * 0.03 - 0.13, 0, s * 0.09], scale: [0.05, 0.012, 0.045], cast: false }));
    }
    const ring = M(new THREE.TorusGeometry(0.2, 0.012, 6, 32), gold, { rot: [Math.PI / 2, 0, 0], cast: false });
    grp.add(ring);
    g.add(grp);
    return { grp, ring, x, tk };
  });
  timed.push((t) => prints.forEach((p) => {
    const a = t - p.tk;
    p.grp.visible = a >= 0 && a < 0.9;
    if (!p.grp.visible) return;
    p.grp.position.set(p.x, Y0 + Dm(p.x, t) + 0.035, 0);
    p.grp.scale.setScalar(back(a / 0.12) * (a > 0.7 ? 1 - (a - 0.7) / 0.2 : 1));
    p.ring.scale.setScalar(1 + a * 4);
    p.ring.visible = a < 0.45;
  }));

  // ================= the metronome, keeping the bridge's beat =================
  const met = new THREE.Group();
  at(met, -0.35, 0, 5.8, 0.15); // in front of the model, on the lens line: the camera passes over it
  g.add(met);
  met.add(M(lathe([[0.42, 0], [0.42, 0.08], [0.36, 0.12], [0.16, 1.25], [0.07, 1.32], [0, 1.34]], 4), paint('#c23f37', { roughness: 0.25 }), { rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.55] }));
  met.add(M(new THREE.PlaneGeometry(0.22, 0.85), mapped(canvasTex(64, 256, (c, w, h) => {
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2430';
    for (let i = 0; i < 12; i++) c.fillRect(w * 0.3, 20 + i * 19, w * 0.4, 3);
  }), 0.6), { at: [0, 0.7, 0.215], rot: [-0.13, 0, 0], cast: false }));
  const pend = new THREE.Group();
  pend.position.set(0, 0.2, 0.25);
  pend.add(M(cyl(0.012, 1.15, 8), steel(0.2), { at: [0, 0.57, 0] }), M(rbox(0.12, 0.1, 0.05, 0.02), brass(0.15), { at: [0, 0.8, 0] }));
  met.add(pend, M(cyl(0.04, 0.05, 12), brass(0.2), { at: [0, 0.2, 0.25], rot: [Math.PI / 2, 0, 0] }));
  timed.push((t) => { pend.rotation.z = 0.42 * sway(t); });

  // ================= the swing =================
  const red = paint('#c23f37', { roughness: 0.25 });
  g.add(M(new THREE.CircleGeometry(2.6, 48), paint('#3f8a4a', { roughness: 0.35 }), { at: [PIVOT[0], 0.01, PIVOT[2]], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.TorusGeometry(2.6, 0.04, 8, 64), brass(0.2), { at: [PIVOT[0], 0.02, PIVOT[2]], rot: [-Math.PI / 2, 0, 0] }));
  // the swing now hangs from a top bar along x and swings toward the camera (+z); the A-frames stand left and right
  for (const x of [-1.05, 1.05]) for (const s of [-1, 1]) {
    const a = [PIVOT[0] + x, 0, PIVOT[2] + s * 1.0], b = [PIVOT[0] + x, PIVOT[1] + 0.05, PIVOT[2]];
    const m = M(cyl(0.06, 1, 10), red);
    setRod(m, a, b, 1); m.scale.set(1, Math.hypot(1.0, PIVOT[1] + 0.05), 1);
    g.add(m, M(new THREE.SphereGeometry(0.08, 10, 8), brass(0.2), { at: a }));
  }
  g.add(M(cyl(0.065, 2.3, 12), red, { at: [PIVOT[0], PIVOT[1] + 0.05, PIVOT[2]], rot: [0, 0, Math.PI / 2] }));
  for (const x of [-1.16, 1.16]) g.add(M(new THREE.SphereGeometry(0.09, 12, 8), brass(0.18), { at: [PIVOT[0] + x, PIVOT[1] + 0.05, PIVOT[2]] }));
  const swing = new THREE.Group();
  swing.position.set(...PIVOT);
  g.add(swing);
  for (const z of [-0.28, 0.28]) {
    swing.add(M(cyl(0.012, ROPE, 6), matte('#d9c8a2', 0.8), { at: [z, -ROPE / 2, 0] }));
    swing.add(M(new THREE.TorusGeometry(0.04, 0.012, 6, 12), steel(0.3), { at: [z, -0.02, 0], rot: [0, Math.PI / 2, 0] }));
  }
  swing.add(M(rbox(0.66, 0.05, 0.36, 0.02), mapped(plankTex('#b08a5a', 3, 1), 0.7), { at: [0, -ROPE, 0] }));
  timed.push((t) => { swing.rotation.x = -swingAngle(t); });
  // the child on the seat (in the swing's own space), hands on the ropes
  const childA = makeStickman({ D: 0.42, costume: { kind: 'plain', color: '#f0b83a', button: '#c23f37' }, hair: 'tuft', hairColor: '#8a5a2e' });
  swing.add(childA.g);
  const child = cast.add('child', childA, { at: [0, -ROPE + 0.03 - 0.28, 0], yaw: 0, face: 'happy' });
  child.at(-10).sit({ seat: 0.28, feet: 0.5 });
  child.at(-10).reach([0.26, -ROPE + 0.42, 0], { hand: 'L', in: 0.01 }).reach([-0.26, -ROPE + 0.42, 0], { hand: 'R', in: 0.01 });
  child.at(49.75).face('laugh', 0.9);
  child.at(52.21).face('laugh');
  // the young soldier pushes, each time the seat comes back to him
  const pusher = cast.add('pusher', makeStickman({ ...RIFLE, hairColor: '#6a4428' }), { at: [PIVOT[0] + 0.05, 0, PIVOT[2] - 1.02], yaw: 0, face: 'calm' });
  const seatBack = (t) => { const a = swingAngle(t); return [PIVOT[0], PIVOT[1] - ROPE * Math.cos(a) + 0.22, PIVOT[2] + ROPE * Math.sin(a) - 0.17]; };
  PUSH.forEach((p, i) => pusher.at(p - 0.36).tap(seatBack, [p], { hand: i % 2 ? 'L' : 'R', lift: 0.08, after: 0.18 }));
  pusher.at(46.23).lookAt(childA.head, { dur: 7.0 });
  pusher.at(W.tiny).face('smug', 1.2);
  pusher.at(W.added).face('happy');
  const stars = glint(PUSH.map((p) => ({ at: () => seatBack(p), size: 0.45, t0: p - 0.02, dur: 0.28, color: '#ffe2a6' })));
  g.add(stars.g);

  const shots = [
    { name: 'reveal: the bridge has a beat; steps on the beat; pushing a swing', from: CUT.s4, to: CUT.s5, in: 'flash', mood: STAGE, shadow: 12, hazeD: 0.012,
      // one push down the lens line (z): the metronome near, the model in the middle, the swing far behind it; the camera
      // lifts over the model (it is low in the middle) and goes on toward the swing, which it lands on with the pushes
      T: [CUT.s4, W.beat, W.sway, W.steps, 46.34, W.tiny, W.exactly, W.added, CUT.s5],
      pos: [[0.6, 2.4, 12.5], [0.2, 1.95, 8.6], [0.1, 1.9, 7.0], [0.0, 1.95, 5.2], [0.0, 2.5, 2.6], [4.6, 1.9, 0.6], [5.0, 1.75, 0.2], [5.2, 1.7, 0.0], [5.2, 1.7, -0.1]], // from 46.3 the camera swings out over the model's end to a three-quarter side view of the swing: the child and the pusher in profile, the arc readable
      look: [[0, 1.2, 0.3], [-0.1, 1.1, 3.0], [0, 1.25, 0.3], [0, 1.35, 0.2], [0, 1.2, -3.5], [0, 1.15, -4.6], [0, 1.2, -4.6], [0, 1.3, -4.6], [0, 1.35, -4.6]],
      fov: [34, 30, 30, 30, 32, 28, 28, 28, 28], focus: [12.7, 5.6, 7.0, 5.0, 7.0, 6.9, 6.8, 6.8, 6.8], K: 55, band: 0.06, pace: 'push' },
  ];
  const labels = [
    ['ITS BEAT', { at: [0.15, 1.75, 5.8], from: W.beat, to: 42.9, size: 0.06, icon: 'dot', rim: '#59d8ff' }],
    ['STEPS ON THE BEAT', { at: [0.2, 2.45, 0.3], from: W.landed, to: 46.5, size: 0.05, rim: '#ffc34a' }],
    ['TINY PUSH', { at: [-0.3, 1.85, -4.9], from: W.tiny - 0.1, to: 49.9, size: 0.055, rim: '#ffc34a' }],
    ['RIGHT MOMENT', { at: [0.1, 2.3, -4.5], from: W.exactly, to: 51.7, size: 0.055, icon: 'tick' }],
    ['ALL ADDED UP', { at: [0.3, 2.65, -4.2], from: W.added, to: CUT.s5 - 0.05, size: 0.06, icon: 'tri', rim: '#ffc34a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
      stars.update(t);
    },
  };
}
