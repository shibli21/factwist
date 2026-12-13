// The outfit a stickman wears (the detailed look, approved 2026-11-27): hats with smooth crowns, panel seams, stitched
// bands, creases, curled brims and bows; hair with strands, sideburns and several styles; modelled beards; costume
// textures with collars, plackets, pockets, stitching and soft shading; and the sleeves that go with each costume.
// Built on the drawings and helpers in wardrobe.js. Sizes are in head radii (R) for the head and head diameters (d)
// for the body, as in wardrobe.js.
import * as THREE from 'three';
import { BRASS, canvasTex, charMat, matte, paint, metal, mapped, ink, inkMat, hullMat, hullGeo } from '../toy/mat.js';
import { HATS, PAINT, CW, CH, MID, line, dot, poly, lathe, part, shadeHex } from './wardrobe.js';

const TAU = Math.PI * 2;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rnd = (i, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
// a smooth profile through a few [radius, height] points
const spline = (pts, n = 22) => new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(n).map((p) => [Math.max(0, p.x), p.y]);
// a lathe with its seam at the back of the head
const latheB = (pts, R, seg = 56) => lathe(pts, R, seg).rotateY(Math.PI);
function warp(geo, fn) {
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  return geo;
}
// A cap's bill or visor: a crescent that is widest in front and narrows to rounded ends where it meets the band.
// (wardrobe.js's visor is a cut ring with four sharp corners, and the ink line grows spikes on those.)
// r0 = inner radius, r1 = outer radius in front, half = half its angle, wEnd = its width at the ends; forward = +z.
function bill(R, r0, r1, half, thick, wEnd = 0.1) {
  const pts = [], N = 28;
  for (let i = 0; i <= N; i++) { // the outer edge, from one end round the front to the other
    const t = -half + (2 * half * i) / N, r = r0 + wEnd + (r1 - r0 - wEnd) * Math.cos((Math.PI * t) / (2 * half)) ** 0.8;
    pts.push([Math.cos(t) * r, Math.sin(t) * r]);
  }
  const end = (t, dir) => { // a half circle closing an end
    const c = r0 + wEnd / 2;
    for (let i = 1; i < 7; i++) { const a = (Math.PI * i) / 7, rr = c + (wEnd / 2) * Math.cos(a), tt = t + dir * ((wEnd / 2) * Math.sin(a)) / c; pts.push([Math.cos(tt) * rr, Math.sin(tt) * rr]); }
  };
  end(half, 1);
  for (let i = 0; i <= N; i++) { const t = half - (2 * half * i) / N; pts.push([Math.cos(t) * r0, Math.sin(t) * r0]); }
  end(-half, -1);
  const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * R, y * R)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: thick * R, bevelEnabled: true, bevelSize: thick * R * 0.4, bevelThickness: thick * R * 0.4, bevelSegments: 2, curveSegments: 4 });
  g.rotateX(Math.PI / 2); // lie flat
  g.rotateY(-Math.PI / 2); // forward = +z
  return g;
}
function goggles(R, lineW) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const rim = part(new THREE.TorusGeometry(R * 0.2, R * 0.055, 12, 28), matte('#c98f2e', 0.7), lineW); // painted brass: polished metal blooms into a glowing ring under a bright sky
    const lens = new THREE.Mesh(new THREE.CircleGeometry(R * 0.185, 24), charMat({ color: '#9cc0d0', tone: 1 })); // flat, so both lenses are one colour
    lens.position.z = R * 0.02;
    rim.add(lens);
    const shine = new THREE.Mesh(new THREE.CircleGeometry(R * 0.05, 12), charMat({ color: '#eef6f8', tone: 1 }));
    shine.position.set(-R * 0.07, R * 0.07, R * 0.024);
    rim.add(shine);
    const cup = part(new THREE.CylinderGeometry(R * 0.2, R * 0.2, R * 0.12, 20), matte('#4a2f1c', 0.7), 0);
    cup.rotation.x = Math.PI / 2;
    cup.position.z = -R * 0.07;
    rim.add(cup);
    rim.position.set(s * R * 0.25, 0, 0);
    rim.rotation.y = s * 0.24;
    g.add(rim);
  }
  return g;
}
// A peak on a cap: the bill, with an ink line along its front edge that stops short of the ends (a hull grows thorns
// on the slim ends, where they go into the band).
function peak(R, r0, r1, half, thick, wEnd, mat, lw) {
  // It curves down toward its front edge and across its width, like a real bill (flat, it is a needle in profile).
  const drop = (x, z) => { const d = Math.max(0, Math.hypot(x, z) / R - r0); return R * (0.32 * d * d + 0.1 * (x / (r1 * R)) ** 2); };
  const geo = warp(bill(R, r0, r1, half, thick, wEnd), (v) => { v.y -= drop(v.x, v.z); });
  const m = part(geo, mat, 0), pts = [], A = half * 0.9;
  for (let i = 0; i <= 28; i++) {
    const t = -A + (2 * A * i) / 28, r = r0 + wEnd + (r1 - r0 - wEnd) * Math.cos((Math.PI * t) / (2 * half)) ** 0.8 + thick * 0.4;
    const x = -Math.sin(t) * r * R, z = Math.cos(t) * r * R;
    pts.push(new THREE.Vector3(x, -thick * R * 0.5 - drop(x, z), z));
  }
  m.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 56, lw * 0.55, 6), inkMat));
  return m;
}
// the rounded outer edge of a brim, as profile points: a half circle of radius h round (r, y)
const rimPts = (r, y, h, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; return [r + Math.cos(a) * h, y + Math.sin(a) * h]; });
const ball = (r, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 18, 12); g.scale(sx, sy, sz); g.computeVertexNormals(); return g; };

// ---- textures -----------------------------------------------------------------
const texCache = new Map();
const tex = (k, make) => { if (!texCache.has(k)) texCache.set(k, make()); return texCache.get(k); };
// a hat band: leather or ribbon with an ink edge top and bottom, and (if `stitch`) a row of stitches inside each edge
const bandTex = (color, stitch = null) => tex('band' + color + stitch, () => canvasTex(1024, 64, (c) => {
  c.fillStyle = color; c.fillRect(0, 0, 1024, 64);
  c.fillStyle = shadeHex(color, 0.06); c.fillRect(0, 8, 1024, 14);
  c.fillStyle = '#1a1216'; c.fillRect(0, 0, 1024, 6); c.fillRect(0, 58, 1024, 6);
  if (stitch) {
    c.strokeStyle = stitch; c.lineWidth = 5; c.setLineDash([15, 11]);
    for (const y of [16, 48]) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); }
  }
}));
// hair: the base colour with lighter and darker strands running from the crown to the hairline
// (sway: how far a strand wanders; a beard's hang straighter)
const strandTex = (color, sway = 22) => tex('hair' + color + sway, () => canvasTex(512, 256, (c) => {
  c.fillStyle = color; c.fillRect(0, 0, 512, 256);
  c.lineCap = 'round';
  const kc = Math.min(1, 0.35 + 1.1 * new THREE.Color(color).getHSL({}).l); // (quieter on dark hair, where the same step reads as stripes)
  for (let i = 0; i < 54; i++) {
    const x = ((i + rnd(i) * 0.8) / 54) * 512, w = (rnd(i, 2) - 0.5) * sway;
    c.strokeStyle = shadeHex(color, kc * (i % 3 === 0 ? 0.13 : i % 3 === 1 ? -0.07 : 0.06));
    c.globalAlpha = 0.75; c.lineWidth = 2.5 + rnd(i, 3) * 4;
    c.beginPath(); c.moveTo(x, -10); c.bezierCurveTo(x + w, 110, x - w, 180, x + w * 0.5, 256); c.stroke(); // (from the very top: starts part-way down show as a row of dots under a hat)
  }
  c.globalAlpha = 1;
}));

