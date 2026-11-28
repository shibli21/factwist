// 015 place: THE STORM ROOM, September 1978. One visit (s7, 35.60-43.72), one flight:
//   "Then, in September, Hurricane Ella moved up the coast, with the repairs unfinished." The calendar, then the big
//   wall map of the coast: a hurricane marker creeps north toward Cape Hatteras and New York; the board of joints
//   welded is half full
//   "A plan was ready to empty the tower and the streets around it." The table map of the blocks round the tower: a red
//   ring round the toy tower, then round the streets too; the little figures move out
//   "But the storm turned out to sea." The marker swings east, away from the coast; the men at the table cheer
// Local space: floor y = 0, back wall z = -3.2, the map on the left wall (x = -3.8, facing +x), open toward +z.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, metal, glow, glass, canvasTex, brass } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, lathe, rng, scatter } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast, back } from '@kit/actor';
import { makeTower } from '../tower.js';
import { shell } from '../room.js';
import { textTex } from '../props.js';
import { LEM } from './office.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;

const STORM_ROOM = {
  ...MOOD.OVERCAST, sunDir: dir(16, 52), sun: '#eef2fa', sunI: 2.2,
  top: '#7a8496', hor: '#c2c4cc', gnd: '#4a4c54', glow: 0.4, disc: 0, envI: 1.0,
  haze: '#a8acb6', hazeD: 0.012, charTint: '#f4f6ff', charShadow: [0.74, 0.76, 0.84], bloom: 0.55, exposure: 0.64, sat: 1.1,
};
// the wall map hangs on the BACK wall, above the table with the plan, so one push toward the wall passes both (ricks-camera)
const MAP = { x: -0.2, z: -3.17, y: 2.0, w: 2.64, h: 1.6 };
const uvAt = (u, v) => [MAP.x - MAP.w / 2 + u * MAP.w, MAP.y - MAP.h / 2 + v * MAP.h, MAP.z + 0.04];
// the storm's track on the map (u east, v north), keyed on the words
const TRACK = [[W.september - 0.2, 0.6, 0.12], [W.coast, 0.64, 0.38], [W.unfinished, 0.63, 0.47], [W.plan + 0.6, 0.65, 0.53], [W.turned - 0.1, 0.66, 0.56], [W.sea + 0.1, 0.84, 0.64], [CUT.s8, 0.88, 0.66]];
function stormUV(t) {
  if (t <= TRACK[0][0]) return [TRACK[0][1], TRACK[0][2]];
  for (let i = 0; i < TRACK.length - 1; i++) {
    const [a, u0, v0] = TRACK[i], [b, u1, v1] = TRACK[i + 1];
    if (t <= b) { const k = ease(seg(t, a, b)); return [lerp(u0, u1, k), lerp(v0, v1, k)]; }
  }
  const L = TRACK[TRACK.length - 1];
  return [L[1], L[2]];
}
export const stormAt = (t) => uvAt(...stormUV(t));
const TABLE = { x: 0.35, z: -1.9, w: 2.0, d: 1.3, h: 0.86 };

