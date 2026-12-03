// 053 props: the dummy head and its groove board, the trench, no man's land, the German ruin with its loophole plate,
// the rifles, the caps, the wig shop's heads, the sniping-school targets. All geometry and canvas textures made here.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, glass, canvasTex, charMat, ink, INK } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, plankTex, pipe } from '@kit/toy/parts.js';

// ---------------------------------------------------------------------------------------------------------------
// people (1915)
const KHAKI = '#7a7448', KHAKI_D = '#5f5a38';
export const TOMMY = { costume: { kind: 'uniform', cloth: KHAKI, shirt: '#b9a77a', tie: '#6a5f3a' }, hat: 'peaked', hatOpt: { color: KHAKI, piping: KHAKI_D, band: KHAKI_D, badge: '#c9a24a' }, hair: 'short', hairColor: '#5a3a24', boots: '#3a2a1e' };
export const TOMMY2 = { costume: { kind: 'uniform', cloth: '#6f6a42', shirt: '#b9a77a', tie: '#6a5f3a' }, hat: 'peaked', hatOpt: { color: '#6f6a42', piping: KHAKI_D, band: KHAKI_D, badge: '#c9a24a' }, hair: 'short', hairColor: '#2e2018', moustache: { style: 'chevron', color: '#2e2018' }, boots: '#3a2a1e' };
export const TOMMY3 = { costume: { kind: 'uniform', cloth: '#827a4c', shirt: '#b9a77a', tie: '#6a5f3a' }, hat: 'peaked', hatOpt: { color: '#827a4c', piping: KHAKI_D, band: KHAKI_D, badge: '#c9a24a' }, hair: 'short', hairColor: '#8a5a30', boots: '#3a2a1e' };
// Hesketh-Prichard: an officer's khaki with a tan collar, his brown hair; the tweed suit in London
export const HP = { costume: { kind: 'uniform', cloth: '#8a7a4e', shirt: '#d8c79a', tie: '#5a4a2e' }, hat: 'peaked', hatOpt: { color: '#8a7a4e', piping: '#6a5a36', band: '#6a5a36', badge: '#d9b04a' }, hair: 'side', hairColor: '#6a4426', boots: '#4a2e1c' };
export const HP_LONDON = { costume: { kind: 'suit', jacket: '#7a6446', shirt: '#efe6d2', tie: '#2f5a3a', square: '#c9a24a' }, hat: 'flat', hatOpt: { color: '#7a6a4c' }, hair: 'side', hairColor: '#6a4426', shoes: '#3a2418' };
// the doubting officer: a staff officer's red cap band, a grey walrus moustache
export const OFFICER = { costume: { kind: 'uniform', cloth: '#6a6440', shirt: '#cdbf98', tie: '#4c4a2c' }, hat: 'peaked', hatOpt: { color: '#6a6440', piping: '#b5342c', band: '#b5342c', badge: '#e0b84a' }, hair: 'short', hairColor: '#cfc8bc', moustache: { style: 'walrus', color: '#d8d2c6' }, wrinkles: true, boots: '#2a1e18' };
export const WIGMAKER = { costume: { kind: 'waistcoat', vest: '#5a2a3a', shirt: '#f4efe2' }, hair: 'balding', hairColor: '#b8b0a4', glasses: true, wrinkles: true, shoes: '#2a2024' };

