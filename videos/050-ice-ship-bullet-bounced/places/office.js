// 050 place: PYKE'S OFFICE (the hook, 0 to CUT.atlantic, and the loop, CUT.back to the end). One flight and its loopBack.
//   near   the stern of the model ice carrier on the desk, the camera low along its frosted flight deck
//   middle the island tower, the toy planes, the bow
//   far    Pyke behind the bow, leaning on the desk; the wall map of the Atlantic and a frosted window behind him
// The camera starts still on the deck, then rises along it to Pyke ("2,000 feet long"). The closing shot (loopBack) flies
// into the opening pose; the place plays at t - LENGTH there, so Pyke and his breath are as they are just before frame 0.
// Room: floor y = 0, back wall z = -3.2; the model lies along z (stern +z toward the camera, bow -z).
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, plankTex } from '@kit/toy/parts.js';
import { placeOn } from '@kit/toy/anchors.js';
import * as F from '@kit/toy/furniture.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeCast } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import { PYKE, person, modelCarrier, atlanticTex, BRICK_TEX } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LENGTH = timing.frames / timing.fps;
// cold winter light from the window, a warm desk lamp
const COLD = { ...sunAt(MOOD.ROOM, -40, 34), sun: '#e4ecf6', sunI: 1.9, top: '#6a7484', hor: '#c9d0d8', gnd: '#4a4a52', haze: '#a8b0bc', hazeD: 0.004, charTint: '#f4f6fa', envI: 1.05 };
const BACK = -3.2, LEFT = -2.6, RIGHT = 2.6;

export function mapBoard(tex, w, h) {
  const g = new THREE.Group(), fm = F.wood(F.WALNUT, 41), t = 0.05;
  for (const s of [-1, 1]) {
    g.add(M(rbox(t, h + t * 2, 0.04, 0.01), fm, { at: [s * (w / 2 + t / 2), 0, 0.02] }));
    g.add(M(rbox(w + t * 2, t, 0.04, 0.01), fm, { at: [0, s * (h / 2 + t / 2), 0.02] }));
  }
  g.add(M(new THREE.PlaneGeometry(w, h), mapped(tex, 0.75), { at: [0, 0, 0.012], cast: false }));
  return g;
}