function coastTex() {
  return canvasTex(1024, 620, (c, w, h) => {
    const X = (u) => u * w, Y = (v) => h - v * h;
    c.fillStyle = '#5a8cbc'; c.fillRect(0, 0, w, h);
    // the coast, land to the west
    const coast = [[0.3, 0.0], [0.33, 0.06], [0.36, 0.2], [0.37, 0.3], [0.42, 0.38], [0.5, 0.45], [0.54, 0.49], [0.5, 0.52], [0.52, 0.58], [0.55, 0.64], [0.57, 0.68], [0.64, 0.69], [0.62, 0.71], [0.66, 0.76], [0.7, 0.78], [0.68, 0.83], [0.74, 0.9], [0.8, 0.96], [0.84, 1.0]];
    c.fillStyle = '#d9cfa8';
    c.beginPath(); c.moveTo(0, h); coast.forEach(([u, v]) => c.lineTo(X(u), Y(v))); c.lineTo(0, 0); c.closePath(); c.fill();
    c.strokeStyle = '#3a4a5e'; c.lineWidth = 5; c.beginPath(); coast.forEach(([u, v], i) => (i ? c.lineTo(X(u), Y(v)) : c.moveTo(X(u), Y(v)))); c.stroke();
    // state lines, a grid of latitude and longitude
    c.strokeStyle = 'rgba(120,100,70,0.45)'; c.lineWidth = 2; c.setLineDash([8, 8]);
    for (const [a, b] of [[[0.05, 0.3], [0.38, 0.32]], [[0.05, 0.42], [0.46, 0.42]], [[0.1, 0.55], [0.5, 0.55]], [[0.1, 0.66], [0.55, 0.67]], [[0.3, 0.74], [0.65, 0.76]]]) { c.beginPath(); c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(b[0]), Y(b[1])); c.stroke(); }
    c.setLineDash([]);
    c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 1.5;
    for (let u = 0.1; u < 1; u += 0.1) { c.beginPath(); c.moveTo(X(u), 0); c.lineTo(X(u), h); c.stroke(); }
    for (let v = 0.1; v < 1; v += 0.1) { c.beginPath(); c.moveTo(0, Y(v)); c.lineTo(w, Y(v)); c.stroke(); }
    // cities
    c.font = '800 30px Poppins, "Arial Black", sans-serif'; c.textBaseline = 'middle';
    for (const [n, u, v, col] of [['NEW YORK', 0.565, 0.685, '#b3262a'], ['CAPE HATTERAS', 0.53, 0.49, '#2a2430'], ['BOSTON', 0.68, 0.79, '#2a2430'], ['MIAMI', 0.355, 0.08, '#2a2430']]) {
      c.fillStyle = col; c.beginPath(); c.arc(X(u), Y(v), n === 'NEW YORK' ? 13 : 9, 0, 6.283); c.fill();
      c.textAlign = 'right'; c.fillText(n, X(u) - 18, Y(v));
    }
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.textAlign = 'center'; c.font = '800 34px Poppins, sans-serif';
    c.fillText('ATLANTIC OCEAN', X(0.8), Y(0.3));
    c.fillStyle = '#2a2430'; c.font = '800 40px Poppins, sans-serif'; c.textAlign = 'left';
    c.fillText('EAST COAST  1978', 24, 44);
  });
}
function planTex() {
  return canvasTex(1024, 640, (c, w, h) => {
    c.fillStyle = '#e9e2cc'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#b9b3a6';
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) c.fillRect(20 + i * 112, 20 + j * 104, 92, 84);
    c.fillStyle = '#7fa868'; c.fillRect(20 + 6 * 112, 20 + 4 * 104, 92, 84);
    c.fillStyle = '#2a2430'; c.font = '800 22px Poppins, sans-serif';
    c.fillText('LEXINGTON AV', 520, 330); c.fillText('E 53 ST', 140, 418); c.fillText('E 54 ST', 140, 314);
    c.fillStyle = '#2a2430'; c.font = '800 34px Poppins, sans-serif'; c.fillText('PLAN', 30, h - 26);
  });
}
function boardTex() {
  return canvasTex(512, 640, (c, w, h) => {
    c.fillStyle = '#f3eedf'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.font = '800 44px Poppins, sans-serif'; c.textAlign = 'center';
    c.fillText('JOINTS', w / 2, 70); c.fillText('WELDED', w / 2, 120);
    const cols = 8, rows = 9;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const done = j * cols + i < 38;
      c.fillStyle = done ? '#2f8a4c' : '#d9d2c2';
      c.fillRect(40 + i * 56, 160 + j * 50, 44, 38);
      if (done) { c.strokeStyle = '#f3eedf'; c.lineWidth = 6; c.beginPath(); c.moveTo(50 + i * 56, 180 + j * 50); c.lineTo(60 + i * 56, 190 + j * 50); c.lineTo(76 + i * 56, 168 + j * 50); c.stroke(); }
    }
  });
}

