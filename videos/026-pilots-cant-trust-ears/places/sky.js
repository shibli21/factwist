// 026 place: THE SKY. Two visits, one flight each, each with its own biplane:
//   flight 3 (CUT.s3)  years before: Ocker flies into a cloud; the turn needle shows a turn, he feels level; the plane
//                      winds into a spiral, drops out of the cloud base over farmland and is pulled out just in time
//   flight 7 (CUT.s7)  1930: the hooded biplane crosses the plains; the hood goes see-through: he flies on the needle
// buildSky() -> { g, update(t), shots, labels }. Each flight is built round its own spot: the cloud near the local
// origin, the plains at z = PLAINS. The planes fly near y = 0 (the stage aims its shadow box at y = 0); the ground lies
// far below. The camera rides with the plane: shot points are in the plane's own space, turned by adjust().
// Everything is a pure function of t (the flight paths are tables worked out once, at build time).
import * as THREE from 'three';
import { matte, mapped, canvasTex, glow } from '@kit/toy/mat.js';
import { M, at, rbox, cyl, rng, scatter, tree, poleLine } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { smoke } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeBiplane } from '../biplane.js';
import { smooth, lerp, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const PLAINS = 2600; // where the second flight's spot is, along z

// ---- light ----------------------------------------------------------------------------
const CLOUDY = {
  sunDir: dir(40, 62), sun: '#fff6ea', sunI: 1.6,
  top: '#aab1c4', hor: '#d9dbe2', gnd: '#8f949f', glow: 0.5, disc: 0, envI: 1.15,
  haze: '#cfd2db', hazeD: 0.011, charTint: '#f4f6fa', charShadow: [0.74, 0.76, 0.84], bloom: 0.45, exposure: 1.0, sat: 1.06,
};
const PLAIN_SUN = {
  sunDir: dir(150, 38), sun: '#ffe9c4', sunI: 2.9,
  top: '#5d8fcc', hor: '#d9e2e6', gnd: '#7a7a5c', glow: 1.4, disc: 18, envI: 0.85,
  haze: '#c6d3dc', hazeD: 0.0022, charTint: '#fff8ea', charShadow: [0.6, 0.62, 0.72], bloom: 0.45, exposure: 1.0, sat: 1.1,
};

// ---- a flight path as a table: heading from bank, height from a sink rate ------------------
const _e = new THREE.Euler(0, 0, 0, 'YZX'), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), ONE = new THREE.Vector3(1, 1, 1);
function flightPath({ t0, t1, v, bank, sink, start = [0, 0, 0], dt = 1 / 120 }) {
  const n = Math.ceil((t1 - t0) / dt) + 1, X = new Float64Array(n), Y = new Float64Array(n), Z = new Float64Array(n), Hd = new Float64Array(n);
  let x = start[0], y = start[1], z = start[2], h = 0;
  for (let i = 0; i < n; i++) {
    const t = t0 + i * dt;
    X[i] = x; Y[i] = y; Z[i] = z; Hd[i] = h;
    const b = bank(t), vy = sink(t), vh = Math.sqrt(Math.max(1, v * v - vy * vy));
    h += ((9.8 * Math.tan(b)) / v) * dt; // a balanced turn
    x += Math.cos(h) * vh * dt; z += Math.sin(h) * vh * dt; y += vy * dt;
  }
  const get = (t) => {
    const f = Math.min(n - 1.001, Math.max(0, (t - t0) / dt)), i = Math.floor(f), k = f - i;
    return { x: lerp(X[i], X[i + 1], k), y: lerp(Y[i], Y[i + 1], k), z: lerp(Z[i], Z[i + 1], k), h: lerp(Hd[i], Hd[i + 1], k) };
  };
  return {
    get,
    // the plane's full pose at t: position, heading (yaw), bank (roll), nose (pitch)
    matrixAt(t, out = _m) {
      const p = get(t), vy = sink(t);
      _e.set(bank(t), -p.h, Math.atan2(vy, v));
      return out.compose(new THREE.Vector3(p.x, p.y, p.z), _q.setFromEuler(_e), ONE);
    },
    turnRate: (t) => (9.8 * Math.tan(bank(t))) / v,
  };
}
// stick a pilot in a cockpit (a stickman in the plane's own group; the fuselage hides all but head and shoulders)
function pilot(cast, plane, name, look, face = 'calm') {
  const a = makeStickman({ D: 0.45, ...look });
  plane.userData.air.add(a.g);
  const r = cast.add(name, a, { at: plane.userData.seat, yaw: Math.PI / 2, face });
  r.at(-10).lookAt([0.5, 0.7, 0], { dur: Infinity });
  return r;
}

