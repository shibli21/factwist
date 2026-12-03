// 057 place: the HILL behind Galata, as one toy map (flights 1 and 9, and the loop).
// Space (metres, water at y = 0): the hill is a ridge running along x, its crest at z = ZC (15 m up); the Ottoman fleet
// lies in the water to the north (z > 47); the harbour is to the south (z -42 .. -119), shut by the chain at x = 40
// (towers at z = -46 and -117); the city rises beyond it (z < -119); the Bosphorus is the open water at x > 74.
// The log road runs over the crest along x = 0, from the north shore to the harbour.
//   HOOK   (CUT.s1)   a galley on its cradle at the crest, bow tipped toward the harbour; Mehmed beside the bow points
//                    down to it; two rope teams stand frozen in their lean ahead of the bow
//   REVEAL (CUT.s9)   the map: the sea route glows red and stops in an X at the chain; a green arrow runs over the hill;
//                    down to the road: greased logs, the cradle under the hull (the hull turns see-through), the crews
//                    haul it up to the crest, and it slides down into the harbour, behind the chain
//   LOOP   (CUT.back) the next galley at the crest: the place plays at t - LENGTH (its state just before frame 0) and
//                    the closing shot flies into flight 1's first pose (loopBack)
// Everything is a pure function of t.
import * as THREE from 'three';
import { matte, paint } from '@kit/toy/mat.js';
import { M, at, rng, scatter, pebbles } from '@kit/toy/parts.js';
import { xrayMat } from '@kit/toy/labels.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint, smoke } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import { MEHMED, CREW, JANISSARY, galley, cradle, tallShip, chainBoom, roundTower, wallRun, cityScape, terrain, smooth, landColor, logRoad, bucket, logPile, rock, bush, tent, liveRope, routeLine, arrowHead, crossMark, pine, cannonballs } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LENGTH = CUT.end;
const ZC = -10; // the crest
export function hillH(x, z) {
  const dz = z - ZC, w = dz > 0 ? 46 : 26;
  const ridge = 19 * Math.exp(-((dz / w) ** 2)) * smooth(74, 46, x) * (1 + 0.07 * Math.sin(x * 0.045 + 0.5) * smooth(8, 30, Math.abs(x)));
  let city = -3 + 5 * smooth(-116, -122, z) + 10 * smooth(-140, -230, z);
  city = -3 + (city + 3) * smooth(118, 96, x);
  return Math.max(-4 + ridge, city);
}
const SUN = sunAt(MOOD.GOLDEN, 215, 24); // late afternoon, from the camera's left as it looks down to the harbour
const SUN2 = sunAt(MOOD.GOLDEN, 240, 30);

// ---- the sled: the galley on its cradle, moved along the road ----
const Z_HOOK = -11.2, Z_START = 12, Z_TOP = -6, HAUL0 = 48.0, ROLL0 = 52.6, SPLASH = 55.35, SHORE = -44, FLOAT = -1.42;
function sledZ(t) {
  if (t < CUT.s9) return Z_HOOK;
  if (t < HAUL0) return Z_START;
  if (t < ROLL0) { const u = (t - HAUL0) / (ROLL0 - HAUL0); return Z_START + (Z_TOP - Z_START) * (u < 0.1 ? (u * u) / 0.2 : u - 0.05) / 0.95; }
  if (t < SPLASH) { const s = (t - ROLL0) / (SPLASH - ROLL0); return Z_TOP + (SHORE - Z_TOP) * (0.25 * s + 0.75 * s * s); }
  const v = (SHORE - Z_TOP) * 1.75 / (SPLASH - ROLL0), k = Math.min(1, (t - SPLASH) / 0.9);
  return SHORE + v * 0.9 * (k - (k * k) / 2);
}
const slopeAt = (z) => (hillH(0, z + 3) - hillH(0, z - 3)) / 6;
function sledState(t) {
  const z = sledZ(t), land = hillH(0, z) + 0.33;
  const wet = smooth(0.6, -0.8, land); // 0 on land, 1 afloat
  const y = land * (1 - wet) + FLOAT * wet;
  const pitch = Math.atan(-slopeAt(z)) * (1 - wet) + (t < CUT.s9 ? -0.035 : 0);
  return { z, y, pitch, wet };
}

