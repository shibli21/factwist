// 028 place: KING JOHN'S SIEGE CAMP south of Rochester, golden hour. Three flights:
//   s1  hook: close on a fat pig in a pen, back to the king pointing at it with his order, up to the engines and the castle
//   s3  an engine throws: the gunner gives the word, the arm whips over, the stone flies at the castle
//   s6  the king dictates the order to his clerk (date, fattest pigs, least fit to eat), then the pigs come up the road
// The castle is far off to the north (-z). Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, crate, pebbles, tufts, forestHill, grassTex, rng, scatter } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, fire, smoke } from '@kit/toy/fx.js';
import { makePig, ratRun } from '@kit/toy/animals.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeKeep } from '../keep.js';
import { flag, lionsTex, rebelTex, tent, trebuchet, curtain, house, cathedral, barrel, cart, sack, mantlet, stonePile, spear, helm, coif, crown, woodStack, campfire, pen, trough, fieldDesk, stool, shieldProp, spearRack, scroll, staff } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN1 = sunAt(MOOD.GOLDEN, 24, 26), SUN3 = sunAt(MOOD.GOLDEN, 58, 28), SUN6 = sunAt(MOOD.GOLDEN, 40, 30);
const PEN = [-11, 1, -3, 7.5], GATE = [-7.3, -5.3];
const FIRE1 = W.hurled - 0.2; // the engine in flight 3 lets go just before "hurled"
const ROAD = W.eat - 1.6; // the pigs set off up the road
export const KING = { costume: { kind: 'robe', color: '#b3202a', sash: '#f2c54e', trim: '#f4efe2', shirt: '#f4efe2' }, moustache: true, hair: 'short', hairColor: '#4a2a1a' };
const SOLDIER = { costume: { kind: 'mail', surcoat: '#b3202a', emblem: 'lions', mark: '#f2c54e' }, hair: 'short', hairColor: '#2a1d18' };
const CREW = (c) => ({ costume: { kind: 'plain', color: c, button: '#e9d9b8' }, hat: 'cap', hatOpt: { color: '#6a4a3a', band: '#3a2a22' }, hair: 'short', hairColor: '#3a2418', moustache: true });

