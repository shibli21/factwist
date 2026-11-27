// 033 place: the COMMANDERS' ROOM (flight CUT.s5). An aide brings the WATER folder to three senior commanders at a
// long table under a big wall map; the senior one reads it, nods on "decided" and stamps it on "try".
import * as THREE from 'three';
import { paint, matte, mapped, brass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { folder } from '../props.js';
import { buildRoom, canalMapTex } from '../room.js';
import { KHAKI } from './canal.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LIGHT = sunAt(MOOD.ROOM, -30, 50);
const TOPY = 0.8;
const GEN = (o = {}) => ({ costume: { kind: 'uniform', cloth: o.cloth || '#a08a5a', shirt: '#d8c79a', tie: '#4a3a22', ribbons: false }, hat: 'peaked', hatOpt: { color: o.cap || '#8a7448', band: '#8f2a26' }, moustache: !!o.m, glasses: !!o.g, hairColor: '#3a3030' });
const STAMP_T = W.try - 0.05;

export function buildHQ() {
  const g = new THREE.Group(), timed = [];
  const { g: room } = buildRoom({ x0: -4.0, x1: 4.0, zb: -3.2, zf: 6, h: 3.5, wall: '#cdbb94', dado: '#4a2c1a', tiles: ['#b9a27a', '#5a3a2a'] });
  g.add(room);
  // the long table, green baize top, brass-capped legs; blotters, telephones, a lamp, water carafe, papers
  const tw = F.wood('#4f2c1a', 91);
  const table = G(M(rbox(3.6, 0.07, 1.3, 0.02), tw, { at: [0, TOPY - 0.035, 0] }), M(rbox(3.4, 0.01, 1.1, 0.004), matte('#2f5a3a', 0.9), { at: [0, TOPY + 0.002, 0], cast: false }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) table.add(M(lathe([[0.06, 0], [0.045, 0.1], [0.06, 0.32], [0.04, 0.55], [0.05, TOPY - 0.07]], 14), tw, { at: [sx * 1.65, 0, sz * 0.5] }), M(cyl(0.065, 0.04, 14), brass(0.25), { at: [sx * 1.65, 0.02, sz * 0.5] }));
  at(table, 0, 0, -0.8);
  g.add(table);
  for (const x of [-1.2, 0, 1.2]) g.add(at(F.paperStack({ w: 0.3, d: 0.4, h: 0.02, seed: 10 + x * 3 }), x + 0.35, TOPY, -0.75, 0.15));
  g.add(at(F.telephone(), -1.55, TOPY, -1.05, 0.5), at(F.telephone(), 1.6, TOPY, -1.1, -0.4), at(F.bankersLamp({ lit: true }), -0.75, TOPY, -1.3, 0), at(F.inkPad(), -0.3, TOPY, -1.0, 0));
  const carafe = M(lathe([[0, 0], [0.07, 0], [0.08, 0.08], [0.04, 0.2], [0.03, 0.26], [0, 0.26]], 18), new THREE.MeshPhysicalMaterial({ color: '#cfe6ee', roughness: 0.05, transparent: true, opacity: 0.5, clearcoat: 1 }));
  g.add(at(carafe, -0.6, TOPY, -1.2));
  // the map wall: a big canal map, a clock, a bookcase, filing cabinets, a coat stand, a side table with a radio
  g.add(at(F.framed(2.8, 1.7, (c, w, h) => c.drawImage(canalMapTex().image, 0, 0, w, h), { frame: F.WALNUT }), 0, 2.15, -3.18));
  const clock = F.wallClock(0.24);
  clock.userData.hands.h.rotation.z = -1.2; clock.userData.hands.m.rotation.z = -0.4;
  g.add(at(clock, 2.4, 2.6, -3.18));
  g.add(at(F.bookcase({ w: 1.3, h: 2.3, seed: 8 }), -3.1, 0, -3.0), at(F.filingCabinet({ color: '#4f5a4c', seed: 7 }), 2.6, 0, -2.85), at(F.filingCabinet({ color: '#4f5a4c', seed: 8 }), 3.2, 0, -2.85));
  g.add(at(F.coatStand({ coat: KHAKI, scarf: '#8f2a26', hat: '#8a7448' }), 3.6, 0, -0.6));
  const st = F.smallTable({ w: 0.8, d: 0.45 });
  g.add(at(st, -3.6, 0, -0.9, Math.PI / 2), at(F.radio(), -3.6, st.userData.top ?? 0.7, -0.9, Math.PI / 2));
  for (const x of [-1.2, 1.2]) g.add(at(F.pendant({ drop: 1.0, r: 0.18 }), x, 3.5, -0.8));
  for (const [x, z, ry] of [[-1.25, -1.75, Math.PI], [1.25, -1.75, Math.PI], [-1.6, 0.25, 0.3], [1.7, 0.3, -0.2]]) g.add(at(F.sideChair({ pad: '#2f4a3b' }), x, 0, z, ry));
  g.add(at(F.rug(5, 3.2, { seed: 5, field: '#2f3f5a', border: '#7a3530' }), 0, 0.004, -0.8));
  // a window glow on the right wall
  g.add(at(G(M(rbox(0.08, 1.7, 1.4, 0.02), F.wood('#e2d7bd', 81)), M(new THREE.PlaneGeometry(1.24, 1.5), new THREE.MeshBasicMaterial({ color: '#f6e2b6', fog: false }), { at: [-0.045, 0, 0], rot: [0, -Math.PI / 2, 0], cast: false })), 3.95, 1.8, -1.6));

  // ---- people: three commanders behind the table, an aide who brings the folder ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const chief = add('chief', GEN({ m: true, cloth: '#9a845a' }), { at: [0.05, 0, -1.85], yaw: 0, face: 'stern' });
  const c2 = add('c2', GEN({ g: true }), { at: [-1.25, 0, -1.8], yaw: 0.25, face: 'calm' });
  const c3 = add('c3', GEN({ m: true, cap: '#7a6a44' }), { at: [1.8, 0, -1.75], yaw: -0.35, face: 'calm' });
  const aide = add('aide', { costume: { kind: 'uniform', cloth: KHAKI, ribbons: false }, hair: 'short', hairColor: '#2b2420' }, { at: [3.4, 0, -1.6], yaw: -1.57, face: 'calm' });
  const fo = folder('WATER');
  g.add(fo);
  cast.attach(fo, -10, aide.actor.sockets.handR, { pos: [0, 0, 0.06], rot: [1.2, 0, 0] });
  aide.at(-10).carry({ hand: 'R', carry: [0.45, -0.25, 0.55] });
  const PUT = [0.42, TOPY, -1.18];
  aide.at(CUT.s5 - 0.9).walkTo([0.95, 0, -1.72], { speed: 1.6, yaw: -0.9 }).then.putDown(fo, PUT, { hand: 'R' });
  aide.at(W.decided).lookAt(chief, { dur: 1 });
  chief.at(CUT.s5 - 1).lookAt(aide, { dur: 1.6 }).after(1.4).lookAt(PUT, { dur: 1.6 });
  c2.at(CUT.s5 - 1).lookAt(aide).after(1.6).lookAt(PUT, { dur: 1.4 }).face('think');
  c3.at(CUT.s5 - 1).lookAt(aide).after(1.6).lookAt(chief, { dur: 1.6 });
  chief.at(W.decided - 0.1).lookAt([0.2, 1.5, 3], { dur: 0.7 }).nod(2, { dur: 0.6 });
  c3.at(W.decided + 0.1).nod(1);
  // the stamp: he takes it from the ink pad and brings it down on the folder
  const stamp = F.rubberStamp({ w: 0.2, d: 0.08 });
  g.add(at(stamp, 0.35, TOPY + 0.03, -0.4 + 0.0));
  stamp.position.set(-0.3, TOPY, -1.2);
  chief.at(W.decided + 0.55).pickUp(stamp, { hand: 'R', dur: 0.25, grip: { pos: [0, -0.2, 0.02], rot: [0, 0, 0] } });
  chief.at(STAMP_T - 0.3).hammer([PUT[0] + 0.02, TOPY + 0.12, PUT[2]], { times: [STAMP_T], hand: 'R', lift: 0.25 }).lookAt(PUT, { dur: 0.8 }).face('smug');
  // a red APPROVED mark appears on the folder as the stamp lifts
  const mark = M(new THREE.PlaneGeometry(0.16, 0.06), new THREE.MeshStandardMaterial({ map: canvasTex(256, 96, (c, w, h) => { c.strokeStyle = '#b3262a'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#b3262a'; c.font = '800 44px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('APPROVED', w / 2, h / 2 + 2); }), transparent: true, roughness: 0.8 }), { rot: [-Math.PI / 2, 0, 0.1], at: [PUT[0] + 0.03, TOPY + 0.024, PUT[2] - 0.05], cast: false });
  g.add(mark);
  timed.push((t) => { mark.visible = t > STAMP_T + 0.05; });
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.02, e.pos[2]], { count: 2, size: 0.18, color: '#cbb89a', life: 0.5, spread: 0.15, opacity: 0.2, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  const shots = [
    { name: 'hq: the senior commanders decide to try it', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: LIGHT, shadow: 9,
      T: [CUT.s5, W.commanders, W.decided, STAMP_T, CUT.s6],
      pos: [[2.4, 2.3, 5.4], [1.3, 2.1, 5.0], [0.5, 2.0, 4.4], [0.35, 1.95, 3.8], [0.3, 1.95, 3.6]],
      look: [[0.4, 1.2, -1.1], [0.3, 1.25, -1.2], [0.1, 1.3, -1.3], [0.15, 1.15, -1.0], [0.15, 1.15, -1.0]],
      fov: [36, 34, 32, 30, 30], focus: [7.0, 6.6, 6.0, 5.0, 4.8], K: 70, band: 0.05 },
  ];
  const labels = [['TRY IT', { at: [PUT[0] - 0.3, TOPY + 0.75, PUT[2] - 0.2], from: W.try, to: CUT.s6 - 0.05, icon: 'tick', size: 0.06 }]];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
