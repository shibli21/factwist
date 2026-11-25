// 014-bridge-elephants: what the places share (helpers, labels, the bridge model, animals, layout, light moods, people).
// Every place is built in world coordinates (origin [0, 0, 0]):
//   x = -150..150 : the bridge over the river (deck top at y = 0, water at y = -12). Manhattan is -x, Brooklyn is +x.
//                   One model serves the night crossing (shots 1, 9, 10), the 1883 day (shots 2 to 6: river bank,
//                   gate, stairs at x = -111..-106) and today (shot 12). Era dressing is switched by time.
//   x = 600       : the bridge office (shots 7 and 8)
//   x = 900       : the blueprint cutaway (shot 11): model, sliced cable, LOAD, gauge
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, woodTex, signTex, Batch, cylMesh, stoneTex, ironTex,
} from '@kit/kit.js';
import { makeSet } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const _Y = V3(0, 1, 0);
export function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1));
}
// Batch merges by material, and three.js cannot merge indexed with non-indexed geometry (extrusions have no index)
export function indexed(geo) {
  if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
  return geo;
}
export function rod(B, mat, a, b, r, seg = 5) {
  const d = b.clone().sub(a), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(_Y, d.clone().normalize());
  B.add(new THREE.CylinderGeometry(r, r, L, seg), mat, new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V3(1, 1, 1)));
}
export const show = (obj, t, at, dur = 0.25, k = 1) => { const u = pop((t - at) / dur); obj.visible = u > 0.01; obj.scale.setScalar(u * k); };