export function buildCamp() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- ground ----
  g.add(M(new THREE.PlaneGeometry(1400, 1400), mapped(grassTex(7, '#76894a', [340, 340]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.03, 0], cast: false }));
  const dirtT = canvasTex(256, 256, (c, w, h) => { const r = rng(8); c.fillStyle = '#8a7656'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { const v = 96 + r() * 60; c.fillStyle = `rgba(${v},${v * 0.85},${v * 0.64},0.35)`; c.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 4); } for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(60,44,30,0.25)'; c.fillRect(r() * w, r() * h, 3, 18 + r() * 30); } }, { repeat: [1, 1] });
  const dirt = (w, d, x, z, ry = 0) => { const t = dirtT.clone(); t.needsUpdate = true; t.repeat.set(w / 4, d / 4); g.add(M(new THREE.PlaneGeometry(w, d), mapped(t, 0.95), { rot: [-Math.PI / 2, 0, ry], at: [x, 0.004, z], cast: false })); };
  dirt(3.6, 120, -8.2, 66); dirt(40, 4, 2, 10); dirt(4, 36, 2, -8); dirt(30, 6, 0, -16);
  g.add(M(new THREE.PlaneGeometry(PEN[2] - PEN[0] - 0.2, PEN[3] - PEN[1] - 0.2), paint('#5e4630', { roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 }), { rot: [-Math.PI / 2, 0, 0], at: [(PEN[0] + PEN[2]) / 2, 0.008, (PEN[1] + PEN[3]) / 2], cast: false }));
  g.add(tufts([-40, -40, 40, 40], 14000, 4, (x, z) => !(x > PEN[0] && x < PEN[2] && z > PEN[1] && z < PEN[3]) && Math.abs(x + 8.2) > 2.2), pebbles([-12, 8, 14, 12], 2400, 4), pebbles([-10.2, 12, -6.2, 40], 1600, 5));
  g.add(tufts([PEN[0], PEN[1], PEN[2], PEN[3]], 500, 9, null, ['#d8b45a', '#c9a24a', '#e2c26a'])); // straw in the pen

  // ---- the pig pen ----
  g.add(pen(PEN, { gate: GATE, seed: 3 }));
  g.add(at(trough(1.8), -9, 0, 2.2), at(trough(1.4), -4.6, 0, 1.9, 0.2));
  // ---- the king's pavilion and his writing table ----
  g.add(at(tent({ r: 3.4, h: 2.4, roof: 2.8, a: '#b3202a', b: '#f2c54e', seed: 1 }), 7, 0, 1, 0));
  const desk = fieldDesk();
  at(desk, 7, 0, 6.4);
  g.add(desk);
  const PAPER = [7.05, 0.81, 6.45];
  g.add(at(stool(), 7, 0, 5.75));
  const royal = [[10.6, 4.2], [3.4, 3.8], [-2, -9]].map(([x, z], i) => { const f = flag({ w: 2.4, h: 1.7, tex: lionsTex(), pole: 6.2, seed: 3 + i }); at(f.g, x, 0, z, 0.5); g.add(f.g); return f; });
  timed.push((t) => royal.forEach((f) => f.update(t)));
  // other tents round about
  const cols = [['#2c5aa0', '#f1e6cc'], ['#2e7a4a', '#f1e6cc'], ['#c9902e', '#7a2a26'], ['#c23a34', '#f1e6cc']];
  const tr = rng(12);
  [[16, -2], [20, 9], [14, 16], [-18, 12], [-20, -4], [24, -12], [-26, 24], [28, 22], [-6, -32], [10, -36], [32, 4]].forEach(([x, z], i) => { const [a, b] = cols[i % 4]; g.add(at(tent({ r: 2.2 + tr() * 1.1, h: 1.9, roof: 2.1 + tr() * 0.6, a, b, seed: 20 + i }), x, 0, z, tr() * 6)); });
  // stores, fires, weapons
  g.add(at(barrel(), 2.6, 0, 7.4), at(barrel(0.95, 0.34, '#7a4a2a', 2), 3.3, 0, 8.1), at(barrel(0.95, 0.34, '#8a5a34', 3), 2.4, 0, 8.4, 0.5), at(sack(), 11.2, 0, 7.5), at(sack(1.1, '#b8a27a'), 11.9, 0, 8.0, 0.6), at(sack(0.95), 11.5, 0, 8.7, 1.2));
  g.add(at(crate(0.7, 3, '#9a7a50'), 12.6, 0, 6.2, 0.3), at(crate(0.6, 4, '#9a7a50'), 12.5, 0.7, 6.3, -0.2), at(cart({ load: 'stones' }), -14, 0, -14, 0.8), at(cart({ load: 'hay' }), 14, 0, 12.5, -0.6), at(woodStack(10, 3), 16, 0, 16, 0.2));
  g.add(at(spearRack(5, 1), 2.8, 0, 3.6, 0.1));
  for (const [x, z, ry, c] of [[3.6, 4.6, 0.3, '#b3202a'], [4.4, 4.7, -0.2, '#2c5aa0'], [12.2, 3.6, -0.4, '#b3202a']]) { const sh = shieldProp(c, '#f2c54e'); at(sh, x, 0.62, z, ry); sh.rotation.x = -0.25; g.add(sh); }
  const cf = campfire();
  at(cf, 13.5, 0, 13.5);
  g.add(cf);
  const flame = fire({ at: [13.5, 0.25, 13.5], size: 0.7, rate: 40, smokeLife: 2.2, smokeSize: [0.4, 1.6], rise: 0.9, drift: [0.4, 0.3], seed: 4 });
  g.add(flame.g);
  timed.push((t) => flame.update(t));

  // ---- the engines, aimed north at the castle ----
  const engines = [[2, -22, [FIRE1]], [-16, -27, [1.2, 18]], [17, -26, [7.5]]].map(([x, z, fires], i) => { const tb = trebuchet({ fires, seed: i + 4 }); at(tb.g, x, 0, z, Math.PI); g.add(tb.g); return tb; });
  timed.push((t) => engines.forEach((e) => e.update(t)));
  for (const [x, z] of [[-17, -36], [-4, -33], [8, -34], [20, -35]]) g.add(at(mantlet(), x, 0, z, Math.PI));
  for (const [x, z] of [[5.6, -18], [-12.4, -23], [20.4, -22]]) g.add(at(stonePile(16, Math.round(x)), x, 0, z));

  // ---- the castle on its rise to the north, the town, a forested ridge behind; another ridge to the south ----
  const far = new THREE.Group();
  at(far, 0, 0, -175);
  far.add(M(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), mapped(grassTex(3, '#728a4a', [30, 30]), 1), { scale: [80, 5, 60], cast: false }));
  const fk = makeKeep({ corner: 'square', seed: 6 });
  at(fk.g, 0, 4.6, 0);
  far.add(fk.g);
  const fc = curtain([[-30, -26], [2, -34], [30, -22], [34, 8], [22, 30], [-8, 34], [-32, 18]], { seed: 4, gaps: [3] });
  fc.position.y = 3.6;
  far.add(fc);
  const rebelFlag = flag({ w: 3.2, h: 2.1, tex: rebelTex(), pole: 5, seed: 9 });
  at(rebelFlag.g, -6.3, 32.6, 6.3);
  far.add(rebelFlag.g);
  timed.push((t) => rebelFlag.update(t));
  for (let i = 0; i < 10; i++) far.add(at(house({ w: 5, d: 4, h: 3.5, seed: 40 + i }), 46 + (i % 5) * 10, 0, -20 + Math.floor(i / 5) * 14, 0.2 * i));
  far.add(at(cathedral(), 72, 0, -40));
  g.add(far);
  const ridgeN = forestHill({ w: 420, h: 70, d: 150, trees: 20000, seed: 31, size: 0.42 });
  at(ridgeN, 0, -6, -330);
  const ridgeS = forestHill({ w: 360, h: 60, d: 140, trees: 16000, seed: 32, size: 0.4 });
  at(ridgeS, -150, -6, 170, Math.PI * 0.78);
  g.add(ridgeN, ridgeS);

  // ---- the pigs: in the pen for the hook (a look ahead), coming up the road in flight s6 ----
  const pr = rng(21);
  const PIGC = [['#f2a9a2', null], ['#e9998f', '#3a2c2e'], ['#c98a62', null], ['#f2b3a8', '#4a3430'], ['#3e3236', null], ['#f2a9a2', '#3a2c2e']];
  const pigs = Array.from({ length: 12 }, (_, i) => {
    const [color, spots] = PIGC[i % PIGC.length];
    const p = makePig({ size: 1.05 + pr() * 0.3, color, spots, seed: i + 1 });
    g.add(p.g);
    const penAt = i === 0 ? [-6.3, 0, 6.0, 0.05] : [PEN[0] + 1.0 + pr() * (PEN[2] - PEN[0] - 2), 0, PEN[1] + 1.0 + pr() * (PEN[3] - PEN[1] - 2.4), pr() * 6.28];
    const lane = (i % 3 - 1) * 0.75, row = Math.floor(i / 3);
    const path = [[-8.2 + lane, 0, 25 + row * 1.6 + pr() * 0.4], [-8.2 + lane * 0.8, 0, 8.5 + row * 1.5]];
    return { p, penAt, path, root: i % 3 === 1 };
  });
  timed.push((t) => {
    for (const q of pigs) {
      if (t < CUT.s3) { at(q.p.g, q.penAt[0], 0, q.penAt[2], q.penAt[3]); q.p.g.rotation.x = 0; q.p.pose({ walk: 0, t, root: q.root ? 0.5 + 0.5 * Math.sin(t * 1.2) : 0 }); }
      else ratRun(q.p, t, { path: q.path, t0: ROAD, speed: 1.6, accel: 0.4 });
    }
  });

  // ---- people ----
  const king = add('king', KING, { at: [-3.2, 0, 7.9], yaw: -0.55, face: 'smug' });
  crown(king.actor);
  const order = scroll();
  g.add(order);
  cast.attach(order, -10, king.actor.sockets.handL, { pos: [0, 0.02, 0.04], rot: [0, 0, 0.2] });
  king.at(-10).carry({ hand: 'L', carry: [0.38, -0.3, 0.45] });
  king.at(0.4).lookAt([-6.3, 0.6, 6], { dur: 1.5 });
  king.at(W.sentFor - 0.25).point([-6.4, 0.6, 5.6], { hand: 'R', hold: 1.3 }).lookAt([-1, 1.7, 14], { dur: 1.4 });
  // s6: at the table, dictating
  king.at(CUT.s3 + 1).stand({ at: [8.7, 0, 6.85], yaw: -1.05 });
  king.at(CUT.s6).lookAt(PAPER, { dur: 1.6 }).says(1.2);
  king.at(W.late + 0.6).lookAt([11, 1.7, 13], { dur: 1.6 });
  king.at(W.order - 0.25).point(PAPER, { hand: 'R', hold: 0.9 }).lookAt(PAPER, { dur: 1.0 });
  king.at(W.fattest - 0.8).says(2.6).lookAt([10, 1.7, 12], { dur: 2.6 }).face('smug');
  king.at(W.least - 0.2).shrug(0.9);
  king.at(W.brought - 0.4).point([-8.2, 1, 22], { hand: 'R', hold: 1.4 }).lookAt([-8.2, 1, 22], { dur: 1.6 });
  const clerk = add('clerk', { costume: { kind: 'robe', color: '#5a4a3a', sash: '#3a2a22', trim: '#e9dfc6' }, hair: 'tuft', hairColor: '#7a5a3a' }, { at: [7, 0, 5.75], yaw: 0, face: 'calm' });
  clerk.at(-10).sit({ seat: 0.5 });
  clerk.at(CUT.s6 + 0.1).write(PAPER, { hand: 'R', dur: 2.0 });
  clerk.at(W.order - 0.3).tap([PAPER[0] - 0.2, 0.83, PAPER[2] + 0.18], [W.order + 0.05], { hand: 'R', lift: 0.4 });
  clerk.at(W.order + 0.6).write(PAPER, { hand: 'R', dur: 2.4 });
  clerk.at(W.least + 0.3).lookAt([8.7, 1.6, 6.9], { dur: 1.2 }).face('worried');
  const guard = add('guard', SOLDIER, { at: [4.3, 0, 5.4], yaw: 0.35, face: 'stern' });
  helm(guard.actor); coif(guard.actor);
  const gsp = spear(2.3, { inked: true });
  g.add(gsp);
  cast.attach(gsp, -10, guard.actor.sockets.handR, { pos: [0, -0.7, 0] });
  guard.at(W.fattest + 0.2).lookAt([8.7, 1.6, 6.9], { dur: 1.4 }).face('wide');
  // the engine crew (s3)
  const gunner = add('gunner', { ...SOLDIER, costume: { kind: 'mail', surcoat: '#b3202a', emblem: 'cross', mark: '#f2c54e' } }, { at: [5.0, 0, -19.6], yaw: 0.95, face: 'angry' });
  helm(gunner.actor); coif(gunner.actor);
  gunner.at(CUT.s3 - 0.3).point([0, 40, -170], { hand: 'R', hold: 0.55 }).says(0.4);
  gunner.at(FIRE1 + 0.15).lookAt([0, 14, -60], { dur: 1.4 }).face('smug');
  const puller = add('puller', CREW('#7a5a3a'), { at: [-0.7, 0, -17.5], yaw: Math.PI / 2, face: 'stern' });
  puller.at(FIRE1 - 0.45).pullLever([0.7, 0.95, -17.5], { hand: 'R', dir: [-1, 0, 0], dist: 0.4, dur: 0.3, hold: 0.6 });
  puller.at(FIRE1 + 0.35).lookAt([0, 12, -60], { dur: 1.0 });
  const loader = add('loader', CREW('#4a6a8a'), { at: [6.2, 0, -12.8], yaw: -0.4, face: 'calm' });
  loader.at(FIRE1 - 0.35).lookAt([2, 6, -24], { dur: 1.8 }).face('wide');
  // the swineherd and his staff (s6), and in the pen for the hook
  const herd = add('herd', { costume: { kind: 'plain', color: '#8a6a3a', button: '#5a3a22' }, hat: 'cap', hatOpt: { color: '#5a6a3a', band: '#3a2a22' }, hair: 'short', hairColor: '#7a4a2a' }, { at: [-2.4, 0, 3.2], yaw: -1.2, face: 'happy' });
  const st = staff(1.5);
  g.add(st);
  cast.attach(st, -10, herd.actor.sockets.handR, { pos: [0, 0, 0] });
  herd.at(CUT.s3 + 1).stand({ at: [-6.4, 0, 27.4], yaw: Math.PI });
  herd.at(ROAD).walkTo([-6.5, 0, 21.2], { speed: 1.5 });
  herd.at(W.brought).wave({ hand: 'L', dur: 1.0 });

  // dust under feet and trotters
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' && e.t > CUT.s6) dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 3, size: 0.24, color: '#b9a88a', life: 0.55, spread: 0.2, opacity: 0.32, seed: Math.round(e.t * 100) });
  for (let k = 0; k < 18; k++) { const tt = ROAD + 0.3 + k * 0.22, q = pigs[k % 12], pp = new THREE.Vector3(); void pp; dust.burst(tt, [-8.2 + ((k % 3) - 1) * 0.7, 0.05, 25 - (tt - ROAD) * 1.6 + Math.floor((k % 12) / 3) * 1.6], { count: 3, size: 0.35, color: '#b9a88a', life: 0.8, spread: 0.35, opacity: 0.3, seed: 80 + k }); void q; }
  timed.push((t) => dust.update(t));
  const smokes = [[-22, 6], [18, 20], [26, -6]].map(([x, z], i) => { const s = smoke({ at: [x, 0.5, z], rate: 3, life: 6, rise: 1.3, drift: [0.5, -0.3], size: [0.8, 5], color: ['#cfc8cc', '#a9a2ae'], opacity: 0.32, seed: 90 + i }); g.add(s.g); return s; });
  timed.push((t) => smokes.forEach((s) => s.update(t)));
  void scatter; void G;

  // ---- flights ----
  const shots = [
    { name: 'camp: a fat pig; the king points at it with his order; the engines and the castle', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN1, shadow: 18,
      T: [CUT.s1, 1.26, 2.35, CUT.s2],
      pos: [[-6.25, 1.0, 8.8], [-4.6, 1.9, 11.8], [-2.2, 2.6, 13.8], [-1.0, 3.0, 15.0]],
      look: [[-6.25, 0.62, 6.2], [-5.0, 1.0, 6.4], [-4.3, 1.5, 5.8], [-3.4, 2.6, -8]],
      fov: [30, 31, 33, 35], focus: [2.65, 6.0, 8.4, 9.5], K: [80, 70, 60, 50], band: 0.04 },
    { name: 'camp: the engine throws', from: CUT.s3, to: CUT.s4, in: 'whip', dir: -1, mood: SUN3, shadow: 22,
      T: [CUT.s3, 8.56, 9.11, CUT.s4],
      pos: [[11.5, 2.4, -10.5], [11.2, 3.2, -11.4], [10.8, 3.8, -12.0], [10.4, 4.2, -12.5]],
      look: [[2.5, 2.8, -19.5], [2.0, 4.6, -21], [1.4, 5.8, -24], [1.0, 6.2, -27]],
      fov: [36, 38, 40, 40], focus: [12, 12.5, 16, 24], K: 60, band: 0.04 },
    { name: 'camp: the king dictates the order; the pigs come up the road', from: CUT.s6, to: CUT.s7, in: 'flash', mood: SUN6, shadow: 18,
      T: [CUT.s6, 21.62, 23.08, 24.54, 25.36, 26.09, CUT.s7],
      pos: [[11.5, 2.6, 14.0], [9.8, 2.3, 11.6], [8.0, 2.4, 10.6], [7.4, 2.4, 10.8], [4.2, 2.4, 12.4], [-2.2, 1.9, 14.2], [-3.6, 1.6, 13.0]],
      look: [[7.6, 1.3, 6.2], [7.4, 1.2, 6.2], [7.6, 1.15, 6.5], [7.6, 1.2, 6.6], [-6, 1.0, 17], [-8.2, 0.8, 21], [-8.0, 0.7, 20]],
      fov: [34, 32, 31, 31, 34, 34, 34], focus: [8.9, 6.0, 3.9, 4.1, 6, 8.4, 8.3], K: 70, band: 0.04 },
  ];
  const labels = [
    ['40 FAT PIGS', { at: [-6.8, 2.5, 4.6], from: W.forty, to: CUT.s2 - 0.05, size: 0.06, rim: '#ffb0a8' }],
    ['25 NOVEMBER 1215', { at: [7.1, 2.3, 6.2], from: W.november, to: W.fattest - 0.25, size: 0.05 }],
    ['THE FATTEST PIGS', { at: [7.3, 2.1, 6.9], from: W.fattest - 0.05, to: W.eat + 0.25, size: 0.05, rim: '#ffb0a8' }],
    ['LEAST FIT TO EAT', { at: [7.3, 1.83, 6.9], from: W.least, to: W.eat + 0.25, size: 0.046, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const r of cast.roles) {
        const n = r.name;
        r.actor.g.visible = n === 'king' ? t < CUT.s3 || t >= CUT.s6 : n === 'clerk' || n === 'guard' ? t >= CUT.s6 : n === 'herd' ? t >= CUT.s6 : true;
      }
      ridgeS.visible = t >= CUT.s6;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
