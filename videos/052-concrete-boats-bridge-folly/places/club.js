// 052 place: THE CLUB ROOM (CUT.s4): the doubter.
// A wood-panelled Seattle club room with a tall window over the lake. A rich man in a dark suit stands behind a small
// table (a glass of water, a newspaper, an ashtray, a decanter) eyeing the model boat in Hadley's hands. He laughs on
// "screwball", and on "Stone sinks" drops a pebble into his glass. The newspaper on the table says HADLEY'S FOLLY.
//   near   the table: the glass, then the newspaper
//   middle the rich man (behind the table), Hadley (right, side-on)
//   far    the window and the lake, the bookcase, pictures
// The camera starts on the two of them and pushes down to the glass on "Stone sinks", then onto the paper.
// Room: floor y = 0, back wall z = -3.6, side walls x = +-3.2.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, lathe } from '@kit/toy/parts.js';
import { placeOn } from '@kit/toy/anchors.js';
import * as F from '@kit/toy/furniture.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { HADLEY, RICH, modelBoat, newspaperTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LIGHT = { ...sunAt(MOOD.ROOM, -20, 30), sunI: 2.0, haze: '#c9a57c', hazeD: 0.004 };
const BACK = -3.6, LEFT = -3.2, RIGHT = 3.2, WH = 3.4;
const fwd = (yaw, d) => [Math.sin(yaw) * d, Math.cos(yaw) * d];

// the lake through the window: sky, far hills, the water with a little steamer
function lakeView() {
  return canvasTex(512, 512, (c, w, h) => {
    let gr = c.createLinearGradient(0, 0, 0, h * 0.55); gr.addColorStop(0, '#8fb0d8'); gr.addColorStop(1, '#e6dccc');
    c.fillStyle = gr; c.fillRect(0, 0, w, h * 0.55);
    c.fillStyle = '#6f8a74'; c.beginPath(); c.moveTo(0, h * 0.5);
    for (let x = 0; x <= w; x += 16) c.lineTo(x, h * (0.45 + 0.05 * Math.sin(x * 0.02) + 0.02 * Math.sin(x * 0.07)));
    c.lineTo(w, h * 0.56); c.lineTo(0, h * 0.56); c.fill();
    gr = c.createLinearGradient(0, h * 0.55, 0, h); gr.addColorStop(0, '#5f9aac'); gr.addColorStop(1, '#2f6a7c');
    c.fillStyle = gr; c.fillRect(0, h * 0.55, w, h * 0.45);
    c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 2;
    const r = rng(3);
    for (let i = 0; i < 40; i++) { const y = h * (0.58 + r() * 0.4), x = r() * w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 10 + r() * 30, y); c.stroke(); }
    c.fillStyle = '#2a2830'; c.fillRect(w * 0.62, h * 0.6, 40, 8); c.fillStyle = '#e9e1cf'; c.fillRect(w * 0.64, h * 0.585, 18, 8); c.fillStyle = '#c44140'; c.fillRect(w * 0.655, h * 0.56, 5, 12);
  });
}
// dark wood panelling with a dado rail
function panelTex(seed) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#5a3424'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { c.strokeStyle = `rgba(30,16,10,${0.08 + r() * 0.1})`; c.lineWidth = 1 + r() * 2; const x = r() * w; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 8, h * 0.3, x - 8, h * 0.6, x + (r() - 0.5) * 10, h); c.stroke(); }
    for (const x0 of [0, w / 2]) { c.strokeStyle = 'rgba(20,10,6,0.6)'; c.lineWidth = 6; c.strokeRect(x0 + 24, 24, w / 2 - 48, h - 48); c.strokeStyle = 'rgba(255,220,180,0.12)'; c.lineWidth = 3; c.strokeRect(x0 + 30, 30, w / 2 - 60, h - 60); }
  }, { repeat: [1, 1] });
}

