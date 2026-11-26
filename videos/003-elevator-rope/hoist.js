// The hero prop of 003: Otis's safety hoist, as shown at the New York Crystal Palace in 1854.
//   makeTower()      two tall oak guide rails with iron ratchet racks (saw teeth facing in), back posts and braces, a top
//                    beam with two iron sheaves, an outrigger post for the rope's run down to the engine, brass trim
//   makePlatform()   the open plank platform, its side irons, the crosshead, the bent wagon spring across the top, the
//                    two iron catches at its ends and the rope eye. set({ bend, out }) bends the spring and slides the catches
//   makeRope()       a rope drawn through any points, rebuilt each frame (pure function of the points)
//   makeSteamEngine() vertical boiler, cylinder, crank, flywheel and the winding drum the rope runs to
// Local space: rails at x = +-RAILX, the platform hangs at x = 0, z = 0; the camera side is +z. Floor y = 0.
import * as THREE from 'three';
import { paint, metal, matte, mapped, brass, steel, iron, copper, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, band, pipe, rivets, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { wood, OAK, WALNUT } from '@kit/toy/furniture.js';

export const RAILX = 1.45, TOP = 12.5;
export const CH = 2.6; // crosshead beam centre above the platform's floor level
export const DECK = 0.24; // deck top
export const TOOTH_P = 0.22; // ratchet pitch
export const RED = '#b8352e', CREAM = '#efe3c4', NAVY = '#24345c';
export const SHEAVE_A = [0.45, TOP + 0.62, 0], SHEAVE_B = [2.9, TOP + 0.62, 0], SHEAVE_R = 0.45;
export const DOWN_X = SHEAVE_B[0] + SHEAVE_R; // the rope's run down to the engine drum

const oakPost = () => wood('#9a6a3c', 4, 0.5, 0.35);
const ironDark = () => metal('#2c2a33', 0.42, { metalness: 0.75 });

// ---- ratchet rack: one InstancedMesh of saw teeth on the inner face of a rail ----------
// Each tooth has a flat top ledge (the catch lands on it) and slopes back to the rack below.
function teethGeo(depth = 0.075, h = TOOTH_P * 0.86, w = 0.15) {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(depth, 0); s.lineTo(0, -h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  g.translate(0, 0, -w / 2);
  return g;
}
export function rack(side, ledges, { mat = iron(0.38) } = {}) {
  // side = +1 for the rail at +x (teeth point toward -x), -1 for the rail at -x
  const g = new THREE.Group();
  const y0 = ledges[0] - 0.4, y1 = ledges[ledges.length - 1] + 0.3;
  g.add(M(rbox(0.05, y1 - y0, 0.18, 0.01), mat, { at: [side * (RAILX - 0.155), (y0 + y1) / 2, 0] }));
  const im = new THREE.InstancedMesh(teethGeo(), mat, ledges.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, side > 0 ? Math.PI : 0, 0));
  ledges.forEach((y, i) => im.setMatrixAt(i, m.compose(new THREE.Vector3(side * (RAILX - 0.18), y, 0), q, new THREE.Vector3(1, 1, 1))));
  im.castShadow = im.receiveShadow = true;
  g.add(im);
  // bolts down the rack, every fifth tooth
  const spots = [];
  for (let i = 2; i < ledges.length; i += 5) for (const z of [-0.06, 0.06]) spots.push({ p: new THREE.Vector3(side * (RAILX - 0.13), ledges[i] - 0.12, z + Math.sign(z) * 0.05), n: new THREE.Vector3(0, 0, Math.sign(z)) });
  if (spots.length) g.add(rivets(spots, 0.02, brass(0.25)));
  return g;
}

// ---- sheave: grooved iron wheel with spokes and a brass hub, turning round z -------------
export function makeSheave(r = SHEAVE_R, { color = RED } = {}) {
  const g = new THREE.Group(), wheel = new THREE.Group();
  g.add(wheel);
  const rim = lathe([[r * 0.86, -0.07], [r, -0.08], [r * 0.93, -0.03], [r * 0.9, 0], [r * 0.93, 0.03], [r, 0.08], [r * 0.86, 0.07]], 40);
  rim.rotateX(Math.PI / 2);
  wheel.add(M(rim, iron(0.35)));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    wheel.add(M(rbox(0.05, r * 0.82, 0.035, 0.01), paint(color), { at: [Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, 0], rot: [0, 0, a - Math.PI / 2] }));
  }
  wheel.add(M(cyl(r * 0.2, 0.16, 20), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.035, 0.32, 10), steel(0.25), { rot: [Math.PI / 2, 0, 0] }));
  // the fork that holds it
  for (const z of [-0.13, 0.13]) g.add(M(rbox(0.12, r + 0.5, 0.03, 0.01), ironDark(), { at: [0, -(r + 0.5) / 2 + 0.02, z] }));
  g.userData.wheel = wheel;
  return g;
}

