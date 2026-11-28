// 003 place: NEW YORK, 1854. Two spots, each with its own flight:
//   STREET     (x = 0)    shot 2, 4.2 to 8.2   a street of five- and six-storey brick fronts; the camera cranes up to
//                                            the rooflines on "five or six storeys"; far off, a church spire
//   WAREHOUSE  (x = 80)   shot 3, 8.2 to 13.5  a warehouse cut open like a doll's house: a porter toils up the stairs,
//                                            two hands eye the freight hoist, its rope snaps and the loaded platform
//                                            crashes through the hatch in the floor below
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, crate, drum, pebbles, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, sparks } from '@kit/toy/fx.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { groundMax, boxGround, stairsGround } from '@kit/actor/ground.js';
import { brickFront, ironFront, cobbleTex, flagTex, handcart, streetLamp, STOREY } from '../city.js';
import { makeRope, makeSheave } from '../hoist.js';
import { makeCrowd, period } from '../crowd.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STREET_SUN = sunAt(MOOD.DAY, 35, 38);
const WARE_SUN = sunAt({ ...MOOD.GOLDEN, hazeD: 0.006, exposure: 1.25, sunI: 3.8 }, 18, 30);
const WX = 80; // the warehouse spot

// the freight platform's fall
const SNAP = W.snapped, FALL0 = 11.62, F1 = 6.4, F0 = 0.22;
const HATCH_T = FALL0 + Math.sqrt((2 * (F1 - 3.2)) / 9.8), LAND = FALL0 + Math.sqrt((2 * (F1 - F0)) / 9.8);
export function freightY(t) {
  if (t < FALL0) return F1 + (t > SNAP ? -0.05 * Math.min(1, (t - SNAP) / 0.1) : 0);
  if (t < LAND) return Math.max(F0, F1 - 0.05 - 4.9 * (t - FALL0) ** 2 * (t > HATCH_T ? 0.92 : 1));
  return F0;
}

