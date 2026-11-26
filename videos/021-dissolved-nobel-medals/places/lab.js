// 021 place: the chemistry LAB at Bohr's institute, Copenhagen. One island bench (the flask, the acids, the reagent
// shelf), two tall windows onto the street behind it, a desk and a filing cabinet on the right. Four visits:
//   flight 1  (CUT.s1)  the hook: Hevesy drops the two medals into the acid; soldiers march past outside the window
//   flight 4  (CUT.s4)  he adds the nitric acid; the colleague at the far end of the bench scoffs; the medals sit there
//   flight 6  (CUT.s6)  the medals fade into the orange liquid; the colleague leans closer; the flask goes on the shelf
//   flight 7  (CUT.s7)  later (a flash: 1943, winter light): two soldiers search the desk and the bench; the flask
//                       stands on the shelf among the other bottles, and nobody looks at it
// Local space: floor y = 0, back wall z = BACK, cameras at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, metal } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, scatter } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { smoke, puffs, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeMedal, makeFlask, FLASK, MEDAL_REST, reagent, beaker, testTubeRack, bunsen, ringStand, mortar, washBottle, balance, HEVESY, COLLEAGUE, SOLDIER, SOLDIER_CAP, TAU, seg, sm, lerp, clamp01 } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;

export const LAB = {
  ...MOOD.ROOM, sunDir: dir(-28, 46), sun: '#fff0d6', sunI: 2.5,
  top: '#c8c0b2', hor: '#efe6d4', gnd: '#6a5e52', glow: 0.6, disc: 0, envI: 1.0,
  haze: '#e2d6c4', hazeD: 0.006, charTint: '#fff6e6', charShadow: [0.76, 0.74, 0.8], bloom: 0.5, exposure: 0.9, sat: 1.1,
};
export const LAB43 = {
  ...LAB, sunDir: dir(-35, 34), sun: '#e4ebf5', sunI: 2.2, top: '#9ea8b8', hor: '#d6dbe2', gnd: '#55585e',
  haze: '#c9ced6', charTint: '#f0f4fa', charShadow: [0.72, 0.74, 0.82], exposure: 0.92, sat: 1.02,
};

const BACK = -3.3, X0 = -4.4, X1 = 4.6, H = 3.4, WT = 0.24;
export const TOP = 0.78;
const WINS = [{ x: -1.55, w: 1.5 }, { x: 2.75, w: 1.5 }], SILL = 0.8, WTOP = 2.75;
const BENCH = { x0: -2.3, x1: 2.3, z: -1.0, d: 0.95 };
const FL = [-1.0, TOP + FLASK.GRIP, -1.2]; // the flask on the bench (its origin, at the neck)
const SHELF = { x0: -2.3, x1: -1.62, z: -1.25, y1: TOP + 0.3, y2: TOP + 0.6 };
const FL_SHELF = [-1.96, SHELF.y1 + 0.012 + FLASK.GRIP, -1.25];
const HEV = [-1.0, 0, -1.72];
const OUT_Y = -0.4; // the street outside, below the floor

// times
const DROP = [W.two - 0.05, W.medals + 0.05]; // each medal leaves the hand
const FALL = 0.42;
const POUR = { grab: W.so + 0.25, up: W.turned + 0.15, tip: W.turned + 0.45, back: W.acid2 + 0.55, down: W.acid2 + 1.0, rel: W.acid2 + 1.25 };
const FADE = [W.inside + 0.3, W.view + 0.35]; // the medals dissolve
const ORANGE = [W.inside + 0.1, W.onlyLiquid + 0.2];
const CARRY = { grab: W.allThere - 0.3, lift: W.allThere + 0.05, set: W.see + 0.2, rel: W.see + 0.45 };

function wallTiles() {
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#e9e2cc'; c.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = `rgba(${200 + r() * 30},${190 + r() * 30},${160 + r() * 30},0.35)`; c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
    c.strokeStyle = '#b9b09a'; c.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); }
  });
}
function chalkFormulas(c, w, h) {
  c.fillStyle = 'rgba(236,240,226,0.9)'; c.strokeStyle = 'rgba(236,240,226,0.9)'; c.lineCap = 'round'; c.textBaseline = 'middle';
  const write = (t, x, y, s, col) => { c.font = `${s}px ${F.CHALK}`; c.fillStyle = col || 'rgba(236,240,226,0.9)'; c.fillText(t, x, y); };
  write('HNO₃ + 3 HCl', 60, h * 0.16, 76);
  write('aqua regia', 90, h * 0.32, 60, 'rgba(240,214,122,0.92)');
  write('Au  →  Au³⁺', 60, h * 0.5, 70);
  write('Au³⁺ + 4 Cl⁻ → AuCl₄⁻', 60, h * 0.66, 56);
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(56, h * 0.75); c.lineTo(w * 0.62, h * 0.755); c.stroke();
  // a flask sketch
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(w * 0.78, h * 0.18); c.lineTo(w * 0.78, h * 0.4); c.lineTo(w * 0.7, h * 0.78); c.lineTo(w * 0.94, h * 0.78); c.lineTo(w * 0.86, h * 0.4); c.lineTo(w * 0.86, h * 0.18); c.stroke();
  c.beginPath(); c.moveTo(w * 0.725, h * 0.66); c.lineTo(w * 0.915, h * 0.66); c.stroke();
  write('79', w * 0.66, h * 0.9, 52, 'rgba(231,161,168,0.9)');
}
function periodicTex() {
  return canvasTex(512, 340, (c, w, h) => {
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#27344f'; c.font = '800 28px Poppins, sans-serif'; c.textAlign = 'center'; c.fillText('PERIODIC SYSTEM', w / 2, 34);
    const cols = ['#e7a1a8', '#f0d67a', '#9fc8a8', '#9fbfe0', '#d8c2e8'];
    const s = 25;
    for (let i = 0; i < 18; i++) for (let j = 0; j < 7; j++) {
      if (j === 0 && i > 0 && i < 17) continue;
      if ((j === 1 || j === 2) && i > 1 && i < 12) continue;
      c.fillStyle = cols[(i + j * 3) % cols.length];
      const x = 30 + i * s, y = 56 + j * s;
      c.fillRect(x, y, s - 3, s - 3);
      if (i === 10 && j === 5) { c.fillStyle = '#d99a2c'; c.fillRect(x - 2, y - 2, s + 1, s + 1); c.fillStyle = '#27344f'; c.font = '800 12px Poppins, sans-serif'; c.fillText('Au', x + 11, y + 15); }
    }
    for (let i = 0; i < 15; i++) { c.fillStyle = cols[i % 5]; c.fillRect(80 + i * s, 250, s - 3, s - 3); c.fillRect(80 + i * s, 276, s - 3, s - 3); }
  });
}
function calendarTex(top, big) {
  return canvasTex(384, 520, (c, w, h) => {
    const r = rng(43);
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#a3322e'; c.fillRect(0, 0, w, 170);
    c.fillStyle = '#f6efdc'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `800 ${top.length > 6 ? 60 : 72}px Poppins, sans-serif`; c.fillText(top, w / 2, 56);
    c.font = '800 80px Poppins, sans-serif'; c.fillText(big, w / 2, 126);
    c.fillStyle = '#2a2430';
    for (let d = 0; d < 30; d++) { const k = d + 1; c.fillRect(30 + (k % 7) * 48, 200 + Math.floor(k / 7) * 58, 30, 26); }
    void r;
  });
}

