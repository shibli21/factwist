// "Glossy toy" look, part 8: small animals. A toy rat with a tail that can be on or off, a scurry cycle and a sniff
// idle, a path runner, and loose tails (simple cartoon shapes, no blood). Everything is geometry made in code.
//
//   const rat = makeRat({ size: 0.3, tail: true });          // faces +z, feet on y = 0, like an actor
//   g.add(rat.g);
//   rat.pose({ run: 1, phase: s / rat.stride, t });         // run 0 = still (sniffing), 1 = full scurry
//   rat.setTail(false);                                      // a short pink stump instead of the tail
//   ratRun(rat, t, { path: [[x, y, z], ...], t0, speed })    // places, turns and animates it along a path at time t
//   ratTail({ len, curl, seed })                             // a loose tail mesh, for piles, baskets and hands
//
// Pure functions of t: pose() and ratRun() set everything from their arguments; nothing is stepped frame to frame.
import * as THREE from 'three';
import { paint, matte, glow, ink, canvasTex, brass } from './mat.js';
import { M, lathe, cyl, rng } from './parts.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

export const RAT = { fur: '#7f7477', belly: '#c2b4ae', skin: '#e9a2a4', eye: '#141016', whisker: '#3a3034' };

const geoCache = new Map();
function ratGeo(L) {
  const k = L.toFixed(3);
  if (geoCache.has(k)) return geoCache.get(k);
  // the torso: a pear, fat at the rump, turned so its axis runs along z (nose toward +z)
  const torso = lathe([[0, 0], [0.11, 0.02], [0.17, 0.09], [0.19, 0.2], [0.18, 0.32], [0.15, 0.43], [0.1, 0.5], [0, 0.53]].map(([r, y]) => [r * L, y * L]), 28);
  torso.rotateX(Math.PI / 2);
  torso.translate(0, 0, -0.34 * L);
  torso.scale(1, 0.92, 1);
  // the head: a blunt cone for the snout, nose at +z
  const head = lathe([[0, 0], [0.11, 0.0], [0.125, 0.05], [0.11, 0.12], [0.075, 0.19], [0.035, 0.24], [0, 0.255]].map(([r, y]) => [r * L, y * L]), 24);
  head.rotateX(Math.PI / 2);
  head.translate(0, 0, -0.05 * L);
  const g = {
    torso, head,
    ball: new THREE.SphereGeometry(1, 14, 10),
    ear: cyl(0.075 * L, 0.012 * L, 18),
    earIn: cyl(0.052 * L, 0.004 * L, 16),
    leg: cyl(0.022 * L, 0.1 * L, 8, 0.03 * L),
    whisker: cyl(0.0035 * L, 0.16 * L, 4),
    tailSeg: [],
  };
  // the tail: six tapering segments, each hinged at its root
  const N = 6, len = 0.95 * L;
  for (let i = 0; i < N; i++) {
    const r0 = 0.03 * L * (1 - i / N) + 0.006 * L, r1 = 0.03 * L * (1 - (i + 1) / N) + 0.006 * L;
    const s = cyl(r1, len / N + 0.004 * L, 8, r0);
    s.rotateX(-Math.PI / 2); // along -z
    s.translate(0, 0, -len / N / 2);
    g.tailSeg.push(s);
  }
  g.tailLen = len;
  geoCache.set(k, g);
  return g;
}

