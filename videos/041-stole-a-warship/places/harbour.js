// 041 place: the HARBOUR MOUTH and the open water beyond it. The Planter steams east (+x) at a steady speed; the
// camera rides with her (each flight's `adjust` adds her position). Two visits:
//   flight 5 (CUT.s5)  first light: Smalls at the wheel in the straw hat as Fort Sumter slides past behind him; a
//                      sentry on the wall watches
//   flight 7 (CUT.s7)  dawn, out at sea: the families and crew on the foredeck, Smalls above them at the wheel; the
//                      danger still ahead. The camera stays low: the masthead is never in shot here.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, iron, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt, dir } from '@kit/toy/env.js';
import { smoke, glint } from '@kit/toy/fx.js';
import { makeSea, wake, bob } from '@kit/toy/water.js';
import { makeCast } from '@kit/actor';
import { makePlanter, makeFort, HD } from '../ships.js';
import { actor, SMALLS_HAT, CREW, WOMEN, KIDS, SOLDIER, lantern, LANTERN_GRIP } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;

// first light (blue, a pink rim on the east) and dawn (the sun just up, ahead of the ship)
const FIRST = {
  sunDir: dir(80, 7), sun: '#ffc6b0', sunI: 2.0,
  top: '#2d3a74', hor: '#d89aa8', gnd: '#1d2036', glow: 1.8, disc: 8, envI: 0.95,
  haze: '#5a5a8a', hazeD: 0.0045, charTint: '#f0dcf0', charShadow: [0.52, 0.52, 0.74],
  bloom: 0.8, exposure: 1.25, sat: 1.05,
};
const DAWN = { ...MOOD.GOLDEN, sun: '#ffc48a', sunI: 3.2, top: '#7a86b8', hor: '#f0c4a8', haze: '#c4a8b4', hazeD: 0.004, exposure: 1.05 };
const S5 = sunAt(FIRST, 95, 8);
const S7 = sunAt(DAWN, 92, 9);

const V = 6; // m/s, about 12 knots
export const shipX = (t) => V * (t - 28.5);
const FORT_X = -26, FORT_Z = -46;

