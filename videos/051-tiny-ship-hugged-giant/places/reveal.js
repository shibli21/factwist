// 051 place: THE REVEAL. Both hulls cut straight across, side by side on a sea that is cut too (the water's section
// glows under the cut). The cut plane is x = 0; the hulls run back toward −x. The camera looks at the cut from +x.
// The Gamo (right of frame, z < 0) is tall: her deck and her gun stand high above the water; her +z side faces Speedy.
// Speedy (left, z > 0) is low. One flight, CUT.s9..back:
//   "The Gamo was tall ... guns high": wide on both, Speedy far off (a 10 m gap)
//   "could only tilt down so far": the Gamo's gun tilts down to its stop (MAX TILT); its aim line runs down into
//      Speedy's side (FAR: HIT)
//   "Up close": Speedy slides in to a metre off; the same line now passes over her low deck (CLOSE: MISS)
//   "propped up": Speedy's gun, its front on a block, aims up into the Gamo's side (PROPPED UP)
//   "The closer he got, the safer he was": CLOSER = SAFER
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, glow, canvasTex } from '@kit/toy/mat.js';
import { M, rbox, cyl, plankTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeSea } from '@kit/toy/water.js';
import { ease, makeCast, makeStickman } from '@kit/actor';
import { carriageGun, cask, shotRack, squareSail, grating, SPAR, CANVAS, SPANISH, TARS } from '../ships.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LIGHT = sunAt({ ...MOOD.DAY, hazeD: 0.009 }, 70, 40); // a clean side light from the cut side
const SLAB = 14;
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

// a hull's cross-section, extruded back from the cut (x = 0) to x = −SLAB: a U of planking `th` thick
function hullSlab({ half, keel, deck, th = 0.24, side = '#1f2028', cut = '#d9b98a' }) {
  const s = new THREE.Shape(), N = 18;
  const outer = [], inner = [];
  for (let i = 0; i <= N; i++) {
    const v = i / N, y = deck + (keel - deck) * v, x = half * Math.pow(Math.max(0, 1 - Math.pow(v, 2.4)), 0.45);
    outer.push([x, y]);
    const yi = deck + (keel + th - deck) * v, xi = Math.max(0, (half - th) * Math.pow(Math.max(0, 1 - Math.pow(v, 2.4)), 0.45));
    inner.push([xi, yi]);
  }
  const ring = [...outer.map(([x, y]) => [-x, y]), ...outer.slice().reverse().map(([x, y]) => [x, y])];
  const ringIn = [...inner.map(([x, y]) => [-x, y]), ...inner.slice().reverse().map(([x, y]) => [x, y])];
  s.moveTo(...ring[0]);
  for (const p of ring.slice(1)) s.lineTo(...p);
  for (const p of ringIn.slice().reverse()) s.lineTo(...p);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: SLAB, bevelEnabled: false, curveSegments: 4 });
  geo.rotateY(-Math.PI / 2);
  const caps = mapped(plankTex(cut, 7, 6, [0.2, 0.2]), 0.7);
  const m = new THREE.Mesh(geo, [caps, paint(side, { roughness: 0.32 })]);
  m.castShadow = m.receiveShadow = true;
  return m;
}
// a box from x0..x1 (x0 < x1 <= 0), y0..y1, z0..z1
const block = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });

