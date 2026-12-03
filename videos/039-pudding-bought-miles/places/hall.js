// 039 place: the CHARITY HALL where the donated pudding goes (no logo, no sign but DONATIONS; the narration names the
// Salvation Army, and a pill says it on its word). One flight:
//   s6 (CUT.s6)  David brings in a case and sets it down; three volunteers at a long table peel the labels into a tray
// Local space: floor y = 0, back wall z = -4 with an open doorway and windows, the long table along x at z = -1.6.
import * as THREE from 'three';
import { paint, matte, mapped, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, F, rng, TAU, seg, sm, lerp, sign, DAVID, VOL1, VOL2, VOL3, TAKER1, TAKER2, upright,
  cupField, cupGrid, cupTray, caseStack, pcase, peeledLabel, peels, labelPile, roomShell, streetView, plant, table, foldChair, handTruck, CASE,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const HALL = {
  ...MOOD.ROOM, sunDir: dir(24, 46), sun: '#fff0d6', sunI: 2.4,
  top: '#d8cdbc', hor: '#f2e8d4', gnd: '#6a5e52', glow: 0.6, disc: 0, envI: 1.1,
  haze: '#e8dcc6', hazeD: 0.005, charTint: '#fff6e8', charShadow: [0.76, 0.72, 0.76], bloom: 0.5, exposure: 0.84, sat: 1.12,
};
const TOP = 0.74, TZ = -1.6; // the long table: top height, centre z; x from -1.7 to 1.7
const TRAY = [0.05, TOP, -1.25]; // where the peeled labels go
const VZ = -2.3;

function bunting(x0, x1, y, z, seed = 1) {
  const g = new THREE.Group(), n = Math.round((x1 - x0) / 0.45);
  const pts = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([lerp(x0, x1, u), y - 0.35 * Math.sin(Math.PI * u), z]); }
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, x = lerp(x0, x1, u), yy = y - 0.35 * Math.sin(Math.PI * u);
    const tri = new THREE.Shape(); tri.moveTo(-0.15, 0); tri.lineTo(0.15, 0); tri.lineTo(0, -0.3); tri.closePath();
    g.add(M(new THREE.ShapeGeometry(tri), new THREE.MeshStandardMaterial({ color: ['#c44140', '#f0b83a', '#2f5d8a', '#3f8a5a'][(i + seed) % 4], roughness: 0.7, side: THREE.DoubleSide }), { at: [x, yy, z], cast: false }));
  }
  g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 40, 0.008, 4), matte('#3a3530', 0.8), { cast: false }));
  return g;
}

