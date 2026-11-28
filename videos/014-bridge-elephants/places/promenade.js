// 014 place: the PROMENADE of the Brooklyn Bridge on the night of 17 May 1884. Three visits, all the same night:
//   flight 1 (CUT.s1)  the hook: elephants come out of the Manhattan tower's arch toward us; Barnum waves them on
//   flight 5 (CUT.s5)  the parade: wide, the elephants, the camels, the crowds, Jumbo at the back, the held breath,
//                      nothing breaks, the circus banner, then up the suspenders to the main cable
//   flight 8 (CUT.s8)  the last line: up and away over the river, the whole lit tower and the parade on the deck
// The parade is one line on one path: where each animal is depends only on a story clock tau (flight 1 is earlier
// the same night). Bridge space = this place's space (bridge.js). Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow } from '@kit/toy/mat.js';
import { M, at, rbox, cyl } from '@kit/toy/parts.js';
import { MOOD, sunAt, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makeElephant } from '@kit/toy/animals.js';
import { makeCast, makeStickman } from '@kit/actor';
import { TX, PW, FW, ROAD, SHORE, LAND } from '../bridge.js';
import { riverSet, makeCamel, makePath, castCrowd, farCrowd, banner, BARNUM } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;

// a bright moonlit night: blue sky, a cool key from the moon, warm lamps, strong bloom
export const NIGHT = {
  ...MOOD.NIGHT, sunDir: dir(80, 36), sun: '#b4c4ee', sunI: 1.9,
  top: '#1c2d62', hor: '#536aa4', gnd: '#161c34', glow: 0.6, disc: 10, envI: 1.2,
  haze: '#2a3a66', hazeD: 0.0035, charTint: '#f6ead8', charShadow: [0.64, 0.64, 0.78], bloom: 0.95, exposure: 1.38, sat: 1.12,
};
const N1 = sunAt(NIGHT, 75, 34), N5 = sunAt(NIGHT, 60, 38), N8 = sunAt(NIGHT, 30, 40);

// ---- the parade ----
export const SPEED = 1.4;
const PATH = makePath([[-262, 0, 0], [-138, 0, 0], [-126, 0, -5.6], [-94, 0, -5.6], [-82, 0, 0], [82, 0, 0], [94, 0, 5.6], [126, 0, 5.6], [138, 0, 0], [262, 0, 0]]);
// distance along the path of Jumbo (the last animal) at story time tau; tau = t in flights 5 and 8
const PARADE_T = 34.8; // Jumbo reaches the place the flights were planned round at this story time
const sJ = (tau) => 186.5 + SPEED * (tau - PARADE_T);
const TAU1 = -73.78; // flight 1 happens earlier: tau = t + TAU1 (the head of the line is coming out of the arch)
const tauOf = (t) => (t < CUT.s2 ? t + TAU1 : t);
// the line, front to back: 21 elephants, 17 camels, then Jumbo
const EL_GAP = 3.6, CA_GAP = 2.9;
const OFF = [];
const BACK_GAP = 11; // Jumbo walks on his own, a gap behind the last camel
for (let k = 0; k < 21; k++) OFF.push({ kind: 'el', k, off: BACK_GAP + 127.6 - EL_GAP * k });
for (let j = 0; j < 17; j++) OFF.push({ kind: 'ca', k: j, off: BACK_GAP + 127.6 - EL_GAP * 20 - 4.2 - CA_GAP * j });
OFF.push({ kind: 'jumbo', k: 0, off: 0 });
const posOf = (i, t) => PATH.at(sJ(tauOf(t)) + OFF[i].off);
const JUMBO = OFF.length - 1;
const BLANKETS = ['#b8323a', '#2f4f8a', '#c98a2a', '#6a3a7a', '#2f6a4e'];

