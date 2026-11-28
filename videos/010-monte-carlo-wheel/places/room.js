// 010 place: Jagger's HOTEL ROOM at night. One flight (CUT.s4 to s5):
//   he reads the six lists by lamplight; taps five of them on "five wheels were fair"; points at the sixth, where a few
//   numbers stand far taller than the rest, on "far too often".
// Local space: floor y = 0, back wall (night window) at z = -2.6, side walls at x = -3.2 and +3.2, camera side +z.
// The lists are our own set dressing: a tally of each number per table (see script.md).
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { fire, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { notebook } from '../roulette.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const NIGHT_ROOM = {
  ...MOOD.ROOM, sunDir: dir(30, 48), sun: '#ffd6a0', sunI: 2.4,
  top: '#5a4058', hor: '#d9b48c', gnd: '#3d2e2a', glow: 0.6, disc: 0, envI: 0.9,
  haze: '#8a6a5c', hazeD: 0.012, charTint: '#fff0d6', charShadow: [0.66, 0.6, 0.68], bloom: 0.7, exposure: 1.05, sat: 1.1,
};
const ZB = -2.6, X0 = -3.2, X1 = 3.2, H = 3.4;
const DESK = { x: 0, z: -0.72, w: 1.9, d: 1.0, h: 0.8 };
const SEAT = [0.0, 0, -1.48];
const HOT = [18, 15, 12]; // the tall bars on list 6 (the same numbers Jagger backs in the casino)
// where list k (1..6) lies on the desk: two rows of three, list 6 front right
const LIST = (k) => [DESK.x - 0.6 + ((k - 1) % 3) * 0.6, DESK.h + 0.004, DESK.z - 0.2 + Math.floor((k - 1) / 3) * 0.42];

function listTex(k) {
  return canvasTex(512, 384, (c, w, h) => {
    const r = rng(k * 7 + 3);
    c.fillStyle = '#f4eedc'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.font = `44px ${F.HEAVY}`; c.textBaseline = 'middle';
    c.fillText(`TABLE ${k}`, 24, 40);
    c.strokeStyle = '#2a2430'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(20, 330); c.lineTo(w - 16, 330); c.stroke();
    for (let n = 0; n <= 36; n++) {
      const hot = k === 6 && HOT.includes(n);
      const v = hot ? 0.92 + r() * 0.06 : 0.3 + r() * 0.12;
      c.fillStyle = hot ? '#c8262c' : '#3d5a8a';
      c.fillRect(24 + n * 12.6, 330 - v * 250, 9, v * 250);
    }
    c.fillStyle = 'rgba(42,36,48,0.55)'; c.font = `18px ${F.TYPE}`;
    for (let n = 0; n <= 36; n += 6) c.fillText(String(n), 22 + n * 12.6, 352);
  });
}

