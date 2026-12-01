// 034 place: the PRIZE, 2005. On a blue stage strewn with flowers, Marshall and Warren hold up their medals; on the big
// screen behind them, the spirals. ONE flight (CUT.s11): a push in on the two of them. The medals are our own
// design (a generic profile), not the real one. Local space: floor y = 0, the screen wall at z = ZB, cameras at +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { M, G, at, rbox, cyl, lathe, TAU, F, MARSHALL_SUIT, WARREN_SUIT, micrographTex, screenMat, upright } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const HALL = {
  ...MOOD.ROOM, sunDir: dir(-12, 42), sun: '#fff2dc', sunI: 2.7, top: '#3a4a7a', hor: '#c9b8d8', gnd: '#2a2440',
  envI: 1.0, glow: 0.6, disc: 0, haze: '#3a3a60', hazeD: 0.008, charTint: '#fff6ea', charShadow: [0.78, 0.76, 0.84], bloom: 0.7, exposure: 0.9, sat: 1.1,
};
const ZB = -3.4;
const MAR = [-0.45, 0.3, -0.9], WAR = [0.45, 0.3, -0.85];
const SCR = [0, 3.1, ZB + 0.05]; // the screen's centre

// a gold medal of our own design: a profile facing left, a laurel, a beaded rim
let medalMat = null;
function medal(r = 0.07) {
  if (!medalMat) {
    const tex = canvasTex(256, 256, (c, w, h) => {
      const gr = c.createRadialGradient(w * 0.4, h * 0.35, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, '#ffe08a'); gr.addColorStop(1, '#d4952a');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,236,170,0.6)'; for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; c.beginPath(); c.arc(w / 2 + Math.cos(a) * w * 0.45, h / 2 + Math.sin(a) * h * 0.45, 3, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(160,100,20,0.45)'; c.beginPath(); c.ellipse(w * 0.52, h * 0.45, w * 0.17, h * 0.21, 0, 0, TAU); c.fill(); c.fillRect(w * 0.44, h * 0.6, w * 0.18, h * 0.16);
      c.strokeStyle = 'rgba(150,90,20,0.5)'; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, h / 2, w * 0.36, Math.PI * 0.2, Math.PI * 0.8); c.stroke();
    });
    medalMat = new THREE.MeshStandardMaterial({ map: tex, metalness: 1, roughness: 0.22, envMapIntensity: 1.3 });
  }
  const edge = new THREE.MeshStandardMaterial({ color: '#f0b84a', metalness: 1, roughness: 0.18 });
  const g = G(M(new THREE.CylinderGeometry(r, r, 0.012, 40), [edge, medalMat, medalMat], { rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(r, 0.004, 8, 40), edge, { at: [0, 0, 0.006] }));
  return g;
}
// an open blue case with the medal standing in its lid
function medalCase() {
  const g = new THREE.Group(), lth = new THREE.MeshPhysicalMaterial({ color: '#1f3a7a', roughness: 0.35, clearcoat: 0.7 });
  g.add(M(rbox(0.2, 0.04, 0.16, 0.012), lth, { at: [0, 0, 0] }), M(rbox(0.18, 0.008, 0.14, 0.004), matte('#f2ecdc', 0.9), { at: [0, 0.022, 0], cast: false }));
  const lid = G(M(rbox(0.2, 0.16, 0.03, 0.012), lth, { at: [0, 0.08, 0] }), M(new THREE.PlaneGeometry(0.17, 0.14), matte('#f2ecdc', 0.9), { at: [0, 0.08, 0.016], cast: false }));
  lid.position.set(0, 0.02, -0.07);
  lid.rotation.x = -0.25;
  const m = medal(0.055);
  m.position.set(0, 0.085, 0.024);
  lid.add(m);
  g.add(lid);
  return g;
}

