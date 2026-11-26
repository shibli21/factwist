// 009 place: the COURT of King Charles II, candle-lit, about 1660. Four visits, each its own flight:
//   shot 1  (CUT.s1-s2)   the hook, a flash-forward: the strong man's hammer comes down on the drop and bounces off
//   shot 2  (CUT.s2-s3)   earlier: Prince Rupert carries the drops up to the throne; the king holds one up to the light
//   shot 4  (CUT.s4-s5)   the strong man lays the drop on the anvil and swings three times; the court laughs at him;
//                         Rupert reaches past him, pinches the tail, and the whole drop bursts into powder
//   shot 7  (CUT.s7-end)  after: the hammer beside the heap of powder, the strong man on the floor, Rupert's new drop
// Local space: floor y = 0, the throne on its dais at the back (z = -6), the hall opens toward +z where the camera is.
// The anvil stands in front of the dais at ANV. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pebbles, signTex, scatter, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { sparks, puffs, glint, smoke, shatter } from '@kit/toy/fx.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { makeDrop, dropAxis, wig, crown, morion, sledge, cushion, throne, canopy, dais, anvil, candelabrum, flames, tapestry, column, bench, marbleTex, gold, velvet, F } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const between = (t, a, b) => t >= a && t < b;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// candle-lit hall: a warm key from high front-left (the hall has no ceiling in shot), deep plum shadows
export const COURT = {
  ...MOOD.ROOM, sunDir: dir(-32, 52), sun: '#ffdcaa', sunI: 2.7,
  top: '#4a2c34', hor: '#d9b285', gnd: '#3a2622', glow: 0.7, disc: 0, envI: 0.95,
  haze: '#6e4c44', hazeD: 0.016, charTint: '#fff1da', charShadow: [0.68, 0.58, 0.62], bloom: 0.75, exposure: 1.0, sat: 1.1,
};
const COURT_HOOK = { ...COURT, sunDir: dir(-10, 46), sunI: 3.0 };

// ---- measures ----
const X0 = -7, X1 = 7, ZB = -7.5, ZF = 7, H = 6.4;
const ANV = V(-0.9, 0, -1.9); // the anvil stump's centre
const R = 0.05, LEN = 0.36, CURL = 0.06; // the drop
const STRIKE = [1.5, 19.55, 21.95, 26.45]; // the hammer lands (hook, swing 1, 2, 3); a sound sits on each
const T_LAY = 18.1; // the drop leaves his hand and lies on the anvil
const T_PINCH = 29.3, T_SNAP = 31.62; // Rupert's fingers close on the tail; the tail snaps and the drop bursts
const T_GRAB = 7.15; // the king takes a drop from the cushion

