// 028 place: the REVEAL. A cut-open diorama on a dark stage: the keep stands on a block of earth sliced off flush with its
// south face (z = 8.4), and the slice shows the mine (the tunnel) dug under the south-east corner, held up by timber props.
// ONE flight (s9):
//   sappers bring in a tub of pig fat and stack it with brushwood among the props      "Here is why the king wanted fat pigs."
//   a torch, the fat catches, the props burn                                           "The fat was fuel for a fire beneath the tower."
//   the burnt props give, the earth over the tunnel drops, the corner sags              "After the fire, a tunnel under one corner caved in."
//   a stone bounces off the turret                                                     "The stone could stand up to blows from outside."
//   the corner, hanging over the hole, breaks away and falls                           "It couldn't hang in thin air."
// Everything is a pure function of t.
import * as THREE from 'three';
import { matte, mapped, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, plankTex, grassTex } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { fire, puffs, sparks, smoke } from '@kit/toy/fx.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { makeKeep, worldUV } from '../keep.js';
import { fatTub, stoneBall, helm, torch as torchProp, DARKW } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(40, 42), sun: '#ffe9cf', sunI: 3.1,
  top: '#141c38', hor: '#3c4c7c', gnd: '#0e1226', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#111a34', hazeD: 0.005, charTint: '#fff4e2', charShadow: [0.62, 0.62, 0.78],
  bloom: 0.9, exposure: 1.05, sat: 1.1,
};
export const FALL = W.hang - 0.5; // the corner lets go
const CAVE = W.caved; // the burnt props give way
const TUN = { x0: 3, x1: 24, y0: -4.6, y1: -2.0, z0: 4.4, z1: 8.4 };

