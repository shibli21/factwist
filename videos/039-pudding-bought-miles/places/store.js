// 039 place: the DISCOUNT GROCERY (no name), one flight (CUT.s3): down the aisle to David at the pudding shelf; he
// takes a cup and holds it up, barcode to us, then drops it in his cart. No price anywhere: the reveal keeps it.
// Local space: floor y = 0, the aisle runs along z (cameras at +z looking toward -z), shelves at x = -1.6 and +1.6.
import * as THREE from 'three';
import { paint, matte, mapped, steel, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, rng, TAU, FONT, sign, DAVID, CLERK, upright,
  puddingCup, cupField, caseStack, cart, shelfRun, mealBoxStanding, plant, CUP, CASE,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STORE = {
  ...MOOD.ROOM, sunDir: dir(20, 62), sun: '#fffaf0', sunI: 2.2,
  top: '#dfe6ea', hor: '#f4f2ea', gnd: '#77746e', glow: 0.5, disc: 0, envI: 1.2,
  haze: '#ecebe4', hazeD: 0.006, charTint: '#fffcf4', charShadow: [0.8, 0.8, 0.86], bloom: 0.5, exposure: 0.8, sat: 1.14,
};
const SH = 1.6, LEN = 10, Z0 = -9; // shelves from z = -9 to +1
const PUD = [-3.3, -1.3]; // the pudding section on the right-hand shelf (world z)
const DAV = [0.6, 0, -2.25];
const TAKE = [1.16, 0.978, -2.31]; // the cup he takes (its base), front row of the middle shelf

export function buildStore() {
  const fl = (o) => { o.userData.floats = true; return o; }; // hung on a wall or meant to be in the air
  const g = new THREE.Group(), timed = [];
  // floor: big glossy tiles; ceiling with long light boxes; an end wall of freezers
  const tiles = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e6e2d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#d6d0c2'; c.fillRect(0, 0, w / 2, h / 2); c.fillRect(w / 2, h / 2, w / 2, h / 2); c.strokeStyle = 'rgba(80,76,70,0.25)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [10, 16] });
  g.add(M(new THREE.PlaneGeometry(12, 20), new THREE.MeshPhysicalMaterial({ map: tiles, roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -4], cast: false }));
  g.add(M(new THREE.PlaneGeometry(12, 20), matte('#eef0ee', 0.9), { rot: [Math.PI / 2, 0, 0], at: [0, 3.6, -4], cast: false }));
  for (let z = -9; z < 4; z += 2.4) g.add(M(rbox(0.4, 0.05, 1.8, 0.01), glow('#fffbf0', 1.6), { at: [0, 3.57, z], cast: false }));
  for (const x of [-5.8, 5.8]) g.add(M(new THREE.PlaneGeometry(20, 3.6), paint('#e9e1cd', { roughness: 0.8 }), { at: [x, 1.8, -4], rot: [0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(12, 3.6), paint('#2f5d8a', { roughness: 0.7 }), { at: [0, 1.8, -12.6], cast: false }));
  g.add(M(new THREE.PlaneGeometry(4, 0.55), mapped(sign(['FROZEN FOOD'], { w: 1024, h: 140, bg: '#2f5d8a', fg: '#ffffff', border: null }), 0.6), { at: [0, 2.9, -12.58], cast: false }));
  for (let i = 0; i < 4; i++) {
    const fz = new THREE.Group();
    fz.add(M(rbox(1.4, 2.1, 0.8, 0.02), paint('#e9e6de', { roughness: 0.4 }), { at: [0, 1.05, 0] }), M(rbox(1.25, 1.7, 0.02, 0.01), glass('#cfeaf8', 0.35), { at: [0, 1.1, 0.41], cast: false }));
    fz.add(M(rbox(1.2, 0.05, 0.6, 0.01), glow('#e8f6ff', 1.2), { at: [0, 2.0, 0], cast: false }));
    for (const y of [0.5, 0.95, 1.4]) for (let k = 0; k < 4; k++) fz.add(at(mealBoxStanding(0.85), -0.45 + k * 0.3, y, 0.05));
    g.add(at(fz, -2.25 + i * 1.5, 0, -12.1));
  }
  // the two shelf runs; the right one leaves the pudding section for the cups
  const skip = (x, y) => { const z = Z0 + x; return z > PUD[0] && z < PUD[1] && y > 0.5 && y < 1.6; };
  const right = shelfRun(LEN, { levels: 5, h: 1.95, seed: 3, skip });
  at(right, SH, 0, Z0, -Math.PI / 2);
  const left = shelfRun(LEN, { levels: 5, h: 1.95, seed: 8 });
  at(left, -SH, 0, Z0 + LEN, Math.PI / 2);
  g.add(right, left);
  // the pudding: cups packed on three shelves, a big price card on each shelf edge, a sign over the section
  const ys = right.userData.levels.filter((y) => y > 0.5 && y < 1.6);
  const spots = [];
  for (const y of ys) for (let z = PUD[0] + 0.08; z < PUD[1] - 0.05; z += 0.13) for (let x = SH - 0.44; x < SH - 0.1; x += 0.13) spots.push([x, y + 0.013, z, (Math.sin(z * 17 + x * 5) * 0.4) - Math.PI / 2]);
  // leave a gap where his cup was, in the front row of the middle shelf
  const keep = spots.filter((s) => !(Math.abs(s[2] - TAKE[2]) < 0.07 && Math.abs(s[1] - (TAKE[1] - 0.0)) < 0.2 && s[0] < SH - 0.3));
  g.add(cupField(keep));
  // a plain shelf talker over the section (no price: the reveal keeps it)
  const banner = M(new THREE.PlaneGeometry(0.9, 0.5), mapped(sign(['PUDDING', { t: 'CHOCOLATE', size: 0.5 }], { w: 512, h: 284, bg: '#5a2f1c', fg: '#f6ead2', border: '#f6d36a' }), 0.5), { cast: false });
  banner.position.set(SH - 0.6, 2.25, (PUD[0] + PUD[1]) / 2);
  banner.rotation.y = -Math.PI / 2;
  g.add(fl(banner), fl(M(cyl(0.006, 0.5, 4), steel(0.3), { at: [SH - 0.6, 2.75, (PUD[0] + PUD[1]) / 2] })));
  g.add(fl(M(new THREE.PlaneGeometry(0.6, 0.2), mapped(sign(['PUDDING'], { w: 512, h: 170, bg: '#5a2f1c', fg: '#f6ead2', border: null }), 0.6), { at: [SH - 0.52, 1.72, (PUD[0] + PUD[1]) / 2], rot: [0, -Math.PI / 2, 0], cast: false })));
  // hanging aisle signs, a SALE talker, an end cap of cases, a stocking clerk far down the aisle, a mop bucket
  for (const z of [-6.5, -0.5]) {
    const s = M(rbox(1.6, 0.42, 0.03, 0.01), mapped(sign([z < -3 ? 'AISLE 5' : 'AISLE 5', { t: z < -3 ? 'BAKING  DESSERTS' : 'SNACKS  DESSERTS', size: 0.55 }], { w: 768, h: 200, bg: '#2e7d4f', fg: '#ffffff', border: '#f6d36a' }), 0.5), { at: [0, 2.85, z] });
    g.add(fl(s), fl(M(cyl(0.006, 0.7, 4), steel(0.3), { at: [-0.6, 3.25, z] })), fl(M(cyl(0.006, 0.7, 4), steel(0.3), { at: [0.6, 3.25, z] })));
  }
  g.add(fl(M(new THREE.PlaneGeometry(0.4, 0.22), mapped(sign(['SALE'], { w: 256, h: 140, bg: '#c4241f', fg: '#ffffff', border: '#ffffff' }), 0.5), { at: [-SH + 0.52, 1.42, -4.6], rot: [0, Math.PI / 2, 0], cast: false })));
  const endcap = caseStack(2, 3, 1, { seed: 31 });
  at(endcap, 0.0, 0, 1.9);
  g.add(endcap, fl(M(new THREE.PlaneGeometry(0.7, 0.3), mapped(sign(['DEAL!'], { w: 512, h: 200, bg: '#f6d36a', fg: '#c4241f', border: '#c4241f' }), 0.5), { at: [0, 1.05, 2.08], cast: false })));
  const bucket = G(M(cyl(0.2, 0.32, 18, 0.18), paint('#f0b83a'), { at: [0, 0.2, 0] }), M(cyl(0.015, 1.3, 6), matte('#b08a52'), { at: [0.05, 0.75, 0], rot: [0, 0, 0.15] }), ...[-0.13, 0.13].map((x) => M(cyl(0.04, 0.03, 10), matte('#1c1b20'), { at: [x, 0.03, 0.12], rot: [0, 0, Math.PI / 2] })));
  g.add(at(bucket, -0.9, 0, -7.4));
  g.add(at(caseStack(1, 2, 2, { seed: 32 }), 0.7, 0, -6.4, 0.1));

  // ---- the cart beside him, with a few cups in it already ----
  const ct = cart();
  at(ct, 0.08, 0, -1.68, Math.PI / 2 + 0.25);
  g.add(ct);
  const inCart = cupField([[-0.1, 0.5, 0.1], [0.04, 0.5, 0.08], [-0.05, 0.5, -0.06], [0.1, 0.5, -0.1], [-0.15, 0.5, -0.12]]);
  inCart.rotation.y = 0.25;
  ct.add(inCart);

  // ---- the people ----
  const cast = makeCast(g);
  const dav = cast.add('david', makeStickman(DAVID), { at: DAV, yaw: 0.45, face: 'happy' });
  const clerk = cast.add('clerk', makeStickman(CLERK), { at: [0.6, 0, -6.9], yaw: 1.5, face: 'calm' });
  const cup = puddingCup();
  at(cup, TAKE[0], TAKE[1], TAKE[2], -Math.PI / 2);
  g.add(cup);
  dav.at(CUT.s3 - 0.5).lookAt([-0.2, 1.7, 2.6], { dur: W.found - CUT.s3 + 0.2 }).after(W.found - CUT.s3 + 0.25).lookAt([0.7, 1.3, 0.4], { dur: 0.9 });
  dav.at(W.found - 0.05).pickUp(cup, { hand: 'L', dur: 0.36, grip: { spin: upright(dav.actor, [0, 0.03, 0.05], 0.15) }, carry: [0.32, -0.15, 0.62] });
  dav.at(W.pudding2 + 0.3).turnTo(0.15, { dur: 0.45 });
  dav.at(W.single - 0.2).carry({ hand: 'L', carry: [0.55, 0.22, 0.78] }).lookAt([0.8, 1.6, 3.0], { dur: 1.0 }).face('laugh');
  dav.at(W.barcode - 0.1).face('smug').nod(1);
  dav.at(W.so - 0.15).walkTo([0.42, 0, -2.08], { speed: 1.0, yaw: -0.6 }).lookAt(ct, { dur: 0.8 });
  dav.at(W.so + 0.35).putDown(cup, [0.14, 0.62, -1.68], { hand: 'L', dur: 0.4 }).face('happy');
  // the clerk far down the aisle, kneeling to stock a shelf
  clerk.at(-10).kneel();
  clerk.at(CUT.s3).tap([1.0, 0.5, -6.9], [CUT.s3 + 0.5, CUT.s3 + 1.2, CUT.s3 + 2.0, CUT.s3 + 2.9, CUT.s3 + 3.6], { hand: 'R' });

  const stars = glint([{ at: [TAKE[0] - 0.4, TAKE[1] + 0.25, TAKE[2]], size: 0.18, t0: W.pudding2, dur: 0.4 }, { at: () => { const p = new THREE.Vector3(); cup.getWorldPosition(p); g.worldToLocal(p); return [p.x, p.y + 0.14, p.z + 0.05]; }, size: 0.14, t0: W.barcode, dur: 0.4 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    { name: 'store: a barcode on every cup', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: STORE, shadow: 8, pace: 'push',
      T: [CUT.s3, W.found, W.barcode, CUT.s4],
      pos: [[-0.4, 1.9, 4.4], [-0.2, 1.75, 3.1], [0.05, 1.6, 2.05], [0.06, 1.6, 1.95]],
      look: [[0.6, 1.25, -2.6], [0.6, 1.3, -2.4], [0.6, 1.3, -2.0], [0.55, 1.25, -2.0]],
      fov: [32, 33, 35, 36], focus: [6.9, 5.6, 4.6, 4.5], K: 60, band: 0.06 },
  ];
  const labels = [
    ['DISCOUNT STORE', { at: [0.0, 2.6, -4.5], from: W.store, to: W.found + 0.3, size: 0.05, rim: '#f6c35a' }],
    ['BARCODE ON EVERY CUP', { at: [0.45, 2.05, -2.0], from: W.barcode, to: CUT.s4 - 0.05, size: 0.042, icon: 'tick', rim: '#49d67c' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}
