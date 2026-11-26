// 028: props for a siege in 1215. Everything is geometry and canvas textures made in code.
//   world:  beam, barrel, sack, stoneBall, stonePile, rubble, tent, flag (+ lionsTex, rebelTex), trebuchet, hurdle, pen,
//           trough, cart, woodStack, campfire, house, cathedral, curtain, brazier, torch, shieldProp, spearRack, stool,
//           fieldDesk, mantlet
//   people: crown(actor), helm(actor), coif(actor), held props (spear, staff, scroll, tub, mallet)
// Pure functions of t wherever something moves (flag.update(t), trebuchet.update(t)).
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, ink, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, scatter, plankTex } from '@kit/toy/parts.js';
import { wood } from '@kit/toy/furniture.js';
import { stoneMat, worldUV } from './keep.js';

const TAU = Math.PI * 2;
const _Y = new THREE.Vector3(0, 1, 0);
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

// a square beam from a to b
export function beam(a, b, w, h, mat, r = 0.02) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B);
  const m = M(rbox(w, len, h, r), mat);
  m.position.addVectors(A, B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(_Y, B.clone().sub(A).normalize());
  return m;
}
export const OAKW = () => wood('#8a5c36', 3, 0.62, 0.25);
export const DARKW = () => wood('#5e3e26', 5, 0.66, 0.2);

// ---- small things ----------------------------------------------------------------------
// A wooden barrel: bulging staves, three iron hoops, a lid with a bung.
export function barrel(h = 0.95, r = 0.34, base = '#8a5a34', seed = 1) {
  const staves = canvasTex(256, 128, (c, w, hh) => {
    const rr = rng(seed), col = new THREE.Color();
    for (let i = 0; i < 16; i++) { col.set(base).offsetHSL(0, (rr() - 0.5) * 0.06, (rr() - 0.5) * 0.1); c.fillStyle = '#' + col.getHexString(); c.fillRect((i * w) / 16, 0, w / 16 + 1, hh); c.fillStyle = 'rgba(40,24,18,0.5)'; c.fillRect((i * w) / 16, 0, 2, hh); }
  });
  const pts = [];
  for (let i = 0; i <= 10; i++) { const y = (i / 10) * h; pts.push([r * (0.86 + 0.14 * Math.sin((Math.PI * i) / 10)), y]); }
  const g = G(M(lathe(pts, 28), mapped(staves, 0.7)));
  g.add(M(cyl(r * 0.86, 0.02, 24), matte(new THREE.Color(base).offsetHSL(0, 0, -0.06).getStyle(), 0.8), { at: [0, h - 0.01, 0] }));
  for (const k of [0.1, 0.5, 0.9]) { const rr = r * (0.86 + 0.14 * Math.sin(Math.PI * k)) + 0.006; g.add(M(new THREE.TorusGeometry(rr, 0.014, 6, 28), iron(0.45), { at: [0, k * h, 0], rot: [Math.PI / 2, 0, 0] })); }
  g.add(M(cyl(0.04, 0.02, 10), matte('#4a3020', 0.7), { at: [r * 0.4, h, 0] }));
  return g;
}
// a sack of grain, tied at the neck
export function sack(s = 1, color = '#c2ad86') {
  const m = matte(color, 0.95);
  return G(M(new THREE.SphereGeometry(0.3 * s, 14, 10), m, { at: [0, 0.27 * s, 0], scale: [1, 0.95, 0.85] }), M(cyl(0.07 * s, 0.14 * s, 10, 0.11 * s), m, { at: [0, 0.58 * s, 0] }), M(new THREE.TorusGeometry(0.07 * s, 0.018 * s, 6, 14), matte('#7a5a3a', 0.8), { at: [0, 0.56 * s, 0], rot: [Math.PI / 2, 0, 0] }));
}
const ROCK = new THREE.DodecahedronGeometry(1, 0);
export function stoneBall(r = 0.3) { return M(new THREE.IcosahedronGeometry(r, 2), stoneMat('#a89d8c', 7, 1)); }
// a heap of stone shot by an engine
export function stonePile(n = 14, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), geo = new THREE.IcosahedronGeometry(1, 2), mat = stoneMat('#a89d8c', 7, 1);
  for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.9, s = 0.2 + r() * 0.12; g.add(M(geo, mat, { at: [Math.cos(a) * d, s + (1 - d) * 0.35 * (i % 3 ? 1 : 0), Math.sin(a) * d], scale: s })); }
  return g;
}
// loose rubble: angular stones scattered over an area, heaped toward a centre
export function rubble(area, n = 300, seed = 1, { heap = 1.5, colors = ['#a99a80', '#9b8d76', '#b4a68c', '#8c806c'], size = [0.12, 0.45] } = {}) {
  const r = rng(seed), [x0, z0, x1, z1] = area, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rx = (x1 - x0) / 2, rz = (z1 - z0) / 2;
  return scatter(ROCK, new THREE.MeshStandardMaterial({ roughness: 0.92, flatShading: true }), n, (i, d) => {
    const a = r() * TAU, q = Math.sqrt(r()), x = cx + Math.cos(a) * q * rx, z = cz + Math.sin(a) * q * rz, s = size[0] + r() * (size[1] - size[0]);
    d.position.set(x, s * 0.5 + heap * (1 - q) * (0.6 + 0.4 * r()), z);
    d.rotation.set(r() * 6, r() * 6, r() * 6);
    d.scale.set(s * (0.8 + r() * 0.6), s * 0.7, s * (0.8 + r() * 0.5));
  }, { cast: true, colors });
}

