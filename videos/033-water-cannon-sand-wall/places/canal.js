// 033 place: the SUEZ CANAL. The canal runs along x; the water is at y = 0. The east bank's sand wall has its toe in
// the water at z = TOE and rises toward -z; the west (Egyptian) bank is the low palm-lined shore at z > 14.
// Four flights (visits), one per time:
//   CUT.s2  after 1967: two Egyptian soldiers watch the wall; the camera crosses the water and climbs the face
//   CUT.s6  October 1973: assault boats cross and reach the toe; the pump pontoons come in
//   CUT.s8  the officer on a pontoon; the water cannons wash out the face, which breaks apart and slides down
//   CUT.s10 the gap: the wall was still just sand
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, drum, crate, sandbags, pebbles, tufts, signTex, poleLine, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, sparks, glint } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { waterJet } from '@kit/toy/jet.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeSandWall, slumpChunks, pumpPontoon, rubberBoat, paddle, palm, binocs, sandTex, SAND, CANAL } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const TOE = -14, BX = 0;
const between = (t, a, b) => t >= a && t < b;
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

// the breach: the lower face goes from "washed", the upper face breaks on "broke", the gap is open a few seconds on
export const BREACH = { x: BX, w: 9, w1: 3.4, t0: W.water3 - 0.05, tb: W.broke, t1: W.down + 3 };
const JET_ON = W.canal3 - 0.15, JET_OFF = W.here + 1.2;

// Egyptian khaki and olive
export const KHAKI = '#b49a68', OLIVE = '#6f7448';
export const SOLDIER = { costume: { kind: 'uniform', cloth: KHAKI, shirt: '#c9b98a', tie: '#7a6a44', ribbons: false }, hat: 'helmet', hatOpt: { color: OLIVE } };
export const OFFICER = { costume: { kind: 'uniform', cloth: KHAKI, shirt: '#d8c79a', tie: '#5b4a2e', ribbons: false }, hat: 'peaked', hatOpt: { color: '#8a7448', band: '#4a3a22' }, moustache: true, hairColor: '#2b2420' };
export const CREW = { costume: { kind: 'overalls', denim: '#5f6f4a', shirt: '#d8c79a' }, hat: 'helmet', hatOpt: { color: '#c9a23a' }, hairColor: '#2b2420' };

const SUN = sunAt(MOOD.GOLDEN, -55, 24);
const SUN_X = sunAt(MOOD.GOLDEN, -35, 22); // the crossing and the cannons: the afternoon sun behind the Egyptians
const SUN_END = sunAt(MOOD.GOLDEN, -40, 14);

