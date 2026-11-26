// The props of 009: the glass drop (the story's object) and the court it is shown in.
//   dropGeo / makeDrop   a Prince Rupert's drop: fat round head, long thin curling tail, in clear glass with glints
//   throne, canopy       the hero of the court: gilt frame, velvet, studs, finials, lion heads, crest, tassels, footstool
//   anvil, sledge        the strong man's anvil on its banded stump, and his sledgehammer (held, so it gets the ink line)
//   candelabrum, tapestry, column, cushion, bench, wig, crown
// Everything is geometry and canvas textures made in code. Nothing is imported.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { paint, metal, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink, charMat, GOLD } from '@kit/toy/mat.js';
import { M, G, at, lathe, pipe, rbox, cyl, rivets, scatter, rng } from '@kit/toy/parts.js';
import { xrayMat } from '@kit/toy/labels.js';
import * as F from '@kit/toy/furniture.js';

export const gold = (rough = 0.22) => metal(GOLD, rough);
export const VELVET = '#8e1c2a', VELVET_D = '#5e1019';
export const velvet = (c = VELVET) => matte(c, 0.62);

// ---- the drop -------------------------------------------------------------------------
// Profile: the head is a ball of radius R; the tail tapers away along -x to a hair-thin tip `len` from the head's
// centre and curls sideways (+z) by `curl` at its tip. The head's centre is at the origin, its front at x = +R.
export function dropR(x, R, len) {
  if (x >= -0.75 * R) return Math.sqrt(Math.max(0, R * R - x * x));
  const s = Math.max(0, (x + len) / (len - 0.75 * R)); // 0 at the tip, 1 where it joins the head
  return R * (0.035 + 0.63 * Math.pow(s, 2.2));
}
export const dropCurl = (x, R, len, curl) => (x < -0.75 * R ? curl * ((-x - 0.75 * R) / (len - 0.75 * R)) ** 2 : 0);
// The axis point of the drop at x (with the curl), for anything that rides along it (a crack front, a pinch).
export const dropAxis = (x, R, len, curl) => [x, 0, dropCurl(x, R, len, curl)];
export function dropGeo(R = 0.035, len = 0.26, curl = 0.05, { seg = 40, rings = 90, phi = Math.PI * 2, phi0 = 0, from = -len } = {}) {
  const pts = [];
  for (let i = 0; i <= rings; i++) {
    const u = i / rings, x = from + (R - from) * (1 - (1 - u) ** 1.6); // more rings near the head
    pts.push(new THREE.Vector2(Math.max(1e-4, dropR(x, R, len)), x));
  }
  pts[pts.length - 1].x = 1e-4;
  const g = new THREE.LatheGeometry(pts, seg, phi0, phi);
  g.rotateZ(-Math.PI / 2); // the lathe axis (y) becomes +x: head front at +x
  g.rotateX(Math.PI / 2); // the seam goes under
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + dropCurl(p.getX(i), R, len, curl));
  g.computeVertexNormals();
  return g;
}
// The drop itself: clear glass, with a faint inner shell so the glass has thickness and a bright rim.
export function makeDrop({ R = 0.035, len = 0.26, curl = 0.05, color = '#d6eef8' } = {}) {
  const g = new THREE.Group();
  const geo = dropGeo(R, len, curl);
  const outer = M(geo, glass(color, 0.38), { cast: false });
  const inner = M(geo, new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.18, side: THREE.BackSide, depthWrite: false, envMapIntensity: 2.4 }), { cast: false, scale: 0.86 });
  outer.renderOrder = 3;
  inner.renderOrder = 2;
  // a bright rim (the edge of the glass catching the light), so clear glass still reads against a white face
  const rim = M(geo, xrayMat('#e6f6ff', { gain: 1.25, fill: 0.03 }), { cast: false, receive: false });
  rim.renderOrder = 4;
  g.add(inner, outer, rim);
  // a little light caught inside the head (a caustic), so it reads as glass and not as a bubble
  g.add(M(new THREE.SphereGeometry(R * 0.18, 12, 8), glow('#ffffff', 1.6), { at: [R * 0.32, R * 0.42, R * 0.3], cast: false }));
  g.add(M(new THREE.SphereGeometry(R * 0.1, 10, 6), glow('#bfe6ff', 1.3), { at: [-R * 0.4, -R * 0.38, -R * 0.25], cast: false }));
  g.userData = { R, len, curl, head: [0, 0, 0], tip: dropAxis(-len, R, len, curl), axis: (x) => dropAxis(x, R, len, curl) };
  return g;
}