// ---------------------------------------------------------------------------------------------------------------
// textures
export function mudTex(seed = 1, base = '#6b5a46', repeat = [1, 1]) {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const x = r() * w, y = r() * h, s = 4 + r() * 26, k = r();
      c.fillStyle = k < 0.45 ? 'rgba(40,30,22,0.16)' : k < 0.8 ? 'rgba(150,130,100,0.13)' : 'rgba(90,96,70,0.14)';
      c.beginPath(); c.ellipse(x, y, s, s * (0.4 + r() * 0.5), r() * 3, 0, 6.283); c.fill();
    }
    c.strokeStyle = 'rgba(40,30,20,0.25)'; c.lineWidth = 2;
    for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 20, y + (r() - 0.5) * 20, x + 40 + r() * 40, y + (r() - 0.5) * 16); c.stroke(); }
  }, { repeat });
}
export function brickTex(base = '#a35a3c', seed = 1, rows = 10, { mortar = '#d8ccb8', soot = 0 } = {}) {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(seed), bh = h / rows, bw = bh * 2.1;
    c.fillStyle = mortar; c.fillRect(0, 0, w, h);
    const b = new THREE.Color(base);
    for (let y = 0; y < rows; y++) for (let x = -1; x < w / bw + 1; x++) {
      const off = (y % 2) * bw / 2, k = 0.85 + r() * 0.3;
      c.fillStyle = `rgb(${(b.r * 255 * k) | 0},${(b.g * 255 * k) | 0},${(b.b * 255 * k) | 0})`;
      c.fillRect(x * bw + off + 2, y * bh + 2, bw - 4, bh - 4);
    }
    if (soot) { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, `rgba(30,24,22,${soot * 0.5})`); gr.addColorStop(1, 'rgba(30,24,22,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }
  });
}