export function buildClub() {
  const g = new THREE.Group(), timed = [];

  // ---- the room ----
  g.add(M(new THREE.PlaneGeometry(10, 10), mapped(F.parquetTex('#8a5a32', 3), 0.5), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const pt = panelTex(4); pt.repeat.set(3, 1);
  const wallM = mapped(pt, 0.7);
  const upper = matte('#7a5a46', 0.8);
  // back wall with a window hole (x -1.9..0.5, y 0.9..2.9)
  const wall = (x0, x1, y0, y1, m = wallM) => g.add(M(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.24), m, { at: [(x0 + x1) / 2, (y0 + y1) / 2, BACK - 0.12] }));
  wall(LEFT - 0.3, -1.9, 0, WH); wall(-1.9, 0.5, 0, 0.9); wall(-1.9, 0.5, 2.9, WH); wall(0.5, RIGHT + 0.3, 0, WH);
  g.add(M(new THREE.BoxGeometry(0.24, WH, 8), wallM, { at: [LEFT - 0.12, WH / 2, BACK + 4] }));
  g.add(M(new THREE.BoxGeometry(0.24, WH, 8), wallM, { at: [RIGHT + 0.12, WH / 2, BACK + 4] }));
  g.add(M(new THREE.PlaneGeometry(10, 10), matte('#e9dcc4', 0.9), { rot: [Math.PI / 2, 0, 0], at: [0, WH, 0], cast: false }));
  g.add(M(rbox(RIGHT - LEFT, 0.06, 0.06, 0.01), F.wood(F.WALNUT, 3), { at: [0, 1.0, BACK + 0.03] }), M(rbox(RIGHT - LEFT, 0.16, 0.05, 0.01), F.wood(F.WALNUT, 4), { at: [0, 0.08, BACK + 0.025] }));
  const win = F.sashWindow({ w: 2.4, sill: 0.9, top: 2.9, blind: 2.85, wall: 0.24, curtain: '#7a2e30' });
  at(win, -0.7, 0, BACK);
  g.add(win);
  const view = M(new THREE.PlaneGeometry(6, 4), new THREE.MeshBasicMaterial({ map: lakeView(), fog: false }), { at: [-0.7, 1.9, BACK - 1.6], cast: false });
  view.userData.floats = true; // (the view outside the window)
  g.add(view);

  // ---- dressing: bookcase, pictures, clock, sideboard with bottles, armchair, globe, lamp, plant, rug, coat stand ----
  const books = F.bookcase({ w: 1.4, h: 2.5, d: 0.36, shelves: 5, seed: 6 }); at(books, LEFT + 0.2, 0, BACK + 1.6, Math.PI / 2); g.add(books);
  const pic = (w, h, seed, draw) => F.framed(w, h, draw, { gilt: true, seed });
  const ship = pic(0.9, 0.62, 2, (c, w, h) => { c.fillStyle = '#c9b48a'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a6a7a'; c.fillRect(0, h * 0.6, w, h * 0.4); c.fillStyle = '#2a2420'; c.fillRect(w * 0.3, h * 0.5, w * 0.4, h * 0.12); c.fillRect(w * 0.48, h * 0.15, 4, h * 0.35); });
  at(ship, 1.6, 2.0, BACK + 0.02); g.add(ship);
  const portrait = pic(0.6, 0.8, 3, (c, w, h) => { c.fillStyle = '#3a2a22'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8c0a0'; c.beginPath(); c.arc(w / 2, h * 0.4, w * 0.2, 0, 6.283); c.fill(); c.fillStyle = '#1e1a20'; c.fillRect(w * 0.25, h * 0.6, w * 0.5, h * 0.4); });
  at(portrait, 2.6, 2.0, BACK + 0.02); g.add(portrait);
  const clock = F.wallClock(0.22); at(clock, -2.5, 2.4, BACK + 0.01); g.add(clock);
  const side = F.smallTable({ w: 1.4, d: 0.5, h: 0.86, base: F.WALNUT, shelf: true }); at(side, 2.1, 0, BACK + 0.3); g.add(side);
  for (let i = 0; i < 4; i++) {
    const b = G(M(cyl(0.05, 0.24, 12), new THREE.MeshPhysicalMaterial({ color: ['#5a2a1a', '#2a4a2a', '#7a5a2a', '#3a2a3a'][i], roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 }), { at: [0, 0.12, 0] }), M(cyl(0.018, 0.08, 8), matte('#2a2228'), { at: [0, 0.28, 0] }));
    g.add(b); placeOn(b, side, 1.65 + i * 0.22, BACK + 0.3);
  }
  const arm = F.sideChair({ seat: 0.48, pad: '#2f4a3b' }); at(arm, -2.2, 0, -1.2, 0.9); g.add(arm);
  const globe = F.globe({ r: 0.28 }); at(globe, 2.5, 0, -1.4); g.add(globe);
  const lamp = F.bankersLamp(); g.add(lamp); placeOn(lamp, side, 2.6, BACK + 0.32);
  const plant = G(M(cyl(0.22, 0.4, 16, 0.17), paint('#a8633e'), { at: [0, 0.2, 0] }));
  const pr = rng(4);
  for (let i = 0; i < 9; i++) plant.add(M(new THREE.SphereGeometry(0.16, 8, 6), matte(['#4a7a3a', '#5a8a44', '#3f6a34'][i % 3], 0.9), { at: [(pr() - 0.5) * 0.4, 0.55 + pr() * 0.5, (pr() - 0.5) * 0.4], scale: [1.4, 0.6, 0.8] }));
  at(plant, -2.6, 0, BACK + 0.45); g.add(plant);
  g.add(at(F.rug(3.6, 2.6, { seed: 5, field: '#7a3530', border: '#27344f' }), 0.1, 0.004, -1.2));
  const coat = F.coatStand({ coat: '#3a3440', scarf: '#a3322e', hat: '#2a2630' }); at(coat, 2.75, 0, -0.2); g.add(coat);
  const pend = F.pendant({ drop: 0.6, r: 0.22 }); at(pend, 0.1, WH, -1.2); g.add(pend);
  const pl = new THREE.PointLight('#ffd6a0', 3.5, 6, 2); pl.position.set(0.1, WH - 0.7, -1.2); g.add(pl);

  // ---- the table and what is on it ----
  const table = F.smallTable({ w: 1.3, d: 0.7, h: 0.76, base: F.WALNUT, shelf: false });
  const TX = 0.0, TZ = -1.15;
  at(table, TX, 0, TZ, 0);
  g.add(table);
  const TOP = table.userData.top;
  // the glass of water
  const GL = [-0.42, TOP, -1.38];
  const glassG = G(M(new THREE.CylinderGeometry(0.06, 0.05, 0.18, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: '#dff2f6', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }), { at: [0, 0.09, 0], cast: false }), M(cyl(0.05, 0.012, 24), new THREE.MeshPhysicalMaterial({ color: '#dff2f6', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.5 }), { at: [0, 0.006, 0], cast: false }));
  const WATER_Y = 0.13;
  glassG.add(M(new THREE.CylinderGeometry(0.056, 0.05, WATER_Y - 0.012, 24), new THREE.MeshPhysicalMaterial({ color: '#9fd0e0', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.45, depthWrite: false }), { at: [0, 0.012 + (WATER_Y - 0.012) / 2, 0], cast: false }));
  at(glassG, ...GL);
  g.add(glassG);
  // the newspaper, flat, its headline toward us
  const paper = M(new THREE.PlaneGeometry(0.42, 0.52), mapped(newspaperTex(), 0.85), { rot: [-Math.PI / 2, 0, 0.06], at: [TX - 0.16, TOP + 0.004, TZ + 0.12], cast: false });
  g.add(paper);
  // an ashtray with a smoking cigar, a decanter on a silver tray
  const ash = G(M(cyl(0.08, 0.03, 20, 0.07), new THREE.MeshPhysicalMaterial({ color: '#c8d8dc', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.7 }), { at: [0, 0.015, 0] }), M(cyl(0.012, 0.11, 8).rotateZ(Math.PI / 2 - 0.1), matte('#6a3a22', 0.7), { at: [0.03, 0.04, 0] }), M(cyl(0.0125, 0.01, 8).rotateZ(Math.PI / 2 - 0.1), glow('#ff8a3a', 2), { at: [0.09, 0.046, 0] }));
  at(ash, -0.08, TOP, -1.4);
  g.add(ash);
  const cigSmoke = smoke({ at: [0.01, TOP + 0.06, -1.4], rate: 5, life: 2.5, rise: 0.12, drift: [0.02, 0.01], size: [0.03, 0.22], color: ['#e8e4ea', '#c9c3cf'], opacity: 0.35, seed: 6, soft: true });
  g.add(cigSmoke.g);
  timed.push((t) => cigSmoke.update(t));
  const tray = G(M(cyl(0.15, 0.015, 24), metalTray(), { at: [0, 0.008, 0] }), M(lathe([[0, 0], [0.07, 0], [0.075, 0.1], [0.03, 0.18], [0.02, 0.26], [0, 0.26]], 20), new THREE.MeshPhysicalMaterial({ color: '#c88a4a', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.7 }), { at: [0, 0.016, 0] }), M(new THREE.SphereGeometry(0.03, 12, 8), glass(), { at: [0, 0.3, 0] }));
  g.add(tray);
  placeOn(tray, side, 1.75, BACK + 0.3);

  // ---- the two men ----
  const cast = makeCast(g, { ground: () => 0 });
  const RM = [-0.55, 0, -1.95], RMY = 0.45;
  const HD = [0.98, 0, -1.4], HDY = -0.85;
  const rich = cast.add('rich', makeStickman(RICH), { at: RM, yaw: RMY, face: 'smug' });
  const had = cast.add('hadley', makeStickman(HADLEY), { at: HD, yaw: HDY, face: 'calm' });
  // Hadley holds the model in front of him with both hands
  const boat = modelBoat({ L: 0.62, Wd: 0.3, H: 0.2, number: '7' });
  boat.userData.floats = true;
  g.add(boat);
  // his model sits on the table at his end; his hand rests on its deck
  const BP = [0.47, TOP, -1.22];
  at(boat, BP[0], BP[1], BP[2], 0.25);
  boat.userData.floats = false;
  had.at(-10).reach([BP[0] + 0.12, TOP + 0.21, BP[2] - 0.02], { hand: 'R' });
  had.at(CUT.s4 - 1).lookAt([0.3, 1.7, 2.6], { dur: 1.5 }).face('calm'); // (toward us: his face, not the back of his head, in the two-shot)
  had.at(W.screwball - 0.2).lookAt([0.4, 1.6, 2.6], { dur: 1.6 }).face('worried');
  had.at(W.sinks + 0.3).lookAt(GL, { dur: 0.6 }).face('stern');
  // the rich man: eyes the model, laughs, lectures, holds a pebble over his glass and lets it go
  const pebble = M(new THREE.IcosahedronGeometry(0.03, 1), matte('#6a6470', 0.8), { scale: [1.2, 0.9, 1] });
  pebble.userData.floats = true; // (in his hand, then falling)
  g.add(pebble);
  rich.at(-10).hold(pebble, { hand: 'R', grip: { pos: [0, 0.05, 0.02] }, carry: [0.4, -0.3, 0.55] });
  rich.at(CUT.s4 - 1).lookAt([0.7, 1.4, 0.2], { dur: 2.0 }).face('smug'); // (QA r1-1: at the model's side of the table, his face toward us)
  rich.at(W.looked).lookAt([0.9, 1.6, 0.6], { dur: 1.0 }); // (toward Hadley's side but turned to us: his face, not his bald crown)
  rich.at(W.screwball - 0.1).laugh(1.0).face('laugh');
  rich.at(W.concrete3 - 0.05).lookAt([0.6, 1.6, 2.4], { dur: 1.6 }).face('smug').says(1.4);
  const OVER = [GL[0], TOP + 0.33, GL[2]];
  const TDROP = W.stone2 + 0.08;
  rich.at(W.stone - 0.1).reach(OVER, { hand: 'R', hold: TDROP - W.stone + 0.1 + 0.9 });
  rich.at(W.stone2 - 0.1).lookAt(GL, { dur: 0.9 }).says(0.5);
  rich.at(W.critics).lookAt([0.6, 1.6, 2.4], { dur: 1.6 }).face('smug');
  // where the pebble is when he lets go: it is set down there, then falls (gravity), slows in the water and settles
  const v = new THREE.Vector3();
  cast.update(TDROP);
  pebble.updateWorldMatrix(true, false);
  pebble.getWorldPosition(v);
  const P0 = v.toArray();
  cast.attach(pebble, TDROP, null, { place: P0 });
  const SURF = TOP + WATER_Y, FLOOR = TOP + 0.04;
  const tHit = TDROP + Math.sqrt((2 * Math.max(0.01, P0[1] - SURF)) / 9.8);
  const pebbleY = (t) => {
    const a = t - TDROP;
    if (a <= 0) return P0[1];
    if (t < tHit) return P0[1] - 4.9 * a * a;
    return Math.max(FLOOR, SURF - (1 - Math.exp(-(t - tHit) * 9)) * (SURF - FLOOR) * 1.05);
  };
  timed.push((t) => {
    if (t < TDROP) return;
    const k = Math.min(1, (t - TDROP) / Math.max(0.05, tHit - TDROP));
    pebble.position.set(P0[0] + (GL[0] - P0[0]) * k, pebbleY(t), P0[2] + (GL[2] - P0[2]) * k);
  });
  const splash = puffs();
  g.add(splash.g);
  splash.burst(tHit, [GL[0], SURF + 0.01, GL[2]], { count: 9, size: 0.03, spread: 0.08, life: 0.45, rise: 0.25, color: ['#e6f6fa', '#bfe2ee'], opacity: 0.9, seed: 3 });
  timed.push((t) => splash.update(t));
  const ring = M(new THREE.RingGeometry(0.03, 0.036, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false }), { rot: [-Math.PI / 2, 0, 0], at: [GL[0], SURF + 0.002, GL[2]], cast: false });
  g.add(ring);
  timed.push((t) => { const u = (t - tHit) / 0.6; ring.visible = u > 0 && u < 1; ring.scale.setScalar(0.4 + u * 1.2); ring.material.opacity = 0.8 * (1 - u); });

  const shots = [
    { name: 'club: the rich man laughs, drops a pebble in his glass; HADLEY\'S FOLLY', from: CUT.s4, to: CUT.s5, in: 'cut', mood: LIGHT, shadow: 7, pace: 'push',
      T: [CUT.s4, W.screwball, W.stone2, W.folly, CUT.s5],
      pos: [[0.3, 1.8, 3.0], [0.2, 1.75, 2.3], [-0.22, 1.72, 1.55], [-0.15, 1.58, 0.45], [-0.15, 1.56, 0.38]],
      look: [[0.2, 1.2, -1.6], [0.12, 1.2, -1.6], [-0.4, 1.15, -1.5], [-0.15, 0.8, -1.0], [-0.15, 0.79, -1.02]],
      fov: [46, 44, 42, 40, 40], focus: [4.9, 4.2, 3.15, 1.6, 1.55], K: 30, band: 0.08 },
  ];
  const labels = [
    ["HADLEY'S FOLLY", { at: [TX - 0.16, TOP + 0.36, TZ + 0.12], from: W.folly, to: CUT.s5 - 0.05, size: 0.055, rim: '#ff6b5a' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}

function metalTray() { return new THREE.MeshStandardMaterial({ color: '#d8dade', roughness: 0.18, metalness: 1 }); }
