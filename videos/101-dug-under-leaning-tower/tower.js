// The hero prop: the Leaning Tower of Pisa, built at its real size (about 56 m tall, 15.5 m across the base).
// Eight storeys: a ground storey with a blind arcade of 15 half-columns, six open galleries of 30 columns with arches,
// cornices and a walkway, and the smaller belfry on top. White marble with grey-green banding, the stone's veins in a
// canvas texture, bronze bells in the belfry.
//
//   const tower = makeTower();  tower.g sits on its base at y = 0 (the pivot is the centre of the base)
//   tower.setLean(deg)          leans it toward +x (south in this video), turning about the south edge of the base
//   tower.H                     its height
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { paint, matte, mapped, metal, canvasTex } from '@kit/toy/mat.js';
import { M, G, lathe, cyl } from '@kit/toy/parts.js';

const TAU = Math.PI * 2;

// Pale marble with soft grey veins and the faint horizontal courses of the blocks.
function marbleTex(seed = 1, courses = 10, w = 1024, h = 512, base = '#f1ebdf') {
  let s = seed * 9301 + 49297;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return canvasTex(w, h, (c) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      c.strokeStyle = `rgba(150,140,140,${0.05 + r() * 0.08})`;
      c.lineWidth = 1 + r() * 2;
      c.beginPath();
      let x = r() * w, y = r() * h;
      c.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 120; y += (r() - 0.3) * 50; c.lineTo(x, y); }
      c.stroke();
    }
    c.strokeStyle = 'rgba(120,110,105,0.18)';
    c.lineWidth = 2;
    for (let k = 1; k < courses; k++) { c.beginPath(); c.moveTo(0, (k * h) / courses); c.lineTo(w, (k * h) / courses); c.stroke(); }
    for (let k = 0; k < courses; k++) for (let j = 0; j < 8; j++) {
      const x = ((j + (k % 2) * 0.5) * w) / 8;
      c.beginPath(); c.moveTo(x, (k * h) / courses); c.lineTo(x, ((k + 1) * h) / courses); c.stroke();
    }
  }, { repeat: [1, 1] });
}

// The inner wall of a gallery: arched doors and windows in shadow, on marble.
function innerWallTex(n = 15) {
  return canvasTex(2048, 512, (c, w, h) => {
    c.fillStyle = '#e6ded0';
    c.fillRect(0, 0, w, h);
    const cw = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * cw + cw * 0.28, ww = cw * 0.44, top = h * 0.3;
      c.fillStyle = i % 5 === 0 ? '#3b3240' : '#8c8290';
      c.beginPath();
      c.moveTo(x, h * 0.92);
      c.lineTo(x, top + ww / 2);
      c.arc(x + ww / 2, top + ww / 2, ww / 2, Math.PI, 0);
      c.lineTo(x + ww, h * 0.92);
      c.closePath();
      c.fill();
    }
    c.fillStyle = 'rgba(90,110,100,0.25)'; // a grey-green band of stone at the top
    c.fillRect(0, 0, w, h * 0.08);
  });
}

// The belfry's arched openings, dark inside.
function belfryTex(n = 12) {
  return canvasTex(2048, 512, (c, w, h) => {
    c.fillStyle = '#efe8dc';
    c.fillRect(0, 0, w, h);
    const cw = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * cw + cw * 0.22, ww = cw * 0.56, top = h * 0.16;
      c.fillStyle = '#2a2230';
      c.beginPath();
      c.moveTo(x, h * 0.88);
      c.lineTo(x, top + ww / 2);
      c.arc(x + ww / 2, top + ww / 2, ww / 2, Math.PI, 0);
      c.lineTo(x + ww, h * 0.88);
      c.closePath();
      c.fill();
      c.strokeStyle = '#b9ad9c';
      c.lineWidth = 8;
      c.stroke();
    }
  });
}

// n copies of geo round a circle of radius r at height y, each turned to face out, merged into one geometry
function ring(geo, n, r, y, phase = 0, faceOut = true) {
  const parts = [];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) {
    const a = phase + (i / n) * TAU;
    e.set(0, faceOut ? -a + Math.PI / 2 : 0, 0);
    q.setFromEuler(e);
    m.compose(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), q, new THREE.Vector3(1, 1, 1));
    parts.push(geo.clone().applyMatrix4(m));
  }
  return mergeGeometries(parts);
}

