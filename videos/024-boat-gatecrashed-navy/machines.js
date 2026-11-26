// 024 props for the works: Parsons's steam turbine on its test stand, a triple-expansion piston engine (what the
// great ships ran on), a vertical boiler, an overhead crane. Moving parts are driven by update(t) from the place.
import * as THREE from 'three';
import { paint, matte, brass, steel, metal, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, rbox, cyl, lathe, pipe, band, rivets } from '@kit/toy/parts.js';

const Y = new THREE.Vector3(0, 1, 0);
// put a unit-height cylinder (along y, centred) between a and b
function span(m, a, b) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  m.position.addVectors(a, b).multiplyScalar(0.5);
  m.scale.set(1, len, 1);
  m.quaternion.setFromUnitVectors(Y, d.normalize());
}
// angle turned by a shaft whose speed ramps from w0 to w1 (rad/s) over D seconds from t0 (a smooth ramp)
export function spinAngle(t, { w0 = 0, w1 = 10, t0 = 0, D = 1 } = {}) {
  let R = 0;
  if (t > t0) { const u = Math.min(1, (t - t0) / D); R = D * (u ** 3 - u ** 4 / 2) + Math.max(0, t - t0 - D); }
  return w0 * t + (w1 - w0) * R;
}

// ---- the turbine: an axial rotor with rings of blades, in the open lower half of its casing -----------------------
// Axis along x, centred at the origin, axis height y = ax. userData.rotor turns round x.
export function turbineStand({ ax = 1.1, len = 3.2 } = {}) {
  const g = new THREE.Group();
  const green = paint('#2f5d50', { roughness: 0.3 }), cast = metal('#4a4f58', 0.35);
  // plinth
  g.add(M(rbox(len + 1.8, 0.4, 1.7, 0.06), green, { at: [0, 0.2, 0] }), M(rbox(len + 1.86, 0.06, 1.76, 0.02), brass(0.25), { at: [0, 0.41, 0] }));
  // bearing pedestals with brass caps
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.36, ax - 0.4, 0.6, 0.05), cast, { at: [s * (len / 2 + 0.45), 0.4 + (ax - 0.4) / 2, 0] }));
    g.add(M(cyl(0.16, 0.34, 18).rotateZ(Math.PI / 2), brass(0.18), { at: [s * (len / 2 + 0.45), ax, 0] }));
  }
  // the lower half of the casing: a half shell with flanges and bolts
  const R = 0.66;
  const shell = M(new THREE.CylinderGeometry(R, R, len, 40, 1, true, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#59606a', roughness: 0.35, metalness: 0.75, side: THREE.DoubleSide }), { at: [0, ax, 0] });
  g.add(shell);
  for (const s of [-1, 1]) g.add(M(rbox(len + 0.1, 0.07, 0.2, 0.02), cast, { at: [0, ax - 0.02, s * (R + 0.08)] }));
  for (const s of [-1, 1]) g.add(M(lathe([[R, -0.05], [R + 0.12, -0.05], [R + 0.12, 0.05], [R, 0.05]], 40).rotateZ(Math.PI / 2), brass(0.25), { at: [s * len / 2, ax, 0] }));
  const bolts = [];
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) bolts.push({ p: new THREE.Vector3(-len / 2 + 0.15 + i * ((len - 0.3) / 11), ax + 0.015, s * (R + 0.11)), n: new THREE.Vector3(0, 1, 0) });
  g.add(rivets(bolts, 0.035, brass(0.2)));
  // the rotor: a stepped drum, ten rings of blades getting longer toward the exhaust, the shaft through it
  const rotor = new THREE.Group();
  rotor.position.set(0, ax, 0);
  g.add(rotor);
  rotor.add(M(cyl(0.05, len + 1.6, 14).rotateZ(Math.PI / 2), steel(0.22)));
  const rings = 10, bl = [];
  for (let i = 0; i < rings; i++) {
    const x = -len / 2 + 0.2 + (i * (len - 0.4)) / (rings - 1), r0 = 0.22 + i * 0.012, h = 0.12 + i * 0.022;
    rotor.add(M(cyl(r0, (len - 0.4) / rings * 0.9, 28).rotateZ(Math.PI / 2), steel(0.2), { at: [x, 0, 0] }));
    const n = 26;
    for (let k = 0; k < n; k++) bl.push({ x, a: (k / n) * Math.PI * 2 + i * 0.12, r: r0 + h / 2, h });
  }
  const bladeGeo = rbox(0.11, 1, 0.02, 0.008, 1);
  const im = new THREE.InstancedMesh(bladeGeo, metal('#ffd36a', 0.22), bl.length);
  const d = new THREE.Object3D();
  bl.forEach((b, i) => {
    d.position.set(b.x, Math.cos(b.a) * b.r, Math.sin(b.a) * b.r);
    d.rotation.set(b.a, 0.55, 0);
    d.scale.set(1, b.h, 1);
    d.updateMatrix();
    im.setMatrixAt(i, d.matrix);
  });
  im.castShadow = true;
  rotor.add(im);
  // a brass coupling disc with bolts at the drive end, painted spokes so the turning reads
  const disc = G(M(cyl(0.4, 0.1, 32).rotateZ(Math.PI / 2), brass(0.2)));
  for (let k = 0; k < 4; k++) disc.add(M(rbox(0.11, 0.7, 0.05, 0.02), paint('#c44140'), { at: [0.06, 0, 0], rot: [(k * Math.PI) / 4, 0, 0] }));
  disc.position.x = len / 2 + 0.75;
  rotor.add(disc);
  // the steam inlet: a flanged pipe into the high-pressure end, with a valve wheel and a gauge
  g.add(M(pipe([[-len / 2 - 0.1, ax + 0.15, -0.5], [-len / 2 - 0.4, ax + 0.9, -0.7], [-len / 2 - 0.4, ax + 1.8, -1.6]], 0.09, 12), steel(0.3)));
  const wheel = G(M(new THREE.TorusGeometry(0.2, 0.025, 8, 24), paint('#c44140')), M(rbox(0.38, 0.03, 0.03, 0.01), paint('#c44140')), M(rbox(0.03, 0.38, 0.03, 0.01), paint('#c44140')));
  wheel.position.set(-len / 2 - 0.4, ax + 1.25, -0.72);
  wheel.rotation.y = Math.PI / 2;
  g.add(wheel);
  g.userData = { rotor, wheel, ax, len, inlet: [-len / 2 - 0.4, ax + 1.25, -0.72] };
  return g;
}
// The upper half of the casing (lifted off, hanging from the crane or set on the floor)
export function casingTop({ len = 3.2, R = 0.66 } = {}) {
  const g = new THREE.Group();
  g.add(M(new THREE.CylinderGeometry(R, R, len, 40, 1, true, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#59606a', roughness: 0.35, metalness: 0.75, side: THREE.DoubleSide })));
  for (const s of [-1, 1]) g.add(M(rbox(len + 0.1, 0.07, 0.2, 0.02), metal('#4a4f58', 0.35), { at: [0, 0.02, s * (R + 0.08)] }));
  for (const s of [-1, 1]) g.add(M(lathe([[R, -0.05], [R + 0.12, -0.05], [R + 0.12, 0.05], [R, 0.05]], 40, Math.PI).rotateZ(Math.PI / 2), brass(0.25), { at: [s * len / 2, 0, 0] }));
  g.add(M(new THREE.TorusGeometry(0.12, 0.03, 8, 16), steel(0.3), { at: [0, R + 0.1, 0] }));
  return g;
}
// A whole turbine in its casing, closed: the unit lowered into the hull (gold-banded so it reads in the dark hull).
export function turbineUnit({ len = 2.2, R = 0.5 } = {}) {
  const g = new THREE.Group();
  g.add(M(cyl(R, len, 32).rotateZ(Math.PI / 2), metal('#59606a', 0.32)));
  for (const x of [-len / 2, len / 2]) g.add(M(band(R, 0.1, 0.06, 32).rotateZ(Math.PI / 2), brass(0.2), { at: [x, 0, 0] }));
  g.add(M(band(R, 0.08, 0.04, 32).rotateZ(Math.PI / 2), brass(0.2), { at: [0, 0, 0] }));
  g.add(M(cyl(0.05, len + 0.9, 10).rotateZ(Math.PI / 2), steel(0.22)));
  g.add(M(cyl(0.12, 0.5, 12), steel(0.3), { at: [-len / 3, R + 0.2, 0] }), M(new THREE.TorusGeometry(0.14, 0.03, 6, 14), steel(0.3), { at: [0, R + 0.12, 0] }));
  return g;
}

// ---- triple-expansion piston engine: three cylinders on columns, rods, crossheads, cranks, a flywheel -------------
// Crankshaft along x at y = yc. update(t) sets everything from the crank angle.
export function pistonEngine({ w = 1.0 } = {}) {
  const g = new THREE.Group(), yc = 0.75, r = 0.3, l = 1.1, cylY = 2.65;
  const green = paint('#3d6a45', { roughness: 0.3 }), cast = metal('#4a4f58', 0.35), red = paint('#b5342c', { roughness: 0.3 });
  g.add(M(rbox(3.9, 0.45, 1.5, 0.06), cast, { at: [0, 0.22, 0] }), M(rbox(3.96, 0.06, 1.56, 0.02), brass(0.25), { at: [0, 0.46, 0] }));
  const XS = [-1.15, 0, 1.15], RS = [0.3, 0.4, 0.5];
  const parts = [];
  XS.forEach((x, i) => {
    // columns, front and back, slanted
    for (const s of [-1, 1]) g.add(M(pipe([[x - 0.35, 0.45, s * 0.55], [x - 0.22, cylY - 0.1, s * 0.35]], 0.06, 8, 4), green), M(pipe([[x + 0.35, 0.45, s * 0.55], [x + 0.22, cylY - 0.1, s * 0.35]], 0.06, 8, 4), green));
    // crosshead guides
    for (const s of [-1, 1]) g.add(M(rbox(0.06, 0.9, 0.06, 0.01), steel(0.25), { at: [x + s * 0.14, 1.75, 0] }));
    // the cylinder: lagged body, brass bands, cover with bolts, a valve chest
    g.add(M(cyl(RS[i] + 0.06, 0.95, 32), green, { at: [x, cylY + 0.47, 0] }));
    for (const y of [cylY + 0.06, cylY + 0.9]) g.add(M(band(RS[i] + 0.06, 0.07, 0.03, 32), brass(0.2), { at: [x, y, 0] }));
    g.add(M(cyl(RS[i] + 0.1, 0.08, 32), cast, { at: [x, cylY + 0.98, 0] }), M(cyl(0.08, 0.14, 12), brass(0.2), { at: [x, cylY + 1.08, 0] }));
    g.add(M(rbox(0.42, 0.7, 0.4, 0.05), green, { at: [x, cylY + 0.45, -RS[i] - 0.2] }));
    // moving parts
    const rod = M(cyl(0.035, 1, 10), steel(0.2)), con = M(cyl(0.055, 1, 10), steel(0.25)), head = M(rbox(0.24, 0.16, 0.2, 0.03), brass(0.2));
    const web = G(M(rbox(0.08, r + 0.24, 0.22, 0.04), red, { at: [-0.12, r / 2, 0] }), M(rbox(0.08, r + 0.24, 0.22, 0.04), red, { at: [0.12, r / 2, 0] }), M(cyl(0.06, 0.32, 12).rotateZ(Math.PI / 2), steel(0.2), { at: [0, r, 0] }));
    web.position.set(x, yc, 0);
    g.add(rod, con, head, web);
    parts.push({ x, rod, con, head, web, ph: (i * Math.PI * 2) / 3 });
  });
  g.add(M(cyl(0.07, 3.6, 14).rotateZ(Math.PI / 2), steel(0.22), { at: [0, yc, 0] }));
  for (const x of [-1.7, -0.58, 0.58, 1.7]) g.add(M(rbox(0.2, 0.32, 0.5, 0.04), cast, { at: [x, yc - 0.12, 0] }), M(cyl(0.1, 0.22, 14).rotateZ(Math.PI / 2), brass(0.2), { at: [x, yc, 0] }));
  // flywheel with spokes
  const fly = new THREE.Group();
  fly.position.set(-2.15, yc, 0);
  fly.add(M(new THREE.TorusGeometry(0.62, 0.08, 10, 40).rotateY(Math.PI / 2), red), M(cyl(0.12, 0.2, 14).rotateZ(Math.PI / 2), brass(0.2)));
  for (let k = 0; k < 6; k++) fly.add(M(rbox(0.06, 1.2, 0.05, 0.02), red, { rot: [(k * Math.PI) / 6, 0, 0] }));
  g.add(fly);
  // steam pipes over the tops, cylinder to cylinder
  g.add(M(pipe([[-1.15, cylY + 1.0, -0.3], [-0.6, cylY + 1.35, -0.4], [0, cylY + 1.0, -0.42]], 0.07, 10), steel(0.3)), M(pipe([[0, cylY + 1.0, -0.5], [0.6, cylY + 1.4, -0.55], [1.15, cylY + 1.0, -0.55]], 0.09, 10), steel(0.3)));
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  g.userData.update = (t, w0 = 4.2) => {
    const th = w0 * t;
    fly.rotation.x = th;
    for (const p of parts) {
      const q = th + p.ph;
      p.web.rotation.x = q;
      const py = yc + r * Math.cos(q), pz = r * Math.sin(q);
      const hy = py + Math.sqrt(l * l - pz * pz);
      a.set(p.x, py, pz); b.set(p.x, hy, 0);
      span(p.con, a, b);
      p.head.position.set(p.x, hy, 0);
      a.set(p.x, hy, 0); b.set(p.x, hy + 1.2, 0);
      span(p.rod, a, b);
    }
  };
  g.userData.update(0);
  g.userData.top = cylY + 1.1;
  return g;
}

// ---- a vertical boiler with a glowing firebox, a gauge and a chimney --------------------------------------------
export function boiler({ h = 2.8, r = 0.8, flue = 6 } = {}) {
  const g = new THREE.Group(), body = paint('#7a3b2e', { roughness: 0.32 });
  g.add(M(cyl(r, h, 36), body, { at: [0, h / 2, 0] }), M(lathe([[r, 0], [r * 0.9, 0.3], [0.25, 0.55], [0.25, 0.6]], 36), body, { at: [0, h, 0] }));
  for (const y of [0.3, h * 0.5, h - 0.2]) g.add(M(band(r, 0.08, 0.025, 36), brass(0.2), { at: [y === 0.3 ? 0 : 0, y, 0] }));
  g.add(M(cyl(0.22, flue, 16), iron(), { at: [0, h + flue / 2, 0] }));
  g.add(M(rbox(0.6, 0.5, 0.1, 0.04), iron(), { at: [0, 0.55, r - 0.02] }), M(new THREE.PlaneGeometry(0.42, 0.3), glow('#ff8a3a', 2.2), { at: [0, 0.55, r + 0.04], cast: false }));
  const dial = canvasTex(128, 128, (c, w) => {
    c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(64, 64, 62, 0, 6.283); c.fill();
    c.strokeStyle = '#2a2430'; c.lineWidth = 4;
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.75 + 1.5 * i / 10); c.beginPath(); c.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); c.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); c.stroke(); }
    c.fillStyle = '#d9342c'; c.fillRect(60, 20, 8, 46); void w;
  });
  g.add(M(cyl(0.2, 0.08, 24).rotateX(Math.PI / 2), brass(0.18), { at: [0.3, h * 0.72, r + 0.05] }), M(new THREE.CircleGeometry(0.17, 24), new THREE.MeshStandardMaterial({ map: dial, roughness: 0.4 }), { at: [0.3, h * 0.72, r + 0.095], cast: false }));
  g.add(M(cyl(0.06, 0.5, 10), brass(0.2), { at: [-0.35, h + 0.3, 0.3] }));
  return g;
}

