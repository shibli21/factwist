// 024 place: SPITHEAD, 26 June 1897. Two lines of dressed battleships at anchor; the channel between them runs along +x
// at z = 0. Turbinia runs up the channel (z = -3) twice:
//   flight 1 (CUT.s1)  the hook, then up and over the lines to a dressed ship's flags ("Diamond Jubilee")
//   flight 5 (CUT.s5)  the review: along line B, through a gap to Turbinia waiting, then tearing up the channel; up to the officer on the
//                      deck of a battleship as he stops laughing; she overtakes a destroyer
// Battleship line A is at z = -34, line B at z = +34; the officer's ship is line B at x = 80.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, forestHill, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, glint } from '@kit/toy/fx.js';
import { makeSea, wake, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeTurbinia, makeBattleship, makeDestroyer, makePinnace, makeYacht, makeRowboat, makeBuoy, seaFort, B_L, D_L, T_L } from '../ships.js';
import { OFFICER, SAILOR, SAILOR2, rider, telescope, SCOPE_GRIP } from '../crew.js';
import timing from '../timing.json';
import { rt } from '../retime.js';

const { W, CUT } = timing;

export const SEA = { ...MOOD.GOLDEN, hazeD: 0.0021, sat: 1.12, sunI: 3.4, envI: 0.75, exposure: 0.88 };
const SUN = sunAt(SEA, 232, 25);
const LINE_Z = 34, SHIP_X = (i) => -480 + 140 * i, HERO_X = SHIP_X(4), JUB_X = SHIP_X(3);

// ---- Turbinia's runs ------------------------------------------------------------------------------------------
const V = 17.5; // about 34 knots
const HOOK = { x0: -150, v: 17 };
const REV = { v0: 1.2, t0: rt(32.6), D: 1.9, passX: 75, passT: rt(38.0) }; // she sets off just after her name, passes the officer as he stops laughing
const ramp = (t) => {
  if (t <= REV.t0) return 0;
  const u = Math.min(1, (t - REV.t0) / REV.D);
  return REV.D * (u ** 3 - u ** 4 / 2) + Math.max(0, t - REV.t0 - REV.D);
};
const REV_X0 = REV.passX - REV.v0 * (REV.passT - CUT.s5) - (V - REV.v0) * ramp(REV.passT);
export const turbX = (t) => (t < 15 ? HOOK.x0 + HOOK.v * t : REV_X0 + REV.v0 * (t - CUT.s5) + (V - REV.v0) * ramp(t));
export const turbZ = (t) => (t < 15 ? -2 : -3);
const turbV = (t) => (turbX(t + 0.05) - turbX(t - 0.05)) / 0.1;
// the destroyer she overtakes in flight 5, and the pinnace she passes in flight 1
const DEST = { z: -13, v: 12, x38: 89.3 };
const destX = (t) => DEST.x38 + DEST.v * (t - REV.passT); // Turbinia draws level with her on "faster"
const PIN = { z: 6, v: 5, x0: -116.4 };
const pinX = (t) => PIN.x0 + PIN.v * t;
const rel = (t, dx, y, dz) => [turbX(t) + dx, y, turbZ(t) + dz];
const smooth01 = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

