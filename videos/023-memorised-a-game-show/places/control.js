// 023 place: the CONTROL ROOM, a booth above the studio floor. One flight (CUT.s7):
//   from outside, the crew's faces through the booth glass; in through the glass to the creator at the desk, who pulls
//   off his headset ("He's done it"); a CBS boss behind him frowns and shakes his head (no line on screen: the quote is
//   from a 1994 interview); the monitor wall shows the total.
// Local space: booth floor y = 0; the window wall at z = -3.6 looks out (-z) over a copy of the studio 3 m below; the
// crew sits at the desk facing the window (-z); the camera starts outside the glass, so their faces are toward it.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, glass, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, rng } from '@kit/toy/parts.js';
import { dir, sunAt } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeBoard, lightAt, monitor, consoleDesk, headset, boardScreenTex, textScreenTex, makePodium, FONT } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const BOOTH = {
  sunDir: dir(180, 52), sun: '#e8eeff', sunI: 2.3,
  top: '#141c40', hor: '#3a4a7a', gnd: '#10142a', glow: 0.3, disc: 0, envI: 1.1,
  haze: '#1c2448', hazeD: 0.01, charTint: '#eef2ff', charShadow: [0.62, 0.64, 0.82],
  bloom: 0.85, exposure: 1.08, sat: 1.08,
};
const X0 = -3.0, X1 = 3.0, ZW = -3.6, ZB = 2.4, H = 3.0;
const CREATOR = { costume: { kind: 'suit', jacket: '#6a5a4a', tie: '#c44140', shirt: '#f4efe2' }, hair: 'side', hairColor: '#a8a4a0', glasses: true };
const BOSS = { costume: { kind: 'suit', jacket: '#1f1c26', tie: '#c8262c', shirt: '#f6f2e6' }, hair: 'side', hairColor: '#8a8a90', moustache: true };
const TECH = { costume: { kind: 'plain', color: '#7a8a5a', button: '#f4efe2' }, hair: 'tuft', hairColor: '#7a4a2a', glasses: true };
const TECH2 = { costume: { kind: 'plain', color: '#c88a3a' }, hair: 'bun', hairColor: '#2b2420' };
// the rhythm of the streak, still going on the floor below
const STOPS = Array.from({ length: 16 }, (_, i) => ({ at: CUT.s7 + 0.2 + i * 0.47, n: i % 2 ? 8 : 4, hold: 0.4 }));

function reelMachine(seed = 1) {
  const g = new THREE.Group();
  g.add(M(rbox(0.9, 1.7, 0.6, 0.03), paint('#9aa0a8', { roughness: 0.4 }), { at: [0, 0.85, 0] }));
  g.add(M(rbox(0.84, 0.9, 0.02, 0.01), matte('#2a2a32', 0.5), { at: [0, 1.2, 0.3] }));
  const reels = [];
  for (const x of [-0.2, 0.2]) {
    const r = G(M(cyl(0.17, 0.02, 32), steel(0.2), { rot: [Math.PI / 2, 0, 0] }), M(cyl(0.12, 0.025, 32), matte('#2a1a14', 0.6), { rot: [Math.PI / 2, 0, 0] }));
    for (let k = 0; k < 3; k++) r.add(M(rbox(0.03, 0.12, 0.03, 0.01), steel(0.2), { at: [0, 0.06, 0.01], rot: [0, 0, (k * Math.PI * 2) / 3] }));
    r.position.set(x, 1.35, 0.33);
    g.add(r);
    reels.push(r);
  }
  for (let i = 0; i < 5; i++) g.add(M(rbox(0.07, 0.04, 0.04, 0.01), i === 4 ? paint('#c8262c') : steel(0.3), { at: [-0.24 + i * 0.12, 0.85, 0.31] }));
  g.add(M(new THREE.SphereGeometry(0.015, 8, 6), glow('#ff3a2a', 3), { at: [0.3, 0.95, 0.31], cast: false }));
  return { g, update(t) { reels.forEach((r, i) => { r.rotation.z = -t * (2.4 + i * 0.4) - seed; }); } };
}

