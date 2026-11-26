// The hero prop of 004: a toy Rocket-era locomotive (1829 style), its tender and an open carriage.
// Yellow boiler with brass bands and rivets, a tall white chimney with a black crown, a brass safety-valve dome, a
// copper firebox, two angled cylinders with piston and connecting rods that turn spoked driving wheels, buffer beam,
// handrails, steam pipes, a name plate; a tender with a water cask and coal. Nose (chimney) along +x; y = 0 is the
// rail top; the wheel planes stand on the rails (z = +-GAUGE/2).
//   const loco = makeRocket();  loco.userData.roll(distance)   turns wheels and moves the rods for metres run
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, copper, canvasTex, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, rivets, rivetRingX, signTex, rng } from '@kit/toy/parts.js';
import { GAUGE } from './bog.js';

export const YELLOW = '#f2c22e', BLACK = '#1d1c22', CREAM = '#efe9dc', MAROON = '#7a2a32';
const Z = GAUGE / 2;

// A spoked wheel lying in the xy plane: iron tyre, painted rim and spokes, brass hub. Spin it with rotation.z.
function wheel(R, spokes, { crank = 0 } = {}) {
  const g = new THREE.Group();
  g.add(M(new THREE.TorusGeometry(R - 0.04, 0.05, 10, 40), steel(0.3)));
  g.add(M(new THREE.TorusGeometry(R - 0.03, 0.025, 6, 40), iron(0.4), { at: [0, 0, -0.04], scale: [1.04, 1.04, 1] })); // flange
  g.add(M(new THREE.TorusGeometry(R - 0.11, 0.035, 8, 40), paint(YELLOW)));
  const sp = paint(YELLOW);
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    const s = M(rbox(0.045, R - 0.14, 0.04, 0.01), sp, { at: [Math.cos(a) * (R - 0.1) / 2, Math.sin(a) * (R - 0.1) / 2, 0] });
    s.rotation.z = a - Math.PI / 2;
    g.add(s);
  }
  g.add(M(cyl(R * 0.2, 0.12, 20), paint(YELLOW), { rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(R * 0.11, 0.16, 16), brass(0.18), { rot: [Math.PI / 2, 0, 0] }));
  if (crank) { // the crank boss and its pin
    g.add(M(rbox(crank + 0.12, 0.13, 0.06, 0.02), iron(0.4), { at: [crank / 2, 0, 0.07] }));
    g.add(M(cyl(0.04, 0.12, 10), steel(0.2), { at: [crank, 0, 0.1], rot: [Math.PI / 2, 0, 0] }));
  }
  return g;
}
const plateTex = () => signTex(['ROCKET'], { w: 512, h: 128, bg: '#2a2026', fg: '#f6c35a', border: '#f6c35a' });

