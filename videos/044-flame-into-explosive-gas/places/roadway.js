// 044 place: the ROADWAY at Killingworth, from the pit bottom (the foot of the shaft, the colliery's board) to the coal
// face. Two flights:
//   s2 (CUT.s2)  1815: two miners walk up from the pit bottom with candles; hewers cut coal by candlelight; firedamp
//                creeps out of a crack and along the roof toward a candle
//   s8 (CUT.s8)  soon after: two miners side by side, one with Stephenson's lamp, one with Davy's
// Local space: the roadway runs along z, floor y = 0; the pit bottom is at the far end (z = PIT), the face near z = 0;
// cameras at +z look toward -z and the people walk toward them. Everything is a pure function of t.
import * as THREE from 'three';
import { matte, glow } from '@kit/toy/mat.js';
import { dir } from '@kit/toy/env.js';
import { puffs, sparks } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, lathe, MINER1, MINER2, MINER3, PITMAN, hang, candle, geordieLamp, davyLamp, tunnel, crackTex,
  gasJet, lumps, tub, pick, shovel, bucket, propPile, brattice, board, corf,
} from '../props.js';
import { GALLERY } from './gallery.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const ROAD = { ...GALLERY, sunDir: dir(-12, 38) };
const WD = 2.8, H = 2.3, PIT = -11.2;
const GAS_AT = [-WD / 2 + 0.08, 1.9, -1.3];
const LEDGE = [-WD / 2 + 0.12, 1.22, 0.3]; // a candle stuck on the left wall by the hewer
const SWINGS = (t0, n, gap) => Array.from({ length: n }, (_, i) => t0 + i * gap);

