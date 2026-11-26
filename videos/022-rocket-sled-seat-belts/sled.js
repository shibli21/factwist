// 022: the hero props. The rocket sled (two of them: the California sled of the late 1940s, `kind: 'gee'`, and
// Sonic Wind No. 1 of 1954, `kind: 'sonic'`), its seat and the rider's harness, and the crash dummy.
//
//   const sled = makeSled({ kind: 'sonic' });       nose along +x; y = 0 is the rail top; it sits centred on the track
//   sled.userData.rider      { at: [x, y, z], seat, yaw } where the rider's root goes, the seat height above it, his yaw
//   sled.userData.harness    the straps: harness.set(k) buckles them (0 = open, hanging; 1 = buckled across him)
//   sled.userData.nozzles    rocket nozzle mouths in sled space (for flames and smoke)
//   sled.userData.scoop      the water-brake scoop's mouth in sled space (sonic only)
//
// The harness is built in the rider's own space (facing +z, his left at +x), set on the seat at the rider's root, so
// it fits the seated stickman. Its straps are ribbons that bend from "hanging open" to "buckled" as k goes 0 to 1;
// they carry the ink line, like everything a person wears.
import * as THREE from 'three';
import { paint, matte, mapped, steel, brass, iron, metal, glass, glow, canvasTex, hullMat, INK, IRON } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, rivets, rivetLine, signTex } from '@kit/toy/parts.js';
import { GAUGE } from './desert.js';

export const ORANGE = '#e8692c';
export const NAVY = '#2c3a66';

// ---- straps -------------------------------------------------------------------
// A flat strap along a smooth curve through control points: a thin box swept along it, with its own ink hull that
// follows every change. update(points, centre) bends it; `centre` is a point inside the body the strap lies on,
// so its flat face turns outward.
export function ribbon({ seg = 20, w = 0.05, th = 0.012, color = NAVY, mat = null, inked = true, inkW = 0.006 } = {}) {
  const N = seg + 1, pos = new Float32Array(N * 4 * 3), idx = [];
  for (let i = 0; i < seg; i++) for (let k = 0; k < 4; k++) {
    const a = i * 4 + k, b = i * 4 + ((k + 1) % 4), c = a + 4, d = b + 4;
    idx.push(a, c, b, b, c, d);
  }
  idx.push(0, 1, 2, 0, 2, 3, (N - 1) * 4, (N - 1) * 4 + 2, (N - 1) * 4 + 1, (N - 1) * 4, (N - 1) * 4 + 3, (N - 1) * 4 + 2);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, mat || matte(color, 0.75));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  if (inked) {
    const h = new THREE.Mesh(geo, hullMat(inkW));
    h.userData.hull = true;
    h.frustumCulled = false;
    mesh.add(h);
  }
  const P = new THREE.Vector3(), T = new THREE.Vector3(), O = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Vector3();
  let last = '';
  mesh.userData.update = (pts, centre) => {
    const key = pts.map((p) => p.map((v) => v.toFixed(4)).join(',')).join(';');
    if (key === last) return;
    last = key;
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    C.set(...centre);
    for (let i = 0; i < N; i++) {
      const u = i / seg;
      curve.getPoint(u, P);
      curve.getTangent(u, T);
      O.subVectors(P, C).addScaledVector(T, -O.subVectors(P, C).dot(T));
      O.subVectors(P, C);
      O.addScaledVector(T, -O.dot(T)).normalize();
      S.crossVectors(T, O).normalize();
      const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
      corners.forEach(([a, b], k) => {
        const j = (i * 4 + k) * 3;
        pos[j] = P.x + S.x * a * w * 0.5 + O.x * b * th * 0.5;
        pos[j + 1] = P.y + S.y * a * w * 0.5 + O.y * b * th * 0.5;
        pos[j + 2] = P.z + S.z * a * w * 0.5 + O.z * b * th * 0.5;
      });
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  };
  return mesh;
}

const mix = (a, b, k) => a.map((p, i) => p.map((v, j) => v + (b[i][j] - v) * k));

