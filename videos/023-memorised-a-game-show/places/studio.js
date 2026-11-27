// 023 place: the game-show STUDIO (our own invented set). Four visits, one flight each:
//   A  CUT.s1   the hook (May 1984, a flash-forward): the light chases round the board; Larson presses, and it stops on
//               square 4, then 8, again and again; his score climbs
//   B  CUT.s2   1983: the show starts; the light jumps round the board; a contestant presses and wins, presses again
//               and the thief springs out of a lose tile
//   C  CUT.s6   May 1984: Larson walks on; first spin a thief; round two: square 4, square 8, 29 in a row; the tape
//               counter runs past half an hour
//   D  CUT.s10  the last line: Larson at his podium, confetti, the total
// Local space: floor y = 0. The board stands at the front left facing front-right; the three podiums stand on a riser
// at the back right facing it across the stage; the audience sits on bleachers behind the podiums. The camera side
// is +z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, rng } from '@kit/toy/parts.js';
import { dir, sunAt } from '@kit/toy/env.js';
import { glint, sparks } from '@kit/toy/fx.js';
import { makeStickman, makeCast, back } from '@kit/actor';
import { makeBoard, makePodium, makeThief, lightAt, tileXY, podiumPoint, scoreTex, money, studioCamera, canLight, beam, truss, monitor, boardScreenTex, FONT, POD, BOARD_TOP } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

// ---- light: a dark studio with a warm key from the front ----
export const STUDIO = {
  sunDir: dir(18, 42), sun: '#fff0dc', sunI: 2.7,
  top: '#1a2050', hor: '#56427e', gnd: '#141030', glow: 0.4, disc: 0, envI: 1.15,
  haze: '#2a2452', hazeD: 0.011, charTint: '#fff4e6', charShadow: [0.66, 0.62, 0.8],
  bloom: 0.85, exposure: 1.06, sat: 1.12,
};

// ---- measures ----
export const BX = -2.6, BZ = 0, BY = 0.8; // the board: where it stands and which way it faces
export const bp = (x, y, z) => [BX + x * Math.cos(BY) + z * Math.sin(BY), y, BZ - x * Math.sin(BY) + z * Math.cos(BY)];
export const tileAt = (n, dz = 0.12) => { const [x, y] = tileXY(n); return bp(x, y, dz); };
const PY = -1.1, F = [Math.sin(PY), Math.cos(PY)], PERP = [Math.cos(PY), -Math.sin(PY)];
const C = [3.0, -2.8], RISER = 0.24;
export const PODS = [-1, 0, 1].map((k) => [C[0] + k * 1.6 * PERP[0], C[1] + k * 1.6 * PERP[1], PY]);
const behind = (k, d = 0.5) => [PODS[k][0] - F[0] * d, RISER, PODS[k][1] - F[1] * d]; // where a contestant stands
const button = (k) => { const p = podiumPoint(PODS[k], [0, POD.h + 0.12, -0.02]); return [p[0], p[1] + RISER, p[2]]; };
export const LARSON_K = 2; // the front podium
const HOST = [0.0, 0, -2.6], HOST_YAW = 1.05;
const ENTER_C = [PODS[1][0] - F[0] * 1.3 - PERP[0] * 0.3, RISER, PODS[1][1] - F[1] * 1.3 - PERP[1] * 0.3]; // Larson walks on from behind the middle podium

// ---- the stops: when a press stops the light, on which tile ----
// A (hook): eight presses, 4 and 8 in turn
const A_PRESS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => W.pressed - 0.12 + (i * (W.every + 0.15 - W.pressed + 0.12)) / 7); // from "pressed" to just after "every"
const A_STOPS = A_PRESS.map((p, i) => ({ at: p + 0.06, n: i % 2 ? 8 : 4, hold: 0.42 }));
// B (1983): press, stop on cash; press again, stop on a thief
const B_PRESS = [W.button - 0.05, W.cartoon - 0.32];
const B_STOPS = [{ at: W.stops - 0.08, n: 7, hold: 1.2 }, { at: W.cartoon - 0.1, n: 10, hold: 9 }];
// C (1984): first spin a thief; then round two, 4 and 8 again and again
const C_PRESS = [W.firstSpin + 0.1, W.square4 - 0.12, W.square8 - 0.12, ...[0, 1, 2, 3, 4, 5, 6].map((i) => W.twentyNine2 + i * 0.47)];
const C_STOPS = [{ at: W.hitWhammy - 0.1, n: 6, hold: W.round - W.hitWhammy - 0.2 }, ...C_PRESS.slice(1).map((p, i) => ({ at: p + 0.08, n: i % 2 ? 8 : 4, hold: i < 2 ? 0.75 : 0.4 }))];
const THIEF_B = W.whammy - 0.06, THIEF_C = W.hitWhammy - 0.04;
// Larson's score in the hook (a flash-forward to the streak) and in C; set dressing, rising with each stop
const scoreAt = (t, base, stops, step) => base + stops.filter((s) => t >= s.at + 0.1).length * step;