export function buildNobel() {
  const g = new THREE.Group(), timed = [];
  // the hall: a deep blue floor, the stage with a flower-lined front, the back wall with the big screen, organ-like pillars
  g.add(M(new THREE.PlaneGeometry(30, 20), matte('#2a2850', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 4], cast: false }));
  const carpet = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#2a4aa0'; c.fillRect(0, 0, w, h); c.fillStyle = '#3456b0'; for (let i = 0; i < 8; i++) c.fillRect(0, i * 32, w, 3); }, { repeat: [6, 3] });
  g.add(M(rbox(12, 0.3, 5.2, 0.04), mapped(carpet, 0.8), { at: [0, 0.15, ZB + 2.6] }));
  const r = rng(3);
  for (let i = 0; i < 34; i++) { const x = -5.6 + i * 0.34; g.add(M(new THREE.SphereGeometry(0.13 + r() * 0.05, 10, 8), matte(['#f6f0e6', '#f0c84a', '#e7a1a8', '#f6f0e6', '#d9342c'][i % 5], 0.7), { at: [x, 0.42 + r() * 0.08, ZB + 5.0] }), M(new THREE.IcosahedronGeometry(0.15, 0), matte('#3f7a3c', 0.8), { at: [x + 0.1, 0.4, ZB + 5.05] })); }
  g.add(M(new THREE.BoxGeometry(14, 8, 0.3), paint('#26306a', { roughness: 0.6 }), { at: [0, 4, ZB - 0.15] }));
  for (let i = -5; i <= 5; i++) if (Math.abs(i) > 1) g.add(M(cyl(0.12, 6.5, 16), paint('#c9b8e0', { roughness: 0.35 }), { at: [i * 0.9, 3.25, ZB + 0.25] }), M(new THREE.SphereGeometry(0.16, 12, 8), brass(0.2), { at: [i * 0.9, 6.55, ZB + 0.25] }));
  // the big screen with the spirals, in a brass frame
  g.add(M(rbox(3.0, 2.2, 0.1, 0.04), paint('#141428'), { at: [SCR[0], SCR[1], SCR[2]] }));
  g.add(M(new THREE.PlaneGeometry(2.0, 2.0), screenMat(micrographTex(), 0.95), { at: [SCR[0], SCR[1], SCR[2] + 0.06], cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(0.06, 2.3, 0.12, 0.02), brass(0.2), { at: [SCR[0] + s * 1.53, SCR[1], SCR[2] + 0.04] }), M(rbox(3.1, 0.06, 0.12, 0.02), brass(0.2), { at: [SCR[0], SCR[1] + s * 1.13, SCR[2] + 0.04] }));
  g.add(M(new THREE.PlaneGeometry(1.4, 0.3), mapped(signTex(['2005'], { w: 512, h: 110, bg: '#26306a', fg: '#f2c86a', border: null }), 0.5), { at: [SCR[0], SCR[1] + 1.45, ZB + 0.01], cast: false }));
  // a lectern, a table with the diplomas, flowers in tall urns, chairs on the stage
  const lect = G(M(rbox(0.6, 1.1, 0.45, 0.03), F.wood(F.WALNUT, 504), { at: [0, 0.55, 0] }), M(rbox(0.7, 0.05, 0.55, 0.02), F.wood(F.WALNUT, 505), { at: [0, 1.15, 0.02], rot: [0.25, 0, 0] }), M(cyl(0.012, 0.3, 8), brass(0.2), { at: [0.15, 1.3, 0.1], rot: [0.6, 0, 0] }));
  g.add(at(lect, -2.3, 0.3, ZB + 1.3, 0.3));
  const urn = () => { const u = G(M(lathe([[0.001, 0], [0.16, 0], [0.22, 0.5], [0.14, 0.8], [0.2, 0.9], [0.001, 0.9]], 24), paint('#e9e2cf', { roughness: 0.3 }))); for (let i = 0; i < 14; i++) u.add(M(new THREE.SphereGeometry(0.1, 10, 8), matte(['#f6f0e6', '#f0c84a', '#e7a1a8', '#d9342c'][i % 4], 0.7), { at: [(r() - 0.5) * 0.5, 1.0 + r() * 0.4, (r() - 0.5) * 0.4] })); return u; };
  g.add(at(urn(), -3.3, 0.3, ZB + 0.8), at(urn(), 3.3, 0.3, ZB + 0.8));
  const table = G(M(rbox(1.2, 0.05, 0.6, 0.01), matte('#f4efe2', 0.8), { at: [0, 0.76, 0] }), M(rbox(1.22, 0.74, 0.62, 0.01), matte('#efe8d8', 0.85), { at: [0, 0.37, 0] }));
  for (let i = 0; i < 2; i++) table.add(at(G(M(rbox(0.3, 0.03, 0.22, 0.01), new THREE.MeshPhysicalMaterial({ color: '#7a2a2e', roughness: 0.4, clearcoat: 0.6 }))), -0.25 + i * 0.5, 0.8, 0, 0.1));
  g.add(at(table, 2.3, 0.3, ZB + 1.2, -0.3));
  for (let i = 0; i < 3; i++) g.add(at(F.sideChair({ pad: '#2a4aa0' }), -1.6 + i * 0.55, 0.3, ZB + 0.6));
  const lights = G();
  for (let i = 0; i < 6; i++) lights.add(M(new THREE.SphereGeometry(0.1, 10, 8), glow('#fff0d0', 2.4), { at: [-3 + i * 1.2, 7.2, ZB + 1.5], cast: false }));
  g.add(lights);
  const pl = new THREE.PointLight('#ffe8c8', 6, 9, 2);
  pl.position.set(0, 3.2, 1.5);
  g.add(pl);

  // ---- the people ----
  const cast = makeCast(g);
  const mar = cast.add('marshall', makeStickman(MARSHALL_SUIT), { at: MAR, yaw: 0.15, face: 'happy' });
  const war = cast.add('warren', makeStickman(WARREN_SUIT), { at: WAR, yaw: -0.15, face: 'happy' });
  const c1 = medalCase(), c2 = medalCase();
  g.add(c1, c2);
  cast.attach(c1, -10, mar.actor.sockets.handL, { spin: upright(mar.actor, [0, 0.02, 0.06], 0.45) });
  cast.attach(c2, -10, war.actor.sockets.handR, { spin: upright(war.actor, [0, 0.02, 0.06], 0.45) });
  mar.at(-10).carry({ hand: 'L', carry: [0.3, -0.2, 0.75] });
  war.at(-10).carry({ hand: 'R', carry: [0.3, -0.2, 0.75] });
  mar.at(W.won - 0.2).carry({ hand: 'L', carry: [0.25, -0.02, 0.85] }).face('laugh', 1.2);
  war.at(W.won - 0.1).carry({ hand: 'R', carry: [0.25, -0.02, 0.85] });
  mar.at(W.marshall3).lookAt([0, 1.8, 4], { dur: 100 });
  war.at(W.warren3).lookAt([0, 1.8, 4], { dur: 100 }).nod(2);
  mar.at(W.prize).face('smug');

  const stars = glint([{ at: () => c1.getWorldPosition(new THREE.Vector3()).sub(g.position).add(new THREE.Vector3(0, 0.12, 0.05)).toArray(), size: 0.18, t0: W.y2005, dur: 0.4 }, { at: () => c2.getWorldPosition(new THREE.Vector3()).sub(g.position).add(new THREE.Vector3(0, 0.12, 0.05)).toArray(), size: 0.15, t0: W.prize, dur: 0.4 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [{
    name: 'the prize: Marshall and Warren with their medals, the spirals behind them', from: CUT.s11, to: CUT.back, in: 'cut', mood: HALL, shadow: 10, pace: 'push',
    T: [CUT.s11, W.won, CUT.back],
    pos: [[0.15, 2.55, 6.2], [0.08, 2.15, 4.6], [0.05, 2.08, 4.2]],
    look: [[0.0, 1.9, -1.2], [0.0, 1.62, -0.9], [0.0, 1.58, -0.9]],
    fov: [36, 33, 32], focusOn: [0, 1.6, -0.9], K: 45, band: 0.05,
  }];
  const labels = [
    ['2005', { at: [0, 2.45, -0.9], from: W.y2005, to: W.marshall3 - 0.1, size: 0.07, rim: '#f6c35a' }],
    ['MARSHALL & WARREN', { at: [0, 2.45, -0.9], from: W.marshall3, to: W.nobel - 0.1, size: 0.05 }],
    ['NOBEL PRIZE', { at: [0, 2.45, -0.9], from: W.nobel, to: CUT.back - 0.05, size: 0.06, rim: '#f6c35a' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
