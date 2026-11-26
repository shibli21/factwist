// "Glossy toy" look: road vehicles. A chunky toy car with a clear-coated body, a glazed cabin you can see a seated
// stickman through, rubber tyres with steel hub caps, chrome bumpers and grille, head and tail lights, mirrors,
// door seams and handles, number plates; the yellow-cab version adds a lit roof sign and a checker band.
//
//   const car = makeCar({ color: '#f2c12e', kind: 'cab' });   // nose along +x, wheels standing on y = 0
//   car.userData.roll(metres travelled)    turns the wheels (a pure function of the distance)
//   car.userData.brake(0..1)               tail lights from dim to bright
//   car.userData.seat                      [x, y, z] of the driver's seat (left-hand drive, -z side), for sit({ seat })
//   car.userData.size                      { L, W, H } at scale 1
//
// Sizes are toy scale beside a 1.64 m stickman: 3.6 m long, 1.62 m to the roof. Scale the group for a model city.
// `detail: false` keeps only the body, cabin, roof, wheels and lights (for dozens of small cars far off).
// Geometry is shared between all cars, so a street full of them stays cheap.
import * as THREE from 'three';
import { paint, matte, steel, glass, glow, canvasTex } from './mat.js';
import { M, rbox, cyl } from './parts.js';

const L = 3.6, W = 1.74, WR = 0.36, WX = 1.18, BELT = 0.94, ROOF = 1.62;
const geo = {};
const G1 = (k, f) => geo[k] || (geo[k] = f());

