// 057: the mouth of the harbour (the Golden Horn) in 1453, shared by the harbour places (mouth.js, wall.js).
// Space (metres, y up, water at y = 0):
//   the chain runs along x at z = 0, from the Galata tower (x = -44) to the city's chain tower (x = +44);
//   inside the harbour is z < 0, outside (the Bosphorus side, where the Ottoman fleet lies) is z > 0;
//   Galata and the hill behind it are the land at x < -42 (the shore turns west beyond z = 50);
//   the city is the land at x > 42, behind its sea wall (x = 48, walk on top at y = WALK); the winch on a quay inside.
// The set changes with the story's time (a pure function of t): the galleys force the chain (17.0 s), four tall ships
// come through as the end of the boom swings open (20 s), and from 22 April (CUT.s6) galleys float inside.
import * as THREE from 'three';
import { paint, matte, mapped } from '@kit/toy/mat.js';
import { M, at, rbox, cyl, rng, pebbles } from '@kit/toy/parts.js';
import { hullGeometry } from '@kit/toy/hull.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { smoke } from '@kit/toy/fx.js';
import { ease } from '@kit/actor';
import { galley, tallShip, chainBoom, chainRun, roundTower, wallRun, cityScape, terrain, smooth, landColor, winch, anchorRing, stoneTex, pine, rock, bush, cart, logPile, placed, mergeGeometries } from './props.js';
import timing from './timing.json';

const { W, CUT } = timing;
export const WALK = 8; // the sea wall's walk
export const WALL_X = 48; // the sea wall's middle line (outer face at 46.4)
export const QUAY = 1.3; // the quay round the winch
export const GATE = 24; // the boom swings open from the city end, x 24 .. 38.5
const shoreG = (z) => -42 - Math.max(0, z - 50) * 0.8;
const shoreC = (z) => 42 + Math.max(0, z - 50) * 0.8;
export function galataH(x, z) {
  const s = shoreG(z);
  return -3 + 5 * smooth(s + 1, s - 5, x) + 24 * smooth(s - 25, s - 130, x) + 1.5 * Math.sin(z * 0.045) * smooth(s - 20, s - 80, x);
}
export function cityH(x, z) {
  const s = shoreC(z);
  return -3 + 5 * smooth(s - 1, s + 5, x) + 12 * smooth(s + 20, s + 130, x);
}

// gulls wheeling in slow circles (pure functions of t)
function gulls(n, centre, seed) {
  const g = new THREE.Group(), r = rng(seed), birds = [];
  const wing = new THREE.BoxGeometry(0.55, 0.012, 0.12);
  wing.translate(0.275, 0, 0);
  const mat = matte('#f2f0ec', 0.6);
  for (let i = 0; i < n; i++) {
    const b = new THREE.Group(), L = M(wing, mat, { cast: false }), R = M(wing, mat, { cast: false });
    R.scale.x = -1; R.position.y = 0.004;
    b.add(L, R, M(new THREE.SphereGeometry(0.08, 8, 6), mat, { cast: false, scale: [2.2, 1, 1] }));
    b.userData = { L, R, rad: 6 + r() * 10, h: 12 + r() * 10, w: 0.18 + r() * 0.12, a0: r() * 6.28, fl: 5 + r() * 2, floats: true };
    g.add(b); birds.push(b);
  }
  g.position.set(...centre);
  return { g, update(t) { for (const b of birds) { const u = b.userData, a = u.a0 + t * u.w; b.position.set(Math.cos(a) * u.rad, u.h + 0.6 * Math.sin(t * 0.7 + u.a0), Math.sin(a) * u.rad); b.rotation.y = -a; const f = 0.5 * Math.sin(t * u.fl + u.a0); u.L.rotation.z = f; u.R.rotation.z = -f; } } };
}

// yaw for a ship (bow = local +x) to point along world direction (dx, dz)
export const yawTo = (dx, dz) => Math.atan2(-dz, dx);

