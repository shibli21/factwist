// 035 place: the ELECTRICAL SHOP (flight 3). The Hoover rep, behind the counter, lays two plane tickets on a boxed
// vacuum ("the deal"); the assistant rings up a hundred pounds on the till; the rep points at the deal poster, whose
// destination panel shows EUROPE and then flips to AMERICA.
// Local space: floor y = 0, back wall at z = -4.2, the camera stands at +z and looks toward -z. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { vacuumBox, boxStack, uprightVacuum, ticketPair, posterStand, fit, RED, NAVY, GOLDY, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;

export const SHOPLIGHT = {
  ...MOOD.ROOM, sunDir: dir(12, 58), sun: '#fff2dc', sunI: 2.2,
  top: '#cbbfa8', hor: '#efe4cc', gnd: '#6a5a4a', glow: 0.6, disc: 0, envI: 1.05,
  haze: '#e8dcc4', hazeD: 0.006, charTint: '#fff8ea', charShadow: [0.78, 0.76, 0.8], bloom: 0.5, exposure: 0.8, sat: 1.12,
};
const ZB = -4.2;

// a front-loading washing machine (another of "its products")
export function washer(seed = 1) {
  const g = new THREE.Group(), white = paint('#f4f1ea', { roughness: 0.3 });
  g.add(M(rbox(0.6, 0.85, 0.6, 0.04), white, { at: [0, 0.425, 0] }));
  g.add(M(new THREE.TorusGeometry(0.2, 0.035, 10, 32), steel(0.2), { at: [0, 0.42, 0.305] }));
  g.add(M(new THREE.CircleGeometry(0.19, 32), glass('#9fc3d4', 0.6), { at: [0, 0.42, 0.31], cast: false }));
  g.add(M(rbox(0.56, 0.12, 0.02, 0.01), matte('#d8d4cc', 0.5), { at: [0, 0.76, 0.3] }));
  g.add(M(cyl(0.04, 0.03, 16), steel(0.25), { at: [0.18, 0.76, 0.315], rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 3; i++) g.add(M(cyl(0.012, 0.01, 8), glow(i ? '#7fffb0' : '#ff7a5a', 1.4), { at: [-0.18 + i * 0.05, 0.76, 0.312], rot: [Math.PI / 2, 0, 0], cast: false }));
  return g;
}
export function priceTag(text, { w = 0.34, h = 0.2, bg = '#f2b83a', fg = '#1c1b22' } = {}) {
  const t = canvasTex(256, 150, (c, W2, H2) => { c.fillStyle = bg; c.beginPath(); c.roundRect(4, 4, W2 - 8, H2 - 8, 18); c.fill(); c.strokeStyle = fg; c.lineWidth = 6; c.stroke(); c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, text, W2 / 2, H2 / 2 + 4, W2 - 30, 86, fg); });
  return M(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5 }), { cast: false });
}
function till() {
  const g = new THREE.Group(), body = paint('#3a3d46', { roughness: 0.35 });
  g.add(M(rbox(0.5, 0.14, 0.42, 0.03), body, { at: [0, 0.07, 0] })); // drawer
  g.add(M(rbox(0.46, 0.16, 0.3, 0.04), body, { at: [0, 0.2, -0.04], rot: [0.35, 0, 0] })); // keys block
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) g.add(M(rbox(0.06, 0.02, 0.05, 0.008), paint(i === 3 ? '#e2722c' : '#efe9dc'), { at: [-0.12 + i * 0.075, 0.28 + k * 0.022, 0.08 - k * 0.06], rot: [0.35, 0, 0] }));
  g.add(M(rbox(0.3, 0.12, 0.06, 0.02), body, { at: [0, 0.38, -0.18] }));
  g.add(M(new THREE.PlaneGeometry(0.24, 0.07), glow('#7fffb0', 1.2), { at: [0, 0.39, -0.148], cast: false }));
  g.add(M(rbox(0.12, 0.04, 0.04, 0.01), brass(0.2), { at: [0, 0.03, 0.215] }));
  return g;
}

