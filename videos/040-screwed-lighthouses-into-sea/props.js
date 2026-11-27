// 040 props: the screw-pile lighthouse (the Wyre light, 1840) and its parts; the building kit (a capstan head on the
// pile being turned, sheer legs, piles waiting on skids); the sandbank ground and its scatter; rolling waves; the stone
// tower the sand can't carry; a rowing boat; the people's looks and their held props (a walking stick, the patent, a
// hand-sized screw pile).
// The lighthouse is built in its own space: the sand at y = 0, the centre pile on the y axis, the six outer piles on a
// hexagon of radius HEX_R at the angles in PILE_ANG (x = R cos a, z = R sin a; pile 1 is the one nearest +z).
// Nothing here moves by itself: places drive it from t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, plankTex, ladder, scatter, rng } from '@kit/toy/parts.js';
import { hullSides, rod, WALNUT } from './ship.js';

export const PILE_R = 0.13, BLADE_R = 0.46, BUR = 3.2, DY = 11, HEX_R = 5;
export const PILE_ANG = [30, 90, 150, 210, 270, 330].map((d) => (d * Math.PI) / 180);
export const pileXZ = (i) => (i === 6 ? [0, 0] : [HEX_R * Math.cos(PILE_ANG[i]), HEX_R * Math.sin(PILE_ANG[i])]);
export const RED = '#c23a30', WHITE = '#f1ebdd';

// Painted wrought iron: dark, a little clear coat so the legs catch the sky.
export const ironPaint = () => paint('#3a3d48', { roughness: 0.34, metalness: 0.45, clearcoat: 0.5 });
const ironSide = () => paint('#3a3d48', { roughness: 0.34, metalness: 0.45, clearcoat: 0.5, side: THREE.DoubleSide });

// ---- the screw pile --------------------------------------------------------------------------------------------
// The broad spiral blade: one turn of a helicoid from radius r0 to r1, rising `pitch`, with a rolled outer lip.
export function bladeGeo(r0 = PILE_R, r1 = BLADE_R, pitch = 0.3, n = 64) {
  const pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = u * Math.PI * 2, y = pitch * u;
    const R = r0 + (r1 - r0) * Math.min(1, u / 0.12 + 0.15); // the leading edge tapers in
    pos.push(r0 * 0.98 * Math.cos(a), y, r0 * 0.98 * Math.sin(a), R * Math.cos(a), y - 0.03 * (R / r1), R * Math.sin(a));
  }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
function bladeLip(r0, r1, pitch, n = 64) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = u * Math.PI * 2, R = r0 + (r1 - r0) * Math.min(1, u / 0.12 + 0.15);
    pts.push(new THREE.Vector3(R * Math.cos(a), pitch * u - 0.03 * (R / r1), R * Math.sin(a)));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, 0.022 * (r1 / BLADE_R), 6, false);
}
// One pile: the shaft from y = -bur (its point) to y = top, the blade near the foot, bolted collars at `collars`.
// userData.blade: the group holding the blade and the point (to light or spin).
export function screwPile({ top = DY, bur = BUR, r = PILE_R, blade = BLADE_R, collars = [], pitch = 0.32, mat = ironPaint() } = {}) {
  const g = new THREE.Group();
  g.add(M(cyl(r, top + bur - r * 1.5, 14), mat, { at: [0, (top - bur + r * 1.5) / 2, 0] }));
  const b = new THREE.Group();
  b.add(M(bladeGeo(r, blade, pitch), ironSide()), M(bladeLip(r, blade, pitch), mat));
  b.add(M(new THREE.ConeGeometry(r * 1.02, r * 3.2, 14), mat, { at: [0, -r * 1.4, 0], rot: [Math.PI, 0, 0] }));
  b.add(M(cyl(r * 1.25, r * 0.9, 14), mat, { at: [0, pitch + r * 0.6, 0] }));
  b.position.y = -bur + r * 1.5;
  g.add(b);
  const bolt = cyl(0.025, 0.05, 6).rotateZ(Math.PI / 2);
  for (const y of collars) {
    g.add(M(band(r, 0.26, 0.035, 18), mat, { at: [0, y, 0] }));
    for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.4; g.add(M(bolt, steel(0.3), { at: [Math.cos(a) * (r + 0.04), y, Math.sin(a) * (r + 0.04)], rot: [0, -a, 0] })); }
  }
  g.userData = { blade: b, top, bur };
  return g;
}

