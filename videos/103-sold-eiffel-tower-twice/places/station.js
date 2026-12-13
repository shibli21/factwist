// 103 place: the railway. Two flights, at two times and two ends of the line:
//   station (CUT.station, dusk, Paris)  Lustig strides along the platform to the sleeping car PARIS - VIENNA with a
//                                       suitcase stuffed with francs ("a suitcase of cash"), turns at the door, smug.
//   weeks (CUT.weeks, morning, Vienna)  a dissolve: on a bench under the WIEN - VIENNA sign he reads Paris paper after
//                                       Paris paper, the kiosk calendar flipping past the weeks ("for weeks"); none
//                                       says a word about the tower: he lowers the last one and grins ("not one word").
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, at, rbox, cyl, lathe, pebbles, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke } from '@kit/toy/fx.js';
import { suitcase, wallClock } from '@kit/toy/furniture.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { LUSTIG, carriage, banknotes, paperTex, parisLamp, parkBench } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const DUSKM = { ...sunAt(MOOD.DUSK, -50, 14), hazeD: 0.008 };
const MORNING = { ...sunAt(MOOD.DAY, 25, 32), hazeD: 0.006 };
const EDGE = -1.3; // the platform edge (z); the track bed is 1 m below
const VX = 30; // Vienna: the far end of the same place
const BENCH = [VX, 0, -0.2];
const PAPER = { w: 0.66, h: 0.86 };