export function buildHall() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -5, x1: 5, back: -4, front: 5.5, h: 3.4, wall: '#efe0c4', dado: '#9a6a48', floor: '#b98a5a', floor2: '#a77a4c', windows: [{ x: -3.3, w: 1.2, y0: 0.0, y1: 2.3, door: true, frame: '#7a4a2a' }, { x: 1.6, w: 1.3, y0: 1.3, y1: 2.6 }, { x: 3.8, w: 1.3, y0: 1.3, y1: 2.6 }], view: streetView(7), ceiling: '#f2ebdc', seed: 9, tile: 0.8 });
  g.add(room.g);
  // the banner, bunting, a notice board, a clock
  room.wall(-0.6, 2.5, M(new THREE.PlaneGeometry(2.6, 0.55), mapped(sign(['DONATIONS'], { w: 1024, h: 216, bg: '#fbf3de', fg: '#c44140', border: '#c44140' }), 0.7), { cast: false }), 0.02);
  g.add(bunting(1.0, 4.9, 3.35, -3.4, 1), bunting(-4.9, 4.9, 3.35, 1.2, 2));
  room.wall(-1.6, 1.5, F.framed(1.0, 0.7, (c, w, h) => { c.fillStyle = '#b98a55'; c.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 7; i++) { c.fillStyle = ['#fbf7ee', '#f6d36a', '#bfe0ee', '#f4c0c0'][i % 4]; c.fillRect(20 + (i % 4) * 88 + r() * 10, 20 + Math.floor(i / 4) * 130 + r() * 20, 70, 90); c.fillStyle = '#c44140'; c.beginPath(); c.arc(55 + (i % 4) * 88, 26 + Math.floor(i / 4) * 130, 6, 0, TAU); c.fill(); } }, { frame: '#6e4127' }), 0.0);
  const clock = F.wallClock(0.22);
  room.wall(0.6, 2.0, clock, 0.02);
  // ---- the long table: the hero. Cups still labelled on the left, peeled ones on the right, open trays, the label tray ----
  const tab = table(3.4, 0.85, TOP, '#efe9dc');
  at(tab, 0, 0, TZ);
  g.add(tab);
  g.add(M(rbox(3.42, 0.5, 0.02, 0.01), paint('#c44140', { roughness: 0.6 }), { at: [0, TOP - 0.27, TZ + 0.43] }));
  g.add(cupField(cupGrid(-1.62, -1.36, -1.92, -1.32, TOP, 0.13, 3)));
  g.add(at(cupTray(4, 3, { seed: 6 }), -0.65, TOP, -1.42, 0.05), at(cupTray(4, 3, { seed: 8, label: false }), 0.72, TOP, -1.42, -0.05));
  const ltray = G(M(rbox(0.5, 0.012, 0.32, 0.004), paint('#2f5d8a'), { at: [0, 0.006, 0] }), ...[-1, 1].map((s) => M(rbox(0.5, 0.06, 0.012, 0.004), paint('#2f5d8a'), { at: [0, 0.03, s * 0.16] })), ...[-1, 1].map((s) => M(rbox(0.012, 0.06, 0.32, 0.004), paint('#2f5d8a'), { at: [s * 0.25, 0.03, 0] })));
  at(ltray, ...TRAY);
  g.add(ltray, labelPile([TRAY[0], TRAY[1] + 0.012, TRAY[2]], 14, 2));
  // the volunteers' cups: each peel at a time, the strip arcs into the tray
  const jobs = [];
  const VX = [-1.0, 0.05, 1.05];
  const PT = [[W.salvation + 0.3, W.peeled3, W.barcodes3], [W.volunteers + 0.1, W.peeled3 + 0.4, W.barcodes3 + 0.35], [W.salvation + 0.6, W.peeled3 + 0.2, W.him]];
  const JZ = TZ - 0.24;
  PT.forEach((ts, v) => ts.forEach((t0, i) => jobs.push({ pos: [VX[v] + (i - 1) * 0.14, TOP, JZ], t0, yaw: 0 })));
  const pl = peels(jobs, [TRAY[0], TRAY[1] + 0.03, TRAY[2]]);
  g.add(pl.g);
  // ---- round the room: pallets of cases, a hand truck, stacked chairs, a tea urn, a piano, a coat stand, plants ----
  const pallet = () => G(...[0, 1, 2, 3, 4].map((i) => M(rbox(1.2, 0.03, 0.12, 0.005), matte('#b08a52', 0.85), { at: [0, 0.12, -0.45 + i * 0.22] })), ...[-0.5, 0, 0.5].map((x) => M(rbox(0.1, 0.1, 1.0, 0.005), matte('#9a7442', 0.85), { at: [x, 0.05, 0] })));
  const p1 = pallet(); at(p1, 3.4, 0, -2.6, 0.1); g.add(p1, at(caseStack(2, 5, 3, { seed: 41 }), 3.4, 0.14, -2.6, 0.1));
  const p2 = pallet(); at(p2, -3.9, 0, -2.5, -0.2); g.add(p2, at(caseStack(2, 3, 2, { seed: 42 }), -3.9, 0.14, -2.5, -0.2));
  g.add(at(handTruck(), 2.4, 0, -3.3, 0.5));
  for (let i = 0; i < 5; i++) g.add(at(foldChair('#5f6f74'), 4.4, i * 0.06, 0.6 + i * 0.02, -Math.PI / 2));
  for (const [x, z, yaw] of [[2.9, -0.4, Math.PI - 0.4], [-2.6, -2.2, 0.3]]) g.add(at(foldChair('#3f6a8a'), x, 0, z, yaw));
  const urn = G(M(cyl(0.16, 0.45, 20), steel(0.15), { at: [0, 0.98, 0] }), M(cyl(0.05, 0.05, 12), matte('#1c1b20'), { at: [0, 1.23, 0] }), M(rbox(0.06, 0.03, 0.08, 0.01), matte('#1c1b20'), { at: [0, 0.85, 0.18] }));
  g.add(at(table(1.0, 0.5, 0.75, '#d9d2c2'), -1.9, 0, -3.55), at(urn, -2.1, 0, -3.55));
  for (let i = 0; i < 6; i++) g.add(at(F.cup(['#c44140', '#2f5d8a', '#3f8a5a'][i % 3]), -1.7 + (i % 3) * 0.12, 0.75, -3.45 - Math.floor(i / 3) * 0.12));
  const piano = G(M(rbox(1.5, 1.25, 0.6, 0.03), F.wood(F.WALNUT, 61), { at: [0, 0.62, 0] }), M(rbox(1.3, 0.04, 0.22, 0.01), matte('#f4efe2', 0.4), { at: [0, 0.78, 0.38] }), M(rbox(1.3, 0.02, 0.1, 0.005), matte('#1c1b20', 0.4), { at: [0, 0.8, 0.33] }));
  g.add(at(piano, 4.1, 0, -3.5, -0.2), at(F.coatStand({ coat: '#3f5488', scarf: '#c44140', hat: '#5a4a3c' }), -4.6, 0, -3.3), at(plant(4, 1.4), -4.5, 0, 1.5), at(plant(7, 1.2), 4.6, 0, -1.6));
  // ---- the people ----
  const cast = makeCast(g);
  const add = (n, look, a, yaw, face = 'calm') => cast.add(n, makeStickman(look), { at: a, yaw, face });
  const v1 = add('v1', VOL1, [VX[0], 0, VZ], 0.1, 'happy');
  const v2 = add('v2', VOL2, [VX[1], 0, VZ], 0, 'calm');
  const v3 = add('v3', VOL3, [VX[2], 0, VZ], -0.1, 'happy');
  const dav = add('david', DAVID, [2.75, 0, -1.15], -Math.PI / 2 - 0.3, 'happy');
  [v1, v2, v3].forEach((v, k) => {
    v.at(CUT.s6 - 0.5).lookAt(dav, { dur: W.salvation - CUT.s6 + 0.2 });
    PT[k].forEach((t0, i) => v.at(t0 - 0.32).tap([VX[k] + (i - 1) * 0.14, TOP + 0.1, JZ], [t0], { hand: (i - 1) * 0.14 > 0 ? 'L' : 'R', after: 0.12 }));
    v.at(PT[k][0] - 0.45).lookAt([VX[k], TOP, TZ - 0.1], { dur: 1.6 });
  });
  v2.at(W.him - 0.3).lookAt([0.6, 1.9, 4.4], { dur: 1 }).nod(1);
  // s6: David carries a case in from the right and sets it on the table's end
  const box = pcase();
  g.add(box);
  cast.attach(box, -10, dav.actor.sockets.handR, { spin: upright(dav.actor, [0, -0.18, 0.2]) });
  dav.at(-10).carry({ hand: 'R', carry: [0.05, -0.28, 0.55] });
  dav.at(CUT.s6 - 0.2).walkTo([2.02, 0, -1.48], { speed: 1.4, yaw: -Math.PI / 2 });
  dav.at(W.rest + 0.05).putDown(box, [1.5, TOP, -1.45], { hand: 'R', dur: 0.4, rot: [0, 0.1, 0] });
  dav.at(W.salvation + 0.1).turnTo(-0.35, { dur: 0.4 });
  dav.at(W.salvation + 0.1).lookAt([0.6, 1.9, 4.4], { dur: 1.0 }).face('happy');
  dav.at(W.volunteers + 0.1).lookAt(v3, { dur: 1.5 });

  const stars = glint([{ at: [TRAY[0], TRAY[1] + 0.12, TRAY[2]], size: 0.14, t0: W.barcodes3, dur: 0.45 }]);
  g.add(stars.g);
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.18, color: '#d9c8a2', life: 0.45, spread: 0.15, opacity: 0.22, seed: Math.round(e.t * 100) });
  timed.push((t) => { pl.update(t); stars.update(t); dust.update(t); clock.userData.hands.m.rotation.z = -t * 0.5; clock.userData.hands.h.rotation.z = -t * 0.05; });

  const shots = [
    { name: 'hall: the volunteers peel', from: CUT.s6, to: CUT.s7, in: 'whip', dir: -1, mood: HALL, shadow: 9, pace: 'push',
      T: [CUT.s6, W.salvation, W.peeled3, CUT.s7],
      pos: [[0.8, 1.75, 5.7], [0.65, 1.68, 5.0], [0.25, 1.6, 4.0], [0.2, 1.58, 3.8]],
      look: [[0.65, 1.4, -1.5], [0.5, 1.4, -1.6], [0.0, 1.3, -1.8], [-0.02, 1.28, -1.8]],
      fov: [46, 46, 46, 46], focus: [6.6, 6.1, 5.3, 5.0], K: 55, band: 0.06 },
  ];
  const labels = [
    ['SALVATION ARMY', { at: [-0.3, 2.05, -2.6], from: W.salvation, to: W.peeled3 - 0.05, size: 0.052, icon: 'tick', rim: '#ff6b5a' }],
    ['VOLUNTEERS PEEL', { at: [0.0, 2.0, -2.4], from: W.peeled3, to: CUT.s7 - 0.05, size: 0.048, rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      box.visible = true;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