export function buildHarbour() {
  const g = new THREE.Group(), timed = [];
  const r = rng(31);
  // ================= sea, shores, forts =================
  const sea = makeSea({ size: 2200, color: '#1d6070', seed: 9, swell: 36, ripple: 5, chop: 0.8 });
  sea.mesh.position.set(200, 0, 0);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const fort = makeFort({ side: 34, h: 13 });
  at(fort, FORT_X, 0, FORT_Z, 0.3);
  g.add(fort);
  const sentry = makeCast(fort);
  const sen = sentry.add('sentry', actor(SOLDIER), { at: [8, fort.userData.top, fort.userData.R * 0.72], yaw: 0.2, face: 'stern' });
  const sl = lantern(); fort.add(sl);
  sentry.attach(sl, -10, sen.actor.sockets.handL, LANTERN_GRIP);
  sen.at(-10).carry({ hand: 'L', carry: [0.4, -0.3, 0.45] });
  const toFort = (x, y, z) => { const dx = x - FORT_X, dz = z - FORT_Z, c = Math.cos(0.3), s = Math.sin(0.3); return [dx * c - dz * s, y, dx * s + dz * c]; };
  sen.at(CUT.s5).lookAt((t) => toFort(shipX(t) + 3, 5, 0), { dur: 3 });
  // low far shores with trees, a second fort on the north shore, a lighthouse
  const shore = (z, len, seed, x0 = -300) => {
    const s = new THREE.Group(), rr = rng(seed);
    s.add(M(new THREE.PlaneGeometry(len, 70), matte('#5a6a4a', 1), { rot: [-Math.PI / 2, 0, 0], at: [x0 + len / 2, 0.6, 0], cast: false }));
    for (let i = 0; i < len / 7; i++) s.add(M(new THREE.IcosahedronGeometry(2.5 + rr() * 3.5, 0), new THREE.MeshStandardMaterial({ color: ['#3f5a3c', '#4c6a42', '#35503a', '#5a6a40'][i % 4], roughness: 1, flatShading: true }), { at: [x0 + i * 7 + rr() * 4, 2 + rr() * 3, (rr() - 0.5) * 40], cast: false }));
    s.position.z = z;
    g.add(s);
  };
  shore(-260, 600, 4); shore(240, 600, 5);
  const moultrie = G(M(rbox(60, 6, 18, 0.4), matte('#b8a48a', 0.9), { at: [0, 3, 0] }), M(rbox(62, 1, 20, 0.2), matte('#8a7a6a', 0.9), { at: [0, 6.5, 0] }));
  at(moultrie, -60, 0, 200, 0.1); g.add(moultrie);
  const light = G(M(cyl(1.6, 22, 12, 2.4), paint('#efe6d2'), { at: [0, 11, 0] }), M(cyl(2.0, 3, 12), paint('#c44140'), { at: [0, 23.5, 0] }), M(new THREE.SphereGeometry(1.0, 12, 8), glow('#fff0c2', 3), { at: [0, 23.5, 0], cast: false }));
  at(light, 140, 0, -250); g.add(light);
  // buoys along the channel
  const buoys = [];
  for (let i = 0; i < 10; i++) {
    const b = G(M(new THREE.ConeGeometry(0.7, 1.8, 12), paint(i % 2 ? '#2f8f58' : '#c44140'), { at: [0, 0.6, 0] }), M(cyl(0.72, 0.3, 12), paint('#efe6d2'), { at: [0, -0.1, 0] }));
    at(b, -80 + i * 28, 0, i % 2 ? 16 : -14);
    g.add(b);
    buoys.push(b);
  }
  timed.push((t) => buoys.forEach((b, i) => { const k = bob(t, 40 + i, 1.3); b.position.y = k.y; b.rotation.set(k.roll * 2, 0, k.pitch * 2); }));

  // ================= the Planter =================
  const ship = makePlanter({ seed: 1 });
  g.add(ship);
  const U = ship.userData, dy = U.deckY;
  U.setNight(0.6);
  const sc = makeCast(ship);
  const S = U.wheelSpot, HH = U.helmHands;
  // flight 5: Smalls at the wheel
  const s5 = sc.add('smalls5', actor(SMALLS_HAT), { at: [S[0], HD, 0], yaw: Math.PI / 2, face: 'deadpan' });
  s5.at(CUT.s5 - 2).reach([HH[0], HH[1] + 0.3, 0.26], { hand: 'R' }).reach([HH[0], HH[1] + 0.3, -0.26], { hand: 'L' });
  s5.at(CUT.s5).lookAt([20, HD + 1.4, 0], { dur: 0.9 }).after(0.9).lookAt((t) => [FORT_X - shipX(t), 10, FORT_Z], { dur: 0.9 });
  s5.at(W.forts - 0.1).lookAt([30, HD + 1.4, 0], { dur: 1 });
  // flight 7: Smalls at the wheel again (a separate role: the same man, later); the families and crew forward
  const s7 = sc.add('smalls7', actor(SMALLS_HAT), { at: [S[0], HD, 0], yaw: Math.PI / 2, face: 'deadpan' });
  s7.at(CUT.s7 - 2).reach([HH[0], HH[1] + 0.3, 0.26], { hand: 'R' }).reach([HH[0], HH[1] + 0.3, -0.26], { hand: 'L' });
  s7.at(CUT.s7).lookAt([60, HD + 1.5, -6], { dur: 5 });
  const deck = [
    ['w0', WOMEN[0], [6.9, -1.1], 0.15], ['k0', KIDS[0], [7.5, -0.55], 0.0], ['w1', WOMEN[1], [5.8, 0.4], -0.2], ['k1', KIDS[1], [6.5, 0.9], 0.1],
    ['w2', WOMEN[2], [8.3, 0.4], 0.3], ['w3', WOMEN[3], [5.5, -1.6], 0.35], ['k2', KIDS[2], [7.6, 1.5], -0.25], ['w4', WOMEN[4], [6.7, 2.0], -0.3],
    ['cA', CREW[0], [8.8, -1.4], 0.25], ['cB', CREW[2], [9.0, 1.5], -0.2],
  ];
  const roles = {};
  for (const [name, look, [x, z], yo] of deck) {
    const ro = sc.add(name, actor(look), { at: [x, dy(x), z], yaw: Math.PI / 2 + yo, face: 'worried' });
    ro.at(CUT.s7 - 1).lookAt([40, 3, z * 2], { dur: 2 });
    roles[name] = ro;
  }
  // "risking their lives": a mother's hand on her child; "still had to": they look at each other; "across the water":
  // a crewman points ahead and everyone looks out
  roles.w0.at(W.risking - 0.2).reach((t) => { const p = new THREE.Vector3(); roles.k0.headStage(t, p); return [p.x, p.y + 0.12, p.z]; }, { hand: 'L', hold: 4.6 });
  roles.w4.at(W.lives - 0.3).reach((t) => { const p = new THREE.Vector3(); roles.k2.headStage(t, p); return [p.x, p.y + 0.12, p.z]; }, { hand: 'R', hold: 3.8 });
  roles.k0.at(W.risking).lookAt(roles.w0, { dur: 1.6 });
  roles.w1.at(W.still - 0.3).lookAt(roles.w3, { dur: 1.2 });
  roles.w3.at(W.still - 0.2).lookAt(roles.w1, { dur: 1.2 });
  roles.cA.at(W.understood - 0.25).point([70, 4, -8], { hand: 'R', hold: 1.6 }).face('stern');
  for (const n of ['w0', 'w1', 'w2', 'w3', 'w4', 'k0', 'k1', 'k2', 'cB']) roles[n].at(W.understood + 0.1 + (n.charCodeAt(1) % 3) * 0.08).lookAt([70, 4, -8], { dur: 1.2 });

  // ---- motion, smoke, wake ----
  const ST = U.stackTops;
  const stacks = ST.map((p, i) => smoke({ at: (b) => [shipX(b) + p[0], p[1], p[2]], rate: 10, life: 4, rise: 1.2, drift: [-2, 0.5], size: [0.9, 4.6], color: ['#34303a', '#8a8694'], opacity: 0.5, seed: 21 + i }));
  stacks.forEach((s) => { g.add(s.g); timed.push((t) => s.update(t)); });
  const wakes = [
    wake({ path: (b) => [shipX(b) + 16.5, 0, 0], len: 3.6, width: (a, sp) => 1.4 + 0.32 * sp * a, style: 'arms', refSpeed: 6, opacity: 0.8, tile: 9 }),
    wake({ path: (b) => [shipX(b) - 15, 0, 0], len: 3.2, width: [2.2, 7], style: 'churn', refSpeed: 5, opacity: 0.85, tile: 7 }),
    wake({ path: (b) => [shipX(b) - 3, 0, 5.2], len: 2.6, width: [0.9, 3], style: 'churn', refSpeed: 5, opacity: 0.7, tile: 6 }),
    wake({ path: (b) => [shipX(b) - 3, 0, -5.2], len: 2.6, width: [0.9, 3], style: 'churn', refSpeed: 5, opacity: 0.7, tile: 6 }),
  ];
  wakes.forEach((w) => { g.add(w.g); timed.push((t) => w.update(t)); });
  const stars = glint([{ at: (t) => [shipX(t) + 3.0, HD + 2.7, 0], size: 0.45, t0: W.understood + 0.5 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));
  timed.push((t) => {
    const b = bob(t, 6, 0.5);
    ship.position.set(shipX(t), b.y * 0.6, 0);
    ship.rotation.set(b.roll * 0.5, 0, b.pitch * 0.5);
    U.wheels.forEach((w) => { w.rotation.z = -shipX(t) / 2.5; });
    U.sheet.visible = false; // the masthead is never in this place's shots
  });

  // ================= flights (in the ship's frame: adjust adds her position) =================
  const ride = (t, pos, look) => { const x = shipX(t); pos.x += x; look.x += x; };
  const F5 = [CUT.s5, W.made, W.past + 0.2, W.forts, CUT.s6];
  const F7 = [CUT.s7, W.lives, W.still, W.understood, W.water2, CUT.s8];
  const shots = [
    { name: 'harbour: past Fort Sumter at first light, Smalls at the wheel', from: CUT.s5, to: CUT.s6, in: 'whip', dir: -1, mood: S5, shadow: 14, adjust: ride,
      T: F5,
      pos: [[7.0, 5.4, 2.7], [6.7, 5.38, 2.5], [6.4, 5.36, 2.35], [6.3, 5.35, 2.3], [6.2, 5.35, 2.25]],
      look: [[3.0, 5.2, -0.3], [3.0, 5.2, -0.35], [3.0, 5.2, -0.4], [3.0, 5.2, -0.4], [3.0, 5.2, -0.4]],
      fov: [36, 34, 33, 32, 32], focus: [4.9, 4.6, 4.3, 4.2, 4.1], K: [60, 60, 60, 60, 60], band: 0.04 },
    { name: 'harbour (out at sea, dawn): the families on the foredeck, the danger still ahead', from: CUT.s7, to: CUT.s8, in: 'whip', dir: 1, mood: S7, shadow: 14, adjust: ride,
      T: F7,
      pos: [[13.9, 3.35, -2.4], [13.6, 3.35, -2.25], [13.3, 3.4, -2.1], [13.0, 3.45, -1.95], [12.85, 3.45, -1.9], [12.8, 3.45, -1.85]],
      look: [[7.0, 2.95, 0.2], [7.0, 2.95, 0.2], [6.8, 3.0, 0.2], [6.6, 3.05, 0.1], [6.5, 3.1, 0.1], [6.5, 3.1, 0.1]],
      fov: [40, 39, 38, 37, 37, 37], focus: [7.4, 7.0, 6.8, 6.6, 6.5, 6.4], K: [60, 60, 60, 60, 60, 60], band: 0.035 },
  ];
  const labels = [
    ['FORT SUMTER', { at: (t) => [shipX(t) + 2.3, 6.5, -1.0], from: W.made, to: CUT.s6 - 0.05, size: 0.05, rim: '#9aa0aa' }],
  ];
  return {
    g, cast: sc, shots, labels,
    update(t) {
      const f5 = t < CUT.s6;
      for (const ro of sc.roles) ro.actor.g.visible = f5 ? ro.name === 'smalls5' : ro.name !== 'smalls5';
      for (const f of timed) f(t);
      sc.update(t);
      sentry.update(t);
    },
  };
}
void brass; void iron; void rbox;