function stoneTex(seed) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#b8b0a2'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(80,70,60,0.35)'; c.lineWidth = 3; for (let y = 0; y < h; y += 128) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 128) % 2 ? 64 : 0; x < w; x += 128) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 128); c.stroke(); } } for (let i = 0; i < 2000; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '40,30,20'},0.06)`; c.fillRect(r() * w, r() * h, 2, 2); } }, { repeat: [20, 4] });
}
function platform(g, x0, x1) {
  const L = x1 - x0, cx = (x0 + x1) / 2;
  g.add(M(rbox(L, 1.0, 8, 0.02), mapped(stoneTex(2), 0.85), { at: [cx, -0.5, EDGE + 4] }));
  g.add(M(rbox(L, 0.02, 0.18, 0.005), paint('#e8c040', { roughness: 0.5 }), { at: [cx, 0.005, EDGE + 0.2] }));
  // the track bed: ballast, sleepers, rails
  g.add(M(new THREE.PlaneGeometry(L, 6), matte('#6a625a', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [cx, -1.0, EDGE - 3], cast: false }));
  for (let x = x0; x < x1; x += 0.7) g.add(M(rbox(0.22, 0.1, 2.4, 0.01), matte('#4a3a2e', 0.9), { at: [x, -0.95, EDGE - 1.7] }));
  for (const z of [EDGE - 1.0, EDGE - 2.4]) g.add(M(rbox(L, 0.1, 0.07, 0.01), steel(0.3), { at: [cx, -0.85, z] }));
  // iron canopy columns with brackets, a glazed roof
  const iron = paint('#2f4a3e', { roughness: 0.35 });
  for (let x = x0 + 5; x < x1; x += 6) {
    g.add(M(cyl(0.11, 4.6, 14), iron, { at: [x, 2.3, EDGE + 4.2] }));
    g.add(M(rbox(0.12, 0.12, 4.0, 0.02), iron, { at: [x, 4.5, EDGE + 2.4] }));
    g.add(M(cyl(0.16, 0.3, 14), iron, { at: [x, 0.15, EDGE + 4.2] }));
  }
  g.add(M(rbox(L, 0.08, 4.6, 0.02), glass('#d8e4ea', 0.35), { at: [cx, 4.62, EDGE + 2.2], cast: false }));
  // the back wall of the hall beyond the track
  g.add(M(rbox(L, 10, 0.4, 0.02), mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#a8644a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,30,20,0.4)'; c.lineWidth = 2; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#e8d4a0'; for (let x = 20; x < w; x += 80) c.fillRect(x, 60, 40, 110); }, { repeat: [L / 8, 2] }), 0.9), { at: [cx, 3.5, EDGE - 7] }));
}

export function buildStation() {
  const g = new THREE.Group(), timed = [];
  // ================= Paris: the sleeping car at dusk =================
  platform(g, -14, 14);
  const car = carriage({ L: 15, board: 'PARIS  -  VIENNA' });
  const DOOR = car.userData.doors[0]; // (the car runs off to the right, behind him)
  car.position.set(-DOOR, -1.0, EDGE - 1.75); g.add(car);
  const steam = smoke({ at: [-8.5, 2.2, EDGE - 1.5], rate: 6, life: 3.2, rise: 0.8, drift: [0.15, 0.05], size: [0.6, 2.6], color: '#e6e2e8', opacity: 0.4, seed: 3 });
  g.add(steam.g);
  // a platform sign, a hanging clock, a luggage trolley with trunks, a bench, lamps, a porter's barrow
  const sign = M(new THREE.PlaneGeometry(1.8, 0.5), mapped(signTex(['QUAI 3  -  VIENNE'], { w: 720, h: 200, bg: '#1f3a6a', fg: '#f4ecd6', border: '#f4ecd6', font: 'Georgia, serif' }), 0.4), { at: [-2.6, 3.2, EDGE + 4.1], cast: false });
  const hung = [sign, M(cyl(0.02, 1.0, 6), steel(0.3), { at: [-3.3, 3.95, EDGE + 4.1] }), M(cyl(0.02, 1.0, 6), steel(0.3), { at: [-1.9, 3.95, EDGE + 4.1] })];
  const clk = wallClock(0.32); at(clk, 2.0, 3.3, EDGE + 4.05);
  hung.push(clk, M(cyl(0.02, 1.0, 6), steel(0.3), { at: [2.0, 4.0, EDGE + 4.05] }));
  for (const o of hung) { o.userData.floats = true; g.add(o); } // (they hang from the glazed roof)
  const trolley = new THREE.Group();
  trolley.add(M(rbox(1.4, 0.08, 0.7, 0.02), paint('#6a4a2e', { roughness: 0.6 }), { at: [0, 0.32, 0] }));
  for (const sx of [-1, 1]) trolley.add(M(cyl(0.16, 0.06, 16), matte('#1d1c22'), { at: [sx * 0.55, 0.16, 0.38], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.16, 0.06, 16), matte('#1d1c22'), { at: [sx * 0.55, 0.16, -0.38], rot: [Math.PI / 2, 0, 0] }));
  trolley.add(M(rbox(0.9, 0.5, 0.55, 0.04), paint('#2f4a6a', { roughness: 0.4 }), { at: [-0.1, 0.61, 0] }), M(rbox(0.6, 0.36, 0.45, 0.04), paint('#8a3a2a', { roughness: 0.4 }), { at: [0.05, 1.04, 0] }), M(rbox(0.4, 0.22, 0.3, 0.03), paint('#c9a24a', { roughness: 0.4 }), { at: [0.1, 1.33, 0] }));
  g.add(at(trolley, 4.6, 0, 0.5, 0.3));
  g.add(at(parkBench(1.8), -4.2, 0, EDGE + 3.7));
  for (const x of [-6, 6.5]) g.add(at(parisLamp(3.4, true), x, 0, EDGE + 3.9));
  const lampL = new THREE.PointLight('#ffd49a', 6, 7, 2); lampL.position.set(0.5, 2.6, 0.8); g.add(lampL);
  // the suitcase, its lid bulging with banknotes
  const case_ = new THREE.Group();
  const sc = suitcase({ w: 0.56, h: 0.34, d: 0.18, color: '#8a5a34', tag: 'VIENNA' }); case_.add(sc);
  for (const s of [-1, 1]) { const n = banknotes(5, s > 0 ? 3 : 4, 0.16, 0.08); n.rotation.set(Math.PI / 2 - 0.2, 0, s * 0.3); n.position.set(s * 0.13, 0.33, 0.06); case_.add(n); }
  g.add(case_);

  // ================= Vienna: the bench, the kiosk, the papers =================
  platform(g, VX - 10, VX + 10);
  g.add(M(new THREE.PlaneGeometry(2.2, 0.55), mapped(signTex(['WIEN  -  VIENNA'], { w: 800, h: 200, bg: '#f4ecd6', fg: '#1d1c22', border: '#1d1c22', font: 'Georgia, serif' }), 0.4), { at: [VX, 2.15, BENCH[2] - 0.55], cast: false }));
  g.add(M(rbox(2.4, 0.7, 0.08, 0.02), paint('#2f4a3e', { roughness: 0.35 }), { at: [VX, 2.15, BENCH[2] - 0.6] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.05, 2.5, 10), paint('#2f4a3e', { roughness: 0.35 }), { at: [VX + s * 1.1, 1.25, BENCH[2] - 0.62] }));
  g.add(at(parkBench(1.8), BENCH[0], 0, BENCH[2]));
  // the kiosk: green, with papers pinned up and a tear-off calendar
  const kiosk = new THREE.Group();
  kiosk.add(M(rbox(1.6, 2.3, 1.2, 0.04), paint('#2f5a46', { roughness: 0.35 }), { at: [0, 1.15, 0] }));
  kiosk.add(M(lathe([[1.2, 0], [1.15, 0.1], [0.7, 0.5], [0.1, 0.8], [0, 0.85]], 6), paint('#2f5a46', { roughness: 0.3 }), { at: [0, 2.3, 0], rot: [0, Math.PI / 4, 0] }));
  kiosk.add(M(new THREE.PlaneGeometry(1.3, 0.3), mapped(signTex(['ZEITUNGEN'], { w: 512, h: 120, bg: '#f2e6c8', fg: '#2a2430', border: '#2a2430', font: 'Georgia, serif' }), 0.5), { at: [0, 2.05, 0.61], cast: false }));
  const heads = ['PRIX DU PAIN|EN HAUSSE', 'GRÈVE DES|TAXIS', 'TOUR DE FRANCE|DÉPART', 'PLUIE SUR|PARIS', 'LE FRANC|BAISSE', 'GRAND PRIX|DE LONGCHAMP'];
  const texes = heads.map((h, i) => paperTex({ mast: i % 2 ? 'LE SOIR' : 'LA GAZETTE', head: h, sub: ['juin 1925', 'juin 1925', 'juin 1925', 'juillet 1925', 'juillet 1925', 'juillet 1925'][i], seed: 11 + i }));
  texes.slice(0, 4).forEach((tx, i) => kiosk.add(M(new THREE.PlaneGeometry(0.32, 0.44), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 }), { at: [-0.5 + i * 0.34, 1.3, 0.61], cast: false })));
  const calPages = [], calDays = ['2 JUIN', '9 JUIN', '16 JUIN', '23 JUIN', '30 JUIN', '7 JUIL'];
  for (let i = 0; i < calDays.length; i++) { const p = M(new THREE.PlaneGeometry(0.3, 0.36), mapped(signTex([{ t: '1925', size: 0.18 }, { t: calDays[i], size: 0.3 }], { w: 256, h: 300, bg: '#f4ecd6', fg: '#b3262a', border: '#2a2430' }), 0.6), { at: [0.55, 0.7, 0.61 + 0.003 * (calDays.length - i)], cast: false }); kiosk.add(p); calPages.push(p); }
  g.add(at(kiosk, VX + 2.5, 0, -0.9, -0.35));
  g.add(at(parisLamp(3.4, false), VX - 2.2, 0, 0.4));
  // a pile of read papers on the bench beside him, one more each time he finishes one
  const pile = [];
  for (let i = 0; i < 5; i++) { const p = M(new THREE.PlaneGeometry(0.4, 0.3).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: texes[i], roughness: 0.85 }), { cast: false }); p.position.set(BENCH[0] + 0.55, 0.455 + 0.004 * i, BENCH[2] - 0.02); p.rotation.y = (i % 2 ? 0.2 : -0.15); g.add(p); pile.push(p); }
  const vcase = suitcase({ w: 0.62, h: 0.42, d: 0.2, color: '#8a5a34', tag: 'VIENNA' }); at(vcase, BENCH[0] - 1.25, 0, BENCH[2] + 0.1, 0.2); g.add(vcase);
  // the paper in his hands: the page shown changes as he reads on
  const paper = new THREE.Group(), pm = new THREE.MeshStandardMaterial({ map: texes[0], roughness: 0.85, side: THREE.DoubleSide });
  const sheetM = M(new THREE.PlaneGeometry(PAPER.w, PAPER.h), pm, { cast: false }); sheetM.position.y = PAPER.h / 2; paper.add(sheetM);
  paper.traverse((o) => { o.userData.floats = true; o.userData.carried = true; });
  g.add(paper);
  const READ0 = W.weeks - 0.1, STEP = (W.not - 0.15 - READ0) / 5, LOW0 = W.not - 0.05, LOW1 = W.word + 0.1;
  const UP = [BENCH[0], 1.18, BENCH[2] + 0.62];
  const lowK = (t) => ease((t - LOW0) / (LOW1 - LOW0));
  // on "not one word" he tosses the last one onto the pile beside him (it lands folded in half)
  const PILE = [BENCH[0] + 0.6, 0.48, BENCH[2] + 0.2];
  const paperAt = (t) => { const k = lowK(t), b0 = [UP[0], UP[1] - PAPER.h / 2, UP[2]]; return { p: [b0[0] + (PILE[0] - b0[0]) * k, b0[1] + (PILE[1] - b0[1]) * k + 0.25 * Math.sin(Math.PI * k), b0[2] + (PILE[2] - b0[2]) * k], rx: -Math.PI / 2 * k, sy: 1 - 0.5 * k }; };
  timed.push((t) => {
    const s = paperAt(t); paper.position.set(...s.p); paper.rotation.set(s.rx, 0, 0.01 * Math.sin(t * 2) * (1 - lowK(t))); paper.scale.set(1, s.sy, 1);
    const i = Math.max(0, Math.min(5, Math.floor((t - READ0) / STEP)));
    pm.map = texes[i];
    pile.forEach((p, j) => { p.visible = j < i; });
    const c = Math.max(0, Math.min(calPages.length - 1, Math.floor((t - READ0) / STEP)));
    calPages.forEach((p, j) => { p.visible = j >= c; });
    steam.update(t);
  });
  const edge = (side) => [UP[0] + side * (PAPER.w / 2 - 0.02), UP[1] - PAPER.h / 2 + PAPER.h * 0.45, UP[2] - 0.03];

  // ---- the cast ----
  const cast = makeCast(g);
  const lus = cast.add('lustig', makeStickman(LUSTIG), { at: [3.4, 0, 0.9], yaw: -2.0, face: 'smug' });
  lus.at(-1).hold(case_, { hand: 'R', grip: { pos: [0, 0.4, 0], rot: [Math.PI, 0, 0] }, carry: [0.5, -0.5, 0.2] });
  lus.at(CUT.station - 0.4).walkTo([0.35, 0, EDGE + 0.55], { speed: 1.45, yaw: -2.2 });
  lus.at(W.cash - 0.25).turnTo(-0.75, { dur: 0.45 }).lookAt([-1.6, 1.5, 4.3], { dur: 0.6 }).face('smug');
  lus.at(W.cash + 0.1).face('laugh', 0.5);
  // weeks later, in Vienna
  const lv = cast.add('lustig_v', makeStickman(LUSTIG), { at: [BENCH[0], 0, BENCH[2] + 0.02], yaw: 0, face: 'think' });
  lv.at(-5).sit({ seat: 0.45, lean: 0.06 });
  lv.at(-1).reach(edge(1), { hand: 'L', hold: LOW0 + 1.1 }).reach(edge(-1), { hand: 'R', hold: LOW0 + 1.1 });
  lv.at(W.not + 0.1).face('smug').lookAt([VX - 0.2, 1.5, 3.6], { dur: 0.5 });
  lv.at(W.word + 0.05).face('laugh', 0.4);
  timed.push((t) => {
    const v = t >= CUT.weeks;
    lus.actor.g.visible = !v; case_.visible = !v; lv.actor.g.visible = v;
    cast.update(t);
  });

  const shots = [
    { name: 'station (Paris, dusk): the train to Vienna, the suitcase of cash', from: CUT.station, to: CUT.weeks, in: 'whip', mood: DUSKM, shadow: 12, pace: 'push', drift: 0.04,
      T: [CUT.station, W.austria, W.cash, CUT.weeks],
      pos: [[-2.6, 1.4, 5.4], [-2.1, 1.45, 4.7], [-1.5, 1.5, 4.1], [-1.42, 1.5, 4.0]],
      look: [[2.2, 1.3, 0.2], [1.2, 1.35, -0.2], [0.4, 1.2, -0.6], [0.38, 1.2, -0.62]],
      fov: [46, 42, 40, 40], focus: [6.6, 5.5, 4.7, 4.6], K: 36, band: 0.05 },
    { name: 'station (Vienna, weeks later): paper after paper, not one word', from: CUT.weeks, to: CUT.night, in: 'dissolve', mood: MORNING, shadow: 10, pace: 'push', drift: 0.04,
      tight: true, // (it opens close on the paper that hides his head)
      T: [CUT.weeks, W.papers, W.not, W.word + 0.3, CUT.night],
      pos: [[VX + 0.1, 1.3, 2.6], [VX + 0.05, 1.28, 2.3], [VX - 0.15, 1.5, 3.4], [VX - 0.25, 1.55, 3.7], [VX - 0.27, 1.55, 3.75]],
      look: [[VX, 1.2, 0.4], [VX, 1.2, 0.4], [VX, 1.1, 0.0], [VX + 0.1, 1.15, -0.1], [VX + 0.1, 1.15, -0.1]],
      fov: [40, 40, 42, 44, 44], focus: [2.2, 1.9, 3.4, 3.8, 3.85], K: 30, band: 0.05 },
  ];
  return { g, cast, casts: [cast], shots, update(t) { for (const f of timed) f(t); } };
}
