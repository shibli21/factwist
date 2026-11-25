// World for 014-bridge-elephants: "Why 21 Elephants Crossed the Brooklyn Bridge".
// Three places laid out along x:
//   x = -150..150 : the bridge over the river (deck top at y = 0, water at y = -12). Manhattan is -x, Brooklyn is +x.
//                   One model serves the night crossing (shots 1, 9, 10), the 1883 day (shots 2 to 6: river bank,
//                   gate, stairs at x = -111..-106) and today (shot 12). Era dressing is switched by time.
//   x = 600       : the bridge office (shots 7 and 8)
//   x = 900       : the blueprint cutaway (shot 11): model, sliced cable, LOAD, gauge
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, woodTex, signTex, plasterTex, mudTex,
  Batch, boxMesh, cylMesh, building, lampPost, canopyTree, foregroundCanopy, stoneTex, ironTex, waterTex,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { W, CUTS } from './camera.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;
const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const _Y = V3(0, 1, 0);
function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1));
}
// Batch merges by material, and three.js cannot merge indexed with non-indexed geometry (extrusions have no index)
function indexed(geo) {
  if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
  return geo;
}
function rod(B, mat, a, b, r, seg = 5) {
  const d = b.clone().sub(a), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(_Y, d.clone().normalize());
  B.add(new THREE.CylinderGeometry(r, r, L, seg), mat, new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V3(1, 1, 1)));
}
const show = (obj, t, at, dur = 0.25, k = 1) => { const u = pop((t - at) / dur); obj.visible = u > 0.01; obj.scale.setScalar(u * k); };

// ---- labels ---------------------------------------------------------------------
// self-lit so they read the same by day, by lamp light and in the blueprint
const labMat = (lines, o = {}) => new THREE.MeshBasicMaterial({ map: signTex(lines, { worn: false, ...o }) });
// a framed board, origin at its centre, facing +z. k scales the frame for very large boards.
function sign(lines, w, h, o = {}) {
  const k = o.k || 1, g = new THREE.Group(), b = new Batch();
  b.box(flat(INK), w + 0.1 * k, h + 0.1 * k, 0.05 * k, 0, 0, 0, { noEdge: true });
  b.plane(labMat(lines, { w: 1024, h: Math.max(160, Math.round(1024 * h / w)), ...o }), w, h, 0, 0, 0.03 * k);
  g.add(b.build({ cast: false }));
  return g;
}
function arrowTex(text, dir) { // a fingerpost arm; dir = 1 points right
  return tex(1024, 260, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.save();
    if (dir < 0) { c.translate(w, 0); c.scale(-1, 1); }
    c.beginPath(); c.moveTo(14, 20); c.lineTo(w - 150, 20); c.lineTo(w - 16, h / 2); c.lineTo(w - 150, h - 20); c.lineTo(14, h - 20); c.closePath();
    c.fillStyle = '#f4ead0'; c.fill(); c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = INK; c.stroke();
    c.restore();
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 128px Georgia';
    const tw = c.measureText(text).width, mw = w - 240;
    c.save(); c.translate(w / 2 - dir * 50, h / 2 + 6); if (tw > mw) c.scale(mw / tw, 1); c.fillText(text, 0, 0); c.restore();
  });
}
function elephantPosterTex() {
  return tex(740, 1000, (c, w, h) => {
    c.fillStyle = '#f6e7c1'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#c8383a'; c.lineWidth = 26; c.strokeRect(22, 22, w - 44, h - 44);
    c.strokeStyle = '#f0b63a'; c.lineWidth = 8; c.strokeRect(50, 50, w - 100, h - 100);
    c.fillStyle = '#f0b63a';
    for (const [sx, sy] of [[130, 140], [610, 140], [370, 110]]) { // stars
      c.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 16 : 40; c.lineTo(sx + r * Math.cos(a), sy + r * Math.sin(a)); }
      c.closePath(); c.fill();
    }
    // the elephant, facing right
    c.fillStyle = '#7e8aa0'; c.strokeStyle = INK; c.lineWidth = 12; c.lineJoin = 'round';
    for (const x of [200, 300, 420, 505]) { c.beginPath(); c.roundRect(x, 520, 70, 210, 14); c.fill(); c.stroke(); }
    c.beginPath(); c.ellipse(360, 440, 215, 150, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(560, 370, 105, 110, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(620, 400); c.quadraticCurveTo(700, 470, 650, 640); c.lineTo(600, 630); c.quadraticCurveTo(630, 500, 560, 450); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#6a7690'; c.beginPath(); c.ellipse(500, 360, 62, 100, -0.2, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#fbf6e6'; c.beginPath(); c.moveTo(590, 450); c.quadraticCurveTo(640, 520, 690, 480); c.quadraticCurveTo(640, 490, 615, 440); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(590, 350, 10, 0, TAU); c.fill();
    c.fillStyle = '#c8383a'; c.beginPath(); c.roundRect(255, 300, 200, 150, 12); c.fill(); c.stroke();
    c.fillStyle = '#c8383a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 150px Georgia';
    c.fillText('JUMBO', w / 2, 850);
  });
}
function wiresTex() { // the sliced cable: steel wires packed in a round bundle
  return tex(1024, 1024, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#16263c'; c.beginPath(); c.arc(512, 512, 508, 0, TAU); c.fill();
    const s = 28, r = 12.5;
    for (let j = -22; j <= 22; j++) for (let i = -20; i <= 20; i++) {
      const x = 512 + (i + (j & 1) * 0.5) * s, y = 512 + j * s * 0.866;
      if (Math.hypot(x - 512, y - 512) > 490) continue;
      c.fillStyle = '#aebdd0'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.fillStyle = '#e4edf6'; c.beginPath(); c.arc(x - 3.5, y - 3.5, 5, 0, TAU); c.fill();
      c.strokeStyle = '#2b3a52'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    }
  });
}
const wirePos = (i, j) => [(i + (j & 1) * 0.5) * 28, -j * 28 * 0.866]; // same grid as wiresTex, px from the centre, y up
function gaugeTex() {
  return tex(512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#f4ecd6'; c.beginPath(); c.arc(256, 256, 250, 0, TAU); c.fill();
    c.lineWidth = 36;
    c.strokeStyle = '#d8402f'; c.beginPath(); c.arc(256, 256, 196, Math.PI * 0.85, Math.PI * 1.1); c.stroke();
    c.strokeStyle = '#e8b53a'; c.beginPath(); c.arc(256, 256, 196, Math.PI * 1.1, Math.PI * 1.5); c.stroke();
    c.strokeStyle = '#62a35a'; c.beginPath(); c.arc(256, 256, 196, Math.PI * 1.5, Math.PI * 2.15); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 8;
    for (let i = 0; i <= 13; i++) { const a = Math.PI * (0.85 + i * 0.1); c.beginPath(); c.moveTo(256 + 166 * Math.cos(a), 256 + 166 * Math.sin(a)); c.lineTo(256 + 232 * Math.cos(a), 256 + 232 * Math.sin(a)); c.stroke(); }
    c.lineWidth = 18; c.beginPath(); c.arc(256, 256, 242, 0, TAU); c.stroke();
  });
}
function glassTex(base, seed) {
  return tex(256, 512, (c, w, h) => {
    const r = rng(seed), g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, shade(base, 0.12)); g.addColorStop(1, shade(base, -0.08));
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let y = 6; y < h; y += 22) for (let x = 6; x < w; x += 26) { c.fillStyle = r() < 0.25 ? 'rgba(255,236,170,0.85)' : 'rgba(255,255,255,0.22)'; c.fillRect(x, y, 18, 14); }
    c.strokeStyle = 'rgba(30,40,60,0.35)'; c.lineWidth = 4;
    for (let x = 0; x <= w; x += 52) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  }, [3, 5]);
}
function glowTex() {
  return tex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, 'rgba(255,236,170,0.95)'); g.addColorStop(0.3, 'rgba(255,210,120,0.42)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
}

// ---- the bridge -------------------------------------------------------------------
// Deck top y = 0, towers at x = +-HS, anchorages at x = +-AX, four main cables at z = CZ.
const HS = 50, AX = 90, TOP = 26, WY = -12, TT = 5, SAG = 2.4, CZ = [-7.4, -1.4, 1.4, 7.4], LANE = 3.8;
function cableY(x) {
  const ax = Math.abs(x);
  if (ax <= HS) return SAG + (TOP + 0.5 - SAG) * (x / HS) * (x / HS);
  const u = clamp01((AX - ax) / (AX - HS));
  return 0.5 + TOP * (0.62 * u * u + 0.38 * u);
}
// a stone tower: two pointed arches over the two roadways, seen along x
function towerGeo() {
  const s = new THREE.Shape();
  s.moveTo(-9, WY - 1); s.lineTo(9, WY - 1); s.lineTo(9, TOP); s.lineTo(-9, TOP); s.closePath();
  for (const zc of [-4.2, 4.2]) {
    const a = zc - 2.5, b = zc + 2.5, h = new THREE.Path();
    h.moveTo(a, 0.02); h.lineTo(a, 10); h.quadraticCurveTo(a, 13.6, zc, 15.5); h.quadraticCurveTo(b, 13.6, b, 10); h.lineTo(b, 0.02); h.closePath();
    s.holes.push(h);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: TT, bevelEnabled: false, curveSegments: 10 });
  geo.translate(0, 0, -TT / 2);
  geo.rotateY(Math.PI / 2);
  return indexed(geo);
}
function buildBridge() {
  const S = new Batch(), C = new Batch(), F = new Batch(); // structure, the four main cables, fat cables for the lit model
  const stone = toonMap(stoneTex('#c9b294', 3, [0.22, 0.22])), stoneB = toonMap(stoneTex('#bfa687', 4, [2, 3]));
  const iron = toon('#4a5160'), wire = toon('#6a7282');
  for (const sx of [-1, 1]) {
    const x = sx * HS, m = TM(x, 0, 0), geo = towerGeo();
    S.edge(geo, m, 25);
    S.add(geo, stone, m);
    S.box(stoneB, TT + 1.4, 1.3, 19.6, x, TOP + 0.65, 0, { hull: 0.06 }); // cornice
    S.box(stoneB, TT + 0.7, 0.7, 18.8, x, 21.4, 0, { hull: 0.04 });
    S.box(stoneB, TT + 3, 5, 21.5, x, WY + 1.6, 0, { hull: 0.06 }); // footing in the water
    for (const z of [-7.85, 0, 7.85]) S.box(stoneB, TT + 0.5, TOP - 0.2, z ? 2.3 : 2.8, x, (TOP - 0.2) / 2 + 0.1, z, { noEdge: true }); // pilasters
    for (const z of CZ) S.box(iron, 1.6, 0.7, 1.1, x, TOP + 1.5, z, { hull: 0.04 }); // saddles
  }
  // deck, stiffening truss, promenade, rails
  S.box(toonMap(woodTex('#8f7052', 4, 6, [44, 4])), 2 * AX, 0.5, 15, 0, -0.25, 0, { noEdge: true });
  S.box(toonMap(ironTex('#566070', 2, [30, 1])), 2 * AX, 1.5, 14.6, 0, -1.25, 0, { hull: 0.05 });
  const prom = toonMap(woodTex('#b08e66', 7, 5, [26, 1]));
  for (const [a, b] of [[-88, -54], [-46.5, 46.5], [54, 88]]) {
    S.box(prom, b - a, 1.0, 2.4, (a + b) / 2, 0.5, 0, { hull: 0.03 });
    for (const z of [-1.16, 1.16]) {
      S.box(iron, b - a, 0.07, 0.07, (a + b) / 2, 1.9, z, { noEdge: true });
      for (let x = a; x <= b + 0.01; x += 3.1) S.box(iron, 0.07, 0.9, 0.07, x, 1.45, z, { noEdge: true });
    }
  }
  for (const z of [-7.25, 7.25]) {
    S.box(iron, 2 * AX, 0.1, 0.1, 0, 1.05, z, { noEdge: true });
    S.box(iron, 2 * AX, 0.07, 0.07, 0, 0.55, z, { noEdge: true });
    for (let x = -AX; x <= AX; x += 2.5) S.box(iron, 0.1, 1.05, 0.1, x, 0.52, z, { noEdge: true });
  }
  // main cables, suspender ropes, diagonal stays
  for (const z of CZ) {
    const pts = [];
    for (let x = -AX; x <= AX + 0.01; x += 2) pts.push(V3(x, cableY(x), z));
    const curve = new THREE.CatmullRomCurve3(pts);
    C.add(new THREE.TubeGeometry(curve, 180, 0.32, 7), wire, new THREE.Matrix4());
    F.add(new THREE.TubeGeometry(curve, 180, 0.8, 7), flat('#f5be32'), new THREE.Matrix4());
    for (let x = -AX + 5; x <= AX - 5; x += 2.5) {
      const y = cableY(x);
      if (Math.abs(Math.abs(x) - HS) < 2.6 || y < 1.3) continue;
      S.add(new THREE.CylinderGeometry(0.035, 0.035, y - 0.2, 4), wire, TM(x, (y + 0.2) / 2, z));
    }
    for (const sx of [-1, 1]) for (const dir of [-1, 1]) for (let d = 6; d <= 30; d += 6) {
      rod(S, wire, V3(sx * HS + dir * 2.3, TOP + 0.4, z), V3(sx * HS + dir * (d + 2.3), 0.25, z), 0.035, 4);
    }
  }
  return { structure: S.build(), cables: C.build(), fat: F.build({ cast: false }) };
}

