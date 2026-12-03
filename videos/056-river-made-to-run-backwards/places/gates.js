// 056 place: THE CANAL GATES, January 1900 (CUT.s7). A frosty morning. The new canal is held shut by a timber lift
// gate between two stone towers; ice floes lie on the water behind it. Three men stand on the walkway at the hand
// wheels; an official in a scarf waits on the bank with his watch.
//   "So, in January 1900"            close on the men at the wheels, cranking; JANUARY 1900
//   "Chicago opened the canal early" the gate rises; water bursts out under it toward us; the official waves
//   "before any court order"         the camera pulls back and down: the canal fills; OPENED EARLY
// Space: the canal runs along x; the gate stands across it at x = 0; the held water (x > 0) at y = 0, the empty canal
// (x < 0) fills from DOWN0 to DOWN1; the banks (|z| > HW) are snow at y = BANK. The camera is downstream (x < 0).
import * as THREE from 'three';
import { paint, matte, mapped, iron, steel, brass } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, tufts, tree, signTex, rng, plankTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, snowfall } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { GATEMEN, OFFICIAL, brickTex, liftGate, iceFloe, gasLamp, barrel, rod } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const HW = 7, BANK = 2.0, BED = -4, TOP = 1.6, DOWN0 = -3.5, DOWN1 = -1.4;
const FROST = { ...sunAt(MOOD.GOLDEN, -70, 18), sun: '#ffe2c0', top: '#7f9cc6', hor: '#e8e2e6', gnd: '#8a8c98', haze: '#cfd4de', hazeD: 0.008, charTint: '#f4f6ff' };
const OPEN = W.opened - 0.15;                               // the gate starts to rise
const liftK = (t) => 0.5 * ease((t - OPEN) / 1.8);          // share of the gate's travel
const fill = (t) => ease((t - OPEN - 0.3) / 2.4);           // the empty canal fills
const WZ = [-1.7, 0, 1.7];                                  // the three wheels
// the cranking: a push of DA radians in the first 70% of each 1 s cycle, the hands slide back in the rest
const C0 = W.y1900 + 0.2, DA = 1.0;
const crank = (t, ph = 0) => {
  const u = t - C0 - ph;
  if (u < 0) return { wheel: 0, hand: 0 };
  const n = Math.floor(u), f = u - n, push = ease(Math.min(1, f / 0.7));
  return { wheel: DA * (n + push), hand: f < 0.7 ? push : 1 - ease((f - 0.7) / 0.3) };
};

