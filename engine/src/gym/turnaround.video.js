// Gym scene 1: the stickman turnaround. Three frames, each a still sheet:
//   frame 0  one actor seen from eight angles (front row 0 to 135 degrees, back row 180 to 315)
//   frame 1  the face set, close
//   frame 2  the cast: costumes, hats, glasses, gloves
// Render with: bunx remotion still src/index.jsx gym-turnaround out.png --frame=0 --gl=angle   (in engine/)
import * as THREE from 'three';
import { matte, canvasTex, mapped } from '../kit/toy/mat.js';
import { MOOD } from '../kit/toy/env.js';
import { makeStickman, EXPR } from '../kit/actor/index.js';

const CAST = [
  { costume: { kind: 'suit', jacket: '#4a5578', tie: '#b5342c' }, hair: 'side', hairColor: '#4a3020', glasses: true },
  { costume: { kind: 'uniform' }, hat: 'peaked', moustache: true },
  { costume: { kind: 'overalls' }, hat: 'cap', hatOpt: { goggles: true }, hairColor: '#7a4a2a' },
  { costume: { kind: 'flight', scarf: '#f4efe2' }, hat: 'flight', gloves: true },
  { costume: { kind: 'plain', color: '#00ab98' }, hair: 'tuft', hairColor: '#2b2420' },
  { costume: { kind: 'labcoat' }, hair: 'bun', hairColor: '#c9a15a', freckles: true },
  { costume: { kind: 'uniform', cloth: '#3c4f7a', belt: '#1e1c22' }, hat: 'helmet', hatOpt: { color: '#4a5a80' } },
  { costume: { kind: 'suit', jacket: '#5a4a3c', tie: '#2e7d4f' }, hat: 'fedora' },
];

function floorTex() {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#8f8a93';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(40,34,50,0.35)';
    c.lineWidth = 3;
    c.strokeRect(0, 0, w, h);
  }, { repeat: [40, 40] });
}

function buildWorld() {
  const g = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mapped(floorTex(), 0.9));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), matte('#a79fae', 0.95));
  wall.position.set(0, 15, -6);
  wall.receiveShadow = true;
  g.add(wall);
  // rows stand on a staircase so a portrait frame holds a grid
  const ROW_H = 2.08, ROW_D = 1.5;
  const stairs = (x0, rows, w) => {
    for (let r = 1; r < rows; r++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, ROW_H * r, ROW_D), matte('#7d7884', 0.9));
      m.position.set(x0, (ROW_H * r) / 2, -ROW_D * r);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
  };
  const actors = [];
  const put = (o, x0, i, cols, gap, yaw, pose) => {
    const row = Math.floor(i / cols), col = i % cols;
    const a = makeStickman(o);
    a.g.position.set(x0 + (col - (cols - 1) / 2) * gap, row * ROW_H, -row * ROW_D + 0.15);
    a.g.rotation.y = yaw;
    const p = a.rest();
    if (pose) pose(p, a);
    a.setPose(p);
    g.add(a.g);
    actors.push(a);
    return a;
  };

  // sheet 0 at x = 0: eight angles, then one looking up and one looking down
  stairs(0, 3, 4.4);
  for (let i = 0; i < 8; i++) put(CAST[0], 0, i, 3, 1.3, (i * Math.PI) / 4);
  put(CAST[0], 0, 8, 3, 1.3, 0.5, (p) => { p.head = [-0.5, -0.45, 0]; p.face = 'wide'; });

  // sheet 1 at x = 30: the face set
  const names = Object.keys(EXPR).slice(0, 12);
  stairs(30, 3, 4.6);
  names.forEach((n, i) => put(i % 3 === 1 ? CAST[1] : i % 3 === 2 ? CAST[4] : CAST[0], 30, i, 4, 1.05, ((i % 4) - 1.5) * -0.14, (p) => { p.face = n; }));

  // sheet 2 at x = 60: the cast, with a few arm poses
  stairs(60, 3, 4.4);
  [...CAST, { costume: { kind: 'plain', color: '#c44140' }, hat: 'topper', moustache: true, gloves: true }].forEach((o, i) => {
    put(o, 60, i, 3, 1.3, ((i % 3) - 1) * -0.14, (p, a) => {
      const d = a.spec.D;
      if (i === 1) { p.handL = [0.36 * d, 1.08 * d, 0.1 * d]; p.handR = [-0.36 * d, 1.08 * d, 0.1 * d]; p.poleL = [1, 0, -0.2]; p.poleR = [-1, 0, -0.2]; p.face = 'stern'; }
      if (i === 2) { p.handR = [-0.9 * d, 2.3 * d, 0.2 * d]; p.face = 'happy'; }
      if (i === 3) { p.handL = [0.55 * d, 1.75 * d, 0.75 * d]; p.gripL = 1; p.face = 'smug'; }
      if (i === 4) { p.handL = [0.8 * d, 2.5 * d, 0.1 * d]; p.handR = [-0.8 * d, 2.5 * d, 0.1 * d]; p.face = 'laugh'; }
      if (i === 5) { p.face = 'worried'; p.head = [0.4, 0.05, 0]; }
      if (i === 6) { p.face = 'shock'; p.pitch = -0.12; }
      if (i === 7) { p.handR = [-0.2 * d, 2.0 * d, 0.42 * d]; p.poleR = [-1, -0.2, 0]; p.face = 'think'; p.head = [-0.2, 0.1, 0.08]; }
      if (i === 8) { p.handL = [0.95 * d, 1.5 * d, 0.3 * d]; p.face = 'laugh'; }
    });
  });
  return { g, update() {} };
}

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SHOTS = [0, 30, 60].map((x) => ({ pos: V(x + 3, 5.0, 27), look: V(x, 2.95, -1.5) }));
function cameraAt(t) {
  const s = SHOTS[Math.min(SHOTS.length - 1, Math.round(t * 30))];
  return { pos: s.pos.clone(), look: s.look.clone(), focus: s.pos.distanceTo(s.look), K: 0, fov: 14.5, mood: MOOD.GOLDEN, shadow: 9, hazeD: 0.0006 };
}

export default { id: 'gym-turnaround', look: 'toy', fps: 30, frames: SHOTS.length, buildWorld: () => ({ ...buildWorld(), cameraAt }) };