// ---------------------------------------------------------------------------------------------------------------
// The dummy head: a papier-mâché head in a soldier's cap, painted face, a mouth hole. Local +z is the face.
// userData: R, mouth (local point), tip (cigarette tip, local), addHole(pointLocal) -> mesh
const HEAD_R = 0.27;
function faceTex({ hole = true } = {}) {
  return canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#f4e9dc'; c.fillRect(0, 0, w, h);
    const fx = w * 0.25; // +z (three's sphere: u = 0.25 faces +z)
    // rosy painted cheeks
    for (const s of [-1, 1]) { const g = c.createRadialGradient(fx + s * 92, h * 0.56, 4, fx + s * 92, h * 0.56, 50); g.addColorStop(0, 'rgba(226,120,110,0.55)'); g.addColorStop(1, 'rgba(226,120,110,0)'); c.fillStyle = g; c.fillRect(fx + s * 92 - 60, h * 0.56 - 60, 120, 120); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const s of [-1, 1]) {
      // eyes: round white with a dark iris and a highlight, a heavy painted lid
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(fx + s * 62, h * 0.43, 30, 25, 0, 0, 6.283); c.fill();
      c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#3a5a7a'; c.beginPath(); c.arc(fx + s * 58, h * 0.445, 15, 0, 6.283); c.fill();
      c.fillStyle = INK; c.beginPath(); c.arc(fx + s * 58, h * 0.445, 8, 0, 6.283); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(fx + s * 54, h * 0.435, 4, 0, 6.283); c.fill();
      c.lineWidth = 13; c.strokeStyle = INK; c.beginPath(); c.moveTo(fx + s * 28, h * 0.4); c.quadraticCurveTo(fx + s * 62, h * 0.355, fx + s * 94, h * 0.405); c.stroke();
      // brows
      c.lineWidth = 15; c.beginPath(); c.moveTo(fx + s * 26, h * 0.33); c.quadraticCurveTo(fx + s * 62, h * 0.3, fx + s * 98, h * 0.335); c.stroke();
    }
    // nose
    c.lineWidth = 7; c.strokeStyle = 'rgba(19,12,16,0.8)'; c.beginPath(); c.moveTo(fx - 6, h * 0.47); c.quadraticCurveTo(fx + 14, h * 0.53, fx - 2, h * 0.545); c.stroke();
    // a painted moustache
    c.fillStyle = '#4a3020'; c.beginPath(); c.moveTo(fx, h * 0.575);
    c.quadraticCurveTo(fx + 40, h * 0.55, fx + 70, h * 0.6); c.quadraticCurveTo(fx + 40, h * 0.595, fx, h * 0.6);
    c.quadraticCurveTo(fx - 40, h * 0.595, fx - 70, h * 0.6); c.quadraticCurveTo(fx - 40, h * 0.55, fx, h * 0.575); c.fill();
    c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    // the mouth hole (the cigarette sits in it)
    if (hole) { c.fillStyle = '#2a1416'; c.beginPath(); c.ellipse(fx, h * 0.64, 16, 12, 0, 0, 6.283); c.fill(); c.lineWidth = 5; c.strokeStyle = '#8a3a34'; c.stroke(); }
    // a seam at the back where the two halves were glued
    c.strokeStyle = 'rgba(120,100,80,0.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(w * 0.75, 0); c.lineTo(w * 0.75, h); c.stroke();
  }, { aniso: 8 });
}
export function serviceCap(R, color = KHAKI, lw = 0.014) {
  const g = new THREE.Group();
  const cloth = charMat({ color, tone: 0.86 });
  // soft crown, wider than the head and a little floppy
  const crown = new THREE.Mesh(lathe([[R * 0.9, 0], [R * 1.02, R * 0.16], [R * 1.12, R * 0.3], [R * 1.1, R * 0.38], [R * 0.6, R * 0.44], [0, R * 0.45]], 40), cloth);
  ink(crown, lw); g.add(crown);
  const bandM = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.97, R * 0.93, R * 0.18, 40, 1, true), charMat({ color: KHAKI_D, tone: 0.86, side: THREE.DoubleSide }));
  bandM.position.y = R * 0.08; g.add(bandM);
  // the peak, in front (+z), dark leather
  const peakG = new THREE.CylinderGeometry(R * 1.02, R * 1.02, R * 0.04, 32, 1, false, -Math.PI * 0.32, Math.PI * 0.64);
  const peak = new THREE.Mesh(peakG, charMat({ color: '#3a2a1e', tone: 0.86 }));
  peak.position.set(0, R * 0.0, R * 0.16); peak.rotation.x = 0.28; peak.scale.set(1, 1, 1.15);
  ink(peak, lw * 0.8); g.add(peak);
  const badge = M(new THREE.CircleGeometry(R * 0.12, 16), brass(0.25), { at: [0, R * 0.2, R * 1.0], rot: [-0.1, 0, 0], cast: false });
  g.add(badge);
  g.position.y = R * 0.62;
  g.rotation.x = -0.08;
  return g;
}
export function dummyHead({ capColor = KHAKI, collar = true } = {}) {
  const R = HEAD_R, g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), charMat({ color: '#ffffff', map: faceTex(), tone: 0.9 }));
  ink(head, 0.015);
  g.add(head);
  g.add(serviceCap(R, capColor));
  if (collar) { // a khaki neck and collar, as the heads were made to peer over a parapet
    const neck = new THREE.Mesh(lathe([[R * 0.42, -R * 1.25], [R * 0.6, -R * 1.2], [R * 0.48, -R * 1.0], [R * 0.4, -R * 0.82], [0.001, -R * 0.82]], 32), charMat({ color: KHAKI, tone: 0.88 }));
    ink(neck, 0.012); g.add(neck);
  }
  const ma = -0.33, mouth = new THREE.Vector3(0, Math.sin(ma) * R, Math.cos(ma) * R);
  // the cigarette, lit, in the mouth hole (shown only while it smokes)
  const cig = new THREE.Group();
  const dirOut = mouth.clone().normalize().add(new THREE.Vector3(0, -0.25, 0)).normalize();
  const cy = new THREE.Mesh(cyl(0.011, 0.085, 10), matte('#f4f0e8', 0.6));
  cy.position.copy(dirOut).multiplyScalar(0.035);
  cy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirOut);
  const ember = new THREE.Mesh(cyl(0.0115, 0.014, 10), glow('#ff7a3a', 3));
  ember.position.copy(dirOut).multiplyScalar(0.08); ember.quaternion.copy(cy.quaternion);
  cig.add(cy, ember);
  cig.position.copy(mouth).multiplyScalar(0.96);
  g.add(cig);
  const tip = mouth.clone().multiplyScalar(0.96).addScaledVector(dirOut, 0.09);
  const holeGeo = new THREE.CircleGeometry(0.03, 18), holeMat = matte('#1a0e0c', 0.9), rimMat = matte('#c9b49a', 0.9);
  const addHole = (p) => {
    const n = p.clone().normalize(), h = new THREE.Group();
    const d = M(holeGeo, holeMat, { cast: false });
    const rim = M(new THREE.RingGeometry(0.03, 0.046, 18), rimMat, { cast: false });
    rim.position.z = -0.001;
    h.add(d, rim);
    h.position.copy(n).multiplyScalar(R * 1.004);
    h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    g.add(h);
    return h;
  };
  g.userData = { R, mouth, tip, cig, ember, addHole, head };
  return g;
}

