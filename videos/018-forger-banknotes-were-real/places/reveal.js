// 018 place: the REVEAL. A dark showroom where the trick is shown with models, in ONE flight (CUT.s9 to s10):
//   "never faked any money"   a tall stack of notes on a plinth: REAL MONEY
//   "He faked the order"      the forged order on an easel: its rim burns red, FAKE ORDER
//   "real plates"             the press model in x-ray cyan, running; its plate cylinder turns gold: REAL PLATES
//   "Every note was perfect"  a fan of notes rises over the stack: PERFECT
//   "But the serial numbers"  two giant notes side by side, one in a citizen's pocket, one of Reis's: their serial
//                             numbers light up character by character, the same on both, and a gold bridge joins them
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, glow, canvasTex, mapped } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, band } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { xray, xrayMat } from '@kit/toy/labels.js';
import { makeStickman, makeCast, back, ease } from '@kit/actor';
import * as F from '@kit/toy/furniture.js';
import { printingPress, contract, noteBrick, note } from '../props.js';
import { MAN } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const SHOW = {
  sunDir: dir(20, 50), sun: '#fff0dc', sunI: 3.4,
  top: '#141c40', hor: '#3e5294', gnd: '#10142a', glow: 0.5, disc: 0, envI: 1.4,
  haze: '#121a38', hazeD: 0.008, charTint: '#eef2ff', charShadow: [0.62, 0.64, 0.8], bloom: 0.9, exposure: 1.14, sat: 1.1,
};
const SERIAL = '7G 04117';
const TWIN = 0.0, TWZ = -4.4; // x and z of the twin notes: the whole reveal stands on one line of sight (z), near to far:
// the stack (z 4.6), the easel (2.9), the press (0.3, low, the camera flies over it), the twin notes (-4.4)
const T_SER = W.serial - 0.05; // the characters light up from here, one every 0.09 s
const T_BRIDGE = W.numbers + 0.55;

