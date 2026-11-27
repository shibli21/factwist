// 031 place: the FROZEN POND at Rockwood, winter 1806. One visit, one flight (CUT.s2):
//   young Tudor on the ice ("Frederic Tudor was a young Boston merchant with an idea"), then across the pond to the
//   men sawing it into slabs ("New England's ponds froze in winter"). Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint, snowfall, smoke } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { iceBlock, iceSaw, snowTex, snowForest, bareTree, house, barrel, WALNUT } from '../props.js';
import { TUDOR } from './boston.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const WINTER = { ...MOOD.GOLDEN, sun: '#ffe4c0', sunI: 3.2, top: '#93a2c8', hor: '#e6e0e6', gnd: '#6a6878', haze: '#c2c4d2', hazeD: 0.0085, charTint: '#fffaf0', charShadow: [0.62, 0.64, 0.8], sat: 1.1 };
const SUN = sunAt(WINTER, 35, 22);
const CUTTER1 = { costume: { kind: 'overalls', denim: '#3f5f8a', shirt: '#c8442e', kerchief: '#e9c84a' }, hat: 'cap', hatOpt: { color: '#6a2a2a', band: '#2a1a1a' }, hairColor: '#6a4a2a', scarf: '#2f6a8a' };
const CUTTER2 = { costume: { kind: 'overalls', denim: '#6a4a30', shirt: '#2f6a8a', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#2f3a4a' }, hairColor: '#2a2024', moustache: true, scarf: '#e9c84a' };

export function buildPond() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const r = rng(77);

  // ---- ground: snow all round, the pond a sheet of glossy pale ice with saw lines and scuffs ----
  g.add(M(new THREE.PlaneGeometry(600, 600), mapped(snowTex(5, [120, 120]), 0.92), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, 0], cast: false }));
  const iceTex = canvasTex(1024, 1024, (c, w, h) => {
    const rr = rng(9);
    c.fillStyle = '#b9d9e6'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(255,255,255,${0.08 + rr() * 0.2})`; c.beginPath(); c.ellipse(rr() * w, rr() * h, 20 + rr() * 90, 6 + rr() * 26, rr() * 3, 0, 6.283); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2;
    for (let i = 0; i < 160; i++) { const x = rr() * w, y = rr() * h, a = rr() * 6.28, l = 20 + rr() * 80; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    c.strokeStyle = 'rgba(70,110,140,0.35)'; c.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) { const x = rr() * w, y = rr() * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) c.lineTo(x + (rr() - 0.5) * 120, y + (rr() - 0.5) * 120); c.stroke(); }
  }, { repeat: [4, 3] });
  const pondShape = new THREE.Shape();
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, rr = 1 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7); const x = 14 + Math.cos(a) * 26 * rr, z = -10 + Math.sin(a) * 15 * rr; i ? pondShape.lineTo(x, z) : pondShape.moveTo(x, z); }
  const pondGeo = new THREE.ShapeGeometry(pondShape, 40);
  pondGeo.rotateX(Math.PI / 2);
  // ShapeGeometry is in x-y; rotating +90 about x puts the shape's y on z
  const uvs = pondGeo.attributes.uv; for (let i = 0; i < uvs.count; i++) uvs.setXY(i, uvs.getX(i) / 60, uvs.getY(i) / 40);
  const pond = M(pondGeo, new THREE.MeshPhysicalMaterial({ map: iceTex, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.3, side: THREE.DoubleSide }), { at: [0, 0.015, 0], cast: false });
  g.add(pond);
  // a snow bank round the pond's rim
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, rr = 1 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7); g.add(M(new THREE.SphereGeometry(1.3 + r() * 0.8, 12, 8), matte('#eef1f6', 0.95), { at: [14 + Math.cos(a) * 26.8 * rr, -0.55, -10 + Math.sin(a) * 15.8 * rr], scale: [1.8, 0.55, 1.1], cast: false })); }
  // the channel the cutters have opened: dark water with floating slabs, and saw lines scored on the ice beside it
  const CH = [9.2, -6.2]; // channel centre
  g.add(M(new THREE.PlaneGeometry(4.4, 1.5), new THREE.MeshPhysicalMaterial({ color: '#1f3e4e', roughness: 0.05, clearcoat: 1 }), { rot: [-Math.PI / 2, 0, 0], at: [CH[0], 0.02, CH[1]], cast: false }));
  for (const [x, z, s] of [[-1.2, 0.1, 4], [0.6, -0.2, 5], [1.7, 0.25, 6]]) g.add(at(iceBlock(0.9, 0.42, { rough: true, seed: s }), CH[0] + x, -0.25, CH[1] + z, s));
  for (let i = 0; i < 5; i++) g.add(M(new THREE.PlaneGeometry(0.035, 3.4), matte('#7aa2b6', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [CH[0] - 1.6 + i * 0.85, 0.022, CH[1] + 2.2], cast: false }));
  g.add(M(new THREE.PlaneGeometry(4.4, 0.035), matte('#7aa2b6', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [CH[0], 0.022, CH[1] + 1.4], cast: false }), M(new THREE.PlaneGeometry(4.4, 0.035), matte('#7aa2b6', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [CH[0], 0.022, CH[1] + 3.0], cast: false }));

  // ---- far layer: a snowy wood, a farmhouse with smoke, bare trees ----
  g.add(at(snowForest({ w: 150, h: 26, d: 70, trees: 2600, seed: 4, size: 1.1 }), 10, -4, -62));
  const farm = house({ w: 7, h: 5, d: 6, color: '#e9e1cf', shutter: '#3f5a4a', roof: '#5a4a48', floors: 2, balcony: false, seed: 4 });
  at(farm, -14, 0, -26, 0.4);
  g.add(farm, M(rbox(7.6, 0.3, 6.6, 0.1), matte('#f2f4f8', 0.9), { at: [-14, 6.0, -29], rot: [0, 0.4, 0] }));
  const chim = smoke({ at: [-15.2, 7.2, -28.4], rate: 4, life: 5, rise: 1.0, drift: [0.5, 0.1], size: [0.5, 2.6], color: ['#e8e6ea', '#c9c6d0'], opacity: 0.35, seed: 3 });
  g.add(chim.g);
  for (const [x, z, h, s] of [[-6, -14, 7, 1], [-9, -8, 6, 2], [36, -20, 8, 3], [41, -6, 6.5, 4], [-3, 6, 5.5, 5], [30, 6, 7, 6], [-12, -3, 6, 7]]) g.add(at(bareTree(h, s), x, 0, z, s));
  // a split-rail fence along the bank
  const rail = matte('#7a5a40', 0.9);
  for (let i = 0; i < 9; i++) { const x = -10 + i * 2.6, z = 3.2 + Math.sin(i) * 0.3; g.add(M(rbox(0.12, 1.1, 0.12, 0.02), rail, { at: [x, 0.55, z] })); if (i < 8) for (const y of [0.45, 0.9]) g.add(M(rbox(2.6, 0.08, 0.08, 0.02), rail, { at: [x + 1.3, y, z + 0.1], rot: [0, -0.1, 0] })); }
  g.add(M(new THREE.PlaneGeometry(2.0, 0.7), mapped(signTex(['ROCKWOOD'], { w: 512, h: 180, bg: '#efe6d0' }), 0.8), { at: [-3.6, 1.35, 3.28], cast: false }), M(rbox(0.1, 1.6, 0.1, 0.02), rail, { at: [-3.6, 0.8, 3.22] }));

  // ---- mid layer, the cutters' gear: a sled of slabs, tongs, a pike pole, a barrel, a lantern post, an axe in a stump ----
  const sled = G(M(rbox(2.2, 0.12, 1.1, 0.03), mapped(canvasTex(64, 64, (c) => { c.fillStyle = '#8a6a48'; c.fillRect(0, 0, 64, 64); }), 0.85), { at: [0, 0.24, 0] }));
  for (const s of [1, -1]) sled.add(M(rbox(2.5, 0.1, 0.1, 0.04), iron(), { at: [0.1, 0.06, s * 0.46] }), M(new THREE.TorusGeometry(0.15, 0.05, 6, 10, Math.PI), iron(), { at: [1.2, 0.18, s * 0.46], rot: [0, 0, -Math.PI / 2] }));
  [[-0.5, 0.3, 0.05, 11], [0.5, 0.3, -0.05, 12], [0, 0.72, 0, 13]].forEach(([x, y, z, s]) => sled.add(at(iceBlock(0.8, 0.45, { rough: true, seed: s }), x, y, z, s)));
  sled.add(M(cyl(0.025, 2.4, 6), matte('#c8b088', 0.8), { at: [1.8, 0.3, 0], rot: [0, 0, 1.45] }));
  at(sled, 12.4, 0, -3.0, 0.5);
  g.add(sled);
  const tongs = G(M(new THREE.TorusGeometry(0.28, 0.025, 6, 16, Math.PI), iron(), { rot: [0, 0, Math.PI / 2] }), M(new THREE.TorusGeometry(0.28, 0.025, 6, 16, Math.PI), iron(), { rot: [0, Math.PI, Math.PI / 2] }));
  at(tongs, 11.0, 0.03, -2.0); tongs.rotation.x = -Math.PI / 2;
  g.add(tongs);
  g.add(M(cyl(0.03, 3.2, 6), matte('#9a7a52', 0.8), { at: [7.2, 0.05, -2.8], rot: [0, 0.3, Math.PI / 2] }), M(new THREE.ConeGeometry(0.05, 0.2, 6), iron(), { at: [8.75, 0.05, -3.3], rot: [0, 0, -Math.PI / 2] }));
  g.add(at(barrel(1, 21), 11.6, 0, -3.3), M(cyl(0.3, 0.06, 14), matte('#f4f6fa', 0.85), { at: [11.6, 0.79, -3.3] }));
  const post = G(M(rbox(0.1, 2.2, 0.1, 0.02), rail, { at: [0, 1.1, 0] }), M(rbox(0.5, 0.06, 0.06, 0.02), rail, { at: [0.22, 2.1, 0] }));
  const lamp = G(M(cyl(0.12, 0.28, 8), glow('#ffd58a', 1.4), { at: [0, 0, 0] }), M(new THREE.ConeGeometry(0.16, 0.16, 8), brass(0.2), { at: [0, 0.22, 0] }), M(cyl(0.14, 0.04, 8), brass(0.2), { at: [0, -0.15, 0] }));
  lamp.position.set(0.42, 1.85, 0);
  post.add(lamp);
  at(post, -1.7, 0, -2.4);
  g.add(post);
  const stump = G(M(cyl(0.38, 0.55, 14, 0.34), matte('#6a5040', 0.9), { at: [0, 0.27, 0] }), M(cyl(0.34, 0.03, 14), matte('#c9a070', 0.8), { at: [0, 0.56, 0] }), M(rbox(0.05, 0.7, 0.05, 0.01), matte('#9a7a52', 0.7), { at: [0.12, 0.85, 0], rot: [0, 0, -0.5] }), M(rbox(0.2, 0.12, 0.03, 0.01), steel(0.3), { at: [-0.02, 0.6, 0], rot: [0, 0, -0.5] }));
  at(stump, -2.6, 0, -1.8);
  g.add(stump);
  g.add(at(crate(0.6, 5), -3.4, 0, -2.6, 0.4), M(rbox(0.7, 0.04, 0.7, 0.02), matte('#f4f6fa', 0.9), { at: [-3.4, 0.62, -2.6], rot: [0, 0.4, 0] }));

  // ---- people ----
  // Tudor on the near shore of the ice, facing us; he holds up a finger on "idea", then turns to the cutters on "ponds"
  const tudor = add('tudor', TUDOR, { at: [0, 0.02, 0], yaw: 0.25, face: 'calm' });
  tudor.at(CUT.s2 - 1).lookAt([1.6, 1.5, 4.5], { dur: W.idea - CUT.s2 + 0.6 });
  tudor.at(W.tudor - 0.1).face('smug');
  tudor.at(W.young).says(1.2);
  tudor.at(W.idea - 0.25).point([0.25, 2.6, 0.35], { hand: 'R', hold: 1.0 }).face('happy');
  tudor.at(W.ponds - 0.3).turnTo(1.9, { dur: 0.5 }).lookAt([CH[0], 1.0, CH[1]], { dur: 2 });
  // two cutters with long saws, cutting a line in the ice beside the channel
  const saw1 = iceSaw(), saw2 = iceSaw();
  g.add(saw1, saw2);
  const c1 = add('c1', CUTTER1, { at: [CH[0] - 0.9, 0.02, CH[1] + 2.0], yaw: -0.35, face: 'stern' });
  const c2 = add('c2', CUTTER2, { at: [CH[0] + 1.0, 0.02, CH[1] + 2.4], yaw: -0.55, face: 'stern' });
  // the saws hang straight down from the gripping hand, blade in the cut (placed from the hand each frame)
  const _h = new THREE.Vector3();
  const sawAt = (saw, role, lean) => { role.actor.sockets.handR.getWorldPosition(_h); g.worldToLocal(_h); saw.position.copy(_h); saw.rotation.set(lean, 0, 0.08); };
  const strokes = (t0, n, rate) => Array.from({ length: n }, (_, i) => t0 + i / rate);
  c1.at(CUT.s2 - 0.5).hammer([CH[0] - 0.75, 0.75, CH[1] + 2.45], { hand: 'R', times: strokes(CUT.s2, 14, 2.3), lift: 0.45 }).lookAt([CH[0] - 0.75, 0.1, CH[1] + 2.5]);
  c2.at(CUT.s2 - 0.3).hammer([CH[0] + 1.15, 0.75, CH[1] + 2.85], { hand: 'R', times: strokes(CUT.s2 + 0.2, 13, 2.1), lift: 0.45 }).lookAt([CH[0] + 1.2, 0.1, CH[1] + 2.9]);
  c1.at(W.froze - 0.1).lookAt([4, 1.4, 4], { dur: 1.0 }).nod(1).face('happy');

  // ---- effects: snow falling, ice chips at each stroke, breath, glints on the slabs ----
  const flakes = snowfall({ box: [-8, 18, 0, 10, -12, 8], count: 1800, size: 0.065, speed: 0.75, drift: [0.3, 0.1], seed: 9, opacity: 0.85 });
  const chips = puffs();
  g.add(flakes.g, chips.g);
  for (const e of cast.events()) if (e.kind === 'hit') chips.burst(e.t, [e.pos[0], 0.08, e.pos[2]], { count: 3, size: 0.14, color: '#f2f8fb', life: 0.45, spread: 0.18, opacity: 0.55, seed: Math.round(e.t * 100) });
  const breath = smoke({ at: [0.12, 1.25, 0.25], rate: 2.2, life: 1.3, rise: 0.25, drift: [0.15, 0.2], size: [0.08, 0.45], color: '#f4f6fa', opacity: 0.32, seed: 4, soft: true });
  g.add(breath.g);
  const stars = glint([{ at: [CH[0] + 0.6, 0.25, CH[1] - 0.2], size: 0.6, t0: W.froze }, { at: [5.0, 1.1, -3.6], size: 0.5, t0: W.ponds }, { at: [CH[0] - 1.2, 0.2, CH[1] + 0.1], size: 0.5, t0: W.winter - 0.1 }]);
  g.add(stars.g);

  const shots = [
    // ONE flight: in on young Tudor on the ice; then round to his right and over the pond to the cutters
    { name: 'pond 1806: Tudor, and the ponds froze', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN, shadow: 20,
      T: [CUT.s2, W.merchant, W.idea + 0.1, W.ponds - 0.1, W.froze + 0.2, CUT.s3],
      pos: [[2.4, 1.9, 5.4], [1.5, 1.7, 4.2], [1.2, 1.65, 3.6], [1.9, 1.8, 3.2], [4.6, 2.3, 1.4], [6.5, 2.1, 0.1]],
      look: [[0.1, 1.25, 0], [0.1, 1.2, 0], [0.1, 1.35, 0], [0.4, 1.3, -0.2], [CH[0] - 1, 0.9, CH[1] + 2.4], [CH[0], 0.75, CH[1] + 2.4]],
      fov: [36, 34, 34, 34, 36, 34], focus: [5.9, 4.5, 3.8, 3.7, 6.0, 5.2], K: [70, 70, 70, 70, 80, 80], band: 0.04 },
  ];
  const labels = [
    ['1806', { at: [0.05, 2.62, 0.1], from: W.y1806, to: W.idea - 0.3, size: 0.055 }],
    ['FREDERIC TUDOR', { at: [0.05, 2.3, 0.1], from: W.tudor, to: W.idea - 0.3, size: 0.045 }],
    ['PONDS FREEZE', { at: [CH[0], 2.4, CH[1] + 2.4], from: W.froze, to: CUT.s3 - 0.04, size: 0.05 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
      g.updateMatrixWorld(true);
      sawAt(saw1, c1, 0.12); sawAt(saw2, c2, 0.1);
      flakes.update(t); chips.update(t); breath.update(t); stars.update(t); chim.update(t);
    },
  };
}
