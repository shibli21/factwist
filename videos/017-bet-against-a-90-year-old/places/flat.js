// 017 place: Jeanne Calment's FLAT in Arles, the first floor behind the balcony. Two visits, one flight each:
//   flight 2 (CUT.s2)  1965: the calendar, Arles through the balcony doors, Calment (90) in her armchair with the
//                      photographs of the family she has lost
//   flight 5 (CUT.s5)  1984: her 109th birthday cake at the table laid for one; after the meal, a cigarette
// Local space: floor y = 0, back wall (with the balcony doors) at z = -2.8, side walls at x = -3.4 and +3.4, the
// fourth wall missing: every camera stands at +z and looks toward -z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glass, glow, canvasTex, iron } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { smoke, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { armchair, sideboard, clothTable, rushChair, placeSetting, cake, cigarette, ashtray, photoFrame, wallCalendar, arlesSkyline, tometteTex, planter } from '../props.js';
import { CALMENT } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const X0 = -3.4, X1 = 3.4, ZB = -2.8, ZF = 6, H = 3.3, WT = 0.25;
const WIN = { x: 0.2, w: 1.5, h: 2.55 }; // the balcony doors
const between = (t, a, b) => t >= a && t < b;

// a soft late-morning sun behind the balcony doors, a little to the right: the shaft falls forward across the tiles
export const FLAT_MOOD = {
  ...MOOD.ROOM, sunDir: dir(162, 30), sun: '#ffdcaa', sunI: 4.2,
  top: '#b49a7c', hor: '#f0dcb8', gnd: '#6a4a38', glow: 1.2, disc: 0, envI: 0.85,
  haze: '#e0c49c', hazeD: 0.012, charTint: '#fff4e2', charShadow: [0.84, 0.8, 0.82], bloom: 0.55, exposure: 0.7, sat: 1.08,
};
const FLAT_MOOD_84 = { ...FLAT_MOOD, sunDir: dir(205, 26), sun: '#ffd09a', exposure: 0.68 };

