// 048 place: the REVEAL. The rule as a giant toy marble run, standing on the empty pitch at night under the floodlights,
// in ONE flight (CUT.s10). The board (5 x 9 m, facing +z):
//   top      a NO DRAWS sign (left), the 87' 2-1 scoreboard box (right), the hopper and a diverter flap between them
//   lanes    left  "2-1 STAYS": two ramps down to the bin WIN BY 1 - OUT
//            mid   "OWN GOAL 2-2": the EXTRA TIME funnel, the GOLDEN GOAL x2 gate (one ball in, two out), a cup with a
//                  latch, a ramp, the counter, the bin WIN BY 2 - THROUGH
//            right "GRENADA OWN GOAL 3-2": two ramps down to the bin WIN BY 1 - OUT
// The balls run in the order the words say: the middle one to the gate ("counted as two"), the left one ("one goal
// short"), the middle two on to THROUGH ("became 4 to 2"), the right one ("still one short").
// The marble run is a diagram of the rule: the balls follow the tracks on timed keys (a pure function of t).
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, signTex, rng, tufts } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { football, stand, floodlight, palm, BR } from '../props.js';
import { ease } from '@kit/actor';
import timing from '../timing.json';

const { W, CUT } = timing;
const PI = Math.PI;
const R = 0.17; // the balls on the board
const ZB = 0.42; // ball centres sit this far in front of the board's face
const FACE = 0.15; // the board's face
const FLOOD = { ...MOOD.NIGHT, sunDir: dir(200, 38), sun: '#fff2dc', sunI: 2.6, envI: 0.95, top: '#16224a', hor: '#3c4f86', gnd: '#141a2c', glow: 0.5, disc: 0, haze: '#202c50', hazeD: 0.006, charTint: '#f2f0ff', bloom: 0.8, exposure: 1.08, sat: 1.08 };
const LX = -1.7, MX = 0, RX = 1.7; // lane centres

