// 002, the operators' room at x = OX: the switchboards, the operator and her coffee cup. Built in world coordinates (origin [0, 0, 0] in scene.js), as before.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, brickTex, woodTex, mudTex, plasterTex, signTex,
  Batch, boxMesh, cylMesh, building, lampPost, barrel, crate, cribStack, hullMat,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import {
  PHI, L, BX, OX, P_HOOK, P_WHY, P_DOOR, TAU, DEG, clamp01, smooth, lerp, frac, hash, BW, BD, BASE, LIFT, STONE, IRON, TIMBER, JX, RW, A0, RAMP_LEN, RAMP_A, story, noCast, circleMat, _up, rod, signBoard, makeHose, idle, room,
} from './layout.js';

const { W, CUT: SH } = timing;
const h = (x, y, z) => L(P_HOOK, x, y, z), w = (x, y, z) => L(P_WHY, x, y, z), d = (x, y, z) => L(P_DOOR, x, y, z);
const SITE = { shadow: 30, fogD: [40, 190] }, ROOM = { shadow: 12, fogD: [40, 190] };

export function buildOperators() {
  const g = new THREE.Group();
  const B = new Batch();
  const wall = noCast(toonMap(plasterTex('#c3ccb6', 8, '#b9c3ab')));
  const floorM = toonMap(tex(256, 256, (c, w, h) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#c9bb9c' : '#b3a586'; c.fillRect(i * 64, j * 64, 64, 64); }
    wear(c, w, h, rng(4), { stains: 5, chips: 6, scratches: 8 });
  }, [7, 6]));
  const WX = OX - 2.3; // inner face of the left wall
  room(B, OX + 4.85, -0.5, 14.3, 9, 5, wall, floorM);
  // back wall with two real window openings
  const ZB = -5.15;
  B.box(wall, 14.3, 1.0, 0.3, OX + 4.85, 0.5, ZB);
  B.box(wall, 14.3, 1.7, 0.3, OX + 4.85, 4.15, ZB);
  for (const [x0, x1] of [[WX, OX - 1.6], [OX + 0.6, OX + 1.5], [OX + 3.7, OX + 12]]) B.box(wall, x1 - x0, 2.3, 0.3, (x0 + x1) / 2, 2.15, ZB);
  for (const xc of [OX - 0.5, OX + 2.6]) {
    B.box('#6a4530', 2.3, 0.1, 0.4, xc, 1.02, ZB + 0.04);
    B.box('#6a4530', 2.3, 0.1, 0.34, xc, 3.28, ZB);
    for (const dx of [-1.1, 0, 1.1]) B.box('#6a4530', 0.09, 2.3, 0.34, xc + dx, 2.15, ZB);
    B.box('#6a4530', 2.2, 0.07, 0.3, xc, 2.3, ZB, { noEdge: true });
  }
  // switchboards along the left wall
  const boardTex = tex(256, 256, (c, w, h) => {
    const r = rng(19);
    c.fillStyle = '#4a3326'; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 7; j++) {
      c.fillStyle = '#e6d6b4'; c.fillRect(14, 14 + j * 34, w - 28, 6);
      for (let i = 0; i < 12; i++) {
        c.fillStyle = '#c9a25a'; c.beginPath(); c.arc(24 + i * 19, 34 + j * 34, 6, 0, TAU); c.fill();
        c.fillStyle = r() < 0.3 ? '#b5372c' : '#1e1516'; c.beginPath(); c.arc(24 + i * 19, 34 + j * 34, 3.4, 0, TAU); c.fill();
      }
    }
  });
  const UZ = [0, -1.3, -2.6, -3.9];
  const cab = toonMap(woodTex('#6a4530', 9, 2));
  const lampOn = flat('#ffcf5a'), lampOff = flat('#4a3a30');
  const lamps = [];
  const cordC = ['#b5372c', '#2f7d74', '#2b2a30', '#c9a25a'];
  UZ.forEach((z, u) => {
    B.box(cab, 0.38, 2.2, 1.24, WX + 0.19, 1.1, z, { hull: 0.025 });
    B.plane(toonMap(boardTex), 1.1, 1.05, WX + 0.385, 1.45, z, { ry: Math.PI / 2 });
    B.box(cab, 0.6, 0.07, 1.24, WX + 0.66, 0.82, z, { hull: 0.02 });
    B.box(cab, 0.08, 0.8, 1.24, WX + 0.42, 0.4, z);
    for (let k = 0; k < 4; k++) {
      const cz = z - 0.42 + k * 0.28;
      rod(B, toon(cordC[(k + u) % 4]), 0.012, [WX + 0.6, 0.86, cz], [WX + 0.39, 1.15 + hash(u * 7 + k) * 0.7, cz + (hash(u * 3 + k) - 0.5) * 0.3], 0.006);
      B.cyl('#c9a25a', 0.02, 0.02, 0.05, WX + 0.6, 0.88, cz, { seg: 8 });
    }
    for (let k = 0; k < 6; k++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 0.07), lampOn);
      m.position.set(WX + 0.395, 2.06, z - 0.42 + k * 0.168);
      g.add(m);
      lamps.push({ m, id: u * 6 + k });
    }
    B.box(flat(INK), 0.02, 0.13, 1.1, WX + 0.385, 2.06, z, { noEdge: true });
    // stool
    B.cyl('#8c5a3c', 0.19, 0.17, 0.06, OX - 1.15, 0.57, z, { hull: 0.015 });
    B.cyl(IRON, 0.035, 0.05, 0.54, OX - 1.15, 0.27, z, { hull: 0.012, seg: 8 });
    B.cyl(IRON, 0.2, 0.22, 0.03, OX - 1.15, 0.015, z, { seg: 12 });
  });
  // the coffee cup on the hero's shelf
  const CX = OX - 1.52, CZ = 0.26, CY = 0.855;
  B.cyl('#f3ead6', 0.12, 0.09, 0.016, CX, CY + 0.008, CZ, { hull: 0.008, seg: 20 });
  B.cyl('#f3ead6', 0.07, 0.058, 0.12, CX, CY + 0.076, CZ, { hull: 0.01, seg: 20 });
  B.cyl('#b5372c', 0.0715, 0.069, 0.022, CX, CY + 0.1, CZ, { noEdge: true, seg: 20 });
  B.cyl(flat('#4a2c1a'), 0.06, 0.06, 0.004, CX, CY + 0.137, CZ, { noEdge: true, seg: 20 });
  B.box('#f3ead6', 0.02, 0.07, 0.05, CX, CY + 0.08, CZ + 0.088, { hull: 0.008 });
  // wall clock and a notice
  B.cyl('#f3ead6', 0.3, 0.3, 0.05, OX + 1.05, 3.9, ZB + 0.2, { rx: Math.PI / 2, hull: 0.03, seg: 24 });
  B.box(flat(INK), 0.03, 0.2, 0.01, OX + 1.05, 3.98, ZB + 0.24, { noEdge: true });
  B.box(flat(INK), 0.14, 0.03, 0.01, OX + 1.11, 3.9, ZB + 0.24, { noEdge: true });
  g.add(B.build());

  // the street outside the windows: a painted row of buildings that slides once the building turns
  const cityTex = tex(1024, 512, (c, w, h) => {
    const r = rng(8);
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#9cc2c6'); gr.addColorStop(0.7, '#f1e3c4');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    let x = 0;
    const cols = ['#c98f6a', '#b7705a', '#c9a25a', '#9a6a5a', '#a9573f', '#d9c9a3'];
    while (x < w) {
      const bw = Math.min(w - x, 70 + r() * 90), bh = 170 + r() * 250;
      c.fillStyle = cols[Math.floor(r() * 6)]; c.fillRect(x, h - bh, bw, bh);
      c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(x, h - bh, bw, bh + 12);
      for (let wy = h - bh + 22; wy < h - 30; wy += 46) for (let wx = x + 14; wx < x + bw - 24; wx += 30) {
        c.fillStyle = r() < 0.35 ? '#f7d27e' : '#5d6874'; c.fillRect(wx, wy, 16, 26);
        c.lineWidth = 3; c.strokeRect(wx, wy, 16, 26);
      }
      x += bw;
    }
  }, [3, 1]);
  const city = new THREE.Mesh(new THREE.PlaneGeometry(60, 10), new THREE.MeshBasicMaterial({ map: cityTex }));
  city.position.set(OX + 2, 3.4, -11);
  g.add(city);

  // steam off the coffee
  const steam = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), circleMat('#ffffff', 0.5));
    g.add(m);
    steam.push(m);
  }

  const opBase = { hat: 'none', trousers: '#5a4636', look: -0.9 };
  const opSets = [
    makeSet({ ...opBase, seed: 61, jacket: '#2f7d74', tie: '#f2b632', hair: '#7a3b22', skin: '#f6e1c8' }),
    makeSet({ ...opBase, seed: 62, jacket: '#b5483a', tie: '#f3ead6', hair: '#2e2420', skin: '#e8c39e' }),
    makeSet({ ...opBase, seed: 63, jacket: '#8a6f9a', tie: '#d8b25a', hair: '#c79a4a', skin: '#f1d3b0', glasses: true }),
    makeSet({ ...opBase, seed: 64, jacket: '#c9a25a', tie: '#3d4a5c', hair: '#4a2f22', skin: '#f6e1c8' }),
  ];
  const ops = UZ.map((z, i) => {
    const c = makeCharacter(opSets[i]);
    c.g.position.set(OX - 1.15, 0, z);
    g.add(c.g);
    return c;
  });

  const camV = new THREE.Vector3();
  function update(t, camPos) {
    camV.copy(camPos);
    const quiet = t >= W.quiet && t < SH.idea; // "the city's phones go quiet"
    const watching = t >= SH.cup && t < SH.lift, after = t >= SH.nothing;
    for (const l of lamps) l.m.material = !quiet && hash(l.id * 3.1 + Math.floor(t * 1.6 + l.id * 0.37)) > 0.55 ? lampOn : lampOff;
    cityTex.offset.x = after ? (t - SH.nothing + 2) * 0.012 : 0;
    steam.forEach((m, i) => {
      const k = frac(t * 0.45 + i / 4);
      m.position.set(CX + 0.02 * Math.sin(k * 6 + i * 2), CY + 0.15 + 0.3 * k, CZ + 0.012 * Math.cos(k * 5 + i));
      m.scale.setScalar(0.7 + 1.6 * k);
      m.material.opacity = 0.5 * Math.sin(Math.PI * k);
    });
    ops.forEach((c, i) => {
      const blink = frac(t / 2.8 + i * 0.31) < 0.05;
      const step = Math.floor(t * 0.9 + i * 0.43), u = smooth(frac(t * 0.9 + i * 0.43) / 0.35);
      const y0 = 1.12 + 0.34 * hash(step * 1.7 + i), y1 = 1.12 + 0.34 * hash((step + 1) * 1.7 + i);
      const plug = { x: -0.5, y: lerp(y0, y1, u), bend: -1 };
      const sit = { legHang: [-1.35, -1.25], kneeHang: [1.3, 1.2] };
      let p;
      if (quiet) p = { ...sit, head: -0.08, mouth: 'o', armL: { x: -0.42, y: 1.0, bend: -1 }, armR: { x: 0.1, y: 0.75, bend: 1 } };
      else if (i === 0 && watching) { // the hero leans in and stares at her cup
        const k = smooth((t - SH.cup - 0.6) / 1.2);
        p = { ...sit, lean: 0.2 * k, head: 0.2 * k + 0.015 * Math.sin(t * 2.1), hip: 0.004 * Math.sin(t * 2.6), mouth: frac(t * 0.35) < 0.5 ? 'smile' : 'o', armL: { x: lerp(-0.5, -0.3, k), y: lerp(1.2, 0.9, k), bend: -1 }, armR: { x: lerp(0.1, -0.12, k), y: lerp(0.75, 0.9, k), bend: 1 } };
      } else if (i === 0 && after) { // nothing happened: a shrug, then back to work
        const sh = smooth((t - W.happened + 0.25) / 0.3) * (1 - smooth((t - W.happened - 1.5) / 0.5));
        const back = smooth((t - W.happened - 1.6) / 0.6);
        p = { ...sit, lean: 0.2 * (1 - smooth((t - SH.nothing - 0.8) / 0.8)), head: -0.1 * sh, hip: 0.03 * sh, mouth: back > 0.5 ? 'grin' : sh > 0.3 ? 'o' : 'smile',
          armL: sh > 0.01 ? { x: -0.42, y: lerp(0.9, 1.3, sh), bend: 1 } : { x: plug.x, y: lerp(0.95, plug.y, back), bend: -1 },
          armR: { x: lerp(0.1, 0.44, sh), y: lerp(0.78, 1.3, sh), bend: -1 } };
      } else p = { ...sit, head: 0.04 * Math.sin(t * 1.4 + i), hip: 0.006 * Math.sin(t * 2.4 + i), mouth: 'smile', armL: plug, armR: { x: -0.1, y: 0.86, bend: 1 } };
      p.blink = blink;
      c.pose(p);
      c.face(camV, -0.15, 0.6, 0.25);
    });
  }

  // ---- the camera (world coordinates)
  const shots = [
    { name: 'shot 4 problem: push along the row of switchboards', from: SH.problem, to: SH.idea,
      T: [12.98, 15.6, 17.9],
      pos: [[OX + 1.2, 1.4, 2.4], [OX + 0.7, 1.35, 2.0], [OX + 0.3, 1.3, 1.6]],
      look: [[OX - 1.4, 1.22, -0.9], [OX - 1.45, 1.2, -0.85], [OX - 1.5, 1.2, -0.8]],
      focus: [3.6, 3.0, 2.5], K: [7, 7, 7], light: LIGHT.WARM, ...ROOM },
    { name: 'shot 7 cup: push in on the operator and her coffee cup', from: SH.cup, to: SH.lift,
      T: [27.45, 30.3, 33.1],
      pos: [[OX + 0.9, 1.55, 2.3], [OX + 0.1, 1.4, 1.8], [OX - 0.72, 1.2, 1.15]],
      look: [[OX - 1.35, 1.15, -0.1], [OX - 1.4, 1.12, 0.05], [OX - 1.42, 1.1, 0.15]],
      focus: [3.3, 2.3, 1.25], K: [6, 5, 4], light: LIGHT.WARM, ...ROOM },
    { name: 'shot 9 nothing: the still cup, pull back to the room and the street sliding past the window', from: SH.nothing, to: SH.why,
      T: [38.29, 40.0, 42.3, 43.9],
      pos: [[OX - 0.95, 1.12, 0.95], [OX - 0.8, 1.2, 1.2], [OX + 0.9, 1.6, 2.4], [OX + 1.3, 1.7, 2.7]],
      look: [[OX - 1.5, 0.95, 0.25], [OX - 1.48, 1.0, 0.2], [OX - 1.25, 1.35, -1.3], [OX - 1.2, 1.4, -1.6]],
      focus: [0.95, 1.2, 3.6, 4.4], K: [4, 4, 7, 7], light: LIGHT.WARM, ...ROOM },
  ];
  return { g, update, shots };
}
