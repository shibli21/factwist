// 039 place: the CHARITY HALL where the donated pudding goes (no logo, no sign but DONATIONS; the narration names the
// Salvation Army, and a pill says it on its word). Two flights:
//   s6 (CUT.s6)  David brings in a case; volunteers at a long table peel the labels into a tray
//   s8 (CUT.s8)  people carry cases of peeled cups away; David holds up one little label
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
  const PT = [[W.volunteers + 0.1, W.remove, W.labels2 - 0.05], [W.volunteers + 0.35, W.remove + 0.3, W.labels2 + 0.2], [W.volunteers, W.helped + 0.3, W.labels2 + 0.1]];
  const JZ = TZ - 0.24;
  PT.forEach((ts, v) => ts.forEach((t0, i) => jobs.push({ pos: [VX[v] + (i - 1) * 0.14, TOP, JZ], t0, yaw: 0 })));
  const S8T = [CUT.s8 + 0.4, CUT.s8 + 1.3, CUT.s8 + 2.2, CUT.s8 + 3.1];
  S8T.forEach((t0, i) => jobs.push({ pos: [VX[i % 3] + 0.3, TOP, JZ], t0, yaw: 0.4 }));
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
  const dav = add('david', DAVID, [2.95, 0, -1.05], -Math.PI / 2 - 0.3, 'happy');
  const t1 = add('t1', TAKER1, [0.55, 0, -0.55], 0.1, 'happy');
  const t2 = add('t2', TAKER2, [-0.55, 0, -0.6], -0.1, 'happy');
  [v1, v2, v3].forEach((v, k) => {
    v.at(CUT.s6 - 0.5).lookAt([VX[k], TOP, TZ - 0.1], { dur: W.donated - CUT.s6 + 0.5 });
    v.at(W.donated + 0.2).lookAt(dav, { dur: W.volunteers - W.donated - 0.6 });
    PT[k].forEach((t0, i) => v.at(t0 - 0.32).tap([VX[k] + (i - 1) * 0.14, TOP + 0.1, JZ], [t0], { hand: (i - 1) * 0.14 > 0 ? 'L' : 'R', after: 0.12 }));
    v.at(W.volunteers - 0.4).lookAt([VX[k], TOP, TZ - 0.1], { dur: 1.6 });
  });
  S8T.forEach((t0, i) => [v1, v2, v3][i % 3].at(t0 - 0.32).tap([VX[i % 3] + 0.3, TOP + 0.1, JZ], [t0], { hand: 'L', after: 0.12 }));
  v2.at(W.labels2 + 0.3).lookAt([0.6, 1.9, 4.4], { dur: 1 }).nod(1);
  // s6: David carries a case in from the right and sets it on the table's end
  const box = pcase();
  g.add(box);
  cast.attach(box, -10, dav.actor.sockets.handR, { spin: upright(dav.actor, [0, -0.18, 0.2]) });
  dav.at(-10).carry({ hand: 'R', carry: [0.05, -0.28, 0.55] });
  dav.at(CUT.s6 + 0.05).walkTo([2.02, 0, -1.48], { speed: 1.5, yaw: -Math.PI / 2 });
  dav.at(W.rest + 0.05).putDown(box, [1.5, TOP, -1.45], { hand: 'R', dur: 0.4, rot: [0, 0.1, 0] });
  dav.at(W.salvation - 0.2).turnTo(-0.35, { dur: 0.4 });
  dav.at(W.salvation).lookAt([0.6, 1.9, 4.4], { dur: 1.2 }).face('happy');
  dav.at(W.volunteers - 0.1).lookAt(v3, { dur: 1.5 });
  // s8: the takers carry peeled cups away to the left; David holds up one little label
  const c1 = pcase(), c2 = pcase();
  g.add(c1, c2);
  cast.attach(c1, CUT.s8 - 1, t1.actor.sockets.handR, { spin: upright(t1.actor, [0, -0.18, 0.2]) });
  cast.attach(c2, CUT.s8 - 1, t2.actor.sockets.handR, { spin: upright(t2.actor, [0, -0.18, 0.2]) });
  for (const t of [t1, t2]) t.at(CUT.s8 - 1).carry({ hand: 'R', carry: [0.05, -0.28, 0.55], in: 0.01 });
  t1.at(W.go - 0.1).walkTo([-4.6, 0, 0.4], { speed: 1.35 });
  t2.at(W.cups2).walkTo([-4.6, 0, -0.2], { speed: 1.3 });
  t1.at(W.go).lookAt([-0.6, 1.9, 4.8], { dur: 1.6 }).face('happy');
  t2.at(W.cups2 + 0.2).lookAt([-0.6, 1.9, 4.8], { dur: 1.4 }).face('laugh');
  const lab = peeledLabel(0.18, 0.12);
  lab.rotation.set(-Math.PI / 2, 0, 0.4);
  const LAB0 = [TRAY[0] + 0.12, TRAY[1] + 0.05, TRAY[2] + 0.06];
  lab.position.set(...LAB0);
  g.add(lab);
  dav.at(CUT.s8 - 0.5).stand({ at: [1.95, 0, -2.25], yaw: -0.35 }).face('calm');
  dav.at(CUT.s8 - 0.5).lookAt(t1, { dur: W.people - CUT.s8 + 0.5 });
  dav.at(W.just - 0.35).pickUp(lab, { hand: 'L', dur: 0.32, grip: { spin: upright(dav.actor, [0, 0.07, 0.04], 0) }, carry: [0.9, 0.2, 0.55] });
  dav.at(W.needed).lookAt([1.35, 1.7, 2.4], { dur: 1.2 }).face('smug');

  const stars = glint([{ at: () => { const p = new THREE.Vector3(); lab.getWorldPosition(p); g.worldToLocal(p); return [p.x, p.y + 0.05, p.z + 0.03]; }, size: 0.14, t0: W.little, dur: 0.45 }]);
  g.add(stars.g);
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.18, color: '#d9c8a2', life: 0.45, spread: 0.15, opacity: 0.22, seed: Math.round(e.t * 100) });
  timed.push((t) => { pl.update(t); stars.update(t); dust.update(t); clock.userData.hands.m.rotation.z = -t * 0.5; clock.userData.hands.h.rotation.z = -t * 0.05; });

  const shots = [
    { name: 'hall: donated; the volunteers peel', from: CUT.s6, to: CUT.s7, in: 'whip', dir: -1, mood: HALL, shadow: 9,
      T: [CUT.s6, W.rest + 0.4, W.salvation + 0.3, W.remove, CUT.s7],
      pos: [[2.5, 1.55, 4.5], [1.9, 1.55, 4.7], [0.6, 1.55, 4.9], [0.1, 1.55, 3.6], [0.0, 1.5, 3.3]],
      look: [[2.05, 1.3, -1.3], [1.45, 1.35, -1.4], [0.25, 1.5, -1.9], [0.0, 1.25, -1.75], [0.0, 1.2, -1.7]],
      fov: [37, 38, 40, 36, 35], focus: [5.8, 6.1, 6.8, 5.6, 5.2], K: 55, band: 0.06 },
    { name: 'hall: the cups go out; just the labels', from: CUT.s8, to: CUT.s9, in: 'whip', dir: 1, mood: HALL, shadow: 9,
      T: [CUT.s8, W.people, W.just, CUT.s9],
      pos: [[-0.5, 1.95, 5.2], [0.2, 1.9, 4.8], [1.1, 1.75, 3.2], [1.25, 1.7, 2.75]],
      look: [[-1.0, 1.2, -0.6], [0.3, 1.25, -1.2], [1.6, 1.35, -1.9], [1.65, 1.38, -1.95]],
      fov: [37, 36, 34, 33], focus: [6.0, 6.2, 5.3, 4.8], K: 55, band: 0.06 },
  ];
  const labels = [
    ['SALVATION ARMY', { at: [-0.3, 2.05, -2.6], from: W.salvation, to: W.volunteers - 0.05, size: 0.052, icon: 'tick', rim: '#ff6b5a' }],
    ['VOLUNTEERS PEEL', { at: [0.0, 2.0, -2.4], from: W.volunteers, to: CUT.s7 - 0.05, size: 0.048, rim: '#f6c35a' }],
    ['GIVEN AWAY', { at: [-0.9, 2.15, -0.5], from: W.out, to: W.just - 0.2, size: 0.055, icon: 'tick', rim: '#49d67c' }],
    ['JUST THE LABELS', { at: [1.85, 2.3, -2.2], from: W.little, to: CUT.s9 - 0.03, size: 0.05, icon: 'dot', rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const s8 = t >= CUT.s8 - 1;
      t1.actor.g.visible = t2.actor.g.visible = c1.visible = c2.visible = s8;
      box.visible = true;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
