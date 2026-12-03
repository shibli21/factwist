// 039 place: the KITCHEN of the house, 1999. Two flights:
//   s2 (CUT.s2)  day: David at the island spots the flyer, taps a meal carton's barcode, steps back under the MAY
//                calendar on the wall behind the island and points at it
//   s5 (CUT.s5)  evening (the one flash): the catch. On the calendar, down to the island where David and Cindy peel
//                cup after cup, then back up to the calendar as the days of May are crossed off
// Local space: floor y = 0, back wall z = -3 (counters, window, fridge), the calendar on the wall right behind the
// island (stacked above the people in the tall frame), the island at the centre, cameras at +z.
import * as THREE from 'three';
import { paint, matte, mapped, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { MOOD, dir, sunAt } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, lathe, pipe, F, rng, TAU, seg, sm, lerp, FONT, sign, DAVID, CINDY, upright,
  puddingCup, peeledLabel, cupField, cupGrid, cupTray, caseStack, mealBox, flyerTex, calendar, roomShell, streetView, plant, CUP,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const DAY = {
  ...MOOD.ROOM, sunDir: dir(22, 48), sun: '#fff4e2', sunI: 2.4,
  top: '#cfd8e0', hor: '#f2efe6', gnd: '#6a6460', glow: 0.6, disc: 0, envI: 1.1,
  haze: '#ece6da', hazeD: 0.005, charTint: '#fffaf0', charShadow: [0.78, 0.76, 0.82], bloom: 0.45, exposure: 0.82, sat: 1.12,
};
const EVE = { ...sunAt(MOOD.ROOM, 28, 46), sunI: 2.0, envI: 1.0, exposure: 0.9, bloom: 0.7 };
const TOP = 0.92, BACK = -3.0;
const ISL = [0, -0.5]; // island centre (x, z); 2.3 wide, 0.95 deep
const DAV2 = [0.15, 0, -1.2], DAV2B = [0.6, 0, -1.9]; // he steps back under the calendar
const CAL = [0.12, 1.92, BACK + 0.02], CAL_S = 1.3; // the calendar, above the stove (no hood)
const FLY = [-0.3, TOP + 0.004, -0.72], CARTON = [0.48, TOP, -0.82];
const CIN4 = [-0.28, 0, -1.07], DAV4 = [0.52, 0, -1.08];

function cabinets(x0, x1, { h = 0.9, d = 0.62, color = '#e9e1cd', top = '#3f4a5a', z = BACK, seed = 1, upper = false } = {}) {
  const g = new THREE.Group(), body = paint(color, { roughness: 0.45 }), pull = steel(0.2);
  const w = x1 - x0, cx = (x0 + x1) / 2;
  g.add(M(rbox(w, h, d, 0.01), body, { at: [cx, h / 2, z + d / 2] }));
  if (!upper) g.add(M(rbox(w + 0.04, 0.05, d + 0.04, 0.01), paint(top, { roughness: 0.18 }), { at: [cx, h + 0.025, z + d / 2] }), M(rbox(w, 0.1, 0.05, 0.01), matte('#3a3530', 0.8), { at: [cx, 0.05, z + d - 0.02] }));
  const n = Math.max(1, Math.round(w / 0.6));
  for (let i = 0; i < n; i++) {
    const x = x0 + (w * (i + 0.5)) / n, dw = w / n - 0.04;
    g.add(M(rbox(dw, h - 0.14, 0.02, 0.008), paint(color, { roughness: 0.35 }), { at: [x, h / 2 + (upper ? 0 : 0.03), z + d + 0.005] }));
    g.add(M(rbox(0.12, 0.02, 0.025, 0.006), pull, { at: [x, upper ? 0.12 : h - 0.15, z + d + 0.025] }));
  }
  return g;
}

export function buildKitchen() {
  const g = new THREE.Group(), timed = [];
  const view = streetView(4), dusk = streetView(4, { dusk: true });
  const room = roomShell({ x0: -3.6, x1: 3.6, back: BACK, front: 4.8, h: 2.8, wall: '#f2e6c8', dado: '#e2cfa4', floor: '#c98e5a', floor2: '#b97e4c', windows: [{ x: -1.3, w: 1.7, y0: 1.2, y1: 2.25 }], view, ceiling: '#f6f1e4', seed: 6, tile: 0.9, lights: false });
  g.add(room.g);
  // the window's dusk view for the evening flight (it sits just in front of the day view)
  const duskPane = M(new THREE.PlaneGeometry(1.7, 1.05), new THREE.MeshBasicMaterial({ map: dusk, fog: false }), { at: [-1.3, 1.725, BACK - 0.205], cast: false });
  g.add(duskPane);

  // ---- the back wall: counters with a sink and stove, upper cabinets, the fridge, the calendar ----
  g.add(cabinets(-3.55, 1.5, { seed: 2 }));
  g.add(at(cabinets(-3.55, -2.3, { h: 0.75, d: 0.36, upper: true }), 0, 1.55, 0), at(cabinets(1.3, 1.5, { h: 0.75, d: 0.36, upper: true }), 0, 1.55, 0));
  // a spice shelf beside the calendar
  const shelf = G(M(rbox(0.5, 0.03, 0.16, 0.01), F.wood(F.OAK, 44), { at: [0, 0, 0] }), ...[0, 1, 2, 3].map((i) => M(cyl(0.03, 0.1, 12), paint(['#c44140', '#f0b83a', '#3f8a5a', '#e9e6de'][i]), { at: [-0.18 + i * 0.12, 0.065, 0] })));
  g.add(at(shelf, 0.85, 1.55, BACK + 0.09));
  g.add(M(rbox(0.7, 0.04, 0.45, 0.01), steel(0.2), { at: [-1.3, TOP + 0.01, BACK + 0.32] }), M(pipe([[-1.3, TOP, BACK + 0.08], [-1.3, TOP + 0.32, BACK + 0.08], [-1.3, TOP + 0.32, BACK + 0.26]], 0.016, 8, 12), steel(0.2)));
  const stove = new THREE.Group();
  stove.add(M(rbox(0.76, 0.03, 0.6, 0.01), matte('#1c1b20', 0.4), { at: [0, TOP + 0.03, 0] }));
  for (const [x, z] of [[-0.18, -0.13], [0.18, -0.13], [-0.18, 0.13], [0.18, 0.13]]) stove.add(M(new THREE.TorusGeometry(0.08, 0.012, 6, 20), steel(0.3), { at: [x, TOP + 0.05, z], rot: [Math.PI / 2, 0, 0] }));
  const pan = G(M(cyl(0.13, 0.06, 20), matte('#2a2830', 0.4), { at: [0, TOP + 0.08, 0] }), M(cyl(0.012, 0.22, 6), matte('#2a2830', 0.4), { at: [0.24, TOP + 0.09, 0], rot: [0, 0, Math.PI / 2] }));
  stove.add(at(pan, -0.18, 0, 0.13));
  g.add(at(stove, 0.6, 0, BACK + 0.32));
  const fridge = new THREE.Group(), fb = paint('#eeece4', { roughness: 0.3 });
  fridge.add(M(rbox(0.86, 1.85, 0.72, 0.03), fb, { at: [0, 0.925, 0] }), M(rbox(0.84, 0.01, 0.01, 0.003), matte('#9a9a94', 0.5), { at: [0, 1.3, 0.362] }));
  for (const y of [0.85, 1.55]) fridge.add(M(rbox(0.03, 0.34, 0.04, 0.01), steel(0.2), { at: [-0.34, y, 0.38] }));
  for (const [x, y, c] of [[0.1, 1.6, '#c44140'], [0.25, 1.45, '#f0b83a'], [-0.05, 1.42, '#2f5d8a']]) fridge.add(M(rbox(0.06, 0.06, 0.02, 0.01), paint(c), { at: [x, y, 0.37] }));
  fridge.add(M(new THREE.PlaneGeometry(0.2, 0.26), mapped(canvasTex(128, 170, (c, w, h) => { c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3f8a5a'; c.lineWidth = 6; c.beginPath(); c.arc(w * 0.5, h * 0.4, w * 0.25, 0, TAU); c.stroke(); c.fillStyle = '#e2622c'; c.fillRect(w * 0.2, h * 0.75, w * 0.6, h * 0.1); }), 0.8), { at: [0.12, 1.1, 0.37], cast: false }));
  g.add(at(fridge, 2.0, 0, BACK + 0.38));
  // the calendar: by day only 31 circled; in the evening the days are crossed off, one card per state (only one shows)
  const cals = [0, 26, 27, 28, 29, 30].map((n) => { const c = calendar({ circle: true, crossed: n }); c.position.set(CAL[0], CAL[1], CAL[2]); c.scale.setScalar(CAL_S); g.add(c); return c; });
  const CROSS_T = [W.may3 + 0.05, W.running, W.out, W.out + 0.25];
  const clock = F.wallClock(0.2);
  room.wall(-1.3, 2.5, clock, 0.02);
  room.wall(3.0, 1.75, F.framed(0.5, 0.36, (c, w, h) => { c.fillStyle = '#8fc2ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#f0e2c4'; c.fillRect(0, h * 0.65, w, h * 0.35); c.fillStyle = '#4e8a44'; c.beginPath(); c.arc(w * 0.3, h * 0.5, h * 0.18, 0, TAU); c.fill(); c.fillStyle = '#2f5d8a'; c.fillRect(w * 0.55, h * 0.7, w * 0.3, h * 0.1); }, { frame: '#8a5a34' }), 0.0);
  // counter-top dressing: toaster, kettle, knife block, canisters, microwave, dish rack, paper towels, a plant on the sill
  const ctop = (o, x) => g.add(at(o, x, TOP + 0.045, BACK + 0.3));
  ctop(G(M(rbox(0.3, 0.2, 0.18, 0.04), paint('#c44140'), { at: [0, 0.1, 0] }), M(rbox(0.2, 0.01, 0.03, 0.005), matte('#1c1b20'), { at: [0, 0.2, -0.04] }), M(rbox(0.2, 0.01, 0.03, 0.005), matte('#1c1b20'), { at: [0, 0.2, 0.04] })), -3.1);
  ctop(G(M(lathe([[0, 0], [0.1, 0], [0.11, 0.1], [0.08, 0.2], [0, 0.22]], 20), steel(0.15)), M(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI), matte('#1c1b20'), { at: [-0.11, 0.14, 0], rot: [0, 0, Math.PI / 2] })), -2.6);
  ctop(G(M(rbox(0.14, 0.24, 0.12, 0.02), matte('#6e4127', 0.6), { at: [0, 0.12, 0], rot: [0.25, 0, 0] }), ...[-0.03, 0, 0.03].map((x) => M(cyl(0.012, 0.1, 6), matte('#1c1b20'), { at: [x, 0.27, -0.03], rot: [0.25, 0, 0] }))), -2.2);
  for (const [x, c, h] of [[-0.55, '#f0b83a', 0.22], [-0.38, '#2f5d8a', 0.18], [-0.24, '#c44140', 0.15]]) ctop(G(M(cyl(0.07, h, 18), paint(c), { at: [0, h / 2, 0] }), M(cyl(0.072, 0.03, 18), steel(0.2), { at: [0, h + 0.015, 0] })), x);
  ctop(G(M(rbox(0.5, 0.3, 0.36, 0.02), paint('#e9e6de'), { at: [0, 0.15, 0] }), M(rbox(0.32, 0.22, 0.01, 0.01), glass('#2a3440', 0.85), { at: [-0.05, 0.15, 0.18] }), M(rbox(0.08, 0.22, 0.01, 0.01), matte('#2a2830'), { at: [0.19, 0.15, 0.18] })), 1.15);
  g.add(at(G(M(cyl(0.012, 0.32, 8), steel(0.2), { at: [0, 0.16, 0] }), M(cyl(0.065, 0.26, 18), matte('#fbf7ee', 0.8), { at: [0, 0.16, 0] })), -1.95, TOP + 0.045, BACK + 0.45));
  g.add(at(plant(3, 0.5), -0.75, 1.21, BACK + 0.08), at(plant(6, 0.45), -1.85, 1.21, BACK + 0.08));
  // the island: the hero. Drawers with pulls, a butcher-block top, the flyer, a meal carton, a fruit bowl, a mug,
  // the phone, a hard hat and rolled plans (he is an engineer), mail, a radio
  const isl = new THREE.Group();
  isl.add(M(rbox(2.3, TOP - 0.05, 0.95, 0.02), paint('#3f6a8a', { roughness: 0.4 }), { at: [0, (TOP - 0.05) / 2, 0] }));
  isl.add(M(rbox(2.4, 0.06, 1.05, 0.015), F.wood(F.OAK, 41), { at: [0, TOP - 0.03, 0] }));
  for (let i = 0; i < 3; i++) for (const y of [0.25, 0.6]) { isl.add(M(rbox(0.7, 0.3, 0.02, 0.008), paint('#4a7a9c', { roughness: 0.35 }), { at: [-0.75 + i * 0.75, y, 0.485] }), M(rbox(0.14, 0.02, 0.025, 0.006), steel(0.2), { at: [-0.75 + i * 0.75, y + 0.08, 0.5] })); }
  isl.add(M(rbox(2.3, 0.08, 0.05, 0.01), matte('#2a2830', 0.8), { at: [0, 0.04, 0.45] }));
  g.add(at(isl, ISL[0], 0, ISL[1]));
  const flyer = G(ink(M(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshStandardMaterial({ map: flyerTex(), roughness: 0.6, side: THREE.DoubleSide })), 0.008));
  at(flyer, ...FLY);
  flyer.rotation.set(-Math.PI / 2, 0, 0.15);
  g.add(flyer);
  const carton = mealBox(1.15);
  at(carton, ...CARTON, 0.1);
  g.add(carton);
  const bowl = G(M(lathe([[0, 0], [0.1, 0], [0.18, 0.08], [0.19, 0.1], [0, 0.04]], 24), paint('#e2622c')));
  for (let i = 0; i < 5; i++) bowl.add(M(new THREE.SphereGeometry(0.055, 14, 10), paint(['#c44140', '#f0b83a', '#5f9e3a'][i % 3]), { at: [Math.cos(i * 1.3) * 0.08, 0.1 + (i % 2) * 0.03, Math.sin(i * 1.3) * 0.08] }));
  g.add(at(bowl, -0.95, TOP, -0.3));
  g.add(at(F.cup('#c44140'), 0.62, TOP, -0.2), at(F.telephone(), -1.0, TOP, -0.85, 0.4), at(F.radio(), 1.0, TOP, -0.82, -0.3));
  const plans = new THREE.Group();
  g.add(plans);
  const hat = G(M(new THREE.SphereGeometry(0.15, 20, 12, 0, TAU, 0, Math.PI / 2), paint('#f0b83a')), M(cyl(0.2, 0.012, 24), paint('#f0b83a'), { at: [0, 0.005, 0.02] }), M(rbox(0.04, 0.1, 0.24, 0.02), paint('#e2a52c'), { at: [0, 0.12, 0] }));
  plans.add(at(hat, 1.0, TOP + 0.005, -0.3, 0.4));
  for (let i = 0; i < 3; i++) plans.add(M(cyl(0.035, 0.7, 14), matte(['#d9e6f2', '#e9f0f8', '#cfdfee'][i], 0.7), { at: [-0.75 + i * 0.02, TOP + 0.04 + i * 0.07, -0.72 - i * 0.03], rot: [0, -0.5, Math.PI / 2] }));
  g.add(at(F.paperStack({ w: 0.22, d: 0.3, h: 0.03, seed: 4, color: '#f4ead2' }), -0.35, TOP, -0.22, 0.3));
  // bar stools in front (soft foreground) and pendant lamps over the island
  for (const x of [-1.55, 1.55]) g.add(at(G(M(cyl(0.2, 0.06, 20), paint('#c44140'), { at: [0, 0.72, 0] }), M(cyl(0.025, 0.7, 8), steel(0.25), { at: [0, 0.36, 0] }), M(new THREE.TorusGeometry(0.16, 0.012, 6, 20), steel(0.25), { at: [0, 0.28, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.22, 0.03, 20), steel(0.3), { at: [0, 0.015, 0] })), x, 0, 0.35));
  for (const x of [-0.6, 0.6]) { const p = F.pendant({ drop: 0.42, r: 0.14 }); p.position.set(x, 2.8, -0.5); g.add(p); }
  g.add(at(F.rug(2.6, 1.6, { seed: 4, field: '#3f6a8a', border: '#c44140', cream: '#f2e6c8' }), 0, 0.006, 1.4));
  g.add(at(F.wasteBasket({ color: '#c44140', seed: 2 }), 3.1, 0, -1.6), at(plant(5, 1.3), -3.2, 0, 0.8));
  // the evening: pudding everywhere, cases on the floor
  const eve = new THREE.Group();
  eve.add(cupField(cupGrid(-1.08, -0.82, -0.85, -0.3, TOP, 0.13, 7)));
  eve.add(cupField(cupGrid(0.84, 1.08, -0.85, -0.3, TOP, 0.13, 9), { label: false }));
  const st = caseStack(2, 3, 1, { seed: 21 });
  st.position.set(-2.2, 0, -1.4);
  st.rotation.y = 0.3;
  eve.add(st, at(caseStack(1, 2, 1, { seed: 22 }), 2.6, 0, -0.6, -0.3));
  g.add(eve);
  // the labels they peel go onto a pile at the front of the island
  const PILE = [0.05, TOP, -0.2];
  const pile = new THREE.Group();
  for (let i = 0; i < 10; i++) { const l = peeledLabel(); l.rotation.set(-Math.PI / 2, 0, i * 1.9); l.position.set(PILE[0] + 0.04 * Math.sin(i * 2.1), PILE[1] + 0.002 + i * 0.002, PILE[2] + 0.04 * Math.cos(i * 1.7)); pile.add(l); }
  eve.add(pile);
  // the cups being peeled in this flight: a cup, its label, and the strip that flies to the pile
  const peels = [];
  function peeler(pos, t0) {
    const c = puddingCup(), s = peeledLabel();
    at(c, ...pos);
    eve.add(c, s);
    peels.push({ c, s, pos, t0, k: peels.length });
  }
  // David peels from the flash on (one lands on "peeled"); Cindy joins in on "David and Cindy"
  const DAV_T = [CUT.s5 + 0.25, CUT.s5 + 1.0, W.double, W.barcode2, W.peeled, W.mailed + 0.2, W.end + 0.3, W.david3 + 0.3, W.hand, W.may3 + 0.1];
  const CIN_T = [W.david3 + 0.1, W.peeled2 + 0.45, W.hand + 0.1, W.may3 + 0.3, W.out + 0.1];
  const DSPOT = (i) => [0.18 + (i % 4) * 0.12, TOP, -0.88 + Math.floor(i / 4) * 0.13];
  const CSPOT = (i) => [-0.44 + (i % 4) * 0.12, TOP, -0.88 + Math.floor(i / 4) * 0.13];
  CIN_T.forEach((t0, i) => peeler(CSPOT(i), t0));
  DAV_T.forEach((t0, i) => peeler(DSPOT(i), t0));
  timed.push((t) => {
    for (const p of peels) {
      const k = seg(t, p.t0, p.t0 + 0.45), on = t >= p.t0;
      p.c.userData.label.visible = !on;
      p.s.visible = on;
      if (!on) continue;
      const a = [p.pos[0], p.pos[1] + 0.06, p.pos[2] + CUP.R + 0.01], b = [PILE[0] + 0.03 * Math.sin(p.k * 2.7), PILE[1] + 0.03 + p.k * 0.002, PILE[2] + 0.03 * Math.cos(p.k * 1.3)];
      const e = sm(k);
      p.s.position.set(lerp(a[0], b[0], e), lerp(a[1], b[1], e) + 0.18 * Math.sin(Math.PI * k), lerp(a[2], b[2], e));
      p.s.rotation.set(-Math.PI / 2 * e, 0, p.k * 1.9 * e);
    }
  });

  // ---- the people ----
  const cast = makeCast(g);
  const dav = cast.add('david', makeStickman(DAVID), { at: DAV2, yaw: 0, face: 'calm' });
  const cin = cast.add('cindy', makeStickman(CINDY), { at: CIN4, yaw: 0.1, face: 'deadpan' });
  // s2: reading, then he picks up the flyer and shows it, taps the carton's barcode, steps back under the calendar
  dav.at(CUT.s2 - 0.5).lookAt(() => flyer, { dur: W.spotted - CUT.s2 + 0.3 });
  dav.at(W.david).face('think');
  const FG = { spin: upright(dav.actor, [0, 0.14, 0.05], -0.12) };
  dav.at(W.spotted - 0.2).pickUp(flyer, { hand: 'R', dur: 0.32, grip: FG, carry: [0.48, -0.14, 0.66] }).face('happy');
  dav.at(W.spotted + 0.3).lookAt([-0.4, 1.75, 3.6], { dur: 1.6 });
  const BC = [CARTON[0] + 0.1, TOP + 0.07, CARTON[2] + 0.08];
  dav.at(W.every - 0.3).tap(BC, [W.every, W.barcodes, W.food], { hand: 'L' }).lookAt([0.45, 1.15, 0.6], { dur: 1.6 });
  dav.at(W.five).lookAt([0.1, 1.75, 2.8], { dur: 1.2 }).face('smug');
  dav.at(W.mail - 0.1).turnTo(-0.75, { dur: 0.45 });
  dav.at(W.mail + 0.1).point(CAL, { hand: 'R', hold: CUT.s3 - W.mail - 0.1 }).lookAt([-0.2, 2.1, 1.0], { dur: 0.6 }).face('smug');
  dav.at(W.doubled).lookAt([0.3, 1.8, 2.7], { dur: 0.6 });
  // s5: the same island in the evening. Both peel, he first; on "running out" they look up at the calendar
  dav.at(CUT.s5 - 0.5).stand({ at: DAV4, yaw: -0.15 }).carry({ hand: 'R', carry: [0.3, -0.45, 0.3], in: 0.01 }).face('happy');
  cast.attach(flyer, CUT.s5 - 0.5, null, { place: [0.5, TOP + 0.004, -0.17], stage: g, rot: [-Math.PI / 2, 0, 0.4] });
  DAV_T.forEach((t0, i) => { const p = DSPOT(i); dav.at(t0 - 0.32).tap([p[0], TOP + CUP.H + 0.03, p[2]], [t0], { hand: 'L', after: 0.15 }); });
  dav.at(CUT.s5).lookAt([0.35, 1.3, 0.9], { dur: W.may3 - CUT.s5 });
  dav.at(W.may3 + 0.2).lookAt([0.12, 1.9, 2.6], { dur: 0.9 }).face('worried');
  cin.at(CUT.s5 - 1).lookAt([-0.2, 1.3, 0.9], { dur: W.david3 - CUT.s5 + 0.9 }).face('deadpan');
  cin.at(W.david3 - 0.1).lookAt([0.3, 1.45, 1.0], { dur: 1.0 }).face('calm').after(1.0).lookAt([-0.1, 1.3, 0.9], { dur: W.may3 - W.david3 - 0.7 });
  CIN_T.forEach((t0, i) => { const p = CSPOT(i); cin.at(t0 - 0.32).tap([p[0], TOP + CUP.H + 0.03, p[2]], [t0], { hand: p[0] < CIN4[0] ? 'R' : 'L', after: 0.15 }); });
  cin.at(W.running).lookAt([0.12, 1.9, 2.6], { dur: 0.8 }).face('worried');

  const stars = glint([{ at: [-0.3, TOP + 0.5, -0.6], size: 0.16, t0: W.healthy, dur: 0.4 }, { at: [CAL[0] + 0.2, CAL[1] - 0.2, CAL[2] + 0.05], size: 0.2, t0: W.may + 0.1, dur: 0.4 }]);
  g.add(stars.g);
  timed.push((t) => { stars.update(t); clock.userData.hands.m.rotation.z = -t * 0.4; clock.userData.hands.h.rotation.z = -t * 0.04 - (t >= CUT.s5 ? 2.6 : 0); });

  const shots = [
    // day: in from the doorway to him and the flyer, down to the carton's barcode, then up to him under the calendar
    { name: 'kitchen: the deal', from: CUT.s2, to: CUT.s3, in: 'whip', dir: -1, mood: DAY, shadow: 8, pace: 'push',
      T: [CUT.s2, W.spotted, W.barcodes, W.may, CUT.s3],
      pos: [[-0.6, 2.0, 4.6], [-0.25, 1.8, 3.6], [0.1, 1.75, 2.65], [0.3, 1.8, 2.85], [0.32, 1.8, 2.65]],
      look: [[0.15, 1.4, -1.2], [0.15, 1.45, -1.1], [0.35, 1.15, -0.9], [0.38, 1.6, -1.9], [0.38, 1.62, -2.0]],
      fov: [36, 34, 33, 38, 37], focus: [6.0, 4.9, 3.8, 4.8, 4.6], K: 55, band: 0.06 },
    // evening: the calendar, down to the peeling hands, out to the two of them, back up to the crossed-off days
    { name: 'kitchen: the catch', from: CUT.s5, to: CUT.s6, in: 'flash', mood: EVE, shadow: 8, pace: 'push',
      T: [CUT.s5, W.peeled, W.david3 + 0.2, W.running, CUT.s6],
      pos: [[0.12, 2.0, 2.4], [0.12, 1.75, 2.45], [0.12, 1.8, 3.2], [0.12, 1.92, 2.6], [0.12, 1.93, 2.45]],
      look: [[0.12, 1.55, -2.9], [0.12, 1.25, -0.9], [0.12, 1.45, -1.6], [0.12, 1.72, -2.9], [0.12, 1.73, -2.9]],
      fov: [34, 38, 40, 35, 34], focus: [4.1, 3.2, 4.3, 3.6, 3.5], K: 55, band: 0.06 },
  ];
  const labels = [
    ['CALIFORNIA, 1999', { at: [-1.3, 2.45, BACK + 0.1], from: W.y1999, to: W.david - 0.1, size: 0.05, rim: '#f6c35a' }],
    ['DAVID PHILLIPS, ENGINEER', { at: [0.15, 2.15, -1.2], from: W.david, to: W.healthy - 0.1, size: 0.042 }],
    ['HEALTHY CHOICE DEAL', { at: [0.1, 2.3, -1.0], from: W.healthy, to: W.every - 0.1, size: 0.045, icon: 'tri', rim: '#7fc4f0' }],
    ['10 BARCODES = 500 MILES', { at: [0.2, 2.35, -1.1], from: W.every, to: W.mail - 0.1, size: 0.044, icon: 'tick', rim: '#49d67c' }],
    ['MAILED IN MAY', { at: [CAL[0], CAL[1] + 0.55, CAL[2] + 0.1], from: W.may, to: W.doubled - 0.05, size: 0.05, rim: '#ff6b5a' }],
    ['x2 = 1,000 MILES', { at: [CAL[0], CAL[1] + 0.55, CAL[2] + 0.1], from: W.doubled, to: CUT.s3 - 0.02, size: 0.06, icon: 'tick', rim: '#49d67c' }],
    ['THE CATCH', { at: [CAL[0], CAL[1] + 0.5, CAL[2] + 0.1], from: W.then2 + 0.1, to: W.double - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['PEEL + MAIL BY MAY 31', { at: [0.2, 1.7, -0.7], from: W.double, to: W.david3 - 0.05, size: 0.045, rim: '#ff6b5a' }],
    ['BY HAND', { at: [0.1, 2.15, -1.2], from: W.peeled2, to: W.may3 - 0.1, size: 0.055, rim: '#f6c35a' }],
    ['MAY IS RUNNING OUT', { at: [CAL[0], CAL[1] + 0.5, CAL[2] + 0.1], from: W.may3, to: CUT.s6 - 0.03, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const evening = t >= CUT.s5 - 0.5;
      const nx = evening ? 1 + CROSS_T.filter((c) => t >= c).length : 0;
      cals.forEach((c, i) => { c.visible = i === nx; });
      eve.visible = evening;
      duskPane.visible = evening;
      cin.actor.g.visible = evening;
      carton.visible = plans.visible = !evening;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
