// 016: the video's own props, in the Glossy Toy look. Every builder returns a group standing on y = 0.
//   makeDatsun()     the hero: Barbour's orange Datsun Z with NO PLATE plates (nose along +x, like makeCar)
//   plateTex(text)   a 1970s California plate: dark blue, gold letters, CALIFORNIA across the top
//   plateProp(text)  a loose plate to hold (inked)
//   mailbox()        a curbside mailbox on a post, its door and flag move (userData.door / flag)
//   envTex / heapTex the notices: one envelope, and a collage for the heap
//   palmTree, hedge, flowerBush, parkingMeter, streetLight, hydrant, ticketBook, pen, letter
// Held props get the ink line, like the people.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng } from '@kit/toy/parts.js';

export const FONT = (s) => `800 ${s}px Poppins, "Arial Black", sans-serif`;
export const HAND = (s) => `${s}px "Segoe Print", "Comic Sans MS", "Segoe Script", cursive`;
const memo = new Map();
const once = (k, f) => (memo.has(k) ? memo.get(k) : (memo.set(k, f()), memo.get(k)));

// ---- the plate ------------------------------------------------------------------------
// California 1970 to 1982: dark blue, gold-yellow characters, CALIFORNIA in small letters across the top.
export const plateTex = (text = 'NO PLATE', { sticker = true } = {}) => once('plate' + text + sticker, () => canvasTex(512, 256, (c, w, h) => {
  c.fillStyle = '#1b2a66'; c.fillRect(0, 0, w, h);
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,20,0.18)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#f0c232'; c.lineWidth = 9; c.beginPath(); c.roundRect(12, 12, w - 24, h - 24, 18); c.stroke();
  c.fillStyle = '#f0c232'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = FONT(34); c.fillText('CALIFORNIA', w / 2, 46);
  let s = 132;
  c.font = FONT(s);
  const tw = c.measureText(text).width;
  if (tw > w - 70) { s *= (w - 70) / tw; c.font = FONT(s); }
  c.fillText(text, w / 2, h / 2 + 26);
  // bolt holes
  c.fillStyle = '#0c1336';
  for (const x of [70, w - 70]) { c.beginPath(); c.arc(x, 44, 9, 0, 6.283); c.fill(); }
  if (sticker) { c.fillStyle = '#e2622c'; c.fillRect(w - 86, h - 64, 56, 38); c.fillStyle = '#1b2a66'; c.font = FONT(26); c.fillText('79', w - 58, h - 44); }
}));
const plateBack = () => once('plateBack', () => steel(0.4));
// a plate face as a thin raised slab (0.52 x 0.26 at scale 1), facing +z
export function plateSlab(text = 'NO PLATE', { w = 0.52, h = 0.26, sticker = true } = {}) {
  const g = new THREE.Group();
  g.add(M(rbox(w, h, 0.014, 0.02, 2), plateBack(), { at: [0, 0, -0.007] }));
  g.add(M(new THREE.PlaneGeometry(w - 0.01, h - 0.01), new THREE.MeshPhysicalMaterial({ map: plateTex(text, { sticker }), roughness: 0.32, metalness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.1 }), { at: [0, 0, 0.0015], cast: false }));
  return g;
}
// a loose plate to hold: inked, face toward +z, held at its bottom edge
export function plateProp(text = 'NO PLATE') {
  const g = new THREE.Group();
  const b = ink(M(rbox(0.52, 0.26, 0.016, 0.02, 2), plateBack(), { at: [0, 0, -0.008] }), 0.008);
  g.add(b);
  g.add(M(new THREE.PlaneGeometry(0.51, 0.25), new THREE.MeshPhysicalMaterial({ map: plateTex(text), roughness: 0.32, metalness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.1 }), { at: [0, 0, 0.0012], cast: false }));
  return g;
}

