// 005 place: the AIRFIELD at golden hour. Four spots along one apron, each with its own acting:
//   HERO    x = 0      flight 1 (CUT.s1)   Wald counts the holes, then points at the clean engine
//   WEIGH + ROW  x = -116 to -86   flight 3 (CUT.s3): armour on the weighbridge, TOO HEAVY, then along the apron to
//                the officers, the dot chart, and steel over the clusters
//   RUNWAY  z = 30     flight 7 (CUT.s7)   the riddled bomber lands and rolls up
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, drum, crate, sandbags, ladder, workStand, hangar, tower, windsock, lampPole, pebbles, tufts, forestHill, concreteTex, grassTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, sparks, glint, propDisc } from '@kit/toy/fx.js';
import { makeStickman, makeCast, ease, back } from '@kit/actor';
import { makeBomber, rAt, GREEN } from '../bomber.js';
import { makeChart } from '../chart.js';
import timing from '../timing.json';

const { W, CUT } = timing;

const SUN = sunAt(MOOD.GOLDEN, 82, 24);
const SUN_LOW = sunAt(MOOD.GOLDEN, 96, 15);
const WEIGH = -116, ROW = WEIGH - 33.2, RUN_Z = 30; // the row and its chart lie 22 m behind the weighbridge along the camera's line (-x), so one push covers both
const CZ = 3.2; // the chart's z: the camera line of flight 3 runs along z of about 3.5
export const PLATE_T = [8.64, 8.9, 9.15, 9.39, 9.54, 9.66, 9.77]; // from "armour" to just after "too heavy"; a sound is placed on each
const SAG_T = W.tooHeavy + 0.26; // the tail sags onto the deck
const SLAP_T = [W.cover + 0.05, W.places + 0.12, W.bulletsLand + 0.1]; // steel over the clusters
const CHART_T = 13.57; // the camera reaches the chart; the marker starts tapping dots on
const between = (t, a, b) => t >= a && t < b;

// ---- held props (these get the ink line, like the people) ----
function clipboard() {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.26, 0.34, 0.014, 0.006), matte('#8a5a34', 0.7)), 0.012));
  g.add(M(new THREE.PlaneGeometry(0.22, 0.29), mapped(canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#f6f1e2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2a2430'; c.lineWidth = 5; c.lineCap = 'round';
    const r = rng(3);
    for (let row = 0; row < 5; row++) for (let k = 0; k < 3; k++) {
      const x = 28 + k * 74, y = 62 + row * 54;
      if (row === 4 && k > 0) continue;
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + i * 11, y); c.lineTo(x + i * 11 + (r() - 0.5) * 3, y + 34); c.stroke(); }
      c.beginPath(); c.moveTo(x - 6, y + 28); c.lineTo(x + 40, y + 6); c.stroke();
    }
    c.fillStyle = '#2a2430'; c.font = '800 26px Poppins, "Arial Black", sans-serif'; c.fillText('HOLES', 28, 38);
  }), 0.8), { at: [0, -0.015, 0.009], cast: false }));
  g.add(M(rbox(0.11, 0.04, 0.024, 0.008), brass(0.25), { at: [0, 0.15, 0.012] }));
  return g;
}
const CLIP_GRIP = { pos: [0.02, 0.16, 0.05], rot: [-0.5, 0.2, 0.15] };
const pencil = () => G(M(cyl(0.011, 0.17, 6), paint('#f0b83a')), M(new THREE.ConeGeometry(0.011, 0.035, 6), matte('#e8cfa6', 0.8), { at: [0, 0.1, 0] }), M(cyl(0.012, 0.02, 6), matte('#d9828c', 0.8), { at: [0, -0.095, 0] }));
function hammer() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.014, 0.3, 8), matte('#a8794a', 0.8), { at: [0, 0.1, 0] }), 0.01));
  g.add(ink(M(rbox(0.12, 0.06, 0.06, 0.012), steel(0.3), { at: [0, 0.26, 0] }), 0.01));
  return g;
}
const HAMMER_GRIP = { pos: [0, 0, 0.02], rot: [1.25, 0, 0] };