function earthTex() {
  return canvasTex(256, 512, (c, w, h) => {
    const r = rng(17);
    const bands = [[0, 0.06, '#4a3a2a'], [0.06, 0.2, '#7a5a3c'], [0.2, 0.42, '#9a7650'], [0.42, 0.62, '#b8a27c'], [0.62, 1, '#d9d0bc']];
    for (const [a, b, col] of bands) { c.fillStyle = col; c.fillRect(0, a * h, w, (b - a) * h + 1); }
    for (let i = 0; i < 2600; i++) { const y = r() * h; c.fillStyle = y > 0.62 * h ? 'rgba(150,140,125,0.25)' : 'rgba(40,28,20,0.18)'; c.fillRect(r() * w, y, 2 + r() * 4, 2 + r() * 3); }
    for (let i = 0; i < 40; i++) { c.fillStyle = '#3a3440'; c.beginPath(); c.ellipse(r() * w, (0.66 + r() * 0.3) * h, 4 + r() * 6, 3 + r() * 4, r() * 3, 0, 6.3); c.fill(); } // flints in the chalk
    c.strokeStyle = 'rgba(40,28,20,0.3)'; c.lineWidth = 2;
    for (const y of [0.2, 0.42, 0.62]) { c.beginPath(); c.moveTo(0, y * h); for (let x = 0; x <= w; x += 16) c.lineTo(x, y * h + Math.sin(x * 0.07 + y * 9) * 4); c.stroke(); }
  }, { repeat: [1, 1] });
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const EARTH = new THREE.MeshStandardMaterial({ map: earthTex(), roughness: 0.9 });
  const ebox = (x0, x1, y0, y1, z0, z1, mat = EARTH) => { const geo = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); geo.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); worldUV(geo, 8); return M(geo, mat); };
  const GRASS = mapped(grassTex(8, '#6f8a46', [1, 1]), 1);
  const gbox = (x0, x1, z0, z1) => { const geo = new THREE.BoxGeometry(x1 - x0, 0.12, z1 - z0); geo.translate((x0 + x1) / 2, 0.05, (z0 + z1) / 2); worldUV(geo, 3); return M(geo, GRASS, { cast: false }); };

  // ---- the stage: dark glossy floor panels, the slab of earth on it ----
  g.add(M(new THREE.PlaneGeometry(200, 120), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#18213f'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.4)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [50, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [10, -8, 30], cast: false }));
  g.add(ebox(-30, TUN.x0, -8, 0, -30, 8.4), ebox(TUN.x0, 34, -8, TUN.y0, -30, 8.4), ebox(TUN.x0, 34, TUN.y0, 0, -30, TUN.z0), ebox(10, 22, TUN.y1, 0, TUN.z0, 8.4), ebox(24, 34, TUN.y0, 0, TUN.z0, 8.4));
  g.add(gbox(-30, 34, -30, TUN.z0), gbox(-30, TUN.x0, TUN.z0, 8.4), gbox(10, 22, TUN.z0, 8.4), gbox(24, 34, TUN.z0, 8.4));
  // a brass edge round the slab, like a model on show
  g.add(M(rbox(64.2, 0.14, 0.14, 0.03), new THREE.MeshStandardMaterial({ color: '#f2b24a', roughness: 0.2, metalness: 1 }), { at: [2, 0.12, 8.45] }));
  // the block of earth over the tunnel, under the corner: it drops into the tunnel when the props give
  const block = G(ebox(TUN.x0, 10, TUN.y1, 0, TUN.z0, 8.4), gbox(TUN.x0, 10, TUN.z0, 8.4));
  g.add(block);
  // the shaft down to the tunnel with a ladder, and the spoil heap beside it
  for (const s of [-1, 1]) g.add(M(rbox(0.08, 5.2, 0.08, 0.01), DARKW(), { at: [23 + s * 0.3, -2.0, 4.8], rot: [0.12, 0, 0] }));
  for (let i = 0; i < 10; i++) g.add(M(cyl(0.03, 0.6, 6), DARKW(), { at: [23, -4.3 + i * 0.5, 4.8 + 0.06 * (i - 5)], rot: [0, 0, Math.PI / 2] }));
  g.add(M(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), matte('#8a6a48', 0.95), { at: [28, 0, 0], scale: [3.5, 1.6, 3] }));

  // ---- the tunnel: floor, lagging overhead, posts and caps ----
  g.add(M(new THREE.PlaneGeometry(TUN.x1 - TUN.x0, 4), mapped(plankTex('#6a4e34', 7, 8, [6, 2]), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [(TUN.x0 + TUN.x1) / 2, TUN.y0 + 0.01, 6.4], cast: false }));
  const PROP = new THREE.MeshStandardMaterial({ map: plankTex('#a8804e', 3, 3, [1, 2]), roughness: 0.8, emissive: '#ff5a14', emissiveIntensity: 0 });
  const lag = new THREE.MeshStandardMaterial({ map: plankTex('#9a7448', 5, 10, [8, 1]), roughness: 0.85, emissive: '#ff5a14', emissiveIntensity: 0 });
  const lagging = M(new THREE.PlaneGeometry(TUN.x1 - TUN.x0, 4), lag, { rot: [Math.PI / 2, 0, 0], at: [(TUN.x0 + TUN.x1) / 2, TUN.y1 - 0.02, 6.4], cast: false });
  g.add(lagging);
  const sets = [];
  for (let x = 3.7; x < 21.5; x += 1.45) {
    const s = new THREE.Group();
    s.position.set(x, TUN.y0, 0);
    s.add(M(rbox(0.26, 2.4, 0.26, 0.03), PROP, { at: [0, 1.2, 4.75] }));
    if (x > 14) s.add(M(rbox(0.22, 2.4, 0.22, 0.03), PROP, { at: [0, 1.2, 8.15] }));
    s.add(M(rbox(0.3, 0.26, 3.9, 0.03), PROP, { at: [0, 2.47, 6.4] }));
    s.add(M(rbox(0.06, 0.6, 0.06, 0.01), PROP, { at: [0.22, 2.2, 4.75], rot: [0, 0, 0.7] }));
    g.add(s);
    sets.push({ s, x, under: x < 10.2, k: sets.length });
  }
  // two lanterns hung from the caps light the tunnel
  for (const x of [8.0, 15.5]) {
    const l = new THREE.PointLight('#ffb36a', 38, 13, 2);
    l.position.set(x, TUN.y1 - 0.6, 6.6);
    g.add(l, M(new THREE.SphereGeometry(0.11, 12, 8), glow('#ffcf8a', 4), { at: [x, TUN.y1 - 0.55, 6.6], cast: false }), M(cyl(0.012, 0.4, 4), matte('#2a2226', 0.6), { at: [x, TUN.y1 - 0.25, 6.6], cast: false }));
  }
  // the fuel: tubs of pig fat and bundles of brushwood among the props under the corner
  const bundle = () => { const b = new THREE.Group(); for (let i = 0; i < 9; i++) b.add(M(cyl(0.035, 1.3, 5), matte(i % 2 ? '#7a5a36' : '#5e4228', 0.9), { at: [((i % 3) - 1) * 0.08, 0.1 + Math.floor(i / 3) * 0.07, 0], rot: [Math.PI / 2 + (i % 3) * 0.05, 0, 0.3 + i * 0.03] })); b.add(M(new THREE.TorusGeometry(0.14, 0.02, 5, 12), matte('#cdbf9f', 0.8), { at: [0, 0.17, 0] })); return b; };
  for (const [x, z, r] of [[4.6, 6.0, 0.2], [6.3, 7.1, -0.5], [8.1, 5.6, 0.9], [5.4, 5.3, 1.4], [7.4, 6.4, 0.1]]) g.add(at(bundle(), x, TUN.y0, z, r));
  for (const [x, z] of [[5.2, 7.0], [7.0, 5.4], [8.8, 7.2], [6.2, 6.1]]) g.add(at(fatTub(), x, TUN.y0, z));
  const tub = fatTub({ inked: true });
  g.add(tub);

  // ---- the keep: its corner sags when the props give, then falls into the hole and out over the stage ----
  const floor = (x, z) => (z > 8.4 ? -7.6 : x > TUN.x0 && x < 10 && z > TUN.z0 ? -3.6 : 0.4);
  const keep = makeKeep({ corner: 'square', collapse: { t0: FALL, floor }, seed: 5 });
  g.add(keep.g);

  // ---- the sappers ----
  const SAPPER = (c) => ({ costume: { kind: 'plain', color: c, button: '#e9d9b8' }, hair: 'short', hairColor: '#3a2418', moustache: true });
  const s1a = makeStickman(SAPPER('#8a5a34')), s2a = makeStickman(SAPPER('#4a6a5a'));
  helm(s1a, { color: '#8f969c' }); helm(s2a, { color: '#8f969c' });
  const s1 = cast.add('s1', s1a, { at: [13.6, TUN.y0, 6.9], yaw: -Math.PI / 2, face: 'calm' });
  const s2 = cast.add('s2', s2a, { at: [15.4, TUN.y0, 7.5], yaw: -Math.PI / 2, face: 'calm' });
  cast.attach(tub, -10, s1a.sockets.handR, { pos: [0, -0.22, 0.12] });
  s1.at(-10).carry({ hand: 'R', carry: [0.3, -0.4, 0.6] });
  s1.at(CUT.s9 - 0.3).walkTo([10.9, TUN.y0, 7.0], { speed: 1.4 });
  s1.at(W.fatPigs - 0.35).putDown(tub, [10.0, TUN.y0, 7.3], { hand: 'R' });
  s1.at(W.fatPigs + 0.3).turnTo(0.6, { dur: 0.35 });
  s1.at(W.fatPigs + 0.7).lookAt([14, -2.8, 13], { dur: 1.2 }).face('smug');
  const tc = torchProp();
  g.add(tc);
  cast.attach(tc, -10, s2a.sockets.handR, { pos: [0, -0.1, 0], rot: [-0.6, 0, 0] });
  s2.at(-10).carry({ hand: 'R', carry: [0.45, -0.1, 0.55] });
  s2.at(CUT.s9 + 0.2).walkTo([11.9, TUN.y0, 7.7], { speed: 1.4 });
  s2.at(W.fire - 1.0).turnTo(0.9, { dur: 0.35 });
  s2.at(W.fire - 0.55).reach([10.6, TUN.y0 + 0.5, 7.1], { hand: 'R', hold: 0.55 });
  s1.at(W.fire + 0.3).runTo([20.4, TUN.y0, 6.6], { speed: 3.2, yaw: -1.2 });
  s2.at(W.fire + 0.15).runTo([21.4, TUN.y0, 7.6], { speed: 3.4, yaw: -1.5 });
  s1.at(CAVE + 0.05).gasp(1.2); s2.at(CAVE + 0.1).flinch(0.9);
  const torchFire = fire({ at: (t) => { tc.updateWorldMatrix(true, false); const p = new THREE.Vector3(...tc.userData.tip).applyMatrix4(tc.matrixWorld); g.worldToLocal(p); return p.toArray(); }, size: 0.24, rate: 28, smoke: false, from: CUT.s9 - 1, to: W.fire + 1.5, seed: 8 });
  g.add(torchFire.g);

  // ---- fire along the props, then the cave-in ----
  const flames = [4.4, 5.9, 7.3, 8.7, 10.1].map((x, i) => { const f = fire({ at: [x, TUN.y0 + 0.5, 6.4 + (i % 2 ? 0.7 : -0.6)], size: 1.0 + 0.2 * (i % 2), from: W.fire + i * 0.18, to: CAVE + 0.6 + i * 0.1, rate: 46, drift: [0.4, 0.2], rise: 0.7, smokeLife: 2.4, smokeSize: [0.6, 2.6], seed: 20 + i }); g.add(f.g); return f; });
  const dust = puffs(), chips = sparks({ gain: 1.4 }), embers = sparks({ gain: 6 });
  g.add(dust.g, chips.g, embers.g);
  dust.burst(CAVE + 0.05, [6.5, -2.5, 7.5], { count: 14, size: 2.2, spread: 3.2, life: 3, rise: 0.4, color: ['#b8a27c', '#7a5a3c'], opacity: 0.7, seed: 3 });
  dust.burst(CAVE + 0.25, [6.5, -0.2, 8.6], { count: 10, size: 1.8, spread: 2.6, life: 2.6, rise: 0.6, color: ['#d8ccb4', '#a89c86'], opacity: 0.55, seed: 4 });
  for (let i = 0; i < 6; i++) embers.burst(W.fire + 0.4 + i * 0.5, [4.6 + i * 1.1, TUN.y0 + 0.6, 6.6], { count: 10, speed: 2.5, life: 0.9, gravity: -1.2, color: ['#fff0b8', '#ff6a1a'], streak: 0.04, width: 0.025, dir: [0, 1, 0.2], cone: 0.6, seed: 30 + i });
  embers.burst(CAVE + 0.1, [6.8, -3.0, 7.0], { count: 30, speed: 4.5, life: 1.0, gravity: 3, color: ['#fff0b8', '#ff6a1a'], streak: 0.04, width: 0.03, cone: 1, seed: 41 });
  // the stone that bounces off the turret
  const HIT = [8.78, 9.2, 6.6], TH = W.blows;
  const ball = stoneBall(0.38);
  g.add(ball);
  const ballAt = (t, out) => {
    const d = t - TH;
    if (d < 0) return out.set(HIT[0] - 34 * d, HIT[1] - 4 * d - 4.9 * d * d, HIT[2] - 3 * d);
    const s = Math.min(d, 1.9);
    return out.set(HIT[0] + 5 * s, HIT[1] + 2.5 * s - 4.9 * s * s, HIT[2] + 1.2 * s);
  };
  dust.burst(TH, [HIT[0] + 0.1, HIT[1], HIT[2]], { count: 9, size: 1.2, spread: 1.4, life: 1.6, rise: 0.2, color: ['#e2d6bc', '#a89c86'], opacity: 0.7, seed: 7 });
  chips.burst(TH, HIT, { count: 18, speed: 5, life: 0.8, color: ['#efe4c8', '#8f8470'], streak: 0.03, width: 0.04, dir: [1, 0.3, 0.2], cone: 0.7, seed: 8 });
  const smk = smoke({ at: [7.5, -2.2, 7.8], rate: 6, life: 4, rise: 1.6, drift: [0.3, 0.6], size: [1.2, 5], color: ['#3a3236', '#7a7076'], opacity: 0.4, from: W.fire + 0.6, to: CAVE + 2, seed: 50 });
  g.add(smk.g);

  timed.push((t) => {
    const burn = ease((t - W.fire - 0.3) / 2.8), glowK = burn * (1 - ease((t - CAVE - 1.2) / 2)) * (0.75 + 0.25 * Math.sin(t * 17));
    const c = 1 - 0.82 * burn;
    PROP.color.setRGB(c, c * 0.96, c * 0.93); PROP.emissiveIntensity = 0.9 * glowK;
    lag.color.setRGB(c, c * 0.96, c * 0.93); lag.emissiveIntensity = 0.6 * glowK;
    const cave = ease((t - CAVE) / 0.35);
    for (const q of sets) {
      if (!q.under) continue;
      q.s.rotation.z = cave * (q.k % 2 ? 0.55 : -0.45);
      q.s.position.y = TUN.y0 - cave * 0.25;
      q.s.scale.y = 1 - 0.35 * cave;
    }
    block.position.y = -1.85 * cave * cave;
    block.rotation.z = 0.06 * cave;
    flames.forEach((f) => f.update(t));
    torchFire.update(t);
    smk.update(t);
    ball.visible = t > TH - 1.2 && t < TH + 1.9;
    ballAt(t, ball.position);
    dust.update(t); chips.update(t); embers.update(t);
  });

  const shots = [
    { name: 'reveal: the mine under the corner; the fat, the fire, the cave-in, the fall', from: CUT.s9, to: CUT.s10, in: 'flash', mood: STAGE, shadow: 22,
      T: [CUT.s9, W.fatPigs, W.fire, W.tunnel, W.caved + 0.6, W.blows, W.hang, CUT.s10],
      pos: [[30, 6, 32], [15.4, -2.9, 13.8], [14.0, -2.9, 13.4], [19, 0.5, 22], [26, 9, 28], [26.5, 11, 28.5], [30, 10, 34], [33, 10, 38]],
      look: [[11, -2.5, 5], [11.1, -3.5, 7.1], [10.0, -3.5, 7.0], [7, -1.6, 6], [7, 6, 6], [7, 8, 6], [6, 4, 6], [6, 2, 6]],
      fov: [36, 34, 34, 35, 36, 36, 37, 38], focus: [34, 7.8, 7.7, 20, 29, 30, 37.5, 42.6], K: 60, band: 0.05 },
  ];
  const labels = [
    ['PIG FAT', { at: [10.7, -2.8, 7.8], from: W.fatPigs, to: W.fire - 0.1, size: 0.055, rim: '#ffb0a8' }],
    ['TIMBER PROPS', { at: [8.0, -1.4, 8.8], from: W.fire, to: W.tunnel - 0.1, size: 0.05 }],
    ['TUNNEL', { at: [9.8, -1.2, 8.8], from: W.tunnel, to: W.stone, size: 0.055 }],
    ['STONE: FINE', { at: [12, 11.6, 8], from: W.blows, to: W.hang - 0.1, size: 0.05, icon: 'tick' }],
    ['NO SUPPORT', { at: [6.2, -0.6, 10], from: W.hang, to: CUT.s10 - 0.05, size: 0.058, icon: 'x', rim: '#ff6b5a' }],
  ];
  const SAG = W.caved + 0.15;
  return {
    g, cast, shots, labels,
    update(t) {
      keep.update(t);
      const sag = 0.28 * ease((t - SAG) / 0.4);
      if (sag > 0) for (const f of keep.fallers) f.grp.position.y -= sag;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
