// 041 place: the CABIN, at night (flight 3, CUT.s3). The crew round a table with a hand-drawn chart of the harbour:
// Smalls shows the plan (the families aboard, past the forts, out to the Union fleet), a crewman asks his two questions,
// Smalls traces the channel, and the guns on both sides light up on the chart. One flight round the table.
// The room's open side is +z (the camera's side). Table top centre is the origin of the chart.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, glow, canvasTex, glass } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, band, crate, plankTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { sideChair, wallClock, pendant, rug, coatStand, CHALK } from '@kit/toy/furniture.js';
import { makeCast } from '@kit/actor';
import { actor, SMALLS, CREW, lantern } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;

const LAMP = { ...MOOD.ROOM, sunDir: dir(20, 58), sun: '#ffd9a6', sunI: 1.5, envI: 0.8, hor: '#b88a60', top: '#5a4030', haze: '#7a5a40', hazeD: 0.003, exposure: 1.12, bloom: 0.75 };
const TH = 0.62; // table height
const CW = 1.0, CD = 0.63; // chart size on the table
// chart pixels (1024 x 640) -> table space (x, z); the chart's top edge is the far side (-z)
const cp = (px, py) => [(px / 1024 - 0.5) * CW, TH + 0.012, (py / 640 - 0.5) * CD];
const P = { wharf: [235, 250], pinckney: [380, 255], johnson: [520, 445], moultrie: [690, 230], sumter: [640, 345], fleet: [[905, 410], [965, 315], [880, 525]] };
const ROUTE = [P.wharf, [330, 300], [470, 330], P.sumter, [770, 380], P.fleet[0]];

function chartTex() {
  return canvasTex(1024, 640, (c, w, h) => {
    const r = rng(9);
    c.fillStyle = '#d9e6e2'; c.fillRect(0, 0, w, h); // paper sea
    c.strokeStyle = 'rgba(70,110,130,0.25)'; c.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 6, x + 20, y); c.stroke(); }
    const land = (pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = '#e8d8ac'; c.fill(); c.strokeStyle = '#7a6040'; c.lineWidth = 4; c.stroke(); };
    land([[0, 0], [300, 0], [290, 120], [260, 200], [215, 270], [160, 300], [80, 290], [0, 330]]); // Charleston
    land([[0, 470], [180, 420], [330, 440], [470, 470], [560, 520], [600, 640], [0, 640]]); // James Island
    land([[520, 0], [1024, 0], [1024, 140], [840, 190], [700, 215], [600, 160]]); // the north shore
    land([[640, 640], [690, 520], [760, 470], [800, 500], [760, 640]]); // Morris Island
    // channel (dotted), the city's wharves, compass rose, words
    c.setLineDash([10, 12]); c.strokeStyle = 'rgba(60,90,120,0.6)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(250, 270); c.quadraticCurveTo(470, 350, 640, 350); c.quadraticCurveTo(820, 380, 1010, 420); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#7a6040'; for (let i = 0; i < 6; i++) c.fillRect(200 + i * 8, 255 + i * 6, 22, 5);
    c.save(); c.translate(130, 560); c.strokeStyle = '#7a3a2c'; c.lineWidth = 4;
    for (let k = 0; k < 8; k++) { c.rotate(Math.PI / 4); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, k % 2 ? -30 : -52); c.stroke(); }
    c.restore();
    c.fillStyle = '#4a3a2c'; c.font = `bold 30px ${CHALK}`;
    c.fillText('CHARLESTON', 30, 120);
    c.fillText('ATLANTIC', 860, 600);
    c.font = `bold 22px ${CHALK}`; c.fillText('Ft Sumter', 600, 400); c.fillText('Union fleet', 860, 480);
    c.strokeStyle = '#7a6040'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
  });
}
// a tiny wooden steamer for the chart, and the fleet's blue ships
function tokenShip(hull = '#7a5236', stack = '#24232b') {
  const g = new THREE.Group();
  g.add(M(rbox(0.1, 0.022, 0.036, 0.008), paint(hull)), M(rbox(0.05, 0.02, 0.026, 0.005), paint('#efe6d2'), { at: [-0.005, 0.02, 0] }));
  for (const s of [1, -1]) g.add(M(cyl(0.005, 0.04, 8), paint(stack), { at: [-0.01, 0.045, s * 0.007] }));
  return g;
}
function tokenFort() {
  return G(M(cyl(0.032, 0.03, 5), paint('#a8503c'), { at: [0, 0.015, 0] }), M(cyl(0.024, 0.034, 5), matte('#c9a48a', 0.8), { at: [0, 0.017, 0] }));
}
const up = (p, h = 0.45) => [p[0], p[1] + h, p[2]];
const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
// a point along the route, k = 0..1 by length
const routeLen = (() => { let L = 0; const seg = []; for (let i = 1; i < ROUTE.length; i++) { const l = Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]); seg.push(l); L += l; } return { L, seg }; })();
function routeAt(k) {
  let d = Math.min(1, Math.max(0, k)) * routeLen.L;
  for (let i = 0; i < routeLen.seg.length; i++) { if (d <= routeLen.seg[i] || i === routeLen.seg.length - 1) return lerp2(ROUTE[i], ROUTE[i + 1], Math.min(1, d / routeLen.seg[i])); d -= routeLen.seg[i]; }
  return ROUTE[ROUTE.length - 1];
}