export function buildGates() {
  const g = new THREE.Group(), timed = [];

  // ---- the held water, iced, behind the gate ----
  const up = makeSea({ size: 400, color: '#4a6a78', swell: 40, ripple: 6, chop: 0.2, patches: 0.05, rough: 0.2 });
  up.mesh.position.set(200, 0, 0);
  g.add(up.mesh);
  const ir = rng(3);
  for (let i = 0; i < 26; i++) {
    const f = iceFloe(1.6 + ir() * 3, 1.2 + ir() * 2, 30 + i);
    f.userData.floats = true;
    g.add(at(f, 3 + ir() * 60, -0.05, (ir() - 0.5) * (2 * HW - 2), ir() * 6));
  }
  // ---- the empty canal below the gate, filling ----
  const down = makeSea({ size: 400, color: '#3f6070', swell: 20, ripple: 4, chop: 0.9, patches: 0.06, rough: 0.2, flow: [[-0.05, 0.004], [-0.09, 0.01]] });
  down.mesh.position.set(-200, DOWN0, 0);
  g.add(down.mesh);
  timed.push((t) => { up.update(t); down.update(t); down.mesh.position.y = DOWN0 + (DOWN1 - DOWN0) * fill(t); });
  // the bed and the stone walls, frost on the coping, snow on the banks
  g.add(M(new THREE.BoxGeometry(400, 1, 2 * HW), matte('#5a5048', 1), { at: [0, BED - 0.5, 0] }));
  for (const s of [-1, 1]) {
    const st = brickTex('#a8a092', 5 + (s > 0 ? 1 : 0), 7, { mortar: '#6a645e' }); st.repeat.set(400 / 3, 2);
    g.add(M(new THREE.PlaneGeometry(400, BANK - BED), new THREE.MeshStandardMaterial({ map: st, roughness: 0.85 }), { at: [0, (BANK + BED) / 2, s * (HW - 0.005)], rot: [0, s > 0 ? Math.PI : 0, 0], cast: false }));
    g.add(M(new THREE.BoxGeometry(400, BANK - BED + 2, 200), matte('#7a7068', 1), { at: [0, (BANK + BED - 2) / 2, s * (HW + 100)] }));
    g.add(M(new THREE.PlaneGeometry(400, 200), new THREE.MeshPhysicalMaterial({ color: '#f2f5fa', roughness: 0.55, clearcoat: 0.3 }), { rot: [-Math.PI / 2, 0, 0], at: [0, BANK + 0.02, s * (HW + 100)], cast: false }));
    g.add(M(rbox(400, 0.22, 0.7, 0.06), matte('#e8eef4', 0.6), { at: [0, BANK + 0.1, s * (HW + 0.35)] }));
  }
  // snow drifts, frosty bare trees, a lamp, barrels and a hut on the bank
  const sr = rng(9);
  for (let i = 0; i < 40; i++) { const s = sr() < 0.5 ? -1 : 1, r = 1 + sr() * 2.4; g.add(M(new THREE.SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), matte('#eef2f8', 0.7), { at: [-60 + sr() * 140, BANK, s * (HW + 3 + sr() * 30)], scale: [1.6, 0.35, 1], cast: false })); }
  for (let i = 0; i < 30; i++) { const s = sr() < 0.5 ? -1 : 1; g.add(at(tree(6 + sr() * 4, 70 + i, ['#8a8a92', '#a8a8b0', '#c9cdd6']), -80 + sr() * 200, BANK, s * (HW + 10 + sr() * 30))); }
  g.add(at(gasLamp(3.4), -4.5, BANK, HW + 1.2), at(gasLamp(3.4), -4.5, BANK, -HW - 1.2));
  g.add(at(barrel(1, 3), -9, BANK, HW + 2.4), at(barrel(1, 4), -9.7, BANK, HW + 3.0));
  const hut = G(M(rbox(4, 3, 3.4, 0.05), mapped(brickTex('#a8633e', 14, 8), 0.8), { at: [0, 1.5, 0] }), M(rbox(4.6, 0.35, 4.0, 0.08), matte('#f2f5fa', 0.6), { at: [0, 3.15, 0] }), M(rbox(0.9, 1.9, 0.1, 0.02), paint('#3f5a4c'), { at: [-1, 0.95, 1.72] }), M(new THREE.PlaneGeometry(0.9, 0.7), matte('#ffdca0', 0.4, { emissive: '#ffb050', emissiveIntensity: 0.5 }), { at: [0.9, 1.7, 1.72], cast: false }));
  g.add(at(hut, -14, BANK, -HW - 5, 0.3));
  g.add(M(new THREE.PlaneGeometry(4.2, 0.9), mapped(signTex(['DRAINAGE CANAL'], { w: 640, h: 128 }), 0.6), { at: [-10, BANK + 1.6, HW + 2.2], rot: [0, Math.PI / 2 + 0.3, 0], cast: false }), rod([-10.1, BANK, HW + 1.6], [-10.1, BANK + 1.2, HW + 1.6], 0.05), rod([-9.9, BANK, HW + 2.8], [-9.9, BANK + 1.2, HW + 2.8], 0.05));
  const flakes = snowfall({ box: [-30, 10, -2, 14, -12, 14], count: 700, size: 0.06, speed: 0.6, drift: [0.15, 0.06], seed: 5 });
  g.add(flakes.g);
  timed.push((t) => flakes.update(t));

  // ---- the gate, turned so its wheels face downstream (toward the camera) ----
  const gate = liftGate({ span: 2 * HW, bed: BED, top: TOP, wheelZ: WZ.map((z) => -z), hub: 0.92, wr: 0.42 });
  gate.rotation.y = Math.PI;
  g.add(gate);
  // (the wheels face downstream: at x = WX in place space after the turn, at z = WZ)
  const WY = gate.userData.walkY, HUB = gate.userData.hubY, R = 0.42, WX = -1.95;
  timed.push((t) => {
    gate.userData.lift(liftK(t));
    gate.userData.wheels.forEach((w, i) => (w.rotation.y = crank(t, i * 0.33).wheel));
  });
  // water gushing out under the gate: a bright moving sheet in the gap, and foam boiling up below it
  const sheetSea = makeSea({ size: 30, color: '#a8d4e4', swell: 4, ripple: 1.5, chop: 1.4, patches: 0, rough: 0.1, flow: [[0, -0.6], [0, -1.1]] });
  const sheet = sheetSea.mesh;
  sheet.userData.floats = true;
  g.add(sheet);
  const foam = puffs();
  g.add(foam.g);
  const fr = rng(17);
  for (let i = 0; i < 90; i++) { const tt = OPEN + 0.2 + i * 0.03; foam.burst(tt, [-0.8 - fr() * 3, DOWN0 + 0.3 + fill(tt) * (DOWN1 - DOWN0), (fr() - 0.5) * (2 * HW - 1.5)], { count: 3, size: 1.2, spread: 1.0, life: 1.0, rise: 0.8, drift: [-2.5, 0, 0], color: '#f4f8fa', opacity: 0.7, seed: 80 + i }); }
  timed.push((t) => {
    const bottom = BED + liftK(t) * (TOP - BED + 0.6), gap = bottom - BED;
    sheet.visible = gap > 0.02;
    sheet.scale.set(2 * HW / 30, gap / 30, 1); // (the plane is 30 x 30, stood up across the canal, facing downstream)
    sheet.rotation.set(0, -Math.PI / 2, 0);
    sheet.position.set(-0.32, BED + gap / 2, 0);
    sheetSea.update(t);
    foam.update(t);
  });

  // ---- the people ----
  const cast = makeCast(g, { ground: (x, z) => (Math.abs(z) > HW ? BANK : WY) });
  const men = WZ.map((z, i) => cast.add('gateman' + i, makeStickman(GATEMEN[i]), { at: [-1.22, WY, z], yaw: -Math.PI / 2, face: 'calm', contact: false }));
  men.forEach((m, i) => {
    const z = WZ[i], ph = i * 0.33;
    // right hand (the man's right is -z as he faces -x) high on the rim, left hand low; both follow the rim on the push
    const rim = (a0) => (t) => { const a = a0 - crank(t, ph).hand * DA; return [WX + R * Math.cos(a), HUB + 0.03, z + R * Math.sin(a)]; };
    m.at(-10).reach(rim(-0.25), { hand: 'R' });
    m.at(-10).reach(rim(1.25), { hand: 'L' });
    m.at(-10).lookAt([WX - 0.2, HUB, z], { dur: 40 });
    m.at(W.y1900 + 0.1 + i * 0.1).face('stern');
    m.at(W.opened + 0.4 + i * 0.15).lookAt([-6, 2.6, 4.5], { dur: 3 }).face('happy');
  });
  const off = cast.add('official', makeStickman(OFFICIAL), { at: [-6.2, BANK, HW + 1.6], yaw: -2.4, face: 'calm' });
  off.at(-10).lookAt([-1.22, WY + 1.2, 0], { dur: W.opened - 0.2 + 10 });
  off.at(W.january - 0.2).reach([-6.25 - 0.3, BANK + 1.15, HW + 1.2], { hand: 'L', hold: 1.6 }); // checks his watch
  off.at(W.opened - 0.35).wave({ hand: 'R', dur: 1.4, high: 0.9 }).face('happy');
  off.at(W.early).lookAt([-12, 3, 3], { dur: 2 }).face('smug');
  // breath in the cold air from the men, now and then
  const breath = puffs();
  g.add(breath.g);
  men.forEach((m, i) => { for (let k = 0; k < 4; k++) breath.burst(CUT.s7 + 0.4 + k * 1.25 + i * 0.4, [-1.45, WY + 1.45, WZ[i]], { count: 2, size: 0.28, spread: 0.2, life: 0.9, rise: 0.25, drift: [-0.5, 0, 0], color: '#f4f6fa', opacity: 0.35, seed: 200 + i * 10 + k }); });
  timed.push((t) => breath.update(t));

  const shots = [
    { name: 'gates: January 1900, the men crank; the gate rises and the canal fills', from: CUT.s7, to: CUT.s8, in: 'cut', mood: FROST, shadow: 30, pace: 'push',
      T: [CUT.s7, W.y1900, W.opened, W.early, CUT.s8],
      pos: [[-8.2, 7.6, 2.8], [-7.2, 7.3, 2.4], [-10.5, 6.8, 3.4], [-15.5, 6.6, 4.6], [-16.8, 6.5, 5.0]],
      look: [[-1.6, 5.9, 0], [-1.6, 5.85, 0], [-1.2, 4.0, 0], [-1.0, 2.4, 0], [-1.0, 2.2, 0]],
      fov: [40, 40, 42, 46, 46], focus: [7.7, 6.8, 10.0, 15.5, 16.5], K: [45, 45, 35, 30, 30], band: 0.04 },
  ];
  const labels = [
    ['JANUARY 1900', { at: [-1.2, 8.6, 0], from: W.january, to: W.opened - 0.1, size: 0.055 }],
    ['OPENED EARLY', { at: [-1.2, 8.2, 0], from: W.early - 0.05, to: CUT.s8 - 0.05, size: 0.055, icon: 'tick', rim: '#49d67c' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