export function buildRoadway() {
  const g = new THREE.Group(), timed = [];
  g.add(tunnel({ z0: PIT - 0.3, z1: 9, w: WD, h: H, seed: 17, wall: '#968a80', roof: '#8a8682', floor: '#7a6c62', seam: '#2c2834', seamY: 0.38, step: 2.4, timber: '#8a7458' }));
  // ---- the pit bottom: the end wall, the corf on the floor, its rope up into the shaft, daylight falling down it ----
  g.add(M(new THREE.PlaneGeometry(WD, H), matte('#7e746c', 0.85), { at: [0, H / 2, PIT - 0.25], cast: false }));
  const cf = corf(0.42, 0.55);
  g.add(at(cf, 0.75, 0, PIT + 0.55));
  g.add(M(cyl(0.02, H, 6), matte('#3a3028', 0.7), { at: [0.75, H / 2 + 0.5, PIT + 0.55], cast: false }));
  const fade = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000'); x.fillStyle = gr; x.fillRect(0, 0, 4, 128); return c; })());
  const beam = M(new THREE.CylinderGeometry(0.75, 1.05, H, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#dfe8ff', map: fade, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), { at: [0.5, H / 2, PIT + 0.6], cast: false, receive: false });
  g.add(beam);
  const day = new THREE.PointLight('#dfe8ff', 5, 6, 2); day.position.set(0.5, H - 0.2, PIT + 0.6); g.add(day);
  const sign = board(['KILLINGWORTH COLLIERY', { t: 'HIGH PIT', size: 0.55 }], 1.5, 0.5, { bg: '#f1e2b8' });
  g.add(at(sign, -0.35, 1.72, PIT - 0.22));
  g.add(at(tub({ seed: 3 }), -0.6, 0, PIT + 0.15), at(bucket(), 1.1, 0, PIT + 1.6));
  // ---- along the roadway ----
  g.add(at(propPile(6, 1.8, 11), -1.0, 0, -6.4), at(brattice(1.1, 1.8, 3), WD / 2 - 0.08, H - 0.15, -5.2, -Math.PI / 2));
  const sv = shovel(); sv.rotation.z = 0.3; g.add(at(sv, WD / 2 - 0.25, 0, -3.6, -0.3));
  g.add(at(lumps([-1.3, PIT, 1.3, 8], 300, 23), 0, 0, 0));
  // ---- the face: coal heaps under the walls, a corf half full in the foreground, tools ----
  g.add(at(lumps([-0.5, -0.7, 0.5, 0.7], 90, 31, ['#1f1c24', '#2c2834', '#3a3444'], [0.05, 0.14]), -WD / 2 + 0.5, 0, 1.2));
  g.add(at(lumps([-0.5, -0.7, 0.5, 0.7], 80, 37, ['#1f1c24', '#2c2834', '#3a3444'], [0.05, 0.14]), WD / 2 - 0.5, 0, -0.2));
  const fc = corf(0.4, 0.5);
  fc.add(at(lumps([-0.3, -0.3, 0.3, 0.3], 30, 5, ['#1f1c24', '#2c2834'], [0.06, 0.12]), 0, 0.42, 0));
  g.add(at(fc, 0.95, 0, 2.7));
  const pk2 = pick(); pk2.rotation.set(Math.PI / 2, 0, 0.6); g.add(at(pk2, -0.5, 0.03, 2.4, 0.4));
  // the crack the gas comes out of, on the right wall near the roof
  g.add(M(new THREE.PlaneGeometry(1.2, 1.0), new THREE.MeshStandardMaterial({ map: crackTex(19), transparent: true, alphaTest: 0.2, roughness: 0.6 }), { at: [-WD / 2 + 0.005, 1.95, -1.3], rot: [0, Math.PI / 2, 1.25], cast: false }));
  const gas = gasJet({ at: GAS_AT, drift: [0.42, 0.22], rate: 22, size: [0.1, 0.9], opacity: 0.42, seed: 21, from: W.mine2 - 0.3 });
  g.add(gas.g);

  // ---- candles ----
  const wallC = [candle({ light: true, lightI: 1.4, seed: 3 }), candle({ light: true, lightI: 1.2, seed: 5 })];
  g.add(at(wallC[0], ...LEDGE), at(wallC[1], WD / 2 - 0.12, 1.2, -2.4));
  g.add(M(rbox(0.16, 0.04, 0.12, 0.01), matte('#6a5a4a', 0.9), { at: [LEDGE[0] + 0.02, LEDGE[1] - 0.02, LEDGE[2]] }), M(rbox(0.16, 0.04, 0.12, 0.01), matte('#6a5a4a', 0.9), { at: [WD / 2 - 0.1, 1.18, -2.4] }));

  // ---- people ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const m1 = add('m1', MINER1, { at: [-0.45, 0, PIT + 1.6], yaw: 0, face: 'calm' });
  const m2 = add('m2', MINER2, { at: [0.45, 0, PIT + 1.3], yaw: 0, face: 'calm' });
  const c1 = candle({ light: true, lightI: 1.0, seed: 7 }), c2 = candle({ light: true, lightI: 1.0, seed: 9 });
  g.add(c1, c2);
  const cgrip = { spin: hang(0, 0.4) };
  m1.at(-10).hold(c1, { hand: 'R', grip: cgrip, carry: [0.4, -0.05, 0.66] });
  m2.at(-10).hold(c2, { hand: 'L', grip: cgrip, carry: [0.4, -0.05, 0.66] });
  m1.at(W.y1815 - 0.4).walkTo([-0.45, 0, -3.0], { speed: 1.4, yaw: 0 });
  m2.at(W.y1815 - 0.2).walkTo([0.42, 0, -3.5], { speed: 1.4, yaw: -0.1 });
  m1.at(W.see - 0.2).carry({ hand: 'R', carry: [0.45, 0.35, 0.7], in: 0.4 }).lookAt(() => c1, { dur: 1.2 });
  m2.at(W.see).lookAt([0.2, 1.4, 4], { dur: 1.6 });
  m1.at(W.worked).carry({ hand: 'R', carry: [0.4, -0.05, 0.66], in: 0.4 }).lookAt([0.3, 1.4, 4], { dur: 1.4 });
  // firedamp: they look up at the gas; at "explosion" they start back
  m1.at(W.firedamp - 0.1).lookAt([-0.7, 2.1, -1.3], { dur: 2.6 }).face('worried');
  m2.at(W.firedamp + 0.1).lookAt([-0.5, 2.0, -1.3], { dur: 2.4 }).face('worried');
  m1.at(W.explosion - 0.15).gasp(1.0);
  m2.at(W.explosion - 0.05).flinch(0.8);
  // the hewer at the face, on one knee at the left wall, cutting coal by candlelight
  const h1 = add('h1', MINER3, { at: [-0.62, 0, -0.75], yaw: -0.35, face: 'stern' });
  h1.at(-10).kneel();
  const p1 = pick();
  g.add(p1);
  const PICK_GRIP = { pos: [0, -0.05, 0.02], rot: [1.3, 0, 0] };
  cast.attach(p1, -10, h1.actor.sockets.handR, PICK_GRIP);
  const S1 = SWINGS(CUT.s2 + 0.4, 11, 0.62);
  const FACE = [-WD / 2 + 0.05, 1.15, 0.2]; // the coal at his eye height, so his face stays up
  h1.at(CUT.s2).hammer(FACE, { times: S1, hand: 'R', lift: 0.6 }).lookAt(FACE, { dur: W.firedamp - CUT.s2 + 0.3 });
  h1.at(W.firedamp + 0.4).lookAt([-0.4, 2.1, -1.3], { dur: 3 }).face('worried');
  h1.at(W.explosion - 0.1).flinch(0.7);

  // s8: two miners with the two kinds of lamp
  const m3 = add('m3', MINER3, { at: [-0.52, 0, -3.6], yaw: 0.12, face: 'happy' });
  const m4 = add('m4', MINER1, { at: [0.55, 0, -3.8], yaw: -0.12, face: 'calm' });
  const geo = geordieLamp({ better: true, lightI: 2.0, seed: 3 }), dav = davyLamp({ lightI: 1.8, seed: 4 });
  g.add(geo, dav);
  const lgrip = { spin: hang(0, 0.6) };
  m3.at(-10).hold(geo, { hand: 'L', grip: lgrip, carry: [0.6, 0.12, 0.62] });
  m4.at(-10).hold(dav, { hand: 'R', grip: lgrip, carry: [0.6, 0.12, 0.62] });
  m3.at(CUT.s8).lookAt(() => geo, { dur: 1.0 }).after(1.2).lookAt([0.4, 1.4, 4], { dur: 2 });
  m4.at(CUT.s8 + 0.3).lookAt(() => dav, { dur: 1.1 }).after(1.2).lookAt([0.2, 1.4, 4], { dur: 2 }).face('smug');
  m3.at(W.two).says(0.8);

  // effects: dust on footfalls, coal dust and sparks off the picks
  const dust = puffs(), sp = sparks();
  g.add(dust.g, sp.g);
  for (const e of cast.events()) {
    if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#8a7a6a', life: 0.6, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
    if (e.kind === 'hit' && e.t < CUT.s3) dust.burst(e.t, e.pos, { count: 4, size: 0.18, color: '#4a4450', life: 0.7, spread: 0.25, opacity: 0.45, seed: Math.round(e.t * 77) });
  }
  timed.push((t) => { gas.update(t); dust.update(t); sp.update(t); for (const c of [...wallC, c1, c2]) c.userData.update(t); geo.userData.setFlame(1, t); dav.userData.setFlame(1, t); });

  const shots = [
    // 1815: from the pit bottom, back up the roadway ahead of the miners, round to the hewers, up to the gas
    { name: 'roadway: miners worked by flame; firedamp', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: ROAD, shadow: 8, hazeD: 0.028,
      T: [CUT.s2, 5.6, W.worked - 0.1, W.firedamp, CUT.s3],
      pos: [[0.3, 1.7, -2.2], [0.45, 1.62, -0.8], [-0.2, 1.5, 5.0], [-0.35, 1.35, 5.5], [-0.35, 1.3, 5.6]],
      look: [[-0.05, 1.2, PIT + 0.6], [0.0, 1.15, -7.5], [-0.35, 1.0, -1.8], [-0.3, 1.35, -2.0], [-0.25, 1.65, -2.0]],
      fov: [32, 32, 33, 33, 34], focus: [8.0, 7.6, 6.0, 6.4, 6.5], K: 55, band: 0.05 },
    // soon: two miners, two lamps
    { name: 'roadway: two different lamps', from: CUT.s8, to: CUT.s9, in: 'whip', dir: -1, mood: ROAD, shadow: 8, hazeD: 0.028,
      T: [CUT.s8, CUT.s9],
      pos: [[1.0, 1.5, 3.4], [0.35, 1.45, 2.2]],
      look: [[0.0, 1.3, -3.7], [0.0, 1.35, -3.7]],
      fov: [31, 30], focusOn: [0, 1.3, -3.7], K: 55, band: 0.05 },
  ];
  const lampAt = (l, dy = 0.12) => () => { const v = new THREE.Vector3(); l.getWorldPosition(v); g.worldToLocal(v); return [v.x, v.y + dy, v.z]; };
  const labels = [
    ['1815', { at: [-0.35, 2.15, PIT], from: W.y1815, to: W.killingworth - 0.05, size: 0.07, rim: '#f6c35a' }],
    ['KILLINGWORTH, N. ENGLAND', { at: [-0.35, 2.15, PIT], from: W.killingworth, to: W.going, size: 0.046, rim: '#f6c35a' }],
    ['OPEN FLAMES', { at: [LEDGE[0] + 0.8, LEDGE[1] + 0.55, LEDGE[2]], from: W.worked, to: W.mine2 + 0.4, size: 0.05, icon: 'dot', rim: '#f6c35a' }],
    ['FIREDAMP', { at: [-0.3, 2.05, -1.3], from: W.firedamp, to: W.light - 0.1, size: 0.055, rim: '#8fe0a8' }],
    ['EXPLOSIVE', { at: [-0.45, 1.95, 0.1], from: W.light, to: CUT.s3 - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ["STEPHENSON'S LAMP", { at: [-0.45, 2.3, -3.6], from: W.two, to: CUT.s9 - 0.05, size: 0.042, rim: '#f6c35a' }],
    ["DAVY'S LAMP", { at: lampAt(dav, -0.55), from: W.different, to: CUT.s9 - 0.05, size: 0.042, rim: '#7fc4f0' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const late = t >= CUT.s8;
      for (const r of [m1, m2, h1]) r.actor.g.visible = !late;
      for (const r of [m3, m4]) r.actor.g.visible = late;
      for (const p of [c1, c2, p1, ...wallC]) p.visible = !late;
      geo.visible = dav.visible = late;
      for (const c of [...wallC, c1, c2]) if (c.userData.light) c.userData.light.visible = !late;
      gas.g.visible = !late;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
