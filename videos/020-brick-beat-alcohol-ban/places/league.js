// 020 place: the office of a DRY CAMPAIGNER (invented; see script.md) under the Anti-Saloon League's banner, 1931.
// One flight (s4): the warning sheet on the desk, its "do not" rows underlined in red one by one; she picks it up and
// reads it; "Come on." to us; taps it on "specific" and "accident"; then the banner and a COMPLAINT stamp on a letter.
// Local space: floor y = 0, back wall at z = -2.6, the camera side (+z) open.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { buildRoom } from '../room.js';
import { warnCard, makeBrick, poster, WARN_ROWS, HEAVY } from '../props.js';
import { track } from '../track.js';
import { CAMPAIGNER, LEAGUE_MAN } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const LEAGUE_MOOD = {
  ...MOOD.ROOM, sunDir: dir(205, 26), sun: '#ffdcaa', sunI: 4.2,
  top: '#a8987c', hor: '#ecdcb8', gnd: '#5c4c3c', glow: 1.1, disc: 0, envI: 0.9,
  haze: '#d6c09c', hazeD: 0.012, charTint: '#fff6e4', charShadow: [0.84, 0.82, 0.84], bloom: 0.6, exposure: 1.06, sat: 1.08,
};
const TOP = 0.8;
const SH = { x: 0.05, z: -0.62, w: 0.3, h: 0.375 }; // the warning sheet on the desk (flat, top of the text toward -z)
const rowZ = (k) => SH.z - SH.h / 2 + WARN_ROWS[k] * SH.h + 0.02;
const LETTER = [-0.55, TOP + 0.004, -0.55];

