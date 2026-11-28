// 007 place: the PLATFORM of a small country station (MIDORI) on a sunny morning. The train stands at platform 1
// with its open cab beside the platform; the departure signal is far down the line past the platform's end.
// Three visits, one flight each:
//   flight 1 (CUT.s1)  the hook: the driver in the cab and the station master on the platform both point down the
//                      line at nothing you can see (the signal is a dot), calling out; the clock ticks
//   flight 3 (CUT.s3)  visitors film the station master and laugh; the new driver tries it, feels silly; the
//                      visitors walk off
//   flight 9 (CUT.s9)  the last line: the station master and the new driver point straight at us; the visitors copy
// Local space: platform top y = 0, the track centre on z = 0 (rail top y = -1.1), the platform from z = -1.65 to
// -8.6, the train's nose at x = 12 pointing +x, the signal at x = 46.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pebbles, tufts, forestHill, tree, poleLine, concreteTex, grassTex, signTex, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeTrain, FLOOR } from '../train.js';
import { makeSignal, makeTrack, catenary, house, vendingMachine, bench, bins, heldCamera, heldPhone, addFinger, RAIL } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const RY = -1.1; // rail top
const GY = RY - RAIL; // the ground under the ballast
const EDGE = -1.65, BACK = -8.6;
const NOSE = 12, SIGX = 46;
export const PLATFORM_SUN = sunAt(MOOD.GOLDEN, 72, 17);

const DRIVER = { costume: { kind: 'uniform', cloth: '#22305a', shirt: '#f2f0ea', tie: '#2a2f45', belt: '#1c1b22', ribbons: false }, hat: 'peaked', hatOpt: { color: '#22305a', band: '#c9a23a' }, gloves: true };
const MASTER = { costume: { kind: 'uniform', cloth: '#1c2648', shirt: '#f2f0ea', tie: '#b5342c', belt: '#1c1b22', ribbons: false }, hat: 'peaked', hatOpt: { color: '#1c2648', band: '#b5342c' }, gloves: true, moustache: true, hairColor: '#6a6a6a' };
const TOURISTS = [
  { costume: { kind: 'plain', color: '#e8743a' }, hat: 'cap', hatOpt: { color: '#2f6fb3', band: '#f2f0ea' }, hairColor: '#c9a24a', glasses: true },
  { costume: { kind: 'plain', color: '#49a36a' }, hair: 'bun', hairColor: '#7a3a2a', scarf: '#f0b83a' },
  { costume: { kind: 'plain', color: '#7a5aa8' }, hat: 'fedora', hatOpt: { color: '#d9c8a2', band: '#7a3530' }, hairColor: '#2b2420' },
];

function stationSignTex() {
  return canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#f6f4ee'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1c2648'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `230px ${F.HEAVY}`; c.fillText('MIDORI', w / 2, 200);
    c.fillStyle = '#2f9e5a'; c.fillRect(0, 350, w, 60);
    c.fillStyle = '#ffffff'; c.font = `40px ${F.HEAVY}`; c.textAlign = 'left'; c.fillText('KAWABE', 40, 382);
    c.textAlign = 'right'; c.fillText('SAKURA', w - 40, 382);
    c.fillStyle = '#1c2648'; c.font = `46px ${F.HEAVY}`; c.textAlign = 'center'; c.fillText('PLATFORM 1', w / 2, 460);
  });
}
function boardTex() {
  return canvasTex(512, 192, (c, w, h) => {
    c.fillStyle = '#0c0d10'; c.fillRect(0, 0, w, h);
    c.font = `40px ${F.HEAVY}`; c.textBaseline = 'middle';
    [['LOCAL', '7:42', 'SAKURA', '#ff9d2e'], ['RAPID', '7:55', 'KAWABE', '#5ad1ff'], ['LOCAL', '8:12', 'SAKURA', '#ff9d2e']].forEach(([k, t, d, col], i) => {
      c.fillStyle = col; c.fillText(k, 16, 36 + i * 60); c.fillStyle = '#f4e08a'; c.fillText(t, 190, 36 + i * 60); c.fillStyle = '#f4f1e8'; c.fillText(d, 320, 36 + i * 60);
    });
  });
}
function posterTex(seed) {
  const r = rng(seed);
  return canvasTex(256, 360, (c, w, h) => {
    const cols = ['#e8743a', '#2f6fb3', '#2e9a5a', '#d9342c', '#f0b83a', '#7a5aa8'];
    c.fillStyle = cols[Math.floor(r() * 6)]; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f6f4ee'; c.beginPath(); c.arc(w / 2, h * 0.42, 70, 0, 6.283); c.fill();
    c.fillStyle = cols[Math.floor(r() * 6)]; c.beginPath(); c.moveTo(40, h * 0.62); c.lineTo(w / 2, h * 0.3); c.lineTo(w - 40, h * 0.62); c.fill();
    c.fillStyle = '#f6f4ee'; c.fillRect(24, h - 80, w - 48, 18); c.fillRect(24, h - 50, w * 0.5, 14);
  });
}