export function buildHill() {
  const g = new THREE.Group(), timed = [];
  const r = rng(57);

  // ---- land and water ----
  const sea = makeSea({ size: 1400, color: '#2a6f7c', swell: 34, ripple: 7, chop: 0.8, patches: 0.08 });
  sea.mesh.position.set(0, 0, -40);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const land = terrain([-280, -280, 150, 170], hillH, { n: 210, col: landColor, seed: 4 });
  g.add(land);
  // pines and scrub over the hill (not on the road, not in the town)
  const cone = new THREE.IcosahedronGeometry(1, 1);
  const pinesIM = scatter(cone, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), 900, (i, o) => {
    const x = -200 + r() * 260, z = -40 + r() * 86, y = hillH(x, z);
    if ((x > -24 && x < 10) || y < 1.2 || (x > 10 && x < 50 && z < -18)) return false;
    const s = 1.6 + r() * 1.8;
    o.position.set(x, y + s * 1.4, z); o.scale.set(s * 1.3, s * 0.7, s * 1.3);
    return ['#3f6a34', '#4c7a3a', '#5a8a44', '#356034'][i % 4];
  }, { colors: ['#3f6a34'] });
  g.add(pinesIM);
  for (let i = 0; i < 26; i++) {
    const x = 9 + r() * 8, z = -30 + r() * 64;
    g.add(at(i % 3 ? pine(6 + r() * 4, 300 + i) : bush(1.2 + r() * 0.6, 400 + i), x, hillH(x, z) - 0.1, z, r() * 6));
  }
  for (let i = 0; i < 30; i++) { const x = (r() < 0.5 ? -1 : 1) * (3.6 + r() * 4), z = -40 + r() * 84; g.add(at(rock(0.35 + r() * 0.5, 500 + i), x, hillH(x, z) - 0.05, z, r() * 6)); }
  g.add(pebbles([-6, -40, 6, 44], 1200, 9));

  // ---- the log road over the crest, greased ----
  const road = logRoad(46, -43, hillH, { seed: 3 });
  g.add(road);
  const ground = (x, z) => land.userData.groundAt(x, z) + (Math.abs(x) < 2.3 ? 0.3 : 0);

  // ---- Galata on the south slope east of the road, the chain and its towers, the city across the harbour ----
  g.add(cityScape([16, -40, 46, -21], hillH, { seed: 31, n: 26 }));
  const galTower = roundTower({ r: 2.6, h: 13, roof: true, banner: null, seed: 32, roofColor: '#5a5a6e' });
  at(galTower, 30, hillH(30, -27) - 0.5, -27);
  g.add(galTower);
  const chain = chainBoom(64, { seed: 4 });
  at(chain, 40, 0, -49.5, Math.PI / 2); // (local +x runs to -z)
  g.add(chain);
  const tA = roundTower({ r: 3.0, h: 9, banner: '#e6dcc4', seed: 33 }), tB = roundTower({ r: 3.4, h: 11, banner: '#5e3c86', seed: 34 });
  at(tA, 40, -1, -46); at(tB, 40, -1, -117);
  g.add(tA, tB);
  timed.push((t) => { tA.userData.update(t); tB.userData.update(t); });
  const hw = wallRun(250, { h: 7, d: 3, seed: 35 });
  at(hw, -35, -1, -121);
  g.add(hw);
  for (let x = -150; x < 90; x += 30) g.add(at(roundTower({ r: 2.6, h: 10, banner: null, seed: 40 + x }), x, -1, -121));
  g.add(cityScape([-150, -240, 92, -128], hillH, { seed: 36, n: 170, domes: [[-40, -168, 1.3], [32, -190, 1.0], [-110, -200, 0.9]] }));
  // the city's ships moored inside the chain
  const shipsIn = [[52, -100, 0.4], [60, -80, -0.3]].map(([x, z, y], i) => { const s = tallShip({ seed: 140 + i, sails: false, hull: ['#5a3a2a', '#3a4a5a'][i] }); at(s, x - 8, 0, z, y); g.add(s); return s; });
  // the Ottoman fleet at anchor north of the hill
  const fleet = [[-24, 62, 0.3], [2, 72, -0.2], [26, 64, 0.5], [-8, 92, 0.1], [40, 86, -0.4], [-42, 80, 0.6]].map(([x, z, d], i) => { const s = galley({ seed: 150 + i, sail: i % 3 ? 'furled' : 'set' }); s.userData.floats = true; g.add(s); return { s, x, z, d, i }; });
  timed.push((t) => {
    fleet.forEach(({ s, x, z, d, i }) => { const b = bob(t, 10 + i, 1); at(s, x, b.y, z, Math.PI / 2 + d); s.rotation.x = b.roll; s.rotation.z = b.pitch; s.userData.row(t, 'still'); });
    shipsIn.forEach((s, i) => { const b = bob(t, 20 + i, 0.6); s.position.y = b.y; s.userData.update(t); });
  });
  const smokes = [[-30, 14, -175], [40, 12, -200], [30, 14, -32]].map(([x, h, z], i) => { const s = smoke({ at: [x, h, z], rate: 3, life: 7, rise: 1.1, drift: [0.8, 0.1], size: [1.5, 7], color: ['#d8d2d6', '#a9a3af'], opacity: 0.28, seed: 25 + i }); g.add(s.g); return s; });
  timed.push((t) => smokes.forEach((s) => s.update(t)));

  // ---- dressing at the crest: a red tent, grease buckets, spare logs, a cart of logs, cannonballs ----
  const cz = (x, z) => hillH(x, z);
  g.add(at(tent({ r: 2.0, h: 1.7, roof: 1.5, cloth: '#efe4cc', stripe: '#b3262a', trim: '#e0b04a', top: '#b02a2e' }), 11.5, cz(11.5, -4) - 0.05, -4, -1.2));
  g.add(at(bucket(), -4.5, cz(-4.5, -3.0), -3.0), at(bucket(), -4.9, cz(-4.9, -2.4), -2.4), at(bucket(), 4.6, cz(4.6, 6.0), 6.0), at(bucket(), -4.6, cz(-4.6, 1.2), 1.2), at(bucket(), 4.5, cz(4.5, -2.4), -2.4));
  g.add(at(logPile(6, 5), -6.4, cz(-6.4, 2), 2, 0.2), at(logPile(5, 6), 6.6, cz(6.6, -4), -4, -0.15), at(logPile(6, 7), -6.2, cz(-6.2, -20), -20, 0.1));
  g.add(at(cannonballs(7, 3), 7.4, cz(7.4, 4), 4));

  // ---- the galley on its cradle (the sled) ----
  const sled = new THREE.Group(), inner = new THREE.Group();
  inner.rotation.y = Math.PI / 2; // (the galley's bow, local +x, points to -z: downhill toward the harbour)
  sled.add(inner);
  const gal = galley({ seed: 7, sail: 'furled' });
  gal.position.y = 1.42;
  const cr = cradle(15);
  inner.add(cr, gal);
  g.add(sled);
  sled.traverse((o) => { o.userData.floats = true; });
  // the hull goes see-through for "wooden cradle": its paint fades, a cyan rim copy glows
  const hull = gal.userData.hull;
  hull.material = hull.material.clone();
  hull.material.transparent = true;
  const xm = xrayMat('#59d8ff', { gain: 1.6 });
  const xr = M(gal.userData.hullGeo, xm, { cast: false, receive: false });
  xr.userData.floats = true;
  gal.add(xr);
  const seeThrough = (t) => ease((t - (W.wooden - 0.15)) / 0.4) * (1 - ease((t - (W.hauled + 0.1)) / 0.5));
  const placeSled = (t) => {
    const s = sledState(t);
    sled.position.set(0, s.y, s.z);
    sled.rotation.set(s.pitch, 0, 0);
    if (s.wet > 0) { const b = bob(t, 3, 1); sled.position.y += b.y * s.wet; sled.rotation.z = b.roll * s.wet; } else sled.rotation.z = 0;
    gal.userData.row(t, 'stowed');
    const k = seeThrough(t);
    hull.material.opacity = 1 - 0.8 * k;
    hull.material.depthWrite = k < 0.5;
    xm.uniforms.uOpacity.value = k;
    xr.visible = k > 0.001;
  };
  // where a bow ring is at time t, in the place's space (worked out from sledState: no scene graph needed)
  const RING = { 1: [6.3, 0.25, 0.85], [-1]: [6.3, 0.25, -0.85] }; // the cradle's front shackles (cradle space; local +z turns to world +x)
  const ringAt = (side, t) => {
    const st = sledState(t), [xl, yl, zl] = RING[side];
    const x = zl, y = yl, z = -xl, c = Math.cos(st.pitch), sn = Math.sin(st.pitch);
    return [x, st.y + y * c - z * sn, st.z + y * sn + z * c];
  };

  // splash as it enters the harbour, and spray off the bow
  const fx = puffs();
  g.add(fx.g);
  fx.burst(SPLASH - 0.12, [0, 0.4, SHORE - 9], { count: 16, size: 1.6, color: '#f2f6f6', life: 1.0, spread: 2.6, rise: 1.2, opacity: 0.85, seed: 3 });
  fx.burst(SPLASH + 0.05, [0, 0.3, SHORE - 13], { count: 12, size: 1.3, color: '#e9f2f2', life: 0.9, spread: 2.0, rise: 0.8, opacity: 0.8, seed: 4 });

  // ---- people ----
  const cast = makeCast(g, { ground });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  // HOOK: Mehmed beside the bow, facing east, points down to the harbour with his left arm
  const mehmed = add('mehmed', MEHMED, { at: [-3.5, 0, -16.2], yaw: 1.1, face: 'smug' });
  mehmed.at(-20).point([4, 10, -34], { hand: 'L', hold: 100 });
  mehmed.at(-20).lookAt([-5.5, 24, 6], { dur: 100 });
  const aide = add('aide', JANISSARY[1], { at: [-5.5, 0, -18.4], yaw: 0.7, face: 'calm' });
  aide.at(-20).lookAt([0, 17, -14], { dur: 100 });
  // HOOK: two rope teams ahead of the bow, facing the galley, leaning back on their ropes (frozen in the lean)
  const KZ = [-24.2, -26.0, -27.8];
  const hook = [];
  for (const s of [1, -1]) KZ.forEach((z, k) => hook.push({ s, k, role: add(`k${s > 0 ? 'E' : 'W'}${k}`, CREW[(k * 2 + (s > 0 ? 1 : 0)) % 6], { at: [s * (2.65 + 0.32 * k), 0, z], yaw: s * 0.12, face: k === 0 ? 'angry' : 'stern' }) }));
  // REVEAL: two crews beside the road haul it up the north slope, facing uphill, ropes over the shoulder
  const HZ = (k) => Z_START - 6.3 - 5.0 - 1.7 * k; // their start, two metres and more ahead of the bow rings
  const crews = [];
  const vHaul = (Z_START - Z_TOP) / (ROLL0 - HAUL0);
  for (const s of [1, -1]) [0, 1, 2].forEach((k) => {
    const role = add(`h${s > 0 ? 'E' : 'W'}${k}`, CREW[(k * 2 + (s > 0 ? 0 : 1) + 3) % 6], { at: [s * (2.65 + 0.3 * k), 0, HZ(k)], yaw: Math.PI, face: 'stern' });
    role.at(HAUL0 - 0.05).jogTo([s * (2.65 + 0.3 * k), 0, HZ(k) - (Z_START - Z_TOP)], { speed: vHaul * 1.03, yaw: Math.PI });
    role.at(ROLL0 + 0.1).turnTo(s > 0 ? -1.6 : 1.6, { dur: 0.5 }).face('wide');
    role.at(ROLL0 + 0.2).lookAt((t) => { const st = sledState(Math.min(ROLL0 + 2.2, t)); return [0, st.y + 2, st.z]; }, { dur: 4 });
    crews.push({ s, k, role });
  });
  // REVEAL: two greasers kneel by the road ahead of the galley and smear the logs
  const GR = [[-2.6, -1.0, Math.PI / 2], [2.6, -3.6, -Math.PI / 2]];
  const greasers = GR.map(([x, z, yaw], i) => {
    const role = add('gr' + i, CREW[(i + 2) % 6], { at: [x, 0, z], yaw, face: 'calm' });
    role.at(-20).kneel();
    const log = [Math.sign(x) * 2.0, hillH(0, z) + 0.36, z];
    role.at(W.built - 0.3).tap(log, [W.road, W.greased, W.greased + 0.42, W.logs2], { hand: i ? 'L' : 'R' });
    role.at(W.hauled).lookAt(() => [0, sledState(W.hauled + 1).y + 2, sledState(W.hauled + 1).z], { dur: 4 });
    return role;
  });
  // ropes: the hook teams' and the crews' lines from the bow rings
  const ropes = [1, -1].map(() => { const m = liveRope(0.04); g.add(m); return m; });
  // the hook teams and the crews hold their rope where it passes them
  const ropeEnd = (s, t) => {
    if (t < CUT.s9) return [s * 3.6, hillH(s * 3.6, KZ[2] - 1.4) + 1.2, KZ[2] - 1.4];
    const z = HZ(2) - 0.8 - Math.min(Z_START - Z_TOP, Math.max(0, (t - HAUL0) * vHaul));
    return [s * 3.6, hillH(s * 3.6, z) + 1.15, z];
  };
  const ropeAt = (s, z, t) => { const a = ringAt(s, t), b = ropeEnd(s, t); const u = (z - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, z]; };
  for (const { s, k, role } of hook) {
    const z = KZ[k];
    const mx = s * (2.65 + 0.32 * k) - s * 0.2; // (the hands just inside his own line; the rope passes beside them)
    role.at(-20).reach((t) => { const p = ropeAt(s, z + 0.32, t); return [mx, p[1], z + 0.32]; }, { hand: s > 0 ? 'R' : 'L', hold: 100 });
    role.at(-20).reach((t) => { const p = ropeAt(s, z + 0.05, t); return [mx, p[1], z + 0.05]; }, { hand: s > 0 ? 'L' : 'R', hold: 100 });
  }
  for (const { s, k, role } of crews) {
    const zAt = (t) => { const z0 = HZ(k); return z0 - Math.min(Z_START - Z_TOP, Math.max(0, (t - HAUL0) * vHaul)); };
    const mx = s * (2.65 + 0.3 * k) - s * 0.2;
    role.at(-20).reach((t) => { const z = zAt(t) - 0.18; const p = ropeAt(s, z, t); return [mx, p[1], z]; }, { hand: s > 0 ? 'L' : 'R', hold: ROLL0 + 20.1 });
    role.at(-20).reach((t) => { const z = zAt(t) - 0.38; const p = ropeAt(s, z, t); return [mx, p[1] + 0.05, z]; }, { hand: s > 0 ? 'R' : 'L', hold: ROLL0 + 20.1 });
  }

  // dust off the haul
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' && e.t > HAUL0 - 0.2 && e.t < ROLL0 + 1) dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.3, color: '#c9b48a', life: 0.6, spread: 0.25, opacity: 0.35, seed: Math.round(e.t * 100) });
  // the grease shines on the logs as the word lands
  const shine = glint([0, 1, 2, 3, 4].map((i) => ({ at: [(i % 2 ? 1 : -1) * 0.9, hillH(0, 6 - i * 3.2) + 0.42, 6 - i * 3.2], size: 0.9, t0: W.greased - 0.05 + i * 0.12, dur: 0.45 })));
  g.add(shine.g);

  // ---- the map overlays: the sea route stops at the chain; the land route runs over the hill ----
  const sea1 = routeLine([[-6, 0.8, 70], [30, 0.8, 74], [86, 0.8, 58], [90, 0.8, 0], [86, 0.8, -60], [70, 0.8, -78], [47, 0.8, -80]], { r: 1.0, color: '#ff4a3a' });
  const xMark = crossMark(9, '#ff4a3a');
  xMark.position.set(43, 4.8, -80);
  const landPts = [[0, 4, 56], [0, 15, 26], [0, hillH(0, ZC) + 5, ZC], [0, 13, -26], [0, 4, -46]];
  const land1 = routeLine(landPts, { r: 1.0, color: '#4ae27a' });
  const landHead = arrowHead([0, 3.2, -49], [0, -0.35, -1], { r: 2.4, len: 5, color: '#4ae27a' });
  g.add(sea1, xMark, land1, landHead);
  const mapOn = (t) => t >= CUT.s9 && t < W.built + 0.3;
  const mapOut = (t) => 1 - ease((t - (W.men - 0.2)) / 0.5);
  timed.push((t) => {
    const on = mapOn(t);
    sea1.userData.grow(on ? ease((t - W.chain4) / (W.water2 - W.chain4 + 0.15)) * mapOut(t) : 0);
    const xs = on ? (t > W.water2 - 0.1 ? Math.min(1, (t - W.water2 + 0.1) / 0.18) : 0) * mapOut(t) : 0;
    xMark.visible = xs > 0.01; xMark.scale.setScalar(Math.max(0.01, xs)); xMark.lookAt(xMark.position.x - 30, xMark.position.y + 20, xMark.position.z + 120);
    const lk = on ? ease((t - (W.not - 0.1)) / 0.55) * mapOut(t) : 0;
    land1.userData.grow(lk);
    landHead.visible = lk > 0.97; landHead.scale.setScalar(Math.max(0.01, (lk - 0.97) / 0.03));
  });

  // ---- the flights ----
  const shots = [
    // the hook: from just behind and above the galley at the crest, a slow push toward the harbour below
    { name: 'hill: the galley at the crest, Mehmed points down to the harbour', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 40, pace: 'push',
      T: [CUT.s1, CUT.s2],
      pos: [[-5.5, 24.2, 6.0], [-5.0, 22.8, 1.6]],
      look: [[-0.6, 17.2, -13], [-0.5, 16.8, -14.5]],
      fov: [44, 43], focusOn: [-3.5, 14.8, -16.2], K: 45, band: 0.03, hazeD: 0.004 },
    // the reveal: the map from over the fleet; down to the road; the cradle; the haul; the slide into the harbour
    { name: 'hill reveal: water blocked, land open; greased logs, the cradle, the haul, the slide', from: CUT.s9, to: CUT.back, in: 'push', mood: SUN2, shadow: 70, pace: 'push',
      T: [CUT.s9, W.water2, W.land, W.greased, W.cradle, W.slope, W.slide, W.down2, W.behind4, CUT.back],
      pos: [[24, 120, 150], [23, 116, 142], [22, 112, 134], [-12, 21, 34], [-12.5, 17.5, 16], [-14.5, 19.5, 7], [-13.5, 21.5, -2], [-14, 24.5, -8], [-19, 26, -9], [-19.5, 26.2, -9.2]],
      look: [[8, 16.5, -12], [8, 16.5, -12.5], [8, 16.5, -13], [-1.6, 14.6, 10], [-1.5, 14.6, 4.6], [-1, 16, -2], [0, 17.5, -8], [3, 13.5, -27], [12, 1.5, -56], [13, 1.2, -58]],
      fov: [46, 46, 46, 36, 32, 34, 36, 40, 44, 44], focus: [215, 205, 195, 30, 14, 15, 16, 30, 42, 44], K: 45, band: 0.03, hazeD: 0.0012, drift: 0.4 },
  ];
  // the loop: the last line cuts back here and flies into flight 1's first pose, frame 0's picture
  shots.push(loopBack(shots[0], CUT.back, LENGTH, { lead: 0.5, name: 'loop: back to the galley at the crest, frame 0' }));
  const sledLabel = (dx, dy, dz) => (t) => { const s = sledState(t); return [dx, s.y + dy, s.z + dz]; };
  const labels = [
    ['WATER: BLOCKED', { at: [46, 14, -80], from: W.water2 + 0.05, to: W.men - 0.2, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['LAND: OPEN', { at: [0, 26, ZC], from: W.land - 0.05, to: W.men - 0.2, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ['GREASED LOGS', { at: [0, hillH(0, 0) + 1.2, -1], from: W.greased - 0.05, to: W.each - 0.1, size: 0.05 }],
    ['WOODEN CRADLE', { at: sledLabel(-2.6, 1.0, 2.0), from: W.cradle - 0.05, to: W.crews - 0.05, size: 0.05 }],
  ];

  const show = (name, t) => {
    if (name === 'mehmed' || name === 'aide' || name[0] === 'k') return t < CUT.s9;
    return t >= CUT.s9 - 0.5;
  };
  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - LENGTH : gt; // the loop shot shows this place just before frame 0
      placeSled(t);
      for (const ro of cast.roles) ro.actor.g.visible = show(ro.name, t);
      const haul = t >= CUT.s9 && t < ROLL0 + 0.3;
      ropes.forEach((m, i) => {
        const s = i ? -1 : 1;
        m.visible = t < CUT.s9 || haul;
        if (m.visible) m.userData.set(ringAt(s, t), ropeEnd(s, t));
      });
      for (const f of timed) f(t);
      dust.update(t);
      fx.update(t);
      shine.update(t);
      cast.update(t);
    },
  };
}