// the glass cabin, a trapezoid in side view extruded across the car
function cabinGeo() {
  const s = new THREE.Shape();
  s.moveTo(-1.18, BELT); s.lineTo(-0.86, ROOF - 0.06); s.lineTo(0.34, ROOF - 0.06); s.lineTo(0.92, BELT); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: W - 0.2, bevelEnabled: false });
  g.translate(0, 0, -(W - 0.2) / 2);
  return g;
}
// a bar between two points (pillars)
function bar(a, b, r, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = M(G1('bar', () => new THREE.CylinderGeometry(1, 1, 1, 8)), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.scale.set(r, d.length(), r);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
let _plate = null, _sign = null, _check = null;
const plateTex = () => _plate || (_plate = canvasTex(256, 128, (c, w, h) => {
  c.fillStyle = '#f1ead6'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#2a3a6a'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12);
  c.fillStyle = '#2a3a6a'; c.font = '800 64px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('T 4 2', w / 2, h / 2 + 6);
}));
const signTex = () => _sign || (_sign = canvasTex(256, 96, (c, w, h) => {
  c.fillStyle = '#fff3c4'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#1c1a20'; c.font = '800 70px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('TAXI', w / 2, h / 2 + 5);
}));
const checkTex = () => _check || (_check = canvasTex(512, 32, (c, w, h) => {
  for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#1c1a20' : '#f4efe2'; c.fillRect(i * 16, j * 16, 16, 16); }
}));

export function makeCar({ color = '#c44140', kind = 'sedan', detail = true, lit = false, roof = null } = {}) {
  const g = new THREE.Group();
  const body = paint(color), dark = matte('#17161c', 0.6), chrome = steel(0.18), tyre = matte('#1d1c22', 0.85);
  const cab = kind === 'cab';
  const roofCol = roof || color;
  // body: a lower tub with rounded edges and a little hood and trunk step
  g.add(M(G1('tub', () => rbox(L, 0.62, W, 0.2, 4)), body, { at: [0, 0.62, 0] }));
  g.add(M(G1('hood', () => rbox(1.0, 0.08, W - 0.12, 0.04)), body, { at: [1.28, 0.95, 0] }));
  g.add(M(G1('trunk', () => rbox(0.7, 0.08, W - 0.12, 0.04)), body, { at: [-1.42, 0.95, 0] }));
  // cabin: glass all round, a roof in body colour on pillars
  g.add(M(G1('cabin', cabinGeo), glass('#a9cfe0', 0.34), { cast: false }));
  g.add(M(G1('roof', () => rbox(1.32, 0.08, W - 0.14, 0.035)), paint(roofCol), { at: [-0.26, ROOF - 0.02, 0] }));
  for (const z of [-1, 1]) {
    const zz = z * (W / 2 - 0.12);
    g.add(bar([0.92, BELT, zz], [0.34, ROOF - 0.05, zz], 0.045, paint(roofCol)));
    g.add(bar([-1.18, BELT, zz], [-0.86, ROOF - 0.05, zz], 0.06, paint(roofCol)));
    g.add(bar([-0.66, BELT, zz], [-0.66, ROOF - 0.05, zz], 0.04, paint(roofCol)));
  }
  // wheels: tyre, steel hub cap with a nut
  const wheels = [];
  for (const x of [-WX, WX]) for (const z of [-1, 1]) {
    const w = new THREE.Group();
    w.position.set(x, WR, z * (W / 2 - 0.08));
    w.add(M(G1('tyre', () => { const c = cyl(WR, 0.28, 24); c.rotateX(Math.PI / 2); return c; }), tyre));
    if (detail) {
      w.add(M(G1('hub', () => { const c = cyl(0.2, 0.3, 18); c.rotateX(Math.PI / 2); return c; }), chrome));
      for (let i = 0; i < 4; i++) w.add(M(G1('nut', () => { const c = cyl(0.03, 0.32, 6); c.rotateX(Math.PI / 2); return c; }), dark, { at: [Math.cos(i * 1.57) * 0.11, Math.sin(i * 1.57) * 0.11, 0], cast: false }));
    }
    g.add(w);
    wheels.push(w);
  }
  // lights: head lamps in chrome rings, tail lamps that brighten on the brake
  const headOn = glow('#fff2cf', 2.6), headOff = paint('#f4f0de', { roughness: 0.1 });
  const tailDim = paint('#a81e1e', { roughness: 0.2 }), tailOn = glow('#ff3a26', 3.2);
  const tails = [];
  for (const z of [-0.6, 0.6]) {
    g.add(M(G1('lamp', () => { const c = cyl(0.13, 0.06, 18); c.rotateZ(Math.PI / 2); return c; }), lit ? headOn : headOff, { at: [L / 2 + 0.005, 0.72, z], cast: false }));
    const t = M(G1('tail', () => rbox(0.05, 0.14, 0.34, 0.02)), tailDim, { at: [-L / 2 - 0.005, 0.74, z], cast: false });
    g.add(t);
    tails.push(t);
  }
  if (detail) {
    for (const z of [-0.6, 0.6]) g.add(M(G1('ring', () => { const t = new THREE.TorusGeometry(0.14, 0.025, 8, 20); t.rotateY(Math.PI / 2); return t; }), chrome, { at: [L / 2 + 0.01, 0.72, z], cast: false }));
    // bumpers, grille with chrome slats, number plates, exhaust
    for (const s of [-1, 1]) g.add(M(G1('bumper', () => rbox(0.16, 0.17, W + 0.04, 0.06)), chrome, { at: [s * (L / 2 + 0.04), 0.4, 0] }));
    g.add(M(G1('grille', () => rbox(0.04, 0.22, 0.78, 0.02)), dark, { at: [L / 2 + 0.005, 0.74, 0], cast: false }));
    for (let i = 0; i < 3; i++) g.add(M(G1('slat', () => rbox(0.03, 0.025, 0.8, 0.01)), chrome, { at: [L / 2 + 0.02, 0.66 + i * 0.08, 0], cast: false }));
    const plate = new THREE.MeshStandardMaterial({ map: plateTex(), roughness: 0.5 });
    for (const s of [-1, 1]) g.add(M(G1('plate', () => { const p = new THREE.PlaneGeometry(0.42, 0.21); p.rotateY(Math.PI / 2); return p; }), plate, { at: [s * (L / 2 + 0.13), 0.42, 0], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
    g.add(M(G1('exh', () => { const c = cyl(0.04, 0.24, 10); c.rotateZ(Math.PI / 2); return c; }), chrome, { at: [-L / 2 - 0.06, 0.22, 0.5], cast: false }));
    // mirrors, door seams, handles
    for (const z of [-1, 1]) {
      g.add(M(G1('mirror', () => rbox(0.1, 0.12, 0.16, 0.03)), paint(roofCol), { at: [0.78, 1.06, z * (W / 2 + 0.07)] }));
      for (const x of [0.88, -0.66, -1.2]) g.add(M(G1('seam', () => rbox(0.018, 0.5, 0.01, 0.004)), dark, { at: [x, 0.64, z * (W / 2 + 0.002)], cast: false }));
      for (const x of [0.5, -0.9]) g.add(M(G1('handle', () => rbox(0.16, 0.035, 0.03, 0.012)), chrome, { at: [x, 0.84, z * (W / 2 + 0.01)], cast: false }));
    }
    // inside: two seat backs and a steering wheel, dark, seen through the glass
    for (const z of [-0.4, 0.4]) g.add(M(G1('seatBack', () => rbox(0.14, 0.62, 0.5, 0.05)), matte('#3a2e2c', 0.8), { at: [-0.74, 0.86, z], rot: [0, 0, 0.12], cast: false }));
    g.add(M(G1('wheelRim', () => { const t = new THREE.TorusGeometry(0.17, 0.025, 6, 18); t.rotateY(Math.PI / 2); return t; }), dark, { at: [0.3, 1.0, -0.4], rot: [0, 0, 0.5], cast: false }));
  }
  if (cab) {
    // lit roof sign, checker band along the waist
    const sign = new THREE.Group();
    sign.position.set(-0.3, ROOF + 0.12, 0);
    sign.add(M(G1('signBox', () => rbox(0.26, 0.22, 0.7, 0.05)), paint('#f5e9b8', { roughness: 0.3 })));
    const face = new THREE.MeshBasicMaterial({ map: signTex(), color: new THREE.Color(1.15, 1.15, 1.15) });
    for (const s of [-1, 1]) sign.add(M(G1('signFace', () => new THREE.PlaneGeometry(0.62, 0.19)), face, { at: [s * 0.135, 0, 0], rot: [0, s * Math.PI / 2, 0], cast: false }));
    g.add(sign);
    if (detail) {
      const chk = new THREE.MeshStandardMaterial({ map: checkTex(), roughness: 0.4 });
      for (const z of [-1, 1]) g.add(M(G1('check', () => new THREE.PlaneGeometry(2.6, 0.1)), chk, { at: [-0.15, 0.72, z * (W / 2 + 0.006)], rot: [0, z > 0 ? 0 : Math.PI, 0], cast: false }));
    }
  }
  g.userData.wheels = wheels;
  g.userData.size = { L, W, H: ROOF };
  g.userData.seat = [-0.4, 0.46, -0.4];
  g.userData.roll = (dist) => { for (const w of wheels) w.rotation.z = -dist / WR; };
  g.userData.brake = (k) => { for (const t of tails) t.material = k > 0.5 ? tailOn : tailDim; };
  return g;
}

// A position along a polyline, for cars that drive a route: { at(s) -> { x, z, yaw }, length }.
// Yaw is for a car whose nose points along +x (rotation.y = yaw).
export function route(points) {
  const P = points.map((p) => new THREE.Vector2(p[0], p[1]));
  const segs = [];
  let total = 0;
  for (let i = 0; i < P.length - 1; i++) { const len = P[i].distanceTo(P[i + 1]); segs.push({ a: P[i], b: P[i + 1], s0: total, len }); total += len; }
  return {
    length: total,
    at(s) {
      s = Math.min(Math.max(s, 0), total);
      let k = segs.length - 1;
      for (let i = 0; i < segs.length; i++) if (s <= segs[i].s0 + segs[i].len) { k = i; break; }
      const sg = segs[k], u = sg.len ? (s - sg.s0) / sg.len : 0;
      const x = sg.a.x + (sg.b.x - sg.a.x) * u, z = sg.a.y + (sg.b.y - sg.a.y) * u;
      return { x, z, yaw: Math.atan2(-(sg.b.y - sg.a.y), sg.b.x - sg.a.x) };
    },
  };
}
