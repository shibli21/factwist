// World for 005-missing-bullet-holes: "The Bullet Holes That Weren't There".
// Five places laid out along x (the two sky places sit at y = 60, above a cloud deck):
//   x = -75..60 : airfield — riddled bomber (0), weighbridge bomber (30), officers' chart (44), runway (-40)
//   x = 200     : sky A — formation in flak, 1943
//   x = 300     : sky B — tracers land evenly; the engine-hit planes fall
//   x = 400     : Wald's office at the Statistical Research Group, New York
//   x = 500     : blackboard cutaway — WALD'S EXAMPLE
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex,
  Batch, boxMesh, crate, barrel, canopyTree, foregroundCanopy, stoneTex, ironTex, meadowTex,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { W } from './camera.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;
const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const _Z = V3(0, 0, 1);

function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  const s = o.s || 1;
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(s, s, s));
}
const _tc = new Map();
const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };

// ---- bomber -------------------------------------------------------------------
// Generic four-engine bomber (no real type). Local frame: nose +x, up +y, origin on the fuselage axis at the wing.
// Wheels touch the ground at y = -GEAR.
const GEAR = 1.75, WY = 0.33, EY = 0.25, EZ = [1.9, 3.75, -1.9, -3.75];
const PROFILE = [[-4.6, 0.02], [-4.3, 0.2], [-3.4, 0.38], [-2.2, 0.52], [-0.8, 0.62], [0.6, 0.64], [2.0, 0.62], [2.9, 0.55], [3.5, 0.42], [3.85, 0.24], [4.0, 0.02]];
function fuseR(x) {
  for (let i = 0; i < PROFILE.length - 1; i++) {
    const [x0, r0] = PROFILE[i], [x1, r1] = PROFILE[i + 1];
    if (x <= x1) return lerp(r0, r1, clamp01((x - x0) / (x1 - x0)));
  }
  return 0.02;
}
// points on the skin, each { p, n }
const fusePt = (x, a) => { const r = fuseR(x); return { p: V3(x, r * Math.sin(a), r * Math.cos(a)), n: V3(0, Math.sin(a), Math.cos(a)) }; };
const wingPt = (x, z, top = true) => ({ p: V3(x, WY + (top ? 0.13 : -0.13), z), n: V3(0, top ? 1 : -1, 0) });
const engPt = (k, x, a) => ({ p: V3(x, EY + 0.35 * Math.sin(a), EZ[k] + 0.35 * Math.cos(a)), n: V3(0, Math.sin(a), Math.cos(a)) });

// Batch merges by material, and three.js cannot merge indexed with non-indexed geometry (extrusions have no index)
function indexed(geo) {
  if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
  return geo;
}
function latheX(grow = 0) {
  const pts = PROFILE.map(([x, r]) => new THREE.Vector2(Math.max(0.001, r + (r > 0.05 ? grow : grow * 0.5)), x));
  const geo = new THREE.LatheGeometry(pts, 18);
  geo.rotateZ(-Math.PI / 2);
  return geo;
}
function wingGeo(grow = 0) {
  const s = new THREE.Shape();
  const P = [[1.0, 0], [0.45, 5.6], [0.2, 5.78], [-0.3, 5.6], [-0.95, 0], [-0.3, -5.6], [0.2, -5.78], [0.45, -5.6]];
  s.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length; i++) s.lineTo(P[i][0], P[i][1]);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.06 + grow, bevelSize: 0.06 + grow, bevelSegments: 2 });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, WY + 0.06, 0);
  return indexed(geo);
}
function finGeo(grow = 0) {
  const s = new THREE.Shape();
  s.moveTo(-3.0, 0.3); s.lineTo(-3.75, 1.85); s.lineTo(-4.45, 1.85); s.lineTo(-4.55, 0.15); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03 + grow, bevelSize: 0.03 + grow, bevelSegments: 1 });
  geo.translate(0, 0, -0.03);
  return indexed(geo);
}
function starTex() {
  return once('star', () => tex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(128, 128, 124, 0, TAU); c.fill();
    c.fillStyle = '#27456f'; c.beginPath(); c.arc(128, 128, 110, 0, TAU); c.fill();
    c.fillStyle = '#f4efe2'; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 42 : 104; c.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a)); }
    c.closePath(); c.fill();
  }));
}
function stencilTex(text) {
  return once('st' + text, () => tex(512, 180, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#f6efdc'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 150px "Arial Black", Impact, sans-serif';
    c.fillText(text, w / 2, h / 2 + 8);
  }));
}
const holeInk = flat(INK), holeRim = flat('#d8d2c2');
function addHole(B, M, { p, n }, r) {
  const q = new THREE.Quaternion().setFromUnitVectors(_Z, n);
  for (const [mat, rr, off, seg] of [[holeRim, r * 1.5, 0.012, 7], [holeInk, r, 0.02, 9]]) {
    const m = new THREE.Matrix4().compose(p.clone().addScaledVector(n, off), q, V3(1, 1, 1));
    B.add(new THREE.CircleGeometry(rr, seg), mat, M ? M.clone().multiply(m) : m);
  }
}
// where a shot-up survivor carries its holes: body and wings, never many on the engines
function survivorHoles(seed) {
  const r = rng(seed), out = [];
  for (let i = 0; i < 26; i++) out.push([fusePt(-3.6 + r() * 6.4, (r() < 0.5 ? 0 : Math.PI) + (r() - 0.35) * 1.3), 0.07 + r() * 0.05]);
  for (let i = 0; i < 26; i++) {
    const z = (r() < 0.5 ? 1 : -1) * (0.75 + r() * 4.6), az = Math.abs(z);
    if (Math.abs(az - 1.9) < 0.42 || Math.abs(az - 3.75) < 0.42) continue; // keep the nacelles clean
    out.push([wingPt(-0.55 + r() * 1.0 * (1 - az / 9), z, r() < 0.5), 0.07 + r() * 0.05]);
  }
  for (let i = 0; i < 5; i++) out.push([{ p: V3(-3.5 - r() * 0.8, 0.5 + r() * 1.1, 0.07), n: V3(0, 0, 1) }, 0.07]);
  return out;
}

// o: { M, color, gear, holes: seed | 0, stencil, k: hull scale for small models, detail }
function addBomber(B, o = {}) {
  const { color = '#7b8650', gear = true, holes = 0, stencil = null, k = 1, detail = true } = o;
  const M = o.M || new THREE.Matrix4();
  const X = (e = {}) => ({ ...e, M });
  const dark = '#56603a', glass = '#a8dcec', hk = 0.03 * k;
  B.add(latheX(), color, M.clone());
  B.add(latheX(hk), hullMat, M.clone());
  B.add(wingGeo(), color, M.clone());
  B.add(wingGeo(hk), hullMat, M.clone());
  B.add(finGeo(), color, M.clone());
  B.add(finGeo(hk), hullMat, M.clone());
  B.box(color, 1.0, 0.1, 3.6, -3.95, 0.3, 0, X({ hull: hk * 0.8, noEdge: true })); // tailplane
  // nose glazing, cockpit, top turret
  B.sph(glass, 0.4, 3.55, 0, 0, X({ sx: 1.1, sy: 1, sz: 1, ws: 12, hs: 8, hull: hk * 0.6 }));
  B.sph(glass, 0.4, 2.35, 0.42, 0, X({ sx: 1.7, sy: 0.75, sz: 0.9, ws: 12, hs: 8, hull: hk * 0.6 }));
  if (detail) B.sph(glass, 0.24, 0.2, 0.62, 0, X({ ws: 10, hs: 7, hull: hk * 0.5 }));
  for (let i = 0; i < 4; i++) {
    const z = EZ[i];
    B.cyl(color, 0.33, 0.2, 2.0, 0.45, EY, z, X({ rz: -Math.PI / 2, hull: hk, seg: 14, noEdge: true }));
    B.cyl(dark, 0.37, 0.36, 0.42, 1.36, EY, z, X({ rz: -Math.PI / 2, hull: hk, seg: 14, noEdge: true }));
    B.cyl(flat(INK), 0.27, 0.27, 0.04, 1.585, EY, z, X({ rz: -Math.PI / 2, seg: 14, noEdge: true }));
  }
  if (gear) {
    for (const z of [1.9, -1.9]) {
      B.cyl('#8a8f92', 0.06, 0.06, 1.5, 0.35, -0.6, z, X({ hull: hk * 0.5, seg: 8, noEdge: true }));
      B.cyl('#2f2b33', 0.42, 0.42, 0.28, 0.35, -GEAR + 0.42, z, X({ rx: Math.PI / 2, hull: hk * 0.7, seg: 16, noEdge: true }));
      B.cyl('#b9bdc0', 0.17, 0.17, 0.3, 0.35, -GEAR + 0.42, z, X({ rx: Math.PI / 2, seg: 10, noEdge: true }));
    }
    B.cyl('#8a8f92', 0.05, 0.05, 1.0, 3.0, -1.0, 0, X({ hull: hk * 0.5, seg: 8, noEdge: true }));
    B.cyl('#2f2b33', 0.3, 0.3, 0.22, 3.0, -GEAR + 0.3, 0, X({ rx: Math.PI / 2, hull: hk * 0.7, seg: 14, noEdge: true }));
  }
  if (detail) {
    const star = new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    for (const s of [1, -1]) {
      const r = fuseR(-2.3);
      B.add(new THREE.PlaneGeometry(0.78, 0.78), star, M.clone().multiply(TM(-2.3, 0.02, s * (r + 0.012), { ry: s > 0 ? 0 : Math.PI })));
    }
    for (const z of [3.2, -3.2]) B.add(new THREE.PlaneGeometry(0.8, 0.8), star, M.clone().multiply(TM(-0.1, WY + 0.135, z, { rx: -Math.PI / 2 })));
    if (stencil) {
      const sm = new THREE.MeshBasicMaterial({ map: stencilTex(stencil), transparent: true, alphaTest: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      B.add(new THREE.PlaneGeometry(1.5, 0.52), sm, M.clone().multiply(TM(-0.95, -0.12, fuseR(-0.95) + 0.012)));
    }
  }
  if (holes) for (const [pt, r] of survivorHoles(holes)) addHole(B, M, pt, r);
}

function makeProp() {
  const g = new THREE.Group();
  const spin = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const b = boxMesh(toon('#33313a'), 0.05, 0.8, 0.15, 0.012);
    const arm = new THREE.Group();
    b.position.y = 0.42;
    arm.add(b);
    arm.rotation.x = (i * TAU) / 3;
    spin.add(arm);
  }
  const hub = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 10), toon('#b9bdc0'));
  hub.rotation.z = -Math.PI / 2;
  hub.position.x = 0.1;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.84, 24), new THREE.MeshBasicMaterial({ color: '#f1efe4', transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }));
  disc.rotation.y = Math.PI / 2;
  g.add(spin, hub, disc);
  return { g, spin, disc };
}
function makeBomber(o = {}) {
  const g = new THREE.Group();
  const B = new Batch();
  addBomber(B, o);
  g.add(B.build());
  const props = EZ.map((z) => {
    const p = makeProp();
    p.g.position.set(1.62, EY, z);
    g.add(p.g);
    return p;
  });
  return {
    g, props,
    spin(t, speed) { // speed 0..1
      for (let i = 0; i < 4; i++) {
        props[i].spin.rotation.x = t * (4 + 31 * speed) * (i % 2 ? 1 : -1) + i;
        props[i].disc.visible = speed > 0.35;
        props[i].spin.visible = true;
      }
    },
  };
}
// a red "hit" marker that pops on the skin (child of the plane it marks)
const dotRed = flat('#e8392c'), dotWhite = flat('#fff6e6');
function hitDot(parent, { p, n }, r = 0.15, hole = false) {
  const g = new THREE.Group();
  const a = new THREE.Mesh(new THREE.CircleGeometry(r * (hole ? 1.55 : 1.35), hole ? 7 : 14), hole ? holeRim : dotWhite), b = new THREE.Mesh(new THREE.CircleGeometry(r, hole ? 9 : 14), hole ? holeInk : dotRed);
  a.position.z = 0.03; b.position.z = 0.045;
  g.add(a, b);
  g.position.copy(p);
  g.quaternion.setFromUnitVectors(_Z, n);
  parent.add(g);
  return g;
}
function makePuffs(parent, n, color, size, hull = true) {
  const geo = new THREE.SphereGeometry(size, 8, 6), hg = new THREE.SphereGeometry(size * 1.08, 8, 6), mat = toon(color), out = [];
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, mat));
    if (hull) g.add(new THREE.Mesh(hg, hullMat));
    g.visible = false;
    parent.add(g);
    out.push(g);
  }
  return out;
}

