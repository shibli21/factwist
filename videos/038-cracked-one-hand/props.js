// 038 props: the objects and textures the places share.
//   people looks      UNGER_OLD, UNGER_YOUNG, UNGER_MID, BOY, MOTHER, AUNT1, AUNT2, MIL (mother-in-law), HOST
//   handModel()       the hero: a giant glossy articulated hand on a stand (artist's-mannequin style), seen from the back,
//                     with knuckle balls, three jointed phalanges a finger, brass pins, nails, a thumb, a wrist cuff, a base
//   crackAt(t, pops)  how far the fingers curl, how far each knuckle pulls, and whether it pops, as a pure function of t
//   roomShell()       floor, back wall with windows, side walls, dado, skirting, ceiling with light panels
//   flipPad()         a big tear-off pad on the wall whose page number is a pure function of t (DAY n, YEAR n)
//   letterTex()       Unger's 1998 letter to the journal; reportTex() its results, both hands side by side
//   photoTex()        the framed old photograph of a mother and her boy
// Everything is built once; the places move it as a pure function of time.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { glint } from '@kit/toy/fx.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const sm = (x) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const FONT = 'Poppins, "Arial Black", sans-serif';
export const LEFT_C = '#e8743a', RIGHT_C = '#2f8fc0'; // the two hands' colours, the same in every place

// ---- the people (stick figures, not likenesses) ----
export const UNGER_OLD = { costume: { kind: 'suit', jacket: '#7a5a3c', shirt: '#eef2f6', tie: '#2f5d8a' }, hair: 'side', hairColor: '#d8d4ce', glasses: true, wrinkles: true };
export const UNGER_MID = { costume: { kind: 'suit', jacket: '#3d4a66', shirt: '#f4efe2', tie: '#b5342c' }, hair: 'side', hairColor: '#4a3020' };
export const UNGER_YOUNG = { costume: { kind: 'plain', color: '#e8b44a', button: '#fbf7ee' }, hair: 'side', hairColor: '#3a2618' };
export const BOY = { D: 0.44, costume: { kind: 'overalls', denim: '#3f6fb0', shirt: '#e9d9b8' }, hair: 'tuft', hairColor: '#4a3020', freckles: true };
export const MOTHER = { costume: { kind: 'dress', color: '#c45a5a', print: '#f6e6c8', cardigan: '#5f7fb0' }, hair: 'bun', hairColor: '#5b3a26' };
export const AUNT1 = { costume: { kind: 'dress', color: '#6a8f5a', print: '#f3e6c8', cardigan: '#c9a24a' }, hair: 'bun', hairColor: '#7a5a3c', wrinkles: true };
export const AUNT2 = { costume: { kind: 'dress', color: '#8a5aa0', print: '#f6e6c8', cardigan: false }, hair: 'short', hairColor: '#2b2420', glasses: true };
export const MIL = { costume: { kind: 'dress', color: '#2f6f7a', print: '#f6d68a', cardigan: '#b0485a' }, hair: 'bun', hairColor: '#b9b2a8', glasses: true, wrinkles: true };
export const HOST = { costume: { kind: 'suit', jacket: '#1f2330', shirt: '#f6f3ec', tie: '#c44140' }, hair: 'short', hairColor: '#5b3a26', moustache: true };

