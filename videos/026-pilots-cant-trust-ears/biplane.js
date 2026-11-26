// 026: a 1920s two-seat Army training biplane, our own design (not any one type). Nose on +x, span along z, up y.
// Parts: lofted fabric fuselage with stringers, aluminium nose cowl with louvres, honeycomb radiator in a brass frame
// with a filler cap and motometer, exhaust stacks, a two-blade wooden propeller with brass tips, staggered upper and
// lower wings with ribs and ailerons, star roundels, cabane and interplane struts, flying and landing wires, a pitot
// tube, a venturi, V landing gear with spoked-cover wheels and a spreader bar, a tail skid, a striped Army rudder,
// two cockpits with leather coamings and windscreens, an instrument dash with a turn indicator, and (hood: true) a
// canvas hood on steel hoops over the rear cockpit that can fade to a see-through glow.
//
// makeBiplane(o) -> group. Flying (o.parked false): the group's origin is on the fuselage axis below the wings.
// Parked: wheels and skid rest on y = 0 (the `air` group inside is tilted nose-up).
// userData: { air, prop, disc, seat: [x, y, z] (a D = 0.45 stickman's root in `air` space, yaw = PI/2),
//             front: [x, y, z], dashAt, headAt (for a D = 0.45 pilot), dial (turn indicator on the rear dash), hood: { g, setXray(k) } | null, update(t) }
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, metal } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, rivets } from '@kit/toy/parts.js';
import { propDisc } from '@kit/toy/fx.js';
import { xrayMat } from '@kit/toy/labels.js';
import * as F from '@kit/toy/furniture.js';
import { turnDial, TAU } from './props.js';

export const OD = '#566a3a', YELLOW = '#f2b632';
export const PARK_PITCH = 0.226, PARK_Y = 1.2;

