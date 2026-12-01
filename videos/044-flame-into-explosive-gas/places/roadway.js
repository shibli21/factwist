// 044 place: the ROADWAY at Killingworth, from the pit bottom (the foot of the shaft, the colliery's board) to the coal
// face, and past it the stopping into the foul gallery. Two flights:
//   s2 (CUT.s2)  1815: two miners walk up from the pit bottom with candles, toward the coal face; firedamp
//                creeps out of a crack and along the roof toward a candle; at "set off" they flinch
//   s4 (CUT.s4)  October 1815: Stephenson, his lamp lit, and two men walk up to the doorway into the gallery where gas
//                hisses from the roof (seen from inside it); the firedamp man sniffs the air and warns him
// Local space: the roadway runs along z, floor y = 0; the pit bottom is at the far end (z = PIT), the face near z = 0,
// the stopping at z = BARZ; cameras at +z look toward -z and the people walk toward them. Pure function of t.
import * as THREE from 'three';
import { matte } from '@kit/toy/mat.js';
import { dir } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, at, rbox, cyl, MINER1, MINER2, MINER3, STEPH, PITMAN, VIEWER, hang, candle, geordieLamp, tunnel, crackTex,
  gasJet, lumps, tub, pick, shovel, bucket, propPile, brattice, board, corf,
} from '../props.js';
import { GALLERY, stopping } from './gallery.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const ROAD = { ...GALLERY, sunDir: dir(-12, 38) };
const WD = 2.8, H = 2.3, PIT = -11.2, BARZ = 6.2;
const GAS_AT = [-WD / 2 + 0.08, 1.9, -1.3];
const LEDGE = [-WD / 2 + 0.12, 1.22, 0.3]; // a candle stuck on the left wall by the hewer
// October: where the three stop outside the doorway
const ST_AT = [0.2, 0, BARZ - 1.0], MO_AT = [-0.72, 0, BARZ - 1.45], WO_AT = [0.7, 0, BARZ - 2.0];

