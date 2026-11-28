// 002 place: the OFFICE, a second-floor room inside the Indiana Bell building, autumn 1930. Two visits:
//   s4  22.06  a manager sets a full cup of coffee on his desk: "When this spills, we stop."
//   s6  30.74  he watches it all morning (the clock races), not a ripple; he moves it to the window ledge, still
//              nothing; the calendar runs through the week and he goes back to work with his back to it
// Through the windows the street slides past very slowly: the building is turning. Clerks type and file throughout.
// Local space: floor y = 0, back wall (two windows) at z = -2.6, side walls at x = -4 and +4; cameras stand at +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { M, G, at, lathe, pipe, rbox, cyl, scatter, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { coffeeCup } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

// the sun stands low behind the windows, so the panes throw their pattern forward across the floor
export const OFFICE_MOOD = {
  ...MOOD.ROOM, sunDir: dir(200, 26), sun: '#ffd8a0', sunI: 4.2,
  top: '#a88868', hor: '#ecd4ac', gnd: '#5c4636', glow: 1.3, disc: 0, envI: 0.75,
  haze: '#d6b48c', hazeD: 0.016, charTint: '#fff4de', charShadow: [0.86, 0.82, 0.82], bloom: 0.6, exposure: 1.0, sat: 1.1,
};

const X0 = -4, X1 = 4, ZB = -2.6, ZF = 7, H = 3.1, WT = 0.24;
const WINS = [{ x: -1.0, w: 1.5 }, { x: 1.3, w: 1.5 }];
const SILL = 0.95, TOPW = 2.75;
const DESK = { x: -0.6, z: -0.5, w: 1.7, d: 0.9, h: 0.85 };
const SEAT = [-0.6, 0, -1.28];
const CUP_DESK = [-0.36, DESK.h + 0.003, -0.68];
const CUP_SILL = [-0.7, SILL + 0.002, ZB + 0.06];
const MGR = { costume: { kind: 'suit', jacket: '#2f3a52', tie: '#c44140', square: '#f6f1e6' }, hair: 'side', hairColor: '#3a2a20', moustache: true, glasses: true };
const CLERK_A = { costume: { kind: 'suit', jacket: '#6a5a44', tie: '#2e7d4f' }, hair: 'short', hairColor: '#7a4a2a' };
const TYPIST = { costume: { kind: 'plain', color: '#7a5aa8', button: '#fbf7ee' }, hair: 'bun', hairColor: '#5a3a26' };
const CLERK_B = { costume: { kind: 'suit', jacket: '#3d4a66', tie: '#f0b83a' }, hair: 'side', hairColor: '#2b2420', glasses: true };

const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });
function calendarPage(day) {
  return canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#f4eedc'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#a3322e'; c.fillRect(0, 0, w, 86);
    c.fillStyle = '#f6efdc'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `62px ${F.HEAVY}`; c.fillText('OCT', w / 2, 46);
    c.fillStyle = '#2a2430'; c.font = `150px ${F.HEAVY}`; c.fillText(String(day), w / 2, 196);
    c.font = `34px ${F.HEAVY}`; c.fillText('1930', w / 2, 300);
  });
}
function noticeTex() {
  return canvasTex(256, 320, (c, w, h) => {
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.font = `34px ${F.HEAVY}`;
    c.fillText('NOTICE', w / 2, 48);
    c.font = `22px ${F.HEAVY}`;
    ['THE BUILDING', 'WILL BE MOVED', 'WORK AS USUAL'].forEach((l, i) => c.fillText(l, w / 2, 110 + i * 46));
    c.fillStyle = '#a3322e'; c.fillRect(30, 270, w - 60, 8);
  });
}

