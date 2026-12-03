// 047 place: COTT'S DESK, Britain, 1940. A zoologist's study: specimen jars, a microscope, a camera on a tripod, field
// photographs pinned up, a barrage balloon far off through the window. One visit (CUT.s7): Hugh Cott, behind his desk
// with his thick book on camouflage, drops the flamingo plate into the bin and sets the wooden duck on the book.
// Depth plan: Cott behind the desk (upper middle), the book on the desk (low, near), the bin at the desk's left end.
// The camera starts on Cott and pushes down and in to the duck on the book (THAYER'S LAW).
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, F, paint, matte, mapped, brass, steel, glass, canvasTex, rng, TAU, seg, sm, lerp,
  COTT, roomShell, makeDecoy, drawFlamingos, painting, bookPile,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const COOL = {
  ...MOOD.ROOM, sunDir: dir(30, 50), sun: '#f2f2ee', sunI: 2.2, top: '#b9c4cc', hor: '#e8e8e2', gnd: '#4a4a46', envI: 1.05,
  haze: '#d0d4d4', hazeD: 0.004, charTint: '#fbfaf6', charShadow: [0.7, 0.7, 0.76], bloom: 0.45, exposure: 0.9, sat: 1.08,
};
const BACK = -2.7;
const DESK = [0, 0, -0.8], TOP = 0.8;
const TC = [-0.6, 0, -1.45];
const BIN = [-1.12, 0, -1.05];
const BOOK = [-0.42, TOP, -1.0];
const DUCK0 = [-0.02, TOP, -1.1]; // the duck rests on the desk at his left hand