export function buildCabin() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const r = rng(4);
  // ================= the room: plank floor, walls, beams, porthole =================
  const fl = plankTex('#8a6444', 6, 8, [1, 1]); fl.repeat.set(3, 2);
  g.add(M(new THREE.PlaneGeometry(7, 6), mapped(fl, 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0.3], cast: false }));
  const wallT = plankTex('#a8784e', 8, 10, [1, 1]); wallT.repeat.set(2, 1); wallT.rotation = Math.PI / 2;
  const wallM = mapped(wallT, 0.8);
  g.add(M(rbox(7, 2.7, 0.15, 0.02), wallM, { at: [0, 1.35, -2.3] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.15, 2.7, 5.4, 0.02), wallM, { at: [s * 3.1, 1.35, 0.3] }));
  g.add(M(new THREE.PlaneGeometry(7, 6), matte('#6a4a34', 0.9), { rot: [Math.PI / 2, 0, 0], at: [0, 2.7, 0.3], cast: false }));
  for (let x = -2.8; x <= 2.8; x += 1.4) g.add(M(rbox(0.16, 0.18, 5.6, 0.02), matte('#5a3a26', 0.8), { at: [x, 2.6, 0.3] }));
  g.add(M(rbox(7, 0.12, 0.08, 0.02), matte('#5a3a26', 0.8), { at: [0, 0.06, -2.2] }), M(rbox(7, 0.1, 0.08, 0.02), matte('#5a3a26', 0.8), { at: [0, 1.0, -2.2] }));
  // porthole: brass ring, night-blue glass with a moon glint
  const port = G(M(new THREE.TorusGeometry(0.27, 0.05, 12, 32), brass(0.18)), M(new THREE.CircleGeometry(0.25, 28), glow('#3a4c8a', 0.9), { cast: false }), M(new THREE.CircleGeometry(0.03, 12), glow('#e6ecff', 2.2), { at: [0.08, 0.1, 0.005], cast: false }));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; port.add(M(new THREE.SphereGeometry(0.018, 8, 6), brass(0.2), { at: [Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.02] })); }
  at(port, 1.5, 1.65, -2.21);
  g.add(port);
  // ================= dressing =================
  // bunks on the back wall, left
  const bunk = new THREE.Group();
  for (const y of [0.35, 1.25]) {
    bunk.add(M(rbox(1.9, 0.1, 0.8, 0.02), matte('#6a4630', 0.8), { at: [0, y, 0] }), M(rbox(1.8, 0.14, 0.72, 0.06), matte('#d9ccb0', 0.95), { at: [0, y + 0.12, 0] }));
    bunk.add(M(rbox(1.0, 0.08, 0.74, 0.04), matte(y < 1 ? '#7a3b34' : '#3f5a6a', 0.95), { at: [0.35, y + 0.22, 0] }), M(rbox(0.36, 0.1, 0.5, 0.05), matte('#efe6d2', 0.95), { at: [-0.65, y + 0.24, 0] }));
  }
  for (const x of [-0.95, 0.95]) for (const z of [-0.38, 0.38]) bunk.add(M(rbox(0.07, 1.8, 0.07, 0.02), matte('#5a3a26', 0.8), { at: [x, 0.9, z] }));
  at(bunk, -1.95, 0, -1.8);
  g.add(bunk);
  // sea chest, barrels, crates, coil, stove, shelf with tins and bottles, coats on a stand, clock, papers on the wall
  const chest = G(M(rbox(0.9, 0.45, 0.5, 0.04), matte('#6a3a2a', 0.7), { at: [0, 0.225, 0] }), M(rbox(0.92, 0.1, 0.52, 0.05), matte('#5a2a20', 0.7), { at: [0, 0.48, 0] }), M(rbox(0.1, 0.12, 0.03, 0.01), brass(0.2), { at: [0, 0.38, 0.26] }));
  for (const x of [-0.3, 0.3]) chest.add(M(rbox(0.04, 0.47, 0.52, 0.005), iron(0.4), { at: [x, 0.235, 0] }));
  g.add(at(chest, -1.9, 0, -0.95, 0.1));
  const barrel = (c) => G(M(lathe([[0, 0], [0.26, 0], [0.31, 0.38], [0.26, 0.78], [0, 0.78]], 18), matte(c, 0.8)), M(band(0.29, 0.05, 0.015, 18), iron(), { at: [0, 0.17, 0] }), M(band(0.29, 0.05, 0.015, 18), iron(), { at: [0, 0.6, 0] }));
  g.add(at(barrel('#7a5236'), 2.5, 0, -1.7), at(barrel('#6a4a3a'), 2.6, 0, -1.05), at(crate(0.6, 3), 2.45, 0, 0.0, 0.2), at(crate(0.45, 5), 2.5, 0.6, -0.05, -0.2));
  g.add(M(new THREE.TorusGeometry(0.3, 0.08, 8, 20), matte('#c9b28a', 0.9), { at: [1.9, 0.08, -1.7], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.6] }));
  const stove = G(M(cyl(0.28, 0.7, 16), iron(0.45), { at: [0, 0.45, 0] }), M(cyl(0.3, 0.06, 16), iron(0.4), { at: [0, 0.83, 0] }), M(cyl(0.07, 1.9, 10), iron(0.45), { at: [0, 1.8, 0] }));
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) stove.add(M(cyl(0.03, 0.12, 6), iron(0.4), { at: [x * 0.18, 0.05, z * 0.18] }));
  stove.add(M(new THREE.CircleGeometry(0.08, 14), glow('#ff8a3a', 2), { at: [0, 0.45, 0.285], cast: false }));
  g.add(at(stove, 2.55, 0, 1.2));
  const shelf = G(M(rbox(0.25, 0.04, 1.4, 0.01), matte('#6a4630', 0.8), { at: [0, 0, 0] }), M(rbox(0.25, 0.04, 1.4, 0.01), matte('#6a4630', 0.8), { at: [0, 0.4, 0] }));
  for (let i = 0; i < 8; i++) shelf.add(M(i % 2 ? cyl(0.045, 0.16, 12) : lathe([[0, 0], [0.04, 0], [0.04, 0.14], [0.015, 0.19], [0.015, 0.24], [0, 0.24]], 12), i % 2 ? paint(['#c44140', '#2f6f73', '#e3b23a'][i % 3]) : glass(['#3f8a5a', '#7a5a2a'][i % 2], 0.7), { at: [0, i < 4 ? 0.02 + (i % 2 ? 0.08 : 0) : 0.42 + (i % 2 ? 0.08 : 0), -0.55 + (i % 4) * 0.35] }));
  at(shelf, 2.95, 1.45, -0.6);
  g.add(shelf);
  g.add(at(coatStand({ coat: '#3a4a3a', scarf: '#8a6a3a', hat: '#4a3a30' }), -2.6, 0, 0.6));
  const clock = wallClock(0.2); at(clock, 0.3, 1.95, -2.22); g.add(clock);
  const paperT = canvasTex(128, 160, (c, w, h) => { c.fillStyle = '#efe6d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a4a3a'; for (let i = 0; i < 12; i++) c.fillRect(12, 20 + i * 11, 60 + r() * 40, 3); });
  for (const [x, y, ro] of [[-0.6, 1.75, 0.05], [-0.25, 1.65, -0.08]]) g.add(M(new THREE.PlaneGeometry(0.26, 0.34), mapped(paperT, 0.8), { at: [x, y, -2.215], rot: [0, 0, ro], cast: false }));
  g.add(at(rug(2.6, 1.8, { field: '#5a3a34', border: '#2f3a4a', cream: '#c9b48a' }), 0, 0.005, 0));

  // ================= the table, the chart, the tokens, the lamp =================
  const wdM = matte('#7a5236', 0.6);
  const table = G(M(rbox(1.15, 0.05, 0.75, 0.02), wdM, { at: [0, TH - 0.025, 0] }));
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) table.add(M(rbox(0.06, TH - 0.05, 0.06, 0.01), wdM, { at: [x * 0.51, (TH - 0.05) / 2, z * 0.31] }));
  g.add(table);
  g.add(M(new THREE.PlaneGeometry(CW, CD), mapped(chartTex(), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, TH + 0.004, 0], cast: false, receive: true }));
  // weights on the corners, a pair of dividers, two cups
  for (const [x, z] of [[-0.48, -0.29], [0.48, -0.29]]) g.add(M(cyl(0.03, 0.035, 12), brass(0.2), { at: [x, TH + 0.02, z] }));
  g.add(M(rbox(0.008, 0.005, 0.16, 0.002), brass(0.15), { at: [0.05, TH + 0.012, 0.24], rot: [0, 0.4, 0] }), M(rbox(0.008, 0.005, 0.16, 0.002), brass(0.15), { at: [0.09, TH + 0.012, 0.24], rot: [0, -0.2, 0] }));
  for (const [x, z] of [[-0.42, 0.26], [0.46, 0.27]]) g.add(G(M(lathe([[0, 0], [0.04, 0], [0.045, 0.09], [0.04, 0.09], [0.035, 0.005], [0, 0.005]], 16), paint('#efe6d2', { side: THREE.DoubleSide })), M(new THREE.TorusGeometry(0.025, 0.006, 6, 12), paint('#efe6d2'), { at: [0.05, 0.05, 0], rot: [0, 0, 0] })).translateX(x).translateY(TH).translateZ(z));
  const forts = [P.pinckney, P.johnson, P.moultrie, P.sumter].map((p) => { const f = tokenFort(); f.position.set(...cp(...p)); g.add(f); return f; });
  const fleet = P.fleet.map((p, i) => { const f = tokenShip('#2b4a8a', '#1d1c22'); f.position.set(...cp(...p)); f.rotation.y = 0.2 * i; g.add(f); return f; });
  const planter = tokenShip();
  g.add(planter);
  // red rings round every gun on the chart for "both sides had guns"
  const ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff4a3a').multiplyScalar(2.2), transparent: true, opacity: 0, depthWrite: false, fog: false });
  const rings = [...forts, ...fleet].map((f) => { const m = M(new THREE.RingGeometry(0.05, 0.065, 28), ringM, { rot: [-Math.PI / 2, 0, 0], cast: false }); m.position.copy(f.position).setY(TH + 0.016); g.add(m); return m; });
  // the route, dash by dash
  const dashes = [];
  for (let i = 0; i < 22; i++) {
    const k = (i + 0.5) / 22, a = routeAt(k - 0.012), b = routeAt(k + 0.012), m = M(rbox(1, 0.003, 0.009, 0.001), matte('#b8322a', 0.6), { cast: false });
    const pa = cp(...a), pb = cp(...b);
    m.position.set((pa[0] + pb[0]) / 2, TH + 0.009, (pa[2] + pb[2]) / 2);
    m.scale.x = Math.hypot(pb[0] - pa[0], pb[2] - pa[2]);
    m.rotation.y = -Math.atan2(pb[2] - pa[2], pb[0] - pa[0]);
    g.add(m);
    dashes.push([m, k]);
  }
  const SLIDE = [W.reach - 0.1, W.fleet + 0.25]; // the token slides out to the fleet
  const tokenAt = (t) => { const k = Math.min(1, Math.max(0, (t - SLIDE[0]) / (SLIDE[1] - SLIDE[0]))), e = k * k * (3 - 2 * k); return cp(...routeAt(e)); };
  timed.push((t) => {
    const p = tokenAt(t), q = cp(...routeAt(Math.min(1, Math.max(0, (t - SLIDE[0]) / (SLIDE[1] - SLIDE[0])) + 0.03)));
    planter.position.set(p[0], p[1], p[2]);
    planter.rotation.y = -Math.atan2(q[2] - p[2], q[0] - p[0] + 1e-6);
    const drawn = Math.min(1, Math.max(0, (t - SLIDE[0] + 0.1) / (SLIDE[1] - SLIDE[0])));
    for (const [m, k] of dashes) m.visible = k <= drawn;
    const ring = Math.min(1, Math.max(0, (t - W.both) / 0.25));
    ringM.opacity = ring * (0.75 + 0.25 * Math.sin(t * 9));
    rings.forEach((m) => m.scale.setScalar(1 + 0.15 * Math.sin(t * 6)));
  });
  // a lantern hung over the table, and one on the table; warm light from both
  const hang = pendant({ drop: 0.55, r: 0.12, lit: true });
  at(hang, 0.55, 2.6, 0.35);
  g.add(hang);
  const pl = new THREE.PointLight('#ffc27a', 3.2, 7, 2);
  pl.position.set(0.55, 2.0, 0.35);
  g.add(pl);
  const lamp = lantern();
  lamp.scale.setScalar(1.6);
  at(lamp, -0.42, TH + 0.32, -0.26);
  g.add(lamp);
  const pl2 = new THREE.PointLight('#ffb060', 1.0, 3, 2);
  pl2.position.set(-0.42, TH + 0.25, -0.26);
  g.add(pl2);

  // ================= the crew =================
  const smalls = cast.add('smalls', actor(SMALLS), { at: [0.05, 0, -0.62], yaw: 0, face: 'calm' });
  const doubt = cast.add('doubter', actor(CREW[1]), { at: [0.66, 0, -0.5], yaw: -0.45, face: 'calm' });
  const c0 = cast.add('c0', actor(CREW[0]), { at: [-0.8, 0, -0.25], yaw: 1.1, face: 'calm' });
  const c3 = cast.add('c3', actor(CREW[3]), { at: [-0.5, 0, -0.98], yaw: 0.4, face: 'calm' });
  // Smalls: the plan on the chart
  smalls.at(CUT.s3 - 1).lookAt(up(cp(...P.wharf)), { dur: 2.6 });
  smalls.at(W.families - 0.3).tap(cp(...P.wharf), [W.families, W.aboard], { hand: 'R', after: 0.2 });
  smalls.at(W.reach - 0.35).reach((t) => { const p = tokenAt(t); return [p[0], p[1] + 0.03, p[2]]; }, { hand: 'R', hold: SLIDE[1] - SLIDE[0] + 0.5, in: 0.25 }).lookAt((t) => up(tokenAt(t)), { dur: 1.6 });
  smalls.at(W.free - 0.2).lookAt([0.2, 1.5, 2.5], { dur: 1.0 }).face('happy');
  smalls.at(W.free).says(0.01);
  smalls.at(W.crewman).lookAt(doubt, { dur: 3.6 }).face('calm');
  // the crewman's two questions
  doubt.at(CUT.s3).lookAt(up(cp(...P.sumter)), { dur: 4.2 });
  doubt.at(W.free - 0.2).nod(1);
  doubt.at(W.crewman - 0.1).lookAt([-0.1, 1.3, 0.7], { dur: 1.6 }).face('worried');
  doubt.at(W.asked + 0.15).says(W.what2 - W.asked - 0.2);
  doubt.at(W.recognises - 0.3).point(smalls, { hand: 'R', hold: 0.9 });
  doubt.at(W.what2 - 0.05).says(W.men - W.what2 - 0.15).lookAt(up(cp(...P.sumter), 0.6), { dur: 1.1 }).face('shock');
  doubt.at(W.shoots - 0.35).point(cp(...P.sumter), { hand: 'R', hold: 0.9 });
  doubt.at(W.men + 0.2).lookAt((t) => up(cp(...routeAt(Math.min(1, (t - W.men) / 1.6)))), { dur: 1.7 }).face('worried');
  doubt.at(W.both + 0.05).lookAt([0.2, 1.4, 2.5], { dur: 1.0 });
  // the other two listen, nod at "free", look at each other at the questions
  c0.at(CUT.s3).lookAt(up(cp(...P.wharf)), { dur: 2.2 }).after(2.3).lookAt((t) => up(tokenAt(t)), { dur: 1.6 });
  c0.at(W.free - 0.1).nod(1).face('happy');
  c0.at(W.crewman + 0.3).lookAt(doubt, { dur: 3 }).face('worried');
  c0.at(W.men).lookAt(smalls, { dur: 1.3 }).face('calm');
  c0.at(W.both + 0.1).lookAt(up(cp(...P.sumter)), { dur: 1 }).face('worried');
  c3.at(CUT.s3).lookAt(smalls, { dur: 2.2 }).after(2.4).lookAt((t) => up(tokenAt(t)), { dur: 1.4 });
  c3.at(W.free).nod(1).face('happy');
  c3.at(W.recognises).lookAt(doubt, { dur: 2.2 }).face('worried');
  c3.at(W.both + 0.2).lookAt(up(cp(...P.fleet[0])), { dur: 1 });
  // "The men knew the water": Smalls traces the channel, steady
  const TRACE = [0.2, 0.45, 0.7, 0.95].map((k) => W.knew + 0.05 + k * 1.1);
  smalls.at(W.men - 0.2).lookAt(up(cp(...P.sumter), 0.55), { dur: 1.6 }).face('calm');
  TRACE.forEach((tt, i) => smalls.at(tt - 0.25).tap(cp(...routeAt(0.15 + i * 0.25)), [tt], { hand: 'L', after: 0.08 }));
  smalls.at(W.both + 0.05).lookAt(up(cp(...P.fleet[0]), 0.55), { dur: 1.1 }).face('think');

  // ================= the flight: round the table =================
  const F3 = [CUT.s3, W.families + 0.2, W.reach, W.fleet + 0.2, W.free, W.crewman + 0.3, W.recognises, W.shoots, W.knew + 0.2, W.both, CUT.s4];
  const shots = [
    { name: 'cabin: the plan on the chart; the crewman\'s questions; both sides had guns', from: CUT.s3, to: CUT.s4, in: 'flash', mood: LAMP, shadow: 5, hazeD: 0.002,
      T: F3,
      pos: [[-0.85, 1.6, 1.85], [-0.65, 1.6, 1.8], [-0.2, 1.6, 1.75], [0.35, 1.62, 1.8], [0.2, 1.6, 2.5], [-0.05, 1.55, 2.35], [0.05, 1.5, 2.15], [0.2, 1.6, 1.95], [-0.15, 1.65, 1.95], [0.05, 2.0, 1.65], [0.05, 2.05, 1.6]],
      look: [[-0.15, 0.95, -0.25], [-0.1, 0.95, -0.25], [0.05, 0.95, -0.15], [0.25, 0.95, -0.1], [0.15, 1.15, -0.5], [0.45, 1.2, -0.45], [0.5, 1.22, -0.45], [0.45, 1.0, -0.35], [-0.05, 1.0, -0.4], [0.05, 0.85, -0.1], [0.05, 0.85, -0.1]],
      fov: [42, 42, 42, 42, 40, 36, 34, 36, 38, 44, 44], focus: [2.2, 2.1, 2.0, 2.0, 3.0, 2.95, 2.7, 2.5, 2.5, 2.1, 2.05], K: 50, band: 0.05 },
  ];
  const labels = [
    ['UNION FLEET', { at: [cp(...P.fleet[0])[0], TH + 0.16, cp(...P.fleet[0])[2] - 0.05], from: W.union, to: W.free - 0.1, size: 0.048, rim: '#7fc4f0' }],
    ['FREEDOM', { at: [0.35, TH + 1.05, -0.4], from: W.free - 0.05, to: W.crewman, size: 0.055, rim: '#f6c35a', icon: 'tick' }],
    ['GUNS ON BOTH SIDES', { at: [0.1, TH + 0.2, 0.12], from: W.both, to: CUT.s4 - 0.05, size: 0.044, rim: '#ff6b5a', icon: 'x' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
void glass; void sideChair;
