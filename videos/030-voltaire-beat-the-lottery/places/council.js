// 030 place: the ROYAL COUNCIL. One visit, one short flight (CUT.s8): three councillors in black robes and white wigs
// behind a long table under the king's arms; the one in the middle stamps the ruling: no rules broken.
// Local space: floor y = 0, back wall at z = -3.6, cameras at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { candelabrum, chandelier, flames, banner, frenchWindow, panelRoom, person, stampSeal, fleurTex, gold, ROYAL, CLARET, SERIF } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;

const COUNCIL_MOOD = {
  ...MOOD.ROOM, sunDir: dir(-20, 38), sun: '#ffe6c4', sunI: 3.0,
  top: '#8a90b0', hor: '#f0dcb8', gnd: '#4a3a3a', glow: 1.0, disc: 0, envI: 0.9,
  haze: '#cbb89c', hazeD: 0.01, charTint: '#fff4e4', charShadow: [0.82, 0.78, 0.84], bloom: 0.62, exposure: 0.92, sat: 1.1,
};
const TABLE = { z: -1.2, w: 3.4, d: 1.0, h: 0.8 };
const DECREE = [0, TABLE.h + 0.004, TABLE.z + 0.15];
const STAMP_T = W.noRules - 0.02;

function decreeTex() {
  return canvasTex(512, 640, (c, w, h) => {
    c.fillStyle = '#f2e9d2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8a6a2e'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = '#2a2430'; c.textAlign = 'center';
    c.font = `700 46px ${SERIF}`; c.fillText('ARRÊT', w / 2, 90);
    c.font = `italic 30px ${SERIF}`; c.fillText('du Conseil du Roi', w / 2, 132);
    c.fillStyle = 'rgba(42,36,48,0.6)'; for (let y = 180; y < h - 140; y += 26) c.fillRect(50, y, w - 100 - (y % 4) * 10, 6);
  });
}
function sealTex() {
  return canvasTex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#b3262a'; c.beginPath(); c.arc(w / 2, h / 2, 118, 0, TAU); c.fill();
    c.strokeStyle = '#7a1418'; c.lineWidth = 10; c.beginPath(); c.arc(w / 2, h / 2, 92, 0, TAU); c.stroke();
    c.fillStyle = '#7a1418'; c.font = `700 120px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('L', w / 2, h / 2 + 6);
  });
}

export function buildCouncil() {
  const g = new THREE.Group(), timed = [];
  const X0 = -4.2, X1 = 4.2, ZB = -3.6, H = 4.6;
  g.add(panelRoom({ X0, X1, ZB, ZF: 8, H, wall: '#c9c2d6', gilt: '#c2913a', floor: '#8e5a32', seed: 41 }));
  // the king's arms over an empty chair of state, banners, columns, windows
  const arms = new THREE.Group();
  arms.add(M(new THREE.CircleGeometry(0.7, 40), mapped(fleurTex(ROYAL, '#e8b84a', 1), 0.4), { cast: false }), M(new THREE.TorusGeometry(0.72, 0.07, 10, 40), gold(0.18)));
  for (let i = 0; i < 5; i++) arms.add(M(new THREE.ConeGeometry(0.07, 0.24, 6), gold(0.2), { at: [-0.34 + i * 0.17, 0.88, 0] }));
  at(arms, 0, 3.45, ZB + 0.08);
  g.add(arms);
  const throne = new THREE.Group();
  throne.add(M(rbox(0.9, 0.12, 0.7, 0.03), gold(0.22), { at: [0, 0.55, 0] }), M(rbox(0.8, 0.12, 0.6, 0.04), matte(ROYAL, 0.6), { at: [0, 0.65, 0] }));
  throne.add(M(rbox(0.9, 1.5, 0.12, 0.04), gold(0.22), { at: [0, 1.3, -0.3] }), M(rbox(0.72, 1.3, 0.06, 0.03), mapped(fleurTex(ROYAL, '#e8b84a', 2), 0.5), { at: [0, 1.3, -0.23] }));
  for (const x of [-0.4, 0.4]) for (const z of [-0.28, 0.28]) throne.add(M(lathe([[0.04, 0], [0.06, 0.1], [0.035, 0.3], [0.05, 0.5]], 10), gold(0.22), { at: [x, 0, z] }));
  at(throne, 0, 0, ZB + 0.8);
  g.add(throne);
  for (const x of [-2.2, 2.2]) g.add(at(banner(1.0, 2.4), x, H - 0.4, ZB + 0.06));
  for (const x of [-3.5, 3.5]) g.add(at(frenchWindow({ w: 1.0, h: 2.6, sill: 0.8, curtain: ROYAL }), x, 0, ZB));
  for (const x of [-1.2, 1.2]) { const col = G(M(lathe([[0.3, 0], [0.3, 0.15], [0.24, 0.25], [0.22, H - 0.5], [0.3, H - 0.35], [0.32, H - 0.2]], 24), paint('#e8e0d2', { roughness: 0.3 })), M(new THREE.TorusGeometry(0.235, 0.03, 8, 24), gold(0.2), { at: [0, 0.3, 0], rot: [Math.PI / 2, 0, 0] })); at(col, x, 0, ZB + 0.4); g.add(col); }
  const ch = chandelier({ r: 0.6, n: 8, drop: 0.9 });
  at(ch, 0, H, -0.6);
  g.add(ch);
  g.add(at(F.rug(5, 3.4, { seed: 11, field: ROYAL, border: CLARET, cream: '#e8b84a' }), 0, 0.006, -0.4));

  // ---- the long table: velvet cloth with a gold fringe, the decree, inkwells, candelabra, quills, ledgers ----
  const tb = new THREE.Group();
  at(tb, 0, 0, TABLE.z);
  g.add(tb);
  tb.add(M(new THREE.BoxGeometry(TABLE.w, 0.04, TABLE.d), matte(ROYAL, 0.6), { at: [0, TABLE.h - 0.02, 0] }));
  tb.add(M(new THREE.BoxGeometry(TABLE.w + 0.02, TABLE.h - 0.08, TABLE.d + 0.02), mapped(fleurTex(ROYAL, '#e8b84a', 3, [4, 1]), 0.7), { at: [0, (TABLE.h - 0.08) / 2 + 0.04, 0] }));
  const n = Math.round(TABLE.w / 0.08);
  for (let i = 0; i < n; i++) tb.add(M(new THREE.ConeGeometry(0.022, 0.07, 6), gold(0.3), { at: [-TABLE.w / 2 + (i + 0.5) * (TABLE.w / n), 0.06, TABLE.d / 2 + 0.012], rot: [Math.PI, 0, 0], cast: false }));
  const decree = F.sheet(decreeTex(), 0.42, 0.52);
  decree.position.set(...DECREE);
  g.add(decree);
  const seal = M(new THREE.PlaneGeometry(0.13, 0.13), new THREE.MeshStandardMaterial({ map: sealTex(), transparent: true, alphaTest: 0.3, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -3 }), { rot: [-Math.PI / 2, 0, 0], at: [DECREE[0] + 0.08, DECREE[1] + 0.003, DECREE[2] + 0.12], cast: false });
  g.add(seal);
  const on = (o, x, z, ry = 0) => { o.position.set(x, TABLE.h, TABLE.z + z); o.rotation.y = ry; g.add(o); return o; };
  on(candelabrum(0.55, 5), -1.25, -0.15); on(candelabrum(0.55, 5), 1.25, -0.15);
  on(F.inkwell(), -0.7, -0.2, 0.2); on(F.inkwell(), 0.75, -0.2, -0.2);
  on(F.paperStack({ w: 0.3, d: 0.4, h: 0.08, seed: 44 }), -1.1, 0.2, 0.2); on(F.paperStack({ w: 0.3, d: 0.4, h: 0.12, seed: 45 }), 1.05, 0.2, -0.15);
  for (const x of [-1.2, 1.2]) { const c = F.sideChair({ seat: 0.5, base: F.WALNUT, pad: CLARET }); at(c, x, 0, TABLE.z - 0.95, Math.PI); g.add(c); }

  const l1 = new THREE.PointLight('#ffd9a0', 5, 9, 2); l1.position.set(0, 3.0, 1.0);
  g.add(l1);
  g.updateMatrixWorld(true);
  const pts = [];
  g.traverse((o) => { if (o.userData.flames) for (const p of o.userData.flames) pts.push(o.localToWorld(new THREE.Vector3(...p)).toArray()); });
  const fl = flames(pts, { size: 1.1 });
  g.add(fl.g);

  // ---- the councillors ----
  const cast = makeCast(g);
  const c1 = cast.add('c1', person(makeStickman, 'councillor'), { at: [-1.15, 0, TABLE.z - 0.75], yaw: 0.15, face: 'stern' });
  const c2 = cast.add('c2', person(makeStickman, 'councillor', { glasses: true }), { at: [0.0, 0, TABLE.z - 0.72], yaw: 0, face: 'stern' });
  const c3 = cast.add('c3', person(makeStickman, 'councillor', { moustache: true }), { at: [1.15, 0, TABLE.z - 0.75], yaw: -0.15, face: 'stern' });
  const stamp = stampSeal();
  g.add(stamp);
  cast.attach(stamp, -10, c2.actor.sockets.handR, { pos: [0, 0.16, 0], rot: [Math.PI, 0, 0] });
  c2.at(-10).carry({ hand: 'R', carry: [0.4, -0.15, 0.6] });
  c2.at(CUT.s8 - 0.5).lookAt(DECREE, { dur: 1.6 });
  c2.at(STAMP_T - 0.4).hammer([DECREE[0] + 0.08, DECREE[1] + 0.2, DECREE[2] + 0.12], { times: [STAMP_T], hand: 'R', lift: 0.5, after: 0.4 });
  c2.at(STAMP_T + 0.35).lookAt([0, 1.6, 6], { dur: 1 }).face('calm');
  c1.at(CUT.s8 - 0.5).lookAt(c2, { dur: 1 }).after(1.3).nod(2);
  c3.at(CUT.s8 - 0.5).lookAt([0, 1.6, 6], { dur: 1 }).after(1.4).nod(2);
  const dust = puffs();
  g.add(dust.g);
  dust.burst(STAMP_T, [DECREE[0] + 0.08, DECREE[1] + 0.03, DECREE[2] + 0.12], { count: 6, size: 0.12, color: '#efe4cc', life: 0.5, spread: 0.18, opacity: 0.4, seed: 2 });
  const stars = glint([{ at: [0, 3.45 + 0.7, ZB + 0.2], size: 0.5, t0: W.council }]);
  g.add(stars.g);
  timed.push((t) => { fl.update(t); dust.update(t); stars.update(t); seal.visible = t >= STAMP_T; });

  const shots = [{
    name: 'council: the ruling, no rules broken', from: CUT.s8, to: CUT.s9, in: 'flash', mood: COUNCIL_MOOD, shadow: 7, band: 0.04,
    T: [CUT.s8, STAMP_T, CUT.s9],
    pos: [[0.5, 1.95, 4.4], [0.2, 1.8, 3.5], [0.1, 1.75, 3.2]],
    look: [[0.0, 1.4, -1.8], [0.0, 1.3, -1.7], [0.0, 1.3, -1.7]],
    fov: [36, 34, 34], focus: [6.3, 5.4, 5.1], K: 70,
  }];
  const labels = [
    ['ROYAL COUNCIL', { at: [0, 2.55, TABLE.z - 0.7], from: W.royal, to: STAMP_T - 0.1, size: 0.05, rim: '#f6c35a' }],
    ['NO RULES BROKEN', { at: [0, 2.55, TABLE.z - 0.7], from: STAMP_T + 0.05, to: CUT.s9 - 0.02, size: 0.055, icon: 'tick', rim: '#49d67c' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