// ---- hats ---------------------------------------------------------------------
const MODELLED = {
  // a tall soft cap in eight panels: seams to a top button, a stitched leather band, a short bill, optional goggles
  cap(R, o, lw) {
    const g = new THREE.Group(), cloth = o.color || '#3a4c7c';
    const prof = spline([[1.035, 0.3], [1.11, 0.48], [1.16, 0.78], [1.1, 1.1], [0.86, 1.38], [0.46, 1.55], [0, 1.6]]);
    g.add(part(latheB(prof, R), matte(cloth, 0.85), lw));
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8;
      const pts = prof.slice(6).map(([r, y]) => new THREE.Vector3(Math.sin(a) * r * R * 1.006, y * R * 1.003, Math.cos(a) * r * R * 1.006));
      g.add(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, R * 0.013, 5), matte(shadeHex(cloth, -0.1), 0.9), 0));
    }
    const band = part(new THREE.CylinderGeometry(R * 1.128, R * 1.058, R * 0.2, 56, 1, true), mapped(bandTex(o.band || '#8a5a2a', '#f0c860'), 0.6), 0);
    band.position.y = R * 0.41;
    g.add(band);
    const v = peak(R, 0.9, 1.42, 1.15, 0.09, 0.04, matte(shadeHex(cloth, -0.04), 0.8), lw);
    v.position.set(0, R * 0.53, R * 0.06); // a bill as wide as the cap: its inner edge and its slim ends lie inside the band; high enough to clear the brows
    v.rotation.x = 0.08;
    g.add(v);
    const btn = part(ball(R * 0.085, 1, 0.7, 1), matte(shadeHex(cloth, -0.06), 0.8), lw * 0.6);
    btn.position.y = R * 1.61;
    g.add(btn);
    if (o.goggles) {
      const strap = part(new THREE.TorusGeometry(R * 1.165, R * 0.045, 6, 48), matte('#4a2f1c', 0.7), 0);
      strap.rotation.x = Math.PI / 2;
      strap.position.y = R * 0.76;
      g.add(strap);
      const gg = goggles(R, lw * 0.7);
      gg.position.set(0, R * 0.76, R * 1.2);
      gg.rotation.x = -0.1;
      g.add(gg);
    }
    g.rotation.x = -0.1;
    g.position.y = R * 0.05; // clear of the brows
    return g;
  },
  // a working man's flat cap: a low woven crown pulled forward over a small bill, a button on top
  flat(R, o, lw) {
    const g = new THREE.Group(), cloth = o.color || '#6e6252';
    const prof = spline([[1.0, 0.3], [1.1, 0.36], [1.2, 0.52], [1.15, 0.76], [0.86, 0.98], [0.42, 1.08], [0, 1.1]], 20);
    const pull = (v) => { v.z = v.z * 1.2 + R * 0.14; v.y -= 0.14 * v.z * sm(0.45 * R, 0.9 * R, v.y); return v; }; // pulled forward and down over the peak
    g.add(part(warp(latheB(prof, R), pull), matte(cloth, 0.92), lw));
    for (let k = 0; k < 6; k++) { // six stitched seams from the button to the edge
      const a = ((k + 0.5) * TAU) / 6;
      const pts = prof.slice(5, -1).map(([r, y]) => pull(new THREE.Vector3(Math.sin(a) * r * R * 1.006, y * R * 1.004, Math.cos(a) * r * R * 1.006)));
      g.add(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, R * 0.012, 5), matte(shadeHex(cloth, -0.12), 0.9), 0));
    }
    const v = peak(R, 0.9, 1.5, 0.95, 0.085, 0.05, matte(shadeHex(cloth, -0.06), 0.9), lw);
    v.position.set(0, R * 0.53, R * 0.22); // from under the front of the crown, which overhangs it
    v.rotation.x = 0.08;
    g.add(v);
    const btn = part(ball(R * 0.08, 1, 0.6, 1), matte(shadeHex(cloth, -0.08), 0.9), lw * 0.6);
    btn.position.set(0, R * 1.085, R * 0.14);
    g.add(btn);
    g.rotation.x = -0.12;
    g.position.y = R * 0.06; // clear of the brows
    return g;
  },
  // an officer's or railwayman's peaked cap: a crown that stands up at the front, a band with piping, a glossy
  // visor, a chin strap on two buttons and an enamelled badge.  o: { color, band, piping, badge }
  peaked(R, o, lw) {
    const g = new THREE.Group(), cloth = o.color || '#646b3e', pipe = o.piping || '#d0a43c';
    const crown = latheB(spline([[0.97, 0.56], [1.02, 0.66], [1.3, 0.9], [1.36, 0.98], [1.2, 1.08], [0.7, 1.14], [0, 1.16]]), R);
    warp(crown, (v) => { v.y += 0.17 * Math.max(0, v.z) * sm(0.6 * R, 0.95 * R, v.y); });
    g.add(part(crown, matte(cloth, 0.82), lw));
    const band = part(new THREE.CylinderGeometry(R * 0.985, R * 0.985, R * 0.3, 56, 1, true), matte(o.band || shadeHex(cloth, -0.14), 0.7), lw * 0.5);
    band.position.y = R * 0.45;
    g.add(band);
    for (const y of [0.6, 0.31]) {
      const p = part(new THREE.TorusGeometry(R * 0.992, R * 0.02, 6, 56), matte(pipe, 0.5), 0);
      p.rotation.x = Math.PI / 2;
      p.position.y = R * y;
      g.add(p);
    }
    const v = peak(R, 0.88, 1.38, 1.1, 0.075, 0.04, paint('#15141a', { roughness: 0.16 }), lw);
    v.position.set(0, R * 0.52, R * 0.03);
    v.rotation.x = 0.2;
    g.add(v);
    const A = 1.5, strap = part(new THREE.TorusGeometry(R * 1.0, R * 0.03, 6, 28, A), paint('#15141a', { roughness: 0.3 }), 0);
    strap.rotation.set(Math.PI / 2, 0, Math.PI / 2 - A / 2);
    strap.position.y = R * 0.43;
    g.add(strap);
    for (const s of [-1, 1]) {
      const b = part(ball(R * 0.055), metal(BRASS, 0.2), lw * 0.5);
      b.position.set(s * Math.sin(A / 2) * R * 1.01, R * 0.43, Math.cos(A / 2) * R * 1.01);
      g.add(b);
    }
    if (o.badge === false) { // (added for 102) the badge is missing: a dark circle of unfaded cloth where it was, ringed by
      // light stitch holes, with two bare thread stubs left in the middle: it reads as "something was here" in any light
      const patch = part(ball(R * 0.17, 1, 1.25, 0.12), matte(o.patch || '#0b1222', 0.95), lw * 0.5);
      patch.position.set(0, R * 0.8, R * 1.1);
      patch.rotation.x = -0.25;
      g.add(patch);
      for (let i = 0; i < 12; i++) { // the stitch holes the badge was sewn on with
        const a = (i / 12) * Math.PI * 2, hole = part(ball(R * 0.018), matte(o.stitch || '#efe8d6', 0.8), 0);
        hole.position.set(Math.cos(a) * R * 0.14, R * 0.8 + Math.sin(a) * R * 0.175, R * 1.1 + 0.03 * R - Math.sin(a) * R * 0.04);
        g.add(hole);
      }
      for (const s of [-1, 1]) { // two cut threads sticking out
        const th = part(new THREE.CylinderGeometry(R * 0.008, R * 0.008, R * 0.07, 5), matte(o.stitch || '#efe8d6', 0.8), 0);
        th.position.set(s * R * 0.03, R * 0.82, R * 1.15);
        th.rotation.set(Math.PI / 2 - 0.25, 0, s * 0.5);
        g.add(th);
      }
      g.rotation.x = -0.04;
      g.position.y = R * 0.08;
      return g;
    }
    const badge = part(ball(R * 0.16, 1, 1.25, 0.4), metal(BRASS, 0.2), lw * 0.7);
    badge.position.set(0, R * 0.8, R * 1.1);
    badge.rotation.x = -0.25;
    g.add(badge);
    const gem = part(ball(R * 0.07, 1, 1.2, 0.5), paint(o.badge || '#b5342c', { roughness: 0.2 }), 0);
    gem.position.set(0, R * 0.81, R * 1.155);
    gem.rotation.x = -0.25;
    g.add(gem);
    g.rotation.x = -0.04;
    g.position.y = R * 0.08;
    return g;
  },
  // a fedora: a creased crown pinched at the front, a brim that dips in front and curls at the sides, a ribbon and bow
  fedora(R, o, lw) {
    const g = new THREE.Group(), felt = o.color || '#6a5a4a';
    const crown = latheB(spline([[1.0, 0.46], [0.985, 0.7], [0.95, 1.0], [0.84, 1.2], [0.5, 1.3], [0, 1.31]], 20), R);
    warp(crown, (v) => {
      const top = sm(0.85 * R, 1.25 * R, v.y);
      v.y -= 0.2 * R * top * Math.exp(-((v.x / (0.3 * R)) ** 2)) * (0.6 + 0.4 * sm(-R, R, v.z));
      v.x *= 1 - 0.3 * sm(0.2 * R, 0.9 * R, v.z) * sm(0.6 * R, 1.05 * R, v.y);
    });
    g.add(part(crown, matte(felt, 0.88), lw));
    const brim = latheB([[0.84, 0.44], [1.38, 0.42], ...rimPts(1.572, 0.44, 0.028), [1.38, 0.48], [0.84, 0.52]], R, 112);
    warp(brim, (v) => {
      const f = sm(1.0 * R, 1.55 * R, Math.hypot(v.x, v.z)), k = 1.58 * R;
      v.y += f * R * (0.14 * (v.x / k) ** 2 + 0.03 * Math.max(0, v.z / k) + 0.05 * Math.max(0, -v.z / k)); // curled at the sides, level in front (a dip hides the brows)
    });
    g.add(part(brim, matte(felt, 0.88), lw));
    hatLine(g, R, 0.37, 0.46);
    ribbon(g, R, o.band || '#2a2420', 1.0, 0.975, 0.62, 0.2, lw);
    g.rotation.x = -0.05;
    return g;
  },
  // a silk top hat: a waisted crown, a brim curled up at the sides, a ribbon
  topper(R, o, lw) {
    const g = new THREE.Group();
    const body = latheB([[0.84, 0.42], [1.47, 0.42], ...rimPts(1.49, 0.46, 0.04), [1.47, 0.5], [0.92, 0.5], ...spline([[0.91, 0.52], [0.875, 0.85], [0.86, 1.3], [0.89, 1.65], [0.97, 1.9]], 18), [0.955, 1.94], [0.9, 1.955], [0, 1.955]], R, 112);
    warp(body, (v) => { const r = Math.hypot(v.x, v.z); v.y += 0.12 * R * (v.x / (1.5 * R)) ** 2 * sm(0.95 * R, 1.45 * R, r); });
    g.add(part(body, paint(o.color || '#1d1c24', { roughness: 0.3 }), lw));
    ribbon(g, R, o.band || '#7c2530', 0.915, 0.885, 0.65, 0.28, lw, false);
    hatLine(g, R, 0.35, 0.44);
    g.rotation.x = -0.08;
    g.position.y = R * 0.02;
    return g;
  },
  // a bowler: a round hard dome, a narrow brim rolled up at the sides, a ribbon and bow
  bowler(R, o, lw) {
    const g = new THREE.Group(), felt = o.color || '#26232a';
    g.add(part(latheB(spline([[0.98, 0.48], [1.0, 0.75], [0.95, 1.05], [0.75, 1.28], [0.4, 1.4], [0, 1.42]], 20), R), matte(felt, 0.6), lw));
    const brim = latheB([[0.84, 0.44], [1.3, 0.42], ...rimPts(1.432, 0.46, 0.04), [1.3, 0.5], [0.84, 0.52]], R, 112);
    warp(brim, (v) => { v.y += sm(1.0 * R, 1.4 * R, Math.hypot(v.x, v.z)) * R * 0.1 * (v.x / (1.42 * R)) ** 2; });
    g.add(part(brim, matte(felt, 0.6), lw));
    hatLine(g, R, 0.37, 0.46);
    ribbon(g, R, o.band || shadeHex(felt, 0.1), 0.995, 0.99, 0.62, 0.18, lw);
    g.rotation.x = -0.06;
    return g;
  },
  // a wound turban: a soft dome with bands of cloth wound slantwise both ways, so they cross in front, and a jewel.
  // The bands' ink is drawn behind them, so the turban has one line round it and none between the bands; the lowest
  // band keeps its own line, which is the turban's edge on the forehead.
  // o: { color, wrap (the bands' second colour), knot (the jewel's colour) }
  turban(R, o, lw) {
    const g = new THREE.Group(), cloth = o.color || '#d8c8a4', wrap = o.wrap || shadeHex(cloth, -0.07);
    const fabric = (col) => matte(col, 0.95, { emissive: shadeHex(col, -0.3), emissiveIntensity: 0.2 }); // (its shade side keeps the cloth's warmth: plain matte goes grey there)
    g.add(part(latheB(spline([[1.0, 0.36], [1.12, 0.5], [1.18, 0.82], [1.08, 1.18], [0.8, 1.46], [0.32, 1.6], [0, 1.62]]), R), fabric(cloth), lw));
    const Z = new THREE.Vector3(0, 0, 1);
    [[0.46, 1.13, 0], [0.7, 1.17, -0.2], [0.93, 1.13, 0.24], [1.14, 1.01, -0.26]].forEach(([y, r, roll], n) => {
      const w = part(new THREE.TorusGeometry(R * r, R * 0.11, 14, 72), fabric(n % 2 ? wrap : cloth), lw * 0.6);
      w.rotation.x = Math.PI / 2;
      w.rotateOnWorldAxis(Z, roll);
      w.position.y = R * y;
      g.add(w);
    });
    const mount = part(ball(R * 0.17, 1, 1.2, 0.45), metal(BRASS, 0.45), lw * 0.6);
    mount.position.set(0, R * 0.84, R * 1.3);
    g.add(mount);
    const jewel = part(ball(R * 0.11, 1, 1.2, 0.7), paint(o.knot || '#b5342c', { roughness: 0.3 }), 0);
    jewel.position.set(0, R * 0.84, R * 1.36);
    g.add(jewel);
    g.rotation.x = -0.08;
    g.position.y = R * 0.04;
    return g;
  },
  // a steel helmet: a smooth bowl with a rolled rim
  helmet(R, o, lw) {
    const g = new THREE.Group(), col = o.color || '#5c6540';
    g.add(part(latheB([[1.1, 0.4], [1.32, 0.3], [1.37, 0.31], [1.385, 0.335], [1.37, 0.36], [1.32, 0.37], ...spline([[1.12, 0.45], [1.06, 0.8], [0.78, 1.1], [0.32, 1.21], [0, 1.22]], 16)], R, 64), paint(col, { roughness: 0.5, clearcoat: 0.3 }), lw));
    g.rotation.x = -0.1;
    g.position.y = R * 0.06;
    return g;
  },
};
// The ink line where a brimmed hat meets the head: a band on the head from y0 to y1 (head radii). Seen from a little
// above, the underside of the brim's outline is edge-on, a thin line with a strip of forehead showing above it; the
// band closes that strip, so the brim has one solid line under it.
function hatLine(g, R, y0, y1) {
  const t0 = Math.acos(Math.min(1, y1)), t1 = Math.acos(Math.max(-1, y0));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.03, 64, 3, 0, TAU, t0, t1 - t0), inkMat)); // (clear of the hair under it: at the hair's own radius the two flickered as dashes)
}
// a ribbon round a crown, with a flat bow on the wearer's left
function ribbon(g, R, color, rBottom, rTop, y, h, lw, bow = true) {
  const band = part(new THREE.CylinderGeometry(R * rTop * 1.012, R * rBottom * 1.012, R * h, 56, 1, true), mapped(bandTex(color), 0.5), 0);
  band.position.y = R * y;
  g.add(band);
  if (!bow) return;
  for (const dz of [0.14, -0.14]) { // two loops and a knot
    const b = part(ball(R * 0.13, 0.4, 0.8, 1.15), matte(color, 0.5), lw * 0.5);
    b.position.set(R * rBottom * 1.04, R * y, R * dz);
    g.add(b);
  }
  const knot = part(ball(R * 0.065, 0.7, 1.1, 0.9), matte(shadeHex(color, 0.1), 0.5), lw * 0.5);
  knot.position.set(R * rBottom * 1.08, R * y, 0);
  g.add(knot);
}
export function makeHat(R, kind, o = {}, lineW = 0.02) {
  if (!kind || kind === 'none') return null;
  if (MODELLED[kind]) return MODELLED[kind](R, o, lineW);
  if (!HATS[kind]) return null;
  const g = HATS[kind](R, o, lineW); // not remodelled yet: the model from wardrobe.js, lifted clear of the brows
  g.position.y += R * 0.06;
  return g;
}
export const HAT_NAMES = [...Object.keys(MODELLED), ...Object.keys(HATS)];

