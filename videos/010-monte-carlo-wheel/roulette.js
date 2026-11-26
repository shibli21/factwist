// The hero prop of 010: a toy Monte Carlo roulette wheel and its table, plus the casino's small props.
//   makeWheel({ seed, scratch, spins })   cabinet, ball track, diamonds, numbered rotor with brass frets, cone,
//                                          the brass turret with four spokes, and the ball (a pure function of t)
//   makeTable({ n })                        felt layout, padded rail, brass trim, turned legs, the wheel well, a plaque
//   chipStack(n, color), rake(), notebook(), chandelier(), palm(), column(), stanchion()
// The wheel stands with its base at y = 0 and its centre on the y axis. Angles: a point at angle a and radius r is at
// (r cos a, -r sin a) in x, z. Everything that moves is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, scatter, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

export const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const RED = '#c8262c', BLACK = '#1d1a20', GREEN0 = '#1f8a4c', FELT = '#1f6e45', MAHOGANY = '#6a2a1a';
const N = 37, STEP = (Math.PI * 2) / N;
const colorOf = (n) => (n === 0 ? GREEN0 : REDS.has(n) ? RED : BLACK);
export const pocketOf = (num) => ORDER.indexOf(num);

// ---- measures (metres) ----
export const WHEEL = { R: 0.52, rim: 0.185, trackR: 0.445, ringIn: 0.3, ringOut: 0.385, pocketIn: 0.215, pocketR: 0.258, ringY: 0.125, pocketY: 0.106, ball: 0.017 };
const ROTOR_SPEED = 1.3; // rad/s, always turning

// a ring texture: pockets drawn round the centre of a square canvas; rIn..rOut in metres, rMax = the ring's outer radius
function ringTex(rIn, rOut, rMax, numbers) {
  return canvasTex(1024, 1024, (c, w) => {
    const cx = w / 2, k = (w / 2) / rMax;
    c.fillStyle = '#2a1a14'; c.fillRect(0, 0, w, w);
    for (let i = 0; i < N; i++) {
      const a0 = i * STEP - STEP / 2, a1 = a0 + STEP, n = ORDER[i];
      c.beginPath();
      c.arc(cx, cx, rOut * k, -a1, -a0);
      c.arc(cx, cx, rIn * k, -a0, -a1, true);
      c.closePath();
      c.fillStyle = colorOf(n);
      c.fill();
      if (numbers) {
        c.save();
        c.translate(cx + Math.cos(i * STEP) * (rIn + rOut) * 0.5 * k, cx - Math.sin(i * STEP) * (rIn + rOut) * 0.5 * k);
        c.rotate(-i * STEP + Math.PI / 2);
        c.fillStyle = '#f6efdc';
        c.font = `${Math.round((rOut - rIn) * k * 0.5)}px ${F.HEAVY}`;
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(String(n), 0, 0);
        c.restore();
      }
    }
    // thin gold rings at the edges
    c.strokeStyle = '#e8b54a'; c.lineWidth = 5;
    for (const r of [rIn, rOut]) { c.beginPath(); c.arc(cx, cx, r * k - 2, 0, 6.2832); c.stroke(); }
  });
}
const flatRing = (r0, r1, tex, y) => {
  const geo = new THREE.RingGeometry(r0, r1, 111, 1);
  geo.rotateX(-Math.PI / 2);
  return M(geo, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 }), { at: [0, y, 0], cast: false });
};
function scratchTex() {
  return canvasTex(256, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const r = rng(5);
    c.strokeStyle = 'rgba(255,246,226,1)'; c.lineWidth = 16; c.lineCap = 'round';
    c.beginPath(); c.moveTo(18, 40);
    for (let x = 18; x < w - 18; x += 22) c.lineTo(x, 32 + (r() - 0.5) * 14 - (x / w) * 10);
    c.stroke();
    c.strokeStyle = 'rgba(255,252,240,0.9)'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(60, 30); c.lineTo(120, 22); c.stroke();
  });
}

