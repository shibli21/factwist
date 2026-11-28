// 013 place: the LION BREWERY on Broad Street, a few doors from the pump. One flight (CUT.s6 to s7):
//   wide over the copper and the casks with men at work ("over seventy workers"); four brewers at the trestle lift
//   their tankards ("They drank beer, not water"); they cheer ("not one died"); Snow, at the end, ticks his list.
// Local space: floor y = 0, back wall at z = -5, side walls at x = -5 and +5, cameras at +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, copper, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, rivets, signTex, crate } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { smoke, glint, puffs } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { SNOW_IN, BREWER, barrel, lyingBarrel, tankard, listSheet, brickTex, flagTex, rep } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const BREW_LIGHT = {
  ...MOOD.ROOM, sunDir: dir(30, 46), sun: '#ffe0b0', sunI: 2.8,
  top: '#7a6050', hor: '#e8c8a0', gnd: '#4a3a30', glow: 0.7, disc: 0, envI: 1.0,
  haze: '#9a8068', hazeD: 0.012, charTint: '#fff2dc', charShadow: [0.66, 0.62, 0.66], bloom: 0.68, exposure: 1.08, sat: 1.12,
};
const ZB = -5, X0 = -5, X1 = 5, H = 6;
const ROW = [-0.98, -0.33, 0.33, 0.98]; // the four brewers behind the trestle
const RZ = -0.75;