// ---- hair ---------------------------------------------------------------------
const D2R = Math.PI / 180;
// a smooth curve through [x, y] points (x rising), flat beyond its ends
// (a monotone cubic: a smoothstep between each pair of points puts a wave at every point, and an edge drawn with it
// looks torn)
function pw(x, pts) {
  const n = pts.length;
  if (x <= pts[0][0]) return pts[0][1];
  if (x >= pts[n - 1][0]) return pts[n - 1][1];
  let i = 1;
  while (x > pts[i][0]) i++;
  const d = (k) => (pts[k + 1][1] - pts[k][1]) / (pts[k + 1][0] - pts[k][0]);
  const m = (k) => (k === 0 || k === n - 1 ? 0 : d(k - 1) * d(k) <= 0 ? 0 : (2 * d(k - 1) * d(k)) / (d(k - 1) + d(k)));
  const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], h = x1 - x0, t = (x - x0) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m(i - 1) + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m(i);
}
// A skin of hair lying on the head between two azimuths (degrees from the front, + = the viewer's right), from
// top(a) down to bottom(a) (elevations in degrees; a top of 90 starts at the crown, a bottom of -90 ends at the chin).
// o: { k (its radius in head radii), na, nt (grid), shape(P, a, e, top) (moves a point: a beard that hangs), bias (drawn
//      nearer the camera, with its lines), hull (an ink hull, for a skin that makes part of the silhouette),
//      line(rims) -> [{ pts, closed }] (which edges get an ink line; default: all round) }
function hairSkin(R, a0, a1, top, bottom, mat, lineW, o = {}) {
  const g = new THREE.Group(), NA = o.na || 40, NT = o.nt || 12, k = o.k || 1.035, pos = [], uv = [], idx = [];
  const rim = { top: [], bottom: [], sideA: [], sideB: [] }, P = new THREE.Vector3();
  if (a0 > a1) [a0, a1] = [a1, a0]; // always walked the same way round, so the surface faces out
  for (let i = 0; i <= NA; i++) {
    const a = a0 + ((a1 - a0) * i) / NA, t = top(a), b = bottom(a);
    for (let j = 0; j <= NT; j++) {
      const e = t + ((b - t) * j) / NT;
      P.set(Math.sin(a * D2R) * Math.cos(e * D2R), Math.sin(e * D2R), Math.cos(a * D2R) * Math.cos(e * D2R)).multiplyScalar(R * k);
      if (o.shape) o.shape(P, a, e, t);
      pos.push(P.x, P.y, P.z);
      uv.push(i / NA, 1 - j / NT);
      const q = P.clone().multiplyScalar(1.008);
      if (j === 0) rim.top.push([a, q]);
      if (j === NT) rim.bottom.push([a, q]);
      if (i === 0) rim.sideA.push(q);
      if (i === NA) rim.sideB.push(q);
      if (i < NA && j < NT) { const n = i * (NT + 1) + j; idx.push(n, n + 1, n + NT + 1, n + 1, n + NT + 2, n + NT + 1); }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  if (o.hull && (o.hullTaper || o.hullTaperEnd)) {
    // A hull whose thickness grows from nothing at an edge: over `hullTaper` rows from the top edge (the outline begins
    // smoothly where the skin leaves the head; a full-thickness hull starts with a step, and frays along the edge) and
    // over `hullTaperEnd` rows to the bottom edge (a hairline seen edge-on shows its own thin line, not a black nub).
    // o.crown / o.tip: the direction at the first / last row where all the columns meet in a point (no normal there).
    const nrm = geo.attributes.normal, hp = [], full = a1 - a0 >= 359.9, V = new THREE.Vector3();
    for (let i = 0; i <= NA; i++) for (let j = 0; j <= NT; j++) {
      const n = i * (NT + 1) + j, t = lineW * (o.hullTaper ? sm(0, o.hullTaper, j) : 1) * (o.hullTaperEnd ? sm(0, o.hullTaperEnd, NT - j) : 1) * (o.hullFade ? o.hullFade(a0 + ((a1 - a0) * i) / NA) : 1);
      if (j === 0 && o.crown) V.fromArray(o.crown); else if (j === NT && o.tip) V.fromArray(o.tip); else {
        V.fromBufferAttribute(nrm, n);
        if (full && (i === 0 || i === NA)) { const n2 = (i === 0 ? NA : 0) * (NT + 1) + j; V.x += nrm.getX(n2); V.y += nrm.getY(n2); V.z += nrm.getZ(n2); V.normalize(); } // (one normal across the seam)
      }
      hp.push(pos[n * 3] + V.x * t, pos[n * 3 + 1] + V.y * t, pos[n * 3 + 2] + V.z * t);
    }
    const hg = new THREE.BufferGeometry();
    hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3));
    hg.setIndex(idx);
    hg.computeVertexNormals();
    const hm = hullMat(0.0001, o.bias ? o.bias + R * 0.04 : 0, null, o.twist || null); // (o.twist: the fill's own twist, shared, so the line turns with it)
    const h = new THREE.Mesh(hg, hm);
    h.userData.hull = true;
    m.add(h);
  } else if (o.hull) ink(m, lineW, o.bias ? o.bias + R * 0.04 : 0);
  g.add(m);
  const q = (r) => r.map((x) => x[1]);
  const lines = o.line ? o.line(rim) : [{ pts: [...q(rim.top), ...rim.sideB, ...q(rim.bottom).reverse(), ...rim.sideA.slice().reverse()], closed: true }];
  for (const { pts, closed, r: lr } of lines) {
    if (pts.length < 3) continue;
    // (a skin drawn nearer the camera needs its line drawn nearer still)
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'catmullrom', 0.1), pts.length * 2, lr || lineW * 0.38, 5, closed), o.bias ? hullMat(0.0001, o.bias + R * 0.05) : inkMat));
  }
  return g;
}