// The groove board: a plank on two stakes with a groove between two rails, iron staples, a stop peg. Local: the board's
// face is +z, its foot at y = 0, height h. The stick runs at z = 0.07 in front of it.
export function grooveBoard(h = 2.05) {
  const g = new THREE.Group();
  const wood = mapped(plankTex('#9a7650', 13, 1, [1, 3]), 0.8), dark = paint('#6a4a2e', { roughness: 0.55 });
  g.add(M(rbox(0.26, h, 0.05, 0.01), wood, { at: [0, h / 2, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.04, h * 0.98, 0.04, 0.008), dark, { at: [s * 0.055, h / 2, 0.045] })); // the rails of the groove
    g.add(M(cyl(0.035, h + 0.25, 10), matte('#7a5a3c', 0.9), { at: [s * 0.2, (h - 0.25) / 2 + 0.0, -0.06] })); // stakes
    g.add(M(new THREE.ConeGeometry(0.035, 0.12, 10), matte('#7a5a3c', 0.9), { at: [s * 0.2, h + 0.06, -0.06] }));
  }
  // crossbars bolting the board to the stakes, with bolt heads
  for (const y of [0.25, h * 0.55, h - 0.18]) {
    g.add(M(rbox(0.5, 0.07, 0.035, 0.008), dark, { at: [0, y, -0.045] }));
    for (const s of [-1, 1]) g.add(M(cyl(0.014, 0.02, 8).rotateX(Math.PI / 2), iron(), { at: [s * 0.2, y, -0.018] }));
  }
  // iron staples over the groove that keep the stick in it
  for (const y of [0.45, h * 0.5, h - 0.35]) g.add(M(new THREE.TorusGeometry(0.06, 0.008, 6, 16, Math.PI), steel(0.35), { at: [0, y, 0.07], rot: [0, 0, 0] }));
  // the stop peg near the top and a brass plate stamped with a number
  g.add(M(cyl(0.018, 0.12, 8).rotateX(Math.PI / 2), brass(0.3), { at: [0.1, h - 0.08, 0.08] }));
  g.add(M(rbox(0.1, 0.05, 0.006, 0.003), brass(0.25), { at: [0, 0.9, 0.028] }));
  g.userData.h = h;
  return g;
}

