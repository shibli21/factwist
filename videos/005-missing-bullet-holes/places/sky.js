// 005, place: THE SKY. Three shots high above a cloud deck.
//   shot 3   (CUT.s3 to s4)    nine bombers stacked up in flak; one is hit on "losing" and drops away
//   shot 12  (CUT.s12 to s13)  three bombers; tracers land evenly from nose to tail, engines included
//   shot 13  (CUT.s13 to s14)  the two with engine hits burn and fall; the third flies on toward the low sun
//
// buildSky() -> { g, update(t, cameraPos), shots, labels }. Everything is built round the local origin: the planes
// fly along +x at y = 0 and the clouds reach down to y = -262. Put `g` anywhere far from the other places, with a
// y offset of 0 (the stage aims the sun's shadow box at y = 0), and add `origin` to each shot.
// Everything in update(t) is a pure function of t.
import * as THREE from 'three';
import { canvasTex } from '@kit/toy/mat.js';
import { rng, scatter } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { smoke, puffs, tracers, fire, sparks, glint, propDisc } from '@kit/toy/fx.js';
import { makeStickman } from '@kit/actor';
import { makeBomber } from '../bomber.js';
import timing from '../timing.json';

const { W, CUT } = timing;

const AIR = 34;   // m/s the air streams back past the planes (smoke, contrails)
const CLOUD = 42; // m/s the cloud decks slide back below them
const T_HIT = W.losing; // shot 3: the hero is hit
const T_FIRE = 41.85, T_FALL_A = 42.05, T_FALL_B = 42.35; // shot 13
const FLAK_T = [5.35, 5.95, 6.5, 6.96, 7.75, 8.3]; // a sound sits on each of these

// ---- light: cold and thin at altitude -------------------------------------------------
// Modelled on MOOD.DAY, but deeper overhead and paler at the horizon, with a brighter, cooler sun and lilac-grey haze.
// The clouds are kept a muted lilac-grey (see buildClouds) so the green planes stay the most saturated thing in frame.
const COLD = {
  sun: '#fff4e0', sunI: 2.7, top: '#1f4688', hor: '#8fabd0', gnd: '#8799bd', glow: 0.9, disc: 16, envI: 0.72,
  haze: '#8799bd', hazeD: 0.0022, charTint: '#f7faff', charShadow: [0.6, 0.63, 0.75], bloom: 0.45, exposure: 0.95, sat: 1.08,
};
export const SKY_HIGH = { ...COLD, sunDir: dir(52, 40) }; // shot 3: a high cool sun from ahead and to the right
export const SKY_LOW = { ...COLD, sun: '#ffe2b6', sunI: 3.1, top: '#26467f', hor: '#a3a3bd', haze: '#8b90ae', gnd: '#8b90ae', glow: 1.1, disc: 16, envI: 0.66, exposure: 0.92, sunDir: dir(76, 17) }; // shot 12: a low sun ahead of the planes
export const SKY_SUNWARD = { ...SKY_LOW, sun: '#ffd6a0', hor: '#b9a3a2', haze: '#91889f', gnd: '#91889f', glow: 0.9, disc: 9, envI: 0.85, sunDir: dir(90, 8) }; // shot 13: the sun low and dead ahead

// ---- small helpers -----------------------------------------------------------------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ONE = V(1, 1, 1);
const _e = new THREE.Euler(0, 0, 0, 'YZX'), _q = new THREE.Quaternion(), _p = V(0, 0, 0), _v = V(0, 0, 0);
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
// A frame laid along a view line: a = metres away from the camera side, b = metres to screen right, h = metres up.
const frame = (deg) => {
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  return (a, b, h) => [-c * a + s * b, h, -s * a - c * b];
};