export function buildWeather() {
  const g = new THREE.Group(), timed = [];
  const lino = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#9aa59a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9cfc4'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(i * 64, j * 64, 64, 64); });
  const { g: room } = shell({ x0: -3.8, x1: 3.8, zb: -3.2, zf: 6, h: 3.1, wall: '#a9b2ac', floor: mapped(lino, 0.35), seed: 2 });
  room.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  g.add(room);

  // ---- the wall map, its frame and the storm marker ----
  const map = M(new THREE.PlaneGeometry(MAP.w, MAP.h), (() => { const tx = coastTex(); return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.35 }); })(), { at: [MAP.x, MAP.y, MAP.z + 0.02], cast: false });
  g.add(map);
  g.add(M(rbox(MAP.w + 0.12, MAP.h + 0.12, 0.06, 0.02), F.wood('#5c3722', 5), { at: [MAP.x, MAP.y, MAP.z - 0.02] }));
  // the forecast line from the storm toward New York, drawn on the map (dashes)
  const dashes = [];
  for (let k = 0; k < 10; k++) { const a = uvAt(lerp(0.64, 0.575, k / 10), lerp(0.38, 0.67, k / 10)); dashes.push(a); }
  g.add(scatter(new THREE.BoxGeometry(0.012, 0.06, 0.035), glow('#ff6a4a', 1.3), dashes.length, (i, d) => { d.position.set(...dashes[i]); }, { cast: false }));
  // the marker: a glossy red disc with three spiral arms, turning
  const marker = new THREE.Group();
  const red = paint('#d23b32', { roughness: 0.2 });
  marker.add(M(cyl(0.11, 0.04, 24), red, { rot: [0, 0, Math.PI / 2] }));
  for (let k = 0; k < 3; k++) {
    const arm = M(new THREE.TorusGeometry(0.17, 0.028, 8, 20, 2.2), red);
    arm.rotation.set(0, Math.PI / 2, (k * Math.PI * 2) / 3);
    marker.add(arm);
  }
  marker.add(M(cyl(0.04, 0.06, 12), paint('#f4efe2'), { rot: [0, 0, Math.PI / 2] }));
  marker.rotation.order = 'YXZ'; marker.rotation.y = -Math.PI / 2; // its axis points out of the back wall
  g.add(marker);
  timed.push((t) => { const p = stormAt(t); marker.position.set(p[0], p[1], p[2] + 0.03); marker.rotation.x = -t * 2.2; });
  // the calendar, the board of welded joints, a sign, the clock
  const cal = F.card(canvasTex(320, 420, (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#b3262a'; c.fillRect(0, 0, w, 130); c.fillStyle = '#f6efdc'; c.font = '800 46px Poppins, sans-serif'; c.textAlign = 'center'; c.fillText('SEPTEMBER', w / 2, 70); c.font = '800 34px Poppins, sans-serif'; c.fillText('1978', w / 2, 112); c.fillStyle = '#3b3542'; for (let k = 0; k < 30; k++) c.fillRect(24 + (k % 7) * 40, 150 + Math.floor(k / 7) * 52, 30, 36); c.strokeStyle = '#b3262a'; c.lineWidth = 6; c.beginPath(); c.arc(24 + 5 * 40 + 15, 150 + 18, 26, 0, 6.28); c.stroke(); }), 0.62, 0.82);
  cal.position.set(-3.78, 1.9, 1.3); cal.rotation.y = Math.PI / 2;
  g.add(cal);
  const board = F.card(boardTex(), 0.9, 1.12);
  at(board, 2.55, 1.75, -3.18);
  g.add(board, M(rbox(0.98, 1.2, 0.04, 0.02), F.wood('#5c3722', 6), { at: [2.55, 1.75, -3.2] }));
  const sign = M(new THREE.PlaneGeometry(1.8, 0.36), new THREE.MeshStandardMaterial({ map: textTex(['STORM WATCH'], { w: 1024, h: 200, bg: '#2a2a33', fg: '#f2d79a', border: '#f2b24a' }), roughness: 0.4 }), { at: [-3.78, 2.7, -0.8], rot: [0, Math.PI / 2, 0], cast: false });
  g.add(sign);
  g.add(at(F.wallClock(0.22), 3.0, 2.5, -3.18));
  const cork = new THREE.Group(), cr = rng(12);
  cork.add(M(rbox(1.3, 0.9, 0.04, 0.02), matte('#b98a55', 0.9)), M(rbox(1.38, 0.98, 0.03, 0.02), F.wood('#5c3722', 8), { at: [0, 0, -0.01] }));
  for (let i = 0; i < 7; i++) { const sh = F.card(F.typedTex({ seed: 80 + i, lines: 6 }), 0.24, 0.3); sh.position.set(-0.48 + (i % 4) * 0.32, 0.17 - Math.floor(i / 4) * 0.38, 0.025); sh.rotation.z = (cr() - 0.5) * 0.15; cork.add(sh, at(F.pin(['#b3262a', '#2f6fb0', '#f0b83a'][i % 3]), sh.position.x, sh.position.y + 0.12, 0.03)); }
  at(cork, -3.77, 1.7, 0.1, Math.PI / 2);
  g.add(cork);
  const shelf = new THREE.Group();
  shelf.add(M(rbox(1.4, 0.04, 0.3, 0.01), F.wood('#8a5a34', 9), { at: [0, 0.9, 0] }), M(rbox(1.4, 0.04, 0.3, 0.01), F.wood('#8a5a34', 9), { at: [0, 0.45, 0] }));
  for (const sx of [-0.68, 0.68]) shelf.add(M(rbox(0.04, 0.95, 0.3, 0.01), F.wood('#8a5a34', 9), { at: [sx, 0.47, 0] }));
  for (let i = 0; i < 9; i++) shelf.add(M(rbox(0.1, 0.32, 0.26, 0.01), paint(['#2f6fb0', '#c44140', '#2f8a4c', '#f0b83a'][i % 4], { roughness: 0.4 }), { at: [-0.55 + i * 0.13, 0.63, 0], rot: [0, 0, i === 8 ? 0.3 : 0] }));
  shelf.add(at(F.radio(), -0.3, 0.92, 0, 0.1), at(F.cup('#2f8a4c'), 0.4, 0.92, 0));
  at(shelf, -3.62, 0, -1.9, Math.PI / 2);
  g.add(shelf);
  // a barometer
  const baro = G(M(cyl(0.2, 0.06, 28), F.wood('#5c3722', 7), { rot: [Math.PI / 2, 0, 0] }), M(new THREE.CircleGeometry(0.16, 28), matte('#f4efe2', 0.6), { at: [0, 0, 0.032], cast: false }), M(rbox(0.012, 0.13, 0.01, 0.003), paint('#b3262a'), { at: [0.03, 0.04, 0.04], rot: [0, 0, -0.6] }));
  at(baro, -3.75, 1.9, -2.5, Math.PI / 2);
  g.add(baro);
  // a teleprinter chattering out paper, a television with the storm on it, a radio, cabinets
  const tele = new THREE.Group();
  tele.add(M(rbox(0.7, 0.8, 0.55, 0.04), paint('#8a9a8a', { roughness: 0.4 }), { at: [0, 0.4, 0] }), M(rbox(0.66, 0.25, 0.5, 0.05), paint('#9aaa9a', { roughness: 0.35 }), { at: [0, 0.92, -0.02] }));
  const ribbon = M(new THREE.PlaneGeometry(0.4, 1.0), new THREE.MeshStandardMaterial({ map: F.typedTex({ seed: 70, lines: 20, paper: '#f6f1e2' }), roughness: 0.8, side: THREE.DoubleSide }), { at: [0, 1.3, 0.05], cast: false });
  tele.add(ribbon);
  at(tele, 3.1, 0, -2.4, -0.5);
  g.add(tele);
  timed.push((t) => { ribbon.position.y = 1.3 + 0.02 * Math.sin(t * 30); });
  const tv = new THREE.Group();
  tv.add(M(rbox(0.9, 0.7, 0.55, 0.06), paint('#5a4a3a', { roughness: 0.4 }), { at: [0, 1.15, 0] }));
  const screen = M(new THREE.PlaneGeometry(0.62, 0.46), new THREE.MeshBasicMaterial({ map: canvasTex(256, 192, (c, w, h) => { c.fillStyle = '#2f5a8a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f4efe2'; c.lineWidth = 8; c.beginPath(); for (let a = 0; a < 12; a += 0.2) c.lineTo(w / 2 + Math.cos(a) * a * 7, h / 2 + Math.sin(a) * a * 7); c.stroke(); c.fillStyle = '#f4efe2'; c.font = '800 26px Poppins, sans-serif'; c.fillText('ELLA', 12, 30); }) }), { at: [-0.06, 1.15, 0.28], cast: false });
  tv.add(screen);
  for (const s of [-1, 1]) tv.add(M(cyl(0.02, 0.8, 6), steel(0.3), { at: [s * 0.35, 0.4, 0] }));
  at(tv, 2.7, 0, 0.6, -1.1);
  g.add(tv);
  for (let i = 0; i < 3; i++) g.add(at(F.filingCabinet({ seed: 20 + i, color: '#6a7a8a' }), 3.48, 0, -1.4 + i * 0.6, -Math.PI / 2));
  g.add(at(F.coatStand({ coat: '#3a4a5a', scarf: '#c9a24a' }), -3.3, 0, 2.2));

  // ---- the table with the plan ----
  g.add(at(F.desk({ w: TABLE.w, d: TABLE.d, h: TABLE.h, leather: '#3a4a3c' }), TABLE.x, 0, TABLE.z));
  const plan = M(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshStandardMaterial({ map: planTex(), roughness: 0.75 }), { at: [TABLE.x, TABLE.h + 0.004, TABLE.z + 0.05], rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(plan);
  const PT = [TABLE.x + 0.05, TABLE.h + 0.005, TABLE.z + 0.05]; // the tower on the plan
  const toy = makeTower({ detail: false, church: true });
  toy.scale.setScalar(0.0016);
  toy.position.set(...PT);
  g.add(toy);
  const ringMat = glow('#ff4a3a', 1.6);
  const ring = M(new THREE.TorusGeometry(1, 0.012, 6, 64), ringMat, { rot: [Math.PI / 2, 0, 0], cast: false });
  ring.position.set(PT[0], PT[1] + 0.006, PT[2]);
  g.add(ring);
  // little figures (pegs) in the blocks round the tower that slide out of the ring on "empty"
  const pr = rng(4), pegs = [];
  for (let i = 0; i < 26; i++) {
    const a = pr() * Math.PI * 2, r0 = 0.06 + pr() * 0.3;
    const p = G(M(cyl(0.014, 0.05, 8), paint(['#2f6fb0', '#f0b83a', '#2f8a4c'][i % 3], { roughness: 0.3 }), { at: [0, 0.025, 0] }), M(new THREE.SphereGeometry(0.016, 8, 6), paint('#f4efe2'), { at: [0, 0.062, 0] }));
    g.add(p);
    pegs.push({ p, a, r0, d: 0.06 + pr() * 0.05 });
  }
  timed.push((t) => {
    const rr = lerp(0.12, 0.42, back(seg(t, W.streets - 0.1, W.streets + 0.35)));
    ring.visible = t >= W.plan;
    ring.scale.setScalar(rr * back(seg(t, W.plan, W.plan + 0.25)) || 0.0001);
    for (const o of pegs) {
      const out = ease(seg(t, W.empty + o.d * 4, W.empty + 0.9 + o.d * 4));
      const r = o.r0 + out * (0.48 - o.r0 + o.d);
      o.p.position.set(PT[0] + Math.cos(o.a) * r * 1.3, PT[1], PT[2] + Math.sin(o.a) * r * 0.75);
    }
  });
  g.add(at(F.telephone(), TABLE.x - 0.8, TABLE.h, TABLE.z - 0.4, 0.4), at(F.cup('#c44140'), TABLE.x + 0.85, TABLE.h, TABLE.z - 0.45), at(F.radio(), TABLE.x + 0.75, TABLE.h, TABLE.z + 0.45, -0.4));
  const chair = F.swivelChair({ seat: 0.5 });
  g.add(at(chair, 1.8, 0, 0.8, 2.4));
  const fill = new THREE.PointLight('#eef2fa', 2.4, 9, 2);
  fill.position.set(0.5, 2.8, 1.8);
  const mapL = new THREE.PointLight('#f4f2ea', 3.0, 6, 2);
  mapL.position.set(0.0, 2.9, -1.4);
  g.add(fill, mapL);

  // ---- people ----
  const cast = makeCast(g);
  const lem = cast.add('lem', makeStickman(LEM), { at: [0.05, 0, -2.95], yaw: 0.25, face: 'worried' });
  const off = cast.add('official', makeStickman({ costume: { kind: 'plain', color: '#e9e4d8', button: '#2f6fb0' }, hair: 'side', hairColor: '#2b2420', moustache: true }), { at: [-0.5, 0, -2.9], yaw: -0.2, face: 'stern' });
  // the two at the table: watching the map, then the plan, then the storm going away
  for (const [r, k] of [[lem, 0], [off, 1]]) {
    r.at(CUT.s7).lookAt(k ? lem : [PT[0], PT[1], PT[2]], { dur: W.hurricane - CUT.s7 });
    r.at(W.hurricane).lookAt((t) => stormAt(t), { dur: W.plan - W.hurricane - 0.3 });
    r.at(W.plan - 0.2).lookAt([PT[0], PT[1], PT[2]], { dur: W.turned - W.plan + 0.1 });
    r.at(W.turned).lookAt((t) => stormAt(t), { dur: 0.7 });
    r.at(W.sea - 0.3).lookAt([0.4, 1.7, 2.2], { dur: 1.2 });
  }
  off.at(W.empty - 0.3).point([PT[0] - 0.25, PT[1] + 0.05, PT[2] + 0.1], { hand: 'L', hold: 1.4 });
  off.at(W.empty - 0.2).says(1.3);
  lem.at(W.unfinished - 0.2).face('worried');
  off.at(W.sea - 0.25).cheer(1.3);
  lem.at(W.sea - 0.2).nod(2).face('happy');

  return {
    g, cast,
    shots: [{
      // ONE flight: the calendar, across to the map as the storm creeps north, down over the plan, back for the turn
      name: 'storm room: Hurricane Ella moved up the coast; a plan to empty the tower; the storm turned out to sea', from: CUT.s7, to: CUT.s8, in: 'whip', pace: 'push', dir: -1,
      mood: STORM_ROOM, shadow: 7, hazeD: 0.012, band: 0.035,
      T: [CUT.s7, W.september + 0.2, W.ella, W.coast + 0.3, W.unfinished + 0.2, W.plan + 0.4, W.empty + 0.3, W.streets + 0.4, W.turned - 0.1, W.sea - 0.3, CUT.s8],
      pos: [[0.4, 1.95, 2.3], [0.4, 1.95, 2.2], [0.4, 1.92, 2.0], [0.4, 1.9, 1.85], [0.4, 1.85, 1.7], [0.4, 1.75, 1.8], [0.4, 1.68, 1.65], [0.4, 1.65, 1.6], [0.4, 1.7, 1.55], [0.4, 1.75, 1.5], [0.4, 1.76, 1.45]],
      look: [[-0.1, 1.8, -3.2], [-0.1, 1.8, -3.2], [0.35, 1.75, -3.2], [0.45, 1.7, -3.2], [0.4, 1.5, -3.0], [0.4, 1.0, -1.9], [0.4, 1.1, -1.9], [0.4, 1.15, -2.0], [0.4, 1.5, -2.9], [0.5, 1.8, -3.2], [0.5, 1.85, -3.2]],
      fov: [50, 50, 50, 50, 50, 48, 46, 46, 46, 46, 46], focus: [5.5, 5.4, 5.2, 5.0, 4.8, 3.8, 3.4, 3.3, 4.0, 4.6, 4.6], K: 45,
    }],
    labels: [
      ['HURRICANE ELLA', { at: (t) => { const p = stormAt(t); return [p[0] + 0.1, p[1] + 0.32, p[2]]; }, from: W.hurricane, to: W.coast + 0.6, icon: 'dot', size: 0.045 }],
      ['REPAIRS UNFINISHED', { at: [1.6, 2.5, -3.0], from: W.unfinished, to: W.plan + 0.2, icon: 'x', rim: '#ff6b5a', size: 0.04 }],
      ['EVACUATION PLAN', { at: [PT[0] + 0.75, PT[1] + 0.4, PT[2]], from: W.plan, to: W.turned - 0.3, size: 0.042 }],
      ['OUT TO SEA', { at: (t) => { const p = stormAt(t); return [p[0] + 0.1, p[1] + 0.3, p[2]]; }, from: W.sea - 0.05, to: CUT.s8 - 0.2, icon: 'tick', size: 0.045 }],
    ],
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