// plates: dark ink on a light patch (readable payoffs)
const plate = (lines, w, h, { bg = '#f4ecd8', fg = '#1d2a5e', border = '#1d2a5e', px = 512 } = {}) => {
  const g = new THREE.Group();
  g.add(M(rbox(w + 0.12, h + 0.12, 0.08, 0.03), brass(0.22), { at: [0, 0, 0.04] }));
  g.add(M(new THREE.PlaneGeometry(w, h), mapped(signTex(lines, { w: px, h: Math.round((px * h) / w), bg, fg, border }), 0.45), { at: [0, 0, 0.085], cast: false }));
  return g;
};
// a trough from a to b (ball-centre points on the board), the ball riding on its floor, brass rails both sides
function trough(a, b) {
  const g = new THREE.Group(), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
  const floor = M(rbox(L + 0.2, 0.07, 0.46, 0.03), paint('#e2b93c', { roughness: 0.25 }), { at: [0, -R - 0.035, 0] });
  g.add(floor);
  for (const z of [-0.23, 0.23]) g.add(M(rbox(L + 0.2, 0.05, 0.035, 0.012), brass(0.2), { at: [0, -R + 0.07, z] }));
  for (const u of [-0.4, 0, 0.4]) g.add(M(cyl(0.025, 0.14, 8).rotateX(PI / 2), steel(0.3), { at: [u * L, -R - 0.03, -(ZB - FACE) / 2 - 0.03] })); // pegs into the board
  g.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ZB);
  g.rotation.z = ang;
  return g;
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // ---- the empty stadium at night: the pitch, the stands without a crowd, the floodlights on ----
  g.add(M(new THREE.PlaneGeometry(160, 120), mapped(canvasTex(512, 512, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#4f7a36' : '#466f30'; c.fillRect((i * w) / 16, 0, w / 16, h); } }, { repeat: [4, 3] }), 0.9), { rot: [-PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(0.12, 60), matte('#eeeee6', 0.8), { rot: [-PI / 2, 0, 0], at: [-9, 0.004, 0], cast: false }));
  g.add(M(new THREE.RingGeometry(5.4, 5.52, 64), matte('#eeeee6', 0.8), { rot: [-PI / 2, 0, 0], at: [-9, 0.004, 0], cast: false }));
  g.add(tufts([-14, -4, 14, 14], 1500, 11, null, ['#4f7a36', '#5a8838', '#3f6a2c']));
  g.add(at(stand({ len: 90, rows: 11, seed: 21, fill: 0 }), 0, 0, -22));
  g.add(at(stand({ len: 60, rows: 9, seed: 22, fill: 0, roof: true }), -36, 0, 4, PI / 2), at(stand({ len: 60, rows: 9, seed: 23, fill: 0 }), 36, 0, 4, -PI / 2));
  for (const [x, z] of [[-30, -26], [30, -26], [-34, 26], [34, 26]]) { const f = floodlight(24, true); at(f, x, 0, z, Math.atan2(-x, -z)); g.add(f); }
  for (let i = 0; i < 8; i++) g.add(at(palm(10 + (i % 3) * 2, 40 + i), -42 + i * 12, 0, -34, i));
  // warm floods on the board from the front, a cool rim from behind
  const key = new THREE.SpotLight('#fff1d8', 900, 40, 0.5, 0.6, 2); key.position.set(4, 12, 16); key.target.position.set(0, 4.5, 0); g.add(key, key.target);
  const fill = new THREE.PointLight('#cfe0ff', 60, 30, 2); fill.position.set(-6, 5, 9); g.add(fill);

  // ---- the board: a tall navy panel on a plinth, brass trim, A-frame struts behind ----
  const BW = 5.2, BH = 9.0, B0 = 0.45;
  const board = new THREE.Group();
  g.add(board);
  board.add(M(rbox(BW + 0.8, B0, 1.6, 0.06), paint('#2a2c34', { roughness: 0.4 }), { at: [0, B0 / 2, 0.2] }));
  board.add(M(rbox(BW, BH, 0.3, 0.08), paint('#1d2a5e', { roughness: 0.28 }), { at: [0, B0 + BH / 2, 0] }));
  for (const [w, h, x, y] of [[BW + 0.16, 0.14, 0, B0], [BW + 0.16, 0.14, 0, B0 + BH], [0.14, BH, -BW / 2, B0 + BH / 2], [0.14, BH, BW / 2, B0 + BH / 2]]) board.add(M(rbox(w, h, 0.36, 0.04), brass(0.2), { at: [x, y, 0] }));
  for (const x of [-1.9, 1.9]) board.add(M(rbox(0.22, BH * 0.9, 0.22, 0.04), steel(0.35), { at: [x, B0 + BH * 0.44, -1.3], rot: [-0.26, 0, 0] }));
  // a field of faint stars on the panel, rivets round the edge
  const riv = [];
  for (let i = 0; i < 40; i++) { const k = i / 40; riv.push([-BW / 2 + 0.2 + k * (BW - 0.4), B0 + 0.2, FACE + 0.01], [-BW / 2 + 0.2 + k * (BW - 0.4), B0 + BH - 0.2, FACE + 0.01]); }
  board.add(scatter(new THREE.SphereGeometry(0.035, 8, 6), brass(0.25), riv.length, (i, d) => d.position.set(...riv[i])));

  // ---- the top row: NO DRAWS (left), the 87' 2-1 box (right), the hopper with the three balls between them ----
  const Y = (y) => B0 + y; // heights on the board
  const noDraws = plate([{ t: '', size: 0.1 }, { t: 'NO DRAWS', size: 0.62 }], 1.4, 1.25);
  at(noDraws, -1.45, Y(8.05), FACE);
  board.add(noDraws);
  // a big "=" on it, with a red ring and slash that pop on "banned"
  const eq = new THREE.Group();
  for (const y of [0.09, -0.09]) eq.add(M(rbox(0.5, 0.1, 0.06, 0.03), paint('#1d2a5e'), { at: [0, y, 0] }));
  const ring = M(new THREE.TorusGeometry(0.36, 0.055, 10, 40), paint('#d8352c'), {});
  const slash = M(rbox(0.72, 0.1, 0.07, 0.03), paint('#d8352c'), { rot: [0, 0, -0.78] });
  eq.add(ring, slash);
  at(eq, -1.45, Y(8.3), FACE + 0.16);
  board.add(eq);
  const box = new THREE.Group();
  box.add(M(rbox(1.7, 1.25, 0.4, 0.06), iron(), { at: [0, 0, 0.2] }));
  box.add(M(new THREE.PlaneGeometry(1.5, 1.05), new THREE.MeshBasicMaterial({ map: canvasTex(300, 210, (c, w, h) => { c.fillStyle = '#16182a'; c.fillRect(0, 0, w, h); c.font = '900 70px Poppins, Arial Black, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ff8a5a'; c.fillText("87'", w / 2, 78); c.fillStyle = '#ffd25a'; c.font = '900 92px Poppins, Arial Black, sans-serif'; c.fillText('2–1', w / 2, 180); }) }), { at: [0, 0, 0.41], cast: false }));
  at(box, 1.6, Y(8.05), FACE);
  board.add(box);
  // the hopper: a glass tube holding the three balls, fed from the box by a brass pipe
  const HX = 0, SLOT = (i) => [HX, Y(7.62) + i * 2 * R + 0.01];
  board.add(M(cyl(0.22, 1.2, 20, 0.22), glass('#cfe6f4', 0.3), { at: [HX, Y(8.05), ZB] }));
  for (const y of [7.46, 8.66]) board.add(M(new THREE.TorusGeometry(0.23, 0.035, 8, 24), brass(0.2), { at: [HX, Y(y), ZB], rot: [PI / 2, 0, 0] }));
  board.add(M(pipe([[0.75, Y(8.6), ZB], [0.4, Y(8.85), ZB], [HX, Y(8.85), ZB], [HX, Y(8.66), ZB]], 0.06, 10, 12), brass(0.2)));
  // the flap: a brass paddle on a pivot under the hopper, tipping toward the lane being played (a red handle on it)
  const FL = [HX, Y(7.2)];
  const flap = new THREE.Group();
  flap.add(M(rbox(0.7, 0.06, 0.5, 0.02), brass(0.18), {}), M(cyl(0.06, 0.6, 14).rotateX(PI / 2), steel(0.25), {}));
  flap.add(M(cyl(0.035, 0.4, 8), paint('#d8352c'), { at: [0, -0.22, 0.3] }), M(new THREE.SphereGeometry(0.07, 14, 10), paint('#d8352c'), { at: [0, -0.42, 0.3] }));
  flap.position.set(FL[0], FL[1] - R - 0.05, ZB);
  board.add(flap);

  // ---- three columns, side by side, never crossing: left (stay 2-1), middle (own goal 2-2), right (Grenada own goal 3-2) ----
  // each lane: the ball's centre path as [x, y] points (board heights); troughs go under the sloping legs
  const zig = (cx, s) => [[cx - s * 0.45, Y(5.55)], [cx + s * 0.45, Y(5.15)], [cx + s * 0.45, Y(4.65)], [cx - s * 0.45, Y(4.25)], [cx - s * 0.45, Y(3.75)], [cx + s * 0.45, Y(3.35)], [cx + s * 0.45, Y(2.85)], [cx - s * 0.45, Y(2.45)], [cx - s * 0.45, Y(1.62)]];
  const lanes = {
    L: [FL, [-0.45, Y(7.12)], [LX - 0.45, Y(6.98)], ...zig(LX, 1)],
    R: [FL, [0.45, Y(7.12)], [RX + 0.45, Y(6.98)], ...zig(RX, -1)],
  };
  board.add(trough([-0.3, Y(7.12)], [LX - 0.5, Y(6.98)]), trough([0.3, Y(7.12)], [RX + 0.5, Y(6.98)]));
  for (const k of ['L', 'R']) { const p = lanes[k]; for (const i of [3, 5, 7, 9]) board.add(trough(p[i], p[i + 1])); }
  // lane plates (dark ink on light): what happens in the last minutes, and the score it leaves
  const plates = [
    [plate([{ t: 'NO MORE GOALS', size: 0.5 }, { t: '2–1', size: 0.8 }], 1.4, 0.92), LX],
    [plate([{ t: 'BARBADOS OWN GOAL', size: 0.45 }, { t: '', size: 0.8 }], 1.4, 0.92), MX],
    [plate([{ t: 'GRENADA OWN GOAL', size: 0.46 }, { t: '3–2', size: 0.8 }], 1.4, 0.92), RX],
  ];
  for (const [p, x] of plates) { at(p, x, Y(6.3), FACE); board.add(p); }
  // the middle plate's score is a card that turns from 2-2 to 4-2
  const cTex = (txt) => canvasTex(220, 120, (c, w, h) => { c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, w, h); c.font = '900 92px Archivo Black, Arial Black, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1d2a5e'; c.fillText(txt, w / 2, h / 2 + 4); });
  const c22 = M(new THREE.PlaneGeometry(0.7, 0.38), new THREE.MeshBasicMaterial({ map: cTex('2–2') }), { at: [MX, Y(6.15), FACE + 0.1], cast: false });
  const c42 = M(new THREE.PlaneGeometry(0.7, 0.38), new THREE.MeshBasicMaterial({ map: cTex('4–2') }), { at: [MX, Y(6.15), FACE + 0.1], cast: false });
  board.add(c22, c42);
  // the middle: the EXTRA TIME funnel, the GOLDEN GOAL gate (one ball in, two out), the tray with its latch, a ramp
  board.add(M(lathe([[0.16, 0], [0.22, 0.18], [0.5, 0.48], [0.55, 0.55]], 32), paint('#e2862c', { side: THREE.DoubleSide }), { at: [MX, Y(5.05), ZB] }));
  const etPlate = plate([{ t: 'EXTRA TIME', size: 0.62 }], 1.0, 0.3, { bg: '#ffe2a8' });
  at(etPlate, MX, Y(5.3), ZB + 0.5);
  board.add(etPlate);
  const gate = new THREE.Group();
  gate.add(M(rbox(1.2, 0.72, 0.55, 0.06), paint('#f2c230', { roughness: 0.22 }), {}));
  gate.add(M(new THREE.PlaneGeometry(1.0, 0.48), mapped(signTex([{ t: 'GOLDEN GOAL', size: 0.5 }, { t: '= 2 GOALS', size: 0.72 }], { w: 512, h: 246, bg: '#fff3d2', fg: '#7a3a00', border: '#7a3a00' }), 0.4), { at: [0, 0, 0.28], cast: false }));
  for (const x of [-0.42, 0.42]) gate.add(M(cyl(0.21, 0.26, 18), brass(0.2), { at: [x, -0.46, 0] }));
  gate.add(M(cyl(0.2, 0.2, 18), brass(0.2), { at: [0, 0.45, 0] }));
  const gateGlow = M(rbox(1.28, 0.8, 0.5, 0.06), glow('#ffd25a', 1.6), { at: [0, 0, -0.04] });
  gate.add(gateGlow);
  at(gate, MX, Y(4.4), ZB);
  board.add(gate);
  const TRAY = Y(3.4);
  board.add(M(rbox(1.3, 0.07, 0.46, 0.02), paint('#2457c8', { roughness: 0.25 }), { at: [MX, TRAY - R - 0.035, ZB] }));
  board.add(M(rbox(0.07, 0.3, 0.46, 0.02), paint('#2457c8', { roughness: 0.25 }), { at: [MX - 0.65, TRAY - R + 0.1, ZB] }));
  const latchG = new THREE.Group();
  latchG.add(M(rbox(0.06, 0.34, 0.42, 0.02), steel(0.25), { at: [0, 0.17, 0] }));
  latchG.position.set(MX + 0.62, TRAY - R - 0.02, ZB);
  board.add(latchG);
  const MOUT = [[MX + 0.6, Y(2.95)], [MX - 0.5, Y(2.55)], [MX - 0.5, Y(1.62)]];
  board.add(trough(MOUT[0], MOUT[1]));
  // the bins at the foot of each column
  const bin = (lines, col, x, ok) => {
    const b = new THREE.Group();
    b.add(M(rbox(1.4, 0.75, 0.62, 0.06), paint(col, { roughness: 0.22 }), { at: [0, 0, 0.31] }));
    b.add(M(rbox(1.2, 0.04, 0.5, 0.02), matte('#14161e', 0.6), { at: [0, 0.37, 0.31] }));
    const p = plate(lines, 1.25, 0.6); p.position.set(0, -0.72, 0.64); b.add(p);
    const lamp = M(new THREE.SphereGeometry(0.12, 14, 10), glow(ok ? '#7dff9a' : '#ff6b5a', 3), { at: [0.5, 0.48, 0.4] });
    lamp.visible = false;
    b.add(M(cyl(0.05, 0.1, 10), iron(), { at: [0.5, 0.39, 0.4] }), lamp);
    at(b, x, Y(1.05), FACE);
    board.add(b);
    return lamp;
  };
  const lampL = bin([{ t: 'WIN BY 1', size: 0.55 }, { t: 'OUT', size: 0.8, color: '#c8302c' }], '#c8302c', LX, false);
  const lampM = bin([{ t: 'WIN BY 2', size: 0.55 }, { t: 'THROUGH', size: 0.7, color: '#1f8a44' }], '#2f9a52', MX, true);
  const lampR = bin([{ t: 'WIN BY 1', size: 0.55 }, { t: 'OUT', size: 0.8, color: '#c8302c' }], '#c8302c', RX, false);

  // ---- the balls, keyed along the tracks; between keys a ball speeds up (gravity) unless the key says 'ease' ----
  const run = (keys) => (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, a] = keys[i], [t1, b, how] = keys[i + 1];
      if (t > t1) continue;
      const u = (t - t0) / (t1 - t0), k = how === 'ease' ? ease(u) : u * (0.4 + 0.6 * u);
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    return keys[keys.length - 1][1];
  };
  const tM = W.tie, GATE_IN = W.first, GATE_OUT = W.counted + 0.02, OPEN = W.plus + 0.05;
  const tL = W.so + 0.02, tR = W.grenada3 - 0.15;
  // the queue in the hopper: M at the bottom, then L, then R; each moves down a slot when the one below leaves
  const down = (slot0, tDowns) => (t) => { let s = slot0; for (const td of tDowns) s -= ease((t - td) / 0.2); return SLOT(s); };
  const along = (path, t0, t1) => { // spread a lane's points over t0..t1 by distance (falls and rolls alike)
    const d = [0]; for (let i = 1; i < path.length; i++) d.push(d[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    return path.map((p, i) => [t0 + (t1 - t0) * (d[i] / d[d.length - 1]) ** 0.9, p]);
  };
  const laneBall = (path, slot0, downs, t0, t1) => { const q = down(slot0, downs), k = run([[t0 - 0.01, q(t0)], ...along(path, t0 + 0.12, t1)]); return (t) => (t < t0 ? q(t) : k(t)); };
  const ballM = (t) => (t < tM ? SLOT(0) : run([[tM, SLOT(0)], [tM + 0.15, FL], [tM + 0.5, [MX, Y(5.6)]], [GATE_IN, [MX, Y(4.85)], 'ease']])(t));
  const ballL = laneBall(lanes.L, 1, [tM + 0.15], tL, W.short - 0.05);
  const ballR = laneBall(lanes.R, 2, [tM + 0.15, tL + 0.15], tR, W.still - 0.05);
  const out2 = (i) => run([[GATE_OUT, [MX + (i ? 0.42 : -0.42), Y(4.05)]], [GATE_OUT + 0.3, [MX + (i ? 0.25 : -0.3), TRAY], 'ease'], [OPEN + i * 0.22, [MX + (i ? 0.25 : -0.3), TRAY]], [OPEN + 0.3 + i * 0.22, [MX + 0.72, TRAY]],
    [OPEN + 0.55 + i * 0.22, MOUT[0]], [OPEN + 0.95 + i * 0.22, MOUT[1]], [W.four2 - 0.15 + i * 0.12, MOUT[2]]]);
  const balls = [];
  const mk = (f, from, to) => { const b = football(R); b.userData.floats = true; board.add(b); balls.push({ b, f, from, to }); };
  mk(ballM, -Infinity, GATE_IN + 0.05);
  mk(out2(0), GATE_OUT - 0.02, Infinity);
  mk(out2(1), GATE_OUT - 0.02, Infinity);
  mk(ballL, -Infinity, Infinity);
  mk(ballR, -Infinity, Infinity);
  const flapAngle = (t) => {
    const k = (a, d) => ease((t - a) / 0.25) * d;
    if (t < tL - 0.3) return 0;
    if (t < tR - 0.4) return k(tL - 0.3, 0.4);
    return 0.4 - k(tR - 0.35, 0.8);
  };

  timed.push((t) => {
    for (const { b, f, from, to } of balls) {
      b.visible = t >= from && t < to;
      if (!b.visible) continue;
      const p = f(t);
      b.position.set(p[0], p[1], ZB);
      b.children[0].rotation.z = -(p[0] + p[1] * 0.7) / R; // turning with the distance rolled
    }
    flap.rotation.z = flapAngle(t);
    const nd = ease((t - (W.banned - 0.1)) / 0.25);
    ring.scale.setScalar(Math.max(0.001, nd)); slash.scale.set(Math.max(0.001, nd), 1, 1);
    gateGlow.visible = t > GATE_IN && t < GATE_OUT + 0.6;
    latchG.rotation.z = -1.2 * ease((t - (OPEN - 0.15)) / 0.2);
    c22.visible = t < W.four2 - 0.05; c42.visible = !c22.visible;
    lampL.visible = t > W.short - 0.05;
    lampM.visible = t > W.four2 - 0.05;
    lampR.visible = t > W.still - 0.05;
  });

  // ---- the flight: in at the top, down the middle to the gate, back to see the columns play out ----
  const shots = [{
    name: 'reveal: the rule as a marble run', from: CUT.s10, to: CUT.back, in: 'cut', mood: FLOOD, shadow: 14, pace: 'push',
    // the top of the board whole (NO DRAWS and the 2-1 box), one push down the middle onto the gate, then back to all
    // three lanes at once and a slow push: the lamps and pills pick the lane, the camera does not slide between them
    T: [CUT.s10, W.draws, W.counted, W.short, W.four2, W.still, CUT.back],
    pos: [[0, Y(7.3), 9.8], [0, Y(6.7), 8.3], [0, Y(5.0), 5.9], [0, Y(4.15), 11.8], [0, Y(4.0), 10.9], [0.25, Y(3.95), 10.0], [0.25, Y(3.95), 9.9]],
    look: [[0, Y(7.0), 0], [0, Y(6.35), 0], [0, Y(4.6), 0], [0, Y(3.6), 0], [0, Y(3.55), 0], [0.25, Y(3.55), 0], [0.25, Y(3.55), 0]],
    fov: [48, 48, 48, 48, 48, 48, 48], focus: [9.7, 8.2, 5.8, 11.7, 10.8, 9.9, 9.8], K: 40, band: 0.03,
  }];
  const labels = [
    ['NO DRAWS', { at: [-1.6, Y(7.15), 1.0], from: W.banned, to: W.tie - 0.1, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['EXTRA TIME', { at: [0.9, Y(5.6), 1.0], from: W.extra2, to: W.first - 0.1, size: 0.05, rim: '#f2c230' }],
    ['1 GOAL = 2', { at: [1.05, Y(4.75), 1.2], from: W.counted, to: W.so - 0.05, size: 0.06, rim: '#f2c230', icon: 'tri' }],
    ['ONE GOAL SHORT', { at: [LX, Y(2.1), 1.4], from: W.short, to: W.but2 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['4–2', { at: [MX, Y(2.1), 1.4], from: W.four2, to: W.grenada3 - 0.1, size: 0.07, rim: '#49d67c', icon: 'tick' }],
    ['STILL ONE SHORT', { at: [RX, Y(2.1), 1.4], from: W.still, to: CUT.back - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
