// 034 place: MARSHALL'S LAB, 1984 (not named: the self-test was not at Royal Perth Hospital). A bright lab with an island
// bench of culture dishes, an incubator and the beaker of broth. Three flights:
//   s1 (CUT.s1)  the hook: he drinks the brew and pats his stomach
//   s5 (CUT.s5)  1984: he makes himself the test; a colleague shows the first check (normal); he drinks
//   s6 (CUT.s6)  days later (a flash): hunched over the bench, holding his stomach
// Local space: floor y = 0, back wall z = BACK, cameras at +z. People stand behind the bench facing +z.
import * as THREE from 'three';
import { paint, matte, mapped, steel, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, lathe, pipe, F, TOP, TAU, seg, sm, lerp, FONT, MARSHALL, SCOPIST,
  roomShell, cityView, bench, beaker, reagent, petri, dishStack, testTubeRack, bunsen, washBottle, incubator, centrifuge,
  stool, plant, clipboard, calendar, poster, micrographTex, upright,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const LAB = {
  ...MOOD.ROOM, sunDir: dir(18, 52), sun: '#fff4e2', sunI: 2.5,
  top: '#c9d6dc', hor: '#eef0ea', gnd: '#6a6a66', glow: 0.6, disc: 0, envI: 1.05,
  haze: '#e4e6e0', hazeD: 0.006, charTint: '#fffaf0', charShadow: [0.78, 0.78, 0.84], bloom: 0.45, exposure: 0.8, sat: 1.12,
};
const BACK = -3.2;
const ISL = [0, -1.2]; // the island bench's centre (x, z)
const MAR = [0.05, 0, -1.98]; // where Marshall stands
const COL_IN = [-3.6, 0, -2.2], COL_AT = [-0.74, 0, -2.0]; // the colleague walks in from the left
const BREW = [0.32, TOP, -1.42]; // where the beaker stands on the bench
const SICK = [0.35, 0, -0.3]; // days later he leans on the front of the bench
const GRIP_POS = [0, -0.12, 0.03];
// the beaker's level: full; drunk in the hook; full again in 1984 (the same moment); drunk; empty
const PICK2 = W.first + 0.02, DRINK1 = [0.15, 1.6], DRINK2 = [PICK2 + 0.32, CUT.s6 - PICK2 - 0.34];
const level = (t) => {
  if (t < CUT.s2) return 1 - 0.92 * seg(t, DRINK1[0] + 0.35, DRINK1[0] + DRINK1[1] - 0.3);
  return 1 - 0.92 * seg(t, DRINK2[0] + 0.35, DRINK2[0] + DRINK2[1] - 0.25);
};

function fridge() {
  const g = new THREE.Group(), body = paint('#eeece4', { roughness: 0.3 });
  g.add(M(rbox(0.75, 1.85, 0.7, 0.03), body, { at: [0, 0.925, 0] }));
  g.add(M(rbox(0.72, 0.008, 0.01, 0.003), matte('#9a9a94', 0.5), { at: [0, 1.25, 0.352] }));
  for (const y of [0.7, 1.5]) g.add(M(rbox(0.03, 0.3, 0.04, 0.01), steel(0.2), { at: [0.3, y, 0.37] }));
  g.add(M(new THREE.PlaneGeometry(0.22, 0.12), mapped(signTex(['CULTURES', { t: 'KEEP SHUT', size: 0.5 }], { w: 256, h: 140, bg: '#f6e27a', border: '#2a2430' }), 0.6), { at: [-0.12, 1.55, 0.356], cast: false }));
  return g;
}
function sinkUnit() {
  const g = new THREE.Group();
  g.add(at(bench(1.3, 0.65, '#d8dcde', '#7a8a90'), 0, 0, 0));
  g.add(M(rbox(0.5, 0.14, 0.4, 0.02), steel(0.2), { at: [0, TOP - 0.05, 0] }), M(pipe([[0, TOP, -0.28], [0, TOP + 0.34, -0.28], [0, TOP + 0.34, -0.08]], 0.015, 8, 12), steel(0.2)));
  for (const x of [-0.08, 0.08]) g.add(M(rbox(0.04, 0.03, 0.04, 0.01), paint(x < 0 ? '#c44140' : '#1981a0'), { at: [x, TOP + 0.03, -0.28] }));
  g.add(at(washBottle(), 0.42, TOP, -0.05), at(beaker(0.1, 0.04, null, 0), -0.42, TOP, 0.05));
  return g;
}
function fumeHood() {
  const g = new THREE.Group(), body = paint('#d9dde0', { roughness: 0.35 });
  g.add(M(rbox(1.4, TOP, 0.8, 0.02), paint('#5f7f8c', { roughness: 0.4 }), { at: [0, TOP / 2, 0] }));
  g.add(M(rbox(1.4, 0.05, 0.8, 0.01), body, { at: [0, TOP, 0] }));
  g.add(M(rbox(1.4, 1.35, 0.06, 0.02), body, { at: [0, TOP + 0.7, -0.37] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.06, 1.35, 0.8, 0.01), body, { at: [s * 0.67, TOP + 0.7, 0] }));
  g.add(M(rbox(1.4, 0.32, 0.8, 0.02), body, { at: [0, TOP + 1.5, 0] }), M(cyl(0.12, 0.8, 16), steel(0.3), { at: [0, TOP + 2.05, -0.2] }));
  const sash = M(rbox(1.26, 0.7, 0.02, 0.01), glass('#cfeaf8', 0.3), { at: [0, TOP + 0.95, 0.38], cast: false });
  sash.renderOrder = 3;
  g.add(sash, M(rbox(1.0, 0.03, 0.06, 0.01), glow('#fff4dc', 2), { at: [0, TOP + 1.32, 0.1], cast: false }));
  g.add(at(reagent('ACETONE', '#e6eef0', { h: 0.22 }), -0.4, TOP, -0.1), at(reagent('ETHANOL', '#f0e6c0', { h: 0.2, band: '#1981a0' }), -0.15, TOP, -0.15), at(bunsen(), 0.3, TOP, 0));
  return g;
}

export function buildLab() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -4.6, x1: 4.6, back: BACK, front: 5.5, h: 3.1, wall: '#d4dccf', dado: '#8fb0a4', floor: '#cfd2c0', floor2: '#b9bea9', windows: [{ x: -2.4, w: 1.6, y0: 1.3, y1: 2.5 }, { x: 2.6, w: 1.6, y0: 1.3, y1: 2.5 }], view: cityView(5), seed: 4 });
  g.add(room.g);

  // ---- the island bench: the hero, the culture station ----
  g.add(at(bench(2.9, 0.85, '#34464e', '#d9d4c4'), ISL[0], 0, ISL[1]));
  const inc = incubator(3);
  g.add(at(inc, -1.4, TOP, ISL[1] - 0.12, 0.08));
  for (const [x, z, n, s] of [[-0.62, -0.98, 4, 11], [-0.92, -1.0, 3, 21], [0.62, -0.98, 2, 31], [0.86, -1.08, 5, 41]]) g.add(at(dishStack(n, s), x, TOP, z));
  const open = petri(51, { colonies: 16 });
  g.add(at(open, -0.08, TOP, -0.96));
  g.add(at(testTubeRack(6, 3), 1.02, TOP, -1.45, -0.1), at(bunsen(), 1.3, TOP, -1.1));
  g.add(at(reagent('BROTH', '#e9c98a', { h: 0.22, band: '#c9733a' }), 0.66, TOP, -1.52), at(reagent('SALINE', '#dff0f4', { h: 0.18, band: '#1981a0' }), 1.28, TOP, -1.5));
  // an inoculating loop and a spreader on a tray, a notebook and pen
  const tray = G(M(rbox(0.36, 0.02, 0.22, 0.006), steel(0.3), { at: [0, 0.01, 0] }), M(cyl(0.004, 0.22, 6), steel(0.2), { at: [0, 0.03, 0], rot: [0, 0, Math.PI / 2] }), M(new THREE.TorusGeometry(0.012, 0.002, 6, 12), steel(0.2), { at: [0.115, 0.03, 0], rot: [0, Math.PI / 2, 0] }), M(cyl(0.006, 0.08, 8), matte('#2a2a30', 0.6), { at: [-0.1, 0.03, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(at(tray, -0.32, TOP, -0.84, 0.2));
  const book = G(M(rbox(0.3, 0.02, 0.22, 0.004), paint('#2f5d8a', { roughness: 0.5 }), { at: [0, 0.01, 0] }), M(rbox(0.28, 0.004, 0.2, 0.002), matte('#f6f1e2', 0.8), { at: [0, 0.022, 0] }), M(cyl(0.005, 0.14, 8), paint('#c44140'), { at: [0.06, 0.03, 0.02], rot: [0, 0.6, Math.PI / 2] }));
  g.add(at(book, 1.2, TOP, -0.82, -0.25));
  // the brew: a beaker of cloudy broth
  const brew = beaker(0.22, 0.075, '#9a6a34', 0.8, { opacity: 1, cloudy: true });
  const liq = brew.userData.liquid, LIQ_H = 0.22 * 0.8;
  at(brew, ...BREW);
  g.add(brew);
  timed.push((t) => { const k = Math.max(0.04, level(t)); liq.scale.y = k; liq.position.y = (LIQ_H * k) / 2 + 0.004; });

  // ---- round the walls ----
  for (const [x, y] of [[0.1, 1.55], [0.1, 2.1]]) {
    g.add(M(rbox(1.9, 0.04, 0.3, 0.01), paint('#eef0f2'), { at: [x, y, BACK + 0.16] }));
    for (let i = 0; i < 8; i++) {
      const c = ['#2f5d8a', '#c44140', '#f0b83a', '#3f8a5a', '#8a5aa0', '#e2622c', '#1981a0', '#c9733a'][(i + Math.round(y * 3)) % 8];
      if (i % 3 === 1) g.add(M(rbox(0.08, 0.3, 0.22, 0.01), paint(c), { at: [x - 0.84 + i * 0.24, y + 0.17, BACK + 0.16] }));
      else g.add(at(reagent(null, c === '#f0b83a' ? '#f6d68a' : '#bfe0ee', { h: 0.2 + (i % 2) * 0.05, r: 0.045, amber: i % 4 === 0 }), x - 0.84 + i * 0.24, y + 0.02, BACK + 0.16));
    }
  }
  const clock = F.wallClock(0.2);
  room.wall(1.55, 2.62, clock);
  room.wall(-1.15, 1.95, calendar('JULY', '1984'), 0.02);
  room.wall(-0.85, 2.45, poster(0.5, 0.4, (c, w, h) => { c.drawImage(micrographTex().image, 0, 0, w, h); }), 0);
  room.wall(3.8, 1.75, poster(0.6, 0.8, (c, w, h) => {
    c.fillStyle = '#f3ecd8'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.font = `800 ${w * 0.1}px ${FONT}`; c.textAlign = 'center'; c.fillText('STOMACH', w / 2, h * 0.12);
    c.fillStyle = '#e48aa6'; c.beginPath(); c.ellipse(w * 0.5, h * 0.55, w * 0.3, h * 0.25, 0.5, 0, TAU); c.fill(); c.strokeStyle = '#a3322e'; c.lineWidth = 6; c.stroke();
    c.fillRect(w * 0.3, h * 0.2, w * 0.07, h * 0.18);
  }, '#5f6f74'), 0);
  g.add(at(fridge(), -4.05, 0, BACK + 0.5, 0.0));
  g.add(at(sinkUnit(), -2.6, 0, BACK + 0.45));
  g.add(at(fumeHood(), 3.6, 0, BACK + 0.5));
  g.add(at(bench(1.3, 0.65, '#d8dcde', '#7a8a90'), 1.9, 0, BACK + 0.4), at(centrifuge(), 1.65, TOP, BACK + 0.4, 0.1), at(incubator(9), 2.25, TOP, BACK + 0.38, -0.05));
  g.add(at(F.filingCabinet({ color: '#5f7f8c', seed: 6 }), 4.2, 0, -0.6, -Math.PI / 2));
  g.add(at(F.coatStand({ coat: '#f4f1ea', scarf: '#8fb3d9', hat: '#3d4a66' }), -4.15, 0, -0.7));
  g.add(at(stool(), -0.5, 0, -2.3), at(stool('#c44140'), 1.35, 0, -2.25), at(stool(), 2.4, 0, 0.8));
  g.add(at(plant(2, 1.1), 4.1, 0, 1.1), at(F.wasteBasket({ color: '#5f7f8c', seed: 4 }), -1.75, 0, -1.6));
  // a near bench at the front left, out of focus in the foreground
  g.add(at(bench(1.6, 0.7, '#34464e', '#d9d4c4'), -3.3, 0, 1.6, 0.25), at(dishStack(4, 61), -3.0, TOP, 1.55), at(beaker(0.13, 0.05, '#bfe0ee', 0.4), -3.55, TOP, 1.7), at(testTubeRack(5, 8), -3.3, TOP, 1.38, 0.3));
  g.add(at(F.paperStack({ w: 0.3, d: 0.4, h: 0.05, seed: 9 }), 3.4, TOP, BACK + 0.6, 0.2));

  // ---- the people ----
  const cast = makeCast(g);
  const mar = cast.add('marshall', makeStickman(MARSHALL), { at: MAR, yaw: 0, face: 'calm' });
  const col = cast.add('colleague', makeStickman(SCOPIST), { at: COL_IN, yaw: Math.PI / 2, face: 'calm' });
  const report = clipboard(['BIOPSY', 'NORMAL']);
  g.add(report);
  cast.attach(report, -10, col.actor.sockets.handR, { spin: upright(col.actor, [0.0, 0.17, 0.04], -0.25) });
  col.at(-10).carry({ hand: 'R', carry: [0.4, -0.3, 0.5] });

  const GRIP = { pos: GRIP_POS, spin: upright(mar.actor, GRIP_POS) };
  // flight s1, the hook: the beaker is in his hand; he drinks, lowers it, pats his stomach, a knowing look
  cast.attach(brew, -10, mar.actor.sockets.handR, GRIP);
  mar.at(-10).carry({ hand: 'R', carry: [0.35, -0.15, 0.6] });
  mar.at(DRINK1[0]).drink(brew, { hand: 'R', dur: DRINK1[1], grip: GRIP, tilt: -1.5 });
  mar.at(DRINK1[0] + DRINK1[1] - 0.05).carry({ hand: 'R', carry: [0.35, -0.02, 0.72] });
  mar.at(W.own - 0.2).reach(() => { const r = mar.rootAt(W.own); return [r.x + 0.06, 1.02, r.z + 0.27]; }, { hand: 'L', hold: 1.1 });
  mar.at(W.stomach + 0.2).face('smug').lookAt([0.6, 1.5, 3], { dur: 1.2 });
  // between the flights: the beaker back on the bench, full (the hook is the same moment as flight s5)
  cast.attach(brew, CUT.s2 + 0.1, null, { place: BREW, stage: g });
  mar.at(CUT.s2 + 0.1).carry({ hand: 'R', carry: [0.3, -0.45, 0.3], in: 0.01 }).face('think');

  // flight s5, 1984: "made himself the test" he taps his chest; the colleague walks in with the first check
  mar.at(CUT.s5).lookAt(() => [BREW[0], BREW[1] + 0.1, BREW[2]], { dur: W.himself - CUT.s5 - 0.2 });
  mar.at(W.himself - 0.15).reach(() => { const r = mar.rootAt(W.himself); return [r.x - 0.02, 1.15, r.z + 0.26]; }, { hand: 'L', hold: 0.8 }).lookAt([0.4, 1.5, 3.5], { dur: 1.0 }).face('calm');
  const T_COL = W.y1984 - 0.4;
  col.at(T_COL).walkTo(COL_AT, { speed: 1.6, yaw: 0.25 });
  col.at(W.his).carry({ hand: 'R', carry: [0.45, -0.15, 0.75] }).lookAt(mar, { dur: 1.2 });
  col.at(W.checked - 0.3).lookAt([0.2, 1.5, 3], { dur: 1.4 }).nod(2);
  mar.at(W.his + 0.1).lookAt(() => report, { dur: 0.9 }).face('happy');
  mar.at(PICK2).pickUp(brew, { hand: 'R', grip: GRIP, dur: 0.28 }).face('calm');
  mar.at(DRINK2[0]).drink(brew, { hand: 'R', dur: DRINK2[1], grip: GRIP, tilt: -1.5 });
  col.at(DRINK2[0] + 0.1).lookAt(mar, { dur: 2 }).face('worried');

  // flight s6, days later: the empty beaker on the bench; he holds his stomach, hunched and miserable
  cast.attach(brew, CUT.s6, null, { place: [0.55, TOP, -0.98], stage: g });
  mar.at(CUT.s6).stand({ at: SICK, yaw: 0.3 }).carry({ hand: 'R', carry: [0.3, -0.45, 0.3], in: 0.01 });
  mar.at(CUT.s6 + 0.05).clutchBelly(CUT.s7 - CUT.s6 + 0.5, { face: 'sad' });
  mar.at(W.sick - 0.3).says(0.5);

  const stars = glint([{ at: [BREW[0] + 0.05, BREW[1] + 0.16, BREW[2] + 0.06], size: 0.12, t0: W.y1984, dur: 0.35 }, { at: [-0.75, TOP + 0.55, ISL[1] + 0.2], size: 0.15, t0: CUT.s5 + 0.5, dur: 0.4 }]);
  g.add(stars.g);
  timed.push((t) => { stars.update(t); clock.userData.hands.m.rotation.z = -t * 0.6; clock.userData.hands.h.rotation.z = -t * 0.05 - (t >= CUT.s6 ? 1.7 : 0); });

  const shots = [
    // the hook: close on him drinking, a slow push in and round
    { name: 'lab: he drinks the bacteria', from: CUT.s1, to: CUT.s2, in: 'cut', mood: LAB, shadow: 7,
      T: [CUT.s1, 1.6, CUT.s2],
      pos: [[1.25, 2.3, 3.9], [0.9, 2.2, 3.4], [0.6, 2.1, 3.0]],
      look: [[0.12, 1.32, -1.85], [0.08, 1.34, -1.9], [0.06, 1.3, -1.9]],
      fov: [30, 29.5, 29], focusOn: [0.05, 1.35, -1.9], K: 55, band: 0.05 },
    // 1984: wide on the lab and the calendar, in to him and the colleague's report, close on the drink
    { name: 'lab, 1984: he makes himself the test', from: CUT.s5, to: CUT.s6, in: 'flash', mood: LAB, shadow: 10,
      T: [CUT.s5, W.test, W.checked + 0.1, CUT.s6],
      pos: [[-2.7, 2.45, 4.9], [-1.5, 2.0, 4.1], [-0.65, 1.8, 3.5], [0.45, 1.72, 3.0]],
      look: [[-0.75, 1.5, -2.2], [-0.4, 1.35, -1.9], [-0.45, 1.32, -1.95], [0.06, 1.32, -1.9]],
      fov: [34, 32, 31, 29], focusOn: [-0.3, 1.32, -1.95], K: 55, band: 0.05 },
    // days later: in front of the bench, a slow drift round him
    { name: 'lab: days later he feels sick', from: CUT.s6, to: CUT.s7, in: 'flash', mood: LAB, shadow: 9,
      T: [CUT.s6, CUT.s7],
      pos: [[-1.35, 1.55, 4.0], [-0.95, 1.5, 3.7]],
      look: [[SICK[0], 1.0, SICK[2]], [SICK[0], 0.98, SICK[2]]],
      fov: [31, 30], focusOn: [SICK[0], 1.1, SICK[2]], K: 55, band: 0.05 },
  ];
  const labels = [
    ['LIVING BACTERIA', { at: [0.1, 2.12, -1.7], from: W.living, to: CUT.s2 - 0.05, size: 0.05, icon: 'dot', rim: '#59c46a' }],
    ['1984', { at: [-1.15, 2.4, BACK + 0.1], from: W.y1984, to: W.checked - 0.4, size: 0.07, rim: '#f6c35a' }],
    ['NORMAL STOMACH', { at: [-0.35, 2.12, -1.8], from: W.checked, to: CUT.s6 - 0.05, size: 0.048, icon: 'tick', rim: '#49d67c' }],
    ['DAYS LATER', { at: [SICK[0] - 0.1, 2.15, SICK[2]], from: CUT.s6 + 0.08, to: CUT.s7 - 0.05, size: 0.055 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      col.actor.g.visible = t >= CUT.s5 && t < CUT.s6;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