export function buildPromenade() {
  const g = new THREE.Group();
  const timed = [];
  const set = riverSet({ seed: 5, night: true, flags: false });
  g.add(set.g);

  // ---- the animals ----
  const animals = OFF.map((o, i) => {
    let a;
    if (o.kind === 'el') a = makeElephant({ size: 2.45 + ((o.k * 7) % 5) * 0.06, seed: o.k + 2, blanket: o.k % 2 === 0 ? BLANKETS[(o.k / 2) % BLANKETS.length] : null, cap: o.k % 4 === 0, skin: ['#8f8994', '#958d96', '#8a8590', '#9a9198'][o.k % 4] });
    else if (o.kind === 'ca') a = makeCamel({ size: 1.85 + (o.k % 3) * 0.06, humps: o.k % 3 === 1 ? 2 : 1, seed: o.k + 1, color: ['#c9a06a', '#b98e5a', '#d4ad78'][o.k % 3], blanket: o.k % 3 === 0 ? '#b8323a' : null });
    else a = makeElephant({ size: 3.3, ears: 'big', seed: 9, blanket: '#9a1f2c', trim: '#f6c35a', skin: '#8a838c', tuskLen: 1.1 });
    g.add(a.g);
    return a;
  });
  // Jumbo lifts his trunk as he steps onto the span, and again when nothing breaks
  const jumboTrunk = (t) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (t - (W.jumbo - 0.35)) / 1.6)))) + Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (t - W.broke) / 1.5))));
  timed.push((t) => {
    animals.forEach((a, i) => {
      const s = sJ(tauOf(t)) + OFF[i].off;
      const p = PATH.at(s);
      a.g.position.copy(p.pos);
      a.g.rotation.set(0, p.yaw, 0);
      const trunk = i === JUMBO ? jumboTrunk(t) : i === 0 && t < CUT.s2 ? Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.9) / 1.8)))) : 0;
      a.pose({ walk: 1, phase: s / a.stride + i * 0.37, t, trunk });
    });
  });

  // ---- the circus banner across the promenade (between the lamp posts at x = -66) ----
  const BX = -66;
  const ban = banner(["P. T. BARNUM'S", 'GREATEST SHOW ON EARTH'], 5.8, 1.15);
  ban.position.set(BX, 5.05, 0);
  ban.rotation.y = Math.PI / 2;
  g.add(ban);
  for (const z of [-PW + 0.25, PW - 0.25]) g.add(M(cyl(0.06, 6.0, 8), paint('#3c4a48', { roughness: 0.5 }), { at: [BX, 3.0, z] }));
  g.add(M(cyl(0.025, 6.6, 6), matte('#2a2430', 0.6), { at: [BX, 5.65, 0], rot: [Math.PI / 2, 0, 0] }));

  // ---- the people: Barnum, and the crowd along the railings ----
  const cast = makeCast(g);
  // flight 1: Barnum by the arch platform, waving the elephants on; flight 5: by the railing as Jumbo passes
  const b1 = cast.add('barnum1', makeStickman(BARNUM), { at: [-82.0, -0.035, 1.0], yaw: 1.3, face: 'happy' });
  b1.at(0.05).lookAt([-90, 2.4, -3.5], { dur: 1.0 }).wave({ hand: 'L', dur: 1.6 });
  b1.at(1.15).lookAt([-76.8, 1.3, 2.2], { dur: 2.9 }).face('smug');
  b1.at(W.prove - 0.15).point([-70, 14, 4.2], { hand: 'R', hold: 1.2 });
  b1.at(0.4).says(1.4);
  const b5 = cast.add('barnum5', makeStickman(BARNUM), { at: [-74.6, -0.035, -2.6], yaw: 0.9, face: 'happy' });
  const jumboHead = (t) => { const p = posOf(JUMBO, t); return [p.pos.x + Math.sin(p.yaw) * 2.2, 3.4, p.pos.z + Math.cos(p.yaw) * 2.2]; };
  b5.at(CUT.s5).lookAt(jumboHead);
  b5.at(W.giant - 0.6).point(jumboHead, { hand: 'R', hold: 1.6 }).face('smug');
  b5.at(W.held - 0.1).gasp(1.0);
  b5.at(W.broke + 0.1).cheer(1.4);
  b5.at(W.advertising - 0.1).wave({ hand: 'R', dur: 1.4 });

  // the crowd: three rows on the arch platform (flight 1) and two along the main railings (flight 5)
  const spots = [];
  for (let x = -103; x <= -86; x += 1.35) for (const s of [-1, 1]) spots.push([x + (s > 0 ? 0.6 : 0), -0.035, s * (FW - 0.55), s > 0 ? Math.PI - 0.65 : 0.65]);
  const n1 = spots.length;
  for (let x = -82; x <= -56; x += 1.3) for (const s of [-1, 1]) { if (Math.abs(x - BX) < 0.7 || (s < 0 && Math.abs(x + 74.6) < 1.0) || (s > 0 && x > -71.5 && x < -65.9)) continue; spots.push([x + (s > 0 ? 0.65 : 0), -0.035, s * (PW - 0.45), s > 0 ? Math.PI - 0.6 : 0.6]); }
  const crowd = castCrowd(cast, 'p', spots, { seed: 3 });
  const hash = (i, k) => { const x = Math.sin(i * 91.7 + k * 13.3) * 43758.5; return x - Math.floor(x); };
  crowd.forEach((r, i) => {
    // flight 1: they cheer and wave as the elephants come out of the arch
    if (i < n1) {
      const t0 = 0.2 + hash(i, 1) * 2.4;
      if (hash(i, 2) > 0.5) r.at(t0).cheer(1.1 + hash(i, 3)); else r.at(t0).wave({ hand: hash(i, 4) > 0.5 ? 'R' : 'L', dur: 1.4 });
      r.at(0).face(hash(i, 5) > 0.4 ? 'happy' : 'calm');
      return;
    }
    // flight 5: watching, cheering for the elephants, holding their breath for Jumbo, cheering when nothing breaks
    r.at(CUT.s5).face('happy');
    if (hash(i, 6) > 0.35) r.at(W.thousands - 0.3 + hash(i, 7) * 0.6).cheer(1.0 + hash(i, 8) * 0.6);
    else r.at(W.watched - 0.2 + hash(i, 7) * 0.5).wave({ hand: hash(i, 9) > 0.5 ? 'R' : 'L', dur: 1.3 });
    r.at(W.held - 0.15 + hash(i, 10) * 0.3).lookAt(jumboHead, { dur: 1.5 }).face('worried');
    if (hash(i, 11) > 0.45) r.at(W.held + hash(i, 12) * 0.3).gasp(1.1);
    r.at(W.broke + 0.05 + hash(i, 13) * 0.35).cheer(1.3 + hash(i, 14) * 0.5).face('happy');
    if (hash(i, 15) > 0.6) r.at(W.advertising + hash(i, 16)).wave({ hand: 'L', dur: 1.2 });
    r.at(CUT.s8 + hash(i, 17) * 0.8).cheer(1.4);
  });

  // ---- the far crowds: on the promenade beyond, on both roadways below, on the quays ----
  const far = [], fr = (i, k) => hash(i + 500, k);
  for (let x = -54; x <= 60; x += 0.9) for (const s of [-1, 1]) far.push([x + fr(x, 1) * 0.4, 0, s * (PW - 0.5 - fr(x, s) * 0.5), s > 0 ? Math.PI - 0.6 : 0.6]);
  for (let i = 0; i < 520; i++) { const s = i % 2 ? 1 : -1; far.push([-100 + fr(i, 3) * 160, ROAD, s * (5.2 + fr(i, 4) * 7), s > 0 ? Math.PI - 0.6 : 0.6]); }
  for (let i = 0; i < 700; i++) { const s = i % 2 ? 1 : -1, side = fr(i, 5) > 0.5 ? 1 : -1; far.push([side * (SHORE + 2 + fr(i, 6) * 14), LAND, s * (24 + fr(i, 7) * 90), side > 0 ? -Math.PI / 2 : Math.PI / 2]); }
  g.add(farCrowd(far, { seed: 11 }));

  // glints on the brass cable bands and the lamp caps
  const stars = glint([
    { at: [-62.4, 13.6, 4.2], size: 0.9, t0: W.really + 0.2 }, { at: [-58.8, 12.2, 4.2], size: 0.6, t0: W.really + 1.0 },
    { at: [-90, 4.6, -8], size: 0.6, t0: 1.0 }, { at: [-66, 4.6, -3.2], size: 0.5, t0: W.advertising + 0.3 },
  ]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  // ---- cameras ----
  const lead = (t) => posOf(0, t).pos;
  const shots = [
    // ONE flight: the head of the line comes out of the tower's arch toward us, Barnum beside it
    { name: 'promenade: he marched 21 elephants across the Brooklyn Bridge', from: CUT.s1, to: CUT.s2, in: 'cut', mood: N1, shadow: 22, hazeD: 0.0035,
      T: [CUT.s1, 1.4, 2.6, CUT.s2],
      pos: [[-77.2, 1.15, 2.3], [-76.9, 1.25, 2.3], [-76.6, 1.35, 2.25], [-76.3, 1.45, 2.2]],
      look: [[-86.4, 2.3, -1.0], [-86.3, 2.4, -0.95], [-86.2, 2.5, -0.9], [-86.1, 2.6, -0.85]],
      fov: [38, 37.5, 37, 36.5], focusOn: [-82.0, 1.2, 1.0], K: 60, band: 0.03 },
    // ONE flight: the parade from above, down to the elephants and camels, along to Jumbo, then up to the cable
    { name: 'promenade: 21 elephants, 17 camels, thousands watched, Jumbo, nothing broke', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: N5, shadow: 30, hazeD: 0.0035,
      T: [CUT.s5, W.twentyOne - 0.05, W.manhattan - 0.3, W.watched, W.jumbo + 0.05, W.held - 0.3, W.broke + 0.05, W.advertising + 0.4, W.really + 0.3, CUT.s6],
      pos: [[12, 21, 3.2], [-4, 5.6, 0.4], [-38, 4.8, 0.3], [-54, 4.2, 0.2], [-66.6, 2.9, 1.9], [-62.0, 3.9, 1.8], [-66.8, 1.2, 2.0], [-52.5, 3.9, 1.2], [-50, 9.5, 1.2], [-48, 14, 0.6]],
      look: [[-24, 3, 0], [-24, 2.2, 0], [-62, 1.7, -0.3], [-75, 1.6, -0.5], [-78.5, 2.5, -0.3], [-75.0, 2.1, -1.7], [-74.2, 1.25, -0.2], [-66, 4.0, 0], [-80, 14, 1.5], [-100, 22, 2]],
      fov: [34, 36, 36, 36, 37, 45, 40, 36, 38, 38], focus: [48, 6, 9, 22, 11.9, 8.0, 7.6, 13.6, 30, 52], K: [40, 35, 40, 60, 70, 75, 75, 70, 50, 40], band: 0.04 },
    // ONE flight: up and away over the river; the whole lit tower and the line on the deck
    { name: 'promenade: the bridge was never the danger, the panic was', from: CUT.s8, to: CUT.end, in: 'cut', mood: N8, shadow: 40, hazeD: 0.003,
      T: [CUT.s8, (CUT.s8 + CUT.end) / 2, CUT.end],
      // a pure pull-back: the aim stays on the tower and the deck, the camera backs away along one line (aim + k * u)
      pos: [[-88, 24, 33], [-66, 30, 66], [-44, 36, 98]],
      look: [[-110, 18, 0], [-110, 18, 0], [-110, 18, 0]],
      fov: [38, 38, 38], focus: [40, 80, 120], K: 30, band: 0.03 },
  ];

  const above = (i, y, dz = 0) => (t) => { const p = posOf(i, t).pos; return [p.x, y, p.z + dz]; };
  const labels = [
    ['21 ELEPHANTS', { at: (t) => { const p = lead(t); return [p.x - 1.5, 4.6, p.z]; }, from: W.elephants, to: CUT.s2 - 0.05, size: 0.06 }],
    ['MAY 17, 1884', { at: [-22, 8, 0], from: W.may17 - 0.1, to: W.twentyOne - 0.1, size: 0.065, rim: '#ffd27a' }],
    ['21 ELEPHANTS', { at: above(20, 7.6, -1.6), from: W.twentyOne, to: W.seventeen - 0.15, size: 0.06 }],
    ['17 CAMELS', { at: above(26, 5.6), from: W.seventeen, to: W.manhattan - 0.25, size: 0.06 }],
    ['FROM MANHATTAN', { at: [-98, 10.5, -1], from: W.manhattan - 0.2, to: W.watched, size: 0.05 }],
    ['JUMBO', { at: above(JUMBO, 5.0), from: W.jumbo, to: W.held - 0.1, size: 0.075, rim: '#ffd27a' }],
    ['NOTHING BROKE', { at: (t) => { const p = posOf(JUMBO, t).pos; return [p.x + 2.4, 0.5, 0.8]; }, from: W.broke - 0.05, to: W.advertising + 0.6, size: 0.055, icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const f1 = t < CUT.s2, f5 = t >= CUT.s5 && t < CUT.s6, f8 = t >= CUT.s8;
      b1.actor.g.visible = f1;
      b5.actor.g.visible = f5;
      crowd.forEach((r, i) => { r.actor.g.visible = i < n1 ? f1 : f5 || f8; });
      for (const f of timed) f(t);
      set.update(t);
      cast.update(t);
    },
  };
}
