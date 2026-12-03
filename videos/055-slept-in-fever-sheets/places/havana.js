// 055 place: a HAVANA STREET. A cobbled street along z between pastel colonial house fronts (left face at x = -4.5,
// right at x = 4.5), palms and a church tower at the far end. Three visits, at three spots along it:
//   s2    3.4  (z 0)    the old belief: two doctors in white coats; one holds a patient's sheet at arm's length over
//                       a fire basket, the other points at it ("sheets and clothes?")
//   s5   30.7  (z -30)  1900: a man reads the paper aloud at a café; "Mosquitoes? Silly and nonsensical." The table laughs
//   s9   60.7  (z -60)  1901: men tip out water barrels and cover them; the mosquitoes fly off; the fever almost gone
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, iron, brass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, signTex, pebbles, lathe } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, fire, smoke } from '@kit/toy/fx.js';
import { waterJet } from '@kit/toy/jet.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { DOCTORS, READER, CAFE, WORKERS, havanaFront, palm, barrel, barrelLid, cafeTable, newspaper, linenHeap, linenTex, cobbleTex, mosquito, flap } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const XL = -4.5, XR = 4.5;
const between = (t, a, b) => t >= a && t < b;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function street(g) {
  const ct = cobbleTex(3, '#a8957e'); ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(4, 60);
  g.add(M(new THREE.PlaneGeometry(XR - XL, 130), mapped(ct, 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -45], cast: false }));
  for (const x of [XL + 0.6, XR - 0.6]) g.add(M(new THREE.PlaneGeometry(1.2, 130), matte('#c9b89a', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [x, 0.003, -45], cast: false }));
  g.add(pebbles([XL + 1.3, -100, XR - 1.3, 12], 900, 4, ['#8a7a66', '#9a8a72', '#6a5a4a']));
  const cols = [['#e9b8a0', '#3a8a7a'], ['#9ccfd0', '#b0603a'], ['#f2d58a', '#3a6a9a'], ['#b8d49a', '#8a3a4a'], ['#e8c8d8', '#2f7a5a'], ['#f0e0c0', '#4a6aa0']];
  let k = 0;
  for (let z = 10; z > -100; z -= 8.2) for (const [x, yaw] of [[XL, Math.PI / 2], [XR, -Math.PI / 2]]) {
    const [c, s] = cols[k++ % cols.length];
    const f = havanaFront({ w: 8, h: 7.5 + (k % 3) * 0.8, color: c, shutter: s, seed: k, balcony: k % 3 !== 1 });
    at(f, x, 0, z - 4.1, yaw);
    g.add(f);
  }
  // the far end: a little plaza with palms and a church tower
  for (const [x, z, h, s] of [[-2.2, -96, 8, 1], [2.4, -98, 9, 2], [0, -104, 7.5, 3]]) g.add(at(palm(h, s), x, 0, z));
  const tower = G(M(rbox(4, 14, 4, 0.1), mapped(cobbleTex(9, '#e8dcc0'), 0.9), { at: [0, 7, 0] }), M(new THREE.ConeGeometry(2.6, 3.5, 4), paint('#b0603a', { roughness: 0.5 }), { at: [0, 15.7, 0], rot: [0, Math.PI / 4, 0] }));
  tower.add(M(rbox(1.2, 2, 0.2, 0.05), matte('#2a2228'), { at: [0, 11, 2.02] }));
  g.add(at(tower, 0, 0, -112));
  // lamp posts down the street
  for (let z = 6; z > -90; z -= 12) for (const x of [XL + 0.9, XR - 0.9]) {
    g.add(M(cyl(0.06, 3.4, 8), iron(), { at: [x, 1.7, z] }), M(rbox(0.3, 0.4, 0.3, 0.04), matte('#2a2a30'), { at: [x, 3.55, z] }), M(new THREE.ConeGeometry(0.26, 0.2, 4), iron(), { at: [x, 3.85, z], rot: [0, Math.PI / 4, 0] }));
  }
}

