// 027 place: the REVEAL. A dark showroom where the mistake is shown with toys, in ONE flight (CUT.s8), staged as one
// tall stack for the 9:16 frame (re-staged 2026-11-27 after the QA: the old side-by-side layout needed long pans and
// left near-empty frames while the heading flew):
//   top: a giant licence card (our own design); its heading PRAWO JAZDY lights up "like a title on a form", then the
//   holder's own name lights up farther down
//   middle: the record form, right under the card. "Copy the title into the name box": the heading drops straight down
//   into the form's NAME box and is written there in ink (readable: the old pale glow on cream was not)
//   front: six completely different people holding their own cards; one by one each heading flies up into the same
//   NAME box, and a dot is lit for each: all six become one driver
// The camera only pushes in and pulls out along that stack (the Ricks Clips camera, research/RicksClips3000/camera.md).
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { glint, sparks } from '@kit/toy/fx.js';
import { makeStickman, makeCast, back, ease } from '@kit/actor';
import { licenceTex, licenceCard, LIC, FONT, MONO, once } from '../props.js';
import { HOLDERS } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, k) => a + (b - a) * k;

const STAGE = {
  sunDir: dir(22, 48), sun: '#e6ecff', sunI: 3.0,
  top: '#101a3a', hor: '#34498e', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.6,
  haze: '#0d1430', hazeD: 0.012, charTint: '#eef2ff', charShadow: [0.64, 0.66, 0.8],
  bloom: 0.9, exposure: 1.2, sat: 1.1,
};
const FORM = { x: 0, y: 2.38, z: -0.12, w: 1.1, h: 1.54 };   // the record form, facing +z (spans y 1.61 to 3.15), high over the six
const BIG = { x: 0, y: 3.72, w: 1.3 };           // the giant card right above it (0.82 tall: y 3.31 to 4.13)
const ROWS = [[-0.62, 1.95], [0, 1.98], [0.62, 1.95], [-0.31, 1.45], [0.31, 1.45], [0.93, 1.45]]; // the six holders [x, z]
const FLY = [W.copy, W.nameBox - 0.05];          // the big card's heading flies to the form
const SIX_T = [0, 1, 2, 3, 4, 5].map((i) => W.people - 0.1 + i * ((W.sameDriver - 0.25 - W.people) / 5));
const NAMES = [['PIOTR', 'K.'], ['EWA', 'Z.'], ['MAREK', 'W.'], ['JAN', 'L.'], ['TOMASZ', 'N.'], ['KASIA', 'B.']];

const headTex = () => once('headcopy', () => canvasTex(1024, 192, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,214,90,0.28)'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 30); c.fill();
  c.strokeStyle = '#ffd25a'; c.lineWidth = 8; c.stroke();
  c.fillStyle = '#ffe9a8'; c.font = FONT(118); c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText('PRAWO JAZDY', w / 2, h / 2 + 6);
}));
const formTex = (title = 'RECORD') => once('form' + title, () => canvasTex(640, 896, (c, w, h) => {
  c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#1f3a6e'; c.fillRect(0, 0, w, 120);
  c.fillStyle = '#fff'; c.font = FONT(64); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, w / 2, 62);
  c.textAlign = 'left';
  const field = (label, y, hgt, val) => {
    c.fillStyle = '#2a2430'; c.font = FONT(34); c.fillText(label, 40, y);
    c.strokeStyle = '#2a2430'; c.lineWidth = 5; c.strokeRect(36, y + 26, w - 72, hgt);
    if (val) { c.fillStyle = '#3a3646'; c.font = MONO(36); c.fillText(val, 56, y + 26 + hgt / 2 + 2); }
  };
  field('NAME', 170, 150, null);
  field('ADDRESS', 400, 90, '41 GREEN RD, DUBLIN');
  field('OFFENCE', 560, 90, 'PARKING');
  field('DATE', 720, 90, '11/07/2007');
}));
export const FORM_NAME = [36 / 640, (170 + 26) / 896, (640 - 36) / 640, (170 + 26 + 150) / 896]; // [u0, v0, u1, v1]
// the name as it ends up written in the form's NAME box: dark ink on a pale highlight, readable at a glance
const inkTex = () => once('nameink', () => canvasTex(1024, 240, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,214,90,0.55)'; c.beginPath(); c.roundRect(10, 30, w - 20, h - 60, 24); c.fill();
  c.fillStyle = '#16203f'; c.font = FONT(132); c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText('PRAWO JAZDY', w / 2, h / 2 + 8);
}));