export function buildOffice() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const timed = [];
  const plaster = matte('#b7b29a', 0.92), ceilM = matte('#e2d8bf', 0.95);

  // ---- shell ----
  const fl = F.parquetTex('#9a6438', 7).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping;
  fl.repeat.set(8 / 1.6, (ZF - ZB) / 1.6);
  fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(8.4, ZF - ZB + 0.4), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (ZF + ZB) / 2], cast: false }));
  let x = X0 - WT;
  for (const w of WINS) {
    g.add(box(x, w.x - w.w / 2, 0, H + 0.2, ZB - WT, ZB, plaster));
    g.add(box(w.x - w.w / 2, w.x + w.w / 2, 0, SILL, ZB - WT, ZB, plaster));
    g.add(box(w.x - w.w / 2, w.x + w.w / 2, TOPW, H + 0.2, ZB - WT, ZB, plaster));
    x = w.x + w.w / 2;
  }
  g.add(box(x, X1 + WT, 0, H + 0.2, ZB - WT, ZB, plaster));
  g.add(box(X0 - WT, X0, 0, H + 0.2, ZB - WT, ZF, plaster), box(X1, X1 + WT, 0, H + 0.2, ZB - WT, ZF, plaster));
  g.add(box(X0 - WT, X1 + WT, H, H + 0.2, ZB - WT, ZF, ceilM));
  // dado rail and dark wainscot all round
  const wain = F.wood('#6a4026', 301);
  g.add(box(X0, X1, 0, 1.0, ZB, ZB + 0.03, wain, { cast: false }), box(X0, X0 + 0.03, 0, 1.0, ZB, ZF, wain, { cast: false }), box(X1 - 0.03, X1, 0, 1.0, ZB, ZF, wain, { cast: false }));
  const rail = F.wood('#4e2e1c', 302);
  g.add(box(X0, X1, 0.98, 1.04, ZB, ZB + 0.05, rail, { cast: false }), box(X0, X1, H - 0.14, H, ZB, ZB + 0.08, rail, { cast: false }));
  for (const s of [X0, X1]) g.add(box(s - 0.03, s + 0.03, H - 0.14, H, ZB, ZF, rail, { cast: false }), box(s - 0.03, s + 0.03, 0.98, 1.04, ZB, ZF, rail, { cast: false }));

  // ---- windows, the street outside (sliding by as the building turns), radiators, the light ----
  const city = F.cityBackdrop({ seed: 21, eye: 7, near: -6, far: -60 });
  city.position.set(0, 0, ZB - WT);
  g.add(city);
  for (const w of WINS) {
    const win = F.sashWindow({ w: w.w, sill: SILL, top: TOPW, blind: 2.45, wall: WT, curtain: '#6e3632' });
    win.position.set(w.x, 0, ZB);
    g.add(win);
    const rad = F.radiator({ w: 1.1 });
    rad.position.set(w.x, 0, ZB + 0.12);
    g.add(rad);
    const sd = OFFICE_MOOD.sunDir.clone().multiplyScalar(-1);
    const shaft = F.lightShaft({ from: [w.x - w.w / 2 + 0.05, w.x + w.w / 2 - 0.05, SILL + 0.2, 2.4], dirn: [sd.x, sd.y, sd.z], len: 5, opacity: 0.04 });
    shaft.position.set(0, 0, ZB);
    g.add(shaft);
  }
  // a geranium on the left sill (the right sill is where the cup goes)
  const pot = G(M(lathe([[0, 0], [0.07, 0], [0.095, 0.14], [0.1, 0.16], [0, 0.15]], 16), paint('#b5633c', { roughness: 0.5 })));
  const lr = rng(5);
  for (let i = 0; i < 9; i++) pot.add(M(new THREE.SphereGeometry(0.05 + lr() * 0.03, 8, 6), matte(i % 3 ? '#4f7a3c' : '#d23a3a', 0.7), { at: [(lr() - 0.5) * 0.16, 0.2 + lr() * 0.1, (lr() - 0.5) * 0.12] }));
  pot.position.set(WINS[0].x - 0.45, SILL, ZB + 0.04);
  g.add(pot);

  // ---- the manager's desk and its things ----
  const desk = F.desk({ w: DESK.w, d: DESK.d, h: DESK.h });
  desk.position.set(DESK.x, 0, DESK.z);
  g.add(desk);
  const onDesk = (o, x2, z, ry = 0) => { o.position.set(x2, DESK.h, z); o.rotation.y = ry; g.add(o); return o; };
  const lamp = onDesk(F.bankersLamp(), -1.25, -0.72, 0.4);
  onDesk(F.telephone(), 0.05, -0.75, -0.4);
  onDesk(F.tray('IN', 4), -1.2, -0.25, 0.1);
  onDesk(F.paperStack({ w: 0.3, d: 0.4, h: 0.08, seed: 9 }), -0.78, -0.55, 0.15);
  onDesk(F.inkwell(), -0.1, -0.35, -0.2);
  const pen = F.fountainPen();
  g.add(pen);
  const chair = F.swivelChair({ seat: 0.55 });
  chair.position.set(SEAT[0], 0, SEAT[2] - 0.04);
  g.add(chair);
  const nameplate = F.card(F.labelTex(['MANAGER'], { w: 256, h: 64, bg: '#2a2430', fg: '#f2d27a', border: '#c89a3e' }), 0.32, 0.08, { rough: 0.4 });
  nameplate.position.set(-0.6, DESK.h + 0.05, -0.08);
  nameplate.rotation.x = -0.3;
  g.add(nameplate, M(rbox(0.34, 0.06, 0.05, 0.01), brass(0.25), { at: [-0.6, DESK.h + 0.02, -0.1] }));
  const cup = coffeeCup();
  g.add(cup);

  // ---- clerks' desks: a typist on the right, a clerk on the left, a filing clerk at the back ----
  const tdesk = F.smallTable({ w: 1.1, d: 0.6, h: 0.72 });
  tdesk.position.set(2.85, 0, 1.6);
  tdesk.rotation.y = -0.5;
  g.add(tdesk);
  const tw = F.typewriter();
  tw.position.set(2.85, 0.72, 1.6);
  tw.rotation.y = -0.5;
  g.add(tw);
  const tchair = F.sideChair({ seat: 0.5 });
  tchair.position.set(2.85 - Math.sin(-0.5) * 0.62, 0, 1.6 - Math.cos(-0.5) * 0.62);
  tchair.rotation.y = -0.5;
  g.add(tchair);
  const cdesk = F.desk({ w: 1.4, d: 0.8, h: DESK.h, base: F.OAK, seed: 8 });
  cdesk.position.set(-2.75, 0, 1.0);
  cdesk.rotation.y = 0.45;
  g.add(cdesk);
  const cchair = F.swivelChair({ seat: 0.55 });
  cchair.position.set(-2.75 - Math.sin(0.45) * 0.75, 0, 1.0 - Math.cos(0.45) * 0.75);
  cchair.rotation.y = 0.45;
  g.add(cchair);
  g.add(at(F.telephone(), -2.4, DESK.h, 0.9, 0.3), at(F.paperStack({ w: 0.28, d: 0.36, h: 0.1, seed: 12 }), -3.0, DESK.h, 1.15, 0.5), at(F.calculator(), -2.65, DESK.h, 1.05, 0.4));

  // ---- walls: bookcase, filing cabinets, clock, calendar, notice, pictures, coat stand, water cooler ----
  const bc = F.bookcase({ w: 2.0, h: 2.4, d: 0.36, shelves: 5, seed: 6 });
  bc.position.set(X0 + 0.19, 0, -0.9);
  bc.rotation.y = Math.PI / 2;
  g.add(bc);
  for (const [i, z] of [[3, 0.6], [4, 1.2]]) { const fc = F.filingCabinet({ seed: i, color: '#5a6b7c' }); fc.position.set(X1 - 0.33, 0, z); fc.rotation.y = -Math.PI / 2; g.add(fc); }
  const fc3 = F.filingCabinet({ seed: 5 });
  fc3.position.set(0.25, 0, ZB + 0.33);
  g.add(fc3);
  const clock = F.wallClock(0.24);
  clock.position.set(0.15, 2.58, ZB);
  g.add(clock);
  // the calendar: a pad of daily pages; they flip over the top during "by the end of the week"
  const CAL = { x: 0.15, y: 1.85 };
  const DAYS = [14, 15, 16, 17, 18, 19, 20];
  const FLIP0 = W.week - 0.75, FLIP_DT = 0.22;
  const pages = DAYS.map((d, i) => {
    const hinge = new THREE.Group();
    hinge.position.set(CAL.x, CAL.y + 0.25, ZB + 0.012 + (DAYS.length - i) * 0.01);
    const pg = F.card(calendarPage(d), 0.36, 0.48, { rough: 0.8, double: true });
    pg.position.y = -0.24;
    hinge.add(pg);
    g.add(hinge);
    return hinge;
  });
  g.add(M(rbox(0.4, 0.06, 0.03, 0.01), brass(0.25), { at: [CAL.x, CAL.y + 0.27, ZB + 0.04] }));
  const notice = F.card(noticeTex(), 0.36, 0.45, { rough: 0.8 });
  notice.position.set(-3.1, 1.75, ZB + 0.012);
  notice.rotation.z = 0.03;
  g.add(notice);
  const PIC = (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fb0c8'); gr.addColorStop(0.65, '#efd9a8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#b5513b'; c.fillRect(w * 0.3, h * 0.25, w * 0.4, h * 0.75); c.fillStyle = '#e7dbc0'; for (let y = 0; y < 6; y++) for (let k = 0; k < 3; k++) c.fillRect(w * (0.34 + k * 0.12), h * (0.3 + y * 0.11), w * 0.06, h * 0.06); };
  const fr = F.framed(0.5, 0.62, PIC, { gilt: true });
  fr.position.set(X1, 1.95, -1.2);
  fr.rotation.y = -Math.PI / 2;
  g.add(fr);
  const stand = F.coatStand({ coat: '#5a4a3c', hat: '#3a3440' });
  stand.position.set(-3.4, 0, 2.6);
  g.add(stand);
  const cooler = G(M(cyl(0.18, 0.9, 16), paint('#e9e4d8', { roughness: 0.35 }), { at: [0, 0.45, 0] }), M(lathe([[0, 0], [0.16, 0.02], [0.17, 0.3], [0.1, 0.42], [0.04, 0.46], [0, 0.46]], 20), new THREE.MeshPhysicalMaterial({ color: '#9fd0e6', roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1 }), { at: [0, 0.9, 0] }), M(cyl(0.03, 0.05, 8), steel(0.2), { at: [0.17, 0.75, 0], rot: [0, 0, Math.PI / 2] }));
  cooler.position.set(3.4, 0, -1.9);
  g.add(cooler);
  g.add(at(F.rug(3.2, 2.2, { seed: 7, field: '#2f4a5a' }), -0.4, 0, 0.9, 0));
  g.add(at(F.wasteBasket({ seed: 4 }), -1.7, 0, -0.9, 0.3));
  for (const [px, pz] of [[-1.2, 0.8], [1.6, 0.8]]) {
    const p = F.pendant({ drop: 0.7 });
    p.position.set(px, H, pz);
    g.add(p);
    const pl = new THREE.PointLight('#ffdcae', 3.2, 7, 2);
    pl.position.set(px, H - 0.75, pz);
    g.add(pl);
  }
  const ll = new THREE.PointLight('#fff0c2', 0.6, 2.5, 2);
  ll.position.copy(lamp.userData.bulb).applyAxisAngle(new THREE.Vector3(0, 1, 0), lamp.rotation.y).add(lamp.position);
  g.add(ll);

  // ---- people ----
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const mgr = add('mgr', MGR, { at: SEAT, yaw: 0, face: 'stern' });
  const typist = add('typist', TYPIST, { at: [tchair.position.x, 0, tchair.position.z], yaw: -0.5, face: 'calm' });
  const clerk = add('clerk', CLERK_A, { at: [cchair.position.x, 0, cchair.position.z], yaw: 0.45, face: 'calm' });
  const filer = add('filer', CLERK_B, { at: [-3.05, 0, -1.5], yaw: -0.5, face: 'calm' });
  // typist and clerk work the whole time; the filer files, then turns to watch
  typist.at(-5).sit({ seat: 0.5, lean: 0.1 });
  typist.at(-5).write(() => [tw.position.x - 0.1, 0.86, tw.position.z - 0.05], { hand: 'R', dur: 80 });
  typist.at(-5).write(() => [tw.position.x + 0.1, 0.86, tw.position.z + 0.05], { hand: 'L', dur: 80 });
  clerk.at(-5).sit({ seat: 0.55, lean: 0.12 });
  clerk.at(-5).write([-2.75 + Math.sin(0.45) * 0.1, DESK.h + 0.01, 1.0 + Math.cos(0.45) * 0.1 - 0.1], { dur: 80 });
  filer.at(-5).reach([-3.5, 1.3, -1.05], { hand: 'R' });
  // s4: he stands behind his desk with the cup, puts it down on "desk", and says his line
  const CUP_GRIP = { pos: [0, -0.02, 0.04], rot: [0, 0, 0] };
  cast.attach(cup, -10, mgr.actor.sockets.handR, CUP_GRIP);
  mgr.at(-10).carry({ hand: 'R', carry: [0.22, -0.08, 0.62] });
  mgr.at(CUT.s4 - 0.5).lookAt(cup, { dur: 2.2 });
  mgr.at(W.desk - 0.36).putDown(cup, CUP_DESK, { hand: 'R', dur: 0.36 });
  mgr.at(W.spills - 0.25).point(() => [CUP_DESK[0], CUP_DESK[1] + 0.1, CUP_DESK[2]], { hand: 'R', hold: 1.0 }).face('stern');
  mgr.at(W.spills - 0.1).says(1.7).lookAt([0.4, 1.4, 3.5], { dur: 2.2 });
  mgr.at(W.stop - 0.05).nod(1).face('smug');
  typist.at(W.said).lookAt(mgr, { dur: 1.6 });
  clerk.at(W.spills).lookAt(mgr, { dur: 2.0 });
  filer.at(W.said - 0.2).lookAt(mgr, { dur: 1.8 }).after(0.6).shrug(0.9);
  // s6: seated, staring at it all morning; then up, cup to the window, staring; then back to work
  mgr.at(CUT.s6 - 0.5).sit({ seat: 0.55, lean: 0.18 });
  mgr.at(CUT.s6 - 0.4).lookAt(() => [CUP_DESK[0], CUP_DESK[1] + 0.06, CUP_DESK[2]], { dur: W.moved - CUT.s6 + 0.4 }).face('think');
  mgr.at(W.notRipple - 0.1).face('deadpan');
  mgr.at(W.moved - 0.15).stand({ blend: 0.25 });
  mgr.at(W.moved).pickUp(cup, { hand: 'R', grip: CUP_GRIP, dur: 0.3 });
  mgr.at(W.moved + 0.45).walkTo([CUP_SILL[0] - 0.7, 0, ZB + 0.75], { speed: 1.5, yaw: Math.PI / 2 - 0.35 });
  const sillLeg = mgr.baseCues[mgr.baseCues.length - 1], atSill = sillLeg.t0 + sillLeg.dur;
  mgr.at(atSill + 0.02).putDown(cup, CUP_SILL, { hand: 'R', dur: 0.32 });
  mgr.at(atSill + 0.4).lookAt(() => [CUP_SILL[0], CUP_SILL[1] + 0.06, CUP_SILL[2]], { dur: 1.3 }).face('wide');
  mgr.at(atSill + 0.4).reach([CUP_SILL[0] - 0.3, SILL + 0.05, ZB + 0.15], { hand: 'L', hold: 1.2 });
  mgr.at(W.stillNothing + 0.1).face('deadpan').shrug(0.7);
  mgr.at(W.stillNothing + 0.55).walkTo([SEAT[0], 0, SEAT[2]], { speed: 1.5, yaw: 0 });
  const backLeg = mgr.baseCues[mgr.baseCues.length - 1], atSeat = backLeg.t0 + backLeg.dur;
  mgr.at(atSeat).sit({ seat: 0.55, lean: 0.16 });
  mgr.at(atSeat + 0.1).write([-0.62, DESK.h + 0.01, -0.85], { dur: 8 }).face('calm');
  // the fountain pen: in his hand while he writes at the end, on the blotter before
  cast.attach(pen, -10, null, { place: [-0.3, DESK.h + 0.012, -0.9], rot: [Math.PI / 2, 0, 0.5] });
  cast.attach(pen, atSeat + 0.1, mgr.actor.sockets.handR, { pos: [0, 0.02, 0.02], rot: [-0.5, 0, 0] });
  // filer looks over at the window when he puts the cup there
  filer.at(atSill).lookAt(() => [CUP_SILL[0], CUP_SILL[1], CUP_SILL[2]], { dur: 2.2 });

  // ---- time ----
  const hands = clock.userData.hands;
  update(0);
  function update(t) {
    // the street slides past: the building is turning (a few centimetres a minute; a little faster to be seen)
    const s6 = t >= CUT.s6;
    city.position.x = (s6 ? 0.6 : 0) + 0.02 * (t - (s6 ? CUT.s6 : CUT.s4)) + (s6 ? 0.25 * seg(t, W.week - 0.8, W.stopped) : 0);
    city.rotation.y = -city.position.x * 0.01;
    // the clock: 10:12 in s4; in s6 it races from 8:00 to noon "all morning", then runs on to 12:20
    let mins = 10 * 60 + 12 + (t - CUT.s4) / 60;
    if (s6) mins = 8 * 60 + 240 * ease(seg(t, W.watched - 0.2, W.notRipple)) + (t - CUT.s6) / 6;
    hands.m.rotation.z = -((mins % 60) / 60) * TAU;
    hands.h.rotation.z = -((mins / 60) / 12) * TAU;
    hands.s.rotation.z = -((t * (s6 && t < W.notRipple ? 30 : 1)) % 60) / 60 * TAU;
    // the calendar pages flip one by one over the top
    pages.forEach((p, i) => {
      if (i === pages.length - 1) return;
      const k = s6 ? ease(seg(t, FLIP0 + i * FLIP_DT, FLIP0 + i * FLIP_DT + 0.2)) : 0;
      p.rotation.x = -k * 3.0;
      p.visible = k < 0.98;
    });
    // the coffee's surface: dead flat; a faint sky highlight drifts across it
    cup.userData.coffee.rotation.z = t * 0.05;
    cast.update(t);
  }

  const shots = [
    // each office flight is one push along a line in depth toward its subject; hard cuts between them (Ricks Clips)
    { name: 'office: a full cup on his desk', from: CUT.s4, to: CUT.s5, in: 'cut', mood: OFFICE_MOOD, shadow: 7, hazeD: 0.016,
      T: [CUT.s4, W.cup, W.desk, W.spills, CUT.s5],
      pos: [[1.04, 1.8, 3.2], [0.9, 1.72, 2.8], [0.62, 1.56, 2.0], [0.69, 1.6, 2.2], [0.72, 1.62, 2.3]],
      look: [[-0.36, 1.0, -0.8], [-0.36, 1.0, -0.8], [-0.36, 1.0, -0.8], [-0.36, 1.0, -0.8], [-0.36, 1.0, -0.8]],
      fov: [38, 38, 36, 36, 36], focus: [4.08, 3.67, 2.86, 3.06, 3.16], K: [44, 44, 60, 44, 44], pace: 'push', band: 0.03 },
    // ONE push along x about -0.5, the desk cup, the manager, the cup on the ledge of the window behind his desk and the
    // calendar beside it are all on the line of the lens (window, calendar and clock were moved to make it so)
    { name: 'office: all morning; the cup to the ledge; a week', from: CUT.s6, to: CUT.s7, in: 'cut', mood: OFFICE_MOOD, shadow: 7, hazeD: 0.016,
      T: [CUT.s6, W.morning, W.notRipple + 0.3, W.moved + 0.2, W.ledge + 0.8, W.stillNothing - 0.1, W.week, W.stopped, CUT.s7],
      pos: [[-0.25, 1.71, 3.6], [-0.31, 1.67, 3.2], [-0.52, 1.54, 1.9], [-0.44, 1.59, 2.4], [-0.41, 1.61, 2.6], [-0.47, 1.57, 2.2], [-0.52, 1.54, 1.9], [-0.55, 1.52, 1.7], [-0.56, 1.51, 1.6]],
      look: [[-0.4, 0.95, -0.68], [-0.4, 0.95, -0.68], [-0.38, 0.95, -0.68], [-0.45, 1.0, -0.9], [-1.0, 1.05, -2.0], [-1.05, 1.05, -2.45], [-0.3, 1.5, -2.45], [-0.3, 1.5, -2.0], [-0.3, 1.5, -1.6]],
      fov: [38, 36, 30, 34, 36, 34, 36, 36, 36], focus: [4.35, 3.95, 2.65, 3.35, 4.64, 4.68, 4.36, 3.71, 3.21], K: 50, pace: 'push', band: 0.03 },
  ];
  const labels = [
    ['NOT A RIPPLE', { at: [CUP_DESK[0] - 0.2, CUP_DESK[1] + 0.04, CUP_DESK[2] - 0.6], from: W.notRipple, to: W.moved - 0.1, size: 0.055, icon: 'tick' }],
    ['STILL NOTHING', { at: [CUP_SILL[0], CUP_SILL[1] + 0.42, CUP_SILL[2] + 0.05], from: W.stillNothing, to: W.week - 0.3, size: 0.06, icon: 'tick' }],
  ];
  return { g, cast, shots, labels, update };
}
