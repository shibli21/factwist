// 006 place: DIETRICH BRAESS's study, 1968 (25.54-30.89). One flight.
// A mathematician's room: a blackboard with the two-route network chalked on it and a red dashed shortcut with a
// question mark, a desk with his typed paper, a bookcase, a 1968 calendar. He chalks, turns to us, taps the shortcut.
// Local space: floor y = 0, back wall at z = -2.6, camera side open (+z).
import * as THREE from 'three';
import { paint, matte, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { buildRoom } from '../room.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const STUDY = { ...MOOD.ROOM, sunDir: dir(205, 22), sun: '#ffd09a', sunI: 4.0, envI: 0.8, glow: 1.2, hazeD: 0.012, haze: '#d0ac84', bloom: 0.62 };
const BB = { x: -0.9, y: 1.75, w: 2.2, h: 1.3 };

// the network, chalked: S at the bottom, E at the top, A left, B right; the shortcut A-B dashed red with a "?"
function chalk(c, w, h) {
  const P = { S: [w * 0.5, h * 0.86], E: [w * 0.5, h * 0.14], A: [w * 0.24, h * 0.5], B: [w * 0.76, h * 0.5] };
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(242,240,230,0.92)';
  const line = (a, b, lw) => { c.lineWidth = lw; c.beginPath(); c.moveTo(...P[a]); c.lineTo(...P[b]); c.stroke(); };
  line('S', 'A', 5); line('B', 'E', 5); line('A', 'E', 16); line('S', 'B', 16);
  c.setLineDash([22, 16]); c.strokeStyle = 'rgba(236,120,120,0.95)'; line('A', 'B', 7); c.setLineDash([]);
  c.fillStyle = 'rgba(242,240,230,0.95)';
  c.font = '64px "Segoe Print", "Comic Sans MS", cursive';
  for (const [k, [x, y]] of Object.entries(P)) { c.beginPath(); c.arc(x, y, 14, 0, 6.283); c.fill(); c.fillText(k, x + (k === 'A' ? -70 : 24), y + (k === 'E' ? -10 : 24)); }
  c.font = '44px "Segoe Print", "Comic Sans MS", cursive';
  c.fillText('t = x/100', w * 0.06, h * 0.72); c.fillText('t = 45', w * 0.64, h * 0.3);
  c.fillStyle = 'rgba(236,120,120,0.95)'; c.font = '90px "Segoe Print", "Comic Sans MS", cursive'; c.fillText('?', w * 0.48, h * 0.46);
  c.fillStyle = 'rgba(242,240,230,0.9)'; c.font = '40px "Segoe Print", "Comic Sans MS", cursive'; c.fillText('Paradoxon', w * 0.66, h * 0.92);
}

export function buildStudy() {
  const g = new THREE.Group(), r = rng(7);
  const cast = makeCast(g);
  g.add(buildRoom({ wall: '#c9b48c', floor: '#9a6a3c', trim: '#5c3722', win: { x: 1.6, w: 1.6, sill: 0.95, top: 2.9 }, town: { seed: 11, hazeColor: '#e8c89a', skyTop: '#8aa2c4', eye: 12 } }));
  const bb = F.blackboard({ w: BB.w, h: BB.h, draw: chalk });
  at(bb, BB.x, BB.y, -2.6, 0);
  g.add(bb);
  // desk with his paper, lamp, books
  const desk = F.desk({ w: 1.6, d: 0.8, h: 0.8, base: F.OAK, leather: '#3a2a24', seed: 9 });
  at(desk, 1.55, 0, -1.25, -0.25);
  g.add(desk);
  const paper = F.sheet(F.typedTex({ seed: 68, head: 'ÜBER EIN PARADOXON', sub: 'AUS DER VERKEHRSPLANUNG', lines: 12 }), 0.34, 0.45);
  at(paper, 1.45, 0.805, -1.05, -0.2);
  g.add(paper);
  g.add(at(F.bankersLamp({ green: '#2f6a4c' }), 2.0, 0.8, -1.5, 0.3), at(F.paperStack({ w: 0.3, d: 0.4, h: 0.12, seed: 8 }), 1.0, 0.8, -1.3, -0.4), at(F.slideRule(0.3), 1.7, 0.81, -0.95, 0.6), at(F.cup('#2f6fb0'), 2.15, 0.8, -1.05, 0));
  g.add(at(F.typewriter({ seed: 3 }), 1.2, 0.8, -1.5, -0.1));
  const chair = F.swivelChair({ seat: 0.52 });
  at(chair, 1.7, 0, -0.55, Math.PI - 0.3);
  g.add(chair);
  const bc = F.bookcase({ w: 1.5, h: 2.4, d: 0.36, shelves: 5, seed: 6 });
  at(bc, -2.6, 0, -0.6, Math.PI / 2);
  g.add(bc);
  g.add(at(F.filingCabinet({ seed: 4, color: '#7a6a4c' }), -2.75, 0, 1.4, Math.PI / 2), at(F.coatStand({ coat: '#5a4a3c', scarf: '#2f6fb0', hat: '#3a3a40' }), 2.8, 0, 0.6), at(F.wasteBasket({ seed: 5 }), 0.6, 0, -1.6));
  const clock = F.wallClock(0.22);
  at(clock, 0.65, 2.55, -2.6, 0);
  clock.userData.hands.h.rotation.z = -((4 + 20 / 60) / 12) * Math.PI * 2;
  clock.userData.hands.m.rotation.z = -(20 / 60) * Math.PI * 2;
  g.add(clock);
  const cal = F.card(canvasTex(256, 360, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f6fb0'; c.fillRect(0, 0, w, 80);
    c.fillStyle = '#f4efe2'; c.font = '800 40px Poppins, Arial Black, sans-serif'; c.textAlign = 'center'; c.fillText('KALENDER', w / 2, 56);
    c.fillStyle = '#1c1a20'; c.font = '800 96px Poppins, Arial Black, sans-serif'; c.fillText('1968', w / 2, 200);
    c.fillStyle = '#7a7480'; for (let y = 236; y < 340; y += 22) for (let x = 24; x < 230; x += 30) c.fillRect(x, y, 16, 12);
  }), 0.36, 0.5, { rough: 0.8 });
  at(cal, 0.65, 1.75, -2.585, 0);
  g.add(cal);
  g.add(at(F.framed(0.5, 0.36, (c, w, h) => { c.fillStyle = '#a8c0d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#5f8f43'; c.fillRect(0, h * 0.62, w, h); c.fillStyle = '#c44140'; c.fillRect(w * 0.4, h * 0.4, w * 0.2, h * 0.25); }, { seed: 3 }), 2.98, 1.7, -0.6, -Math.PI / 2));
  g.add(at(F.rug(3.0, 2.0, { seed: 8, field: '#5c2a26' }), 0.2, 0, 0.6, 0), at(F.globe({ seed: 2 }), -2.55, 1.3, -1.05, 0.3));

  // Braess at the board
  const BRAESS = { costume: { kind: 'suit', jacket: '#4a4f5c', tie: '#2f6fb0' }, hair: 'side', hairColor: '#2b2420', glasses: true };
  const br = cast.add('braess', makeStickman(BRAESS), { at: [BB.x + 1.3, 0, -2.1], yaw: 0.25, face: 'think' });
  const chalkStick = G(M(cyl(0.012, 0.08, 8), matte('#f4f1e6', 0.9), { rot: [Math.PI / 2, 0, 0] }));
  g.add(chalkStick);
  cast.attach(chalkStick, -10, br.actor.sockets.handR, { pos: [0, 0, 0.03] });
  // he taps the chalk network on the board beside him, then turns his face to us
  br.at(CUT.s5 - 0.6).lookAt([BB.x + 0.6, 1.55, -2.6], { dur: 1.4 });
  br.at(CUT.s5 - 0.3).tap([BB.x + 0.78, 1.5, -2.58], [25.62, 25.85, 26.1, 26.42], { hand: 'L', after: 0.2 });
  br.at(W.german - 0.2).face('calm');
  br.at(W.german - 0.2).lookAt([0.6, 1.5, 3.0], { dur: 1.2 });
  br.at(W.braess - 0.2).nod(1).face('smug');
  br.at(W.predicted - 0.3).point([BB.x, BB.y - 0.03, -2.58], { hand: 'L', hold: 1.7 }).lookAt([BB.x, BB.y, -2.6], { dur: 1.2 });
  br.at(W.y1968 - 0.1).lookAt([0.6, 1.5, 3.0], { dur: 1.0 }).face('smug');

  const shots = [
    { name: 'study: Dietrich Braess predicted it in 1968', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: STUDY, shadow: 7,
      T: [CUT.s5, W.german, W.braess + 0.2, W.predicted + 0.4, CUT.s6],
      pos: [[1.2, 1.6, 1.4], [1.0, 1.6, 1.2], [0.7, 1.6, 1.1], [0.6, 1.8, 1.9], [0.7, 1.7, 2.2]],
      look: [[0.3, 1.45, -2.2], [0.35, 1.35, -2.1], [0.4, 1.4, -2.1], [0.05, 1.55, -2.3], [0.2, 1.6, -2.2]],
      fov: [32, 31, 31, 34, 36], focus: [4.0, 3.5, 3.2, 4.1, 4.6], K: 70, band: 0.05 },
  ];
  const labels = [
    ['GERMANY', { at: [BB.x + 1.3, 2.12, -2.1], from: W.german, to: W.braess - 0.1, size: 0.05 }],
    ['DIETRICH BRAESS', { at: [BB.x + 1.3, 2.12, -2.1], from: W.braess, to: W.predicted, size: 0.05 }],
    ['1968', { at: [0.65, 2.1, -2.5], from: W.y1968, to: CUT.s6 - 0.05, size: 0.08, rim: '#f6c35a' }],
  ];
  void r; void paint; void mapped; void rbox;
  return {
    g, cast, shots, labels,
    update(t) { cast.update(t); },
  };
}
