// 016 place: a shopping street in Los Angeles, late 1970s. Two spots along one road, each its own time:
//   CROSS  x = -4   s5 26.9  Barbour stops his Datsun at a crosswalk; a stranger crossing sees NO PLATE and pounds the
//                            bonnet: "Either they're plates or they're not plates!"
//   METER  x = 40   s7 40.9  how it happened: an officer finds a car with no plate at an expired meter, writes two words
//                            in the LICENSE NO. box, and puts the ticket on the windscreen: NO PLATE
// Local space: the road runs along x at z = -4..4 (cars drive toward +x in the near lane, z = +2), sidewalks to z = +/-6,
// shopfronts along the far side (z = -6, facing +z). Cameras stand at +z and look toward -z or along the road.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, signTex, rng, concreteTex, pebbles } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeDatsun, palmTree, parkingMeter, streetLight, hydrant, pen, FONT, HAND, once } from '../props.js';
import { BARBOUR, STRANGER, COP, WALKERS } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const fd = (P, L) => P.map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1], p[2] - L[i][2]));
const between = (t, a, b) => t >= a && t < b;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;

const SUN5 = { ...sunAt(MOOD.GOLDEN, 60, 30), exposure: 0.92 };
const SUN7 = { ...sunAt(MOOD.GOLDEN, 20, 32), exposure: 0.92 };
const LANE = 2.0, STOP = -5.0, T_STOP = W.liked; // the Datsun stops at the crosswalk on "liked"
const POUND = [W.pounded, W.pounded + 0.36];
const MX = 40; // the meter spot
const TK = { write: [W.wrote2 - 0.1, W.plateBox + 0.05], place: [W.plateBox + 0.15, W.noPlate3 - 0.15] };

