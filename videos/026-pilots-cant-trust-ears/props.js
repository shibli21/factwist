// 026 props: the spinning (Barany) chair, the shoebox with its turn needle and light, the turn-indicator dial, a
// penlight, a stopwatch, a clipboard; and the two time helpers every place uses: a spin profile (angle as a pure
// function of t from keyed angular speeds) and a camera that orbits an axis and can lock onto something turning on it.
// Everything is geometry made in code; everything that moves is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, glass, canvasTex, ink, metal } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng } from '@kit/toy/parts.js';
import { xrayMat } from '@kit/toy/labels.js';
import * as F from '@kit/toy/furniture.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const lerp = (a, b, k) => a + (b - a) * k;

// ---- time helpers ---------------------------------------------------------------------
// keys: [[t, w], ...] angular speed in rad/s, linear between keys, constant outside them.
// angle(t) is its exact integral (0 at the first key), so it is a pure function of t.
export function profile(keys) {
  const acc = [0];
  for (let i = 1; i < keys.length; i++) acc.push(acc[i - 1] + ((keys[i][0] - keys[i - 1][0]) * (keys[i][1] + keys[i - 1][1])) / 2);
  const n = keys.length - 1;
  return {
    omega(t) {
      if (t <= keys[0][0]) return keys[0][1];
      for (let i = 1; i <= n; i++) if (t <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]));
      return keys[n][1];
    },
    angle(t) {
      if (t <= keys[0][0]) return (t - keys[0][0]) * keys[0][1];
      for (let i = 1; i <= n; i++) if (t <= keys[i][0]) {
        const [t0, w0] = keys[i - 1], [t1, w1] = keys[i], u = t - t0, a = (w1 - w0) / (t1 - t0);
        return acc[i - 1] + w0 * u + 0.5 * a * u * u;
      }
      return acc[n] + (t - keys[n][0]) * keys[n][1];
    },
  };
}
// keyed values with an ease between neighbours (each key is reached at rest): [[t, v], ...]
export function eased(keys) {
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], smooth((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
    return keys[keys.length - 1][1];
  };
}
// The camera's angle round a vertical axis. It orbits freely (psi0 at t0, wf rad/s); from `lock` over `dur` it eases
// onto th(t) + rel(t) (the angle of something turning on the axis, plus an offset), so that thing then stands still in
// frame while the room turns behind it. The branch of 2 pi nearest the free angle at the lock is used.
export function orbitAngle({ psi0 = 0, t0 = 0, wf = 0, th = null, lock = Infinity, dur = 0.7, rel = 0 }) {
  const relF = typeof rel === 'function' ? rel : () => rel;
  const free = (t) => psi0 + wf * (t - t0);
  let n = 0;
  if (th && Number.isFinite(lock)) n = Math.round((free(lock) - th(lock) - relF(lock)) / TAU);
  return (t) => {
    const f = free(t), k = th ? smooth((t - lock) / dur) : 0;
    if (k <= 0) return f;
    return f + k * (th(t) + relF(t) + n * TAU - f);
  };
}
// rotate a Vector3 about the vertical axis through C by angle a (the three.js sense: +z turns toward +x)
export function rotY(v, C, a) {
  const x = v.x - C[0], z = v.z - C[2], c = Math.cos(a), s = Math.sin(a);
  v.x = C[0] + x * c + z * s;
  v.z = C[2] - x * s + z * c;
  return v;
}

