// 035 place: the AIRPORT departure hall (flight 1, the hook). A queue of travellers faces us, each with a boxed vacuum
// cleaner; the man at the front holds up his two tickets on "fly"; a jet taxis past the big window behind them.
// Local space: floor y = 0, the queue runs from z = 0 (the front, nearest the camera) back along +z, everyone faces -z
// (yaw = PI). The window wall is at z = 13, the apron and the jet beyond it. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, concreteTex, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { vacuumBox, ticketPair, airliner, fit, RED, NAVY, GOLDY, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;

// bright hall: a high sun from behind the camera (walls and ceiling do not cast), so the faces in the queue are lit
export const HALL = {
  ...MOOD.DAY, sunDir: dir(200, 46), sun: '#fff3dc', sunI: 2.3,
  top: '#7fa6d4', hor: '#dfe9f2', gnd: '#6f6a64', glow: 0.8, disc: 8, envI: 1.05,
  haze: '#d9e2ea', hazeD: 0.004, charTint: '#fffaf0', charShadow: [0.7, 0.7, 0.78], bloom: 0.45, exposure: 0.76, sat: 1.1,
};
const ZW = 13; // the window wall

function terrazzo() {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(4);
    c.fillStyle = '#d9d2c4'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { c.fillStyle = ['#a89e90', '#8a8478', '#efe9dc', '#b9705a', '#6f7a86'][Math.floor(r() * 5)]; c.globalAlpha = 0.5; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); }
    c.globalAlpha = 1;
    c.strokeStyle = 'rgba(90,80,70,0.35)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [20, 20] });
}
function boardTex() {
  return canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#14161e'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f2b83a'; c.textBaseline = 'middle'; c.textAlign = 'left';
    fit(c, 'DEPARTURES', 40, 52, 600, 56);
    const rows = [['10:15', 'NEW YORK', 'BOARDING'], ['10:40', 'FLORIDA', 'CHECK IN'], ['11:05', 'PARIS', 'ON TIME'], ['11:30', 'AMSTERDAM', 'ON TIME'], ['12:10', 'NEW YORK', 'CHECK IN']];
    rows.forEach(([tm, city, st], i) => {
      const y = 140 + i * 78;
      c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(24, y - 32, w - 48, 64);
      c.fillStyle = '#f6efe0'; c.textAlign = 'left';
      fit(c, tm, 40, y, 150, 44); fit(c, city, 220, y, 440, 44);
      c.fillStyle = i === 0 ? '#5fe08a' : '#f2b83a'; fit(c, st, 700, y, 290, 40);
    });
  });
}

