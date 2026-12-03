// 047 place: THAYER'S STUDIO, the 1890s. A north-lit painting room: the easel by the window, stacked canvases, animal
// paintings on the walls, a stuffed bird under a glass dome. Two visits:
//   s2 (CUT.s2)  the 1890s: he paints an angel (in from the canvas to him)
//   s5 (CUT.s5)  he goes too far: every animal hides; a peacock canvas, then the flamingo canvas, its sky turning to a
//                red sunset as he paints it
// Local space: floor y = 0, back wall z = BACK, cameras at +z. Thayer stands right of the easel, three-quarter to us,
// and reaches across to the canvas (so his face shows while he paints).
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, F, paint, matte, mapped, brass, glass, glow, canvasTex, rng, TAU, seg, sm,
  THAYER, roomShell, treeView, painting, easelWith, palette, brush, drawAngel, drawPeacock, drawFlamingos, drawText, bookPile, makeDecoy,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STUDIO = {
  ...MOOD.ROOM, sunDir: dir(15, 62), sun: '#f6f0e6', sunI: 2.2, top: '#c9cdd4', hor: '#ece4d4', gnd: '#5a4a3e', envI: 1.0,
  haze: '#d8cfc0', hazeD: 0.004, charTint: '#fff8ec', charShadow: [0.7, 0.68, 0.74], bloom: 0.45, exposure: 0.92, sat: 1.1,
};
const WARM = { ...STUDIO, sunDir: dir(25, 48), sun: '#ffd2a0', sunI: 2.4, hor: '#f0c89a', top: '#b9a8a0', charTint: '#ffecd0' };
const BACK = -3.4;
const EASEL = [0, 0, -0.85], EY = 0.28;
const TH = [0.65, 0, -0.6], TY = -0.62;

