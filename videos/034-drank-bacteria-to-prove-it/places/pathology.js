// 034 place: the PATHOLOGY LAB at Royal Perth Hospital, early 1980s. Robin Warren, perched at his microscope, keeps
// seeing spirals; a camera on the microscope puts the field on a monitor. Barry Marshall walks in and they look at it
// together. ONE flight (CUT.s3).
// Local space: floor y = 0, back wall z = BACK, cameras at +z. The microscope desk is low (DESK) so a seated man's
// eyes are level with the eyepieces.
import * as THREE from 'three';
import { paint, matte, mapped, steel, brass, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, lathe, pipe, F, TAU, FONT, WARREN, MARSHALL, roomShell, cityView, bench, microscope, crt, screenMat,
  micrographWide, micrographTex, reagent, beaker, testTubeRack, stool, plant, poster, calendar, washBottle, upright,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const PATH = {
  ...MOOD.ROOM, sunDir: dir(-22, 50), sun: '#fff1da', sunI: 2.4,
  top: '#cfd4d8', hor: '#f0ece2', gnd: '#6a645c', glow: 0.6, disc: 0, envI: 1.0,
  haze: '#e8e2d6', hazeD: 0.006, charTint: '#fff8ec', charShadow: [0.78, 0.76, 0.82], bloom: 0.5, exposure: 0.82, sat: 1.12,
};
const BACK = -3.0, DESK = 0.75;
const WAR = [-0.55, 0, -1.92], SCOPE = [-0.55, DESK, -1.38];
const MON = [0.32, DESK + 0.16, -1.5];
const MAR_IN = [3.6, 0, -2.1], MAR_AT = [0.95, 0, -2.0];
const TRAY = [-1.15, DESK, -1.15];

// a tray of glass slides with pink smears and a slide box
function slideTray(n = 12, seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(rbox(0.42, 0.02, 0.26, 0.006), paint('#e8e4d8', { roughness: 0.5 }), { at: [0, 0.01, 0] }));
  for (let i = 0; i < n; i++) {
    const x = -0.17 + (i % 6) * 0.068, z = i < 6 ? -0.06 : 0.06;
    g.add(M(rbox(0.06, 0.004, 0.1, 0.002), glass('#eef6f8', 0.5), { at: [x, 0.023, z], cast: false }));
    g.add(M(new THREE.CircleGeometry(0.016, 14), matte(['#e48aa6', '#d9789a', '#ea9ab0'][i % 3], 0.6), { at: [x, 0.0262, z + 0.012], rot: [-Math.PI / 2, 0, r()], cast: false }));
    g.add(M(new THREE.PlaneGeometry(0.05, 0.022), matte(i % 4 === 0 ? '#c44140' : '#f6f1e2', 0.7), { at: [x, 0.0262, z - 0.032], rot: [-Math.PI / 2, 0, 0], cast: false }));
  }
  return g;
}
// staining jars on a rack
function stainRack() {
  const g = new THREE.Group();
  g.add(M(rbox(0.5, 0.02, 0.14, 0.006), paint('#e8e4d8'), { at: [0, 0.01, 0] }));
  ['#6b3a8a', '#e48aa6', '#e9e4da', '#3a6a9a', '#c9733a'].forEach((c, i) => {
    const x = -0.2 + i * 0.1;
    g.add(M(rbox(0.07, 0.11, 0.07, 0.01), glass('#e6f2f6', 0.3), { at: [x, 0.075, 0], cast: false }), M(rbox(0.06, 0.07, 0.06, 0.008), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.8 }), { at: [x, 0.06, 0], cast: false }), M(rbox(0.075, 0.015, 0.075, 0.006), paint('#2a2a30'), { at: [x, 0.138, 0] }));
  });
  return g;
}
// a microtome: cast base, a hand wheel with its knob, the block holder and the blade
function microtome() {
  const g = new THREE.Group(), body = paint('#4f6f7c', { roughness: 0.35 });
  g.add(M(rbox(0.3, 0.06, 0.24, 0.015), body, { at: [0, 0.03, 0] }), M(rbox(0.16, 0.22, 0.14, 0.02), body, { at: [-0.02, 0.17, -0.02] }));
  g.add(M(new THREE.TorusGeometry(0.1, 0.012, 8, 28), steel(0.2), { at: [0.12, 0.18, 0], rot: [0, Math.PI / 2, 0] }));
  for (let i = 0; i < 4; i++) g.add(M(cyl(0.005, 0.2, 6), steel(0.25), { at: [0.12, 0.18, 0], rot: [(i * Math.PI) / 4, 0, 0] }));
  g.add(M(cyl(0.012, 0.06, 10), paint('#c44140'), { at: [0.15, 0.27, 0.02], rot: [0, 0, Math.PI / 2] }));
  g.add(M(rbox(0.05, 0.05, 0.04, 0.008), paint('#f0e6c8', { roughness: 0.5 }), { at: [-0.02, 0.2, 0.08] }), M(rbox(0.12, 0.01, 0.03, 0.003), steel(0.12), { at: [-0.02, 0.15, 0.1] }));
  return g;
}
function specimenShelf(seed = 3) {
  const g = new THREE.Group(), r = rng(seed);
  for (const y of [0, 0.42]) {
    g.add(M(rbox(1.6, 0.04, 0.28, 0.01), F.wood(F.OAK, 41), { at: [0, y, 0] }));
    for (let i = 0; i < 7; i++) {
      const x = -0.7 + i * 0.23, h = 0.16 + r() * 0.12;
      g.add(at(reagent(i % 2 ? null : 'FORMALIN', ['#f0e8c8', '#e6eef0', '#f2dcc8'][i % 3], { h, r: 0.055 + r() * 0.02, fill: 0.75, band: '#2f5d8a' }), x, y + 0.02, 0));
    }
  }
  return g;
}