// ---- the Datsun ------------------------------------------------------------------------
// A chunky toy Datsun Z: long bonnet, fastback glass, round headlamps, chrome bumpers with rubber overriders, a black tail
// panel with red lamps, door mirrors, slotted wheels with chrome caps, bonnet vents, fuel cap, Z badges, aerial, wipers.
// 3.95 m long, 1.48 m to the roof (tall enough for a seated stickman's big head).
const DL = 3.95, DW = 1.74, WR = 0.33, WXF = 1.25, WXR = -1.15;
const dgeo = {};
const D1 = (k, f) => dgeo[k] || (dgeo[k] = f());
function bodyShape() {
  const s = new THREE.Shape();
  s.moveTo(-1.93, 0.3);
  s.lineTo(WXR - 0.44, 0.3);
  s.absarc(WXR, 0.3, 0.44, Math.PI, 0, true);
  s.lineTo(WXF - 0.44, 0.3);
  s.absarc(WXF, 0.3, 0.44, Math.PI, 0, true);
  s.lineTo(1.93, 0.3);
  s.lineTo(1.99, 0.44);
  s.lineTo(1.98, 0.62);
  s.quadraticCurveTo(1.93, 0.74, 1.7, 0.76);
  s.quadraticCurveTo(0.95, 0.83, 0.36, 0.87);
  s.lineTo(-1.72, 0.88);
  s.quadraticCurveTo(-1.97, 0.87, -1.97, 0.68);
  s.lineTo(-1.96, 0.42);
  s.closePath();
  return s;
}
function bar(a, b, r, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = M(D1('bar', () => new THREE.CylinderGeometry(1, 1, 1, 10)), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.scale.set(r, d.length(), r);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
const badgeTex = () => once('zbadge', () => canvasTex(128, 128, (c, w, h) => {
  c.fillStyle = '#c9cdd2'; c.beginPath(); c.arc(64, 64, 60, 0, 6.283); c.fill();
  c.fillStyle = '#1c1a20'; c.beginPath(); c.arc(64, 64, 50, 0, 6.283); c.fill();
  c.fillStyle = '#f2f2f2'; c.font = FONT(78); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Z', 64, 70);
}));
const nameTex = () => once('dname', () => canvasTex(512, 96, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  c.fillStyle = '#e6e9ec'; c.font = FONT(70); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DATSUN', w / 2, h / 2 + 4);
}));
export function makeDatsun({ color = '#e2622c', plate = 'NO PLATE', detail = true, plates = true } = {}) {
  const g = new THREE.Group();
  const body = paint(color), chrome = steel(0.14), dark = matte('#17161c', 0.6), tyre = matte('#1d1c22', 0.85);
  const BEV = 0.06, W = DW;
  // lower body: the side profile extruded across, with rounded edges that catch the sky
  g.add(M(D1('body', () => {
    const geo = new THREE.ExtrudeGeometry(bodyShape(), { depth: W - 2 * BEV, bevelEnabled: true, bevelThickness: BEV, bevelSize: 0.045, bevelSegments: 4, curveSegments: 20 });
    geo.translate(0, 0, -(W - 2 * BEV) / 2);
    return geo;
  }), body));
  // the floor pan, dark, so nothing shows through under the doors
  g.add(M(D1('pan', () => rbox(3.5, 0.08, W - 0.22, 0.03)), dark, { at: [0.05, 0.3, 0], cast: false }));
  // glass greenhouse: windscreen, side glass and the fastback hatch in one piece
  const WC = W - 0.36;
  g.add(M(D1('cabin', () => {
    const s = new THREE.Shape();
    s.moveTo(0.38, 0.86); s.lineTo(-0.18, 1.44); s.lineTo(-0.82, 1.46); s.quadraticCurveTo(-1.3, 1.26, -1.84, 0.9); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: WC, bevelEnabled: false, curveSegments: 10 });
    geo.translate(0, 0, -WC / 2);
    return geo;
  }), glass('#a9cfe0', 0.3), { cast: false }));
  // roof panel and the C-pillar sails in body colour, with a Z badge on each
  g.add(M(D1('roof', () => rbox(0.74, 0.06, WC + 0.05, 0.03)), body, { at: [-0.5, 1.46, 0], rot: [0, 0, -0.02] }));
  const sail = D1('sail', () => {
    const s = new THREE.Shape();
    s.moveTo(-0.84, 1.45); s.quadraticCurveTo(-1.3, 1.25, -1.82, 0.9); s.lineTo(-1.3, 0.9); s.quadraticCurveTo(-0.9, 1.1, -0.84, 1.18); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
  });
  for (const z of [-1, 1]) {
    const m = M(sail, body);
    m.position.z = z > 0 ? WC / 2 - 0.01 : -WC / 2 - 0.025;
    g.add(m);
    g.add(M(D1('badge', () => new THREE.CircleGeometry(0.055, 24)), new THREE.MeshStandardMaterial({ map: badgeTex(), roughness: 0.3, metalness: 0.4 }), { at: [-1.16, 1.06, z * (WC / 2 + 0.03)], rot: [0, z > 0 ? 0 : Math.PI, 0], cast: false }));
    // A-pillars and the chrome window frame
    const zc = z * (WC / 2 + 0.005);
    g.add(bar([0.38, 0.87, zc], [-0.18, 1.44, zc], 0.035, body));
    g.add(bar([-0.18, 1.445, zc], [-0.84, 1.46, zc], 0.016, chrome));
    g.add(bar([-0.84, 1.45, zc], [-0.86, 0.92, zc], 0.016, chrome));
    g.add(bar([0.38, 0.9, zc], [-0.86, 0.92, zc], 0.014, chrome));
  }
  g.add(bar([-0.18, 1.44, -WC / 2], [-0.18, 1.44, WC / 2], 0.035, body));
  // wheels: tyre, slotted silver wheel, chrome cap and nuts
  const wheels = [];
  for (const x of [WXR, WXF]) for (const z of [-1, 1]) {
    const w = new THREE.Group();
    w.position.set(x, WR, z * (W / 2 - 0.1));
    w.add(M(D1('tyre', () => { const c = cyl(WR, 0.26, 28); c.rotateX(Math.PI / 2); return c; }), tyre));
    if (detail) {
      const face = new THREE.Group();
      face.position.z = z * 0.131;
      face.rotation.y = z > 0 ? 0 : Math.PI;
      face.add(M(D1('rim', () => new THREE.CircleGeometry(0.235, 28)), steel(0.3), { cast: false }));
      for (let i = 0; i < 6; i++) face.add(M(D1('slot', () => rbox(0.05, 0.11, 0.01, 0.02, 2)), dark, { at: [Math.cos(i * 1.047) * 0.15, Math.sin(i * 1.047) * 0.15, 0.003], rot: [0, 0, i * 1.047 + Math.PI / 2], cast: false }));
      face.add(M(D1('cap', () => new THREE.SphereGeometry(0.075, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2)), chrome, { cast: false }));
      for (let i = 0; i < 4; i++) face.add(M(D1('nut', () => cyl(0.015, 0.02, 6).rotateX(Math.PI / 2)), dark, { at: [Math.cos(i * 1.571 + 0.78) * 0.1, Math.sin(i * 1.571 + 0.78) * 0.1, 0.01], cast: false }));
      w.add(face);
    }
    g.add(w);
    wheels.push(w);
  }
  // front: round headlamps in chrome rings, intake with slats, bumper with rubber overriders, indicators
  const lampFace = paint('#f6f2e2', { roughness: 0.08 });
  for (const z of [-0.6, 0.6]) {
    g.add(M(D1('hring', () => new THREE.TorusGeometry(0.115, 0.022, 10, 28).rotateY(Math.PI / 2)), chrome, { at: [2.0, 0.64, z], cast: false }));
    g.add(M(D1('hlamp', () => new THREE.SphereGeometry(0.11, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-Math.PI / 2).scale(0.45, 1, 1)), lampFace, { at: [1.99, 0.64, z], cast: false }));
    g.add(M(D1('ind', () => rbox(0.04, 0.06, 0.16, 0.015)), paint('#f0a020', { roughness: 0.2 }), { at: [2.02, 0.47, z * 1.05], cast: false }));
    g.add(M(D1('mark', () => rbox(0.12, 0.05, 0.01, 0.01)), paint('#f0a020', { roughness: 0.2 }), { at: [1.72, 0.6, Math.sign(z) * (W / 2 + 0.002)], cast: false }));
    g.add(M(D1('markR', () => rbox(0.12, 0.05, 0.01, 0.01)), paint('#b8241e', { roughness: 0.2 }), { at: [-1.8, 0.62, Math.sign(z) * (W / 2 + 0.002)], cast: false }));
  }
  g.add(M(D1('intake', () => rbox(0.04, 0.12, 0.82, 0.02)), dark, { at: [2.02, 0.54, 0], cast: false }));
  for (let i = 0; i < 3; i++) g.add(M(D1('slat', () => rbox(0.025, 0.018, 0.84, 0.008)), chrome, { at: [2.04, 0.5 + i * 0.04, 0], cast: false }));
  for (const s of [-1, 1]) {
    g.add(M(D1('bumper', () => rbox(0.12, 0.09, W + 0.02, 0.04)), chrome, { at: [s * 2.05, s > 0 ? 0.43 : 0.33, 0] }));
    for (const z of [-0.36, 0.36]) g.add(M(D1('over', () => rbox(0.13, 0.15, 0.08, 0.03)), dark, { at: [s * 2.08, s > 0 ? 0.42 : 0.32, z] }));
  }
  // rear: black tail panel with red lamps and amber indicators, DATSUN letters, plate lamp, exhaust
  g.add(M(D1('tailp', () => rbox(0.03, 0.15, 1.5, 0.02)), dark, { at: [-2.015, 0.63, 0], cast: false }));
  for (const z of [-1, 1]) {
    g.add(M(D1('tail', () => rbox(0.03, 0.11, 0.36, 0.02)), paint('#b8241e', { roughness: 0.15 }), { at: [-2.03, 0.63, z * 0.5], cast: false }));
    g.add(M(D1('tailA', () => rbox(0.03, 0.11, 0.12, 0.02)), paint('#f0a020', { roughness: 0.15 }), { at: [-2.03, 0.63, z * 0.25], cast: false }));
  }
  g.add(M(D1('dname', () => new THREE.PlaneGeometry(0.34, 0.064).rotateY(-Math.PI / 2)), new THREE.MeshStandardMaterial({ map: nameTex(), transparent: true, roughness: 0.3, metalness: 0.5 }), { at: [-2.033, 0.63, 0], cast: false }));
  g.add(M(D1('exh', () => cyl(0.045, 0.26, 12).rotateZ(Math.PI / 2)), chrome, { at: [-1.98, 0.22, -0.48], cast: false }));
  // plates: front on the valance under the bumper, rear in the tail panel under a chrome lamp hood
  const plateM = [];
  if (plates) {
    const fp = plateSlab(plate, { w: 0.44, h: 0.22 });
    fp.position.set(2.09, 0.29, 0); fp.rotation.y = Math.PI / 2;
    const rp = plateSlab(plate, { w: 0.44, h: 0.22 });
    rp.position.set(-2.035, 0.45, 0); rp.rotation.y = -Math.PI / 2;
    g.add(fp, rp);
    plateM.push(fp, rp);
    g.add(M(D1('plight', () => rbox(0.05, 0.03, 0.2, 0.01)), chrome, { at: [-2.04, 0.575, 0], cast: false }));
  } else {
    // empty plate brackets
    for (const [x, y, r] of [[2.07, 0.29, Math.PI / 2], [-2.025, 0.45, -Math.PI / 2]]) g.add(M(D1('brk', () => rbox(0.44, 0.22, 0.01, 0.01)), dark, { at: [x, y, 0], rot: [0, r, 0], cast: false }));
  }
  if (detail) {
    // door seams, handles, mirrors, fuel cap, bonnet bulge and vents, wipers, aerial
    for (const z of [-1, 1]) {
      const zz = z * (W / 2 + 0.002);
      for (const x of [0.3, -0.86]) g.add(M(D1('seam', () => rbox(0.016, 0.5, 0.01, 0.004)), dark, { at: [x, 0.6, zz], cast: false }));
      g.add(M(D1('sill', () => rbox(1.16, 0.016, 0.01, 0.004)), dark, { at: [-0.28, 0.36, zz], cast: false }));
      g.add(M(D1('handle', () => rbox(0.16, 0.035, 0.03, 0.012)), chrome, { at: [-0.66, 0.79, z * (W / 2 + 0.012)], cast: false }));
      g.add(bar([0.24, 0.9, z * (W / 2 - 0.02)], [0.24, 1.0, z * (W / 2 + 0.06)], 0.014, chrome));
      g.add(M(D1('mirror', () => new THREE.SphereGeometry(0.07, 14, 10).scale(1.5, 0.85, 0.85)), chrome, { at: [0.22, 1.03, z * (W / 2 + 0.08)] }));
    }
    g.add(M(D1('fuel', () => cyl(0.06, 0.02, 18).rotateX(Math.PI / 2)), chrome, { at: [-1.42, 0.76, W / 2 + 0.006], cast: false }));
    g.add(M(D1('bulge', () => rbox(1.2, 0.05, 0.5, 0.025)), body, { at: [1.05, 0.865, 0], rot: [0, 0, -0.07] }));
    for (const z of [-1, 1]) {
      g.add(M(D1('vent', () => rbox(0.26, 0.03, 0.2, 0.01)), dark, { at: [0.66, 0.885, z * 0.52], rot: [0, 0, -0.06], cast: false }));
      for (let i = 0; i < 4; i++) g.add(M(D1('vslat', () => rbox(0.018, 0.012, 0.2, 0.004)), chrome, { at: [0.57 + i * 0.06, 0.9, z * 0.52], cast: false }));
      g.add(bar([0.43, 0.9, z * 0.05], [0.33, 0.92, z * 0.62], 0.012, dark));
    }
    g.add(bar([-1.55, 0.84, 0.78], [-1.62, 1.74, 0.8], 0.007, chrome));
    // inside: two bucket seats, a dash and a steering wheel (left-hand drive, -z side)
    for (const z of [-0.38, 0.38]) {
      g.add(M(D1('seatB', () => rbox(0.14, 0.66, 0.48, 0.07)), matte('#2e2622', 0.8), { at: [-0.84, 0.82, z], rot: [0, 0, 0.18], cast: false }));
      g.add(M(D1('seatS', () => rbox(0.5, 0.12, 0.48, 0.05)), matte('#2e2622', 0.8), { at: [-0.55, 0.44, z], cast: false }));
    }
    g.add(M(D1('dash', () => rbox(0.3, 0.16, WC - 0.04, 0.04)), matte('#24201e', 0.7), { at: [0.24, 0.9, 0], cast: false }));
    g.add(M(D1('wheel', () => new THREE.TorusGeometry(0.17, 0.022, 8, 22).rotateY(Math.PI / 2)), dark, { at: [0.02, 1.0, -0.38], rot: [0, 0, 0.45], cast: false }));
  }
  g.userData.wheels = wheels;
  g.userData.plates = plateM;
  g.userData.size = { L: DL, W: DW, H: 1.48 };
  g.userData.seat = [-0.55, 0.42, -0.38];
  g.userData.bonnet = [1.3, 0.86, 0]; // the top of the bonnet, where a fist lands
  g.userData.roll = (dist) => { for (const w of wheels) w.rotation.z = -dist / WR; };
  return g;
}