// ---- the wheel ------------------------------------------------------------------------------------------------
// spins: [{ t0, land, pocket }] sorted; between t0 and land the ball runs round the track, falls and lands in `pocket`
// (an index into ORDER). Before the first spin it rests in `rest` (default pocket 0).
export function makeWheel({ seed = 1, scratch = false, spins = [], rest = 0, phase = 0, speed = ROTOR_SPEED, wood = MAHOGANY } = {}) {
  const g = new THREE.Group();
  const W = WHEEL;
  const cab = F.wood(wood, 400 + seed, 0.3, 0.9);
  // cabinet: base, bulging wall, rim; the ball track inside it in lighter polished wood
  const maple = F.wood('#b9783e', 410 + seed, 0.22, 1);
  const cabinet = [M(lathe([[0.0, 0.0], [0.46, 0.0], [0.505, 0.03], [0.52, 0.1], [0.515, 0.165], [0.5, W.rim], [0.47, W.rim], [0.462, 0.172]], 64), cab),
    M(lathe([[0.462, 0.172], [0.44, 0.158], [0.41, 0.14], [0.385, W.ringY + 0.002]], 64), maple, { cast: false })];
  g.add(...cabinet);
  g.userData.cabinet = cabinet; // the reveal swaps these for a cut-open cabinet
  g.add(M(band(0.508, 0.026, 0.008, 64), brass(0.18), { at: [0, 0.172, 0] }), M(band(0.47, 0.01, 0.005, 64), brass(0.2), { at: [0, W.rim, 0] }));
  g.add(M(band(0.47, 0.022, 0.008, 64), brass(0.25), { at: [0, 0.012, 0] }));
  // eight diamonds (deflectors) on the lower track, alternately upright and flat
  const dia = new THREE.OctahedronGeometry(0.018, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2, r = 0.418;
    const d = M(dia, brass(0.15), { at: [Math.cos(a) * r, 0.146, -Math.sin(a) * r] });
    d.scale.set(i % 2 ? 0.55 : 1.4, i % 2 ? 1.4 : 0.55, 0.6);
    d.rotation.y = a;
    g.add(d);
  }
  // the steel spindle the rotor turns on (seen when the rotor is lifted)
  const spindle = M(cyl(0.018, 0.26, 12), steel(0.2), { at: [0, 0.14, 0] });
  g.add(spindle, M(cyl(0.06, 0.03, 20), steel(0.3), { at: [0, 0.03, 0] }));
  g.userData.spindle = spindle;
  // the rotor
  const rotor = new THREE.Group();
  g.add(rotor);
  rotor.add(flatRing(W.ringIn, W.ringOut, ringTex(W.ringIn, W.ringOut, W.ringOut, true), W.ringY));
  rotor.add(flatRing(W.pocketIn, W.ringIn, ringTex(W.pocketIn, W.ringIn, W.ringIn, false), W.pocketY));
  rotor.add(M(lathe([[W.ringIn, W.pocketY], [W.ringIn + 0.002, W.ringY]], 74), brass(0.25), { cast: false }));
  rotor.add(M(lathe([[W.ringOut, W.ringY - 0.012], [W.ringOut + 0.004, W.ringY]], 74), brass(0.25), { cast: false }));
  // brass frets between the pockets
  rotor.add(scatter(new THREE.BoxGeometry(W.ringIn - W.pocketIn + 0.004, 0.024, 0.0045), brass(0.2), N, (i, d) => {
    const a = i * STEP + STEP / 2, r = (W.ringIn + W.pocketIn) / 2;
    d.position.set(Math.cos(a) * r, W.pocketY + 0.012, -Math.sin(a) * r);
    d.rotation.y = a;
  }, { cast: false }));
  // the cone, polished wood with brass rings, and the turret
  rotor.add(M(lathe([[W.pocketIn + 0.002, W.pocketY], [0.19, 0.13], [0.13, 0.17], [0.075, 0.195], [0.05, 0.2]], 64), F.wood('#7a3420', 420 + seed, 0.18, 1)));
  rotor.add(M(band(0.162, 0.012, 0.005, 48), brass(0.18), { at: [0, 0.152, 0] }), M(band(0.1, 0.01, 0.005, 40), brass(0.18), { at: [0, 0.185, 0] }));
  const turret = new THREE.Group();
  rotor.add(turret);
  turret.add(M(lathe([[0.055, 0.198], [0.05, 0.23], [0.028, 0.26], [0.034, 0.285], [0.02, 0.33], [0.03, 0.35], [0.012, 0.37], [0, 0.375]], 32), brass(0.12)));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4, c = Math.cos(a), s = -Math.sin(a);
    turret.add(M(pipe([[c * 0.02, 0.29, s * 0.02], [c * 0.09, 0.298, s * 0.09], [c * 0.15, 0.285, s * 0.15]], 0.008, 8, 12), brass(0.12)));
    turret.add(M(new THREE.SphereGeometry(0.019, 14, 10), brass(0.1), { at: [c * 0.155, 0.285, s * 0.155] }));
    turret.add(M(new THREE.SphereGeometry(0.009, 10, 8), steel(0.15), { at: [c * 0.08, 0.3, s * 0.08] }));
  }
  // the scratch on the rim, on the side that faces the players
  if (scratch) {
    const sc = M(new THREE.PlaneGeometry(0.2, 0.05), new THREE.MeshStandardMaterial({ map: scratchTex(), transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }), { cast: false });
    sc.rotation.set(-Math.PI / 2, 0, 0.35);
    sc.position.set(0.12, W.rim + 0.0015, 0.47);
    g.add(sc);
    g.userData.scratchAt = [0.13, W.rim + 0.01, 0.485];
  }
  // the ball
  const ball = M(new THREE.SphereGeometry(W.ball, 20, 14), paint('#f6f3ea', { roughness: 0.15 }));
  g.add(ball);

  const phi = (t) => phase + speed * t;
  // ball height over the surface it rolls on, by radius
  const surfY = (r) => (r >= 0.385 ? W.ringY + ((r - 0.385) / 0.077) * 0.047 : r >= W.ringIn ? W.ringY : W.pocketY + 0.004);
  const list = [...spins].sort((a, b) => a.t0 - b.t0);
  // where the ball is at t (wheel space), and whether it is settled
  function ballAt(t, out = new THREE.Vector3()) {
    let s = null;
    for (const x of list) if (x.t0 <= t) s = x;
    let r, th, hop = 0;
    if (!s || t >= s.land) {
      const p = s ? s.pocket : rest;
      r = W.pocketR; th = p * STEP + phi(t);
    } else {
      const D = s.land - s.t0, tau = (t - s.t0) / D, A = 2 * Math.PI * Math.max(2, 1.25 * D);
      th = s.pocket * STEP + phi(s.land) + A * (1 - tau) * (1 - tau);
      if (tau < 0.62) r = W.trackR;
      else if (tau < 0.86) { const k = (tau - 0.62) / 0.24; r = W.trackR - (W.trackR - 0.345) * k * k; hop = 0.012 * Math.abs(Math.sin(k * 9)) * k; }
      else { const k = (tau - 0.86) / 0.14; r = 0.345 - (0.345 - W.pocketR) * k; hop = 0.03 * Math.abs(Math.sin(k * 7.5)) * (1 - k); }
    }
    return out.set(Math.cos(th) * r, surfY(r) + W.ball + hop, -Math.sin(th) * r);
  }
  const pocketPoint = (i, t, out = new THREE.Vector3()) => { const a = i * STEP + phi(t); return out.set(Math.cos(a) * W.pocketR, W.pocketY + 0.02, -Math.sin(a) * W.pocketR); };
  return {
    g, rotor, ball, turret, ballAt, pocketPoint, phi, surfY, spins: list,
    update(t, { spin = true } = {}) {
      rotor.rotation.y = spin ? phi(t) : phase;
      ballAt(t, ball.position);
      if (!spin) ball.position.set(Math.cos(rest * STEP + phase) * W.pocketR, W.pocketY + W.ball + 0.004, -Math.sin(rest * STEP + phase) * W.pocketR);
    },
  };
}