// A grip `spin` that keeps a held prop upright in its holder's own frame (tilted by rx about the holder's x)
const _uq = new THREE.Quaternion(), _uq2 = new THREE.Quaternion(), _ue = new THREE.Euler();
export const upright = (actor, pos, rx = 0, ry = 0) => (p) => {
  p.parent.updateWorldMatrix(true, false);
  const inv = p.parent.getWorldQuaternion(_uq2).invert();
  actor.g.getWorldQuaternion(_uq);
  p.position.set(...pos).applyQuaternion(_uq).applyQuaternion(inv);
  p.quaternion.copy(inv.multiply(_uq.multiply(new THREE.Quaternion().setFromEuler(_ue.set(rx, ry, 0)))));
};
// a held card with a picture on it and the ink line
export function heldCard(tex, w = 0.3, h = 0.22) {
  const g = new THREE.Group();
  g.add(ink(M(rbox(w + 0.02, h + 0.02, 0.012, 0.004), matte('#f6f1e2', 0.7)), 0.01));
  g.add(M(new THREE.PlaneGeometry(w, h), mapped(tex, 0.7), { at: [0, 0, 0.0075], cast: false }));
  return g;
}
// a potted plant: a glazed pot and a clump of glossy leaves
export function plant(seed = 1, s = 1, pot = '#c9733a') {
  const g = new THREE.Group(), r = rng(seed);
  g.add(M(lathe([[0, 0], [0.13, 0], [0.17, 0.26], [0.19, 0.28], [0.19, 0.31], [0, 0.31]].map(([a, b]) => [a * s, b * s]), 24), paint(pot)));
  const lm = paint('#4f8a4a', { roughness: 0.35 }), lm2 = paint('#6aa45a', { roughness: 0.35 });
  for (let i = 0; i < 14; i++) {
    const a = r() * TAU, tilt = 0.3 + r() * 0.7, L = (0.35 + r() * 0.3) * s;
    const leaf = M(new THREE.SphereGeometry(1, 10, 6), i % 2 ? lm : lm2);
    leaf.scale.set(0.06 * s, L * 0.5, 0.025 * s);
    const p = new THREE.Group();
    p.position.y = 0.28 * s;
    p.rotation.set(Math.cos(a) * tilt, a, Math.sin(a) * tilt);
    leaf.position.y = L * 0.45;
    p.add(leaf);
    g.add(p);
  }
  return g;
}
// an armchair: padded seat, back and rolled arms on short legs
export function armchair(color = '#7a3b34') {
  const g = new THREE.Group(), up = paint(color, { roughness: 0.55, clearcoat: 0.2 }), wd = F.wood(F.WALNUT, 61);
  g.add(M(rbox(0.85, 0.22, 0.8, 0.08), up, { at: [0, 0.32, 0] }), M(rbox(0.7, 0.12, 0.62, 0.06), up, { at: [0, 0.48, 0.05] }));
  g.add(M(rbox(0.85, 0.62, 0.2, 0.09), up, { at: [0, 0.68, -0.32] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.17, 0.34, 0.78, 0.08), up, { at: [s * 0.36, 0.52, 0] }), M(cyl(0.085, 0.78, 16), up, { at: [s * 0.36, 0.68, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(cyl(0.03, 0.2, 10, 0.02), wd, { at: [x * 0.35, 0.1, z * 0.32] }));
  return g;
}

// ---- the hero: a giant articulated hand-------------------------------------------------------------
// Built standing on y = 0 at scale 1 (about 2.25 tall), the BACK of the hand toward +z, fingers up. side 'L': the thumb is
// at +x (a left hand seen from its back); 'R' mirrors it. pose(curl[4], pull[4]) bends each finger toward the palm (away
// from +z) and pulls its first bone out of the knuckle. userData.knuckle(i) and tip(i) give points in the hand's own space.
const FINGERS = [{ x: 0.225, len: 0.95 }, { x: 0.075, len: 1.05 }, { x: -0.075, len: 1.0 }, { x: -0.225, len: 0.8 }]; // index..little, for side L
const PH = [0.36, 0.23, 0.18]; // phalanx lengths at len 1
const KY = 1.5; // knuckle height
export function handModel({ color = LEFT_C, side = 'L', label = 'LEFT', joint = '#f4ead6' } = {}) {
  const g = new THREE.Group(), sx = side === 'L' ? 1 : -1;
  const body = paint(color, { roughness: 0.22 }), jm = paint(joint, { roughness: 0.28 }), br = brass(0.18), nail = paint('#f8dcd2', { roughness: 0.15 });
  // base: a turned walnut plinth, a brass ring, a brass rod up into the wrist
  g.add(M(lathe([[0, 0], [0.36, 0], [0.38, 0.03], [0.36, 0.09], [0.28, 0.12], [0.26, 0.15], [0, 0.15]], 40), F.wood(F.WALNUT, 7)));
  g.add(M(new THREE.TorusGeometry(0.37, 0.018, 8, 40), br, { at: [0, 0.07, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.035, 0.5, 12), br, { at: [0, 0.4, 0] }), M(cyl(0.07, 0.05, 16), br, { at: [0, 0.17, 0] }));
  // the name plate on the plinth's front
  g.add(M(new THREE.PlaneGeometry(0.34, 0.07), mapped(canvasTex(512, 106, (c, w, h) => {
    c.fillStyle = '#1a1d22'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f2c86a'; c.font = `800 72px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, w / 2, h / 2 + 4);
  }), 0.4, { metalness: 0.2 }), { at: [0, 0.075, 0.372], rot: [-0.12, 0, 0], cast: false }));
  // wrist: an oval column with a coloured cuff, a brass band and screws
  const wrist = M(cyl(0.2, 0.34, 28), body, { at: [0, 0.77, 0] });
  wrist.scale.z = 0.62;
  g.add(wrist);
  const cuff = M(cyl(0.215, 0.09, 28), paint('#f6efe0', { roughness: 0.3 }), { at: [0, 0.68, 0] });
  cuff.scale.z = 0.64;
  g.add(cuff);
  const bandM = M(new THREE.TorusGeometry(0.205, 0.018, 8, 36), br, { at: [0, 0.92, 0], rot: [Math.PI / 2, 0, 0] });
  bandM.scale.y = 0.63;
  g.add(bandM);
  for (const a of [-0.7, 0, 0.7]) g.add(M(cyl(0.018, 0.012, 10), steel(0.2), { at: [Math.sin(a) * 0.205, 0.68, Math.cos(a) * 0.135], rot: [Math.PI / 2, 0, -a] }));
  // palm, a rounded slab; on its back four tendon ridges and a round sticker with the side's letter
  g.add(M(rbox(0.64, 0.62, 0.24, 0.1, 4), body, { at: [0, 1.2, 0] }));
  for (const f of FINGERS) g.add(M(rbox(0.05, 0.46, 0.04, 0.02), body, { at: [sx * f.x * 0.9, 1.22, 0.118] }));
  g.add(M(new THREE.CircleGeometry(0.085, 32), mapped(canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#fbf7ee'; c.beginPath(); c.arc(64, 64, 62, 0, TAU); c.fill();
    c.fillStyle = color; c.font = `800 86px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label[0], 64, 70);
  }), 0.4), { at: [0, 1.1, 0.142], cast: false }));
  // thumb: from low on the thumb side, two bones and a joint ball, angled out
  const thumb = new THREE.Group();
  at(thumb, sx * 0.3, 1.02, 0.0);
  thumb.rotation.z = -sx * 0.75;
  thumb.rotation.x = -0.25;
  g.add(thumb);
  thumb.add(M(new THREE.SphereGeometry(0.085, 18, 12), jm), M(new THREE.CapsuleGeometry(0.068, 0.22, 6, 14), body, { at: [0, 0.18, 0] }));
  thumb.add(M(new THREE.SphereGeometry(0.07, 16, 10), jm, { at: [0, 0.34, 0] }), M(new THREE.CapsuleGeometry(0.062, 0.16, 6, 14), body, { at: [0, 0.47, 0] }));
  thumb.add(M(rbox(0.07, 0.08, 0.02, 0.01), nail, { at: [0, 0.52, 0.055] }));
  // fingers: a pivot at each knuckle, three bones, joint balls with brass pins, a nail on the tip
  const fingers = FINGERS.map((f) => {
    const kx = sx * f.x, L = PH.map((p) => p * f.len);
    g.add(M(new THREE.SphereGeometry(0.078, 20, 14), jm, { at: [kx, KY, 0.03] })); // the knuckle ball, proud on the back
    for (const s of [-1, 1]) g.add(M(cyl(0.022, 0.012, 10), br, { at: [kx + s * 0.07, KY, 0.03], rot: [0, 0, Math.PI / 2] }));
    const root = new THREE.Group();
    root.position.set(kx, KY, 0.0);
    g.add(root);
    const segs = [];
    let parent = root;
    L.forEach((len, k) => {
      const s = new THREE.Group();
      if (k > 0) s.position.y = L[k - 1];
      parent.add(s);
      const r = 0.064 - k * 0.006;
      s.add(M(new THREE.CapsuleGeometry(r, Math.max(0.01, len - r * 1.2), 6, 14), body, { at: [0, len / 2, 0] }));
      if (k < 2) {
        s.add(M(new THREE.SphereGeometry(r * 1.06, 16, 10), jm, { at: [0, len, 0] }));
        for (const q of [-1, 1]) s.add(M(cyl(0.016, 0.01, 8), br, { at: [q * r * 1.04, len, 0], rot: [0, 0, Math.PI / 2] }));
      } else s.add(M(rbox(r * 1.3, len * 0.42, 0.02, 0.008), nail, { at: [0, len * 0.66, r * 0.88] }));
      segs.push(s);
      parent = s;
    });
    return { root, segs, L, kx };
  });
  const pose = (curl, pull) => {
    fingers.forEach((f, i) => {
      const c = curl[i] ?? 0, p = pull[i] ?? 0;
      f.root.position.y = KY + p * 0.07;
      f.segs[0].rotation.x = -1.0 * c;
      f.segs[1].rotation.x = -1.25 * c;
      f.segs[2].rotation.x = -0.8 * c;
    });
  };
  pose([0, 0, 0, 0], [0, 0, 0, 0]);
  g.userData = {
    pose, side,
    knuckle: (i) => [sx * FINGERS[i].x, KY + 0.02, 0.1],
    tip: (i) => [sx * FINGERS[i].x, KY + PH.reduce((a, b) => a + b, 0) * FINGERS[i].len, 0],
  };
  return g;
}
// The crack of one hand at t: for each pop time, the fingers curl in over 0.45 s, then each knuckle pops in turn
// (index first, 0.07 s apart), the bone jumps out a little and the fingers relax. Returns { curl[4], pull[4], popT[] }.
export const POP_STEP = 0.07;
export function crackAt(t, pops, { fingers = [0, 1, 2, 3], depth = 0.75 } = {}) {
  const curl = [0, 0, 0, 0], pull = [0, 0, 0, 0];
  for (const p of pops) {
    for (const i of fingers) {
      const pi = p + i * POP_STEP;
      const up = sm(seg(t, p - 0.45, p - 0.05)), down = 1 - sm(seg(t, pi + 0.05, pi + 0.55));
      curl[i] = Math.max(curl[i], depth * Math.min(up, down));
      if (t >= pi) pull[i] = Math.max(pull[i], Math.exp(-(t - pi) * 7) * (t - pi < 0.03 ? (t - pi) / 0.03 : 1));
    }
  }
  return { curl, pull };
}
// every knuckle's pop time for a list of crack times, for glints and (later) sounds
export const popTimes = (pops, fingers = [0, 1, 2, 3]) => pops.flatMap((p) => fingers.map((i) => p + i * POP_STEP));

// A knuckle pop you can see: a star glint and a thin ring that opens and fades, facing +z (the cameras' side).
// list: [{ t, pos: [x, y, z] or (t) => [x, y, z], size }]. update(t) is a pure function of t.
export function popFx(list) {
  const g = new THREE.Group();
  const stars = glint(list.map((p) => ({ at: p.pos, size: (p.size ?? 0.3) * 1.2, t0: p.t, dur: 0.3, color: '#fff6dc', gain: 6 })));
  g.add(stars.g);
  const ringGeo = new THREE.TorusGeometry(1, 0.05, 6, 40);
  const rings = list.map((p) => {
    const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#fff1cc', transparent: true, depthWrite: false, fog: false }));
    if (typeof p.pos !== 'function') m.position.set(p.pos[0], p.pos[1], p.pos[2] + 0.04);
    m.renderOrder = 6;
    m.visible = false;
    g.add(m);
    return { m, p };
  });
  return {
    g,
    update(t) {
      stars.update(t);
      for (const { m, p } of rings) {
        const u = (t - p.t) / 0.32;
        m.visible = u >= 0 && u < 1;
        if (!m.visible) continue;
        if (typeof p.pos === 'function') { const q = p.pos(t); m.position.set(q[0], q[1], q[2] + 0.04); }
        m.scale.setScalar((p.size ?? 0.3) * (0.25 + 0.75 * Math.sqrt(u)));
        m.material.opacity = 0.85 * (1 - u);
      }
    },
  };
}

// ---- a room ----------------------------------------------------------------------------------------
export function roomShell({ x0 = -4.5, x1 = 4.5, back = -3, front = 5, h = 3.1, wall = '#e6d6b8', dado = '#8a5a3c', floor = '#a56c38', floor2 = null, windows = [], view = null, ceiling = '#f2ead8', seed = 1, panels = true, boards = true } = {}) {
  const g = new THREE.Group();
  const tex = boards
    ? F.woodTex(floor, seed, [(x1 - x0) / 2.2, (front - back) / 2.2])
    : canvasTex(256, 256, (c, w, hh) => {
      c.fillStyle = floor; c.fillRect(0, 0, w, hh);
      c.fillStyle = floor2 || floor; c.fillRect(0, 0, w / 2, hh / 2); c.fillRect(w / 2, hh / 2, w / 2, hh / 2);
      const r = rng(seed); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(80,80,70,${0.05 + r() * 0.07})`; c.fillRect(r() * w, r() * hh, 2 + r() * 3, 2); }
      c.strokeStyle = 'rgba(70,74,70,0.3)'; c.lineWidth = 3; c.strokeRect(0, 0, w, hh); c.strokeRect(0, 0, w / 2, hh / 2);
    }, { repeat: [(x1 - x0) / 1.0, (front - back) / 1.0] });
  g.add(M(new THREE.PlaneGeometry(x1 - x0, front - back), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2 }), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (back + front) / 2], cast: false }));
  const wm = paint(wall, { roughness: 0.75, clearcoat: 0.05 }), dm = paint(dado, { roughness: 0.5, clearcoat: 0.3 });
  const box = (a, b, y0, y1, z0, z1, m) => g.add(M(new THREE.BoxGeometry(b - a, y1 - y0, z1 - z0), m, { at: [(a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2] }));
  const T = 0.2;
  const holes = [...windows].sort((a, b) => a.x - b.x);
  let cx = x0 - T;
  for (const wdw of holes) {
    const a = wdw.x - wdw.w / 2, b = wdw.x + wdw.w / 2;
    box(cx, a, 0, h, back - T, back, wm);
    box(a, b, 0, wdw.y0, back - T, back, wm);
    box(a, b, wdw.y1, h, back - T, back, wm);
    cx = b;
  }
  box(cx, x1 + T, 0, h, back - T, back, wm);
  box(x0 - T, x0, 0, h, back, front, wm);
  box(x1, x1 + T, 0, h, back, front, wm);
  // wainscot panels below a rail, skirting, a picture rail and a ceiling
  g.add(M(new THREE.PlaneGeometry(x1 - x0, 0.95), dm, { at: [(x0 + x1) / 2, 0.475, back + 0.004], cast: false }));
  for (let x = x0 + 0.5; x < x1 - 0.3; x += 0.9) g.add(M(rbox(0.7, 0.62, 0.02, 0.01), paint(dado, { roughness: 0.45, clearcoat: 0.4 }), { at: [x + 0.2, 0.5, back + 0.012], cast: false }));
  for (const s of [x0, x1]) g.add(M(new THREE.PlaneGeometry(front - back, 0.95), dm, { at: [s + (s === x0 ? 0.004 : -0.004), 0.475, (back + front) / 2], rot: [0, s === x0 ? Math.PI / 2 : -Math.PI / 2, 0], cast: false }));
  g.add(M(rbox(x1 - x0, 0.12, 0.03, 0.008), paint('#4a3020', { roughness: 0.4 }), { at: [(x0 + x1) / 2, 0.06, back + 0.015], cast: false }));
  g.add(M(rbox(x1 - x0, 0.05, 0.04, 0.008), paint('#f6efe0', { roughness: 0.4 }), { at: [(x0 + x1) / 2, 0.96, back + 0.02], cast: false }));
  g.add(M(rbox(x1 - x0, 0.04, 0.03, 0.008), paint('#f6efe0', { roughness: 0.4 }), { at: [(x0 + x1) / 2, h - 0.3, back + 0.015], cast: false }));
  g.add(M(new THREE.PlaneGeometry(x1 - x0 + 0.4, front - back), matte(ceiling, 0.9), { rot: [Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, h, (back + front) / 2], cast: false }));
  if (panels) for (let x = x0 + 1.5; x < x1 - 0.5; x += 3) for (let z = back + 1.2; z < front - 0.5; z += 2.6) g.add(M(rbox(1.0, 0.04, 0.3, 0.01), glow('#fff4e0', 1.3), { at: [x, h - 0.02, z], cast: false }));
  for (const wdw of holes) {
    const ww = wdw.w, wh = wdw.y1 - wdw.y0, wy = (wdw.y0 + wdw.y1) / 2;
    if (view) g.add(M(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: view, fog: false }), { at: [wdw.x, wy, back - T - 0.02], cast: false }));
    const fm = paint('#f6efe0', { roughness: 0.4 });
    for (const dx of [-ww / 2, 0, ww / 2]) g.add(M(rbox(0.05, wh, 0.06, 0.01), fm, { at: [wdw.x + dx, wy, back - 0.05] }));
    for (const dy of [-wh / 2, wh * 0.1, wh / 2]) g.add(M(rbox(ww, 0.05, 0.06, 0.01), fm, { at: [wdw.x, wy + dy, back - 0.05] }));
    g.add(M(rbox(ww + 0.2, 0.05, 0.22, 0.01), fm, { at: [wdw.x, wdw.y0, back + 0.05] }));
    // curtains either side, gathered
    if (wdw.curtain) for (const s of [-1, 1]) {
      const cg = new THREE.Group();
      for (let k = 0; k < 4; k++) cg.add(M(cyl(0.06, wh + 0.4, 10), paint(wdw.curtain, { roughness: 0.7, clearcoat: 0.1 }), { at: [k * 0.1 * s, 0, 0] }));
      at(cg, wdw.x + s * (ww / 2 + 0.12), wy + 0.1, back + 0.12);
      g.add(cg);
      g.add(M(cyl(0.02, ww + 0.9, 8), brass(0.25), { at: [wdw.x, wdw.y1 + 0.2, back + 0.12], rot: [0, 0, Math.PI / 2] }));
    }
  }
  const wallAt = (x, y, o, dz = 0) => { o.position.set(x, y, back + dz); g.add(o); return o; };
  return { g, wall: wallAt };
}
// what a window looks out on: sky over rooftops and trees (our own, no real place)
export function streetView(seed = 9, { top = '#8fc2ea', low = '#f3e9d2' } = {}) {
  return canvasTex(512, 340, (c, w, h) => {
    const sk = c.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, top); sk.addColorStop(1, low); c.fillStyle = sk; c.fillRect(0, 0, w, h);
    const r = rng(seed);
    for (let i = 0; i < 9; i++) { const bw = 50 + r() * 50, bh = 60 + r() * 70, x = i * 62 - 20; c.fillStyle = ['#c9a88a', '#b9b2a6', '#d8c3a8', '#a99088'][i % 4]; c.fillRect(x, h - bh, bw, bh); c.fillStyle = '#8a4a3a'; c.beginPath(); c.moveTo(x - 6, h - bh); c.lineTo(x + bw / 2, h - bh - 30); c.lineTo(x + bw + 6, h - bh); c.fill(); c.fillStyle = 'rgba(60,90,120,0.45)'; for (let y = h - bh + 14; y < h - 14; y += 26) for (let xx = x + 8; xx < x + bw - 14; xx += 22) c.fillRect(xx, y, 10, 14); }
    for (let i = 0; i < 10; i++) { c.fillStyle = ['#5f8a4c', '#4e7a40', '#6f9a54'][i % 3]; c.beginPath(); c.arc(i * 58 + r() * 20, h - 6, 24 + r() * 16, 0, TAU); c.fill(); }
  });
}

