// Gym scene: end-to-end showcase of Ground Contact, Baked Rapier Physics, Spatial Anchors, Crowds,
// Auto-Framing, Named Grips, Strict Validation, Event-Driven FX, and Procedural Sets.
//   FACTWIST_ONLY=none bunx remotion render src/index.jsx gym-physics out-gym/physics.mp4 --gl=angle --concurrency=2
import * as THREE from 'three';
import { matte, iron, brass, ink } from '../kit/toy/mat.js';
import { M, rbox, cyl, crate, drum } from '../kit/toy/parts.js';
import { placeOn } from '../kit/toy/anchors.js';
import { buildWorkshop } from '../kit/toy/sets.js';
import { MOOD } from '../kit/toy/env.js';
import { sparks, puffs } from '../kit/toy/fx.js';
import { frameSubject } from '../kit/stage/framing.js';
import { makeStickman, makeCast, makeCrowd } from '../kit/actor/index.js';
import { initPhysics, bakePhysics, bindEvents, impulsesFromHits } from '../kit/physics/index.js';

const FPS = 30;
const DUR = 6.0;
const FRAMES = Math.round(FPS * DUR);
const DECK_H = 0.72;
const CRATE_S = 0.52;
const HIT_T = 3.35;

function makeSledgehammer() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.018, 0.48, 10), matte('#9a6b3e', 0.82), { at: [0, 0.18, 0] }), 0.01));
  g.add(ink(M(rbox(0.095, 0.095, 0.2, 0.016), iron(0.35), { at: [0, 0.42, 0] }), 0.01));
  g.add(M(cyl(0.022, 0.035, 10), brass(0.25), { at: [0, 0.35, 0] }));
  return g;
}

function centeredCrate(s, seed, base) {
  const outer = new THREE.Group();
  const inner = crate(s, seed, base);
  inner.position.y = -s / 2;
  outer.add(inner);
  return outer;
}

function centeredDrum(color, h, r) {
  const outer = new THREE.Group();
  const inner = drum(color, h, r);
  inner.position.y = -h / 2;
  outer.add(inner);
  return outer;
}

function buildWorld() {
  const ws = buildWorkshop({ deckH: DECK_H, seed: 1 });
  const g = ws.g;

  const cast = makeCast(g, { ground: ws.ground });
  const worker = makeStickman({
    costume: { kind: 'overalls', denim: '#3f6fb0' },
    hat: 'cap',
    hairColor: '#5a3820',
    scarf: '#d64c3e',
    strict: true,
  });
  const role = cast.add('worker', worker, { at: [-2.15, 0, 0], yaw: Math.PI / 2 });
  const hammer = makeSledgehammer();
  g.add(hammer);
  cast.attach(hammer, 0, worker.sockets.handR, 'hammer');
  role.at(0).carry({ hand: 'R' });

  role.at(0.2)
    .walkTo([0.92, DECK_H, 0], { speed: 1.35, yaw: Math.PI / 2 })
    .then.swing([1.42, DECK_H + 0.62, 0.08], { at: HIT_T, wind: 0.5, fall: 0.12, hand: 'R', lift: 0.95, rebound: 0.3 });
  role.at(0.2).face('stern');
  role.at(HIT_T - 0.12).face('angry');
  role.at(HIT_T + 0.25).face('grin');

  const crowd = makeCrowd(g, {
    count: 5,
    area: ws.anchors.crowdArea,
    lookAt: [1.8, 1.3, 0],
    ground: ws.ground,
    seed: 5,
    spacing: 0.95,
  });
  crowd.react(HIT_T + 0.08, 'gasp', { dur: 0.9, stagger: 0.22, face: 'shock' });
  crowd.react(HIT_T + 1.15, 'cheer', { dur: 1.1, stagger: 0.2, face: 'grin' });

  const crateSpecs = [
    { id: 'c0', x: 1.72, z: 0.0, row: 0, seed: 1, col: '#b58d5c' },
    { id: 'c1', x: 2.27, z: 0.02, row: 0, seed: 2, col: '#a47d4e' },
    { id: 'c2', x: 2.82, z: -0.02, row: 0, seed: 3, col: '#ba9260' },
    { id: 'c3', x: 1.99, z: 0.01, row: 1, seed: 4, col: '#9e774a' },
    { id: 'c4', x: 2.54, z: -0.01, row: 1, seed: 5, col: '#b08856' },
    { id: 'c5', x: 2.26, z: 0.0, row: 2, seed: 6, col: '#c49862' },
  ];
  const crateMeshes = crateSpecs.map((d) => {
    const m = centeredCrate(CRATE_S, d.seed, d.col);
    g.add(m);
    placeOn(m, DECK_H + d.row * (CRATE_S + 0.004), d.x, d.z);
    return { ...d, mesh: m, startPos: m.position.toArray() };
  });

  const drumH = 0.84, drumR = 0.28;
  const oilDrum = centeredDrum('#d13f3a', drumH, drumR);
  g.add(oilDrum);
  placeOn(oilDrum, ws.ground, 3.58, 0.14);

  const sp = sparks();
  const pf = puffs();
  g.add(sp.g, pf.g);
  bindEvents(cast, { puffs: pf, sparks: sp });

  const sim = bakePhysics({
    duration: DUR,
    fps: 60,
    colliders: ws.colliders,
    bodies: [
      ...crateMeshes.map((c) => ({
        id: c.id,
        mesh: c.mesh,
        shape: 'box',
        size: [CRATE_S, CRATE_S, CRATE_S],
        at: c.startPos,
        mass: 1.8,
        friction: 0.55,
        restitution: 0.18,
      })),
      {
        id: 'drum',
        mesh: oilDrum,
        shape: 'cylinder',
        size: [drumR, drumH],
        at: oilDrum.position.toArray(),
        mass: 2.2,
        friction: 0.5,
        restitution: 0.2,
      },
    ],
    impulses: impulsesFromHits(cast, (e) => [
      { t: e.t, body: 'c0', impulse: [13.5, 2.2, 0.6], point: [1.46, DECK_H + 0.32, 0.08] },
      { t: e.t + 0.02, body: 'c3', impulse: [6.5, 2.5, -0.5] },
      { t: e.t + 0.03, kind: 'explode', at: [1.55, DECK_H + 0.4, 0], radius: 2.2, strength: 3.5, lift: 1.6 },
    ]),
  });

  function cameraAt(t) {
    const pan = THREE.MathUtils.smoothstep(t, 0.4, 4.2);
    const cx = THREE.MathUtils.lerp(-0.05, 1.48, pan);
    const f = frameSubject([cx + 0.3, 1.2, 0], { framing: 'twoShot', dist: 6.4, yaw: -0.05, pitch: 0.17, fov: 38 });
    return { pos: new THREE.Vector3(...f.pos), look: new THREE.Vector3(...f.look), focus: f.focus, K: 0, fov: f.fov, mood: MOOD.GOLDEN, shadow: 12, hazeD: 0.0005 };
  }

  return {
    g,
    cameraAt,
    update(t) {
      cast.update(t);
      crowd.update(t);
      sim.apply(t);
      sp.update(t);
      pf.update(t);
    },
  };
}

export default {
  id: 'gym-physics',
  look: 'toy',
  fps: FPS,
  frames: FRAMES,
  width: 640,
  height: 720,
  prepare: initPhysics,
  buildWorld,
};
