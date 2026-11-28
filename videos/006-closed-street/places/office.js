// 006 place: the TRANSPORTATION COMMISSIONER's office, New York, spring 1990 (9.10-15.07). One flight.
// A table model of midtown: a main street with a side street either side, little blocks, toy cars. The commissioner
// expects trouble; on "close" he sets a toy barrier across the main street, and every car that comes after turns off
// and squeezes onto the side streets, which clog. Local space: floor y = 0, back wall at z = -2.6, camera side open (+z).
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeStickman, makeCast } from '@kit/actor';
import { buildRoom } from '../room.js';
import { boxInto, bagMesh } from '../city.js';
import { runSim } from '../sim.js';
import { barricade } from '../streetprops.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const OFFICE = { ...MOOD.ROOM, sunDir: dir(200, 26), sun: '#ffd8a4', sunI: 3.6, envI: 0.85, glow: 1.1, hazeD: 0.01, haze: '#d6b48c', bloom: 0.6 };

const TX = -0.3, TZ = -0.5, TH = 0.86;            // the model table: centre and top height
const ZM = 0, ZN = -0.36, ZS = 0.36, JX = -0.86;    // model streets (table-local z) and the junction (x)
const CLOSE = 11.53;                                 // cars after this turn off; the barrier lands at about 12.2
const SC = 0.05;                                    // model cars, 18 cm long

