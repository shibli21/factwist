// 023 place: Larson's DEN in Ohio, a winter night. One flight (CUT.s5):
//   the new VCR under the TV (its box on the floor, the clock blinking 12:00); he tapes the show (REC), plays it back
//   (PLAY), and then Pause. Play. Pause: he jabs the remote and writes square numbers in his notebook.
// Local space: floor y = 0, a closed room: back wall z = -2.6, front wall z = +2.6, side walls x = -3.2 and +3.2
// (no ceiling: the light comes from above, from the lamps and from the TV). The TV stands at the back left facing
// front-right; Larson sits on a floor cushion in front of it, his back against the couch.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, glass, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, rng } from '@kit/toy/parts.js';
import { dir, sunAt } from '@kit/toy/env.js';
import { snowfall } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeTV, makeVCR, makeRemote, vhs, notebook, boardScreenTex, lightAt, makeTruck, FONT } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const DEN = {
  sunDir: dir(20, 68), sun: '#ffdcae', sunI: 2.1,
  top: '#4a3a50', hor: '#d0a882', gnd: '#3a2a24', glow: 0.6, disc: 0, envI: 0.9,
  haze: '#6a5060', hazeD: 0.01, charTint: '#fff0dc', charShadow: [0.66, 0.6, 0.7],
  bloom: 0.75, exposure: 1.05, sat: 1.1,
};
const X0 = -3.2, X1 = 3.2, ZB = -2.6, ZF = 2.6, H = 2.7, WT = 0.2;
const TVP = [-0.9, 0, -1.25], TVY = 0.5;
const tvp = (x, y, z) => [TVP[0] + x * Math.cos(TVY) + z * Math.sin(TVY), y, TVP[2] - x * Math.sin(TVY) + z * Math.cos(TVY)];
const SEAT = tvp(0.9, 0, 1.7), SEAT_YAW = TVY + Math.atan2(-0.9, -1.7); // he faces the TV
const LARSON = { costume: { kind: 'plain', color: '#b0485a', button: '#f4efe2' }, hair: 'side', hairColor: '#4a3020' };
// the presses on the remote (Pause. Play. Pause.)
const JAB = [W.pause1 - 0.04, W.play - 0.04, W.pause2 - 0.04];
const mode = (t) => (t < W.taped - 0.05 ? '12:00' : t < W.played - 0.05 ? 'REC' : t < JAB[0] ? 'PLAY' : t < JAB[1] ? 'PAUSE' : t < JAB[2] ? 'PLAY' : 'PAUSE');