// a luggage trolley: tubular frame, a mesh basket, two wheels and a push bar
function trolley() {
  const g = new THREE.Group(), ch = steel(0.22), dark = matte('#1d1c22', 0.7);
  g.add(M(rbox(0.6, 0.04, 0.9, 0.015), matte('#4a5058', 0.5), { at: [0, 0.18, 0] }));
  for (const x of [-0.27, 0.27]) {
    g.add(M(cyl(0.018, 1.0, 8), ch, { at: [x, 0.62, -0.42], rot: [0.12, 0, 0] }));
    g.add(M(cyl(0.015, 0.9, 8), ch, { at: [x, 0.16, 0], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(cyl(0.1, 0.05, 16), dark, { at: [x, 0.1, 0.3], rot: [0, 0, Math.PI / 2] }));
  }
  g.add(M(cyl(0.02, 0.62, 8), paint(RED), { at: [0, 1.1, -0.48], rot: [0, 0, Math.PI / 2] })); // push bar
  g.add(M(cyl(0.012, 0.56, 8), ch, { at: [0, 0.55, -0.4], rot: [0, 0, Math.PI / 2] }));
  return g;
}
function stanchion() {
  return G(M(cyl(0.16, 0.03, 20), brass(0.2), { at: [0, 0.015, 0] }), M(cyl(0.025, 0.95, 10), brass(0.18), { at: [0, 0.49, 0] }), M(new THREE.SphereGeometry(0.045, 12, 8), brass(0.18), { at: [0, 0.98, 0] }));
}

export function buildAirport() {
  const g = new THREE.Group(), timed = [];
  // ---- the hall ----
  g.add(M(new THREE.PlaneGeometry(40, 40), new THREE.MeshPhysicalMaterial({ map: terrazzo(), roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  const wall = matte('#e6e0d4', 0.9);
  g.add(M(new THREE.PlaneGeometry(40, 9), matte('#cfc8bb', 0.95), { at: [0, 4.5, -8], cast: false }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(30, 9), wall, { at: [s * 9, 4.5, 5], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  // ceiling with light panels
  g.add(M(new THREE.PlaneGeometry(20, 30), matte('#efeae0', 0.95), { at: [0, 6.2, 5], rot: [Math.PI / 2, 0, 0], cast: false }));
  for (let x = -6; x <= 6; x += 3) for (let z = -2; z <= 11; z += 3.2) g.add(M(new THREE.PlaneGeometry(1.6, 0.5), glow('#fff8ec', 1.3), { at: [x, 6.18, z], rot: [Math.PI / 2, 0, 0], cast: false }));
  // the window wall: tall mullions, two transoms, glass
  const mull = paint('#3a4250', { roughness: 0.4 });
  for (let x = -9; x <= 9; x += 2.25) g.add(M(rbox(0.16, 6.2, 0.22, 0.03), mull, { at: [x, 3.1, ZW], cast: false }));
  for (const y of [0.1, 2.6, 6.1]) g.add(M(rbox(18.2, 0.16, 0.22, 0.03), mull, { at: [0, y, ZW], cast: false }));
  g.add(M(new THREE.PlaneGeometry(18, 6.1), glass('#cfe4ee', 0.12), { at: [0, 3.1, ZW - 0.05], cast: false }));
  // outside: the apron, a terminal pier, the jet and a tug, a far hangar line
  const ap = M(new THREE.PlaneGeometry(400, 200), mapped(concreteTex(6, 6), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, ZW + 100], cast: false });
  ap.material.map.repeat.set(60, 30);
  g.add(ap);
  for (let i = 0; i < 30; i++) g.add(M(new THREE.PlaneGeometry(4, 0.3), matte('#e3b23a', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-60 + i * 6, 0.005, ZW + 22], cast: false }));
  const jet = airliner();
  const JZ = ZW + 30;
  g.add(jet);
  timed.push((t) => { jet.position.set(-16 + 2.4 * t, -jet.userData.groundY, JZ); jet.rotation.y = 0; });
  const tug = G(M(rbox(3, 1.1, 1.8, 0.2), paint('#f2b83a'), { at: [0, 0.8, 0] }), M(rbox(1.2, 0.9, 1.6, 0.15), glass('#9fc3d4', 0.5), { at: [-0.6, 1.7, 0] }));
  for (const x of [-1, 1]) for (const z of [-0.85, 0.85]) tug.add(M(cyl(0.35, 0.3, 14), matte('#1d1c22', 0.8), { at: [x, 0.35, z], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(tug, 14, 0, ZW + 16, 0.4));
  g.add(at(F.cityBackdrop({ seed: 6, near: -10, far: -60 }), 0, 0, ZW + 150, Math.PI));
  for (let i = 0; i < 4; i++) g.add(at(G(M(rbox(16, 7, 12, 0.3), matte('#b9b3a8', 0.9), { at: [0, 3.5, 0] }), M(rbox(16.4, 0.6, 12.4, 0.2), paint('#3f6fb0'), { at: [0, 7, 0] })), -45 + i * 26, 0, ZW + 70));

  // ---- inside: the departures board, the check-in desk, signs, seats, plants, bins ----
  const board = new THREE.Group();
  board.add(M(rbox(3.6, 1.9, 0.2, 0.05), matte('#22252e', 0.5)));
  board.add(M(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshStandardMaterial({ map: boardTex(), emissive: '#ffffff', emissiveMap: boardTex(), emissiveIntensity: 0.55, roughness: 0.4 }), { at: [0, 0, -0.105], rot: [0, Math.PI, 0], cast: false }));
  for (const x of [-1.4, 1.4]) board.add(M(cyl(0.025, 2.4, 8), steel(), { at: [x, 2.1, 0] }));
  g.add(at(board, -3.0, 3.6, 4.5));
  // the desk: at the right, its side toward the queue, with a scale, a belt and a sign
  const desk = new THREE.Group();
  desk.add(M(rbox(1.0, 1.05, 4.2, 0.04), paint('#3f5488', { roughness: 0.3 }), { at: [0, 0.525, 0] }));
  desk.add(M(rbox(1.1, 0.06, 4.3, 0.02), matte('#e9e4d8', 0.4), { at: [0, 1.08, 0] }));
  desk.add(M(rbox(0.9, 0.3, 0.9, 0.03), steel(0.35), { at: [-0.95, 0.15, -1.2] })); // the scale and belt
  desk.add(M(rbox(0.86, 0.02, 0.86, 0.01), matte('#2a2a30', 0.6), { at: [-0.95, 0.31, -1.2] }));
  desk.add(M(rbox(0.3, 0.4, 0.06, 0.02), matte('#2a2a30', 0.5), { at: [-0.4, 1.3, -1.2] }));
  desk.add(M(new THREE.PlaneGeometry(0.24, 0.12), glow('#7fffb0', 1.2), { at: [-0.43, 1.35, -1.2], rot: [0, -Math.PI / 2, 0], cast: false }));
  const deskSign = M(new THREE.PlaneGeometry(1.8, 0.6), mapped(signTex(['CHECK-IN', { t: 'FLIGHTS TO AMERICA', size: 0.5 }], { w: 768, h: 256, bg: NAVY, fg: '#fbf6ea', border: GOLDY }), 0.5), { at: [-0.52, 2.0, 0.6], rot: [0, -Math.PI / 2, 0], cast: false });
  desk.add(deskSign, M(cyl(0.03, 0.9, 8), steel(), { at: [-0.4, 1.5, 0.6] }));
  desk.add(at(F.telephone(), 0.1, 1.11, 1.3, -1.2), at(F.paperStack({ seed: 3 }), 0.1, 1.11, 0.2, 0.3));
  g.add(at(desk, 3.0, 0, 0.2));
  // queue lane: brass posts with red belts
  const belt = matte('#b3262a', 0.6);
  const posts = [];
  for (let z = -0.5; z <= 7; z += 1.5) for (const x of [-1.05, 1.05]) posts.push([x, z]);
  for (const [x, z] of posts) g.add(at(stanchion(), x, 0, z));
  for (let z = -0.5; z < 7; z += 1.5) for (const x of [-1.05, 1.05]) g.add(M(rbox(0.02, 0.06, 1.5, 0.008), belt, { at: [x, 0.88, z + 0.75] }));
  // rows of seats, plants, a clock, a bin, a flag sign, posters
  const seat = () => {
    const s = new THREE.Group();
    for (let i = 0; i < 4; i++) { s.add(M(rbox(0.5, 0.08, 0.48, 0.03), paint('#c44140'), { at: [i * 0.56, 0.46, 0] }), M(rbox(0.5, 0.48, 0.06, 0.03), paint('#c44140'), { at: [i * 0.56, 0.74, -0.24] })); }
    s.add(M(rbox(2.4, 0.06, 0.06, 0.02), steel(), { at: [0.84, 0.38, 0] }));
    for (const x of [0, 1.68]) s.add(M(cyl(0.03, 0.38, 8), steel(), { at: [x, 0.19, 0] }));
    return s;
  };
  g.add(at(seat(), -6.8, 0, 6, Math.PI / 2), at(seat(), -6.8, 0, 9.4, Math.PI / 2), at(seat(), 5.6, 0, 8.2, -Math.PI / 2));
  const plant = (s) => G(M(lathe([[0.001, 0], [0.26, 0], [0.32, 0.5], [0.001, 0.5]], 20), paint('#e9e4d8')), ...[0, 1, 2, 3, 4, 5, 6].map((i) => M(new THREE.SphereGeometry(0.22 * s, 10, 8), matte(['#4f7a3e', '#3f6a34', '#5f8a48'][i % 3], 0.8), { at: [Math.cos(i * 2.1) * 0.2, 0.7 + (i % 3) * 0.22, Math.sin(i * 2.1) * 0.2] })));
  g.add(at(plant(1.2), -2.2, 0, 11.6), at(plant(1.0), 2.4, 0, 11.8), at(plant(1.1), -7.6, 0, 2.6), at(plant(1.0), 7.8, 0, 3.2));
  const clock = F.wallClock(0.45);
  g.add(at(clock, 4.6, 4.4, ZW - 0.3, Math.PI));
  g.add(at(F.wasteBasket({ color: '#3f5a4c' }), -1.6, 0, -0.9), at(F.wasteBasket({ color: '#c44140', seed: 2 }), 6.2, 0, 4.6));
  const gateSign = M(new THREE.PlaneGeometry(2.6, 0.7), mapped(signTex(['GATES 1-12  >'], { w: 768, h: 200, bg: '#f2b83a', fg: '#1c1b22', border: null }), 0.5), { at: [3.6, 4.6, 6.0], rot: [0, Math.PI, 0], cast: false });
  g.add(gateSign);
  // dressing suitcases on the floor
  for (const [x, z, c, ry] of [[-1.7, 4.8, '#3f5488', 0.3], [1.7, 2.6, '#c44140', -0.2], [-1.6, 7.6, '#f2b83a', 0.5], [6.5, 1.8, '#2f7d6a', 0.2]]) g.add(at(F.suitcase({ color: c, tag: 'NEW YORK' }), x, 0.0, z, ry));

  // ---- the queue ----
  const cast = makeCast(g);
  const PEOPLE = [
    { costume: { kind: 'plain', color: '#3f8a5a' }, hair: 'side', hairColor: '#5b3a26' }, // the hero, at the front
    { costume: { kind: 'dress', color: '#c44140', cardigan: '#f2b83a' }, hair: 'bun', hairColor: '#2b2420' },
    { costume: { kind: 'suit', jacket: '#6a5a4a', tie: '#1981a0' }, hair: 'short', glasses: true, moustache: true },
    { costume: { kind: 'plain', color: '#1981a0' }, hat: 'cap', hatOpt: { color: '#c44140' }, hairColor: '#7a4a2a' },
    { costume: { kind: 'dress', color: '#3f5488', cardigan: '#e9e4d8' }, hair: 'side', hairColor: '#a0602a' },
  ];
  const SPOTS = [[0, 0.2], [-0.6, 1.5], [0.45, 2.7], [-0.5, 4.0], [0.4, 5.3]];
  const roles = PEOPLE.map((p, i) => cast.add('q' + i, makeStickman(p), { at: [SPOTS[i][0], 0, SPOTS[i][1]], yaw: Math.PI + (i ? 0.25 * (i % 2 ? 1 : -1) : 0.15), face: i ? 'calm' : 'happy' }));
  // everyone behind the hero holds a boxed vacuum against the chest
  const boxes = [];
  roles.forEach((r, i) => {
    if (!i) return;
    const b = vacuumBox({ seed: i, inked: true, w: 0.34, h: 0.62, d: 0.26 });
    g.add(b);
    const yaw = r.root0.yaw;
    b.position.set(r.root0.x + Math.sin(yaw) * 0.3, 0.62, r.root0.z + Math.cos(yaw) * 0.3);
    b.rotation.y = yaw;
    boxes.push(b);
    r.at(-1).carry({ hand: 'L', carry: [0.4, -0.5, 0.45] }).carry({ hand: 'R', carry: [0.4, -0.5, 0.45] });
    r.at(0.3 + i * 0.35).lookAt(i % 2 ? roles[0] : [0.5, 3.8, 4.5], { dur: 2.2 });
  });
  // the hero: his box rides on a trolley beside him, he holds up the tickets on "fly"
  const hero = roles[0];
  const tr = trolley();
  at(tr, 0.75, 0, 0.55, Math.PI + 0.1);
  g.add(tr);
  const heroBox = vacuumBox({ seed: 7, inked: true });
  at(heroBox, 0.75, 0.2, 0.6, Math.PI + 0.25);
  g.add(heroBox, at(F.suitcase({ color: '#8a5a34', tag: 'NEW YORK' }), 0.72, 0.2, 0.95, Math.PI / 2 + 0.1));
  const tk = ticketPair({ s: 1.3 });
  g.add(tk);
  hero.at(-1).hold(tk, { hand: 'R', carry: [0.4, -0.42, 0.5], grip: { pos: [0, 0.06, 0.03], rot: [0, 0, 0] } });
  hero.at(-1).reach([0.62, 1.1, 0.05], { hand: 'L' });
  hero.at(W.fly - 0.3).carry({ hand: 'R', carry: [0.95, 0.5, 0.3] }).face('happy');
  hero.at(W.fly - 0.2).says(1.0);
  hero.at(0.2).lookAt([-0.4, 1.6, -4], { dur: 10 });

  const stars = glint([{ at: [0.8, 1.06, 0.3], size: 0.35, t0: 0.6 }, { at: [-1.05, 0.98, -0.5], size: 0.3, t0: 2.4 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    { name: 'airport: they queue with vacuum cleaners, he holds up the tickets', from: CUT.s1, to: CUT.s2, in: 'cut', mood: HALL, shadow: 14,
      T: [CUT.s1, W.vacuum + 0.2, W.fly + 0.1, CUT.s2],
      pos: [[0.35, 1.25, -1.9], [0.3, 1.4, -3.0], [-0.2, 1.6, -4.6], [-0.6, 1.75, -5.4]],
      look: [[0.75, 0.95, 0.6], [0.5, 1.1, 0.9], [0.15, 1.35, 1.6], [0.1, 1.55, 2.6]],
      fov: [34, 34, 34, 34], focusOn: [0.2, 1.3, 0.3], K: 60, band: 0.05 },
  ];
  const labels = [
    ['FREE FLIGHTS', { at: [-0.45, 2.25, 0.05], from: W.fly, to: CUT.s2 - 0.05, size: 0.05, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