// ---- the turn indicator ---------------------------------------------------------------
// A round instrument: black face, white ticks, "TURN" and L / R; the needle stands up from the centre and swings.
function dialTex(label = 'TURN') {
  return canvasTex(512, 512, (c, w) => {
    const R = w / 2;
    c.fillStyle = '#16151b'; c.beginPath(); c.arc(R, R, R, 0, TAU); c.fill();
    c.strokeStyle = '#f4efe2'; c.lineCap = 'round';
    for (let i = -6; i <= 6; i++) {
      const a = -Math.PI / 2 + i * 0.16, big = i % 3 === 0;
      c.lineWidth = big ? 16 : 8;
      c.beginPath(); c.moveTo(R + Math.cos(a) * R * (big ? 0.62 : 0.72), R + Math.sin(a) * R * (big ? 0.62 : 0.72)); c.lineTo(R + Math.cos(a) * R * 0.86, R + Math.sin(a) * R * 0.86); c.stroke();
    }
    c.fillStyle = '#f4efe2'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `800 ${R * 0.24}px Poppins, "Arial Black", sans-serif`;
    c.fillText('L', R - R * 0.6, R + R * 0.12); c.fillText('R', R + R * 0.6, R + R * 0.12);
    c.font = `800 ${R * 0.2}px Poppins, "Arial Black", sans-serif`;
    c.fillText(label, R, R + R * 0.52);
    c.fillStyle = '#e3b23a'; c.beginPath(); c.arc(R, R - R * 0.86, R * 0.05, 0, TAU); c.fill(); // the centre mark
  });
}
// r: case radius. Returns a group facing +z with userData { needle, face, setTurn(k) } (k = -1..1, + = to the right).
export function turnDial({ r = 0.05, depth = 0.035, lit = false, label = 'TURN' } = {}) {
  const g = new THREE.Group();
  g.add(M(cyl(r, depth, 32), paint('#1f1d24', { roughness: 0.35 }), { at: [0, 0, -depth / 2], rot: [Math.PI / 2, 0, 0] })); // case
  g.add(M(new THREE.TorusGeometry(r * 0.98, r * 0.09, 10, 40), brass(0.18), { at: [0, 0, 0.002] })); // bezel
  const faceMat = new THREE.MeshStandardMaterial({ map: dialTex(label), roughness: 0.5, emissive: '#ffffff', emissiveMap: null, emissiveIntensity: 0 });
  if (lit) { faceMat.emissiveMap = faceMat.map; faceMat.emissiveIntensity = 0.0; }
  const face = M(new THREE.CircleGeometry(r * 0.9, 40), faceMat, { at: [0, 0, 0.001], cast: false });
  g.add(face);
  g.add(M(new THREE.CircleGeometry(r * 0.9, 40), glass('#dfeef2', 0.12), { at: [0, 0, 0.004], cast: false, receive: false }));
  const needle = new THREE.Group();
  needle.position.z = 0.0025;
  needle.add(M(new THREE.PlaneGeometry(r * 0.075, r * 0.74), glow('#fff6e0', 1.6), { at: [0, r * 0.37, 0], cast: false }));
  needle.add(M(new THREE.CircleGeometry(r * 0.1, 16), brass(0.2), { at: [0, 0, 0.0005], cast: false }));
  g.add(needle);
  for (const a of [0.8, 2.35, 3.9, 5.5]) g.add(M(new THREE.SphereGeometry(r * 0.06, 8, 6), brass(0.25), { at: [Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12, -0.004] })); // mounting screws
  g.userData = { needle, face, faceMat, setTurn(k) { needle.rotation.z = -Math.max(-1, Math.min(1, k)) * 0.95; }, setLit(k) { faceMat.emissiveIntensity = 0.55 * k; } };
  return g;
}

// a small torch: barrel, knurled band, lens with a bulb that can glow
export function penlight() {
  const g = new THREE.Group(), lens = glow('#fff1c8', 3.2);
  g.add(ink(M(cyl(0.012, 0.13, 12), paint('#2a2c34', { roughness: 0.3 }), { rot: [Math.PI / 2, 0, 0] }), 0.004));
  g.add(M(cyl(0.0135, 0.022, 12), brass(0.22), { at: [0, 0, 0.055], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.0125, 0.012, 12), steel(0.3), { at: [0, 0, -0.06], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(0.004, 0.006, 0.05, 0.001), steel(0.3), { at: [0, 0.013, -0.02] })); // pocket clip
  const bulb = M(new THREE.CircleGeometry(0.0105, 14), matte('#d8d4c8', 0.3), { at: [0, 0, 0.0662], cast: false });
  g.add(bulb);
  const on = M(new THREE.CircleGeometry(0.0105, 14), lens, { at: [0, 0, 0.0664], cast: false });
  on.visible = false;
  g.add(on);
  g.userData = { setOn(k) { on.visible = k > 0.5; } };
  return g;
}

export function stopwatch() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.035, 0.014, 24), brass(0.2), { rot: [Math.PI / 2, 0, 0] }), 0.004));
  g.add(M(new THREE.CircleGeometry(0.03, 24), mapped(canvasTex(128, 128, (c, w) => {
    c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(64, 64, 64, 0, TAU); c.fill();
    c.strokeStyle = '#2a2430'; c.lineWidth = 4;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; c.beginPath(); c.moveTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48); c.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); c.stroke(); }
    c.strokeStyle = '#c2242a'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(88, 26); c.stroke();
  }), 0.5), { at: [0, 0, 0.0075], cast: false }));
  g.add(M(cyl(0.007, 0.014, 10), brass(0.2), { at: [0, 0.041, 0] }), M(new THREE.TorusGeometry(0.011, 0.003, 6, 14), brass(0.2), { at: [0, 0.054, 0] }));
  return g;
}