// ---- hair and regalia for the 1660s (they sit on an actor's head: actor.head) -------------------------------------
// A full-bottomed periwig: a cap of curls over the crown that falls in ringlets past the shoulders, leaving the face.
export function wig(actor, color = '#2a1d18', { length = 1.25, full = 1 } = {}) {
  const R = actor.spec.headR, r = rng(color.length * 13 + Math.round(length * 10));
  const parts = [];
  const cap = new THREE.SphereGeometry(R * 1.07, 32, 16, 0, Math.PI * 2, 0, 1.2);
  cap.rotateX(-0.42);
  parts.push(cap);
  // ringlets: rows of balls round the back and sides (the face, +z, stays clear), hanging lower toward the back
  const rows = 5;
  for (let row = 0; row < rows; row++) {
    const y = R * (0.5 - row * (length / (rows - 1))), n = 10 + Math.round(full * 2);
    for (let i = 0; i < n; i++) {
      const a = (-0.6 + (1.2 * i) / (n - 1)) * Math.PI + (row % 2) * 0.1; // from one cheek round the back to the other
      const out = R * (0.98 + 0.03 * row);
      const s = R * (0.2 + 0.04 * r() + 0.012 * row) * full;
      const b = new THREE.SphereGeometry(s, 12, 8);
      b.translate(Math.sin(a + Math.PI) * out, y + (r() - 0.5) * R * 0.06, Math.cos(a + Math.PI) * out - R * 0.04 * row);
      parts.push(b);
    }
  }
  const geo = mergeGeometries(parts.map((p) => { p.deleteAttribute('uv'); return p; }));
  const m = new THREE.Mesh(geo, charMat({ color, tone: 0.84 }));
  m.castShadow = true;
  ink(m, actor.spec.D * 0.026, R * 0.4);
  actor.head.add(m);
  return m;
}
// A small gold crown with a velvet cap, jewels and a cross.
export function crown(actor) {
  const R = actor.spec.headR, g = new THREE.Group(), lw = actor.spec.D * 0.022;
  const band = M(cyl(R * 0.62, R * 0.24, 28, R * 0.66), gold(0.2), { at: [0, 0, 0] });
  ink(band, lw);
  g.add(band);
  g.add(ink(M(new THREE.SphereGeometry(R * 0.6, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), velvet('#9e1f30'), { at: [0, R * 0.05, 0], scale: [1, 0.75, 1] }), lw));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, tall = i % 2 === 0;
    const p = M(new THREE.ConeGeometry(R * 0.09, R * (tall ? 0.36 : 0.22), 6), gold(0.2), { at: [Math.sin(a) * R * 0.64, R * (tall ? 0.28 : 0.21), Math.cos(a) * R * 0.64] });
    ink(p, lw * 0.7);
    g.add(p);
    if (tall) g.add(M(new THREE.SphereGeometry(R * 0.05, 8, 6), gold(0.15), { at: [Math.sin(a) * R * 0.64, R * 0.47, Math.cos(a) * R * 0.64] }));
    g.add(M(new THREE.SphereGeometry(R * 0.055, 10, 6), paint(i % 2 ? '#1d5fbf' : '#d1192f', { roughness: 0.1 }), { at: [Math.sin(a) * R * 0.665, 0, Math.cos(a) * R * 0.665] }));
  }
  const cross = G(M(rbox(R * 0.06, R * 0.22, R * 0.06, R * 0.01), gold(0.2)), M(rbox(R * 0.16, R * 0.06, R * 0.06, R * 0.01), gold(0.2), { at: [0, R * 0.03, 0] }));
  cross.position.y = R * 0.6;
  g.add(cross);
  g.position.set(0, R * 0.92, -R * 0.04);
  g.rotation.x = -0.12;
  actor.head.add(g);
  return g;
}
// The guard's steel morion: a crested helmet with an upturned brim.
export function morion(actor) {
  const R = actor.spec.headR, lw = actor.spec.D * 0.022, g = new THREE.Group();
  const mat = paint('#c3cacf', { roughness: 0.28, metalness: 0.2, clearcoat: 0.8 });
  g.add(ink(M(lathe([[1.0, 0.28], [1.05, 0.3], [1.02, 0.45], [0.86, 0.8], [0.5, 1.02], [0, 1.08]].map(([a, b]) => [a * R, b * R]), 36), mat), lw));
  const brim = new THREE.Shape();
  brim.absellipse(0, 0, R * 1.38, R * 1.12, 0, Math.PI * 2);
  const hole = new THREE.Path();
  hole.absellipse(0, 0, R * 1.0, R * 1.0, 0, Math.PI * 2, true);
  brim.holes.push(hole);
  const bg = new THREE.ExtrudeGeometry(brim, { depth: R * 0.05, bevelEnabled: false, curveSegments: 32 });
  bg.rotateX(Math.PI / 2);
  const p = bg.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, p.getY(i) + R * 0.5 * (x * x) / (R * R * 2.4) - R * 0.06 * (z / R)); }
  bg.computeVertexNormals();
  g.add(ink(M(bg, mat, { at: [0, R * 0.32, 0] }), lw));
  const crest = new THREE.Shape();
  crest.moveTo(-R * 0.95, 0); crest.quadraticCurveTo(0, R * 0.95, R * 0.95, 0); crest.closePath();
  const cg = new THREE.ExtrudeGeometry(crest, { depth: R * 0.06, bevelEnabled: false, curveSegments: 20 });
  cg.rotateY(Math.PI / 2);
  cg.translate(-R * 0.03, R * 0.85, 0);
  g.add(ink(M(cg, mat), lw * 0.8));
  g.add(M(new THREE.SphereGeometry(R * 0.08, 10, 6), brass(0.2), { at: [R * 0.98, R * 0.38, 0] }), M(new THREE.SphereGeometry(R * 0.08, 10, 6), brass(0.2), { at: [-R * 0.98, R * 0.38, 0] }));
  g.rotation.x = -0.08;
  actor.head.add(g);
  return g;
}