// ---- the table -------------------------------------------------------------------------------------------------
export const TABLE = { L: 2.5, Wd: 1.3, H: 0.74, wheelX: 0.78 };
function layoutTex(n) {
  return canvasTex(1536, 800, (c, w, h) => {
    const r = rng(n * 3 + 1);
    c.fillStyle = FELT; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},0.035)`; c.fillRect(r() * w, r() * h, 2, 2); }
    // the grid: 0, then 12 columns of 3, the dozens below
    const x0 = 230, y0 = 120, cw = 82, ch = 130;
    c.strokeStyle = '#efe6cc'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 - 90, y0 + ch * 1.5); c.lineTo(x0, y0 + ch * 3); c.closePath();
    c.fillStyle = GREEN0; c.fill(); c.stroke();
    c.font = `64px ${F.HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#efe6cc'; c.fillText('0', x0 - 36, y0 + ch * 1.5);
    for (let col = 0; col < 12; col++) for (let row = 0; row < 3; row++) {
      const num = col * 3 + (3 - row), x = x0 + col * cw, y = y0 + row * ch;
      c.strokeRect(x, y, cw, ch);
      c.fillStyle = REDS.has(num) ? RED : BLACK;
      c.beginPath(); c.ellipse(x + cw / 2, y + ch / 2, cw * 0.36, ch * 0.26, 0, 0, 6.2832); c.fill();
      c.fillStyle = '#f6efdc'; c.font = `44px ${F.HEAVY}`; c.fillText(String(num), x + cw / 2, y + ch / 2 + 2);
    }
    c.font = `46px ${F.HEAVY}`;
    ['1st 12', '2nd 12', '3rd 12'].forEach((s, i) => { c.strokeRect(x0 + i * cw * 4, y0 + ch * 3, cw * 4, 100); c.fillStyle = '#efe6cc'; c.fillText(s, x0 + i * cw * 4 + cw * 2, y0 + ch * 3 + 52); });
    ['MANQUE', 'PAIR', '◆', '◆', 'IMPAIR', 'PASSE'].forEach((s, i) => {
      c.strokeRect(x0 + i * cw * 2, y0 + ch * 3 + 100, cw * 2, 96);
      c.fillStyle = s === '◆' ? (i === 2 ? RED : BLACK) : '#efe6cc';
      c.font = s === '◆' ? `80px ${F.HEAVY}` : `34px ${F.HEAVY}`;
      c.fillText(s, x0 + i * cw * 2 + cw, y0 + ch * 3 + 150);
    });
    c.strokeStyle = '#e8b54a'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28);
  });
}
function plaqueTex(text) {
  return canvasTex(512, 200, (c, w, h) => {
    c.fillStyle = '#16213f'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#f2c54e'; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = '#f2c54e'; c.font = `104px ${F.HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, w / 2, h / 2 + 6);
  });
}
// a table: long axis along x, the wheel well at +x. Felt top at y = TABLE.H. Returns { g, wheelAt: [x, y, z] }
export function makeTable({ n = 1 } = {}) {
  const g = new THREE.Group(), T = TABLE;
  const wood = F.wood(MAHOGANY, 430 + n, 0.3, 0.9);
  const lay = 1.75; // layout length, the rest is the wheel end
  g.add(M(rbox(T.L, 0.08, T.Wd, 0.03), wood, { at: [0, T.H - 0.05, 0] }));
  g.add(M(new THREE.PlaneGeometry(lay, T.Wd - 0.18), mapped(layoutTex(n), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [-T.L / 2 + lay / 2 + 0.06, T.H - 0.005, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(T.L - lay - 0.16, T.Wd - 0.18), matte(FELT, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [T.L / 2 - (T.L - lay - 0.16) / 2 - 0.08, T.H - 0.006, 0], cast: false }));
  // padded leather rail round the edge, a brass strip under it
  const leather = new THREE.MeshPhysicalMaterial({ color: '#4a1c16', roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  for (const s of [-1, 1]) {
    g.add(M(rbox(T.L + 0.04, 0.07, 0.1, 0.035), leather, { at: [0, T.H + 0.01, s * (T.Wd / 2 - 0.03)] }));
    g.add(M(rbox(0.1, 0.07, T.Wd, 0.035), leather, { at: [s * (T.L / 2 - 0.03), T.H + 0.01, 0] }));
    g.add(M(rbox(T.L + 0.02, 0.018, 0.012, 0.004), brass(0.2), { at: [0, T.H - 0.06, s * (T.Wd / 2 + 0.005)] }));
  }
  // apron and six turned legs with brass shoes
  g.add(M(rbox(T.L - 0.12, 0.16, T.Wd - 0.12, 0.02), wood, { at: [0, T.H - 0.16, 0] }));
  const legGeo = lathe([[0.045, 0], [0.05, 0.04], [0.032, 0.12], [0.04, 0.3], [0.028, 0.48], [0.05, 0.56], [0.045, T.H - 0.2]], 18);
  for (const x of [-T.L / 2 + 0.16, 0, T.L / 2 - 0.16]) for (const z of [-T.Wd / 2 + 0.14, T.Wd / 2 - 0.14]) {
    g.add(M(legGeo, wood, { at: [x, 0, z] }), M(cyl(0.05, 0.04, 14), brass(0.2), { at: [x, 0.02, z] }));
  }
  // the wheel well (a brass ring the wheel sits in)
  g.add(M(band(0.545, 0.03, 0.01, 64), brass(0.2), { at: [T.wheelX, T.H + 0.0, 0] }));
  // the table plaque on a brass stand at the left end
  const pl = new THREE.Group();
  pl.add(M(new THREE.PlaneGeometry(0.34, 0.133), mapped(plaqueTex(`TABLE ${n}`), 0.5), { at: [0, 0.2, 0.012], cast: false }));
  pl.add(M(rbox(0.37, 0.16, 0.02, 0.006), brass(0.2), { at: [0, 0.2, 0] }), M(cyl(0.008, 0.13, 8), brass(0.2), { at: [0, 0.06, -0.01] }), M(cyl(0.05, 0.012, 16), brass(0.2), { at: [0, 0.006, -0.01] }));
  pl.position.set(-T.L / 2 + 0.24, T.H + 0.045, -T.Wd / 2 + 0.2);
  pl.rotation.y = 0.15;
  g.add(pl);
  // the bank's chips in front of the croupier (the far long side, near the wheel)
  [['#c8262c', 12], ['#2b5fae', 9], ['#f0c03a', 14], ['#efe6d6', 10], ['#2f8a4c', 7]].forEach(([col, k], i) => {
    const s = chipStack(k, col, 300 + n * 10 + i);
    s.position.set(0.05 + i * 0.075, T.H + 0.004, -T.Wd / 2 + 0.2);
    g.add(s);
  });
  return { g, wheelAt: [T.wheelX, T.H - 0.04, 0] };
}

// ---- chips -----------------------------------------------------------------------------------------------------
const chipTex = new Map();
function chipMat(color) {
  if (!chipTex.has(color)) {
    const t = canvasTex(256, 32, (c, w, h) => {
      c.fillStyle = color; c.fillRect(0, 0, w, h);
      c.fillStyle = '#f6efdc';
      for (let i = 0; i < 6; i++) c.fillRect(i * (w / 6) + 8, 0, 14, h);
    });
    chipTex.set(color, [new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.35, clearcoat: 0.8 }), paint(color, { roughness: 0.3 }), paint(color, { roughness: 0.3 })]);
  }
  return chipTex.get(color);
}
export const CHIP = { r: 0.03, h: 0.009 };
const chipGeo = cyl(CHIP.r, CHIP.h, 20);
export function chipStack(n, color = '#c8262c', seed = 1) {
  const g = new THREE.Group(), r = rng(seed), m = chipMat(color);
  for (let i = 0; i < n; i++) {
    const c = new THREE.Mesh(chipGeo, m);
    c.castShadow = c.receiveShadow = true;
    c.position.set((r() - 0.5) * 0.005, CHIP.h * (i + 0.5), (r() - 0.5) * 0.005);
    c.rotation.y = r() * 6;
    g.add(c);
  }
  g.userData.chips = g.children;
  return g;
}
// a stack whose height is set by time: show(k) shows k chips
export function liveStack(max, color, seed = 1) {
  const s = chipStack(max, color, seed);
  s.userData.show = (k) => s.children.forEach((c, i) => { c.visible = i < k; });
  return s;
}

// ---- held props (they carry the ink line) ------------------------------------------------------------------------
export function rake() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.009, 0.9, 8), matte('#d8b67a', 0.6), { at: [0, 0.45, 0] }), 0.008));
  g.add(ink(M(rbox(0.16, 0.03, 0.014, 0.005), matte('#d8b67a', 0.6), { at: [0, 0.905, 0] }), 0.008));
  return g;
}
export function notebook(seed = 1) {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.16, 0.012, 0.22, 0.004), matte(['#3b4f7a', '#7a3530', '#2f5a42'][seed % 3], 0.7)), 0.01));
  const page = canvasTex(256, 352, (c, w, h) => {
    const r = rng(seed + 50);
    c.fillStyle = '#f6f0de'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(80,110,160,0.4)'; c.lineWidth = 2;
    for (let y = 30; y < h; y += 26) { c.beginPath(); c.moveTo(10, y); c.lineTo(w - 10, y); c.stroke(); }
    c.fillStyle = '#2a2430'; c.font = `20px ${F.TYPE}`;
    for (let y = 26; y < h - 10; y += 26) c.fillText(Array.from({ length: 5 }, () => Math.floor(r() * 37)).join('  '), 16, y);
  });
  g.add(M(new THREE.PlaneGeometry(0.145, 0.2), mapped(page, 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.007, 0], cast: false }));
  return g;
}
export const pencil = () => G(M(cyl(0.006, 0.13, 6), paint('#f0b83a')), M(new THREE.ConeGeometry(0.006, 0.02, 6), matte('#e8cfa6', 0.8), { at: [0, 0.075, 0] }));