const XW_POS = [[-2.4, 1.5, 5.6], [-2.2, 1.5, 5.2], [-1.6, 1.55, 4.7], [-1.5, 1.6, 4.5]];
const XW_LOOK = [[-5.8, 1.25, 2.0], [-4.0, 1.2, 1.5], [-3.0, 0.95, 1.0], [-3.0, 0.8, 1.2]];
const OF_POS = [[MX + 0.9, 1.6, 9.6], [MX + 0.8, 1.5, 8.2], [MX + 0.7, 1.45, 7.0], [MX + 0.7, 2.0, 5.5], [MX + 0.7, 2.05, 5.3]];
const OF_LOOK = [[MX + 0.9, 1.0, 4.6], [MX + 0.6, 1.1, 4.4], [MX + 0.5, 1.3, 4.3], [MX + 0.64, 1.3, 3.5], [MX + 0.64, 1.3, 3.5]];
const asphalt = () => canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#4a4650'; c.fillRect(0, 0, w, h);
  const r = rng(21);
  for (let i = 0; i < 1100; i++) { const v = 56 + r() * 40; c.fillStyle = `rgba(${v},${v - 3},${v + 6},0.3)`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); }
}, { repeat: [60, 4] });
const ticketTex = () => once('ticket', () => canvasTex(360, 560, (c, w, h) => {
  c.fillStyle = '#fbf6e6'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#1d2f6b'; c.fillRect(0, 0, w, 74);
  c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(30); c.fillText('PARKING TICKET', w / 2, 38);
  c.textAlign = 'left'; c.fillStyle = '#2a2430'; c.font = FONT(20);
  const field = (label, y, hgt = 44, hot = false) => { c.fillStyle = hot ? '#d23b32' : '#2a2430'; c.fillText(label, 22, y); c.strokeStyle = hot ? '#d23b32' : '#8a8478'; c.lineWidth = hot ? 5 : 2; c.strokeRect(20, y + 14, w - 40, hgt); };
  field('DATE', 104); field('LOCATION', 184); field('MAKE / COLOR', 264); field('LICENSE NO.', 344, 70, true); field('VIOLATION', 450);
  c.fillStyle = '#3b3542'; c.font = HAND(26); c.fillText('5/14', 34, 140); c.fillText('Main St', 34, 220); c.fillText('Chev / white', 34, 300); c.fillText('expired meter', 34, 486);
}));
const scrawl = () => once('scrawlNP', () => canvasTex(512, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#1d2f8a'; c.font = HAND(84); c.textBaseline = 'middle'; c.fillText('NO PLATE', 14, h / 2 + 4); }));

// A shopfront facing +z: a stucco box with a big window, a door, an awning and a sign.
function shop(name, color, w = 7, h = 4.2, seed = 1, awning = '#c44140') {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(rbox(w, h, 6, 0.04), matte(color, 0.9), { at: [0, h / 2, -3] }));
  g.add(M(rbox(w + 0.1, 0.25, 6.1, 0.03), paint('#f4efe2', { roughness: 0.5 }), { at: [0, h + 0.1, -3] }));
  g.add(M(new THREE.PlaneGeometry(w * 0.55, 1.9), new THREE.MeshPhysicalMaterial({ color: '#304a60', roughness: 0.05, metalness: 0.2, clearcoat: 1, envMapIntensity: 1.6 }), { at: [-w * 0.12, 1.55, 0.01], cast: false }));
  g.add(M(rbox(w * 0.55 + 0.12, 0.1, 0.1, 0.02), paint('#f4efe2'), { at: [-w * 0.12, 0.55, 0.04] }), M(rbox(w * 0.55 + 0.12, 0.1, 0.1, 0.02), paint('#f4efe2'), { at: [-w * 0.12, 2.55, 0.04] }));
  g.add(M(rbox(1.0, 2.3, 0.08, 0.02), paint(awning, { roughness: 0.4 }), { at: [w * 0.33, 1.15, 0.03] }), M(new THREE.PlaneGeometry(0.6, 1.0), glass('#cfe6f0', 0.5), { at: [w * 0.33, 1.5, 0.08], cast: false }));
  // striped awning
  const stripes = canvasTex(256, 64, (c, W2, H2) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4efe2' : awning; c.fillRect(i * 32, 0, 32, H2); } });
  const aw = M(new THREE.PlaneGeometry(w * 0.9, 1.1), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.7, side: THREE.DoubleSide }), { at: [0, 2.95, 0.45] });
  aw.rotation.x = -1.0;
  g.add(aw);
  const sg = signTex([name], { w: 1024, h: 200, bg: '#1c1a20', fg: '#f6c35a', border: '#f6c35a', font: 'Poppins, Arial Black, sans-serif' });
  g.add(M(rbox(w * 0.7, 0.75, 0.1, 0.03), paint('#1c1a20')), M(new THREE.PlaneGeometry(w * 0.68, 0.7), mapped(sg, 0.4), { at: [0, 0, 0.055], cast: false }));
  g.children[g.children.length - 2].position.set(0, 3.7, 0.08); g.children[g.children.length - 1].position.set(0, 3.7, 0.14);
  // things in the window
  for (let i = 0; i < 4; i++) g.add(M(rbox(0.4 + r() * 0.3, 0.3 + r() * 0.5, 0.3, 0.04), paint(['#f0b83a', '#2f6fb0', '#c44140', '#2f8a4c', '#e9e4d8'][Math.floor(r() * 5)], { roughness: 0.4 }), { at: [-w * 0.35 + i * w * 0.15, 0.8, -0.3] }));
  return g;
}