// A trench box periscope: an olive wooden box with a mirror window at each end. Local: its foot at y = 0, height h; the
// top window faces -z (over the parapet), the bottom window faces +z (the watcher's eye).
export function periscope(h = 1.05) {
  const g = new THREE.Group(), body = paint('#5d6a3e', { roughness: 0.45 }), w = 0.13, d = 0.1;
  g.add(M(rbox(w, h, d, 0.012), body, { at: [0, h / 2, 0] }));
  for (const [y, s] of [[h - 0.09, -1], [0.11, 1]]) {
    g.add(M(new THREE.PlaneGeometry(w * 0.8, 0.12), glass('#bfe0ee', 0.7), { at: [0, y, s * (d / 2 + 0.002)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
    g.add(M(rbox(w + 0.016, 0.018, d + 0.016, 0.004), brass(0.22), { at: [0, y + 0.075, 0] }), M(rbox(w + 0.016, 0.018, d + 0.016, 0.004), brass(0.22), { at: [0, y - 0.075, 0] }));
  }
  g.add(M(rbox(w + 0.02, 0.03, d + 0.02, 0.006), iron(), { at: [0, h * 0.5, 0] }));
  return g;
}

// A German sniper's steel loophole plate: a thick plate with a slit and a swinging shutter, rivets. Local: front face +z.
export function loopholePlate() {
  const g = new THREE.Group(), plate = paint('#4a4d44', { roughness: 0.42 });
  g.add(M(rbox(0.9, 0.7, 0.06, 0.012), plate, { at: [0, 0.35, 0] }));
  // the slit, cut through (a dark box inset)
  g.add(M(rbox(0.13, 0.1, 0.064, 0.006), matte('#0a0808', 1), { at: [0.05, 0.42, 0] }));
  // the shutter hangs open on its pivot
  g.add(M(rbox(0.17, 0.14, 0.02, 0.005), paint('#3c3f38', { roughness: 0.4 }), { at: [0.23, 0.34, 0.045], rot: [0, 0, 0.5] }));
  g.add(M(cyl(0.02, 0.03, 10).rotateX(Math.PI / 2), steel(0.3), { at: [0.17, 0.43, 0.045] }));
  for (const x of [-0.4, 0.4]) for (const y of [0.05, 0.65]) g.add(M(new THREE.SphereGeometry(0.018, 8, 6), steel(0.35), { at: [x, y, 0.03] }));
  // the plate's legs
  for (const s of [-1, 1]) g.add(M(rbox(0.05, 0.3, 0.3, 0.01), plate, { at: [s * 0.38, 0.12, -0.15], rot: [0.4, 0, 0] }));
  g.userData.slit = [0.05, 0.42, 0.03];
  return g;
}

// Barbed wire on cross posts, n bays along x.
export function wireFence(n = 6, bay = 2.6, seed = 1) {
  const g = new THREE.Group(), r = rng(seed), post = matte('#5a4632', 0.9), wire = matte('#4a4440', 0.6);
  for (let i = 0; i <= n; i++) {
    const x = i * bay, lean = (r() - 0.5) * 0.3;
    for (const s of [-1, 1]) g.add(M(cyl(0.035, 1.3, 6), post, { at: [x + s * 0.18, 0.55, 0], rot: [0, 0, s * 0.42 + lean] }));
  }
  // coils: a helix of wire along the fence, sagging between posts
  const pts = [];
  for (let k = 0; k <= n * bay * 10; k++) {
    const x = k / 10, a = k * 0.85, sag = 0.12 * Math.sin((Math.PI * (x % bay)) / bay);
    pts.push(new THREE.Vector3(x + Math.cos(a) * 0.06, 0.55 - sag + Math.sin(a) * 0.32, Math.cos(a + 1) * 0.32));
  }
  g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, 0.01, 4), wire, { cast: true }));
  g.add(M(pipe([[0, 0.9, 0], [n * bay * 0.5, 0.82, 0.03], [n * bay, 0.9, 0]], 0.009, 4), wire));
  return g;
}

// A shell crater: a raised muddy lip round a dark pool.
export function crater(r = 2, seed = 1) {
  const g = new THREE.Group();
  g.add(M(lathe([[r * 0.65, -0.02], [r * 0.85, 0.16], [r * 1.0, 0.22], [r * 1.25, 0.08], [r * 1.45, -0.02]], 40), matte('#5e4e3c', 0.95)));
  g.add(M(new THREE.CircleGeometry(r * 0.72, 32), new THREE.MeshPhysicalMaterial({ color: '#4a4c50', roughness: 0.06, clearcoat: 1, envMapIntensity: 1.3 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.02, 0], cast: false }));
  return g;
}
// A shattered tree: a bare trunk with a splintered top and a few stubs of branch.
export function deadTree(h = 4, seed = 1) {
  const g = new THREE.Group(), r = rng(seed), bark = matte('#4a3c32', 0.9);
  g.add(M(cyl(0.16, h, 9, 0.22), bark, { at: [0, h / 2, 0] }));
  for (let i = 0; i < 4; i++) g.add(M(new THREE.ConeGeometry(0.06, 0.4 + r() * 0.3, 5), matte('#c9b08a', 0.9), { at: [(r() - 0.5) * 0.2, h + 0.1, (r() - 0.5) * 0.2], rot: [(r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.6] }));
  for (let i = 0; i < 3; i++) { const y = h * (0.45 + r() * 0.4), a = r() * 6.28; g.add(M(cyl(0.05, 0.9, 6, 0.07), bark, { at: [Math.cos(a) * 0.35, y, Math.sin(a) * 0.35], rot: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] })); }
  return g;
}

// A row of sandbags along x, n long, rows high, as instanced bags (one draw call). Local: centred on x, base at y = 0.
export function bagRow(len, rows = 3, seed = 1, { scale = 1.2, depth = 1 } = {}) {
  const r = rng(seed), geo = new THREE.SphereGeometry(0.5, 12, 8), step = 0.62 * scale;
  const n = Math.ceil(len / step), cols = ['#b9a47c', '#ad9770', '#c2ae88', '#a08a64'];
  const mats = cols.map((c) => matte(c, 0.95)), lists = cols.map(() => []);
  for (let d = 0; d < depth; d++) for (let y = 0; y < rows - d; y++) for (let i = 0; i < n - (y % 2); i++) {
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3((i + (y % 2) * 0.5) * step - len / 2 + step / 2, (0.12 + y * 0.21) * scale, (r() - 0.5) * 0.06 - d * 0.42 * scale),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (r() - 0.5) * 0.3, (r() - 0.5) * 0.06)),
      new THREE.Vector3(0.66 * scale, 0.27 * scale, 0.36 * scale));
    lists[Math.floor(r() * cols.length)].push(m);
  }
  const g = new THREE.Group();
  lists.forEach((L, k) => {
    if (!L.length) return;
    const im = new THREE.InstancedMesh(geo, mats[k], L.length);
    L.forEach((m, i) => im.setMatrixAt(i, m));
    im.castShadow = true; im.receiveShadow = true;
    g.add(im);
  });
  return g;
}

