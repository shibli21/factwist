// 003 place: OTIS'S WORKSHOP in Yonkers, 1853. A plank-walled shop open to the camera, with a model of the safety
// hoist on the bench, the ledger of orders on a stand, wagon springs against the wall, a stove, an anvil.
//   shot 4 (13.5 to 22.2), ONE flight: Otis works on the brake, the sign says Yonkers, the ledger is nearly empty,
//   the factory owner walks in, laughs, and says that when a rope breaks everything falls.
// Local space: floor y = 0, back wall z = -3.5, left wall x = -4.2, the door in the right wall; the camera side is +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, copper, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, crate, drum, ladder, pebbles, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { smoke, puffs, sparks, glint } from '@kit/toy/fx.js';
import { wood, OAK, WALNUT, PINE, typedTex, paperStack, sheet, card, lightShaft } from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeTower, makePlatform, makeRope, CH, TOOTH_P, NAVY, RED } from '../hoist.js';
import timing from '../timing.json';

const { W, CUT } = timing;

export const SHOP = {
  ...MOOD.ROOM, sunDir: dir(28, 40), sun: '#ffd7a0', sunI: 3.2,
  top: '#9a8068', hor: '#ecd2a8', gnd: '#5c4636', glow: 1.2, disc: 0, envI: 0.8,
  haze: '#d2b08a', hazeD: 0.012, charTint: '#fff2dc', charShadow: [0.74, 0.68, 0.7], bloom: 0.55, exposure: 1.0, sat: 1.1,
};

