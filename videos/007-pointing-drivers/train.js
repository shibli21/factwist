// 007 hero prop: a Japanese commuter train (white with a green stripe) whose lead car has a detailed cab. The cab is
// drawn open on the driver's side above the waist (a cutaway, like a toy), so the camera can see the driver, the
// instruments and the line ahead together.
//
//   const tr = makeTrain({ cars: 2 });     nose along +x at x = 0, rail top at y = 0, centred on z = 0
//   tr.userData.seat            [x, y, z] where the driver sits (root of a seated stickman, facing +x: yaw PI/2)
//   tr.userData.trainer         [x, y, z] where someone stands behind the driver
//   tr.userData.lever           Object3D on the controller's grip (a hand can reach it)
//   tr.userData.speedo          Object3D at the speedometer's face (to point at)
//   tr.userData.setSpeed(kmh)   the needle;   setLever(k)  -1 (emergency brake) .. 0 .. 1 (full power)
//   tr.userData.roll(metres)    turns every wheel;   tick(t)  the pocket watch and the indicator lamps
//   tr.userData.wheelSpots      front-bogie wheel contacts (train space), for brake sparks
// Hero detail: speedometer with bezel, glass and needle; two pressure gauges; indicator lamps; push buttons and an
// emergency mushroom; the one-handle controller with its notch plate; a pocket watch in its holder; the timetable
// card; a radio handset on a curly cord; wipers, sun visor, headlights, tail lights, destination sign, coupler,
// skirt, bogies with coil springs, doors, roof air conditioners, a pantograph.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng } from '@kit/toy/parts.js';
import { TRAIN_WHITE, TRAIN_GREEN, TRAIN_DARK } from './props.js';

export const FLOOR = 1.15, BOT = 0.95, TOP = 3.62, WID = 2.9, CAB = 2.55, CAR = 20, GAP = 0.8;
const HW = WID / 2;
const FONT = '800 {s}px Poppins, "Arial Black", sans-serif';
const f = (s) => FONT.replace('{s}', s);

// ---- textures -----------------------------------------------------------------------------
function speedoTex() {
  return canvasTex(512, 512, (c, w, h) => {
    const cx = w / 2, cy = h / 2;
    c.fillStyle = '#101216'; c.beginPath(); c.arc(cx, cy, 250, 0, 6.283); c.fill();
    // 0..120 km/h over 270 degrees, from bottom left round the top to bottom right
    const A = (v) => Math.PI * 0.75 + (v / 120) * Math.PI * 1.5;
    c.strokeStyle = '#e0453a'; c.lineWidth = 16; c.beginPath(); c.arc(cx, cy, 214, A(95), A(120)); c.stroke();
    c.strokeStyle = '#f4f1e8';
    for (let v = 0; v <= 120; v += 5) {
      const a = A(v), big = v % 20 === 0;
      c.lineWidth = big ? 8 : 4;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * (big ? 186 : 200), cy + Math.sin(a) * (big ? 186 : 200)); c.lineTo(cx + Math.cos(a) * 228, cy + Math.sin(a) * 228); c.stroke();
    }
    c.fillStyle = '#f4f1e8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = f(44);
    for (let v = 0; v <= 120; v += 20) { const a = A(v); c.fillText(String(v), cx + Math.cos(a) * 146, cy + Math.sin(a) * 146); }
    c.font = f(30); c.fillStyle = '#9fd6ff'; c.fillText('km/h', cx, cy + 120);
  });
}
function gaugeTex(label, red) {
  return canvasTex(256, 256, (c, w, h) => {
    const cx = 128, cy = 128;
    c.fillStyle = '#f4f1e8'; c.beginPath(); c.arc(cx, cy, 124, 0, 6.283); c.fill();
    const A = (k) => Math.PI * 0.75 + k * Math.PI * 1.5;
    c.strokeStyle = red; c.lineWidth = 12; c.beginPath(); c.arc(cx, cy, 100, A(0.75), A(1)); c.stroke();
    c.strokeStyle = '#1c1b22';
    for (let i = 0; i <= 10; i++) { const a = A(i / 10); c.lineWidth = i % 5 ? 3 : 6; c.beginPath(); c.moveTo(cx + Math.cos(a) * 88, cy + Math.sin(a) * 88); c.lineTo(cx + Math.cos(a) * 112, cy + Math.sin(a) * 112); c.stroke(); }
    c.fillStyle = '#1c1b22'; c.textAlign = 'center'; c.font = f(34); c.fillText(label, cx, cy + 62);
  });
}
function watchTex() {
  return canvasTex(256, 256, (c) => {
    c.fillStyle = '#f7f2e2'; c.beginPath(); c.arc(128, 128, 126, 0, 6.283); c.fill();
    c.fillStyle = '#1c1b22'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = f(30);
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * 6.283 - Math.PI / 2; c.fillText(String(i), 128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98); }
    c.strokeStyle = '#c2242a'; c.lineWidth = 3; c.beginPath(); c.arc(128, 128, 76, 0, 6.283); c.stroke();
  });
}
function timetableTex() {
  return canvasTex(256, 360, (c, w, h) => {
    const r = rng(17);
    c.fillStyle = '#f6f3ea'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1d6b40'; c.fillRect(0, 0, w, 44);
    c.fillStyle = '#ffffff'; c.font = f(26); c.textBaseline = 'middle'; c.fillText('TRAIN 742', 14, 23);
    c.strokeStyle = 'rgba(30,30,40,0.35)'; c.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const y = 70 + i * 32;
      c.beginPath(); c.moveTo(10, y + 14); c.lineTo(w - 10, y + 14); c.stroke();
      c.fillStyle = '#2a2430';
      c.fillRect(14, y - 4, 60 + r() * 50, 8);
      c.font = f(20); c.fillText(`${6 + Math.floor(i / 3)}:${String(10 + i * 4).padStart(2, '0')}`, w - 74, y);
    }
  });
}
function destTex() {
  return canvasTex(512, 96, (c, w, h) => {
    c.fillStyle = '#0c0d10'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ff9d2e'; c.font = f(56); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('LOCAL  MIDORI', w / 2, h / 2 + 3);
  });
}
function plateTex(n) {
  return canvasTex(256, 96, (c, w, h) => {
    c.fillStyle = '#f4f1e8'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1d6b40'; c.font = f(64); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(n, w / 2, h / 2 + 4);
  });
}
function notchTex() {
  return canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#1c1e24'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f4f1e8'; c.font = f(22); c.textAlign = 'center';
    ['EB', 'B', 'N', 'P'].forEach((t, i) => { c.fillStyle = i === 0 ? '#ff5a4a' : '#f4f1e8'; c.fillText(t, 36 + i * 62, 40); });
    c.fillStyle = '#f0b83a'; for (let i = 0; i < 9; i++) c.fillRect(24 + i * 25, 70, 6, 30);
  });
}
function grilleTex() {
  return canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#b9bdc2'; c.fillRect(0, 0, w, h); c.fillStyle = '#7d8288'; for (let y = 6; y < h; y += 12) c.fillRect(6, y, w - 12, 5); }, { repeat: [3, 2] });
}