// ---- the ground: farm fields, roads, a river, trees and farms ------------------------
function fieldsTex(seed, { river = true } = {}) {
  const r = rng(seed);
  return canvasTex(1024, 1024, (c, w, h) => {
    const cols = ['#8aa04e', '#a7a84f', '#6f8a3e', '#c2a560', '#9c8a52', '#7c9a48', '#b6b46a', '#5f7d3c', '#a58f5a'];
    const n = 8, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const split = r() < 0.5;
      const paint = (x, y, ww, hh) => {
        c.fillStyle = cols[Math.floor(r() * cols.length)]; c.fillRect(x, y, ww, hh);
        c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 2;
        for (let k = 4; k < (r() < 0.5 ? ww : hh); k += 9) { c.beginPath(); if (ww > hh) { c.moveTo(x + k, y); c.lineTo(x + k, y + hh); } else { c.moveTo(x, y + k); c.lineTo(x + ww, y + k); } c.stroke(); } // furrows
      };
      if (split) { paint(i * s, j * s, s / 2, s); paint(i * s + s / 2, j * s, s / 2, s); } else paint(i * s, j * s, s, s);
    }
    c.strokeStyle = '#d6c9a6'; c.lineWidth = 6;
    for (let i = 0; i <= n; i += 2) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke(); c.beginPath(); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); } // section roads
    c.strokeStyle = '#4d6a36'; c.lineWidth = 5;
    for (let i = 1; i < n; i += 2) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke(); } // hedgerows
    if (river) {
      c.strokeStyle = '#6d9bbd'; c.lineWidth = 22; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, h * 0.3); c.bezierCurveTo(w * 0.3, h * 0.1, w * 0.4, h * 0.7, w * 0.7, h * 0.55); c.bezierCurveTo(w * 0.85, h * 0.48, w * 0.9, h * 0.8, w, h * 0.9); c.stroke();
    }
  }, { repeat: [1, 1] });
}
function ground({ y, size = 3000, seed = 1, tile = 600, around = [0, 0], treeN = 1400, farms = 18 }) {
  const g = new THREE.Group(), r = rng(seed);
  const tex = fieldsTex(seed);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(size / tile, size / tile);
  g.add(M(new THREE.PlaneGeometry(size, size), mapped(tex, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [around[0], y, around[1]], cast: false }));
  // trees in clumps and lines
  const trunkless = new THREE.IcosahedronGeometry(1, 1);
  g.add(scatter(trunkless, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), treeN, (i, d) => {
    const cx = around[0] + (r() - 0.5) * size * 0.5, cz = around[1] + (r() - 0.5) * size * 0.5, s = 3 + r() * 4;
    d.position.set(cx, y + s * 0.8, cz);
    d.scale.set(s, s * 1.1, s);
  }, { colors: ['#4f7436', '#5d8a3c', '#3f6a32', '#6f9444'], cast: false }));
  // farms: a red barn, a white house and a silo
  for (let i = 0; i < farms; i++) {
    const f = new THREE.Group(), x = around[0] + (r() - 0.5) * size * 0.4, z = around[1] + (r() - 0.5) * size * 0.4;
    f.add(M(rbox(14, 8, 9, 0.3), matte('#a8382e', 0.8), { at: [0, 4, 0] }), M(new THREE.CylinderGeometry(0.1, 7, 4, 4, 1), matte('#5a4a44', 0.8), { at: [0, 10, 0], rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.7] }));
    f.add(M(rbox(8, 6, 7, 0.2), matte('#ece6d6', 0.8), { at: [16, 3, 6] }), M(new THREE.ConeGeometry(6, 3, 4), matte('#4a4048', 0.8), { at: [16, 7.5, 6], rot: [0, Math.PI / 4, 0] }));
    f.add(M(cyl(2.4, 14, 14), matte('#b8bcc0', 0.6), { at: [-11, 7, -3] }), M(new THREE.SphereGeometry(2.4, 14, 8, 0, TAU, 0, Math.PI / 2), matte('#8a9096', 0.5), { at: [-11, 14, -3] }));
    at(f, x, y, z, r() * TAU);
    g.add(f);
  }
  return g;
}

