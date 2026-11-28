// 007 place: the LINE. A straight double-fenced track through rice paddies and villages, with colour-light signals on
// the left (the driver's side), overhead wires on the right, and the train running along +x at 12.5 m/s (45 km/h).
// Three visits, each one flight that rides with the train (the shots are written in the train's own space and
// `adjust` adds where the train is):
//   flight 2 (CUT.s2)  morning   the veteran glances, raises his white glove, points at signal A, calls it, points
//                                at the speedometer and calls the speed
//   flight 4 (CUT.s4)  morning   the new driver and his trainer: the trainer points, the new driver points at B, at C
//   flight 5 (CUT.s5)  dawn      the new driver, tired, skips signal S; his eyes pass over R; the line from high up;
//                                R as he expects it (green), then as it is (red): shock, emergency brake, sparks
// Each visit uses its own stretch of the line, so the train's position jumps only at a join.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, tufts, pebbles, forestHill, tree, poleLine, grassTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt, dir } from '@kit/toy/env.js';
import { sparks, glint, smoke } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeTrain, FLOOR } from '../train.js';
import { makeSignal, makeTrack, catenary, house, paddyTex, levelCrossing, addFinger, RAIL } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const V = 12.5; // m/s
const SZ = -2.6; // signals stand on the left of the track
const DRV = -1.36; // the driver's x in the train
const X2 = 0, X4 = 400, X5 = 700;
const T_EB = W.red - 0.3; // emergency brake
export function trainX(t) {
  if (t < CUT.s4 - 0.5) return X2 + V * (t - CUT.s2);
  if (t < CUT.s5) return X4 + V * (t - CUT.s4);
  const s = t - T_EB;
  return X5 + V * (t - CUT.s5) - (s > 0 ? 2.5 * s * s : 0);
}
const at_ = (dist, t) => trainX(t) + DRV + dist; // a signal `dist` metres ahead of the driver at time t
// the signals, placed from the words so they stay right when the narration is retimed
const SIG = {
  A: at_(26, W.rightAt), // flight 2: pointed at on "right at it", passes the camera (ahead of the cab) on "colour"
  B: at_(14, W.makes + 0.6), // flight 4: the trainee points at it on "do it anyway"
  C: at_(20, W.every1 + 0.15), // flight 4: and at C on "every signal"
  S: at_(8.5, W.skip), // flight 5: skipped; it passes the camera ahead of the cab on "skip"
  R: at_(15, W.signal4), // flight 5: red
};
const HEAD = 4.85; // signal head centre above the ground
export const LINE_MORNING = sunAt(MOOD.GOLDEN, 128, 19);
export const DAWN = {
  sunDir: dir(112, 8), sun: '#ffbe8c', sunI: 2.9,
  top: '#4d6596', hor: '#f0bba4', gnd: '#3c4058', glow: 3.0, disc: 34, envI: 0.85,
  haze: '#a7a9c6', hazeD: 0.0075, charTint: '#ffeede', charShadow: [0.62, 0.62, 0.8],
  bloom: 0.7, exposure: 1.06, sat: 1.06,
};
const between = (t, a, b) => t >= a && t < b;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };

const DRIVER = { costume: { kind: 'uniform', cloth: '#22305a', shirt: '#f2f0ea', tie: '#2a2f45', belt: '#1c1b22', ribbons: false }, hat: 'peaked', hatOpt: { color: '#22305a', band: '#c9a23a' }, gloves: true };
const VETERAN = { ...DRIVER, moustache: true, hairColor: '#3a3a3a' };
const ROOKIE = { ...DRIVER, hairColor: '#2b2420' };
const TRAINER = { ...DRIVER, hatOpt: { color: '#1c2648', band: '#e0b84a' }, glasses: true, hairColor: '#8a8a8a', moustache: true };