const OFFICER = { costume: { kind: 'uniform' }, hat: 'peaked', moustache: true };
const OFFICER2 = { costume: { kind: 'uniform', cloth: '#5c6a48' }, hat: 'peaked', hatOpt: { color: '#56633c' }, glasses: true };
const MECH = { costume: { kind: 'overalls', denim: '#3f6fb0' }, hat: 'cap', hatOpt: { goggles: true }, hairColor: '#7a4a2a', scarf: '#f0b53a' };
const MECH2 = { costume: { kind: 'overalls', denim: '#5a6f8a', shirt: '#e9d9b8', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#6a4a3a', band: '#3a2a22' }, hairColor: '#2b2420', scarf: '#c44140' };
const WALD = { costume: { kind: 'suit', jacket: '#3f5488', tie: '#c44140' }, hair: 'side', hairColor: '#4a3020', glasses: true };

// curved steel plate on the body of a bomber: from x0 to x1 along it, a0..a1 round it (0.75 = facing the camera, 0.5 = top)
function bodyPlate(x0, x1, a0, a1) {
  const n = 5, pts = [];
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; pts.push(new THREE.Vector2(rAt(x) + 0.03, x)); }
  const geo = new THREE.LatheGeometry(pts, 6, Math.PI / 2 + a0 * Math.PI * 2, (a1 - a0) * Math.PI * 2);
  geo.rotateZ(-Math.PI / 2);
  return M(geo, new THREE.MeshStandardMaterial({ color: '#aab0b3', roughness: 0.34, metalness: 1, side: THREE.DoubleSide }));
}

export function buildAirfield() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = []; // (t) => void, for props driven by time
  let sagK = 0; // how far the weighbridge bomber has sagged (the two mechanics on its wing root sink with it)

  // ---- ground ----
  g.add(M(new THREE.PlaneGeometry(1200, 900), mapped(grassTex(2, '#73894c', [300, 220]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.03, 0], cast: false }));
  const AP = [-170, -44, 120, 16];
  const apron = M(new THREE.PlaneGeometry(AP[2] - AP[0], AP[3] - AP[1]), mapped(concreteTex(4, 4), 0.86), { rot: [-Math.PI / 2, 0, 0], at: [(AP[0] + AP[2]) / 2, 0, (AP[1] + AP[3]) / 2], cast: false });
  apron.material.map.repeat.set((AP[2] - AP[0]) / 4, (AP[3] - AP[1]) / 4);
  g.add(apron);
  const yellow = matte('#e3b23a', 0.7);
  g.add(M(new THREE.PlaneGeometry(280, 0.22), yellow, { rot: [-Math.PI / 2, 0, 0], at: [-25, 0.006, 8.5], cast: false }));
  for (const x of [7.6, WEIGH + 8, ROW + 4]) {
    g.add(M(new THREE.PlaneGeometry(0.22, 7), yellow, { rot: [-Math.PI / 2, 0, 0], at: [x, 0.006, 5], cast: false }));
    g.add(M(new THREE.PlaneGeometry(3, 0.22), yellow, { rot: [-Math.PI / 2, 0, 0], at: [x, 0.006, 1.6], cast: false }));
  }
  // the runway: dark tarmac with a dashed centre line, on the camera side of the apron
  const tar = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#3d3944'; c.fillRect(0, 0, w, h);
    const r = rng(8);
    for (let i = 0; i < 900; i++) { const v = 50 + r() * 40; c.fillStyle = `rgba(${v},${v - 4},${v + 8},0.25)`; c.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 3); }
  }, { repeat: [90, 4] });
  g.add(M(new THREE.PlaneGeometry(520, 18), mapped(tar, 0.8), { rot: [-Math.PI / 2, 0, 0], at: [-40, 0.004, RUN_Z], cast: false }));
  for (let i = 0; i < 44; i++) g.add(M(new THREE.PlaneGeometry(5, 0.3), matte('#e9e4d8', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-290 + i * 12, 0.008, RUN_Z], cast: false }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(520, 0.25), matte('#e9e4d8', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-40, 0.008, RUN_Z + s * 8.2], cast: false }));
  const onGrass = (x, z) => (z > AP[3] + 0.3 && z < RUN_Z - 9.3) || z > RUN_Z + 9.3;
  g.add(tufts([-140, 16, 100, 21], 5200, 5, onGrass), tufts([-110, 39, 60, 52], 5200, 6, onGrass));
  g.add(pebbles([-60, 15.2, 40, 17.4], 1800, 7), pebbles([-80, 38.6, 40, 40.4], 2200, 9));

  // ---- the forest wall behind each spot (only the one in shot is drawn) ----
  const hills = [[-16, 3], [ROW - 8, 6]].map(([x, seed]) => { const h = forestHill({ w: 130, h: 62, d: 104, trees: 30000, seed, size: 0.21 }); at(h, x, -5, -73); g.add(h); return h; });
  const wall = forestHill({ w: 130, h: 62, d: 104, trees: 30000, seed: 8, size: 0.21 }); // straight ahead of the push along the apron
  at(wall, ROW - 70, -5, 6, Math.PI / 2);
  g.add(wall);

  // ================= HERO =================
  const hero = makeBomber({ seed: 5, propTurn: () => 0 });
  g.add(hero);
  const stand = workStand(1.45, 1.5, 0.78);
  at(stand, 7.4, 0, 3.5, Math.PI);
  g.add(stand);
  for (const [c, x, z] of [['#c44140', 6.9, 5.6], ['#1981a0', 7.55, 5.95], ['#f0b83a', 7.1, 6.4]]) g.add(at(drum(c), x, 0, z, x));
  g.add(at(crate(0.7, 2), 0.3, 0, 6.2, 0.3), at(crate(0.5, 3), 0.4, 0.7, 6.15, -0.2), at(crate(0.6, 4), -0.7, 0, 6.6, 0.1));
  g.add(at(sandbags(7, 3, 2), -6.5, 0, 9.6, 0.1), at(ladder(2.6), -0.9, 0, 4.4, 0.4));
  const cart = G(M(rbox(1.1, 0.08, 0.6, 0.02), paint('#1981a0'), { at: [0, 0.42, 0] }), M(rbox(0.5, 0.2, 0.3, 0.03), paint('#c44140'), { at: [-0.15, 0.56, 0] }), M(cyl(0.05, 0.3, 10), brass(), { at: [0.35, 0.6, 0.1] }));
  for (const x of [-0.45, 0.45]) for (const z of [-0.25, 0.25]) cart.add(M(new THREE.TorusGeometry(0.09, 0.04, 8, 14), matte('#1c1b20', 0.8), { at: [x, 0.13, z], rot: [0, Math.PI / 2, 0] }), M(cyl(0.02, 0.3, 6), steel(), { at: [x, 0.27, z] }));
  g.add(at(cart, 6.1, 0, 3.6, 0.5));
  g.add(at(hangar({ w: 22, d: 18, h: 8 }), -44, 0, -17, 1.05), at(tower(6), 14, 0, -17, 0.3), at(windsock(6), -6, 0, -15, 0.4));
  g.add(at(makeBomber({ seed: 9, detail: false }), -21, 0, -7.5, 0.3));

  // Wald on the wing root, the mechanic on the stand, the officer on the ground
  const wald = add('wald', WALD, { at: [1.2, 2.015, 1.52], yaw: 1.5, face: 'calm' });
  const cb = clipboard(), pc = pencil();
  g.add(cb, pc);
  cast.attach(cb, -10, wald.actor.sockets.handR, CLIP_GRIP);
  cast.attach(pc, -10, wald.actor.sockets.handL, { pos: [0, 0.06, 0] });
  wald.at(-10).carry({ hand: 'R', carry: [0.42, -0.32, 0.5] });
  // three holes within his reach on the body beside him; a pencil tick is heard at each time
  const HOLES = [[1.72, 3.12, 0.98], [1.38, 2.82, 1.1], [1.78, 2.7, 1.16]];
  wald.at(0.05).lookAt(HOLES[0], { dur: 2.3 });
  [0.47, 1.0, 1.52].forEach((tt, i) => wald.at(tt - 0.34).tap(HOLES[i], [tt], { hand: 'L', after: 0.14 }));
  const CLEAN = [3.75, 2.45, 3.3]; // the inner engine's cowl: not a mark on it
  wald.at(W.danger - 0.37).turnTo(0.85, { dur: 0.3 });
  wald.at(W.danger - 0.15).point(CLEAN, { hand: 'L', hold: 2.1 }).lookAt(CLEAN, { dur: 1.0 }).face('smug');
  wald.at(W.danger + 0.85).lookAt([13, 4.5, 6], { dur: 1.4 });
  wald.at(W.danger - 0.15).says(1.9);
  const mech = add('mech', MECH, { at: [7.4, 1.44, 3.5], yaw: 0.9, face: 'calm' });
  mech.at(0).lookAt([13, 5, 6]).after(W.danger + 0.7).laugh(1.4); // faces the camera (the head turned to Wald would show the back of it)
  mech.at(W.danger + 0.1).point(wald, { hand: 'R', hold: 1.9 });
  const officer = add('officer', OFFICER, { at: [9.1, 0, 5.0], yaw: 1.0, face: 'stern' });
  officer.at(-1).handsOnHips().lookAt([13, 5, 6]);
  officer.at(W.danger + 1.0).shakeHead(2);

  // ================= WEIGH =================
  const wb = new THREE.Group();
  wb.position.x = WEIGH;
  g.add(wb);
  // the weighbridge: a steel deck with hazard edges, and a dial tower
  wb.add(M(rbox(17, 0.14, 13, 0.03), new THREE.MeshStandardMaterial({ color: '#5f646c', roughness: 0.5, metalness: 0.8 }), { at: [0.5, 0.07, 0] }));
  const haz = canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#e3b23a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c1b20'; for (let x = -32; x < w; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, h); c.lineTo(x + 32, 0); c.lineTo(x + 16, 0); c.fill(); } }, { repeat: [14, 1] });
  for (const s of [-1, 1]) wb.add(M(rbox(17.1, 0.16, 0.3, 0.02), mapped(haz, 0.6), { at: [0.5, 0.08, s * 6.5] }));
  const heavy = makeBomber({ seed: 7, holes: 0.3, propTurn: () => 0.5 });
  heavy.position.y = 0.14;
  wb.add(heavy);
  const air = heavy.userData.air, airY = air.position.y;
  // seven plates: body, body, wing, engine, body, wing, engine
  const plates = [
    bodyPlate(1.0, 2.6, 0.64, 0.84), bodyPlate(-1.4, 0.4, 0.62, 0.82), bodyPlate(2.9, 4.2, 0.6, 0.82), bodyPlate(-3.6, -1.8, 0.62, 0.84),
    M(rbox(1.5, 0.05, 1.1, 0.02), steel(0.34), { at: [1.3, -0.13, 2.45], rot: [0.07, 0, 0] }), // (stops short of the mechanics' feet)
    bodyPlate(0.2, 3.0, 0.42, 0.6),
    M(rbox(1.3, 0.05, 1.5, 0.02), steel(0.34), { at: [0.9, 0.1, 5.2], rot: [0.07, 0, 0] }),
  ];
  plates.forEach((p) => air.add(p));
  const cowlPlate = M(lathe([[0.71, -0.45], [0.73, 0.45]], 24), new THREE.MeshStandardMaterial({ color: '#aab0b3', roughness: 0.34, metalness: 1, side: THREE.DoubleSide }), { rot: [0, 0, -Math.PI / 2] });
  heavy.userData.engines[0].add(cowlPlate);
  cowlPlate.position.x = 0.8;
  plates[6].visible = false;
  plates[6] = cowlPlate;
  // dial tower beside the nose
  const dial = new THREE.Group();
  at(dial, 7.2, 0, 4.1, 1.1);
  wb.add(dial);
  dial.add(M(rbox(0.5, 3.0, 0.4, 0.04), paint('#1981a0'), { at: [0, 1.5, 0] }), M(rbox(0.9, 0.2, 0.7, 0.04), steel(0.4), { at: [0, 0.1, 0] }));
  dial.add(M(cyl(1.0, 0.24, 40), paint('#e9e4d8', { roughness: 0.4 }), { at: [0, 3.6, 0], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(1.0, 0.07, 10, 48), brass(0.2), { at: [0, 3.6, 0.12] }));
  dial.add(M(new THREE.CircleGeometry(0.93, 48), mapped(canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h);
    const arc = (a0, a1, col) => { c.strokeStyle = col; c.lineWidth = 46; c.beginPath(); c.arc(256, 256, 190, a0, a1); c.stroke(); };
    arc(Math.PI * 0.8, Math.PI * 1.45, '#49a36a'); arc(Math.PI * 1.45, Math.PI * 1.8, '#e3b23a'); arc(Math.PI * 1.8, Math.PI * 2.2, '#d9342c');
    c.strokeStyle = '#2a2430'; c.lineWidth = 6;
    for (let i = 0; i <= 14; i++) { const a = Math.PI * (0.8 + (1.4 * i) / 14); c.beginPath(); c.moveTo(256 + Math.cos(a) * 150, 256 + Math.sin(a) * 150); c.lineTo(256 + Math.cos(a) * 212, 256 + Math.sin(a) * 212); c.stroke(); }
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.font = '800 54px Poppins, "Arial Black", sans-serif'; c.fillText('TONS', 256, 392);
  }), 0.5), { at: [0, 3.6, 0.125], cast: false }));
  const needle = new THREE.Group();
  needle.position.set(0, 3.6, 0.15);
  needle.add(M(rbox(0.06, 0.82, 0.02, 0.008), paint('#d9342c'), { at: [0, 0.33, 0] }), M(cyl(0.08, 0.05, 16), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  dial.add(needle);
  // needle: a step with every plate, into the red on "too heavy", then a shiver
  const load = (t) => {
    let k = 0.16;
    PLATE_T.forEach((pt) => { k += 0.105 * back((t - pt) / 0.16); });
    if (t > W.tooHeavy) k += 0.13 * back((t - W.tooHeavy) / 0.2) + 0.012 * Math.sin((t - W.tooHeavy) * 40) * Math.exp(-(t - W.tooHeavy) * 3);
    return Math.min(1.05, k);
  };
  timed.push((t) => {
    if (!between(t, CUT.s3 - 0.4, CUT.s4 + 0.4)) return;
    plates.forEach((p, i) => { const k = (t - PLATE_T[i]) / 0.09; p.visible = k > 0; p.scale.setScalar(k < 1 ? 1.25 - 0.25 * Math.max(0, k) : 1); });
    needle.rotation.z = Math.PI * 0.7 - load(t) * Math.PI * 1.4;
    // the tail sags onto the deck and the tyres squash
    const s = t - SAG_T, sag = s < 0 ? 0 : Math.min(1, s / 0.1) * (1 + 0.25 * Math.sin(s * 22) * Math.exp(-s * 7));
    sagK = sag;
    air.position.y = airY - 0.2 * sag;
    air.rotation.z = heavy.userData.pitch + 0.03 * sag;
  });
  wb.add(at(workStand(1.2, 1.4, 0.8), -2.6, 0.14, 2.3, 0), at(drum('#c44140'), 6.4, 0.14, 2.6), at(drum('#f0b83a'), 6.9, 0.14, 3.1), at(crate(0.7, 8), 5.6, 0.14, 5.0, 0.4), at(ladder(2.4), 2.9, 0.14, 4.6, -0.3));
  const spare = [0, 1, 2].map((i) => M(rbox(1.1, 0.05, 0.8, 0.02), steel(0.34), { at: [9.6 + i * 0.05, 0.2 + i * 0.07, 1.2 + i * 0.1], rot: [0, 0.2 * i, 0] }));
  spare.forEach((p) => wb.add(p));
  wb.add(at(lampPole(4.4, false), -6, 0, 6.8, Math.PI / 2));
  // crew: two hammering, one at the dial
  // two mechanics on the wing root, side-on to us, hammering plates onto the body beside them
  const m1 = add('m1', MECH, { at: [WEIGH + 0.3, 1.95, 1.72], yaw: 1.25, face: 'stern' });
  const m2 = add('m2', MECH2, { at: [WEIGH + 1.9, 2.21, 1.7], yaw: 1.4, face: 'stern' });
  const chief = add('chief', OFFICER, { at: [WEIGH + 10.2, -0.012, 2.2], yaw: 1.3, face: 'stern' });
  const h1 = hammer(), h2 = hammer();
  g.add(h1, h2);
  cast.attach(h1, -10, m1.actor.sockets.handL, HAMMER_GRIP);
  cast.attach(h2, -10, m2.actor.sockets.handL, HAMMER_GRIP);
  m1.at(CUT.s3 - 0.2).hammer([WEIGH + 0.45, 3.05, 1.12], { times: PLATE_T.slice(0, 4), hand: 'L', lift: 0.5 }).lookAt([WEIGH + 0.45, 3.05, 1.0]);
  m2.at(PLATE_T[4] - 0.65).hammer([WEIGH + 2.05, 3.2, 1.12], { times: PLATE_T.slice(4), hand: 'L', lift: 0.5 }).lookAt([WEIGH + 2.05, 3.2, 1.0]);
  m1.at(SAG_T - 0.02).flinch(0.9);
  m2.at(SAG_T + 0.02).gasp(1.0);
  chief.at(CUT.s3 - 1).handsOnHips().lookAt([WEIGH + 7.2, 3.6, 4.1]);
  chief.at(W.tooHeavy).gasp(1.3);

  // ================= ROW =================
  const row = new THREE.Group();
  row.position.x = ROW;
  g.add(row);
  // a returned bomber stands broadside behind the chart (the backdrop of the push), a second far to one side
  row.add(at(makeBomber({ seed: 13, detail: true, propTurn: () => 0 }), 1.0, 0, CZ, Math.PI / 2), at(makeBomber({ seed: 17, detail: false, propTurn: () => 0.7 }), 30, 0, -10, 0.22));
  row.add(at(sandbags(6, 2, 5), 20.5, 0, -1.0, 0.2), at(drum('#1981a0'), 14.8, 0, 0.4), at(drum('#c44140'), 15.4, 0, 0.9), at(crate(0.7, 12), 16.4, 0, 0.0, 0.2), at(lampPole(4.4, false), 18.5, 0, 8.6, Math.PI / 2));
  row.add(at(windsock(5.5), 32, 0, 9, 0.3), at(ladder(2.6), 5.4, 0, -2.4, 0.3));
  const chart = makeChart({ w: 1.5, dots: 0 });
  at(chart.g, 11.2, 0, CZ, Math.PI / 2); // faces +x, toward the camera
  row.add(chart.g);
  const N = chart.dots.length;
  // a dot every 0.25 s from "studied" while the officers walk; once the marker is at it, the rest by "most holes"
  const early = (CHART_T - W.studied) / 0.25;
  const dotsAt = (t) => (t < W.studied ? 0 : t < CHART_T ? (t - W.studied) / 0.25 : Math.min(N, early + ((t - CHART_T) / (W.mostHoles - CHART_T)) * (N - early)));
  timed.push((t) => {
    if (!between(t, CUT.s3 - 0.4, CUT.s4 + 0.4)) return;
    chart.setDots(dotsAt(t));
    chart.setPlates([SLAP_T[0], SLAP_T[1], SLAP_T[2]].reduce((n, st) => n + Math.max(0, Math.min(1, (t - st + 0.07) / 0.07)), 0));
  });
  // two officers walk the row, counting; a third marks the chart
  // they stand at the chart's sides, in profile to the camera that pushes in from +x
  const o1 = add('o1', OFFICER, { at: [ROW + 11.42, -0.012, CZ + 1.12], yaw: Math.PI + 0.25, face: 'stern' });
  const o2 = add('o2', OFFICER2, { at: [ROW + 12.9, 0, CZ + 1.9], yaw: Math.PI + 0.55, face: 'calm' });
  const marker = add('marker', MECH2, { at: [ROW + 11.38, 0, CZ - 1.02], yaw: -0.2, face: 'calm' });
  const cb2 = clipboard();
  g.add(cb2);
  cast.attach(cb2, -10, o2.actor.sockets.handR, CLIP_GRIP);
  o2.at(-10).carry({ hand: 'R', carry: [0.42, -0.32, 0.5] });
  o1.at(W.studied - 0.9).lookAt([ROW + 3.5, 3.0, CZ], { dur: 2.0 }).after(0.5).point([ROW + 3.5, 2.8, CZ], { hand: 'L', hold: 1.2 });
  o2.at(W.studied - 0.6).lookAt([ROW + 3.5, 2.6, CZ], { dur: 1.8 });
  // at the chart: the marker taps the dots on; the senior officer arrives and points at the thickest cluster
  [0.05, 0.32, 0.59, 0.86, 1.13].map((d) => CHART_T + d).forEach((tt, i) => marker.at(tt - 0.24).tap(() => chart.world([0.4, 0.3, 0.42, 0.25, 0.38][i], [-0.14, -0.19, -0.12, -0.18, -0.15][i]).toArray(), [tt], { hand: 'L', after: 0.1 }));
  marker.at(CHART_T - 0.5).lookAt(() => chart.world(0, 0).toArray());
  marker.at(W.mostHoles - 0.2).lookAt(o1, { dur: 1.2 });
  o2.at(CHART_T).lookAt(() => chart.world(0, 0).toArray());
  o1.at(CHART_T).lookAt(() => chart.world(0, -0.1).toArray()).after(W.mostHoles - CHART_T - 0.35).point(() => chart.world(0.03, -0.12).toArray(), { hand: 'R', hold: 0.75 });
  // "It seemed obvious." He shrugs at us, then slaps steel over each cluster and nods.
  o1.at(W.obvious - 0.25).lookAt([ROW + 20, 1.8, CZ + 0.4], { dur: 0.9 }).shrug(0.85);
  o1.at(W.obvious - 0.1).says(0.6);
  // steel over each cluster: the officer does the middle and his side, the marker does the far side
  o1.at(SLAP_T[0] - 0.26).tap(() => chart.world(-0.22, -0.1).toArray(), [SLAP_T[0]], { hand: 'R', lift: 0.3, after: 0.1 });
  o1.at(SLAP_T[1] - 0.26).tap(() => chart.world(-0.38, -0.08).toArray(), [SLAP_T[1]], { hand: 'R', lift: 0.3, after: 0.1 });
  marker.at(SLAP_T[2] - 0.26).tap(() => chart.world(0.38, -0.08).toArray(), [SLAP_T[2]], { hand: 'L', lift: 0.3, after: 0.1 });
  o1.at(W.cover - 0.1).says(1.5).lookAt(() => chart.world(0.1, 0).toArray(), { dur: 1.3 });
  o1.at(SLAP_T[2] + 0.14).lookAt([ROW + 20, 1.8, CZ + 0.4], { dur: 1 }).nod(1).face('smug');
  o2.at(SLAP_T[2] + 0.09).nod(1);

  // ================= RUNWAY =================
  const lander = makeBomber({ seed: 5, chocks: false });
  g.add(lander);
  const discs = lander.userData.props.map((p) => {
    p.visible = false;
    const d = propDisc(1.44);
    d.g.position.copy(p.position);
    p.parent.add(d.g);
    return d;
  });
  const TD = W.land; // wheels touch on "land"
  const landX = (t) => {
    if (t < TD) return -18 - (TD - t) * 16; // 16 m/s on the approach
    const s = t - TD, T = 1.9; // then brake to a stop, nose about x = -3
    return -18 + 16 * (Math.min(s, T) - (Math.min(s, T) ** 2) / (2 * T));
  };
  timed.push((t) => {
    const on = t >= CUT.s7;
    lander.visible = on;
    if (!on) return;
    const up = Math.max(0, TD - t), bounce = t > TD ? 0.12 * Math.abs(Math.sin((t - TD) * 9)) * Math.exp(-(t - TD) * 4) : 0;
    lander.position.set(landX(t), 2.6 * up * up + 0.25 * up + bounce, RUN_Z);
    lander.rotation.z = -0.1 * Math.min(1, up / 0.5) - 0.02 * bounce; // tail comes down as she settles
    const spin = Math.max(0, 1 - Math.max(0, t - TD - 1.2) / 1.6);
    discs.forEach((d, i) => { d.g.visible = spin > 0.25; d.update(t); lander.userData.props[i].visible = spin <= 0.25; lander.userData.props[i].rotation.x = t * 6 * (0.3 + spin); });
  });
  // ground crew by the runway
  const c1 = add('c1', MECH, { at: [-9.5, 0.004, RUN_Z + 8.2], yaw: 2.46, face: 'happy' });
  const c2 = add('c2', MECH2, { at: [-12, 0.004, RUN_Z + 8.7], yaw: 2.3, face: 'happy' });
  c1.at(CUT.s7).lookAt(lander).after(TD - CUT.s7 + 0.2).cheer(1.6);
  c2.at(CUT.s7).lookAt(lander).wave({ hand: 'L', dur: 1.5 }).after(TD - CUT.s7 + 0.5).cheer(1.4);
  g.add(at(windsock(6), 16, 0, RUN_Z + 12.5, 0.2), at(lampPole(4.4, false), -14, 0, RUN_Z + 10.5, 0), at(drum('#c44140'), 13.2, 0, RUN_Z + 12.6), at(crate(0.7, 30), 14.3, 0, RUN_Z + 12.2, 0.3));

  // ---- effects: dust, sparks, smoke, glints (all replayed from t) ----
  const DUST = '#b9ae9e';
  const dust = puffs(), sp = sparks();
  g.add(dust.g, sp.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.24, color: DUST, life: 0.55, spread: 0.2, opacity: 0.32, seed: Math.round(e.t * 100) });
  // hammer strikes throw sparks; the sag kicks dust out from under the tyres
  PLATE_T.forEach((pt, i) => sp.burst(pt, i < 4 ? [WEIGH + 0.45, 3.05, 1.14] : [WEIGH + 2.05, 3.2, 1.14], { count: 9, speed: 3.2, life: 0.32, streak: 0.05, dir: [0.2, 0.4, 1], cone: 0.55, seed: i + 1 }));
  for (const z of [3.64, -3.64]) dust.burst(SAG_T + 0.04, [WEIGH + 1.97, 0.25, z], { count: 8, size: 0.6, color: DUST, life: 1.1, spread: 0.9, opacity: 0.45, seed: 3 + z });
  dust.burst(SAG_T + 0.06, [WEIGH - 5.9, 0.3, 0], { count: 7, size: 0.5, color: DUST, life: 1.0, spread: 0.8, opacity: 0.45, seed: 9 });
  // touchdown: a burst under each main wheel, then a fading trail while she brakes
  for (const z of [3.64, -3.64]) {
    dust.burst(TD, [landX(TD) + 1.97, 0.2, RUN_Z + z], { count: 10, size: 0.9, color: DUST, life: 1.3, spread: 1.4, opacity: 0.55, seed: 20 + z });
    for (let k = 1; k <= 9; k++) dust.burst(TD + k * 0.13, [landX(TD + k * 0.13) + 1.5, 0.15, RUN_Z + z], { count: 3, size: 0.5, color: DUST, life: 0.9, spread: 0.5, opacity: 0.4 * (1 - k / 11), seed: 40 + k + z });
  }
  // slow chimney smoke at the hangar, and bright star glints on polished metal when it faces the sun
  const chimney = smoke({ at: [-40, 9.2, -22], rate: 5, life: 5, rise: 1.3, drift: [0.6, 0.2], size: [0.6, 3.4], color: ['#d8d2d6', '#b9b3bf'], opacity: 0.3, seed: 4 });
  g.add(chimney.g);
  const stars = glint([
    { at: [4.15, 2.78, 3.86], size: 0.9, t0: 3.21 }, { at: [4.6, 2.34, 3.42], size: 0.6, t0: 4.15 },
    { at: [WEIGH + 7.2, 4.5, 4.9], size: 1.0, t0: W.tooHeavy + 0.14 }, { at: [WEIGH + 4.2, 2.9, 3.9], size: 0.7, t0: W.armor + 0.22 },
    { at: (t) => [landX(t) + 4.1, 2.75, RUN_Z + 3.86], size: 0.9, t0: TD + 1.8 }, { at: (t) => [landX(t) + 4.55, 2.33, RUN_Z + 3.42], size: 0.6, t0: TD + 2.6 },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); sp.update(t); chimney.update(t); stars.update(t); });

  // ---- cameras: positions in this place's own space ----
  const XC = ROW + 11.2; // the chart's x
  const shots = [
    // ONE flight, a pull-back along one line (no swing): close on Wald counting, then back and up while the camera widens
    // and takes in the clean engine he points at, the laughing mechanic on the stand and the officer
    { name: 'airfield: he counts the holes, and points where they are missing', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 24,
      T: [CUT.s1, W.danger - 0.3, W.missing, CUT.s2],
      pos: [[9.6, 6.2, 3.6], [10.6, 6.3, 4.4], [12.6, 6.3, 5.8], [13.4, 6.3, 6.4]],
      look: [[1.6, 3.0, 1.2], [2.0, 2.8, 1.5], [3.2, 2.5, 2.2], [3.5, 2.4, 2.5]],
      fov: [18, 26, 34, 38], focus: [9.0, 9.8, 10.8, 11.4], K: [62, 80, 120, 150], band: 0.03, pace: 'push' },
    // ONE flight along the apron, a push down one line (z about 3.5): in over the two mechanics hammering plates onto the bomber,
    // over its fuselage to the chart that stands 22 m behind it, and on in to the officers and the steel
    { name: 'airfield: too heavy, so they count the holes', from: CUT.s3, to: CUT.s4, in: 'cut', mood: SUN, shadow: 26,
      T: [CUT.s3, W.tooHeavy + 0.9, W.studied + 0.4, CHART_T, W.mostHoles + 0.16, W.cover - 0.15, CUT.s4],
      pos: [[WEIGH + 12, 5.9, 0.0], [WEIGH + 7.4, 5.9, 0.2], [WEIGH - 8, 5.0, 3.4], [XC + 9.2, 2.9, 3.7], [XC + 7.8, 2.4, 3.9], [XC + 7.2, 2.1, 3.9], [XC + 6.8, 2.0, 3.9]],
      look: [[WEIGH + 0.9, 3.0, 1.2], [WEIGH - 6.0, 3.2, 1.6], [WEIGH - 19, 2.4, 2.4], [XC, 1.5, 3.2], [XC, 1.5, 3.2], [XC, 1.5, 3.2], [XC, 1.5, 3.2]],
      fov: [34, 30, 38, 46, 50, 50, 48], focus: [11.5, 9.4, 11.5, 9.2, 7.8, 7.2, 6.8], K: [120, 120, 120, 110, 90, 70, 70], band: 0.04, pace: 'push', drift: 0.8 },
    // ONE flight down the runway axis: the riddled bomber comes in head-on from far off, touches down and rolls up to the camera,
    // which ends on its untouched engine
    { name: 'airfield: the riddled bomber comes home', from: CUT.s7, to: CUT.end, in: 'flash', mood: SUN_LOW, shadow: 26,
      T: [CUT.s7, TD - 0.1, TD + 1.3, CUT.end],
      pos: [[14, 2.2, RUN_Z + 2.6], [11, 2.3, RUN_Z + 3.4], [9.4, 2.4, RUN_Z + 4.9], [8.8, 2.4, RUN_Z + 5.2]],
      look: [[-40, 2.8, RUN_Z], [-18, 2.4, RUN_Z + 0.6], [0.8, 2.4, RUN_Z + 3.2], [0.8, 2.4, RUN_Z + 3.3]],
      fov: [26, 28, 36, 38], focus: [54, 30, 10.3, 9.3], K: 110, band: 0.04, pace: 'push' },
  ];

  // pill labels, in this place's own space
  const labels = [
    ['TOO HEAVY', { at: [WEIGH + 0.4, 4.7, 1.3], from: W.tooHeavy - 0.4, to: W.tooHeavy + 0.7, rim: '#ff6b5a', icon: 'x', size: 0.075 }],
    ['ARMOUR HERE', { at: [XC - 0.0, 2.55, CZ], from: SLAP_T[0] + 0.15, to: CUT.s4 - 0.05, icon: 'tick', size: 0.05 }],
  ];

  return {
    g, cast, shots, chart, labels,
    update(t) {
      // which spot is on screen: the hero bomber (opening and landing), or the weighbridge and the row
      const apron = between(t, CUT.s3, CUT.s4);
      hills.forEach((h, i) => { h.visible = i === (apron ? 1 : 0); });
      wall.visible = apron;
      wb.visible = row.visible = apron;
      const show = { wald: t < CUT.s2, mech: t < CUT.s2, officer: t < CUT.s2, m1: apron, m2: apron, chief: apron, o1: apron, o2: apron, marker: apron, c1: t >= CUT.s7, c2: t >= CUT.s7 };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      for (const f of timed) f(t);
      cast.update(t);
      if (sagK) for (const [r, drop] of [[m1, 0.2], [m2, 0.145]]) r.actor.g.position.y -= drop * sagK;
    },
    // footfalls and hits, for dust puffs (stage space = this place's space)
    events: () => cast.events(),
    landing: { t: TD, x: landX(TD), z: RUN_Z, at: landX },
  };
}
export { GREEN };
