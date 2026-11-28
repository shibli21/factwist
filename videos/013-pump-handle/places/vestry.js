// 013 place: the VESTRY ROOM of St James's parish, evening of 7 September 1854. One flight (CUT.s4 to s5):
//   Snow, at the end of the board table, holds up his list and asks them to shut the pump; the guardians shake their
//   heads and laugh ("They didn't believe him"); the chairman points up at the air, smug ("Everyone knew it was the air").
// Local space: floor y = 0, back wall at z = -2.8, side walls at x = -3.6 and +3.6, cameras at +z. The guardians sit
// behind the long table (z = -1.75) facing +z; Snow stands in front of it, a step right of the middle, facing -x (profile).
// The camera pushes in from the door along the line: Snow near, the guardians behind him, the chairman last.
// The guardians' words and gestures are dramatised (see script.md).
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint, smoke } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { SNOW_IN, GUARD, room, fireplace, candlestick, carafe, listSheet, HEAVY } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const VESTRY_LIGHT = {
  ...MOOD.ROOM, sunDir: dir(28, 42), sun: '#ffd8a4', sunI: 2.6,
  top: '#6a4a40', hor: '#e0bc90', gnd: '#3d2e2a', glow: 0.6, disc: 0, envI: 0.95,
  haze: '#8a6a54', hazeD: 0.01, charTint: '#fff0d8', charShadow: [0.68, 0.62, 0.66], bloom: 0.7, exposure: 1.06, sat: 1.1,
};
const ZB = -2.8, X0 = -3.6, X1 = 3.6, H = 3.6;
const TBL = { x: 0, z: -1.05, w: 4.2, d: 1.15, h: 0.78 };
const SEATS = [-1.6, -0.8, 0, 0.8, 1.6];
const SNOW_AT = [0.95, 0, 0.3]; // in front of the table, side-on to us: the guardians stand behind him in depth