// ---- cloth -------------------------------------------------------------------------------
export function lionsTex(field = '#b3202a', gold = '#f2c54e') {
  return canvasTex(512, 384, (c, w, h) => {
    c.fillStyle = field; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(0, 0, w, h * 0.12);
    c.fillStyle = gold;
    for (let i = 0; i < 3; i++) { // three striding beasts, simple shapes
      const y = 60 + i * 110, x = 120;
      c.beginPath();
      c.moveTo(x, y + 40); c.lineTo(x + 40, y + 8); c.lineTo(x + 200, y + 12); c.lineTo(x + 230, y - 20); c.lineTo(x + 270, y - 10);
      c.lineTo(x + 262, y + 30); c.lineTo(x + 230, y + 40); c.lineTo(x + 238, y + 78); c.lineTo(x + 210, y + 78); c.lineTo(x + 198, y + 46);
      c.lineTo(x + 70, y + 46); c.lineTo(x + 54, y + 78); c.lineTo(x + 28, y + 78); c.lineTo(x + 34, y + 44); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x, y + 30); c.quadraticCurveTo(x - 40, y - 10, x - 20, y - 40); c.lineTo(x - 8, y - 34); c.quadraticCurveTo(x - 22, y, x + 8, y + 22); c.fill(); // tail
    }
    c.strokeStyle = 'rgba(40,10,14,0.5)'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
  });
}
export function rebelTex(field = '#2c4f9e', mark = '#f2c54e') {
  return canvasTex(512, 384, (c, w, h) => {
    c.fillStyle = field; c.fillRect(0, 0, w, h);
    c.fillStyle = mark;
    for (const y of [0.28, 0.52]) { c.beginPath(); c.moveTo(0, h * (y + 0.22)); c.lineTo(w / 2, h * y); c.lineTo(w, h * (y + 0.22)); c.lineTo(w, h * (y + 0.34)); c.lineTo(w / 2, h * (y + 0.12)); c.lineTo(0, h * (y + 0.34)); c.closePath(); c.fill(); }
    c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(w / 2, h * 0.17, 26, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(10,10,30,0.4)'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
  });
}
export function stripeTex(a, b, n = 12, { scallop = false } = {}) {
  return canvasTex(512, 256, (c, w, h) => {
    for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? b : a; c.fillRect((i * w) / n, 0, w / n + 1, h); }
    if (scallop) { // a scalloped lower edge (transparent below the curves)
      c.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < n * 2; i++) { c.beginPath(); c.arc(((i + 0.5) * w) / (n * 2), h + h * 0.18, w / (n * 4) + 2, 0, TAU); c.fill(); }
      c.globalCompositeOperation = 'source-over';
    }
    c.fillStyle = 'rgba(255,255,255,0.1)'; c.fillRect(0, 0, w, h * 0.2);
  });
}
// A flag that waves: cloth hoisted at x = 0 on the pole, flying along +x. Pure function of t.
export function flag({ w = 2.4, h = 1.6, tex, pole = 6, seed = 1, amp = 0.22, speed = 4.2, finial = true } = {}) {
  const g = new THREE.Group();
  if (pole) {
    g.add(M(cyl(0.05, pole, 10, 0.04), DARKW(), { at: [0, pole / 2, 0] }));
    if (finial) g.add(M(new THREE.SphereGeometry(0.1, 12, 8), brass(0.2), { at: [0, pole + 0.08, 0] }));
  }
  const geo = new THREE.PlaneGeometry(w, h, 14, 6);
  geo.translate(w / 2, 0, 0);
  const rest = geo.attributes.position.array.slice();
  const cloth = M(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, side: THREE.DoubleSide }), { at: [0.05, (pole || h) - h / 2 - 0.05, 0] });
  g.add(cloth);
  const q = seed * 1.3;
  return {
    g, cloth,
    update(t) {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = rest[i * 3], y = rest[i * 3 + 1], k = x / w;
        p.setXYZ(i, x * (1 - 0.04 * k), y - 0.06 * k * k * h, amp * k * Math.sin(x * 2.6 - t * speed + q) + 0.4 * amp * k * Math.sin(x * 5.1 + y * 1.3 - t * speed * 1.7 + q));
      }
      p.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}
// A round pavilion: striped walls, a striped cone roof with a scalloped valance, a door flap, guy ropes, a pennant.
export function tent({ r = 2.6, h = 2.0, roof = 2.2, a = '#c23a34', b = '#f1e6cc', seed = 1, door = true } = {}) {
  const g = new THREE.Group();
  const walls = M(new THREE.CylinderGeometry(r, r * 1.02, h, 32, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex(a, b, 16), roughness: 0.8, side: THREE.DoubleSide }), { at: [0, h / 2, 0] });
  g.add(walls);
  g.add(M(new THREE.ConeGeometry(r * 1.1, roof, 32, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex(a, b, 16), roughness: 0.7, side: THREE.DoubleSide }), { at: [0, h + roof / 2, 0] }));
  g.add(M(new THREE.CylinderGeometry(r * 1.1, r * 1.1, 0.45, 32, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex(b, a, 16, { scallop: true }), roughness: 0.7, side: THREE.DoubleSide, alphaTest: 0.5 }), { at: [0, h - 0.2, 0] }));
  g.add(M(cyl(0.05, roof + 0.9, 8), DARKW(), { at: [0, h + roof / 2 + 0.3, 0] }), M(new THREE.SphereGeometry(0.11, 10, 8), brass(0.2), { at: [0, h + roof + 0.78, 0] }));
  const pen = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.4, 3), paint(a, { roughness: 0.6, side: THREE.DoubleSide }));
  pen.rotation.z = -Math.PI / 2; pen.scale.set(1, 1, 0.06); pen.position.set(0.7, h + roof + 0.55, 0);
  g.add(pen);
  if (door) {
    g.add(M(new THREE.PlaneGeometry(0.9, h * 0.92), matte('#2a1e22', 0.9), { at: [0, h * 0.46, r + 0.01], cast: false }));
    for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(0.55, h * 0.9), new THREE.MeshStandardMaterial({ color: b, roughness: 0.8, side: THREE.DoubleSide }), { at: [s * 0.62, h * 0.47, r + 0.08], rot: [0, s * 0.5, s * 0.05] }));
  }
  const rope = matte('#cdbf9f', 0.8);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * TAU + 0.2, ex = Math.sin(ang) * r * 1.1, ez = Math.cos(ang) * r * 1.1, px = Math.sin(ang) * (r + 1.6), pz = Math.cos(ang) * (r + 1.6);
    if (door && Math.abs(Math.sin(ang)) < 0.35 && Math.cos(ang) > 0) continue;
    g.add(M(pipe([[ex, h - 0.05, ez], [px, 0.05, pz]], 0.012, 4, 2), rope, { cast: false }), M(cyl(0.035, 0.3, 6), DARKW(), { at: [px, 0.12, pz], rot: [0.3 * Math.cos(ang), 0, -0.3 * Math.sin(ang)] }));
  }
  return g;
}

