// 037 place: WHERE THEY CAME DOWN, at the edge of a small town among bushes and trees. Two flights:
//   s8  (CUT.s8)   night: the balloon comes down hard in the dark (the gas is spent, no flame); the women and children
//                  crouch on the platform; Peter and Günter walk over to two police officers from a car with its
//                  lights on, and ask; the officers nod
//   s10 (CUT.s10)  dawn, later: the fabric lies over the bushes; all eight together; the town sign; Bavaria
// The ground is kept dark and broken (bushes, trees): sources disagree on whether it was a thicket, a wood or a meadow.
// Local space: ground y = 0, the balloon lands at the origin; the lane runs along z at x = 7.5.
import * as THREE from 'three';
import { paint, matte, mapped, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, tree, tufts, pebbles, grassTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir, sunAt } from '@kit/toy/env.js';
import { puffs, starField } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  TAU, seg, sm, lerp, hash, PETER, DORIS, FRANK, ANDREAS, GUNTER, PETRA, PETER_W, ANDI, POLICE, POLICE2, PLAT,
  makeBalloon, pulse, bush, pylon, policeCar, searchBeam,
} from '../props.js';
import { NIGHT } from './night.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const N8 = sunAt(NIGHT, 30, 40);
const DAWN = sunAt({ ...MOOD.GOLDEN, sunI: 3.0, top: '#7f8cb8', hor: '#f2c49a', glow: 3.8, exposure: 1.04, hazeD: 0.008, charTint: '#fff0dc' }, 30, 15);
const TD = W.hard; // touchdown
const CAR = [7.6, 0, -1.2];

// the balloon drifts in from the east (from -x) and drops fast; after touchdown it stays put
const landAt = (t) => {
  if (t >= TD) return [0, 0, 0];
  const u = Math.max(0, TD - t);
  return [-7 * u, 7.5 * u + 3.2 * u * u, 0];
};
// fall-over of the fabric after touchdown (0..1)
const flop = (t) => sm(seg(t, TD + 0.1, TD + 1.3));