// A toy rat. o: { size (nose to rump, m), fur, belly, skin, tail (on/off), ink (an ink line, for a rat held by a person), seed }
export function makeRat(o = {}) {
  const L = o.size ?? 0.3, G = ratGeo(L), seed = o.seed ?? 1;
  const fur = paint(o.fur || RAT.fur, { roughness: 0.48, clearcoatRoughness: 0.32 });
  const belly = paint(o.belly || RAT.belly, { roughness: 0.5, clearcoatRoughness: 0.35 });
  const skin = paint(o.skin || RAT.skin, { roughness: 0.42, clearcoatRoughness: 0.25 });
  const eyeM = paint(RAT.eye, { roughness: 0.08, clearcoatRoughness: 0.02 });
  const wh = matte(RAT.whisker, 0.6);
  const line = o.ink ? 0.012 * L : 0;
  const inked = (m) => (line ? ink(m, line) : m);

  const g = new THREE.Group(); // place and turn the rat with this (feet on y = 0, nose toward +z)
  const legH = 0.085 * L;
  const body = new THREE.Group();
  body.position.y = legH;
  g.add(body);
  const torso = inked(M(G.torso, fur, { at: [0, 0.15 * L, 0] }));
  body.add(torso);
  body.add(M(G.ball, belly, { at: [0, 0.075 * L, -0.08 * L], scale: [0.13 * L, 0.06 * L, 0.2 * L], cast: false }));
  const head = new THREE.Group();
  head.position.set(0, 0.16 * L, 0.17 * L);
  body.add(head);
  head.add(inked(M(G.head, fur)));
  const nose = M(G.ball, skin, { at: [0, 0.005 * L, 0.205 * L], scale: 0.026 * L });
  head.add(nose);
  for (const s of [-1, 1]) {
    head.add(M(G.ball, eyeM, { at: [s * 0.068 * L, 0.055 * L, 0.06 * L], scale: 0.026 * L, cast: false }));
    head.add(M(G.ball, glow('#ffffff', 1.6), { at: [s * 0.072 * L, 0.066 * L, 0.078 * L], scale: 0.008 * L, cast: false, receive: false }));
    const ear = new THREE.Group();
    ear.position.set(s * 0.085 * L, 0.11 * L, -0.025 * L);
    ear.rotation.set(Math.PI / 2 - 0.25, 0, s * 0.45);
    ear.add(inked(M(G.ear, fur)), M(G.earIn, skin, { at: [0, 0.008 * L, 0], cast: false }));
    head.add(ear);
    for (let k = 0; k < 3; k++) {
      const w = M(G.whisker, wh, { cast: false, receive: false });
      w.position.set(s * 0.07 * L, 0.0, 0.175 * L);
      w.rotation.set(0.2 * (k - 1), 0, s * (Math.PI / 2 - 0.25 - 0.18 * (k - 1)));
      w.position.x += s * 0.07 * L;
      head.add(w);
    }
  }
  // tail: a chain of hinged segments from the rump; the stump stands in when it is off
  const tailRoot = new THREE.Group();
  tailRoot.position.set(0, 0.13 * L, -0.33 * L);
  tailRoot.rotation.x = 0.22; // the tail droops toward the ground
  body.add(tailRoot);
  const joints = [];
  let parent = tailRoot;
  G.tailSeg.forEach((geo, i) => {
    const j = new THREE.Group();
    if (i) j.position.z = -G.tailLen / G.tailSeg.length;
    parent.add(j);
    j.add(inked(M(geo, skin, { cast: i < 3 })));
    joints.push(j);
    parent = j;
  });
  const stump = inked(M(G.ball, skin, { at: [0, 0.13 * L, -0.35 * L], scale: [0.034 * L, 0.03 * L, 0.05 * L] }));
  body.add(stump);
  // legs, hinged at the hip and the shoulder (front legs at +z)
  const legs = [];
  for (const [x, z, front] of [[0.085, 0.1, 1], [-0.085, 0.1, 1], [0.1, -0.2, 0], [-0.1, -0.2, 0]]) {
    const leg = new THREE.Group();
    leg.position.set(x * L, legH + 0.04 * L, z * L);
    const shin = M(G.leg, fur, { at: [0, -0.06 * L, 0] });
    const foot = M(G.ball, skin, { at: [0, -0.115 * L, 0.02 * L], scale: [0.026 * L, 0.012 * L, 0.04 * L] });
    leg.add(shin, foot);
    g.add(leg);
    legs.push({ leg, front, side: x > 0 ? 1 : -1 });
  }

  let tailOn = true;
  const rat = {
    g, body, head, legs, stump, joints, size: L,
    stride: 0.34 * L, // ground covered by one full cycle of the legs at a scurry
    setTail(on) {
      tailOn = !!on;
      tailRoot.visible = tailOn;
      stump.visible = !tailOn;
      return rat;
    },
    get tail() { return tailOn; },
    // run 0..1: how much of a scurry; phase: gait cycles so far (distance / stride); t: the clock, for the idle sniff
    pose({ run = 0, phase = 0, t = 0 } = {}) {
      const w = clamp01(run), a = phase * TAU, id = (1 - w);
      const q = seed * 1.7;
      // body: a quick bob and rock at a run; a slow breath when still
      body.position.y = legH + 0.022 * L * w * Math.abs(Math.sin(a)) + 0.004 * L * id * Math.sin(t * 5 + q);
      body.rotation.x = 0.06 * w * Math.sin(a + 0.9) + 0.03 * w;
      body.rotation.z = 0.04 * w * Math.sin(a * 0.5);
      // head: bobs with the run; sniffs about when still
      head.rotation.y = id * (0.35 * Math.sin(t * 1.3 + q) + 0.12 * Math.sin(t * 3.7 + q * 2));
      head.rotation.x = -0.06 * w * Math.sin(a) + id * (0.12 * Math.sin(t * 2.1 + q) - 0.05);
      const tw = 1 + 0.18 * id * Math.max(0, Math.sin(t * 19 + q)); // nose twitch
      nose.scale.setScalar(0.026 * L * tw);
      // legs: diagonal pairs swing together
      for (const l of legs) {
        const p = a + (l.front ? 0 : Math.PI) + (l.side > 0 ? 0 : Math.PI);
        l.leg.rotation.x = 0.75 * w * Math.sin(p);
        l.leg.position.y = legH + 0.04 * L + 0.018 * L * w * Math.max(0, Math.cos(p));
      }
      // tail: a wave runs down it, quicker at a run
      const f = w > 0 ? a * 0.5 : t * 1.6 + q;
      joints.forEach((j, i) => {
        j.rotation.y = (0.16 + 0.1 * w) * Math.sin(f - i * 0.75) * (0.5 + i * 0.15);
        j.rotation.x = i ? -0.06 * (1 - w) + 0.05 * w * Math.sin(f * 1.3 - i) : 0;
      });
      return rat;
    },
  };
  if (o.tail === false) rat.setTail(false);
  rat.pose();
  return rat;
}

// Put a rat on a path at time t and animate it. path: points in the parent's space; t0: when it sets off.
//   speed: m/s (a scurry is about 1.6 to 2.6 for a 0.3 m toy rat); accel: seconds to get up to speed
//   before: 'wait' (sniff at the first point) | 'hide';  after: 'wait' | 'hide'
//   lift: added height (e.g. a rat climbing out of a bowl rides a path in 3D: y comes from the path itself)
// Returns { s, done, moving, pos } for the scene (for dust or a sound cue).
const _p = new THREE.Vector3(), _q = new THREE.Vector3();
export function ratRun(rat, t, o) {
  const { path, t0 = 0, speed = 2, accel = 0.12, before = 'wait', after = 'wait', yaw = null } = o;
  if (!path._len) {
    path._pts = path.map((p) => new THREE.Vector3(...p));
    path._cum = [0];
    for (let i = 1; i < path._pts.length; i++) path._cum.push(path._cum[i - 1] + path._pts[i].distanceTo(path._pts[i - 1]));
    path._len = path._cum[path._cum.length - 1];
  }
  const pts = path._pts, cum = path._cum, len = path._len;
  const dt = t - t0;
  let s = dt <= 0 ? 0 : dt < accel ? (speed * dt * dt) / (2 * accel) : speed * (dt - accel / 2);
  const done = s >= len;
  s = Math.min(s, len);
  const at = (d, out) => {
    d = Math.max(0, Math.min(len, d));
    let i = 1;
    while (i < cum.length - 1 && cum[i] < d) i++;
    const k = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
    return out.lerpVectors(pts[i - 1], pts[i], k);
  };
  at(s, _p);
  // heading: toward a point a little further on (so corners turn smoothly), or back along the path at its end
  const look = rat.size * 0.6;
  if (s + look <= len) at(s + look, _q).sub(_p);
  else { at(len - look, _q); _q.subVectors(_p, _q); }
  const vis = !((dt < 0 && before === 'hide') || (done && after === 'hide' && dt > len / speed + accel));
  rat.g.visible = vis;
  rat.g.position.copy(_p);
  rat.g.rotation.set(0, yaw ?? Math.atan2(_q.x, _q.z), 0);
  // pitch up or down a slope (a rat climbing a pipe)
  const h = Math.hypot(_q.x, _q.z);
  rat.g.rotation.x = -Math.atan2(_q.y, Math.max(1e-4, h));
  rat.g.rotation.order = 'YXZ';
  const moving = dt > 0 && !done;
  const run = moving ? smooth(dt / Math.max(0.05, accel)) * smooth((len - s) / (rat.size * 0.6) + 0.15) : 0;
  rat.pose({ run, phase: s / rat.stride, t });
  return { s, done, moving, pos: _p.toArray() };
}

