// 008 place: the STREET outside the bounty office. Two visits at two times:
//   flight 5 (39.34-44.68)  one evening, lamps lit: the official steps out pleased; a rat runs past his shoes, stops,
//                           and has no tail; then another, and another
//   flight 8 (56.35-62.13)  1903, overcast: a clerk pastes CANCELLED over the bounty poster; a yellow plague flag
//                           hangs over the next house; the camera rises over the official among tailless rats
// Local space: the street runs along x; house fronts at z = -3; the pavement from z = -3 to -1, the cobbles beyond.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, signTex, pebbles, crate, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt, dir } from '@kit/toy/env.js';
import { puffs, smoke, fire, glint } from '@kit/toy/fx.js';
import { makeRat, ratRun } from '@kit/toy/animals.js';
import { makeCast, makeStickman } from '@kit/actor';
import { OFFICIAL, CLERK, HUNTER, conicalHat, villa, shophouse, streetLamp, streetTree, rickshaw, lantern, basket, cobbleTex, posterTex, plasterTex, flag, HEAVY } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const EVE = { ...MOOD.DUSK, sunDir: dir(75, 8), sun: '#ff9c58', sunI: 2.2, top: '#2e3a72', hor: '#d99a7a', gnd: '#2a2638', envI: 1.05, haze: '#5a4e70', hazeD: 0.01, charTint: '#ffe2c0', charShadow: [0.6, 0.58, 0.76], bloom: 0.75, exposure: 1.12, sat: 1.1 };
export const GRIM = { ...MOOD.OVERCAST, sunDir: dir(40, 55), sun: '#e2e4d6', sunI: 1.1, top: '#7a7e78', hor: '#a8aa9c', gnd: '#4a4c46', haze: '#8e9288', hazeD: 0.016, charTint: '#e8ece0', charShadow: [0.7, 0.72, 0.74], sat: 0.92, bloom: 0.5 };
const PAVE = 0.12, FRONT = -3;
const POSTER = [2.3, 1.75, FRONT + 0.03];
const LATE = 50; // from here on the street is in 1903