export function buildLanding() {
  const g = new THREE.Group(), timed = [];
  // ---- ground ----
  g.add(M(new THREE.PlaneGeometry(900, 900), mapped(grassTex(8, '#4f6a42', [220, 220]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, 0], cast: false }));
  const dirt = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7a6a54'; c.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${60 + r() * 50},${50 + r() * 40},${40 + r() * 30},0.4)`; c.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 4); } c.fillStyle = 'rgba(90,120,70,0.6)'; c.fillRect(w * 0.42, 0, w * 0.16, h); }, { repeat: [1, 30] });
  g.add(M(new THREE.PlaneGeometry(4, 160), mapped(dirt, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [CAR[0], 0.004, -20], cast: false }));
  g.add(tufts([-14, -10, 14, 12], 7000, 11, (x) => Math.abs(x - CAR[0]) > 2.2), pebbles([CAR[0] - 2, -12, CAR[0] + 2, 10], 900, 4));
  // bushes and brambles all round where it lands; trees behind; the fabric will fall over the bushes at -x
  const r = rng(31);
  for (let i = 0; i < 26; i++) { const a = -0.5 + (i / 26) * (TAU - 1.5), d = 4.6 + r() * 5; const x = Math.cos(a) * d - 1, z = Math.sin(a) * d - 1.5; if (z > 2.5 && x > -2) continue; g.add(at(bush(1.0 + r() * 0.7, i + 60), x, 0, z)); }
  for (let i = 0; i < 18; i++) g.add(at(tree(8 + r() * 4, i + 90, ['#2f5a32', '#3a6a3a', '#4c7a3c']), -22 + i * 3.4 + r() * 2, 0, -13 - r() * 7));
  for (let i = 0; i < 6; i++) g.add(at(tree(7 + r() * 3, i + 120, ['#3a6a3a', '#4c7a3c', '#5d7a44']), CAR[0] + 4 + r() * 3, 0, -4 + i * 4));
  // the far edge of the town: dark houses with lit windows on the hill; a power line
  for (let i = 0; i < 16; i++) {
    const x = -80 + i * 11 + (i % 3) * 2, z = -120 - (i % 4) * 9, h = 4 + (i % 3);
    g.add(M(rbox(7, h, 6, 0.1), matte('#4a4656', 0.9), { at: [x, h / 2 + 4 + (i % 4) * 2, z] }), M(new THREE.ConeGeometry(5.2, 3, 4), matte('#5a3a3a', 0.9), { at: [x, h + 5.5 + (i % 4) * 2, z], rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.8] }));
    g.add(M(rbox(0.8, 0.7, 0.05, 0.01), glow('#ffcf7a', 1.6), { at: [x - 1.5, h / 2 + 4.6 + (i % 4) * 2, z + 3.03], cast: false }), M(rbox(0.8, 0.7, 0.05, 0.01), glow('#ffcf7a', 1.3), { at: [x + 1.5, h / 2 + 3.6 + (i % 4) * 2, z + 3.03], cast: false }));
  }
  g.add(M(new THREE.SphereGeometry(1, 32, 16, 0, TAU, 0, Math.PI / 2), matte('#3a5040', 1), { at: [-10, -2, -135], scale: [160, 14, 40], cast: false }));
  g.add(at(pylon(30), -48, 0, -70), at(pylon(30), 40, 0, -78));
  for (const y of [21.6, 26.4]) for (const s of [-4.2, 4.2]) g.add(M(new THREE.BoxGeometry(89, 0.04, 0.04), matte('#2a2a30', 0.6), { at: [-4, y - 0.4, -74 + s * 0.15], rot: [0, -0.09, 0], cast: false }));
  // the town sign by the lane (a yellow place-name board)
  const sign = G(M(rbox(1.5, 0.95, 0.05, 0.02), mapped(signTex(['Naila', { t: 'Landkreis Hof', size: 0.42 }], { w: 512, h: 320, bg: '#f2c84a', fg: '#1c1a20', border: '#1c1a20' }), 0.5), { at: [0, 1.9, 0] }));
  for (const x of [-0.6, 0.6]) sign.add(M(cyl(0.04, 1.5, 6), steel(0.4), { at: [x, 0.75, -0.03] }));
  g.add(at(sign, CAR[0] - 2.4, 0, 5.2, -0.5));

  // ---- the police car, lights on ----
  const car = policeCar();
  at(car, ...CAR, Math.PI * 0.82);
  g.add(car);
  const heads = [-1, 1].map((s) => { const b = searchBeam(16, 1.9, '#fff2d0', 0.07); b.position.set(1.78, 0.62, s * 0.55); b.rotation.y = Math.PI / 2; b.rotation.x = 0.06; car.add(b); return b; });
  const blueL = new THREE.PointLight('#3a6aff', 0, 14, 1.6);
  blueL.position.set(-0.25, 2.1, 0);
  car.add(blueL);
  const headL = new THREE.PointLight('#fff2d0', 9, 20, 1.4);
  headL.position.set(3.2, 1.0, 0);
  car.add(headL);

  // ---- the balloon ----
  const bal = makeBalloon({ R: 4.6, H: 13, seed: 9 });
  g.add(bal.g);
  timed.push((t) => {
    const p = landAt(t), k = flop(t), dawn = t > CUT.s9;
    bal.g.position.set(...p);
    // the hard landing: the platform tips and rocks back
    const s = t - TD, tip = s < 0 ? 0 : 0.2 * Math.exp(-s * 3.5) * Math.cos(s * 9) * (1 - sm(seg(s, 0.8, 1.4)));
    bal.g.rotation.z = dawn ? 0 : tip;
    const f = dawn ? 1 : k;
    bal.setShape({ fill: 1 - 0.5 * f, bend: 2.5 * f, dir: -Math.PI / 2 - 0.3, sag: 0.15 * f, ground: 0, flat: (dawn ? 1 : 0.9) * f, flatFrom: dawn ? 0.12 : 0.5, drop: (dawn ? 0.6 : 0.25) * f });
    bal.setBurn(dawn ? 0 : 0.06 * (t < TD ? 1 : 0), t);
  });

  // ---- the people ----
  const cast = makeCast(g);
  const add = (name, look, o, stage = null) => { const a = makeStickman(look); if (stage) stage.add(a.g); return cast.add(name, a, o); };
  // night: aboard as they come down
  const on = (name, look, at0, yaw = 0) => add(name, look, { at: at0, yaw, face: 'worried' }, bal.g);
  const nAndi = on('nAndi', ANDI, [-0.32, PLAT.top, 0.6]), nPw = on('nPw', PETER_W, [0.26, PLAT.top, 0.62]);
  const nDor = on('nDor', DORIS, [-0.68, PLAT.top, -0.32], 0.2), nPtr = on('nPtr', PETRA, [0.7, PLAT.top, -0.3], -0.2);
  const nFra = on('nFra', FRANK, [-0.2, PLAT.top, -0.6]), nAnd = on('nAnd', ANDREAS, [0.28, PLAT.top, -0.62]);
  const nPet = on('nPet', PETER, [-0.72, PLAT.top, 0.36], 0.15), nGun = on('nGun', GUNTER, [0.72, PLAT.top, 0.36], -0.15);
  for (const rr of [nAndi, nPw, nDor, nPtr, nFra, nAnd, nPet, nGun]) rr.at(TD + 0.02).flinch(0.6);
  // the women and children stay down and hide; the two men go to see where they are
  for (const [rr, d] of [[nDor, 0.1], [nPtr, 0.2], [nFra, 0.3], [nAnd, 0.35]]) rr.at(TD + 0.6 + d).kneel().face('worried');
  nDor.at(W.peter).lookAt([3, 1.2, 3], { dur: 5 });
  nPtr.at(W.gunter).lookAt([3, 1.2, 3], { dur: 5 });
  nPet.at(W.dark - 0.1).walkTo([2.0, 0, 2.75], { speed: 1.4, yaw: 0.85 });
  nGun.at(W.dark + 0.2).walkTo([1.5, 0, 1.85], { speed: 1.4, yaw: 0.8 });
  nPet.at(W.met).face('worried');
  nPet.at(W.asked - 0.1).says(W.west2 - W.asked + 0.5).point([1.0, 0.0, 3.0], { hand: 'R', hold: 0.9 }).after(1.0).shrug(1.0, { face: 'worried' });
  nGun.at(W.made).lookAt([3.2, 1.5, 2.8], { dur: 2.5 });
  nPet.at(W.officers2).lookAt([3.0, 1.5, 5.0], { dur: 1.4 });
  nPet.at(W.had - 0.05).cheer(1.0).lookAt([2.5, 1.6, 7.6], { dur: 1 });
  nGun.at(W.had).cheer(0.9);
  // two officers walk over from the car with torches
  const torch = () => G(M(cyl(0.045, 0.24, 10), matte('#2a2a30', 0.6), { rot: [Math.PI / 2, 0, 0] }), M(new THREE.CircleGeometry(0.04, 12), glow('#fff2c8', 6), { at: [0, 0, 0.122], cast: false }));
  const o1 = add('o1', POLICE, { at: [CAR[0] - 1.6, 0, CAR[2] + 1.0], yaw: -1.6, face: 'stern' });
  const o2 = add('o2', POLICE2, { at: [CAR[0] - 1.2, 0, CAR[2] + 2.1], yaw: -1.6, face: 'calm' });
  const t1 = torch(), t2 = torch();
  g.add(t1, t2);
  o1.at(-1).hold(t1, { hand: 'L', grip: { pos: [0, 0.02, 0.06] }, carry: [0.4, -0.3, 0.6] });
  o2.at(-1).hold(t2, { hand: 'R', grip: { pos: [0, 0.02, 0.06] }, carry: [0.4, -0.3, 0.6] });
  o1.at(W.dark - 0.3).walkTo([3.0, 0, 2.8], { speed: 1.3, yaw: -0.85 });
  o2.at(W.dark).walkTo([3.6, 0, 1.95], { speed: 1.3, yaw: -0.85 });
  o1.at(W.asked).lookAt(nPet, { dur: 3 });
  o1.at(W.said2 - 0.1).nod(2).face('happy');
  o1.at(W.said2).says(0.7);
  o2.at(W.officers2).nod(1).face('happy');

  // dawn: all eight together by the fabric; the officers by the car
  const DW = [[-1.6, 2.6], [-0.95, 3.15], [-0.3, 2.65], [0.35, 3.1], [-1.25, 3.85], [-0.55, 4.1], [0.1, 3.95], [0.7, 3.75]];
  const dawnLooks = [PETER, DORIS, GUNTER, PETRA, FRANK, ANDREAS, PETER_W, ANDI];
  const dawnRoles = dawnLooks.map((look, i) => add('d' + i, look, { at: [DW[i][0], 0, DW[i][1]], yaw: 0.15 - i * 0.03, face: 'happy' }));
  dawnRoles[0].at(CUT.s10 - 0.5).lookAt([-0.5, 1.6, 9], { dur: 3 });
  dawnRoles[2].at(W.time).lookAt(dawnRoles[0], { dur: 1.2 }).face('laugh');
  dawnRoles[6].at(W.landed2).cheer(1.2);
  dawnRoles[7].at(W.bavaria - 0.2).wave({ hand: 'R', dur: 1.0 });
  dawnRoles[1].at(CUT.s10).lookAt(dawnRoles[5], { dur: 2 });
  const do1 = add('do1', POLICE, { at: [CAR[0] - 2.2, 0, CAR[2] + 2.6], yaw: -0.9, face: 'happy' });
  do1.at(CUT.s10).lookAt([0, 1.2, 3], { dur: 3 });

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) dust.burst(TD, [sx * 0.9, 0.1, sz * 0.7], { count: 7, size: 0.9, color: '#6a6458', life: 1.2, spread: 1.1, opacity: 0.5, seed: 10 + sx * 3 + sz });
  dust.burst(TD + 0.9, [-5, 0.3, -1], { count: 9, size: 1.4, color: '#5a5a50', life: 1.4, spread: 2.0, opacity: 0.35, seed: 31 });
  const stars = starField({ count: 1500, seed: 33, gain: 3.2 });
  g.add(stars.g);
  timed.push((t, camPos) => {
    const dawn = t > CUT.s9;
    const blink = !dawn && Math.floor(t * 3) % 2 === 0;
    car.userData.blue.visible = !dawn;
    car.userData.blue.children[0].material = glow(blink ? '#5a8aff' : '#20305a', blink ? 4 : 1);
    blueL.intensity = dawn ? 0 : blink ? 14 : 2;
    for (const b of heads) b.visible = !dawn;
    headL.intensity = dawn ? 0 : 9;
    stars.g.visible = !dawn;
    if (!dawn) stars.update(t, camPos ? g.worldToLocal(camPos.clone()) : null);
    dust.update(t);
  });

  const shots = [
    // ONE flight: up at the balloon dropping in, down with it, round to the four people meeting, in to the question
    // and the answer
    { name: 'landing: down hard in the dark; police; the West?', from: CUT.s8, to: CUT.s9, in: 'whip', dir: 1, mood: N8, shadow: 14, hazeD: 0.006,
      T: [CUT.s8, TD, W.dark, W.met, W.asked, W.west2, W.said2, CUT.s9],
      pos: [[-5.5, 2.2, 13.5], [-4.2, 2.4, 11.5], [-0.6, 2.0, 10.4], [1.9, 1.75, 9.4], [2.2, 1.7, 8.4], [2.4, 1.66, 7.9], [2.5, 1.65, 7.7], [2.5, 1.65, 7.6]],
      look: [[-2, 7.5, 0], [0, 2.4, 0], [0.2, 1.5, 1.2], [2.4, 1.3, 2.6], [2.35, 1.3, 2.6], [2.45, 1.3, 2.6], [2.55, 1.3, 2.6], [2.55, 1.3, 2.6]],
      fov: [44, 42, 40, 40, 38, 37, 37, 37], focus: [15, 11.8, 8.8, 6.4, 5.4, 4.7, 4.6, 4.4], K: 60, band: 0.04 },
    // ONE flight: dawn; from the eight of them, up and back over the fabric on the bushes to the town and the sun
    { name: 'landing: dawn, this time Bavaria', from: CUT.s10, to: CUT.end, in: 'flash', mood: DAWN, shadow: 18, hazeD: 0.008,
      T: [CUT.s10, W.landed2, CUT.end],
      pos: [[-0.4, 1.6, 9.6], [0.2, 2.6, 11.4], [0.6, 3.4, 12.6]],
      look: [[-0.45, 1.05, 3.3], [-0.6, 1.4, 2.4], [-0.8, 1.9, 1.0]],
      fov: [40, 44, 46], focus: [6.3, 9.0, 11.6], K: 70, band: 0.04 },
  ];
  const labels = [
    ['PETER STRELZYK', { at: (t) => { const q = nPet.rootAt(t); return [q.x + 0.55, q.y + 2.15, q.z]; }, from: W.peter, to: W.asked - 0.2, size: 0.043 }],
    ['GÜNTER WETZEL', { at: (t) => { const q = nGun.rootAt(t); return [q.x + 0.7, q.y + 2.6, q.z]; }, from: W.gunter, to: W.asked - 0.2, size: 0.043 }],
    ['POLICE', { at: (t) => { const q = o1.rootAt(t); return [q.x - 0.3, 2.55, q.z]; }, from: W.police, to: W.asked - 0.2, size: 0.05 }],
    ['THE WEST?', { at: [2.5, 2.5, 2.8], from: W.west2 - 0.1, to: W.said2 - 0.15, size: 0.058, rim: '#ff6b5a', icon: 'dot' }],
    ['IN THE WEST', { at: [2.5, 2.5, 2.8], from: W.said2, to: CUT.s9 - 0.04, size: 0.06, icon: 'tick', rim: '#49d67c' }],
    ['BAVARIA, WEST GERMANY', { at: [-0.6, 2.7, 2.6], from: W.landed2, to: CUT.end + 1, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];
  return {
    g, cast, shots, labels,
    update(t, camPos) {
      const dawn = t > CUT.s9;
      for (const rr of cast.roles) rr.actor.g.visible = rr.name.startsWith('d') ? dawn : !dawn;
      for (const f of timed) f(t, camPos);
      cast.update(t);
    },
  };
}