export function buildCott() {
  const g = new THREE.Group(), timed = [];
  const view = canvasTex(512, 340, (c, w, h) => {
    const sk = c.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#a9bccc'); sk.addColorStop(1, '#e6e8e2'); c.fillStyle = sk; c.fillRect(0, 0, w, h);
    c.fillStyle = '#8a9a9a'; c.beginPath(); c.ellipse(w * 0.62, h * 0.28, w * 0.07, h * 0.035, 0, 0, TAU); c.fill(); // a barrage balloon far off
    c.beginPath(); c.moveTo(w * 0.55, h * 0.28); c.lineTo(w * 0.53, h * 0.24); c.lineTo(w * 0.53, h * 0.32); c.fill();
    c.strokeStyle = 'rgba(90,100,100,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(w * 0.62, h * 0.31); c.lineTo(w * 0.6, h); c.stroke();
    const r = rng(3); for (let i = 0; i < 16; i++) { c.fillStyle = ['#a89a8a', '#9a8a7a', '#b8a89a'][i % 3]; const bw = 30 + r() * 40, bh = 30 + r() * 70; c.fillRect(i * 34, h - bh, bw, bh); }
  });
  const room = roomShell({ x0: -3.4, x1: 3.4, back: BACK, front: 4, h: 3.3, wall: '#c9d0c0', dado: '#6a5a44', floor: '#7a5a3a', windows: [{ x: -1.9, w: 1.5, y0: 1.0, y1: 2.7 }], view, seed: 7 });
  g.add(room.g);
  const desk = F.desk({ w: 1.8, d: 0.9, h: TOP, base: F.OAK, leather: '#3a4a3a', seed: 6 });
  at(desk, ...DESK);
  g.add(desk);
  // the thick book (title left blank), the microscope, specimen jars, a lamp, a pen tray
  const tome = G(M(rbox(0.42, 0.11, 0.3, 0.01), paint('#2f4a3a', { roughness: 0.45 }), { at: [0, 0.055, 0] }), M(rbox(0.41, 0.095, 0.285, 0.004), matte('#efe6d0', 0.8), { at: [0.008, 0.055, 0] }), M(rbox(0.06, 0.112, 0.302, 0.01), brass(0.3), { at: [-0.19, 0.055, 0] }));
  at(tome, ...BOOK, -0.08);
  g.add(tome);
  const scope = G(M(rbox(0.16, 0.03, 0.2, 0.01), paint('#1d1c22'), { at: [0, 0.015, 0] }), M(rbox(0.04, 0.22, 0.05, 0.01), paint('#1d1c22'), { at: [0, 0.12, -0.07] }), M(cyl(0.022, 0.2, 14), steel(0.2), { at: [0, 0.22, -0.01], rot: [0.35, 0, 0] }), M(rbox(0.12, 0.012, 0.1, 0.004), steel(0.3), { at: [0, 0.1, 0.01] }), M(cyl(0.016, 0.04, 12), brass(0.25), { at: [0, 0.32, -0.045], rot: [0.35, 0, 0] }));
  g.add(at(scope, 0.3, TOP, -1.05, 0.4));
  const jar = (h, color, x, z) => g.add(at(G(M(cyl(0.06, h, 18), glass('#d8eef0', 0.45), { at: [0, h / 2, 0] }), M(cyl(0.045, h * 0.6, 14), matte(color, 0.6), { at: [0, h * 0.3, 0] }), M(cyl(0.063, 0.03, 18), brass(0.3), { at: [0, h + 0.01, 0] })), x, TOP, z));
  jar(0.2, '#7a8a4a', 0.55, -1.0); jar(0.16, '#a06a4a', 0.7, -0.92);
  g.add(at(F.bankersLamp({ green: '#2f5a6a' }), 0.75, TOP, -0.62, -0.4), at(F.paperStack({ w: 0.26, d: 0.34, h: 0.04, seed: 8 }), 0.45, TOP, -0.48, 0.2));
  // the bin by the desk's left end
  const bin = F.wasteBasket({ color: '#3f5a4c', seed: 5 });
  at(bin, ...BIN);
  g.add(bin);
  // round the room: shelves of jars, a cork board with field photos, a camera on a tripod, a filing cabinet, a chair
  for (const y of [1.4, 1.85, 2.3]) {
    g.add(M(rbox(1.6, 0.04, 0.3, 0.01), F.wood('#6a5a44', 2), { at: [0.9, y, BACK + 0.16] }));
    for (let i = 0; i < 6; i++) { const hh = 0.18 + (i % 3) * 0.04; g.add(M(cyl(0.055, hh, 14), glass('#d8eef0', 0.5), { at: [0.25 + i * 0.26, y + 0.02 + hh / 2, BACK + 0.16], cast: false }), M(cyl(0.04, hh * 0.55, 12), matte(['#7a8a4a', '#a06a4a', '#c9b48a', '#5a6a7a'][(i + Math.round(y * 3)) % 4], 0.6), { at: [0.25 + i * 0.26, y + 0.02 + hh * 0.3, BACK + 0.16] })); }
  }
  const cork = F.framed(1.1, 0.7, (c, w, h) => {
    c.fillStyle = '#b08a5c'; c.fillRect(0, 0, w, h);
    const r = rng(6);
    for (let i = 0; i < 6; i++) { const x = 0.06 * w + (i % 3) * 0.31 * w, y = 0.08 * h + Math.floor(i / 3) * 0.46 * h; c.fillStyle = '#efe8d8'; c.fillRect(x, y, w * 0.26, h * 0.38); c.fillStyle = ['#6a7a5a', '#8a7a5a', '#5a6a6a'][i % 3]; c.fillRect(x + 6, y + 6, w * 0.26 - 12, h * 0.38 - 26); c.fillStyle = '#c44140'; c.beginPath(); c.arc(x + w * 0.13, y + 4, 5, 0, TAU); c.fill(); void r; }
  }, { frame: F.OAK });
  room.wall(-0.55, 2.0, cork, 0.02);
  const tripod = G(...[0, 1, 2].map((i) => M(cyl(0.012, 1.3, 6), F.wood('#9a6a3c', 2), { at: [Math.cos(i * 2.1) * 0.18, 0.62, Math.sin(i * 2.1) * 0.18], rot: [Math.sin(i * 2.1) * 0.28, 0, -Math.cos(i * 2.1) * 0.28] })), M(rbox(0.24, 0.18, 0.16, 0.02), paint('#2a2a30'), { at: [0, 1.32, 0] }), M(cyl(0.05, 0.12, 16), steel(0.2), { at: [0, 1.32, 0.12], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(tripod, 1.9, 0, -1.4, -0.6), at(F.filingCabinet({ color: '#5a6a5c', seed: 3 }), 2.8, 0, BACK + 0.4), at(F.sideChair({ seat: 0.5, base: F.OAK, pad: '#3a4a3a' }), -2.2, 0, -0.9, 0.7));
  g.add(at(F.radiator({ w: 1.1 }), -1.9, 0, BACK + 0.12), at(bookPile(5, 6, 0.32), 2.0, 0, -2.1, 0.3), at(F.coatStand({ coat: '#6f6a4e', scarf: '#2f4a6a', hat: '#3a3a30' }), -2.9, 0, -1.9));

  // ---- Cott, the plate and the duck ----
  const cast = makeCast(g);
  const hc = cast.add('cott', makeStickman(COTT), { at: TC, yaw: 0, face: 'think' });
  const plate = painting(0.3, 0.24, drawFlamingos, { gilt: false, frame: '#efe6d0' });
  plate.userData.floats = true; // (held, then dropped: it falls into the bin)
  g.add(plate);
  const duck = makeDecoy({ L: 0.36, stake: 0.0, wire: false });
  duck.userData.setPaint(1, 1);
  g.add(at(duck, ...DUCK0, -0.6));
  // he holds the plate up in his right hand, chest high; the duck rests on the desk at his left
  cast.attach(plate, -20, hc.actor.sockets.handR, { pos: [0, 0.02, 0.06], rot: [-0.2, -0.3, 0] });
  hc.at(-20).carry({ hand: 'R', carry: [0.5, 0.05, 0.62] });
  hc.at(CUT.s7 - 0.5).lookAt([0.3, 1.5, 2.6], { dur: 3 }).face('calm');
  hc.at(W.wrote - 0.2).lookAt(() => [BOOK[0], TOP + 0.1, BOOK[2]], { dur: 1.2 });
  hc.at(W.camouflage).lookAt(plate, { dur: 0.8 }).face('stern');
  // "threw out the flamingos": the plate over the bin, let go, it drops in
  const OVER = [BIN[0] + 0.12, 0.98, BIN[2] + 0.04];
  const DROP = W.threw + 0.25, FALL = Math.sqrt((2 * (OVER[1] - 0.22)) / 9.8);
  hc.at(W.threw - 0.35).reach(OVER, { hand: 'R', hold: 0.75, grip: false }).lookAt(() => [BIN[0], 0.6, BIN[2]], { dur: 0.9 });
  hc.at(W.threw + 0.4).carry({ hand: 'R', carry: [0.36, -0.8, 0.2], in: 0.4 }); // the empty hand drops to his side
  cast.attach(plate, DROP, null, { place: OVER, rot: [-Math.PI / 2 + 0.3, 0.4, 0], stage: g });
  cast.attach(plate, DROP + FALL, null, { place: [BIN[0], 0.22, BIN[2]], rot: [-1.2, 0.4, 0.2], stage: g });
  // "kept the duck": it goes down on the book
  hc.at(W.kept - 0.95).pickUp(duck, { hand: 'L', dur: 0.36, grip: { pos: [0, -0.06, 0.03], rot: [0, 0.9, 0] } });
  hc.at(W.kept - 0.3).putDown(duck, [BOOK[0], TOP + 0.11, BOOK[2]], { hand: 'L', dur: 0.4, rot: [0, -0.5, 0] });
  hc.at(W.kept - 0.2).lookAt(() => [BOOK[0], TOP + 0.2, BOOK[2]], { dur: 1.4 }).face('happy');
  hc.at(W.today).lookAt([0.3, 1.45, 2.6], { dur: 1.4 }).face('smug');
  timed.push((t) => { // the fall between letting go and landing (a pure function of time: y = y0 - g t^2 / 2)
    if (t > DROP && t < DROP + FALL) { const dt = t - DROP; plate.position.y = OVER[1] - 4.9 * dt * dt; }
  });

  const shots = [
    { name: 'Cott, 1940: the flamingos out, the duck kept', from: CUT.s7, to: CUT.s8, in: 'whip', mood: COOL, shadow: 7, pace: 'push',
      T: [CUT.s7, W.hugh, W.camouflage, W.threw, W.kept, W.law, CUT.s8],
      pos: [[-0.2, 1.62, 2.7], [-0.25, 1.58, 2.2], [-0.3, 1.52, 2.0], [-0.45, 1.5, 2.1], [-0.35, 1.45, 1.6], [-0.35, 1.43, 1.3], [-0.35, 1.42, 1.22]],
      look: [[-0.58, 1.12, -1.5], [-0.58, 1.1, -1.45], [-0.5, 1.0, -1.1], [-0.75, 0.95, -1.2], [-0.4, 1.0, -1.05], [-0.4, 1.0, -1.05], [-0.4, 1.0, -1.05]],
      fov: [34, 34, 36, 40, 38, 36, 36], focus: [4.2, 3.7, 3.2, 3.6, 2.6, 2.3, 2.2], K: 50, band: 0.05 },
  ];
  const labels = [
    ['1940', { at: [-0.5, 2.0, -1.2], from: W.y1940, to: W.hugh - 0.1, size: 0.07, rim: '#f6c35a' }],
    ['HUGH COTT', { at: [TC[0], 2.05, TC[2]], from: W.hugh - 0.05, to: W.book - 0.1, size: 0.05 }],
    ['THE BOOK ON CAMOUFLAGE', { at: [BOOK[0], TOP + 0.35, BOOK[2]], from: W.book - 0.05, to: W.threw - 0.15, size: 0.042 }],
    ['FLAMINGOS: OUT', { at: [BIN[0] + 0.05, 0.62, BIN[2] + 0.3], from: W.threw + 0.1, to: W.kept - 0.1, size: 0.048, icon: 'x', rim: '#ff6b5a' }],
    ['DUCK: KEPT', { at: [BOOK[0], TOP - 0.12, BOOK[2] + 0.45], from: W.kept + 0.1, to: W.today - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ["THAYER'S LAW", { at: [BOOK[0], TOP - 0.12, BOOK[2] + 0.45], from: W.called, to: CUT.s8 - 0.05, size: 0.06, rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}