export function buildVestry() {
  const { g } = room({ X0, X1, ZB, H, paper: '#5a3a3a', stripe: '#663f40', dado: '#3a2218', floor: '#6a4428', seed: 21 });
  const timed = [];
  // ---- back wall: two night windows, the fireplace between them, portraits, the board's name ----
  for (const x of [-2.2, 2.2]) {
    const w = F.sashWindow({ w: 1.2, sill: 1.0, top: 2.9, blind: 2.6, wall: 0.2, curtain: '#2e4a3a' });
    w.position.set(x, 0, ZB);
    g.add(w);
    g.add(M(new THREE.PlaneGeometry(1.3, 2.0), matte('#1a2440', 1, { emissive: new THREE.Color('#1a2a50'), emissiveIntensity: 0.6 }), { at: [x, 1.95, ZB - 0.21], cast: false }));
  }
  const fp = fireplace();
  at(fp, 0, 0, ZB + 0.18);
  g.add(fp);
  const clock = F.wallClock(0.16);
  clock.position.set(0, 1.38, ZB + 0.3); // on the mantel
  g.add(clock);
  for (const x of [-0.6, 0.6]) g.add(at(candlestick(true), x, 1.22, ZB + 0.3));
  const boardSign = M(new THREE.PlaneGeometry(2.0, 0.42), mapped(signTex(['PARISH OF ST JAMES', 'BOARD OF GUARDIANS'], { w: 1024, h: 216, bg: '#2a1a16', fg: '#f0c860', border: '#c9a040' }), 0.4), { at: [0, 3.05, ZB + 0.02], cast: false });
  g.add(boardSign);
  const portrait = (x, y, seed, coat) => { const p = F.framed(0.62, 0.8, (c, w, h) => { c.fillStyle = '#3a3a2a'; c.fillRect(0, 0, w, h); c.fillStyle = coat; c.beginPath(); c.ellipse(w / 2, h * 0.95, w * 0.42, h * 0.38, 0, 0, 6.28); c.fill(); c.fillStyle = '#e8d8c0'; c.beginPath(); c.arc(w / 2, h * 0.42, w * 0.22, 0, 6.28); c.fill(); c.fillStyle = '#6a6060'; c.fillRect(w * 0.28, h * 0.18, w * 0.44, h * 0.08); }, { gilt: true, seed }); p.position.set(x, y, ZB); g.add(p); };
  portrait(-1.1, 2.15, 1, '#2a2a3a'); portrait(1.1, 2.15, 2, '#5a2a2a');
  // side walls: the parish map, a bookcase, a coat stand with toppers, a long-case clock
  const pmap = F.framed(1.4, 1.0, (c, w, h) => {
    c.fillStyle = '#e9dcc0'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8a7a5a'; c.lineWidth = 10;
    for (const x of [0.25, 0.55, 0.8]) { c.beginPath(); c.moveTo(w * x, 0); c.lineTo(w * x, h); c.stroke(); }
    for (const y of [0.35, 0.7]) { c.beginPath(); c.moveTo(0, h * y); c.lineTo(w, h * y); c.stroke(); }
    c.fillStyle = '#2a2430'; c.font = `${h * 0.09}px ${HEAVY}`; c.fillText('ST JAMES', w * 0.06, h * 0.12);
  }, { seed: 3 });
  pmap.position.set(X0, 2.0, 0.2);
  pmap.rotation.y = Math.PI / 2;
  g.add(pmap);
  const bc = F.bookcase({ w: 1.6, h: 2.4, seed: 7 });
  at(bc, X0 + 0.2, 0, -1.6, Math.PI / 2);
  g.add(bc);
  const cs = F.coatStand({ coat: '#3a3a4a', scarf: '#7a2a2a', hat: '#1d1c24' });
  at(cs, X1 - 0.45, 0, -2.3);
  g.add(cs);
  for (let i = 0; i < 2; i++) g.add(M(lathe([[0.17, 0], [0.18, 0.02], [0.115, 0.04], [0.11, 0.2], [0, 0.2]], 20), paint('#1d1c24', { roughness: 0.35 }), { at: [X1 - 0.85 + i * 0.36, 0.02, -2.55] })); // toppers on the floor by the stand
  const lc = G(M(rbox(0.5, 2.1, 0.32, 0.03), F.wood('#4a2418', 721), { at: [0, 1.05, 0] }), M(new THREE.CircleGeometry(0.16, 24), matte('#efe6cf', 0.5), { at: [0, 1.75, 0.17], cast: false }), M(new THREE.TorusGeometry(0.17, 0.015, 8, 24), brass(0.2), { at: [0, 1.75, 0.17] }));
  at(lc, X1 - 0.2, 0, 0.6, -Math.PI / 2);
  g.add(lc);
  g.add(at(F.rug(5.2, 2.8, { seed: 9, field: '#2e3e5a', border: '#7a3530' }), 0, 0, -0.9));
  // the gasolier over the table
  const gas = new THREE.Group();
  gas.position.set(0, H, -1.05);
  gas.add(M(cyl(0.02, 0.7, 8), brass(0.2), { at: [0, -0.35, 0] }));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; gas.add(M(cyl(0.012, 0.5, 6), brass(0.2), { at: [Math.cos(a) * 0.25, -0.7, Math.sin(a) * 0.25], rot: [0, -a, Math.PI / 2] })); gas.add(M(new THREE.SphereGeometry(0.07, 12, 10), glow('#ffe0a8', 2.4), { at: [Math.cos(a) * 0.5, -0.68, Math.sin(a) * 0.5], cast: false })); }
  g.add(gas);
  const L1 = new THREE.PointLight('#ffd8a0', 5, 7, 2); L1.position.set(0, 2.8, -1.0);
  const L2 = new THREE.PointLight('#ff9a50', 2, 4, 2); L2.position.set(0, 0.5, ZB + 0.8);
  g.add(L1, L2);

  // ---- the board table: green baize, papers, inkwells, candles, a water carafe ----
  const tbl = new THREE.Group();
  at(tbl, TBL.x, 0, TBL.z);
  g.add(tbl);
  const tw = F.wood('#4a2418', 731, 0.35, 0.7);
  tbl.add(M(rbox(TBL.w, 0.06, TBL.d, 0.02), tw, { at: [0, TBL.h - 0.03, 0] }));
  tbl.add(M(new THREE.PlaneGeometry(TBL.w - 0.14, TBL.d - 0.14), matte('#2f6a3a', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, TBL.h + 0.002, 0], cast: false }));
  for (const x of [-1, 0, 1]) for (const z of [-1, 1]) tbl.add(M(lathe([[0.05, 0], [0.06, 0.05], [0.04, 0.15], [0.035, 0.6], [0.05, 0.7]], 12), tw, { at: [x * (TBL.w / 2 - 0.12), 0, z * (TBL.d / 2 - 0.1)] }));
  tbl.add(F.blob(TBL.w + 0.4, TBL.d + 0.4, { opacity: 0.4 }));
  SEATS.forEach((x, i) => {
    tbl.add(at(F.paperStack({ w: 0.3, d: 0.4, h: 0.03, seed: 50 + i }), x - 0.05, TBL.h, -0.18, 0.1 * (i - 2)));
    tbl.add(at(F.inkwell(), x + 0.26, TBL.h, -0.3, 0.3));
  });
  for (const x of [-1.2, 1.2]) tbl.add(at(candlestick(true), x, TBL.h, 0.15));
  tbl.add(at(carafe(), -0.4, TBL.h, 0.25));
  for (const x of [-0.2, 0.3]) tbl.add(M(lathe([[0.001, 0], [0.03, 0], [0.035, 0.1], [0.032, 0.1], [0.026, 0.004], [0.001, 0.004]], 14), glass('#dfeef0', 0.45), { at: [x, TBL.h, 0.3], cast: false }));
  const ledger = G(M(rbox(0.5, 0.06, 0.36, 0.01), matte('#5a2a2a', 0.6)), M(rbox(0.48, 0.05, 0.34, 0.005), matte('#efe6cf', 0.8), { at: [0.01, 0.005, 0] }));
  tbl.add(at(ledger, 0.02, TBL.h + 0.03, 0.05, 0.05));
  tbl.add(M(cyl(0.012, 0.26, 6), matte('#efe6cf', 0.7), { at: [0.35, TBL.h + 0.02, -0.05], rot: [0, 0.6, Math.PI / 2] })); // a quill
  const lights = [-1.2, 1.2].map((x) => { const l = new THREE.PointLight('#ffc070', 1.4, 2.5, 2); l.position.set(x, TBL.h + 0.5, TBL.z + 0.15); g.add(l); return l; });
  // chairs: one behind each guardian, the chairman's taller
  SEATS.forEach((x, i) => {
    const ch = F.sideChair({ seat: 0.5, pad: i === 2 ? '#7a2a2a' : '#3a4a2a' });
    at(ch, x, 0, -1.95, 0);
    if (i === 2) ch.scale.set(1.1, 1.25, 1.1);
    g.add(ch);
  });

  // ---- people ----
  const cast = makeCast(g);
  const snow = cast.add('snow', makeStickman(SNOW_IN), { at: SNOW_AT, yaw: -0.4, face: 'calm' });
  const guards = SEATS.map((x, i) => {
    const r = cast.add('g' + i, makeStickman(GUARD[i]), { at: [x, 0, -1.78], yaw: 0, face: i === 2 ? 'stern' : 'deadpan' });
    r.at(-10).sit({ seat: 0.5 });
    r.at(-1).lookAt(snow, { dur: W.believe - 0.4 - (-1) });
    r.at(W.believe - 0.35).lookAt([x * 0.4, 1.4, 3.0]);
    if (i !== 2) r.at(-1).reach([x + (i < 2 ? 0.12 : -0.12), TBL.h + 0.02, -1.25], { hand: i < 2 ? 'L' : 'R' });
    return r;
  });
  const list = listSheet();
  g.add(list);
  cast.attach(list, -10, snow.actor.sockets.handL, { pos: [0, 0.1, 0.03], rot: [-0.3, 0, 0] });
  snow.at(-1).carry({ hand: 'L', carry: [0.5, -0.15, 0.6] }).lookAt([0.8, 1.5, 4.0]); // (toward us: the face reads)
  snow.at(CUT.s4 + 0.1).says(2.0);
  snow.at(W.told - 0.3).lookAt([0.6, 1.5, 4.0], { dur: 2 });
  snow.at(W.shut - 0.45).point([0.45, TBL.h + 0.2, -1.0], { hand: 'R', hold: 1.0 });
  snow.at(W.believe).face('worried').lookAt(guards[1], { dur: 1.2 });
  snow.at(W.everyone + 0.2).lookAt(guards[2], { dur: 1.6 });
  const [g0, g1, g2, g3, g4] = guards;
  g3.at(W.believe - 0.3).shakeHead(3).face('smug');
  g1.at(W.believe - 0.15).laugh(1.4);
  g4.at(W.believe - 0.05).shakeHead(2).face('stern');
  g0.at(W.believe + 0.1).lookAt(g1, { dur: 1.0 }).face('smug');
  g0.at(W.everyone + 0.3).lookAt(snow, { dur: 1.5 });
  g2.at(W.believe - 0.2).shakeHead(2);
  g2.at(W.everyone - 0.1).lookAt([0.3, 1.5, 3.0], { dur: 1.6 }).face('smug').says(1.3);
  g2.at(W.everyone).point([0.25, 2.9, -0.6], { hand: 'L', hold: 1.4 });
  g2.at(W.air - 0.1).lookAt(snow, { dur: 1 });

  // ---- effects: candle and gas glints, a curl of smoke from the fire ----
  const fsm = smoke({ at: [0, 0.6, ZB + 0.2], rate: 3, life: 2, rise: 0.3, size: [0.1, 0.4], color: ['#a8a0a0', '#706868'], opacity: 0.18, seed: 4, soft: true });
  g.add(fsm.g);
  const stars = glint([{ at: [-0.4, TBL.h + 0.22, TBL.z + 0.25], size: 0.18, t0: CUT.s4 + 0.3, every: 2.2 }, { at: [0.25, 3.0, -1.0], size: 0.25, t0: W.everyone + 0.25 }]);
  g.add(stars.g);
  timed.push((t) => { fsm.update(t); stars.update(t); lights.forEach((l, i) => { l.intensity = 1.4 * (0.92 + 0.08 * Math.sin(t * 9 + i * 2)); }); });

  const shots = [{
    name: 'vestry: shut the pump; they do not believe him; it is the air', from: CUT.s4, to: CUT.s5, in: 'cut', mood: VESTRY_LIGHT, shadow: 8, hazeD: 0.01,
    T: [CUT.s4, W.board, W.believe, W.everyone + 0.3, CUT.s5],
    pos: [[0.35, 1.65, 6.0], [0.25, 1.62, 5.5], [0.1, 1.55, 5.0], [0.0, 1.55, 4.6], [0.0, 1.55, 4.4]],
    look: [[0.2, 1.2, -1.0], [0.15, 1.22, -1.4], [0.0, 1.2, -1.7], [0.0, 1.35, -1.75], [0.0, 1.38, -1.75]],
    fov: [48, 48, 46, 46, 46], focus: [7.2, 6.9, 6.6, 6.3, 6.1], K: [56, 52, 52, 54, 54], pace: 'push', band: 0.06,
  }];
  const labels = [
    ['7 SEPTEMBER 1854', { at: [0.4, 2.45, -1.7], from: CUT.s4 + 0.1, to: W.shut - 0.25, size: 0.05 }],
    ['SHUT THE PUMP', { at: (t) => [SNOW_AT[0], 2.15, SNOW_AT[2]], from: W.shut - 0.2, to: W.believe - 0.1, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ["IT'S THE AIR", { at: [0, 2.15, -1.75], from: W.everyone + 0.25, to: CUT.s5 - 0.03, size: 0.055 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
