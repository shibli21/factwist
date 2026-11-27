// 042: video-local props. Marey's chronophotographic camera (the hero prop of the workshop and the yard), his beard,
// the dark-lined shed the cat is dropped in front of, the operator's step and the landing cushion, an Eiffel Tower for
// the skyline, the café's toy block on its spindle, a Paris lamp post. All geometry and canvas textures made in code.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink, charMat } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, plankTex, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

const TAU = Math.PI * 2;
export const HEAVY = F.HEAVY;

// ---- people ----
export const MAREY = { costume: { kind: 'suit', jacket: '#3b3f58', tie: '#8a2a34' }, hair: 'short', hairColor: '#7d7570', moustache: true };
export const OPERATOR = { costume: { kind: 'overalls', denim: '#5a6f8a', shirt: '#efe3c8', kerchief: '#c44140' }, hair: 'side', hairColor: '#3a2a22' };
export const SCEPTIC = { costume: { kind: 'suit', jacket: '#6a4a3e', tie: '#d8b23a' }, hat: 'topper', moustache: true, hairColor: '#2b2420' };
export const FRIEND = { costume: { kind: 'suit', jacket: '#3f6a5a', tie: '#c44140' }, hat: 'fedora', hatOpt: { color: '#8a6a4a' }, hair: 'short', hairColor: '#6a4a2a', glasses: true };

// A full rounded beard under the face (Marey wore one). Two flat tones and the ink line, like the rest of the person.
export function beard(actor, color = '#8f8780') {
  const R = actor.spec.headR, lw = actor.spec.D * 0.03;
  const m = new THREE.Mesh(new THREE.SphereGeometry(R * 0.62, 24, 14, 0, TAU, Math.PI * 0.42, Math.PI * 0.58), charMat({ color, tone: 0.86 }));
  m.scale.set(1.18, 1.05, 0.72);
  m.position.set(0, -R * 0.42, R * 0.56);
  m.rotation.x = 0.22;
  m.castShadow = true;
  ink(m, lw * 0.8, R * 0.2);
  actor.head.add(m);
  return m;
}

