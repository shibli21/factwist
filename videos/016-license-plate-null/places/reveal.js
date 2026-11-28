// 016 place: the REVEAL. A dark showroom where the system is shown as toys, in ONE flight (CUT.s8):
//   a giant parking ticket on a stand, its LICENSE NO. box reading NO PLATE; UNPAID is stamped on it
//   it slides into a 1970s computer (tape reels spin, lamps flicker)
//   in front, fifteen toy cars on brass stands, each an x-ray with its own plate; a scan beam sweeps the rows and
//   one car lights up: the orange Datsun whose plate says NO PLATE. One match: his.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { xray, xrayMat } from '@kit/toy/labels.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { back } from '@kit/actor';
import { makeDatsun, FONT, HAND, once } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const fd = (P, L) => P.map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1], p[2] - L[i][2]));
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

const STAGE = {
  sunDir: dir(20, 48), sun: '#e6ecff', sunI: 3.0,
  top: '#101a3a', hor: '#34498e', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.7,
  haze: '#0d1430', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.9, exposure: 1.25, sat: 1.1,
};
const TKT = { x: -1.2, y: 1.35 }; // the giant ticket's centre (it faces +z)
const STAMP_T = W.unpaid2;
const FEED = [W.computer - 0.35, W.searched - 0.05]; // it slides into the computer
const SCAN = [W.searched, W.found]; // the beam sweeps the rows
const FOUND = W.found;