// the street beyond the back windows: a row of old Copenhagen houses and a copper spire, lit by the same sun
function streetView(g) {
  const r = rng(21);
  g.add(M(new THREE.PlaneGeometry(80, 30), mapped(F.parquetTex ? canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7c7672'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${90 + r() * 60},${86 + r() * 50},${84 + r() * 50},0.6)`; c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 6, 4 + r() * 3, 0, 0, TAU); c.fill(); } }, { repeat: [20, 8] }) : null, 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, OUT_Y, -14], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 2.4), matte('#a9a29a', 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, OUT_Y + 0.02, -5.6], cast: false })); // pavement on our side
  const COLS = ['#d9a85a', '#c4664e', '#e7d28e', '#9fb7a0', '#d98c6a', '#e3c9a0', '#b8c4cf'];
  let x = -22;
  while (x < 22) {
    const w = 4 + r() * 3, hh = 9 + r() * 4, z = -16 - r() * 0.6, col = COLS[Math.floor(r() * COLS.length)];
    const house = new THREE.Group();
    house.add(M(new THREE.BoxGeometry(w, hh, 1), matte(col, 0.8), { at: [0, hh / 2, 0], cast: false }));
    // steep tiled roof with a dormer
    const roof = new THREE.Shape(); roof.moveTo(-w / 2 - 0.2, 0); roof.lineTo(w / 2 + 0.2, 0); roof.lineTo(0, 3 + r() * 1.5); roof.closePath();
    const rg = new THREE.ExtrudeGeometry(roof, { depth: 1.4, bevelEnabled: false });
    house.add(M(rg, matte('#9a4a36', 0.7), { at: [0, hh, -0.7], cast: false }));
    house.add(M(new THREE.BoxGeometry(0.8, 0.9, 0.6), matte(col, 0.8), { at: [0, hh + 0.6, 0.5], cast: false }), M(new THREE.PlaneGeometry(0.4, 0.55), matte('#3a4460', 0.4), { at: [0, hh + 0.6, 0.81], cast: false }));
    // windows in rows, white frames
    const nx = Math.max(2, Math.round(w / 1.4)), ny = Math.floor((hh - 1.5) / 2.1);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const wx = -w / 2 + (w * (i + 0.5)) / nx, wy = 1.8 + j * 2.1;
      house.add(M(new THREE.PlaneGeometry(0.75, 1.2), matte('#f2eee4', 0.6), { at: [wx, wy, 0.505], cast: false }), M(new THREE.PlaneGeometry(0.6, 1.05), matte(r() < 0.25 ? '#f6d892' : '#40506a', 0.3), { at: [wx, wy, 0.51], cast: false }));
    }
    house.add(M(new THREE.PlaneGeometry(1.0, 2.0), matte('#5a3a2a', 0.6), { at: [(r() - 0.5) * w * 0.4, 1.0, 0.51], cast: false })); // door
    at(house, x + w / 2, OUT_Y, z);
    g.add(house);
    x += w;
  }
  // a copper spire and a tree line far behind
  const sp = new THREE.Group();
  sp.add(M(new THREE.BoxGeometry(3.2, 16, 3.2), matte('#c8b89a', 0.8), { at: [0, 8, 0], cast: false }), M(new THREE.ConeGeometry(2.2, 9, 8), paint('#6fa58e', { roughness: 0.5 }), { at: [0, 20.5, 0], cast: false }), M(cyl(0.08, 3, 6), brass(0.3), { at: [0, 26.2, 0], cast: false }));
  at(sp, 6.5, OUT_Y, -30);
  g.add(sp);
  // two plane trees on the pavement across the street
  for (const [tx, s] of [[-5.5, 1], [8.5, 0.9]]) {
    const t = G(M(cyl(0.18, 4, 8), matte('#6a5442', 0.8), { at: [0, 2, 0], cast: false }));
    for (let k = 0; k < 6; k++) t.add(M(new THREE.SphereGeometry(1.4 + r() * 0.6, 12, 9), matte(['#6f8a4a', '#7d9a4e', '#5d7a44'][k % 3], 0.85), { at: [(r() - 0.5) * 2.2, 4.3 + r() * 1.6, (r() - 0.5) * 1.4], cast: false }));
    t.scale.setScalar(s);
    at(t, tx, OUT_Y, -14.4);
    g.add(t);
  }
  // a lamp post and kerb on the near side
  g.add(M(new THREE.BoxGeometry(80, 0.18, 0.25), matte('#8f8a84', 0.8), { at: [0, OUT_Y + 0.09, -6.8], cast: false }));
}

export function buildLab() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- floor, walls ----
  const tiles = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9bfa8'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a5a44'; c.fillRect(0, 0, w / 2, h / 2); c.fillRect(w / 2, h / 2, w / 2, h / 2); c.strokeStyle = 'rgba(60,50,40,0.3)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); c.strokeRect(0, 0, w / 2, h / 2); }, { repeat: [12, 10] });
  g.add(M(new THREE.PlaneGeometry(9.6, 8), new THREE.MeshPhysicalMaterial({ map: tiles, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2 }), { rot: [-Math.PI / 2, 0, 0], at: [0.1, 0, 0.7], cast: false }));
  const plaster = matte('#b8c4b4', 0.92), tileM = new THREE.MeshPhysicalMaterial({ map: (() => { const t = wallTiles(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 4); return t; })(), roughness: 0.25, clearcoat: 0.8 });
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  // back wall with two window holes
  let x = X0 - WT;
  for (const wn of WINS) {
    const a = wn.x - wn.w / 2, b = wn.x + wn.w / 2;
    g.add(box(x, a, 0, H, BACK - WT, BACK, plaster));
    g.add(box(a, b, 0, SILL, BACK - WT, BACK, plaster), box(a, b, WTOP, H, BACK - WT, BACK, plaster));
    x = b;
  }
  g.add(box(x, X1 + WT, 0, H, BACK - WT, BACK, plaster));
  g.add(box(X0 - WT, X0, 0, H, BACK, 4, plaster), box(X1, X1 + WT, 0, H, BACK, 4, plaster));
  // glazed tile dado to 1.3 m, with a dark green cap
  const dado = (x0, x1) => { const m = M(new THREE.PlaneGeometry(x1 - x0, SILL), tileM, { at: [(x0 + x1) / 2, SILL / 2, BACK + 0.004], cast: false }); m.material = tileM; return m; };
  g.add(dado(X0, WINS[0].x - WINS[0].w / 2), dado(WINS[0].x + WINS[0].w / 2, WINS[1].x - WINS[1].w / 2), dado(WINS[1].x + WINS[1].w / 2, X1));
  g.add(box(X0, X1, SILL - 0.03, SILL + 0.03, BACK, BACK + 0.04, paint('#2f5a4a', { roughness: 0.35 })));
  g.add(box(X0, X1, 0, 0.12, BACK, BACK + 0.03, paint('#2f5a4a', { roughness: 0.4 })));
  for (const s of [X0 + 0.004, X1 - 0.004]) g.add(M(new THREE.PlaneGeometry(7.3, SILL), tileM, { at: [s, SILL / 2, 0.35], rot: [0, s < 0 ? Math.PI / 2 : -Math.PI / 2, 0], cast: false }));
  g.add(box(X0, X1, H - 0.14, H, BACK, BACK + 0.08, matte('#e2dccb', 0.8)));

  // ---- windows and the street outside ----
  for (const wn of WINS) { const win = F.sashWindow({ w: wn.w, sill: SILL, top: WTOP, blind: WTOP - 0.05, wall: WT, color: '#e8e2d2', curtain: '#2f5a4a', cols: 2, rows: 3 }); win.position.set(wn.x, 0, BACK); g.add(win); }
  const outside = new THREE.Group();
  streetView(outside);
  g.add(outside);

  // ---- back wall: blackboard, clock, periodic table, calendar, a side bench of bottles ----
  const bb = F.blackboard({ w: 1.9, h: 1.2, draw: chalkFormulas });
  bb.position.set(0.6, 1.95, BACK);
  g.add(bb);
  const clock = F.wallClock(0.22);
  clock.position.set(0.6, 2.95, BACK);
  g.add(clock);
  const pt = F.framed(0.9, 0.6, (c, w, h) => { c.drawImage(periodicTex().image, 0, 0, w, h); }, { seed: 6 });
  pt.position.set(-3.4, 1.9, BACK);
  g.add(pt);
  const cal40 = F.card(calendarTex('APRIL', '1940'), 0.36, 0.49, { rough: 0.8 }), cal43 = F.card(calendarTex('DECEMBER', '1943'), 0.36, 0.49, { rough: 0.8 });
  for (const cc of [cal40, cal43]) { cc.position.set(1.72, 1.55, BACK + 0.012); cc.rotation.z = 0.02; g.add(cc); }
  // side bench along the back wall, left of the first window, with jars
  const side = new THREE.Group();
  side.add(M(rbox(1.5, 0.05, 0.55, 0.01), paint('#2c3038', { roughness: 0.3 }), { at: [0, 0.86, 0] }), M(rbox(1.44, 0.8, 0.5, 0.02), F.wood(F.OAK, 31), { at: [0, 0.42, 0] }));
  for (let i = 0; i < 3; i++) side.add(M(rbox(0.44, 0.3, 0.012, 0.006), F.wood(F.OAK, 32), { at: [-0.48 + i * 0.48, 0.55, 0.255] }), M(rbox(0.1, 0.02, 0.025, 0.006), brass(0.25), { at: [-0.48 + i * 0.48, 0.62, 0.265] }));
  const jr = rng(8);
  for (let i = 0; i < 6; i++) { const b = reagent(null, ['#e2593a', '#5fb4e6', '#f0c84a', null, '#7ac36a', '#e8e4da'][i], { h: 0.2 + jr() * 0.1, r: 0.05, amber: i % 3 === 1 }); at(b, -0.6 + i * 0.24, 0.885, -0.05 + jr() * 0.1); side.add(b); }
  at(side, -3.4, 0, BACK + 0.3);
  g.add(side);
  // fume cupboard on the left wall
  const hood = new THREE.Group();
  hood.add(M(rbox(1.4, 0.9, 0.8, 0.02), F.wood(F.OAK, 41), { at: [0, 0.45, 0] }), M(rbox(1.4, 0.06, 0.8, 0.01), paint('#2c3038', { roughness: 0.3 }), { at: [0, 0.93, 0] }));
  hood.add(M(rbox(1.4, 1.0, 0.8, 0.02), F.wood(F.OAK, 42), { at: [0, 2.55, 0] }));
  for (const s of [-1, 1]) hood.add(M(rbox(0.06, 1.2, 0.8, 0.01), F.wood(F.OAK, 43), { at: [s * 0.67, 1.56, 0] }));
  const hg = M(new THREE.BoxGeometry(1.28, 0.8, 0.01), glass('#d8ecf2', 0.2), { at: [0, 1.5, 0.38], cast: false }); hg.renderOrder = 3; hood.add(hg);
  hood.add(M(rbox(1.3, 0.04, 0.03, 0.01), brass(0.25), { at: [0, 1.1, 0.4] }));
  hood.add(M(cyl(0.12, 0.8, 16), metal('#8a8f94', 0.4), { at: [0, 3.4, 0] }));
  at(hood, X0 + 0.45, 0, -1.2, Math.PI / 2);
  g.add(hood);

  // ---- the island bench ----
  const bench = new THREE.Group(), BW = BENCH.x1 - BENCH.x0;
  bench.add(M(rbox(BW, 0.05, BENCH.d, 0.012), new THREE.MeshPhysicalMaterial({ color: '#2a2e36', roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.1 }), { at: [0, TOP - 0.025, 0] }));
  bench.add(M(rbox(BW - 0.1, TOP - 0.13, BENCH.d - 0.12, 0.02), F.wood(F.OAK, 51), { at: [0, (TOP - 0.13) / 2 + 0.06, 0] }));
  bench.add(M(rbox(BW - 0.14, 0.06, BENCH.d - 0.18, 0.01), matte('#2a2422', 0.9), { at: [0, 0.03, 0] }));
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const dx = -BW / 2 + (BW / 6) * (i + 0.5);
    bench.add(M(rbox(BW / 6 - 0.06, 0.2, 0.02, 0.008), F.wood(F.OAK, 52 + i), { at: [dx, TOP - 0.19, s * (BENCH.d / 2 - 0.05)] }), M(rbox(BW / 6 - 0.06, 0.36, 0.02, 0.008), F.wood(F.OAK, 60 + i), { at: [dx, 0.3, s * (BENCH.d / 2 - 0.05)] }));
    bench.add(M(rbox(0.14, 0.02, 0.025, 0.006), brass(0.22), { at: [dx, TOP - 0.17, s * (BENCH.d / 2 - 0.03)] }), M(cyl(0.015, 0.02, 10), brass(0.22), { at: [dx + 0.18, 0.4, s * (BENCH.d / 2 - 0.035)], rot: [Math.PI / 2, 0, 0] }));
  }
  // gas taps along the middle and a sink with a swan-neck tap at the right end
  for (let i = 0; i < 4; i++) { const tx = -1.6 + i * 1.05; bench.add(M(cyl(0.012, 0.12, 10), brass(0.2), { at: [tx, TOP + 0.06, 0] }), M(cyl(0.008, 0.07, 8), brass(0.2), { at: [tx + 0.03, TOP + 0.11, 0], rot: [0, 0, Math.PI / 2] }), M(rbox(0.04, 0.01, 0.015, 0.004), paint('#c44140'), { at: [tx, TOP + 0.13, 0] })); }
  bench.add(M(rbox(0.5, 0.03, 0.42, 0.01), paint('#e8e4da', { roughness: 0.3 }), { at: [1.85, TOP + 0.002, 0.05] }), M(rbox(0.42, 0.02, 0.34, 0.008), matte('#9a9690', 0.4), { at: [1.85, TOP + 0.012, 0.05], cast: false }));
  bench.add(M(pipe([[1.85, TOP, -0.2], [1.85, TOP + 0.35, -0.2], [1.85, TOP + 0.42, -0.1], [1.85, TOP + 0.3, -0.02]], 0.014, 8, 20), brass(0.18)));
  at(bench, (BENCH.x0 + BENCH.x1) / 2, 0, BENCH.z);
  g.add(bench);
  const shadowBlob = F.blob(BW + 0.4, BENCH.d + 0.4, { opacity: 0.4 });
  at(shadowBlob, (BENCH.x0 + BENCH.x1) / 2, 0, BENCH.z);
  g.add(shadowBlob);

  // the reagent shelf on the left of the bench, two tiers
  const shelf = new THREE.Group(), sw = SHELF.x1 - SHELF.x0, wd = F.wood(F.WALNUT, 71);
  for (const s of [-1, 1]) shelf.add(M(rbox(0.04, 0.68, 0.3, 0.008), wd, { at: [s * (sw / 2), 0.34, 0] }));
  for (const y of [SHELF.y1 - TOP, SHELF.y2 - TOP]) shelf.add(M(rbox(sw + 0.04, 0.024, 0.3, 0.006), wd, { at: [0, y, 0] }), M(rbox(sw + 0.04, 0.03, 0.012, 0.004), wd, { at: [0, y + 0.03, 0.145] }));
  at(shelf, (SHELF.x0 + SHELF.x1) / 2, TOP, SHELF.z);
  g.add(shelf);
  const sr = rng(13);
  const shelfBottles = [
    ['NaCl', null, false], ['H₂SO₄', '#e8e4da', false], [null, '#e2593a', true], ['KOH', '#f0f0ea', false], // top tier
    ['CuSO₄', '#5fb4e6', false], [null, '#8a5a24', true], ['AgNO₃', '#e8e4da', true], // lower tier, left of the flask spot
  ];
  shelfBottles.forEach(([lab, col, amb], i) => {
    const top = i < 4, b = reagent(lab, col, { h: 0.19 + sr() * 0.05, r: 0.042, amber: amb, band: ['#a3322e', '#27344f', '#2e7d4f'][i % 3] });
    const bx = top ? SHELF.x0 + 0.12 + i * 0.19 : [SHELF.x0 + 0.08, SHELF.x1 - 0.1, SHELF.x1 - 0.2][i - 4];
    at(b, bx, (top ? SHELF.y2 : SHELF.y1) + 0.012, SHELF.z + (sr() - 0.5) * 0.06, (sr() - 0.5) * 0.8);
    g.add(b);
  });
  // bottom of the shelf: a row of brown bottles on the bench itself
  for (let i = 0; i < 3; i++) g.add(at(reagent(null, '#8a5a24', { h: 0.17, r: 0.04, amber: true }), SHELF.x0 + 0.15 + i * 0.25, TOP, SHELF.z - 0.04, i));

  // ---- on the bench ----
  const flask = makeFlask();
  g.add(flask);
  const fu = flask.userData;
  const HCL = reagent('HCl', '#eef2e6', { h: 0.28, r: 0.062, sub: 'HYDROCHLORIC', band: '#27344f' });
  const HNO3 = reagent('HNO₃', '#f4ecc0', { h: 0.28, r: 0.062, sub: 'NITRIC', band: '#a3322e' });
  const HCL_AT = [-1.5, TOP, -0.92], HNO3_AT = [-1.38, TOP, -1.3];
  at(HCL, ...HCL_AT, 0.4);
  g.add(HCL, HNO3);
  at(HNO3, ...HNO3_AT, -0.3);
  g.add(at(ringStand(0.6), -0.45, TOP, -1.2, 0.2), at(bunsen(false), -0.42, TOP, -1.15));
  g.add(at(testTubeRack(6, 3), 0.15, TOP, -0.82, -0.1), at(beaker(0.16, 0.06, '#bfe0ee', 0.45), 0.55, TOP, -0.7), at(beaker(0.12, 0.05, '#f0c84a', 0.3), 0.72, TOP, -0.92));
  g.add(at(mortar(), 1.0, TOP, -0.68), at(washBottle(), -0.25, TOP, -0.68), at(balance(), 1.1, TOP, -1.22, -0.05));
  const nb = F.paperStack({ w: 0.24, d: 0.32, h: 0.025, seed: 4 });
  g.add(at(nb, -0.62, TOP, -0.66, 0.3));
  const pen = F.fountainPen();
  pen.rotation.set(Math.PI / 2, 0, 0.6); pen.position.set(-0.55, TOP + 0.03, -0.6);
  g.add(pen);
  g.add(at(beaker(0.14, 0.055, null, 0), 1.45, TOP, -0.75), at(reagent('H₂O', '#cfe8f2', { h: 0.22, r: 0.05, band: '#1981a0' }), 1.55, TOP, -1.25));
  const funnel = G(M(lathe([[0.006, 0], [0.006, 0.08], [0.07, 0.15], [0.074, 0.16]], 24), new THREE.MeshPhysicalMaterial({ color: '#e6f2f6', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }), { cast: false }));
  g.add(at(funnel, 0.35, TOP + 0.3, -1.2));

  // ---- the right side: a desk, a filing cabinet, a coat stand, the door ----
  const desk = F.desk({ w: 1.5, d: 0.8, h: 0.78 });
  desk.position.set(3.45, 0, -1.6);
  g.add(desk);
  const onDesk = (o, px, pz, ry = 0) => { o.position.set(px, 0.78, pz); o.rotation.y = ry; g.add(o); return o; };
  onDesk(F.bankersLamp(), 2.88, -1.95, 0.4);
  const deskPapers = onDesk(F.paperStack({ w: 0.32, d: 0.4, h: 0.09, seed: 9 }), 3.6, -1.5, -0.2);
  onDesk(F.inkwell(), 3.95, -1.7, 0.2);
  onDesk(F.typewriter(), 3.95, -1.45, -0.3);
  const fc = F.filingCabinet({ seed: 3 });
  fc.position.set(4.25, 0, -2.85);
  g.add(fc);
  const cs = F.coatStand({ coat: '#efe9da', scarf: '#2f5a4a', hat: '#3a3036' });
  cs.position.set(-3.8, 0, 0.6);
  g.add(cs);
  const door = F.officeDoor({ w: 1.0, h: 2.3, open: 0.35, hinge: -1, wall: WT });
  door.position.set(X1, 0, 0.9);
  door.rotation.y = -Math.PI / 2;
  g.add(door);
  g.add(at(F.wasteBasket({ seed: 4 }), 2.55, 0, -2.0, 0.3), at(F.sideChair(), 3.4, 0, -2.35, 0.1));
  for (const px of [-1.2, 1.6]) { const pd = F.pendant({ drop: 0.9 }); pd.position.set(px, H, -0.9); g.add(pd); }
  const stool = G(M(cyl(0.18, 0.04, 20), paint('#3f5a4c', { roughness: 0.4 }), { at: [0, 0.62, 0] }));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; stool.add(M(pipe([[Math.cos(a) * 0.08, 0.6, Math.sin(a) * 0.08], [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2]], 0.012, 6, 4), steel(0.3))); }
  g.add(at(stool, 0.9, 0, -2.0), at(stool.clone(), -2.6, 0, -0.1));
  // a few loose things on the floor: a crate of empty bottles, a sack, a fallen sheet
  const crt = G(M(rbox(0.5, 0.26, 0.36, 0.015), F.wood(F.PINE, 81), { at: [0, 0.13, 0] }));
  for (let i = 0; i < 6; i++) crt.add(at(reagent(null, null, { h: 0.18, r: 0.045, amber: i % 2 === 0 }), -0.17 + (i % 3) * 0.17, 0.1, -0.08 + Math.floor(i / 3) * 0.16));
  g.add(at(crt, -3.1, 0, -2.3, 0.2));
  const lamps = [new THREE.PointLight('#ffe2b8', 3.2, 7, 2), new THREE.PointLight('#ffe2b8', 2.6, 7, 2)];
  lamps[0].position.set(-1.2, H - 1.05, -0.9); lamps[1].position.set(1.6, H - 1.05, -0.9);
  g.add(...lamps);

  // ---- the medals: Laue's (A, in the right hand) and Franck's (B, in the left) ----
  const medals = [makeMedal({ name: 'M. VON LAUE' }), makeMedal({ name: 'J. FRANCK' })];
  medals.forEach((m) => fu.inside.add(m));
  const BASE = new THREE.Vector3(FL[0], TOP, FL[2]); // the flask's bottom while it is on the bench
  const MOUTH = new THREE.Vector3(FL[0], TOP + FLASK.H + 0.08, FL[2]);
  const HOLD = [[[-1.2, 1.06, -1.5], [-1.12, 1.14, -1.4]], [[-0.8, 1.04, -1.5], [-0.86, 1.12, -1.42]]]; // where each is held before and while it is lifted
  const _p = new THREE.Vector3();
  // where medal i is at t, in place space (before it is let go), or null once it is in the flask
  function heldAt(i, t, out) {
    const d = DROP[i], a = HOLD[i];
    if (t >= d) return null;
    const k = sm(seg(t, d - 0.62, d - 0.1));
    out.set(...a[0]).lerp(_p.set(...a[1]), sm(seg(t, 0, 1.2)));
    out.lerp(MOUTH, k);
    return out;
  }
  const _q = new THREE.Vector3();
  function placeMedal(i, t) {
    const m = medals[i], rest = MEDAL_REST[i];
    const h = heldAt(i, t, _q);
    if (h) { m.position.copy(h).sub(BASE); m.rotation.set(0, 0, 0); m.userData.fade(0); return; }
    const k = clamp01((t - DROP[i]) / FALL), kk = k * k;
    m.position.set(lerp(MOUTH.x - BASE.x, rest.pos[0], kk), lerp(MOUTH.y - BASE.y, rest.pos[1], kk) + 0.03 * Math.sin(k * Math.PI), lerp(0, rest.pos[2], kk));
    m.rotation.set(rest.rot[0] * k, rest.rot[1] * k, rest.rot[2] * k + Math.sin(k * 5) * 0.2 * (1 - k));
    m.userData.fade(sm(seg(t, FADE[0] + i * 0.25, FADE[1] - (1 - i) * 0.25)));
  }
  // grip points the hands follow (the top edge of each medal while it is held)
  const gripOf = (i) => (t) => { const h = heldAt(i, Math.min(t, DROP[i] - 1e-3), _q); return [h.x, h.y + 0.07, h.z + 0.01]; };

  // ---- the nitric acid: lifted, tipped over the flask, put back (a pure function of t) ----
  const HN_UP = new THREE.Vector3(-1.27, TOP + 0.52, -1.2);
  function hno3At(t) {
    const p = new THREE.Vector3(...HNO3_AT);
    let tilt = 0, yaw = -0.3;
    if (t >= POUR.grab && t < POUR.rel) {
      const up = sm(seg(t, POUR.grab + 0.15, POUR.up)), dn = sm(seg(t, POUR.down, POUR.rel - 0.05));
      p.lerp(HN_UP, up * (1 - dn));
      p.y += Math.sin(Math.PI * up) * 0.06 * (1 - dn);
      tilt = 1.85 * sm(seg(t, POUR.up, POUR.tip)) * (1 - sm(seg(t, POUR.back, POUR.down)));
      yaw = lerp(-0.3, 0, up * (1 - dn));
    }
    return { p, tilt, yaw };
  }
  const stream = M(cyl(1, 1, 8, 1), new THREE.MeshPhysicalMaterial({ color: '#f4ecc0', roughness: 0.05, transparent: true, opacity: 0.65, clearcoat: 1, depthWrite: false }), { cast: false });
  stream.renderOrder = 4;
  g.add(stream);
  const _m = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
  timed.push((t) => {
    const s = hno3At(t);
    HNO3.position.copy(s.p);
    HNO3.rotation.set(0, s.yaw, 0);
    HNO3.rotateZ(-s.tilt); // tips its mouth toward +x, over the flask
    const flow = seg(t, POUR.tip - 0.12, POUR.tip) * (1 - seg(t, POUR.back - 0.05, POUR.back + 0.1));
    stream.visible = flow > 0.02;
    if (stream.visible) {
      HNO3.updateMatrix();
      _m.copy(HNO3.userData.mouth).applyMatrix4(HNO3.matrix);
      const end = new THREE.Vector3(FL[0], TOP + Math.max(0.12, fu.level), FL[2]);
      const d = end.clone().sub(_m), len = d.length();
      stream.position.copy(_m).addScaledVector(d, 0.5);
      stream.scale.set(0.007 * flow, len, 0.007 * flow);
      stream.quaternion.setFromUnitVectors(_Y, d.normalize());
    }
  });
  const hnGrip = (t) => { const s = hno3At(Math.min(Math.max(t, POUR.grab), POUR.rel - 0.01)); const q = new THREE.Vector3(0, 0.15, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), -s.tilt).applyAxisAngle(_Y, s.yaw).add(s.p); return [q.x, q.y, q.z]; };

  // ---- the flask: on the bench, then onto the shelf ----
  const FL_UP = new THREE.Vector3(-1.5, FL_SHELF[1] + 0.12, -1.25);
  function flaskAt(t, out) {
    out.set(...FL);
    if (t < CARRY.grab + 0.25) return out;
    const k1 = sm(seg(t, CARRY.grab + 0.25, CARRY.lift + 0.6)), k2 = sm(seg(t, CARRY.lift + 0.6, CARRY.set));
    out.lerp(FL_UP, k1);
    out.lerp(_p.set(...FL_SHELF), k2);
    return out;
  }
  const flGrip = (t) => { const p = flaskAt(Math.min(t, CARRY.rel), new THREE.Vector3()); return [p.x + 0.02, p.y, p.z + 0.07]; };
  timed.push((t) => {
    flaskAt(t, flask.position);
    // the acid: topped up by the pour, yellow, then orange as the gold goes into it
    fu.setLevel(lerp(0.12, 0.17, sm(seg(t, POUR.tip, POUR.back))));
    const c = new THREE.Color('#f3e7a0').lerp(new THREE.Color('#eda23a'), sm(seg(t, ORANGE[0], ORANGE[1])));
    if (t > CUT.s7 - 0.5) c.set('#e8902e');
    const og = sm(seg(t, ORANGE[0], ORANGE[1]));
    fu.setColor(c, 0.3 + 0.4 * og, 0.36 + 0.34 * og);
    fu.bubbles(t, t < CUT.s4 ? 0.25 : t < FADE[1] + 1 ? 0.75 : 0.1);
    medals.forEach((_, i) => placeMedal(i, t));
  });

  // ---- the people ----
  const hev = add('hevesy', HEVESY, { at: HEV, yaw: 0, face: 'calm' });
  const col = add('colleague', COLLEAGUE, { at: [2.05, 0, -1.62], yaw: -0.75, face: 'smug' });
  // flight 1: both medals over the flask, one after the other
  hev.at(-1).reach(gripOf(0), { hand: 'R', hold: DROP[0] + 1 + 0.05, grip: false });
  hev.at(-1).reach(gripOf(1), { hand: 'L', hold: DROP[1] + 1 + 0.05, grip: false });
  hev.at(-1).lookAt([FL[0], TOP + 0.5, FL[2]]);
  hev.at(0).face('think');
  hev.at(W.acid1 - 0.1).lookAt([FL[0], TOP + 0.2, FL[2] + 0.1], { dur: 1 }).face('calm');
  // flight 4: the nitric acid; a look at the colleague; a look back at the flask
  hev.at(CUT.s4 - 1).stand({ at: HEV, yaw: 0 }).face('calm');
  hev.at(POUR.grab - 0.3).reach(hnGrip, { hand: 'R', hold: POUR.rel - POUR.grab + 0.3 }).lookAt([FL[0], TOP + 0.35, FL[2]], { dur: POUR.rel - POUR.grab + 0.6 });
  hev.at(W.allDay + 0.2).lookAt(col, { dur: 1.2 }).face('deadpan', 1.4);
  hev.at(W.looksRight - 0.3).lookAt([FL[0], TOP + 0.12, FL[2]], { dur: 3 }).face('think');
  // flight 6: watches the medals go, then carries the flask to the shelf and nods
  hev.at(CUT.s6 - 0.5).stand({ at: HEV, yaw: 0 }).lookAt([FL[0], TOP + 0.1, FL[2]], { dur: CARRY.grab - CUT.s6 + 0.5 }).face('calm');
  hev.at(W.onlyLiquid).face('smug');
  hev.at(CARRY.grab).reach(flGrip, { hand: 'R', hold: CARRY.rel - CARRY.grab }).lookAt([-1.1, 1.0, -0.6], { dur: CARRY.rel - CARRY.grab + 0.2 });
  hev.at(CARRY.lift + 0.2).walkTo([-1.55, 0, -1.72], { speed: 0.8, yaw: -0.3 });
  hev.at(CARRY.rel + 0.1).lookAt([-0.6, 1.4, 1.2], { dur: 1.2 }).nod(2).face('smug');
  // the colleague: flight 4 at the far end; flight 6 beside the flask
  col.at(CUT.s4 - 1).stand({ at: [2.05, 0, -1.62], yaw: -0.75 }).handsOnHips({ dur: W.goldInAcid - CUT.s4 + 0.8 }).lookAt(hev, { dur: W.goldInAcid - CUT.s4 + 1 });
  col.at(W.goldInAcid - 0.1).says(0.75).shrug(0.9).face('smug');
  col.at(W.youllBe - 0.05).says(1.1).lookAt([1.2, 1.4, 1.2], { dur: 1.2 });
  col.at(W.allDay - 0.15).laugh(1.6);
  col.at(W.looksRight).lookAt([FL[0], TOP + 0.2, FL[2]], { dur: 3 }).face('smug');
  col.at(CUT.s6 - 0.5).stand({ at: [-0.28, 0, -1.72], yaw: -0.95 }).lookAt([FL[0], TOP + 0.15, FL[2]], { dur: 6 }).face('smug');
  col.at(W.leaned - 0.1).over({ dur: 2.1, ch: ['body'], in: 0.45, out: 0.5, fn(P, w) { P.pitch += 0.42 * w; P.hip -= 0.04 * w; } }); // he leans in over the bench
  col.at(W.onlyLiquid - 0.1).gasp(1.1);
  col.at(W.allThere).lookAt(hev, { dur: 3 }).face('wide');
  // flight 7: two soldiers search the desk and the bench; they look at papers, never at the shelf
  const s1 = add('s1', SOLDIER_CAP, { at: [3.45, 0, -2.3], yaw: 0, face: 'stern' });
  const s2 = add('s2', SOLDIER_CAP, { at: [1.55, 0, -1.75], yaw: 0.15, face: 'stern' });
  s1.at(CUT.s7 - 0.6).reach([3.3, 0.6, -1.95], { hand: 'R', hold: 1.4 }).lookAt([3.3, 1.05, -0.9], { dur: 1.6 });
  s1.at(CUT.s7 + 0.9).reach([3.6, 0.9, -1.6], { hand: 'L', hold: 1.8, grip: false }).lookAt([3.6, 1.1, -0.8], { dur: 2.2 });
  s1.at(W.stayed).lookAt(s2, { dur: 1.5 }).shakeHead(2);
  s1.at(W.solution + 0.2).reach([3.75, 0.6, -1.95], { hand: 'R', hold: 1.2 }).lookAt([3.5, 1.1, -0.8], { dur: 1.4 });
  s2.at(CUT.s7 - 0.6).reach([1.4, TOP + 0.05, -1.25], { hand: 'R', hold: 1.6 }).lookAt([1.45, 1.1, -0.6], { dur: 2 });
  s2.at(CUT.s7 + 1.4).lookAt([2.3, 1.0, -0.6], { dur: 1.5 }).handsOnHips({ dur: 1.6 });
  s2.at(W.solution).reach([1.25, TOP + 0.05, -1.3], { hand: 'R', hold: 1.2 }).lookAt([1.6, 1.1, -0.6], { dur: 1.4 });
  // outside: a column of soldiers marching past on the street (flights 1 and 6), far off and small
  const marchers = [];
  for (let i = 0; i < 10; i++) {
    const row = Math.floor(i / 2), file = i % 2, z = -10.4 - file * 0.9;
    const m = add('m' + i, SOLDIER, { at: [2 + row * 1.4, OUT_Y, z], yaw: -Math.PI / 2, face: 'stern', idle: 0 });
    // flight 1: the head of the column is at x = -1 at t = 0, marching left
    m.at(-2).stand({ at: [-5.8 - row * 1.4, OUT_Y, z], yaw: Math.PI / 2 }).then.walkTo([12 - row * 1.4, OUT_Y, z], { speed: 1.4 });
    // flight 6: again, later
    m.at(CUT.s6 - 1.5).stand({ at: [3.5 + row * 1.4, OUT_Y, z], yaw: -Math.PI / 2 }).then.walkTo([-16 + row * 1.4, OUT_Y, z], { speed: 1.1 });
    marchers.push(m);
  }

  // ---- effects ----
  const drops = puffs();
  g.add(drops.g);
  DROP.forEach((d, i) => drops.burst(d + FALL * 0.62, [FL[0], TOP + 0.13, FL[2]], { count: 8, size: 0.035, color: '#fff4c8', life: 0.45, spread: 0.06, rise: 0.25, opacity: 0.8, seed: 3 + i }));
  const fume = smoke({ at: [FL[0], TOP + FLASK.H + 0.02, FL[2]], rate: 6, life: 2.2, rise: 0.12, drift: [0.03, 0.01], size: [0.03, 0.2], color: ['#e8a860', '#d9c2a6'], opacity: 0.22, from: CUT.s4, to: CARRY.grab, seed: 5, soft: true });
  g.add(fume.g);
  const medalAt = (i) => [flask.position.x + medals[i].position.x, flask.position.y - FLASK.GRIP + medals[i].position.y + 0.02, flask.position.z + medals[i].position.z + 0.02];
  const stars = glint([
    { at: () => medalAt(0), size: 0.12, t0: 0.6, every: 1.1 },
    { at: () => medalAt(1), size: 0.1, t0: 1.1, every: 1.3 },
  ]);
  g.add(stars.g);
  const ripple = M(new THREE.RingGeometry(0.8, 1, 32), new THREE.MeshBasicMaterial({ color: '#fff8dc', transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }), { rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(ripple);
  timed.push((t) => {
    drops.update(t);
    fume.update(t);
    const on = t < CUT.s2 || (t > CUT.s4 && t < W.stubborn + 1);
    stars.g.visible = on;
    if (on) stars.update(t);
    // a ripple ring where each medal goes in
    let rk = -1;
    for (const d of DROP) { const u = (t - d - FALL * 0.6) / 0.5; if (u >= 0 && u < 1) rk = u; }
    ripple.visible = rk >= 0;
    if (rk >= 0) { ripple.position.set(FL[0], TOP + 0.122, FL[2]); ripple.scale.setScalar(0.02 + rk * 0.07); ripple.material.opacity = 0.6 * (1 - rk); }
    clock.userData.hands && (clock.userData.hands.m.rotation.z = -((t / 60 + 0.3) % 1) * TAU);
  });

  // ---- flights ----
  const CL = [-1.0, 0.95, -1.2]; // the flask close-up aim: the medals sit a little above the caption line
  const shots = [
    { name: 'lab: as the troops come in, he drops two medals into the acid', from: CUT.s1, to: CUT.s2, in: 'cut', mood: LAB, shadow: 7, band: 0.05,
      T: [CUT.s1, 1.3, DROP[0] - 0.2, DROP[1] + 0.1, CUT.s2],
      pos: [[-0.3, 2.0, 2.6], [-0.5, 1.85, 2.0], [-0.72, 1.64, 1.45], [-0.76, 1.6, 1.36], [-0.78, 1.58, 1.3]],
      look: [[-1.1, 1.15, -1.7], [-1.0, 1.08, -1.4], [-1.0, 1.0, -1.2], CL, CL],
      fov: [32, 33, 36, 36, 35], focus: [4.4, 3.6, 2.75, 2.65, 2.6], K: [45, 50, 55, 55, 55] },
    { name: 'lab: the nitric acid, the colleague scoffs, the medals stay solid', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: LAB, shadow: 8, band: 0.04,
      T: [CUT.s4, POUR.tip, W.colleague, W.otherEnd + 0.3, W.goldInAcid, W.allDay + 0.3, W.forAWhile + 0.4, W.stubborn, CUT.s5],
      pos: [[-2.75, 1.75, 1.9], [-2.55, 1.8, 2.15], [0.0, 1.9, 3.0], [1.25, 1.75, 2.9], [1.5, 1.7, 2.5], [1.55, 1.7, 2.35], [-0.5, 1.75, 2.0], [-0.75, 1.6, 1.4], [-0.78, 1.58, 1.3]],
      look: [[-1.15, 1.1, -1.25], [-1.1, 1.12, -1.25], [0.7, 1.1, -1.3], [2.0, 1.15, -1.6], [2.0, 1.18, -1.6], [2.0, 1.18, -1.6], [-1.0, 1.05, -1.3], CL, CL],
      fov: [33, 33, 34, 33, 32, 32, 33, 36, 36], focus: [3.5, 3.7, 4.45, 4.55, 4.15, 4.0, 3.4, 2.75, 2.65], K: [45, 45, 40, 45, 50, 50, 50, 55, 55] },
    { name: 'lab: the medals fade away; the colleague leans closer; the flask goes on the shelf', from: CUT.s6, to: CUT.s7, in: 'whip', dir: -1, mood: LAB, shadow: 8, band: 0.04,
      T: [CUT.s6, W.view, W.leaned + 0.4, W.onlyLiquid + 0.3, CARRY.lift + 0.2, CARRY.set, CUT.s7],
      pos: [[-0.78, 1.58, 1.3], [-0.7, 1.62, 1.45], [-0.15, 1.85, 2.7], [-0.6, 1.65, 1.6], [-0.6, 1.85, 2.6], [-0.75, 1.85, 2.5], [-0.7, 1.85, 2.75]],
      look: [CL, [-0.97, 0.97, -1.2], [-0.65, 1.1, -1.45], [-1.0, 0.98, -1.2], [-1.4, 1.15, -1.4], [-1.75, 1.22, -1.35], [-1.7, 1.25, -1.4]],
      fov: [36, 36, 34, 36, 33, 32, 33], focus: [2.6, 2.75, 4.2, 2.9, 4.1, 4.05, 4.3], K: [55, 55, 45, 55, 45, 45, 45] },
    { name: 'lab, 1943: soldiers search the desk and the bench; the flask waits on the shelf', from: CUT.s7, to: CUT.s8, in: 'flash', mood: LAB43, shadow: 9, band: 0.04,
      T: [CUT.s7, W.institute2, W.stayed + 0.5, W.solution + 0.2, CUT.s8],
      pos: [[3.0, 1.3, 2.6], [1.8, 1.3, 2.5], [-0.6, 1.5, 2.1], [-1.4, 1.6, 1.4], [-1.5, 1.6, 1.25]],
      look: [[3.4, 1.15, -2.1], [1.6, 1.15, -1.6], [-1.5, 1.2, -1.3], [-1.95, 1.25, -1.25], [-1.95, 1.25, -1.25]],
      fov: [33, 33, 32, 31, 30], focus: [4.7, 4.1, 3.5, 2.75, 2.6], K: [45, 45, 45, 55, 55] },
  ];
  const labels = [
    ['AQUA REGIA', { at: [FL[0] + 0.45, TOP + 0.5, FL[2] + 0.2], from: W.acid2, to: W.colleague + 0.3, size: 0.05, rim: '#f6c35a' }],
    ['STILL SOLID', { at: [FL[0] + 0.3, TOP + 0.42, FL[2] + 0.45], from: W.looksRight - 0.1, to: CUT.s5 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['ONLY LIQUID', { at: [FL[0] + 0.3, TOP + 0.42, FL[2] + 0.45], from: W.onlyLiquid, to: W.allThere + 0.3, size: 0.05, rim: '#f6c35a' }],
    ['IN SOLUTION', { at: [FL_SHELF[0], FL_SHELF[1] + 0.32, FL_SHELF[2]], from: W.solution - 0.05, to: CUT.s8 - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];

  function update(t) {
    const y43 = t >= CUT.s7 - 0.1 && t < CUT.s8 + 0.1;
    cal40.visible = !y43; cal43.visible = y43;
    const show = {
      hevesy: !y43, colleague: t >= CUT.s4 - 0.5 && !y43, s1: y43, s2: y43,
    };
    const march = t < CUT.s2 + 0.2 || (t >= CUT.s6 - 0.2 && t < CUT.s7);
    for (const r of cast.roles) r.actor.g.visible = r.name[0] === 'm' ? march : !!show[r.name];
    for (const f of timed) f(t);
    cast.update(t);
  }
  return { g, update, shots, labels, events: () => cast.events() };
}