// ---- labels ---------------------------------------------------------------------
// self-lit so they read the same by day, by lamp light and in the blueprint
export const labMat = (lines, o = {}) => new THREE.MeshBasicMaterial({ map: signTex(lines, { worn: false, ...o }) });
// a framed board, origin at its centre, facing +z. k scales the frame for very large boards.
export function sign(lines, w, h, o = {}) {
  const k = o.k || 1, g = new THREE.Group(), b = new Batch();
  b.box(flat(INK), w + 0.1 * k, h + 0.1 * k, 0.05 * k, 0, 0, 0, { noEdge: true });
  b.plane(labMat(lines, { w: 1024, h: Math.max(160, Math.round(1024 * h / w)), ...o }), w, h, 0, 0, 0.03 * k);
  g.add(b.build({ cast: false }));
  return g;
}
export function arrowTex(text, dir) { // a fingerpost arm; dir = 1 points right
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
export function elephantPosterTex() {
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
export function wiresTex() { // the sliced cable: steel wires packed in a round bundle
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
export const wirePos = (i, j) => [(i + (j & 1) * 0.5) * 28, -j * 28 * 0.866]; // same grid as wiresTex, px from the centre, y up
export function gaugeTex() {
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
export function glassTex(base, seed) {
  return tex(256, 512, (c, w, h) => {
    const r = rng(seed), g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, shade(base, 0.12)); g.addColorStop(1, shade(base, -0.08));
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let y = 6; y < h; y += 22) for (let x = 6; x < w; x += 26) { c.fillStyle = r() < 0.25 ? 'rgba(255,236,170,0.85)' : 'rgba(255,255,255,0.22)'; c.fillRect(x, y, 18, 14); }
    c.strokeStyle = 'rgba(30,40,60,0.35)'; c.lineWidth = 4;
    for (let x = 0; x <= w; x += 52) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  }, [3, 5]);
}
export function glowTex() {
  return tex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, 'rgba(255,236,170,0.95)'); g.addColorStop(0.3, 'rgba(255,210,120,0.42)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
}

// ---- the bridge -------------------------------------------------------------------
// Deck top y = 0, towers at x = +-HS, anchorages at x = +-AX, four main cables at z = CZ.
export const HS = 50, AX = 90, TOP = 26, WY = -12, TT = 5, SAG = 2.4, CZ = [-7.4, -1.4, 1.4, 7.4], LANE = 3.8;
export function cableY(x) {
  const ax = Math.abs(x);
  if (ax <= HS) return SAG + (TOP + 0.5 - SAG) * (x / HS) * (x / HS);
  const u = clamp01((AX - ax) / (AX - HS));
  return 0.5 + TOP * (0.62 * u * u + 0.38 * u);
}
// a stone tower: two pointed arches over the two roadways, seen along x
export function towerGeo() {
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
export function buildBridge() {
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
export function legPivot(col, r, h, name) {
  const p = new THREE.Group(), m = cylMesh(toon(col), r, r * 1.08, h, 0.025, 12);
  m.position.y = -h / 2;
  p.add(m);
  p.name = name;
  return p;
}
// an elephant, facing +x: round body, domed head, big flat ears, tusks, a jointed trunk that swings
export function elephantProto(col = '#9ea6b6', cloth = '#c8383a') {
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
export function camelProto(col = '#cfa468', cloth = '#3f7fb4', humps = 1) {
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
export function makeAnimal(proto, s = 1, stride = 1.5) {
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
export function carProto(col) {
  const B = new Batch();
  B.box(col, 2.5, 0.55, 1.15, 0, 0.55, 0, { hull: 0.03 });
  B.box('#bfe6f2', 1.3, 0.45, 1.02, -0.1, 1.05, 0, { hull: 0.03 });
  B.box(shade(col, -0.08), 1.36, 0.06, 1.08, -0.1, 1.3, 0, { noEdge: true });
  for (const x of [-0.78, 0.78]) for (const z of [-0.58, 0.58]) B.cyl('#2f2b33', 0.26, 0.26, 0.2, x, 0.26, z, { rx: Math.PI / 2, seg: 10, noEdge: true });
  for (const z of [-0.36, 0.36]) { B.box(flat('#fff0b8'), 0.04, 0.14, 0.2, 1.26, 0.6, z, { noEdge: true }); B.box(flat('#e8392c'), 0.04, 0.12, 0.2, -1.26, 0.6, z, { noEdge: true }); }
  return B.build();
}
export function boat(B, x, z, s, sail, ry = 0) {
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


// ---- layout constants used above -----------------------------------------------------
// stairs: NS steps of RUN by RISE, the foot at x = XB (y = -3), the head at x = -106 (y = 0)
export const NS = 12, RUN = 0.45, RISE = 0.25, XB = -111.4;
export function stairY(x) {
  if (x < XB) return -3;
  if (x >= XB + NS * RUN) return 0;
  const f = (x - XB) / RUN, i = Math.floor(f), fr = f - i;
  return -3 + RISE * (i + 1) + (fr > 0.8 && i < NS - 1 ? RISE * smooth((fr - 0.8) / 0.2) : 0);
}
export const PROM_LAMPS = [-44, -32, -20, -6, 5.5, 16, 28, 40];
export const RAIL_LAMPS = [-38, -26, -14, -2, 10, 22, 34, 62, 74, -62, -74];

// the end of the video (the last shot runs to it)
export const END = timing.frames / timing.fps;
// light moods (Painted Cel light)
export const MOOD = {
  NIGHT: { ...LIGHT.NIGHT, keyI: 1.75, hemiI: 1.35 },
  SPRING: { key: '#fff4d8', keyI: 2.15, sky: '#bce4ff', gnd: '#c4ab7e', hemiI: 1.55, fog: '#cceeff', dome: '#ffffff' },
  GREY: { key: '#f1efe8', keyI: 1.85, sky: '#cfdcec', gnd: '#aaa391', hemiI: 1.55, fog: '#d5e0ea', dome: '#dfe6ee' },
  ROOM: { key: '#ffdca6', keyI: 1.9, sky: '#ffeccc', gnd: '#8a6a52', hemiI: 1.45, fog: '#e8d4b0', dome: '#ffe9c8' },
  GOLDEN: { key: '#ffc98a', keyI: 2.15, sky: '#ffe2c0', gnd: '#a07a60', hemiI: 1.4, fog: '#f6cfa0', dome: '#ffd9b0' },
};

// people
export function people() {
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
  return { barnumHappy, barnumSmug, officialStern, officialHappy, engineerSet, CROWD, womanCalm, womanWide, screamCalm, screamWide, doubtSet };
}

// one place's group, its characters and its update: the old buildWorld's loop, for one place.
// pre(t, camPos) runs first (the bridge switches its era dressing there).
export function placeKit(name, pre = null) {
  const g = new THREE.Group();
  g.name = name;
  const chars = [], anims = [];
  const place = (name, parent = g) => { const p = new THREE.Group(); p.name = name; parent.add(p); return p; };
  // vis(t, cam): optional extra condition; fn(t): pose
  const regChar = (parent, c, x, y, z, baseYaw = 0, fn = null, vis = null) => {
    c.g.position.set(x, y, z);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent, vis });
    return c;
  };
  const camV = new THREE.Vector3();
  function update(t, camPos) {
    camV.copy(camPos);
    if (pre) pre(t, camPos);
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
  return { g, place, regChar, anims, update };
}
