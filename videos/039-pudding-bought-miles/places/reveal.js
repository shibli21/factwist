// 039 place: the REVEAL. A dark showroom with two brass balance scales, in ONE flight (CUT.s10):
//   scale A: a frozen-meal carton (left pan) against a pudding cup (right pan); the carton is heavier and dearer.
//            On "each barcode counted the same" a gold MILES token rises from each barcode to the same height.
//            DOLLARS over the meal, CENTS over the cup; SAME REWARD.
//   scale B: on "the label was worth more", the cup's label (with its token) and the bare cup fly over to it;
//            the label's pan goes down.
// All toys at many times life size. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { back } from '@kit/actor';
import { M, G, at, rbox, cyl, lathe, TAU, seg, sm, lerp, balance, token, mealBoxStanding, puddingCup, peeledLabel, CUP } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(20, 50), sun: '#e6ecff', sunI: 3.2,
  top: '#101a3c', hor: '#3a5296', gnd: '#0e1428', glow: 0.5, disc: 0, envI: 1.45,
  haze: '#0d1430', hazeD: 0.01, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.9, exposure: 1.08, sat: 1.1,
};
const BX = 4.2; // scale B stands to the right of A
const MS = 2.4, CS = 3.4; // meal and cup scale-up
const TILT_A = 0.17; // carton side down
const FLY0 = W.dessert - 1.65; // the cup and its label leave A ("the label was worth...")
const FLY1 = FLY0 + 0.7;

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy tiles that catch the glow; a dark back wall; plinths
  const floor = M(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 30] }), roughness: 0.2, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [2, 0, 0], cast: false });
  g.add(floor, M(new THREE.PlaneGeometry(80, 30), matte('#0b1024', 1), { at: [2, 15, -9], cast: false }));
  for (const x of [-4, 0, 4, 8]) g.add(M(rbox(0.06, 8, 0.06, 0.01), brass(0.3), { at: [x + 0.5, 4, -8.9] }));
  const backGlow = canvasTex(512, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h * 0.75, 10, w / 2, h * 0.75, w * 0.6); gr.addColorStop(0, '#4a64b8'); gr.addColorStop(0.6, '#1c2a5e'); gr.addColorStop(1, '#0b1024'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  g.add(M(new THREE.PlaneGeometry(30, 15), new THREE.MeshBasicMaterial({ map: backGlow, fog: false }), { at: [2, 6, -8.85], cast: false }));
  for (const [x, z, s] of [[-3.2, -4.5, 9], [7.4, -4.0, 8], [-5.5, -6.5, 11], [9.8, -6.8, 10]]) { const c = puddingCup({ scale: s }); at(c, x, 0, z, 0.4); g.add(c, M(cyl(0.7 * s / 9, 0.1, 30), brass(0.25), { at: [x, 0.05, z] })); }
  // ---- scale A ----
  const A = balance({ H: 2.0, arm: 0.85, pan: 0.42 });
  g.add(A);
  const [aL, aR] = A.userData.pans;
  const meal = mealBoxStanding(MS);
  aL.add(meal);
  const cup = puddingCup({ scale: CS });
  aR.add(cup);
  // the glowing barcodes (overlays that pulse on "each barcode")
  const bcGlow = (w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color('#9fe8ff').multiplyScalar(1.3), transparent: true, opacity: 0, depthWrite: false, fog: false })); m.renderOrder = 6; return m; };
  const gMeal = bcGlow(0.075 * MS, 0.04 * MS);
  gMeal.position.set(0.099 * MS, 0.0275 * MS, 0.026 * MS);
  meal.add(gMeal);
  const gCup = bcGlow(0.05, 0.045);
  gCup.position.set(0, 0.062, CUP.R + 0.004);
  cup.add(gCup);
  // ---- scale B ----
  const B = balance({ H: 1.75, arm: 0.7, pan: 0.36 });
  at(B, BX, 0, 0.4);
  g.add(B);
  const [bL, bR] = B.userData.pans;
  // the label that comes off the cup, scaled with it, and the tokens
  const strip = peeledLabel(0.09 * CS, 0.06 * CS);
  g.add(strip);
  const tokA = token(0.2), tokB = token(0.2);
  g.add(tokA, tokB);
  // stage dressing: two spot shafts, star glints, small brass stanchions round each scale, a faint grid wall
  const cone = (color, r, x, z) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, 8, 32, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.set(x, 4.0, z); m.renderOrder = 5; return m; };
  g.add(cone('#9fb8ff', 1.7, 0, 0), cone('#ffd89a', 1.3, BX, 0.4));
  g.add(M(new THREE.CircleGeometry(1.9, 40), new THREE.MeshBasicMaterial({ color: '#3a4f9a', transparent: true, opacity: 0.35, depthWrite: false, fog: false }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, 0], cast: false }), M(new THREE.CircleGeometry(1.5, 40), new THREE.MeshBasicMaterial({ color: '#6a5a3a', transparent: true, opacity: 0.35, depthWrite: false, fog: false }), { rot: [-Math.PI / 2, 0, 0], at: [BX, 0.004, 0.4], cast: false }));
  for (const [x, z] of [[-1.9, 1.3], [1.9, 1.3], [BX - 1.5, 1.7], [BX + 1.5, 1.7]]) g.add(G(M(cyl(0.14, 0.04, 16), brass(0.2), { at: [x, 0.02, z] }), M(cyl(0.025, 0.85, 8), brass(0.2), { at: [x, 0.45, z] }), M(new THREE.SphereGeometry(0.045, 10, 8), brass(0.2), { at: [x, 0.9, z] })));
  const stars = glint([{ at: [0, 2.5, 0.12], size: 0.5, t0: CUT.s10 + 0.3, dur: 0.5 }, { at: [BX, 2.1, 0.5], size: 0.5, t0: FLY1 + 0.5, dur: 0.5 }]);
  g.add(stars.g);

  // world positions (place space) of things that move with the pans
  const _v = new THREE.Vector3();
  const wpos = (o, local) => { _v.set(...local); o.updateWorldMatrix(true, false); o.localToWorld(_v); g.worldToLocal(_v); return [_v.x, _v.y, _v.z]; };
  const TOK_Y = 2.6;
  const tiltA = (t) => TILT_A + 0.1 * back(seg(t, FLY0 + 0.1, FLY0 + 0.5)) + 0.03 * Math.sin(t * 1.3) * 0.2;
  const tiltB = (t) => 0.32 * back(seg(t, FLY1, FLY1 + 0.45));
  timed.push((t) => {
    g.updateWorldMatrix(true, true);
    A.userData.set(tiltA(t));
    B.userData.set(tiltB(t));
    // barcodes glow from "each barcode" on, pulsing
    const on = seg(t, W.each - 0.1, W.each + 0.2);
    for (const m of [gMeal, gCup]) m.material.opacity = on * (0.35 + 0.2 * Math.sin(t * 9));
    gCup.visible = t < FLY0;
    // tokens: rise from each barcode to the same height above its pan, then hover
    const mealBC = wpos(meal, [0.099 * MS, 0.0275 * MS, 0.03 * MS]), cupBC = wpos(cup, [0, 0.062, CUP.R]);
    const rise = (t0) => sm(seg(t, t0, t0 + 0.65));
    const k1 = rise(W.barcode2 - 0.15), k2 = rise(W.barcode2 + 0.05);
    const hover = (ph) => 0.04 * Math.sin(t * 2 + ph);
    const topA = [-0.62, TOK_Y + hover(0), 0.3], topB = [0.62, TOK_Y + hover(1.5), 0.3];
    tokA.visible = t >= W.barcode2 - 0.15;
    tokA.position.set(lerp(mealBC[0], topA[0], k1), lerp(mealBC[1], topA[1], k1), lerp(mealBC[2], topA[2], k1));
    tokA.scale.setScalar(0.3 + 0.7 * k1);
    tokA.rotation.y = 0.25 * Math.sin(t * 1.4);
    // the cup's token: up from its barcode; at FLY0 it goes to scale B's left pan with the label
    const bLtop = wpos(bL, [0, 0.0, 0]), bRtop = wpos(bR, [0, 0.0, 0]);
    const f = sm(seg(t, FLY0, FLY1));
    const tokBOnB = [bLtop[0], bLtop[1] + 0.23, bLtop[2] + 0.05];
    let p = [lerp(cupBC[0], topB[0], k2), lerp(cupBC[1], topB[1], k2), lerp(cupBC[2], topB[2], k2)];
    if (t >= FLY0) p = [lerp(topB[0], tokBOnB[0], f), lerp(topB[1], tokBOnB[1], f) + 0.8 * Math.sin(Math.PI * f), lerp(topB[2], tokBOnB[2], f)];
    tokB.visible = t >= W.barcode2 + 0.05;
    tokB.position.set(...p);
    tokB.scale.setScalar(0.3 + 0.7 * k2);
    tokB.rotation.y = t >= FLY1 ? 0 : 0.25 * Math.sin(t * 1.4 + 1);
    // the cup: in A's right pan until FLY0, then over to B's right pan, label off
    const fc = sm(seg(t, FLY0 + 0.05, FLY1 + 0.05));
    if (t < FLY0 + 0.05) { if (cup.parent !== aR) aR.add(cup); cup.position.set(0, 0, 0); }
    else {
      if (cup.parent !== g) g.add(cup);
      const a0 = wpos(aR, [0, 0, 0]);
      cup.position.set(lerp(a0[0], bRtop[0], fc), lerp(a0[1], bRtop[1], fc) + 0.9 * Math.sin(Math.PI * fc), lerp(a0[2], bRtop[2], fc));
      if (fc >= 1) cup.position.set(...bRtop);
    }
    cup.userData.label.visible = t < FLY0;
    // the label strip: off the cup at FLY0, arcs to B's left pan and lies under the token
    strip.visible = t >= FLY0;
    if (strip.visible) {
      const s0 = [cupBC[0], cupBC[1], cupBC[2] + 0.05], s1 = [bLtop[0], bLtop[1] + 0.02, bLtop[2]];
      const fs = sm(seg(t, FLY0, FLY1 - 0.05));
      strip.position.set(lerp(s0[0], s1[0], fs), lerp(s0[1], s1[1], fs) + 1.0 * Math.sin(Math.PI * fs), lerp(s0[2], s1[2], fs));
      strip.rotation.set(-Math.PI / 2 * fs, 0, 0.3 * fs);
    }
    stars.update(t);
  });

  const shots = [
    { name: 'reveal: each barcode counted the same', from: CUT.s10, to: CUT.end, in: 'flash', mood: STAGE, shadow: 10, hazeD: 0.01,
      T: [CUT.s10, W.counted, W.meals - 0.3, W.dollars2 + 0.2, W.cents2 + 0.15, W.same2 + 0.1, FLY0 + 0.4, W.dessert, CUT.end],
      pos: [[1.0, 1.8, 5.2], [0.6, 2.2, 5.6], [-0.4, 2.1, 5.0], [-1.2, 1.9, 4.0], [1.3, 1.9, 4.0], [0.5, 2.2, 6.0], [2.6, 2.1, 5.8], [4.4, 2.0, 5.0], [4.45, 1.98, 4.85]],
      look: [[0, 1.5, 0], [0, 1.85, 0.2], [-0.5, 1.6, 0.15], [-0.8, 1.45, 0.1], [0.85, 1.4, 0.1], [0, 1.85, 0.2], [2.6, 1.5, 0.3], [BX, 1.2, 0.4], [BX, 1.18, 0.4]],
      fov: [40, 40, 38, 36, 36, 41, 40, 40, 40], focus: [5.3, 5.5, 5.0, 4.0, 4.0, 5.5, 5.6, 4.7, 4.5], K: 55, band: 0.06 },
  ];
  const labels = [
    ['SAME MILES', { at: [0, 3.05, 0.3], from: W.counted, to: W.company2, size: 0.06, icon: 'tick', rim: '#f6c35a' }],
    ['DOLLARS', { at: [-0.8, 2.2, 0.3], from: W.dollars2, to: W.cents2 - 0.4, size: 0.065, rim: '#ff6b5a' }],
    ['CENTS', { at: [0.85, 2.0, 0.3], from: W.cents2, to: W.same2 - 0.2, size: 0.065, rim: '#7fc4f0' }],
    ['SAME REWARD', { at: [0, 3.05, 0.3], from: W.same2, to: W.reward + 0.15, size: 0.06, icon: 'tick', rim: '#49d67c' }],
    ['WORTH MORE', { at: [BX - 0.3, 2.35, 0.4], from: W.worth, to: CUT.end, size: 0.06, icon: 'tri', rim: '#f6c35a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