const OFF_HEAD = new THREE.Vector3();
export function buildSpithead() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ================= sea and far shore =================
  const sea = makeSea({ size: 1600, color: '#15798a', seed: 3, swell: 44, ripple: 4.5, chop: 0.85 });
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const wight = forestHill({ w: 1300, h: 46, d: 220, trees: 7000, seed: 8, size: 2.6, base: '#4a6a44' });
  at(wight, 60, -4, -640);
  const shore = forestHill({ w: 1300, h: 26, d: 160, trees: 5000, seed: 9, size: 2.2, base: '#5a7048' });
  at(shore, 40, -4, 640, Math.PI);
  g.add(wight, shore);
  // Southsea front: a row of pale houses along the mainland shore
  const r = rng(24);
  const houses = new THREE.Group();
  for (let i = 0; i < 46; i++) {
    const w = 8 + r() * 10, h = 7 + r() * 9, col = ['#e9dcc4', '#d9c9ae', '#c9b8a0', '#e2d0b2', '#b9a890'][i % 5];
    houses.add(M(rbox(w, h, 9, 0.3), matte(col, 0.9), { at: [-560 + i * 25 + r() * 6, h / 2, 0], cast: false }));
    houses.add(M(rbox(w + 0.6, 2.4, 9.6, 0.3), matte(['#6a5a62', '#7a4a3a', '#5a5f6e'][i % 3], 0.85), { at: [-560 + i * 25, h + 1.1, 0], cast: false }));
  }
  at(houses, 0, 0, 560, 0);
  g.add(houses);
  const fortA = seaFort(), fortB = seaFort({ r: 20 });
  at(fortA, 330, 0, -210); at(fortB, -300, 0, 230);
  g.add(fortA, fortB);

  // ================= the two lines of battleships =================
  const tpl = makeBattleship({ seed: 3, detail: true });
  const ud = tpl.userData;
  tpl.userData = {};
  const ships = [];
  for (const side of [-1, 1]) for (let i = 0; i < 8; i++) {
    const s = side === 1 && i === 4 ? tpl : tpl.clone();
    at(s, SHIP_X(i) + (side === 1 ? 18 : 0), 0, side * LINE_Z);
    if (side === 1 && i === 4) s.position.x = HERO_X;
    g.add(s);
    ships.push(s);
  }
  tpl.userData = ud;
  for (const f of ud.flags) timed.push((t) => f.userData.update(t));
  const dyH = ud.dy, halfH = ud.half;
  const heroDeck = (lx) => dyH(lx); // deck height on the officer's ship at local x
  const toHero = (lx, ly, lz) => [HERO_X + lx, ly, LINE_Z + lz];
  // thin smoke from the anchored ships (banked fires), a few of them
  const stacks = [];
  [[-1, 2], [-1, 5], [1, 3], [1, 4], [1, 6], [-1, 3]].forEach(([side, i], k) => {
    const x = (side === 1 && i === 4 ? HERO_X : SHIP_X(i) + (side === 1 ? 18 : 0)) + 4;
    for (const fz of [3.1, -3.1]) stacks.push(smoke({ at: [x, 23.6, side * LINE_Z + fz], rate: 2.2, life: 7, rise: 1.6, drift: [1.2, 0.4], size: [1.6, 8], color: ['#cfc8cc', '#aaa4ae'], opacity: 0.26, seed: 30 + k * 2 + (fz > 0 ? 1 : 0) }));
  });
  stacks.forEach((s) => { g.add(s.g); timed.push((t) => s.update(t)); });

  // ================= the officer's ship: deck life =================
  // an accommodation ladder down the channel side, a pinnace at its foot, ropes, a bell, sailors
  const OFF = toHero(6, heroDeck(6), -7.7);
  OFF_HEAD.set(OFF[0], OFF[1] + 1.25, OFF[2]);
  const ladder = new THREE.Group();
  for (let i = 0; i < 12; i++) ladder.add(M(rbox(0.9, 0.06, 0.3, 0.02), matte('#a8865a', 0.8), { at: [-i * 0.42, -i * 0.42, 0] }));
  for (const s of [-0.45, 0.45]) ladder.add(M(cyl(0.03, 7.2, 6), brass(0.25), { at: [-2.3, -1.9, s], rot: [0, 0, Math.PI / 4] }));
  at(ladder, HERO_X - 2, heroDeck(-2) - 0.1, LINE_Z - halfH(0.48) - 0.6, 0);
  ladder.rotation.y = Math.PI / 2;
  g.add(ladder);
  const tender = makePinnace();
  at(tender, HERO_X - 8, 0, LINE_Z - halfH(0.42) - 3.2, Math.PI);
  g.add(tender);
  for (const f of tender.userData.flags) timed.push((t) => f.userData.update(t));
  timed.push((t) => { const b = bob(t, 5, 1); tender.position.y = b.y; tender.rotation.set(b.roll, Math.PI, b.pitch); });
  const coil = (lx, lz) => g.add(M(new THREE.TorusGeometry(0.32, 0.09, 8, 20), matte('#c9b28a', 0.9), { at: toHero(lx, heroDeck(lx) + 0.09, lz), rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.7] }));
  coil(9.8, -7.2); coil(1.5, -7.4); coil(10.4, -6.6);
  for (const lx of [2.6, 11.2]) g.add(G(M(cyl(0.16, 0.45, 12), steel(0.3), { at: toHero(lx, heroDeck(lx) + 0.22, -7.4) }), M(cyl(0.16, 0.45, 12), steel(0.3), { at: toHero(lx + 0.6, heroDeck(lx) + 0.22, -7.4) })));
  const bell = G(M(new THREE.ConeGeometry(0.22, 0.34, 18, 1, true), brass(0.14), { at: [0, 0, 0] }), M(rbox(0.6, 0.06, 0.06, 0.02), brass(0.2), { at: [0, 0.22, 0] }), M(cyl(0.03, 1.4, 6), brass(0.2), { at: [-0.28, -0.4, 0] }), M(cyl(0.03, 1.4, 6), brass(0.2), { at: [0.28, -0.4, 0] }));
  bell.position.set(...toHero(8.4, heroDeck(8.4) + 1.45, -6.2));
  g.add(bell);
  for (const [lx, lz, c] of [[3.2, -6.4, '#c44140'], [3.9, -6.0, '#1981a0']]) g.add(M(rbox(0.6, 0.5, 0.5, 0.06), paint(c), { at: toHero(lx, heroDeck(lx) + 0.25, lz) }));
  g.add(M(rbox(1.4, 0.8, 0.8, 0.08), matte('#8a6a44', 0.8), { at: toHero(11.6, heroDeck(11.6) + 0.4, -5.6) }));

  const officer = add('officer', OFFICER, { at: OFF, yaw: Math.PI, face: 'smug' });
  const scope = telescope();
  g.add(scope);
  cast.attach(scope, -10, officer.actor.sockets.handR, SCOPE_GRIP);
  const turbHead = (t) => [turbX(t) + 4, 1.6, turbZ(t)];
  officer.at(-10).carry({ hand: 'R', carry: [0.36, -0.5, 0.3] });
  officer.at(CUT.s5 - 0.2).lookAt(turbHead, { dur: 9.6 });
  officer.at(rt(37.1)).laugh(W.stopped - rt(37.1) + 0.05);
  officer.at(W.stopped + 0.02).face('shock').gasp(1.0);
  officer.at(W.stopped - 0.2).lookAt(turbHead, { dur: 10 });
  officer.at(W.faster + 0.5).face('wide');
  const s1 = add('sailor1', SAILOR, { at: toHero(1.0, heroDeck(1.0), -7.2), yaw: Math.PI - 0.5, face: 'calm' });
  const s2 = add('sailor2', SAILOR2, { at: toHero(11.0, heroDeck(11.0), -7.0), yaw: Math.PI + 0.4, face: 'happy' });
  s1.at(CUT.s5 - 0.2).lookAt(turbHead, { dur: 20 });
  s2.at(CUT.s5 - 0.2).lookAt(turbHead, { dur: 20 });
  s1.at(W.stopped + 0.1).point(turbHead, { hand: 'L', hold: 1.6 }).face('shock');
  s2.at(W.faster - 0.2).cheer(1.6).face('happy');

  // ================= Turbinia =================
  const turb = makeTurbinia({ shafts: 3 });
  g.add(turb);
  const conn = turb.userData.conn;
  const pilot = rider(turb, { costume: { kind: 'suit', jacket: '#3a3a44', tie: '#1d1c22' }, hat: 'cap', hatOpt: { color: '#2a2a32' }, hairColor: '#4a3020', moustache: true }, [conn[0] + 0.5, conn[1] - 0.55, 0.35], Math.PI / 2, 0.55);
  const pars = rider(turb, { costume: { kind: 'suit', jacket: '#4b4f5e', shirt: '#f4efe2', tie: '#b5342c' }, hair: 'side', hairColor: '#3a2a20', moustache: true }, [conn[0] - 0.3, conn[1] - 0.55, -0.35], Math.PI / 2, 0.55);
  timed.push((t) => {
    const x = turbX(t), v = turbV(t), k = Math.min(1, v / V), b = bob(t, 2, 0.5 + 0.5 * (1 - k));
    turb.position.set(x, b.y - 0.08 * k, turbZ(t));
    turb.rotation.set(b.roll * 0.6, 0, b.pitch + 0.03 * k);
    pilot.pose(t, { face: 'stern', head: [0.1, 0.05, 0] });
    pars.pose(t, { face: k > 0.5 ? 'happy' : 'calm', head: [t > rt(33) && t < rt(37) ? -0.8 : 0.25, 0, 0] });
  });
  const bow = (b) => [turbX(b) + T_L / 2 - 0.6, 0, turbZ(b)];
  const stern = (b) => [turbX(b) - T_L / 2 + 0.4, 0, turbZ(b)];
  const wakes = [
    wake({ path: bow, len: 4.2, width: (a, s) => 1.3 + 0.36 * s * a, style: 'arms', refSpeed: 9, opacity: 0.85, tile: 11 }),
    wake({ path: stern, len: 3.2, width: [1.1, 6], style: 'churn', refSpeed: 8, opacity: 0.95, tile: 7 }),
    wake({ path: (b) => [destX(b) + D_L / 2 - 1, 0, DEST.z], len: 4, width: (a, s) => 2.2 + 0.36 * s * a, style: 'arms', refSpeed: 8, opacity: 0.7, from: 25 }),
    wake({ path: (b) => [destX(b) - D_L / 2 + 1, 0, DEST.z], len: 3, width: [2.4, 8], style: 'churn', refSpeed: 8, opacity: 0.8, from: 25 }),
    wake({ path: (b) => [pinX(b) + 6, 0, PIN.z], len: 3, width: (a, s) => 1.2 + 0.36 * s * a, style: 'arms', refSpeed: 4, opacity: 0.6, to: 12 }),
    wake({ path: (b) => [pinX(b) - 6, 0, PIN.z], len: 2.5, width: [1.2, 3.5], style: 'churn', refSpeed: 4, opacity: 0.7, to: 12 }),
  ];
  wakes.forEach((w) => { g.add(w.g); });
  timed.push((t) => wakes.forEach((w, i) => { if (i < 2 || (i < 4 ? t > 26 : t < 12)) w.update(t); w.g.visible = i < 2 || (i < 4 ? t > 26 : t < 12); }));
  // funnel smoke laid behind her, bow spray thrown out to both sides
  const ft = turb.userData.funnelTop;
  const fsmoke = smoke({ at: (b) => [turbX(b) + ft[0], ft[1] - 0.1, turbZ(b)], rate: 26, life: 2.6, rise: 1.4, drift: [0.6, 0.4], size: [0.7, 4.2], color: ['#6a6670', '#b8b4be'], opacity: (b) => 0.32 + 0.3 * Math.min(1, turbV(b) / V), seed: 4 });
  const spray = [1, -1].map((s) => smoke({ at: (b) => [turbX(b) + T_L / 2 - 3, 0.5, turbZ(b) + s * 1.7], rate: 30, life: 0.9, rise: 1.2, drift: [0, s * 1.6], size: [0.4, 2.0], color: ['#ffffff', '#e8f0f2'], opacity: (b) => 0.55 * Math.max(0, Math.min(1, (turbV(b) - 6) / 8)), soft: true, seed: 6 + s, spread: 0.5 }));
  for (const fx of [fsmoke, ...spray]) { g.add(fx.g); timed.push((t) => fx.update(t)); }

  // ================= the destroyer and the pinnace =================
  const dest = makeDestroyer();
  g.add(dest);
  for (const f of dest.userData.flags) timed.push((t) => f.userData.update(t));
  const dsmoke = dest.userData.funnelTops.map((p, i) => smoke({ at: (b) => [destX(b) + p[0], p[1], DEST.z], rate: 10, life: 1.6, rise: 1.0, drift: [0.4, 0.4], size: [0.8, 3.2], color: ['#3a3640', '#8e8a96'], opacity: 0.2, seed: 50 + i, from: 25 }));
  dsmoke.forEach((s) => g.add(s.g));
  timed.push((t) => {
    dest.visible = t > 25;
    if (!dest.visible) return;
    const b = bob(t, 7, 0.4);
    dest.position.set(destX(t), b.y, DEST.z);
    dest.rotation.set(b.roll, 0, b.pitch + 0.01);
    dsmoke.forEach((s) => s.update(t));
  });
  const pin = makePinnace({ hull: '#f2ede0' });
  g.add(pin);
  for (const f of pin.userData.flags) timed.push((t) => f.userData.update(t));
  const psmoke = smoke({ at: (b) => [pinX(b) + 0.6, 4.5, PIN.z], rate: 9, life: 2.4, rise: 1.0, drift: [0.4, 0.3], size: [0.4, 2.6], color: ['#3a3640', '#9a96a2'], opacity: 0.5, seed: 61, to: 12 });
  g.add(psmoke.g);
  timed.push((t) => {
    pin.visible = t < 12;
    if (!pin.visible) return;
    const b = bob(t, 9, 0.9);
    pin.position.set(pinX(t), b.y, PIN.z);
    pin.rotation.set(b.roll, 0, b.pitch + 0.02);
    psmoke.update(t);
  });

  // ================= spectator craft and buoys (ground scatter for the sea) =================
  const craft = [];
  [[-260, -88, 0.2, '#f4f1e8'], [-120, 92, -0.3, '#f4f1e8'], [40, -96, 0.1, '#e9e1cc'], [190, 88, 0.4, '#f4f1e8'], [-30, 120, 0.2, '#e9e1cc'], [300, -80, -0.2, '#f4f1e8']].forEach(([x, z, ry, hull], i) => {
    const y = makeYacht({ seed: i + 1, hull, funnel: i % 2 ? '#d6a55a' : '#b23a2e' });
    at(y, x, 0, z, ry);
    g.add(y);
    craft.push([y, 1.2]);
    for (const f of y.userData.flags) timed.push((t) => f.userData.update(t));
  });
  [[-60, 16, 0.4, '#2b5a8a'], [-20, -18, 2.0, '#b23a2e'], [150, 17, -0.6, '#2f8f58'], [-200, 19, 1.0, '#c9a23a'], [110, -19, 2.6, '#2b5a8a']].forEach(([x, z, ry, c]) => {
    const b = makeRowboat(c);
    at(b, x, 0, z, ry);
    g.add(b);
    craft.push([b, 1.5]);
  });
  for (let i = 0; i < 12; i++) {
    const b = makeBuoy(i % 2 ? '#2f8f58' : '#d9342c');
    at(b, -330 + i * 60, 0, i % 2 ? -19 : 19);
    g.add(b);
    craft.push([b, 1]);
  }
  timed.push((t) => craft.forEach(([o, a], i) => { const b = bob(t, 11 + i, a); o.position.y = b.y; o.rotation.x = b.roll; o.rotation.z = b.pitch; }));
  // glints on brass as the camera passes
  const stars = glint([
    { at: (t) => [turbX(t) - 1.8, 3.6, turbZ(t)], size: 0.9, t0: rt(1.2) },
    { at: (t) => [turbX(t) + 2, 1.6, turbZ(t) - 1.4], size: 0.7, t0: rt(36.8) },
    { at: toHero(8.4, heroDeck(8.4) + 1.4, -6.2), size: 0.8, t0: rt(39.2) },
    { at: [JUB_X + 12.5, 33, -LINE_Z], size: 1.4, t0: W.jubilee },
  ]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  // ================= flights =================
  const F1 = [CUT.s1, W.warships, W.catch, rt(5.0), W.spithead, CUT.s2];
  const F5 = [CUT.s5, W.fleet, rt(31.6), W.turbinia, W.tore, rt(35.4), W.narrow + 0.1, W.bright, rt(38.15), W.officer2 + 0.1, W.faster - 0.6, rt(40.7), CUT.s6];
  const shots = [
    { name: 'spithead: his little boat shoots between the warships; the fleet lined up for the Jubilee', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 22,
      T: F1,
      pos: [rel(F1[0], 26, 1.9, -8.5), rel(F1[1], 8, 3.0, -12.5), rel(F1[2], -24, 4.4, -8), [-105, 19, -9], [-80, 30, 10], [-20, 24, 32]],
      look: [rel(F1[0], 4, 1.3, 0), rel(F1[1], 0, 1.5, 0), rel(F1[2], 12, 1.5, 2), [-30, 5, 0], [0, 10, -10], [-60, 16, -34]],
      fov: [30, 32, 33, 34, 36, 36], focus: [24, 14, 27, 60, 80, 86], K: [70, 70, 70, 40, 30, 60], band: 0.03 },
    { name: 'spithead: the review; Turbinia tears up the lines; the officer stops laughing; faster than destroyers', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: SUN, shadow: 24,
      T: F5,
      pos: [[-75, 26, 72], [18, 15, 60], [16, 10, 30], [10, 6, 11], rel(F5[4], -15, 3.2, 9), rel(F5[5], -17, 4.8, 4), rel(F5[6], 15, 1.8, 8), rel(F5[7], 4, 7, 14), [88.6, 7.3, 17.0], [87.2, 6.9, 19.0], [85.0, 7.1, 19.8], [80.8, 7.7, 21.4], [80.2, 7.9, 21.6]],
      look: [[30, 8, 34], [60, 7, 34], [10, 2, -3], rel(F5[3], 0, 1.2, -2), rel(F5[4], 14, 1.2, 0), rel(F5[5], 24, 2, -2), rel(F5[6], 3, 1.0, 0), rel(F5[7], -8, 0.5, 0), [86, 6.4, 25.8], [86, 6.6, 25.8], [87.5, 6.4, 25], [124, 2.2, -5], [134, 2.0, -4]],
      fov: [36, 34, 32, 30, 32, 34, 32, 34, 32, 32, 32, 34, 32], focus: [70, 50, 20, 28, 17, 22, 13, 15, 9, 6.7, 6.4, 40, 48], K: [40, 50, 60, 70, 70, 70, 80, 80, 90, 90, 90, 60, 60], band: 0.03,
      // hold the aim on the officer's face while he stops laughing (the spline would swing off him between far points)
      adjust: (t, pos, look) => { const k = smooth01((t - rt(38.25)) / 0.3) * smooth01((rt(39.75) - t) / 0.35); if (k > 0) look.lerp(OFF_HEAD, k); } },
  ];

  const labels = [
    ['SPITHEAD, JUNE 1897', { at: [10, 24, 0], from: W.june, to: W.queen - 0.1, size: 0.055 }],
    ['DIAMOND JUBILEE', { at: [JUB_X + 18, 31, -LINE_Z], from: W.jubilee - 0.05, to: CUT.s2 - 0.03, size: 0.052, rim: '#f6c35a' }],
    ['TURBINIA', { at: (t) => [turbX(t) + 2, 5.2, turbZ(t)], from: W.turbinia, to: W.tore - 0.1, size: 0.055, rim: '#f6c35a' }],
    ['FASTER THAN DESTROYERS', { at: (t) => [turbX(t) + 4, 6, turbZ(t)], from: W.faster, to: CUT.s6 - 0.05, size: 0.045, icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const review = t >= CUT.s5;
      for (const rl of cast.roles) rl.actor.g.visible = review;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
void paint; void mapped; void glow; void canvasTex; void B_L;
