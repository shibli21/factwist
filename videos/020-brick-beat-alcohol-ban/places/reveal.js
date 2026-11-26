// 020 place: the REVEAL. A dark showroom with four exhibits in a row, in ONE flight (s9):
//   x = 0     THE LAW      the Prohibition Act open on a lectern at Section 29: fruit juice made at home
//   x = 3.4   THE BRICK    a giant brick turning on a plinth; its wrapper goes see-through: concentrate, no alcohol
//   x = 6.8   LATER        a glass jug: the juice darkens and fizzes while a calendar flips through three weeks
//   x = 10.6  THE WARNING  the warning sheet on a balance: it tips to INTENT, then to WARNED OFF
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, signTex } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xray } from '@kit/toy/labels.js';
import { puffs } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeBrick, bareBrick, makeJug, flipCalendar, balanceScale, lawBook, warnCard, BH, HEAVY } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
// a dark showroom: a warm key from the front, deep plum all round, strong bloom on what glows
const STAGE = {
  sunDir: dir(20, 48), sun: '#fff0dc', sunI: 3.2,
  top: '#1a1030', hor: '#4a2a5a', gnd: '#120c1e', glow: 0.5, disc: 0, envI: 1.25,
  haze: '#160e26', hazeD: 0.01, charTint: '#f6ecff', charShadow: [0.62, 0.6, 0.8],
  bloom: 0.9, exposure: 1.05, sat: 1.08,
};
const XB = 0, XK = 3.4, XJ = 6.8, XS = 10.6;