// ---- clouds -----------------------------------------------------------------------
// Heaps of small flattened matte spheres (no cards). A puff is lit as part of its heap: its normals lean away from
// the heap's centre, so a heap shades as one soft mass with a lumpy outline instead of a pile of balls. Undersides are
// darker, the outline has a pale rim, the haze takes the far heaps and the depth blur softens the rest.
const RIM = { color: { value: new THREE.Color('#e9edf8') }, amt: { value: 0.3 } };
function cloudMat(rim = true) {
  const mat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uRim = RIM.color;
    sh.uniforms.uRimAmt = rim ? RIM.amt : { value: 0 };
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'attribute vec3 iHeap;\nvoid main() {')
      .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
        vec3 heapN = normalize((instanceMatrix * vec4(position, 1.0)).xyz - iHeap);
        transformedNormal = normalize(mix(transformedNormal, normalMatrix * heapN, 0.78));`);
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'uniform vec3 uRim; uniform float uRimAmt;\nvoid main() {')
      .replace('#include <opaque_fragment>', `
        vec3 wN = inverseTransformDirection(normal, viewMatrix);
        outgoingLight *= mix(0.5, 1.0, smoothstep(-0.7, 0.5, wN.y));      // shaded underside
        float rimK = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.4);
        outgoingLight = mix(outgoingLight, uRim, rimK * uRimAmt);          // soft pale edge
        #include <opaque_fragment>`);
  };
  return mat;
}
// spots: [x, y, z, sx, sy, sz, heapX, heapY, heapZ]
function heap(r, cx, cz, y0, R, out) {
  const n = Math.round(10 + R * 0.4), H = R * (0.32 + r() * 0.3);
  for (let i = 0; i < n; i++) {
    const k = Math.sqrt(r()) * 0.95, th = r() * 6.283, rb = R * (0.2 + r() * 0.15) * (1 - 0.45 * k);
    out.push([cx + Math.cos(th) * k * R, y0 + H * (1 - k * k) + (r() - 0.5) * rb * 0.3, cz + Math.sin(th) * k * R, rb * (0.95 + r() * 0.25), rb * (0.62 + r() * 0.2), rb, cx, y0 - R * 0.35, cz]);
  }
}
function cloudMesh(spots, colors, seg = [14, 9], rim = true) {
  const im = scatter(new THREE.SphereGeometry(1, seg[0], seg[1]), cloudMat(rim), spots.length, (i, d) => {
    const s = spots[i];
    d.position.set(s[0], s[1], s[2]);
    d.scale.set(s[3], s[4], s[5]);
    d.rotation.y = i * 1.7;
  }, { cast: false, receive: false, colors });
  im.geometry.setAttribute('iHeap', new THREE.InstancedBufferAttribute(new Float32Array(spots.flatMap((s) => [s[6], s[7], s[8]])), 3));
  im.frustumCulled = false;
  return im;
}
const GREYS = ['#c6c8da', '#bbbed3', '#d0cfde', '#c2c3d2'];
function buildClouds() {
  const g = new THREE.Group(), r = rng(7);
  // the deck the planes fly over: cumulus tops between y = -128 and about -85
  const top = [];
  for (let x = -1080; x <= 1080; x += 72) for (let z = -720; z <= 720; z += 72) {
    if (r() < 0.24) continue;
    heap(r, x + (r() - 0.5) * 60, z + (r() - 0.5) * 60, -128 + r() * 10, 22 + r() * 24, top);
  }
  g.add(cloudMesh(top, GREYS));
  // an unbroken, flatter, hazier undercast far below, showing through the gaps
  const low = [];
  for (let x = -1500; x <= 1500; x += 150) for (let z = -1200; z <= 1200; z += 150) {
    const R = 95 + r() * 70, px = x + (r() - 0.5) * 120, py = -262 + r() * 14, pz = z + (r() - 0.5) * 120;
    low.push([px, py, pz, R, R * (0.07 + r() * 0.05), R * (0.8 + r() * 0.4), px, py - 4 * R, pz]);
  }
  g.add(cloudMesh(low, ['#9ea4bd', '#979db8', '#a6aac0'], [48, 14], false));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshStandardMaterial({ color: '#959bb6', roughness: 1, metalness: 0 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -262;
  g.add(floor);
  return g;
}
// A few towers of cloud standing on the horizon; they barely move.
function buildTowers() {
  const r = rng(19), spots = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283 + r() * 0.35, d = 300 + r() * 190, cx = Math.cos(a) * d, cz = Math.sin(a) * d;
    const hgt = 55 + r() * 60, wid = 42 + r() * 28, n = 60 + Math.floor(r() * 30);
    for (let k = 0; k < n; k++) {
      const u = Math.pow(r(), 0.8), rad = wid * (1 - 0.55 * u) * Math.sqrt(r()), th = r() * 6.283, rb = (8 + r() * 12) * (1 - 0.35 * u);
      spots.push([cx + Math.cos(th) * rad, -130 + u * hgt, cz + Math.sin(th) * rad, rb * 1.1, rb * 0.78, rb, cx, -130 + hgt * 0.25, cz]);
    }
  }
  return cloudMesh(spots, GREYS);
}

// ---- a flying bomber ------------------------------------------------------------------
// Wraps makeBomber: blurred propeller discs, a pose that is a function of time, points on it at any time.
function makePlane({ detail = true, shadows = true, seed = 1 } = {}) {
  const bomber = makeBomber({ flying: true, holes: 0, seed: 5, detail });
  const g = new THREE.Group();
  g.add(bomber);
  if (!shadows) bomber.traverse((o) => { o.castShadow = false; });
  const engines = bomber.userData.props.map((prop, i) => {
    const eng = prop.parent, blades = prop.children.filter((c) => c.isGroup);
    for (const b of blades) b.visible = false;
    const disc = propDisc(1.42);
    disc.g.position.set(prop.position.x + 0.12, 0, 0);
    disc.g.traverse((o) => { o.userData.fx = true; });
    eng.add(disc.g);
    // a point on this engine in the plane's own space; dx runs forward from the back of the cowl
    const at = (dx, dy = 0, dz = 0) => [eng.position.x + dx, eng.position.y + dy, eng.position.z + dz];
    return { eng, prop, blades, disc, at, phase: i * 2.1 + seed };
  });
  const m = new THREE.Matrix4();
  const plane = {
    g, bomber, engines, seed, crew: [],
    motion: () => ({ x: 0, y: 0, z: 0, roll: 0, pitch: 0, yaw: 0 }), // replaced by the place
    deadAt: [Infinity, Infinity, Infinity, Infinity], // when each engine stops
    matrixAt(t) {
      const s = plane.motion(t);
      _e.set(s.roll, s.yaw, s.pitch);
      return m.compose(_p.set(s.x, s.y, s.z), _q.setFromEuler(_e), ONE);
    },
    // where a point of the plane is in the place at time t
    pointAt(t, l) {
      _v.set(l[0], l[1], l[2]).applyMatrix4(plane.matrixAt(t));
      return [_v.x, _v.y, _v.z];
    },
    update(t) {
      plane.matrixAt(t).decompose(g.position, g.quaternion, g.scale);
      engines.forEach((e, i) => {
        const dead = t >= plane.deadAt[i];
        e.disc.g.visible = !dead;
        for (const b of e.blades) b.visible = dead;
        e.prop.rotation.x = dead ? e.phase + (t - plane.deadAt[i]) * 2.4 : (t * 31 + e.phase) % 6.283; // a dead engine windmills
        if (!dead) e.disc.update(t + e.phase);
      });
      for (const c of plane.crew) if (c.face) {
        const p = c.a.rest();
        Object.assign(p, c.pose, c.face(t));
        c.a.setPose(p);
      }
    },
  };
  return plane;
}
const bob = (t, s) => ({
  y: 0.32 * Math.sin(0.8 * t + s * 1.9) + 0.14 * Math.sin(1.7 * t + s * 3.1),
  z: 0.28 * Math.sin(0.6 * t + s * 1.3),
  roll: 0.026 * Math.sin(0.9 * t + s * 2.1),
  pitch: 0.008 * Math.sin(1.3 * t + s),
});

// Crew: only heads show. The pilot and co-pilot look out through the canopy, a gunner sits in the top turret.
// face(t) -> { face, head, look } lets a face change on a word.
function addCrew(plane, { face = null, gunner = true } = {}) {
  const seat = (D, hx, hy, hz, opt, pose) => {
    const a = makeStickman({ D, costume: { kind: 'flight' }, hat: 'flight', ...opt });
    for (const c of a.g.children) if (c !== a.body) c.visible = false; // limbs: inside the body of the plane
    if (a.skin.torso) a.skin.torso.visible = false;
    a.g.rotation.y = Math.PI / 2; // actors face +z, the plane flies along +x
    a.g.position.set(hx - 0.05 * D, hy - 2.225 * D, hz);
    plane.g.add(a.g);
    const p = a.rest();
    Object.assign(p, { face: 'stern' }, pose);
    a.setPose(p);
    plane.crew.push({ a, pose: { face: 'stern', ...pose }, face });
  };
  seat(0.46, 3.5, 1.275, 0, {}, { head: [0.06, 0.04, 0] }); // the canopy's dark floor hides him from the nose down
  if (gunner) seat(0.42, 1.25, 1.385, 0, { hatOpt: { color: '#4f3a2a' } }, { head: [0.5, -0.08, 0] });
}

// Contrails: one soft white line behind each wing, left in the air the plane has flown through.
function contrails(plane, o = {}) {
  return [1, -1].map((side) => smoke({
    at: (b) => plane.pointAt(b, [-1.4, -0.42, side * 4.7]), rate: 46, life: 1.9, rise: 0.12, drift: [-AIR, 0], size: [0.9, 2.6], grow: 0.8, soft: true,
    color: '#eef1fa', opacity: 0.17, spread: 0.1, shade: 0.08, seed: plane.seed * 3 + side, order: 5, ...o,
  }));
}

// ---- bullet holes -----------------------------------------------------------------
function holeTex(seed) {
  const r = rng(seed);
  return canvasTex(128, 128, (c) => {
    c.translate(64, 64);
    const ring = (rad, jag, fill) => {
      c.fillStyle = fill;
      c.beginPath();
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * 6.283, k = rad * (1 + (r() - 0.5) * jag);
        c.lineTo(Math.cos(a) * k, Math.sin(a) * k);
      }
      c.closePath();
      c.fill();
    };
    ring(52, 0.34, '#f1f3f4'); // torn bare-metal rim
    ring(35, 0.3, '#15111a'); // the hole
  });
}
const WING = { x: 2.35, y: -0.38, span: 7.6, root: 3.1, tip: 1.35, sweep: 0.7, di: 0.07 }; // aim points only (bomber.js keeps these private); the true surface is found with a ray
function aimPoint(kind, i, n, r, plane) {
  if (kind === 'body') return V(-5.5 + ((i + r()) / n) * 10.4, (r() - 0.5) * 1.3, (r() - 0.5) * 1.3); // evenly from tail to nose
  if (kind === 'engine') return V(...plane.engines[[0, 1, 0, 1, 2, 3][i % 6]].at(0.15 + r() * 1.35, (r() - 0.5) * 1.0, (r() - 0.5) * 1.0));
  if (i % 5 === 4) return i % 2 ? V(-4.4 - r() * 1.5, 1.1 + r() * 1.9, 0) : V(-4.7 - r() * 1.3, 0.22, (r() < 0.5 ? 1 : -1) * (0.7 + r() * 2.3)); // fin, tailplane
  const side = i % 2 ? -1 : 1, s = 0.06 + ((Math.floor(i / 2) + r()) / Math.ceil(n / 2)) * 0.88, z = s * WING.span, ch = WING.root + (WING.tip - WING.root) * s;
  return V(WING.x - WING.sweep * s - ch * (0.12 + r() * 0.76), WING.y + Math.tan(WING.di) * z, side * (0.85 + z));
}
const ray = new THREE.Raycaster();
const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
// The first piece of skin a bullet flying along D toward `target` meets, in the plane's own space.
function strike(plane, target, D) {
  ray.set(target.clone().addScaledVector(D, -60), D);
  ray.far = 130;
  const body = plane.bomber.userData.air.children[0];
  for (const h of ray.intersectObject(plane.bomber, true)) {
    const o = h.object;
    if (!shown(o) || o.userData.fx || o.userData.hull || o.isInstancedMesh) continue; // propeller blur and rivets: the skin behind takes it
    if (o.material.transparent) return null; // glass
    let kind = null, eng = -1;
    for (let p = o; p && p !== plane.bomber; p = p.parent) {
      const k = plane.engines.findIndex((e) => e.eng === p);
      if (k >= 0) { eng = k; break; }
    }
    if (eng >= 0) {
      const e = plane.engines[eng].eng.position, dx = h.point.x - e.x, rad = Math.hypot(h.point.y - e.y, h.point.z - e.z);
      if (dx > -0.2 && dx < 1.62 && rad > 0.56) kind = 'engine'; // the cowl itself, not the spinner or the nacelle tail
    } else if (o === body) kind = 'body';
    else if (o.material.isMeshPhysicalMaterial && o.material.map) kind = 'wing';
    if (!kind) return null;
    const n = h.face.normal.clone().transformDirection(o.matrixWorld);
    if (n.dot(D) > 0) n.negate();
    return { p: h.point.clone(), n, kind, eng };
  }
  return null;
}
// counts: { body, wing, engine }. Returns [{ p, n, kind, eng, D }] in the plane's own space. Call while the plane sits at the origin.
function findHits(plane, counts, D0, seed) {
  const r = rng(seed), out = [];
  plane.g.updateMatrixWorld(true);
  for (const kind of ['body', 'wing', 'engine']) {
    for (let i = 0; i < (counts[kind] || 0); i++) {
      for (let tries = 0; tries < 60; tries++) {
        const D = D0.clone().add(V((r() - 0.5) * 0.3, (r() - 0.5) * 0.24, (r() - 0.5) * 0.3)).normalize();
        const h = strike(plane, aimPoint(kind, i, counts[kind], r, plane), D);
        if (h && h.kind === kind) { out.push({ ...h, D }); break; }
      }
    }
  }
  return out;
}