// ---- the chronophotographic camera --------------------------------------------------------
// A walnut box on a brass-collared tripod: a brass lens barrel with bands and glass, a big slotted black shutter disc
// in front of it on a brass hub, a crank with a wooden handle, a film magazine on top with two spools and a window,
// a viewfinder tube, brass corner caps, screws and a nameplate. Lens toward +z. Lens centre at about y = 1.32.
// update(t): the disc and the crank turn by `turn(t)` (radians, a pure function of t), the film spools with them.
export function chronoCamera({ turn = () => 0, label = 'E.-J. MAREY' } = {}) {
  const g = new THREE.Group();
  const walnut = F.wood(F.WALNUT, 31, 0.35, 0.7), oak = F.wood(F.OAK, 32, 0.4, 0.6), br = brass(0.2), dk = paint('#1c1b22', { roughness: 0.35 });
  const head = new THREE.Group();
  head.position.y = 1.32;
  g.add(head);
  // the box
  head.add(M(rbox(0.5, 0.42, 0.62, 0.035), walnut));
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) head.add(M(new THREE.SphereGeometry(0.03, 10, 8), br, { at: [x * 0.24, y * 0.2, z * 0.3], scale: [1, 1, 1] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) head.add(M(rbox(0.018, 0.42, 0.018, 0.006), br, { at: [x * 0.252, 0, z * 0.312] }));
  // lens barrel: three stepped rings and a glass front
  const lens = M(lathe([[0.1, 0], [0.1, 0.06], [0.085, 0.07], [0.085, 0.16], [0.095, 0.17], [0.095, 0.2], [0.07, 0.21], [0, 0.21]], 32), br, { at: [0, -0.02, 0.31], rot: [Math.PI / 2, 0, 0] });
  head.add(lens);
  head.add(M(new THREE.CircleGeometry(0.068, 32), glass('#9fc6e0', 0.75), { at: [0, -0.02, 0.523], cast: false }));
  head.add(M(new THREE.TorusGeometry(0.1, 0.012, 8, 32), dk, { at: [0, -0.02, 0.37] }));
  // shutter disc with radial slots, on a hub in front of the box (it spins between the lens and the box face)
  const disc = new THREE.Group();
  disc.position.set(0, -0.02, 0.36);
  head.add(disc);
  const slotTex = canvasTex(512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#17161d';
    c.beginPath(); c.arc(256, 256, 250, 0, TAU); c.fill();
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 10; i++) { c.save(); c.translate(256, 256); c.rotate((i / 10) * TAU); c.fillRect(150, -9, 92, 18); c.restore(); }
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = '#d9a640'; c.lineWidth = 8; c.beginPath(); c.arc(256, 256, 244, 0, TAU); c.stroke();
    c.beginPath(); c.arc(256, 256, 120, 0, TAU); c.stroke();
  });
  disc.add(M(new THREE.CircleGeometry(0.34, 48), new THREE.MeshPhysicalMaterial({ map: slotTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }), { cast: true }));
  disc.add(M(cyl(0.05, 0.05, 20), br, { rot: [Math.PI / 2, 0, 0] }));
  disc.add(M(new THREE.TorusGeometry(0.34, 0.008, 6, 64), br));
  // the disc's housing arm down to the box
  head.add(M(rbox(0.06, 0.32, 0.03, 0.01), br, { at: [0, -0.2, 0.345] }));
  // crank on the right side
  const crank = new THREE.Group();
  crank.position.set(0.27, -0.02, 0.04);
  head.add(crank);
  crank.add(M(cyl(0.045, 0.04, 16), br, { rot: [0, 0, Math.PI / 2] }));
  crank.add(M(rbox(0.025, 0.2, 0.03, 0.008), br, { at: [0.03, -0.09, 0] }));
  crank.add(M(cyl(0.022, 0.1, 10), matte('#7a3b24', 0.5), { at: [0.08, -0.18, 0], rot: [0, 0, Math.PI / 2] }));
  // film magazine on top: a box with two spools showing through a glass window
  head.add(M(rbox(0.44, 0.2, 0.5, 0.03), oak, { at: [0, 0.31, -0.02] }));
  head.add(M(new THREE.PlaneGeometry(0.34, 0.12), glass('#cfe2ea', 0.3), { at: [0.222, 0.31, -0.02], rot: [0, Math.PI / 2, 0], cast: false }));
  const spools = [-0.12, 0.1].map((z) => {
    const s = G(M(cyl(0.05, 0.3, 18), matte('#3a2e28', 0.6), { rot: [0, 0, Math.PI / 2] }), M(cyl(0.065, 0.02, 18), br, { at: [0.15, 0, 0], rot: [0, 0, Math.PI / 2] }));
    s.position.set(0, 0.31, z);
    head.add(s);
    return s;
  });
  // viewfinder tube and nameplate
  head.add(M(cyl(0.028, 0.32, 14), br, { at: [-0.18, 0.24, 0.12], rot: [Math.PI / 2, 0, 0] }));
  head.add(M(new THREE.CircleGeometry(0.022, 14), glass('#bfe0ee', 0.8), { at: [-0.18, 0.24, 0.281], cast: false }));
  head.add(M(new THREE.PlaneGeometry(0.3, 0.07), mapped(F.labelTex([label], { w: 512, h: 120, bg: '#e9cf82', fg: '#2a2026', border: '#7a5a22' }), 0.4), { at: [-0.252, -0.08, 0], rot: [0, -Math.PI / 2, 0], cast: false }));
  // screws on the side panels
  for (const x of [-1, 1]) for (const [y, z] of [[0.16, 0.26], [-0.16, 0.26], [0.16, -0.26], [-0.16, -0.26]]) head.add(M(cyl(0.012, 0.01, 10), steel(0.25), { at: [x * 0.252, y, z], rot: [0, 0, Math.PI / 2] }));
  // tripod: a brass collar, three legs of oak with brass feet, a chain between them
  g.add(M(cyl(0.12, 0.08, 24), br, { at: [0, 1.07, 0] }));
  g.add(M(rbox(0.36, 0.05, 0.4, 0.012), oak, { at: [0, 1.1, 0] }));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5, fx = Math.sin(a) * 0.55, fz = Math.cos(a) * 0.55;
    g.add(M(pipe([[Math.sin(a) * 0.08, 1.06, Math.cos(a) * 0.08], [fx, 0.02, fz]], 0.028, 8, 6), oak));
    g.add(M(cyl(0.035, 0.05, 10), br, { at: [fx, 0.025, fz] }));
  }
  g.add(M(pipe([[Math.sin(0.5) * 0.3, 0.5, Math.cos(0.5) * 0.3], [Math.sin(0.5 + TAU / 3) * 0.3, 0.5, Math.cos(0.5 + TAU / 3) * 0.3], [Math.sin(0.5 + (2 * TAU) / 3) * 0.3, 0.5, Math.cos(0.5 + (2 * TAU) / 3) * 0.3], [Math.sin(0.5) * 0.3, 0.5, Math.cos(0.5) * 0.3]], 0.008, 6, 24), steel(0.3)));
  return {
    g, head, disc, crank,
    lensAt: new THREE.Vector3(0, 1.3, 0.53),
    crankHandle: (t, out = new THREE.Vector3()) => { const a = turn(t) * 0.25; return out.set(0.35, 1.3 - 0.18 * Math.cos(a), 0.04 + 0.18 * Math.sin(a)); },
    update(t) {
      const a = turn(t);
      disc.rotation.z = -a;
      crank.rotation.x = a * 0.25;
      spools.forEach((s, i) => { s.rotation.x = a * (i ? 0.4 : 0.3); });
    },
  };
}