function plinth(r = 0.7, h = 0.9, word = '') {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [r, 0], [r, 0.08], [r * 0.88, 0.14], [r * 0.82, h - 0.1], [r * 0.9, h - 0.05], [r * 0.9, h], [0, h]], 48), paint('#3a2a5a', { roughness: 0.2 })));
  g.add(M(new THREE.TorusGeometry(r * 0.9, 0.025, 10, 48), brass(0.18), { at: [0, h, 0], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(r, 0.03, 10, 48), brass(0.18), { at: [0, 0.08, 0], rot: [Math.PI / 2, 0, 0] }));
  if (word) {
    const p = F.card(signTex([word], { w: 512, h: 112, bg: '#f6c35a', fg: '#2a1a30', border: null, font: HEAVY }), r * 1.1, r * 0.24);
    p.position.set(0, h * 0.55, r * 0.86);
    g.add(p);
  }
  return g;
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor: dark glossy tiles; a back wall with slim light strips; a pool of light under each exhibit
  const floor = M(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#2a1a40'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(220,170,255,0.35)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [30, 15] }), roughness: 0.2, metalness: 0.3 }), { rot: [-Math.PI / 2, 0, 0], at: [5, 0, 0], cast: false });
  g.add(floor);
  g.add(M(new THREE.PlaneGeometry(60, 14), matte('#1c1230', 1), { at: [5, 7, -5], cast: false }));
  for (let i = 0; i < 12; i++) g.add(M(new THREE.PlaneGeometry(0.08, 5), glow(i % 3 ? '#8a5ac8' : '#f6c35a', 1.4), { at: [-4 + i * 1.6, 3.2, -4.95], cast: false }));
  for (const x of [XB, XK, XJ, XS]) g.add(M(new THREE.CircleGeometry(1.4, 40), new THREE.MeshBasicMaterial({ color: '#ffe4b0', transparent: true, opacity: 0.12, depthWrite: false }), { at: [x, 0.005, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));

  // ---- THE LAW ----
  const book = lawBook();
  at(book, XB, 0, 0, 0);
  g.add(book);
  const glowPage = M(new THREE.PlaneGeometry(0.6, 0.76), new THREE.MeshBasicMaterial({ color: '#ffe4a0', transparent: true, opacity: 0, depthWrite: false }), { cast: false });
  glowPage.rotation.x = -Math.PI / 2;
  glowPage.position.set(0.3, 0.11, 0);
  book.userData.top.add(glowPage);
  timed.push((t) => { glowPage.material.opacity = 0.35 * sm((t - W.homemade) / 0.3) * (1 - sm((t - W.brick2) / 0.4)); });
  g.add(at(plinth(0.45, 0.06, ''), XB, 0, 0));

  // ---- THE BRICK: turning on its plinth, the wrapper goes see-through to show the concentrate ----
  g.add(at(plinth(0.75, 0.9, 'THE BRICK'), XK, 0, 0));
  const turn = new THREE.Group();
  turn.position.set(XK, 0.92, 0);
  g.add(turn);
  const S = 3.6;
  const big = makeBrick({ flavour: 'CLARET', sheet: true });
  big.scale.setScalar(S);
  turn.add(big);
  // its own copies of the materials, so fading them leaves every other brick alone
  const mats = [];
  big.traverse((o) => { if (!o.isMesh) return; o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.transparent = true; mats.push(m); }); });
  const shell = makeBrick({ flavour: 'CLARET', detail: false });
  shell.scale.setScalar(S * 1.01);
  shell.position.y = -0.005;
  const xm = xray(shell, '#7fd8ff', { gain: 0.8, fill: 0.02 });
  turn.add(shell);
  const core = bareBrick();
  core.scale.setScalar(S * 0.92);
  core.position.y = 0.01;
  turn.add(core);
  const T_X = W.noAlcohol - 0.3;
  timed.push((t) => {
    turn.rotation.y = -0.55 + 0.28 * (t - CUT.s9);
    const k = sm((t - T_X) / 0.45);
    mats.forEach((m) => { m.opacity = 1 - 0.92 * k; m.depthWrite = k < 0.5; });
    xm.uniforms.uOpacity.value = k;
    shell.visible = k > 0.01;
    core.visible = k > 0.3;
  });

  // ---- LATER: the jug ferments while the calendar flips ----
  g.add(at(plinth(0.75, 0.6, 'LATER'), XJ, 0, 0));
  const jug = makeJug();
  jug.scale.setScalar(1.15);
  at(jug, XJ - 0.15, 0.62, 0, 0);
  g.add(jug);
  const cal = flipCalendar();
  at(cal, XJ + 0.62, 0.62, 0.15, -0.3);
  g.add(cal);
  const F0 = W.wine2 - 0.1, F1 = W.fermentation + 0.35;
  const fizz = puffs();
  g.add(fizz.g);
  for (let i = 0; i < 8; i++) fizz.burst(F0 + 0.25 + i * 0.22, [XJ - 0.15 + 0.35, 0.62 + 1.55, 0], { count: 2, size: 0.1, color: '#f4e8f0', life: 0.5, spread: 0.08, rise: 0.4, opacity: 0.5, seed: 40 + i });
  timed.push((t) => {
    const k = sm((t - F0) / (F1 - F0));
    jug.userData.set(t, k, Math.min(1, k * 1.6) * (1 - 0.4 * sm((t - F1) / 1.5)));
    cal.userData.day(1 + 20 * Math.min(1, Math.max(0, (t - F0) / (F1 - F0))));
    fizz.update(t);
  });

  // ---- THE WARNING on the balance ----
  g.add(at(plinth(0.75, 0.25, ''), XS, 0, 0));
  const sc = balanceScale({ span: 0.9, h: 1.55, left: 'INTENT?', right: 'WARNED OFF?' });
  at(sc, XS, 0.25, 0, 0);
  g.add(sc);
  const sheet = warnCard(0.62, 0.78);
  sheet.position.set(0, 0.62, 0.1);
  sc.userData.beam.add(sheet);
  const A1 = W.intent - 0.25, A2 = W.warnedOff - 0.2;
  timed.push((t) => {
    const a = 0.26 * sm((t - A1) / 0.45) - 0.52 * sm((t - A2) / 0.5);
    const wob = (t > A1 ? 0.03 * Math.sin((t - A1) * 9) * Math.exp(-(t - A1) * 3) : 0) + (t > A2 ? 0.035 * Math.sin((t - A2) * 9) * Math.exp(-(t - A2) * 3) : 0);
    sc.userData.tip(a + wob);
  });

  const shots = [{
    name: 'reveal: the law, the brick, the jug, the warning on the scales', from: CUT.s9, to: CUT.s10, in: 'flash', mood: STAGE, shadow: 14, hazeD: 0.01,
    T: [CUT.s9, W.law + 0.15, W.juice, W.brick2 + 0.1, W.alcohol, W.wine2 + 0.2, W.fermentation + 0.2, W.warning3 + 0.3, W.intent + 0.2, W.warnedOff + 0.2, CUT.s10],
    pos: [[-1.4, 2.7, 4.6], [-0.2, 2.55, 3.9], [0.3, 2.5, 3.8], [2.9, 2.15, 4.6], [3.7, 2.1, 4.4], [6.2, 2.15, 4.6], [7.1, 2.1, 4.4], [10.2, 2.6, 6.4], [10.45, 2.55, 6.2], [10.8, 2.55, 6.1], [11.0, 2.55, 6.0]],
    look: [[0.0, 1.35, 0.0], [0.15, 1.3, 0.0], [0.2, 1.3, 0.0], [3.4, 1.2, 0.0], [3.4, 1.2, 0.0], [6.95, 1.35, 0.0], [7.0, 1.35, 0.0], [10.6, 1.7, 0.0], [10.6, 1.7, 0.0], [10.6, 1.7, 0.0], [10.6, 1.7, 0.0]],
    fov: [36, 34, 34, 36, 35, 36, 35, 38, 38, 38, 38], focus: [5.0, 4.2, 4.1, 5.1, 4.8, 4.9, 4.6, 6.5, 6.3, 6.2, 6.1], K: 55, band: 0.06,
  }];
  const labels = [
    ['SECTION 29', { at: [XB + 0.35, 1.85, -0.2], from: W.law, to: W.homemade - 0.05, rim: '#f6c35a', size: 0.055 }],
    ['FRUIT JUICE MADE AT HOME', { at: [XB + 0.2, 1.85, -0.2], from: W.homemade, to: W.brick2 - 0.2, rim: '#49d67c', icon: 'tick', size: 0.04 }],
    ['NO ALCOHOL', { at: [XK, 2.0, 0], from: W.noAlcohol, to: W.wine2 - 0.2, rim: '#49d67c', icon: 'tick', size: 0.06 }],
    ['LATER: FERMENTATION', { at: [XJ, 2.45, 0], from: W.later, to: W.warning3 - 0.15, rim: '#c25a9a', size: 0.045 }],
    ['INTENT?', { at: [XS - 0.75, 3.05, 0.2], from: W.intent, to: W.warnedOff - 0.15, rim: '#ff6b5a', icon: 'x', size: 0.055 }],
    ['WARNED OFF?', { at: [XS + 0.75, 3.05, 0.2], from: W.warnedOff, to: CUT.s10 - 0.03, rim: '#49d67c', icon: 'tick', size: 0.055 }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