// ---- siege engine ----------------------------------------------------------------------
// A counterweight trebuchet. It throws along +z. fires: [times]; the arm swings, the stone is released from the sling
// and flies on a ballistic path. update(t) sets everything; stoneAt(t) gives where the stone of the throw at or before t is.
export function trebuchet({ fires = [], seed = 1, scale = 1, color = '#b3262a' } = {}) {
  const g = new THREE.Group(), oak = OAKW(), dark = DARKW(), ir = iron(0.45);
  g.scale.setScalar(scale);
  const AX = 5.2, LONG = 7, SHORT = 2.4, TH0 = 2.5, TEND = -1.78, SW = 0.8, REL = -1.0;
  // the frame
  for (const x of [-1, 1]) {
    g.add(beam([x, 0.18, -3.6], [x, 0.18, 3.6], 0.36, 0.36, dark));
    g.add(beam([x, 0.36, -2.3], [x, AX, 0], 0.3, 0.3, oak), beam([x, 0.36, 2.3], [x, AX, 0], 0.3, 0.3, oak));
    g.add(beam([x, 0.36, 0], [x, AX - 0.2, 0], 0.3, 0.3, oak));
    g.add(beam([x, 2.3, -1.3], [x, 2.3, 1.3], 0.2, 0.22, oak));
    for (const y of [1.2, 3.2]) g.add(M(rbox(0.33, 0.06, 0.33, 0.01), ir, { at: [x, y, 0] }));
  }
  for (const z of [-3.3, 0, 3.3]) g.add(beam([-1.25, 0.2, z], [1.25, 0.2, z], 0.3, 0.3, dark));
  for (const z of [-2.0, 2.0]) g.add(beam([-1.0, 0.5, z], [1.0, 2.0, z * 0.2], 0.16, 0.16, oak), beam([1.0, 0.5, z], [-1.0, 2.0, z * 0.2], 0.16, 0.16, oak));
  g.add(M(cyl(0.16, 2.5, 16), ir, { at: [0, AX, 0], rot: [0, 0, Math.PI / 2] }));
  for (const x of [-1.28, 1.28]) g.add(M(cyl(0.24, 0.08, 16), brass(0.25), { at: [x, AX, 0], rot: [0, 0, Math.PI / 2] }));
  // the winch at the back: two spoked wheels on an axle
  for (const x of [-1.45, 1.45]) {
    const wh = new THREE.Group();
    wh.add(M(new THREE.TorusGeometry(0.75, 0.07, 8, 24), oak));
    for (let i = 0; i < 6; i++) wh.add(M(rbox(0.07, 1.45, 0.07, 0.01), oak, { rot: [0, 0, (i * Math.PI) / 6] }));
    wh.rotation.y = Math.PI / 2;
    wh.position.set(x, 0.95, -3.0);
    g.add(wh);
  }
  g.add(M(cyl(0.09, 3.0, 10), dark, { at: [0, 0.95, -3.0], rot: [0, 0, Math.PI / 2] }));
  // the throwing trough on the ground
  g.add(M(rbox(0.7, 0.12, 3.2, 0.02), dark, { at: [0, 0.3, -4.9] }));
  // the arm, pivoting at the axle: long end along +z of the arm group
  const arm = new THREE.Group();
  arm.position.set(0, AX, 0);
  g.add(arm);
  arm.add(beam([0, 0, -SHORT - 0.2], [0, 0, LONG], 0.34, 0.34, oak));
  for (const z of [-1.5, -0.4, 0.5, 2.2, 4.2]) arm.add(M(rbox(0.38, 0.38, 0.08, 0.01), ir, { at: [0, 0, z] }));
  arm.add(M(cyl(0.05, 0.5, 8), ir, { at: [0, 0, LONG - 0.05], rot: [0, 0, Math.PI / 2] }));
  // the counterweight: a stone-filled box hung from the short end; it stays upright
  const hinge = new THREE.Group();
  hinge.position.set(0, 0, -SHORT);
  arm.add(hinge);
  const cw = new THREE.Group();
  hinge.add(cw);
  cw.add(M(rbox(1.5, 1.4, 1.5, 0.04), paint(color, { roughness: 0.4 }), { at: [0, -1.25, 0] }));
  for (const y of [-0.7, -1.8]) cw.add(M(rbox(1.56, 0.12, 1.56, 0.02), ir, { at: [0, y, 0] }));
  for (const x of [-0.78, 0.78]) cw.add(M(rbox(0.08, 1.5, 0.08, 0.01), brass(0.3), { at: [x, -1.25, 0.78] }));
  cw.add(rubble([-0.6, -0.6, 0.6, 0.6], 18, seed + 3, { heap: 0.15, size: [0.18, 0.3] }));
  cw.children[cw.children.length - 1].position.y = -0.55;
  for (const x of [-0.5, 0.5]) cw.add(beam([x, 0, 0], [x * 1.3, -0.55, 0], 0.08, 0.08, ir));
  // the sling and its stone
  const stone = stoneBall(0.32);
  g.add(stone);
  const ropeM = matte('#cdbf9f', 0.8);
  const ropeA = M(cyl(0.025, 1, 5), ropeM, { cast: false }), ropeB = M(cyl(0.025, 1, 5), ropeM, { cast: false });
  g.add(ropeA, ropeB);
  const pouch = M(new THREE.SphereGeometry(0.36, 10, 6, 0, TAU, Math.PI / 2, Math.PI / 2), matte('#7a5a3a', 0.85, { side: THREE.DoubleSide }));
  g.add(pouch);
  // the arm angle at time t (rad about x: 0 = long end forward, pi/2 = long end straight down)
  const fireBefore = (t) => { let f = null; for (const x of fires) if (x <= t) f = x; return f; };
  const theta = (t) => {
    const f = fireBefore(t);
    if (f === null) return TH0;
    const s = t - f;
    if (s < SW) { const u = s / SW, k = u < 0.62 ? 0.72 * (u / 0.62) ** 2 : 0.72 + 0.28 * (1 - (1 - (u - 0.62) / 0.38) ** 2); return TH0 + (TEND - TH0) * k; }
    if (s < 4.5) { const x = s - SW; return -Math.PI / 2 + (TEND + Math.PI / 2) * Math.cos(x * 3.2) * Math.exp(-x * 1.1); }
    // winched back down over the next seconds
    const x = Math.min(1, (s - 4.5) / 3);
    return -Math.PI / 2 + (TH0 + Math.PI / 2) * smooth(x);
  };
  const tip = (th, out = new THREE.Vector3()) => out.set(0, AX - Math.sin(th) * LONG, Math.cos(th) * LONG);
  // release: the moment the arm passes REL in each throw; then the stone flies from there with the sling's speed
  const rel = fires.map((f) => {
    let lo = f, hi = f + SW;
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (theta(m) > REL) lo = m; else hi = m; }
    const p0 = tip(theta(hi)), p1 = tip(theta(hi + 0.01)), v = p1.sub(p0.clone()).multiplyScalar(100 * 1.5);
    return { f, tr: hi, p0: tip(theta(hi)), v };
  });
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
  function stoneAt(t, out = new THREE.Vector3()) {
    const th = theta(t), tp = tip(th, _a);
    let r = null;
    for (const x of rel) if (x.f <= t) r = x;
    if (r && t >= r.tr) { const s = t - r.tr; return { flying: true, p: out.copy(r.p0).addScaledVector(r.v, s).add(_b.set(0, -4.9 * s * s, 0)), s }; }
    // in the pouch, hanging from the tip and trailing behind the swing
    const swing = r ? (t - r.f) / SW : 0;
    const hang = _b.set(0, -1, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), r ? -1.2 * Math.sin(Math.PI * Math.min(1, swing)) - 0.8 * swing : 0);
    return { flying: false, p: out.copy(tp).addScaledVector(hang, r ? 2.2 : 0.9).setY(Math.max(0.35, tp.y + hang.y * (r ? 2.2 : 0.9))), s: 0 };
  }
  const setRope = (m, a, b) => { _c.subVectors(b, a); const len = _c.length() || 1e-3; m.position.addVectors(a, b).multiplyScalar(0.5); m.scale.set(1, len, 1); m.quaternion.setFromUnitVectors(_Y, _c.multiplyScalar(1 / len)); };
  return {
    g, arm, stone, fires, release: rel, stoneAt,
    update(t) {
      const th = theta(t);
      arm.rotation.x = th;
      hinge.rotation.x = -th; // the box hangs straight down
      const s = stoneAt(t, stone.position), tp = tip(th, new THREE.Vector3());
      stone.visible = !(s.flying && s.s > 6);
      ropeA.visible = ropeB.visible = pouch.visible = true;
      const pp = s.flying ? tp.clone().add(new THREE.Vector3(0, -0.4, 0.5)) : stone.position.clone();
      pouch.position.copy(pp);
      setRope(ropeA, tp, pp.clone().add(new THREE.Vector3(0.2, 0.2, 0)));
      setRope(ropeB, tp, pp.clone().add(new THREE.Vector3(-0.2, 0.2, 0)));
    },
  };
}