// The copper: a riveted copper vessel on a brick base, brass bands, a domed lid with a vent pipe, a gauge glass,
// a valve wheel, an outlet tap, a ladder and a plank walk round its rim.
function copperVessel() {
  const g = new THREE.Group();
  g.add(M(rbox(2.9, 0.9, 2.9, 0.04), mapped(rep(brickTex('#8a4a36', 51), 1.5, 0.5), 0.85), { at: [0, 0.45, 0] }));
  g.add(M(lathe([[0, 0.9], [1.2, 0.92], [1.3, 1.2], [1.3, 2.6], [1.25, 2.7], [0, 2.7]], 48), copper(0.28)));
  for (const y of [1.25, 1.9, 2.55]) g.add(M(band(1.3, 0.08, 0.02), brass(0.2), { at: [0, y, 0] }));
  const spots = [];
  for (const y of [1.4, 2.1]) for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; spots.push({ p: new THREE.Vector3(Math.sin(a) * 1.302, y, Math.cos(a) * 1.302), n: new THREE.Vector3(Math.sin(a), 0, Math.cos(a)) }); }
  g.add(rivets(spots, 0.022, brass(0.25)));
  g.add(M(lathe([[1.27, 2.7], [1.0, 3.0], [0.5, 3.2], [0.25, 3.25], [0.25, 3.3]], 40), copper(0.25)));
  g.add(M(cyl(0.22, 3.0, 20), copper(0.3), { at: [0, 4.8, 0] }), M(band(0.22, 0.1, 0.02), brass(0.2), { at: [0, 3.5, 0] }));
  // gauge glass, valve wheel, outlet tap
  g.add(M(cyl(0.03, 0.9, 10), new THREE.MeshPhysicalMaterial({ color: '#d8a050', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.7 }), { at: [0.95, 1.9, 0.92] }));
  for (const y of [1.45, 2.35]) g.add(M(cyl(0.05, 0.08, 12), brass(0.2), { at: [0.95, y, 0.92] }));
  const wheel = G(M(new THREE.TorusGeometry(0.22, 0.025, 8, 28), paint('#b5342c')));
  for (let i = 0; i < 4; i++) wheel.add(M(rbox(0.42, 0.025, 0.02, 0.006), paint('#b5342c'), { rot: [0, 0, (i * Math.PI) / 4] }));
  wheel.add(M(cyl(0.05, 0.06, 12), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  at(wheel, -0.6, 1.5, 1.38);
  g.add(wheel);
  g.add(M(pipe([[0, 1.1, 1.25], [0, 1.05, 1.6], [0, 0.85, 1.75]], 0.07, 12, 20), copper(0.3)), M(cyl(0.09, 0.1, 14), brass(0.2), { at: [0, 0.8, 1.75] }));
  // plank walk with a rail, and a ladder up to it
  g.add(M(rbox(3.4, 0.08, 0.6, 0.02), mapped(F.woodTex('#8a6a44', 61), 0.7), { at: [0, 2.7, 1.6] }));
  for (const x of [-1.6, 0, 1.6]) g.add(M(cyl(0.03, 1.0, 8), iron(0.4), { at: [x, 3.2, 1.88] }), M(cyl(0.04, 2.7, 8), mapped(F.woodTex('#6a4a2a', 62), 0.7), { at: [x, 1.35, 1.85] }));
  g.add(M(cyl(0.025, 3.3, 8), iron(0.4), { at: [0, 3.7, 1.88], rot: [0, 0, Math.PI / 2] }));
  return g;
}

export function buildBrewery() {
  const g = new THREE.Group(), timed = [];
  // ---- the hall: brick walls, flagged floor, roof trusses, high windows with sun shafts ----
  const brick = mapped(rep(brickTex('#9a5038', 41), 10 / 1.9, H / 1.9), 0.86);
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 12), mapped(rep(flagTex(43), 5, 6), 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1], cast: false }));
  g.add(M(new THREE.BoxGeometry(X1 - X0, H, 0.3), brick, { at: [0, H / 2, ZB - 0.15] }));
  for (const x of [X0 - 0.15, X1 + 0.15]) g.add(M(new THREE.BoxGeometry(0.3, H, 12), brick, { at: [x, H / 2, 1] }));
  g.add(M(new THREE.BoxGeometry(X1 - X0 + 0.6, 0.2, 12), matte('#4a3a30', 0.9), { at: [0, H, 1] }));
  for (const z of [-3.5, -0.5, 2.5]) g.add(M(rbox(X1 - X0, 0.25, 0.25, 0.02), mapped(F.woodTex('#5a3a22', 63), 0.8), { at: [0, H - 0.4, z] }));
  for (const x of [-3, 0, 3]) {
    g.add(M(new THREE.PlaneGeometry(1.4, 1.6), matte('#fff0d0', 1, { emissive: new THREE.Color('#ffe4b0'), emissiveIntensity: 0.9 }), { at: [x, 4.4, ZB + 0.01], cast: false }));
    for (let i = 1; i < 3; i++) g.add(M(rbox(0.05, 1.6, 0.05, 0.01), paint('#2a2a2a'), { at: [x - 0.7 + i * 0.47, 4.4, ZB + 0.04] }));
    g.add(F.lightShaft({ from: [x - 0.7, x + 0.7, 3.6, 5.2], dirn: [0.15, -0.75, 1], len: 6, opacity: 0.035 }).translateZ(ZB + 0.02));
  }
  const sign = M(new THREE.PlaneGeometry(3.2, 0.6), mapped(signTex(['LION BREWERY', 'HUGGINS & CO'], { w: 1024, h: 192, bg: '#2a3a2a', fg: '#f0c860', border: '#f0c860' }), 0.45), { at: [0, 3.2, ZB + 0.02], cast: false });
  g.add(sign);
  // ---- the copper, the vats, the cask rack, the hoist ----
  const cv = copperVessel();
  at(cv, -2.8, 0, -3.2);
  g.add(cv);
  for (const [x, z] of [[2.4, -3.6], [3.9, -3.0]]) { const v = barrel({ r: 0.95, h: 2.4, color: '#7a5030', seed: 70 + x }); at(v, x, 0, z); g.add(v); }
  const rack = new THREE.Group();
  at(rack, 3.6, 0, -0.6, -Math.PI / 2);
  g.add(rack);
  for (const y of [0.25, 0.95]) rack.add(M(rbox(3.4, 0.08, 0.12, 0.01), mapped(F.woodTex('#6a4a2a', 64), 0.8), { at: [0, y, -0.32] }), M(rbox(3.4, 0.08, 0.12, 0.01), mapped(F.woodTex('#6a4a2a', 65), 0.8), { at: [0, y, 0.32] }));
  for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) { const b = lyingBarrel({ r: 0.32, h: 0.8, seed: 80 + i + row * 4, color: ['#9a6a3a', '#8a5a32'][(i + row) % 2] }); b.rotation.y = Math.PI / 2; at(b, -1.25 + i * 0.82, 0.3 + row * 0.7, 0.4); rack.add(b); }
  const chain = M(pipe([[0.5, H - 0.4, 0.5], [0.5, 2.6, 0.5]], 0.02, 6, 6), iron(0.4));
  const hook = M(new THREE.TorusGeometry(0.1, 0.025, 8, 16, Math.PI * 1.4), iron(0.4), { at: [0.5, 2.5, 0.5], rot: [0, 0, Math.PI] });
  chain.userData.floats = hook.userData.floats = true; // hung from the beam
  g.add(chain, hook);
  // malt sacks, standing casks, a cart, buckets, a scale
  const sack = (x, z, ry, c = '#c7b48a') => g.add(M(new THREE.SphereGeometry(0.35, 14, 10), matte(c, 0.95), { at: [x, 0.3, z], scale: [1, 0.85, 0.75], rot: [0, ry, 0.08] }));
  sack(-4.2, -1.0, 0.2); sack(-4.3, -0.3, 1.0, '#b8a478'); sack(-4.0, 0.4, 0.5); sack(-4.25, -0.65, 0.8, '#d0bc90');
  for (const [x, z, s] of [[-3.2, 0.6, 1], [2.4, -1.6, 2], [2.0, -1.0, 3]]) g.add(at(barrel({ seed: 90 + s }), x, 0, z));
  g.add(at(crate(0.6, 7), -3.6, 0, 1.5, 0.3), at(crate(0.5, 8), -3.5, 0.6, 1.5, -0.1));
  // ---- the trestle with a cask on a cradle and tankards ----
  const tw = mapped(F.woodTex('#8a6a44', 66), 0.65);
  g.add(M(rbox(3.4, 0.07, 0.8, 0.015), tw, { at: [0, 0.72, RZ + 0.55] }));
  for (const x of [-1.5, 1.5]) for (const s of [-1, 1]) g.add(M(rbox(0.06, 0.75, 0.06, 0.01), tw, { at: [x + s * 0.05, 0.36, RZ + 0.55], rot: [s * 0.25, 0, 0] }));
  const cask = barrel({ r: 0.28, h: 0.7, seed: 99 });
  cask.rotation.z = Math.PI / 2;
  cask.position.set(1.95 + 0.35, 1.1, RZ + 0.55);
  g.add(cask, M(rbox(0.5, 0.35, 0.5, 0.02), tw, { at: [2.3, 0.75 - 0.02, RZ + 0.55] }));
  const spigot = [M(cyl(0.025, 0.12, 8), brass(0.15), { at: [1.92, 1.02, RZ + 0.55], rot: [0, 0, Math.PI / 2] }), M(rbox(0.04, 0.08, 0.02, 0.005), brass(0.15), { at: [1.86, 1.08, RZ + 0.55] })];
  spigot.forEach((m) => { m.userData.floats = true; }); // fixed to the cask
  g.add(...spigot);
  for (let i = 0; i < 3; i++) { const tk = tankard(); at(tk, -1.5 + i * 0.25, 0.755, RZ + 0.75); g.add(tk); }
  const bl = F.blob(4, 1.4, { opacity: 0.35 });
  bl.position.z = RZ + 0.55;
  g.add(bl);

  // ---- people: four at the trestle, two at work behind, Snow at the end ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const men = ROW.map((x, i) => add('b' + i, BREWER[i], { at: [x, 0, RZ], yaw: [0.2, 0.05, -0.05, -0.2][i], face: 'happy' }));
  const mugs = men.map((m) => { const tk = tankard(); g.add(tk); cast.attach(tk, -10, m.actor.sockets.handR, { pos: [0.02, 0.02, 0.05], rot: [-1.45, 0, 0] }); return tk; });
  men.forEach((m, i) => {
    m.at(-1).carry({ hand: 'R', carry: [0.4, -0.15, 0.6] }).lookAt(men[i < 2 ? i + 1 : i - 1]);
    const lift = W.beer - 0.35 + i * 0.12;
    m.at(lift).reach([ROW[i] - 0.1, 1.28, RZ + 0.42], { hand: 'R', hold: 0.75, in: 0.25 }).lookAt([ROW[i] * 0.5, 1.6, 3.5], { dur: 1.6 });
    m.at(lift + 1.0).carry({ hand: 'R', carry: [0.4, -0.15, 0.6] });
    m.at(W.notOne - 0.1 + i * 0.07).reach([ROW[i] * 1.05, 1.85, RZ + 0.25], { hand: 'R', hold: 1.0, in: 0.2 }).laugh(1.3); // the tankard raised; the feet stay on the floor
  });
  men[1].at(W.seventy - 0.5).laugh(1.0);
  men[2].at(W.seventy - 0.3).says(0.8);
  // two at work behind: one rolls along to the rack, one taps a cask
  const w1 = add('w1', BREWER[2], { at: [-1.4, 0, -2.4], yaw: 1.4, face: 'calm' });
  const w2 = add('w2', BREWER[3], { at: [1.6, 0, -2.6], yaw: 0.3, face: 'calm' });
  w1.at(CUT.s6 - 0.2).walkTo([0.6, 0, -2.0], { speed: 1.1 }).then.walkTo([1.2, 0, -1.6], { speed: 1.0, yaw: 0.5 });
  w2.at(CUT.s6 + 0.3).hammer([2.2, 1.05, -2.25], { hits: 6, rate: 1.8, hand: 'R' }).lookAt([2.2, 1.0, -2.25], { dur: 3.4 });
  w2.at(W.notOne).lookAt(men[3], { dur: 1 }).face('happy');
  const snow = add('snow', SNOW_IN, { at: [1.35, 0, -1.1], yaw: -0.4, face: 'calm' });
  const list = listSheet();
  g.add(list);
  cast.attach(list, -10, snow.actor.sockets.handL, { pos: [0, 0.1, 0.03], rot: [-0.3, 0, 0] });
  snow.at(-1).carry({ hand: 'L', carry: [0.35, -0.2, 0.55] }).lookAt(men[3]);
  snow.at(W.notOne - 0.2).write([1.3, 1.05, -0.6], { hand: 'R', dur: 1.0 }).lookAt([1.25, 1.0, -0.65], { dur: 1.0 });
  snow.at(W.died2 + 0.1).lookAt([1.6, 1.6, 3.5], { dur: 1.2 }).face('smug');

  // ---- effects: steam from the copper, froth flecks, glints ----
  const steam = smoke({ at: [-2.8, 6.2, -3.2], rate: 5, life: 3, rise: 0.6, drift: [0.2, 0.2], size: [0.4, 1.8], color: ['#f2ece6', '#c8c0bc'], opacity: 0.3, seed: 6, soft: true });
  const vent = smoke({ at: [-1.7, 3.0, -2.2], rate: 4, life: 2.2, rise: 0.5, drift: [0.15, 0.25], size: [0.2, 0.9], color: ['#f6f0ea', '#d0c8c4'], opacity: 0.32, seed: 7, soft: true });
  g.add(steam.g, vent.g);
  const fx = puffs();
  g.add(fx.g);
  ROW.forEach((x, i) => fx.burst(W.notOne + 0.25 + i * 0.07, [x, 1.95, RZ + 0.1], { count: 4, size: 0.12, color: '#f6ecd0', life: 0.6, spread: 0.18, rise: 0.4, opacity: 0.6, seed: 30 + i }));
  for (const e of cast.events()) if (e.kind === 'step') fx.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.18, color: '#c8b8a0', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [-1.6, 2.6, -1.95], size: 0.5, t0: CUT.s6 + 0.4 }, { at: [-2.0, 1.9, -2.0], size: 0.4, t0: W.beer }]);
  g.add(stars.g);
  timed.push((t) => { steam.update(t); vent.update(t); fx.update(t); stars.update(t); });

  const shots = [{
    // one push at the trestle from the door: the copper and the vats far left, the four brewers in the middle
    name: 'brewery: seventy men; beer, not water; not one died', from: CUT.s6, to: CUT.s7, in: 'whip', dir: -1, mood: BREW_LIGHT, shadow: 12, hazeD: 0.012,
    T: [CUT.s6, W.seventy, W.beer, W.notOne, CUT.s7],
    pos: [[1.3, 3.2, 8.2], [0.7, 2.3, 6.6], [0.35, 1.8, 5.5], [0.2, 1.7, 5.0], [0.2, 1.7, 4.8]],
    look: [[-0.6, 1.5, -1.8], [-0.2, 1.35, -1.1], [0.2, 1.3, -0.8], [0.3, 1.3, -0.7], [0.3, 1.3, -0.6]],
    fov: [38, 42, 46, 48, 48], focus: [10.5, 8.0, 6.3, 5.7, 5.4], K: [44, 50, 54, 56, 56], pace: 'push', band: 0.06,
  }];
  const labels = [
    ['70+ WORKERS', { at: [0, 2.45, RZ], from: W.seventy - 0.1, to: W.beer - 0.15, size: 0.055 }],
    ['BEER, NOT WATER', { at: [-0.3, 2.25, RZ], from: W.beer, to: W.notOne - 0.1, size: 0.05, icon: 'tick' }],
    ['0 DIED', { at: [0.3, 2.3, RZ], from: W.notOne + 0.2, to: CUT.s7 - 0.03, size: 0.07, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
