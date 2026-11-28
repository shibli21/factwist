// 009 place: the REVEAL. A dark stage with a giant drop cut in half lengthways, so its inside shows. One flight
// (shot 6, CUT.s6-s7):
//   the hot core glows inside the clear skin; as it cools it shrinks, and arrows show the skin pulled inward;
//   the skin's bands light up in stress colours (50 tons a square inch); a crack tries to open at the head and is
//   pressed shut; then along to the tail, the weak point: it snaps, a front of cracks races to the head, and the
//   whole drop bursts into powder.
// Local space: the drop stands head down on a pedestal, its head's centre at (0, HC, 0), the tail pointing up (the tall
// frame fits it, and one pull-back shows head and tail together); the cut face is the plane z = 0, facing the camera
// (+z). The drop is modelled lying along x (its own frame) and a rig turns it upright; P() maps a point of that frame
// to place space. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, scatter } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xrayMat } from '@kit/toy/labels.js';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import { uniform, vec3, vec4, mix, smoothstep, positionLocal } from 'three/tsl';
import { sparks, puffs, glint, shatter } from '@kit/toy/fx.js';
import { makeStickman, makeCast, ease, back } from '@kit/actor';
import { dropR, dropGeo, wig } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));

const STAGE = {
  sunDir: dir(25, 52), sun: '#dfe8ff', sunI: 2.8,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.014, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.0, sat: 1.08,
};
const RB = 0.55, LB = 3.3, Y = 1.25, HC = 0.8;
const P = (x, yy, z = 0) => [yy - Y, HC - x, z]; // the drop's own frame (x along it, yy = Y + the offset across it) -> place space
const XS = -LB + 0.45; // where the tail snaps
const T_SNAP = W.snap + 0.08, F0 = W.cracks + 0.05, F1 = 54.85, T_BURST = 54.91; // the snap; the crack front's run; the burst
const front = (t) => XS + (RB - XS) * Math.pow(seg(t, F0, F1), 1.15);
const T_CRACK = W.crack + 0.05;
const BAND_F = [1.0, 0.92, 0.84, 0.76, 0.68, 0.6];
const FRINGE = ['#5ab0ff', '#6ee07a', '#fff36a', '#ffb347', '#ff5a7a'];

// the outline of the cut face, shrunk to a share f of the radius (the head about its centre, the tail toward its axis)
function contour(f, x0 = XS, n = 90) {
  const up = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = x0 + (RB - x0) * (1 - (1 - u) ** 1.5);
    const r = dropR(x, RB, LB);
    const xx = x > -0.75 * RB ? x * f : x + (1 - f) * 0.75 * RB;
    up.push(new THREE.Vector2(xx, r * f));
  }
  up[up.length - 1].y = 0;
  const pts = [...up];
  for (let i = up.length - 2; i >= 0; i--) pts.push(new THREE.Vector2(up[i].x, -up[i].y));
  return pts;
}
const ringGeo = (f0, f1, depth) => { const s = new THREE.Shape(contour(f0)); s.holes.push(new THREE.Path(contour(f1).reverse())); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 4 }); };