// ---- people ----
const LARSON = { costume: { kind: 'plain', color: '#3f8fc0', button: '#f4efe2' }, hair: 'side', hairColor: '#4a3020' };
const HOSTL = { costume: { kind: 'suit', jacket: '#c98a3a', shirt: '#f4efe2', tie: '#2a2846' }, hair: 'side', hairColor: '#b8b4ae' };
const C84 = [{ costume: { kind: 'dress', color: '#5f7fb0', print: '#f3e6c8', cardigan: '#c44140' }, hair: 'bun', hairColor: '#7a4a2a' }, { costume: { kind: 'suit', jacket: '#5a6070', tie: '#e0b040' }, hair: 'short', hairColor: '#2b2420', moustache: true }];
const C83 = [{ costume: { kind: 'plain', color: '#2f8a4c', button: '#f6c35a' }, hair: 'tuft', hairColor: '#c9a060' }, { costume: { kind: 'suit', jacket: '#7a5838', tie: '#2f6fb0' }, hair: 'side', hairColor: '#2b2420', glasses: true }, { costume: { kind: 'dress', color: '#c45a7a', print: '#f6e8d0', cardigan: '#f0b83a' }, hair: 'bun', hairColor: '#4a3020' }];
const CROWD = [
  { costume: { kind: 'plain', color: '#e2622c' }, hair: 'side', hairColor: '#2b2420' }, { costume: { kind: 'dress', color: '#5f7fb0', cardigan: '#f0b83a' }, hair: 'bun', hairColor: '#c9a060' },
  { costume: { kind: 'suit', jacket: '#7a5838', tie: '#2f6fb0' }, hair: 'short', hairColor: '#5b3a26', glasses: true }, { costume: { kind: 'plain', color: '#7a3b6c' }, hair: 'tuft', hairColor: '#8a5a34' },
  { costume: { kind: 'plain', color: '#2f8a4c', button: '#f6c35a' }, hair: 'side', hairColor: '#7a4a2a', moustache: true }, { costume: { kind: 'dress', color: '#c44140', cardigan: '#2f5d8a' }, hair: 'bun', hairColor: '#2b2420' },
  { costume: { kind: 'plain', color: '#f0b83a' }, hair: 'short', hairColor: '#2b2420' }, { costume: { kind: 'suit', jacket: '#3d4a66', tie: '#c44140' }, hair: 'side', hairColor: '#9a9aa2' },
  { costume: { kind: 'plain', color: '#1981a0' }, hair: 'tuft', hairColor: '#4a3020', glasses: true }, { costume: { kind: 'dress', color: '#7fae5a', cardigan: '#7a3b6c' }, hair: 'bun', hairColor: '#8a5a34' },
  { costume: { kind: 'plain', color: '#c45a7a' }, hair: 'side', hairColor: '#c9a060' }, { costume: { kind: 'suit', jacket: '#56606e', tie: '#e0b040' }, hair: 'short', hairColor: '#3a2a20', moustache: true },
];