// a wagon spring leaning on the wall: leaves stacked and bowed
function wagonSpring(L = 1.4) {
  const g = new THREE.Group(), m = metal2();
  for (let i = 0; i < 4; i++) {
    const l = L * (1 - i * 0.18), pts = [];
    for (let k = 0; k <= 10; k++) { const x = (k / 10 - 0.5) * l; pts.push(new THREE.Vector3(x, 0.18 * (1 - (2 * x / L) ** 2) - i * 0.035, 0)); }
    g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.018, 6), m, { scale: [1, 1, 3] }));
  }
  g.add(M(rbox(0.12, 0.16, 0.12, 0.02), brass(0.2), { at: [0, 0.1, 0] }));
  return g;
}
const metal2 = () => steel(0.3);
function anvil() {
  const g = new THREE.Group(), m = iron(0.35);
  g.add(M(cyl(0.22, 0.6, 12, 0.28), matte('#6a4a32', 0.85), { at: [0, 0.3, 0] }));
  g.add(M(rbox(0.5, 0.18, 0.22, 0.03), m, { at: [0, 0.69, 0] }), M(rbox(0.3, 0.12, 0.16, 0.02), m, { at: [0, 0.56, 0] }));
  g.add(M(new THREE.ConeGeometry(0.09, 0.3, 10), m, { at: [0.38, 0.72, 0], rot: [0, 0, -Math.PI / 2] }));
  return g;
}
function stove() {
  const g = new THREE.Group(), m = iron(0.4);
  g.add(M(lathe([[0, 0], [0.32, 0], [0.36, 0.1], [0.36, 0.8], [0.3, 0.9], [0, 0.9]], 24), m, { at: [0, 0.12, 0] }));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; g.add(M(cyl(0.03, 0.15, 6), m, { at: [Math.cos(a) * 0.25, 0.06, Math.sin(a) * 0.25] })); }
  g.add(M(new THREE.CircleGeometry(0.12, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8a3a').multiplyScalar(2.2) }), { at: [0, 0.45, 0.365], cast: false }));
  g.add(M(cyl(0.07, 2.6, 10), m, { at: [0, 2.3, 0] }), M(new THREE.TorusGeometry(0.075, 0.015, 6, 14), brass(0.25), { at: [0, 1.3, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
function lathe2() {
  const g = new THREE.Group();
  g.add(M(rbox(1.6, 0.12, 0.3, 0.02), iron(0.4), { at: [0, 0.9, 0] }));
  for (const x of [-0.7, 0.7]) g.add(M(rbox(0.12, 0.9, 0.3, 0.02), paint('#2f5d50'), { at: [x, 0.45, 0] }));
  g.add(M(rbox(0.3, 0.3, 0.26, 0.03), paint('#2f5d50'), { at: [-0.6, 1.1, 0] }), M(rbox(0.2, 0.22, 0.22, 0.03), paint('#2f5d50'), { at: [0.55, 1.07, 0] }));
  g.add(M(cyl(0.05, 0.9, 12), matte('#b48a58', 0.7), { at: [0, 1.12, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(new THREE.TorusGeometry(0.35, 0.04, 8, 24), paint(RED), { at: [-0.85, 0.9, 0], rot: [0, Math.PI / 2, 0] }));
  return g;
}
function lectern(ledgerTex) {
  const g = new THREE.Group(), w = wood(WALNUT, 3);
  g.add(M(rbox(0.5, 0.06, 0.4, 0.02), w, { at: [0, 0.03, 0] }), M(rbox(0.1, 1.05, 0.1, 0.02), w, { at: [0, 0.55, 0] }));
  const top = new THREE.Group();
  top.position.set(0, 1.12, 0);
  top.rotation.x = 0.45;
  g.add(top);
  top.add(M(rbox(0.66, 0.05, 0.46, 0.02), w));
  top.add(M(new THREE.PlaneGeometry(0.62, 0.42), matte('#ffffff', 0.85, { map: ledgerTex }), { at: [0, 0.03, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  top.add(M(rbox(0.02, 0.03, 0.44, 0.005), matte('#7a2a2a', 0.6), { at: [0, 0.035, 0] }));
  g.userData.page = top;
  return g;
}

export function buildWorkshop() {
  const g = new THREE.Group(), timed = [], r = rng(14);
  const cast = makeCast(g);
  // floor, walls, rafters
  g.add(M(new THREE.PlaneGeometry(14, 12), mapped(plankTex('#8a6a46', 6, 10, [4, 3]), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.5], cast: false }));
  const wallMat = mapped(plankTex('#9a7a52', 7, 9, [3, 1]), 0.85);
  g.add(M(rbox(9, 4.2, 0.2, 0.02), wallMat, { at: [0, 2.1, -3.6] }));
  g.add(M(rbox(0.2, 4.2, 7, 0.02), wallMat, { at: [-4.3, 2.1, -0.1] }));
  // the right wall with a doorway (x = 3.6, the door stands open)
  g.add(M(rbox(0.2, 4.2, 2.0, 0.02), wallMat, { at: [3.8, 2.1, -2.6] }), M(rbox(0.2, 1.8, 1.2, 0.02), wallMat, { at: [3.8, 3.3, -1.0] }), M(rbox(0.2, 4.2, 2.6, 0.02), wallMat, { at: [3.8, 2.1, 1.2] }));
  g.add(M(rbox(0.06, 2.3, 1.1, 0.02), wood('#6a3c24', 5), { at: [4.25, 1.15, -0.05], rot: [0, -1.1, 0] }));
  for (let x = -4; x <= 4; x += 1.6) g.add(M(rbox(0.16, 0.22, 7.2, 0.02), matte('#6a4a32', 0.85), { at: [x, 4.1, -0.1] }));
  // windows in the back wall: bright panes with a sash, and sunlight through them
  for (const wx of [-2.6, 2.0]) {
    g.add(M(new THREE.PlaneGeometry(1.2, 1.3), new THREE.MeshBasicMaterial({ color: '#f8e8c8' }), { at: [wx, 2.4, -3.49], cast: false }));
    for (const [a, b, c2, d] of [[0, 1.75, 1.3, 0.08], [0, 3.05, 1.3, 0.08], [-0.62, 2.4, 0.08, 1.4], [0.62, 2.4, 0.08, 1.4], [0, 2.4, 0.05, 1.3], [0, 2.4, 1.2, 0.05]]) g.add(M(rbox(c2, d, 0.08, 0.01), paint('#e9dcb8'), { at: [wx + a, b, -3.44] }));
  }
  // the sign over the bench
  g.add(M(rbox(3.0, 0.8, 0.08, 0.02), mapped(signTex(['E. G. OTIS', { t: 'SAFETY HOISTS · YONKERS N.Y.', size: 0.5 }], { w: 1024, h: 272, bg: NAVY, fg: '#f6d37a', border: '#f2b24a' }), 0.5, { roughness: 0.4 }), { at: [-0.5, 2.75, -3.45] }));
  // the bench in the middle of the shop, with the model hoist, a vise and tools
  const bench = new THREE.Group();
  at(bench, -1.0, 0, -1.45);
  g.add(bench);
  bench.add(M(rbox(2.6, 0.12, 0.95, 0.02), wood(OAK, 4), { at: [0, 0.88, 0] }));
  for (const x of [-1.15, 1.15]) for (const z of [-0.38, 0.38]) bench.add(M(rbox(0.1, 0.82, 0.1, 0.01), wood(OAK, 4), { at: [x, 0.41, z] }));
  bench.add(M(rbox(2.3, 0.05, 0.8, 0.01), wood(OAK, 4), { at: [0, 0.25, 0] }));
  bench.add(M(rbox(0.2, 0.18, 0.16, 0.02), iron(0.4), { at: [1.05, 1.03, 0.36] }), M(cyl(0.015, 0.36, 8), steel(0.3), { at: [1.05, 1.03, 0.5], rot: [0, 0, Math.PI / 2] }));
  // the model: a fifth-size tower and platform with its spring
  const mledges = [];
  for (let y = 0.8; y < 5.6; y += TOOTH_P) mledges.push(+y.toFixed(3));
  const model = new THREE.Group();
  at(model, -0.4, 0.94, 0, Math.PI + 0.35);
  model.scale.setScalar(0.2);
  bench.add(model);
  model.add(makeTower({ ledges: mledges, top: 6, sign: false }).g);
  const mplat = makePlatform();
  mplat.g.position.y = 1.6;
  model.add(mplat.g);
  const mrope = makeRope(10, 0.04);
  model.add(mrope.g);
  mrope.set([mplat.ropeEye(1).map((v, i) => (i === 1 ? v + 1.6 : v)), [0, 6.0, 0]], { smooth: false });
  // tools on the bench and the wall
  const hammer = G(M(cyl(0.014, 0.3, 8), matte('#a8794a', 0.8), { at: [0, 0.1, 0] }), M(rbox(0.12, 0.05, 0.05, 0.01), steel(0.3), { at: [0, 0.26, 0] }));
  g.add(hammer);
  for (let i = 0; i < 6; i++) bench.add(M(rbox(0.04 + r() * 0.03, 0.02, 0.22, 0.005), r() < 0.5 ? steel(0.3) : brass(0.25), { at: [0.3 + i * 0.12, 0.95, 0.25], rot: [0, r() * 0.6, 0] }));
  bench.add(at(wagonSpring(0.9), 0.75, 0.95, -0.15, 0.2));
  const board = M(rbox(2.4, 1.0, 0.04, 0.01), matte('#7a5a3a', 0.8), { at: [-2.7, 1.9, -3.46] });
  g.add(board);
  for (let i = 0; i < 7; i++) g.add(M(rbox(0.05, 0.3 + r() * 0.25, 0.03, 0.005), r() < 0.5 ? steel(0.3) : matte('#a8794a', 0.8), { at: [-3.6 + i * 0.3, 1.9, -3.42], rot: [0, 0, (r() - 0.5) * 0.3] }));
  // the ledger of orders on its stand: a near-empty page
  const ledger = canvasTex(512, 360, (c, w, h) => {
    c.fillStyle = '#f3ecd6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(80,100,140,0.35)'; c.lineWidth = 2;
    for (let y = 70; y < h; y += 26) { c.beginPath(); c.moveTo(16, y); c.lineTo(w - 16, y); c.stroke(); }
    c.strokeStyle = 'rgba(170,40,40,0.6)'; c.beginPath(); c.moveTo(w / 2, 10); c.lineTo(w / 2, h - 10); c.stroke();
    c.fillStyle = '#2a2430'; c.font = '800 34px Poppins, "Arial Black", sans-serif'; c.fillText('ORDERS', 40, 52); c.fillText('1853', w / 2 + 40, 52);
    c.font = '26px "Segoe Print", "Comic Sans MS", cursive';
    c.fillText('1 hoist', 40, 92); c.fillText('1 hoist', 40, 118); c.fillText('1 hoist', 40, 144);
  });
  const lect = lectern(ledger);
  at(lect, 1.15, 0, -2.25, -0.25);
  g.add(lect);
  // dressing round the walls
  const dress = [
    [stove(), -3.5, 0, -2.7, 0], [anvil(), 3.0, 0, -2.75, 0.4], [lathe2(), -3.2, 0, -0.4, Math.PI / 2], [wagonSpring(1.5), -3.85, 0.12, -1.6, 1.4],
    [crate(0.7, 3), -3.6, 0, 1.4, 0.2], [crate(0.55, 4), -3.55, 0.7, 1.4, -0.3], [drum('#7a5a3a', 0.85, 0.3), 3.2, 0, 0.9, 0], [ladder(3.0), -4.05, 0, 0.6, Math.PI / 2],
  ];
  for (const [o, x, y, z, ry] of dress) g.add(at(o, x, y, z, ry));
  // a second wagon spring standing on its end by the wall
  const ws2 = wagonSpring(1.3);
  ws2.rotation.set(0, 0.3, Math.PI / 2 - 0.15);
  ws2.position.set(-2.4, 0.65, -3.3);
  g.add(ws2);
  // lumber stack and chains on the wall
  for (let i = 0; i < 6; i++) g.add(M(rbox(2.4, 0.1, 0.2, 0.01), wood(PINE, 6 + i), { at: [0.6, 0.06 + Math.floor(i / 3) * 0.1, 1.9 + (i % 3) * 0.22] }));
  for (let i = 0; i < 9; i++) g.add(M(new THREE.TorusGeometry(0.05, 0.012, 6, 12), iron(0.4), { at: [3.6, 3.0 - i * 0.085, -1.9], rot: [0, i % 2 ? Math.PI / 2 : 0, 0] }));
  g.add(M(new THREE.SphereGeometry(0.1, 10, 8), glow('#ffd89a', 2.6), { at: [-2.6, 3.0, -1.0], cast: false }), M(cyl(0.008, 1.0, 6), iron(0.4), { at: [-2.6, 3.6, -1.0] }));
  g.add(pebbles([-3.5, -3.2, 3.5, 2.5], 500, 9, ['#c9a874', '#b9935e', '#8a6a46', '#d8bc8a']));
  g.add(lightShaft({ from: [-3.2, -2.0, 1.8, 3.0], dirn: [0.6, -1.0, 1.6], len: 3.6, opacity: 0.035, sheets: 4 }));

  // ---- people ----
  const OTIS = { costume: { kind: 'suit', jacket: '#2b3550', tie: '#c44140', square: '#f4efe2' }, hair: 'side', hairColor: '#3a2a20' };
  const OWNER = { costume: { kind: 'suit', jacket: '#6a3a2a', tie: '#e0b040', pin: '#f0b83a' }, hat: 'topper', hatOpt: { color: '#5a5048', band: '#1a1a1a' }, hair: 'side', hairColor: '#8a8a8a', moustache: true, glasses: true };
  const otis = cast.add('otis', makeStickman(OTIS), { at: [-0.75, 0, -2.3], yaw: 0, face: 'calm' });
  cast.attach(hammer, -10, otis.actor.sockets.handR, { pos: [0, 0, 0.02], rot: [1.25, 0, 0] });
  cast.attach(hammer, 16.75, null, { place: [-0.15, 0.96, -1.2], rot: [0, 0, Math.PI / 2] });
  const SPRING = [-1.4 + 0.02, 0.94 + (1.6 + CH + 0.4) * 0.2, -1.45];
  otis.at(CUT.s4 - 0.5).lookAt(SPRING, { dur: 3.2 });
  otis.at(CUT.s4 - 0.4).hammer(SPRING, { times: [14.0, 14.4, W.built, W.brake - 0.05], hand: 'R', lift: 0.35 });
  otis.at(16.0).lookAt([0.3, 1.7, 2.8], { dur: 0.9 }).face('smug');
  otis.at(16.85).walkTo([0.62, 0, -2.25], { speed: 1.5, yaw: 0.9 });
  otis.at(W.almost - 0.1).lookAt([1.15, 1.1, -2.2], { dur: 1.4 });
  otis.at(W.bought).face('sad').shrug(0.9, { face: 'sad' });
  const owner = cast.add('owner', makeStickman(OWNER), { at: [4.8, 0, -1.0], yaw: -1.57, face: 'smug' });
  owner.at(17.6).walkTo([2.35, 0, -1.05], { speed: 1.6, yaw: -0.75 });
  owner.at(18.4).lookAt(otis, { dur: 0.7 });
  owner.at(W.laughed - 0.05).laugh(1.0).lookAt([0.6, 1.8, 3.6], { dur: 1.0 });
  owner.at(W.when - 0.1).lookAt([0.9, 1.7, 3.2], { dur: 2.2 }).face('smug');
  owner.at(W.when).says(1.88);
  owner.at(20.2).point([-1.4, 1.6, -1.45], { hand: 'R', hold: 0.9 });
  owner.at(W.everything - 0.05).point([1.6, 0.0, 0.2], { hand: 'L', hold: 0.8 });
  otis.at(19.0).lookAt(owner, { dur: 3.2 }).face('stern');
  otis.at(21.0).handsOnHips({ dur: 1.4 });

  // ---- effects ----
  const dust = puffs(), sp = sparks();
  g.add(dust.g, sp.g);
  for (const e of cast.events()) {
    if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.18, color: '#c9b08a', life: 0.5, spread: 0.12, opacity: 0.3, seed: Math.round(e.t * 100) });
    if (e.kind === 'hit' && e.who === 'otis') sp.burst(e.t, e.pos, { count: 8, speed: 2.2, life: 0.28, streak: 0.04, dir: [0, 1, 0.6], cone: 0.6, seed: Math.round(e.t * 10) });
  }
  const stv = smoke({ at: [-3.5, 0.75, -2.35], rate: 3, life: 1.4, rise: 0.5, drift: [0.1, 0.2], size: [0.1, 0.4], color: '#cfc4bc', opacity: 0.18, seed: 2, soft: true });
  g.add(stv.g);
  const stars = glint([{ at: [-1.4, 1.62, -1.35], size: 0.35, t0: W.brake + 0.05 }, { at: [-0.4, 3.3, -3.38], size: 0.5, t0: W.yonkers + 0.1 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); sp.update(t); stv.update(t); stars.update(t); });

  const shots = [
    { name: 'workshop: the brake, Yonkers, no orders, the owner laughs', from: CUT.s4, to: CUT.s5, in: 'flash', mood: SHOP, shadow: 9,
      T: [CUT.s4, 15.2, W.yonkers, W.bought, W.laughed, 20.6, W.falls, CUT.s5],
      pos: [[1.0, 2.0, 3.6], [0.6, 1.9, 3.3], [0.3, 2.3, 3.6], [1.6, 1.9, 2.4], [1.0, 1.9, 3.8], [1.9, 1.8, 2.8], [1.7, 1.6, 2.9], [1.6, 1.55, 2.8]],
      look: [[-1.0, 1.35, -1.7], [-0.9, 1.4, -1.8], [-0.6, 2.0, -3.4], [0.75, 1.35, -2.1], [1.5, 1.25, -1.4], [2.35, 1.3, -1.05], [2.25, 1.0, -1.0], [2.2, 1.0, -1.0]],
      fov: [36, 34, 38, 34, 38, 34, 35, 35], focus: [6.0, 5.6, 7.0, 4.6, 5.6, 3.9, 3.9, 3.8], K: [90, 90, 80, 90, 80, 90, 90, 90], band: 0.05 },
  ];
  const labels = [
    ['FEW BUYERS', { at: [1.15, 1.75, -2.1], from: W.bought, to: 18.9, icon: 'x', rim: '#ff6b5a', size: 0.05 }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