// The hairline: its elevation (degrees) against the angle from the front (0 = the middle of the forehead, 180 = the nape).
const HAIRLINE = {
  short: [[0, 50], [35, 47], [58, 26], [66, 4], [74, -10], [88, -18], [120, -22], [180, -26]], // (down in front of the ear to the earlobe, then nearly level round the back over a bare nape)
  hat: [[0, 68], [48, 64], [60, 30], [66, 4], [74, -10], [88, -18], [120, -22], [180, -26]], // under a hat: only the sides and back show
  sideHigh: [[0, 47], [40, 54], [60, 24], [66, 4], [74, -10], [88, -18], [120, -22], [180, -26]],
  sideLow: [[0, 47], [44, 35], [58, 22], [66, 4], [74, -10], [88, -18], [120, -22], [180, -26]],
  bun: [[0, 46], [40, 41], [58, 22], [66, 4], [74, -10], [88, -18], [120, -22], [180, -26]],
  long: [[0, 36], [38, 33], [48, 12], [53, -30], [56, -52], [62, -64], [72, -71], [90, -72], [180, -72]], // a fringe, then straight down past the cheeks (the rest is the length behind)
  tuft: [[0, 56], [40, 52], [60, 30], [66, 4], [74, -10], [88, -18], [120, -22], [180, -26]],
  curly: [[0, 25], [40, 23], [56, 6], [66, -8], [76, -24], [90, -32], [120, -38], [180, -42]], // low on the forehead and down the temples: the curls stand on it
};