// ---- the mailbox -----------------------------------------------------------------------
// A curbside mailbox on a wooden post: a tunnel box with a drop-down door (front toward +x), a red flag, the name on it.
const nameSide = (name) => once('mbname' + name, () => canvasTex(512, 128, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  c.fillStyle = '#1c1a20'; c.font = FONT(64); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, w / 2, h / 2 + 4);
}, {}));
export function mailbox({ name = 'BARBOUR', color = '#2f6fb0' } = {}) {
  const g = new THREE.Group();
  const wood = matte('#7a5838', 0.85), body = paint(color), H = 1.0, L = 0.62, Wd = 0.26, R = Wd / 2;
  g.add(M(rbox(0.12, H, 0.12, 0.02), wood, { at: [0, H / 2, 0] }));
  g.add(M(rbox(0.5, 0.06, 0.18, 0.015), wood, { at: [0.02, H - 0.02, 0] }));
  g.add(M(rbox(0.06, 0.32, 0.06, 0.01), wood, { at: [-0.16, H - 0.18, 0], rot: [0, 0, -0.7] }));
  const box = new THREE.Group();
  box.position.set(0.04, H + 0.01, 0);
  g.add(box);
  // tunnel: a box base and a half-cylinder top along x
  box.add(M(rbox(L, 0.16, Wd, 0.02), body, { at: [0, 0.08, 0] }));
  box.add(M(new THREE.CylinderGeometry(R, R, L, 28, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), body, { at: [0, 0.16, 0] }));
  box.add(M(new THREE.TorusGeometry(R, 0.012, 6, 28, Math.PI).rotateY(Math.PI / 2), steel(0.3), { at: [-L / 2, 0.16, 0], rot: [0, 0, 0] }));
  box.add(M(new THREE.CircleGeometry(R, 24, 0, Math.PI).rotateY(-Math.PI / 2), body, { at: [-L / 2 - 0.001, 0.16, 0] }));
  box.add(M(new THREE.PlaneGeometry(Wd, 0.16).rotateY(-Math.PI / 2), body, { at: [-L / 2 - 0.001, 0.08, 0] }));
  // the dark mouth, seen when the door is open
  box.add(M(new THREE.CircleGeometry(R * 0.92, 20, 0, Math.PI).rotateY(Math.PI / 2), matte('#141218', 0.9), { at: [L / 2 - 0.02, 0.16, 0], cast: false }));
  box.add(M(new THREE.PlaneGeometry(Wd * 0.92, 0.15).rotateY(Math.PI / 2), matte('#141218', 0.9), { at: [L / 2 - 0.02, 0.085, 0], cast: false }));
  // the door: hinged at its bottom edge, swings down toward +x
  const door = new THREE.Group();
  door.position.set(L / 2 + 0.01, 0.0, 0);
  box.add(door);
  const dShape = new THREE.Shape();
  dShape.moveTo(-R, 0); dShape.lineTo(-R, 0.16); dShape.absarc(0, 0.16, R, Math.PI, 0, true); dShape.lineTo(R, 0); dShape.closePath();
  door.add(M(new THREE.ExtrudeGeometry(dShape, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }).rotateY(Math.PI / 2), body, { at: [0, 0, 0] }));
  door.add(M(rbox(0.04, 0.03, 0.08, 0.01), steel(0.2), { at: [0.03, 0.2, 0] }));
  // the flag on the side (+z), pivots at its foot
  const flag = new THREE.Group();
  flag.position.set(0.12, 0.12, R + 0.02);
  box.add(flag);
  flag.add(M(rbox(0.3, 0.025, 0.012, 0.006), paint('#d2322a'), { at: [-0.14, 0, 0] }));
  flag.add(M(rbox(0.1, 0.09, 0.014, 0.01), paint('#d2322a'), { at: [-0.27, 0.04, 0] }));
  flag.add(M(cyl(0.02, 0.03, 10).rotateX(Math.PI / 2), steel(0.3)));
  // the name on both sides
  for (const z of [-1, 1]) box.add(M(new THREE.PlaneGeometry(0.42, 0.105), new THREE.MeshStandardMaterial({ map: nameSide(name), transparent: true, roughness: 0.4 }), { at: [-0.02, 0.1, z * (R + 0.003)], rot: [0, z > 0 ? 0 : Math.PI, 0], cast: false }));
  g.userData.door = door; // rotation.z: 0 shut, about -1.6 open
  g.userData.flag = flag; // rotation.z: 0 down, about -1.45 up (flag points up)
  g.userData.mouth = [0.04 + L / 2, H + 0.12, 0]; // where letters go in, in the mailbox's own space
  return g;
}