// The rider's harness, in his own space: two shoulder straps, a lap belt and a crotch strap meeting at one buckle.
// s = seat height above his root. Returns { g, set(k), tongue(side, k) -> [x, y, z] in his space, buckle -> [x,y,z] }.
export function makeHarness({ s = 0.43, color = NAVY, mat = null, buckleMat = null, inked = true } = {}) {
  const g = new THREE.Group();
  const closed = {
    L: [[0.13, s + 0.66, -0.3], [0.12, s + 0.55, -0.15], [0.1, s + 0.47, 0.0], [0.1, s + 0.36, 0.158], [0.07, s + 0.22, 0.212], [0.028, s + 0.105, 0.226]],
    lapL: [[0.29, s + 0.0, -0.1], [0.25, s + 0.06, 0.06], [0.16, s + 0.095, 0.17], [0.035, s + 0.1, 0.222]],
  };
  const open = {
    L: [[0.13, s + 0.66, -0.3], [0.2, s + 0.55, -0.27], [0.27, s + 0.36, -0.22], [0.3, s + 0.18, -0.14], [0.31, s + 0.04, -0.05], [0.31, s - 0.08, 0.02]],
    lapL: [[0.29, s + 0.0, -0.1], [0.31, s - 0.03, -0.02], [0.32, s - 0.12, 0.03], [0.32, s - 0.22, 0.06]],
  };
  const flip = (a) => a.map(([x, y, z]) => [-x, y, z]);
  const C_SH = [0, s + 0.28, -0.04], C_LAP = [0, s + 0.06, -0.04];
  const straps = {
    L: ribbon({ color, mat, inked }), R: ribbon({ color, mat, inked }),
    lapL: ribbon({ color, mat, inked, seg: 12 }), lapR: ribbon({ color, mat, inked, seg: 12 }),
    crotch: ribbon({ color, mat, inked, seg: 8 }),
  };
  Object.values(straps).forEach((m) => g.add(m));
  // the buckle: a quick-release plate with a brass rim and a lever
  const buckle = new THREE.Group();
  const plate = M(rbox(0.1, 0.085, 0.022, 0.012), buckleMat || steel(0.18));
  buckle.add(plate);
  buckle.add(M(new THREE.TorusGeometry(0.036, 0.007, 6, 20), buckleMat || brass(0.2), { at: [0, 0, 0.012] }));
  buckle.add(M(rbox(0.05, 0.018, 0.012, 0.004), buckleMat || iron(0.3), { at: [0, -0.03, 0.016] }));
  if (inked) { const h = new THREE.Mesh(plate.geometry, hullMat(0.006)); plate.add(h); }
  g.add(buckle);
  const BK0 = [0, s + 0.01, 0.25], BK1 = [0, s + 0.1, 0.226];
  let cur = -1;
  const api = {
    g, straps, buckle,
    set(k) {
      k = Math.min(1, Math.max(0, k));
      if (k === cur) return;
      cur = k;
      const e = k * k * (3 - 2 * k);
      const sh = mix(open.L, closed.L, e), lap = mix(open.lapL, closed.lapL, e);
      straps.L.userData.update(sh, C_SH);
      straps.R.userData.update(flip(sh), [-C_SH[0], C_SH[1], C_SH[2]]);
      straps.lapL.userData.update(lap, C_LAP);
      straps.lapR.userData.update(flip(lap), C_LAP);
      const b = BK0.map((v, i) => v + (BK1[i] - v) * Math.min(1, e * 1.6));
      straps.crotch.userData.update([[0, s - 0.04, 0.17], [0, s - 0.01, 0.235], [b[0], (s - 0.01 + b[1]) / 2, b[2] + 0.006], [b[0], b[1] - 0.03, b[2]]], [0, s + 0.05, 0]);
      buckle.position.set(...b);
      buckle.rotation.x = -0.15 * (1 - e) - 1.2 * (1 - Math.min(1, e * 1.6));
    },
    // where a strap's free end is (his hands carry it to the buckle)
    tongue(side, k) {
      const e = Math.min(1, Math.max(0, k));
      const ee = e * e * (3 - 2 * e);
      const p = mix(side === 'L' ? open.L : flip(open.L), side === 'L' ? closed.L : flip(closed.L), ee).at(-1);
      return p;
    },
    get buckleAt() { return [...BK1]; },
  };
  api.set(1);
  return api;
}