// styles: side, short, bun, tuft, curly, long, balding, bald.  o: { sideburns, hat (a hat is worn: the hairline is under it) }
// One skin from the crown down to the hairline (so it has one edge and one ink line), plus what stands off the head.
export function makeHair(R, style = 'side', color = '#5b3a26', lineW = 0.02, accent = null, o = {}) {
  const g = new THREE.Group(), K = 1.017; // almost on the head (finely divided, or the two surfaces flicker), so the head's outline keeps its width where the hair begins
  const tx = strandTex(color), mat = charMat({ map: tx, tone: 0.86, side: THREE.DoubleSide }), flat = charMat({ color, tone: 0.86, side: THREE.DoubleSide });
  const lump = (geo, x, y, z, m = mat, bias = 0) => {
    const b = new THREE.Mesh(geo, m);
    b.position.set(R * x, R * y, R * z);
    b.castShadow = true;
    ink(b, lineW, bias);
    g.add(b);
    return b;
  };
  const burns = !!o.sideburns, B0 = 64, B1 = 88; // sideburns lie between these angles from the front
  // The scalp. Its ink line is the hairline; with sideburns the line is left out where they hang from it.
  // (frontOnly: the line runs only across the front, for hair that falls behind the neck)
  const scalp = (line, m = mat, frontOnly = 0, shape = null) => {
    g.add(hairSkin(R, -180, 180, () => 90, line, m, lineW, {
      k: K, na: 180, nt: 44, hull: true, hullTaperEnd: 6, crown: [0, 1, 0], shape,
      line: (r) => {
        const rim = r.bottom.slice(0, -1), P = (x) => x[1];
        if (frontOnly) return [{ pts: rim.filter(([a]) => Math.abs(a) <= frontOnly).map(P), closed: frontOnly >= 180, r: lineW * 0.4 }];
        if (!burns) return [{ pts: rim.map(P), closed: true }];
        return [{ pts: rim.filter(([a]) => Math.abs(a) <= B0).map(P), closed: false }, { pts: [...rim.filter(([a]) => a >= B1), ...rim.filter(([a]) => a <= -B1)].map(P), closed: false }];
      },
    }));
    if (burns) sideburns(line);
  };
  // a sideburn hangs from the hairline (top) down the cheek to a rounded end, with a line on its sides and end only
  const sideburns = (top) => {
    for (const s of [-1, 1]) {
      g.add(hairSkin(R, s * B0, s * B1, (a) => top(a) + 1.5, (a) => -24 + 12 * ((Math.abs(a) - (B0 + B1) / 2) / ((B1 - B0) / 2)) ** 2, mat, lineW, // (short, with a rounded end)
        { // (it laps a little over the scalp: no crack between them)
        k: K + 0.002, na: 24, nt: 16, line: (r) => [{ pts: [...r.sideA, ...r.bottom.map((x) => x[1]), ...r.sideB.slice().reverse()], closed: false }],
      }));
    }
  };
  if (style === 'bald' || style === 'none' || style === 'balding') {
    if (style === 'balding') {
      // a horseshoe round the sides and back, from above the ears down to the nape, with the crown bare
      // Its top edge runs nearly level round the head, its lower edge drops behind the ears to the nape, and each end is
      // rounded off at the temple (a square end reads as a strap, a pointed one as a visor).
      const f0 = 70, back = (a) => Math.min(a, 360 - a), END = 18, MID = 10;
      const q = (b) => (b >= f0 + END ? 1 : Math.sqrt(Math.max(0, 1 - ((f0 + END - b) / END) ** 2)));
      const low = (b) => MID + (pw(b, [[f0, 0], [100, -16], [140, -32], [180, -36]]) - MID) * q(b), high = (b) => MID + (pw(b, [[f0, 22], [120, 20], [180, 18]]) + 3 * Math.sin(b * 0.21) * sm(f0 + 10, f0 + 30, b) - MID) * q(b); // (a slightly uneven top edge: ruler-straight, it reads as a headband) // (a band at ear height: bare crown above, bare nape below)
      g.add(hairSkin(R, f0, 360 - f0, (a) => high(back(a)), (a) => low(back(a)), mat, lineW, { k: K, na: 120, nt: 16 })); // (its ink line runs all round it)
    }
    else if (burns && style === 'bald') sideburns(() => 26);
    return g;
  }
  const hairline = (name) => (a) => pw(Math.abs(a), o.hat ? HAIRLINE.hat : HAIRLINE[name]);
  if (style === 'side') {
    // a side parting: the hairline is high at the parting (the viewer's left temple) and the fringe sweeps down across the forehead
    const side = o.hat ? hairline('short') : (a) => pw(Math.abs(a), a < 0 ? HAIRLINE.sideHigh : HAIRLINE.sideLow);
    scalp(side);
    if (accent && !o.hat) g.add(hairSkin(R, -20, 62, () => 66, side, charMat({ map: strandTex(accent), tone: 0.86, side: THREE.DoubleSide }), lineW, { k: K + 0.004, line: () => [] }));
  } else if (style === 'bun') {
    scalp(o.hat ? hairline('bun') : (a) => pw(Math.abs(a), HAIRLINE.bun) + 9 * Math.exp(-((a / 9) ** 2))); // a centre parting
    lump(ball(R * 0.38), 0, 0.86, -0.62); // (high at the back of the crown: it shows above the head from the front and as a ball from behind)
    const tie = new THREE.Mesh(new THREE.TorusGeometry(R * 0.2, R * 0.04, 6, 20), charMat({ color: accent || shadeHex(color, -0.2), tone: 0.86 }));
    tie.position.set(0, R * 0.68, -R * 0.5);
    tie.rotation.x = 0.85;
    g.add(tie);
  } else if (style === 'tuft') {
    scalp(hairline('tuft'));
    if (!o.hat) for (let i = 0; i < 3; i++) { const s = lump(new THREE.ConeGeometry(R * 0.11, R * 0.5, 8), (i - 1) * 0.2, 1.14, 0.05, flat); s.rotation.z = -(i - 1) * 0.4 - 0.2; }
  } else if (style === 'curly') {
    // The edge against the face is the scalp's own hairline, scalloped; the curls are balls standing on the scalp behind
    // that line. Their ink is drawn behind them, so it shows round the whole mass, not round each ball.
    scalp((a) => pw(Math.abs(a), HAIRLINE.curly) + 4 * Math.abs(Math.sin((a * Math.PI) / 20)) * sm(48, 36, Math.abs(a)), flat);
    const swirl = new THREE.TorusGeometry(1, 0.085, 5, 20, 4.4), Zc = new THREE.Vector3(0, 0, 1), dark = charMat({ color: shadeHex(color, -0.07), tone: 1 });
    const curl = (az, el, r, bias = -R * 0.2) => {
      const b = lump(ball(R * r), Math.sin(az) * Math.cos(el) * 1.02, Math.sin(el) * 1.02, Math.cos(az) * Math.cos(el) * 1.02, flat, bias);
      if (el > 1.1) return b; // (none on top: seen edge-on a swirl reads as a lid)
      const w = new THREE.Mesh(swirl, dark); // a swirl on the curl's outer face
      w.scale.setScalar(R * r * 0.5);
      w.position.copy(b.position).multiplyScalar(1 + (r * 0.93) / 1.02);
      w.quaternion.setFromUnitVectors(Zc, b.position.clone().normalize());
      w.rotateZ(az * 3 + el * 5);
      g.add(w);
      return b;
    };
    curl(0, 1.45, 0.34);
    for (let i = 0; i < 7; i++) curl((i / 7) * TAU + 0.2, 0.95, 0.31);
    for (let i = 0; i < 9; i++) curl(1.2 + (i / 8) * (TAU - 2.4), 0.38, 0.3); // the front is left open for the face
    for (let i = 0; i < 6; i++) curl(1.75 + (i / 5) * (TAU - 3.5), -0.15, 0.27);
    for (let i = 0; i < 5; i++) curl(2.3 + (i / 4) * (TAU - 4.6), -0.48, 0.24, 0); // and down the back of the head (these keep an ordinary outline: pushed back, it shows under them as wisps on the nape)
  } else if (style === 'long') {
    scalp(o.hat ? (a) => Math.max(pw(Math.abs(a), HAIRLINE.long), -44) + (Math.abs(a) < 50 ? 30 : 0) : (a) => pw(Math.abs(a), HAIRLINE.long) + 8 * Math.exp(-((a / 7) ** 2)), mat, 150, (P, a, e) => { // (150: the line runs round the face and along the hem at the sides, not behind the neck)
      // the length: below the ears the hair leaves the head and hangs straight down to the chin, as part of the same skin
      if (e >= -10) return;
      const h = Math.hypot(P.x, P.z) || 1, f = ((R * K * Math.cos(10 * D2R)) / h) * (1 - 0.14 * sm(-52, -72, e) ** 2); // (the hem curls in a little, so the ends are round)
      P.x *= f; P.z *= f;
      P.y = R * K * (Math.sin(-10 * D2R) - ((-10 - e) / 62) * 0.97); // (down to the shoulders: shorter, it leaves a gap above them)
    });
  } else scalp(hairline('short')); // short
  return g;
}