// ---- animals: blocky toys with a simple walk --------------------------------------
function legPivot(col, r, h, name) {
  const p = new THREE.Group(), m = cylMesh(toon(col), r, r * 1.08, h, 0.025, 12);
  m.position.y = -h / 2;
  p.add(m);
  p.name = name;
  return p;
}
// an elephant, facing +x: round body, domed head, big flat ears, tusks, a jointed trunk that swings
function elephantProto(col = '#9ea6b6', cloth = '#c8383a') {
  const g = new THREE.Group(), body = new THREE.Group(), B = new Batch(), c2 = shade(col, -0.09), R = { ws: 18, hs: 12 };
  body.name = 'body';
  B.sph(col, 1, 0, 1.78, 0, { sx: 1.25, sy: 0.86, sz: 0.76, hull: 0.03, ...R }); // barrel
  B.sph(col, 0.66, 1.3, 2.08, 0, { sx: 1, sy: 1.06, sz: 0.95, hull: 0.04, ...R }); // head
  B.sph(col, 0.4, 1.38, 2.5, 0, { sx: 1, sy: 0.7, sz: 1.2, ...R }); // brow dome
  for (const sg of [-1, 1]) {
    B.sph(c2, 0.74, 0.92, 2.12, sg * 0.74, { sx: 0.82, sy: 1.0, sz: 0.1, ry: sg * 0.5, hull: 0.045, ...R }); // ear
    B.sph('#d8a5a8', 0.5, 0.96, 2.08, sg * 0.79, { sx: 0.8, sy: 1.0, sz: 0.06, ry: sg * 0.5, ...R }); // inner ear
    B.cyl('#fbf6e6', 0.025, 0.075, 0.62, 2.0, 1.56, sg * 0.3, { rz: -1.05, seg: 8, hull: 0.02, noEdge: true }); // tusk
    B.sph(flat(INK), 0.07, 1.74, 2.3, sg * 0.42, {}); // eye
    B.sph(flat('#ffffff'), 0.025, 1.79, 2.33, sg * 0.44, {});
    B.box(cloth, 1.1, 0.62, 0.05, -0.05, 2.02, sg * 0.74, { hull: 0.018, noEdge: true }); // blanket side
    B.box('#f5be32', 1.1, 0.1, 0.06, -0.05, 1.72, sg * 0.745, { noEdge: true });
  }
  B.box(cloth, 1.1, 0.07, 1.5, -0.05, 2.66, 0, { hull: 0.018, noEdge: true }); // blanket top
  B.cyl(c2, 0.04, 0.03, 0.75, -1.3, 1.6, 0, { rz: -0.3, seg: 6, noEdge: true }); // tail
  B.sph(INK, 0.07, -1.42, 1.24, 0, {});
  body.add(B.build());
  const trunk = new THREE.Group(), trunk2 = new THREE.Group(), trunk3 = new THREE.Group();
  const t1 = cylMesh(toon(col), 0.25, 0.18, 0.8, 0.028, 12), t2 = cylMesh(toon(col), 0.18, 0.13, 0.6, 0.026, 12), t3 = cylMesh(toon(c2), 0.13, 0.09, 0.42, 0.024, 10);
  trunk.name = 'trunk'; trunk2.name = 'trunk2';
  t1.position.y = -0.36; t2.position.y = -0.28; t3.position.y = -0.2;
  trunk2.position.y = -0.74; trunk3.position.y = -0.55; trunk3.rotation.z = 0.55;
  trunk3.add(t3); trunk2.add(t2, trunk3); trunk.add(t1, trunk2);
  trunk.position.set(1.84, 2.0, 0);
  body.add(trunk);
  g.add(body);
  const names = ['FL', 'FR', 'BL', 'BR'], at = [[0.72, 0.4], [0.72, -0.4], [-0.72, 0.4], [-0.72, -0.4]];
  names.forEach((n, i) => { const p = legPivot(c2, 0.27, 1.25, n); p.position.set(at[i][0], 1.25, at[i][1]); g.add(p); });
  return g;
}
function camelProto(col = '#cfa468', cloth = '#3f7fb4', humps = 1) {
  const g = new THREE.Group(), body = new THREE.Group(), B = new Batch(), c2 = shade(col, -0.08), R = { ws: 16, hs: 10 };
  body.name = 'body';
  B.sph(col, 1, 0, 1.82, 0, { sx: 0.95, sy: 0.5, sz: 0.44, hull: 0.03, ...R });
  if (humps === 1) B.sph(col, 0.5, -0.05, 2.3, 0, { sx: 1.0, sy: 0.95, sz: 0.7, hull: 0.03, ...R });
  else for (const x of [-0.42, 0.38]) B.sph(col, 0.36, x, 2.32, 0, { sx: 1.0, sy: 1.05, sz: 0.85, hull: 0.03, ...R });
  B.cyl(col, 0.15, 0.22, 1.25, 1.05, 2.42, 0, { rz: -0.42, seg: 10, hull: 0.03, noEdge: true }); // neck
  B.sph(col, 0.3, 1.5, 3.0, 0, { sx: 1.25, sy: 0.72, sz: 0.72, hull: 0.03, ...R }); // head
  B.sph(c2, 0.16, 1.82, 2.94, 0, { sx: 1, sy: 0.8, sz: 1, ...R }); // muzzle
  for (const sg of [-1, 1]) {
    B.sph(flat(INK), 0.045, 1.56, 3.08, sg * 0.2, {});
    B.sph(c2, 0.09, 1.25, 3.2, sg * 0.15, { sx: 0.6, sy: 1.3, sz: 0.6 });
    B.box(cloth, 0.7, 0.46, 0.04, -0.05, 1.9, sg * 0.44, { hull: 0.015, noEdge: true });
    B.box('#f5be32', 0.7, 0.08, 0.05, -0.05, 1.68, sg * 0.445, { noEdge: true });
  }
  B.cyl(c2, 0.03, 0.025, 0.55, -0.98, 1.7, 0, { rz: -0.25, seg: 6, noEdge: true });
  body.add(B.build());
  g.add(body);
  const names = ['FL', 'FR', 'BL', 'BR'], at = [[0.6, 0.24], [0.6, -0.24], [-0.6, 0.24], [-0.6, -0.24]];
  names.forEach((n, i) => { const p = legPivot(c2, 0.11, 1.5, n); p.position.set(at[i][0], 1.5, at[i][1]); g.add(p); });
  return g;
}
function makeAnimal(proto, s = 1, stride = 1.5) {
  const g = proto.clone(true);
  g.scale.setScalar(s);
  const P = (n) => g.getObjectByName(n);
  const body = P('body'), trunk = P('trunk'), trunk2 = P('trunk2'), L = ['FL', 'FR', 'BL', 'BR'].map(P);
  return {
    g, body,
    walk(x, seed = 0) {
      const ph = (x / (stride * s) + seed) * TAU, a = 0.34 * Math.sin(ph);
      L[0].rotation.z = a; L[3].rotation.z = a; L[1].rotation.z = -a; L[2].rotation.z = -a;
      body.position.y = 0.035 * Math.abs(Math.sin(ph));
      body.rotation.x = 0.022 * Math.sin(ph);
      if (trunk) { trunk.rotation.z = 0.16 + 0.13 * Math.sin(ph + 1); trunk2.rotation.z = 0.3 + 0.16 * Math.sin(ph + 0.4); }
    },
  };
}
function carProto(col) {
  const B = new Batch();
  B.box(col, 2.5, 0.55, 1.15, 0, 0.55, 0, { hull: 0.03 });
  B.box('#bfe6f2', 1.3, 0.45, 1.02, -0.1, 1.05, 0, { hull: 0.03 });
  B.box(shade(col, -0.08), 1.36, 0.06, 1.08, -0.1, 1.3, 0, { noEdge: true });
  for (const x of [-0.78, 0.78]) for (const z of [-0.58, 0.58]) B.cyl('#2f2b33', 0.26, 0.26, 0.2, x, 0.26, z, { rx: Math.PI / 2, seg: 10, noEdge: true });
  for (const z of [-0.36, 0.36]) { B.box(flat('#fff0b8'), 0.04, 0.14, 0.2, 1.26, 0.6, z, { noEdge: true }); B.box(flat('#e8392c'), 0.04, 0.12, 0.2, -1.26, 0.6, z, { noEdge: true }); }
  return B.build();
}
function boat(B, x, z, s, sail, ry = 0) {
  const M = TM(x, WY, z, { ry });
  const X = (e = {}) => ({ ...e, M });
  B.box('#8a5a3a', 5 * s, 1.0 * s, 1.8 * s, 0, 0.35 * s, 0, X({ hull: 0.05 }));
  B.box('#f1e6cc', 2 * s, 0.7 * s, 1.3 * s, -0.8 * s, 1.2 * s, 0, X({ hull: 0.04 }));
  B.cyl('#5a4030', 0.07 * s, 0.09 * s, 5.4 * s, 0.6 * s, 3.4 * s, 0, X({ seg: 6, noEdge: true }));
  const tri = new THREE.Shape();
  tri.moveTo(0, 0); tri.lineTo(2.6 * s, 0); tri.lineTo(0, 4.4 * s); tri.closePath();
  B.add(new THREE.ShapeGeometry(tri), new THREE.MeshToonMaterial({ color: sail, side: THREE.DoubleSide }), M.clone().multiply(TM(0.75 * s, 1.5 * s, 0)));
  B.box(flat('#ffe9a8'), 0.3 * s, 0.4 * s, 0.3 * s, -2.2 * s, 1.2 * s, 0, X({ hull: 0.03 }));
}