// a round instrument: face, bezel, glass, needle. Faces +z, centre at the origin. Returns { g, needle }
function dial(r, tex, { bez = brass(0.2), needle = '#e0453a' } = {}) {
  const g = new THREE.Group();
  g.add(M(cyl(r * 1.08, 0.04, 32), matte('#15161b', 0.5), { at: [0, 0, -0.02], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.18 }), { at: [0, 0, 0.002], cast: false }));
  g.add(M(new THREE.TorusGeometry(r * 1.02, r * 0.08, 10, 40), bez, { at: [0, 0, 0.012] }));
  const n = new THREE.Group();
  n.position.z = 0.012;
  n.add(M(rbox(r * 0.07, r * 0.86, 0.006, 0.003), paint(needle, { roughness: 0.3 }), { at: [0, r * 0.36, 0], cast: false }));
  n.add(M(cyl(r * 0.1, 0.012, 14), steel(0.2), { rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(n);
  g.add(M(new THREE.SphereGeometry(r, 24, 8, 0, Math.PI * 2, 0, 0.5), glass('#e8f4ff', 0.14), { at: [0, 0, -r * 0.86], rot: [Math.PI / 2, 0, 0], cast: false }));
  return { g, needle: n };
}

// ---- bogie ----------------------------------------------------------------------------------
function bogie(wheels) {
  const g = new THREE.Group(), frame = paint('#2a2d33', { roughness: 0.5, clearcoat: 0.3 }), dk = matte('#1c1d22', 0.7);
  for (const z of [-0.88, 0.88]) {
    g.add(M(rbox(2.9, 0.26, 0.18, 0.05), frame, { at: [0, 0.62, z] }));
    for (const x of [-1.05, 1.05]) {
      g.add(M(rbox(0.36, 0.3, 0.22, 0.04), frame, { at: [x, 0.43, z] })); // axle box
      for (let k = 0; k < 4; k++) g.add(M(new THREE.TorusGeometry(0.09, 0.022, 6, 14), steel(0.4), { at: [x, 0.62 + 0.035 + k * 0.04, z], rot: [Math.PI / 2, 0, 0], cast: false }));
      g.add(M(cyl(0.06, 0.16, 10), paint('#c44140', { roughness: 0.4 }), { at: [x * 0.55, 0.48, z], rot: [Math.PI / 2, 0, 0] })); // brake cylinder
    }
  }
  g.add(M(rbox(0.5, 0.22, 1.9, 0.04), frame, { at: [0, 0.66, 0] }));
  g.add(M(rbox(0.7, 0.16, 1.2, 0.04), dk, { at: [0, 0.86, 0] }));
  const wm = matte('#2f3036', 0.5), tread = steel(0.22);
  for (const x of [-1.05, 1.05]) {
    const w = new THREE.Group();
    w.position.set(x, 0.43, 0);
    w.add(M(cyl(0.06, 1.5, 10), steel(0.35), { rot: [Math.PI / 2, 0, 0] }));
    for (const z of [-0.533, 0.533]) {
      w.add(M(cyl(0.43, 0.1, 28), wm, { at: [0, 0, z], rot: [Math.PI / 2, 0, 0] }));
      w.add(M(new THREE.TorusGeometry(0.42, 0.035, 8, 30), tread, { at: [0, 0, z + Math.sign(z) * 0.03] }));
      for (let i = 0; i < 6; i++) w.add(M(cyl(0.025, 0.04, 6), dk, { at: [Math.cos(i) * 0.24, Math.sin(i) * 0.24, z + Math.sign(z) * 0.05], rot: [Math.PI / 2, 0, 0], cast: false }));
    }
    g.add(w);
    wheels.push(w);
  }
  return g;
}

// ---- a car body from x0 (rear) to x1 (front) -------------------------------------------------------
function carBody(g, x0, x1, { doors, number, panto = false, wheels, bogies = null }) {
  const L = x1 - x0, cx = (x0 + x1) / 2;
  const white = paint(TRAIN_WHITE, { roughness: 0.22 }), green = paint(TRAIN_GREEN), dgreen = paint(TRAIN_DARK);
  const dark = paint('#1f2a33', { roughness: 0.06 }), doorM = steel(0.3), roof = paint('#a9adb2', { roughness: 0.45, clearcoat: 0.3 });
  g.add(M(rbox(L, TOP - BOT, WID, 0.16), white, { at: [cx, (TOP + BOT) / 2, 0] }));
  g.add(M(rbox(L + 0.01, 0.16, WID + 0.02, 0.02), green, { at: [cx, 1.55, 0] }));
  g.add(M(rbox(L + 0.01, 0.06, WID + 0.02, 0.02), dgreen, { at: [cx, 1.42, 0] }));
  g.add(M(rbox(L + 0.01, 0.07, WID + 0.02, 0.02), green, { at: [cx, 3.36, 0] }));
  g.add(M(rbox(L - 0.2, 0.2, WID - 0.2, 0.08), roof, { at: [cx, TOP + 0.04, 0] }));
  // doors and windows on both sides
  const gaps = [x0 + 0.3, ...doors.map((d) => [d - 0.7, d + 0.7]).flat(), x1 - 0.3];
  for (const s of [-1, 1]) {
    const z = s * (HW + 0.004);
    for (const d of doors) {
      for (const k of [-1, 1]) {
        g.add(M(rbox(0.64, 1.98, 0.03, 0.01), doorM, { at: [d + k * 0.33, FLOOR + 1.0, z] }));
        g.add(M(rbox(0.36, 0.8, 0.035, 0.03), dark, { at: [d + k * 0.33, FLOOR + 1.45, z] }));
      }
      g.add(M(rbox(1.42, 0.06, 0.036, 0.01), iron(0.4), { at: [d, FLOOR + 2.02, z] }));
      g.add(M(new THREE.PlaneGeometry(0.5, 0.12), glow('#ff9d2e', 1.6), { at: [d, FLOOR + 2.2, z + s * 0.02], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
    }
    for (let i = 0; i < gaps.length; i += 2) {
      const a = gaps[i], b = gaps[i + 1], n = Math.max(1, Math.round((b - a) / 1.7));
      for (let k = 0; k < n; k++) {
        const w0 = a + ((b - a) * k) / n + 0.12, w1 = a + ((b - a) * (k + 1)) / n - 0.12;
        if (w1 - w0 < 0.5) continue;
        g.add(M(rbox(w1 - w0, 0.98, 0.035, 0.05), dark, { at: [(w0 + w1) / 2, 2.62, z] }));
      }
    }
    g.add(M(new THREE.PlaneGeometry(0.7, 0.26), mapped(plateTex(number), 0.5), { at: [x1 - 3.0, 1.82, z + s * 0.02], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  }
  // under the floor: equipment boxes; the two bogies
  for (const [x, w] of [[cx - 4.2, 2.6], [cx, 3.2], [cx + 4.2, 2.2]]) g.add(M(rbox(w, 0.5, 2.1, 0.04), matte('#34373e', 0.6), { at: [x, BOT - 0.26, 0] }));
  for (const x of bogies || [x0 + 2.8, x1 - 2.8]) g.add(at(bogie(wheels), x, 0, 0));
  // roof: two air conditioners with grilles, vents
  const gr = grilleTex();
  for (const x of [cx - 4.5, cx + 4.5]) {
    g.add(M(rbox(2.8, 0.36, 1.9, 0.12), paint('#c9cdd1', { roughness: 0.35 }), { at: [x, TOP + 0.32, 0] }));
    g.add(M(new THREE.PlaneGeometry(2.2, 1.4), mapped(gr, 0.6), { at: [x, TOP + 0.505, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  }
  if (panto) {
    const b = new THREE.Group();
    b.position.set(cx, TOP + 0.14, 0);
    for (const z of [-0.6, 0.6]) for (const x of [-0.5, 0.5]) b.add(M(cyl(0.06, 0.2, 10), paint('#8a4a2a', { roughness: 0.3 }), { at: [x, 0.1, z] }));
    b.add(M(rbox(1.2, 0.08, 1.4, 0.02), iron(0.4), { at: [0, 0.22, 0] }));
    // a single-arm pantograph up to the wire (5.0 m above the rail)
    const knee = [-0.95, 0.9], head = [0.1, 5.0 - (TOP + 0.14)];
    b.add(M(pipe([[0.4, 0.26, 0], [knee[0], knee[1], 0]], 0.04, 8, 4), steel(0.3)));
    b.add(M(pipe([[knee[0], knee[1], 0], [head[0], head[1] - 0.06, 0]], 0.03, 8, 4), steel(0.3)));
    b.add(M(rbox(0.12, 0.06, 1.7, 0.02), iron(0.5), { at: [head[0], head[1] - 0.03, 0] }));
    for (const z of [-0.85, 0.85]) b.add(M(pipe([[head[0], head[1] - 0.03, z], [head[0] - 0.12, head[1] - 0.2, z * 1.1]], 0.02, 6, 4), steel(0.3)));
    g.add(b);
  }
}

// ---- the train ---------------------------------------------------------------------------------
export function makeTrain({ cars = 2, detail = true } = {}) {
  const g = new THREE.Group(), wheels = [];
  const white = paint(TRAIN_WHITE, { roughness: 0.22 }), green = paint(TRAIN_GREEN), dgreen = paint(TRAIN_DARK);
  const black = paint('#15161b', { roughness: 0.3 }), inner = paint('#c9ced2', { roughness: 0.5, clearcoat: 0.3 }), consoleM = paint('#46515b', { roughness: 0.4, clearcoat: 0.4 });
  const ud = {};

  // lead car body behind the cab; the cars after it
  carBody(g, -CAR, -CAB, { doors: [-4.4, -9.0, -13.6, -18.2], number: '7001', wheels, bogies: [-2.8, -CAR + 2.8] });
  for (let k = 1; k < cars; k++) {
    const x1 = -CAR - GAP - (k - 1) * (CAR + GAP), x0 = x1 - CAR;
    carBody(g, x0, x1, { doors: [x1 - 2.8, x1 - 7.6, x1 - 12.4, x1 - 17.2], number: `700${k + 1}`, panto: k === 1, wheels });
    g.add(M(rbox(GAP + 0.4, 2.2, 1.3, 0.1), matte('#2a2b30', 0.8), { at: [x1 + GAP / 2, FLOOR + 1.1, 0] }));
  }
  // the lead car's front bogie sits under the cab
  ud.wheelSpots = [-1.75, 0.35].flatMap((dx) => [-0.533, 0.533].map((z) => [-2.8 + dx, 0.02, z]));

  // ================= the cab: x from -CAB to 0 =================
  const cab = new THREE.Group();
  g.add(cab);
  const box = (w, h, d, mat, x, y, z, r = 0.03) => cab.add(M(rbox(w, h, d, r), mat, { at: [x, y, z] }));
  // floor and the body below it
  box(CAB, FLOOR - BOT, WID, white, -CAB / 2, (FLOOR + BOT) / 2, 0, 0.12);
  box(CAB - 0.1, 0.04, WID - 0.14, matte('#3a3d44', 0.8), -CAB / 2, FLOOR + 0.02, 0, 0.01);
  // front lower panel, its stripe, lights, number, coupler and skirt
  box(0.32, 2.05 - BOT, WID, white, -0.12, (2.05 + BOT) / 2, 0, 0.14);
  box(0.34, 0.16, WID + 0.01, green, -0.12, 1.55, 0, 0.02);
  box(0.34, 0.06, WID + 0.01, dgreen, -0.12, 1.42, 0, 0.02);
  for (const s of [-1, 1]) {
    box(0.06, 0.26, 0.5, steel(0.2), 0.05, 1.8, s * 0.95, 0.04);
    for (const dz of [-0.12, 0.12]) cab.add(M(new THREE.CircleGeometry(0.085, 20), glow('#fff2cf', 2.4), { at: [0.083, 1.8, s * 0.95 + dz], rot: [0, Math.PI / 2, 0], cast: false }));
    cab.add(M(rbox(0.04, 0.1, 0.3, 0.02), paint('#9a1e1e', { roughness: 0.15 }), { at: [0.05, 1.22, s * 1.05], cast: false }));
  }
  cab.add(M(new THREE.PlaneGeometry(0.5, 0.19), mapped(plateTex('7001'), 0.5), { at: [0.042, 1.82, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  box(0.04, 0.12, 0.5, matte('#1c1d22', 0.6), 0.04, 1.22, 0, 0.02); // horn grille
  const coupler = G(M(cyl(0.08, 0.55, 12), steel(0.3), { at: [0.25, 0, 0], rot: [0, 0, Math.PI / 2] }), M(rbox(0.22, 0.3, 0.34, 0.04), iron(0.4), { at: [0.55, 0, 0] }), M(rbox(0.06, 0.2, 0.2, 0.02), steel(0.25), { at: [0.67, 0, 0] }));
  at(coupler, 0, 0.82, 0);
  cab.add(coupler);
  cab.add(M(rbox(0.1, 0.5, WID - 0.3, 0.03), paint('#2a2d33', { roughness: 0.4 }), { at: [0.12, 0.62, 0], rot: [0, 0, 0.35] }));
  // windscreen: glass in a black mask, an off-centre pillar, wipers; destination sign above
  const glassM = glass('#cfe6f2', 0.13);
  cab.add(M(new THREE.PlaneGeometry(WID - 0.2, 1.1), glassM, { at: [-0.04, 2.6, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  box(0.14, 0.08, WID, black, -0.06, 2.03, 0, 0.02);
  box(0.14, 0.1, WID, black, -0.06, 3.17, 0, 0.02);
  box(0.14, 1.2, 0.1, black, -0.06, 2.6, HW - 0.05, 0.02);
  box(0.14, 1.2, 0.1, black, -0.06, 2.6, -HW + 0.05, 0.02);
  box(0.12, 1.2, 0.08, black, -0.06, 2.6, 0.42, 0.02);
  for (const [z, a] of [[-0.95, 1.38], [0.95, -1.38]]) {
    const wp = new THREE.Group();
    wp.position.set(0.02, 2.12, z);
    wp.rotation.x = a;
    wp.add(M(rbox(0.02, 0.72, 0.025, 0.008), black, { at: [0, 0.36, 0] }), M(rbox(0.025, 0.6, 0.012, 0.004), steel(0.3), { at: [0.012, 0.42, 0] }), M(cyl(0.025, 0.03, 10), steel(0.3), { rot: [0, 0, Math.PI / 2] }));
    cab.add(wp);
  }
  box(0.16, TOP - 3.22, WID, white, -0.1, (TOP + 3.22) / 2, 0, 0.1);
  box(0.03, 0.2, 1.3, black, 0.0, 3.4, 0, 0.02);
  cab.add(M(new THREE.PlaneGeometry(1.2, 0.18), glow('#ffffff', 1.0), { at: [0.017, 3.4, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  cab.children[cab.children.length - 1].material = new THREE.MeshBasicMaterial({ map: destTex(), color: new THREE.Color(1.6, 1.6, 1.6) });
  // roof and ceiling, a ceiling lamp, a horn and an antenna on top
  box(CAB + 0.02, 0.22, WID, paint('#a9adb2', { roughness: 0.45, clearcoat: 0.3 }), -CAB / 2, TOP + 0.03, 0, 0.1);
  box(CAB - 0.2, 0.03, WID - 0.2, inner, -CAB / 2, TOP - 0.1, 0, 0.01);
  cab.add(M(rbox(0.6, 0.03, 0.22, 0.01), glow('#fff6e0', 1.4), { at: [-1.4, TOP - 0.125, 0.15], cast: false }));
  cab.add(M(cyl(0.07, 0.3, 12, 0.11), steel(0.3), { at: [-0.8, TOP + 0.26, 0.6], rot: [0, 0, Math.PI / 2] }));
  cab.add(M(cyl(0.012, 0.5, 6), iron(0.4), { at: [-1.8, TOP + 0.4, -0.8] }));
  // right wall (+z): a real window opening with glass, the cab door, grab rail and step outside
  const RZ = HW - 0.04;
  box(CAB, 2.12 - FLOOR, 0.08, white, -CAB / 2, (FLOOR + 2.12) / 2, RZ, 0.02);
  box(CAB, TOP - 3.08, 0.08, white, -CAB / 2, (TOP + 3.08) / 2, RZ, 0.02);
  box(0.34, 0.96, 0.08, white, -0.17, 2.6, RZ, 0.02);
  box(0.7, 0.96, 0.08, white, -CAB + 0.35, 2.6, RZ, 0.02);
  cab.add(M(new THREE.PlaneGeometry(1.5, 0.96), glassM, { at: [-1.1, 2.6, RZ + 0.03], cast: false }));
  cab.add(M(rbox(0.02, 2.0, 0.012, 0.004), iron(0.4), { at: [-2.05, FLOOR + 1.0, HW + 0.005] }));
  cab.add(M(cyl(0.022, 1.2, 8), steel(0.25), { at: [-2.18, FLOOR + 1.1, HW + 0.08] }));
  cab.add(M(rbox(0.5, 0.04, 0.22, 0.01), steel(0.3), { at: [-2.18, 0.7, HW + 0.08] }));
  // left wall (-z, the driver's side): to the waist only, posts at the front and back, a header: the cutaway
  const LZ = -HW + 0.04;
  box(CAB, 2.0 - FLOOR, 0.08, white, -CAB / 2, (FLOOR + 2.0) / 2, LZ, 0.02);
  box(0.3, TOP - 2.0, 0.08, white, -0.15, (TOP + 2.0) / 2, LZ, 0.02);
  box(0.22, TOP - 2.0, 0.08, white, -CAB + 0.11, (TOP + 2.0) / 2, LZ, 0.02);
  box(CAB, TOP - 3.14, 0.08, white, -CAB / 2, (TOP + 3.14) / 2, LZ, 0.02);
  box(CAB, 0.05, 0.12, steel(0.25), -CAB / 2, 2.0, LZ, 0.02);
  box(CAB, 0.04, 0.12, steel(0.25), -CAB / 2, 3.14, LZ - 0.01, 0.02);
  for (const z of [LZ, RZ]) {
    box(CAB + 0.01, 0.16, 0.1, green, -CAB / 2, 1.55, z, 0.02);
    box(CAB + 0.01, 0.06, 0.1, dgreen, -CAB / 2, 1.42, z, 0.02);
    box(CAB + 0.01, 0.07, 0.1, green, -CAB / 2, 3.36, z, 0.02);
  }
  cab.add(M(cyl(0.02, 1.1, 8), steel(0.25), { at: [-2.3, FLOOR + 1.0, -HW - 0.07] }));
  // back partition with its door (dark window into the car), an extinguisher, a hook with a bag
  box(0.08, TOP - FLOOR, WID - 0.12, inner, -CAB + 0.04, (TOP + FLOOR) / 2, 0, 0.02);
  box(0.04, 2.0, 0.7, paint('#b9bec3', { roughness: 0.45 }), -CAB + 0.1, FLOOR + 1.0, 0.45, 0.02);
  box(0.03, 0.6, 0.4, paint('#1f2a33', { roughness: 0.06 }), -CAB + 0.125, FLOOR + 1.45, 0.45, 0.02);
  cab.add(M(cyl(0.012, 0.12, 8), steel(0.2), { at: [-CAB + 0.14, FLOOR + 1.0, 0.18], rot: [0, 0, Math.PI / 2] }));
  cab.add(M(cyl(0.07, 0.42, 14), paint('#c8312c'), { at: [-CAB + 0.16, FLOOR + 0.35, 1.05] }), M(cyl(0.03, 0.08, 8), iron(0.4), { at: [-CAB + 0.16, FLOOR + 0.6, 1.05] }));
  cab.add(M(rbox(0.12, 0.3, 0.34, 0.04), paint('#3a3a44', { roughness: 0.6 }), { at: [-CAB + 0.16, FLOOR + 1.35, -0.85] }));
  cab.add(M(cyl(0.015, 0.06, 6), steel(0.2), { at: [-CAB + 0.12, FLOOR + 1.53, -0.85], rot: [0, 0, Math.PI / 2] }));

  // ---- the driver's desk ----
  box(0.72, 0.68, WID - 0.16, consoleM, -0.46, FLOOR + 0.34, 0, 0.03);
  box(0.84, 0.05, WID - 0.16, paint('#2b3038', { roughness: 0.35 }), -0.5, FLOOR + 0.7, 0, 0.02);
  // the instrument cluster: tilted toward the driver (local +z' is its face, local +x' is the driver's right)
  const tilt = new THREE.Group();
  tilt.position.set(-0.42, FLOOR + 0.9, -0.72);
  tilt.rotation.y = -Math.PI / 2;
  cab.add(tilt);
  const panel = new THREE.Group();
  panel.rotation.x = -0.62;
  tilt.add(panel);
  panel.add(M(rbox(1.22, 0.5, 0.08, 0.03), paint('#252a31', { roughness: 0.3 }), { at: [0, 0, -0.04] }));
  panel.add(M(rbox(1.26, 0.04, 0.12, 0.01), steel(0.25), { at: [0, 0.27, -0.04] }));
  const sp = dial(0.13, speedoTex(), { bez: steel(0.18) });
  sp.g.position.set(-0.04, 0.02, 0.0);
  panel.add(sp.g);
  const gs = [['MR', '#e0453a'], ['BC', '#2f6fb3']].map(([lab, col], i) => { const d = dial(0.07, gaugeTex(lab, col), { needle: '#1c1b22' }); d.g.position.set(-0.4 + i * 0.17, 0.07, 0); panel.add(d.g); return d; });
  const lampCols = ['#3cff8a', '#3cff8a', '#ffc23a', '#9fd6ff', '#ff3b30', '#ffc23a'];
  const lamps = lampCols.map((c, i) => {
    const on = glow(c, 2.6), off = paint(new THREE.Color(c).multiplyScalar(0.22).getStyle(), { roughness: 0.15 });
    const m = M(new THREE.SphereGeometry(0.018, 12, 8), off, { at: [-0.5 + i * 0.07, -0.13, 0.008], cast: false });
    panel.add(m, M(new THREE.TorusGeometry(0.022, 0.006, 6, 14), steel(0.2), { at: [-0.5 + i * 0.07, -0.13, 0.004], cast: false }));
    return { m, on, off };
  });
  [['#2e9a5a', 0.22], ['#f0b83a', 0.29], ['#2f6fb3', 0.36], ['#e8e6e0', 0.43]].forEach(([c, x]) => panel.add(M(cyl(0.022, 0.03, 12), paint(c), { at: [x, -0.15, 0.012], rot: [Math.PI / 2, 0, 0] })));
  panel.add(M(cyl(0.045, 0.04, 16), paint('#d9342c', { roughness: 0.2 }), { at: [0.52, -0.14, 0.02], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.025, 0.04, 10), paint('#f0b83a'), { at: [0.52, -0.14, -0.005], rot: [Math.PI / 2, 0, 0] }));
  // the pocket watch in its holder, and the timetable card
  const watch = new THREE.Group();
  watch.position.set(0.24, 0.07, 0.01);
  panel.add(watch);
  watch.add(M(rbox(0.13, 0.15, 0.02, 0.02), brass(0.25), { at: [0, -0.01, -0.01] }));
  watch.add(M(cyl(0.048, 0.025, 24), brass(0.15), { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.01] }));
  watch.add(M(new THREE.CircleGeometry(0.042, 24), mapped(watchTex(), 0.4), { at: [0, 0, 0.0235], cast: false }));
  watch.add(M(cyl(0.008, 0.02, 8), brass(0.15), { at: [0, 0.055, 0.01] }), M(new THREE.TorusGeometry(0.012, 0.003, 6, 12), brass(0.15), { at: [0, 0.07, 0.01] }));
  const wh = [0.026, 0.036].map((l, i) => { const h = new THREE.Group(); h.position.z = 0.026; h.add(M(rbox(0.004, l, 0.002, 0.001), matte(i ? '#1c1b22' : '#c2242a', 0.5), { at: [0, l / 2, 0], cast: false })); watch.add(h); return h; });
  panel.add(M(rbox(0.17, 0.24, 0.015, 0.01), steel(0.3), { at: [0.43, 0.06, 0.0] }));
  panel.add(M(new THREE.PlaneGeometry(0.15, 0.21), mapped(timetableTex(), 0.6), { at: [0.43, 0.06, 0.009], cast: false }));
  // the right side of the desk: switches, a radio with its handset on a curly cord, a clipboard
  box(0.36, 0.14, 0.5, paint('#2b3038', { roughness: 0.4 }), -0.42, FLOOR + 0.8, 0.75, 0.03);
  for (let i = 0; i < 5; i++) cab.add(M(rbox(0.04, 0.03, 0.06, 0.008), steel(0.2), { at: [-0.32 + (i % 2) * 0.08, FLOOR + 0.88, 0.56 + i * 0.09] }));
  box(0.2, 0.08, 0.14, paint('#1c1d22', { roughness: 0.35 }), -0.5, FLOOR + 0.91, 1.12, 0.03);
  cab.add(M(rbox(0.06, 0.2, 0.06, 0.025), paint('#1c1d22', { roughness: 0.35 }), { at: [-0.56, FLOOR + 1.0, 1.25], rot: [0, 0, 0.2] }));
  const coil = [];
  for (let i = 0; i <= 40; i++) { const a = i * 0.9; coil.push([-0.56 + Math.cos(a) * 0.015, FLOOR + 0.9 - i * 0.004, 1.2 + Math.sin(a) * 0.015 - i * 0.002]); }
  cab.add(M(pipe(coil, 0.004, 4, 120), matte('#1c1d22', 0.6), { cast: false }));
  // the one-handle controller on the driver's left: pedestal, notch plate, lever with a T grip
  const CTL = [-1.0, FLOOR + 0.62, -1.16];
  box(0.36, 0.62, 0.26, consoleM, CTL[0], FLOOR + 0.31, CTL[2], 0.03);
  box(0.3, 0.16, 0.22, paint('#2b3038', { roughness: 0.35 }), CTL[0], CTL[1] + 0.08, CTL[2], 0.03);
  cab.add(M(new THREE.PlaneGeometry(0.28, 0.14), mapped(notchTex(), 0.5), { at: [CTL[0], CTL[1] + 0.165, CTL[2]], rot: [-Math.PI / 2, 0, 0], cast: false }));
  const lever = new THREE.Group();
  lever.position.set(CTL[0], CTL[1] + 0.16, CTL[2]);
  cab.add(lever);
  lever.add(M(cyl(0.016, 0.26, 10), steel(0.2), { at: [0, 0.13, 0] }));
  lever.add(M(cyl(0.03, 0.2, 14), paint('#1c1b22', { roughness: 0.3 }), { at: [0, 0.27, 0], rot: [Math.PI / 2, 0, 0] }));
  lever.add(M(new THREE.SphereGeometry(0.032, 12, 8), paint('#f4f1e8', { roughness: 0.25 }), { at: [0, 0.27, 0.11] }));
  const grip = new THREE.Object3D();
  grip.position.set(0, 0.27, 0.03);
  lever.add(grip);
  // the driver's seat: blue moquette on a steel post, a headrest and an armrest
  const SEAT = [-1.36, FLOOR, -0.72];
  const moq = paint('#2f5f8a', { roughness: 0.7, clearcoat: 0.1 });
  cab.add(M(cyl(0.05, 0.46, 12), steel(0.3), { at: [SEAT[0] - 0.05, FLOOR + 0.25, SEAT[2]] }), M(cyl(0.22, 0.04, 20), iron(0.4), { at: [SEAT[0] - 0.05, FLOOR + 0.03, SEAT[2]] }));
  cab.add(M(rbox(0.5, 0.1, 0.48, 0.04), moq, { at: [SEAT[0] - 0.04, FLOOR + 0.49, SEAT[2]] }));
  cab.add(M(rbox(0.09, 0.62, 0.46, 0.04), moq, { at: [SEAT[0] - 0.32, FLOOR + 0.86, SEAT[2]], rot: [0, 0, 0.12] }));
  cab.add(M(rbox(0.08, 0.18, 0.3, 0.04), moq, { at: [SEAT[0] - 0.38, FLOOR + 1.26, SEAT[2]], rot: [0, 0, 0.12] }));
  cab.add(M(rbox(0.36, 0.05, 0.07, 0.02), matte('#2b3038', 0.6), { at: [SEAT[0] - 0.08, FLOOR + 0.72, SEAT[2] + 0.3] }));
  // the dead-man pedal and a floor heater grille
  box(0.22, 0.06, 0.18, paint('#c8312c', { roughness: 0.35 }), -0.98, FLOOR + 0.06, -0.72, 0.02);
  box(0.03, 0.2, 0.9, iron(0.5), -0.83, FLOOR + 0.12, -0.6, 0.01);
  // a sun visor and a grab handle
  cab.add(M(rbox(0.02, 0.24, 0.62, 0.01), new THREE.MeshPhysicalMaterial({ color: '#3a2a1a', transparent: true, opacity: 0.55, roughness: 0.1 }), { at: [-0.22, 3.0, -0.72], rot: [0, 0, -0.35], cast: false }));
  cab.add(M(pipe([[-1.9, TOP - 0.12, -1.25], [-1.9, TOP - 0.32, -1.25], [-1.3, TOP - 0.32, -1.25], [-1.3, TOP - 0.12, -1.25]], 0.014, 6, 30), steel(0.2)));
  // light in the cab (no shadow), so the driver is lit even where the roof shades him
  const lamp = new THREE.PointLight('#fff1da', 2.4, 4.5, 2);
  lamp.position.set(-1.0, TOP - 0.45, -0.3);
  cab.add(lamp);

  // ---- marks and setters ----
  g.updateMatrixWorld(true);
  const speedo = new THREE.Object3D();
  sp.g.add(speedo);
  const SPEED_A = (v) => -(Math.PI * 0.75 + (Math.min(120, Math.max(0, v)) / 120) * Math.PI * 1.5) + Math.PI / 2;
  ud.seat = SEAT;
  ud.trainer = [-2.05, FLOOR, -0.12];
  ud.lever = grip;
  ud.speedo = speedo;
  ud.setSpeed = (v) => { sp.needle.rotation.z = SPEED_A(v) - Math.PI; gs[0].needle.rotation.z = -0.8; gs[1].needle.rotation.z = 0.4 - Math.min(1, v / 100) * 0.3; };
  ud.setLever = (k) => { lever.rotation.z = -0.5 * k; };
  ud.roll = (dist) => { for (const w of wheels) w.rotation.z = -dist / 0.43; };
  ud.tick = (t, alarm = 0) => {
    const mins = 6 * 60 + 42 + t / 60;
    wh[0].rotation.z = -((mins / 60) / 12) * Math.PI * 2;
    wh[1].rotation.z = -((mins % 60) / 60) * Math.PI * 2;
    lamps.forEach((L, i) => { const lit = i === 4 ? alarm > 0 && Math.floor(t * 6) % 2 === 0 : i < 4; L.m.material = lit ? L.on : L.off; });
  };
  ud.lamp = lamp;
  ud.length = CAR * cars + GAP * (cars - 1);
  ud.setSpeed(0); ud.setLever(0); ud.tick(0);
  g.userData = ud;
  return g;
}