// Rifles, lying along x (muzzle to +x), y = 0 at their lowest point.
export function rifle({ scope = false, wood = '#8a5a32' } = {}) {
  const g = new THREE.Group(), w = paint(wood, { roughness: 0.4 }), st = steel(0.3), bl = paint('#2a2a30', { roughness: 0.3 });
  g.add(M(rbox(0.42, 0.12, 0.05, 0.02), w, { at: [-0.5, 0.08, 0], rot: [0, 0, -0.12] })); // butt
  g.add(M(rbox(0.7, 0.07, 0.05, 0.015), w, { at: [0.02, 0.1, 0] })); // fore-end
  g.add(M(cyl(0.012, 1.05, 10).rotateZ(Math.PI / 2), bl, { at: [0.2, 0.15, 0] })); // barrel
  g.add(M(rbox(0.2, 0.05, 0.045, 0.01), bl, { at: [-0.18, 0.15, 0] })); // receiver
  g.add(M(cyl(0.008, 0.08, 8).rotateX(Math.PI / 2), st, { at: [-0.14, 0.16, 0.05] }), M(new THREE.SphereGeometry(0.016, 8, 6), st, { at: [-0.14, 0.16, 0.09] })); // bolt
  g.add(M(rbox(0.06, 0.012, 0.02, 0.004), bl, { at: [-0.22, 0.05, 0] }), M(new THREE.TorusGeometry(0.03, 0.006, 6, 12, Math.PI), bl, { at: [-0.2, 0.05, 0], rot: [Math.PI, 0, 0] })); // trigger guard
  for (const x of [0.3, -0.62]) g.add(M(new THREE.TorusGeometry(0.02, 0.005, 6, 10), st, { at: [x, 0.08, 0], rot: [0, Math.PI / 2, 0] })); // sling swivels
  g.add(M(pipe([[0.3, 0.06, 0.0], [-0.1, -0.02, 0.01], [-0.62, 0.05, 0]], 0.008, 4), matte('#6a4a2a', 0.8)));
  if (scope) {
    g.add(M(cyl(0.03, 0.46, 14).rotateZ(Math.PI / 2), paint('#1e1e24', { roughness: 0.2 }), { at: [-0.12, 0.25, 0] }));
    for (const x of [-0.37, 0.13]) g.add(M(cyl(0.045, 0.08, 14, 0.03).rotateZ(x < 0 ? Math.PI / 2 : -Math.PI / 2), paint('#1e1e24', { roughness: 0.2 }), { at: [x, 0.25, 0] }));
    for (const x of [-0.24, 0.02]) g.add(M(rbox(0.035, 0.09, 0.035, 0.005), st, { at: [x, 0.2, 0] }));
    for (const x of [-0.33, 0.09]) g.add(M(new THREE.TorusGeometry(0.046, 0.006, 6, 16), brass(0.25), { at: [x, 0.25, 0], rot: [0, Math.PI / 2, 0] }));
    g.add(M(new THREE.CircleGeometry(0.04, 14), glass('#9fd6ff', 0.8), { at: [0.175, 0.25, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  }
  return g;
}

// A plain tin mug, a mess tin and a candle in a bottle, for dressing.
export function mug(color = '#d8d2c4') {
  return G(M(cyl(0.045, 0.1, 14), paint(color, { roughness: 0.3 }), { at: [0, 0.05, 0] }), M(new THREE.TorusGeometry(0.03, 0.007, 6, 12), paint(color), { at: [0.05, 0.05, 0], rot: [0, 0, Math.PI / 2] }), M(new THREE.TorusGeometry(0.045, 0.004, 6, 16), steel(0.3), { at: [0, 0.1, 0], rot: [Math.PI / 2, 0, 0] }));
}
export function candleBottle() {
  const g = G(M(lathe([[0.04, 0], [0.042, 0.14], [0.018, 0.2], [0.016, 0.24], [0.001, 0.24]], 16), glass('#3a6a4a', 0.75)), M(cyl(0.013, 0.08, 10), matte('#f2ead8', 0.6), { at: [0, 0.28, 0] }));
  g.add(M(new THREE.SphereGeometry(0.014, 8, 6), glow('#ffc070', 4), { at: [0, 0.335, 0], scale: [1, 1.8, 1], cast: false }));
  return g;
}
export function messTin() {
  return G(M(rbox(0.18, 0.06, 0.11, 0.02), steel(0.4), { at: [0, 0.03, 0] }), M(rbox(0.12, 0.012, 0.02, 0.004), steel(0.3), { at: [0.14, 0.05, 0] }));
}
// a field telephone in its wooden case
export function fieldPhone() {
  const g = new THREE.Group(), w = paint('#6a4a2e', { roughness: 0.4 });
  g.add(M(rbox(0.26, 0.16, 0.18, 0.012), w, { at: [0, 0.08, 0] }));
  g.add(M(cyl(0.012, 0.06, 8).rotateZ(Math.PI / 2), brass(0.25), { at: [0.15, 0.1, 0] }), M(rbox(0.02, 0.05, 0.012, 0.004), steel(), { at: [0.19, 0.08, 0] }));
  g.add(M(cyl(0.02, 0.22, 10).rotateZ(Math.PI / 2), paint('#1e1e22'), { at: [0, 0.19, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.032, 0.05, 12), paint('#1e1e22'), { at: [s * 0.11, 0.19, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(rbox(0.16, 0.06, 0.004, 0.003), brass(0.3), { at: [0, 0.09, 0.091] }));
  return g;
}
// a trench map on the table: drawn lines in red and blue
export function mapTex() {
  return canvasTex(512, 384, (c, w, h) => {
    c.fillStyle = '#efe4c8'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,150,170,0.35)'; c.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.lineWidth = 6; c.strokeStyle = '#2a4c8a'; c.beginPath(); c.moveTo(20, 260); for (let x = 20; x < w; x += 30) c.lineTo(x, 260 + ((x / 30) % 2 ? 14 : -10)); c.stroke();
    c.strokeStyle = '#b5342c'; c.beginPath(); c.moveTo(20, 120); for (let x = 20; x < w; x += 30) c.lineTo(x, 120 + ((x / 30) % 2 ? -12 : 12)); c.stroke();
    c.fillStyle = '#b5342c'; for (const [x, y] of [[140, 110], [300, 128], [420, 112]]) { c.beginPath(); c.arc(x, y, 9, 0, 6.283); c.fill(); }
    c.fillStyle = '#3a3040'; c.font = 'bold 26px "Courier New", monospace'; c.fillText('SECTOR C', 30, 40); c.fillText('NO MAN\'S LAND', 150, 200);
  });
}

// ---------------------------------------------------------------------------------------------------------------
// the wig shop: a wig block (a wooden head on a stand) with a wig on it
export function wigBlock(hair = '#6a4426', seed = 1, kind = 0) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(lathe([[0.07, 0], [0.07, 0.02], [0.02, 0.04], [0.018, 0.22], [0.05, 0.24], [0.001, 0.24]], 18), paint('#7a5232', { roughness: 0.4 })));
  const head = M(new THREE.SphereGeometry(0.11, 24, 16), matte('#e8dcc8', 0.6), { at: [0, 0.34, 0], scale: [0.9, 1.15, 1] });
  g.add(head);
  const hm = matte(hair, 0.7);
  if (kind === 0) g.add(M(new THREE.SphereGeometry(0.118, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hm, { at: [0, 0.35, -0.01], scale: [1, 1.2, 1.05] }));
  if (kind === 1) for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.28; g.add(M(new THREE.SphereGeometry(0.045, 8, 6), hm, { at: [Math.cos(a) * 0.1, 0.4 + Math.sin(i * 2.1) * 0.04, Math.sin(a) * 0.1 - 0.01] })); }
  if (kind === 2) { g.add(M(new THREE.SphereGeometry(0.118, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hm, { at: [0, 0.36, 0] })); g.add(M(cyl(0.05, 0.22, 10, 0.03), hm, { at: [0, 0.24, -0.1], rot: [0.2, 0, 0] })); }
  return g;
}
// a painted theatre head on a stand (as the trench heads were): face, moustache, and a cap or none
export function showHead(capColor = null) {
  const g = new THREE.Group();
  g.add(M(lathe([[0.08, 0], [0.08, 0.02], [0.02, 0.04], [0.02, 0.12], [0.001, 0.12]], 18), paint('#3a2a24', { roughness: 0.35 })));
  const h = dummyHead({ collar: true, capColor: capColor || '#5a4a3a' });
  h.scale.setScalar(0.52);
  h.position.y = 0.12 + 0.27 * 0.52 * 1.25;
  h.userData.cig.visible = false;
  g.add(h);
  g.userData.head = h;
  return g;
}
// a beard or moustache on a hook
export function beardOnHook(color = '#5a3a24') {
  return G(M(cyl(0.006, 0.05, 6).rotateX(Math.PI / 2), brass(0.3), { at: [0, 0, 0.025] }), M(new THREE.SphereGeometry(0.06, 10, 8, 0, Math.PI * 2, Math.PI * 0.4, Math.PI * 0.6), matte(color, 0.7), { at: [0, -0.05, 0.04], scale: [1, 1.3, 0.5] }));
}
// a theatre mask (comedy), gilt
export function stageMask() {
  const tex = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#f2d27a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a1416';
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + s * 52, 104, 30, 18, s * 0.3, 0, 6.283); c.fill(); }
    c.beginPath(); c.moveTo(70, 160); c.quadraticCurveTo(128, 236, 186, 160); c.quadraticCurveTo(128, 196, 70, 160); c.fill();
  });
  return M(new THREE.SphereGeometry(0.16, 24, 16, Math.PI * 0.2, Math.PI * 0.6, Math.PI * 0.15, Math.PI * 0.7), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.25, metalness: 0.4, clearcoat: 1, side: THREE.DoubleSide }), { rot: [0, -Math.PI / 2, 0], scale: [1, 1.2, 0.5] });
}

// ---------------------------------------------------------------------------------------------------------------
// the sniping-school field: a small steel plate on a post, the stand-in for one hidden sniper post
export function postMarker() {
  return G(M(cyl(0.025, 0.7, 6), matte('#6a5038', 0.9), { at: [0, 0.35, 0] }), M(rbox(0.32, 0.26, 0.03, 0.006), paint('#4a4d44', { roughness: 0.4 }), { at: [0, 0.75, 0] }), M(rbox(0.06, 0.04, 0.034, 0.003), matte('#0a0808', 1), { at: [0.02, 0.78, 0] }));
}