// ---- the place ---------------------------------------------------------------------
export function buildSky() {
  const g = new THREE.Group();
  const fxs = []; // every effect with an update(t)
  const add = (parent, ...list) => { for (const f of list) { parent.add(f.g); fxs.push(f); } return list[0]; };

  const clouds = buildClouds();
  const towers = buildTowers();
  g.add(clouds, towers);

  // ================= shot 3: nine bombers in flak =================
  const nine = new THREE.Group();
  g.add(nine);
  const F3 = frame(28); // the camera looks back along the formation from ahead and a little to the right
  const SLOTS = [
    [0, 0, 0], [34, -7.4, 10], [43, 6.8, 12.5],
    [84, -16, 26], [91, -0.5, 29], [97, 14.5, 31],
    [140, -22, 48], [149, -2, 51], [157, 18, 54],
  ];
  const planes9 = SLOTS.map((s, i) => {
    const pl = makePlane({ detail: i < 3, shadows: i < 3, seed: i + 1 });
    const base = F3(...s);
    pl.motion = (t) => {
      const b = bob(t, i + 1);
      return { x: base[0], y: base[1] + b.y, z: base[2] + b.z, roll: b.roll, pitch: b.pitch, yaw: 0 };
    };
    nine.add(pl.g);
    add(nine, ...contrails(pl, i > 5 ? { rate: 30, size: [1.4, 3.2] } : {}));
    return pl;
  });
  // the hero: hit on "losing" in its inner right engine; it shudders, banks toward the dead engine and sinks
  const hero = planes9[0], HE = 0;
  hero.deadAt[HE] = T_HIT + 0.1;
  hero.motion = (t) => {
    const b = bob(t, 1), k = t - T_HIT, s = Math.max(0, k - 0.15);
    const jolt = k > 0 ? Math.exp(-k * 5) * Math.sin(k * 34) : 0;
    return {
      x: -1.9 * s * s, y: b.y - 2.25 * s * s + jolt * 0.25, z: b.z + 1.5 * s * s,
      roll: b.roll + 0.1 * jolt + 0.55 * (1 - Math.exp(-s * 1.3)), pitch: b.pitch - 0.2 * smooth(s / 1.7), yaw: -0.16 * smooth(s / 1.8),
    };
  };
  const shock = (t0, turn) => (t) => (t >= t0 ? { face: 'shock', head: [turn, 0, 0] } : null);
  addCrew(hero, { face: shock(T_HIT, -0.75) });
  addCrew(planes9[1], { gunner: false });
  addCrew(planes9[2], { gunner: false });
  // flak among them: a flash, then a dark puff that swells and is left behind
  const flak = add(nine, puffs());
  const FLAK_AT = [F3(62, 8, 26), F3(52, -12, 17.5), F3(-6, 8.5, 5.5), hero.pointAt(FLAK_T[3], [2.5, 2.4, 8.2]), F3(98, 9, 41), F3(40, 3.5, 14.5)];
  const FDRIFT = [-10.6, 0.5, -5.6];
  FLAK_T.forEach((t0, i) => flak.flak(t0, FLAK_AT[i], { size: i === 3 ? 2.3 : i === 2 ? 2.6 : 3.3, drift: FDRIFT, seed: 20 + i }));
  // the hit
  const hitAt = (t) => hero.pointAt(t, hero.engines[HE].at(0.9, 0.35, 0));
  flak.burst(T_HIT, hitAt(T_HIT), { count: 9, size: 2.2, spread: 1.8, life: 1.1, color: ['#1c1718', '#5a5052'], opacity: 0.9, drift: [-AIR * 0.5, 0.4, 0], flash: 1.0, seed: 31 });
  add(nine, sparks()).burst(T_HIT, hitAt(T_HIT), { count: 30, speed: 17, life: 0.75, streak: 0.06, width: 0.05, drift: [-AIR * 0.3, 0, 0], seed: 5 });
  add(nine, fire({ at: hitAt, size: 1.9, from: T_HIT, drift: [-AIR, 0], rise: 0.6, smokeLife: 2.8, smokeSize: [0.8, 3.8], seed: 3 }));
  add(nine, glint([0, 1, 2, 3].map((k) => ({ at: (t) => hero.pointAt(t, hero.engines[k].at(1.82, 0.42, 0.25)), size: 2.4, t0: CUT.s3 + 0.35 + k * 0.42, every: 2.6, gain: 6 }))));

  // ================= shots 12 and 13: three bombers =================
  const trio = new THREE.Group();
  g.add(trio);
  const F12 = frame(35);
  // Two layouts, one for each camera: a stack seen from ahead (12), and a line seen from behind (13). `late` is set
  // from t at the top of update(), so a smoke trail born before the cut is drawn where the new layout would have left it.
  let late = false;
  const LAY = {
    A: [F12(0, 0, 0), [0, 0, 4]],
    B: [F12(26, -2.5, 5.5), [18, 2, 0.5]],
    C: [F12(54, 4, 11), [38, 6, 1.5]],
  };
  const fall = (t, t0, side) => {
    const s = Math.max(0, t - t0);
    return { x: -3.5 * s * s, y: -6 * s * s, z: side * 5 * s * s, roll: side * 1.0 * (1 - Math.exp(-s * 1.8)), pitch: -0.4 * smooth(s / 1.3), yaw: side * -0.2 * smooth(s / 1.4) };
  };
  const mk3 = (name, i, fallT, side) => {
    const pl = makePlane({ detail: true, shadows: true, seed: 11 + i * 3 });
    pl.motion = (t) => {
      const base = LAY[name][late ? 1 : 0], b = bob(t, 11 + i * 3), f = fallT ? fall(t, fallT, side) : { x: 0, y: 0, z: 0, roll: 0, pitch: 0, yaw: 0 };
      return { x: base[0] + f.x, y: base[1] + b.y + f.y, z: base[2] + b.z + f.z, roll: b.roll + f.roll, pitch: b.pitch + f.pitch, yaw: f.yaw };
    };
    trio.add(pl.g);
    return pl;
  };
  const A = mk3('A', 0, T_FALL_A, 1), B = mk3('B', 1, T_FALL_B, -1), C = mk3('C', 2, 0, 0);

  // Hits: tracers come in from ahead, above and the camera's side, and land evenly. A and B take them on the engines
  // too (6 of 23, about the engines' share of the plane); C, by luck, only on the body and wings.
  const D12 = V(-0.7, -0.36, -0.62).normalize();
  const hits = [
    ...findHits(A, { body: 8, wing: 9, engine: 6 }, D12, 101).map((h) => ({ ...h, pl: A })),
    ...findHits(B, { body: 8, wing: 9, engine: 6 }, D12, 202).map((h) => ({ ...h, pl: B })),
    ...findHits(C, { body: 9, wing: 10, engine: 0 }, D12, 303).map((h) => ({ ...h, pl: C })),
  ];
  // arrival times: the first lands on "Bullets" on the hero's body, most are in by "equally", the last at 38.9
  const order = hits.map((_, i) => i), rr = rng(77);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const first = order.findIndex((k) => hits[k].pl === A && hits[k].kind === 'body' && hits[k].p.x > 0);
  if (first > 0) [order[0], order[first]] = [order[first], order[0]];
  const T0 = W.bullets, T1 = 38.5, T2 = 38.9, nMain = Math.round(order.length * 0.9);
  order.forEach((k, j) => { hits[k].t = j < nMain ? T0 + ((T1 - T0) * j) / (nMain - 1) : T1 + ((T2 - T1) * (j - nMain + 1)) / (order.length - nMain); });
  const holeGeo = new THREE.CircleGeometry(1, 14), Z = V(0, 0, 1);
  const holeMats = [1, 2, 3].map((s) => {
    const map = holeTex(s);
    return new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, roughness: 0.35, metalness: 0.2, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.3, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  });
  const holes = [];
  for (const pl of [A, B, C]) {
    const tr = add(pl.g, tracers({ gain: 5 })), sp = add(pl.g, sparks()), pf = add(pl.g, puffs());
    hits.filter((h) => h.pl === pl).forEach((h, i) => {
      const from = h.p.clone().addScaledVector(h.D, -(58 + (i % 5) * 6));
      tr.shotAt(h.t, from.toArray(), h.p.toArray(), { speed: 135, length: 6.5, width: 0.06, color: i % 3 ? '#ffae3c' : '#ffc866' });
      sp.burst(h.t, h.p.toArray(), { count: 9, speed: 7.5, life: 0.42, streak: 0.045, width: 0.035, dir: h.n.toArray(), cone: 0.8, drift: [-9, 0, 0], gravity: 6, seed: 400 + holes.length });
      pf.burst(h.t, h.p.clone().addScaledVector(h.n, 0.1).toArray(), { count: 3, size: 0.55, spread: 0.3, life: 0.5, color: ['#3a3336', '#8a8488'], opacity: 0.6, drift: [-8, 0.3, 0], flash: 0.2, seed: 500 + holes.length });
      const mesh = new THREE.Mesh(holeGeo, holeMats[holes.length % 3]);
      mesh.position.copy(h.p).addScaledVector(h.n, 0.014);
      mesh.quaternion.setFromUnitVectors(Z, h.n);
      mesh.rotateZ(i * 2.3);
      mesh.castShadow = false;
      mesh.userData.r = (h.kind === 'engine' ? 0.22 : 0.2) * (0.85 + 0.3 * rr());
      mesh.userData.t = h.t;
      pl.g.add(mesh);
      holes.push(mesh);
    });
  }
  // the engines that were hit: a grey wisp from "missing", fire at 41.85
  const burning = [[A, 0, 2.0, 1], [A, 1, 1.3, 2], [B, 2, 2.0, 3], [B, 0, 1.3, 4]];
  for (const [pl, k, size, seed] of burning) {
    const at = (t) => pl.pointAt(t, pl.engines[k].at(0.9, 0.2, 0));
    add(trio, smoke({ at, rate: 44, life: 1.9, rise: 0.3, drift: [-AIR, 0], size: [0.6, 2.2], soft: true, color: ['#6f6a70', '#a7a3aa'], opacity: (b) => 0.5 * smooth((b - W.missing2) / 1.2), from: W.missing2, to: T_FIRE, seed: 60 + seed, order: 5 }));
    add(trio, fire({ at, size, from: T_FIRE, drift: [-AIR, 0], rise: 0.6, smokeLife: 2.4, smokeSize: [0.8, 3.6], seed: 70 + seed }));
    pl.deadAt[k] = T_FIRE + 0.15;
  }
  const boom = add(trio, puffs()), boomSparks = add(trio, sparks());
  for (const [pl, k, size, seed] of burning) {
    late = true; // the fire starts in shot 13, so its place is taken from that shot's layout
    const p = pl.pointAt(T_FIRE, pl.engines[k].at(0.9, 0.2, 0));
    late = false;
    boom.burst(T_FIRE, p, { count: 7, size: size, spread: size * 0.8, life: 0.9, color: ['#1c1718', '#5a5052'], opacity: 0.85, drift: [-AIR * 0.5, 0.4, 0], flash: size * 0.55, seed: 80 + seed });
    boomSparks.burst(T_FIRE, p, { count: 20, speed: 14, life: 0.7, streak: 0.06, width: 0.05, drift: [-AIR * 0.3, 0, 0], seed: 90 + seed });
  }
  addCrew(A, { face: shock(T_FIRE, -0.7) });
  addCrew(B, { face: shock(T_FIRE, 0.7) });
  addCrew(C, {});
  for (const pl of [A, B, C]) add(trio, ...contrails(pl, { opacity: () => (late ? 0 : 0.1) })); // none in shot 13: seen from astern they read as beams
  add(trio, glint([A, B, C].flatMap((pl, i) => [0, 1].map((k) => ({ at: (t) => pl.pointAt(t, pl.engines[k].at(1.82, 0.42, 0.25)), size: 2.2, t0: CUT.s12 + 0.5 + i * 0.7 + k * 0.33, every: 2.9, gain: 6 })))));

  // ---- the three shots (positions relative to this place; the scene adds `origin`) ----
  const shots = [
    {
      name: 'sky-1943', from: CUT.s3, to: CUT.s4, in: 'flash',
      pos: [F3(-80, 7, -9.5), F3(-72, 1.5, -8), F3(-65, -4, -6.2)],
      look: [F3(14, 0.2, 5.2), F3(13, -0.4, 4.6), F3(12, -1.2, 3.4)],
      // focus 95 m with a wide sharp zone: sharp from the hero to the last row, and the clouds go soft
      fov: 32, focus: 95, K: 1900, band: 0.0058, mood: SKY_HIGH, shadow: 32, hazeD: 0.0022,
    },
    {
      name: 'sky-evenly', from: CUT.s12, to: CUT.s13, in: 'whip', dir: 1,
      pos: [F12(-67, 6, 16), F12(-60, 0, 14.5), F12(-52, -7, 12.5)],
      look: [F12(10, 0, 1.6), F12(8, 0, 1.4), F12(5, 0, 0.8)],
      fov: 30, focusOn: [0, 0, 0], K: 1700, band: 0.0075, mood: SKY_LOW, shadow: 34, hazeD: 0.0022,
    },
    {
      name: 'sky-never-back', from: CUT.s13, to: CUT.s14, in: 'cut',
      // starts high over the two burning planes, then cranes down and tilts up to the survivor and the sun
      T: [CUT.s13, 42.3, 43.2, CUT.s14],
      pos: [[-60, 30, 4], [-52, 26, 3.5], [-38, 16, 2.4], [-28, 11, 1.5]],
      look: [[20, -4, 2.5], [24, -2, 2], [34, 2.5, 1.5], [38, 4, 1.5]],
      fov: 34, focusOn: [22, 3, 2], K: 1700, band: 0.0075, mood: SKY_SUNWARD, shadow: 46, hazeD: 0.0022,
    },
  ];

  function update(t) {
    late = t >= CUT.s13;
    const second = t >= (CUT.s4 + CUT.s12) / 2; // which block of shots this is
    nine.visible = !second;
    trio.visible = second;
    const t0 = second ? CUT.s12 : CUT.s3;
    RIM.color.value.set(late ? '#e8cdb8' : second ? '#e4d8d4' : '#dfe6f4');
    RIM.amt.value = late ? 0.16 : second ? 0.26 : 0.3; // the puffs' pale edge takes the colour of the light
    clouds.rotation.y = second ? Math.PI : 0; // the same decks turned round: a different stretch of cloud for the second visit
    clouds.position.x = -CLOUD * (t - t0) + (second ? 60 : 0);
    towers.position.x = -6 * (t - t0);
    for (const pl of second ? [A, B, C] : planes9) pl.update(t);
    if (second) for (const h of holes) {
      const k = t - h.userData.t;
      h.visible = k >= 0;
      if (k >= 0) h.scale.setScalar(h.userData.r * (1 + 0.7 * Math.exp(-k * 14))); // pops on, then settles
    }
    for (const f of fxs) f.update(t);
  }
  update(0);

  // where a "1943" label reads best in shot 3 (local): clear sky above and to the right of the hero at W.y1943
  const labels = [['1943', { at: F3(60, -2.9, 38.5), from: W.y1943, to: CUT.s4 - 0.05, size: 0.07 }]];
  return { g, update, shots, labels };
}