// ---- the lighthouse ----------------------------------------------------------------------------------------------
// userData: { setLit(k) 0..1, lanternY, deckY, piles: [group x7], halo }
export function makeScrewLight({ detail = true } = {}) {
  const g = new THREE.Group(), mat = ironPaint();
  const piles = [];
  for (let i = 0; i < 7; i++) {
    const [x, z] = pileXZ(i);
    const p = screwPile({ top: DY, collars: detail ? [0.08, 3.5, 7, DY - 0.35] : [] , mat });
    p.position.set(x, 0, z);
    g.add(p);
    piles.push(p);
  }
  const P = (i, y) => { const [x, z] = pileXZ(i); return [x, y, z]; };
  // girders round the hexagon at two levels, spokes to the centre pile, crossed tie rods with turnbuckles
  for (const y of [3.5, 7]) for (let i = 0; i < 6; i++) {
    g.add(rod(P(i, y), P((i + 1) % 6, y), 0.075, mat));
    g.add(rod(P(i, y), P(6, y), 0.06, mat));
  }
  if (detail) {
    const tie = steel(0.32);
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      for (const [y0, y1] of [[0.55, 3.4], [3.6, 6.9], [7.1, DY - 0.5]]) {
        g.add(rod(P(i, y0), P(j, y1), 0.028, tie), rod(P(j, y0), P(i, y1), 0.028, tie));
        const m1 = P(i, 0).map((v, k) => (v + P(j, 0)[k]) / 2);
        g.add(M(cyl(0.05, 0.34, 8), brass(0.25), { at: [m1[0], (y0 + y1) / 2, m1[2]], rot: [0, 0, 0] }));
      }
    }
  }
  // the deck: a hexagon of planks on iron joists, with a rail round it
  const deckY = DY + 0.15;
  const deck = M(new THREE.CylinderGeometry(5.7, 5.7, 0.3, 6), mapped(plankTex('#a8865a', 5, 10, [3, 3]), 0.8), { at: [0, DY, 0] });
  g.add(deck);
  g.add(M(new THREE.CylinderGeometry(5.74, 5.74, 0.12, 6, 1, true), paint(RED, { side: THREE.DoubleSide }), { at: [0, DY - 0.08, 0] }));
  for (let i = 0; i < 6; i++) g.add(rod(P(i, DY - 0.28), P(6, DY - 0.28), 0.1, mat));
  const hexPt = (r, k, y) => { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; return [r * Math.cos(a), y, r * Math.sin(a)]; };
  const railM = paint(WHITE, { roughness: 0.4 });
  for (let k = 0; k < 6; k++) {
    for (let s = 0; s < 3; s++) {
      const a = hexPt(5.5, k, 0), b = hexPt(5.5, k + 1, 0), f = s / 3;
      g.add(M(cyl(0.035, 1.0, 6), railM, { at: [a[0] + (b[0] - a[0]) * f, deckY + 0.5, a[2] + (b[2] - a[2]) * f] }));
    }
    g.add(rod(hexPt(5.5, k, deckY + 1.0), hexPt(5.5, k + 1, deckY + 1.0), 0.04, railM), rod(hexPt(5.5, k, deckY + 0.5), hexPt(5.5, k + 1, deckY + 0.5), 0.025, railM));
  }
  // the keepers' house: six white walls with red corner posts, windows and a door, a red roof
  const HR = 3.5, HH = 3.0;
  g.add(M(new THREE.CylinderGeometry(HR, HR, HH, 6), paint(WHITE, { roughness: 0.35 }), { at: [0, deckY + HH / 2, 0] }));
  for (let k = 0; k < 6; k++) { const p = hexPt(HR, k, deckY + HH / 2); g.add(M(rbox(0.26, HH + 0.05, 0.26, 0.04), paint(RED), { at: p })); }
  g.add(M(new THREE.CylinderGeometry(HR + 0.12, HR + 0.12, 0.22, 6), paint(RED), { at: [0, deckY + HH - 0.05, 0] }));
  g.add(M(new THREE.CylinderGeometry(HR + 0.1, HR + 0.1, 0.18, 6), matte('#5a4a44', 0.7), { at: [0, deckY + 0.09, 0] }));
  const ap = HR * Math.cos(Math.PI / 6);
  const pane = new THREE.MeshPhysicalMaterial({ color: '#2a3a52', roughness: 0.06, metalness: 0.2, clearcoat: 1, emissive: new THREE.Color('#ffc870'), emissiveIntensity: 0 });
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 3 + Math.PI / 6, nx = Math.cos(a), nz = Math.sin(a), yaw = Math.atan2(nx, nz);
    const door = k === 1;
    const w = door ? 0.95 : 0.9, h = door ? 2.0 : 1.05, y = door ? deckY + 1.0 : deckY + 1.75;
    const f = G(M(rbox(w + 0.22, h + 0.22, 0.1, 0.03), paint(RED)), M(new THREE.PlaneGeometry(w, h), door ? paint('#2f5d50') : pane, { at: [0, 0, 0.06], cast: false }));
    if (!door) f.add(M(rbox(0.05, h, 0.05, 0.01), paint(WHITE), { at: [0, 0, 0.08] }), M(rbox(w, 0.05, 0.05, 0.01), paint(WHITE), { at: [0, 0, 0.08] }));
    else f.add(M(new THREE.SphereGeometry(0.05, 8, 6), brass(0.2), { at: [0.32, 0, 0.1] }));
    f.position.set(nx * (ap + 0.02), y, nz * (ap + 0.02));
    f.rotation.y = yaw;
    g.add(f);
  }
  g.add(M(new THREE.CylinderGeometry(1.0, HR + 0.5, 1.3, 6), paint(RED, { roughness: 0.3 }), { at: [0, deckY + HH + 0.65, 0] }));
  g.add(M(cyl(0.16, 1.0, 10), matte('#6a4a3a', 0.8), { at: [1.6, deckY + HH + 1.2, -1.0] }), M(cyl(0.2, 0.12, 10), iron(), { at: [1.6, deckY + HH + 1.72, -1.0] })); // stove chimney
  // the gallery and the lantern
  const Gy = deckY + HH + 1.3;
  g.add(M(cyl(1.95, 0.16, 16), paint(WHITE, { roughness: 0.4 }), { at: [0, Gy, 0] }));
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; g.add(M(cyl(0.025, 0.8, 6), brass(0.25), { at: [1.85 * Math.cos(a), Gy + 0.45, 1.85 * Math.sin(a)] })); }
  g.add(M(new THREE.TorusGeometry(1.85, 0.035, 6, 40), brass(0.22), { at: [0, Gy + 0.85, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(1.08, 0.6, 12), paint(WHITE, { roughness: 0.35 }), { at: [0, Gy + 0.38, 0] }));
  const LY = Gy + 0.68, LH = 1.6;
  const glazing = new THREE.MeshPhysicalMaterial({ color: '#cfe6ee', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.32, depthWrite: false, emissive: new THREE.Color('#ffd27a'), emissiveIntensity: 0 });
  g.add(M(cyl(1.0, LH, 12), glazing, { at: [0, LY + LH / 2, 0], cast: false }));
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.add(M(cyl(0.025, LH, 5), brass(0.25), { at: [1.0 * Math.cos(a), LY + LH / 2, 1.0 * Math.sin(a)] })); }
  for (const y of [LY, LY + LH * 0.5, LY + LH]) g.add(M(new THREE.TorusGeometry(1.0, 0.03, 6, 36), brass(0.22), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd27a'), fog: false });
  const lamp = M(new THREE.SphereGeometry(0.28, 16, 10), lampMat, { at: [0, LY + LH * 0.5, 0], cast: false });
  g.add(lamp, M(cyl(0.48, 0.8, 16), new THREE.MeshPhysicalMaterial({ color: '#e9f6fa', roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.25, depthWrite: false }), { at: [0, LY + LH * 0.5, 0], cast: false }));
  for (const y of [-0.3, 0, 0.3]) g.add(M(band(0.48, 0.05, 0.015, 16), brass(0.2), { at: [0, LY + LH * 0.5 + y, 0] }));
  g.add(M(cyl(0.06, 0.6, 8), brass(0.25), { at: [0, LY + 0.3, 0] }));
  g.add(M(new THREE.SphereGeometry(1.1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), paint(RED, { roughness: 0.25 }), { at: [0, LY + LH, 0] }));
  g.add(M(new THREE.TorusGeometry(1.1, 0.05, 6, 32), brass(0.2), { at: [0, LY + LH, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.SphereGeometry(0.22, 14, 10), brass(0.18), { at: [0, LY + LH + 1.25, 0] }), M(cyl(0.05, 0.5, 8), brass(0.25), { at: [0, LY + LH + 1.0, 0] }));
  const vane = G(M(cyl(0.02, 1.0, 6), brass(0.25), { at: [0, 0.5, 0] }), M(rbox(0.9, 0.04, 0.02, 0.01), brass(0.25), { at: [0.1, 0.8, 0] }), M(new THREE.ConeGeometry(0.08, 0.2, 4), brass(0.25), { at: [0.6, 0.8, 0], rot: [0, 0, -Math.PI / 2] }), M(rbox(0.04, 0.3, 0.2, 0.01), brass(0.25), { at: [-0.34, 0.8, 0] }));
  vane.position.set(0, LY + LH + 1.35, 0);
  vane.rotation.y = 0.7;
  g.add(vane);
  // the glow round the lit lamp: a soft sprite that the bloom spreads
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: '#ffd59a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  halo.position.set(0, LY + LH * 0.5, 0);
  halo.scale.setScalar(7);
  g.add(halo);
  if (detail) {
    // a ladder up pile 1 (the side nearest +z), a fog bell under the deck, a davit
    const [lx, lz] = pileXZ(1);
    const lad = ladder(DY - 0.4, 0.5, 26, paint(WHITE, { roughness: 0.5 }));
    at(lad, lx, 0.3, lz + 0.32, 0);
    g.add(lad);
    const bell = G(M(lathe([[0, 0.42], [0.1, 0.41], [0.17, 0.3], [0.2, 0.08], [0.26, 0], [0.25, -0.02], [0, 0]], 18), brass(0.15)), M(rbox(0.5, 0.06, 0.06, 0.02), mat, { at: [0, 0.48, 0] }));
    at(bell, pileXZ(0)[0] + 0.9, DY - 0.9, pileXZ(0)[1] + 0.5);
    g.add(bell, rod([pileXZ(0)[0], DY - 0.3, pileXZ(0)[1]], [pileXZ(0)[0] + 0.9, DY - 0.42, pileXZ(0)[1] + 0.5], 0.03, mat));
    const dav = G(M(pipe([[0, 0, 0], [0, 1.6, 0], [0.5, 2.1, 0], [1.0, 1.9, 0]], 0.05, 8, 30), mat), M(cyl(0.015, 1.2, 4), matte('#c9b28a'), { at: [1.0, 1.3, 0] }));
    at(dav, -5.0, deckY, 1.2, Math.PI);
    g.add(dav);
    // water butts and a coal box on the deck, a flagstaff
    g.add(M(lathe([[0.3, 0], [0.34, 0.3], [0.33, 0.6], [0.3, 0.75], [0, 0.75]], 16), mapped(plankTex('#8a5a34', 41, 8), 0.7), { at: [3.9, deckY, 2.2] }), M(lathe([[0.3, 0], [0.34, 0.3], [0.33, 0.6], [0.3, 0.75], [0, 0.75]], 16), mapped(plankTex('#8a5a34', 42, 8), 0.7), { at: [4.4, deckY, 1.5] }));
    g.add(M(rbox(0.9, 0.55, 0.6, 0.04), paint('#2f5d50'), { at: [-3.9, deckY + 0.27, -2.0], rot: [0, 0.5, 0] }));
  }
  g.userData = {
    piles, deckY, lanternY: LY + LH * 0.5, topY: LY + LH + 1.5, halo,
    setLit(k) {
      lampMat.color.set('#ffd27a').multiplyScalar(0.35 + 5.5 * k);
      glazing.emissiveIntensity = 0.9 * k;
      pane.emissiveIntensity = 0.55 * k;
      halo.material.opacity = 0.85 * k;
    },
  };
  g.userData.setLit(0);
  return g;
}
const iron = () => paint('#2a2a32', { roughness: 0.5, metalness: 0.5 });
let _halo;
function haloTex() {
  return (_halo ||= canvasTex(128, 128, (c, w, h) => {
    const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.2, 'rgba(255,214,150,0.55)'); gr.addColorStop(0.55, 'rgba(255,190,120,0.12)'); gr.addColorStop(1, 'rgba(255,180,110,0)');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
  }));
}

// ---- building kit -------------------------------------------------------------------------------------------------
// A capstan head clamped on a pile: an oak drum with iron hoops and four bars through it (bars along local x and z).
// Its origin is the drum's middle; bars run out to `reach`.
export function capstanHead(reach = 3.0) {
  const g = new THREE.Group(), oak = mapped(plankTex('#9a6a3c', 13, 8), 0.6, { roughness: 0.55 });
  g.add(M(lathe([[0.18, -0.35], [0.42, -0.35], [0.42, -0.26], [0.34, -0.2], [0.34, 0.2], [0.42, 0.26], [0.42, 0.35], [0.18, 0.35]], 20), oak));
  for (const y of [-0.3, 0.3]) g.add(M(band(0.42, 0.07, 0.02, 20), iron(), { at: [0, y, 0] }));
  for (const y of [-0.08, 0.08]) g.add(M(band(0.34, 0.05, 0.02, 20), iron(), { at: [0, y, 0] }));
  const bar = paint('#b88a52', { roughness: 0.45, clearcoat: 0.3 });
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2;
    const b = M(cyl(0.05, reach - 0.3, 8, 0.042).rotateZ(-Math.PI / 2), bar, { at: [Math.cos(a) * (reach / 2 + 0.15), (k % 2) * 0.12 - 0.06, -Math.sin(a) * (reach / 2 + 0.15)], rot: [0, a, 0] });
    g.add(b);
    g.add(M(cyl(0.065, 0.12, 8).rotateZ(Math.PI / 2), iron(), { at: [Math.cos(a) * (reach - 0.12), (k % 2) * 0.12 - 0.06, -Math.sin(a) * (reach - 0.12)], rot: [0, a, 0] }));
  }
  g.add(M(cyl(0.22, 0.12, 12), iron(), { at: [0, 0.42, 0] }));
  return g;
}
// Sheer legs: three spars leaning together over a point, a block hanging from the crown, lashings.
export function sheerLegs(h = 7.5, spread = 2.6) {
  const g = new THREE.Group(), spar = paint('#a07848', { roughness: 0.55, clearcoat: 0.2 });
  const top = [0, h, 0];
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + 0.3; g.add(rod([Math.cos(a) * spread, 0, Math.sin(a) * spread], [Math.cos(a) * 0.15, h + 0.3, Math.sin(a) * 0.15], 0.09, spar)); }
  g.add(M(new THREE.TorusGeometry(0.2, 0.06, 6, 14), matte('#c9b28a', 0.9), { at: [0, h - 0.05, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(0.22, 0.38, 0.14, 0.04), paint(WALNUT), { at: [0, h - 0.6, 0] }), M(cyl(0.13, 0.06, 12).rotateX(Math.PI / 2), brass(0.25), { at: [0, h - 0.6, 0.08] }));
  g.userData = { top };
  return g;
}
// A pile waiting on the sand on two timber skids (its blade toward +x).
export function pileOnSkids(len = 9, seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  const p = screwPile({ top: len - 2.2, bur: 2.2, collars: [len - 2.6] });
  p.rotation.z = Math.PI / 2;
  p.position.set(-(len / 2 - 2.2), 0.42, 0);
  g.add(p);
  for (const x of [-len * 0.3, len * 0.3]) g.add(M(rbox(0.3, 0.26, 1.6, 0.04), mapped(plankTex('#8a6a44', 3 + Math.floor(r() * 9), 3), 0.85), { at: [x, 0.13, 0] }));
  return g;
}

// ---- ground and water -----------------------------------------------------------------------------------------------
// Wet sand at low tide: ripple lines, darker wet patches, worm casts.
export function rippleTex(seed = 1, base = '#d6c096', repeat = [20, 20]) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.1, -0.02 - r() * 0.08);
      c.fillStyle = `rgba(${col.r * 255 | 0},${col.g * 255 | 0},${col.b * 255 | 0},0.22)`;
      c.beginPath(); c.ellipse(r() * w, r() * h, 30 + r() * 90, 18 + r() * 50, r() * 3, 0, 6.283); c.fill();
    }
    for (let y = 0; y < h; y += 13) {
      c.strokeStyle = `rgba(110,84,56,${0.16 + r() * 0.1})`; c.lineWidth = 3;
      c.beginPath();
      for (let x = 0; x <= w; x += 16) c.lineTo(x, y + 4 * Math.sin(x * 0.045 + y * 0.3) + 2 * Math.sin(x * 0.13));
      c.stroke();
      c.strokeStyle = 'rgba(255,244,222,0.16)'; c.lineWidth = 2;
      c.beginPath();
      for (let x = 0; x <= w; x += 16) c.lineTo(x, y + 3 + 4 * Math.sin(x * 0.045 + y * 0.3) + 2 * Math.sin(x * 0.13));
      c.stroke();
    }
    for (let i = 0; i < 1800; i++) { c.fillStyle = r() < 0.5 ? 'rgba(100,76,52,0.3)' : 'rgba(255,246,226,0.3)'; c.fillRect(r() * w, r() * h, 1.5 + r() * 2, 1.5 + r() * 2); }
  }, { repeat });
}
// A big plane of sand shaped by height(x, z), wet and a little glossy.
export function sandGround({ size = 260, seg = 160, height = () => 0, seed = 1, base = '#d6c096', tile = 7 } = {}) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({ map: rippleTex(seed, base, [size / tile, size / tile]), roughness: 0.62, clearcoat: 0.35, clearcoatRoughness: 0.3, metalness: 0 });
  return M(geo, mat, { cast: false });
}
// Shells, weed and stones on the sand, as instanced scatter. keep(x, z) can exclude spots.
export function beachScatter(area, { n = 900, seed = 1, keep = null, y = () => 0 } = {}) {
  const [x0, z0, x1, z1] = area, g = new THREE.Group();
  const r = rng(seed);
  const place = (s0, s1, flat) => (i, d) => {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
    if (keep && !keep(x, z)) return false;
    const s = s0 + r() * (s1 - s0);
    d.position.set(x, y(x, z) + s * 0.2, z);
    d.rotation.set(r() * 0.4, r() * 6.3, r() * 0.4);
    d.scale.set(s, s * flat, s * (0.7 + r() * 0.5));
  };
  g.add(scatter(new THREE.ConeGeometry(1, 1.6, 7), new THREE.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.6 }), Math.round(n * 0.35), place(0.025, 0.06, 0.5), { cast: true, colors: ['#f2ead8', '#e8c9b6', '#d9cfc0', '#f4e2c8'] }));
  g.add(scatter(new THREE.SphereGeometry(1, 8, 5), new THREE.MeshStandardMaterial({ roughness: 0.6 }), Math.round(n * 0.3), place(0.08, 0.3, 0.18), { colors: ['#4f5a2c', '#5e5a2a', '#3e4a2a', '#6a5a30'] }));
  g.add(scatter(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.9 }), Math.round(n * 0.35), place(0.03, 0.1, 0.6), { cast: true, colors: ['#6b6672', '#7d7884', '#5a5562', '#8a8590'] }));
  return g;
}
// A shallow pool left by the tide: a glossy flat ellipse just above the sand.
export function tidePool(rx = 2, rz = 1.2, y = 0.015) {
  return M(new THREE.CircleGeometry(1, 28), new THREE.MeshPhysicalMaterial({ color: '#6f9aa2', roughness: 0.05, clearcoat: 1, metalness: 0, envMapIntensity: 1.4 }), { rot: [-Math.PI / 2, 0, 0], at: [0, y, 0], scale: [rx, rz, 1], cast: false });
}
// Waves rolling along +x: n long swells (ridges `len` long across z) made of the sea's own material, so they melt into
// it, each with a band of broken foam along its crest. A swell rises out of the sea at x0, rolls to x1 at `speed` and
// sinks back, so none pops. y(t): the water level; sea: the makeSea() result (its material and its tile size).
let _foamT;
function foamStrip() {
  return (_foamT ||= canvasTex(256, 128, (c, w, h) => {
    const r = rng(77);
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) {
      const x = r() * w, u = x / w, k = Math.exp(-(((u - 0.55) / 0.16) ** 2)) * (0.4 + 0.6 * r());
      const y = r() * h, rad = 2 + r() * 9;
      for (const oy of [-h, 0, h]) {
        const gr = c.createRadialGradient(x, y + oy, 0, x, y + oy, rad);
        gr.addColorStop(0, `rgba(255,255,255,${k})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = gr; c.fillRect(x - rad, y + oy - rad, rad * 2, rad * 2);
      }
    }
  }, { srgb: false }));
}
export function waveTrain({ sea, n = 5, x0 = -30, x1 = 30, z = 0, len = 40, speed = 4, height = 0.5, back = 2.4, front = 1.1, seed = 1, y = () => 0, foam = 0.8, tile = 1800 } = {}) {
  const g = new THREE.Group(), r = rng(seed), span = x1 - x0, crests = [];
  const X0 = -back * 2.6, X1 = front * 2.6, W2 = X1 - X0;
  const geo = new THREE.PlaneGeometry(W2, len, 28, 24);
  geo.rotateX(-Math.PI / 2);
  geo.translate((X0 + X1) / 2, 0, 0); // crest at local x = 0, the gentle back slope toward -x
  const p = geo.attributes.position, uv = geo.attributes.uv, col = new Float32Array(p.count * 4), fcol = new Float32Array(p.count * 4);
  const fade = (u) => Math.min(1, Math.max(0, u / 0.3));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), zz = p.getZ(i), ez = Math.pow(Math.max(0, Math.cos((zz / len) * Math.PI)), 0.6);
    const prof = x < 0 ? Math.exp(-((x / back) ** 2)) : Math.exp(-((x / front) ** 2));
    p.setY(i, 0.012 + height * prof * ez);
    uv.setXY(i, x / tile, -zz / tile);
    // soft edges all round, so the swell melts into the flat sea
    const ux = (x - X0) / W2, uz = zz / len + 0.5, a = fade(Math.min(ux, 1 - ux)) * fade(Math.min(uz, 1 - uz));
    col.set([1, 1, 1, a], i * 4);
    fcol.set([1, 1, 1, a * Math.min(1, ez * 1.5)], i * 4);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
  geo.computeVertexNormals();
  const fgeo = geo.clone();
  fgeo.setAttribute('color', new THREE.BufferAttribute(fcol, 4));
  const fuv = fgeo.attributes.uv;
  for (let i = 0; i < p.count; i++) fuv.setXY(i, (p.getX(i) - X0) / W2 * 3.2 - 1.2, p.getZ(i) / 9);
  const ftex = foamStrip();
  ftex.wrapS = ftex.wrapT = THREE.RepeatWrapping;
  const body = sea.mat.clone();
  Object.assign(body, { vertexColors: true, transparent: true, depthWrite: false });
  for (let i = 0; i < n; i++) {
    const c = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#f4f8f6', alphaMap: ftex, vertexColors: true, transparent: true, opacity: foam, depthWrite: false, fog: true });
    const ridge = M(geo, body, { cast: false });
    ridge.renderOrder = 2;
    const f = M(fgeo, fm, { at: [0, 0.015, 0], cast: false });
    f.renderOrder = 3;
    c.add(ridge, f);
    g.add(c);
    crests.push({ c, fm, ph: i / n + r() * 0.04 });
  }
  return {
    g,
    update(t) {
      for (const k of crests) {
        const u = ((t * speed) / span + k.ph) % 1, e = Math.sin(Math.PI * u);
        k.c.position.set(x0 + u * span, y(t), z);
        k.c.scale.set(1, Math.max(0.001, e), 1);
        k.c.visible = e > 0.02;
        k.fm.opacity = foam * Math.min(1, e * 1.6);
      }
    },
  };
}

// ---- the stone tower that the sand can't carry -------------------------------------------------------------------
function stoneTex(seed = 3) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#8a8076'; c.fillRect(0, 0, w, h);
    const rows = 14, rh = h / rows;
    for (let y = 0; y < rows; y++) {
      let x = (y % 2) * -30;
      while (x < w) {
        const bw = 50 + r() * 40, v = 150 + r() * 50;
        c.fillStyle = `rgb(${v},${v - 8},${v - 18})`;
        c.fillRect(x + 3, y * rh + 3, bw - 6, rh - 6);
        x += bw;
      }
    }
  }, { repeat: [3, 2] });
}
export function stoneTower() {
  const g = new THREE.Group(), st = mapped(stoneTex(), 0.8);
  g.add(M(lathe([[2.4, 0], [2.3, 1], [1.9, 9], [0, 9]], 28), st));
  g.add(M(lathe([[1.9, 0], [2.3, 0.25], [2.4, 0.55], [0, 0.55]], 28), mapped(stoneTex(5), 0.8), { at: [0, 9, 0] }));
  g.add(M(cyl(1.0, 1.4, 10), paint('#e9f2f4', { roughness: 0.1, transparent: true, opacity: 0.6 }), { at: [0, 10.25, 0] }), M(new THREE.ConeGeometry(1.15, 0.9, 10), paint('#2a2a32', { roughness: 0.4 }), { at: [0, 11.4, 0] }));
  g.add(M(rbox(0.9, 1.8, 0.3, 0.05), paint('#3a2a22'), { at: [0, 0.9, 2.3] }));
  for (const [y, a] of [[3.5, 0], [6, 1.2], [5, -1.4]]) { const rr = 2.32 - y * 0.044; g.add(M(rbox(0.5, 0.8, 0.2, 0.05), matte('#1f2430', 0.4), { at: [Math.sin(a) * rr, y, Math.cos(a) * rr], rot: [0, a, 0] })); }
  return g;
}

// ---- a rowing boat (built along x, bow +x, gunwale at y = 0.62) ---------------------------------------------------------
export function rowBoat(color = '#2f6a8a') {
  const g = new THREE.Group();
  const L = 4.6;
  const H = hullSides({ L, half: (u) => 0.85 * Math.pow(Math.sin(Math.min(1, u * 0.92 + 0.1) * Math.PI), 0.5), top: (u) => 0.62 + 0.12 * (u - 0.5) ** 2 * 4, keel: () => -0.32, n: 24, m: 6, fullness: 0.6 });
  g.add(M(H.geo, paint(color, { side: THREE.DoubleSide })));
  g.add(M(new THREE.PlaneGeometry(L * 0.86, 1.2), mapped(plankTex('#a8865a', 17, 6), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.05, 0], cast: false }));
  for (const x of [-1.3, -0.1, 1.1]) g.add(M(rbox(0.28, 0.05, 1.5, 0.02), mapped(plankTex('#b0905a', 19, 3), 0.8), { at: [x, 0.32, 0] }));
  for (const s of [1, -1]) {
    const pts = [];
    for (let i = 0; i <= 20; i++) { const u = 0.03 + (i / 20) * 0.94; pts.push([-L / 2 + u * L, 0.64 + 0.12 * (u - 0.5) ** 2 * 4, s * 0.85 * Math.pow(Math.sin(Math.min(1, u * 0.92 + 0.1) * Math.PI), 0.5)]); }
    g.add(M(pipe(pts, 0.04, 6, 60), paint(WHITE, { roughness: 0.4 })));
    g.add(M(cyl(0.03, 0.18, 6), brass(0.25), { at: [-0.1, 0.72, s * 0.8] }));
    const oar = G(M(cyl(0.03, 2.8, 6), paint('#c9a870', { roughness: 0.5 }), { rot: [0, 0, Math.PI / 2] }), M(rbox(0.6, 0.02, 0.16, 0.01), paint('#c9a870'), { at: [1.5, 0, 0] }));
    oar.position.set(0.2, 0.7, s * 0.7);
    oar.rotation.set(0, s * 0.08, 0);
    g.add(oar);
  }
  g.add(M(new THREE.TorusGeometry(0.3, 0.05, 6, 14), matte('#c9b28a', 0.9), { at: [1.7, 0.0, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}

// ---- people -------------------------------------------------------------------------------------------------------
// Alexander Mitchell: an older gentleman in a dark coat and a top hat, white hair, a walking stick. He is blind: he walks
// with a stick or with his guide's hand on his arm, and finds things by touch. Never mocked.
export const MITCHELL = { costume: { kind: 'suit', jacket: '#2e3a4a', shirt: '#f4efe2', tie: '#1d1c22' }, hat: 'topper', hatOpt: { color: '#1d1c24', band: '#3a2a22' }, hair: 'short', hairColor: '#e4e0d8', wrinkles: true };
// His guide and assistant: young, a brown waistcoat suit and a flat cap.
export const GUIDE = { costume: { kind: 'suit', jacket: '#8a5a34', shirt: '#efe6cf', tie: '#2f5d50' }, hat: 'cap', hatOpt: { color: '#5a4a3a', band: '#3a2a22' }, hairColor: '#7a4a2a' };
// The sailor (a composite doubter): a blue jersey, a white cap, a moustache.
export const SAILOR = { costume: { kind: 'plain', color: '#2a3c6e', button: '#f4f0e6' }, hat: 'cap', hatOpt: { color: '#f2efe6', band: '#1d1c22' }, hairColor: '#5a3a22', moustache: true, wrinkles: true };
// Work hands on the bank
export const HANDS = [
  { costume: { kind: 'overalls', denim: '#5a6f8a', shirt: '#e9d9b8', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#4a4036', band: '#2a2420' }, hairColor: '#2b2420' },
  { costume: { kind: 'plain', color: '#8a4a3a', button: '#e9d9b8' }, hat: 'cap', hatOpt: { color: '#3a3a44', band: '#2a2420' }, hairColor: '#7a4a2a', moustache: true },
  { costume: { kind: 'overalls', denim: '#7a5a3a', shirt: '#efe6cf', kerchief: '#e3b23a' }, hairColor: '#4a3020' },
  { costume: { kind: 'plain', color: '#3f6a5a', button: '#e9d9b8' }, hat: 'cap', hatOpt: { color: '#6a4a3a', band: '#3a2a22' }, hairColor: '#5b3a26' },
];

// ---- held props (inked, like the people) ------------------------------------------------------------------------------
// A walking stick, held in the hand socket: +y runs out of the hand along the forearm, so a hanging arm points it down.
export function walkingStick(len = 0.44) {
  const wood = matte('#4a2e1c', 0.55);
  const g = G(ink(M(cyl(0.012, len, 8), wood, { at: [0, len / 2 - 0.02, 0] }), 0.008));
  g.add(ink(M(new THREE.TorusGeometry(0.045, 0.012, 6, 12, Math.PI), wood, { at: [0.045, -0.02, 0], rot: [0, 0, Math.PI] }), 0.008));
  g.add(M(cyl(0.015, 0.03, 8), brass(0.3), { at: [0, len - 0.02, 0] }));
  return g;
}
// The patent: a sheet with a heading, lines and a red wax seal on a ribbon.
export function patentSheet() {
  const tex = canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#f4ecd6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.font = '800 40px Poppins, "Arial Black", sans-serif'; c.fillText('PATENT', w / 2, 66);
    c.font = '600 20px Georgia, serif'; c.fillText('SCREW MOORINGS', w / 2, 98);
    c.fillStyle = 'rgba(42,36,48,0.6)';
    for (let i = 0; i < 8; i++) c.fillRect(34, 130 + i * 20, w - 68 - (i % 3) * 22, 5);
  });
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.24, 0.32, 0.006, 0.002), paint('#f4ecd6', { roughness: 0.8, clearcoat: 0 })), 0.006));
  g.add(M(new THREE.PlaneGeometry(0.23, 0.31), mapped(tex, 0.8), { at: [0, 0, 0.0045], cast: false }));
  g.add(M(new THREE.PlaneGeometry(0.03, 0.12), matte('#2f5d8a', 0.6), { at: [0.07, -0.16, 0.005], rot: [0, 0, 0.3], cast: false }));
  g.add(M(cyl(0.028, 0.012, 16).rotateX(Math.PI / 2), paint('#b5342c'), { at: [0.06, -0.12, 0.008] }));
  return g;
}
// A hand-sized screw pile (Mitchell's own model), held by the shaft; userData.spin is the part that turns.
export function handPile() {
  const g = new THREE.Group(), spin = new THREE.Group();
  const p = screwPile({ top: 0.24, bur: 0.2, r: 0.016, blade: 0.065, pitch: 0.045, collars: [], mat: brass(0.22) });
  spin.add(p);
  ink(p.children[0], 0.006);
  g.add(spin);
  g.userData = { spin };
  return g;
}
void glow;

// Far low land: a row of smooth, flattened mounds (a coast, dunes, fells), w long along x, centred on the origin.
// Smooth silhouettes read better through haze than a far forest does.
export function lowHills({ w = 1200, h = 30, d = 160, n = 14, seed = 1, color = '#6f7a58', color2 = '#5f6a52' } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w * (i + 0.5)) / n + (r() - 0.5) * (w / n) * 0.6, sx = (w / n) * (0.9 + r() * 0.9), sy = h * (0.45 + r() * 0.6), sz = d * (0.6 + r() * 0.5);
    g.add(M(new THREE.SphereGeometry(1, 28, 12), matte(i % 2 ? color : color2, 0.95), { at: [x, 0, (r() - 0.5) * d * 0.4], scale: [sx, sy, sz], cast: false, receive: false }));
  }
  return g;
}