export function buildStudio() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -4, x1: 4, back: BACK, front: 5, h: 3.7, wall: '#d6c8ae', dado: '#6a4a30', floor: '#8a6038', windows: [{ x: -1.6, w: 2.2, y0: 1.1, y1: 3.3 }], view: treeView(4), seed: 2 });
  g.add(room.g);
  g.add(at(F.rug(3.2, 2.2, { seed: 3, field: '#7a4a3a', border: '#2f4a5a' }), 0.2, 0.004, 0.1));

  // ---- the easel: the angel (visit 1), then the flamingos (visit 2) ----
  const easel = F.easel({ w: 1.16, h: 1.36, bottom: 0.7 });
  at(easel, ...EASEL, EY);
  g.add(easel);
  const angel = painting(1.1, 1.3, drawAngel, { gilt: false });
  const flam = painting(1.1, 1.3, (c, w, h) => drawFlamingos(c, w, h, { pale: true }), { gilt: false }); // the same flamingos on a pale sky, before the red goes on
  const red = M(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshStandardMaterial({ map: canvasTex(512, 606, drawFlamingos), roughness: 0.7, color: '#d2cec8', transparent: true, opacity: 0 }), { at: [0, 0, 0.034], cast: false });
  flam.add(red);
  for (const p of [angel, flam]) { p.position.z = 0.02; easel.userData.board.add(p); }
  timed.push((t) => {
    angel.visible = t < CUT.s4;
    flam.visible = !angel.visible;
    red.material.opacity = sm(seg(t, W.melting - 0.1, W.sunset + 0.3));
  });
  // where his brush touches the canvas (stage space): the board's centre, a little right and up
  const board = new THREE.Vector3();
  const onCanvas = (dx, dy) => () => { easel.updateWorldMatrix(true, true); board.set(dx, dy, 0.11); easel.userData.board.localToWorld(board); g.worldToLocal(board); return board.toArray(); };

  // ---- the second easel: the peacock, low in front ----
  // (leaning on a low crate, so nothing of it rises past his face)
  const peacock = G(M(rbox(0.6, 0.18, 0.4, 0.02), F.wood('#9a7048', 12), { at: [0, 0.09, 0] }));
  const pc = painting(0.7, 0.8, drawPeacock, { gilt: true });
  pc.position.set(0, 0.18 + 0.4, -0.12); pc.rotation.x = -0.14;
  peacock.add(pc);
  at(peacock, 0.05, 0, 0.95, 0.1);
  g.add(peacock);

  // ---- round the walls ----
  const hang = (x, y, w, h, draw, gilt = true) => room.wall(x, y, painting(w, h, draw, { gilt }), 0.02);
  hang(1.5, 2.35, 0.9, 0.7, (c, w, h) => { // a deer in a snowy wood
    c.fillStyle = '#dfe6ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#6a7a8a'; for (let i = 0; i < 9; i++) c.fillRect(w * (0.05 + i * 0.11), 0, w * 0.03, h * 0.8);
    c.fillStyle = '#8a6a4a'; c.beginPath(); c.ellipse(w * 0.5, h * 0.62, w * 0.16, h * 0.08, 0, 0, TAU); c.fill(); c.fillRect(w * 0.4, h * 0.62, w * 0.02, h * 0.2); c.fillRect(w * 0.58, h * 0.62, w * 0.02, h * 0.2); c.beginPath(); c.arc(w * 0.67, h * 0.5, w * 0.05, 0, TAU); c.fill();
  });
  hang(2.9, 2.3, 0.8, 0.95, (c, w, h) => { // a snake on leaves
    c.fillStyle = '#6a5a3a'; c.fillRect(0, 0, w, h); const r = rng(2); for (let i = 0; i < 80; i++) { c.fillStyle = ['#8a6a3a', '#5a4a2a', '#a07a4a'][i % 3]; c.beginPath(); c.ellipse(r() * w, r() * h, 18, 8, r() * 3, 0, TAU); c.fill(); }
    c.strokeStyle = '#7a6a3a'; c.lineWidth = w * 0.06; c.beginPath(); c.moveTo(w * 0.1, h * 0.3); c.bezierCurveTo(w * 0.9, h * 0.2, w * 0.1, h * 0.7, w * 0.85, h * 0.8); c.stroke();
  });
  hang(1.25, 1.55, 0.55, 0.45, (c, w, h) => { c.fillStyle = '#d8c89a'; c.fillRect(0, 0, w, h); c.fillStyle = '#b8a070'; c.beginPath(); c.ellipse(w * 0.5, h * 0.6, w * 0.3, h * 0.2, 0, 0, TAU); c.fill(); }); // a hare in a field
  hang(-3.2, 2.3, 0.7, 0.9, drawAngel);
  hang(3.2, 1.45, 0.6, 0.5, drawPeacock);
  // canvases leaning against the wall, a stool, a side table with a stuffed bird under a dome, a jar of brushes
  for (let i = 0; i < 5; i++) g.add(M(rbox(0.9 - i * 0.08, 1.1 - i * 0.1, 0.04, 0.01), matte(i % 2 ? '#d9cfb8' : '#b89a6a', 0.8), { at: [2.6 + i * 0.03, 0.55 - i * 0.05, BACK + 0.25 + i * 0.06], rot: [-0.18, 0, 0] }));
  const table = F.smallTable({ w: 0.9, d: 0.5, h: 0.75 });
  at(table, -2.7, 0, -1.6, 0.4);
  g.add(table);
  const dome = G(M(cyl(0.2, 0.05, 24), F.wood('#5a3a24', 4), { at: [0, 0.025, 0] }), M(new THREE.SphereGeometry(0.19, 24, 16, 0, TAU, 0, Math.PI / 2), glass('#e6f0f2', 0.18), { at: [0, 0.05, 0], scale: [1, 1.6, 1], cast: false }));
  const owl = makeDecoy({ L: 0.24, stake: 0.06, wire: true, colors: { brown: '#8a6a4a', dark: '#5a4232' } });
  owl.userData.setPaint(1, 1);
  at(owl, 0, 0.04, 0, 0.6);
  dome.add(owl);
  at(dome, -2.75, 0.75, -1.62);
  g.add(dome);
  const jar = G(M(cyl(0.06, 0.16, 18), glass('#cfe6ee', 0.4), { at: [0, 0.08, 0], cast: false }));
  for (let i = 0; i < 5; i++) { const b = brush(0.3, ['#5a432f', '#f4f1ea', '#c44140', '#1981a0', '#f0b83a'][i]); b.rotation.set((i - 2) * 0.12, 0, (i - 2) * 0.1); b.position.set((i - 2) * 0.01, 0.02, 0); jar.add(b); }
  at(jar, -2.45, 0.75, -1.5);
  g.add(jar, at(bookPile(4, 3, 0.28), -3.0, 0.75, -1.45, 0.2));
  const stool = G(M(cyl(0.2, 0.05, 20), F.wood('#9a6a3c', 5), { at: [0, 0.6, 0] }), ...[0, 1, 2].map((i) => M(cyl(0.018, 0.62, 8), F.wood('#7a5030', 6), { at: [Math.cos(i * 2.1) * 0.14, 0.3, Math.sin(i * 2.1) * 0.14], rot: [Math.sin(i * 2.1) * 0.12, 0, -Math.cos(i * 2.1) * 0.12] })));
  g.add(at(stool, 1.7, 0, -1.3), at(F.coatStand({ coat: '#5a4a3c', scarf: '#2f5a6a', hat: '#4a3a2c' }), 3.4, 0, -1.8));
  const pal2 = palette(); at(pal2, 1.7, 0.625, -1.3, 0.5); g.add(pal2);
  g.add(at(F.wasteBasket({ color: '#6a4a30', seed: 2 }), -1.6, 0, -1.9), at(F.radiator({ w: 1.2 }), -1.6, 0, BACK + 0.12));
  // a long sketch table by the left wall with papers and a lamp
  const desk = F.smallTable({ w: 1.6, d: 0.7, h: 0.8, shelf: false });
  at(desk, -3.3, 0, 0.4, Math.PI / 2);
  g.add(desk, at(F.paperStack({ w: 0.42, d: 0.32, h: 0.04, seed: 5 }), -3.3, 0.8, 0.2, 0.4), at(F.bankersLamp({ green: '#2f6a4a' }), -3.4, 0.8, 0.85, 1.4));

  // ---- Thayer ----
  const cast = makeCast(g);
  const th = cast.add('thayer', makeStickman(THAYER), { at: TH, yaw: TY, face: 'calm' });
  const pal = palette();
  g.add(pal);
  cast.attach(pal, -20, th.actor.sockets.handL, { pos: [0.02, -0.02, 0.06], rot: [0.3, 0, 0.2] });
  th.at(-20).carry({ hand: 'L', carry: [0.55, -0.3, 0.55] });
  const br = brush(0.28, '#c9d6e0');
  g.add(br);
  cast.attach(br, -20, th.actor.sockets.handR, { grip: 'point', pos: [0, 0.02, 0] });
  // visit 1: strokes on the angel's wing; a look at us on his name
  th.at(CUT.s2 - 1).write(onCanvas(0.42, 0.12), { hand: 'R', dur: W.abbott - CUT.s2 + 0.6 });
  th.at(CUT.s2 - 1).lookAt([0.25, 1.4, 0.2], { dur: W.abbott - CUT.s2 + 0.8 });
  th.at(W.abbott + 0.2).lookAt([0.8, 1.5, 3.2], { dur: 1.6 }).face('smug');
  th.at(W.angels - 0.2).write(onCanvas(0.44, 0.1), { hand: 'R', dur: 1.2 }).lookAt([0.3, 1.42, 0.4], { dur: 1.4 }).face('calm');
  // visit 2: to us, sure of himself; points to the peacock; then paints the red sky on the flamingos
  th.at(CUT.s5 - 0.5).lookAt([1.0, 1.45, 3.0], { dur: 3.3 }).face('smug');
  th.at(W.said - 0.1).says(1.6);
  th.at(W.peacocks - 0.3).point([0.05, 0.6, 0.95], { hand: 'L', hold: 1.0 }).lookAt([0.05, 0.7, 0.95], { dur: 1.0 });
  th.at(W.pink - 0.5).lookAt([-0.1, 1.5, 2.4], { dur: W.painted3 - W.pink + 0.3 }).face('happy');
  th.at(W.painted3 - 0.1).lookAt([0.05, 1.5, 2.2], { dur: 3 }); // (he paints with a glance at us: his face stays to the camera)
  th.at(W.red - 0.35).lookAt([-0.3, 1.55, 1.8], { dur: 1.2 }).face('smug');
  th.at(W.painted3 - 0.1).write(onCanvas(0.44, 0.12), { hand: 'R', dur: W.sunset - W.painted3 + 0.4 });

  const shots = [
    // close on the angel, then back to the painter beside it
    { name: 'studio: the 1890s, a painter of angels', from: CUT.s2, to: CUT.s3, in: 'whip', mood: STUDIO, shadow: 8, pace: 'push',
      T: [CUT.s2, W.abbott, CUT.s3],
      pos: [[0.2, 1.42, 0.95], [0.38, 1.45, 2.3], [0.42, 1.46, 2.7]],
      look: [[0.12, 1.4, -0.8], [0.32, 1.33, -0.7], [0.34, 1.33, -0.7]],
      fov: [34, 34, 34], focus: [1.75, 3.0, 3.4], K: 50, band: 0.05 },
    // he says every animal hides; down to the peacock in front; then in to the flamingos as the red sky goes on
    { name: 'studio: every animal hides, even flamingos', from: CUT.s5, to: CUT.s6, in: 'cut', foreground: true, // (the push passes over the peacock canvas in front)
      mood: WARM, shadow: 8, pace: 'push',
      T: [CUT.s5, W.peacocks, W.flamingos, W.melting, CUT.s6],
      pos: [[0.45, 1.5, 2.8], [0.15, 1.5, 3.0], [0.0, 1.6, 2.6], [0.02, 1.56, 2.1], [0.02, 1.55, 2.0]],
      look: [[0.35, 1.22, -0.5], [0.05, 0.92, 0.1], [0.18, 1.36, -0.8], [0.2, 1.38, -0.8], [0.2, 1.38, -0.8]],
      fov: [34, 36, 42, 44, 44], focus: [3.4, 2.3, 3.4, 2.95, 2.85], K: 50, band: 0.05 },
  ];
  const labels = [
    ['1890s', { at: [-0.35, 2.3, -0.6], from: W.y1890s, to: W.abbott - 0.1, size: 0.07, rim: '#f6c35a' }],
    ['ABBOTT THAYER', { at: [TH[0], 2.05, TH[2]], from: W.abbott - 0.05, to: CUT.s3 - 0.05, size: 0.05 }],
    ['EVERY ANIMAL HIDES', { at: [TH[0] - 0.2, 2.1, TH[2]], from: W.every, to: W.peacocks - 0.15, size: 0.048, rim: '#f6c35a' }],
    ['EVEN PEACOCKS', { at: [0.05, 0.3, 1.05], from: W.peacocks, to: W.pink - 0.1, size: 0.05 }],
    ['EVEN FLAMINGOS', { at: [-0.1, 2.25, -0.75], from: W.pink, to: W.melting - 0.1, size: 0.05 }],
    ['RED SUNSET', { at: [-0.1, 2.25, -0.75], from: W.red - 0.1, to: CUT.s6 - 0.05, size: 0.05, rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      peacock.visible = t >= CUT.s4;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
