// 018 place: Reis's STUDY in Lisbon at night, 1924. One flight (CUT.s4 to s5):
//   he writes the forged papers on Bank of Portugal letterheads ("forged papers"), presses the red seal on ("Bank of
//   Portugal"), the pile of orders for a "secret new batch", then points at the map of Angola on "For Angola, he said".
// Local space: floor y = 0, back wall (night window) at z = -2.6, side walls at x = -3.2 and +3.2, camera side +z.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint, smoke } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast, back } from '@kit/actor';
import { contractTex } from '../props.js';
import { REIS_BARE } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const NIGHT_STUDY = {
  ...MOOD.ROOM, sunDir: dir(25, 46), sun: '#ffd6a0', sunI: 2.5,
  top: '#5a4a58', hor: '#d9b48c', gnd: '#3d2e2a', glow: 0.6, disc: 0, envI: 0.95,
  haze: '#8a6a5c', hazeD: 0.01, charTint: '#fff0d6', charShadow: [0.66, 0.6, 0.68], bloom: 0.7, exposure: 1.08, sat: 1.1,
};
const ZB = -2.6, X0 = -3.2, X1 = 3.2, H = 3.4;
const DESK = { x: 0, z: -0.72, w: 1.9, d: 1.0, h: 0.8 };
const SEAT = [0.0, 0, -1.48];
const PAPER = [-0.05, DESK.h + 0.004, -0.55];
const MAP = [0.15, 1.9, ZB + 0.02]; // straight behind Reis, in the line of the lens
const SEAL_T = W.bank;