export function makeTower() {
  const pivot = new THREE.Group(); // turns about the south edge of the base
  const g = new THREE.Group();
  pivot.add(g);

  // warm white marble: a little gloss, but not so much sky in it that it turns blue
  const white = paint('#fbf2e2', { roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.25, envMapIntensity: 0.38 });
  const stone = mapped(marbleTex(3, 12), 0.62, { color: '#fff4e4', envMapIntensity: 0.35 });
  stone.map.wrapS = THREE.RepeatWrapping; stone.map.repeat.set(4, 1);
  const shade = matte('#cfc6b8', 0.7);
  const band = matte('#9fae9f', 0.6); // the grey-green marble bands
  const inner = mapped(innerWallTex(15), 0.75, { color: '#fff2e0', envMapIntensity: 0.35 });
  inner.map.wrapS = THREE.RepeatWrapping; inner.map.repeat.set(2, 1);
  const bell = metal('#b07a3c', 0.32);

  const R = 7.55; // outer wall radius of the ground storey
  let y = 0;

  // plinth: three steps
  g.add(M(lathe([[0, 0], [8.6, 0], [8.6, 0.28], [8.3, 0.28], [8.3, 0.56], [8.0, 0.56], [8.0, 0.84], [0, 0.84]], 64), white));
  y = 0.84;

  // ground storey: a solid wall with 15 half-columns and blind arches
  const H1 = 10.6;
  g.add(M(cyl(R, H1, 64), stone, { at: [0, y + H1 / 2, 0] }));
  const col1 = new THREE.CylinderGeometry(0.3, 0.32, H1 - 2.2, 14);
  g.add(M(ring(col1, 15, R + 0.12, y + (H1 - 2.2) / 2 + 0.3), white));
  const cap1 = new THREE.BoxGeometry(0.85, 0.32, 0.6);
  g.add(M(ring(cap1, 15, R + 0.14, y + H1 - 1.75), white));
  const arch1 = new THREE.TorusGeometry((TAU * R) / 15 / 2 - 0.1, 0.13, 8, 20, Math.PI);
  g.add(M(ring(arch1, 15, R + 0.06, y + H1 - 1.6, Math.PI / 15), white));
  // the dark diamond lozenges in the arches
  const loz = new THREE.BoxGeometry(0.55, 0.55, 0.08).rotateZ(Math.PI / 4);
  g.add(M(ring(loz, 15, R + 0.03, y + H1 - 0.9, Math.PI / 15), band));
  y += H1;

  // six open galleries
  const HG = 6.55, RC = 7.35, RI = 6.15, NC = 30;
  const colG = new THREE.CylinderGeometry(0.15, 0.17, HG - 2.0, 10);
  const capG = new THREE.BoxGeometry(0.46, 0.22, 0.46);
  const baseG = new THREE.BoxGeometry(0.42, 0.18, 0.42);
  const archG = new THREE.TorusGeometry((TAU * RC) / NC / 2 - 0.05, 0.1, 6, 14, Math.PI);
  for (let k = 0; k < 6; k++) {
    // cornice and walkway floor
    g.add(M(cyl(R + 0.4, 0.42, 64), white, { at: [0, y + 0.21, 0] }));
    g.add(M(cyl(R + 0.3, 0.14, 64), band, { at: [0, y + 0.49, 0] }));
    // inner wall with its doors
    g.add(M(cyl(RI, HG, 48), inner, { at: [0, y + HG / 2, 0] }));
    // colonnade
    const y0 = y + 0.56;
    g.add(M(ring(baseG, NC, RC, y0 + 0.09), white));
    g.add(M(ring(colG, NC, RC, y0 + 0.18 + (HG - 2.0) / 2, 0), white));
    g.add(M(ring(capG, NC, RC, y0 + 0.18 + (HG - 2.0) + 0.11), white));
    g.add(M(ring(archG, NC, RC + 0.02, y0 + 0.18 + (HG - 2.0) + 0.22, Math.PI / NC), white));
    // the frieze over the arches: an open ring of wall
    const fr = new THREE.CylinderGeometry(RC + 0.25, RC + 0.25, 0.95, 64, 1, true);
    g.add(M(fr, stone, { at: [0, y + HG - 0.48, 0] }));
    y += HG;
  }
  g.add(M(cyl(R + 0.45, 0.45, 64), white, { at: [0, y + 0.22, 0] }));
  y += 0.45;

  // the belfry: a smaller drum with arched openings, its own cornice and parapet; bells inside
  const RB = 4.75, HB = 5.6;
  const bmat = mapped(belfryTex(12), 0.6, { color: '#fff4e4', envMapIntensity: 0.35 });
  g.add(M(cyl(RB, HB, 48), bmat, { at: [0, y + HB / 2, 0] }));
  const colB = new THREE.CylinderGeometry(0.16, 0.18, HB - 1.2, 10);
  g.add(M(ring(colB, 12, RB + 0.12, y + HB / 2 - 0.2, Math.PI / 12), white));
  g.add(M(cyl(RB + 0.35, 0.4, 48), white, { at: [0, y + HB + 0.2, 0] }));
  g.add(M(lathe([[0, 0], [RB + 0.1, 0], [RB + 0.1, 0.9], [RB - 0.15, 0.9], [RB - 0.15, 0.2], [0, 0.2]], 48), white, { at: [0, y + HB + 0.4, 0] }));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.3;
    const b = M(lathe([[0, 0], [0.62, 0], [0.55, 0.15], [0.42, 0.6], [0.34, 1.05], [0.12, 1.2], [0, 1.2]], 20), bell, { at: [Math.cos(a) * 3.6, y + HB - 2.4, Math.sin(a) * 3.6] });
    g.add(b);
  }
  y += HB + 1.3;

  pivot.userData.hero = true;
  const H = y;
  // pivot at the south (+x) edge of the base, so the tower turns about the edge it sinks on
  const EDGE = 8.6;
  g.position.x = -EDGE;
  pivot.position.x = EDGE;
  const root = G(pivot);
  return {
    g: root, H, radius: 8.6,
    setLean(deg) { pivot.rotation.z = (-deg * Math.PI) / 180; },
    // a point on the tower's axis at height h (in the tower's own frame), for aiming cameras and labels
    axisAt(h, out = new THREE.Vector3()) { out.set(0, h, 0); return g.localToWorld(out); },
  };
}
