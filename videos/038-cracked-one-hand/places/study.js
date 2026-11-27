// 038 place: UNGER'S STUDY, 1998. A green-walled home study: a walnut desk with a typewriter, the journal with his
// letter on a brass book stand, a framed old photograph, two little desk models of the hands. Two flights:
//   s1 (CUT.s1)  the hook: he cracks his left knuckles (LEFT HAND ONLY, 50 YEARS); "in 1998 he reported a test": the
//                camera goes to the journal; "a warning he'd heard growing up": he picks up the photo of his mother
//   s7 (CUT.s7)  the report: from him behind the desk, up over the results page, the two hands drawn side by side
// Local space: floor y = 0, back wall z = BACK, cameras at +z.
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  G, M, at, rbox, cyl, F, paint, matte, mapped, brass, glass, canvasTex,
  TAU, FONT, LEFT_C, RIGHT_C, UNGER_OLD,
  handModel, popFx, roomShell, streetView, letterTex, reportTex, photoTex, plant, armchair, upright,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const STUDY = {
  ...MOOD.ROOM, sunDir: dir(-28, 38), sun: '#fff0d8', sunI: 2.5,
  top: '#a8b0a0', hor: '#eee4cc', gnd: '#4d4436', glow: 0.7, disc: 0, envI: 1.0,
  haze: '#d8ccb0', hazeD: 0.006, charTint: '#fff6e8', charShadow: [0.8, 0.77, 0.8], bloom: 0.5, exposure: 0.92, sat: 1.12,
};
const BACK = -3.0;
const DESK = { x: 0, z: -1.2, h: 0.85 };
const TOPY = DESK.h;
const STAND1 = [0.95, 0, -0.4]; // flight s1: in front of the desk, to its right
const STAND7 = [0.18, 0, -2.02]; // flight s7: behind the desk
const PHOTO_AT = [0.62, TOPY, -0.88];
const PAGE = [0.0, TOPY + 0.004, -1.28]; // the results page, flat on the desk
export const SELF_POPS = [W.cracked + 0.05, W.knuckles + 0.1]; // his own knuckles, in the hook

function calendarCard(month, year) {
  return F.card(canvasTex(256, 320, (c, w, h) => {
    c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2f5d8a'; c.fillRect(0, 0, w, 96);
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = `800 44px ${FONT}`; c.fillText(month, w / 2, 50); c.font = `800 30px ${FONT}`; c.fillText(year, w / 2, 86);
    c.fillStyle = '#2a2430';
    for (let i = 0; i < 31; i++) c.fillRect(22 + (i % 7) * 31, 116 + Math.floor(i / 7) * 38, 20, 14);
  }), 0.36, 0.45, { rough: 0.8 });
}
function bookStand(tex) {
  const g = new THREE.Group();
  g.add(M(rbox(0.5, 0.03, 0.2, 0.01), brass(0.22), { at: [0, 0.015, 0] }));
  g.add(M(rbox(0.04, 0.5, 0.03, 0.01), brass(0.22), { at: [0, 0.27, -0.09], rot: [-0.25, 0, 0] }));
  const j = new THREE.Group();
  j.position.set(0, 0.04, -0.02);
  j.rotation.x = -0.25;
  g.add(j);
  j.add(M(rbox(0.46, 0.6, 0.025, 0.008), paint('#2f5d8a', { roughness: 0.4 }), { at: [0, 0.3, -0.015] }));
  j.add(M(new THREE.PlaneGeometry(0.42, 0.56), mapped(tex, 0.75), { at: [0, 0.3, 0.0], cast: false }));
  g.add(M(rbox(0.46, 0.03, 0.04, 0.008), brass(0.22), { at: [0, 0.05, 0.02] }));
  return g;
}
function photoFrame() {
  const g = new THREE.Group();
  const f = F.framed(0.22, 0.28, photoTex(), { gilt: true });
  f.position.y = 0.18;
  f.rotation.x = -0.12;
  g.add(f);
  g.add(M(rbox(0.04, 0.2, 0.02, 0.006), brass(0.25), { at: [0, 0.1, -0.06], rot: [0.35, 0, 0] }));
  return g;
}