export function buildPlatform() {
  const g = new THREE.Group(), timed = [];
  // ---- ground, track, the other platform ----
  g.add(M(new THREE.PlaneGeometry(400, 260), mapped(grassTex(9, '#6f8a4a', [70, 46]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, GY - 0.01, 0], cast: false }));
  const tr1 = makeTrack(-120, 160, { seed: 6 }), tr2 = makeTrack(-120, 160, { seed: 7 });
  tr1.position.set(0, GY, 0); tr2.position.set(0, GY, 4.6);
  g.add(tr1, tr2);
  const cat = catenary(-110, 150, { step: 40, z: 9.6 - 2.3 });
  cat.position.y = GY;
  g.add(cat);
  const slab = (z0, z1, x0, x1) => {
    const t = concreteTex(5, 3);
    t.repeat.set((x1 - x0) / 3, (z1 - z0) / 3);
    g.add(M(new THREE.BoxGeometry(x1 - x0, -GY, z1 - z0), [matte('#b7b2a8', 0.9), matte('#b7b2a8', 0.9), mapped(t, 0.85), matte('#b7b2a8', 0.9), matte('#a39e94', 0.9), matte('#a39e94', 0.9)], { at: [(x0 + x1) / 2, GY / 2, (z0 + z1) / 2] }));
  };
  slab(BACK, EDGE, -60, 20);
  slab(6.25, 12.5, -60, 20);
  // ramp at the far end of our platform
  g.add(M(new THREE.BoxGeometry(6, 0.2, EDGE - BACK), matte('#b7b2a8', 0.9), { at: [23, GY / 2, (EDGE + BACK) / 2], rot: [0, 0, -0.26] }));
  // the edge: white line, yellow tactile strip, a dark gap lip
  const dots = canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#e8c42e'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4d64a'; for (const [x, y] of [[16, 16], [48, 16], [16, 48], [48, 48]]) { c.beginPath(); c.arc(x, y, 9, 0, 6.283); c.fill(); } }, { repeat: [80 * 3, 1] });
  g.add(M(new THREE.PlaneGeometry(80, 0.3), mapped(dots, 0.6), { rot: [-Math.PI / 2, 0, 0], at: [-20, 0.004, -2.55], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 0.08), matte('#f4f1e8', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [-20, 0.004, -1.95], cast: false }));
  g.add(M(new THREE.BoxGeometry(80, 0.08, 0.12), paint('#e8e4d8', { roughness: 0.4 }), { at: [-20, -0.04, EDGE + 0.06] }));
  g.add(pebbles([-80, -2.1, 160, 6.5], 5000, 4));
  g.add(tufts([-120, 12.6, 160, 30], 5000, 3), tufts([20, -30, 160, -2.3], 4000, 5));

  // ---- canopy over our platform: columns, a sloping roof, light strips; the same over the far platform ----
  const canopy = (zc, w, x0, x1, flip) => {
    const cg = new THREE.Group(), col = paint('#3f6a5a', { roughness: 0.4, clearcoat: 0.5 });
    for (let x = x0; x <= x1; x += 6) {
      cg.add(M(cyl(0.11, 3.4, 14), col, { at: [x, 1.7, zc] }));
      cg.add(M(rbox(0.25, 0.25, w, 0.04), col, { at: [x, 3.45, zc], rot: [flip * 0.06, 0, 0] }));
      cg.add(M(cyl(0.2, 0.08, 14), iron(0.5), { at: [x, 0.04, zc] }));
    }
    cg.add(M(rbox(x1 - x0 + 3, 0.14, w + 0.4, 0.05), paint('#d9dcd6', { roughness: 0.5 }), { at: [(x0 + x1) / 2, 3.62, zc], rot: [flip * 0.06, 0, 0] }));
    cg.add(M(rbox(x1 - x0 + 3, 0.3, 0.12, 0.04), paint('#2f9e5a', { roughness: 0.35 }), { at: [(x0 + x1) / 2, 3.55 - flip * 0.18, zc + flip * (w / 2 + 0.2)] }));
    for (let x = x0 + 3; x < x1; x += 6) cg.add(M(rbox(1.6, 0.05, 0.16, 0.02), glow('#fff4dc', 1.6), { at: [x, 3.43, zc + flip * 1.4], cast: false }));
    g.add(cg);
  };
  canopy(-5.3, 7.2, -36, 18, 1);
  canopy(9.4, 6.2, -36, 12, -1);

  // ---- dressing on our platform ----
  // the station sign (faces the track) and a hanging double-sided clock and direction signs under the canopy
  const st = G(M(new THREE.PlaneGeometry(2.6, 1.3), mapped(stationSignTex(), 0.5), { at: [0, 2.0, 0.035], cast: false }), M(rbox(2.72, 1.42, 0.06, 0.03), paint('#1c2648', { roughness: 0.35 }), { at: [0, 2.0, 0] }));
  for (const x of [-1.15, 1.15]) st.add(M(cyl(0.05, 2.7, 10), steel(0.3), { at: [x, 1.35, -0.05] }));
  g.add(at(st, 2, 0, -7.2));
  const clk = new THREE.Group();
  clk.position.set(14.6, 2.85, -3.6);
  for (const s of [-1, 1]) { const c = F.wallClock(0.3); c.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; c.position.x = s * 0.06; clk.add(c); clk.userData[s > 0 ? 'a' : 'b'] = c; }
  clk.add(M(cyl(0.34, 0.1, 30), paint('#e8e6e0', { roughness: 0.3 }), { rot: [0, 0, Math.PI / 2] }));
  clk.add(M(cyl(0.02, 0.6, 8), steel(0.3), { at: [0, 0.6, 0] }));
  g.add(clk);
  const hang = (text, x, z, w = 1.8) => {
    const s = G(M(rbox(w, 0.42, 0.08, 0.03), paint('#1c2648', { roughness: 0.3 }), {}), M(new THREE.PlaneGeometry(w - 0.1, 0.34), new THREE.MeshBasicMaterial({ map: signTex([text], { w: 512, h: 96, bg: '#1c2648', fg: '#f6f4ee', border: null }) }), { at: [0, 0, 0.045], cast: false }), M(new THREE.PlaneGeometry(w - 0.1, 0.34), new THREE.MeshBasicMaterial({ map: signTex([text], { w: 512, h: 96, bg: '#1c2648', fg: '#f6f4ee', border: null }) }), { at: [0, 0, -0.045], rot: [0, Math.PI, 0], cast: false }));
    for (const dx of [-w / 2 + 0.15, w / 2 - 0.15]) s.add(M(cyl(0.012, 0.5, 6), steel(0.3), { at: [dx, 0.45, 0] }));
    s.position.set(x, 3.0, z);
    s.rotation.y = Math.PI / 2;
    g.add(s);
  };
  hang('EXIT', -4, -4.4, 1.4);
  hang('PLATFORM 1', 8, -5.6, 1.9);
  // departure board
  const db = G(M(rbox(1.9, 0.75, 0.12, 0.03), paint('#2b3038', { roughness: 0.3 })), M(new THREE.PlaneGeometry(1.75, 0.62), new THREE.MeshBasicMaterial({ map: boardTex() }), { at: [0, 0, 0.065], cast: false }), M(new THREE.PlaneGeometry(1.75, 0.62), new THREE.MeshBasicMaterial({ map: boardTex() }), { at: [0, 0, -0.065], rot: [0, Math.PI, 0], cast: false }));
  db.position.set(-1, 2.95, -6.6);
  db.rotation.y = Math.PI / 2;
  db.userData.floats = true; // the departure board hangs from the canopy on its rods
  g.add(db);
  for (const dz of [-0.6, 0.6]) g.add(M(cyl(0.015, 0.4, 6), steel(0.3), { at: [-1, 3.5, -6.6 + dz] })); // hung from the canopy roof
  // benches, vending machines, bins, a pillar sign, posters on the back wall, plants, a fire box
  g.add(at(bench(1.9, '#2f6fb3'), -8, 0, -6.4, 0), at(bench(1.9, '#e8743a'), 5.5, 0, -7.2, 0), at(bench(1.9, '#2f6fb3'), -18, 0, -6.4, 0));
  g.add(at(vendingMachine('#c8312c', 3), 9.6, 0, -8.1, 0), at(vendingMachine('#2f6fb3', 5), 8.5, 0, -8.1, 0), at(bins(), -2.4, 0, -8.0, 0));
  g.add(at(G(M(rbox(0.5, 0.5, 0.25, 0.03), paint('#d9342c'), { at: [0, 0.9, 0] }), M(rbox(0.3, 0.12, 0.02, 0.01), matte('#f4f1e8', 0.6), { at: [0, 1.0, 0.13] })), 12.5, 0, -8.35, 0));
  for (const [i, x] of [[0, -12], [1, -10.6], [2, 0.8], [3, 13.6], [4, 15]].entries()) {
    const p = F.framed(1.0, 1.4, (c, w, h) => { const img = posterTex(30 + i); c.drawImage(img.image, 0, 0, w, h); }, { frame: '#2b3038' });
    p.position.set(x[1], 1.75, BACK + 0.12);
    g.add(p);
    for (const dx of [-0.52, 0.52]) g.add(M(cyl(0.025, 2.45, 8), steel(0.3), { at: [x[1] + dx, 1.225, BACK + 0.12] })); // the poster stands on two posts
  }
  for (const x of [-14, 4, 17]) g.add(at(G(M(cyl(0.3, 0.5, 16, 0.24), paint('#3f6a5a', { roughness: 0.35 }), { at: [0, 0.25, 0] }), M(new THREE.IcosahedronGeometry(0.45, 1), matte('#4f7a3c', 0.9), { at: [0, 0.8, 0] }), M(new THREE.IcosahedronGeometry(0.32, 1), matte('#6a8f45', 0.9), { at: [0.2, 1.1, 0.1] })), x, 0, -8.05));
  // back wall: low concrete with a railing above; the houses beyond, lower down
  g.add(M(rbox(80, 1.2, 0.2, 0.03), matte('#c9c4b8', 0.9), { at: [-20, 0.6, BACK] }));
  g.add(M(cyl(0.03, 80, 8), steel(0.3), { at: [-20, 2.2, BACK], rot: [0, 0, Math.PI / 2] }));
  for (let x = -58; x < 20; x += 2) g.add(M(cyl(0.025, 1.0, 6), steel(0.3), { at: [x, 1.7, BACK] }));
  // stairs going down at the far end: an opening with rails and a roof
  g.add(M(rbox(3.2, 0.06, 2.4, 0.02), matte('#2a2a30', 0.8), { at: [-24, 0.01, -5.6] }));
  for (const z of [-6.8, -4.4]) g.add(M(pipe2([[-25.6, 0.95, z], [-22.4, 0.95, z]]), steel(0.25)));

  // far side: a second platform with its own benches and a vending machine; houses and hills behind both
  g.add(at(bench(1.9, '#2f6fb3'), -4, 0, 10.8, Math.PI), at(vendingMachine('#2e9a5a', 8), 4, 0, 11.9, Math.PI), at(bins(), -10, 0, 11.9, Math.PI));
  const r = rng(12);
  for (let x = -60; x < 140; x += 14 + r() * 8) {
    g.add(at(house(Math.floor(r() * 999)), x, GY, 20 + r() * 16, Math.PI + (r() - 0.5) * 0.3));
    if (r() < 0.7) g.add(at(house(Math.floor(r() * 999)), x + 5, GY, -14 - r() * 14, (r() - 0.5) * 0.3));
    if (r() < 0.5) g.add(at(tree(6 + r() * 3, Math.floor(r() * 99)), x + 9, GY, (r() < 0.5 ? -1 : 1) * (13 + r() * 6)));
  }
  for (const [x, z] of [[-40, -90], [60, -100], [150, -85], [-30, 110], [90, 120]]) { const h = forestHill({ w: 220, h: 52, d: 90, trees: 2600, seed: x + z, size: 2.2 }); at(h, x, GY - 2, z, z > 0 ? Math.PI : 0); g.add(h); }
  g.add(poleLine([-120, GY, 16], [200, GY, 16], 14, 8));

  // ---- the signal far down the line: what they point at ----
  const sig = makeSignal({ plate: '1' });
  at(sig, SIGX, GY, -2.6);
  g.add(sig);

  // ---- the train at the platform ----
  const train = makeTrain({ cars: 3 });
  train.position.set(NOSE, RY, 0);
  g.add(train);
  const T = train.userData;
  T.setSpeed(0); T.setLever(-0.4); T.tick(0);

  // ---- the people ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const SEAT = [NOSE + T.seat[0], RY + FLOOR, T.seat[2]];
  const drv = add('drv', { ...DRIVER, moustache: true, hairColor: '#3a3a3a' }, { at: SEAT, yaw: Math.PI / 2, face: 'calm' });
  const sm = add('sm', MASTER, { at: [13.2, 0, -2.75], yaw: Math.PI / 2 - 0.15, face: 'calm' });
  const rook = add('rook', { ...DRIVER, hairColor: '#2b2420' }, { at: [10.4, 0, -3.45], yaw: Math.PI / 2, face: 'deadpan' });
  const tour = TOURISTS.map((o, i) => add('t' + i, o, { at: [[8.6, 0, -4.4], [9.6, 0, -5.2], [7.9, 0, -5.7]][i], yaw: 1.2, face: 'smug' }));
  const signalLamp = [SIGX - 0.1, GY + 4.85 + 0.44, -2.6];
  const fingers = [];
  const pointCall = (role, tt, target, hold, hand = 'R') => {
    role.at(tt).point(target, { hand, hold });
    let f = fingers.find((x) => x.role === role && x.hand === hand);
    if (!f) { f = { role, hand, mesh: addFinger(role.actor, hand), on: [] }; fingers.push(f); }
    f.on.push([tt + 0.14, tt + hold + 0.12]);
  };
  timed.push((t) => { for (const f of fingers) f.mesh.visible = f.on.some(([a, b]) => t >= a && t < b); });
  // held: a camera and two phones for the visitors
  const cam = heldCamera(), ph1 = heldPhone('#f0b83a'), ph2 = heldPhone('#2f6fb3');
  g.add(cam, ph1, ph2);
  cast.attach(cam, -10, tour[0].actor.sockets.handR, { pos: [0, 0.06, 0.04], rot: [-1.2, 0, 0] });
  cast.attach(ph1, -10, tour[1].actor.sockets.handL, { pos: [0, 0.08, 0.02], rot: [-1.3, 0, 0] });
  cast.attach(ph2, -10, tour[2].actor.sockets.handR, { pos: [0, 0.08, 0.02], rot: [-1.3, 0, 0] });

  // flight 1: the hook. Both point down the line and call, twice; the station master turns to look at us
  drv.at(-10).sit({ seat: 0.55 });
  drv.at(-10).reach(T.lever, { hand: 'L' });
  drv.at(0).lookAt(signalLamp, { dur: 3.5 });
  pointCall(drv, W.point - 0.35, signalLamp, 1.6);
  drv.at(W.talk - 0.1).says(1.0);
  pointCall(drv, W.allDay - 0.1, signalLamp, 0.8);
  sm.at(0).lookAt(signalLamp, { dur: 2.6 });
  pointCall(sm, W.drivers, signalLamp, 1.9);
  sm.at(W.empty).says(1.1).face('stern', 1.2);
  sm.at(W.allDay).lookAt([18, 1.7, -4.2], { dur: 0.9 });
  // flight 3: the visitors film him (their phones up), laugh; the new driver tries it, feels silly; they walk off
  for (const [i, r] of tour.entries()) {
    r.at(CUT.s3 - 0.05).stand({ at: [[8.6, 0, -4.4], [9.6, 0, -5.2], [7.9, 0, -5.7]][i], yaw: [1.25, 1.1, 1.2][i] });
    r.at(CUT.s3).carry({ hand: i === 1 ? 'L' : 'R', carry: [0.25, 0.08, 0.62] }).lookAt(sm, { dur: 1.4 });
    r.at(W.laugh - 0.15 + i * 0.12).laugh(1.2);
    r.at(W.listening - 0.85 + i * 0.15).walkTo([-6 - i * 1.2, 0, -6.4 + i * 0.4], { speed: 1.5 });
  }
  sm.at(CUT.s3 - 0.05).stand({ at: [12.4, 0, -2.0], yaw: Math.PI / 2 - 0.15 }); // closer to the visitors, and off the lens line so the push passes beside him
  sm.at(CUT.s3).lookAt(signalLamp, { dur: 2 });
  pointCall(sm, CUT.s3 + 0.05, signalLamp, 1.3);
  sm.at(W.film + 0.2).says(0.8).face('stern', 1);
  sm.at(W.laugh).lookAt(tour[1], { dur: 1.3 }).face('deadpan', 2);
  rook.at(W.imagine - 0.2).lookAt(signalLamp, { dur: 1.4 });
  pointCall(rook, W.newDriver - 0.25, signalLamp, 0.75);
  rook.at(W.newDriver - 0.1).says(0.45).face('worried', 1.2);
  rook.at(W.ridiculous - 0.3).facepalm(1.1);
  rook.at(W.nobody).lookAt(sm, { dur: 1.4 }).face('sad'); // (toward the station master, three-quarter to the lens: not the back of his head)
  // flight 9: the last line. Visitors back, now copying; the two railwaymen point straight at us
  for (const [i, r] of tour.entries()) {
    r.at(CUT.s9 - 0.05).stand({ at: [[9.0, 0, -2.3], [8.3, 0, -3.45], [9.2, 0, -4.6]][i], yaw: [1.5, 1.57, 1.64][i] });
    r.at(CUT.s9).face('happy');
    pointCall(r, W.whole - 0.55 + i * 0.08, [18.5, 1.6, -3.45], 1.6, i === 2 ? 'R' : 'L');
  }
  sm.at(CUT.s9 - 0.05).stand({ at: [13.0, 0, -2.8], yaw: Math.PI / 2 + 0.12 });
  rook.at(CUT.s9 - 0.05).stand({ at: [12.6, 0, -4.1], yaw: Math.PI / 2 - 0.05 });
  sm.at(CUT.s9).lookAt([17.5, 1.6, -3.4], { dur: 3 }).face('smug');
  rook.at(CUT.s9).lookAt([17.5, 1.6, -3.4], { dur: 3 }).face('happy');
  sm.at(W.looks - 0.1).shrug(0.8);
  pointCall(sm, W.whole - 0.2, [18.5, 1.6, -3.45], 1.3);
  pointCall(rook, W.whole - 0.12, [18.5, 1.6, -3.45], 1.2, 'L');
  sm.at(W.whole - 0.1).says(0.6);

  // ---- effects: dust at footfalls, glints on the signal and the clock ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.18, color: '#c9c0b0', life: 0.5, spread: 0.15, opacity: 0.22, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [14.6, 3.1, -3.6], size: 0.5, t0: W.allDay + 0.1 }, { at: [NOSE + 0.09, RY + 1.8, -0.95], size: 0.8, t0: W.point - 0.1 }, { at: [NOSE + 0.09, RY + 1.8, 0.95], size: 0.6, t0: CUT.s9 + 0.5 }]);
  g.add(stars.g);
  timed.push((t) => {
    dust.update(t); stars.update(t);
    const mins = 7 * 60 + 41 + t / 60;
    for (const c of [clk.userData.a, clk.userData.b]) { const hd = c.userData.hands; hd.s.rotation.z = -((t % 60) / 60) * 6.283; hd.m.rotation.z = -((mins % 60) / 60) * 6.283; hd.h.rotation.z = -((mins / 60) / 12) * 6.283; }
    T.tick(t);
  });

  // ---- flights ----
  const shots = [
    // ONE flight: ahead of the train on the platform edge, both point at us (the signal is far behind the camera)
    { name: 'platform: drivers point at empty air and talk to themselves', from: CUT.s1, to: CUT.s2, in: 'cut', mood: PLATFORM_SUN, shadow: 14, pace: 'push',
      T: [CUT.s1, W.talk, W.allDay, CUT.s2],
      pos: [[21.0, 2.1, -1.95], [20.2, 2.0, -2.0], [19.4, 1.95, -2.05], [19.1, 1.95, -2.05]],
      look: [[12.0, 1.3, -1.8], [12.2, 1.35, -1.85], [12.5, 1.4, -1.95], [12.6, 1.4, -2.0]],
      fov: [34, 34, 34, 34], focus: [8.4, 7.4, 6.4, 6.0], K: 60, band: 0.04 },
    // ONE flight, a straight push down the platform: near, the station master (beside the lens line, calling); middle, the
    // new driver (on the line); far, the three visitors filming. No slide: the push passes him and ends on the rookie's face.
    { name: 'platform: visitors laugh; the new driver feels ridiculous', from: CUT.s3, to: CUT.s4, in: 'whip', mood: PLATFORM_SUN, shadow: 14, pace: 'push',
      T: [CUT.s3, W.laugh, W.imagine, W.newDriver, W.ridiculous, CUT.s4],
      pos: [[20.4, 2.0, -3.95], [19.2, 1.95, -3.9], [17.6, 1.9, -3.85], [15.8, 1.85, -3.8], [14.6, 1.82, -3.75], [14.2, 1.82, -3.75]],
      look: [[10.9, 1.35, -3.5], [10.8, 1.35, -3.5], [10.6, 1.38, -3.45], [10.4, 1.4, -3.45], [10.4, 1.42, -3.45], [10.4, 1.42, -3.45]],
      fov: [34, 34, 34, 34, 34, 34], focus: [9.6, 8.4, 7.0, 5.4, 4.2, 3.8], K: 60, band: 0.04 },
    // ONE flight: the last line, a slow push in as both point at us
    { name: 'platform: it looks silly; that is the whole point', from: CUT.s9, to: CUT.end, in: 'cut', mood: PLATFORM_SUN, shadow: 14, pace: 'push',
      T: [CUT.s9, W.whole, CUT.end],
      pos: [[19.6, 1.85, -3.45], [18.4, 1.75, -3.45], [18.0, 1.7, -3.45]],
      look: [[12.6, 1.3, -3.45], [12.8, 1.3, -3.45], [12.9, 1.32, -3.45]],
      fov: [34, 34, 34], focus: [6.8, 5.6, 5.1], K: 60, band: 0.04 },
  ];
  const labels = [
    ['ALL DAY', { at: [14.6, 3.5, -3.6], from: W.allDay - 0.05, to: CUT.s2 - 0.05, size: 0.05 }],
    ['FILMED', { at: [8.9, 2.3, -5.0], from: W.film, to: W.imagine - 0.2, icon: 'dot', rim: '#ff6b5a', size: 0.05 }],
    ['SILLY?', { at: [10.4, 2.35, -3.4], from: W.ridiculous, to: CUT.s4 - 0.05, size: 0.055 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const v1 = t < CUT.s2, v3 = t >= CUT.s3 && t < CUT.s4, v9 = t >= CUT.s9;
      drv.actor.g.visible = v1;
      sm.actor.g.visible = true;
      rook.actor.g.visible = v3 || v9;
      for (const r of tour) r.actor.g.visible = v3 || v9;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
function pipe2(pts) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 4, 0.035, 6, false); }
