// 021 place: the INSTITUTE from the street, December 1943: snow, cold blue light, warm windows. One flight
// (CUT.y1943, a hard cut: the climax begins): "In 1943, German troops took over the institute."
// A notice board in the snow fills the bottom of the frame: COPENHAGEN, DEC 1943 ("1943"); the push passes it, and a column
// of soldiers marches away from us across the snow ("troops") to the institute's open door under its sign ("institute").
// The soldiers stay at mid-distance and are seen from behind and the side; plain field grey, no insignia.
// Local space: ground y = 0; the facade's face at z = ZF; cameras at +z.
import * as THREE from 'three';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { snowfall, puffs, smoke } from '@kit/toy/fx.js';
import { streetLamp, tree } from '@kit/toy/town.js';
import { makeCast } from '@kit/actor';
import { LOOK, marchColumn, plasterTex, signBoard, calendarTex, M, G, at, rbox, cyl, rng, paint, matte, mapped, metal, steel, glass, glow, canvasTex, inked, TAU } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const SNOW = { ...sunAt(MOOD.R_COLD, -30, 30), top: '#3a5ea8', hor: '#cfe0f2', gnd: '#8aa0c0', sunI: 1.8, hazeD: 0.012, haze: '#c8daee', sat: 1.28, bloom: 1.0, vig: 0.22 };
const ZF = -7.0;
const DOOR = [0.6, 0, ZF];

