// 039 place: the REVEAL. A dark showroom with two brass balance scales, in ONE flight (CUT.s9 to CUT.back):
//   scale A: ten frozen-meal cartons stacked on the left pan against ten pudding cups (a pyramid) on the right.
//            "The deal paid by the barcode": every barcode glows. "Ten frozen meals... about $20", then "ten pudding
//            cups... $2.50" (pills). "Both earned the same thousand miles": a gold MILES token rises from each pile
//            to the same height.
//   scale B: behind A on the right. "The barcode was worth more than the pudding": the top cup's label flies to B's
//            left pan, the bare cup to its right pan, and the label's side goes down.
// All toys at many times life size. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, canvasTex } from '@kit/toy/mat.js';
import { dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { back } from '@kit/actor';
import { M, G, at, rbox, cyl, seg, sm, lerp, balance, token, mealBox, puddingCup, peeledLabel, CUP } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(20, 50), sun: '#e6ecff', sunI: 3.2,
  top: '#101a3c', hor: '#3a5296', gnd: '#0e1428', glow: 0.5, disc: 0, envI: 1.45,
  haze: '#0d1430', hazeD: 0.01, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.9, exposure: 1.08, sat: 1.1,
};
const B_AT = [2.0, 0, -3.6]; // scale B: behind A and to the right, so the push to it is mostly in depth // scale B: behind A, to the right (the camera pushes past A to it)
const MS = 1.45, CS = 1.75; // meal and cup scale-up
const TILT_A = 0.17; // carton side down
const FLY0 = W.barcode6 - 0.05; // the top cup's label leaves A on "the barcode was..."
const FLY1 = FLY0 + 0.75;

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy tiles that catch the glow; a dark back wall; plinths
  const floor = M(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 30] }), roughness: 0.2, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [2, 0, 0], cast: false });
  g.add(floor, M(new THREE.PlaneGeometry(80, 30), matte('#0b1024', 1), { at: [2, 15, -9], cast: false }));
  for (const x of [-4, 0, 4, 8]) g.add(M(rbox(0.06, 8, 0.06, 0.01), brass(0.3), { at: [x + 0.5, 4, -8.9] }));
  const backGlow = canvasTex(512, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h * 0.75, 10, w / 2, h * 0.75, w * 0.6); gr.addColorStop(0, '#4a64b8'); gr.addColorStop(0.6, '#1c2a5e'); gr.addColorStop(1, '#0b1024'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  g.add(M(new THREE.PlaneGeometry(30, 15), new THREE.MeshBasicMaterial({ map: backGlow, fog: false }), { at: [2, 6, -8.85], cast: false }));
  for (const [x, z, s] of [[-3.4, -4.5, 9], [6.8, -5.5, 8], [-5.5, -6.5, 11], [9.8, -6.8, 10]]) { const c = puddingCup({ scale: s }); at(c, x, 0, z, 0.4); g.add(c, M(cyl(0.7 * s / 9, 0.1, 30), brass(0.25), { at: [x, 0.05, z] })); }

  // the glowing barcode overlays (pulse from "barcode" on)
  const glows = [];
  const bcGlow = (w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color('#9fe8ff').multiplyScalar(1.3), transparent: true, opacity: 0, depthWrite: false, fog: false })); m.renderOrder = 6; glows.push(m); return m; };

  // ---- scale A ----
  const A = balance({ H: 2.0, arm: 0.85, pan: 0.42 });
  g.add(A);
  const [aL, aR] = A.userData.pans;
  // ten cartons, flat, in a slightly uneven stack, barcode sides to the camera
  const MH = 0.05 * MS;
  const meals = new THREE.Group();
  for (let i = 0; i < 10; i++) {
    const b = mealBox(MS);
    b.position.set(0.012 * Math.sin(i * 2.3), i * (MH + 0.002), 0.012 * Math.cos(i * 1.7));
    b.rotation.y = 0.05 * Math.sin(i * 3.1);
    const gl = bcGlow(0.17 * MS, 0.02 * MS);
    gl.position.set(0, 0.025 * MS, 0.11 * MS + 0.003);
    b.add(gl);
    meals.add(b);
  }
  aL.add(meals);
  const MEAL_TOP = 10 * (MH + 0.002);
  // ten cups: a pyramid of 6, 3 and 1, labels to the camera
  const R = CUP.R * CS, H = CUP.H * CS, d = 2 * R + 0.004;
  const tri = (n, y, ox, oz) => { const out = []; for (let r = 0; r < n; r++) for (let k = 0; k <= r; k++) out.push([ox + (k - r / 2) * d, y, oz + (r - (n - 1) / 2) * d * 0.866]); return out; };
  const spots = [...tri(3, 0, 0, 0.0), ...tri(2, H + 0.004, 0, 0.0), ...tri(1, 2 * (H + 0.004), 0, 0.0)];
  const cups = spots.map(([x, y, z], i) => {
    const c = puddingCup({ scale: CS });
    c.position.set(x, y, z);
    c.rotation.y = 0.15 * Math.sin(i * 1.9);
    const gl = bcGlow(0.05, 0.045);
    gl.position.set(0, 0.062, CUP.R + 0.004);
    c.add(gl);
    aR.add(c);
    return c;
  });
  const top = cups[cups.length - 1], TOP_Y = spots[spots.length - 1][1];
  const topGlow = top.children[top.children.length - 1];

  // ---- scale B ----
  const B = balance({ H: 1.75, arm: 0.7, pan: 0.36 });
  at(B, ...B_AT);
  g.add(B);
  const [bL, bR] = B.userData.pans;
  const strip = peeledLabel(0.18 * CS, 0.12 * CS); // twice the label's size, so it reads
  g.add(strip);
  const tokA = token(0.2), tokB = token(0.2);
  for (const o of [tokA, tokB, strip]) o.userData.floats = true;
  g.add(tokA, tokB);
  // stage dressing: two spot shafts, floor pools, brass stanchions round each scale
  const cone = (color, r, x, z) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, 8, 32, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.set(x, 4.0, z); m.renderOrder = 5; return m; };
  g.add(cone('#9fb8ff', 1.7, 0, 0), cone('#ffd89a', 1.3, B_AT[0], B_AT[2]));
  g.add(M(new THREE.CircleGeometry(1.9, 40), new THREE.MeshBasicMaterial({ color: '#3a4f9a', transparent: true, opacity: 0.35, depthWrite: false, fog: false }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, 0], cast: false }), M(new THREE.CircleGeometry(1.5, 40), new THREE.MeshBasicMaterial({ color: '#6a5a3a', transparent: true, opacity: 0.35, depthWrite: false, fog: false }), { rot: [-Math.PI / 2, 0, 0], at: [B_AT[0], 0.006, B_AT[2]], cast: false }));
  for (const [x, z] of [[-1.9, 1.3], [1.9, 1.3], [B_AT[0] + 1.5, B_AT[2] + 1.3], [B_AT[0] - 1.2, B_AT[2] - 1.0]]) g.add(G(M(cyl(0.14, 0.04, 16), brass(0.2), { at: [x, 0.02, z] }), M(cyl(0.025, 0.85, 8), brass(0.2), { at: [x, 0.45, z] }), M(new THREE.SphereGeometry(0.045, 10, 8), brass(0.2), { at: [x, 0.9, z] })));
  const stars = glint([{ at: [0, 2.5, 0.12], size: 0.5, t0: CUT.s9 + 0.3, dur: 0.5 }, { at: [B_AT[0], 2.1, B_AT[2] + 0.1], size: 0.5, t0: W.worth + 0.3, dur: 0.5 }]);
  g.add(stars.g);

  // world positions (place space) of things that move with the pans
  const _v = new THREE.Vector3();
  const wpos = (o, local) => { _v.set(...local); o.updateWorldMatrix(true, false); o.localToWorld(_v); g.worldToLocal(_v); return [_v.x, _v.y, _v.z]; };
  const TOK_Y = 2.75;
  const tiltA = (t) => TILT_A + 0.06 * back(seg(t, FLY0 + 0.1, FLY0 + 0.5)) + 0.006 * Math.sin(t * 1.3);
  const tiltB = (t) => 0.32 * back(seg(t, W.worth - 0.05, W.worth + 0.4));
  timed.push((t) => {
    g.updateWorldMatrix(true, true);
    A.userData.set(tiltA(t));
    B.userData.set(tiltB(t));
    // every barcode glows from "barcode" on, pulsing
    const on = seg(t, W.barcode5 - 0.1, W.barcode5 + 0.2);
    for (const m of glows) m.material.opacity = on * (0.35 + 0.2 * Math.sin(t * 9));
    topGlow.visible = t < FLY0;
    // tokens: rise from the top of each pile to the same height, then hover
    const mealTop = wpos(aL, [0, MEAL_TOP + 0.05, 0]), cupTop = wpos(aR, [0, TOP_Y + H + 0.05, 0]);
    const rise = (t0) => sm(seg(t, t0, t0 + 0.65));
    const k1 = rise(W.both), k2 = rise(W.both + 0.15);
    const hover = (ph) => 0.04 * Math.sin(t * 2 + ph);
    const topA = [-0.62, TOK_Y + hover(0), 0.3], topB = [0.62, TOK_Y + hover(1.5), 0.3];
    tokA.visible = t >= W.both;
    tokA.position.set(lerp(mealTop[0], topA[0], k1), lerp(mealTop[1], topA[1], k1), lerp(mealTop[2], topA[2], k1));
    tokA.scale.setScalar(0.3 + 0.7 * k1);
    tokA.rotation.y = 0.25 * Math.sin(t * 1.4);
    tokB.visible = t >= W.both + 0.15;
    tokB.position.set(lerp(cupTop[0], topB[0], k2), lerp(cupTop[1], topB[1], k2), lerp(cupTop[2], topB[2], k2));
    tokB.scale.setScalar(0.3 + 0.7 * k2);
    tokB.rotation.y = 0.25 * Math.sin(t * 1.4 + 1);
    // the top cup: on the pyramid until FLY0, then over to B's right pan, label off
    const bLtop = wpos(bL, [0, 0.0, 0]), bRtop = wpos(bR, [0, 0.0, 0]);
    const fc = sm(seg(t, FLY0 + 0.05, FLY1 + 0.05));
    if (t < FLY0 + 0.05) { if (top.parent !== aR) aR.add(top); top.position.set(...spots[spots.length - 1]); }
    else {
      top.userData.floats = true;
      if (top.parent !== g) g.add(top);
      const a0 = wpos(aR, spots[spots.length - 1]);
      top.position.set(lerp(a0[0], bRtop[0], fc), lerp(a0[1], bRtop[1], fc) + 0.7 * Math.sin(Math.PI * fc), lerp(a0[2], bRtop[2], fc));
    }
    top.userData.label.visible = t < FLY0;
    // the label strip: off the cup at FLY0, arcs to B's left pan and lies on it
    strip.visible = t >= FLY0;
    if (strip.visible) {
      const s0 = wpos(aR, [spots[spots.length - 1][0], TOP_Y + 0.062 * CS, spots[spots.length - 1][2] + R + 0.02]), s1 = [bLtop[0], bLtop[1] + 0.14, bLtop[2] + 0.05];
      const fs = sm(seg(t, FLY0, FLY1 - 0.05));
      strip.position.set(lerp(s0[0], s1[0], fs), lerp(s0[1], s1[1], fs) + 0.9 * Math.sin(Math.PI * fs), lerp(s0[2], s1[2], fs));
      strip.rotation.set(-0.55 * fs, 0, 0.2 * fs); // lands tilted toward the lens
    }
    stars.update(t);
  });

  const shots = [
    { name: 'reveal: paid by the barcode', from: CUT.s9, to: CUT.back, in: 'whip', dir: 1, mood: STAGE, shadow: 10, hazeD: 0.01, pace: 'push',
      T: [CUT.s9, W.barcode5, W.meals, W.cents, W.same, W.miles4 + 0.15, W.barcode6 + 0.35, W.worth + 0.25, CUT.back],
      pos: [[0.15, 2.35, 6.6], [0.1, 2.2, 5.6], [-0.25, 1.95, 4.5], [0.25, 1.95, 4.5], [0.1, 2.3, 6.0], [0.12, 2.3, 5.9], [1.45, 2.65, 4.5], [2.0, 2.0, 1.7], [2.0, 1.98, 1.5]],
      look: [[0, 1.5, 0], [0, 1.6, 0], [-0.45, 1.35, 0.1], [0.5, 1.28, 0.1], [0.0, 1.9, 0.0], [0.02, 1.9, 0.0], [1.75, 1.35, -2.4], [B_AT[0], 1.1, B_AT[2]], [B_AT[0], 1.1, B_AT[2]]],
      fov: [40, 40, 36, 36, 44, 44, 44, 44, 44], focus: [6.8, 5.6, 4.5, 4.5, 6.0, 5.9, 7.0, 5.4, 5.2], K: 55, band: 0.06 },
  ];
  const labels = [
    ['PAID PER BARCODE', { at: [-0.1, 2.55, 0.3], from: W.barcode5, to: W.ten - 0.05, size: 0.058, icon: 'tick', rim: '#9fe8ff' }],
    ['10 MEALS: ABOUT $20', { at: [-0.8, 2.25, 0.3], from: W.meals, to: W.ten2 - 0.1, size: 0.05, rim: '#ff6b5a' }],
    ['25¢ EACH', { at: [0.85, 2.05, 0.3], from: W.cents, to: W.twofifty - 0.1, size: 0.06, rim: '#7fc4f0' }],
    ['10 CUPS: $2.50', { at: [0.85, 2.05, 0.3], from: W.twofifty, to: W.both - 0.1, size: 0.055, rim: '#7fc4f0' }],
    ['SAME 1,000 MILES', { at: [0, 3.2, 0.3], from: W.same, to: W.barcode6 - 0.1, size: 0.058, icon: 'tick', rim: '#f6c35a' }],
    ['WORTH MORE', { at: [B_AT[0] - 0.3, 2.3, B_AT[2]], from: W.worth, to: CUT.back - 0.03, size: 0.06, icon: 'tri', rim: '#f6c35a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