// ---- rope --------------------------------------------------------------------------
const CYL = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
const BALL = new THREE.SphereGeometry(1, 10, 8);
const _a = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
export function makeRope(n = 24, r = 0.035, color = '#c8a26a') {
  const g = new THREE.Group(), mat = matte(color, 0.75), segs = [], knots = [];
  for (let i = 0; i < n; i++) { const m = M(CYL, mat); segs.push(m); g.add(m); }
  for (let i = 0; i < n - 1; i++) { const m = M(BALL, mat); m.scale.setScalar(r); knots.push(m); g.add(m); }
  const pts = Array.from({ length: n + 1 }, () => new THREE.Vector3());
  return {
    g,
    // points: [[x,y,z], ...] (two or more); smooth = true runs a curve through them
    set(points, { smooth = true } = {}) {
      const P = points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p)));
      if (P.length < 2) { g.visible = false; return; }
      g.visible = true;
      if (smooth && P.length > 2) {
        const c = new THREE.CatmullRomCurve3(P, false, 'centripetal');
        for (let i = 0; i <= n; i++) c.getPointAt(i / n, pts[i]);
      } else {
        // straight runs between the points, length shared out by distance
        const L = [0];
        for (let i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1]));
        for (let i = 0; i <= n; i++) {
          const d = (L[L.length - 1] * i) / n;
          let k = 1;
          while (k < P.length - 1 && L[k] < d) k++;
          const u = (d - L[k - 1]) / Math.max(1e-6, L[k] - L[k - 1]);
          pts[i].lerpVectors(P[k - 1], P[k], Math.min(1, Math.max(0, u)));
        }
      }
      for (let i = 0; i < n; i++) {
        const m = segs[i], a = pts[i], b = pts[i + 1];
        _a.subVectors(b, a);
        const len = _a.length() || 1e-6;
        m.position.addVectors(a, b).multiplyScalar(0.5);
        m.scale.set(r, len, r);
        m.quaternion.setFromUnitVectors(_Y, _a.multiplyScalar(1 / len));
        if (i) knots[i - 1].position.copy(a);
      }
    },
  };
}

