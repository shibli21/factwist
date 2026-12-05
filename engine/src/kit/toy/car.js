// "Glossy toy" look: a car a stickman can get into and drive (2026-12-05, the stickman prototype). Unlike makeCar
// (vehicles.js, a closed toy seen from outside), this one is open inside: a driver's door on a hinge, a hollow cabin
// with a seat, a dashboard with gauges, a steering column and a wheel the hands can reach, pedals the feet rest on,
// glass you can film through, a rear-view mirror with fuzzy dice, and a body on springs over the wheels.
//
//   const car = makeDriveCar({ color: '#e8452c' });     // nose along +x, wheels standing on y = 0, driver on the -z side
//   const R = car.userData.rig;
//   const cast = makeCast(R.cabin);                       // the driver lives in the body, so he rolls and dips with it
//   const d = cast.add('d', makeStickman({...}), { at: [-3, 0, R.outside[2]], yaw: Math.PI / 2 });
//   d.at(0).walkTo(R.outside).then.turnTo(Math.PI).then.getIn({ car }).then.drive({ car, motion });
//   R.door(k)   R.steer(rad)   R.roll(metres)   R.suspend({ dip, pitch, roll })   R.dice(ax, az)   R.brake(k)
//
// Toy scale for the 1.64 m stickman (legs 0.6 m): 3.4 m long, 1.65 m to the roof, the seat 0.48 m off the road.
// Everything is a pure function of what the scene sets each frame; makeDrive below turns a path and a speed plan into
// the car's place and its accelerations, and spring() gives the body, the driver and the dice their lag and bounce.
import * as THREE from 'three';
import { paint, matte, steel, glass, glow, canvasTex, ink } from './mat.js';
import { M, rbox, cyl } from './parts.js';

export const CAR = { L: 3.4, W: 1.8, WR: 0.34, WX: 1.12, FY: 0.28, BELT: 0.86, ROOF: 1.65, SEAT_X: -0.35, SEAT_Z: -0.42, SEAT_H: 0.2, OUT: 0.63, HINGE_X: 0.6, REAR_X: -0.78 };

let _plate = null;
const plateTex = (text) => _plate || (_plate = canvasTex(256, 128, (c, w, h) => {
  c.fillStyle = '#f6efd8'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#1d2a5a'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12);
  c.fillStyle = '#1d2a5a'; c.font = '800 66px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, w / 2, h / 2 + 6);
}));
const gaugeTex = () => canvasTex(128, 128, (c, w, h) => {
  c.fillStyle = '#f7f1df'; c.beginPath(); c.arc(64, 64, 60, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#1b1820'; c.lineWidth = 6; c.stroke();
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.8 + i * 0.175); c.lineWidth = 4; c.beginPath(); c.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); c.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); c.stroke(); }
  c.strokeStyle = '#e8322d'; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(Math.PI * 1.15) * 46, 64 + Math.sin(Math.PI * 1.15) * 46); c.stroke();
});
const pipTex = () => canvasTex(64, 64, (c, w, h) => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#16141a';
  for (const [x, y] of [[16, 16], [48, 48], [32, 32], [16, 48], [48, 16]]) { c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill(); }
});

