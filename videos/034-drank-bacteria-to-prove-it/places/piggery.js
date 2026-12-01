// 034 place: the ANIMAL ROOM, 1983 (not named). "Most of Marshall's papers were rejected. He tried to infect piglets.
// It didn't work." Near: Marshall at a desk, reading one more letter stamped REJECTED (more of them pinned on the board
// behind). Far, on the same line: a steel pen on straw with three healthy piglets, one drinking from a dish of the brew.
// ONE flight (CUT.s5): close on him and the letter, then a push past him to the piglets.
// Local space: floor y = 0, back wall z = BACK, cameras at +z.
import * as THREE from 'three';
import { paint, matte, mapped, steel, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makePig } from '@kit/toy/animals.js';
import { makeCast, makeStickman } from '@kit/actor';
import { M, G, at, rbox, cyl, pipe, F, TAU, FONT, MARSHALL, seg, sm, roomShell, cityView, beaker, reagent, poster, plant, upright } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const BARN = {
  ...MOOD.ROOM, sunDir: dir(30, 50), sun: '#fff0d6', sunI: 2.5,
  top: '#c8c0a8', hor: '#f0e6cc', gnd: '#6a6250', glow: 0.6, disc: 0, envI: 1.05,
  haze: '#e6dcc4', hazeD: 0.006, charTint: '#fff8ea', charShadow: [0.78, 0.76, 0.8], bloom: 0.5, exposure: 0.82, sat: 1.14,
};
const BACK = -3.4;
const MAR = [0.82, 0, 0.12]; // (QA r3-1: inside the frame until the push passes him) // Marshall, behind the desk, facing the camera
const DESK = [0.98, 0, 0.76], DESK_H = 0.76;
const PEN = { x0: -1.05, x1: 1.35, z0: -3.0, z1: -1.2, h: 0.72 };
const TROUGH = [0.2, 0, -1.48];