export function buildOffice() {
  const g = new THREE.Group(), timed = [];

  // ---- the room: plank floor, brick-papered walls, a picture rail ----
  g.add(M(new THREE.PlaneGeometry(12, 12), mapped(plankTex('#7a5a3e', 4, 10, [3, 3]), 0.65), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const wt = BRICK_TEX(3, '#d9d2c2'); wt.repeat.set(3, 1.5);
  const wallM = mapped(wt, 0.9);
  const WH = 3.2;
  // back wall with a window hole (x -2.2..-0.8, y 1.0..2.6)
  const wall = (x0, x1, y0, y1) => g.add(M(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.24), wallM, { at: [(x0 + x1) / 2, (y0 + y1) / 2, BACK - 0.12] }));
  wall(LEFT - 0.3, -2.2, 0, WH); wall(-2.2, -0.8, 0, 1.0); wall(-2.2, -0.8, 2.6, WH); wall(-0.8, RIGHT + 0.3, 0, WH);
  g.add(M(new THREE.BoxGeometry(0.24, WH, 7), wallM, { at: [LEFT - 0.12, WH / 2, BACK + 3.5] }));
  g.add(M(new THREE.BoxGeometry(0.24, WH, 7), wallM, { at: [RIGHT + 0.12, WH / 2, BACK + 3.5] }));
  g.add(M(rbox(RIGHT - LEFT, 0.05, 0.04, 0.01), F.wood(F.WALNUT, 3), { at: [0, 2.45, BACK + 0.02] }));
  g.add(M(rbox(RIGHT - LEFT, 0.14, 0.03, 0.01), F.wood(F.WALNUT, 4), { at: [0, 0.07, BACK + 0.015] }));
  // the window: frosted panes, snow outside
  const win = F.sashWindow({ w: 1.4, sill: 1.0, top: 2.6, blind: 1.3, wall: 0.24, curtain: '#3a4a6a' });
  at(win, -1.5, 0, BACK);
  g.add(win);
  const frost = canvasTex(256, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#dfe8f2'); gr.addColorStop(1, '#f4f7fa');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const r = rng(9);
    for (let i = 0; i < 300; i++) { c.strokeStyle = `rgba(255,255,255,${0.3 + r() * 0.5})`; c.lineWidth = 1; c.beginPath(); const x = r() * w, y = h * (0.5 + r() * 0.5); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 30, y - r() * 40); c.stroke(); }
  });
  g.add(M(new THREE.PlaneGeometry(3, 2.4), new THREE.MeshBasicMaterial({ map: frost, fog: false, color: new THREE.Color('#ffffff').multiplyScalar(1.05) }), { at: [-1.5, 1.8, BACK - 0.8], cast: false }));
  g.children[g.children.length - 1].userData.floats = true; // (the frosted view outside the window)

  // ---- the back wall: the Atlantic map (pins, a convoy route), a clock, a coat stand, a filing cabinet, a bookcase ----
  const map = mapBoard(atlanticTex(), 1.5, 1.0);
  at(map, 0.75, 1.75, BACK + 0.01);
  g.add(map);
  for (const [x, y, c] of [[0.35, 1.9, '#b3262a'], [0.6, 1.95, '#b3262a'], [0.95, 1.92, '#2f4f9e'], [1.2, 1.85, '#b3262a']]) g.add(at(F.pin(c), x, y, BACK + 0.04));
  const clock = F.wallClock(0.2); at(clock, 2.0, 2.65, BACK + 0.01); g.add(clock);
  const cab = F.filingCabinet({ h: 1.3, color: '#5c6b72', seed: 3 }); at(cab, 2.1, 0, BACK + 0.35); g.add(cab);
  const cabPapers = F.paperStack({ w: 0.3, d: 0.36, h: 0.12, seed: 4 }); g.add(cabPapers); placeOn(cabPapers, cab, 2.1, BACK + 0.35);
  const coat = F.coatStand({ coat: '#5a4a3c', scarf: '#2f5a6a', hat: '#3a3a40' }); at(coat, -2.25, 0, BACK + 0.45); g.add(coat);
  const books = F.bookcase({ w: 1.2, h: 2.3, d: 0.34, shelves: 5, seed: 6 }); at(books, LEFT + 0.2, 0, BACK + 1.9, Math.PI / 2); g.add(books);
  const rad = F.radiator({ w: 1.2, h: 0.6 }); at(rad, -1.5, 0, BACK + 0.12); g.add(rad);
  g.add(at(F.rug(2.8, 3.6, { seed: 3, field: '#3a4a6a', border: '#6a2e2a' }), 0, 0.004, -0.2));
  // a side table with a typewriter and an ashtray, a wastebasket
  const side = F.smallTable({ w: 0.9, d: 0.5, h: 0.72 }); at(side, 1.7, 0, -1.0, -0.3); g.add(side);
  const tw = F.typewriter({ seed: 3 }); g.add(tw); placeOn(tw, side, 1.7, -1.0, { yaw: -0.3 });
  g.add(at(F.wasteBasket({ seed: 2 }), -1.5, 0, -1.0));

  // ---- the desk and the model ice carrier ----
  const desk = F.desk({ w: 2.75, d: 1.05, h: 0.78, seed: 5 });
  at(desk, 0, 0, 0, Math.PI / 2);
  g.add(desk);
  const TOP = desk.userData.top;
  const model = modelCarrier({ L: 2.3 });
  model.position.set(0, TOP + 0.002, 0.05);
  model.rotation.y = Math.PI / 2; // (bow to -z)
  g.add(model);
  const DECK = TOP + 0.002 + model.userData.deckY;
  // desk dressing: a green banker's lamp at the far corner, papers, a slide rule, a cup, the ink, a telephone
  const deskG = new THREE.Group();
  deskG.position.set(0, TOP, 0);
  g.add(deskG);
  const lamp = F.bankersLamp(); at(lamp, -0.36, 0.002, -1.18, 0.5); deskG.add(lamp);
  deskG.add(at(F.paperStack({ w: 0.22, d: 0.3, h: 0.05, seed: 3 }), 0.38, 0.002, 0.95, 0.2));
  deskG.add(at(F.slideRule(0.3), 0.38, 0.003, 0.55, 1.4));
  deskG.add(at(F.cup('#2f5a6a'), -0.38, 0.002, 0.75));
  deskG.add(at(F.inkwell(), 0.4, 0.002, -0.45));
  deskG.add(at(F.telephone(), -0.36, 0.002, 0.3, 1.2));
  const lampLight = new THREE.PointLight('#ffc98a', 0.45, 2.2, 2);
  lampLight.position.set(-0.36, TOP + 0.42, -1.15);
  g.add(lampLight);

  // ---- Pyke, behind the bow, leaning on the desk, looking along his ship ----
  const cast = makeCast(g, { ground: () => 0 });
  const PZ = -1.82;
  const pyke = cast.add('pyke', person(PYKE), { at: [0.05, 0, PZ], yaw: 0, face: 'think' });
  pyke.at(-12).reach([0.36, TOP + 0.01, -1.3], { hand: 'L', in: 0.01 });
  pyke.at(-12).reach([-0.3, TOP + 0.01, -1.3], { hand: 'R', in: 0.01 });
  pyke.at(-12).lookAt([0, DECK, 0.4], { dur: 12 + W.ice });
  pyke.at(W.ice).lookAt([0.15, 1.2, 2.5], { dur: CUT.atlantic - W.ice + 0.2 }).face('smug');

  // ---- his breath fogs in the cold room: a puff every 2.2 s, on the same phase at both ends of the loop ----
  const breath = puffs();
  g.add(breath.g);
  for (let tb = -13.2; tb < CUT.atlantic + 0.5; tb += 2.2) {
    const hp = pyke.headStage(tb, new THREE.Vector3());
    breath.burst(tb, [hp.x, hp.y - 0.08, hp.z + 0.32], { count: 4, size: 0.12, spread: 0.12, life: 1.6, rise: 0.06, drift: [0, 0.02, 0.18], color: '#f4f8fc', opacity: 0.4, seed: 7 + Math.round(tb * 10) });
  }
  timed.push((t) => breath.update(t));
  // frost sparkles on the model
  const r = rng(12), spots = [];
  for (let i = 0; i < 7; i++) spots.push({ at: [(r() - 0.5) * 0.25, DECK - 0.02 - r() * 0.12, 0.2 - i * 0.2], size: 0.03, t0: -12 + i * 0.37, every: 2.2, dur: 0.35, color: '#e8f6ff' });
  const sparkle = glint(spots);
  g.add(sparkle.g);
  timed.push((t) => sparkle.update(t));

  const open = { name: 'office: along the ice carrier to Pyke', from: CUT.office, to: CUT.atlantic, in: 'cut', mood: COLD, shadow: 6, pace: 'push',
    T: [CUT.office, 0.9, W.ft2000, CUT.atlantic],
    pos: [[0.1, DECK + 0.13, 1.75], [0.11, DECK + 0.15, 1.6], [0.12, DECK + 0.42, 0.55], [0.13, DECK + 0.46, 0.4]],
    look: [[0.0, DECK + 0.2, -1.0], [0.0, DECK + 0.22, -1.2], [0.02, 1.32, -1.8], [0.02, 1.34, -1.82]],
    fov: [40, 40, 42, 42], focus: [1.6, 1.6, 2.3, 2.25], K: 22, band: 0.1 };
  const shots = [open, loopBack(open, CUT.back, CUT.end - 1 / 30, { lead: 0.35, name: 'loop: back along the ice carrier, frame 0' })];
  const labels = [
    ['2,000 FT', { at: [0.42, 1.25, -0.6], from: W.ft2000, to: CUT.atlantic - 0.05, size: 0.06 }],
  ];

  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - LENGTH : gt; // the loop shot shows the room just before frame 0
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
void G; void cyl; void paint; void brass; void steel; void glass; void matte;