// a bar between two points
function bar(a, b, r, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = M(new THREE.CylinderGeometry(r, r, d.length(), 10), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
// a flat glass pane through four points (any order round the edge)
function pane(pts, mat) {
  const g = new THREE.BufferGeometry();
  const v = pts.flat();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.castShadow = false;
  m.userData.noCollide = true;
  return m;
}

export function makeDriveCar({ color = '#e8452c', roof = null, seat = '#3a2a2e', dash = '#2a2630', plate = 'FW 01', lineW = 0.012 } = {}) {
  const { L, W, WR, WX, FY, BELT, ROOF, SEAT_X, SEAT_Z, SEAT_H, OUT, HINGE_X, REAR_X } = CAR;
  const g = new THREE.Group();
  const body = new THREE.Group(); // on the springs: dips, pitches and rolls over the wheels
  g.add(body);
  const pnt = paint(color), rf = paint(roof || color), chrome = steel(0.16), dk = matte('#17161c', 0.6), tyre = matte('#1d1c22', 0.85);
  const glassM = glass('#bfe3f2', 0.22);
  const add = (m, line = lineW) => { if (line) ink(m, line); body.add(m); return m; };
  const zs = W / 2 - 0.04; // the outer skin

  // ---- the shell: a sill under the floor, a hood block in front, a trunk block behind, the passenger side, a door
  add(M(rbox(L, 0.16, W, 0.06), pnt, { at: [0, FY - 0.08, 0] }));
  const blockH = BELT - FY + 0.02;
  add(M(rbox(L / 2 - HINGE_X, blockH, W, 0.14), pnt, { at: [(L / 2 + HINGE_X) / 2, FY + blockH / 2 - 0.01, 0] }));
  add(M(rbox(L / 2 + REAR_X, blockH, W, 0.14), pnt, { at: [(REAR_X - L / 2) / 2, FY + blockH / 2 - 0.01, 0] }));
  add(M(rbox(HINGE_X - REAR_X + 0.06, blockH, 0.08, 0.03), pnt, { at: [(HINGE_X + REAR_X) / 2, FY + blockH / 2 - 0.01, zs] }));
  // floor mat inside (the cabin floor the feet stand on)
  add(M(rbox(HINGE_X - REAR_X, 0.02, W - 0.2, 0.01), matte('#2b2a33', 0.9), { at: [(HINGE_X + REAR_X) / 2, FY + 0.005, 0], cast: false }), 0);

  // ---- the driver's door on a hinge at its front edge; it opens outward (to -z)
  const door = new THREE.Group();
  door.position.set(HINGE_X, 0, -zs);
  body.add(door);
  const DL = HINGE_X - REAR_X - 0.02;
  const dpanel = M(rbox(DL, blockH, 0.08, 0.03), pnt, { at: [-DL / 2, FY + blockH / 2 - 0.01, 0] });
  ink(dpanel, lineW);
  door.add(dpanel);
  door.add(M(rbox(DL - 0.2, 0.05, 0.03, 0.01), chrome, { at: [-DL / 2, BELT - 0.03, -0.045], cast: false }));
  // its window, the front edge leaning back along the windscreen pillar
  const wf = 0.45; // how far back the top of the front edge sits
  door.add(pane([[-DL + 0.04, BELT, 0], [-DL + 0.04, ROOF - 0.08, 0], [-wf, ROOF - 0.08, 0], [-0.02, BELT, 0]], glassM));
  for (const [a, b] of [[[-DL + 0.03, BELT, 0], [-DL + 0.03, ROOF - 0.07, 0]], [[-DL + 0.03, ROOF - 0.07, 0], [-wf, ROOF - 0.07, 0]]]) door.add(bar(a, b, 0.025, rf));
  const handleOut = new THREE.Object3D(); handleOut.position.set(-DL + 0.22, BELT - 0.14, -0.07); door.add(handleOut);
  door.add(M(rbox(0.18, 0.04, 0.035, 0.012), chrome, { at: [-DL + 0.22, BELT - 0.14, -0.05], cast: false }));
  const handleIn = new THREE.Object3D(); handleIn.position.set(-DL + 0.32, BELT - 0.1, 0.09); door.add(handleIn);
  door.add(M(rbox(0.16, 0.035, 0.04, 0.012), chrome, { at: [-DL + 0.32, BELT - 0.1, 0.055], cast: false }));
  // a side mirror on the door
  door.add(M(rbox(0.1, 0.12, 0.16, 0.03), rf, { at: [-0.12, BELT + 0.08, -0.12] }));

  // ---- the cabin top: windscreen, rear window, passenger window, roof on pillars
  const wsTop = HINGE_X - wf;
  body.add(pane([[HINGE_X, BELT, -zs], [wsTop, ROOF - 0.04, -zs], [wsTop, ROOF - 0.04, zs], [HINGE_X, BELT, zs]], glassM));
  body.add(pane([[REAR_X, BELT, -zs], [REAR_X - 0.05, ROOF - 0.04, -zs], [REAR_X - 0.05, ROOF - 0.04, zs], [REAR_X, BELT, zs]], glassM));
  body.add(pane([[REAR_X, BELT, zs], [REAR_X - 0.05, ROOF - 0.06, zs], [wsTop, ROOF - 0.06, zs], [HINGE_X, BELT, zs]], glassM));
  add(M(rbox(wsTop - REAR_X + 0.14, 0.07, W - 0.02, 0.03), rf, { at: [(wsTop + REAR_X) / 2 - 0.02, ROOF, 0] }));
  for (const z of [-zs, zs]) {
    add(bar([HINGE_X, BELT, z], [wsTop, ROOF - 0.02, z], 0.035, rf), 0);
    add(bar([REAR_X, BELT, z], [REAR_X - 0.05, ROOF - 0.02, z], 0.05, rf), 0);
  }

  // ---- inside: seats, dashboard, gauges, column and wheel, pedals, a gear lever, mirror and dice
  const seatM = matte(seat, 0.55);
  for (const z of [SEAT_Z, -SEAT_Z]) {
    add(M(rbox(0.46, 0.12, 0.48, 0.05), seatM, { at: [SEAT_X + 0.02, FY + SEAT_H - 0.06, z] }));
    add(M(rbox(0.11, 0.6, 0.48, 0.05), seatM, { at: [-0.68, FY + SEAT_H + 0.27, z], rot: [0, 0, 0.12] }));
    add(M(rbox(0.1, 0.13, 0.3, 0.04), seatM, { at: [-0.74, FY + SEAT_H + 0.66, z], rot: [0, 0, 0.12] }));
    add(M(rbox(0.38, SEAT_H - 0.12, 0.36, 0.02), dk, { at: [SEAT_X + 0.02, FY + (SEAT_H - 0.12) / 2, z], cast: false }), 0);
  }
  const dashM = paint(dash, { roughness: 0.35 });
  add(M(rbox(0.45, 0.32, W - 0.16, 0.06), dashM, { at: [0.38, BELT - 0.1, 0] }));
  const gm = new THREE.MeshBasicMaterial({ map: gaugeTex() });
  for (const dz of [-0.09, 0.09]) {
    const gg = M(new THREE.CircleGeometry(0.055, 24), gm, { at: [0.153, BELT - 0.06, SEAT_Z + dz], rot: [0, -Math.PI / 2, 0], cast: false });
    gg.userData.noCollide = true;
    body.add(gg);
    body.add(M(new THREE.TorusGeometry(0.058, 0.008, 6, 24), chrome, { at: [0.15, BELT - 0.06, SEAT_Z + dz], rot: [0, Math.PI / 2, 0], cast: false }));
  }
  body.add(M(rbox(0.03, 0.05, 0.22, 0.01), glow('#7ff0c8', 1.6), { at: [0.152, BELT - 0.16, 0.02], cast: false }));
  // the steering wheel: its centre, the way it faces (toward the driver, tilted back), the rim the hands hold
  const WC = new THREE.Vector3(0.02, 0.86, SEAT_Z), WN = new THREE.Vector3(-1, 0.6, 0).normalize(), WRIM = 0.16;
  add(bar([0.2, 0.74, SEAT_Z], WC.toArray(), 0.024, dk), 0);
  const wheelG = new THREE.Group();
  wheelG.position.copy(WC);
  wheelG.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), WN);
  body.add(wheelG);
  const spin = new THREE.Group(); // turns about the column when the car steers
  wheelG.add(spin);
  const rimM = paint('#1e1c22', { roughness: 0.3 });
  const rim = M(new THREE.TorusGeometry(WRIM, 0.022, 10, 40), rimM);
  ink(rim, 0.006);
  spin.add(rim);
  for (const a of [Math.PI / 2 + 0.0, Math.PI * 1.17, Math.PI * 1.83]) spin.add(M(rbox(0.025, WRIM, 0.016, 0.006), rimM, { at: [Math.cos(a) * WRIM / 2, Math.sin(a) * WRIM / 2, 0], rot: [0, 0, a - Math.PI / 2], cast: false }));
  const horn = M(cyl(0.05, 0.03, 20), paint('#e8322d', { roughness: 0.2 }), { rot: [Math.PI / 2, 0, 0] });
  ink(horn, 0.006);
  spin.add(horn);
  // grip points at ten and two (which local side is the driver's left is found, not assumed)
  const leftDir = new THREE.Vector3(0, 0, -1); // the driver's left (he faces +x)
  const ax = new THREE.Vector3(1, 0, 0).applyQuaternion(wheelG.quaternion);
  const sx = ax.dot(leftDir) > 0 ? 1 : -1;
  const gripL = new THREE.Object3D(), gripR = new THREE.Object3D(), hornPt = new THREE.Object3D();
  const ga = 0.55; // radians above the horizontal
  gripL.position.set(sx * Math.cos(ga) * WRIM, Math.sin(ga) * WRIM, 0.02);
  gripR.position.set(-sx * Math.cos(ga) * WRIM, Math.sin(ga) * WRIM, 0.02);
  hornPt.position.set(0, 0, 0.04);
  spin.add(gripL, gripR, hornPt);
  // pedals and gear lever
  const pedal = new THREE.Object3D(); pedal.position.set(0.2, FY + 0.06, SEAT_Z); body.add(pedal);
  for (const dz of [-0.09, 0.09]) add(M(rbox(0.05, 0.1, 0.07, 0.015), chrome, { at: [0.22, FY + 0.07, SEAT_Z + dz], rot: [0, 0, 0.5], cast: false }), 0);
  add(bar([-0.05, FY + 0.18, 0], [0.0, FY + 0.42, 0], 0.012, chrome), 0);
  add(M(new THREE.SphereGeometry(0.035, 14, 10), paint('#1e1c22'), { at: [0.0, FY + 0.44, 0] }), 0);
  add(M(rbox(0.36, 0.2, 0.22, 0.04), dk, { at: [-0.12, FY + 0.1, 0] }), 0);
  // the rear-view mirror and the fuzzy dice that swing under it
  const mirrorAt = [wsTop - 0.08, ROOF - 0.16, 0];
  add(bar([wsTop - 0.06, ROOF - 0.04, 0], mirrorAt, 0.012, dk), 0);
  add(M(rbox(0.04, 0.07, 0.24, 0.02), dk, { at: mirrorAt }));
  const dicePivot = new THREE.Group();
  dicePivot.position.set(mirrorAt[0] - 0.01, mirrorAt[1] - 0.04, 0.04);
  body.add(dicePivot);
  const diceM = new THREE.MeshStandardMaterial({ map: pipTex(), roughness: 0.6 });
  for (const [dz, len] of [[-0.035, 0.16], [0.035, 0.2]]) {
    dicePivot.add(bar([0, 0, dz * 0.4], [0, -len, dz], 0.003, dk));
    const d = M(rbox(0.06, 0.06, 0.06, 0.012), diceM, { at: [0, -len - 0.03, dz], rot: [0.3, 0.5 + dz * 8, 0.2] });
    ink(d, 0.005);
    dicePivot.add(d);
  }

  // ---- outside details: lamps, bumpers, grille, plates, a roof light
  const headM = paint('#fff6d8', { roughness: 0.08 }), tailDim = paint('#a81e1e', { roughness: 0.2 }), tailOn = glow('#ff3a26', 3.2);
  const tails = [];
  for (const z of [-0.58, 0.58]) {
    body.add(M(new THREE.SphereGeometry(0.13, 20, 14), headM, { at: [L / 2 - 0.02, 0.66, z], scale: [0.4, 1, 1] }));
    body.add(M(new THREE.TorusGeometry(0.13, 0.022, 8, 22), chrome, { at: [L / 2 + 0.01, 0.66, z], rot: [0, Math.PI / 2, 0], cast: false }));
    const t = M(rbox(0.05, 0.13, 0.3, 0.02), tailDim, { at: [-L / 2 - 0.005, 0.68, z], cast: false });
    body.add(t);
    tails.push(t);
  }
  for (const s of [-1, 1]) add(M(rbox(0.14, 0.15, W + 0.06, 0.06), chrome, { at: [s * (L / 2 + 0.03), 0.34, 0] }), lineW);
  body.add(M(rbox(0.04, 0.2, 0.7, 0.02), dk, { at: [L / 2 + 0.005, 0.62, 0], cast: false }));
  const pm = new THREE.MeshStandardMaterial({ map: plateTex(plate), roughness: 0.5 });
  for (const s of [-1, 1]) { const p = M(new THREE.PlaneGeometry(0.4, 0.2), pm, { at: [s * (L / 2 + 0.11), 0.35, 0], rot: [0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0], cast: false }); p.userData.noCollide = true; body.add(p); }
  for (const x of [-0.95 + HINGE_X / 2]) for (const z of [zs + 0.005]) body.add(M(rbox(0.16, 0.035, 0.03, 0.012), chrome, { at: [x, BELT - 0.14, z], cast: false }));

  // ---- wheels (on the car, not the body: the body moves on them)
  const wheels = [], steerers = [];
  for (const x of [-WX, WX]) for (const z of [-1, 1]) {
    const knuckle = new THREE.Group();
    knuckle.position.set(x, WR, z * (W / 2 - 0.06));
    const w = new THREE.Group();
    knuckle.add(w);
    const ty = M(cyl(WR, 0.26, 28), tyre, { rot: [Math.PI / 2, 0, 0] });
    ink(ty, lineW);
    w.add(ty);
    w.add(M(cyl(0.19, 0.28, 20), chrome, { rot: [Math.PI / 2, 0, 0] }));
    for (let i = 0; i < 5; i++) w.add(M(cyl(0.025, 0.3, 6), dk, { at: [Math.cos(i * 1.2566) * 0.11, Math.sin(i * 1.2566) * 0.11, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
    g.add(knuckle);
    wheels.push(w);
    if (x > 0) steerers.push(knuckle);
  }

  const rig = {
    cabin: body, door, wheel: wheelG, spin, gripL, gripR, horn: hornPt, pedal, handleOut, handleIn, dicePivot,
    seatRoot: [SEAT_X, FY, SEAT_Z], seatH: SEAT_H, yaw: Math.PI / 2,
    outside: [SEAT_X, 0, SEAT_Z - OUT], // stand here facing away from the car (yaw = PI), then getIn
    door(k) { door.rotation.y = -1.15 * Math.max(0, Math.min(1, k)); },
    steer(a) { spin.rotation.z = -a * 7; for (const s of steerers) s.rotation.y = a; }, // a: the front wheels' angle (rad); the wheel turns 7x as far
    roll(dist) { for (const w of wheels) w.rotation.z = -dist / WR; },
    suspend({ dip = 0, pitch = 0, roll = 0 } = {}) { body.position.y = dip; body.rotation.set(roll, 0, pitch); },
    dice(ax = 0, az = 0) { dicePivot.rotation.set(ax, 0, az); },
    brake(k) { for (const t of tails) t.material = k > 0.5 ? tailOn : tailDim; },
  };
  g.userData.rig = rig;
  g.userData.size = { L, W, H: ROOF };
  return g;
}

// ---- motion: where the car is, and how hard it is speeding up and turning, as pure functions of t --------------
// path: [[x, z], ...] in the place's space (a smooth curve is run through them); speed: [[t, metres a second], ...]
// (linear between keys; before the first key the car stands at the start). Returns at(t) ->
//   { x, z, yaw, dist, v, a (forward acceleration), lat (sideways acceleration, + to the car's left), steer (rad) }
export function makeDrive({ path, speed, wheelbase = CAR.WX * 2 }) {
  const curve = new THREE.CatmullRomCurve3(path.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const len = curve.getLength();
  const keys = speed;
  const vAt = (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) if (t <= keys[i + 1][0]) { const [t0, v0] = keys[i], [t1, v1] = keys[i + 1]; return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0); }
    return keys[keys.length - 1][1];
  };
  const distAt = (t) => { // the area under the speed curve (exact for linear pieces)
    let d = 0;
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, v0] = keys[i], [t1] = keys[i + 1];
      if (t <= t0) break;
      const te = Math.min(t, t1);
      d += ((v0 + vAt(te)) / 2) * (te - t0);
    }
    const last = keys[keys.length - 1];
    if (t > last[0]) d += last[1] * (t - last[0]);
    return d;
  };
  const _p = new THREE.Vector3(), _d = new THREE.Vector3();
  const headAt = (s) => { const u = Math.max(0, Math.min(1, s / len)); curve.getTangentAt(u, _d); return Math.atan2(-_d.z, _d.x); };
  return {
    length: len,
    at(t) {
      const dist = distAt(t), u = Math.max(0, Math.min(1, dist / len));
      curve.getPointAt(u, _p);
      const yaw = headAt(dist);
      const ds = 0.25;
      let dy = headAt(dist + ds) - headAt(dist - ds);
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      const curv = dy / (2 * ds); // + = turning left
      const v = vAt(t), a = (vAt(t + 0.02) - vAt(t - 0.02)) / 0.04;
      return { x: _p.x, z: _p.z, yaw, dist, v, a, lat: v * v * curv, steer: Math.atan(wheelbase * curv) };
    },
  };
}

// A damped spring that follows input(t), worked out by stepping from t0 to t: the same t always gives the same
// answer, so a frame can be drawn on its own. f = how fast it swings (Hz), z = damping (1 = no overshoot).
export function spring(input, t, { f = 1.6, z = 0.35, t0 = 0, dt = 1 / 120 } = {}) {
  const w = 2 * Math.PI * f;
  let x = input(t0), v = 0;
  const n = Math.max(0, Math.ceil((t - t0) / dt));
  const h = n ? (t - t0) / n : 0;
  for (let i = 0; i < n; i++) {
    const target = input(t0 + (i + 1) * h);
    v += (w * w * (target - x) - 2 * z * w * v) * h;
    x += v * h;
  }
  return x;
}