// ---- fences, carts, fires ------------------------------------------------------------------
function wattleTex(seed = 1) {
  return canvasTex(256, 128, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#5a4128'; c.fillRect(0, 0, w, h);
    for (let y = 4; y < h; y += 11) { c.strokeStyle = `hsl(32, ${30 + r() * 15}%, ${34 + r() * 14}%)`; c.lineWidth = 9; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.quadraticCurveTo(x + 8, y + ((x / 32 + y / 11) % 2 ? 4 : -4), x + 16, y); c.stroke(); }
  });
}
// A woven hurdle panel between two stakes, along +x from 0 to w.
export function hurdle(w = 2, h = 1.0, seed = 1) {
  const g = new THREE.Group(), t = wattleTex(seed);
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(w / 1.2, 1);
  g.add(M(rbox(w, h, 0.08, 0.02), mapped(t, 0.9), { at: [w / 2, h / 2 + 0.05, 0] }));
  for (const x of [0, w]) g.add(M(cyl(0.05, h + 0.3, 8, 0.04), DARKW(), { at: [x, (h + 0.3) / 2, 0] }));
  return g;
}
// A pen of hurdles round a rectangle [x0, z0, x1, z1], open on the +z side from gx0 to gx1 (the gate).
export function pen([x0, z0, x1, z1], { h = 0.95, gate = null, seed = 1 } = {}) {
  const g = new THREE.Group();
  const run = (a, b, s) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2)); for (let i = 0; i < n; i++) { const p = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], hu = hurdle(L / n, h, s + i); at(hu, p[0], 0, p[1], -Math.atan2(b[1] - a[1], b[0] - a[0])); g.add(hu); } };
  run([x0, z0], [x1, z0], seed); run([x1, z0], [x1, z1], seed + 3); run([x0, z1], [x0, z0], seed + 5);
  if (gate) { run([x1, z1], [gate[1], z1], seed + 7); run([gate[0], z1], [x0, z1], seed + 9); } else run([x1, z1], [x0, z1], seed + 7);
  return g;
}
export function trough(l = 1.6) {
  const m = DARKW();
  return G(M(rbox(l, 0.08, 0.5, 0.02), m, { at: [0, 0.2, 0] }), M(rbox(l, 0.32, 0.07, 0.02), m, { at: [0, 0.36, 0.22] }), M(rbox(l, 0.32, 0.07, 0.02), m, { at: [0, 0.36, -0.22] }), M(rbox(0.07, 0.32, 0.5, 0.02), m, { at: [l / 2, 0.36, 0] }), M(rbox(0.07, 0.32, 0.5, 0.02), m, { at: [-l / 2, 0.36, 0] }), M(new THREE.PlaneGeometry(l - 0.1, 0.4), matte('#6e5a3a', 0.4), { at: [0, 0.4, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
}
export function cart({ load = 'hay', color = '#7a4a2a' } = {}) {
  const g = new THREE.Group(), m = OAKW(), ir = iron(0.45);
  g.add(M(rbox(2.6, 0.12, 1.4, 0.02), m, { at: [0, 0.85, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(2.6, 0.4, 0.07, 0.02), m, { at: [0, 1.1, s * 0.68] }));
  g.add(M(rbox(0.07, 0.4, 1.4, 0.02), m, { at: [-1.28, 1.1, 0] }));
  for (const s of [-1, 1]) {
    const wh = new THREE.Group();
    wh.add(M(new THREE.TorusGeometry(0.62, 0.06, 8, 24), m), M(new THREE.TorusGeometry(0.64, 0.025, 6, 24), ir));
    for (let i = 0; i < 6; i++) wh.add(M(rbox(0.06, 1.22, 0.05, 0.01), m, { rot: [0, 0, (i * Math.PI) / 6] }));
    wh.add(M(cyl(0.12, 0.2, 12), m, { rot: [Math.PI / 2, 0, 0] }));
    wh.position.set(0, 0.64, s * 0.82);
    g.add(wh);
  }
  for (const s of [-1, 1]) g.add(beam([1.2, 0.85, s * 0.5], [3.2, 0.55, s * 0.4], 0.09, 0.09, m));
  if (load === 'hay') g.add(M(new THREE.SphereGeometry(1, 16, 10), matte('#d8b45a', 0.95), { at: [0, 1.3, 0], scale: [1.2, 0.5, 0.62] }));
  if (load === 'stones') g.add(at(stonePile(10, 4), 0, 0.95, 0));
  return g;
}
export function woodStack(n = 9, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), m = matte('#7a5a3a', 0.85), end = matte('#c9a070', 0.8);
  for (let i = 0; i < n; i++) { const row = Math.floor(i / 4), k = i % 4; const log = G(M(cyl(0.12, 1.4, 10), m, { rot: [Math.PI / 2, 0, 0] }), M(cyl(0.11, 0.01, 10), end, { at: [0, 0, 0.705], rot: [Math.PI / 2, 0, 0] })); at(log, (k - 1.5 + (row % 2) * 0.5) * 0.25, 0.12 + row * 0.21, (r() - 0.5) * 0.15); g.add(log); }
  return g;
}
// a ring of stones with logs; the flames are a fire() from fx.js placed on top by the place
export function campfire() {
  const g = new THREE.Group(), st = stoneMat('#8c806c', 9, 1);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; g.add(M(ROCK, st, { at: [Math.cos(a) * 0.55, 0.08, Math.sin(a) * 0.55], scale: [0.14, 0.1, 0.12], rot: [i, i * 2, 0] })); }
  for (let i = 0; i < 4; i++) g.add(M(cyl(0.06, 0.8, 8), matte('#4a3020', 0.8), { at: [0, 0.15, 0], rot: [Math.PI / 2 - 0.35, (i * Math.PI) / 2, 0] }));
  // a tripod with a pot
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; g.add(beam([Math.cos(a) * 0.75, 0, Math.sin(a) * 0.75], [0, 1.5, 0], 0.05, 0.05, DARKW())); }
  g.add(M(pipe([[0, 1.5, 0], [0, 1.05, 0]], 0.012, 4, 2), iron()), M(lathe([[0.02, 0], [0.24, 0.04], [0.28, 0.18], [0.25, 0.3], [0.27, 0.32]], 20), iron(0.5), { at: [0, 0.72, 0] }));
  return g;
}

// ---- buildings for the far layer ------------------------------------------------------------------
function framedTex(seed = 1, plaster = '#efe4cc', timber = '#4a3428') {
  return canvasTex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = plaster; c.fillRect(0, 0, w, h);
    c.fillStyle = timber;
    for (const x of [0, w / 3, (2 * w) / 3]) c.fillRect(x, 0, 16, h);
    for (const y of [0, h / 2 - 8, h - 16]) c.fillRect(0, y, w, 16);
    c.lineWidth = 14; c.strokeStyle = timber;
    for (let i = 0; i < 3; i++) { c.beginPath(); if (r() > 0.5) { c.moveTo((i * w) / 3 + 8, h / 2); c.lineTo(((i + 1) * w) / 3, h); } else { c.moveTo((i * w) / 3 + 8, h); c.lineTo(((i + 1) * w) / 3, h / 2); } c.stroke(); }
  });
}
// A timber-framed house with a steep roof (tile or thatch), a chimney, a door and shuttered windows. Faces +z.
export function house({ w = 5, d = 4, h = 4, seed = 1, roof = '#8a4a36', plaster = '#efe4cc' } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const wallT = framedTex(seed, plaster);
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping;
  wallT.repeat.set(w / 3, h / 3);
  g.add(M(rbox(w, h, d, 0.04), mapped(wallT, 0.85), { at: [0, h / 2, 0] }));
  const shape = new THREE.Shape();
  shape.moveTo(-d / 2 - 0.4, 0); shape.lineTo(0, h * 0.75); shape.lineTo(d / 2 + 0.4, 0); shape.closePath();
  const rg = new THREE.ExtrudeGeometry(shape, { depth: w + 0.6, bevelEnabled: false });
  rg.translate(0, 0, -(w + 0.6) / 2);
  rg.rotateY(Math.PI / 2);
  g.add(M(rg, paint(roof, { roughness: 0.7, clearcoat: 0.2 }), { at: [0, h, 0] }));
  g.add(M(rbox(0.6, 1.6, 0.6, 0.03), stoneMat('#9b8d76', seed, 1), { at: [w * 0.3, h + h * 0.6, 0] }));
  g.add(M(rbox(0.9, 1.7, 0.08, 0.02), paint('#5a3a26', { roughness: 0.6 }), { at: [-w * 0.2, 0.85, d / 2 + 0.03] }));
  for (const x of [w * 0.15, w * 0.36]) {
    g.add(M(new THREE.PlaneGeometry(0.6, 0.6), matte('#241c22', 0.9), { at: [x, h * 0.72, d / 2 + 0.03], cast: false }));
    for (const s of [-1, 1]) g.add(M(rbox(0.3, 0.62, 0.04, 0.01), paint(r() > 0.5 ? '#3f6a4a' : '#8a3a30', { roughness: 0.5 }), { at: [x + s * 0.46, h * 0.72, d / 2 + 0.08], rot: [0, s * 0.4, 0] }));
  }
  return g;
}
// Rochester's cathedral for the far layer: a long nave and choir under a lead roof, aisles, a low central tower, a west front.
export function cathedral() {
  const g = new THREE.Group(), st = stoneMat('#b3a58a', 21, 3), lead = paint('#6a7280', { roughness: 0.6, clearcoat: 0.2 });
  g.add(M(rbox(44, 14, 10, 0.1), st, { at: [0, 7, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(40, 8, 5, 0.1), st, { at: [0, 4, s * 7.2] }));
  const shape = new THREE.Shape();
  shape.moveTo(-5.4, 0); shape.lineTo(0, 5); shape.lineTo(5.4, 0); shape.closePath();
  const rg = new THREE.ExtrudeGeometry(shape, { depth: 44, bevelEnabled: false });
  rg.translate(0, 0, -22); rg.rotateY(Math.PI / 2);
  g.add(M(rg, lead, { at: [0, 14, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(40, 0.4, 5.4, 0.05), lead, { at: [0, 8.2, s * 7.2], rot: [s * 0.25, 0, 0] }));
  g.add(M(rbox(11, 26, 11, 0.1), st, { at: [4, 13, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(new THREE.ConeGeometry(0.7, 3.4, 4), st, { at: [4 + x * 5, 27.7, z * 5], rot: [0, Math.PI / 4, 0] }));
  g.add(M(rbox(1.2, 34, 1.2, 0.05), st, { at: [-22, 17, 4.5] }), M(rbox(1.2, 34, 1.2, 0.05), st, { at: [-22, 17, -4.5] }));
  // windows down the nave: dark round-headed lights
  const dark = matte('#2a2430', 0.9);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(1.2, 3.2), dark, { at: [-17 + i * 4, 10.5, s * 5.02], rot: [0, s < 0 ? Math.PI : 0, 0], cast: false }));
  g.add(M(new THREE.CircleGeometry(2.0, 24), dark, { at: [-22.05, 9, 0], rot: [0, -Math.PI / 2, 0], cast: false }));
  worldUV(g);
  return g;
}
// A curtain wall along a list of [x, z] points (closed when `closed`), with a wall walk, battlements and round towers at
// the corners. gaps: indices of segments left out (a breach is built by the place with rubble).
export function curtain(points, { h = 9, t = 2.2, closed = true, gaps = [], towers = true, seed = 1 } = {}) {
  const g = new THREE.Group(), st = stoneMat('#a99a80', seed, 3), n = points.length;
  const seg = (a, b, i) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), yaw = -Math.atan2(dz, dx);
    const s = new THREE.Group();
    at(s, (a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yaw);
    s.add(M(new THREE.BoxGeometry(L, h, t), st, { at: [0, h / 2, 0] }));
    s.add(M(new THREE.BoxGeometry(L, 0.8, t + 0.5), st, { at: [0, 0.4, 0] }));
    const nm = Math.floor(L / 1.8);
    for (let k = 0; k < nm; k++) s.add(M(new THREE.BoxGeometry(1.0, 1.0, 0.55), st, { at: [-L / 2 + 0.9 + k * 1.8, h + 0.5, -t / 2 + 0.27] }));
    s.add(M(new THREE.BoxGeometry(L, 0.5, 0.55), st, { at: [0, h + 0.25, -t / 2 + 0.27] }));
    g.add(s);
    s.updateMatrixWorld(true);
  };
  for (let i = 0; i < (closed ? n : n - 1); i++) if (!gaps.includes(i)) seg(points[i], points[(i + 1) % n], i);
  if (towers) for (const p of points) {
    const tw = new THREE.Group();
    at(tw, p[0], 0, p[1]);
    tw.add(M(new THREE.CylinderGeometry(3, 3.3, h + 3, 24), st, { at: [0, (h + 3) / 2, 0] }));
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; tw.add(M(new THREE.BoxGeometry(1.0, 1.0, 0.5), st, { at: [Math.cos(a) * 2.8, h + 3.5, Math.sin(a) * 2.8], rot: [0, -a + Math.PI / 2, 0] })); }
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4; tw.add(M(new THREE.PlaneGeometry(0.22, 1.2), matte('#1d1722', 0.9), { at: [Math.cos(a) * 3.16, h * 0.55, Math.sin(a) * 3.16], rot: [0, Math.PI / 2 - a, 0], cast: false })); }
    g.add(tw);
  }
  g.updateMatrixWorld(true);
  worldUV(g);
  return g;
}

// ---- inside the keep ------------------------------------------------------------------
export function brazier() {
  const g = new THREE.Group(), ir = iron(0.4);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; g.add(beam([Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4], [Math.cos(a) * 0.22, 0.85, Math.sin(a) * 0.22], 0.04, 0.04, ir)); }
  g.add(M(lathe([[0.05, 0], [0.3, 0.06], [0.42, 0.26], [0.44, 0.3]], 20), ir, { at: [0, 0.8, 0] }));
  g.add(M(new THREE.SphereGeometry(0.34, 12, 6, 0, TAU, 0, Math.PI / 2), glow('#ff7a2a', 1.6), { at: [0, 1.02, 0], scale: [1, 0.25, 1], cast: false }));
  return g;
}
// a wall torch in an iron bracket; the flame is a fire() placed by the place at the returned tip
export function torch() {
  const g = new THREE.Group(), ir = iron(0.4);
  g.add(M(rbox(0.12, 0.3, 0.04, 0.01), ir, { at: [0, 0, 0.02] }), beam([0, -0.05, 0.03], [0, 0.12, 0.3], 0.04, 0.04, ir));
  g.add(M(cyl(0.035, 0.6, 8, 0.025), matte('#5a3a22', 0.8), { at: [0, 0.2, 0.3], rot: [0.35, 0, 0] }));
  g.add(M(cyl(0.06, 0.12, 8, 0.045), matte('#2a1e1a', 0.9), { at: [0, 0.48, 0.4], rot: [0.35, 0, 0] }));
  g.userData.tip = [0, 0.56, 0.43];
  return g;
}
// A kite shield, painted. Leans back a little when stood against something.
export function shieldProp(color = '#2c4f9e', mark = '#f2c54e', { inked = false } = {}) {
  const s = new THREE.Shape();
  s.moveTo(-0.32, 0.4); s.quadraticCurveTo(0, 0.48, 0.32, 0.4); s.quadraticCurveTo(0.34, -0.2, 0, -0.62); s.quadraticCurveTo(-0.34, -0.2, -0.32, 0.4);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 16 });
  const m = M(geo, paint(color, { roughness: 0.3 }));
  if (inked) ink(m, 0.012);
  const g = G(m);
  g.add(M(rbox(0.08, 0.86, 0.02, 0.01), paint(mark, { roughness: 0.3 }), { at: [0, -0.08, 0.075] }), M(rbox(0.5, 0.08, 0.02, 0.01), paint(mark, { roughness: 0.3 }), { at: [0, 0.18, 0.075] }));
  g.add(M(new THREE.SphereGeometry(0.06, 10, 8), brass(0.2), { at: [0, 0.18, 0.09] }));
  return g;
}
export function spearRack(n = 5, seed = 1) {
  const g = new THREE.Group(), m = DARKW();
  g.add(M(rbox(1.8, 0.1, 0.1, 0.02), m, { at: [0, 1.2, 0] }), M(rbox(1.8, 0.1, 0.1, 0.02), m, { at: [0, 0.2, 0] }));
  for (const x of [-0.85, 0.85]) g.add(M(rbox(0.1, 1.3, 0.1, 0.02), m, { at: [x, 0.65, 0] }));
  for (let i = 0; i < n; i++) { const sp = spear(2.4); sp.position.set(-0.7 + (i * 1.4) / (n - 1), 0.05, 0.08); sp.rotation.x = -0.08; g.add(sp); }
  return g;
}
export function stool(h = 0.48) {
  const g = new THREE.Group(), m = OAKW();
  g.add(M(cyl(0.22, 0.06, 16), m, { at: [0, h, 0] }));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; g.add(beam([Math.cos(a) * 0.12, h, Math.sin(a) * 0.12], [Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22], 0.04, 0.04, m)); }
  return g;
}
// The king's writing table in the field: trestle table, a cloth, the parchment, an ink horn, a quill, a candle, wax and seal.
export function parchmentTex(pig = false) {
  return canvasTex(384, 512, (c, w, h) => {
    c.fillStyle = '#f0e2bc'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(150,110,60,0.18)'; for (let i = 0; i < 30; i++) c.fillRect((i * 37) % w, (i * 71) % h, 30, 4);
    c.strokeStyle = '#3a2a2c'; c.lineWidth = 3;
    for (let y = 40; y < h - 60; y += 22) { c.beginPath(); c.moveTo(30, y); let x = 30; while (x < w - 40) { const l = 12 + ((x * 7 + y) % 30); c.lineTo(x + l, y + ((x + y) % 3) - 1); x += l + 8; c.moveTo(x, y); } c.stroke(); }
    c.fillStyle = '#3a2a2c'; c.font = '700 34px Georgia, serif'; c.fillText('Rex', 30, 34);
    if (pig) { // a little ink pig at the foot of the order
      c.lineWidth = 5; c.beginPath(); c.ellipse(w / 2, h - 90, 70, 42, 0, 0, TAU); c.stroke();
      c.beginPath(); c.arc(w / 2 + 80, h - 100, 22, 0, TAU); c.stroke();
      for (const x of [-40, -15, 25, 50]) { c.beginPath(); c.moveTo(w / 2 + x, h - 52); c.lineTo(w / 2 + x, h - 30); c.stroke(); }
      c.beginPath(); c.arc(w / 2 - 78, h - 100, 10, 0, 5); c.stroke();
      c.font = '800 40px Georgia, serif'; c.fillText('XL', 40, h - 20);
    }
  });
}
export function fieldDesk() {
  const g = new THREE.Group(), m = OAKW();
  g.add(M(rbox(1.5, 0.06, 0.8, 0.02), m, { at: [0, 0.76, 0] }));
  for (const x of [-0.6, 0.6]) { g.add(beam([x, 0, -0.3], [x, 0.74, 0.3], 0.06, 0.06, m), beam([x, 0, 0.3], [x, 0.74, -0.3], 0.06, 0.06, m)); }
  g.add(M(rbox(1.56, 0.02, 0.86, 0.01), matte('#2c4f9e', 0.8), { at: [0, 0.79, 0] }));
  for (const x of [-0.78, 0.78]) g.add(M(rbox(0.02, 0.3, 0.86, 0.01), matte('#2c4f9e', 0.8), { at: [x, 0.65, 0] }));
  const sheetM = M(new THREE.PlaneGeometry(0.38, 0.5), mapped(parchmentTex(true), 0.8), { at: [0.05, 0.805, 0.05], rot: [-Math.PI / 2, 0, 0.1], cast: false });
  g.add(sheetM);
  g.add(M(lathe([[0.0, 0], [0.05, 0.0], [0.055, 0.08], [0.035, 0.1]], 14), matte('#2a1e1a', 0.4), { at: [-0.45, 0.8, -0.15] }));
  g.add(M(cyl(0.035, 0.18, 12), matte('#f4ecd8', 0.6), { at: [0.55, 0.89, -0.2] }), M(cyl(0.07, 0.02, 16), brass(0.25), { at: [0.55, 0.805, -0.2] }));
  g.add(M(new THREE.SphereGeometry(0.03, 8, 6), glow('#ffcf7a', 4), { at: [0.55, 1.0, -0.2], cast: false }));
  g.add(M(cyl(0.05, 0.03, 16), paint('#b3202a', { roughness: 0.2 }), { at: [0.25, 0.81, 0.24] }));
  g.add(M(cyl(0.03, 0.12, 10), brass(0.25), { at: [-0.3, 0.86, 0.25] }), M(cyl(0.05, 0.02, 12), brass(0.25), { at: [-0.3, 0.81, 0.25] }));
  g.userData.paper = [0.05, 0.81, 0.05];
  return g;
}
// A wooden siege shield on legs (a mantlet), painted with the royal colours.
export function mantlet(color = '#b3262a') {
  const g = new THREE.Group(), t = plankTex('#8a6a46', 4, 6);
  g.add(M(rbox(2.4, 1.9, 0.12, 0.02), mapped(t, 0.8), { at: [0, 1.15, 0], rot: [-0.15, 0, 0] }));
  g.add(M(rbox(2.42, 0.3, 0.14, 0.02), paint(color, { roughness: 0.4 }), { at: [0, 1.75, -0.09], rot: [-0.15, 0, 0] }));
  for (const x of [-1, 1]) g.add(beam([x, 0, -0.9], [x, 1.6, -0.15], 0.1, 0.1, DARKW()));
  return g;
}