export function buildCourt() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ================= the hall =================
  const ft = marbleTex(8, 3);
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
  ft.repeat.set((X1 - X0) / 4, (ZF - ZB) / 4);
  g.add(M(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), new THREE.MeshPhysicalMaterial({ map: ft, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (ZF + ZB) / 2], cast: false }));
  // the carpet runner up to the dais, with a gold border
  const runT = canvasTex(256, 1024, (c, w, h) => {
    c.fillStyle = '#8e1c2a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d9a640'; c.fillRect(0, 0, 22, h); c.fillRect(w - 22, 0, 22, h);
    c.fillStyle = '#5e1019'; c.fillRect(30, 0, 8, h); c.fillRect(w - 38, 0, 8, h);
    for (let y = 40; y < h; y += 110) { c.fillStyle = '#d9a640'; c.beginPath(); c.moveTo(w / 2, y); c.lineTo(w / 2 + 30, y + 40); c.lineTo(w / 2, y + 80); c.lineTo(w / 2 - 30, y + 40); c.closePath(); c.fill(); }
  });
  g.add(M(new THREE.PlaneGeometry(1.7, 10.5), mapped(runT, 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, 0.75], cast: false }));
  const plaster = matte('#b89e84', 0.92), panelW = F.wood('#5a3420', 301, 0.5, 0.4);
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  g.add(box(X0 - 0.3, X1 + 0.3, 0, H, ZB - 0.3, ZB, plaster), box(X0 - 0.3, X0, 0, H, ZB, ZF, plaster), box(X1, X1 + 0.3, 0, H, ZB, ZF, plaster));
  // the entrance wall behind the camera's first view: gilt double doors and two tall lit windows
  g.add(box(X0 - 0.3, X1 + 0.3, 0, H, ZF, ZF + 0.3, plaster), box(X0, X1, 0, 1.3, ZF - 0.06, ZF, panelW), box(X0, X1, H - 0.5, H - 0.3, ZF - 0.25, ZF, gold(0.35)));
  for (const sx of [-1, 1]) {
    const leaf = G(M(rbox(1.05, 3.3, 0.08, 0.02), F.wood('#5a3420', 305, 0.4, 0.6), { at: [0, 1.65, 0] }));
    for (const y of [0.8, 2.3]) leaf.add(M(rbox(0.75, 1.0, 0.03, 0.01), F.wood('#6a3e26', 306, 0.4, 0.6), { at: [0, y, 0.05] }), M(rbox(0.8, 1.05, 0.02, 0.005), gold(0.3), { at: [0, y, 0.035] }));
    leaf.add(M(new THREE.SphereGeometry(0.05, 12, 8), gold(0.2), { at: [-sx * 0.42, 1.55, 0.07] }));
    leaf.position.set(sx * 0.54, 0, ZF - 0.06);
    leaf.rotation.y = Math.PI;
    g.add(leaf);
    const win = new THREE.Group();
    win.position.set(sx * 3.6, 0, ZF - 0.04);
    win.rotation.y = Math.PI;
    win.add(M(new THREE.PlaneGeometry(1.4, 3.0), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe6b8').multiplyScalar(1.6) }), { at: [0, 3.1, -0.01], cast: false }));
    for (let i = 0; i <= 4; i++) win.add(M(rbox(1.44, 0.05, 0.06, 0.01), F.wood('#4a2a18', 307, 0.4, 0.6), { at: [0, 1.6 + i * 0.75, 0.02] }));
    for (const x of [-0.7, 0, 0.7]) win.add(M(rbox(0.06, 3.05, 0.06, 0.01), F.wood('#4a2a18', 307, 0.4, 0.6), { at: [x, 3.1, 0.02] }));
    win.add(M(rbox(1.7, 0.1, 0.25, 0.02), gold(0.3), { at: [0, 1.55, 0.06] }));
    g.add(win);
    const L = new THREE.PointLight('#ffe2b0', 3, 7, 2);
    L.position.set(sx * 3.6, 3.0, ZF - 1.0);
    g.add(L);
  }
  g.add(M(rbox(2.5, 0.35, 0.12, 0.02), gold(0.25), { at: [0, 3.5, ZF - 0.08] }));
  // oak wainscot round the walls and a gilt rail
  g.add(box(X0, X1, 0, 1.3, ZB, ZB + 0.06, panelW), box(X0, X0 + 0.06, 0, 1.3, ZB, ZF, panelW), box(X1 - 0.06, X1, 0, 1.3, ZB, ZF, panelW));
  for (const [x0, x1, z0, z1] of [[X0, X1, ZB + 0.06, ZB + 0.1], [X0 + 0.06, X0 + 0.1, ZB, ZF], [X1 - 0.1, X1 - 0.06, ZB, ZF]]) g.add(box(x0, x1, 1.28, 1.34, z0, z1, gold(0.3)));
  g.add(scatter(rbox(0.5, 0.8, 0.02, 0.01), F.wood('#6a3e26', 302, 0.45, 0.5), 22, (i, d) => { d.position.set(X0 + 0.5 + i * 0.62, 0.62, ZB + 0.075); }, { cast: false }));
  g.add(box(X0, X1, H - 0.5, H - 0.3, ZB, ZB + 0.25, gold(0.35))); // cornice
  // the dais, the cloth of estate and the throne
  const ds = dais(3.6, 2.2);
  ds.position.set(0, 0, -5.6);
  g.add(ds);
  const cop = canopy(2.6, 3.6);
  cop.position.set(0, 0.3, ZB + 0.12);
  g.add(cop);
  const th = throne();
  th.position.set(0, 0.3, -6.0);
  g.add(th);
  // tapestries, columns, candelabra, a chandelier, benches, a side table with the cushion
  for (const [x, z, ry, s] of [[-4.3, ZB + 0.12, 0, 1], [4.3, ZB + 0.12, 0, 2], [X0 + 0.12, -3.2, Math.PI / 2, 3], [X1 - 0.12, -3.2, -Math.PI / 2, 4], [X0 + 0.12, 1.6, Math.PI / 2, 5], [X1 - 0.12, 1.6, -Math.PI / 2, 6]]) {
    const tp = tapestry(2.4, 3.0, s);
    tp.position.set(x, 4.75, z);
    tp.rotation.y = ry;
    g.add(tp);
  }
  for (const z of [-6.9, -4.6, -0.6, 3.6]) for (const s of [-1, 1]) g.add(at(column(H - 0.5, 0.26), s * 6.62, 0, z));
  for (const x of [-2.2, -1.4, 1.4, 2.2]) g.add(at(column(H - 0.5, 0.2), x, 0, ZB + 0.25));
  const candles = [];
  const stand = (x, z, h = 1.75) => { const c = candelabrum(h, 5); c.position.set(x, 0, z); g.add(c); for (const f of c.userData.flames) candles.push([f[0] + x, f[1], f[2] + z]); };
  stand(-2.05, -4.25); stand(2.05, -4.25); stand(-4.4, -6.6, 1.9); stand(4.4, -6.6, 1.9); stand(-4.0, 0.8); stand(4.0, 0.8); stand(-2.9, -4.9, 1.6); stand(3.0, -0.9, 1.6);
  // chandelier over the anvil: a gilt hoop of candles on chains
  const ch = new THREE.Group();
  ch.position.set(-0.4, 3.9, -2.4);
  g.add(ch);
  ch.add(M(new THREE.TorusGeometry(0.75, 0.035, 8, 40), gold(0.22), { rot: [Math.PI / 2, 0, 0] }), M(lathe([[0, -0.3], [0.12, -0.15], [0.08, 0.1], [0.03, 0.3]], 16), gold(0.22)));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; ch.add(M(cyl(0.006, 2.6, 4), matte('#2a2224', 0.5), { at: [Math.cos(a) * 0.37, 1.3, Math.sin(a) * 0.37], rot: [Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28], cast: false })); }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ch.add(M(cyl(0.017, 0.15, 10), matte('#f3ead4', 0.5), { at: [Math.cos(a) * 0.75, 0.1, Math.sin(a) * 0.75] }), M(lathe([[0.04, 0], [0.03, 0.025]], 10), gold(0.2), { at: [Math.cos(a) * 0.75, 0.01, Math.sin(a) * 0.75] }));
    candles.push([ch.position.x + Math.cos(a) * 0.75, ch.position.y + 0.18, ch.position.z + Math.sin(a) * 0.75]);
  }
  const fl = flames(candles);
  g.add(fl.g);
  timed.push((t) => fl.update(t));
  // candle light: a few warm lamps (no shadows; the key light casts them)
  for (const [x, y, z, i] of [[-2.05, 1.9, -4.25, 2.4], [2.05, 1.9, -4.25, 2.4], [-0.4, 3.6, -2.4, 5.5], [-4.0, 1.9, 0.8, 2], [4.0, 1.9, 0.8, 2], [0, 2.4, -6.4, 2.2]]) {
    const L = new THREE.PointLight('#ffc27a', i, 7.5, 2);
    L.position.set(x, y, z);
    g.add(L);
  }
  for (const [x, z, ry] of [[-3.4, -2.2, Math.PI / 2], [3.5, -2.0, -Math.PI / 2], [-3.4, 0.6, Math.PI / 2], [3.5, 0.9, -Math.PI / 2]]) g.add(at(bench(1.6), x, 0, z, ry));
  const side = F.smallTable({ w: 0.6, d: 0.42, h: 0.78, base: '#5a3420', shelf: false });
  side.position.set(0.55, 0, -2.85);
  g.add(side);
  const cush2 = cushion(0.4, 0.28); // the cushion, with the drops that are left, on the side table (shots 4 and 7)
  cush2.position.set(0.55, 0.78, -2.85);
  cush2.rotation.y = 0.2;
  g.add(cush2);
  // a Turkey carpet under the benches, and the royal plaque over the cloth of estate
  g.add(at(F.rug(2.2, 1.4, { seed: 7, field: '#24438f', border: '#7c1424', cream: '#e0c48a' }), -3.4, 0, -0.8, Math.PI / 2));
  const plaque = M(new THREE.PlaneGeometry(1.5, 0.42), mapped(signTex(['CHARLES II'], { w: 768, h: 216, bg: '#1d2248', fg: '#f2c54e', border: '#f2c54e' }), 0.5), { at: [0, 4.35, ZB + 0.16], cast: false });
  g.add(plaque, M(rbox(1.6, 0.5, 0.04, 0.01), gold(0.25), { at: [0, 4.35, ZB + 0.13] }));
  // a few rose petals on the floor (scatter), so the marble is not bare
  const pr = rng(9);
  g.add(scatter(new THREE.CircleGeometry(0.02, 6).rotateX(-Math.PI / 2), matte('#c22c3c', 0.8), 120, (i, d) => { d.position.set(-2.5 + pr() * 5, 0.003, -4.4 + pr() * 6); d.rotation.y = pr() * 6; d.scale.set(1, 1, 0.5 + pr()); }, { cast: false }));
  const grit = pebbles([-1.4, -2.5, -0.4, -1.3], 60, 4, ['#d9d2c6', '#c9c0b4', '#e8e2d6']); // grit round the anvil
  g.add(grit);

  // ================= the anvil, the drops, the hammer =================
  const anv = anvil();
  anv.position.copy(ANV);
  anv.rotation.y = -Math.PI / 2; // horn toward the camera; the long face runs along z
  anv.scale.set(1.3, 1, 1.3);
  g.add(anv);
  const TOP = anv.userData.top;
  // the drop on the anvil: head at the front of the face, tail back along it toward the strong man
  const DROP_YAW = -Math.PI / 2 + 0.2, DROP_TILT = 0.08;
  const onAnvil = new THREE.Object3D();
  onAnvil.position.set(ANV.x, TOP + R * 0.98, ANV.z + 0.16);
  onAnvil.rotation.set(0, DROP_YAW, DROP_TILT, 'YXZ');
  onAnvil.updateMatrix();
  const drop = makeDrop({ R, len: LEN, curl: CURL });
  g.add(drop);
  const localPt = (o, p) => V(...p).applyMatrix4(o.matrix);
  const HEAD = localPt(onAnvil, [0, 0, 0]);
  const PINCH = localPt(onAnvil, dropAxis(-LEN * 0.82, R, LEN, CURL));
  const TIP = localPt(onAnvil, dropAxis(-LEN, R, LEN, CURL));
  // the snapped tip, a separate sliver that leaves with Rupert's fingers
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.06, R * 0.03, LEN * 0.16, 8), drop.children[1].material);
  g.add(tip);
  // the powder: a low glittering heap where the drop was (after the burst)
  const heap = new THREE.Group();
  const hr = rng(21);
  heap.add(scatter(new THREE.SphereGeometry(0.0045, 6, 4), matte('#ffffff', 0.4, { emissive: '#d8ecff', emissiveIntensity: 0.45 }), 700, (i, d) => { const a = hr() * 6.283, rr = Math.pow(hr(), 0.7) * 0.15; d.position.set(Math.cos(a) * rr * 1.4, 0.002 + hr() * 0.016 * Math.max(0, 1 - rr / 0.12), Math.sin(a) * rr * 0.8); }));
  heap.add(scatter(new THREE.TetrahedronGeometry(0.009, 0), new THREE.MeshPhysicalMaterial({ color: '#e8f6ff', roughness: 0.05, metalness: 0.3, envMapIntensity: 2.5, emissive: '#9fd8ff', emissiveIntensity: 0.35 }), 260, (i, d) => { const a = hr() * 6.283, rr = Math.sqrt(hr()) * 0.17; d.position.set(Math.cos(a) * rr * 1.3, 0.004 + hr() * 0.016 * (1 - rr / 0.17), Math.sin(a) * rr * 0.9); d.rotation.set(hr() * 6, hr() * 6, hr() * 6); d.scale.set(1, 0.3, 0.7); }));
  heap.position.set(HEAD.x, TOP + 0.001, HEAD.z - 0.1);
  heap.rotation.y = Math.PI / 2;
  g.add(heap);
  // the drops on the presentation cushion (shot 2): the king takes the first
  const cush = cushion(0.42, 0.3);
  g.add(cush);
  const cDrops = [[0.06, 0.05, 0.3], [-0.02, -0.07, -0.25], [-0.1, 0.06, 0.1]].map(([x, z, ry]) => {
    const d = makeDrop({ R: R * 0.9, len: LEN * 0.9, curl: CURL });
    d.position.set(x, 0.07 + R * 0.85, z);
    d.rotation.set(0, ry, 0.1, 'YXZ');
    cush.add(d);
    return d;
  });
  for (const [x, z, ry] of [[0.08, 0.02, 0.4], [-0.08, -0.05, -0.3]]) { const d = makeDrop({ R: R * 0.9, len: LEN * 0.9, curl: CURL }); d.position.set(x, 0.07 + R * 0.85, z); d.rotation.set(0, ry, 0.1, 'YXZ'); cush2.add(d); }
  const kDrop = makeDrop({ R: R * 0.9, len: LEN * 0.9, curl: CURL }); // the one in the king's hand (takes over from cDrops[0])
  g.add(kDrop);
  const rDrop = makeDrop({ R: R * 0.9, len: LEN * 0.9, curl: CURL }); // Rupert's fresh drop in the last shot
  g.add(rDrop);
  const ham = sledge(0.42);
  g.add(ham);
  const restHam = new THREE.Object3D(); // shot 7: the hammer lies across the anvil beside the powder
  restHam.position.set(ANV.x - 0.12, TOP + 0.04, ANV.z + 0.12);
  restHam.rotation.set(0, 0.5, -Math.PI / 2 + 0.06, 'YXZ');
  restHam.updateMatrix();

  // ================= the people =================
  const KING = { costume: { kind: 'suit', jacket: '#a3202e', shirt: '#f4efe2', tie: '#f4efe2', square: '#f2c54e', pin: '#f2c54e' }, hair: 'bald', moustache: true };
  const RUPERT = { costume: { kind: 'suit', jacket: '#24438f', shirt: '#f4efe2', tie: '#f4efe2', square: '#c4162a' }, hair: 'bald', moustache: true, scarf: '#d9a640' };
  const GUARD = { D: 0.68, costume: { kind: 'uniform', cloth: '#b3262a', shirt: '#e9d9b8', tie: '#e9d9b8', belt: '#2a1d18', ribbons: false }, hair: 'short', hairColor: '#2a1d18', moustache: true };
  const COURTIERS = [
    ['c1', { costume: { kind: 'suit', jacket: '#2e7d6f', tie: '#f4efe2', square: '#f2c54e' }, hair: 'bald' }, '#c9a25a', [2.3, 0, -2.75], -1.25],
    ['c2', { costume: { kind: 'suit', jacket: '#6a3a8a', tie: '#f4efe2' }, hair: 'bald', glasses: true }, '#b8b2aa', [2.85, 0, -1.75], -1.45],
    ['c3', { costume: { kind: 'plain', color: '#e07a8a', button: '#f2c54e' }, hair: 'bun', hairColor: '#7a3a22' }, null, [2.15, 0, -3.75], -0.95],
    ['c4', { costume: { kind: 'suit', jacket: '#c98a2e', tie: '#f4efe2' }, hair: 'bald' }, '#5a3a24', [-3.15, 0, -0.95], 1.3],
    ['c5', { costume: { kind: 'suit', jacket: '#3f6a3c', tie: '#c4162a' }, hair: 'bald', moustache: true }, '#2a1d18', [-2.85, 0, -2.45], 1.15],
  ];
  const king = makeStickman(KING), rupert = makeStickman(RUPERT), guard = makeStickman(GUARD);
  wig(king, '#1c1416', { length: 1.35 });
  crown(king);
  wig(rupert, '#4a2c1c', { length: 1.3 });
  morion(guard);
  const kR = cast.add('king', king, { at: [0, 0.3, -5.93], yaw: 0, face: 'calm' });
  const rR = cast.add('rupert', rupert, { at: [0, 0, 0.6], yaw: Math.PI, face: 'calm' });
  const gR = cast.add('guard', guard, { at: [ANV.x, 0, ANV.z - 1.17], yaw: 0, face: 'stern' });
  const court = COURTIERS.map(([name, look, wigC, pos, yaw]) => {
    const a = makeStickman(look);
    if (wigC) wig(a, wigC, { length: 1.15 });
    return cast.add(name, a, { at: pos, yaw, face: 'smug' });
  });
  const guardSkull = guard.head.children[0].material.uniforms.uColor.value, PALE = new THREE.Color('#ffffff'), RED = new THREE.Color('#ff7466');

  // ---- the king: seated all along; he takes a drop and holds it up to the light (shot 2) ----
  kR.at(-10).sit({ seat: 0.57, feetY: 0.19, feet: 0.55, lean: 0.02 });
  const kingRest = (t) => kR.at(t).reach([0.4, 1.17, -5.82], { hand: 'L', grip: false, in: 0.4 }).reach([-0.4, 1.17, -5.82], { hand: 'R', grip: false, in: 0.4 });
  kingRest(-10);
  // shot 2
  const presented = (t) => seg(t, 5.25, 5.85); // Rupert lifts the cushion toward the king
  const cushPose = new THREE.Object3D();
  const cushAt = (t, o = cushPose) => { // the cushion is carried in front of Rupert's chest; driven here, not by a hand socket
    const r = rR.rootAt(t), k = ease(presented(t)) * (t < CUT.s3 ? 1 : 0);
    const fwd = 0.36 + 0.26 * k, up = 0.98 + 0.08 * k;
    o.position.set(r.x + Math.sin(r.yaw) * fwd, r.y + up, r.z + Math.cos(r.yaw) * fwd);
    o.rotation.set(0, r.yaw, 0);
    o.updateMatrix();
    return o;
  };
  rR.at(-10).stand({ at: [0, 0, -0.6], yaw: Math.PI });
  rR.at(CUT.s2 - 0.25).walkTo([0, 0, -4.25], { speed: 1.5, yaw: Math.PI }).then.walkTo([0, 0.15, -4.7], { speed: 0.8, yaw: Math.PI });
  const edge = (side) => (t) => { const o = cushAt(t, new THREE.Object3D()); return V(side * 0.2, 0.03, 0).applyMatrix4(o.matrix).toArray(); };
  rR.at(CUT.s2 - 0.4).reach(edge(1), { hand: 'L', grip: false, hold: CUT.s3 - CUT.s2 + 0.2 }).reach(edge(-1), { hand: 'R', grip: false, hold: CUT.s3 - CUT.s2 + 0.2 });
  rR.at(W.toy - 0.2).lookAt(kR, { dur: 5.5 }).face('smug');
  rR.at(W.rupert).says(0.8);
  rR.at(T_GRAB + 0.45).walkTo([1.5, 0, -3.8], { speed: 1.1, yaw: 2.6 });
  const grab = (() => { cushAt(T_GRAB); cDrops[0].updateMatrix(); return V(0, 0, 0).applyMatrix4(cDrops[0].matrix).applyMatrix4(cushPose.matrix); })();
  const HOLD_UP = V(-0.5, 1.45, -5.42); // he holds it up between his face and the candles
  kR.at(W.king - 0.4).lookAt(() => cushAt(W.king, new THREE.Object3D()).position.toArray(), { dur: 1.6 });
  kR.at(T_GRAB - 0.5).reach(grab.toArray(), { hand: 'R', hold: 0.6, in: 0.45 });
  kR.at(T_GRAB + 0.1).reach(HOLD_UP.toArray(), { hand: 'R', hold: 4.6, in: 0.5 });
  kR.at(T_GRAB + 0.3).lookAt(() => kDrop.position.toArray(), { dur: 4.2 }).face('think');
  kR.at(W.head + 0.4).face('wide');
  // shot 4: he watches, laughs at the strong man, gasps at the burst
  kR.at(CUT.s4).lookAt(() => [ANV.x, 1.0, ANV.z]).face('smug');
  kR.at(W.laughing - 0.1).laugh(2.0);
  kingRest(T_GRAB + 5.3);
  kR.at(T_SNAP + 0.15).gasp(1.4);
  kingRest(T_SNAP + 1.7);
  kR.at(CUT.s7).laugh(2.4);

  // ---- the strong man ----
  // hook: at the strike spot, already winding up
  const SPOT = [ANV.x - 0.05, 0, ANV.z + 0.16 - 0.98];
  const shoulderW = (r, side = 'R') => { const sx = side === 'L' ? 1 : -1, s = guard.spec; return V(sx * s.shoulder[0], s.hipY + s.shoulder[1], s.shoulder[2]).applyAxisAngle(V(0, 1, 0), r.yaw).add(V(r.x, r.y, r.z)); };
  const FACE_END = V(HEAD.x, HEAD.y + R + 0.12, HEAD.z); // where the end of the handle must be when the face lands on the drop
  // the right fist sits one handle-length from FACE_END, on the line back toward the shoulder (the arms stay bent)
  const strikeHand = () => { const S = shoulderW({ x: SPOT[0], y: 0, z: SPOT[2], yaw: 0 }); const d = S.clone().sub(FACE_END).normalize(); return FACE_END.clone().addScaledVector(d, ham.userData.handle).toArray(); };
  const HAND_AT = strikeHand();
  const CARRY = { hand: 'R', carry: [0.85, -0.55, 0.18] };
  gR.at(-10).stand({ at: SPOT, yaw: 0 });
  gR.at(-10).carry(CARRY);
  gR.at(0.55).swing(HAND_AT, { at: STRIKE[0], wind: 0.8, lift: 1.0, back: 0.3, rebound: 0.55, after: 0.6, both: true });
  gR.at(STRIKE[0] + 0.35).flinch(0.7);
  gR.at(STRIKE[0] + 0.5).face('shock', 1.2);
  gR.at(2.0).wave({ hand: 'L', dur: 0.6, high: 0.2 });
  gR.at(0.0).lookAt(HEAD.toArray(), { dur: 2.2 });
  gR.at(2.12).carry(CARRY);
  // shot 2: standing guard beside the dais, no hammer
  gR.at(CUT.s2 - 0.05).stand({ at: [-2.3, 0, -4.0], yaw: 0.5 });
  gR.at(CUT.s2 - 0.05).handsOnHips().face('stern');
  // shot 4: behind the anvil, the drop up in his left hand, laughing
  gR.at(CUT.s4 - 0.3).stand({ at: SPOT, yaw: 0 });
  gR.at(CUT.s4 - 0.3).carry(CARRY);
  gR.at(CUT.s4 - 0.3).reach([SPOT[0] + 0.3, 1.5, SPOT[2] + 0.32], { hand: 'L', hold: T_LAY - 0.5 - CUT.s4, in: 0.3 });
  gR.at(W.laughs - 0.3).laugh(1.2);
  gR.at(W.glass - 0.25).lookAt([-0.3, 1.5, -0.9], { dur: 1.15 }).face('smug').says(0.9);
  const LAY_HAND = TIP.toArray();
  gR.at(T_LAY - 0.45).reach(LAY_HAND, { hand: 'L', hold: 0.55, in: 0.4 });
  gR.at(T_LAY - 0.6).lookAt(HEAD.toArray(), { dur: 1.2 });
  gR.at(18.75).swing(HAND_AT, { at: STRIKE[1], wind: 0.65, lift: 0.95, back: 0.3, rebound: 0.5, after: 0.6, both: true });
  gR.at(STRIKE[1] - 0.6).lookAt(HEAD.toArray(), { dur: 2.0 });
  gR.at(STRIKE[1] + 0.4).face('wide', 1.0);
  gR.at(STRIKE[1] + 0.65).carry(CARRY);
  gR.at(21.05).swing(HAND_AT, { at: STRIKE[2], wind: 0.75, lift: 1.05, back: 0.35, rebound: 0.55, after: 0.6, both: true }).face('angry');
  gR.at(STRIKE[2] + 0.5).face('shock', 0.8);
  gR.at(STRIKE[2] + 0.65).carry(CARRY);
  gR.at(22.6).lookAt(() => court[0].headStage(22.6).toArray(), { dur: 1.9 }).face('worried');
  gR.at(W.red - 0.1).lookAt([ANV.x + 0.35, 1.4, ANV.z + 1.0], { dur: 0.7 }).face('angry');
  gR.at(25.25).swing(HAND_AT, { at: STRIKE[3], wind: 1.07, lift: 1.25, back: 0.55, rebound: 0.7, after: 0.75, both: true });
  gR.at(25.25).lookAt(HEAD.toArray(), { dur: 2.0 });
  gR.at(STRIKE[3] + 0.3).flinch(0.6);
  gR.at(STRIKE[3] + 0.4).face('shock', 1.2);
  gR.at(STRIKE[3] + 0.8).carry(CARRY);
  gR.at(27.9).lookAt(rR, { dur: 1.6 }).face('stern');
  gR.at(T_PINCH).lookAt(PINCH.toArray(), { dur: 2.6 });
  gR.at(T_SNAP + 0.05).flinch(0.7).face('shock', 2.2);
  // shot 7: down on the floor by the stump, beaten
  gR.at(CUT.s7 - 0.1).stand({ at: [ANV.x - 0.62, 0, ANV.z + 0.22], yaw: 0.6 });
  gR.at(CUT.s7 - 0.08).sit({ seat: 0.12, feet: 0.75, lean: -0.06 });
  gR.at(CUT.s7 - 0.08).face('sad').lookAt(() => [ANV.x, TOP, ANV.z]);
  gR.at(CUT.s7 - 0.08).reach([ANV.x - 0.82, 0.16, ANV.z + 0.12], { hand: 'R', grip: false }).reach([ANV.x - 0.36, 0.2, ANV.z + 0.5], { hand: 'L', grip: false });

  // ---- Rupert in shot 4: watching, then he reaches past and pinches the tail ----
  const RSPOT = [0.75, 0, -3.35];
  const PSPOT = [PINCH.x + 0.48, 0, PINCH.z - 0.5];
  rR.at(CUT.s4 - 0.25).stand({ at: RSPOT, yaw: -1.2 });
  rR.at(CUT.s4 - 0.25).handsOnHips().lookAt(() => gR.headStage(CUT.s4).toArray()).face('smug');
  rR.at(W.laughing).nod(2);
  rR.at(27.6).walkTo(PSPOT, { speed: 1.15, yaw: Math.atan2(PINCH.x - PSPOT[0], PINCH.z - PSPOT[2]) });
  rR.at(28.2).lookAt(PINCH.toArray(), { dur: 4.2 }).face('calm');
  const pinchAt = (t) => { const s = seg(t, T_SNAP - 0.06, T_SNAP + 0.06); return [PINCH.x + 0.01 * s, PINCH.y + 0.035 * s - 0.004, PINCH.z + 0.02 * s]; };
  rR.at(T_PINCH - 0.42).reach(pinchAt, { hand: 'R', hold: T_SNAP + 0.5 - T_PINCH, in: 0.4 });
  rR.at(T_SNAP + 0.25).reach([PSPOT[0] - 0.05, 1.32, PSPOT[2] + 0.35], { hand: 'R', hold: 2.2, in: 0.4 });
  rR.at(T_SNAP + 0.1).face('smug').lookAt([0.6, 1.5, 1.2], { dur: 2 });
  // shot 7: holding up a fresh drop, pleased with himself
  rR.at(CUT.s7 - 0.1).stand({ at: [ANV.x + 1.25, 0, ANV.z + 0.05], yaw: -0.55 });
  rR.at(CUT.s7 - 0.1).reach([ANV.x + 1.08, 1.42, ANV.z + 0.32], { hand: 'R', hold: 4, in: 0.01 }).face('smug');
  rR.at(CUT.s7 - 0.1).lookAt(() => rDrop.position.toArray(), { dur: 1.6 });
  rR.at(W.dies).lookAt([0.4, 1.5, 1.6], { dur: 1.4 }).says(0.7);

  // ---- the courtiers ----
  court.forEach((c, i) => {
    const home = COURTIERS[i][3];
    c.at(CUT.s2 - 0.2).stand({ at: [[3.4, 3.95, 3.0, 3.6, 4.2][i], 0, [-1.2, -2.2, -3.2, -0.2, -1.1][i]], yaw: -1.35 });
    c.at(CUT.s2 - 0.2).lookAt(() => rR.headStage(CUT.s2 + 3).toArray());
    c.at(CUT.s4 - 0.2).stand({ at: home, yaw: COURTIERS[i][4] });
    c.at(CUT.s4 - 0.2).lookAt(() => gR.headStage(20).toArray());
    c.at(W.laughs + 0.15 * i).laugh(1.0);
    c.at(STRIKE[2] + 0.25 + 0.08 * i).laugh(0.9);
    c.at(W.laughing - 0.3 + 0.12 * i).laugh(2.3);
    if (i === 1) c.at(W.laughing + 0.2).point(gR, { hand: 'R', hold: 1.5 });
    c.at(T_SNAP + 0.1 + 0.07 * i).gasp(1.3);
    c.at(CUT.s7 + 0.1 * i).laugh(1.8);
  });

  // ================= props driven by time =================
  const _m = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _p = new THREE.Vector3();
  const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _w = new THREE.Vector3();
  // pose of a hand socket in place space, as a matrix
  const handM = (sock, out) => { g.updateMatrixWorld(true); _inv.copy(g.matrixWorld).invert(); sock.updateWorldMatrix(true, false); return out.multiplyMatrices(_inv, sock.matrixWorld); };
  const gripTail = (d) => new THREE.Matrix4().compose(V(0, d.userData.len * 0.82, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), V(1, 1, 1)); // tail in the fist, head up the forearm
  const kGrip = gripTail(kDrop), gGrip = gripTail(drop), rGrip = gripTail(rDrop);
  const setFrom = (o, m) => { m.decompose(o.position, o.quaternion, o.scale); };
  const blendTo = (o, mA, mB, k) => { const a = new THREE.Vector3(), b = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), s = new THREE.Vector3(); mA.decompose(a, qa, s); mB.decompose(b, qb, s); o.position.lerpVectors(a, b, k); o.quaternion.slerpQuaternions(qa, qb, k); o.scale.set(1, 1, 1); };
  const hm = new THREE.Matrix4(), hm2 = new THREE.Matrix4();
  // the hammer: its handle starts in the right fist; it points up the forearm while he swings, at the drop as it lands,
  // and straight up beside him while he carries it. The face (+z of the head) is kept turned down.
  const hamDir = (t, Hp, fore) => {
    let aim = 0, act = 0;
    const segs = [[0.55, STRIKE[0]], [18.75, STRIKE[1]], [21.05, STRIKE[2]], [25.25, STRIKE[3]]];
    for (const [a, ts] of segs) { act = Math.max(act, seg(t, a, a + 0.25) * (1 - seg(t, ts + 0.35, ts + 0.75))); aim = Math.max(aim, 1 - clamp01(Math.abs(t - ts) / (t < ts ? 0.09 : 0.3))); }
    _w.set(0.1, 1, 0.12).normalize(); // carried upright
    _w.lerp(fore, act).normalize();
    _z.copy(FACE_END).sub(Hp).normalize();
    return _w.lerp(_z, aim).normalize();
  };
  timed.push((t) => {
    const show4 = between(t, CUT.s4, CUT.s5), show1 = t < CUT.s2, show7 = t >= CUT.s7;
    anv.visible = show1 || show4 || show7;
    gR.actor.g.visible = true;
    // the drop: on the anvil in shot 1; in shot 4 in his hand, laid down, pinched, then gone
    drop.visible = show1 || (show4 && t < T_SNAP);
    tip.visible = show1 || (show4 && t < T_SNAP + 2.2);
    if (show4 && t < T_LAY) {
      handM(guard.sockets.handL, hm).multiply(gGrip);
      if (t > T_LAY - 0.15) blendTo(drop, hm, onAnvil.matrix, ease(seg(t, T_LAY - 0.15, T_LAY)));
      else setFrom(drop, hm);
    } else setFrom(drop, onAnvil.matrix);
    // the tip sliver: at the end of the tail, then in Rupert's fingers after the snap
    drop.updateMatrix();
    const tipM = new THREE.Matrix4().compose(V(...dropAxis(-LEN * 0.9, R, LEN, CURL)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), V(1, 1, 1));
    if (show4 && t >= T_SNAP) { handM(rupert.sockets.handR, hm2); hm2.multiply(new THREE.Matrix4().makeTranslation(0, 0.035, 0.0)); setFrom(tip, hm2); } else setFrom(tip, hm.multiplyMatrices(drop.matrix, tipM));
    heap.visible = (show4 && t >= T_SNAP) || show7;
    heap.scale.setScalar(show7 ? 1 : Math.max(0.01, ease(seg(t, T_SNAP + 0.05, T_SNAP + 0.6))));
    // the cushion and the king's drop
    cush.visible = between(t, CUT.s2, CUT.s3);
    setFrom(cush, cushAt(t).matrix);
    cDrops[0].visible = t < T_GRAB;
    kDrop.visible = between(t, CUT.s2, CUT.s3) && t >= T_GRAB;
    if (kDrop.visible) {
      handM(king.sockets.handR, hm).multiply(kGrip);
      cDrops[0].updateMatrix();
      hm2.multiplyMatrices(cushAt(t).matrix, cDrops[0].matrix);
      blendTo(kDrop, hm2, hm, ease(seg(t, T_GRAB, T_GRAB + 0.3)));
      setFrom(cush, cushAt(t).matrix);
    }
    cush2.visible = side.visible = show4 || show7;
    grit.visible = anv.visible;
    rDrop.visible = show7;
    if (show7) { handM(rupert.sockets.handR, hm).multiply(rGrip); setFrom(rDrop, hm); }
    // the hammer
    ham.visible = show1 || show4 || show7;
    if (show7) setFrom(ham, restHam.matrix);
    else {
      handM(guard.sockets.handR, hm);
      _p.setFromMatrixPosition(hm);
      const J = guard.J, el = V(J.E.R.x, J.E.R.y, J.E.R.z).applyMatrix4(guard.g.matrix), hd = V(J.H.R.x, J.H.R.y, J.H.R.z).applyMatrix4(guard.g.matrix);
      const fore = hd.clone().sub(el).normalize();
      _y.copy(hamDir(t, _p, fore));
      _w.set(0, -1, 0).addScaledVector(V(Math.sin(gR.rootAt(t).yaw), 0, Math.cos(gR.rootAt(t).yaw)), 0.25);
      _z.copy(_w).addScaledVector(_y, -_w.dot(_y));
      if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1);
      _z.normalize();
      _x.crossVectors(_y, _z);
      _m.makeBasis(_x, _y, _z);
      ham.quaternion.setFromRotationMatrix(_m);
      ham.position.copy(_p);
    }
    // the strong man goes red in the face from "red-faced" until the burst
    const red = show4 ? ease(seg(t, W.red - 0.15, W.red + 0.35)) * (1 - ease(seg(t, T_SNAP + 0.2, T_SNAP + 0.8))) : 0;
    guardSkull.copy(PALE).lerp(RED, red);
    // who is in the hall when
    const shown = { king: true, rupert: !show1, guard: true };
    for (const r of cast.roles) r.actor.g.visible = shown[r.name] ?? !show1;
  });

  // ---- effects ----
  const sp = sparks(), dust = puffs(), sh = shatter();
  g.add(sp.g, dust.g, sh.g);
  STRIKE.forEach((ts, i) => {
    const big = i === 0 || i === 3;
    sp.burst(ts, [HEAD.x, HEAD.y + R * 0.9, HEAD.z], { count: big ? 26 : 14, speed: big ? 3.4 : 2.4, life: 0.42, streak: 0.035, width: 0.006, gravity: 6, dir: [0, 0.6, 0.4], cone: 0.9, seed: 3 + i });
    dust.burst(ts, [HEAD.x, TOP + 0.02, HEAD.z], { count: 4, size: 0.12, color: '#d8d0c6', life: 0.6, spread: 0.12, opacity: 0.35, seed: 11 + i, flash: big ? 0.05 : 0.03, flashColor: '#fff0c0' });
  });
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.03, e.pos[2]], { count: 2, size: 0.16, color: '#c8b8a8', life: 0.5, spread: 0.12, opacity: 0.18, seed: Math.round(e.t * 100) });
  // the burst: the whole drop goes at once, head to tail; glass dust hangs over the anvil
  sh.burst(T_SNAP, [TIP.x, TIP.y, TIP.z], { along: [HEAD.x - TIP.x, HEAD.y - TIP.y, HEAD.z - TIP.z], count: 320, size: 0.007, speed: 1.6, life: Infinity, floor: TOP + 0.003, gravity: 7, dir: [0, 1, 0.3], cone: 0.95, dust: 10, dustSize: 0.1, seed: 4 });
  sh.burst(T_SNAP + 0.01, [HEAD.x, HEAD.y, HEAD.z], { count: 160, size: 0.009, speed: 2.4, life: Infinity, floor: TOP + 0.003, gravity: 7, dir: [0, 1, 0.2], cone: 1, dust: 8, dustSize: 0.14, seed: 5 });
  const glintHead = () => [HEAD.x + 0.01, HEAD.y + R * 0.7, HEAD.z + R * 0.5];
  const stars = glint([
    { at: glintHead, size: 0.09, t0: 0.4 },
    { at: glintHead, size: 0.14, t0: STRIKE[0] + 0.3 },
    { at: () => kDrop.position.toArray(), size: 0.09, t0: W.clear - 0.05 },
    { at: () => kDrop.position.toArray(), size: 0.07, t0: W.head + 0.1 },
    { at: glintHead, size: 0.1, t0: W.chip - 0.05 },
    { at: glintHead, size: 0.09, t0: W.nothing },
    { at: glintHead, size: 0.12, t0: W.still },
    { at: () => rDrop.position.toArray(), size: 0.1, t0: W.pinch - 0.1 },
    { at: [0.0, 1.07, -6.1], size: 0.35, t0: 3.6 }, // the throne's crest
    { at: [-2.05, 1.6, -4.25], size: 0.3, t0: 4.9 },
  ]);
  g.add(stars.g);
  const candleSmoke = smoke({ at: [-0.4, 4.2, -2.4], rate: 3, life: 4, rise: 0.3, drift: [0.05, 0.02], size: [0.15, 1.2], color: ['#d8c8c0', '#b8a8a8'], opacity: 0.1, seed: 3 });
  g.add(candleSmoke.g);
  timed.push((t) => { sp.update(t); dust.update(t); sh.update(t); stars.update(t); candleSmoke.update(t); });

  // a small camera shake on each blow (pure function of t)
  const shake = (t, pos, look) => {
    let k = 0;
    for (const ts of STRIKE) if (t >= ts && t < ts + 0.35) k = Math.max(k, (1 - (t - ts) / 0.35) * (ts === STRIKE[0] || ts === STRIKE[3] ? 0.02 : 0.012));
    if (!k) return;
    const s = Math.sin(t * 95), c = Math.cos(t * 77);
    pos.x += s * k; pos.y += c * k; look.x += s * k * 0.6; look.y += c * k * 0.6;
  };

  const HX = HEAD.x, HY = HEAD.y, HZ = HEAD.z;
  const shots = [
    // the hook: close on the drop as the hammer comes down, then back to see the strong man stung
    { name: 'court: the hammer loses', from: CUT.s1, to: CUT.s2, in: 'cut', mood: COURT_HOOK, shadow: 4, adjust: shake,
      T: [CUT.s1, 1.0, STRIKE[0], 2.0, CUT.s2],
      pos: [[HX + 0.55, HY + 0.22, HZ + 1.05], [HX + 0.68, HY + 0.32, HZ + 1.3], [HX + 0.85, HY + 0.45, HZ + 1.62], [HX + 1.15, HY + 0.62, HZ + 2.2], [HX + 1.3, HY + 0.7, HZ + 2.5]],
      look: [[HX, HY + 0.05, HZ], [HX, HY + 0.15, HZ - 0.1], [HX, HY + 0.3, HZ - 0.3], [HX - 0.05, HY + 0.5, HZ - 0.6], [HX - 0.05, HY + 0.52, HZ - 0.65]],
      fov: [32, 34, 37, 40, 41], focus: [1.2, 1.5, 1.9, 2.6, 2.95], K: [34, 34, 34, 40, 40], band: 0.15 },
    // earlier: from the dais, Rupert comes up the hall with the drops; round to the king holding one up
    { name: 'court: Rupert brings the drops to the king', from: CUT.s2, to: CUT.s3, in: 'flash', mood: COURT, shadow: 10,
      T: [CUT.s2, W.y1660 + 0.4, W.rupert + 0.3, W.toy + 0.2, W.king + 0.3, W.tadpole, W.clear + 0.3, W.head, W.tail, CUT.s3],
      pos: [[-1.1, 2.6, -5.2], [-1.3, 2.3, -5.1], [-2.2, 2.0, -5.6], [-2.3, 1.8, -5.6], [-1.9, 1.7, -4.2], [-1.65, 1.66, -3.75], [-1.55, 1.65, -3.62], [-1.5, 1.65, -3.6], [-1.47, 1.65, -3.6], [-1.45, 1.65, -3.6]],
      look: [[0, 1.2, -0.8], [0, 1.2, -2.0], [0, 1.25, -3.6], [-0.05, 1.2, -5.0], [-0.1, 1.35, -5.7], [-0.3, 1.45, -5.55], [-0.32, 1.5, -5.5], [-0.34, 1.52, -5.5], [-0.34, 1.52, -5.5], [-0.34, 1.52, -5.5]],
      fov: [40, 38, 36, 34, 32, 31, 30, 29, 29, 29], focus: [4.6, 3.4, 2.4, 2.0, 2.4, 2.3, 2.3, 2.3, 2.3, 2.3], K: 36, band: 0.08 },
    // ONE flight: the strong man, the anvil, three blows, the laughing court, the red face, the pinch, the burst
    { name: 'court: three blows, a pinch, powder', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: COURT, shadow: 6, adjust: shake,
      T: [CUT.s4, W.laughs, W.glass + 0.2, W.lays + 0.2, STRIKE[1] - 0.2, W.chip - 0.4, W.chip + 0.3, STRIKE[2], W.laughing, W.red + 0.2, W.everything, STRIKE[3] + 0.2, W.reaches + 0.2, W.pinches + 0.3, W.fingers, T_SNAP + 0.1, W.bursts, CUT.s5],
      pos: [[1.2, 1.7, 0.6], [0.9, 1.65, 0.4], [0.5, 1.6, 0.2], [-0.1, 1.45, -0.3], [1.0, 1.6, 0.6], [-0.55, 1.02, -1.05], [-0.5, 1.0, -1.0], [1.2, 1.6, 0.8],
        [0.2, 1.7, 0.9], [0.1, 1.6, 0.3], [0.6, 0.85, 0.2], [0.8, 0.95, 0.4], [-0.5, 1.5, 0.5], [-2.2, 1.6, -0.6], [-2.25, 1.58, -0.56], [-2.25, 1.6, -0.55], [-2.45, 1.5, -0.3], [-2.6, 1.6, -0.1]],
      look: [[-0.8, 1.2, -2.3], [-0.8, 1.22, -2.3], [-0.85, 1.25, -2.3], [-0.9, 1.0, -1.95], [-0.9, 1.15, -2.2], [HX, HY, HZ], [HX, HY + 0.01, HZ], [-0.9, 1.15, -2.2],
        [2.2, 1.2, -2.7], [-0.95, 1.35, -2.6], [-0.9, 1.35, -2.4], [-0.9, 1.1, -2.2], [-0.6, 1.1, -2.4], [-0.85, 1.2, -2.0], [-0.85, 1.2, -2.0], [-0.85, 1.22, -2.0], [-0.9, 1.0, -1.85], [-0.9, 1.05, -1.9]],
      fov: [34, 33, 31, 33, 38, 30, 30, 38, 40, 34, 42, 42, 38, 40, 40, 40, 40, 40],
      focus: [3.6, 3.3, 3.0, 1.9, 3.4, 0.85, 0.8, 3.6, 4.4, 3.2, 3.1, 3.2, 3.0, 2.05, 2.05, 2.05, 2.25, 2.5], K: 34, band: 0.12 },
    // after: the hammer, the powder, the strong man on the floor, and Rupert with a new drop
    { name: 'court: stops a hammer, dies to a pinch', from: CUT.s7, to: CUT.end, in: 'flash', mood: COURT, shadow: 6,
      T: [CUT.s7, W.hammer3, W.dies, W.pinch, CUT.end],
      pos: [[HX + 0.4, HY + 0.25, HZ + 0.75], [HX + 0.6, HY + 0.4, HZ + 1.1], [HX + 1.5, HY + 0.65, HZ + 2.5], [HX + 2.1, HY + 0.75, HZ + 3.2], [HX + 2.2, HY + 0.77, HZ + 3.38]],
      look: [[HX, HY, HZ - 0.1], [HX + 0.05, HY + 0.05, HZ - 0.1], [HX + 0.5, HY + 0.3, HZ], [HX + 1.05, HY + 0.4, HZ - 0.15], [HX + 1.08, HY + 0.42, HZ - 0.15]],
      fov: [32, 33, 34, 34, 34], focus: [0.9, 1.2, 2.7, 3.35, 3.5], K: 34, band: 0.12 },
  ];
  const ld = (o) => () => { g.updateMatrixWorld(true); const v = o.getWorldPosition(new THREE.Vector3()); return g.worldToLocal(v).toArray(); };
  const tailMid = () => { g.updateMatrixWorld(true); const v = V(-kDrop.userData.len * 0.55, 0, kDrop.userData.curl * 0.3).applyMatrix4(kDrop.matrixWorld); return g.worldToLocal(v).toArray(); };
  const labels = [
    ['1660', { at: [0.55, 1.75, -1.7], from: W.y1660, to: W.rupert + 0.6, size: 0.07, icon: 'tri', rim: '#f2c54e' }],
    ['HEAD', { at: ld(kDrop), from: W.head, to: CUT.s3 - 0.05, size: 0.045, icon: 'dot', lean: 0.03 }],
    ['TAIL', { at: tailMid, from: W.tail, to: CUT.s3 - 0.05, size: 0.045, icon: 'dot', lean: -0.06 }],
    ['NOT A CHIP', { at: [HX + 0.02, HY + 0.07, HZ], from: W.chip - 0.1, to: STRIKE[2] - 0.6, size: 0.048, icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}