// ---- the notices ----------------------------------------------------------------------------
export const envTex = () => once('env', () => canvasTex(256, 128, (c, w, h) => {
  c.fillStyle = '#f6f1e4'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#d23b32'; c.fillRect(0, 0, w, 20);
  c.fillStyle = '#d23b32'; c.font = FONT(24); c.textBaseline = 'middle'; c.fillText('PAST DUE', 16, 42);
  c.fillStyle = '#e4dcc8'; c.fillRect(30, 62, 126, 40);
  c.fillStyle = '#3b3542'; for (let i = 0; i < 3; i++) c.fillRect(38, 68 + i * 11, 80 + (i % 2) * 24, 5);
  c.strokeStyle = '#2f6fb0'; c.lineWidth = 4; c.strokeRect(w - 54, 32, 38, 44);
  c.fillStyle = '#2f6fb0'; c.fillRect(w - 48, 38, 26, 32);
}));
const envGeo = new THREE.BoxGeometry(0.26, 0.006, 0.13);
export const ENV_COLORS = ['#ffffff', '#fbf2dc', '#f4dcd6', '#dfe8f2', '#ffffff', '#f6ecc8'];
export function envMat() {
  return once('envMat', () => new THREE.MeshStandardMaterial({ map: envTex(), roughness: 0.75 }));
}
// N envelopes in one draw call; set(i, pos, rot) places one, hide(i) parks it
export function envelopes(n, { seed = 1 } = {}) {
  const im = new THREE.InstancedMesh(envGeo, envMat(), n);
  const col = new THREE.Color(), r = rng(seed);
  for (let i = 0; i < n; i++) im.setColorAt(i, col.set(ENV_COLORS[Math.floor(r() * ENV_COLORS.length)]));
  im.castShadow = true; im.receiveShadow = true;
  im.frustumCulled = false;
  const d = new THREE.Object3D(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  return {
    im,
    set(i, x, y, z, rx, ry, rz, s = 1) { d.position.set(x, y, z); d.rotation.set(rx, ry, rz); d.scale.setScalar(s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); },
    hide(i) { im.setMatrixAt(i, zero); },
    done() { im.instanceMatrix.needsUpdate = true; },
  };
}
// a held envelope or letter (inked)
export function envelopeProp() {
  return ink(M(new THREE.BoxGeometry(0.26, 0.006, 0.13).rotateX(Math.PI / 2), [matte('#f6f1e4', 0.8), matte('#f6f1e4', 0.8), matte('#f6f1e4', 0.8), matte('#f6f1e4', 0.8), mapped(envTex(), 0.75), matte('#efe8d6', 0.8)]), 0.006);
}
// the collage on the heap's skin: hundreds of notices
export const heapTex = () => once('heap', () => {
  const r = rng(77);
  return canvasTex(1024, 1024, (c, w, h) => {
    c.fillStyle = '#e9e1cd'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) {
      c.save();
      c.translate(r() * w, r() * h);
      c.rotate(r() * 6.283);
      const ew = 70 + r() * 40, eh = ew * 0.5;
      c.fillStyle = ENV_COLORS[Math.floor(r() * ENV_COLORS.length)];
      c.fillRect(-ew / 2, -eh / 2, ew, eh);
      c.strokeStyle = 'rgba(80,60,50,0.35)'; c.lineWidth = 1.5; c.strokeRect(-ew / 2, -eh / 2, ew, eh);
      if (r() < 0.6) { c.fillStyle = '#d23b32'; c.fillRect(-ew / 2, -eh / 2, ew, eh * 0.18); }
      if (r() < 0.5) { c.fillStyle = '#2f6fb0'; c.fillRect(ew / 2 - 14, -eh / 2 + 6, 9, 11); }
      c.restore();
    }
  }, { repeat: [3, 2] });
});

