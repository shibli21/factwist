// 102 place: the reveal, in the town hall's council chamber lit gold. "You see, in Prussia, nobody questioned an
// officer. Not a soldier, not a mayor. So nobody looked at the man, only at the uniform. Not one of them even noticed
// the missing badge." The longest flight of the video (9.2 s), one push:
//   the Prussian eagle banner on "Prussia"; down to the captain in the middle of a ring of soldiers, the mayor and the
//   treasurer on "officer"; the soldiers snap a salute on "soldier", the mayor and the treasurer on "mayor"; on
//   "looked" the man steps out of the uniform, in his vest and socks, and the UNIFORM STAYS STANDING, still saluted
//   (nobody turns to the man); the push lands on the empty uniform on "uniform" and ends on the pale empty circle on
//   its cap on "badge" while the man strolls off.
//
// Local space: floor y = 0; the uniform stands at the origin facing +z; the ring behind and beside it; the back wall
// with the banner at z = -4.2.
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, lathe } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { LOOK, soldierLook, rifle, makeEmptyUniform, sabre, inked, signBoard } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const GOLD = { ...MOOD.R_ROOM, sunDir: new THREE.Vector3(0.35, 0.75, 0.56).normalize(), sun: '#ffd88a', sunI: 2.6, top: '#9a5418', hor: '#ffc860', gnd: '#5a3010', haze: '#e8a848', hazeD: 0.006, charTint: '#fff2cc', bloom: 1.05, sat: 1.36, vig: 0.22 };
const BZ = -4.2;

function eagleTex() {
  return canvasTex(512, 768, (c, w, h) => {
    c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#151318'; c.fillRect(0, 0, w, 40); c.fillRect(0, h - 40, w, 40);
    const cx = w / 2, cy = 330;
    c.fillStyle = '#151318';
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(cx + s * 40, cy - 40);
      for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.32; c.lineTo(cx + s * (70 + Math.cos(a) * 170), cy + Math.sin(a) * 170 - 20); c.lineTo(cx + s * (60 + Math.cos(a + 0.16) * 120), cy + Math.sin(a + 0.16) * 120 - 10); }
      c.lineTo(cx + s * 30, cy + 90); c.fill();
    }
    c.beginPath(); c.ellipse(cx, cy + 40, 52, 110, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(cx, cy - 95, 40, 0, 7); c.fill();
    c.beginPath(); c.moveTo(cx + 30, cy - 105); c.lineTo(cx + 70, cy - 90); c.lineTo(cx + 34, cy - 78); c.fillStyle = '#f2c14a'; c.fill();
    c.fillStyle = '#f2c14a'; c.fillRect(cx - 32, cy - 160, 64, 26); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(cx - 22 + i * 22, cy - 162, 9, 0, 7); c.fill(); }
    c.fillStyle = '#151318'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 20, cy + 140); c.lineTo(cx + s * 60, cy + 200); c.lineTo(cx + s * 10, cy + 180); c.fill(); }
    c.fillStyle = '#151318'; c.font = '900 84px "Arial Black", sans-serif'; c.textAlign = 'center'; c.fillText('PRUSSIA', cx, h - 90);
  });
}
function goldWallTex() {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#c8762a'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,230,160,0.18)';
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 128 + (j % 2 ? 64 : 0), y = j * 128 + 64; c.beginPath(); c.moveTo(x, y - 40); c.lineTo(x + 26, y); c.lineTo(x, y + 40); c.lineTo(x - 26, y); c.fill(); }
  }, { repeat: [5, 2] });
}