// a glowing rectangle frame of four bars (w x h), facing +z
function frame(w, h, color = '#ffcf5a', t = 0.022) {
  const m = glow(color, 2.6);
  return G(M(new THREE.PlaneGeometry(w + t, t), m, { at: [0, h / 2, 0], cast: false }), M(new THREE.PlaneGeometry(w + t, t), m, { at: [0, -h / 2, 0], cast: false }), M(new THREE.PlaneGeometry(t, h), m, { at: [-w / 2, 0, 0], cast: false }), M(new THREE.PlaneGeometry(t, h), m, { at: [w / 2, 0, 0], cast: false }));
}
// a box (u0, v0, u1, v1 in 0..1, v down) on a w x h face -> centre [x, y] and size [bw, bh] in that face's space
const boxOn = (b, w, h) => [[((b[0] + b[2]) / 2 - 0.5) * w, (0.5 - (b[1] + b[3]) / 2) * h], [(b[2] - b[0]) * w, (b[3] - b[1]) * h]];

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  // floor of glossy dark panels with a glowing seam grid, a navy back wall
  g.add(M(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 20] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [6, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 24), matte('#0b1024', 1), { at: [6, 12, -5], cast: false }));
  const plinth = (r = 0.6) => G(M(lathe([[0, 0], [r, 0], [r, 0.1], [r * 0.7, 0.16], [0.08, 0.22], [0, 0.22]], 40), paint('#22346a', { roughness: 0.2 })), M(new THREE.TorusGeometry(r, 0.03, 8, 48), brass(0.18), { at: [0, 0.1, 0], rot: [Math.PI / 2, 0, 0] }));

  // ================= the record form, with the giant card standing on top of it =================
  const form = new THREE.Group();
  form.position.set(FORM.x, FORM.y, FORM.z);
  g.add(form);
  form.add(M(rbox(FORM.w + 0.08, FORM.h + 0.08, 0.06, 0.03), paint('#e9e4d8', { roughness: 0.4 })), M(new THREE.PlaneGeometry(FORM.w, FORM.h), new THREE.MeshStandardMaterial({ map: formTex(), roughness: 0.6, emissive: '#ffffff', emissiveMap: formTex(), emissiveIntensity: 0.35 }), { at: [0, 0, 0.032], cast: false }));
  const [fC, fS] = boxOn(FORM_NAME, FORM.w, FORM.h);
  const fFrame = frame(fS[0] + 0.04, fS[1] + 0.04);
  fFrame.position.set(fC[0], fC[1], 0.036);
  form.add(fFrame);
  const ink = M(new THREE.PlaneGeometry(fS[0] * 0.96, (fS[0] * 0.96 * 240) / 1024), new THREE.MeshBasicMaterial({ map: inkTex(), transparent: true, depthWrite: false, toneMapped: false }), { at: [fC[0], fC[1], 0.04], cast: false });
  form.add(ink);
  // a tally of the drivers on this record: six dots lit one by one under the fields
  const dots = [0, 1, 2, 3, 4, 5].map((i) => { const d = M(new THREE.CircleGeometry(0.045, 16), glow('#ffcf5a', 2.4), { at: [-0.4 + i * 0.16, -FORM.h / 2 + 0.09, 0.04], cast: false }); form.add(d); return d; });
  g.add(at(plinth(0.6), FORM.x, 0, FORM.z), M(cyl(0.04, FORM.y - FORM.h / 2, 10), brass(0.2), { at: [FORM.x, (FORM.y - FORM.h / 2) / 2 + 0.1, FORM.z] })); // (under the form's middle, not behind it: spatialcheck)
  const bigCard = licenceCard(licenceTex({ surname: 'NOWAK', first: 'ANNA', face: 3 }), BIG.w);
  const [cw, ch] = bigCard.userData.size;
  bigCard.position.set(BIG.x, BIG.y, -0.06); // (just in front of the form's face, so the brackets hold both)
  g.add(bigCard);
  // two brass brackets hold the card on the form
  for (const s of [-1, 1]) g.add(M(rbox(0.08, BIG.y - ch / 2 - (FORM.y + FORM.h / 2) + 0.14, 0.05, 0.015), brass(0.2), { at: [s * 0.42, (BIG.y - ch / 2 + FORM.y + FORM.h / 2) / 2, -0.075] })); // (touching both)
  // the two boxes on the card: the heading and the holder's name
  const [hC, hS] = boxOn(LIC.heading, cw, ch), [nC, nS] = boxOn(LIC.name, cw, ch);
  const hFrame = frame(hS[0] + 0.06, hS[1] + 0.06), nFrame = frame(nS[0] + 0.06, nS[1] + 0.06, '#7fe0ff');
  hFrame.position.set(hC[0], hC[1], 0.03); nFrame.position.set(nC[0], nC[1], 0.03);
  bigCard.add(hFrame, nFrame);
  // the copy of the heading that drops from the card into the form's NAME box
  const copyMat = new THREE.MeshBasicMaterial({ map: headTex(), transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1.4, 1.4, 1.4) });
  const copy = M(new THREE.PlaneGeometry(1, 192 / 1024), copyMat, { cast: false });
  g.add(copy);
  g.updateMatrixWorld(true);
  const A0 = bigCard.localToWorld(new THREE.Vector3(hC[0], hC[1], 0.06)), A1 = form.localToWorld(new THREE.Vector3(fC[0], fC[1], 0.08));

  // ================= the six holders, in front of the form =================
  const holders = [], cards = [];
  ROWS.forEach(([dx, z], i) => {
    const r = cast.add('h' + i, makeStickman(HOLDERS[i]), { at: [dx, 0, z], yaw: -dx * 0.12, face: 'calm' });
    holders.push(r);
    const c = licenceCard(licenceTex({ surname: ['KOWALSKI', 'ZIELINSKA', 'WOJCIK', 'LEWANDOWSKI', 'NOWICKI', 'BIELSKA'][i], first: NAMES[i][0], face: [0, 1, 2, 2, 4, 5][i], seed: 70 + i }), 0.4);
    c.position.set(dx, 1.08, z + 0.3);
    c.rotation.x = -0.1;
    g.add(c);
    cards.push(c);
    r.at(-10).reach([dx + 0.19, 1.03, z + 0.3], { hand: 'L' });
    r.at(-10).reach([dx - 0.19, 1.03, z + 0.3], { hand: 'R' });
    // their own name on a plaque at their feet
    const pl = G(M(rbox(0.5, 0.14, 0.04, 0.02), paint('#1f3a6e', { roughness: 0.3 })), M(new THREE.PlaneGeometry(0.47, 0.115), mapped(signTex([NAMES[i].join(' ')], { w: 512, h: 124, bg: '#1f3a6e', fg: '#ffe08a', border: '#ffe08a' }), 0.4), { at: [0, 0, 0.022], cast: false }));
    pl.position.set(dx, 0.09, z + 0.42);
    pl.rotation.x = -0.5;
    g.add(pl);
  });
  // six copies of the heading, each flying up from a card into the NAME box
  const copies = SIX_T.map(() => { const m = M(new THREE.PlaneGeometry(1, 192 / 1024), copyMat.clone(), { cast: false }); g.add(m); return m; }); // (own materials: each fades as it lands)
  const sp = sparks();
  g.add(sp.g);
  sp.burst(FLY[1], [A1.x, A1.y, A1.z + 0.05], { count: 10, speed: 2.2, life: 0.35, streak: 0.04, dir: [0, 0.3, 1], cone: 0.9, seed: 79 });
  SIX_T.forEach((t0, i) => sp.burst(t0 + 0.42, [A1.x + (i - 2.5) * 0.05, A1.y, A1.z + 0.05], { count: 8, speed: 2.2, life: 0.35, streak: 0.04, dir: [0, 0.3, 1], cone: 0.9, seed: 80 + i }));
  const stars = glint([{ at: [A1.x + 0.5, A1.y + 0.2, A1.z + 0.1], size: 0.6, t0: FLY[1] + 0.05 }, { at: [A1.x - 0.45, A1.y + 0.15, A1.z + 0.1], size: 0.7, t0: W.sameDriver + 0.05 }]);
  g.add(stars.g);
  const _v = new THREE.Vector3();
  timed.push((t) => {
    hFrame.visible = t > W.words && t < W.down + 0.3;
    nFrame.visible = t > W.ownName - 0.25 && t < W.copy + 0.2;
    hFrame.scale.setScalar(hFrame.visible ? 1 + 0.06 * Math.exp(-(t - W.words) * 6) : 1);
    const k = (t - FLY[0]) / (FLY[1] - FLY[0]);
    copy.visible = k > 0 && k < 1;
    if (copy.visible) {
      const e = ease(clamp01(k));
      copy.position.lerpVectors(A0, A1, e);
      copy.position.z += Math.sin(Math.PI * k) * 0.35;
      const wid = lerp(hS[0] * 1.05, fS[0] * 0.95, e) * (1 + 0.1 * Math.sin(Math.PI * k));
      copy.scale.set(wid, wid, 1);
    }
    let landed = 0;
    copies.forEach((m, i) => {
      const kk = (t - SIX_T[i]) / 0.45;
      if (kk >= 1) landed++;
      m.visible = kk > 0 && kk < 1;
      if (!m.visible) return;
      const e = ease(kk);
      _v.copy(cards[i].position).add(new THREE.Vector3(-0.07, 0.1, 0.03));
      m.position.lerpVectors(_v, A1, e);
      m.position.z += Math.sin(Math.PI * kk) * 0.5;
      m.scale.setScalar(lerp(0.25, fS[0] * 0.9, e));
      m.material.opacity = 1 - clamp01((kk - 0.6) / 0.4); // gone as it lands, so the written name stays clean
    });
    ink.visible = t >= FLY[1];
    ink.scale.setScalar(ink.visible ? 1 + 0.08 * Math.exp(-(t - (landed ? SIX_T[landed - 1] + 0.45 : FLY[1])) * 8) : 1);
    fFrame.visible = t > FLY[1] - 0.1;
    dots.forEach((d, i) => { d.visible = i < landed; });
    sp.update(t); stars.update(t);
  });
  // they look at us, then up at the form as their heading flies off, then back at us
  holders.forEach((r, i) => {
    r.at(CUT.s8 - 0.5).lookAt([0, 2.0, 7], { dur: SIX_T[i] - CUT.s8 + 0.5 }).face('calm');
    r.at(SIX_T[i]).lookAt([A1.x, A1.y, A1.z], { dur: 0.9 }).face(i % 2 ? 'shock' : 'wide');
    r.at(SIX_T[i] + 0.9).lookAt([0, 2.0, 7], { dur: 3 }).face(i % 3 ? 'worried' : 'deadpan');
  });

  const shots = [
    // ONE flight, only pushing in and pulling out along the stack: the card; the heading; the name lower down; back a
    // little to see the card and the NAME box under it as the heading drops in; in to read the box; out to the six
    { name: 'reveal: the heading is copied into the name box, for everyone', from: CUT.s8, to: CUT.s9, in: 'push', mood: STAGE, shadow: 12, hazeD: 0.01,
      T: [CUT.s8, W.title, W.ownName, W.copy, W.nameBox + 0.25, W.people + 0.35, W.sameDriver, CUT.s9],
      pos: [[0, 2.96, 4.95], [0, 2.96, 4.6], [0, 2.96, 4.65], [0, 3.35, 4.5], [0, 2.8, 2.9], [0, 3.15, 3.4], [0, 2.95, 6.6], [0, 2.95, 6.8]],
      look: [[0, 2.87, 0], [0, 2.89, 0], [0, 2.89, 0], [0, 3.2, 0], [0, 2.72, 0], [0, 2.7, 0], [0, 2.05, 0.4], [0, 2.05, 0.4]],
      fov: [34, 34, 34, 36, 34, 34, 40, 40], focus: [4.95, 4.6, 4.65, 4.5, 2.9, 3.4, 5.0, 5.2], K: 45, pace: 'push', band: 0.08 },
  ];
  const labels = [
    // (TITLE sits beside the heading: above it, the frame edge pushed it onto the text)
    ['TITLE', { at: [hC[0] + hS[0] / 2 + 0.2, BIG.y + hC[1], 0.1], from: W.title - 0.05, to: W.copy, size: 0.06, rim: '#f6c35a' }],
    ['NAME', { at: [nC[0] + 0.2, BIG.y + nC[1] - nS[1] / 2 - 0.12, 0.15], from: W.ownName - 0.05, to: W.copy + 0.3, size: 0.06, rim: '#7fe0ff' }],
    ['SAME DRIVER', { at: [A1.x, BIG.y + ch / 2 + 0.15, 0.1], from: W.sameDriver - 0.05, to: CUT.s9 - 0.02, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