export function buildStreet() {
  const g = new THREE.Group(), timed = [], r = rng(5);
  const cast = makeCast(g);

  // ================= STREET =================
  const st = new THREE.Group();
  g.add(st);
  st.add(M(new THREE.PlaneGeometry(160, 10), mapped(cobbleTex(), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1], cast: false }));
  for (const z of [-2.5, 5.0]) {
    st.add(M(new THREE.PlaneGeometry(160, 3), mapped(flagTex(), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.15, z], cast: false }));
    st.add(M(rbox(160, 0.16, 0.2, 0.02), matte('#8a8290', 0.8), { at: [0, 0.08, z + (z < 0 ? 1.5 : -1.5)] }));
  }
  // the row of fronts on the far side, and a few on the near side behind the camera's shoulder
  const FRONTS = [
    [8, 5, '#9a4a3a', 'DRY GOODS', '#2f5d50'], [7, 6, '#8a5040', 'HATTER', '#6a2a30'], [9, 5, '#a65a44', 'HARDWARE', '#24345c'],
    [6.5, 4, '#7d4636', 'PRINTER', '#3a4250'], [8, 6, '#94503e', 'TEA & COFFEE', '#2f5d50'], [7.5, 5, '#a04e3c', 'BOOTS', '#5a3a2e'],
    [8.5, 5, '#8a4a3a', 'SHIP CHANDLER', '#24345c'], [7, 6, '#9a5a48', 'BANK', '#3a4250'],
  ];
  let x = -30;
  FRONTS.forEach(([w, s, c, sign, shop], i) => {
    const f = brickFront({ w, storeys: s, color: c, seed: 10 + i, sign, shop, awning: i % 2 ? ['#2b4d8c', '#f0e4c4'] : ['#c44140', '#f0e4c4'] });
    at(f, x + w / 2, 0.15, -4.0);
    st.add(f);
    x += w + 0.05;
  });
  for (let i = 0; i < 4; i++) st.add(at(brickFront({ w: 8, storeys: 5, color: '#8a4a3a', seed: 30 + i, sign: ['GROCER', 'SALOON', 'TAILOR', 'BOOKS'][i] }), -14 + i * 8.1, 0.15, 6.5, Math.PI));
  // far off over the roofs: a church spire, the tallest thing in the city
  const spire = G(M(rbox(4, 22, 4, 0.05), matte('#8a7a6a', 0.9), { at: [0, 11, 0] }), M(new THREE.ConeGeometry(2.6, 18, 8), matte('#7a6a5c', 0.9), { at: [0, 31, 0] }), M(cyl(0.08, 2, 6), brass(0.3), { at: [0, 41, 0] }));
  st.add(at(spire, -10, 0, -60));
  // dressing along the pavement
  for (const lx of [-18, -6, 6, 18]) st.add(at(streetLamp(false), lx, 0.15, -1.3));
  st.add(at(handcart(2), -3.5, 0.0, 1.6, 0.3), at(drum('#7a5a3a', 0.8, 0.3), 2.5, 0.15, -2.6), at(drum('#7a5a3a', 0.8, 0.3), 3.1, 0.15, -2.9), at(crate(0.7, 4), 4.2, 0.15, -2.7, 0.3), at(crate(0.55, 5), 4.1, 0.85, -2.7, -0.2));
  for (const hx of [-9, -8.2, 9.6]) st.add(M(cyl(0.07, 1.0, 10), iron(0.4), { at: [hx, 0.65, -1.2] }), M(new THREE.SphereGeometry(0.1, 10, 8), brass(0.25), { at: [hx, 1.18, -1.2] }));
  // a pump and a horse trough
  st.add(at(G(M(cyl(0.12, 1.4, 12), paint('#2f5d50'), { at: [0, 0.85, 0] }), M(rbox(0.5, 0.12, 0.12, 0.02), paint('#2f5d50'), { at: [0.2, 1.4, 0], rot: [0, 0, 0.3] }), M(rbox(1.6, 0.5, 0.5, 0.03), matte('#8a8290', 0.7), { at: [0.9, 0.4, 0] })), 7.5, 0.15, -1.6));
  st.add(pebbles([-20, -1, 20, 3], 700, 4, ['#6a6070', '#7d7280', '#5a5060']));
  // people on the pavement
  const walkers = makeCrowd(cast, [[-6.5, -2.4, 1.57], [-5.6, -2.0, 1.57], [5.5, -2.5, -1.57], [1.0, 4.7, 1.57], [-1.2, 4.9, -1.57]], { seed: 21, prefix: 'w', y: 0.15 });
  walkers.each((w, j, i) => {
    const dirx = [1, 1, -1, 1, -1][i];
    w.at(CUT.s2 - 0.3).walkTo([w.root0.x + dirx * 5.5, 0.15, w.root0.z], { speed: 1.1 + j * 0.3 });
  });

  // ================= WAREHOUSE =================
  const wh = new THREE.Group();
  wh.position.x = WX;
  g.add(wh);
  const WW = 11, WD = 6.4, LV = [0, 3.2, 6.4], ROOF = 9.6;
  const floorMat = mapped(plankTex('#9a7a52', 8, 8, [3, 2]), 0.8);
  const brick = mapped(canvasTex(512, 512, (c, w2, h2) => {
    c.fillStyle = '#8a4a3a'; c.fillRect(0, 0, w2, h2);
    const q = rng(6), col = new THREE.Color();
    for (let y = 0, j = 0; y < h2; y += 12, j++) for (let x2 = (j % 2) * -16; x2 < w2; x2 += 32) { col.set('#9a5444').offsetHSL(0, (q() - 0.5) * 0.08, (q() - 0.5) * 0.1); c.fillStyle = '#' + col.getHexString(); c.fillRect(x2 + 1, y + 1, 30, 10); }
  }, { repeat: [4, 3] }), 0.9);
  // ground: cobbles out front, boards inside
  wh.add(M(new THREE.PlaneGeometry(40, 16), mapped(cobbleTex(9), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.01, 6], cast: false }));
  wh.add(M(rbox(WW, 0.2, WD, 0.02), floorMat, { at: [0, 0.1 - 0.2, -WD / 2] }));
  // back wall with windows (bright), side walls, and the cut edge of the walls painted cream
  const back = M(new THREE.PlaneGeometry(WW, ROOF + 0.6), brick, { at: [0, (ROOF + 0.6) / 2, -WD] });
  wh.add(back);
  for (const lv of LV) for (const wx of [-3.4, 0.2]) {
    wh.add(M(new THREE.PlaneGeometry(1.0, 1.6), new THREE.MeshBasicMaterial({ color: '#f6e6c4' }), { at: [wx, lv + 1.7, -WD + 0.02], cast: false }));
    wh.add(M(rbox(1.2, 0.12, 0.2, 0.02), matte('#e6dcc6', 0.7), { at: [wx, lv + 0.85, -WD + 0.1] }));
  }
  for (const s of [-1, 1]) wh.add(M(rbox(0.4, ROOF + 0.6, WD + 0.4, 0.02), brick, { at: [s * (WW / 2 + 0.2), (ROOF + 0.6) / 2, -WD / 2] }));
  for (const s of [-1, 1]) wh.add(M(rbox(0.42, ROOF + 0.6, 0.06, 0.01), matte('#efe3c4', 0.6), { at: [s * (WW / 2 + 0.2), (ROOF + 0.6) / 2, 0.21] }));
  wh.add(M(rbox(WW + 0.8, 0.4, WD + 0.4, 0.03), matte('#5a4a44', 0.8), { at: [0, ROOF + 0.4, -WD / 2] }));
  // the upper floors, with holes for the stairs and the hoist shaft; a hatch closes the shaft on floor 1
  const SH = { x0: 1.9, x1: 4.6, z0: -4.6, z1: -1.9 };
  // the upper floors stop short of the open front; holes for the hoist shaft and the stairs up to floor 2
  for (const li of [1, 2]) {
    const y = LV[li], slab = (x0, x1, z0, z1) => wh.add(M(rbox(x1 - x0, 0.24, z1 - z0, 0.02), floorMat, { at: [(x0 + x1) / 2, y - 0.12, (z0 + z1) / 2] }));
    if (li === 1) { slab(-WW / 2, SH.x0, -WD, -1.9); slab(-1.95, 1.0, -1.9, -0.4); }
    else { slab(-1.9, SH.x0, -WD, -1.9); slab(-WW / 2, -1.9, -4.8, -1.9); }
    slab(SH.x1, WW / 2, -WD, -1.9);
    slab(SH.x0, SH.x1, -WD, SH.z0);
    // the beam along each floor's front edge, with iron straps, and posts under it
    wh.add(M(rbox(WW, 0.32, 0.3, 0.02), matte('#6a4a32', 0.8), { at: [0, y - 0.36, -2.05] }));
    for (const bx of [-4, -1, 2, 5]) wh.add(M(rbox(0.06, 0.34, 0.32, 0.005), iron(0.4), { at: [bx, y - 0.36, -2.05] }));
    for (const px of [-5.1, 0.6]) wh.add(M(rbox(0.26, 3.2, 0.26, 0.02), matte('#7a5a3a', 0.8), { at: [px, y - 1.6, -2.05] }));
  }
  // stairs: flight 1 along the back (ground to floor 1), flight 2 in front of it (floor 1 to floor 2)
  const stepMat = matte('#a8865a', 0.8);
  const flight = (y0, x0, x1, z, n = 13) => {
    for (let i = 0; i < n; i++) {
      const k = (i + 1) / n, xs = x0 + (x1 - x0) * k;
      wh.add(M(rbox(Math.abs(x1 - x0) / n + 0.02, 0.07, 1.3, 0.01), stepMat, { at: [xs, y0 + 3.2 * k - 0.035, z] }));
      wh.add(M(rbox(0.04, 3.2 / n, 1.3, 0.005), matte('#7a5a3a', 0.8), { at: [xs - Math.sign(x1 - x0) * (Math.abs(x1 - x0) / n) / 2, y0 + 3.2 * k - 3.2 / n / 2, z] }));
    }
    const len = Math.hypot(x1 - x0, 3.2), ang = Math.atan2(3.2, x1 - x0);
    wh.add(M(rbox(len, 0.25, 0.08, 0.02), matte('#6a4a32', 0.8), { at: [(x0 + x1) / 2, y0 + 1.5, z + 0.69], rot: [0, 0, ang] }));
    wh.add(M(rbox(len, 0.05, 0.05, 0.01), matte('#5a3a28', 0.7), { at: [(x0 + x1) / 2, y0 + 2.4, z + 0.69], rot: [0, 0, ang] }));
  };
  flight(0, -5.0, -1.95, -1.15);
  flight(3.2, -1.95, -5.0, -5.55);
  // the freight hoist: two plain wooden guides, a wheel under the roof, a plank platform loaded with crates
  for (const gx of [SH.x0 + 0.1, SH.x1 - 0.1]) wh.add(M(rbox(0.16, ROOF, 0.2, 0.02), matte('#7a5a3a', 0.8), { at: [gx, ROOF / 2, (SH.z0 + SH.z1) / 2] }));
  wh.add(M(rbox(3.2, 0.3, 0.3, 0.02), matte('#6a4a32', 0.8), { at: [(SH.x0 + SH.x1) / 2, ROOF - 0.4, (SH.z0 + SH.z1) / 2] }));
  const wheel = makeSheave(0.42, { color: '#6a4a32' });
  wheel.position.set(3.25 + 0.42, ROOF - 0.15, (SH.z0 + SH.z1) / 2);
  wh.add(wheel);
  const freight = new THREE.Group();
  wh.add(freight);
  const FZ = (SH.z0 + SH.z1) / 2, FXc = (SH.x0 + SH.x1) / 2;
  freight.add(M(rbox(2.3, 0.14, 2.5, 0.02), mapped(plankTex('#9a7a52', 12, 6), 0.8), { at: [FXc, 0, FZ] }));
  for (const [cx, cz, s, sd] of [[-0.55, -0.5, 0.8, 2], [0.4, -0.55, 0.7, 3], [-0.4, 0.5, 0.75, 4], [0.55, 0.45, 0.6, 5], [-0.5, -0.45, 0.55, 6]]) {
    const cr = crate(s, sd);
    at(cr, FXc + cx, sd === 6 ? 0.87 : 0.07, FZ + cz, sd * 0.3);
    freight.add(cr);
  }
  freight.add(M(pipe([[FXc - 1.1, 0.07, FZ], [FXc, 1.4, FZ], [FXc + 1.1, 0.07, FZ]], 0.02, 6, 16), iron(0.4)));
  // the hatch on floor 1: two doors over the shaft that burst open as the platform hits them
  const hatch = [-1, 1].map((s) => {
    const d = new THREE.Group();
    d.position.set(s < 0 ? SH.x0 : SH.x1, LV[1] - 0.06, FZ);
    d.add(M(rbox((SH.x1 - SH.x0) / 2, 0.1, SH.z1 - SH.z0, 0.01), mapped(plankTex('#8a6a46', 14 + s, 4), 0.8), { at: [-s * (SH.x1 - SH.x0) / 4, 0, 0] }));
    wh.add(d);
    return d;
  });
  const shards = [];
  for (let i = 0; i < 9; i++) {
    const m = M(rbox(0.5 + r() * 0.4, 0.06, 0.12, 0.01), matte('#8a6a46', 0.8));
    wh.add(m);
    shards.push({ m, v: [(r() - 0.5) * 3, 1 + r() * 2.5, 0.5 + r() * 2], w: [(r() - 0.5) * 12, (r() - 0.5) * 12, (r() - 0.5) * 12], p: [FXc + (r() - 0.5) * 2, LV[1], FZ + (r() - 0.5) * 2] });
  }
  const ropeA = makeRope(16, 0.03), ropeB = makeRope(14, 0.03);
  wh.add(ropeA.g, ropeB.g);
  const WHEEL_L = [3.25, ROOF - 0.15, FZ], DOWN = [3.25 + 0.84, ROOF - 0.15, FZ];
  timed.push((t) => {
    const y = freightY(t);
    freight.position.y = y;
    // the rope: platform up to the wheel and down the far side to the floor (a crank on the ground floor)
    const top = [FXc + 0.0, y + 1.4, FZ];
    if (t < SNAP) {
      ropeA.set([top, [3.25, WHEEL_L[1], FZ], [3.67, ROOF + 0.27, FZ], DOWN], { smooth: false });
      ropeB.set([DOWN, [DOWN[0], 1.2, FZ]], { smooth: false });
    } else {
      const s = t - SNAP;
      // snapped at the wheel: the end tied to the platform whips and trails down with it
      const whip = Math.exp(-s * 3) * Math.sin(s * 18) * 0.4;
      ropeA.set([top, [FXc + 0.3 + whip, y + 2.4, FZ + whip * 0.5], [FXc + 0.6 - whip, Math.min(ROOF - 0.6, y + 3.4 - s * 2), FZ]], { smooth: true });
      ropeB.set([DOWN, [DOWN[0] + 0.2 * Math.min(1, s * 3), ROOF - 1.2, FZ + 0.1], [DOWN[0] + 0.1, 1.2, FZ]], { smooth: true });
    }
    wheel.userData.wheel.rotation.z = t < SNAP ? 0 : -(t - SNAP) * 4 * Math.exp(-(t - SNAP));
    const k = t < HATCH_T ? 0 : Math.min(1, (t - HATCH_T) / 0.18);
    hatch.forEach((d, i) => { d.rotation.z = (i ? 1 : -1) * k * 1.9; });
    shards.forEach((sh) => {
      const s = t - HATCH_T;
      sh.m.visible = s > 0 && s < 2.2;
      if (!sh.m.visible) return;
      const yy = Math.max(0.04, sh.p[1] + sh.v[1] * s - 4.9 * s * s);
      sh.m.position.set(sh.p[0] + sh.v[0] * s, yy, sh.p[2] + sh.v[2] * s);
      sh.m.rotation.set(sh.w[0] * Math.min(s, 0.5), sh.w[1] * Math.min(s, 0.5), sh.w[2] * Math.min(s, 0.5));
    });
  });
  // a crank on the ground floor where the rope comes down
  wh.add(M(rbox(0.6, 1.0, 0.6, 0.03), matte('#6a4a32', 0.8), { at: [DOWN[0], 0.5, FZ] }), M(cyl(0.25, 0.5, 16), matte('#8a6a46', 0.8), { at: [DOWN[0], 1.15, FZ], rot: [Math.PI / 2, 0, 0] }));
  // dressing: sacks, barrels, crates, a hand truck, chains, lanterns
  const dress = [[drum('#7a5a3a', 0.85, 0.3), -0.2, 0, -5.2], [drum('#7a5a3a', 0.85, 0.3), 0.45, 0, -5.4], [crate(0.8, 11), 5.0, 0, -5.4], [crate(0.6, 12), 4.9, 0.8, -5.4], [crate(0.7, 13), -4.6, LV[2], -1.2], [crate(0.7, 14), 0.4, LV[1], -5.2], [drum('#5a6a4a', 0.85, 0.3), -0.6, LV[1], -5.4], [crate(0.75, 15), 0.2, LV[2], -5.2], [handcart(4), -1.2, 0, -1.6]];
  for (const [o, x2, y2, z2] of dress) wh.add(at(o, x2, y2, z2, x2 * 0.2));
  for (const [sx, sy, sz] of [[-3.6, 0, -1.0], [-3.1, 0, -0.8], [-0.2, LV[1], -1.0]]) wh.add(M(new THREE.SphereGeometry(0.3, 12, 8), matte('#c9b48a', 0.95), { at: [sx, sy + 0.22, sz], scale: [1.3, 0.75, 0.9] }));
  for (const lv of LV) wh.add(M(new THREE.SphereGeometry(0.1, 10, 8), glow('#ffd89a', 2.6), { at: [-0.8, lv + 2.6, -1.2], cast: false }), M(cyl(0.01, 0.4, 6), iron(0.4), { at: [-0.8, lv + 2.85, -1.2] }));
  wh.add(M(rbox(1.6, 0.5, 0.06, 0.01), mapped(signTex(['HOIST · KEEP CLEAR'], { w: 512, h: 128, bg: '#efe3c4', fg: '#8a2a20' }), 0.6), { at: [3.25, 2.5, SH.z0 - 0.1] }));
  // people: a porter with a sack on the stairs, two hands by the hoist, one upstairs loading it
  const PORTER = { costume: { kind: 'overalls', denim: '#6b5a48', shirt: '#efe6cf', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#5a4a3c' }, hairColor: '#2b2420' };
  const porter = cast.add('porter', makeStickman(PORTER), { at: [WX - 5.0, 0, -1.15], yaw: 1.57, face: 'worried',
    // the stairs' own treads (a half step shifted: a tread is centred on its riser) and the landing on floor 1
    ground: groundMax(() => 0, stairsGround({ x0: WX - 5.0 + 0.5 * 3.05 / 13 - 0.16, z0: -1.15, x1: WX - 1.95 + 0.5 * 3.05 / 13 - 0.16, z1: -1.15, y0: 0, y1: 3.2, steps: 13, halfWidth: 0.65 }), boxGround({ x: WX - 0.2, z: -1.15, w: 3.4, d: 1.3, top: 3.22 })) });
  const sack = M(new THREE.SphereGeometry(0.28, 12, 8), matte('#c9b48a', 0.95), { scale: [1.0, 0.7, 0.8] });
  g.add(sack);
  cast.attach(sack, -10, porter.actor.sockets.handR, { pos: [0, 0.18, 0.05] });
  porter.at(-10).carry({ hand: 'R', carry: [0.15, 0.55, 0.25] });
  // up the stairs in short legs, each ending on a tread (the walk is a straight line, the stairs are not)
  {
    let w = porter.at(6.7);
    for (const n of [2, 4, 6, 8, 10, 12]) w = w.walkTo([WX - 5.0 + (3.05 * n) / 13, 3.2 * (n / 13), -1.15], { speed: 2.0 }).then;
    w.walkTo([WX - 1.6, 3.22, -1.15], { speed: 2.0 });
  }
  porter.at(W.stairs - 0.1).turnTo(0.6, { dur: 0.5 });
  porter.at(W.stairs + 0.1).lookAt([WX - 3.5, 6.4, -5.55], { dur: 1.2 }).face('sad');
  porter.at(W.stairs + 0.3).shrug(0.9, { face: 'sad' });
  porter.at(W.snapped + 0.1).lookAt([WX + 3.2, 5, -3], { dur: 2 }).face('shock');
  const hands = makeCrowd(cast, [[WX + 0.9, -0.9, 0.6, 'worker'], [WX + 0.0, -0.4, 0.9, 'worker']], { seed: 44, prefix: 'h' });
  const loader = cast.add('loader', makeStickman(period(rng(8), 'worker')), { at: [WX + 1.2, LV[2], -3.1], yaw: 1.4, face: 'calm', ground: () => LV[2] });
  hands.each((h, j, i) => {
    h.at(-1).lookAt([WX + 3.2, 6.9, FZ]);
    h.at(9.6 + j * 0.2).lookAt([WX + 1.0, 2.6, 5.8], { dur: 1.5 });
    h.at(W.nobody2 - 0.1 + j * 0.2).shakeHead(2);
    h.at(11.1).lookAt([WX + 3.2, 6.9, FZ], { dur: 1 });
    h.at(W.nobody2).face('stern');
    h.at(W.snapped + 0.05).gasp(0.5);
    h.at(11.5 + i * 0.1).runTo([WX - 1.6 - i * 0.8, 0, 0.6 + i * 0.4], { speed: 4 });
    h.at(LAND).flinch(0.8).face('shock');
    h.at(LAND + 0.2).lookAt([WX + 3.2, 0.5, FZ], { dur: 2 });
  });
  loader.at(-1).lookAt([WX + 3.2, 6.6, FZ]);
  loader.at(9.9).reach([WX + 2.1, LV[2] + 0.9, FZ + 0.45], { hand: 'R', hold: 1.5 });
  loader.at(W.snapped).gasp(1.5);
  loader.at(LAND).lookAt([WX + 3.2, 0, FZ], { dur: 2 });

  // ---- effects ----
  const dust = puffs(), sp = sparks();
  g.add(dust.g, sp.g);
  for (const e of cast.events()) if (e.kind === 'step' || e.kind === 'run') dust.burst(e.t, [e.pos[0], (e.pos[1] || 0) + 0.04, e.pos[2]], { count: 2, size: 0.2, color: '#b9ae9e', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  dust.burst(SNAP, [WX + 3.4, ROOF - 0.2, FZ], { count: 6, size: 0.18, color: '#e2c88e', life: 0.6, spread: 0.3, opacity: 0.7, seed: 3 });
  dust.burst(HATCH_T, [WX + FXc, LV[1], FZ], { count: 10, size: 0.7, color: '#b9a084', life: 1.1, spread: 1.0, opacity: 0.5, seed: 4 });
  dust.burst(LAND, [WX + FXc, 0.3, FZ], { count: 16, size: 1.3, color: '#b9a084', life: 1.6, spread: 2.0, rise: 0.5, opacity: 0.65, seed: 5 });
  dust.burst(LAND + 0.1, [WX + FXc - 1.2, 0.3, FZ + 1.4], { count: 8, size: 0.9, color: '#c2ab8e', life: 1.4, spread: 1.4, opacity: 0.5, seed: 6 });
  const chim = smoke({ at: [-12, 18.5, -9], rate: 4, life: 5, rise: 1.0, drift: [0.5, 0.1], size: [0.6, 3.0], color: ['#d8d2d6', '#b9b3bf'], opacity: 0.35, seed: 8 });
  g.add(chim.g);
  timed.push((t) => { dust.update(t); sp.update(t); chim.update(t); });

  const shots = [
    // the street: a push along the fronts toward the 1854 pill, then up and out to the rooflines (aim near the middle of the fronts)
    { name: 'street: 1854, five or six storeys', from: CUT.s2, to: CUT.s3, in: 'cut', mood: STREET_SUN, shadow: 30,
      T: [CUT.s2, W.buildings, 7.6, CUT.s3],
      pos: [[6, 1.7, 3.8], [1.5, 3.0, 4.6], [-1.0, 12.0, 4.4], [-1.0, 12.0, 4.4]],
      look: [[-6, 3.0, -3.8], [-6, 5.5, -4], [-5.5, 15.0, -4], [-5.5, 15.0, -4]],
      fov: [38, 40, 40, 40], focus: [12, 9.5, 9, 9], K: [70, 60, 60, 60], band: 0.03, pace: 'push' },
    // the warehouse, staged in depth and stacked: the porter on the stairs (near, left), the hands at the shaft, then a pull
    // back to the whole hoist, held still while the rope snaps and the platform falls through the frame
    { name: 'warehouse: stairs, the hoist, the snap, the crash', from: CUT.s3, to: CUT.s4, in: 'cut', mood: WARE_SUN, shadow: 14,
      T: [CUT.s3, W.stairs, 10.2, W.snapped - 0.15, CUT.s4],
      pos: [[WX - 0.6, 2.2, 3.7], [WX - 0.6, 4.2, 4.0], [WX + 0.7, 1.9, 4.2], [WX + 2.1, 4.4, 9.0], [WX + 2.3, 4.3, 7.8]],
      look: [[WX - 3.3, 1.7, -1.15], [WX - 1.9, 3.9, -1.2], [WX + 0.6, 1.3, -0.8], [WX + 3.1, 4.8, -3.1], [WX + 3.1, 4.8, -3.1]],
      fov: [46, 46, 40, 46, 44], focus: [5.1, 5.2, 4.6, 12.1, 10.9], K: 80, band: 0.04, pace: 'push' },
  ];

  const labels = [
    ['1854', { at: [-6, 6.5, -3.6], from: W.y1854, to: 6.3, size: 0.08 }],
    ['5 OR 6 STOREYS', { at: [-5.4, 17.2, -3.6], from: W.five, to: CUT.s3 - 0.05, size: 0.05, rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const inWare = t >= CUT.s3;
      st.visible = !inWare;
      wh.visible = inWare;
      for (const role of cast.roles) role.actor.g.visible = inWare ? role.name[0] !== 'w' : role.name[0] === 'w';
      sack.visible = inWare;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