// one ship's section: hull, bands, decks, bulwarks with a port at the cut on the `face` side, cargo below
function section({ half, keel, deck, BH, sill, ptop, face, bands, wood = '#b8956a', seed = 1 }) {
  const g = new THREE.Group();
  g.add(hullSlab({ half, keel, deck }));
  for (const [y0, y1, c] of bands) for (const s of [1, -1]) {
    const hz = (y) => half * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (deck - y) / (deck - keel)), 2.4)), 0.45);
    g.add(block(-SLAB, 0.002, y0, y1, s * hz((y0 + y1) / 2) - 0.01 * s, s * (hz((y0 + y1) / 2) + 0.03), paint(c, { roughness: 0.3 })));
  }
  const deckM = mapped(plankTex(wood, 3 + seed, 10, [SLAB / 3, 1]), 0.68);
  g.add(block(-SLAB, 0, deck - 0.16, deck, -half + 0.2, half - 0.2, deckM));
  const low = keel + (deck - keel) * 0.42;
  const hzL = half * Math.pow(Math.max(0, 1 - Math.pow((deck - low) / (deck - keel), 2.4)), 0.45) - 0.25;
  g.add(block(-SLAB, 0, low - 0.14, low, -hzL, hzL, mapped(plankTex('#9a7a56', 9 + seed, 8, [SLAB / 3, 1]), 0.7)));
  // beams under the deck, a pillar, knees at the side
  for (let x = -0.6; x > -SLAB; x -= 2.2) g.add(block(x - 0.22, x, deck - 0.4, deck - 0.16, -half + 0.25, half - 0.25, matte('#6a4630', 0.7)));
  g.add(block(-2.6, -2.35, low, deck - 0.16, -0.12, 0.12, matte('#6a4630', 0.7)));
  // bulwarks: inner red, a port at the cut on the face side
  const inner = matte('#8a3a2c', 0.6), capM = paint('#1d1c24', { roughness: 0.4 }), outM = paint(bands[bands.length - 1][2], { roughness: 0.3 });
  for (const s of [1, -1]) {
    const z0 = s * (half - 0.22), z1 = s * half;
    const [za, zb] = s > 0 ? [z0, z1] : [z1, z0];
    if (s === face) {
      g.add(block(-SLAB, -1.3, deck, deck + BH, za, zb, outM), block(-1.3, 0, deck, deck + sill, za, zb, outM), block(-1.3, 0, deck + ptop, deck + BH, za, zb, outM));
    } else g.add(block(-SLAB, 0, deck, deck + BH, za, zb, outM));
    g.add(block(-SLAB, 0, deck, deck + BH - 0.05, s > 0 ? za - 0.04 : zb, s > 0 ? za : zb + 0.04, inner));
    g.add(block(-SLAB, 0, deck + BH - 0.02, deck + BH + 0.1, za - 0.03, zb + 0.03, capM));
  }
  // in the hold: casks, a shot locker; on deck behind the gun: a rack and a grating
  for (const [x, z, k] of [[-1.4, -0.9, 1], [-1.5, 0.4, 2], [-3.4, -0.3, 3], [-4.6, 0.9, 4]]) { const c = cask(0.9, seed + k); c.position.set(x, low, z * (hzL / 2)); g.add(c); }
  const gr = grating(1.6, 1.2); gr.position.set(-5.0, deck, 0); g.add(gr);
  const rack = shotRack(5);
  rack.position.set(-2.4, deck, face * (half - 0.55));
  g.add(rack);
  return { g, deck, low };
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // the sea behind the cut; its section under the cut, glowing blue
  const sea = makeSea({ size: 600, color: '#1f6f86', swell: 70, ripple: 14, chop: 0.45, rough: 0.22 });
  sea.mesh.position.set(-300, 0, 0);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const deepTex = canvasTex(4, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5fc3dc'); gr.addColorStop(0.25, '#2f8fb0'); gr.addColorStop(1, '#0f3550'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const waterFace = M(new THREE.PlaneGeometry(600, 16), new THREE.MeshBasicMaterial({ map: deepTex, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, fog: false }), { at: [0.02, -8, 0], rot: [0, Math.PI / 2, 0], cast: false });
  waterFace.renderOrder = 3;
  g.add(waterFace, M(new THREE.PlaneGeometry(600, 0.06), glow('#bff2ff', 1.6), { at: [0.03, 0.0, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(600, 600), matte('#0f3550', 1), { at: [-300, -16, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  // sand ripples and weed on the bottom of the section, a few fish
  for (let i = 0; i < 14; i++) g.add(M(new THREE.SphereGeometry(0.5 + (i % 3) * 0.3, 10, 6), matte(['#c9b48a', '#b8a27a', '#3f6a4a'][i % 3], 0.9), { at: [-1.5, -15.6, -24 + i * 3.6], scale: [1.6, 0.6, 1], cast: false }));
  for (const [y, z, k] of [[-5, 8, 1], [-7, -6, 2], [-4.2, 3, 3], [-9, 14, 4]]) { const f = M(new THREE.SphereGeometry(0.22, 10, 8), paint(['#f2c230', '#e86a3a', '#9ad0e6', '#f2c230'][k - 1]), { at: [-0.6, y, z], scale: [0.6, 0.8, 1.8], cast: false }); f.userData.floats = true; g.add(f); timed.push((t) => { f.position.z = z + Math.sin(t * 0.4 + k) * 1.5; f.position.y = y + 0.2 * Math.sin(t * 1.3 + k); }); }
  // ---- the Gamo: centred at z = −5, her +z side at z = 0 ----
  const GAMO = section({ half: 5, keel: -2.6, deck: 3.6, BH: 1.25, sill: 0.32, ptop: 0.92, face: 1, seed: 4,
    bands: [[-2.6, -0.06, '#7a4430'], [-0.06, 0.25, '#1c1b22'], [2.55, 3.6, '#e0ad3a'], [3.6, 4.85, '#e0ad3a']] });
  GAMO.g.position.z = -5;
  g.add(GAMO.g);
  const gGun = carriageGun({ len: 2.2, s: 0.82, wood: '#6a3a24' });
  gGun.position.set(-0.62, 3.6, -1.33);
  gGun.rotation.y = -Math.PI / 2;
  g.add(gGun);
  // the quoin (the wedge under the breech) is pulled right out: the stop
  const quoin = M(new THREE.BoxGeometry(0.3, 0.12, 0.5), matte('#c49a5a', 0.6));
  gGun.userData.inner.add(quoin);
  quoin.position.set(-0.35, 0.68, 0);
  const gMast = M(cyl(0.32, 24, 12, 0.18), matte(SPAR, 0.55), { at: [-4, 3.6 + 12, -5] });
  g.add(gMast, M(rbox(1.6, 0.1, 2.4, 0.03), matte('#6a4630', 0.6), { at: [-4, 3.6 + 13, -5] }));
  { const sl = squareSail(9, 11, 6, -0.6); sl.position.set(-3.6, 25, -5); g.add(sl, M(cyl(0.1, 9.6, 8).rotateX(Math.PI / 2), matte(SPAR, 0.55), { at: [-3.7, 25.05, -5] })); const s2 = squareSail(11, 12.5, 7, -0.7); s2.position.set(-3.6, 18.4, -5); g.add(s2, M(cyl(0.12, 11.6, 8).rotateX(Math.PI / 2), matte(SPAR, 0.55), { at: [-3.7, 18.45, -5] })); }
  // ---- Speedy: low; she slides in from 10 m off to 1 m off on "Up close" ----
  const SPD = section({ half: 3.1, keel: -1.7, deck: 1.45, BH: 0.95, sill: 0.34, ptop: 0.8, face: -1, seed: 1, wood: '#c9a874',
    bands: [[-1.7, -0.06, '#8a4a30'], [-0.06, 0.2, '#1c1b22'], [1.0, 1.45, '#d9a84a'], [1.45, 2.4, '#d9a84a']] });
  const spd = new THREE.Group();
  spd.add(SPD.g);
  g.add(spd);
  const sGun = carriageGun({ len: 1.6, s: 0.62, block: true });
  sGun.position.set(-0.62, 1.45, -3.1 + 1.05);
  sGun.rotation.y = Math.PI / 2; // points −z, at the Gamo
  spd.add(sGun);
  spd.add(M(cyl(0.24, 15, 12, 0.12), matte(SPAR, 0.55), { at: [-4, 1.45 + 7.5, 0] }));
  for (const [y, w0, w1, h] of [[9.4, 8.2, 9.6, 3.2], [12.8, 6.0, 8.0, 3.2]]) {
    spd.add(M(cyl(0.08, w0 + 0.4, 8).rotateX(Math.PI / 2), matte(SPAR, 0.55), { at: [-3.7, y, 0] }));
    const sl = squareSail(w0, w1, h, -0.5);
    sl.position.set(-3.6, y - 0.05, 0);
    spd.add(sl);
  }
  void CANVAS;
  // a gun crew on each: a Spanish gunner at the Gamo's gun, one of Speedy's hands kneeling by hers
  const gc = makeCast(g, { ground: (x, z) => (Math.abs(z + 5) < 4.6 && x < -0.1 ? 3.6 : -Infinity) });
  const gunner = gc.add('gunner', makeStickman(SPANISH[0]), { at: [-1.2, 3.6, -2.35], yaw: 0.35, face: 'stern' });
  gunner.at(-10).lookAt([-0.6, 4.0, 2], { dur: 0.1 });
  gunner.at(W.tilt - 0.2).reach([-0.95, 4.2, -2.0], { hand: 'R', hold: 1.3 }).face('angry');
  gunner.at(W.over).lookAt([-0.6, 3.2, 8], { dur: 0.8 }).face('shock');
  const sc = makeCast(spd, { ground: (x, z) => (Math.abs(z) < 2.8 && x < -0.1 ? 1.45 : -Infinity) });
  const hand = sc.add('hand', makeStickman(TARS[1]), { at: [-1.5, 1.45, -1.0], yaw: Math.PI - 0.5, face: 'calm' });
  hand.at(-10).lookAt([-0.6, 3.4, -6], { dur: 0.1 });
  hand.at(W.over - 0.2).lookAt([-0.6, 4.6, -1], { dur: 0.6 }).face('wide');
  hand.at(W.propped - 0.2).reach([-0.9, 1.45 + 0.6, -2.0], { hand: 'L', hold: 3.5 }).face('smug');
  const GAP_FAR = 12, GAP_NEAR = 1.0;
  const SLIDE = [W.up - 0.05, W.over - 0.1];
  const gap = (t) => GAP_FAR + (GAP_NEAR - GAP_FAR) * smooth((t - SLIDE[0]) / (SLIDE[1] - SLIDE[0]));
  // muzzle markers: tip and a point a metre further along the bore
  const mark = (gun, len) => { const a = new THREE.Object3D(), b = new THREE.Object3D(); a.position.set(len, 0, 0); b.position.set(len + 1, 0, 0); gun.userData.barrel.add(a, b); return [a, b]; };
  const gM = mark(gGun, 2.2), sM = mark(sGun, 1.6);
  // aim lines: a bright core and a soft sleeve, scaled along y from the muzzle
  const beam = (color) => {
    const grp = new THREE.Group();
    const core = M(cyl(0.045, 1, 8).translate(0, 0.5, 0), glow(color, 3.2), { cast: false });
    const sleeve = M(cyl(0.14, 1, 10).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.28, depthWrite: false, fog: false }), { cast: false });
    grp.add(core, sleeve);
    grp.userData.floats = true;
    g.add(grp);
    return grp;
  };
  const gBeam = beam('#ff6a4a'), sBeam = beam('#59e0ff');
  const hitFx = puffs();
  g.add(hitFx.g);
  const TILT = [W.tilt - 0.1, W.far - 0.15];
  const GBEAM = [W.down2 + 0.05, W.far - 0.05];
  const SBEAM = [W.fired3 - 0.1, W.fired3 + 0.3];
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
  // where the Gamo's line meets Speedy (FAR: her side) or ends past her (CLOSE: over the deck)
  const gLine = (t) => {
    g.updateMatrixWorld(true);
    gM[0].getWorldPosition(_a); gM[1].getWorldPosition(_b);
    g.worldToLocal(_a); g.worldToLocal(_b);
    _d.subVectors(_b, _a).normalize();
    const zSide = gap(t), yAt = _a.y + ((zSide - _a.z) / _d.z) * _d.y;
    const hits = yAt < 2.35;
    const len = hits ? (zSide - _a.z) / _d.z : (zSide + 6.2 + 5 - _a.z) / _d.z;
    return { from: _a.clone(), dir: _d.clone(), len, hits };
  };
  hitFx.burst(W.far, [-0.4, 2.0, GAP_FAR + 0.05], { count: 10, size: 0.7, color: '#d9b98a', life: 1.2, spread: 0.9, opacity: 0.85, seed: 3, flash: 0.8, flashColor: '#ff8a5a' });
  hitFx.burst(W.fired3 + 0.25, [-0.4, 2.3, 0.05], { count: 8, size: 0.5, color: '#d9b98a', life: 1.2, spread: 0.7, opacity: 0.8, seed: 5, flash: 0.45 });
  const place = (grp, from, dir, len) => {
    grp.position.copy(from);
    grp.quaternion.setFromUnitVectors(_Y, dir);
    grp.scale.set(1, Math.max(0.001, len), 1);
  };

  const shots = [
    { name: 'reveal: tall guns, the tilt, far and close, propped up', from: CUT.s9, to: CUT.back, in: 'cut', mood: LIGHT, shadow: 40, pace: 'push',
      T: [CUT.s9, W.side2, W.far, W.up, W.deck2, W.sides, W.was],
      pos: [[27, 3.2, 3.5], [26, 3.2, 3.4], [43, 6.5, 6.8], [42.5, 6.4, 6.7], [23, 4.6, 4.2], [12, 3.2, 2.0], [11, 3.15, 1.9]],
      look: [[-1, 6.2, -1.5], [-1, 6.0, -1.4], [-1, 9.5, 5.5], [-1, 9.3, 5.4], [-1, 4.8, 2.6], [-1, 2.8, 1.0], [-1, 2.75, 0.9]],
      fov: [46, 46, 46, 46, 44, 42, 42], focusOn: [-0.8, 4, 2], K: 14, band: 0.02 },
  ];
  const labels = [
    ['TALL', { at: [0.3, 7.5, -4.0], from: W.tall - 0.05, to: W.guns - 0.1, size: 0.05 }],
    ['GUNS HIGH', { at: [0.3, 5.6, -1.0], from: W.guns, to: W.tilt - 0.15, size: 0.05 }],
    ['MAX TILT', { at: [0.3, 5.3, -1.0], from: W.down2, to: W.far - 0.05, size: 0.05 }],
    ['FAR: HIT', { at: [0.3, 3.6, GAP_FAR + 0.6], from: W.far, to: W.close + 0.35, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['CLOSE: MISS', { at: [0.3, 5.0, 4.0], from: W.over - 0.05, to: W.little - 0.15, size: 0.055, icon: 'tick' }],
    ['PROPPED UP', { at: [0.3, 1.3, 2.6], from: W.propped, to: W.closer2 - 0.1, size: 0.045 }],
    ['CLOSER = SAFER', { at: [0.3, 4.6, 2.2], from: W.closer2, to: CUT.back - 0.02, size: 0.05, icon: 'tick' }],
  ];
  return {
    g, cast: gc, shots, labels,
    update(t) {
      spd.position.z = gap(t) + 3.1;
      // the Gamo's gun tilts down to its stop on "tilt down", a small bump against the quoin
      const k = smooth((t - TILT[0]) / (TILT[1] - TILT[0])), bump = t > TILT[1] ? 0.02 * Math.sin((t - TILT[1]) * 30) * Math.exp(-(t - TILT[1]) * 10) : 0;
      gGun.userData.elev(-0.16 * k + bump);
      quoin.position.x = -0.35 - 0.3 * k;
      const L = gLine(t);
      const grow = smooth((t - GBEAM[0]) / (GBEAM[1] - GBEAM[0]));
      gBeam.visible = t >= GBEAM[0];
      place(gBeam, L.from, L.dir, L.len * grow);
      // Speedy's line, up into the Gamo's side, once she is alongside
      g.updateMatrixWorld(true);
      sM[0].getWorldPosition(_a); sM[1].getWorldPosition(_b);
      g.worldToLocal(_a); g.worldToLocal(_b);
      _d.subVectors(_b, _a).normalize();
      const sLen = Math.max(0.01, (0.0 - _a.z) / _d.z + 0.5);
      sBeam.visible = t >= SBEAM[0];
      place(sBeam, _a, _d, sLen * smooth((t - SBEAM[0]) / (SBEAM[1] - SBEAM[0])));
      for (const f of timed) f(t);
      hitFx.update(t);
      gc.update(t); sc.update(t);
    },
  };
}
void ease;