export function buildLine() {
  const g = new THREE.Group(), timed = [];

  // ---- ground: paddies, a grass strip along the line, the track, wires, poles ----
  const X0 = -80, X1 = 920;
  const pt = paddyTex(3);
  pt.repeat.set((X1 - X0) / 36, 400 / 36);
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 400), mapped(pt, 0.9), { rot: [-Math.PI / 2, 0, 0], at: [(X0 + X1) / 2, -0.02, 0], cast: false }));
  for (const s of [-1, 1]) {
    const gt = grassTex(4 + s, '#71884a', [(X1 - X0) / 6, 1]);
    g.add(M(new THREE.PlaneGeometry(X1 - X0, 9), mapped(gt, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [(X0 + X1) / 2, -0.005, s * 6.2], cast: false }));
  }
  g.add(makeTrack(X0, X1, { seed: 3 }));
  g.add(catenary(X0 + 10, X1, { step: 45 }));
  g.add(poleLine([X0, 0, 13], [X1, 0, 13], 26, 8));
  // tufts and stones beside the ballast where the camera looks
  for (const [a, b, sd] of [[-20, 150, 1], [380, 470, 2], [690, 860, 3]]) {
    g.add(tufts([a, -9.8, b, 9.8], 4200, sd, (x, z) => Math.abs(z) > 2.1));
    g.add(pebbles([a, -2.4, b, -1.95], 900, sd + 10), pebbles([a, 1.95, b, 2.4], 900, sd + 20));
  }
  // villages, trees, a shrine gate and sheds beside the paddies; forested hills behind
  const r = rng(77);
  for (let x = X0 + 10; x < X1; x += 15 + r() * 10) {
    for (const s of [-1, 1]) {
      if (r() < 0.2) continue;
      const h = house(Math.floor(r() * 1000));
      at(h, x + (r() - 0.5) * 8, 0, s * (13.5 + r() * 18), s > 0 ? Math.PI + (r() - 0.5) * 0.3 : (r() - 0.5) * 0.3);
      g.add(h);
    }
    if (r() < 0.6) g.add(at(tree(5 + r() * 4, Math.floor(r() * 99)), x + 9, 0, (r() < 0.5 ? -1 : 1) * (12 + r() * 10)));
  }
  for (let x = X0; x < X1 + 100; x += 190) {
    for (const s of [-1, 1]) {
      const hl = forestHill({ w: 230, h: 46 + (x % 3) * 8, d: 90, trees: 2600, seed: Math.round(x + s * 7), size: 2.2 });
      at(hl, x + s * 60, -2, s * 125, s > 0 ? Math.PI : 0);
      g.add(hl);
    }
  }
  // a red shrine gate (torii) by the paddies in each stretch
  const torii = () => { const tg = new THREE.Group(), red = paint('#c8392c', { roughness: 0.3 }); for (const z of [-1.6, 1.6]) tg.add(M(cyl(0.18, 4.2, 14), red, { at: [0, 2.1, z] })); tg.add(M(rbox(0.45, 0.32, 4.6, 0.08), paint('#1c1b22'), { at: [0, 4.35, 0] }), M(rbox(0.35, 0.25, 4.0, 0.06), red, { at: [0, 3.6, 0] })); return tg; };
  for (const x of [55, 425, 760]) g.add(at(torii(), x, 0, -24, 0.3));

  // ---- signals ----
  const sigs = {};
  for (const [k, x] of Object.entries(SIG)) { const sg = makeSignal({ plate: { A: '12', B: '14', C: '15', S: '21', R: '22' }[k] }); at(sg, x, 0, SZ); g.add(sg); sigs[k] = sg; }
  // more signals further on, so "every signal" reads along the line
  for (const x of [SIG.A + 130, SIG.C + 120, SIG.R + 150]) { const sg = makeSignal({ plate: '30' }); at(sg, x, 0, SZ); g.add(sg); }
  const lampPos = (k, c = 'G') => { const y = HEAD + ({ G: 0.44, Y: 0, R: -0.44 }[c]); return [SIG[k] - 0.05, y, SZ]; };
  // R is really red; on "Green." the driver's brain shows it green, until "signal"
  const GHOST = [W.green - 0.05, W.but];
  timed.push((t) => { sigs.R.userData.set(between(t, GHOST[0], GHOST[1]) ? 'G' : 'R'); });
  const redLight = new THREE.PointLight('#ff4a3a', 0, 22, 1.6);
  redLight.position.set(SIG.R - 0.4, HEAD - 0.44, SZ + 0.3);
  g.add(redLight);
  timed.push((t) => { redLight.intensity = t < CUT.s5 || between(t, GHOST[0], GHOST[1]) ? 0 : t < GHOST[0] ? 9 : 9 * ease((t - GHOST[1]) / 0.25); });

  // ---- a level crossing in the second stretch, a car waiting at it ----
  const LX = SIG.C - 6;
  const xing = levelCrossing({ width: 7.2 });
  at(xing, LX, 0, 0);
  g.add(xing);
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(6, 40), matte('#4a4650', 0.85), { rot: [-Math.PI / 2, 0, 0], at: [LX, 0.01, s * 22], cast: false }));
  // a low concrete fence along each side of the line, open where the road crosses
  for (const s of [-1, 1]) for (const [a, b] of [[X0, LX - 3.2], [LX + 3.2, X1]]) g.add(M(new THREE.BoxGeometry(b - a, 0.9, 0.08), matte('#b9b5aa', 0.9), { at: [(a + b) / 2, 0.45, s * 10.5] }));
  g.add(M(new THREE.PlaneGeometry(6, 3.4), matte('#4a4650', 0.85), { rot: [-Math.PI / 2, 0, 0], at: [LX, RAIL + 0.01, 0], cast: false }));
  const car = makeCar({ color: '#f2c12e' });
  at(car, LX - 1.2, 0, -7.6, -Math.PI / 2);
  g.add(car);
  timed.push((t) => xing.userData.update(t, between(t, CUT.s4 - 0.5, CUT.s5) ? 1 : 0));

  // ---- the train ----
  const train = makeTrain({ cars: 3 });
  train.position.y = RAIL;
  g.add(train);
  const T = train.userData;
  const notch = (t) => {
    if (t >= T_EB) return -ease((t - T_EB) / 0.22);
    return 0.35;
  };
  timed.push((t) => {
    const x = trainX(t);
    train.position.x = x;
    T.roll(x);
    T.setSpeed(t >= T_EB ? V * 3.6 - 18 * (t - T_EB) : V * 3.6);
    T.setLever(notch(t));
    T.tick(t, t >= T_EB ? 1 : 0);
  });

  // ---- the people: they sit and stand in the train's own space ----
  const cast = makeCast(train);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const seat = [T.seat[0], FLOOR, T.seat[2]];
  const vet = add('vet', VETERAN, { at: seat, yaw: Math.PI / 2, face: 'calm' });
  const rook = add('rook', ROOKIE, { at: seat, yaw: Math.PI / 2, face: 'calm' });
  const trn = add('trn', TRAINER, { at: [T.trainer[0], FLOOR, T.trainer[2]], yaw: Math.PI / 2 - 0.25, face: 'stern' });
  const lamp = (k, c) => () => { const p = lampPos(k, c); return [p[0] - train.position.x, p[1] - RAIL, p[2]]; }; // in the train's space
  const fingers = [];
  // point with the glove's finger out (shown from just after the arm starts to rise until it is back down)
  const pointCall = (role, tt, target, hold, hand = 'R') => {
    role.at(tt).point(target, { hand, hold });
    let f = fingers.find((x) => x.role === role && x.hand === hand);
    if (!f) { f = { role, hand, mesh: addFinger(role.actor, hand), on: [] }; fingers.push(f); }
    f.on.push([tt + 0.14, tt + hold + 0.12]);
  };
  for (const p of [vet, rook]) { p.at(-10).sit({ seat: 0.58 }); p.at(-10).reach(T.lever, { hand: 'L' }); }
  // flight 2: the veteran
  vet.at(CUT.s2).lookAt(lamp('A'), { dur: 1.2 });
  vet.at(W.glance - 0.1).lookAt(lamp('A'), { dur: 7 });
  pointCall(vet, W.raises, lamp('A'), W.colour - W.raises + 0.3);
  vet.at(W.calls).says(W.loud - W.calls + 0.25).face('stern', 1.4);
  vet.at(W.points2 - 0.15).lookAt(T.speedo, { dur: 1.6 });
  pointCall(vet, W.points2 - 0.15, T.speedo, W.speed - W.points2 + 0.35);
  vet.at(W.calls2).says(W.speed - W.calls2 + 0.3);
  vet.at(W.speed + 0.1).lookAt(lamp('A'), { dur: 2 });
  // flight 4: the trainer makes the new driver do it
  trn.at(CUT.s4).lookAt(lamp('B'), { dur: 0.8 }).handsOnHips();
  pointCall(trn, W.trainer - 0.1, lamp('B'), 1.1);
  trn.at(W.trainer).says(0.8);
  trn.at(W.anyway - 0.2).lookAt(rook, { dur: 1.2 });
  trn.at(W.every1 + 0.2).lookAt(lamp('C'), { dur: 1.0 });
  trn.at(W.single).nod(2);
  rook.at(CUT.s4).lookAt(lamp('B'), { dur: 0.6 }).face('deadpan');
  rook.at(W.trainer).lookAt(trn, { dur: 0.6 });
  rook.at(W.makes + 0.2).lookAt(lamp('B'), { dur: 1.3 });
  pointCall(rook, W.makes + 0.3, lamp('B'), 0.95);
  rook.at(W.makes + 0.5).says(0.6);
  rook.at(W.every1 - 0.25).lookAt(lamp('C'), { dur: 1.1 });
  pointCall(rook, W.every1 - 0.15, lamp('C'), 0.9);
  rook.at(W.every1 + 0.05).says(0.55);
  rook.at(W.single).face('deadpan').lookAt([4, 2.6, 1.6], { dur: 1 });
  // flight 5: dawn, alone, tired
  rook.at(CUT.s5).face('deadpan').lookAt([8, 2.2, -0.6], { dur: 1.2 });
  rook.at(W.tired - 0.1).facepalm(1.0);
  rook.at(W.skip - 0.3).lookAt(lamp('S'), { dur: 0.8 }).face('sad', 1.2);
  rook.at(W.eyes).lookAt(lamp('R', 'R'), { dur: 1.8 }).face('deadpan');
  rook.at(W.sees).lookAt(lamp('R', 'R'), { dur: 3 }).face('calm');
  rook.at(W.but + 0.5).face('shock');
  pointCall(rook, W.but + 0.6, lamp('R', 'R'), 0.9);
  rook.at(W.but + 0.45).lookAt(lamp('R', 'R'), { dur: 2 });
  rook.at(T_EB - 0.2).tap(T.lever, [T_EB], { hand: 'R', after: 0.4 }); // the slam on the brake
  // the cab floods red on "But": a light inside the cab, and trackside posts that streak past so the dawn push never goes still
  const cabRed = new THREE.PointLight('#ff3a2a', 0, 8, 1.4);
  cabRed.position.set(0.5, FLOOR + 2.0, -0.2);
  train.add(cabRed);
  timed.push((t) => { cabRed.intensity = t >= W.but + 0.05 && t < CUT.s6 ? 40 * ease((t - W.but - 0.05) / 0.2) : 0; });
  const postM = matte('#d9d3c4', 0.8), bandM = paint('#d9342c', { roughness: 0.4 });
  for (let x = X5 - 30; x < X5 + 190; x += 9) for (const z of [-3.5, 3.4]) g.add(at(G(M(rbox(0.16, 0.9, 0.16, 0.03), postM, { at: [0, 0.45, 0] }), M(rbox(0.17, 0.12, 0.17, 0.02), bandM, { at: [0, 0.7, 0], cast: false })), x + (z < 0 ? 0 : 4), 0, z));
  timed.push((t) => { for (const f of fingers) f.mesh.visible = f.on.some(([a, b]) => t >= a && t < b); });

  // ---- effects: brake sparks under the leading bogie, glints on the polished metal ----
  const sp = sparks();
  g.add(sp.g);
  for (let k = 0; T_EB + 0.08 + k * 0.035 < CUT.s6 + 0.1; k++) {
    const tt = T_EB + 0.08 + k * 0.035;
    for (const w of T.wheelSpots.slice(0, 2)) sp.burst(tt, [trainX(tt) + w[0] + 0.42, RAIL + 0.03, w[2] - 0.08], { count: 6, speed: 6, life: 0.32, streak: 0.04, dir: [-1, 0.5, -0.4], cone: 0.5, seed: k * 3 + (w[0] > -3 ? 1 : 2) });
  }
  const spot = (x, y, z) => (t) => [trainX(t) + x, RAIL + y, z];
  const stars = glint([
    { at: spot(0.09, 1.8, -0.95), size: 0.7, t0: CUT.s2 + 0.4 },
    { at: spot(-0.42, FLOOR + 0.93, -0.76), size: 0.25, t0: W.speed - 0.2 },
    { at: spot(-0.42, FLOOR + 0.98, -0.48), size: 0.18, t0: W.raises + 0.1 },
    { at: [SIG.B - 0.1, HEAD + 0.44, SZ], size: 0.7, t0: W.makes + 0.5 },
    { at: spot(0.09, 1.8, 0.95), size: 0.6, t0: CUT.s5 + 0.6 },
  ]);
  g.add(stars.g);
  // mist lying over the paddies at dawn
  const mist = smoke({ at: (b) => [X5 + 40 + ((b * 23) % 160), 0.4, -14 - ((b * 7) % 10)], rate: 2, life: 9, rise: 0.05, drift: [0.4, 0], size: [5, 12], color: ['#f2e2e8', '#d8d4e6'], opacity: 0.22, soft: true, seed: 5, from: CUT.s5 - 9 });
  g.add(mist.g);
  timed.push((t) => { sp.update(t); stars.update(t); mist.update(t); }); // mist.update always runs: an instanced mesh never updated draws instanceCount = Infinity, which WebGPU rejects

  // ---- the flights, in the train's own space ----
  const ride = (t, pos, look) => { const x = trainX(t); pos.x += x; look.x += x; };
  const rel = (k, t) => SIG[k] - trainX(t); // a signal's x in the train's space at t
  const HEADY = HEAD - RAIL;
  const face = [DRV, FLOOR + 1.27, -0.72];
  const shots = [
    // ONE flight, a push: from high and far ahead of the cab, on the side away from the signals, straight in on the veteran
    // (the signal he points at is behind the camera, so the glove points at the lens). Near the camera: the cab front;
    // middle: his face and the speedometer on the dash, which faces us; far: the train behind. A (and the poles) sweep past
    // the frame edge on "colour"; the camera never turns more than a few degrees a second.
    { name: 'line: the veteran points at the signal and the speedometer, and calls them', from: CUT.s2, to: CUT.s3, in: 'cut', mood: LINE_MORNING, shadow: 16, adjust: ride, pace: 'push',
      T: [CUT.s2, W.glance, W.rightAt, W.calls2, CUT.s3],
      pos: [[10.2, 4.7, 1.9], [7.6, 4.3, 0.9], [5.8, 3.95, 0.2], [4.9, 3.7, -0.1], [4.6, 3.6, -0.2]],
      look: [[-1.2, 2.5, -0.78], [-1.25, 2.55, -0.78], [-1.2, 2.5, -0.78], [-1.1, 2.45, -0.77], [-1.1, 2.45, -0.77]],
      fov: [34, 33, 33, 33, 33], focus: [12.0, 9.0, 7.0, 6.1, 5.8], K: 60, band: 0.05 },
    // ONE flight, ahead of the windscreen: the trainer points, the new driver points at B, then at C, the trainer nods
    { name: 'line: the trainer makes the new driver point and call, at every signal', from: CUT.s4, to: CUT.s5, in: 'cut', mood: LINE_MORNING, shadow: 16, adjust: ride,
      T: [CUT.s4, W.trainer, W.makes + 0.1, W.anyway, W.every1 + 0.3, CUT.s5],
      pos: [[5.5, 4.2, -0.3], [3.9, 3.9, -0.45], [3.5, 3.85, -0.7], [3.1, 3.8, -0.95], [2.9, 3.8, -0.85], [2.7, 3.85, -0.6]],
      look: [[-1.7, 2.6, -0.45], [-1.7, 2.6, -0.45], [-1.6, 2.55, -0.5], [-1.5, 2.55, -0.6], [-1.5, 2.55, -0.55], [-1.6, 2.6, -0.45]],
      fov: [26, 30, 31, 32, 32, 32], focus: [7.4, 5.8, 5.3, 4.8, 4.6, 4.5], K: [60, 60, 60, 60, 60, 60], band: 0.05 },
    // ONE flight at dawn, a push: from ahead of the cab, a little left, straight in on his tired face. S (skipped) and the
    // poles whip past the frame edge, the cab lights red on "red" (the signal itself is behind the camera, so the pills
    // and the red light carry it), the brake sparks fly under the bogie below the frame.
    { name: 'line at dawn: tired, he skips it; the next signal is red', from: CUT.s5, to: CUT.s6, in: 'flash', mood: DAWN, shadow: 16, adjust: ride, pace: 'push',
      T: [CUT.s5, W.skip, W.eyes, W.thousand, W.green, W.red, CUT.s6],
      pos: [[8.6, 4.4, -2.0], [7.0, 4.2, -1.7], [5.8, 4.0, -1.5], [4.8, 3.8, -1.3], [3.9, 3.65, -1.15], [3.2, 3.5, -1.0], [2.9, 3.4, -0.95]],
      look: [[-1.3, 2.4, -0.78], [-1.3, 2.4, -0.78], [-1.3, 2.4, -0.78], [-1.3, 2.42, -0.78], [-1.3, 2.4, -0.78], [-1.3, 2.2, -0.78], [-1.3, 2.1, -0.78]],
      fov: [34, 33, 32, 32, 33, 38, 41], focus: [10.0, 8.5, 7.2, 6.2, 5.2, 4.5, 4.2], K: 60, band: 0.05 },
  ];

  // ---- labels (place space; the train-borne ones ride with the train) ----
  const onTrain = (x, y, z) => (t) => [trainX(t) + x, RAIL + y, z];
  const labels = [
    ['SIGNAL: GREEN', { at: onTrain(-0.85, FLOOR + 1.78, -1.0), from: W.colour - 0.1, to: W.points2 - 0.2, icon: 'tick', rim: '#49d67c', size: 0.05 }],
    ['45 KM/H', { at: onTrain(-0.3, FLOOR + 1.2, -0.95), from: W.speed - 0.1, to: CUT.s3 - 0.05, size: 0.055 }],
    ['EVERY SIGNAL', { at: onTrain(-0.95, FLOOR + 1.85, -1.05), from: W.every1, to: CUT.s5 - 0.05, icon: 'tick', rim: '#49d67c', size: 0.05 }],
    ['SKIPPED', { at: onTrain(-0.6, FLOOR + 1.75, -1.15), from: W.skip, to: W.eyes - 0.15, icon: 'x', rim: '#ff6b5a', size: 0.055 }],
    ['1,000 TIMES', { at: onTrain(-0.7, FLOOR + 2.3, -1.1), from: W.thousand - 0.05, to: W.sees - 0.1, size: 0.06 }],
    ['GREEN', { at: onTrain(-0.2, FLOOR + 2.15, -1.2), from: W.green, to: W.but - 0.02, icon: 'tick', rim: '#49d67c', size: 0.06 }],
    ['RED', { at: onTrain(-0.2, FLOOR + 2.15, -1.2), from: W.but + 0.02, to: CUT.s6 - 0.03, icon: 'x', rim: '#ff6b5a', size: 0.075 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const v2 = t < CUT.s4 - 0.5, v5 = t >= CUT.s5;
      vet.actor.g.visible = v2;
      rook.actor.g.visible = !v2;
      trn.actor.g.visible = !v2 && !v5;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