export function buildReveal() {
  const g = new THREE.Group(), timed = [], r = rng(41);
  const cast = makeCast(g);
  // ---- the stage: dark glossy floor panels, a backdrop, brass cradles ----
  g.add(M(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#18224a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [30, 20] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [-2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(60, 20), matte('#0b1024', 1), { at: [-2, 10, -9], cast: false }));
  // the pedestal: the head sits in a brass ring on a stepped plinth (the drop stands head down, tail up)
  g.add(G(M(lathe([[0, 0], [0.55, 0], [0.55, 0.06], [0.4, 0.12], [0.14, 0.17], [0.1, 0.24]], 32), paint('#22346a', { roughness: 0.2 })),
    M(new THREE.TorusGeometry(0.47, 0.028, 8, 40), brass(0.2), { at: [0, HC - 0.3, 0], rot: [Math.PI / 2, 0, 0] }),
    ...[0, 1, 2].map((i) => { const a = i * 2.094 + 0.5; return M(cyl(0.02, 0.2, 8), brass(0.2), { at: [Math.cos(a) * 0.3, 0.3, Math.sin(a) * 0.3], rot: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5] }); })));
  // spotlight pools and little lamps round the stage edge (dressing)
  for (let i = 0; i < 8; i++) { const x = -4.5 + i * 1.2; g.add(M(cyl(0.06, 0.12, 12), brass(0.25), { at: [x, 0.06, 2.4] }), M(new THREE.SphereGeometry(0.04, 10, 8), glow('#9fd8ff', 3), { at: [x, 0.14, 2.4], cast: false })); }
  g.add(scatter(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#3a5aa0', transparent: true, opacity: 0.25, depthWrite: false }), 3, (i, d) => { d.position.set([0, -1.6, -3.0][i], 0.005, 0.3); d.scale.setScalar([1.4, 1.2, 1.0][i]); }));

  // ---- the drop, cut in half ----
  const rig = new THREE.Group(); // turns the drop upright: its +x (toward the head) points down
  rig.position.set(-Y, HC, 0);
  rig.rotation.z = -Math.PI / 2;
  rig.userData.floats = true; // held by the brass ring on the pedestal
  g.add(rig);
  const drop = new THREE.Group();
  drop.position.set(0, Y, 0);
  rig.add(drop);
  const shellGeo = dropGeo(RB, LB, 0, { seg: 48, rings: 120, phi0: 0, phi: Math.PI, from: XS });
  const skin = M(shellGeo, glass('#cfeefa', 0.35), { cast: false });
  skin.renderOrder = 3;
  const skinRim = M(shellGeo, xrayMat('#bfe8ff', { gain: 1.1, fill: 0.04 }), { cast: false, receive: false });
  skinRim.renderOrder = 4;
  drop.add(skin, skinRim);
  // the cut face: rings of the skin (they light up in stress colours) round the core
  const bands = [];
  for (let i = 0; i < BAND_F.length - 1; i++) {
    // each ring of the skin is a glossy glass terrace, a step higher toward the surface, so the cut reads as solid
    const m = new THREE.MeshPhysicalMaterial({ color: '#cfe9f4', emissive: '#cfe9f4', emissiveIntensity: 0.28, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.4 });
    const b = M(ringGeo(BAND_F[i], BAND_F[i + 1], 0.045 - 0.007 * i), m, { at: [0, 0, 0.0], cast: false, receive: true });
    drop.add(b);
    bands.push({ b, m, base: new THREE.Color('#cfe9f4').offsetHSL(0, 0, -0.04 * i), fringe: new THREE.Color(FRINGE[i]) });
  }
  const coreMat = new THREE.MeshStandardMaterial({ color: '#40160a', emissive: '#ff8a28', emissiveIntensity: 1, roughness: 0.35 });
  const coreGeo = new THREE.ExtrudeGeometry(new THREE.Shape(contour(BAND_F[BAND_F.length - 1])), { depth: 0.012, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 3, curveSegments: 4 });
  const core = M(coreGeo, coreMat, { at: [0, 0, 0.0], cast: false, receive: false });
  drop.add(core);
  // the gap the shrinking core leaves (dark, under the core)
  drop.add(M(new THREE.ShapeGeometry(new THREE.Shape(contour(BAND_F[BAND_F.length - 1])), 1), new THREE.MeshBasicMaterial({ color: '#1a2a4a', side: THREE.DoubleSide }), { at: [0, 0, 0.005], cast: false, receive: false }));
  // the snapped-off tip: a little half-cone with its own face
  const tipG = new THREE.Group();
  const tipLen = XS + LB;
  tipG.add(M(new THREE.ConeGeometry(dropR(XS, RB, LB), tipLen, 20, 1, true, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), glass('#cfeefa', 0.45), { cast: false }));
  const tf = new THREE.Shape([new THREE.Vector2(0, dropR(XS, RB, LB)), new THREE.Vector2(-tipLen, 0), new THREE.Vector2(0, -dropR(XS, RB, LB))]);
  tipG.add(M(new THREE.ShapeGeometry(tf), new THREE.MeshBasicMaterial({ color: '#ff9a6a', side: THREE.DoubleSide }), { at: [-tipLen / 2 + tipLen / 2, 0, 0.004], cast: false }));
  tipG.children[1].position.x = tipLen / 2;
  tipG.position.set(XS - tipLen / 2, 0, 0);
  drop.add(tipG);
  // squeeze arrows: round the head and along the body, pointing in
  const arrows = [];
  const arrowMat = glow('#7fe4ff', 2.6);
  const addArrow = (x, side) => {
    const rr = dropR(x, RB, LB), a = new THREE.Group();
    const hd = M(new THREE.ConeGeometry(0.045, 0.1, 12), arrowMat, { cast: false, receive: false });
    const sh = M(cyl(0.014, 0.16, 8), arrowMat, { at: [0, -0.12, 0], cast: false, receive: false });
    a.add(hd, sh);
    a.userData = { x, side, rr };
    drop.add(a);
    arrows.push(a);
  };
  for (const x of [0.45, 0.3, 0.05, -0.2, -0.45, -0.75, -1.15, -1.6, -2.05]) for (const s of [1, -1]) addArrow(x, s);
  addArrow(RB + 0.0001, 0); // one at the very front of the head
  // the crack that cannot open: a bright wedge in the head's skin, near the top
  const CA = 1.15; // its angle round the head
  const crack = M(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-1, 0), new THREE.Vector2(1, 0), new THREE.Vector2(0, -1)])), glow('#ffffff', 3.2), { cast: false, receive: false });
  crack.position.set(Math.cos(CA) * RB, Math.sin(CA) * RB, 0.064);
  crack.rotation.z = CA - Math.PI / 2;
  drop.add(crack);
  // the weak point: a red ring round the tail where it will snap
  const ring = M(new THREE.TorusGeometry(dropR(XS, RB, LB) + 0.03, 0.018, 8, 32), glow('#ff5a4a', 3), { at: [XS, 0, 0], rot: [0, Math.PI / 2, 0], cast: false });
  drop.add(ring);
  // the crack front: frost behind it, a hot band at it, and a web of crack lines
  const frost = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  frost.uniforms = { uFront: uniform(-99) };
  {
    const vx = positionLocal.x, front = frost.uniforms.uFront, e = smoothstep(front.sub(0.35), front, vx);
    frost.maskNode = vx.lessThanEqual(front); // (nothing ahead of the front)
    frost.colorNode = vec4(mix(vec3(0.86, 0.92, 1.0), vec3(3.2, 3.4, 3.8), e), e.mul(0.45).add(0.5));
  }
  const frostM = M(new THREE.ShapeGeometry(new THREE.Shape(contour(1)), 1), frost, { at: [0, 0, 0.062], cast: false, receive: false });
  frostM.renderOrder = 7;
  drop.add(frostM);
  const N = 420, lines = [];
  const lineIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.012, 0.004), glow('#eaf6ff', 2.6), N);
  lineIM.castShadow = lineIM.receiveShadow = false;
  lineIM.frustumCulled = false;
  for (let i = 0; i < N; i++) {
    const x = XS + (RB - XS) * Math.pow(r(), 0.8), rr = dropR(x, RB, LB) * 0.96, y = (r() * 2 - 1) * rr;
    lines.push({ x, y, len: 0.06 + r() * 0.22, ang: (r() - 0.5) * 2.2 + (r() < 0.5 ? 0 : Math.PI) });
  }
  drop.add(lineIM);
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), _Z = new THREE.Vector3(0, 0, 1);
  const frontGlow = M(new THREE.SphereGeometry(0.09, 16, 12), glow('#ffffff', 5), { cast: false, receive: false });
  drop.add(frontGlow);

  timed.push((t) => {
    const whole = t < T_BURST;
    drop.visible = whole;
    if (!whole) return;
    // the core: white-hot at first, cooling to a dull red; it shrinks on "shrinks"
    const cool = seg(t, W.hot, W.squeezed);
    coreMat.emissive.setRGB(1, 0.6 - 0.45 * cool, 0.2 - 0.15 * cool);
    coreMat.emissiveIntensity = 2.6 - 1.6 * cool;
    const sh = 1 - 0.1 * ease(seg(t, W.shrinks - 0.1, W.pulling + 0.4));
    core.scale.set(sh, sh, 1);
    // the skin's bands: pale glass, then the stress colours on "squeezed", fading to frost when the cracks run
    const fr = ease(seg(t, W.squeezed - 0.1, W.squeezed + 0.6));
    bands.forEach((o, i) => { o.m.color.copy(o.base).lerp(o.fringe, fr * (0.75 + 0.25 * Math.sin(t * 3 + i))); o.m.emissive.copy(o.m.color); o.m.emissiveIntensity = 0.28 + 0.3 * fr; });
    // arrows: they appear on "pulling" and press in, pulsing
    const ap = back(seg(t, W.pulling - 0.05, W.pulling + 0.35));
    const press = 0.04 * Math.sin(t * 6) + (t > T_CRACK && t < W.tight + 0.4 ? 0.06 * Math.sin(Math.PI * seg(t, T_CRACK + 0.2, W.tight + 0.4)) : 0);
    for (const a of arrows) {
      const { x, side, rr } = a.userData;
      a.visible = ap > 0.01 && t < F0;
      a.scale.setScalar(Math.max(0.001, ap));
      let nx = 1, ny = 0; // outward normal on the cut face
      if (side !== 0) { nx = 0; ny = side; if (x > -0.75 * RB) { const ang = Math.atan2(side * rr, x); nx = Math.cos(ang); ny = Math.sin(ang); } }
      const d = 0.17 - press;
      if (side === 0 || x > -0.75 * RB) a.position.set(nx * (RB + d), ny * (RB + d), 0.08); else a.position.set(x, side * (rr + d), 0.08);
      a.rotation.set(0, 0, Math.atan2(nx, -ny)); // the cone's tip (+y) points inward
    }
    // the crack tries to open and is pressed shut
    const open = Math.sin(Math.PI * seg(t, T_CRACK, T_CRACK + 0.9)) * (1 - seg(t, T_CRACK + 0.5, W.tight + 0.2));
    crack.visible = open > 0.02;
    crack.scale.set(0.03 * open + 0.002, 0.16 * Math.min(1, open * 3), 1);
    // the weak point pulses
    ring.visible = t > W.tail3 - 0.1 && t < T_SNAP;
    ring.scale.setScalar(1 + 0.12 * Math.sin(t * 12));
    // the tail snaps: the tip falls away
    const ts = Math.max(0, t - T_SNAP);
    tipG.position.set(XS - tipLen / 2 + 2.5 * ts * ts, 0.9 * ts, 0.25 * ts); // falls away to the side (drop frame: +x is down)
    tipG.rotation.z = 2.5 * ts;
    tipG.visible = HC - XS + tipLen / 2 - 2.5 * ts * ts > 0.1;
    // the crack front
    const fx = t < F0 ? -99 : front(t);
    frost.uniforms.uFront.value = fx;
    frontGlow.visible = t >= F0;
    frontGlow.position.set(fx, 0, 0.07);
    frontGlow.scale.set(1, (dropR(Math.min(fx, RB), RB, LB) + 0.04) / 0.09, 1);
    lines.forEach((l, i) => {
      const k = seg(fx, l.x, l.x + 0.15);
      if (k <= 0) { lineIM.setMatrixAt(i, ZERO); return; }
      _q.setFromAxisAngle(_Z, l.ang);
      _p.set(l.x + Math.cos(l.ang) * l.len * k * 0.5, l.y + Math.sin(l.ang) * l.len * k * 0.5, 0.066);
      lineIM.setMatrixAt(i, _m.compose(_p, _q, _s.set(l.len * k, 1, 1)));
    });
    lineIM.instanceMatrix.needsUpdate = true;
  });

  // ---- the scholar who explains it ----
  const hooke = makeStickman({ costume: { kind: 'suit', jacket: '#2a2a34', tie: '#f4efe2', square: '#f4efe2' }, hair: 'bald', glasses: true });
  wig(hooke, '#6a4a30', { length: 1.15 });
  const hk = cast.add('hooke', hooke, { at: [1.05, 0, -0.6], yaw: 0.4, face: 'calm' }); // beside the drop, in front, facing us
  hk.at(CUT.s6).lookAt(P(0, Y, 0), { dur: 10 });
  hk.at(W.hot - 0.25).point(P(-0.1, Y, 0), { hand: 'R', hold: 1.3 }).face('smug');
  hk.at(W.inside - 0.1).says(0.8);
  hk.at(W.shell - 0.3).point(P(0.35, Y + 0.4, 0), { hand: 'R', hold: 1.4 });
  hk.at(W.tons - 0.2).lookAt([0.6, 1.6, 6.5], { dur: 1.3 }).face('wide');
  hk.at(W.crack).lookAt(P(Math.cos(CA) * RB, Y + Math.sin(CA) * RB, 0), { dur: 2 }).face('think');
  hk.at(W.weak - 0.2).point(P(XS, Y, 0), { hand: 'R', hold: 1.3 }).lookAt(P(XS, Y, 0), { dur: 2.2 });
  hk.at(F0 + 0.3).lookAt(() => P(front(F0 + 0.6), Y, 0), { dur: 1.2 }).face('worried');
  hk.at(T_BURST + 0.02).flinch(0.9);
  hk.at(T_BURST + 0.6).face('shock', 1.2).lookAt([-1, 0.2, 2.5], { dur: 1.2 });

  // ---- effects ----
  const sh = shatter(), sp = sparks(), pf = puffs();
  g.add(sh.g, sp.g, pf.g);
  sh.burst(T_BURST, P(XS, Y, 0), { along: [0, -(RB - XS), 0], count: 700, size: 0.045, speed: 3.6, life: Infinity, floor: 0.02, gravity: 9.8, dir: [0, 0.6, 1], cone: 1, dust: 12, dustSize: 0.9, seed: 7 });
  sh.burst(T_BURST + 0.01, P(0, Y, 0), { count: 260, size: 0.06, speed: 4.2, life: Infinity, floor: 0.02, gravity: 9.8, dir: [0.5, 0.6, 1], cone: 1, dust: 8, dustSize: 1.1, seed: 8 });
  sp.burst(T_CRACK, P(Math.cos(CA) * RB, Y + Math.sin(CA) * RB, 0.03), { count: 8, speed: 1.2, life: 0.3, gravity: 3, streak: 0.04, width: 0.008, color: ['#ffffff', '#9fd8ff'], seed: 2 });
  sp.burst(T_SNAP, P(XS, Y, 0.03), { count: 16, speed: 2.0, life: 0.4, gravity: 5, streak: 0.04, width: 0.01, color: ['#ffffff', '#ffb0a0'], seed: 3 });
  pf.burst(T_SNAP, P(XS, Y, 0.05), { count: 4, size: 0.2, spread: 0.18, life: 0.6, color: '#e8f2f8', opacity: 0.4, seed: 4, flash: 0.12, flashColor: '#ffffff' });
  for (const e of cast.events()) if (e.kind === 'step') pf.burst(e.t, [e.pos[0], 0.03, e.pos[2]], { count: 2, size: 0.14, color: '#8fa0c8', life: 0.5, spread: 0.12, opacity: 0.2 });
  const stars = glint([
    { at: P(0.3, Y + 0.45, 0.02), size: 0.35, t0: CUT.s6 + 0.4 },
    { at: () => P(front(F0 + 0.7), Y + 0.1, 0.08), size: 0.45, t0: F0 + 0.55 },
    { at: P(0.1, Y + 0.3, 0.05), size: 0.9, t0: T_BURST - 0.02, dur: 0.25 },
    { at: [-0.9, 0.1, 0.8], size: 0.3, t0: T_BURST + 0.9 },
  ]);
  g.add(stars.g);
  timed.push((t) => { sh.update(t); sp.update(t); pf.update(t); stars.update(t); });

  // One pull-back-and-push flight on the lens axis (the drop stands head down, tail up, the camera in front of it): close on
  // the head for the core, out and up for the arrows and the stress colours, in on the crack that cannot open, then far
  // enough out to see head and tail for the weak point, the snap and the crack front racing down to the head.
  const shots = [
    { name: 'reveal: the squeezed skin, and the crack that races to the head', from: CUT.s6, to: CUT.s7, in: 'cut', mood: STAGE, shadow: 7, hazeD: 0.012, pace: 'push',
      T: [CUT.s6, W.hot, W.shrinks, W.inward, W.tons, W.crack + 0.2, W.tight, W.weak, W.cracks, W.n4000, T_BURST + 0.25, CUT.s7],
      pos: [[0.5, 1.0, 3.7], [0.4, 1.0, 3.3], [0.35, 1.2, 3.6], [0.3, 1.5, 4.6], [0.25, 1.7, 5.4], [0.45, 1.1, 3.9], [0.45, 1.1, 3.8], [0.25, 2.25, 7.8], [0.2, 2.2, 7.4], [0.1, 1.9, 6.2], [0.05, 1.8, 5.6], [0.0, 1.7, 5.2]],
      look: [[0, 0.85, 0], [0, 0.85, 0], [0, 1.0, 0], [0, 1.3, 0], [0, 1.5, 0], [0.35, 0.8, 0], [0.35, 0.8, 0], [0, 2.15, 0], [0, 2.1, 0], [0, 1.7, 0], [0, 1.5, 0], [0, 1.4, 0]],
      fov: [34, 32, 33, 34, 34, 28, 28, 34, 34, 34, 34, 34], focus: [3.7, 3.3, 3.6, 4.6, 5.4, 3.9, 3.8, 7.8, 7.4, 6.2, 5.6, 5.2], K: 40, band: 0.06 },
  ];
  const labels = [
    ['HOT CORE', { at: P(-0.55, Y + 0.05, 0.1), from: W.hot, to: W.shell - 0.12, size: 0.055, rim: '#ff9a4a' }],
    ['HARD SHELL', { at: P(-0.4, Y + 0.7, 0.1), from: W.shell - 0.05, to: W.squeezed - 0.15, size: 0.055, rim: '#7fe4ff' }],
    ['50 TONS / SQ INCH', { at: P(-1.2, Y + 0.5, 0.1), from: W.tons, to: W.tons + 0.9, size: 0.058, icon: 'tri', rim: '#f2c54e' }],
    ["CAN'T OPEN", { at: P(-0.1, Y + 0.75, 0.1), from: T_CRACK + 0.45, to: W.tail3 - 0.1, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['WEAK POINT', { at: P(XS + 0.1, Y + 0.42, 0.1), from: W.weak, to: F0, size: 0.055, icon: 'dot', rim: '#ff6b5a' }],
    ['4,000 MPH', { at: (t) => P(Math.min(front(Math.min(t, F1)), 0.0) - 0.1, Y + 0.75, 0.1), from: W.n4000, to: CUT.s7 - 0.05, size: 0.07, icon: 'tri', rim: '#f2c54e' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}
