// 039 place: the POST OFFICE (generic, no postal-service branding), one flight (CUT.s7): David heaves a tub of envelopes
// full of barcodes onto the counter; the clerk stamps them.
// Local space: floor y = 0, back wall z = -3.2 (P.O. boxes, posters, clock, calendar), the counter along x at z = -0.9.
import * as THREE from 'three';
import { paint, matte, mapped, steel, brass, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { M, G, at, rbox, cyl, pipe, F, rng, TAU, sign, DAVID, POSTIE, upright, envelope, mailSack, calendar, roomShell, streetView, plant } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const POST = {
  ...MOOD.ROOM, sunDir: dir(-20, 50), sun: '#fff6e6', sunI: 2.3,
  top: '#d6dee6', hor: '#f0f0ea', gnd: '#62666e', glow: 0.5, disc: 0, envI: 1.15,
  haze: '#e2e6ea', hazeD: 0.005, charTint: '#fffaf2', charShadow: [0.78, 0.78, 0.84], bloom: 0.45, exposure: 0.84, sat: 1.12,
};
const CT = 0.92, CZ = -0.9; // counter top, counter centre z; x from -1.9 to 1.0
const TUB_AT = [0.82, CT, -0.85];
const DAV0 = [2.6, 0, 0.45], DAV1 = [1.36, 0, -0.48];

function tub() {
  const g = new THREE.Group(), m = paint('#e9e6de', { roughness: 0.4 });
  g.add(M(rbox(0.5, 0.02, 0.34, 0.006), m, { at: [0, 0.01, 0] }));
  for (const s of [-1, 1]) { g.add(M(rbox(0.5, 0.2, 0.015, 0.005), m, { at: [0, 0.1, s * 0.17] })); g.add(M(rbox(0.015, 0.2, 0.34, 0.005), m, { at: [s * 0.25, 0.1, 0] })); }
  for (let i = 0; i < 14; i++) { const e = envelope(0.3, 0.17, i % 3 ? '#f4ead2' : '#e9f0f8'); e.rotation.set(0, Math.PI / 2, 0.08 * Math.sin(i * 2)); e.position.set(-0.22 + i * 0.032, 0.1, 0); g.add(e); }
  return g;
}
function poBoxes(cols = 8, rows = 6) {
  const g = new THREE.Group(), w = cols * 0.26, h = rows * 0.22;
  g.add(M(rbox(w + 0.08, h + 0.08, 0.1, 0.01), paint('#6e4127', { roughness: 0.35 }), { at: [0, h / 2, 0] }));
  const plate = brass(0.25);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = -w / 2 + 0.13 + i * 0.26, y = 0.11 + j * 0.22;
    g.add(M(rbox(0.22, 0.18, 0.02, 0.004), plate, { at: [x, y, 0.06] }));
    g.add(M(rbox(0.12, 0.05, 0.01, 0.003), glass('#2a3440', 0.8), { at: [x, y + 0.04, 0.072], cast: false }));
    g.add(M(cyl(0.012, 0.012, 8), matte('#2a2026', 0.4), { at: [x + 0.06, y - 0.04, 0.074], rot: [Math.PI / 2, 0, 0], cast: false }));
  }
  return g;
}