// A loose tail: a tapering, gently curled tube (a simple cartoon shape). Lies along +x from its root at the origin.
//   len (m), r (root radius), curl (radians of bend along it), seed (varies the wiggle), color
export function ratTail({ len = 0.28, r = 0.009, curl = 1.2, seed = 1, color = RAT.skin, ink: inked = false } = {}) {
  const rr = rng(seed), n = 7, pts = [];
  let a = (rr() - 0.5) * 0.6, x = 0, z = 0;
  for (let i = 0; i <= n; i++) {
    pts.push(new THREE.Vector3(x, 0, z));
    a += (curl / n) * (0.6 + rr() * 0.8) * (seed % 2 ? 1 : -1);
    x += (len / n) * Math.cos(a);
    z += (len / n) * Math.sin(a);
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 24, 1, 8, false);
  // taper the tube: scale each ring's radius from r at the root to a fifth of it at the tip
  const pos = geo.attributes.position, nrm = geo.attributes.normal, ring = 9, P = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const u = Math.floor(i / ring) / 24, c = curve.getPointAt(Math.min(1, u), P);
    const rad = r * (1 - 0.8 * u);
    pos.setXYZ(i, c.x + nrm.getX(i) * rad, c.y + nrm.getY(i) * rad + r, c.z + nrm.getZ(i) * rad);
  }
  geo.computeVertexNormals();
  const m = M(geo, paint(color, { roughness: 0.42, clearcoatRoughness: 0.25 }));
  if (inked) ink(m, r * 0.4);
  return m;
}

// ---- elephant (added for 014) ----------------------------------------------------------------------------------
// A toy elephant: a glossy wrinkled-grey body, a domed head, a trunk of eight hinged segments, flapping ears, ivory
// tusks and toenails, four legs hinged at hip and knee, a tufted tail, and on request a circus blanket with gold
// tassels and a little cap with a plume. A world prop, so no ink line (ink: true adds one).
//
//   const el = makeElephant({ size: 2.6, ears: 'big', blanket: '#c23f37', cap: true });  // faces +z, feet on y = 0
//   g.add(el.g);
//   el.pose({ walk: 1, phase: s / el.stride, t, trunk: 0 });  // walk 0 = standing (idle sway); trunk 0..1 = raised
//   ratRun(el, t, { path, t0, speed: 1.3 })                    // the rat's path runner drives it too (run = walk)
//   elephantWalk(el, t, { from, to, t0, speed })                // or: a straight walk between two points
// size is the shoulder height in metres (an Asian elephant about 2.5, Jumbo about 3.3 against a 1.6 m stickman).
// The walk is a lateral sequence (left hind, left fore, right hind, right fore); el.stride is the ground covered by
// one full cycle, so phase = distance / stride keeps the feet from sliding. Pure function of its arguments.
export const ELEPHANT = { skin: '#8f8994', inner: '#c99a9e', ivory: '#f1e6cc', eye: '#141016', tuft: '#2e2830', gold: '#f2b24a' };

