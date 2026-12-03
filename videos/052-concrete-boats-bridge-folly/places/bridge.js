// 052 place: THE FLOATING BRIDGE, three visits.
//   s5  1940 (CUT.s5)     opening day at the Seattle end: a crowd with flags under a banner, cars streaming out over
//                         the row of grey pontoons; the camera pushes out along the road and drops beside it to show
//                         the pontoons floating
//   s6  1990 (CUT.s6)     a white flash: fifty years on, a storm. The bridge is closed for repairs (scaffolding, cones,
//                         a site hut, the deck hatches open). Pontoon 6 fills and sinks; cabled to the next ones, it
//                         drags them down one after another. The camera starts on the deck and cranes up and back.
//   s7  1990 (CUT.s7)     the shore: an old man in a raincoat beside a TV camera on its tripod; behind him the gap in
//                         the bridge. He shrugs, "Told you. Concrete sinks."
// Space: the water at y = 0. The land (Seattle) is x < 0 at y = 2.5; the bridge runs along +x from x = 0, its deck at
// y = 2.5. Pontoon i lies from x = i * PITCH. Pontoons 5 to 12 sink (a sinking chain, a pure function of t).
import * as THREE from 'three';
import { paint, matte, mapped, iron, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, pebbles, tufts, forestHill, tree, signTex, lampPole, grassTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { makeCrowd } from '@kit/actor/crowd.js';
import { OLDMAN, BP, bridgePontoon, concrete, rain, cone, barrier, siteHut, scaffold, tvCamera, newsVan } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUMMER = { ...sunAt(MOOD.DAY, 110, 36), top: '#5d92d0', hazeD: 0.0035 };
const STORM = { ...MOOD.OVERCAST, sunDir: MOOD.OVERCAST.sunDir, sunI: 0.8, top: '#5f6672', hor: '#9a9ea8', gnd: '#4a4e56', haze: '#7e848e', hazeD: 0.0035, envI: 1.15, exposure: 1.08, sat: 0.95 };
const DECK = BP.H + 0.31 - BP.draft; // the road surface, y
const PITCH = BP.L + BP.gap, N = 20;
const px = (i) => i * PITCH + BP.L / 2 + 0.3; // pontoon i's middle x
const F0 = 5, F1 = 12; // the sinking pontoons
const DEEP = -16;
const cl = (u) => Math.max(0, Math.min(1, u));
const easeIn = (u) => { u = cl(u); return u * u; };
// the height (m, from afloat) of joint j, the line between pontoon j - 1 and pontoon j
const SETTLE0 = W.one, SETTLE1 = W.water + 0.2, UNDER0 = W.water + 0.3, UNDER1 = W.sank + 0.4;
function jointY(j, t) {
  if (j < F0 || j > F1 + 1) return 0;
  if (j === F0 || j === F0 + 1) return -1.5 * ease((t - SETTLE0) / (SETTLE1 - SETTLE0)) + (DEEP + 1.5) * easeIn((t - UNDER0) / (UNDER1 - UNDER0));
  const t0 = W.cabled + (j - F0 - 2) * 0.62;
  return DEEP * ease((t - t0) / 1.7);
}
// how far each end of pontoon i is pulled down at t
function ends(i, t) {
  if (i >= F0 && i <= F1) return [jointY(i, t), jointY(i + 1, t)];
  // the neighbours dip as the chain lets go of them, then bob back
  const snap = (t0) => { const a = t - t0; return a <= 0 ? 0 : -1.2 * Math.sin(Math.min(1, a / 0.7) * Math.PI) * Math.exp(-a * 0.6); };
  if (i === F0 - 1) return [0, snap(UNDER0)];
  if (i === F1 + 1) return [snap(W.cabled + (F1 + 1 - F0 - 2) * 0.62), 0];
  return [0, 0];
}

export function buildBridge() {
  const g = new THREE.Group(), timed = [];
  const is40 = (t) => t < CUT.s6, is90 = (t) => t >= CUT.s6;

  // ---- the lake ----
  const sea = makeSea({ size: 1600, color: '#2a6f86', swell: 70, ripple: 9, chop: 0.35, rough: 0.24, patches: 0.05 });
  const sea2 = makeSea({ size: 1600, color: '#34505c', swell: 30, ripple: 5, chop: 1.35, rough: 0.2, patches: 0.08, seed: 4, flow: [[0.03, 0.02], [-0.05, 0.04]] });
  sea.mesh.position.x = sea2.mesh.position.x = 300;
  sea2.mat.clearcoat = 0.25; sea2.mat.roughness = 0.55; sea2.mat.envMapIntensity = 0.8; // (no sun glints in the storm)
  g.add(sea.mesh, sea2.mesh);
  timed.push((t) => { sea.mesh.visible = is40(t); sea2.mesh.visible = is90(t); (is40(t) ? sea : sea2).update(t); });

  // ---- the Seattle shore: an embankment with the road, an abutment, grass, trees, houses on the hill ----
  const landM = mapped(grassTex(5, '#6f8a4a', [60, 80]), 1);
  g.add(M(new THREE.BoxGeometry(300, 8, 400), concrete(71, [30, 1], '#8a8478', 0.9), { at: [-150, DECK - 4.02, 0] }));
  g.add(M(new THREE.PlaneGeometry(300, 400), landM, { rot: [-Math.PI / 2, 0, 0], at: [-150, DECK, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(300, BP.Wd - 2.4), mapped(roadLandTex(), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [-150, DECK + 0.012, 0], cast: false }));
  g.add(M(rbox(2, 4.5, BP.Wd + 2, 0.1), concrete(72, [1, 1], '#b8b4aa', 0.75), { at: [-0.6, DECK - 2.2, 0] }));
  g.add(tufts([-60, 6, -2, 40], 1400, 3), tufts([-60, -40, -2, -6], 1400, 4), pebbles([-6, -40, -0.5, 40], 300, 6));
  for (let k = 0; k < 14; k++) g.add(at(tree(6 + (k % 4), 60 + k), -18 - (k % 7) * 9, DECK, (k < 7 ? 1 : -1) * (16 + (k * 5) % 14)));
  const hr = rng(8);
  for (let k = 0; k < 18; k++) {
    const h = G(M(rbox(5, 4, 5, 0.1), paint(['#e9e1cf', '#c9b48a', '#a8633e', '#d6d0c4'][k % 4], { roughness: 0.5 }), { at: [0, 2, 0] }), M(new THREE.ConeGeometry(4.2, 2.2, 4), paint('#5a4a4a'), { at: [0, 5.1, 0], rot: [0, Math.PI / 4, 0] }));
    g.add(at(h, -60 - hr() * 120, DECK + (hr() * 20), -80 + hr() * 160, hr() * 2));
  }
  g.add(at(forestHill({ w: 300, h: 40, d: 120, trees: 3000, seed: 21, size: 1.4 }), -200, DECK - 2, 0));
  // the far shore (Mercer Island) at the bridge's far end, hills beyond the lake
  g.add(at(forestHill({ w: 200, h: 26, d: 160, trees: 3000, seed: 22, size: 1.3 }), N * PITCH + 90, -3, 0));
  g.add(at(forestHill({ w: 900, h: 50, d: 120, trees: 5000, seed: 23, size: 1.6, base: '#3a5a3a' }), 400, -4, -520));
  g.add(at(forestHill({ w: 900, h: 46, d: 120, trees: 5000, seed: 24, size: 1.6, base: '#3a5a3a' }), 400, -4, 520));

  // ---- the bridge: twenty pontoons ----
  const pons = [];
  for (let i = 0; i < N; i++) {
    const p = bridgePontoon(i, { lamps: true });
    p.userData.floats = true;
    g.add(p);
    pons.push(p);
  }
  timed.push((t) => pons.forEach((p, i) => {
    const [a, b] = ends(i, t), sway = is90(t) ? bob(t, i + 3, 0.5) : { y: 0, roll: 0 };
    const tilt = Math.asin(Math.max(-0.95, Math.min(0.95, (b - a) / BP.L)));
    p.position.set(px(i), -BP.draft + (a + b) / 2 + sway.y, 0);
    p.rotation.set(sway.roll * (i >= F0 && i <= F1 ? 1 : 0.3), 0, tilt);
    p.visible = (a + b) / 2 > DEEP + 0.5;
  }));

  // ---- 1940: opening day ----
  const day = new THREE.Group();
  g.add(day);
  // the banner over the road on two poles, bunting, flags along the approach
  const banner = mapped(signTex(['LAKE WASHINGTON FLOATING BRIDGE', { t: 'OPENING DAY', size: 0.5, color: '#b3262a' }], { w: 1024, h: 220, bg: '#f4efe2', fg: '#1f3a7a', border: '#1f3a7a' }), 0.6, { side: THREE.DoubleSide });
  for (const s of [-1, 1]) day.add(M(cyl(0.14, 8.2, 10), paint('#e9e4d8'), { at: [-6, DECK + 4.1, s * (BP.Wd / 2 + 0.4)] }), M(new THREE.SphereGeometry(0.22, 12, 8), paint('#d9a640'), { at: [-6, DECK + 8.3, s * (BP.Wd / 2 + 0.4)] }));
  day.add(M(new THREE.PlaneGeometry(BP.Wd + 0.6, 2.2), banner, { at: [-6, DECK + 6.6, 0], rot: [0, Math.PI / 2, 0] }));
  const buntTex = canvasTex(512, 64, (c, w, h) => { const cols = ['#b3262a', '#f4efe2', '#1f3a7a']; for (let i = 0; i < 16; i++) { c.fillStyle = cols[i % 3]; c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 32, 0); c.lineTo(i * 32 + 16, h); c.fill(); } });
  for (let k = 0; k < 6; k++) day.add(M(new THREE.PlaneGeometry(BP.L * 0.5, 0.6), mapped(buntTex, 0.6, { side: THREE.DoubleSide, transparent: true }), { at: [px(0) - BP.L * 0.25 + k * 15, DECK + 4.6, (k % 2 ? 1 : -1) * (BP.Wd / 2 - 0.3)], cast: false }));
  const flag = () => {
    const f = new THREE.Group();
    f.add(M(cyl(0.05, 5, 8), paint('#e9e4d8'), { at: [0, 2.5, 0] }));
    const ft = canvasTex(192, 108, (c, w, h) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4efe2' : '#b3262a'; c.fillRect(0, (i * h) / 13, w, h / 13 + 1); } c.fillStyle = '#1f3a7a'; c.fillRect(0, 0, w * 0.42, h * 0.54); });
    f.add(M(new THREE.PlaneGeometry(1.5, 0.85), mapped(ft, 0.6, { side: THREE.DoubleSide }), { at: [0.8, 4.4, 0], cast: false }));
    return f;
  };
  for (let k = 0; k < 6; k++) for (const s of [-1, 1]) day.add(at(flag(), -40 + k * 6, DECK, s * (BP.Wd / 2 + 1.2)));
  // the crowd on both sides of the road
  const landY = () => DECK;
  // (they face out along the bridge, toward the camera on the water beside it)
  const crowdA = makeCrowd(day, { count: 10, area: [-20, -8, 6.0, 10], lookAt: [30, DECK + 1.2, 16], ground: landY, seed: 5, D: 0.6 });
  const crowdB = makeCrowd(day, { count: 9, area: [-20, -8, -10, -6.0], lookAt: [30, DECK + 1.2, 10], ground: landY, seed: 9, D: 0.6 });
  for (const c of [crowdA, crowdB]) { c.react(W.opened - 0.1, 'cheer', { stagger: 0.5, face: 'happy', dur: 1.6 }); c.react(W.floated + 0.6, 'cheer', { stagger: 0.6, face: 'happy', dur: 1.2 }); }
  timed.push((t) => { crowdA.update(t); crowdB.update(t); });
  // cars streaming over the bridge both ways
  const cars = [], cr = rng(31);
  const carCols = ['#2f4a6a', '#7a2e30', '#2a2830', '#3f5a3a', '#c9b48a', '#5a5a62', '#1f3a7a'];
  for (let k = 0; k < 14; k++) {
    const dir = k % 2 ? 1 : -1, lane = dir > 0 ? (k % 4 < 2 ? 1.25 : 3.6) : (k % 4 < 2 ? -1.25 : -3.6);
    const car = makeCar({ color: carCols[k % carCols.length], detail: k < 8 });
    day.add(car);
    cars.push({ car, dir, lane, x0: -30 + cr() * 420, v: 11 + cr() * 3 });
  }
  const SPAN = 520, XMIN = -110;
  timed.push((t) => cars.forEach((c) => {
    const d = c.v * (t - CUT.s5);
    let x = c.x0 + c.dir * d;
    x = XMIN + ((((x - XMIN) % SPAN) + SPAN) % SPAN);
    c.car.position.set(x, DECK, c.lane);
    c.car.rotation.y = c.dir > 0 ? 0 : Math.PI;
    c.car.userData.roll?.(d);
  }));
  timed.push((t) => { day.visible = is40(t); });

  // ---- 1990: closed for repairs, the storm ----
  const site = new THREE.Group();
  g.add(site);
  const rainFx = rain({ box: [40, 330, 0, 60, -140, 60], count: 6000, speed: 22, len: 1.4, wind: [0.18, 0.1], color: '#d8e0ea', opacity: 0.45 });
  site.add(rainFx.g);
  timed.push((t) => { if (is90(t)) rainFx.update(t); });
  const rainShore = rain({ box: [-40, 10, DECK - 1, 30, 6, 40], count: 1600, speed: 20, len: 0.9, wind: [0.18, 0.1], color: '#d8e0ea', opacity: 0.4, seed: 9 });
  site.add(rainShore.g);
  timed.push((t) => { if (is90(t)) rainShore.update(t); });
  // repair kit rides on the pontoons: on pontoon 4 a site hut and a generator; on 5 and 6 scaffolds, open hatches,
  // hoses, cones down the lanes
  const ride = (i, obj, x, y, z, ry = 0) => { at(obj, x, y, z, ry); pons[i].add(obj); site.userData.items = (site.userData.items || []).concat(obj); return obj; };
  const PT = BP.H + 0.31; // the road surface in a pontoon's own space
  ride(4, siteHut(1), 6, PT, 3.4, Math.PI / 2);
  ride(4, G(M(rbox(1.4, 1.0, 0.9, 0.08), paint('#e0b23a'), { at: [0, 0.5, 0] }), M(cyl(0.06, 0.6, 8), iron(), { at: [0.4, 1.2, 0] })), -6, PT, 3.6);
  for (const i of [5, 6]) {
    ride(i, scaffold(7, 4.2, 1.3), -4, PT + 0.12, -(BP.Wd / 2 - 0.6));
    ride(i, scaffold(5, 3.0, 1.3), 6, PT + 0.12, BP.Wd / 2 - 0.6);
    for (const h of pons[i].userData.hatches) { h.rotation.z = 1.9; h.position.y += 0.45; h.position.x -= 0.45; }
    for (let k = 0; k < 7; k++) ride(i, cone(), -13 + k * 4.2, PT, (k % 2 ? 1 : -1) * 0.6);
    // hoses from the hatches across the deck
    ride(i, M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-BP.L * 0.35, 0.3, -5.4), new THREE.Vector3(-8, 0.05, -3), new THREE.Vector3(-4, 0.05, 1), new THREE.Vector3(2, 0.05, 2.6)]), 40, 0.09, 8), paint('#2a2a30', { roughness: 0.5 })), 0, PT, 0);
  }
  for (const i of [4, 5, 6, 7, 8]) for (const h of pons[i].userData.hatches) { const hole = M(new THREE.PlaneGeometry(0.8, 0.8), matte('#0e0c10', 1), { rot: [-Math.PI / 2, 0, 0], cast: false }); hole.position.copy(h.position).setY(BP.H + 0.553); if (i >= 5 && i <= 6) hole.position.x += 0.45; pons[i].add(hole); site.userData.items.push(hole); }
  // the closed road on land: a barrier and cones
  site.add(at(barrier(4, 'BRIDGE CLOSED'), -8, DECK, -2, Math.PI / 2), at(barrier(4, null), -8, DECK, 2.4, Math.PI / 2));
  for (let k = 0; k < 5; k++) site.add(at(cone(), -12, DECK, -4 + k * 2));
  timed.push((t) => { site.visible = is90(t); for (const o of site.userData.items) o.visible = is90(t); });
  // spray and bubbles where pontoons go under; waves over pontoon 6's deck as it fills
  const spray = puffs();
  g.add(spray.g);
  for (let i = F0; i <= F1; i++) {
    // when its middle reaches the water line
    let tw = 30;
    for (let t = 31; t < 41; t += 0.02) { const [a, b] = ends(i, t); if ((a + b) / 2 < -BP.H + BP.draft + 0.2) { tw = t; break; } }
    for (let k = 0; k < 4; k++) spray.burst(tw + k * 0.15, [px(i) + (k - 1.5) * 8, 1.0, (k % 2 ? 1 : -1) * 3], { count: 10, size: 3.6, spread: 7, life: 1.8, rise: 1.6, color: ['#f2f6f8', '#b9c6cc'], opacity: 0.6, seed: 70 + i * 5 + k });
  }
  for (let k = 0; k < 10; k++) spray.burst(W.giant + k * 0.24, [px(F0) + (k % 5 - 2) * 6, DECK - 0.5, (k % 2 ? 1 : -1) * (BP.Wd / 2 + 0.2)], { count: 6, size: 1.6, spread: 2.4, life: 0.9, rise: 0.8, color: ['#f2f6f8', '#b9c6cc'], opacity: 0.8, seed: 200 + k });
  timed.push((t) => spray.update(t));

  // ---- 1990: the man on the shore and the TV camera ----
  const cast = makeCast(g, { ground: () => DECK });
  const MAN = [-15, DECK, 23.6], MANY = -1.15;
  const man = cast.add('oldman', makeStickman(OLDMAN), { at: MAN, yaw: MANY, face: 'deadpan' });
  const cam = tvCamera();
  at(cam, -13.4, DECK, 22.1, -0.08);
  g.add(cam);
  const van = newsVan(2);
  at(van, -21, DECK, 32, 0.4);
  g.add(van);
  const umbrella = G(M(new THREE.SphereGeometry(0.9, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2.6), paint('#1f3a7a', { side: THREE.DoubleSide }), { at: [0, 0, 0] }), M(cyl(0.02, 1.0, 6), iron(), { at: [0, -0.5, 0] }));
  const GAP = [px(8), 1, 0];
  man.at(-10).lookAt(GAP, { dur: 0.1 });
  man.at(W.man2 - 0.3).lookAt([-20, 4.2, 26.5], { dur: 0.8 });
  man.at(W.shrugged - 0.15).shrug(1.0).face('smug');
  man.at(W.told - 0.05).says(1.15);
  man.at(W.sinks2 + 0.2).point(GAP, { hand: 'L', hold: 1.1 });
  man.at(W.never).face('deadpan');
  const puddles = [[-17, 26, 1.4], [-12, 25.5, 1.0], [-19, 21, 0.8]].map(([x, z, s]) => M(new THREE.CircleGeometry(s, 24), new THREE.MeshPhysicalMaterial({ color: '#5a5f66', roughness: 0.05, clearcoat: 1 }), { rot: [-Math.PI / 2, 0, 0], at: [x, DECK + 0.012, z], scale: [1.5, 1, 1], cast: false }));
  g.add(...puddles);
  timed.push((t) => { const v = t >= CUT.s7; man.actor.g.visible = v; cam.visible = v; van.visible = v; for (const p of puddles) p.visible = v; });

  const shots = [
    // 1940: over the crowd and under the banner, out along the road; then down beside it to see the pontoons float
    { name: 'bridge 1940: opening day, the cars, the pontoons floating', from: CUT.s5, to: CUT.s6, in: 'cut', mood: SUMMER, shadow: 60, pace: 'push',
      // (QA-proofed staging: low over the water beside the bridge, looking back at the shore; the pontoons float in
      // the foreground, the crowd under the banner cheers in the middle, Seattle behind; it pushes in toward them)
      T: [CUT.s5, W.bridge, W.floated, W.years, CUT.s6],
      pos: [[48, 6.2, 22.5], [40, 6.4, 20], [30, 6.6, 17.5], [20, 6.4, 15], [17, 6.3, 14.4]],
      look: [[-8, 3.4, 0], [-10, 3.6, 0], [-12, 3.6, 1], [-14, 3.6, 2], [-14.5, 3.6, 2]],
      fov: [36, 36, 38, 40, 40], focus: [64, 54, 42, 30, 27], K: 20, band: 0.02 },
    // 1990: the storm, on the deck among the repairs; pontoon 6 fills and sinks; up and back to see the chain go down
    { name: 'bridge 1990: the storm; one pontoon sinks and drags the rest', from: CUT.s6, to: CUT.s7, in: 'flash', foreground: true, mood: STORM, shadow: 80, pace: 'push',
      // (it stays looking down the bridge, +x: the near pontoons below, the sinking chain in the middle, the far ones
      // beyond; the camera rises and pulls back along the road so the whole half mile fits the tall frame)
      T: [CUT.s6, W.storm, W.filled, W.sank, W.dragged, W.sank2, CUT.s7],
      pos: [[104, 6.2, -1.2], [114, 6.0, -1.4], [118, 8.0, -3], [116, 14, -5], [112, 24, -7], [110, 33, -8], [110, 34, -8]],
      look: [[180, 3.6, 0], [184, 3.2, 0], [172, 1.6, 0], [200, -1, 0], [240, -6, 0], [268, -10, 0], [270, -10, 0]],
      fov: [42, 42, 42, 44, 46, 48, 48], focus: [70, 64, 55, 90, 140, 170, 172], K: 18, band: 0.02, hazeD: 0.0018 },
    // 1990: the shore, the old man with the gap in the bridge behind him
    { name: 'bridge 1990: the man on the shore, "Told you. Concrete sinks."', from: CUT.s7, to: CUT.s8, in: 'cut', mood: STORM, shadow: 30, pace: 'push',
      T: [CUT.s7, W.shrugged, W.told, CUT.s8],
      pos: [[-30, 5.2, 25.8], [-24.5, 4.8, 25.0], [-21.5, 4.6, 24.6], [-20.2, 4.55, 24.5]],
      look: [[-6, 2.8, 22.3], [-12, 3.0, 23.0], [-14, 3.3, 23.4], [-14.2, 3.3, 23.4]],
      fov: [36, 38, 38, 38], focus: [16, 9.5, 7.5, 6.2], K: 30, band: 0.04, hazeD: 0.004 },
  ];
  const labels = [
    ['1940', { at: [-6, DECK + 8.6, 0], from: W.y1940, to: W.almost - 0.1, size: 0.06 }],
    ['~50 YEARS', { at: [8, DECK + 5, 0], from: W.fifty, to: CUT.s6 - 0.05, size: 0.055 }],
    ['1990 · REPAIRS', { at: [px(4) + 6, DECK + 4.4, 3.4], from: W.y1990, to: W.one - 0.1, size: 0.05, rim: '#ffb04a' }],
    ['HALF A MILE', { at: [(px(F0) + px(F1)) / 2, 6, 0], from: W.half, to: CUT.s7 - 0.05, size: 0.06, rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}

// the road on land: asphalt with the same lines as the bridge
function roadLandTex() {
  return canvasTex(1024, 256, (c, w, h) => {
    c.fillStyle = '#4a474e'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e8c24a'; c.fillRect(0, h / 2 - 7, w, 4); c.fillRect(0, h / 2 + 3, w, 4);
    c.fillStyle = '#e9e4d6';
    for (const y of [h * 0.25, h * 0.75]) for (let x = 20; x < w; x += 170) c.fillRect(x, y - 2, 90, 5);
  }, { repeat: [20, 1] });
}
