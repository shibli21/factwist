// 011, the cutaway diagram (x = 400): pond, wall and cut-open dome in section; the sun (south) is on the left.
import * as THREE from 'three';
import { INK, rng, toon, toonMap, flat, mudTex, Batch } from '@kit/kit.js';
import {
  DX, TAU, TM, at, blinkAt, clamp01, lerp, people, plaque, pop, show, smooth, turban, placeKit,
} from './common.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';

const { W } = timing;

export function buildDiagram() {
  const { g: DG, actor, anims, late, update } = placeKit('diagram');
  const { slSets } = people();
  const skyMat = new THREE.MeshBasicMaterial({ color: '#14213f', fog: false });
  const dWaterMat = new THREE.MeshBasicMaterial({ color: '#2f9fe0' });
  const dStars = new THREE.Group(), dSun = new THREE.Group(), beams = [], arrows = [];
  const DCX = -7, R_OUT = 3.4, TH0 = 1.5, TH1 = 0.38, DH = 7, DN = 10; // the cut dome
  const dOut = (k) => 0.5 + (R_OUT - 0.5) * Math.pow(1 - k / DN, 0.85);
  const dIn = (k) => Math.max(0, dOut(k) - lerp(TH0, TH1, k / (DN - 1)));
  let shadowTri = null;
  {
    const B = new Batch();
    const earth = toonMap(mudTex('#b08556', 51, [2, 1])), sand = toon('#e6cc92');
    B.box(toon('#1b3350'), 70, 0.2, 40, DX, -3.4, 4, { noEdge: true });
    const slab = (x0, x1, y0, y1) => {
      B.box(earth, x1 - x0, y1 - y0 - (y1 === 0 ? 0.14 : 0), 3, DX + (x0 + x1) / 2, (y0 + y1 - (y1 === 0 ? 0.14 : 0)) / 2, -1.5, { hull: 0.02 });
      if (y1 === 0) B.box(sand, x1 - x0, 0.14, 3, DX + (x0 + x1) / 2, -0.07, -1.5, { hull: 0.02 });
    };
    slab(-14, DCX - 1.9, -3.2, 0); slab(DCX - 1.9, DCX + 1.9, -3.2, -2.4); slab(DCX + 1.9, 1.3, -3.2, 0); slab(1.3, 3.3, -3.2, -0.5); slab(3.3, 10, -3.2, 0);
    // the shading wall in section
    B.box(toonMap(mudTex('#cda970', 52, [1, 3])), 0.9, 4, 3, DX + 0.45, 2, -1.5, { hull: 0.03 });
    // cut-open stepped dome: inner shell (back half), the cut faces of the wall, the pit trench, ice
    const inner = toonMap(mudTex('#8f6e4c', 53, [3, 1]), { side: THREE.DoubleSide }), cut = toonMap(mudTex('#dcb47c', 54, [1, 1])), h = DH / DN;
    for (let k = 0; k < DN; k++) {
      const ri = Math.max(0.08, dIn(k));
      B.add(new THREE.CylinderGeometry(Math.max(0.05, dIn(k + 1 > DN - 1 ? DN - 1 : k + 1)), ri, h, 20, 1, true, Math.PI / 2, Math.PI), inner, TM(DX + DCX, (k + 0.5) * h, 0));
      for (const s of [-1, 1]) {
        const x0 = dIn(k), x1 = dOut(k);
        B.box(cut, x1 - x0, h, 0.16, DX + DCX + s * (x0 + x1) / 2, (k + 0.5) * h, -0.08, { hull: 0.02 });
      }
    }
    B.box(cut, 1.0, 0.3, 0.16, DX + DCX, DH + 0.15, -0.08, { hull: 0.02 });
    B.add(new THREE.CylinderGeometry(1.9, 1.9, 2.4, 20, 1, true, Math.PI / 2, Math.PI), toonMap(mudTex('#8a6642', 55, [3, 1]), { side: THREE.DoubleSide }), TM(DX + DCX, -1.2, 0));
    const r = rng(15);
    for (let row = 0; row < 5; row++) for (let col = 0; col < 6 - (row > 3 ? 2 : 0); col++) {
      B.box((row + col) % 2 ? '#d5efff' : '#eefaff', 0.56, 0.38, 0.5, DX + DCX - 1.5 + col * 0.6 + (row > 3 ? 0.6 : 0) + (r() - 0.5) * 0.04, -2.4 + 0.19 + row * 0.39, -0.4 - (row % 2) * 0.06, { hull: 0.012 });
    }
    // 6 FT bracket across the wall base (right-hand cut face)
    const gold = flat('#f5be32'), bx0 = DCX + R_OUT - TH0, bx1 = DCX + R_OUT;
    B.box(gold, bx1 - bx0, 0.05, 0.03, DX + (bx0 + bx1) / 2, 0.3, 0.12, { noEdge: true });
    for (const x of [bx0, bx1]) B.box(gold, 0.05, 0.34, 0.03, DX + x, 0.3, 0.12, { noEdge: true });
    DG.add(B.build({ cast: false }));
    // pond water
    const wm = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.42, 3.02), dWaterMat);
    wm.position.set(DX + 2.3, -0.29, -1.5);
    DG.add(wm);
    // the sky behind: night with stars, then day
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(70, 34), skyMat);
    sky.position.set(DX - 2, 10, -4.2);
    DG.add(sky);
    const sb = new Batch(), sm = new THREE.MeshBasicMaterial({ color: '#f4f8ff', fog: false }), rs = rng(21);
    for (let i = 0; i < 110; i++) sb.add(new THREE.CircleGeometry(0.03 + rs() * rs() * 0.09, 6), sm, TM(DX - 13 + rs() * 24, 0.6 + rs() * 12, -4.1));
    dStars.add(sb.build({ cast: false, receive: false }));
    DG.add(dStars);
    // the sun and its beams
    const sunCore = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), flat('#ffd23a')), sunInk = new THREE.Mesh(new THREE.CircleGeometry(0.69, 24), flat(INK));
    sunCore.position.z = 0.01;
    dSun.add(sunInk, sunCore);
    for (let i = 0; i < 10; i++) { const ray = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.02), flat('#ffd23a')); const a = (i / 10) * TAU; ray.position.set(Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0); ray.rotation.z = a; dSun.add(ray); }
    DG.add(dSun);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1, 0.07, 0.03).translate(0.5, 0, 0), flat('#ffe07a')); DG.add(b); beams.push(b); }
    shadowTri = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#14244a', transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }));
    shadowTri.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    shadowTri.frustumCulled = false;
    DG.add(shadowTri);
    // heat arrows: wavy, rising out of the water
    for (let a = 0; a < 4; a++) {
      const segs = [];
      for (let k = 0; k < 11; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.04), flat('#ff8a2a')); DG.add(m); segs.push(m); }
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 3), flat('#ff8a2a'));
      DG.add(head);
      arrows.push({ segs, head, x: 1.55 + a * 0.5 });
    }
  }
  const tagHeat = plaque(DG, ['HEAT OUT'], 1.9, 0.6, DX + 4.15, 2.2, 0.2, { bg: '#ff8a2a' });
  const tagCold = plaque(DG, ['COLD SKY'], 3.0, 0.8, DX + 2.5, 5.6, 0.2, { bg: '#1f3d6b', fg: '#eaf6ff' });
  const tag6 = plaque(DG, ['6 FT'], 1.0, 0.5, DX + DCX + R_OUT - TH0 / 2, 0.95, 0.16);
  const cNight = new THREE.Color('#14213f'), cDay = new THREE.Color('#8fd2f4'), cBlue = new THREE.Color('#2f9fe0'), cIce = new THREE.Color('#f2fbff');
  anims.push((t) => {
    const day = smooth((t - 53.35) / 0.6);
    skyMat.color.copy(cNight).lerp(cDay, day);
    dStars.visible = day < 0.5;
    dStars.scale.y = 1;
    dWaterMat.color.copy(cBlue).lerp(cIce, smooth((t - W.escapes - 0.2) / 1.5));
    // heat arrows
    const grow = clamp01((t - W.heat) / 1.3), fade = 1 - day;
    for (const [ai, A] of arrows.entries()) {
      const n = Math.floor(grow * 11 + 0.001) * (fade > 0.5 ? 1 : 0), xa = (k) => A.x + 0.13 * Math.sin(k * 1.15 + ai * 1.7 - t * 5);
      A.segs.forEach((m, k) => {
        m.visible = k < n;
        m.position.set(DX + xa(k), 0.22 + k * 0.4, 0.1);
        m.rotation.z = -Math.atan2(xa(k + 0.5) - xa(k - 0.5), 0.4);
      });
      A.head.visible = n > 0;
      A.head.position.set(DX + xa(n), 0.2 + n * 0.4, 0.1);
    }
    show(tagHeat, t, W.escapes, 0.28); if (day > 0.5) tagHeat.visible = false;
    show(tagCold, t, W.coldSky, 0.28); if (day > 0.5) tagCold.visible = false;
    // day: the sun climbs on the south side; its beams stop on the wall; the pond stays in the shadow
    const u = smooth((t - W.wallSun + 0.1) / 1.9), a = lerp(0.35, 1.2, u);
    const sx = 0.45 - 3.6 * Math.cos(a), sy = 1.6 + 3.6 * Math.sin(a);
    dSun.visible = day > 0.5;
    dSun.position.set(DX + sx, sy, -0.5);
    dSun.rotation.z = t * 0.6;
    dSun.scale.setScalar(pop((t - 53.9) / 0.35));
    beams.forEach((b, i) => {
      const ty = [3.7, 2.6, 1.5][i], dx = 0 - sx, dy = ty - sy, len = Math.hypot(dx, dy);
      b.visible = day > 0.5 && t > 54.2;
      b.position.set(DX + sx + (dx / len) * 1.25, sy + (dy / len) * 1.25, 0.1);
      b.rotation.z = Math.atan2(dy, dx);
      b.scale.x = Math.max(0.01, (len - 1.3) * clamp01((t - 54.2) / 0.4));
    });
    const el = Math.max(0.3, Math.atan2(sy - 4, 0.45 - sx)), L = Math.min(9, 4 / Math.tan(el));
    const P = shadowTri.geometry.attributes.position;
    P.setXYZ(0, DX + 0.9, 4, 0.06); P.setXYZ(1, DX + 0.9, 0, 0.06); P.setXYZ(2, DX + 0.9 + L, 0, 0.06);
    P.needsUpdate = true;
    shadowTri.visible = day > 0.5;
    show(tag6, t, W.six, 0.28);
  });
  const dman = actor(DG, slSets[0], (t, c) => {
    c.g.position.set(DX + DCX + R_OUT + 0.5, 0, -0.3);
    const wave = smooth((t - W.six) / 0.3);
    c.pose({ hip: 0.008 * Math.sin(t * 2.3), head: 0.08, armL: { x: -0.4, y: lerp(0.9, 1.5 + 0.05 * Math.sin(t * 9), wave), bend: -1 }, armR: { hang: 0.12 }, mouth: wave > 0.5 ? 'grin' : 'smile', blink: blinkAt(t) });
    return 0;
  });
  turban(dman, '#e9e2d0', '#3f8f6a');

  const shots = [
    {
      name: 'diagram (shots 10-11): pond at night, heat rises to COLD SKY; day, the sun stops on the wall; slide to the cut dome and in to the 6 FT wall base',
      from: 45.81, to: 62.13,
      T: [45.81, 47.40, 49.60, 51.40, 53.20, 54.20, 56.40, 58.00, 59.60, 60.90, 62.13],
      pos: at(DX, [[2.6, 1.4, 4.2], [2.5, 1.9, 5.0], [2.5, 2.4, 5.6], [2.5, 2.9, 6.0], [2.4, 3.0, 6.2], [0.2, 3.3, 8.2], [-1.5, 3.2, 8.8], [-6.5, 2.8, 8.8], [-5.2, 1.6, 6.0], [-3.9, 1.0, 3.9], [-3.8, 0.95, 3.6]]),
      look: at(DX, [[2.3, 0.6, 0], [2.4, 1.3, 0], [2.5, 2.4, 0], [2.5, 3.0, 0], [2.4, 3.1, 0], [0.0, 3.3, 0], [-2.0, 3.2, 0], [-6.6, 2.6, 0], [-5.0, 1.4, 0], [-4.0, 0.95, 0], [-3.95, 0.9, 0]]),
      focus: [4.2, 5.2, 5.8, 6.4, 6.6, 8.4, 8.8, 8.8, 6.0, 3.9, 3.6], K: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 16, fogD: [60, 160],
    },
  ];
  return { g: DG, update, shots };
}
