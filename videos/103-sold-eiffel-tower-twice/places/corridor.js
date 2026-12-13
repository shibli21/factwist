// 103 place: the hotel corridor after the meeting, at dusk (CUT.doubt to CUT.pay), ONE flight down the corridor's length:
//   Poisson clutches his bid sheet ("André Poisson, wanted it badly") -> his face falls, he looks at Lustig ("the rush
//   bothered him") -> in on Poisson, who turns to the lens: "Why so secret? Who are you, really?" (the sweat drop, the
//   video's one gag) -> back to the two of them as Lustig steps in close ("leaned in and confessed") -> Lustig shows a
//   tiny PAY packet and shrugs ("his pay was tiny") -> he holds out an open palm ("a little extra").
import * as THREE from 'three';
import { paint, matte, mapped, brass, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, at, rbox, cyl, lathe, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { wood, WALNUT } from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { LUSTIG, POISSON, bidTex, payPacket, hotelWallTex, sconce, giltFrame, landscape } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const HALL = { ...MOOD.ROOM, sunDir: dir(15, 58), sun: '#ffc890', sunI: 1.5, envI: 0.8, top: '#7a5a48', hor: '#d9a878', hazeD: 0.01, haze: '#c08a68', exposure: 1.02 };
const XW = 1.35, Z0 = -14, Z1 = 6; // the walls at +-XW, from Z0 to Z1
const PS = [0.42, 0, 0.0], LS = [-0.48, 0, -0.5], LIN = [-0.3, 0, -0.32];
const CAM = [0.3, 1.5, 4.2];

export function buildCorridor() {
  const g = new THREE.Group(), timed = [];
  // ---- floor, a patterned runner, the walls ----
  g.add(M(new THREE.PlaneGeometry(2 * XW + 1, Z1 - Z0), wood('#7a4a2a', 31), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (Z0 + Z1) / 2], cast: false }));
  const runner = canvasTex(128, 512, (c, w, h) => { c.fillStyle = '#7a2230'; c.fillRect(0, 0, w, h); c.fillStyle = '#d6a842'; c.fillRect(8, 0, 6, h); c.fillRect(w - 14, 0, 6, h); for (let y = 0; y < h; y += 64) { c.fillStyle = '#1f3a5a'; c.beginPath(); c.moveTo(w / 2, y + 8); c.lineTo(w - 30, y + 32); c.lineTo(w / 2, y + 56); c.lineTo(30, y + 32); c.fill(); } }, { repeat: [1, 8] });
  g.add(M(new THREE.PlaneGeometry(1.5, Z1 - Z0), mapped(runner, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, (Z0 + Z1) / 2], cast: false }));
  const wt = hotelWallTex(4, '#e9d2a8', '#dcc090'); wt.repeat.set(8, 1);
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.2, 3.4, Z1 - Z0), mapped(wt, 0.7), { at: [s * (XW + 0.1), 1.7, (Z0 + Z1) / 2] }));
  // the window at the far end: dusk sky
  g.add(M(new THREE.BoxGeometry(2 * XW + 0.4, 3.4, 0.2), mapped(hotelWallTex(5, '#e9d2a8', '#dcc090'), 0.7), { at: [0, 1.7, Z0 - 0.1] }));
  g.add(M(new THREE.PlaneGeometry(1.3, 2.0), new THREE.MeshBasicMaterial({ map: canvasTex(128, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a4a80'); gr.addColorStop(0.6, '#f0a070'); gr.addColorStop(1, '#ffd49a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2440'; c.fillRect(0, h * 0.8, w, h * 0.2); c.fillRect(w / 2 - 3, 0, 6, h); c.fillRect(0, h * 0.4, w, 6); }) }), { at: [0, 1.7, Z0 + 0.01], cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(0.5, 2.6, 0.08, 0.03), paint('#7a2e2a', { roughness: 0.6 }), { at: [s * 0.85, 1.6, Z0 + 0.06] }));
  // doors with brass numbers, sconces, framed pictures, a console with a vase, a palm
  const doorM = wood('#5a3220', 32);
  for (const [s, z, n] of [[1, -3.2, '14'], [-1, -5.6, '15'], [1, -8.4, '16'], [-1, -11, '17'], [-1, 2.6, '13']]) {
    const x = s * (XW - 0.02);
    g.add(M(rbox(0.08, 2.3, 1.0, 0.02), doorM, { at: [x, 1.15, z] }));
    g.add(M(rbox(0.1, 2.45, 1.2, 0.02), wood('#3a2014', 33), { at: [x + s * 0.02, 1.2, z] }));
    g.add(M(new THREE.SphereGeometry(0.035, 10, 8), brass(0.2), { at: [x - s * 0.06, 1.05, z + 0.38] }));
    g.add(M(new THREE.PlaneGeometry(0.22, 0.14), mapped(signTex([n], { w: 128, h: 80, bg: '#c9963a', fg: '#3a2410', border: '#7a5420', font: 'Georgia, serif' }), 0.3, { metalness: 0.6 }), { at: [x - s * 0.045, 1.85, z], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  }
  const lights = [];
  for (let z = 1.5; z > Z0 + 1; z -= 2.6) for (const s of [-1, 1]) {
    const sc = sconce(true); sc.position.set(s * XW, 2.05, z); sc.rotation.y = -s * Math.PI / 2; g.add(sc);
    if (z > -6) { const pl = new THREE.PointLight('#ffcf90', 3.2, 4.5, 2); pl.position.set(s * (XW - 0.3), 2.2, z); g.add(pl); lights.push(pl); }
  }
  g.add(at(giltFrame(0.8, 0.6, landscape(7, '#e9a878', '#6a7a4a')), -XW, 1.75, -1.5, Math.PI / 2));
  g.add(at(giltFrame(0.7, 0.9, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#e8eef0'); gr.addColorStop(1, '#a8b6c0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), XW, 1.65, 0.9, -Math.PI / 2));
  g.add(M(rbox(0.36, 0.06, 1.0, 0.01), wood(WALNUT, 34), { at: [-XW + 0.2, 0.86, -1.5] }));
  for (const dz of [-0.4, 0.4]) g.add(M(lathe([[0.03, 0], [0.04, 0.1], [0.02, 0.4], [0.035, 0.83], [0, 0.83]], 10), wood(WALNUT, 35), { at: [-XW + 0.25, 0, -1.5 + dz] }));
  g.add(M(lathe([[0, 0], [0.06, 0], [0.09, 0.1], [0.05, 0.22], [0.07, 0.3], [0, 0.3]], 16), paint('#2f6aa0', { roughness: 0.15 }), { at: [-XW + 0.2, 0.89, -1.5] }));
  for (let i = 0; i < 5; i++) g.add(M(new THREE.SphereGeometry(0.055, 10, 8), paint(i % 2 ? '#f2c230' : '#c23a34', { roughness: 0.5 }), { at: [-XW + 0.2 + Math.cos(i * 1.3) * 0.08, 1.25 + (i % 2) * 0.05, -1.5 + Math.sin(i * 1.3) * 0.08] }));
  g.add(M(cyl(0.22, 0.4, 16, 0.18), paint('#2f5a6a', { roughness: 0.25 }), { at: [XW - 0.3, 0.2, -2.2] }));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; g.add(M(new THREE.ConeGeometry(0.08, 0.9, 6), paint('#3f7a3a', { roughness: 0.6 }), { at: [XW - 0.3 + Math.cos(a) * 0.2, 0.9, -2.2 + Math.sin(a) * 0.2], rot: [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6] })); }
  // a room-service tray left on the floor by door 15
  g.add(M(cyl(0.2, 0.015, 20), brass(0.2), { at: [-XW + 0.35, 0.01, -5.0] }), M(lathe([[0, 0], [0.04, 0], [0.05, 0.06], [0, 0.07]], 12), paint('#f4efe2', { roughness: 0.15 }), { at: [-XW + 0.3, 0.02, -5.0] }));

  // ---- the cast ----
  const cast = makeCast(g);
  const ps = cast.add('poisson', makeStickman({ ...POISSON, hat: 'none' }), { at: PS, yaw: 0.2, face: 'happy', touch: ['lustig'] });
  const lus = cast.add('lustig', makeStickman(LUSTIG), { at: LS, yaw: 0.75, face: 'smug', touch: ['poisson'] });
  const sheet = new THREE.Group();
  sheet.add(M(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshStandardMaterial({ map: bidTex(), roughness: 0.8, side: THREE.DoubleSide }), { cast: false }));
  g.add(sheet);
  ps.at(-1).hold(sheet, { hand: 'L', grip: { pos: [0.0, 0.16, 0.03], rot: [-0.4, 0, 0] }, carry: [0.2, -0.15, 0.62] });
  ps.at(W.wanted - 0.1).face('laugh').lookAt([0, 1.0, 0.6], { dur: 0.6 });
  ps.at(W.but).face('worried').lookAt(() => [LS[0], 1.4, LS[2]], { dur: 0.6 });
  ps.at(W.why - 0.2).lookAt(CAM, { dur: 0.35 }).face('worried').says(0.5);
  ps.at(W.who - 0.05).gag('sweat').says(0.7);
  ps.at(W.so + 0.2).lookAt(() => [LIN[0], 1.4, LIN[2]], { dur: 0.6 }).face('think');
  ps.at(W.extra).lookAt([LIN[0] + 0.35, 1.0, LIN[2] + 0.4], { dur: 0.5 }).face('wide');
  lus.at(-1).lookAt([PS[0], 1.4, PS[2]]);
  lus.at(W.who + 0.1).face('deadpan');
  lus.at(W.leaned - 0.35).walkTo(LIN, { speed: 0.7, yaw: 0.95 }).face('sad');
  lus.at(W.confessed - 0.1).says(0.8).lookAt(CAM, { dur: 0.5 });
  const pay = payPacket();
  g.add(pay);
  lus.at(W.pay - 0.45).hold(pay, { hand: 'R', grip: { pos: [0, 0.07, 0.02], rot: [-Math.PI / 2, 0, 0] }, carry: [0.15, -0.05, 0.72] });
  lus.at(W.tiny - 0.4).shrug().face('sad').says(0.5);
  lus.at(W.needed + 0.1).reach([LIN[0] + 0.26, 1.12, LIN[2] + 0.26], { hand: 'L', hold: 1.2 }).face('smug').lookAt([PS[0], 1.35, PS[2]], { dur: 0.5 });
  timed.push((t) => { pay.visible = t > W.pay - 0.3; cast.update(t); });

  const shots = [
    { name: 'corridor: Poisson wants it, doubts, asks; Lustig leans in, confesses, holds out his hand', from: CUT.doubt, to: CUT.pay, in: 'cut', mood: HALL, shadow: 8, pace: 'push', drift: 0.04,
      T: [CUT.doubt, W.badly, W.why, W.really, W.leaned, W.tiny, W.extra, CUT.pay],
      pos: [[0.0, 1.65, 5.6], [0.15, 1.55, 4.9], [0.35, 1.45, 3.85], [0.38, 1.44, 3.7], [0.05, 1.55, 4.35], [-0.1, 1.5, 3.95], [0.0, 1.5, 3.9], [0.0, 1.5, 3.85]],
      look: [[0.0, 1.2, -0.6], [0.2, 1.2, -0.3], [0.4, 1.35, 0.0], [0.4, 1.35, 0.0], [0.0, 1.25, -0.25], [-0.2, 1.2, -0.3], [0.0, 1.1, -0.2], [0.0, 1.1, -0.2]],
      fov: [42, 40, 38, 38, 40, 38, 40, 40], focus: [6.2, 5.2, 3.85, 3.7, 4.6, 4.3, 4.1, 4.05], K: 30, band: 0.05 },
  ];
  return { g, cast, casts: [cast], shots, update(t) { for (const f of timed) f(t); } };
}