export function harbourSet({ seed = 1 } = {}) {
  const g = new THREE.Group(), timed = [];
  const sea = makeSea({ size: 1400, color: '#2a6f7c', swell: 34, ripple: 7, chop: 0.8, patches: 0.08 });
  sea.mesh.position.set(0, 0, -50);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));

  // ---- the land: Galata and its hill, the city ----
  g.add(terrain([-330, -280, -36, 300], galataH, { n: 150, col: landColor, seed: 3 }));
  g.add(terrain([36, -280, 330, 300], cityH, { n: 150, col: landColor, seed: 5 }));
  // shore rocks and pebbles at the waterline
  const rr = rng(seed + 7);
  for (let z = -200; z < 140; z += 6 + rr() * 6) {
    const xg = shoreG(z) - 1 - rr() * 2, xc = shoreC(z) + 1 + rr() * 2;
    if (Math.abs(z) > 10) g.add(at(rock(0.8 + rr() * 0.9, Math.round(z * 3), '#8f877a'), xg, galataH(xg, z) - 0.2, z, rr() * 3));
    if (z > 40) g.add(at(rock(0.8 + rr() * 0.9, Math.round(z * 5), '#958c7c'), xc, cityH(xc, z) - 0.2, z, rr() * 3));
  }
  // Galata: its walled town on the slope, the round Galata tower with its cone roof, the hill behind (pines, scrub)
  g.add(cityScape([-115, -90, -58, 20], galataH, { seed: 11, n: 70 }));
  const gw = wallRun(110, { h: 5, d: 2.2, seed: 12, inner: false });
  at(gw, -52, galataH(-52, -35), -35, Math.PI / 2);
  g.add(gw);
  const galTower = roundTower({ r: 3.4, h: 17, roof: true, banner: null, seed: 13, roofColor: '#5a5a6e' });
  at(galTower, -84, galataH(-84, -18) - 0.5, -18);
  g.add(galTower);
  for (let i = 0; i < 90; i++) {
    const x = -125 - rr() * 170, z = -200 + rr() * 380, y = galataH(x, z);
    g.add(at(i % 3 ? pine(6 + rr() * 5, 100 + i) : bush(1.4 + rr(), 200 + i), x, y - 0.1, z, rr() * 6));
  }
  // the city: the sea wall with its towers, houses and domes behind
  const wallZ0 = -230, wallZ1 = 36, wallLen = wallZ1 - wallZ0;
  const sw = wallRun(wallLen, { h: WALK, d: 3.2, seed: 21 });
  at(sw, WALL_X, 0, (wallZ0 + wallZ1) / 2, -Math.PI / 2); // (local +z, the outer face, turned to -x: the water)
  g.add(sw);
  const towers = [];
  for (let z = wallZ0 + 20; z < wallZ1 - 10; z += 34) {
    if (Math.abs(z) < 16) continue;
    const tw = roundTower({ r: 2.8, h: WALK + 4, banner: z % 68 === 0 ? '#5e3c86' : null, seed: 30 + z });
    at(tw, WALL_X + 0.4, 0, z);
    g.add(tw); towers.push(tw);
  }
  g.add(cityScape([56, -230, 190, 40], cityH, { seed: 22, n: 190, domes: [[118, -70, 1.3], [150, 0, 1.0], [96, -170, 0.9]] }));
  // the chain's two towers
  const cityTower = roundTower({ r: 4.6, h: 15, banner: '#5e3c86', seed: 41 });
  at(cityTower, 44.6, -1, 0);
  const galChain = roundTower({ r: 4.0, h: 12, banner: '#e6dcc4', seed: 42 });
  at(galChain, -45.2, -1, 0);
  g.add(cityTower, galChain);
  towers.push(cityTower, galChain);
  timed.push((t) => towers.forEach((tw) => tw.userData.update(t)));
  // rock footings round the two tower feet
  for (const [x, s] of [[44.6, 1], [-45.2, -1]]) for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; g.add(at(rock(1.1 + (i % 3) * 0.3, 60 + i * 7 + (s > 0 ? 0 : 50), '#8a8274'), x + Math.cos(a) * 4.8, -0.5, Math.sin(a) * 4.8, a)); }

  // ---- the quay inside the chain tower, with the winch and its dressing ----
  const qtex = stoneTex(51, { rows: 4, every: 9 }); qtex.repeat.set(4, 1);
  g.add(M(new THREE.BoxGeometry(12.4, QUAY + 1, 13), new THREE.MeshStandardMaterial({ map: qtex, roughness: 0.85 }), { at: [40.2, (QUAY - 1) / 2, -10.5] }));
  const wn = winch();
  at(wn, 40.0, QUAY, -8.4);
  g.add(wn);
  g.add(at(anchorRing(), 36.2, QUAY, -12.5), at(anchorRing(), 44.6, QUAY, -15.5));
  g.add(at(logPile(6, 3, 3.2), 43.6, QUAY, -13.6, 0.1), at(cart(7), 36.8, QUAY, -15.2, 0.4));
  // a postern door in the wall onto the quay
  g.add(M(rbox(1.5, 2.6, 0.3, 0.06), matte('#4a3226', 0.7), { at: [46.35, QUAY + 1.3, -12.0], rot: [0, Math.PI / 2, 0] }));

  // ---- the chain ----
  const main = chainBoom(GATE + 40, { seed: 3 });
  at(main, -40, 0, 0);
  g.add(main);
  const gateLen = 38.5 - GATE;
  const gate = new THREE.Group();
  gate.position.set(38.5, 0, 0);
  const gb = chainBoom(gateLen, { seed: 5, logLen: 3.0 });
  gb.position.x = -gateLen;
  gate.add(gb);
  g.add(gate);
  g.add(chainRun([-40.2, 0.46, 0], [-41.6, 2.0, 0], { sag: 0.1 }));
  g.add(chainRun([38.6, 0.46, 0], [40.0, QUAY + 1.45, -7.8], { sag: 0.35 }));
  // swings open (inward) as the four ships come, and stays open to the end of that flight; shut again on later days
  const gateAngle = (t) => (t < CUT.s4 ? -1.35 * ease((t - 19.55) / 0.75) : 0);
  timed.push((t) => { gate.rotation.y = gateAngle(t); });

  // ---- ships ----
  // the city's ships, moored inside near the city shore
  const moored = [[22, -30, 0.3, '#5a3a2a'], [33, -56, -0.2, '#3a4a5a'], [14, -82, 0.6, '#6a3a2a'], [36, -100, 0.1, '#4a3a4a']].map(([x, z, yaw, hull], i) => {
    const s = tallShip({ hull, seed: 60 + i, sails: false, banner: '#5e3c86' });
    at(s, x, 0, z, Math.PI / 2 + yaw);
    g.add(s);
    return { s, x, z, yaw: Math.PI / 2 + yaw, i };
  });
  timed.push((t) => moored.forEach(({ s, i }) => { const b = bob(t, 30 + i, 0.6); s.position.y = b.y; s.rotation.x = b.roll; s.rotation.z = b.pitch; s.userData.update(t); }));
  // the Ottoman galleys outside: three force the chain (bows meet it at W.chain2), bounce back on "It held"
  const BOW = 7.5 + 2.95; // centre to the tip of the spur
  const forcers = [-24, -7, 10].map((x, i) => {
    const s = galley({ seed: 70 + i, hull: ['#8a2c24', '#7a3a22', '#8a2c34'][i] });
    s.userData.floats = true;
    g.add(s);
    return { s, x, i };
  });
  const forceZ = (t, i) => {
    const hit = W.chain2 - 0.05 + i * 0.12;
    if (t < hit) return BOW + 0.1 + 26 * Math.pow(Math.max(0, (hit - t) / (hit - (W.fleet - 1.2))), 1.2);
    return BOW + 0.1 + 4.5 * ease((t - hit) / 0.9) - 0.25 * Math.sin(Math.min(1, (t - hit) / 0.3) * Math.PI);
  };
  // more galleys round the lane where the four ships come in
  const ring = [[14, 22, -0.4], [16, 42, -0.1], [-4, 46, 0.3], [-20, 40, -0.3], [8, 62, 0.1]].map(([x, z, d], i) => {
    const s = galley({ seed: 80 + i, hull: ['#7a2a26', '#8a3a24', '#6a2a2a', '#8a2c24', '#7a3426'][i], sail: i % 2 ? 'set' : 'furled' });
    s.userData.floats = true;
    g.add(s);
    return { s, x, z, d, i };
  });
  // from 22 April: galleys afloat inside the harbour (behind the chain)
  const inside = [[18, -22, 0.5], [4, -36, 0.9], [-12, -26, 0.2], [24, -46, 1.2], [-6, -56, 0.6], [12, -70, 1.0], [33, -66, 1.4]].map(([x, z, d], i) => {
    const s = galley({ seed: 90 + i, hull: ['#8a2c24', '#7a3a22', '#8a2c34', '#7a2a26', '#8a3a24', '#6a2a2a', '#7a3424'][i] });
    s.userData.floats = true;
    g.add(s);
    return { s, x, z, d, i };
  });
  // the four tall ships: a column coming in through the open end of the boom (lane x = 31)
  const four = [0, 1, 2, 3].map((i) => {
    const s = tallShip({ hull: ['#2f4a6a', '#6a2a2a', '#3a5a3a', '#4a3a2a'][i], stripe: '#e9dcc0', banner: ['#e9e2d0', '#3f6a9a', '#d9a640', '#e9e2d0'][i], seed: 100 + i, sails: true });
    s.userData.floats = true;
    g.add(s);
    return { s, i };
  });
  const LANE = 31;
  const fourAt = (t, i) => {
    if (t >= CUT.s4) return [6 + (i % 2) * 11, -20 - i * 12, Math.PI / 2 + 0.1]; // moored inside, later days
    const z = 24 - 10 * (t - W.then) + i * 15;
    return [LANE + (i % 2 ? 0.8 : -0.8), z, Math.PI / 2];
  };
  timed.push((t) => {
    const late = t >= CUT.s6;
    for (const { s, x, i } of forcers) {
      const b = bob(t, 40 + i, 1);
      s.visible = true;
      if (late) { at(s, x - 2, b.y, 26 + i * 8, yawTo(0, -1) + 0.2 * (i - 1)); s.userData.row(t, 'still'); }
      else { at(s, x, b.y, forceZ(t, i), yawTo(0, -1)); s.userData.row(t, t < W.chain2 + 0.1 ? 'row' : 'still', 1); }
      s.rotation.x = b.roll; s.rotation.z = b.pitch;
    }
    for (const { s, x, z, d, i } of ring) {
      const b = bob(t, 50 + i, 1);
      at(s, x, b.y, z + (late ? 12 : 0), yawTo(Math.sin(d), -Math.cos(d)));
      s.rotation.x = b.roll; s.rotation.z = b.pitch;
      s.userData.row(t, 'still');
    }
    for (const { s, x, z, d, i } of inside) {
      s.visible = late;
      if (!late) continue;
      const b = bob(t, 60 + i, 1);
      at(s, x, b.y, z, yawTo(Math.sin(d), -Math.cos(d)));
      s.rotation.x = b.roll; s.rotation.z = b.pitch;
      s.userData.row(t, 'still');
    }
    for (const { s, i } of four) {
      const [x, z, yaw] = fourAt(t, i), b = bob(t, 70 + i, 0.8);
      s.position.set(x, b.y, z); s.rotation.set(b.roll, yaw, b.pitch);
      s.userData.update(t);
    }
  });
  // a city patrol boat rows along inside the chain while the camera runs along it (flight 3)
  const ph = hullGeometry({ L: 6, half: (u) => 1.0 * Math.pow(Math.sin(Math.min(1, u * 0.94 + 0.04) * Math.PI), 0.6), top: (u) => 0.55 + 0.25 * Math.abs(u - 0.5), keel: () => -0.35, n: 16, m: 4, fullness: 0.55 });
  const patrol = new THREE.Group();
  patrol.add(M(ph.geo, paint('#3f5a8a', { side: THREE.DoubleSide, roughness: 0.35 })), M(ph.deck, matte('#b08a5a', 0.8)));
  const poars = [];
  for (const s of [1, -1]) for (const x of [-1.2, 0.4]) { const pv = new THREE.Group(); pv.position.set(x, 0.75, s * 0.95); pv.add(M(cyl(0.035, 3.2, 5).rotateX(Math.PI / 2).translate(0, 0, s * 1.4), matte('#c9a274', 0.6))); patrol.add(pv); poars.push({ pv, s }); }
  const pban = M(new THREE.PlaneGeometry(0.9, 0.6), matte('#5e3c86', 0.75, { side: THREE.DoubleSide }), { at: [-2.6, 1.9, 0.45], cast: false });
  patrol.add(pban, M(cyl(0.03, 1.6, 5), matte('#4a3226', 0.6), { at: [-2.6, 1.4, 0] }));
  patrol.userData.floats = true;
  g.add(patrol);
  timed.push((t) => {
    patrol.visible = t < CUT.s4;
    const x = 13 - 2.6 * (t - CUT.s3), b = bob(t, 77, 1.2);
    patrol.position.set(x, b.y, -5.5); patrol.rotation.set(b.roll, Math.PI, b.pitch);
    for (const { pv, s } of poars) pv.rotation.set(s * (0.25 + 0.1 * Math.cos(t * 4)), s * 0.35 * Math.sin(t * 4), 0);
  });

  // chimney smoke over the city, gulls over the water
  const smokes = [[100, 12, -40], [140, 16, -120], [-96, 10, -40]].map(([x, h, z], i) => { const s = smoke({ at: [x, h + 6, z], rate: 3, life: 7, rise: 1.0, drift: [0.8, 0.1], size: [1.5, 7], color: ['#d8d2d6', '#a9a3af'], opacity: 0.28, seed: 5 + i }); g.add(s.g); return s; });
  timed.push((t) => smokes.forEach((s) => s.update(t)));
  const gu = gulls(7, [10, 0, -10], seed + 3);
  g.add(gu.g);
  timed.push((t) => gu.update(t));

  return { g, update: (t) => timed.forEach((f) => f(t)), forcers, ring, inside, four, gate, wn, main, cityTower, galChain, galTower, forceZ, BOW };
}