export function buildStreet() {
  const g = new THREE.Group();
  const timed = [];
  // ---- ground ----
  const cob = cobbleTex('#8e8480', 7);
  cob.wrapS = cob.wrapT = THREE.RepeatWrapping; cob.repeat.set(30, 6);
  g.add(M(new THREE.PlaneGeometry(60, 14), mapped(cob, 0.62), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 6], cast: false }));
  const flags = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#a8a094'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,50,44,0.5)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }, { repeat: [30, 1] });
  g.add(M(new THREE.BoxGeometry(60, PAVE, 2), mapped(flags, 0.7), { at: [0, PAVE / 2, -2], cast: false }));
  g.add(M(new THREE.BoxGeometry(60, PAVE + 0.01, 0.14), matte('#c9c0b2', 0.6), { at: [0, PAVE / 2, -1], cast: false }));
  g.add(pebbles([-20, -0.9, 20, 8], 1400, 3, ['#6a6058', '#7a7068', '#5a524c']));
  // far side of the street: a low wall, trees and the backs of houses
  for (let i = 0; i < 9; i++) g.add(at(shophouse({ w: 4, d: 5, h: 6 + (i % 3), color: ['#d9c08a', '#c9b08a', '#e0cfa0'][i % 3], seed: 40 + i, lit: true }), -16 + i * 4.1, 0, 14, Math.PI));
  for (const x of [-12, -3, 6, 14]) g.add(at(streetTree(7, x + 50), x, 0, 10.5));

  // ---- the houses: the bounty office (a colonial villa), shophouses either side ----
  const office = villa({ w: 8, d: 7, h: 7, color: '#e9dcc0', shutter: '#2f6a4e', seed: 13, win: 3, lit: true });
  at(office, 0, PAVE, FRONT);
  g.add(office);
  g.add(M(new THREE.PlaneGeometry(3.0, 0.55), mapped(signTex(['RAT BOUNTY OFFICE'], { w: 1024, h: 188, bg: '#2a2026', fg: '#f0c860', border: '#f0c860' }), 0.5), { at: [0, 3.15 + PAVE, FRONT + 0.1], cast: false }));
  const poster = M(new THREE.PlaneGeometry(0.7, 0.96), mapped(posterTex([{ t: 'REWARD', size: 70, color: '#a3322e' }, { t: '', rat: true }, { t: '1 CENT', size: 96 }, { t: 'PER TAIL', size: 60 }]), 0.8), { at: POSTER, cast: false });
  g.add(poster);
  // the CANCELLED strip: it is brushed on from left to right
  const strip = M(new THREE.PlaneGeometry(0.95, 0.22), mapped(signTex(['CANCELLED'], { w: 512, h: 118, bg: '#c42b2b', fg: '#fff4e0', border: null }), 0.7), { cast: false });
  strip.geometry.translate(0.475, 0, 0);
  const stripG = new THREE.Group();
  stripG.position.set(POSTER[0] - 0.4, POSTER[1] - 0.28, POSTER[2] + 0.01);
  stripG.rotation.z = 0.5;
  stripG.add(strip);
  g.add(stripG);
  const PASTE = [W.cancelled - 0.15, W.reward + 0.05];
  timed.push((t) => { const k = Math.min(1, Math.max(0, (t - PASTE[0]) / (PASTE[1] - PASTE[0]))); stripG.visible = t >= LATE && k > 0; stripG.scale.set(Math.max(0.001, k), 1, 1); });
  const houses = [
    [-6.5, { w: 4.2, color: '#d9b88a', sign: ['THUỐC BẮC'], seed: 21 }], [-10.8, { w: 4.2, color: '#c9a878', seed: 22, sign: ['GẠO'] }], [-15, { w: 4.0, color: '#e0c89a', seed: 23 }],
    [6.3, { w: 4.0, color: '#d0b080', seed: 24, sign: ['TRÀ'] }], [10.5, { w: 4.2, color: '#e2cda0', seed: 25 }], [14.8, { w: 4.0, color: '#c8a880', seed: 26 }],
  ];
  for (const [x, o] of houses) g.add(at(shophouse({ d: 7, h: 7 + (Math.abs(x) % 2), lit: true, ...o }), x, PAVE, FRONT));
  // the plague house: a yellow quarantine flag over the door, a notice, shutters closed (1903 only)
  const plague = new THREE.Group();
  g.add(plague);
  const yflag = flag({ h: 2.7, w: 1.0 });
  yflag.children[2].material = new THREE.MeshStandardMaterial({ color: '#e8c23a', roughness: 0.7, side: THREE.DoubleSide });
  at(yflag, -4.45, PAVE, -2.25, 0.3);
  plague.add(yflag);
  plague.add(M(new THREE.PlaneGeometry(0.6, 0.8), mapped(posterTex([{ t: 'PLAGUE', size: 80, color: '#a3322e' }, { t: 'KEEP OUT', size: 54 }, { t: '1903', size: 70 }], { bg: '#f2e6b0' }), 0.8), { at: [-6.5 - 1.3, 1.6, FRONT + 0.12], cast: false }));
  for (let i = 0; i < 6; i++) plague.add(M(rbox(0.56, 2.4, 0.05, 0.01), paint('#5a3a26', { roughness: 0.5 }), { at: [-6.5 - 1.5 + i * 0.6, 1.3, FRONT + 0.06] }));

  // ---- the food stall (evening): a charcoal stove, pots, stools, lanterns ----
  const stall = new THREE.Group();
  at(stall, -4.3, PAVE, -1.9, 0.2);
  g.add(stall);
  stall.add(M(rbox(1.4, 0.06, 0.6, 0.01), mapped(canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#8a6a44'; c.fillRect(0, 0, w, h); }), 0.8), { at: [0, 0.7, 0] }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) stall.add(M(cyl(0.025, 0.7, 6), matte('#6a4a2a'), { at: [sx * 0.62, 0.35, sz * 0.25] }));
  stall.add(M(lathe([[0, 0], [0.18, 0], [0.22, 0.3], [0.2, 0.32]], 16), matte('#6a5a50', 0.8), { at: [-0.4, 0.73, 0] }), M(lathe([[0, 0], [0.2, 0.02], [0.24, 0.2], [0.25, 0.22]], 20), steel(0.35), { at: [-0.4, 1.05, 0] }));
  stall.add(M(lathe([[0, 0], [0.14, 0.01], [0.16, 0.12], [0.17, 0.13]], 16), paint('#2f5a6a', { roughness: 0.3 }), { at: [0.3, 0.73, 0.05] }), M(lathe([[0, 0], [0.08, 0.0], [0.1, 0.05]], 12), paint('#f2efe6', { roughness: 0.2 }), { at: [0.55, 0.73, -0.12] }));
  for (const [x, z] of [[0.9, 0.6], [-0.2, 0.8], [0.4, 1.1]]) stall.add(M(cyl(0.16, 0.3, 12), paint('#c44140', { roughness: 0.4 }), { at: [x, 0.15, z] }));
  stall.add(at(basket(0.25, 0.3, { seed: 5 }), 0.9, 0, -0.3));
  const awning = M(new THREE.PlaneGeometry(2.0, 1.2), mapped(canvasTex(128, 128, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#e8dcc0' : '#2f6a4e'; c.fillRect(i * 16, 0, 16, h); } }), 0.8, { side: THREE.DoubleSide }), { at: [0, 2.2, -0.2], rot: [-1.2, 0, 0] });
  stall.add(awning);
  for (const x of [-0.9, 0.9]) stall.add(M(cyl(0.025, 2.2, 6), matte('#6a4a2a'), { at: [x, 1.1, 0.35] }));
  const embers = fire({ at: [-4.3 - 0.4 * Math.cos(0.2), PAVE + 0.98, -1.9 + 0.4 * Math.sin(0.2)], size: 0.22, rate: 30, smoke: false, seed: 4 });
  const steam = smoke({ at: [-4.3 - 0.4, PAVE + 1.3, -1.9], rate: 5, life: 2.4, rise: 0.6, size: [0.15, 0.8], color: ['#f0ece6', '#c9c4c0'], opacity: 0.35, seed: 3, soft: true });
  g.add(embers.g, steam.g);
  for (const [x, c] of [[-6.5, '#d0313a'], [-5.4, '#e0a030'], [6.3, '#d0313a'], [7.4, '#d0313a']]) g.add(at(lantern(c, true), x, 2.95 + PAVE, FRONT + 0.6));
  const lamps = [];
  for (const x of [-8.5, 3.6, 12.5]) { g.add(at(streetLamp(3.6, true), x, PAVE, -1.25)); const l = new THREE.PointLight('#ffc878', 4.5, 9, 2); l.position.set(x, 3.5, -1.2); g.add(l); lamps.push(l); }
  const rk = rickshaw('#3a2a26');
  g.add(at(rk, -10.5, 0, 2.4, 2.2));
  g.add(at(crate(0.6, 4), 4.6, PAVE, -2.6, 0.3), at(crate(0.5, 5), 4.9, PAVE + 0.6, -2.6, -0.2), at(basket(0.3, 0.35, { seed: 8 }), -8.2, PAVE, -2.6));
  const shop = new THREE.PointLight('#ffb060', 3, 6, 2);
  shop.position.set(-4.3, 2.0, -1.2);
  g.add(shop);

  // ---- people ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const off = add('official', OFFICIAL, { at: [0.0, PAVE, -2.55], yaw: 0.2, face: 'happy' });
  // evening: out of the office, pleased; the rats come past his shoes
  off.at(CUT.s5).walkTo([0.9, PAVE, -1.95], { speed: 0.9, yaw: 0.35 });
  off.at(39.6).lookAt([1.5, 1.6, 4], { dur: 1.2 });
  off.at(W.rat - 0.1).lookAt((t) => ratAt(0, t), { dur: 1.1 }).face('wide');
  off.at(W.alive).gasp(0.9).lookAt([1.9, PAVE, -1.1], { dur: 2.4 });
  off.at(W.another - 0.1).flinch(0.6);
  off.at(W.another2).face('shock');
  // 1903: he watches the poster cancelled, then stands in the street among the rats
  off.at(LATE).stand({ at: [0.4, PAVE, -2.1], yaw: 0.5, blend: 0 });
  off.at(LATE).lookAt([POSTER[0], POSTER[1], POSTER[2]]).face('sad');
  off.at(W.y1903 + 0.4).walkTo([0.6, 0, 1.0], { speed: 1.0, yaw: 0.2 });
  off.at(W.plague2).lookAt([-5.2, 3.0, -2.6], { dur: 1.2 });
  off.at(W.pay).lookAt([0.7, 0.3, 2.8], { dur: 2.2 }).face('worried');
  off.at(W.getTails - 0.3).facepalm(1.4);
  const clerk = add('clerk', CLERK, { at: [2.8, PAVE, -2.5], yaw: -1.45, face: 'deadpan' });
  const brush = G(M(cyl(0.012, 0.25, 6), matte('#8a6a44'), { at: [0, 0.12, 0] }), M(rbox(0.08, 0.06, 0.03, 0.01), matte('#3a2a20'), { at: [0, 0.27, 0] }));
  g.add(brush);
  cast.attach(brush, -10, clerk.actor.sockets.handR, {});
  clerk.at(LATE).lookAt([1.7, 1.65, -1.9]);
  clerk.at(PASTE[0] - 0.15).reach((t) => { const k = Math.min(1, Math.max(0, (t - PASTE[0]) / (PASTE[1] - PASTE[0]))); return [POSTER[0] - 0.36 + 0.75 * k * Math.cos(0.5), POSTER[1] - 0.26 + 0.75 * k * Math.sin(0.5), POSTER[2] + 0.1]; }, { hand: 'R', hold: PASTE[1] - PASTE[0] + 0.4 });
  clerk.at(PASTE[1] + 0.5).lookAt([0.9, 1.6, 1.7], { dur: 1.5 }).face('smug');
  const pas = add('pas', HUNTER[4], { at: [-7.6, PAVE, -2.2], yaw: 0.4, face: 'worried' });
  conicalHat(pas.actor);
  pas.at(W.y1903 - 0.4).walkTo([-6.2, PAVE, -1.4], { speed: 0.9 }).then.walkTo([-4.6, 0, 1.6], { speed: 1.0, yaw: 0.6 });
  pas.at(W.plague2 - 0.3).lookAt([-5.4, 3.1, -2.8], { dur: 0.9 }).after(0.9).lookAt([-1.2, 2.4, 4.6], { dur: 1.6 });

  // ---- rats ----
  // evening: three rats with no tails, one after another, past his shoes; each stops and sniffs
  const eve = [0, 1, 2].map((i) => { const r = makeRat({ size: 0.38, seed: 500 + i, tail: false, fur: ['#8a7e7a', '#7a706e', '#968a84'][i] }); g.add(r.g); return r; });
  const EVE_PATH = [
    [[-5, PAVE, -1.45], [0.4, PAVE, -1.5], [1.4, PAVE, -1.35], [1.75, PAVE, -1.05]],
    [[-5, PAVE, -1.7], [0.9, PAVE, -1.6], [2.2, PAVE, -1.4], [2.35, PAVE, -1.25]],
    [[-5, PAVE, -2.2], [0.2, PAVE, -1.2], [1.1, PAVE, -1.1], [1.25, PAVE, -0.95]],
  ];
  const EVE_T = [W.rat - 1.9, W.another - 2.0, W.another2 - 1.95];
  function ratAt(i, t) { const r = eve[i]; ratRun(r, t, { path: EVE_PATH[i], t0: EVE_T[i], speed: 3.0 }); return r.g.position.toArray(); }
  // 1903: tailless rats all over the street, running loops round him
  const late = [];
  const lr = rng(77);
  for (let i = 0; i < 16; i++) {
    const r = makeRat({ size: 0.36, seed: 600 + i, tail: false, fur: ['#8a7e7a', '#7a706e', '#968a84', '#6e6664'][i % 4] });
    g.add(r.g);
    const cx = 0.6 + (lr() - 0.5) * 2.8, cz = 1.0 + (lr() - 0.5) * 2.6, rad = 0.55 + lr() * 0.9, a0 = lr() * TAU, dirn = lr() < 0.5 ? -1 : 1;
    const path = [];
    for (let k = 0; k <= 24; k++) { const a = a0 + dirn * (k / 24) * TAU * 1.6; path.push([cx + Math.cos(a) * rad, 0, cz + Math.sin(a) * rad * 0.7]); }
    late.push({ r, path, t0: LATE + 6.5 + lr() * 1.5, speed: 1.8 + lr() * 1.2 });
  }
  timed.push((t) => {
    const evening = t < LATE;
    eve.forEach((r, i) => { r.g.visible = evening && t >= EVE_T[i]; if (r.g.visible) ratAt(i, t); });
    late.forEach((o) => { o.r.g.visible = !evening; if (!evening) ratRun(o.r, t, { path: o.path, t0: o.t0, speed: o.speed }); });
  });

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 2, size: 0.2, color: '#a89888', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [3.6, 3.48, -1.25], size: 0.5, t0: 39.8 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); embers.update(t); steam.update(t); stars.update(t); yflag.userData.update(t); lamps.forEach((l, i) => { l.intensity = 4.5 * (0.94 + 0.06 * Math.sin(t * 7 + i)); }); });

  const shots = [
    { name: 'street, evening: tailless rats past his shoes', from: CUT.s5, to: CUT.s6, in: 'flash', mood: EVE, shadow: 12, hazeD: 0.012,
      T: [CUT.s5, 40.3, 41.2, 42.2, 43.3, CUT.s6],
      pos: [[2.4, 1.45, 2.4], [2.2, 1.0, 2.2], [1.9, 0.32, 0.9], [1.75, 0.3, 0.55], [1.9, 0.42, 0.8], [2.0, 0.55, 1.3]],
      look: [[0.4, 1.0, -2.3], [0.8, 0.6, -2.0], [0.6, 0.3, -1.6], [1.7, 0.35, -1.05], [1.3, 0.6, -1.4], [1.0, 0.85, -1.8]],
      fov: [34, 36, 38, 34, 40, 44], focus: [5.1, 4.6, 2.7, 1.6, 2.3, 3.2], K: [50, 50, 60, 70, 60, 54], band: 0.05 },
    { name: 'street, 1903: CANCELLED, plague, the official among tailless rats', from: CUT.s8, to: CUT.end, in: 'flash', mood: GRIM, shadow: 16, hazeD: 0.016,
      T: [CUT.s8, 57.4, 58.6, 59.6, 60.6, CUT.end],
      pos: [[0.9, 1.6, 1.7], [1.1, 1.65, 1.9], [-1.0, 2.0, 4.6], [-0.2, 2.2, 6.0], [0.7, 2.0, 5.4], [0.8, 1.9, 5.0]],
      look: [[2.5, 1.45, -2.9], [2.55, 1.5, -2.9], [-5.0, 1.5, -1.0], [0.2, 0.9, 0.2], [0.6, 0.75, 1.0], [0.65, 0.75, 1.0]],
      fov: [32, 32, 36, 38, 38, 38], focus: [4.8, 4.9, 6.4, 6.5, 4.6, 4.2], K: [50, 50, 46, 44, 44, 40], band: 0.05 },
  ];
  const labels = [
    ['NO TAIL', { at: () => { const p = eve[0].g.position; return [p.x, p.y + 0.45, p.z]; }, from: W.noTail, to: W.another - 0.05, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['ANOTHER', { at: () => { const p = eve[1].g.position; return [p.x, p.y + 0.45, p.z]; }, from: W.another, to: CUT.s6 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['REWARD CANCELLED', { at: [POSTER[0], POSTER[1] + 0.75, POSTER[2]], from: W.reward, to: 58.3, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['1903', { at: [-4.6, 3.7, -2.3], from: W.y1903, to: 59.7, size: 0.065 }],
    ['PLAGUE', { at: [-4.5, 3.05, -2.25], from: W.plague2, to: 59.7, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const late = t >= LATE;
      plague.visible = late;
      clerk.actor.g.visible = late;
      pas.actor.g.visible = late;
      brush.visible = late;
      stall.visible = !late;
      embers.g.visible = steam.g.visible = !late;
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}