export function buildStreet() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];

  // ---- ground ----
  g.add(M(new THREE.PlaneGeometry(200, 8), mapped(asphalt(), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [20, 0.0, 0], cast: false }));
  for (const s of [-1, 1]) {
    const sw = M(new THREE.PlaneGeometry(200, 2.2), mapped(concreteTex(6, 2), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [20, 0.15, s * 5.1], cast: false });
    sw.material.map.repeat.set(100, 1.1);
    g.add(sw);
    g.add(M(rbox(200, 0.16, 0.18, 0.03), matte('#b8b2aa', 0.8), { at: [20, 0.07, s * 4.0], cast: false }));
    g.add(M(new THREE.BoxGeometry(200, 0.15, 2.2), matte('#9a948c', 0.9), { at: [20, 0.07, s * 5.1], cast: false }));
  }
  g.add(M(new THREE.PlaneGeometry(400, 200), matte('#8a8478', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.05, 0], cast: false }));
  for (let i = 0; i < 36; i++) g.add(M(new THREE.PlaneGeometry(2.4, 0.13), matte('#e8c84a', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-70 + i * 5, 0.006, 0], cast: false }));
  // the crosswalk, bars across the road at x = -2.4..-0.4, and a stop line
  for (let i = 0; i < 9; i++) g.add(M(new THREE.PlaneGeometry(2.0, 0.5), matte('#efeae0', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [-1.4, 0.007, -3.6 + i * 0.9], cast: false }));
  g.add(M(new THREE.PlaneGeometry(0.35, 3.9), matte('#efeae0', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [-2.85, 0.007, 2.0], cast: false }));
  g.add(pebbles([-30, -3.9, 70, 3.9], 1800, 5, ['#5a5562', '#6b6672', '#3f3b46', '#7d7884']));

  // ---- shops along the far side, and a second storey behind ----
  const SHOPS = [['DINER', '#e9c9a8', '#c44140'], ['RECORDS', '#c9d8e0', '#2f6fb0'], ['PHARMACY', '#e2e6d0', '#2f8a4c'], ['LAUNDROMAT', '#f0dcc0', '#f0b83a'], ['BARBER', '#e6d2e0', '#c44140'], ['TV REPAIR', '#d9e2d0', '#2f6f73'], ['DONUTS', '#f0d0b0', '#e2622c'], ['SHOES', '#d8d0e6', '#7a3b6c'], ['BANK', '#e9e4d8', '#2f6f73'], ['HARDWARE', '#e9c9a8', '#c44140']];
  SHOPS.forEach(([n, c, a], i) => g.add(at(shop(n, c, 7.4, 4.0 + (i % 3) * 0.5, i + 1, a), -26 + i * 8, 0.15, -6.25)));
  for (let i = 0; i < 6; i++) g.add(M(rbox(14, 6 + (i % 3) * 3, 8, 0.1), matte(['#c9b9a0', '#b9c0c4', '#d0c0b0'][i % 3], 0.9), { at: [-24 + i * 15, 3 + (i % 3) * 1.5, -17] }));
  // a barber pole
  const pole = G(M(cyl(0.12, 0.9, 16), mapped(canvasTex(64, 128, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c44140'; c.lineWidth = 14; for (let y = -64; y < h + 64; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 40); c.stroke(); } }), 0.3)), M(new THREE.SphereGeometry(0.13, 12, 8), brass(0.2), { at: [0, 0.5, 0] }));
  g.add(at(pole, 6.6, 2.0, -6.0));
  // street furniture: lights, palms, a hydrant, news boxes, a bench, a mailbox, a phone booth, a traffic signal
  for (const x of [-18, 2, 22, 42, 62]) g.add(at(streetLight(7), x, 0.15, -5.6, Math.PI / 2), at(streetLight(7), x + 10, 0.15, 5.6, -Math.PI / 2));
  for (const x of [-12, 10, 30, 52]) g.add(at(palmTree(10 + (x % 3), Math.abs(x) + 2), x, 0.15, -4.9));
  g.add(at(hydrant(), 1.5, 0.15, -4.8), at(hydrant(), 44.5, 0.15, 4.8));
  for (const [x, c, l] of [[-6.5, '#d23b32', 'NEWS'], [-5.9, '#2f6fb0', 'TIMES']]) g.add(at(G(M(rbox(0.5, 0.9, 0.45, 0.04), paint(c), { at: [0, 0.55, 0] }), M(new THREE.PlaneGeometry(0.42, 0.14), mapped(signTex([l], { w: 256, h: 80, bg: '#f4efe2', fg: c, border: null }), 0.5), { at: [0, 0.85, 0.231], cast: false })), x, 0.15, -4.7));
  const bench = G(M(rbox(1.8, 0.06, 0.45, 0.02), paint('#2f8a4c'), { at: [0, 0.45, 0] }), M(rbox(1.8, 0.5, 0.05, 0.02), paint('#2f8a4c'), { at: [0, 0.75, -0.22] }), ...[-0.8, 0.8].map((x) => M(rbox(0.06, 0.45, 0.4, 0.01), iron(), { at: [x, 0.22, 0] })));
  g.add(at(bench, 14, 0.15, -5.4), at(bench.clone(), 48, 0.15, -5.4));
  const signal = (on) => { const s = G(M(cyl(0.08, 4.2, 10), paint('#6a7070'), { at: [0, 2.1, 0] }), M(rbox(0.4, 1.1, 0.35, 0.05), paint('#e2b23a'), { at: [0, 3.6, 0] })); ['#d2322a', '#f0b83a', '#3fbf5a'].forEach((c, i) => s.add(M(cyl(0.12, 0.05, 16).rotateX(Math.PI / 2), i === on ? glow(c, 3) : matte('#2a2a30', 0.5), { at: [0, 3.95 - i * 0.34, 0.18], cast: false }))); return s; };
  g.add(at(signal(0), -3.4, 0.15, 4.6, 0), at(signal(2), 0.6, 0.15, -4.6, Math.PI));
  g.add(at(G(M(rbox(0.9, 2.3, 0.9, 0.05), paint('#c9cdd2', { roughness: 0.3 }), { at: [0, 1.15, 0] }), M(new THREE.PlaneGeometry(0.7, 1.4), glass('#cfe6f0', 0.4), { at: [0, 1.2, 0.46], cast: false }), M(new THREE.PlaneGeometry(0.8, 0.2), mapped(signTex(['PHONE'], { w: 256, h: 64, bg: '#2f6fb0', fg: '#f4efe2', border: null }), 0.5), { at: [0, 2.15, 0.46], cast: false })), 18, 0.15, -5.2));
  // parked cars along the far curb (toward -x) and the near curb by the meter
  [[-14, '#c44140'], [-8, '#f0b83a'], [8, '#2f8a4c'], [20, '#4a6fb0'], [28, '#e9e4d8'], [36, '#8a5a8a'], [52, '#c44140']].forEach(([x, c], i) => g.add(at(makeCar({ color: c, kind: i === 3 ? 'cab' : 'sedan', detail: Math.abs(x - MX) < 20 }), x, 0, -2.9, Math.PI)));
  [[33, '#f0b83a'], [47, '#2f6fb0']].forEach(([x, c]) => g.add(at(makeCar({ color: c }), x, 0, 3.05, 0)));
  // people on the far sidewalk, for life
  const walkers = [[0, [-20, 0.15, -4.6], [12, 0.15, -4.6], CUT.s5 - 4.8, 0.9], [3, [12, 0.15, -5.0], [-20, 0.15, -5.0], CUT.s5 - 1.8, 0.85], [1, [30, 0.15, -4.7], [60, 0.15, -4.7], CUT.s7 - 2.9, 0.9], [2, [58, 0.15, -5.1], [28, 0.15, -5.1], CUT.s7 - 2.4, 0.85]];
  walkers.forEach(([li, a, b, t0, v], i) => { const p = add('w' + i, WALKERS[li], { at: a, yaw: Math.atan2(b[0] - a[0], 0), face: 'calm' }); p.at(t0).walkTo(b, { speed: v }); });

  // ================= CROSS (s5) =================
  const dat = makeDatsun();
  g.add(dat);
  const ride = makeCast(dat);
  const drv = ride.add('drv', makeStickman(BARBOUR), { at: [dat.userData.seat[0] + 0.1, 0, dat.userData.seat[2]], yaw: Math.PI / 2, face: 'happy' });
  drv.at(-10).sit({ seat: dat.userData.seat[1], feetY: 0.3, feet: 0.62 });
  drv.at(-10).reach([0.12, 1.0, -0.52], { hand: 'L', hold: 100 });
  drv.at(-10).reach([0.12, 1.0, -0.24], { hand: 'R', hold: 100 });
  drv.at(CUT.s5).lookAt([3, 1.2, 1.5], { dur: 0.6 });
  drv.at(W.refused - 0.15).lookAt([3.5, 1.3, 3.5], { dur: 1.0 }).face('stern').shakeHead(2);
  drv.at(W.liked - 0.1).face('happy').nod(2);
  drv.at(W.stranger + 0.2).lookAt((t) => strangerHead(t), { dur: 4.5 });
  drv.at(POUND[0] - 0.02).face('shock');
  drv.at(W.either).face('worried');
  const xAt = (t) => { const a = 3.4, T = 1.8, v0 = a * T; if (t >= T_STOP) return STOP; const d = T_STOP - t; return d < T ? STOP - 0.5 * a * d * d : STOP - 0.5 * a * T * T - v0 * (d - T); };
  timed.push((t) => {
    const x = xAt(t);
    dat.position.set(x, 0, LANE);
    dat.userData.roll(x);
    // the body dips under each blow
    let dip = 0;
    for (const p of POUND) if (t > p) dip += 0.05 * Math.exp(-(t - p) * 9) * Math.cos((t - p) * 30);
    dat.rotation.set(0, 0, -dip);
    ride.update(t);
  });
  const stranger = add('stranger', STRANGER, { at: [-2.1, 0, -1.6], yaw: 0.05, face: 'calm' });
  const SPOT = [-2.35, 0, 0.95];
  stranger.at(CUT.s5 - 0.3).walkTo(SPOT, { speed: Math.min(1.6, 2.57 / (W.pounded - 0.6 - CUT.s5 + 0.3 - 0.12)), yaw: -0.85 });
  stranger.at(W.stranger).lookAt([STOP + 2.1, 0.3, LANE], { dur: 1.3 }).face('stern');
  const BON = [STOP + 1.55, 0.92, LANE - 0.45];
  stranger.at(POUND[0] - 0.55).hammer(BON, { times: POUND, hand: 'R', lift: 0.6, after: 0.3 }).face('angry');
  stranger.at(POUND[0] - 0.4).lookAt(drv, { dur: 1.3 });
  stranger.at(W.either - 0.2).point([STOP + 2.1, 0.3, LANE], { hand: 'L', hold: 1.6 }).lookAt([-0.6, 1.6, 6], { dur: 2.2 });
  stranger.at(W.either).says(1.7);
  const _v = new THREE.Vector3();
  const strangerHead = (t) => { stranger.headStage(t, _v); return [_v.x - xAt(t), _v.y, _v.z - LANE]; };
  let lastT = 0;

  // ================= METER (s7) =================
  const nocar = makeCar({ color: '#e9e4d8', kind: 'sedan' });
  at(nocar, MX, 0, 3.05, 0);
  g.add(nocar);
  // take its plates off: the plates are the meshes using the plate texture's material
  nocar.traverse((o) => { if (o.isMesh && o.material?.map && o.geometry.type === 'PlaneGeometry' && Math.abs(o.position.y - 0.42) < 0.01) o.material = matte('#3a3640', 0.6); });
  const meter = parkingMeter({ expired: true });
  g.add(at(meter, MX - 0.6, 0.15, 4.45, Math.PI));
  const cop = add('cop', COP, { at: [MX + 3.4, 0.15, 4.85], yaw: -Math.PI / 2, face: 'stern' });
  cop.at(CUT.s7 - 0.3).walkTo([MX + 0.5, 0.15, 4.55], { speed: 1.45, yaw: 0.35 });
  cop.at(W.police).lookAt([MX + 1.2, 1.4, 8.5], { dur: 1.6 });
  cop.at(W.ticketed + 0.2).point([MX + 1.93, 0.29, 3.05], { hand: 'R', hold: 0.9 });
  cop.at(W.noPlate2 - 0.2).turnTo(0.35, { dur: 0.4 });
  const book = G(ink(M(rbox(0.16, 0.24, 0.02, 0.008), matte('#2c3550', 0.7)), 0.007));
  g.add(book);
  cop.at(-10).hold(book, { hand: 'L', grip: { pos: [0, 0.06, 0.03], rot: [-0.9, 0, 0] }, carry: [0.25, -0.3, 0.55] });
  const penC = pen('#2a2430');
  g.add(penC);
  cast.attach(penC, -10, cop.actor.sockets.handR, { pos: [0, 0, 0.02], rot: [-0.5, 0, 0] });
  // writing: the pen hand over the book (a point in front of his chest that turns with him)
  const writeAt = (t) => { const r = cop.rootAt(t); const s = Math.sin(r.yaw), c = Math.cos(r.yaw); return [r.x + s * 0.4 + c * 0.05, 0.15 + 0.95, r.z + c * 0.4 - s * 0.05]; };
  cop.at(TK.write[0]).write(writeAt, { hand: 'R', dur: TK.write[1] - TK.write[0] });
  cop.at(TK.write[0] - 0.3).lookAt([MX + 1.2, 1.15, 6.5], { dur: TK.write[1] - TK.write[0] + 0.3 });
  const WS = [MX + 0.635, 1.295, 3.4]; // where the ticket goes on the windscreen, near side
  cop.at(TK.place[0] - 0.1).reach(WS, { hand: 'R', hold: 0.45 });
  cop.at(TK.place[1] + 0.2).lookAt([MX + 2.6, 2.0, 6.0], { dur: 1.2 }).face('smug');
  // the ticket: in the book, then flat on the glass
  const tick = new THREE.Group();
  const tm = M(new THREE.PlaneGeometry(0.2, 0.31), new THREE.MeshStandardMaterial({ map: ticketTex(), roughness: 0.7, side: THREE.DoubleSide }), { cast: false });
  tick.add(tm);
  const sc = scrawl(); sc.repeat.set(0.001, 1);
  const scM = M(new THREE.PlaneGeometry(0.17, 0.042), new THREE.MeshBasicMaterial({ map: sc, transparent: true, depthWrite: false }), { at: [0, 0, 0.002], cast: false });
  const scG = new THREE.Group();
  scG.position.set(-0.08, 0.31 * (0.5 - (344 + 14 + 35) / 560), 0.001);
  scG.add(scM);
  tick.add(scG);
  g.add(tick);
  // windscreen plane of makeCar: from (0.92, 0.94) to (0.34, 1.56) in car space, nose +x
  const glassTilt = Math.atan2(0.92 - 0.34, 1.56 - 0.94); // lean back from vertical
  const _h = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  function placeTicket(t) {
    tick.visible = book.visible = penC.visible = between(t, CUT.s7, CUT.s8);
    if (!tick.visible) return;
    const k = clamp01((t - TK.write[0]) / (TK.write[1] - TK.write[0]));
    sc.repeat.set(Math.max(0.001, k), 1);
    scM.scale.x = Math.max(0.001, k);
    scM.position.x = 0.085 * Math.max(0.001, k);
    book.getWorldPosition(_h); g.worldToLocal(_h);
    const yaw = cop.rootAt(t).yaw;
    const inBook = [_h.x, _h.y + 0.02, _h.z], onGlass = WS;
    const u = smooth((t - TK.place[0] - 0.05) / 0.3);
    tick.position.set(lerp(inBook[0], onGlass[0], u), lerp(inBook[1], onGlass[1], u) + 0.12 * Math.sin(Math.PI * u), lerp(inBook[2], onGlass[2], u));
    // in the book it faces the officer, tipped up; on the glass it lies on the windscreen, its top toward the roof
    _e.set(-0.9, yaw + Math.PI, 0, 'YXZ');
    const qa = new THREE.Quaternion().setFromEuler(_e);
    _e.set(-glassTilt, Math.PI / 2, 0, 'YXZ');
    const qb = new THREE.Quaternion().setFromEuler(_e);
    tick.quaternion.copy(qa).slerp(qb, u);
  }

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.2, color: '#b9b0a4', life: 0.5, spread: 0.18, opacity: 0.22, seed: Math.round(e.t * 100) });
  for (const p of POUND) dust.burst(p, BON, { count: 5, size: 0.25, color: '#f4efe2', life: 0.35, spread: 0.3, opacity: 0.35, seed: Math.round(p * 10) });
  const stars = glint([{ at: [STOP + 2.12, 0.36, LANE + 0.1], size: 0.3, t0: W.liked + 0.2 }, { at: [STOP + 2.12, 0.36, LANE - 0.1], size: 0.35, t0: W.either + 0.5 }, { at: [MX + 0.6, 1.3, 4.45], size: 0.3, t0: W.police }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  const shots = [
    // the Datsun crosses the still frame from the left and stops; the camera then pushes in on the stranger and the bonnet
    { name: 'street: he stops at the crosswalk; the stranger pounds the bonnet', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: SUN5, shadow: 12,
      T: [CUT.s5, W.liked, POUND[0] + 0.1, CUT.s6],
      pos: XW_POS, look: XW_LOOK,
      fov: [36, 36, 40, 40], focus: fd(XW_POS, XW_LOOK), K: 80, pace: 'push', band: 0.04 },
    // ONE push down the sidewalk side: the officer walks in from the right, writes; the camera ends over his shoulder on the glass
    { name: 'street: an officer writes NO PLATE in the plate box', from: CUT.s7, to: CUT.s8, in: 'cut', mood: SUN7, shadow: 12,
      T: [CUT.s7, W.noPlate2, W.wrote2 + 0.3, W.noPlate3, CUT.s8],
      pos: OF_POS, look: OF_LOOK,
      fov: [36, 34, 34, 32, 32], focus: fd(OF_POS, OF_LOOK), K: [80, 70, 60, 40, 40], pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['NO PLATE?!', { at: [STOP + 2.2, 0.8, LANE - 0.2], from: W.stranger + 0.3, to: W.pounded - 0.2, size: 0.048, icon: 'x', rim: '#ff6b5a' }],
    ['NO PLATE ON CAR', { at: [MX + 2.0, 0.85, 3.05], from: W.noPlate2 - 0.2, to: W.wrote2, size: 0.048, icon: 'x', rim: '#ff6b5a' }],
    ['PLATE BOX', { at: [WS[0] - 0.1, WS[1] + 0.22, WS[2] + 0.1], from: W.noPlate3 - 0.1, to: CUT.s8 - 0.05, size: 0.05 }],
  ];
  const VIS = { stranger: [CUT.s5, CUT.s6], cop: [CUT.s7, CUT.s8], w0: [CUT.s5, CUT.s6], w1: [CUT.s5, CUT.s6], w2: [CUT.s7, CUT.s8], w3: [CUT.s7, CUT.s8] };
  return {
    g, cast, shots, labels,
    update(t) {
      lastT = t;
      for (const r of cast.roles) { const v = VIS[r.name]; r.actor.g.visible = !!v && between(t, v[0], v[1]); }
      dat.visible = between(t, CUT.s5, CUT.s6);
      for (const f of timed) f(t);
      cast.update(t);
      g.updateMatrixWorld(true);
      placeTicket(t);
    },
  };
}