// ---- main world builder -------------------------------------------------------------
export function buildWorld() {
  const g = new THREE.Group();
  const chars = [], anims = [];
  const place = (name, parent = g) => { const p = new THREE.Group(); p.name = name; parent.add(p); return p; };
  // vis(t, cam): optional extra condition; fn(t): pose
  const regChar = (parent, c, x, y, z, baseYaw = 0, fn = null, vis = null) => {
    c.g.position.set(x, y, z);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent, vis });
    return c;
  };
  const isNight = (t) => t < CUTS[1] || (t >= CUTS[8] && t < CUTS[10]);
  const isDay83 = (t) => t >= CUTS[1] && t < CUTS[6];
  const isToday = (t) => t >= CUTS[11];

  // ---- people ---------------------------------------------------------------------
  const barnumO = { skin: '#f7dfc8', hair: '#3a2a22', jacket: '#b3262e', tie: '#f5be32', hat: 'top', hatColor: '#2b2a30', look: -0.5, seed: 5 };
  const barnumHappy = makeSet({ ...barnumO, eye: 'happy' }), barnumSmug = makeSet({ ...barnumO, eye: 'smug' });
  const officialO = { skin: '#f3d9bf', hair: '#5a4636', jacket: '#3f5f86', tie: '#2b3952', glasses: true, look: -0.4, seed: 8 };
  const officialStern = makeSet({ ...officialO, eye: 'stern' }), officialHappy = makeSet({ ...officialO, eye: 'happy' });
  const engineerSet = makeSet({ skin: '#f5dcc2', hair: '#4a3a30', jacket: '#4d6a58', tie: '#e0a52e', hat: 'top', hatColor: '#3a3d48', eye: 'smug', look: 0.6, seed: 9 });
  const CROWD = [
    { jacket: '#5a6f94', tie: '#e8d8b0', hat: 'bowler', hatColor: '#2f2b33', hair: '#3a2c24', eye: 'calm' },
    { jacket: '#8a4f3c', tie: '#f0d9a8', hat: 'top', hatColor: '#3b3340', hair: '#5a3c28', eye: 'calm' },
    { jacket: '#c9728f', tie: '#fbe6ee', hair: '#7a3f2a', eye: 'happy' },
    { jacket: '#4f8a72', tie: '#f3e2b4', hat: 'cap', hatColor: '#3f5d52', hair: '#2e2622', eye: 'calm' },
    { jacket: '#d9b24a', tie: '#7a4a2a', hair: '#8a5a34', eye: 'wide' },
    { jacket: '#6a5a8e', tie: '#e9dcc0', hat: 'bowler', hatColor: '#4a3a30', hair: '#4a3a30', eye: 'calm', glasses: true },
    { jacket: '#b55a45', tie: '#f6e6c6', hair: '#2e2622', eye: 'happy' },
    { jacket: '#3f7f9c', tie: '#f0d9a8', hat: 'cap', hatColor: '#2f5677', hair: '#6a4a30', eye: 'wide' },
    { jacket: '#7d8a4a', tie: '#f3e2b4', hat: 'top', hatColor: '#2b2a30', hair: '#3f3028', eye: 'smug' },
    { jacket: '#e2a3b4', tie: '#fff3e0', hair: '#c9a060', eye: 'calm' },
  ].map((o, i) => makeSet({ skin: ['#faf3ea', '#f6dfc6', '#f3d6b8'][i % 3], look: i % 2 ? 0.6 : -0.6, seed: 40 + i, ...o }));
  const womanO = { skin: '#f8e2cc', hair: '#8a4a2c', jacket: '#d9799a', tie: '#fbe6ee', look: 0.4, seed: 61 };
  const womanCalm = makeSet({ ...womanO, eye: 'calm' }), womanWide = makeSet({ ...womanO, eye: 'wide' });
  const screamCalm = makeSet({ skin: '#f6dfc6', hair: '#3a2c24', jacket: '#5f8f6a', tie: '#f3e2b4', hat: 'bowler', hatColor: '#2f2b33', eye: 'calm', look: -0.4, seed: 62 });
  const screamWide = makeSet({ skin: '#f6dfc6', hair: '#3a2c24', jacket: '#5f8f6a', tie: '#f3e2b4', hat: 'bowler', hatColor: '#2f2b33', eye: 'wide', look: -0.4, seed: 62 });
  const doubtSet = makeSet({ skin: '#f6dfc6', hair: '#5a3c28', jacket: '#7a5a3c', tie: '#e8d8b0', hat: 'bowler', hatColor: '#3b3340', eye: 'stern', look: 0.5, seed: 63 });

  // =============================================================================
  // THE BRIDGE (x = 0)
  // =============================================================================
  const BR = place('bridge');
  const NIGHT = place('night', BR), DAY83 = place('day83', BR), TODAY = place('today', BR);
  const bridge = buildBridge();
  BR.add(bridge.structure, bridge.cables);
  {
    const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 700), toonMap(waterTex('#3aa6cf', 2, [36, 28])));
    water.rotation.x = -Math.PI / 2; water.position.y = WY; water.receiveShadow = true;
    BR.add(water);
    const B = new Batch();
    const paving = toonMap(stoneTex('#cdbfa6', 6, [6, 5])), stoneA = toonMap(stoneTex('#c3ac8e', 5, [4, 3]));
    const land = toonMap(mudTex('#a9b784', 3, [30, 60]));
    B.box(land, 260, 2, 700, -208, -11, 0, { noEdge: true }); // Manhattan bank
    B.box(land, 260, 2, 700, 208, -11, 0, { noEdge: true }); // Brooklyn bank
    B.box(stoneA, 20, 12, 20, -96, -6, 0, { hull: 0.05 }); // Manhattan approach (top y = 0)
    B.box(stoneA, 26, 12, 20, 99, -6, 0, { hull: 0.05 }); // Brooklyn approach
    B.box(paving, 44, 7, 32, -128, -6.5, 0, { hull: 0.05 }); // plaza at the foot of the stairs (top y = -3)
    for (const sx of [-1, 1]) for (const z of CZ) B.box('#4a5160', 1.4, 1.1, 1.2, sx * (AX + 0.2), 0.55, z, { hull: 0.04 }); // cable anchors
    // the gate at the Manhattan end of the promenade
    for (const z of [-2.7, 2.7]) {
      B.box(stoneA, 1.0, 4.0, 1.0, -96, 2.0, z, { hull: 0.04 });
      B.box(stoneA, 1.3, 0.3, 1.3, -96, 4.15, z, { hull: 0.03 });
      B.box(flat('#ffe9a8'), 0.36, 0.5, 0.36, -96, 4.6, z, { hull: 0.03 });
    }
    const arch = new THREE.TorusGeometry(2.7, 0.09, 6, 22, Math.PI);
    B.add(arch, toon('#4a5160'), TM(-96, 4.0, 0, { ry: Math.PI / 2 }));
    // the stairs: twelve wooden steps from the plaza (y = -3) up to the approach (y = 0)
    const stepW = toonMap(woodTex('#a57c52', 11, 3)), rail = toonMap(woodTex('#7a5636', 12, 1));
    for (let i = 0; i < NS; i++) B.box(stepW, RUN, RISE * (i + 1), 3.3, XB + RUN * (i + 0.5), -3 + RISE * (i + 1) / 2, 0, { hull: 0.012 });
    const sl = Math.atan2(NS * RISE, NS * RUN), len = Math.hypot(NS * RISE, NS * RUN);
    for (const z of [-1.72, 1.72]) {
      B.box(rail, len + 0.4, 0.5, 0.14, XB + NS * RUN / 2, -1.5 + 0.2, z, { rz: sl, hull: 0.02 });
      B.box(rail, len + 0.2, 0.1, 0.12, XB + NS * RUN / 2 - 0.1, -1.5 + 1.25, z, { rz: sl, hull: 0.02 });
      for (let i = 0; i <= NS; i += 2) B.box(rail, 0.09, 1.0, 0.09, XB + RUN * i, -3 + RISE * i + 0.72, z, { noEdge: true });
    }
    // lamps: along the promenade and the outer rails
    for (const x of PROM_LAMPS) lampPost(B, x, 1.0, 0, 4.6);
    for (const x of RAIL_LAMPS) for (const z of [-7.3, 7.3]) lampPost(B, x, 0, z, 3.6);
    for (const x of [-100, 100]) for (const z of [-8.5, 8.5]) lampPost(B, x, 0, z, 3.6);
    for (const [x, z] of [[-112.5, -4.5], [-112.5, 4.5], [-124, -9], [-124, 9]]) lampPost(B, x, -3, z, 3.4);
    // toy boats on the river
    boat(B, -18, 48, 1.5, '#f6efe0', 0.3); boat(B, 14, 70, 1.2, '#f0c9a0', -0.4); boat(B, 26, 34, 1.0, '#f6efe0', 0.9);
    boat(B, -8, -40, 1.4, '#f6efe0', 2.6); boat(B, 30, -70, 1.6, '#e9d9b8', 0.2); boat(B, -30, 90, 1.3, '#f6efe0', -0.2);
    // trees on the Manhattan bank (shot 2 looks out from under them)
    for (const [x, z, s, h] of [[-96.2, 63.5, 21, 6.4], [-92, 76, 22, 5.6], [-112, 50, 23, 6.0], [-118, 72, 24, 6.6], [-94, -52, 25, 6.2], [-108, -66, 26, 5.8], [96, 48, 27, 6.4], [104, -44, 28, 6.0], [118, 66, 29, 6.4]]) {
      canopyTree(BR, B, x, -10, z, { h, seed: s, leanX: ((s % 3) - 1) * 0.5, canopyScale: 4.2 });
    }
    BR.add(B.build());
    foregroundCanopy(BR, -96.5, -2.6, 57.7, { scale: 6, seed: 41, ry: -0.99 });
    // brick city on both banks
    const blds = [
      [-120, -3, -23, 8, 0.0, 1], [-133, -3, -24, 6, 0.0, 2], [-121, -3, 23, 7, Math.PI, 3], [-134, -3, 24, 9, Math.PI, 4], [-146, -10, -44, 9, 0.6, 5], [-150, -10, 40, 8, 2.4, 6],
      [-160, -10, 0, 10, Math.PI / 2, 11], [128, -10, -26, 6, -0.4, 7], [130, -10, 26, 7, 3.4, 8], [150, -10, -4, 8, -Math.PI / 2, 9], [142, -10, 52, 6, 3.0, 10],
    ];
    for (const [x, y, z, floors, ry, seed] of blds) {
      const b = building({ W: 10 + (seed % 3) * 2, D: 9, floors, seed, litRatio: 0.45, brick: ['#a9573f', '#b8694a', '#96503f'][seed % 3] });
      b.position.set(x, y, z); b.rotation.y = ry;
      BR.add(b);
    }
  }

  // ---- 1883 dressing: banner, flags, the tape measure, bunting, the MAY 30 board --------
  const banner = new THREE.Group(), tapeTag = sign(['1,595 FEET'], 34, 8.6, { k: 8, bg: '#f5d23a' }), may30 = new THREE.Group();
  {
    const B = new Batch();
    for (const sx of [-1, 1]) for (const z of [-8.6, 8.6]) { // flags on the towers
      B.cyl('#e9e2d0', 0.08, 0.1, 5, sx * HS, TOP + 3.8, z, { seg: 6, noEdge: true });
      B.box('#e8392c', 2.6, 1.5, 0.06, sx * HS + 1.4, TOP + 5.4, z, { hull: 0.03, noEdge: true });
    }
    // yellow tape measure along the main span, tower to tower
    const tapeT = tex(1024, 64, (c, w, h) => {
      c.fillStyle = '#f5d23a'; c.fillRect(0, 0, w, h);
      c.fillStyle = INK;
      for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 5, x % 128 ? h * 0.4 : h * 0.75);
    }, [6, 1]);
    B.box(new THREE.MeshBasicMaterial({ map: tapeT }), 2 * HS - TT, 1.1, 0.12, 0, -1.25, 7.42, { hull: 0.03, noEdge: true });
    for (const sx of [-1, 1]) B.box('#e8392c', 0.5, 1.9, 0.5, sx * (HS - TT / 2 - 0.2), -1.25, 7.5, { hull: 0.04 });
    // bunting on the stair rails and across the gate
    const bunt = ['#e8392c', '#f6efe0', '#3f6fb4'].map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    const sl = Math.atan2(NS * RISE, NS * RUN);
    for (const z of [-1.8, 1.8]) for (let i = 0; i < 16; i++) {
      const x = XB - 0.2 + i * 0.36;
      B.add(new THREE.CircleGeometry(0.17, 3), bunt[i % 3], TM(x, -3 + (x - XB) * Math.tan(sl) + 0.98, z, { ry: -Math.PI / 2, rz: -Math.PI / 2 }));
    }
    for (let i = 0; i < 13; i++) {
      const z = -2.4 + i * 0.4;
      B.add(new THREE.CircleGeometry(0.2, 3), bunt[i % 3], TM(-96.02, 3.55 - 0.5 * Math.cos((z / 2.4) * Math.PI / 2), z, { ry: -Math.PI / 2, rz: -Math.PI / 2 }));
    }
    DAY83.add(B.build());
    // OPENED MAY 1883: unrolls down the Manhattan tower's river... its west face, above the arches
    const bn = sign(['OPENED', 'MAY 1883'], 14, 4.6, { k: 3, bg: '#f6efe0', fg: '#b3262e' });
    bn.position.y = 2.75;
    banner.add(bn);
    const bp = new Batch();
    for (const dx of [-6.2, 6.2]) bp.box('#7a5636', 0.3, 5.6, 0.3, dx, 2.8, -0.25, { noEdge: true });
    banner.add(bp.build({ cast: false }));
    banner.position.set(-HS, TOP + 1.3, 0);
    banner.rotation.y = -0.69;
    DAY83.add(banner);
    tapeTag.position.set(0, -6.6, 9.5);
    tapeTag.rotation.y = -1.08;
    DAY83.add(tapeTag);
    // MAY 30 calendar board on the wall beside the stairs
    const mb = new Batch();
    for (const z of [2.75, 5.45]) mb.box(toonMap(woodTex('#7a5636', 12, 1)), 0.14, 3.0, 0.14, -105.7, 1.5, z, { hull: 0.02 });
    may30.add(mb.build());
    const s30 = sign(['MAY', '30'], 2.7, 2.0, { bg: '#fbf6e6', fg: '#b3262e', k: 1.4 });
    s30.position.set(-105.8, 2.0, 4.1);
    s30.rotation.y = -Math.PI / 2;
    may30.add(s30);
    DAY83.add(may30);
  }
  anims.push((t) => {
    banner.scale.set(1, Math.max(0.02, smooth((t - W.may + 0.25) / 0.35)), 1);
    show(tapeTag, t, W.longest, 0.3);
    may30.visible = t >= CUTS[3] - 0.05;
  });
  // two watchers on the bank (shot 2)
  for (const [x, z, k] of [[-98.05, 59.86, 2], [-97.65, 56.84, 5]]) {
    const c = regChar(DAY83, makeCharacter(CROWD[k]), x, -10, z, -0.99, (t) => {
      c.pose({ hip: 0.01 * Math.sin(t * 2.2 + k), head: -0.12 * (k === 2 ? 1 : -1), armR: k === 2 ? { x: 0.42, y: 1.5 + 0.03 * Math.sin(t * 4), bend: 1 } : { hang: 0.12 }, armL: { hang: -0.1 }, mouth: 'o', blink: Math.abs((t % 2.9) - 1.4) < 0.07 });
    }, (t) => t < CUTS[2]);
  }

  // ---- shot 3: the group at the gate -------------------------------------------------
  {
    const spots = [[-100.9, 1.9, 0], [-100.1, 0.5, 1], [-99.3, 1.6, 3], [-98.9, -0.3, 5], [-99.9, -1.0, 6]];
    spots.forEach(([x, z, k], i) => {
      const doubter = i === 0;
      const c = regChar(DAY83, makeCharacter(doubter ? doubtSet : CROWD[k]), x, 0, z, -0.95, (t) => {
        if (doubter) {
          const back = smooth((t - W.trust + 0.45) / 0.5);
          c.g.position.x = x - 0.45 * back;
          c.pose({ hip: 0.012 * Math.sin(t * 2.4), lean: 0.06 * back, head: 0.2 * Math.sin(t * 9) * (t > W.trust - 0.5 ? 1 : 0.15),
            armR: { x: 0.42, y: lerp(0.9, 1.25, back), bend: 1 }, armL: { x: -0.42, y: lerp(0.9, 1.25, back), bend: -1 }, mouth: 'o', blink: false });
        } else {
          c.pose({ hip: 0.01 * Math.sin(t * 2.2 + i), lean: -0.05, head: -0.22 + 0.04 * Math.sin(t * 1.6 + i),
            armR: i === 1 ? { x: 0.4, y: 1.62 + 0.03 * Math.sin(t * 4), bend: 1 } : { hang: 0.12 }, armL: { hang: -0.12 }, mouth: i % 2 ? 'o' : 'smile', blink: Math.abs(((t + i) % 2.7) - 1.3) < 0.07 });
        }
      }, (t) => t >= CUTS[2] - 0.1 && t < CUTS[3]);
    });
  }

  // ---- shots 4 to 6: the crowd on the stairs -----------------------------------------
  const stairs = [];
  {
    const r = rng(77);
    const add = (set, x, z, o = {}) => {
      const m = { x0: x, z, seed: r() * 10, dir: z < 0 ? -1 : 1, ...o };
      m.c = regChar(DAY83, makeCharacter(set), x, stairY(x), z, -Math.PI / 2, null, (t) => t >= CUTS[3] - 0.1);
      stairs.push(m);
      return m;
    };
    let n = 0;
    const row = (x, zs) => zs.forEach((z) => add(CROWD[[0, 1, 3, 4, 5, 7, 8, 9][(n++ * 3 + 1) % 8]], x + (r() - 0.5) * 0.12, z + (r() - 0.5) * 0.1));
    row(XB - 0.9, [-1.5, -0.6]);
    row(XB + RUN * 1.5, [-1.25, -0.5]);
    row(XB + RUN * 3.5, [-1.2, -0.45, 1.3]);
    row(XB + RUN * 5.5, [-1.25, -0.5, 1.2]);
    row(XB + RUN * 7.5, [-1.2, -0.4, 1.3]);
    row(XB + RUN * 9.5, [-1.25, -0.45, 0.4, 1.2]);
    row(XB + RUN * 11.5, [-1.2, -0.4, 0.45, 1.25]);
    row(-105.3, [-1.3, -0.3, 0.7, 1.6]);
    row(-104.4, [-0.8, 0.3, 1.2]);
    const woman = add(womanCalm, XB + RUN * 5.5, 0.3, { role: 'woman' }), womanW = add(womanWide, XB + RUN * 5.5, 0.3, { role: 'woman', wide: true });
    const scr = add(screamCalm, XB + RUN * 8.5, 0.5, { role: 'scream' }), scrW = add(screamWide, XB + RUN * 8.5, 0.5, { role: 'scream', wide: true });
    anims.push((t) => {
      if (t < CUTS[3] - 0.1 || t >= CUTS[6]) return;
      const walkT = Math.min(t, W.fell) - 11.0, moving = t < W.fell;
      const press = smooth((t - W.crush + 0.25) / 1.7);
      woman.c.g.visible = t < W.fell - 0.05 || t >= CUTS[5]; womanW.c.g.visible = !woman.c.g.visible;
      scr.c.g.visible = t < W.screamed - 0.1; scrW.c.g.visible = !scr.c.g.visible;
      for (const m of stairs) {
        const c = m.c;
        let x = m.x0;
        if (!m.role) x += m.dir * 0.2 * walkT * (0.5 + 0.1 * m.seed);
        x = Math.max(XB - 1.6, Math.min(-104.0, x));
        const top = (x - (XB - 1.2)) / 7.4; // 0 at the foot, 1 at the head of the stairs
        x = lerp(x, XB - 1.3 + (x - (XB - 1.3)) * 0.58, press) + 0.05 * press * Math.sin(t * 9 + m.seed * 3);
        c.g.position.set(x, stairY(x), m.z * (1 - 0.06 * press));
        const alarm = smooth((t - W.screamed - 0.1 - (1 - clamp01(top)) * 0.7) / 0.25);
        const blink = Math.abs(((t + m.seed) % 2.8) - 1.3) < 0.07;
        if (m.role === 'woman' && t < CUTS[5]) {
          const f = smooth((t - W.fell + 0.3) / 0.38), wob = Math.sin((t - W.fell) * 14) * 0.08 * Math.exp(-Math.max(0, t - W.fell) * 4);
          c.pose({ hip: -0.44 * f, lean: 0.3 * f * (1 - 0.5 * f) + wob * f, head: -0.12 * f,
            legs: f > 0.15 ? { L: { x: lerp(-0.08, -0.36, f), y: 0.02 }, R: { x: lerp(0.08, 0.3, f), y: 0.04 } } : null,
            armR: { x: lerp(0.3, 0.52, f), y: lerp(0.9, 1.3 - 0.44 * f, f), bend: 1 }, armL: { x: lerp(-0.3, -0.5, f), y: lerp(0.9, 1.25 - 0.44 * f, f), bend: -1 }, mouth: f > 0.2 ? 'o' : 'smile', blink: false });
          continue;
        }
        if (m.role === 'scream' && t < CUTS[5]) {
          const u = smooth((t - W.screamed + 0.12) / 0.2), sh = 0.03 * Math.sin(t * 22) * u;
          c.pose({ hip: 0.02 * u, lean: -0.05 * u, head: -0.1 * u,
            armR: { x: lerp(0.2, 0.36, u) + sh, y: lerp(0.8, 1.78, u), bend: 1 }, armL: { x: lerp(-0.2, -0.36, u) - sh, y: lerp(0.8, 1.76, u), bend: -1 }, mouth: u > 0.3 ? 'open' : 'smile', blink: false });
          continue;
        }
        if (press > 0.02) {
          const up = m.seed % 3 < 1;
          c.pose({ hip: 0.035 * Math.abs(Math.sin(t * 10 + m.seed * 4)) * press, lean: 0.1 * press * m.dir * -1, head: 0.1 * Math.sin(t * 5 + m.seed),
            armR: up ? { x: 0.34, y: 1.5 + 0.08 * Math.sin(t * 8 + m.seed), bend: 1 } : { x: 0.36, y: 1.02, bend: 1 }, armL: up ? { x: -0.34, y: 1.45 + 0.08 * Math.cos(t * 8 + m.seed), bend: -1 } : { x: -0.36, y: 1.0, bend: -1 }, mouth: 'o', blink: false });
        } else if (moving) {
          c.pose({ ...walkPose(t * 1.5 + m.seed, 0.6), mouth: 'smile', blink });
        } else {
          c.pose({ hip: 0.008 * Math.sin(t * 3 + m.seed), head: lerp(0.04 * Math.sin(t * 1.5 + m.seed), -0.2, alarm), lean: -0.04 * alarm,
            armR: alarm > 0.5 && m.seed % 2 < 1 ? { x: 0.3, y: 1.2, bend: 1 } : { hang: 0.12 }, armL: { hang: -0.12 }, mouth: alarm > 0.4 ? 'o' : 'smile', blink: alarm < 0.3 && blink });
        }
      }
    });
  }
  // hats that come off in the press and roll down the steps
  {
    const defs = [[-107.6, -0.9, 18.95, '#2f2b33', 1], [-108.4, 0.6, 19.2, '#3b3340', 0], [-107.0, 0.9, 19.45, '#4a3a30', 1], [-108.9, -0.3, 19.7, '#2b2a30', 0], [-107.9, 1.2, 19.95, '#3f5d52', 1], [-109.3, 0.9, 20.2, '#2f2b33', 0]];
    for (const [x0, z, at, col, top] of defs) {
      const b = new Batch();
      b.cyl(col, 0.15, 0.16, top ? 0.3 : 0.17, 0, 0, 0, { rx: Math.PI / 2, seg: 12, hull: 0.02 });
      b.cyl(col, 0.26, 0.26, 0.03, 0, 0, -(top ? 0.15 : 0.085), { rx: Math.PI / 2, seg: 14, hull: 0.02 });
      const h = new THREE.Group();
      h.add(b.build());
      DAY83.add(h);
      anims.push((t) => {
        const dt = t - at;
        h.visible = dt > 0 && t < CUTS[6];
        if (!h.visible) return;
        const x = Math.max(XB - 2.6 - z * 0.3, x0 - 1.9 * dt + 0.25 * dt * dt * (dt < 2 ? 1 : 0));
        const fall = Math.max(0, 1.75 - 5 * dt * dt);
        h.position.set(x, stairY(x) + 0.27 + fall + 0.22 * Math.abs(Math.sin(dt * 8)) * Math.exp(-dt * 0.7), z + 0.25 * dt * (z > 0 ? 1 : -1));
        h.rotation.set(0, Math.PI / 2 + 0.4 * Math.sin(dt * 3), dt * 7);
      });
    }
  }

  // ---- the night crossing ------------------------------------------------------------
  const paradeX0 = (t) => (t < 10 ? -12.5 + 1.4 * t : 77 + 1.4 * (t - 34));
  const parade = [];
  {
    const eA = elephantProto('#9ea6b6', '#c8383a'), eB = elephantProto('#aab1be', '#3f7fb4'), eJ = elephantProto('#939cae', '#b3262e');
    const cA = camelProto('#cfa468', '#3f7fb4', 1), cB = camelProto('#c49758', '#c8383a', 2);
    for (let k = 0; k < 20; k++) parade.push({ a: makeAnimal(k % 2 ? eB : eA, 1 - (k % 3) * 0.04), off: 3.6 * k, seed: k * 0.37 });
    for (let j = 0; j < 17; j++) parade.push({ a: makeAnimal(j % 2 ? cB : cA, 0.96 - (j % 3) * 0.03, 1.3), off: 72.5 + 2.8 * j, seed: j * 0.41 });
    const jumbo = makeAnimal(eJ, 1.5);
    parade.push({ a: jumbo, off: 127, seed: 0.2 });
    for (const p of parade) NIGHT.add(p.a.g);
    // JUMBO name board, carried on his back
    const jb = new THREE.Group(), b = new Batch();
    for (const dx of [-0.6, 0.6]) b.box(toonMap(woodTex('#7a5636', 12, 1)), 0.06, 0.8, 0.06, dx, 0.4, -0.05, { noEdge: true });
    jb.add(b.build());
    const js = sign(['JUMBO'], 1.55, 0.56, { bg: '#f5be32', fg: '#7a1c22' });
    js.position.y = 1.05;
    jb.add(js);
    jb.position.set(0.0, 2.68, 0);
    jb.rotation.y = 1.0;
    jumbo.body.add(jb);
    anims.push((t) => {
      if (!isNight(t)) return;
      const x0 = paradeX0(t);
      for (const p of parade) {
        const x = x0 - p.off;
        p.a.g.visible = x > -88 && x < 110;
        if (!p.a.g.visible) continue;
        p.a.g.position.set(x, 0, LANE);
        p.a.walk(x, p.seed);
      }
      show(jb, t, W.jumbo, 0.3);
    });
  }
  // lamp glows, moon and stars
  const skyNight = new THREE.Group();
  {
    const gm = new THREE.SpriteMaterial({ map: glowTex(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
    const glow = (x, y, z, s) => { const sp = new THREE.Sprite(gm); sp.position.set(x, y, z); sp.scale.setScalar(s); NIGHT.add(sp); };
    for (const x of PROM_LAMPS) glow(x, 5.9, 0, 3.4);
    for (const x of RAIL_LAMPS) for (const z of [-7.3, 7.3]) glow(x, 3.9, z, 3.0);
    for (const z of [-2.7, 2.7]) glow(-96, 4.6, z, 3.0);
    for (const [x, z] of [[-18, 48], [14, 70], [26, 34], [-8, -40], [30, -70], [-30, 90]]) glow(x, WY + 1.8, z, 5);
    const far = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
    const moon = new THREE.Mesh(new THREE.CircleGeometry(9, 28), far('#fff6d8'));
    moon.position.set(-150, 84, -78); moon.lookAt(0, 0, 0);
    skyNight.add(moon);
    const sb = new Batch(), r = rng(5), sm = far('#eef4ff');
    for (let i = 0; i < 110; i++) {
      const az = r() * TAU, el = 0.2 + r() * 1.1, d = 300;
      const m = new THREE.Matrix4().lookAt(V3(d * Math.cos(el) * Math.cos(az), d * Math.sin(el), d * Math.cos(el) * Math.sin(az)), V3(0, 0, 0), _Y);
      m.setPosition(d * Math.cos(el) * Math.cos(az), d * Math.sin(el), d * Math.cos(el) * Math.sin(az));
      sb.add(new THREE.CircleGeometry(0.5 + r() * 0.7, 5), sm, m);
    }
    skyNight.add(sb.build({ cast: false }));
    NIGHT.add(skyNight);
  }
  // the counters, the fingerpost and the poster on the promenade
  const count21 = [], count17 = [];
  const armM = new THREE.Group(), armB = new THREE.Group(), posterPost = new THREE.Group();
  {
    const wood = toonMap(woodTex('#7a5636', 12, 1));
    const counter = (x, title, n, list) => {
      const grp = new THREE.Group(), b = new Batch();
      b.box(wood, 0.16, 3.6, 0.16, 0, 2.8, -0.12, { hull: 0.02 });
      b.box(flat(INK), 3.3, 2.5, 0.08, 0, 5.6, -0.04, { noEdge: true });
      b.plane(labMat([title], { w: 1024, h: 250, bg: '#b3262e', fg: '#fff6e6' }), 3.1, 0.75, 0, 6.38, 0.02);
      grp.add(b.build());
      for (let i = 0; i <= n; i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.5), labMat([String(i)], { w: 512, h: 250, bg: '#fbf6e6', border: false, pad: 0.04 }));
        m.position.set(0, 5.2, 0.02);
        grp.add(m);
        list.push(m);
      }
      grp.position.set(x, 0, 0);
      grp.rotation.y = 1.01;
      NIGHT.add(grp);
    };
    counter(10, 'ELEPHANTS', 21, count21);
    counter(1, 'CAMELS', 17, count17);
    const b = new Batch();
    b.box(wood, 0.18, 6.0, 0.18, -12, 4.0, 0, { hull: 0.02 });
    b.sph('#f5be32', 0.2, -12, 7.15, 0, { hull: 0.02 });
    NIGHT.add(b.build());
    for (const [grp, text, dir, y] of [[armM, 'MANHATTAN', -1, 6.45], [armB, 'BROOKLYN', 1, 5.4]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 0.94), new THREE.MeshBasicMaterial({ map: arrowTex(text, dir), transparent: true, alphaTest: 0.5 }));
      m.position.x = dir * 1.7;
      grp.add(m);
      grp.position.set(-12 + 0.12, y, 0.12);
      grp.rotation.y = 1.01;
      NIGHT.add(grp);
    }
    // the poster on the lamp post at x = -20
    const pb = new Batch();
    pb.box(flat(INK), 2.42, 3.12, 0.06, 0, 0, 0, { noEdge: true });
    pb.plane(new THREE.MeshBasicMaterial({ map: elephantPosterTex() }), 2.3, 3.0, 0, 0, 0.04);
    posterPost.add(pb.build({ cast: false }));
    posterPost.position.set(-20 - 0.14, 3.95, 0.2);
    posterPost.rotation.y = -0.64;
    NIGHT.add(posterPost);
  }
  anims.push((t) => {
    if (!isNight(t)) return;
    const n21 = Math.round(21 * clamp01((t - 30.4) / (W.n21 - 30.4))), n17 = Math.round(17 * clamp01((t - W.n21 - 0.25) / (W.n17 - W.n21 - 0.25)));
    count21.forEach((m, i) => { m.visible = i === n21; });
    count17.forEach((m, i) => { m.visible = i === n17; });
    show(armM, t, W.manhattan, 0.25);
    show(armB, t, W.brooklyn, 0.25);
  });
  // spectators on the promenade
  {
    const r = rng(31);
    const xs = [];
    for (let x = -45; x <= 25; x += 1.25) {
      if (x > -23.5 && x < -17.5) continue; // Barnum and his poster
      if (PROM_LAMPS.some((l) => Math.abs(l - x) < 0.5) || Math.abs(x - 10) < 0.6 || Math.abs(x - 1) < 0.6 || Math.abs(x + 12) < 0.6) continue;
      xs.push(x);
    }
    xs.forEach((x, i) => {
      const z = i % 2 ? 0.55 : -0.45, seed = r() * 10;
      const c = regChar(NIGHT, makeCharacter(CROWD[(i * 7 + 2) % CROWD.length]), x + (r() - 0.5) * 0.3, 1.0, z, 0.2, (t) => {
        const cheer = 0.35 + 0.65 * smooth((t - W.thousands + 0.5) / 0.5) * (t < W.broke + 0.6 ? 1 : 0.5);
        const up = seed % 3 < 1.6;
        c.pose({ hip: 0.03 * cheer * Math.abs(Math.sin(t * 6 + seed)), head: 0.06 * Math.sin(t * 2 + seed),
          armR: up ? { x: 0.34, y: 1.3 + 0.35 * cheer + 0.06 * Math.sin(t * 7 + seed), bend: 1 } : { hang: 0.14 },
          armL: up && seed % 2 < 1 ? { x: -0.34, y: 1.25 + 0.35 * cheer + 0.06 * Math.cos(t * 7 + seed), bend: -1 } : { hang: -0.14 },
          mouth: up ? 'grin' : 'o', blink: Math.abs(((t + seed) % 3.1) - 1.5) < 0.07 });
      }, (t, cam) => Math.abs(cam.x - x) < 34);
    });
  }
  // Barnum: at the roadside in the hook, by his poster in shot 10
  for (const [set, when] of [[barnumHappy, (t) => t < 10], [barnumSmug, (t) => t >= 10]]) {
    const c = regChar(NIGHT, makeCharacter(set), 0, 0, 0, 0.3, (t) => {
      if (t < 10) {
        c.g.position.set(-8.9, 0, 5.95);
        const wv = Math.sin(t * 7);
        c.pose({ hip: 0.014 * Math.abs(Math.sin(t * 3.5)), lean: 0.06, head: 0.1,
          armR: { x: 0.44 + 0.12 * wv, y: 1.55 + 0.1 * Math.cos(t * 7), bend: 1 }, armL: { x: -0.4, y: 1.0, bend: -1 }, mouth: 'grin', blink: Math.abs((t % 2.6) - 1.2) < 0.07 });
      } else {
        c.g.position.set(-21.6, 1.0, 0.75);
        const pt = smooth((t - W.advertising + 0.4) / 0.4);
        c.pose({ hip: 0.01 * Math.sin(t * 2.4), lean: -0.04, head: -0.08,
          armR: { x: lerp(0.3, 0.55, pt), y: lerp(0.9, 1.55, pt) + 0.02 * Math.sin(t * 5), bend: -1 }, armL: { x: -0.36, y: 1.0, bend: -1 }, mouth: 'grin', blink: Math.abs((t % 2.9) - 1.2) < 0.07 });
      }
    }, when);
  }

  // ---- today: cars and glass towers, the sign --------------------------------------------
  const cars = [], sign100 = sign(['100,000', 'A DAY'], 4.6, 2.3, { k: 1.6, bg: '#1f7a4a', fg: '#fff6e6' });
  {
    const protos = ['#e8392c', '#f5be32', '#3f7fb4', '#f6efe0', '#4f8a72', '#2f2b33'].map(carProto);
    const r = rng(12);
    for (const [z, dir] of [[3.0, 1], [5.4, 1], [-3.0, -1], [-5.4, -1]]) {
      for (let i = 0; i < 12; i++) {
        const m = protos[Math.floor(r() * protos.length)].clone();
        m.scale.setScalar(1.15);
        m.rotation.y = dir > 0 ? 0 : Math.PI;
        TODAY.add(m);
        cars.push({ m, z, dir, x0: i * 17.5 + r() * 6, v: 8 + (Math.abs(z) < 4 ? 2.5 : 0) });
      }
    }
    const B = new Batch();
    const towers = [[122, -38, 16, 62, 14, '#5f93b8', 1], [140, -12, 18, 84, 16, '#6aa3c2', 2], [128, 22, 15, 54, 15, '#4f86ae', 3], [150, 44, 18, 72, 16, '#6aa3c2', 4], [162, -52, 20, 96, 18, '#5f93b8', 5],
      [170, 10, 18, 66, 18, '#7ab0c8', 6], [136, 70, 16, 58, 14, '#5f93b8', 7], [150, -90, 18, 70, 16, '#4f86ae', 8], [120, -70, 14, 46, 14, '#7ab0c8', 9]];
    for (const [x, z, w, h, d, c, s] of towers) {
      B.box(toonMap(glassTex(c, s)), w, h, d, x, -10 + h / 2, z, { hull: 0.08 });
      B.box(shade(c, -0.1), w * 0.5, 4, d * 0.5, x, -10 + h + 2, z, { hull: 0.06 });
    }
    TODAY.add(B.build());
    sign100.position.set(HS - TT / 2 - 0.3, 9.4, 4.2);
    sign100.rotation.y = -Math.PI / 2;
    TODAY.add(sign100);
  }
  anims.push((t) => {
    if (!isToday(t)) return;
    for (const c of cars) {
      const x = ((c.x0 + c.v * t * c.dir) % 210 + 210) % 210 - 104;
      c.m.position.set(x, 0, c.z);
    }
    show(sign100, t, W.n100, 0.3);
  });

  // =============================================================================
  // THE BRIDGE OFFICE (x = 600)
  // =============================================================================
  const OF = place('office');
  const OX = 600;
  const cardNo = sign(['NO'], 0.52, 0.38, { bg: '#e8392c', fg: '#fff6e6' }), cardYes = sign(['YES'], 0.52, 0.38, { bg: '#3f9a5a', fg: '#fff6e6' });
  const cal83 = sign(['1883'], 0.78, 0.62, { bg: '#fbf6e6', fg: '#b3262e' }), cal84 = sign(['1884'], 0.78, 0.62, { bg: '#fbf6e6', fg: '#b3262e' });
  const calFlip = new THREE.Group();
  {
    const B = new Batch();
    const wall = toonMap(plasterTex('#e3cfa4', 4)), wood = toonMap(woodTex('#7a5234', 4, 2)), woodL = toonMap(woodTex('#b98a54', 6, 3));
    B.box(toonMap(woodTex('#a9794d', 8, 6, [5, 5])), 10, 0.2, 10, OX, -0.1, 1.5, { noEdge: true });
    B.box(wall, 10, 4.2, 0.3, OX, 2.1, -3.15, { noEdge: true });
    B.box(wall, 0.3, 4.2, 10, OX - 4.85, 2.1, 1.5, { noEdge: true });
    B.box(wall, 0.3, 4.2, 10, OX + 4.85, 2.1, 1.5, { noEdge: true });
    B.box(toon('#efe6d0'), 10, 0.2, 10, OX, 4.3, 1.5, { noEdge: true });
    B.box(wood, 9.4, 0.24, 0.1, OX, 0.12, -2.95, { noEdge: true });
    B.box(wood, 9.4, 0.1, 0.08, OX, 1.02, -2.96, { noEdge: true });
    for (const z of [-1.2, 1.6]) B.box(wood, 9.6, 0.26, 0.3, OX, 4.07, z, { noEdge: true });
    // door and its plate
    B.box(toonMap(woodTex('#6a4a34', 12, 2)), 1.15, 2.3, 0.1, OX - 3.1, 1.15, -2.95, { hull: 0.02 });
    B.box(wood, 1.35, 0.12, 0.14, OX - 3.1, 2.36, -2.95, { noEdge: true });
    B.sph('#e0b354', 0.06, OX - 2.68, 1.1, -2.86, { hull: 0.01 });
    B.box(flat(INK), 1.62, 0.5, 0.04, OX - 3.1, 2.78, -2.95, { noEdge: true });
    B.plane(labMat(['BRIDGE OFFICE'], { w: 1024, h: 290, bg: '#e9d49a' }), 1.54, 0.43, OX - 3.1, 2.78, -2.92);
    // the elephant poster
    B.box(wood, 1.86, 2.46, 0.06, OX - 1.25, 1.98, -2.96, { hull: 0.02 });
    B.plane(new THREE.MeshBasicMaterial({ map: elephantPosterTex() }), 1.7, 2.3, OX - 1.25, 1.98, -2.92);
    // desk, with a brass lamp, ink and ledgers
    const DX = OX + 1.5, DZ = -1.3;
    B.box(woodL, 2.0, 0.08, 0.95, DX, 0.8, DZ, { hull: 0.02 });
    B.box(wood, 1.84, 0.74, 0.06, DX, 0.4, DZ + 0.42, { hull: 0.015 });
    for (const dx of [-0.9, 0.9]) B.box(wood, 0.1, 0.76, 0.84, DX + dx, 0.38, DZ, { hull: 0.015 });
    B.cyl('#2f6f6a', 0.13, 0.15, 0.04, DX + 0.7, 0.86, DZ - 0.1, { seg: 12, hull: 0.012 });
    B.cyl('#2f6f6a', 0.02, 0.02, 0.46, DX + 0.7, 1.08, DZ - 0.1, { seg: 6 });
    B.cyl('#2f6f6a', 0.1, 0.22, 0.2, DX + 0.64, 1.36, DZ - 0.08, { rz: 0.5, seg: 12, hull: 0.012 });
    B.sph(flat('#fff0b8'), 0.08, DX + 0.6, 1.29, DZ - 0.08);
    for (let i = 0; i < 3; i++) B.box(i % 2 ? '#8a3c34' : '#3f5f86', 0.36, 0.07, 0.26, DX + 0.2, 0.875 + i * 0.07, DZ + 0.12, { ry: (i - 1) * 0.14, hull: 0.008, noEdge: true });
    B.cyl('#2b2a30', 0.05, 0.06, 0.08, DX - 0.1, 0.88, DZ - 0.2, { seg: 8, hull: 0.01 });
    // calendar backing, shelves, cabinet, pendant lamps
    B.box(wood, 0.92, 1.0, 0.05, OX + 2.7, 2.4, -2.96, { hull: 0.015 });
    B.box(wood, 0.5, 3.0, 2.6, OX + 4.45, 1.5, 0.6, { hull: 0.02 });
    const r = rng(5);
    for (let s = 0; s < 4; s++) for (let i = 0; i < 9; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354', '#2f6f6a', '#b5452f'][Math.floor(r() * 5)], 0.3, 0.42 + r() * 0.12, 0.2, OX + 4.17, 0.52 + s * 0.7, -0.45 + i * 0.26, { noEdge: true });
    B.box('#6f7a84', 0.7, 1.3, 0.6, OX + 4.3, 0.65, -2.4, { hull: 0.02 });
    for (const x of [OX - 1.8, OX + 1.6]) { B.cyl('#2b2a30', 0.012, 0.012, 0.75, x, 3.7, 0.2, { seg: 5, noEdge: true }); B.cyl('#2f6f6a', 0.1, 0.36, 0.22, x, 3.25, 0.2, { seg: 14, hull: 0.012 }); B.sph(flat('#fff0b8'), 0.11, x, 3.16, 0.2); }
    // a rolled plan and a coat stand, soft in the foreground
    B.cyl(wood, 0.035, 0.05, 1.9, OX - 4.2, 0.95, -2.3, { seg: 8, hull: 0.012 });
    B.box('#5d6a78', 0.42, 0.9, 0.12, OX - 4.15, 1.32, -2.2, { rz: 0.05, hull: 0.015, noEdge: true });
    OF.add(B.build());
    cal84.position.set(OX + 2.7, 2.35, -2.9);
    OF.add(cal84);
    cal83.position.y = -0.31;
    calFlip.add(cal83);
    calFlip.position.set(OX + 2.7, 2.66, -2.86);
    OF.add(calFlip);
    OF.add(cardNo, cardYes);
  }
  // Barnum and the official
  const BPX = OX - 0.2, BSX = OX + 0.3, OFX = OX + 1.5;
  const barnumPose = (c, t) => {
    const walk = smooth((t - W.answer + 0.5) / 0.7), x = lerp(BPX, BSX, walk);
    c.g.position.set(x, 0, lerp(-1.95, -1.75, walk));
    if (walk > 0 && walk < 1) { c.pose({ ...walkPose(t * 2.4), mouth: 'grin', blink: false }); return; }
    if (walk >= 1) {
      const sh = smooth((t - W.yes - 0.15) / 0.3), pump = 0.04 * Math.sin((t - W.yes) * 16) * sh;
      c.pose({ hip: 0.01 * Math.sin(t * 2.4), lean: -0.05 * sh, head: -0.06, armR: { x: lerp(0.3, 0.62, sh), y: lerp(0.9, 1.05, sh) + pump, bend: 1 }, armL: { hang: -0.14 }, mouth: 'grin', blink: Math.abs((t % 2.6) - 1.2) < 0.07 });
      return;
    }
    const pt = smooth((t - W.barnum + 0.2) / 0.4), sag = smooth((t - W.turned) / 0.4);
    c.pose({ hip: 0.012 * Math.sin(t * 2.6), lean: lerp(0.05, -0.02, sag), head: lerp(0.1, -0.14, sag),
      armL: sag > 0.5 ? { hang: -0.14 } : { x: lerp(-0.3, -0.58, pt), y: lerp(0.9, 1.5, pt) + 0.02 * Math.sin(t * 6), bend: -1 }, armR: sag > 0.5 ? { hang: 0.14 } : { x: 0.34, y: 1.0, bend: 1 },
      mouth: sag > 0.5 ? 'o' : 'grin', blink: Math.abs((t % 2.6) - 1.2) < 0.07 });
  };
  const barnO1 = regChar(OF, makeCharacter(barnumHappy), BPX, 0, -1.95, 0, (t) => barnumPose(barnO1, t), (t) => t < W.turned + 0.1 || t > W.answer - 0.5);
  const barnO2 = regChar(OF, makeCharacter(barnumSmug), BPX, 0, -1.95, 0, (t) => barnumPose(barnO2, t), (t) => !(t < W.turned + 0.1 || t > W.answer - 0.5));
  const cardAt = V3(OFX - 0.52, 1.52, -1.9);
  const officialPose = (c, t) => {
    const no = smooth((t - W.turned + 0.25) / 0.25), yes = t > W.yes - 0.3, sh = smooth((t - W.yes - 0.15) / 0.3), pump = 0.04 * Math.sin((t - W.yes) * 16) * sh;
    const shake = t > W.turned - 0.1 && t < W.year - 0.3 ? 0.14 * Math.sin((t - W.turned) * 12) : 0;
    c.pose({ hip: 0.008 * Math.sin(t * 2.2), head: shake + (yes ? 0.06 : -0.04), lean: 0.04 * sh,
      armL: sh > 0.01 ? { x: lerp(-0.5, -0.6, sh), y: lerp(1.5, 1.05, sh) + pump, bend: -1 } : { x: -0.5, y: lerp(0.95, 1.5, no), bend: -1 },
      armR: yes && sh < 0.6 ? { x: 0.4, y: 1.5, bend: 1 } : { x: 0.3, y: 0.95, bend: 1 }, mouth: yes ? 'grin' : 'smile', blink: Math.abs((t % 3.0) - 1.4) < 0.07 });
  };
  const off1 = regChar(OF, makeCharacter(officialStern), OFX, 0, -2.0, 0, (t) => officialPose(off1, t), (t) => t < W.yes - 0.15);
  const off2 = regChar(OF, makeCharacter(officialHappy), OFX, 0, -2.0, 0, (t) => officialPose(off2, t), (t) => t >= W.yes - 0.15);
  anims.push((t) => {
    // the card: NO on "turned down", flips to YES on "yes"; then it goes to the other hand for the handshake
    const no = pop((t - W.turned + 0.05) / 0.25), flip = smooth((t - W.yes + 0.2) / 0.25), sh = smooth((t - W.yes - 0.15) / 0.3);
    const p = cardAt.clone().lerp(V3(OFX + 0.42, 1.56, -1.9), sh);
    cardNo.position.copy(p); cardYes.position.copy(p);
    cardNo.visible = no > 0.01 && flip < 0.5;
    cardYes.visible = flip >= 0.5;
    const sx = Math.max(0.03, Math.abs(1 - 2 * flip));
    cardNo.scale.set(no * sx, no, no);
    cardYes.scale.set(sx, 1, 1);
    // the calendar page: 1883 lifts off and drops away on "year"
    const u = clamp01((t - W.year + 0.12) / 0.5);
    calFlip.visible = u < 1;
    calFlip.rotation.x = -1.9 * smooth(u);
    calFlip.position.y = 2.66 - 1.2 * Math.max(0, u - 0.6);
  });

  // =============================================================================
  // THE BLUEPRINT CUTAWAY (x = 900)
  // =============================================================================
  const BD = place('blueprint');
  const BX = 900, BZ = -0.5, DY = 4.2, RD = 1.2, PXW = RD / 512;
  const nums = [], model = new THREE.Group();
  const ring0 = new THREE.Mesh(new THREE.TorusGeometry(RD + 0.03, 0.045, 8, 64), flat(INK)), ring1 = new THREE.Mesh(new THREE.TorusGeometry(RD + 0.115, 0.05, 8, 64), flat(INK));
  const badWires = [], newWires = [];
  const tag5000 = sign(['5,000+ STEEL WIRES'], 2.9, 0.5, { bg: '#f5be32' }), tagBad = sign(['BAD WIRE'], 1.25, 0.36, { bg: '#e8392c', fg: '#fff6e6' }), tag150 = sign(['+150'], 1.0, 0.44, { bg: '#f5be32' });
  const tagSix = sign(['6x'], 0.86, 0.56, { bg: '#f5be32' });
  const load = new THREE.Group(), needle = new THREE.Group(), lens = new THREE.Group();
  {
    const B = new Batch();
    const navy = tex(512, 512, (c, w, h) => {
      const r = rng(31);
      c.fillStyle = '#1c3552'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? 'rgba(210,235,250,0.05)' : 'rgba(8,16,30,0.1)'; c.beginPath(); c.ellipse(r() * w, r() * h, 40 + r() * 120, 10 + r() * 30, (r() - 0.5) * 0.6, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(170,215,240,0.2)'; c.lineWidth = 2;
      for (let x = 32; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      for (let y = 32; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    }, [10, 5]);
    B.box(toonMap(navy), 40, 16, 0.3, BX, 8, BZ - 0.15, { noEdge: true }); // the wall
    B.box(toon('#1b3350'), 60, 0.2, 40, BX, -0.1, 6, { noEdge: true }); // floor
    // shelf for the model, with a strip of river
    B.box('#2f4f78', 7.6, 0.16, 2.3, BX + 0.2, 6.78, 0.6, { hull: 0.02 });
    B.box(flat('#3aa6cf'), 3.6, 0.03, 2.0, BX, 6.875, 0.6, { noEdge: true });
    for (const dx of [-2.6, 3.0]) B.box('#345a86', 0.14, 0.9, 0.14, BX + dx, 6.3, 1.5, { rz: 0, noEdge: true });
    // the sliced cable: a short length of cable with the cut face toward us
    B.cyl('#6a7282', RD, RD, 0.5, BX, DY, BZ + 0.25, { rx: Math.PI / 2, seg: 48, hull: 0.03, noEdge: true });
    B.add(new THREE.CircleGeometry(RD, 64), new THREE.MeshBasicMaterial({ map: wiresTex(), transparent: true, alphaTest: 0.5 }), TM(BX, DY, BZ + 0.51));
    // the gauge
    B.cyl('#55606a', 0.6, 0.6, 0.12, BX + 1.85, 4.3, BZ + 0.2, { rx: Math.PI / 2, seg: 24, hull: 0.03 });
    B.add(new THREE.CircleGeometry(0.54, 28), new THREE.MeshBasicMaterial({ map: gaugeTex(), transparent: true, alphaTest: 0.5 }), TM(BX + 1.85, 4.3, BZ + 0.27));
    // the engineer's platform
    B.box('#2f4f78', 0.9, 0.1, 0.8, BX - 1.3, 0.95, 0.4, { hull: 0.02 });
    for (const [dx, dz] of [[-0.38, -0.3], [0.38, -0.3], [-0.38, 0.3], [0.38, 0.3]]) B.box('#345a86', 0.08, 0.95, 0.08, BX - 1.3 + dx, 0.47, 0.4 + dz, { noEdge: true });
    for (const dx of [-6.5, 6.5]) { B.box('#2f4f78', 1.4, 0.9, 1.0, BX + dx, 0.45, 1.2, { hull: 0.02 }); B.box('#345a86', 1.0, 0.7, 0.8, BX + dx * 0.97, 1.25, 1.15, { ry: 0.3, hull: 0.02 }); }
    BD.add(B.build({ cast: false }));
    // the model: the same bridge, squeezed short; its four cables light up gold
    const KX = 0.035, KY = 0.085;
    const ms = bridge.structure.clone(), mc = bridge.cables.clone(), mf = bridge.fat;
    for (const part of [ms, mc, mf]) part.scale.set(KX, KY, KY);
    mf.name = 'lit';
    model.add(ms, mc, mf);
    const ab = new Batch();
    for (const sx of [-1, 1]) ab.box('#b9a78c', 0.5, 1.0, 1.8, sx * (AX * KX + 0.2), -0.5, 0, { hull: 0.012 });
    model.add(ab.build({ cast: false }));
    model.position.set(BX, 6.9 - WY * KY, 0.6);
    BD.add(model);
    // 1 2 3 4 over the near tower, one above each cable
    const topY = 6.9 - WY * KY + (TOP + 2) * KY;
    CZ.forEach((z, i) => {
      const s = sign([String(i + 1)], 0.2, 0.24, { bg: '#f5be32', k: 0.4 });
      const zz = 0.6 + z * KY + (Math.abs(z) < 2 ? Math.sign(z) * 0.05 : 0);
      s.position.set(BX - HS * KX - 0.02, topY + 0.34 + (Math.abs(z) < 2 ? 0.3 : 0), zz);
      s.rotation.y = -Math.PI / 2;
      const ld = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.3 + (Math.abs(z) < 2 ? 0.3 : 0), 0.012), flat('#f5be32'));
      ld.position.set(BX - HS * KX - 0.02, topY + 0.07 + (Math.abs(z) < 2 ? 0.15 : 0), 0.6 + z * KY);
      BD.add(s, ld);
      nums.push(s, ld);
    });
    // wires that turn out to be bad, and the ring of new ones
    for (const [i, j] of [[-9, -11], [-8, -11], [-9, -10], [-7, -10], [-8, -9], [-10, -9], [-6, -11], [-7, -8]]) {
      const [px, py] = wirePos(i, j), m = new THREE.Group();
      const a = new THREE.Mesh(new THREE.CircleGeometry(15.5 * PXW, 14), flat(INK)), b = new THREE.Mesh(new THREE.CircleGeometry(12.5 * PXW, 14), flat('#a8473a'));
      b.position.z = 0.004;
      m.add(a, b);
      m.position.set(BX + px * PXW, DY + py * PXW, BZ + 0.52);
      BD.add(m);
      badWires.push(m);
    }
    const NW = 62;
    for (let i = 0; i < NW; i++) {
      const a = Math.PI / 2 - (i / NW) * TAU, m = new THREE.Group();
      const o = new THREE.Mesh(new THREE.CircleGeometry(0.042, 12), flat(INK)), f = new THREE.Mesh(new THREE.CircleGeometry(0.033, 12), flat('#ffd75a'));
      f.position.z = 0.004;
      m.add(o, f);
      m.position.set(BX + (RD + 0.055) * Math.cos(a), DY + (RD + 0.055) * Math.sin(a), BZ + 0.52);
      BD.add(m);
      newWires.push(m);
    }
    ring0.position.set(BX, DY, BZ + 0.52); ring1.position.set(BX, DY, BZ + 0.52);
    BD.add(ring0, ring1);
    tag5000.position.set(BX, 6.02, BZ + 0.6);
    tagBad.position.set(BX - 0.95, 5.42, BZ + 0.75);
    tag150.position.set(BX + 1.0, 5.42, BZ + 0.75);
    tagSix.position.set(BX + 1.85, 3.35, BZ + 0.45);
    BD.add(tag5000, tagBad, tag150, tagSix);
    // the LOAD: an iron weight on a hook under the cable
    const lb = new Batch();
    lb.box('#aab4c2', 0.05, 0.42, 0.05, 0, 0.6, 0, { noEdge: true });
    lb.add(new THREE.TorusGeometry(0.09, 0.025, 6, 14), toon('#aab4c2'), TM(0, 0.36, 0));
    lb.cyl(toonMap(ironTex('#55606e', 6)), 0.32, 0.5, 0.74, 0, -0.07, 0, { seg: 4, ry: Math.PI / 4, hull: 0.03 });
    lb.plane(labMat(['LOAD'], { w: 512, h: 220, bg: '#f6efe0' }), 0.5, 0.22, 0, -0.1, 0.34);
    load.add(lb.build({ cast: false }));
    load.position.set(BX, 2.3, BZ + 0.5);
    BD.add(load);
    const nd = boxMesh(flat(INK), 0.045, 0.44, 0.02, 0);
    nd.position.y = 0.19;
    needle.add(nd);
    needle.position.set(BX + 1.85, 4.3, BZ + 0.3);
    BD.add(needle);
    // the inspector's lens that catches the bad wire
    const lr = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 30), flat('#f5be32')), lh = boxMesh(flat('#f5be32'), 0.07, 0.4, 0.04, 0);
    lh.position.set(-0.33, -0.33, 0); lh.rotation.z = -0.78;
    lens.add(lr, lh);
    BD.add(lens);
  }
  const engineer = regChar(BD, makeCharacter(engineerSet), BX - 1.3, 1.0, 0.4, 0.1, (t) => {
    const pt = smooth((t - W.roebling + 0.2) / 0.4), six = smooth((t - W.six6 + 0.1) / 0.3);
    engineer.pose({ hip: 0.008 * Math.sin(t * 2.3), head: -0.1, lean: -0.03, armR: { x: lerp(0.3, 0.55, pt), y: lerp(0.9, 1.35 + 0.2 * six, pt), bend: -1 }, armL: { hang: -0.12 }, mouth: six > 0.5 ? 'grin' : 'smile', blink: Math.abs((t % 2.9) - 1.3) < 0.07 });
  }, (t) => t > W.designer - 0.6 && t < W.supplier - 0.4);
  const litCables = model.getObjectByName('lit');
  anims.push((t) => {
    if (t < CUTS[10] - 0.1 || t >= CUTS[11]) return;
    const lit = t >= W.four - 0.05;
    litCables.visible = lit;
    litCables.scale.set(0.035, 0.085 * (1 + 0.06 * Math.sin(t * 6)), 0.085);
    nums.forEach((n, i) => show(n, t, W.four + Math.floor(i / 2) * 0.12, 0.2));
    show(tag5000, t, W.n5000, 0.28);
    // load drops onto the hook and bounces; the needle swings to six
    const dt = t - W.designer - 0.1;
    load.visible = dt > 0;
    load.position.y = 2.3 + Math.max(0, 1.3 - 9 * dt * dt) + (dt > 0.38 ? 0.07 * Math.exp(-(dt - 0.38) * 5) * Math.sin((dt - 0.38) * 20) : 0);
    needle.rotation.z = lerp(1.9, -1.55, smooth((t - W.six6 + 0.5) / 0.5)) + 0.03 * Math.sin(t * 9) * (t > W.six6 ? Math.exp(-(t - W.six6) * 3) : 0);
    show(tagSix, t, W.six6, 0.25);
    badWires.forEach((m, i) => show(m, t, W.supplier + 0.45 + i * 0.09, 0.15));
    const lu = pop((t - W.caught + 0.05) / 0.25), off = smooth((t - W.son + 0.3) / 0.4);
    lens.visible = lu > 0.01 && off < 1;
    lens.position.set(BX - 0.2 + 0.02 * Math.sin(t * 5) - 0.9 * off, DY + 0.75 - 0.9 * off, BZ + 0.62);
    lens.scale.setScalar(lu * (1 - off));
    show(tagBad, t, W.bad, 0.25);
    newWires.forEach((m, i) => show(m, t, W.added + (i / newWires.length) * 0.75, 0.12));
    const done = t >= W.added + 0.8;
    ring0.visible = !done; ring1.visible = done;
    show(tag150, t, W.n150, 0.28);
  });

  // ---- update ---------------------------------------------------------------------
  const camV = new THREE.Vector3();
  const ranges = [[BR, -400, 400], [OF, 500, 700], [BD, 800, 1000]];
  function update(t, camPos) {
    camV.copy(camPos);
    for (const [p, a, b] of ranges) p.visible = camPos.x > a && camPos.x < b;
    NIGHT.visible = isNight(t);
    DAY83.visible = isDay83(t);
    TODAY.visible = isToday(t);
    skyNight.position.set(camPos.x, 0, camPos.z);
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn, parent, vis } of chars) {
      let on = parent.visible && (!parent.parent || parent.parent.visible);
      if (on && vis) on = vis(t, camPos);
      c.g.visible = on;
      if (!on) continue;
      if (fn) fn(t);
      c.face(camV, baseYaw);
    }
  }
  return { g, update };
}

// ---- layout constants used above -----------------------------------------------------
// stairs: NS steps of RUN by RISE, the foot at x = XB (y = -3), the head at x = -106 (y = 0)
const NS = 12, RUN = 0.45, RISE = 0.25, XB = -111.4;
function stairY(x) {
  if (x < XB) return -3;
  if (x >= XB + NS * RUN) return 0;
  const f = (x - XB) / RUN, i = Math.floor(f), fr = f - i;
  return -3 + RISE * (i + 1) + (fr > 0.8 && i < NS - 1 ? RISE * smooth((fr - 0.8) / 0.2) : 0);
}
const PROM_LAMPS = [-44, -32, -20, -6, 5.5, 16, 28, 40];
const RAIL_LAMPS = [-38, -26, -14, -2, 10, 22, 34, 62, 74, -62, -74];