// fuselage sections: [x, width, height, centre y]
const SECT = [[2.95, 0.74, 0.8, -0.02], [2.4, 0.84, 0.98, -0.02], [1.6, 0.88, 1.05, 0], [0.4, 0.88, 1.05, 0], [-0.6, 0.84, 1.0, 0.02], [-1.6, 0.7, 0.82, 0.09], [-2.7, 0.5, 0.58, 0.18], [-3.7, 0.3, 0.36, 0.26], [-4.55, 0.06, 0.12, 0.32]];
const ss = (v, n) => Math.sign(v) * Math.pow(Math.abs(v), n);
// a lofted tube through sections, superelliptic cross-section; uv: u along x (0 nose .. 1 tail), v round
function loft(sections, N = 36, n = 0.45, scale = 1) {
  const pos = [], uv = [], idx = [];
  sections.forEach(([x, w, h, yc], i) => {
    for (let k = 0; k <= N; k++) {
      const a = (k / N) * TAU, cz = ss(Math.cos(a), n), sy = ss(Math.sin(a), n);
      pos.push(x, yc + (sy * h * scale) / 2, (cz * w * scale) / 2);
      uv.push(i / (sections.length - 1), k / N);
    }
  });
  for (let i = 0; i < sections.length - 1; i++) for (let k = 0; k < N; k++) {
    const a = i * (N + 1) + k, b = a + N + 1;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
// a wing panel: a box bent into an airfoil, tips rounded. Leading edge on +x, span along z, centred.
function wingGeo(chord, span, thick, tipR = 0.45) {
  const geo = new THREE.BoxGeometry(chord, thick, span, 14, 1, 60), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i);
    const z = p.getZ(i), dz = Math.abs(z) - (span / 2 - tipR);
    let c = 1;
    if (dz > 0) c = Math.sqrt(Math.max(0.04, 1 - (dz / tipR) ** 2));
    x *= c;
    const xc = 1 - (x / chord + 0.5); // 0 at the leading edge
    const yt = 5 * (0.2969 * Math.sqrt(Math.max(0, xc)) - 0.126 * xc - 0.3516 * xc * xc + 0.2843 * xc ** 3 - 0.1015 * xc ** 4); // NACA thickness, 1 at max ~0.6
    const camber = 0.35 * thick * Math.sin(Math.PI * Math.min(1, Math.max(0, xc)));
    y = Math.sign(y) * yt * thick * 0.5 * (c < 1 ? 0.6 + 0.4 * c : 1) + camber;
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}
const fabricCache = new Map();
function fabricTex(base, ribs, seed, { ailerons = false } = {}) {
  const k = base + ribs + seed + ailerons;
  if (!fabricCache.has(k)) fabricCache.set(k, canvasTex(512, 1024, (c, w, h) => {
    const col = new THREE.Color(base), hx = (d) => '#' + col.clone().offsetHSL(0, 0, d).getHexString();
    c.fillStyle = hx(0); c.fillRect(0, 0, w, h);
    const r = rng(seed);
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,240' : '60,40,20'},0.025)`; c.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 6); }
    for (let j = 0; j <= ribs; j++) { // rib tapes across the chord
      const y = (j / ribs) * h;
      c.fillStyle = hx(0.06); c.fillRect(0, y - 5, w, 10);
      c.fillStyle = hx(-0.05); c.fillRect(0, y + 5, w, 3);
    }
    c.fillStyle = hx(-0.07); c.fillRect(w * 0.72, 0, 6, h); // the rear spar line
    c.fillRect(w * 0.18, 0, 6, h); // the front spar line
    if (ailerons) { c.fillStyle = hx(-0.12); for (const [y0, y1] of [[0, 0.32], [0.68, 1]]) { c.fillRect(w * 0.8, y0 * h, 5, (y1 - y0) * h); c.fillRect(w * 0.8, (y0 ? y0 : y1) * h - 2, w * 0.2, 5); } }
  }));
  return fabricCache.get(k);
}
const starTex = () => canvasTex(256, 256, (c, w) => {
  const R = w / 2;
  c.fillStyle = '#26407e'; c.beginPath(); c.arc(R, R, R - 2, 0, TAU); c.fill();
  c.fillStyle = '#f4f1e8'; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? R * 0.38 : R * 0.96; c.lineTo(R + Math.cos(a) * rr, R + Math.sin(a) * rr); }
  c.closePath(); c.fill();
  c.fillStyle = '#c3292b'; c.beginPath(); c.arc(R, R, R * 0.3, 0, TAU); c.fill();
});
let STAR = null;
const rudderTex = () => canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = '#26407e'; c.fillRect(0, 0, w * 0.34, h); // a blue stripe at the hinge
  for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4f1e8' : '#c3292b'; c.fillRect(w * 0.34, (i / 13) * h, w, h / 13 + 1); }
});
let RUDDER = null;
function plateFromShape(pts, thick, mat) {
  const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.3, bevelSize: thick * 0.4, bevelSegments: 2, curveSegments: 12 });
  geo.translate(0, 0, -thick / 2);
  geo.computeBoundingBox();
  const b = geo.boundingBox, uv = geo.attributes.uv, p = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) - b.min.x) / (b.max.x - b.min.x), (p.getY(i) - b.min.y) / (b.max.y - b.min.y));
  return M(geo, mat);
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const wireMat = () => steel(0.25);
function wire(g, a, b, r = 0.007) { g.add(M(pipe([a, b], r, 5, 2), wireMat(), { cast: false })); }
function strut(g, a, b, w = 0.07, d = 0.028, mat) {
  const A = V(...a), B = V(...b), len = A.distanceTo(B);
  const m = M(rbox(w, len, d, d * 0.45), mat, { at: A.clone().add(B).multiplyScalar(0.5).toArray() });
  m.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize());
  g.add(m);
  return m;
}