export function buildCanal() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ================= water, banks, wall =================
  const sea = makeSea({ size: 900, color: CANAL, chop: 0.55, swell: 18, ripple: 5, patches: 0.06, seed: 3 });
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const wall = makeSandWall({ x0: -170, x1: 170, toe: TOE, H: 10, face: 7, crest: 3, back: 10, ground: 2.2, depth: 64, breaches: [BREACH], seed: 3, fine: [-26, 26] });
  g.add(wall.g);
  timed.push((t) => wall.update(t));
  // scrub along the crest and the back slope breaks the skyline
  const scrub = tufts([-170, TOE - 9.9, 170, TOE - 7.3], 1500, 13, (x) => Math.abs(x - BX) > 11, ['#9a9a5a', '#8a8a4c', '#a8a26a', '#7a7a48']);
  scrub.scale.set(1, 2.4, 1); scrub.position.y = 9.9;
  g.add(scrub);
  const chunks = slumpChunks(wall, { x: BX, w: 2.6, tb: BREACH.tb, n: 11, seed: 8 });
  g.add(chunks.g);
  timed.push((t) => chunks.update(t));
  // the desert behind the wall: flat sand and far dunes
  const desert = M(new THREE.PlaneGeometry(900, 700), mapped(sandTex(5, '#d4b07a', [90, 70]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 2.1, TOE - 64 - 350], cast: false });
  g.add(desert);
  const r = rng(11);
  for (let i = 0; i < 22; i++) g.add(M(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), matte(['#d6b37d', '#cfa874', '#dcbc88'][i % 3], 1), { at: [-300 + i * 28 + r() * 10, 1.9, TOE - 110 - r() * 160], scale: [30 + r() * 30, 6 + r() * 9, 18 + r() * 20], cast: false }));

  // west bank: a stone revetment up from the water, then a sandy shore with grass, a road and palms
  const stone = canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#8f8576'; c.fillRect(0, 0, w, h);
    const rr = rng(4);
    for (let y = 0; y < h; y += 16) for (let x = -(y % 32); x < w; x += 32) { const v = 120 + rr() * 50; c.fillStyle = `rgb(${v},${v - 8},${v - 20})`; c.fillRect(x + 1, y + 1, 30, 14); }
  }, { repeat: [120, 2] });
  const revGeo = new THREE.BufferGeometry();
  revGeo.setAttribute('position', new THREE.Float32BufferAttribute([-200, -1.2, 12.6, 200, -1.2, 12.6, -200, 1.21, 15.6, 200, 1.21, 15.6], 3));
  revGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
  revGeo.setIndex([0, 2, 1, 1, 2, 3]);
  revGeo.computeVertexNormals();
  const rev = M(revGeo, mapped(stone, 0.8), { cast: false });
  g.add(rev);
  g.add(M(new THREE.PlaneGeometry(400, 300), mapped(sandTex(7, '#cdb487', [100, 75]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 1.2, 15.5 + 150], cast: false }));
  const road = M(new THREE.PlaneGeometry(400, 4), matte('#9b8e7c', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, 1.215, 24], cast: false });
  g.add(road);
  const onShore = (x, z) => z > 16 && Math.abs(z - 24) > 2.4;
  g.add(tufts([-60, 16, 60, 40], 5000, 6, onShore, ['#8f9a52', '#7d8a48', '#a2a35e', '#6f7d44']), pebbles([-50, 15.8, 50, 22], 1400, 7, ['#a39282', '#8f7f70', '#b8a690', '#7a6c60']));
  // tufts and pebbles are made at y = 0: lift them onto the shore
  g.children.slice(-2).forEach((o) => { o.position.y = 1.2; });
  // palms, low houses, telegraph poles, a parked car along the road
  [[-30, 30], [-22, 19], [-14, 27], [-9, 19.5], [3, 28], [8, 19], [14, 26], [21, 19.5], [28, 29], [36, 20], [-40, 21], [44, 27]].forEach(([x, z], i) => g.add(at(palm(6 + (i % 4) * 0.8, i + 1), x, 1.2, z)));
  const house = (w, h, d, color) => {
    const hg = G(M(rbox(w, h, d, 0.08), matte(color, 0.9), { at: [0, h / 2, 0] }), M(rbox(w + 0.2, 0.18, d + 0.2, 0.04), matte('#b39a78', 0.9), { at: [0, h + 0.05, 0] }));
    for (let k = 0; k < Math.floor(w / 1.6); k++) hg.add(M(rbox(0.6, 0.8, 0.05, 0.02), matte('#3a4a5a', 0.4), { at: [-w / 2 + 1 + k * 1.6, h * 0.6, d / 2 + 0.01] }));
    hg.add(M(rbox(0.9, 1.8, 0.05, 0.02), paint('#2f6a8a'), { at: [w / 2 - 0.8, 0.9, d / 2 + 0.02] }));
    return hg;
  };
  g.add(at(house(6, 3.2, 4, '#e2cfa8'), -18, 1.2, 33), at(house(5, 2.8, 4, '#d9b98f'), 10, 1.2, 34), at(house(7, 3.6, 5, '#ead9b6'), 26, 1.2, 36));
  const poles = poleLine([-60, 1.2, 21.5], [60, 1.2, 21.5], 9, 6);
  g.add(poles);
  const car = makeCar({ color: '#6f7448', kind: 'sedan', detail: false });
  g.add(at(car, 16, 1.2, 25.2, 0.1));
  // the observation post: sandbags, an ammunition-free crate, drums, a field telephone box
  g.add(at(sandbags(8, 3, 3), -0.2, 1.2, 15.9, 0), at(sandbags(5, 2, 4), -4.6, 1.2, 16.6, 0.5));
  g.add(at(drum('#6f7448'), 4.2, 1.2, 17.6), at(drum('#c44140'), 4.8, 1.2, 18.1), at(crate(0.7, 3, '#9a7a4a'), 3.1, 1.2, 18.5, 0.3), at(crate(0.5, 4, '#9a7a4a'), -3.2, 1.2, 18.4, 0.6));
  // SUEZ CANAL sign on two posts, readable from both sides
  const signM = mapped(signTex(['SUEZ CANAL'], { w: 768, h: 192, bg: '#1f4f7a', fg: '#f4efe2', border: '#f4efe2' }), 0.6);
  const sign = G(M(rbox(3.2, 0.82, 0.08, 0.02), matte('#1f4f7a', 0.6), { at: [0, 2.2, 0] }), M(new THREE.PlaneGeometry(3.1, 0.76), signM, { at: [0, 2.2, 0.045], cast: false }), M(new THREE.PlaneGeometry(3.1, 0.76), signM, { at: [0, 2.2, -0.045], rot: [0, Math.PI, 0], cast: false }));
  for (const s of [-1, 1]) sign.add(M(cyl(0.06, 2.2, 10), steel(0.4), { at: [s * 1.3, 1.1, 0] }));
  g.add(at(sign, 7.5, 1.2, 17.6, -0.25));
  // reeds along the waterline on the west side
  g.add(at(tufts([-60, -0.6, 60, 0.6], 1800, 9, null, ['#7d8a48', '#8f9a52', '#6a7a40']), 0, 0.05, 13.0));

  // ================= the 1967-1973 watch: two soldiers on the west bank =================
  const s1 = cast.add('s1', makeStickman(SOLDIER), { at: [-1.2, 1.2, 16.9], yaw: -2.6, face: 'stern' });
  const s2 = cast.add('s2', makeStickman({ ...SOLDIER, moustache: true }), { at: [0.6, 1.2, 17.3], yaw: -2.75, face: 'calm' });
  const bn = binocs();
  g.add(bn);
  cast.attach(bn, -10, s1.actor.sockets.handR, { pos: [0.03, 0.02, 0.06], rot: [0, 0, 0] });
  const WALL_PT = [-18, 7, -20];
  s1.at(CUT.s2 - 0.5).lookAt(WALL_PT, { dur: 4 }).binoculars(5.2, { face: 'stern' });
  s2.at(CUT.s2 - 0.5).lookAt(WALL_PT, { dur: 3 });
  s2.at(W.israel - 0.2).point(WALL_PT, { hand: 'R', hold: 2.0 }).face('worried');
  s1.at(W.egypt - 0.3).lookAt(s2, { dur: 1.6 }).face('worried');

  // ================= October 1973: boats, pontoons, the officer =================
  const boatX = [-17, -9.5, 9, 16.5], boats = [];
  boatX.forEach((x, k) => {
    const b = rubberBoat({ seed: k + 1 });
    b.rotation.y = Math.PI / 2; // nose toward -z (the wall)
    g.add(b);
    const arr = W.reached + 0.25 * k - 0.4;
    const zAt = (t) => { const s = arr - t, d = s > 0.6 ? s - 0.3 : s > 0 ? (s * s) / 1.2 : 0; return TOE + 2.5 + 3.6 * d; };
    const riders = [];
    if (k < 3) for (let i = 0; i < 3; i++) {
      const seat = b.userData.seats[i];
      const a = makeStickman({ ...SOLDIER, D: 0.55 });
      b.add(a.g);
      const rr = cast.add(`b${k}${i}`, a, { at: [seat[0], 0.12, seat[2]], yaw: Math.PI / 2, face: 'stern' });
      rr.at(-10).sit({ seat: 0.3, at: [seat[0], 0.12, seat[2]], yaw: Math.PI / 2 });
      const p = paddle();
      g.add(p);
      cast.attach(p, -10, a.sockets.handR, { pos: [0, 0, 0.04], rot: [0.3, 0, 0.2] });
      rr.at(-10).carry({ hand: 'R', carry: [0.5, -0.3, 0.45] });
      riders.push(rr);
    }
    boats.push({ b, zAt, x, k, riders });
  });
  timed.push((t) => {
    for (const o of boats) {
      const z = o.zAt(t), bb = bob(t, o.k + 2, 0.6);
      o.b.position.set(o.x, bb.y + 0.02, z);
      o.b.rotation.set(bb.roll, Math.PI / 2, bb.pitch);
    }
  });
  // pontoons: they float in during the crossing and hold station at the toe, monitors aimed at the face
  const P = [
    { x: 4.2, z: -9.3, yaw: 0.28, from: [18, -4], seed: 1 },
    { x: -4.6, z: -9.6, yaw: -0.3, from: [-18, -5], seed: 2 },
  ].map((o) => {
    const p = pumpPontoon({ seed: o.seed });
    g.add(p);
    const arrive = CUT.s7 - 0.6;
    const posAt = (t) => { const k = smooth((t - (arrive - 4.2)) / 4.2); return [o.from[0] + (o.x - o.from[0]) * k, o.from[1] + (o.z - o.from[1]) * k]; };
    return { ...o, p, posAt, arrive };
  });
  const heave = (t, i) => 0.03 * Math.sin(t * 1.3 + i * 2) + 0.015 * Math.sin(t * 2.3 + i);
  timed.push((t) => {
    P.forEach((o, i) => {
      const [x, z] = o.posAt(t);
      o.p.position.set(x, heave(t, i), z);
      o.p.rotation.y = o.yaw;
      o.p.userData.fly.rotation.x = t * 18; // the engine runs
    });
  });
  // world point of something on a pontoon (local), at its station (it holds still from CUT.s8 on)
  const onP = (o, local, t) => {
    const c = Math.cos(o.yaw), s = Math.sin(o.yaw);
    return [o.x + local[0] * c + local[2] * s, local[1] + heave(t, P.indexOf(o)), o.z - local[0] * s + local[2] * c];
  };
  // a canal point as a pontoon sees it (actors on a pontoon live in its space)
  const loc = (o, [x, y, z]) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), dx = x - o.x, dz = z - o.z; return [dx * c - dz * s, y, dx * s + dz * c]; };
  // the crew at the monitors, the officer at the port rail of the first pontoon
  const crew = P.map((o, i) => {
    const a = makeStickman({ ...CREW, moustache: i === 1 });
    o.p.add(a.g);
    const rr = cast.add(`crew${i}`, a, { at: [0.15, o.p.userData.deckY, -0.85], yaw: Math.PI, face: 'stern' });
    rr.at(-10).reach(o.p.userData.barrel, { hand: 'R' });
    rr.at(-10).reach(o.p.userData.barrel, { hand: 'L' });
    rr.at(JET_ON - 0.2).lookAt(loc(o, [BX, 4, TOE - 4]), { dur: 1 });
    return rr;
  });
  const offA = makeStickman(OFFICER);
  P[0].p.add(offA.g);
  const officer = cast.add('officer', offA, { at: [-0.85, P[0].p.userData.deckY, 0.4], yaw: -2.2, face: 'calm' });
  const L0 = (p) => loc(P[0], p), CREST = L0([BX - 1, 10.5, TOE - 8]);
  officer.at(CUT.s6).lookAt(CREST, { dur: 3 });
  officer.at(W.now - 0.2).lookAt(CREST, { dur: 3.5, eyes: 1 }).face('wide');
  officer.at(W.water3 + 0.4).lookAt(L0([BX, 3, TOE - 3]), { dur: 2.6 });
  officer.at(W.broke - 0.25).turnTo(L0([8, 0, -1]), { dur: 0.45 });
  officer.at(W.broke).gasp(1.3);
  officer.at(W.broke + 0.1).lookAt(L0([BX, 5, TOE - 4]), { dur: 1.2 });
  officer.at(W.slid + 0.3).lookAt(L0([BX, 1, TOE + 0.5]), { dur: 2 }).face('shock');
  // last line: he looks into the gap, then shakes his head slowly
  officer.at(CUT.s10 - 0.6).turnTo(L0([9.5, 0, -2.5]), { dur: 0.5 });
  officer.at(CUT.s10).lookAt(L0([BX, 2.5, TOE - 6]), { dur: 1.0 }).face('think');
  officer.at(W.wall3 - 0.1).lookAt(L0([9.0, 3.0, -4.6]), { dur: 2.0 }).face('deadpan');
  officer.at(W.still - 0.1).shakeHead(2, { dur: 1.1 });

  // ================= the water cannons =================
  const hitX = [BX + 1.2, BX - 1.4];
  const jets = P.map((o, i) => {
    const hd = (t) => 0.6 + 2.4 * smooth((t - BREACH.t0) / (BREACH.tb - BREACH.t0)) + 4 * smooth((t - BREACH.tb) / 3);
    const to = (t) => { const d = hd(t), x = hitX[i] + 0.5 * Math.sin(t * 1.7 + i); return [x, Math.max(0.2, wall.heightAt(x, d, t) + 0.6 + 1.2 * (1 - smooth((t - BREACH.t0) / 2))), TOE - d]; };
    const j = waterJet({ from: (t) => onP(o, o.p.userData.nozzle, t), to, arc: 1.3, r: [0.07, 0.34], on: [JET_ON + i * 0.18, JET_OFF], speed: 18, seed: i + 1 });
    g.add(j.g);
    timed.push((t) => j.update(t));
    return j;
  });
  // muddy water pouring out of the gap and spreading on the canal
  const plumeTex = canvasTex(256, 256, (c, w, h) => {
    const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(150,110,70,0.85)'); gr.addColorStop(0.6, 'rgba(150,112,72,0.45)'); gr.addColorStop(1, 'rgba(150,112,72,0)');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
  });
  const plume = M(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: plumeTex, transparent: true, depthWrite: false, roughness: 0.6 }), { rot: [-Math.PI / 2, 0, 0], cast: false });
  plume.renderOrder = 1;
  g.add(plume);
  timed.push((t) => {
    const k = smooth((t - BREACH.t0) / 6);
    plume.visible = k > 0;
    plume.position.set(BX, 0.03, TOE + 1.2 + 3 * k);
    plume.scale.set(4 + 16 * k, 3 + 9 * k, 1);
  });
  // effects: engine exhaust, sand dust as the face goes, splashes where the lumps land, footfall dust
  const dust = puffs(), splash = sparks({ gain: 1.3 }), slurry = puffs();
  g.add(dust.g, splash.g, slurry.g);
  for (let k = 0; k < 6; k++) dust.burst(BREACH.tb + 0.15 * k, [BX + (k - 2.5) * 1.1, 6 - k * 0.7, TOE - 4.5 + k * 0.5], { count: 6, size: 1.6, color: '#d8c09a', life: 1.6, spread: 1.8, opacity: 0.55, rise: 0.4, seed: 30 + k });
  for (let k = 0; k < 8; k++) splash.burst(BREACH.tb + 0.75 + 0.1 * k, [BX + (k - 4) * 0.7, 0.1, TOE + 1.0 + (k % 3) * 0.6], { count: 14, speed: 5, life: 0.9, gravity: 9.8, color: ['#ffffff', '#cfe3f0'], streak: 0.05, width: 0.05, dir: [0, 1, 0.3], cone: 0.5, seed: 50 + k });
  for (let tt = BREACH.t0 + 0.6; tt < JET_OFF + 2; tt += 0.3) slurry.burst(tt, [BX + Math.sin(tt * 3) * 1.5, 0.2, TOE + 0.6], { count: 3, size: 0.9, color: '#a88a62', life: 1.4, spread: 0.9, opacity: 0.5, rise: 0.05, drift: [0, 0, 1.2], seed: Math.round(tt * 10) });
  const exhausts = P.map((o, i) => { const s = smoke({ at: (t) => onP(o, o.p.userData.exhaust, t), rate: 6, life: 2.6, rise: 0.9, drift: [0.4, 0.2], size: [0.2, 1.4], color: ['#8d8890', '#c9c3c8'], opacity: 0.32, from: CUT.s6 - 3, seed: 5 + i }); g.add(s.g); return s; });
  const stars = glint([{ at: (t) => onP(P[0], P[0].p.userData.nozzle, t), size: 0.6, t0: W.see2, dur: 0.35 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); splash.update(t); slurry.update(t); exhausts.forEach((s) => s.update(t)); stars.update(t); });

  // ================= the flights =================
  const shots = [
    // after 1967: the soldiers on the west bank watch; up over them, across the water, and up the face of the wall
    { name: 'canal: the sand wall across the water', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN, shadow: 40,
      T: [CUT.s2, W.y1967, 5.3, W.eastern + 0.8, 8.0, W.steep + 0.4, W.solid, CUT.s3],
      pos: [[-6.2, 2.6, 14.4], [-5.6, 3.4, 15.0], [-3.0, 6.5, 19.5], [2.0, 9.0, 25.0], [3.0, 6.0, 13.0], [2.0, 3.0, -1.0], [-1.0, 1.3, -9.0], [-2.5, 0.9, -11.2]],
      look: [[-0.3, 2.1, 17.0], [-0.4, 2.2, 16.6], [-4.0, 3.5, 4.0], [-14, 4.0, -16], [-15, 4.5, -17], [-13, 5.5, -18], [-12, 7, -19], [-11, 9, -19.5]],
      fov: [32, 33, 36, 36, 36, 38, 44, 48], focus: [6.0, 5.6, 18, 42, 30, 19, 11, 9], K: [70, 60, 30, 25, 30, 45, 70, 80], band: 0.03 },
    // October 1973: boats coming across toward the camera at the toe, then up to see the whole crossing
    { name: 'canal: the crossing', from: CUT.s6, to: CUT.s7, in: 'flash', mood: SUN_X, shadow: 50,
      T: [CUT.s6, W.october + 0.3, W.reached + 0.2, CUT.s7],
      pos: [[24, 2.6, -11.4], [21, 3.6, -10.6], [17, 6.5, -8.5], [14, 9.5, -5.5]],
      look: [[6, 1.4, -6], [2, 1.6, -8], [-2, 2.0, -10], [-3, 1.8, -10]],
      fov: [34, 34, 36, 38], focus: [16, 18, 20, 22], K: 40, band: 0.03 },
    // the cannons: the officer looks up at the face; the camera rises over the monitor and follows the jet in
    { name: 'canal: water washes the sand away', from: CUT.s8, to: CUT.s9, in: 'cut', mood: SUN_X, shadow: 30,
      T: [CUT.s8, W.see2 + 0.3, W.water3 + 0.1, W.away, W.high, W.broke + 0.25, W.down, CUT.s9],
      pos: [[0.0, 1.3, -12.7], [0.5, 1.5, -12.8], [9.5, 3.4, -4.0], [9.0, 3.4, -3.0], [8.4, 3.8, -2.4], [8.4, 4.4, -1.2], [8.8, 4.8, 0.0], [8.9, 4.9, 0.4]],
      look: [[3.3, 2.0, -9.4], [3.4, 2.2, -9.2], [0.6, 2.2, -14.5], [0.3, 2.0, -15.5], [0.2, 2.8, -16.5], [0, 3.2, -16.5], [-0.2, 2.4, -16], [-0.2, 2.3, -16]],
      fov: [44, 42, 40, 40, 38, 40, 42, 42], focus: [5.2, 5.0, 14, 15, 16.5, 17.5, 18.5, 18.8], K: [90, 90, 50, 50, 50, 45, 45, 45], band: 0.04 },
    // the last line: the open gap, low over the water, the officer at the rail
    { name: 'canal: still just sand', from: CUT.s10, to: CUT.end, in: 'flash', mood: SUN_END, shadow: 30,
      T: [CUT.s10, W.still, CUT.end],
      pos: [[8.6, 2.8, -0.6], [7.6, 2.6, -1.8], [7.1, 2.5, -2.4]],
      look: [[1.6, 2.4, -12.5], [2.2, 2.0, -11.2], [2.4, 1.9, -10.8]],
      fov: [40, 37, 36], focus: [9.2, 8.0, 7.4], K: 50, band: 0.04 },
  ];

  const labels = [
    ['AFTER 1967', { at: [-0.4, 3.5, 16.8], from: W.y1967 - 0.1, to: 5.6, size: 0.05 }],
    ['EAST BANK', { at: [-15, 12.6, -22], from: W.eastern, to: W.above + 0.3, size: 0.05 }],
    ['STEEP SAND BANK', { at: [-11.5, 8.6, -18.4], from: W.steep, to: W.solid - 0.3, size: 0.048 }],
    ['OCTOBER 1973', { at: [2, 5.6, -8], from: W.october, to: CUT.s7 - 0.05, size: 0.055 }],
    ['WATER CANNON', { at: (t) => { const p = onP(P[0], P[0].p.userData.nozzle, t); return [p[0] - 1.6, p[1] + 1.2, p[2] - 2.6]; }, from: W.water3 + 0.15, to: W.high - 0.2, size: 0.048 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const watch = t < CUT.s3, war = t >= CUT.s6;
      for (const rr of cast.roles) {
        const n = rr.name;
        rr.actor.g.visible = n === 's1' || n === 's2' ? watch : n[0] === 'b' ? between(t, CUT.s6, CUT.s7) : war;
      }
      bn.visible = watch;
      boats.forEach((o) => { o.b.visible = war; });
      P.forEach((o) => { o.p.visible = war; });
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