function angolaTex() {
  return canvasTex(512, 420, (c, w, h) => {
    c.fillStyle = '#e9dcb8'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#9fc0cf'; c.fillRect(0, 0, 120, h); // the Atlantic
    c.strokeStyle = 'rgba(90,70,50,0.25)'; c.lineWidth = 2;
    for (let x = 40; x < w; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 40; y < h; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    // a rough outline of Angola (drawn freehand for the set)
    c.fillStyle = '#c9a25a'; c.strokeStyle = '#5a3a22'; c.lineWidth = 6;
    c.beginPath();
    const P = [[150, 60], [250, 70], [270, 110], [330, 120], [350, 170], [420, 170], [430, 230], [400, 250], [410, 330], [360, 360], [250, 360], [210, 380], [140, 370], [150, 300], [120, 240], [140, 170], [120, 110]];
    P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.font = `46px ${F.HEAVY}`; c.fillText('ANGOLA', 280, 250);
    c.fillStyle = '#c2242a'; c.beginPath(); c.arc(150, 150, 9, 0, 6.28); c.fill();
  });
}

export function buildStudy() {
  const g = new THREE.Group(), timed = [];
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  const fl = F.parquetTex('#7a4a2a', 7).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(4, 5); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 9), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.8], cast: false }));
  const paper = mapped(canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#2f5a4a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3a6a56';
    for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < w; x += 64) { c.beginPath(); c.ellipse(x + 16, y + 32, 10, 20, 0, 0, 6.28); c.fill(); c.beginPath(); c.ellipse(x + 16, y + 32, 20, 8, 0, 0, 6.28); c.fill(); }
  }, { repeat: [6, 3] }), 0.85);
  const WIN = { x: -1.5, w: 1.3, sill: 0.95, top: 2.85 };
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0, wx0, 0, H, ZB - 0.24, ZB, paper), box(wx1, X1, 0, H, ZB - 0.24, ZB, paper), box(wx0, wx1, 0, WIN.sill, ZB - 0.24, ZB, paper), box(wx0, wx1, WIN.top, H, ZB - 0.24, ZB, paper));
  g.add(box(X0 - 0.24, X0, 0, H, ZB, 6, paper), box(X1, X1 + 0.24, 0, H, ZB, 6, paper));
  const panel = F.wood('#4a2418', 801, 0.4, 0.6);
  g.add(box(X0, X1, 0, 0.9, ZB, ZB + 0.05, panel), box(X0, X0 + 0.05, 0, 0.9, ZB, 6, panel), box(X1 - 0.05, X1, 0, 0.9, ZB, 6, panel));
  g.add(box(X0, X1, 0.88, 0.94, ZB, ZB + 0.08, brass(0.3)));
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: WIN.top - 0.2, wall: 0.24, curtain: '#7a2f3a' });
  win.position.set(WIN.x, 0, ZB);
  g.add(win);
  const city = F.cityBackdrop({ seed: 6, hazeColor: '#3a4a7a', skyTop: '#0e1838', skyLow: '#3a3a6a' });
  city.position.set(WIN.x, 0, ZB - 0.24);
  g.add(city);
  // desk and its things
  const desk = F.desk({ w: DESK.w, d: DESK.d, h: DESK.h, leather: '#5a2a26' });
  desk.position.set(DESK.x, 0, DESK.z);
  g.add(desk);
  const onDesk = (o, x, z, ry = 0, y = DESK.h) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  onDesk(F.bankersLamp(), -0.75, -1.02, 0.4);
  onDesk(F.typewriter(), 0.62, -0.95, -0.3);
  onDesk(F.inkwell(), -0.42, -0.62, 0.2);
  onDesk(F.inkPad(0.3, 0.16), 0.42, -0.5, 0.1);
  const stamp = onDesk(F.rubberStamp({ w: 0.24, d: 0.12 }), 0.42, -0.5, 0.1, DESK.h + 0.03);
  onDesk(F.paperStack({ w: 0.3, d: 0.4, h: 0.07, seed: 14 }), -0.7, -0.5, 0.15);
  onDesk(F.cup('#7a3530'), 0.8, -0.45, 0.2);
  // the forged order on the blotter, and its seal (pressed on at "Bank")
  const sheet = F.sheet(contractTex(), 0.34, 0.48);
  sheet.position.set(...PAPER); sheet.rotation.y = 0.04;
  g.add(sheet);
  const seal = M(cyl(0.035, 0.012, 20), paint('#c0242a', { roughness: 0.3 }), { at: [PAPER[0] + 0.1, PAPER[1] + 0.006, PAPER[2] + 0.17] });
  g.add(seal);
  // a candle and a stick of red sealing wax
  const candle = G(M(lathe([[0, 0], [0.06, 0], [0.065, 0.02], [0.03, 0.03], [0, 0.03]], 16), brass(0.2)), M(cyl(0.022, 0.16, 12), matte('#f4ecd6', 0.6), { at: [0, 0.11, 0] }), M(new THREE.SphereGeometry(0.018, 10, 8), glow('#ffcf70', 3), { at: [0, 0.21, 0], scale: [1, 1.6, 1], cast: false }));
  onDesk(candle, 0.3, -0.98);
  onDesk(G(M(cyl(0.012, 0.14, 8), paint('#c0242a', { roughness: 0.3 }), { rot: [0, 0, Math.PI / 2], at: [0, 0.012, 0] })), 0.22, -0.32, 0.4);
  // the pile of finished orders that grows while he works
  const done = [];
  for (let i = 0; i < 5; i++) { const s = F.sheet(contractTex(), 0.3, 0.42); s.position.set(-0.55, DESK.h + 0.07 + i * 0.004, -0.5); s.rotation.y = 0.12 - i * 0.06; g.add(s); done.push(s); }
  const DONE_T = [0, 1, 2, 3, 4].map((k) => W.ordering + k * 0.22);
  const chair = F.swivelChair({ seat: 0.55, pad: '#7a2f3a' });
  chair.position.set(SEAT[0], 0, SEAT[2] - 0.04);
  g.add(chair);
  // the room: bookcase, globe, map of Angola, coat stand with his hat, filing cabinet, clock, rug, pictures, basket
  const bc = F.bookcase({ w: 1.6, h: 2.3, d: 0.36, shelves: 5, seed: 8 });
  bc.position.set(X0 + 0.2, 0, -0.9); bc.rotation.y = Math.PI / 2; g.add(bc);
  const map = F.framed(1.2, 1.0, (c, w, h) => c.drawImage(angolaTex().image, 0, 0, w, h), { gilt: true });
  map.position.set(MAP[0], MAP[1], MAP[2]); g.add(map);
  const gl = F.globe(); gl.position.set(2.5, 0, 0.6); g.add(gl);
  const stand = F.coatStand({ coat: '#e6dcc2', scarf: '#c4302c', hat: '#3a2e2a' }); stand.position.set(-2.6, 0, 1.4); g.add(stand);
  const fc = F.filingCabinet({ seed: 5, color: '#5a4a3c' }); fc.position.set(2.5, 0, ZB + 0.35); g.add(fc);
  g.add(at(F.radio(), 2.5, 1.4, ZB + 0.33, -0.2));
  const clock = F.wallClock(0.22); clock.position.set(-0.2, 2.6, ZB); g.add(clock);
  g.add(at(F.rug(2.6, 2.0, { seed: 9, field: '#2f4a6a' }), 0, 0, -0.6, 0));
  for (const [x, y, s] of [[-2.5, 2.0, 2]]) { const pic = F.framed(0.55, 0.42, (c, w, h) => { c.fillStyle = s === 1 ? '#d9c8a2' : '#8fb0c8'; c.fillRect(0, 0, w, h); c.fillStyle = s === 1 ? '#7a3530' : '#2f5a8a'; c.fillRect(0, h * 0.6, w, h * 0.4); c.fillStyle = '#f2e6c0'; c.beginPath(); c.arc(w * 0.68, h * 0.34, w * 0.08, 0, 6.28); c.fill(); }, { gilt: s === 1, seed: s }); pic.position.set(x, y, ZB); g.add(pic); }
  const basket = F.wasteBasket({ seed: 6 }); basket.position.set(-1.25, 0, -1.2); g.add(basket);
  for (let i = 0; i < 4; i++) { const cr = F.crumple(0.05, i + 3); cr.position.set(-1.0 + i * 0.22, 0.05, -0.6 + (i % 2) * 0.3); g.add(cr); }
  g.add(at(F.suitcase({ tag: 'LISBOA', color: '#7a4a2c' }), 1.9, 0.01, -1.9, -0.3));
  // lamp light and the candle
  const L1 = new THREE.PointLight('#ffe2a8', 3.4, 5, 2); L1.position.set(-0.55, 1.3, -0.9);
  const L2 = new THREE.PointLight('#ffb060', 1.2, 3, 2); L2.position.set(0.3, 1.1, -0.95);
  const L3 = new THREE.PointLight('#ffd49a', 2.0, 6, 2); L3.position.set(1.6, 2.4, 1.2);
  g.add(L1, L2, L3);
  const flameSmoke = smoke({ at: [0.3, DESK.h + 0.24, -0.98], rate: 3, life: 1.6, rise: 0.4, drift: [0.03, 0.01], size: [0.02, 0.12], color: ['#d8d0c8', '#bdb6ae'], opacity: 0.18, seed: 3 });
  g.add(flameSmoke.g);

  // ---- Reis, without his hat (it is on the stand), writing ----
  const cast = makeCast(g, { ground: () => 0 }) // feet rest on the floor (ground.js);
  const reis = cast.add('reis', makeStickman(REIS_BARE), { at: SEAT, yaw: 0, face: 'think' });
  reis.at(-10).sit({ seat: 0.55 });
  const pen = F.fountainPen();
  g.add(pen);
  cast.attach(pen, -10, reis.actor.sockets.handR, { pos: [0, 0.02, 0.03], rot: [Math.PI - 0.6, 0, 0.2] });
  reis.at(CUT.s4 - 0.3).write([PAPER[0] - 0.04, PAPER[1], PAPER[2] + 0.05], { hand: 'R', dur: SEAL_T - CUT.s4 - 0.1 });
  reis.at(SEAL_T - 0.35).tap([PAPER[0] + 0.1, PAPER[1] + 0.02, PAPER[2] + 0.17], [SEAL_T], { hand: 'L', after: 0.2, lift: 0.18 }).lookAt([PAPER[0] + 0.1, PAPER[1], PAPER[2] + 0.15], { dur: 0.6 }).face('smug');
  reis.at(W.ordering - 0.1).lookAt([-0.55, DESK.h + 0.1, -0.5], { dur: 0.9 }).face('think');
  reis.at(W.secret).lookAt([-1.0, 1.65, 3.2], { dur: 0.8 }).face('smug');
  reis.at(W.angola - 0.35).point([MAP[0], MAP[1], MAP[2]], { hand: 'L', hold: 1.2 }).lookAt([0.8, 1.6, 3.2], { dur: 1.2 }).face('happy');
  reis.at(W.said - 0.5).says(0.6);

  const stars = glint([{ at: [PAPER[0] + 0.1, PAPER[1] + 0.05, PAPER[2] + 0.17], size: 0.25, t0: SEAL_T + 0.05 }, { at: [MAP[0] + 0.5, MAP[1] + 0.48, MAP[2] + 0.06], size: 0.4, t0: W.angola + 0.1 }]);
  g.add(stars.g);
  timed.push((t) => {
    seal.visible = t >= SEAL_T;
    seal.scale.setScalar(t >= SEAL_T ? 1 + 0.35 * Math.exp(-(t - SEAL_T) * 10) : 1);
    done.forEach((s, i) => { s.visible = t >= DONE_T[i]; });
    stamp.visible = true;
    stars.update(t); flameSmoke.update(t);
  });

  const shots = [{
    name: 'study: the forged orders, the seal, For Angola', from: CUT.s4, to: CUT.s5, in: 'cut', mood: NIGHT_STUDY, shadow: 5, hazeD: 0.01,
    T: [CUT.s4, W.bank, W.secret, W.angola, CUT.s5],
    pos: [[0.2, 1.8, 4.0], [0.2, 1.75, 3.5], [0.15, 1.7, 3.1], [0.15, 1.65, 2.7], [0.15, 1.65, 2.6]],
    look: [[0.1, 1.35, -1.2], [0.1, 1.3, -1.2], [0.1, 1.3, -1.2], [0.1, 1.35, -1.2], [0.1, 1.35, -1.2]],
    fov: [42, 42, 42, 42, 42], focus: [5.2, 4.7, 4.3, 3.9, 3.8], K: [40, 40, 44, 44, 44], pace: 'push', band: 0.05,
  }];
  const labels = [
    ['BANCO DE PORTUGAL', { at: [PAPER[0] - 0.05, DESK.h + 0.1, PAPER[2] + 0.3], from: W.bank - 0.1, to: W.ordering + 0.3, size: 0.045 }],
    ['SECRET NEW BATCH', { at: [0.3, 1.8, -0.7], from: W.secret - 0.05, to: W.angola - 0.3, size: 0.048 }],
    ['FOR ANGOLA', { at: [MAP[0], MAP[1] + 0.45, MAP[2] + 0.1], from: W.angola, to: CUT.s5 - 0.05, size: 0.06 }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