export function buildHavana() {
  const g = new THREE.Group(), timed = [];
  street(g);
  const cast = makeCast(g, { ground: () => 0 });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ================= s2: the old belief (z 0) =================
  const BZ = [-1.55, 1.9]; // the fire basket
  const basket = G(M(lathe([[0.05, 0], [0.32, 0.05], [0.4, 0.32], [0.36, 0.36], [0.05, 0.08]], 18), iron(0.5), { at: [0, 0.55, 0] }));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; basket.add(M(cyl(0.025, 0.62, 6), iron(0.5), { at: [Math.cos(a) * 0.22, 0.29, Math.sin(a) * 0.22], rot: [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3] })); }
  for (let i = 0; i < 5; i++) basket.add(M(rbox(0.35, 0.06, 0.06, 0.02), matte(i % 2 ? '#3a2a22' : '#5a3a2a', 0.9), { at: [(i - 2) * 0.06, 0.8, (i % 3 - 1) * 0.08], rot: [0, i * 0.7, 0] }));
  at(basket, BZ[0], 0, BZ[1]);
  g.add(basket);
  const fl = fire({ at: [BZ[0], 0.88, BZ[1]], size: 0.5, from: -5, to: 200, smoke: false });
  const sm = smoke({ at: [BZ[0], 1.2, BZ[1]], rate: 6, life: 3, rise: 0.8, drift: [0.25, -0.2], size: [0.3, 1.4], color: ['#d8d2d4', '#b8b2b8'], opacity: 0.3, seed: 4 });
  g.add(fl.g, sm.g);
  const glowL = new THREE.PointLight('#ff9a4a', 3, 5, 2); glowL.position.set(BZ[0], 1.3, BZ[1]); g.add(glowL);
  timed.push((t) => { fl.update(t); sm.update(t); glowL.intensity = 3 * (0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 7.3)); });
  // a bundle of a patient's clothes and bedding by the doorway; a second doctor's bag
  const heap = linenHeap(17, { w: 0.9, d: 0.6, h: 0.35 });
  at(heap, XL + 0.8, 0, -0.9);
  g.add(heap);
  // the sheet held at arm's length: hangs from the hand (its top corner) and sways
  const sg = new THREE.PlaneGeometry(0.55, 0.85, 8, 10);
  sg.translate(0.2, -0.42, 0);
  const sheetBase = sg.attributes.position.array.slice();
  const sheet = M(sg, mapped(linenTex('#e6dcc6', 41, true), 0.9, { side: THREE.DoubleSide }));
  sheet.userData.floats = sheet.userData.noCollide = true; // (it hangs from his fingers)
  const SHP = [-1.92, 1.3, 1.98]; // where his fingers pinch the sheet's corner, at arm's length toward the fire
  const held = new THREE.Group(); held.add(sheet); held.position.set(...SHP); held.rotation.y = 0.35; held.userData.floats = true; g.add(held);
  timed.push((t) => {
    const p = sg.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) { const d = -sheetBase[i + 1]; p[i + 2] = 0.05 * d * Math.sin(d * 5 - t * 3.1) + 0.02 * Math.sin(sheetBase[i] * 8 + t * 2.3); }
    sg.attributes.position.needsUpdate = true; sg.computeVertexNormals();
  });
  const d1 = add('doc1', DOCTORS[0], { at: [-2.25, 0, 1.55], yaw: 0.45, face: 'stern' });
  d1.at(-5).reach((t) => [SHP[0], SHP[1] + 0.015 * Math.sin(t * 3.1), SHP[2]], { hand: 'L', hold: 100 });
  d1.at(-5).lookAt([BZ[0] + 0.3, 1.1, BZ[1] - 0.2], { dur: 8 });
  d1.at(W.sheets - 0.2).lookAt([-0.6, 1.6, 6.5], { dur: 1.5 }).face('angry');
  const d2 = add('doc2', DOCTORS[1], { at: [-0.75, 0, -0.35], yaw: -0.25, face: 'stern' });
  d2.at(-5).lookAt([SHP[0], 1.0, SHP[2]], { dur: 8 });
  d2.at(W.doctors + 0.3).point([SHP[0] + 0.1, 0.95, SHP[2]], { hand: 'R', hold: 2.2 }).says(1.8);
  d2.at(W.sheets).lookAt([-0.6, 1.6, 6.5], { dur: 1.2 }).nod(1);
  // passers-by further down the street
  const p1 = add('pass1', CAFE[2], { at: [1.8, 0, -9], yaw: Math.PI, face: 'calm' });
  p1.at(CUT.s2 - 1).walkTo([1.4, 0, -16], { speed: 1.0 });

  // ================= s5: the café (z -30) =================
  const CZ = -30.2, CX = 2.75;
  // the café front: a striped awning, a sign, potted plants
  const awn = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4efe2' : '#c84a3a'; c.fillRect((i * w) / 8, 0, w / 8, h); } });
  awn.wrapS = THREE.RepeatWrapping; awn.repeat.set(3, 1);
  g.add(M(new THREE.BoxGeometry(1.7, 0.04, 6), mapped(awn, 0.6), { at: [XR - 0.85, 2.95, CZ], rot: [0, 0, 0.28] }));
  for (const z of [CZ - 2.8, CZ + 2.8]) g.add(M(cyl(0.035, 2.85, 8), iron(), { at: [XR - 1.62, 1.42, z] }));
  g.add(M(new THREE.PlaneGeometry(2.2, 0.55), mapped(signTex(['CAFÉ CENTRAL'], { w: 768, h: 190, bg: '#2a3a2e', fg: '#f2d48a', border: '#f2d48a' }), 0.5), { at: [XR - 0.02, 3.45, CZ], rot: [0, -Math.PI / 2, 0], cast: false }));
  for (const z of [CZ - 2.5, CZ + 2.3]) g.add(M(lathe([[0, 0], [0.18, 0], [0.24, 0.42], [0, 0.42]], 16), paint('#b8603a', { roughness: 0.5 }), { at: [XR - 0.35, 0, z] }), M(new THREE.SphereGeometry(0.32, 12, 10), matte('#4a7a3a', 0.8), { at: [XR - 0.35, 0.72, z] }));
  const tb = cafeTable();
  at(tb, CX, 0, CZ);
  g.add(tb);
  const tb2 = cafeTable();
  at(tb2, CX + 0.4, 0, CZ - 2.2);
  g.add(tb2);
  const seats = [[CX - 0.42, CZ - 0.55, 0.45], [CX + 0.42, CZ - 0.58, -0.25], [CX + 0.66, CZ + 0.15, -1.25]];
  const men = seats.map(([x, z, yaw], i) => {
    const ch = F.sideChair({ seat: 0.46, base: F.WALNUT, pad: '#2f4a3b' });
    at(ch, x, 0, z, yaw);
    g.add(ch);
    const r = add('cafe' + i, CAFE[i], { at: [x, 0, z], yaw, face: 'calm' });
    r.at(-5).sit({ seat: 0.46 });
    return r;
  });
  const reader = add('reader', READER, { at: [CX - 0.95, 0, CZ + 0.4], yaw: 0.75, face: 'smug' });
  const paper = newspaper();
  g.add(paper);
  reader.at(-5).hold(paper, { hand: 'R', grip: { pos: [0.16, 0.06, 0.02], rot: [0, -0.2, 0] }, carry: [0.05, 0.05, 0.62] });
  reader.at(-5).reach(() => { const p = paper.localToWorld(new THREE.Vector3(-0.16, 0.18, 0.0)); return g.worldToLocal(p).toArray(); }, { hand: 'L', hold: 100 });
  reader.at(-5).lookAt(paper, { dur: W.mosq2 + 5 });
  reader.at(W.read).says(0.7);
  reader.at(W.mosq2).says(W.nonsensical + 0.5 - W.mosq2);
  reader.at(W.silly - 0.1).lookAt([CX - 0.6, 1.6, CZ + 5], { dur: 1.2 }).face('smug');
  reader.at(W.nonsensical + 0.1).lookAt(men[0], { dur: 2 }).face('laugh');
  men.forEach((r, i) => {
    r.at(-5).lookAt(reader, { dur: W.nonsensical + 5 });
    r.at(W.nonsensical - 0.05 + i * 0.12).laugh(1.6);
  });

  // ================= s9: the barrels (z -60) =================
  const B1 = [-2.25, -59.4], B2 = [-1.15, -61.0], B3 = [-2.4, -62.4];
  const b1 = barrel({ seed: 3 }), b2 = barrel({ seed: 5 }), b3 = barrel({ seed: 7 });
  const tip = new THREE.Group(); // b1 tips over its +x edge
  tip.position.set(B1[0] + 0.3, 0, B1[1]);
  b1.position.set(-0.3, 0, 0);
  tip.add(b1);
  at(b2, B2[0], 0, B2[1]);
  at(b3, B3[0], 0, B3[1]);
  g.add(tip, b2, b3);
  const lid3 = barrelLid(0.27); at(lid3, B3[0], 0.84, B3[1]); g.add(lid3);
  const lid2 = barrelLid(0.27); g.add(lid2);
  const TIP0 = W.havana2 - 0.2, TIP1 = TIP0 + 1.1;
  const ang = (t) => { const u = Math.min(1, Math.max(0, (t - TIP0) / (TIP1 - TIP0))); return -1.2 * u * u * (3 - 2 * u); };
  timed.push((t) => { tip.rotation.z = ang(t); });
  const rimPt = (dx, t) => { const v = new THREE.Vector3(-0.3 + dx, 0.86, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), ang(t)); return [tip.position.x + v.x, v.y, tip.position.z + v.z]; };
  const jet = waterJet({ from: (t) => { const p = rimPt(0.28, t); return [p[0] + 0.05, p[1] - 0.02, p[2]]; }, to: [B1[0] + 1.6, 0.0, B1[1] + 0.1], arc: -0.2, r: [0.12, 0.2], on: [TIP0 + 0.6, W.vanished], speed: 4, color: '#a8d8e8', seed: 3 });
  g.add(jet.g);
  const splash = puffs();
  g.add(splash.g);
  for (let k = 0; k < 6; k++) splash.burst(TIP0 + 0.8 + k * 0.32, [B1[0] + 1.6, 0.05, B1[1] + 0.1], { count: 4, size: 0.28, color: '#d8eef4', life: 0.5, spread: 0.3, opacity: 0.5, rise: 0.4, seed: 40 + k });
  timed.push((t) => { jet.update(t); splash.update(t); });
  const wk1 = add('wk1', WORKERS[0], { at: [B1[0] - 0.2, 0, B1[1] - 0.66], yaw: 0.3, face: 'stern' });
  const LET = TIP0 + 0.45; // he gives the barrel its push, then lets it go over
  const rimBack = (dx) => (t) => { const p = rimPt(dx, Math.min(t, LET)); return [p[0], p[1] + 0.05, p[2] - 0.27]; };
  wk1.at(-5).reach(rimBack(-0.12), { hand: 'R', hold: LET + 5 }).reach(rimBack(0.14), { hand: 'L', hold: LET + 5 });
  wk1.at(-5).lookAt([B1[0], 0.8, B1[1]], { dur: 100 });
  const wk2 = add('wk2', WORKERS[1], { at: [B2[0] + 0.12, 0, B2[1] - 0.52], yaw: 0.15, face: 'calm' });
  wk2.at(-5).hold(lid2, { hand: 'R', grip: { pos: [0, 0.03, 0.1], rot: [Math.PI / 2, 0, 0] }, carry: [0.3, -0.2, 0.6] });
  wk2.at(-5).lookAt([B2[0], 0.9, B2[1]], { dur: 100 });
  wk2.at(W.went2 + 0.5).putDown(lid2, [B2[0], 0.84, B2[1]], { hand: 'R', dur: 0.6, rot: [0, 0.3, 0] });
  wk2.at(W.fever4).lookAt([-0.2, 1.6, -53], { dur: 2 }).face('happy');
  const wk3 = add('wk3', WORKERS[2], { at: [-0.1, 0, -63.4], yaw: -0.2, face: 'calm' });
  wk3.at(-5).lookAt([B1[0], 0.8, B1[1]], { dur: W.fever4 + 5 });
  wk3.at(W.fever4 + 0.2).lookAt([-0.3, 1.6, -53], { dur: 2 }).nod(1).face('happy');
  // the mosquitoes over the open barrels fly up and away while the water runs out
  const N = 7, mqs = [];
  for (let i = 0; i < N; i++) { const q = mosquito({ S: 0.12, detail: false }); q.userData.floats = true; g.add(q); mqs.push(q); }
  const placeMq = (t) => {
    const on = between(t, CUT.s9, CUT.back);
    mqs.forEach((q, i) => {
      q.visible = on;
      if (!on) return;
      const c = i % 2 ? B2 : B1, ph = hash(i) * 6.28, tg = W.havana2 + 0.4 + i * 0.25, u = Math.max(0, t - tg);
      q.position.set(c[0] + 0.35 * Math.sin(t * 2.1 + ph) + u * u * 0.9 * (hash(i + 3) - 0.3), 1.15 + 0.2 * Math.sin(t * 3.3 + ph) + u * u * 1.4, c[1] + 0.35 * Math.cos(t * 1.7 + ph) - u * u * 0.6);
      q.rotation.set(0, t * 2 + ph, 0);
      flap(q, t, 1, i);
    });
  };

  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 2, size: 0.2, color: '#c9b89a', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });

  const shots = [
    { name: 'havana: doctors thought yellow fever spread on patients\' sheets and clothes', from: CUT.s2, to: CUT.s2b, in: 'whip', mood: sunAt(MOOD.DAY, 35, 40), shadow: 16, pace: 'push',
      T: [CUT.s2, W.sheets, CUT.s2b],
      pos: [[-0.95, 1.72, 7.4], [-1.1, 1.66, 6.4], [-1.12, 1.65, 6.2]],
      look: [[-1.75, 1.2, 0.8], [-1.78, 1.25, 1.0], [-1.78, 1.25, 1.05]],
      fov: [40, 38, 38], focusOn: [-1.8, 1.3, 1.4], K: 55, band: 0.04 },
    { name: 'havana café: a man read the paper aloud: silly and nonsensical', from: CUT.s5, to: CUT.s6, in: 'whip', mood: sunAt(MOOD.DAY, -25, 42), shadow: 16, pace: 'push',
      T: [CUT.s5, W.silly, CUT.s6],
      pos: [[CX - 0.75, 1.5, CZ + 6.2], [CX - 0.6, 1.46, CZ + 4.6], [CX - 0.58, 1.45, CZ + 4.35]],
      look: [[CX - 0.3, 1.2, CZ - 0.2], [CX - 0.3, 1.22, CZ - 0.1], [CX - 0.3, 1.22, CZ - 0.1]],
      fov: [40, 38, 38], focusOn: [CX - 0.6, 1.2, CZ], K: 55, band: 0.04 },
    { name: 'havana, 1901: so Havana went after mosquitoes, and the fever almost vanished', from: CUT.s9, to: CUT.back, in: 'whip', mood: sunAt(MOOD.GOLDEN, 40, 30), shadow: 16, pace: 'push',
      T: [CUT.s9, W.fever4, CUT.back],
      pos: [[0.4, 1.6, -53.0], [0.05, 1.5, -54.9], [0.0, 1.48, -55.3]],
      look: [[-1.6, 1.0, -60.6], [-1.65, 1.05, -60.6], [-1.65, 1.05, -60.6]],
      fov: [42, 40, 40], focusOn: [-1.7, 1.0, -60.4], K: 55, band: 0.04 },
  ];
  const labels = [
    ['SHEETS AND CLOTHES?', { at: [-1.7, 2.4, 1.2], from: W.doctors + 0.6, to: CUT.s2b - 0.05, size: 0.05, icon: 'dot', rim: '#ff6b5a' }],
    ['"SILLY AND NONSENSICAL"', { at: [CX - 0.5, 2.3, CZ - 0.1], from: W.silly, to: CUT.s6 - 0.05, size: 0.046 }],
    ['FEVER ALMOST GONE', { at: [-1.6, 2.2, -60.6], from: W.fever4, to: CUT.back - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const s2 = between(t, CUT.s2, CUT.s2b), s5 = between(t, CUT.s5, CUT.s6), s9 = between(t, CUT.s9, CUT.back);
      for (const n of ['doc1', 'doc2', 'pass1']) cast.get(n).actor.g.visible = s2;
      for (const n of ['reader', 'cafe0', 'cafe1', 'cafe2']) cast.get(n).actor.g.visible = s5;
      for (const n of ['wk1', 'wk2', 'wk3']) cast.get(n).actor.g.visible = s9;
      held.visible = s2;
      paper.visible = s5;
      for (const f of timed) f(t);
      dust.update(t);
      cast.update(t);
      placeMq(t);
    },
  };
}
