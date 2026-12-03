// 052 place: LAKE WASHINGTON IN SECTION (CUT.s2): why no ordinary bridge could cross it.
// A toy cutaway of the lake, sliced open at z = 0: toy Seattle on the left bank, Mercer Island's trees on the right,
// the water 10 m deep (the ruler on the glass reads it as feet), soft brown mud under it, rock under that. A stone
// pillar stands on the mud with its top just out of the water.
//   "a road across Lake Washington"  a dotted road line draws itself from bank to bank
//   "200 feet deep", "soft mud"      the camera drops down the cut face past the ruler to the mud
//   "No pillar could stand in that"  the pillar sinks into the mud and leans over
// The camera starts high over the Seattle bank and drops down the cut, pushing toward the pillar.
import * as THREE from 'three';
import { paint, matte, mapped, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, tufts, tree, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea } from '@kit/toy/water.js';
import { puffs } from '@kit/toy/fx.js';
import { ease } from '@kit/actor';
import { stoneTex } from './lakeshore.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = { ...sunAt(MOOD.DAY, -30, 40), haze: '#c5d2e0', hazeD: 0.004 };
const DEEP = -10, MUD = -13.5, ROCK = -17, BACKZ = -8, BANK = 1.5;
const PX = 1.8, PZ = -4; // the pillar
const sink = (t) => ease((t - (W.pillar - 0.1)) / 1.2);