// ---- textures -----------------------------------------------------------------
// the plane seen from above on a chart; u right, v up (nose at v = +0.95)
function planeTopPath(c, cx, cy, s) {
  const P = (u, v) => [cx + u * s, cy - v * s];
  c.beginPath();
  const pts = [[0, 0.98], [0.07, 0.86], [0.09, 0.42], [0.92, 0.26], [0.95, 0.16], [0.09, 0.06], [0.075, -0.62], [0.36, -0.72], [0.36, -0.86], [0.03, -0.84], [0, -0.95]];
  c.moveTo(...P(...pts[0]));
  for (let i = 1; i < pts.length; i++) c.lineTo(...P(...pts[i]));
  for (let i = pts.length - 2; i >= 0; i--) c.lineTo(...P(-pts[i][0], pts[i][1]));
  c.closePath();
}
const ENG_U = [0.3, 0.6, -0.3, -0.6], ENG_V = 0.47;
function chartTex(title) {
  return once('chart' + title, () => tex(820, 1024, (c, w, h) => {
    const r = rng(77);
    c.fillStyle = '#f3e9cf'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(70,110,140,0.22)'; c.lineWidth = 2;
    for (let x = 40; x < w; x += 52) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 40; y < h; y += 52) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    const cx = w / 2, cy = h * 0.56, s = 390;
    c.fillStyle = '#c9d6c2'; c.strokeStyle = INK; c.lineWidth = 9; c.lineJoin = 'round';
    planeTopPath(c, cx, cy, s); c.fill(); c.stroke();
    for (const u of ENG_U) { // nacelles
      c.fillStyle = '#b7c5ae';
      c.beginPath(); c.roundRect(cx + u * s - 30, cy - (ENG_V + 0.1) * s, 60, 0.3 * s, 22); c.fill(); c.stroke();
    }
    c.fillStyle = '#a8dcec'; c.beginPath(); c.ellipse(cx, cy - 0.74 * s, 20, 46, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 64px Georgia';
    c.fillText(title, cx, 74);
    c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28);
    wear(c, w, h, r, { stains: 4, chips: 5, scratches: 4, light: '243,233,207' });
  }));
}
const CHART_DOTS = [[0.03, 0.15], [-0.05, 0.0], [0.04, -0.16], [-0.02, -0.3], [0.05, -0.45], [-0.04, -0.58], [0.0, 0.3], [0.04, 0.62], [-0.03, -0.7],
  [0.16, 0.2], [0.45, 0.18], [-0.44, 0.2], [0.76, 0.2], [-0.78, 0.18], [-0.17, 0.24], [0.86, 0.22], [-0.9, 0.2], [0.46, 0.27], [-0.46, 0.13],
  [0.2, -0.79], [-0.24, -0.78], [0.0, -0.84], [0.72, 0.26], [-0.62, 0.2], [0.3, 0.44], [-0.6, 0.46]];