function modelCity() {
  const g = new THREE.Group(), r = rng(14);
  // base board with a raised rim
  g.add(M(rbox(2.6, 0.05, 1.5, 0.02), matte('#7d7a72', 0.8), { at: [0, 0.025, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(2.66, 0.08, 0.04, 0.01), F.wood(F.WALNUT, 3), { at: [0, 0.04, s * 0.75] }), M(rbox(0.04, 0.08, 1.54, 0.01), F.wood(F.WALNUT, 4), { at: [s * 1.31, 0.04, 0] }));
  // streets: dark strips with a centre dash
  const asph = matte('#3b3842', 0.8);
  for (const [z, w] of [[ZM, 0.15], [ZN, 0.11], [ZS, 0.11]]) g.add(M(new THREE.PlaneGeometry(2.6, w), asph, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.052, z], cast: false }));
  for (const x of [JX, -0.2, 0.46]) g.add(M(new THREE.PlaneGeometry(0.11, 1.5), asph, { rot: [-Math.PI / 2, 0, 0], at: [x, 0.052, 0], cast: false }));
  for (let x = -1.25; x < 1.25; x += 0.08) g.add(M(new THREE.PlaneGeometry(0.035, 0.006), matte('#f4efe2', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [x, 0.054, ZM], cast: false }));
  // little buildings on the blocks (merged), each block a cluster
  const walls = [0, 1, 2].map(() => ({ p: [], n: [], u: [], i: [] })), roofs = { p: [], n: [], u: [], i: [] };
  const xs = [-1.28, JX - 0.055, JX + 0.055, -0.255, -0.145, 0.405, 0.515, 1.28];
  const zs = [-0.75, ZN - 0.055, ZN + 0.055, ZM - 0.075, ZM + 0.075, ZS - 0.055, ZS + 0.055, 0.75];
  for (let i = 0; i < xs.length; i += 2) for (let j = 0; j < zs.length; j += 2) {
    const bx0 = xs[i] + 0.02, bx1 = xs[i + 1] - 0.02, bz0 = zs[j] + 0.02, bz1 = zs[j + 1] - 0.02;
    let x = bx0;
    while (x < bx1 - 0.03) {
      const w = Math.min(bx1 - x, 0.07 + r() * 0.08), hgt = 0.025 + r() * 0.07 + (Math.abs(x) > 0.9 ? 0.05 : 0);
      boxInto(walls[Math.floor(r() * 3)], roofs, x, 0.05, bz0, x + w - 0.01, 0.05 + hgt, bz1, 0.04, 0.05);
      x += w;
    }
  }
  const fac = (col, win) => new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (c) => { c.fillStyle = col; c.fillRect(0, 0, 64, 64); c.fillStyle = win; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) c.fillRect(8 + a * 32, 8 + b * 32, 18, 20); }, { repeat: [1, 1] }), roughness: 0.6 });
  [['#c98a56', '#3a4664'], ['#d8c9a6', '#33405e'], ['#8e8f99', '#2c3550']].forEach(([c, w], i) => g.add(bagMesh(walls[i], fac(c, w))));
  g.add(bagMesh(roofs, matte('#6e6872', 0.9), { cast: false }));
  // the main street's label tag, and arches at the four street ends where the cars come and go
  for (const [z, w] of [[ZM, 0.2], [ZN, 0.15], [ZS, 0.15]]) for (const s of [-1, 1]) {
    g.add(M(rbox(0.1, 0.14, w + 0.06, 0.02), paint('#b65a44', { roughness: 0.4 }), { at: [s * 1.24, 0.12, z] }));
    g.add(M(rbox(0.11, 0.08, w, 0.01), matte('#141218', 0.9), { at: [s * 1.24, 0.09, z], cast: false }));
  }
  return g;
}

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  g.add(buildRoom({ wall: '#9fb0a6', floor: '#8a6a4a', win: { x: 1.5, w: 1.8, sill: 0.95, top: 2.95 }, town: { seed: 3 } }));

  // ---- the model table ----
  const table = new THREE.Group();
  at(table, TX, 0, TZ, 0);
  g.add(table);
  const wd = F.wood(F.OAK, 31);
  table.add(M(rbox(2.8, 0.06, 1.7, 0.02), wd, { at: [0, TH - 0.03, 0] }));
  for (const x of [-1.3, 1.3]) for (const z of [-0.75, 0.75]) table.add(M(rbox(0.07, TH - 0.06, 0.07, 0.01), wd, { at: [x, (TH - 0.06) / 2, z] }));
  table.add(M(rbox(2.6, 0.04, 1.5, 0.01), wd, { at: [0, 0.25, 0] }));
  const model = modelCity();
  model.position.y = TH;
  table.add(model);
  table.add(M(new THREE.PlaneGeometry(0.9, 0.18), mapped(signTex(['MIDTOWN TRAFFIC'], { w: 512, h: 100, bg: '#f4efe2', fg: '#1c1a20', border: '#1c1a20', font: 'Poppins, Arial Black, sans-serif' }), 0.6), { at: [0, TH - 0.12, 0.856], cast: false }));
  table.add(F.blob(3.4, 2.2, { opacity: 0.4 }));

  // ---- the model's cars, simulated once ----
  const mx = (x) => x, LEN = 3.6 * SC;
  const main = (t) => 0.32, side = (t) => 0.26 + (0.05 - 0.26) * sm((t - 12.93) / 1.2);
  const lanes = {
    M1: { pts: [[-1.32, ZM + 0.02], [JX, ZM + 0.02]], speed: main },
    M2: { pts: [[JX, ZM + 0.02], [1.32, ZM + 0.02]], speed: main },
    TN: { pts: [[JX, ZM + 0.02], [JX + 0.02, ZN + 0.06], [JX + 0.09, ZN]], speed: () => 0.22 },
    TS: { pts: [[JX, ZM + 0.02], [JX + 0.02, ZS - 0.06], [JX + 0.09, ZS]], speed: () => 0.22 },
    N1: { pts: [[-1.32, ZN], [JX + 0.09, ZN]], speed: side },
    S1: { pts: [[-1.32, ZS], [JX + 0.09, ZS]], speed: side },
    N2: { pts: [[JX + 0.09, ZN], [1.32, ZN]], speed: side },
    S2: { pts: [[JX + 0.09, ZS], [1.32, ZS]], speed: side },
  };
  const spawns = [];
  for (let t = 2; t < 15.2; t += 0.6) spawns.push({ t, lane: 'M1' });
  for (let t = 2.3; t < 15.2; t += 1.7) spawns.push({ t, lane: 'N1' }, { t: t + 0.8, lane: 'S1' });
  let turn = 0;
  const next = (c, id, t) => {
    if (id === 'M1') return t >= CLOSE ? (c.turnTo || (c.turnTo = turn++ % 2 ? 'TS' : 'TN')) : 'M2';
    if (id === 'TN' || id === 'N1') return 'N2';
    if (id === 'TS' || id === 'S1') return 'S2';
    return null;
  };
  const sim = runSim({ lanes, spawns, next, t0: 2, t1: 15.5, len: LEN, gap: 0.04, hz: 60 });
  const COL = ['#f2c12e', '#f2c12e', '#c44140', '#2f6fb0', '#f2c12e', '#e9e4d8', '#3aa860'];
  const cars = sim.cars.map((c, i) => {
    const m = makeCar({ color: COL[i % COL.length], kind: COL[i % COL.length] === '#f2c12e' ? 'cab' : 'sedan', detail: false });
    m.scale.setScalar(SC);
    m.visible = false;
    model.add(m);
    return { m, c };
  });
  timed.push((t) => {
    for (const { m, c } of cars) {
      const p = c.at(t);
      m.visible = !!p && Math.abs(p.x) < 1.2;
      if (!p) continue;
      m.position.set(mx(p.x), 0.055, p.z);
      m.rotation.y = p.yaw;
      const q = c.at(t - 0.2);
      m.userData.brake(q && p.s - q.s < 0.02 ? 1 : 0);
    }
  });

  // ---- the commissioner's desk, the room ----
  const desk = F.desk({ w: 1.7, d: 0.85, h: 0.8, base: F.WALNUT });
  at(desk, 2.0, 0, -1.55, 0);
  g.add(desk);
  const plate = G(M(rbox(0.5, 0.11, 0.06, 0.02), F.wood(F.EBONY, 5), { at: [0, 0.055, 0], rot: [-0.3, 0, 0] }));
  plate.add(M(new THREE.PlaneGeometry(0.46, 0.08), mapped(signTex(['TRANSPORTATION', 'COMMISSIONER'], { w: 512, h: 96, bg: '#c9a24a', fg: '#1c1a20', border: null, font: 'Poppins, Arial Black, sans-serif' }), 0.4), { at: [0, 0.06, 0.032], rot: [-0.3, 0, 0], cast: false }));
  at(plate, TX - 0.75, TH, TZ + 0.72, 0.25);
  g.add(plate);
  g.add(at(F.telephone(), 2.55, 0.8, -1.55, -0.4), at(F.bankersLamp(), 1.45, 0.8, -1.75, 0.3), at(F.paperStack({ w: 0.3, d: 0.4, h: 0.1, seed: 4 }), 2.2, 0.8, -1.7, 0.2), at(F.cup('#c44140'), 1.7, 0.8, -1.35, 0));
  const chair = F.swivelChair({ seat: 0.52, pad: '#5c2a26' });
  at(chair, 2.0, 0, -2.15, 0);
  g.add(chair);
  for (const [i, x] of [[1, -2.85], [2, -2.25]]) g.add(at(F.filingCabinet({ seed: i, color: '#6b7a86' }), x, 0, -2.25, 0));
  g.add(at(F.coatStand({ coat: '#3d4a66', scarf: '#c44140', hat: '#4a3a30' }), -2.8, 0, 0.6), at(F.wasteBasket({ seed: 3 }), 2.9, 0, -0.9), at(F.globe(), -2.55, 1.4, -2.25, 0.4));
  const clock = F.wallClock(0.24);
  at(clock, -0.6, 2.75, -2.6, 0);
  clock.userData.hands.h.rotation.z = -((8 + 50 / 60) / 12) * Math.PI * 2;
  clock.userData.hands.m.rotation.z = -(50 / 60) * Math.PI * 2;
  g.add(clock);
  // a street map of Manhattan on the wall, with 42nd St circled
  const mapPic = F.framed(1.3, 0.85, (c, w, h) => {
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h / 2); c.rotate(-0.5);
    c.fillStyle = '#c9d8c2'; c.fillRect(-w * 0.16, -h * 0.9, w * 0.32, h * 1.8);
    c.strokeStyle = '#8a8490'; c.lineWidth = 2;
    for (let y = -h; y < h; y += 12) { c.beginPath(); c.moveTo(-w * 0.16, y); c.lineTo(w * 0.16, y); c.stroke(); }
    for (let x = -w * 0.16; x < w * 0.16; x += 26) { c.beginPath(); c.moveTo(x, -h); c.lineTo(x, h); c.stroke(); }
    c.strokeStyle = '#c2242a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-w * 0.16, 6); c.lineTo(w * 0.16, 6); c.stroke();
    c.beginPath(); c.ellipse(0, 6, w * 0.22, 22, 0, 0, 6.283); c.stroke();
    c.restore();
    c.fillStyle = '#1c1a20'; c.font = '800 26px Poppins, Arial Black, sans-serif'; c.fillText('MANHATTAN', 16, 34);
  }, { seed: 2 });
  at(mapPic, -1.2, 1.75, -2.6, 0);
  g.add(mapPic);
  const cal = F.card(canvasTex(256, 360, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#c2242a'; c.fillRect(0, 0, w, 90);
    c.fillStyle = '#f4efe2'; c.font = '800 46px Poppins, Arial Black, sans-serif'; c.textAlign = 'center'; c.fillText('APRIL', w / 2, 62);
    c.fillStyle = '#1c1a20'; c.font = '800 60px Poppins, Arial Black, sans-serif'; c.fillText('1990', w / 2, 160);
    c.strokeStyle = '#c2242a'; c.lineWidth = 7; c.beginPath(); c.arc(w / 2, 270, 46, 0, 6.283); c.stroke(); c.font = '800 56px Poppins, Arial Black, sans-serif'; c.fillText('22', w / 2, 290);
  }), 0.3, 0.42, { rough: 0.8 });
  at(cal, 0.35, 1.75, -2.585, 0);
  g.add(cal);
  g.add(at(F.rug(3.4, 2.4, { seed: 5, field: '#2f4a5c', border: '#7a3530' }), TX, 0, 0.9, 0));

  // ---- the commissioner ----
  const CHIEF = { costume: { kind: 'suit', jacket: '#5a5f6e', tie: '#c44140' }, hair: 'side', hairColor: '#8a8a90', glasses: true, moustache: true };
  const chief = cast.add('chief', makeStickman(CHIEF), { at: [TX - 1.52, 0, TZ - 0.15], yaw: 1.1, face: 'worried' });
  const toyBar = barricade(2.4, { sign: true });
  toyBar.scale.setScalar(0.1);
  g.add(toyBar);
  cast.attach(toyBar, -10, chief.actor.sockets.handR, { pos: [0, -0.04, 0.02], rot: [0, Math.PI / 2, 0] });
  chief.at(-10).carry({ hand: 'R', carry: [0.4, -0.2, 0.62] });
  chief.at(CUT.s2).lookAt([TX, TH, TZ], { dur: 1.2 });
  chief.at(W.chief - 0.1).lookAt([1.4, 1.6, 2.6], { dur: 1.2 });
  chief.at(W.trouble - 0.2).shakeHead(2).face('worried');
  const BAR_AT = [TX + JX + 0.07, TH + 0.055, TZ + ZM];
  chief.at(W.close - 0.1).putDown(toyBar, BAR_AT, { hand: 'R', dur: 0.4, rot: [0, Math.PI / 2, 0] }).lookAt([-0.4, 1.5, 2.0], { dur: 0.9 });
  chief.at(W.everyCar).point([TX + 0.2, TH + 0.05, TZ + ZN], { hand: 'L', hold: 1.0 }).lookAt([TX + 0.2, TH, TZ + ZN], { dur: 1.0 });
  chief.at(W.squeezes + 0.3).point([TX + 0.2, TH + 0.05, TZ + ZS], { hand: 'R', hold: 0.9 }).lookAt([TX + 0.2, TH, TZ + ZS], { dur: 0.9 });
  chief.at(W.beside - 0.1).facepalm(1.0);

  // depth plan: the camera stands at the right end of the table and pushes left along the main street; the model is the
  // near layer (low), the commissioner at its far end (face in profile, then the facepalm); the side-street jams stack
  // up in depth along the line of the lens
  const P = [[2.8, 1.8, 0.6], [2.0, 1.6, -0.1], [1.7, 1.65, 0.1], [1.5, 1.7, 0.2], [1.4, 1.7, 0.2], [1.5, 1.7, 0.4]];
  const L = [[-1.4, 1.2, -0.6], [-1.7, 1.4, -0.65], [-1.4, 1.1, -0.6], [-1.3, 1.05, -0.55], [-1.5, 1.2, -0.6], [-1.6, 1.3, -0.62]];
  const shots = [
    { name: 'office: the commissioner expects trouble; close the main road and the side streets clog', from: CUT.s2, to: CUT.s3, in: 'cut', mood: OFFICE, shadow: 7,
      T: [CUT.s2, W.trouble + 0.1, W.close + 0.3, W.everyCar + 0.2, W.beside, CUT.s3],
      pos: P, look: L,
      fov: [36, 30, 36, 38, 38, 36], focus: P.map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1], p[2] - L[i][2])), K: [80, 70, 60, 60, 60, 70], pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['TROUBLE?', { at: [TX - 1.62, 2.05, TZ - 0.15], from: W.trouble, to: W.close - 0.1, icon: 'x', rim: '#ff6b5a', size: 0.06 }],
    ['CLOSED', { at: [BAR_AT[0], TH + 0.3, BAR_AT[2]], from: 12.28, to: W.everyCar + 0.3, icon: 'x', rim: '#ff6b5a', size: 0.055 }],
    ['GRIDLOCK?', { at: [TX - 0.1, TH + 0.3, TZ + ZS], from: W.squeezes + 0.2, to: CUT.s3 - 0.05, icon: 'x', rim: '#ff6b5a', size: 0.06 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