export function makeBiplane({ hood = false, parked = true, detail = true, seed = 1, prop: propMode = parked ? 'still' : 'disc', frontCover = false } = {}) {
  const root = new THREE.Group(), air = new THREE.Group();
  root.add(air);
  if (parked) { air.rotation.z = PARK_PITCH; air.position.y = PARK_Y; }
  const odTex = canvasTex(1024, 256, (c, w, h) => {
    const col = new THREE.Color(OD), hx = (d) => '#' + col.clone().offsetHSL(0, 0, d).getHexString();
    c.fillStyle = hx(0); c.fillRect(0, 0, w, h);
    for (let k = 0; k < 16; k++) { c.fillStyle = hx(0.035); c.fillRect(0, (k / 16) * h, w, 3); } // stringers
    for (let i = 0; i < 9; i++) { c.fillStyle = hx(-0.04); c.fillRect((i / 9) * w + 40, 0, 4, h); } // formers
  });
  const fab = new THREE.MeshPhysicalMaterial({ map: odTex, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 1.2 });
  const yellow = (ribs, s, o) => new THREE.MeshPhysicalMaterial({ map: fabricTex(YELLOW, ribs, s, o), roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.1, envMapIntensity: 1.3 });
  const alu = metal('#c9ced2', 0.24), dark = matte('#1c1b20', 0.8), leather = paint('#6a3f24', { roughness: 0.5, clearcoat: 0.3 });
  const woodM = F.wood('#8a5a32', 51, 0.3, 0.8);

  // ---- fuselage ----
  const body = M(loft(SECT.slice(2)), fab);
  air.add(body);
  // the nose: aluminium cowl over the engine, slightly proud of the fabric
  air.add(M(loft(SECT.slice(0, 3), 36, 0.45, 1.01), alu));
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) air.add(M(rbox(0.2, 0.025, 0.02, 0.008), metal('#9aa0a6', 0.3), { at: [2.25 - i * 0.1, 0.18, s * 0.442], rot: [0, 0, 0.5] })); // louvres
  if (detail) { // a rivet line where the cowl meets the fabric
    const sp = [];
    for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU; sp.push({ p: V(1.6, Math.sin(a) * 0.53, Math.cos(a) * 0.445), n: V(0, Math.sin(a), Math.cos(a)).normalize() }); }
    air.add(rivets(sp, 0.012, steel(0.3)));
  }
  // radiator: honeycomb in a brass frame, a filler cap and a motometer on top
  const honey = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#26262c'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7d7f86'; c.lineWidth = 3;
    for (let y = 0; y < h; y += 12) for (let x = (y / 12) % 2 ? 6 : 0; x < w; x += 12) { c.beginPath(); c.arc(x, y, 5, 0, TAU); c.stroke(); }
  });
  const rad = M(new THREE.PlaneGeometry(0.62, 0.66), mapped(honey, 0.5, { metalness: 0.6 }), { at: [2.975, -0.02, 0], rot: [0, Math.PI / 2, 0], cast: false });
  air.add(rad);
  for (const [w, h, y, z] of [[0.05, 0.74, -0.02, 0.335], [0.05, 0.74, -0.02, -0.335], [0.05, 0.05, 0.345, 0], [0.05, 0.05, -0.385, 0]]) air.add(M(rbox(0.05, h, z ? 0.05 : 0.72, 0.015), brass(0.18), { at: [2.97, y, z] }));
  air.add(M(cyl(0.05, 0.06, 18), brass(0.16), { at: [2.75, 0.43, 0] }), M(cyl(0.03, 0.06, 14), glass('#e9f0f0', 0.5), { at: [2.75, 0.49, 0] }), M(cyl(0.032, 0.012, 14), brass(0.16), { at: [2.75, 0.525, 0] }));
  // exhaust stacks
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) air.add(M(pipe([[2.45 - i * 0.22, 0.1, s * 0.44], [2.4 - i * 0.22, -0.02, s * 0.53], [2.25 - i * 0.22, -0.2, s * 0.55]], 0.03, 8, 8), iron(0.5)));
  // propeller
  const prop = new THREE.Group();
  prop.position.set(3.05, -0.02, 0);
  air.add(prop);
  prop.add(M(lathe([[0.11, 0], [0.11, 0.06], [0.06, 0.13], [0, 0.15]], 20), brass(0.16), { rot: [0, 0, -Math.PI / 2], at: [0.02, 0, 0] }));
  const blades = [];
  for (const s of [-1, 1]) {
    blades.push(M(rbox(0.05, 1.2, 0.14, 0.02), woodM, { at: [0, s * 0.66, 0], rot: [s * 0.22, 0, 0] }));
    blades.push(M(rbox(0.055, 0.16, 0.145, 0.02), brass(0.2), { at: [0.001, s * 1.2, 0], rot: [s * 0.22, 0, 0] }));
  }
  blades.forEach((b) => prop.add(b));
  const disc = propDisc(1.32, '#2a2622', { tip: '#f2b24a', opacity: 0.5 });
  disc.g.position.copy(prop.position).add(V(0.06, 0, 0));
  air.add(disc.g);
  const spinning = propMode === 'disc';
  disc.g.visible = spinning;
  for (const b of blades) b.visible = !spinning;

  // ---- wings ----
  const UP = { x: 0.75, y: 1.28, span: 10.4, chord: 1.6 }, LO = { x: 0.35, y: -0.46, span: 9.6, chord: 1.5 };
  const upper = M(wingGeo(UP.chord, UP.span, 0.14), yellow(26, seed, { ailerons: true }), { at: [UP.x, UP.y, 0] });
  air.add(upper);
  for (const s of [-1, 1]) air.add(M(wingGeo(LO.chord, LO.span / 2 - 0.42, 0.13, 0.42), yellow(12, seed + s), { at: [LO.x, LO.y, s * (LO.span / 4 + 0.21)] }));
  // a fuel cap on the upper centre section, a cut-out over the rear cockpit
  air.add(M(cyl(0.05, 0.04, 14), brass(0.18), { at: [UP.x + 0.1, UP.y + 0.08, 0.35] }));
  air.add(M(new THREE.CircleGeometry(0.34, 24, 0, Math.PI), matte('#2a2420', 0.8), { at: [UP.x - UP.chord / 2 + 0.002, UP.y - 0.01, 0], rot: [-Math.PI / 2, 0, Math.PI / 2], cast: false }));
  // roundels
  STAR = STAR || starTex();
  const starMat = new THREE.MeshStandardMaterial({ map: STAR, roughness: 0.4, transparent: true, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const s of [-1, 1]) {
    air.add(M(new THREE.CircleGeometry(0.58, 32), starMat, { at: [UP.x - 0.05, UP.y + 0.08, s * 3.9], rot: [-Math.PI / 2, 0, Math.PI / 2], cast: false }));
    air.add(M(new THREE.CircleGeometry(0.55, 32), starMat, { at: [LO.x - 0.05, LO.y - 0.075, s * 3.6], rot: [Math.PI / 2, 0, -Math.PI / 2], cast: false }));
  }
  // struts: cabane and two bays of interplane struts each side
  const strutM = F.wood('#5c3d22', 53, 0.35, 0.6);
  for (const s of [-1, 1]) {
    for (const dx of [0.35, -0.3]) strut(air, [UP.x + dx - 0.05, 0.5, s * 0.36], [UP.x + dx, UP.y - 0.05, s * 0.52], 0.06, 0.03, steel(0.3));
    for (const zz of [2.25, 4.15]) for (const dx of [0.45, -0.4]) strut(air, [LO.x + dx, LO.y + 0.05, s * zz], [UP.x + dx, UP.y - 0.05, s * zz], 0.075, 0.03, strutM);
  }
  if (detail) {
    for (const s of [-1, 1]) {
      // flying wires (lower inner to upper outer) and landing wires (upper inner to lower outer) in each bay
      for (const [z0, z1] of [[0.55, 2.25], [2.25, 4.15]]) {
        const y0 = z0 < 1 ? LO.y + 0.02 : LO.y + 0.05;
        wire(air, [LO.x + 0.3, y0, s * z0], [UP.x + 0.3, UP.y - 0.05, s * z1]);
        wire(air, [LO.x - 0.3, y0, s * z0], [UP.x - 0.3, UP.y - 0.05, s * z1]);
        wire(air, [UP.x + 0.25, UP.y - 0.05, s * z0], [LO.x + 0.25, LO.y + 0.05, s * z1]);
      }
      // pitot tube on the outer front strut
      air.add(M(pipe([[UP.x + 0.48, 0.95, s * 4.15], [UP.x + 0.85, 0.95, s * 4.15]], 0.01, 6, 2), brass(0.2)));
    }
    // venturi on the fuselage side (it drives the turn indicator)
    air.add(M(lathe([[0.03, -0.12], [0.05, -0.09], [0.025, 0], [0.04, 0.1], [0.032, 0.14]], 14), brass(0.18), { at: [-0.25, 0.25, -0.5], rot: [0, 0, -Math.PI / 2] }));
    air.add(M(pipe([[-0.25, 0.25, -0.5], [-0.35, 0.3, -0.45]], 0.008, 5, 3), steel(0.3)));
    // a step plate
    air.add(M(rbox(0.16, 0.02, 0.1, 0.008), steel(0.3), { at: [-0.9, -0.25, 0.47] }));
  }

  // ---- landing gear ----
  const AX = { x: 1.3, y: -1.15, z: 0.82 };
  for (const s of [-1, 1]) {
    strut(air, [1.75, -0.48, s * 0.4], [AX.x, AX.y, s * AX.z], 0.06, 0.035, steel(0.3));
    strut(air, [0.85, -0.48, s * 0.4], [AX.x, AX.y, s * AX.z], 0.06, 0.035, steel(0.3));
    const wh = new THREE.Group();
    wh.position.set(AX.x, AX.y, s * 0.98);
    wh.add(M(new THREE.TorusGeometry(0.3, 0.075, 12, 32), matte('#1c1b20', 0.75)));
    wh.add(M(cyl(0.3, 0.06, 32), paint('#ece4d0', { roughness: 0.4 }), { rot: [Math.PI / 2, 0, 0] }));
    for (const z of [-0.035, 0.035]) wh.add(M(new THREE.TorusGeometry(0.17, 0.008, 6, 24), metal('#bdb6a6', 0.3), { at: [0, 0, z] }));
    wh.add(M(cyl(0.06, 0.12, 16), brass(0.18), { rot: [Math.PI / 2, 0, 0] }));
    air.add(wh);
  }
  air.add(M(cyl(0.025, AX.z * 2 + 0.3, 10), steel(0.3), { at: [AX.x, AX.y, 0], rot: [Math.PI / 2, 0, 0] })); // axle
  air.add(M(rbox(0.08, 0.05, AX.z * 2, 0.02), woodM, { at: [AX.x, AX.y + 0.08, 0] })); // spreader bar
  if (detail) { wire(air, [1.75, -0.5, 0.4], [AX.x, AX.y + 0.05, -AX.z]); wire(air, [1.75, -0.5, -0.4], [AX.x, AX.y + 0.05, AX.z]); }
  // tail skid
  air.add(M(pipe([[-3.8, 0.12, 0], [-4.0, -0.12, 0], [-4.1, -0.3, 0]], 0.03, 8, 8), woodM));
  air.add(M(rbox(0.16, 0.03, 0.06, 0.01), steel(0.3), { at: [-4.12, -0.31, 0] }));

  // ---- tail ----
  const tailYellow = new THREE.MeshPhysicalMaterial({ map: fabricTex(YELLOW, 8, seed + 5), roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.1 });
  const stab = plateFromShape([[0, 0], [-0.3, 1.55], [-0.9, 1.7], [-1.15, 1.5], [-1.15, -1.5], [-0.9, -1.7], [-0.3, -1.55]], 0.05, tailYellow);
  stab.rotation.x = Math.PI / 2;
  stab.position.set(-3.45, 0.33, 0);
  air.add(stab);
  const fin = plateFromShape([[0, 0], [-0.55, 0.62], [-0.8, 0.62], [-0.8, 0]], 0.05, tailYellow);
  fin.position.set(-3.75, 0.36, 0);
  air.add(fin);
  RUDDER = RUDDER || rudderTex();
  const rudder = plateFromShape([[0, -0.15], [0, 1.0], [-0.25, 1.08], [-0.55, 0.95], [-0.68, 0.5], [-0.6, -0.08], [-0.3, -0.2]], 0.045, new THREE.MeshPhysicalMaterial({ map: RUDDER, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.1 }));
  rudder.position.set(-4.55, 0.36, 0);
  air.add(rudder);
  if (detail) for (const s of [-1, 1]) wire(air, [-3.9, 0.95, 0], [-4.0, 0.36, s * 1.3], 0.005);
  air.add(M(rbox(0.05, 0.05, 0.05, 0.01), brass(0.2), { at: [-4.55, 0.36, 0.03] })); // rudder horn

  // ---- cockpits ----
  const COCK = [{ x: 0.35, z: 0 }, { x: -1.2, z: 0 }];
  const topAt = (x) => { // the top of the fuselage at x
    for (let i = 0; i < SECT.length - 1; i++) { const a = SECT[i], b = SECT[i + 1]; if (x <= a[0] && x >= b[0]) { const k = (a[0] - x) / (a[0] - b[0]); return a[3] + a[2] / 2 + (b[3] + b[2] / 2 - a[3] - a[2] / 2) * k; } }
    return 0.5;
  };
  for (const [i, c] of COCK.entries()) {
    const y = topAt(c.x);
    air.add(M(new THREE.CircleGeometry(1, 28), dark, { at: [c.x, y + 0.012, 0], rot: [-Math.PI / 2, 0, 0], scale: [0.4, 0.3, 1], cast: false }));
    air.add(M(new THREE.TorusGeometry(1, 0.08, 8, 32), leather, { at: [c.x, y + 0.02, 0], rot: [Math.PI / 2, 0, 0], scale: [0.42, 0.33, 0.45] }));
    // a little raised dash in front of each cockpit, and its windscreen
    const dx = c.x + 0.5;
    air.add(M(rbox(0.22, 0.16, 0.66, 0.05), fab, { at: [dx, y + 0.06, 0] }));
    air.add(M(new THREE.PlaneGeometry(0.42, 0.24), glass('#d8eef2', 0.32), { at: [dx + 0.04, y + 0.25, 0], rot: [0, Math.PI / 2, -0.5], cast: false, receive: false }));
    air.add(M(pipe([[dx - 0.02, y + 0.13, -0.21], [dx + 0.07, y + 0.36, -0.2], [dx + 0.07, y + 0.36, 0.2], [dx - 0.02, y + 0.13, 0.21]], 0.008, 5, 16), brass(0.2)));
    if (i === 0 && frontCover) air.add(M(new THREE.CircleGeometry(1, 28), leather, { at: [c.x, y + 0.04, 0], rot: [-Math.PI / 2, 0, 0], scale: [0.4, 0.3, 1] }));
  }
  // the rear dash face, toward the pilot: turn indicator in the middle, altimeter and compass either side
  const ry = topAt(COCK[1].x + 0.36);
  const dashY = new THREE.Group(), dash = new THREE.Group();
  dashY.position.set(COCK[1].x + 0.36, ry + 0.1, 0);
  dashY.rotation.y = -Math.PI / 2; // its +z faces -x (the pilot)
  dash.rotation.x = -0.75; // and tips back, so the pilot (and the camera above him) looks down onto it
  dashY.add(dash);
  air.add(dashY);
  dash.add(M(rbox(0.62, 0.16, 0.01, 0.01), matte('#2a2420', 0.6), { at: [0, 0, 0.005], cast: false }));
  const dial = turnDial({ r: 0.06, lit: true });
  dial.position.set(0, 0.0, 0.013);
  dash.add(dial);
  for (const [x, lab] of [[-0.19, 'ALT'], [0.19, 'OIL']]) { const d = turnDial({ r: 0.048, label: lab }); d.position.set(x, -0.005, 0.012); d.userData.setTurn(x > 0 ? 0.4 : -0.7); dash.add(d); }

  // ---- the hood over the rear cockpit ----
  let hoodApi = null;
  if (hood) {
    const hg = new THREE.Group();
    const y0 = topAt(COCK[1].x) - 0.03;
    hg.position.set(COCK[1].x + 0.05, y0, 0);
    air.add(hg);
    const canvasT = canvasTex(512, 256, (c, w, h) => {
      c.fillStyle = '#b8a57a'; c.fillRect(0, 0, w, h);
      const r = rng(31);
      for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '80,64,40' : '240,226,190'},0.05)`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); }
      c.strokeStyle = 'rgba(80,64,40,0.5)'; c.lineWidth = 4;
      for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo((i / 5) * w, 0); c.lineTo((i / 5) * w, h); c.stroke(); }
    });
    const hmat = new THREE.MeshStandardMaterial({ map: canvasT, roughness: 0.85, side: THREE.DoubleSide, transparent: true, opacity: 1 });
    const len = 1.25, R = 0.43;
    const shell = M(new THREE.CylinderGeometry(R, R, len, 28, 1, true, -Math.PI / 2, Math.PI), hmat, { rot: [0, 0, Math.PI / 2] }); // a half tube along x, open below
    shell.position.x = 0.05;
    hg.add(shell);
    const endS = new THREE.Shape(); endS.absarc(0, 0, R, 0, Math.PI, false); endS.closePath();
    const endM = M(new THREE.ShapeGeometry(endS, 16), hmat, { at: [0.05 + len / 2, 0, 0], rot: [0, Math.PI / 2, 0] });
    hg.add(endM);
    const endB = endM.clone(); endB.position.x = 0.05 - len / 2; hg.add(endB);
    const hoops = [];
    for (let i = 0; i < 4; i++) { const h = M(new THREE.TorusGeometry(R + 0.008, 0.012, 6, 24, Math.PI), steel(0.3), { at: [0.05 - len / 2 + 0.08 + (i * (len - 0.16)) / 3, 0, 0], rot: [0, Math.PI / 2, 0] }); hg.add(h); hoops.push(h); }
    for (const s of [-1, 1]) hg.add(M(rbox(len, 0.03, 0.04, 0.01), F.wood(F.OAK, 61), { at: [0.05, 0.01, s * (R - 0.01)] })); // rails
    const xm = xrayMat('#7fe0ff', { gain: 1.2, fill: 0.05 });
    xm.uniforms.uOpacity.value = 0;
    const twin = new THREE.Group();
    for (const o of [shell, endM, endB]) { const c = o.clone(); c.material = xm; c.castShadow = false; twin.add(c); }
    twin.visible = false;
    hg.add(twin);
    hoodApi = {
      g: hg,
      setXray(k) {
        hmat.opacity = 1 - 0.9 * k;
        hmat.depthWrite = k < 0.5;
        shell.castShadow = endM.castShadow = endB.castShadow = k < 0.5;
        xm.uniforms.uOpacity.value = k;
        twin.visible = k > 0.01;
      },
    };
  }

  root.userData = {
    air, prop, disc, dial, hood: hoodApi,
    seat: [COCK[1].x - 0.02, -0.18, 0], front: [COCK[0].x - 0.02, -0.18, 0], dashAt: [COCK[1].x + 0.36, ry + 0.1, 0], headAt: [COCK[1].x - 0.02, 0.82, 0],
    wingTip: [UP.x, UP.y, UP.span / 2],
    update(t) {
      if (spinning) disc.update(t);
    },
  };
  return root;
}