export function buildLeague() {
  const g = new THREE.Group(), timed = [];
  const { g: room } = buildRoom({ x0: -3.2, x1: 3.2, zb: -2.6, zf: 5, h: 3.3, wall: '#b9c2a2', dado: '#4a3a2a', floor: '#8a5a34', holes: [{ wall: 'back', a: 1.2, b: 2.8, y0: 0.95, y1: 2.85 }] });
  g.add(room);
  const win = F.sashWindow({ w: 1.6, sill: 0.95, top: 2.85, blind: 2.45, wall: 0.24, curtain: '#7a3530' });
  at(win, 2.0, 0, -2.6);
  g.add(win);
  const city = F.cityBackdrop({ seed: 12 });
  city.position.set(2.0, 0, -2.84);
  g.add(city);
  // the banner across the back wall, swagged, with the League's name
  const ban = F.card(canvasTex(1024, 256, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2f4a8a'; c.fillRect(0, 0, w, 34); c.fillRect(0, h - 34, w, 34);
    c.fillStyle = '#b3262a'; c.fillRect(0, 34, w, 10); c.fillRect(0, h - 44, w, 10);
    c.fillStyle = '#1c2440'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `800 110px ${HEAVY}`; c.fillText('ANTI-SALOON', w / 2, h * 0.42);
    c.font = `800 56px ${HEAVY}`; c.fillStyle = '#b3262a'; c.fillText('LEAGUE', w / 2, h * 0.73);
  }), 2.4, 0.6);
  ban.position.set(-0.9, 2.55, -2.58);
  g.add(ban, M(cyl(0.02, 2.7, 8), brass(0.2), { at: [-0.9, 2.88, -2.55], rot: [0, 0, Math.PI / 2] }));
  for (const s of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.05, 10, 8), brass(0.2), { at: [-0.9 + s * 1.35, 2.88, -2.55] }));
  // posters
  const onBack = (o, x, y) => { at(o, x, y, -2.6, 0); g.add(o); return o; };
  onBack(poster([{ t: 'VOTE', size: 0.16 }, { t: 'DRY', size: 0.26, color: '#b3262a' }], { w: 0.55, h: 0.72, bg: '#f1e6cc', fg: '#1c2440', seed: 11 }), -2.55, 1.6);
  const onLeft = (o, y, z) => { o.position.set(-3.2, y, z); o.rotation.y = Math.PI / 2; g.add(o); return o; };
  onLeft(poster([{ t: 'SAVE', size: 0.14 }, { t: 'THE', size: 0.1 }, { t: 'HOME', size: 0.16, color: '#2f4a8a' }], { w: 0.6, h: 0.8, bg: '#efe2c8', fg: '#7a2f2b', seed: 12 }), 1.9, 0.6);
  onLeft(poster([{ t: 'THE SALOON', size: 0.11 }, { t: 'MUST GO', size: 0.14, color: '#b3262a' }], { w: 0.7, h: 0.55, bg: '#f4efe2', fg: '#1c1a20', seed: 13 }), 1.95, 2.4);
  // the desk and what is on it
  const desk = F.desk({ w: 1.7, d: 0.85, h: TOP, base: F.WALNUT, leather: '#2f4a3b' });
  at(desk, 0, 0, -0.75, 0);
  g.add(desk);
  const onDesk = (o, x, z, ry = 0) => { at(o, x, TOP, z, ry); g.add(o); return o; };
  onDesk(F.bankersLamp(), -0.62, -1.0, 0.4);
  onDesk(F.telephone(), 0.62, -1.0, -0.4);
  onDesk(F.tray('IN', 9), 0.6, -0.55, -0.15);
  onDesk(F.paperStack({ w: 0.3, d: 0.4, h: 0.1, seed: 21 }), -0.28, -1.05, 0.2);
  onDesk(F.inkwell(), 0.33, -1.05, 0.2);
  onDesk(F.inkPad(0.3, 0.16), -0.75, -0.75, 0.1);
  // the evidence: a Vino Sano brick beside the sheet, and the letter that will be stamped
  onDesk(makeBrick({ flavour: 'PORT' }), 0.42, -0.72, -0.4);
  const letter = F.sheet(F.typedTex({ seed: 44, head: ['TO THE U.S.', 'ATTORNEY'], lines: 11, headSize: 0.06 }), 0.3, 0.4);
  at(letter, LETTER[0], LETTER[1], LETTER[2], 0.12);
  g.add(letter);
  const mark = M(new THREE.PlaneGeometry(0.26, 0.08).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: F.labelTex(['COMPLAINT'], { w: 384, h: 112, bg: '#f4efe2', fg: '#b3262a', border: '#b3262a' }), roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -3 }), { cast: false });
  mark.position.set(LETTER[0], LETTER[1] + 0.003, LETTER[2] - 0.02);
  mark.rotation.y = 0.2;
  g.add(mark);
  // the room: bookcase, filing cabinets, a side table with a typewriter, a coat stand, a clock, a rug, a globe
  const bc = F.bookcase({ w: 1.8, h: 2.3, d: 0.36, shelves: 5, seed: 8 });
  at(bc, -3.0, 0, -0.9, Math.PI / 2);
  g.add(bc);
  for (let i = 0; i < 2; i++) g.add(at(F.filingCabinet({ seed: 30 + i, color: '#4f5f6a' }), 2.95, 0, 0.1 + i * 0.6, -Math.PI / 2));
  const st = F.smallTable({ w: 1.0, d: 0.5, h: 0.7 });
  at(st, 2.1, 0, -2.0, 0);
  g.add(st, at(F.typewriter(), 2.05, 0.7, -2.0, -0.1));
  g.add(at(F.coatStand({ coat: '#3d4a66', scarf: '#b3262a', hat: '#3a3530' }), -2.6, 0, 1.4), at(F.globe(), -2.5, 0, -2.15, 0.2), at(F.wasteBasket({ seed: 9 }), 1.1, 0, -1.6));
  g.add(at(F.rug(3.0, 2.2, { seed: 7, field: '#2f4a5c', border: '#7a3530' }), 0, 0, 0.3, 0));
  const clock = F.wallClock(0.22);
  at(clock, 0.45, 2.55, -2.6, 0);
  g.add(clock);
  const pend = F.pendant({ drop: 0.35 });
  pend.position.set(1.4, 3.3, 0.6);
  g.add(pend);
  const pl = new THREE.PointLight('#ffdcae', 4.5, 9, 2);
  pl.position.set(0, 2.5, 0.6);
  g.add(pl);

  // ---- the people ----
  const cast = makeCast(g);
  const camp = cast.add('camp', makeStickman(CAMPAIGNER), { at: [0, 0, -1.42], yaw: 0, face: 'stern' });
  const man = cast.add('man', makeStickman(LEAGUE_MAN), { at: [1.3, 0, -1.85], yaw: 0.35, face: 'calm' });
  // the sheet, the red pencil and the stamp, moved by keys
  const sheet = warnCard(SH.w, SH.h);
  const sheetG = new THREE.Group();
  sheetG.add(sheet);
  g.add(sheetG);
  const pencil = G(M(cyl(0.008, 0.16, 6), paint('#c44140')), M(new THREE.ConeGeometry(0.008, 0.03, 6), matte('#e8cfa6', 0.8), { at: [0, -0.095, 0], rot: [Math.PI, 0, 0] }));
  ink(pencil.children[0], 0.004);
  g.add(pencil);
  const stamp = F.rubberStamp({ w: 0.26, d: 0.1 });
  g.add(stamp);
  // underlines: a red bar grows under each "do not" row
  const U = [W.exactly - 0.15, W.mistakes - 0.35, W.avoid - 0.05], UD = 0.42;
  const X0 = SH.x - SH.w * 0.32, X1 = SH.x + SH.w * 0.42;
  const lines = U.map((u, k) => {
    const m = M(new THREE.PlaneGeometry(1, 0.008).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#d42a2a' }), { cast: false });
    sheetG.add(m);
    return m;
  });
  // in the sheet's own space (it is a card facing +z; flat on the desk it is turned -90 degrees about x)
  lines.forEach((m, k) => { m.rotation.x = Math.PI / 2; m.position.set(0, SH.h / 2 - WARN_ROWS[k] * SH.h - 0.013, 0.002); });
  timed.push((t) => lines.forEach((m, k) => { const p = sm((t - U[k]) / UD); m.visible = p > 0; m.scale.x = Math.max(0.001, p * (X1 - X0)); m.position.x = X0 - SH.x + (p * (X1 - X0)) / 2; }));
  const penTip = (t) => {
    for (let k = 0; k < 3; k++) if (t >= U[k] - 0.25 && t < U[k] + UD + 0.12) { const p = sm((t - U[k]) / UD); return [X0 + p * (X1 - X0), TOP + 0.025 + (t < U[k] ? 0.03 : 0), rowZ(k)]; }
    return [SH.x + 0.24, TOP + 0.06, rowZ(1) + 0.05];
  };
  const T_PICK = W.reads - 0.35, T_DOWN = W.league - 0.2, T_STAMP = W.complained;
  camp.at(CUT.s4 - 0.3).reach((t) => { const p = penTip(t); return [p[0] - 0.02, p[1] + 0.07, p[2] + 0.04]; }, { hand: 'R', hold: W.avoid + 0.6 - CUT.s4 + 0.3 });
  camp.at(CUT.s4 - 0.3).lookAt([SH.x, TOP, SH.z], { dur: W.avoid + 0.6 - CUT.s4 });
  // she takes the sheet up in her left hand and reads it
  camp.at(T_PICK - 0.3).reach([SH.x - 0.08, TOP + 0.04, SH.z + 0.1], { hand: 'L', hold: 0.3 });
  camp.at(T_PICK).carry({ hand: 'L', carry: [0.45, -0.2, 0.62] });
  camp.at(T_PICK + 0.1).lookAt(sheetG, { dur: W.comeOn - T_PICK - 0.2 });
  camp.at(W.comeOn - 0.12).lookAt([0.4, 1.5, 2.6], { dur: W.specific - W.comeOn }).face('deadpan').says(0.35);
  camp.at(W.comeOn + 0.05).shakeHead(1);
  camp.at(W.nobody - 0.05).says(W.accident - W.nobody + 0.35).face('stern');
  camp.at(W.specific - 0.45).tap(() => { const p = sheetG.position; return [p.x - 0.04, p.y + 0.02, p.z + 0.03]; }, [W.specific, W.accident], { hand: 'R', after: 0.3 });
  camp.at(W.specific + 0.05).lookAt([0.4, 1.5, 2.6], { dur: 2 });
  // the sheet goes down; she takes the stamp and brings it down on the letter on "complained"
  camp.at(T_DOWN - 0.25).reach([SH.x, TOP + 0.08, SH.z], { hand: 'L', hold: 0.35 });
  camp.at(T_STAMP - 0.75).hammer([LETTER[0], TOP + 0.235, LETTER[2]], { times: [T_STAMP], hand: 'R', lift: 0.5 }).lookAt([LETTER[0], TOP, LETTER[2]], { dur: 1.2 });
  camp.at(T_STAMP + 0.3).face('smug');
  const sheetTr = track(sheetG, [
    { t: -10, at: [SH.x, TOP + 0.003, SH.z], rot: [-Math.PI / 2, 0, 0] },
    { t: T_PICK, hand: camp, side: 'L', off: [0.02, 0.08, 0.03], rot: [-0.45, -0.35, 0], blend: 0.3 },
    { t: T_DOWN + 0.1, at: [SH.x + 0.02, TOP + 0.003, SH.z], rot: [-Math.PI / 2, 0.08, 0], blend: 0.25 },
  ]);
  const pencilTr = track(pencil, [
    { t: -10, hand: camp, side: 'R', off: [0, 0.03, 0], rot: [0.5, 0, 0] },
    { t: W.avoid + 0.6, at: [SH.x + 0.25, TOP + 0.009, SH.z + 0.1], rot: [0, 0, Math.PI / 2], blend: 0.25 },
  ]);
  const stampTr = track(stamp, [
    { t: -10, at: [-0.75, TOP + 0.02, -0.75], rot: [0, 0.1, 0] },
    { t: T_STAMP - 0.7, hand: camp, side: 'R', off: [0, -0.22, 0.0], rot: [0, 0.2, 0], blend: 0.2 },
  ]);
  timed.push((t) => { mark.visible = t >= T_STAMP; });
  // her colleague files papers, looks round at "come on", nods at "complained"
  man.at(CUT.s4).lookAt([1.9, 0.8, -1.9], { dur: W.comeOn - CUT.s4 });
  man.at(W.comeOn + 0.1).lookAt(camp, { dur: 3.5 });
  man.at(W.complained - 0.1).nod(2).face('smug');

  function update(t) {
    for (const f of timed) f(t);
    cast.update(t);
    sheetTr(t); pencilTr(t); stampTr(t);
    clock.userData.hands.s.rotation.z = -((t % 60) / 60) * Math.PI * 2;
  }
  update(0);

  const shots = [{
    name: 'league: warnings that say exactly what to avoid; "Come on."; the League complained', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: LEAGUE_MOOD, shadow: 8, hazeD: 0.012,
    T: [CUT.s4, W.mistakes, W.avoid + 0.4, W.reads + 0.3, W.comeOn, W.accident, W.league + 0.2, CUT.s5],
    pos: [[0.08, 1.5, -0.3], [0.1, 1.52, -0.22], [0.2, 1.42, 1.4], [0.55, 1.5, 2.7], [0.45, 1.48, 2.4], [0.35, 1.48, 2.3], [0.2, 1.95, 3.7], [0.15, 2.0, 3.95]],
    look: [[0.05, 0.8, -0.7], [0.05, 0.8, -0.72], [0.0, 1.05, -1.1], [0.0, 1.2, -1.3], [0.0, 1.22, -1.35], [0.0, 1.22, -1.35], [-0.3, 1.7, -2.2], [-0.35, 1.72, -2.25]],
    fov: [34, 33, 34, 36, 35, 34, 38, 38], focus: [0.85, 0.85, 2.7, 4.1, 3.8, 3.7, 5.5, 5.8], K: [25, 25, 50, 55, 55, 55, 50, 50], band: 0.05,
  }];
  const labels = [
    ['WARNINGS', { at: [SH.x, TOP + 0.3, SH.z - 0.2], from: W.warnings, to: W.exactly + 0.4, rim: '#ff6b5a', icon: 'x', size: 0.06 }],
    ['DRY CAMPAIGNER', { at: [0, 2.15, -1.42], from: W.campaigner, to: W.comeOn - 0.1, rim: '#7fc4f0', size: 0.05 }],
    ['COMPLAINT', { at: [LETTER[0], TOP + 0.55, LETTER[2]], from: W.complained, to: CUT.s5 - 0.03, rim: '#ff6b5a', icon: 'x', size: 0.055 }],
  ];
  return { g, cast, shots, labels, update };
}