export function makeRocket({ tender = true } = {}) {
  const g = new THREE.Group(), r = rng(9);
  const DR = { x: 0.75, y: 0.62, R: 0.62, crank: 0.27 }, TR = { x: -0.85, y: 0.36, R: 0.36 };
  const BY = 1.35, BR = 0.45, BX0 = -0.8, BX1 = 1.05;
  const yel = paint(YELLOW), blk = paint(BLACK, { roughness: 0.3 });
  // frame and buffer beam
  for (const s of [-1, 1]) g.add(M(rbox(2.45, 0.14, 0.08, 0.02), blk, { at: [0.05, 0.58, s * 0.44] }));
  g.add(M(rbox(0.12, 0.26, 1.5, 0.03), paint('#a8342c', { roughness: 0.4 }), { at: [1.3, 0.62, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.09, 0.16, 14), matte('#2a2026', 0.6), { at: [1.43, 0.62, s * 0.52], rot: [0, 0, Math.PI / 2] }), M(cyl(0.06, 0.03, 14), brass(0.2), { at: [1.52, 0.62, s * 0.52], rot: [0, 0, Math.PI / 2] }));
  // boiler: yellow barrel, brass bands, black smokebox ring and front plate, rivets
  const barrel = M(cyl(BR, BX1 - BX0, 40), yel, { at: [(BX0 + BX1) / 2, BY, 0], rot: [0, 0, Math.PI / 2] });
  g.add(barrel);
  for (const x of [-0.5, 0.12, 0.72]) g.add(M(band(BR, 0.07, 0.012), brass(0.16), { at: [x, BY, 0], rot: [0, 0, -Math.PI / 2] }));
  g.add(M(band(BR + 0.005, 0.14, 0.02), blk, { at: [BX1 - 0.05, BY, 0], rot: [0, 0, -Math.PI / 2] }));
  g.add(M(cyl(BR + 0.02, 0.05, 40), blk, { at: [BX1 + 0.02, BY, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(cyl(0.09, 0.03, 16), brass(0.2), { at: [BX1 + 0.055, BY, 0], rot: [0, 0, Math.PI / 2] }));
  const sp = [];
  for (const x of [BX0 + 0.06, BX1 - 0.15]) rivetRingX(x, BR + 0.004, 30, sp);
  for (let i = 0; i < 18; i++) sp.push({ p: new THREE.Vector3(BX1 + 0.05, BY + Math.cos((i / 18) * 6.283) * 0.36, Math.sin((i / 18) * 6.283) * 0.36), n: new THREE.Vector3(1, 0, 0) });
  sp.forEach((s) => { if (s.n.x === 0) s.p.y += BY; });
  g.add(rivets(sp, 0.016, brass(0.25)));
  // chimney: tall white stack, black flared crown, brass ring at the foot
  const CX = 0.88;
  g.add(M(lathe([[0.14, 0], [0.12, 0.08], [0.115, 1.7], [0.13, 1.74]], 24), paint(CREAM, { roughness: 0.3 }), { at: [CX, BY + BR - 0.06, 0] }));
  g.add(M(lathe([[0.13, 0], [0.2, 0.12], [0.24, 0.26], [0.22, 0.3], [0.15, 0.22]], 24), blk, { at: [CX, BY + BR + 1.66, 0] }));
  g.add(M(band(0.13, 0.06, 0.015), brass(0.18), { at: [CX, BY + BR + 0.05, 0] }));
  // firebox: copper box at the back with a black door and brass rim
  g.add(M(rbox(0.5, 1.05, 0.86, 0.06), copper(0.32), { at: [-1.05, 1.22, 0] }));
  g.add(M(rbox(0.52, 0.06, 0.9, 0.02), brass(0.2), { at: [-1.05, 1.76, 0] }));
  g.add(M(cyl(0.13, 0.04, 18), blk, { at: [-1.31, 1.12, 0], rot: [0, 0, Math.PI / 2] }), M(new THREE.TorusGeometry(0.13, 0.018, 6, 20), brass(0.2), { at: [-1.33, 1.12, 0], rot: [0, Math.PI / 2, 0] }));
  g.add(M(cyl(0.06, 0.03, 12), glow('#ffb040', 2.2), { at: [-1.335, 1.12, 0], rot: [0, 0, Math.PI / 2], cast: false }));
  // safety-valve dome and spring balance
  g.add(M(lathe([[0.17, 0], [0.17, 0.08], [0.15, 0.18], [0.09, 0.26], [0.03, 0.3], [0, 0.3]], 24), brass(0.14), { at: [-0.42, BY + BR - 0.04, 0] }));
  g.add(M(cyl(0.02, 0.5, 8), steel(0.2), { at: [-0.62, BY + BR + 0.18, 0], rot: [0, 0, 1.2] }));
  g.add(M(cyl(0.025, 0.12, 8), brass(0.2), { at: [-0.83, BY + BR + 0.08, 0] }));
  // name plate on each side
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(0.5, 0.125), mapped(plateTex(), 0.4, { metalness: 0.3 }), { at: [0.1, BY - 0.05, s * (BR + 0.012)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  // handrails on stanchions
  for (const s of [-1, 1]) {
    g.add(M(pipe([[-0.7, BY + 0.2, s * (BR + 0.1)], [0.95, BY + 0.2, s * (BR + 0.1)]], 0.014, 6, 4), steel(0.2)));
    for (const x of [-0.6, 0.15, 0.85]) g.add(M(cyl(0.01, 0.1, 6), steel(0.2), { at: [x, BY + 0.2, s * (BR + 0.05)], rot: [Math.PI / 2, 0, 0] }));
  }
  // footplate and its rail
  g.add(M(rbox(0.75, 0.06, 1.2, 0.02), iron(0.5), { at: [-1.62, 0.72, 0] }));
  for (const s of [-1, 1]) g.add(M(pipe([[-1.95, 0.72, s * 0.58], [-1.95, 1.4, s * 0.58], [-1.3, 1.4, s * 0.58]], 0.016, 6, 10), steel(0.25)));
  // wheels
  const drivers = [], trailers = [];
  for (const s of [-1, 1]) {
    const d = wheel(DR.R, 12, { crank: DR.crank });
    d.position.set(DR.x, DR.y, s * Z);
    if (s < 0) d.rotation.y = Math.PI; // the crank side faces outward on both sides
    g.add(d);
    drivers.push([d, s]);
    const t = wheel(TR.R, 8);
    t.position.set(TR.x, TR.y, s * Z);
    if (s < 0) t.rotation.y = Math.PI;
    g.add(t);
    trailers.push([t, s]);
    // springs over the axle boxes
    g.add(M(rbox(0.5, 0.05, 0.06, 0.01), steel(0.3), { at: [DR.x, 0.73, s * 0.44] }), M(rbox(0.2, 0.16, 0.12, 0.02), blk, { at: [DR.x, 0.62, s * 0.44] }));
    g.add(M(rbox(0.16, 0.14, 0.1, 0.02), blk, { at: [TR.x, 0.5, s * 0.44] }));
  }
  g.add(M(cyl(0.05, GAUGE + 0.1, 10), iron(0.4), { at: [DR.x, DR.y, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.04, GAUGE + 0.1, 10), iron(0.4), { at: [TR.x, TR.y, 0], rot: [Math.PI / 2, 0, 0] }));
  // cylinders: one each side, steeply inclined, outside the wheels; piston and connecting rods
  const A = new THREE.Vector2(-0.6, 1.62), B = new THREE.Vector2(0.06, 0.98), dir = B.clone().sub(A).normalize(), LEN = A.distanceTo(B);
  const ang = Math.atan2(dir.y, dir.x), CZ = Z + 0.22, CONN = 0.6;
  const rods = [];
  for (const s of [-1, 1]) {
    const cg = new THREE.Group();
    cg.position.set((A.x + B.x) / 2, (A.y + B.y) / 2, s * CZ);
    cg.rotation.z = ang - Math.PI / 2;
    cg.add(M(cyl(0.13, LEN, 24), paint(BLACK, { roughness: 0.3 })));
    for (const k of [-1, 1]) cg.add(M(band(0.13, 0.05, 0.012), brass(0.16), { at: [0, k * (LEN / 2 - 0.03), 0] }));
    cg.add(M(cyl(0.06, 0.06, 12), brass(0.2), { at: [0, LEN / 2 + 0.03, 0] }));
    g.add(cg);
    // steam pipe from the boiler top down to the cylinder, exhaust pipe forward to the chimney foot
    g.add(M(pipe([[-0.2, BY + BR - 0.02, s * 0.2], [-0.45, BY + 0.35, s * (CZ - 0.05)], [A.x + 0.05, A.y + 0.06, s * CZ]], 0.035, 8, 20), copper(0.3)));
    g.add(M(pipe([[B.x - 0.08, B.y + 0.12, s * CZ], [0.35, BY - 0.3, s * (BR + 0.08)], [CX - 0.05, BY - 0.1, s * (BR + 0.02)]], 0.028, 8, 20), copper(0.3)));
    const piston = M(cyl(0.025, 1, 8), steel(0.15));
    const cross = M(rbox(0.1, 0.07, 0.09, 0.015), steel(0.2));
    const conn = M(rbox(0.06, 1, 0.045, 0.012), steel(0.2));
    g.add(piston, cross, conn);
    rods.push({ s, piston, cross, conn });
  }
  // the moving parts, from metres run
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const seg = (m, a, b) => { _d.subVectors(b, a); const l = _d.length(); m.position.addVectors(a, b).multiplyScalar(0.5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(Y, _d.multiplyScalar(1 / l)); };
  function roll(dist) {
    const th = -dist / DR.R;
    // a flipped wheel (the -z side) turns the other way in its own space; its pin leads by a quarter turn
    for (const [w, s] of drivers) w.rotation.z = s > 0 ? th : Math.PI / 2 - th;
    for (const [w, s] of trailers) w.rotation.z = -s * (dist / TR.R);
    for (const rd of rods) {
      const ph = th + (rd.s > 0 ? 0 : Math.PI / 2); // the two sides a quarter turn apart
      const P = new THREE.Vector2(DR.x + Math.cos(ph) * DR.crank, DR.y + Math.sin(ph) * DR.crank);
      const pb = P.clone().sub(B), dot = pb.dot(dir), disc = Math.max(0, dot * dot - pb.lengthSq() + CONN * CONN);
      const sL = Math.max(0, dot - Math.sqrt(disc));
      const C = B.clone().addScaledVector(dir, sL);
      const zc = rd.s * (CZ + 0.02), zp = rd.s * (Z + 0.17);
      seg(rd.piston, _a.set(B.x - dir.x * 0.08, B.y - dir.y * 0.08, zc), _b.set(C.x, C.y, zc));
      rd.cross.position.set(C.x, C.y, zc);
      rd.cross.rotation.z = ang;
      seg(rd.conn, _a.set(C.x, C.y, (zc + zp) / 2 + rd.s * 0.02), _b.set(P.x, P.y, zp));
    }
  }
  roll(0);
  const loco = new THREE.Group();
  loco.add(g);
  const parts = { g: loco, roll, chimney: [CX, BY + BR + 1.95, 0], foot: [-1.62, 0.75, 0], valve: [-0.42, BY + BR + 0.28, 0] };

  if (tender) {
    const t = new THREE.Group();
    t.position.x = -2.85;
    loco.add(t);
    const wood = paint('#6a3a28', { roughness: 0.45 });
    t.add(M(rbox(1.9, 0.12, 1.3, 0.02), wood, { at: [0, 0.62, 0] }));
    for (const s of [-1, 1]) t.add(M(rbox(1.9, 0.3, 0.06, 0.02), paint(YELLOW), { at: [0, 0.82, s * 0.66] }), M(rbox(1.92, 0.04, 0.08, 0.01), brass(0.2), { at: [0, 0.98, s * 0.66] }));
    const tw = [];
    for (const x of [-0.6, 0.6]) for (const s of [-1, 1]) { const w = wheel(0.33, 8); w.position.set(x, 0.33, s * Z); if (s < 0) w.rotation.y = Math.PI; t.add(w); tw.push([w, s]); }
    // the water cask: wooden staves and iron hoops, lying along the tender
    const cask = M(lathe([[0.36, -0.75], [0.44, -0.4], [0.46, 0], [0.44, 0.4], [0.36, 0.75]], 28), new THREE.MeshPhysicalMaterial({ map: canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#9a6a3e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a4428'; c.lineWidth = 3; for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }), roughness: 0.45, clearcoat: 0.6 }), { at: [0.1, 1.15, 0], rot: [0, 0, Math.PI / 2] });
    t.add(cask);
    for (const x of [-0.55, -0.2, 0.4, 0.75]) t.add(M(new THREE.TorusGeometry(0.44 - Math.abs(x - 0.1) * 0.1, 0.02, 6, 28), iron(0.4), { at: [x, 1.15, 0], rot: [0, Math.PI / 2, 0] }));
    t.add(M(cyl(0.05, 0.14, 10), brass(0.2), { at: [0.1, 1.62, 0] }));
    // coal behind the cask
    const coal = matte('#18161b', 0.5);
    for (let i = 0; i < 12; i++) t.add(M(new THREE.IcosahedronGeometry(0.1 + r() * 0.08, 0), coal, { at: [-0.72 + r() * 0.25, 0.78 + r() * 0.16, (r() - 0.5) * 1.0] }));
    t.add(M(pipe([[0.95, 0.75, 0.3], [1.3, 0.7, 0.3], [1.6, 0.9, 0.3]], 0.03, 6, 10), matte('#3a2a22', 0.6))); // feed hose
    t.add(M(cyl(0.02, 0.5, 6), iron(0.4), { at: [1.15, 0.62, 0], rot: [0, 0, Math.PI / 2] }));
    const prev = parts.roll;
    parts.roll = (dist) => { prev(dist); for (const [w, s] of tw) w.rotation.z = -s * (dist / 0.33); };
  }
  loco.userData = parts;
  return loco;
}

// An open carriage for the directors: frame on four wheels, maroon panels lined in yellow, two benches.
// userData.seats: positions (carriage space) where a seated person's hips go.
export function makeCarriage() {
  const g = new THREE.Group(), body = paint(MAROON, { roughness: 0.35 });
  g.add(M(rbox(2.8, 0.12, 1.5, 0.02), paint(BLACK, { roughness: 0.4 }), { at: [0, 0.6, 0] }));
  const ws = [];
  for (const x of [-0.85, 0.85]) for (const s of [-1, 1]) { const w = wheel(0.4, 10); w.position.set(x, 0.4, s * Z); if (s < 0) w.rotation.y = Math.PI; g.add(w); ws.push([w, s]); }
  for (const s of [-1, 1]) {
    g.add(M(rbox(2.8, 0.55, 0.07, 0.02), body, { at: [0, 0.94, s * 0.72] }));
    g.add(M(rbox(2.82, 0.035, 0.09, 0.01), paint(YELLOW), { at: [0, 1.2, s * 0.72] }), M(rbox(2.82, 0.035, 0.09, 0.01), paint(YELLOW), { at: [0, 0.7, s * 0.72] }));
    for (const x of [-0.7, 0, 0.7]) g.add(M(rbox(0.03, 0.4, 0.08, 0.01), paint(YELLOW), { at: [x, 0.95, s * 0.72] }));
    g.add(M(rbox(0.07, 0.55, 1.5, 0.02), body, { at: [s * 1.37, 0.94, 0] }));
  }
  for (const x of [-0.55, 0.55]) g.add(M(rbox(0.4, 0.08, 1.3, 0.02), matte('#8a5a3a', 0.6), { at: [x, 0.95, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.07, 0.14, 12), matte('#2a2026', 0.6), { at: [s * 1.47, 0.6, 0.5], rot: [0, 0, Math.PI / 2] }), M(cyl(0.07, 0.14, 12), matte('#2a2026', 0.6), { at: [s * 1.47, 0.6, -0.5], rot: [0, 0, Math.PI / 2] }));
  g.userData = { seats: [[-0.55, 0.99, -0.35], [-0.55, 0.99, 0.35], [0.55, 0.99, -0.35], [0.55, 0.99, 0.35]], roll: (dist) => { for (const [w, s] of ws) w.rotation.z = -s * (dist / 0.4); } };
  return g;
}