export function buildPost() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -3.6, x1: 3.6, back: -3.2, front: 4.6, h: 3.0, wall: '#dfe6ea', dado: '#2f5d8a', floor: '#d6d0c2', floor2: '#c7bfae', windows: [{ x: 2.6, w: 1.3, y0: 1.2, y1: 2.5 }], view: streetView(13), ceiling: '#f2f2ee', seed: 3, tile: 0.7 });
  g.add(room.g);
  // the counter: the hero. A panelled front with a brass kick rail, a top with a scale, stamp and pad, envelopes, a bell
  const ctr = new THREE.Group(), wd = F.wood(F.WALNUT, 51);
  ctr.add(M(rbox(2.9, CT - 0.05, 0.6, 0.02), wd, { at: [0, (CT - 0.05) / 2, 0] }), M(rbox(3.0, 0.06, 0.7, 0.015), paint('#2a3a4a', { roughness: 0.2 }), { at: [0, CT - 0.03, 0] }));
  for (let i = 0; i < 5; i++) ctr.add(M(rbox(0.46, 0.6, 0.02, 0.01), F.wood(F.OAK, 52 + i), { at: [-1.15 + i * 0.575, 0.5, 0.305] }));
  ctr.add(M(cyl(0.02, 2.9, 10), brass(0.2), { at: [0, 0.12, 0.34], rot: [0, 0, Math.PI / 2] }));
  g.add(at(ctr, -0.45, 0, CZ));
  const scale = G(M(rbox(0.36, 0.08, 0.3, 0.02), paint('#c44140'), { at: [0, 0.04, 0] }), M(rbox(0.3, 0.02, 0.26, 0.01), steel(0.2), { at: [0, 0.09, 0] }), M(cyl(0.09, 0.03, 24), paint('#f4efe2'), { at: [0, 0.06, 0.16], rot: [Math.PI / 2, 0, 0] }), M(rbox(0.008, 0.07, 0.004, 0.002), paint('#c44140'), { at: [0, 0.08, 0.178], rot: [0, 0, 0.5] }));
  g.add(at(scale, -1.4, CT, CZ - 0.05, 0.1));
  const stamp = F.rubberStamp({ w: 0.3, d: 0.12 });
  g.add(at(F.inkPad(0.3, 0.16), -0.3, CT, CZ - 0.12), at(stamp, 0.05, CT, CZ - 0.18));
  g.add(at(F.paperStack({ w: 0.26, d: 0.16, h: 0.05, seed: 7, color: '#f4ead2' }), -0.75, CT, CZ - 0.05, 0.1));
  const bell = G(M(lathe0(), brass(0.15)), M(cyl(0.06, 0.012, 20), matte('#1c1b20', 0.5), { at: [0, 0.006, 0] }));
  g.add(at(bell, -0.2, CT, CZ + 0.2));
  g.add(at(G(M(new THREE.PlaneGeometry(0.4, 0.18), mapped(sign(['POSTAGE'], { w: 512, h: 220, bg: '#2f5d8a', fg: '#ffffff', border: '#f6d36a' }), 0.5), { cast: false })), -0.9, CT + 0.28, CZ + 0.3));
  g.add(M(cyl(0.008, 0.28, 6), steel(0.2), { at: [-0.9, CT + 0.14, CZ + 0.29] }));
  // the back wall: P.O. boxes, posters, the clock, a MAY 1999 calendar, a letter slot; mail sacks and a hamper
  room.wall(-2.2, 0.55, poBoxes(6, 7), 0.0);
  room.wall(0.35, 1.9, F.framed(0.62, 0.86, (c, w, h) => { c.fillStyle = '#f3ecd8'; c.fillRect(0, 0, w, h); c.fillStyle = '#c44140'; c.font = `800 ${w * 0.13}px Poppins, sans-serif`; c.textAlign = 'center'; c.fillText('MAIL', w / 2, h * 0.2); c.fillText('EARLY', w / 2, h * 0.34); c.fillStyle = '#2f5d8a'; c.fillRect(w * 0.2, h * 0.45, w * 0.6, h * 0.35); c.fillStyle = '#f4ead2'; c.beginPath(); c.moveTo(w * 0.2, h * 0.45); c.lineTo(w * 0.5, h * 0.65); c.lineTo(w * 0.8, h * 0.45); c.fill(); }, { frame: '#2a2a30' }), 0.0);
  const clock = F.wallClock(0.22);
  room.wall(1.3, 2.45, clock, 0.02);
  const cal = calendar({ circle: false });
  room.wall(1.3, 1.65, cal, 0.02);
  room.wall(-0.6, 1.05, G(M(rbox(0.5, 0.12, 0.04, 0.01), brass(0.2)), M(rbox(0.38, 0.04, 0.05, 0.005), matte('#1c1b20'), { at: [0, -0.01, 0.01] }), M(new THREE.PlaneGeometry(0.4, 0.1), mapped(sign(['LETTERS'], { w: 512, h: 128, bg: '#1c1b20', fg: '#f6c35a', border: null }), 0.4), { at: [0, 0.14, 0.02], cast: false })), 0.02);
  const hamper = G(M(rbox(0.9, 0.6, 0.6, 0.03), matte('#c9b48a', 0.95), { at: [0, 0.5, 0] }), M(rbox(0.94, 0.04, 0.64, 0.01), steel(0.3), { at: [0, 0.8, 0] }), ...[[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]].map(([x, z]) => M(cyl(0.05, 0.04, 12), matte('#1c1b20'), { at: [x, 0.05, z], rot: [Math.PI / 2, 0, 0] })));
  g.add(at(hamper, -2.6, 0, -1.6, 0.2), at(mailSack({ s: 0.9 }), -2.75, 0.75, -1.65), at(mailSack({ s: 0.8, color: '#9a8a66' }), -2.35, 0.75, -1.5, 0.6), at(mailSack({ s: 1.0 }), 2.9, 0, -2.6, 0.3), at(mailSack({ s: 0.85, color: '#7a6a4a' }), 3.25, 0, -2.2, -0.5));
  // rope stanchions in front, a bench, a plant, a stamp machine
  const post = (x, z) => G(M(cyl(0.18, 0.04, 20), brass(0.2), { at: [x, 0.02, z] }), M(cyl(0.03, 0.95, 10), brass(0.2), { at: [x, 0.5, z] }), M(new THREE.SphereGeometry(0.05, 12, 8), brass(0.2), { at: [x, 1.0, z] }));
  const SP = [[-3.1, 0.7], [-2.2, 0.7], [-1.3, 0.7]];
  for (const [x, z] of SP) g.add(post(x, z));
  for (let i = 0; i < SP.length - 1; i++) { const a = SP[i], b = SP[i + 1]; g.add(M(pipe([[a[0], 0.92, a[1]], [(a[0] + b[0]) / 2, 0.72, a[1]], [b[0], 0.92, b[1]]], 0.025, 8, 16), paint('#a3262a', { roughness: 0.5 }))); }
  g.add(at(G(M(rbox(1.4, 0.06, 0.4, 0.01), F.wood(F.OAK, 61), { at: [0, 0.45, 0] }), ...[-0.6, 0.6].map((x) => M(rbox(0.06, 0.45, 0.36, 0.01), steel(0.3), { at: [x, 0.22, 0] }))), 3.0, 0, 0.9, -Math.PI / 2));
  g.add(at(plant(9, 1.3), -3.2, 0, 1.4));
  const vend = G(M(rbox(0.6, 1.6, 0.45, 0.03), paint('#3f6a8a'), { at: [0, 0.8, 0] }), M(rbox(0.4, 0.3, 0.02, 0.01), glass('#cfeaf8', 0.6), { at: [0, 1.2, 0.23] }), M(rbox(0.3, 0.1, 0.02, 0.01), glow('#ffe7b0', 1.4), { at: [0, 0.85, 0.23] }), M(new THREE.PlaneGeometry(0.44, 0.12), mapped(sign(['STAMPS'], { w: 512, h: 140, bg: '#f6d36a', fg: '#2a2430', border: null }), 0.5), { at: [0, 1.48, 0.231], cast: false }));
  g.add(at(vend, 2.0, 0, -2.85));

  // ---- the people ----
  const cast = makeCast(g);
  const dav = cast.add('david', makeStickman(DAVID), { at: DAV0, yaw: -2.2, face: 'happy' });
  const clerk = cast.add('clerk', makeStickman(POSTIE), { at: [0.15, 0, -1.55], yaw: 0.15, face: 'calm' });
  const t = tub();
  g.add(t);
  cast.attach(t, -10, dav.actor.sockets.handR, { spin: upright(dav.actor, [0, -0.12, 0.22]) });
  dav.at(-10).carry({ hand: 'R', carry: [0.05, -0.2, 0.6] });
  dav.at(CUT.s7 + 0.1).walkTo(DAV1, { speed: 1.3, yaw: -Math.PI / 2 });
  dav.at(CUT.s7 + 0.1).lookAt([-0.2, 1.4, -1.5], { dur: 1.6 });
  dav.at(W.send2 - 0.4).putDown(t, TUB_AT, { hand: 'R', dur: 0.4 });
  dav.at(W.send2 + 0.15).turnTo(-0.35, { dur: 0.45 });
  dav.at(W.send2 + 0.2).lookAt([-1.0, 1.6, 3.7], { dur: 1.0 }).face('smug').nod(2);
  clerk.at(CUT.s7 - 0.5).lookAt(dav, { dur: W.send2 - CUT.s7 + 0.6 });
  clerk.at(W.nothing).face('happy');
  const STAMP_T = [W.send2 + 0.25, W.in2 - 0.05, W.in2 + 0.2];
  clerk.at(W.send2 - 0.3).pickUp(stamp, { hand: 'L', dur: 0.25, carry: [0.3, -0.25, 0.5] });
  clerk.at(STAMP_T[0] - 0.3).hammer([0.3, CT + 0.1, -1.05], { times: STAMP_T, hand: 'L', lift: 0.2 }).lookAt([0.3, CT, -1.05], { dur: 1.0 });

  const stars = glint([{ at: [TUB_AT[0], TUB_AT[1] + 0.3, TUB_AT[2]], size: 0.16, t0: W.send2 + 0.1, dur: 0.4 }]);
  const dust = puffs();
  g.add(stars.g, dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.18, color: '#d9d2c4', life: 0.45, spread: 0.15, opacity: 0.22, seed: Math.round(e.t * 100) });
  timed.push((t) => { stars.update(t); dust.update(t); clock.userData.hands.m.rotation.z = -t * 0.5; clock.userData.hands.h.rotation.z = -t * 0.05; });

  const shots = [
    { name: 'post office: send them in', from: CUT.s7, to: CUT.s8, in: 'whip', dir: 1, mood: POST, shadow: 8,
      T: [CUT.s7, W.send2, CUT.s8],
      pos: [[-0.8, 1.9, 4.5], [-0.2, 1.72, 4.1], [-0.05, 1.7, 3.9]],
      look: [[0.6, 1.25, -0.9], [0.75, 1.22, -0.9], [0.75, 1.22, -0.9]],
      fov: [37, 36, 35], focus: [5.6, 5.1, 4.9], K: 55, band: 0.06 },
  ];
  const labels = [
    ['SENT IN', { at: [0.75, 2.2, -0.9], from: W.send2, to: CUT.s8 - 0.03, size: 0.06, icon: 'tick', rim: '#49d67c' }],
  ];
  return {
    g, cast, shots, labels,
    update(tt) {
      for (const f of timed) f(tt);
      cast.update(tt);
    },
  };
}
function lathe0() { return new THREE.LatheGeometry([[0.06, 0], [0.055, 0.02], [0.035, 0.05], [0.01, 0.07], [0.0001, 0.075]].map(([r, y]) => new THREE.Vector2(r, y)), 20); }