// ---- beards (modelled) ----------------------------------------------------------
// The front of the chest below the chin, as [height, z] in head radii from the head's centre (the stick skin's own
// proportions: its bean torso under its head). A beard hangs clear of this, so it is in front of the chest in space.
const CHEST = [[-2.6, 0.4], [-2.24, 0.557], [-1.973, 0.613], [-1.663, 0.594], [-1.395, 0.52], [-1.147, 0.41], [-0.98, 0.3], [-0.85, 0.2]];
// styles: full, long, goatee.
// A full or long beard is ONE closed solid with real depth and no drawing tricks, built like a hat: a stack of oval
// rings from inside the head down to its tip. Its upper part is inside the head; it comes out of the face under the
// mouth and at the corners of the jaw, swells round the chin, and below the chin flattens into a tongue that hangs in
// front of the chest. Its edge on the face is simply where it leaves the head, and gets an ink line. Being closed, it
// has a clean outline from every side, and a hand in front of it is in front of it.
export function makeBeard(R, style = 'full', color = '#5b3a26', lineW = 0.02) {
  const g = new THREE.Group(), tx = strandTex(color, 7);
  if (style === 'full' || style === 'long') {
    const long = style === 'long', yTop = -0.3, yTip = long ? -2.0 : -1.45, G = long ? 0.75 : 0.55; // heights in head radii
    const chest = (y) => pw(y, CHEST);
    const W = (y) => Math.cos((Math.min(1, Math.max(0, (-0.95 - y) / (-0.95 - yTip))) * Math.PI) / 2) ** G; // 1 at the chin, 0 at the tip
    // the front: just under the skin of the face down to below the mouth, then out to a bushy chin, then hanging
    const front = (y) => {
      const inside = Math.sqrt(Math.max(0, 1 - y * y)) - 0.06, out = 0.9 + (chest(y) + 0.08 + 0.34 * W(y) - 0.9) * sm(-0.95, -1.25, y);
      return inside + (out - inside) * sm(-0.5, -1.0, y); // (it leaves the face just under the moustache and slopes out to the chin: lower, the bare strip above it reads as a chin)
    };
    // the back: inside the head, then (below it) just clear of the chest
    const back = (y) => -0.18 + (chest(y) + 0.02 + 0.18) * sm(-0.9, -1.15, y); // (to about the ear line: further back it reads as a collar)
    // half its width: nothing at the top (inside the head), wide at the jaw (it comes out of the head at the jaw's corners), narrowing to the tip
    // (0.76: where it leaves the head, at the jaw's corner, it is inside the head's outline as seen from behind, so it
    // shows there as a round lump under the jaw and not as a fin rising beside the head)
    const width = (y) => 0.76 * sm(yTop, -0.62, y) ** 0.7 * (y > -0.95 ? 1 : W(y) ** 0.9);
    const NA = 72, NT = long ? 68 : 44, pos = [], uv = [], idx = []; // (rings as close together on a long beard as on a short one)
    for (let j = 0; j <= NT; j++) {
      const y = yTop + ((yTip - yTop) * j) / NT, zf = front(y), zb = back(y), wx = width(y), zc = (zf + zb) / 2, wz = ((zf - zb) / 2) * sm(yTop, yTop - 0.1, y);
      // the upper rings tilt up toward the sides and back, so the beard's edge on the face is low under the mouth and
      // rises along the jaw to the ears (level rings give it a straight top edge, like a scarf)
      const lift = 0.3 * sm(-1.1, -0.55, y); // (at the sides only: lifted at the back too, its corner stands up behind the ear)
      for (let i = 0; i <= NA; i++) {
        const ph = -Math.PI + (TAU * i) / NA; // 0 = the front; the seam is at the back
        pos.push(wx * Math.sin(ph) * R, (y + lift * Math.sin(ph) ** 2) * R, (zc + wz * Math.cos(ph)) * R);
        uv.push(i / NA, 1 - j / NT);
        if (i < NA && j < NT) { const a = j * (NA + 1) + i, c = a + NA + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const twist = [-0.95 * R, yTip * R];
    const m = new THREE.Mesh(geo, charMat({ map: tx, tone: 1, twist })); // (one flat tone, like the strands drawn on it)
    m.castShadow = true;
    const hm = hullMat(lineW, 0, null, m.material.uniforms.uTwist); // its outline, turning with it (see twist)
    const hull = new THREE.Mesh(hullGeo(geo), hm);
    hull.userData.hull = true;
    m.add(hull);
    g.add(m);
    g.userData.twist = { uniform: m.material.uniforms.uTwist, k: long ? 0.8 : 0.5 }; // the skin sets its angle from the head's turn (stick.js)
    // the ink line where it leaves the head: down each column, the first point outside the head
    const line = [], P = (n) => new THREE.Vector3(pos[n * 3], pos[n * 3 + 1], pos[n * 3 + 2]), RH = R * 1.006;
    for (let i = 0; i <= NA; i++) {
      for (let j = 1; j <= NT; j++) {
        const p0 = P((j - 1) * (NA + 1) + i), p1 = P(j * (NA + 1) + i);
        if (p1.y < -0.99 * R) break; // (under the head it is the neck, not the face)
        const d0 = p0.length(), d1 = p1.length();
        if (d0 < RH && d1 >= RH) { line.push(p0.lerp(p1, (RH - d0) / (d1 - d0)).multiplyScalar(1.01)); break; }
      }
    }
    // (only the run across the face: it is cut where two neighbours are far apart, and the longest run kept)
    let best = [], run = [];
    for (const q of line) { if (run.length && q.distanceTo(run[run.length - 1]) > 0.3 * R) { if (run.length > best.length) best = run; run = []; } run.push(q); }
    if (run.length > best.length) best = run;
    best = best.slice(2, -2); // (its ends stop short of the corners, where they stood out as spikes)
    if (best.length > 3) g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(best, false, 'catmullrom', 0.1), best.length * 2, lineW * 0.42, 5), inkMat));
  }
  if (style === 'goatee') { // a tuft standing out of the front of the chin, pointed under the lip
    const geo = lathe(spline([[0, -0.2], [0.05, -0.18], [0.12, -0.08], [0.135, 0.02], [0.1, 0.1], [0.05, 0.15], [0, 0.16]], 18), R, 36);
    geo.scale(1, 1, 0.7);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, charMat({ map: tx, tone: 1 }));
    m.position.set(0, -R * 0.84, R * 0.62);
    m.castShadow = true;
    ink(m, lineW, 0);
    g.add(m);
  }
  return g;
}