// ---- clouds: heaps of matte puffs, kept clear of a tunnel round the flight and the camera ----
function puffMat() {
  return new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, emissive: '#b9bccb', emissiveIntensity: 0.35 });
}
function cloudPuffs(spots) {
  return scatter(new THREE.SphereGeometry(1, 14, 10), puffMat(), spots.length, (i, d) => {
    const s = spots[i];
    d.position.set(s[0], s[1], s[2]);
    d.scale.set(s[3], s[3] * 0.72, s[3]);
    d.rotation.y = i * 1.3;
  }, { cast: false, receive: false, colors: ['#e9ebf2', '#dcdfe8', '#f1f1f5', '#d2d5e0'] });
}

export function buildSky(origin = [0, 0, 6000]) {
  const g = new THREE.Group(), cast = makeCast(g), timed = [];

  // ================= flight 3: the cloud =================
  const cloudG = new THREE.Group();
  g.add(cloudG);
  const IN_T = W.pilot + 0.4; // the plane enters the cloud
  const RECOV = W.ground - 0.55, EXIT_T = W.nearly + 0.05;
  const bank1 = (t) => {
    if (t < W.cloud - 0.3) return 0;
    if (t < RECOV) return 0.95 * smooth((t - (W.cloud - 0.3)) / (W.level + 0.4 - (W.cloud - 0.3))) + 0.1 * smooth((t - W.level) / 1.0);
    return 1.05 * (1 - smooth((t - RECOV) / 0.6));
  };
  const sink1 = (t) => {
    if (t < W.body - 0.6) return 0;
    if (t < RECOV) return -26 * smooth((t - (W.body - 0.6)) / (RECOV - W.body + 0.6));
    return -26 * (1 - smooth((t - RECOV) / 0.75)) + 6 * smooth((t - RECOV - 0.6) / 0.6);
  };
  const P1 = flightPath({ t0: CUT.s3 - 1, t1: CUT.s4 + 1, v: 33, bank: bank1, sink: sink1, start: [-80, 0, 0] });
  const plane1 = makeBiplane({ parked: false, seed: 3 });
  cloudG.add(plane1);
  const ock1 = pilot(cast, plane1, 'ock1', { costume: { kind: 'flight' }, hat: 'flight', hatOpt: {}, scarf: '#f2efe6' });
  ock1.at(-10).face('calm');
  ock1.at(W.needle - 0.2).lookAt([-0.84, 0.6, 0], { dur: W.body - W.needle });
  ock1.at(W.body).lookAt([1.5, 0.95, 0.4], { dur: 2 }).face('smug');
  ock1.at(EXIT_T + 0.35).face('shock').lookAt([2, -1.5, 1.2], { dur: 3 });
  const dial1 = plane1.userData.dial;
  timed.push((t) => {
    if (t > CUT.s4 + 1) return;
    P1.matrixAt(t).decompose(plane1.position, plane1.quaternion, plane1.scale);
    dial1.userData.setTurn(P1.turnRate(t) / 0.5);
    dial1.userData.setLit(0.6);
    plane1.userData.update(t);
  });
  const p1At = (t, l) => new THREE.Vector3(...l).applyMatrix4(P1.matrixAt(t, new THREE.Matrix4()));
  // where the cloud is: from the entry point on, above the base; the base is where the plane is when it drops out
  const entry = P1.get(IN_T), base = P1.get(EXIT_T);
  const CB = base.y + 2;
  const GROUND1 = Math.min(...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => P1.get(RECOV + k * 0.1).y)) - 26;
  // the camera, in the plane's space (the same points as the shot below), for keeping the puffs clear of it
  const CAM1 = { T: [CUT.s3, IN_T, W.needle - 0.25, W.turn1, W.body + 0.1, W.level + 0.2, EXIT_T + 0.2, W.ground, CUT.s4],
    pos: [[-15, 4.5, -9], [-8.5, 2.6, -5.5], [-1.45, 1.45, 0.78], [-1.42, 1.43, 0.75], [0.25, 1.65, 0.55], [0.22, 1.62, 0.5], [-2.2, 3.4, -1.5], [-16, 6, -12], [-19, 6.5, -14]],
    look: [[2, 0.6, 0], [1.2, 0.6, 0], [-0.84, 0.6, 0], [-0.84, 0.6, 0], [-1.22, 0.86, 0], [-1.22, 0.86, 0], [-0.5, 0.4, 0], [4, -2, 2], [6, -2, 2]] };
  {
    const r = rng(41), spots = [], keep = [];
    for (let t = CUT.s3 - 0.3; t <= EXIT_T + 0.3; t += 0.04) {
      const p = P1.get(t);
      keep.push([p.x, p.y, p.z]);
      const k = Math.min(CAM1.T.length - 2, CAM1.T.findIndex((x) => x > t) - 1), u = k < 0 ? 0 : Math.min(1, (t - CAM1.T[k]) / (CAM1.T[k + 1] - CAM1.T[k]));
      const cp = CAM1.pos[Math.max(0, k)].map((v, i) => lerp(v, CAM1.pos[Math.max(0, k) + 1][i], u));
      keep.push(p1At(t, cp).toArray());
    }
    const clear = (x, y, z, rad) => keep.every((q) => (q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2 > (rad + 4.5) ** 2);
    // round the path inside the cloud: a shell of puffs 6 to 40 m away
    for (let t = IN_T - 0.3; t <= EXIT_T; t += 0.06) {
      const p = P1.get(t);
      for (let k = 0; k < 16; k++) {
        const a = r() * TAU, e = (r() - 0.5) * 2.6, d = 7 + r() * 34, rad = 2.5 + r() * 6;
        const x = p.x + Math.cos(a) * Math.cos(e) * d, y = p.y + Math.sin(e) * d * 0.7, z = p.z + Math.sin(a) * Math.cos(e) * d;
        if (y < CB + rad * 0.3 || x < entry.x - 2 || !clear(x, y, z, rad)) continue;
        spots.push([x, y, z, rad]);
      }
    }
    // the face of the bank the plane flies into
    for (let i = 0; i < 700; i++) {
      const x = entry.x - 4 + r() * 50, y = CB + r() * 70, z = entry.z + (r() - 0.5) * 220, rad = 5 + r() * 10;
      if (!clear(x, y, z, rad)) continue;
      spots.push([x, y, z, rad]);
    }
    // its far reaches and the base seen from below
    for (let i = 0; i < 900; i++) {
      const a = r() * TAU, d = 30 + r() * 260, x = base.x + Math.cos(a) * d, z = base.z + Math.sin(a) * d, rad = 9 + r() * 16;
      const y = CB + rad * 0.45 + r() * 12;
      if (x < entry.x || !clear(x, y, z, rad)) continue;
      spots.push([x, y, z, rad]);
    }
    cloudG.add(cloudPuffs(spots));
  }
  // the farmland under the cloud
  cloudG.add(ground({ y: GROUND1, seed: 5, around: [base.x, base.z], size: 2400, tile: 500, treeN: 2600, farms: 26 }));
  {
    const r = rng(77);
    for (let i = 0; i < 40; i++) { const tr = tree(9 + r() * 5, i); at(tr, base.x + (r() - 0.5) * 220, GROUND1, base.z + (r() - 0.5) * 220, r() * 6); cloudG.add(tr); }
    cloudG.add(poleLine([base.x - 200, GROUND1, base.z + 30], [base.x + 200, GROUND1, base.z + 40], 14, 8));
  }
  // wisps torn off the cloud as the plane passes (pure functions of t)
  const wisp = smoke({ at: (b) => p1At(b, [-2, 0.5, 0]).toArray(), rate: 30, life: 1.2, rise: 0, drift: [0, 0], size: [1.2, 3.4], soft: true, color: '#f1f2f6', opacity: 0.18, from: IN_T, to: EXIT_T, seed: 4 });
  cloudG.add(wisp.g);
  timed.push((t) => wisp.update(t));

  // ================= flight 7: the plains, 1930 =================
  const plainG = new THREE.Group();
  plainG.position.z = PLAINS;
  g.add(plainG);
  const TURN7 = W.instruments - 0.2;
  const bank7 = (t) => 0.42 * smooth((t - TURN7) / 1.1);
  const P7 = flightPath({ t0: CUT.s7 - 1, t1: CUT.s8 + 1, v: 40, bank: bank7, sink: () => 0, start: [-150, 0, 0] });
  const plane7 = makeBiplane({ parked: false, seed: 7, hood: true, frontCover: true });
  plainG.add(plane7);
  const ock7 = pilot(cast, plane7, 'ock7', { costume: { kind: 'flight' }, hat: 'flight', scarf: '#f2efe6' }, 'stern');
  ock7.at(-10).lookAt([-0.84, 0.6, 0], { dur: Infinity }).face('stern');
  ock7.at(W.only).face('smug');
  const dial7 = plane7.userData.dial, hood7 = plane7.userData.hood;
  const HX0 = W.instruments - 0.45, HX1 = W.instruments + 0.15;
  timed.push((t) => {
    if (t < CUT.s7 - 1) return;
    P7.matrixAt(t).decompose(plane7.position, plane7.quaternion, plane7.scale);
    dial7.userData.setTurn(P7.turnRate(t) / 0.22);
    dial7.userData.setLit(1);
    hood7.setXray(smooth((t - HX0) / (HX1 - HX0)));
    plane7.userData.update(t);
  });
  const p7At = (t, l) => new THREE.Vector3(...l).applyMatrix4(P7.matrixAt(t, new THREE.Matrix4())).add(new THREE.Vector3(0, 0, PLAINS));
  const mid7 = P7.get((CUT.s7 + CUT.s8) / 2);
  plainG.add(ground({ y: -170, seed: 12, around: [mid7.x, mid7.z], size: 4000, tile: 700, treeN: 3000, farms: 40 }));
  // a few fair-weather clouds at the plane's height, off to the sides
  {
    const r = rng(19), spots = [];
    for (let c = 0; c < 14; c++) {
      const cx = mid7.x - 300 + r() * 700, cz = (r() < 0.5 ? -1 : 1) * (90 + r() * 300), cy = -20 + r() * 50, R = 14 + r() * 18;
      for (let k = 0; k < 26; k++) { const a = r() * TAU, d = r() * R; spots.push([cx + Math.cos(a) * d, cy + (r() - 0.3) * R * 0.4, cz + Math.sin(a) * d * 0.7, 6 + r() * 9]); }
    }
    plainG.add(cloudPuffs(spots));
  }

  // ---- the two flights (points in the plane's own space, carried along by adjust) ----
  // the flight adds the place's origin to every point; take it off, carry the point with the plane, put it back
  const O = new THREE.Vector3(...origin);
  const ride = (P, off = [0, 0, 0]) => (t, pos, look) => {
    const m = P.matrixAt(t, new THREE.Matrix4()), o = new THREE.Vector3(...off).add(O);
    pos.sub(O).applyMatrix4(m).add(o);
    look.sub(O).applyMatrix4(m).add(o);
  };
  const shots = [
    { name: 'sky: into a cloud; the needle shows a turn; he feels level; the spiral', from: CUT.s3, to: CUT.s4, in: 'whip', dir: -1, mood: CLOUDY, shadow: 14, hazeD: 0.011,
      T: CAM1.T, pos: CAM1.pos, look: CAM1.look, adjust: ride(P1),
      fov: [36, 36, 34, 32, 36, 36, 40, 42, 42], focus: [16, 10, 1.15, 1.1, 1.65, 1.6, 4, 21, 25], K: [160, 160, 60, 60, 60, 60, 160, 260, 260], band: 0.04 },
    { name: 'sky: 1930, across the plains in a covered cockpit', from: CUT.s7, to: CUT.s8, in: 'whip', dir: 1, mood: PLAIN_SUN, shadow: 12, hazeD: 0.0022,
      T: [CUT.s7, W.several, W.covered - 0.2, HX0, W.only, CUT.s8],
      pos: [[7, 2.2, 13], [-6, 9, 19], [-3.6, 2.2, 3.4], [-1.5, 2.6, 2.9], [-1.15, 2.5, 1.85], [-1.12, 2.47, 1.8]],
      look: [[0, 0.4, 0], [3, -5, 0], [-1.15, 0.75, 0], [-1.1, 0.75, 0], [-1.0, 0.68, 0], [-1.0, 0.68, 0]],
      adjust: ride(P7, [0, 0, PLAINS]),
      fov: [34, 38, 32, 30, 30, 30], focus: [14.5, 20, 4.4, 3.4, 2.5, 2.45], K: [160, 200, 90, 70, 60, 60], band: 0.05 },
  ];
  const labels = [
    ['TURNING', { at: (t) => p1At(t, [-0.84, 0.95, 0.3]).toArray(), from: W.showed, to: W.body - 0.1, rim: '#ff6b5a', size: 0.05 }],
    ['FEELS LEVEL', { at: (t) => p1At(t, [-1.22, 1.35, 0]).toArray(), from: W.level - 0.15, to: EXIT_T + 0.2, icon: 'tick', size: 0.05 }],
    ['1930', { at: (t) => p7At(t, [1.5, 3.5, -1]).toArray(), from: W.years + 0.05, to: W.covered - 0.35, size: 0.07 }],
    ['COVERED COCKPIT', { at: (t) => p7At(t, [-1.2, 1.5, 0]).toArray(), from: W.covered, to: HX0 + 0.1, size: 0.05 }],
  ];

  return {
    g, shots, labels, origin,
    update(t) {
      const second = t > (CUT.s4 + CUT.s7) / 2;
      cloudG.visible = !second;
      plainG.visible = second;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