export function buildStudy() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -3.6, x1: 3.6, back: BACK, front: 8.5, h: 3.2, wall: '#cdd8bf', dado: '#3f5a4c', floor: '#8a5a34', windows: [{ x: 2.3, w: 1.3, y0: 1.05, y1: 2.5, curtain: '#a3322e' }], view: streetView(11), seed: 3 });
  g.add(room.g);

  // ---- the desk and what is on it ----
  g.add(at(F.desk({ w: 1.9, d: 1.0, h: DESK.h, seed: 5 }), DESK.x, 0, DESK.z, Math.PI));
  g.add(at(F.swivelChair(), 1.15, 0, -2.15, 0.6));
  const tw = F.typewriter({ seed: 3 });
  g.add(at(tw, -0.62, TOPY, -1.1, 0.25));
  g.add(at(bookStand(letterTex()), -0.3, TOPY, -1.42, 0.12));
  g.add(at(F.bankersLamp(), 0.72, TOPY, -1.5, -0.3), at(F.inkwell(), 0.42, TOPY, -1.55), at(F.telephone(), -0.75, TOPY, -1.52, 0.3));
  g.add(at(F.paperStack({ w: 0.26, d: 0.34, h: 0.06, seed: 8 }), 0.65, TOPY, -1.1, 0.15), at(F.cup('#c44140'), 0.82, TOPY, -0.85));
  const photo = photoFrame();
  at(photo, ...PHOTO_AT, -0.2);
  g.add(photo);
  // the results page, flat; and the two little desk models of the hands beside it
  const page = F.card(reportTex(), 0.6, 0.44, { flat: true, rough: 0.75 });
  page.position.set(...PAGE);
  g.add(page);
  for (const [c, s, x] of [[LEFT_C, 'L', -0.42], [RIGHT_C, 'R', 0.42]]) {
    const h = handModel({ color: c, side: s, label: s === 'L' ? 'LEFT' : 'RIGHT' });
    h.scale.setScalar(0.15);
    at(h, x, TOPY, -1.62);
    g.add(h);
  }

  // ---- round the walls ----
  g.add(at(F.bookcase({ w: 1.6, h: 2.4, seed: 12 }), -2.35, 0, BACK + 0.2), at(F.bookcase({ w: 1.2, h: 2.4, seed: 14 }), -3.4, 0, 0.2, Math.PI / 2));
  const clock = F.wallClock(0.2);
  room.wall(0.9, 2.6, clock);
  room.wall(-0.55, 2.35, calendarCard('MAY', '1998'), 0.02);
  room.wall(0.0, 1.95, F.framed(0.5, 0.38, (c, w, h) => { c.fillStyle = '#f3ecd8'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.font = `800 ${w * 0.09}px ${FONT}`; c.fillText('DOCTOR OF', w / 2, h * 0.34); c.fillText('MEDICINE', w / 2, h * 0.52); c.fillStyle = '#b3262a'; c.beginPath(); c.arc(w * 0.5, h * 0.78, h * 0.1, 0, TAU); c.fill(); }, { gilt: true }));
  g.add(at(F.radiator({ w: 1.1 }), 2.3, 0, BACK + 0.12), at(F.filingCabinet({ color: '#7a5a3c', seed: 9 }), 3.2, 0, BACK + 0.4));
  g.add(at(F.globe(), 3.1, 0, 0.6), at(armchair('#2f5d8a'), 2.9, 0, 1.9, -0.9), at(plant(5, 1.3, '#c44140'), -3.2, 0, BACK + 0.5));
  g.add(at(F.rug(4.2, 3.0, { seed: 7, field: '#7a3530', border: '#27344f' }), 0, 0.003, -0.6), at(F.wasteBasket({ color: '#3f5a4c' }), -1.2, 0, -0.65));
  g.add(at(F.coatStand({ coat: '#7a5a3c', scarf: '#2f5d8a', hat: '#5a4a3c' }), -2.8, 0, 2.0), at(F.sideChair(), -1.7, 0, 2.6, 0.6));
  g.add(at(F.smallTable({ w: 0.6, d: 0.45, h: 0.62 }), 2.95, 0, -1.0), at(F.radio(), 2.95, 0.62, -1.0, -0.4));

  // ---- him ----
  const cast = makeCast(g);
  const u = cast.add('unger', makeStickman(UNGER_OLD), { at: STAND1, yaw: 0.05, face: 'calm' });
  // the hook: he cracks his left knuckles, twice, and looks at us
  u.at(0).lookAt([0.9, 1.5, 6], { dur: 7 });
  u.at(0).crackKnuckles({ pops: SELF_POPS, dur: 2.6, in: 0.12, face: 'smug' });
  // "in 1998 he reported a test": he turns to the journal on its stand and taps it
  u.at(W.see).turnTo(-0.55, { dur: 0.4 });
  u.at(W.y1998 - 0.1).lookAt([-1.2, 1.3, 0.3], { dur: 1.6 }).face('calm');
  u.at(W.reported - 0.2).point([-0.3, 1.15, -1.42], { hand: 'R', hold: 1.2 });
  u.at(W.test + 0.4).lookAt([0.9, 1.5, 6], { dur: 0.8 });
  // "a warning he'd heard growing up": he picks up the photograph and looks at it
  const GRIP = { spin: upright(u.actor, [0, 0.02, 0.04], -0.15) };
  u.at(W.warning - 0.55).turnTo(0.2, { dur: 0.35 });
  u.at(W.warning - 0.2).pickUp(photo, { hand: 'L', grip: GRIP, dur: 0.36, carry: [0.12, -0.5, 0.66] });
  u.at(W.warning + 0.3).lookAt(() => photo, { dur: CUT.s2 - W.warning }).face('sad');
  // between the flights: the photo goes back on the desk; flight s7 finds him behind the desk
  cast.attach(photo, CUT.s2 + 0.1, null, { place: PHOTO_AT, stage: g });
  u.at(CUT.s2 + 0.1).carry({ hand: 'L', carry: [0.3, -0.45, 0.3], in: 0.01 });
  u.at(CUT.s7 - 0.5).stand({ at: STAND7, yaw: 0 }).face('calm');
  u.at(CUT.s7 - 0.5).lookAt([0.6, 1.5, 6], { dur: 1.6 });
  // "the two hands side by side": he taps the left drawing, then the right
  const PL = [PAGE[0] - 0.16, PAGE[1] + 0.01, PAGE[2] + 0.04], PR = [PAGE[0] + 0.16, PAGE[1] + 0.01, PAGE[2] + 0.04];
  u.at(W.two - 0.3).tap(PL, [W.two + 0.05], { hand: 'R', after: 0.25 }).lookAt([0.1, 1.25, 2.5], { dur: 0.9 });
  u.at(W.side - 0.05).tap(PR, [W.side + 0.3], { hand: 'L', after: 0.3 }).lookAt([0.2, 1.6, 3], { dur: 0.8 });
  u.at(W.results).lookAt([0.3, 1.5, 4], { dur: 1.8 }).face('happy');
  u.at(W.same2 - 0.2).nod(1).face('smug');

  // ---- his own pops: a glint and a ring at his left hand ----
  const handPos = new THREE.Vector3();
  const pops = popFx(SELF_POPS.map((t) => ({ t, pos: () => [handPos.x, handPos.y, handPos.z + 0.06], size: 0.16 })));
  g.add(pops.g);
  const clockT = (t) => { clock.userData.hands.m.rotation.z = -t * 0.5; clock.userData.hands.h.rotation.z = -t * 0.04; };

  const shots = [
    { name: 'study: he cracks his left knuckles; 1998; the photograph', from: CUT.s1, to: CUT.s2, in: 'cut', mood: STUDY, shadow: 8,
      T: [CUT.s1, W.fifty, W.y1998 + 0.2, W.test - 0.1, W.warning - 0.25, CUT.s2],
      pos: [[1.75, 1.5, 6.2], [1.5, 1.55, 5.9], [-0.55, 1.75, 4.9], [-0.75, 1.7, 4.5], [1.2, 1.55, 5.6], [1.15, 1.5, 5.1]],
      look: [[0.88, 1.06, -0.45], [0.88, 1.08, -0.45], [-0.3, 1.12, -1.3], [-0.32, 1.18, -1.4], [0.9, 1.1, -0.45], [0.92, 1.12, -0.42]],
      fov: [30, 30, 29, 28, 30, 29], focusOn: [0.4, 1.2, -0.7], K: 55, band: 0.05 },
    { name: 'study: the report, both hands side by side', from: CUT.s7, to: CUT.s8, in: 'whip', dir: -1, mood: STUDY, shadow: 8,
      T: [CUT.s7, W.two - 0.2, W.results, CUT.s8],
      pos: [[1.3, 1.7, 5.6], [0.45, 2.2, 3.1], [0.2, 2.3, 2.6], [0.1, 2.3, 2.35]],
      look: [[0.15, 1.2, -1.6], [0.08, 1.12, -1.5], [0.04, 1.1, -1.5], [0.02, 1.1, -1.5]],
      fov: [30, 30, 30, 30], focusOn: [0.05, 1.0, -1.45], K: 40, band: 0.06 },
  ];
  const labels = [
    ['LEFT HAND ONLY', { at: () => [handPos.x - 0.6, handPos.y + 0.2, handPos.z], from: W.left - 0.05, to: W.see, size: 0.046, rim: LEFT_C }],
    ['50 YEARS', { at: [STAND1[0] - 0.05, 2.08, STAND1[2]], from: W.fifty, to: W.see, size: 0.065, rim: '#f6c35a' }],
    ['1998', { at: [-0.3, 1.95, -1.42], from: W.y1998, to: W.warning - 0.4, size: 0.07, rim: '#f6c35a' }],
    ['HIS REPORT', { at: [0, 1.15, -1.0], from: W.report, to: W.two - 0.4, size: 0.055, rim: '#f6c35a' }],
    ['NO DIFFERENCE', { at: [0.0, 0.9, -0.95], from: W.both2, to: CUT.s8 - 0.05, size: 0.055, icon: 'tick', rim: '#49d67c' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      u.actor.sockets.handL.getWorldPosition(handPos);
      g.worldToLocal(handPos);
      for (const f of timed) f(t);
      pops.update(t);
      clockT(t);
    },
  };
}