// ---- overhead travelling crane: a girder across the shop, a trolley, a chain and hook ---------------------------
// The girder spans z from -span/2 to span/2 at height y; userData.setDrop(d) lowers the hook d metres below the girder.
export function crane({ span = 12, y = 7.4 } = {}) {
  const g = new THREE.Group(), yel = paint('#e2a52c', { roughness: 0.35 });
  g.add(M(rbox(0.5, 0.7, span, 0.04), yel, { at: [0, y, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(1.6, 0.4, 0.5, 0.04), yel, { at: [0, y + 0.1, s * span / 2] }));
  const trolley = G(M(rbox(1.0, 0.4, 0.9, 0.05), paint('#2f5d50'), { at: [0, y - 0.55, 0] }), M(cyl(0.22, 0.8, 16).rotateZ(Math.PI / 2), steel(0.3), { at: [0, y - 0.8, 0] }));
  g.add(trolley);
  const chain = M(cyl(0.03, 1, 6), iron(0.5));
  const hook = G(M(rbox(0.3, 0.3, 0.2, 0.04), paint('#e2a52c')), M(new THREE.TorusGeometry(0.12, 0.035, 8, 16, Math.PI * 1.4), steel(0.3), { at: [0, -0.28, 0] }));
  g.add(chain, hook);
  g.userData.setDrop = (dd) => {
    chain.scale.set(1, dd, 1);
    chain.position.set(0, y - 0.9 - dd / 2, 0);
    hook.position.set(0, y - 0.95 - dd, 0);
  };
  g.userData.setDrop(1.5);
  g.userData.hookY = (dd) => y - 1.3 - dd;
  return g;
}