// ---- Los Angeles dressing --------------------------------------------------------------------
// A fan palm: a ringed trunk that leans and curves, a crown of drooping fronds, a skirt of dead fronds.
const frondTex = () => once('frond', () => canvasTex(64, 512, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  c.strokeStyle = '#ffffff'; c.lineCap = 'round';
  c.lineWidth = 5; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
  c.lineWidth = 4;
  for (let y = 12; y < h - 8; y += 10) {
    const k = Math.sin((y / h) * Math.PI) * 0.9 + 0.1;
    c.beginPath(); c.moveTo(w / 2, y); c.lineTo(w / 2 - 30 * k, y + 22); c.moveTo(w / 2, y); c.lineTo(w / 2 + 30 * k, y + 22); c.stroke();
  }
}, { srgb: false }));
export function palmTree(h = 9, seed = 1, { lean = 0.08 } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const bark = matte('#8a7058', 0.95), ring = matte('#6b5442', 0.95);
  const top = new THREE.Vector3(Math.sin(seed) * lean * h, h, Math.cos(seed * 1.3) * lean * h);
  const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(top.x * 0.2, h * 0.4, top.z * 0.2), new THREE.Vector3(top.x * 0.65, h * 0.78, top.z * 0.65), top];
  const curve = new THREE.CatmullRomCurve3(pts);
  g.add(M(new THREE.TubeGeometry(curve, 24, 0.2, 10, false), bark));
  for (let i = 1; i < 16; i++) { const p = curve.getPoint(i / 16); g.add(M(new THREE.TorusGeometry(0.205 - i * 0.002, 0.03, 6, 14).rotateX(Math.PI / 2), ring, { at: [p.x, p.y, p.z], cast: false })); }
  // dead skirt
  g.add(M(new THREE.CylinderGeometry(0.42, 0.25, 0.9, 12, 1, true), matte('#9a7a52', 1, { side: THREE.DoubleSide }), { at: [top.x, h - 0.35, top.z] }));
  const fm = new THREE.MeshStandardMaterial({ color: '#4f7f3a', alphaMap: frondTex(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 });
  const fm2 = new THREE.MeshStandardMaterial({ color: '#6b9445', alphaMap: frondTex(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 });
  const frond = once('frondGeo', () => {
    const geo = new THREE.PlaneGeometry(0.7, 2.8, 1, 10);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 1.4; const u = y / 2.8; p.setXYZ(i, p.getX(i) * (0.6 + 0.4 * Math.sin(u * Math.PI)), 0.45 * y - 1.1 * u * u * 2.8, -y); }
    geo.rotateX(0);
    geo.computeVertexNormals();
    return geo;
  });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + r() * 0.3;
    const f = M(frond, i % 2 ? fm : fm2, { at: [top.x, h + 0.05, top.z] });
    f.rotation.set(0, a, 0);
    f.rotateX(-0.15 + r() * 0.35);
    g.add(f);
  }
  return g;
}
// A clipped hedge, a run of low lumpy boxes.
export function hedge(len = 4, h = 0.9, seed = 1, color = '#4f7a3c') {
  const r = rng(seed), g = new THREE.Group();
  const n = Math.max(2, Math.round(len / 0.7));
  for (let i = 0; i < n; i++) g.add(M(new THREE.IcosahedronGeometry(0.5, 1), new THREE.MeshStandardMaterial({ color: i % 2 ? color : '#5f8a44', roughness: 1, flatShading: true }), { at: [(i + 0.5) * (len / n) - len / 2, h * 0.5, (r() - 0.5) * 0.1], scale: [len / n * 0.85, h * 0.62, 0.55] }));
  return g;
}
// A flowering bush (bougainvillea pink, or hibiscus red).
export function flowerBush(s = 1, seed = 1, bloom = '#d8378a') {
  const r = rng(seed), g = new THREE.Group();
  for (let i = 0; i < 6; i++) g.add(M(new THREE.IcosahedronGeometry(0.35 * s, 1), new THREE.MeshStandardMaterial({ color: i % 2 ? '#4f7a3c' : '#3f6a34', roughness: 1, flatShading: true }), { at: [(r() - 0.5) * 0.7 * s, (0.3 + r() * 0.4) * s, (r() - 0.5) * 0.6 * s] }));
  const fl = new THREE.IcosahedronGeometry(0.07 * s, 0), fmat = new THREE.MeshStandardMaterial({ color: bloom, roughness: 0.6, flatShading: true });
  for (let i = 0; i < 40; i++) { const a = r() * 6.283, e = r() * 1.2; g.add(M(fl, fmat, { at: [Math.cos(a) * 0.45 * s * Math.cos(e), (0.35 + Math.sin(e) * 0.45) * s, Math.sin(a) * 0.42 * s * Math.cos(e)], cast: false })); }
  return g;
}
// A parking meter on a pole, with a red EXPIRED flag that shows when `expired`.
export function parkingMeter({ expired = false } = {}) {
  const g = new THREE.Group();
  g.add(M(cyl(0.035, 1.05, 10), paint('#5a6066', { roughness: 0.4 }), { at: [0, 0.52, 0] }));
  const head = new THREE.Group();
  head.position.y = 1.08;
  g.add(head);
  head.add(M(rbox(0.2, 0.3, 0.16, 0.05), paint('#8a9298', { roughness: 0.3 }), { at: [0, 0.12, 0] }));
  head.add(M(new THREE.SphereGeometry(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 0.8), paint('#8a9298', { roughness: 0.3 }), { at: [0, 0.27, 0] }));
  head.add(M(new THREE.CircleGeometry(0.065, 20), glass('#e8f2f4', 0.7), { at: [0, 0.18, 0.082], cast: false }));
  head.add(M(new THREE.CircleGeometry(0.06, 20), paint('#f4efe2'), { at: [0, 0.18, 0.08], cast: false }));
  if (expired) head.add(M(rbox(0.08, 0.035, 0.01, 0.008), paint('#d2322a'), { at: [0, 0.2, 0.086], cast: false }));
  head.add(M(rbox(0.06, 0.02, 0.02, 0.005), iron(), { at: [0, 0.03, 0.08], cast: false }));
  head.add(M(cyl(0.025, 0.03, 10).rotateX(Math.PI / 2), brass(0.25), { at: [0.06, 0.04, 0.085], cast: false }));
  return g;
}
// A 1970s cobra-head street light.
export function streetLight(h = 7) {
  const g = new THREE.Group(), mat = paint('#9aa0a4', { roughness: 0.4 });
  g.add(M(cyl(0.1, h, 12, 0.07), mat, { at: [0, h / 2, 0] }));
  g.add(M(pipe([[0, h - 0.3, 0], [0.4, h + 0.1, 0], [1.6, h + 0.2, 0]], 0.05, 8, 16), mat));
  g.add(M(rbox(0.7, 0.16, 0.34, 0.08), mat, { at: [1.85, h + 0.16, 0] }));
  g.add(M(rbox(0.5, 0.04, 0.24, 0.03), glass('#f6f0d8', 0.8), { at: [1.85, h + 0.07, 0], cast: false }));
  return g;
}
export function hydrant(color = '#e2b23a') {
  const body = paint(color);
  const g = G(M(lathe([[0, 0], [0.16, 0], [0.16, 0.06], [0.12, 0.08], [0.12, 0.5], [0.15, 0.53], [0.15, 0.57], [0.1, 0.62], [0.06, 0.7], [0, 0.71]], 20), body));
  for (const s of [-1, 1]) g.add(M(cyl(0.05, 0.14, 12).rotateZ(Math.PI / 2), body, { at: [s * 0.15, 0.4, 0] }), M(cyl(0.055, 0.03, 6).rotateZ(Math.PI / 2), brass(0.3), { at: [s * 0.23, 0.4, 0] }));
  g.add(M(cyl(0.065, 0.12, 12).rotateX(Math.PI / 2), body, { at: [0, 0.38, 0.14] }));
  return g;
}

// ---- paper in the hand -------------------------------------------------------------------------
// The officer's ticket book: a stiff cover and a top ticket whose LICENSE NO. box can be filled in (userData.write(k)).
export function ticketBook() {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.2, 0.3, 0.02, 0.008), matte('#2c3550', 0.7)), 0.007));
  return g;
}
// A pen (inked), along +y.
export const pen = (color = '#1d2f6b') => G(ink(M(cyl(0.011, 0.15, 8), paint(color), { at: [0, 0.075, 0] }), 0.006), M(new THREE.ConeGeometry(0.011, 0.025, 8), brass(0.2), { at: [0, -0.012, 0], rot: [Math.PI, 0, 0] }));
// A cloth for polishing (inked).
export const rag = (color = '#f0b83a') => ink(M(new THREE.IcosahedronGeometry(0.06, 1).scale(1.3, 0.5, 1), matte(color, 0.9)), 0.006);
// A screwdriver (inked), along +y, tip at the top.
export const screwdriver = () => G(ink(M(cyl(0.022, 0.1, 10), paint('#d2322a'), { at: [0, 0.05, 0] }), 0.006), M(cyl(0.007, 0.12, 6), steel(0.25), { at: [0, 0.16, 0] }));
export { once };