export function clipboard(head = 'FLIGHT PHYSICAL') {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.24, 0.32, 0.012, 0.005), matte('#8a5a34', 0.7)), 0.01));
  g.add(M(new THREE.PlaneGeometry(0.21, 0.27), mapped(F.typedTex({ seed: 26, head, lines: 12, w: 256, h: 330 }), 0.8), { at: [0, -0.015, 0.008], cast: false }));
  g.add(M(rbox(0.1, 0.035, 0.022, 0.006), brass(0.25), { at: [0, 0.14, 0.011] }));
  return g;
}
export const CLIP_GRIP = { pos: [0.02, 0.15, 0.05], rot: [-0.5, 0.2, 0.15] };

// ---- the shoebox ----------------------------------------------------------------------
// About 34 x 20 x 12 cm. Long axis along z, the viewing hole in the -z end. Cardboard with a printed label.
// open: no lid (it is returned separately, for the bench); otherwise the lid is on and the dial and penlight are inside.
// userData: { dial, light, lid, setXray(k), setLit(k) }  (setXray fades the walls to a see-through glow, 0..1)
const BOX = { L: 0.34, W: 0.2, H: 0.12, t: 0.006 };
function cardTex(seed, label) {
  const r = rng(seed);
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#c99a5e'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '90,60,30' : '240,215,170'},${0.04 + r() * 0.06})`; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
    c.strokeStyle = 'rgba(80,50,25,0.25)'; c.lineWidth = 2;
    for (let y = 6; y < h; y += 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + (r() - 0.5) * 2); c.stroke(); }
    if (label) {
      c.fillStyle = '#f2e9d6'; c.fillRect(w * 0.18, h * 0.2, w * 0.64, h * 0.6);
      c.strokeStyle = '#7a2b26'; c.lineWidth = 8; c.strokeRect(w * 0.2, h * 0.24, w * 0.6, h * 0.52);
      c.fillStyle = '#7a2b26'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `800 ${h * 0.17}px Poppins, "Arial Black", sans-serif`; c.fillText("MEN'S OXFORDS", w / 2, h * 0.42);
      c.font = `800 ${h * 0.13}px Poppins, "Arial Black", sans-serif`; c.fillText('SIZE 9 · TAN', w / 2, h * 0.6);
    }
  });
}
export function shoebox({ open = false, seed = 9 } = {}) {
  const g = new THREE.Group(), { L, W: Wd, H, t } = BOX;
  const plain = new THREE.MeshStandardMaterial({ map: cardTex(seed, false), roughness: 0.92, transparent: true, opacity: 1 });
  const lab = new THREE.MeshStandardMaterial({ map: cardTex(seed + 1, true), roughness: 0.9, transparent: true, opacity: 1 });
  const inner = new THREE.MeshStandardMaterial({ color: '#7a5a38', roughness: 1, transparent: true, opacity: 1, side: THREE.BackSide });
  const solid = [plain, lab, inner];
  const walls = new THREE.Group();
  g.add(walls);
  const wall = (geo, mat, o) => { const m = M(geo, mat, o); walls.add(m); return m; };
  wall(new THREE.BoxGeometry(Wd, t, L), plain, { at: [0, t / 2, 0] }); // bottom
  for (const s of [-1, 1]) wall(new THREE.BoxGeometry(t, H, L), s > 0 ? lab : plain, { at: [s * (Wd / 2 - t / 2), H / 2, 0] });
  wall(new THREE.BoxGeometry(Wd, H, t), plain, { at: [0, H / 2, L / 2 - t / 2] }); // far end
  // near end with the viewing hole (a little above the middle)
  const sh = new THREE.Shape();
  sh.moveTo(-Wd / 2, 0); sh.lineTo(Wd / 2, 0); sh.lineTo(Wd / 2, H); sh.lineTo(-Wd / 2, H); sh.closePath();
  const hole = new THREE.Path(); hole.absarc(0, H * 0.58, 0.026, 0, TAU, true); sh.holes.push(hole);
  const endGeo = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 20 });
  const uv = endGeo.attributes.uv, p = endGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + Wd / 2) / Wd, p.getY(i) / H);
  wall(endGeo, plain, { at: [0, 0, -L / 2] });
  // the hole's torn rim
  walls.add(M(new THREE.TorusGeometry(0.026, 0.003, 6, 24), matte('#8a6440', 0.95), { at: [0, H * 0.58, -L / 2 - 0.001] }));
  // inside: a dark lining so the lit dial stands out
  walls.add(M(new THREE.BoxGeometry(Wd - t * 2.2, H - t, L - t * 2.2), inner, { at: [0, H / 2 + t / 2, 0], cast: false }));
  // the lid: a shallow tray, a little bigger, with a label stripe
  const lid = new THREE.Group();
  const lw = Wd + 0.012, ll = L + 0.012, lh = 0.035;
  lid.add(M(new THREE.BoxGeometry(lw, t, ll), lab, { at: [0, lh - t / 2, 0] }));
  for (const s of [-1, 1]) lid.add(M(new THREE.BoxGeometry(t, lh, ll), plain, { at: [s * (lw / 2 - t / 2), lh / 2, 0] }), M(new THREE.BoxGeometry(lw, lh, t), plain, { at: [0, lh / 2, s * (ll / 2 - t / 2)] }));
  lid.add(M(new THREE.TorusGeometry(0.03, 0.003, 6, 20), matte('#8a6440', 0.95), { at: [0, lh + 0.001, -ll / 2 + 0.06], rot: [Math.PI / 2, 0, 0], cast: false })); // a pencilled ring, where he cut nothing yet
  g.add(lid);
  lid.position.y = H - lh + 0.006;
  // the instrument and the light
  const dial = turnDial({ r: 0.045, lit: true });
  dial.rotation.x = -0.8; // tipped up, so it can be seen from the hole and from above
  const dialMount = new THREE.Group();
  dialMount.position.set(0, H * 0.5, L / 2 - t - 0.04);
  dialMount.rotation.y = Math.PI; // facing the hole
  dialMount.add(dial);
  const light = penlight();
  light.position.set(0.055, 0.03, L / 2 - 0.12);
  light.rotation.set(0.25, Math.PI + 0.45, 0); // aimed back at the dial
  const glowBall = M(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd89a').multiplyScalar(1.4), transparent: true, opacity: 0, depthWrite: false, fog: false }), { at: [0, H * 0.55, L / 2 - 0.06], cast: false, receive: false });
  g.add(glowBall);
  if (!open) { g.add(dialMount, light); } else { lid.visible = false; }
  // x-ray twins of the walls and lid
  const xm = xrayMat('#ffcf7a', { gain: 1.3, fill: 0.05 });
  xm.uniforms.uOpacity.value = 0;
  const twin = new THREE.Group();
  for (const src of [walls, lid]) {
    const c = src.clone(true);
    c.traverse((o) => { if (o.isMesh) { o.material = xm; o.castShadow = o.receiveShadow = false; } });
    c.position.copy(src.position);
    twin.add(c);
  }
  twin.visible = false;
  g.add(twin);
  g.userData = {
    dial, light, lid, size: BOX,
    setXray(k) {
      const a = 1 - 0.88 * k;
      for (const m of solid) { m.opacity = a; m.depthWrite = k < 0.5; }
      xm.uniforms.uOpacity.value = k;
      twin.visible = k > 0.01;
    },
    setLit(k) {
      dial.userData.setLit(k);
      light.userData.setOn(k);
      glowBall.material.opacity = 0.22 * k;
    },
  };
  return g;
}