// ---- the tower ----------------------------------------------------------------------
// ledges: the heights of the teeth's flat tops. Returns { g, sheaveA, sheaveB }.
export function makeTower({ ledges, top = TOP, sign = true } = {}) {
  const g = new THREE.Group(), post = oakPost(), dark = ironDark();
  // sill frame on the floor
  g.add(M(rbox(3.6, 0.22, 0.5, 0.02), post, { at: [0, 0.11, 0] }), M(rbox(3.6, 0.22, 0.4, 0.02), post, { at: [0, 0.11, -1.25] }));
  for (const x of [-RAILX, RAILX]) g.add(M(rbox(0.4, 0.22, 1.9, 0.02), post, { at: [x, 0.11, -0.6] }));
  for (const x of [-1.6, 1.6]) for (const z of [0.26, -1.46]) g.add(M(rbox(0.36, 0.04, 0.05, 0.008), dark, { at: [x, 0.16, z] }));
  // the two guide rails, and two lighter back posts
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.26, top, 0.34, 0.025), post, { at: [s * RAILX, top / 2, 0] }));
    g.add(M(rbox(0.2, top - 0.3, 0.2, 0.02), post, { at: [s * RAILX, (top - 0.3) / 2, -1.25] }));
    // brass bands round the rails, iron straps round the back posts
    for (let y = 1.2; y < top - 0.5; y += 2.2) {
      g.add(M(rbox(0.3, 0.07, 0.38, 0.01), brass(0.22), { at: [s * RAILX, y, 0] }));
      g.add(M(rbox(0.23, 0.05, 0.23, 0.008), dark, { at: [s * RAILX, y + 0.3, -1.25] }));
      // tie from rail to back post
      g.add(M(rbox(0.1, 0.12, 1.1, 0.01), post, { at: [s * (RAILX + 0.02), y + 0.3, -0.66] }));
    }
    // x-braces up the side
    for (let y = 1.5; y < top - 1.5; y += 2.2) {
      const len = Math.hypot(2.2, 1.1), a = Math.atan2(1.1, 2.2);
      g.add(M(rbox(0.06, len, 0.08, 0.01), post, { at: [s * (RAILX + 0.08), y + 1.4, -0.66], rot: [a, 0, 0] }));
    }
    g.add(rack(s, ledges));
    // brass finial on each post top
    g.add(M(lathe([[0.15, 0], [0.16, 0.06], [0.1, 0.12], [0.13, 0.24], [0.04, 0.36], [0, 0.4]], 20), brass(0.18), { at: [s * RAILX, top + 0.38, -1.25] }));
  }
  // back braces between the back posts
  for (let y = 1.5; y < top - 2; y += 3.2) {
    const len = Math.hypot(2 * RAILX, 3.0), a = Math.atan2(2 * RAILX, 3.0);
    for (const s of [-1, 1]) g.add(M(rbox(0.07, len, 0.06, 0.01), post, { at: [0, y + 1.5, -1.3], rot: [0, 0, s * a] }));
  }
  // top beam, outrigger post and its brace
  g.add(M(rbox(6.2, 0.38, 0.42, 0.03), post, { at: [1.1, top + 0.19, 0] }));
  for (const x of [-1.8, 4.0]) g.add(M(rbox(0.1, 0.44, 0.46, 0.01), brass(0.2), { at: [x, top + 0.19, 0] }));
  g.add(M(rbox(0.22, top, 0.22, 0.02), post, { at: [4.0, top / 2, -0.45] }));
  for (let y = 2.2; y < top; y += 3.3) g.add(M(rbox(0.24, 0.06, 0.24, 0.008), brass(0.22), { at: [4.0, y, -0.45] }));
  g.add(M(rbox(0.08, 3.4, 0.08, 0.01), post, { at: [3.0, top - 1.35, -0.25], rot: [0, 0, -0.62] }));
  g.add(M(rbox(3.6, 0.2, 0.3, 0.02), post, { at: [RAILX + 1.2 - 0.25, top - 0.25, -0.45] }));
  // iron straps with bolt heads on the beam
  const bolts = [];
  for (const x of [-1.45, 1.45, 3.9]) {
    g.add(M(rbox(0.36, 0.42, 0.46, 0.01), dark, { at: [x, top + 0.19, 0], scale: [0.4, 1.03, 1.03] }));
    for (const y of [0.08, 0.3]) bolts.push({ p: new THREE.Vector3(x, top + y, 0.24), n: new THREE.Vector3(0, 0, 1) });
  }
  g.add(rivets(bolts, 0.03, brass(0.25)));
  // the two sheaves on brackets above the beam
  const sheaveA = makeSheave(), sheaveB = makeSheave();
  sheaveA.position.set(...SHEAVE_A);
  sheaveB.position.set(...SHEAVE_B);
  g.add(sheaveA, sheaveB);
  // sign board over the left of the beam
  if (sign) {
    const board = M(rbox(2.1, 0.75, 0.08, 0.02), mapped(signTex(['OTIS', { t: 'SAFETY HOIST', size: 0.6 }], { w: 512, h: 192, bg: NAVY, fg: '#f6d37a', border: '#f2b24a' }), 0.5, { roughness: 0.45 }), { at: [-0.9, top + 1.05, 0.05] });
    g.add(board);
    for (const x of [-1.7, -0.1]) g.add(M(cyl(0.03, 0.5, 8), brass(0.2), { at: [x, top + 0.55, 0.05] }));
    // bunting along the beam
    const flags = ['#c44140', '#f0e4c4', '#2b4d8c', '#f0b83a'];
    for (let i = 0; i < 13; i++) {
      const tri = new THREE.Shape();
      tri.moveTo(-0.17, 0); tri.lineTo(0.17, 0); tri.lineTo(0, -0.34); tri.closePath();
      g.add(M(new THREE.ShapeGeometry(tri), matte(flags[i % 4], 0.8, { side: THREE.DoubleSide }), { at: [-1.75 + i * 0.47, top - 0.01 - Math.sin((i / 12) * Math.PI) * 0.25, 0.23], cast: false }));
    }
  }
  return { g, sheaveA, sheaveB };
}