// ---- dressing ----
function floorTex() {
  return canvasTex(1024, 1024, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#2c3a8a'); g.addColorStop(1, '#141a46');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e8b84a'; for (const [r, lw] of [[120, 10], [260, 6], [400, 12], [500, 5]]) { c.lineWidth = lw; c.beginPath(); c.arc(w / 2, h / 2, r, 0, 6.283); c.stroke(); }
    c.fillStyle = 'rgba(232,184,74,0.85)';
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, x = w / 2 + Math.cos(a) * 330, y = h / 2 + Math.sin(a) * 330; c.beginPath(); for (let k = 0; k < 10; k++) { const b = -Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 9 : 22; c.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } c.fill(); }
    c.strokeStyle = 'rgba(120,160,255,0.18)'; c.lineWidth = 2; for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.283; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 130, h / 2 + Math.sin(a) * 130); c.lineTo(w / 2 + Math.cos(a) * 395, h / 2 + Math.sin(a) * 395); c.stroke(); }
  });
}
function cycTex() {
  return canvasTex(2048, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0c1032'); g.addColorStop(0.6, '#26206a'); g.addColorStop(1, '#3a2a7a');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h * 0.85, s = 1 + r() * 3.5; c.fillStyle = `rgba(255,${200 + r() * 55},${140 + r() * 80},${0.35 + r() * 0.5})`; c.beginPath(); c.arc(x, y, s, 0, 6.283); c.fill(); }
    c.strokeStyle = 'rgba(246,195,90,0.6)'; c.lineWidth = 6; for (let i = 0; i < 3; i++) { c.beginPath(); for (let x = 0; x <= w; x += 16) c.lineTo(x, h * (0.78 + i * 0.06) + Math.sin(x / 90 + i) * 10); c.stroke(); }
  }, { repeat: [3, 1] });
}
function bleacher(len, rows, rise = 0.5, depth = 1.0) {
  const g = new THREE.Group(), step = paint('#2a2f6a', { roughness: 0.3 }), edge = brass(0.25), seat = paint('#c8262c', { roughness: 0.3 });
  for (let r = 0; r < rows; r++) {
    g.add(M(rbox(len, rise * (r + 1), depth, 0.03), step, { at: [0, (rise * (r + 1)) / 2, -r * depth] }));
    g.add(M(rbox(len, 0.04, 0.05, 0.015), edge, { at: [0, rise * (r + 1), -r * depth + depth / 2] }));
    g.add(M(rbox(len - 0.2, 0.12, 0.42, 0.04), seat, { at: [0, rise * (r + 1) + 0.4, -r * depth - 0.12] }));
    for (let i = 0; i < Math.floor(len / 0.9); i++) g.add(M(cyl(0.03, 0.34, 8), steel(0.3), { at: [-len / 2 + 0.45 + i * 0.9, rise * (r + 1) + 0.17, -r * depth - 0.12] }));
  }
  return g;
}
function applauseSign() {
  const g = new THREE.Group();
  g.add(M(rbox(2.2, 0.6, 0.3, 0.06), matte('#1c1b22', 0.5)));
  g.add(M(new THREE.PlaneGeometry(2.0, 0.46), new THREE.MeshBasicMaterial({ map: canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#2a0808'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff4a3a'; c.font = FONT(84); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('APPLAUSE', w / 2, h / 2 + 4); }), color: new THREE.Color(2.2, 2.2, 2.2) }), { at: [0, 0, 0.16], cast: false }));
  for (const s of [-1, 1]) g.add(M(cyl(0.01, 1.4, 6), steel(0.3), { at: [s * 0.9, 1.0, 0] }));
  return g;
}
const counterCache = new Map();
const counterTex = (mm, ss) => { const k = mm * 100 + ss; if (!counterCache.has(k)) counterCache.set(k, canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#0a0f10'; c.fillRect(0, 0, w, h); c.fillStyle = '#5affb0'; c.font = FONT(60); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(`0:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, w / 2, h / 2 + 4); })); return counterCache.get(k); };
function confetti(n = 360, seed = 5, spot = (u, v) => [u * 9 - 2.5, v * 7 - 5]) {
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.04), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.4, metalness: 0.2 }), n);
  const cols = ['#f6c35a', '#e8202a', '#3a8ad0', '#2fb070', '#f4efe2', '#c45ad0'];
  const r = rng(seed), P = [];
  for (let i = 0; i < n; i++) { const [x, z] = spot(r(), r()); P.push([x, z, r(), r() * 6, r() * 6, 0.6 + r() * 0.6]); im.setColorAt(i, new THREE.Color(cols[i % cols.length])); }
  im.castShadow = false;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
  return {
    g: im,
    update(t, t0) {
      im.visible = t >= t0;
      if (!im.visible) return;
      for (let i = 0; i < n; i++) {
        const [x, z, ph, a, b, sp] = P[i], age = t - t0 + ph * 3;
        const y = 8.5 - ((age * sp) % 8.6);
        v.set(x + 0.3 * Math.sin(age * 1.3 + a), y, z + 0.3 * Math.cos(age * 1.1 + b));
        e.set(age * 3 + a, age * 2 + b, 0);
        im.setMatrixAt(i, m.compose(v, q.setFromEuler(e), s));
      }
      im.instanceMatrix.needsUpdate = true;
    },
  };
}

export function buildStudio() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];

  // ---- the room ----
  g.add(M(new THREE.CircleGeometry(17, 72), new THREE.MeshPhysicalMaterial({ map: floorTex(), roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2 }), { rot: [-Math.PI / 2, 0, 0], at: [0.5, 0, -1], cast: false }));
  const cyc = M(new THREE.CylinderGeometry(15, 15, 14, 96, 1, true, Math.PI * 0.5 - 0.5, Math.PI + 1.0), new THREE.MeshStandardMaterial({ map: cycTex(), roughness: 0.7, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.12, emissiveMap: null }), { at: [0.5, 7, 0.5], cast: false });
  cyc.material.emissiveMap = cyc.material.map;
  g.add(cyc);
  // curtains behind the board (folds) and a gold valance
  const fold = canvasTex(512, 64, (c, w, h) => { for (let x = 0; x < w; x++) { const v = 0.55 + 0.45 * Math.sin((x / w) * 6.283 * 10); c.fillStyle = `rgb(${Math.round(120 * v + 40)},${Math.round(18 * v + 8)},${Math.round(40 * v + 18)})`; c.fillRect(x, 0, 1, h); } }, { repeat: [3, 1] });
  const curtain = M(new THREE.CylinderGeometry(12.5, 12.5, 9, 80, 1, true, Math.PI * 1.08, Math.PI * 0.42), new THREE.MeshStandardMaterial({ map: fold, roughness: 0.75, side: THREE.DoubleSide }), { at: [0.5, 4.5, 0.5], cast: false });
  g.add(curtain);
  // the riser under the podiums, with a gold edge and two steps
  const rz = [C[0] - F[0] * 0.3, C[1] - F[1] * 0.3];
  const riser = G(M(rbox(6.0, RISER, 2.4, 0.05), paint('#2a2f6a', { roughness: 0.25 }), { at: [0, RISER / 2, 0] }), M(rbox(6.04, 0.05, 2.44, 0.02), brass(0.2), { at: [0, RISER, 0] }));
  for (let i = 0; i < 24; i++) riser.add(M(new THREE.SphereGeometry(0.03, 8, 6), glow('#ffe0a0', 2.6), { at: [-2.9 + i * 0.25, RISER * 0.5, 1.21], cast: false }));
  riser.add(M(rbox(1.2, 0.12, 0.4, 0.03), paint('#2a2f6a'), { at: [-2.2, 0.06, 1.4] }));
  at(riser, rz[0], 0, rz[1], PY);
  g.add(riser);

  // ---- the board ----
  const board = makeBoard();
  at(board.g, BX, 0, BZ, BY);
  g.add(board.g);
  const boardLight = new THREE.PointLight('#ffd890', 6, 12, 2);
  boardLight.position.set(...bp(0, 4, 2.5));
  g.add(boardLight);
  // the thief springs out of tile 10 (1983) and tile 6 (1984)
  const thiefB = makeThief(), thiefC = makeThief();
  for (const [th, n] of [[thiefB, 10], [thiefC, 6]]) { const [x, y] = tileXY(n); th.g.position.set(x, y - 0.0, 0.1); board.g.add(th.g); }

  // ---- podiums ----
  const pods = PODS.map(([x, z, yaw], k) => {
    const p = makePodium({ color: ['#2457b0', '#1f9a58', '#c8262c'][k], names: [['AL', 'BEV', 'DORIS'][k], ['JANIE', 'ED', 'MICHAEL'][k]], seed: k + 1 });
    at(p.g, x, RISER, z, yaw);
    g.add(p.g);
    return p;
  });
  // a light over the front podium that flares each time the light stops
  const winLight = new THREE.PointLight('#ffe6a8', 0, 6, 2);
  winLight.position.set(PODS[2][0] + F[0] * 1.2, 2.6, PODS[2][1] + F[1] * 1.2);
  g.add(winLight);

  // ---- host lectern ----
  const lect = G(M(rbox(0.7, 1.05, 0.45, 0.06), paint('#4a2a8a'), { at: [0, 0.525, 0] }), M(rbox(0.8, 0.05, 0.55, 0.02), brass(0.2), { at: [0, 1.07, 0] }), M(rbox(0.24, 0.02, 0.3, 0.005), matte('#f4efe2'), { at: [0.1, 1.105, 0.02], rot: [0, 0.2, 0] }));
  lect.add(M(lathe([[0.2, 0], [0.24, 0.05], [0.12, 0.08], [0, 0.08]], 20), brass(0.2), { at: [0, 0, 0] }));
  at(lect, HOST[0] + Math.sin(HOST_YAW) * 0.55, 0, HOST[2] + Math.cos(HOST_YAW) * 0.55, HOST_YAW);
  g.add(lect);

  // ---- audience bleachers behind the podiums ----
  const BL = [C[0] - F[0] * 3.3, C[1] - F[1] * 3.3];
  const bl = bleacher(7.0, 2, 0.45, 1.05);
  at(bl, BL[0], 0, BL[1], PY);
  g.add(bl);
  const sign = applauseSign();
  at(sign, BL[0] - F[0] * 1.5 + PERP[0] * 1.6, 5.3, BL[1] - F[1] * 1.5 + PERP[1] * 1.6, PY + 0.3);
  g.add(sign);
  const signLit = sign.children[1].material;
  // the tape counter, hung from the truss above the riser
  const counter = G(M(rbox(1.3, 0.5, 0.2, 0.05), matte('#1c1b22', 0.5)), M(new THREE.PlaneGeometry(1.16, 0.4), new THREE.MeshBasicMaterial({ map: counterTex(0, 0), color: new THREE.Color(1.8, 1.8, 1.8) }), { at: [0, 0, 0.11], cast: false }));
  for (const s of [-1, 1]) counter.add(M(cyl(0.01, 2.4, 6), steel(0.3), { at: [s * 0.5, 1.45, 0] }));
  { const lp = behind(LARSON_K); at(counter, lp[0] - F[0] * 1.6 - PERP[0] * 0.9, 3.25, lp[2] - F[1] * 1.6 - PERP[1] * 0.9, PY + 0.35); }
  g.add(counter);
  const counterScr = counter.children[1];
  counter.add(M(new THREE.PlaneGeometry(1.0, 0.16), mapped(canvasTex(256, 48, (c, w, h) => { c.fillStyle = '#1c1b22'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4efe2'; c.font = FONT(30); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TAPE TIME', w / 2, h / 2 + 2); }), 0.5), { at: [0, 0.34, 0.11], cast: false }));

  // ---- rig: trusses, cans, beams ----
  g.add(truss([-9, 8.6, -7], [9, 8.6, -7]), truss([-9, 8.6, 1], [9, 8.6, 1]), truss([-7, 8.6, -8], [-7, 8.6, 4]));
  const cans = [];
  for (const [x, z, tx, tz, col] of [[-4.5, 1, BX, BZ, '#fff1d0'], [-1.5, 1, BX + 0.8, BZ - 0.6, '#ffd6a0'], [2, -7, PODS[0][0], PODS[0][1], '#fff1d0'], [4.5, -7, PODS[2][0], PODS[2][1], '#cfe0ff'], [1.5, 1, PODS[1][0], PODS[1][1], '#ffe0f0'], [-7, -3, BX, BZ, '#bcd0ff']]) {
    const cn = new THREE.Group();
    cn.position.set(x, 8.25, z);
    const d = new THREE.Vector3(tx - x, -8.25, tz - z).normalize();
    cn.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d);
    cn.add(canLight(col), beam(8.6, 1.3, col, 0.035));
    g.add(cn);
    cans.push(cn);
  }
  // ---- floor dressing: two studio cameras, floor monitors, cables, a boom ----
  const cam1 = studioCamera('#3a4250');
  at(cam1, 1.6, 0, 6.6, Math.PI + 0.5);
  const cam2 = studioCamera('#4a3a50');
  at(cam2, 7.6, 0, 1.5, -2.2);
  g.add(cam1, cam2);
  const fm = monitor(0.5, boardScreenTex(4));
  at(fm.g, PODS[1][0] + F[0] * 2.2, 0, PODS[1][1] + F[1] * 2.2, PY + Math.PI);
  g.add(fm.g);
  g.add(M(pipe([[1.6, 0.02, 6.6], [2.6, 0.02, 4.4], [4.6, 0.02, 3.6], [7.2, 0.02, 1.6]], 0.03, 6, 40), matte('#141418', 0.6)));
  g.add(M(pipe([[-5.5, 0.02, 3.5], [-3.6, 0.02, 3.0], [-1.0, 0.02, 4.5]], 0.03, 6, 30), matte('#141418', 0.6)));
  // tape marks on the floor
  for (const [x, z] of [[0.6, 2.2], [2.0, 1.0], [-0.6, 3.2]]) g.add(M(new THREE.PlaneGeometry(0.4, 0.06), matte('#f0b83a', 0.6), { rot: [-Math.PI / 2, 0, 0.6], at: [x, 0.004, z], cast: false }), M(new THREE.PlaneGeometry(0.06, 0.4), matte('#f0b83a', 0.6), { rot: [-Math.PI / 2, 0, 0.6], at: [x, 0.004, z], cast: false }));
  // star lamps on stands either side of the board
  for (const s of [-1, 1]) {
    const st = G(M(cyl(0.05, 2.6, 10), brass(0.2), { at: [0, 1.3, 0] }), M(lathe([[0.3, 0], [0.32, 0.06], [0.1, 0.1], [0, 0.1]], 24), brass(0.25)), M(new THREE.IcosahedronGeometry(0.28, 0), glow('#ffe7a0', 2.2), { at: [0, 2.85, 0], cast: false }));
    const p = bp(s * 3.6, 0, 0.8);
    at(st, p[0], 0, p[2]);
    g.add(st);
  }
  const conf = confetti(360, 5, (u, v) => { const lp = behind(LARSON_K), d = 0.8 + u * 4.5, k = (v - 0.5) * 7; return [lp[0] - F[0] * d + PERP[0] * k, lp[2] - F[1] * d + PERP[1] * k]; }); // falls behind Larson, over the audience
  g.add(conf.g);

  // ---- people ----
  const larson = add('larson', LARSON, { at: behind(LARSON_K), yaw: PY, face: 'calm' });
  const others84 = [0, 1].map((k) => add('c84_' + k, C84[k], { at: behind(k), yaw: PY, face: 'calm' }));
  const c83 = [0, 1, 2].map((k) => add('c83_' + k, C83[k], { at: behind(k), yaw: PY, face: 'calm' }));
  const host = add('host', HOSTL, { at: HOST, yaw: HOST_YAW, face: 'happy' });
  const mic = G(M(cyl(0.022, 0.16, 10, 0.016), matte('#1c1b22', 0.5)), M(new THREE.SphereGeometry(0.035, 12, 8), steel(0.2), { at: [0, 0.1, 0] }));
  g.add(mic);
  cast.attach(mic, -10, host.actor.sockets.handR, { pos: [0, 0.03, 0.02] });
  host.at(-10).carry({ hand: 'R', carry: [0.25, -0.18, 0.62] });
  const crowd = [];
  CROWD.forEach((look, i) => {
    const r = i % 2, k = Math.floor(i / 2) - 2.5;
    const d = 3.3 + r * 1.05 - 0.12, x = C[0] - F[0] * d + PERP[0] * k * 1.05 + (r ? 0.5 : 0) * PERP[0], z = C[1] - F[1] * d + PERP[1] * k * 1.05 + (r ? 0.5 : 0) * PERP[1];
    const a = add('crowd' + i, look, { at: [x, 0.45 * (r + 1), z], yaw: PY + 0.32, face: 'happy', seed: i * 3 + 1 });
    a.at(-10).sit({ seat: 0.46 });
    crowd.push(a);
  });
  // lookers: everyone watches the board
  const BOARD_EYE = bp(0, 3.6, 0);
  for (const a of crowd) a.at(-10).lookAt(BOARD_EYE);

  const lp0 = behind(LARSON_K), CAM_LOOK = [lp0[0] + Math.sin(PY + 0.5) * 5, 1.8, lp0[2] + Math.cos(PY + 0.5) * 5];
  // ---- A: the hook (May 1984, flash-forward) ----
  larson.at(-10).lookAt(BOARD_EYE);
  larson.at(A_PRESS[0] - 0.3).tap(button(LARSON_K), A_PRESS, { hand: 'R', after: 0.3 });
  larson.at(A_PRESS[0] - 0.4).lookAt(tileAt(4), { dur: 1.2 }).face('think');
  larson.at(W.twentyNine - 0.1).lookAt(tileAt(8), { dur: 1.0 });
  larson.at(W.money - 0.6).lookAt(() => CAM_LOOK, { dur: 1.2 }).face('smug');
  for (const a of crowd) a.at(W.twentyNine + 0.2).cheer(1.3);
  others84.forEach((o, i) => { o.at(-10).lookAt(BOARD_EYE); o.at(1.4 + i * 0.3).gasp(1.0); });

  // ---- B: 1983 ----
  const pat = c83[2]; // the front contestant in 1983
  for (const c of c83) c.at(CUT.s2 - 1).lookAt(BOARD_EYE);
  host.at(CUT.s2).lookAt([2, 1.6, 7], { dur: W.lights - CUT.s2 }).wave({ hand: 'L', dur: 1.6 }).says(W.lights - CUT.s2 - 0.2);
  host.at(W.lights).lookAt(BOARD_EYE, { dur: 1.8 });
  host.at(W.board + 0.1).point(bp(0, 3.4, 0), { hand: 'L', hold: 1.1 });
  pat.at(B_PRESS[0] - 0.3).tap(button(2), [B_PRESS[0]], { hand: 'R' });
  pat.at(W.press - 0.3).lookAt(tileAt(7), { dur: 2.0 }).face('think');
  pat.at(W.win - 0.05).cheer(1.0);
  pat.at(B_PRESS[1] - 0.3).tap(button(2), [B_PRESS[1]], { hand: 'R' });
  pat.at(W.cartoon - 0.2).lookAt(tileAt(10), { dur: 2 });
  pat.at(W.whammy + 0.12).gasp(1.4);
  c83[1].at(W.whammy + 0.2).flinch(0.8);
  c83[0].at(W.win).nod(1);
  for (const a of crowd) { a.at(W.win).cheer(0.9); a.at(W.whammy + 0.15).gasp(1.0); }

  // ---- C: May 1984 ----
  // Larson walks on from the right of the riser, waves, takes his podium
  const ENTER = ENTER_C;
  larson.at(CUT.s6 - 0.01).stand({ at: ENTER, yaw: PY + 1.3, blend: 0 });
  larson.at(CUT.s6).walkTo(behind(LARSON_K), { speed: 1.6, yaw: PY });
  larson.at(CUT.s6 + 0.2).wave({ hand: 'L', dur: 1.3 }).face('happy');
  larson.at(CUT.s6).lookAt(() => CAM_LOOK, { dur: 1.8 });
  larson.at(W.hollywood + 0.2).lookAt(BOARD_EYE, { dur: 99 }).face('think');
  larson.at(C_PRESS[0] - 0.3).tap(button(LARSON_K), [C_PRESS[0]], { hand: 'R' });
  larson.at(W.hitWhammy + 0.15).flinch(0.9);
  larson.at(W.hitWhammy + 0.4).face('worried');
  larson.at(W.round - 0.3).face('stern');
  larson.at(C_PRESS[1] - 0.3).tap(button(LARSON_K), C_PRESS.slice(1), { hand: 'R', after: 0.3 });
  larson.at(W.square4).lookAt(tileAt(4), { dur: 0.7 }).after(0.7).lookAt(tileAt(8), { dur: 0.7 });
  larson.at(W.twentyNine2 - 0.1).lookAt(() => CAM_LOOK, { dur: 1.2 }).face('smug');
  larson.at(W.row2 + 0.2).lookAt(BOARD_EYE, { dur: 99 });
  others84.forEach((o, i) => { o.at(CUT.s6 - 1).lookAt(BOARD_EYE); o.at(W.square8 + 0.2 + i * 0.2).gasp(1.0); o.at(W.halfHour + i * 0.3).facepalm(1.3); });
  host.at(CUT.s6 - 1).lookAt(larson, { dur: 99 });
  host.at(W.firstSpin - 0.4).point(larson, { hand: 'L', hold: 1.0 });
  host.at(W.taping - 0.2).lookAt(counter, { dur: 1.3 }).after(1.1).shrug(1.0);
  for (const a of crowd) { a.at(W.hitWhammy + 0.15).gasp(1.0); a.at(W.four + 0.1).cheer(0.8); a.at(W.eight + 0.1).cheer(0.8); a.at(W.row2).cheer(1.4); }

  // ---- D: the last line ----
  larson.at(CUT.s10 - 0.01).stand({ at: behind(LARSON_K), yaw: PY, blend: 0 });
  larson.at(CUT.s10).lookAt(() => CAM_LOOK, { dur: 99 }).face('smug');
  larson.at(W.pressedLuck - 0.2).shrug(0.9);
  larson.at(W.memorised - 0.25).point(() => [CAM_LOOK[0], 1.45, CAM_LOOK[2]], { hand: 'R', hold: 1.0 }).face('smug'); // points at us: he memorised it
  larson.at(W.memorised + 0.6).nod(1);
  host.at(CUT.s10).cheer(2.4);
  for (const a of crowd) a.at(CUT.s10 + (a.seed % 5) * 0.05).cheer(2.6);
  others84.forEach((o) => o.at(CUT.s10).lookAt(larson, { dur: 99 }));

  // ---- props driven by time ----
  const visit = (t) => (t < CUT.s2 ? 'A' : t < CUT.s3 ? 'B' : between(t, CUT.s6, CUT.s7) ? 'C' : 'D');
  const lights = { A: { pattern: 2, stops: A_STOPS }, B: { pattern: 0, stops: B_STOPS }, C: { pattern: 3, stops: C_STOPS }, D: { pattern: 4, stops: [{ at: CUT.s10, n: 4, hold: 9 }] } };
  timed.push((t) => {
    const v = visit(t), L = lightAt(t, lights[v]);
    board.update(t, L);
    winLight.intensity = L.stop >= 0 && (n4or8(L.n)) ? 3 * Math.exp(-L.stop * 3) : 0;
    boardLight.intensity = 5 + (L.stop >= 0 ? 3 * Math.exp(-L.stop * 3) : 0);
    thiefB.update(t, { t0: THIEF_B, t1: CUT.s3 + 1 });
    thiefB.g.visible = thiefB.g.visible && v === 'B';
    thiefC.update(t, { t0: THIEF_C, t1: W.round - 0.4 });
    thiefC.g.visible = thiefC.g.visible && v === 'C';
    pods.forEach((p, k) => p.setName(v === 'B' ? 0 : 1));
    // presses and scores
    const press = { A: [[], [], A_PRESS], B: [[], [], B_PRESS], C: [[], [], C_PRESS], D: [[], [], []] }[v];
    const sc = v === 'A' ? [money(9250), money(3000), money(41250 + 0)] : v === 'B' ? ['$1,750', '$500', t >= THIEF_B + 0.3 ? '$0' : t >= W.stops ? '$2,000' : '$0'] : v === 'C' ? ['$2,250', '$1,500', money(t < W.hitWhammy ? 0 : scoreAt(t, 0, C_STOPS.slice(1), 1750))] : ['$4,600', '$2,950', '$110,237'];
    if (v === 'A') sc[2] = money(scoreAt(t, 33250, A_STOPS, 1250));
    pods.forEach((p, k) => p.update(t, { pressT: press[k], score: sc[k] }));
    // the tape counter: just past 30 minutes and climbing fast in C; 44 minutes at the end
    const secs = v === 'C' ? 26 * 60 + clamp01((t - CUT.s6) / (CUT.s7 - CUT.s6)) * 18 * 60 : v === 'D' ? 44 * 60 + 40 : 12 * 60;
    counterScr.material.map = counterTex(Math.floor(secs / 60), Math.floor((secs % 60) / 5) * 5);
    signLit.color.setScalar(v === 'D' || between(t, W.win, W.win + 1.2) || between(t, W.row2 - 0.2, W.row2 + 1.6) ? 2.4 : 0.5);
    conf.update(t, CUT.s10 - 0.6);
  });
  const n4or8 = (n) => n === 4 || n === 8;
  const sp = sparks();
  g.add(sp.g);
  [...A_STOPS, ...C_STOPS.slice(1)].forEach((s, i) => sp.burst(s.at, tileAt(s.n, 0.2), { count: 10, speed: 2.4, life: 0.4, streak: 0.04, dir: [Math.sin(BY), 0.3, Math.cos(BY)], cone: 0.9, seed: i + 3 }));
  const stars = glint([{ at: bp(0, BOARD_TOP + 0.62, 0.2), size: 0.9, t0: 0.4 }, { at: bp(0, BOARD_TOP + 0.62, 0.2), size: 0.9, t0: CUT.s2 + 1.2 }, { at: () => { const p = button(LARSON_K); return [p[0], p[1] + 0.05, p[2]]; }, size: 0.35, t0: CUT.s10 + 0.4 }]);
  g.add(stars.g);
  timed.push((t) => { sp.update(t); stars.update(t); });

  // ---- cameras (place space). Helpers: a point at distance d from p in direction yaw, at height y ----
  const around = (p, yaw, d, y) => [p[0] + Math.sin(yaw) * d, y, p[2] + Math.cos(yaw) * d];
  const LP = behind(LARSON_K), FACE = [LP[0], LP[1] + 1.5, LP[2]], BTN = button(LARSON_K);
  const PP = behind(2), PFACE = [PP[0], PP[1] + 1.45, PP[2]];
  const SUN = sunAt(STUDIO, 18, 42), SUN_R = sunAt(STUDIO, -40, 40);
  const mid = (a, b, k = 0.5) => a.map((v, i) => v + (b[i] - v) * k);
  const CAMV = around(FACE, PY + 0.5, 5, 1.8); // where Larson looks when he looks at us
  const COUNTER = [counter.position.x, counter.position.y, counter.position.z];
  const low = (p, y) => [p[0], y, p[2]];
  const shots = [
    // A: on the board's right column as the light stops, then across and down to Larson pressing
    { name: 'studio: 29 in a row (hook)', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 16,
      T: [0, W.pressed + 0.2, W.twentyNine + 0.35, CUT.s2],
      pos: [bp(3.6, 5.0, 7.4), [3.6, 3.9, 4.4], around(FACE, PY + 0.5, 6.4, 2.3), around(FACE, PY + 0.3, 5.0, 2.1)],
      look: [bp(1.25, 4.9, 0), [PODS[1][0], 1.4, PODS[1][1]], low(FACE, 1.3), low(FACE, 1.32)],
      fov: [34, 32, 30, 30], focus: [8.0, 6.0, 6.4, 5.0], K: [60, 65, 70, 70], band: 0.05 },
    // B: 1983: wide, to the board, to the contestant, back to the thief
    { name: 'studio: 1983, the board and the thief', from: CUT.s2, to: CUT.s3, in: 'flash', mood: SUN, shadow: 20,
      T: [CUT.s2, W.lights, W.board, W.button, W.win, W.cartoon - 0.1, W.whammy + 0.3, CUT.s3],
      pos: [[-7.0, 6.2, 13.0], bp(1.2, 4.2, 9.4), bp(2.4, 3.6, 8.2), around(PFACE, PY + 0.5, 6.0, 2.3), around(PFACE, PY + 0.32, 5.0, 2.1), bp(2.6, 2.1, 5.6), bp(2.0, 1.9, 4.6), bp(1.8, 1.9, 4.3)],
      look: [[0.6, 2.0, -2.0], bp(0, 4.2, 0), bp(0.6, 3.4, 0), low(PFACE, 1.3), low(PFACE, 1.32), bp(0.56, 1.6, 0.5), bp(0.56, 1.45, 0.9), bp(0.56, 1.45, 0.95)],
      fov: [40, 36, 34, 30, 30, 32, 30, 30], focus: [15.5, 9.4, 8.3, 6.0, 5.0, 5.5, 4.2, 3.9], K: 60, band: 0.05 },
    // C: May 1984: he walks on; first spin a thief; square 4, square 8; 29 in a row; the tape runs on
    { name: 'studio: May 1984, the streak', from: CUT.s6, to: CUT.s7, in: 'flash', mood: SUN, shadow: 18,
      T: [CUT.s6, W.hollywood, W.firstSpin, W.hitWhammy + 0.25, W.round, W.square4 + 0.1, W.square8 + 0.2, W.twentyNine2 + 0.3, W.row2 + 0.4, W.taping + 0.3, CUT.s7],
      pos: [around(FACE, PY + 1.15, 7.0, 2.6), around(FACE, PY + 0.6, 6.2, 2.3), around(FACE, PY + 0.4, 5.4, 2.15), bp(3.0, 4.4, 6.4), bp(3.6, 4.8, 8.4), bp(3.4, 5.6, 8.8), bp(3.2, 3.7, 8.4), around(FACE, PY + 0.35, 5.6, 2.2), around(FACE, PY + 0.55, 6.2, 2.5), around(FACE, PY + 0.65, 6.8, 2.9), around(FACE, PY + 0.7, 7.2, 3.1)],
      look: [low(mid(LP, ENTER_C), 1.2), low(FACE, 1.3), low(FACE, 1.32), tileAt(6), bp(1.2, 4.8, 0), bp(1.68, 6.5, 0), tileAt(8), low(FACE, 1.32), low(FACE, 1.5), mid(low(FACE, 1.5), COUNTER, 0.55), mid(low(FACE, 1.5), COUNTER, 0.65)],
      fov: [34, 32, 30, 32, 34, 32, 32, 30, 32, 34, 34], focus: [7.0, 6.2, 5.4, 6.4, 8.4, 8.8, 8.4, 5.6, 6.2, 6.8, 7.2], K: 60, band: 0.05 },
    // D: the last line: in on his smug face, confetti falling, the total on the podium
    { name: 'studio: he memorised it', from: CUT.s10, to: CUT.end, in: 'whip', dir: 1, mood: SUN, shadow: 14,
      T: [CUT.s10, W.memorised, CUT.end],
      pos: [around(FACE, PY + 0.62, 6.2, 2.4), around(FACE, PY + 0.42, 5.0, 2.1), around(FACE, PY + 0.36, 4.6, 2.0)],
      look: [low(FACE, 1.35), low(FACE, 1.38), low(FACE, 1.4)],
      fov: [32, 30, 30], focus: [6.2, 5.0, 4.6], K: 70, band: 0.06 },
  ];

  const T4 = tileAt(4, 0.4), T8 = tileAt(8, 0.4);
  const labels = [
    ['29 IN A ROW', { at: [FACE[0], FACE[1] + 0.75, FACE[2]], from: W.twentyNine, to: CUT.s2 - 0.05, icon: 'tick', size: 0.06 }],
    ['PRESS YOUR LUCK, 1983', { at: bp(0, BOARD_TOP + 1.6, 0.4), from: W.y1983 - 0.05, to: W.lights - 0.1, size: 0.05 }],
    ['$0', { at: bp(1.2, 2.6, 1.4), from: W.steals, to: CUT.s3 - 0.05, icon: 'x', rim: '#ff6b5a', size: 0.07 }],
    ['MAY 1984', { at: [FACE[0], FACE[1] + 0.9, FACE[2]], from: W.may, to: W.firstSpin - 0.2, size: 0.055 }],
    ['SQUARE 4', { at: [T4[0], T4[1] + 0.85, T4[2]], from: W.four - 0.05, to: W.square8 + 0.3, icon: 'tick', size: 0.055 }],
    ['SQUARE 8', { at: [T8[0], T8[1] - 0.85, T8[2]], from: W.eight - 0.05, to: W.twentyNine2 + 0.1, icon: 'tick', size: 0.055 }],
    ['29 IN A ROW', { at: [FACE[0], FACE[1] + 0.8, FACE[2]], from: W.twentyNine2 + 0.05, to: W.halfHour, icon: 'tick', size: 0.06 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const v = visit(t);
      const show = (r) => {
        if (r.name === 'larson') return v !== 'B';
        if (r.name.startsWith('c84')) return v !== 'B';
        if (r.name.startsWith('c83')) return v === 'B';
        return true;
      };
      for (const r of cast.roles) r.actor.g.visible = show(r);
      for (const f of timed) f(t);
      cast.update(t);
    },
    events: () => cast.events(),
  };
}