// a typed letter with a red REJECTED stamp across it
let letterTex = null;
function letterMap() {
  if (!letterTex) letterTex = canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#f8f4e8'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.font = `800 22px ${FONT}`; c.fillText('THE EDITOR', 22, 40);
    c.fillStyle = 'rgba(42,36,48,0.5)'; for (let i = 0; i < 9; i++) c.fillRect(22, 70 + i * 22, 150 + ((i * 41) % 60), 7);
    c.save(); c.translate(w / 2, h * 0.62); c.rotate(-0.28);
    c.strokeStyle = '#d12a22'; c.lineWidth = 8; c.strokeRect(-112, -34, 224, 68);
    c.fillStyle = '#d12a22'; c.font = `800 44px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('REJECTED', 0, 3);
    c.restore();
  });
  return letterTex;
}
function letter(inked = false) {
  const g = new THREE.Group();
  const sheet = M(rbox(0.21, 0.28, 0.004, 0.002), matte('#f8f4e8', 0.8));
  g.add(inked ? ink(sheet, 0.008) : sheet);
  g.add(M(new THREE.PlaneGeometry(0.2, 0.27), mapped(letterMap(), 0.8), { at: [0, 0, 0.0035], cast: false }));
  return g;
}
const steel2 = () => { const m = steel(0.3).clone(); m.side = THREE.DoubleSide; return m; };
// straw bedding: a pale gold mat of crossed strokes
function strawTex(seed = 3) {
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#d9b860'; c.fillRect(0, 0, w, h);
    const r = rng(seed);
    for (let i = 0; i < 900; i++) {
      const x = r() * w, y = r() * h, a = r() * TAU, l = 8 + r() * 18;
      c.strokeStyle = ['#f2d47a', '#c49a40', '#e8c56a', '#b88a34'][i % 4]; c.lineWidth = 1.5 + r() * 1.5;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
  }, { repeat: [3, 2] });
}
// the pen: steel posts and three rails round a straw floor, a gate on the right
function pen() {
  const g = new THREE.Group(), rail = steel(0.25), { x0, x1, z0, z1, h } = PEN;
  g.add(M(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mapped(strawTex(), 0.9), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0.012, (z0 + z1) / 2], cast: false }));
  const r = rng(11);
  for (let i = 0; i < 60; i++) g.add(M(cyl(0.004, 0.09 + r() * 0.06, 4), matte(['#f2d47a', '#c49a40'][i % 2], 0.8), { at: [x0 + r() * (x1 - x0), 0.02, z0 + r() * (z1 - z0)], rot: [Math.PI / 2, r() * TAU, 0], cast: false }));
  const posts = [];
  for (let k = 0; k <= 4; k++) posts.push([x0 + ((x1 - x0) * k) / 4, z1], [x0 + ((x1 - x0) * k) / 4, z0]);
  for (let k = 1; k < 3; k++) posts.push([x0, z0 + ((z1 - z0) * k) / 3], [x1, z0 + ((z1 - z0) * k) / 3]);
  for (const [x, z] of posts) g.add(M(cyl(0.025, h + 0.04, 10), rail, { at: [x, (h + 0.04) / 2, z] }));
  for (const y of [0.22, 0.46, h]) {
    g.add(M(cyl(0.016, x1 - x0, 8), rail, { at: [(x0 + x1) / 2, y, z1], rot: [0, 0, Math.PI / 2] }), M(cyl(0.016, x1 - x0, 8), rail, { at: [(x0 + x1) / 2, y, z0], rot: [0, 0, Math.PI / 2] }));
    g.add(M(cyl(0.016, z1 - z0, 8), rail, { at: [x0, y, (z0 + z1) / 2], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.016, z1 - z0, 8), rail, { at: [x1, y, (z0 + z1) / 2], rot: [Math.PI / 2, 0, 0] }));
  }
  // a name card on the front rail
  g.add(M(new THREE.PlaneGeometry(0.34, 0.12), mapped(signTex(['PEN 3', { t: 'PIGLETS', size: 0.6 }], { w: 300, h: 106, bg: '#f6e27a', border: '#2a2430' }), 0.6), { at: [0.35, 0.6, z1 + 0.02], cast: false }));
  // the trough just inside the front rail, and a dish of the cloudy brew in it
  const tr = new THREE.Group();
  const tg = new THREE.CylinderGeometry(0.13, 0.13, 0.9, 20, 1, true, Math.PI / 2, Math.PI);
  tr.add(M(tg, steel2(), { at: [0, 0.16, 0], rot: [0, 0, Math.PI / 2] }));
  for (const x of [-0.45, 0.45]) tr.add(M(new THREE.CircleGeometry(0.13, 20, 0, Math.PI), steel2(), { at: [x, 0.16, 0], rot: [Math.PI, Math.PI / 2, 0] }));
  for (const x of [-0.38, 0.38]) tr.add(M(rbox(0.04, 0.05, 0.22, 0.01), steel(0.3), { at: [x, 0.025, 0] }));
  tr.add(M(rbox(0.8, 0.012, 0.16, 0.005), new THREE.MeshPhysicalMaterial({ color: '#9a6a34', roughness: 0.2, clearcoat: 1 }), { at: [0, 0.1, 0], cast: false }));
  g.add(at(tr, TROUGH[0], 0, TROUGH[2]));
  return g;
}
function hayBale() {
  const g = new THREE.Group();
  g.add(M(rbox(0.9, 0.42, 0.5, 0.06), mapped(strawTex(7), 0.9), { at: [0, 0.21, 0] }));
  for (const x of [-0.25, 0.25]) g.add(M(rbox(0.02, 0.44, 0.52, 0.005), matte('#c44140', 0.6), { at: [x, 0.21, 0] }));
  return g;
}
function sack(color = '#c9b08a', text = 'FEED') {
  const g = new THREE.Group();
  g.add(M(new THREE.CapsuleGeometry(0.2, 0.32, 6, 14), matte(color, 0.9), { at: [0, 0.34, 0], scale: [1, 1, 0.65] }));
  g.add(M(new THREE.PlaneGeometry(0.22, 0.12), mapped(signTex([text], { w: 256, h: 140, bg: '#f2ead4', fg: '#2f6d3a', border: null }), 0.8), { at: [0, 0.38, 0.135], cast: false }));
  return g;
}
function bucket(color = '#2f6d8a') {
  const g = new THREE.Group();
  g.add(M(new THREE.CylinderGeometry(0.15, 0.12, 0.28, 20, 1, true), paint(color, { side: THREE.DoubleSide }), { at: [0, 0.14, 0] }), M(cyl(0.12, 0.01, 20), paint(color), { at: [0, 0.005, 0] }));
  g.add(M(new THREE.TorusGeometry(0.15, 0.008, 6, 20, Math.PI), steel(0.2), { at: [0, 0.28, 0], rot: [0, 0, 0] }));
  return g;
}

export function buildPiggery() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -3.8, x1: 3.8, back: BACK, front: 5.5, h: 3.0, wall: '#ddd6c0', dado: '#7a9a7a', floor: '#c6c0aa', floor2: '#b8b29c', windows: [{ x: 2.3, w: 1.4, y0: 1.3, y1: 2.4 }], view: cityView(17), ceiling: '#efeadc', seed: 19 });
  g.add(room.g);
  g.add(pen());

  // the piglets: one drinks at the brew, two trot round the pen (pure functions of t)
  const drinker = makePig({ size: 0.56, seed: 4 });
  g.add(drinker.g);
  at(drinker.g, TROUGH[0] - 0.1, 0, TROUGH[2] - 0.62, 0.1);
  const trotters = [makePig({ size: 0.52, seed: 5 }), makePig({ size: 0.5, color: '#f0b4a8', spots: '#3a2a2c', seed: 6 })];
  for (const p of trotters) g.add(p.g);
  const C = [(PEN.x0 + PEN.x1) / 2 - 0.15, (PEN.z0 + PEN.z1) / 2 - 0.25], RX = 0.62, RZ = 0.38, SP = 0.5;
  timed.push((t) => {
    // it noses the brew, then turns away from it on "didn't work" (QA r2-3)
    const away = sm(seg(t, W.didnt - 0.25, W.didnt + 0.45));
    drinker.g.rotation.y = -0.5 + 2.4 * away;
    drinker.pose({ walk: 0, t, root: (1 - away) * (0.55 + 0.25 * Math.sin(t * 3.1)) });
    trotters.forEach((p, i) => {
      const a = (t - CUT.s5) * SP / 0.5 + i * Math.PI;
      const x = C[0] + RX * Math.cos(a), z = C[1] + RZ * Math.sin(a);
      const vx = -RX * Math.sin(a), vz = RZ * Math.cos(a);
      at(p.g, x, 0, z, Math.atan2(vx, vz));
      const dist = (t - CUT.s5) * SP * Math.hypot(RX, RZ) / 0.5 * 0.71;
      p.pose({ walk: 1, phase: dist / p.stride, t });
    });
  });
  const dish = beaker(0.12, 0.07, '#9a6a34', 0.6, { opacity: 1, cloudy: true });
  g.add(at(dish, TROUGH[0] - 0.42, 0, TROUGH[2] - 0.3)); // the brew dish inside the pen (QA r2-3)
  g.add(at(reagent('BROTH', '#e9c98a', { h: 0.22, band: '#c9733a' }), TROUGH[0] + 0.85, 0, TROUGH[2] + 0.4));
  // the test card on the front rail: a big red cross (QA r1-10)
  const card = G(M(rbox(0.3, 0.38, 0.012, 0.005), matte('#8a5a34', 0.7)), M(new THREE.PlaneGeometry(0.26, 0.33), mapped(canvasTex(256, 330, (c, w, h) => {
    c.fillStyle = '#f6f1e2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.font = `800 34px ${FONT}`; c.fillText('INFECTED?', w / 2, 52);
    c.strokeStyle = '#d12a22'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, 110); c.lineTo(196, 260); c.moveTo(196, 110); c.lineTo(60, 260); c.stroke();
  }), 0.8), { at: [0, 0, 0.008], cast: false }));
  g.add(at(card, TROUGH[0] - 0.25, 0.47, PEN.z1 + 0.03)); // in frame beside the trough (QA r2-3)

  // round the walls: the board of rejection letters, a heat lamp over the pen, shelves of feed tins, a sink, a scale
  const board = G(M(rbox(1.3, 0.85, 0.03, 0.01), matte('#b88a5a', 0.95), { at: [0, 0, 0.015] }));
  [[-0.42, 0.18, -0.12], [-0.12, 0.2, 0.08], [0.2, 0.16, -0.06], [0.48, 0.19, 0.1], [-0.3, -0.2, 0.05], [0.05, -0.22, -0.1], [0.36, -0.2, 0.07]].forEach(([x, y, a]) => {
    const l = letter(); l.position.set(x, y, 0.04); l.rotation.z = a; board.add(l);
    board.add(M(new THREE.SphereGeometry(0.012, 8, 6), paint('#c44140'), { at: [x, y + 0.12, 0.05] }));
  });
  room.wall(0.2, 1.95, board, 0.01);
  g.add(M(new THREE.PlaneGeometry(1.1, 0.22), mapped(signTex(['JOURNALS SAY NO'], { w: 700, h: 140, bg: '#2a2430', fg: '#f6e27a', border: null }), 0.6), { at: [0.2, 2.55, BACK + 0.03], cast: false }));
  const lamp = G(M(cyl(0.006, 1.55, 6), steel(0.3), { at: [0, 0.775, 0] }), M(new THREE.ConeGeometry(0.16, 0.2, 18, 1, true), paint('#c44140', { side: THREE.DoubleSide }), { at: [0, -0.02, 0] }), M(new THREE.SphereGeometry(0.06, 12, 10), glow('#ff9a4a', 3), { at: [0, -0.08, 0], cast: false }));
  g.add(at(lamp, 0.45, 1.45, -2.35));
  const shelf = G();
  for (const y of [1.25, 1.7]) {
    shelf.add(M(rbox(1.2, 0.04, 0.3, 0.01), F.wood(F.OAK, 81), { at: [0, y, 0] }));
    for (let i = 0; i < 5; i++) shelf.add(M(cyl(0.08, 0.18, 16), paint(['#2f6d8a', '#c44140', '#f0b83a', '#3f8a5a', '#e8e4da'][(i + y * 10) % 5 | 0], { roughness: 0.4 }), { at: [-0.45 + i * 0.22, y + 0.11, 0] }));
  }
  room.wall(2.6, 0, shelf, 0.16);
  g.add(at(hayBale(), -2.6, 0, -2.6, 0.2), at(hayBale(), -2.55, 0.42, -2.6, -0.1), at(hayBale(), 2.2, 0, -2.75, 0.05));
  g.add(at(sack('#c9b08a', 'FEED'), -2.9, 0, -1.4, 0.4), at(sack('#b8a07a', 'BRAN'), -2.5, 0, -1.1, -0.3), at(bucket(), 1.75, 0, -0.95), at(bucket('#c44140'), -1.95, 0, -0.85));
  const scale = G(M(rbox(0.5, 0.06, 0.5, 0.02), steel(0.3), { at: [0, 0.03, 0] }), M(cyl(0.02, 0.9, 8), steel(0.3), { at: [0, 0.45, -0.22] }), M(cyl(0.11, 0.05, 20), paint('#e8e4da'), { at: [0, 0.95, -0.2], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(scale, 1.85, 0, -0.6, -0.4));
  g.add(at(F.coatStand({ coat: '#f4f1ea', scarf: '#8fb3d9', hat: '#3d4a66' }), -3.3, 0, 0.4), at(plant(6, 1.0), 3.2, 0, 1.0), at(F.wasteBasket({ color: '#7a9a7a', seed: 9 }), 1.25, 0, 0.6));
  room.wall(1.4, 2.4, F.wallClock(0.18));
  room.wall(-2.4, 2.0, poster(0.5, 0.65, (c, w, h) => {
    c.fillStyle = '#f3ecd8'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.font = `800 ${w * 0.12}px ${FONT}`; c.textAlign = 'center'; c.fillText('WEIGHTS', w / 2, h * 0.13);
    c.fillStyle = 'rgba(42,36,48,0.45)'; for (let i = 0; i < 8; i++) c.fillRect(w * 0.12, h * (0.24 + i * 0.09), w * (0.5 + ((i * 23) % 30) / 100), h * 0.035);
  }, '#5f6f74'));

  // the desk at the front: papers, a stack of letters, a typewriter
  const desk = G(M(rbox(1.0, 0.04, 0.5, 0.01), F.wood(F.WALNUT, 83), { at: [0, DESK_H - 0.02, 0] }));
  for (const x of [-0.46, 0.46]) for (const z of [-0.21, 0.21]) desk.add(M(rbox(0.05, DESK_H - 0.04, 0.05, 0.01), F.wood(F.WALNUT, 84), { at: [x, (DESK_H - 0.04) / 2, z] }));
  for (let i = 0; i < 5; i++) { const l = letter(); l.rotation.set(-Math.PI / 2, 0, (i - 2) * 0.12); l.position.set(-0.22 + i * 0.012, DESK_H + 0.004 + i * 0.005, 0.02); desk.add(l); }
  const tw = G(M(rbox(0.34, 0.1, 0.26, 0.03), paint('#2f4a3a', { roughness: 0.35 }), { at: [0, 0.05, 0] }), M(cyl(0.025, 0.36, 12), paint('#2a2a30'), { at: [0, 0.14, -0.08], rot: [0, 0, Math.PI / 2] }), M(rbox(0.22, 0.14, 0.004, 0.002), matte('#f8f4e8', 0.8), { at: [0, 0.2, -0.08], rot: [-0.2, 0, 0] }));
  desk.add(at(tw, 0.24, DESK_H, -0.04, -0.15));
  desk.add(at(F.cup('#2f6d8a'), 0.42, DESK_H, 0.14));
  g.add(at(desk, ...DESK));

  // ---- the people ----
  const cast = makeCast(g);
  const mar = cast.add('marshall', makeStickman(MARSHALL), { at: MAR, yaw: 0, face: 'calm' });
  const held = letter(true);
  g.add(held);
  cast.attach(held, -10, mar.actor.sockets.handR, { spin: upright(mar.actor, [0.0, 0.12, 0.03], -0.35) });
  mar.at(-10).carry({ hand: 'R', carry: [0.3, -0.25, 0.62] }); // the letter below his face
  mar.at(CUT.s5).lookAt(() => held, { dur: W.papers - CUT.s5 }).face('think');
  mar.at(W.papers).lookAt([0.45, 1.65, 3.4], { dur: W.tried - W.papers });
  mar.at(W.rejected - 0.05).face('sad').shakeHead(2);
  mar.at(W.tried).lookAt([TROUGH[0], 0.5, TROUGH[2] - 0.3], { dur: 100 });
  mar.at(W.didnt).face('worried');

  const stars = glint([{ at: [TROUGH[0] - 0.42, 0.2, TROUGH[2] - 0.3], size: 0.1, t0: W.infect, dur: 0.35 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [{
    name: 'animal room: rejected letters, then the piglets that would not get sick', from: CUT.s5, to: CUT.s6, in: 'whip', dir: -1, mood: BARN, shadow: 9, pace: 'push',
    T: [CUT.s5, W.rejected + 0.05, W.piglets + 0.4, CUT.s6],
    pos: [[0.55, 1.9, 3.5], [0.53, 1.86, 3.2], [0.32, 1.3, 1.05], [0.3, 1.26, 0.9]],
    look: [[0.6, 1.1, -0.6], [0.58, 1.06, -0.7], [0.24, 0.62, -1.68], [0.22, 0.6, -1.7]],
    fov: [40, 38, 33, 33], focus: [3.4, 3.1, 2.7, 2.4], K: 55, band: 0.05,
  }];
  const labels = [
    ['REJECTED', { at: [DESK[0] - 0.25, 0.95, DESK[2]], from: W.rejected - 0.05, to: W.tried - 0.1, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['INFECT PIGLETS', { at: [TROUGH[0], 0.95, TROUGH[2] - 0.3], from: W.infect - 0.1, to: W.didnt - 0.1, size: 0.05, icon: 'dot', rim: '#59c46a' }],
    ["DIDN'T WORK", { at: [TROUGH[0], 1.05, TROUGH[2] - 0.3], from: W.didnt, to: CUT.s6 - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