// ---- costumes: the base drawing from wardrobe.js, then the finer marks, then soft shading ---------------------
function button(c, x, y, r, fill) {
  dot(c, x, y, r, fill);
  c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.32, r * 0.3, 0, TAU); c.fill();
  c.fillStyle = '#1a1216'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.3, y + r * 0.08, r * 0.14, 0, TAU); c.fill(); }
}
const stitch = (c, pts, col = 'rgba(255,255,255,0.5)', w = 3) => {
  c.save(); c.setLineDash([11, 9]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt';
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore();
};
const EXTRA = {
  dress(c, o) {
    if (o.cardigan !== false) return;
    const dress = o.color || '#5f7fb0', belt = o.belt || shadeHex(dress, 0.16);
    c.fillStyle = shadeHex(dress, 0.05); c.fillRect(MID - 26, 110, 52, 240);
    line(c, 4); c.beginPath(); c.moveTo(MID - 26, 110); c.lineTo(MID - 26, 348); c.moveTo(MID + 26, 110); c.lineTo(MID + 26, 348); c.stroke();
    for (const y of [190, 262, 320]) button(c, MID, y, 11, '#fbf7ee');
    c.fillStyle = belt; c.fillRect(0, 346, CW, 34);
    line(c, 5); c.beginPath(); c.moveTo(0, 346); c.lineTo(CW, 346); c.moveTo(0, 380); c.lineTo(CW, 380); c.stroke();
    for (const s of [-1, 1]) poly(c, [[MID, 363], [MID + s * 62, 334], [MID + s * 62, 394]], belt, 5); // the bow
    dot(c, MID, 363, 14, shadeHex(belt, 0.08));
  },
  // robe: below the sash the front edge runs straight down as a trimmed band (the slanting edge reads as a loose ribbon there)
  robe(c, o) {
    const cloth = o.color || '#7a4a8a', trim = o.trim || '#efe4cc';
    c.fillStyle = cloth; c.fillRect(0, 0, CW, 328); c.fillRect(0, 398, CW, CH - 398);
    c.fillStyle = shadeHex(cloth, -0.05);
    for (let x = 0; x < CW; x += 96) { c.fillRect(x, 0, 30, 328); c.fillRect(x, 398, 30, CH - 398); }
    // a centred neck with a trimmed edge, and the trim running on down the front (the slanting wrap-over edge runs
    // beside a beard's edge like a second outline)
    poly(c, [[MID - 64, 0], [MID + 64, 0], [MID + 20, 120], [MID - 20, 120]], o.shirt || trim, 5);
    poly(c, [[MID - 20, 120], [MID + 20, 120], [MID + 20, 330], [MID - 20, 330]], trim, 5);
    poly(c, [[MID - 20, 396], [MID + 20, 396], [MID + 20, CH + 8], [MID - 20, CH + 8]], trim, 5);
    const sash = o.sash || '#e0a832';
    c.fillStyle = sash; c.fillRect(0, 330, CW, 66);
    line(c, 5); c.beginPath(); c.moveTo(0, 330); c.lineTo(CW, 330); c.moveTo(0, 396); c.lineTo(CW, 396); c.stroke();
    poly(c, [[MID + 150, 392], [MID + 200, 392], [MID + 210, 470], [MID + 160, 462]], sash, 5); // its ends hang at the hip, clear of a beard
    poly(c, [[MID + 186, 392], [MID + 240, 392], [MID + 260, 458], [MID + 212, 468]], shadeHex(sash, -0.08), 5);
    stitch(c, [[0, 414], [CW, 414]], 'rgba(255,255,255,0.25)');
  },
  // lab coat: pens in the breast pocket, an edge-stitched front, two hip pockets
  labcoat(c, o) {
    const coat = o.coat || '#f1ede2';
    for (const [x, col] of [[168, '#2f5f9e'], [190, '#b5342c'], [212, '#2b2420']]) poly(c, [[MID + x, 168], [MID + x + 14, 168], [MID + x + 14, 222], [MID + x, 222]], col, 3);
    poly(c, [[MID + 150, 210], [MID + 258, 204], [MID + 258, 300], [MID + 150, 306]], shadeHex(coat, -0.03), 5);
    stitch(c, [[MID + 160, 226], [MID + 250, 221]], 'rgba(20,14,18,0.4)');
    for (const s of [-1, 1]) {
      poly(c, [[MID + s * 120, 372], [MID + s * 250, 366], [MID + s * 252, 452], [MID + s * 122, 456]], shadeHex(coat, -0.03), 5);
      stitch(c, [[MID + s * 130, 386], [MID + s * 242, 381]], 'rgba(20,14,18,0.4)');
    }
    stitch(c, [[MID - 16, 250], [MID - 16, CH]], 'rgba(20,14,18,0.3)');
    // the back: a centre seam, a half belt on two buttons, a vent
    line(c, 4); for (const x of [3, CW - 3]) { c.beginPath(); c.moveTo(x, 70); c.lineTo(x, CH); c.stroke(); }
    for (const x0 of [0, CW - 120]) { c.fillStyle = shadeHex(coat, -0.05); c.fillRect(x0, 300, 120, 44); line(c, 5); c.strokeRect(x0 - 6, 300, 132, 44); }
    button(c, 96, 322, 11, '#d9d2c2'); button(c, CW - 96, 322, 11, '#d9d2c2');
  },
  // the plain bean becomes a shirt: collar, button placket, chest pocket, side seams, hem
  plain(c, o) {
    const col = o.color || '#00ab98', lt = shadeHex(col, 0.07), dk = shadeHex(col, -0.09);
    c.fillStyle = lt; c.fillRect(MID - 32, 40, 64, CH);
    line(c, 4); c.beginPath(); c.moveTo(MID - 32, 90); c.lineTo(MID - 32, CH); c.moveTo(MID + 32, 90); c.lineTo(MID + 32, CH); c.stroke();
    for (const y of [150, 250, 350]) button(c, MID, y, 14, o.button || '#fbf7ee');
    poly(c, [[MID + 128, 176], [MID + 250, 170], [MID + 246, 272], [MID + 190, 292], [MID + 132, 278]], lt, 5);
    stitch(c, [[MID + 138, 192], [MID + 240, 187]], 'rgba(20,14,18,0.45)');
    line(c, 3); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(MID + s * 384, 50); c.lineTo(MID + s * 384, 452); c.stroke(); }
    c.fillStyle = dk; c.fillRect(0, 452, CW, 60); line(c, 5); c.beginPath(); c.moveTo(0, 452); c.lineTo(CW, 452); c.stroke();
    stitch(c, [[0, 470], [CW, 470]], 'rgba(255,255,255,0.35)');
    c.fillStyle = lt; c.fillRect(0, 0, CW, 34); line(c, 5); c.beginPath(); c.moveTo(0, 34); c.lineTo(CW, 34); c.stroke();
    for (const s of [-1, 1]) poly(c, [[MID, 6], [MID + s * 150, 0], [MID + s * 176, 62], [MID + s * 74, 118]], lt, 5);
  },
  suit(c, o) {
    const jacket = o.jacket || '#3d4a66', tie = o.tie || '#b5342c';
    c.save(); // tie stripes
    c.beginPath(); [[MID - 18, 66], [MID + 18, 66], [MID + 36, 240], [MID, 286], [MID - 36, 240]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
    c.strokeStyle = shadeHex(tie, 0.16); c.lineWidth = 9;
    for (let y = 60; y < 320; y += 34) { c.beginPath(); c.moveTo(MID - 50, y + 30); c.lineTo(MID + 50, y - 20); c.stroke(); }
    c.restore();
    for (const s of [-1, 1]) { // a stitched lapel edge, pocket flaps
      stitch(c, [[MID + s * 196, 138], [MID + s * 150, 162], [MID + s * 30, 288]], 'rgba(255,255,255,0.22)');
      poly(c, [[MID + s * 150, 392], [MID + s * 268, 384], [MID + s * 266, 420], [MID + s * 152, 428]], shadeHex(jacket, -0.04), 5); // pocket flaps
    }
    button(c, MID + 34, 348, 13, shadeHex(jacket, -0.14)); button(c, MID + 34, 424, 13, shadeHex(jacket, -0.14));
    line(c, 3); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(MID + s * 384, 40); c.lineTo(MID + s * 384, CH); c.stroke(); } // side seams
    // the back: the collar, a centre seam, a vent
    for (const x0 of [0, CW - 250]) { c.fillStyle = shadeHex(jacket, -0.05); c.fillRect(x0, 0, 250, 46); }
    line(c, 5); c.beginPath(); c.moveTo(0, 46); c.lineTo(250, 46); c.moveTo(CW - 250, 46); c.lineTo(CW, 46); c.stroke();
    line(c, 4); for (const x of [3, CW - 3]) { c.beginPath(); c.moveTo(x, 46); c.lineTo(x, CH); c.stroke(); }
    line(c, 4); c.beginPath(); c.moveTo(3, 380); c.lineTo(34, CH); c.moveTo(CW - 3, 380); c.lineTo(CW - 34, CH); c.stroke();
  },
  overalls(c, o) {
    if (o.kerchief !== false) { // a dotted kerchief
      const k = o.kerchief || '#f0b53a';
      c.fillStyle = shadeHex(k, 0.16);
      for (let x = 14; x < CW; x += 44) for (const y of [16, 44]) { c.beginPath(); c.arc(x + (y > 30 ? 22 : 0), y, 6, 0, TAU); c.fill(); }
      for (const [x, y] of [[MID - 38, 120], [MID - 30, 160], [MID + 40, 118], [MID + 36, 152]]) { c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); }
    }
    stitch(c, [[MID - 64, 250], [MID + 64, 250]], 'rgba(255,255,255,0.6)'); // bib pocket
    stitch(c, [[MID - 140, 190], [MID + 140, 190]], 'rgba(255,255,255,0.6)');
    for (const s of [-1, 1]) { button(c, MID + s * 128, 204, 15, BRASS); button(c, MID + s * 214, 340, 12, BRASS); }
    { // the back: the straps come over the shoulders, cross, and button to the waistband
      const denim = o.denim || '#3f6fb0';
      for (const s of [-1, 1]) {
        poly(c, [[MID + s * 470, 0], [MID + s * 530, 0], [MID + s * 760, 322], [MID + s * 700, 322]], denim, 5);
        poly(c, [[MID - s * 470 + s * CW, 0], [MID - s * 530 + s * CW, 0], [MID - s * 760 + s * CW, 322], [MID - s * 700 + s * CW, 322]], denim, 5);
        button(c, MID + s * 716, 336, 12, BRASS);
      }
    }
    line(c, 5); c.beginPath(); c.moveTo(MID - 300, 420); c.lineTo(MID - 300, CH); c.stroke(); // a rule pocket on the leg
    stitch(c, [[0, 334], [MID - 210, 334]], 'rgba(255,255,255,0.5)'); stitch(c, [[MID + 210, 334], [CW, 334]], 'rgba(255,255,255,0.5)');
  },
  uniform(c, o) {
    const cloth = o.cloth || '#6b7243';
    for (const s of [-1, 1]) { // collar tabs, pocket buttons and pleats
      poly(c, [[MID + s * 104, 12], [MID + s * 170, 12], [MID + s * 150, 62], [MID + s * 112, 70]], o.tabs || '#b5342c', 4);
      button(c, MID + s * 190, 240, 10, BRASS);
      line(c, 3); c.beginPath(); c.moveTo(MID + s * 190, 256); c.lineTo(MID + s * 190, 318); c.stroke(); // pocket pleat
    }
    for (const y of [210, 290]) button(c, MID, y, 16, BRASS);
    if (o.ribbons !== false) { // a medal hanging under the ribbon bar
      poly(c, [[MID + 176, 192], [MID + 210, 192], [MID + 202, 228], [MID + 184, 228]], '#2f5f9e', 3);
      c.fillStyle = BRASS; c.beginPath();
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, r = i % 2 ? 9 : 21; c.lineTo(MID + 193 + Math.cos(a) * r, 246 + Math.sin(a) * r); }
      c.closePath(); c.fill(); line(c, 3); c.stroke();
    }
  },
};
// soft shading on every costume: a little darker under the head and toward the hem
function finish(c) {
  c.save();
  c.globalCompositeOperation = 'multiply';
  const gr = c.createLinearGradient(0, 0, 0, CH);
  gr.addColorStop(0, '#dcd6de'); gr.addColorStop(0.12, '#ffffff'); gr.addColorStop(0.62, '#ffffff'); gr.addColorStop(1, '#d8d2dc');
  c.fillStyle = gr; c.fillRect(0, 0, CW, CH);
  c.restore();
}
const costumeCache = new Map();
export function costumeTex(kind = 'plain', o = {}) {
  const k = kind + JSON.stringify(o);
  if (!costumeCache.has(k)) costumeCache.set(k, canvasTex(CW, CH, (out) => {
    const off = document.createElement('canvas');
    off.width = CW; off.height = CH;
    const c = off.getContext('2d');
    (PAINT[kind] || PAINT.plain)(c, o);
    if (EXTRA[kind] || !PAINT[kind]) (EXTRA[kind] || EXTRA.plain)(c, o);
    finish(c);
    // The lowest tenth of the canvas wraps under the bean, where a drawing pinches into slashes and hooks: fit the
    // drawing into the part that shows, and carry its last row straight down underneath.
    const H = Math.round(CH * 0.9), Y = CH - 14; // (a row clear of any line drawn along the canvas's bottom edge)
    out.drawImage(off, 0, 0, CW, CH, 0, 0, CW, H);
    // ...each column taking the commonest colour near it in that row, so a print's dots and thin lines do not turn into streaks
    const row = c.getImageData(0, Y, CW, 1), px = row.data, q = new Int32Array(CW), W = 30;
    for (let x = 0; x < CW; x++) q[x] = ((px[x * 4] >> 3) << 10) | ((px[x * 4 + 1] >> 3) << 5) | (px[x * 4 + 2] >> 3);
    const res = new Uint8ClampedArray(CW * 4);
    for (let x = 0; x < CW; x++) {
      const n = new Map();
      let best = x, top = 0;
      for (let u = Math.max(0, x - W); u <= Math.min(CW - 1, x + W); u++) { const v = (n.get(q[u]) || 0) + 1; n.set(q[u], v); if (v > top) { top = v; best = u; } }
      res.set(px.subarray(best * 4, best * 4 + 4), x * 4);
    }
    const strip = document.createElement('canvas');
    strip.width = CW; strip.height = 1;
    strip.getContext('2d').putImageData(new ImageData(res, CW, 1), 0, 0);
    out.drawImage(strip, 0, 0, CW, 1, 0, H, CW, CH - H);
  }));
  return costumeCache.get(k);
}