export function buildShop() {
  const g = new THREE.Group(), timed = [];
  // ---- room: checker lino, papered walls, a ceiling with tubes ----
  const lino = canvasTex(256, 256, (c, w, h) => { for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) { c.fillStyle = (i + k) % 2 ? '#e8dfc8' : '#b9483e'; c.fillRect(i * 128, k * 128, 128, 128); } c.strokeStyle = 'rgba(40,30,20,0.25)'; c.lineWidth = 2; c.strokeRect(0, 0, w, h); }, { repeat: [10, 10] });
  g.add(M(new THREE.PlaneGeometry(14, 14), new THREE.MeshPhysicalMaterial({ map: lino, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1], cast: false }));
  const paper = mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e9dcc0'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(150,90,60,0.18)'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 10, h); }, { repeat: [6, 2] }), 0.9);
  g.add(M(new THREE.PlaneGeometry(14, 4), paper, { at: [0, 2, ZB], cast: false }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(12, 4), paper, { at: [s * 5.2, 2, 1.8], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(14, 0.25), matte('#5a3a2a', 0.6), { at: [0, 0.125, ZB + 0.01], cast: false }));
  g.add(M(new THREE.PlaneGeometry(14, 12), matte('#efe9dc', 0.95), { at: [0, 4, 1.8], rot: [Math.PI / 2, 0, 0], cast: false }));
  for (const x of [-3, 0, 3]) for (const z of [-2.5, 0.5]) g.add(M(rbox(1.6, 0.06, 0.16, 0.03), glow('#fffaf0', 1.4), { at: [x, 3.95, z], cast: false }));
  // back wall: shelves of boxed vacuums, a shop sign, bunting
  const shelfM = matte('#8a5a34', 0.6);
  const sp = [];
  for (const y of [1.0, 2.0]) {
    g.add(M(rbox(7.8, 0.05, 0.5, 0.01), shelfM, { at: [-0.4, y + 0.02, ZB + 0.3] }));
    for (let i = 0; i < 18; i++) if (y > 1.5 || i % 3 !== 1) sp.push([-4.1 + i * 0.43, y + 0.045, ZB + 0.3, 0, i]);
  }
  for (let i = 0; i < 5; i++) g.add(at(washer(i + 9), -3.6 + i * 1.5, 0, ZB + 0.45));
  for (const x of [-4.3, 3.5]) g.add(M(rbox(0.06, 3.0, 0.5, 0.01), shelfM, { at: [x, 1.5, ZB + 0.3] }));
  g.add(boxStack(sp, { w: 0.38, h: 0.72, d: 0.3 }));
  g.add(M(new THREE.PlaneGeometry(4.2, 0.6), mapped(signTex(['PARADE ELECTRICAL'], { w: 1024, h: 150, bg: NAVY, fg: '#fbf6ea', border: GOLDY }), 0.5), { at: [-0.4, 3.35, ZB + 0.02], cast: false }));
  const flags = ['#c8323a', '#f2b83a', '#1981a0', '#3f8a5a', '#f4f1ea'];
  for (let i = 0; i < 26; i++) { const x = -4.8 + i * 0.4, y = 3.75 - 0.18 * Math.sin((i / 25) * Math.PI); g.add(M(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.15, 0, 0), new THREE.Vector3(0.15, 0, 0), new THREE.Vector3(0, -0.28, 0)]).setIndex([0, 2, 1]), new THREE.MeshStandardMaterial({ color: flags[i % 5], side: THREE.DoubleSide, roughness: 0.6 }), { at: [x, y, -0.8], cast: false })); }
  // the counter: glass-fronted, with the till; a vacuum box on it
  const counter = new THREE.Group();
  counter.add(M(rbox(3.0, 0.82, 0.8, 0.03), paint('#3f5488', { roughness: 0.3 }), { at: [0, 0.41, 0] }));
  counter.add(M(rbox(3.1, 0.05, 0.9, 0.015), matte('#e9e4d8', 0.35), { at: [0, 0.845, 0] }));
  counter.add(M(rbox(2.8, 0.45, 0.02, 0.01), glass('#cfe4ee', 0.3), { at: [0, 0.5, 0.41], cast: false }));
  for (let i = 0; i < 5; i++) counter.add(at(F.cup(['#c44140', '#1981a0', '#f2b83a'][i % 3]), -1.1 + i * 0.5, 0.3, 0.2));
  counter.add(at(till(), -1.4, 0.87, 0.05, 0.25));
  counter.add(at(F.paperStack({ seed: 7, w: 0.22, d: 0.3, h: 0.03 }), 1.2, 0.87, 0.15, 0.2));
  g.add(at(counter, -1.9, 0, -1.6));
  const dealBox = vacuumBox({ seed: 4 });
  g.add(at(dealBox, -1.65, 0.87, -1.5, 0.2));
  // the deal poster stands by the counter end
  const poster = posterStand({ h: 1.9, tFlip: W.then + 0.05 });
  g.add(at(poster.g, 0.75, 0, -1.9, -0.18));
  timed.push((t) => poster.update(t));
  // the display: upright machines on plinths with price tags; washers along the right wall
  const plinth = (c) => G(M(rbox(0.7, 0.3, 0.6, 0.04), paint(c), { at: [0, 0.15, 0] }), M(rbox(0.74, 0.03, 0.64, 0.01), brass(0.25), { at: [0, 0.31, 0] }));
  [[2.4, -2.6, RED, '£119.99'], [3.4, -1.4, '#3f6fb0', '£149'], [2.3, 0.2, '#2f7d6a', '£179']].forEach(([x, z, c, p], i) => {
    const d = G(plinth('#e9e4d8'), at(uprightVacuum({ body: c }), 0, 0.32, 0, 0));
    const tag = priceTag(p);
    tag.position.set(0, 0.22, 0.31);
    d.add(tag);
    g.add(at(d, x, 0, z, -0.5 - i * 0.1));
  });
  for (let i = 0; i < 4; i++) g.add(at(washer(i), 4.6, 0, -2.6 + i * 0.75, -Math.PI / 2));
  g.add(at(F.coatStand({ coat: '#5a6f8a' }), -4.6, 0, 0.4), at(F.wallClock(0.3), 2.6, 3.0, ZB + 0.02), at(F.wasteBasket({ seed: 3 }), -0.2, 0, -1.3));
  g.add(at(G(M(rbox(0.9, 1.3, 0.04, 0.02), matte('#2a2a30', 0.6), { at: [0, 0.65, 0] })), -4.9, 0, -2.2, Math.PI / 2));
  const leaflets = G(M(rbox(0.5, 1.1, 0.3, 0.03), paint('#c8323a'), { at: [0, 0.55, 0] }));
  for (let i = 0; i < 3; i++) leaflets.add(M(new THREE.PlaneGeometry(0.14, 0.2), mapped(F.typedTex({ seed: i + 20, lines: 5, w: 96, h: 128 }), 0.8), { at: [-0.15 + i * 0.15, 1.0, 0.16], rot: [-0.3, 0, 0], cast: false }));
  g.add(at(leaflets, -3.9, 0, -0.6, 0.4));

  // ---- people ----
  const cast = makeCast(g);
  const REP = { costume: { kind: 'suit', jacket: '#26365e', tie: RED }, hair: 'side', hairColor: '#7a7470', glasses: true };
  const ASSIST = { costume: { kind: 'plain', color: '#3f8a5a' }, hair: 'bun', hairColor: '#a0602a' };
  const rep = cast.add('rep', makeStickman(REP), { at: [-0.85, 0, -2.3], yaw: -0.05, face: 'smug' });
  const asst = cast.add('asst', makeStickman(ASSIST), { at: [-2.7, 0, -2.3], yaw: 0.15, face: 'happy' });
  const tk = ticketPair({ s: 1.1 });
  g.add(tk);
  rep.at(-1).hold(tk, { hand: 'R', carry: [0.45, -0.3, 0.55], grip: { pos: [0, 0.05, 0.03] } });
  rep.at(W.put - 0.1).putDown(tk, [-1.6, 1.2, -1.26], { hand: 'R', dur: 0.55, rot: [-0.22, 0, 0.05] });
  rep.at(CUT.s3).lookAt([-1.6, 1.2, -1.3], { dur: 1.6 });
  rep.at(W.deal - 0.25).lookAt([-0.4, 1.6, 5], { dur: 3.6 }).nod(2).face('smug');
  rep.at(W.two - 0.25).point([-1.6, 1.2, -1.26], { hand: 'R', hold: 0.9 });
  rep.at(W.first - 0.3).point([0.75, 1.5, -1.8], { hand: 'L', hold: 1.95 }).lookAt([0.75, 1.5, -1.8], { dur: 1.3 });
  rep.at(W.america2 - 0.1).lookAt([-0.4, 1.6, 5], { dur: 1.2 }).face('happy');
  asst.at(W.hundred - 0.45).tap([-3.25, 1.17, -1.6], [W.hundred, W.pounds, W.pounds + 0.3], { hand: 'R' });
  asst.at(W.hundred - 0.6).lookAt([-3.25, 1.15, -1.6], { dur: 1.3 }).after(1.3).lookAt([-1.6, 1.6, 5], { dur: 2.2 });
  asst.at(W.first - 0.2).lookAt([0.75, 1.5, -1.8], { dur: 2.0 });
  asst.at(W.america2).gasp(0.8);

  const stars = glint([{ at: [-1.55, 1.25, -1.22], size: 0.35, t0: W.tickets + 0.05 }, { at: [2.4, 1.2, -2.5], size: 0.3, t0: 11.2 }, { at: [0.75 + 0.6, 2.2, -1.85], size: 0.4, t0: W.america2 + 0.1 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    { name: 'shop: tickets on the deal; a hundred pounds; Europe, then America', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: SHOPLIGHT, shadow: 12,
      T: [CUT.s3, W.tickets, W.hundred, W.two, W.europe, CUT.s4],
      pos: [[-0.9, 2.0, 3.6], [-1.05, 1.95, 3.0], [-2.5, 1.95, 3.1], [-1.25, 1.95, 3.0], [0.4, 1.95, 3.4], [0.55, 1.9, 3.0]],
      look: [[-1.2, 1.25, -1.9], [-1.12, 1.25, -1.9], [-2.7, 1.2, -1.9], [-1.2, 1.25, -1.9], [0.3, 1.3, -1.9], [0.4, 1.3, -1.9]],
      fov: [34, 33, 33, 33, 34, 33], focus: [5.6, 5.0, 5.1, 5.0, 5.4, 5.0], K: 70, band: 0.05 },
  ];
  const labels = [
    ['£100 OR MORE', { at: [-2.75, 2.15, -1.5], from: W.hundred, to: W.two - 0.2, size: 0.05 }],
    ['2 RETURN FLIGHTS', { at: [-1.25, 2.35, -1.4], from: W.two, to: W.first - 0.1, size: 0.05, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
