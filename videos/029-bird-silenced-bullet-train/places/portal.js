// 029 place: the TUNNEL and the village at its far end. A forested hill with the line running through it; houses,
// gardens and a lane crowd round the east portal. Two visits, one flight each:
//   flight 3 (CUT.s3)  1990s  the blunt test train rushes into the west portal; the camera flies up over the hill and
//                             down into the village; the air bursts out of the east portal with a BANG (shock ring,
//                             dust, rattling windows, flapping laundry, a camera shake); the resident covers her ears,
//                             the old man shakes his fist; "at higher speeds" a second, bigger boom
//   flight 6 (CUT.s6)  1997   the long-nosed train slides out of the same portal with only a soft puff (1997); the
//                             camera rides beside the nose (300 KM/H) to the lookout where Nakatsu and the colleague
//                             stand by the noise meter (NOISE STANDARD, needle in the green); the colleague stares at
//                             the beak as it passes
// Local space: the line along x at z = 0 (rail top RAILT), the hill round x = 0, the village and the lookout at +x on
// the near side (+z), where the cameras stand. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, scatter, tufts, pebbles, tree, poleLine, grassTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint, smoke } from '@kit/toy/fx.js';
import { makeCast, makeStickman, back } from '@kit/actor';
import { makeBulletTrain } from '../train.js';
import { track, masts, house, portal, tunnelHill, laundry, noiseMeter, clipboard, CLIP_GRIP, RAILT, LIMIT } from '../props.js';
import { RESIDENT, OLD_MAN, NAKATSU_SUIT, COLLEAGUE } from '../people.js';
import { paddyTex } from './mountains.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, -20, 24);
const SUN97 = sunAt(MOOD.GOLDEN, 10, 30);
const HILL = { w: 110, h: 36, d: 92 };
const PX = HILL.w / 2 + 2.2; // the portals at x = -PX and +PX, just outside the foot of the hill
const between = (t, a, b) => t >= a && t < b;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };

// ---- times ----
const V3 = 30; // the 1990s test train, toy speed
const IN3 = W.into + 0.15; // its nose enters the west portal
export const BANG = [W.bang, W.bigger]; // the booms (a sound is placed on each)
const OUT3 = BANG[0] + 0.55; // its nose comes out of the east portal, just after the boom
const v3 = (2 * PX) / (OUT3 - IN3); // speed inside (so it enters and leaves on its words)
const test1X = (t) => (t < IN3 ? -PX + V3 * (t - IN3) : t < OUT3 ? -PX + v3 * (t - IN3) : PX + V3 * (t - OUT3));
const V6 = 25; // 1997
const OUT6 = W.y1997 + 0.15; // the long nose comes out
const longX = (t) => PX + V6 * (t - OUT6);
const LX = 205; // the lookout
const STARE = W.stared; // the nose passes the colleague
export function buildPortal() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ---- ground: paddies west, gardens and lanes east, the line ----
  g.add(M(new THREE.PlaneGeometry(1000, 600), mapped(paddyTex(5, [1000 / 40, 600 / 40]), 0.9), { rot: [-Math.PI / 2, 0, 0], at: [100, -0.04, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(260, 70), mapped(grassTex(8, '#6f8a48', [70, 20]), 1), { rot: [-Math.PI / 2, 0, 0], at: [150, -0.02, 10], cast: false }));
  g.add(track(-400, 600, { seed: 3 }));
  g.add(masts(-380, 580, { step: 50, z: -3.6 }));
  // line-side fences (green mesh on posts) both sides, with a gap at the lookout
  const fenceM = new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#4f7a5a'; c.lineWidth = 3; for (let i = -64; i < 128; i += 12) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 64, h); c.stroke(); c.beginPath(); c.moveTo(i + 64, 0); c.lineTo(i, h); c.stroke(); } }, { repeat: [200, 1] }), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.6 });
  for (const s of [-1, 1]) {
    const x0 = PX + 4, x1 = 340;
    g.add(M(new THREE.PlaneGeometry(x1 - x0, 1.6), fenceM, { at: [(x0 + x1) / 2, 0.8, s * 5.2], cast: false }));
    g.add(scatter(cyl(0.05, 1.7, 6), steel(0.4), Math.floor((x1 - x0) / 3), (i, d) => d.position.set(x0 + i * 3, 0.85, s * 5.2)));
  }
  g.add(tufts([PX, 5.5, 240, 30], 9000, 6), tufts([PX, -30, 240, -5.5], 6000, 7), pebbles([PX, 2.0, 240, 2.6], 1600, 8), pebbles([PX, -2.6, 240, -2.0], 1600, 9));

  // ---- the hill with its two portals ----
  const keep = (x, y, z) => !(Math.abs(z) < 10 && y < 20);
  g.add(at(tunnelHill({ ...HILL, trees: 3000, seed: 31, size: 0.8, keep, full: true }), 0, -0.5, 0));
  g.add(at(portal({ name: 'KAMIYAMA TUNNEL', seed: 4 }), -PX, 0, 0, Math.PI));
  g.add(at(portal({ name: 'KAMIYAMA TUNNEL', seed: 5 }), PX, 0, 0, 0));
  // loose trees beside the east portal: they shake in the boom
  const shakers = [[PX + 3, -12, 7, 51], [PX + 3, 11.5, 7, 52], [PX + 12, -15, 6, 53], [PX + 16, -10, 7.5, 54]].map(([x, z, h, s]) => { const tr = tree(h, s); at(tr, x, 0, z); g.add(tr); return tr; });
  // far hills
  for (const [x, z, w, h, s] of [[-40, -190, 300, 80, 41], [260, -220, 320, 90, 42], [420, 40, 260, 80, 43], [120, 230, 300, 70, 44], [-260, 60, 220, 70, 45]]) g.add(at(tunnelHill({ w, h, d: w * 0.7, trees: 2600, seed: s, size: 0.9, full: true }), x, -2, z));

  // ---- the village by the east portal ----
  const houses = [];
  const H = (x, z, seed, ry, o) => { const h = house(seed, o); at(h, x, 0, z, ry); g.add(h); houses.push(h); return h; };
  H(64, 26, 61, Math.PI * 0.5 + 0.1, { storeys: 2 }); // the resident's house, side on to the line
  H(84, 27, 62, Math.PI, { storeys: 2 });
  H(104, 24, 63, Math.PI + 0.1);
  H(70, -15, 64, 0.05, { storeys: 2 });
  H(92, -17, 65, -0.1);
  H(118, -16, 66, 0.1, { storeys: 2 });
  H(140, 26, 67, Math.PI - 0.15);
  H(165, -18, 68, 0.0);
  H(190, -17, 69, 0.1, { storeys: 2 });
  H(214, -19, 70, -0.1);
  H(236, -16, 74, 0.05, { storeys: 2 });
  H(180, 26, 75, Math.PI);
  for (const [x, z, s] of [[150, -12, 81], [176, -11, 82], [200, -12, 83], [226, -11, 84], [168, 15, 85]]) g.add(at(tree(7, s), x, 0, z));
  // the resident's garden: laundry on a pole, a low block wall, a vegetable bed, a bicycle-less shed, a water can
  const wash = laundry(3.4, { seed: 4 });
  at(wash, 68.0, 2.1, 16.4, 0.6);
  g.add(wash);
  for (const k of [-1, 1]) g.add(M(cyl(0.04, 2.15, 8), steel(0.35), { at: [68.0 + k * 1.7 * Math.cos(0.6), 1.07, 16.4 - k * 1.7 * Math.sin(0.6)] }));
  const block = paint('#cfc6b4', { roughness: 0.7, clearcoat: 0.1 });
  g.add(M(rbox(0.25, 0.7, 12, 0.03), block, { at: [60.9, 0.35, 15.2] }));
  g.add(M(rbox(3.5, 0.3, 1.4, 0.05), matte('#5a3f2c', 0.95), { at: [74.6, 0.15, 16.4], rot: [0, 0.5, 0] }));
  g.add(scatter(new THREE.IcosahedronGeometry(0.22, 1), matte('#5f9a3c', 0.9), 18, (i, d) => { const a = (i % 9) * 0.36 - 1.45, b = Math.floor(i / 9) * 0.6 - 0.3; d.position.set(74.6 + a * Math.cos(0.5) + b * Math.sin(0.5), 0.42, 16.4 - a * Math.sin(0.5) + b * Math.cos(0.5)); }, { cast: true }));
  g.add(at(G(M(cyl(0.18, 0.3, 12, 0.15), paint('#2f9e5a', { roughness: 0.35 }), { at: [0, 0.15, 0] }), M(pipe([[0.12, 0.25, 0], [0.32, 0.38, 0], [0.42, 0.42, 0]], 0.025, 6, 8), paint('#2f9e5a'))), 71.4, 0, 13.6));
  g.add(at(G(M(rbox(1.4, 1.9, 1.2, 0.04), paint('#8a9aa8', { roughness: 0.45 }), { at: [0, 0.95, 0] }), M(rbox(1.6, 0.1, 1.4, 0.02), paint('#5a6a78'), { at: [0, 1.95, 0], rot: [0.1, 0, 0] })), 62.5, 0, 17.5, 0.3));
  for (const [x, z, c] of [[66.5, 11.0, '#b5633c'], [67.3, 10.6, '#c8312c'], [60.2, 10, '#b5633c']]) g.add(M(cyl(0.2, 0.36, 12, 0.15), paint(c), { at: [x, 0.18, z] }), M(new THREE.IcosahedronGeometry(0.3, 1), matte('#4f7a3c', 0.9), { at: [x, 0.55, z] }));
  // a lane with a vending machine, a post box, a mirror pole, a pole line
  g.add(M(new THREE.PlaneGeometry(200, 4), matte('#5e5a62', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [150, 0.005, 19], cast: false }));
  g.add(at(G(M(rbox(1.0, 1.85, 0.75, 0.04), paint('#c8312c', { roughness: 0.3 }), { at: [0, 0.93, 0] }), M(rbox(0.8, 1.0, 0.04, 0.02), glow('#fff4d6', 1.2), { at: [0, 1.25, 0.38], cast: false }), M(rbox(0.16, 0.3, 0.05, 0.02), steel(0.3), { at: [0.25, 0.5, 0.39] })), 94, 0, 17.4, Math.PI));
  g.add(at(G(M(cyl(0.22, 1.1, 14), paint('#d12a2a', { roughness: 0.3 }), { at: [0, 0.55, 0] }), M(new THREE.SphereGeometry(0.23, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), paint('#d12a2a', { roughness: 0.3 }), { at: [0, 1.1, 0] })), 100, 0, 17.4));
  g.add(at(G(M(cyl(0.05, 3, 8), paint('#f0b83a'), { at: [0, 1.5, 0] }), M(cyl(0.35, 0.06, 20), steel(0.1), { at: [0, 3.0, 0.08], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(0.36, 0.04, 8, 24), paint('#e0453a'), { at: [0, 3.0, 0.1] })), 106, 0, 17.6, Math.PI));
  g.add(poleLine([50, 0, 21.5], [250, 0, 21.5], 10, 8));

  // ---- the lookout (1997): a grassy bank by the line with the noise meter, a folding table, a sign ----
  const meter = noiseMeter();
  at(meter, LX - 1.9, 0, 6.8, 0.9);
  g.add(meter);
  const table = G(M(rbox(1.4, 0.05, 0.7, 0.01), paint('#e9e6de', { roughness: 0.4 }), { at: [0, 0.75, 0] }), ...[[-0.6, -0.28], [0.6, -0.28], [-0.6, 0.28], [0.6, 0.28]].map(([x, z]) => M(cyl(0.02, 0.75, 6), steel(0.3), { at: [x, 0.375, z] })),
    M(rbox(0.3, 0.06, 0.4, 0.01), paint('#2f6fb3', { roughness: 0.4 }), { at: [-0.3, 0.8, 0], rot: [0, 0.2, 0] }), M(cyl(0.06, 0.28, 12), paint('#c8312c'), { at: [0.4, 0.92, 0.1] }), M(rbox(0.55, 0.4, 0.4, 0.05), paint('#2f6fb3', { roughness: 0.4 }), { at: [0.3, 0.2, 0.4] }));
  g.add(at(table, LX - 3.8, 0, 11.0, 0.3));
  g.add(at(G(M(cyl(0.05, 1.6, 8), steel(0.3), { at: [-0.7, 0.8, 0] }), M(cyl(0.05, 1.6, 8), steel(0.3), { at: [0.7, 0.8, 0] }), M(new THREE.PlaneGeometry(1.7, 0.7), mapped(signTex(['NOISE TEST', { t: 'MEASURING POINT 3', size: 0.5 }], { w: 512, h: 210, bg: '#f4efe2', fg: '#1c2a4a', border: '#f07a2a' }), 0.5), { at: [0, 1.45, 0.03], cast: false })), LX - 6.5, 0, 9.6, 0.3));
  g.add(at(G(M(rbox(3.2, 0.06, 2.4, 0.02), paint('#f4f1e8', { roughness: 0.5 }), { at: [0, 2.3, 0] }), ...[[-1.5, -1.1], [1.5, -1.1], [-1.5, 1.1], [1.5, 1.1]].map(([x, z]) => M(cyl(0.03, 2.3, 6), steel(0.3), { at: [x, 1.15, z] }))), LX - 4.0, 0, 11.6, 0.3));
  g.add(at(tree(7, 71), LX + 14, 0, 16), at(tree(6, 72), LX - 16, 0, 15), at(house(73), LX + 26, 0, 24, Math.PI));

  // ---- trains ----
  const test1 = makeBulletTrain({ nose: 'blunt', cars: 3 });
  const longT = makeBulletTrain({ nose: 'long', cars: 8 });
  g.add(test1, longT);
  timed.push((t) => {
    const s3 = between(t, CUT.s3, CUT.s4), s6 = between(t, CUT.s6, CUT.s7);
    test1.visible = s3;
    if (s3) { const x = test1X(t); test1.position.set(x, RAILT, 0); test1.userData.roll(x); test1.userData.hideInside(-PX + 2.6 - x, PX - 2.6 - x); }
    longT.visible = s6;
    if (s6) { const x = longX(t); longT.position.set(x, RAILT, 0); longT.userData.roll(x); longT.userData.hideInside(-PX + 2.6 - x, PX - 2.6 - x); }
  });

  // ---- the boom: a shock ring and a blast of dust out of the east portal; the soft puff in 1997 ----
  const blast = puffs();
  g.add(blast.g);
  const rings = [];
  BANG.forEach((tb, i) => {
    const k = i ? 1.45 : 1;
    blast.burst(tb, [PX + 2.5, 4.5, 0], { count: 16, size: 3.2 * k, color: ['#efe9e0', '#b9b0a4'], life: 1.8, spread: 7 * k, rise: 0.8, drift: [6 * k, 0, 0], opacity: 0.75, seed: 80 + i });
    blast.burst(tb + 0.05, [PX + 6, 0.6, 0], { count: 14, size: 1.6 * k, color: '#c9b99a', life: 1.6, spread: 9 * k, rise: 0.3, drift: [4, 0, 0], opacity: 0.55, seed: 90 + i });
    blast.burst(tb + 0.04, [PX + 3, 9, 6], { count: 10, size: 0.45, color: ['#7fa644', '#5a8c3c'], life: 1.6, spread: 8 * k, rise: -1.2, drift: [3, 0, 2], opacity: 0.9, seed: 95 + i }); // leaves torn off
    for (let j = 0; j < 2; j++) {
      const m = M(new THREE.TorusGeometry(1, 0.025, 8, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff6e8').multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false, fog: false }), { at: [PX + 1, 4.6, 0], rot: [0, Math.PI / 2, 0], cast: false });
      g.add(m);
      rings.push({ m, t0: tb + j * 0.12, k });
    }
  });
  blast.burst(OUT6 - 0.05, [PX + 1.5, 3.5, 0], { count: 6, size: 1.4, color: '#f4f1ea', life: 1.2, spread: 2.0, rise: 0.4, drift: [2, 0, 0], opacity: 0.35, seed: 99 }); // 1997: a soft puff only
  const shakeAt = (t) => BANG.reduce((s, tb, i) => s + (t > tb ? (i ? 1.5 : 1) * Math.exp(-(t - tb) * 3.2) : 0), 0);
  timed.push((t) => {
    blast.update(t);
    for (const r of rings) {
      const a = t - r.t0, on = a > 0 && a < 0.9;
      r.m.visible = on;
      if (!on) continue;
      r.m.scale.setScalar(5 + a * 15 * r.k); // stays well short of the camera
      r.m.material.opacity = 0.55 * (1 - a / 0.9);
    }
    const s = shakeAt(t);
    shakers.forEach((tr, i) => { tr.rotation.z = 0.08 * s * Math.sin(t * 17 + i); tr.rotation.x = 0.05 * s * Math.sin(t * 13 + i * 2); });
    for (const h of houses) h.userData.panes.forEach((p, i) => { p.position.z = 0.03 + 0.03 * s * Math.sin(t * 60 + i * 1.7); p.rotation.y = 0.05 * s * Math.sin(t * 47 + i); });
    wash.userData.flap(t, Math.min(1.2, s * 0.9) * (between(t, CUT.s3, CUT.s4) ? 1 : 0));
    meter.userData.setLevel(0.18 + (t > OUT6 ? 0.32 * Math.exp(-Math.pow((t - (STARE - 0.3)) / 2.2, 2)) + 0.03 * Math.sin(t * 9) : 0));
    meter.visible = between(t, CUT.s6, CUT.s7);
  });

  // ---- people: the resident and the old man (both visits), Nakatsu and the colleague (1997) ----
  const res = cast.add('resident', makeStickman(RESIDENT), { at: [72.5, 0, 14.0], yaw: 0.95, face: 'calm' });
  const old = cast.add('old', makeStickman(OLD_MAN), { at: [69.5, 0, 9.8], yaw: 0.85, face: 'calm' });
  // 1990s: she tends the vegetable bed; the boom: she flinches and covers her ears; he shakes his fist
  res.at(CUT.s3 - 1).lookAt([74.4, 0.3, 16.0], { dur: BANG[0] - CUT.s3 + 1 });
  res.at(BANG[0] + 0.02).flinch(0.4);
  res.at(BANG[0] + 0.25).coverEars(W.complained - BANG[0] + 0.3);
  res.at(W.complained + 0.35).face('angry').says(0.9);
  res.at(BANG[1] - 0.05).coverEars(CUT.s4 - BANG[1] + 0.5, { face: 'shock' });
  old.at(BANG[0] + 0.1).gasp(0.8);
  old.at(W.people - 0.1).wave({ hand: 'R', dur: 1.7, high: 0.95 }).face('angry').says(1.3);
  old.at(BANG[1] + 0.05).flinch(0.7).face('shock');
  // 1997: she looks up from the plants at the train and smiles; he nods
  res.at(CUT.s6 - 0.5).lookAt([74.4, 0.3, 16.0], { dur: OUT6 - CUT.s6 + 0.3 }).face('calm');
  res.at(OUT6 + 0.1).lookAt([PX + 16, 3, 0], { dur: 3 }).face('happy');
  old.at(OUT6 + 0.2).lookAt([PX + 16, 3, 0], { dur: 2.5 }).face('happy').after(0.8).nod(2);
  const nak = cast.add('nakatsu', makeStickman(NAKATSU_SUIT), { at: [LX - 0.2, 0, 9.4], yaw: 0.9, face: 'calm' });
  const col = cast.add('colleague', makeStickman(COLLEAGUE), { at: [LX + 1.15, 0, 7.9], yaw: 0.85, face: 'calm' });
  const cb = clipboard('dB');
  g.add(cb);
  cast.attach(cb, -10, nak.actor.sockets.handR, CLIP_GRIP);
  nak.at(-10).carry({ hand: 'R', carry: [0.42, -0.32, 0.5] });
  nak.at(CUT.s6).lookAt(() => meter.userData.dial, { dur: W.standard - CUT.s6 + 0.2 });
  nak.at(W.standard - 0.1).point(() => meter.userData.dial, { hand: 'L', hold: 0.9 }).face('smug');
  nak.at(STARE - 0.3).lookAt(col, { dur: 1.8 }).nod(2);
  col.at(CUT.s6).lookAt([LX + 8, 1.7, 14], { dur: W.met - CUT.s6 });
  col.at(W.met).lookAt((t) => [Math.max(longX(t) - 4, LX - 60), 3, 0], { dur: STARE - 0.45 - W.met });
  col.at(STARE - 0.45).gasp(1.4).lookAt((t) => [Math.min(longX(t) + 4, LX + 9), 2.4, 4], { dur: 1.8 });

  // ---- glints, steam from a kettle-less chimney ----
  const stars = glint([{ at: (t) => [longX(t) - 7.5, RAILT + 3.4, 1.2], size: 1.6, t0: W.longNosed + 0.2 }, { at: (t) => [longX(t) - 6, RAILT + 3.5, 1.0], size: 1.4, t0: STARE - 0.05 }, { at: (t) => [test1X(t) - 3, RAILT + 3.3, 1.2], size: 1.2, t0: W.rushed - 0.2 }]);
  const chim = smoke({ at: [84, 7.6, 27], rate: 3, life: 4, rise: 1.0, drift: [0.4, 0.1], size: [0.4, 2.2], color: ['#d8d2d6', '#b9b3bf'], opacity: 0.25, seed: 7 });
  g.add(stars.g, chim.g);
  timed.push((t) => { stars.update(t); chim.update(t); });

  // ---- flights ----
  // at the start the aim stays on the test train's nose (then hands back to the path as it reaches the portal)
  const shake = (t, pos, look) => {
    const k = 1 - Math.min(1, Math.max(0, (t - (IN3 - 0.5)) / 0.7));
    if (k > 0 && t < CUT.s4) { const o = g.position, nx = o.x + test1X(t) + 2; look.x += (nx - look.x) * k; look.y += (o.y + 2.6 - look.y) * k; look.z += (o.z - look.z) * k; } // adjust works in world space
    const s = shakeAt(t); if (s > 0.01) { pos.y += 0.09 * s * Math.sin(t * 61); pos.x += 0.07 * s * Math.sin(t * 47 + 1); look.y += 0.05 * s * Math.sin(t * 53 + 2); } };
    const shots = [
    // ONE flight: the test train rushes into the west portal; up over the hill and down to the village; BANG; BANG
    { name: 'portal: a test train rushed into one; the air came out the far end with a bang', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: SUN, shadow: 30, adjust: shake,
      T: [CUT.s3, W.testTrain, IN3 + 0.1, IN3 + 0.37, IN3 + 0.71, BANG[0] - 0.84, BANG[0] - 0.43, BANG[0] - 0.12, W.complained, W.higher + 0.4, CUT.s4],
      pos: [[-100, 2.8, 16], [-93, 3.0, 15.5], [-76, 6, 20], [-82, 40, 78], [-34, 105, 84], [50, 38, 44], [79.5, 5.0, 22.5], [81.2, 2.3, 19.4], [80.6, 2.1, 18.9], [80.1, 2.15, 18.8], [79.6, 2.25, 18.9]],
      look: [[-118, 3, 0], [-82, 3, 0], [-PX, 4.5, 0], [-20, 10, 0], [70, 2, 8], [PX + 4, 5, 3], [62, 3.0, 5.0], [61, 2.4, 5.5], [61.5, 2.3, 6], [61, 2.5, 5.5], [60.5, 2.7, 5.0]],
      fov: [34, 34, 36, 38, 40, 38, 37, 36, 35, 36, 37], focus: [20, 14, 12, 80, 120, 40, 22, 9.6, 9.0, 9.0, 9.1], K: [60, 60, 50, 15, 10, 25, 50, 70, 70, 70, 70], band: 0.04, hazeD: 0.004 },
    // ONE flight: the long nose comes out quietly; ride beside it; ahead to the lookout; it passes; he stares
    { name: 'portal: 1997, the long nose; 300 km/h; the noise standard; he stared at that beak', from: CUT.s6, to: CUT.s7, in: 'flash', mood: SUN97, shadow: 30, hazeD: 0.005,
      T: [CUT.s6, OUT6 + 0.4, W.service, W.three, W.met, (W.met + W.standard) / 2, W.standard, STARE, CUT.s7],
      pos: [[80.6, 2.4, 18.8], [80.0, 2.6, 18.2], [88, 3.4, 15], [126, 3.6, 13], [180, 3.0, 14], [203, 3.0, 16.5], [LX + 8, 2.1, 13.6], [LX + 8.3, 2.0, 13.5], [LX + 8.5, 2.0, 13.4]],
      look: [[61, 4.0, 5.5], [60, 3.6, 2], [longX(W.service) - 4, 3, 0], [longX(W.three) - 3, 2.6, 0], [longX(W.met) + 2, 2.4, 0], [LX - 4, 2.0, 5.5], [LX + 0.4, 1.6, 8.4], [LX + 0.5, 1.6, 8.4], [LX + 0.6, 1.6, 8.5]],
      fov: [36, 36, 36, 34, 34, 33, 33, 33, 33], focus: [22, 22, 17, 15, 24, 14, 9.0, 8.9, 8.9], K: [60, 60, 40, 30, 40, 60, 70, 70, 70], band: 0.04 },
  ];
  const labels = [
    ['TUNNEL BOOM', { at: [PX + 6, 13, 0], from: BANG[0] + 0.05, to: W.complained, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['FASTER = LOUDER', { at: [PX + 6, 13, 0], from: W.higher, to: CUT.s4 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['1997', { at: [PX + 3, 13.5, 0], from: W.y1997, to: W.service + 0.2, size: 0.07 }],
    ['300 KM/H', { at: (t) => [longX(t) - 9, RAILT + 5.6, 0], from: W.three - 0.05, to: W.met - 0.2, size: 0.065 }],
    ['NOISE STANDARD', { at: [LX - 1.9, 2.6, 6.8], from: W.standard - 0.1, to: CUT.s7 - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const s6 = between(t, CUT.s6, CUT.s7);
      nak.actor.g.visible = col.actor.g.visible = s6;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