// The sleeves that go with a costume: { color, cuff, short }. A stickman wears them unless made with `sleeves: false`.
// A sleeve's cloth when the costume has a print: the same check or flowers, tiled round and along the tube.
const sleevePrint = (kind, o) => {
  if (kind === 'worker' && o.check !== false) {
    const shirt = o.shirt || '#7c9a3c', check = o.check || shadeHex(shirt, -0.06);
    return tex('sleeve-w' + shirt + check, () => canvasTex(384, 384, (c) => { // 4 tiles round, 3 along
      c.fillStyle = shirt; c.fillRect(0, 0, 384, 384);
      c.fillStyle = check; c.globalAlpha = 0.5;
      for (let x = 0; x < 384; x += 96) c.fillRect(x, 0, 34, 384);
      for (let y = 0; y < 384; y += 128) c.fillRect(0, y, 384, 44);
      c.globalAlpha = 1;
    }));
  }
  if (kind === 'dress' && o.cardigan === false) {
    const dress = o.color || '#5f7fb0', print = o.print || '#f3e6c8';
    return tex('sleeve-d' + dress + print, () => canvasTex(512, 512, (c) => { // 4 flowers round, 6 rows along, every other row offset
      c.fillStyle = dress; c.fillRect(0, 0, 512, 512);
      for (let row = 0; row < 6; row++) for (let col = 0; col < 4; col++) {
        const x = (col + (row % 2 ? 0.5 : 0)) * 128 + 32, y = row * 85.3 + 42;
        for (const dx of [0, -512]) { // (the row that runs off one edge comes back in at the other: the tube's seam)
          c.fillStyle = print;
          for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + dx + Math.cos(k * 1.571) * 13, y + Math.sin(k * 1.571) * 9, 12, 8, 0, 0, TAU); c.fill(); }
          c.fillStyle = shadeHex(dress, -0.12); c.beginPath(); c.ellipse(x + dx, y, 7, 5, 0, 0, TAU); c.fill();
        }
      }
    }));
  }
  return null;
};
export function sleevesFor(kind, o = {}) {
  const S = {
    suit: { color: o.jacket || '#3d4a66', cuff: o.shirt || '#f4efe2' },
    uniform: { color: o.cloth || '#6b7243', cuff: BRASS },
    overalls: { color: o.shirt || '#efe6cf', cuff: shadeHex(o.shirt || '#efe6cf', -0.1) },
    worker: { color: o.shirt || '#7c9a3c', short: true },
    waistcoat: { color: o.shirt || '#f4efe2', cuff: '#ffffff' },
    labcoat: { color: o.coat || '#f1ede2', cuff: shadeHex(o.coat || '#f1ede2', -0.08) },
    dress: ((c) => ({ color: c, cuff: shadeHex(c, 0.1) }))(o.cardigan === false ? o.color || '#5f7fb0' : o.cardigan || '#b0485a'),
    flight: { color: o.leather || '#6b4226', cuff: o.fur || '#e9dcc0' },
    robe: { color: o.color || '#7a4a8a', cuff: o.trim || '#efe4cc' },
    mail: { color: o.mail || '#9aa0a8', cuff: shadeHex(o.mail || '#9aa0a8', -0.12) }, // (mail sleeves, under the surcoat)
    plain: { color: o.color || '#00ab98', short: true },
  }[kind];
  const r = S || { color: o.color || '#888888' };
  const map = sleevePrint(kind, o);
  return map ? { ...r, map } : r;
}