// ---- a tear-off pad on the wall --------------------------------------------------------------------
// num(t) gives the page number; on each change the old page flips up and over its top edge in 0.22 s.
// word: 'DAY' or 'YEAR' (a function of t is allowed). Pages are made as needed and cached.
export function flipPad({ w = 0.9, h = 1.1, word = 'DAY', num = () => 1, color = '#c44140' } = {}) {
  const g = new THREE.Group(), texes = new Map();
  const texFor = (wd, n) => {
    const k = wd + n;
    if (!texes.has(k)) texes.set(k, canvasTex(256, 312, (c, W, H) => {
      c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, W, H);
      c.fillStyle = color; c.fillRect(0, 0, W, 78);
      c.fillStyle = '#ffffff'; c.font = `800 52px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(wd, W / 2, 42);
      c.fillStyle = '#2a2430'; c.font = `800 ${n >= 10 ? 150 : 170}px ${FONT}`; c.fillText(String(n), W / 2, 200);
      c.strokeStyle = 'rgba(42,36,48,0.15)'; c.lineWidth = 4; c.strokeRect(2, 2, W - 4, H - 4);
    }));
    return texes.get(k);
  };
  // backing board, rings, the page under, the page flipping
  g.add(M(rbox(w + 0.12, h + 0.2, 0.05, 0.02), F.wood(F.OAK, 41), { at: [0, -h / 2, 0.025] }));
  for (const x of [-w * 0.3, 0, w * 0.3]) g.add(M(new THREE.TorusGeometry(0.035, 0.01, 6, 14), brass(0.2), { at: [x, -0.02, 0.07] }));
  const under = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: 0.8 }));
  under.position.set(0, -h / 2 - 0.04, 0.056);
  g.add(under);
  const hinge = new THREE.Group();
  hinge.position.set(0, -0.04, 0.062);
  g.add(hinge);
  const pg = new THREE.PlaneGeometry(w, h);
  pg.translate(0, -h / 2, 0);
  const page = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ roughness: 0.8 }));
  page.add(new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: '#efe8d6', roughness: 0.8, side: THREE.BackSide })));
  hinge.add(page);
  return {
    g,
    update(t) {
      const n = Math.floor(num(t)), wd = typeof word === 'function' ? word(t) : word;
      under.material.map = texFor(wd, n);
      under.material.needsUpdate = true;
      // when did the page last change? search back up to 0.22 s (a pure function of t)
      let fl = 1;
      if (Math.floor(num(t - 0.22)) < n) {
        let a = t - 0.22, b = t;
        for (let i = 0; i < 10; i++) { const c = (a + b) / 2; if (Math.floor(num(c)) < n) a = c; else b = c; }
        fl = (t - b) / 0.22;
      }
      page.visible = fl < 1;
      if (page.visible) { page.material.map = texFor(wd, Math.max(1, n - 1)); page.material.needsUpdate = true; hinge.rotation.x = -Math.PI * 0.92 * sm(fl); }
    },
  };
}

// ---- paper -----------------------------------------------------------------------------------------
const INKC = '#2a2430';
const lines = (c, x, y, w, n, step, r) => { c.fillStyle = 'rgba(42,36,48,0.55)'; for (let i = 0; i < n; i++) c.fillRect(x, y + i * step, w * (0.7 + r() * 0.3), step * 0.32); };
// the letter: journal header, title, a block of typed lines
export function letterTex() {
  return canvasTex(512, 680, (c, w, h) => {
    const r = rng(5);
    c.fillStyle = '#f6f1e2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2f5d8a'; c.fillRect(0, 0, w, 62);
    c.fillStyle = '#ffffff'; c.font = `800 26px ${FONT}`; c.textAlign = 'center'; c.fillText('ARTHRITIS & RHEUMATISM', w / 2, 32); c.font = `700 18px ${FONT}`; c.fillText('MAY 1998  ·  LETTERS', w / 2, 54);
    c.fillStyle = INKC; c.font = `800 34px ${FONT}`;
    ['DOES KNUCKLE', 'CRACKING LEAD', 'TO ARTHRITIS OF', 'THE FINGERS?'].forEach((s, i) => c.fillText(s, w / 2, 122 + i * 40));
    c.font = `700 22px ${FONT}`; c.fillText('Donald L. Unger', w / 2, 300);
    lines(c, 44, 340, w - 88, 13, 24, r);
  });
}
// the results: two hands drawn side by side, each with its verdict
export function reportTex() {
  return canvasTex(768, 560, (c, w, h) => {
    const r = rng(8);
    c.fillStyle = '#f6f1e2'; c.fillRect(0, 0, w, h);
    c.fillStyle = INKC; c.font = `800 40px ${FONT}`; c.textAlign = 'center'; c.fillText('RESULTS', w / 2, 58);
    const handAt = (x, col, mirror, name) => {
      c.save(); c.translate(x, 330); c.scale(mirror ? -1 : 1, 1);
      c.fillStyle = col; c.strokeStyle = INKC; c.lineWidth = 6;
      c.beginPath(); c.roundRect(-70, -60, 140, 150, 30); c.fill(); c.stroke();
      [[-52, 0.8], [-18, 1.0], [18, 0.95], [52, 0.72]].forEach(([fx, k]) => { c.beginPath(); c.roundRect(fx - 15, -60 - 120 * k, 30, 130 * k, 15); c.fill(); c.stroke(); });
      c.save(); c.translate(70, 30); c.rotate(-0.7); c.beginPath(); c.roundRect(-14, -90, 28, 100, 14); c.fill(); c.stroke(); c.restore();
      c.restore();
      c.fillStyle = INKC; c.font = `800 30px ${FONT}`; c.fillText(name, x, 470);
      c.font = `700 22px ${FONT}`; c.fillText('no arthritis', x, 505);
    };
    handAt(w * 0.27, LEFT_C, false, 'LEFT');
    handAt(w * 0.73, RIGHT_C, true, 'RIGHT');
    c.fillStyle = INKC; c.font = `800 80px ${FONT}`; c.fillText('=', w / 2, 330);
    lines(c, 40, 92, w - 80, 2, 22, r);
  });
}
// an old sepia photograph: a mother with her small boy
export function photoTex() {
  return (c, w, h) => {
    c.fillStyle = '#d9c4a0'; c.fillRect(0, 0, w, h);
    const gr = c.createRadialGradient(w / 2, h * 0.4, 10, w / 2, h / 2, w * 0.8); gr.addColorStop(0, 'rgba(255,240,210,0.6)'); gr.addColorStop(1, 'rgba(90,60,30,0.5)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#6a4a30';
    c.beginPath(); c.arc(w * 0.4, h * 0.3, w * 0.11, 0, TAU); c.fill(); // mother's head
    c.beginPath(); c.arc(w * 0.4, h * 0.2, w * 0.07, 0, TAU); c.fill(); // bun
    c.beginPath(); c.moveTo(w * 0.24, h); c.quadraticCurveTo(w * 0.4, h * 0.3, w * 0.56, h); c.fill();
    c.beginPath(); c.arc(w * 0.66, h * 0.58, w * 0.08, 0, TAU); c.fill(); // boy
    c.beginPath(); c.moveTo(w * 0.55, h); c.quadraticCurveTo(w * 0.66, h * 0.62, w * 0.77, h); c.fill();
    c.strokeStyle = '#f3e6c8'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
  };
}
export { G, M, at, rbox, cyl, lathe, pipe, F, paint, matte, mapped, brass, steel, glass, glow, canvasTex, rng, ink };