const elMats = new Map();
function elephantSkin(color, seed) {
  const k = color + '|' + seed;
  if (elMats.has(k)) return elMats.get(k);
  const r = rng(seed), base = new THREE.Color(color);
  const tex = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#' + base.getHexString();
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { // soft creases
      const x = r() * w, y = r() * h, len = 18 + r() * 54;
      c.strokeStyle = `rgba(40,28,44,${0.07 + r() * 0.09})`;
      c.lineWidth = 1.2 + r() * 2.2;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len / 2, y + (r() - 0.5) * 12, x + len, y + (r() - 0.5) * 6); c.stroke();
    }
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(255,250,255,${0.025 + r() * 0.04})`; c.fillRect(r() * w, r() * h, 2, 2); }
  }, { repeat: [2, 2] });
  const m = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.5, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.3, envMapIntensity: 1.15 });
  elMats.set(k, m);
  return m;
}
// a tube along points whose radius goes from r0 to r1 (tusks, the tail)
function taperTube(pts, r0, r1, seg = 14, radial = 10) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, seg, 1, radial, false);
  const pos = geo.attributes.position, nrm = geo.attributes.normal, ring = radial + 1, P = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const u = Math.floor(i / ring) / seg;
    curve.getPointAt(Math.min(1, u), P);
    const rad = r0 + (r1 - r0) * u;
    pos.setXYZ(i, P.x + nrm.getX(i) * rad, P.y + nrm.getY(i) * rad, P.z + nrm.getZ(i) * rad);
  }
  geo.computeVertexNormals();
  return geo;
}
function blanketTex(color, gold) {
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    c.fillStyle = gold; c.fillRect(0, h - 46, w, 30); c.fillRect(0, h - 70, w, 8);
    c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(0, 0, w, h * 0.4);
    // a star on each flank
    for (const cx of [w * 0.25, w * 0.75]) {
      c.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 18 : 42; c.lineTo(cx + Math.cos(a) * rr, h * 0.62 + Math.sin(a) * rr); }
      c.closePath(); c.fillStyle = gold; c.fill();
    }
  });
}

export function makeElephant(o = {}) {
  const L = o.size ?? 2.6, seed = o.seed ?? 1, big = o.ears === 'big';
  const skin = elephantSkin(o.skin || ELEPHANT.skin, seed % 4);
  const inner = paint(o.inner || ELEPHANT.inner, { roughness: 0.5, clearcoatRoughness: 0.3 });
  const ivory = paint(ELEPHANT.ivory, { roughness: 0.3, clearcoatRoughness: 0.12 });
  const eyeM = paint(ELEPHANT.eye, { roughness: 0.08, clearcoatRoughness: 0.02 });
  const line = o.ink ? 0.008 * L : 0;
  const inked = (m) => (line ? ink(m, line) : m);
  const BALL = new THREE.SphereGeometry(1, 28, 18);

  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  // body: shoulders and rump, two overlapping ellipsoids; the back is highest at the shoulder
  body.add(inked(M(BALL, skin, { at: [0, 0.76 * L, 0.2 * L], scale: [0.3 * L, 0.31 * L, 0.36 * L] })));
  body.add(inked(M(BALL, skin, { at: [0, 0.72 * L, -0.2 * L], scale: [0.29 * L, 0.29 * L, 0.38 * L] })));
  // head: a big round skull with a domed brow, turned and nodded from its neck
  const head = new THREE.Group();
  head.position.set(0, 0.9 * L, 0.48 * L);
  body.add(head);
  head.add(inked(M(BALL, skin, { at: [0, 0.05 * L, 0.12 * L], scale: [0.23 * L, 0.24 * L, 0.22 * L] })));
  head.add(M(BALL, skin, { at: [0, 0.19 * L, 0.12 * L], scale: [0.17 * L, 0.12 * L, 0.15 * L] }));
  for (const s of [-1, 1]) {
    head.add(M(BALL, eyeM, { at: [s * 0.17 * L, 0.09 * L, 0.27 * L], scale: 0.026 * L, cast: false }));
    head.add(M(BALL, glow('#ffffff', 1.6), { at: [s * 0.178 * L, 0.1 * L, 0.29 * L], scale: 0.008 * L, cast: false, receive: false }));
    head.add(M(BALL, skin, { at: [s * 0.165 * L, 0.12 * L, 0.262 * L], scale: [0.038 * L, 0.014 * L, 0.03 * L], cast: false })); // a heavy lid
  }
  // ears: flat, hinged at the front edge, swept back along the side of the head
  const earH = (big ? 0.34 : 0.22) * L, earW = (big ? 0.27 : 0.17) * L;
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.19 * L, 0.06 * L, 0.06 * L);
    head.add(ear);
    ear.add(inked(M(BALL, skin, { at: [s * 0.02 * L, -0.05 * L, -earW * 0.9], scale: [0.03 * L, earH, earW] })));
    ear.add(M(BALL, inner, { at: [s * 0.002 * L, -0.05 * L, -earW * 0.85], scale: [0.02 * L, earH * 0.8, earW * 0.8], cast: false }));
    ears.push({ ear, s });
  }
  // tusks
  if (o.tusks !== false) for (const s of [-1, 1]) {
    const k = o.tuskLen ?? 1;
    const tg = taperTube([[0, 0, 0], [s * 0.02 * L, -0.11 * L * k, 0.07 * L * k], [s * 0.035 * L, -0.17 * L * k, 0.19 * L * k], [s * 0.03 * L, -0.13 * L * k, 0.3 * L * k]], 0.034 * L, 0.009 * L);
    head.add(inked(M(tg, ivory, { at: [s * 0.1 * L, -0.08 * L, 0.24 * L] })));
  }
  // trunk: eight hinged segments, thick at the root
  const trunk = [];
  const NT = 8, segL = (0.8 * L) / NT;
  let parent = new THREE.Group();
  parent.position.set(0, -0.06 * L, 0.3 * L);
  head.add(parent);
  for (let i = 0; i < NT; i++) {
    const j = new THREE.Group();
    if (i) j.position.y = -segL;
    parent.add(j);
    const r0 = 0.085 * L - (0.052 * L * i) / NT, r1 = 0.085 * L - (0.052 * L * (i + 1)) / NT;
    const geo = cyl(r1, segL * 1.08, 14, r0);
    j.add(inked(M(geo, skin, { at: [0, -segL / 2, 0] })));
    if (i === NT - 1) j.add(M(cyl(r1 * 1.08, 0.012 * L, 14), inner, { at: [0, -segL * 1.04, 0], cast: false }));
    trunk.push(j);
    parent = j;
  }
  // legs (on g, so the body's bob never moves the feet): hip, knee, lower leg, foot and three toenails
  const legs = [];
  for (const [x, z, front, off] of [[0.16, 0.3, 1, 0.25], [-0.16, 0.3, 1, 0.75], [0.16, -0.36, 0, 0], [-0.16, -0.36, 0, 0.5]]) {
    const hip = new THREE.Group();
    hip.position.set(x * L, 0.6 * L, z * L);
    g.add(hip);
    hip.add(inked(M(cyl(0.1 * L, 0.36 * L, 18, 0.12 * L), skin, { at: [0, -0.15 * L, 0] })));
    const knee = new THREE.Group();
    knee.position.y = -0.33 * L;
    hip.add(knee);
    knee.add(inked(M(cyl(0.104 * L, 0.24 * L, 18, 0.096 * L), skin, { at: [0, -0.12 * L, 0] })));
    knee.add(M(cyl(0.112 * L, 0.04 * L, 20), skin, { at: [0, -0.25 * L, 0] }));
    for (const a of [-0.55, 0, 0.55]) knee.add(M(BALL, ivory, { at: [Math.sin(a) * 0.1 * L, -0.252 * L, Math.cos(a) * 0.1 * L], scale: [0.03 * L, 0.022 * L, 0.018 * L], cast: false }));
    legs.push({ hip, knee, front, off });
  }
  // tail: four thin segments and a dark tuft
  const tail = [];
  parent = new THREE.Group();
  parent.position.set(0, 0.86 * L, -0.56 * L);
  parent.rotation.x = 0.35;
  body.add(parent);
  for (let i = 0; i < 4; i++) {
    const j = new THREE.Group();
    if (i) j.position.y = -0.09 * L;
    parent.add(j);
    j.add(M(cyl(0.012 * L, 0.095 * L, 8, 0.016 * L), skin, { at: [0, -0.045 * L, 0] }));
    if (i === 3) j.add(M(BALL, matte(ELEPHANT.tuft, 0.8), { at: [0, -0.11 * L, 0], scale: [0.026 * L, 0.05 * L, 0.026 * L] }));
    tail.push(j);
    parent = j;
  }
  // circus dress: a blanket over the back with a gold border and tassels, and a cap with a plume
  if (o.blanket) {
    const gold = o.trim || ELEPHANT.gold;
    const bm = new THREE.MeshPhysicalMaterial({ map: blanketTex(o.blanket, gold), roughness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.4, side: THREE.DoubleSide });
    body.add(M(new THREE.SphereGeometry(1, 36, 12, 0, TAU, 0, 1.18), bm, { at: [0, 0.74 * L, 0], scale: [0.322 * L, 0.33 * L, 0.36 * L] }));
    const tm = paint(gold, { roughness: 0.3 });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU;
      body.add(M(BALL, tm, { at: [Math.sin(a) * 0.322 * Math.sin(1.18) * L * 1.01, 0.74 * L + Math.cos(1.18) * 0.33 * L - 0.02 * L, Math.cos(a) * 0.36 * Math.sin(1.18) * L * 1.01], scale: [0.018 * L, 0.03 * L, 0.018 * L], cast: false }));
    }
  }
  if (o.cap) {
    const cm = paint(o.cap === true ? o.blanket || '#c23f37' : o.cap, { roughness: 0.4 });
    head.add(M(new THREE.SphereGeometry(1, 24, 8, 0, TAU, 0, 1.0), cm, { at: [0, 0.2 * L, 0.12 * L], scale: [0.16 * L, 0.12 * L, 0.15 * L] }));
    head.add(M(cyl(0.012 * L, 0.06 * L, 8), brass(0.25), { at: [0, 0.34 * L, 0.12 * L] }));
    head.add(M(new THREE.ConeGeometry(0.035 * L, 0.16 * L, 12), paint(o.plume || '#f4efe2', { roughness: 0.6 }), { at: [0, 0.44 * L, 0.1 * L], rot: [-0.25, 0, 0] }));
  }

  const A = 0.28, DUTY = 0.68, LEG = 0.6 * L;
  const TRUNK_DOWN = [-0.3, 0.06, 0.06, 0.07, 0.07, 0.05, -0.22, -0.32];
  const TRUNK_UP = [-0.95, -0.42, -0.36, -0.3, -0.24, -0.16, -0.06, 0.35];
  const frac = (x) => x - Math.floor(x);
  const el = {
    g, body, head, legs, trunk, ears, tail, size: L, height: 1.15 * L,
    stride: (2 * LEG * Math.sin(A)) / DUTY,
    // walk 0..1 (run is the same, so ratRun can drive it); phase: gait cycles so far; trunk 0..1: raised; t: the clock
    pose({ walk, run, phase = 0, t = 0, trunk: up = 0 } = {}) {
      const w = clamp01(walk ?? run ?? 0), id = 1 - w, a = phase * TAU, q = seed * 1.37, u = smooth(up);
      body.position.y = 0.012 * L * w * Math.cos(2 * a) + 0.004 * L * id * Math.sin(t * 1.6 + q);
      body.rotation.z = 0.022 * w * Math.sin(a);
      body.rotation.x = 0.01 * w * Math.sin(2 * a + 0.6);
      head.rotation.x = 0.05 * w * Math.sin(2 * a + 1.2) + 0.03 * id * Math.sin(t * 0.9 + q) - 0.22 * u;
      head.rotation.y = 0.04 * w * Math.sin(a) + 0.09 * id * Math.sin(t * 0.45 + q);
      for (const l of legs) {
        const p = frac(phase + l.off);
        let hipA, knee = 0;
        if (p < DUTY) hipA = -A + (2 * A * p) / DUTY;
        else { const s = (p - DUTY) / (1 - DUTY); hipA = A - 2 * A * smooth(s); knee = (l.front ? 0.55 : 0.45) * Math.sin(Math.PI * s); }
        l.hip.rotation.x = hipA * w;
        l.knee.rotation.x = knee * w;
      }
      for (const { ear, s } of ears) ear.rotation.y = s * (0.12 + 0.14 * Math.max(0, Math.sin(t * 2.1 + q)) * id + 0.06 * w * Math.sin(a + 0.4) + 0.25 * u);
      trunk.forEach((j, i) => {
        j.rotation.x = TRUNK_DOWN[i] * (1 - u) + TRUNK_UP[i] * u + 0.05 * w * Math.sin(2 * a - i * 0.5) + 0.04 * id * Math.sin(t * 1.2 + q - i * 0.45);
        j.rotation.z = 0.07 * w * Math.sin(a + i * 0.5) + 0.06 * id * Math.sin(t * 0.8 + q - i * 0.4);
      });
      tail.forEach((j, i) => { j.rotation.z = (0.22 * w * Math.sin(a + 0.5 - i * 0.5) + 0.18 * id * Math.sin(t * 1.3 + q - i * 0.6)) * (0.6 + 0.2 * i); });
      return el;
    },
  };
  el.pose();
  return el;
}

// Walk an elephant (or anything with pose({ walk, phase, t }) and a stride) in a straight line from `from` to `to`,
// setting off at t0 at `speed` m/s and easing in and out. Returns { s, done, moving }.
export function elephantWalk(el, t, { from, to, t0 = 0, speed = 1.3, ease = 0.6, trunk = 0 }) {
  const dx = to[0] - from[0], dz = to[2] - from[2], len = Math.hypot(dx, dz) || 1e-6;
  const T = len / speed + ease, x = Math.min(Math.max(t - t0, 0), T), v = len / (T - ease);
  let s;
  if (x < ease) s = (v * x * x) / (2 * ease);
  else if (x > T - ease) s = len - (v * (T - x) ** 2) / (2 * ease);
  else s = v * (x - ease / 2);
  s = Math.min(len, Math.max(0, s));
  const k = s / len;
  el.g.position.set(from[0] + dx * k, from[1] + (to[1] - from[1]) * k, from[2] + dz * k);
  el.g.rotation.set(0, Math.atan2(dx, dz), 0);
  const moving = t > t0 && x < T;
  const w = moving ? Math.min(1, x / ease, (T - x) / ease) : 0;
  el.pose({ walk: w, phase: s / el.stride, t, trunk: typeof trunk === 'function' ? trunk(t) : trunk });
  return { s, done: x >= T, moving };
}

// ---- pig (added for 028) ---------------------------------------------------------------------------------------
// A toy pig: a fat glossy barrel of a body, a round head with a flat snout disc and two nostrils, floppy ears, a curly
// tail, four short legs with cloven trotters, and on request dark spots (an old-breed pig). A world prop, so no ink
// line (ink: true adds one, for a pig held or carried by a person).
//
//   const pig = makePig({ size: 1.1, color: '#f0a7a0', spots: '#3a2a2c', seed: 3 });   // faces +z, feet on y = 0
//   g.add(pig.g);
//   pig.pose({ walk: 1, phase: s / pig.stride, t, root: 0 });  // walk 0 = standing (idle: breathing, ear flicks, sniffing);
//                                                             // root 0..1 = snout down to the ground, rooting
//   elephantWalk(pig, t, { from, to, t0, speed: 0.9 })        // a straight walk; ratRun(pig, t, { path, t0, speed }) for a path
// size is nose to rump in metres (a fat pig about 1.1 to 1.4 against a 1.6 m stickman). The walk is a trot (diagonal
// pairs together); pig.stride is the ground one cycle covers, so phase = distance / stride keeps the feet from sliding.
// Pure function of its arguments.
export const PIG = { skin: '#f2a9a2', snout: '#e98a86', nostril: '#5a2a30', eye: '#141016', hoof: '#3a2a2a', spot: '#3a2c2e' };

export function makePig(o = {}) {
  const L = o.size ?? 1.1, seed = o.seed ?? 1, r = rng(seed * 31 + 7);
  const skinC = o.color || PIG.skin;
  const skin = paint(skinC, { roughness: 0.44, clearcoat: 0.8, clearcoatRoughness: 0.28 });
  const snoutM = paint(o.snout || new THREE.Color(skinC).offsetHSL(0, 0.02, -0.07).getStyle(), { roughness: 0.38, clearcoatRoughness: 0.2 });
  const darkM = matte(PIG.nostril, 0.6);
  const eyeM = paint(PIG.eye, { roughness: 0.08, clearcoatRoughness: 0.02 });
  const hoofM = paint(PIG.hoof, { roughness: 0.35 });
  const line = o.ink ? 0.01 * L : 0;
  const inked = (m) => (line ? ink(m, line) : m);
  const BALL = new THREE.SphereGeometry(1, 28, 18);
  const legH = 0.2 * L, bodyY = legH + 0.25 * L;

  const g = new THREE.Group();
  const body = new THREE.Group();
  body.position.y = bodyY;
  g.add(body);
  // the barrel: one fat ellipsoid, a rounder rump and a deep belly
  body.add(inked(M(BALL, skin, { at: [0, 0, 0], scale: [0.3 * L, 0.29 * L, 0.46 * L] })));
  body.add(M(BALL, skin, { at: [0, 0.01 * L, -0.24 * L], scale: [0.29 * L, 0.28 * L, 0.26 * L] }));
  body.add(M(BALL, skin, { at: [0, -0.08 * L, 0.04 * L], scale: [0.27 * L, 0.22 * L, 0.38 * L] }));
  // spots: flattened discs that sit on the skin
  if (o.spots) {
    const sm = paint(o.spots === true ? PIG.spot : o.spots, { roughness: 0.46, clearcoatRoughness: 0.3 });
    for (let i = 0; i < 6; i++) {
      const a = (r() - 0.5) * 2.6 + (i % 2 ? Math.PI : 0), z = (r() - 0.55) * 0.7 * L, e = 0.15 + r() * 0.6;
      const n = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), 0).normalize();
      const sp = M(BALL, sm, { at: [n.x * 0.29 * L, n.y * 0.28 * L, z], scale: [0.08 * L * (0.7 + r() * 0.6), 0.08 * L * (0.7 + r() * 0.6), 0.02 * L], cast: false });
      sp.lookAt(sp.position.clone().add(n));
      body.add(sp);
    }
  }
  // head: hinged at the neck so it can nod, root and turn
  const head = new THREE.Group();
  head.position.set(0, 0.06 * L, 0.4 * L);
  body.add(head);
  head.add(inked(M(BALL, skin, { at: [0, 0, 0.1 * L], scale: [0.19 * L, 0.18 * L, 0.17 * L] })));
  head.add(M(BALL, skin, { at: [0, -0.06 * L, 0.13 * L], scale: [0.16 * L, 0.11 * L, 0.15 * L] })); // jowls
  const snout = new THREE.Group();
  snout.position.set(0, -0.03 * L, 0.24 * L);
  head.add(snout);
  snout.add(inked(M(cyl(0.085 * L, 0.11 * L, 24, 0.075 * L), skin, { rot: [Math.PI / 2, 0, 0] })));
  snout.add(M(cyl(0.083 * L, 0.012 * L, 24), snoutM, { at: [0, 0, 0.056 * L], rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) snout.add(M(BALL, darkM, { at: [s * 0.03 * L, 0.004 * L, 0.062 * L], scale: [0.014 * L, 0.024 * L, 0.006 * L], cast: false }));
  for (const s of [-1, 1]) {
    head.add(M(BALL, eyeM, { at: [s * 0.085 * L, 0.06 * L, 0.235 * L], scale: 0.022 * L, cast: false }));
    head.add(M(BALL, glow('#ffffff', 1.6), { at: [s * 0.09 * L, 0.069 * L, 0.252 * L], scale: 0.007 * L, cast: false, receive: false }));
  }
  // ears: flat triangles hinged at the top of the head, flopping forward over the eyes
  const ears = [];
  const earGeo = new THREE.ConeGeometry(0.075 * L, 0.17 * L, 3);
  earGeo.scale(1, 1, 0.28);
  earGeo.translate(0, 0.085 * L, 0);
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.1 * L, 0.13 * L, 0.06 * L);
    ear.rotation.set(0.95, 0, -s * 0.5);
    head.add(ear);
    ear.add(inked(M(earGeo, skin)));
    ears.push({ ear, s });
  }
  // tail: a curly corkscrew at the rump
  const tail = new THREE.Group();
  tail.position.set(0, 0.1 * L, -0.47 * L);
  body.add(tail);
  const helix = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24, a = u * Math.PI * 4.2; helix.push(new THREE.Vector3(Math.sin(a) * 0.035 * L * (1 - 0.4 * u), Math.cos(a) * 0.035 * L * (1 - 0.4 * u) - 0.035 * L + u * 0.05 * L, -u * 0.12 * L)); }
  tail.add(inked(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix), 48, 0.012 * L, 8, false), skin)));
  // legs (on g, so the body's bob never moves the feet): a short thick leg and a cloven trotter
  const legs = [];
  for (const [x, z, front, off] of [[0.15, 0.26, 1, 0], [-0.15, 0.26, 1, 0.5], [0.15, -0.26, 0, 0.5], [-0.15, -0.26, 0, 0]]) {
    const hip = new THREE.Group();
    hip.position.set(x * L, legH + 0.06 * L, z * L);
    g.add(hip);
    hip.add(inked(M(cyl(0.05 * L, legH + 0.04 * L, 14, 0.065 * L), skin, { at: [0, -(legH + 0.04 * L) / 2 + 0.01 * L, 0] })));
    for (const s of [-1, 1]) hip.add(M(BALL, hoofM, { at: [s * 0.022 * L, -legH - 0.035 * L, 0.012 * L], scale: [0.024 * L, 0.028 * L, 0.04 * L], cast: false }));
    legs.push({ hip, front, off });
  }

  const A = 0.42, frac = (x) => x - Math.floor(x), q = seed * 1.91;
  const pig = {
    g, body, head, snout, ears, tail, legs, size: L, height: bodyY + 0.3 * L,
    stride: 0.36 * L, // ground covered by one full trot cycle
    // walk (or run) 0..1; phase: gait cycles so far; t: the clock (idle and tail); root 0..1: snout to the ground
    pose({ walk, run, phase = 0, t = 0, root = 0 } = {}) {
      const w = clamp01(walk ?? run ?? 0), id = 1 - w, a = phase * TAU, u = smooth(root);
      body.position.y = bodyY + 0.02 * L * w * Math.abs(Math.sin(a)) + 0.005 * L * id * Math.sin(t * 2.3 + q);
      body.rotation.z = 0.035 * w * Math.sin(a);
      body.rotation.x = 0.02 * w * Math.sin(2 * a + 0.5) + 0.06 * u;
      // head: nods with the trot; when still it sniffs about, or roots with the snout down
      head.rotation.x = 0.07 * w * Math.sin(2 * a + 1) + id * (0.06 * Math.sin(t * 1.7 + q)) + 0.55 * u + 0.08 * u * Math.sin(t * 9 + q);
      head.rotation.y = 0.05 * w * Math.sin(a) + id * (1 - u) * (0.28 * Math.sin(t * 0.8 + q) + 0.08 * Math.sin(t * 2.9 + q * 2));
      snout.scale.setScalar(1 + 0.05 * id * Math.max(0, Math.sin(t * 14 + q))); // a twitch
      for (const { ear, s } of ears) ear.rotation.x = 0.95 + 0.12 * w * Math.sin(2 * a + s) + 0.15 * id * Math.max(0, Math.sin(t * 1.3 + q + s * 2)) ** 8;
      for (const l of legs) l.hip.rotation.x = A * w * Math.sin((phase + l.off) * TAU);
      tail.rotation.z = 0.5 * Math.sin(t * (4 + 6 * w) + q);
      tail.rotation.x = -0.2 + 0.15 * Math.sin(t * 3 + q);
      return pig;
    },
  };
  pig.pose();
  return pig;
}

// ---- kingfisher (added for 029) --------------------------------------------------------------------------------
// A toy common kingfisher: a cobalt-and-teal back with a bright streak down it, an orange breast and cheeks, a white
// throat and neck flash, a long black dagger beak, a stubby dark tail and little red feet. Its wings fold along the
// back or spread and flap; a dive pose sweeps them back so the bird becomes one straight line, beak first.
// A world prop, so no ink line (ink: true adds one, for a bird held or drawn beside the people).
//
//   const kf = makeKingfisher({ size: 0.3 });   // beak toward +z, feet on y = 0 when perched (like the rat)
//   g.add(kf.g);
//   kf.pose({ perch: 1, spread: 0, flap: 0, dive: 0, t });   perch 1 = sitting upright; spread 0..1 = wings open;
//                                                           flap = wingbeats so far; dive 0..1 = wings swept back
//   kingfisherDive(kf, t, { perch, yaw, water, entry })     places and poses it at time t for one dive from a perch
//                                                           into the water and back (entry = when the beak goes in)
// size is beak tip to tail tip in metres (a real one is about 0.16; toy scenes use 0.25 to 0.4).
// Pure functions of their arguments.
export const KINGFISHER = { back: '#1f6fd0', teal: '#22b3c8', streak: '#5ff0ff', breast: '#f07a2a', throat: '#fbf3e4', beak: '#16141a', feet: '#e0453a', eye: '#141016' };

function tintedBall(L, rx, ry, rz, colorAt, seg = 28) {
  const geo = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    colorAt(p.getX(i), p.getY(i), p.getZ(i), c);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.scale(rx * L, ry * L, rz * L);
  return geo;
}

export function makeKingfisher(o = {}) {
  const L = o.size ?? 0.3, K = { ...KINGFISHER, ...(o.colors || {}) };
  const C = (h) => new THREE.Color(h);
  const cBack = C(K.back), cTeal = C(K.teal), cBreast = C(K.breast), cThroat = C(K.throat), cDeep = C('#123a80');
  const mix = (a, b, k, out) => out.copy(a).lerp(b, Math.min(1, Math.max(0, k)));
  const feather = new THREE.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.34, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.3 });
  const line = o.ink ? 0.01 * L : 0;
  const inked = (m) => (line ? ink(m, line) : m);
  const BALL = new THREE.SphereGeometry(1, 14, 10);
  const g = new THREE.Group();
  // rig: pivots at the hip, the bird laid out along +z (beak forward); pitched up to sit, level to fly
  const rig = new THREE.Group();
  rig.position.y = 0.05 * L;
  g.add(rig);
  // body: blue above, orange below, and the bright streak down the back
  rig.add(inked(M(tintedBall(L, 0.115, 0.105, 0.2, (x, y, z, c) => mix(cBreast, cBack, (y + 0.15) / 0.35, c)), feather, { at: [0, 0.04 * L, 0.02 * L] })));
  rig.add(M(BALL, paint(K.streak, { roughness: 0.2, emissive: K.streak, emissiveIntensity: 0.25 }), { at: [0, 0.137 * L, -0.03 * L], scale: [0.03 * L, 0.012 * L, 0.14 * L], cast: false }));
  // head: crown blue, cheek orange, throat white
  const head = new THREE.Group();
  head.position.set(0, 0.1 * L, 0.2 * L);
  rig.add(head);
  head.add(inked(M(tintedBall(L, 0.095, 0.09, 0.1, (x, y, z, c) => {
    if (y > 0.2) return mix(cTeal, cBack, (y - 0.2) / 0.4, c);
    if (y > -0.45) return mix(cBreast, cTeal, (y + 0.05) / 0.3, c);
    return c.copy(cThroat);
  }), feather)));
  for (const s of [-1, 1]) {
    head.add(M(BALL, paint(K.throat, { roughness: 0.3 }), { at: [s * 0.075 * L, -0.02 * L, -0.045 * L], scale: [0.02 * L, 0.03 * L, 0.03 * L], cast: false })); // the white neck flash
    head.add(M(BALL, paint(K.eye, { roughness: 0.06, clearcoatRoughness: 0.02 }), { at: [s * 0.068 * L, 0.025 * L, 0.05 * L], scale: 0.022 * L, cast: false }));
    head.add(M(BALL, glow('#ffffff', 1.6), { at: [s * 0.078 * L, 0.034 * L, 0.062 * L], scale: 0.007 * L, cast: false, receive: false }));
    head.add(M(BALL, paint(K.back, { roughness: 0.3 }), { at: [s * 0.055 * L, -0.04 * L, 0.07 * L], scale: [0.012 * L, 0.012 * L, 0.035 * L], cast: false })); // the blue moustache stripe
  }
  // the dagger beak: long, straight, a little flattened, with a gape line
  const beakGeo = new THREE.ConeGeometry(0.034 * L, 0.34 * L, 18);
  beakGeo.rotateX(Math.PI / 2);
  beakGeo.translate(0, 0, 0.17 * L);
  beakGeo.scale(0.85, 1, 1);
  const beak = inked(M(beakGeo, paint(K.beak, { roughness: 0.18, clearcoatRoughness: 0.05 }), { at: [0, -0.01 * L, 0.075 * L] }));
  head.add(beak);
  head.add(M(new THREE.BoxGeometry(0.05 * L, 0.003 * L, 0.18 * L), matte('#3a2a2a', 0.6), { at: [0, -0.012 * L, 0.16 * L], cast: false }));
  // tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.03 * L, -0.17 * L);
  rig.add(tail);
  tail.add(inked(M(BALL, paint('#173f8a', { roughness: 0.35 }), { at: [0, 0, -0.07 * L], scale: [0.045 * L, 0.014 * L, 0.09 * L] })));
  // wings: span along x when spread; swung back along the body when folded
  const wings = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.085 * L, 0.09 * L, 0.07 * L);
    rig.add(pivot);
    const geo = tintedBall(L, 0.16, 0.016, 0.075, (x, y, z, c) => mix(cTeal, cDeep, Math.abs(x) * 1.1 - 0.1, c), 20);
    geo.translate(s * 0.15 * L, 0, -0.02 * L);
    pivot.add(inked(M(geo, feather)));
    wings.push({ pivot, s });
  }
  // feet: two little red grips under the hip
  const feet = new THREE.Group();
  for (const s of [-1, 1]) feet.add(M(cyl(0.012 * L, 0.06 * L, 6), paint(K.feet, { roughness: 0.3 }), { at: [s * 0.03 * L, 0.025 * L, 0.0], cast: false }));
  g.add(feet);

  const kf = {
    g, rig, head, beak, wings, tail, feet, size: L,
    pose({ perch = 1, spread = 0, flap = 0, dive = 0, t = 0 } = {}) {
      const p = clamp01(perch), sp = clamp01(spread), dv = clamp01(dive);
      rig.rotation.x = -0.78 * p; // sitting upright on the branch, level in flight
      rig.position.y = 0.05 * L + 0.06 * L * p;
      head.rotation.x = 0.7 * p + 0.06 * p * Math.sin(t * 2.3) - 0.1 * dv; // head level while perched (watching the water)
      head.rotation.y = 0.18 * p * Math.sin(t * 0.9 + 1);
      tail.rotation.x = 0.35 * p - 0.1 * sp;
      feet.visible = p > 0.3;
      const a = flap * TAU, fold = 1 - sp;
      for (const w of wings) {
        // folded: the span swung back along the body; spread: out to the side and beating; diving: swept back
        w.pivot.rotation.set(0, w.s * (Math.PI / 2) * (0.9 * fold + 0.25 * sp * dv + 0.12 * dv), w.s * (sp * (0.15 + 0.75 * Math.sin(a)) * (1 - dv) - 0.1 * fold));
        w.pivot.position.y = 0.09 * L + 0.01 * L * fold;
      }
      return kf;
    },
  };
  kf.pose();
  return kf;
}

// One dive from a perch into the water and back, at time t.
//   perch: [x, y, z] where it sits;  yaw: which way it faces there;  water: [x, y, z] where the beak goes in
//   entry: the time the beak touches the water;  up / down / under / rise: seconds for the hop, the dive, under the
//   water, the flight back. Before and after, it sits on the perch. The water surface hides it while it is under.
//   Returns { stage: 'perch' | 'up' | 'dive' | 'under' | 'rise', entry, exit } (exit = when it comes out).
const _kA = new THREE.Vector3(), _kB = new THREE.Vector3(), _kC = new THREE.Vector3(), _kQ = new THREE.Vector3(), _kP = new THREE.Vector3(), _kD = new THREE.Vector3();
function bez(a, b, c, u, out, d) {
  const v = 1 - u;
  out.set(v * v * a.x + 2 * v * u * b.x + u * u * c.x, v * v * a.y + 2 * v * u * b.y + u * u * c.y, v * v * a.z + 2 * v * u * b.z + u * u * c.z);
  d.set(2 * v * (b.x - a.x) + 2 * u * (c.x - b.x), 2 * v * (b.y - a.y) + 2 * u * (c.y - b.y), 2 * v * (b.z - a.z) + 2 * u * (c.z - b.z));
  return out;
}
export function kingfisherDive(kf, t, { perch, yaw = 0, water, entry, up = 0.22, down = 0.42, under = 0.4, rise = 1.0 }) {
  const P = _kA.set(...perch), Wp = _kB.set(...water), pos = _kP, d = _kD;
  const tA = entry - down - up, tB = entry - down, tC = entry + under, tD = tC + rise;
  const dx = Wp.x - P.x, dz = Wp.z - P.z, h = Math.hypot(dx, dz) || 1e-6, fx = dx / h, fz = dz / h;
  const apex = _kC.set(P.x + fx * h * 0.25, P.y + 0.18 + kf.size * 0.4, P.z + fz * h * 0.25);
  let stage = 'perch', pose = { perch: 1, spread: 0, flap: 0, dive: 0, t }, hidden = false;
  if (t < tA || t >= tD) {
    pos.copy(P);
    d.set(fx, 0, fz);
  } else if (t < tB) {
    // a hop up and out, wings opening
    const u = (t - tA) / up;
    bez(P, _kQ.set(P.x + fx * h * 0.05, apex.y + 0.05, P.z + fz * h * 0.05), apex, u, pos, d);
    stage = 'up';
    pose = { perch: 1 - u, spread: Math.min(1, u * 2), flap: (t - tA) * 11, dive: 0, t };
  } else if (t < tC) {
    // the dive: straight at the water, wings sweeping back, on through the surface
    const u = (t - tB) / down;
    _kQ.set(apex.x + fx * h * 0.25, apex.y + 0.05, apex.z + fz * h * 0.25);
    bez(apex, _kQ, Wp, Math.min(1, u), pos, d);
    if (u > 1) pos.addScaledVector(_kQ.copy(d).normalize(), (u - 1) * down * 2.2);
    stage = t < entry ? 'dive' : 'under';
    pose = { perch: 0, spread: Math.max(0, 1 - u * 1.6), flap: (t - tB) * 9, dive: Math.min(1, u * 1.4), t };
    hidden = t >= entry + 0.25;
  } else {
    // out of the water and back up to the perch, beating hard
    const u = Math.min(1, ((t - tC) / rise) * 1.05);
    _kQ.set((Wp.x + P.x) / 2 - fz * 0.15, Math.max(P.y, Wp.y) + 0.35, (Wp.z + P.z) / 2 + fx * 0.15);
    bez(Wp, _kQ, P, u, pos, d);
    stage = 'rise';
    const land = Math.max(0, (u - 0.8) / 0.2);
    pose = { perch: land, spread: 1 - land, flap: (t - tC) * 12, dive: 0, t };
  }
  let yawNow = yaw, pitch = 0;
  if (stage !== 'perch' && pose.perch < 0.6) {
    const hd = Math.hypot(d.x, d.z);
    yawNow = Math.atan2(d.x, d.z);
    pitch = -Math.atan2(d.y, Math.max(1e-4, hd));
  }
  kf.g.visible = !hidden;
  kf.g.position.copy(pos);
  kf.g.rotation.order = 'YXZ';
  kf.g.rotation.set(pitch, yawNow, 0);
  kf.pose(pose);
  return { stage, entry, exit: tC };
}