export function buildReveal() {
  const g = new THREE.Group();
  // ---- the chamber ----
  const wall = mapped(goldWallTex(), 0.8);
  g.add(M(new THREE.PlaneGeometry(14, 12), mapped(F.parquetTex('#a8642a', 9), 0.4), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(14, 6), wall, { at: [0, 3, BZ] }));
  for (const x of [-4.6, 4.6]) g.add(M(new THREE.PlaneGeometry(12, 6), wall, { at: [x, 3, 0], rot: [0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(14, 12), matte('#f2dca0'), { at: [0, 5.2, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(14, 1.1), F.wood('#6a2e12', 5), { at: [0, 0.55, BZ + 0.01] }));
  // the eagle banner of Prussia, hanging from a gilt rod
  g.add(inked(M(cyl(0.04, 2.6, 10), brass(0.15), { at: [0, 4.65, BZ + 0.15], rot: [0, 0, Math.PI / 2] }), 0.006));
  for (const s of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.08, 12, 10), brass(0.15), { at: [s * 1.33, 4.65, BZ + 0.15] }));
  const banner = new THREE.PlaneGeometry(2.0, 3.0, 1, 12);
  { const p = banner.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getY(i) + 1.5) * 2.2) * 0.04); banner.computeVertexNormals(); }
  g.add(M(banner, new THREE.MeshStandardMaterial({ map: eagleTex(), roughness: 0.7, side: THREE.DoubleSide }), { at: [0, 3.1, BZ + 0.18] }));
  // columns with gilt capitals, gilt portraits, chandeliers, palms, a red carpet, benches of the council
  for (const x of [-3.2, 3.2]) for (const z of [-3.2, 1.6]) {
    const col = G(inked(M(cyl(0.26, 4.8, 24), paint('#f6ead2', { roughness: 0.3 }), { at: [0, 2.4, 0] })), inked(M(rbox(0.7, 0.3, 0.7, 0.04), metal('#f2c14a', 0.2), { at: [0, 4.85, 0] })), inked(M(rbox(0.66, 0.25, 0.66, 0.04), paint('#f6ead2', { roughness: 0.3 }), { at: [0, 0.125, 0] })));
    at(col, x, 0, z); g.add(col);
  }
  for (const [x, ry, i] of [[-4.55, Math.PI / 2, 1], [4.55, -Math.PI / 2, 2]]) {
    const p = F.framed(1.0, 1.3, (c, w, h) => { c.fillStyle = ['#2a4a3a', '#4a2a3a'][i - 1]; c.fillRect(0, 0, w, h); c.fillStyle = '#fbf6ec'; c.beginPath(); c.arc(w / 2, h * 0.4, w * 0.2, 0, 7); c.fill(); c.fillStyle = '#24407e'; c.beginPath(); c.ellipse(w / 2, h * 0.95, w * 0.35, h * 0.33, 0, 0, 7); c.fill(); }, { gilt: true, seed: i });
    p.rotation.y = ry; p.position.set(x, 2.6, -1.0); g.add(p);
  }
  for (const [x, z] of [[-1.8, -1.0], [1.8, -1.0]]) { const pd = F.pendant({ drop: 1.2, r: 0.26, lit: true }); at(pd, x, 5.2, z); g.add(pd); }
  for (const [x, z, i] of [[-1.8, -1.0, 14], [1.8, -1.0, 14], [0, 1.6, 10]]) { const l = new THREE.PointLight('#ffc860', i, 8, 1.6); l.position.set(x, 3.6, z); g.add(l); }
  const carpet = M(new THREE.PlaneGeometry(1.6, 9), matte('#b5262c', 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.006, 0.3], cast: false });
  g.add(carpet);
  for (const x of [-0.8, 0.8]) g.add(M(new THREE.PlaneGeometry(0.06, 9), metal('#f2c14a', 0.25), { rot: [-Math.PI / 2, 0, 0], at: [x, 0.008, 0.3], cast: false }));
  const palm = (x, z) => { const p = G(inked(M(cyl(0.26, 0.55, 18, 0.2), paint('#c8762a', { roughness: 0.35 }), { at: [0, 0.275, 0] }))); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; p.add(inked(M(new THREE.ConeGeometry(0.12, 0.9, 6), matte('#3f8a3a', 0.8), { at: [Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3], rot: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] }), 0.006)); } at(p, x, 0, z); g.add(p); };
  palm(-3.9, -3.5); palm(3.9, -3.5); palm(-3.9, 2.4); palm(3.9, 2.4);
  for (const x of [-2.6, 2.6]) { const b = G(inked(M(rbox(0.5, 0.06, 2.2, 0.02), F.wood('#6a2e12', 2), { at: [0, 0.45, 0] })), inked(M(rbox(0.08, 0.6, 2.2, 0.02), F.wood('#6a2e12', 2), { at: [x < 0 ? -0.22 : 0.22, 0.75, 0] }))); for (const z of [-0.9, 0.9]) b.add(inked(M(rbox(0.45, 0.42, 0.06, 0.01), F.wood('#6a2e12', 2), { at: [0, 0.21, z] }), 0.006)); at(b, x, 0, -2.4); g.add(b); }
  g.add(at(F.lightShaft({ from: [-0.9, 0.9, 4.6, 5.0], dirn: [0, -0.8, 0.6], len: 5.5, color: '#ffe0a0', opacity: 0.045 }), 0, 0, BZ + 0.6));

  // ---- the ring, the man and the uniform ----
  const cast = makeCast(g, { ground: () => 0 });
  const ring = [
    ['s0', soldierLook(0), [1.4, -0.75]], ['s1', soldierLook(1), [-1.4, -0.75]], ['s2', soldierLook(2), [2.1, -1.75]], ['s3', soldierLook(3), [-2.1, -1.75]],
    ['mayor', LOOK.mayor, [0.78, -1.55]], ['treasurer', LOOK.treasurer, [-0.78, -1.55]],
  ].map(([name, look, [x, z]]) => {
    const r = cast.add(name, makeStickman(look), { at: [x, 0, z], yaw: Math.atan2(-x, -z) * 0.9, face: 'stern' });
    if (name[0] === 's') { const rf = rifle({ seed: x > 0 ? 1 : 2 }); g.add(rf); cast.attach(rf, -10, r.actor.sockets.body, { pos: [-0.12, -0.33, -0.26], rot: [0.12, 0, 0.3] }); }
    return { r, name };
  });
  // the man (vest and socks) and the empty uniform share one pose until he steps out of it
  const man = cast.add('man', makeStickman(LOOK.vest), { at: [0, 0, 0], yaw: 0, face: 'smug', idle: 0, touch: ['uniform'] });
  const uni = cast.add('uniform', makeEmptyUniform(), { at: [0, 0, 0], yaw: 0, idle: 0, touch: ['man'] });
  const sb = sabre(); g.add(sb);
  cast.attach(sb, -10, uni.actor.sockets.body, { pos: [0.21, 0.02, -0.02], rot: [0.62, 0, 0.12] });
  const OUT = W.looked - 0.2;
  man.at(OUT).shuffleTo([-0.75, 0, 0.75], { speed: 0.9, yaw: 0.3 }).face('smug');
  man.at(W.man - 0.05).gag('alert', { dur: 0.7 }).face('happy');
  man.at(W.uniform3 + 0.1).walkTo([-3.6, 0, 1.4], { speed: 1.1 });
  for (const { r, name } of ring) {
    if (name[0] === 's') r.at(W.officer - 0.15 + (name === 's1' ? 0.05 : 0)).salute(Infinity, { face: 'stern' });
    else r.at(W.officer + 0.15 + (name === 'treasurer' ? 0.06 : 0)).salute(Infinity, { face: 'calm' });
  }

  const shots = [
    // 14. THE REVEAL, the longest flight: the banner on "Prussia", down to the ring on "officer", the salutes on
    // "soldier" and "mayor", the man steps out on "looked" (lands on him on "man"), the empty uniform on "uniform",
    // the empty circle on its cap on "badge"
    { name: 'reveal: nobody looked at the man, only at the uniform', from: CUT.reveal, to: CUT.cell2, in: 'dissolve', mood: GOLD, shadow: 9, hazeD: 0.005, tight: true,
      T: [CUT.reveal, W.prussia, W.officer, W.man, W.uniform3, W.badge2, CUT.cell2],
      pos: [[0, 3.3, 8.6], [0, 3.1, 7.6], [0.05, 2.2, 5.3], [-0.15, 1.8, 4.1], [-0.05, 1.72, 3.5], [0, 1.66, 2.5], [0, 1.66, 2.45]],
      look: [[0, 2.25, -1.0], [0, 2.2, -1.0], [0, 1.4, -0.6], [-0.25, 1.3, 0.0], [0, 1.4, 0.1], [0, 1.58, 0.3], [0, 1.58, 0.3]],
      fov: [46, 44, 46, 44, 38, 28, 28], focus: [9.6, 8.6, 5.7, 4.1, 3.4, 2.2, 2.15], K: [40, 50, 65, 80, 90, 120, 120], band: 0.04, pace: 'push' },
  ];
  return { g, cast, shots, update(t) { cast.update(t); } };
}