// ---- the hall's dressing ----------------------------------------------------------------------------------------------
export const gold = (r = 0.22) => brass(r);
// a two-tier chandelier hanging from a chain; bulbs glow. Returns the group; userData.bulb is its light point.
export function chandelier({ drop = 2.2, r = 0.7, seed = 1 } = {}) {
  const g = new THREE.Group(), rr = rng(seed);
  g.add(M(cyl(0.012, drop, 6), matte('#3a2e24', 0.5), { at: [0, drop / 2 + 0.3, 0], cast: false }));
  g.add(M(lathe([[0, -0.45], [0.09, -0.38], [0.05, -0.2], [0.12, 0], [0.06, 0.15], [0.03, 0.3], [0, 0.32]], 20), gold(0.15), { cast: false }));
  const bulb = glow('#ffe7b0', 2.6), crystal = glass('#f4f0ff', 0.55);
  for (const [tier, n, rad, y] of [[0, 10, r, -0.12], [1, 6, r * 0.55, 0.12]]) {
    g.add(M(new THREE.TorusGeometry(rad, 0.018, 8, 48), gold(0.18), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + tier * 0.3, x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      g.add(M(pipe([[0, y - 0.1, 0], [x * 0.5, y - 0.16, z * 0.5], [x, y, z]], 0.01, 6, 10), gold(0.18), { cast: false }));
      g.add(M(lathe([[0.035, 0], [0.04, 0.02], [0.02, 0.04]], 12), gold(0.15), { at: [x, y, z], cast: false }));
      g.add(M(cyl(0.014, 0.09, 8), matte('#f6eedc', 0.5), { at: [x, y + 0.075, z], cast: false }));
      g.add(M(new THREE.SphereGeometry(0.03, 10, 8), bulb, { at: [x, y + 0.14, z], cast: false }));
      const cr = M(new THREE.OctahedronGeometry(0.026, 0), crystal, { at: [x * 1.02, y - 0.09 - rr() * 0.05, z * 1.02], cast: false });
      cr.scale.set(0.6, 1.4, 0.6);
      g.add(cr);
    }
  }
  return g;
}
export function palm(h = 2.2, seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(lathe([[0, 0], [0.22, 0], [0.3, 0.42], [0.33, 0.46], [0.29, 0.48], [0, 0.46]], 24), paint('#2f5a8a', { roughness: 0.3 })));
  g.add(M(band(0.31, 0.04, 0.012, 32), gold(0.2), { at: [0, 0.4, 0] }));
  g.add(M(cyl(0.05, h * 0.55, 8, 0.07), matte('#7a5a3a', 0.9), { at: [0, 0.46 + h * 0.27, 0] }));
  const leaf = ['#3f7a3c', '#4f8a44', '#356a34'];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283 + r(), l = 0.7 + r() * 0.4, top = 0.46 + h * 0.55;
    g.add(M(pipe([[0, top, 0], [Math.cos(a) * l * 0.5, top + 0.35, Math.sin(a) * l * 0.5], [Math.cos(a) * l, top + 0.05 - r() * 0.2, Math.sin(a) * l]], 0.045, 6, 12), matte(leaf[i % 3], 0.75)));
  }
  return g;
}
export function column(h = 6.4, r = 0.28) {
  const g = new THREE.Group();
  const marble = new THREE.MeshPhysicalMaterial({ color: '#e9dcc4', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 });
  g.add(M(rbox(r * 2.6, 0.4, r * 2.6, 0.04), marble, { at: [0, 0.2, 0] }));
  g.add(M(cyl(r, h - 1.1, 24), marble, { at: [0, 0.4 + (h - 1.1) / 2, 0] }));
  for (const y of [0.45, h - 0.7]) g.add(M(band(r, 0.08, 0.025, 24), gold(0.2), { at: [0, y, 0] }));
  g.add(M(lathe([[r, 0], [r * 1.5, 0.3], [r * 1.6, 0.4], [r * 1.6, 0.46]], 24), gold(0.25), { at: [0, h - 0.7, 0] }));
  g.add(M(rbox(r * 3.4, 0.24, r * 3.4, 0.03), marble, { at: [0, h - 0.12, 0] }));
  return g;
}
export function stanchion() {
  return G(M(cyl(0.12, 0.03, 18), gold(0.2), { at: [0, 0.015, 0] }), M(cyl(0.02, 0.9, 10), gold(0.18), { at: [0, 0.47, 0] }), M(new THREE.SphereGeometry(0.04, 12, 10), gold(0.15), { at: [0, 0.94, 0] }));
}
// a velvet rope sagging between two points
export function rope(a, b) {
  const mid = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.22, (a[2] + b[2]) / 2];
  return M(pipe([a, mid, b], 0.022, 8, 16), new THREE.MeshPhysicalMaterial({ color: '#9a1a26', roughness: 0.5, sheen: 1, sheenColor: '#ff6070' }));
}
// a hanging curtain: a wavy sheet in velvet
export function curtain(w = 1.6, h = 5, color = '#8e1c2a') {
  const geo = new THREE.PlaneGeometry(w, h, 40, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.06 * Math.sin((p.getX(i) / w) * Math.PI * 14));
  geo.computeVertexNormals();
  const m = M(geo, new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, sheen: 1, sheenColor: '#ff7a80', side: THREE.DoubleSide }));
  m.position.y = h / 2;
  const g = G(m, M(cyl(0.035, w + 0.3, 10), gold(0.2), { at: [0, h + 0.04, 0], rot: [0, 0, Math.PI / 2] }));
  return g;
}