// ---- the yard ------------------------------------------------------------------------------
// The shed Marey filmed against: an open-fronted timber shed whose inside is lined in dark slate cloth with a pale
// measuring grid painted on it. Opens toward +z. w wide, h high, d deep.
export function darkShed({ w = 6, h = 3.6, d = 2.6 } = {}) {
  const g = new THREE.Group();
  const timber = F.wood('#8a6a48', 41, 0.6, 0.2), roofM = mapped(plankTex('#6b5a4a', 42, 8, [3, 1]), 0.85);
  const cloth = canvasTex(1024, 640, (c, W, H) => {
    c.fillStyle = '#3d4566'; c.fillRect(0, 0, W, H);
    const r = rng(9);
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${20 + r() * 30},${24 + r() * 30},${44 + r() * 40},0.35)`; c.fillRect(r() * W, r() * H, 2, 6 + r() * 10); }
    c.strokeStyle = 'rgba(214,220,236,0.55)'; c.lineWidth = 3;
    for (let x = 0; x <= W; x += W / 12) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let y = 0; y <= H; y += H / 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  });
  const clothM = mapped(cloth, 0.95);
  g.add(M(new THREE.PlaneGeometry(w, h), clothM, { at: [0, h / 2, -d], cast: false }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(d, h), mapped(cloth, 0.95), { at: [s * w / 2, h / 2, -d / 2], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(w, d), matte('#2a2c3a', 0.95), { at: [0, 0.01, -d / 2], rot: [-Math.PI / 2, 0, 0], cast: false }));
  // posts, beams and a sloping roof of planks; the outside walls are boards
  for (const s of [-1, 1]) for (const z of [0, -d]) g.add(M(rbox(0.16, h + 0.2, 0.16, 0.02), timber, { at: [s * (w / 2 + 0.08), (h + 0.2) / 2, z] }));
  g.add(M(rbox(w + 0.5, 0.2, 0.2, 0.02), timber, { at: [0, h + 0.1, 0] }));
  const roof = M(rbox(w + 0.9, 0.08, d + 0.9, 0.02), roofM, { at: [0, h + 0.38, -d / 2 + 0.2], rot: [0.12, 0, 0] });
  g.add(roof);
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.06, h, d), mapped(plankTex('#9a7a56', 43 + s, 6, [1, 1]), 0.85), { at: [s * (w / 2 + 0.11), h / 2, -d / 2] }));
  g.add(M(new THREE.BoxGeometry(w + 0.3, h, 0.06), mapped(plankTex('#9a7a56', 45, 10, [1, 1]), 0.85), { at: [0, h / 2, -d - 0.05] }));
  // a sign over the front
  g.add(M(new THREE.PlaneGeometry(2.6, 0.5), mapped(F.labelTex(['STATION PHYSIOLOGIQUE'], { w: 1024, h: 196, bg: '#efe2c4', fg: '#2a2430', border: '#6b4a2a' }), 0.6), { at: [0, h + 0.1, 0.12], cast: false }));
  return g;
}

// The operator's wooden step, top at y = h.
export function step({ w = 0.9, d = 0.7, h = 0.45 } = {}) {
  const g = new THREE.Group(), pm = mapped(plankTex('#a8865a', 51, 4), 0.8), fr = F.wood('#7a5a3a', 52, 0.5, 0.3);
  g.add(M(rbox(w, 0.06, d, 0.012), pm, { at: [0, h - 0.03, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.07, h - 0.06, 0.07, 0.01), fr, { at: [x * (w / 2 - 0.05), (h - 0.06) / 2, z * (d / 2 - 0.05)] }));
  for (const z of [-1, 1]) g.add(M(rbox(w - 0.1, 0.06, 0.04, 0.01), fr, { at: [0, 0.15, z * (d / 2 - 0.05)] }));
  return g;
}
// The landing cushion: a fat striped mattress with piping and buttons. Top at about y = 0.2.
export function cushion({ w = 1.5, d = 1.1 } = {}) {
  const g = new THREE.Group();
  const tex = canvasTex(512, 512, (c, W, H) => {
    c.fillStyle = '#efe6d2'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#c0453e';
    for (let x = 0; x < W; x += 64) c.fillRect(x, 0, 30, H);
  }, { repeat: [2, 2] });
  g.add(M(rbox(w, 0.2, d, 0.08, 4), mapped(tex, 0.75), { at: [0, 0.1, 0] }));
  for (const y of [0.02, 0.18]) g.add(M(pipe([[-w / 2 + 0.06, y, -d / 2 + 0.01], [w / 2 - 0.06, y, -d / 2 + 0.01], [w / 2 - 0.01, y, -d / 2 + 0.06], [w / 2 - 0.01, y, d / 2 - 0.06], [w / 2 - 0.06, y, d / 2 - 0.01], [-w / 2 + 0.06, y, d / 2 - 0.01], [-w / 2 + 0.01, y, d / 2 - 0.06], [-w / 2 + 0.01, y, -d / 2 + 0.06], [-w / 2 + 0.06, y, -d / 2 + 0.01]], 0.014, 6, 80), matte('#7a2a28', 0.6)));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) g.add(M(new THREE.SphereGeometry(0.025, 10, 8), matte('#7a2a28', 0.5), { at: [(i - 1) * w * 0.3, 0.2, (j - 0.5) * d * 0.45], scale: [1, 0.5, 1] }));
  return g;
}
// The Eiffel Tower as a toy skyline piece (h tall): four splayed legs, two platforms, a spire. Distance only.
export function eiffel(h = 30, color = '#6e5a5a') {
  const g = new THREE.Group(), m = matte(color, 0.8);
  const k = h / 30;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(M(pipe([[sx * 6 * k, 0, sz * 6 * k], [sx * 3.6 * k, 6 * k, sz * 3.6 * k], [sx * 2 * k, 11 * k, sz * 2 * k], [sx * 0.9 * k, 19 * k, sz * 0.9 * k]], 0.7 * k, 6, 12), m));
  g.add(M(rbox(9 * k, 0.8 * k, 9 * k, 0.1), m, { at: [0, 6 * k, 0] }), M(rbox(5 * k, 0.7 * k, 5 * k, 0.1), m, { at: [0, 11.5 * k, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(3.2 * k, 0.35 * k, 6, 20, Math.PI), m, { at: [0, 2.6 * k, s * 4.6 * k] }));
  g.add(M(cyl(0.3 * k, 10 * k, 8, 0.9 * k), m, { at: [0, 24 * k, 0] }), M(rbox(2 * k, 0.6 * k, 2 * k, 0.1), m, { at: [0, 19.2 * k, 0] }));
  return g;
}
// A Paris street lamp: a dark green fluted post, a lantern with glass and a gilt finial. h tall.
export function parisLamp(h = 3.4, lit = false) {
  const g = new THREE.Group(), gm = paint('#2f4a3e', { roughness: 0.35 });
  g.add(M(lathe([[0.16, 0], [0.16, 0.2], [0.1, 0.32], [0.07, 0.5], [0.055, h - 0.5], [0.08, h - 0.42], [0, h - 0.42]], 20), gm));
  g.add(M(lathe([[0.08, 0], [0.17, 0.05], [0.2, 0.4], [0.14, 0.45], [0.18, 0.5], [0, 0.62]], 6), glass('#ffe9b8', 0.4), { at: [0, h - 0.45, 0], cast: false }));
  g.add(M(lathe([[0.2, 0], [0.22, 0.04], [0.06, 0.2], [0, 0.22]], 6), gm, { at: [0, h - 0.0, 0] }));
  g.add(M(new THREE.SphereGeometry(0.04, 10, 8), brass(0.2), { at: [0, h + 0.24, 0] }));
  if (lit) g.add(M(new THREE.SphereGeometry(0.07, 10, 8), glow('#ffd28a', 4), { at: [0, h - 0.2, 0], cast: false }));
  return g;
}
// A painted wooden toy block with letters, on a brass spindle in a round wooden base (it spins about y).
// returns { g, block } ; turn block.rotation.y
export function blockTop(s = 0.16) {
  const g = new THREE.Group();
  g.add(M(cyl(0.11, 0.03, 24), F.wood(F.WALNUT, 61, 0.35, 0.7), { at: [0, 0.015, 0] }), M(cyl(0.008, 0.08, 8), brass(0.2), { at: [0, 0.06, 0] }));
  const faces = ['#e04a3c', '#2f8ac4', '#f0b83a', '#4aa86a', '#e04a3c', '#2f8ac4'].map((c, i) => new THREE.MeshPhysicalMaterial({
    map: canvasTex(128, 128, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = '#f6efdc'; x.font = `92px ${HEAVY}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ABCDEF'[i], W / 2, H / 2 + 6); }),
    roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08,
  }));
  const block = new THREE.Mesh(rbox(s, s, s, 0.012), faces);
  block.castShadow = true;
  block.position.y = 0.1 + s / 2;
  g.add(block);
  return { g, block };
}
// A chronophotograph print: a dark plate with the falling cat's outline in successive pale positions (for walls and
// tables). Drawn, not modelled: it is a picture of the pictures.
export function plateTex(seed = 1, { cols = 6, rows = 2, bg = '#252a3e' } = {}) {
  return canvasTex(768, 320, (c, w, h) => {
    c.fillStyle = '#e9dfc6'; c.fillRect(0, 0, w, h);
    const cw = (w - 40) / cols, ch = (h - 40) / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = 20 + i * cw, y = 20 + j * ch, k = (j * cols + i) / (cols * rows - 1);
      c.fillStyle = bg; c.fillRect(x + 3, y + 3, cw - 6, ch - 6);
      // a small pale cat: an oval body that turns over and drops, a head, four legs
      c.save();
      c.translate(x + cw / 2, y + ch * (0.3 + 0.45 * k));
      c.rotate(Math.PI * (1 + Math.min(1, k * 1.3)));
      c.fillStyle = '#f4efe6'; c.strokeStyle = '#f4efe6'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.ellipse(0, 0, cw * 0.22, ch * 0.1, 0.2 * Math.sin(k * 6), 0, TAU); c.fill();
      c.beginPath(); c.arc(cw * 0.24, -ch * 0.05, ch * 0.07, 0, TAU); c.fill();
      for (const lx of [-0.14, -0.08, 0.1, 0.16]) { c.beginPath(); c.moveTo(cw * lx, ch * 0.06); c.lineTo(cw * lx, ch * 0.18); c.stroke(); }
      c.restore();
    }
  });
}