export function buildRoom() {
  const g = new THREE.Group();
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  // floor and walls (striped paper above dark panelling)
  const fl = F.parquetTex('#8a5a32', 3).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(4, 5); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 9), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.8], cast: false }));
  const paper = mapped(canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#6a2e3a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#7a3a46'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 14, h);
    c.fillStyle = '#d9a640'; for (let y = 16; y < h; y += 64) for (let x = 7; x < w; x += 32) { c.beginPath(); c.arc(x, y, 3, 0, 6.28); c.fill(); }
  }, { repeat: [6, 3] }), 0.85);
  const WIN = { x: -1.6, w: 1.3, sill: 0.95, top: 2.85 };
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0, wx0, 0, H, ZB - 0.24, ZB, paper), box(wx1, X1, 0, H, ZB - 0.24, ZB, paper), box(wx0, wx1, 0, WIN.sill, ZB - 0.24, ZB, paper), box(wx0, wx1, WIN.top, H, ZB - 0.24, ZB, paper));
  g.add(box(X0 - 0.24, X0, 0, H, ZB, 6, paper), box(X1, X1 + 0.24, 0, H, ZB, 6, paper));
  const panel = F.wood('#4a2418', 601, 0.4, 0.6);
  g.add(box(X0, X1, 0, 0.9, ZB, ZB + 0.05, panel), box(X0, X0 + 0.05, 0, 0.9, ZB, 6, panel), box(X1 - 0.05, X1, 0, 0.9, ZB, 6, panel));
  g.add(box(X0, X1, 0.88, 0.94, ZB, ZB + 0.08, brass(0.3)));
  // the window: Monte Carlo at night beyond it
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: WIN.top - 0.2, wall: 0.24, curtain: '#2e4a6a' });
  win.position.set(WIN.x, 0, ZB);
  g.add(win);
  const city = F.cityBackdrop({ seed: 4, hazeColor: '#3a4a7a', skyTop: '#0e1838', skyLow: '#3a3a6a' });
  city.position.set(WIN.x, 0, ZB - 0.24);
  g.add(city);
  // the desk, the lamp, the lists and the clerks' notebooks
  const desk = F.desk({ w: DESK.w, d: DESK.d, h: DESK.h });
  desk.position.set(DESK.x, 0, DESK.z);
  g.add(desk);
  const lamp = F.bankersLamp();
  lamp.position.set(-0.75, DESK.h, -1.05);
  lamp.rotation.y = 0.4;
  g.add(lamp);
  const lists = [1, 2, 3, 4, 5, 6].map((k) => {
    const s = F.sheet(listTex(k), 0.5, 0.375);
    s.position.set(...LIST(k));
    s.rotation.y = (k % 2 ? 0.04 : -0.05) + (k === 6 ? -0.06 : 0);
    g.add(s);
    return s;
  });
  for (let i = 0; i < 6; i++) { const nb = notebook(i + 1); nb.position.set(0.74 - (i % 2) * 0.03, DESK.h + 0.012 * (i + 1), -1.08 + (i % 2) * 0.02); nb.rotation.y = 0.2 * (i % 3); g.add(nb); }
  g.add(at(F.inkwell(), 0.55, DESK.h, -1.1, 0.3), at(F.cup('#7a3530'), -0.4, DESK.h, -1.1, 0.2));
  const chair = F.swivelChair({ seat: 0.55 });
  chair.position.set(SEAT[0], 0, SEAT[2] - 0.04);
  g.add(chair);
  // the rest of the room: bed, wardrobe, washstand, fireplace with a fire, coat stand with his top hat, suitcase,
  // pictures, rug, mirror, clock on the mantel
  const bed = G(M(rbox(1.5, 0.35, 2.0, 0.1), matte('#efe6d4', 0.7), { at: [0, 0.55, 0] }), M(rbox(1.56, 0.12, 1.4, 0.06), matte('#7a3530', 0.6), { at: [0, 0.76, 0.3] }), M(rbox(1.6, 1.2, 0.1, 0.04), F.wood('#5a2a1a', 602), { at: [0, 0.6, -1.0] }), M(rbox(1.0, 0.18, 0.4, 0.08), matte('#f6f0e4', 0.7), { at: [0, 0.82, -0.7] }));
  for (const x of [-0.7, 0.7]) for (const z of [-0.95, 0.95]) bed.add(M(cyl(0.04, 0.4, 10), brass(0.2), { at: [x, 0.2, z] }));
  g.add(at(bed, 2.35, 0, -1.4, 0));
  const ward = G(M(rbox(1.1, 2.3, 0.6, 0.03), F.wood('#5a2a1a', 603), { at: [0, 1.15, 0] }));
  for (const x of [-0.27, 0.27]) ward.add(M(rbox(0.5, 1.8, 0.02, 0.01), F.wood('#6a3420', 604), { at: [x, 1.2, 0.31] }), M(new THREE.SphereGeometry(0.03, 10, 8), brass(0.15), { at: [x * 0.2, 1.2, 0.34] }));
  g.add(at(ward, -2.55, 0, 0.2, Math.PI / 2));
  const fp = G(M(rbox(1.5, 1.1, 0.4, 0.03), new THREE.MeshPhysicalMaterial({ color: '#e9dcc4', roughness: 0.2, clearcoat: 1 }), { at: [0, 0.55, 0] }), M(rbox(0.8, 0.7, 0.42, 0.02), matte('#1c1418', 0.9), { at: [0, 0.4, 0.02] }), M(rbox(1.7, 0.08, 0.5, 0.02), new THREE.MeshPhysicalMaterial({ color: '#e9dcc4', roughness: 0.2, clearcoat: 1 }), { at: [0, 1.12, 0] }));
  fp.add(M(rbox(0.6, 0.06, 0.2, 0.02), matte('#3a2420', 0.9), { at: [0, 0.1, 0.15] }));
  g.add(at(fp, 1.4, 0, ZB + 0.2));
  const flames = fire({ at: [1.4, 0.16, ZB + 0.38], size: 0.35, seed: 4, smoke: false });
  g.add(flames.g);
  const mclock = F.wallClock(0.13);
  mclock.position.set(1.4, 1.32, ZB + 0.32);
  g.add(mclock);
  const mir = F.framed(0.9, 0.7, (c, w, h) => { const gg = c.createLinearGradient(0, 0, w, h); gg.addColorStop(0, '#9aa4b4'); gg.addColorStop(1, '#5a6474'); c.fillStyle = gg; c.fillRect(0, 0, w, h); }, { gilt: true });
  mir.position.set(1.4, 1.85, ZB);
  g.add(mir);
  const stand = F.coatStand({ coat: '#7a5234', scarf: '#2e5f8a', hat: '#2a2228' });
  stand.position.set(-2.6, 0, 1.6);
  g.add(stand);
  g.add(at(F.suitcase({ tag: 'BRADFORD' }), -2.1, 0.01, -2.1, 0.4));
  g.add(at(F.rug(2.6, 2.0, { seed: 6 }), 0, 0, -0.6, 0));
  for (const [x, y, s] of [[-2.6, 2.0, 1], [0.1, 2.1, 2]]) {
    const pic = F.framed(0.6, 0.45, (c, w, h) => { c.fillStyle = s === 1 ? '#8fb0c8' : '#d9c8a2'; c.fillRect(0, 0, w, h); c.fillStyle = s === 1 ? '#2f5a8a' : '#7a3530'; c.fillRect(0, h * 0.62, w, h * 0.38); c.fillStyle = '#f2e6c0'; c.beginPath(); c.arc(w * 0.7, h * 0.35, w * 0.08, 0, 6.28); c.fill(); }, { gilt: s === 2, seed: s });
    pic.position.set(x, y, ZB); g.add(pic);
  }
  const wash = G(M(rbox(0.6, 0.8, 0.45, 0.02), F.wood('#6a3420', 605), { at: [0, 0.4, 0] }), M(lathe([[0, 0], [0.18, 0.02], [0.22, 0.1], [0.2, 0.1], [0, 0.04]], 20), matte('#f2ecdc', 0.3), { at: [0, 0.8, 0] }), M(lathe([[0.06, 0], [0.09, 0.08], [0.06, 0.22], [0.05, 0.28], [0.07, 0.3]], 16), matte('#f2ecdc', 0.3), { at: [0.12, 0.84, -0.08] }));
  g.add(at(wash, -2.85, 0, -1.6, Math.PI / 2));
  // lights: the desk lamp, the fire
  const L1 = new THREE.PointLight('#ffe2a8', 3.2, 5, 2); L1.position.set(-0.55, 1.25, -0.9);
  const L2 = new THREE.PointLight('#ff9a50', 2.2, 4, 2); L2.position.set(1.4, 0.5, ZB + 0.8);
  g.add(L1, L2);

  // ---- Jagger: no hat (it is on the stand), reading ----
  const cast = makeCast(g);
  const jag = cast.add('jagger', makeStickman({ costume: { kind: 'suit', jacket: '#7a5234', tie: '#2e5f8a', shirt: '#f4efe2' }, hair: 'side', moustache: true, hairColor: '#6a4a30' }), { at: SEAT, yaw: 0, face: 'think' });
  jag.at(-10).sit({ seat: 0.55 });
  const P = (k, dx = 0, dz = 0) => { const p = LIST(k); return [p[0] + dx, p[1] + 0.02, p[2] + dz]; };
  jag.at(-1).lookAt(P(1), { dur: 0.6 });
  jag.at(W.read - 0.2).lookAt(P(2), { dur: 0.5 }).after(0.5).lookAt(P(3), { dur: 0.5 });
  // "Five wheels were fair": a tap on each of the five
  const TAPS = [0, 1, 2, 3, 4].map((i) => W.five - 0.15 + i * 0.16);
  const fiveAt = (tt) => P(Math.min(5, 1 + Math.floor((tt - TAPS[0] + 0.08) / 0.16)));
  jag.at(TAPS[0] - 0.3).tap((tt) => fiveAt(tt), TAPS, { hand: 'L', after: 0.15 }).lookAt((tt) => fiveAt(tt), { dur: 0.9 });
  jag.at(W.fair).face('calm').nod(1);
  jag.at(W.sixth - 0.2).point(P(6, 0.05, 0.02), { hand: 'R', hold: 2.4 }).lookAt(P(6), { dur: 2.4 }).face('wide');
  jag.at(W.often - 0.4).lookAt([0.5, 1.9, 2.9], { dur: 0.7 }).face('smug');

  const stars = glint([{ at: [0.5, DESK.h + 0.25, -0.25], size: 0.3, t0: W.often - 0.05 }]);
  g.add(stars.g);
  // Depth plan: the camera stands in front of the desk and pushes along z: the tally sheets near (two rows, front row
  // z -0.5), Jagger behind the desk. Only the height changes a little; his taps cross the frame, the camera stays.
  const shots = [{
    name: 'room at night: he reads the lists; five fair, the sixth not', from: CUT.s4, to: CUT.s5, in: 'cut', mood: NIGHT_ROOM, shadow: 6, hazeD: 0.012, pace: 'push',
    T: [CUT.s4, W.lists, W.five + 0.2, W.sixth + 0.2, W.often, CUT.s5],
    pos: [[0.5, 2.3, 5.2], [0.5, 2.2, 4.6], [0.4, 2.2, 3.8], [0.5, 2.0, 3.3], [0.5, 1.9, 3.0], [0.5, 1.9, 2.9]],
    look: [[0.1, 1.15, -1.2], [0.1, 1.1, -1.0], [0.1, 1.0, -0.8], [0.4, 0.95, -0.6], [0.2, 1.2, -1.2], [0.2, 1.2, -1.3]],
    fov: [36, 36, 40, 36, 34, 34], focus: [6.5, 5.8, 4.8, 4.0, 4.5, 4.4], K: [44, 44, 40, 40, 44, 44], band: 0.05,
  }];

  const labels = [
    ['5 FAIR', { at: [0.1, 1.0, -0.15], from: W.five, to: W.sixth - 0.1, icon: 'tick', size: 0.065 }],
    ['TOO OFTEN', { at: [0.7, 1.05, -0.1], from: W.often - 0.35, to: CUT.s5 - 0.05, icon: 'x', rim: '#ff6b5a', size: 0.075 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      flames.update(t); stars.update(t);
      cast.update(t);
    },
  };
}