export function buildPathology() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -4.2, x1: 4.2, back: BACK, front: 5.5, h: 3.1, wall: '#e2dccb', dado: '#c7a982', floor: '#c8c0ae', floor2: '#b5ad9a', windows: [{ x: 2.7, w: 1.7, y0: 1.25, y1: 2.5 }], view: cityView(3), ceiling: '#efece4', seed: 7 });
  g.add(room.g);

  // ---- the microscope desk: the hero ----
  g.add(at(bench(2.6, 0.8, '#5a4a3a', '#cfc6b0', steel(0.25), DESK), -0.35, 0, -1.4));
  const scope = microscope();
  g.add(at(scope, ...SCOPE));
  // the camera unit on the scope's head, its cable to the monitor; the monitor on its control box
  g.add(M(rbox(0.1, 0.12, 0.1, 0.02), paint('#2a2a30', { roughness: 0.35 }), { at: [SCOPE[0], DESK + 0.6, SCOPE[2] + 0.04] }));
  g.add(M(pipe([[SCOPE[0] + 0.05, DESK + 0.62, SCOPE[2] + 0.06], [SCOPE[0] + 0.3, DESK + 0.5, SCOPE[2] - 0.15], [MON[0] - 0.2, DESK + 0.1, MON[2] - 0.2]], 0.01, 6, 20), paint('#22232a')));
  const box = G(M(rbox(0.46, 0.15, 0.36, 0.02), paint('#2a2a30', { roughness: 0.4 }), { at: [0, 0.075, 0] }));
  for (let i = 0; i < 4; i++) box.add(M(cyl(0.012, 0.01, 10), steel(0.2), { at: [-0.15 + i * 0.07, 0.08, 0.182], rot: [Math.PI / 2, 0, 0] }));
  box.add(M(new THREE.SphereGeometry(0.008, 8, 6), glow('#ff5a3a', 3), { at: [0.16, 0.08, 0.181], cast: false }));
  g.add(at(box, MON[0], DESK, MON[2], -0.35));
  const mon = crt([screenMat(micrographWide('GASTRIC BIOPSY'), 0.95)], { w: 0.5, h: 0.4 });
  g.add(at(mon, ...MON, -0.35));
  const tray = slideTray(12, 4);
  g.add(at(tray, ...TRAY, 0.15));
  g.add(at(stainRack(), -0.2, DESK, -1.12, -0.05), at(microtome(), -1.55, DESK, -1.55, 0.4));
  const lamp = G(M(cyl(0.08, 0.02, 16), paint('#2f5d8a'), { at: [0, 0.01, 0] }), M(pipe([[0, 0.02, 0], [0, 0.4, -0.05], [0.2, 0.5, 0]], 0.012, 6, 12), paint('#2f5d8a')), M(new THREE.ConeGeometry(0.08, 0.1, 16, 1, true), paint('#2f5d8a', { side: THREE.DoubleSide }), { at: [0.22, 0.47, 0], rot: [0, 0, 2.4] }), M(new THREE.SphereGeometry(0.03, 10, 8), glow('#fff3d0', 3), { at: [0.24, 0.45, 0], cast: false }));
  g.add(at(lamp, -1.5, DESK, -1.75, 0.6));
  g.add(at(F.paperStack({ w: 0.3, d: 0.4, h: 0.06, seed: 12 }), 0.85, DESK, -1.2, -0.2), at(F.telephone(), 1.12, DESK, -1.62, -0.4), at(F.cup('#c44140'), 0.62, DESK, -1.12));
  g.add(at(washBottle(), -0.95, DESK, -1.62));

  // ---- round the walls ----
  const sign = M(new THREE.PlaneGeometry(1.6, 0.5), mapped(signTex(['PATHOLOGY', { t: 'ROYAL PERTH HOSPITAL', size: 0.5 }], { w: 1024, h: 320, bg: '#2f6d8a', fg: '#ffffff', border: '#e8e4d8' }), 0.5), { cast: false });
  room.wall(-0.6, 2.55, sign, 0.02);
  room.wall(-2.6, 1.6, specimenShelf(5), 0.16);
  room.wall(-2.6, 2.45, poster(0.6, 0.45, (c, w, h) => { c.drawImage(micrographTex({ bugs: false }).image, 0, 0, w, h); }, '#3a3a40'));
  room.wall(1.05, 1.75, poster(0.55, 0.42, (c, w, h) => { c.drawImage(micrographTex().image, 0, 0, w, h); }, '#3a3a40'));
  room.wall(0.55, 2.25, F.wallClock(0.18));
  room.wall(1.6, 2.0, poster(0.4, 0.55, (c, w, h) => { c.fillStyle = '#f3ecd8'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f6d8a'; c.fillRect(0, 0, w, h * 0.18); c.fillStyle = '#2a2430'; for (let i = 0; i < 9; i++) c.fillRect(w * 0.1, h * (0.26 + i * 0.075), w * (0.5 + ((i * 37) % 30) / 100), h * 0.03); }, '#5f6f74'));
  g.add(at(F.filingCabinet({ color: '#7a8a6a', seed: 2 }), 3.75, 0, BACK + 0.35), at(F.filingCabinet({ color: '#7a8a6a', seed: 3, h: 1.1 }), -3.85, 0, -0.4, Math.PI / 2));
  g.add(at(bench(1.8, 0.65, '#3a4a52', '#cfc6b0'), 2.6, 0, BACK + 0.38), at(testTubeRack(6, 9), 2.2, 0.92, BACK + 0.35), at(beaker(0.14, 0.05, '#e48aa6', 0.4), 2.65, 0.92, BACK + 0.4), at(reagent('XYLENE', '#f0ecd8', { h: 0.22 }), 3.0, 0.92, BACK + 0.35));
  g.add(at(F.bookcase({ w: 1.2, h: 2.1, d: 0.34, seed: 8 }), -3.95, 0, -1.9, Math.PI / 2), at(F.coatStand({ coat: '#f4f1ea', scarf: '#c9733a', hat: '#5a4a3c' }), 3.8, 0, 0.6));
  g.add(at(stool('#2f6d8a'), 2.1, 0, -1.6), at(plant(5, 1.0), -3.7, 0, 1.4), at(F.wasteBasket({ color: '#7a8a6a', seed: 7 }), 1.5, 0, -1.0));
  // foreground: a trolley of slide boxes at the front right, soft in the foreground
  const trolley = G(M(rbox(0.8, 0.04, 0.5, 0.01), steel(0.3), { at: [0, 0.8, 0] }), M(rbox(0.8, 0.04, 0.5, 0.01), steel(0.3), { at: [0, 0.3, 0] }));
  for (const x of [-0.37, 0.37]) for (const z of [-0.22, 0.22]) trolley.add(M(cyl(0.015, 0.8, 8), steel(0.25), { at: [x, 0.4, z] }), M(new THREE.SphereGeometry(0.04, 8, 6), matte('#22232a', 0.6), { at: [x, 0.04, z] }));
  for (let i = 0; i < 4; i++) trolley.add(M(rbox(0.16, 0.06, 0.22, 0.01), paint(['#c44140', '#2f5d8a', '#f0b83a', '#3f8a5a'][i]), { at: [-0.28 + i * 0.18, 0.85, 0] }));
  g.add(at(trolley, 2.4, 0, 1.2, -0.3));

  // ---- the people ----
  const cast = makeCast(g);
  g.add(at(stool('#5f7f8c'), WAR[0], 0, WAR[2] - 0.05));
  const war = cast.add('warren', makeStickman(WARREN), { at: WAR, yaw: 0, face: 'think' });
  const mar = cast.add('marshall', makeStickman(MARSHALL), { at: MAR_IN, yaw: -Math.PI / 2, face: 'calm' });
  const eyes = scope.userData.eyes.clone().add(new THREE.Vector3(...SCOPE));
  const screen = [MON[0], MON[1] + 0.22, MON[2] + 0.02];
  war.at(-1).sit({ seat: 0.6, lean: 0.12 });
  war.at(-1).reach([SCOPE[0] - 0.12, DESK + 0.2, SCOPE[2] - 0.12], { hand: 'R', hold: W.spirals - 0.3 }).reach([SCOPE[0] + 0.12, DESK + 0.2, SCOPE[2] - 0.12], { hand: 'L', hold: W.spirals - 0.6 });
  war.at(-1).lookAt(eyes, { dur: W.kept + 1 });
  war.at(W.spirals - 0.3).lookAt([-1.6, 1.5, 3.5], { dur: 1.4 }).point(screen, { hand: 'L', hold: 1.0 }).face('think');
  war.at(W.samples - 0.3).lookAt(TRAY, { dur: 0.9 }).tap([TRAY[0], TRAY[1] + 0.03, TRAY[2]], [W.samples, W.inflamed], { hand: 'R' });
  war.at(W.inflamed + 0.35).lookAt([0.3, 1.4, 3.5], { dur: 1.2 }).face('think');
  const T_IN = W.inflamed - 0.9;
  mar.at(T_IN).walkTo(MAR_AT, { speed: 1.9, yaw: -0.35 });
  mar.at(W.barry - 0.1).lookAt(screen, { dur: 1.4 });
  mar.at(W.spirals2 - 0.2).point(screen, { hand: 'R', hold: 1.1 }).face('think');
  mar.at(W.something - 0.2).lookAt(war, { dur: 2 }).says(1.2).face('smug');
  war.at(W.thought).lookAt(screen, { dur: 1.2 });
  war.at(W.something + 0.1).lookAt(mar, { dur: 3 }).face('calm').after(0.6).nod(2);

  const stars = glint([{ at: [SCOPE[0] + 0.06, DESK + 0.43, SCOPE[2] + 0.12], size: 0.12, t0: W.warren, dur: 0.35 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [{
    name: 'pathology: Warren sees the spirals, Marshall joins him', from: CUT.s3, to: CUT.s4, in: 'whip', dir: -1, mood: PATH, shadow: 9,
    T: [CUT.s3, W.robin, W.spirals, W.inflamed, W.barry + 0.3, CUT.s4],
    pos: [[-3.4, 2.4, 3.8], [-3.0, 2.0, 2.6], [-1.6, 1.95, 3.6], [-0.6, 2.0, 4.4], [0.3, 2.05, 4.8], [0.35, 2.0, 4.6]],
    look: [[-0.8, 1.75, -2.2], [-0.5, 1.3, -1.8], [-0.1, 1.2, -1.6], [0.1, 1.22, -1.7], [0.25, 1.3, -1.8], [0.25, 1.3, -1.8]],
    fov: [32, 30, 31, 33, 35, 34], focusOn: [-0.1, 1.25, -1.85], K: 55, band: 0.05,
  }];
  const labels = [
    ['ROBIN WARREN', { at: [WAR[0] - 0.1, 2.12, WAR[2]], from: W.robin, to: W.spirals - 0.1, size: 0.05 }],
    ['SPIRALS', { at: [MON[0] + 0.1, DESK + 0.82, MON[2]], from: W.spirals, to: W.barry - 0.2, size: 0.055, icon: 'dot', rim: '#59c46a' }],
    ['INFLAMED STOMACHS', { at: [TRAY[0] + 0.75, DESK + 0.3, TRAY[2] + 0.2], from: W.inflamed, to: W.barry + 0.4, size: 0.045, rim: '#ff6b5a' }],
    ['BARRY MARSHALL', { at: [MAR_AT[0], 2.12, MAR_AT[2]], from: W.barry, to: W.something - 0.2, size: 0.05 }],
    ['LINKED?', { at: [0.2, 2.2, -1.9], from: W.something, to: CUT.s4 - 0.05, size: 0.06, rim: '#f6c35a' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