function plinth(r = 1.0, h = 0.6, color = '#24366e') {
  const g = G(M(lathe([[0, 0], [r, 0], [r, h * 0.3], [r * 0.93, h * 0.35], [r * 0.9, h * 0.9], [r * 0.86, h], [0, h]], 48), paint(color, { roughness: 0.18 })));
  g.add(M(band(r, 0.05, 0.02, 48), brass(0.18), { at: [0, h * 0.28, 0] }), M(band(r * 0.86, 0.04, 0.015, 48), brass(0.18), { at: [0, h * 0.95, 0] }));
  return g;
}
const charTex = new Map();
function tileTex(ch) {
  if (!charTex.has(ch)) charTex.set(ch, canvasTex(96, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#c2242a'; c.font = `104px ${F.HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, w / 2, h / 2 + 6); }));
  return charTex.get(ch);
}
// a row of character tiles; each turns from pale to glowing gold when lit
function serialRow(text) {
  const g = new THREE.Group(), tiles = [];
  const chars = text.replace(' ', '').split('');
  chars.forEach((ch, i) => {
    const mat = new THREE.MeshStandardMaterial({ map: tileTex(ch), roughness: 0.3, emissive: new THREE.Color('#ffb347'), emissiveIntensity: 0, emissiveMap: tileTex(ch) });
    const tile = M(rbox(0.15, 0.2, 0.04, 0.015), [matte('#e8e2d2'), matte('#e8e2d2'), matte('#e8e2d2'), matte('#e8e2d2'), mat, matte('#e8e2d2')]);
    tile.position.set((i - (chars.length - 1) / 2) * 0.18 + (i >= 2 ? 0.06 : 0), 0, 0);
    g.add(tile);
    tiles.push({ tile, mat });
  });
  return { g, tiles };
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  g.add(M(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#1c2654'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [30, 20] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [4, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(60, 20), matte('#121a3c', 1), { at: [4, 10, -7], cast: false }));
  for (let i = -6; i <= 10; i++) g.add(M(rbox(0.12, 9, 0.12, 0.03), brass(0.3), { at: [i * 1.8, 4.5, -6.9] }));
  for (const x of [-4.2, 3.2, 10.6]) { g.add(at(G(M(cyl(0.05, 3.4, 10), brass(0.2), { at: [0, 1.7, 0] }), M(cyl(0.25, 0.06, 20), brass(0.2), { at: [0, 0.03, 0] }), M(new THREE.SphereGeometry(0.22, 16, 12), glow('#ffe2a8', 2.4), { at: [0, 3.5, 0], cast: false })), x, 0, -2.6)); const L = new THREE.PointLight('#ffd49a', 4, 9, 2); L.position.set(x, 3.3, -2.2); g.add(L); }

  // ================= the press model, x-ray, on its plinth =================
  const pl = plinth(1.6, 0.5); g.add(pl);
  const press = printingPress();
  press.scale.setScalar(0.55);
  press.position.set(0, 0.5, -0.3);
  pl.position.z = -0.3;
  g.add(press);
  const cyan = xray(press, '#59d8ff', { gain: 0.9, fill: 0.05 });
  const gold = xrayMat('#ffcc5a', { gain: 2.2, fill: 0.3 });
  const plateMeshes = [];
  press.userData.plate.traverse((o) => { if (o.isMesh) plateMeshes.push(o); });
  timed.push((t) => {
    press.userData.update(t);
    const k = seg(t, W.realPlates - 0.15, W.realPlates + 0.15);
    for (const m of plateMeshes) m.material = k > 0 ? gold : cyan;
    gold.uniforms.uGain.value = 2.2 + 2.5 * Math.exp(-Math.max(0, t - W.realPlates) * 3);
  });

  // ================= the stack of real notes =================
  const ST = [0.35, 0, 4.6];
  const pl2 = plinth(0.7, 0.5, '#2f5a4a'); pl2.position.set(ST[0], 0, ST[2]); g.add(pl2);
  for (let k = 0; k < 10; k++) { const b = noteBrick({ h: 0.06, band: k % 2 === 0 }); b.scale.set(1.6, 1, 1.6); b.position.set(ST[0] + Math.sin(k * 2.3) * 0.02, 0.5 + k * 0.06, ST[2] + Math.cos(k * 1.7) * 0.02); b.rotation.y = Math.sin(k) * 0.08; g.add(b); }
  // "every note was perfect": a fan of notes rises out of the press
  const FAN = [0.35, 1.6, 0.3];
  const fan = Array.from({ length: 7 }, (_, i) => { const n = note('2M 41708', { w: 0.42, h: 0.224 }); g.add(n); return n; });
  timed.push((t) => fan.forEach((n, i) => {
    const k = back(seg(t, W.perfect - 0.25 + i * 0.05, W.perfect + 0.25 + i * 0.05));
    n.visible = k > 0 && t < W.serial; // the fan goes before the camera flies on to the twin notes
    const a = (i - 3) * 0.32;
    n.position.set(FAN[0] + Math.sin(a) * 0.45 * k, FAN[1] + 0.35 * k + Math.cos(a) * 0.25 * k, FAN[2]);
    n.rotation.set(0, 0, -a * k);
    n.scale.setScalar(Math.max(0.01, k));
  }));

  // ================= the forged order on its easel =================
  const OR = [0.0, 0, 2.9];
  const easel = F.easel({ w: 1.2, h: 1.6, bottom: 0.5 });
  easel.position.set(OR[0], 0, OR[2]); easel.rotation.y = 0.2; g.add(easel);
  const order = contract({ w: 0.95, h: 1.32, inked: false });
  order.position.set(0, 0.05, 0.03);
  easel.userData.board.add(order);
  const burn = new THREE.Group(), red = glow('#ff4a3a', 2.6);
  for (const [w, h, x, y] of [[1.06, 0.05, 0, 0.7], [1.06, 0.05, 0, -0.6], [0.05, 1.35, -0.53, 0.05], [0.05, 1.35, 0.53, 0.05]]) burn.add(M(new THREE.BoxGeometry(w, h, 0.02), red, { at: [x, y, 0.05], cast: false }));
  const crossM = glow('#ff4a3a', 3);
  burn.add(M(rbox(1.2, 0.09, 0.02, 0.01), crossM, { at: [0, 0.05, 0.07], rot: [0, 0, 0.9], cast: false }), M(rbox(1.2, 0.09, 0.02, 0.01), crossM, { at: [0, 0.05, 0.07], rot: [0, 0, -0.9], cast: false }));
  easel.userData.board.add(burn);
  timed.push((t) => { const k = back(seg(t, W.faked - 0.05, W.faked + 0.2)); burn.visible = k > 0; burn.scale.setScalar(Math.max(0.01, k)); });

  // ================= the twin notes =================
  // stacked: the note from a pocket below, Reis's note above, each with its serial number in tiles under it
  const twins = [[1.3, 0.72, 0.15], [2.62, 2.0, -0.1]].map(([ny, ry, z]) => {
    const grp = new THREE.Group();
    const n = note(SERIAL, { w: 1.4, h: 0.747, big: true });
    n.position.y = ny;
    grp.add(n);
    const row = serialRow(SERIAL);
    row.g.position.set(0, ry, 0.1);
    grp.add(row.g);
    grp.position.set(TWIN, 0.5, z + TWZ); // raised 0.5 m so the citizen never covers the serials
    g.add(grp);
    return { grp, row };
  });
  g.add(at(plinth(0.5, 0.2, '#24366e'), TWIN, 0, TWZ + 0.1), M(cyl(0.03, 3.0, 10), brass(0.2), { at: [TWIN, 2.0, TWZ - 0.14] }));
  const bridge = M(new THREE.TorusGeometry(0.64, 0.03, 8, 40, Math.PI), glow('#ffcc5a', 2.8), { at: [TWIN + 0.78, 1.86, TWZ + 0.1], rot: [0, 0, -Math.PI / 2], cast: false });
  g.add(bridge);
  timed.push((t) => {
    for (const tw of twins) tw.row.tiles.forEach((o, i) => { const k = seg(t, T_SER + i * 0.09, T_SER + i * 0.09 + 0.12); o.mat.emissiveIntensity = 1.8 * k; o.tile.scale.setScalar(1 + 0.25 * k * Math.exp(-Math.max(0, t - T_SER - i * 0.09) * 6)); });
    const kb = ease(seg(t, T_BRIDGE, T_BRIDGE + 0.4));
    bridge.visible = kb > 0; bridge.scale.set(1, Math.max(0.01, kb), 1);
  });
  // the citizen with the original in his hand, beside the left note
  const cast = makeCast(g, { ground: () => 0 }) // feet rest on the floor (ground.js);
  const cit = cast.add('citizen', makeStickman(MAN), { at: [TWIN - 1.0, 0, TWZ + 1.6], yaw: 0.3, face: 'calm' });
  const own = note(SERIAL, { inked: true });
  g.add(own);
  cast.attach(own, -10, cit.actor.sockets.handR, { pos: [0.02, 0.09, 0.05], rot: [-0.2, 0.1, 0.1] });
  cit.at(-10).carry({ hand: 'R', carry: [-0.2, -0.05, 0.6] });
  cit.at(CUT.s9).lookAt(own, { dur: 3 });
  cit.at(W.already - 0.2).lookAt([TWIN - 0.3, 1.7, 6], { dur: 0.8 }).face('worried');
  cit.at(W.pockets).lookAt([TWIN - 0.4, 1.7, 6], { dur: 0.8 }).face('shock');

  const stars = glint([{ at: [ST[0], 1.2, ST[2] + 0.2], size: 0.6, t0: W.money2 }, { at: [0, 1.5, 0.3], size: 0.7, t0: W.realPlates + 0.05 }, { at: [TWIN + 1.4, 1.86, TWZ + 0.2], size: 0.8, t0: T_BRIDGE + 0.3 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  // ONE push along one line of sight (no pan): the stack (near), the easel, the press (low: the camera flies over it),
  // the twin notes (far); each beat lands as the push reaches its subject
  const shots = [{
    name: 'reveal: real money, fake order, real plates, perfect notes, the same serial numbers', from: CUT.s9, to: CUT.s10, in: 'flash', mood: SHOW, shadow: 10, hazeD: 0.008,
    T: [CUT.s9, W.money2, W.order, W.realPlates + 0.1, W.perfect + 0.1, W.serial + 0.1, W.reiss + 0.1, W.already + 0.2, CUT.s10],
    pos: [[0.35, 3.6, 11.5], [0.35, 3.3, 9.0], [0.2, 3.1, 6.6], [0.1, 2.9, 4.6], [0.1, 2.9, 3.4], [0.1, 2.8, 2.4], [0.1, 2.6, 1.9], [-0.1, 2.4, 1.6], [-0.1, 2.4, 1.5]],
    look: [[0.2, 1.2, 2.6], [0.2, 1.25, 2.2], [0.1, 1.3, 1.5], [0.0, 1.4, -0.3], [0.0, 1.45, -2.4], [0.0, 1.9, TWZ + 0.3], [0.0, 2.0, TWZ], [0.0, 2.05, TWZ + 0.4], [0.0, 2.05, TWZ + 0.4]],
    fov: [38, 38, 38, 38, 38, 40, 40, 40, 40], focus: [7.0, 4.6, 4.2, 4.6, 3.8, 6.5, 6.4, 6.0, 5.9], K: 44, pace: 'push', band: 0.06,
  }];
  const labels = [
    ['REAL MONEY', { at: [ST[0], 1.9, ST[2]], from: W.never, to: W.faked - 0.25, icon: 'tick', size: 0.055 }],
    ['FAKE ORDER', { at: [OR[0] + 0.1, 2.75, OR[2]], from: W.faked, to: W.printer2 - 0.1, icon: 'x', rim: '#ff6b5a', size: 0.055 }],
    ['REAL PLATES', { at: [0.0, 2.5, 0.0], from: W.realPlates - 0.05, to: W.perfect - 0.3, icon: 'tick', size: 0.055 }],
    ['PERFECT', { at: [0.5, 2.9, 0.3], from: W.perfect, to: W.but, icon: 'tick', size: 0.06 }],
    ["REIS'S NOTE", { at: [TWIN + 0.2, 3.7, TWZ - 0.1], from: W.reiss - 0.05, to: CUT.s10 - 0.05, size: 0.045 }],
    ['IN A POCKET', { at: [TWIN - 1.0, 1.95, TWZ + 1.6], from: W.already - 0.05, to: CUT.s10 - 0.05, size: 0.045 }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