export function buildRoadway() {
  const g = new THREE.Group(), timed = [];
  g.add(tunnel({ z0: PIT - 0.3, z1: 17, w: WD, h: H, seed: 17, wall: '#968a80', roof: '#8a8682', floor: '#7a6c62', seam: '#2c2834', seamY: 0.38, step: 2.4, skip: [[BARZ - 0.5, BARZ + 0.5]], timber: '#8a7458', rails: false }));
  // ---- the pit bottom: the end wall, the corf on the floor, its rope up into the shaft, daylight falling down it ----
  g.add(M(new THREE.PlaneGeometry(WD, H), matte('#7e746c', 0.85), { at: [0, H / 2, PIT - 0.25], cast: false }));
  const cf = corf(0.42, 0.55);
  g.add(at(cf, 0.75, 0, PIT + 0.55));
  g.add(M(cyl(0.02, H, 6), matte('#3a3028', 0.7), { at: [0.75, H / 2 + 0.5, PIT + 0.55], cast: false }));
  const fade = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000'); x.fillStyle = gr; x.fillRect(0, 0, 4, 128); return c; })());
  const beam = M(new THREE.CylinderGeometry(0.75, 1.05, H, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#dfe8ff', map: fade, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), { at: [0.5, H / 2, PIT + 0.6], cast: false, receive: false });
  g.add(beam);
  const day = new THREE.PointLight('#dfe8ff', 5, 6, 2); day.position.set(0.5, H - 0.2, PIT + 0.6); g.add(day);
  g.add(at(tub({ seed: 3 }), -0.6, 0, PIT + 0.15), at(bucket(), 1.1, 0, PIT + 1.6));
  // ---- along the roadway ----
  g.add(at(propPile(6, 1.8, 11), -1.0, 0, -6.4), at(brattice(1.1, 1.8, 3), WD / 2 - 0.08, H - 0.15, -5.2, -Math.PI / 2));
  const sv = shovel(); sv.rotation.z = 0.3; g.add(at(sv, WD / 2 - 0.25, 0, -3.6, -0.3));
  g.add(at(lumps([-1.36, PIT, -1.08, 12.5], 150, 23), 0, 0, 0), at(lumps([1.08, PIT, 1.36, 12.5], 150, 24), 0, 0, 0));
  // ---- the face: coal heaps under the walls, a corf half full, tools ----
  g.add(at(lumps([-0.3, -0.7, 0.3, 0.7], 70, 31, ['#1f1c24', '#2c2834', '#3a3444'], [0.05, 0.14]), -WD / 2 + 0.35, 0, 1.6));
  g.add(at(lumps([-0.5, -0.7, 0.5, 0.7], 80, 37, ['#1f1c24', '#2c2834', '#3a3444'], [0.05, 0.14]), WD / 2 - 0.42, 0, -0.2));
  const fc = corf(0.4, 0.5);
  fc.add(at(lumps([-0.3, -0.3, 0.3, 0.3], 30, 5, ['#1f1c24', '#2c2834'], [0.06, 0.12]), 0, 0.42, 0));
  g.add(at(fc, 1.02, 0, 2.6));
  const pk2 = pick(); pk2.rotation.set(Math.PI / 2, 0, 0.6); g.add(at(pk2, -1.0, 0.03, 3.4, 0.4));
  // the crack the gas comes out of, on the left wall near the roof
  g.add(M(new THREE.PlaneGeometry(1.2, 1.0), new THREE.MeshStandardMaterial({ map: crackTex(19), transparent: true, alphaTest: 0.2, roughness: 0.6 }), { at: [-WD / 2 + 0.005, 1.95, -1.3], rot: [0, Math.PI / 2, 1.25], cast: false }));
  const gas = gasJet({ at: GAS_AT, drift: [0.42, 0.22], rate: 22, size: [0.1, 0.9], opacity: 0.42, seed: 21, from: W.coal - 0.3 });
  g.add(gas.g);
  // ---- the stopping into the foul gallery: a plank wall with an open doorway; inside, gas from a crack in the roof ----
  g.add(at(stopping(1.6, { WD, H, beyond: false }), 0, 0, BARZ));
  g.add(at(board(['DANGER', { t: 'FOUL AIR', size: 0.6 }], 0.5, 0.36, { bg: '#f3e0a0' }), -1.1, 1.45, BARZ - 0.06, Math.PI));
  g.add(M(new THREE.PlaneGeometry(1.3, 1.0), new THREE.MeshStandardMaterial({ map: crackTex(23), transparent: true, alphaTest: 0.2, roughness: 0.6 }), { at: [0.5, H - 0.005, BARZ + 1.6], rot: [Math.PI / 2, 0, 0.4], cast: false }));
  const gasIn = gasJet({ at: [0.55, H - 0.12, BARZ + 1.6], drift: [-0.2, -0.32], rate: 22, size: [0.1, 0.8], opacity: 0.4, seed: 27 });
  const gasIn2 = gasJet({ at: [0.3, H - 0.1, BARZ + 2.3], drift: [-0.1, -0.25], rate: 12, size: [0.1, 0.7], opacity: 0.3, seed: 29 });
  g.add(gasIn.g, gasIn2.g);
  g.add(at(lumps([-0.35, -0.4, 0.35, 0.4], 30, 43, ['#4a4448', '#5a5458', '#2a2630'], [0.03, 0.09]), 0.7, 0, BARZ + 1.6));
  g.add(at(propPile(5, 1.6, 19), 1.05, 0, BARZ + 2.4));

  // ---- candles ----
  const wallC = [candle({ light: true, lightI: 1.4, seed: 3 }), candle({ light: true, lightI: 1.2, seed: 5 })];
  g.add(at(wallC[0], ...LEDGE), at(wallC[1], WD / 2 - 0.12, 1.2, -2.4));
  g.add(M(rbox(0.16, 0.04, 0.12, 0.01), matte('#6a5a4a', 0.9), { at: [LEDGE[0] + 0.02, LEDGE[1] - 0.02, LEDGE[2]] }), M(rbox(0.16, 0.04, 0.12, 0.01), matte('#6a5a4a', 0.9), { at: [WD / 2 - 0.1, 1.18, -2.4] }));

  // ---- people, 1815 ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const m1 = add('m1', MINER1, { at: [-0.45, 0, PIT + 1.6], yaw: 0, face: 'calm' });
  const m2 = add('m2', MINER2, { at: [0.45, 0, PIT + 1.3], yaw: 0, face: 'calm' });
  const c1 = candle({ light: true, lightI: 1.0, seed: 7 }), c2 = candle({ light: true, lightI: 1.0, seed: 9 });
  g.add(c1, c2);
  const cgrip = { spin: hang(0, 0.4) };
  m1.at(-10).hold(c1, { hand: 'R', grip: cgrip, carry: [0.4, -0.05, 0.66] });
  m2.at(-10).hold(c2, { hand: 'L', grip: cgrip, carry: [0.4, -0.05, 0.66] });
  m1.at(CUT.s2 + 0.1).walkTo([-0.45, 0, -3.0], { speed: 1.4, yaw: 0 });
  m2.at(CUT.s2 + 0.3).walkTo([0.42, 0, -3.5], { speed: 1.4, yaw: -0.1 });
  // "worked by candlelight": he lifts his candle and looks at it
  m1.at(W.worked - 0.2).carry({ hand: 'R', carry: [0.45, 0.35, 0.7], in: 0.4 }).lookAt(() => c1, { dur: 1.2 });
  m2.at(W.worked).lookAt([0.2, 1.4, 4], { dur: 1.4 });
  m1.at(W.coal - 0.1).carry({ hand: 'R', carry: [0.4, -0.05, 0.66], in: 0.4 });
  // firedamp: they look up at the gas; at "set off" they start back
  m1.at(W.firedamp - 0.2).lookAt([-0.7, 2.1, -1.3], { dur: W.setoff - W.firedamp + 0.6 }).face('worried');
  m2.at(W.firedamp).lookAt([-0.5, 2.0, -1.3], { dur: W.setoff - W.firedamp + 0.5 }).face('worried');
  m1.at(W.setoff - 0.25).flinch(0.5);
  m2.at(W.setoff - 0.1).flinch(0.5);

  // ---- people, October: Stephenson with his lamp lit, the head viewer, and the firedamp man ----
  const st = add('steph', STEPH, { at: [ST_AT[0], 0, ST_AT[2] - 4.4], yaw: 0, face: 'calm' });
  const mo = add('moodie', PITMAN, { at: [-0.35, 0, MO_AT[2] - 4.5], yaw: 0, face: 'calm' });
  const wo = add('wood', VIEWER, { at: [0.25, 0, WO_AT[2] - 4.4], yaw: 0, face: 'calm' });
  const lamp = geordieLamp({ better: false, lightI: 2.2, seed: 8 });
  g.add(lamp);
  st.at(-10).hold(lamp, { hand: 'L', grip: { spin: hang(0, 0.6) }, carry: [0.42, 0.0, 0.62] });
  st.at(CUT.s4).walkTo(ST_AT, { speed: 1.25, yaw: 0 });
  mo.at(CUT.s4 + 0.15).walkTo(MO_AT, { speed: 1.25, yaw: 0.25 });
  wo.at(CUT.s4 + 0.3).walkTo(WO_AT, { speed: 1.25, yaw: -0.2 });
  st.at(CUT.s4).lookAt([0.3, 1.9, BARZ + 1.6], { dur: W.two - CUT.s4 + 0.3 });
  // "two men went with him": they look past him at the doorway
  mo.at(CUT.s4 + 0.5).lookAt([0.3, 2.0, BARZ + 1.6], { dur: W.knew - CUT.s4 - 0.3 });
  wo.at(CUT.s4 + 0.6).lookAt([0.3, 2.0, BARZ + 1.6], { dur: W.sniffed - CUT.s4 }).face('worried');
  // the firedamp man sniffs the air at the doorway, chin up, eyes narrowed
  mo.at(W.knew - 0.1).lookAt([0.3, 1.8, 10], { dur: 0.8 }).face('stern');
  mo.at(W.sniffed - 0.15).lookAt([0.1, 2.35, BARZ + 1.2], { dur: W.bring - W.sniffed + 0.1 }).face('think');
  // he does not look round at the warning: his eyes stay on the doorway and the gas beyond it
  st.at(W.knew).lookAt([0.25, 1.85, BARZ + 1.6], { dur: W.explodes - W.knew + 0.9 }).face('calm');
  // "Bring a light in here, and this whole gallery explodes."
  mo.at(W.bring - 0.15).lookAt(st, { dur: W.explodes - W.bring + 0.9 }).face('angry');
  mo.at(W.bring - 0.1).point(() => { const v = new THREE.Vector3(); lamp.getWorldPosition(v); g.worldToLocal(v); return [v.x, v.y - 0.3, v.z]; }, { hand: 'L', hold: 1.0 });
  mo.at(W.bring).says(W.explodes - W.bring + 0.55);
  mo.at(W.explodes - 0.3).handsUp(0.85, { face: 'shock', high: 0.8 });
  wo.at(W.explodes - 0.1).flinch(0.5);
  st.at(W.bring + 0.2).face('stern');
  st.at(W.explodes + 0.2).face('smug');

  // effects: dust on footfalls
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) {
    if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#8a7a6a', life: 0.6, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  }
  const lampAt = (dy = -0.12) => () => { const v = new THREE.Vector3(); lamp.getWorldPosition(v); g.worldToLocal(v); return [v.x, v.y + dy, v.z]; };
  const stars = glint([{ at: lampAt(), size: 0.15, t0: W.carried, dur: 0.35 }]);
  g.add(stars.g);
  timed.push((t) => { gas.update(t); gasIn.update(t); gasIn2.update(t); dust.update(t); stars.update(t); for (const c of [...wallC, c1, c2]) c.userData.update(t); lamp.userData.setFlame(1, t); });

  const shots = [
    // 1815: from the pit bottom, back up the roadway ahead of the miners, round to the hewer, up to the gas
    { name: 'roadway: miners worked by candlelight; firedamp', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: ROAD, shadow: 8, hazeD: 0.028,
      T: [CUT.s2, W.killingworth, W.candlelight, W.firedamp + 0.2, CUT.s3],
      pos: [[0.3, 1.7, -2.6], [0.45, 1.62, -0.9], [-0.15, 1.5, 4.6], [-0.3, 1.38, 5.2], [-0.35, 1.32, 5.5]],
      look: [[-0.05, 1.2, PIT + 0.6], [0.0, 1.15, -7.5], [-0.35, 1.05, -2.0], [-0.3, 1.38, -2.0], [-0.3, 1.62, -1.9]],
      fov: [32, 32, 33, 33, 32], focus: [8.0, 7.6, 6.4, 6.6, 6.6], K: 55, band: 0.05, pace: 'push' },
    // October: from inside the foul gallery, out through the doorway at the three as they come up the roadway;
    // push in on the firedamp man as he sniffs and warns
    { name: 'roadway: the doorway to the foul gallery; the warning', from: CUT.s4, to: CUT.s5, in: 'cut', mood: ROAD, shadow: 8, hazeD: 0.028,
      T: [CUT.s4, W.hissed, W.two + 0.3, W.sniffed, W.explodes, CUT.s5],
      pos: [[0.45, 1.6, 14.2], [0.5, 1.7, 13.2], [0.35, 1.62, 12.3], [-0.05, 1.6, 11.6], [-0.05, 1.56, 11.1], [-0.05, 1.55, 10.9]],
      look: [[0.15, 1.3, 1.0], [0.25, 1.55, 3.6], [0.15, 1.35, 4.6], [-0.12, 1.5, 4.75], [-0.08, 1.45, 4.85], [-0.08, 1.45, 4.85]],
      fov: [31, 32, 32, 31, 31, 31], focus: [11.0, 9.0, 7.6, 6.3, 5.6, 5.4], K: 55, band: 0.05, pace: 'push' },
  ];
  const labels = [
    ['1815', { at: [-0.45, 2.1, PIT], from: W.y1815, to: W.killingworth - 0.05, size: 0.07, rim: '#f6c35a' }],
    ['KILLINGWORTH, N. ENGLAND', { at: [-0.3, 2.1, PIT], from: W.killingworth, to: W.worked - 0.1, size: 0.046, rim: '#f6c35a' }],
    ['CANDLELIGHT', { at: [LEDGE[0] + 0.8, LEDGE[1] + 0.55, LEDGE[2]], from: W.candlelight - 0.1, to: W.firedamp - 0.15, size: 0.05, icon: 'dot', rim: '#f6c35a' }],
    ['FIREDAMP', { at: [-0.3, 2.05, -1.3], from: W.firedamp, to: W.flame - 0.1, size: 0.055, rim: '#8fe0a8' }],
    ['ONE FLAME SETS IT OFF', { at: [-0.4, 1.95, 0.1], from: W.flame, to: CUT.s3 - 0.05, size: 0.046, icon: 'x', rim: '#ff6b5a' }],
    ['OCTOBER 1815', { at: [0.1, 2.15, BARZ - 0.8], from: W.october, to: W.hissed - 0.1, size: 0.06, rim: '#f6c35a' }],
    ['FOUL GALLERY', { at: [0.35, 2.05, BARZ + 1.4], from: W.hissed, to: W.two - 0.1, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['FIREDAMP EXPERT', { at: [MO_AT[0], 2.2, MO_AT[2]], from: W.knew - 0.05, to: W.bring - 0.15, size: 0.048, rim: '#8fe0a8' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const late = t >= CUT.s4;
      for (const r of [m1, m2]) r.actor.g.visible = !late;
      for (const r of [st, mo, wo]) r.actor.g.visible = late;
      for (const p of [c1, c2]) p.visible = !late;
      lamp.visible = late;
      for (const c of [c1, c2]) if (c.userData.light) c.userData.light.visible = !late;
      if (lamp.userData.light) lamp.userData.light.visible = late;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
