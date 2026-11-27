// 037 place: THE COUNTRY ON THE EAST SIDE, from dusk to night: a test clearing, the forest, the lit border strip.
// Three flights:
//   s3 (CUT.s3)  dusk, the test clearing: the first balloon (plain cotton) fills, then slumps over: it can't lift them
//   s5 (CUT.s5)  night, July 1979: the Strelzyks fly; the balloon comes down short of the lit border; they walk home
//   s7 (CUT.s7)  night, September: all eight aboard the bigger balloon; it lifts off and flies over the border
// Nothing shows WHY the July balloon came down (the sources disagree); it just comes down, burner still firing.
// Local space: ground y = 0. The border runs along z at x = BX (east of it: x < BX). Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, tufts, pebbles, tree, grassTex, scatter, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir, sunAt } from '@kit/toy/env.js';
import { puffs, starField, glint } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
const makeVehicle = () => makeCar({ color: '#9fb8b0', roof: '#e9e4d8' });
import { makeCast, makeStickman } from '@kit/actor';
import {
  TAU, seg, sm, lerp, PETER, DORIS, FRANK, ANDREAS, GUNTER, PETRA, PETER_W, ANDI, GUARD, PLAT,
  makeBalloon, pulse, watchtower, borderFence, searchBeam, bush,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;

// a bright moonlit night (blue sky, cool key, strong bloom); the balloons' burners do the rest
export const NIGHT = {
  ...MOOD.NIGHT, sunDir: dir(40, 38), sun: '#b4c4ee', sunI: 2.0,
  top: '#1c2d62', hor: '#566ea8', gnd: '#161c34', glow: 0.6, disc: 10, envI: 1.25,
  haze: '#2a3a66', hazeD: 0.004, charTint: '#f6ead8', charShadow: [0.64, 0.64, 0.8], bloom: 0.95, exposure: 1.5, sat: 1.12,
};
export const DUSKY = { ...MOOD.DUSK, sunI: 2.2, exposure: 1.12, envI: 0.95, hazeD: 0.006, charTint: '#ffe0c0', sat: 1.08 };
const BX = 285; // the border
const TEST = [0, 0, 0]; // the test clearing
const SEPT = [150, 0, 80]; // the launch clearing in September

// ---- the balloons' paths (pure) ----
// July: aloft at the start of the flight, comes down gently and lands short of the border
const J0 = CUT.s5, JL = W.landed;
const julyAt = (t) => {
  const u = seg(t, J0, JL);
  return [196 + 61.6 * (1 - (1 - u) * (1 - u)), 26 * (1 - sm(seg(t, J0 + 0.15, JL))), 0];
};
const JLAND = julyAt(JL + 1);
// September: stands in the clearing, lifts off on "warning", climbs and drifts east over the border
const LIFT = W.warning - 0.3;
const septAt = (t) => {
  const tt = Math.max(0, t - LIFT), k = Math.min(tt, 6.4);
  return [SEPT[0] + 160 * (k / 6.4) ** 2 + (tt > 6.4 ? 50 * (tt - 6.4) : 0), 55 * sm(tt / 6.4) + (tt > 6.4 ? 2 * (tt - 6.4) : 0), SEPT[2]];
};
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// trees on flat ground, as one or two instanced meshes (a forest seen from above or from inside a clearing)
function forest(area, n, seed, keep, size = 1) {
  const r = rng(seed), [x0, z0, x1, z1] = area, g = new THREE.Group();
  const greens = ['#2f5a32', '#3a6a3a', '#24502c', '#4c7a3c', '#2a4a30', '#3f6a34'];
  const cone = new THREE.ConeGeometry(1, 2.6, 7); cone.translate(0, 1.3, 0);
  const pts = [];
  for (let i = 0; i < n * 3 && pts.length < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (!keep || keep(x, z)) pts.push([x, z, r(), r()]); }
  const tm = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, flatShading: true });
  g.add(scatter(cone, tm, pts.length, (i, d) => {
    const [x, z, a, b] = pts[i], s = (1.3 + a * 1.2) * size;
    d.position.set(x, 0, z); d.rotation.y = b * 6; d.scale.set(s * 0.9, s * (1.5 + b * 0.6), s * 0.9);
  }, { cast: false, colors: greens }));
  return g;
}
function lantern() {
  return G(M(rbox(0.16, 0.04, 0.16, 0.01), paint('#c8362e'), { at: [0, 0.02, 0] }), M(cyl(0.06, 0.16, 12), glow('#ffd28a', 3.5), { at: [0, 0.13, 0], cast: false }), M(rbox(0.16, 0.03, 0.16, 0.01), paint('#c8362e'), { at: [0, 0.23, 0] }), M(new THREE.TorusGeometry(0.06, 0.008, 6, 14), steel(0.3), { at: [0, 0.3, 0] }));
}
function logPile(seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  for (let i = 0; i < 7; i++) g.add(M(cyl(0.16 + r() * 0.06, 2.4 + r(), 10), matte(['#6b5140', '#7a5a44', '#5a4434'][i % 3], 0.9), { at: [(i % 4) * 0.36 - 0.54 + (i >= 4 ? 0.18 : 0), 0.18 + (i >= 4 ? 0.3 : 0), 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
function lampPost(h = 5) {
  return G(M(cyl(0.07, h, 8, 0.05), matte('#8a8680', 0.9), { at: [0, h / 2, 0] }), M(rbox(0.6, 0.12, 0.25, 0.02), matte('#4a4e48', 0.7), { at: [-0.25, h, 0] }), M(rbox(0.5, 0.04, 0.2, 0.01), glow('#ffe0a0', 5), { at: [-0.25, h - 0.07, 0], cast: false }));
}

export function buildNight() {
  const g = new THREE.Group(), timed = [];
  // ---- ground: dark meadow, forests, the lit border strip ----
  g.add(M(new THREE.PlaneGeometry(3000, 3000), mapped(grassTex(5, '#4a6a44', [600, 600]), 1), { rot: [-Math.PI / 2, 0, 0], at: [150, -0.02, 0], cast: false }));
  const clear = (x, z) => Math.hypot(x - TEST[0], z - TEST[2]) > 17 && Math.hypot(x - SEPT[0], z - SEPT[2]) > 18 && Math.abs(x - BX) > 16 && !(x > 180 && x < BX && Math.abs(z) < 26);
  g.add(forest([-200, -260, 600, 260], 14000, 3, clear));
  // the strip: raked sand, a patrol road of slabs, two fences, lamps that light it all night
  const sand = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b9ad96'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,80,60,0.35)'; c.lineWidth = 3; for (let x = 4; x < w; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }, { repeat: [3, 120] });
  g.add(M(new THREE.PlaneGeometry(8, 1200), mapped(sand, 0.95, { emissive: '#5a5040', emissiveIntensity: 1.0 }), { rot: [-Math.PI / 2, 0, 0], at: [BX - 4, 0.01, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(3, 1200), matte('#8a8884', 0.8, { emissive: '#22221e', emissiveIntensity: 0.5 }), { rot: [-Math.PI / 2, 0, 0], at: [BX - 10, 0.012, 0], cast: false }));
  for (const x of [BX - 12.5, BX]) { const f = borderFence(-600, 600); f.rotation.y = Math.PI / 2; f.position.x = x; g.add(f); }
  for (let z = -300; z <= 300; z += 22) g.add(at(lampPost(5), BX - 13.4, 0, z, Math.PI));
  const tower = watchtower(9, { lit: true });
  at(tower, BX - 8, 0, 36, -Math.PI / 2);
  g.add(tower);
  const beam = searchBeam(110, 6, '#e8f0ff', 0.03);
  tower.userData.lampHead.add(beam);
  g.add(at(watchtower(9, { lit: true }), BX - 8, 0, -120, -Math.PI / 2));
  const sign = M(new THREE.PlaneGeometry(1.6, 0.9), mapped(signTex(['HALT!', 'STAATSGRENZE'], { w: 512, h: 288, bg: '#f1ece0', fg: '#b5241c', border: '#b5241c' }), 0.6), { at: [BX - 16.5, 1.6, 12], rot: [0, -Math.PI / 2, 0] });
  g.add(sign, M(cyl(0.05, 1.6, 6), matte('#e9e4d8', 0.6), { at: [BX - 16.45, 0.8, 12] }));
  // the West beyond: dark fields and a far village with a few lights
  for (let i = 0; i < 14; i++) g.add(M(rbox(6, 3 + (i % 3), 5, 0.1), matte('#2a2e3e', 0.9), { at: [BX + 160 + (i % 5) * 9, 1.5, -40 + i * 7] }), M(rbox(0.6, 0.5, 0.05, 0.01), glow('#ffcf7a', 2), { at: [BX + 157 + (i % 5) * 9, 2.2, -40 + i * 7 + 2.6], cast: false }));

  // ---- the test clearing (dusk) ----
  for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU + (i % 3) * 0.07, d = 18 + (i % 4) * 3; g.add(at(tree(7 + (i % 3) * 2, i + 3, ['#3f6a38', '#4c7a3c', '#5d7a44']), TEST[0] + Math.cos(a) * d, 0, TEST[2] + Math.sin(a) * d)); }
  g.add(tufts([-14, -12, 14, 14], 4200, 4), pebbles([-8, 2, 8, 9], 900, 6));
  g.add(at(makeVehicle(), -6.5, 0, -4.5, 0.6), at(logPile(2), 7.5, 0, -6, 0.4), at(crate(0.6, 4), 3.4, 0, 2.4, 0.3), at(crate(0.5, 6), 3.6, 0.6, 2.35, -0.2));
  g.add(at(lantern(), 2.2, 0, 3.2), at(lantern(), -2.8, 0, 2.6));
  for (const [x, z, c] of [[4.6, 1.2, '#c8362e'], [5.0, 1.5, '#d8d2c2']]) g.add(M(new THREE.CylinderGeometry(0.15, 0.15, 0.68, 18), paint(c), { at: [x, 0.34, z] }));
  g.add(M(new THREE.TorusGeometry(0.35, 0.05, 6, 20), matte('#e8dcc2', 0.9), { at: [-3.4, 0.05, 1.4], rot: [Math.PI / 2, 0, 0] })); // a coil of rope
  const first = makeBalloon({ R: 3.6, H: 10, plain: true, seed: 2 });
  at(first.g, ...TEST);
  g.add(first.g);
  const FAIL = W.couldnt;
  timed.push((t) => {
    if (t > CUT.s4 + 0.5) return;
    const fill = 0.5 + 0.38 * sm(seg(t, CUT.s3, W.balloon2)) - 0.45 * sm(seg(t, FAIL, FAIL + 0.6));
    const fall = sm(seg(t, FAIL, FAIL + 0.75));
    first.setShape({ fill, bend: 1.75 * fall, dir: -Math.PI / 2 + 0.5, sag: 0.25 * fall, ground: 0, wob: 1 - fall, flat: 0.95 * fall, drop: 0.7 * fall });
    first.setBurn(pulse(t, { every: 1.4, on: 0.9, from: CUT.s3 - 1, to: FAIL + 0.5 }), t);
  });

  // ---- July: the Strelzyks' flight ----
  const july = makeBalloon({ R: 3.9, H: 11, seed: 5 });
  g.add(july.g);
  for (let i = 0; i < 16; i++) g.add(at(bush(1.2 + (i % 3) * 0.4, i + 40), JLAND[0] - 34 + i * 3.1 + (i % 3), 0, -7 - (i % 4) * 2.6));
  g.add(tufts([JLAND[0] - 26, -20, BX - 14, 22], 6000, 9));
  timed.push((t) => {
    if (t < CUT.s5 - 0.5 || t > CUT.s6 + 0.5) return;
    july.g.position.set(...julyAt(t));
    july.g.rotation.z = 0.05 * Math.sin(t * 0.9) * (1 - seg(t, JL - 0.5, JL));
    const down = sm(seg(t, W.landed + 0.6, CUT.s6 + 0.3)); // it is let go after they step off
    july.setShape({ fill: 1 - 0.45 * down, bend: 1.3 * down, dir: -Math.PI / 2 + 0.4, sag: 0.2 * down, ground: 0, flat: 0.7 * down, drop: 0.6 * down });
    july.setBurn(pulse(t, { every: 1.6, on: 1.05, phase: 0.4, to: W.landed + 0.4 }), t);
  });

  // ---- September: the bigger balloon ----
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU + (i % 2) * 0.1, d = 19 + (i % 4) * 3; g.add(at(tree(8 + (i % 3) * 2, i + 70, ['#2f5a32', '#3a6a3a', '#4c7a3c']), SEPT[0] + Math.cos(a) * d, 0, SEPT[2] + Math.sin(a) * d)); }
  g.add(tufts([SEPT[0] - 14, SEPT[2] - 12, SEPT[0] + 14, SEPT[2] + 14], 4200, 12));
  g.add(at(makeVehicle(), SEPT[0] - 7, 0, SEPT[2] - 6, 0.9), at(lantern(), SEPT[0] + 2.4, 0, SEPT[2] + 3.0), at(lantern(), SEPT[0] - 2.6, 0, SEPT[2] + 2.4), at(crate(0.6, 9), SEPT[0] + 4.2, 0, SEPT[2] + 1.6, 0.5), at(logPile(5), SEPT[0] + 8, 0, SEPT[2] - 7, -0.3));
  const sept = makeBalloon({ R: 4.6, H: 13, seed: 9 });
  at(sept.g, ...SEPT);
  g.add(sept.g);
  timed.push((t) => {
    if (t < CUT.s7 - 0.5 || t > CUT.s8 + 0.5) return;
    sept.g.position.set(...septAt(t));
    sept.g.rotation.z = 0.04 * Math.sin(t * 0.8) * seg(t, LIFT, LIFT + 2);
    sept.setShape({ fill: 1, wob: 0.3 });
    sept.setBurn(pulse(t, { every: 1.5, on: 1.15, phase: 0.2 }), t);
  });

  // ---- the people ----
  const cast = makeCast(g);
  const add = (name, look, o, stage = null) => { const a = makeStickman(look); if (stage) stage.add(a.g); return cast.add(name, a, o); };
  // dusk: Peter and Günter at the first balloon
  const p3 = add('p3', PETER, { at: [-1.1, 0, 2.9], yaw: 0.3, face: 'happy' });
  const g3 = add('g3', GUNTER, { at: [1.0, 0, 3.0], yaw: -0.3, face: 'happy' });
  p3.at(CUT.s3 - 0.5).lookAt(g3, { dur: 2.4 });
  g3.at(CUT.s3 - 0.5).lookAt([-3, 1.7, 12], { dur: 2.4 });
  g3.at(W.build).point([0.2, 6, 0], { hand: 'R', hold: 1.0 });
  p3.at(FAIL + 0.2).flinch(0.6).face('worried');
  g3.at(FAIL + 0.15).gasp(0.8);
  p3.at(W.carry + 0.2).lookAt([-1, 1.6, 10], { dur: 1.3 }).shrug(1.0, { face: 'sad' });
  g3.at(W.away - 0.1).facepalm(1.2);
  // July: the four Strelzyks on the platform; after landing they step off and walk back
  const jp = (name, look, at0, walk, yaw = 0) => {
    const r = add(name, look, { at: at0, yaw }, july.g);
    r.at(W.landed + 0.5).walkTo(walk, { speed: 1.25, yaw: 0.75 });
    return r;
  };
  const jPet = jp('jPet', PETER, [-0.6, PLAT.top, 0.42], [-4.2, 0, 3.4], 0.1);
  const jDor = jp('jDor', DORIS, [0.55, PLAT.top, 0.45], [-3.2, 0, 4.4], -0.1);
  const jFra = jp('jFra', FRANK, [0.68, PLAT.top, -0.35], [-5.0, 0, 2.2], 0.5);
  const jAnd = jp('jAnd', ANDREAS, [-0.02, PLAT.top, 0.62], [-4.0, 0, 5.2], 0);
  for (const r of [jPet, jDor, jFra, jAnd]) r.at(CUT.s5 - 0.5).face('happy');
  jPet.at(W.strelzyks2).lookAt([6, 0, 40], { dur: 1.4 }).after(1.6).lookAt([40, -20, 0], { dur: 1.3 });
  jDor.at(W.set).lookAt([20, 10, 30], { dur: 1.2 });
  jAnd.at(W.own).point([30, 5, 10], { hand: 'L', hold: 0.8 });
  for (const r of [jPet, jDor, jFra, jAnd]) r.at(W.exactly).face('worried');
  jPet.at(W.landed + 0.05).flinch(0.5);
  jDor.at(W.landed + 0.08).gasp(0.7);
  jFra.at(W.short).lookAt([BX - JLAND[0], 2, 0], { dur: 1.2 });
  for (const r of [jPet, jDor, jFra, jAnd]) r.at(W.landed + 0.45).face('sad');
  // September: the women and children aboard; Peter and Günter climb on last
  const sp = (name, look, at0, yaw = 0, from = null) => {
    const r = add(name, look, { at: from || at0, yaw }, sept.g);
    if (from) r.at(CUT.s7 - 0.4).walkTo(at0, { speed: 1.5, yaw: 0 });
    r.at(CUT.s7 - 0.5).face('worried');
    return r;
  };
  const sAndi = sp('sAndi', ANDI, [-0.32, PLAT.top, 0.6]);
  const sPw = sp('sPw', PETER_W, [0.26, PLAT.top, 0.62]);
  const sDor = sp('sDor', DORIS, [-0.68, PLAT.top, -0.32], 0.2);
  const sPtr = sp('sPtr', PETRA, [0.7, PLAT.top, -0.3], -0.2);
  const sFra = sp('sFra', FRANK, [-0.2, PLAT.top, -0.6]);
  const sAnd = sp('sAnd', ANDREAS, [0.28, PLAT.top, -0.62]);
  const sPet = sp('sPet', PETER, [-0.72, PLAT.top, 0.36], 0.15, [-2.4, 0, 2.8]);
  const sGun = sp('sGun', GUNTER, [0.72, PLAT.top, 0.36], -0.15, [2.5, 0, 2.6]);
  sPet.at(W.climbed + 0.25).lookAt([-1, 1.8, 6], { dur: 1.6 });
  sGun.at(W.aboard).nod(1);
  for (const r of [sAndi, sPw]) r.at(W.hung).lookAt([0, -20, 6], { dur: 2.5 });
  sDor.at(W.warning).lookAt([-3, 1.4, 4], { dur: 1.5 });
  sPet.at(W.wherever).lookAt([30, -40, 10], { dur: 3 });
  sGun.at(W.find).point([40, -30, 0], { hand: 'L', hold: 1.6 });
  sPtr.at(W.side2).lookAt([40, -40, 0], { dur: 1.5 });
  // two border guards on the patrol road below the July landing (no shooting: they only watch)
  const gu1 = add('gu1', GUARD, { at: [BX - 10, 0, -10], yaw: Math.PI, face: 'stern' });
  const gu2 = add('gu2', GUARD, { at: [BX - 10.6, 0, 22], yaw: Math.PI, face: 'stern' });
  gu1.at(CUT.s5 - 1).walkTo([BX - 10, 0, 14], { speed: 1.0 });
  gu2.at(CUT.s5).lookAt([BX - 60, 8, 22], { dur: 6 });

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  for (const s of [-1, 1]) dust.burst(JL, [JLAND[0] + s * 0.9, 0.1, 0.6], { count: 6, size: 0.8, color: '#5a5a54', life: 1.0, spread: 0.9, opacity: 0.4, seed: 5 + s });
  for (const e of cast.events()) if (e.kind === 'step' && e.t > CUT.s5) { /* footfalls on soft grass: no dust */ }
  const stars = starField({ count: 1600, seed: 21, gain: 3.4 });
  g.add(stars.g);
  const glints = glint([{ at: () => add3(julyAt(CUT.s5 + 0.9), [0.95, 1.06, 0.8]), size: 0.25, t0: CUT.s5 + 0.9 }]);
  g.add(glints.g);

  // ---- the flights ----
  const J = (t, off) => add3(julyAt(t), off), S = (t, off) => add3(septAt(t), off);
  const shots = [
    // ONE flight: in on the first balloon as it fills, down to the two men as it slumps over
    { name: 'night: the first design cannot lift them', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: sunAt(DUSKY, 30, 9), shadow: 18, hazeD: 0.006,
      T: [CUT.s3, W.balloon2, FAIL, W.away, CUT.s4],
      pos: [[-4.5, 2.6, 15], [-3.6, 2.6, 12.8], [-2.2, 2.4, 11.2], [-0.8, 2.15, 9.6], [-0.3, 2.0, 8.7]],
      look: [[0, 4.8, 0], [0, 4.6, 0], [0.3, 3.0, 0.5], [0.1, 1.8, 1.8], [0, 1.45, 2.6]],
      fov: [42, 42, 43, 43, 42], focus: [15, 13, 9.5, 7.2, 6.1], K: 70, band: 0.04 },
    // ONE flight: beside the platform in the air, then out wide as it comes down short of the lit strip; they walk back.
    // The points are offsets from the balloon; adjust() rides along with it (after landing it stands still).
    { name: 'night: July 1979, the Strelzyks come down short', from: CUT.s5, to: CUT.s6, in: 'flash', mood: NIGHT, shadow: 16, hazeD: 0.004,
      T: [CUT.s5, W.strelzyks2, W.exactly, W.happened, JL, W.go, CUT.s6],
      pos: [[2.0, 1.55, 6.4], [1.6, 1.9, 6.8], [-1.5, 3.4, 10.5], [-13, 5.5, 19], [-15, 4.2, 18.5], [-4.2, 2.3, 10.4], [-4.5, 2.0, 9.8]],
      look: [[0, 1.45, 0], [0, 1.6, 0], [1.2, 1.4, 0], [6, 2.2, -3], [7, 2.0, -3], [-1.2, 1.1, 1.4], [-1.8, 1.0, 1.9]],
      adjust: (t, pos, look) => { const b = julyAt(t); pos.x += b[0]; pos.y += b[1]; look.x += b[0]; look.y += b[1]; },
      fov: [36, 36, 38, 40, 40, 37, 36], focus: [6.6, 7.0, 11, 22, 23, 9.5, 7.8], K: [60, 60, 90, 150, 150, 70, 60], band: 0.03 },
    // ONE flight: at the platform as the last two climb on; up with them; out and back to see the lit border below
    { name: 'night: September, all eight aboard; over the border', from: CUT.s7, to: CUT.s8, in: 'flash', mood: NIGHT, shadow: 18, hazeD: 0.004,
      T: [CUT.s7, W.eight, W.warning, W.wherever, 35.4, W.side2, CUT.s8],
      pos: [[0.9, 1.8, 6.6], [1.1, 1.9, 6.0], [1.4, 1.9, 5.6], [2.4, 1.4, 6.4], [-8, 0, 17], [-14, 4, 20], [-16, 5, 22]],
      look: [[0, 1.3, 0], [0, 1.35, 0], [0, 1.4, 0], [0, 1.6, 0], [0, 4, 0], [5, -8, -3], [5, -9, -3]],
      adjust: (t, pos, look) => { const b = septAt(t); pos.x += b[0]; pos.y += b[1]; pos.z += b[2]; look.x += b[0]; look.y += b[1]; look.z += b[2]; },
      fov: [36, 36, 36, 37, 42, 46, 46], focus: [6.7, 6.1, 5.8, 6.7, 19, 25, 28], K: [60, 60, 60, 60, 220, 330, 380], band: 0.015 },
  ];
  const labels = [
    ['FIRST DESIGN', { at: [0, 4.3, 0.8], from: FAIL, to: CUT.s4 - 0.04, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['JULY 1979', { at: (t) => J(t, [0.5, 3.6, 0]), from: W.july, to: W.exactly - 0.2, size: 0.062 }],
    ['THE STRELZYKS', { at: (t) => J(t, [0.5, 2.75, 0.5]), from: W.strelzyks2, to: W.exactly - 0.2, size: 0.05 }],
    ['SHORT OF THE BORDER', { at: [JLAND[0] + 1.5, 5.0, -1], from: W.short, to: CUT.s6 - 0.04, size: 0.052, icon: 'x', rim: '#ff6b5a' }],
    ['SEPTEMBER 1979', { at: (t) => S(t, [0, 3.7, 0]), from: W.september, to: W.warning - 0.1, size: 0.058 }],
    ['ALL 8 ABOARD', { at: (t) => S(t, [0, 2.75, 0.6]), from: W.eight, to: W.warning - 0.1, size: 0.055, icon: 'tick' }],
    ['WHICH SIDE?', { at: (t) => S(t, [6, -6, 0]), from: W.side2 - 0.1, to: CUT.s8 - 0.04, size: 0.065, rim: '#ff6b5a', icon: 'dot' }],
  ];
  return {
    g, cast, shots, labels,
    update(t, camPos) {
      const v3 = t < CUT.s4 + 0.5, v5 = t > CUT.s5 - 0.5 && t < CUT.s6 + 0.5, v7 = t > CUT.s7 - 0.5;
      first.g.visible = v3;
      july.g.visible = v5;
      sept.g.visible = v7;
      const show = { p3: v3, g3: v3, gu1: v5, gu2: v5 };
      for (const r of cast.roles) if (r.name in show) r.actor.g.visible = show[r.name];
      tower.userData.lamp.rotation.y = -0.9 + 0.75 * Math.sin(t * 0.45);
      tower.userData.lampHead.rotation.x = -0.18;
      beam.visible = !v3;
      stars.g.visible = !v3;
      if (!v3) stars.update(t, camPos ? g.worldToLocal(camPos.clone()) : null);
      for (const f of timed) f(t);
      dust.update(t);
      glints.update(t);
      cast.update(t);
    },
  };
}