const PICS = {
  village(c, w, h) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fb3cf'); g.addColorStop(0.6, '#f0dcae');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#8a9a6a'; c.beginPath(); c.moveTo(0, h * 0.7); c.quadraticCurveTo(w * 0.4, h * 0.5, w, h * 0.66); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    c.fillStyle = '#e6c89a'; c.fillRect(w * 0.3, h * 0.5, w * 0.16, h * 0.18); c.fillStyle = '#b8603c'; c.beginPath(); c.moveTo(w * 0.28, h * 0.5); c.lineTo(w * 0.38, h * 0.42); c.lineTo(w * 0.48, h * 0.5); c.fill();
    c.fillStyle = '#355a34'; for (const x of [0.62, 0.7, 0.78]) { c.beginPath(); c.ellipse(w * x, h * 0.52, w * 0.025, h * 0.14, 0, 0, TAU); c.fill(); }
  },
  flowers(c, w, h) {
    c.fillStyle = '#efe4cc'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#6a8ab0'; c.fillRect(w * 0.38, h * 0.55, w * 0.24, h * 0.35);
    const q = rng(3);
    for (let i = 0; i < 14; i++) { c.fillStyle = ['#d9342c', '#f2c230', '#8a5ac4', '#f4efe2'][i % 4]; c.beginPath(); c.arc(w * (0.3 + q() * 0.4), h * (0.2 + q() * 0.32), w * 0.05, 0, TAU); c.fill(); }
    c.strokeStyle = '#4f7a3c'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(w * 0.5, h * 0.56); c.lineTo(w * (0.32 + i * 0.05), h * 0.32); c.stroke(); }
  },
  wedding(c, w, h) {
    c.fillStyle = '#d8ccb0'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3f4a5a'; c.beginPath(); c.ellipse(w * 0.36, h * 0.95, w * 0.2, h * 0.36, 0, 0, TAU); c.fill();
    c.fillStyle = '#f4efe2'; c.beginPath(); c.ellipse(w * 0.64, h * 0.95, w * 0.2, h * 0.38, 0, 0, TAU); c.fill();
    c.fillStyle = '#efe6d6'; for (const x of [0.36, 0.64]) { c.beginPath(); c.arc(w * x, h * 0.42, w * 0.11, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(60,40,30,0.22)'; c.fillRect(0, 0, w, h);
  },
};

const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

export function buildFlat() {
  const g = new THREE.Group(), timed = [];
  const lime = matte('#d8bd90', 0.94), limeD = matte('#c4a272', 0.94), beamM = F.wood('#5a3a26', 301);

  // ---- floor of tomettes, walls with a painted dado band, a beamed ceiling ----
  const ft = tometteTex(4, [(X1 - X0) / 1.3, (ZF - ZB) / 1.3]);
  g.add(M(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), new THREE.MeshPhysicalMaterial({ map: ft, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.2 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (ZF + ZB) / 2], cast: false }));
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0 - WT, wx0, 0, H, ZB - WT, ZB, lime), box(wx1, X1 + WT, 0, H, ZB - WT, ZB, lime), box(wx0, wx1, WIN.h, H, ZB - WT, ZB, lime));
  g.add(box(X0 - WT, X0, 0, H, ZB - WT, ZF, lime), box(X1, X1 + WT, 0, H, ZB - WT, ZF, lime));
  g.add(box(X0 - WT, X1 + WT, H, H + 0.2, ZB - WT, ZF, matte('#e6d6b6', 0.95)));
  for (let i = 0; i < 6; i++) g.add(box(X0, X1, H - 0.22, H, -2.4 + i * 1.3, -2.2 + i * 1.3, beamM));
  // a dado band in ochre with a thin red line, and a skirting
  for (const [x0, x1, z0, z1] of [[X0, wx0, ZB, ZB + 0.01], [wx1, X1, ZB, ZB + 0.01]]) {
    g.add(box(x0, x1, 0, 0.95, z0, z1 + 0.01, limeD, { cast: false }), box(x0, x1, 0.95, 0.99, z0, z1 + 0.02, matte('#a3322e', 0.7), { cast: false }), box(x0, x1, 0, 0.12, z0, z1 + 0.03, F.wood('#6a4a30', 302), { cast: false }));
  }
  for (const s of [-1, 1]) { const x = s > 0 ? X1 - 0.02 : X0 + 0.02; g.add(box(x - 0.01, x + 0.01, 0, 0.95, ZB, ZF, limeD, { cast: false }), box(x - 0.015, x + 0.015, 0.95, 0.99, ZB, ZF, matte('#a3322e', 0.7), { cast: false })); }

  // ---- the balcony doors: casing, two glazed leaves, lace curtains; outside, the balcony rail and Arles ----
  const en = paint('#f1ebdc', { roughness: 0.4 }), cz = ZB - WT / 2;
  for (const s of [-1, 1]) g.add(M(rbox(0.12, WIN.h + 0.1, WT + 0.06, 0.012), en, { at: [WIN.x + s * (WIN.w / 2 + 0.04), WIN.h / 2, cz] }));
  g.add(M(rbox(WIN.w + 0.3, 0.12, WT + 0.06, 0.012), en, { at: [WIN.x, WIN.h + 0.02, cz] }));
  for (const s of [-1, 1]) {
    const leaf = new THREE.Group();
    leaf.position.set(WIN.x + s * WIN.w / 2, 0, ZB - 0.05);
    leaf.rotation.y = s * 0.5; // swung half open into the room
    g.add(leaf);
    const lw = WIN.w / 2, lx = -s * lw / 2;
    for (const xx of [lx - lw / 2 + 0.03, lx + lw / 2 - 0.03]) leaf.add(M(rbox(0.06, WIN.h - 0.06, 0.05, 0.01), en, { at: [xx, WIN.h / 2, 0] }));
    for (let k = 0; k <= 4; k++) leaf.add(M(rbox(lw, 0.05, 0.045, 0.01), en, { at: [lx, 0.05 + k * ((WIN.h - 0.1) / 4), 0] }));
    leaf.add(M(new THREE.PlaneGeometry(lw - 0.06, WIN.h - 0.1), glass('#dceef4', 0.14), { at: [lx, WIN.h / 2, 0], cast: false }));
    leaf.add(M(rbox(0.03, 0.14, 0.03, 0.008), brass(0.2), { at: [lx + s * (lw / 2 - 0.08), 1.1, 0.04] }));
  }
  // lace curtains tied back either side, on a brass rod
  g.add(M(cyl(0.015, WIN.w + 1.1, 10), brass(0.2), { at: [WIN.x, WIN.h + 0.2, ZB + 0.12], rot: [0, 0, Math.PI / 2] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.05, 0.05, 0.16, 0.01), brass(0.2), { at: [WIN.x + s * (WIN.w + 1.1) / 2 - s * 0.06, WIN.h + 0.2, ZB + 0.07] })); // the rod's wall brackets
  const lace = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#f6f1e4'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(200,190,170,0.6)'; c.lineWidth = 2; for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { c.beginPath(); c.arc(x + 8, y + 8, 5, 0, TAU); c.stroke(); } });
  for (const s of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(0.5, WIN.h + 0.1, 16, 6), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 40) * 0.03);
    geo.computeVertexNormals();
    g.add(M(geo, new THREE.MeshStandardMaterial({ map: lace, roughness: 0.95, transparent: true, opacity: 0.92, side: THREE.DoubleSide }), { at: [WIN.x + s * (WIN.w / 2 + 0.3), (WIN.h + 0.1) / 2, ZB + 0.1], cast: false }));
  }
  // the balcony outside: slab, rail, pots of geraniums
  const out = new THREE.Group();
  out.position.set(WIN.x, -0.02, ZB - WT);
  g.add(out);
  out.add(M(rbox(2.6, 0.14, 1.0, 0.02), matte('#e8dcc2', 0.8), { at: [0, -0.07, -0.5] }));
  const im = iron(0.45);
  out.add(M(cyl(0.025, 2.6, 8), im, { at: [0, 1.0, -0.98], rot: [0, 0, Math.PI / 2] }));
  for (let k = 0; k < 22; k++) out.add(M(cyl(0.012, 0.95, 6), im, { at: [-1.25 + k * 0.12, 0.5, -0.98] }));
  for (const x of [-0.9, 0.85]) { const pot = planter('round', 7 + x * 3); pot.scale.setScalar(0.7); at(pot, x, 0, -0.65); out.add(pot); }
  const sky = arlesSkyline({ seed: 8, n: 14, span: 70, z: -24 });
  sky.position.set(WIN.x, -7, ZB);
  g.add(sky);
  // the street level below the balcony: a band of roofs and plane-tree tops
  for (let i = 0; i < 8; i++) g.add(M(new THREE.IcosahedronGeometry(1.6, 1), new THREE.MeshStandardMaterial({ color: ['#6f9a48', '#86ad52'][i % 2], roughness: 0.95, flatShading: true }), { at: [WIN.x - 9 + i * 2.6, -2.2, ZB - 9 - (i % 3)], cast: false }));

  // ---- left: the armchair, the side table with the photographs, the sideboard, pictures ----
  const ARM = { x: -0.75, z: -1.1, yaw: 0.3 }; // in front of the balcony doors, so one push takes in calendar, Arles and her
  g.add(at(armchair({ fabric: '#9a5a6a', seat: 0.45 }), ARM.x, 0, ARM.z, ARM.yaw));
  const st = F.smallTable({ w: 0.6, d: 0.45, h: 0.72, base: F.WALNUT }); // (level with the armrest, so her hand goes over it)
  at(st, -1.5, 0, -0.8, 0.3); // (at her right hand, within reach of the armchair: she picks a photograph from it)
  g.add(st);
  const PH = [];
  [['man', -1.67, -0.75, 0.5], ['woman', -1.47, -0.93, 0.42], ['man', -1.3, -0.71, 0.25]].forEach(([who, x, z, ry], i) => {
    const p = photoFrame(who, { seed: i });
    at(p, x, 0.72, z, ry);
    g.add(p);
    PH.push(p);
  });
  // a table lamp with a pleated shade
  const tl = G(M(lathe([[0, 0], [0.07, 0], [0.05, 0.04], [0.03, 0.3], [0, 0.3]], 16), paint('#3f7a6a')), M(lathe([[0.17, 0.28], [0.1, 0.5], [0.0, 0.5]], 18), new THREE.MeshStandardMaterial({ color: '#f2e4c4', roughness: 0.9, emissive: new THREE.Color('#f2c88a'), emissiveIntensity: 0.35, side: THREE.DoubleSide })));
  at(tl, -1.65, 0.72, -0.97);
  g.add(tl);
  const sb = sideboard({ w: 1.6, h: 0.95, d: 0.48 });
  at(sb, -2.25, 0, ZB + 0.26);
  g.add(sb);
  const vase = G(M(lathe([[0, 0], [0.06, 0], [0.08, 0.1], [0.04, 0.22], [0.05, 0.26], [0, 0.26]], 16), paint('#2f5f9e', { roughness: 0.2 })));
  for (let i = 0; i < 9; i++) vase.add(M(cyl(0.012, 0.32, 5), matte('#8a6ac4', 0.8), { at: [(i % 3 - 1) * 0.03, 0.4, (Math.floor(i / 3) - 1) * 0.03], rot: [(i % 3 - 1) * 0.2, 0, (Math.floor(i / 3) - 1) * 0.2] }));
  at(vase, -2.75, 0.97, ZB + 0.28);
  g.add(vase, at(F.radio(), -1.85, 0.97, ZB + 0.3, 0.1));
  const clock = F.wallClock(0.22);
  clock.position.set(-2.2, 2.3, ZB);
  g.add(clock);
  g.add(at(F.framed(0.7, 0.5, PICS.village, { gilt: true }), -1.2, 1.85, ZB));
  const onLeft = (o, y, z) => { o.position.set(X0, y, z); o.rotation.y = Math.PI / 2; g.add(o); };
  onLeft(F.framed(0.46, 0.58, PICS.wedding, { seed: 2 }), 1.75, -1.2);
  onLeft(F.framed(0.6, 0.46, PICS.flowers, { seed: 3 }), 1.8, 0.4);
  // a mirror over the sideboard's end
  g.add(at(G(M(rbox(0.62, 0.86, 0.04, 0.02), brass(0.3)), M(new THREE.PlaneGeometry(0.52, 0.76), new THREE.MeshStandardMaterial({ color: '#b8c6cc', metalness: 1, roughness: 0.08 }), { at: [0, 0, 0.022], cast: false })), -3.37, 1.7, 1.6, Math.PI / 2));
  g.add(at(F.rug(2.4, 1.7, { seed: 6, field: '#2f5f9e', border: '#a3322e', cream: '#efe0bc' }), -1.3, 0, -0.5, 0.1));

  // ---- right: the table laid for one, the calendar, a dresser of plates, the pendant ----
  const TB = { x: 1.55, z: -0.95, h: 0.75 };
  g.add(at(clothTable({ w: 1.25, d: 0.82, h: TB.h, color: '#c98f2a' }), TB.x, 0, TB.z));
  g.add(at(rushChair(), TB.x, 0, TB.z - 0.62, 0), at(rushChair(), TB.x - 0.95, 0, TB.z + 0.05, Math.PI / 2 + 0.15), at(rushChair(), TB.x + 0.95, 0, TB.z, -Math.PI / 2 - 0.1));
  g.add(at(placeSetting(), TB.x, TB.h + 0.016, TB.z - 0.22));
  const bread = G(M(new THREE.CapsuleGeometry(0.05, 0.22, 4, 10), matte('#d9a35a', 0.7), { rot: [0, 0, Math.PI / 2] }));
  g.add(at(bread, TB.x - 0.4, TB.h + 0.06, TB.z + 0.18, 0.4));
  const jug = G(M(lathe([[0, 0], [0.06, 0], [0.075, 0.08], [0.05, 0.18], [0.06, 0.22], [0, 0.22]], 16), paint('#e0a832', { roughness: 0.25 })));
  g.add(at(jug, TB.x + 0.45, TB.h + 0.016, TB.z + 0.2));
  const ck = cake({ text: '109', candles: 9, color: '#f4e6d0', icing: '#e88aa0' });
  at(ck, TB.x - 0.05, TB.h + 0.016, TB.z + 0.12);
  g.add(ck);
  const ASH = [TB.x + 0.36, TB.h + 0.016, TB.z - 0.2];
  const tray = ashtray();
  at(tray, ...ASH);
  g.add(tray);
  const cig = cigarette();
  g.add(cig);
  const CIG_REST = [ASH[0] + 0.03, ASH[1] + 0.03, ASH[2]];
  cig.position.set(...CIG_REST);
  cig.rotation.set(0, 0, Math.PI / 2);
  // the calendars on the back wall: 1965 in flight 2, 1984 in flight 5 (swapped at the join)
  const cal65 = wallCalendar(1965, 'MARS'), cal84 = wallCalendar(1984, 'FÉVRIER', { day: 21 });
  for (const c of [cal65, cal84]) { c.position.set(1.55, 1.75, ZB + 0.01); g.add(c); }
  // a Provencal dresser of plates on the right wall
  const dr = new THREE.Group();
  dr.position.set(X1 - 0.24, 0, 0.9);
  dr.rotation.y = -Math.PI / 2;
  g.add(dr);
  const dw = F.wood(F.OAK, 311);
  dr.add(M(rbox(1.4, 0.9, 0.46, 0.02), dw, { at: [0, 0.45, 0] }), M(rbox(1.46, 0.04, 0.5, 0.01), dw, { at: [0, 0.92, 0] }));
  dr.add(M(rbox(1.4, 1.1, 0.06, 0.01), dw, { at: [0, 1.5, -0.2] }));
  for (const y of [1.2, 1.55, 1.9]) dr.add(M(rbox(1.36, 0.03, 0.2, 0.008), dw, { at: [0, y, -0.1] }));
  const q = rng(17), plateCols = ['#2f5f9e', '#e0a832', '#3f7a6a', '#c4572e', '#f4efe2'];
  for (const y of [1.2, 1.55, 1.9]) for (let k = 0; k < 5; k++) dr.add(M(cyl(0.12, 0.015, 24), paint(plateCols[Math.floor(q() * 5)], { roughness: 0.2 }), { at: [-0.52 + k * 0.26, y + 0.13, -0.13], rot: [Math.PI / 2 - 0.25, 0, 0] }));
  for (const s of [-1, 1]) dr.add(M(rbox(0.6, 0.7, 0.02, 0.01), F.wood(F.OAK, 312), { at: [s * 0.35, 0.45, 0.235] }), at(F.pull(0.08), s * 0.1, 0.55, 0.25));
  const pend = F.pendant({ drop: 0.95 });
  pend.position.set(TB.x, H, TB.z);
  g.add(pend);
  g.add(at(planter('round', 9), WIN.x + 1.15, 0, ZB + 0.35));

  // ---- lamps that light (no shadows of their own; the sun through the doors is the only shadow caster) ----
  const pl = new THREE.PointLight('#ffdcae', 4.5, 9, 2);
  pl.position.set(TB.x, H - 1.05, TB.z + 0.3);
  const fl = new THREE.PointLight('#ffe8c8', 1.8, 9, 2);
  fl.position.set(-0.8, 2.4, 2.4);
  const ll = new THREE.PointLight('#ffd9a0', 1.2, 3, 2);
  ll.position.set(-1.65, 1.15, -0.97);
  g.add(pl, fl, ll);

  // ---- the people ----
  const cast = makeCast(g);
  // flight 2: Calment (90) in the armchair; she picks up a photograph on "no family left"
  const c65 = cast.add('c65', makeStickman(CALMENT[90]), { at: [ARM.x, 0, ARM.z + 0.05], yaw: ARM.yaw, face: 'calm' });
  c65.at(-10).sit({ seat: 0.47, lean: 0.06, blend: 0 });
  c65.at(CUT.s2).lookAt([0.4, 1.6, -3.5], { dur: W.jeanne - CUT.s2 - 0.1 });
  c65.at(W.jeanne - 0.15).lookAt([0.6, 1.3, 4.0], { dur: 0.8 });
  const PHOTO = PH[2]; // (the nearest frame: on her right, so the right hand)
  const PH_GRIP = { pos: [0, -0.02, 0.04], rot: [0.2, 0.5, 0] };
  c65.at(W.noFamily - 0.55).pickUp(PHOTO, { hand: 'R', grip: PH_GRIP, dur: 0.4, carry: [0.25, -0.18, 0.62] });
  c65.at(W.noFamily - 0.1).lookAt(PHOTO, { dur: 2 }).face('sad');
  // flight 5: Calment (109) at the table: blows out the candles, then after the meal lights up
  const c84 = cast.add('c84', makeStickman(CALMENT[109]), { at: [TB.x, 0, TB.z - 0.66], yaw: 0, face: 'happy' });
  c84.at(-10).sit({ seat: 0.48, lean: 0.08, blend: 0 });
  const BLOW = W.nine + 0.12;
  c84.at(CUT.s5).lookAt([TB.x + 0.3, 1.4, 3.5], { dur: BLOW - CUT.s5 - 0.5 });
  c84.at(BLOW - 0.35).lookAt(() => [TB.x - 0.05, TB.h + 0.3, TB.z + 0.12], { dur: 0.8 }).face('whistle', 0.6);
  c84.at(BLOW + 0.5).face('happy').lookAt([TB.x - 0.2, 1.3, 3.8], { dur: 1.6 });
  const T_PICK = W.smoked - 0.1, T_MOUTH = W.cigarette + 0.05, T_DOWN = W.h117 + 0.35;
  const CIG_GRIP = { pos: [0, 0.01, 0.03], rot: [1.2, 0, 0.4] };
  c84.at(T_PICK).pickUp(cig, { hand: 'L', grip: CIG_GRIP, dur: 0.35, carry: [0.3, -0.2, 0.55] });
  const MOUTH = [TB.x + 0.05, 1.03, TB.z - 0.38];
  c84.at(T_MOUTH).reach(MOUTH, { hand: 'L', hold: 0.6, grip: true });
  c84.at(T_MOUTH + 0.95).face('calm').lookAt([TB.x + 0.6, 1.4, 3.2], { dur: 2.4 });
  c84.at(T_DOWN).putDown(cig, CIG_REST, { hand: 'L', dur: 0.4, rot: [0, 0, Math.PI / 2] });
  cast.attach(cig, -10, null, { place: CIG_REST, stage: g, rot: [0, 0, Math.PI / 2] });

  // ---- effects: candle wisps when blown out, a puff of smoke, a thin wisp from the ashtray, glints ----
  const wisps = ck.userData.tips.map(([x, y, z], i) => smoke({ at: [x + ck.position.x, y + ck.position.y + 0.02, z + ck.position.z], rate: 6, life: 1.4, rise: 0.35, drift: [0.03, 0.02], size: [0.02, 0.12], color: '#e9e6ea', opacity: 0.45, from: BLOW, to: BLOW + 0.9, seed: 40 + i, soft: true }));
  const puff = smoke({ at: [MOUTH[0], MOUTH[1] + 0.02, MOUTH[2] + 0.12], rate: 9, life: 1.6, rise: 0.25, drift: [0.12, 0.08], size: [0.05, 0.34], color: '#e6e4ea', opacity: 0.3, from: T_MOUTH + 0.62, to: T_MOUTH + 1.0, seed: 51, soft: true });
  const tray1 = smoke({ at: [CIG_REST[0] + 0.035, CIG_REST[1] + 0.005, CIG_REST[2]], rate: 4, life: 2.2, rise: 0.22, drift: [0.02, 0.01], size: [0.012, 0.09], color: '#e6e4ea', opacity: 0.3, to: T_PICK, seed: 52, soft: true });
  const tray2 = smoke({ at: [CIG_REST[0] + 0.035, CIG_REST[1] + 0.005, CIG_REST[2]], rate: 4, life: 2.2, rise: 0.22, drift: [0.02, 0.01], size: [0.012, 0.09], color: '#e6e4ea', opacity: 0.3, from: T_DOWN + 0.4, seed: 53, soft: true });
  const all = [...wisps, puff, tray1, tray2];
  for (const s of all) g.add(s.g);
  const stars = glint([{ at: [-1.72, 0.86, -0.66], size: 0.18, t0: W.jeanne + 0.3 }, { at: [ASH[0] - 0.05, ASH[1] + 0.03, ASH[2] + 0.04], size: 0.15, t0: W.meals }]);
  g.add(stars.g);
  timed.push((t) => { for (const s of all) s.update(t); stars.update(t); });

  // ---- time ----
  function update(t) {
    const f2 = between(t, CUT.s2, CUT.s3), f5 = between(t, CUT.s5, CUT.s6);
    cal65.visible = !f5; cal84.visible = f5;
    ck.visible = f5;
    tray.visible = cig.visible = f5;
    const out = t >= BLOW;
    ck.userData.flames.forEach((fm, i) => { const k = out ? Math.max(0, 1 - (t - BLOW - i * 0.015) / 0.08) : 1 + 0.12 * Math.sin(t * 23 + i * 1.7); fm.scale.set(k, 1.9 * k, k); fm.visible = k > 0.02; });
    c65.actor.g.visible = f2; c84.actor.g.visible = f5;
    const mins = 10 * 60 + 20 + t / 60, hands = clock.userData.hands;
    hands.s.rotation.z = -((t % 60) / 60) * TAU; hands.m.rotation.z = -((mins % 60) / 60) * TAU; hands.h.rotation.z = -((mins / 60) / 12) * TAU;
    for (const f of timed) f(t);
    cast.update(t);
  }
  update(0);

  const shots = [
    // ONE flight, a push straight at the back wall: the 1965 calendar (right), Arles through the balcony doors (middle) and
    // her in the armchair in front of them (left) are all in the opening wide; the push lands on her and the photographs
    { name: 'flat: 1965, Arles, Jeanne Calment had no family left', from: CUT.s2, to: CUT.s3, in: 'whip', dir: -1, mood: FLAT_MOOD, pace: 'push', shadow: 7, hazeD: 0.012, band: 0.05,
      T: [CUT.s2, W.y1965 + 0.1, W.arles + 0.25, W.jeanne + 0.15, W.family, CUT.s3],
      pos: [[0.15, 1.75, 5.4], [0.1, 1.7, 4.9], [-0.05, 1.6, 4.3], [-0.2, 1.45, 3.7], [-0.4, 1.3, 3.0], [-0.5, 1.25, 2.8]],
      look: [[0.35, 1.7, -2.8], [0.25, 1.6, -2.6], [-0.1, 1.35, -2.0], [-0.55, 1.1, -1.3], [-0.75, 0.95, -1.1], [-0.8, 0.95, -1.1]],
      fov: [46, 44, 40, 38, 34, 34], focus: [8.0, 7.4, 6.2, 4.8, 3.9, 3.7], K: [30, 30, 32, 40, 46, 48] },
    // ONE flight, a push along the table's axis: the cake in front, she behind it; the push lands on the candles, then on her
    // face and the cigarette (the table laid for one is in the wide opening)
    { name: 'flat: 109, still on her own; a cigarette after meals', from: CUT.s5, to: CUT.s6, in: 'cut', mood: FLAT_MOOD_84, pace: 'push', shadow: 7, hazeD: 0.012, band: 0.05,
      T: [CUT.s5, W.nine, W.living + 0.1, W.own + 0.3, W.cigarette, W.h117, CUT.s6],
      pos: [[1.6, 1.55, 3.6], [1.6, 1.5, 3.1], [1.62, 1.5, 2.85], [1.64, 1.48, 2.7], [1.68, 1.42, 2.5], [1.72, 1.4, 2.35], [1.74, 1.4, 2.3]],
      look: [[1.55, 1.05, -1.0], [1.55, 1.0, -1.0], [1.55, 1.1, -1.1], [1.55, 1.15, -1.2], [1.6, 1.2, -1.4], [1.62, 1.2, -1.5], [1.62, 1.2, -1.5]],
      fov: [40, 38, 36, 34, 32, 31, 31], focus: [4.6, 4.1, 3.95, 3.9, 3.9, 3.85, 3.8], K: [50, 50, 50, 50, 52, 54, 54] },
  ];
  const labels = [
    ['1965', { at: [1.55, 2.45, ZB + 0.3], from: W.y1965, to: W.arles + 0.2, size: 0.06, rim: '#f6c35a' }],
    ['ARLES, FRANCE', { at: [0.3, 3.4, -9], from: W.arles, to: W.jeanne - 0.05, size: 0.05 }],
    ['JEANNE CALMENT', { at: [ARM.x - 0.1, 1.75, ARM.z + 0.1], from: W.jeanne, to: W.noFamily - 0.1, size: 0.048 }],
    ['109', { at: [TB.x - 0.55, 1.6, TB.z + 0.12], from: W.hundred109, to: W.living, size: 0.07, rim: '#f6c35a' }],
    ['ON HER OWN', { at: [TB.x - 0.45, 1.45, TB.z + 0.05], from: W.living + 0.1, to: W.smoked - 0.1, size: 0.048 }],
    ['UNTIL 117', { at: [TB.x - 0.25, 1.65, TB.z - 0.6], from: W.h117, to: CUT.s6 - 0.02, size: 0.058, rim: '#f6c35a' }],
  ];
  return { g, cast, shots, labels, update, events: () => cast.events() };
}