// ---- the platform with its wagon spring and catches ----------------------------------
// set({ bend: 1 = spring bent (rope tight, catches in), 0 = flat (catches out), out: override catch travel 0..1 })
export function makePlatform({ xray = false } = {}) {
  const g = new THREE.Group(), post = oakPost(), dark = ironDark();
  // plank deck with an iron edge and corner brackets
  const deckTex = plankTex('#b48a58', 21, 7);
  const deck = M(rbox(2.2, 0.12, 1.9, 0.02), mapped(deckTex, 0.7, { roughness: 0.6 }), { at: [0, DECK - 0.06, 0] });
  g.add(deck);
  for (const z of [-0.96, 0.96]) g.add(M(rbox(2.24, 0.08, 0.04, 0.01), dark, { at: [0, DECK - 0.07, z] }));
  for (const x of [-1.11, 1.11]) g.add(M(rbox(0.04, 0.08, 1.94, 0.01), dark, { at: [x, DECK - 0.07, 0] }));
  g.add(M(rbox(2.0, 0.1, 0.12, 0.01), post, { at: [0, DECK - 0.17, 0.6] }), M(rbox(2.0, 0.1, 0.12, 0.01), post, { at: [0, DECK - 0.17, -0.6] }));
  // side irons: from the deck up to the crosshead, with diagonal stays and brass guide shoes round the rails
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.12, CH - DECK + 0.1, 0.12, 0.012), post, { at: [s * 1.02, (CH + DECK) / 2, 0] }));
    for (const z of [-1, 1]) g.add(M(pipe([[s * 1.02, CH - 0.4, 0], [s * 1.0, DECK + 0.02, z * 0.88]], 0.018, 6, 6), dark));
    for (const y of [DECK + 0.25, CH - 0.25]) {
      g.add(M(rbox(0.22, 0.2, 0.06, 0.01), brass(0.22), { at: [s * (RAILX - 0.1), y, 0.2] }), M(rbox(0.22, 0.2, 0.06, 0.01), brass(0.22), { at: [s * (RAILX - 0.1), y, -0.2] }));
      for (const z of [-0.2, 0.2]) g.add(M(rbox(0.36, 0.05, 0.05, 0.01), dark, { at: [s * (RAILX - 0.27), y, z] }));
    }
  }
  // crosshead beam with iron straps
  g.add(M(rbox(2.16, 0.18, 0.24, 0.02), post, { at: [0, CH, 0] }));
  const spots = [];
  for (const x of [-0.9, -0.3, 0.3, 0.9]) { g.add(M(rbox(0.06, 0.2, 0.26, 0.006), dark, { at: [x, CH, 0] })); spots.push({ p: new THREE.Vector3(x, CH, 0.13), n: new THREE.Vector3(0, 0, 1) }); }
  // brass guide boxes the catches slide through
  for (const s of [-1, 1]) g.add(M(rbox(0.2, 0.15, 0.2, 0.02), brass(0.2), { at: [s * 1.0, CH, 0] }));
  g.add(rivets(spots, 0.022, brass(0.25)));

  // the wagon spring: four steel leaves clamped at the middle; bent = arched up by the rope's pull
  const leafMat = metal('#9aa3ab', 0.24), NSEG = 12, LEAVES = [2.0, 1.7, 1.4, 1.1];
  const leafSegs = LEAVES.map(() => Array.from({ length: NSEG }, () => { const m = M(new THREE.BoxGeometry(1, 0.035, 0.16), leafMat); g.add(m); return m; }));
  const clamp = M(rbox(0.22, 0.16, 0.22, 0.02), brass(0.18));
  const eye = G(M(new THREE.TorusGeometry(0.07, 0.022, 8, 18), brass(0.2)), M(cyl(0.05, 0.12, 10), steel(0.3), { at: [0, -0.1, 0] }));
  g.add(clamp, eye);
  // links from the spring's ends to the catches, and the catches themselves
  const links = [-1, 1].map(() => { const m = M(new THREE.BoxGeometry(1, 0.05, 0.05), dark); g.add(m); return m; });
  const catches = [-1, 1].map((s) => {
    const c = new THREE.Group();
    c.add(M(rbox(0.27, 0.1, 0.12, 0.012), metal('#3a3440', 0.35, { metalness: 0.8 }), { at: [s * 0.135, 0, 0] }));
    const tip = new THREE.Shape();
    tip.moveTo(0, 0.05); tip.lineTo(0.09, 0.05); tip.lineTo(0, -0.05); tip.closePath();
    const tg = new THREE.ExtrudeGeometry(tip, { depth: 0.12, bevelEnabled: false });
    tg.translate(0, 0, -0.06);
    if (s < 0) tg.scale(-1, 1, 1);
    c.add(M(tg, metal('#3a3440', 0.35, { metalness: 0.8 }), { at: [s * 0.27, 0, 0] }));
    g.add(c);
    return c;
  });
  const top = CH + 0.09, YB = top + 0.02, STACK = 0.04 * (LEAVES.length - 1);
  const archS = (k) => 0.3 * k; // the main leaf's rise at the middle
  const chord0 = (k) => LEAVES[0] * (1 - 0.13 * k);
  // every leaf follows the main leaf's curve, one leaf thickness lower per leaf
  const curveY = (x, k) => { const c = chord0(k); return YB + STACK + archS(k) * Math.max(0, 1 - (2 * x / c) ** 2); };
  let state = { bend: 1, out: 0 };
  function set({ bend = 1, out = null } = {}) {
    const k = Math.min(1, Math.max(0, bend));
    state = { bend: k, out: out ?? 1 - k };
    LEAVES.forEach((L, li) => {
      const half = (L / LEAVES[0]) * chord0(k) / 2;
      for (let i = 0; i < NSEG; i++) {
        const x0 = -half + (2 * half * i) / NSEG, x1 = -half + (2 * half * (i + 1)) / NSEG;
        const ya = curveY(x0, k) - li * 0.04, yb = curveY(x1, k) - li * 0.04;
        const m = leafSegs[li][i];
        m.position.set((x0 + x1) / 2, (ya + yb) / 2, 0);
        m.scale.set(Math.hypot(x1 - x0, yb - ya) * 1.04, 1, 1);
        m.rotation.set(0, 0, Math.atan2(yb - ya, x1 - x0));
      }
    });
    const mid = YB + STACK + archS(k);
    clamp.position.set(0, mid - STACK / 2, 0);
    eye.position.set(0, mid + 0.17, 0);
    const end = chord0(k) / 2, o = state.out;
    catches.forEach((c, i) => {
      const s = i ? 1 : -1, x = s * (0.8 + 0.11 * o);
      c.position.set(x, CH, 0);
      const l = links[i], ax = s * end, ay = YB + STACK, bx = x, by = CH + 0.03;
      l.position.set((ax + bx) / 2, (ay + by) / 2, 0);
      l.scale.set(Math.max(0.02, Math.hypot(bx - ax, by - ay)), 1, 1);
      l.rotation.set(0, 0, Math.atan2(by - ay, bx - ax));
    });
  }
  set({ bend: 1 });
  // where the rope ties on (in platform space), and the catch tips
  const ropeEye = (bend = state.bend) => [0, YB + STACK + archS(bend) + 0.24, 0];
  const catchTip = (s, out = state.out) => [s * (0.8 + 0.11 * out + 0.36), CH, 0];
  const springTop = (bend = state.bend) => [0, YB + STACK + archS(bend), 0];
  g.userData = { set, ropeEye, catchTip, catches, leaves: leafSegs, deck };
  return { g, set, ropeEye, catchTip, springTop, catches, clamp, leafSegs, links, eye };
}