const bigTicket = () => once('bigTicket', () => canvasTex(640, 960, (c, w, h) => {
  c.fillStyle = '#fbf6e6'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#1d2f6b'; c.fillRect(0, 0, w, 120);
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(56); c.fillText('PARKING TICKET', w / 2, 62);
  c.textAlign = 'left';
  const field = (label, y, val, hot) => {
    c.fillStyle = hot ? '#d23b32' : '#2a2430'; c.font = FONT(32); c.fillText(label, 36, y);
    c.strokeStyle = hot ? '#d23b32' : '#8a8478'; c.lineWidth = hot ? 9 : 3; c.strokeRect(32, y + 24, w - 64, hot ? 130 : 76);
    if (val) { c.fillStyle = '#1d2f8a'; c.font = HAND(hot ? 92 : 44); c.fillText(val, 60, y + (hot ? 92 : 64)); }
  };
  field('DATE', 176, '5/14'); field('LOCATION', 306, 'Market St');
  field('LICENSE NO.', 446, 'NO PLATE', true);
  field('VIOLATION', 650, 'expired meter'); field('FINE', 780, '');
}));
const unpaidTex = () => once('unpaid', () => canvasTex(512, 200, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  c.strokeStyle = c.fillStyle = '#d2322a'; c.lineWidth = 14; c.strokeRect(10, 10, w - 20, h - 20);
  c.font = FONT(120); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('UNPAID', w / 2, h / 2 + 8);
  const r = (() => { let s = 5; return () => (s = (s * 9301 + 49297) % 233280) / 233280; })();
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 4, 0, 6.283); c.fill(); }
}));
const miniPlate = (text) => once('mini' + text, () => canvasTex(256, 128, (c, w, h) => {
  c.fillStyle = '#1b2a66'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#f0c232'; c.font = FONT(text.length > 6 ? 52 : 60); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 4);
}));
const PLATES = ['842 KTB', '119 RHM', 'SURF 1', '305 GXL', '771 JNE', 'LUV BUG', '624 PDA', '980 ZKC', 'MOM 2', '157 TRW', '433 BLF', 'BIG RED', '208 HVS', '569 NQT'];

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // floor of glossy dark panels with a glowing seam grid, a navy back wall
  g.add(M(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 27] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(60, 20), matte('#0b1024', 1), { at: [0, 10, -12], cast: false }));

  // ---- the giant ticket on its stand ----
  const tk = new THREE.Group();
  g.add(tk);
  tk.add(M(rbox(1.26, 1.86, 0.05, 0.02), paint('#f4efe2', { roughness: 0.4 })));
  tk.add(M(new THREE.PlaneGeometry(1.2, 1.8), new THREE.MeshStandardMaterial({ map: bigTicket(), roughness: 0.6, emissive: '#ffffff', emissiveMap: bigTicket(), emissiveIntensity: 0.18 }), { at: [0, 0, 0.027], cast: false }));
  // the plate box glows round its edge
  const frame = new THREE.Group();
  frame.position.set(0, 1.8 * (0.5 - (446 + 24 + 65) / 960), 0.03);
  for (const [w2, h2, x, y] of [[1.12, 0.025, 0, 0.13], [1.12, 0.025, 0, -0.13], [0.025, 0.28, -0.56, 0], [0.025, 0.28, 0.56, 0]]) frame.add(M(new THREE.PlaneGeometry(w2, h2), glow('#ffcf5a', 2.6), { at: [x, y, 0], cast: false }));
  tk.add(frame);
  const mark = M(new THREE.PlaneGeometry(0.8, 0.31), new THREE.MeshBasicMaterial({ map: unpaidTex(), transparent: true, depthWrite: false, color: new THREE.Color(1.3, 1.3, 1.3) }), { at: [0.05, -0.55, 0.032], rot: [0, 0, 0.12], cast: false });
  tk.add(mark);
  // the stand: a brass foot and post (stays), the ticket rides above it
  g.add(M(lathe([[0, 0], [0.5, 0], [0.5, 0.08], [0.35, 0.14], [0.08, 0.2], [0, 0.2]], 40), paint('#22346a', { roughness: 0.2 }), { at: [TKT.x, 0, 0] }), M(new THREE.TorusGeometry(0.5, 0.03, 8, 48), brass(0.18), { at: [TKT.x, 0.08, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.03, 0.35, 10), brass(0.2), { at: [TKT.x, 0.32, 0] }));
  // the stamp that slams UNPAID onto it
  const stamp = G(M(rbox(0.86, 0.12, 0.36, 0.03), paint('#7a2f2b', { roughness: 0.3 }), { at: [0, 0.06, 0] }), M(rbox(0.82, 0.04, 0.32, 0.01), matte('#b3262a', 0.7), { at: [0, -0.01, 0] }), M(lathe([[0, 0], [0.08, 0], [0.06, 0.1], [0.05, 0.3], [0.09, 0.4], [0, 0.44]], 20), paint('#7a2f2b', { roughness: 0.25 }), { at: [0, 0.12, 0] }), M(cyl(0.06, 0.03, 16), brass(0.2), { at: [0, 0.14, 0] }));
  g.add(stamp);
  timed.push((t) => {
    // the ticket: on its stand, then gliding right and shrinking into the computer's slot
    const f = smooth((t - FEED[0]) / (FEED[1] - FEED[0]));
    tk.position.set(lerp(TKT.x, 0.45, f), lerp(TKT.y, 1.12, f), lerp(0, -0.1, f));
    tk.scale.set(lerp(1, 0.3, f), lerp(1, 0.3, f) * (1 - 0.95 * clamp01((t - FEED[1] + 0.15) / 0.15)), 1);
    tk.visible = t < FEED[1] + 0.02;
    mark.visible = t >= STAMP_T;
    if (t >= STAMP_T) mark.scale.setScalar(1 + 0.25 * Math.exp(-(t - STAMP_T) * 18));
    // the stamp drops from above, hits on "unpaid", lifts away
    const a = STAMP_T - 0.35, d = (t - a) / 0.35, up = (t - STAMP_T) / 0.4;
    let y = 3.6;
    if (d > 0 && d < 1) y = lerp(3.0, TKT.y - 0.55 + 0.05, d * d);
    else if (t >= STAMP_T && up < 1) y = lerp(TKT.y - 0.5, 3.2, smooth(up));
    stamp.visible = t > a - 0.5 && up < 1;
    stamp.position.set(TKT.x + 0.05, y, 0.35);
    stamp.rotation.set(Math.PI / 2, 0, 0.12);
  });

  // ---- the computer: three beige cabinets with tape reels, a lamp panel, a console with a slot ----
  const beige = paint('#e6dcc4', { roughness: 0.3 }), dark = matte('#22202a', 0.6);
  const reels = [];
  for (let i = 0; i < 3; i++) {
    const cx = 0.9 + i * 1.05;
    g.add(M(rbox(0.95, 2.1, 0.7, 0.04), beige, { at: [cx, 1.05, -1.2] }));
    g.add(M(rbox(0.97, 0.12, 0.72, 0.03), paint('#2f6f73', { roughness: 0.3 }), { at: [cx, 2.12, -1.2] }));
    g.add(M(rbox(0.8, 0.9, 0.02, 0.02), dark, { at: [cx, 1.5, -0.85], cast: false }));
    for (const ry of [1.75, 1.25]) {
      const reel = new THREE.Group();
      reel.position.set(cx, ry, -0.83);
      reel.add(M(cyl(0.2, 0.03, 32).rotateX(Math.PI / 2), steel(0.2)), M(cyl(0.12, 0.035, 24).rotateX(Math.PI / 2), matte('#4a3a2a', 0.6)));
      for (let k = 0; k < 3; k++) reel.add(M(rbox(0.04, 0.16, 0.04, 0.01), dark, { at: [Math.cos(k * 2.094) * 0.08, Math.sin(k * 2.094) * 0.08, 0.02], rot: [0, 0, k * 2.094 + Math.PI / 2], cast: false }));
      g.add(reel);
      reels.push(reel);
    }
    g.add(M(rbox(0.8, 0.3, 0.02, 0.02), dark, { at: [cx, 0.6, -0.85], cast: false }));
  }
  // the lamp panel: a grid of small lamps that flicker after "computer"
  const lamps = [];
  const lampOn = glow('#ffb347', 3.2), lampOn2 = glow('#7fe0ff', 3), lampOff = matte('#4a3a30', 0.5);
  for (let i = 0; i < 3; i++) for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) {
    const m = M(new THREE.SphereGeometry(0.022, 8, 6), lampOff, { at: [0.6 + i * 1.05 + k * 0.085, 0.55 + r * 0.1, -0.83], cast: false });
    g.add(m);
    lamps.push(m);
  }
  // the console in front with the feed slot and a keyboard
  g.add(M(rbox(1.1, 0.9, 0.7, 0.04), beige, { at: [0.45, 0.45, -0.2] }), M(rbox(1.1, 0.08, 0.75, 0.03), paint('#2f6f73', { roughness: 0.3 }), { at: [0.45, 0.94, -0.2] }));
  g.add(M(rbox(0.5, 0.06, 0.04, 0.01), dark, { at: [0.45, 1.12, -0.1] }), M(rbox(0.6, 0.24, 0.12, 0.02), beige, { at: [0.45, 1.05, -0.12] }));
  for (let k = 0; k < 10; k++) g.add(M(rbox(0.05, 0.02, 0.05, 0.008), paint(k % 4 ? '#e9e4d8' : '#e2622c'), { at: [0.2 + (k % 5) * 0.12, 1.0, 0.0 + Math.floor(k / 5) * 0.07], cast: false }));

  // ---- fifteen toy cars on stands, the scan beam ----
  const COLS = 5, ROWS = 3, X0 = -1.2, DX = 1.15, Z0 = -3.2, DZ = 1.15, S = 0.24;
  const DAT = 11; // which stand holds his Datsun (row 2, col 1: the far end of the line the camera pushes along)
  const cars = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    const cx = X0 + (i % COLS) * DX, cz = Z0 - Math.floor(i / COLS) * DZ;
    g.add(M(cyl(0.012, 0.3, 8), brass(0.2), { at: [cx, 0.15, cz] }), M(cyl(0.2, 0.03, 20), brass(0.2), { at: [cx, 0.015, cz] }));
    const holder = new THREE.Group();
    at(holder, cx, 0.31, cz, -0.5);
    holder.scale.setScalar(S);
    g.add(holder);
    if (i === DAT) {
      const d = makeDatsun();
      holder.add(d);
      cars.push({ holder, dat: true, cx, cz });
      continue;
    }
    const c = makeCar({ color: '#888', kind: i % 4 === 1 ? 'cab' : 'sedan', detail: false });
    holder.add(c);
    const mat = xray(c, '#59d8ff', { gain: 0.7, fill: 0.04 });
    // its own plate, front and back, readable
    const pt = PLATES[i > DAT ? i - 1 : i];
    for (const s of [-1, 1]) holder.add(M(new THREE.PlaneGeometry(0.46, 0.23), new THREE.MeshBasicMaterial({ map: miniPlate(pt) }), { at: [s * 1.95, 0.45, 0], rot: [0, s * Math.PI / 2, 0], cast: false }));
    cars.push({ holder, mat, cx, cz });
  }
  const datRing = M(new THREE.TorusGeometry(0.62, 0.035, 10, 48), glow('#ffcf5a', 3), { at: [cars[DAT].cx, 0.05, cars[DAT].cz], rot: [Math.PI / 2, 0, 0], cast: false });
  g.add(datRing);
  const beam = G(M(new THREE.BoxGeometry(0.06, 1.2, ROWS * DZ + 0.8), glow('#7fe0ff', 2.6), { at: [0, 0.6, 0], cast: false }), M(new THREE.BoxGeometry(0.5, 1.2, ROWS * DZ + 0.8), new THREE.MeshBasicMaterial({ color: '#59d8ff', transparent: true, opacity: 0.12, depthWrite: false }), { at: [0, 0.6, 0], cast: false }));
  g.add(beam);
  const stars = glint([{ at: [cars[DAT].cx + 0.2, 0.62, cars[DAT].cz + 0.25], size: 0.5, t0: FOUND + 0.1 }, { at: [cars[DAT].cx - 0.3, 0.52, cars[DAT].cz + 0.35], size: 0.35, t0: W.his }]);
  g.add(stars.g);
  timed.push((t) => {
    for (const r of reels) r.rotation.z = -Math.max(0, t - W.computer) * (6 + (r.position.y > 1.5 ? 2 : 0));
    const tick = Math.floor(t * 9);
    lamps.forEach((m, i) => { m.material = t < W.computer - 0.1 ? lampOff : hash(i, tick) > 0.55 ? (i % 3 ? lampOn : lampOn2) : lampOff; });
    // the beam sweeps from the left end to the right end of the rows
    const k = (t - SCAN[0]) / (SCAN[1] - SCAN[0]);
    beam.visible = k > 0 && k < 1.05;
    const bx = lerp(X0 - 0.7, X0 + (COLS - 1) * DX + 0.7, clamp01(k));
    beam.position.set(bx, 0, Z0 - (ROWS - 1) * DZ / 2);
    for (const c of cars) {
      const passed = bx > c.cx;
      if (c.dat) {
        const f = t - FOUND;
        c.holder.position.y = 0.31 + (f > 0 ? 0.12 * back(f / 0.3) : 0) + (f > 0.3 ? 0.02 * Math.sin(t * 3) : 0);
        c.holder.rotation.y = -0.5 + (f > 0 ? 0.25 * smooth(f / 1.2) : 0);
        continue;
      }
      // each x-ray car flares as the beam crosses it, then dims: not a match
      const near = Math.max(0, 1 - Math.abs(bx - c.cx) / 0.45);
      c.mat.uniforms.uGain.value = 0.7 + 1.6 * near;
      c.mat.uniforms.uColor.value.set(passed && t > SCAN[0] ? '#3a7ea0' : '#59d8ff');
    }
    datRing.visible = t > FOUND;
    datRing.scale.setScalar(t > FOUND ? back((t - FOUND) / 0.3) * (1 + 0.04 * Math.sin(t * 8)) : 0.01);
    stars.update(t);
  });

  const DP = [cars[DAT].cx, 0.5, cars[DAT].cz];
  const RV_POS = [[-0.7, 1.5, 4.6], [-0.65, 1.5, 4.2], [-0.5, 1.6, 3.4], [-0.55, 3.6, 1.8], [-0.6, 2.6, -1.6], [-0.6, 1.7, -3.7], [-0.6, 1.65, -3.8]];
  const RV_LOOK = [[TKT.x, 1.4, 0.05], [TKT.x + 0.05, 1.35, 0.05], [-0.3, 1.2, -0.1], [-0.2, 0.6, DP[2] + 1.5], [DP[0], 0.5, DP[2]], [DP[0], 0.5, DP[2]], [DP[0], 0.5, DP[2]]];
  const shots = [
    // ONE push down the line x = 0: the ticket (left) is stamped, slides into the computer, the camera cranes up over the
    // cabinets while the beam sweeps the rows behind them, and lands on the Datsun at the far end
    { name: 'reveal: NO PLATE in the box, UNPAID, the computer, one match', from: CUT.s8, to: CUT.s9, in: 'flash', mood: STAGE, shadow: 10, hazeD: 0.012,
      T: [CUT.s8, STAMP_T + 0.15, FEED[1] - 0.1, W.noPlate4 + 0.2, FOUND + 0.1, W.oneCar + 0.3, CUT.s9],
      pos: RV_POS, look: RV_LOOK,
      fov: [34, 34, 36, 38, 34, 32, 32], focus: fd(RV_POS, RV_LOOK), K: 55, pace: 'push', band: 0.06 },
  ];
  const labels = [
    ['UNPAID', { at: [TKT.x + 0.75, 2.15, 0.1], from: STAMP_T + 0.05, to: FEED[0] + 0.2, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['SEARCH: NO PLATE', { at: [1.1, 1.0, 2.8], from: W.searched + 0.1, to: FOUND - 0.05, size: 0.05 }],
    ['1 MATCH', { at: [DP[0], 1.15, DP[2]], from: W.oneCar - 0.1, to: CUT.s9 - 0.05, size: 0.065, icon: 'tick' }],
    ['HIS', { at: [DP[0] - 0.45, 0.9, DP[2] + 0.4], from: W.his - 0.1, to: CUT.s9 - 0.01, size: 0.05, rim: '#f6c35a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