// ---- the spinning chair ---------------------------------------------------------------
// A Barany-type rotating chair: a cast-iron foot with bolts, an enamelled column with brass bands, a brass bearing
// bell and turn counter (these stand still), and on top the turning part: hub, leather seat and back with brass
// buttons, a headrest on a bent bracket, wooden arms, a footrest, a push handle at the back and a name plate.
// Returns { g, spin, seat, handle, footY } with spin the group to turn (rotation.y = angle). Seat top at y = seat.
export const CHAIR = { seat: 0.69, footY: 0.17, frame: '#1d7466', leather: '#a8322b' };
export function baranyChair() {
  const g = new THREE.Group(), enamel = paint(CHAIR.frame, { roughness: 0.3 }), leather = paint(CHAIR.leather, { roughness: 0.42, clearcoat: 0.45 });
  const cream = paint('#ece4d0', { roughness: 0.35 });
  // the foot: a cast-iron disc on four lugs, bolted down
  g.add(M(lathe([[0, 0], [0.44, 0], [0.44, 0.035], [0.4, 0.06], [0.2, 0.085], [0.09, 0.12], [0, 0.12]], 48), iron(0.45)));
  g.add(M(new THREE.TorusGeometry(0.44, 0.012, 8, 56), brass(0.2), { at: [0, 0.035, 0], rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.4;
    g.add(M(rbox(0.16, 0.04, 0.1, 0.015), iron(0.5), { at: [Math.cos(a) * 0.47, 0.02, Math.sin(a) * 0.47], rot: [0, -a, 0] }));
    g.add(M(cyl(0.018, 0.03, 6), steel(0.3), { at: [Math.cos(a) * 0.5, 0.05, Math.sin(a) * 0.5] }));
  }
  // column and bearing bell
  g.add(M(cyl(0.055, 0.36, 24, 0.065), enamel, { at: [0, 0.29, 0] }));
  for (const y of [0.15, 0.42]) g.add(M(new THREE.TorusGeometry(0.066, 0.01, 8, 28), brass(0.2), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(lathe([[0.06, 0.44], [0.13, 0.48], [0.135, 0.52], [0.1, 0.53], [0.06, 0.53]], 36), brass(0.18)));
  // the turn counter on the column: a little brass drum with a dial (it stands still; the chair turns above it)
  const counter = G(M(cyl(0.05, 0.03, 24), brass(0.22), { rot: [Math.PI / 2, 0, 0] }), M(new THREE.CircleGeometry(0.043, 24), mapped(canvasTex(128, 128, (c) => {
    c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(64, 64, 64, 0, TAU); c.fill();
    c.fillStyle = '#2a2430'; c.font = '800 30px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.fillText('TURNS', 64, 98);
    c.strokeStyle = '#2a2430'; c.lineWidth = 4; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; c.beginPath(); c.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); c.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); c.stroke(); }
    c.strokeStyle = '#c2242a'; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(40, 24); c.stroke();
  }), 0.5), { at: [0, 0, 0.016], cast: false }));
  at(counter, 0, 0.32, 0.07);
  g.add(counter);
  // a brake pedal on the foot
  g.add(M(pipe([[0.3, 0.07, 0.25], [0.42, 0.1, 0.35], [0.52, 0.09, 0.42]], 0.012, 8, 12), iron(0.4)), M(rbox(0.1, 0.02, 0.07, 0.008), steel(0.35), { at: [0.53, 0.095, 0.43], rot: [0, -0.6, 0] }));

  // ---- the turning part ----
  const spin = new THREE.Group();
  g.add(spin);
  const S = CHAIR.seat;
  spin.add(M(cyl(0.09, 0.06, 24), steel(0.25), { at: [0, 0.555, 0] }));
  spin.add(M(rbox(0.52, 0.045, 0.5, 0.015), enamel, { at: [0, S - 0.075, 0] }));
  const cushion = M(rbox(0.48, 0.07, 0.46, 0.03), leather, { at: [0, S - 0.035, 0] });
  spin.add(cushion);
  const buttons = [];
  for (const x of [-0.12, 0, 0.12]) for (const z of [-0.12, 0.04]) buttons.push([x, S + 0.002, z]);
  // the back: two bent uprights and a padded board
  for (const s of [-1, 1]) spin.add(M(pipe([[s * 0.2, S - 0.07, -0.18], [s * 0.21, S + 0.1, -0.27], [s * 0.2, S + 0.55, -0.29]], 0.016, 8, 16), steel(0.25)));
  const back = M(rbox(0.44, 0.42, 0.065, 0.03), leather, { at: [0, S + 0.3, -0.29], rot: [-0.1, 0, 0] });
  spin.add(back);
  for (const x of [-0.12, 0, 0.12]) for (const y of [0.22, 0.38]) buttons.push([x, S + y, -0.255 - (y - 0.3) * 0.1]);
  spin.add(M(rbox(0.48, 0.05, 0.08, 0.02), enamel, { at: [0, S + 0.53, -0.31] }));
  // the headrest, on a bent bracket
  spin.add(M(pipe([[0, S + 0.53, -0.33], [0, S + 0.62, -0.38], [0, S + 0.7, -0.36]], 0.014, 8, 12), steel(0.25)));
  spin.add(M(rbox(0.26, 0.14, 0.06, 0.028), leather, { at: [0, S + 0.72, -0.37], rot: [-0.15, 0, 0] }));
  buttons.push([0, S + 0.72, -0.335]);
  const bm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 8, 6), brass(0.2), buttons.length);
  buttons.forEach((b, i) => bm.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...b)));
  spin.add(bm);
  // arms: wooden rests on steel posts
  for (const s of [-1, 1]) {
    spin.add(M(rbox(0.07, 0.04, 0.44, 0.016), F.wood(F.WALNUT, 41 + s), { at: [s * 0.29, S + 0.2, 0.02] }));
    spin.add(M(pipe([[s * 0.26, S - 0.07, 0.16], [s * 0.29, S + 0.08, 0.17], [s * 0.29, S + 0.18, 0.17]], 0.013, 8, 10), steel(0.25)));
    spin.add(M(pipe([[s * 0.26, S - 0.07, -0.16], [s * 0.29, S + 0.18, -0.15]], 0.013, 8, 6), steel(0.25)));
    spin.add(M(new THREE.SphereGeometry(0.022, 10, 8), brass(0.2), { at: [s * 0.29, S + 0.2, 0.25] }));
  }
  // footrest on a strut from the front of the seat
  spin.add(M(pipe([[0, S - 0.09, 0.2], [0, 0.34, 0.33], [0, CHAIR.footY - 0.02, 0.36]], 0.018, 8, 12), steel(0.25)));
  const fr = M(rbox(0.4, 0.03, 0.15, 0.01), cream, { at: [0, CHAIR.footY - 0.015, 0.36] });
  spin.add(fr);
  for (let i = 0; i < 5; i++) spin.add(M(rbox(0.37, 0.006, 0.012, 0.003), matte('#2a2a30', 0.8), { at: [0, CHAIR.footY + 0.002, 0.3 + i * 0.03], cast: false }));
  // push handle at the back: a hoop with a wooden grip
  spin.add(M(pipe([[-0.2, S + 0.45, -0.31], [-0.17, S + 0.42, -0.45], [0.17, S + 0.42, -0.45], [0.2, S + 0.45, -0.31]], 0.015, 8, 24), steel(0.25)));
  const grip = M(cyl(0.022, 0.24, 12), F.wood(F.OAK, 44), { at: [0, S + 0.42, -0.46], rot: [0, 0, Math.PI / 2] });
  spin.add(grip);
  // name plate on the back
  spin.add(M(rbox(0.2, 0.05, 0.008, 0.004), brass(0.2), { at: [0, S + 0.13, -0.34], rot: [-0.1, 0, 0] }));
  spin.add(M(new THREE.PlaneGeometry(0.18, 0.04), mapped(canvasTex(256, 64, (c, w, h) => {
    c.fillStyle = '#d9a640'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3a2410'; c.font = '800 36px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BÁRÁNY', w / 2, h / 2 + 2);
  }), 0.4, { metalness: 0.5 }), { at: [0, S + 0.13, -0.345], rot: [0.1, Math.PI, 0], cast: false }));
  return { g, spin, grip, seat: S, footY: CHAIR.footY };
}