// ---- held props (they get the ink line) ----------------------------------------------------
// The sledgehammer: handle along +y from the hand (y = 0) to the head at y = handle; the head's long axis runs along z,
// its striking face is the +z end. Held with grip { rot: [0,0,0] } the handle carries on from the forearm.
export function sledge(handle = 0.5) {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.017, handle + 0.06, 10, 0.014), matte('#a8794a', 0.7), { at: [0, handle / 2 - 0.03, 0] }), 0.009));
  const head = ink(M(rbox(0.075, 0.075, 0.2, 0.012), iron(0.35), { at: [0, handle, 0.02] }), 0.01);
  g.add(head);
  for (const z of [-0.08, 0.12]) g.add(M(cyl(0.041, 0.012, 16), steel(0.25), { at: [0, handle, z], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.022, 0.06, 10), steel(0.3), { at: [0, handle - 0.05, 0] }));
  g.userData = { face: new THREE.Vector3(0, handle, 0.13), handle };
  return g;
}
// The velvet cushion the drops are presented on: a plump pad, gold braid, four tassels.
export function cushion(w = 0.42, d = 0.3) {
  const g = new THREE.Group();
  g.add(M(rbox(w, 0.07, d, 0.032, 4), velvet(VELVET), { at: [0, 0.035, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(cyl(0.006, w, 6), gold(0.25), { at: [0, 0.035, s * d / 2], rot: [0, 0, Math.PI / 2] }));
    g.add(M(cyl(0.006, d, 6), gold(0.25), { at: [s * w / 2, 0.035, 0], rot: [Math.PI / 2, 0, 0] }));
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(G(M(new THREE.SphereGeometry(0.012, 8, 6), gold(0.2)), M(new THREE.ConeGeometry(0.014, 0.05, 8), gold(0.35), { at: [0, -0.028, 0], rot: [Math.PI, 0, 0] })).translateX(x * w / 2).translateY(0.03).translateZ(z * d / 2));
  return g;
}
export function inkedCushion(w, d) {
  const c = cushion(w, d);
  ink(c.children[0], 0.008);
  return c;
}

// ---- the throne and the cloth of estate behind it ------------------------------------------------
export function throne() {
  const g = new THREE.Group(), gd = gold(0.18), vel = velvet(VELVET);
  const W2 = 0.46, SEAT = 0.5, BACK = 1.75;
  // turned legs and the seat rail
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(lathe([[0.05, 0], [0.06, 0.04], [0.035, 0.1], [0.05, 0.2], [0.03, 0.3], [0.045, 0.4], [0.04, 0.46]], 16), gd, { at: [x * (W2 - 0.05), 0, z * 0.25] }));
  g.add(M(rbox(W2 * 2, 0.08, 0.6, 0.02), gd, { at: [0, SEAT - 0.08, 0] }));
  g.add(M(rbox(W2 * 2 - 0.06, 0.12, 0.56, 0.05, 4), vel, { at: [0, SEAT - 0.0, 0.01] }));
  // the back: a gilt frame round a buttoned velvet panel, with brass studs
  g.add(M(rbox(W2 * 2, BACK - SEAT, 0.08, 0.02), gd, { at: [0, (BACK + SEAT) / 2, -0.28] }));
  const panel = M(rbox(W2 * 2 - 0.14, BACK - SEAT - 0.2, 0.06, 0.03, 4), vel, { at: [0, (BACK + SEAT) / 2, -0.24] });
  g.add(panel);
  const studs = [];
  for (let i = 0; i < 26; i++) {
    const per = 2 * (W2 * 2 - 0.16) + 2 * (BACK - SEAT - 0.22), d0 = (i / 26) * per;
    const w = W2 * 2 - 0.16, h = BACK - SEAT - 0.22;
    let x, y;
    if (d0 < w) { x = -w / 2 + d0; y = h / 2; } else if (d0 < w + h) { x = w / 2; y = h / 2 - (d0 - w); } else if (d0 < 2 * w + h) { x = w / 2 - (d0 - w - h); y = -h / 2; } else { x = -w / 2; y = -h / 2 + (d0 - 2 * w - h); }
    studs.push({ p: new THREE.Vector3(x, (BACK + SEAT) / 2 + y, -0.205), n: new THREE.Vector3(0, 0, 1) });
  }
  for (const [x, y] of [[-0.18, 1.0], [0.18, 1.0], [0, 1.25], [-0.18, 1.5], [0.18, 1.5], [0, 0.78]]) studs.push({ p: new THREE.Vector3(x, y, -0.205), n: new THREE.Vector3(0, 0, 1) });
  g.add(rivets(studs, 0.016, gd));
  // arms: a padded rest on gilt posts ending in lion heads
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.1, 0.06, 0.58, 0.025), gd, { at: [s * (W2 - 0.02), SEAT + 0.28, 0.0] }));
    g.add(M(rbox(0.08, 0.04, 0.42, 0.02, 3), vel, { at: [s * (W2 - 0.02), SEAT + 0.32, -0.02] }));
    g.add(M(lathe([[0.03, 0], [0.04, 0.05], [0.025, 0.15], [0.035, 0.25], [0.03, 0.28]], 12), gd, { at: [s * (W2 - 0.02), SEAT, 0.26] }));
    const lion = G(M(new THREE.SphereGeometry(0.055, 16, 12), gd), M(new THREE.SphereGeometry(0.035, 12, 8), gd, { at: [0, -0.005, 0.045] }));
    for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; lion.add(M(new THREE.SphereGeometry(0.022, 8, 6), gd, { at: [Math.cos(a) * 0.055, Math.sin(a) * 0.055, -0.01] })); } // the mane
    lion.position.set(s * (W2 - 0.02), SEAT + 0.32, 0.3);
    g.add(lion);
    // scrolls under the arms
    g.add(M(new THREE.TorusGeometry(0.06, 0.016, 8, 20, Math.PI * 1.5), gd, { at: [s * (W2 + 0.0), SEAT + 0.12, 0.2], rot: [0, Math.PI / 2, 0] }));
  }
  // finials and the crest: a gilt crown on a shield of velvet
  for (const s of [-1, 1]) g.add(M(lathe([[0.05, 0], [0.06, 0.03], [0.03, 0.08], [0.06, 0.14], [0.02, 0.22], [0, 0.26]], 16), gd, { at: [s * (W2 - 0.04), BACK, -0.28] }));
  const crest = new THREE.Shape();
  crest.moveTo(-0.2, 0); crest.quadraticCurveTo(-0.24, 0.2, 0, 0.32); crest.quadraticCurveTo(0.24, 0.2, 0.2, 0); crest.closePath();
  g.add(M(new THREE.ExtrudeGeometry(crest, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), gd, { at: [0, BACK - 0.02, -0.31] }));
  g.add(M(new THREE.SphereGeometry(0.06, 14, 10), paint('#c4162a', { roughness: 0.12 }), { at: [0, BACK + 0.15, -0.24] }));
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.07, 0.018, 8, 18, Math.PI), gd, { at: [s * 0.15, BACK + 0.06, -0.27], rot: [0, 0, s > 0 ? 0 : Math.PI / 2] }));
  // tassels hanging from the seat front
  for (const x of [-0.3, -0.1, 0.1, 0.3]) g.add(G(M(new THREE.SphereGeometry(0.018, 8, 6), gd), M(new THREE.ConeGeometry(0.02, 0.08, 8), gd, { at: [0, -0.045, 0], rot: [Math.PI, 0, 0] })).translateX(x).translateY(SEAT - 0.14).translateZ(0.3));
  // footstool
  const stool = G(M(rbox(0.5, 0.1, 0.3, 0.04, 3), vel, { at: [0, 0.14, 0] }), M(rbox(0.52, 0.04, 0.32, 0.01), gd, { at: [0, 0.08, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) stool.add(M(new THREE.SphereGeometry(0.03, 10, 8), gd, { at: [x * 0.22, 0.03, z * 0.12] }));
  stool.position.set(0, 0, 0.55);
  g.add(stool);
  g.userData = { seat: SEAT, stool: [0, 0.2, 0.55] };
  return g;
}
// Cloth of estate: a tall velvet hanging with the royal arms and a gold fringe, under a canopy.
export function canopy(w = 2.6, h = 3.6) {
  const g = new THREE.Group();
  const tex = canvasTex(512, 720, (c, W, H) => {
    c.fillStyle = '#7c1424'; c.fillRect(0, 0, W, H);
    const r = rng(5);
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '40,0,10' : '170,40,60'},0.06)`; c.fillRect(r() * W, r() * H, 2, 6 + r() * 30); }
    c.strokeStyle = '#e8b54a'; c.lineWidth = 14; c.strokeRect(22, 22, W - 44, H - 44);
    c.lineWidth = 4; c.strokeRect(44, 44, W - 88, H - 88);
    // fleurs and crowns powdered over the field
    c.fillStyle = '#e8b54a';
    for (let y = 110; y < H - 60; y += 120) for (let x = 90; x < W - 60; x += 110) { if (y > 230 && y < 560 && x > 130 && x < 400) continue; c.beginPath(); c.arc(x, y, 7, 0, 6.283); c.fill(); c.fillRect(x - 2, y - 22, 4, 16); }
    // the arms: a quartered shield under a crown
    const cx = W / 2, cy = 400;
    c.fillStyle = '#e8b54a'; c.beginPath(); c.moveTo(cx - 110, cy - 110); c.lineTo(cx + 110, cy - 110); c.lineTo(cx + 110, cy + 20); c.quadraticCurveTo(cx + 100, cy + 120, cx, cy + 160); c.quadraticCurveTo(cx - 100, cy + 120, cx - 110, cy + 20); c.closePath(); c.fill();
    const q = [['#b8202e', -1, -1], ['#24438f', 1, -1], ['#24438f', -1, 1], ['#b8202e', 1, 1]];
    for (const [col, sx, sy] of q) { c.fillStyle = col; c.fillRect(cx + (sx < 0 ? -98 : 4), cy + (sy < 0 ? -98 : 6), 94, sy < 0 ? 100 : 96); }
    c.fillStyle = '#f2c54e';
    for (const [sx, sy] of [[-1, -1], [1, 1]]) for (let k = 0; k < 3; k++) { const x0 = cx + sx * 50, y0 = cy + (sy < 0 ? -78 : 26) + k * 26; c.beginPath(); c.moveTo(x0 - 26, y0); c.lineTo(x0 + 26, y0 + 4); c.lineTo(x0 - 26, y0 + 12); c.fill(); }
    c.beginPath(); c.moveTo(cx - 80, cy - 130); c.lineTo(cx - 80, cy - 190); c.lineTo(cx - 40, cy - 155); c.lineTo(cx, cy - 205); c.lineTo(cx + 40, cy - 155); c.lineTo(cx + 80, cy - 190); c.lineTo(cx + 80, cy - 130); c.closePath(); c.fill();
    c.font = '800 54px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center'; c.fillText('C  II  R', cx, cy + 250);
  });
  g.add(M(new THREE.PlaneGeometry(w, h), mapped(tex, 0.7), { at: [0, h / 2, 0], cast: false }));
  // the tester (canopy) on top, with a fringed valance
  g.add(M(rbox(w + 0.3, 0.12, 1.1, 0.02), gold(0.25), { at: [0, h + 0.06, 0.5] }));
  const val = canvasTex(512, 64, (c, W, H) => { c.fillStyle = '#7c1424'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8b54a'; c.fillRect(0, 0, W, 10); for (let x = 0; x < W; x += 8) c.fillRect(x, 40, 4, 24); });
  for (const [x, z, ry, len] of [[0, 1.05, 0, w + 0.3], [-(w + 0.3) / 2, 0.5, Math.PI / 2, 1.1], [(w + 0.3) / 2, 0.5, -Math.PI / 2, 1.1]]) g.add(M(new THREE.PlaneGeometry(len, 0.4), mapped(val, 0.7, { side: THREE.DoubleSide, transparent: true }), { at: [x, h - 0.15, z], rot: [0, ry, 0], cast: false }));
  for (const s of [-1, 1]) g.add(M(lathe([[0.06, 0], [0.08, 0.05], [0.04, 0.15], [0, 0.25]], 16), gold(0.2), { at: [s * (w + 0.3) / 2, h + 0.12, 1.05] }));
  return g;
}
// The dais: two carpeted steps with gilt nosings.
export function dais(w = 3.6, d = 2.2) {
  const g = new THREE.Group();
  g.add(M(rbox(w, 0.15, d, 0.02), velvet('#6e1420'), { at: [0, 0.075, 0] }));
  g.add(M(rbox(w - 0.5, 0.15, d - 0.45, 0.02), velvet('#6e1420'), { at: [0, 0.225, -0.2] }));
  g.add(M(rbox(w + 0.02, 0.025, 0.04, 0.005), gold(0.25), { at: [0, 0.15, d / 2] }), M(rbox(w - 0.48, 0.025, 0.04, 0.005), gold(0.25), { at: [0, 0.3, d / 2 - 0.45] }));
  return g;
}

// ---- the anvil on its stump ----------------------------------------------------------------
export function anvil() {
  const g = new THREE.Group(), st = metal('#8a9098', 0.3), face = steel(0.12);
  // oak stump with two iron bands and a sawn top
  const wood = F.wood('#7a5132', 77, 0.6, 0.15);
  g.add(M(lathe([[0.26, 0], [0.25, 0.1], [0.235, 0.3], [0.24, 0.5], [0, 0.5]], 28), wood));
  for (const y of [0.1, 0.42]) g.add(M(new THREE.TorusGeometry(0.243, 0.012, 6, 32), iron(0.4), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.236, 0.006, 28), matte('#b08a62', 0.8), { at: [0, 0.503, 0] }));
  const Y0 = 0.5;
  // the anvil: feet, waist, body with a flat steel face, a horn and a heel with its two holes
  g.add(M(rbox(0.36, 0.06, 0.26, 0.02), st, { at: [0, Y0 + 0.03, 0] }));
  g.add(M(rbox(0.2, 0.14, 0.15, 0.02), st, { at: [0, Y0 + 0.13, 0] }));
  g.add(M(rbox(0.44, 0.1, 0.17, 0.02), st, { at: [-0.02, Y0 + 0.25, 0] }));
  g.add(M(rbox(0.44, 0.022, 0.17, 0.006), face, { at: [-0.02, Y0 + 0.306, 0] }));
  const horn = new THREE.ConeGeometry(0.075, 0.28, 18);
  horn.rotateZ(Math.PI / 2);
  g.add(M(horn, st, { at: [0.33, Y0 + 0.27, 0], scale: [1, 0.85, 1] }));
  for (const x of [-0.17, -0.11]) g.add(M(rbox(0.03, 0.005, 0.03, 0.002), matte('#14141a', 0.8), { at: [x, Y0 + 0.318, 0.02], cast: false }));
  g.add(M(cyl(0.012, 0.004, 10), matte('#14141a', 0.8), { at: [-0.11, Y0 + 0.318, -0.04], cast: false }));
  // straps holding it to the stump
  for (const z of [-1, 1]) g.add(M(pipe([[-0.14, Y0 + 0.06, z * 0.135], [-0.15, Y0 - 0.1, z * 0.25], [-0.15, Y0 - 0.25, z * 0.245]], 0.01, 6, 10), iron(0.4)));
  g.userData = { top: Y0 + 0.317 };
  return g;
}

// ---- candles, tapestries, columns, benches ------------------------------------------------
// A standing brass candelabrum with `n` candles. Returns the flame points in userData.flames (local).
export function candelabrum(h = 1.7, n = 5) {
  const g = new THREE.Group(), b = brass(0.2), flames = [];
  g.add(M(lathe([[0.2, 0], [0.22, 0.03], [0.12, 0.08], [0.05, 0.14], [0.03, 0.3], [0.045, 0.34], [0.025, 0.4], [0.025, h - 0.25], [0.05, h - 0.2], [0.03, h - 0.16]], 24), b));
  const arm = (a, rad) => {
    const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
    g.add(M(pipe([[0, h - 0.18, 0], [x * 0.5, h - 0.24, z * 0.5], [x, h - 0.1, z]], 0.012, 6, 14), b));
    candle(x, h - 0.1, z);
  };
  const candle = (x, y, z) => {
    g.add(M(lathe([[0.04, 0], [0.045, 0.02], [0.02, 0.035]], 12), b, { at: [x, y, z] }));
    g.add(M(cyl(0.017, 0.16, 12), matte('#f3ead4', 0.5), { at: [x, y + 0.1, z] }));
    g.add(M(new THREE.SphereGeometry(0.008, 6, 4), matte('#efe2c2', 0.5), { at: [x + 0.014, y + 0.14, z], scale: [1, 2.5, 1] })); // a drip of wax
    flames.push([x, y + 0.2, z]);
  };
  for (let i = 0; i < n - 1; i++) arm((i / (n - 1)) * Math.PI * 2 + 0.3, 0.22);
  candle(0, h - 0.16, 0);
  g.userData.flames = flames;
  return g;
}
// Flames for a list of points: small glowing teardrops that flicker as a pure function of t.
export function flames(points, { size = 1 } = {}) {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(0.018 * size, 10, 8);
  geo.translate(0, 0.018 * size, 0);
  const outer = glow('#ffb347', 3.2), core = glow('#fff2c8', 5);
  const list = points.map((p, i) => {
    const f = G(M(geo, outer, { cast: false, receive: false, scale: [1, 2.1, 1] }), M(geo, core, { cast: false, receive: false, scale: [0.5, 1.2, 0.5] }));
    f.position.set(...p);
    g.add(f);
    return { f, i };
  });
  return { g, update(t) { for (const { f, i } of list) { const k = 1 + 0.12 * Math.sin(t * 17 + i * 2.1) + 0.07 * Math.sin(t * 31 + i * 5.3); f.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); f.rotation.z = 0.08 * Math.sin(t * 9 + i); } } };
}
// A woven hanging: a hunting scene in a leafy border, on a rod with gilt finials and a fringe.
export function tapestry(w = 2.4, h = 3.0, seed = 1) {
  const r = rng(seed);
  const tex = canvasTex(640, 800, (c, W, H) => {
    c.fillStyle = '#3d5a4a'; c.fillRect(0, 0, W, H);
    // sky and hills
    const sky = c.createLinearGradient(0, 60, 0, H * 0.5);
    sky.addColorStop(0, '#9fb7b4'); sky.addColorStop(1, '#d8cfa6');
    c.fillStyle = sky; c.fillRect(60, 60, W - 120, H - 120);
    c.fillStyle = '#7b8f5c'; c.beginPath(); c.moveTo(60, H * 0.55); c.quadraticCurveTo(W * 0.4, H * 0.38, W - 60, H * 0.52); c.lineTo(W - 60, H - 60); c.lineTo(60, H - 60); c.fill();
    c.fillStyle = '#5c7448'; c.beginPath(); c.moveTo(60, H * 0.7); c.quadraticCurveTo(W * 0.6, H * 0.56, W - 60, H * 0.72); c.lineTo(W - 60, H - 60); c.lineTo(60, H - 60); c.fill();
    // trees
    for (let i = 0; i < 6; i++) {
      const x = 100 + r() * (W - 200), y = H * (0.45 + r() * 0.25), s = 40 + r() * 40;
      c.fillStyle = '#6b4a30'; c.fillRect(x - 6, y, 12, s * 1.4);
      c.fillStyle = ['#3f6a3c', '#557d40', '#2f5530'][i % 3]; c.beginPath(); c.arc(x, y, s, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,255,220,0.12)'; c.beginPath(); c.arc(x - s * 0.3, y - s * 0.3, s * 0.5, 0, 6.283); c.fill();
    }
    // a stag and a rider, flat as a weave
    c.fillStyle = '#8a4a2a';
    c.beginPath(); c.ellipse(W * 0.62, H * 0.72, 70, 30, 0, 0, 6.283); c.fill();
    c.fillRect(W * 0.62 - 50, H * 0.72, 10, 60); c.fillRect(W * 0.62 + 40, H * 0.72, 10, 60);
    c.beginPath(); c.ellipse(W * 0.62 + 75, H * 0.66, 18, 26, 0.4, 0, 6.283); c.fill();
    c.strokeStyle = '#8a4a2a'; c.lineWidth = 6; c.beginPath(); c.moveTo(W * 0.62 + 80, H * 0.62); c.lineTo(W * 0.62 + 70, H * 0.55); c.moveTo(W * 0.62 + 74, H * 0.58); c.lineTo(W * 0.62 + 95, H * 0.56); c.stroke();
    c.fillStyle = '#e7dcc0'; c.beginPath(); c.ellipse(W * 0.3, H * 0.76, 60, 26, 0, 0, 6.283); c.fill();
    c.fillStyle = '#a3322e'; c.fillRect(W * 0.3 - 14, H * 0.66, 28, 40);
    c.fillStyle = '#e8cfa6'; c.beginPath(); c.arc(W * 0.3, H * 0.64, 14, 0, 6.283); c.fill();
    // the woven border: leaves on a dark ground
    c.strokeStyle = '#2a3b30'; c.lineWidth = 60; c.strokeRect(30, 30, W - 60, H - 60);
    for (let i = 0; i < 70; i++) {
      const side = i % 4, u = r();
      const x = side < 2 ? 30 + u * (W - 60) : side === 2 ? 30 : W - 30, y = side >= 2 ? 30 + u * (H - 60) : side === 0 ? 30 : H - 30;
      c.fillStyle = ['#c79a3e', '#9c3a2e', '#6f8a4a'][i % 3]; c.beginPath(); c.ellipse(x, y, 14, 7, r() * 3, 0, 6.283); c.fill();
    }
    // weave texture
    for (let y = 0; y < H; y += 3) { c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(0, y, W, 1); }
    for (let x = 0; x < W; x += 3) { c.fillStyle = 'rgba(255,255,255,0.03)'; c.fillRect(x, 0, 1, H); }
  });
  const g = new THREE.Group();
  const cloth = new THREE.PlaneGeometry(w, h, 24, 1);
  const p = cloth.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.03 * Math.sin((p.getX(i) / w) * Math.PI * 7));
  cloth.computeVertexNormals();
  g.add(M(cloth, mapped(tex, 0.95), { at: [0, -h / 2, 0.04], cast: false }));
  g.add(M(cyl(0.025, w + 0.3, 10), gold(0.25), { at: [0, 0, 0.06], rot: [0, 0, Math.PI / 2] }));
  for (const s of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.05, 12, 8), gold(0.2), { at: [s * (w / 2 + 0.17), 0, 0.06] }));
  const fr = canvasTex(256, 32, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#c9963a'; for (let x = 0; x < W; x += 6) c.fillRect(x, 0, 3, H); });
  g.add(M(new THREE.PlaneGeometry(w, 0.12), mapped(fr, 0.8, { transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), { at: [0, -h - 0.05, 0.05], cast: false }));
  return g;
}
// A marble pilaster column with a gilt capital and base.
export function column(h = 5.5, r = 0.26) {
  const g = new THREE.Group(), marble = paint('#e8e0d2', { roughness: 0.22, clearcoat: 0.8 });
  g.add(M(rbox(r * 2.6, 0.3, r * 2.6, 0.03), marble, { at: [0, 0.15, 0] }));
  g.add(M(lathe([[r * 1.2, 0], [r * 1.15, 0.08], [r * 1.25, 0.12], [r, 0.2]], 24), gold(0.25), { at: [0, 0.3, 0] }));
  const shaft = M(cyl(r, h - 1.1, 24, r * 0.9), marble, { at: [0, 0.5 + (h - 1.1) / 2, 0] });
  g.add(shaft);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.add(M(cyl(0.012, h - 1.2, 4), paint('#d4cab8', { roughness: 0.3 }), { at: [Math.cos(a) * r * 0.97, 0.5 + (h - 1.1) / 2, Math.sin(a) * r * 0.97], cast: false })); }
  g.add(M(lathe([[r * 0.9, 0], [r * 1.3, 0.25], [r * 1.5, 0.4], [r * 1.5, 0.5]], 24), gold(0.22), { at: [0, h - 0.6, 0] }));
  g.add(M(rbox(r * 3.2, 0.18, r * 3.2, 0.03), marble, { at: [0, h - 0.02, 0] }));
  return g;
}
// A gilt bench with a velvet seat, for the courtiers' side of the hall.
export function bench(w = 1.6) {
  const g = new THREE.Group();
  g.add(M(rbox(w, 0.1, 0.42, 0.04, 3), velvet('#24438f'), { at: [0, 0.45, 0] }));
  g.add(M(rbox(w + 0.04, 0.05, 0.44, 0.01), gold(0.25), { at: [0, 0.39, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(lathe([[0.03, 0], [0.04, 0.05], [0.02, 0.2], [0.035, 0.37]], 10), gold(0.25), { at: [x * (w / 2 - 0.06), 0, z * 0.16] }));
  return g;
}
// Checkered marble floor texture (black and cream slabs, faint veins).
export function marbleTex(n = 8, seed = 3) {
  const r = rng(seed);
  return canvasTex(1024, 1024, (c, W, H) => {
    const s = W / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const dark = (i + j) % 2;
      c.fillStyle = dark ? '#2b2530' : '#e9e1d2'; c.fillRect(i * s, j * s, s, s);
      c.strokeStyle = dark ? 'rgba(160,150,170,0.18)' : 'rgba(120,110,100,0.18)'; c.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) { c.beginPath(); let x = i * s + r() * s, y = j * s; c.moveTo(x, y); for (let q = 0; q < 6; q++) { x += (r() - 0.5) * s * 0.4; y += s / 6; c.lineTo(x, y); } c.stroke(); }
    }
    c.strokeStyle = 'rgba(40,30,30,0.35)'; c.lineWidth = 2;
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, H); c.moveTo(0, i * s); c.lineTo(W, i * s); c.stroke(); }
  });
}
export { F };
