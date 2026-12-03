// 051: the sea off Barcelona, shared by the outdoor places. The glossy sea, a hazy coast with hills, a walled town
// and a hill fort (Barcelona and Montjuic, not named on screen), fishing boats with lateen sails, and gulls.
//   const sea = seaSet({ coast: [x, z], face: yaw }); g.add(sea.g); timed.push(sea.update)
// coast: where the middle of the shore is (in the place's space); face: its yaw (the shore runs along its local x).
import * as THREE from 'three';
import { paint, matte } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng } from '@kit/toy/parts.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { hullGeometry } from '@kit/toy/hull.js';
import { lateenSail } from './ships.js';

export function fishingBoat(seed = 1) {
  const h = hullGeometry({ L: 7, half: (u) => 1.1 * Math.pow(Math.sin(Math.min(1, u + 0.06) * Math.PI), 0.6), top: (u) => 0.7 + 0.3 * Math.abs(u - 0.5), keel: () => -0.5, n: 16, m: 4, fullness: 0.55 });
  const cols = ['#2f6a8a', '#c44140', '#e0ad3a', '#3f7a5a'];
  const g = G(M(h.geo, paint(cols[seed % 4], { side: THREE.DoubleSide, roughness: 0.35 })), M(h.deck, matte('#b08a5a', 0.8)));
  g.add(M(cyl(0.07, 5.5, 6), matte('#b88a52', 0.6), { at: [1.0, 3.4, 0] }));
  g.add(lateenSail([3.6, 1.4, 0.1], [-2.8, 6.4, 0.1], [-1.6, 1.0, 0.1], 0.4));
  return g;
}

// gulls: a few V-shaped birds wheeling in slow circles (pure functions of t)
function gulls(n, centre, seed) {
  const g = new THREE.Group(), r = rng(seed), birds = [];
  const wing = new THREE.BoxGeometry(0.55, 0.012, 0.12); // (thin boxes, not planes: two planes meeting at the body flicker)
  wing.translate(0.275, 0, 0);
  const mat = matte('#f2f0ec', 0.6, { side: THREE.DoubleSide });
  for (let i = 0; i < n; i++) {
    const b = new THREE.Group(), L = M(wing, mat, { cast: false }), R = M(wing, mat, { cast: false });
    R.scale.x = -1;
    R.position.y = 0.004; // (the two wings never share a plane)
    b.add(L, R, M(new THREE.SphereGeometry(0.08, 8, 6), mat, { cast: false, scale: [2.2, 1, 1] }));
    b.userData = { L, R, rad: 6 + r() * 10, h: 10 + r() * 8, w: 0.18 + r() * 0.12, a0: r() * 6.28, fl: 5 + r() * 2 };
    b.userData.floats = true;
    g.add(b);
    birds.push(b);
  }
  g.position.set(...centre);
  return {
    g,
    update(t) {
      for (const b of birds) {
        const u = b.userData, a = u.a0 + t * u.w;
        b.position.set(Math.cos(a) * u.rad, u.h + 0.6 * Math.sin(t * 0.7 + u.a0), Math.sin(a) * u.rad);
        b.rotation.y = -a;
        const f = 0.5 * Math.sin(t * u.fl + u.a0);
        u.L.rotation.x = f; u.R.rotation.x = f; u.L.rotation.z = f; u.R.rotation.z = -f;
      }
    },
  };
}

export function seaSet({ coast = [0, -700], face = 0, sea: seaOpt = {}, boats = [], birds = [0, 0, 0], seed = 1 } = {}) {
  const g = new THREE.Group(), timed = [];
  const sea = makeSea({ size: 3000, color: '#1f6f86', swell: 60, ripple: 11, chop: 0.85, patches: 0.08, ...seaOpt });
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  // the shore
  const shore = new THREE.Group();
  shore.position.set(coast[0], 0, coast[1]);
  shore.rotation.y = face;
  g.add(shore);
  const r = rng(seed + 40);
  shore.add(M(new THREE.PlaneGeometry(2600, 200), matte('#c9b48a', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.4, -90], cast: false }));
  const hillM = ['#6f7d5e', '#7a866a', '#66735a', '#8a8a72'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }));
  for (let i = 0; i < 46; i++) shore.add(M(new THREE.IcosahedronGeometry(40 + r() * 70, 1), hillM[i % 4], { at: [-1300 + i * 58 + r() * 30, -10 + r() * 20, -260 - r() * 160], scale: [1.6, 0.45 + r() * 0.35, 1], cast: false }));
  // the hill fort above the harbour (Montjuic): a green hill with a pale fort
  shore.add(M(new THREE.IcosahedronGeometry(90, 1), hillM[2], { at: [180, -18, -120], scale: [1.4, 0.75, 1], cast: false }));
  shore.add(M(rbox(40, 9, 40, 0.5), matte('#d9ccb0', 0.9), { at: [180, 48, -130], cast: false }), M(rbox(6, 14, 6, 0.3), matte('#d9ccb0', 0.9), { at: [192, 55, -118], cast: false }));
  // the walled town along the shore: pale houses with red roofs, a cathedral, a lighthouse on the mole
  const houseM = ['#efe4cc', '#e6d4b0', '#f2ead8', '#d9c4a0'].map((c) => matte(c, 0.85)), roofM = matte('#b05a3a', 0.8);
  for (let i = 0; i < 160; i++) {
    const x = -160 + r() * 300, z = -40 - r() * 90, w = 8 + r() * 10, hgt = 6 + r() * 12;
    shore.add(M(new THREE.BoxGeometry(w, hgt, w * (0.7 + r() * 0.5)), houseM[i % 4], { at: [x, hgt / 2, z], cast: false }), M(new THREE.ConeGeometry(w * 0.75, 4, 4), roofM, { at: [x, hgt + 2, z], rot: [0, Math.PI / 4, 0], cast: false }));
  }
  shore.add(M(rbox(320, 8, 4, 0.3), matte('#cbbd9e', 0.9), { at: [-10, 4, -30], cast: false }));
  shore.add(M(rbox(14, 50, 14, 0.4), matte('#e6d8b8', 0.9), { at: [-40, 25, -90], cast: false }), M(new THREE.ConeGeometry(9, 22, 4), matte('#8a7a6a', 0.8), { at: [-40, 61, -90], rot: [0, Math.PI / 4, 0], cast: false }));
  shore.add(M(rbox(120, 3, 8, 0.3), matte('#b8ad96', 0.9), { at: [60, 1.5, 30], cast: false }), M(cyl(3, 20, 12, 4), matte('#f2ede0', 0.7), { at: [118, 11, 30], cast: false }), M(cyl(3.6, 3, 12), paint('#c44140'), { at: [118, 22, 30], cast: false }));
  // fishing boats
  const fleet = boats.map(([x, z, yaw], i) => { const b = fishingBoat(i + seed); at(b, x, 0, z, yaw); b.userData.floats = true; g.add(b); return { b, x, z, yaw, i }; });
  timed.push((t) => fleet.forEach(({ b, i }) => { const k = bob(t, 20 + i, 1.2); b.position.y = k.y; b.rotation.x = k.roll; b.rotation.z = k.pitch; }));
  const gu = gulls(5, birds, seed + 3);
  g.add(gu.g);
  timed.push((t) => gu.update(t));
  return { g, sea, update: (t) => timed.forEach((f) => f(t)) };
}