// ---- the sled -----------------------------------------------------------------
const stencil = (lines, { w = 512, h = 128, fg = '#f4efe2', bg = null } = {}) => signTex(lines, { w, h, bg, fg, border: null, pad: 0.08 });
function roundel() {
  return canvasTex(256, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#f4efe2'; c.fillRect(20, 46, 216, 36);
    c.fillStyle = '#26356a'; c.beginPath(); c.arc(128, 64, 56, 0, 6.283); c.fill();
    c.fillStyle = '#f4efe2';
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 20 : 50; c.lineTo(128 + Math.cos(a) * r, 64 + Math.sin(a) * r); }
    c.fill();
    c.fillStyle = '#c4302c'; c.fillRect(24, 58, 50, 12); c.fillRect(182, 58, 50, 12);
  });
}
const hazardTex = () => canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#f0b83a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c1b20'; for (let x = -64; x < w; x += 48) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 24, h); c.lineTo(x + 64, 0); c.lineTo(x + 40, 0); c.fill(); } });

export function makeSled({ kind = 'sonic', color = ORANGE, seed = 1 } = {}) {
  const sonic = kind === 'sonic';
  const g = new THREE.Group();
  const body = paint(color), dark = paint('#2b2f38', { roughness: 0.35 }), chrome = steel(0.18), ironM = iron(0.35);
  const ironDS = metal(IRON, 0.35, { metalness: 0.7, side: THREE.DoubleSide });
  const Z = GAUGE / 2;
  const L0 = sonic ? -1.9 : -2.3, L1 = sonic ? 2.1 : 2.0; // tail and nose
  const DECK = 0.32, RX = sonic ? 0.95 : 0.85, SEAT = 0.43;
  const rv = [];

  // frame: two side beams over the rails, joined by cross tubes
  for (const s of [-1, 1]) {
    g.add(M(rbox(L1 - L0, 0.22, 0.16, 0.04), body, { at: [(L0 + L1) / 2, 0.2, s * Z] }));
    rivetLine(new THREE.Vector3(L0 + 0.15, 0.27, s * (Z + 0.081)), new THREE.Vector3(L1 - 0.15, 0.27, s * (Z + 0.081)), 22, new THREE.Vector3(0, 0, s), rv);
    rivetLine(new THREE.Vector3(L0 + 0.15, 0.13, s * (Z + 0.081)), new THREE.Vector3(L1 - 0.15, 0.13, s * (Z + 0.081)), 22, new THREE.Vector3(0, 0, s), rv);
  }
  for (const x of [L0 + 0.2, -0.6, 0.5, L1 - 0.3]) g.add(M(cyl(0.05, GAUGE, 12), chrome, { at: [x, 0.2, 0], rot: [Math.PI / 2, 0, 0] }));
  // slippers: steel shoes that clamp each rail head, with bolts
  for (const x of [L0 + 0.45, L1 - 0.55]) for (const s of [-1, 1]) {
    const sh = new THREE.Group();
    sh.add(M(rbox(0.56, 0.08, 0.3, 0.02), ironM, { at: [0, 0.03, 0] }));
    for (const k of [-1, 1]) sh.add(M(rbox(0.56, 0.16, 0.04, 0.012), ironM, { at: [0, -0.05, k * 0.13] }));
    for (const xx of [-0.18, 0.18]) for (const k of [-1, 1]) sh.add(M(cyl(0.022, 0.05, 6), chrome, { at: [xx, -0.06, k * 0.155], rot: [Math.PI / 2, 0, 0] }));
    at(sh, x, 0, s * Z);
    g.add(sh);
  }
  // deck: a riveted plate with a diamond tread
  const tread = canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#9aa1a6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c9cfd2';
    for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < w; x += 16) { c.beginPath(); c.ellipse(x, y, 6, 2.2, 0.8, 0, 6.283); c.fill(); }
  }, { repeat: [6, 3] });
  const deckX0 = sonic ? 0.1 : -0.1, deckX1 = L1 - 0.1;
  g.add(M(rbox(deckX1 - deckX0, 0.05, GAUGE - 0.1, 0.012), new THREE.MeshStandardMaterial({ map: tread, roughness: 0.32, metalness: 0.85 }), { at: [(deckX0 + deckX1) / 2, DECK - 0.025, 0] }));
  rivetLine(new THREE.Vector3(deckX0 + 0.05, DECK + 0.003, Z - 0.1), new THREE.Vector3(deckX1 - 0.05, DECK + 0.003, Z - 0.1), 14, new THREE.Vector3(0, 1, 0), rv);
  rivetLine(new THREE.Vector3(deckX0 + 0.05, DECK + 0.003, -Z + 0.1), new THREE.Vector3(deckX1 - 0.05, DECK + 0.003, -Z + 0.1), 14, new THREE.Vector3(0, 1, 0), rv);

  // the seat: a steel bucket with a padded back and headrest, side rails, a footrest
  const seat = new THREE.Group();
  at(seat, RX, DECK, 0);
  g.add(seat);
  const seatM = paint('#3d4652', { roughness: 0.35 }), pad = matte('#7a3b34', 0.7);
  seat.add(M(rbox(0.6, 0.06, 0.62, 0.02), seatM, { at: [0.06, SEAT - 0.03, 0] }));           // pan
  seat.add(M(rbox(0.52, 0.05, 0.5, 0.02), pad, { at: [0.08, SEAT + 0.005, 0] }));            // cushion
  seat.add(M(rbox(0.07, 0.95, 0.64, 0.02), seatM, { at: [-0.3, SEAT + 0.42, 0], rot: [0, 0, 0.06] })); // back
  seat.add(M(rbox(0.05, 0.8, 0.5, 0.02), pad, { at: [-0.255, SEAT + 0.42, 0], rot: [0, 0, 0.06] }));
  seat.add(M(rbox(0.12, 0.28, 0.36, 0.05), pad, { at: [-0.26, SEAT + 0.96, 0] }));           // headrest
  for (const s of [-1, 1]) {
    seat.add(M(rbox(0.5, 0.14, 0.04, 0.015), seatM, { at: [-0.04, SEAT + 0.05, s * 0.33] })); // side wings
    seat.add(M(cyl(0.035, SEAT, 10), chrome, { at: [0.2, SEAT / 2, s * 0.28] }), M(cyl(0.035, SEAT, 10), chrome, { at: [-0.25, SEAT / 2, s * 0.28] }));
    // hand grips either side of the seat
    seat.add(M(pipe([[0.05, SEAT + 0.12, s * 0.36], [0.18, SEAT + 0.3, s * 0.42], [0.36, SEAT + 0.24, s * 0.42]], 0.018, 8, 16), chrome));
    seat.add(M(cyl(0.028, 0.12, 10), matte('#1d1c22', 0.7), { at: [0.33, SEAT + 0.25, s * 0.42], rot: [0, 0, Math.PI / 2] }));
  }
  // footrest with heel cups
  seat.add(M(cyl(0.025, 0.55, 10), chrome, { at: [0.5, 0.1, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) seat.add(M(rbox(0.12, 0.08, 0.14, 0.02), seatM, { at: [0.46, 0.06, s * 0.1] }));
  // the harness, on the rider's root (his own space: facing +z, turned to face the nose)
  const harness = makeHarness({ s: SEAT });
  harness.g.position.set(0.0, 0, 0);
  harness.g.rotation.y = Math.PI / 2;
  seat.add(harness.g);

  // rockets: four in a row (California sled) or a cluster of nine (Sonic Wind), nozzles to the tail
  const nozzles = [];
  const rocketG = new THREE.Group();
  g.add(rocketG);
  const tubeLen = sonic ? 1.5 : 1.9, tr = sonic ? 0.15 : 0.14;
  const spots = sonic
    ? [[0.56, -0.34], [0.56, 0], [0.56, 0.34], [0.9, -0.34], [0.9, 0], [0.9, 0.34], [1.24, -0.17], [1.24, 0.17], [0.22, 0]]
    : [[0.52, -0.42], [0.52, -0.14], [0.52, 0.14], [0.52, 0.42]];
  const tailX = L0 + 0.08;
  for (const [y, z] of spots) {
    const tube = new THREE.Group();
    tube.add(M(cyl(tr, tubeLen, 22), paint('#e9e4d8', { roughness: 0.28 }), { at: [0, 0, 0], rot: [0, 0, Math.PI / 2] }));
    for (const x of [-tubeLen / 2 + 0.12, 0, tubeLen / 2 - 0.12]) tube.add(M(cyl(tr * 1.07, 0.05, 22), chrome, { rot: [0, 0, Math.PI / 2], at: [x, 0, 0] }));
    tube.add(M(lathe([[0, 0], [tr * 0.96, 0], [tr * 0.6, 0.12], [0, 0.15]], 20), paint('#c44140', { roughness: 0.3 }), { at: [tubeLen / 2, 0, 0], rot: [0, 0, -Math.PI / 2] }));
    tube.add(M(lathe([[tr * 0.55, 0], [tr * 0.72, 0.06], [tr * 1.08, 0.26], [tr * 0.5, 0.05]], 20), ironDS, { at: [-tubeLen / 2, 0, 0], rot: [0, 0, Math.PI / 2] }));
    at(tube, tailX + 0.26 + tubeLen / 2, y, z);
    rocketG.add(tube);
    nozzles.push([tailX + 0.26 - 0.26, y, z]);
    // igniter wire
    rocketG.add(M(pipe([[tailX + 0.26 + tubeLen * 0.2, y + tr, z], [tailX + 0.26 + tubeLen * 0.5, y + tr + 0.06, z * 0.6], [tailX + 0.26 + tubeLen * 0.85, y + tr * 0.5, z * 0.3]], 0.008, 4, 10), paint('#c44140', { roughness: 0.4 }), { cast: false }));
  }
  // rocket cradle: two steel saddles and a back plate with hazard stripes
  for (const x of [tailX + 0.4, tailX + 0.26 + tubeLen - 0.2]) g.add(M(rbox(0.08, sonic ? 1.25 : 0.32, GAUGE - 0.1, 0.02), chrome, { at: [x, sonic ? 0.75 : 0.48, 0] }));
  g.add(M(rbox(0.05, sonic ? 1.4 : 0.7, GAUGE - 0.3, 0.02), mapped(hazardTex(), 0.5), { at: [tailX + 0.26 + tubeLen + 0.05, sonic ? 0.85 : 0.62, 0] }));

  // the nose: a fairing in front of the rider's legs (sonic) or a bumper plate (California)
  if (sonic) {
    const nose = M(lathe([[0, 0], [0.08, 0.05], [0.26, 0.25], [0.4, 0.55], [0.46, 0.8]], 24), body, { at: [L1 + 0.15, 0.5, 0], rot: [0, 0, Math.PI / 2], scale: [1, 1, 1.25] });
    g.add(nose);
    g.add(M(new THREE.TorusGeometry(0.46, 0.025, 8, 28), chrome, { at: [L1 - 0.65, 0.5, 0], rot: [0, Math.PI / 2, 0], scale: [1, 1, 1.25] }));
    // the water scoop under the nose
    g.add(M(rbox(0.7, 0.05, 0.5, 0.02), chrome, { at: [L1 - 0.4, -0.18, 0], rot: [0, 0, 0.2] }));
    g.add(M(rbox(0.2, 0.3, 0.06, 0.02), ironM, { at: [L1 - 0.4, -0.05, 0.22] }), M(rbox(0.2, 0.3, 0.06, 0.02), ironM, { at: [L1 - 0.4, -0.05, -0.22] }));
    // a film camera on a strut, aimed back at the rider's face
    const cam = G(M(rbox(0.22, 0.2, 0.18, 0.03), dark), M(cyl(0.05, 0.12, 14), chrome, { at: [-0.16, 0, 0], rot: [0, 0, Math.PI / 2] }), M(new THREE.CircleGeometry(0.04, 14), glass('#5c8ad0', 0.8), { at: [-0.225, 0, 0], rot: [0, -Math.PI / 2, 0], cast: false }));
    at(cam, L1 + 0.25, 1.6, 0.0);
    g.add(cam, M(pipe([[L1 + 0.05, 0.9, 0], [L1 + 0.3, 1.2, 0], [L1 + 0.3, 1.5, 0]], 0.025, 8, 12), chrome));
  } else {
    g.add(M(rbox(0.1, 0.5, GAUGE - 0.1, 0.03), body, { at: [L1 + 0.02, 0.45, 0] }));
    for (const s of [-1, 1]) g.add(M(cyl(0.06, 0.12, 14), paint('#f4efe2', { roughness: 0.2 }), { at: [L1 + 0.1, 0.5, s * 0.5], rot: [0, 0, Math.PI / 2] }));
    // brake shoes beside each rail
    for (const s of [-1, 1]) g.add(M(rbox(0.9, 0.12, 0.08, 0.02), paint('#c44140', { roughness: 0.4 }), { at: [L1 - 1.2, 0.02, s * (Z + 0.2)] }));
  }
  // side panels: stencils and the roundel
  for (const s of [-1, 1]) {
    const off = s * (Z + 0.083);
    const name = M(new THREE.PlaneGeometry(1.5, 0.17), new THREE.MeshStandardMaterial({ map: stencil([sonic ? 'SONIC WIND No.1' : 'U.S. AIR FORCE']), transparent: true, roughness: 0.4 }), { at: [L0 + 1.1, 0.2, off], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false });
    g.add(name);
    g.add(M(new THREE.PlaneGeometry(0.56, 0.28), new THREE.MeshStandardMaterial({ map: roundel(), transparent: true, roughness: 0.4 }), { at: [L1 - 0.75, 0.2, off], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  }
  // an umbilical cable box on the deck and a red arming light
  g.add(M(rbox(0.3, 0.2, 0.26, 0.03), dark, { at: [deckX0 + 0.22, DECK + 0.1, -0.5] }));
  g.add(M(pipe([[deckX0 + 0.22, DECK + 0.2, -0.5], [deckX0 + 0.05, DECK + 0.3, -0.62], [deckX0 - 0.2, 0.4, -0.7]], 0.02, 6, 12), matte('#1d1c22', 0.7)));
  g.add(M(new THREE.SphereGeometry(0.05, 10, 8), glow('#ff4a3a', 3), { at: [deckX0 + 0.22, DECK + 0.23, -0.5], cast: false }));
  g.add(rivets(rv, 0.016));

  g.userData = {
    kind, nozzles, harness, seat,
    rider: { at: [RX, DECK, 0], seat: SEAT, yaw: Math.PI / 2 },
    scoop: sonic ? [L1 - 0.1, -0.2, 0] : null,
    nose: L1, tail: L0,
    // a point in the rider's own space -> sled space
    fromRider: ([x, y, z]) => [RX + z, DECK + y, -x],
  };
  return g;
}

// ---- the crash dummy -------------------------------------------------------------
// A jointed test dummy, about the size of a stickman: a ball head with a black-and-yellow target, a canvas torso,
// limbs in segments with steel joint bolts, mitten hands. Seated by default (on a dolly or a test seat), facing +z.
export function makeDummy({ seated = true, gauge = false, skin = '#d9b45a' } = {}) {
  const g = new THREE.Group();
  const body = paint(skin, { roughness: 0.35 }), joint = steel(0.2), canvas = matte('#a89a7c', 0.85);
  const D = 0.6, hip = seated ? 0.43 : 0.6;
  const target = canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = skin; c.fillRect(0, 0, w, h);
    for (let q = 0; q < 8; q++) { c.fillStyle = q % 2 ? '#1c1b20' : '#f6d24a'; c.beginPath(); c.moveTo(w / 4, h / 2); c.arc(w / 4, h / 2, h * 0.3, (q * Math.PI) / 4, ((q + 1) * Math.PI) / 4); c.fill(); }
    for (let q = 0; q < 8; q++) { c.fillStyle = q % 2 ? '#1c1b20' : '#f6d24a'; c.beginPath(); c.moveTo((w * 3) / 4, h / 2); c.arc((w * 3) / 4, h / 2, h * 0.3, (q * Math.PI) / 4, ((q + 1) * Math.PI) / 4); c.fill(); }
  });
  const head = M(new THREE.SphereGeometry(D * 0.48, 28, 20), new THREE.MeshPhysicalMaterial({ map: target, roughness: 0.3, clearcoat: 0.8 }), { at: [0, hip + D * 1.25, 0.02] });
  head.rotation.y = -Math.PI / 2;
  g.add(head);
  g.add(M(cyl(D * 0.08, D * 0.22, 12), joint, { at: [0, hip + D * 0.86, 0] }));
  // torso: a canvas jacket over a barrel chest, with a steel spine plate
  g.add(M(lathe([[0, 0], [D * 0.3, 0.02], [D * 0.37, D * 0.2], [D * 0.36, D * 0.5], [D * 0.28, D * 0.72], [D * 0.12, D * 0.8], [0, D * 0.8]], 26), canvas, { at: [0, hip, 0], scale: [1, 1, 0.85] }));
  g.add(M(rbox(D * 0.5, D * 0.06, D * 0.5, 0.01), joint, { at: [0, hip + D * 0.5, 0], scale: [1, 1, 0.9] }));
  // shoulders, arms resting on the thighs
  const limb = (a, b, r) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    const m = M(new THREE.CapsuleGeometry(r, d.length() - r * 2, 4, 10), body);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    g.add(m);
  };
  const ball = (p, r) => g.add(M(new THREE.SphereGeometry(r, 14, 10), joint, { at: p }));
  for (const s of [-1, 1]) {
    const sh = [s * D * 0.33, hip + D * 0.66, 0], el = [s * D * 0.4, hip + D * 0.3, D * 0.12], hd = [s * D * 0.25, hip + D * 0.08, D * 0.45];
    const hp = [s * D * 0.16, hip + D * 0.04, 0];
    const kn = seated ? [s * D * 0.18, hip + D * 0.04, D * 0.62] : [s * D * 0.16, hip - D * 0.5, 0];
    const ft = seated ? [s * D * 0.2, 0.06, D * 0.7] : [s * D * 0.16, 0.06, 0];
    limb(sh, el, D * 0.07); limb(el, hd, D * 0.062);
    limb(hp, kn, D * 0.09); limb(kn, ft, D * 0.075);
    ball(sh, D * 0.1); ball(el, D * 0.075); ball(kn, D * 0.09); ball(hp, D * 0.09);
    g.add(M(new THREE.SphereGeometry(D * 0.09, 14, 10), body, { at: hd, scale: [1, 0.8, 1.2] }));
    g.add(M(rbox(D * 0.16, D * 0.1, D * 0.3, 0.02), matte('#1d1c22', 0.7), { at: [ft[0], 0.04, ft[2] + D * 0.08] }));
  }
  // a stencilled number on the chest
  g.add(M(new THREE.PlaneGeometry(D * 0.3, D * 0.15), new THREE.MeshStandardMaterial({ map: signTex(['8'], { w: 128, h: 64, bg: null, fg: '#1c1b20', border: null }), transparent: true, roughness: 0.8 }), { at: [0, hip + D * 0.42, D * 0.31], cast: false }));
  let dial = null, needle = null;
  if (gauge) {
    // a recording accelerometer strapped to the chest: a box with a dial and a red needle
    dial = new THREE.Group();
    dial.position.set(0, hip + D * 0.58, D * 0.3);
    dial.add(M(rbox(D * 0.42, D * 0.32, 0.08, 0.02), paint('#2b3440', { roughness: 0.3 })));
    dial.add(M(new THREE.CircleGeometry(D * 0.12, 32), mapped(canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#2a2430'; c.lineWidth = 8;
      for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.75 + (1.5 * i) / 10); c.beginPath(); c.moveTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80); c.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); c.stroke(); }
      c.strokeStyle = '#d9342c'; c.lineWidth = 20; c.beginPath(); c.arc(128, 128, 96, Math.PI * 1.85, Math.PI * 2.25); c.stroke();
      c.fillStyle = '#2a2430'; c.font = '800 46px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.fillText('G', 128, 200);
    }), 0.5), { at: [0, 0, 0.041], cast: false }));
    dial.add(M(new THREE.TorusGeometry(D * 0.12, 0.008, 8, 32), brass(0.2), { at: [0, 0, 0.042] }));
    needle = new THREE.Group();
    needle.position.z = 0.05;
    needle.add(M(rbox(0.008, D * 0.11, 0.006, 0.002), paint('#d9342c'), { at: [0, D * 0.05, 0] }), M(cyl(0.012, 0.01, 10), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
    dial.add(needle);
    for (const s of [-1, 1]) dial.add(M(rbox(0.04, D * 0.4, 0.02, 0.005), matte('#5b4636', 0.8), { at: [s * D * 0.18, 0, -0.03] }));
    g.add(dial);
  }
  g.userData = { dial, needle, head, gaugeAt: [0, hip + D * 0.58, D * 0.35] };
  return g;
}