export function buildInstitute() {
  const g = new THREE.Group(), timed = [];
  // snow on the ground, with a trodden path to the door
  const snowT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#eef4fb'; c.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${r() > 0.5 ? '200,215,235' : '255,255,255'},${0.3 + r() * 0.4})`; c.beginPath(); c.arc(r() * w, r() * h, 2 + r() * 8, 0, TAU); c.fill(); } }, { repeat: [12, 12] });
  g.add(M(new THREE.PlaneGeometry(50, 40), new THREE.MeshPhysicalMaterial({ map: snowT, roughness: 0.55, clearcoat: 0.3 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -2], cast: false }));
  g.add(M(new THREE.PlaneGeometry(1.6, 7), matte('#b8c8dc', 0.9), { rot: [-Math.PI / 2, 0, -0.75], at: [3.0, 0.004, -4.0], cast: false }));
  // the institute: pale plaster, three floors of windows (warm light in some), a hipped roof under snow
  const wallM = mapped(plasterTex('#efe2c8', 9, [4, 3]), 0.9);
  g.add(inked(M(new THREE.BoxGeometry(18, 10, 0.4), wallM, { at: [0, 5, ZF - 0.2], cast: false }), 0.02));
  g.add(inked(M(new THREE.BoxGeometry(18.6, 0.35, 1.0), paint('#e8dcc0', { roughness: 0.5 }), { at: [0, 10.1, ZF + 0.1], cast: false }), 0.02));
  g.add(inked(M(new THREE.BoxGeometry(18.6, 0.5, 1.4), matte('#ffffff'), { at: [0, 10.5, ZF - 0.1], cast: false }), 0.02)); // snow on the eaves
  const r = rng(8);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) {
    const x = -7.2 + i * 2.4, y = 2.0 + j * 2.9;
    if (Math.abs(x - DOOR[0]) < 1.4 && j === 0) continue;
    g.add(inked(M(rbox(1.2, 1.7, 0.1, 0.03), paint('#f8f4ea', { roughness: 0.4 }), { at: [x, y, ZF + 0.05] })));
    g.add(M(rbox(1.0, 1.5, 0.06, 0.02), r() < 0.45 ? glow('#ffc870', 1.3) : glass('#2a4a8a', 0.9), { at: [x, y, ZF + 0.08], cast: false }));
    g.add(M(rbox(0.05, 1.5, 0.08, 0.01), paint('#f8f4ea'), { at: [x, y, ZF + 0.11], cast: false }));
    g.add(M(rbox(1.35, 0.12, 0.3, 0.04), matte('#ffffff'), { at: [x, y - 0.85, ZF + 0.18], cast: false })); // snow on the sill
  }
  // the door, standing open onto a warm hall, the sign over it, two lanterns
  g.add(M(new THREE.BoxGeometry(1.5, 2.6, 2.0), matte('#a8784a', 0.9, { side: THREE.BackSide }), { at: [DOOR[0], 1.3, ZF - 1.2], cast: false }));
  g.add(M(new THREE.PlaneGeometry(1.5, 2.0), glow('#ffb860', 0.9), { at: [DOOR[0], 1.3, ZF - 2.15], cast: false }));
  for (const s of [-1, 1]) g.add(inked(M(rbox(0.16, 2.7, 0.2, 0.03), paint('#5a3a24', { roughness: 0.4 }), { at: [DOOR[0] + s * 0.8, 1.35, ZF + 0.08] })));
  g.add(inked(M(rbox(1.8, 0.18, 0.22, 0.03), paint('#5a3a24', { roughness: 0.4 }), { at: [DOOR[0], 2.75, ZF + 0.08] })));
  const leaf = inked(M(rbox(0.7, 2.5, 0.06, 0.02), paint('#2f5a3a', { roughness: 0.35 }), { at: [DOOR[0] - 0.75, 1.25, ZF + 0.35], rot: [0, -1.3, 0] }));
  g.add(leaf);
  g.add(at(signBoard(['INSTITUTE FOR', 'THEORETICAL PHYSICS'], 3.2, 0.7, { bg: '#f3ead2', fg: '#1e2a5a', border: '#c9a24a', frame: '#1e2a5a' }), DOOR[0], 3.35, ZF + 0.08));
  for (const s of [-1, 1]) { const l = G(inked(M(rbox(0.22, 0.32, 0.22, 0.03), metal('#2a2a32', 0.3), { at: [0, 0, 0] }), 0.006), M(new THREE.SphereGeometry(0.08, 10, 8), glow('#ffd28a', 3), { at: [0, 0, 0.0], cast: false })); at(l, DOOR[0] + s * 1.15, 2.3, ZF + 0.25); l.userData.floats = true; g.add(l); }
  const pl = new THREE.PointLight('#ffb870', 6, 6, 1.8); pl.position.set(DOOR[0], 2.2, ZF + 1.0); g.add(pl);
  // the street: lamps, bare trees in snow, a bicycle rack with snowed-in bicycles, a low railing
  for (const x of [-4.5, 5.5]) { const l = streetLamp(); at(l, x, 0, -3.0); g.add(l); }
  const tr1 = tree(5, 11, ['#d8e2ee', '#e8eef6', '#f6f9fc']); at(tr1, -6.5, 0, -4.5); g.add(tr1);
  const tr2 = tree(6, 12, ['#d8e2ee', '#e8eef6', '#f6f9fc']); at(tr2, 7.5, 0, -5.0); g.add(tr2);
  const rack = new THREE.Group();
  rack.add(inked(M(rbox(2.4, 0.06, 0.06, 0.02), metal('#3a3a42', 0.3), { at: [0, 0.4, 0] }), 0.006));
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Group();
    for (const x of [-0.45, 0.45]) b.add(M(new THREE.TorusGeometry(0.3, 0.02, 8, 24), matte('#1e1c22'), { at: [x, 0.3, 0] }));
    b.add(M(cyl(0.018, 0.7, 6), paint(['#c8262e', '#2a5fd0', '#2f8f5a', '#e8a22a'][i], { roughness: 0.3 }), { at: [0, 0.52, 0], rot: [0, 0, Math.PI / 2] }));
    b.add(M(rbox(0.9, 0.05, 0.12, 0.03), matte('#ffffff'), { at: [0, 0.6, 0], cast: false }));
    at(b, -0.9 + i * 0.6, 0, 0, Math.PI / 2);
    rack.add(b);
  }
  at(rack, -4.2, 0, -5.4); g.add(rack);
  // a notice board stuck in the snow near the lens: the date, in the world
  const board = new THREE.Group();
  for (const x of [-0.36, 0.36]) board.add(inked(M(cyl(0.035, 0.9, 8), paint('#5a3a24', { roughness: 0.45 }), { at: [x, 0.45, -0.05] }), 0.006));
  const panel = new THREE.Group();
  panel.add(inked(M(rbox(0.8, 0.95, 0.04, 0.01), paint('#5a3a24', { roughness: 0.45 }), { at: [0, 0, 0] }), 0.008));
  panel.add(M(new THREE.PlaneGeometry(0.66, 0.82), new THREE.MeshStandardMaterial({ map: calendarTex('COPENHAGEN', 'DEC 1943', { band: '#1e3a7a', h: 640 }), roughness: 0.8 }), { at: [0, 0, 0.022], cast: false }));
  panel.add(M(rbox(0.86, 0.07, 0.14, 0.03), matte('#ffffff'), { at: [0, 0.5, 0], cast: false }));
  panel.position.set(0, 0.72, 0); panel.rotation.x = -0.45; // leaning back, read from above
  board.add(panel);
  at(board, 0.42, 0, 1.2, 0.05); g.add(board);
  const snow = snowfall({ box: [-8, 8, 0, 9, -8, 6], count: 900, size: 0.07, speed: 0.9, drift: [0.25, 0.05], seed: 11 });
  g.add(snow.g);
  timed.push((t) => snow.update(t));

  // the column: from the right, across the snow, to the door
  const cast = makeCast(g, { ground: () => 0 });
  const roles = marchColumn(cast, g, { n: 6, from: [2.5, 0, 0.5], to: [DOOR[0], 0, ZF + 0.9], t0: 35.56, speed: 1.45, gap: 1.2, file: 1.25, seed: 3 });
  const kick = puffs();
  for (const e of cast.events()) if (e.kind === 'step') kick.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 3, size: 0.14, color: '#f4f8ff', life: 0.5, spread: 0.16, rise: 0.15, opacity: 0.6, seed: Math.round(e.t * 100) });
  g.add(kick.g);
  const breath = smoke({ at: [5.4, 1.3, -3.0], rate: 2, life: 1.2, rise: 0.2, size: [0.05, 0.25], color: '#ffffff', opacity: 0.18, seed: 4, soft: true });
  g.add(breath.g);
  timed.push((t) => { kick.update(t); breath.update(t); });

  const shots = [
    // 7. a hard cut into the cold: the notice huge at the left ("1943"); the push passes it toward the institute as
    // the column crosses the snow ("troops") and reaches the door under the sign ("institute")
    { name: 'institute, December 1943: the troops take over', from: CUT.y1943, to: CUT.search, in: 'cut', mood: SNOW, shadow: 16, hazeD: 0.012,
      T: [CUT.y1943, W.y1943, W.took, W.institute, CUT.search],
      pos: [[0.32, 1.62, 4.1], [0.32, 1.62, 3.95], [0.3, 1.7, 2.8], [0.36, 1.78, 2.25], [0.38, 1.79, 2.15]],
      look: [[0.45, 1.25, -3.0], [0.45, 1.25, -3.0], [0.52, 1.4, -3.5], [0.6, 1.85, ZF], [0.6, 1.87, ZF]],
      fov: [44, 44, 46, 42, 42], focus: [3.0, 2.9, 6.0, 9.0, 8.9], K: [70, 75, 40, 35, 35], band: 0.04, pace: 'push', subject: board },
  ];
  return { g, cast, shots, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