export function buildControl() {
  const g = new THREE.Group();
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  const wallM = paint('#3a3f5a', { roughness: 0.6, clearcoat: 0.2 }), acoustic = mapped(canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#4a4e66'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.22)'; for (let x = 4; x < w; x += 12) for (let y = 4; y < h; y += 12) c.fillRect(x, y, 4, 4); }, { repeat: [8, 4] }), 0.9);
  // floor, walls; the window wall with a long sloped pane; the booth's outside face toward the studio
  g.add(M(new THREE.PlaneGeometry(X1 - X0, ZB - ZW), matte('#2a2a36', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (ZB + ZW) / 2], cast: false }));
  g.add(box(X0, X1, 0, 1.0, ZW - 0.2, ZW, wallM), box(X0, X1, 2.5, H, ZW - 0.2, ZW, wallM), box(X0 - 0.4, X0, 1.0, 2.5, ZW - 0.2, ZW, wallM), box(X1, X1 + 0.4, 1.0, 2.5, ZW - 0.2, ZW, wallM));
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 1.5), glass('#a8c8e8', 0.14), { at: [0, 1.75, ZW - 0.1], cast: false }));
  for (const y of [1.0, 2.5]) g.add(box(X0, X1, y - 0.04, y + 0.04, ZW - 0.24, ZW + 0.04, steel(0.3)));
  for (const x of [-1.6, 1.6]) g.add(box(x - 0.03, x + 0.03, 1.0, 2.5, ZW - 0.22, ZW + 0.02, steel(0.3)));
  g.add(box(X0 - 0.2, X0, 0, H, ZW, ZB, acoustic), box(X1, X1 + 0.2, 0, H, ZW, ZB, acoustic), box(X0, X1, 0, H, ZB, ZB + 0.2, acoustic));
  // outside face of the booth below the window: a dark panel with a sign
  g.add(box(X0 - 0.4, X1 + 0.4, -3.2, 0, ZW - 0.4, ZW - 0.2, paint('#22264a', { roughness: 0.4 })));
  g.add(M(new THREE.PlaneGeometry(1.6, 0.36), new THREE.MeshBasicMaterial({ map: canvasTex(512, 112, (c, w, h) => { c.fillStyle = '#100a10'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff4a3a'; c.font = FONT(64); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ON AIR', w / 2, h / 2 + 3); }), color: new THREE.Color(2.2, 2.2, 2.2) }), { at: [1.4, 2.8, ZW - 0.21], rot: [0, Math.PI, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(1.6, 0.36), new THREE.MeshBasicMaterial({ map: canvasTex(512, 112, (c, w, h) => { c.fillStyle = '#100a10'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff4a3a'; c.font = FONT(64); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ON AIR', w / 2, h / 2 + 3); }), color: new THREE.Color(2.2, 2.2, 2.2) }), { at: [1.4, 2.8, ZW + 0.01], cast: false }));

  // the desk: one long console in two halves, with monitors on it facing the crew
  const d1 = consoleDesk(2.4, 3), d2 = consoleDesk(2.4, 7);
  at(d1, -1.25, 0, -1.0, Math.PI); at(d2, 1.25, 0, -1.0, Math.PI);
  g.add(d1, d2);
  const DM = [];
  for (const [x, tex] of [[-1.9, boardScreenTex(8)], [-0.6, textScreenTex(['CAM 1'], { fg: '#7fd8ff' })], [0.6, boardScreenTex(4)], [1.9, textScreenTex(['PROGRAM'], { fg: '#ffd25a' })]]) { const m = monitor(0.46, tex); at(m.g, x, 0.8, -1.55, Math.PI); g.add(m.g); DM.push(m); }
  // the monitor wall on the left wall, angled to the room: the total on the big one
  const bank = new THREE.Group();
  const big = monitor(1.0, textScreenTex(['MICHAEL', '$0'])), smalls = [];
  big.g.position.set(0, 1.55, 0);
  bank.add(big.g);
  for (const [x, y, tx] of [[-0.85, 1.55, boardScreenTex(4)], [0.85, 1.55, boardScreenTex(8)], [-0.85, 2.25, textScreenTex(['CAM 2'], { fg: '#7fd8ff' })], [0.85, 2.25, textScreenTex(['TAPE', '0:44'])], [0, 2.45, boardScreenTex(0)]]) { const m = monitor(0.6, tx); m.g.position.set(x, y, 0); bank.add(m.g); smalls.push(m); }
  bank.add(M(rbox(2.6, 0.1, 1.1, 0.02), steel(0.3), { at: [0, 1.5, -0.4] }), M(rbox(2.6, 1.5, 1.0, 0.03), paint('#3a3f5a'), { at: [0, 0.75, -0.4] }));
  at(bank, X0 + 0.6, 0, 0.2, Math.PI / 2 - 0.35);
  g.add(bank);
  // reel-to-reel machines and a rack at the back, a clock, a coffee pot, scripts
  const reels = [reelMachine(1), reelMachine(2)];
  at(reels[0].g, 1.0, 0, ZB - 0.4, Math.PI); at(reels[1].g, 2.1, 0, ZB - 0.4, Math.PI);
  g.add(reels[0].g, reels[1].g);
  const rack = G(M(rbox(0.7, 2.0, 0.6, 0.03), matte('#1c1b22', 0.5), { at: [0, 1.0, 0] }));
  rack.add(scatter(new THREE.SphereGeometry(0.012, 6, 4), glow('#5aff8a', 3), 24, (i, d) => d.position.set(-0.25 + (i % 6) * 0.1, 0.4 + Math.floor(i / 6) * 0.4, -0.31)));
  at(rack, -0.3, 0, ZB - 0.35, 0);
  g.add(rack);
  const clock = F.wallClock(0.22);
  clock.position.set(-1.4, 2.4, ZB); clock.rotation.y = Math.PI;
  g.add(clock);
  g.add(at(F.paperStack({ w: 0.22, d: 0.3, h: 0.04, seed: 8 }), -0.3, 0.92, -0.8, 0.2), at(F.cup('#c8262c'), 0.5, 0.92, -0.75, 0));
  const chair = F.swivelChair({ seat: 0.55, pad: '#2a2a36' }), chair2 = F.swivelChair({ seat: 0.55, pad: '#2a2a36' }), chair3 = F.swivelChair({ seat: 0.55, pad: '#2a2a36' });
  at(chair, 0, 0, 0.0, Math.PI); at(chair2, 2.25, 0, 0.0, Math.PI); at(chair3, 1.3, 0, 0.0, Math.PI);
  g.add(chair, chair2, chair3);

  // the studio below, seen through the glass: a copy of the board and the podiums, the streak still going
  const board = makeBoard({ detail: false });
  at(board.g, -2.0, -3.0, -16.5, 0.15);
  g.add(board.g);
  g.add(M(new THREE.PlaneGeometry(40, 30), matte('#1c2050', 0.5), { rot: [-Math.PI / 2, 0, 0], at: [0, -3.0, -16], cast: false }));
  g.add(M(new THREE.PlaneGeometry(40, 14), matte('#1a1640', 0.8), { at: [0, 3.5, -23], cast: false }));
  const pods = [0, 1, 2].map((k) => { const p = makePodium({ color: ['#2457b0', '#1f9a58', '#c8262c'][k], names: [['JANIE', 'ED', 'MICHAEL'][k]] }); at(p.g, 2.6 + k * 1.3, -3.0, -10.5 - k * 0.6, -2.6); g.add(p.g); return p; });
  const studioLight = new THREE.PointLight('#ffd890', 18, 20, 2);
  studioLight.position.set(0, 1, -12);
  g.add(studioLight);
  const deskGlow = new THREE.PointLight('#9ac0ff', 1.4, 3.5, 2); deskGlow.position.set(0, 1.3, -1.6); // the monitors' light on the crew (every place has two point lights)
  g.add(deskGlow);

  // ---- people ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const creator = add('creator', CREATOR, { at: [0, 0, -0.05], yaw: Math.PI, face: 'stern' });
  creator.at(-10).sit({ seat: 0.55 });
  const tech = add('tech', TECH, { at: [2.25, 0, -0.05], yaw: Math.PI + 0.1, face: 'wide' });
  tech.at(-10).sit({ seat: 0.55 });
  const tech2 = add('tech2', TECH2, { at: [1.3, 0, -0.05], yaw: Math.PI - 0.1, face: 'wide' });
  tech2.at(-10).sit({ seat: 0.55 });
  const boss = add('boss', BOSS, { at: [0.75, 0, 1.05], yaw: Math.PI - 0.15, face: 'stern' });
  const OUT = [-1.0, 0.0, -10.5];
  for (const r of [creator, tech, tech2]) r.at(-10).lookAt(OUT);
  boss.at(-10).handsOnHips().lookAt(OUT);
  // the headset: on his head, then pulled off on "He's done it"
  const hs = headset();
  g.add(hs);
  cast.attach(hs, -10, creator.actor.sockets.head, { pos: [0, 0, 0] });
  const OFF = W.doneIt - 0.25;
  creator.at(OFF - 0.35).reach([0.2, 1.33, -0.07], { hand: 'R', hold: 0.4 }); // (the ear cup: the top of the band was out of a seated man's reach)
  cast.attach(hs, OFF, creator.actor.sockets.handR, { pos: [0, 0.3, 0.02], rot: [0, 0, 0] });
  creator.at(OFF).carry({ hand: 'R', carry: [0.45, -0.45, 0.45] });
  creator.at(OFF).face('wide').lookAt([0.3, 1.5, -3.4], { dur: 1.8 });
  creator.at(W.doneIt - 0.05).says(0.75);
  creator.at(W.won).lookAt([X0 + 0.8, 1.6, 0.3], { dur: 9 }).face('shock');
  tech.at(W.doneIt).lookAt(creator, { dur: 1.3 }).face('shock');
  tech.at(W.won - 0.1).lookAt(creator, { dur: 9 });
  tech2.at(W.creator2).gasp(1.0);
  tech2.at(W.won).lookAt([X0 + 0.8, 1.6, 0.3], { dur: 9 });
  boss.at(W.boss - 0.2).lookAt([0.4, 1.7, -3.0], { dur: 1.6 }).face('worried');
  boss.at(W.wrong - 0.7).shakeHead(2).face('angry');
  boss.at(W.won + 0.1).lookAt([X0 + 0.8, 1.7, 0.3], { dur: 9 });

  const stars = glint([{ at: [X0 + 0.9, 1.95, 0.45], size: 0.5, t0: W.hundred + 0.1 }]);
  g.add(stars.g);
  const SUN = sunAt(BOOTH, 180, 52);
  const shots = [{
    name: 'control room: he has done it; something very wrong; the total', from: CUT.s7, to: CUT.s8, in: 'whip', dir: -1, mood: SUN, shadow: 8, hazeD: 0.006,
    T: [CUT.s7, W.control + 0.4, W.creator2, W.doneIt + 0.3, W.boss + 0.2, W.wrong, W.won + 0.2, W.dollars, CUT.s8],
    pos: [[0.3, 1.9, -7.4], [0.2, 1.8, -5.2], [0.1, 1.6, -3.3], [-0.1, 1.55, -3.2], [0.8, 1.95, -3.1], [0.95, 2.05, -2.9], [1.0, 2.6, -2.4], [1.2, 2.65, -2.0], [1.25, 2.65, -1.9]],
    look: [[0.2, 1.4, -0.3], [0.1, 1.3, -0.2], [0.0, 1.15, 0.0], [0.0, 1.15, 0.0], [0.6, 1.3, 0.8], [0.7, 1.35, 1.0], [X0 + 0.8, 2.1, 0.4], [X0 + 0.8, 2.1, 0.4], [X0 + 0.8, 2.1, 0.4]],
    fov: [34, 34, 36, 34, 34, 32, 32, 30, 30], focus: [7.4, 5.2, 3.3, 3.2, 4.2, 4.1, 4.9, 5.1, 5.0], K: 50, band: 0.06,
  }];
  const labels = [
    ['$110,237', { at: [X0 + 0.9, 2.45, 0.45], from: W.hundred - 0.05, to: CUT.s8 - 0.05, icon: 'tick', size: 0.07 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      board.update(t, lightAt(t, { pattern: 2, stops: STOPS }));
      const total = t < W.won ? '$' + (88000 + Math.floor(Math.max(0, t - CUT.s7) * 3000 / 1000) * 1000).toLocaleString('en-US') : '$110,237';
      big.screen.material.map = textScreenTex(['MICHAEL', total]);
      pods[2].update(t, { score: total });
      reels.forEach((r) => r.update(t));
      stars.update(t);
      cast.update(t);
    },
    events: () => cast.events(),
  };
}