function panelTex() {
  return canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7a4e30'; c.fillRect(0, 0, w, h); const r = rng(31); for (let x = 0; x < w; x += 32) { c.fillStyle = 'rgba(40,20,10,0.35)'; c.fillRect(x, 0, 3, h); for (let i = 0; i < 8; i++) { c.strokeStyle = `rgba(60,30,15,${0.1 + r() * 0.15})`; c.beginPath(); const xx = x + 4 + r() * 26; c.moveTo(xx, 0); c.bezierCurveTo(xx + 4, h * 0.3, xx - 4, h * 0.6, xx + 2, h); c.stroke(); } } }, { repeat: [5, 1] });
}
function couch(w = 2.2) {
  const g = new THREE.Group(), cloth = new THREE.MeshPhysicalMaterial({ color: '#c88a3a', roughness: 0.8, sheen: 1, sheenColor: '#ffd090' });
  g.add(M(rbox(w, 0.38, 0.85, 0.1), cloth, { at: [0, 0.3, 0] }), M(rbox(w, 0.6, 0.25, 0.1), cloth, { at: [0, 0.68, -0.33] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.22, 0.55, 0.85, 0.08), cloth, { at: [s * (w / 2 - 0.08), 0.45, 0] }));
  for (let i = 0; i < 3; i++) g.add(M(rbox(w / 3 - 0.08, 0.14, 0.7, 0.06), cloth, { at: [-w / 3 + (i * w) / 3, 0.55, 0.05] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(cyl(0.03, 0.12, 8), matte('#3a2a20'), { at: [x * (w / 2 - 0.1), 0.06, z * 0.35] }));
  g.add(M(rbox(0.4, 0.34, 0.12, 0.06), paint('#2f5d8a', { roughness: 0.6 }), { at: [-w / 2 + 0.45, 0.78, -0.1], rot: [-0.3, 0.3, 0] }));
  return g;
}
function floorLamp() {
  return G(M(cyl(0.16, 0.03, 20), brass(0.25)), M(cyl(0.015, 1.5, 8), brass(0.2), { at: [0, 0.75, 0] }), M(lathe([[0.22, 0], [0.14, 0.3], [0.13, 0.3]], 24), new THREE.MeshStandardMaterial({ color: '#f4e6c8', emissive: '#ffcf8a', emissiveIntensity: 0.8, side: THREE.DoubleSide }), { at: [0, 1.4, 0] }), M(new THREE.SphereGeometry(0.06, 10, 8), glow('#ffe2a8', 3), { at: [0, 1.48, 0], cast: false }));
}
function vcrBox() {
  const g = new THREE.Group();
  const art = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#1b2a6b'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4efe2'; c.font = FONT(54); c.fillText('VIDEO', 30, 80); c.fillText('RECORDER', 30, 140); c.fillStyle = '#e8202a'; c.fillRect(30, 170, 300, 12); c.fillStyle = '#9aa0a8'; c.fillRect(340, 70, 140, 70); c.fillStyle = '#5afad0'; c.font = FONT(20); c.fillText('12:00', 380, 112); });
  const card = matte('#c8a878', 0.9);
  g.add(M(new THREE.BoxGeometry(0.6, 0.3, 0.42), card, { at: [0, 0.15, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.6, 0.3), mapped(art, 0.7), { at: [0, 0.15, 0.212], cast: false }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(0.6, 0.2), card, { at: [0, 0.3 + 0.08, s * 0.24], rot: [s * -1.1, 0, 0], cast: false }));
  g.add(M(rbox(0.5, 0.06, 0.12, 0.02), matte('#f4f4f4', 0.7), { at: [0.05, 0.33, 0.05] }));
  return g;
}

export function buildDen() {
  const g = new THREE.Group();
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  // floor: shag carpet; walls: wood panelling
  const shag = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b0703a'; c.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${150 + r() * 60},${90 + r() * 40},${40 + r() * 30},0.5)`; c.fillRect(r() * w, r() * h, 2, 3); } }, { repeat: [6, 6] });
  g.add(M(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), mapped(shag, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  const pan = mapped(panelTex(), 0.55);
  const WIN = { x: 1.4, w: 1.4, sill: 0.95, top: 2.15 };
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0, wx0, 0, H, ZB - WT, ZB, pan), box(wx1, X1, 0, H, ZB - WT, ZB, pan), box(wx0, wx1, 0, WIN.sill, ZB - WT, ZB, pan), box(wx0, wx1, WIN.top, H, ZB - WT, ZB, pan));
  g.add(box(X0 - WT, X0, 0, H, ZB, ZF, pan), box(X1, X1 + WT, 0, H, ZB, ZF, pan), box(X0, X1, 0, H, ZF, ZF + WT, pan));
  g.add(box(X0, X1, H - 0.08, H, ZB, ZB + 0.06, F.wood('#4a2a18', 801)), box(X0, X1, 0, 0.1, ZB, ZB + 0.03, F.wood('#4a2a18', 802)));
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: WIN.top - 0.1, wall: WT, curtain: '#6a8a3a' });
  win.position.set(WIN.x, 0, ZB);
  g.add(win);
  // outside: a snowy night, his truck under the street lamp
  g.add(M(new THREE.PlaneGeometry(14, 8), new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0e1838'); gr.addColorStop(0.7, '#3a4a7a'); gr.addColorStop(0.72, '#c8d0e8'); gr.addColorStop(1, '#e8ecf6'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), fog: false }), { at: [WIN.x, 2.5, ZB - 6], cast: false }));
  const truck = makeTruck({ snow: true, sign: '' });
  truck.scale.setScalar(0.55);
  at(truck, WIN.x + 0.4, -0.6, ZB - 4.2, 0.25);
  g.add(truck);
  const outside = snowfall({ box: [WIN.x - 2, WIN.x + 2, -0.5, 3.5, ZB - 3.5, ZB - 0.4], count: 260, size: 0.035, speed: 0.6, drift: [0.25, 0], seed: 9 });
  g.add(outside.g);

  // the TV stand, the TV, the VCR on its shelf, tapes
  const stand = new THREE.Group();
  stand.add(M(rbox(1.0, 0.06, 0.5, 0.02), F.wood('#5a3420', 803), { at: [0, 0.5, 0] }), M(rbox(1.0, 0.04, 0.5, 0.015), F.wood('#5a3420', 804), { at: [0, 0.06, 0] }));
  for (const s of [-1, 1]) stand.add(M(rbox(0.04, 0.5, 0.5, 0.012), F.wood('#4a2a18', 805), { at: [s * 0.48, 0.27, 0] }));
  const tv = makeTV();
  tv.g.position.set(0, 0.53, 0);
  stand.add(tv.g);
  const vcr = makeVCR();
  vcr.g.position.set(-0.12, 0.09, 0.06);
  stand.add(vcr.g);
  stand.add(at(vhs('#f4efe2'), 0.32, 0.09, 0.05), at(vhs('#e8202a'), 0.32, 0.115, 0.05, 0.1), at(vhs('#f0b83a'), 0.32, 0.14, 0.05, -0.08));
  at(stand, TVP[0], 0, TVP[2], TVY);
  g.add(stand);
  const tvLight = new THREE.PointLight('#9ac0ff', 2.2, 4.5, 2);
  tvLight.position.set(...tvp(-0.08, 0.95, 0.6));
  g.add(tvLight);
  // cables, the empty VCR box, a shelf of tapes, notebooks on the floor
  g.add(M(pipe([tvp(-0.4, 0.05, -0.25), tvp(-0.8, 0.01, -0.1), tvp(-1.3, 0.01, 0.2)], 0.012, 6, 20), matte('#1c1b22')));
  const vb = vcrBox();
  vb.position.set(...tvp(-0.95, 0, 0.55)); vb.rotation.y = TVY + 0.5;
  g.add(vb);
  const shelf = new THREE.Group();
  shelf.add(M(rbox(1.2, 1.4, 0.3, 0.02), F.wood('#5a3420', 806), { at: [0, 0.7, 0] }));
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) shelf.add(at(new THREE.Group().add(M(rbox(0.025, 0.19, 0.1, 0.004), matte(['#17161c', '#2a2830', '#1c2a3a'][i % 3], 0.5))), -0.4 + i * 0.07, 0.25 + r * 0.33, 0.12));
  for (let r = 0; r < 4; r++) shelf.add(M(rbox(1.14, 0.02, 0.28, 0.006), F.wood('#4a2a18', 807), { at: [0, 0.14 + r * 0.33, 0.01] }));
  shelf.add(at(F.globe({ r: 0.12 }), 0.35, 1.2, 0.05));
  at(shelf, X0 + 0.2, 0, -0.4, Math.PI / 2);
  g.add(shelf);
  const nbs = [notebook(3, { inked: false }), notebook(5, { inked: false }), notebook(7, { inked: false })];
  nbs.forEach((n, i) => { n.position.set(...tvp(1.55 + i * 0.05, 0.012 + i * 0.013, 1.15 + i * 0.03)); n.rotation.y = i * 0.4; g.add(n); });
  // the couch behind him, the lamp, a side table with a mug, a plant, pictures, a calendar, a rug
  const ch = couch();
  ch.position.set(...tvp(0.1, 0, 2.95)); ch.rotation.y = TVY + Math.PI;
  g.add(ch);
  const fl = floorLamp();
  fl.position.set(...tvp(1.55, 0, 2.6));
  g.add(fl);
  const L1 = new THREE.PointLight('#ffd49a', 2.4, 5, 2); L1.position.set(fl.position.x, 1.5, fl.position.z);
  g.add(L1);
  const st = F.smallTable({ w: 0.5, d: 0.5, h: 0.5, shelf: false });
  st.position.set(...tvp(-1.25, 0, 2.6));
  g.add(st, at(F.cup('#f0b83a'), st.position.x, 0.5, st.position.z));
  g.add(at(F.rug(2.6, 1.8, { seed: 4, field: '#2f5d50', border: '#c88a3a' }), ...tvp(0, 0, 1.4), TVY));
  const pics = [[1.0, 1.75, (c, w, h) => { c.fillStyle = '#d9c8a2'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a3530'; c.beginPath(); c.arc(w / 2, h / 2, h * 0.3, 0, 6.283); c.fill(); }], [-1.7, 1.7, (c, w, h) => { c.fillStyle = '#8fb0c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#f29ab8'; c.fillRect(w * 0.2, h * 0.4, w * 0.6, h * 0.35); c.fillStyle = '#7fd8c0'; c.fillRect(w * 0.2, h * 0.55, w * 0.6, h * 0.08); }]];
  for (const [x, y, d] of pics) { const p = F.framed(0.55, 0.42, d, { gilt: x > 0 }); p.position.set(x, y, ZB); g.add(p); }
  const cal = F.card(canvasTex(256, 360, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8262c'; c.fillRect(0, 0, w, 90); c.fillStyle = '#fff'; c.font = FONT(56); c.textAlign = 'center'; c.fillText('1984', w / 2, 66); c.fillStyle = '#2a2430'; c.font = FONT(18); for (let i = 0; i < 31; i++) c.fillText(String(i + 1), 30 + (i % 7) * 33, 130 + Math.floor(i / 7) * 44); }), 0.3, 0.42);
  cal.position.set(-0.55, 1.55, ZB + 0.01);
  g.add(cal);
  const plant = G(M(lathe([[0.12, 0], [0.15, 0.26], [0.16, 0.28]], 20), paint('#2f5d8a')), ...Array.from({ length: 9 }, (_, i) => M(new THREE.SphereGeometry(0.14, 10, 8), matte(i % 2 ? '#4f8a3a' : '#3f7a32', 0.6), { at: [Math.cos(i) * 0.12, 0.42 + (i % 3) * 0.1, Math.sin(i) * 0.12] })));
  plant.position.set(X1 - 0.35, 0, ZB + 0.4);
  g.add(plant);

  // ---- Larson on his cushion, remote in his right hand, pencil in his left, notebook on his knee ----
  g.add(at(G(M(rbox(0.55, 0.16, 0.55, 0.08), paint('#c8262c', { roughness: 0.6 }))), SEAT[0], 0.08, SEAT[2], SEAT_YAW));
  const cast = makeCast(g);
  const larson = cast.add('larson', makeStickman(LARSON), { at: SEAT, yaw: SEAT_YAW, face: 'think' });
  larson.at(-10).sit({ seat: 0.2, feet: 0.62 });
  const remote = makeRemote(), pencil = G(M(cyl(0.008, 0.14, 6), paint('#f0b83a')));
  const pad = notebook(11);
  g.add(remote, pencil, pad);
  cast.attach(remote, -10, larson.actor.sockets.handR, { pos: [0, 0.05, 0.01] });
  cast.attach(pencil, -10, larson.actor.sockets.handL, { pos: [0, 0.04, 0] });
  // the notebook rests on his shins
  const PAD = tvp(0.7, 0.3, 1.33);
  pad.position.set(...PAD); pad.rotation.set(-0.35, SEAT_YAW, 0);
  const SCREEN = tvp(-0.08, 0.87, 0.3);
  larson.at(-10).lookAt(SCREEN);
  larson.at(-10).carry({ hand: 'R', carry: [0.35, -0.35, 0.55] });
  for (const j of JAB) larson.at(j - 0.18).point(SCREEN, { hand: 'R', hold: 0.32 });
  larson.at(W.played - 0.6).point(SCREEN, { hand: 'R', hold: 0.5 });
  larson.at(W.taped - 0.4).point(SCREEN, { hand: 'R', hold: 0.5 });
  larson.at(JAB[0] + 0.12).write([PAD[0], PAD[1] + 0.03, PAD[2]], { hand: 'L', dur: 0.2 }).lookAt([PAD[0], PAD[1], PAD[2]], { dur: 0.18 });
  larson.at(JAB[2] + 0.1).write([PAD[0], PAD[1] + 0.03, PAD[2]], { hand: 'L', dur: 0.6 }).lookAt([PAD[0], PAD[1], PAD[2]], { dur: 0.5 }).face('smug');
  larson.at(W.played).face('think');

  const SUN = sunAt(DEN, 20, 68);
  // the camera: in front of the TV (screen, VCR, the box), then round past the TV's side onto his face
  const FACE = [SEAT[0], 0.98, SEAT[2]];
  const shots = [{
    name: 'den: VCR, REC, PLAY, Pause Play Pause', from: CUT.s5, to: CUT.s6, in: 'cut', mood: SUN, shadow: 6, hazeD: 0.006,
    T: [CUT.s5, W.vcr + 0.2, W.taped + 0.3, W.played, W.pause1, CUT.s6],
    pos: [tvp(-0.3, 1.2, 2.9), tvp(-0.15, 1.0, 2.4), tvp(-1.1, 1.05, 1.5), tvp(-1.15, 1.05, 0.45), tvp(-1.0, 1.05, 0.25), tvp(-0.98, 1.02, 0.2)],
    look: [tvp(-0.1, 0.55, 0), tvp(-0.12, 0.35, 0.1), tvp(-0.1, 0.75, 0), [FACE[0], 0.7, FACE[2]], [FACE[0], 0.68, FACE[2]], [FACE[0], 0.68, FACE[2]]],
    fov: [36, 34, 34, 34, 34, 34], focus: [2.9, 2.3, 1.6, 2.5, 2.4, 2.35], K: 40, band: 0.1,
  }];
  const P = () => tvp(0.4, 1.2, 1.15);
  const labels = [
    ['VCR', { at: tvp(-0.12, 0.35, 0.3), from: W.vcr - 0.05, to: W.taped - 0.1, size: 0.07 }],
    ['PAUSE', { at: P(0.75), from: JAB[0], to: JAB[1] - 0.02, size: 0.065 }],
    ['PLAY', { at: P(0.75), from: JAB[1], to: JAB[2] - 0.02, size: 0.065 }],
    ['PAUSE', { at: P(0.75), from: JAB[2], to: CUT.s6, size: 0.065 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const m = mode(t), paused = m === 'PAUSE';
      // the picture: the board's light chasing (frozen while paused), with the VCR's overlay
      const L = lightAt(paused ? (m === 'PAUSE' && t >= JAB[2] ? JAB[2] : JAB[0]) : t, { pattern: 1 });
      tv.screen.material.map = boardScreenTex(m === '12:00' ? 0 : L.n, m === 'REC' ? 'rec' : m === 'PLAY' ? 'play' : m === 'PAUSE' ? 'pause' : '');
      vcr.update(t, m);
      tvLight.intensity = m === '12:00' ? 1.2 : 2.0 + (paused ? 0 : 0.4 * Math.sin(t * 23));
      outside.update(t);
      cast.update(t);
    },
    events: () => cast.events(),
  };
}