// ---- steam engine and winding drum ---------------------------------------------------
// Local space: the drum's axis runs along z through (0, 1.1, 0); the rope leaves its -x side going up.
// Returns { g, drum, fly, crank, lever, chimney: [x,y,z] top of the stack }.
export const DRUM_R = 0.38;
export function makeSteamEngine() {
  const g = new THREE.Group(), dark = ironDark();
  // bed
  g.add(M(rbox(3.2, 0.3, 2.2, 0.03), matte('#7a6f66', 0.9), { at: [1.1, 0.15, 0] }));
  g.add(M(rbox(3.26, 0.06, 2.26, 0.01), brass(0.25), { at: [1.1, 0.31, 0] }));
  // drum frame and drum
  for (const z of [-0.55, 0.55]) g.add(M(rbox(0.5, 0.95, 0.1, 0.02), paint('#2f5d50'), { at: [0, 0.75, z] }));
  const drum = new THREE.Group();
  drum.position.set(0, 1.1, 0);
  g.add(drum);
  const dr = lathe([[DRUM_R + 0.1, -0.5], [DRUM_R + 0.1, -0.44], [DRUM_R, -0.42], [DRUM_R, 0.42], [DRUM_R + 0.1, 0.44], [DRUM_R + 0.1, 0.5]], 32);
  dr.rotateX(Math.PI / 2);
  drum.add(M(dr, wood(OAK, 8, 0.45, 0.5)));
  for (const z of [-0.47, 0.47]) drum.add(M(new THREE.TorusGeometry(DRUM_R + 0.1, 0.02, 8, 32), brass(0.2), { at: [0, 0, z] }));
  // coils of rope on it
  for (let i = 0; i < 9; i++) drum.add(M(new THREE.TorusGeometry(DRUM_R + 0.03, 0.033, 6, 28), matte('#c8a26a', 0.75), { at: [0, 0, -0.32 + i * 0.075] }));
  g.add(M(cyl(0.05, 1.6, 10), steel(0.25), { at: [0, 1.1, -0.25], rot: [Math.PI / 2, 0, 0] }));
  // flywheel on the shaft
  const fly = new THREE.Group();
  fly.position.set(0, 1.1, -0.95);
  g.add(fly);
  fly.add(M(new THREE.TorusGeometry(0.82, 0.07, 10, 40), iron(0.3)));
  fly.add(M(new THREE.TorusGeometry(0.75, 0.02, 6, 40), brass(0.2), { at: [0, 0, 0.06] }));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; fly.add(M(rbox(0.06, 0.78, 0.04, 0.01), paint(RED), { at: [Math.cos(a) * 0.39, Math.sin(a) * 0.39, 0], rot: [0, 0, a - Math.PI / 2] })); }
  fly.add(M(cyl(0.13, 0.14, 18), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  // crank pin and connecting rod, horizontal cylinder
  const crank = new THREE.Group();
  crank.position.set(0, 1.1, -0.72);
  g.add(crank);
  crank.add(M(rbox(0.1, 0.36, 0.06, 0.01), steel(0.3), { at: [0, 0.16, 0] }));
  const rod = M(new THREE.BoxGeometry(1, 0.06, 0.05), steel(0.25));
  g.add(rod);
  const cylG = new THREE.Group();
  g.add(cylG);
  cylG.add(M(cyl(0.22, 0.8, 24), paint('#2f5d50'), { at: [1.65, 1.1, -0.72], rot: [0, 0, Math.PI / 2] }));
  for (const x of [1.25, 2.05]) cylG.add(M(new THREE.TorusGeometry(0.225, 0.02, 8, 24), brass(0.2), { at: [x, 1.1, -0.72], rot: [0, Math.PI / 2, 0] }));
  cylG.add(M(rbox(0.5, 0.18, 0.3, 0.02), paint('#2f5d50'), { at: [1.65, 1.36, -0.72] }));
  cylG.add(M(cyl(0.025, 1.6, 8), steel(0.2), { at: [1.0, 1.1, -0.72], rot: [0, 0, Math.PI / 2] }));
  // vertical boiler with brass bands and rivets, chimney with a crown
  const B = [2.35, 0, 0.42];
  g.add(M(lathe([[0, 0.3], [0.62, 0.3], [0.62, 2.3], [0.5, 2.55], [0.2, 2.65], [0, 2.65]], 32), paint(RED), { at: B }));
  for (const y of [0.55, 1.15, 1.75, 2.25]) g.add(M(band(0.62, 0.07, 0.014, 40), brass(0.2), { at: [B[0], y, B[2]] }));
  const rs = [];
  for (const y of [0.85, 1.45, 2.0]) for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; rs.push({ p: new THREE.Vector3(B[0] + Math.cos(a) * 0.625, y, B[2] + Math.sin(a) * 0.625), n: new THREE.Vector3(Math.cos(a), 0, Math.sin(a)) }); }
  g.add(rivets(rs, 0.016, steel(0.3)));
  g.add(M(rbox(0.34, 0.3, 0.05, 0.02), dark, { at: [B[0], 0.6, B[2] + 0.63] }));
  g.add(M(cyl(0.16, 2.4, 18), dark, { at: [B[0], 3.85, B[2]] }));
  g.add(M(lathe([[0.16, 0], [0.26, 0.1], [0.3, 0.3], [0.22, 0.34]], 18), brass(0.2), { at: [B[0], 5.0, B[2]] }));
  // gauge, whistle and the steam pipe to the cylinder
  g.add(M(cyl(0.12, 0.05, 24), brass(0.18), { at: [B[0] - 0.4, 1.9, B[2] + 0.5], rot: [Math.PI / 2, 0, 0.6] }));
  g.add(M(new THREE.CircleGeometry(0.1, 24), matte('#f6f1e2', 0.4), { at: [B[0] - 0.39, 1.9, B[2] + 0.53], rot: [0, 0.6, 0], cast: false }));
  g.add(M(lathe([[0.03, 0], [0.05, 0.05], [0.05, 0.2], [0.02, 0.24]], 12), brass(0.18), { at: [B[0] + 0.2, 2.62, B[2]] }));
  g.add(M(pipe([[B[0] - 0.2, 2.5, B[2] + 0.2], [B[0] - 0.5, 2.0, -0.3], [1.65, 1.5, -0.72]], 0.04, 8, 20), copper(0.3)));
  // the stop lever the stoker pulls
  const lever = new THREE.Group();
  lever.position.set(3.37, 0.0, 1.1);
  g.add(lever);
  lever.add(M(cyl(0.025, 1.1, 8), steel(0.25), { at: [0, 0.55, 0] }), M(new THREE.SphereGeometry(0.06, 12, 8), paint(RED), { at: [0, 1.1, 0] }));
  g.add(M(rbox(0.2, 0.12, 0.2, 0.02), dark, { at: [3.37, 0.06, 1.1] }));
  // coal bin with a shovel
  g.add(M(rbox(0.8, 0.5, 0.6, 0.03), dark, { at: [3.1, 0.25, -0.55] }));
  const r = rng(5);
  for (let i = 0; i < 26; i++) g.add(M(new THREE.IcosahedronGeometry(0.06 + r() * 0.04, 0), matte('#1d1b22', 0.6), { at: [3.1 + (r() - 0.5) * 0.65, 0.5 + r() * 0.08, -0.55 + (r() - 0.5) * 0.45], rot: [r() * 3, r() * 3, 0] }));
  const update = (ang) => {
    drum.rotation.z = ang;
    fly.rotation.z = ang;
    crank.rotation.z = ang;
    const px = Math.cos(ang + Math.PI / 2) * 0.32 * -1, py = Math.sin(ang + Math.PI / 2) * 0.32;
    const ax = 0 + px, ay = 1.1 + py, bx = 1.15, by = 1.1;
    rod.position.set((ax + bx) / 2, (ay + by) / 2, -0.72);
    rod.scale.set(Math.hypot(bx - ax, by - ay), 1, 1);
    rod.rotation.set(0, 0, Math.atan2(by - ay, bx - ax));
  };
  update(0);
  return { g, drum, fly, crank, lever, update, chimney: [B[0], 5.4, B[2]], boiler: B };
}

// ---- held props ----------------------------------------------------------------------
export function axe() {
  const g = new THREE.Group();
  g.add(M(cyl(0.018, 0.75, 8), matte('#a8794a', 0.75), { at: [0, 0.2, 0] }));
  const head = new THREE.Shape();
  head.moveTo(0, -0.05); head.lineTo(0.08, -0.06); head.quadraticCurveTo(0.2, -0.1, 0.22, -0.13); head.lineTo(0.24, 0.12); head.quadraticCurveTo(0.2, 0.08, 0.08, 0.06); head.lineTo(0, 0.05); head.closePath();
  const hg = new THREE.ExtrudeGeometry(head, { depth: 0.03, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 });
  hg.translate(-0.02, 0, -0.015);
  g.add(M(hg, steel(0.28), { at: [0, 0.5, 0] }));
  return g;
}