// the earth of the banks, cut: brown with stones and roots
function earthTex(seed, base) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { const k = r(); c.fillStyle = k > 0.6 ? 'rgba(255,240,220,0.08)' : 'rgba(40,24,14,0.12)'; c.beginPath(); c.ellipse(r() * w, r() * h, 2 + r() * 14, 2 + r() * 8, r() * 3, 0, 6.283); c.fill(); }
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${120 + r() * 40},${110 + r() * 30},${100 + r() * 30},0.8)`; c.beginPath(); c.ellipse(r() * w, r() * h, 4 + r() * 10, 3 + r() * 7, r() * 3, 0, 6.283); c.fill(); }
  }, { repeat: [1, 1] });
}
// a cross-section shape in x-y, extruded from z = 0 back to z = -depth
function slab(pts, depth, mats) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth);
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / 8, p.getY(k) / 8);
  return M(geo, mats);
}

export function buildSection() {
  const g = new THREE.Group(), timed = [];

  // ---- the lake surface (from the cut back), the water seen through the cut, the mud and the rock ----
  const sea = makeSea({ size: 600, color: '#1f6f86', swell: 90, ripple: 10, chop: 0.16, rough: 0.3, patches: 0.04 });
  sea.mesh.position.set(0, 0, -300);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const waterShape = [[-16, DEEP], [16, DEEP], [23, 0], [-23, 0]];
  const shape = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new THREE.ShapeGeometry(s); };
  // the back of the water: deep blue at the bottom, lighter up top
  const backTex = canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4aa6c4'); gr.addColorStop(0.5, '#23708e'); gr.addColorStop(1, '#123e58'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const bg = shape(waterShape);
  const pb = bg.attributes.position, ub = bg.attributes.uv;
  for (let k = 0; k < pb.count; k++) ub.setXY(k, 0.5, pb.getY(k) / -DEEP + 1);
  g.add(M(bg, new THREE.MeshBasicMaterial({ map: backTex, fog: false }), { at: [0, 0, BACKZ], cast: false }));
  // two thin blue veils inside, for depth, and the glass of the cut
  for (const [z, o] of [[-5.5, 0.14], [-2.8, 0.12]]) g.add(M(shape(waterShape), new THREE.MeshBasicMaterial({ color: '#3e9cbc', transparent: true, opacity: o, depthWrite: false, fog: false }), { at: [0, 0, z], cast: false }));
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#7cc4dc', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.16, depthWrite: false });
  g.add(M(shape(waterShape), glassM, { at: [0, 0, 0.02], cast: false }));
  // the water line along the cut, bright
  g.add(M(new THREE.BoxGeometry(46, 0.08, 0.06), glow('#d8f4ff', 1.3), { at: [0, -0.04, 0.03], cast: false }));
  // the mud: a soft brown slab with a lumpy top, and its cut face; rock under it
  const mudM = mapped(earthTex(4, '#6a4a30'), 0.95);
  g.add(slab([[-60, MUD], [60, MUD], [60, DEEP], [-60, DEEP]], 60, mudM));
  const lump = new THREE.MeshStandardMaterial({ color: '#5a3e28', roughness: 1 }), lr = rng(9);
  for (let i = 0; i < 60; i++) { const s = 0.5 + lr() * 1.4; g.add(M(new THREE.SphereGeometry(1, 10, 6), lump, { at: [-15 + lr() * 30, DEEP, -0.6 - lr() * 7], scale: [s * 1.6, s * 0.35, s], cast: false })); }
  g.add(slab([[-60, ROCK], [60, ROCK], [60, MUD], [-60, MUD]], 60, mapped(earthTex(7, '#5f5a60'), 0.9)));
  // streaks of silt in the mud's cut face
  for (let i = 0; i < 9; i++) g.add(M(new THREE.PlaneGeometry(10 + lr() * 14, 0.12), matte('#4a3220', 1), { at: [-20 + lr() * 40, MUD + 0.5 + lr() * 2.8, 0.01], cast: false }));
  // weed and stones on the bottom, a few fish
  const weed = new THREE.MeshStandardMaterial({ color: '#4f7a3a', roughness: 0.8 });
  for (let i = 0; i < 30; i++) { const h = 0.8 + lr() * 1.8; g.add(M(cyl(0.05, h, 5, 0.12), weed, { at: [-15 + lr() * 30, DEEP + h / 2 - 0.1, -0.8 - lr() * 6.5], rot: [(lr() - 0.5) * 0.4, 0, (lr() - 0.5) * 0.4], cast: false })); }
  const fishM = paint('#d9a640', { roughness: 0.3 });
  const fish = [];
  for (let i = 0; i < 6; i++) {
    const f = G(M(new THREE.SphereGeometry(0.35, 12, 8), fishM, { scale: [1.6, 0.8, 0.5] }), M(new THREE.ConeGeometry(0.3, 0.4, 3), fishM, { at: [-0.65, 0, 0], rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.3] }));
    f.userData.floats = true;
    g.add(f);
    fish.push({ f, y: -2 - lr() * 6, z: -1.5 - lr() * 5, x0: -14 + lr() * 28, sp: (0.6 + lr() * 0.6) * (i % 2 ? 1 : -1) });
  }
  timed.push((t) => fish.forEach((o) => { const x = ((o.x0 + 16 + t * o.sp) % 32 + 32) % 32 - 16; o.f.position.set(x, o.y + 0.2 * Math.sin(t * 1.3 + o.x0), o.z); o.f.rotation.y = o.sp > 0 ? 0 : Math.PI; o.f.visible = Math.abs(x) < 14; }));

  // ---- the banks: Seattle on the left, Mercer Island on the right ----
  const bankM = [mapped(earthTex(2, '#7a5a3c'), 0.95), matte('#6f8a4a', 1)];
  const left = slab([[-60, DEEP], [-16, DEEP], [-22, -2], [-24, 0.4], [-26, BANK], [-60, BANK]], 120, bankM);
  const right = slab([[16, DEEP], [60, DEEP], [60, BANK], [26, BANK], [24, 0.4], [22, -2]], 120, bankM);
  g.add(left, right);
  g.add(M(new THREE.PlaneGeometry(34, 120), matte('#6f8a4a', 1), { rot: [-Math.PI / 2, 0, 0], at: [-43, BANK + 0.01, -60], cast: false }));
  g.add(M(new THREE.PlaneGeometry(34, 120), matte('#6a8a46', 1), { rot: [-Math.PI / 2, 0, 0], at: [43, BANK + 0.01, -60], cast: false }));
  g.add(tufts([-58, -40, -27, -1], 900, 4), tufts([27, -40, 58, -1], 900, 6));
  // toy Seattle: blocks of brick and stone, a domed courthouse, a dock
  const cr = rng(21), bricks = ['#a8633e', '#b9a58a', '#9a4a34', '#d6c8ae', '#8a6a54'];
  for (let i = 0; i < 26; i++) {
    const w = 3 + cr() * 4, h = 3 + cr() * 9, d = 3 + cr() * 4, x = -30 - cr() * 26, z = -3 - cr() * 40;
    const b = G(M(rbox(w, h, d, 0.1), paint(bricks[i % 5], { roughness: 0.55, clearcoat: 0.3 }), { at: [0, h / 2, 0] }), M(rbox(w + 0.2, 0.3, d + 0.2, 0.05), paint('#5a5056'), { at: [0, h + 0.15, 0] }));
    for (let y = 1.2; y < h - 0.6; y += 1.4) for (const s of [-1, 1]) b.add(M(new THREE.PlaneGeometry(w * 0.8, 0.5), matte('#3a4a5a', 0.4), { at: [0, y, s * (d / 2 + 0.01)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
    g.add(at(b, x, BANK, z, cr() * 0.3));
  }
  const dome = G(M(rbox(5, 6, 5, 0.1), paint('#e2d6bc', { roughness: 0.5 }), { at: [0, 3, 0] }), M(new THREE.SphereGeometry(1.8, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), paint('#5a8a7a'), { at: [0, 6, 0] }));
  g.add(at(dome, -36, BANK, -12));
  const sign = M(new THREE.PlaneGeometry(6, 1.6), mapped(signTex(['SEATTLE'], { w: 512, h: 136 }), 0.6), { at: [-29.5, BANK + 1.4, -1.2], cast: false });
  g.add(sign, M(cyl(0.08, 1.4, 6), matte('#5a4434'), { at: [-31.5, BANK + 0.7, -1.3] }), M(cyl(0.08, 1.4, 6), matte('#5a4434'), { at: [-27.5, BANK + 0.7, -1.3] }));
  const sign2 = M(new THREE.PlaneGeometry(7, 1.6), mapped(signTex(['MERCER ISLAND'], { w: 640, h: 136 }), 0.6), { at: [30, BANK + 1.4, -1.2], cast: false });
  g.add(sign2, M(cyl(0.08, 1.4, 6), matte('#5a4434'), { at: [27, BANK + 0.7, -1.3] }), M(cyl(0.08, 1.4, 6), matte('#5a4434'), { at: [33, BANK + 0.7, -1.3] }));
  for (let i = 0; i < 30; i++) g.add(at(tree(5 + cr() * 5, 40 + i), 28 + cr() * 28, BANK, -3 - cr() * 40));
  // far: hills beyond the lake
  for (let i = 0; i < 5; i++) g.add(M(new THREE.SphereGeometry(60, 18, 10), matte('#6f8a6a', 1), { at: [-160 + i * 80, -20, -260], scale: [1.4, 0.5, 1], cast: false }));

  // ---- the ruler on the glass: 0 to 200 feet ----
  const ruler = canvasTex(128, 1024, (c, w, h) => {
    c.fillStyle = 'rgba(244,240,228,0.92)'; c.fillRect(28, 0, 26, h);
    c.fillStyle = '#2a2430'; c.font = '800 34px Poppins, "Arial Black", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    for (let k = 0; k <= 20; k++) { const y = 8 + (k / 20) * (h - 16); c.fillRect(28, y - 2, k % 5 ? 14 : 26, 4); if (k % 5 === 0) c.fillText(`${k * 10}`, 60, Math.min(h - 22, Math.max(22, y))); }
  });
  g.add(M(new THREE.PlaneGeometry(1.4, 10.2), new THREE.MeshBasicMaterial({ map: ruler, transparent: true, fog: false }), { at: [-7.2, -5, 0.06], cast: false }));

  // ---- the road line: dashes drawn from bank to bank on "road" ----
  const dashM = glow('#ffd24a', 1.6), dashes = [];
  for (let i = 0; i < 20; i++) { const d = M(rbox(1.4, 0.18, 0.5, 0.05), dashM, { at: [-23.75 + i * 2.5, 2.2, -4], cast: false }); d.userData.floats = true; g.add(d); dashes.push(d); }
  timed.push((t) => dashes.forEach((d, i) => { const k = Math.max(0, Math.min(1, (t - W.road + 0.05 - i * 0.045) / 0.12)); d.visible = k > 0.001; d.scale.set(k, 1, 1); }));

  // ---- the stone pillar standing on the mud; it sinks in and leans over ----
  const pil = new THREE.Group();
  const pst = stoneTex(6, '#b8b0a2'); pst.repeat.set(2, 3);
  pil.add(M(cyl(1.1, 11.2, 24, 1.25), new THREE.MeshStandardMaterial({ map: pst, roughness: 0.85 }), { at: [0, 5.6, 0] }));
  pil.add(M(rbox(3.0, 0.6, 3.0, 0.08), mapped(stoneTex(7, '#c8c0b2'), 0.8), { at: [0, 11.5, 0] }));
  pil.add(M(rbox(3.4, 0.5, 3.4, 0.08), mapped(stoneTex(8, '#a8a092'), 0.85), { at: [0, 0.25, 0] }));
  g.add(pil);
  const mudPuff = puffs();
  g.add(mudPuff.g);
  for (let k = 0; k < 5; k++) mudPuff.burst(W.pillar + k * 0.22, [PX + (k % 2 ? 1.6 : -1.6), DEEP + 0.4, PZ + 0.8], { count: 7, size: 1.1, spread: 1.6, life: 1.6, rise: 0.4, color: ['#7a5a3a', '#9a7a58'], opacity: 0.7, seed: 30 + k });
  timed.push((t) => {
    const k = sink(t);
    pil.position.set(PX + 0.6 * k, DEEP - 2.8 * k, PZ);
    pil.rotation.set(0, 0, -0.34 * k);
    mudPuff.update(t);
  });

  const shots = [
    { name: 'section: across the lake, down through 200 ft of water to the soft mud; the pillar sinks', from: CUT.s2, to: CUT.s3, in: 'whip', foreground: true, mood: SUN, shadow: 50, pace: 'push',
      T: [CUT.s2, W.washington, W.feet200, W.soft, W.pillar, CUT.s3],
      pos: [[-46, 12, 18], [-30, 5.5, 18], [-12, -3, 16], [-6, -7.6, 15], [-3, -7.2, 15.6], [-2.6, -7.1, 15.3]],
      look: [[-16, 0, -8], [-9, -2.5, -6], [-6, -5.2, -3], [-2, -9.6, -3], [1.0, -8.0, -4], [1.3, -8.3, -4]],
      fov: [42, 42, 40, 40, 42, 42], focus: [38, 32, 16, 15, 20, 19.5], K: 40, band: 0.03 },
  ];
  const labels = [
    ['LAKE WASHINGTON', { at: [0, 3.6, -4], from: W.lake, to: W.but - 0.05, size: 0.05 }],
    ['200+ FT DEEP', { at: [-4.6, -4.2, 0.3], from: W.feet200, to: W.soft - 0.05, size: 0.055 }],
    ['SOFT MUD', { at: [-1.0, -11.4, 0.5], from: W.soft, to: W.no - 0.05, size: 0.055 }],
    ['NO PILLAR', { at: [-0.6, -5.4, 0.4], from: W.stand, to: CUT.s3 - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