// a chart board: paper with the plane, red dots (meshes, so they can pop), optional plates. Origin at the paper centre.
function makeChart(title, wd = 2.0) {
  const g = new THREE.Group(), ht = wd * 1.25, s = (390 / 820) * wd;
  const B = new Batch();
  B.box(toonMap(woodTex('#7a5636', 5, 3)), wd + 0.16, ht + 0.16, 0.06, 0, 0, -0.04, { hull: 0.02 });
  B.plane(toonMap(chartTex(title)), wd, ht, 0, 0, 0);
  g.add(B.build());
  const at = (u, v, z = 0.012) => V3(u * s, (0.5 - 0.56) * ht + v * s, z);
  const dots = CHART_DOTS.map(([u, v]) => {
    const d = new THREE.Group();
    const a = new THREE.Mesh(new THREE.CircleGeometry(0.058 * wd / 2, 12), flat(INK)), b = new THREE.Mesh(new THREE.CircleGeometry(0.044 * wd / 2, 12), dotRed);
    b.position.z = 0.004;
    d.add(a, b);
    d.position.copy(at(u, v));
    g.add(d);
    return d;
  });
  return { g, dots, at, s };
}
function skylineTex() {
  return once('skyline', () => tex(768, 768, (c, w, h) => {
    const r = rng(19);
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#3f6fb4'); g.addColorStop(0.55, '#f0b98a'); g.addColorStop(1, '#f7d9a8');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (const [col, base, n] of [['#8f8fb4', 0.42, 13], ['#5d5f8c', 0.56, 11], ['#3b3f66', 0.7, 9]]) {
      let x = -20;
      for (let i = 0; i < n; i++) {
        const bw = 46 + r() * 60, bh = h * (1 - base) * (0.55 + r() * 0.75), top = h - bh;
        c.fillStyle = col; c.fillRect(x, top, bw, bh);
        if (r() < 0.4) c.fillRect(x + bw * 0.3, top - 26, bw * 0.4, 26);
        c.fillStyle = 'rgba(255,214,120,0.9)';
        for (let yy = top + 14; yy < h - 10; yy += 22) for (let xx = x + 8; xx < x + bw - 10; xx += 16) if (r() < 0.42) c.fillRect(xx, yy, 7, 11);
        x += bw + 4 + r() * 10;
      }
    }
    // one tall stepped tower with a spire
    c.fillStyle = '#4a4d78';
    c.fillRect(330, 250, 110, 520); c.fillRect(350, 170, 70, 90); c.fillRect(368, 110, 34, 70); c.fillRect(381, 30, 8, 90);
    c.fillStyle = 'rgba(255,214,120,0.9)';
    for (let yy = 190; yy < 760; yy += 24) for (let xx = 342; xx < 430; xx += 17) if (r() < 0.5 && (yy > 262 || (xx > 356 && xx < 410))) c.fillRect(xx, yy, 7, 12);
  }));
}
function dialTex() {
  return once('dial', () => tex(512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#f4ecd6'; c.beginPath(); c.arc(256, 256, 250, 0, TAU); c.fill();
    c.lineWidth = 34;
    c.strokeStyle = '#62a35a'; c.beginPath(); c.arc(256, 256, 200, Math.PI * 0.85, Math.PI * 1.5); c.stroke();
    c.strokeStyle = '#e8b53a'; c.beginPath(); c.arc(256, 256, 200, Math.PI * 1.5, Math.PI * 1.85); c.stroke();
    c.strokeStyle = '#d8402f'; c.beginPath(); c.arc(256, 256, 200, Math.PI * 1.85, Math.PI * 2.15); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 7;
    for (let i = 0; i <= 13; i++) { const a = Math.PI * (0.85 + i * 0.1); c.beginPath(); c.moveTo(256 + 168 * Math.cos(a), 256 + 168 * Math.sin(a)); c.lineTo(256 + 232 * Math.cos(a), 256 + 232 * Math.sin(a)); c.stroke(); }
    c.lineWidth = 16; c.beginPath(); c.arc(256, 256, 244, 0, TAU); c.stroke();
    c.fillStyle = INK; c.textAlign = 'center'; c.font = 'bold 58px Georgia'; c.fillText('TONS', 256, 392);
  }));
}
function concreteTex(seed, repeat) {
  return tex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#c9c2b0'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { c.fillStyle = ['rgba(232,226,210,0.5)', 'rgba(160,152,140,0.35)', 'rgba(190,180,160,0.4)'][i % 3]; c.beginPath(); c.ellipse(r() * w, r() * h, 30 + r() * 90, 8 + r() * 22, 0, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(90,84,80,0.55)'; c.lineWidth = 5;
    c.strokeRect(0, 0, w, h);
    wear(c, w, h, r, { stains: 6, chips: 6, scratches: 8 });
  }, repeat);
}
function corrugatedTex(base, seed) {
  return tex(512, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(x, 0, 5, h); c.fillStyle = 'rgba(30,40,50,0.2)'; c.fillRect(x + 9, 0, 4, h); }
    wear(c, w, h, rng(seed), { stains: 6, chips: 4, scratches: 4 });
  }, [6, 1]);
}
function floorTex() { return toonMap(woodTex('#a9794d', 8, 6, [5, 5])); }
function boardTex() {
  return once('board', () => tex(512, 512, (c, w, h) => {
    const r = rng(31);
    c.fillStyle = '#1f3d4f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.fillStyle = i % 2 ? 'rgba(210,235,240,0.06)' : 'rgba(10,20,30,0.12)'; c.beginPath(); c.ellipse(r() * w, r() * h, 40 + r() * 120, 10 + r() * 30, (r() - 0.5) * 0.6, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(190,225,235,0.16)'; c.lineWidth = 2;
    for (let x = 32; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 32; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  }, [2, 3]));
}
const label = (lines, o = {}) => toonMap(signTex(lines, { worn: false, ...o }));

// ---- main world builder ---------------------------------------------------------
export function buildWorld() {
  const g = new THREE.Group();
  const chars = [], anims = [];
  const place = (name) => { const p = new THREE.Group(); p.name = name; g.add(p); return p; };
  const regChar = (parent, c, x, y, z, baseYaw = 0, fn = null) => {
    c.g.position.set(x, y, z);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent });
    return c;
  };

  const waldO = { skin: '#f6dfc6', hair: '#2e2622', jacket: '#7a5238', trousers: '#4a3d36', tie: '#b5452f', look: 0.5, seed: 11 };
  const waldSet = makeSet({ ...waldO, eye: 'calm' });
  const waldKnow = makeSet({ ...waldO, eye: 'smug' });
  const waldWide = makeSet({ ...waldO, eye: 'wide' });
  const officerA = makeSet({ skin: '#f3d6b8', hair: '#6a4a30', jacket: '#6f7a48', tie: '#4a4632', hat: 'cap', hatColor: '#5d683c', eye: 'smug', look: -0.6, seed: 21 });
  const officerB = makeSet({ skin: '#f5dcc0', hair: '#3f3028', jacket: '#66713f', tie: '#4a4632', hat: 'cap', hatColor: '#56613a', eye: 'calm', glasses: true, look: 0.6, seed: 22 });
  const officerC = makeSet({ skin: '#f2d4b6', hair: '#4a3a30', jacket: '#6f7a48', tie: '#4a4632', hat: 'cap', hatColor: '#5d683c', eye: 'stern', look: 0.7, seed: 23 });
  const mechSet = makeSet({ skin: '#f0d0ae', hair: '#5a3c28', jacket: '#3f6f93', tie: '#3f6f93', hat: 'cap', hatColor: '#2f5677', eye: 'wide', look: -0.6, seed: 31 });
  const mechSet2 = makeSet({ skin: '#f4d8ba', hair: '#3a2c24', jacket: '#3f6f93', tie: '#3f6f93', hat: 'cap', hatColor: '#2f5677', eye: 'calm', look: 0.6, seed: 32 });
  const collSet = makeSet({ skin: '#f5dcc2', hair: '#8a5a34', jacket: '#3f5f86', tie: '#e0a52e', glasses: true, eye: 'happy', look: 0.6, seed: 41 });

  // =============================================================================
  // AIRFIELD
  // =============================================================================
  const AF = place('airfield');
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 130), toonMap(meadowTex('#6fa647', 5, [22, 13])));
    ground.rotation.x = -Math.PI / 2; ground.position.set(-8, 0, -8); ground.receiveShadow = true;
    AF.add(ground);
    const B = new Batch();
    const conc = toonMap(concreteTex(3, [14, 3]));
    B.box(conc, 150, 0.06, 13, -8, 0.03, 0.5, { noEdge: true }); // apron / runway strip
    B.box(toonMap(concreteTex(4, [3, 6])), 16, 0.06, 26, 30, 0.031, -11, { noEdge: true }); // hangar apron
    for (let x = -78; x < -12; x += 6) B.box(flat('#f3ecd8'), 3.0, 0.02, 0.28, x, 0.075, 0.2, { noEdge: true }); // runway centreline
    // far hills
    for (const [dx, dz, r] of [[-70, -90, 46], [-20, -98, 54], [40, -92, 50], [95, -88, 44]]) B.sph('#a9c79a', r, dx, -r * 0.78, dz, { ws: 16, hs: 9 });
    for (const [dx, dz, r] of [[-50, -58, 30], [8, -62, 34], [62, -56, 30]]) B.sph('#86b46c', r, dx, -r * 0.74, dz, { ws: 16, hs: 9 });
    // hangar: corrugated arch with a dark doorway
    {
      const hx = 30, hz = -27, R = 9, L = 16;
      const arch = new THREE.CylinderGeometry(R, R, L, 26, 1, true, Math.PI / 2, Math.PI);
      arch.rotateX(Math.PI / 2);
      B.add(arch, toonMap(corrugatedTex('#9fb3bb', 7), { side: THREE.DoubleSide }), TM(hx, 0, hz));
      B.add(new THREE.CircleGeometry(R, 26, 0, Math.PI), toon('#b9c8cc'), TM(hx, 0, hz + L / 2));
      B.add(new THREE.CircleGeometry(R * 0.72, 22, 0, Math.PI), flat('#2f3a44'), TM(hx, 0, hz + L / 2 + 0.03));
      B.add(new THREE.TorusGeometry(R, 0.16, 6, 26, Math.PI), toon('#7f9299'), TM(hx, 0, hz + L / 2));
      B.plane(label(['HANGAR 2'], { w: 900, h: 260, bg: '#efe2c0' }), 3.6, 1.04, hx, 7.7, hz + L / 2 + 0.2);
    }
    // control tower
    {
      const tx = -15, tz = -22;
      B.box(toonMap(plasterTex('#e9dcc0', 3)), 4.2, 7, 4.2, tx, 3.5, tz, { hull: 0.05 });
      B.box('#a8dcec', 5.0, 1.7, 5.0, tx, 7.85, tz, { hull: 0.05 });
      B.box('#b5452f', 5.6, 0.3, 5.6, tx, 8.85, tz, { hull: 0.05 });
      B.cyl('#8a8f92', 0.05, 0.05, 2.6, tx + 1.6, 10.3, tz, { seg: 6 });
      B.box('#e8392c', 1.0, 0.6, 0.04, tx + 2.15, 11.2, tz, { noEdge: true });
    }
    // windsock, drums, crates, chocks, fence
    B.cyl('#e9e2d0', 0.06, 0.08, 5, 12, 2.5, -9, { seg: 8, hull: 0.02 });
    B.cyl('#f08a2e', 0.34, 0.14, 1.7, 12.9, 4.85, -9, { rz: -Math.PI / 2 - 0.25, seg: 10, hull: 0.02 });
    for (const [x, z] of [[4.6, -3.2], [5.3, -3.6], [22.5, 2.8], [47.6, -1.5], [48.3, -1.9], [-34.6, 5.6], [-3.4, 4.4]]) barrel(B, x, 0.06, z, 1.1);
    for (const [x, z, s, ry] of [[-2.4, 4.9, 0.7, 0.3], [23.6, 3.2, 0.8, -0.2], [46.5, -2.2, 0.9, 0.4], [-35.6, 5.0, 0.8, 0.1]]) crate(B, x, 0.06, z, s, ry);
    for (let x = -60; x <= 60; x += 4) { B.box(toonMap(woodTex('#8a6a48', 9, 1)), 0.14, 1.1, 0.14, x, 0.55, -34, { noEdge: true }); }
    B.box(toonMap(woodTex('#8a6a48', 9, 1)), 124, 0.1, 0.08, 0, 0.85, -34, { noEdge: true });
    for (const [x, z, s, h] of [[-26, -30, 21, 5.2], [-6, -33, 22, 4.6], [14, -36, 23, 5.4], [48, -32, 24, 5.0], [62, -24, 25, 4.4], [-44, -28, 26, 5.0], [-64, -24, 27, 4.6]]) {
      canopyTree(AF, B, x, 0, z, { h, seed: s, leanX: ((s % 3) - 1) * 0.5, canopyScale: 3.6 });
    }
    canopyTree(AF, B, -6.2, 0, -3.6, { h: 5.2, seed: 61, leanX: 0.8, canopyScale: 3.4 });
    AF.add(B.build());
    foregroundCanopy(AF, -1.6, 4.3, 5.6, { scale: 3.2, seed: 33 });
    foregroundCanopy(AF, 41.0, 4.6, 6.4, { scale: 3.0, seed: 34 });
    foregroundCanopy(AF, -44.5, 4.4, 6.4, { scale: 3.0, seed: 35, ry: 0.2 });
  }
  // hero bomber (shot 1) and the line of returned survivors
  const hero = makeBomber({ holes: 101 });
  hero.g.position.set(0, GEAR + 0.06, 0);
  AF.add(hero.g);
  for (const [x, z, ry, seed] of [[38.5, -9.5, 0.5, 102], [51, -11.5, 0.75, 103], [-16, -11, -0.6, 104]]) {
    const b = makeBomber({ holes: seed });
    b.g.position.set(x, GEAR + 0.06, z); b.g.rotation.y = ry;
    b.spin(0, 0);
    AF.add(b.g);
  }
  // shot 1: Wald with a clipboard, counting holes, then looking at the clean engine
  const clip = new THREE.Group();
  {
    const b = new Batch();
    b.box(toonMap(woodTex('#b98a54', 3, 1)), 0.26, 0.34, 0.02, 0, 0, 0, { hull: 0.012 });
    b.plane(label(['||||', '||||', '|||'], { w: 256, h: 340, bg: '#fbf6e6', border: false, pad: 0.16 }), 0.22, 0.28, 0, -0.01, 0.013);
    b.box('#8a8f92', 0.1, 0.035, 0.03, 0, 0.16, 0.01, { noEdge: true });
    clip.add(b.build());
  }
  const wald1 = regChar(AF, makeCharacter(waldSet), 2.7, 0.06, 3.0, -0.2, (t) => {
    const look = smooth((t - W.danger + 0.25) / 0.5);
    const tick = Math.sin(t * 9) * 0.04 * (1 - look);
    wald1.pose({
      hip: 0.008 * Math.sin(t * 2.6), lean: lerp(0.02, -0.07, look), head: lerp(-0.1, 0.3, look),
      armL: { x: -0.2, y: 0.95, bend: -1 },
      armR: look > 0.5 ? { x: 0.42, y: 1.42 + 0.02 * Math.sin(t * 5), bend: 1 } : { x: 0.05 + tick, y: 1.0 + tick, bend: 1 },
      mouth: look > 0.5 ? 'o' : 'smile', blink: Math.abs((t % 2.9) - 1.4) < 0.07,
    });
  });
  clip.position.set(-0.2, 0.93, 0.05); clip.rotation.z = 0.12;
  wald1.body.add(clip);
  const engRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.035, 6, 30), flat('#f5be32'));
  engRing.rotation.y = Math.PI / 2;
  engRing.position.set(1.64, GEAR + 0.06 + EY, EZ[0]);
  AF.add(engRing);
  anims.push((t) => {
    const u = t < 8 ? pop((t - W.missing + 0.5) / 0.4) : pop((t - 65.0) / 0.5);
    engRing.visible = (t < 8 || t > 61) && u > 0.01;
    engRing.position.x = t < 8 ? 1.64 : landX(t) + 1.64;
    engRing.scale.setScalar(u * (1 + 0.05 * Math.sin(t * 6)));
  });

  // shot 3: the weighbridge — armour plates go on, the needle swings to TOO HEAVY and the tail sags
  const SX = 30, SZ = -0.6;
  const scaleBomber = makeBomber({});
  const scalePivot = new THREE.Group(); // tips about the main wheels
  scalePivot.position.set(SX + 0.35, 0.4, SZ);
  scaleBomber.g.position.set(-0.35, GEAR, 0);
  scalePivot.add(scaleBomber.g);
  AF.add(scalePivot);
  const plateDefs = [];
  {
    const B = new Batch();
    B.box(toonMap(ironTex('#6f7a84', 3, [3, 2])), 9.4, 0.34, 6.0, SX, 0.2, SZ, { hull: 0.03 });
    B.box('#e8b53a', 9.6, 0.08, 0.2, SX, 0.36, SZ + 3.0, { noEdge: true });
    // dial on a post
    const dx = SX + 2.0, dz = SZ + 3.7;
    B.box(toonMap(ironTex('#55606a', 4)), 0.2, 1.5, 0.2, dx, 0.75, dz, { hull: 0.02 });
    B.cyl(toonMap(ironTex('#55606a', 4)), 0.57, 0.57, 0.16, dx, 2.15, dz, { rx: Math.PI / 2, ry: 0, seg: 22, hull: 0.03, M: TM(0, 0, 0) });
    B.add(new THREE.CircleGeometry(0.51, 26), new THREE.MeshBasicMaterial({ map: dialTex(), transparent: true, alphaTest: 0.5 }), TM(dx, 2.15, dz + 0.09));
    AF.add(B.build());
    const needle = boxMesh(flat(INK), 0.04, 0.42, 0.02, 0);
    const pivot = new THREE.Group();
    needle.position.y = 0.18;
    pivot.add(needle);
    pivot.position.set(dx, 2.15, dz + 0.11);
    AF.add(pivot);
    const tag = new THREE.Group();
    const tb = new Batch();
    tb.box(flat(INK), 1.5, 0.48, 0.05, 0, 0, 0, { noEdge: true });
    tb.plane(label(['TOO HEAVY'], { w: 900, h: 260, bg: '#e8392c', fg: '#fff6e6' }), 1.42, 0.4, 0, 0, 0.03);
    tag.add(tb.build());
    tag.position.set(dx, 3.08, dz + 0.02);
    AF.add(tag);
    // steel plates bolted on, one by one
    const steel = toonMap(ironTex('#c3ccd4', 9));
    const defs = [
      [fusePt(1.5, 0.25), 1.2, 0.8, W.armor + 0.1], [fusePt(0.1, 0.3), 1.2, 0.8, W.armor + 0.35], [fusePt(-1.4, 0.3), 1.2, 0.8, W.armor + 0.6],
      [fusePt(-2.7, 0.3), 1.0, 0.7, W.armor + 0.85], [wingPt(0.05, 2.9), 1.3, 1.1, W.armor + 1.0], [wingPt(-0.05, 4.7), 1.2, 0.9, W.armor + 1.15],
      [fusePt(2.7, 0.3), 0.9, 0.7, W.armor + 1.25],
    ];
    for (const [pt, w, h, at] of defs) {
      const m = boxMesh(steel, w, h, 0.09, 0.02);
      const pg = new THREE.Group();
      pg.add(m);
      pg.position.copy(pt.p).addScaledVector(pt.n, 0.06);
      pg.quaternion.setFromUnitVectors(_Z, pt.n);
      scaleBomber.g.add(pg);
      plateDefs.push({ pg, at });
    }
    anims.push((t) => {
      for (const { pg, at } of plateDefs) { const u = pop((t - at) / 0.22); pg.visible = u > 0.01; pg.scale.setScalar(u); }
      const load = smooth((t - W.armor) / 1.3), sag = smooth((t - W.tooHeavy + 0.12) / 0.4);
      const bounce = sag >= 1 ? 0.012 * Math.exp(-(t - W.tooHeavy - 0.3) * 4) * Math.sin((t - W.tooHeavy) * 22) : 0;
      pivot.rotation.z = lerp(1.9, -1.75, load * 0.72 + 0.28 * sag) + bounce * 4;
      scalePivot.rotation.z = 0.2 * sag + bounce;
      const u = pop((t - W.tooHeavy) / 0.25);
      tag.visible = u > 0.01; tag.scale.setScalar(u);
      scaleBomber.spin(0, 0);
    });
  }
  const mech1 = regChar(AF, makeCharacter(mechSet), SX + 2.3, 0.4, SZ + 1.55, -0.3, (t) => {
    const sag = smooth((t - W.tooHeavy + 0.1) / 0.3), work = Math.sin(t * 13) * 0.05 * (1 - sag);
    mech1.pose({ lean: lerp(-0.05, 0.12, sag), head: lerp(0.15, -0.1, sag),
      armR: sag > 0.4 ? { x: 0.5, y: 1.25, bend: 1 } : { x: -0.1 + work, y: 1.5 + work, bend: 1 }, armL: sag > 0.4 ? { x: -0.5, y: 1.2, bend: -1 } : { x: -0.35, y: 1.35 - work, bend: -1 },
      mouth: sag > 0.4 ? 'open' : 'smile', blink: false });
  });
  const mech2 = regChar(AF, makeCharacter(mechSet2), SX + 3.3, 0.4, SZ + 1.5, 0.25, (t) => {
    const sag = smooth((t - W.tooHeavy + 0.05) / 0.3), work = Math.sin(t * 12 + 1) * 0.05 * (1 - sag);
    mech2.pose({ lean: 0.04 * sag, head: 0.18, armR: { x: 0.3, y: 1.45 + work, bend: 1 }, armL: { x: -0.05 - work, y: 1.5, bend: -1 }, mouth: sag > 0.4 ? 'o' : 'smile', blink: false });
  });

  // shots 4-5: the officers' chart — dots are counted on, then steel cut-outs are slapped over the clusters
  const CX = 44, CZ = 1.3;
  const chart = makeChart('RETURNED PLANES', 2.2);
  chart.g.position.set(CX, 2.05, CZ);
  chart.g.rotation.x = -0.06;
  AF.add(chart.g);
  {
    const B = new Batch();
    const wood = toonMap(woodTex('#8a6440', 6, 1));
    for (const dx of [-0.95, 0.95]) B.box(wood, 0.1, 3.5, 0.1, CX + dx, 1.72, CZ - 0.12, { rx: -0.06, hull: 0.015 });
    B.box(wood, 0.1, 3.3, 0.1, CX, 1.6, CZ - 0.9, { rx: 0.42, hull: 0.015 });
    B.box(wood, 2.3, 0.1, 0.22, CX, 0.62, CZ + 0.02, { hull: 0.015 });
    AF.add(B.build());
    const steel = toonMap(ironTex('#8f9aa4', 12));
    const plates = [[0, -0.22, 0.34, 1.0, W.cover + 0.05], [-0.52, 0.2, 0.86, 0.3, W.places + 0.12], [0.52, 0.2, 0.86, 0.3, W.bulletsLand + 0.1]].map(([u, v, w, h, at]) => {
      const m = boxMesh(steel, w * chart.s * 1.0, h * chart.s, 0.04, 0.012);
      m.position.copy(chart.at(u, v, 0.05));
      chart.g.add(m);
      return { m, at };
    });
    const tag = new THREE.Group();
    const tb = new Batch();
    tb.box(flat(INK), 1.72, 0.5, 0.05, 0, 0, 0, { noEdge: true });
    tb.plane(label(['ARMOUR HERE'], { w: 900, h: 240, bg: '#f5be32' }), 1.64, 0.42, 0, 0, 0.03);
    tag.add(tb.build());
    tag.position.set(0, -1.05, 0.09);
    chart.g.add(tag);
    anims.push((t) => {
      const n = chart.dots.length;
      chart.dots.forEach((d, i) => {
        const at = i >= n - 2 ? W.mostHoles - 0.9 + (i - n) * 0.2 : lerp(W.studied, W.mostHoles - 0.2, i / (n - 3));
        const u = pop((t - at) / 0.18);
        d.visible = u > 0.01; d.scale.setScalar(u);
      });
      for (const { m, at } of plates) {
        const u = clamp01((t - at) / 0.16);
        m.visible = u > 0;
        m.position.z = 0.05 + 0.5 * (1 - u) * (1 - u);
        m.scale.setScalar(1 + 0.25 * (1 - u));
      }
      const u = pop((t - W.bulletsLand - 0.25) / 0.25);
      tag.visible = u > 0.01; tag.scale.setScalar(u);
    });
  }
  const offA = regChar(AF, makeCharacter(officerA), CX + 1.4, 0.06, CZ + 0.9, -0.25, (t) => {
    const slap = [W.cover + 0.05, W.places + 0.12, W.bulletsLand + 0.1].reduce((a, s) => Math.max(a, 1 - clamp01(Math.abs(t - s) / 0.22)), 0);
    const obvious = smooth((t - W.obvious + 0.3) / 0.3);
    offA.pose({ hip: 0.01 * Math.sin(t * 2.3), lean: -0.05 - 0.1 * slap, head: -0.06 + 0.05 * Math.sin(t * 1.7),
      armL: { x: -0.5 - 0.1 * slap, y: 1.2 + 0.25 * obvious + 0.1 * slap, bend: -1 }, armR: obvious > 0.5 && t < W.cover ? { x: 0.45, y: 0.95, bend: 1 } : { hang: 0.14 },
      mouth: t > W.obvious - 0.2 ? 'grin' : 'smile', blink: Math.abs((t % 3.3) - 1.6) < 0.07 });
  });
  const offB = regChar(AF, makeCharacter(officerB), CX - 1.42, 0.06, CZ + 1.0, 0.3, (t) => {
    const count = t > W.studied && t < W.mostHoles ? Math.sin(t * 8) * 0.05 : 0;
    offB.pose({ hip: 0.01 * Math.sin(t * 2.1 + 1), head: 0.08 + 0.04 * Math.sin(t * 1.3),
      armR: { x: 0.5, y: 1.3 + count, bend: 1 }, armL: { x: -0.18, y: 0.95, bend: -1 }, mouth: 'smile', blink: Math.abs((t % 2.7) - 1.1) < 0.07 });
  });

  // shot 12: the riddled bomber comes home and lands
  const lander = makeBomber({ holes: 105 });
  AF.add(lander.g);
  const dust = makePuffs(AF, 10, '#e6dcc4', 0.3);
  const landX = (t) => lerp(-63, -40, 1 - Math.pow(1 - clamp01((t - 61.4) / 4.3), 2.2));
  const landY = (t) => { const u = clamp01((t - 61.4) / (W.land - 61.4)); return GEAR + 0.06 + 3.6 * (1 - u) * (1 - u); };
  anims.push((t) => {
    lander.g.visible = t > 60;
    if (t < 60) return;
    const down = t > W.land;
    lander.g.position.set(landX(t), landY(t) + (down ? 0.05 * Math.exp(-(t - W.land) * 5) * Math.abs(Math.sin((t - W.land) * 9)) : 0), 0);
    lander.g.rotation.z = down ? 0.02 * Math.exp(-(t - W.land) * 3) : 0.07 * clamp01((W.land - t) / 1.2);
    lander.spin(t, lerp(0.9, 0.08, smooth((t - W.land) / 2.6)));
    dust.forEach((d, i) => {
      const dt = t - W.land - i * 0.07, vis = dt > 0 && dt < 1.3;
      d.visible = vis;
      if (!vis) return;
      d.position.set(landX(W.land + i * 0.07) + 0.3 - dt * 1.2, 0.3 + dt * 0.7, (i % 2 ? 1.9 : -1.9) + Math.sin(i * 2.3) * 0.4);
      d.scale.setScalar((0.5 + dt * 1.6) * (1 - dt / 1.3) * 1.6 + 0.01);
    });
  });
  const ground1 = regChar(AF, makeCharacter(mechSet2), -42.2, 0.06, 3.6, 0.2, (t) => {
    const cheer = smooth((t - W.land) / 0.5);
    ground1.pose({ hip: 0.03 * cheer * Math.abs(Math.sin(t * 7)), armR: { x: 0.35, y: lerp(0.8, 1.75, cheer), bend: 1 }, armL: { x: -0.35, y: lerp(0.8, 1.7, cheer), bend: -1 }, mouth: cheer > 0.5 ? 'grin' : 'smile', blink: false });
  });

  // =============================================================================
  // SKY A (x = 200): formation in flak
  // =============================================================================
  const SKY_Y = 60;
  function cloudDeck(P, cx, seed) {
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), new THREE.MeshBasicMaterial({ color: '#f4f8fb' }));
    deck.rotation.x = -Math.PI / 2; deck.position.set(cx, SKY_Y - 24, 0);
    P.add(deck);
    const r = rng(seed), clouds = [];
    for (let i = 0; i < 16; i++) {
      const B = new Batch(), n = 4 + Math.floor(r() * 3), s = 2.2 + r() * 3.2;
      for (let k = 0; k < n; k++) B.sph(k % 2 ? '#ffffff' : '#eef4f8', s * (0.7 + r() * 0.5), (k - n / 2) * s * 0.85, (r() - 0.5) * s * 0.3, (r() - 0.5) * s * 0.6, { sx: 1, sy: 0.55, sz: 0.8, ws: 20, hs: 12 });
      const c = B.build({ cast: false, receive: false });
      const z = -34 + r() * 30 - (i % 4 === 0 ? 0 : 0), y = SKY_Y - 15 + r() * 9 + (i % 5 === 0 ? 16 : 0);
      P.add(c);
      clouds.push({ c, off: r() * 110, y, z: i % 5 === 0 ? -40 - r() * 20 : z, sp: 5 + r() * 3 });
    }
    anims.push((t) => { for (const k of clouds) k.c.position.set(cx + 55 - ((t * k.sp + k.off) % 110), k.y, k.z); });
  }
  const SA = place('skyA');
  cloudDeck(SA, 200, 3);
  const fA = [makeBomber({ gear: false, stencil: '1943' }), makeBomber({ gear: false }), makeBomber({ gear: false })];
  const fAPos = [[200, SKY_Y, 0], [194.6, SKY_Y + 1.3, -6.8], [205.8, SKY_Y + 0.5, -9.5]];
  fA.forEach((b) => SA.add(b.g));
  const flakA = [[5.35, 198.5, SKY_Y + 2.6, -3.4], [5.95, 203.6, SKY_Y - 1.2, -5.5], [6.5, 196.4, SKY_Y + 3.0, -9.5], [W.losing - 0.12, 194.2, SKY_Y + 1.5, -5.6], [7.75, 201.5, SKY_Y + 3.2, -7.4], [8.3, 207.5, SKY_Y + 2.4, -6.6]]
    .map(([at, x, y, z]) => ({ at, x, y, z, core: makePuffs(SA, 1, '#ffb347', 0.5, false)[0], puffs: makePuffs(SA, 4, '#4a4654', 0.55) }));
  const smokeA = makePuffs(SA, 14, '#55505c', 0.42);
  const fireA = makePuffs(SA, 3, '#ff9d2e', 0.3, false);
  const fallA = (t) => { const dt = Math.max(0, t - W.losing - 0.1); return [fAPos[1][0] - 1.1 * dt * dt, fAPos[1][1] - 2.3 * dt * dt, fAPos[1][2] - 0.4 * dt]; };
  function flak(F, t) {
    for (const f of F) {
      const dt = t - f.at;
      f.core.visible = dt > 0 && dt < 0.16;
      f.core.position.set(f.x, f.y, f.z); f.core.scale.setScalar(1 + dt * 9);
      f.puffs.forEach((p, i) => {
        const vis = dt > 0.04 && dt < 2.4;
        p.visible = vis;
        if (!vis) return;
        const a = i * 1.7 + f.x;
        p.position.set(f.x + Math.cos(a) * 0.5 * Math.min(1, dt * 4) - dt * 2.2, f.y + Math.sin(a) * 0.45 * Math.min(1, dt * 4), f.z + Math.sin(a * 2) * 0.3);
        p.scale.setScalar(Math.min(1, dt * 7) * (1 + dt * 0.35) * (1 - smooth((dt - 1.6) / 0.8)) + 0.001);
      });
    }
  }
  function smokeTrail(puffs, posAt, t0, t, step = 0.11) {
    puffs.forEach((p, i) => {
      const bt = t0 + i * step, dt = t - bt;
      p.visible = dt > 0 && dt < 2.2;
      if (!p.visible) return;
      const q = posAt(bt);
      p.position.set(q[0] - dt * 5.5, q[1] + dt * 0.5, q[2]);
      p.scale.setScalar((0.5 + dt * 1.3) * (1 - smooth((dt - 1.4) / 0.8)) + 0.001);
    });
  }
  anims.push((t) => {
    fA.forEach((b, i) => {
      const p = i === 1 ? fallA(t) : fAPos[i];
      b.g.position.set(p[0], p[1] + 0.12 * Math.sin(t * 1.7 + i * 2), p[2]);
      b.g.rotation.x = 0.03 * Math.sin(t * 1.3 + i);
      b.spin(t, 1);
    });
    const dt = t - W.losing - 0.1;
    if (dt > 0) { fA[1].g.rotation.x = -0.55 * dt; fA[1].g.rotation.z = -0.28 * dt; }
    flak(flakA, t);
    smokeTrail(smokeA, fallA, W.losing - 0.05, t);
    fireA.forEach((f, i) => {
      f.visible = dt > -0.05;
      const p = fallA(t);
      f.position.set(p[0] + 1.3 - i * 0.35, p[1] + EY + 0.1 * i, p[2] + EZ[0]);
      f.scale.setScalar(0.7 + 0.5 * Math.abs(Math.sin(t * 23 + i * 2)));
    });
  });

  // =============================================================================
  // SKY B (x = 300): bullets land evenly; the planes hit in the engines never come back
  // =============================================================================
  const SB = place('skyB');
  cloudDeck(SB, 300, 8);
  const fB = [makeBomber({ gear: false }), makeBomber({ gear: false }), makeBomber({ gear: false })];
  const fBPos = [[300, SKY_Y, 0], [296.6, SKY_Y + 1.3, -6.0], [303.2, SKY_Y + 2.3, -10.0]];
  fB.forEach((b) => SB.add(b.g));
  // hit points: plane 0 is hit in the body and wings, planes 1 and 2 in the engines (same number of bullets each)
  const hitDefs = [
    [0, fusePt(1.4, 0.55)], [1, engPt(0, 0.6, 0.7)], [2, engPt(1, 0.5, 0.8)], [0, wingPt(-0.1, 2.9)], [1, engPt(1, 0.2, 0.9)], [0, fusePt(-0.6, 0.6)],
    [2, engPt(0, 0.3, 0.6)], [0, fusePt(-2.2, 0.7)], [1, engPt(2, 0.4, 1.3)], [0, wingPt(0.0, 4.6)], [2, engPt(3, 0.5, 1.2)], [0, fusePt(2.6, 0.6)],
    [1, engPt(0, -0.1, 1.2)], [0, wingPt(-0.2, -2.8)], [2, engPt(1, 0.0, 1.3)], [0, fusePt(0.5, 1.1)],
  ];
  const tracerMat = flat('#ffe27a');
  const hits = hitDefs.map(([pi, pt], i) => {
    const dot = hitDot(fB[pi].g, pt, 0.13, true);
    const tr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.5), tracerMat);
    SB.add(tr);
    return { pi, pt, dot, tr, at: lerp(W.bullets, W.equally + 0.1, i / (hitDefs.length - 1)), from: V3(-10 + (i % 5) * 1.6, -9 - (i % 3) * 2, 15 + (i % 4)) };
  });
  const fireB = [1, 2].map((pi) => ({ pi, f: makePuffs(SB, 4, '#ff9d2e', 0.34, false), s: makePuffs(SB, 14, '#55505c', 0.45) }));
  const haloB = [1, 2].map((pi) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 6, 28), flat('#f5be32'));
    m.rotation.y = Math.PI / 2; m.position.set(0.5, EY, EZ[0]);
    fB[pi].g.add(m);
    return m;
  });
  const fallB = (pi, t) => {
    const t0 = W.neverBack - 0.75 + (pi - 1) * 0.3, dt = Math.max(0, t - t0), p = fBPos[pi];
    return [p[0] - 1.0 * dt * dt, p[1] - 2.6 * dt * dt, p[2] - 0.5 * dt];
  };
  const _w = new THREE.Vector3();
  anims.push((t) => {
    fB.forEach((b, i) => {
      const p = i === 0 ? fBPos[0] : fallB(i, t);
      b.g.position.set(p[0], p[1] + 0.12 * Math.sin(t * 1.6 + i * 2.2), p[2]);
      b.g.rotation.x = 0.03 * Math.sin(t * 1.2 + i);
      b.g.rotation.z = 0;
      if (i > 0) { const dt = Math.max(0, t - (W.neverBack - 0.75 + (i - 1) * 0.3)); b.g.rotation.x += (i === 1 ? -0.5 : 0.45) * dt; b.g.rotation.z = -0.3 * dt; }
      b.spin(t, 1);
      b.g.updateMatrixWorld(true);
    });
    for (const h of hits) {
      const u = (t - h.at + 0.3) / 0.3;
      const k = pop((t - h.at) / 0.2);
      h.dot.visible = k > 0.01; h.dot.scale.setScalar(k * (1 + 0.5 * Math.max(0, 1 - (t - h.at) * 3)));
      h.tr.visible = u > 0 && u < 1;
      if (!h.tr.visible) continue;
      _w.copy(h.pt.p).applyMatrix4(fB[h.pi].g.matrixWorld);
      h.tr.position.copy(_w).add(h.from).lerp(_w, u);
      h.tr.lookAt(_w);
    }
    haloB.forEach((m) => { const u = pop((t - W.missing2) / 0.3) * (1 - smooth((t - W.neverBack + 0.6) / 0.3)); m.visible = u > 0.01; m.scale.setScalar(u * (1 + 0.08 * Math.sin(t * 7))); });
    for (const fb of fireB) {
      const t0 = W.neverBack - 0.95 + (fb.pi - 1) * 0.3, on = t > t0;
      const p = fallB(fb.pi, t);
      fb.f.forEach((f, i) => {
        f.visible = on;
        f.position.set(p[0] + 1.3 - i * 0.4, p[1] + EY + 0.12 * i, p[2] + EZ[i % 2]);
        f.scale.setScalar((0.7 + 0.6 * Math.abs(Math.sin(t * 21 + i * 2))) * Math.min(1, (t - t0) * 3 + 0.01));
      });
      smokeTrail(fb.s, (bt) => fallB(fb.pi, bt), t0, t);
    }
  });

  // =============================================================================
  // OFFICE (x = 400): Statistical Research Group, New York
  // =============================================================================
  const OF = place('office');
  const OX = 399.5;
  {
    const B = new Batch();
    const wall = toonMap(plasterTex('#d9c8a4', 5)), wood = toonMap(woodTex('#7a5234', 4, 3)), woodL = toonMap(woodTex('#a9794d', 6, 2));
    B.box(floorTex(), 9.4, 0.2, 9.5, OX, -0.1, 1.2, { noEdge: true });
    B.box(toon('#8a3c34'), 4.6, 0.02, 3.0, OX, 0.012, 0.4, { noEdge: true }); // rug
    B.box(toon('#e0b354'), 4.2, 0.022, 2.6, OX, 0.014, 0.4, { noEdge: true });
    B.box(toon('#8a3c34'), 3.9, 0.024, 2.3, OX, 0.016, 0.4, { noEdge: true });
    // back wall in pieces around the window (x 398.3..400.5, y 1.05..2.9)
    B.box(wall, 2.6, 4.0, 0.3, 397.0, 2.0, -3.1, { noEdge: true });
    B.box(wall, 3.8, 4.0, 0.3, 402.4, 2.0, -3.1, { noEdge: true });
    B.box(wall, 2.2, 1.05, 0.3, 399.4, 0.525, -3.1, { noEdge: true });
    B.box(wall, 2.2, 1.1, 0.3, 399.4, 3.45, -3.1, { noEdge: true });
    B.box(wall, 0.3, 4.0, 9.5, 395.65, 2.0, 1.2, { noEdge: true });
    B.box(wall, 0.3, 4.0, 9.5, 404.35, 2.0, 1.2, { noEdge: true });
    B.box(toon('#efe6d0'), 9.4, 0.2, 9.5, OX, 4.1, 1.2, { noEdge: true }); // ceiling
    B.box(wood, 8.6, 0.24, 0.1, OX, 0.12, -2.92, { noEdge: true }); // skirting
    B.box(wood, 8.6, 0.12, 0.08, OX, 1.02, -2.93, { noEdge: true }); // dado rail
    for (const z of [-1.2, 1.6]) B.box(wood, 9.4, 0.26, 0.3, OX, 3.87, z, { noEdge: true }); // ceiling beams
    // window: skyline behind glass, frame and mullions
    B.plane(new THREE.MeshBasicMaterial({ map: skylineTex() }), 5.2, 4.4, 399.4, 2.3, -4.6);
    for (const dx of [-1.1, 0, 1.1]) B.box(wood, 0.1, 1.95, 0.14, 399.4 + dx, 1.975, -2.98, { hull: 0.012 });
    for (const y of [1.05, 1.98, 2.9]) B.box(wood, 2.3, 0.1, 0.16, 399.4, y, -2.98, { hull: 0.012 });
    B.box(wood, 2.5, 0.08, 0.34, 399.4, 1.0, -2.9, { hull: 0.012 });
    // door with its plate
    B.box(toonMap(woodTex('#6a4a34', 12, 2)), 1.15, 2.3, 0.1, 396.85, 1.15, -2.93, { hull: 0.02 });
    B.box(wood, 1.35, 0.12, 0.14, 396.85, 2.36, -2.93, { noEdge: true });
    B.sph('#e0b354', 0.06, 397.28, 1.1, -2.84, { hull: 0.01 });
    B.box(flat(INK), 1.56, 0.5, 0.04, 396.85, 2.78, -2.93, { noEdge: true });
    B.plane(label(['STATISTICAL', 'RESEARCH GROUP'], { w: 900, h: 280, bg: '#e9d49a' }), 1.48, 0.44, 396.85, 2.78, -2.9);
    // coat stand and the suitcase from Vienna
    B.cyl(wood, 0.035, 0.05, 1.9, 397.95, 0.95, -2.55, { seg: 8, hull: 0.012 });
    B.cyl(wood, 0.24, 0.26, 0.05, 397.95, 0.03, -2.55, { seg: 10 });
    for (const a of [0.4, 2.5, 4.6]) B.box(wood, 0.3, 0.035, 0.035, 397.95 + 0.14 * Math.cos(a), 1.82, -2.55 + 0.14 * Math.sin(a), { ry: -a, rz: 0.5, noEdge: true });
    B.box('#5d6a78', 0.42, 0.9, 0.12, 398.02, 1.32, -2.45, { rz: 0.05, hull: 0.015, noEdge: true }); // coat
    B.box(toonMap(woodTex('#a26a3c', 14, 1)), 0.95, 0.62, 0.3, 397.25, 0.33, -2.1, { ry: 0.18, hull: 0.02 });
    for (const dx of [-0.3, 0.3]) B.box('#5a3a26', 0.07, 0.64, 0.32, 397.25 + dx * Math.cos(0.18), 0.33, -2.1 - dx * Math.sin(0.18), { ry: 0.18, noEdge: true });
    B.box('#5a3a26', 0.28, 0.05, 0.05, 397.25, 0.68, -2.1, { ry: 0.18, noEdge: true });
    B.plane(label(['VIENNA'], { w: 512, h: 200, bg: '#fbf6e6', seed: 7 }), 0.46, 0.18, 397.28, 0.36, -1.935, { ry: 0.18, rz: -0.1 });
    // desk
    B.box(woodL, 2.4, 0.08, 1.0, OX, 0.8, -0.95, { hull: 0.02 });
    B.box(wood, 2.2, 0.74, 0.06, OX, 0.4, -0.52, { hull: 0.015 });
    for (const dx of [-1.05, 1.05]) B.box(wood, 0.1, 0.76, 0.86, OX + dx, 0.38, -0.95, { hull: 0.015 });
    for (const dx of [-0.72, 0, 0.72]) { B.box(wood, 0.62, 0.3, 0.02, OX + dx, 0.56, -0.48, { noEdge: true }); B.sph('#e0b354', 0.03, OX + dx, 0.56, -0.455); }
    // desk lamp, ink, book stacks, loose paper piles
    B.cyl('#2f6f6a', 0.14, 0.16, 0.04, OX - 0.95, 0.86, -1.15, { seg: 12, hull: 0.012 });
    B.cyl('#2f6f6a', 0.02, 0.02, 0.5, OX - 0.95, 1.1, -1.15, { seg: 6 });
    B.cyl('#2f6f6a', 0.1, 0.24, 0.2, OX - 0.86, 1.38, -1.12, { rz: -0.5, seg: 12, hull: 0.012 });
    B.sph(flat('#fff0b8'), 0.08, OX - 0.83, 1.31, -1.12);
    B.cyl('#2b2a30', 0.05, 0.06, 0.08, OX + 0.5, 0.88, -1.25, { seg: 8, hull: 0.01 });
    for (const [dx, dz, n, c] of [[0.92, -1.2, 4, '#8a3c34'], [-0.5, -1.28, 2, '#3f5f86']]) for (let i = 0; i < n; i++) B.box(i % 2 ? c : '#e0b354', 0.34, 0.07, 0.25, OX + dx, 0.875 + i * 0.07, dz, { ry: (i - 1) * 0.12, hull: 0.008, noEdge: true });
    for (const [dx, dz, n] of [[-0.25, -0.72, 7], [0.95, -0.72, 4]]) for (let i = 0; i < n; i++) B.box(i % 2 ? '#fbf6e6' : '#efe6cf', 0.3, 0.012, 0.4, OX + dx + (i % 3) * 0.01, 0.846 + i * 0.012, dz, { ry: (i % 4 - 1.5) * 0.06, noEdge: true });
    // bookcase and filing cabinet on the right wall, pendant lamps
    B.box(wood, 0.5, 3.0, 2.6, 403.9, 1.5, 0.6, { hull: 0.02 });
    const r = rng(5);
    for (let s = 0; s < 4; s++) for (let i = 0; i < 9; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354', '#2f6f6a', '#b5452f'][Math.floor(r() * 5)], 0.3, 0.42 + r() * 0.12, 0.2, 403.62, 0.52 + s * 0.7, -0.45 + i * 0.26, { noEdge: true });
    B.box('#6f7a84', 0.7, 1.3, 0.6, 403.75, 0.65, -2.3, { hull: 0.02 });
    for (const y of [0.3, 0.72, 1.12]) B.box('#55606a', 0.03, 0.3, 0.5, 403.38, y, -2.3, { noEdge: true });
    for (const x of [398.2, 401.4]) { B.cyl('#2b2a30', 0.012, 0.012, 0.75, x, 3.4, 0.2, { seg: 5, noEdge: true }); B.cyl('#2f6f6a', 0.1, 0.36, 0.22, x, 2.95, 0.2, { seg: 14, hull: 0.012 }); B.sph(flat('#fff0b8'), 0.11, x, 2.86, 0.2); }
    OF.add(B.build());
    // foreground: typewriter corner and a globe, soft in the bokeh
    const F = new Batch();
    F.box('#2f3a44', 0.7, 0.22, 0.5, 402.4, 0.9, 2.6, { hull: 0.02 });
    F.box(woodL, 1.6, 0.08, 0.9, 402.4, 0.75, 2.6, { hull: 0.02 });
    F.sph('#3f8fb4', 0.3, 396.9, 1.2, 2.4, { hull: 0.02, ws: 12, hs: 9 });
    F.cyl(wood, 0.04, 0.2, 0.8, 396.9, 0.5, 2.4, { seg: 8 });
    OF.add(F.build());
  }
  // wall chart with every dot already on it
  const chart2 = makeChart('HITS COUNTED', 2.0);
  chart2.g.position.set(401.85, 2.05, -2.9);
  OF.add(chart2.g);
  const engRings2 = ENG_U.map((u) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.115, 0.15, 24), flat('#f5be32'));
    m.position.copy(chart2.at(u, ENG_V + 0.05, 0.02));
    chart2.g.add(m);
    return m;
  });
  const onlyTag = new THREE.Group();
  {
    const tb = new Batch();
    tb.box(flat(INK), 1.9, 0.44, 0.05, 0, 0, 0, { noEdge: true });
    tb.plane(label(['ONLY PLANES THAT RETURNED'], { w: 1024, h: 210, bg: '#e8392c', fg: '#fff6e6' }), 1.82, 0.37, 0, 0, 0.03);
    onlyTag.add(tb.build());
    onlyTag.position.set(0, -1.02, 0.08);
    chart2.g.add(onlyTag);
  }
  // the memo, the RESTRICTED stamp, the snatched pages, the desk model
  const memo = new THREE.Group();
  {
    const b = new Batch();
    for (let i = 0; i < 8; i++) b.box(i % 2 ? '#fbf6e6' : '#efe6cf', 0.46, 0.012, 0.6, (i % 3) * 0.006, i * 0.012, 0, { ry: (i % 3 - 1) * 0.03, noEdge: true });
    b.plane(label(['MEMORANDUM', 'PLANE', 'VULNERABILITY', 'A. WALD · 1943'], { w: 600, h: 780, bg: '#fbf6e6', border: false, pad: 0.12, font: '"Courier New", monospace' }), 0.46, 0.6, 0, 0.105, 0, { rx: -Math.PI / 2 });
    memo.add(b.build());
    memo.position.set(OX + 0.35, 0.845, -0.86);
    memo.rotation.x = 0.45;
    OF.add(memo);
  }
  { const b = new Batch(); b.box(toonMap(woodTex('#7a5234', 4, 1)), 0.56, 0.3, 0.1, OX + 0.35, 0.93, -1.12, { rx: 0.45, hull: 0.012 }); OF.add(b.build()); }
  const stampMark = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.16), new THREE.MeshBasicMaterial({ map: signTex(['RESTRICTED'], { w: 600, h: 220, bg: '#fbf6e6', fg: '#d8312a', worn: false }), polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  stampMark.rotation.set(-Math.PI / 2, 0, 0.22);
  stampMark.position.set(0, 0.112, 0.02);
  memo.add(stampMark);
  const stamp = new THREE.Group();
  {
    const b = new Batch();
    b.box('#8a3c34', 0.4, 0.09, 0.16, 0, 0.045, 0, { hull: 0.012 });
    b.cyl(toonMap(woodTex('#7a5234', 4, 1)), 0.05, 0.07, 0.22, 0, 0.2, 0, { seg: 8, hull: 0.012 });
    b.sph(toonMap(woodTex('#7a5234', 4, 1)), 0.08, 0, 0.34, 0, { hull: 0.012 });
    stamp.add(b.build());
    stamp.rotation.y = 0.22;
    OF.add(stamp);
  }
  const pages = [0, 1].map((i) => {
    const m = boxMesh(toon('#fbf6e6'), 0.3, 0.012, 0.4, 0.008);
    OF.add(m);
    return { m, at: [W.page + 0.1, W.snatched][i] };
  });
  const deskModel = new THREE.Group();
  {
    const b = new Batch();
    addBomber(b, { M: TM(0, 0.42, 0, { s: 0.085, ry: -0.5 }), gear: false, k: 5, detail: false });
    b.cyl('#7a5234', 0.02, 0.02, 0.36, 0, 0.2, 0, { seg: 6 });
    b.cyl('#7a5234', 0.14, 0.16, 0.04, 0, 0.02, 0, { seg: 12, hull: 0.01 });
    deskModel.add(b.build());
    deskModel.position.set(OX - 0.35, 0.845, -0.9);
    OF.add(deskModel);
  }
  const modelRings = [0, 1].map((i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.012, 6, 20), flat('#f5be32'));
    const p = V3(1.4, EY, EZ[i]).applyMatrix4(TM(0, 0.42, 0, { s: 0.085, ry: -0.5 }));
    m.position.copy(p); m.rotation.y = Math.PI / 2 - 0.5;
    deskModel.add(m);
    return m;
  });
  // Wald: at the desk (calm / startled), then at the chart (knowing)
  const WDX = OX + 0.1, WCX = 400.55;
  const waldPose = (c, t) => {
    const late = t > 50;
    const walk = late ? 0 : smooth((t - W.waldSaw + 0.55) / 0.75);
    const x = lerp(WDX, WCX, walk), z = lerp(-1.6, -2.05, walk);
    c.g.position.set(x, 0, z);
    if (walk > 0 && walk < 1) { c.pose({ ...walkPose(t * 2.6), mouth: 'smile', blink: false }); return; }
    if (walk >= 1) {
      const tap = Math.max(0, Math.sin((t - W.count) * 9)) * (t > W.count - 0.2 && t < W.count + 1.0 ? 0.06 : 0);
      c.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: -0.03, head: -0.12, armR: { x: 0.52 + tap, y: 1.62 + tap, bend: -1 }, armL: { hang: -0.12 }, mouth: 'smile', blink: Math.abs((t % 3.1) - 1.2) < 0.07 });
      return;
    }
    const write = Math.sin(t * 11) * 0.035, sn = pages.reduce((a, p) => Math.max(a, 1 - clamp01(Math.abs(t - p.at - 0.1) / 0.3)), 0);
    const stampHit = 1 - clamp01(Math.abs(t - W.barred - 0.05) / 0.3);
    c.pose({ hip: -0.03 + 0.006 * Math.sin(t * 2.2), lean: lerp(-0.06, 0.05, Math.max(sn, stampHit)), head: late ? 0.05 : lerp(-0.14, 0.12, Math.max(sn, stampHit)),
      armR: late ? { x: 0.36, y: 0.98, bend: 1 } : { x: 0.3 + write, y: 0.93 + Math.abs(write) * 0.4, bend: 1 }, armL: { x: -0.3, y: 0.92, bend: -1 },
      mouth: late ? 'smile' : (sn > 0.3 || stampHit > 0.3 ? 'o' : 'smile'), blink: Math.abs((t % 2.8) - 1.3) < 0.07 });
  };
  const waldCalm = regChar(OF, makeCharacter(waldSet), WDX, 0, -1.6, 0, (t) => waldPose(waldCalm, t));
  const waldStartled = regChar(OF, makeCharacter(waldWide), WDX, 0, -1.6, 0, (t) => waldPose(waldStartled, t));
  const waldSmug = regChar(OF, makeCharacter(waldKnow), WDX, 0, -1.6, 0, (t) => waldPose(waldSmug, t));
  // the officer with the stamp (left end of the desk) and the colleague who takes the pages (right end)
  const offC = regChar(OF, makeCharacter(officerC), OX - 1.55, 0, -0.75, 0.3, (t) => {
    const leave = smooth((t - W.barred - 0.9) / 1.0), enter = smooth((t - W.officially + 0.95) / 0.9);
    offC.g.position.x = lerp(396.5, OX - 1.55, enter) - 1.6 * leave;
    offC.g.position.z = lerp(0.9, -0.75, enter) + 1.3 * leave;
    offC.g.visible = t > W.officially - 0.95 && t < 50;
    if (!offC.g.visible) return;
    if ((leave > 0 && leave < 1) || (enter > 0 && enter < 1)) { offC.pose({ ...walkPose(t * 2.4), mouth: 'smile', blink: false }); return; }
    if (leave >= 1) { offC.pose({ armR: { hang: 0.12 }, armL: { hang: -0.12 }, head: 0.1, mouth: 'smile', blink: false }); return; }
    const hit = stampU(t);
    offC.pose({ lean: -0.1 * hit, head: -0.1, armR: { x: lerp(0.3, 0.62, hit), y: lerp(1.25, 1.02, hit), bend: 1 }, armL: { hang: -0.1 }, mouth: 'smile', blink: false });
  });
  const stampU = (t) => { const a = smooth((t - W.barred + 0.32) / 0.3); return a; };
  const coll = regChar(OF, makeCharacter(collSet), OX + 1.6, 0, -0.85, -0.3, (t) => {
    const enter = smooth((t - W.colleagues + 0.9) / 0.9), exit = smooth((t - W.waldSaw + 0.75) / 0.9);
    coll.g.position.x = lerp(403.6, OX + 1.62, enter) + exit * 1.95;
    coll.g.position.z = lerp(0.9, -0.85, enter) - exit * 0.95;
    coll.g.visible = t > W.colleagues - 1.0 && t < 50;
    if ((enter > 0 && enter < 1) || (exit > 0 && exit < 1)) { coll.pose({ ...walkPose(t * 2.6), mouth: 'grin', blink: false }); return; }
    const grab = pages.reduce((a, p) => Math.max(a, 1 - clamp01(Math.abs(t - p.at) / 0.25)), 0);
    coll.pose({ hip: 0.012 * Math.abs(Math.sin(t * 6)), lean: exit >= 1 ? 0 : 0.08 + 0.12 * grab, head: 0.08,
      armL: exit >= 1 ? { x: -0.3, y: 1.0, bend: -1 } : { x: -0.55 - 0.1 * grab, y: lerp(1.3, 1.0, grab), bend: -1 }, armR: { x: 0.3, y: 1.05, bend: 1 },
      mouth: exit >= 1 ? 'o' : 'grin', blink: Math.abs((t % 2.5) - 1.0) < 0.06 });
  });
  anims.push((t) => {
    const late = t > 50;
    const startled = !late && (Math.abs(t - W.barred - 0.25) < 0.55 || pages.some((p) => t > p.at - 0.05 && t < p.at + 0.75));
    const atChart = !late && t > W.waldSaw - 0.5;
    waldCalm.g.visible = !startled && !atChart && !late;
    waldStartled.g.visible = startled && !atChart;
    waldSmug.g.visible = atChart || late;
    // stamp: rises from the officer's hand, slams on "barred", lifts away leaving the red mark
    const hit = stampU(t), lift = smooth((t - W.barred - 0.25) / 0.4);
    stamp.visible = !late && t > W.officially - 0.5 && lift < 1;
    stamp.position.set(lerp(OX - 0.9, memo.position.x, hit) - lift * 0.5, lerp(1.35, 0.955, hit * hit) + lift * 0.45, lerp(-0.75, -0.84, hit));
    stampMark.visible = !late && t > W.barred;
    memo.position.y = 0.845 - (Math.abs(t - W.barred) < 0.08 ? 0.006 : 0);
    // pages fly from Wald's hand to the colleague
    for (const p of pages) {
      const u = clamp01((t - p.at) / 0.42);
      p.m.visible = !late && u > 0 && t < W.waldSaw - 0.6;
      const a = V3(OX + 0.4, 0.95, -0.95), b = V3(OX + 1.25, 1.45 + 0.03 * pages.indexOf(p), -0.9);
      p.m.position.lerpVectors(a, b, smooth(u));
      p.m.position.y += 0.25 * Math.sin(Math.PI * clamp01(u));
      p.m.rotation.set(0.9 * smooth(u), 0, -0.5 * smooth(u));
      if (u >= 1) p.m.position.x += coll.g.position.x - (OX + 1.62);
    }
    // chart: engines ringed on "count left out", tag on "every plane"
    engRings2.forEach((m, i) => { const u = pop((t - W.count - i * 0.08) / 0.25); m.visible = u > 0.01; m.scale.setScalar(u * (1 + 0.1 * Math.sin(t * 7 + i))); });
    const u = pop((t - W.everyPlane) / 0.3);
    onlyTag.visible = u > 0.01; onlyTag.scale.setScalar(u);
    modelRings.forEach((m) => { const k = pop((t - W.guide) / 0.3); m.visible = late && k > 0.01; m.scale.setScalar(k * (1 + 0.12 * Math.sin(t * 7))); });
    deskModel.rotation.y = late ? 0.25 * Math.sin((t - 57) * 0.6) : 0;
  });

  // =============================================================================
  // BLACKBOARD (x = 500): WALD'S EXAMPLE
  // =============================================================================
  const BD = place('board');
  const BX = 500, BZ = -0.5;
  const qTop = new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), Math.PI / 2).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), Math.PI / 2)); // nose up, top to camera
  const miniMaster = (() => { const b = new Batch(); addBomber(b, { gear: false, k: 4, detail: false, color: '#f1ead6' }); return b.build({ cast: false }); })();
  const rows20 = [], rows10 = [];
  {
    const B = new Batch();
    B.box(toonMap(boardTex()), 5.0, 7.6, 0.14, BX, 4.1, BZ, { noEdge: true });
    const frame = toonMap(woodTex('#8a6440', 6, 1));
    for (const dx of [-2.56, 2.56]) B.box(frame, 0.16, 7.9, 0.24, BX + dx, 4.1, BZ, { hull: 0.02 });
    for (const y of [0.24, 7.96]) B.box(frame, 5.3, 0.16, 0.24, BX, y, BZ, { hull: 0.02 });
    B.box(frame, 5.0, 0.07, 0.3, BX, 0.36, BZ + 0.2, { hull: 0.012 }); // chalk tray
    for (const dx of [-1.2, -0.9, 0.7]) B.box('#fbf6e6', 0.16, 0.04, 0.04, BX + dx, 0.42, BZ + 0.22, { ry: dx, noEdge: true });
    // dark studio floor and back wall
    B.box(toon('#1b3350'), 40, 0.2, 30, BX, -0.1, 4, { noEdge: true });
    B.box(toon('#1f3a5c'), 40, 16, 0.3, BX, 8, BZ - 0.4, { noEdge: true });
    for (const dx of [-5.2, 5.2]) { B.box('#2f4f78', 1.4, 0.9, 1.0, BX + dx, 0.45, 1.2, { hull: 0.02 }); B.box('#345a86', 1.0, 0.7, 0.8, BX + dx * 0.95, 1.25, 1.15, { ry: 0.3, hull: 0.02 }); }
    // labels
    const chalk = (lines, w, h, x, y, o = {}) => B.plane(label(lines, { w: 1024, h: Math.round(1024 * h / w), bg: '#1f3d4f', fg: '#f6efdc', ...o }), w, h, x, y, BZ + 0.08);
    chalk(["WALD'S EXAMPLE"], 3.6, 0.6, BX, 7.4);
    chalk(['HIT ON THE BODY'], 2.3, 0.34, BX - 0.85, 4.02, { border: false });
    chalk(['HIT ON THE ENGINE'], 2.5, 0.34, BX - 0.75, 2.52, { border: false });
    BD.add(B.build({ cast: false }));
    // relief plane, nose up
    const relief = new THREE.Group();
    const rb = new Batch();
    addBomber(rb, { gear: false, k: 3, detail: false, color: '#f1ead6' });
    relief.add(rb.build({ cast: false }));
    const r = rng(9);
    for (let i = 0; i < 12; i++) hitDot(relief, fusePt(-3.4 + i * 0.52 + r() * 0.2, Math.PI / 2 + (r() - 0.5) * 1.1), 0.13);
    for (let i = 0; i < 10; i++) { const z = (i % 2 ? 1 : -1) * [0.9, 2.8, 2.9, 4.7, 4.9][Math.floor(i / 2)]; hitDot(relief, wingPt(-0.5 + r() * 0.7, z), 0.13); }
    for (const kk of [0, 3]) hitDot(relief, engPt(kk, 0.2, Math.PI / 2), 0.13);
    relief.quaternion.copy(qTop);
    relief.scale.setScalar(0.31);
    relief.position.set(BX, 5.72, BZ + 0.3);
    BD.add(relief);
    // twenty planes hit in the body, ten hit in the engine
    for (let i = 0; i < 20; i++) rows20.push({ x: BX - 1.9 + (i % 10) * 0.42, y: i < 10 ? 3.52 : 3.06, s: 0.034 });
    for (let i = 0; i < 10; i++) rows10.push({ x: BX - 1.85 + (i % 5) * 0.8, y: i < 5 ? 1.9 : 1.08, s: 0.062 });
    for (const m of [...rows20, ...rows10]) {
      const c = miniMaster.clone();
      const h = new THREE.Group();
      c.quaternion.copy(qTop);
      c.scale.setScalar(m.s);
      h.add(c);
      h.position.set(m.x, m.y, BZ + 0.12);
      BD.add(h);
      m.h = h;
      const xg = new THREE.Group();
      for (const a of [0.785, -0.785]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(m.s * 9.5, m.s * 1.6, 0.02), dotRed); bar.rotation.z = a; xg.add(bar); }
      xg.position.set(m.x, m.y, BZ + 0.1);
      BD.add(xg);
      m.xg = xg;
    }
  }
  const plaque = (lines, w, h, x, y, z, bg = '#f5be32', fg = INK) => {
    const p = new THREE.Group(), b = new Batch();
    b.box(flat(INK), w + 0.1, h + 0.1, 0.05, 0, 0, 0, { noEdge: true });
    b.plane(label(lines, { w: 800, h: Math.round(800 * h / w), bg, fg }), w, h, 0, 0, 0.03);
    p.add(b.build({ cast: false }));
    p.position.set(x, y, z);
    BD.add(p);
    return p;
  };
  const p78 = plaque(['78'], 0.95, 0.72, BX + 1.0, 5.05, BZ + 0.75), p39 = plaque(['39'], 0.95, 0.72, BX - 1.15, 6.62, BZ + 0.75);
  const p78s = plaque(['HITS ON THE BODY'], 1.5, 0.26, BX + 1.0, 4.5, BZ + 0.75, '#fbf6e6'), p39s = plaque(['HITS ON THE ENGINES'], 1.6, 0.26, BX - 1.15, 6.07, BZ + 0.75, '#fbf6e6');
  const p20 = plaque(['1 IN 20'], 1.4, 0.44, BX + 1.3, 4.02, BZ + 0.4, '#f5be32'), p10 = plaque(['NEARLY 4 IN 10'], 1.7, 0.4, BX + 1.35, 2.52, BZ + 0.4, '#e8392c', '#fff6e6');
  const down20 = [13], down10 = [1, 3, 6, 8];
  const waldB = regChar(BD, makeCharacter(waldKnow), BX + 2.12, 0, 0.2, -0.2, (t) => {
    const pt = smooth((t - W.engineHit) / 0.4);
    waldB.pose({ hip: 0.008 * Math.sin(t * 2.3), head: -0.14, lean: -0.03, armL: { x: -0.5, y: lerp(1.2, 1.6, pt), bend: 1 }, armR: { hang: 0.12 }, mouth: 'smile', blink: Math.abs((t % 2.9) - 1.3) < 0.07 });
  });
  anims.push((t) => {
    const show = (p, at) => { const u = pop((t - at) / 0.25); p.visible = u > 0.01; p.scale.setScalar(u); };
    show(p78, W.n78); show(p78s, W.n78 + 0.5); show(p39, W.n39); show(p39s, W.n39 + 0.45);
    show(p20, W.oneIn20 + 0.5); show(p10, W.fourIn10 + 0.35);
    const fall = (m, at) => {
      const dt = t - at, u = pop(dt / 0.2);
      m.xg.visible = u > 0.01; m.xg.scale.setScalar(u);
      const f = Math.max(0, dt - 0.12);
      m.h.position.y = m.y - 3.2 * f * f;
      m.h.rotation.z = -2.2 * f;
      m.h.visible = m.h.position.y > 0.2;
    };
    rows20.forEach((m, i) => { if (down20.includes(i)) fall(m, W.oneIn20); else { m.xg.visible = false; m.h.position.y = m.y + 0.012 * Math.sin(t * 2 + i); } });
    rows10.forEach((m, i) => { if (down10.includes(i)) fall(m, W.fourIn10 + down10.indexOf(i) * 0.1); else { m.xg.visible = false; m.h.position.y = m.y + 0.014 * Math.sin(t * 2 + i); } });
  });

  // ---- update ---------------------------------------------------------------------
  const camV = new THREE.Vector3();
  const ranges = [[AF, -120, 120], [SA, 150, 250], [SB, 250, 350], [OF, 350, 450], [BD, 450, 550]];
  function update(t, camPos) {
    camV.copy(camPos);
    for (const [p, a, b] of ranges) p.visible = camPos.x > a && camPos.x < b;
    hero.spin(0, 0);
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn, parent } of chars) {
      if (!parent.visible) continue;
      if (fn) fn(t);
      c.face(camV, baseYaw);
    }
  }
  return { g, update };
}