// ---- on people's heads (they get the ink line, like the people) ----------------------------------------
const GOLDM = () => paint('#f2c14e', { roughness: 0.2, metalness: 0.3, clearcoat: 1 });
export function crown(actor) {
  const R = actor.spec.headR, lw = actor.spec.D * 0.022, g = new THREE.Group(), gold = GOLDM();
  g.add(ink(M(cyl(R * 0.7, R * 0.26, 28, R * 0.72), gold), lw));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    // fleur points: a tall leaf with a ball
    g.add(ink(M(new THREE.ConeGeometry(R * 0.11, R * 0.34, 6), gold, { at: [Math.sin(a) * R * 0.7, R * 0.28, Math.cos(a) * R * 0.7] }), lw * 0.7));
    g.add(M(new THREE.SphereGeometry(R * 0.05, 8, 6), gold, { at: [Math.sin(a) * R * 0.7, R * 0.47, Math.cos(a) * R * 0.7] }));
    g.add(M(new THREE.SphereGeometry(R * 0.06, 10, 6), paint(i % 2 ? '#1d5fbf' : '#d1192f', { roughness: 0.1 }), { at: [Math.sin(a) * R * 0.725, 0, Math.cos(a) * R * 0.725] }));
  }
  g.position.set(0, R * 0.86, -R * 0.04);
  g.rotation.x = -0.1;
  actor.head.add(g);
  return g;
}
// A conical steel helmet with brass bands (no nose guard, so the face stays clear).
export function helm(actor, { color = '#b9c0c6', band = '#f2b24a' } = {}) {
  const R = actor.spec.headR, lw = actor.spec.D * 0.022, g = new THREE.Group();
  const mat = paint(color, { roughness: 0.22, metalness: 0.5, clearcoat: 0.9 });
  g.add(ink(M(lathe([[1.06, 0.0], [1.07, 0.12], [1.0, 0.4], [0.78, 0.82], [0.42, 1.18], [0.06, 1.42], [0, 1.44]].map(([a, b]) => [a * R, b * R]), 32), mat), lw));
  g.add(M(new THREE.TorusGeometry(R * 1.07, R * 0.05, 8, 32), paint(band, { roughness: 0.2, metalness: 0.4 }), { at: [0, R * 0.06, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.SphereGeometry(R * 0.09, 10, 8), paint(band, { roughness: 0.2, metalness: 0.4 }), { at: [0, R * 1.42, 0] }));
  g.position.set(0, R * 0.28, -R * 0.02);
  g.rotation.x = -0.06;
  actor.head.add(g);
  return g;
}
// A mail hood under the helmet: a grey cap round the back of the head and the neck, the face left open.
export function coif(actor, color = '#9aa0a8') {
  const R = actor.spec.headR, lw = actor.spec.D * 0.02;
  const geo = new THREE.SphereGeometry(R * 1.05, 28, 16, Math.PI * 0.86, Math.PI * 1.28, 0, Math.PI * 0.74); // open at the front (+z)
  const m = new THREE.Mesh(geo, paint(color, { roughness: 0.5, metalness: 0.4, clearcoat: 0.3, side: THREE.DoubleSide }));
  m.castShadow = true;
  ink(m, lw);
  actor.head.add(m);
  return m;
}
// ---- held props (inked) ----
export function spear(len = 2.2, { inked = false } = {}) {
  const g = new THREE.Group(), shaft = M(cyl(0.022, len, 8), matte('#7a5232', 0.7), { at: [0, len / 2, 0] });
  const head = M(new THREE.ConeGeometry(0.05, 0.26, 4), steel(0.25), { at: [0, len + 0.12, 0], scale: [1, 1, 0.4] });
  if (inked) { ink(shaft, 0.012); ink(head, 0.012); }
  g.add(shaft, head);
  return g;
}
export function staff(len = 1.5) { return G(ink(M(cyl(0.022, len, 8, 0.02), matte('#6a4a2c', 0.75), { at: [0, len / 2 - 0.3, 0] }), 0.012)); }
export function scroll() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.035, 0.32, 12), matte('#efe2bc', 0.7), { rot: [0, 0, Math.PI / 2] }), 0.01));
  g.add(M(cyl(0.04, 0.03, 12), paint('#b3202a', { roughness: 0.2 }), { at: [0, -0.03, 0.03], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
// a tub of pig fat with a pig on its label (for the mine)
export function fatTub({ inked = false } = {}) {
  const g = new THREE.Group();
  const body = M(lathe([[0.0, 0], [0.24, 0], [0.27, 0.4], [0.0, 0.4]], 20), mapped(canvasTex(256, 64, (c, w, h) => {
    c.fillStyle = '#9a6a40'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(40,24,18,0.5)'; for (let i = 0; i < 12; i++) c.fillRect((i * w) / 12, 0, 2, h);
    c.fillStyle = '#f2a9a2'; c.beginPath(); c.ellipse(w * 0.25, h / 2, 16, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(w * 0.25 + 17, h / 2 - 3, 6, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(w * 0.75, h / 2, 16, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(w * 0.75 + 17, h / 2 - 3, 6, 0, TAU); c.fill();
  }), 0.7));
  if (inked) ink(body, 0.012);
  g.add(body);
  g.add(M(cyl(0.25, 0.04, 20), paint('#f4ead2', { roughness: 0.35 }), { at: [0, 0.39, 0] })); // the white fat
  for (const y of [0.06, 0.34]) g.add(M(new THREE.TorusGeometry(0.255 + y * 0.07, 0.012, 6, 20), iron(0.45), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
export function mallet() {
  return G(ink(M(cyl(0.016, 0.34, 8), matte('#a8794a', 0.8), { at: [0, 0.12, 0] }), 0.01), ink(M(rbox(0.16, 0.1, 0.1, 0.02), matte('#8a6040', 0.7), { at: [0, 0.3, 0] }), 0.01));
}
